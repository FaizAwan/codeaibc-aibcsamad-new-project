const Fmt = {
  pkr(n, opts = {}) {
    const v = Number(n) || 0;
    const digits = opts.decimals ?? (Number.isInteger(v) ? 0 : 2);
    return '₨ ' + v.toLocaleString('en-PK', { minimumFractionDigits: digits, maximumFractionDigits: digits });
  },
  date(iso) {
    const d = new Date(iso);
    return d.toLocaleDateString('en-PK', { day: '2-digit', month: 'short', year: 'numeric' });
  },
  time(iso) {
    return new Date(iso).toLocaleTimeString('en-PK', { hour: '2-digit', minute: '2-digit' });
  },
  dateTime(iso) { return this.date(iso) + ' · ' + this.time(iso); },
  maskAccount(acc) { return '•••• ' + String(acc).slice(-4); },
  initials(name = '') {
    return name.split(' ').filter(Boolean).slice(0, 2).map(p => p[0].toUpperCase()).join('') || 'NP';
  },
  greeting() {
    const h = new Date().getHours();
    if (h < 12) return 'Good morning';
    if (h < 17) return 'Good afternoon';
    return 'Good evening';
  }
};