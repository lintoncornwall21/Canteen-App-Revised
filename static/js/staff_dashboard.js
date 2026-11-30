let staffMenuItems = [];
let editItemId = null;
let deleteItemId = null;

// Auth check
fetch('/api/staff/status').then(r=>r.json()).then(d => {
  if (!d.logged_in) { window.location.href = '/staff/login'; return; }
  document.getElementById('sb-username').textContent = d.username;
  document.getElementById('sb-role').textContent = d.role;
  loadAll();
});

function loadAll() {
  loadStaffMenu();
  loadOrders();
  loadHours();
}

// ── TABS ──
function showTab(name) {
  document.querySelectorAll('.tab-panel').forEach(el => el.classList.remove('active'));
  document.getElementById('tab-' + name).classList.add('active');
  document.querySelectorAll('.sidebar-nav button').forEach(btn => btn.classList.remove('active'));
  event.target.classList.add('active');
}

// ── MENU ──
async function loadStaffMenu() {
  const res = await fetch('/api/menu');
  staffMenuItems = await res.json();
  renderStaffMenu();
  updateStats();
}

function renderStaffMenu() {
  const cat = document.getElementById('staff-cat-filter').value;
  const items = cat === 'All' ? staffMenuItems : staffMenuItems.filter(i => i.category === cat);
  const grid = document.getElementById('staff-menu-grid');
  grid.innerHTML = items.map(item => `
    <div class="mgmt-card">
      <div class="mc-icon">${item.image}</div>
      <div class="mc-body">
        <h4>${item.name}</h4>
        <div class="mc-price">J$${item.price.toFixed(2)}</div>
        <div class="mc-cat">${item.category}</div>
        <div class="mc-actions">
          <label class="avail-toggle" title="${item.available ? 'Available' : 'Unavailable'}">
            <input type="checkbox" ${item.available ? 'checked' : ''} onchange="toggleAvailability('${item.id}', this.checked)" />
            <div class="toggle-track"></div>
          </label>
          <button class="btn btn-secondary btn-sm" onclick="openEditItemModal('${item.id}')">✏️ Edit</button>
          <button class="btn btn-danger btn-sm" onclick="openDeleteModal('${item.id}')">🗑️</button>
        </div>
      </div>
    </div>`).join('');
}

async function toggleAvailability(id, avail) {
  await fetch('/api/menu/' + id, {
    method:'PUT', headers:{'Content-Type':'application/json'},
    body: JSON.stringify({available: avail})
  });
  const item = staffMenuItems.find(i => i.id === id);
  if (item) item.available = avail;
  showToast(avail ? 'Item set to available' : 'Item set to unavailable', 'success');
}

function openAddItemModal() {
  editItemId = null;
  document.getElementById('item-modal-title').textContent = 'Add Menu Item';
  document.getElementById('edit-item-id').value = '';
  document.getElementById('item-name').value = '';
  document.getElementById('item-category').value = 'Breakfast';
  document.getElementById('item-price').value = '';
  document.getElementById('item-desc').value = '';
  document.getElementById('item-image').value = '🍽️';
  document.getElementById('item-available').checked = true;
  document.getElementById('item-modal').classList.add('active');
}

function openEditItemModal(id) {
  const item = staffMenuItems.find(i => i.id === id);
  if (!item) return;
  editItemId = id;
  document.getElementById('item-modal-title').textContent = 'Edit Menu Item';
  document.getElementById('edit-item-id').value = id;
  document.getElementById('item-name').value = item.name;
  document.getElementById('item-category').value = item.category;
  document.getElementById('item-price').value = item.price;
  document.getElementById('item-desc').value = item.description;
  document.getElementById('item-image').value = item.image;
  document.getElementById('item-available').checked = item.available;
  document.getElementById('item-modal').classList.add('active');
}

function closeModal() { document.getElementById('item-modal').classList.remove('active'); }

document.getElementById('save-item-btn').addEventListener('click', async () => {
  const name = document.getElementById('item-name').value.trim();
  const price = parseFloat(document.getElementById('item-price').value);
  if (!name || isNaN(price)) { showToast('Please fill in name and price', 'error'); return; }

  const payload = {
    name,
    category: document.getElementById('item-category').value,
    price,
    description: document.getElementById('item-desc').value,
    image: document.getElementById('item-image').value || '🍽️',
    available: document.getElementById('item-available').checked
  };

  if (editItemId) {
    const res = await fetch('/api/menu/' + editItemId, {method:'PUT', headers:{'Content-Type':'application/json'}, body:JSON.stringify(payload)});
    const d = await res.json();
    if (d.success) { showToast('Item updated!', 'success'); closeModal(); loadStaffMenu(); }
  } else {
    const res = await fetch('/api/menu', {method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify(payload)});
    const d = await res.json();
    if (d.success) { showToast('Item added!', 'success'); closeModal(); loadStaffMenu(); }
  }
});

function openDeleteModal(id) {
  deleteItemId = id;
  document.getElementById('delete-modal').classList.add('active');
}

