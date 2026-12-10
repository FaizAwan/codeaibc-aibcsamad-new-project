// Terms & Privacy page. Public route (no login required) so it can be
// linked from the welcome and registration screens.
Router.register('terms', (app) => {
  const sections = [
    {
      id: 'terms',
      title: 'Terms of Use',
      body: [
        'Vault Pay is a digital wallet demo for learning and sandbox testing. No real money is moved.',
        'You must provide accurate information when you create an account. You are responsible for keeping your PIN and password private.',
        'Transfers, bill payments and recharges are subject to the limits shown in the app. Fees are shown before you confirm any payment.',
        'We may suspend an account that is used for fraud, abuse or any activity that breaks these terms.'
      ]
    },
    {
      id: 'privacy',
      title: 'Privacy Policy',
      body: [
        'We store the details you enter (name, mobile, email) and your transaction history on this device using local storage.',
        'We never share your data with third parties in this demo. Clearing your browser data removes everything.',
        'Your PIN and password are used only to verify your identity inside the app.'
      ]
    },
    {
      id: 'security',
      title: 'Security Tips',
      body: [
        'Never share your OTP, PIN or password with anyone, including people claiming to be support staff.',
        'Log out when you use a shared device.',
        'Report any transaction you do not recognise through the Help centre.'
      ]
    }
  ];

  const loggedIn = State.isLoggedIn();

  app.innerHTML = `
    <header class="topbar">
      <div class="row-between" style="width:100%">
        <a class="icon-btn" href="${loggedIn ? '#/profile' : '#/welcome'}" aria-label="Back">${UI.icon('arrowLeft')}</a>
        <strong>Terms & Privacy</strong>
        <span style="width:40px"></span>
      </div>
    </header>
    <main class="screen" style="max-width:760px">
      <div class="page-head">
        <h1>Terms & Privacy</h1>
        <p>Last updated: 1 January 2025. Please read these terms before using Vault Pay.</p>
      </div>

      <nav class="seg" aria-label="Jump to section">
        ${sections.map(s => `<a class="btn btn-ghost btn-sm" href="#/terms" data-jump="${s.id}">${s.title}</a>`).join('')}
      </nav>

      ${sections.map(s => `
        <section class="card mt" id="sec-${s.id}">
          <div class="card-title"><h3>${s.title}</h3></div>
          <div class="list">
            ${s.body.map(p => `<p class="muted" style="padding:8px 0;border-bottom:1px solid var(--border)">${UI.esc(p)}</p>`).join('')}
          </div>
        </section>`).join('')}

      <section class="card mt">
        <p class="small muted">Questions about these terms? Contact <strong>support@vaultpay.example</strong> or visit the Help centre.</p>
        <div class="grid grid-2 mt" style="gap:10px">
          <a class="btn btn-ghost" href="${loggedIn ? '#/help' : '#/welcome'}">${loggedIn ? 'Help centre' : 'Back to welcome'}</a>
          <a class="btn btn-primary" href="${loggedIn ? '#/dashboard' : '#/register'}">${loggedIn ? 'Back to dashboard' : 'Create account'}</a>
        </div>
      </section>
    </main>`;

  // Smooth scroll to the chosen section instead of jumping the hash.
  app.querySelectorAll('[data-jump]').forEach(a => {
    a.onclick = (e) => {
      e.preventDefault();
      const target = app.querySelector('#sec-' + a.dataset.jump);
      if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    };
  });
});