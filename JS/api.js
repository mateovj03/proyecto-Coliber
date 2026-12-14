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
            datos = JSON.parse(texto);
        }

        if (!respuesta.ok) {
            const error = new Error(datos?.message || datos?.mensaje || 'No se pudo completar la solicitud.');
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
        }
    };
})();
