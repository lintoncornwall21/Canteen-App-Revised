let allItems = [];
let currentCategory = 'All';
let currentSort = 'default';

function getCart() { return JSON.parse(localStorage.getItem('swc_cart') || '[]'); }
function saveCart(c) { localStorage.setItem('swc_cart', JSON.stringify(c)); updateCartBadge(); }

function getQtyInCart(itemId) {
  return getCart().find(i => i.id === itemId)?.qty || 0;
}

function updateItemQty(item, delta) {
  let cart = getCart();
  const idx = cart.findIndex(i => i.id === item.id);
  if (idx >= 0) {
    cart[idx].qty += delta;
    if (cart[idx].qty <= 0) cart.splice(idx, 1);
  } else if (delta > 0) {
    cart.push({ id: item.id, name: item.name, price: item.price, qty: 1, image: item.image, category: item.category });
  }
  saveCart(cart);
  renderMenu();
}

function renderMenu() {
  let items = [...allItems];
  if (currentCategory !== 'All') items = items.filter(i => i.category === currentCategory);
  if (currentSort === 'available') items.sort((a,b) => b.available - a.available);
  else if (currentSort === 'price-asc') items.sort((a,b) => a.price - b.price);
  else if (currentSort === 'price-desc') items.sort((a,b) => b.price - a.price);

  const categories = currentCategory === 'All'
    ? [...new Set(items.map(i => i.category))]
    : [currentCategory];

  const container = document.getElementById('menu-container');
  if (!items.length) {
    container.innerHTML = '<div style="text-align:center;padding:60px;color:var(--text-light)">No items in this category.</div>';
    return;
  }

  container.innerHTML = categories.map(cat => {
    const catItems = items.filter(i => i.category === cat);
    if (!catItems.length) return '';
    return `<div class="category-section">
      <div class="category-title">${getCatIcon(cat)} ${cat}</div>
      <div class="menu-grid">
        ${catItems.map(item => {
          const qty = getQtyInCart(item.id);
          return `<div class="menu-card ${!item.available ? 'unavailable' : ''}">
            ${!item.available ? '<div class="unavailable-overlay">Unavailable</div>' : ''}
            <div class="menu-card-img">${item.image}</div>
            <div class="menu-card-body">
              <div class="menu-card-top">
                <h3>${item.name}</h3>
                <span class="badge ${item.available ? 'badge-available' : 'badge-unavailable'}">
                  ${item.available ? '✓ Available' : '✗ Unavailable'}
                </span>
              </div>
              <p>${item.description}</p>
              <div class="menu-card-footer">
                <span class="price">J$${item.price.toFixed(2)}</span>
                ${item.available ? `
                  <div class="qty-ctrl">
                    ${qty > 0 ? `
                      <button class="qty-btn" onclick='updateItemQty(${JSON.stringify(item)}, -1)'>−</button>
                      <span class="qty-num">${qty}</span>
                    ` : ''}
                    <button class="qty-btn" onclick='updateItemQty(${JSON.stringify(item)}, 1)' style="background:var(--gold);border-color:var(--gold);">+</button>
                  </div>
                ` : '<span style="font-size:0.75rem;color:var(--text-light)">Not available</span>'}
              </div>
            </div>
          </div>`;
        }).join('')}
      </div>
    </div>`;
  }).join('');
}

function getCatIcon(c) {
  return {Breakfast:'🍳', Lunch:'🍛', Beverages:'🍹', Desserts:'🍮'}[c] || '🍽️';
}

// Filter buttons
document.querySelectorAll('.filter-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    currentCategory = btn.dataset.cat;
    renderMenu();
  });
});

document.getElementById('sort-select').addEventListener('change', e => {
  currentSort = e.target.value;
  renderMenu();
});

fetch('/api/menu').then(r=>r.json()).then(items => {
  allItems = items;
  renderMenu();
});
