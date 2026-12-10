// Hash router. Routes look like #/dashboard or #/wallet?tab=history.
//
// Path rules:
// - An empty hash resolves to "splash". The splash page then decides where to go
//   (login for returning users, welcome for new ones), so the router never guesses.
// - Public routes (see PUBLIC) are reachable without a session.
// - Any other route redirects to #/login when there is no session.
// - Routes registered with { kyc: true } also need a verified KYC status,
//   otherwise the user is sent to #/profile.
const Router = (() => {
  const routes = {};
  const meta = {};
  const PUBLIC = ['splash', 'welcome', 'login', 'register', 'otp', 'forgot', 'terms'];

  // Split "#/wallet?tab=add" into { name: 'wallet', query: URLSearchParams }.
  function parse(hash = location.hash) {
    const raw = hash.replace(/^#\/?/, '');
    const [path = '', qs = ''] = raw.split('?');
    const name = path.split('/')[0] || 'splash';
    return { name, query: new URLSearchParams(qs) };
  }

  function current() {
    return parse().name;
  }

  function isKycVerified() {
    return State.user().kycStatus === 'Verified';
  }

  // Returns a redirect target when the navigation is not allowed, otherwise null.
  function guard(name) {
    if (!PUBLIC.includes(name) && !State.isLoggedIn()) return 'login';
    // Logged-in users have no reason to see the login screen, so send them to the
    // dashboard. Without this, a stale #/login bookmark would show the form again.
    if (name === 'login' && State.isLoggedIn()) return 'dashboard';
    if (meta[name]?.kyc && State.isLoggedIn() && !isKycVerified()) return 'profile';
    return null;
  }

  function renderFallback(app, name) {
    const safe = String(name).replace(/[<>&"']/g, '');
    app.innerHTML = `
      <div class="auth-wrap">
        <div class="auth-card" style="text-align:center">
          <h2>Page not found</h2>
          <p class="sub">We could not find "${safe}".</p>
          <a class="btn btn-primary btn-block" href="#/dashboard">Go to dashboard</a>
        </div>
      </div>`;
  }

  function highlightNav(name) {
    document.querySelectorAll('[data-nav]').forEach(a => {
      a.classList.toggle('active', a.dataset.nav === name);
    });
  }

  function render() {
    const { name, query } = parse();
    const redirect = guard(name);
    if (redirect) {
      // Changing the hash fires hashchange, which re-enters render() once.
      // Returning here prevents rendering the blocked page.
      if (current() !== redirect) location.hash = '#/' + redirect;
      return;
    }

    highlightNav(name);
    const app = document.getElementById('app');
    app.innerHTML = '';

    if (routes[name]) {
      routes[name](app, name, query);
    } else {
      renderFallback(app, name);
    }
    window.scrollTo(0, 0);
  }

  return {
    register(name, fn, options = {}) {
      routes[name] = fn;
      meta[name] = options;
    },
    go(path) {
      location.hash = '#/' + String(path).replace(/^#?\/?/, '');
    },
    query() {
      return parse().query;
    },
    start() {
      window.addEventListener('hashchange', render);
      if (!location.hash) location.hash = '#/splash';
      render();
    },
    render
  };
})();