// Send money wizard: recipient, amount, review, PIN confirmation, receipt.
// Money movement goes through WalletService so limits and the ledger apply.
Router.register('transfer', (app) => {
  const params = new URLSearchParams((location.hash.split('?')[1]) || '');
  const state = {
    step: 1,
    mode: params.get('mode') === 'bank' ? 'bank' : 'wallet',
    to: params.get('to') || '',
    recipient: null,
    amount: '',
    bank: MockAPI.BANKS[0].id,
    note: ''
  };
  const steps = ['Recipient', 'Amount', 'Review', 'Confirm'];

  function draw() {
    const pct = s => `<div class="step ${s < state.step ? 'done' : s === state.step ? 'current' : ''}"></div>`;
    app.innerHTML = `
      <header class="topbar">
        <div class="row-between" style="width:100%">
          <a class="icon-btn" href="#/dashboard" aria-label="Back">${UI.icon('arrowLeft')}</a>
          <strong>Send money</strong><span style="width:40px"></span>
        </div>
      </header>
      <main class="screen" style="max-width:640px">
        <div class="steps">${steps.map((_, i) => pct(i + 1)).join('')}</div>
        <p class="small muted">Step ${state.step} of 4 · ${steps[state.step - 1]}</p>
        <div class="card mt" id="wiz"></div>
      </main>`;
    const wiz = app.querySelector('#wiz');
    [stepRecipient, stepAmount, stepReview, stepConfirm][state.step - 1](wiz);
  }

  function stepRecipient(el) {
    el.innerHTML = `
      <h2 style="font-size:1.2rem;margin-bottom:14px">Who are you sending to?</h2>
      <div class="seg" role="tablist">
        <button class="${state.mode === 'wallet' ? 'active' : ''}" data-mode="wallet">Wallet / Mobile</button>
        <button class="${state.mode === 'bank' ? 'active' : ''}" data-mode="bank">Bank account</button>
      </div>
      ${state.mode === 'bank' ? `
        <div class="field"><label for="bank">Bank</label>
          <select class="input" id="bank">${MockAPI.BANKS.map(b => `<option value="${b.id}" ${b.id === state.bank ? 'selected' : ''}>${b.name}</option>`).join('')}</select></div>` : ''}
      <div class="field"><label for="to">${state.mode === 'bank' ? 'IBAN or account number' : 'Mobile, wallet ID or CNIC'}</label>
        <input class="input" id="to" value="${UI.esc(state.to)}" inputmode="text" placeholder="${state.mode === 'bank' ? 'PK00 NOVA 0000 0000' : '03XXXXXXXXX'}" /></div>
      <div class="error-text" id="to-err"></div>
      <p class="small muted" style="margin-bottom:14px">Favorites</p>
      <div class="scroll-x" style="margin-bottom:14px">
        ${State.beneficiaries().map(b => `<button class="stat btn-ghost" data-fav="${UI.esc(b.handle)}" style="border:0;cursor:pointer;display:flex;gap:8px;align-items:center"><span class="avatar" style="width:32px;height:32px;font-size:.8rem">${Fmt.initials(b.name)}</span>${UI.esc(b.name.split(' ')[0])}</button>`).join('')}
      </div>
      <button class="btn btn-primary btn-block" id="next">Validate & continue</button>`;
    el.querySelectorAll('[data-mode]').forEach(b => b.onclick = () => { state.mode = b.dataset.mode; state.to = ''; draw(); });
    el.querySelectorAll('[data-fav]').forEach(b => b.onclick = () => { state.to = b.dataset.fav; draw(); });
    el.querySelector('#next').onclick = async () => {
      const to = el.querySelector('#to').value.trim();
      const errEl = el.querySelector('#to-err');
      state.to = to;
      if (to.replace(/\D/g, '').length < 10) { errEl.textContent = 'Enter a valid mobile, wallet ID or account.'; return; }
      const btn = el.querySelector('#next');
      btn.disabled = true; btn.textContent = 'Validating...';
      try {
        state.recipient = await MockAPI.validateRecipient(to);
        state.step = 2; draw();
      } catch (e) {
        errEl.textContent = e.message; btn.disabled = false; btn.textContent = 'Validate & continue';
      }
    };
  }

  function stepAmount(el) {
    const fee = Money.toPKR(Money.feePaisa(Money.toPaisa(Number(state.amount) || 0)));
    el.innerHTML = `
      <div class="row-between" style="margin-bottom:14px">
        <div><p class="small muted">Sending to</p><strong>${UI.esc(state.recipient.name)}</strong><p class="small muted">${UI.esc(state.recipient.handle)}</p></div>
        <div class="avatar lg">${Fmt.initials(state.recipient.name)}</div>
      </div>
      <div class="field"><label for="amt">Amount (PKR)</label>
        <input class="input mono" id="amt" type="number" min="10" step="1" value="${state.amount}" placeholder="0" style="font-size:1.6rem;font-weight:800" /></div>
      <div class="error-text" id="amt-err"></div>
      <p class="small muted">Available: ${Fmt.pkr(State.balance())} · Daily limit ₨ 200,000</p>
      <div class="summary mt"><div class="row"><span>Transfer fee (0.5%, min ₨10)</span><span id="fee">${Fmt.pkr(fee)}</span></div>
        <div class="row total"><span>Total debit</span><span id="total">${Fmt.pkr((Number(state.amount) || 0) + fee)}</span></div></div>
      <div class="field mt"><label for="note">Note (optional)</label><input class="input" id="note" maxlength="60" value="${UI.esc(state.note)}" /></div>
      <div class="grid grid-2 mt" style="gap:10px">
        <button class="btn btn-ghost" id="back">Back</button>
        <button class="btn btn-primary" id="next">Review</button>
      </div>`;
    const amt = el.querySelector('#amt');
    amt.oninput = () => {
      const v = Number(amt.value) || 0;
      const f = Money.toPKR(Money.feePaisa(Money.toPaisa(v)));
      el.querySelector('#fee').textContent = Fmt.pkr(f);
      el.querySelector('#total').textContent = Fmt.pkr(v + f);
    };
    el.querySelector('#back').onclick = () => { state.step = 1; draw(); };
    el.querySelector('#next').onclick = () => {
      const v = Number(amt.value);
      const err = el.querySelector('#amt-err');
      if (!v || v < 10) { err.textContent = 'Minimum transfer is ₨ 10.'; amt.classList.add('invalid'); return; }
      const total = v + Money.toPKR(Money.feePaisa(Money.toPaisa(v)));
      if (total > State.balance()) { err.textContent = 'Insufficient balance for this amount plus fee.'; return; }
      if (v > 200000) { err.textContent = 'Daily limit of ₨ 200,000 exceeded.'; return; }
      state.amount = v;
      state.note = el.querySelector('#note').value.trim();
      state.step = 3; draw();
    };
  }

  function stepReview(el) {
    const v = Number(state.amount);
    const fee = Money.toPKR(Money.feePaisa(Money.toPaisa(v)));
    el.innerHTML = `
      <h2 style="font-size:1.2rem;margin-bottom:14px">Review transfer</h2>
      <div class="summary">
        <div class="row"><span class="muted">Recipient</span><strong>${UI.esc(state.recipient.name)}</strong></div>
        <div class="row"><span class="muted">Account / mobile</span><span>${UI.esc(state.recipient.handle)}</span></div>
        <div class="row"><span class="muted">Amount</span><span>${Fmt.pkr(v)}</span></div>
        <div class="row"><span class="muted">Fee</span><span>${Fmt.pkr(fee)}</span></div>
        <div class="row total"><span>Total</span><span>${Fmt.pkr(v + fee)}</span></div>
      </div>
      ${state.note ? `<p class="small muted mt">Note: ${UI.esc(state.note)}</p>` : ''}
      <div class="grid grid-2 mt" style="gap:10px">
        <button class="btn btn-ghost" id="back">Edit</button>
        <button class="btn btn-primary" id="next">Confirm & pay</button>
      </div>`;
    el.querySelector('#back').onclick = () => { state.step = 2; draw(); };
    el.querySelector('#next').onclick = () => { state.step = 4; draw(); };
  }

  function stepConfirm(el) {
    let pin = '';
    const user = State.user();
    const v = Number(state.amount);
    el.innerHTML = `
      <div style="text-align:center">
        <h2 style="font-size:1.2rem">Enter your PIN</h2>
        <p class="small muted">Authorize sending ${Fmt.pkr(v)} to ${UI.esc(state.recipient.name)}</p>
        <div class="pin-dots">${[0,1,2,3].map(() => '<span></span>').join('')}</div>
        <div class="pin-pad">
          ${[1,2,3,4,5,6,7,8,9].map(n => `<button data-k="${n}">${n}</button>`).join('')}
          <span></span><button data-k="0">0</button><button data-k="del">⌫</button>
        </div>
        <button class="btn btn-ghost btn-block mt" id="back">Cancel</button>
      </div>`;
    const paint = () => el.querySelectorAll('.pin-dots span').forEach((s, i) => s.classList.toggle('on', i < pin.length));
    el.querySelectorAll('[data-k]').forEach(b => b.onclick = () => {
      if (b.dataset.k === 'del') pin = pin.slice(0, -1);
      else if (pin.length < 4) pin += b.dataset.k;
      paint();
      if (pin.length === 4) {
        if (pin !== user.pin) { UI.toast('Incorrect PIN.', 'error'); pin = ''; paint(); return; }
        processPayment();
      }
    });
    el.querySelector('#back').onclick = () => { state.step = 3; draw(); };

    async function processPayment() {
      el.innerHTML = `<div class="empty"><div class="avatar lg" style="margin:0 auto 14px"></div><p>Processing secure transfer...</p><div class="skeleton" style="margin-top:14px"></div></div>`;
      try {
        const key = 'xfer-' + MockAPI.newTxId();
        await MockAPI.processPayment({ balance: State.balance(), total: v });
        const res = WalletService.pay({
          amountPKR: v,
          kind: 'send',
          title: `Sent to ${state.recipient.name}`,
          idempotencyKey: key
        });
        Notifications.push('money-sent', 'Money sent', `${Fmt.pkr(v)} sent to ${state.recipient.name}.`);
        showReceipt(v, res.fee);
      } catch (e) {
        el.innerHTML = `<div class="error-box">${UI.esc(e.message)}</div><button class="btn btn-primary btn-block" id="retry">Try again</button>`;
        el.querySelector('#retry').onclick = () => { state.step = 3; draw(); };
      }
    }
  }

  function showReceipt(amount, fee) {
    const wiz = app.querySelector('#wiz');
    const txId = State.transactions()[0].id;
    wiz.innerHTML = `
      <div class="success-wrap">
        <div class="check-circle"><svg viewBox="0 0 52 52"><path d="M14 27l8 8 16-18"/></svg></div>
        <h2 style="font-size:1.3rem">Transfer successful</h2>
        <p class="muted">${Fmt.pkr(amount)} sent to ${UI.esc(state.recipient.name)}</p>
      </div>
      <div class="summary mt">
        <div class="row"><span class="muted">Transaction ID</span><span class="mono">${txId}</span></div>
        <div class="row"><span class="muted">Date</span><span>${Fmt.dateTime(MockAPI.now())}</span></div>
        <div class="row"><span class="muted">Fee</span><span>${Fmt.pkr(fee)}</span></div>
        <div class="row total"><span>Total paid</span><span>${Fmt.pkr(amount + fee)}</span></div>
      </div>
      <div class="grid grid-2 mt" style="gap:10px">
        <button class="btn btn-ghost" id="share">Share receipt</button>
        <a class="btn btn-primary" href="#/dashboard">Done</a>
      </div>`;
    wiz.querySelector('#share').onclick = () => UI.toast('Receipt copied for sharing.', 'success');
  }

  draw();
});