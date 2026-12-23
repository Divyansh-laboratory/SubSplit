import { calculateVaultDaysLeft } from '../utils/calendar.js';

// Helper to mask financial IDs (UPI VPAs, transaction refs, card tokens) to last 4 chars
export function maskFinancialId(id) {
  if (!id) return '';
  const str = String(id).trim();
  if (str.length <= 4) return str;
  const last4 = str.slice(-4);
  return '•••• ' + last4;
}

export const INITIAL_DEFAULT_VAULTS = [
  {
    id: 'netflix',
    name: 'Netflix Premium',
    category: 'Streaming',
    totalCost: 649,
    period: 'month',
    splitModel: 'equal',
    daysLeftText: '4d left',
    daysLeft: 4,
    renewalDate: '2026-10-02',
    billingCycle: 'monthly',
    timezone: 'Asia/Kolkata',
    grace_period_days: 2, // Owner configurable grace period
    ownerId: 'user-alex',
    paidFraction: '2/3',
    progressPercent: 75,
    progressColor: '#2FBE7B',
    members: [
      { 
        id: 'm1', 
        userId: 'user-alex',
        name: 'Alex', 
        initial: 'A', 
        bg: '#2FBE7B', 
        status: 'Paid', 
        statusDate: 'Paid Sep 22', 
        share: 162, 
        amountPaid: 162,
        hasStreak: true,
        streakCount: 12,
        paymentRef: maskFinancialId('UPI983427189042') 
      },
      { 
        id: 'm2', 
        userId: 'user-sam',
        name: 'Sam', 
        initial: 'S', 
        bg: '#F0A93B', 
        status: 'Pending', 
        statusDate: 'Reminder sent', 
        share: 162, 
        amountPaid: 0,
        hasStreak: false,
        streakCount: 2,
        overdueDays: 3 // Greater than grace_period_days (2)
      },
      { 
        id: 'm3', 
        userId: 'user-jordan',
        name: 'Jordan', 
        initial: 'J', 
        bg: '#63728A', 
        status: 'Paid', 
        statusDate: 'Paid Sep 21', 
        share: 162, 
        amountPaid: 162,
        hasStreak: true,
        streakCount: 9,
        paymentRef: maskFinancialId('UPI887239104921')
      }
    ],
    pendingInvites: [],
    standbyPool: [
      { id: 'sb1', userId: 'user-taylor', name: 'Taylor', email: 'taylor@gmail.com', joinedAt: 'Sep 22', preAuth: true, acceptedInvite: true },
      { id: 'sb2', userId: 'user-arjun', name: 'Arjun', email: 'arjun@gmail.com', joinedAt: 'Sep 23', preAuth: true, acceptedInvite: true }
    ],
    standbyHistory: [],
    transactions: [
      { id: 'txn-init-1', vaultId: 'netflix', memberId: 'm1', memberName: 'Alex', type: 'contribution', amount: 162, timestamp: '2026-09-22T10:30:00Z', paymentRef: maskFinancialId('UPI983427189042') },
      { id: 'txn-init-2', vaultId: 'netflix', memberId: 'm3', memberName: 'Jordan', type: 'contribution', amount: 162, timestamp: '2026-09-21T14:15:00Z', paymentRef: maskFinancialId('UPI887239104921') }
    ],
    auditLog: [],
    replacementBanner: null,
    governancePoll: {
      id: 'poll-netflix-1',
      question: 'Upgrade to 4K Ultra HD Plan next cycle?',
      description: 'Upgrades streaming quality from 1080p to 4K + HDR for all 4 accounts (+₹150/mo total, ~₹38/member).',
      proposedCost: 799,
      endsInDays: 3,
      createdAt: '2026-09-26',
      options: [
        { id: 'opt-yes', label: 'Yes, upgrade to 4K UHD (+₹38/mo each)', votes: ['user-alex', 'user-jordan'] },
        { id: 'opt-no', label: 'No, stay on current Standard plan', votes: ['user-sam'] }
      ],
      resolved: false
    }
  },
  {
    id: 'spotify',
    name: 'Spotify Family',
    category: 'Music',
    totalCost: 179,
    period: 'month',
    splitModel: 'equal',
    daysLeftText: '11d left',
    daysLeft: 11,
    renewalDate: '2026-10-09',
    billingCycle: 'monthly',
    timezone: 'Asia/Kolkata',
    grace_period_days: 2,
    ownerId: 'user-alex',
    paidFraction: '3/3',
    progressPercent: 100,
    progressColor: '#2FBE7B',
    members: [
      { id: 'm1', userId: 'user-priya', name: 'Priya', initial: 'P', bg: '#EC4899', status: 'Paid', statusDate: 'Paid Sep 18', share: 60, amountPaid: 60, hasStreak: true, streakCount: 6, paymentRef: maskFinancialId('UPI829104819034') },
      { id: 'm2', userId: 'user-manav', name: 'Manav', initial: 'M', bg: '#F0A93B', status: 'Paid', statusDate: 'Paid Sep 19', share: 60, amountPaid: 60, hasStreak: true, streakCount: 5, paymentRef: maskFinancialId('UPI910284710291') },
      { id: 'm3', userId: 'user-tanvi', name: 'Tanvi', initial: 'T', bg: '#14B8A6', status: 'Paid', statusDate: 'Paid Sep 19', share: 59, amountPaid: 59, hasStreak: true, streakCount: 4, paymentRef: maskFinancialId('UPI718294018274') }
    ],
    pendingInvites: [],
    standbyPool: [
      { id: 'sb-spot', userId: 'user-vikram', name: 'Vikram', email: 'vikram@gmail.com', joinedAt: 'Sep 10', preAuth: true }
    ],
    standbyHistory: [],
    transactions: [
      { id: 'txn-spot-1', vaultId: 'spotify', memberId: 'm1', memberName: 'Priya', type: 'contribution', amount: 60, timestamp: '2026-09-18T11:00:00Z', paymentRef: maskFinancialId('UPI829104819034') },
      { id: 'txn-spot-2', vaultId: 'spotify', memberId: 'm2', memberName: 'Manav', type: 'contribution', amount: 60, timestamp: '2026-09-19T09:20:00Z', paymentRef: maskFinancialId('UPI910284710291') },
      { id: 'txn-spot-3', vaultId: 'spotify', memberId: 'm3', memberName: 'Tanvi', type: 'contribution', amount: 59, timestamp: '2026-09-19T16:45:00Z', paymentRef: maskFinancialId('UPI718294018274') }
    ],
    auditLog: [],
    replacementBanner: null,
    governancePoll: {
      id: 'poll-spotify-1',
      question: 'Switch to Annual Billing for 16% discount?',
      description: 'Annual family plan saves ₹360/year total across all family members (₹298/person upfront for 12 months).',
      proposedCost: 1788,
      endsInDays: 5,
      createdAt: '2026-09-25',
      options: [
        { id: 'opt-yes', label: 'Yes, switch to annual billing (saves ₹60/person)', votes: ['user-priya'] },
        { id: 'opt-no', label: 'No, keep monthly payments (₹60/mo)', votes: [] }
      ],
      resolved: false
    }
  },
  {
    id: 'icloud',
    name: 'iCloud+ 2TB',
    category: 'Cloud Storage',
    totalCost: 299,
    period: 'month',
    splitModel: 'equal',
    daysLeftText: 'Due tmrw',
    daysLeft: 1,
    renewalDate: '2026-09-29',
    billingCycle: 'monthly',
    timezone: 'Asia/Kolkata',
    grace_period_days: 1,
    ownerId: 'user-alex',
    isWarning: true,
    paidFraction: '1/2',
    progressPercent: 50,
    progressColor: '#F0A93B',
    members: [
      { id: 'm1', userId: 'user-kunal', name: 'Kunal', initial: 'K', bg: '#14B8A6', status: 'Paid', statusDate: 'Paid Sep 24', share: 150, amountPaid: 150, hasStreak: true, streakCount: 4, paymentRef: maskFinancialId('UPI481029481029') },
      { id: 'm2', userId: 'user-ananya', name: 'Ananya', initial: 'A', bg: '#3B82F6', status: 'Partial', statusDate: 'Due tmrw', share: 149, amountPaid: 75, hasStreak: false, overdueDays: 3 }
    ],
    pendingInvites: [],
    standbyPool: [
      { id: 'sb-icloud', userId: 'user-taylor', name: 'Taylor', email: 'taylor@gmail.com', joinedAt: 'Sep 24', preAuth: true }
    ],
    standbyHistory: [],
    transactions: [
      { id: 'txn-ic-1', vaultId: 'icloud', memberId: 'm1', memberName: 'Kunal', type: 'contribution', amount: 150, timestamp: '2026-09-24T18:10:00Z', paymentRef: maskFinancialId('UPI481029481029') },
      { id: 'txn-ic-2', vaultId: 'icloud', memberId: 'm2', memberName: 'Ananya', type: 'contribution', amount: 75, timestamp: '2026-09-25T12:00:00Z', isPartial: true }
    ],
    auditLog: [],
    replacementBanner: null
  },
  {
    id: 'disney-empty',
    name: 'Disney+ Hotstar (Empty)',
    category: 'Streaming',
    totalCost: 899,
    period: 'year',
    splitModel: 'equal',
    daysLeftText: '14d left',
    daysLeft: 14,
    renewalDate: '2026-10-12',
    billingCycle: 'annual',
    timezone: 'Asia/Kolkata',
    grace_period_days: 2,
    ownerId: 'user-alex',
    paidFraction: '0 members',
    progressPercent: 0,
    progressColor: '#63728A',
    members: [], // 0 members: Demonstrates the Empty Vault Ledger State!
    pendingInvites: [],
    standbyPool: [],
    standbyHistory: [],
    transactions: [],
    auditLog: [],
    replacementBanner: null
  }
];

