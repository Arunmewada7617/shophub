// app.js — frontend logic for ShopHub demo

// Demo product data
const products = [
  { id: 1, name: "Premium Wireless Headphones", price: 799.00, category: "Electronics", emoji: "🎧" },
  { id: 2, name: "Classic Cotton T-Shirt", price: 249.00, category: "Fashion", emoji: "👕" },
  { id: 3, name: "Smart Watch Pro", price: 1999.00, category: "Electronics", emoji: "⌚" },
  { id: 4, name: "Leather Messenger Bag", price: 899.00, category: "Fashion", emoji: "👜" },
  { id: 5, name: "Ceramic Coffee Mug Set", price: 299.00, category: "Home", emoji: "☕" },
  { id: 6, name: "Bluetooth Speaker", price: 499.00, category: "Electronics", emoji: "🔊" },
];

// App state
let cart = [];

// Helpers
const q = (s) => document.querySelector(s);
const qa = (s) => document.querySelectorAll(s);

// Init UI bindings
function init() {
  renderProducts();
  // nav buttons
  q('#home-btn').addEventListener('click', () => showSection('home'));
  q('#products-btn').addEventListener('click', () => showSection('products'));
  q('#cart-btn').addEventListener('click', () => showSection('cart'));
  q('#shop-now-btn').addEventListener('click', () => showSection('products'));
  q('#continue-shopping').addEventListener('click', () => showSection('products'));
  q('#checkout-btn').addEventListener('click', () => showSection('checkout'));
  q('#place-order-btn').addEventListener('click', onPlaceOrder);

  updateCartCount();
}

// Render product cards
function renderProducts() {
  const grid = q('#products-grid');
  grid.innerHTML = '';
  products.forEach(p => {
    const card = document.createElement('div');
    card.className = 'product-card bg-white rounded-xl p-5 shadow';
    card.innerHTML = `
      <div class="text-5xl mb-3">${p.emoji}</div>
      <h4 class="font-semibold text-lg">${p.name}</h4>
      <p class="text-sm text-slate-500">${p.category}</p>
      <div class="mt-4 flex items-center justify-between">
        <div class="text-xl font-bold">₹${p.price.toFixed(2)}</div>
        <button class="add-btn px-4 py-2 bg-blue-600 text-white rounded-lg">Add</button>
      </div>
    `;
    grid.appendChild(card);

    card.querySelector('.add-btn').addEventListener('click', () => {
      addToCart(p.id);
    });
  });
}

// Add to cart
function addToCart(id) {
  const prod = products.find(p => p.id === id);
  const existing = cart.find(i => i.id === id);
  if (existing) existing.qty++;
  else cart.push({ ...prod, qty: 1 });
  updateCartCount();
  showToast(`${prod.name} added to cart`);
}

// Update cart count badge
function updateCartCount() {
  const cnt = cart.reduce((s, i) => s + i.qty, 0);
  q('#cart-count').textContent = cnt;
}

// Show sections
function showSection(sec) {
  q('#home-section').classList.toggle('hidden', sec !== 'home');
  q('#products-section').classList.toggle('hidden', sec !== 'products');
  q('#cart-section').classList.toggle('hidden', sec !== 'cart');
  q('#checkout-section').classList.toggle('hidden', sec !== 'checkout');

  if (sec === 'cart') renderCart();
  if (sec === 'checkout') renderCheckout();
}

