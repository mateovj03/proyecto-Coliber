document.addEventListener("DOMContentLoaded", () => {
    const CLAVE_CARRITO = "coliber-carrito-v1";

    const contenedorCarrito = document.getElementById("cart-items");
    const contadorCarrito = document.getElementById("cart-counter"); // Elemento para cantidad de productos
    const totalCarritoElem = document.getElementById("cart-total");
    const btnVaciarCarrito = document.getElementById("clear-cart-btn");
    const btnCheckout = document.getElementById("checkout-btn");
    const panelCarrito = document.getElementById("offcanvasWithBothOptions");

    if (panelCarrito) {
        panelCarrito.addEventListener("show.bs.offcanvas", () => {
            document.body.classList.add("carrito-abierto");
        });
        panelCarrito.addEventListener("hidden.bs.offcanvas", () => {
            document.body.classList.remove("carrito-abierto");
        });
    }

    const precioColombiano = new Intl.NumberFormat("es-CO", {
        style: "currency",
        currency: "COP",
        maximumFractionDigits: 0
    });

    function leerCarrito() {
        try {
            const guardado = localStorage.getItem(CLAVE_CARRITO);
            const carrito = guardado ? JSON.parse(guardado) : []; // Devuelve un array vacío si no hay datos
            return Array.isArray(carrito) ? carrito : []; // Asegura que siempre se devuelva un array
        } catch {
            return [];
        }
    }

    function guardarCarrito(carrito) {
        localStorage.setItem(CLAVE_CARRITO, JSON.stringify(carrito));
    }

    function obtenerSesionApi() {
        return window.ColiberApi ? window.ColiberApi.sesionActiva() : null;
    }

    async function refrescarCarritoApi() {
        const sesion = obtenerSesionApi();
        if (!sesion) return;

        const carrito = await window.ColiberApi.obtenerCarrito(
            sesion.idUsuario,
            window.ColiberLibros.leer()
        );
        guardarCarrito(carrito);
        renderizarCarrito();
    }

    let sincronizacionInicial = Promise.resolve();

    async function agregar(libro, cantidad) {
        const libros = window.ColiberLibros.leer();
        const libroInventario = libros.find((item) => String(item.id) === String(libro.id));
        const sesion = obtenerSesionApi();
        if (!sesion && (!libroInventario || Number(libroInventario.stock) < cantidad)) {
            throw new Error("No hay suficientes unidades disponibles.");
        }

        if (sesion) {
            await sincronizacionInicial;
            const detalle = await window.ColiberApi.agregarAlCarrito(sesion.idUsuario, libro.id, cantidad);
            const carrito = leerCarrito();
            const existente = carrito.find((item) => String(item.id) === String(libro.id));
            if (existente) {
                existente.cantidad = Number(detalle.cantidad);
            } else {
                carrito.push({
                    id: libro.id,
                    nombre: libro.nombre,
                    precio: libro.precio,
                    foto: libro.foto || libro.imagen,
                    cantidad: Number(detalle.cantidad)
                });
            }
            guardarCarrito(carrito);
        } else {
            const carrito = leerCarrito();
            const existente = carrito.find((item) => String(item.id) === String(libro.id));
            if (existente) {
                existente.cantidad += cantidad;
            } else {
                carrito.push({
                    id: libro.id,
                    nombre: libro.nombre,
                    precio: libro.precio,
                    foto: libro.foto || libro.imagen,
                    cantidad
                });
            }
            guardarCarrito(carrito);
        }

        if (libroInventario) {
            libroInventario.stock -= cantidad;
            window.ColiberLibros.guardar(libros);
        }
        renderizarCarrito();
        if (typeof window.mostrarCatalogo === "function") window.mostrarCatalogo();
        if (typeof window.mostrarProductos === "function") window.mostrarProductos();
    }

    // Dibuja los productos en el offcanvas de Bootstrap
    function renderizarCarrito() {
        
        const carrito = leerCarrito();
        const cantidadTotal = carrito.reduce((total, item) => total + (Number(item.cantidad) || 0), 0); // Suma la cantidad de cada item, asegurando que sea un número
        if (contadorCarrito) { // Actualiza el contador de productos en el carrito
            contadorCarrito.textContent = cantidadTotal; // Actualiza el número visible en el icono del carrito
            contadorCarrito.setAttribute("aria-label", `${cantidadTotal} productos en el carrito`); // Mejora de accesibilidad para lectores de pantalla
            contadorCarrito.classList.toggle("con-productos", cantidadTotal > 0); // Cambia la clase si hay productos en el carrito
        }

        if (!contenedorCarrito) return; // Si no existe el contenedor, no hace nada
        contenedorCarrito.innerHTML = "";

        if (carrito.length === 0) {  // Si el carrito está vacío, muestra un mensaje
            contenedorCarrito.innerHTML = `
                <div class="cart-empty"> 
                    <i class="bi bi-cart-x" aria-hidden="true"></i>
                    <p>Tu carrito está vacío</p>
                </div>`;
            if (totalCarritoElem) totalCarritoElem.textContent = precioColombiano.format(0);
            return;
        }

        let total = 0;

        carrito.forEach(item => {
            const subtotalItem = item.precio * item.cantidad;
            total += subtotalItem;

            const portada = item.foto // Si hay foto, la muestra; si no, muestra un placeholder
                ? `<img src="${item.foto}" alt="Portada de ${item.nombre}" class="cart-item-image">` // Si hay foto, la muestra
                : '<div class="cart-item-image cart-item-placeholder" aria-hidden="true"><i class="bi bi-book"></i></div>'; // Si no hay foto, muestra un placeholder

            const divItem = document.createElement("div");
            divItem.className = "cart-item"; // Clase para cada item del carrito
            divItem.innerHTML = `
                <div class="cart-item-producto">
                    ${portada}
                    <div class="cart-item-info">
                        <h3 class="cart-item-name">${item.nombre}</h3>
                        <small class="cart-item-price">${precioColombiano.format(item.precio)} c/u</small>
                    </div>
                </div>
                <div class="cart-item-controls">
                    <button class="cart-quantity-button disminuir" type="button" data-id="${item.id}" aria-label="Disminuir cantidad">−</button>
                    <span class="cart-quantity">${item.cantidad}</span>
                    <button class="cart-quantity-button aumentar" type="button" data-id="${item.id}" aria-label="Aumentar cantidad">+</button>
                    <button class="cart-remove-button eliminar" type="button" data-id="${item.id}" aria-label="Eliminar del carrito"><i class="bi bi-trash" aria-hidden="true"></i></button>
                </div>
            `;
            contenedorCarrito.appendChild(divItem);
        });

        if (totalCarritoElem) {
            totalCarritoElem.textContent = precioColombiano.format(total);
        }
    }

    window.ColiberCarrito = {
        actualizar: renderizarCarrito,
        agregar
    };

    // Modifica cantidades y sincroniza el stock con el almacenamiento general de Coliber
    async function cambiarCantidad(idLibro, operacion) {
        let carrito = leerCarrito();
        let libros = window.ColiberLibros.leer();
        
        const libroInv = libros.find(l => String(l.id) === String(idLibro));
        const indexItem = carrito.findIndex(i => String(i.id) === String(idLibro));

        if (indexItem === -1 || (!libroInv && !obtenerSesionApi())) return;

        const sesion = obtenerSesionApi();
        let nuevaCantidad = Number(carrito[indexItem].cantidad);
        const stockOriginal = libroInv ? Number(libroInv.stock) : null;
        if (operacion === 'aumentar') {
            if (sesion || (libroInv && libroInv.stock > 0)) {
                nuevaCantidad += 1;
                if (libroInv) libroInv.stock -= 1;
            } else {
                alert("¡No hay más stock disponible de este libro!");
                return;
            }
        } else if (operacion === 'disminuir') {
            nuevaCantidad -= 1;
            if (libroInv) libroInv.stock += 1;
            if (nuevaCantidad <= 0) {
                if (sesion) {
                    try {
                        await window.ColiberApi.eliminarDelCarrito(sesion.idUsuario, idLibro);
                    } catch (error) {
                        if (libroInv) libroInv.stock = stockOriginal;
                        alert(error.message);
                        return;
                    }
                }
                carrito.splice(indexItem, 1);
            }
        }

        if (sesion && nuevaCantidad > 0) {
            try {
                const detalle = await window.ColiberApi.actualizarCantidadCarrito(
                    sesion.idUsuario,
                    idLibro,
                    nuevaCantidad
                );
                carrito[indexItem].cantidad = Number(detalle.cantidad);
            } catch (error) {
                if (libroInv) libroInv.stock = stockOriginal;
                alert(error.message);
                return;
            }
        }

        guardarCarrito(carrito);
        if (libroInv) window.ColiberLibros.guardar(libros);

        renderizarCarrito();
        if (typeof mostrarCatalogo === "function") mostrarCatalogo();
        if (typeof mostrarProductos === "function") mostrarProductos();
    }

    //  Eliminar un producto por completo del carrito
    async function eliminarItem(idLibro) {
        let carrito = leerCarrito();
        let libros = window.ColiberLibros.leer();
        const sesion = obtenerSesionApi();

        const indexItem = carrito.findIndex(i => String(i.id) === String(idLibro));
        const libroInv = libros.find(l => String(l.id) === String(idLibro));

        if (indexItem !== -1) {
            const cantidadEliminada = Number(carrito[indexItem].cantidad) || 0;
            if (sesion) {
                try {
                    await window.ColiberApi.eliminarDelCarrito(sesion.idUsuario, idLibro);
                } catch (error) {
                    alert(error.message);
                    return;
                }
            } else {
                carrito.splice(indexItem, 1);
            }
            if (libroInv) libroInv.stock += cantidadEliminada;

            guardarCarrito(carrito);
            if (libroInv) window.ColiberLibros.guardar(libros);

            renderizarCarrito();
            if (typeof mostrarCatalogo === "function") mostrarCatalogo();
            if (typeof mostrarProductos === "function") mostrarProductos();
        }
    }

    // Eventos de clic dentro del offcanvas
    if (contenedorCarrito) {
        contenedorCarrito.addEventListener("click", (e) => {
            const boton = e.target.closest("button");
            if (!boton) return;

            const idLibro = boton.getAttribute("data-id");
            if (!idLibro) return;

            if (boton.classList.contains("aumentar")) {
                cambiarCantidad(idLibro, 'aumentar');
            } else if (boton.classList.contains("disminuir")) {
                cambiarCantidad(idLibro, 'disminuir');
            } else if (boton.classList.contains("eliminar")) {
                eliminarItem(idLibro);
            }
        });
    }

    if (btnVaciarCarrito) {
        btnVaciarCarrito.addEventListener("click", async () => {
            let carrito = leerCarrito();
            let libros = window.ColiberLibros.leer();

            const sesion = obtenerSesionApi();
            try {
                if (sesion) {
                    await window.ColiberApi.vaciarCarrito(sesion.idUsuario);
                }
                carrito.forEach(item => {
                    const libroInv = libros.find(l => String(l.id) === String(item.id));
                    if (libroInv) libroInv.stock += Number(item.cantidad) || 0;
                });
                guardarCarrito([]);
                window.ColiberLibros.guardar(libros);
            } catch (error) {
                alert(error.message);
                return;
            }

            renderizarCarrito();
            if (typeof mostrarCatalogo === "function") mostrarCatalogo();
            if (typeof mostrarProductos === "function") mostrarProductos();
        });
    }

    if (btnCheckout) {
        btnCheckout.addEventListener("click", () => {
            const carrito = leerCarrito();
            if (carrito.length === 0) {
                alert("Tu carrito está vacío.");
                return;
            }
            window.location.href = "../../HTML/vistaClientes/resumenCompra.html";
        });
    }

    window.addEventListener("storage", (event) => {
        if (event.key === CLAVE_CARRITO) {
            renderizarCarrito();
        }
    });

    renderizarCarrito();
    sincronizacionInicial = refrescarCarritoApi();
    sincronizacionInicial.catch((error) => {
        console.error("No se pudo cargar el carrito de la cuenta:", error);
        alert(error.message || "No se pudo cargar el carrito de la cuenta.");
    });
});