let currentStep = 1;
let orderType = 'pickup';
let paymentMethod = 'cash';
let placedOrder = null;

function getCart() { return JSON.parse(localStorage.getItem('swc_cart') || '[]'); }
function saveCart(c) { localStorage.setItem('swc_cart', JSON.stringify(c)); updateCartBadge(); }

function calcTotal(cart) { return cart.reduce((s,i) => s + i.price * i.qty, 0); }
function fmt(n) { return 'J$' + n.toFixed(2); }

function goStep(n) {
  document.querySelectorAll('.order-step').forEach(el => el.classList.remove('active'));
  document.getElementById('step-' + n).classList.add('active');
  document.querySelectorAll('.step').forEach((el, i) => {
    el.classList.remove('active','done');
    if (i + 1 < n) el.classList.add('done');
    else if (i + 1 === n) el.classList.add('active');
  });
  currentStep = n;
  window.scrollTo({top:0, behavior:'smooth'});
  renderStep();
}

function renderStep() {
  const cart = getCart();
  const total = calcTotal(cart);
  updateSummary(cart, total);

  if (currentStep === 1) renderCartItems(cart);
  if (currentStep === 4) renderReview(cart, total);
}

function renderCartItems(cart) {
  const el = document.getElementById('cart-items-list');
  if (!cart.length) {
    el.innerHTML = '<div style="text-align:center;padding:40px;color:var(--text-light)">Your cart is empty.<br><a href="/menu" class="btn btn-primary btn-sm" style="margin-top:12px;display:inline-flex;">Browse Menu</a></div>';
    document.getElementById('step1-next').disabled = true;
    return;
  }
  el.innerHTML = cart.map(item => `
    <div class="cart-item">
      <div class="cart-item-icon">${item.image}</div>
      <div class="cart-item-info">
        <h4>${item.name}</h4>
        <div class="item-price">${fmt(item.price)} each</div>
      </div>
      <div class="cart-item-qty">
        <button class="qty-btn-sm" onclick="changeQty('${item.id}', -1)">−</button>
        <span>${item.qty}</span>
        <button class="qty-btn-sm" onclick="changeQty('${item.id}', 1)">+</button>
      </div>
      <div class="cart-item-total">${fmt(item.price * item.qty)}</div>
    </div>`).join('');
  document.getElementById('step1-next').disabled = false;
  document.getElementById('customization-box').style.display = 'block';
}

function changeQty(id, delta) {
  let cart = getCart();
  const idx = cart.findIndex(i => i.id === id);
  if (idx >= 0) {
    cart[idx].qty += delta;
    if (cart[idx].qty <= 0) cart.splice(idx, 1);
  }
  saveCart(cart);
  renderStep();
}

function updateSummary(cart, total) {
  ['', '-2', '-3'].forEach((suffix, si) => {
    const el = document.getElementById('summary-lines' + suffix);
    if (el) el.innerHTML = cart.map(i => `
      <div class="summary-row"><span>${i.name} ×${i.qty}</span><span>${fmt(i.price * i.qty)}</span></div>`).join('');
    const tel = document.getElementById('cart-total' + suffix);
    if (tel) tel.textContent = fmt(total);
  });
}

function selectType(t) {
  orderType = t;
  document.getElementById('opt-pickup').classList.toggle('selected', t==='pickup');
  document.getElementById('opt-delivery').classList.toggle('selected', t==='delivery');
  document.getElementById('delivery-fields').style.display = t==='delivery' ? 'block' : 'none';
}

function selectPayment(p) {
  paymentMethod = p;
  ['cash','card','linx'].forEach(id => document.getElementById('pay-'+id).classList.remove('selected'));
  document.getElementById('pay-'+p).classList.add('selected');
  document.getElementById('card-fields').style.display = p==='card' ? 'block' : 'none';
}

function renderReview(cart, total) {
  const name = document.getElementById('cust-name').value;
  const email = document.getElementById('cust-email').value;
  const addr = document.getElementById('del-address').value;
  const phone = document.getElementById('del-phone').value;
  const custom = document.getElementById('customization').value;
  const payLabels = {cash:'💵 Cash', card:'💳 Card', linx:'🏦 LINX'};
  const typeLabel = orderType === 'pickup' ? '🏪 Pickup' : '🚗 Delivery';
  let html = '<div class="card" style="background:var(--gold-pale);border-color:var(--gold);margin-bottom:16px;">';
  html += '<div class="summary-row"><span>Customer</span><strong>' + name + '</strong></div>';
  html += '<div class="summary-row"><span>Email</span><strong>' + email + '</strong></div>';
  html += '<div class="summary-row"><span>Order Type</span><strong>' + typeLabel + '</strong></div>';
  if (orderType === 'delivery') {
    html += '<div class="summary-row"><span>Address</span><strong>' + addr + '</strong></div>';
    html += '<div class="summary-row"><span>Phone</span><strong>' + phone + '</strong></div>';
  }
  html += '<div class="summary-row"><span>Payment</span><strong>' + (payLabels[paymentMethod] || paymentMethod) + '</strong></div>';
  if (custom) html += '<div class="summary-row"><span>Note</span><em>' + custom + '</em></div>';
  html += '</div>';
  cart.forEach(i => {
    html += '<div class="summary-row"><span>' + i.name + ' &times;' + i.qty + '</span><span>' + fmt(i.price * i.qty) + '</span></div>';
  });
  html += '<div class="summary-row total"><span>Total</span><span style="color:var(--gold);font-size:1.1rem">' + fmt(total) + '</span></div>';
  document.getElementById('review-content').innerHTML = html;
}