const cloneDefaultVaults = () => {
  const vaults = JSON.parse(JSON.stringify(INITIAL_DEFAULT_VAULTS));
  const now = new Date();
  return vaults.map((v, index) => {
    const daysOffset = index === 0 ? 14 : (index === 1 ? 21 : (index === 2 ? 30 : 45));
    const renDate = new Date(now.getFullYear(), now.getMonth(), now.getDate() + daysOffset);
    v.renewalDate = `${renDate.getFullYear()}-${String(renDate.getMonth() + 1).padStart(2, '0')}-${String(renDate.getDate()).padStart(2, '0')}`;
    const calculated = calculateVaultDaysLeft(v);
    v.daysLeft = calculated.daysLeft;
    v.daysLeftText = calculated.daysLeftText;
    return v;
  });
};

const USAGE_SPLIT_DATA = {
  title: 'Cloud Storage 2TB — usage-based split',
  subtitle: 'Total cost ₹899 • split by GB used, not headcount',
  totalCost: 899,
  planCapacityGb: 2000,
  planId: '2tb',
  members: [
    { id: 'u1', name: 'Aanya', usage: 960, color: '#2FBE7B' },
    { id: 'u2', name: 'Rohan', usage: 580, color: '#4ADE80' },
    { id: 'u3', name: 'Saanvi', usage: 280, color: '#F0A93B' },
    { id: 'u4', name: 'Kabir', usage: 180, color: '#FF6B54' }
  ]
};

export const INITIAL_ACCOUNTS = [
  {
    id: 'acc-hdfc',
    bank: 'HDFC Bank',
    name: 'Salary Savings A/c',
    accountNumber: '•••• 4120',
    type: 'savings',
    balance: 42150,
    color: '#0F2138',
    iconBg: '#0F2138',
    upiHandle: 'aanya@okhdfcbank'
  },
  {
    id: 'acc-icici-cc',
    bank: 'ICICI Bank',
    name: 'Amazon Pay Credit Card',
    accountNumber: '•••• 8821',
    type: 'credit_card',
    balance: -14820,
    limit: 150000,
    dueDate: '12 Oct 2026',
    color: '#FF6B54',
    iconBg: '#FF6B54',
    upiHandle: null
  },
  {
    id: 'acc-sbi',
    bank: 'State Bank of India',
    name: 'Emergency Fund',
    accountNumber: '•••• 9012',
    type: 'savings',
    balance: 95400,
    color: '#1F8F5C',
    iconBg: '#1F8F5C',
    upiHandle: 'aanya@oksbi'
  },
  {
    id: 'acc-paytm',
    bank: 'Paytm UPI',
    name: 'Daily Wallet & UPI',
    accountNumber: '•••• 5521',
    type: 'wallet',
    balance: 3450,
    color: '#00BAF2',
    iconBg: '#00BAF2',
    upiHandle: '9834271890@paytm'
  }
];

export const INITIAL_CATEGORY_BUDGETS = {
  'Food & Dining': 12000,
  'Shopping': 8000,
  'Travel & Commute': 5000,
  'Subscriptions': 2500,
  'Bills & Utilities': 6000,
  'Entertainment': 3000,
  'Health & Fitness': 4000,
  'General': 3000
};

export const INITIAL_SPENDS = [
  {
    id: 'sp-1',
    date: '2026-09-28',
    merchant: 'Swiggy Gourmet',
    amount: 1420,
    type: 'debit',
    category: 'Food & Dining',
    accountId: 'acc-hdfc',
    accountLabel: 'HDFC Bank ••4120',
    paymentMode: 'UPI',
    isShared: true,
    splitStatus: 'Split with Roommates',
    shareCount: 3,
    myShare: 473,
    notes: 'Dinner at Indiranagar with Rohan & Saanvi',
    refId: 'UPI-983427189'
  },
  {
    id: 'sp-2',
    date: '2026-09-28',
    merchant: 'Uber India',
    amount: 340,
    type: 'debit',
    category: 'Travel & Commute',
    accountId: 'acc-hdfc',
    accountLabel: 'HDFC Bank ••4120',
    paymentMode: 'UPI',
    isShared: false,
    notes: 'Ride to Koramangala office',
    refId: 'UPI-429184029'
  },
  {
    id: 'sp-3',
    date: '2026-09-27',
    merchant: 'Netflix Premium India',
    amount: 649,
    type: 'debit',
    category: 'Subscriptions',
    accountId: 'acc-icici-cc',
    accountLabel: 'ICICI Amazon Card ••8821',
    paymentMode: 'Credit Card',
    isShared: true,
    splitStatus: 'Managed in SubSplit Vault',
    shareCount: 4,
    myShare: 162,
    vaultId: 'netflix',
    notes: 'Monthly 4K Family Subscription Renewal',
    refId: 'CC-ICICI-8821'
  },
  {
    id: 'sp-4',
    date: '2026-09-26',
    merchant: 'Amazon India',
    amount: 2899,
    type: 'debit',
    category: 'Shopping',
    accountId: 'acc-icici-cc',
    accountLabel: 'ICICI Amazon Card ••8821',
    paymentMode: 'Credit Card',
    isShared: false,
    notes: 'Ergonomic mouse & desk lamp',
    refId: 'AMZN-991048'
  },
  {
    id: 'sp-5',
    date: '2026-09-25',
    merchant: 'Blinkit Instant Grocery',
    amount: 865,
    type: 'debit',
    category: 'Food & Dining',
    accountId: 'acc-paytm',
    accountLabel: 'Paytm Wallet',
    paymentMode: 'UPI',
    isShared: true,
    splitStatus: 'Split 50/50',
    shareCount: 2,
    myShare: 432,
    notes: 'Groceries, milk, fruits for apartment',
    refId: 'UPI-771928401'
  },
  {
    id: 'sp-6',
    date: '2026-09-24',
    merchant: 'BESCOM Electricity Bangalore',
    amount: 1980,
    type: 'debit',
    category: 'Bills & Utilities',
    accountId: 'acc-hdfc',
    accountLabel: 'HDFC Bank ••4120',
    paymentMode: 'Net Banking',
    isShared: true,
    splitStatus: 'Split 3 ways',
    shareCount: 3,
    myShare: 660,
    notes: 'Apartment September electricity bill',
    refId: 'BILL-BES-9182'
  },
  {
    id: 'sp-7',
    date: '2026-09-22',
    merchant: 'Cult.fit Fitness Studio',
    amount: 1500,
    type: 'debit',
    category: 'Health & Fitness',
    accountId: 'acc-hdfc',
    accountLabel: 'HDFC Bank ••4120',
    paymentMode: 'UPI',
    isShared: false,
    notes: 'Yoga & functional fitness monthly pass',
    refId: 'UPI-552910481'
  },
  {
    id: 'sp-8',
    date: '2026-09-01',
    merchant: 'Infosys Ltd - Monthly Salary',
    amount: 85000,
    type: 'credit',
    category: 'Income',
    accountId: 'acc-hdfc',
    accountLabel: 'HDFC Bank ••4120',
    paymentMode: 'Net Banking',
    isShared: false,
    notes: 'Monthly corporate salary credit',
    refId: 'NEFT-SAL-0926'
  },
  {
    id: 'sp-9',
    date: '2026-09-21',
    merchant: 'Spotify India',
    amount: 179,
    type: 'debit',
    category: 'Subscriptions',
    accountId: 'acc-icici-cc',
    accountLabel: 'ICICI Amazon Card ••8821',
    paymentMode: 'Credit Card',
    isShared: true,
    splitStatus: 'Managed in SubSplit Vault',
    shareCount: 3,
    myShare: 60,
    vaultId: 'spotify',
    notes: 'Spotify Family Subscription',
    refId: 'CC-SPOT-1029'
  },
  {
    id: 'sp-10',
    date: '2026-09-18',
    merchant: 'PVR INOX Cinemas',
    amount: 1250,
    type: 'debit',
    category: 'Entertainment',
    accountId: 'acc-icici-cc',
    accountLabel: 'ICICI Amazon Card ••8821',
    paymentMode: 'Credit Card',
    isShared: true,
    splitStatus: 'Split with Arjun',
    shareCount: 2,
    myShare: 625,
    notes: 'IMAX movie tickets + popcorn',
    refId: 'CC-PVR-49102'
  }
];

function stableSmsReference(smsText) {
  let hash = 2166136261;
  for (let index = 0; index < smsText.length; index += 1) {
    hash = Math.imul(hash ^ smsText.charCodeAt(index), 16777619);
  }
  return `SMS-${(hash >>> 0).toString(36).toUpperCase()}`;
}

