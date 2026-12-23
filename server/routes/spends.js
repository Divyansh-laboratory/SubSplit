import { Router } from 'express';
import { store } from '../db/store.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();

// GET /api/spends
router.get('/', requireAuth, (req, res) => {
  res.json({ spends: store.getSpends(req.userId) });
});

// POST /api/spends
router.post('/', requireAuth, (req, res) => {
  try {
    const { merchant, amount } = req.body;
    if (typeof merchant !== 'string' || !merchant.trim() || merchant.length > 200 ||
        !Number.isFinite(Number(amount)) || Number(amount) <= 0 ||
        (req.body.type !== undefined && !['debit', 'credit'].includes(req.body.type))) {
      return res.status(400).json({ error: 'A merchant, positive amount, and valid transaction type are required.' });
    }
    const created = store.addSpend(req.body, req.userId);
    res.status(201).json({ spend: created });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// POST /api/spends/batch
router.post('/batch', requireAuth, (req, res) => {
  try {
    const { spends } = req.body;
    if (!Array.isArray(spends)) {
      return res.status(400).json({ error: 'spends array is required' });
    }
    if (spends.length > 500) {
      return res.status(400).json({ error: 'A maximum of 500 spends can be imported at once.' });
    }
    if (spends.some(spend => spend?.type !== undefined && !['debit', 'credit'].includes(spend.type))) {
      return res.status(400).json({ error: 'Spend type must be debit or credit.' });
    }
    const added = store.batchAddSpends(spends, req.userId);
    res.status(201).json({ spends: added, count: added.length });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

router.put('/:id', requireAuth, (req, res) => {
  try {
    const editableFields = new Set([
      'date', 'merchant', 'amount', 'type', 'category', 'accountId',
      'accountLabel', 'paymentMode', 'isShared', 'splitStatus',
      'shareCount', 'myShare', 'notes', 'refId'
    ]);
    if (!req.body || typeof req.body !== 'object' || Array.isArray(req.body) ||
        Object.keys(req.body).some(key => !editableFields.has(key)) ||
        (req.body.merchant !== undefined &&
          (typeof req.body.merchant !== 'string' || !req.body.merchant.trim() || req.body.merchant.length > 200)) ||
        (req.body.amount !== undefined &&
          (!Number.isFinite(Number(req.body.amount)) || Number(req.body.amount) <= 0)) ||
        (req.body.type !== undefined && !['debit', 'credit'].includes(req.body.type))) {
      return res.status(400).json({ error: 'Spend update contains invalid fields or values.' });
    }
    const spend = store.updateSpend(req.params.id, req.body, req.userId);
    if (!spend) return res.status(404).json({ error: 'Transaction not found' });
    return res.json({ spend });
  } catch (err) {
    return res.status(400).json({ error: err.message });
  }
});

// DELETE /api/spends/:id
router.delete('/:id', requireAuth, (req, res) => {
  const success = store.deleteSpend(req.params.id, req.userId);
  if (!success) {
    return res.status(404).json({ error: 'Transaction not found' });
  }
  res.json({ success: true, id: req.params.id });
});

// GET /api/spends/accounts
router.get('/accounts', requireAuth, (req, res) => {
  res.json({ accounts: store.getAccounts(req.userId) });
});

// GET /api/spends/budgets
router.get('/budgets', requireAuth, (req, res) => {
  res.json({ budgets: store.getBudgets(req.userId) });
});

// PUT /api/spends/budgets
router.put('/budgets', requireAuth, (req, res) => {
  try {
    const updated = store.updateBudgets(req.body, req.userId);
    res.json({ budgets: updated });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

export default router;
