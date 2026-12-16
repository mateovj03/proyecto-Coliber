(function () {
    // El catálogo se consulta en Render. No se guarda en localStorage.
    function adaptar(libro) {
        if (!libro || !Number.isSafeInteger(Number(libro.id)) || Number(libro.id) <= 0
            || typeof libro.nombre !== 'string' || !libro.nombre.trim()
            || !Number.isFinite(Number(libro.precio)) || Number(libro.precio) < 0
            || !Number.isSafeInteger(Number(libro.stock)) || Number(libro.stock) < 0) {
            throw new Error('El servidor devolvió un libro con datos incompletos.');
        }
        return {
            ...libro,
            id: Number(libro.id),
            autor: libro.autor || '',
            categoria: libro.categoria || '',
            descripcion: libro.descripcion || '',
            precio: Number(libro.precio),
            stock: Number(libro.stock),
            foto: libro.imagen || '',
            condicion: libro.estado || ''
        };
    }

    window.ColiberLibros = {
        async listar() {
            const libros = await window.ColiberApi.listarLibros();
            if (!Array.isArray(libros)) throw new Error('El servidor no devolvió un listado de libros válido.');
            return libros.map(adaptar).sort((a, b) => b.id - a.id);
        },
        async buscar(id) {
            return adaptar(await window.ColiberApi.obtenerLibro(id));
        },
        async crear(datos) {
            return adaptar(await window.ColiberApi.crearLibro(datos));
        },
        async actualizar(id, datos) {
            return adaptar(await window.ColiberApi.actualizarLibro(id, datos));
        },
        eliminar(id) {
            return window.ColiberApi.eliminarLibro(id);
        }
    };
})();
