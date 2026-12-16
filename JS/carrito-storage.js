(function () {
    const CLAVE_CARRITO = 'coliber-carrito-v2';
    let operacionPendiente = false;

    function leer() {
        try {
            const datos = JSON.parse(localStorage.getItem(CLAVE_CARRITO) || '[]');
            if (!Array.isArray(datos)) return [];
            const items = new Map();
            for (const item of datos) {
                if (!item || !Number.isSafeInteger(Number(item.id)) || Number(item.id) <= 0
                    || typeof item.nombre !== 'string' || !Number.isFinite(Number(item.precio))
                    || Number(item.precio) < 0 || !Number.isSafeInteger(item.cantidad) || item.cantidad <= 0) continue;
                const id = String(item.id);
                const anterior = items.get(id);
                const cantidad = item.cantidad + (anterior ? anterior.cantidad : 0);
                if (!Number.isSafeInteger(cantidad)) continue;
                items.set(id, { id: Number(item.id), nombre: item.nombre,
                    precio: Number(item.precio), foto: item.foto || '', cantidad });
            }
            return [...items.values()];
        } catch {
            return [];
        }
    }

    function guardar(carrito) {
        localStorage.setItem(CLAVE_CARRITO, JSON.stringify(carrito));
        window.dispatchEvent(new CustomEvent('coliber:carrito-actualizado'));
    }

    function cantidad(id) {
        const item = leer().find(item => String(item.id) === String(id));
        return item ? item.cantidad : 0;
    }

    async function agregar(id, unidades = 1) {
        if (!Number.isSafeInteger(unidades) || unidades < 1) throw new Error('Selecciona una cantidad válida.');
        if (operacionPendiente) throw new Error('Espera a que termine de actualizarse el carrito.');
        operacionPendiente = true;
        try {
            // Se valida contra la API, pero no se modifica el inventario del servidor.
            const libro = await window.ColiberLibros.buscar(id);
            const carrito = leer();
            const item = carrito.find(item => String(item.id) === String(libro.id));
            const total = (item ? item.cantidad : 0) + unidades;
            if (total > libro.stock) throw new Error('No hay suficientes unidades disponibles para esa cantidad.');
            const datos = { id: libro.id, nombre: libro.nombre, precio: libro.precio,
                foto: libro.foto, cantidad: total };
            if (item) Object.assign(item, datos);
            else carrito.push(datos);
            guardar(carrito);
            return libro;
        } finally {
            operacionPendiente = false;
        }
    }

    async function cambiarCantidad(id, cambio) {
        if (cambio === 1) return agregar(id, 1);
        const carrito = leer();
        const item = carrito.find(item => String(item.id) === String(id));
        if (!item) return;
        item.cantidad -= 1;
        guardar(carrito.filter(item => item.cantidad > 0));
    }

    function eliminar(id) {
        guardar(leer().filter(item => String(item.id) !== String(id)));
    }

    function vaciar() {
        guardar([]);
    }

    window.ColiberCarritoDatos = { clave: CLAVE_CARRITO, leer, cantidad, agregar, cambiarCantidad, eliminar, vaciar };
    window.addEventListener('storage', evento => {
        if (evento.key === CLAVE_CARRITO || evento.key === null) {
            window.dispatchEvent(new CustomEvent('coliber:carrito-actualizado'));
        }
    });
})();
