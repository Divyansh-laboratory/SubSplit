import { Router } from 'express';
import { store } from '../db/store.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();

router.get('/:token', (req, res) => {
  const invite = store.getVaultInvite(req.params.token);
  if (!invite) return res.status(404).json({ error: 'This invite is invalid, expired, or already used.' });
  res.json({ invite });
});

router.post('/:token/accept', requireAuth, (req, res) => {
  try {
    const vault = store.acceptVaultInvite(req.params.token, req.user);
    if (!vault) return res.status(404).json({ error: 'This invite is invalid, expired, or already used.' });
    res.json({ vault });
  } catch (error) {
    const isAuth = error.message.includes('owner cannot join');
    res.status(isAuth ? 409 : 400).json({ error: error.message });
  }
});

export default router;
