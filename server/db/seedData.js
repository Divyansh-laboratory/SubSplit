import crypto from 'node:crypto';

const LEGACY_PASSWORD_SALT = 'subsplit_salt_v2026';

export function hashPassword(password) {
  const salt = crypto.randomBytes(16);
  const digest = crypto.scryptSync(password, salt, 64);
  return `scrypt$${salt.toString('hex')}$${digest.toString('hex')}`;
}

export function verifyPassword(password, storedHash) {
  if (typeof storedHash !== 'string') return false;

  if (storedHash.startsWith('scrypt$')) {
    const [, saltHex, digestHex] = storedHash.split('$');
    if (!saltHex || !digestHex || !/^[a-f0-9]{32}$/.test(saltHex) || !/^[a-f0-9]{128}$/.test(digestHex)) {
      return false;
    }
    const expected = Buffer.from(digestHex, 'hex');
    const actual = crypto.scryptSync(password, Buffer.from(saltHex, 'hex'), expected.length);
    return crypto.timingSafeEqual(actual, expected);
  }

  if (/^[a-f0-9]{64}$/i.test(storedHash)) {
    const legacyHash = crypto.createHash('sha256').update(`${password}:${LEGACY_PASSWORD_SALT}`).digest();
    return crypto.timingSafeEqual(legacyHash, Buffer.from(storedHash, 'hex'));
  }

  return false;
}

export function maskFinancialId(id) {
  if (!id) return '';
  const str = String(id).trim();
  if (str.length <= 4) return str;
  return '•••• ' + str.slice(-4);
}

export const SEED_USERS = [];
export const SEED_VAULTS = [];
export const SEED_ACCOUNTS = [];
export const SEED_BUDGETS = {};
export const SEED_SPENDS = [];
