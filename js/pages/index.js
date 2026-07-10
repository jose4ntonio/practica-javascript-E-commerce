import { obtenerProductos } from "../services/api.service.js";
import { getCartCounter, addToCart } from "../core/cart.state.js";

let allProducts = [];

const productsGrid = document.getElementById("products-grid");
const cartCounter = document.getElementById("cart-counter");
const searchInput = document.getElementById("product-search");

document.addEventListener("DOMContentLoaded", async () => {
    allProducts = await obtenerProductos();
    renderProducts(allProducts);
    updateCartCounter();
    setupEventListeners();
});

function renderProducts(products) {
    if (!productsGrid) return;

    if (products.length === 0) {
        productsGrid.innerHTML = `<div class="loader">No se encontraron productos.</div>`;
        return;
    }
    
    productsGrid.innerHTML = products.map((product) => {
        const imagenProducto = product.thumbnail || (product.images && product.images[0]) || 'ruta/a/imagen-por-defecto.jpg';
        const precioOriginal = (product.price * 1.25).toFixed(2);

        return `
        <div class="product-card">
            <div class="sale-badge">Oferta</div>
            <img src="${imagenProducto}" alt="${product.title}" class="product-image">
            <div class="product-info">
                <h3>${product.title}</h3>
                <div class="price-container">
                    <span class="old-price">$${precioOriginal}</span>
                    <span class="product-price">$${product.price.toFixed(2)}</span>
                </div>
                <button class="btn-primary add-to-cart-btn" data-product-id="${product.id}">
                    Agregar al carrito
                </button>
            </div>
        </div>
        `;
    }).join("");

    setupAddToCartEvents();
}

function setupAddToCartEvents() {
    const buttons = document.querySelectorAll(".add-to-cart-btn");
    buttons.forEach((btn) => {
        btn.addEventListener("click", () => {
            const id = parseInt(btn.getAttribute("data-product-id"));
            const product = allProducts.find((p) => p.id === id);
            
            if (product) {
                addToCart(product);
                updateCartCounter();
                
                // Flujo requerido: window.confirm para decidir navegación
                const irAlCarrito = window.confirm(`"${product.title}" se ha añadido correctamente.\n\n¿Quieres ir a la página del carrito ahora mismo?`);
                if (irAlCarrito) {
                    window.location.href = "cart.html";
                }
            }
        });
    });
}

function updateCartCounter() {
    if (cartCounter) {
        cartCounter.textContent = getCartCounter();
    } 
}

function setupEventListeners() {
    if (searchInput) {
        searchInput.addEventListener("input", (e) => {
            const filtro = e.target.value.toLowerCase().trim();
            const filtered = allProducts.filter(p => p.title.toLowerCase().includes(filtro));
            renderProducts(filtered);
        });
    }
}