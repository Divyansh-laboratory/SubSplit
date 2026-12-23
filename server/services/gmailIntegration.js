import crypto from 'node:crypto';
import { store } from '../db/store.js';

const GMAIL_READONLY_SCOPE = 'https://www.googleapis.com/auth/gmail.readonly';
const GOOGLE_TOKEN_URL = 'https://oauth2.googleapis.com/token';
const GMAIL_API_URL = 'https://gmail.googleapis.com/gmail/v1/users/me';
const SERVICE_CATALOG = [
  { service: 'Netflix', category: 'Streaming', pattern: /\bnetflix\b/i },
  { service: 'Spotify', category: 'Music', pattern: /\bspotify\b/i },
  { service: 'Prime Video', category: 'Streaming', pattern: /\bprime\s*video\b|\bamazon\s*prime\b/i },
  { service: 'Disney+ Hotstar', category: 'Streaming', pattern: /\bdisney\s*\+?\s*hotstar\b|\bhotstar\b/i }
];

export class IntegrationError extends Error {
  constructor(message, status = 502) {
    super(message);
    this.name = 'IntegrationError';
    this.status = status;
  }
}

function getConfig() {
  const { GMAIL_CLIENT_ID, GMAIL_CLIENT_SECRET, GMAIL_REDIRECT_URI, GMAIL_TOKEN_ENCRYPTION_KEY } = process.env;
  if (!GMAIL_CLIENT_ID || !GMAIL_CLIENT_SECRET || !GMAIL_REDIRECT_URI || !GMAIL_TOKEN_ENCRYPTION_KEY) {
    throw new IntegrationError('Gmail integration is not configured on the server.', 503);
  }

  let redirectUri;
  try {
    redirectUri = new URL(GMAIL_REDIRECT_URI);
  } catch {
    throw new IntegrationError('Gmail redirect URI configuration is invalid.', 500);
  }
  if (process.env.NODE_ENV === 'production' && redirectUri.protocol !== 'https:') {
    throw new IntegrationError('Production Gmail redirect URI must use HTTPS.', 500);
  }

  const encryptionKey = Buffer.from(GMAIL_TOKEN_ENCRYPTION_KEY, 'base64');
  if (encryptionKey.length !== 32) {
    throw new IntegrationError('Gmail token encryption key must be a 32-byte base64 value.', 500);
  }
  return { clientId: GMAIL_CLIENT_ID, clientSecret: GMAIL_CLIENT_SECRET, redirectUri: redirectUri.toString(), encryptionKey };
}

export function encryptRefreshToken(token, encryptionKey) {
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv('aes-256-gcm', encryptionKey, iv);
  const ciphertext = Buffer.concat([cipher.update(token, 'utf8'), cipher.final()]);
  return {
    iv: iv.toString('base64'),
    authTag: cipher.getAuthTag().toString('base64'),
    ciphertext: ciphertext.toString('base64')
  };
}

export function decryptRefreshToken(encrypted, encryptionKey) {
  const decipher = crypto.createDecipheriv(
    'aes-256-gcm',
    encryptionKey,
    Buffer.from(encrypted.iv, 'base64')
  );
  decipher.setAuthTag(Buffer.from(encrypted.authTag, 'base64'));
  return Buffer.concat([
    decipher.update(Buffer.from(encrypted.ciphertext, 'base64')),
    decipher.final()
  ]).toString('utf8');
}

export function createGmailAuthorizationUrl(userId) {
  const config = getConfig();
  const state = crypto.randomBytes(32).toString('base64url');
  store.createGmailOAuthState(userId, state, new Date(Date.now() + 10 * 60 * 1000).toISOString());
  const url = new URL('https://accounts.google.com/o/oauth2/v2/auth');
  url.searchParams.set('client_id', config.clientId);
  url.searchParams.set('redirect_uri', config.redirectUri);
  url.searchParams.set('response_type', 'code');
  url.searchParams.set('scope', GMAIL_READONLY_SCOPE);
  url.searchParams.set('access_type', 'offline');
  url.searchParams.set('prompt', 'consent');
  url.searchParams.set('include_granted_scopes', 'true');
  url.searchParams.set('state', state);
  return url.toString();
}

async function readGoogleJson(url, options, errorMessage) {
  const response = await fetch(url, options);
  if (!response.ok) {
    throw new IntegrationError(errorMessage, 502);
  }
  return response.json();
}

