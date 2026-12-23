import { UserPlus, Users } from 'lucide-react';

export default function EmptyLedgerState({ onInvite }) {
  return (
    <div className="py-12 px-4 sm:px-8 text-center flex flex-col items-center justify-center space-y-4 rounded-xl border border-dashed border-[rgba(15,33,56,0.15)] bg-[#F5F3EC]/50 animate-fadeIn">
      {/* Icon */}
      <div className="w-12 h-12 rounded-full bg-white border border-[rgba(15,33,56,0.10)] flex items-center justify-center shadow-xs">
        <Users className="w-5 h-5 text-[#63728A]" />
      </div>

      <div className="max-w-md space-y-1.5">
        <h4 className="font-heading text-lg font-bold text-[#0F2138]">
          No members in this ledger yet
        </h4>
        <p className="text-xs text-[#63728A] leading-relaxed">
          Invite people to join this vault. They can sign in or create an account to join, and their contribution will remain pending until a verified payment is recorded.
        </p>
      </div>

      {/* Action Buttons */}
      <div className="flex flex-wrap items-center justify-center gap-2.5 pt-2">
        <button
          onClick={onInvite}
          className="px-4 py-2 rounded-full bg-[#0F2138] hover:bg-[#16324F] text-white text-xs font-semibold shadow-xs transition-colors cursor-pointer flex items-center gap-1.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F2138]"
        >
          <UserPlus className="w-3.5 h-3.5 text-[#2FBE7B]" />
          <span>Invite a member</span>
        </button>
      </div>

      {/* Info helper */}
      <span className="text-[11px] text-[#63728A] font-mono">
        Joining does not collect payment.
      </span>
    </div>
  );
}
