// In-app notification center backed by localStorage. Real delivery
// (email / SMS / push) is handled by the Django notifications app.
const Notifications = (() => {
  const KEY = 'notifications';
  const list = () => Storage.get(KEY, []);
  const save = (items) => Storage.set(KEY, items.slice(0, 100));

  return {
    all() { return list(); },
    unreadCount() { return list().filter(n => !n.read).length; },
    push(type, title, body) {
      const items = list();
      items.unshift({ id: MockAPI.newTxId('N'), type, title, body, read: false, at: MockAPI.now() });
      save(items);
    },
    markAllRead() {
      save(list().map(n => ({ ...n, read: true })));
    },
    seedIfEmpty() {
      if (list().length) return;
      this.push('promo', '2x cashback on bills', 'Valid this weekend on all utility bills.');
      this.push('security', 'New login detected', 'Your account was accessed from a known device.');
    }
  };
})();