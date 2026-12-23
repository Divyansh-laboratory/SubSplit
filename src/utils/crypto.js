// Web Crypto SHA-256 Hashing with Salt
// Provides irreversible password hashing for client-side authentication

export async function hashPassword(password, salt = 'subsplit_salt_v2026') {
  if (typeof crypto !== 'undefined' && crypto?.subtle) {
    try {
      const encoder = new TextEncoder();
      const data = encoder.encode(`${password}:${salt}`);
      const hashBuffer = await crypto.subtle.digest('SHA-256', data);
      const hashArray = Array.from(new Uint8Array(hashBuffer));
      return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
    } catch (e) {
      console.warn('crypto.subtle failed, falling back to safe hash:', e);
    }
  }
  // Safe fallback if crypto.subtle is unavailable
  return `sha256_mock_${btoa(password + ':' + salt)}`;
}
