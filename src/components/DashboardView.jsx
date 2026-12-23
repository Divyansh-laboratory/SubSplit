import React from 'react';
import { referenceData } from '../data/mockData';

export default function DashboardView({ onNavigateToLedger, onNavigateToUsage, onOpenCreateModal }) {
  const { summary, vaults } = referenceData;

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* 3 Summary Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 sm:gap-4">
        {/* Active Vaults */}
        <div className="bg-white rounded-xl p-4 sm:p-5 border border-gray-200/70 shadow-[0_1px_3px_rgba(0,0,0,0.02)] transition-all">
          <p className="text-xs text-gray-500 font-medium mb-1 tracking-tight">Active vaults</p>
          <div className="flex items-baseline justify-between">
            <span className="text-2xl sm:text-3xl font-extrabold text-[#0D1E36] tracking-tight">
              {summary.activeVaults}
            </span>
            <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-100">
              100% On-Track
            </span>
          </div>
        </div>

        {/* Collected This Cycle */}
        <div className="bg-white rounded-xl p-4 sm:p-5 border border-gray-200/70 shadow-[0_1px_3px_rgba(0,0,0,0.02)] transition-all">
          <p className="text-xs text-gray-500 font-medium mb-1 tracking-tight">Collected this cycle</p>
          <div className="flex items-baseline justify-between">
            <span className="text-2xl sm:text-3xl font-extrabold text-[#10B981] tracking-tight">
              ₹{summary.collectedThisCycle.toLocaleString()}
            </span>
            <span className="text-[11px] font-medium text-gray-400">
              Secured in Escrow
            </span>
          </div>
        </div>

        {/* Pending */}
        <div className="bg-white rounded-xl p-4 sm:p-5 border border-gray-200/70 shadow-[0_1px_3px_rgba(0,0,0,0.02)] transition-all">
          <p className="text-xs text-gray-500 font-medium mb-1 tracking-tight">Pending</p>
          <div className="flex items-baseline justify-between">
            <span className="text-2xl sm:text-3xl font-extrabold text-[#F59E0B] tracking-tight">
              ₹{summary.pending}
            </span>
            <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-semibold bg-amber-50 text-amber-700 border border-amber-100">
              Standby Protected
            </span>
          </div>
        </div>
      </div>

      {/* 3 Subscription Vault Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 sm:gap-4">
        {/* Netflix Premium */}
        <div 
          onClick={onNavigateToLedger}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => e.key === 'Enter' && onNavigateToLedger && onNavigateToLedger()}
          className="bg-white rounded-xl p-4 sm:p-5 border border-gray-200/70 shadow-[0_1px_3px_rgba(0,0,0,0.02)] hover:border-gray-300 hover:shadow-md transition-all cursor-pointer group flex flex-col justify-between"
        >
          <div>
            <div className="flex items-start justify-between mb-3.5">
              <div className="pr-2">
                <h3 className="text-sm sm:text-base font-bold text-[#0D1E36] group-hover:text-emerald-700 transition-colors">
                  Netflix Premium
                </h3>
                <span className="text-[11px] text-gray-400 block mt-0.5">Recurring Escrow</span>
              </div>
              <span className="text-sm sm:text-base font-extrabold text-[#0D1E36]">
                ₹649
              </span>
            </div>

            {/* Avatar Stack */}
            <div className="flex items-center -space-x-1.5 mb-3.5">
              <span className="w-6 h-6 rounded-full bg-[#10B981] text-white flex items-center justify-center text-[10px] font-bold ring-2 ring-white shadow-2xs">
                A
              </span>
              <span className="w-6 h-6 rounded-full bg-[#F59E0B] text-white flex items-center justify-center text-[10px] font-bold ring-2 ring-white shadow-2xs">
                R
              </span>
              <span className="w-6 h-6 rounded-full bg-[#6366F1] text-white flex items-center justify-center text-[10px] font-bold ring-2 ring-white shadow-2xs">
                S
              </span>
              <span className="w-6 h-6 rounded-full bg-[#F87171] text-white flex items-center justify-center text-[10px] font-bold ring-2 ring-white shadow-2xs">
                +2
              </span>
            </div>

            {/* Progress Bar */}
            <div className="w-full bg-gray-100 rounded-full h-1.5 overflow-hidden mb-2">
              <div 
                className="bg-[#10B981] h-full rounded-full transition-all duration-500" 
                style={{ width: '75%' }} 
              />
            </div>
          </div>

          <div className="flex items-center justify-between text-xs text-gray-500 pt-1 border-t border-gray-50">
            <span className="font-medium text-gray-600">3/4 paid</span>
            <span className="text-gray-400">4 days left</span>
          </div>
        </div>

        {/* Spotify Family */}
        <div 
          onClick={onNavigateToLedger}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => e.key === 'Enter' && onNavigateToLedger && onNavigateToLedger()}
          className="bg-white rounded-xl p-4 sm:p-5 border border-gray-200/70 shadow-[0_1px_3px_rgba(0,0,0,0.02)] hover:border-gray-300 hover:shadow-md transition-all cursor-pointer group flex flex-col justify-between"
        >
          <div>
            <div className="flex items-start justify-between mb-3.5">
              <div className="pr-2">
                <h3 className="text-sm sm:text-base font-bold text-[#0D1E36] group-hover:text-emerald-700 transition-colors">
                  Spotify Family
                </h3>
                <span className="text-[11px] text-gray-400 block mt-0.5">Recurring Escrow</span>
              </div>
              <span className="text-sm sm:text-base font-extrabold text-[#0D1E36]">
                ₹179
              </span>
            </div>

            {/* Avatar Stack */}
            <div className="flex items-center -space-x-1.5 mb-3.5">
              <span className="w-6 h-6 rounded-full bg-[#EC4899] text-white flex items-center justify-center text-[10px] font-bold ring-2 ring-white shadow-2xs">
                P
              </span>
              <span className="w-6 h-6 rounded-full bg-[#F59E0B] text-white flex items-center justify-center text-[10px] font-bold ring-2 ring-white shadow-2xs">
                M
              </span>
              <span className="w-6 h-6 rounded-full bg-[#14B8A6] text-white flex items-center justify-center text-[10px] font-bold ring-2 ring-white shadow-2xs">
                +1
              </span>
            </div>

            {/* Progress Bar */}
            <div className="w-full bg-gray-100 rounded-full h-1.5 overflow-hidden mb-2">
              <div 
                className="bg-[#10B981] h-full rounded-full transition-all duration-500" 
                style={{ width: '100%' }} 
              />
            </div>
          </div>

          <div className="flex items-center justify-between text-xs text-gray-500 pt-1 border-t border-gray-50">
            <span className="font-semibold text-emerald-600">3/3 paid</span>
            <span className="text-gray-400">11 days left</span>
          </div>
        </div>

        {/* iCloud+ 2TB */}
        <div 
          onClick={onNavigateToUsage}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => e.key === 'Enter' && onNavigateToUsage && onNavigateToUsage()}
          className="bg-white rounded-xl p-4 sm:p-5 border border-gray-200/70 shadow-[0_1px_3px_rgba(0,0,0,0.02)] hover:border-gray-300 hover:shadow-md transition-all cursor-pointer group flex flex-col justify-between"
        >
          <div>
            <div className="flex items-start justify-between mb-3.5">
              <div className="pr-2">
                <h3 className="text-sm sm:text-base font-bold text-[#0D1E36] group-hover:text-emerald-700 transition-colors">
                  iCloud+ 2TB
                </h3>
                <span className="text-[11px] text-gray-400 block mt-0.5">Usage Split</span>
              </div>
              <span className="text-sm sm:text-base font-extrabold text-[#0D1E36]">
                ₹299
              </span>
            </div>

            {/* Avatar Stack */}
            <div className="flex items-center -space-x-1.5 mb-3.5">
              <span className="w-6 h-6 rounded-full bg-[#14B8A6] text-white flex items-center justify-center text-[10px] font-bold ring-2 ring-white shadow-2xs">
                K
              </span>
              <span className="w-6 h-6 rounded-full bg-[#3B82F6] text-white flex items-center justify-center text-[10px] font-bold ring-2 ring-white shadow-2xs">
                A
              </span>
            </div>

            {/* Progress Bar */}
            <div className="w-full bg-gray-100 rounded-full h-1.5 overflow-hidden mb-2">
              <div 
                className="bg-[#F59E0B] h-full rounded-full transition-all duration-500" 
                style={{ width: '50%' }} 
              />
            </div>
          </div>

          <div className="flex items-center justify-between text-xs text-gray-500 pt-1 border-t border-gray-50">
            <span className="font-medium text-gray-600">1/2 paid</span>
            <span className="text-[#F59E0B] font-semibold flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-[#F59E0B] animate-pulse" />
              Due tomorrow
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