// Pure Regex Automated Bank SMS / UPI Parser
export function parseBankSms(smsText) {
  if (!smsText || typeof smsText !== 'string') return null;
  const clean = smsText.trim();

  // 1. Amount
  let amount = null;
  const amtMatch = clean.match(/(?:INR|Rs\.?|₹)\s*([\d,]+(?:\.\d{1,2})?)/i) ||
                   clean.match(/(?:debited|credited|spent|charged|withdrawn|paid|transferred)\s+(?:by|for|of)?\s*(?:INR|Rs\.?|₹)?\s*([\d,]+(?:\.\d{1,2})?)/i) ||
                   clean.match(/([\d,]+(?:\.\d{1,2})?)\s*(?:INR|Rs\.?|₹)/i);
  if (amtMatch && amtMatch[1]) {
    amount = parseFloat(amtMatch[1].replace(/,/g, ''));
  }

  // 2. Type: Debit vs Credit
  let type = 'debit';
  if (/credited|received|deposit|refund|added|deposited/i.test(clean) && !/debited|spent|charged/i.test(clean)) {
    type = 'credit';
  }

  // 3. Account / Card Last 4
  let cardOrAcc = '';
  const accMatch = clean.match(/(?:a\/c|acct|account|card|ending)\s*(?:no\.?)?\s*(?:xx|x+|\*+|••)?(\d{4})/i) ||
                   clean.match(/XX(\d{4})/i) ||
                   clean.match(/\*{2,}(\d{4})/i);
  if (accMatch && accMatch[1]) {
    cardOrAcc = accMatch[1];
  }

  // 4. Ref / Txn ID
  let refId = '';
  const refMatch = clean.match(/(?:ref|rrn|upi\s*ref|txn|utr|id)[:\s]+([A-Za-z0-9]{6,16})/i);
  if (refMatch && refMatch[1]) {
    refId = refMatch[1];
  }

  // 5. Merchant
  let merchant = '';
  const merchantMatch = clean.match(/(?:at|to|by|across|towards|vpa)\s+([A-Za-z0-9\s._\-&]{2,32}?)(?:\s+on|\s+ref|\s+avl|\s+bal|\s+via|\.|$|\n)/i);
  if (merchantMatch && merchantMatch[1]) {
    merchant = merchantMatch[1].replace(/(?:BANGALORE|MUMBAI|DELHI|INDIA|TECH|LTD|PVT)/gi, '').trim();
    if (!merchant) merchant = merchantMatch[1].trim();
  } else {
    const knowns = ['Swiggy', 'Zomato', 'Uber', 'Ola', 'Amazon', 'Blinkit', 'Zepto', 'Netflix', 'Spotify', 'Bescom', 'Airtel', 'Jio', 'Cult.fit', 'Infosys'];
    for (const k of knowns) {
      if (new RegExp(k, 'i').test(clean)) {
        merchant = k;
        break;
      }
    }
  }

  if (!merchant) {
    merchant = type === 'credit' ? 'Account Inflow / Credit' : 'Store Merchant';
  }

  // 6. Smart Category Detection
  let category = 'General';
  const mLower = (merchant + ' ' + clean).toLowerCase();
  if (/swiggy|zomato|mcdonald|starbucks|blinkit|zepto|dunzo|eatfit|dominos|kfc|burger|cafe|restaurant|dine|grocery/i.test(mLower)) {
    category = 'Food & Dining';
  } else if (/uber|ola|rapido|metro|irctc|makemytrip|indigo|flight|fastag|shell|petrol|fuel/i.test(mLower)) {
    category = 'Travel & Commute';
  } else if (/amazon|flipkart|myntra|zara|nykaa|ajio|croma|reliance|h&m|shopping/i.test(mLower)) {
    category = 'Shopping';
  } else if (/netflix|spotify|youtube|disney|hotstar|prime|apple|github|chatgpt|openai/i.test(mLower)) {
    category = 'Subscriptions';
  } else if (/bescom|airtel|jio|tata\s*sky|electricity|water|gas|act|broadband|bill|recharge/i.test(mLower)) {
    category = 'Bills & Utilities';
  } else if (/salary|infosys|tcs|wipro|google|payroll|dividend|interest|stipend/i.test(mLower)) {
    category = 'Income';
  } else if (/cult|decathlon|apollo|pharmeasy|1mg|gym|fitness|pharmacy|hospital/i.test(mLower)) {
    category = 'Health & Fitness';
  } else if (/pvr|inox|bookmyshow|cinemas|movie|theatre/i.test(mLower)) {
    category = 'Entertainment';
  }

  // 7. Bank Name Match
  let bankName = 'Bank A/c';
  if (/hdfc/i.test(clean)) bankName = 'HDFC Bank';
  else if (/icici/i.test(clean)) bankName = 'ICICI Bank';
  else if (/sbi|state\s*bank/i.test(clean)) bankName = 'State Bank of India';
  else if (/axis/i.test(clean)) bankName = 'Axis Bank';
  else if (/paytm/i.test(clean)) bankName = 'Paytm UPI';
  else if (/kotak/i.test(clean)) bankName = 'Kotak Bank';

  // 8. Payment Mode
  let paymentMode = 'UPI';
  if (/credit\s*card/i.test(clean)) paymentMode = 'Credit Card';
  else if (/debit\s*card/i.test(clean)) paymentMode = 'Debit Card';
  else if (/neft|rtgs|imps|salary|transfer/i.test(clean)) paymentMode = 'Net Banking';
  else if (/upi|vpa/i.test(clean)) paymentMode = 'UPI';

  return {
    rawSms: clean,
    amount: amount || 0,
    type,
    merchant,
    category,
    bankName,
    accountLast4: cardOrAcc,
    refId: refId || stableSmsReference(clean),
    paymentMode,
    date: new Date().toISOString().split('T')[0]
  };
}

// Batch Regex Automated Bank SMS / Multi-Alert Parser
export function parseBatchBankSms(rawText) {
  if (!rawText || typeof rawText !== 'string') return [];
  const normalized = rawText.trim();
  if (!normalized) return [];

  // Split by double newline or typical bank SMS boundaries
  const rawParts = normalized
    .split(/(?:\r?\n\s*\r?\n+)|(?<=\.)\s+(?=(?:Alert:|Dear\s+|Your\s+|Axis\s*Bank:|HDFC|ICICI|SBI|Paytm|Paid\s+Rs|INR\s*[\d,]+))/i)
    .map(p => p.trim())
    .filter(p => p.length >= 15);

  const results = [];
  const seenRefs = new Set();

  for (const part of rawParts) {
    const parsed = parseBankSms(part);
    if (parsed && parsed.amount > 0) {
      const key = `${parsed.merchant}-${parsed.amount}-${parsed.refId}`;
      if (!seenRefs.has(key)) {
        seenRefs.add(key);
        results.push(parsed);
      }
    }
  }

  // Fallback: if splitting didn't yield multiple and original parses as one, return single
  if (results.length === 0) {
    const single = parseBankSms(normalized);
    if (single && single.amount > 0) {
      results.push(single);
    }
  }

  return results;
}

const STORAGE_KEY = 'subsplit_vaults_v6';
const USAGE_KEY = 'subsplit_usage_v6';
const SPENDS_STORAGE_KEY = 'subsplit_spends_v2';
const ACCOUNTS_STORAGE_KEY = 'subsplit_accounts_v2';
const BUDGETS_STORAGE_KEY = 'subsplit_budgets_v2';

class VaultService {
  constructor() {
    this.listeners = new Set();
    this.currentUserId = 'user-aanya';
    this.backendQueue = Promise.resolve();
    this.vaults = this.loadVaults();
    this.usageData = this.loadUsageData();
    this.spends = this.loadSpends();
    this.accounts = this.loadAccounts();
    this.budgets = this.loadBudgets();
    this.syncWithBackend();
  }

  persistBackendMutation(path, method, body, onSuccess = null) {
    if (typeof window === 'undefined' || typeof localStorage === 'undefined') return Promise.resolve(null);
    const token = localStorage.getItem('subsplit_auth_token');
    if (!token) return Promise.resolve(null);

    this.backendQueue = this.backendQueue.then(async () => {
      const headers = { Authorization: `Bearer ${token}` };
      const options = { method, headers };
      if (body !== undefined) {
        headers['Content-Type'] = 'application/json';
        options.body = JSON.stringify(body);
      }

      const response = await fetch(path, options);
      const data = response.status === 204 ? {} : await response.json();
      if (!response.ok) throw new Error(data.error || `Backend request failed (${response.status}).`);
      return data;
    }).then(data => {
      if (onSuccess) onSuccess(data);
      return data;
    }).catch(error => {
      console.error(`Backend mutation failed (${method} ${path}):`, error);
      window.dispatchEvent(new CustomEvent('subsplit-backend-error', {
        detail: { message: error.message || 'Unable to save changes to the backend.' }
      }));
      return null;
    });
    return this.backendQueue;
  }

  applyBackendVault(vault) {
    if (!vault) return;
    this.vaults = this.vaults.map(item => item.id === vault.id ? vault : item);
    this.save();
  }

  async syncWithBackend() {
    if (typeof window === 'undefined' || !window.fetch) return;
    if (typeof localStorage === 'undefined' || !localStorage.getItem('subsplit_auth_token')) return;
    try {
      const token = typeof localStorage !== 'undefined' ? localStorage.getItem('subsplit_auth_token') : null;
      const headers = { 'Content-Type': 'application/json' };
      if (token) headers['Authorization'] = `Bearer ${token}`;

      const [vaultsRes, spendsRes, accountsRes, budgetsRes] = await Promise.allSettled([
        fetch('/api/vaults', { headers }),
        fetch('/api/spends', { headers }),
        fetch('/api/spends/accounts', { headers }),
        fetch('/api/spends/budgets', { headers })
      ]);

      let changed = false;
      if (vaultsRes.status === 'fulfilled' && vaultsRes.value.ok) {
        const data = await vaultsRes.value.json();
        if (Array.isArray(data.vaults)) {
          this.vaults = data.vaults;
          changed = true;
        }
      }

      if (spendsRes.status === 'fulfilled' && spendsRes.value.ok) {
        const data = await spendsRes.value.json();
        if (Array.isArray(data.spends)) {
          this.spends = data.spends;
          changed = true;
        }
      }

      if (accountsRes.status === 'fulfilled' && accountsRes.value.ok) {
        const data = await accountsRes.value.json();
        if (Array.isArray(data.accounts)) {
          this.accounts = data.accounts;
          changed = true;
        }
      }

      if (budgetsRes.status === 'fulfilled' && budgetsRes.value.ok) {
        const data = await budgetsRes.value.json();
        if (data.budgets && typeof data.budgets === 'object') {
          this.budgets = data.budgets;
          changed = true;
        }
      }

      if (changed) {
        this.save();
      }
    } catch (error) {
      console.error('Backend synchronization failed:', error);
    }
  }

  loadVaults() {
    try {
      const data = typeof window !== 'undefined' && window.localStorage ? localStorage.getItem(STORAGE_KEY) : null;
      if (data) {
        const parsed = JSON.parse(data);
        if (Array.isArray(parsed) && parsed.length > 0) {
          const defaults = cloneDefaultVaults();
          return parsed.map(v => {
            const def = defaults.find(d => d.id === v.id);
            const calculated = calculateVaultDaysLeft(v);
            return {
              renewalDate: v.renewalDate || def?.renewalDate,
              billingCycle: v.billingCycle || def?.billingCycle || 'monthly',
              timezone: v.timezone || def?.timezone || 'Asia/Kolkata',
              daysLeft: calculated.daysLeft,
              daysLeftText: calculated.daysLeftText,
              transactions: Array.isArray(v.transactions) ? v.transactions : (def?.transactions || []),
              standbyHistory: Array.isArray(v.standbyHistory) ? v.standbyHistory : (def?.standbyHistory || []),
              auditLog: Array.isArray(v.auditLog) ? v.auditLog : (def?.auditLog || []),
              governancePoll: v.governancePoll || def?.governancePoll || null,
              ...v
            };
          });
        }
      }
    } catch (e) {
      console.warn('Error loading vaults from localStorage, using defaults:', e);
    }
    return cloneDefaultVaults();
  }

