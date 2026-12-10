// Auth flow: splash, welcome, register, OTP, login (password or PIN), forgot password.
Router.register('splash', (app) => {
  app.innerHTML = `
    <div class="splash">
      <div>
        <div class="brand-mark">V</div>
        <h1>VAULT PAY</h1>
        <p class="small" style="opacity:.85;margin-top:6px">Your money, simply moving</p>
        <div class="loader" aria-label="Loading"></div>
      </div>
    </div>`;
  setTimeout(() => {
    if (location.hash !== '#/splash') return;
    Router.go(State.registered() ? 'login' : 'welcome');
  }, 1400);
});

Router.register('welcome', (app) => {
  app.innerHTML = `
    <div class="auth-wrap">
      <div class="auth-card" style="text-align:center">
        <div class="brand-mark" style="margin:0 auto 14px;width:64px;height:64px;font-size:1.7rem">V</div>
        <h2>Welcome to Vault Pay</h2>
        <p class="sub">Send money, pay bills and recharge in seconds. Secure by design.</p>
        <div class="grid" style="gap:10px;margin-bottom:12px">
          <div class="stat" style="text-align:left">${UI.icon('shield')} <span class="small">Bank-grade encryption and OTP login</span></div>
          <div class="stat" style="text-align:left">${UI.icon('bolt')} <span class="small">Instant transfers to any wallet or bank</span></div>
        </div>
        <button class="btn btn-primary btn-block" id="go-register">Create account</button>
        <button class="btn btn-ghost btn-block mt" id="go-login">I already have an account</button>
        <p class="small muted mt">By continuing you agree to our <a class="link" href="#/terms">Terms</a> and <a class="link" href="#/terms">Privacy Policy</a>.</p>
      </div>
    </div>`;
  app.querySelector('#go-register').onclick = () => Router.go('register');
  app.querySelector('#go-login').onclick = () => Router.go('login');
});

Router.register('register', (app) => {
  app.innerHTML = `
    <div class="auth-wrap">
      <form class="auth-card" id="reg-form" novalidate>
        <h2>Create your account</h2>
        <p class="sub">Use your mobile number or email to get started.</p>
        <div class="field"><label for="r-name">Full name (as on CNIC)</label>
          <input class="input" id="r-name" autocomplete="name" required /><div class="error-text" data-err="name"></div></div>
        <div class="field"><label for="r-mobile">Mobile number</label>
          <input class="input" id="r-mobile" inputmode="tel" placeholder="03XXXXXXXXX" required /><div class="error-text" data-err="mobile"></div></div>
        <div class="field"><label for="r-email">Email (optional)</label>
          <input class="input" id="r-email" type="email" autocomplete="email" /><div class="error-text" data-err="email"></div></div>
        <div class="field"><label for="r-pass">Password</label>
          <div class="input-group"><input class="input" id="r-pass" type="password" autocomplete="new-password" required />
          <button type="button" class="icon-btn toggle" data-toggle="r-pass" aria-label="Show password">${UI.icon('eye')}</button></div>
          <div class="error-text" data-err="pass"></div></div>
        <label class="check"><input type="checkbox" id="r-terms" /> I accept the Terms & Conditions and Privacy Policy.</label>
        <div class="error-text" data-err="terms"></div>
        <button class="btn btn-primary btn-block mt" type="submit">Continue</button>
        <div class="auth-links"><span class="muted">Already registered?</span><a class="link" href="#/login">Log in</a></div>
      </form>
    </div>`;
  bindToggles(app);
  app.querySelector('#reg-form').onsubmit = async (e) => {
    e.preventDefault();
    const v = {
      name: app.querySelector('#r-name').value.trim(),
      mobile: app.querySelector('#r-mobile').value.replace(/\s/g, ''),
      email: app.querySelector('#r-email').value.trim(),
      pass: app.querySelector('#r-pass').value,
      terms: app.querySelector('#r-terms').checked
    };
    const errs = {
      name: v.name.length < 3 ? 'Enter your full name.' : '',
      mobile: /^03\d{9}$/.test(v.mobile) ? '' : 'Use format 03XXXXXXXXX.',
      email: !v.email || /^\S+@\S+\.\S+$/.test(v.email) ? '' : 'Enter a valid email.',
      pass: v.pass.length >= 8 ? '' : 'Minimum 8 characters.',
      terms: v.terms ? '' : 'Please accept the terms to continue.'
    };
    showErrors(app, errs);
    if (Object.values(errs).some(Boolean)) return;
    State.saveUser({ name: v.name, mobile: v.mobile, email: v.email, password: v.pass });
    Storage.set('pendingContact', v.mobile);
    await MockAPI.sendOTP(v.mobile);
    Router.go('otp');
  };
});

