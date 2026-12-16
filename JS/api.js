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
        const control = new AbortController();
        const espera = setTimeout(() => control.abort(), 60000);
        try {
            respuesta = await fetch(`${API_URL}${ruta}`, {
                cache: 'no-store',
                ...opciones,
                headers: cabeceras,
                signal: control.signal
            });
        } catch (error) {
            const errorConexion = new Error(
                error.name === 'AbortError'
                    ? 'El servidor está tardando en responder. Espera un momento e inténtalo de nuevo.'
                    : 'No se pudo conectar con el servidor. Revisa tu conexión e inténtalo de nuevo.'
            );
            errorConexion.causa = error;
            throw errorConexion;
        } finally {
            clearTimeout(espera);
        }

        let datos = null;
        const texto = await respuesta.text();
        if (texto) {
            try {
                datos = JSON.parse(texto);
            } catch {
                if (respuesta.ok) throw new Error('El servidor devolvió una respuesta no válida.');
                datos = { mensaje: 'El servidor no pudo completar la solicitud. Inténtalo de nuevo.' };
            }
        }

        if (!respuesta.ok) {
            let mensaje = datos?.message || datos?.mensaje || 'No se pudo completar la solicitud.';
            if (respuesta.status === 401) mensaje = 'Inicia sesión nuevamente para continuar.';
            if (respuesta.status === 403) mensaje = 'Necesitas iniciar sesión con una cuenta de administrador para realizar esta acción.';
            const detalles = datos?.errores || datos?.errors;
            if (detalles && typeof detalles === 'object') {
                mensaje += ' ' + Object.values(detalles).flat().join(' ');
            }
            const error = new Error(mensaje);
            error.estado = respuesta.status;
            error.datos = datos;
            throw error;
        }

        return datos;
    }

    window.ColiberApi = {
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
        obtenerLibro(id) {
            return solicitud('/api/libros/' + encodeURIComponent(String(id)));
        },
        crearLibro(datos) {
            return solicitud('/api/libros', { method: 'POST', body: JSON.stringify(datos) });
        },
        actualizarLibro(id, datos) {
            return solicitud('/api/libros/' + encodeURIComponent(String(id)), {
                method: 'PUT', body: JSON.stringify(datos)
            });
        },
        eliminarLibro(id) {
            return solicitud('/api/libros/' + encodeURIComponent(String(id)), { method: 'DELETE' });
        },
        listarAutores() {
            return solicitud('/api/autores');
        }
    };
})();
