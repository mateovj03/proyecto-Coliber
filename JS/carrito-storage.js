(function () {
    const CLAVE_BASE = 'coliber-carrito-v2';
    let cadena = Promise.resolve();
    function sesion() { return window.ColiberApi.sesionActiva(); }
    function clave() { const cuenta = sesion(); return cuenta ? CLAVE_BASE + ':' + cuenta.idUsuario : CLAVE_BASE; }
    function normalizar(datos) {
        if (!Array.isArray(datos)) throw new Error('El carrito no tiene un formato válido.');
        const items = new Map();
        for (const item of datos) {
            if (!item || !Number.isSafeInteger(Number(item.id)) || Number(item.id) <= 0
                || typeof item.nombre !== 'string' || !Number.isFinite(Number(item.precio)) || Number(item.precio) < 0
                || !Number.isSafeInteger(Number(item.cantidad)) || Number(item.cantidad) <= 0) {
                throw new Error('El carrito contiene un producto con datos incompletos.');
            }
            const id = String(item.id);
            const cantidad = Number(item.cantidad) + (items.get(id)?.cantidad || 0);
            if (!Number.isSafeInteger(cantidad)) throw new Error('La cantidad del carrito no es válida.');
            items.set(id, { id: Number(item.id), nombre: item.nombre, precio: Number(item.precio), foto: item.foto || '', cantidad });
        }
        return [...items.values()];
    }
    function leer() {
        try { return normalizar(JSON.parse(localStorage.getItem(clave()) || '[]')); }
        catch { return []; }
    }
    function publicar(items, destino) {
        if (destino !== clave()) throw new Error('La sesión cambió. Vuelve a cargar el carrito.');
        localStorage.setItem(destino, JSON.stringify(normalizar(items)));
        window.dispatchEvent(new CustomEvent('coliber:carrito-actualizado'));
    }
    function encolar(accion) {
        const cuenta = sesion();
        const destino = clave();
        const tarea = cadena.then(async () => {
            if (destino !== clave()) throw new Error('La sesión cambió. Vuelve a cargar el carrito.');
            return accion(cuenta, destino);
        });
        cadena = tarea.catch(() => {});
        return tarea;
    }
    async function leerServidor(cuenta, destino) {
        const items = await window.ColiberApi.obtenerCarrito(cuenta.idUsuario);
        publicar(items, destino);
        return items;
    }
    async function operarServidor(cuenta, destino, accion) {
        try {
            await accion();
            return await leerServidor(cuenta, destino);
        } catch (error) {
            // Si una escritura se aplicó pero falló la respuesta, intenta recuperar el estado real.
            try { await leerServidor(cuenta, destino); } catch {}
            throw error;
        }
    }
    function cantidad(id) { const item = leer().find(item => String(item.id) === String(id)); return item ? item.cantidad : 0; }
    function sincronizar() {
        return encolar((cuenta, destino) => cuenta ? leerServidor(cuenta, destino) : leer());
    }
    function actualizarItem(carrito, libro, cantidad) {
        const datos = {
            id: Number(libro.id),
            nombre: libro.nombre,
            precio: Number(libro.precio),
            foto: libro.foto || libro.imagen || '',
            cantidad
        };
        const existente = carrito.find(item => String(item.id) === String(datos.id));
        if (existente) Object.assign(existente, datos);
        else carrito.push(datos);
        return carrito;
    }
    function agregar(libroOId, unidades = 1) {
        return encolar(async (cuenta, destino) => {
            if (!Number.isSafeInteger(unidades) || unidades < 1) throw new Error('Selecciona una cantidad válida.');
            const libro = typeof libroOId === 'object'
                ? libroOId
                : await window.ColiberLibros.buscar(libroOId);
            const carrito = leer();
            const item = carrito.find(item => String(item.id) === String(libro.id));
            const total = (item ? item.cantidad : 0) + unidades;
            if (Number.isFinite(Number(libro.stock)) && total > Number(libro.stock)) {
                throw new Error('No hay suficientes unidades disponibles para esa cantidad.');
            }
            if (cuenta) {
                let detalle;
                try {
                    detalle = await window.ColiberApi.agregarAlCarrito(cuenta.idUsuario, libro.id, unidades);
                } catch (error) {
                    try { await leerServidor(cuenta, destino); } catch {}
                    throw error;
                }
                const cantidadConfirmada = Number(detalle?.cantidad);
                const carritoActualizado = actualizarItem(leer(), libro,
                    Number.isSafeInteger(cantidadConfirmada) && cantidadConfirmada > 0
                        ? cantidadConfirmada
                        : total);
                publicar(carritoActualizado, destino);
            } else {
                publicar(actualizarItem(carrito, libro, total), destino);
            }
            return libro;
        });
    }
    function cambiarCantidad(id, cambio) {
        if (cambio === 1) {
            const item = sesion() && leer().find(item => String(item.id) === String(id));
            return agregar(item || id, 1);
        }
        return encolar(async (cuenta, destino) => {
            let carrito = leer();
            let item = carrito.find(item => String(item.id) === String(id));
            if (!item && cuenta) {
                carrito = await leerServidor(cuenta, destino);
                item = carrito.find(item => String(item.id) === String(id));
            }
            if (!item) return;
            const nueva = item.cantidad - 1;
            if (cuenta) {
                try {
                    if (nueva > 0) {
                        const detalle = await window.ColiberApi.actualizarCantidadCarrito(cuenta.idUsuario, id, nueva);
                        const cantidadConfirmada = Number(detalle?.cantidad);
                        item.cantidad = Number.isSafeInteger(cantidadConfirmada) && cantidadConfirmada > 0
                            ? cantidadConfirmada
                            : nueva;
                    } else {
                        await window.ColiberApi.eliminarDelCarrito(cuenta.idUsuario, id);
                        carrito = carrito.filter(item => String(item.id) !== String(id));
                    }
                } catch (error) {
                    try { await leerServidor(cuenta, destino); } catch {}
                    throw error;
                }
            } else if (nueva > 0) {
                item.cantidad = nueva;
            } else {
                carrito = carrito.filter(item => String(item.id) !== String(id));
            }
            publicar(carrito, destino);
        });
    }
    function eliminar(id) {
        return encolar(async (cuenta, destino) => {
            if (cuenta) await operarServidor(cuenta, destino, () => window.ColiberApi.eliminarDelCarrito(cuenta.idUsuario, id));
            else publicar(leer().filter(item => String(item.id) !== String(id)), destino);
        });
    }
    function vaciar() {
        return encolar(async (cuenta, destino) => {
            if (cuenta) {
                try {
                    await window.ColiberApi.vaciarCarrito(cuenta.idUsuario);
                } catch (error) {
                    try { await leerServidor(cuenta, destino); } catch {}
                    throw error;
                }
            }
            publicar([], destino);
        });
    }
    window.ColiberCarritoDatos = { get clave() { return clave(); }, leer, cantidad, sincronizar, agregar, cambiarCantidad, eliminar, vaciar };
    window.addEventListener('storage', evento => {
        if (evento.key === clave() || evento.key === null || ['usuarioId', 'coliber-token'].includes(evento.key)) {
            window.dispatchEvent(new CustomEvent('coliber:carrito-actualizado'));
        }
        if (['usuarioId', 'coliber-token'].includes(evento.key)) sincronizar().catch(() => {});
    });
})();
