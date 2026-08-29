// Change this if your backend runs on a different port/host
const API_BASE = 'http://localhost:5000/api';

let currentPage = 1;
let currentSearch = '';
let currentCategory = 'All';

const postGrid = document.getElementById('postGrid');
const loader = document.getElementById('loader');
const pagination = document.getElementById('pagination');
const categoryFilter = document.getElementById('categoryFilter');
const searchInput = document.getElementById('searchInput');
const searchBtn = document.getElementById('searchBtn');

async function loadCategories() {
  try {
    const res = await fetch(`${API_BASE}/posts/categories`);
    const categories = await res.json();
    categories.forEach(cat => {
      const opt = document.createElement('option');
      opt.value = cat;
      opt.textContent = cat;
      categoryFilter.appendChild(opt);
    });
  } catch (err) {
    console.error('Failed to load categories', err);
  }
}

function stripHtml(html) {
  const div = document.createElement('div');
  div.innerHTML = html;
  return (div.textContent || div.innerText || '').slice(0, 120);
}

async function loadPosts(page = 1) {
  loader.style.display = 'block';
  postGrid.innerHTML = '';
  try {
    const params = new URLSearchParams({ page, limit: 6, category: currentCategory });
    if (currentSearch) params.append('search', currentSearch);

    const res = await fetch(`${API_BASE}/posts?${params.toString()}`);
    const data = await res.json();

    loader.style.display = 'none';

    if (!data.posts || data.posts.length === 0) {
      postGrid.innerHTML = '<div class="empty-state">No posts found. Try a different search or category.</div>';
      pagination.innerHTML = '';
      return;
    }

    data.posts.forEach(post => {
      const card = document.createElement('a');
      card.href = `post.html?id=${post._id}`;
      card.className = 'post-card';
      card.innerHTML = `
        <img src="${post.coverImage ? 'http://localhost:5000' + post.coverImage : 'https://via.placeholder.com/400x200?text=Rhombix+Blog'}" alt="${post.title}">
        <div class="content">
          <span class="category-tag">${post.category || 'General'}</span>
          <h3>${post.title}</h3>
          <p class="excerpt">${post.excerpt || stripHtml(post.content)}...</p>
          <div class="meta">
            <span>${post.author?.name || 'Admin'}</span>
            <span>${new Date(post.createdAt).toLocaleDateString()}</span>
          </div>
        </div>`;
      postGrid.appendChild(card);
    });

    renderPagination(data.page, data.pages);
  } catch (err) {
    loader.style.display = 'none';
    postGrid.innerHTML = '<div class="empty-state">Could not load posts. Is the backend server running?</div>';
    console.error(err);
  }
}

function renderPagination(page, pages) {
  pagination.innerHTML = '';
  for (let i = 1; i <= pages; i++) {
    const btn = document.createElement('button');
    btn.textContent = i;
    if (i === page) btn.classList.add('active');
    btn.onclick = () => { currentPage = i; loadPosts(i); };
    pagination.appendChild(btn);
  }
}

searchBtn.onclick = () => {
  currentSearch = searchInput.value.trim();
  currentPage = 1;
  loadPosts(1);
};

searchInput.addEventListener('keyup', (e) => {
  if (e.key === 'Enter') searchBtn.click();
});

categoryFilter.onchange = () => {
  currentCategory = categoryFilter.value;
  currentPage = 1;
  loadPosts(1);
};

loadCategories();
loadPosts();
