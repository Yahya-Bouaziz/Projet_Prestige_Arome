const products = [
    {
        id: 1,
        name: "Noir Éclat",
        category: "Eau de Parfum",
        price: 350.000,
        stock: 15,
        description: "Un mélange luxueux d'ambre et de bois de santal pour une présence inoubliable.",
        image: "perfume1_1776267822191.png"
    },
    {
        id: 2,
        name: "Rose Impériale",
        category: "Eau de Parfum",
        price: 280.000,
        stock: 20,
        description: "La quintessence de la rose de Damas mêlée à des notes de musc blanc.",
        image: "perfume2_1776267836891.png"
    },
    {
        id: 3,
        name: "Oud Prestige",
        category: "Extrait de Parfum",
        price: 490.000,
        stock: 8,
        description: "L'élégance mystérieuse de l'Oud précieux venu d'Orient.",
        image: "perfume3_1776267852024.png"
    },
    {
        id: 4,
        name: "Azur Fraîcheur",
        category: "Eau de Toilette",
        price: 220.000,
        stock: 25,
        description: "Une explosion de fraîcheur marine et d'agrumes de Sicile.",
        image: "perfume4_1776267865618.png"
    },
    {
        id: 5,
        name: "Ambre Royal",
        category: "Eau de Parfum",
        price: 310.000,
        stock: 12,
        description: "Un sillage chaleureux et enveloppant aux notes vanillées.",
        image: "perfume5_1776267883847.png"
    }
];

// State Management
let cart = JSON.parse(localStorage.getItem('prestige_cart')) || [];
let orders = JSON.parse(localStorage.getItem('prestige_orders')) || [];
let currentProducts = JSON.parse(localStorage.getItem('prestige_products')) || products;

// Initial state persistence for products if not exists
if (!localStorage.getItem('prestige_products')) {
    localStorage.setItem('prestige_products', JSON.stringify(products));
}

// DOM Elements
const productsGrid = document.getElementById('products-grid');
const cartCount = document.getElementById('cart-count');
const cartSidebar = document.getElementById('cart-sidebar');
const cartToggle = document.getElementById('cart-toggle');
const closeCart = document.getElementById('close-cart');
const cartItemsContainer = document.getElementById('cart-items');
const cartTotalValue = document.getElementById('cart-total-value');
const checkoutBtn = document.getElementById('checkout-btn');
const modalOverlay = document.getElementById('modal-overlay');
const closeModal = document.getElementById('close-modal');
const checkoutForm = document.getElementById('checkout-form');
const adminOrdersBody = document.getElementById('admin-orders-body');

// --- RENDERING ---

function renderProducts() {
    productsGrid.innerHTML = '';
    currentProducts.forEach(product => {
        const productCard = document.createElement('div');
        productCard.className = 'product-card';
        
        const stockStatus = product.stock <= 0 ? 'stock-out' : (product.stock < 5 ? 'stock-low' : 'stock-ok');
        const stockText = product.stock <= 0 ? 'Hors Stock' : (product.stock < 5 ? `Presque épuisé (${product.stock})` : `En Stock (${product.stock})`);
        const btnDisabled = product.stock <= 0 ? 'disabled' : '';

        productCard.innerHTML = `
            <div class="product-img-wrapper">
                <img src="${product.image}" alt="${product.name}" class="product-img">
            </div>
            <div class="product-info">
                <div>
                    <div class="product-category">${product.category}</div>
                    <div class="product-name">${product.name}</div>
                    <div class="stock-status ${stockStatus}">${stockText}</div>
                    <p style="font-size: 0.9rem; color: #666; margin-bottom: 1rem;">${product.description}</p>
                </div>
                <div>
                    <div class="product-price">${product.price.toFixed(3)} TND</div>
                    <button class="btn-add" ${btnDisabled} onclick="addToCart(${product.id})">
                        ${product.stock <= 0 ? 'Indisponible' : 'Ajouter au Panier'}
                    </button>
                </div>
            </div>
        `;
        productsGrid.appendChild(productCard);
    });
}

function renderCart() {
    cartItemsContainer.innerHTML = '';
    let total = 0;
    let itemsCount = 0;

    cart.forEach((item, index) => {
        total += item.price;
        itemsCount++;
        
        const cartItem = document.createElement('div');
        cartItem.className = 'cart-item';
        cartItem.innerHTML = `
            <img src="${item.image}" alt="${item.name}" class="cart-item-img">
            <div class="cart-item-details">
                <div class="cart-item-name">${item.name}</div>
                <div class="cart-item-price">${item.price.toFixed(3)} TND</div>
                <div class="cart-item-remove" onclick="removeFromCart(${index})">Supprimer</div>
            </div>
        `;
        cartItemsContainer.appendChild(cartItem);
    });

    cartCount.innerText = itemsCount;
    cartTotalValue.innerText = `${total.toFixed(3)} TND`;
}

