import express from 'express';
import cors from 'cors';
import { authenticate } from './middleware/auth.js';
import { loadRequestStore } from './middleware/requestStore.js';
import { store } from './db/store.js';
import authRoutes from './routes/auth.js';
import vaultRoutes from './routes/vaults.js';
import inviteRoutes from './routes/invites.js';
import spendRoutes from './routes/spends.js';
import analyticsRoutes from './routes/analytics.js';
import paymentRoutes, { handlePaytmWebhook } from './routes/payments.js';
import gmailRoutes from './routes/gmail.js';
import androidRoutes from './routes/android.js';

const app = express();

app.disable('x-powered-by');
app.use((req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('Content-Security-Policy', "default-src 'self'; script-src 'self' 'unsafe-inline' 'unsafe-eval'; style-src 'self' 'unsafe-inline'; img-src 'self' data: https:; connect-src 'self' https:;");
  next();
});

// Middlewares
app.use(cors({
  origin: (process.env.CORS_ORIGINS || 'http://localhost:5173,http://127.0.0.1:5173')
    .split(',')
    .map(origin => origin.trim())
    .filter(Boolean),
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'Idempotency-Key', 'Stripe-Signature', 'X-Paytm-Checksum']
}));

app.use(loadRequestStore);
app.use(authenticate);

// API Health Check
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    service: 'SubSplit Recurring Micro-Escrow Backend Engine',
    timestamp: new Date().toISOString(),
    version: '1.0.0',
    environment: process.env.VERCEL ? 'vercel-serverless' : 'node-standalone',
    storage: store.usesPostgres ? 'postgresql' : 'sqlite'
  });
});

app.post('/api/payments/webhook', express.raw({ type: 'application/json', limit: '1mb' }), handlePaytmWebhook);
app.use(express.json({ limit: '1mb' }));

// Mount Routes
app.use('/api/auth', authRoutes);
app.use('/api/vaults', vaultRoutes);
app.use('/api/invites', inviteRoutes);
app.use('/api/spends', spendRoutes);
app.use('/api/integrations/gmail', gmailRoutes);
app.use('/api/integrations/android', androidRoutes);
app.use('/api/analytics', analyticsRoutes);
app.use('/api/payments', paymentRoutes);

// 404 Handler for undefined /api routes
app.use('/api', (req, res) => {
  res.status(404).json({ error: `Cannot ${req.method} ${req.originalUrl}` });
});

// Global Error Handler
app.use((err, req, res, next) => {
  console.error('API Error:', err);
  if (res.headersSent) return next(err);
  res.status(err.status || 500).json({
    error: err.status && err.status < 500 ? err.message : 'Internal Server Error'
  });
});

export default app;
