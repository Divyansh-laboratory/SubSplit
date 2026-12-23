import { Router } from 'express';
import { store } from '../db/store.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();

// GET /api/vaults
router.get('/', requireAuth, (req, res) => {
  const vaults = store.getVaults(req.userId);
  res.json({ vaults });
});

// GET /api/vaults/:id
router.get('/:id', requireAuth, (req, res) => {
  const vault = store.getVaultById(req.params.id);
  const canView = vault && (
    vault.ownerId === req.userId ||
    (vault.members || []).some(member => member.userId === req.userId) ||
    (vault.standbyPool || []).some(member => member.userId === req.userId)
  );
  if (!canView) {
    return res.status(404).json({ error: 'Vault not found' });
  }
  res.json({ vault });
});

// POST /api/vaults
router.post('/', requireAuth, (req, res) => {
  try {
    const { name, totalCost, members = [] } = req.body;
    if (typeof name !== 'string' || !name.trim() || name.trim().length > 100 ||
        !Number.isFinite(Number(totalCost)) || Number(totalCost) <= 0 ||
        !Array.isArray(members) || members.length > 100 ||
        (req.body.id !== undefined && (typeof req.body.id !== 'string' || req.body.id.length > 100)) ||
        members.some(member => !member || typeof member.name !== 'string' || !member.name.trim() ||
          (member.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(member.email)) ||
          (member.share !== undefined && (!Number.isFinite(Number(member.share)) || Number(member.share) < 0)))) {
      return res.status(400).json({ error: 'Vault name, positive total cost, and valid member details are required.' });
    }
    if (req.body.id && store.getVaultById(req.body.id)) {
      return res.status(409).json({ error: 'Vault ID is already in use.' });
    }
    const vault = store.createVault(req.body, req.userId);
    res.status(201).json({ vault });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// PUT /api/vaults/:id
router.put('/:id', requireAuth, (req, res) => {
  try {
    const editableFields = new Set([
      'name', 'category', 'totalCost', 'period', 'splitModel',
      'billingCycle', 'renewalDate', 'timezone', 'grace_period_days'
    ]);
    if (!req.body || typeof req.body !== 'object' || Array.isArray(req.body) ||
        Object.keys(req.body).some(key => !editableFields.has(key))) {
      return res.status(400).json({ error: 'Only supported vault settings may be updated.' });
    }
    if (req.body.name !== undefined &&
        (typeof req.body.name !== 'string' || !req.body.name.trim() || req.body.name.length > 100)) {
      return res.status(400).json({ error: 'Vault name must contain 1 to 100 characters.' });
    }
    if (req.body.totalCost !== undefined &&
        (!Number.isFinite(Number(req.body.totalCost)) || Number(req.body.totalCost) <= 0)) {
      return res.status(400).json({ error: 'Vault total cost must be a positive number.' });
    }
    if (req.body.grace_period_days !== undefined &&
        (!Number.isInteger(Number(req.body.grace_period_days)) || Number(req.body.grace_period_days) < 0 ||
         Number(req.body.grace_period_days) > 30)) {
      return res.status(400).json({ error: 'Grace period must be an integer between 0 and 30.' });
    }
    const updated = store.updateVault(req.params.id, req.body, req.userId);
    res.json({ vault: updated });
  } catch (err) {
    const isAuth = err.message.includes('Unauthorized');
    res.status(isAuth ? 403 : 400).json({ error: err.message });
  }
});

// DELETE /api/vaults/:id
router.delete('/:id', requireAuth, (req, res) => {
  try {
    const result = store.deleteVault(req.params.id, req.userId);
    res.json(result);
  } catch (err) {
    const isAuth = err.message.includes('Unauthorized');
    res.status(isAuth ? 403 : 400).json({ error: err.message });
  }
});

// POST /api/vaults/:id/members
router.post('/:id/members', requireAuth, (req, res) => {
  try {
    const vault = store.getVaultById(req.params.id);
    if (!vault) return res.status(404).json({ error: 'Vault not found' });
    if (vault.ownerId !== req.userId) return res.status(403).json({ error: 'Only the vault owner can add members.' });
    const { name, email, upiId, share } = req.body;
    if (!name) {
      return res.status(400).json({ error: 'Member name is required' });
    }
    const updated = store.addMemberToVault(req.params.id, { name, email, upiId, share });
    res.status(201).json({ vault: updated });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

router.post('/:id/invites', requireAuth, (req, res) => {
  try {
    const invite = store.createVaultInvite(req.params.id, req.userId);
    res.status(201).json({ invite });
  } catch (error) {
    const isAuth = error.message.includes('Unauthorized');
    const isMissing = error.message === 'Vault not found';
    res.status(isAuth ? 403 : (isMissing ? 404 : 400)).json({ error: error.message });
  }
});

// DELETE /api/vaults/:id/members/:memberId
router.delete('/:id/members/:memberId', requireAuth, (req, res) => {
  try {
    const updated = store.removeMemberFromVault(req.params.id, req.params.memberId, req.userId);
    res.json({ vault: updated });
  } catch (err) {
    const isAuth = err.message.includes('Unauthorized');
    res.status(isAuth ? 403 : 400).json({ error: err.message });
  }
});

// POST /api/vaults/:id/pay
router.post('/:id/pay', requireAuth, (req, res) => {
  res.status(410).json({ error: 'Payments must be completed through the verified checkout flow at /api/payments/checkout.' });
});

// POST /api/vaults/:id/standby/promote
router.post('/:id/standby/promote', requireAuth, (req, res) => {
  try {
    const vault = store.getVaultById(req.params.id);
    if (!vault) return res.status(404).json({ error: 'Vault not found' });
    if (vault.ownerId !== req.userId) return res.status(403).json({ error: 'Only the vault owner can promote standby members.' });
    const { standbyId } = req.body;
    if (!standbyId) {
      return res.status(400).json({ error: 'standbyId is required' });
    }
    const updated = store.promoteStandby(req.params.id, standbyId);
    res.json({ vault: updated });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

export default router;
