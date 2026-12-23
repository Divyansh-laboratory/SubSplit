import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { AsyncLocalStorage } from 'node:async_hooks';
import { createRequire } from 'node:module';
import pg from 'pg';
import { 
  SEED_USERS, 
  SEED_VAULTS, 
  SEED_ACCOUNTS, 
  SEED_BUDGETS, 
  SEED_SPENDS, 
  hashPassword,
  maskFinancialId
} from './seedData.js';

class DataStore {
  constructor() {
    this.requestStorage = new AsyncLocalStorage();
    const productionData = process.env.NODE_ENV === 'production' || Boolean(process.env.VERCEL);
    this.defaultData = {
      users: productionData ? [] : [...SEED_USERS],
      vaults: productionData ? [] : JSON.parse(JSON.stringify(SEED_VAULTS)),
      accounts: productionData ? [] : JSON.parse(JSON.stringify(SEED_ACCOUNTS)),
      budgets: productionData ? {} : { ...SEED_BUDGETS },
      userBudgets: productionData ? {} : {},
      spends: productionData ? [] : JSON.parse(JSON.stringify(SEED_SPENDS)),
      gmailOAuthStates: [],
      gmailConnections: [],
      gmailSuggestions: [],
      androidPairCodes: [],
      androidDevices: [],
      sessions: {},
      payments: []
    };
    this.usesPostgres = Boolean(process.env.DATABASE_URL);
    this.schemaPromise = null;
    this.database = null;
    this.pool = null;
    this.ephemeral = false;

    if (this.usesPostgres) {
      this.pool = new pg.Pool({
        connectionString: process.env.DATABASE_URL,
        max: 1,
        idleTimeoutMillis: 5000,
        connectionTimeoutMillis: 10000,
        allowExitOnIdle: true
      });
      return;
    }

    if (process.env.VERCEL) {
      // No DATABASE_URL on Vercel: keep the function bootable with in-memory state
      // instead of crashing at import time (which would 500 every request).
      // Writes are lost between invocations until a Postgres connection string is configured.
      this.ephemeral = true;
      console.error('[subsplit] DATABASE_URL is not set on Vercel — using ephemeral in-memory storage; data will not persist between requests.');
      return;
    }

    this.dbFilePath = this.resolveDbPath();
    // Lazy-load so the file module graph boots on Node versions without the built-in sqlite module.
    const { DatabaseSync } = createRequire(import.meta.url)('node:sqlite');
    this.database = new DatabaseSync(this.dbFilePath);
    this.database.exec(`
      CREATE TABLE IF NOT EXISTS app_state (
        id INTEGER PRIMARY KEY CHECK (id = 1),
        payload TEXT NOT NULL,
        updated_at TEXT NOT NULL
      )
    `);
    this.loadFromDatabase();
  }

  get data() {
    return this.requestStorage.getStore()?.data || this.defaultData;
  }

  set data(value) {
    const context = this.requestStorage.getStore();
    if (context) {
      context.data = value;
    } else {
      this.defaultData = value;
    }
  }

  resolveDbPath() {
    const dbPath = process.env.DATABASE_PATH || path.resolve(process.cwd(), 'server', 'data', 'subsplit.sqlite');
    const dataDir = path.dirname(dbPath);
    if (!fs.existsSync(dataDir)) {
      fs.mkdirSync(dataDir, { recursive: true });
    }
    return dbPath;
  }

  loadFromDatabase() {
    const row = this.database.prepare('SELECT payload FROM app_state WHERE id = 1').get();
    if (row) {
      this.data = this.normalizeState(JSON.parse(row.payload));
      return;
    }

    const legacyPath = path.resolve(process.cwd(), 'server', 'data', 'db.json');
    if (process.env.NODE_ENV !== 'test' && fs.existsSync(legacyPath)) {
      const parsed = JSON.parse(fs.readFileSync(legacyPath, 'utf-8'));
      if (!parsed || typeof parsed !== 'object') {
        throw new Error(`Invalid legacy database file: ${legacyPath}`);
      }
      const legacyData = { ...parsed };
      delete legacyData.inboxSms;
      this.data = {
        ...this.data,
        ...legacyData,
        accounts: Array.isArray(parsed.accounts) ? parsed.accounts : this.data.accounts,
        spends: Array.isArray(parsed.spends) ? parsed.spends : this.data.spends,
        userBudgets: parsed.userBudgets || {},
        payments: Array.isArray(parsed.payments) ? parsed.payments : []
      };
    }
    this.saveToDisk();
  }

  normalizeState(parsed) {
    const defaults = this.defaultData;
    return {
      users: Array.isArray(parsed.users) ? parsed.users : defaults.users,
      vaults: Array.isArray(parsed.vaults) ? parsed.vaults : defaults.vaults,
      accounts: Array.isArray(parsed.accounts) ? parsed.accounts : defaults.accounts,
      budgets: parsed.budgets || defaults.budgets,
      userBudgets: parsed.userBudgets || {},
      spends: Array.isArray(parsed.spends) ? parsed.spends : defaults.spends,
      gmailOAuthStates: Array.isArray(parsed.gmailOAuthStates) ? parsed.gmailOAuthStates : [],
      gmailConnections: Array.isArray(parsed.gmailConnections) ? parsed.gmailConnections : [],
      gmailSuggestions: Array.isArray(parsed.gmailSuggestions) ? parsed.gmailSuggestions : [],
      androidPairCodes: Array.isArray(parsed.androidPairCodes) ? parsed.androidPairCodes : [],
      androidDevices: Array.isArray(parsed.androidDevices) ? parsed.androidDevices : [],
      sessions: parsed.sessions || {},
      payments: Array.isArray(parsed.payments) ? parsed.payments : []
    };
  }