  loadUsageData() {
    try {
      const data = typeof window !== 'undefined' && window.localStorage ? localStorage.getItem(USAGE_KEY) : null;
      if (data) {
        const parsed = JSON.parse(data);
        if (parsed && Array.isArray(parsed.members) && parsed.members.length > 0) {
          return parsed;
        }
      }
    } catch (e) {
      console.warn('Error loading usage data from localStorage, using defaults:', e);
    }
    return JSON.parse(JSON.stringify(USAGE_SPLIT_DATA));
  }

  loadSpends() {
    try {
      const data = typeof window !== 'undefined' && window.localStorage ? localStorage.getItem(SPENDS_STORAGE_KEY) : null;
      if (data) {
        const parsed = JSON.parse(data);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed.filter(s => s && typeof s === 'object' && s.id);
        }
      }
    } catch (e) {
      console.warn('Error loading spends from localStorage:', e);
    }
    return JSON.parse(JSON.stringify(INITIAL_SPENDS));
  }

  loadAccounts() {
    try {
      const data = typeof window !== 'undefined' && window.localStorage ? localStorage.getItem(ACCOUNTS_STORAGE_KEY) : null;
      if (data) {
        const parsed = JSON.parse(data);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed.filter(a => a && typeof a === 'object' && a.id);
        }
      }
    } catch (e) {
      console.warn('Error loading accounts from localStorage:', e);
    }
    return JSON.parse(JSON.stringify(INITIAL_ACCOUNTS));
  }

  loadBudgets() {
    try {
      const data = typeof window !== 'undefined' && window.localStorage ? localStorage.getItem(BUDGETS_STORAGE_KEY) : null;
      if (data) {
        const parsed = JSON.parse(data);
        if (parsed && typeof parsed === 'object') {
          return parsed;
        }
      }
    } catch (e) {
      console.warn('Error loading budgets from localStorage:', e);
    }
    return JSON.parse(JSON.stringify(INITIAL_CATEGORY_BUDGETS));
  }

  save() {
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(this.vaults));
        localStorage.setItem(USAGE_KEY, JSON.stringify(this.usageData));
        localStorage.setItem(SPENDS_STORAGE_KEY, JSON.stringify(this.spends));
        localStorage.setItem(ACCOUNTS_STORAGE_KEY, JSON.stringify(this.accounts));
        localStorage.setItem(BUDGETS_STORAGE_KEY, JSON.stringify(this.budgets));
      }
    } catch (e) {
      console.warn('Error saving to localStorage:', e);
    }
    this.notify();
  }

  subscribe(listener) {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  notify() {
    for (const listener of this.listeners) {
      listener({ 
        vaults: this.getVaults(), 
        usageData: this.usageData,
        spends: this.getSpendTransactions(),
        accounts: this.getAccounts(),
        budgets: this.getCategoryBudgets()
      });
    }
  }

  setCurrentUser(userId) {
    this.currentUserId = userId;
    this.notify();
    this.syncWithBackend();
  }

  // Helper to synchronize dynamic renewal date calculations
  enrichVaultRenewal(vault) {
    if (!vault) return vault;
    try {
      const calc = calculateVaultDaysLeft(vault);
      return {
        ...vault,
        daysLeft: calc.daysLeft,
        daysLeftText: calc.daysLeftText,
        isWarning: calc.isWarning,
        formattedRenewalDate: calc.formattedDate
      };
    } catch {
      return vault;
    }
  }

  // 1. Visibility Scoping & Tenant Isolation
  getVaults(userId = this.currentUserId) {
    if (!Array.isArray(this.vaults)) {
      this.vaults = cloneDefaultVaults();
    }
    // Guest / Logged-out mode: return sample vaults for discovery preview
    if (!userId) {
      return this.vaults.map(v => this.enrichVaultRenewal(v));
    }
    // Strict isolation for authenticated users: show only vaults they own or belong to
    return this.vaults
      .filter(v => v.ownerId === userId || v.members?.some(m => m.userId === userId))
      .map(v => this.enrichVaultRenewal(v));
  }

  getVaultById(id, userId = this.currentUserId) {
    if (!Array.isArray(this.vaults)) {
      this.vaults = cloneDefaultVaults();
    }
    const vault = this.vaults.find(v => v.id === id);
    if (!vault) return null;
    // Allow access if guest mode or if user is owner/member
    if (userId && vault.ownerId && vault.ownerId !== userId) {
      const isMember = vault.members?.some(m => m.userId === userId || m.id === userId);
      if (!isMember) return null;
    }
    return this.enrichVaultRenewal(vault);
  }

  getUsageData() {
    return this.usageData;
  }

  updateUsageData(updatedData) {
    this.usageData = {
      ...this.usageData,
      ...updatedData
    };
    this.save();
    return this.usageData;
  }

  // Calculate actual dynamic totals instead of hardcoded numbers
  getSummary(userId = this.currentUserId) {
    const userVaults = this.getVaults(userId);
    let totalCollected = 0;
    let totalPending = 0;
    let autoReplacedCount = 0;
    let nearestRenewalVault = null;
    let minDaysLeft = Infinity;

    userVaults.forEach(vault => {
      if (vault.replacementBanner || vault.replacedMemberName) {
        autoReplacedCount++;
      }
      if (typeof vault.daysLeft === 'number' && vault.daysLeft < minDaysLeft) {
        minDaysLeft = vault.daysLeft;
        nearestRenewalVault = vault;
      }
      (vault.members || []).forEach(m => {
        const share = Math.max(0, Number(m.share) || 0);
        const paid = Math.max(0, Number(m.amountPaid) || (m.status === 'Paid' ? share : 0));
        totalCollected += paid;
        if (m.status !== 'Paid') {
          totalPending += Math.max(0, share - paid);
        }
      });
    });

    let renewingSoonText = 'None pending';
    if (nearestRenewalVault) {
      if (nearestRenewalVault.daysLeft < 0) {
        renewingSoonText = `${nearestRenewalVault.name} • overdue (${Math.abs(nearestRenewalVault.daysLeft)}d)`;
      } else if (nearestRenewalVault.daysLeft === 0) {
        renewingSoonText = `${nearestRenewalVault.name} • today`;
      } else if (nearestRenewalVault.daysLeft === 1) {
        renewingSoonText = `${nearestRenewalVault.name} • tomorrow`;
      } else {
        renewingSoonText = `${nearestRenewalVault.name} • in ${nearestRenewalVault.daysLeft}d`;
      }
    }

    return {
      activeVaultsCount: userVaults.length,
      collectedThisCycle: totalCollected,
      stillPending: totalPending,
      renewingSoon: renewingSoonText,
      autoReplacedThisMonth: autoReplacedCount
    };
  }

  // Role Verification Helper (PDF Risk 1)
  verifyVaultOwner(vaultId, actorUserId = this.currentUserId) {
    const vault = this.vaults.find(v => v.id === vaultId);
    if (!vault) throw new Error(`Vault not found: ${vaultId}`);
    if (vault.ownerId && actorUserId && vault.ownerId !== actorUserId) {
      throw new Error(`Unauthorized: Operation requires vault owner privileges (actor: ${actorUserId}, owner: ${vault.ownerId})`);
    }
    return vault;
  }

  // 2. Atomic Auto-Default scheduled job reading per-vault grace_period_days
  executeScheduledAutoDefault(vaultId = 'netflix') {
    let triggered = false;
    let replacedTarget = null;
    let standbyTarget = null;
    let reason = null;

    this.vaults = this.vaults.map(vault => {
      if (vault.id !== vaultId) return vault;

      const graceDays = vault.grace_period_days ?? 2;
      const members = vault.members || [];
      const standbyPool = vault.standbyPool || [];

      // Find first delinquent member
      const delinquentIndex = members.findIndex(m => {
        if (m.status === 'Pending' || m.status === 'Partial') {
          const overdue = m.overdueDays ?? 3;
          return overdue > graceDays;
        }
        return false;
      });

      if (delinquentIndex === -1) {
        reason = 'All members in this vault have paid on time or are within their grace period!';
        return {
          ...vault,
          noActionReason: reason
        };
      }

      const delinquentMember = members[delinquentIndex];
      replacedTarget = delinquentMember.name;

      if (standbyPool.length === 0) {
        // Mark as defaulted when standby is empty
        triggered = true;
        const updatedMembers = members.map((m, idx) => {
          if (idx === delinquentIndex) {
            return {
              ...m,
              status: 'Defaulted',
              statusDate: `Overdue > ${graceDays}d grace`,
              bg: '#FF6B54',
              hasStreak: false
            };
          }
          return m;
        });

        const auditEntry = {
          id: `audit-${Date.now()}`,
          timestamp: new Date().toISOString(),
          type: 'member_defaulted',
          vaultId,
          memberId: delinquentMember.id,
          memberName: replacedTarget,
          overdueDays: delinquentMember.overdueDays || 3,
          graceDays
        };

        return {
          ...vault,
          members: updatedMembers,
          auditLog: [auditEntry, ...(vault.auditLog || [])],
          replacedMemberName: replacedTarget,
          standbyMemberName: null,
          replacementBanner: `${replacedTarget}'s spot defaulted after exceeding ${graceDays}d grace. Standby pool is empty — invite replacement candidate.`,
          noActionReason: null
        };
      }

      // Standby candidate available: ATOMIC REPLACEMENT!
      triggered = true;
      const candidate = standbyPool[0];
      const remainingStandby = standbyPool.slice(1);
      standbyTarget = candidate.name;

      const shareAmount = delinquentMember.share || Math.round((vault.totalCost || 649) / Math.max(1, members.length));

      const newMember = {
        id: candidate.id || `m-sb-${Date.now()}`,
        userId: candidate.userId || `user-${candidate.id}`,
        name: candidate.name,
        initial: candidate.name ? candidate.name.charAt(0).toUpperCase() : 'S',
        bg: '#2FBE7B',
        status: candidate.preAuth ? 'Paid' : 'Pending',
        statusDate: candidate.preAuth ? 'Auto-debited via Standby Pre-Auth' : 'Joined from standby',
        share: shareAmount,
        amountPaid: candidate.preAuth ? shareAmount : 0,
        hasStreak: true,
        streakCount: 1,
        paymentRef: maskFinancialId(`UPI-PREAUTH-${Date.now()}`)
      };

      const updatedMembers = [...members];
      updatedMembers[delinquentIndex] = newMember;

      const standbyRecord = {
        id: `sbh-${Date.now()}`,
        timestamp: new Date().toISOString(),
        vaultId,
        delinquentMemberId: delinquentMember.id,
        replacedTarget,
        standbyTarget,
        preAuth: candidate.preAuth,
        shareAmount,
        status: 'auto_replacement'
      };

      const txnRecord = candidate.preAuth ? {
        id: `txn-sb-${Date.now()}`,
        vaultId,
        memberId: newMember.id,
        memberName: standbyTarget,
        type: 'standby_preauth_debit',
        amount: shareAmount,
        timestamp: new Date().toISOString(),
        paymentRef: newMember.paymentRef,
        status: 'confirmed'
      } : null;

      const paidCount = updatedMembers.filter(m => m.status === 'Paid').length;
      const totalCollected = updatedMembers.reduce((sum, m) => sum + (Number(m.amountPaid) || 0), 0);
      const totalCost = Number(vault.totalCost) || 1;
      const totalPct = Math.min(100, Math.round((totalCollected / totalCost) * 100));

      return {
        ...vault,
        members: updatedMembers,
        standbyPool: remainingStandby,
        standbyHistory: [standbyRecord, ...(vault.standbyHistory || [])],
        transactions: txnRecord ? [txnRecord, ...(vault.transactions || [])] : (vault.transactions || []),
        replacedMemberName: replacedTarget,
        standbyMemberName: standbyTarget,
        replacementBanner: `${replacedTarget}'s spot was auto-replaced. ${standbyTarget} joined from the standby waitlist and was instantly debited via pre-authorized UPI!`,
        paidFraction: `${paidCount}/${updatedMembers.length}`,
        progressPercent: totalPct,
        progressColor: totalPct === 100 ? '#2FBE7B' : (totalPct >= 50 ? '#F0A93B' : '#FF6B54'),
        noActionReason: null
      };
    });

    this.save();
    const vault = this.getVaultById(vaultId);
    return {
      ...vault,
      triggered,
      replacedMemberName: replacedTarget,
      standbyMemberName: standbyTarget,
      noActionReason: reason
    };
  }

  // Trigger manual or immediate standby replacement (PDF item 5)
  triggerStandbyReplacement(vaultId, delinquentMemberId, candidateId, actorUserId = this.currentUserId) {
    this.verifyVaultOwner(vaultId, actorUserId);
    let replacedName = '';
    let candidateName = '';

    this.vaults = this.vaults.map(vault => {
      if (vault.id !== vaultId) return vault;

      const members = vault.members || [];
      const standbyPool = vault.standbyPool || [];
      const delinquentIndex = members.findIndex(m => m.id === delinquentMemberId);
      const candidateIndex = standbyPool.findIndex(s => s.id === candidateId);

      if (delinquentIndex === -1 || candidateIndex === -1) {
        return vault;
      }

      const delinquent = members[delinquentIndex];
      const candidate = standbyPool[candidateIndex];
      replacedName = delinquent.name;
      candidateName = candidate.name;

      const shareAmount = delinquent.share || Math.round((vault.totalCost || 0) / Math.max(1, members.length));
      const remainingStandby = standbyPool.filter(s => s.id !== candidateId);

      const newMember = {
        id: candidate.id || `m-sb-${Date.now()}`,
        userId: candidate.userId || `user-${candidate.id}`,
        name: candidate.name,
        initial: candidate.name ? candidate.name.charAt(0).toUpperCase() : 'S',
        bg: '#2FBE7B',
        status: candidate.preAuth ? 'Paid' : 'Pending',
        statusDate: candidate.preAuth ? 'Auto-debited via Standby Pre-Auth' : 'Joined from standby',
        share: shareAmount,
        amountPaid: candidate.preAuth ? shareAmount : 0,
        hasStreak: true,
        streakCount: 1,
        paymentRef: candidate.preAuth ? maskFinancialId(`UPI-PREAUTH-${Date.now()}`) : null
      };

      const updatedMembers = [...members];
      updatedMembers[delinquentIndex] = newMember;

      const standbyRecord = {
        id: `sbh-${Date.now()}`,
        timestamp: new Date().toISOString(),
        vaultId,
        delinquentMemberId,
        replacedTarget: replacedName,
        standbyTarget: candidateName,
        preAuth: candidate.preAuth,
        shareAmount,
        status: 'manual_replacement'
      };

      const txnRecord = candidate.preAuth ? {
        id: `txn-sb-${Date.now()}`,
        vaultId,
        memberId: newMember.id,
        memberName: candidateName,
        type: 'standby_preauth_debit',
        amount: shareAmount,
        timestamp: new Date().toISOString(),
        paymentRef: newMember.paymentRef,
        status: 'confirmed'
      } : null;

      const paidCount = updatedMembers.filter(m => m.status === 'Paid').length;
      const totalCollected = updatedMembers.reduce((sum, m) => sum + (Number(m.amountPaid) || 0), 0);
      const totalCost = Number(vault.totalCost) || 1;
      const totalPct = Math.min(100, Math.round((totalCollected / totalCost) * 100));

      return {
        ...vault,
        members: updatedMembers,
        standbyPool: remainingStandby,
        replacedMemberName: replacedName,
        standbyMemberName: candidateName,
        replacementBanner: `${replacedName}'s spot was auto-replaced. ${candidateName} joined from the standby waitlist and was instantly debited via pre-authorized UPI!`,
        standbyHistory: [standbyRecord, ...(vault.standbyHistory || [])],
        transactions: txnRecord ? [txnRecord, ...(vault.transactions || [])] : (vault.transactions || []),
        paidFraction: `${paidCount}/${updatedMembers.length}`,
        progressPercent: totalPct,
        progressColor: totalPct === 100 ? '#2FBE7B' : (totalPct >= 50 ? '#F0A93B' : '#FF6B54'),
        noActionReason: null
      };
    });

    this.save();
    return this.getVaultById(vaultId);
  }

  // Reset auto-default state preserving custom members, rules, and costs (PDF Risk 4)
  resetAutoDefault(vaultId = 'netflix') {
    this.vaults = this.vaults.map(vault => {
      if (vault.id !== vaultId) return vault;
      const updatedMembers = (vault.members || []).map(m => {
        if (m.status === 'Defaulted') {
          return {
            ...m,
            status: 'Pending',
            statusDate: 'Reminder sent',
            bg: '#F0A93B',
            overdueDays: 0
          };
        }
        return m;
      });

      return {
        ...vault,
        members: updatedMembers,
        replacementBanner: null,
        replacedMemberName: null,
        standbyMemberName: null,
        noActionReason: null
      };
    });
    this.save();
    return this.getVaultById(vaultId);
  }

  // Record a payment with strict input validation, idempotency, and audit logging (PDF Risk 3)
  recordPayment(vaultId, memberId, amount, options = {}) {
    const { idempotencyKey, note } = options;
    const vault = this.getVaultById(vaultId);
    if (!vault) throw new Error(`Vault not found: ${vaultId}`);

    // Idempotency check: if transaction already logged with this key, return without double-counting
    if (idempotencyKey && Array.isArray(vault.transactions)) {
      const existing = vault.transactions.find(t => t.idempotencyKey === idempotencyKey);
      if (existing) {
        return { vault, memberName: existing.memberName, duplicate: true, transaction: existing };
      }
    }

    // Strict input validation (PDF Risk 3): Reject <= 0, NaN, non-finite
    if (amount !== undefined) {
      const num = Number(amount);
      if (!Number.isFinite(num) || num <= 0) {
        throw new Error(`Invalid payment amount: "${amount}". Amount must be a positive number greater than zero.`);
      }
    }

    let paidMemberName = '';
    let txnRecord = null;

    this.vaults = this.vaults.map(v => {
      if (v.id !== vaultId) return v;
      const updatedMembers = (v.members || []).map(m => {
        if (m.id !== memberId) return m;
        paidMemberName = m.name;
        const totalShare = Math.max(0, Number(m.share) || Math.round((v.totalCost || 649) / Math.max(1, v.members.length)));
        
        const paymentAmount = amount !== undefined ? Number(amount) : totalShare;
        const currentPaid = Number(m.amountPaid) || 0;
        const targetPaid = Math.min(totalShare, currentPaid + paymentAmount);
        const wasAlreadyPaid = m.status === 'Paid';
        const isFull = targetPaid >= totalShare;

        const newStreakCount = wasAlreadyPaid 
          ? (m.streakCount || 1) 
          : (isFull ? (m.streakCount || 0) + 1 : (m.streakCount || 0));

        txnRecord = {
          id: `txn-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
          idempotencyKey: idempotencyKey || null,
          vaultId,
          memberId,
          memberName: m.name,
          type: 'contribution',
          amount: paymentAmount,
          accumulatedPaid: targetPaid,
          totalShare,
          isFull,
          note: note || '',
          timestamp: new Date().toISOString(),
          paymentRef: m.paymentRef || maskFinancialId(`UPI${Date.now()}`)
        };

        return {
          ...m,
          status: isFull ? 'Paid' : 'Partial',
          amountPaid: targetPaid,
          statusDate: isFull ? 'Paid just now' : `Partial (₹${targetPaid} / ₹${totalShare})`,
          bg: isFull ? '#2FBE7B' : '#F0A93B',
          hasStreak: isFull ? true : m.hasStreak,
          streakCount: newStreakCount,
          overdueDays: isFull ? 0 : m.overdueDays,
          paymentRef: m.paymentRef || txnRecord.paymentRef
        };
      });

      const paidCount = updatedMembers.filter(m => m.status === 'Paid').length;
      const totalCollected = updatedMembers.reduce((sum, m) => sum + (Number(m.amountPaid) || 0), 0);
      const totalCost = Number(v.totalCost) || 1;
      const totalPct = Math.min(100, Math.round((totalCollected / totalCost) * 100));

      return {
        ...v,
        members: updatedMembers,
        transactions: txnRecord ? [txnRecord, ...(v.transactions || [])] : (v.transactions || []),
        paidFraction: `${paidCount}/${updatedMembers.length}`,
        progressPercent: totalPct,
        progressColor: totalPct === 100 ? '#2FBE7B' : (totalPct >= 50 ? '#F0A93B' : '#FF6B54')
      };
    });

    this.save();
    return { vault: this.getVaultById(vaultId), memberName: paidMemberName, transaction: txnRecord };
  }

  // Atomic Payment Proof Verification (PDF Risk 2)
  recordPaymentProof(vaultId, memberId, proofData = {}, actorUserId = this.currentUserId) {
    this.verifyVaultOwner(vaultId, actorUserId);
    const { amount, utr = '', bank = 'HDFC Bank', notes = '' } = proofData;
    const vault = this.getVaultById(vaultId);
    if (!vault) throw new Error(`Vault not found: ${vaultId}`);

    let updatedMember = null;
    let txnRecord = null;

    this.vaults = this.vaults.map(v => {
      if (v.id !== vaultId) return v;
      const updatedMembers = (v.members || []).map(m => {
        if (m.id !== memberId) return m;
        const totalShare = Number(m.share) || 0;
        const verifiedAmount = amount !== undefined ? Number(amount) : totalShare;
        
        updatedMember = {
          ...m,
          status: 'Paid',
          amountPaid: verifiedAmount,
          paymentRef: maskFinancialId(utr || `UPI${Date.now()}`),
          statusDate: 'Verified via Payment Proof',
          bg: '#2FBE7B',
          hasStreak: true,
          streakCount: (m.streakCount || 0) + 1,
          overdueDays: 0,
          dispute: undefined
        };

        txnRecord = {
          id: `txn-proof-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
          vaultId,
          memberId,
          memberName: m.name,
          type: 'payment_proof_verified',
          amount: verifiedAmount,
          utr: maskFinancialId(utr),
          bank,
          notes,
          timestamp: new Date().toISOString(),
          status: 'confirmed'
        };

        return updatedMember;
      });

      const paidCount = updatedMembers.filter(m => m.status === 'Paid').length;
      const totalCollected = updatedMembers.reduce((sum, m) => sum + (Number(m.amountPaid) || 0), 0);
      const totalCost = Number(v.totalCost) || 1;
      const totalPct = Math.min(100, Math.round((totalCollected / totalCost) * 100));

      return {
        ...v,
        members: updatedMembers,
        transactions: txnRecord ? [txnRecord, ...(v.transactions || [])] : (v.transactions || []),
        paidFraction: `${paidCount}/${updatedMembers.length}`,
        progressPercent: totalPct,
        progressColor: totalPct === 100 ? '#2FBE7B' : (totalPct >= 50 ? '#F0A93B' : '#FF6B54')
      };
    });

    this.save();
    return { vault: this.getVaultById(vaultId), member: updatedMember, transaction: txnRecord };
  }

  nudgeMember(vaultId, memberId) {
    const vault = this.getVaultById(vaultId);
    const member = vault?.members?.find(m => m.id === memberId);
    return member?.name || 'Member';
  }

  // 3. Dispute Flag on a Paid status
  flagDispute(vaultId, memberId, reason) {
    this.vaults = this.vaults.map(vault => {
      if (vault.id !== vaultId) return vault;
      const updated = vault.members.map(m => {
        if (m.id === memberId) {
          return {
            ...m,
            dispute: {
              reason,
              flaggedAt: new Date().toISOString(),
              resolved: false
            }
          };
        }
        return m;
      });
      return { ...vault, members: updated };
    });
    this.save();
  }

  resolveDispute(vaultId, memberId, actorUserId = this.currentUserId) {
    this.verifyVaultOwner(vaultId, actorUserId);
    this.vaults = this.vaults.map(vault => {
      if (vault.id !== vaultId) return vault;
      const updated = vault.members.map(m => {
        if (m.id === memberId) {
          const { dispute, ...rest } = m;
          return rest;
        }
        return m;
      });
      return { ...vault, members: updated };
    });
    this.save();
  }

  // 4. Update Vault Grace Period (PDF Risk 1)
  updateGracePeriod(vaultId, days, actorUserId = this.currentUserId) {
    this.verifyVaultOwner(vaultId, actorUserId);
    const parsed = Math.max(1, parseInt(days, 10) || 2);
    this.vaults = this.vaults.map(v => v.id === vaultId ? { ...v, grace_period_days: parsed } : v);
    this.save();
  }

  // Standby promotion with share recalculation
  promoteStandbyMember(vaultId, candidate) {
    this.vaults = this.vaults.map(vault => {
      if (vault.id !== vaultId) return vault;
      const standbyPool = (vault.standbyPool || []).filter(sb => sb.id !== candidate.id);
      const currentMembers = vault.members || [];
      const newTotalMembers = currentMembers.length + 1;
      const newShare = Math.round((vault.totalCost || 0) / Math.max(1, newTotalMembers));

      const newMember = {
        id: candidate.id || `m-sb-${Date.now()}`,
        userId: candidate.userId || `user-${candidate.id}`,
        name: candidate.name,
        initial: candidate.name ? candidate.name.charAt(0).toUpperCase() : 'M',
        bg: '#2FBE7B',
        status: candidate.preAuth ? 'Paid' : 'Pending',
        statusDate: candidate.preAuth ? 'Joined & Paid from standby' : 'Joined from standby',
        share: newShare,
        amountPaid: candidate.preAuth ? newShare : 0,
        hasStreak: true,
        streakCount: 1,
        paymentRef: candidate.preAuth ? maskFinancialId(`UPI-PREAUTH-${Date.now()}`) : null
      };

      const updatedMembers = [...currentMembers.map(m => ({ ...m, share: newShare })), newMember];
      const paidCount = updatedMembers.filter(m => m.status === 'Paid').length;
      const totalCollected = updatedMembers.reduce((sum, m) => sum + (Number(m.amountPaid) || 0), 0);
      const totalCost = Number(vault.totalCost) || 1;
      const totalPct = Math.min(100, Math.round((totalCollected / totalCost) * 100));

      return {
        ...vault,
        standbyPool,
        members: updatedMembers,
        paidFraction: `${paidCount}/${updatedMembers.length}`,
        progressPercent: totalPct,
        progressColor: totalPct === 100 ? '#2FBE7B' : (totalPct >= 50 ? '#F0A93B' : '#FF6B54')
      };
    });
    this.save();
  }

  // Reorder Standby Pool (persisting up/down moves) (PDF Risk 1)
  reorderStandbyPool(vaultId, updatedPool, actorUserId = this.currentUserId) {
    this.verifyVaultOwner(vaultId, actorUserId);
    this.vaults = this.vaults.map(v => v.id === vaultId ? { ...v, standbyPool: updatedPool } : v);
    this.save();
  }

  // Add a new standby candidate to a vault
  addStandbyMember(vaultId, candidate) {
    this.vaults = this.vaults.map(vault => {
      if (vault.id !== vaultId) return vault;
      return {
        ...vault,
        standbyPool: [...(vault.standbyPool || []), candidate]
      };
    });
    this.save();
  }

  // Record an end-of-cycle escrow settlement (PDF Risk 1)
  recordSettlement(vaultId, amount, actorUserId = this.currentUserId) {
    this.verifyVaultOwner(vaultId, actorUserId);
    this.vaults = this.vaults.map(vault => {
      if (vault.id !== vaultId) return vault;
      return {
        ...vault,
        lastSettledAt: new Date().toISOString(),
        lastSettledAmount: amount
      };
    });
    this.save();
  }

  // 5. Consent-Based Invites
  inviteMember(vaultId, email, name) {
    this.vaults = this.vaults.map(vault => {
      if (vault.id !== vaultId) return vault;
      const newInvite = {
        id: `inv-${Date.now()}`,
        email,
        name,
        status: 'pending_consent',
        invitedAt: new Date().toISOString()
      };
      return {
        ...vault,
        pendingInvites: [...(vault.pendingInvites || []), newInvite]
      };
    });
    this.save();
  }

  // 6. Data Export
  exportUserData(userId = this.currentUserId, userDetails = {}) {
    const userVaults = this.getVaults(userId);
    const exportPayload = {
      exportDate: new Date().toISOString(),
      user: {
        id: userId,
        name: userDetails.name || 'Unknown User',
        email: userDetails.email || 'Not provided'
      },
      vaults: userVaults.map(v => ({
        id: v.id,
        name: v.name,
        totalCost: v.totalCost,
        myRole: v.ownerId === userId ? 'Owner' : 'Member',
        gracePeriodDays: v.grace_period_days
      })),
      privacyCompliance: {
        rawCardsStored: false,
        rawUpiStored: false,
        financialIdentifiersMasked: true
      }
    };
    return exportPayload;
  }

  // Vault Management (CRUD)
  createVault(newVault) {
    const owner = newVault.ownerId || this.currentUserId || 'user-aanya';
    const grace = newVault.grace_period_days !== undefined ? Number(newVault.grace_period_days) : 2;
    const vaultToAdd = {
      ...newVault,
      ownerId: owner,
      grace_period_days: grace
    };
    this.vaults = [vaultToAdd, ...this.vaults];
    this.save();
    this.persistBackendMutation('/api/vaults', 'POST', vaultToAdd, data => {
      this.applyBackendVault(data.vault);
    });
    return vaultToAdd;
  }

  async createVaultInvite(vaultId) {
    if (typeof window === 'undefined' || typeof localStorage === 'undefined') {
      throw new Error('Invite links are available in the browser after signing in.');
    }
    const token = localStorage.getItem('subsplit_auth_token');
    if (!token) throw new Error('Sign in as the vault owner to create an invite link.');

    await this.backendQueue;
    const response = await fetch(`/api/vaults/${encodeURIComponent(vaultId)}/invites`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` }
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || 'Unable to create an invite link.');
    if (!data.invite?.token) throw new Error('The server returned an invalid invite link.');
    return data.invite;
  }

  updateVault(vaultId, updates, actorUserId = this.currentUserId) {
    this.verifyVaultOwner(vaultId, actorUserId);
    this.vaults = this.vaults.map(v => {
      if (v.id !== vaultId) return v;
      const updated = { ...v, ...updates };

      // If totalCost changed and vault has members with equal split, rebalance shares
      if (updates.totalCost !== undefined && v.members && v.members.length > 0 && v.splitModel === 'equal') {
        const newCost = Number(updates.totalCost) || 0;
        const perMember = Math.round(newCost / v.members.length);
        updated.members = v.members.map(m => {
          const amtPaid = m.status === 'Paid' ? perMember : Math.min(m.amountPaid || 0, perMember);
          const isFull = amtPaid >= perMember;
          return {
            ...m,
            share: perMember,
            amountPaid: amtPaid,
            status: isFull ? 'Paid' : (amtPaid > 0 ? 'Partial' : 'Pending')
          };
        });
        const paidCount = updated.members.filter(m => m.status === 'Paid').length;
        const totalCollected = updated.members.reduce((sum, m) => sum + (Number(m.amountPaid) || 0), 0);
        const totalPct = Math.min(100, Math.round((totalCollected / Math.max(1, newCost)) * 100));
        updated.paidFraction = `${paidCount}/${updated.members.length}`;
        updated.progressPercent = totalPct;
        updated.progressColor = totalPct === 100 ? '#2FBE7B' : (totalPct >= 50 ? '#F0A93B' : '#FF6B54');
      }

      return updated;
    });
    this.save();
    const backendUpdates = Object.fromEntries(
      ['name', 'category', 'totalCost', 'period', 'splitModel', 'billingCycle', 'renewalDate', 'timezone', 'grace_period_days']
        .filter(key => updates[key] !== undefined)
        .map(key => [key, updates[key]])
    );
    if (Object.keys(backendUpdates).length > 0) {
      this.persistBackendMutation(`/api/vaults/${encodeURIComponent(vaultId)}`, 'PUT', backendUpdates, data => {
        this.applyBackendVault(data.vault);
      });
    }
    return this.getVaultById(vaultId);
  }

  // Add Member Directly to an Active Vault
  addMemberToVault(vaultId, { name, email = '', upiId = '', share = null }) {
    this.vaults = this.vaults.map(vault => {
      if (vault.id !== vaultId) return vault;
      const currentMembers = vault.members || [];
      const newTotalMembers = currentMembers.length + 1;
      const calculatedShare = share !== null && Number(share) > 0 
        ? Number(share) 
        : Math.round((vault.totalCost || 0) / Math.max(1, newTotalMembers));

      const newMember = {
        id: `m-${Date.now()}`,
        userId: `user-${Date.now()}`,
        name: name.trim(),
        email: email.trim() || undefined,
        initial: name.trim().charAt(0).toUpperCase() || 'M',
        bg: '#3B82F6',
        status: 'Pending',
        statusDate: 'Joined recently',
        share: calculatedShare,
        amountPaid: 0,
        hasStreak: false,
        streakCount: 0,
        paymentRef: upiId ? maskFinancialId(upiId) : null
      };

      let updatedMembers;
      if (vault.splitModel === 'equal' && (!share || Number(share) === calculatedShare)) {
        updatedMembers = [...currentMembers.map(m => ({ ...m, share: calculatedShare })), newMember];
      } else {
        updatedMembers = [...currentMembers, newMember];
      }

      const paidCount = updatedMembers.filter(m => m.status === 'Paid').length;
      const totalCollected = updatedMembers.reduce((sum, m) => sum + (Number(m.amountPaid) || 0), 0);
      const totalCost = Number(vault.totalCost) || 1;
      const totalPct = Math.min(100, Math.round((totalCollected / totalCost) * 100));

      return {
        ...vault,
        members: updatedMembers,
        paidFraction: `${paidCount}/${updatedMembers.length}`,
        progressPercent: totalPct,
        progressColor: totalPct === 100 ? '#2FBE7B' : (totalPct >= 50 ? '#F0A93B' : '#FF6B54')
      };
    });
    this.save();
    this.persistBackendMutation(
      `/api/vaults/${encodeURIComponent(vaultId)}/members`,
      'POST',
      { name, email, upiId, share },
      data => this.applyBackendVault(data.vault)
    );
    return this.getVaultById(vaultId);
  }

  // Remove Member from an Active Vault (PDF Risk 1: Owner or self-removal only)
  removeMemberFromVault(vaultId, memberId, actorUserId = this.currentUserId) {
    const vault = this.getVaultById(vaultId);
    if (!vault) throw new Error(`Vault not found: ${vaultId}`);
    const member = (vault.members || []).find(m => m.id === memberId);
    const isSelfLeaving = member && (member.userId === actorUserId || member.id === actorUserId);
    if (!isSelfLeaving) {
      this.verifyVaultOwner(vaultId, actorUserId);
    }

    this.vaults = this.vaults.map(v => {
      if (v.id !== vaultId) return v;
      const currentMembers = v.members || [];
      const updatedList = currentMembers.filter(m => m.id !== memberId);
      const newTotalMembers = updatedList.length;

      let updatedMembers = updatedList;
      if (v.splitModel === 'equal' && newTotalMembers > 0) {
        const newShare = Math.round((v.totalCost || 0) / newTotalMembers);
        updatedMembers = updatedList.map(m => {
          const amtPaid = m.status === 'Paid' ? newShare : Math.min(m.amountPaid || 0, newShare);
          const isFull = amtPaid >= newShare;
          return {
            ...m,
            share: newShare,
            amountPaid: amtPaid,
            status: isFull ? 'Paid' : (amtPaid > 0 ? 'Partial' : 'Pending')
          };
        });
      }

      const paidCount = updatedMembers.filter(m => m.status === 'Paid').length;
      const totalCollected = updatedMembers.reduce((sum, m) => sum + (Number(m.amountPaid) || 0), 0);
      const totalCost = Number(v.totalCost) || 1;
      const totalPct = newTotalMembers > 0 ? Math.min(100, Math.round((totalCollected / totalCost) * 100)) : 0;

      return {
        ...v,
        members: updatedMembers,
        paidFraction: newTotalMembers > 0 ? `${paidCount}/${newTotalMembers}` : '0 members',
        progressPercent: totalPct,
        progressColor: totalPct === 100 ? '#2FBE7B' : (totalPct >= 50 ? '#F0A93B' : '#63728A')
      };
    });
    this.save();
    this.persistBackendMutation(
      `/api/vaults/${encodeURIComponent(vaultId)}/members/${encodeURIComponent(memberId)}`,
      'DELETE',
      undefined,
      data => this.applyBackendVault(data.vault)
    );
    return this.getVaultById(vaultId);
  }

  // Group Governance: Cast a vote on a vault proposal
  castGovernanceVote(vaultId, optionId, userId = this.currentUserId) {
    this.vaults = this.vaults.map(vault => {
      if (vault.id !== vaultId || !vault.governancePoll) return vault;
      const poll = vault.governancePoll;
      const updatedOptions = poll.options.map(opt => {
        const filteredVotes = (opt.votes || []).filter(u => u !== userId);
        if (opt.id === optionId) {
          filteredVotes.push(userId);
        }
        return { ...opt, votes: filteredVotes };
      });

      return {
        ...vault,
        governancePoll: {
          ...poll,
          options: updatedOptions
        }
      };
    });
    this.save();
    return this.getVaultById(vaultId);
  }

  // Group Governance: Create a proposal / poll
  createGovernancePoll(vaultId, pollData) {
    this.vaults = this.vaults.map(vault => {
      if (vault.id !== vaultId) return vault;
      const newPoll = {
        id: `poll-${Date.now()}`,
        question: pollData.question,
        description: pollData.description || '',
        proposedCost: pollData.proposedCost ? Number(pollData.proposedCost) : undefined,
        endsInDays: pollData.endsInDays || 7,
        createdAt: new Date().toISOString(),
        options: pollData.options && pollData.options.length > 0 ? pollData.options : [
          { id: 'opt-yes', label: 'Yes, proceed with proposal', votes: [] },
          { id: 'opt-no', label: 'No, reject proposal', votes: [] }
        ],
        resolved: false
      };
      return {
        ...vault,
        governancePoll: newPoll
      };
    });
    this.save();
    return this.getVaultById(vaultId);
  }

  // Group Governance: Close / Resolve proposal (PDF Risk 1)
  closeGovernancePoll(vaultId, actorUserId = this.currentUserId) {
    this.verifyVaultOwner(vaultId, actorUserId);
    this.vaults = this.vaults.map(vault => {
      if (vault.id !== vaultId || !vault.governancePoll) return vault;
      return {
        ...vault,
        governancePoll: {
          ...vault.governancePoll,
          resolved: true
        }
      };
    });
    this.save();
    return this.getVaultById(vaultId);
  }

  // Delete Vault (PDF Risk 1)
  deleteVault(vaultId, actorUserId = this.currentUserId) {
    this.verifyVaultOwner(vaultId, actorUserId);
    this.vaults = this.vaults.filter(v => v.id !== vaultId);
    this.save();
    this.persistBackendMutation(`/api/vaults/${encodeURIComponent(vaultId)}`, 'DELETE');
  }

  // Clone an existing vault into a new template
  cloneVault(vaultId, newName) {
    const source = this.getVaultById(vaultId);
    if (!source) return null;
    const clonedMembers = (source.members || []).map(m => ({
      ...m,
      id: `m-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      status: 'Pending',
      statusDate: 'Joined cloned vault',
      amountPaid: 0,
      hasStreak: false,
      streakCount: 0,
      overdueDays: 0,
      dispute: undefined
    }));

    const cloned = {
      ...JSON.parse(JSON.stringify(source)),
      id: `vault-${Date.now()}`,
      name: newName || `${source.name} (Copy)`,
      ownerId: this.currentUserId || 'user-aanya',
      members: clonedMembers,
      daysLeft: source.daysLeft || 7,
      daysLeftText: `${source.daysLeft || 7}d left`,
      renewalDate: source.renewalDate || new Date(Date.now() + 7 * 86400000).toISOString().split('T')[0],
      billingCycle: source.billingCycle || 'monthly',
      paidFraction: `0/${clonedMembers.length}`,
      progressPercent: 0,
      progressColor: '#63728A',
      standbyPool: (source.standbyPool || []).map(sb => ({ ...sb, id: `sb-${Date.now()}-${Math.random().toString(36).substring(2, 6)}` })),
      replacementBanner: null,
      governancePoll: null
    };

    this.vaults = [cloned, ...this.vaults];
    this.save();
    return cloned;
  }

  // Load sample demo vaults for an authenticated user who wants sample data
  loadSampleVaultsForUser(userId) {
    const samples = cloneDefaultVaults().map(v => ({
      ...v,
      id: `${v.id}-${Date.now()}`,
      ownerId: userId
    }));
    this.vaults = [...samples, ...this.vaults];
    this.save();
    return samples;
  }

  clearAllVaults() {
    this.vaults = [];
    this.save();
  }

  // --- SPEND TRACKER ENGINE METHODS ---

  getSpendTransactions() {
    return Array.isArray(this.spends) ? [...this.spends] : [];
  }

  addSpendTransaction(txn) {
    const newTxn = {
      ...txn,
      id: txn.id || `sp-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      date: txn.date || new Date().toISOString().split('T')[0],
      amount: Number(txn.amount) || 0,
      type: txn.type || 'debit',
      category: txn.category || 'General',
      isShared: !!txn.isShared,
      createdAt: new Date().toISOString()
    };

    // Update corresponding account balance if accountId is provided
    if (newTxn.accountId) {
      this.accounts = this.accounts.map(acc => {
        if (acc.id !== newTxn.accountId) return acc;
        const diff = newTxn.type === 'debit' ? -newTxn.amount : newTxn.amount;
        return {
          ...acc,
          balance: acc.balance + diff
        };
      });
    }

    this.spends = [newTxn, ...this.spends];
    this.save();
    this.persistBackendMutation('/api/spends', 'POST', newTxn, data => {
      this.spends = this.spends.map(item => item.id === newTxn.id ? data.spend : item);
      this.save();
    });
    return newTxn;
  }

  // Batch add multiple spend transactions in one atomic operation
  batchAddSpendTransactions(txnsList = []) {
    if (!Array.isArray(txnsList) || txnsList.length === 0) return [];
    const addedList = [];
    const balanceDiffs = {};
    const existingRefs = new Set(this.spends.map(spend => spend.refId).filter(Boolean));

    for (const txn of txnsList) {
      if (txn.refId && existingRefs.has(txn.refId)) continue;
      const newTxn = {
        ...txn,
        id: txn.id || `sp-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
        date: txn.date || new Date().toISOString().split('T')[0],
        amount: Number(txn.amount) || 0,
        type: txn.type || 'debit',
        category: txn.category || 'General',
        isShared: !!txn.isShared,
        createdAt: new Date().toISOString()
      };
      addedList.push(newTxn);
      if (newTxn.refId) existingRefs.add(newTxn.refId);

      if (newTxn.accountId) {
        const diff = newTxn.type === 'debit' ? -newTxn.amount : newTxn.amount;
        balanceDiffs[newTxn.accountId] = (balanceDiffs[newTxn.accountId] || 0) + diff;
      }
    }

    if (addedList.length === 0) return [];

    if (Object.keys(balanceDiffs).length > 0) {
      this.accounts = this.accounts.map(acc => {
        if (!balanceDiffs[acc.id]) return acc;
        return {
          ...acc,
          balance: acc.balance + balanceDiffs[acc.id]
        };
      });
    }

    this.spends = [...addedList, ...this.spends];
    this.save();
    this.persistBackendMutation('/api/spends/batch', 'POST', { spends: addedList }, data => {
      const byId = new Map((data.spends || []).map(item => [item.id, item]));
      this.spends = this.spends.map(item => byId.get(item.id) || item);
      this.save();
    });
    return addedList;
  }

  updateSpendTransaction(id, updates) {
    this.spends = this.spends.map(s => {
      if (s.id !== id) return s;
      return { ...s, ...updates };
    });
    this.save();
    this.persistBackendMutation(`/api/spends/${encodeURIComponent(id)}`, 'PUT', updates, data => {
      this.spends = this.spends.map(item => item.id === id ? data.spend : item);
      this.save();
    });
    return this.spends.find(s => s.id === id);
  }

  deleteSpendTransaction(id) {
    const target = this.spends.find(s => s.id === id);
    if (target && target.accountId) {
      this.accounts = this.accounts.map(acc => {
        if (acc.id !== target.accountId) return acc;
        const revert = target.type === 'debit' ? target.amount : -target.amount;
        return { ...acc, balance: acc.balance + revert };
      });
    }
    this.spends = this.spends.filter(s => s.id !== id);
    this.save();
    this.persistBackendMutation(`/api/spends/${encodeURIComponent(id)}`, 'DELETE');
  }

  getAccounts() {
    return Array.isArray(this.accounts) ? [...this.accounts] : [];
  }

  updateAccount(id, updates) {
    this.accounts = this.accounts.map(acc => {
      if (acc.id !== id) return acc;
      return { ...acc, ...updates };
    });
    this.save();
    return this.accounts.find(acc => acc.id === id);
  }

  getCategoryBudgets() {
    return { ...this.budgets };
  }

  updateCategoryBudget(category, limit) {
    this.budgets = {
      ...this.budgets,
      [category]: Math.max(0, Number(limit) || 0)
    };
    this.save();
    this.persistBackendMutation('/api/spends/budgets', 'PUT', { [category]: this.budgets[category] }, data => {
      this.budgets = data.budgets;
      this.save();
    });
    return this.budgets;
  }

  getSpendMetrics() {
    const monthlySpends = (this.getSpendTransactions() || []).filter(s => s && typeof s === 'object');

    const totalOutflow = monthlySpends
      .filter(s => s?.type === 'debit')
      .reduce((sum, s) => sum + (Number(s?.amount) || 0), 0);

    const totalInflow = monthlySpends
      .filter(s => s?.type === 'credit')
      .reduce((sum, s) => sum + (Number(s?.amount) || 0), 0);

    const netSavings = totalInflow - totalOutflow;
    const savingsRate = totalInflow > 0 ? Math.round((netSavings / totalInflow) * 100) : 0;

    const sharedOutflow = monthlySpends
      .filter(s => s?.type === 'debit' && s?.isShared)
      .reduce((sum, s) => sum + (Number(s?.amount) || 0), 0);

    const personalOutflow = Math.max(0, totalOutflow - sharedOutflow);

    // Category breakdown
    const categoryTotals = {};
    for (const s of monthlySpends) {
      if (s && s.type === 'debit') {
        const cat = s.category || 'General';
        categoryTotals[cat] = (categoryTotals[cat] || 0) + Number(s.amount || 0);
      }
    }

    const categoryBreakdown = Object.keys(this.budgets || {}).map(cat => {
      const spent = categoryTotals[cat] || 0;
      const budget = (this.budgets && this.budgets[cat]) || 0;
      const percent = budget > 0 ? Math.round((spent / budget) * 100) : 0;
      return {
        category: cat,
        spent,
        budget,
        percent,
        remaining: Math.max(0, budget - spent),
        isOverBudget: spent > budget
      };
    }).sort((a, b) => b.spent - a.spent);

    const totalLiquidBalance = (this.accounts || [])
      .filter(a => a && (a.type === 'savings' || a.type === 'wallet'))
      .reduce((sum, a) => sum + (Number(a.balance) || 0), 0);

    const totalCreditCardDue = Math.abs((this.accounts || [])
      .filter(a => a && a.type === 'credit_card')
      .reduce((sum, a) => sum + Math.min(0, Number(a.balance) || 0), 0));

    return {
      totalOutflow,
      totalInflow,
      netSavings,
      savingsRate,
      sharedOutflow,
      personalOutflow,
      sharedPercent: totalOutflow > 0 ? Math.round((sharedOutflow / totalOutflow) * 100) : 0,
      personalPercent: totalOutflow > 0 ? Math.round((personalOutflow / totalOutflow) * 100) : 0,
      categoryBreakdown: categoryBreakdown || [],
      totalLiquidBalance,
      totalCreditCardDue,
      transactionCount: monthlySpends.length
    };
  }

  resetSpendData() {
    this.spends = JSON.parse(JSON.stringify(INITIAL_SPENDS));
    this.accounts = JSON.parse(JSON.stringify(INITIAL_ACCOUNTS));
    this.budgets = JSON.parse(JSON.stringify(INITIAL_CATEGORY_BUDGETS));
    this.save();
  }

  resetAll() {
    this.vaults = cloneDefaultVaults();
    this.usageData = JSON.parse(JSON.stringify(USAGE_SPLIT_DATA));
    this.spends = JSON.parse(JSON.stringify(INITIAL_SPENDS));
    this.accounts = JSON.parse(JSON.stringify(INITIAL_ACCOUNTS));
    this.budgets = JSON.parse(JSON.stringify(INITIAL_CATEGORY_BUDGETS));
    this.save();
  }
}

export const vaultService = new VaultService();
