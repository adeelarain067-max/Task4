const API_BASE = 'http://localhost:5000/api';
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
const postsTableBody = document.getElementById('postsTableBody');
if (postsTableBody) {
  if (!token) window.location.href = 'login.html';

  const quill = new Quill('#quillEditor', { theme: 'snow' });
  const postModal = document.getElementById('postModal');
  const navLinks = document.querySelectorAll('.sidebar a[data-view]');
  const postsView = document.getElementById('postsView');
  const commentsView = document.getElementById('commentsView');
  const viewTitle = document.getElementById('viewTitle');
  const newPostBtn = document.getElementById('newPostBtn');

  navLinks.forEach(link => {
    link.onclick = () => {
      navLinks.forEach(l => l.classList.remove('active'));
      link.classList.add('active');
      const view = link.dataset.view;
      postsView.style.display = view === 'posts' ? 'block' : 'none';
      commentsView.style.display = view === 'comments' ? 'block' : 'none';
      newPostBtn.style.display = view === 'posts' ? 'inline-block' : 'none';
      viewTitle.textContent = view === 'posts' ? 'Manage Posts' : 'Manage Comments';
      if (view === 'comments') loadComments();
    };
  });

  document.getElementById('logoutBtn').onclick = () => {
    localStorage.removeItem('adminToken');
    window.location.href = 'login.html';
  };

  async function loadStats(posts) {
    const totalViews = posts.reduce((sum, p) => sum + p.views, 0);
    document.getElementById('statsRow').innerHTML = `
      <div class="stat-card"><div class="num">${posts.length}</div><div class="label">Total Posts</div></div>
      <div class="stat-card"><div class="num">${totalViews}</div><div class="label">Total Views</div></div>
    `;
  }

  async function loadPosts() {
    const res = await fetch(`${API_BASE}/posts?limit=100`);
    const data = await res.json();
    loadStats(data.posts);
    postsTableBody.innerHTML = data.posts.map(p => `
      <tr>
        <td>${p.title}</td>
        <td><span class="tag-badge">${p.category}</span></td>
        <td>${p.views}</td>
        <td>${p.published ? 'Yes' : 'No'}</td>
        <td>${new Date(p.createdAt).toLocaleDateString()}</td>
        <td>
          <button class="btn secondary" onclick="editPost('${p._id}')">Edit</button>
          <button class="btn danger" onclick="deletePost('${p._id}')">Delete</button>
        </td>
      </tr>
    `).join('');
  }

  async function loadComments() {
    const res = await fetch(`${API_BASE}/comments`, { headers: { Authorization: `Bearer ${token}` } });
    const comments = await res.json();
    document.getElementById('commentsTableBody').innerHTML = comments.map(c => `
      <tr>
        <td>${c.post?.title || 'Deleted post'}</td>
        <td>${c.name}</td>
        <td>${c.message}</td>
        <td>${new Date(c.createdAt).toLocaleDateString()}</td>
        <td><button class="btn danger" onclick="deleteComment('${c._id}')">Delete</button></td>
      </tr>
    `).join('');
  }

  window.deleteComment = async (id) => {
    if (!confirm('Delete this comment?')) return;
    await fetch(`${API_BASE}/comments/${id}`, { method: 'DELETE', headers: { Authorization: `Bearer ${token}` } });
    loadComments();
  };

  newPostBtn.onclick = () => openModal();

  function openModal(post = null) {
    document.getElementById('modalTitle').textContent = post ? 'Edit Post' : 'New Post';
    document.getElementById('postId').value = post ? post._id : '';
    document.getElementById('postTitle').value = post ? post.title : '';
    document.getElementById('postExcerpt').value = post ? post.excerpt || '' : '';
    document.getElementById('postCategory').value = post ? post.category : '';
    document.getElementById('postTags').value = post ? (post.tags || []).join(', ') : '';
    quill.root.innerHTML = post ? post.content : '';
    postModal.style.display = 'flex';
  }

  document.getElementById('cancelModal').onclick = () => postModal.style.display = 'none';

  window.editPost = async (id) => {
    const res = await fetch(`${API_BASE}/posts/${id}`);
    const post = await res.json();
    openModal(post);
  };

  window.deletePost = async (id) => {
    if (!confirm('Delete this post permanently?')) return;
    await fetch(`${API_BASE}/posts/${id}`, { method: 'DELETE', headers: { Authorization: `Bearer ${token}` } });
    loadPosts();
  };

  document.getElementById('savePostBtn').onclick = async () => {
    const id = document.getElementById('postId').value;
    const formData = new FormData();
    formData.append('title', document.getElementById('postTitle').value);
    formData.append('excerpt', document.getElementById('postExcerpt').value);
    formData.append('category', document.getElementById('postCategory').value || 'General');
    formData.append('tags', document.getElementById('postTags').value);
    formData.append('content', quill.root.innerHTML);
    formData.append('published', 'true');

    const fileInput = document.getElementById('postImage');
    if (fileInput.files[0]) formData.append('coverImage', fileInput.files[0]);

    const url = id ? `${API_BASE}/posts/${id}` : `${API_BASE}/posts`;
    const method = id ? 'PUT' : 'POST';

    const res = await fetch(url, {
      method,
      headers: { Authorization: `Bearer ${token}` },
      body: formData
    });

    if (!res.ok) { alert('Failed to save post'); return; }

    postModal.style.display = 'none';
    fileInput.value = '';
    loadPosts();
  };

  loadPosts();
}