export async function finishGmailAuthorization(code, state) {
  if (typeof code !== 'string' || !code || typeof state !== 'string' || !state) {
    throw new IntegrationError('Google authorization response is incomplete.', 400);
  }
  const userId = store.consumeGmailOAuthState(state);
  if (!userId) throw new IntegrationError('Google authorization state is invalid or expired. Please connect again.', 400);

  const config = getConfig();
  const previous = store.getGmailConnection(userId);
  const tokenResponse = await readGoogleJson(GOOGLE_TOKEN_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      code,
      client_id: config.clientId,
      client_secret: config.clientSecret,
      redirect_uri: config.redirectUri,
      grant_type: 'authorization_code'
    })
  }, 'Google authorization could not be completed.');

  if (typeof tokenResponse.access_token !== 'string') {
    throw new IntegrationError('Google did not return an access token. Please connect again.', 502);
  }
  const refreshToken = tokenResponse.refresh_token ||
    (previous ? decryptRefreshToken(previous.refreshToken, config.encryptionKey) : null);
  if (!refreshToken) {
    throw new IntegrationError('Google did not grant offline access. Please reconnect and approve access.', 502);
  }

  const profile = await readGoogleJson(`${GMAIL_API_URL}/profile`, {
    headers: { Authorization: `Bearer ${tokenResponse.access_token}` }
  }, 'Unable to read the connected Gmail account.');
  if (typeof profile.emailAddress !== 'string' || !profile.emailAddress) {
    throw new IntegrationError('Google did not return an email address for this account.', 502);
  }

  const encryptedRefreshToken = encryptRefreshToken(refreshToken, config.encryptionKey);
  store.setGmailConnection(userId, {
    emailAddress: profile.emailAddress,
    refreshToken: encryptedRefreshToken,
    connectedAt: new Date().toISOString(),
    lastSyncedAt: previous?.lastSyncedAt || null,
    lastSyncError: null
  });
  return { userId, emailAddress: profile.emailAddress };
}

function decodeBase64Url(value) {
  return Buffer.from(value.replace(/-/g, '+').replace(/_/g, '/'), 'base64').toString('utf8');
}

function collectTextParts(payload) {
  const parts = [];
  const visit = part => {
    if (part?.body?.data && (part.mimeType === 'text/plain' || part.mimeType === 'text/html')) {
      parts.push({ mimeType: part.mimeType, text: decodeBase64Url(part.body.data) });
    }
    for (const child of part?.parts || []) visit(child);
  };
  visit(payload);
  return parts;
}

function htmlToText(html) {
  return html
    .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, ' ')
    .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&quot;/gi, '"')
    .replace(/\s+/g, ' ')
    .trim();
}

function extractPeriod(text) {
  if (/\b(annual|annually|yearly|per year|each year)\b/i.test(text)) return 'year';
  if (/\b(monthly|per month|each month|every month)\b/i.test(text)) return 'month';
  return null;
}

function extractAmount(text) {
  const patterns = [
    { regex: /(?:total(?:\s+amount)?|amount\s+(?:paid|charged)|charged|paid|subscription fee|renewal amount)[^\d₹$€£]{0,24}(₹|INR|Rs\.?|USD|\$|EUR|€|GBP|£)\s*([\d,]+(?:\.\d{1,2})?)/i },
    { regex: /(₹|INR|Rs\.?|USD|\$|EUR|€|GBP|£)\s*([\d,]+(?:\.\d{1,2})?)/i }
  ];
  for (const { regex } of patterns) {
    const match = text.match(regex);
    if (!match) continue;
    const currencyToken = match[1].toUpperCase();
    const currency = currencyToken === '₹' || currencyToken.startsWith('INR') || currencyToken.startsWith('RS')
      ? 'INR'
      : currencyToken === '$' || currencyToken === 'USD'
        ? 'USD'
        : currencyToken === '€' || currencyToken === 'EUR'
          ? 'EUR'
          : 'GBP';
    const amount = Number(match[2].replace(/,/g, ''));
    if (Number.isFinite(amount) && amount > 0) return { amount, currency };
  }
  return { amount: null, currency: null };
}

function extractRenewalDate(text) {
  const match = text.match(
    /(?:next billing date|next payment date|next renewal|renews?\s+on|renewal\s+date)\s*[:-]?\s*(\d{4}-\d{2}-\d{2}|[A-Z][a-z]{2,8}\s+\d{1,2},?\s+\d{4})/i
  );
  if (!match) return null;
  const timestamp = Date.parse(match[1]);
  return Number.isNaN(timestamp) ? null : new Date(timestamp).toISOString().slice(0, 10);
}

export function parseGmailReceipt(message) {
  const headers = message.payload?.headers || [];
  const header = name => headers.find(item => item.name?.toLowerCase() === name)?.value || '';
  const subject = header('subject');
  const from = header('from');
  const textParts = collectTextParts(message.payload);
  const body = textParts.map(part => part.mimeType === 'text/html' ? htmlToText(part.text) : part.text).join(' ');
  const searchable = `${from} ${subject} ${message.snippet || ''} ${body}`;
  const matchedService = SERVICE_CATALOG.find(item => item.pattern.test(searchable));
  if (!matchedService || !/\b(receipt|charged|payment|paid|invoice|renewal|subscription|billing|membership)\b/i.test(searchable)) {
    return null;
  }

  const { amount, currency } = extractAmount(searchable);
  const receivedTimestamp = Number(message.internalDate);
  const receivedAt = Number.isFinite(receivedTimestamp)
    ? new Date(receivedTimestamp).toISOString()
    : new Date().toISOString();
  return {
    sourceMessageId: message.id,
    service: matchedService.service,
    category: matchedService.category,
    amount,
    currency,
    period: extractPeriod(searchable),
    chargedAt: receivedAt.slice(0, 10),
    renewalDate: extractRenewalDate(searchable),
    receivedAt
  };
}

