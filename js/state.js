// Central app state. Everything persists in localStorage through Storage.
const State = (() => {
  const DEFAULT_USER = {
    name: 'Ayesha Khan',
    mobile: '03001234567',
    email: 'ayesha@example.com',
    accountNo: '0123456789012',
    walletId: 'NP-7782-1190',
    cnicStatus: 'Pending',
    kycStatus: 'Incomplete',
    pin: '1234',
    password: 'password123',
    isAdmin: false
  };

  function seedTransactions() {
    const d = days => new Date(Date.now() - days * 864e5).toISOString();
    return [
      { id: 'TX1001', type: 'receive', title: 'Salary - Acme Pvt Ltd', amount: 85000, direction: 'in', status: 'Completed', date: d(1) },
      { id: 'TX1002', type: 'send', title: 'Sent to Bilal Ahmed', amount: 2500, direction: 'out', status: 'Completed', date: d(2) },
      { id: 'TX1003', type: 'bill', title: 'K-Electric Bill', amount: 3120, direction: 'out', status: 'Completed', date: d(3) },
      { id: 'TX1004', type: 'recharge', title: 'Jazz Weekly Max', amount: 150, direction: 'out', status: 'Completed', date: d(4) },
      { id: 'TX1005', type: 'add', title: 'Added from HBL ****4421', amount: 10000, direction: 'in', status: 'Completed', date: d(6) },
      { id: 'TX1006', type: 'withdraw', title: 'Withdraw to UBL', amount: 5000, direction: 'out', status: 'Pending', date: d(7) }
    ];
  }

  return {
    user() { return Storage.get('user', DEFAULT_USER); },
    saveUser(patch) { Storage.set('user', { ...this.user(), ...patch }); },
    isLoggedIn() { return Storage.get('session', false) === true; },
    login() { Storage.set('session', true); },
    logout() { Storage.set('session', false); },
    registered() { return Storage.get('registered', false) === true; },
    setRegistered() { Storage.set('registered', true); },
    balance() { return Storage.get('balance', 48250); },
    setBalance(v) { Storage.set('balance', Math.round(v * 100) / 100); },
    hidden() { return Storage.get('hideBalance', false); },
    toggleHidden() { Storage.set('hideBalance', !this.hidden()); },
    transactions() {
      let tx = Storage.get('transactions', null);
      if (!tx) { tx = seedTransactions(); Storage.set('transactions', tx); }
      return tx;
    },
    addTransaction(tx) {
      const list = this.transactions();
      const row = { id: MockAPI.newTxId(), date: MockAPI.now(), status: 'Completed', ...tx };
      list.unshift(row);
      Storage.set('transactions', list);
      return row;
    },
    bills() { return Storage.get('savedBills', []); },
    saveBill(bill) {
      const list = this.bills().filter(b => b.consumerNo !== bill.consumerNo);
      list.unshift(bill);
      Storage.set('savedBills', list.slice(0, 6));
    },
    beneficiaries() {
      return Storage.get('beneficiaries', [
        { name: 'Bilal Ahmed', handle: '03219876543' },
        { name: 'Sara Malik', handle: '03335550011' },
        { name: 'Hamza Ali', handle: '03451112233' }
      ]);
    }
  };
})();