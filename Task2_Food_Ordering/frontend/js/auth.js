const API_BASE = 'http://localhost:5001/api';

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

      localStorage.setItem('customerToken', data.token);
      localStorage.setItem('customerName', data.user.name);
      window.location.href = 'index.html';
    } catch (err) {
      errorMsg.textContent = err.message;
    }
  };
}

const registerBtn = document.getElementById('registerBtn');
if (registerBtn) {
  registerBtn.onclick = async () => {
    const name = document.getElementById('name').value.trim();
    const email = document.getElementById('email').value.trim();
    const phone = document.getElementById('phone').value.trim();
    const address = document.getElementById('address').value.trim();
    const password = document.getElementById('password').value.trim();
    const errorMsg = document.getElementById('errorMsg');

    try {
      const res = await fetch(`${API_BASE}/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, phone, address, password })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Registration failed');

      localStorage.setItem('customerToken', data.token);
      localStorage.setItem('customerName', data.user.name);
      window.location.href = 'index.html';
    } catch (err) {
      errorMsg.textContent = err.message;
    }
  };
}
