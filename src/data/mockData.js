// Core Data for SubSplit Web Application
// Aligned with the fintech design reference: Navy #0D1E36, Emerald #10B981, Mint #34D399, Amber #F59E0B, Coral #F87171

export const initialVaults = [
  {
    id: 'netflix',
    name: 'Netflix Premium',
    category: 'Streaming',
    totalCost: 649,
    period: 'month',
    splitModel: 'equal',
    nextRenewal: '2026-09-30',
    daysLeftText: '4 days left',
    daysLeft: 4,
    paidFraction: '3/4',
    progressPercent: 75,
    progressColor: '#10B981',
    description: '4K UHD 4-screen streaming plan with auto-escrow renewal',
    members: [
      { id: 'm1', name: 'Alex', email: 'alex@gmail.com', initial: 'A', bg: '#10B981', status: 'Paid', statusDate: 'Paid Sep 22', share: 162, amountPaid: 162 },
      { id: 'm2', name: 'Sam', email: 'sam@gmail.com', initial: 'S', bg: '#F59E0B', status: 'Pending', statusDate: 'Reminder sent', share: 162, amountPaid: 0 },
      { id: 'm3', name: 'Jordan', email: 'jordan@gmail.com', initial: 'J', bg: '#6366F1', status: 'Paid', statusDate: 'Paid Sep 21', share: 162, amountPaid: 162 },
      { id: 'm4', name: 'Kabir', email: 'kabir@gmail.com', initial: 'K', bg: '#F87171', status: 'Defaulted', statusDate: 'Missed deadline', share: 162, amountPaid: 0 }
    ],
    standbyPool: [
      { id: 'sb1', name: 'Taylor', email: 'taylor@gmail.com', joinedAt: 'Sep 22', status: 'Auto-Promoted', preAuth: true },
      { id: 'sb2', name: 'Arjun', email: 'arjun@gmail.com', joinedAt: 'Sep 23', status: 'Waiting #1', preAuth: true },
      { id: 'sb3', name: 'Meera', email: 'meera@gmail.com', joinedAt: 'Sep 24', status: 'Waiting #2', preAuth: false }
    ],
    autoReplaceNotice: "Kabir's spot was auto-replaced. Divya joined from the standby list — no action needed."
  },
  {
    id: 'spotify',
    name: 'Spotify Family',
    category: 'Music & Audio',
    totalCost: 179,
    period: 'month',
    splitModel: 'equal',
    nextRenewal: '2026-10-07',
    daysLeftText: '11 days left',
    daysLeft: 11,
    paidFraction: '3/3',
    progressPercent: 100,
    progressColor: '#10B981',
    description: 'Ad-free high fidelity music streaming for 3 verified roommates',
    members: [
      { id: 'm1', name: 'Priya', email: 'priya@gmail.com', initial: 'P', bg: '#EC4899', status: 'Paid', statusDate: 'Paid Sep 18', share: 60, amountPaid: 60 },
      { id: 'm2', name: 'Manav', email: 'manav@gmail.com', initial: 'M', bg: '#F59E0B', status: 'Paid', statusDate: 'Paid Sep 19', share: 60, amountPaid: 60 },
      { id: 'm3', name: 'Tanvi', email: 'tanvi@gmail.com', initial: 'T', bg: '#14B8A6', status: 'Paid', statusDate: 'Paid Sep 19', share: 59, amountPaid: 59 }
    ],
    standbyPool: [
      { id: 'sb4', name: 'Vikram', email: 'vikram@gmail.com', joinedAt: 'Sep 10', status: 'Waiting #1', preAuth: true }
    ],
    autoReplaceNotice: null
  },
  {
    id: 'icloud',
    name: 'iCloud+ 2TB',
    category: 'Cloud Storage',
    totalCost: 299,
    period: 'month',
    splitModel: 'equal',
    nextRenewal: '2026-09-27',
    daysLeftText: 'Due tomorrow',
    daysLeft: 1,
    isWarning: true,
    paidFraction: '1/2',
    progressPercent: 50,
    progressColor: '#F59E0B',
    description: 'Shared Apple One cloud storage & private relay',
    members: [
      { id: 'm1', name: 'Kunal', email: 'kunal@gmail.com', initial: 'K', bg: '#14B8A6', status: 'Paid', statusDate: 'Paid Sep 24', share: 150, amountPaid: 150 },
      { id: 'm2', name: 'Ananya', email: 'ananya@gmail.com', initial: 'A', bg: '#3B82F6', status: 'Pending', statusDate: 'Due tomorrow', share: 149, amountPaid: 0 }
    ],
    standbyPool: [],
    autoReplaceNotice: null
  },
  {
    id: 'cloud-storage',
    name: 'Cloud Storage 2TB',
    category: 'Cloud Storage',
    totalCost: 899,
    period: 'month',
    splitModel: 'usage-based',
    unit: 'GB',
    nextRenewal: '2026-10-05',
    daysLeftText: '9 days left',
    daysLeft: 9,
    paidFraction: '4/4',
    progressPercent: 100,
    progressColor: '#10B981',
    description: 'Multi-member cloud storage pool divided by actual storage consumed, not headcount',
    members: [
      { id: 'm1', name: 'Alex', initial: 'A', usageGb: 960, percent: 48, cost: 431, amountPaid: 431, barColor: '#10B981', status: 'Paid', statusDate: 'Paid Sep 23' },
      { id: 'm2', name: 'Sam', initial: 'S', usageGb: 580, percent: 29, cost: 261, amountPaid: 261, barColor: '#34D399', status: 'Paid', statusDate: 'Paid Sep 24' },
      { id: 'm3', name: 'Jordan', initial: 'J', usageGb: 280, percent: 14, cost: 126, amountPaid: 126, barColor: '#F59E0B', status: 'Paid', statusDate: 'Paid Sep 24' },
      { id: 'm4', name: 'Kabir', initial: 'K', usageGb: 180, percent: 9, cost: 81, amountPaid: 81, barColor: '#F87171', status: 'Paid', statusDate: 'Paid Sep 25' }
    ],
    standbyPool: [
      { id: 'sb5', name: 'Pooja', email: 'pooja@gmail.com', joinedAt: 'Sep 20', status: 'Waiting #1', preAuth: true }
    ],
    autoReplaceNotice: null
  },
  {
    id: 'chatgpt-team',
    name: 'ChatGPT Team',
    category: 'AI & Productivity',
    totalCost: 1574,
    period: 'month',
    splitModel: 'equal',
    nextRenewal: '2026-10-14',
    daysLeftText: '18 days left',
    daysLeft: 18,
    paidFraction: '2/2',
    progressPercent: 100,
    progressColor: '#10B981',
    description: 'Shared developer workspace for GPT-4o, Canvas, and code execution',
    members: [
      { id: 'm1', name: 'Alex', email: 'alex@gmail.com', initial: 'A', bg: '#10B981', status: 'Paid', statusDate: 'Paid Sep 20', share: 787, amountPaid: 787 },
      { id: 'm2', name: 'Varun', email: 'varun@gmail.com', initial: 'V', bg: '#8B5CF6', status: 'Paid', statusDate: 'Paid Sep 21', share: 787, amountPaid: 787 }
    ],
    standbyPool: [
      { id: 'sb6', name: 'Rahul', email: 'rahul@gmail.com', joinedAt: 'Sep 15', status: 'Waiting #1', preAuth: true }
    ],
    autoReplaceNotice: null
  }
];

