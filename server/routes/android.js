import crypto from 'node:crypto';
import { Router } from 'express';
import { requireAndroidDevice } from '../middleware/androidDeviceAuth.js';
import { requireAuth } from '../middleware/auth.js';
import { store } from '../db/store.js';

const router = Router();

router.get('/devices', requireAuth, (req, res) => {
  res.json({ devices: store.listAndroidDevices(req.userId) });
});

router.post('/pairing-code', requireAuth, (req, res) => {
  const code = crypto.randomBytes(16).toString('base64url');
  const expiresAt = new Date(Date.now() + 10 * 60 * 1000).toISOString();
  store.createAndroidPairCode(req.userId, code, expiresAt);
  res.status(201).json({ code, expiresAt });
});

router.post('/pair', (req, res) => {
  const code = typeof req.body?.code === 'string' ? req.body.code.trim() : '';
  const name = typeof req.body?.name === 'string' ? req.body.name.trim() : 'Android device';
  if (code.length < 20 || code.length > 64 || !name || name.length > 100) {
    return res.status(400).json({ error: 'A valid pairing code and device name are required.' });
  }
  const userId = store.consumeAndroidPairCode(code);
  if (!userId) return res.status(401).json({ error: 'Pairing code is invalid or expired. Generate a new code.' });

  const token = crypto.randomBytes(32).toString('base64url');
  const device = store.createAndroidDevice(
    userId,
    name,
    crypto.createHash('sha256').update(token).digest('hex')
  );
  return res.status(201).json({
    token,
    device: { id: device.id, name: device.name, createdAt: device.createdAt }
  });
});

router.delete('/devices/:id', requireAuth, (req, res) => {
  const revoked = store.revokeAndroidDevice(req.userId, req.params.id);
  if (!revoked) return res.status(404).json({ error: 'Android device not found.' });
  return res.json({ revoked: true });
});

router.post('/transactions', requireAndroidDevice, (req, res) => {
  const { transactions } = req.body || {};
  if (!Array.isArray(transactions) || transactions.length === 0 || transactions.length > 100) {
    return res.status(400).json({ error: 'transactions must contain between 1 and 100 items.' });
  }
  const seen = new Set();
  const valid = [];
  for (const transaction of transactions) {
    const parsedDate = typeof transaction?.date === 'string'
      ? Date.parse(`${transaction.date}T00:00:00.000Z`)
      : Number.NaN;
    if (!transaction || typeof transaction !== 'object' || Array.isArray(transaction) ||
        typeof transaction.merchant !== 'string' || !transaction.merchant.trim() ||
        transaction.merchant.trim().length > 200 ||
        !Number.isFinite(Number(transaction.amount)) || Number(transaction.amount) <= 0 ||
        Number(transaction.amount) > 1000000000 ||
        !['debit', 'credit'].includes(transaction.type) ||
        typeof transaction.date !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(transaction.date) ||
        Number.isNaN(parsedDate) || new Date(parsedDate).toISOString().slice(0, 10) !== transaction.date ||
        typeof transaction.refId !== 'string' || !/^SMS-[a-f0-9]{64}$/i.test(transaction.refId) ||
        typeof transaction.category !== 'string' || transaction.category.trim().length > 60 ||
        Object.keys(transaction).some(key => !['date', 'merchant', 'amount', 'type', 'category', 'refId'].includes(key))) {
      return res.status(400).json({ error: 'Transaction contains invalid or unsupported fields.' });
    }
    if (!seen.has(transaction.refId)) {
      seen.add(transaction.refId);
      valid.push({
        date: transaction.date,
        merchant: transaction.merchant.trim(),
        amount: Number(transaction.amount),
        type: transaction.type,
        category: transaction.category.trim() || 'General',
        refId: transaction.refId,
        accountId: 'android-sms-import',
        accountLabel: 'Android SMS import',
        paymentMode: 'SMS import',
        notes: 'Imported from paired Android device'
      });
    }
  }

  const existingReferences = new Set(
    store.getSpends(req.userId).map(spend => spend.refId)
  );
  const newCount = valid.filter(transaction => !existingReferences.has(transaction.refId)).length;
  const added = store.batchAddSpends(valid, req.userId);
  return res.status(201).json({
    accepted: added.length,
    imported: newCount,
    duplicates: transactions.length - newCount
  });
});

export default router;
