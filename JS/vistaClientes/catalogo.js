const listaCatalogo = document.querySelector("#catalogo-lista");
const mensajeVacio = document.querySelector("#catalogo-vacio");
const contadorCatalogo = document.querySelector("#catalogo-contador");
const buscarCatalogo = document.querySelector("#catalogo-buscar");
const filtroGenero = document.querySelector("#catalogo-genero");
const paginacionCatalogo = document.querySelector("#catalogo-paginacion");
const botonAnterior = document.querySelector("#catalogo-anterior");
const botonSiguiente = document.querySelector("#catalogo-siguiente");
const textoPagina = document.querySelector("#catalogo-pagina-actual");
const librosPorPagina = 8;
let paginaActual = 1;
let librosCatalogo = [];
let cargandoCatalogo = false;
let catalogoCargado = false;
const botonReintentarCatalogo = document.querySelector('#catalogo-reintentar');
const precioCatalogo = new Intl.NumberFormat("es-CO", {
    style: "currency",
    currency: "COP",
    maximumFractionDigits: 0
});
buscarCatalogo.value = new URLSearchParams(window.location.search).get("buscar") || "";

function crearTexto(etiqueta, clase, contenido) {
    const elemento = document.createElement(etiqueta);
    elemento.className = clase;
    elemento.textContent = contenido;
    return elemento;
}

function crearTarjeta(libro) {
    const tarjeta = document.createElement("article");
    tarjeta.className = "catalogo-tarjeta";
    const detalleUrl = "detalleLibro.html?id=" + encodeURIComponent(String(libro.id));
    const portada = document.createElement("div");
    portada.className = "catalogo-portada";

    function mostrarIniciales() {
        portada.replaceChildren(crearTexto("span", "", libro.nombre.slice(0, 2).toUpperCase()));
    }

    if (libro.foto) {
        const imagen = document.createElement("img");
        imagen.src = libro.foto;
        imagen.alt = "Portada de " + libro.nombre;
        imagen.loading = "lazy";
        imagen.onerror = mostrarIniciales;
        portada.append(imagen);
    } else {
        mostrarIniciales();
    }

    const nombre = crearTexto("h2", "", libro.nombre);
    const enlacePortada = document.createElement("a");
    enlacePortada.href = detalleUrl;
    enlacePortada.className = "catalogo-enlace-portada";
    enlacePortada.setAttribute("aria-label", "Ver detalles de " + libro.nombre);
    enlacePortada.append(portada);
    const enlaceNombre = document.createElement("a");
    enlaceNombre.href = detalleUrl;
    enlaceNombre.className = "catalogo-enlace-nombre";
    enlaceNombre.append(nombre);
    const autor = crearTexto("p", "catalogo-autor", libro.autor);
    const datos = document.createElement("div");
    datos.className = "catalogo-datos";
    const stock = Number(libro.stock);
    const disponibilidad = crearTexto("span", "catalogo-stock", stock > 0 ? stock + " disponibles" : "Agotado");
    if (stock === 0) disponibilidad.classList.add("agotado");
    const precio = crearTexto("strong", "catalogo-precio", precioCatalogo.format(Number(libro.precio)));
    datos.append(precio, disponibilidad);

    // Botón de compra de cada libro
    const botonComprar = document.createElement("button");
    botonComprar.type = "button";
    botonComprar.className = "catalogo-comprar";
    botonComprar.dataset.libroId = String(libro.id);
    const limiteCarrito = window.ColiberCarritoDatos.cantidad(libro.id) >= stock;
    botonComprar.disabled = stock <= 0 || limiteCarrito;

    if (stock > 0 && !limiteCarrito) {
        const iconoCarrito = document.createElement("i");
        iconoCarrito.className = "bi bi-cart3";
        iconoCarrito.setAttribute("aria-hidden", "true");
        botonComprar.append(iconoCarrito, document.createTextNode(" Añadir al carrito"));
    } else {
        botonComprar.textContent = stock <= 0 ? 'Agotado' : 'En el carrito';
    }

    botonComprar.addEventListener("click", async () => {
        botonComprar.disabled = true;
        botonComprar.textContent = 'Añadiendo...';
        try {
            const actualizado = await window.ColiberCarritoDatos.agregar(libro.id);
            librosCatalogo = librosCatalogo.map(item => item.id === actualizado.id ? actualizado : item);
            const panel = document.getElementById('offcanvasWithBothOptions');
            if (window.bootstrap && panel) window.bootstrap.Offcanvas.getOrCreateInstance(panel).show();
        } catch (error) {
            alert(error.message || 'No se pudo añadir el libro al carrito.');
        } finally {
            mostrarCatalogo();
        }
    });

    tarjeta.append(enlacePortada, enlaceNombre, autor, datos, botonComprar);
    return tarjeta;
}

