// Pre-fill if coming from receipt page
const urlReceipt = new URLSearchParams(location.search).get('r');
if (urlReceipt) {
  document.getElementById('track-input').value = urlReceipt;
}

function fmt(n) { return 'J$' + Number(n).toFixed(2); }

function getTimeline(order) {
  const status = order.status;
  const isDelivery = order.order_type === 'delivery';
  const steps = [
    { key:'confirmed', icon:'✓', title:'Order Confirmed', desc:'Your order has been received.' },
    { key:'preparing', icon:'👨‍🍳', title:'Preparing', desc:'The kitchen is preparing your meal.' },
    isDelivery
      ? { key:'on_the_way', icon:'🚗', title:'On the Way', desc:'Your order is being delivered.' }
      : { key:'ready', icon:'🍽️', title:'Ready for Pickup', desc:'Your order is ready at the canteen.' },
    { key:'delivered', icon:'✅', title: isDelivery ? 'Delivered' : 'Collected', desc:'Order complete!' }
  ];

  // Simulate status progression based on order status string
  const statusOrder = {confirmed:0, preparing:1, on_the_way:2, ready:2, delivered:3, cancelled:-1, refunded:-1};
  const currentIdx = statusOrder[status] ?? 0;

  return steps.map((step, idx) => {
    const done = idx < currentIdx;
    const active = idx === currentIdx && !['cancelled','refunded'].includes(status);
    return `<div class="timeline-step ${done?'done':''} ${active?'active':''}">
      <div class="ts-icon">${done ? '✓' : step.icon}</div>
      <div class="ts-body">
        <div class="ts-title">${step.title}</div>
        <div class="ts-desc">${step.desc}</div>
      </div>
    </div>`;
  }).join('');
}

document.getElementById('track-btn').addEventListener('click', async () => {
  const receipt = document.getElementById('track-input').value.trim();
  if (!receipt) { showToast('Please enter a receipt number', 'error'); return; }

  const btn = document.getElementById('track-btn');
  btn.disabled = true;
  btn.innerHTML = '<div class="spinner"></div> Searching…';

  try {
    const res = await fetch('/api/orders/track/' + receipt);
    if (!res.ok) {
      const d = await res.json();
      showToast(d.error || 'Order not found', 'error');
      btn.disabled = false;
      btn.textContent = '📍 Track Order';
      return;
    }
    const order = await res.json();

    // Populate
    document.getElementById('tr-receipt').textContent = order.receipt_number;
    document.getElementById('tr-name').textContent = order.customer_name;
    document.getElementById('tr-type').textContent = order.order_type === 'delivery' ? '🚗 Delivery' : '🏪 Pickup';
    document.getElementById('tr-total').textContent = fmt(order.total);
    document.getElementById('tr-payment').textContent = order.payment_method;

    const statusMap = {
      confirmed: ['badge-confirmed', 'Confirmed'],
      preparing: ['badge-confirmed', 'Preparing'],
      on_the_way: ['badge-confirmed', 'On the Way'],
      ready: ['badge-confirmed', 'Ready'],
      delivered: ['badge-delivered', 'Delivered'],
      cancelled: ['badge-cancelled', 'Cancelled'],
      refunded: ['badge-refunded', 'Refunded'],
    };
    const [badgeClass, label] = statusMap[order.status] || ['badge-confirmed', order.status];
    document.getElementById('tr-status-badge').className = 'badge ' + badgeClass;
    document.getElementById('tr-status-badge').textContent = label;

    document.getElementById('tr-timeline').innerHTML = getTimeline(order);

    document.getElementById('tr-items').innerHTML = `
      <strong style="font-size:0.82rem;text-transform:uppercase;letter-spacing:1px;color:var(--text-light)">Items Ordered</strong>
      <div style="margin-top:8px;">${order.items.map(i => `<div style="display:flex;justify-content:space-between;padding:6px 0;font-size:0.875rem;border-bottom:1px solid var(--border);"><span>${i.name} ×${i.qty}</span><span>${fmt(i.price*i.qty)}</span></div>`).join('')}</div>
      <div style="display:flex;justify-content:space-between;padding:10px 0 0;font-weight:700;"><span>Total</span><span style="color:var(--gold)">${fmt(order.total)}</span></div>`;

    if (order.order_type === 'delivery' && order.delivery_address) {
      document.getElementById('tr-delivery').style.display = 'block';
      document.getElementById('tr-delivery').innerHTML = `<strong>Delivery to:</strong> ${order.delivery_address}<br><strong>Phone:</strong> ${order.delivery_phone}`;
    }

    document.getElementById('track-result').style.display = 'block';
    btn.disabled = false;
    btn.textContent = '📍 Track Order';
  } catch(e) {
    showToast('Network error', 'error');
    btn.disabled = false;
    btn.textContent = '📍 Track Order';
  }
});

if (urlReceipt) document.getElementById('track-btn').click();