// Step 1 next
document.getElementById('step1-next').addEventListener('click', () => goStep(2));

// Step 2 next
document.getElementById('step2-next').addEventListener('click', () => {
  const name = document.getElementById('cust-name').value.trim();
  const email = document.getElementById('cust-email').value.trim();
  if (!name || !email) { showToast('Please fill in your name and email', 'error'); return; }
  if (orderType === 'delivery') {
    const addr = document.getElementById('del-address').value.trim();
    const phone = document.getElementById('del-phone').value.trim();
    if (!addr || !phone) { showToast('Please fill in delivery address and phone', 'error'); return; }
  }
  goStep(3);
});

// Step 3 next
document.getElementById('step3-next').addEventListener('click', () => goStep(4));

// Place order
document.getElementById('place-order-btn').addEventListener('click', async () => {
  const cart = getCart();
  if (!cart.length) { showToast('Cart is empty!', 'error'); return; }
  const btn = document.getElementById('place-order-btn');
  btn.disabled = true;
  btn.innerHTML = '<div class="spinner"></div> Placing…';

  const payload = {
    items: cart,
    total: calcTotal(cart),
    customer_name: document.getElementById('cust-name').value,
    customer_email: document.getElementById('cust-email').value,
    order_type: orderType,
    delivery_address: document.getElementById('del-address').value,
    delivery_phone: document.getElementById('del-phone').value,
    payment_method: paymentMethod,
    customization: document.getElementById('customization').value
  };

  try {
    const res = await fetch('/api/orders', { method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify(payload) });
    const d = await res.json();
    if (d.success) {
      placedOrder = d.order;
      localStorage.removeItem('swc_cart');
      updateCartBadge();
      showReceipt(d.order);
      goStep(5);
      startCancelTimer(d.order);
    } else { showToast(d.error || 'Order failed', 'error'); btn.disabled = false; btn.textContent = '✓ Place Order'; }
  } catch(e) { showToast('Network error', 'error'); btn.disabled = false; btn.textContent = '✓ Place Order'; }
});

function showReceipt(order) {
  document.getElementById('receipt-number-display').textContent = order.receipt_number;
  const el = document.getElementById('final-receipt-items');
  el.innerHTML = `
    ${order.items.map(i => `<div class="receipt-item-row"><span>${i.name} ×${i.qty}</span><span>${fmt(i.price*i.qty)}</span></div>`).join('')}
    <div class="receipt-total-row"><span>Total</span><span>${fmt(order.total)}</span></div>
    <div style="margin-top:12px;padding-top:12px;border-top:1px solid var(--border);font-size:0.8rem;color:var(--text-light);">
      <div>Type: ${order.order_type==='pickup'?'Pickup':'Delivery'}</div>
      <div>Payment: ${order.payment_method}</div>
      <div>Time: ${new Date(order.timestamp).toLocaleString()}</div>
    </div>`;
}

function startCancelTimer(order) {
  const until = new Date(order.cancellable_until);
  const btn = document.getElementById('cancel-order-btn');
  const timerEl = document.getElementById('cancel-timer');
  const interval = setInterval(() => {
    const diff = Math.max(0, Math.floor((until - new Date()) / 1000));
    if (diff <= 0) {
      btn.disabled = true;
      timerEl.textContent = 'Cancellation window has expired.';
      clearInterval(interval);
    } else {
      const m = Math.floor(diff/60), s = diff%60;
      timerEl.textContent = `Time remaining: ${m}:${String(s).padStart(2,'0')}`;
    }
  }, 1000);

  btn.addEventListener('click', async () => {
    if (!placedOrder) return;
    const res = await fetch(`/api/orders/${placedOrder.id}/cancel`, {method:'POST'});
    const d = await res.json();
    if (d.success) {
      btn.disabled = true;
      timerEl.textContent = 'Order cancelled successfully.';
      showToast('Order cancelled', 'success');
      clearInterval(interval);
    } else { showToast(d.error || 'Cannot cancel', 'error'); }
  });
}

// Favourites
async function loadFavourites() {
  const res = await fetch('/api/favorites');
  const favs = await res.json();
  const el = document.getElementById('fav-list');
  el.innerHTML = favs.length ? favs.map(f => `
    <span class="fav-chip" onclick="loadFav('${f.id}','${encodeURIComponent(JSON.stringify(f.items))}')">
      ⭐ ${f.name}
      <span class="del-fav" onclick="event.stopPropagation();deleteFav('${f.id}')">✕</span>
    </span>`).join('') : '<span style="font-size:0.82rem;color:var(--text-light)">No favourites saved yet.</span>';
}

function loadFav(id, itemsEnc) {
  const items = JSON.parse(decodeURIComponent(itemsEnc));
  saveCart(items);
  showToast('Favourite loaded!', 'success');
  renderStep();
}

async function deleteFav(id) {
  await fetch('/api/favorites/'+id, {method:'DELETE'});
  loadFavourites();
}

document.getElementById('save-fav-btn').addEventListener('click', async () => {
  const cart = getCart();
  if (!cart.length) { showToast('Cart is empty', 'error'); return; }
  const name = prompt('Name this favourite (e.g. "My Usual Lunch"):');
  if (!name) return;
  await fetch('/api/favorites', {method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify({name, items:cart})});
  showToast('Saved as favourite!', 'success');
  loadFavourites();
});

loadFavourites();
renderStep();