// Render cart items
function renderCart() {
  const items = q('#cart-items');
  items.innerHTML = '';
  if (cart.length === 0) {
    items.innerHTML = `<div class="text-center py-12 text-slate-500">Your cart is empty</div>`;
    q('#subtotal').textContent = '₹0.00';
    q('#total').textContent = '₹0.00';
    return;
  }
  cart.forEach(item => {
    const node = document.createElement('div');
    node.className = 'bg-white p-4 rounded-xl flex items-center justify-between';
    node.innerHTML = `
      <div>
        <div class="font-semibold">${item.name}</div>
        <div class="text-sm text-slate-500">₹${item.price.toFixed(2)} × ${item.qty}</div>
      </div>
      <div class="flex items-center gap-3">
        <button class="px-2 py-1 border rounded" data-action="minus">−</button>
        <div class="font-bold">${item.qty}</div>
        <button class="px-2 py-1 bg-blue-600 text-white rounded" data-action="plus">+</button>
        <button class="ml-3 text-xl" data-action="remove">🗑️</button>
      </div>
    `;
    items.appendChild(node);

    node.querySelector('[data-action="minus"]').addEventListener('click', () => updateQty(item.id, -1));
    node.querySelector('[data-action="plus"]').addEventListener('click', () => updateQty(item.id, 1));
    node.querySelector('[data-action="remove"]').addEventListener('click', () => removeFromCart(item.id));
  });

  updateCartSummary();
}

// Update quantity
function updateQty(id, delta) {
  const it = cart.find(c => c.id === id);
  if (!it) return;
  it.qty += delta;
  if (it.qty <= 0) removeFromCart(id);
  else renderCart();
  updateCartCount();
}

// Remove item
function removeFromCart(id) {
  cart = cart.filter(c => c.id !== id);
  renderCart();
  updateCartCount();
  showToast('Item removed from cart');
}

// Update cart summary (subtotal, total)
function updateCartSummary() {
  const subtotal = cart.reduce((s, i) => s + i.price * i.qty, 0);
  const shipping = subtotal > 0 ? 50.00 : 0.00;
  const total = subtotal + shipping;
  q('#subtotal').textContent = `₹${subtotal.toFixed(2)}`;
  q('#shipping').textContent = `₹${shipping.toFixed(2)}`;
  q('#total').textContent = `₹${total.toFixed(2)}`;
}

// Render checkout items & totals
function renderCheckout() {
  const list = q('#checkout-items');
  list.innerHTML = '';
  const subtotal = cart.reduce((s, i) => s + i.price * i.qty, 0);
  const shipping = subtotal > 0 ? 50.00 : 0.00;
  const total = subtotal + shipping;

  if (cart.length === 0) {
    list.innerHTML = `<div class="text-slate-500">No items in cart</div>`;
  } else {
    cart.forEach(i => {
      const el = document.createElement('div');
      el.className = 'flex justify-between';
      el.innerHTML = `<div>${i.name} × ${i.qty}</div><div>₹${(i.price * i.qty).toFixed(2)}</div>`;
      list.appendChild(el);
    });
  }

  q('#checkout-subtotal').textContent = `₹${subtotal.toFixed(2)}`;
  q('#checkout-shipping').textContent = `₹${shipping.toFixed(2)}`;
  q('#checkout-total').textContent = `₹${total.toFixed(2)}`;
}

// Place order (click handler)
function onPlaceOrder(e) {
  // validate form (simple)
  const name = q('#full-name').value.trim();
  const email = q('#email').value.trim();
  if (!name || !email) {
    showToast('Please fill name and email before placing order');
    return;
  }
  // calculate total
  const subtotal = cart.reduce((s, i) => s + i.price * i.qty, 0);
  const shipping = subtotal > 0 ? 50.00 : 0.00;
  const total = subtotal + shipping;

  // For now this is DEMO: we simulate a successful payment
  // In next step we will replace this with startPayment(total)
  simulatePayment(total);
}

// Simulated payment (demo only)
// Replace simulatePayment() with real startPayment(total) when backend is ready.
function simulatePayment(amount) {
  showToast('Opening demo payment...');
  setTimeout(() => {
    // Demo success: clear cart and go to home
    cart = [];
    updateCartCount();
    showSection('home');
    showToast(`Payment successful — ₹${amount.toFixed(2)} (demo)`);
  }, 1200);
}

// Basic toast
let toastTimer = null;
function showToast(msg) {
  const t = q('#toast');
  t.textContent = msg;
  t.classList.remove('hidden');
  t.style.opacity = '1';
  if (toastTimer) clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    t.style.opacity = '0';
    setTimeout(() => t.classList.add('hidden'), 300);
  }, 2200);
}

// Initialize app
init();
