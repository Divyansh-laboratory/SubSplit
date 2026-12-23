import React from 'react';

export default function StreakBadge({ hasStreak = true, count = 12 }) {
  if (!hasStreak) return null;

  return (
    <div 
      className="absolute -bottom-1 -right-1 w-4 h-4 rounded-full bg-[#1F8F5C] text-white flex items-center justify-center ring-2 ring-white text-[9px] font-bold shadow-2xs select-none"
      title={`Perfect payment record: ${count} consecutive payments with 0 defaults`}
      aria-label="Payment streak: 0 missed payments"
    >
      <svg viewBox="0 0 24 24" fill="none" className="w-2.5 h-2.5">
        <path
          d="M13 2L3 14H12L11 22L21 10H12L13 2Z"
          fill="currentColor"
        />
      </svg>
    </div>
  );
}
