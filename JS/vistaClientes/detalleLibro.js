const idLibro = new URLSearchParams(window.location.search).get('id');
const detalleContenido = document.getElementById('detalle-contenido');
const detalleNoEncontrado = document.getElementById('detalle-no-encontrado');
const detalleEstado = document.getElementById('detalle-estado');
const botonReintentarDetalle = document.getElementById('detalle-reintentar');
const botonComprarDetalle = document.getElementById('detalle-comprar');
const botonComprarAhora = document.getElementById('detalle-comprar-ahora');
const cantidadDetalle = document.getElementById('detalle-cantidad');
const botonCantidadMenos = document.getElementById('detalle-cantidad-menos');
const botonCantidadMas = document.getElementById('detalle-cantidad-mas');
const botonFavorito = document.getElementById('detalle-favorito');
let libroActual = null;
let cargandoDetalle = false;
const precioDetalle = new Intl.NumberFormat('es-CO', {
    style: 'currency', currency: 'COP', maximumFractionDigits: 0
});

function unidadesDisponibles() {
    return libroActual ? Math.max(0, libroActual.stock - window.ColiberCarritoDatos.cantidad(libroActual.id)) : 0;
}

function mostrarDetalle() {
    if (!libroActual) return;
    const libro = libroActual;
    detalleContenido.hidden = false;
    detalleNoEncontrado.hidden = true;
    detalleEstado.hidden = true;
    document.title = libro.nombre + ' | Coliber';
    document.getElementById('detalle-ruta-nombre').textContent = libro.nombre;
    document.getElementById('detalle-titulo').textContent = libro.nombre;
    document.getElementById('detalle-precio').textContent = precioDetalle.format(libro.precio);
    const condicion = document.getElementById('detalle-condicion');
    condicion.textContent = libro.condicion || 'No registrado';
    condicion.classList.toggle('usado', libro.condicion.toLowerCase() === 'usado');
    for (const [campo, valor] of Object.entries({
        'detalle-ficha-autor': libro.autor, 'detalle-ficha-genero': libro.categoria,
        'detalle-ficha-editorial': libro.editorial, 'detalle-ficha-referencia': libro.isbn,
        'detalle-ficha-edicion': libro.edicion, 'detalle-ficha-anio': libro.anio
    })) {
        document.getElementById(campo).textContent = valor === null || valor === undefined || String(valor).trim() === ''
            ? 'No registrado' : String(valor);
    }
    document.getElementById('detalle-descripcion').textContent = libro.descripcion
        || 'Aún no hay una descripción registrada para este libro.';
    const disponibilidad = document.getElementById('detalle-stock');
    disponibilidad.textContent = libro.stock > 0 ? libro.stock + ' disponibles' : 'Agotado';
    disponibilidad.classList.toggle('agotado', libro.stock <= 0);
    const disponibles = unidadesDisponibles();
    botonComprarDetalle.disabled = disponibles <= 0;
    botonComprarAhora.disabled = disponibles <= 0;
    cantidadDetalle.disabled = disponibles <= 0;
    cantidadDetalle.max = String(disponibles);
    cantidadDetalle.value = String(Math.min(Math.max(1, Number(cantidadDetalle.value) || 1), Math.max(1, disponibles)));
    actualizarBotonesCantidad();
    botonComprarDetalle.innerHTML = libro.stock <= 0 ? 'Agotado' : disponibles <= 0 ? 'En el carrito'
        : '<i class="bi bi-cart3" aria-hidden="true"></i> Añadir al carrito';
    const portada = document.getElementById('detalle-portada');
    function mostrarIniciales() {
        const iniciales = document.createElement('span');
        iniciales.className = 'detalle-sin-imagen';
        iniciales.textContent = libro.nombre.slice(0, 2).toUpperCase();
        portada.replaceChildren(iniciales);
    }
    if (libro.foto) {
        const imagen = document.createElement('img');
        imagen.src = libro.foto;
        imagen.alt = 'Portada de ' + libro.nombre;
        imagen.onerror = mostrarIniciales;
        portada.replaceChildren(imagen);
    } else mostrarIniciales();
}

