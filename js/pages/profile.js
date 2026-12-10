// Profile: user details, KYC status, security settings, theme and logout.
Router.register('profile', (app) => {
  const user = State.user();
  const theme = document.documentElement.dataset.theme;

  function draw() {
    const u = State.user();
    app.innerHTML = `
      <header class="topbar">
        <div class="row-between" style="width:100%">
          <a class="icon-btn" href="#/dashboard" aria-label="Back">${UI.icon('arrowLeft')}</a>
          <strong>Profile</strong><span style="width:40px"></span>
        </div>
      </header>
      <main class="screen">
        <section class="card" style="text-align:center">
          <div class="avatar lg" style="margin:0 auto 10px">${Fmt.initials(u.name)}</div>
          <h2 style="font-size:1.2rem">${UI.esc(u.name)}</h2>
          <p class="small muted">${UI.esc(Fmt.maskAccount(u.mobile))} · Wallet ${UI.esc(u.walletId)}</p>
          <div class="mt"><span class="pill ${u.kycStatus === 'Verified' ? 'success' : 'warning'}">KYC: ${UI.esc(u.kycStatus)}</span></div>
        </section>

        <section class="card mt">
          <div class="card-title"><h3>Account</h3></div>
          <div class="list">
            <div class="list-item"><div class="tx-main"><div class="tx-title">Mobile</div><div class="muted small">${UI.esc(u.mobile)}</div></div></div>
            <div class="list-item"><div class="tx-main"><div class="tx-title">Email</div><div class="muted small">${UI.esc(u.email || 'Not added')}</div></div></div>
            <div class="list-item"><div class="tx-main"><div class="tx-title">CNIC verification</div><div class="muted small">${UI.esc(u.cnicStatus)}</div></div>
              <button class="btn btn-ghost btn-sm" id="cnic">Verify</button></div>
          </div>
        </section>

        <section class="card mt">
          <div class="card-title"><h3>Security & preferences</h3></div>
          <div class="list">
            <div class="list-item"><div class="tx-main"><div class="tx-title">Change PIN</div><div class="muted small">Used for sending money</div></div>
              <button class="btn btn-ghost btn-sm" id="change-pin">Change</button></div>
            <div class="list-item"><div class="tx-main"><div class="tx-title">Dark mode</div><div class="muted small">Easier on the eyes at night</div></div>
              <button class="btn btn-ghost btn-sm" id="theme">${theme === 'dark' ? 'Light' : 'Dark'}</button></div>
            <div class="list-item"><div class="tx-main"><div class="tx-title">Logout</div><div class="muted small">Sign out of this device</div></div>
              <button class="btn btn-danger btn-sm" id="logout">Logout</button></div>
          </div>
        </section>
      </main>
      <nav class="bottomnav" aria-label="Main">
        <a href="#/dashboard" data-nav="dashboard">${UI.icon('home')}Home</a>
        <a href="#/transfer" data-nav="transfer">${UI.icon('send')}Send</a>
        <a href="#/wallet" data-nav="wallet">${UI.icon('wallet')}Wallet</a>
        <a href="#/bills" data-nav="bills">${UI.icon('bill')}Bills</a>
        <a href="#/profile" data-nav="profile" class="active">${UI.icon('user')}Profile</a>
      </nav>`;

    app.querySelector('#cnic').onclick = () => {
      State.saveUser({ cnicStatus: 'Submitted', kycStatus: 'Under review' });
      UI.toast('CNIC submitted for verification.', 'success');
      draw();
    };
    app.querySelector('#change-pin').onclick = () => changePin();
    app.querySelector('#theme').onclick = () => {
      const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
      document.documentElement.dataset.theme = next;
      Storage.set('theme', next);
      draw();
    };
    app.querySelector('#logout').onclick = () => {
      State.logout();
      UI.toast('You have been logged out.');
      location.hash = '#/login';
    };
  }

  function changePin() {
    UI.openModal(`
      <div class="row-between"><h3>Change PIN</h3><button class="icon-btn" data-close>${UI.icon('x')}</button></div>
      <form id="pin-form" class="mt" novalidate>
        <div class="field"><label for="pin-new">New 4-digit PIN</label>
          <input class="input mono" id="pin-new" inputmode="numeric" maxlength="4" /></div>
        <div class="error-text" id="pin-err"></div>
        <button class="btn btn-primary btn-block" type="submit">Save PIN</button>
      </form>`, (el) => {
      el.querySelector('[data-close]').onclick = UI.closeModal;
      el.querySelector('#pin-form').onsubmit = (e) => {
        e.preventDefault();
        const pin = el.querySelector('#pin-new').value;
        if (!/^\d{4}$/.test(pin)) { el.querySelector('#pin-err').textContent = 'PIN must be exactly 4 digits.'; return; }
        State.saveUser({ pin });
        UI.closeModal();
        UI.toast('PIN updated.', 'success');
      };
    });
  }

  draw();
});