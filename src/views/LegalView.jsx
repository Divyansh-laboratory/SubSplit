import React, { useState, useEffect } from 'react';
import { 
  ShieldCheck, 
  FileText, 
  Cookie, 
  RefreshCw, 
  Building2, 
  ArrowLeft, 
  CheckCircle2, 
  AlertTriangle,
  Lock,
  Mail,
  Scale
} from 'lucide-react';

export default function LegalView({ initialTab = 'privacy', onBack }) {
  const [activeLegalTab, setActiveLegalTab] = useState(initialTab);

  useEffect(() => {
    setActiveLegalTab(initialTab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [initialTab]);

  const tabs = [
    { id: 'privacy', label: 'Privacy Policy (DPDP)', icon: ShieldCheck },
    { id: 'terms', label: 'Terms & Conditions', icon: FileText },
    { id: 'cookies', label: 'Cookie Policy', icon: Cookie },
    { id: 'refund', label: 'Refund Policy', icon: RefreshCw },
    { id: 'business', label: 'Business & Trademark', icon: Building2 }
  ];

  return (
    <div className="space-y-6 sm:space-y-8 animate-page-fade">
      {/* Back button and page title */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-[rgba(15,33,56,0.10)] gap-3">
        <div className="flex items-center gap-3">
          <button
            onClick={onBack}
            className="flex items-center gap-1.5 text-xs font-semibold text-[#4B5970] hover:text-[#0F2138] bg-white px-3.5 py-1.5 rounded-full border border-[rgba(15,33,56,0.10)] transition-colors cursor-pointer shadow-2xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F2138]"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to App</span>
          </button>
          <div>
            <h1 className="font-heading text-xl sm:text-2xl font-bold text-[#0F2138] tracking-tight">
              Legal, Privacy & Compliance Hub
            </h1>
            <p className="text-xs text-[#4B5970]">
              Digital Personal Data Protection (DPDP) Act, 2023 Compliant • Version 2.1 (Updated Sept 2026)
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 text-xs font-semibold text-[#1F8F5C] bg-[#ECFDF5] px-3 py-1 rounded-full border border-[#A7F3D0] self-start sm:self-auto">
          <ShieldCheck className="w-4 h-4" />
          <span>Zero 3rd-Party Trackers Verified</span>
        </div>
      </div>

      {/* Legal Sub-navigation Pills */}
      <nav aria-label="Legal documents navigation" className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeLegalTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveLegalTab(tab.id)}
              className={`flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F2138] ${
                isActive
                  ? 'bg-[#0F2138] text-white shadow-xs font-bold'
                  : 'bg-white text-[#4B5970] hover:text-[#0F2138] border border-[rgba(15,33,56,0.10)] hover:bg-gray-50'
              }`}
            >
              <Icon className={`w-3.5 h-3.5 ${isActive ? 'text-[#2FBE7B]' : 'text-[#4B5970]'}`} />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Document Card Container */}
      <div 
        className="bg-white rounded-[22px] p-6 sm:p-10 space-y-8 shadow-sm text-sm text-[#0F2138] leading-relaxed"
        style={{ border: '1px solid rgba(15, 33, 56, 0.10)' }}
      >
        {/* TAB 1: PRIVACY POLICY (DPDP ACT 2023) */}
        {activeLegalTab === 'privacy' && (
          <article className="space-y-6 animate-fadeIn">
            <div className="space-y-2 border-b border-[rgba(15,33,56,0.08)] pb-4">
              <span className="text-[11px] font-mono uppercase tracking-wider text-[#1F8F5C] font-bold block">
                Statutory Compliance • DPDP Act 2023 (India)
              </span>
              <h2 className="font-heading text-2xl font-bold text-[#0F2138]">
                SubSplit Privacy Policy
              </h2>
              <p className="text-xs text-[#4B5970]">
                Effective Date: September 26, 2026 • Last Reviewed: September 2026
              </p>
            </div>

            <section className="space-y-3">
              <h3 className="font-heading text-base font-bold text-[#0F2138] flex items-center gap-2">
                <Building2 className="w-4 h-4 text-[#1F8F5C]" />
                1. Data Fiduciary Identity & Overview
              </h3>
              <p className="text-xs text-[#4B5970] leading-relaxed">
                <strong>SubSplit Technologies Private Limited</strong> (“SubSplit”, “we”, “us”, or “our”) operates as a <em>Data Fiduciary</em> under the provisions of the Digital Personal Data Protection Act, 2023 (Act No. 22 of 2023). We are dedicated to respecting your privacy through strict <strong>data minimization</strong> and zero-tracking architectures.
              </p>
            </section>

            <section className="space-y-3">
              <h3 className="font-heading text-base font-bold text-[#0F2138] flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-[#1F8F5C]" />
                2. Data Minimization: What We Collect & Why
              </h3>
              <p className="text-xs text-[#4B5970] leading-relaxed">
                SubSplit processes personal data needed to manage group expenses and, only when a user opts in, detect subscription billing details:
              </p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-1">
                <div className="bg-[#F5F3EC] p-3.5 rounded-xl border border-[rgba(15,33,56,0.08)] space-y-1">
                  <span className="font-bold text-xs text-[#0F2138] block">Personal Identifiers Collected</span>
                  <ul className="text-xs text-[#4B5970] space-y-1 list-disc list-inside">
                    <li>Display Name or Nickname (for ledger identification)</li>
                    <li>Email Address (for consent-based group invites)</li>
                    <li>Masked UPI Transaction References (e.g. <code>•••• 4092</code>)</li>
                    <li>Connected Gmail address and parsed subscription billing details, only after Google OAuth consent</li>
                    <li>Gmail message identifiers used to prevent duplicate suggestions</li>
                    <li>Paired Android device name, last-seen time, and normalized SMS transaction fields, only after explicit pairing/permission</li>
                  </ul>
                </div>

                <div className="bg-[#FEF2F2] p-3.5 rounded-xl border border-[#FECACA] space-y-1">
                  <span className="font-bold text-xs text-[#DC2626] block">What We NEVER Collect or Store</span>
                  <ul className="text-xs text-[#991B1B] space-y-1 list-disc list-inside">
                    <li>Raw Credit / Debit Card numbers or CVVs</li>
                    <li>Bank Account passwords, PINs or MPINs</li>
                    <li>Contact book access or device telemetry</li>
                    <li>Biometric, facial recognition or health data</li>
                    <li>Raw Gmail message bodies or SMS message text on SubSplit servers (the Android companion parses SMS locally)</li>
                  </ul>
                </div>
              </div>
            </section>

            <section className="space-y-3">
              <h3 className="font-heading text-base font-bold text-[#0F2138] flex items-center gap-2">
                <Scale className="w-4 h-4 text-[#1F8F5C]" />
                3. Rights of the Data Principal (Your Statutory Rights)
              </h3>
              <p className="text-xs text-[#4B5970] leading-relaxed">
                As a Data Principal under Sections 11, 12, 13 and 14 of the DPDP Act, 2023, you hold unconditional rights regarding your data:
              </p>
              <div className="space-y-2 text-xs text-[#4B5970]">
                <div className="p-3 bg-[#F5F3EC] rounded-xl border border-[rgba(15,33,56,0.08)]">
                  <strong className="text-[#0F2138]">Right to Access Information (Section 11):</strong> You may request a summary of your personal data processed by SubSplit at any time. We provide this instantly through our 1-click <em>Download My Data (JSON)</em> tool in the Privacy & Data modal.
                </div>
                <div className="p-3 bg-[#F5F3EC] rounded-xl border border-[rgba(15,33,56,0.08)]">
                  <strong className="text-[#0F2138]">Right to Correction and Erasure (Section 12):</strong> You may correct inaccurate data or request complete erasure of your accounts and ledger references upon settlement of pending vault obligations.
                </div>
                <div className="p-3 bg-[#F5F3EC] rounded-xl border border-[rgba(15,33,56,0.08)]">
                  <strong className="text-[#0F2138]">Right of Grievance Redressal (Section 13):</strong> You have the right to readily available grievance redressal mechanisms with responses guaranteed within 48 hours.
                </div>
                <div className="p-3 bg-[#F5F3EC] rounded-xl border border-[rgba(15,33,56,0.08)]">
                  <strong className="text-[#0F2138]">Right to Nominate (Section 14):</strong> You may designate any individual who shall, in the event of your death or incapacity, exercise your rights as a Data Principal.
                </div>
              </div>
            </section>

            <section className="space-y-3">
              <h3 className="font-heading text-base font-bold text-[#0F2138] flex items-center gap-2">
                <Lock className="w-4 h-4 text-[#1F8F5C]" />
                4. Third-Party Integrations & Tracking Policy
              </h3>
              <p className="text-xs text-[#4B5970] leading-relaxed">
                SubSplit contains <strong>no third-party tracking pixels, marketing analytics scripts, or advertising SDKs</strong>. If you choose to connect Gmail, Google OAuth and the Gmail API read matching billing messages under the read-only permission you approve. Raw message bodies are not stored; you can disconnect to revoke access and remove Gmail-derived suggestions. Automatic management of eligible personal subscription vaults is a separate opt-in and can be disabled at any time; it never initiates payments. If you pair the Android companion, SMS access is controlled by Android's runtime permissions, messages are parsed on-device, and only normalized transaction details are uploaded. Paired devices can be revoked from your account. We do not monetize your data, sell behavioral profiles, or share personal numbers with credit rating agencies or brokers.
              </p>
            </section>

            <section className="space-y-3 bg-[#F5F3EC] p-4 sm:p-5 rounded-2xl border border-[rgba(15,33,56,0.08)]">
              <h3 className="font-heading text-base font-bold text-[#0F2138] flex items-center gap-2">
                <Mail className="w-4 h-4 text-[#1F8F5C]" />
                5. Grievance Redressal Officer Contact Details
              </h3>
              <p className="text-xs text-[#4B5970] leading-relaxed">
                Pursuant to Section 13(1) of the DPDP Act, 2023, our designated Grievance Officer is:
              </p>
              <div className="text-xs space-y-1 text-[#0F2138]">
                <p><strong>Name:</strong> Divya Sharma</p>
                <p><strong>Designation:</strong> Data Protection & Grievance Redressal Officer</p>
                <p><strong>Email:</strong> <a href="mailto:grievance@subsplit.app" className="text-[#1F8F5C] font-semibold underline">grievance@subsplit.app</a></p>
                <p><strong>Office Address:</strong> SubSplit Technologies Pvt. Ltd., #402, 100 Feet Road, Indiranagar, Bengaluru, Karnataka 560038, India</p>
                <p className="text-[11px] text-[#4B5970] pt-1">
                  <em>Statutory SLA: All privacy inquiries and erasure requests are acknowledged within 24 hours and resolved within 48 business hours. You also retain the right to escalate unresolved grievances to the Data Protection Board of India (DPBI).</em>
                </p>
              </div>
            </section>
          </article>
        )}

        {/* TAB 2: TERMS AND CONDITIONS */}
        {activeLegalTab === 'terms' && (
          <article className="space-y-6 animate-fadeIn">
            <div className="space-y-2 border-b border-[rgba(15,33,56,0.08)] pb-4">
              <span className="text-[11px] font-mono uppercase tracking-wider text-[#1F8F5C] font-bold block">
                Binding Legal Agreement
              </span>
              <h2 className="font-heading text-2xl font-bold text-[#0F2138]">
                SubSplit Terms & Conditions
              </h2>
              <p className="text-xs text-[#4B5970]">
                Last Updated: September 26, 2026
              </p>
            </div>

            <section className="space-y-2">
              <h3 className="font-heading text-base font-bold text-[#0F2138]">
                1. Software Utility Disclosure (Non-Banking Nature)
              </h3>
              <p className="text-xs text-[#4B5970] leading-relaxed">
                SubSplit is a digital cost-splitting and expense-tracking software application. <strong>SubSplit is NOT a bank, Non-Banking Financial Company (NBFC), or licensed payment aggregator.</strong> The terminology “vault” and “micro-escrow” refers to our proprietary state-machine ledger rules for tracking peer balances and automating group standby replacements. Actual fund transfers take place directly between user accounts via third-party UPI or card payment gateways.
              </p>
            </section>

            <section className="space-y-2">
              <h3 className="font-heading text-base font-bold text-[#0F2138]">
                2. Subscription Host & Member Obligations
              </h3>
              <div className="space-y-2 text-xs text-[#4B5970]">
                <p>
                  <strong>Host / Organizer Responsibilities:</strong> The vault organizer represents that they hold an active, legally subscribed plan with the respective provider (e.g. Netflix, Spotify, Apple) and agree to abide by the respective provider’s terms of service regarding household or group access.
                </p>
                <p>
                  <strong>Member Responsibilities:</strong> Each invited member agrees to fund their verified share before the cycle cut-off deadline. Payments must be verified via valid UPI reference numbers.
                </p>
              </div>
            </section>

            <section className="space-y-2">
              <h3 className="font-heading text-base font-bold text-[#0F2138]">
                3. Automated Default & Standby Replacement Rules
              </h3>
              <p className="text-xs text-[#4B5970] leading-relaxed">
                By joining a SubSplit vault, members explicitly consent to the group’s configured <em>Grace Period</em> (default: 2 days). If a member fails to settle their balance past this grace period:
              </p>
              <ul className="text-xs text-[#4B5970] space-y-1 list-disc list-inside">
                <li>The member’s ledger status transitions to <strong>Defaulted</strong>.</li>
                <li>The first pre-authorized standby candidate in the vault’s waitlist is automatically promoted into the active roster.</li>
                <li>The defaulted member’s payment streak badge is broken until consecutive on-time cycles are re-established.</li>
              </ul>
            </section>

            <section className="space-y-2">
              <h3 className="font-heading text-base font-bold text-[#0F2138]">
                4. Dispute Resolution Protocol
              </h3>
              <p className="text-xs text-[#4B5970] leading-relaxed">
                Any member may flag a payment marked "Paid" as disputed by submitting a one-line reason (e.g. bank double-debit). Flagged disputes are recorded in the owner ledger for mutual verification and manual resolution. SubSplit does not arbitrarily debit user bank accounts without user initiation.
              </p>
            </section>

            <section className="space-y-2">
              <h3 className="font-heading text-base font-bold text-[#0F2138]">
                5. Limitation of Liability
              </h3>
              <p className="text-xs text-[#4B5970] leading-relaxed">
                To the maximum extent permitted by applicable Indian law, SubSplit Technologies Pvt. Ltd. shall not be liable for third-party subscription cancellations, account suspensions imposed by external streaming/software providers, or bank UPI downtime.
              </p>
            </section>
          </article>
        )}

        {/* TAB 3: COOKIE POLICY */}
        {activeLegalTab === 'cookies' && (
          <article className="space-y-6 animate-fadeIn">
            <div className="space-y-2 border-b border-[rgba(15,33,56,0.08)] pb-4">
              <span className="text-[11px] font-mono uppercase tracking-wider text-[#1F8F5C] font-bold block">
                Transparency & Web Storage
              </span>
              <h2 className="font-heading text-2xl font-bold text-[#0F2138]">
                SubSplit Cookie & Storage Policy
              </h2>
              <p className="text-xs text-[#4B5970]">
                Last Updated: September 26, 2026
              </p>
            </div>

            <section className="space-y-2">
              <h3 className="font-heading text-base font-bold text-[#0F2138]">
                1. No Tracking Cookies Statement
              </h3>
              <p className="text-xs text-[#4B5970] leading-relaxed">
                SubSplit operates on a <strong>privacy-first architecture</strong>. We do NOT use third-party analytics cookies, advertising pixels, cross-site trackers, or marketing beacons.
              </p>
            </section>

            <section className="space-y-3">
              <h3 className="font-heading text-base font-bold text-[#0F2138]">
                2. Strictly Necessary Functional Storage
              </h3>
              <p className="text-xs text-[#4B5970] leading-relaxed">
                SubSplit utilizes browser <code>localStorage</code> solely for essential client-side application state:
              </p>
              <div className="overflow-x-auto">
                <table className="w-full text-xs text-left border border-[rgba(15,33,56,0.10)] rounded-xl overflow-hidden">
                  <thead className="bg-[#F5F3EC] text-[#0F2138] font-bold">
                    <tr>
                      <th className="p-3 border-b border-[rgba(15,33,56,0.10)]">Storage Key</th>
                      <th className="p-3 border-b border-[rgba(15,33,56,0.10)]">Type</th>
                      <th className="p-3 border-b border-[rgba(15,33,56,0.10)]">Purpose</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[rgba(15,33,56,0.06)] text-[#4B5970]">
                    <tr>
                      <td className="p-3 font-mono font-semibold text-[#0F2138]">subsplit_vaults_v6</td>
                      <td className="p-3">localStorage</td>
                      <td className="p-3">Persists user's subscription vaults, members, and payment status offline.</td>
                    </tr>
                    <tr>
                      <td className="p-3 font-mono font-semibold text-[#0F2138]">subsplit_usage_v6</td>
                      <td className="p-3">localStorage</td>
                      <td className="p-3">Stores pro-rata GB breakdown and allocation parameters.</td>
                    </tr>
                    <tr>
                      <td className="p-3 font-mono font-semibold text-[#0F2138]">subsplit_cookie_consent</td>
                      <td className="p-3">localStorage</td>
                      <td className="p-3">Remembers your acknowledgment of our essential-only storage policy.</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </section>

            <section className="space-y-2">
              <h3 className="font-heading text-base font-bold text-[#0F2138]">
                3. Clearing Your Data
              </h3>
              <p className="text-xs text-[#4B5970] leading-relaxed">
                You can delete all locally stored data at any time via your browser settings ("Clear Browsing Data" &gt; "Cookies and Site Data") or by clicking "Delete Account Request" in the Privacy modal.
              </p>
            </section>
          </article>
        )}

        {/* TAB 4: REFUND POLICY */}
        {activeLegalTab === 'refund' && (
          <article className="space-y-6 animate-fadeIn">
            <div className="space-y-2 border-b border-[rgba(15,33,56,0.08)] pb-4">
              <span className="text-[11px] font-mono uppercase tracking-wider text-[#1F8F5C] font-bold block">
                Settlements & Disputed Charges
              </span>
              <h2 className="font-heading text-2xl font-bold text-[#0F2138]">
                SubSplit Refund & Cancellation Policy
              </h2>
              <p className="text-xs text-[#4B5970]">
                Last Updated: September 26, 2026
              </p>
            </div>

            <section className="space-y-2">
              <h3 className="font-heading text-base font-bold text-[#0F2138]">
                1. Member Early Exit & Prorated Settlement
              </h3>
              <p className="text-xs text-[#4B5970] leading-relaxed">
                If a group member requests to leave an active vault prior to the renewal cut-off date:
              </p>
              <ul className="text-xs text-[#4B5970] space-y-1 list-disc list-inside">
                <li>If a standby member is immediately promoted, the departing member’s unutilized pro-rata share is recalculated and refunded via direct UPI reverse transfer within <strong>5–7 business days</strong>.</li>
                <li>If no standby member is available, the host and member settle the prorated days calculated transparently by SubSplit's Pro-Rata Engine.</li>
              </ul>
            </section>

            <section className="space-y-2">
              <h3 className="font-heading text-base font-bold text-[#0F2138]">
                2. Host Failure to Renew Subscription
              </h3>
              <p className="text-xs text-[#4B5970] leading-relaxed">
                If members deposit funds into a vault and the host/organizer fails to renew the underlying subscription plan within 24 hours of the deadline:
              </p>
              <div className="p-3 bg-[#FEF2F2] rounded-xl border border-[#FECACA] text-xs text-[#991B1B]">
                The vault transitions to a suspended state. All verified member deposits are marked for refund, and host privileges are revoked across SubSplit until all group participants confirm full reimbursement.
              </div>
            </section>

            <section className="space-y-2">
              <h3 className="font-heading text-base font-bold text-[#0F2138]">
                3. Double-Debits & Payment Disputes
              </h3>
              <p className="text-xs text-[#4B5970] leading-relaxed">
                If your bank account was debited twice due to a UPI network timeout, use the <strong>"Dispute"</strong> button in your ledger row. Provide the 12-digit UPI UTR reference number. Our system verifies the bank settlement logs and ensures reversed funds credit back to the source bank account within 3–5 banking days.
              </p>
            </section>
          </article>
        )}

        {/* TAB 5: BUSINESS DETAILS & COPYRIGHT */}
        {activeLegalTab === 'business' && (
          <article className="space-y-6 animate-fadeIn">
            <div className="space-y-2 border-b border-[rgba(15,33,56,0.08)] pb-4">
              <span className="text-[11px] font-mono uppercase tracking-wider text-[#1F8F5C] font-bold block">
                Corporate Transparency & Intellectual Property
              </span>
              <h2 className="font-heading text-2xl font-bold text-[#0F2138]">
                Business Details & Trademark Disclosures
              </h2>
              <p className="text-xs text-[#4B5970]">
                Official Corporate Entity Disclosures
              </p>
            </div>

            <section className="space-y-3">
              <h3 className="font-heading text-base font-bold text-[#0F2138] flex items-center gap-2">
                <Building2 className="w-4 h-4 text-[#1F8F5C]" />
                Corporate Information
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div className="bg-[#F5F3EC] p-3.5 rounded-xl border border-[rgba(15,33,56,0.08)] space-y-1">
                  <span className="font-bold text-[#0F2138] block">Legal Entity Name</span>
                  <p className="text-[#4B5970]">SubSplit Technologies Private Limited</p>
                  <span className="font-bold text-[#0F2138] block pt-2">Corporate Identity Number (CIN)</span>
                  <p className="font-mono text-[#4B5970]">U72900KA2026PTC184920</p>
                </div>

                <div className="bg-[#F5F3EC] p-3.5 rounded-xl border border-[rgba(15,33,56,0.08)] space-y-1">
                  <span className="font-bold text-[#0F2138] block">Registered Office</span>
                  <p className="text-[#4B5970]">#402, 100 Feet Road, HAL 2nd Stage, Indiranagar, Bengaluru, Karnataka 560038, India</p>
                  <span className="font-bold text-[#0F2138] block pt-2">Customer Support</span>
                  <p className="text-[#4B5970]">support@subsplit.app</p>
                </div>
              </div>
            </section>

            <section className="space-y-3">
              <h3 className="font-heading text-base font-bold text-[#0F2138] flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-[#F0A93B]" />
                Nominative Fair Use & Trademark Disclaimer
              </h3>
              <p className="text-xs text-[#4B5970] leading-relaxed">
                Netflix, Spotify, Apple, Apple One, iCloud+, Disney+ Hotstar, OpenAI, ChatGPT, Google, and YouTube are registered trademarks and service marks of their respective parent entities.
              </p>
              <div className="p-3 bg-[#F5F3EC] rounded-xl border border-[rgba(15,33,56,0.08)] text-xs text-[#4B5970] leading-relaxed">
                <strong>Disclaimer of Affiliation:</strong> SubSplit is an independent expense-sharing utility. The use of brand names, plan titles, and logos on this platform is solely for <em>nominative fair use</em> to identify and categorize recurring household or team expenses being split by consenting users. SubSplit is not endorsed, sponsored, affiliated with, or certified by any of the respective subscription providers.
              </div>
            </section>

            <section className="space-y-2">
              <h3 className="font-heading text-base font-bold text-[#0F2138]">
                Copyright & Original Intellectual Property
              </h3>
              <p className="text-xs text-[#4B5970] leading-relaxed">
                All software code, state-machine replacement algorithms, Pro-Rata Engine formulas, the SubSplit brand logo, and UX designs are the intellectual property of SubSplit Technologies Private Limited © 2026. All rights reserved.
              </p>
            </section>
          </article>
        )}
      </div>
    </div>
  );
}
