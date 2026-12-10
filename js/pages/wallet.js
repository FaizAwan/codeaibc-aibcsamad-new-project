// Wallet: add money, withdraw, and transaction history with a tab switch.
// Deposits and withdrawals go through WalletService (ledger + limits + fees).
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
            ${MockAPI.BANKS.map(b => `<option value="${b.name}">${b.name} linked account</option>`).join('')}
            <option value="Debit card">Debit card</option>
            <option value="Authorized agent">Authorized agent</option>
          </select></div>
        <div class="field"><label for="add-amt">Amount (PKR)</label>
          <input class="input mono" id="add-amt" type="number" min="10" step="1" placeholder="0" /></div>
        <div class="error-text" id="add-err"></div>
        <p class="small muted">Deposits are instant. No fee for bank transfers. Sandbox only.</p>
        <button class="btn btn-primary btn-block mt" type="submit">Add money</button>
      </form>`;
  }

  function bindAdd() {
    app.querySelector('#add-form').onsubmit = async (e) => {
      e.preventDefault();
      const amt = Number(app.querySelector('#add-amt').value);
      const err = app.querySelector('#add-err');
      const src = app.querySelector('#add-source');
      try {
        await MockAPI.processPayment({ balance: 0, total: 0 });
        WalletService.deposit({ amountPKR: amt, source: src.value, idempotencyKey: 'dep-' + MockAPI.newTxId() });
        Notifications.push('money-received', 'Money added', `${Fmt.pkr(amt)} added to your wallet.`);
        UI.toast(Fmt.pkr(amt) + ' added to your wallet.', 'success');
        location.hash = '#/wallet?tab=history';
      } catch (ex) {
        err.textContent = ex.message;
      }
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
          <div class="row"><span>Withdrawal fee (1%, min ₨15)</span><span id="wd-fee">₨ 0</span></div>
          <div class="row total"><span>Total debited</span><span id="wd-net">₨ 0</span></div>
        </div>
        <button class="btn btn-primary btn-block mt" type="submit">Withdraw</button>
      </form>`;
  }

  function bindWithdraw() {
    const amt = app.querySelector('#wd-amt');
    amt.oninput = () => {
      const v = Number(amt.value) || 0;
      const fee = v ? Money.toPKR(Money.withdrawFeePaisa(Money.toPaisa(v))) : 0;
      app.querySelector('#wd-fee').textContent = Fmt.pkr(fee);
      app.querySelector('#wd-net').textContent = Fmt.pkr(v ? v + fee : 0);
    };
    app.querySelector('#wd-form').onsubmit = async (e) => {
      e.preventDefault();
      const v = Number(amt.value);
      const err = app.querySelector('#wd-err');
      if (!v || v < 100) { err.textContent = 'Minimum withdrawal is ₨ 100.'; return; }
      try {
        await MockAPI.processPayment({ balance: State.balance(), total: v });
        WalletService.pay({
          amountPKR: v,
          kind: 'withdraw',
          title: 'Withdraw to bank',
          status: 'Pending',
          counterAccount: 'system:bank-settlement',
          idempotencyKey: 'wd-' + MockAPI.newTxId()
        });
        UI.toast('Withdrawal request submitted.', 'success');
        location.hash = '#/wallet?tab=history';
      } catch (ex) {
        err.textContent = ex.message;
      }
    };
  }

  draw();
});