function renderOrders() {
    adminOrdersBody.innerHTML = '';
    orders.forEach(order => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>#${order.id}</td>
            <td>
                <strong>${order.customer.name}</strong><br>
                <small>${order.customer.phone}</small><br>
                <small>${order.customer.address}</small>
            </td>
            <td>${order.items.map(i => i.name).join(', ')}</td>
            <td><strong>${order.total.toFixed(3)} TND</strong></td>
            <td>${new Date(order.date).toLocaleDateString()}</td>
        `;
        adminOrdersBody.appendChild(row);
    });
}

// --- LOGIC ---

window.addToCart = (id) => {
    const product = currentProducts.find(p => p.id === id);
    if (product && product.stock > 0) {
        cart.push({...product});
        localStorage.setItem('prestige_cart', JSON.stringify(cart));
        renderCart();
        
        // Open cart sidebar on add
        cartSidebar.classList.add('open');
    }
};

window.removeFromCart = (index) => {
    cart.splice(index, 1);
    localStorage.setItem('prestige_cart', JSON.stringify(cart));
    renderCart();
};

function placeOrder(customer) {
    if (cart.length === 0) return;

    let total = cart.reduce((acc, item) => acc + item.price, 0);
    const order = {
        id: Math.floor(Math.random() * 10000),
        customer: customer,
        items: [...cart],
        total: total,
        date: new Date().toISOString()
    };

    // Update internal stock
    cart.forEach(cartItem => {
        const product = currentProducts.find(p => p.id === cartItem.id);
        if (product) {
            product.stock--;
        }
    });

    // Save state
    orders.unshift(order);
    localStorage.setItem('prestige_orders', JSON.stringify(orders));
    localStorage.setItem('prestige_products', JSON.stringify(currentProducts));
    
    // Clear cart
    cart = [];
    localStorage.removeItem('prestige_cart');

    // WhatsApp Integration
    const phoneNumber = "21655218170"; // <--- VÉRIFIEZ BIEN CE NUMÉRO
    const itemList = order.items.map(i => `- ${i.name} (${i.price.toFixed(3)} TND)`).join('\n');
    const message = `🛍️ *Nouvelle Commande - Prestige d'Arome*\n\n` +
                    `👤 *Client:* ${customer.name}\n` +
                    `📞 *Tel:* ${customer.phone}\n` +
                    `📍 *Adresse:* ${customer.address}\n\n` +
                    `🧴 *Produits:*\n${itemList}\n\n` +
                    `💰 *Total:* ${total.toFixed(3)} TND`;
    
    const waUrl = `https://api.whatsapp.com/send?phone=${phoneNumber}&text=${encodeURIComponent(message)}`;

    console.log("WhatsApp URL Generated:", waUrl);

    // Update UI to show success state in the modal
    const modalContent = document.querySelector('.modal');
    modalContent.innerHTML = `
        <div style="text-align: center; padding: 2rem;">
            <div style="font-size: 4rem; color: #25D366; margin-bottom: 1rem;">
                <i class="fas fa-check-circle"></i>
            </div>
            <h2 style="margin-bottom: 1rem; color: #1a1a1a;">Commande Enregistrée !</h2>
            <p style="margin-bottom: 2rem; color: #666;">Merci <strong>${customer.name}</strong>. Pour finaliser votre achat, veuillez cliquer sur le bouton ci-dessous :</p>
            
            <a href="${waUrl}" id="wa-final-btn" class="btn-primary" style="background-color: #25D366; color: white; display: flex; align-items: center; justify-content: center; gap: 10px; text-decoration: none; padding: 1.2rem; border-radius: 12px; font-weight: bold; font-size: 1.1rem; box-shadow: 0 4px 15px rgba(37, 211, 102, 0.3);">
                <i class="fab fa-whatsapp" style="font-size: 1.5rem;"></i> ENVOYER SUR WHATSAPP
            </a>
            
            <p style="margin-top: 1.5rem; font-size: 0.9rem; color: #888;">
                Si rien ne se passe, cliquez sur le bouton vert ci-dessus.
            </p>
            <button onclick="location.reload()" style="margin-top: 2rem; background: none; border: none; color: #999; text-decoration: underline; cursor: pointer;">Retour à la boutique</button>
        </div>
    `;

    // Reset internal state
    renderCart();
    renderProducts();
    renderOrders();
    
    // Auto-redirect attempt (wait 500ms for UI to render)
    setTimeout(() => {
        window.open(waUrl, '_blank');
    }, 500);
}

// --- EVENTS ---

cartToggle.addEventListener('click', () => cartSidebar.classList.toggle('open'));
closeCart.addEventListener('click', () => cartSidebar.classList.remove('open'));

checkoutBtn.addEventListener('click', () => {
    if (cart.length === 0) {
        alert("Votre panier est vide !");
        return;
    }
    modalOverlay.style.display = 'flex';
});

closeModal.addEventListener('click', () => modalOverlay.style.display = 'none');

checkoutForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const customer = {
        name: document.getElementById('name').value,
        phone: document.getElementById('phone').value,
        address: document.getElementById('address').value
    };
    placeOrder(customer);
});

// Initial Load
document.addEventListener('DOMContentLoaded', () => {
    renderProducts();
    renderCart();
    renderOrders();
});
