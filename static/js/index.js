const DAYS = ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
const today = DAYS[new Date().getDay()];

fetch('/api/hours').then(r=>r.json()).then(hours => {
  // Ribbon
  const info = hours[today];
  const ribbon = document.getElementById('hours-ribbon');
  if (info) {
    if (info.closed) {
      ribbon.textContent = `⏰ We are closed today (${today}). See our opening hours below.`;
    } else {
      ribbon.textContent = `⏰ Open Today: ${today} ${info.open} – ${info.close}`;
    }
    ribbon.style.display = '';
  }

  // Grid
  const grid = document.getElementById('hours-grid');
  grid.innerHTML = DAYS.map(day => {
    const h = hours[day];
    if (!h) return '';
    const isToday = day === today;
    const isClosed = h.closed;
    return `<div class="hours-day ${isToday?'today':''} ${isClosed?'closed-day':''}">
      <div class="day-name">${isToday ? '★ '+day : day}</div>
      <div class="day-time">${isClosed ? 'Closed' : h.open+' – '+h.close}</div>
    </div>`;
  }).join('');
});
