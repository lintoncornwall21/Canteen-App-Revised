let foundOrder = null;

document.getElementById('lookup-btn').addEventListener('click', async () => {
  const receipt = document.getElementById('receipt-input').value.trim();
  if (!receipt) { showToast('Please enter a receipt number', 'error'); return; }

  const btn = document.getElementById('lookup-btn');
  btn.disabled = true;
  btn.innerHTML = '<div class="spinner"></div> Looking up…';

  try {
    const res = await fetch('/api/orders/track/' + receipt);
    if (!res.ok) {
      const d = await res.json();
      showToast(d.error || 'Order not found', 'error');
      btn.disabled = false;
      btn.textContent = '🔍 Look Up Order';
      return;
    }
    const order = await res.json();
    foundOrder = order;

    if (order.refunded || order.status === 'refunded') {
      showToast('A refund has already been processed for this order.', 'error');
      btn.disabled = false;
      btn.textContent = '🔍 Look Up Order';
      return;
    }
    if (order.status === 'cancelled') {
      showToast('This order is already cancelled.', 'error');
      btn.disabled = false;
      btn.textContent = '🔍 Look Up Order';
      return;
    }

    // Show preview
    const fmt = n => 'J$' + Number(n).toFixed(2);
    document.getElementById('order-preview-content').innerHTML = `
      <div class="preview-row"><span><strong>Receipt</strong></span><span style="font-family:monospace">${order.receipt_number}</span></div>
      <div class="preview-row"><span><strong>Customer</strong></span><span>${order.customer_name}</span></div>
      <div class="preview-row"><span><strong>Order Date</strong></span><span>${new Date(order.timestamp).toLocaleString()}</span></div>
      <div class="preview-row"><span><strong>Items</strong></span><span>${order.items.map(i=>i.name+' ×'+i.qty).join(', ')}</span></div>
      <div class="preview-row"><span><strong>Total</strong></span><span style="font-weight:700;color:var(--gold)">${fmt(order.total)}</span></div>
      <div class="preview-row"><span><strong>Payment</strong></span><span>${order.payment_method}</span></div>`;

    document.getElementById('order-preview').style.display = 'block';
    btn.style.display = 'none';
  } catch(e) {
    showToast('Network error. Please try again.', 'error');
    btn.disabled = false;
    btn.textContent = '🔍 Look Up Order';
  }
});

document.getElementById('cancel-refund-btn').addEventListener('click', () => {
  document.getElementById('order-preview').style.display = 'none';
  document.getElementById('lookup-btn').style.display = '';
  document.getElementById('lookup-btn').disabled = false;
  document.getElementById('lookup-btn').textContent = '🔍 Look Up Order';
  document.getElementById('receipt-input').value = '';
  foundOrder = null;
});

document.getElementById('confirm-refund-btn').addEventListener('click', async () => {
  if (!foundOrder) return;
  const btn = document.getElementById('confirm-refund-btn');
  btn.disabled = true;
  btn.innerHTML = '<div class="spinner"></div> Processing…';

  try {
    const res = await fetch('/api/refund', {
      method: 'POST',
      headers: {'Content-Type':'application/json'},
      body: JSON.stringify({ receipt_number: foundOrder.receipt_number })
    });
    const d = await res.json();
    if (d.success) {
      document.getElementById('trans-ref-display').textContent = d.transaction_ref;
      document.getElementById('refund-form-card').style.display = 'none';
      document.getElementById('refund-success').classList.add('visible');
    } else {
      showToast(d.error || 'Refund failed', 'error');
      btn.disabled = false;
      btn.textContent = '✓ Confirm Refund Request';
    }
  } catch(e) {
    showToast('Network error', 'error');
    btn.disabled = false;
    btn.textContent = '✓ Confirm Refund Request';
  }
});