Router.register('otp', (app) => {
  const contact = Storage.get('pendingContact', State.user().mobile);
  app.innerHTML = `
    <div class="auth-wrap">
      <form class="auth-card" id="otp-form">
        <h2>Verify your number</h2>
        <p class="sub">Enter the 6-digit code sent to ${UI.esc(Fmt.maskAccount(contact))}.</p>
        <div class="otp" id="otp-inputs">
          ${Array.from({ length: 6 }, (_, i) => `<input inputmode="numeric" maxlength="1" aria-label="Digit ${i + 1}" />`).join('')}
        </div>
        <div class="error-text" id="otp-err" style="text-align:center"></div>
        <p class="small muted" style="text-align:center">Demo code: <strong>123456</strong></p>
        <button class="btn btn-primary btn-block mt" type="submit">Verify</button>
        <div class="auth-links"><span class="muted">Didn't get it?</span>
          <button type="button" class="link" id="resend">Resend OTP</button></div>
      </form>
    </div>`;
  const inputs = [...app.querySelectorAll('#otp-inputs input')];
  inputs.forEach((inp, i) => {
    inp.addEventListener('input', () => {
      inp.value = inp.value.replace(/\D/g, '').slice(0, 1);
      if (inp.value && inputs[i + 1]) inputs[i + 1].focus();
    });
    inp.addEventListener('keydown', e => {
      if (e.key === 'Backspace' && !inp.value && inputs[i - 1]) inputs[i - 1].focus();
    });
  });
  inputs[0].focus();
  app.querySelector('#resend').onclick = async () => {
    await MockAPI.sendOTP(contact);
    UI.toast('A new OTP was sent.', 'success');
  };
  app.querySelector('#otp-form').onsubmit = async (e) => {
    e.preventDefault();
    const code = inputs.map(i => i.value).join('');
    const errBox = app.querySelector('#otp-err');
    errBox.textContent = '';
    if (code.length < 6) { errBox.textContent = 'Enter all 6 digits.'; return; }
    try {
      await MockAPI.verifyOTP(code);
      State.setRegistered();
      State.login();
      UI.toast('Account verified. Welcome to Vault Pay!', 'success');
      Router.go('dashboard');
    } catch (err) {
      errBox.textContent = err.message;
      inputs.forEach(i => i.value = '');
      inputs[0].focus();
    }
  };
});

