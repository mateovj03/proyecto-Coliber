let productos = [];

const cuerpoTabla = document.querySelector(".productos-tabla tbody");
const buscador = document.querySelector("#buscar-producto");
const filtro = document.querySelector("#filtro-productos");
const formularioProducto = document.querySelector("#formNuevoProducto");
const modalProducto = document.querySelector("#modalNuevoProducto");
const tituloModalProducto = document.querySelector("#modalNuevoProductoLabel");
const botonGuardarProducto = document.querySelector("#botonGuardarProducto");
const resumen = document.querySelector(".productos-resumen");
const botonesPaginacion = document.querySelectorAll(".productos-pagina");
const botonAnterior = botonesPaginacion[0];
const botonSiguiente = botonesPaginacion[1];
let idProductoEnEdicion = null;
const precioColombiano = new Intl.NumberFormat("es-CO", {
    style: "currency",
    currency: "COP",
    maximumFractionDigits: 0
});
const productosPorPagina = 10;
let paginaActual = 1;

function agregarCelda(fila, texto, clase) {
    const celda = document.createElement("td");
    celda.textContent = texto;
    if (clase) {
        celda.className = clase;
    }
    fila.append(celda);
    return celda;
}

function crearFilaVacia(mensaje, sinProductos) {
    const fila = document.createElement("tr");
    const celda = agregarCelda(fila, "", "productos-vacio");
    celda.colSpan = 8;

    if (sinProductos) {
        const icono = document.createElement("i");
        icono.className = "bi bi-journal-bookmark";
        icono.setAttribute("aria-hidden", "true");

        const titulo = document.createElement("strong");
        titulo.textContent = "Aún no hay libros para mostrar";

        const descripcion = document.createElement("span");
        descripcion.textContent = "Cuando agregues libros, aparecerán aquí con su precio y stock.";
        celda.append(icono, titulo, descripcion);
    } else {
        celda.textContent = mensaje;
    }

    cuerpoTabla.append(fila);
}

function crearFilaProducto(producto) {
    const fila = document.createElement("tr");
    agregarCelda(fila, String(producto.id));

    const celdaFoto = agregarCelda(fila, "");
    function mostrarPortadaGenerica() {
        const portada = document.createElement("span");
        portada.className = "productos-portada productos-portada-sin-imagen";
        portada.textContent = producto.nombre.slice(0, 2).toUpperCase();
        celdaFoto.append(portada);
    }

    if (producto.foto) {
        const imagen = document.createElement("img");
        imagen.className = "productos-portada";
        imagen.src = producto.foto;
        imagen.alt = "Portada de " + producto.nombre;
        imagen.onerror = function () {
            imagen.remove();
            mostrarPortadaGenerica();
        };
        celdaFoto.append(imagen);
    } else {
        mostrarPortadaGenerica();
    }

    agregarCelda(fila, producto.categoria);
    agregarCelda(fila, producto.nombre, "productos-nombre");
    agregarCelda(fila, producto.autor);
    agregarCelda(fila, precioColombiano.format(producto.precio));

    const celdaStock = agregarCelda(fila, "");
    const etiquetaStock = document.createElement("span");
    etiquetaStock.className = "productos-stock";
    if (producto.stock === 0) {
        etiquetaStock.classList.add("agotado");
        etiquetaStock.textContent = "Agotado";
    } else {
        etiquetaStock.textContent = producto.stock + " disponibles";
    }
    celdaStock.append(etiquetaStock);

    const celdaAcciones = agregarCelda(fila, "");
    const botonEditar = document.createElement("button");
    botonEditar.type = "button";
    botonEditar.className = "productos-accion-editar";
    botonEditar.title = "Editar";
    botonEditar.setAttribute("aria-label", "Editar " + producto.nombre);
    botonEditar.innerHTML = '<i class="bi bi-pencil-square" aria-hidden="true"></i>';
    botonEditar.addEventListener("click", function () {
        abrirEdicionProducto(producto.id);
    });

    const botonEliminar = document.createElement("button");
    botonEliminar.type = "button";
    botonEliminar.className = "productos-accion-eliminar";
    botonEliminar.title = "Eliminar";
    botonEliminar.setAttribute("aria-label", "Eliminar " + producto.nombre);
    botonEliminar.innerHTML = '<i class="bi bi-trash3" aria-hidden="true"></i>';
    botonEliminar.addEventListener("click", function () {
        eliminarProducto(producto.id);
    });

    celdaAcciones.className = "productos-acciones-fila";
    celdaAcciones.append(botonEditar, botonEliminar);

    cuerpoTabla.append(fila);
}


