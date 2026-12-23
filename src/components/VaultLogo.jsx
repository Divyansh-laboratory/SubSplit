import React from 'react';

export default function VaultLogo({ className = "h-7 w-7", showText = true, textClassName = "text-base font-bold" }) {
  return (
    <div className="flex items-center gap-2.5 select-none">
      {/* Dark navy circle with diagonal mint slash matching mockup */}
      <div className={`relative flex items-center justify-center rounded-full bg-[#0F2138] text-white flex-shrink-0 ${className}`}>
        <svg viewBox="0 0 24 24" fill="none" className="w-3/5 h-3/5" aria-hidden="true">
          <path
            d="M7 17L17 7"
            stroke="#2FBE7B"
            strokeWidth="3.2"
            strokeLinecap="round"
          />
        </svg>
      </div>

      {showText && (
        <span className={`text-[#0F2138] font-extrabold tracking-tight ${textClassName}`}>
          SubSplit
        </span>
      )}
    </div>
  );
}
