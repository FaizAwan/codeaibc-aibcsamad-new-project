const UI = {
  icons: {
    home: '<path d="M3 11l9-8 9 8"/><path d="M5 10v10h14V10"/>',
    send: '<path d="M22 2L11 13"/><path d="M22 2l-7 20-4-9-9-4 20-7z"/>',
    wallet: '<rect x="2" y="6" width="20" height="14" rx="3"/><path d="M16 13h2"/><path d="M2 10h20"/>',
    receipt: '<path d="M6 2h12v20l-3-2-3 2-3-2-3 2z"/><path d="M9 7h6M9 11h6M9 15h4"/>',
    bolt: '<path d="M13 2L3 14h7l-1 8 10-12h-7z"/>',
    phone: '<rect x="6" y="2" width="12" height="20" rx="2"/><path d="M11 18h2"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/>',
    bell: '<path d="M18 8a6 6 0 10-12 0c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.7 21a2 2 0 01-3.4 0"/>',
    help: '<circle cx="12" cy="12" r="10"/><path d="M9.1 9a3 3 0 115.8 1c0 2-3 2-3 4"/><path d="M12 17h.01"/>',
    copy: '<rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15V5a2 2 0 012-2h10"/>',
    eye: '<path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/>',
    eyeOff: '<path d="M17.9 17.9A10.9 10.9 0 0112 19c-7 0-11-7-11-7a19.8 19.8 0 015.1-5.9M9.9 4.2A10.9 10.9 0 0112 4c7 0 11 8 11 8a19.8 19.8 0 01-3.2 4.2"/><path d="M1 1l22 22"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    down: '<path d="M12 5v14"/><path d="M19 12l-7 7-7-7"/>',
    up: '<path d="M12 19V5"/><path d="M5 12l7-7 7 7"/>',
    scan: '<path d="M4 7V5a1 1 0 011-1h2M17 4h2a1 1 0 011 1v2M20 17v2a1 1 0 01-1 1h-2M7 20H5a1 1 0 01-1-1v-2"/><path d="M7 12h10"/>',
    qr: '<rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/><path d="M14 14h3v3h-3zM20 20h1M17 20v1"/>',
    bank: '<path d="M3 21h18M5 21V10M9 21V10M15 21V10M19 21V10M2 10l10-7 10 7"/>',
    bill: '<path d="M4 3h16v18l-2-1.5L16 21l-2-1.5L12 21l-2-1.5L8 21l-2-1.5L4 21z"/><path d="M8 8h8M8 12h8"/>',
    settings: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 00.3 1.8l.1.1a2 2 0 11-2.8 2.8l-.1-.1a1.7 1.7 0 00-1.8-.3 1.7 1.7 0 00-1 1.5V21a2 2 0 11-4 0v-.1a1.7 1.7 0 00-1.1-1.5 1.7 1.7 0 00-1.8.3l-.1.1a2 2 0 11-2.8-2.8l.1-.1a1.7 1.7 0 00.3-1.8 1.7 1.7 0 00-1.5-1H3a2 2 0 110-4h.1a1.7 1.7 0 001.5-1.1 1.7 1.7 0 00-.3-1.8l-.1-.1a2 2 0 112.8-2.8l.1.1a1.7 1.7 0 001.8.3H9a1.7 1.7 0 001-1.5V3a2 2 0 114 0v.1a1.7 1.7 0 001 1.5 1.7 1.7 0 001.8-.3l.1-.1a2 2 0 112.8 2.8l-.1.1a1.7 1.7 0 00-.3 1.8V9a1.7 1.7 0 001.5 1H21a2 2 0 110 4h-.1a1.7 1.7 0 00-1.5 1z"/>',
    logout: '<path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4"/><path d="M16 17l5-5-5-5M21 12H9"/>',
    star: '<path d="M12 2l3 7h7l-5.5 4.5L18 21l-6-4-6 4 1.5-7.5L2 9h7z"/>',
    check: '<path d="M20 6L9 17l-5-5"/>',
    x: '<path d="M18 6L6 18M6 6l12 12"/>',
    shield: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>',
    fingerprint: '<path d="M12 11v3a8 8 0 01-2 5M8 14a4 4 0 018 0v2a8 8 0 01-.5 3M4 11a8 8 0 0116 0v1M16 19c.5-1 .8-2 1-3M12 6a5 5 0 00-5 5"/>',
    clock: '<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
    tag: '<path d="M20.6 13.4l-7.2 7.2a2 2 0 01-2.8 0L2 12V2h10l8.6 8.6a2 2 0 010 2.8z"/><circle cx="7" cy="7" r="1.5"/>',
    globe: '<circle cx="12" cy="12" r="10"/><path d="M2 12h20M12 2a15 15 0 010 20M12 2a15 15 0 000 20"/>',
    alert: '<path d="M12 9v4M12 17h.01"/><path d="M10.3 3.9L1.8 18a2 2 0 001.7 3h17a2 2 0 001.7-3L13.7 3.9a2 2 0 00-3.4 0z"/>',
    lock: '<rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 018 0v4"/>',
    arrowLeft: '<path d="M19 12H5M12 19l-7 7-7-7"/>',
    chart: '<path d="M3 3v18h18"/><path d="M7 15l4-4 3 3 5-6"/>',
    gift: '<rect x="3" y="8" width="18" height="4"/><path d="M12 8v13M19 12v9H5v-9M7.5 8a2.5 2.5 0 010-5C11 3 12 8 12 8s1-5 4.5-5a2.5 2.5 0 010 5"/>',
    zap: '<path d="M13 2L3 14h7l-1 8 10-12h-7z"/>'
  },
  icon(name, cls = '') {
    return `<svg class="icon ${cls}" viewBox="0 0 24 24" aria-hidden="true">${this.icons[name] || ''}</svg>`;
  },
  esc(str = '') {
    return String(str).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  },
  toast(message, type = 'info') {
    const root = document.getElementById('toast-root');
    const el = document.createElement('div');
    el.className = 'toast ' + type;
    el.textContent = message;
    root.appendChild(el);
    setTimeout(() => { el.style.opacity = '0'; el.style.transition = 'opacity .3s'; }, 2600);
    setTimeout(() => el.remove(), 3000);
  },
  openModal(html, onMount) {
    const root = document.getElementById('modal-root');
    root.innerHTML = `<div class="overlay" role="dialog" aria-modal="true"><div class="sheet">${html}</div></div>`;
    const overlay = root.querySelector('.overlay');
    overlay.addEventListener('click', e => { if (e.target === overlay) UI.closeModal(); });
    if (onMount) onMount(root.querySelector('.sheet'));
    return root.querySelector('.sheet');
  },
  closeModal() { document.getElementById('modal-root').innerHTML = ''; },
  skeleton(lines = 3) {
    return Array.from({ length: lines }, (_, i) => `<div class="skeleton" style="width:${90 - i * 12}%"></div>`).join('');
  },
  txIcon(tx) {
    const map = { send: 'send', receive: 'down', bill: 'bill', recharge: 'phone', add: 'plus', withdraw: 'bank' };
    return this.icon(map[tx.type] || 'receipt');
  },
  txRow(tx) {
    const isIn = tx.direction === 'in';
    return `
      <div class="list-item">
        <div class="avatar">${this.icon(tx.type === 'receive' ? 'down' : tx.type === 'bill' ? 'bill' : tx.type === 'recharge' ? 'phone' : 'up')}</div>
        <div class="tx-main">
          <div class="tx-title">${this.esc(tx.title)}</div>
          <div class="muted small">${Fmt.dateTime(tx.date)} · ${this.esc(tx.status)}</div>
        </div>
        <div class="${isIn ? 'amount-in' : 'amount-out'} mono">${isIn ? '+' : '-'} ${Fmt.pkr(tx.amount)}</div>
      </div>`;
  },
  // Shared bottom navigation. `active` is the data-nav key of the current page.
  bottomNav(active = '') {
    const items = [
      ['dashboard', 'home', 'Home'],
      ['transfer', 'send', 'Send'],
      ['wallet', 'wallet', 'Wallet'],
      ['bills', 'bill', 'Bills'],
      ['profile', 'user', 'Profile']
    ];
    return `
      <nav class="bottomnav" aria-label="Main">
        ${items.map(([key, ic, label]) =>
          `<a href="#/${key}" data-nav="${key}" class="${key === active ? 'active' : ''}">${this.icon(ic)}${label}</a>`
        ).join('')}
      </nav>`;
  }
};