const API_BASE = 'http://localhost:5001/api';

const menuGrid = document.getElementById('menuGrid');
const loader = document.getElementById('loader');
const categoryFilter = document.getElementById('categoryFilter');
const searchInput = document.getElementById('searchInput');
const searchBtn = document.getElementById('searchBtn');

let currentSearch = '';
let currentCategory = 'All';

// Update nav auth link based on login state
const authLink = document.getElementById('authLink');
if (authLink) {
  const customerToken = localStorage.getItem('customerToken');
  const customerName = localStorage.getItem('customerName');
  if (customerToken) {
    authLink.textContent = `Hi, ${customerName || 'User'} (Logout)`;
    authLink.href = '#';
    authLink.onclick = (e) => {
      e.preventDefault();
      localStorage.removeItem('customerToken');
      localStorage.removeItem('customerName');
      window.location.reload();
    };
  }
}

async function loadCategories() {
  try {
    const res = await fetch(`${API_BASE}/menu/categories`);
    const categories = await res.json();
    categories.forEach(cat => {
      const opt = document.createElement('option');
      opt.value = cat;
      opt.textContent = cat;
      categoryFilter.appendChild(opt);
    });
  } catch (err) { console.error(err); }
}

async function loadMenu() {
  loader.style.display = 'block';
  menuGrid.innerHTML = '';
  try {
    const params = new URLSearchParams({ category: currentCategory });
    if (currentSearch) params.append('search', currentSearch);

    const res = await fetch(`${API_BASE}/menu?${params.toString()}`);
    const items = await res.json();
    loader.style.display = 'none';

    if (items.length === 0) {
      menuGrid.innerHTML = '<div class="empty-state">No dishes found. Try a different search or category.</div>';
      return;
    }

    menuGrid.innerHTML = items.map(item => `
      <div class="menu-card">
        <img src="${item.image ? 'http://localhost:5001' + item.image : 'https://via.placeholder.com/300x200?text=Rhombix+Foods'}" alt="${item.name}">
        <div class="content">
          <span class="cat">${item.category}</span>
          <h3>${item.name}</h3>
          <p class="desc">${item.description || ''}</p>
          <div class="price-row">
            <span class="price">Rs. ${item.price}</span>
            <button onclick='addToCart(${JSON.stringify({ id: item._id, name: item.name, price: item.price })})'>Add to Cart</button>
          </div>
        </div>
      </div>
    `).join('');
  } catch (err) {
    loader.style.display = 'none';
    menuGrid.innerHTML = '<div class="empty-state">Could not load menu. Is the backend server running?</div>';
    console.error(err);
  }
}

searchBtn.onclick = () => { currentSearch = searchInput.value.trim(); loadMenu(); };
searchInput.addEventListener('keyup', (e) => { if (e.key === 'Enter') searchBtn.click(); });
categoryFilter.onchange = () => { currentCategory = categoryFilter.value; loadMenu(); };

loadCategories();
loadMenu();
