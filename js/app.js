// Boot file. Loads after every page script so all routes are registered.
(function boot() {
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

  Router.start();
})();