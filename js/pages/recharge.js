// Mobile top-up and bundles for Jazz, Zong, Telenor and Ufone.
Router.register('recharge', (app) => {
  let telco = MockAPI.TELCOS[0].id;
  let number = '';
  let selected = null;
  let tab = 'packages';

  function draw() {
    const packages = MockAPI.PACKAGES[telco] || [];
    const filtered = tab === 'packages' ? packages : packages.filter(p => p.type.toLowerCase() === tab);
    app.innerHTML = `
      <header class="topbar">
        <div class="row-between" style="width:100%">
          <a class="icon-btn" href="#/dashboard" aria-label="Back">${UI.icon('arrowLeft')}</a>
          <strong>Mobile top-up</strong><span style="width:40px"></span>
        </div>
      </header>
      <main class="screen">
        <div class="page-head"><h1>Mobile top-up</h1><p>Recharge prepaid and pay postpaid bills.</p></div>
        <div class="card">
          <h3 style="margin-bottom:12px">Choose network</h3>
          <div class="provider-grid">
            ${MockAPI.TELCOS.map(t => `
              <button class="provider ${t.id === telco ? 'selected' : ''}" data-telco="${t.id}">
                <span class="pl" style="background:${t.color}">${t.name[0]}</span>${t.name}
              </button>`).join('')}
          </div>
          <form id="recharge-form" class="mt" novalidate>
            <div class="field"><label for="msisdn">Mobile number</label>
              <input class="input" id="msisdn" value="${UI.esc(number)}" inputmode="tel" placeholder="03XXXXXXXXX" /></div>
            <div class="error-text" id="msisdn-err"></div>
          </form>
        </div>
        <div class="seg mt" role="tablist">
          ${['packages', 'internet', 'call', 'sms', 'hybrid'].map(k => `<button class="${k === tab ? 'active' : ''}" data-tab="${k}">${k[0].toUpperCase() + k.slice(1)}</button>`).join('')}
        </div>
        <div class="grid grid-2">
          ${filtered.map(p => `
            <div class="bundle ${selected && selected.id === p.id ? 'selected' : ''}" data-pkg="${p.id}" role="button" tabindex="0">
              <div class="row-between"><strong>${UI.esc(p.name)}</strong><span class="pill">${p.validity}</span></div>
              <p class="small muted" style="margin:6px 0">${UI.esc(p.data)}</p>
              <div class="row-between"><span class="bp mono">${Fmt.pkr(p.price)}</span><span class="small muted">${p.type}</span></div>
            </div>`).join('') || `<div class="empty card">No ${tab} bundles for this network.</div>`}
        </div>
        <div class="mt">
          <button class="btn btn-primary btn-block" id="buy" ${selected ? '' : 'disabled'}>
            ${selected ? 'Buy ' + UI.esc(selected.name) + ' for ' + Fmt.pkr(selected.price) : 'Select a bundle'}
          </button>
        </div>
      </main>
      <nav class="bottomnav" aria-label="Main">
        <a href="#/dashboard" data-nav="dashboard">${UI.icon('home')}Home</a>
        <a href="#/transfer" data-nav="transfer">${UI.icon('send')}Send</a>
        <a href="#/wallet" data-nav="wallet">${UI.icon('wallet')}Wallet</a>
        <a href="#/bills" data-nav="bills">${UI.icon('bill')}Bills</a>
        <a href="#/profile" data-nav="profile">${UI.icon('user')}Profile</a>
      </nav>`;

    app.querySelectorAll('[data-telco]').forEach(b => b.onclick = () => {
      telco = b.dataset.telco; selected = null; draw();
    });
    app.querySelectorAll('[data-tab]').forEach(b => b.onclick = () => { tab = b.dataset.tab; draw(); });
    app.querySelectorAll('[data-pkg]').forEach(b => {
      const pick = () => {
        selected = (MockAPI.PACKAGES[telco] || []).find(p => p.id === b.dataset.pkg);
        draw();
      };
      b.onclick = pick;
      b.onkeydown = (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(); } };
    });
    app.querySelector('#buy').onclick = buy;
  }

  async function buy() {
    const input = app.querySelector('#msisdn');
    const err = app.querySelector('#msisdn-err');
    number = input.value.trim();
    if (!/^03\d{9}$/.test(number)) { err.textContent = 'Enter a valid number in format 03XXXXXXXXX.'; return; }
    if (!selected) return;
    if (selected.price > State.balance()) { err.textContent = 'Insufficient wallet balance.'; return; }
    err.textContent = '';
    try {
      await MockAPI.processPayment({ balance: State.balance(), total: selected.price });
      State.setBalance(State.balance() - selected.price);
      const network = MockAPI.TELCOS.find(t => t.id === telco).name;
      State.addTransaction({ type: 'recharge', title: network + ' ' + selected.name, amount: selected.price, direction: 'out' });
      UI.toast(selected.name + ' activated on ' + number, 'success');
      selected = null;
      location.hash = '#/wallet?tab=history';
    } catch (ex) {
      UI.toast(ex.message, 'error');
    }
  }

  draw();
});