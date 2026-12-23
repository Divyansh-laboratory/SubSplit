# SubSplit Changelog

## New Features & Enhancements

### 1. Payment Streak Badge
* **What was added:** A small emerald lightning badge attached to a member's avatar in the vault ledger when they maintain an unbroken record of zero missed payments.
* **Why:** In shared subscription vaults, reliability builds trust. Members who always pay on time are highlighted without shaming others, creating a positive social proof incentive to keep vaults fully funded.
* **Architecture:** Derived dynamically from historical payment logs (`p.status !== 'Defaulted'`) rather than adding heavy schema columns.

### 2. Payment Dispute Flag
* **What was added:** A member can flag any payment marked as "Paid" with a one-line explanation if an error occurred (e.g., bank double-debit or wrong UPI handle).
* **Why:** Automations can misinterpret external transaction confirmations. Allowing members to flag a transaction alerts the vault organizer without immediately disrupting the group escrow balance.
* **Architecture:** Stored as a sub-state on the ledger record. Visible to the vault owner with a one-line reason and a manual "Resolve" action button.

### 3. Partial Payments Support
* **What was added:** Payments can now reflect fractional amounts (`amount_paid` vs `amount_due`). The `StatusPill` component now includes a dedicated "Partial" state (styled in warm amber), and `LedgerRow` displays a proportional fill bar for incomplete deposits.
* **Why:** Some members need to pay in installments (e.g., ₹100 today, remainder next week). Acknowledging partial funds prevents unfair auto-defaults while preserving transparency.

### 4. Configurable Grace Period per Vault
* **What was added:** Each vault now includes a configurable `grace_period_days` setting (default: 2 days).
* **Why:** Different friend groups and services have different flexibility tolerances. A family Spotify vault may have a strict 1-day cut-off, while a college project cloud server might allow 3 days before triggering a standby replacement.
* **Architecture:** The auto-default scheduled job checks each member's overdue days against their vault's specific grace period setting rather than a hardcoded global number.

### 5. Contextual Empty States (No Artificial Dedicated Page)
* **What was changed:** Removed the artificial "Empty state" tab from the primary navigation bar.
* **Contextual Dashboard Empty State:** Rendered cleanly on the dashboard when a user owns 0 vaults, inviting them to create their first vault.
* **Contextual Vault Ledger Empty State (`EmptyLedgerState`):** When a user opens an empty vault (e.g. newly created vault with 0 members), the ledger container renders an in-context state: "No members in this ledger yet", explaining that real-time payment rows will appear as members accept invites, accompanied by a 1-click "Copy invite link" CTA.

---

## Animation & Micro-Interaction Audit

All animations strictly respect `@media (prefers-reduced-motion: reduce)`. For users with motion sensitivity, all animations are completely disabled and render static fallbacks.

| Animation | Duration | Trigger | Purpose |
| :--- | :--- | :--- | :--- |
| **`VaultSpinner`** | `1.2s` continuous rotation | Initial app/page loading | The signature brand moment using the SubSplit dial mark. Replaces all generic spinners. |
| **Vault Creation "Unlock"** | `600ms` deliberate turn + click | Successful new vault creation | A tactile feedback moment where the vault dial rotates and clicks before revealing the new vault card. |
| **Payment Confirmation** | `500ms` stroke-dashoffset | Real-time payment settlement | A subtle SVG checkmark draw-in next to the member's row confirming the transaction was recorded. |
| **`StatusPill` Transition** | `300ms` ease | Member status prop change | Smoothly blends color and text when flipping between Paid, Pending, Partial, and Defaulted. |
| **Progress Bar Width** | `400ms` ease-out | Paid ratio or slider update | Animates bar fill smoothly instead of snapping abruptly when payments arrive or usage changes. |
| **Route / Page Transition** | `180ms` opacity fade | Top-level tab change | Gentle crossfade when switching between Dashboard, Ledger, Usage Split, and Empty State. |
| **Skeleton Shimmer** | `1.5s` linear loop | Asynchronous data fetching | Provides clean layout-stable placeholders while vault cards or ledger rows load. |

---

## Professional Quality Audit & Inconsistency Fixes

### 1. Progress Bar Falsy 0% Bug (`VaultCard.jsx`)
* **Bug:** Empty vaults with `progressPercent: 0` displayed 75% filled progress bars due to `vault.progressPercent || 75`.
* **Fix:** Upgraded to nullish coalescing `vault.progressPercent ?? 0` and added explicit "0 members yet • click to invite" empty indicator.

### 2. Spotify Mock Data Discrepancy
* **Inconsistency:** Spotify Family showed `paidFraction: '3/3'` but only contained 2 members in state, and sum was ₹120 instead of ₹179.
* **Fix:** Added missing member Tanvi (₹59 share, Paid), completing the 3/3 group and matching the exact ₹179 total.

### 3. Design Token Alignment Across Obsolete Files
* **Inconsistency:** `index.html`, `VaultLogo.jsx`, and `Toast.jsx` contained residual hex codes (`#0D1E36`, `#0B1F3A`, `#10B981`, `#F8FAFC`).
* **Fix:** Harmonized all components with strict design tokens: `--ink: #0F2138`, `--ink-2: #16324F`, `--paper: #F5F3EC`, `--green: #2FBE7B`, `--amber: #F0A93B`, `--coral: #FF6B54`.

### 4. Schema Compatibility in `CreateVaultModal.jsx`
* **Defect:** Created vaults generated properties incompatible with `VaultCard` and `VaultLedgerView` (`billingCycle` instead of `period`, missing `paidFraction`, missing avatar initials, unconfigurable grace period).
* **Fix:** Rewrote modal with quick presets (Netflix, Spotify, iCloud+, ChatGPT), proper property mapping, configurable grace period (1-7 days), and option to start empty.

### 5. Interactive Usage Split View (`UsageSplitView.jsx`)
* **Enhancement:** Added live interactive sliders ("Tune GB Usage") allowing users to drag per-member GB usage and observe real-time proportional re-calculation of shares with a 1-click Reset button.

### 6. Interactive Ledger Actions & Masked UPI (`LedgerRow.jsx`)
* **Enhancement:** Rendered masked financial identifiers (`UPI •••• 9042`), added polite "Nudge" (WhatsApp deep-link simulation), and added direct "Mark Paid" / "Settle" actions triggering the 500ms checkmark draw-in animation and micro-escrow lock toast.

### 7. Responsive Mobile Layout Optimization (`DashboardView.jsx`)
* **Enhancement:** Aligned small mobile viewport (`< 640px`) with Page 5 of the Winning UI mockup by providing side-by-side metric cards (Collected: ₹3,120, Pending: ₹480) and interactive category filter pills.

### 8. Modal Keyboard Accessibility
* **Enhancement:** Added global `Escape` key handlers and `aria-modal="true"`, `role="dialog"`, and `aria-labelledby` attributes across `CreateVaultModal`, `PrivacyModal`, and `DisputeModal`.
