import { Router } from 'express';
import { store } from '../db/store.js';
import { requireAuth } from '../middleware/auth.js';
import { createPaytmOrder, verifyPaytmChecksum, isPaytmConfigured } from '../services/paytm.js';

const router = Router();

router.post('/checkout', requireAuth, async (req, res, next) => {
  try {
    const merchantKey = process.env.PAYTM_MERCHANT_KEY || (process.env.NODE_ENV !== 'production' ? 'SUBKEY' : null);
    const mid = process.env.PAYTM_MID || (process.env.NODE_ENV !== 'production' ? 'SUBMID' : null);
    if (!merchantKey || !mid) {
      return res.status(503).json({ error: 'Paytm payments are not configured. Set PAYTM_MERCHANT_KEY and PAYTM_MID.' });
    }
    const { vaultId, memberId, amount } = req.body;
    const idempotencyKey = req.get('Idempotency-Key');
    if (!vaultId || !memberId || !idempotencyKey || idempotencyKey.length > 255) {
      return res.status(400).json({ error: 'vaultId, memberId, and a valid Idempotency-Key are required.' });
    }

    const vault = store.getVaultById(vaultId);
    const member = vault?.members?.find(item => item.id === memberId);
    if (!vault || !member) return res.status(404).json({ error: 'Vault or member not found.' });
    const isLinkedByEmail = !member.userId &&
      member.email?.trim().toLowerCase() === req.user.email.toLowerCase();
    if (member.userId !== req.userId && !isLinkedByEmail) {
      return res.status(403).json({ error: 'You can only pay your own vault contribution.' });
    }
    if (isLinkedByEmail) {
      member.userId = req.userId;
      store.saveToDisk();
    }

    const share = Number(member.share);
    const paid = Number(member.amountPaid) || 0;
    const remaining = Math.max(0, share - paid);
    const amountToCharge = amount === undefined ? remaining : Number(amount);
    if (!Number.isFinite(amountToCharge) || amountToCharge <= 0 || amountToCharge > remaining) {
      return res.status(400).json({ error: 'Payment amount must be positive and cannot exceed the outstanding share.' });
    }

    const previous = store.getPaymentAttemptByIdempotencyKey(idempotencyKey);
    if (previous) {
      if (previous.userId !== req.userId || previous.vaultId !== vaultId || previous.memberId !== memberId) {
        return res.status(409).json({ error: 'Idempotency key has already been used for another payment.' });
      }
      if (previous.amount !== amountToCharge) {
        return res.status(409).json({ error: 'Idempotency key was already used for a different amount.' });
      }
      if (previous.status === 'succeeded') {
        return res.json({ paymentId: previous.id, status: previous.status });
      }
      if (previous.checkoutUrl) {
        return res.json({ checkoutUrl: previous.checkoutUrl, paymentId: previous.id, status: previous.status });
      }
    }

    const activeAttempt = store.getActivePaymentAttempt(vaultId, memberId);
    if (activeAttempt) {
      if (activeAttempt.checkoutUrl) {
        return res.json({
          checkoutUrl: activeAttempt.checkoutUrl,
          paymentId: activeAttempt.id,
          status: activeAttempt.status
        });
      }
      return res.status(409).json({ error: 'A checkout session is already being created for this contribution.' });
    }

    const currency = (process.env.PAYTM_CURRENCY || 'inr').toLowerCase();
    const attempt = previous || store.createPaymentAttempt({
      userId: req.userId,
      vaultId,
      memberId,
      amount: amountToCharge,
      amountMinor: Math.round(amountToCharge * 100),
      currency,
      idempotencyKey
    });
    const configuredBaseUrl = process.env.APP_URL ||
      (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : 'http://localhost:5173');
    const frontendUrl = new URL(configuredBaseUrl);
    if (process.env.NODE_ENV === 'production' &&
        (frontendUrl.protocol !== 'https:' || !frontendUrl.hostname)) {
      const error = new Error('APP_URL or VERCEL_URL must resolve to an HTTPS URL in production.');
      error.status = 500;
      throw error;
    }
    const baseUrl = frontendUrl.origin;
    const orderResult = await createPaytmOrder({
      attempt,
      vault,
      member,
      callbackUrl: `${baseUrl}/?checkout=success&payment_id=${encodeURIComponent(attempt.id)}`
    });

    if (!orderResult.orderId || !orderResult.checkoutUrl) {
      throw new Error('Paytm returned an invalid order session.');
    }
    store.updatePaymentAttempt(attempt.id, {
      checkoutSessionId: orderResult.orderId,
      checkoutUrl: orderResult.checkoutUrl,
      status: 'pending'
    });
    return res.status(201).json({ checkoutUrl: orderResult.checkoutUrl, paymentId: attempt.id, status: 'pending' });
  } catch (error) {
    return next(error);
  }
});

router.get('/:id', requireAuth, (req, res) => {
  const attempt = store.getPaymentAttemptById(req.params.id);
  if (!attempt || attempt.userId !== req.userId) {
    return res.status(404).json({ error: 'Payment attempt not found.' });
  }
  return res.json({
    paymentId: attempt.id,
    status: attempt.status,
    paidAt: attempt.paidAt || null
  });
});

export async function handlePaytmWebhook(req, res, next) {
  const merchantKey = process.env.PAYTM_MERCHANT_KEY || (process.env.NODE_ENV !== 'production' ? 'SUBKEY' : null);
  if (!merchantKey) {
    return res.status(503).json({ error: 'Paytm webhook verification is not configured.' });
  }
  const checksumHeader = req.get('x-paytm-checksum') || req.body?.head?.signature;
  if (!verifyPaytmChecksum(req.body, checksumHeader, merchantKey)) {
    return res.status(400).json({ error: 'Invalid Paytm checksum signature.' });
  }

  try {
    const payload = Buffer.isBuffer(req.body)
      ? JSON.parse(req.body.toString('utf8'))
      : (typeof req.body === 'string' ? JSON.parse(req.body) : req.body);
    const body = payload?.body || payload;
    const orderId = body?.orderId;
    const txStatus = body?.resultInfo?.resultStatus || body?.status;
    const txnId = body?.txnId || body?.paymentId;

    if (orderId) {
      const attempt = store.getPaymentAttemptBySessionId(orderId) ||
        store.getPaymentAttemptById(orderId.replace(/^PAYTM_/, ''));

      if (!attempt) return res.status(404).json({ error: 'Payment attempt not found.' });

      if (txStatus === 'TXN_SUCCESS' || txStatus === 'SUCCESS' || txStatus === 'succeeded') {
        if (attempt.status !== 'succeeded') {
          const result = store.recordPayment(attempt.vaultId, {
            memberId: attempt.memberId,
            amount: attempt.amount,
            paymentRef: txnId || orderId,
            idempotencyKey: `paytm:${orderId}`
          });
          store.updatePaymentAttempt(attempt.id, {
            status: 'succeeded',
            paymentIntentId: txnId || null,
            paidAt: new Date().toISOString(),
            duplicate: Boolean(result?.duplicate)
          });
        }
      } else if (txStatus === 'TXN_FAILURE' || txStatus === 'FAILED' || txStatus === 'failed') {
        if (attempt.status !== 'succeeded') {
          store.updatePaymentAttempt(attempt.id, { status: 'failed' });
        }
      }
    }

    return res.json({ received: true });
  } catch (error) {
    return next(error);
  }
}

export default router;
