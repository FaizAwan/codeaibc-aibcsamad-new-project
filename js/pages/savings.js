// Savings goals: create goals, add money from the wallet, track progress and delete goals.
Router.register('savings', (app) => {
  function goals() {
    return Storage.get('savingsGoals', []);
  }
  function saveGoals(list) {
    Storage.set('savingsGoals', list);
  }

  function draw() {
    const list = goals();
    const totalSaved = list.reduce((s, g) => s + g.saved, 0);

    app.innerHTML = `
      <header class="topbar">
        <div class="row-between" style="width:100%">
          <a class="icon-btn" href="#/dashboard" aria-label="Back">${UI.icon('arrowLeft')}</a>
          <strong>Savings goals</strong>
          <button class="btn btn-primary btn-sm" id="new-goal">${UI.icon('plus')} New</button>
        </div>
      </header>
      <main class="screen">
        <div class="page-head">
          <h1>Savings goals</h1>
          <p>Set a target, move money into a goal and watch it grow.</p>
        </div>

        <div class="grid grid-3">
          <div class="card"><div class="muted small">Total saved</div>
            <div class="balance-amount mono" style="color:var(--text);font-size:1.5rem">${Fmt.pkr(totalSaved)}</div></div>
          <div class="card"><div class="muted small">Active goals</div>
            <div class="balance-amount mono" style="color:var(--text);font-size:1.5rem">${list.length}</div></div>
          <div class="card"><div class="muted small">Wallet balance</div>
            <div class="balance-amount mono" style="color:var(--text);font-size:1.5rem">${Fmt.pkr(State.balance())}</div></div>
        </div>

        ${list.length ? `
          <div class="grid grid-2 mt">
            ${list.map(g => {
              const pct = g.target ? Math.min(100, Math.round((g.saved / g.target) * 100)) : 0;
              const done = pct >= 100;
              return `
                <section class="card">
                  <div class="row-between">
                    <div>
                      <h3>${UI.esc(g.name)}</h3>
                      <p class="small muted">Target ${Fmt.pkr(g.target)}${g.due ? ' · by ' + Fmt.date(g.due) : ''}</p>
                    </div>
                    <span class="pill ${done ? 'success' : ''}">${done ? 'Reached' : pct + '%'}</span>
                  </div>
                  <div class="bar-chart" style="height:14px;margin-top:14px;background:var(--surface-2);border-radius:8px;overflow:hidden">
                    <div style="width:${pct}%;height:100%;background:linear-gradient(90deg,var(--secondary),var(--primary));border-radius:8px;transition:width .5s"></div>
                  </div>
                  <div class="row-between mt small">
                    <span class="mono">${Fmt.pkr(g.saved)} saved</span>
                    <span class="mono muted">${Fmt.pkr(Math.max(0, g.target - g.saved))} to go</span>
                  </div>
                  <form class="mt" data-add="${g.id}" novalidate>
                    <div class="row-between" style="gap:8px">
                      <input class="input mono" type="number" min="10" step="1" placeholder="Amount" aria-label="Amount to add to ${UI.esc(g.name)}" data-amt="${g.id}" />
                      <button class="btn btn-primary" type="submit" ${done ? 'disabled' : ''}>Add</button>
                    </div>
                    <div class="error-text" data-err="${g.id}"></div>
                  </form>
                  <div class="row-between mt">
                    <button class="btn btn-ghost btn-sm" data-withdraw="${g.id}" ${g.saved <= 0 ? 'disabled' : ''}>Move back to wallet</button>
                    <button class="btn btn-danger btn-sm" data-del="${g.id}">Delete</button>
                  </div>
                </section>`;
            }).join('')}
          </div>`
        : `
          <section class="card mt">
            <div class="empty">
              <div class="ei">${UI.icon('star')}</div>
              <strong style="color:var(--text)">No savings goals yet</strong>
              <p class="small">Create your first goal, for example a new phone or an emergency fund.</p>
              <button class="btn btn-primary mt" id="new-goal-empty">Create a goal</button>
            </div>
          </section>`}

        <section class="card mt">
          <div class="card-title"><h3>Tips to save more</h3></div>
          <div class="list">
            <div class="list-item"><div class="avatar">${UI.icon('bolt')}</div>
              <div class="tx-main"><div class="tx-title">Automate it</div><div class="muted small">Move a fixed amount on payday.</div></div></div>
            <div class="list-item"><div class="avatar">${UI.icon('gift')}</div>
              <div class="tx-main"><div class="tx-title">Use cashback</div><div class="muted small">Send bill rewards straight into a goal.</div></div></div>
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

    const openNew = () => newGoalModal();
    const b1 = app.querySelector('#new-goal');
    if (b1) b1.onclick = openNew;
    const b2 = app.querySelector('#new-goal-empty');
    if (b2) b2.onclick = openNew;

    app.querySelectorAll('[data-add]').forEach(form => {
      form.onsubmit = (e) => {
        e.preventDefault();
        const id = form.dataset.add;
        const amt = Number(app.querySelector(`[data-amt="${id}"]`).value);
        const err = app.querySelector(`[data-err="${id}"]`);
        if (!amt || amt < 10) { err.textContent = 'Minimum amount is ₨ 10.'; return; }
        if (amt > State.balance()) { err.textContent = 'Not enough wallet balance.'; return; }
        const list = goals();
        const g = list.find(x => x.id === id);
        if (!g) return;
        const room = g.target - g.saved;
        const move = Math.min(amt, room);
        State.setBalance(State.balance() - move);
        g.saved += move;
        saveGoals(list);
        State.addTransaction({ type: 'send', title: 'Saved for ' + g.name, amount: move, direction: 'out' });
        UI.toast(Fmt.pkr(move) + ' added to ' + g.name, 'success');
        if (g.saved >= g.target) Notifications.push('promo', 'Goal reached', g.name + ' is fully funded.');
        draw();
      };
    });

    app.querySelectorAll('[data-withdraw]').forEach(b => b.onclick = () => {
      const list = goals();
      const g = list.find(x => x.id === b.dataset.withdraw);
      if (!g || g.saved <= 0) return;
      State.setBalance(State.balance() + g.saved);
      State.addTransaction({ type: 'receive', title: 'Released from ' + g.name, amount: g.saved, direction: 'in' });
      UI.toast(Fmt.pkr(g.saved) + ' moved back to wallet', 'success');
      g.saved = 0;
      saveGoals(list);
      draw();
    });

    app.querySelectorAll('[data-del]').forEach(b => b.onclick = () => {
      const list = goals();
      const g = list.find(x => x.id === b.dataset.del);
      if (!g) return;
      if (g.saved > 0) {
        UI.toast('Move the saved money back to your wallet before deleting.', 'error');
        return;
      }
      saveGoals(list.filter(x => x.id !== g.id));
      UI.toast('Goal deleted.');
      draw();
    });
  }

  function newGoalModal() {
    UI.openModal(`
      <div class="row-between"><h3>New savings goal</h3><button class="icon-btn" data-close>${UI.icon('x')}</button></div>
      <form id="goal-form" class="mt" novalidate>
        <div class="field"><label for="g-name">Goal name</label>
          <input class="input" id="g-name" maxlength="40" placeholder="e.g. Emergency fund" /></div>
        <div class="field"><label for="g-target">Target amount (PKR)</label>
          <input class="input mono" id="g-target" type="number" min="100" step="1" placeholder="50000" /></div>
        <div class="field"><label for="g-due">Target date (optional)</label>
          <input class="input" id="g-due" type="date" /></div>
        <div class="error-text" id="g-err"></div>
        <button class="btn btn-primary btn-block" type="submit">Create goal</button>
      </form>`, (el) => {
      el.querySelector('[data-close]').onclick = UI.closeModal;
      el.querySelector('#goal-form').onsubmit = (e) => {
        e.preventDefault();
        const name = el.querySelector('#g-name').value.trim();
        const target = Number(el.querySelector('#g-target').value);
        const due = el.querySelector('#g-due').value;
        const err = el.querySelector('#g-err');
        if (name.length < 3) { err.textContent = 'Give your goal a name of at least 3 characters.'; return; }
        if (!target || target < 100) { err.textContent = 'Target must be at least ₨ 100.'; return; }
        const list = goals();
        list.unshift({ id: MockAPI.newTxId('G'), name, target, saved: 0, due: due || '' });
        saveGoals(list);
        UI.closeModal();
        UI.toast('Goal created.', 'success');
        draw();
      };
    });
  }

  draw();
});