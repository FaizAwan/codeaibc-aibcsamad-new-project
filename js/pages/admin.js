// Admin dashboard (sandbox). Shows platform metrics computed from the
// ledger and transaction list. Gated by an admin flag in the profile.
Router.register('admin', (app) => {
  const user = State.user();
  if (!user.isAdmin) {
    app.innerHTML = `
      <div class="auth-wrap"><div class="auth-card" style="text-align:center">
        <h2>Admin access required</h2>
        <p class="sub">This area is restricted to administrators.</p>
        <a class="btn btn-primary btn-block" href="#/dashboard">Back to dashboard</a>
      </div></div>`;
    return;
  }

  const tx = State.transactions();
  const volume = tx.reduce((s, t) => s + Money.toPaisa(t.amount), 0);
  const failed = tx.filter(t => t.status === 'Failed').length;
  const pending = tx.filter(t => t.status === 'Pending').length;
  const success = tx.filter(t => t.status === 'Completed').length;
  const fees = Money.toPKR(Ledger.balanceOf('system:fee-revenue'));
  const ledgerOk = Ledger.entries().reduce((s, e) => s + (e.direction === 'debit' ? 1 : -1) * e.amount, 0) === 0;

  app.innerHTML = `
    <header class="topbar">
      <div class="row-between" style="width:100%">
        <a class="icon-btn" href="#/dashboard" aria-label="Back">${UI.icon('arrowLeft')}</a>
        <strong>Admin</strong><span style="width:40px"></span>
      </div>
    </header>
    <main class="screen">
      <div class="page-head"><h1>Admin dashboard</h1><p>Sandbox metrics. No real funds are moved.</p></div>
      <div class="grid grid-3">
        <div class="card"><div class="muted small">Total volume</div><div class="balance-amount mono" style="color:var(--text);font-size:1.5rem">${Fmt.pkr(Money.toPKR(volume))}</div></div>
        <div class="card"><div class="muted small">Fee revenue</div><div class="balance-amount mono" style="color:var(--text);font-size:1.5rem">${Fmt.pkr(fees)}</div></div>
        <div class="card"><div class="muted small">Ledger integrity</div><div class="mt"><span class="pill ${ledgerOk ? 'success' : 'error'}">${ledgerOk ? 'Balanced' : 'Mismatch'}</span></div></div>
      </div>
      <div class="grid grid-3 mt">
        <div class="stat"><div class="k">Successful</div><div class="v">${success}</div></div>
        <div class="stat"><div class="k">Pending</div><div class="v">${pending}</div></div>
        <div class="stat"><div class="k">Failed</div><div class="v">${failed}</div></div>
      </div>
      <section class="card mt">
        <div class="card-title"><h3>Latest transactions</h3></div>
        <div class="table-wrap"><table class="table">
          <thead><tr><th>ID</th><th>Type</th><th>Status</th><th>Amount</th></tr></thead>
          <tbody>${tx.slice(0, 10).map(t => `
            <tr><td class="mono">${UI.esc(t.id)}</td><td>${UI.esc(t.type)}</td>
            <td><span class="pill ${t.status === 'Completed' ? 'success' : 'warning'}">${UI.esc(t.status)}</span></td>
            <td class="mono">${Fmt.pkr(t.amount)}</td></tr>`).join('')}</tbody>
        </table></div>
      </section>
    </main>`;
});