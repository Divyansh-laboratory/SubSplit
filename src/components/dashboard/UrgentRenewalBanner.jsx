import React, { useState } from 'react';
import { AlertTriangle, Clock, MessageSquare, ArrowRight, CheckCircle2, X, Sparkles, ShieldAlert } from 'lucide-react';
import { useCurrency } from '../../context/CurrencyContext';
import confetti from '../../utils/confetti';

export default function UrgentRenewalBanner({ 
  vaults = [], 
  onSelectVault, 
  onPromoteStandby, 
  onShowToast 
}) {
  const { formatAmount } = useCurrency();
  const [isDismissed, setIsDismissed] = useState(false);
  const [isReplacing, setIsReplacing] = useState(false);

  if (isDismissed) return null;

  // Find any vault with daysLeft <= 1 that has unpaid or partial members
  const urgentVault = vaults.find(v => {
    const isUrgent = v.daysLeft !== undefined && v.daysLeft <= 1;
    const hasUnpaid = v.members?.some(m => m.status === 'Pending' || m.status === 'Partial');
    return isUrgent && hasUnpaid;
  });

  if (!urgentVault) return null;

  const delinquentMembers = urgentVault.members?.filter(m => m.status === 'Pending' || m.status === 'Partial') || [];
  const totalMissing = delinquentMembers.reduce((sum, m) => {
    const share = m.share || Math.round(urgentVault.totalCost / (urgentVault.members?.length || 1));
    const paid = m.amountPaid || 0;
    return sum + (share - paid);
  }, 0);

  const standbyCandidate = urgentVault.standbyPool?.[0];

  const handleSendWhatsApp = () => {
    const delinquentNames = delinquentMembers.map(m => m.name).join(', ');
    const text = encodeURIComponent(
      `Hey! Quick reminder that our ${urgentVault.name} group subscription renews ${urgentVault.daysLeft === 0 ? 'today' : 'tomorrow'}. Missing balance: ${formatAmount(totalMissing)} (${delinquentNames}). Please settle via SubSplit UPI!`
    );
    window.open(`https://api.whatsapp.com/send?text=${text}`, '_blank');
    if (onShowToast) onShowToast(`WhatsApp nudge link opened for ${delinquentNames}!`);
  };

  const handleInstantAutoReplace = () => {
    if (!standbyCandidate) {
      if (onSelectVault) onSelectVault(urgentVault.id);
      return;
    }

    setIsReplacing(true);
    setTimeout(() => {
      if (onPromoteStandby) {
        onPromoteStandby(urgentVault.id, standbyCandidate);
      }
      setIsReplacing(false);
      confetti({ particleCount: 70, spread: 80, origin: { y: 0.5 } });
      if (onShowToast) {
        onShowToast(`Auto-replaced seat with ${standbyCandidate.name}! Renewal balance now secured.`);
      }
    }, 600);
  };

  return (
    <div className="relative overflow-hidden rounded-[20px] bg-gradient-to-r from-[#FFFBEB] via-[#FEF3C7] to-[#FFF7ED] border border-[#FDE68A] p-4 sm:p-5 shadow-xs animate-fadeIn">
      {/* Ambient background decoration */}
      <div className="absolute -right-8 -top-8 w-32 h-32 rounded-full bg-[#F59E0B]/10 blur-2xl pointer-events-none" />

      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 relative z-10">
        <div className="flex items-start gap-3.5">
          <div className="w-10 h-10 rounded-2xl bg-[#F59E0B]/20 border border-[#F59E0B]/30 flex items-center justify-center flex-shrink-0 mt-0.5 text-[#B45309]">
            <AlertTriangle className="w-5 h-5 animate-pulse" />
          </div>

          <div className="space-y-1">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="font-heading font-black text-sm text-[#92400E]">
                RENEWAL DEADLINE IMMINENT
              </span>
              <span className="px-2 py-0.5 rounded-full bg-[#B45309] text-white text-[10px] font-bold tracking-wide uppercase">
                {urgentVault.daysLeft === 0 ? 'Due Today' : 'Due Tomorrow'}
              </span>
              <span className="text-xs text-[#78350F] font-semibold">
                • {urgentVault.name}
              </span>
            </div>

            <p className="text-xs text-[#78350F] leading-relaxed">
              <strong>{formatAmount(totalMissing)}</strong> missing across {delinquentMembers.length} member{delinquentMembers.length > 1 ? 's' : ''} ({delinquentMembers.map(m => m.name).join(', ')}). 
              Failure to fund escrow risks subscription lapse.
            </p>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-2.5 flex-wrap self-end md:self-auto">
          {/* WhatsApp Nudge Action */}
          <button
            type="button"
            onClick={handleSendWhatsApp}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white hover:bg-emerald-50 text-[#065F46] border border-[#A7F3D0] text-xs font-bold transition-all shadow-2xs cursor-pointer"
            title="Send formatted reminder to delinquent members"
          >
            <MessageSquare className="w-3.5 h-3.5 text-[#10B981]" />
            <span>Nudge WhatsApp</span>
          </button>

          {/* Instant Auto-Replace from Standby Pool */}
          {standbyCandidate ? (
            <button
              type="button"
              onClick={handleInstantAutoReplace}
              disabled={isReplacing}
              className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-[#0F2138] hover:bg-[#16324F] text-white text-xs font-bold transition-all shadow-2xs cursor-pointer disabled:opacity-50"
              title={`Instantly replace delinquent seat with pre-authorized candidate ${standbyCandidate.name}`}
            >
              <Sparkles className="w-3.5 h-3.5 text-[#2FBE7B]" />
              <span>{isReplacing ? 'Replacing...' : `Auto-Replace (${standbyCandidate.name})`}</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => onSelectVault && onSelectVault(urgentVault.id)}
              className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-[#0F2138] hover:bg-[#16324F] text-white text-xs font-bold transition-all shadow-2xs cursor-pointer"
            >
              <span>View Ledger</span>
              <ArrowRight className="w-3.5 h-3.5 text-[#2FBE7B]" />
            </button>
          )}

          {/* Dismiss button */}
          <button
            type="button"
            onClick={() => setIsDismissed(true)}
            className="p-1 rounded-lg text-[#92400E] hover:bg-[#F59E0B]/20 transition-colors cursor-pointer"
            aria-label="Dismiss banner"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
