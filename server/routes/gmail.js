import crypto from 'node:crypto';
import { Router } from 'express';
import { requireAuth } from '../middleware/auth.js';
import { store } from '../db/store.js';
import {
  createGmailAuthorizationUrl,
  finishGmailAuthorization,
  IntegrationError,
  revokeGmailConnection,
  syncAllGmailConnections,
  syncGmailForUser
} from '../services/gmailIntegration.js';

const router = Router();

function publicSuggestion(suggestion) {
  return {
    id: suggestion.id,
    service: suggestion.service,
    category: suggestion.category,
    amount: suggestion.amount,
    currency: suggestion.currency,
    period: suggestion.period,
    chargedAt: suggestion.chargedAt,
    renewalDate: suggestion.renewalDate,
    receivedAt: suggestion.receivedAt,
    priceChanged: suggestion.priceChanged,
    autoManagement: suggestion.autoManagement || null,
    status: suggestion.status
  };
}

function redirectToApp(res, status) {
  const appUrl = new URL('/', process.env.APP_URL || 'http://localhost:5173');
  appUrl.searchParams.set('gmail', status);
  appUrl.hash = '/tracker';
  res.redirect(appUrl.toString());
}

function sendIntegrationError(res, error) {
  const status = error instanceof IntegrationError ? error.status : 500;
  const message = error instanceof IntegrationError
    ? error.message
    : 'Gmail integration request failed.';
  if (!(error instanceof IntegrationError)) {
    console.error('Gmail integration request failed:', error);
  }
  res.status(status).json({ error: message });
}

router.get('/callback', async (req, res) => {
  if (req.query.error) {
    return redirectToApp(res, 'error');
  }
  try {
    await finishGmailAuthorization(req.query.code, req.query.state);
    return redirectToApp(res, 'connected');
  } catch (error) {
    console.error('Gmail OAuth callback failed:', error.message);
    return redirectToApp(res, 'error');
  }
});

router.post('/connect', requireAuth, (req, res) => {
  try {
    res.json({ authorizationUrl: createGmailAuthorizationUrl(req.userId) });
  } catch (error) {
    sendIntegrationError(res, error);
  }
});

router.post('/auto-management', requireAuth, (req, res) => {
  if (!req.body || typeof req.body.enabled !== 'boolean') {
    return res.status(400).json({ error: 'enabled must be a boolean.' });
  }
  const updated = store.setGmailAutoManageVaults(req.userId, req.body.enabled);
  if (!updated) return res.status(409).json({ error: 'Connect Gmail before changing automatic vault management.' });
  return res.json({ autoManageVaults: req.body.enabled });
});

router.get('/status', requireAuth, (req, res) => {
  const missing = [];
  if (!process.env.GMAIL_CLIENT_ID) missing.push('GMAIL_CLIENT_ID');
  if (!process.env.GMAIL_CLIENT_SECRET) missing.push('GMAIL_CLIENT_SECRET');
  if (!process.env.GMAIL_REDIRECT_URI) missing.push('GMAIL_REDIRECT_URI');
  if (!process.env.GMAIL_TOKEN_ENCRYPTION_KEY) missing.push('GMAIL_TOKEN_ENCRYPTION_KEY');

  const connection = store.getGmailConnectionStatus(req.userId);
  res.json({
    configured: missing.length === 0,
    missingVariables: missing,
    connected: Boolean(connection),
    connection,
    suggestions: store.listGmailSuggestions(req.userId).map(publicSuggestion)
  });
});

router.post('/sync', requireAuth, async (req, res) => {
  try {
    const result = await syncGmailForUser(req.userId);
    res.json({
      scannedCount: result.scannedCount,
      detectedCount: result.detectedCount,
      lastSyncedAt: result.lastSyncedAt,
      suggestions: result.suggestions.map(publicSuggestion)
    });
  } catch (error) {
    sendIntegrationError(res, error);
  }
});

router.delete('/', requireAuth, async (req, res) => {
  try {
    res.json({ disconnected: await revokeGmailConnection(req.userId) });
  } catch (error) {
    sendIntegrationError(res, error);
  }
});

router.post('/suggestions/:id/dismiss', requireAuth, (req, res) => {
  const suggestion = store.dismissGmailSuggestion(req.userId, req.params.id);
  if (!suggestion) return res.status(404).json({ error: 'Subscription suggestion not found.' });
  return res.json({ suggestion: publicSuggestion(suggestion) });
});

router.get('/cron', async (req, res) => {
  const secret = process.env.CRON_SECRET;
  const authorization = req.headers.authorization || '';
  const supplied = authorization.startsWith('Bearer ') ? authorization.slice(7) : '';
  if (!secret) return res.status(503).json({ error: 'Gmail scheduled sync is not configured.' });
  const expectedBuffer = Buffer.from(secret);
  const suppliedBuffer = Buffer.from(supplied);
  if (expectedBuffer.length !== suppliedBuffer.length ||
      !crypto.timingSafeEqual(expectedBuffer, suppliedBuffer)) {
    return res.status(401).json({ error: 'Unauthorized scheduled sync request.' });
  }

  try {
    const outcomes = await syncAllGmailConnections();
    return res.json({
      processed: outcomes.length,
      succeeded: outcomes.filter(item => item.ok).length,
      failed: outcomes.filter(item => !item.ok).length
    });
  } catch (error) {
    return sendIntegrationError(res, error);
  }
});

export default router;
