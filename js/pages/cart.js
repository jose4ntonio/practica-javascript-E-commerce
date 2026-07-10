import * as state from "../core/cart.state.js";
import { sendCheckout } from "../services/api.service.js";

const cartItemsContainer = document.getElementById("cart-items-container");
const summaryTotal = document.getElementById("summary-total");
const summaryCount = document.getElementById("summary-count");
const checkoutForm = document.getElementById("checkout-form-page");
const confirmBtn = document.getElementById("confirm-btn");

document.addEventListener("DOMContentLoaded", () => {
    renderCartPage();
    setupCartEventListeners();
});

function renderCartPage() {
    if (!cartItemsContainer) return;

    if (state.cart.length === 0) {
        cartItemsContainer.innerHTML = `
            <div style="text-align: center; padding: 3rem;">
                <p style="color: var(--text-muted); margin-bottom: 1.5rem;">Tu carrito está vacío.</p>
                <a href="index.html" class="btn-primary" style="text-decoration: none;">Ir a comprar</a>
            </div>
        `;

        if (summaryCount) summaryCount.textContent = "0";
        if (summaryTotal) summaryTotal.textContent = "$0.00";
        return;
    }

    cartItemsContainer.innerHTML = state.cart.map((item) => {
        const imagen = item.thumbnail || (item.images && item.images[0]) || 'ruta/a/imagen-por-defecto.jpg';
        return `
        <div class="cart-item" style="display: flex; gap: 1.5rem; border-bottom: 1px solid #e2e8f0; padding: 1.5rem 0; align-items: center;">
            <img src="${imagen}" alt="${item.title}" class="product-image" style="width: 80px; height: 80px; object-fit: cover; border-radius: 8px;">
            <div class="cart-item-info" style="flex: 1;">
                <h4 style="margin-bottom: 0.25rem;">${item.title}</h4>
                <p style="color: var(--text-muted);">$${item.price.toFixed(2)}</p>
                <div class="quantity-controls" style="display: flex; align-items: center; gap: 0.5rem; margin-top: 0.5rem;">
                    <button class="qty-btn minus" data-id="${item.id}" style="width:28px; height:28px; cursor:pointer;">-</button>
                    <span class="qty-value" style="font-weight:600; min-width:20px; text-align:center;">${item.quantity}</span>
                    <button class="qty-btn plus" data-id="${item.id}" style="width:28px; height:28px; cursor:pointer;">+</button>
                </div>
            </div>
            <div class="cart-item-subtotal" style="text-align: right;">
                <p style="font-weight: 600; margin-bottom: 0.5rem;">$${(item.price * item.quantity).toFixed(2)}</p>
                <button class="delete-btn" data-id="${item.id}" style="background: none; border: none; color: #dc2626; cursor: pointer; display: flex; align-items: center; gap: 0.25rem; font-size: 0.9rem;">
                    <i data-lucide="trash-2" style="width: 16px;"></i> Eliminar
                </button>
            </div>
        </div>
        `;
    }).join("");

    if (summaryCount) summaryCount.textContent = state.getCartCounter();
    if (summaryTotal) summaryTotal.textContent = `$${state.getCartTotal().toFixed(2)}`;

    // Re-renderiza los íconos de Lucide tras modificar el DOM dinámicamente
    if (window.lucide) {
        window.lucide.createIcons();
    }
}

function setupCartEventListeners() {
    if (cartItemsContainer) {
        cartItemsContainer.addEventListener("click", (e) => {
            const target = e.target;
            const btnMinus = target.closest(".minus");
            const btnPlus = target.closest(".plus");
            const btnDelete = target.closest(".delete-btn");

            if (btnMinus) {
                const id = parseInt(btnMinus.getAttribute("data-id"));
                const item = state.cart.find(i => i.id === id);
                if (item && item.quantity > 1) {
                    item.quantity -= 1;
                    state.saveCart();
                    renderCartPage();
                }
            }

            if (btnPlus) {
                const id = parseInt(btnPlus.getAttribute("data-id"));
                const item = state.cart.find(i => i.id === id);
                if (item) {
                    item.quantity += 1;
                    state.saveCart();
                    renderCartPage();
                }
            }

            if (btnDelete) {
                const id = parseInt(btnDelete.getAttribute("data-id"));
                state.removeFromCart(id);
                renderCartPage();
            }
        });
    }

    if (checkoutForm) {
        checkoutForm.addEventListener("submit", async (e) => {
            e.preventDefault();

            if (state.cart.length === 0) {
                window.alert("Tu carrito está vacío.");
                return;
            }

            // Cambiar el estado visual del botón a cargando
            const originalText = confirmBtn.textContent;
            confirmBtn.disabled = true;
            confirmBtn.textContent = "Procesando...";

            try {
                const response = await sendCheckout(state.cart);

                if (response.ok) {
                    const data = await response.json();
                    
                    // Notificación exitosa usando window.alert requerida en la guía
                    window.alert(`¡Compra realizada con éxito!\n\nID de Transacción Simulado: ${data.id || Math.floor(Math.random() * 500)}`);
                    
                    // Vaciar estado y actualizar interfaz
                    state.clearCart();
                    renderCartPage();
                } else {
                    throw new Error("Respuesta de API incorrecta.");
                }
            } catch (error) {
                window.alert("Hubo un error procesando tu orden. Intenta nuevamente.");
            } finally {
                confirmBtn.disabled = false;
                confirmBtn.textContent = originalText;
            }
        });
    }
}