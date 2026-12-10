// Bill payments: pick a category and provider, fetch the bill, confirm and pay.
Router.register('bills', (app) => {
  const categories = [
    ['electricity', 'Electricity', 'bolt'],
    ['gas', 'Gas', 'chart'],
    ['water', 'Water', 'globe'],
    ['internet', 'Internet', 'globe'],
    ['education', 'Education', 'star'],
    ['government', 'Government', 'shield']
  ];
  let category = 'electricity';
  let provider = null;
  let consumerNo = '';
  let bill = null;

  function draw() {
    const providers = MockAPI.BILLERS[category] || [];
    if (!providers.includes(provider)) provider = providers[0];
    app.innerHTML = `
      <header class="topbar">
        <div class="row-between" style="width:100%">
          <a class="icon-btn" href="#/dashboard" aria-label="Back">${UI.icon('arrowLeft')}</a>
          <strong>Pay bills</strong><span style="width:40px"></span>
        </div>
      </header>
      <main class="screen">
        <div class="page-head"><h1>Pay bills</h1><p>Utilities, education and government payments.</p></div>
        <div class="seg" role="tablist" aria-label="Bill category">
          ${categories.map(([id, label]) => `<button class="${id === category ? 'active' : ''}" data-cat="${id}">${label}</button>`).join('')}
        </div>
        <div class="card">
          <h3 style="margin-bottom:12px">Select provider</h3>
          <div class="provider-grid">
            ${providers.map(p => `<button class="provider ${p === provider ? 'selected' : ''}" data-prov="${UI.esc(p)}">${UI.esc(p)}</button>`).join('')}
          </div>
          <form id="bill-form" class="mt" novalidate>
            <div class="field"><label for="consumer">Consumer / reference number</label>
              <input class="input" id="consumer" value="${UI.esc(consumerNo)}" inputmode="numeric" placeholder="e.g. 1234567890" /></div>
            <div class="error-text" id="bill-err"></div>
            <button class="btn btn-primary btn-block" type="submit">Fetch bill</button>
          </form>
        </div>
        <div id="bill-result" class="mt">${billCard()}</div>
        ${savedBillsCard()}
      </main>
      <nav class="bottomnav" aria-label="Main">
        <a href="#/dashboard" data-nav="dashboard">${UI.icon('home')}Home</a>
        <a href="#/transfer" data-nav="transfer">${UI.icon('send')}Send</a>
        <a href="#/wallet" data-nav="wallet">${UI.icon('wallet')}Wallet</a>
        <a href="#/bills" data-nav="bills" class="active">${UI.icon('bill')}Bills</a>
        <a href="#/profile" data-nav="profile">${UI.icon('user')}Profile</a>
      </nav>`;

    app.querySelectorAll('[data-cat]').forEach(b => b.onclick = () => {
      category = b.dataset.cat; provider = null; bill = null; draw();
    });
    app.querySelectorAll('[data-prov]').forEach(b => b.onclick = () => {
      provider = b.dataset.prov; bill = null; draw();
    });
    app.querySelector('#bill-form').onsubmit = async (e) => {
      e.preventDefault();
      const input = app.querySelector('#consumer').value.trim();
      const err = app.querySelector('#bill-err');
      consumerNo = input;
      if (input.length < 6) { err.textContent = 'Enter a valid consumer number.'; return; }
      const btn = app.querySelector('#bill-form button');
      btn.disabled = true; btn.textContent = 'Fetching...';
      try {
        bill = await MockAPI.fetchBill(provider, input);
        draw();
      } catch (ex) {
        err.textContent = ex.message;
        btn.disabled = false; btn.textContent = 'Fetch bill';
      }
    };
    app.querySelectorAll('[data-pay]').forEach(b => b.onclick = payBill);
    app.querySelectorAll('[data-saved]').forEach(b => b.onclick = () => {
      const s = State.bills().find(x => x.consumerNo === b.dataset.saved);
      if (!s) return;
      category = s.category; provider = s.provider; consumerNo = s.consumerNo; draw();
    });
  }

  function billCard() {
    if (!bill) return `<div class="empty card"><div class="ei">${UI.icon('receipt')}</div><p>Fetch a bill to see the amount due.</p></div>`;
    return `
      <div class="card">
        <div class="row-between"><h3>${UI.esc(bill.biller)}</h3><span class="pill warning">${UI.esc(bill.status)}</span></div>
        <div class="summary mt">
          <div class="row"><span class="muted">Consumer</span><span class="mono">${UI.esc(bill.consumerNo)}</span></div>
          <div class="row"><span class="muted">Name</span><span>${UI.esc(bill.name)}</span></div>
          <div class="row"><span class="muted">Due date</span><span>${bill.dueDate}</span></div>
          <div class="row total"><span>Amount due</span><span class="mono">${Fmt.pkr(bill.amount)}</span></div>
        </div>
        <div class="grid grid-2 mt" style="gap:10px">
          <button class="btn btn-ghost" id="save-bill">Save biller</button>
          <button class="btn btn-primary" data-pay="1">Pay ${Fmt.pkr(bill.amount)}</button>
        </div>
      </div>`;
  }

  function savedBillsCard() {
    const saved = State.bills();
    if (!saved.length) return '';
    return `
      <section class="card mt">
        <div class="card-title"><h3>Saved billers</h3></div>
        <div class="list">
          ${saved.map(s => `
            <button class="list-item" data-saved="${UI.esc(s.consumerNo)}" style="background:none;border:0;width:100%;text-align:left;cursor:pointer;color:inherit">
              <div class="avatar">${UI.icon('bill')}</div>
              <div class="tx-main"><div class="tx-title">${UI.esc(s.provider)}</div><div class="muted small mono">${UI.esc(s.consumerNo)}</div></div>
            </button>`).join('')}
        </div>
      </section>`;
  }

  async function payBill() {
    if (!bill) return;
    const user = State.user();
    const pin = await askPin(user.pin);
    if (!pin) return;
    try {
      await MockAPI.processPayment({ balance: State.balance(), total: bill.amount });
      State.setBalance(State.balance() - bill.amount);
      State.addTransaction({ type: 'bill', title: bill.biller + ' bill', amount: bill.amount, direction: 'out' });
      UI.toast('Bill paid successfully.', 'success');
      bill = null;
      location.hash = '#/wallet?tab=history';
    } catch (ex) {
      UI.toast(ex.message, 'error');
    }
  }

  function askPin(correctPin) {
    return new Promise(resolve => {
      let pin = '';
      UI.openModal(`
        <div style="text-align:center">
          <h3>Enter PIN to pay</h3>
          <div class="pin-dots">${[0,1,2,3].map(() => '<span></span>').join('')}</div>
          <div class="pin-pad">
            ${[1,2,3,4,5,6,7,8,9].map(n => `<button data-k="${n}">${n}</button>`).join('')}
            <span></span><button data-k="0">0</button><button data-k="del">⌫</button>
          </div>
          <button class="btn btn-ghost btn-block mt" data-cancel>Cancel</button>
        </div>`, (el) => {
        const paint = () => el.querySelectorAll('.pin-dots span').forEach((s, i) => s.classList.toggle('on', i < pin.length));
        el.querySelectorAll('[data-k]').forEach(b => b.onclick = () => {
          if (b.dataset.k === 'del') pin = pin.slice(0, -1);
          else if (pin.length < 4) pin += b.dataset.k;
          paint();
          if (pin.length === 4) {
            UI.closeModal();
            if (pin === correctPin) resolve(true);
            else { UI.toast('Incorrect PIN.', 'error'); resolve(false); }
          }
        });
        el.querySelector('[data-cancel]').onclick = () => { UI.closeModal(); resolve(false); };
      });
    });
  }

  draw();
});