export const summaryMetrics = {
  activeVaults: 5,
  collectedThisCycle: 3120,
  pending: 480,
  escrowGuaranteed: '100%',
  totalProtectedRupees: 3600,
  standbyTotal: 4
};

export const usageSplitReference = {
  title: 'Cloud Storage 2TB — usage-based split',
  subtitle: 'Total cost ₹899 • split by GB used, not headcount',
  totalCost: 899,
  members: [
    { id: '1', name: 'Alex', usageGb: 960, percent: 48, cost: 431, barColor: '#10B981' },
    { id: '2', name: 'Sam', usageGb: 580, percent: 29, cost: 261, barColor: '#34D399' },
    { id: '3', name: 'Jordan', usageGb: 280, percent: 14, cost: 126, barColor: '#F59E0B' },
    { id: '4', name: 'Kabir', usageGb: 180, percent: 9, cost: 81, barColor: '#F87171' }
  ]
};

export const recentActivity = [
  {
    id: 'act-1',
    type: 'standby_replace',
    title: 'Standby Auto-Replacement Executed',
    desc: "Kabir missed payment cutoff. Taylor was promoted from standby queue into Netflix Premium with ₹162 auto-debited.",
    timestamp: '2 hours ago',
    badge: 'Auto-Recovered',
    badgeColor: 'emerald'
  },
  {
    id: 'act-2',
    type: 'payment',
    title: 'UPI Auto-Debit Settled',
    desc: 'Alex settled ₹431 for Cloud Storage 2TB (usage-based allocation 960 GB).',
    timestamp: 'Yesterday',
    badge: 'Settled',
    badgeColor: 'emerald'
  },
  {
    id: 'act-3',
    type: 'reminder',
    title: 'Automated Friendly Nudge Dispatched',
    desc: 'WhatsApp reminder with 1-click UPI deep-link sent to Sam for Netflix Premium (₹162).',
    timestamp: '2 days ago',
    badge: 'Reminder Sent',
    badgeColor: 'amber'
  },
  {
    id: 'act-4',
    type: 'escrow_lock',
    title: 'Escrow Reserve Locked',
    desc: 'Full cycle reserve ₹179 secured for Spotify Family. Host exposure: ₹0.',
    timestamp: '3 days ago',
    badge: 'Secured',
    badgeColor: 'emerald'
  }
];

// Backwards-compatible export
export const referenceData = {
  summary: summaryMetrics,
  vaults: initialVaults,
  usageSplitData: usageSplitReference
};
