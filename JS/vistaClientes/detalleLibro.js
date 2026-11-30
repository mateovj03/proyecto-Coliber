const idLibro = new URLSearchParams(window.location.search).get("id");
const detalleContenido = document.getElementById("detalle-contenido");
const detalleNoEncontrado = document.getElementById("detalle-no-encontrado");
const botonComprarDetalle = document.getElementById("detalle-comprar");
const botonComprarAhora = document.getElementById("detalle-comprar-ahora");
const cantidadDetalle = document.getElementById("detalle-cantidad");
const botonCantidadMenos = document.getElementById("detalle-cantidad-menos");
const botonCantidadMas = document.getElementById("detalle-cantidad-mas");
const botonFavorito = document.getElementById("detalle-favorito");
const precioDetalle = new Intl.NumberFormat("es-CO", {
    style: "currency",
    currency: "COP",
    maximumFractionDigits: 0
});

function mostrarDetalle() {
    const libro = window.ColiberLibros.leer().find(item => item && String(item.id) === idLibro);
    detalleContenido.hidden = !libro;
    detalleNoEncontrado.hidden = Boolean(libro);
    if (!libro) return;

    document.title = libro.nombre + " | Coliber";
    document.getElementById("detalle-ruta-nombre").textContent = libro.nombre;
    document.getElementById("detalle-titulo").textContent = libro.nombre;
    document.getElementById("detalle-precio").textContent = precioDetalle.format(Number(libro.precio));
    const datosIniciales = typeof window.ColiberLibros.datosIniciales === "function"
        ? window.ColiberLibros.datosIniciales(libro.id, libro.nombre)
        : null;
    const condicionGuardada = String(libro.condicion || (datosIniciales && datosIniciales.condicion) || "Nuevo").trim().toLowerCase();
    const condicion = document.getElementById("detalle-condicion");
    condicion.textContent = condicionGuardada === "usado" ? "Usado" : "Nuevo";
    condicion.classList.toggle("usado", condicionGuardada === "usado");
    function mostrarDato(campo, valor, inicial) {
        const dato = valor === undefined ? inicial : valor;
        document.getElementById(campo).textContent = dato === null || String(dato ?? "").trim() === ""
            ? "No registrado"
            : String(dato);
    }
    document.getElementById("detalle-ficha-autor").textContent = libro.autor || "No registrado";
    document.getElementById("detalle-ficha-genero").textContent = libro.categoria || "No registrado";
    mostrarDato("detalle-ficha-editorial", libro.editorial, datosIniciales && datosIniciales.editorial);
    mostrarDato("detalle-ficha-referencia", libro.referencia, datosIniciales && datosIniciales.referencia);
    mostrarDato("detalle-ficha-edicion", libro.edicion, datosIniciales && datosIniciales.edicion);
    mostrarDato("detalle-ficha-anio", libro.anio, datosIniciales && datosIniciales.anio);
    const descripcionGuardada = typeof libro.descripcion === "string" ? libro.descripcion.trim() : undefined;
    const descripcionDemo = datosIniciales && datosIniciales.descripcion;
    const descripcion = descripcionGuardada === undefined ? descripcionDemo : descripcionGuardada;
    document.getElementById("detalle-descripcion").textContent = descripcion
        || "Aún no hay una descripción registrada para este libro.";

    const stock = Number(libro.stock);
    const disponibilidad = document.getElementById("detalle-stock");
    disponibilidad.textContent = stock > 0 ? stock + " disponibles" : "Agotado";
    disponibilidad.classList.toggle("agotado", stock <= 0);
    botonComprarDetalle.disabled = stock <= 0;
    botonComprarAhora.disabled = stock <= 0;
    cantidadDetalle.disabled = stock <= 0;
    cantidadDetalle.max = String(Math.max(0, stock));
    if (stock > 0 && Number(cantidadDetalle.value) > stock) cantidadDetalle.value = String(stock);
    if (stock <= 0) cantidadDetalle.value = "1";
    actualizarBotonesCantidad(stock);
    botonComprarDetalle.innerHTML = stock > 0
        ? '<i class="bi bi-cart3" aria-hidden="true"></i> Añadir al carrito'
        : "Agotado";

    const portada = document.getElementById("detalle-portada");
    function mostrarIniciales() {
        const iniciales = document.createElement("span");
        iniciales.className = "detalle-sin-imagen";
        iniciales.textContent = libro.nombre.slice(0, 2).toUpperCase();
        portada.replaceChildren(iniciales);
    }

    if (libro.foto) {
        const imagen = document.createElement("img");
        imagen.src = libro.foto;
        imagen.alt = "Portada de " + libro.nombre;
        imagen.onerror = mostrarIniciales;
        portada.replaceChildren(imagen);
    } else {
        mostrarIniciales();
    }
}

