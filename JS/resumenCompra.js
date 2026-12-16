document.addEventListener("DOMContentLoaded", () => {
    const CLAVE_CARRITO = window.ColiberCarritoDatos.clave
    const COSTO_ENVIO = 12000;
    const PAGINA_FINALIZAR_COMPRA = "finalizarCompra.html";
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
    function leerCarrito() { return window.ColiberCarritoDatos.leer(); }
    function textoSeguro(valor) {
        return String(valor).replace(/[&<>"']/g, letra => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[letra]));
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
                ? `<img src="${textoSeguro(item.foto)}" alt="Portada de ${textoSeguro(item.nombre)}" class="resumen-item-imagen">`
                : `<div class="resumen-item-imagen"></div>`;
            const fila = document.createElement("div");
            fila.className = "resumen-item";
            fila.innerHTML = `
                <div class="resumen-item-producto">
                    ${portada}
                    <div>
                        <h3 class="resumen-item-nombre">${textoSeguro(item.nombre)}</h3>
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
            const imagenPortada = fila.querySelector("img.resumen-item-imagen");
            if (imagenPortada) {
                imagenPortada.addEventListener("error", () => {
                    const marcador = document.createElement("div");
                    marcador.className = "resumen-item-imagen resumen-item-sin-imagen";
                    marcador.setAttribute("aria-label", "Portada no disponible");
                    marcador.innerHTML = '<i class="bi bi-book" aria-hidden="true"></i>';
                    imagenPortada.replaceWith(marcador);
                }, { once: true });
            }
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

    async function cambiarCantidad(id, operacion) {
        try { await window.ColiberCarritoDatos.cambiarCantidad(id, operacion === 'aumentar' ? 1 : -1); }
        catch (error) { alert(error.message || 'No se pudo actualizar el carrito.'); }
        mostrarResumen();
    }
    async function eliminarItem(id) {
        try { await window.ColiberCarritoDatos.eliminar(id); }
        catch { alert('No se pudo eliminar el libro del carrito.'); }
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

        window.location.href = PAGINA_FINALIZAR_COMPRA;
    });

    window.addEventListener('coliber:carrito-actualizado', mostrarResumen);

    window.addEventListener("coliber:sesion-iniciada", () => {
        window.ColiberCarritoDatos.sincronizar().catch((error) => {
            console.error("No se pudo cargar el carrito de la cuenta:", error);
            alert(error.message || "No se pudo cargar el carrito de la cuenta.");
        });
    });

    mostrarResumen();
    window.ColiberCarritoDatos.sincronizar().catch((error) => {
        console.error("No se pudo cargar el carrito de la cuenta:", error);
        alert(error.message || "No se pudo cargar el carrito de la cuenta.");
    });
});