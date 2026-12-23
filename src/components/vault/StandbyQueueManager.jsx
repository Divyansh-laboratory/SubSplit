import React, { useState } from 'react';
import { Users, UserPlus, ArrowUp, ArrowDown, ShieldCheck, Sparkles, X, Clock, Eye } from 'lucide-react';
import confetti from '../../utils/confetti';
import UpiMandateModal from './UpiMandateModal';

export default function StandbyQueueManager({ 
  vault, 
  onPromoteStandby, 
  onAddStandby, 
  onReorderStandby, 
  onShowToast 
}) {
  const [isAdding, setIsAdding] = useState(false);
  const [candidateName, setCandidateName] = useState('');
  const [candidateEmail, setCandidateEmail] = useState('');
  const [preAuthAmount, setPreAuthAmount] = useState(vault?.totalCost ? Math.round(vault.totalCost / 4) : 162);
  const [mandateCandidate, setMandateCandidate] = useState(null);

  const pool = vault?.standbyPool || [];

  const handleMoveUp = (index) => {
    if (index === 0) return;
    const newPool = [...pool];
    const temp = newPool[index - 1];
    newPool[index - 1] = newPool[index];
    newPool[index] = temp;
    if (onReorderStandby) onReorderStandby(vault.id, newPool);
    if (onShowToast) onShowToast(`Moved ${newPool[index - 1].name} to priority #${index}`);
  };

  const handleMoveDown = (index) => {
    if (index === pool.length - 1) return;
    const newPool = [...pool];
    const temp = newPool[index + 1];
    newPool[index + 1] = newPool[index];
    newPool[index] = temp;
    if (onReorderStandby) onReorderStandby(vault.id, newPool);
    if (onShowToast) onShowToast(`Moved ${newPool[index + 1].name} to priority #${index + 2}`);
  };

  const handleAddSubmit = (e) => {
    e.preventDefault();
    if (!candidateName.trim()) return;

    const newCandidate = {
      id: `sb-${Date.now()}`,
      userId: `user-${candidateName.toLowerCase().replace(/\s+/g, '')}`,
      name: candidateName.trim(),
      email: candidateEmail.trim() || `${candidateName.toLowerCase()}@gmail.com`,
      joinedAt: 'Just now',
      preAuth: true,
      amount: preAuthAmount,
      mandateRef: `MNDT-UPI-${Math.floor(100000 + Math.random() * 900000)}`
    };

    setCandidateName('');
    setCandidateEmail('');
    setIsAdding(false);
    confetti({ particleCount: 30, spread: 50, origin: { y: 0.6 } });
    if (onShowToast) onShowToast(`${newCandidate.name} registered on standby waitlist!`);
    if (onAddStandby) onAddStandby(vault.id, newCandidate);
  };

  const handlePromoteNow = (candidate) => {
    confetti({ particleCount: 60, spread: 70, origin: { y: 0.6 } });
    if (onShowToast) onShowToast(`Instant promotion: ${candidate.name} promoted into ${vault.name} ledger!`);
    if (onPromoteStandby) onPromoteStandby(vault.id, candidate);
  };

  return (
    <div className="bg-white rounded-[22px] p-6 sm:p-7 space-y-5 border border-[rgba(15,33,56,0.10)] shadow-xs">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-3 border-b border-[rgba(15,33,56,0.08)] gap-3">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-full bg-[#0F2138] text-white flex items-center justify-center">
            <Users className="w-4 h-4 text-[#2FBE7B]" />
          </div>
          <div>
            <h3 className="font-heading text-base font-bold text-[#0F2138]">
              Standby Waitlist & Auto-Replacement Pool
            </h3>
            <p className="text-xs text-[#4B5970]">
              Members pre-authorized to instantly claim vacant or defaulted seats
            </p>
          </div>
        </div>

        <button
          onClick={() => setIsAdding(!isAdding)}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold bg-[#F5F3EC] hover:bg-[#E8E6DF] text-[#0F2138] border border-[rgba(15,33,56,0.08)] transition-colors cursor-pointer self-start sm:self-auto"
        >
          <UserPlus className="w-3.5 h-3.5 text-[#1F8F5C]" />
          <span>Add Candidate</span>
        </button>
      </div>

      {/* Add Candidate Form Drawer */}
      {isAdding && (
        <form onSubmit={handleAddSubmit} className="p-4 bg-[#F5F3EC] rounded-2xl border border-[rgba(15,33,56,0.08)] space-y-3 animate-fadeIn">
          <div className="flex items-center justify-between">
            <span className="font-bold text-xs text-[#0F2138]">Register Standby Candidate</span>
            <button type="button" onClick={() => setIsAdding(false)} className="text-[#63728A] hover:text-[#0F2138]" aria-label="Close form">
              <X className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
            <div>
              <label className="block text-[11px] font-semibold text-[#4B5970] mb-1">Full Name</label>
              <input
                type="text"
                required
                placeholder="e.g. Siddharth Rao"
                value={candidateName}
                onChange={(e) => setCandidateName(e.target.value)}
                className="w-full px-3 py-1.5 rounded-xl bg-white border border-[rgba(15,33,56,0.12)] text-[#0F2138] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F2138]"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-[#4B5970] mb-1">Email / UPI ID</label>
              <input
                type="email"
                placeholder="siddharth@gmail.com"
                value={candidateEmail}
                onChange={(e) => setCandidateEmail(e.target.value)}
                className="w-full px-3 py-1.5 rounded-xl bg-white border border-[rgba(15,33,56,0.12)] text-[#0F2138] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F2138]"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-[#4B5970] mb-1">Pre-Auth Mandate (₹)</label>
              <input
                type="number"
                min="50"
                value={preAuthAmount}
                onChange={(e) => setPreAuthAmount(Number(e.target.value))}
                className="w-full px-3 py-1.5 rounded-xl bg-white border border-[rgba(15,33,56,0.12)] text-[#0F2138] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F2138]"
              />
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={() => setIsAdding(false)}
              className="px-3 py-1 rounded-full text-xs font-semibold text-[#4B5970] hover:text-[#0F2138] cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-1.5 rounded-full text-xs font-semibold bg-[#0F2138] hover:bg-[#16324F] text-white transition-colors cursor-pointer"
            >
              Add to Queue
            </button>
          </div>
        </form>
      )}

      {/* Standby Queue Cards */}
      <div className="space-y-2.5">
        {pool.length === 0 ? (
          <div className="py-8 text-center text-xs text-[#63728A] bg-[#F5F3EC]/50 rounded-xl border border-dashed border-[#CBD5E1]">
            No members currently on the standby waitlist. Click "Add Candidate" to register pre-authorized replacements.
          </div>
        ) : (
          pool.map((candidate, idx) => (
            <div 
              key={candidate.id}
              className="p-3.5 bg-[#F5F3EC]/60 hover:bg-[#F5F3EC] transition-colors rounded-xl border border-[rgba(15,33,56,0.08)] flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
            >
              <div className="flex items-center gap-3">
                <span className="w-6 h-6 rounded-full bg-[#0F2138] text-white flex items-center justify-center font-bold text-[11px]">
                  #{idx + 1}
                </span>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-[#0F2138] text-sm">{candidate.name}</span>
                    <button
                      type="button"
                      onClick={() => setMandateCandidate(candidate)}
                      className="text-[10px] bg-[#ECFDF5] hover:bg-[#D1FAE5] text-[#1F8F5C] px-2 py-0.5 rounded-full font-mono font-bold flex items-center gap-1 transition-colors cursor-pointer border border-[#A7F3D0]"
                      title="Inspect & Test NPCI UPI Mandate Token"
                    >
                      <ShieldCheck className="w-3 h-3 text-[#10B981]" />
                      <span>Pre-Auth ₹{candidate.amount || 162}</span>
                      <Eye className="w-2.5 h-2.5 opacity-60 ml-0.5" />
                    </button>
                  </div>
                  <span className="text-[11px] text-[#63728A] block">{candidate.email} • Queued {candidate.joinedAt}</span>
                </div>
              </div>

              {/* Priority Controls & Promote Action */}
              <div className="flex items-center gap-2 self-end sm:self-auto">
                <div className="flex items-center border border-[rgba(15,33,56,0.12)] rounded-lg bg-white overflow-hidden">
                  <button
                    onClick={() => handleMoveUp(idx)}
                    disabled={idx === 0}
                    className="p-1 hover:bg-gray-100 disabled:opacity-30 cursor-pointer text-[#0F2138]"
                    title="Move up in priority"
                    aria-label={`Move ${candidate.name} up in priority`}
                  >
                    <ArrowUp className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => handleMoveDown(idx)}
                    disabled={idx === pool.length - 1}
                    className="p-1 hover:bg-gray-100 disabled:opacity-30 cursor-pointer text-[#0F2138] border-l border-[rgba(15,33,56,0.12)]"
                    title="Move down in priority"
                    aria-label={`Move ${candidate.name} down in priority`}
                  >
                    <ArrowDown className="w-3.5 h-3.5" />
                  </button>
                </div>

                <button
                  onClick={() => handlePromoteNow(candidate)}
                  className="flex items-center gap-1 px-3 py-1 rounded-full bg-[#0F2138] hover:bg-[#16324F] text-white text-[11px] font-semibold transition-colors cursor-pointer shadow-2xs"
                  title="Promote into active slot immediately"
                >
                  <Sparkles className="w-3 h-3 text-[#2FBE7B]" />
                  <span>Promote Now</span>
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      <div className="p-3 bg-[#ECFDF5] rounded-xl border border-[#A7F3D0] text-[11px] text-[#065F46] flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Clock className="w-4 h-4 text-[#1F8F5C] flex-shrink-0" />
          <span>
            When a member misses their grace period deadline, candidate <strong>#{1}</strong> is automatically promoted into the active ledger with automated UPI pre-authorization.
          </span>
        </div>
      </div>

      {/* Interactive UPI e-Mandate Verification Modal */}
      <UpiMandateModal
        isOpen={Boolean(mandateCandidate)}
        onClose={() => setMandateCandidate(null)}
        candidate={mandateCandidate}
        vaultName={vault?.name}
        onMandateVerified={(candidateId, mandateUrn) => {
          if (onShowToast) onShowToast(`NPCI e-Mandate ${mandateUrn} verified active!`);
        }}
      />
    </div>
  );
}