async function refreshAccessToken(connection, config) {
  const refreshToken = decryptRefreshToken(connection.refreshToken, config.encryptionKey);
  const tokenResponse = await readGoogleJson(GOOGLE_TOKEN_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      client_id: config.clientId,
      client_secret: config.clientSecret,
      refresh_token: refreshToken,
      grant_type: 'refresh_token'
    })
  }, 'Gmail access token refresh failed. Reconnect Gmail if this continues.');

  if (typeof tokenResponse.access_token !== 'string') {
    throw new IntegrationError('Google did not return an access token. Reconnect Gmail.', 502);
  }
  if (tokenResponse.refresh_token) {
    connection.refreshToken = encryptRefreshToken(tokenResponse.refresh_token, config.encryptionKey);
  }
  return tokenResponse.access_token;
}

async function gmailApi(path, accessToken, errorMessage) {
  return readGoogleJson(`${GMAIL_API_URL}${path}`, {
    headers: { Authorization: `Bearer ${accessToken}` }
  }, errorMessage);
}

export async function syncGmailForUser(userId) {
  const config = getConfig();
  const connection = store.getGmailConnection(userId);
  if (!connection) throw new IntegrationError('Connect a Gmail account before syncing.', 404);

  try {
    const accessToken = await refreshAccessToken(connection, config);
    const sinceQuery = connection.lastSyncedAt
      ? `after:${Math.max(0, Math.floor(Date.parse(connection.lastSyncedAt) / 1000) - 172800)}`
      : 'newer_than:90d';
    const serviceQuery = '{Netflix Spotify "Prime Video" Hotstar}';
    const list = await gmailApi(
      `/messages?maxResults=50&q=${encodeURIComponent(`${sinceQuery} ${serviceQuery}`)}`,
      accessToken,
      'Gmail could not list receipt messages.'
    );
    const messageIds = Array.isArray(list.messages) ? list.messages : [];
    const receipts = [];
    for (let index = 0; index < messageIds.length; index += 5) {
      const chunk = messageIds.slice(index, index + 5);
      const messages = await Promise.all(chunk.map(item =>
        gmailApi(`/messages/${encodeURIComponent(item.id)}?format=full`, accessToken, 'Gmail could not read a receipt message.')
      ));
      receipts.push(...messages.map(parseGmailReceipt).filter(Boolean));
    }

    receipts.sort((a, b) => a.receivedAt.localeCompare(b.receivedAt));
    store.upsertGmailSuggestions(userId, receipts);
    if (connection.autoManageVaults === true) {
      for (const receipt of receipts) {
        const result = store.applyGmailReceiptToVault(userId, receipt);
        store.setGmailSuggestionAutomation(userId, receipt.sourceMessageId, result);
      }
    }
    connection.lastSyncedAt = new Date().toISOString();
    connection.lastSyncError = null;
    store.setGmailConnection(userId, connection);
    return {
      scannedCount: messageIds.length,
      detectedCount: receipts.length,
      lastSyncedAt: connection.lastSyncedAt,
      suggestions: store.listGmailSuggestions(userId)
    };
  } catch (error) {
    connection.lastSyncError = error.message;
    store.setGmailConnection(userId, connection);
    throw error;
  }
}

export async function syncAllGmailConnections() {
  const outcomes = [];
  for (const connection of [...store.getGmailConnections()]) {
    try {
      const result = await syncGmailForUser(connection.userId);
      outcomes.push({
        userId: connection.userId,
        ok: true,
        scannedCount: result.scannedCount,
        detectedCount: result.detectedCount
      });
    } catch (error) {
      outcomes.push({ userId: connection.userId, ok: false, error: error.message });
    }
  }
  return outcomes;
}

export async function revokeGmailConnection(userId) {
  const connection = store.getGmailConnection(userId);
  if (!connection) return false;
  const config = getConfig();
  const refreshToken = decryptRefreshToken(connection.refreshToken, config.encryptionKey);
  const response = await fetch('https://oauth2.googleapis.com/revoke', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ token: refreshToken })
  });
  if (!response.ok && response.status !== 400) {
    throw new IntegrationError('Google could not revoke Gmail access. Try again before disconnecting.', 502);
  }
  return store.deleteGmailConnection(userId);
}
