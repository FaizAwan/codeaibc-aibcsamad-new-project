// Double-entry ledger. Every money movement is written as a balanced
// transaction (debits == credits). Balances are derived from entries,
// never edited directly. Entries are append-only (immutable).
const Ledger = (() => {
  const KEY = 'entries';
  const IDEMP_KEY = 'idempotency';

  function entries() {
    return Storage.get(KEY, []);
  }

  // Account balances in paisa. Wallet accounts are "wallet:<id>", system
  // accounts are "system:<name>" (e.g. cash-in clearing, fee revenue).
  function balanceOf(account) {
    return entries().reduce((sum, e) => {
      if (e.account !== account) return sum;
      return sum + (e.direction === 'credit' ? e.amount : -e.amount);
    }, 0);
  }

  // Post a balanced journal. Throws if debits and credits do not match.
  // idempotencyKey prevents the same request being posted twice.
  function post({ journalId, idempotencyKey, lines, description }) {
    if (!lines || lines.length < 2) throw new Error('Journal needs at least two lines.');
    const debit = lines.filter(l => l.direction === 'debit').reduce((s, l) => s + l.amount, 0);
    const credit = lines.filter(l => l.direction === 'credit').reduce((s, l) => s + l.amount, 0);
    if (debit !== credit) throw new Error('Unbalanced journal: debits must equal credits.');
    if (lines.some(l => !Number.isInteger(l.amount) || l.amount <= 0)) {
      throw new Error('Ledger amounts must be positive integers in paisa.');
    }

    if (idempotencyKey) {
      const seen = Storage.get(IDEMP_KEY, {});
      if (seen[idempotencyKey]) return { duplicate: true, journalId: seen[idempotencyKey] };
    }

    // Overdraft guard: a wallet line that would drop below zero is rejected.
    lines.forEach(l => {
      if (l.direction === 'debit' && l.account.startsWith('wallet:')) {
        if (balanceOf(l.account) < l.amount) throw new Error('Insufficient balance.');
      }
    });

    const id = journalId || MockAPI.newTxId();
    const at = MockAPI.now();
    const all = entries();
    lines.forEach(l => all.push({ journalId: id, account: l.account, direction: l.direction, amount: l.amount, description, at }));
    Storage.set(KEY, all);

    if (idempotencyKey) {
      const seen = Storage.get(IDEMP_KEY, {});
      seen[idempotencyKey] = id;
      Storage.set(IDEMP_KEY, seen);
    }
    return { duplicate: false, journalId: id };
  }

  return { entries, balanceOf, post };
})();