(function () {
    const API_URL = window.API_URL || 'https://proyecto-coliber-backend.onrender.com';

    async function solicitud(ruta, opciones = {}) {
        const cabeceras = new Headers(opciones.headers || {});
        if (opciones.body) cabeceras.set('Content-Type', 'application/json');
        const metodo = opciones.method || 'GET';
        const publica = ruta.startsWith('/api/auth/')
            || (metodo === 'GET' && /^\/api\/(libros|autores)(?:\/|$)/.test(ruta));
        const token = localStorage.getItem('coliber-token');
        if (token && !publica) cabeceras.set('Authorization', `Bearer ${token}`);
        const control = new AbortController();
        const espera = setTimeout(() => control.abort(), 60000);
        let respuesta;
        let texto;
        try {
            respuesta = await fetch(`${API_URL}${ruta}`, {
                cache: 'no-store', ...opciones, headers: cabeceras, signal: control.signal
            });
            texto = await respuesta.text();
        } catch (causa) {
            const error = new Error(causa.name === 'AbortError'
                ? 'El servidor está tardando en responder. Inténtalo de nuevo.'
                : 'No se pudo conectar con el servidor. Revisa tu conexión.');
            error.causa = causa;
            throw error;
        } finally { clearTimeout(espera); }
        let datos = null;
        if (texto) {
            try { datos = JSON.parse(texto); }
            catch { datos = texto; }
        }
        if (!respuesta.ok) {
            let mensaje = typeof datos === 'string' && !/^\s*</.test(datos)
                ? datos : datos?.message || datos?.mensaje || 'No se pudo completar la solicitud.';
            if (respuesta.status === 401) mensaje = ruta === '/api/auth/login'
                ? 'El correo o la contraseña no son válidos.' : 'Inicia sesión nuevamente para continuar.';
            if (respuesta.status === 403) mensaje = ruta.startsWith('/api/libros') && metodo !== 'GET'
                ? 'Necesitas iniciar sesión con una cuenta de administrador para realizar esta acción.'
                : 'Tu cuenta no tiene permisos para realizar esta acción.';
            const detalles = datos?.errores || datos?.errors;
            if (detalles && typeof detalles === 'object') mensaje += ' ' + Object.values(detalles).flat().join(' ');
            const error = new Error(mensaje);
            error.estado = respuesta.status;
            error.datos = datos;
            throw error;
        }
        return datos;
    }

    function parametros(idUsuario, idLibro, cantidad) {
        const datos = new URLSearchParams({ idUsuario: String(idUsuario) });
        if (idLibro !== undefined) datos.set('idLibro', String(idLibro));
        if (cantidad !== undefined) datos.set('cantidad', String(cantidad));
        return datos;
    }

    async function detallesCarrito(idUsuario) {
        let datos;
        try { datos = await solicitud(`/api/carrito?${parametros(idUsuario)}`); }
        catch (error) { if (error.estado === 404) return []; throw error; }
        if (Array.isArray(datos)) return datos;
        if (datos && Array.isArray(datos.detalles)) return datos.detalles;
        throw new Error('El servidor no devolvió un carrito válido.');
    }

    window.ColiberApi = {
        sesionActiva() {
            const idUsuario = localStorage.getItem('usuarioId');
            const token = localStorage.getItem('coliber-token');
            return idUsuario && !['null', 'undefined'].includes(idUsuario) && token ? { idUsuario, token } : null;
        },
        registrar(datos) { return solicitud('/api/auth/registro', { method: 'POST', body: JSON.stringify(datos) }); },
        iniciarSesion(datos) { return solicitud('/api/auth/login', { method: 'POST', body: JSON.stringify(datos) }); },
        listarLibros() { return solicitud('/api/libros'); },
        obtenerLibro(id) { return solicitud('/api/libros/' + encodeURIComponent(String(id))); },
        crearLibro(datos) { return solicitud('/api/libros', { method: 'POST', body: JSON.stringify(datos) }); },
        actualizarLibro(id, datos) { return solicitud('/api/libros/' + encodeURIComponent(String(id)), { method: 'PUT', body: JSON.stringify(datos) }); },
        eliminarLibro(id) { return solicitud('/api/libros/' + encodeURIComponent(String(id)), { method: 'DELETE' }); },
        listarAutores() { return solicitud('/api/autores'); },
        crearDireccion(idUsuario, datos) {
            return solicitud(`/api/direcciones/cliente/${encodeURIComponent(idUsuario)}`, { method: 'POST', body: JSON.stringify(datos) });
        },
        crearPedido(datos) { return solicitud('/pedidos', { method: 'POST', body: JSON.stringify(datos) }); },
        crearDetallePedido(idPedido, datos) {
            return solicitud(`/pedidos/${encodeURIComponent(String(idPedido))}/detalles`, { method: 'POST', body: JSON.stringify(datos) });
        },
        async obtenerCarrito(idUsuario, librosDisponibles) {
            const detalles = await detallesCarrito(idUsuario);
            if (!detalles.length) return [];
            let libros = librosDisponibles;
            if (!Array.isArray(libros) || detalles.some(d => !libros.some(l => String(l.id) === String(d.idLibro)))) {
                libros = await solicitud('/api/libros');
            }
            if (!Array.isArray(libros)) throw new Error('No se pudo consultar los libros del carrito.');
            const librosPorId = new Map(libros.map((libro) => [String(libro.id), libro]));

            return detalles.map((detalle) => {
                const libro = librosPorId.get(String(detalle.idLibro));
                if (!libro) {
                    throw new Error(`El libro ${detalle.idLibro} del carrito ya no está disponible.`);
                }

                return {
                    id: libro.id,
                    nombre: libro.nombre,
                    autor: libro.autor,
                    precio: Number(libro.precio),
                    foto: libro.imagen || libro.foto || libro.portada || '',
                    cantidad: Number(detalle.cantidad)
                };
            });
        },
        agregarAlCarrito(idUsuario, idLibro, cantidad) {
            return solicitud(`/api/carrito?${parametros(idUsuario, idLibro, cantidad)}`, { method: 'POST' });
        },
        actualizarCantidadCarrito(idUsuario, idLibro, cantidad) {
            return solicitud(`/api/carrito?${parametros(idUsuario, idLibro, cantidad)}`, { method: 'PUT' });
        },
        eliminarDelCarrito(idUsuario, idLibro) {
            return solicitud(`/api/carrito?${parametros(idUsuario, idLibro)}`, { method: 'DELETE' });
        },
        async vaciarCarrito(idUsuario) {
            const detalles = await detallesCarrito(idUsuario);
            // El DELETE publicado requiere idUsuario E idLibro; no hay borrado masivo.
            for (const detalle of detalles) {
                try { await this.eliminarDelCarrito(idUsuario, detalle.idLibro); }
                catch (error) { if (error.estado !== 404) throw error; }
            }
        }
    };
})();
