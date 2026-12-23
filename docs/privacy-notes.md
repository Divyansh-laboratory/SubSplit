# SubSplit Privacy & Data Protection Architecture

This document details the privacy boundaries, data hygiene policies, and protections implemented in SubSplit. It is written in plain language for transparency and doubles as foundation material for our user-facing privacy policy.

---

### 1. Visibility Scoping & Multi-Tenant Isolation
* **What data is accessed:** Vault configurations, member rosters, and individual payment status records.
* **Why it's collected:** To compute group escrow requirements and display progress to active participants.
* **How it's protected:** API reads require a server-issued session and vault reads are limited to owners, members, and standby participants. Unassociated vault IDs return `404`. Spends and budgets are scoped to the authenticated account.

---

### 2. Payment Data
* **What data is stored:** Stripe Checkout session/payment references and the contribution amount, status, member, and vault identifiers needed for ledger reconciliation.
* **Why it's collected:** To reconcile a contribution only after Stripe confirms it through a signed webhook and to prevent duplicate processing.
* **How it's protected:** Card numbers and CVVs are entered on Stripe-hosted Checkout and are not stored by SubSplit. Payment references displayed in the ledger are masked. This backend records payment status; it does not hold customer funds or perform payouts.

---

### 3. Membership Data
* **What data is stored:** Member display names, optional email addresses, contribution shares, and payment status.
* **How it's protected:** Only authenticated vault owners can add members. Vault invitations use expiring, single-use tokens; accepting an invite requires authentication.

---

### 4. Optional Gmail and SMS Imports
* **Gmail data:** A user may connect Gmail through Google's OAuth consent screen with the read-only Gmail scope. SubSplit searches for receipts from supported streaming services and stores parsed billing fields, the Gmail message identifier used for deduplication, sync timestamps, and an encrypted refresh token. Raw email bodies are processed transiently and are not stored. Disconnecting revokes Google access and deletes Gmail-derived suggestions; vaults already created by the user remain in their account.
* **Automatic vault management:** This is a separate, per-account opt-in. Eligible receipts must include an INR amount and explicit monthly/yearly billing period. SubSplit can create personal, Gmail-managed vaults and update them only while they remain unshared, unused, and unedited. Existing manual vaults, vaults with members/invites/transactions, and manual overrides are never changed. It never adds members, collects money, sends reminders, or initiates payments.
* **Web SMS imports:** The web app does not read device inboxes or listen for SMS in the background. Users may paste or upload bank alerts; parsing happens in the browser. Only selected transaction fields are sent to SubSplit after user confirmation. Raw SMS text is not sent to or stored by the backend.
* **Android SMS companion:** If installed, it requests explicit Android `READ_SMS` and `RECEIVE_SMS` permissions. New alerts and a user-requested recent-inbox scan are parsed on-device. Normalized transaction fields and a SHA-256 duplicate-prevention reference are uploaded over HTTPS; raw message bodies and sender addresses are not uploaded. Pending normalized imports and the paired device token are encrypted locally with Android Keystore. SubSplit stores transaction fields, a hash of each device token, the device name, and last-seen time. Users can revoke paired devices from the web app and disable/revoke Android permissions in system settings.
* **Purpose and choices:** Gmail and Android integrations are optional. Gmail sync can be disconnected; automatic vault management can be switched off independently. SMS scanning can be disabled on the phone or the device revoked from the web app.

---

### 5. Persistence and User Controls
* **Storage:** Local development stores backend state in SQLite; Vercel production stores it in a Neon Postgres JSONB row. Protect database credentials and backups; general application state is not encrypted by the application, but Gmail refresh tokens are encrypted with a deployment-managed AES-256-GCM key. Production databases start without the local demo accounts and sample vaults.
* **User controls:** The UI offers a local data export. Server-side account deletion and automated deletion requests are not yet implemented.

---

### 6. Session Security & Authentication Basics
* **Credential Protection:** Passwords are stored as salted scrypt hashes. Existing salted SHA-256 hashes are upgraded on a successful login.
* **Session Lifecycle:** Bearer session tokens are generated from cryptographically secure random bytes and expire after 30 days. Tokens are stored by the browser client; deploy over HTTPS and protect client devices.
* **Brute-Force Rate Limiting:** Login endpoints do not yet enforce progressive throttling; deploy behind an appropriately configured rate limiter before public launch.
* **No Third-Party Trackers:** No tracking pixels, ad networks, or third-party behavioral analytics scripts are embedded into payment or ledger screens.
