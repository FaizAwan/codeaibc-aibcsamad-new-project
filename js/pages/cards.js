// Cards: virtual and physical debit cards linked to the wallet.
// Freeze / unfreeze and set online-payment limits. Card data is demo only.
Router.register('cards', (app) => {
  const DEFAULT_CARDS = [
    { id: 'c1', type: 'Virtual', network: 'Visa', last4: '4421', holder: 'AYESHA KHAN', expiry: '08/28', frozen: false, onlineLimit: 50000 },
    { id: 'c2', type: 'Physical', network: 'Mastercard', last4: '9083', holder: 'AYESHA KHAN', expiry: '03/27', frozen: true, onlineLimit: 25000 }
  ];

  function cards() {
    return Storage.get('cards', DEFAULT_CARDS);
  }
  function saveCards(list) {
    Storage.set('cards', list);
  }

  function draw() {
    const list = cards();
    app.innerHTML = `
      <header class="topbar">
        <div class="row-between" style="width:100%">
          <a class="icon-btn" href="#/dashboard" aria-label="Back">${UI.icon('arrowLeft')}</a>
          <strong>My cards</strong>
          <button class="btn btn-primary btn-sm" id="add-card">${UI.icon('plus')} Request</button>
        </div>
      </header>
      <main class="screen">
        <div class="page-head">
          <h1>My cards</h1>
          <p>Freeze a card instantly if you lose it, and control online spending.</p>
        </div>

        <div class="grid grid-2">
          ${list.map(c => `
            <div>
              <div class="balance-card" style="${c.frozen ? 'filter:grayscale(.85);opacity:.8' : ''}">
                <div class="row-between">
                  <span class="label">${UI.esc(c.type)} card</span>
                  <strong style="font-size:1.1rem">${UI.esc(c.network)}</strong>
                </div>
                <div class="balance-amount mono" style="font-size:1.4rem;letter-spacing:3px">•••• •••• •••• ${UI.esc(c.last4)}</div>
                <div class="balance-meta" style="justify-content:space-between">
                  <span>${UI.esc(c.holder)}</span>
                  <span>Exp ${UI.esc(c.expiry)}</span>
                </div>
              </div>
              <section class="card mt">
                <div class="row-between">
                  <div>
                    <strong>${c.frozen ? 'Card frozen' : 'Card active'}</strong>
                    <p class="small muted">${c.frozen ? 'Payments are blocked until you unfreeze.' : 'Ready for payments.'}</p>
                  </div>
                  <span class="pill ${c.frozen ? 'error' : 'success'}">${c.frozen ? 'Frozen' : 'Active'}</span>
                </div>
                <div class="field mt">
                  <label for="lim-${c.id}">Online payment limit (PKR)</label>
                  <input class="input mono" id="lim-${c.id}" type="number" min="1000" step="1000" value="${c.onlineLimit}" />
                  <div class="error-text" data-err="${c.id}"></div>
                </div>
                <div class="grid grid-2" style="gap:10px">
                  <button class="btn ${c.frozen ? 'btn-primary' : 'btn-ghost'}" data-freeze="${c.id}">
                    ${UI.icon(c.frozen ? 'check' : 'lock')} ${c.frozen ? 'Unfreeze' : 'Freeze'}
                  </button>
                  <button class="btn btn-ghost" data-limit="${c.id}">Save limit</button>
                </div>
              </section>
            </div>`).join('')}
        </div>

        ${list.length === 0 ? `
          <section class="card mt"><div class="empty"><div class="ei">${UI.icon('wallet')}</div>
            <p>You have no cards yet. Request a virtual card to start shopping online.</p></div></section>` : ''}

        <section class="card mt">
          <div class="card-title"><h3>Card security</h3></div>
          <div class="list">
            <div class="list-item"><div class="avatar">${UI.icon('shield')}</div>
              <div class="tx-main"><div class="tx-title">3D Secure</div><div class="muted small">Extra OTP check for online purchases</div></div>
              <span class="pill success">On</span></div>
            <div class="list-item"><div class="avatar">${UI.icon('bell')}</div>
              <div class="tx-main"><div class="tx-title">Transaction alerts</div><div class="muted small">Get notified for every card payment</div></div>
              <span class="pill success">On</span></div>
          </div>
        </section>
      </main>
      <nav class="bottomnav" aria-label="Main">
        <a href="#/dashboard" data-nav="dashboard">${UI.icon('home')}Home</a>
        <a href="#/transfer" data-nav="transfer">${UI.icon('send')}Send</a>
        <a href="#/wallet" data-nav="wallet">${UI.icon('wallet')}Wallet</a>
        <a href="#/bills" data-nav="bills">${UI.icon('bill')}Bills</a>
        <a href="#/profile" data-nav="profile">${UI.icon('user')}Profile</a>
      </nav>`;

    app.querySelector('#add-card').onclick = () => requestCard();

    app.querySelectorAll('[data-freeze]').forEach(b => b.onclick = () => {
      const all = cards();
      const c = all.find(x => x.id === b.dataset.freeze);
      if (!c) return;
      c.frozen = !c.frozen;
      saveCards(all);
      Notifications.push('security', c.frozen ? 'Card frozen' : 'Card unfrozen', `Card ending ${c.last4} is now ${c.frozen ? 'frozen' : 'active'}.`);
      UI.toast(c.frozen ? 'Card frozen. Payments are blocked.' : 'Card unfrozen.', 'success');
      draw();
    });

    app.querySelectorAll('[data-limit]').forEach(b => b.onclick = () => {
      const id = b.dataset.limit;
      const input = app.querySelector('#lim-' + id);
      const err = app.querySelector(`[data-err="${id}"]`);
      const val = Number(input.value);
      if (!val || val < 1000 || val > 200000) {
        err.textContent = 'Limit must be between PKR 1,000 and PKR 200,000.';
        return;
      }
      err.textContent = '';
      const all = cards();
      const c = all.find(x => x.id === id);
      if (c) c.onlineLimit = val;
      saveCards(all);
      UI.toast('Online limit saved.', 'success');
    });
  }

  function requestCard() {
    UI.openModal(`
      <div class="row-between"><h3>Request a card</h3><button class="icon-btn" data-close>${UI.icon('x')}</button></div>
      <form id="req-form" class="mt" novalidate>
        <div class="field"><label for="req-type">Card type</label>
          <select class="input" id="req-type">
            <option value="Virtual">Virtual (instant)</option>
            <option value="Physical">Physical (delivered in 5 working days)</option>
          </select></div>
        <div class="field"><label for="req-net">Network</label>
          <select class="input" id="req-net"><option>Visa</option><option>Mastercard</option></select></div>
        <button class="btn btn-primary btn-block" type="submit">Request card</button>
      </form>`, (el) => {
      el.querySelector('[data-close]').onclick = UI.closeModal;
      el.querySelector('#req-form').onsubmit = (e) => {
        e.preventDefault();
        const type = el.querySelector('#req-type').value;
        const network = el.querySelector('#req-net').value;
        const list = cards();
        list.push({
          id: MockAPI.newTxId('C'),
          type,
          network,
          last4: String(1000 + Math.floor(Math.random() * 8999)),
          holder: State.user().name.toUpperCase(),
          expiry: '12/29',
          frozen: false,
          onlineLimit: 25000
        });
        saveCards(list);
        UI.closeModal();
        UI.toast(type + ' ' + network + ' card requested.', 'success');
        draw();
      };
    });
  }

  draw();
});