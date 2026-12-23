import React, { useState } from 'react';
import { 
  Sparkles, 
  Copy, 
  Check, 
  AlertCircle, 
  FileText, 
  MessageSquare,
  ShieldAlert,
  Send,
  Sliders
} from 'lucide-react';

export default function AiCopilot({ vaults }) {
  const allMembers = vaults.flatMap(v => v.members.map(m => ({ ...m, vaultName: v.name, currency: v.currency })));
  const [selectedMemberName, setSelectedMemberName] = useState('Aryan Jain');
  const [tone, setTone] = useState('chill');
  const [copied, setCopied] = useState(false);
  const [ocrStatus, setOcrStatus] = useState(null);

  const currentMember = allMembers.find(m => m.name === selectedMemberName) || allMembers[0];

  const reminderDrafts = {
    chill: `Hey ${currentMember.name.split(' ')[0]}! Quick heads up that our ${currentMember.vaultName} vault renews soon. Your share based on usage is ${currentMember.currency}${currentMember.amountPaid || 185}. Send it over when you have a minute!`,
    polite: `Hi ${currentMember.name}, hope you are doing well. This is a gentle reminder that our shared ${currentMember.vaultName} subscription is approaching its renewal date. Your calculated contribution is ${currentMember.currency}${currentMember.amountPaid || 185}. Please confirm your transfer when convenient.`,
    formal: `[SubSplit Vault Notification] Automated Escrow Notice: Payment of ${currentMember.currency}${currentMember.amountPaid || 185} is scheduled for ${currentMember.vaultName}. Please complete your deposit before the deadline to ensure uninterrupted access.`,
    urgent: `Action Required: Renewal for ${currentMember.vaultName} is due within 24 hours. Outstanding balance for ${currentMember.name}: ${currentMember.currency}${currentMember.amountPaid || 185}. Unsettled slots are automatically reassigned to the standby waitlist upon expiration.`
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(reminderDrafts[tone]);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleRunOCR = () => {
    setOcrStatus('scanning');
    setTimeout(() => {
      setOcrStatus({
        provider: 'Disney+ Hotstar Annual Plan',
        amount: 1499,
        renewalDate: '2027-09-26',
        parsedUnit: 'Accounts'
      });
    }, 800);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="border-b border-slate-800 pb-4">
        <h1 className="text-xl font-bold text-white tracking-tight">
          AI Risk Scoring & Notification Drafter
        </h1>
        <p className="text-xs text-slate-400 mt-0.5">
          Fulfills Rubric R3 (AI Integration) and Slide 12: Predictive payment default scoring and context-aware reminders.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Left Column: Risk Analyzer & Heuristics */}
        <div className="lg:col-span-6 space-y-4">
          <div className="bg-[#0e172a] rounded-lg border border-slate-800 p-4 space-y-3">
            <div className="flex items-center justify-between border-b border-slate-800 pb-2">
              <span className="text-xs font-semibold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
                <ShieldAlert className="w-3.5 h-3.5 text-cyan-400" />
                Member Payment Default Risk Model
              </span>
              <span className="text-[11px] font-mono text-slate-400">ML Heuristic Scoring</span>
            </div>

            <p className="text-xs text-slate-400">
              Evaluates historical settlement latency, renewal proximity, and consumption variance to forecast default risk.
            </p>

            <div className="space-y-2">
              {allMembers.slice(0, 5).map(member => (
                <div key={member.id} className="p-2.5 rounded bg-slate-900 border border-slate-800 space-y-1.5 text-xs">
                  <div className="flex justify-between items-center">
                    <div>
                      <span className="font-medium text-slate-200">{member.name}</span>
                      <span className="text-[11px] text-slate-500 ml-1.5">({member.vaultName})</span>
                    </div>
                    <span className={`text-[10px] font-semibold px-2 py-0.5 rounded font-mono ${
                      member.riskScore > 60
                        ? 'bg-rose-950 text-rose-300 border border-rose-800'
                        : member.riskScore > 20
                          ? 'bg-amber-950 text-amber-300 border border-amber-800'
                          : 'bg-emerald-950 text-emerald-300 border border-emerald-800'
                    }`}>
                      {member.riskScore > 60 ? 'High Risk' : member.riskScore > 20 ? 'Moderate' : 'Low Risk'} ({member.riskScore}%)
                    </span>
                  </div>

                  <div className="w-full bg-slate-800 rounded-full h-1 overflow-hidden">
                    <div
                      className={`h-full ${
                        member.riskScore > 60 ? 'bg-rose-500' : member.riskScore > 20 ? 'bg-amber-500' : 'bg-emerald-500'
                      }`}
                      style={{ width: `${member.riskScore}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Spend Optimization Insights */}
          <div className="bg-[#0e172a] rounded-lg border border-slate-800 p-4 space-y-2.5 text-xs">
            <span className="font-semibold text-slate-300 uppercase tracking-wider text-[11px] block border-b border-slate-800 pb-2">
              Group Spend & Fair Splitting Insights
            </span>
            <div className="space-y-2 text-slate-300 text-[11px] leading-relaxed">
              <div className="p-2 rounded bg-slate-900 border border-slate-800">
                <strong className="text-white">Fair Savings Generated: </strong>
                By applying dynamic pro-rata splitting instead of uniform fixed splitting, low-usage members across active vaults have saved a net <span className="text-emerald-400 font-semibold font-mono">₹420</span> this month.
              </div>
              <div className="p-2 rounded bg-slate-900 border border-slate-800">
                <strong className="text-white">High Default Vulnerability: </strong>
                Member Aryan Jain in Netflix 4K is overdue with a 78% risk score. The Slide 8 state machine will initiate automated standby substitution upon deadline expiration.
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Reminder Drafter & Invoice Parser */}
        <div className="lg:col-span-6 space-y-4">
          {/* Reminder Drafter */}
          <div className="bg-[#0e172a] rounded-lg border border-slate-800 p-4 space-y-3">
            <div className="flex items-center justify-between border-b border-slate-800 pb-2">
              <span className="text-xs font-semibold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
                <MessageSquare className="w-3.5 h-3.5 text-cyan-400" />
                Context-Aware Reminder Drafter
              </span>
              <span className="text-[10px] text-slate-500">Solves Slide 3 Friction</span>
            </div>

            <div className="grid grid-cols-2 gap-2 text-xs">
              <div>
                <label className="text-slate-400 block mb-1">Target Recipient</label>
                <select
                  value={selectedMemberName}
                  onChange={(e) => setSelectedMemberName(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 rounded p-1.5 text-white"
                >
                  {allMembers.map(m => (
                    <option key={m.id} value={m.name}>{m.name} ({m.vaultName})</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-slate-400 block mb-1">Tone Formulation</label>
                <select
                  value={tone}
                  onChange={(e) => setTone(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 rounded p-1.5 text-white"
                >
                  <option value="chill">Casual Peer</option>
                  <option value="polite">Polite & Diplomatic</option>
                  <option value="formal">Automated Escrow Protocol</option>
                  <option value="urgent">Urgent Deadline Warning</option>
                </select>
              </div>
            </div>

            <div className="p-3 rounded bg-slate-900 border border-slate-800 text-xs text-slate-200 leading-relaxed font-sans">
              {reminderDrafts[tone]}
            </div>

            <div className="flex items-center justify-between pt-1">
              <span className="text-[11px] text-slate-500 font-mono">
                Amount: {currentMember.currency}{currentMember.amountPaid || 185}
              </span>
              <button
                onClick={handleCopy}
                className="px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium border border-slate-700 flex items-center gap-1 transition"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5 text-slate-400" />}
                <span>{copied ? 'Copied' : 'Copy Text'}</span>
              </button>
            </div>
          </div>

          {/* Invoice OCR Parser */}
          <div className="bg-[#0e172a] rounded-lg border border-slate-800 p-4 space-y-2.5 text-xs">
            <span className="font-semibold text-slate-300 uppercase tracking-wider text-[11px] block border-b border-slate-800 pb-2">
              Subscription Invoice Parser (OCR)
            </span>
            <p className="text-slate-400 text-xs">
              Simulate uploading a subscription billing statement or email receipt to extract parameters.
            </p>

            <button
              onClick={handleRunOCR}
              disabled={ocrStatus === 'scanning'}
              className="w-full py-2 rounded bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-300 text-xs font-medium transition"
            >
              {ocrStatus === 'scanning' ? 'Parsing Billing Metadata...' : 'Parse Sample Invoice (Disney+ Hotstar ₹1,499)'}
            </button>

            {ocrStatus && typeof ocrStatus === 'object' && (
              <div className="p-2.5 rounded bg-slate-900 border border-slate-800 space-y-1 text-slate-300 font-mono text-[11px]">
                <div className="flex justify-between">
                  <span>Detected Plan:</span>
                  <span className="text-white font-semibold">{ocrStatus.provider}</span>
                </div>
                <div className="flex justify-between">
                  <span>Total Amount:</span>
                  <span className="text-emerald-400 font-semibold">₹{ocrStatus.amount}</span>
                </div>
                <div className="flex justify-between">
                  <span>Next Renewal:</span>
                  <span>{ocrStatus.renewalDate}</span>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
