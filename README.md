# SubSplit — Automated Recurring Micro-Escrow & Subscription Vault

> **Web Stack Project Presentation – 2**  
> **Scheduled Date:** 01/10/2026 (Thursday)  
> **Team Members:**
> - **DIVYANSH** — Team Lead & Backend Developer
> - **ASHI YADEV** — Presenter & Team Manager
> - **ASHUTOSH KUMAR** — UI Designer & Frontend Developer
> - **ARYAN JAIN** — Content Writing & Planner

---

## 🎯 Evaluation Rubrics Alignment Matrix

| Rubric | Criteria | Implementation in SubSplit |
| :--- | :--- | :--- |
| **R1** | **Project Presentation & Demonstration** | Interactive **15-slide presentation deck** matching the presentation PDF, plus live functional software walkthrough mode with &gt;75% completed features. |
| **R2** | **UI/UX Design** | Modern fintech/micro-escrow interface with deep navy (`#080f1d`) and electric teal branding, glassmorphism, responsive cards, micro-interactions, and visual status indicators. |
| **R3** | **Subscription Automation** | Opt-in Gmail read-only billing detection with optional automatic management of eligible personal vaults, plus an opt-in Android SMS companion. Payments are never initiated automatically. |
| **R4** | **Functional & Technical Implementation** | • **Pro-Rata Dynamic Splitting Engine**: `User Share = (User Usage / Total Group Usage) * Total Cost`<br>• **Slide 10 Failsafe Guardrails**: Defensive zero-division and missing telemetry fallback<br>• **Slide 8 State Machine & Auto-Default**: Deterministic transition with Standby Pool hot-swap<br>• **Transparent Digital Ledger**: Cryptographically audited receipts and transaction trail. |
| **R5** | **Viva & Theoretical Rigor** | Built-in architectural diagrams, PostgreSQL relational schema viewer, Celery background worker terminal, and comprehensive evaluator Q&A cheat sheet. |

---

## 🚀 How to Run Locally

```bash
# 1. Install dependencies
npm install

# 2. Copy .env.example to .env and add Stripe test keys

# 3. Start the backend in one terminal
npm run server

# 4. Start the frontend in a second terminal
npm run dev

# 5. Build the frontend
npm run build
```

The Express API listens on `http://localhost:5000`; Vite proxies `/api` requests to it. Local development uses Node's built-in SQLite driver and creates `server/data/subsplit.sqlite`. On first start it imports the existing `server/data/db.json` data if present. Back up that file before the first migration; it is left untouched.

### Deploy frontend and API to Vercel

The repository includes Vercel routing for the Vite frontend and the Express API. Production uses Neon Postgres; it does not use Vercel's ephemeral filesystem for application state.

1. Push this repository to a Git provider and import it into Vercel. Keep the configured build command as `npm run build` and output directory as `dist` (both are in `vercel.json`).
2. Create or connect a Neon Postgres database through the Vercel Marketplace. Add its **pooled** connection string as `DATABASE_URL` in Vercel Project Settings → Environment Variables for Production and Preview. `DATABASE_URL` is required by the Vercel API; the function fails explicitly if it is missing.
3. Set `APP_URL` to the deployed HTTPS origin (for example, `https://your-domain.example`). For previews without `APP_URL`, the payment redirect uses Vercel's `VERCEL_URL`.
4. Set `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`, and `STRIPE_CURRENCY` in Vercel. Use Stripe test-mode credentials for initial validation. Add a Stripe webhook endpoint at `https://your-domain.example/api/payments/webhook` and subscribe to `checkout.session.completed`, `checkout.session.async_payment_succeeded`, `checkout.session.async_payment_failed`, and `checkout.session.expired`.
5. Deploy and verify `https://your-domain.example/api/health`, then create an account and run a Stripe test checkout. Never use `VITE_` prefixes for secrets.

The Neon database is initialized automatically on its first API request and starts without demo accounts or sample vaults. Local SQLite demo data is not automatically copied to Neon. The current backend stores its application state as one JSONB row and serializes writes transactionally; this avoids lost updates for the current low-volume app but is not a high-throughput, normalized database design. Plan a relational schema migration before substantial scale. Use a pooled Neon connection string, keep credentials server-only, and configure database backups/access controls in Neon.

### Stripe checkout

1. Create a Stripe account and use **test-mode** API keys while developing.
2. Copy `.env.example` to `.env` and set `STRIPE_SECRET_KEY`.
3. Forward Stripe test webhooks to the backend with the Stripe CLI:

   ```bash
   stripe listen --forward-to localhost:5000/api/payments/webhook
   ```

4. Put the CLI's `whsec_...` value in `STRIPE_WEBHOOK_SECRET`.
5. Sign in as the vault member whose contribution you are paying. The ledger updates only after the signed Stripe webhook confirms payment.

Payments stay disabled until both keys are set. Never put Stripe secret keys in frontend variables or commit them. This implementation records verified contributions; it does **not** provide regulated escrow custody, automatic payouts/transfers, refunds, or recurring subscription billing.

### Inviting members

Create a vault while signed in, then choose **Invite & Share** in its ledger. SubSplit issues a 30-day, single-use link; create a separate link for each person. Invitees can preview the vault, sign in or register, and accept the invite. Acceptance adds a pending member and does not collect payment. Equal-split shares are recalculated when a member joins. For percentage or custom splits, add the member to the ledger first and have them accept using the same account name.

