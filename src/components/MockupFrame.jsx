import React from 'react';
import VaultLogo from './VaultLogo';

export default function MockupFrame({ children, onSwitchScreen }) {
  return (
    <div className="w-full max-w-5xl mx-auto rounded-[28px] bg-[#0C1D34] p-4 sm:p-6 shadow-2xl transition-all">
      {/* 3 Window Dots */}
      <div className="flex items-center gap-2 mb-3.5 px-1">
        <span className="w-2.5 h-2.5 rounded-full bg-[#334155] inline-block" />
        <span className="w-2.5 h-2.5 rounded-full bg-[#334155] inline-block" />
        <span className="w-2.5 h-2.5 rounded-full bg-[#334155] inline-block" />
      </div>

      {/* Inner White / Cream Canvas */}
      <div className="rounded-2xl bg-[#F7F7F2] p-5 sm:p-8 min-h-[480px] flex flex-col justify-start">
        {/* Inside Window Top Navigation Bar */}
        <div className="flex items-center justify-between pb-6">
          <VaultLogo textClassName="text-base font-extrabold text-[#0D1E36]" />

          {/* User Profile Avatar A */}
          <div className="w-8 h-8 rounded-full bg-[#F87171] text-white flex items-center justify-center font-bold text-xs select-none shadow-2xs">
            A
          </div>
        </div>

        {/* Dynamic Screen Content */}
        <div className="flex-1 w-full">
          {children}
        </div>
      </div>
    </div>
  );
}