function actualizarGeneros(libros) {
    const seleccionado = filtroGenero.value;
    const generos = [...new Set(libros.map((libro) => String(libro.categoria || "").trim()).filter(Boolean))]
        .sort((a, b) => a.localeCompare(b, "es"));
    const opciones = [new Option("Todos los géneros", "todos")];
    generos.forEach((genero) => opciones.push(new Option(genero, genero)));
    filtroGenero.replaceChildren(...opciones);
    filtroGenero.value = generos.includes(seleccionado) ? seleccionado : "todos";
}

function mostrarCatalogo() {
    if (!catalogoCargado) return;
    const libros = librosCatalogo;
    actualizarGeneros(libros);
    const busqueda = buscarCatalogo.value.trim().toLocaleLowerCase("es");
    const visibles = libros.filter((libro) => {
        const coincideGenero = filtroGenero.value === "todos" || String(libro.categoria || "").trim() === filtroGenero.value;
        const coincideTexto = [libro.nombre, libro.autor, libro.categoria]
            .some((dato) => String(dato || "").toLocaleLowerCase("es").includes(busqueda));
        return coincideGenero && coincideTexto;
    });

    const totalPaginas = Math.max(1, Math.ceil(visibles.length / librosPorPagina));
    paginaActual = Math.min(paginaActual, totalPaginas);
    const inicio = (paginaActual - 1) * librosPorPagina;
    const librosPagina = visibles.slice(inicio, inicio + librosPorPagina);

    listaCatalogo.replaceChildren();
    const tarjetas = document.createDocumentFragment();
    librosPagina.forEach((libro) => tarjetas.append(crearTarjeta(libro)));
    listaCatalogo.append(tarjetas);
    contadorCatalogo.textContent = visibles.length === 0
        ? "0 libros"
        : "Mostrando " + (inicio + 1) + "–" + (inicio + librosPagina.length)
            + " de " + visibles.length + (visibles.length === 1 ? " libro" : " libros");

    paginacionCatalogo.hidden = totalPaginas <= 1;
    botonAnterior.disabled = paginaActual === 1;
    botonSiguiente.disabled = paginaActual >= totalPaginas;
    textoPagina.textContent = "Página " + paginaActual + " de " + totalPaginas;

    mensajeVacio.hidden = visibles.length > 0;
    botonReintentarCatalogo.hidden = true;
    if (visibles.length === 0) {
        mensajeVacio.querySelector("h2").textContent = libros.length === 0
            ? "Aún no hay libros para mostrar"
            : "No encontramos libros con esos filtros";
        mensajeVacio.querySelector("p").textContent = libros.length === 0
            ? "Vuelve pronto para descubrir nuevas lecturas."
            : "Prueba otra búsqueda o cambia el género.";
    }
}

function irAPagina(numero) {
    paginaActual = numero;
    mostrarCatalogo();

    const encabezado = document.querySelector(".encabezado-coliber");
    const alturaEncabezado = encabezado ? encabezado.offsetHeight : 0;
    const posicion = listaCatalogo.getBoundingClientRect().top + window.scrollY - alturaEncabezado - 16;
    window.scrollTo({ top: Math.max(0, posicion), behavior: "smooth" });
}

botonAnterior.addEventListener("click", () => {
    if (paginaActual > 1) irAPagina(paginaActual - 1);
});

botonSiguiente.addEventListener("click", () => {
    irAPagina(paginaActual + 1);
});

document.querySelector("#catalogo-buscar-form").addEventListener("submit", (evento) => {
    evento.preventDefault();
    paginaActual = 1;
    mostrarCatalogo();
});
buscarCatalogo.addEventListener("input", () => {
    paginaActual = 1;
    mostrarCatalogo();
});

filtroGenero.addEventListener("change", () => {
    paginaActual = 1;
    mostrarCatalogo();
});

async function cargarCatalogo() {
    if (cargandoCatalogo) return;
    cargandoCatalogo = true;
    catalogoCargado = false;
    listaCatalogo.setAttribute('aria-busy', 'true');
    listaCatalogo.replaceChildren();
    paginacionCatalogo.hidden = true;
    contadorCatalogo.textContent = 'Cargando libros...';
    mensajeVacio.hidden = false;
    mensajeVacio.querySelector('h2').textContent = 'Cargando catálogo';
    mensajeVacio.querySelector('p').textContent = 'Estamos consultando los libros disponibles.';
    botonReintentarCatalogo.hidden = true;
    try {
        librosCatalogo = await window.ColiberLibros.listar();
        catalogoCargado = true;
        mostrarCatalogo();
    } catch (error) {
        contadorCatalogo.textContent = 'Catálogo no disponible';
        mensajeVacio.querySelector('h2').textContent = 'No pudimos cargar el catálogo';
        mensajeVacio.querySelector('p').textContent = error.message;
        botonReintentarCatalogo.hidden = false;
    } finally {
        cargandoCatalogo = false;
        listaCatalogo.setAttribute('aria-busy', 'false');
    }
}

botonReintentarCatalogo.addEventListener('click', cargarCatalogo);
window.addEventListener('coliber:carrito-actualizado', mostrarCatalogo);
window.addEventListener('focus', cargarCatalogo);
cargarCatalogo();

