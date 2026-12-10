// Dashboard: balance card, quick actions, stats, promos, reminders, recent transactions.
function appShell(app, active, content) {
  const user = State.user();
  app.innerHTML = `
    <header class="topbar">
      <a class="brand" href="#/dashboard"><span class="brand-mark">V</span>VAULT PAY</a>
      <div class="topbar-actions">
        <button class="icon-btn relative" aria-label="Notifications" id="notif-btn">${UI.icon('bell')}<span class="dot"></span></button>
        <button class="icon-btn" aria-label="Help" id="help-btn">${UI.icon('help')}</button>
        <a class="icon-btn" href="#/profile" aria-label="Settings">${UI.icon('settings')}</a>
      </div>
    </header>
    <main class="screen">${content}</main>
    <nav class="bottomnav" aria-label="Main">
      <a href="#/dashboard" data-nav="dashboard">${UI.icon('home')}Home</a>
      <a href="#/transfer" data-nav="transfer">${UI.icon('send')}Send</a>
      <a href="#/wallet" data-nav="wallet">${UI.icon('wallet')}Wallet</a>
      <a href="#/bills" data-nav="bills">${UI.icon('bill')}Bills</a>
      <a href="#/profile" data-nav="profile">${UI.icon('user')}Profile</a>
    </nav>`;
  app.querySelector('#notif-btn').onclick = () => UI.openModal(`
    <div class="row-between"><h3>Notifications</h3><button class="icon-btn" data-close>${UI.icon('x')}</button></div>
    <div class="list mt">
      <div class="list-item"><div class="avatar">${UI.icon('gift')}</div><div class="tx-main"><div class="tx-title">2x cashback on bills</div><div class="muted small">Valid this weekend</div></div></div>
      <div class="list-item"><div class="avatar">${UI.icon('clock')}</div><div class="tx-main"><div class="tx-title">PTCL bill due in 3 days</div><div class="muted small">Pay now to avoid late fee</div></div></div>
    </div>`, (el) => el.querySelector('[data-close]').onclick = UI.closeModal);
  app.querySelector('#help-btn').onclick = () => UI.toast('Support: 0800-VAULT (Mon-Sat, 9am-9pm)');
  return app;
}

