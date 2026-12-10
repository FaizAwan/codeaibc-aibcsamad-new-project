// Notification center: list, read/unread status, mark all as read.
Router.register('notifications', (app) => {
  Notifications.seedIfEmpty();

  function draw() {
    const items = Notifications.all();
    app.innerHTML = `
      <header class="topbar">
        <div class="row-between" style="width:100%">
          <a class="icon-btn" href="#/dashboard" aria-label="Back">${UI.icon('arrowLeft')}</a>
          <strong>Notifications</strong>
          <button class="btn btn-ghost btn-sm" id="mark-all">Mark all read</button>
        </div>
      </header>
      <main class="screen">
        <div class="page-head"><h1>Notification center</h1><p>${Notifications.unreadCount()} unread</p></div>
        <section class="card">
          ${items.length ? `<div class="list">${items.map(n => `
            <div class="list-item">
              <div class="avatar">${UI.icon(n.type === 'security' ? 'shield' : n.type === 'promo' ? 'gift' : 'bell')}</div>
              <div class="tx-main">
                <div class="tx-title">${UI.esc(n.title)} ${n.read ? '' : '<span class="pill success">New</span>'}</div>
                <div class="muted small">${UI.esc(n.body)}</div>
                <div class="muted small">${Fmt.dateTime(n.at)}</div>
              </div>
            </div>`).join('')}</div>`
          : `<div class="empty"><div class="ei">${UI.icon('bell')}</div><p>No notifications yet.</p></div>`}
        </section>
      </main>
      <nav class="bottomnav" aria-label="Main">
        <a href="#/dashboard" data-nav="dashboard">${UI.icon('home')}Home</a>
        <a href="#/transfer" data-nav="transfer">${UI.icon('send')}Send</a>
        <a href="#/wallet" data-nav="wallet">${UI.icon('wallet')}Wallet</a>
        <a href="#/bills" data-nav="bills">${UI.icon('bill')}Bills</a>
        <a href="#/profile" data-nav="profile">${UI.icon('user')}Profile</a>
      </nav>`;
    app.querySelector('#mark-all').onclick = () => { Notifications.markAllRead(); draw(); };
  }

  draw();
});