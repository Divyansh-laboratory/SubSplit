import React from 'react';
import VaultLogo from '../VaultLogo';

export default function EmptyState({ onAction }) {
  return (
    <div className="flex flex-col items-center justify-center py-20 px-4 text-center max-w-md mx-auto animate-fadeIn">
      {/* SubSplit Mark Icon */}
      <div className="mb-5">
        <VaultLogo className="h-12 w-12" showText={false} />
      </div>

      {/* Heading */}
      <h3 className="font-heading text-xl sm:text-2xl font-bold text-[#0F2138] tracking-tight mb-2">
        No vaults yet
      </h3>

      {/* Body Copy - Exact from reference design */}
      <p className="text-sm text-[#63728A] leading-relaxed mb-6">
        Create your first vault to start splitting a subscription with your group — takes under two minutes.
      </p>

      {/* Single CTA Button */}
      <button
        onClick={onAction}
        className="px-6 py-2.5 rounded-full bg-[#0F2138] hover:bg-[#16324F] text-white text-sm font-semibold shadow-xs transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F2138] focus-visible:ring-offset-2"
      >
        Create a vault
      </button>
    </div>
  );
}
