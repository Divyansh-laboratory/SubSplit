import React, { useState } from 'react';
import { referenceData } from '../data/mockData';

export default function VaultLedgerView({ onShowToast }) {
  const vault = referenceData.vaults[0]; // Netflix Premium
  const [members, setMembers] = useState(vault.members);
  const [isAutoReplaced, setIsAutoReplaced] = useState(true);
  const [nudgeSent, setNudgeSent] = useState(false);

  const handleNudge = (name) => {
    setNudgeSent(true);
    if (onShowToast) {
      onShowToast(`Smart reminder sent to ${name} with 1-click UPI payment deep-link.`);
    }
  };

  const handleSimulatePayment = (memberId) => {
    setMembers(prev => prev.map(m => {
      if (m.id === memberId) {
        return {
          ...m,
          status: 'Paid',
          statusDate: 'Paid just now',
          bg: '#10B981'
        };
      }
      return m;
    }));
    if (onShowToast) {
      onShowToast(`Payment received and locked into micro-escrow vault.`);
    }
  };

  return (
    <div className="space-y-4 animate-fadeIn">
      {/* Vault Header inside Frame */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-3 border-b border-gray-100 gap-2">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold text-[#0D1E36] tracking-tight">
            {vault.name}
          </h2>
          <p className="text-xs sm:text-sm text-gray-500 font-medium mt-0.5">
            ₹{vault.cost} / {vault.period} • {members.length} members
          </p>
        </div>

        <div>
          <span className="inline-flex items-center bg-[#0D1E36] text-white text-xs font-semibold px-3.5 py-1.5 rounded-full shadow-2xs">
            Renews in 4 days
          </span>
        </div>
      </div>

      {/* Member Ledger Rows */}
      <div className="space-y-2.5 pt-1">
        {members.map((member) => {
          const isPaid = member.status === 'Paid';
          const isPending = member.status === 'Pending';
          const isDefaulted = member.status === 'Defaulted';

          return (
            <div
              key={member.id}
              className="bg-white rounded-xl border border-gray-200/70 p-3 sm:p-3.5 flex items-center justify-between shadow-[0_1px_2px_rgba(0,0,0,0.02)] hover:border-gray-300 transition-all"
            >
              {/* Member Info */}
              <div className="flex items-center gap-3">
                <div 
                  className="w-8 h-8 rounded-full text-white flex items-center justify-center font-bold text-xs shadow-2xs flex-shrink-0"
                  style={{ backgroundColor: member.bg }}
                >
                  {member.initial}
                </div>
                <div>
                  <div className="text-sm font-bold text-[#0D1E36]">
                    {member.name}
                  </div>
                  <div className="text-[11px] text-gray-400">
                    {member.statusDate}
                  </div>
                </div>
              </div>

              {/* Status Pill & Actions */}
              <div className="flex items-center gap-2">
                {isPending && !nudgeSent && (
                  <button
                    onClick={() => handleNudge(member.name)}
                    className="hidden sm:inline-flex text-[11px] font-semibold text-gray-500 hover:text-[#0D1E36] bg-gray-50 hover:bg-gray-100 px-2.5 py-1 rounded-md border border-gray-200/60 transition-colors cursor-pointer"
                    title="Send automated polite reminder"
                  >
                    Nudge
                  </button>
                )}

                {isPending && nudgeSent && (
                  <span className="hidden sm:inline-block text-[11px] text-emerald-600 font-medium">
                    Nudge sent
                  </span>
                )}

                {isPaid && (
                  <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-[#ECFDF5] text-[#059669] border border-[#A7F3D0]">
                    Paid
                  </span>
                )}

                {isPending && (
                  <span 
                    onClick={() => handleSimulatePayment(member.id)}
                    title="Click to simulate payment settlement"
                    className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-[#FFFBEB] text-[#D97706] border border-[#FDE68A] cursor-pointer hover:bg-amber-100 transition-colors"
                  >
                    Pending
                  </span>
                )}

                {isDefaulted && (
                  <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-[#FEF2F2] text-[#DC2626] border border-[#FECACA]">
                    Defaulted
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Auto-replace Notification Banner */}
      <div className="mt-4 bg-[#F1F3ED] rounded-xl p-3.5 sm:p-4 text-xs sm:text-sm text-gray-700 flex items-start sm:items-center justify-between gap-3 border border-gray-200/60 transition-all">
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-[#10B981] flex-shrink-0" />
          <span>
            {vault.standby.actionTaken.split('Divya')[0]}
            <strong className="text-[#059669] font-bold">Divya</strong>
            {vault.standby.actionTaken.split('Divya')[1]}
          </span>
        </div>
        
        <span className="hidden md:inline-block text-[11px] font-semibold text-gray-400 bg-white/70 px-2 py-0.5 rounded border border-gray-200/40">
          Standby Engine Active
        </span>
      </div>
    </div>
  );
}
