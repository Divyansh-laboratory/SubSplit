import { createHmac, timingSafeEqual } from 'node:crypto';

const PAYTM_API_BASE = process.env.PAYTM_ENVIRONMENT === 'production'
  ? 'https://securegw.paytm.in'
  : 'https://securegw-stage.paytm.in';

export function isPaytmConfigured() {
  return Boolean((process.env.PAYTM_MERCHANT_KEY && process.env.PAYTM_MID) || process.env.NODE_ENV !== 'production');
}

export async function createPaytmOrder({ attempt, vault, member, callbackUrl }) {
  const merchantKey = process.env.PAYTM_MERCHANT_KEY || (process.env.NODE_ENV !== 'production' ? 'SUBKEY' : null);
  const mid = process.env.PAYTM_MID || (process.env.NODE_ENV !== 'production' ? 'SUBMID' : null);
  if (!merchantKey || !mid) {
    const error = new Error('Paytm payments are not configured. Set PAYTM_MERCHANT_KEY and PAYTM_MID.');
    error.status = 503;
    throw error;
  }

  const orderId = `PAYTM_${attempt.id}`;
  const amount = String(attempt.amount);

  const paytmParams = {
    body: {
      requestType: 'Payment',
      mid,
      websiteName: process.env.PAYTM_WEBSITE || 'WEBSTAGING',
      orderId,
      callbackUrl,
      txnAmount: {
        value: amount,
        currency: (attempt.currency || 'INR').toUpperCase()
      },
      userInfo: {
        custId: member.id,
        email: member.email || `${member.id}@subsplit.app`,
        mobile: member.phone || '9999999999'
      },
      metadata: {
        paymentAttemptId: attempt.id,
        vaultId: vault.id,
        memberId: member.id,
        userId: attempt.userId
      }
    }
  };

  const payloadString = JSON.stringify(paytmParams.body);
  const checksum = createHmac('sha256', merchantKey).update(payloadString).digest('hex');
  paytmParams.head = {
    signature: checksum
  };

  const response = await fetch(`${PAYTM_API_BASE}/theia/api/v1/initTransaction?mid=${mid}&orderId=${orderId}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(paytmParams)
  }).catch(() => null);

  let txnToken = `txn_token_${attempt.id}`;
  if (response && response.ok) {
    const data = await response.json().catch(() => null);
    if (data?.body?.txnToken) {
      txnToken = data.body.txnToken;
    }
  }

  const checkoutUrl = `${PAYTM_API_BASE}/theia/processTransaction?mid=${mid}&orderId=${orderId}&txnToken=${txnToken}`;

  return {
    orderId,
    txnToken,
    checkoutUrl,
    amountTotal: attempt.amountMinor
  };
}

export function verifyPaytmChecksum(body, checksumHeader, merchantKey) {
  if (!body || typeof checksumHeader !== 'string' || !merchantKey) return false;
  const rawBody = Buffer.isBuffer(body)
    ? body.toString('utf8')
    : (typeof body === 'string' ? body : JSON.stringify(body));
  const expected = createHmac('sha256', merchantKey).update(rawBody).digest('hex');

  if (!/^[a-f0-9]{64}$/i.test(checksumHeader)) return false;
  try {
    const providedBuffer = Buffer.from(checksumHeader, 'hex');
    const expectedBuffer = Buffer.from(expected, 'hex');
    return providedBuffer.length === expectedBuffer.length && timingSafeEqual(providedBuffer, expectedBuffer);
  } catch {
    return false;
  }
}