function filtrarProductos() {
    const busqueda = buscador.value.trim().toLocaleLowerCase("es");

    return productos.filter(function (producto) {
        const datosProducto = [producto.nombre, producto.autor, producto.categoria];
        const coincideTexto = datosProducto.some(function (dato) {
            return String(dato || "").toLocaleLowerCase("es").includes(busqueda);
        });
        let coincideStock = true;

        if (filtro.value === "disponibles") {
            coincideStock = producto.stock > 0;
        } else if (filtro.value === "agotados") {
            coincideStock = producto.stock === 0;
        }

        return coincideTexto && coincideStock;
    });
}

function mostrarProductos() {
    const productosFiltrados = filtrarProductos();
    const totalPaginas = Math.ceil(productosFiltrados.length / productosPorPagina);

    if (totalPaginas === 0) {
        paginaActual = 1;
    } else if (paginaActual > totalPaginas) {
        paginaActual = totalPaginas;
    }

    const inicio = (paginaActual - 1) * productosPorPagina;
    const productosVisibles = productosFiltrados.slice(inicio, inicio + productosPorPagina);
    cuerpoTabla.replaceChildren();

    if (productosVisibles.length === 0) {
        if (productos.length === 0) {
            crearFilaVacia("", true);
        } else {
            crearFilaVacia("No hay libros que coincidan con la búsqueda.", false);
        }
    } else {
        productosVisibles.forEach(crearFilaProducto);
    }

    let primero = 0;
    if (productosFiltrados.length > 0) {
        primero = inicio + 1;
    }
    const ultimo = Math.min(inicio + productosPorPagina, productosFiltrados.length);
    resumen.textContent = "Mostrando " + primero + "–" + ultimo + " de "
        + productosFiltrados.length + " productos";
    botonAnterior.disabled = paginaActual === 1;
    botonSiguiente.disabled = paginaActual >= totalPaginas;
}


let cargandoProductos = false;
let guardandoProducto = false;
const estadoProductos = document.getElementById('productos-estado');
const reintentarProductos = document.getElementById('productos-reintentar');
const nuevoProducto = document.getElementById('botonNuevoProducto');

async function cargarProductos() {
    if (cargandoProductos || guardandoProducto) return;
    cargandoProductos = true;
    buscador.disabled = true;
    filtro.disabled = true;
    nuevoProducto.disabled = true;
    estadoProductos.textContent = 'Cargando inventario...';
    reintentarProductos.hidden = true;
    cuerpoTabla.replaceChildren();
    crearFilaVacia('Cargando libros...', false);
    botonAnterior.disabled = true;
    botonSiguiente.disabled = true;
    resumen.textContent = 'Consultando inventario...';
    try {
        productos = await window.ColiberLibros.listar();
        estadoProductos.textContent = '';
        mostrarProductos();
    } catch (error) {
        productos = [];
        cuerpoTabla.replaceChildren();
        crearFilaVacia('No se pudo cargar el inventario.', false);
        resumen.textContent = 'Inventario no disponible';
        estadoProductos.textContent = error.message;
        reintentarProductos.hidden = false;
    } finally {
        cargandoProductos = false;
        buscador.disabled = false;
        filtro.disabled = false;
        nuevoProducto.disabled = false;
    }
}

async function cargarAutores(seleccionado) {
    const autores = await window.ColiberApi.listarAutores();
    if (!Array.isArray(autores)) throw new Error('No se pudieron cargar los autores.');
    const selector = document.getElementById('productoAutor');
    selector.replaceChildren(new Option('Selecciona un autor', ''));
    autores.sort((a, b) => a.nombre.localeCompare(b.nombre, 'es'))
        .forEach(autor => selector.append(new Option(autor.nombre, String(autor.id))));
    selector.value = seleccionado ? String(seleccionado) : '';
}

async function abrirFormularioProducto(producto) {
    if (guardandoProducto) return;
    estadoProductos.textContent = 'Cargando autores...';
    nuevoProducto.disabled = true;
    try {
        formularioProducto.reset();
        await cargarAutores(producto && producto.idAutor);
        idProductoEnEdicion = producto ? producto.id : null;
        document.getElementById('producto-error').hidden = true;
        if (producto) {
            for (const [id, valor] of Object.entries({
                productoCategoria: producto.categoria, productoNombre: producto.nombre,
                productoDescripcion: producto.descripcion, productoPrecio: producto.precio,
                productoStock: producto.stock, productoCondicion: producto.condicion,
                productoEditorial: producto.editorial, productoIsbn: producto.isbn,
                productoEdicion: producto.edicion, productoAnio: producto.anio,
                productoFotoUrl: producto.foto
            })) document.getElementById(id).value = valor ?? '';
        }
        tituloModalProducto.textContent = producto ? 'Editar producto' : 'Agregar nuevo producto';
        botonGuardarProducto.textContent = producto ? 'Guardar cambios' : 'Guardar producto';
        estadoProductos.textContent = '';
        window.bootstrap.Modal.getOrCreateInstance(modalProducto).show();
    } catch (error) {
        estadoProductos.textContent = error.message || 'No se pudo abrir el formulario.';
    } finally {
        nuevoProducto.disabled = false;
    }
}

