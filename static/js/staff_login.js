// Already logged in?
fetch('/api/staff/status').then(r=>r.json()).then(d => {
  if (d.logged_in) window.location.href = '/staff/dashboard';
});

async function doLogin() {
  const username = document.getElementById('username').value.trim();
  const password = document.getElementById('password').value;
  if (!username || !password) { showToast('Please enter username and password', 'error'); return; }

  const btn = document.getElementById('login-btn');
  btn.disabled = true;
  btn.innerHTML = '<div class="spinner"></div> Signing in…';

  try {
    const res = await fetch('/api/staff/login', {
      method: 'POST',
      headers: {'Content-Type':'application/json'},
      body: JSON.stringify({username, password})
    });
    const d = await res.json();
    if (d.success) {
      showToast('Welcome, ' + d.username + '!', 'success');
      setTimeout(() => window.location.href = '/staff/dashboard', 500);
    } else {
      document.getElementById('login-error').innerHTML = '<div class="alert alert-error">❌ Invalid username or password. Please try again.</div>';
      btn.disabled = false;
      btn.textContent = 'Sign In →';
    }
  } catch(e) {
    showToast('Network error', 'error');
    btn.disabled = false;
    btn.textContent = 'Sign In →';
  }
}

document.getElementById('login-btn').addEventListener('click', doLogin);
document.getElementById('password').addEventListener('keydown', e => { if (e.key==='Enter') doLogin(); });
