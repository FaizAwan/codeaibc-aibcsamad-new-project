// Boot file. Loads after every page script so all routes are registered.
// Wrapped in try/catch so any startup error is shown on screen instead of a blank page.
(function boot() {
  function showError(err) {
    const app = document.getElementById('app');
    if (!app) return;
    app.innerHTML = `
      <div class="auth-wrap">
        <div class="auth-card" style="text-align:center">
          <h2>Something went wrong</h2>
          <p class="sub">The app could not start. Open the browser console for details.</p>
          <pre class="small muted" style="white-space:pre-wrap;text-align:left">${String(err && err.message ? err.message : err).replace(/[<>&]/g, '')}</pre>
          <button class="btn btn-primary btn-block" id="reset-app">Reset demo data</button>
        </div>
      </div>`;
    document.getElementById('reset-app').onclick = () => {
      Object.keys(localStorage).filter(k => k.startsWith('novapay:')).forEach(k => localStorage.removeItem(k));
      location.hash = '#/splash';
      location.reload();
    };
  }

  try {
    // Theme: respect saved choice, otherwise system preference.
    const saved = Storage.get('theme', null);
    const prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
    document.documentElement.dataset.theme = saved || (prefersDark ? 'dark' : 'light');

    // Initialise the ledger and seed notifications once.
    WalletService.bootstrap();
    Notifications.seedIfEmpty();

    // Service worker is optional. Skip silently when unsupported.
    if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
      navigator.serviceWorker.register('sw.js').catch(() => {});
    }

    // Default to the splash screen when no route is set.
    if (!location.hash) location.hash = '#/splash';
    Router.start();
  } catch (err) {
    console.error('Vault Pay boot failed:', err);
    showError(err);
  }
})();