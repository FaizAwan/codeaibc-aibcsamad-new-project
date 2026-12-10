// Hash router. Routes look like #/dashboard. Protected routes redirect to #/login.
const Router = (() => {
  const routes = {};
  const PUBLIC = ['splash', 'welcome', 'login', 'register', 'otp', 'forgot', 'terms'];

  function current() {
    const hash = location.hash.replace(/^#\/?/, '');
    return hash || 'splash';
  }

  function renderFallback(app, name) {
    app.innerHTML = `
      <div class="auth-wrap">
        <div class="auth-card" style="text-align:center">
          <h2>Page not found</h2>
          <p class="sub">We could not find "${name.replace(/[<>&"']/g, '')}".</p>
          <a class="btn btn-primary btn-block" href="#/dashboard">Go to dashboard</a>
        </div>
      </div>`;
  }

  function render() {
    const name = current().split('?')[0];
    const route = routes[name] || routes['dashboard'];
    if (!PUBLIC.includes(name) && !State.isLoggedIn()) {
      location.hash = '#/login';
      return;
    }
    if (name === 'login' && State.isLoggedIn()) {
      location.hash = '#/dashboard';
      return;
    }
    document.querySelectorAll('[data-nav]').forEach(a => {
      a.classList.toggle('active', a.dataset.nav === name);
    });
    const app = document.getElementById('app');
    app.innerHTML = '';
    if (routes[name]) {
      routes[name](app, name);
    } else if (routes['dashboard']) {
      routes['dashboard'](app, name);
    } else {
      renderFallback(app, name);
    }
    window.scrollTo(0, 0);
  }

  return {
    register(name, fn) { routes[name] = fn; },
    go(path) { location.hash = '#/' + path.replace(/^#?\/?/, ''); },
    start() {
      window.addEventListener('hashchange', render);
      if (!location.hash) location.hash = '#/splash';
      render();
    },
    render
  };
})();