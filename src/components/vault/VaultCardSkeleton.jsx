import React from 'react';

export default function VaultCardSkeleton() {
  return (
    <div 
      className="bg-white rounded-[18px] p-5 sm:p-6 flex flex-col justify-between"
      style={{ border: '1px solid rgba(15, 33, 56, 0.10)' }}
    >
      <div>
        {/* Title & Price Skeletons */}
        <div className="flex items-center justify-between mb-4">
          <div className="h-5 w-32 rounded-md skeleton-shimmer" />
          <div className="h-5 w-14 rounded-md skeleton-shimmer" />
        </div>

        {/* Avatar Row Skeleton */}
        <div className="flex items-center -space-x-2 mb-4">
          <div className="w-7 h-7 rounded-full skeleton-shimmer ring-2 ring-white" />
          <div className="w-7 h-7 rounded-full skeleton-shimmer ring-2 ring-white" />
          <div className="w-7 h-7 rounded-full skeleton-shimmer ring-2 ring-white" />
        </div>

        {/* Progress Bar Skeleton */}
        <div className="w-full bg-[#E5E7EB] rounded-full h-1.5 overflow-hidden mb-2">
          <div className="w-2/3 h-full skeleton-shimmer" />
        </div>
      </div>

      {/* Footer Info Skeletons */}
      <div className="flex items-center justify-between pt-2">
        <div className="h-3 w-16 rounded-sm skeleton-shimmer" />
        <div className="h-3 w-12 rounded-sm skeleton-shimmer" />
      </div>
    </div>
  );
}
