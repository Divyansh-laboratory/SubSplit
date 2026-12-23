import React from 'react';
import StatusPill from '../ui/StatusPill';
import StreakBadge from './StreakBadge';
import { AlertCircle, Check, Trash2 } from 'lucide-react';
import { useCurrency } from '../../context/CurrencyContext';

export default function LedgerRow({ 
  member, 
  vault, 
  isOwner = true, 
  isAccountOwner = true,
  onDisputeClick, 
  onResolveDispute,
  onPay,
  onNudge,
  onOpenUpi,
  onOpenReceipt,
  onOpenProof,
  onRemoveMember,
  isJustPaid = false 
}) {
  const { formatAmount } = useCurrency();
  const isPartial = member.status === 'Partial';
  const isPending = member.status === 'Pending';
  const isPaid = member.status === 'Paid';
  const amountPaid = member.amountPaid || 0;
  const amountDue = member.share || member.cost || (vault?.totalCost ? Math.round(vault.totalCost / (vault.members?.length || 1)) : 162);
  const partialPercent = amountDue > 0 ? Math.min(100, Math.round((amountPaid / amountDue) * 100)) : 0;

  return (
    <div 
      className="bg-white rounded-xl p-3.5 sm:p-4 space-y-2 transition-all hover:border-[rgba(15,33,56,0.2)]"
      style={{
        border: '1px solid rgba(15, 33, 56, 0.10)'
      }}
    >
      <div className="flex items-center justify-between gap-3">
        {/* Member Avatar with StreakBadge & Details */}
        <div className="flex items-center gap-3.5 min-w-0">
          <div className="relative flex-shrink-0">
            <div
              className="w-8 h-8 rounded-full text-white flex items-center justify-center font-bold text-xs shadow-xs"
              style={{ backgroundColor: member.bg || '#2FBE7B' }}
            >
              {member.initial || member.name?.charAt(0)}
            </div>
            {/* Payment streak badge (derived from 0 missed payments history) */}
            <StreakBadge hasStreak={member.hasStreak} count={member.streakCount || 8} />
          </div>

          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="font-heading text-sm font-bold text-[#0F2138] truncate">
                {member.name}
              </span>

              {/* Just Paid Confirmation Micro-Interaction */}
              {isJustPaid && (
                <span className="inline-flex items-center text-[#1F8F5C] animate-checkmark" title="Payment recorded">
                  <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <polyline points="20 6 9 17 4 12" />
                  </svg>
                </span>
              )}

              {/* Masked Financial Identifier (UPI VPA / Bank UTR) */}
              {member.paymentRef && (
                <button
                  type="button"
                  onClick={() => onOpenProof && onOpenProof(member)}
                  className="font-mono text-[10px] text-[#63728A] hover:text-[#0F2138] bg-[#F5F3EC] hover:bg-[#E8E6DF] px-1.5 py-0.5 rounded border border-[rgba(15,33,56,0.08)] transition-colors cursor-pointer"
                  title="Verify Bank UTR & Reconciliation"
                >
                  {member.paymentRef}
                </button>
              )}
            </div>

            <div className="text-xs text-[#63728A] truncate">
              {member.statusDate}
              {isPartial && ` • ${formatAmount(amountPaid)} of ${formatAmount(amountDue)}`}
            </div>
          </div>
        </div>

        {/* Status Pill & Actions */}
        <div className="flex items-center gap-2 flex-shrink-0">
          {/* Polite Nudge Button for Pending */}
          {isPending && (
            <button
              onClick={() => onNudge && onNudge(member)}
              className="hidden sm:inline-flex items-center gap-1 text-[11px] font-semibold text-[#63728A] hover:text-[#0F2138] bg-white hover:bg-gray-50 border border-[rgba(15,33,56,0.12)] px-2 py-1 rounded-full shadow-2xs transition-colors cursor-pointer"
              title="Send friendly WhatsApp reminder with 1-click UPI link"
            >
              <span>Nudge</span>
            </button>
          )}

          {/* Pay with UPI Modal Button */}
          {(isPending || isPartial) && isAccountOwner && (
            <button
              onClick={() => onOpenUpi && onOpenUpi(member)}
              className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#1F8F5C] hover:text-white bg-[#ECFDF5] hover:bg-[#1F8F5C] border border-[#A7F3D0] px-2.5 py-1 rounded-full transition-all cursor-pointer shadow-2xs"
              title="Open instant UPI QR Code & intent payment modal"
            >
              <span>Pay UPI</span>
            </button>
          )}

          {/* Quick Mark Paid Button */}
          {(isPending || isPartial) && isAccountOwner && (
            <button
              onClick={() => onPay && onPay(member.id)}
              className="text-[11px] font-semibold text-[#4B5970] hover:text-[#0F2138] bg-gray-50 hover:bg-gray-100 border border-gray-200 px-2 py-1 rounded-full transition-all cursor-pointer inline-block"
              title="Directly mark member contribution as received"
            >
              <span className="hidden sm:inline">{isPartial ? 'Settle' : 'Mark Paid'}</span>
              <span className="sm:hidden"><Check className="w-3.5 h-3.5" /></span>
            </button>
          )}

          {/* Bank UTR & Reconciliation Proof Button */}
          <button
            type="button"
            onClick={() => onOpenProof && onOpenProof(member)}
            className="hidden sm:inline-flex items-center text-[11px] font-semibold text-[#63728A] hover:text-[#0F2138] bg-white hover:bg-gray-50 border border-[rgba(15,33,56,0.12)] px-2.5 py-1 rounded-full shadow-2xs transition-colors cursor-pointer"
            title="Reconcile bank UTR and verify transaction proof"
          >
            <span>UTR Proof</span>
          </button>

          {/* Digital Receipt for Paid Members */}
          {isPaid && (
            <button
              onClick={() => onOpenReceipt && onOpenReceipt(member)}
              className="inline-flex items-center text-[11px] font-semibold text-[#4B5970] hover:text-[#0F2138] bg-white hover:bg-gray-50 border border-[rgba(15,33,56,0.12)] px-2.5 py-1 rounded-full shadow-2xs transition-colors cursor-pointer"
              title="View cryptographic micro-escrow receipt"
            >
              <span>Receipt</span>
            </button>
          )}

          {/* Dispute button for paid payments */}
          {isPaid && !member.dispute && (
            <button
              onClick={() => onDisputeClick && onDisputeClick(member)}
              className="text-[11px] text-[#63728A] hover:text-[#FF6B54] transition-colors cursor-pointer px-2 py-0.5 rounded hover:bg-gray-50"
              title="Flag payment as disputed"
            >
              Dispute
            </button>
          )}

          <StatusPill variant={member.status} label={member.status} />

          {/* Remove Member Option for Owner */}
          {isOwner && onRemoveMember && (
            <button
              type="button"
              onClick={() => {
                if (window.confirm(`Remove ${member.name} from this vault? Remaining member shares will rebalance.`)) {
                  onRemoveMember(member.id);
                }
              }}
              className="p-1 rounded text-[#94A3B8] hover:text-[#FF6B54] hover:bg-red-50 transition-colors cursor-pointer"
              title={`Remove ${member.name} from vault`}
              aria-label={`Remove ${member.name}`}
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Partial Payment Progress Bar (if partial status) */}
      {isPartial && (
        <div className="pt-1">
          <div className="w-full bg-[#E5E7EB] rounded-full h-1.5 overflow-hidden">
            <div 
              className="h-full rounded-full transition-all duration-400 ease-out bg-[#F0A93B]"
              style={{ width: `${partialPercent}%` }}
              role="progressbar"
              aria-valuenow={partialPercent}
              aria-label={`Partial payment: ${partialPercent}% funded`}
            />
          </div>
        </div>
      )}

      {/* Disputed Sub-State: Visible to Vault Owner with 1-line reason */}
      {member.dispute && isOwner && (
        <div className="mt-2 bg-[#FFFBEB] rounded-lg p-2.5 border border-[#FDE68A] flex items-center justify-between gap-2 text-xs text-[#B45309]">
          <div className="flex items-center gap-1.5 min-w-0">
            <AlertCircle className="w-3.5 h-3.5 flex-shrink-0 text-[#F0A93B]" />
            <span className="truncate">
              <strong>Disputed:</strong> "{member.dispute.reason}"
            </span>
          </div>

          <button
            onClick={() => onResolveDispute && onResolveDispute(member.id)}
            className="flex-shrink-0 text-[11px] font-bold text-[#0F2138] bg-white hover:bg-gray-50 px-2.5 py-1 rounded-md border border-[rgba(15,33,56,0.15)] shadow-2xs transition-colors cursor-pointer"
          >
            Resolve
          </button>
        </div>
      )}
    </div>
  );
}
