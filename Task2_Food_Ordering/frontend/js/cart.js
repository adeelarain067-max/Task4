// Cart is stored in localStorage as an array of { id, name, price, quantity }
function getCart() {
  return JSON.parse(localStorage.getItem('cart') || '[]');
}
function saveCart(cart) {
  localStorage.setItem('cart', JSON.stringify(cart));
  updateCartCount();
}
function updateCartCount() {
  const cart = getCart();
  const count = cart.reduce((sum, i) => sum + i.quantity, 0);
  const badge = document.getElementById('cartCount');
  if (badge) badge.textContent = count;
}

function addToCart(item) {
  const cart = getCart();
  const existing = cart.find(i => i.id === item.id);
  if (existing) existing.quantity += 1;
  else cart.push({ ...item, quantity: 1 });
  saveCart(cart);
  alert(`${item.name} added to cart!`);
}

function removeFromCart(id) {
  let cart = getCart();
  cart = cart.filter(i => i.id !== id);
  saveCart(cart);
  renderCartPage();
}

function updateQuantity(id, delta) {
  const cart = getCart();
  const item = cart.find(i => i.id === id);
  if (!item) return;
  item.quantity += delta;
  if (item.quantity <= 0) return removeFromCart(id);
  saveCart(cart);
  renderCartPage();
}

function renderCartPage() {
  const cartItemsDiv = document.getElementById('cartItems');
  const cartSummary = document.getElementById('cartSummary');
  if (!cartItemsDiv) return;

  const cart = getCart();
  if (cart.length === 0) {
    cartItemsDiv.innerHTML = '<div class="empty-state">Your cart is empty. <a href="index.html" style="color:#ff5722;">Browse the menu</a></div>';
    cartSummary.style.display = 'none';
    return;
  }

  cartItemsDiv.innerHTML = cart.map(item => `
    <div class="cart-item">
      <div class="info">
        <strong>${item.name}</strong>
        <p style="color:#6b7280; font-size:13px;">Rs. ${item.price} each</p>
      </div>
      <div class="qty-controls">
        <button onclick="updateQuantity('${item.id}', -1)">-</button>
        <span>${item.quantity}</span>
        <button onclick="updateQuantity('${item.id}', 1)">+</button>
        <button onclick="removeFromCart('${item.id}')" style="color:#e0442f;">Remove</button>
      </div>
    </div>
  `).join('');

  const total = cart.reduce((sum, i) => sum + i.price * i.quantity, 0);
  document.getElementById('totalAmount').textContent = `Rs. ${total}`;
  cartSummary.style.display = 'block';
}

const checkoutBtn = document.getElementById('checkoutBtn');
if (checkoutBtn) {
  checkoutBtn.onclick = async () => {
    const API_BASE = 'http://localhost:5001/api';
    const token = localStorage.getItem('customerToken');
    const checkoutMsg = document.getElementById('checkoutMsg');

    if (!token) { checkoutMsg.textContent = 'Please login before placing an order.'; return; }

    const address = document.getElementById('deliveryAddress').value.trim();
    const phone = document.getElementById('phone').value.trim();
    if (!address || !phone) { checkoutMsg.textContent = 'Delivery address and phone are required.'; return; }

    const cart = getCart();
    const items = cart.map(i => ({ menuItem: i.id, name: i.name, price: i.price, quantity: i.quantity }));

    try {
      const res = await fetch(`${API_BASE}/orders`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ items, deliveryAddress: address, phone })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Failed to place order');

      localStorage.removeItem('cart');
      alert('Order placed successfully!');
      window.location.href = 'orders.html';
    } catch (err) {
      checkoutMsg.textContent = err.message;
    }
  };
}

updateCartCount();
renderCartPage();
