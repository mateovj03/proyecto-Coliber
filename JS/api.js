(function () {
    const API_URL = window.API_URL || 'https://proyecto-coliber-backend.onrender.com';

    async function solicitud(ruta, opciones = {}) {
        const cabeceras = new Headers(opciones.headers || {});
        if (opciones.body) {
            cabeceras.set('Content-Type', 'application/json');
        }

        const token = localStorage.getItem('coliber-token');
        if (token) {
            cabeceras.set('Authorization', `Bearer ${token}`);
        }

        let respuesta;
        try {
            respuesta = await fetch(`${API_URL}${ruta}`, {
                ...opciones,
                headers: cabeceras
            });
        } catch (error) {
            const errorConexion = new Error(
                'No se pudo conectar con el servidor. Revisa tu conexión o la configuración CORS.'
            );
            errorConexion.causa = error;
            throw errorConexion;
        }

        let datos = null;
        const texto = await respuesta.text();
        if (texto) {
            try {
                datos = JSON.parse(texto);
            } catch {
                datos = texto;
            }
        }

        if (!respuesta.ok) {
            const mensaje = typeof datos === 'string'
                ? datos
                : datos?.message || datos?.mensaje || 'No se pudo completar la solicitud.';
            const error = new Error(mensaje);
            error.estado = respuesta.status;
            error.datos = datos;
            throw error;
        }

        return datos;
    }

    window.ColiberApi = {
        sesionActiva() {
            const idUsuario = localStorage.getItem('usuarioId');
            const token = localStorage.getItem('coliber-token');
            return idUsuario && token ? { idUsuario, token } : null;
        },
        registrar(datos) {
            return solicitud('/api/auth/registro', {
                method: 'POST',
                body: JSON.stringify(datos)
            });
        },
        iniciarSesion(datos) {
            return solicitud('/api/auth/login', {
                method: 'POST',
                body: JSON.stringify(datos)
            });
        },
        listarLibros() {
            return solicitud('/api/libros');
        },
        crearDireccion(idUsuario, datos) {
            return solicitud(`/api/direcciones/cliente/${encodeURIComponent(idUsuario)}`, {
                method: 'POST',
                body: JSON.stringify(datos)
            });
        },
        crearPedido(datos) {
            return solicitud('/pedidos', {
                method: 'POST',
                body: JSON.stringify(datos)
            });
        },
        crearDetallePedido(idPedido, datos) {
            return solicitud(`/pedidos/${idPedido}/detalles`, {
                method: 'POST',
                body: JSON.stringify(datos)
            });
        },
        vaciarCarrito(idUsuario) {
            return solicitud(`/api/carrito?idUsuario=${encodeURIComponent(idUsuario)}`, {
                method: 'DELETE'
            });
        },
        async obtenerCarrito(idUsuario, librosDisponibles) {
            let detalles;
            try {
                detalles = await solicitud(`/api/carrito?idUsuario=${encodeURIComponent(idUsuario)}`);
            } catch (error) {
                if (error.estado === 404) return [];
                throw error;
            }

            let libros = librosDisponibles;
            if (!libros || detalles.some((detalle) =>
                !libros.some((libro) => String(libro.id) === String(detalle.idLibro)))) {
                libros = await solicitud('/api/libros');
            }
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
                    foto: libro.imagen,
                    cantidad: Number(detalle.cantidad)
                };
            });
        },
        agregarAlCarrito(idUsuario, idLibro, cantidad) {
            const parametros = new URLSearchParams({
                idUsuario,
                idLibro: String(idLibro),
                cantidad: String(cantidad)
            });
            return solicitud(`/api/carrito?${parametros}`, { method: 'POST' });
        },
        actualizarCantidadCarrito(idUsuario, idLibro, cantidad) {
            const parametros = new URLSearchParams({
                idUsuario,
                idLibro: String(idLibro),
                cantidad: String(cantidad)
            });
            return solicitud(`/api/carrito?${parametros}`, { method: 'PUT' });
        },
        eliminarDelCarrito(idUsuario, idLibro) {
            const parametros = new URLSearchParams({
                idUsuario,
                idLibro: String(idLibro)
            });
            return solicitud(`/api/carrito?${parametros}`, { method: 'DELETE' });
        }
    };
})();
