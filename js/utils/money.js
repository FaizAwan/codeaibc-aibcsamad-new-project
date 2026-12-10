// Money helpers. All balances are stored as integer paisa (1 PKR = 100 paisa)
// so floating-point errors can never creep into financial calculations.
const Money = (() => {
  const toPaisa = (pkr) => {
    const n = Number(pkr);
    if (!Number.isFinite(n)) throw new Error('Invalid amount.');
    return Math.round(n * 100);
  };
  const toPKR = (paisa) => Math.round(paisa) / 100;
  return {
    toPaisa,
    toPKR,
    // Transfer fee: 0.5% of amount, minimum PKR 10, computed in paisa.
    feePaisa(amountPaisa) {
      return Math.max(1000, Math.round(amountPaisa * 0.005));
    },
    // Withdrawal fee: 1% of amount, minimum PKR 15.
    withdrawFeePaisa(amountPaisa) {
      return Math.max(1500, Math.round(amountPaisa * 0.01));
    }
  };
})();