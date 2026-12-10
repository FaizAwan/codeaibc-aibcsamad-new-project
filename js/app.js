// Boot file. Loads after every page script so all routes are registered.
(function boot() {
  // Theme: respect saved choice, otherwise system preference.
  const saved = Storage.get('theme', null);
  const prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
  document.documentElement.dataset.theme = saved || (prefersDark ? 'dark' : 'light');

  // Service worker is optional. Skip silently when unsupported (file:// or sub-folder hosting).
  if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
    navigator.serviceWorker.register('sw.js').catch(() => {});
  }

  Router.start();
})();