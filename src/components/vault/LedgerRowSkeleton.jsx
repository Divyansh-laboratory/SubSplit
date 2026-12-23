import React from 'react';

export default function LedgerRowSkeleton() {
  return (
    <div 
      className="bg-white rounded-xl p-3.5 sm:p-4 flex items-center justify-between"
      style={{ border: '1px solid rgba(15, 33, 56, 0.10)' }}
    >
      <div className="flex items-center gap-3.5">
        <div className="w-8 h-8 rounded-full skeleton-shimmer flex-shrink-0" />
        <div className="space-y-1.5">
          <div className="h-4 w-24 rounded-sm skeleton-shimmer" />
          <div className="h-3 w-16 rounded-sm skeleton-shimmer" />
        </div>
      </div>

      <div className="h-6 w-16 rounded-full skeleton-shimmer" />
    </div>
  );
}
