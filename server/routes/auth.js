import { Router } from 'express';
import { store } from '../db/store.js';
import { hashPassword, verifyPassword } from '../db/seedData.js';

const router = Router();

// POST /api/auth/register
router.post('/register', (req, res) => {
  try {
    const { name, email, password } = req.body;
    if (typeof name !== 'string' || !name.trim() || name.trim().length > 100) {
      return res.status(400).json({ error: 'Name must contain 1 to 100 characters.' });
    }
    if (typeof email !== 'string' || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      return res.status(400).json({ error: 'A valid email address is required.' });
    }
    if (typeof password !== 'string' || password.length < 8 || password.length > 128) {
      return res.status(400).json({ error: 'Password must contain 8 to 128 characters.' });
    }
    const user = store.createUser({ name, email, password, role: 'Member' });
    const token = store.createSession(user.id);
    res.status(201).json({ user, token });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// POST /api/auth/login
router.post('/login', (req, res) => {
  const { email, password } = req.body;
  if (typeof email !== 'string' || typeof password !== 'string' || !email.trim() || !password) {
    return res.status(400).json({ error: 'Email and password are required.' });
  }

  const user = store.findUserByEmail(email);
  if (!user) {
    return res.status(401).json({ error: 'Invalid email or password.' });
  }

  if (!verifyPassword(password, user.passwordHash)) {
    return res.status(401).json({ error: 'Invalid email or password.' });
  }

  if (/^[a-f0-9]{64}$/i.test(user.passwordHash)) {
    user.passwordHash = hashPassword(password);
    store.saveToDisk();
  }

  const token = store.createSession(user.id);
  const safeUser = { ...user };
  delete safeUser.passwordHash;
  res.json({ user: safeUser, token });
});

// GET /api/auth/me
router.get('/me', (req, res) => {
  if (!req.user) {
    return res.status(401).json({ error: 'Not authenticated' });
  }
  const safeUser = { ...req.user };
  delete safeUser.passwordHash;
  res.json({ user: safeUser });
});

router.post('/logout', (req, res) => {
  const token = req.headers.authorization?.startsWith('Bearer ')
    ? req.headers.authorization.substring(7).trim()
    : null;
  if (token) store.deleteSession(token);
  res.status(204).end();
});

export default router;
