// Help & Support centre: searchable FAQs and a ticket form stored locally.
Router.register('help', (app) => {
  const faqs = [
    { q: 'How do I send money to someone?', a: 'Open Send from the bottom bar, enter the mobile number or wallet ID, enter an amount and confirm with your PIN.' },
    { q: 'Why was my transfer declined?', a: 'Transfers fail when the balance is too low for the amount plus fee, or when the daily limit of PKR 200,000 is reached.' },
    { q: 'What are the fees?', a: 'Wallet transfers cost 0.5% (minimum PKR 10). Withdrawals to a bank cost 1% (minimum PKR 15). Deposits are free.' },
    { q: 'How do I change my PIN?', a: 'Go to Profile, then Security & preferences, then Change PIN.' },
    { q: 'I forgot my password. What now?', a: 'On the login screen tap "Forgot password?", verify with the OTP and set a new password.' },
    { q: 'How long do withdrawals take?', a: 'Withdrawals show as Pending and usually settle within one business day.' }
  ];

  let query = '';

  function tickets() {
    return Storage.get('supportTickets', []);
  }

  function draw() {
    const filtered = faqs.filter(f =>
      !query || (f.q + ' ' + f.a).toLowerCase().includes(query.toLowerCase())
    );
    const open = tickets();

    app.innerHTML = `
      <header class="topbar">
        <div class="row-between" style="width:100%">
          <a class="icon-btn" href="#/dashboard" aria-label="Back">${UI.icon('arrowLeft')}</a>
          <strong>Help & Support</strong>
          <span style="width:40px"></span>
        </div>
      </header>
      <main class="screen">
        <div class="page-head">
          <h1>How can we help?</h1>
          <p>Search the FAQs or send us a message. Support is available Mon to Sat, 9am to 9pm.</p>
        </div>

        <div class="field">
          <label for="faq-search">Search help topics</label>
          <input class="input" id="faq-search" placeholder="e.g. fees, PIN, withdrawal" value="${UI.esc(query)}" />
        </div>

        <div class="grid grid-2">
          <section class="card">
            <div class="card-title"><h3>Frequently asked questions</h3><span class="pill">${filtered.length}</span></div>
            ${filtered.length ? `
              <div class="list">
                ${filtered.map((f, i) => `
                  <details class="list-item" style="display:block" ${i === 0 && query ? 'open' : ''}>
                    <summary style="cursor:pointer;font-weight:600">${UI.esc(f.q)}</summary>
                    <p class="muted small mt">${UI.esc(f.a)}</p>
                  </details>`).join('')}
              </div>`
            : `<div class="empty"><div class="ei">${UI.icon('help')}</div><p>No topics match "${UI.esc(query)}".</p></div>`}
          </section>

          <section class="card">
            <div class="card-title"><h3>Contact support</h3></div>
            <form id="ticket-form" novalidate>
              <div class="field"><label for="t-topic">Topic</label>
                <select class="input" id="t-topic">
                  <option>Failed transaction</option>
                  <option>Account & login</option>
                  <option>Bill payment</option>
                  <option>Recharge</option>
                  <option>Other</option>
                </select></div>
              <div class="field"><label for="t-msg">Message</label>
                <textarea class="input" id="t-msg" rows="4" placeholder="Describe the problem" maxlength="500"></textarea>
                <div class="error-text" id="t-err"></div></div>
              <button class="btn btn-primary btn-block" type="submit">Send message</button>
            </form>

            <div class="mt">
              <p class="small muted" style="margin-bottom:8px">Other ways to reach us</p>
              <div class="list">
                <div class="list-item"><div class="avatar">${UI.icon('phone')}</div>
                  <div class="tx-main"><div class="tx-title">Call us</div><div class="muted small">0800-VAULT</div></div></div>
                <div class="list-item"><div class="avatar">${UI.icon('shield')}</div>
                  <div class="tx-main"><div class="tx-title">Report fraud</div><div class="muted small">Freeze your account from Profile</div></div></div>
              </div>
            </div>
          </section>
        </div>

        ${open.length ? `
          <section class="card mt">
            <div class="card-title"><h3>Your recent messages</h3></div>
            <div class="list">
              ${open.slice(0, 5).map(t => `
                <div class="list-item">
                  <div class="avatar">${UI.icon('receipt')}</div>
                  <div class="tx-main">
                    <div class="tx-title">${UI.esc(t.topic)} <span class="mono small muted">${UI.esc(t.id)}</span></div>
                    <div class="muted small">${UI.esc(t.message)}</div>
                  </div>
                  <span class="pill warning">${UI.esc(t.status)}</span>
                </div>`).join('')}
            </div>
          </section>` : ''}
      </main>
      <nav class="bottomnav" aria-label="Main">
        <a href="#/dashboard" data-nav="dashboard">${UI.icon('home')}Home</a>
        <a href="#/transfer" data-nav="transfer">${UI.icon('send')}Send</a>
        <a href="#/wallet" data-nav="wallet">${UI.icon('wallet')}Wallet</a>
        <a href="#/bills" data-nav="bills">${UI.icon('bill')}Bills</a>
        <a href="#/profile" data-nav="profile">${UI.icon('user')}Profile</a>
      </nav>`;

    app.querySelector('#faq-search').oninput = (e) => {
      query = e.target.value.trim();
      const caret = e.target.selectionStart;
      draw();
      const again = app.querySelector('#faq-search');
      again.focus();
      again.setSelectionRange(caret, caret);
    };

    app.querySelector('#ticket-form').onsubmit = (e) => {
      e.preventDefault();
      const msg = app.querySelector('#t-msg').value.trim();
      const err = app.querySelector('#t-err');
      if (msg.length < 10) { err.textContent = 'Please describe the problem in at least 10 characters.'; return; }
      const list = tickets();
      list.unshift({
        id: 'TK' + MockAPI.newTxId().slice(2, 8),
        topic: app.querySelector('#t-topic').value,
        message: msg,
        status: 'Open',
        at: MockAPI.now()
      });
      Storage.set('supportTickets', list.slice(0, 20));
      UI.toast('Message sent. Our team will reply within 24 hours.', 'success');
      draw();
    };
  }

  draw();
});