  async beginRequest(req, res, next) {
    if (!this.usesPostgres) return next();

    let client;
    try {
      if (!this.schemaPromise) {
        this.schemaPromise = this.pool.query(`
          CREATE TABLE IF NOT EXISTS app_state (
            id INTEGER PRIMARY KEY CHECK (id = 1),
            payload JSONB NOT NULL,
            updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
          )
        `);
      }
      await this.schemaPromise;

      // Vercel cron and Google OAuth callbacks use GET but update persistent integration state.
      const isIntegrationWrite = req.method === 'GET' &&
        ['/api/integrations/gmail/cron', '/api/integrations/gmail/callback'].includes(req.path);
      const isWrite = isIntegrationWrite || !['GET', 'HEAD', 'OPTIONS'].includes(req.method);
      client = isWrite ? await this.pool.connect() : null;
      const queryable = client || this.pool;
      if (client) await client.query('BEGIN');

      const initialState = JSON.stringify(this.defaultData);
      await queryable.query(
        'INSERT INTO app_state (id, payload) VALUES (1, $1::jsonb) ON CONFLICT (id) DO NOTHING',
        [initialState]
      );
      const result = await queryable.query(
        `SELECT payload FROM app_state WHERE id = 1${client ? ' FOR UPDATE' : ''}`
      );
      const context = {
        data: this.normalizeState(typeof result.rows[0].payload === 'string'
          ? JSON.parse(result.rows[0].payload)
          : result.rows[0].payload),
        client,
        dirty: false,
        finishing: false
      };
      client = null;

      const originalEnd = res.end.bind(res);
      res.end = (...args) => {
        if (context.finishing) return res;
        context.finishing = true;
        this.finishRequest(context, res.statusCode < 500)
          .then(() => originalEnd(...args))
          .catch(error => {
            console.error('Failed to persist request state:', error);
            if (!res.headersSent) {
              res.statusCode = 500;
              res.removeHeader('Content-Length');
              res.setHeader('Content-Type', 'application/json; charset=utf-8');
              originalEnd(JSON.stringify({ error: 'Database persistence failed.' }));
            } else {
              res.destroy(error);
            }
          });
        return res;
      };

      res.on('close', () => {
        if (!context.finishing) {
          context.finishing = true;
          this.finishRequest(context, false).catch(error => {
            console.error('Failed to release database transaction:', error);
          });
        }
      });

      this.requestStorage.run(context, next);
    } catch (error) {
      if (client) {
        await client.query('ROLLBACK').catch(() => {});
        client.release();
      }
      return next(error);
    }
  }

  async finishRequest(context, commit) {
    if (!context.client) return;
    try {
      if (commit && context.dirty) {
        await context.client.query(
          'UPDATE app_state SET payload = $1::jsonb, updated_at = NOW() WHERE id = 1',
          [JSON.stringify(context.data)]
        );
      }
      await context.client.query(commit ? 'COMMIT' : 'ROLLBACK');
    } catch (error) {
      await context.client.query('ROLLBACK').catch(() => {});
      throw error;
    } finally {
      context.client.release();
      context.client = null;
    }
  }

  saveToDisk() {
    if (this.ephemeral) {
      throw new Error('Persistence disabled: DATABASE_URL not configured for Vercel.');
    }
    if (this.usesPostgres) {
      const context = this.requestStorage.getStore();
      if (!context) {
        throw new Error('PostgreSQL writes must run inside an API request transaction.');
      }
      context.dirty = true;
      return;
    }
    this.database.prepare(`
      INSERT INTO app_state (id, payload, updated_at)
      VALUES (1, ?, ?)
      ON CONFLICT(id) DO UPDATE SET payload = excluded.payload, updated_at = excluded.updated_at
    `).run(JSON.stringify(this.data), new Date().toISOString());
  }

  // Auth & Users
  getUsers() {
    return this.data.users.map(user => {
      const safeUser = { ...user };
      delete safeUser.passwordHash;
      return safeUser;
    });
  }

  findUserById(id) {
    return this.data.users.find(u => u.id === id) || null;
  }

  findUserByEmail(email) {
    if (!email) return null;
    return this.data.users.find(u => u.email.toLowerCase() === email.toLowerCase().trim()) || null;
  }

