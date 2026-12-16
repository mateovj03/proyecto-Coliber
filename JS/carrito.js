document.addEventListener('DOMContentLoaded', () => {
    const datos = window.ColiberCarritoDatos;
    const contenedor = document.getElementById('cart-items');
    const contador = document.getElementById('cart-counter');
    const total = document.getElementById('cart-total');
    const panel = document.getElementById('offcanvasWithBothOptions');
    const vaciar = document.getElementById('clear-cart-btn');
    const checkout = document.getElementById('checkout-btn');
    const precio = new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 });
    if (panel) {
        panel.addEventListener('show.bs.offcanvas', () => { document.body.classList.add('carrito-abierto'); datos.sincronizar().catch(error => alert(error.message)); });
        panel.addEventListener('hidden.bs.offcanvas', () => document.body.classList.remove('carrito-abierto'));
    }
    function renderizarCarrito() {
        const carrito = datos.leer();
        const cantidad = carrito.reduce((suma, item) => suma + item.cantidad, 0);
        if (contador) {
            contador.textContent = String(cantidad);
            contador.setAttribute('aria-label', cantidad + ' productos en el carrito');
            contador.classList.toggle('con-productos', cantidad > 0);
        }
        if (total) total.textContent = precio.format(carrito.reduce((suma, item) => suma + item.precio * item.cantidad, 0));
        if (!contenedor) return;
        contenedor.replaceChildren();
        if (!carrito.length) {
            contenedor.innerHTML = '<div class="cart-empty"><i class="bi bi-cart-x" aria-hidden="true"></i><p>Tu carrito está vacío</p></div>';
            return;
        }
        for (const item of carrito) {
            const fila = document.createElement('div');
            fila.className = 'cart-item';
            fila.innerHTML = `<div class="cart-item-producto"><div class="cart-item-image cart-item-placeholder"><i class="bi bi-book" aria-hidden="true"></i></div><div class="cart-item-info"><h3 class="cart-item-name"></h3><small class="cart-item-price"></small></div></div>
                <div class="cart-item-controls"><button class="cart-quantity-button disminuir" type="button" aria-label="Disminuir cantidad">−</button><span class="cart-quantity"></span><button class="cart-quantity-button aumentar" type="button" aria-label="Aumentar cantidad">+</button><button class="cart-remove-button eliminar" type="button" aria-label="Eliminar del carrito"><i class="bi bi-trash" aria-hidden="true"></i></button></div>`;
            fila.querySelector('.cart-item-name').textContent = item.nombre;
            fila.querySelector('.cart-item-price').textContent = precio.format(item.precio) + ' c/u';
            fila.querySelector('.cart-quantity').textContent = String(item.cantidad);
            fila.querySelectorAll('button').forEach(boton => { boton.dataset.id = String(item.id); });
            if (item.foto) {
                const imagen = document.createElement('img');
                imagen.className = 'cart-item-image';
                imagen.src = item.foto;
                imagen.alt = 'Portada de ' + item.nombre;
                const generica = fila.querySelector('.cart-item-placeholder');
                imagen.onerror = () => imagen.replaceWith(generica);
                generica.replaceWith(imagen);
            }
            contenedor.append(fila);
        }
    }
    if (contenedor) contenedor.addEventListener('click', async evento => {
        const boton = evento.target.closest('button[data-id]');
        if (!boton || boton.disabled) return;
        boton.disabled = true;
        try {
            if (boton.classList.contains('aumentar')) await datos.cambiarCantidad(boton.dataset.id, 1);
            else if (boton.classList.contains('disminuir')) await datos.cambiarCantidad(boton.dataset.id, -1);
            else if (boton.classList.contains('eliminar')) await datos.eliminar(boton.dataset.id);
        } catch (error) { alert(error.message || 'No se pudo actualizar el carrito.'); }
        finally { renderizarCarrito(); }
    });
    if (vaciar) vaciar.addEventListener('click', async () => { vaciar.disabled = true; try { await datos.vaciar(); } catch (error) { alert(error.message || 'No se pudo vaciar el carrito.'); } finally { vaciar.disabled = false; } });
    if (checkout) checkout.addEventListener('click', evento => {
        evento.preventDefault();
        if (!datos.leer().length) { alert('Tu carrito está vacío.'); return; }
        window.location.href = '../../HTML/vistaClientes/resumenCompra.html';
    });
    const panelCuenta = document.getElementById('offcanvasUnete');
    if (panelCuenta) panelCuenta.addEventListener('hidden.bs.offcanvas', () => datos.sincronizar().catch(error => alert(error.message)));
    window.ColiberCarrito = { actualizar: renderizarCarrito, agregar: (libro, cantidad) => datos.agregar(libro.id, cantidad) };
    window.addEventListener('coliber:carrito-actualizado', renderizarCarrito);
    window.addEventListener('coliber:sesion-iniciada', () => {
        datos.sincronizar().catch(error => {
            console.error('No se pudo cargar el carrito de la cuenta:', error);
            alert(error.message || 'No se pudo cargar el carrito de la cuenta.');
        });
    });
    renderizarCarrito();
    datos.sincronizar().catch(error => { console.error('No se pudo cargar el carrito:', error); alert(error.message); });
});
