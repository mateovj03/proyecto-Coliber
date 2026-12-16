document.addEventListener("DOMContentLoaded", () => {
    const CLAVE_CARRITO = window.ColiberCarritoDatos.clave;
    const COSTO_ENVIO = 12000;
    const API_COLOMBIA = "https://api-colombia.com/api/v1";

    const formIdentificacion = document.getElementById("form-identificacion");
    const formEnvio = document.getElementById("form-envio");
    const formPago = document.getElementById("form-pago");
    const departamentoSelect = document.getElementById("env-departamento");
    const municipioSelect = document.getElementById("env-municipio");
    let pedidoFinalizado = false;

    const precioColombiano = new Intl.NumberFormat("es-CO", {
        style: "currency",
        currency: "COP",
        maximumFractionDigits: 0
    });

    function leerCarrito() { return window.ColiberCarritoDatos.leer(); }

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

    let intentoPedido = null;
    let enviandoPedido = false;
    const botonPagar = document.getElementById('btn-pagar');
    const resultadoPedido = document.getElementById('pago-resultado');
    botonPagar.disabled = true;

    window.ColiberCarritoDatos.sincronizar().then(() => {
        mostrarResumenPedido();
        botonPagar.disabled = false;
    }).catch(error => {
        resultadoPedido.hidden = false;
        resultadoPedido.textContent = error.message;
        botonPagar.disabled = false;
    });
    window.addEventListener('coliber:carrito-actualizado', mostrarResumenPedido);

    formPago.addEventListener('submit', async evento => {
        evento.preventDefault();
        if (pedidoFinalizado || enviandoPedido || !formPago.reportValidity()) return;
        const sesion = window.ColiberApi.sesionActiva();
        resultadoPedido.hidden = false;
        if (!sesion) {
            resultadoPedido.textContent = 'Inicia sesión con tu correo para registrar el pedido.';
            return;
        }
        enviandoPedido = true;
        botonPagar.disabled = true;
        resultadoPedido.textContent = 'Guardando tu pedido...';
        try {
            if (intentoPedido && intentoPedido.idUsuario !== sesion.idUsuario) {
                throw new Error('La sesión cambió. Recarga la página antes de continuar.');
            }
            if (!intentoPedido) {
                await window.ColiberCarritoDatos.sincronizar();
                const carrito = leerCarrito();
                if (!carrito.length) throw new Error('Tu carrito está vacío.');
                // Actualiza precio y disponibilidad con la API antes de crear el pedido.
                const libros = await window.ColiberLibros.listar();
                const porId = new Map(libros.map(libro => [String(libro.id), libro]));
                let precioCambio = false;
                for (const item of carrito) {
                    const libro = porId.get(String(item.id));
                    if (!libro || libro.stock < item.cantidad) throw new Error('Revisa la disponibilidad de ' + item.nombre + ' antes de continuar.');
                    if (libro.precio !== item.precio) precioCambio = true;
                }
                if (precioCambio) {
                    mostrarResumenPedido();
                    throw new Error('Cambió el precio de un libro. Revisa el resumen y vuelve a confirmar el pedido.');
                }
                const departamento = departamentoSelect.options[departamentoSelect.selectedIndex];
                const municipio = municipioSelect.options[municipioSelect.selectedIndex];
                const detallesDireccion = [document.getElementById('env-complemento').value.trim(),
                    'Destinatario: ' + document.getElementById('env-destinatario').value.trim()].filter(Boolean).join('. ');
                if (detallesDireccion.length > 150) throw new Error('Reduce la información adicional y el destinatario: juntos admiten 150 caracteres.');
                const metodo = document.querySelector('.metodo-pago.activo').textContent.trim().replace(/\s+/g, ' ');
                intentoPedido = {
                    idUsuario: sesion.idUsuario, carrito, metodo, referencia: 'COL-' + Date.now(),
                    direccion: { departamento: departamento.textContent, ciudad: municipio.textContent,
                        barrio: document.getElementById('env-barrio').value.trim(),
                        direccion: document.getElementById('env-direccion-completa').value.trim(),
                        detallesDireccion, codigoPostal: '' },
                    idDireccion: null, idPedido: null, detallesEnviados: 0
                };
            }
            const intento = intentoPedido;
            if (!intento.idDireccion) {
                const direccion = await window.ColiberApi.crearDireccion(sesion.idUsuario, intento.direccion);
                if (!direccion || !direccion.idDireccion) throw new Error('El servidor no devolvió el identificador de la dirección.');
                intento.idDireccion = direccion.idDireccion;
            }
            if (!intento.idPedido) {
                const subtotal = intento.carrito.reduce((total, item) => total + item.precio * item.cantidad, 0);
                const pedido = await window.ColiberApi.crearPedido({
                    fechaPedido: null, estado: 'Pendiente', referencia: intento.referencia,
                    subtotal, descuento: 0, costoEnvio: COSTO_ENVIO, total: subtotal + COSTO_ENVIO,
                    metodoPago: intento.metodo, idUsuario: intento.idUsuario,
                    idDireccion: intento.idDireccion, detalles: []
                });
                const id = pedido && (pedido.IDPedido || pedido.idPedido || pedido.id);
                if (!id) throw new Error('El pedido fue creado, pero no se recibió su identificador.');
                intento.idPedido = id;
            }
            // Un reintento con ID conocido continúa los detalles pendientes, sin crear otro pedido.
            while (intento.detallesEnviados < intento.carrito.length) {
                const item = intento.carrito[intento.detallesEnviados];
                await window.ColiberApi.crearDetallePedido(intento.idPedido, {
                    cantidad: item.cantidad, precioUnitario: item.precio,
                    subtotal: item.precio * item.cantidad, idLibro: Number(item.id)
                });
                intento.detallesEnviados += 1;
            }
            pedidoFinalizado = true;
            let carritoLimpio = true;
            try { await window.ColiberCarritoDatos.vaciar(); }
            catch (error) { carritoLimpio = false; console.error('No se pudo vaciar el carrito:', error); }
            botonPagar.hidden = true;
            resultadoPedido.textContent = 'Pedido ' + intento.idPedido + ' registrado. Método seleccionado: ' + intento.metodo + '.';
            if (!carritoLimpio) resultadoPedido.textContent += ' No pudimos vaciar el carrito. Revisa su contenido antes de volver a comprar.';
            formPago.querySelectorAll('input, select, button').forEach(campo => { campo.disabled = true; });
            metodosPago.forEach(boton => { boton.disabled = true; });
            if (carritoLimpio) window.setTimeout(() => { window.location.href = 'inicio.html'; }, 3000);
        } catch (error) {
            const pendiente = intentoPedido && intentoPedido.idPedido;
            resultadoPedido.textContent = (pendiente ? 'El pedido ' + pendiente + ' está pendiente de completar. ' : '') + error.message;
        } finally {
            enviandoPedido = false;
            if (!pedidoFinalizado) botonPagar.disabled = false;
        }
    });

    cargarDepartamentos();
    mostrarResumenPedido();
});