document.getElementById('confirm-delete-btn').addEventListener('click', async () => {
  if (!deleteItemId) return;
  const res = await fetch('/api/menu/' + deleteItemId, {method:'DELETE'});
  const d = await res.json();
  if (d.success) { showToast('Item deleted', 'success'); document.getElementById('delete-modal').classList.remove('active'); loadStaffMenu(); }
});

// Close modals on overlay click
document.querySelectorAll('.modal-overlay').forEach(overlay => {
  overlay.addEventListener('click', e => { if (e.target === overlay) overlay.classList.remove('active'); });
});

// ── ORDERS ──
async function loadOrders() {
  const res = await fetch('/api/orders');
  if (!res.ok) return;
  const orders = await res.json();
  const tbody = document.getElementById('orders-tbody');
  const statusMap = {confirmed:'badge-confirmed',preparing:'badge-confirmed',delivered:'badge-delivered',cancelled:'badge-cancelled',refunded:'badge-refunded'};
  tbody.innerHTML = orders.slice().reverse().map(o => `
    <tr>
      <td style="font-family:monospace;font-size:0.82rem;">${o.receipt_number}</td>
      <td>${o.customer_name}</td>
      <td>${o.order_type === 'delivery' ? '🚗' : '🏪'} ${o.order_type}</td>
      <td style="font-weight:600;color:var(--gold)">J$${Number(o.total).toFixed(2)}</td>
      <td>${o.payment_method}</td>
      <td><span class="badge ${statusMap[o.status]||'badge-confirmed'}">${o.status}</span></td>
      <td style="font-size:0.78rem;color:var(--text-light)">${new Date(o.timestamp).toLocaleDateString()}</td>
    </tr>`).join('');

  // Recent orders for overview
  const recentEl = document.getElementById('recent-orders-list');
  const recent = orders.slice(-5).reverse();
  recentEl.innerHTML = recent.length ? recent.map(o => `
    <div style="display:flex;align-items:center;justify-content:space-between;padding:10px 0;border-bottom:1px solid var(--border);">
      <div>
        <div style="font-size:0.875rem;font-weight:600;">${o.customer_name}</div>
        <div style="font-size:0.78rem;color:var(--text-light);font-family:monospace;">${o.receipt_number}</div>
      </div>
      <div style="text-align:right;">
        <div style="font-weight:700;color:var(--gold)">J$${Number(o.total).toFixed(2)}</div>
        <span class="badge ${statusMap[o.status]||'badge-confirmed'}">${o.status}</span>
      </div>
    </div>`).join('') : '<p style="color:var(--text-light);text-align:center;padding:20px;">No orders yet.</p>';

  updateStats(orders);
}

function updateStats(orders) {
  if (!orders) return;
  const today = new Date().toDateString();
  const todayOrders = orders.filter(o => new Date(o.timestamp).toDateString() === today);
  const revenue = orders.filter(o => !['cancelled','refunded'].includes(o.status)).reduce((s,o) => s+Number(o.total), 0);
  document.getElementById('stat-total-orders').textContent = orders.length;
  document.getElementById('stat-today-orders').textContent = todayOrders.length;
  document.getElementById('stat-revenue').textContent = 'J$' + revenue.toFixed(0);
  document.getElementById('stat-menu-items').textContent = staffMenuItems.length;
}

// ── HOURS ──
const DAYS = ['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'];
let hoursData = {};

async function loadHours() {
  const res = await fetch('/api/hours');
  hoursData = await res.json();
  renderHoursEdit();
}

function renderHoursEdit() {
  const grid = document.getElementById('hours-edit-grid');
  grid.innerHTML = DAYS.map(day => {
    const h = hoursData[day] || {open:'08:00', close:'17:00', closed:false};
    return `<div class="hours-day-row" id="hrow-${day}">
      <div class="day-name-label">${day}</div>
      <input class="form-control" type="time" id="hopen-${day}" value="${h.open}" ${h.closed ? 'disabled' : ''} />
      <input class="form-control" type="time" id="hclose-${day}" value="${h.close}" ${h.closed ? 'disabled' : ''} />
      <label style="display:flex;align-items:center;gap:6px;cursor:pointer;font-size:0.82rem;">
        <input type="checkbox" id="hclosed-${day}" ${h.closed ? 'checked' : ''} onchange="toggleDayClosed('${day}', this.checked)" style="accent-color:var(--red);width:15px;height:15px;" />
        Closed
      </label>
    </div>`;
  }).join('');
}

function toggleDayClosed(day, closed) {
  document.getElementById('hopen-' + day).disabled = closed;
  document.getElementById('hclose-' + day).disabled = closed;
}

document.getElementById('save-hours-btn').addEventListener('click', async () => {
  const updated = {};
  DAYS.forEach(day => {
    updated[day] = {
      open: document.getElementById('hopen-' + day).value,
      close: document.getElementById('hclose-' + day).value,
      closed: document.getElementById('hclosed-' + day).checked
    };
  });
  const res = await fetch('/api/hours', {method:'PUT', headers:{'Content-Type':'application/json'}, body:JSON.stringify(updated)});
  const d = await res.json();
  if (d.success) showToast('Opening hours saved!', 'success');
});

// ── LOGOUT ──
async function doLogout() {
  await fetch('/api/staff/logout', {method:'POST'});
  window.location.href = '/';
}
