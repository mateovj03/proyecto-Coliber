document.addEventListener("DOMContentLoaded", () => {
    const CLAVE_CARRITO = "coliber-carrito-v1";
    const COSTO_ENVIO = 12000;
    const API_COLOMBIA = "https://api-colombia.com/api/v1";

    const formIdentificacion = document.getElementById("form-identificacion");
    const formEnvio = document.getElementById("form-envio");
    const formPago = document.getElementById("form-pago");
    const departamentoSelect = document.getElementById("env-departamento");
    const municipioSelect = document.getElementById("env-municipio");
    let pedidoFinalizado = false;
    const carritoPedido = leerCarrito();

    const precioColombiano = new Intl.NumberFormat("es-CO", {
        style: "currency",
        currency: "COP",
        maximumFractionDigits: 0
    });

    function leerCarrito() {
        try {
            const guardado = localStorage.getItem(CLAVE_CARRITO);
            const carrito = guardado ? JSON.parse(guardado) : [];
            return Array.isArray(carrito) ? carrito : [];
        } catch {
            return [];
        }
    }

    function mostrarResumenPedido() {
        const carrito = leerCarrito();
        const subtotal = carrito.reduce((total, item) =>
            total + (Number(item.precio) || 0) * (Number(item.cantidad) || 0), 0);
        const tieneProductos = carrito.length > 0;

        document.getElementById("pago-subtotal").textContent = precioColombiano.format(subtotal);
        document.getElementById("pago-descuento").textContent = precioColombiano.format(0);
        document.getElementById("pago-envio").textContent =
            precioColombiano.format(tieneProductos ? COSTO_ENVIO : 0);
        document.getElementById("pago-total").textContent =
            precioColombiano.format(tieneProductos ? subtotal + COSTO_ENVIO : 0);

        return tieneProductos;
    }

    function activarPaso(numero) {
        for (let paso = 1; paso <= 3; paso += 1) {
            const indicador = document.getElementById(`indicador-${paso}`);
            const tarjeta = document.getElementById(`paso-${paso}`);
            const formulario = document.getElementById(`form-${paso === 1 ? "identificacion" : paso === 2 ? "envio" : "pago"}`);

            indicador.classList.remove("activo");
            indicador.removeAttribute("aria-current");

            if (paso === numero) {
                indicador.classList.add("activo");
                indicador.setAttribute("aria-current", "step");
                tarjeta.classList.remove("paso-bloqueado");
                if (formulario) formulario.hidden = false;
            }
        }
    }

    formIdentificacion.addEventListener("submit", (evento) => {
        evento.preventDefault();
        if (!formIdentificacion.reportValidity()) return;

        formIdentificacion.hidden = true;
        document.getElementById("indicador-1").classList.remove("activo");
        formEnvio.hidden = false;
        document.getElementById("paso-2").classList.remove("paso-bloqueado");
        document.getElementById("indicador-2").classList.add("activo");
        document.getElementById("indicador-2").setAttribute("aria-current", "step");
        document.getElementById("paso-2").scrollIntoView({ behavior: "smooth" });
    });

    function mostrarErrorDepartamentos(mensaje) {
        departamentoSelect.innerHTML = `<option value="">${mensaje}</option>`;
        municipioSelect.innerHTML = '<option value="">Selecciona un departamento</option>';
    }

    async function cargarDepartamentos() {
        try {
            const respuesta = await fetch(`${API_COLOMBIA}/Department`);
            if (!respuesta.ok) throw new Error("No se pudieron cargar los departamentos");

            const departamentos = await respuesta.json();
            departamentoSelect.innerHTML = '<option value="">Selecciona un departamento</option>';

            departamentos
                .sort((a, b) => a.name.localeCompare(b.name, "es"))
                .forEach((departamento) => {
                    const opcion = document.createElement("option");
                    opcion.value = departamento.id;
                    opcion.textContent = departamento.name;
                    opcion.dataset.nombre = departamento.name;
                    departamentoSelect.appendChild(opcion);
                });
        } catch {
            mostrarErrorDepartamentos("Error al cargar departamentos");
        }
    }

    async function cargarMunicipios(departamentoId) {
        municipioSelect.innerHTML = '<option value="">Cargando municipios...</option>';
        municipioSelect.disabled = true;

        if (!departamentoId) {
            municipioSelect.innerHTML = '<option value="">Selecciona un departamento</option>';
            municipioSelect.disabled = false;
            return;
        }

        try {
            const respuesta = await fetch(`${API_COLOMBIA}/Department/${departamentoId}/cities`);
            if (!respuesta.ok) throw new Error("No se pudieron cargar los municipios");

            const municipios = await respuesta.json();
            municipioSelect.innerHTML = '<option value="">Selecciona un municipio</option>';

            municipios
                .sort((a, b) => a.name.localeCompare(b.name, "es"))
                .forEach((municipio) => {
                    const opcion = document.createElement("option");
                    opcion.value = municipio.id;
                    opcion.textContent = municipio.name;
                    municipioSelect.appendChild(opcion);
                });
        } catch {
            municipioSelect.innerHTML = '<option value="">Error al cargar municipios</option>';
        } finally {
            municipioSelect.disabled = false;
        }
    }

    departamentoSelect.addEventListener("change", () => {
        cargarMunicipios(departamentoSelect.value);
    });

    function actualizarDireccion() {
        const via = document.getElementById("env-via").value;
        const numeroVia = document.getElementById("env-numero-via").value.trim();
        const numeroFinal = document.getElementById("env-numero-2").value.trim();
        const complemento = document.getElementById("env-complemento").value.trim();
        const partes = [via, numeroVia, numeroVia ? "#" : "", numeroFinal, complemento].filter(Boolean);
        document.getElementById("env-direccion-completa").value = partes.join(" ");
    }

    ["env-via", "env-numero-via", "env-numero-2", "env-complemento"].forEach((id) => {
        document.getElementById(id).addEventListener("input", actualizarDireccion);
        document.getElementById(id).addEventListener("change", actualizarDireccion);
    });

    municipioSelect.addEventListener("change", () => {
        const municipio = municipioSelect.options[municipioSelect.selectedIndex];
        if (municipio && municipio.value) {
            document.getElementById("env-ubicacion").textContent = municipio.textContent;
        }
    });

    formEnvio.addEventListener("submit", (evento) => {
        evento.preventDefault();
        if (!formEnvio.reportValidity()) return;

        formEnvio.hidden = true;
        document.getElementById("indicador-2").classList.remove("activo");
        document.getElementById("indicador-3").classList.add("activo");
        document.getElementById("indicador-3").setAttribute("aria-current", "step");
        document.getElementById("paso-3").classList.remove("paso-bloqueado");
        formPago.hidden = false;
        mostrarResumenPedido();
        document.getElementById("paso-3").scrollIntoView({ behavior: "smooth" });
    });

    const metodosPago = document.querySelectorAll(".metodo-pago");
    const panelesPago = document.querySelectorAll(".pago-panel");

    function seleccionarMetodo(metodo) {
        metodosPago.forEach((boton) => {
            const seleccionado = boton.dataset.metodo === metodo;
            boton.classList.toggle("activo", seleccionado);
            boton.setAttribute("aria-pressed", String(seleccionado));
        });

        panelesPago.forEach((panel) => {
            const activo = panel.id === `panel-${metodo}`;
            panel.hidden = !activo;
            panel.querySelectorAll("input, select").forEach((campo) => {
                campo.required = activo && campo.classList.contains("campo-pago") &&
                    ["pse-persona", "pago-banco", "pse-tipo-documento", "pse-documento", "pse-correo",
                        "tar-numero", "tar-nombre", "tar-vence", "tar-cvv",
                        "tar-tipo-documento", "tar-documento", "efecty-documento", "efecty-celular"]
                        .includes(campo.id);
            });
        });
    }

    metodosPago.forEach((boton) => {
        boton.addEventListener("click", () => seleccionarMetodo(boton.dataset.metodo));
    });

    seleccionarMetodo("pse");

    const botonCupon = document.getElementById("btn-cupon-regalo");
    const contenedorCupon = document.getElementById("cupon-regalo");
    botonCupon.addEventListener("click", () => {
        const abierto = contenedorCupon.hidden;
        contenedorCupon.hidden = !abierto;
        botonCupon.setAttribute("aria-expanded", String(abierto));
    });

    document.getElementById("btn-aplicar-cupon").addEventListener("click", () => {
        const codigo = document.getElementById("pago-cupon").value.trim();
        document.getElementById("pago-cupon-mensaje").textContent =
            codigo ? "El cupón será validado al confirmar el pedido." : "Ingresa un código.";
    });

    formPago.addEventListener("submit", async (evento) => {
        evento.preventDefault();
        if (pedidoFinalizado) return;

        if (carritoPedido.length === 0) {
            document.getElementById("pago-resultado").hidden = false;
            document.getElementById("pago-resultado").textContent = "Tu carrito está vacío.";
            return;
        }
        if (!formPago.reportValidity()) return;

        const metodoActivo = document.querySelector(".metodo-pago.activo");
        const resultado = document.getElementById("pago-resultado");
        const botonPagar = document.getElementById("btn-pagar");
        const idUsuario = localStorage.getItem("usuarioId");

        if (!idUsuario) {
            resultado.hidden = false;
            resultado.textContent = "Inicia sesión con tu correo para registrar el pedido.";
            return;
        }

        botonPagar.disabled = true;
        resultado.hidden = false;
        resultado.textContent = "Guardando tu pedido...";

        try {
            const departamento = departamentoSelect.options[departamentoSelect.selectedIndex];
            const municipio = municipioSelect.options[municipioSelect.selectedIndex];
            const direccionCreada = await window.ColiberApi.crearDireccion(idUsuario, {
                departamento: departamento.textContent,
                ciudad: municipio.textContent,
                barrio: document.getElementById("env-barrio").value.trim(),
                direccion: document.getElementById("env-direccion-completa").value.trim(),
                detallesDireccion: [
                    document.getElementById("env-complemento").value.trim(),
                    `Destinatario: ${document.getElementById("env-destinatario").value.trim()}`
                ].filter(Boolean).join(". "),
                codigoPostal: ""
            });

            const subtotal = carritoPedido.reduce((total, item) =>
                total + (Number(item.precio) || 0) * (Number(item.cantidad) || 0), 0);
            const descuento = 0;
            const costoEnvio = COSTO_ENVIO;
            const total = subtotal - descuento + costoEnvio;
            const metodoPago = metodoActivo.textContent.trim().replace(/\s+/g, " ");

            const pedidoCreado = await window.ColiberApi.crearPedido({
                fechaPedido: null,
                estado: "Pendiente",
                referencia: `COL-${Date.now()}`,
                subtotal,
                descuento,
                costoEnvio,
                total,
                metodoPago,
                idUsuario,
                idDireccion: direccionCreada.idDireccion,
                detalles: []
            });

            const idPedido = pedidoCreado.IDPedido || pedidoCreado.idPedido || pedidoCreado.id;
            if (!idPedido) {
                throw new Error("El pedido fue creado, pero no se recibió su identificador.");
            }

            for (const item of carritoPedido) {
                const precio = Number(item.precio) || 0;
                const cantidad = Number(item.cantidad) || 0;
                await window.ColiberApi.crearDetallePedido(idPedido, {
                    cantidad,
                    precioUnitario: precio,
                    subtotal: precio * cantidad,
                    idLibro: Number(item.id)
                });
            }

            try {
                await window.ColiberApi.vaciarCarrito(idUsuario);
            } catch (error) {
                console.warn("No se pudo vaciar el carrito remoto:", error);
            }
            localStorage.removeItem(CLAVE_CARRITO);
            pedidoFinalizado = true;
            botonPagar.style.display = "none";
            resultado.textContent =
                `¡Gracias por tu compra! Pedido ${idPedido} registrado con ${metodoPago}.`;
            formPago.reset();
            formPago.querySelectorAll("input, select").forEach((campo) => {
                campo.disabled = true;
            });
            metodosPago.forEach((boton) => {
                boton.disabled = true;
            });
            window.setTimeout(() => {
                window.location.href = "inicio.html";
            }, 3000);
        } catch (error) {
            botonPagar.disabled = false;
            resultado.textContent = error.message || "No se pudo registrar el pedido.";
        }
    });

    cargarDepartamentos();
    mostrarResumenPedido();
});
