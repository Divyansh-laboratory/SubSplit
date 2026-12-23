import React, { useState } from 'react';
import { 
  ArrowRight, 
  ShieldCheck, 
  Sliders, 
  Users, 
  CheckCircle2, 
  XCircle, 
  Sparkles, 
  Check, 
  Clock, 
  Lock,
  Eye,
  BellRing,
  CircleHelp,
  WalletCards
} from 'lucide-react';
import ServiceLogo from './ServiceLogo';

export default function LandingPage({ onCreateVault, onNavigateToProRata, onExploreWorkspace }) {
  // Interactive mini-calculator in the hero for immediate user delight
  const [heroUsage, setHeroUsage] = useState(38);
  const [openFaq, setOpenFaq] = useState(0);
  const totalDemoHours = 100 + heroUsage;
  const demoShare = Math.round((heroUsage / totalDemoHours) * 649);

  return (
    <div className="space-y-16 py-4 animate-fadeIn">
      {/* Hero Section */}
      <section className="relative isolate overflow-hidden rounded-[2rem] border border-white/70 bg-[linear-gradient(135deg,#fff_0%,#f6fbf8_55%,#eef5f3_100%)] p-6 shadow-[0_30px_90px_rgba(15,33,56,0.10)] sm:p-10 lg:p-14">
        <div className="pointer-events-none absolute -right-24 -top-28 h-96 w-96 rounded-full bg-emerald-300/25 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-44 left-1/3 h-72 w-72 rounded-full bg-sky-200/30 blur-3xl" />
        <div className="pointer-events-none absolute inset-0 opacity-[0.035] [background-image:radial-gradient(#0B1F3A_1px,transparent_1px)] [background-size:18px_18px]" />

        <div className="relative z-10 grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
          {/* Left Column: Value Proposition */}
          <div className="space-y-7 lg:col-span-7">
            <div className="inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-white/80 px-3.5 py-1.5 text-[11px] font-bold uppercase tracking-[0.12em] text-[#1C9B5E] shadow-sm">
              <Sparkles className="h-3.5 w-3.5" />
              Shared subscriptions, minus the awkwardness
            </div>

            <div className="space-y-5">
              <h1 className="max-w-3xl text-4xl font-black leading-[1.02] tracking-[-0.055em] text-[#0B1F3A] sm:text-6xl lg:text-[4.25rem]">
                Make shared plans
                <span className="block bg-gradient-to-r from-[#1C9B5E] to-[#0F766E] bg-clip-text pb-1 text-transparent">feel fair again.</span>
              </h1>
              <p className="max-w-xl text-base leading-7 text-slate-600 sm:text-lg sm:leading-8">
                See who owes what, keep contributions in one clear ledger, and make the next renewal easier for everyone in the group.
              </p>
            </div>

            <div className="flex flex-col gap-3 pt-1 sm:flex-row sm:items-center">
              <button
                onClick={onCreateVault}
                className="group inline-flex items-center justify-center gap-2 rounded-xl bg-[#0B1F3A] px-6 py-3.5 text-sm font-bold text-white shadow-[0_12px_24px_rgba(11,31,58,0.2)] transition hover:-translate-y-0.5 hover:bg-[#152e50] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2FBE7B] focus-visible:ring-offset-2"
              >
                Create your first vault
                <ArrowRight className="h-4 w-4 text-[#2FBE7B] transition-transform group-hover:translate-x-0.5" />
              </button>
              <button
                onClick={onNavigateToProRata}
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white/80 px-5 py-3.5 text-sm font-semibold text-[#0B1F3A] transition hover:border-slate-300 hover:bg-white"
              >
                <Sliders className="h-4 w-4 text-[#1C9B5E]" />
                Explore usage splits
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-x-6 gap-y-3 border-t border-slate-200/80 pt-5 text-xs font-semibold text-slate-600">
              <span className="flex items-center gap-2">
                <Eye className="h-4 w-4 text-[#1C9B5E]" /> Clear contribution history
              </span>
              <span className="flex items-center gap-2">
                <Users className="h-4 w-4 text-[#0B1F3A]" /> Built for groups
              </span>
              <span className="flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-[#1C9B5E]" /> Privacy-minded design
              </span>
            </div>
          </div>

          {/* Right Column: Live Interactive Mockup Card */}
          <div className="relative lg:col-span-5">
            <div className="absolute -inset-4 rounded-[2rem] bg-gradient-to-br from-emerald-200/50 to-sky-200/30 blur-2xl" />
            <div className="relative space-y-4 rounded-2xl border border-white bg-white/90 p-5 shadow-[0_24px_70px_rgba(15,33,56,0.16)] backdrop-blur-xl sm:p-6">
              <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                <div className="flex items-center gap-3">
                  <ServiceLogo logoType="netflix" className="h-11 w-11" />
                  <div>
                    <h3 className="text-sm font-bold text-[#0B1F3A]">Shared streaming plan</h3>
                    <p className="text-[11px] text-slate-500">Example monthly cost · ₹649</p>
                  </div>
                </div>
                <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-[10px] font-bold text-emerald-800">
                  Example
                </span>
              </div>

              {/* Mini progress bar */}
              <div className="space-y-2">
                <div className="flex justify-between text-[11px] font-medium text-slate-600">
                  <span>Contributions recorded</span>
                  <span className="font-bold text-[#1C9B5E]">3 of 4 members</span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                  <div className="h-full w-3/4 rounded-full bg-gradient-to-r from-[#2FBE7B] to-[#74D9A9]" />
                </div>
              </div>

              {/* Interactive Pro-Rata Preview */}
              <div className="space-y-3 rounded-xl border border-slate-100 bg-slate-50/80 p-4">
                <div className="flex items-center justify-between text-xs">
                  <label htmlFor="landing-usage" className="font-semibold text-slate-700">Your usage in the example</label>
                  <span className="rounded-md bg-white px-2 py-1 font-mono font-bold text-[#0B1F3A] shadow-sm">
                    {heroUsage} hrs
                  </span>
                </div>
                <input
                  id="landing-usage"
                  type="range"
                  min="10"
                  max="80"
                  value={heroUsage}
                  onChange={(e) => setHeroUsage(parseInt(e.target.value))}
                  aria-label="Adjust your example usage hours"
                  className="w-full cursor-pointer accent-[#0F766E]"
                />
                <div className="flex items-end justify-between gap-2 border-t border-slate-200/80 pt-3">
                  <span className="text-[11px] text-slate-500">Illustrative usage-based share</span>
                  <span className="font-mono text-lg font-bold text-emerald-700">
                    ₹{demoShare}
                  </span>
                </div>
              </div>

              {/* Members mini row */}
              <div className="flex items-center justify-between gap-2 pt-1 text-xs text-slate-500">
                <div className="flex items-center gap-1.5">
                  <div className="flex -space-x-1.5">
                    {['#0F172A', '#059669', '#2563EB', '#D97706'].map((color, i) => (
                      <span
                        key={i}
                        style={{ backgroundColor: color }}
                        className="w-6 h-6 rounded-full ring-2 ring-white flex items-center justify-center text-white text-[9px] font-bold"
                      >
                        {['D', 'A', 'K', 'R'][i]}
                      </span>
                    ))}
                  </div>
                  <span className="text-[11px] font-medium text-slate-700">A group of four</span>
                </div>

                <span className="flex items-center gap-1 text-[11px] font-semibold text-[#1C9B5E]">
                  <Check className="h-3.5 w-3.5" /> Shared ledger
                </span>
              </div>
              <p className="text-[10px] leading-relaxed text-slate-400">Illustrative example only. Actual shares depend on the plan and the group’s agreed split.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Product trust strip: describe capabilities, not endorsements */}
      <section aria-label="Product principles" className="grid grid-cols-2 gap-3 rounded-2xl border border-slate-200/80 bg-white/70 p-4 shadow-sm sm:grid-cols-4 sm:p-5">
        {[
          { icon: Eye, label: 'Visible ledger', detail: 'Know what is recorded' },
          { icon: Sliders, label: 'Flexible splits', detail: 'Choose a fair method' },
          { icon: BellRing, label: 'Timely reminders', detail: 'Keep renewals in view' },
          { icon: ShieldCheck, label: 'Privacy-minded', detail: 'Tools to review your data' }
        ].map(({ icon: Icon, label, detail }) => (
          <div key={label} className="flex items-center gap-3 rounded-xl p-2">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-[#1C9B5E]">
              <Icon className="h-4 w-4" />
            </span>
            <span>
              <strong className="block text-xs font-bold text-[#0B1F3A]">{label}</strong>
              <span className="mt-0.5 block text-[10px] text-slate-500">{detail}</span>
            </span>
          </div>
        ))}
      </section>

      {/* 4 Pillars Section */}
      <section className="space-y-6">
        <div>
          <span className="text-xs font-bold text-[#1C9B5E] uppercase tracking-wider block">
            How It Works
          </span>
          <h2 className="text-2xl font-bold text-[#0B1F3A] tracking-tight">
            Designed for frictionless shared living
          </h2>
          <p className="text-sm text-slate-600 mt-1">
            Eliminates awkward payment follow-ups, uneven consumption fights, and account owner liabilities.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {[
            {
              num: '01',
              title: 'Create Your Vault',
              desc: 'Set up Netflix, Spotify, or cloud tools. Input billing cycle and renewal date.',
              icon: Lock
            },
            {
              num: '02',
              title: 'Dynamic Pro-Rata Math',
              desc: 'Members who stream 50 hours pay their fair share; light users pay only for what they use.',
              icon: Sliders
            },
            {
              num: '03',
              title: 'Transparent Ledger',
              desc: 'Live verified audit trail shows exactly who deposited and what remains before cut-off.',
              icon: ShieldCheck
            },
            {
              num: '04',
              title: 'Standby Pool Auto-Swap',
              desc: 'If someone fails to pay by deadline, waitlisted friends are auto-promoted into the slot.',
              icon: Users
            }
          ].map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.num}
                className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs flex flex-col justify-between hover:border-slate-300 transition"
              >
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <span className="font-mono text-xs font-bold text-slate-400">{item.num}</span>
                    <div className="w-8 h-8 rounded-xl bg-slate-100 flex items-center justify-center text-[#0B1F3A]">
                      <Icon className="w-4 h-4 text-[#1C9B5E]" />
                    </div>
                  </div>
                  <h3 className="font-bold text-[#0B1F3A] text-sm mb-1.5">{item.title}</h3>
                  <p className="text-xs text-slate-600 leading-relaxed">{item.desc}</p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Practical comparison: coordination tools, not payment guarantees */}
      <section className="space-y-6">
        <div className="max-w-2xl space-y-2">
          <span className="block text-xs font-bold uppercase tracking-[0.16em] text-[#1C9B5E]">Why SubSplit</span>
          <h2 className="text-3xl font-black tracking-tight text-[#0B1F3A] sm:text-4xl">Less guesswork. More shared clarity.</h2>
          <p className="text-sm leading-6 text-slate-600">A practical comparison of scattered coordination and a shared place to review the details.</p>
        </div>

        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="grid grid-cols-[1fr_1fr_1fr] border-b border-slate-200 bg-slate-50 px-4 py-3 text-[10px] font-bold uppercase tracking-wider text-slate-500 sm:px-6">
            <span>What matters</span>
            <span>Scattered tools</span>
            <span className="text-[#1C9B5E]">With SubSplit</span>
          </div>
          {[
            ['Contribution status', 'Check messages and ask around', 'Review member status in a shared ledger'],
            ['Share calculations', 'Work it out separately', 'Compare equal and usage-based splits'],
            ['Renewal timing', 'Keep dates in calendars or chats', 'View upcoming renewals in the app'],
            ['Group details', 'Search across multiple threads', 'Keep plan and member details together']
          ].map(([topic, oldWay, withSubSplit]) => (
            <div key={topic} className="grid grid-cols-[1fr_1fr_1fr] border-b border-slate-100 px-4 py-4 last:border-0 sm:px-6">
              <span className="pr-2 text-[11px] font-bold text-[#0B1F3A] sm:text-xs">{topic}</span>
              <span className="flex items-start gap-1.5 pr-2 text-[10px] leading-4 text-slate-500 sm:text-xs">
                <XCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-rose-400" />{oldWay}
              </span>
              <span className="flex items-start gap-1.5 text-[10px] leading-4 text-slate-700 sm:text-xs">
                <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#1C9B5E]" />{withSubSplit}
              </span>
            </div>
          ))}
        </div>
      </section>

      {/* Feature overview */}
      <section className="space-y-6">
        <div className="max-w-2xl space-y-2">
          <span className="block text-xs font-bold uppercase tracking-[0.16em] text-[#1C9B5E]">One shared view</span>
          <h2 className="text-3xl font-black tracking-tight text-[#0B1F3A] sm:text-4xl">The small details that prevent big disagreements.</h2>
          <p className="text-sm leading-6 text-slate-600">Keep the plan, the people, and the payment status together instead of scattered across messages and spreadsheets.</p>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[
            { icon: WalletCards, title: 'A ledger everyone can follow', text: 'Review member contributions and the remaining amount for a shared plan in one place.' },
            { icon: Sliders, title: 'Splits that fit your group', text: 'Compare equal and usage-based calculations so your group can decide what feels fair.' },
            { icon: BellRing, title: 'Renewal dates in view', text: 'Use the dashboard and calendar to keep upcoming subscription renewals from catching you off guard.' },
            { icon: Users, title: 'A place for your group', text: 'Organize members, standby candidates, and plan details around each subscription.' },
            { icon: Eye, title: 'Understand the numbers', text: 'Use spend insights and calculators to see costs before agreeing on a split.' },
            { icon: ShieldCheck, title: 'Privacy controls, up front', text: 'Find privacy information, consent controls, and data options from the app interface.' }
          ].map(({ icon: Icon, title, text }) => (
            <article key={title} className="group rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:border-emerald-200 hover:shadow-lg">
              <span className="mb-5 flex h-11 w-11 items-center justify-center rounded-2xl bg-emerald-50 text-[#1C9B5E] transition group-hover:bg-[#1C9B5E] group-hover:text-white">
                <Icon className="h-5 w-5" />
              </span>
              <h3 className="mb-2 text-sm font-bold text-[#0B1F3A]">{title}</h3>
              <p className="text-xs leading-5 text-slate-600">{text}</p>
            </article>
          ))}
        </div>
      </section>

      {/* Cost example instead of invented subscription pricing */}
      <section className="grid items-center gap-8 overflow-hidden rounded-[2rem] bg-[#0B1F3A] p-6 text-white shadow-[0_24px_70px_rgba(11,31,58,0.18)] sm:p-10 lg:grid-cols-2 lg:p-12">
        <div className="space-y-4">
          <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.14em] text-emerald-200">
            <Sparkles className="h-3.5 w-3.5" /> Straightforward by design
          </span>
          <h2 className="max-w-lg text-3xl font-black leading-tight tracking-tight sm:text-4xl">See the split before the conversation gets awkward.</h2>
          <p className="max-w-lg text-sm leading-6 text-slate-300">Subscription prices vary by provider and plan. Add the amount your group pays, then compare how different split methods change each member’s share.</p>
          <button onClick={onNavigateToProRata} className="inline-flex items-center gap-2 rounded-xl bg-[#2FBE7B] px-5 py-3 text-sm font-bold text-[#0B1F3A] transition hover:bg-emerald-300">
            Try the split calculator <ArrowRight className="h-4 w-4" />
          </button>
        </div>
        <div className="rounded-2xl border border-white/10 bg-white/[0.06] p-5 sm:p-6">
          <div className="mb-5 flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-300">Example monthly plan cost</span>
            <span className="rounded-full bg-white/10 px-2.5 py-1 text-[10px] font-bold text-emerald-200">Illustration</span>
          </div>
          <div className="mb-5 flex items-end justify-between border-b border-white/10 pb-5">
            <span className="text-sm text-slate-300">Shared plan</span>
            <strong className="font-heading text-3xl font-bold">₹649</strong>
          </div>
          <div className="grid grid-cols-4 gap-2">
            {['A', 'B', 'C', 'D'].map((member, index) => (
              <div key={member} className="rounded-xl bg-white/[0.07] p-3 text-center">
                <span className={`mx-auto mb-2 flex h-8 w-8 items-center justify-center rounded-full text-xs font-bold ${index === 0 ? 'bg-[#2FBE7B] text-[#0B1F3A]' : 'bg-white/10 text-white'}`}>{member}</span>
                <strong className="block text-xs">₹162.25</strong>
                <span className="mt-1 block text-[9px] text-slate-400">equal share</span>
              </div>
            ))}
          </div>
          <p className="mt-4 text-[10px] leading-relaxed text-slate-400">Example only: ₹649 divided equally among four members. Real provider prices and group agreements may differ.</p>
        </div>
      </section>

      {/* Product evidence in place of invented testimonials */}
      <section className="grid gap-6 rounded-[2rem] border border-slate-200/80 bg-white p-6 shadow-sm sm:p-9 lg:grid-cols-[0.8fr_1.2fr] lg:items-center">
        <div className="space-y-3">
          <span className="block text-xs font-bold uppercase tracking-[0.16em] text-[#1C9B5E]">See the product, not promises</span>
          <h2 className="text-3xl font-black tracking-tight text-[#0B1F3A]">Try the real workspace.</h2>
          <p className="text-sm leading-6 text-slate-600">Explore the dashboard, compare split methods, and inspect a sample ledger before organizing a real group.</p>
          <button onClick={onExploreWorkspace} className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-2.5 text-xs font-bold text-[#0B1F3A] transition hover:border-emerald-300 hover:bg-emerald-50">
            Explore the workspace <ArrowRight className="h-3.5 w-3.5 text-[#1C9B5E]" />
          </button>
        </div>
        <div className="grid gap-3 sm:grid-cols-3">
          {[
            { icon: WalletCards, title: 'Vaults', desc: 'Plans and member status' },
            { icon: Sliders, title: 'Usage split', desc: 'Compare share calculations' },
            { icon: Clock, title: 'Renewals', desc: 'Dates and payment tracking' }
          ].map(({ icon: Icon, title, desc }, index) => (
            <div key={title} className={`rounded-2xl border p-4 ${index === 1 ? 'border-emerald-200 bg-emerald-50/70 sm:-translate-y-3' : 'border-slate-100 bg-slate-50'}`}>
              <span className="mb-8 flex h-9 w-9 items-center justify-center rounded-xl bg-white text-[#1C9B5E] shadow-sm"><Icon className="h-4 w-4" /></span>
              <strong className="block text-xs text-[#0B1F3A]">{title}</strong>
              <span className="mt-1 block text-[10px] leading-4 text-slate-500">{desc}</span>
            </div>
          ))}
        </div>
      </section>

      {/* FAQ */}
      <section className="grid gap-8 lg:grid-cols-[0.7fr_1.3fr]">
        <div className="space-y-3">
          <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.16em] text-[#1C9B5E]"><CircleHelp className="h-4 w-4" /> Good to know</span>
          <h2 className="text-3xl font-black tracking-tight text-[#0B1F3A] sm:text-4xl">A few clear answers.</h2>
          <p className="max-w-sm text-sm leading-6 text-slate-600">Shared bills involve trust. Here’s what this tool is designed to help with—and what it isn’t.</p>
        </div>
        <div className="divide-y divide-slate-200 border-y border-slate-200">
          {[
            { q: 'Does SubSplit hold or guarantee my group’s money?', a: 'SubSplit provides tools for expense coordination, calculations, and ledger tracking. It is not a bank or deposit-taking wallet, and the app does not guarantee that another member will pay.' },
            { q: 'Can my group choose how to split a subscription?', a: 'The app includes equal and usage-based split tools. Review the calculation and agree on the method with your group before relying on a share.' },
            { q: 'Does SubSplit belong to Netflix, Spotify, or another provider?', a: 'No. Service names and marks are used only to identify subscription categories. SubSplit is independent and is not endorsed by those providers.' },
            { q: 'Where can I review privacy and payment details?', a: 'Use the privacy controls and legal links in the app for current details. Payments or checkout options are only available where the app explicitly presents them.' }
          ].map(({ q, a }, index) => (
            <div key={q} className="py-4">
              <button
                type="button"
                aria-expanded={openFaq === index}
                onClick={() => setOpenFaq(openFaq === index ? -1 : index)}
                className="flex w-full items-center justify-between gap-4 text-left text-sm font-bold text-[#0B1F3A]"
              >
                {q}
                <span className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full transition ${openFaq === index ? 'rotate-45 bg-[#0B1F3A] text-white' : 'bg-slate-100 text-[#0B1F3A]'}`} aria-hidden="true">+</span>
              </button>
              {openFaq === index && <p className="max-w-2xl pt-3 pr-8 text-xs leading-6 text-slate-600">{a}</p>}
            </div>
          ))}
        </div>
      </section>

      {/* CTA Footer Banner */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#0B1F3A] via-[#153653] to-[#0F766E] p-8 text-white shadow-[0_24px_70px_rgba(11,31,58,0.2)] sm:p-12">
        <div className="pointer-events-none absolute -right-10 -top-28 h-72 w-72 rounded-full border-[40px] border-white/5" />
        <div className="relative flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-center">
        <div className="space-y-1.5 max-w-xl">
          <h3 className="text-xl sm:text-2xl font-bold tracking-tight">
            Make the next renewal a little easier.
          </h3>
          <p className="text-xs sm:text-sm text-slate-300">
            Start with one plan, invite your group, and keep the shared numbers in one place.
          </p>
        </div>
        <button
          onClick={onCreateVault}
          className="flex-shrink-0 inline-flex items-center gap-2 rounded-xl bg-[#2FBE7B] px-6 py-3 text-xs font-bold text-[#0B1F3A] shadow-sm transition hover:-translate-y-0.5 hover:bg-emerald-300"
        >
          <span>Create a vault</span>
          <ArrowRight className="w-4 h-4" />
        </button>
        </div>
      </section>
    </div>
  );
}