Router.register('login', (app) => {
  const user = State.user();
  const usePin = Storage.get('loginMode', 'pin') === 'pin';
  let pin = '';
  let attempts = Storage.get('attempts', 0);
  let lockedUntil = Storage.get('lockedUntil', 0);

  function renderPinPad() {
    return `
      <div class="pin-dots" aria-live="polite">${[0,1,2,3].map(i => `<span class="${i < pin.length ? 'on' : ''}"></span>`).join('')}</div>
      <div class="pin-pad">
        ${[1,2,3,4,5,6,7,8,9].map(n => `<button type="button" data-key="${n}">${n}</button>`).join('')}
        <button type="button" data-key="bio" aria-label="Use biometric">${UI.icon('fingerprint')}</button>
        <button type="button" data-key="0">0</button>
        <button type="button" data-key="del" aria-label="Delete">⌫</button>
      </div>`;
  }

  function draw() {
    const locked = Date.now() < lockedUntil;
    app.innerHTML = `
      <div class="auth-wrap">
        <div class="auth-card">
          <div style="text-align:center;margin-bottom:12px">
            <div class="avatar lg" style="margin:0 auto 8px">${Fmt.initials(user.name)}</div>
            <h2 style="font-size:1.2rem">Welcome back, ${UI.esc(user.name.split(' ')[0])}</h2>
            <p class="sub" style="margin:0">${UI.esc(Fmt.maskAccount(user.mobile))}</p>
          </div>
          ${locked ? `<div class="error-box">Too many attempts. Try again in ${Math.ceil((lockedUntil - Date.now()) / 60000)} min.</div>` : ''}
          <div class="seg" role="tablist">
            <button class="${usePin ? 'active' : ''}" data-mode="pin">PIN</button>
            <button class="${!usePin ? 'active' : ''}" data-mode="password">Password</button>
          </div>
          <div id="login-body"></div>
          <div class="auth-links"><a class="link" href="#/forgot">Forgot password?</a><a class="link" href="#/register">New user</a></div>
        </div>
      </div>`;
    const body = app.querySelector('#login-body');
    if (usePin) {
      body.innerHTML = renderPinPad();
      body.querySelectorAll('[data-key]').forEach(b => b.onclick = () => onKey(b.dataset.key));
    } else {
      body.innerHTML = `
        <form id="pw-form">
          <div class="field"><label for="l-pass">Password</label>
          <div class="input-group"><input class="input" id="l-pass" type="password" autocomplete="current-password" required />
          <button type="button" class="icon-btn toggle" data-toggle="l-pass" aria-label="Show password">${UI.icon('eye')}</button></div></div>
          <button class="btn btn-primary btn-block" type="submit" ${locked ? 'disabled' : ''}>Log in</button>
        </form>`;
      bindToggles(body);
      body.querySelector('#pw-form').onsubmit = (e) => {
        e.preventDefault();
        verify(body.querySelector('#l-pass').value === user.password);
      };
    }
    app.querySelectorAll('[data-mode]').forEach(b => b.onclick = () => {
      Storage.set('loginMode', b.dataset.mode);
      location.reload();
    });
  }

  function onKey(k) {
    if (Date.now() < lockedUntil) return;
    if (k === 'del') pin = pin.slice(0, -1);
    else if (k === 'bio') { UI.toast('Biometric login is available on supported devices.'); return; }
    else if (pin.length < 4) pin += k;
    draw();
    if (pin.length === 4) {
      verify(pin === user.pin);
      pin = '';
    }
  }

  function verify(ok) {
    if (ok) {
      attempts = 0;
      Storage.set('attempts', 0);
      State.login();
      UI.toast('Logged in securely.', 'success');
      Router.go('dashboard');
      return;
    }
    attempts++;
    Storage.set('attempts', attempts);
    if (attempts >= 5) {
      lockedUntil = Date.now() + 15 * 60000;
      Storage.set('lockedUntil', lockedUntil);
      attempts = 0;
    }
    UI.toast('Incorrect credentials. Please try again.', 'error');
    draw();
  }

  draw();
});

Router.register('forgot', (app) => {
  app.innerHTML = `
    <div class="auth-wrap">
      <form class="auth-card" id="fp-form">
        <h2>Reset password</h2>
        <p class="sub">We will send a verification code to your registered mobile number.</p>
        <div class="field"><label for="fp-mobile">Mobile number</label>
          <input class="input" id="fp-mobile" value="${UI.esc(State.user().mobile)}" inputmode="tel" required /></div>
        <div class="field"><label for="fp-new">New password</label>
          <input class="input" id="fp-new" type="password" minlength="8" autocomplete="new-password" required /></div>
        <div class="field"><label for="fp-code">OTP code</label>
          <input class="input" id="fp-code" inputmode="numeric" maxlength="6" placeholder="123456" required /></div>
        <div class="error-text" id="fp-err"></div>
        <button class="btn btn-primary btn-block" type="submit">Reset password</button>
        <div class="auth-links"><a class="link" href="#/login">Back to login</a></div>
      </form>
    </div>`;
  app.querySelector('#fp-form').onsubmit = async (e) => {
    e.preventDefault();
    const err = app.querySelector('#fp-err');
    const newPass = app.querySelector('#fp-new').value;
    try {
      await MockAPI.verifyOTP(app.querySelector('#fp-code').value);
      if (newPass.length < 8) throw new Error('Password must be at least 8 characters.');
      State.saveUser({ password: newPass });
      UI.toast('Password updated. Please log in.', 'success');
      Router.go('login');
    } catch (ex) {
      err.textContent = ex.message;
    }
  };
});

// Helpers shared by the auth screens.
function bindToggles(root) {
  root.querySelectorAll('[data-toggle]').forEach(btn => {
    btn.onclick = () => {
      const input = root.querySelector('#' + btn.dataset.toggle);
      const show = input.type === 'password';
      input.type = show ? 'text' : 'password';
      btn.innerHTML = UI.icon(show ? 'eyeOff' : 'eye');
    };
  });
}
function showErrors(root, errs) {
  Object.entries(errs).forEach(([k, msg]) => {
    const el = root.querySelector(`[data-err="${k}"]`);
    if (el) el.textContent = msg;
  });
}