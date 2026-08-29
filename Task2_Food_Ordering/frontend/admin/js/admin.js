const API_BASE = 'http://localhost:5001/api';
const token = localStorage.getItem('adminToken');

// ---------- LOGIN PAGE ----------
const loginBtn = document.getElementById('loginBtn');
if (loginBtn) {
  loginBtn.onclick = async () => {
    const email = document.getElementById('email').value.trim();
    const password = document.getElementById('password').value.trim();
    const errorMsg = document.getElementById('errorMsg');
    try {
      const res = await fetch(`${API_BASE}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Login failed');
      if (data.user.role !== 'admin') throw new Error('This account is not an admin');

      localStorage.setItem('adminToken', data.token);
      localStorage.setItem('adminName', data.user.name);
      window.location.href = 'dashboard.html';
    } catch (err) {
      errorMsg.textContent = err.message;
    }
  };
}

// ---------- DASHBOARD PAGE ----------
const menuTableBody = document.getElementById('menuTableBody');
if (menuTableBody) {
  if (!token) window.location.href = 'login.html';

  const itemModal = document.getElementById('itemModal');
  const navLinks = document.querySelectorAll('.sidebar a[data-view]');
  const menuView = document.getElementById('menuView');
  const ordersView = document.getElementById('ordersView');
  const viewTitle = document.getElementById('viewTitle');
  const newItemBtn = document.getElementById('newItemBtn');

  navLinks.forEach(link => {
    link.onclick = () => {
      navLinks.forEach(l => l.classList.remove('active'));
      link.classList.add('active');
      const view = link.dataset.view;
      menuView.style.display = view === 'menu' ? 'block' : 'none';
      ordersView.style.display = view === 'orders' ? 'block' : 'none';
      newItemBtn.style.display = view === 'menu' ? 'inline-block' : 'none';
      viewTitle.textContent = view === 'menu' ? 'Manage Menu' : 'Track Orders';
      if (view === 'orders') loadOrders();
    };
  });

  document.getElementById('logoutBtn').onclick = () => {
    localStorage.removeItem('adminToken');
    window.location.href = 'login.html';
  };

  async function loadStats() {
    const menuRes = await fetch(`${API_BASE}/menu/all`, { headers: { Authorization: `Bearer ${token}` } });
    const menu = await menuRes.json();
    const orderRes = await fetch(`${API_BASE}/orders`, { headers: { Authorization: `Bearer ${token}` } });
    const orders = await orderRes.json();
    const revenue = orders.reduce((sum, o) => sum + o.totalAmount, 0);

    document.getElementById('statsRow').innerHTML = `
      <div class="stat-card"><div class="num">${menu.length}</div><div class="label">Menu Items</div></div>
      <div class="stat-card"><div class="num">${orders.length}</div><div class="label">Total Orders</div></div>
      <div class="stat-card"><div class="num">Rs. ${revenue}</div><div class="label">Total Revenue</div></div>
    `;
  }

  async function loadMenu() {
    const res = await fetch(`${API_BASE}/menu/all`, { headers: { Authorization: `Bearer ${token}` } });
    const items = await res.json();
    menuTableBody.innerHTML = items.map(item => `
      <tr>
        <td>${item.name}</td>
        <td><span class="tag-badge">${item.category}</span></td>
        <td>Rs. ${item.price}</td>
        <td>${item.available ? 'Yes' : 'No'}</td>
        <td>
          <button class="btn secondary" onclick="editItem('${item._id}')">Edit</button>
          <button class="btn danger" onclick="deleteItem('${item._id}')">Delete</button>
        </td>
      </tr>
    `).join('');
    loadStats();
  }

  const statusOptions = ['Pending', 'Confirmed', 'Preparing', 'Out for Delivery', 'Delivered', 'Cancelled'];

  async function loadOrders() {
    const res = await fetch(`${API_BASE}/orders`, { headers: { Authorization: `Bearer ${token}` } });
    const orders = await res.json();
    document.getElementById('ordersTableBody').innerHTML = orders.map(o => `
      <tr>
        <td>#${o._id.slice(-6).toUpperCase()}</td>
        <td>${o.user?.name || 'Unknown'}<br><small>${o.user?.phone || ''}</small></td>
        <td>${o.items.map(i => `${i.name} x${i.quantity}`).join(', ')}</td>
        <td>Rs. ${o.totalAmount}</td>
        <td>
          <select class="status-select" onchange="updateStatus('${o._id}', this.value)">
            ${statusOptions.map(s => `<option value="${s}" ${s === o.status ? 'selected' : ''}>${s}</option>`).join('')}
          </select>
        </td>
        <td>${new Date(o.createdAt).toLocaleDateString()}</td>
      </tr>
    `).join('');
    loadStats();
  }

  window.updateStatus = async (id, status) => {
    await fetch(`${API_BASE}/orders/${id}/status`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({ status })
    });
  };

  newItemBtn.onclick = () => openModal();

  function openModal(item = null) {
    document.getElementById('modalTitle').textContent = item ? 'Edit Menu Item' : 'New Menu Item';
    document.getElementById('itemId').value = item ? item._id : '';
    document.getElementById('itemName').value = item ? item.name : '';
    document.getElementById('itemDescription').value = item ? item.description || '' : '';
    document.getElementById('itemPrice').value = item ? item.price : '';
    document.getElementById('itemCategory').value = item ? item.category : '';
    document.getElementById('itemAvailable').checked = item ? item.available : true;
    itemModal.style.display = 'flex';
  }

  document.getElementById('cancelModal').onclick = () => itemModal.style.display = 'none';

  window.editItem = async (id) => {
    const res = await fetch(`${API_BASE}/menu/all`, { headers: { Authorization: `Bearer ${token}` } });
    const items = await res.json();
    const item = items.find(i => i._id === id);
    openModal(item);
  };

  window.deleteItem = async (id) => {
    if (!confirm('Delete this menu item?')) return;
    await fetch(`${API_BASE}/menu/${id}`, { method: 'DELETE', headers: { Authorization: `Bearer ${token}` } });
    loadMenu();
  };

  document.getElementById('saveItemBtn').onclick = async () => {
    const id = document.getElementById('itemId').value;
    const formData = new FormData();
    formData.append('name', document.getElementById('itemName').value);
    formData.append('description', document.getElementById('itemDescription').value);
    formData.append('price', document.getElementById('itemPrice').value);
    formData.append('category', document.getElementById('itemCategory').value || 'Main Course');
    formData.append('available', document.getElementById('itemAvailable').checked);

    const fileInput = document.getElementById('itemImage');
    if (fileInput.files[0]) formData.append('image', fileInput.files[0]);

    const url = id ? `${API_BASE}/menu/${id}` : `${API_BASE}/menu`;
    const method = id ? 'PUT' : 'POST';

    const res = await fetch(url, { method, headers: { Authorization: `Bearer ${token}` }, body: formData });
    if (!res.ok) { alert('Failed to save item'); return; }

    itemModal.style.display = 'none';
    fileInput.value = '';
    loadMenu();
  };

  loadMenu();
}
