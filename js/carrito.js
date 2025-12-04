// Sistema de Carrito de Compras
class Carrito {
    constructor() {
        this.items = this.cargarCarrito();
        this.init();
    }

    init() {
        this.renderizarCarrito();
        this.agregarEventListeners();
    }

    agregarEventListeners() {
        // Botones de agregar al carrito
        document.querySelectorAll('.btn-agregar').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const producto = e.target.dataset.product;
                const precio = parseFloat(e.target.dataset.price);
                this.agregarProducto(producto, precio);
            });
        });

        // Abrir modal del carrito
        const carritoLink = document.getElementById('carrito-link');
        if (carritoLink) {
            carritoLink.addEventListener('click', (e) => {
                e.preventDefault();
                this.abrirModal();
            });
        }

        // Cerrar modal
        const modal = document.getElementById('carrito-modal');
        const closeBtn = document.querySelector('.modal-close');
        
        if (closeBtn) {
            closeBtn.addEventListener('click', () => this.cerrarModal());
        }

        if (modal) {
            modal.addEventListener('click', (e) => {
                if (e.target === modal) {
                    this.cerrarModal();
                }
            });
        }

        // Vaciar carrito
        const vaciarBtn = document.getElementById('vaciar-carrito');
        if (vaciarBtn) {
            vaciarBtn.addEventListener('click', () => this.vaciarCarrito());
        }

        // Finalizar compra
        const comprarBtn = document.getElementById('comprar');
        if (comprarBtn) {
            comprarBtn.addEventListener('click', () => this.finalizarCompra());
        }

        // Cerrar con ESC
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && modal && !modal.classList.contains('hidden')) {
                this.cerrarModal();
            }
        });
    }

    agregarProducto(nombre, precio) {
        const itemExistente = this.items.find(item => item.nombre === nombre);
        
        if (itemExistente) {
            itemExistente.cantidad++;
        } else {
            this.items.push({
                nombre,
                precio,
                cantidad: 1
            });
        }

        this.guardarCarrito();
        this.renderizarCarrito();
        this.mostrarNotificacion(`${nombre} agregado al carrito`);
    }

    eliminarProducto(nombre) {
        this.items = this.items.filter(item => item.nombre !== nombre);
        this.guardarCarrito();
        this.renderizarCarrito();
    }

    actualizarCantidad(nombre, nuevaCantidad) {
        const item = this.items.find(item => item.nombre === nombre);
        if (item) {
            if (nuevaCantidad <= 0) {
                this.eliminarProducto(nombre);
            } else {
                item.cantidad = nuevaCantidad;
                this.guardarCarrito();
                this.renderizarCarrito();
            }
        }
    }

    vaciarCarrito() {
        if (this.items.length === 0) return;
        
        if (confirm('¿Estás seguro de que deseas vaciar el carrito?')) {
            this.items = [];
            this.guardarCarrito();
            this.renderizarCarrito();
            this.mostrarNotificacion('Carrito vaciado');
        }
    }

    finalizarCompra() {
        if (this.items.length === 0) {
            alert('Tu carrito está vacío');
            return;
        }

        const total = this.calcularTotal();
        alert(`¡Gracias por tu compra!\n\nTotal: $${total.toLocaleString('es-AR')}\n\nRedirigiendo a contacto para completar tu pedido...`);
        
        // Redirigir a contacto
        window.location.href = './pages/contacto.html';
    }

    calcularTotal() {
        return this.items.reduce((total, item) => total + (item.precio * item.cantidad), 0);
    }

    renderizarCarrito() {
        // Actualizar contador
        const totalItems = this.items.reduce((sum, item) => sum + item.cantidad, 0);
        const carritoCount = document.getElementById('carrito-count');
        if (carritoCount) {
            carritoCount.textContent = totalItems;
            carritoCount.style.display = totalItems > 0 ? 'inline-block' : 'none';
        }

        // Renderizar items en el modal
        const carritoItems = document.getElementById('carrito-items');
        const carritoTotal = document.getElementById('carrito-total');

        if (!carritoItems) return;

        if (this.items.length === 0) {
            carritoItems.innerHTML = '<p class="carrito-vacio">Tu carrito está vacío</p>';
            if (carritoTotal) carritoTotal.textContent = '0';
            return;
        }

        carritoItems.innerHTML = this.items.map(item => `
            <div class="carrito-item">
                <div class="carrito-item-info">
                    <h4>${item.nombre}</h4>
                    <p>$${item.precio.toLocaleString('es-AR')} c/u</p>
                </div>
                <div class="carrito-item-controls">
                    <button class="btn-cantidad" data-producto="${item.nombre}" data-accion="restar">-</button>
                    <span class="cantidad">${item.cantidad}</span>
                    <button class="btn-cantidad" data-producto="${item.nombre}" data-accion="sumar">+</button>
                    <button class="btn-eliminar" data-producto="${item.nombre}" aria-label="Eliminar ${item.nombre}">🗑️</button>
                </div>
                <div class="carrito-item-subtotal">
                    <strong>$${(item.precio * item.cantidad).toLocaleString('es-AR')}</strong>
                </div>
            </div>
        `).join('');

        // Agregar event listeners a los botones del carrito
        carritoItems.querySelectorAll('.btn-cantidad').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const producto = e.target.dataset.producto;
                const accion = e.target.dataset.accion;
                const item = this.items.find(i => i.nombre === producto);
                
                if (item) {
                    if (accion === 'sumar') {
                        this.actualizarCantidad(producto, item.cantidad + 1);
                    } else {
                        this.actualizarCantidad(producto, item.cantidad - 1);
                    }
                }
            });
        });

        carritoItems.querySelectorAll('.btn-eliminar').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const producto = e.target.dataset.producto;
                this.eliminarProducto(producto);
            });
        });

        // Actualizar total
        if (carritoTotal) {
            carritoTotal.textContent = this.calcularTotal().toLocaleString('es-AR');
        }
    }

    abrirModal() {
        const modal = document.getElementById('carrito-modal');
        if (modal) {
            modal.classList.remove('hidden');
            modal.setAttribute('aria-hidden', 'false');
            document.body.style.overflow = 'hidden';
        }
    }

    cerrarModal() {
        const modal = document.getElementById('carrito-modal');
        if (modal) {
            modal.classList.add('hidden');
            modal.setAttribute('aria-hidden', 'true');
            document.body.style.overflow = '';
        }
    }

    guardarCarrito() {
        localStorage.setItem('carrito', JSON.stringify(this.items));
    }

    cargarCarrito() {
        const carritoGuardado = localStorage.getItem('carrito');
        return carritoGuardado ? JSON.parse(carritoGuardado) : [];
    }

    mostrarNotificacion(mensaje) {
        // Crear notificación temporal
        const notificacion = document.createElement('div');
        notificacion.className = 'notificacion';
        notificacion.textContent = mensaje;
        document.body.appendChild(notificacion);

        setTimeout(() => {
            notificacion.classList.add('show');
        }, 10);

        setTimeout(() => {
            notificacion.classList.remove('show');
            setTimeout(() => {
                document.body.removeChild(notificacion);
            }, 300);
        }, 2000);
    }
}

// Inicializar carrito cuando el DOM esté listo
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        new Carrito();
    });
} else {
    new Carrito();
}

