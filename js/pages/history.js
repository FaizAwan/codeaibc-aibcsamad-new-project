// Full transaction history: search, filter by type and direction,
// grouped by day, with a detail sheet for each transaction.
Router.register('history', (app) => {
  const TYPE_LABELS = {
    send: 'Sent', receive: 'Received', bill: 'Bill', recharge: 'Recharge',
    add: 'Deposit', withdraw: 'Withdrawal', request: 'Request'
  };
  let search = '';
  let typeFilter = 'all';
  let dirFilter = 'all';

  function matches(t) {
    if (typeFilter !== 'all' && t.type !== typeFilter) return false;
    if (dirFilter !== 'all' && t.direction !== dirFilter) return false;
    if (search) {
      const hay = (t.title + ' ' + t.id + ' ' + (t.status || '')).toLowerCase();
      if (!hay.includes(search.toLowerCase())) return false;
    }
    return true;
  }

  // Group rows by calendar day, newest first.
  function groupByDay(rows) {
    const groups = new Map();
    rows.forEach(t => {
      const key = new Date(t.date).toDateString();
      if (!groups.has(key)) groups.set(key, { label: Fmt.date(t.date), items: [] });
      groups.get(key).items.push(t);
    });
    return [...groups.values()];
  }

  function totals(rows) {
    const inn = rows.filter(t => t.direction === 'in').reduce((s, t) => s + t.amount, 0);
    const out = rows.filter(t => t.direction === 'out').reduce((s, t) => s + t.amount, 0);
    return { inn, out };
  }

  function detailSheet(t) {
    UI.openModal(`
      <div class="row-between"><h3>Transaction details</h3><button class="icon-btn" data-close>${UI.icon('x')}</button></div>
      <div class="summary mt">
        <div class="row"><span class="muted">Reference</span><span class="mono">${UI.esc(t.id)}</span></div>
        <div class="row"><span class="muted">Type</span><span>${UI.esc(TYPE_LABELS[t.type] || t.type)}</span></div>
        <div class="row"><span class="muted">Description</span><span>${UI.esc(t.title)}</span></div>
        <div class="row"><span class="muted">Date</span><span>${Fmt.dateTime(t.date)}</span></div>
        <div class="row"><span class="muted">Status</span>
          <span class="pill ${t.status === 'Completed' ? 'success' : t.status === 'Failed' ? 'error' : 'warning'}">${UI.esc(t.status)}</span></div>
        <div class="row total"><span>Amount</span>
          <span class="mono ${t.direction === 'in' ? 'amount-in' : ''}">${t.direction === 'in' ? '+' : '-'} ${Fmt.pkr(t.amount)}</span></div>
      </div>
      <div class="grid grid-2 mt" style="gap:10px">
        <button class="btn btn-ghost" id="copy-ref">Copy reference</button>
        <a class="btn btn-primary" href="#/transfer">Send again</a>
      </div>`, (el) => {
      el.querySelector('[data-close]').onclick = UI.closeModal;
      el.querySelector('#copy-ref').onclick = async () => {
        try { await navigator.clipboard.writeText(t.id); UI.toast('Reference copied.', 'success'); }
        catch (e) { UI.toast('Copy not available in this browser.', 'error'); }
      };
    });
  }

  function draw() {
    const all = State.transactions();
    const rows = all.filter(matches);
    const { inn, out } = totals(rows);
    const groups = groupByDay(rows);

    app.innerHTML = `
      <header class="topbar">
        <div class="row-between" style="width:100%">
          <a class="icon-btn" href="#/wallet" aria-label="Back">${UI.icon('arrowLeft')}</a>
          <strong>Transaction history</strong>
          <span style="width:40px"></span>
        </div>
      </header>
      <main class="screen">
        <div class="page-head"><h1>All transactions</h1><p>${rows.length} of ${all.length} shown</p></div>

        <div class="grid grid-3">
          <div class="stat"><div class="k">Money in</div><div class="v amount-in mono">${Fmt.pkr(inn)}</div></div>
          <div class="stat"><div class="k">Money out</div><div class="v mono">${Fmt.pkr(out)}</div></div>
          <div class="stat"><div class="k">Pending</div><div class="v">${all.filter(t => t.status === 'Pending').length}</div></div>
        </div>

        <div class="card mt">
          <div class="field">
            <label for="h-search">Search</label>
            <input class="input" id="h-search" placeholder="Name, reference or status" value="${UI.esc(search)}" />
          </div>
          <div class="seg" role="tablist" aria-label="Filter by type">
            ${['all', 'send', 'receive', 'bill', 'recharge', 'add', 'withdraw'].map(k =>
              `<button class="${k === typeFilter ? 'active' : ''}" data-type="${k}">${k === 'all' ? 'All' : TYPE_LABELS[k]}</button>`).join('')}
          </div>
          <div class="seg" role="tablist" aria-label="Filter by direction">
            ${[['all', 'Any'], ['in', 'Money in'], ['out', 'Money out']].map(([k, l]) =>
              `<button class="${k === dirFilter ? 'active' : ''}" data-dir="${k}">${l}</button>`).join('')}
          </div>
        </div>

        <section class="mt">
          ${groups.length ? groups.map(g => `
            <div class="card mt">
              <div class="card-title"><h3>${g.label}</h3><span class="pill">${g.items.length}</span></div>
              <div class="list">
                ${g.items.map(t => `
                  <button class="list-item" data-id="${UI.esc(t.id)}" style="background:none;border:0;width:100%;text-align:left;cursor:pointer;color:inherit">
                    <div class="avatar">${UI.txIcon(t)}</div>
                    <div class="tx-main">
                      <div class="tx-title">${UI.esc(t.title)}</div>
                      <div class="muted small">${TYPE_LABELS[t.type] || UI.esc(t.type)} · ${UI.esc(t.status)}</div>
                    </div>
                    <div class="${t.direction === 'in' ? 'amount-in' : 'amount-out'} mono">${t.direction === 'in' ? '+' : '-'} ${Fmt.pkr(t.amount)}</div>
                  </button>`).join('')}
              </div>
            </div>`).join('')
          : `<div class="card empty"><div class="ei">${UI.icon('receipt')}</div><p>No transactions match these filters.</p></div>`}
        </section>
      </main>
      ${UI.bottomNav('wallet')}`;

    const input = app.querySelector('#h-search');
    input.oninput = (e) => {
      search = e.target.value.trim();
      const caret = e.target.selectionStart;
      draw();
      const again = app.querySelector('#h-search');
      again.focus();
      again.setSelectionRange(caret, caret);
    };
    app.querySelectorAll('[data-type]').forEach(b => b.onclick = () => { typeFilter = b.dataset.type; draw(); });
    app.querySelectorAll('[data-dir]').forEach(b => b.onclick = () => { dirFilter = b.dataset.dir; draw(); });
    app.querySelectorAll('[data-id]').forEach(b => b.onclick = () => {
      const t = all.find(x => x.id === b.dataset.id);
      if (t) detailSheet(t);
    });
  }

  draw();
});