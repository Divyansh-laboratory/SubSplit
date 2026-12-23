import React from 'react';
import { CheckCircle2, UserCheck, X } from 'lucide-react';

export default function Toast({ message, onClose }) {
  if (!message) return null;

  return (
    <div className="fixed bottom-6 right-6 z-50 max-w-sm bg-[#0F2138] text-white p-3.5 rounded-2xl shadow-2xl border border-[rgba(255,255,255,0.12)] flex items-center justify-between gap-3 animate-fadeIn">
      <div className="flex items-center gap-2.5">
        <div className="w-7 h-7 rounded-lg bg-[#2FBE7B] text-[#0F2138] flex items-center justify-center flex-shrink-0 font-bold">
          <UserCheck className="w-4 h-4" />
        </div>
        <div>
          <div className="text-[11px] font-heading font-bold text-white tracking-wide uppercase">Automated State Machine</div>
          <p className="text-xs text-[#E2E8F0] font-medium leading-snug">{message}</p>
        </div>
      </div>
      <button 
        onClick={onClose} 
        className="text-[#94A3B8] hover:text-white p-1 rounded-md transition-colors cursor-pointer"
        aria-label="Dismiss message"
      >
        <X className="w-4 h-4" />
      </button>
    </div>
  );
}
