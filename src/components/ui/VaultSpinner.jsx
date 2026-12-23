import React from 'react';

export default function VaultSpinner({ className = "h-8 w-8", strokeColor = "#2FBE7B" }) {
  return (
    <div 
      className={`inline-flex items-center justify-center ${className}`}
      role="status"
      aria-label="Loading"
    >
      <div className="relative w-full h-full flex items-center justify-center rounded-full bg-[#0F2138] text-white shadow-xs animate-vault-spin">
        <svg viewBox="0 0 24 24" fill="none" className="w-3/5 h-3/5">
          <path
            d="M7 17L17 7"
            stroke={strokeColor}
            strokeWidth="3.2"
            strokeLinecap="round"
          />
        </svg>
      </div>
      <span className="sr-only">Loading...</span>
    </div>
  );
}
