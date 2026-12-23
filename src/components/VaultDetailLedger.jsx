import React, { useState } from 'react';
import { 
  ArrowLeft, 
  Send, 
  Check, 
  ShieldCheck, 
  Clock, 
  Users 
} from 'lucide-react';
import confetti from 'canvas-confetti';

export default function VaultDetailLedger({ 
  vaults, 
  setVaults, 
  activeVaultId = 'netflix', 
  onBackToDashboard, 
  onShowToast 
}) {
  const [selectedId, setSelectedId] = useState(activeVaultId);
  const [nudgedMembers, setNudgedMembers] = useState({});

  const currentVault = vaults.find(v => v.id === selectedId) || vaults[0];

  const handleNudge = (member) => {
    setNudgedMembers(prev => ({ ...prev, [member.id]: true }));
    if (onShowToast) {
      onShowToast(`Smart reminder with 1-click UPI deep-link sent to ${member.name} via WhatsApp.`);
    }
  };

  const handleSimulatePayment = (memberId) => {
    try {
      confetti({ particleCount: 40, spread: 50, origin: { y: 0.6 } });
    } catch (e) {}

    setVaults(prev => prev.map(vault => {
      if (vault.id !== currentVault.id) return vault;
      const updatedMembers = vault.members.map(m => {
        if (m.id !== memberId) return m;
        return {
          ...m,
          status: 'Paid',
          statusDate: 'Paid just now',
          bg: '#10B981',
          amountPaid: m.share || 162
        };
      });
      const paidCount = updatedMembers.filter(m => m.status === 'Paid').length;
      return {
        ...vault,
        members: updatedMembers,
        paidFraction: `${paidCount}/${updatedMembers.length}`,
        progressPercent: Math.round((paidCount / updatedMembers.length) * 100)
      };
    }));

    if (onShowToast) {
      onShowToast(`Payment verified! Funds locked into micro-escrow vault.`);
    }
  };

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Top Header & Vault Selector Pills (Zero native select tags!) */}
      <div className="flex flex-col gap-4 pb-4 border-b border-[#E4E4DC]">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <button
              onClick={onBackToDashboard}
              className="flex items-center gap-1.5 text-xs font-semibold text-gray-600 hover:text-[#0D1E36] bg-white px-3.5 py-1.5 rounded-full border border-gray-200 shadow-2xs transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to Dashboard</span>
            </button>
          </div>

          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 bg-emerald-50 text-emerald-800 text-xs font-semibold px-3 py-1 rounded-full border border-emerald-200">
              <ShieldCheck className="w-3.5 h-3.5 text-[#10B981]" />
              Escrow Protected
            </span>
          </div>
        </div>

        {/* Clean Horizontal Vault Switcher Pills */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
          {vaults.map((v) => {
            const isSelected = v.id === currentVault.id;
            return (
              <button
                key={v.id}
                onClick={() => setSelectedId(v.id)}
                className={`flex items-center gap-2 px-4 py-2 rounded-full text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
                  isSelected
                    ? 'bg-[#0D1E36] text-white shadow-xs'
                    : 'bg-white text-gray-600 hover:text-[#0D1E36] border border-gray-200 hover:bg-gray-50'
                }`}
              >
                <span 
                  className="w-2 h-2 rounded-full flex-shrink-0" 
                  style={{ backgroundColor: isSelected ? '#10B981' : '#CBD5E1' }} 
                />
                <span>{v.name}</span>
                <span className={`text-[11px] font-mono ${isSelected ? 'text-emerald-400 font-extrabold' : 'text-gray-400'}`}>
                  ₹{v.totalCost}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Ledger Card - Directly Matching the Reference Design */}
      <div className="bg-white rounded-2xl p-6 sm:p-8 border border-gray-200/80 shadow-[0_2px_4px_rgba(0,0,0,0.02)] space-y-6">
        {/* Vault Header inside Ledger */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-gray-100 gap-3">
          <div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0D1E36] tracking-tight">
              {currentVault.name}
            </h2>
            <p className="text-xs sm:text-sm text-gray-500 font-medium mt-0.5">
              ₹{currentVault.totalCost} / {currentVault.period} • {currentVault.members.length} members
            </p>
          </div>

          <div>
            <span className="inline-flex items-center bg-[#0D1E36] text-white text-xs font-semibold px-4 py-2 rounded-full shadow-xs">
              Renews in {currentVault.daysLeft} days
            </span>
          </div>
        </div>

        {/* Member Ledger Rows - Styled directly from Reference Design */}
        <div className="space-y-3">
          {currentVault.members.map((member) => {
            const isPaid = member.status === 'Paid';
            const isPending = member.status === 'Pending';
            const isDefaulted = member.status === 'Defaulted';
            const isNudged = nudgedMembers[member.id];

            return (
              <div
                key={member.id}
                className="bg-[#FBFBFA] rounded-xl border border-gray-200/80 p-3.5 sm:p-4 flex items-center justify-between shadow-[0_1px_2px_rgba(0,0,0,0.02)] hover:border-gray-300 transition-all"
              >
                {/* Member Identity & Status Date */}
                <div className="flex items-center gap-3.5">
                  <div 
                    className="w-9 h-9 rounded-full text-white flex items-center justify-center font-bold text-xs shadow-2xs flex-shrink-0"
                    style={{ backgroundColor: member.bg || '#10B981' }}
                  >
                    {member.initial || member.name.charAt(0)}
                  </div>
                  <div>
                    <div className="text-sm font-bold text-[#0D1E36]">
                      {member.name}
                    </div>
                    <div className="text-xs text-gray-400">
                      {member.statusDate}
                    </div>
                  </div>
                </div>

                {/* Status Pill & Action Buttons */}
                <div className="flex items-center gap-2.5">
                  {/* Polite Nudge Button */}
                  {isPending && !isNudged && (
                    <button
                      onClick={() => handleNudge(member)}
                      className="hidden sm:inline-flex items-center gap-1.5 text-xs font-semibold text-gray-600 hover:text-[#0D1E36] bg-white hover:bg-gray-50 px-3 py-1.5 rounded-full border border-gray-200 shadow-2xs transition-colors cursor-pointer"
                      title="Send WhatsApp reminder with 1-click UPI deep link"
                    >
                      <Send className="w-3 h-3 text-[#10B981]" />
                      <span>Nudge</span>
                    </button>
                  )}

                  {isPending && isNudged && (
                    <span className="hidden sm:inline-block text-xs font-medium text-emerald-600">
                      ✓ Nudge Sent
                    </span>
                  )}

                  {/* Status Badges Matching Reference */}
                  {isPaid && (
                    <span className="inline-flex items-center px-3.5 py-1.5 rounded-full text-xs font-semibold bg-[#ECFDF5] text-[#059669] border border-[#A7F3D0]">
                      Paid
                    </span>
                  )}

                  {isPending && (
                    <button
                      onClick={() => handleSimulatePayment(member.id)}
                      title="Click to simulate member UPI payment"
                      className="inline-flex items-center px-3.5 py-1.5 rounded-full text-xs font-semibold bg-[#FFFBEB] text-[#D97706] border border-[#FDE68A] hover:bg-amber-100 transition-colors cursor-pointer"
                    >
                      Pending
                    </button>
                  )}

                  {isDefaulted && (
                    <span className="inline-flex items-center px-3.5 py-1.5 rounded-full text-xs font-semibold bg-[#FEF2F2] text-[#DC2626] border border-[#FECACA]">
                      Defaulted
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Auto-replace Standby Banner - Verbatim & Styled from Reference Design */}
        {currentVault.autoReplaceNotice && (
          <div className="bg-[#F1F3ED] rounded-xl p-4 text-xs sm:text-sm text-gray-800 flex items-start sm:items-center justify-between gap-3 border border-gray-200/70 transition-all">
            <div className="flex items-center gap-2.5">
              <span className="w-2.5 h-2.5 rounded-full bg-[#10B981] flex-shrink-0" />
              <p className="leading-relaxed">
                Kabir's spot was auto-replaced. <strong className="text-[#059669] font-bold">Divya</strong> joined from the standby list — no action needed.
              </p>
            </div>

            <span className="hidden md:inline-block text-[11px] font-semibold text-emerald-800 bg-emerald-100/70 px-2.5 py-1 rounded-full border border-emerald-200">
              Escrow Intact
            </span>
          </div>
        )}
      </div>

      {/* Standby Pool Queue Section */}
      <div className="bg-white rounded-2xl p-6 border border-gray-200/80 shadow-[0_2px_4px_rgba(0,0,0,0.02)] space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-base font-bold text-[#0D1E36]">
              Standby Protection Queue
            </h3>
            <p className="text-xs text-gray-500 mt-0.5">
              Pre-authorized members on waitlist. If anyone defaults or leaves, the next member is auto-slotted without host intervention.
            </p>
          </div>

          <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-3 py-1 rounded-full border border-emerald-200">
            {currentVault.standbyPool ? currentVault.standbyPool.length : 0} In Queue
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
          {currentVault.standbyPool && currentVault.standbyPool.map((sb, i) => (
            <div 
              key={sb.id || i}
              className="bg-[#FBFBFA] rounded-xl p-3 border border-gray-200/70 flex items-center justify-between"
            >
              <div>
                <div className="text-xs font-bold text-[#0D1E36]">{sb.name}</div>
                <div className="text-[11px] text-gray-400">{sb.email}</div>
              </div>
              <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${
                sb.status.includes('Promoted') 
                  ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' 
                  : 'bg-gray-100 text-gray-600'
              }`}>
                {sb.status}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
