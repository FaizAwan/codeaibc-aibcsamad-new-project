// Linked accounts: connect bank accounts and debit cards, choose a primary
// account for top-ups and withdrawals, and unlink accounts. Stored locally.
Router.register('linked-accounts', (app) => {
  const DEFAULT_LINKED = [
    { id: 'la1', kind: 'bank', name: 'HBL', mask: '4421', holder: 'Ayesha Khan', primary: true },
    { id: 'la2', kind: 'bank', name: 'UBL', mask: '7310', holder: 'Ayesha Khan', primary: false }
  ];

  function accounts() {
    return Storage.get('linkedAccounts', DEFAULT_LINKED);
  }
  function saveAccounts(list) {
    Storage.set('linkedAccounts', list);
  }

  function draw() {
    const list = accounts();
    app.innerHTML = `
      <header class="topbar">
        <div class="row-between" style="width:100%">
          <a class="icon-btn" href="#/wallet" aria-label="Back">${UI.icon('arrowLeft')}</a>
          <strong>Linked accounts</strong>
          <button class="btn btn-primary btn-sm" id="link-new">${UI.icon('plus')} Link</button>
        </div>
      </header>
      <main class="screen">
        <div class="page-head"><h1>Linked accounts</h1><p>Money moves in and out of your primary account by default.</p></div>

        <section class="card">
          ${list.length ? `<div class="list">${list.map(a => `
            <div class="list-item">
              <div class="avatar">${UI.icon(a.kind === 'card' ? 'wallet' : 'bank')}</div>
              <div class="tx-main">
                <div class="tx-title">${UI.esc(a.name)} •••• ${UI.esc(a.mask)}</div>
                <div class="muted small">${UI.esc(a.holder)} · ${a.kind === 'card' ? 'Debit card' : 'Bank account'}</div>
              </div>
              ${a.primary
                ? '<span class="pill success">Primary</span>'
                : `<button class="btn btn-ghost btn-sm" data-primary="${a.id}">Make primary</button>`}
              <button class="icon-btn" data-unlink="${a.id}" aria-label="Unlink ${UI.esc(a.name)}">${UI.icon('x')}</button>
            </div>`).join('')}</div>`
          : `<div class="empty"><div class="ei">${UI.icon('bank')}</div><p>No linked accounts yet.</p></div>`}
        </section>

        <section class="card mt">
          <div class="card-title"><h3>Why link an account?</h3></div>
          <div class="list">
            <div class="list-item"><div class="avatar">${UI.icon('down')}</div>
              <div class="tx-main"><div class="tx-title">Add money in seconds</div><div class="muted small">Top up from your primary bank.</div></div></div>
            <div class="list-item"><div class="avatar">${UI.icon('bank')}</div>
              <div class="tx-main"><div class="tx-title">Withdraw anytime</div><div class="muted small">Withdrawals settle to the primary account.</div></div></div>
            <div class="list-item"><div class="avatar">${UI.icon('shield')}</div>
              <div class="tx-main"><div class="tx-title">Verified links only</div><div class="muted small">Accounts are checked with a small test debit.</div></div></div>
          </div>
        </section>
      </main>
      ${UI.bottomNav('wallet')}`;

    app.querySelector('#link-new').onclick = linkModal;

    app.querySelectorAll('[data-primary]').forEach(b => b.onclick = () => {
      const all = accounts().map(a => ({ ...a, primary: a.id === b.dataset.primary }));
      saveAccounts(all);
      UI.toast('Primary account updated.', 'success');
      draw();
    });

    app.querySelectorAll('[data-unlink]').forEach(b => b.onclick = () => {
      const target = accounts().find(a => a.id === b.dataset.unlink);
      if (!target) return;
      if (target.primary) {
        UI.toast('Choose another primary account before unlinking this one.', 'error');
        return;
      }
      saveAccounts(accounts().filter(a => a.id !== target.id));
      Notifications.push('security', 'Account unlinked', `${target.name} •••• ${target.mask} was removed.`);
      UI.toast('Account unlinked.');
      draw();
    });
  }

  function linkModal() {
    UI.openModal(`
      <div class="row-between"><h3>Link an account</h3><button class="icon-btn" data-close>${UI.icon('x')}</button></div>
      <form id="link-form" class="mt" novalidate>
        <div class="seg" role="tablist">
          <button type="button" class="active" data-kind="bank">Bank account</button>
          <button type="button" data-kind="card">Debit card</button>
        </div>
        <div class="field"><label for="la-bank">Institution</label>
          <select class="input" id="la-bank">${MockAPI.BANKS.map(b => `<option value="${UI.esc(b.name)}">${UI.esc(b.name)}</option>`).join('')}</select></div>
        <div class="field"><label for="la-num">Account / card number</label>
          <input class="input mono" id="la-num" inputmode="numeric" placeholder="Last 4 digits will be shown" maxlength="20" /></div>
        <div class="error-text" id="la-err"></div>
        <button class="btn btn-primary btn-block" type="submit">Verify & link</button>
      </form>`, (el) => {
      let kind = 'bank';
      el.querySelector('[data-close]').onclick = UI.closeModal;
      el.querySelectorAll('[data-kind]').forEach(b => b.onclick = () => {
        kind = b.dataset.kind;
        el.querySelectorAll('[data-kind]').forEach(x => x.classList.toggle('active', x === b));
      });
      el.querySelector('#link-form').onsubmit = (e) => {
        e.preventDefault();
        const num = el.querySelector('#la-num').value.replace(/\D/g, '');
        const err = el.querySelector('#la-err');
        if (num.length < 8) { err.textContent = 'Enter at least 8 digits.'; return; }
        const bankName = el.querySelector('#la-bank').value;
        const list = accounts();
        list.push({
          id: MockAPI.newTxId('LA'),
          kind,
          name: bankName,
          mask: num.slice(-4),
          holder: State.user().name,
          primary: list.length === 0
        });
        saveAccounts(list);
        UI.closeModal();
        Notifications.push('security', 'New account linked', `${bankName} •••• ${num.slice(-4)} was linked.`);
        UI.toast('Account linked successfully.', 'success');
        draw();
      };
    });
  }

  draw();
});