async function cargarDetalle() {
    if (cargandoDetalle) return;
    detalleContenido.hidden = true;
    detalleNoEncontrado.hidden = true;
    if (!idLibro || !/^\d+$/.test(idLibro) || Number(idLibro) <= 0) {
        detalleEstado.hidden = true;
        detalleNoEncontrado.hidden = false;
        return;
    }
    cargandoDetalle = true;
    detalleEstado.hidden = false;
    detalleEstado.querySelector('h2').textContent = 'Cargando libro';
    detalleEstado.querySelector('p').textContent = 'Estamos consultando la información del libro.';
    botonReintentarDetalle.hidden = true;
    try {
        libroActual = await window.ColiberLibros.buscar(idLibro);
        mostrarDetalle();
    } catch (error) {
        libroActual = null;
        if (error.estado === 404) {
            detalleEstado.hidden = true;
            detalleNoEncontrado.hidden = false;
        } else {
            detalleEstado.querySelector('h2').textContent = 'No pudimos cargar este libro';
            detalleEstado.querySelector('p').textContent = error.message;
            botonReintentarDetalle.hidden = false;
        }
    } finally {
        cargandoDetalle = false;
    }
}

function actualizarBotonesCantidad() {
    const cantidad = Number(cantidadDetalle.value);
    const disponibles = unidadesDisponibles();
    botonCantidadMenos.disabled = disponibles <= 0 || !Number.isSafeInteger(cantidad) || cantidad <= 1;
    botonCantidadMas.disabled = disponibles <= 0 || !Number.isSafeInteger(cantidad) || cantidad >= disponibles;
}
function cambiarCantidadDetalle(paso) {
    const disponibles = unidadesDisponibles();
    if (disponibles <= 0) return;
    const actual = Number(cantidadDetalle.value);
    cantidadDetalle.value = String(Math.min(disponibles, Math.max(1, (Number.isSafeInteger(actual) ? actual : 1) + paso)));
    actualizarBotonesCantidad();
}
botonCantidadMenos.addEventListener('click', () => cambiarCantidadDetalle(-1));
botonCantidadMas.addEventListener('click', () => cambiarCantidadDetalle(1));
cantidadDetalle.addEventListener('input', actualizarBotonesCantidad);
cantidadDetalle.addEventListener('change', () => cambiarCantidadDetalle(0));

async function agregarDetalleAlCarrito(comprarAhora) {
    const cantidad = Number(cantidadDetalle.value);
    if (!libroActual || !Number.isSafeInteger(cantidad) || cantidad < 1 || cantidad > unidadesDisponibles()) {
        alert('Selecciona una cantidad válida según las unidades disponibles.');
        cantidadDetalle.focus();
        return;
    }
    botonComprarDetalle.disabled = true;
    botonComprarAhora.disabled = true;
    try {
        libroActual = await window.ColiberCarritoDatos.agregar(libroActual.id, cantidad);
        if (comprarAhora) {
            window.location.href = 'resumenCompra.html';
            return;
        }
        const panel = document.getElementById('offcanvasWithBothOptions');
        if (window.bootstrap && panel) window.bootstrap.Offcanvas.getOrCreateInstance(panel).show();
    } catch (error) {
        alert(error.message || 'No se pudo actualizar el carrito.');
    } finally {
        mostrarDetalle();
    }
}
botonComprarDetalle.addEventListener('click', () => agregarDetalleAlCarrito(false));
botonComprarAhora.addEventListener('click', () => agregarDetalleAlCarrito(true));
botonReintentarDetalle.addEventListener('click', cargarDetalle);
botonFavorito.addEventListener('click', () => {
    const marcado = botonFavorito.getAttribute('aria-pressed') === 'true';
    botonFavorito.setAttribute('aria-pressed', String(!marcado));
    botonFavorito.setAttribute('aria-label', marcado ? 'Marcar como favorito' : 'Quitar de favoritos');
    botonFavorito.querySelector('i').className = marcado ? 'bi bi-heart' : 'bi bi-heart-fill';
});
document.getElementById('catalogo-buscar-form').addEventListener('submit', evento => {
    evento.preventDefault();
    const busqueda = document.getElementById('catalogo-buscar').value.trim();
    window.location.href = 'catalogo.html?buscar=' + encodeURIComponent(busqueda);
});
window.addEventListener('coliber:carrito-actualizado', () => { if (!cargandoDetalle) mostrarDetalle(); });
window.addEventListener('focus', cargarDetalle);
cargarDetalle();
