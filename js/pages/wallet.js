// Wallet: add money, withdraw, and transaction history with a tab switch.
Router.register('wallet', (app) => {
  const params = new URLSearchParams((location.hash.split('?')[1]) || '');
  let tab = ['add', 'withdraw', 'history'].includes(params.get('tab')) ? params.get('tab') : 'history';

  function draw() {
    const tx = State.transactions();
    const body = tab === 'add' ? addView() : tab === 'withdraw' ? withdrawView() : historyView(tx);
    app.innerHTML = `
      <header class="topbar">
        <div class="row-between" style="width:100%">
          <a class="icon-btn" href="#/dashboard" aria-label="Back">${UI.icon('arrowLeft')}</a>
          <strong>Wallet</strong><span style="width:40px"></span>
        </div>
      </header>
      <main class="screen">
        <div class="page-head">
          <h1>Your wallet</h1>
          <p>Balance ${State.hidden() ? '••••••' : Fmt.pkr(State.balance())}</p>
        </div>
        <div class="seg" role="tablist">
          <button class="${tab === 'history' ? 'active' : ''}" data-tab="history">History</button>
          <button class="${tab === 'add' ? 'active' : ''}" data-tab="add">Add money</button>
          <button class="${tab === 'withdraw' ? 'active' : ''}" data-tab="withdraw">Withdraw</button>
        </div>
        <div id="wallet-body" class="card">${body}</div>
      </main>
      <nav class="bottomnav" aria-label="Main">
        <a href="#/dashboard" data-nav="dashboard">${UI.icon('home')}Home</a>
        <a href="#/transfer" data-nav="transfer">${UI.icon('send')}Send</a>
        <a href="#/wallet" data-nav="wallet" class="active">${UI.icon('wallet')}Wallet</a>
        <a href="#/bills" data-nav="bills">${UI.icon('bill')}Bills</a>
        <a href="#/profile" data-nav="profile">${UI.icon('user')}Profile</a>
      </nav>`;

    app.querySelectorAll('[data-tab]').forEach(b => b.onclick = () => {
      tab = b.dataset.tab;
      location.hash = '#/wallet?tab=' + tab;
    });

    if (tab === 'add') bindAdd();
    if (tab === 'withdraw') bindWithdraw();
  }

  function historyView(tx) {
    if (!tx.length) return `<div class="empty"><div class="ei">${UI.icon('receipt')}</div><strong style="color:var(--text)">No transactions yet</strong><p class="small">Your activity will appear here.</p></div>`;
    return `<div class="list">${tx.map(t => UI.txRow(t)).join('')}</div>`;
  }

  function addView() {
    return `
      <form id="add-form" novalidate>
        <h3 style="margin-bottom:12px">Add money to wallet</h3>
        <div class="field"><label for="add-source">Source</label>
          <select class="input" id="add-source">
            ${MockAPI.BANKS.map(b => `<option value="${b.id}">${b.name} linked account</option>`).join('')}
            <option value="card">Debit card</option>
            <option value="agent">Authorized agent</option>
          </select></div>
        <div class="field"><label for="add-amt">Amount (PKR)</label>
          <input class="input mono" id="add-amt" type="number" min="10" step="1" placeholder="0" /></div>
        <div class="error-text" id="add-err"></div>
        <p class="small muted">Deposits are instant. No fee for bank transfers.</p>
        <button class="btn btn-primary btn-block mt" type="submit">Add money</button>
      </form>`;
  }

  function bindAdd() {
    app.querySelector('#add-form').onsubmit = async (e) => {
      e.preventDefault();
      const amt = Number(app.querySelector('#add-amt').value);
      const err = app.querySelector('#add-err');
      if (!amt || amt < 10) { err.textContent = 'Minimum deposit is ₨ 10.'; return; }
      if (amt > 500000) { err.textContent = 'Maximum single deposit is ₨ 500,000.'; return; }
      const src = app.querySelector('#add-source');
      const label = src.options[src.selectedIndex].text;
      await MockAPI.processPayment({ balance: 0, total: 0 });
      State.setBalance(State.balance() + amt);
      State.addTransaction({ type: 'add', title: 'Added from ' + label, amount: amt, direction: 'in' });
      UI.toast(Fmt.pkr(amt) + ' added to your wallet.', 'success');
      location.hash = '#/wallet?tab=history';
    };
  }

  function withdrawView() {
    return `
      <form id="wd-form" novalidate>
        <h3 style="margin-bottom:12px">Withdraw to bank</h3>
        <div class="field"><label for="wd-bank">Destination</label>
          <select class="input" id="wd-bank">
            ${MockAPI.BANKS.map(b => `<option value="${b.id}">${b.name}</option>`).join('')}
          </select></div>
        <div class="field"><label for="wd-amt">Amount (PKR)</label>
          <input class="input mono" id="wd-amt" type="number" min="100" step="1" placeholder="0" /></div>
        <div class="error-text" id="wd-err"></div>
        <div class="summary">
          <div class="row"><span>Withdrawal fee</span><span id="wd-fee">₨ 0</span></div>
          <div class="row total"><span>You receive</span><span id="wd-net">₨ 0</span></div>
        </div>
        <button class="btn btn-primary btn-block mt" type="submit">Withdraw</button>
      </form>`;
  }

  function bindWithdraw() {
    const amt = app.querySelector('#wd-amt');
    const feeOf = v => Math.max(15, Math.round(v * 0.01));
    amt.oninput = () => {
      const v = Number(amt.value) || 0;
      app.querySelector('#wd-fee').textContent = Fmt.pkr(v ? feeOf(v) : 0);
      app.querySelector('#wd-net').textContent = Fmt.pkr(v ? v - feeOf(v) : 0);
    };
    app.querySelector('#wd-form').onsubmit = async (e) => {
      e.preventDefault();
      const v = Number(amt.value);
      const err = app.querySelector('#wd-err');
      const fee = feeOf(v);
      if (!v || v < 100) { err.textContent = 'Minimum withdrawal is ₨ 100.'; return; }
      if (v + fee > State.balance()) { err.textContent = 'Insufficient balance for amount plus fee.'; return; }
      await MockAPI.processPayment({ balance: State.balance(), total: v + fee });
      State.setBalance(State.balance() - (v + fee));
      State.addTransaction({ type: 'withdraw', title: 'Withdraw to bank', amount: v, direction: 'out', status: 'Pending' });
      UI.toast('Withdrawal request submitted.', 'success');
      location.hash = '#/wallet?tab=history';
    };
  }

  draw();
});