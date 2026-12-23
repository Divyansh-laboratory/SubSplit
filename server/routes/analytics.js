import { Router } from 'express';
import { store } from '../db/store.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();

// GET /api/analytics/summary
router.get('/summary', requireAuth, (req, res) => {
  const userId = req.userId;
  const vaults = store.getVaults(userId);
  const spends = store.getSpends(userId);

  // Escrow collection calculations
  let collectedThisCycle = 0;
  let stillPending = 0;

  for (const v of vaults) {
    for (const m of v.members || []) {
      const share = Number(m.share) || 0;
      const paid = Number(m.amountPaid) || 0;
      collectedThisCycle += paid;
      stillPending += Math.max(0, share - paid);
    }
  }

  // Monthly run rate
  const totalMonthlyRunRate = vaults.reduce((sum, v) => {
    const cost = Number(v.totalCost) || 0;
    if (v.period === 'year') return sum + cost / 12;
    if (v.period === 'quarter') return sum + cost / 3;
    return sum + cost;
  }, 0);

  const totalAnnualRunRate = Math.round(totalMonthlyRunRate * 12);

  // Spend tracker totals
  let totalDebit = 0;
  let totalCredit = 0;
  let sharedSavings = 0;

  for (const s of spends) {
    const amt = Number(s.amount) || 0;
    if (s.type === 'debit') {
      totalDebit += amt;
      if (s.isShared && s.myShare) {
        sharedSavings += (amt - Number(s.myShare));
      }
    } else if (s.type === 'credit') {
      totalCredit += amt;
    }
  }

  res.json({
    escrow: {
      collectedThisCycle,
      stillPending,
      activeVaultsCount: vaults.length,
      totalMonthlyRunRate: Math.round(totalMonthlyRunRate),
      totalAnnualRunRate
    },
    spends: {
      totalDebit,
      totalCredit,
      sharedSavings: Math.max(0, sharedSavings),
      transactionsCount: spends.length
    }
  });
});

export default router;