Router.register('dashboard', (app) => {
  const user = State.user();
  const hidden = State.hidden();
  const tx = State.transactions();
  const monthIn = tx.filter(t => t.direction === 'in').reduce((s, t) => s + t.amount, 0);
  const monthOut = tx.filter(t => t.direction === 'out').reduce((s, t) => s + t.amount, 0);
  const bars = [42, 65, 38, 80, 55, 70, 48];
  const labels = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];

  const quick = [
    ['send', 'Send Money', 'transfer'], ['qr', 'Request', 'wallet'],
    ['plus', 'Add Money', 'wallet?tab=add'], ['bank', 'Bank Transfer', 'transfer?mode=bank'],
    ['phone', 'Mobile Top-up', 'recharge'], ['bill', 'Pay Bills', 'bills'],
    ['scan', 'QR Pay', 'transfer?mode=qr'], ['zap', 'Scan & Pay', 'transfer?mode=qr']
  ];

  appShell(app, 'dashboard', `
    <section class="greet" style="margin-bottom:16px">
      <div class="avatar">${Fmt.initials(user.name)}</div>
      <div><p class="muted small">${Fmt.greeting()}</p><h1>${UI.esc(user.name)}</h1></div>
    </section>

    <section class="balance-card" aria-label="Wallet balance">
      <div class="row-between">
        <span class="label">Available balance</span>
        <button class="chip" id="toggle-bal" aria-label="Hide or show balance">${UI.icon(hidden ? 'eye' : 'eyeOff')}</button>
      </div>
      <div class="balance-amount mono" id="bal">${hidden ? '₨ ••••••' : Fmt.pkr(State.balance())}</div>
      <div class="balance-meta">
        <button class="chip" id="copy-acc">${UI.icon('copy')} A/C ${UI.esc(user.accountNo)}</button>
        <span>Wallet ID ${UI.esc(user.walletId)}</span>
      </div>
      <div class="balance-actions">
        <a class="btn" href="#/wallet?tab=add">${UI.icon('plus')} Add money</a>
        <a class="btn" href="#/wallet?tab=withdraw">${UI.icon('down')} Withdraw</a>
      </div>
    </section>

    <section class="quick-grid mt" aria-label="Quick actions">
      ${quick.map(([ic, label, href]) => `
        <a class="quick" href="#/${href}"><span class="qi">${UI.icon(ic)}</span>${label}</a>`).join('')}
    </section>

    <section class="grid grid-2 mt">
      <div class="card">
        <div class="card-title"><h3>Income vs expense</h3><span class="pill">This week</span></div>
        <div class="stat-row">
          <div class="stat"><div class="k">Money in</div><div class="v amount-in mono">${Fmt.pkr(monthIn)}</div></div>
          <div class="stat"><div class="k">Money out</div><div class="v mono">${Fmt.pkr(monthOut)}</div></div>
        </div>
        <div class="bar-chart" aria-label="Weekly spending chart">
          ${bars.map((h, i) => `<div class="col"><div class="bar" style="height:${h}%"></div><span class="lbl">${labels[i]}</span></div>`).join('')}
        </div>
      </div>

      <div class="card">
        <div class="card-title"><h3>Upcoming bills</h3><a class="link small" href="#/bills">View all</a></div>
        <div class="list">
          <div class="list-item"><div class="avatar">${UI.icon('bill')}</div><div class="tx-main"><div class="tx-title">K-Electric</div><div class="muted small">Due in 4 days</div></div><span class="pill warning">Unpaid</span></div>
          <div class="list-item"><div class="avatar">${UI.icon('globe')}</div><div class="tx-main"><div class="tx-title">PTCL Broadband</div><div class="muted small">Due in 9 days</div></div><span class="pill">Scheduled</span></div>
        </div>
      </div>
    </section>

    <section class="mt">
      <div class="promo">
        <div><h4>2x cashback on utility bills</h4><p class="small">Pay any bill this weekend and earn double rewards.</p></div>
        <a class="btn btn-primary btn-sm" href="#/bills">Pay now</a>
      </div>
    </section>

    <section class="card mt">
      <div class="card-title"><h3>Favorite contacts</h3></div>
      <div class="scroll-x">
        ${State.beneficiaries().map(b => `
          <a class="stat" href="#/transfer?to=${encodeURIComponent(b.handle)}" style="text-decoration:none;color:inherit;display:flex;gap:10px;align-items:center">
            <span class="avatar">${Fmt.initials(b.name)}</span>
            <span><strong>${UI.esc(b.name)}</strong><br><span class="small muted">${UI.esc(b.handle)}</span></span>
          </a>`).join('')}
      </div>
    </section>

    <section class="card mt">
      <div class="card-title"><h3>Recent transactions</h3><a class="link small" href="#/wallet">See all</a></div>
      <div class="list">${tx.slice(0, 5).map(t => UI.txRow(t)).join('') || emptyState('receipt', 'No transactions yet', 'Your activity will appear here.')}</div>
    </section>
  `);

  app.querySelector('#toggle-bal').onclick = () => {
    State.toggleHidden();
    Router.render();
  };
  app.querySelector('#copy-acc').onclick = async () => {
    try { await navigator.clipboard.writeText(user.accountNo); UI.toast('Account number copied.', 'success'); }
    catch (e) { UI.toast('Copy not available in this browser.', 'error'); }
  };
});

function emptyState(icon, title, text) {
  return `<div class="empty"><div class="ei">${UI.icon(icon)}</div><strong style="color:var(--text)">${title}</strong><p class="small">${text}</p></div>`;
}