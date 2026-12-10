// Request money: ask a contact to pay you. Requests are stored locally.
// Incoming requests can be paid (through WalletService) or declined.
Router.register('request', (app) => {
  function requests() {
    return Storage.get('moneyRequests', []);
  }
  function saveRequests(list) {
    Storage.set('moneyRequests', list);
  }

  function draw() {
    const list = requests();
    const open = list.filter(r => r.status === 'Open');
    const closed = list.filter(r => r.status !== 'Open').slice(0, 5);
    const contacts = State.beneficiaries();

    app.innerHTML = `
      <header class="topbar">
        <div class="row-between" style="width:100%">
          <a class="icon-btn" href="#/dashboard" aria-label="Back">${UI.icon('arrowLeft')}</a>
          <strong>Request money</strong><span style="width:40px"></span>
        </div>
      </header>
      <main class="screen">
        <div class="page-head"><h1>Request money</h1><p>Ask a contact to send you money. They can pay or decline.</p></div>

        <div class="grid grid-2">
          <form class="card" id="req-form" novalidate>
            <h3 style="margin-bottom:12px">New request</h3>
            <div class="field"><label for="rq-from">From</label>
              <select class="input" id="rq-from">
                ${contacts.map(c => `<option value="${UI.esc(c.handle)}">${UI.esc(c.name)} (${UI.esc(c.handle)})</option>`).join('')}
              </select></div>
            <div class="field"><label for="rq-amt">Amount (PKR)</label>
              <input class="input mono" id="rq-amt" type="number" min="10" step="1" placeholder="0" /></div>
            <div class="field"><label for="rq-note">Reason</label>
              <input class="input" id="rq-note" maxlength="60" placeholder="e.g. Dinner split" /></div>
            <div class="error-text" id="rq-err"></div>
            <button class="btn btn-primary btn-block" type="submit">Send request</button>
          </form>

          <section class="card">
            <div class="card-title"><h3>Awaiting payment</h3><span class="pill ${open.length ? 'warning' : ''}">${open.length}</span></div>
            ${open.length ? `<div class="list">${open.map(r => `
              <div class="list-item">
                <div class="avatar">${Fmt.initials(r.from)}</div>
                <div class="tx-main">
                  <div class="tx-title">${UI.esc(r.from)}</div>
                  <div class="muted small">${UI.esc(r.note || 'Money request')} · ${Fmt.date(r.at)}</div>
                </div>
                <div class="mono" style="font-weight:700">${Fmt.pkr(r.amount)}</div>
                <div class="row-between" style="gap:6px">
                  <button class="btn btn-ghost btn-sm" data-decline="${r.id}">Cancel</button>
                  <button class="btn btn-primary btn-sm" data-remind="${r.id}">Remind</button>
                </div>
              </div>`).join('')}</div>`
            : `<div class="empty"><div class="ei">${UI.icon('qr')}</div><p>No open requests.</p></div>`}
          </section>
        </div>

        <section class="card mt">
          <div class="card-title"><h3>Incoming requests</h3></div>
          <div class="list">
            <div class="list-item">
              <div class="avatar">${Fmt.initials('Sara Malik')}</div>
              <div class="tx-main"><div class="tx-title">Sara Malik asks for money</div><div class="muted small">Electricity share · PKR 1,200</div></div>
              <div class="row-between" style="gap:6px">
                <button class="btn btn-ghost btn-sm" data-incoming="decline" data-amt="1200" data-name="Sara Malik">Decline</button>
                <button class="btn btn-primary btn-sm" data-incoming="pay" data-amt="1200" data-name="Sara Malik">Pay</button>
              </div>
            </div>
          </div>
        </section>

        ${closed.length ? `
          <section class="card mt">
            <div class="card-title"><h3>Recent requests</h3></div>
            <div class="list">${closed.map(r => `
              <div class="list-item">
                <div class="tx-main"><div class="tx-title">${UI.esc(r.from)}</div><div class="muted small">${Fmt.dateTime(r.at)}</div></div>
                <span class="pill ${r.status === 'Paid' ? 'success' : ''}">${UI.esc(r.status)}</span>
                <div class="mono">${Fmt.pkr(r.amount)}</div>
              </div>`).join('')}</div>
          </section>` : ''}
      </main>
      ${UI.bottomNav('transfer')}`;

    app.querySelector('#req-form').onsubmit = (e) => {
      e.preventDefault();
      const amt = Number(app.querySelector('#rq-amt').value);
      const err = app.querySelector('#rq-err');
      if (!amt || amt < 10) { err.textContent = 'Minimum request is ₨ 10.'; return; }
      const from = app.querySelector('#rq-from');
      const fromName = from.options[from.selectedIndex].text.split(' (')[0];
      const list = requests();
      list.unshift({
        id: MockAPI.newTxId('R'),
        from: fromName,
        handle: from.value,
        amount: amt,
        note: app.querySelector('#rq-note').value.trim(),
        status: 'Open',
        at: MockAPI.now()
      });
      saveRequests(list);
      Notifications.push('money-received', 'Request sent', `Asked ${fromName} for ${Fmt.pkr(amt)}.`);
      UI.toast('Request sent to ' + fromName + '.', 'success');
      draw();
    };

    app.querySelectorAll('[data-decline]').forEach(b => b.onclick = () => {
      const all = requests();
      const r = all.find(x => x.id === b.dataset.decline);
      if (r) r.status = 'Cancelled';
      saveRequests(all);
      UI.toast('Request cancelled.');
      draw();
    });

    app.querySelectorAll('[data-remind]').forEach(b => b.onclick = () => {
      const r = requests().find(x => x.id === b.dataset.remind);
      if (r) Notifications.push('info', 'Reminder sent', `${r.from} was reminded about ${Fmt.pkr(r.amount)}.`);
      UI.toast('Reminder sent.', 'success');
    });

    app.querySelectorAll('[data-incoming]').forEach(b => b.onclick = () => {
      const amt = Number(b.dataset.amt);
      const name = b.dataset.name;
      if (b.dataset.incoming === 'decline') {
        UI.toast('Request from ' + name + ' declined.');
        return;
      }
      try {
        WalletService.pay({
          amountPKR: amt,
          kind: 'send',
          title: `Paid ${name} (request)`,
          idempotencyKey: 'req-' + MockAPI.newTxId()
        });
        Notifications.push('money-sent', 'Request paid', `${Fmt.pkr(amt)} sent to ${name}.`);
        UI.toast('Paid ' + name + '.', 'success');
        draw();
      } catch (ex) {
        UI.toast(ex.message, 'error');
      }
    });
  }

  draw();
});