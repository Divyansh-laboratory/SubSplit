import { createHmac, timingSafeEqual } from 'node:crypto';

const STRIPE_API_BASE = 'https://api.stripe.com/v1';

export function isStripeConfigured() {
  return Boolean(process.env.STRIPE_SECRET_KEY && process.env.STRIPE_WEBHOOK_SECRET);
}

export async function createCheckoutSession({ attempt, vault, member, successUrl, cancelUrl }) {
  const secretKey = process.env.STRIPE_SECRET_KEY;
  if (!secretKey) {
    const error = new Error('Stripe payments are not configured. Set STRIPE_SECRET_KEY.');
    error.status = 503;
    throw error;
  }

  const form = new URLSearchParams({
    mode: 'payment',
    success_url: successUrl,
    cancel_url: cancelUrl,
    client_reference_id: attempt.id,
    'line_items[0][quantity]': '1',
    'line_items[0][price_data][currency]': attempt.currency,
    'line_items[0][price_data][unit_amount]': String(attempt.amountMinor),
    'line_items[0][price_data][product_data][name]': `${vault.name} contribution`,
    'line_items[0][price_data][product_data][description]': `Contribution for ${member.name}`,
    expires_at: String(Math.floor(Date.now() / 1000) + 1800),
    'metadata[paymentAttemptId]': attempt.id,
    'metadata[vaultId]': vault.id,
    'metadata[memberId]': member.id,
    'metadata[userId]': attempt.userId
  });

  const response = await fetch(`${STRIPE_API_BASE}/checkout/sessions`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${secretKey}`,
      'Content-Type': 'application/x-www-form-urlencoded',
      'Idempotency-Key': attempt.idempotencyKey
    },
    body: form
  });
  const session = await response.json();
  if (!response.ok) {
    const error = new Error(session.error?.message || 'Stripe could not create the checkout session.');
    error.status = response.status >= 400 && response.status < 500 ? 400 : 502;
    throw error;
  }
  return session;
}

export function verifyStripeSignature(rawBody, signatureHeader, secret) {
  if (!Buffer.isBuffer(rawBody) || typeof signatureHeader !== 'string' || !secret) return false;

  const values = signatureHeader.split(',').map(value => value.split('=', 2));
  const timestamp = values.find(([key]) => key === 't')?.[1];
  const signatures = values.filter(([key]) => key === 'v1').map(([, value]) => value);
  if (!timestamp || !/^\d+$/.test(timestamp) || signatures.length === 0) return false;
  if (Math.abs(Date.now() / 1000 - Number(timestamp)) > 300) return false;

  const expected = createHmacSignature(`${timestamp}.${rawBody.toString('utf8')}`, secret);
  const expectedBuffer = Buffer.from(expected, 'hex');
  return signatures.some(signature => {
    if (!/^[a-f0-9]{64}$/i.test(signature)) return false;
    const provided = Buffer.from(signature, 'hex');
    return provided.length === expectedBuffer.length && timingSafeEqual(provided, expectedBuffer);
  });
}

function createHmacSignature(payload, secret) {
  return createHmac('sha256', secret).update(payload).digest('hex');
}
