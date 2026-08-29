const API_BASE = 'http://localhost:5000/api';
const params = new URLSearchParams(window.location.search);
const postId = params.get('id');

const postDetail = document.getElementById('postDetail');
const commentList = document.getElementById('commentList');

async function loadPost() {
  if (!postId) { postDetail.innerHTML = '<div class="empty-state">Post not found.</div>'; return; }
  try {
    const res = await fetch(`${API_BASE}/posts/${postId}`);
    if (!res.ok) throw new Error('Post not found');
    const post = await res.json();

    document.title = post.title + ' | Rhombix Blog';

    postDetail.innerHTML = `
      ${post.coverImage ? `<img class="cover" src="http://localhost:5000${post.coverImage}" alt="${post.title}">` : ''}
      <h1>${post.title}</h1>
      <div class="meta">By ${post.author?.name || 'Admin'} • ${new Date(post.createdAt).toLocaleDateString()} • ${post.views} views • ${post.category}</div>
      <div class="content-body">${post.content}</div>
      <div class="tags">${(post.tags || []).map(t => `<span>#${t}</span>`).join('')}</div>
    `;
  } catch (err) {
    postDetail.innerHTML = '<div class="empty-state">Could not load this post.</div>';
    console.error(err);
  }
}

async function loadComments() {
  try {
    const res = await fetch(`${API_BASE}/comments/post/${postId}`);
    const comments = await res.json();
    if (comments.length === 0) {
      commentList.innerHTML = '<p style="color:#6b7280;">No comments yet. Be the first to comment!</p>';
      return;
    }
    commentList.innerHTML = comments.map(c => `
      <div class="comment-item">
        <div class="name">${c.name}</div>
        <div class="date">${new Date(c.createdAt).toLocaleString()}</div>
        <p>${c.message}</p>
      </div>
    `).join('');
  } catch (err) {
    console.error(err);
  }
}

document.getElementById('submitComment').onclick = async () => {
  const name = document.getElementById('commentName').value.trim();
  const email = document.getElementById('commentEmail').value.trim();
  const message = document.getElementById('commentMessage').value.trim();

  if (!name || !message) { alert('Name and comment message are required'); return; }

  try {
    const res = await fetch(`${API_BASE}/comments`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ post: postId, name, email, message })
    });
    if (!res.ok) throw new Error('Failed to post comment');

    document.getElementById('commentName').value = '';
    document.getElementById('commentEmail').value = '';
    document.getElementById('commentMessage').value = '';
    loadComments();
  } catch (err) {
    alert('Could not post comment. Please try again.');
    console.error(err);
  }
};

loadPost();
loadComments();
