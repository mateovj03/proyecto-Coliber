document.addEventListener("DOMContentLoaded", () => {
    const CLAVE_CARRITO = "coliber-carrito-v1"
    const COSTO_ENVIO = 12000;
    const PAGINA_CATALOGO = "catalogo.html";
    const listaProductos = document.getElementById("resumen-lista");
    const mensajeVacio = document.getElementById("resumen-vacio");
    const encabezadoTabla = document.querySelector(".encabezado-tabla");
    const textoSubtotal = document.getElementById("resumen-subtotal");
    const textoDescuentos = document.getElementById("resumen-descuentos");
    const textoEnvio = document.getElementById("resumen-envio");
    const textoTotal = document.getElementById("resumen-total");
    const botonPago = document.getElementById("proceder-pago-btn");


    // mostrar en pesos colombianos
    const precioColombiano = new Intl.NumberFormat("es-CO", {
        style: "currency",
        currency: "COP",
        maximumFractionDigits: 0
    })

    //leer y guardar carrito
    function leerCarrito() {
        try {
            const guardado = localStorage.getItem(CLAVE_CARRITO);
            const carrito = guardado ? JSON.parse(guardado) : [];
            return Array.isArray(carrito) ? carrito : [];
        } catch {
            return [];
        }
    }

    function guardarCarrito(carrito) {
        localStorage.setItem(CLAVE_CARRITO, JSON.stringify(carrito))
    }

    //dibujar datos
    function mostrarResumen() {
        const carrito = leerCarrito();
        listaProductos.innerHTML = "";

        //si no hay productos
        if (carrito.length === 0) {
            mensajeVacio.hidden = false;
            encabezadoTabla.hidden = true;
            botonPago.hidden = true;
            textoSubtotal.textContent = precioColombiano.format(0);
            textoDescuentos.textContent = precioColombiano.format(0);
            textoEnvio.textContent = precioColombiano.format(0)
            textoTotal.textContent = precioColombiano.format(0);
            return;
        }

        mensajeVacio.hidden = true;
        encabezadoTabla.hidden = false;
        botonPago.hidden = false;
        botonPago.disabled = false;

        let subtotal = 0;

        carrito.forEach((item) => {
            const totalItem = item.precio * item.cantidad;
            subtotal += totalItem;

            const portada = item.foto
                ? `<img src="${item.foto}" alt="Portada de ${item.nombre}" class="resumen-item-imagen">`
                : `<div class="resumen-item-imagen"></div>`;
            const fila = document.createElement("div");
            fila.className = "resumen-item";
            fila.innerHTML = `
                <div class="resumen-item-producto">
                    ${portada}
                    <div>
                        <h3 class="resumen-item-nombre">${item.nombre}</h3>
                        <p class="resumen-item-detalle">Suministrado y entregado por Coliber</p>
                    </div>
                </div>

                <div>
                    <div class="resumen-cantidad">
                        <button type="button" class="disminuir" data-id="${item.id}" aria-label="Disminuir cantidad">−</button>
                        <span>${item.cantidad}</span>
                        <button type="button" class="aumentar" data-id="${item.id}" aria-label="Aumentar cantidad">+</button>
                    </div>
                </div>

                <div class="resumen-item-subtotal">${precioColombiano.format(item.precio)}</div>

                <div class="resumen-item-total">
                    <span>${precioColombiano.format(totalItem)}</span>
                    <button type="button" class="resumen-eliminar eliminar" data-id="${item.id}" aria-label="Eliminar del carrito">
                        <i class="bi bi-x-lg" aria-hidden="true"></i>
                    </button>
                </div>
            `;
            listaProductos.appendChild(fila);
        });

        //totales
        const descuentos = 0;
        const total = subtotal - descuentos + COSTO_ENVIO;

        textoSubtotal.textContent = precioColombiano.format(subtotal);
        textoDescuentos.textContent = precioColombiano.format(descuentos);
        textoEnvio.textContent = precioColombiano.format(COSTO_ENVIO);
        textoTotal.textContent = precioColombiano.format(total);

    }

    //cambiar cantidad
    function cambiarCantidad(idLibro, operacion) {
        const carrito = leerCarrito();
        const libros = window.ColiberLibros.leer();

        const libroInv = libros.find((l) => String(l.id) === String(idLibro));
        const indexItem = carrito.findIndex((i) => String(i.id) === String(idLibro));

        if (indexItem === -1 || !libroInv) return;

        if (operacion === "aumentar") {
            if (libroInv.stock > 0) {
                carrito[indexItem].cantidad += 1;
                libroInv.stock -= 1;
            } else {
                alert("No hay stock de este libro");
                return;
            }
        } else {
            carrito[indexItem].cantidad -= 1;
            libroInv.stock += 1;

            if (carrito[indexItem].cantidad <= 0) {
                carrito.splice(indexItem, 1);
            }
        }

        guardarCarrito(carrito);
        window.ColiberLibros.guardar(libros);
        mostrarResumen();
    }

    //eliminar producto
    function eliminarItem(idLibro) {
        const carrito = leerCarrito();
        const libros = window.ColiberLibros.leer();
        const indexItem = carrito.findIndex((i) => String(i.id) === String(idLibro));
        const libroInv = libros.find((l) => String(l.id) === String(idLibro));

        if (indexItem === -1) return;

        if (libroInv) libroInv.stock += carrito[indexItem].cantidad;
        carrito.splice(indexItem, 1);
        guardarCarrito(carrito);
        window.ColiberLibros.guardar(libros);
        mostrarResumen();
    }

    //Clics en los botones de cada producto
    listaProductos.addEventListener("click", (e) => {
        const boton = e.target.closest("button");
        if (!boton) return;

        const idLibro = boton.getAttribute("data-id");
        if (!idLibro) return;


        if (boton.classList.contains("aumentar")) {
            cambiarCantidad(idLibro, "aumentar");
        } else if (boton.classList.contains("disminuir")) {
            cambiarCantidad(idLibro, "disminuir");
        } else if (boton.classList.contains("eliminar")) {
            eliminarItem(idLibro);
        }
    });

    //proceder al pago
    botonPago.addEventListener("click", () => {
        if (leerCarrito().length === 0) {
            alert("Yu carrito está vacío");
            return;
        }

        alert("Compra exitosa, gracias por tu pedidio en Coliber");
        guardarCarrito([]);
        window.location.href = PAGINA_CATALOGO;
    });

    window.addEventListener("storage", (event) => {
        if (event.key === CLAVE_CARRITO) {
            mostrarResumen();
        }
    });

    mostrarResumen();
});