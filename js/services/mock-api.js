// Mock backend. Every method returns a Promise so swapping in real fetch() calls later is trivial.
// Replace the bodies with fetch('/api/...') when a Node/PHP + MySQL backend is available.
const MockAPI = (() => {
  const delay = (ms = 500) => new Promise(r => setTimeout(r, ms));
  const uid = (p = 'TX') => p + Math.random().toString(36).slice(2, 10).toUpperCase();
  const now = () => new Date().toISOString();

  const BANKS = [
    { id: 'hbl', name: 'HBL', color: '#0F5132' },
    { id: 'ubl', name: 'UBL', color: '#1D4ED8' },
    { id: 'mcb', name: 'MCB', color: '#9A3412' },
    { id: 'meezan', name: 'Meezan', color: '#7C2D12' },
    { id: 'alfalah', name: 'Bank Alfalah', color: '#B91C1C' },
    { id: 'nbp', name: 'NBP', color: '#065F46' }
  ];
  const TELCOS = [
    { id: 'jazz', name: 'Jazz', color: '#DC2626' },
    { id: 'zong', name: 'Zong', color: '#16A34A' },
    { id: 'telenor', name: 'Telenor', color: '#0284C7' },
    { id: 'ufone', name: 'Ufone', color: '#EA580C' }
  ];
  const BILLERS = {
    electricity: ['K-Electric', 'LESCO', 'IESCO', 'MEPCO', 'HESCO'],
    gas: ['SNGPL', 'SSGC'],
    water: ['WASA Lahore', 'WASA Karachi'],
    internet: ['PTCL Broadband', 'StormFiber', 'Nayatel'],
    education: ['Beaconhouse', 'The City School', 'LUMS'],
    government: ['FBR Tax', 'Traffic Challan', 'NADRA Service']
  };
  const PACKAGES = {
    jazz: [
      { id: 'j1', name: 'Daily Super', type: 'Internet', price: 30, data: '1.5 GB', validity: '1 day', category: 'Daily' },
      { id: 'j2', name: 'Weekly Max', type: 'Internet', price: 150, data: '14 GB', validity: '7 days', category: 'Weekly' },
      { id: 'j3', name: 'Monthly Mega', type: 'Hybrid', price: 499, data: '60 GB + 1000 min', validity: '30 days', category: 'Monthly' },
      { id: 'j4', name: 'Call Bundle', type: 'Call', price: 100, data: '1000 min', validity: '7 days', category: 'Calls' }
    ],
    zong: [
      { id: 'z1', name: 'Daily Plus', type: 'Internet', price: 35, data: '2 GB', validity: '1 day', category: 'Daily' },
      { id: 'z2', name: 'Monthly Hybrid', type: 'Hybrid', price: 520, data: '50 GB + 800 min', validity: '30 days', category: 'Monthly' },
      { id: 'z3', name: 'SMS Pack', type: 'SMS', price: 50, data: '1000 SMS', validity: '30 days', category: 'SMS' }
    ],
    telenor: [
      { id: 't1', name: 'Daily Lite', type: 'Internet', price: 25, data: '1 GB', validity: '1 day', category: 'Daily' },
      { id: 't2', name: 'Monthly Pro', type: 'Hybrid', price: 480, data: '45 GB + 500 min', validity: '30 days', category: 'Monthly' }
    ],
    ufone: [
      { id: 'u1', name: 'Weekly Data', type: 'Internet', price: 120, data: '10 GB', validity: '7 days', category: 'Weekly' },
      { id: 'u2', name: 'Call Pack', type: 'Call', price: 90, data: '800 min', validity: '7 days', category: 'Calls' }
    ]
  };

  const FEE = amount => Math.max(10, Math.round(amount * 0.005 * 100) / 100); // 0.5% min PKR 10

  return {
    BANKS, TELCOS, BILLERS, PACKAGES,
    fee: FEE,

    async sendOTP(contact) {
      await delay(700);
      return { ok: true, message: `Demo OTP sent to ${contact}. Use 123456.` };
    },
    async verifyOTP(code) {
      await delay(400);
      if (code !== '123456') throw new Error('Incorrect OTP. Hint: 123456');
      return { ok: true };
    },
    async validateRecipient(query) {
      await delay(700);
      const clean = String(query).replace(/\D/g, '');
      if (clean.length < 10) throw new Error('Enter a valid mobile number, account or CNIC.');
      return {
        name: 'Ayesha Khan',
        handle: query,
        network: 'NOVAPAY',
        verified: true
      };
    },
    async getRates() { await delay(200); return { usdPkr: 280.4 }; },
    async fetchBill(biller, consumerNo) {
      await delay(900);
      if (!consumerNo || consumerNo.length < 6) throw new Error('Consumer number not found.');
      return {
        biller, consumerNo,
        name: 'Muhammad Bilal',
        amount: 1450 + (consumerNo.length * 37) % 2000,
        dueDate: new Date(Date.now() + 6 * 864e5).toISOString().slice(0, 10),
        status: 'Unpaid'
      };
    },
    async processPayment(payload) {
      await delay(1000);
      if (payload.balance < payload.total) throw new Error('Insufficient balance.');
      return { txId: uid(), status: 'success', at: now() };
    },
    newTxId: uid,
    now
  };
})();