function actualizarBotonesCantidad(stock) {
    const cantidad = Number(cantidadDetalle.value);
    botonCantidadMenos.disabled = stock <= 0 || !Number.isSafeInteger(cantidad) || cantidad <= 1;
    botonCantidadMas.disabled = stock <= 0 || !Number.isSafeInteger(cantidad) || cantidad >= stock;
}

function cambiarCantidadDetalle(paso) {
    const libro = window.ColiberLibros.leer().find(item => item && String(item.id) === idLibro);
    const stock = libro ? Number(libro.stock) : 0;
    if (stock <= 0) return;
    const actual = Number(cantidadDetalle.value);
    const cantidad = Number.isSafeInteger(actual) && actual > 0 ? actual : 1;
    cantidadDetalle.value = String(Math.min(stock, Math.max(1, cantidad + paso)));
    actualizarBotonesCantidad(stock);
}

botonCantidadMenos.addEventListener("click", () => cambiarCantidadDetalle(-1));
botonCantidadMas.addEventListener("click", () => cambiarCantidadDetalle(1));
cantidadDetalle.addEventListener("input", () => actualizarBotonesCantidad(Number(cantidadDetalle.max)));
cantidadDetalle.addEventListener("change", () => {
    const stock = Number(cantidadDetalle.max);
    if (stock <= 0) return;
    const cantidad = Number(cantidadDetalle.value);
    cantidadDetalle.value = String(Number.isSafeInteger(cantidad) ? Math.min(stock, Math.max(1, cantidad)) : 1);
    actualizarBotonesCantidad(stock);
});

function obtenerCantidad() {
    const cantidad = Number(cantidadDetalle.value);
    const libro = window.ColiberLibros.leer().find(item => item && String(item.id) === idLibro);
    if (!Number.isSafeInteger(cantidad) || cantidad < 1 || !libro || cantidad > Number(libro.stock)) {
        alert("Selecciona una cantidad válida según las unidades disponibles.");
        cantidadDetalle.focus();
        mostrarDetalle();
        return null;
    }
    return cantidad;
}

function agregarDetalleAlCarrito(cantidad, abrirCarrito) {
    const libros = window.ColiberLibros.leer();
    const libro = libros.find(item => item && String(item.id) === idLibro);
    if (!libro || Number(libro.stock) < cantidad) {
        mostrarDetalle();
        return false;
    }

    let carrito;
    try {
        const guardado = localStorage.getItem("coliber-carrito-v1");
        carrito = guardado ? JSON.parse(guardado) : [];
        if (!Array.isArray(carrito)) carrito = [];
    } catch {
        carrito = [];
    }

    const item = carrito.find(item => String(item.id) === idLibro);
    libro.stock -= cantidad; // Mismo descuento de inventario que usa el catálogo actual.
    if (item) {
        item.cantidad += cantidad;
    } else {
        carrito.push({
            id: libro.id,
            nombre: libro.nombre,
            precio: libro.precio,
            foto: libro.foto,
            cantidad
        });
    }

    try {
        localStorage.setItem("coliber-carrito-v1", JSON.stringify(carrito));
        window.ColiberLibros.guardar(libros);
    } catch {
        alert("No se pudo actualizar el carrito. Inténtalo de nuevo.");
        return false;
    }

    if (window.ColiberCarrito && typeof window.ColiberCarrito.actualizar === "function") {
        window.ColiberCarrito.actualizar();
    }
    mostrarDetalle();
    if (abrirCarrito) {
        const panel = document.getElementById("offcanvasWithBothOptions");
        if (window.bootstrap && panel) window.bootstrap.Offcanvas.getOrCreateInstance(panel).show();
    }
    return true;
}

botonComprarDetalle.addEventListener("click", () => {
    const cantidad = obtenerCantidad();
    if (cantidad !== null) agregarDetalleAlCarrito(cantidad, true);
});

botonComprarAhora.addEventListener("click", () => {
    const cantidad = obtenerCantidad();
    if (cantidad !== null && agregarDetalleAlCarrito(cantidad, false)) {
        window.location.href = "resumenCompra.html";
    }
});

botonFavorito.addEventListener("click", () => {
    const marcado = botonFavorito.getAttribute("aria-pressed") === "true";
    botonFavorito.setAttribute("aria-pressed", String(!marcado));
    botonFavorito.setAttribute("aria-label", marcado ? "Marcar como favorito" : "Quitar de favoritos");
    botonFavorito.querySelector("i").className = marcado ? "bi bi-heart" : "bi bi-heart-fill";
});

document.getElementById("catalogo-buscar-form").addEventListener("submit", event => {
    event.preventDefault();
    const busqueda = document.getElementById("catalogo-buscar").value.trim();
    window.location.href = "catalogo.html?buscar=" + encodeURIComponent(busqueda);
});

window.addEventListener("storage", event => {
    if (event.key === window.ColiberLibros.clave) mostrarDetalle();
});

mostrarDetalle();