  createUser({ name, email, password, role = 'Member' }) {
    const existing = this.findUserByEmail(email);
    if (existing) {
      throw new Error('A user with this email already exists.');
    }
    const cleanName = name.trim();
    const newUser = {
      id: `user-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
      name: cleanName,
      email: email.trim().toLowerCase(),
      passwordHash: hashPassword(password),
      role,
      initial: cleanName.charAt(0).toUpperCase() || 'U',
      bg: '#2FBE7B',
      isHost: false,
      createdAt: new Date().toISOString()
    };
    this.data.users.push(newUser);
    this.saveToDisk();
    const safeUser = { ...newUser };
    delete safeUser.passwordHash;
    return safeUser;
  }

  createSession(userId) {
    const token = crypto.randomBytes(32).toString('base64url');
    this.data.sessions[token] = {
      userId,
      createdAt: new Date().toISOString(),
      expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString()
    };
    this.saveToDisk();
    return token;
  }

  getUserFromSession(token) {
    if (!token) return null;
    const session = this.data.sessions[token];
    if (!session) return null;
    if (!session.expiresAt || Date.parse(session.expiresAt) <= Date.now()) {
      delete this.data.sessions[token];
      this.saveToDisk();
      return null;
    }
    return this.findUserById(session.userId);
  }

  deleteSession(token) {
    if (!this.data.sessions[token]) return false;
    delete this.data.sessions[token];
    this.saveToDisk();
    return true;
  }

  createPaymentAttempt(payment) {
    const existing = this.data.payments.find(item => item.idempotencyKey === payment.idempotencyKey);
    if (existing) return existing;
    const attempt = {
      id: `payment-${crypto.randomUUID()}`,
      status: 'creating',
      createdAt: new Date().toISOString(),
      ...payment
    };
    this.data.payments.push(attempt);
    this.saveToDisk();
    return attempt;
  }

  getPaymentAttemptByIdempotencyKey(key) {
    return this.data.payments.find(item => item.idempotencyKey === key) || null;
  }

  getPaymentAttemptById(id) {
    return this.data.payments.find(item => item.id === id) || null;
  }

  getPaymentAttemptBySessionId(sessionId) {
    return this.data.payments.find(item => item.checkoutSessionId === sessionId) || null;
  }

  getActivePaymentAttempt(vaultId, memberId) {
    return this.data.payments.find(item =>
      item.vaultId === vaultId && item.memberId === memberId &&
      ['creating', 'pending'].includes(item.status)
    ) || null;
  }

  updatePaymentAttempt(id, updates) {
    const index = this.data.payments.findIndex(item => item.id === id);
    if (index === -1) throw new Error(`Payment attempt not found: ${id}`);
    this.data.payments[index] = { ...this.data.payments[index], ...updates, updatedAt: new Date().toISOString() };
    this.saveToDisk();
    return this.data.payments[index];
  }

  // Vaults
  getVaults(userId = null) {
    if (!userId) {
      return this.data.vaults;
    }
    // Return vaults where user is owner, member, or in standby pool
    return this.data.vaults.filter(v => {
      const isOwner = v.ownerId === userId;
      const isMember = (v.members || []).some(m => m.userId === userId || m.id === userId);
      const isStandby = (v.standbyPool || []).some(s => s.userId === userId);
      return isOwner || isMember || isStandby;
    });
  }

  getVaultById(id) {
    return this.data.vaults.find(v => v.id === id) || null;
  }

  createVault(vaultData, ownerId = 'user-aanya') {
    const newId = vaultData.id || `vault-${crypto.randomUUID()}`;
    const totalCost = Number(vaultData.totalCost);
    const members = Array.isArray(vaultData.members)
      ? vaultData.members.map((member, index) => {
        const memberName = member.name.trim();
        const email = typeof member.email === 'string' ? member.email.trim().toLowerCase() : '';
        const linkedUser = email ? this.findUserByEmail(email) : null;
        const memberCount = Math.max(1, vaultData.members.length);
        const totalUnits = Math.round(totalCost);
        const baseShare = Math.floor(totalUnits / memberCount);
        const remainder = totalUnits % memberCount;
        return {
          id: `m-${crypto.randomUUID()}`,
          userId: member.userId || linkedUser?.id || null,
          name: memberName,
          email: email || undefined,
          initial: memberName.charAt(0).toUpperCase(),
          bg: '#3B82F6',
          status: 'Pending',
          statusDate: 'Joined recently',
          share: member.share !== undefined && Number.isFinite(Number(member.share))
            ? Number(member.share)
            : baseShare + (index < remainder ? 1 : 0),
          amountPaid: 0,
          hasStreak: false,
          streakCount: 0
        };
      })
      : [];

    const defaultRen = new Date(Date.now() + 30 * 86400000);
    const renDate = vaultData.renewalDate ? new Date(vaultData.renewalDate) : defaultRen;
    const diffDays = Math.max(0, Math.round((renDate.getTime() - new Date().setHours(0,0,0,0)) / (1000 * 3600 * 24)));
    const renewalDateIso = renDate.toISOString().split('T')[0];

    const newVault = {
      id: newId,
      name: vaultData.name || 'Untitled Vault',
      category: vaultData.category || 'General',
      totalCost,
      period: vaultData.period || 'month',
      splitModel: vaultData.splitModel || 'equal',
      daysLeftText: vaultData.daysLeftText || `${diffDays}d left`,
      daysLeft: Number(vaultData.daysLeft) >= 0 ? Number(vaultData.daysLeft) : diffDays,
      renewalDate: vaultData.renewalDate || renewalDateIso,
      billingCycle: vaultData.billingCycle || 'monthly',
      timezone: vaultData.timezone || 'Asia/Kolkata',
      grace_period_days: Number(vaultData.grace_period_days) || 2,
      ownerId,
      paidFraction: '0/' + (members.length || 1),
      progressPercent: 0,
      progressColor: '#FF6B54',
      members,
      pendingInvites: vaultData.pendingInvites || [],
      inviteLinks: [],
      standbyPool: vaultData.standbyPool || [],
      standbyHistory: [],
      transactions: [],
      auditLog: [
        {
          id: `audit-${Date.now()}`,
          action: 'VAULT_CREATED',
          timestamp: new Date().toISOString(),
          actorId: ownerId,
          details: `Vault "${vaultData.name}" initialized`
        }
      ],
      replacementBanner: null
    };

    this.data.vaults.unshift(newVault);
    this.saveToDisk();
    return newVault;
  }

  applyGmailReceiptToVault(userId, receipt) {
    if (!userId || !receipt || receipt.currency !== 'INR' ||
        !Number.isFinite(Number(receipt.amount)) || Number(receipt.amount) <= 0 ||
        !['month', 'year'].includes(receipt.period) ||
        !['Netflix', 'Spotify', 'Prime Video', 'Disney+ Hotstar'].includes(receipt.service)) {
      return { status: 'incomplete' };
    }

    const managed = this.data.vaults.filter(vault =>
      vault.ownerId === userId && vault.gmailManagedService === receipt.service
    );
    if (managed.length > 1) return { status: 'duplicate_managed_vaults' };

    const servicePattern = {
      Netflix: /\bnetflix\b/i,
      Spotify: /\bspotify\b/i,
      'Prime Video': /\bprime\s*video\b|\bamazon\s*prime\b/i,
      'Disney+ Hotstar': /\bdisney\s*\+?\s*hotstar\b|\bhotstar\b/i
    }[receipt.service];
    const matchingOwnedVaults = this.data.vaults.filter(vault =>
      vault.ownerId === userId && servicePattern.test(vault.name || '')
    );
    const existing = managed[0];
    if (!existing && matchingOwnedVaults.length > 0) return { status: 'manual_vault_exists' };
    if (existing && (existing.members?.length || existing.pendingInvites?.length ||
        existing.inviteLinks?.length || existing.transactions?.length)) {
      return { status: 'vault_in_use', vaultId: existing.id };
    }

    const updates = {
      totalCost: Number(receipt.amount),
      period: receipt.period,
      billingCycle: receipt.period === 'year' ? 'annual' : 'monthly',
      ...(receipt.renewalDate ? { renewalDate: receipt.renewalDate } : {})
    };
    const sourceAt = receipt.receivedAt || receipt.chargedAt;
    if (existing) {
      if (existing.gmailLastAutoValues &&
          (Number(existing.totalCost) !== Number(existing.gmailLastAutoValues.totalCost) ||
           existing.period !== existing.gmailLastAutoValues.period ||
           (existing.gmailLastAutoValues.renewalDate &&
            existing.renewalDate !== existing.gmailLastAutoValues.renewalDate))) {
        return { status: 'manual_override', vaultId: existing.id };
      }
      if (existing.gmailLastAutoReceiptAt &&
          sourceAt && Date.parse(sourceAt) <= Date.parse(existing.gmailLastAutoReceiptAt)) {
        return { status: 'unchanged', vaultId: existing.id };
      }
      const updated = this.updateVault(existing.id, {
        ...updates,
        gmailLastAutoValues: {
          totalCost: updates.totalCost,
          period: updates.period,
          renewalDate: updates.renewalDate || existing.renewalDate
        },
        gmailLastAutoReceiptAt: sourceAt || new Date().toISOString(),
        gmailLastAutoMessageId: receipt.sourceMessageId || existing.gmailLastAutoMessageId
      }, userId);
      return { status: 'updated', vaultId: updated.id };
    }

    const vault = this.createVault({
      name: receipt.service,
      category: receipt.category || 'Streaming',
      ...updates,
      members: [],
      gmailManagedService: receipt.service,
      gmailLastAutoValues: {
        totalCost: updates.totalCost,
        period: updates.period,
        renewalDate: updates.renewalDate || null
      },
      gmailLastAutoReceiptAt: sourceAt || new Date().toISOString(),
      gmailLastAutoMessageId: receipt.sourceMessageId || null
    }, userId);
    return { status: 'created', vaultId: vault.id };
  }

  createVaultInvite(vaultId, actorUserId) {
    const vault = this.getVaultById(vaultId);
    if (!vault) throw new Error('Vault not found');
    if (vault.ownerId !== actorUserId) throw new Error('Unauthorized: Only the vault owner can invite members.');

    const token = crypto.randomBytes(32).toString('base64url');
    const invite = {
      tokenHash: crypto.createHash('sha256').update(token).digest('hex'),
      createdBy: actorUserId,
      createdAt: new Date().toISOString(),
      expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
      acceptedUsers: []
    };
    vault.inviteLinks = [...(vault.inviteLinks || []), invite];
    this.saveToDisk();
    return { token, expiresAt: invite.expiresAt };
  }

  getVaultInvite(token) {
    if (typeof token !== 'string' || token.length < 32 || token.length > 128) return null;
    const tokenHash = crypto.createHash('sha256').update(token).digest('hex');
    const vault = this.data.vaults.find(item =>
      (item.inviteLinks || []).some(invite =>
        invite.tokenHash === tokenHash &&
        Date.parse(invite.expiresAt) > Date.now()
      )
    );
    if (!vault) return null;
    return {
      vaultId: vault.id,
      name: vault.name,
      category: vault.category,
      totalCost: vault.totalCost,
      period: vault.period,
      splitModel: vault.splitModel,
      memberCount: (vault.members || []).length
    };
  }

  acceptVaultInvite(token, user) {
    if (typeof token !== 'string' || token.length < 32 || token.length > 128) return null;
    const tokenHash = crypto.createHash('sha256').update(token).digest('hex');
    const vault = this.data.vaults.find(item =>
      (item.inviteLinks || []).some(invite =>
        invite.tokenHash === tokenHash &&
        Date.parse(invite.expiresAt) > Date.now()
      )
    );
    if (!vault) return null;
    if (vault.ownerId === user.id) throw new Error('The vault owner cannot join their own invite.');

    const normalizedName = user.name.trim().toLowerCase();
    const existingMember = (vault.members || []).find(member =>
      member.userId === user.id ||
      member.email?.toLowerCase() === user.email?.toLowerCase() ||
      (!member.userId && !member.email && member.name.trim().toLowerCase() === normalizedName)
    );
    
    const invite = (vault.inviteLinks || []).find(item => item.tokenHash === tokenHash);
    if (invite && !invite.acceptedUsers) {
      invite.acceptedUsers = invite.acceptedBy ? [invite.acceptedBy] : [];
    }

    if (existingMember) {
      if (!existingMember.userId || !existingMember.email) {
        existingMember.userId = user.id;
        existingMember.name = user.name;
        existingMember.email = user.email;
        this.saveToDisk();
      }
      if (invite && !invite.acceptedUsers.includes(user.id)) {
        invite.acceptedUsers.push(user.id);
        this.saveToDisk();
      }
      return vault;
    }

    const members = vault.members || [];
    const memberCount = members.length + 1;
    const totalCost = Number(vault.totalCost) || 0;
    const totalUnits = Math.round(totalCost);
    const baseShare = Math.floor(totalUnits / Math.max(1, memberCount));
    const remainder = totalUnits % Math.max(1, memberCount);
    const share = vault.splitModel === 'equal' ? (baseShare + (members.length < remainder ? 1 : 0)) : 0;
    
    const member = {
      id: `m-${crypto.randomUUID()}`,
      userId: user.id,
      name: user.name,
      email: user.email,
      initial: user.name.charAt(0).toUpperCase(),
      bg: '#3B82F6',
      status: 'Pending',
      statusDate: 'Joined recently',
      share,
      amountPaid: 0,
      hasStreak: false,
      streakCount: 0
    };
    const updatedMembers = [...members, member];
    if (vault.splitModel === 'equal') {
      vault.members = updatedMembers.map((existing, memberIndex) => {
        const amountPaid = Number(existing.amountPaid) || 0;
        const memberShare = baseShare + (memberIndex < remainder ? 1 : 0);
        return {
          ...existing,
          share: memberShare,
          status: amountPaid >= memberShare ? 'Paid' : (amountPaid > 0 ? 'Partial' : 'Pending')
        };
      });
    } else {
      vault.members = updatedMembers;
    }
    const paidCount = vault.members.filter(item => item.status === 'Paid').length;
    const totalCollected = vault.members.reduce((sum, item) => sum + (Number(item.amountPaid) || 0), 0);
    vault.paidFraction = `${paidCount}/${vault.members.length}`;
    vault.progressPercent = Math.min(100, Math.round((totalCollected / Math.max(1, Number(vault.totalCost) || 0)) * 100));
    vault.progressColor = totalCollected >= Number(vault.totalCost)
      ? '#2FBE7B'
      : (totalCollected > 0 ? '#F0A93B' : '#63728A');

    if (invite && !invite.acceptedUsers.includes(user.id)) {
      invite.acceptedUsers.push(user.id);
    }
    this.saveToDisk();
    return vault;
  }

  updateVault(vaultId, updates, actorUserId = null) {
    const index = this.data.vaults.findIndex(v => v.id === vaultId);
    if (index === -1) {
      throw new Error(`Vault not found: ${vaultId}`);
    }

    const current = this.data.vaults[index];
    if (actorUserId && current.ownerId && current.ownerId !== actorUserId) {
      throw new Error('Unauthorized: Only vault owner can modify vault settings.');
    }

    const updated = { ...current, ...updates };

    // Rebalance shares if equal split and cost changed
    if (updates.totalCost !== undefined && updated.members && updated.members.length > 0 && updated.splitModel === 'equal') {
      const newCost = Number(updates.totalCost) || 0;
      const perMember = Math.round(newCost / updated.members.length);
      updated.members = updated.members.map(m => {
        const amtPaid = m.status === 'Paid' ? perMember : Math.min(m.amountPaid || 0, perMember);
        const isFull = amtPaid >= perMember;
        return {
          ...m,
          share: perMember,
          amountPaid: amtPaid,
          status: isFull ? 'Paid' : (amtPaid > 0 ? 'Partial' : 'Pending')
        };
      });
      const paidCount = updated.members.filter(m => m.status === 'Paid').length;
      const totalCollected = updated.members.reduce((sum, m) => sum + (Number(m.amountPaid) || 0), 0);
      const totalPct = Math.min(100, Math.round((totalCollected / Math.max(1, newCost)) * 100));
      updated.paidFraction = `${paidCount}/${updated.members.length}`;
      updated.progressPercent = totalPct;
      updated.progressColor = totalPct === 100 ? '#2FBE7B' : (totalPct >= 50 ? '#F0A93B' : '#FF6B54');
    }

    this.data.vaults[index] = updated;
    this.saveToDisk();
    return updated;
  }

  deleteVault(vaultId, actorUserId = null) {
    const vault = this.getVaultById(vaultId);
    if (!vault) throw new Error(`Vault not found: ${vaultId}`);
    if (actorUserId && vault.ownerId && vault.ownerId !== actorUserId) {
      throw new Error('Unauthorized: Only vault owner can delete this vault.');
    }
    this.data.vaults = this.data.vaults.filter(v => v.id !== vaultId);
    this.saveToDisk();
    return { success: true, deletedId: vaultId };
  }

  addMemberToVault(vaultId, { name, email = '', upiId = '', share = null }) {
    const vault = this.getVaultById(vaultId);
    if (!vault) throw new Error(`Vault not found: ${vaultId}`);

    const currentMembers = vault.members || [];
    const newTotalMembers = currentMembers.length + 1;
    const linkedUser = email ? this.findUserByEmail(email) : null;
    const totalCost = Number(vault.totalCost) || 0;
    const totalUnits = Math.round(totalCost);
    const baseShare = Math.floor(totalUnits / Math.max(1, newTotalMembers));
    const remainder = totalUnits % Math.max(1, newTotalMembers);

    const calculatedShare = share !== null && Number(share) > 0 
      ? Number(share) 
      : baseShare;

    const newMember = {
      id: `m-${crypto.randomUUID()}`,
      userId: linkedUser?.id || null,
      name: name.trim(),
      email: email.trim() || undefined,
      initial: name.trim().charAt(0).toUpperCase() || 'M',
      bg: '#3B82F6',
      status: 'Pending',
      statusDate: 'Joined recently',
      share: calculatedShare,
      amountPaid: 0,
      hasStreak: false,
      streakCount: 0,
      paymentRef: upiId ? maskFinancialId(upiId) : null
    };

    let updatedMembers;
    if (vault.splitModel === 'equal') {
      const allMembers = [...currentMembers, newMember];
      updatedMembers = allMembers.map((m, index) => {
        const memberShare = baseShare + (index < remainder ? 1 : 0);
        const amountPaid = Number(m.amountPaid) || 0;
        return {
          ...m,
          share: memberShare,
          status: amountPaid >= memberShare ? 'Paid' : (amountPaid > 0 ? 'Partial' : 'Pending')
        };
      });
    } else {
      updatedMembers = [...currentMembers, newMember];
    }

    const paidCount = updatedMembers.filter(m => m.status === 'Paid').length;
    const totalCollected = updatedMembers.reduce((sum, m) => sum + (Number(m.amountPaid) || 0), 0);
    const totalPct = Math.min(100, Math.round((totalCollected / Math.max(1, totalCost)) * 100));

    return this.updateVault(vaultId, {
      members: updatedMembers,
      paidFraction: `${paidCount}/${updatedMembers.length}`,
      progressPercent: totalPct,
      progressColor: totalPct === 100 ? '#2FBE7B' : (totalPct >= 50 ? '#F0A93B' : '#FF6B54')
    });
  }

  removeMemberFromVault(vaultId, memberId, actorUserId = null) {
    const vault = this.getVaultById(vaultId);
    if (!vault) throw new Error(`Vault not found: ${vaultId}`);

    const currentMembers = vault.members || [];
    const member = currentMembers.find(m => m.id === memberId);
    if (!member) throw new Error(`Member not found: ${memberId}`);

    const isSelfLeaving = actorUserId && (member.userId === actorUserId || member.id === actorUserId);
    if (!isSelfLeaving && actorUserId && vault.ownerId && vault.ownerId !== actorUserId) {
      throw new Error('Unauthorized: Only vault owner or the member themselves can perform removal.');
    }

    const updatedMembers = currentMembers.filter(m => m.id !== memberId);
    const newTotalMembers = updatedMembers.length;

    let adjustedMembers = updatedMembers;
    if (vault.splitModel === 'equal' && newTotalMembers > 0) {
      const perMember = Math.round((vault.totalCost || 0) / newTotalMembers);
      adjustedMembers = updatedMembers.map(m => ({
        ...m,
        share: perMember,
        status: (m.amountPaid || 0) >= perMember ? 'Paid' : ((m.amountPaid || 0) > 0 ? 'Partial' : 'Pending')
      }));
    }

    const paidCount = adjustedMembers.filter(m => m.status === 'Paid').length;
    const totalCollected = adjustedMembers.reduce((sum, m) => sum + (Number(m.amountPaid) || 0), 0);
    const totalCost = Number(vault.totalCost) || 1;
    const totalPct = Math.min(100, Math.round((totalCollected / totalCost) * 100));

    return this.updateVault(vaultId, {
      members: adjustedMembers,
      paidFraction: `${paidCount}/${adjustedMembers.length}`,
      progressPercent: totalPct,
      progressColor: totalPct === 100 ? '#2FBE7B' : (totalPct >= 50 ? '#F0A93B' : '#FF6B54')
    });
  }

  recordPayment(vaultId, { memberId, amount, paymentRef, idempotencyKey = null }) {
    const numAmount = Number(amount);
    if (isNaN(numAmount) || numAmount <= 0) {
      throw new Error('Payment amount must be a positive number greater than zero.');
    }

    const vault = this.getVaultById(vaultId);
    if (!vault) throw new Error(`Vault not found: ${vaultId}`);

    // Check duplicate idempotency key
    if (idempotencyKey) {
      const duplicate = (vault.transactions || []).some(t => t.idempotencyKey === idempotencyKey);
      if (duplicate) {
        return { duplicate: true, vault };
      }
    }

    const members = vault.members || [];
    const memberIndex = members.findIndex(m => m.id === memberId || m.userId === memberId);
    if (memberIndex === -1) throw new Error(`Member not found: ${memberId}`);

    const member = members[memberIndex];
    const prevPaid = Number(member.amountPaid) || 0;
    const newAmountPaid = prevPaid + numAmount;
    const isFull = newAmountPaid >= (Number(member.share) || 0);

    const updatedMember = {
      ...member,
      amountPaid: newAmountPaid,
      status: isFull ? 'Paid' : 'Partial',
      statusDate: `Paid ${new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}`,
      paymentRef: paymentRef ? maskFinancialId(paymentRef) : member.paymentRef,
      hasStreak: isFull ? true : member.hasStreak,
      streakCount: isFull ? (member.streakCount || 0) + 1 : member.streakCount,
      overdueDays: 0
    };

    const updatedMembers = [...members];
    updatedMembers[memberIndex] = updatedMember;

    const newTxn = {
      id: `txn-${Date.now()}`,
      vaultId,
      memberId: member.id,
      memberName: member.name,
      type: 'contribution',
      amount: numAmount,
      timestamp: new Date().toISOString(),
      paymentRef: paymentRef ? maskFinancialId(paymentRef) : null,
      idempotencyKey
    };

    const paidCount = updatedMembers.filter(m => m.status === 'Paid').length;
    const totalCollected = updatedMembers.reduce((sum, m) => sum + (Number(m.amountPaid) || 0), 0);
    const totalCost = Number(vault.totalCost) || 1;
    const totalPct = Math.min(100, Math.round((totalCollected / totalCost) * 100));

    return this.updateVault(vaultId, {
      members: updatedMembers,
      transactions: [newTxn, ...(vault.transactions || [])],
      paidFraction: `${paidCount}/${updatedMembers.length}`,
      progressPercent: totalPct,
      progressColor: totalPct === 100 ? '#2FBE7B' : (totalPct >= 50 ? '#F0A93B' : '#FF6B54')
    });
  }

  promoteStandby(vaultId, standbyId) {
    const vault = this.getVaultById(vaultId);
    if (!vault) throw new Error(`Vault not found: ${vaultId}`);

    const standby = (vault.standbyPool || []).find(s => s.id === standbyId);
    if (!standby) throw new Error(`Standby candidate not found: ${standbyId}`);

    const members = vault.members || [];
    const share = Math.round((vault.totalCost || 0) / Math.max(1, members.length + 1));

    const newMember = {
      id: `m-${standby.id}`,
      userId: standby.userId,
      name: standby.name,
      email: standby.email,
      initial: standby.name.charAt(0).toUpperCase(),
      bg: '#2FBE7B',
      status: 'Paid',
      statusDate: 'Pre-auth auto-filled',
      share,
      amountPaid: share,
      hasStreak: true,
      streakCount: 1,
      paymentRef: maskFinancialId('UPI-STANDBY-PREAUTH')
    };

    const updatedPool = (vault.standbyPool || []).filter(s => s.id !== standbyId);
    const updatedMembers = [...members, newMember];

    const paidCount = updatedMembers.filter(m => m.status === 'Paid').length;
    const totalCollected = updatedMembers.reduce((sum, m) => sum + (Number(m.amountPaid) || 0), 0);
    const totalCost = Number(vault.totalCost) || 1;
    const totalPct = Math.min(100, Math.round((totalCollected / totalCost) * 100));

    return this.updateVault(vaultId, {
      members: updatedMembers,
      standbyPool: updatedPool,
      paidFraction: `${paidCount}/${updatedMembers.length}`,
      progressPercent: totalPct,
      progressColor: totalPct === 100 ? '#2FBE7B' : (totalPct >= 50 ? '#F0A93B' : '#FF6B54')
    });
  }

  // Spends
  getSpends(userId = null) {
    return userId ? this.data.spends.filter(spend => spend.ownerId === userId) : this.data.spends;
  }

  addSpend(spendData, ownerId = null) {
    if (spendData.id) {
      const existing = this.data.spends.find(spend => spend.id === spendData.id);
      if (existing) {
        if (existing.ownerId === ownerId) return existing;
        throw new Error('Spend ID is already in use.');
      }
    }
    if (spendData.refId) {
      const duplicate = this.data.spends.find(spend =>
        spend.ownerId === ownerId && spend.refId === spendData.refId
      );
      if (duplicate) return duplicate;
    }
    const newSpend = {
      id: spendData.id || `sp-${crypto.randomUUID()}`,
      ownerId,
      date: spendData.date || new Date().toISOString().split('T')[0],
      merchant: spendData.merchant.trim(),
      amount: Number(spendData.amount),
      type: spendData.type || 'debit',
      category: spendData.category || 'General',
      accountId: spendData.accountId || 'acc-hdfc',
      accountLabel: spendData.accountLabel || 'Bank A/c',
      paymentMode: spendData.paymentMode || 'UPI',
      isShared: !!spendData.isShared,
      splitStatus: spendData.isShared ? (spendData.splitStatus || `Split ${spendData.shareCount || 2} ways`) : null,
      shareCount: spendData.isShared ? (spendData.shareCount || 2) : null,
      myShare: spendData.isShared ? Math.round(Number(spendData.amount) / (spendData.shareCount || 2)) : Number(spendData.amount),
      notes: spendData.notes || '',
      refId: spendData.refId || `TXN-${Date.now()}`
    };

    // Update account balance
    const accIndex = this.data.accounts.findIndex(a =>
      a.id === newSpend.accountId && (!ownerId || a.ownerId === ownerId)
    );
    if (accIndex !== -1) {
      const acc = this.data.accounts[accIndex];
      const delta = newSpend.type === 'credit' ? newSpend.amount : -newSpend.amount;
      this.data.accounts[accIndex] = { ...acc, balance: (acc.balance || 0) + delta };
    }

    this.data.spends.unshift(newSpend);
    this.saveToDisk();
    return newSpend;
  }

  batchAddSpends(spendsList, ownerId = null) {
    if (!Array.isArray(spendsList)) throw new Error('spends must be an array.');
    const requestedIds = spendsList.map(item => item?.id).filter(Boolean);
    if (new Set(requestedIds).size !== requestedIds.length) {
      throw new Error('Spend IDs in a batch must be unique.');
    }
    for (const item of spendsList) {
      if (!item || typeof item.merchant !== 'string' || !item.merchant.trim() ||
          !Number.isFinite(Number(item.amount)) || Number(item.amount) <= 0) {
        throw new Error('Every spend needs a merchant and a positive amount.');
      }
    }
    const added = [];
    for (const item of spendsList) {
      added.push(this.addSpend(item, ownerId));
    }
    return added;
  }

  deleteSpend(id, ownerId = null) {
    const spend = this.data.spends.find(s => s.id === id && (!ownerId || s.ownerId === ownerId));
    if (!spend) return false;

    // Rollback account balance
    const accIndex = this.data.accounts.findIndex(a =>
      a.id === spend.accountId && (!ownerId || a.ownerId === ownerId)
    );
    if (accIndex !== -1) {
      const acc = this.data.accounts[accIndex];
      const delta = spend.type === 'credit' ? -spend.amount : spend.amount;
      this.data.accounts[accIndex] = { ...acc, balance: (acc.balance || 0) + delta };
    }

    this.data.spends = this.data.spends.filter(s => s.id !== id);
    this.saveToDisk();
    return true;
  }

  updateSpend(id, updates, ownerId = null) {
    const index = this.data.spends.findIndex(spend =>
      spend.id === id && (!ownerId || spend.ownerId === ownerId)
    );
    if (index === -1) return null;
    const current = this.data.spends[index];
    const updated = { ...current, ...updates };
    if (updates.amount !== undefined) updated.amount = Number(updates.amount);
    if (!Number.isFinite(updated.amount) || updated.amount <= 0) {
      throw new Error('Spend amount must be a positive number.');
    }
    if (!['debit', 'credit'].includes(updated.type)) {
      throw new Error('Spend type must be debit or credit.');
    }

    const adjustAccount = (accountId, type, amount) => {
      const account = this.data.accounts.find(item =>
        item.id === accountId && (!ownerId || item.ownerId === ownerId)
      );
      if (account) {
        const delta = type === 'credit' ? amount : -amount;
        account.balance = (Number(account.balance) || 0) + delta;
      }
    };
    if (current.accountId) adjustAccount(current.accountId, current.type, -Number(current.amount));
    if (updated.accountId) adjustAccount(updated.accountId, updated.type, Number(updated.amount));

    this.data.spends[index] = updated;
    this.saveToDisk();
    return updated;
  }

  getAccounts(userId = null) {
    return userId ? this.data.accounts.filter(account => account.ownerId === userId) : this.data.accounts;
  }

  getBudgets(userId = null) {
    return userId ? (this.data.userBudgets[userId] || { ...SEED_BUDGETS }) : this.data.budgets;
  }

  updateBudgets(newBudgets, userId = null) {
    if (!newBudgets || typeof newBudgets !== 'object' || Array.isArray(newBudgets)) {
      throw new Error('Budgets must be an object.');
    }
    const currentBudgets = this.getBudgets(userId);
    const validUpdates = Object.fromEntries(Object.entries(newBudgets).map(([category, limit]) => {
      const value = Number(limit);
      if (!category.trim() || !Number.isFinite(value) || value < 0) {
        throw new Error('Budget categories must have non-negative numeric limits.');
      }
      return [category, value];
    }));
    const updatedBudgets = { ...currentBudgets, ...validUpdates };
    if (userId) {
      this.data.userBudgets[userId] = updatedBudgets;
    } else {
      this.data.budgets = updatedBudgets;
    }
    this.saveToDisk();
    return updatedBudgets;
  }

  createGmailOAuthState(userId, state, expiresAt) {
    const stateHash = crypto.createHash('sha256').update(state).digest('hex');
    const now = Date.now();
    this.data.gmailOAuthStates = this.data.gmailOAuthStates.filter(item =>
      Date.parse(item.expiresAt) > now
    );
    this.data.gmailOAuthStates.push({ stateHash, userId, expiresAt });
    this.saveToDisk();
  }

  consumeGmailOAuthState(state) {
    if (typeof state !== 'string' || !state) return null;
    const stateHash = crypto.createHash('sha256').update(state).digest('hex');
    const index = this.data.gmailOAuthStates.findIndex(item => item.stateHash === stateHash);
    if (index === -1) return null;
    const [record] = this.data.gmailOAuthStates.splice(index, 1);
    this.saveToDisk();
    if (Date.parse(record.expiresAt) <= Date.now()) return null;
    return record.userId;
  }

  getGmailConnections() {
    return this.data.gmailConnections;
  }

  getGmailConnection(userId) {
    return this.data.gmailConnections.find(connection => connection.userId === userId) || null;
  }

  setGmailConnection(userId, connection) {
    const current = this.getGmailConnection(userId);
    const next = { ...connection, userId };
    if (current) {
      Object.assign(current, next);
    } else {
      this.data.gmailConnections.push(next);
    }
    this.saveToDisk();
    return next;
  }

  deleteGmailConnection(userId) {
    const connected = this.getGmailConnection(userId);
    if (!connected) return false;
    this.data.gmailConnections = this.data.gmailConnections.filter(item => item.userId !== userId);
    this.data.gmailSuggestions = this.data.gmailSuggestions.filter(item =>
      item.userId !== userId || item.source !== 'gmail'
    );
    this.saveToDisk();
    return true;
  }

  listGmailSuggestions(userId) {
    return this.data.gmailSuggestions
      .filter(suggestion => suggestion.userId === userId)
      .sort((a, b) => b.receivedAt.localeCompare(a.receivedAt));
  }

  upsertGmailSuggestions(userId, suggestions) {
    const addedOrUpdated = [];
    for (const candidate of suggestions) {
      const existing = this.data.gmailSuggestions.find(item =>
        item.userId === userId && item.sourceMessageId === candidate.sourceMessageId
      );
      const latestForService = this.data.gmailSuggestions
        .filter(item => item.userId === userId &&
          item.service === candidate.service &&
          item.sourceMessageId !== candidate.sourceMessageId &&
          item.amount !== null &&
          item.currency === candidate.currency)
        .sort((a, b) => b.receivedAt.localeCompare(a.receivedAt))[0];
      const next = {
        ...candidate,
        id: existing?.id || `gmail-${crypto.randomUUID()}`,
        userId,
        source: 'gmail',
        status: existing?.status || 'pending',
        priceChanged: Boolean(
          candidate.amount !== null &&
          latestForService &&
          Number(candidate.amount) !== Number(latestForService.amount)
        )
      };
      if (existing) Object.assign(existing, next);
      else this.data.gmailSuggestions.push(next);
      addedOrUpdated.push(next);
    }
    if (suggestions.length) this.saveToDisk();
    return addedOrUpdated;
  }

  dismissGmailSuggestion(userId, id) {
    const suggestion = this.data.gmailSuggestions.find(item =>
      item.id === id && item.userId === userId && item.source === 'gmail'
    );
    if (!suggestion) return null;
    suggestion.status = 'dismissed';
    this.saveToDisk();
    return suggestion;
  }

  getGmailConnectionStatus(userId) {
    const connection = this.getGmailConnection(userId);
    if (!connection) return null;
    return {
      emailAddress: connection.emailAddress,
      connectedAt: connection.connectedAt,
      lastSyncedAt: connection.lastSyncedAt || null,
      lastSyncError: connection.lastSyncError || null,
      autoManageVaults: connection.autoManageVaults === true
    };
  }

  setGmailAutoManageVaults(userId, enabled) {
    const connection = this.getGmailConnection(userId);
    if (!connection) return false;
    connection.autoManageVaults = enabled;
    this.saveToDisk();
    return true;
  }

  setGmailSuggestionAutomation(userId, sourceMessageId, result) {
    const suggestion = this.data.gmailSuggestions.find(item =>
      item.userId === userId && item.sourceMessageId === sourceMessageId
    );
    if (!suggestion) return false;
    suggestion.autoManagement = result;
    this.saveToDisk();
    return true;
  }

  createAndroidPairCode(userId, code, expiresAt) {
    const codeHash = crypto.createHash('sha256').update(code).digest('hex');
    const now = Date.now();
    this.data.androidPairCodes = this.data.androidPairCodes.filter(item =>
      item.userId !== userId && Date.parse(item.expiresAt) > now
    );
    this.data.androidPairCodes.push({ codeHash, userId, expiresAt });
    this.saveToDisk();
  }

  consumeAndroidPairCode(code) {
    if (typeof code !== 'string' || !code) return null;
    const codeHash = crypto.createHash('sha256').update(code).digest('hex');
    const index = this.data.androidPairCodes.findIndex(item => item.codeHash === codeHash);
    if (index === -1) return null;
    const [pairCode] = this.data.androidPairCodes.splice(index, 1);
    this.saveToDisk();
    if (Date.parse(pairCode.expiresAt) <= Date.now()) return null;
    return pairCode.userId;
  }

  createAndroidDevice(userId, name, tokenHash) {
    const device = {
      id: `android-${crypto.randomUUID()}`,
      userId,
      name,
      tokenHash,
      createdAt: new Date().toISOString(),
      lastSeenAt: null
    };
    this.data.androidDevices.push(device);
    this.saveToDisk();
    return device;
  }

  getAndroidDeviceByToken(token) {
    if (typeof token !== 'string' || token.length < 32 || token.length > 128) return null;
    const tokenHash = crypto.createHash('sha256').update(token).digest('hex');
    return this.data.androidDevices.find(device => device.tokenHash === tokenHash) || null;
  }

  listAndroidDevices(userId) {
    return this.data.androidDevices
      .filter(device => device.userId === userId)
      .map(({ tokenHash, ...device }) => device);
  }

  touchAndroidDevice(deviceId) {
    const device = this.data.androidDevices.find(item => item.id === deviceId);
    if (!device) return;
    device.lastSeenAt = new Date().toISOString();
    this.saveToDisk();
  }

  revokeAndroidDevice(userId, deviceId) {
    const existing = this.data.androidDevices.find(device =>
      device.id === deviceId && device.userId === userId
    );
    if (!existing) return false;
    this.data.androidDevices = this.data.androidDevices.filter(device => device !== existing);
    this.saveToDisk();
    return true;
  }
}

export const store = new DataStore();