function abrirEdicionProducto(id) {
    const producto = productos.find(libro => String(libro.id) === String(id));
    if (producto) abrirFormularioProducto(producto);
}

function datosFormularioProducto() {
    const valor = id => document.getElementById(id).value.trim();
    const imagen = valor('productoFotoUrl');
    if (imagen) {
        let url;
        try { url = new URL(imagen); } catch { throw new Error('La URL de la portada no es válida.'); }
        if (!['http:', 'https:'].includes(url.protocol) || imagen.length > 255) {
            throw new Error('Usa una URL http:// o https:// de máximo 255 caracteres para la portada.');
        }
    }
    return {
        idAutor: Number(valor('productoAutor')),
        nombre: valor('productoNombre'), categoria: valor('productoCategoria'),
        descripcion: valor('productoDescripcion') || null,
        isbn: valor('productoIsbn') || null, editorial: valor('productoEditorial') || null,
        edicion: valor('productoEdicion') || null,
        anio: valor('productoAnio') ? Number(valor('productoAnio')) : null,
        precio: Number(valor('productoPrecio')), stock: Number(valor('productoStock')),
        imagen: imagen || null, estado: valor('productoCondicion')
    };
}

async function guardarProducto(evento) {
    evento.preventDefault();
    if (guardandoProducto || !formularioProducto.reportValidity()) return;
    const mensaje = document.getElementById('producto-error');
    mensaje.hidden = true;
    guardandoProducto = true;
    botonGuardarProducto.disabled = true;
    botonGuardarProducto.textContent = 'Guardando...';
    const id = idProductoEnEdicion;
    let guardado = false;
    try {
        const datos = datosFormularioProducto();
        if (id === null) await window.ColiberLibros.crear(datos);
        else await window.ColiberLibros.actualizar(id, datos);
        guardado = true;
        window.bootstrap.Modal.getOrCreateInstance(modalProducto).hide();
        formularioProducto.reset();
        idProductoEnEdicion = null;
        paginaActual = 1;
        buscador.value = '';
        filtro.value = 'todos';
    } catch (error) {
        mensaje.textContent = error.message || 'No se pudo guardar el libro.';
        mensaje.hidden = false;
    } finally {
        guardandoProducto = false;
        botonGuardarProducto.disabled = false;
        botonGuardarProducto.textContent = id === null ? 'Guardar producto' : 'Guardar cambios';
    }
    if (guardado) await cargarProductos();
}

async function eliminarProducto(id) {
    if (guardandoProducto || cargandoProductos) return;
    const producto = productos.find(libro => String(libro.id) === String(id));
    if (!producto || !window.confirm('¿Eliminar "' + producto.nombre + '" del catálogo? Esta acción no se puede deshacer.')) return;
    guardandoProducto = true;
    nuevoProducto.disabled = true;
    cuerpoTabla.querySelectorAll('button').forEach(boton => { boton.disabled = true; });
    let eliminado = false;
    try {
        await window.ColiberLibros.eliminar(id);
        eliminado = true;
    } catch (error) {
        estadoProductos.textContent = error.message || 'No se pudo eliminar el libro.';
    } finally {
        guardandoProducto = false;
        nuevoProducto.disabled = false;
        cuerpoTabla.querySelectorAll('button').forEach(boton => { boton.disabled = false; });
    }
    if (eliminado) await cargarProductos();
}

buscador.addEventListener('input', () => { paginaActual = 1; mostrarProductos(); });
filtro.addEventListener('change', () => { paginaActual = 1; mostrarProductos(); });
botonAnterior.addEventListener('click', () => { if (paginaActual > 1) { paginaActual -= 1; mostrarProductos(); } });
botonSiguiente.addEventListener('click', () => {
    if (paginaActual < Math.ceil(filtrarProductos().length / productosPorPagina)) { paginaActual += 1; mostrarProductos(); }
});
nuevoProducto.addEventListener('click', () => abrirFormularioProducto(null));
reintentarProductos.addEventListener('click', cargarProductos);
formularioProducto.addEventListener('submit', guardarProducto);
window.addEventListener('focus', () => { if (!modalProducto.classList.contains('show')) cargarProductos(); });
cargarProductos();
