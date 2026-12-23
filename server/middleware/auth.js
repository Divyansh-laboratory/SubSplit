import { store } from '../db/store.js';

export function authenticate(req, res, next) {
  const authHeader = req.headers.authorization;

  let user = null;

  if (authHeader && authHeader.startsWith('Bearer ')) {
    const token = authHeader.substring(7).trim();
    user = store.getUserFromSession(token);
  }

  if (user) {
    req.user = user;
    req.userId = user.id;
  } else {
    // Default to public/guest
    req.user = null;
    req.userId = null;
  }

  next();
}

export function requireAuth(req, res, next) {
  if (!req.user) {
    return res.status(401).json({ error: 'Authentication required' });
  }
  next();
}
