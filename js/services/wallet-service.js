// Wallet service: the only place the UI should move money.
// Validates limits, applies fees, posts balanced ledger journals and
// keeps the cached balance in sync with the ledger.
const WalletService = (() => {
  const DAILY_LIMIT_PAISA = 20000000;   // PKR 200,000
  const SINGLE_MAX_PAISA = 50000000;    // PKR 500,000 per deposit

  const walletAccount = () => 'wallet:' + State.user().walletId;

  function syncBalance() {
    // Keep the UI balance equal to the ledger balance.
    State.setBalance(Money.toPKR(Ledger.balanceOf(walletAccount())));
  }

  function bootstrap() {
    // First run: seed the ledger with the opening balance so the books balance.
    if (Ledger.entries().length === 0) {
      const opening = Money.toPaisa(State.balance());
      Ledger.post({
        journalId: 'OPENING',
        lines: [
          { account: 'system:opening', direction: 'debit', amount: opening },
          { account: walletAccount(), direction: 'credit', amount: opening }
        ],
        description: 'Opening balance'
      });
    }
    syncBalance();
  }

  function sentToday() {
    const today = new Date().toDateString();
    return State.transactions()
      .filter(t => t.direction === 'out' && new Date(t.date).toDateString() === today)
      .reduce((s, t) => s + Money.toPaisa(t.amount), 0);
  }

  // Common path: deposit (cash-in) into the wallet.
  function deposit({ amountPKR, source, idempotencyKey }) {
    const amt = Money.toPaisa(amountPKR);
    if (amt < 1000) throw new Error('Minimum deposit is PKR 10.');
    if (amt > SINGLE_MAX_PAISA) throw new Error('Maximum single deposit is PKR 500,000.');
    const res = Ledger.post({
      idempotencyKey,
      description: 'Deposit from ' + source,
      lines: [
        { account: 'system:cash-in', direction: 'debit', amount: amt },
        { account: walletAccount(), direction: 'credit', amount: amt }
      ]
    });
    if (!res.duplicate) {
      syncBalance();
      State.addTransaction({ type: 'add', title: 'Added from ' + source, amount: amountPKR, direction: 'in' });
    }
    return res;
  }

  // Common path: wallet-to-anyone payment (transfer, bill, recharge, withdrawal).
  function pay({ amountPKR, feeless = false, kind, title, counterAccount, idempotencyKey, status = 'Completed' }) {
    const amt = Money.toPaisa(amountPKR);
    if (amt < 1000) throw new Error('Minimum amount is PKR 10.');
    const fee = feeless ? 0 : (kind === 'withdraw' ? Money.withdrawFeePaisa(amt) : Money.feePaisa(amt));
    const total = amt + fee;
    if (sentToday() + amt > DAILY_LIMIT_PAISA) throw new Error('Daily limit of PKR 200,000 exceeded.');
    if (Ledger.balanceOf(walletAccount()) < total) throw new Error('Insufficient balance for amount plus fee.');

    const lines = [{ account: walletAccount(), direction: 'debit', amount: total }];
    lines.push({ account: counterAccount || 'system:settlement', direction: 'credit', amount: amt });
    if (fee > 0) lines.push({ account: 'system:fee-revenue', direction: 'credit', amount: fee });

    const res = Ledger.post({ idempotencyKey, lines, description: title });
    if (!res.duplicate) {
      syncBalance();
      State.addTransaction({ type: kind, title, amount: amountPKR, direction: 'out', status });
    }
    return { ...res, fee: Money.toPKR(fee), total: Money.toPKR(total) };
  }

  return { bootstrap, deposit, pay, syncBalance, walletAccount, DAILY_LIMIT_PAISA };
})();