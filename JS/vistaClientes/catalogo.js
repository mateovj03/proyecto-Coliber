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
    botonComprar.disabled = stock <= 0;

    if (stock > 0) {
        const iconoCarrito = document.createElement("i");
        iconoCarrito.className = "bi bi-cart3";
        iconoCarrito.setAttribute("aria-hidden", "true");
        botonComprar.append(iconoCarrito, document.createTextNode(" Añadir al carrito"));
    } else {
        botonComprar.textContent = "Agotado";
    }

    botonComprar.addEventListener("click", () => {
        let libros = window.ColiberLibros.leer();
        let libroInv = libros.find(l => String(l.id) === String(libro.id));
        if (!libroInv || libroInv.stock <= 0) return;

        let carrito = JSON.parse(localStorage.getItem("coliber-carrito-v1")) || [];
        let itemCarrito = carrito.find(i => String(i.id) === String(libro.id));

        libroInv.stock -= 1; // Descuenta stock al agregarlo

        if (itemCarrito) {
            itemCarrito.cantidad += 1;
        } else {
            carrito.push({
                id: libroInv.id,
                nombre: libroInv.nombre,
                precio: libroInv.precio,
                foto: libroInv.foto,
                cantidad: 1
            });
        }

        localStorage.setItem("coliber-carrito-v1", JSON.stringify(carrito));
        window.ColiberLibros.guardar(libros);

        mostrarCatalogo(); // Refresca catálogo para actualizar el stock visible
        //se actualiza al instante
        if (window.ColiberCarrito && typeof window.ColiberCarrito.actualizar === "function") {
            window.ColiberCarrito.actualizar();
        }

        // abre el offcanvas automáticamente al hacer clic en añadir
        const offcanvasEl = document.getElementById("offcanvasWithBothOptions");
        if (window.bootstrap && offcanvasEl) {
            window.bootstrap.Offcanvas.getOrCreateInstance(offcanvasEl).show();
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
    const libros = window.ColiberLibros.leer()
        .filter((libro) => libro && typeof libro.nombre === "string")
        .reverse();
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

window.addEventListener("storage", (evento) => {
    if (evento.key === window.ColiberLibros.clave) mostrarCatalogo();
});
mostrarCatalogo();