### SMS imports and streaming billing

The web app does not read a device's SMS inbox. Use **Import Bank SMS** to paste messages or upload a text export, review the parsed transactions, and explicitly import the selected items. The raw SMS text is used in the browser for parsing and is not sent to or stored by the backend.

For background SMS detection, install the opt-in Android companion described in [`android/README.md`](android/README.md). It asks for Android SMS permissions, parses messages on-device, and uploads only normalized transaction details. It can scan up to 500 recent inbox messages after the user explicitly requests a backfill. Android permission access and battery/vendor restrictions can affect background delivery.

Streaming subscription detection uses Gmail receipts for Netflix, Spotify, Prime Video, and Disney+ Hotstar. It tracks charges, renewal dates, and amount differences—not viewing or listening activity. The initial sync searches up to 50 matching messages from the previous 90 days; connected accounts are then synced daily on Vercel, and users can select **Sync now**. Each Gmail-connected user can opt in to automatic management of eligible personal vaults. Automation requires an INR amount and explicit monthly/yearly interval. It creates only personal vaults managed by SubSplit; it updates only those vaults while they remain unshared and unedited. Matching manual vaults, shared/active vaults, incomplete receipts, and manual overrides are left unchanged and remain reviewable. This integration never creates members, sends reminders, collects funds, or initiates payments.

To enable Gmail:

1. In Google Cloud, enable the Gmail API and create a Web application OAuth client. Add the exact callback URL `https://your-domain.example/api/integrations/gmail/callback` to its authorized redirect URIs. For local development, use `http://localhost:5000/api/integrations/gmail/callback`.
2. Set these server-only environment variables in `.env` and in Vercel Project Settings:
   - `GMAIL_CLIENT_ID` and `GMAIL_CLIENT_SECRET` from the OAuth client.
   - `GMAIL_REDIRECT_URI` to the exact callback URL configured above.
   - `GMAIL_TOKEN_ENCRYPTION_KEY` to a dedicated 32-byte base64 key. Generate one with `node -e "console.log(require('node:crypto').randomBytes(32).toString('base64'))"`. Keep the same key across deployments that share a database; changing it makes saved refresh tokens unreadable.
   - `CRON_SECRET` to a long random secret used to authorize Vercel scheduled requests (Vercel sends it as a bearer token).
   - `APP_URL` to the frontend origin so Google can return users to the app.
3. Deploy. Vercel runs the protected Gmail sync endpoint daily at 08:00 UTC. Local development supports **Sync now**; Vercel does not run its configured cron schedule locally.

SubSplit requests only Gmail's read-only scope, encrypts refresh tokens at rest, and stores parsed receipt facts plus Gmail message identifiers for deduplication—not raw email bodies. Disconnecting revokes Google access and deletes Gmail-derived suggestions; Gmail-created vaults remain under the user's control. Gmail read-only access is a restricted Google scope; public production use may require Google's OAuth app verification and security assessment. Until the site owner configures OAuth, the connect action remains disabled.

### Android and automated integrations setup

See [`android/README.md`](android/README.md) for building and pairing the SMS companion. The server must be deployed on an HTTPS URL before pairing.

To activate Gmail and daily sync on Vercel:

1. Create a Google Cloud project, enable the Gmail API, configure the OAuth consent screen, and create an OAuth **Web application** client. Add `https://YOUR_DOMAIN/api/integrations/gmail/callback` as an exact authorized redirect URI. Add test Gmail accounts as test users while the consent screen is in testing.
2. In Vercel, select the deployed project and add these server-side environment variables for **Production** (and Preview if needed): `GMAIL_CLIENT_ID`, `GMAIL_CLIENT_SECRET`, `GMAIL_REDIRECT_URI`, `GMAIL_TOKEN_ENCRYPTION_KEY`, `CRON_SECRET`, `APP_URL`, `DATABASE_URL`, and `CORS_ORIGINS`. Set the OAuth redirect URI to the exact URL registered in Google, `APP_URL` to the public site origin, and `CORS_ORIGINS` to the site origin. Keep all secrets out of `VITE_*` variables and source control.
3. Generate independent secrets locally without printing existing values: `node -e "console.log(require('node:crypto').randomBytes(32).toString('base64'))"` for `GMAIL_TOKEN_ENCRYPTION_KEY`; `node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"` for `CRON_SECRET`. Store them in Vercel. Do not rotate the encryption key while encrypted Gmail tokens remain in the database.
4. Redeploy after saving the variables. Sign in and connect Gmail in **Spend Tracker**, then enable **Automatically create/update eligible personal vaults** if desired. Vercel invokes the protected daily sync at 08:00 UTC; use **Sync now** to test immediately. The cron endpoint returns `503` until `CRON_SECRET` is configured.
5. Verify the project is using a persistent Neon Postgres `DATABASE_URL`; Vercel deployments cannot use local SQLite. Confirm Vercel Cron is enabled for the project and inspect the function logs for `/api/integrations/gmail/cron`. Public use of Gmail's restricted read-only scope may require Google's verification and security assessment; testing mode allows only configured test users.

---

## 🛠️ Technology Stack (Slide 11)

- **Frontend:** React.js, Tailwind CSS v4, Lucide Icons, Canvas Confetti
- **Backend:** Node.js 22+ / Express REST API
- **Database:** SQLite for local development; Neon Postgres for Vercel persistence
- **Payments:** Stripe Checkout with signed webhook reconciliation
