import React, { useState } from 'react';
import { 
  Plus, 
  ArrowRight, 
  Sliders, 
  ShieldCheck, 
  Clock, 
  Users, 
  ChevronRight,
  TrendingUp,
  AlertCircle,
  CheckCircle2,
  RefreshCw
} from 'lucide-react';
import confetti from 'canvas-confetti';

export default function VaultsDashboard({ 
  vaults, 
  onSelectVaultDetail, 
  onNavigateToUsage, 
  onOpenCreateModal 
}) {
  const [selectedCategory, setSelectedCategory] = useState('All');

  // Compute metrics from live vault state
  const totalCommitment = vaults.reduce((acc, v) => acc + v.totalCost, 0);
  const totalCollected = vaults.reduce((acc, v) => {
    return acc + v.members.reduce((mAcc, m) => mAcc + (m.amountPaid || 0), 0);
  }, 0);
  const pendingAmount = Math.max(0, totalCommitment - totalCollected);
  const totalWaitlisted = vaults.reduce((acc, v) => acc + (v.standbyPool ? v.standbyPool.length : 0), 0);

  const categories = ['All', 'Streaming', 'Cloud Storage', 'Music & Audio', 'AI & Productivity'];

  const filteredVaults = selectedCategory === 'All'
    ? vaults
    : vaults.filter(v => v.category.toLowerCase().includes(selectedCategory.toLowerCase()));

  return (
    <div className="space-y-8 animate-fadeIn">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#E4E4DC] pb-5">
        <div>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-[#0D1E36] tracking-tight">
            Subscription Vaults
          </h1>
          <p className="text-sm sm:text-base text-gray-600 font-medium mt-1">
            The owner's overview — active vaults, collection status, and per-vault payment progress at a glance.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={onNavigateToUsage}
            className="px-3.5 py-2 rounded-full bg-white hover:bg-gray-50 text-gray-700 border border-gray-200 text-xs font-semibold transition flex items-center gap-1.5 shadow-2xs cursor-pointer"
          >
            <Sliders className="w-3.5 h-3.5 text-[#10B981]" />
            <span>Pro-Rata Calculator</span>
          </button>

          <button
            onClick={onOpenCreateModal}
            className="px-4 py-2 rounded-full bg-[#0D1E36] hover:bg-[#132A4B] text-white text-xs font-bold transition flex items-center gap-1.5 shadow-xs cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5 text-[#10B981]" />
            <span>Create Vault</span>
          </button>
        </div>
      </div>

      {/* Top 3 Summary Stat Cards - Styled strictly to match the reference design */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {/* Active Vaults */}
        <div className="bg-white rounded-2xl p-5 border border-gray-200/80 shadow-[0_2px_4px_rgba(0,0,0,0.02)] transition-all">
          <p className="text-xs text-gray-500 font-medium mb-1.5 tracking-tight">Active vaults</p>
          <div className="flex items-baseline justify-between">
            <span className="text-3xl sm:text-4xl font-extrabold text-[#0D1E36] tracking-tight">
              {vaults.length}
            </span>
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
              <ShieldCheck className="w-3.5 h-3.5 text-[#10B981]" />
              100% On-Track
            </span>
          </div>
          <p className="text-[11px] text-gray-400 mt-2 font-medium">
            5 shared services with auto-escrow
          </p>
        </div>

        {/* Collected This Cycle */}
        <div className="bg-white rounded-2xl p-5 border border-gray-200/80 shadow-[0_2px_4px_rgba(0,0,0,0.02)] transition-all">
          <p className="text-xs text-gray-500 font-medium mb-1.5 tracking-tight">Collected this cycle</p>
          <div className="flex items-baseline justify-between">
            <span className="text-3xl sm:text-4xl font-extrabold text-[#10B981] tracking-tight">
              ₹{totalCollected.toLocaleString()}
            </span>
            <span className="text-xs font-medium text-gray-400">
              Secured in Escrow
            </span>
          </div>
          <p className="text-[11px] text-gray-400 mt-2 font-medium">
            Locked in micro-escrow reserve
          </p>
        </div>

        {/* Pending */}
        <div className="bg-white rounded-2xl p-5 border border-gray-200/80 shadow-[0_2px_4px_rgba(0,0,0,0.02)] transition-all">
          <p className="text-xs text-gray-500 font-medium mb-1.5 tracking-tight">Pending</p>
          <div className="flex items-baseline justify-between">
            <span className="text-3xl sm:text-4xl font-extrabold text-[#F59E0B] tracking-tight">
              ₹{pendingAmount.toLocaleString()}
            </span>
            <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold bg-amber-50 text-amber-700 border border-amber-200">
              Standby Protected
            </span>
          </div>
          <p className="text-[11px] text-gray-400 mt-2 font-medium">
            {totalWaitlisted} standby members ready to take over
          </p>
        </div>
      </div>

      {/* Category Filter Pills */}
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3 py-1.5 rounded-full text-xs font-semibold transition cursor-pointer whitespace-nowrap ${
                selectedCategory === cat
                  ? 'bg-[#0D1E36] text-white shadow-xs'
                  : 'bg-white text-gray-600 hover:text-[#0D1E36] border border-gray-200/70 hover:bg-gray-50'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <span className="text-xs font-medium text-gray-400 hidden sm:inline">
          Showing {filteredVaults.length} vaults
        </span>
      </div>

      {/* Subscription Vaults Cards Grid - Matching Reference Mockups */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
        {filteredVaults.map((vault) => {
          const isWarning = vault.isWarning || vault.daysLeft <= 1;
          const isUsageBased = vault.splitModel === 'usage-based';

          return (
            <div 
              key={vault.id}
              onClick={() => {
                if (isUsageBased) {
                  onNavigateToUsage();
                } else {
                  onSelectVaultDetail(vault.id);
                }
              }}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  if (isUsageBased) onNavigateToUsage();
                  else onSelectVaultDetail(vault.id);
                }
              }}
              className="bg-white rounded-2xl p-5 border border-gray-200/80 shadow-[0_2px_4px_rgba(0,0,0,0.02)] hover:border-gray-300 hover:shadow-md transition-all cursor-pointer group flex flex-col justify-between"
            >
              <div>
                {/* Card Header */}
                <div className="flex items-start justify-between mb-3.5">
                  <div className="pr-2">
                    <div className="flex items-center gap-2">
                      <h3 className="text-base font-bold text-[#0D1E36] group-hover:text-emerald-700 transition-colors">
                        {vault.name}
                      </h3>
                      {isUsageBased && (
                        <span className="text-[10px] font-bold uppercase tracking-wider bg-emerald-50 text-emerald-700 px-2 py-0.5 rounded-full border border-emerald-100">
                          Usage Split
                        </span>
                      )}
                    </div>
                    <span className="text-[11px] text-gray-400 block mt-0.5">
                      {vault.category} • {vault.period}ly
                    </span>
                  </div>

                  <span className="text-base font-extrabold text-[#0D1E36]">
                    ₹{vault.totalCost}
                  </span>
                </div>

                {/* Member Avatar Stack */}
                <div className="flex items-center -space-x-1.5 mb-3.5">
                  {vault.members.slice(0, 4).map((member, i) => (
                    <span 
                      key={member.id || i}
                      className="w-7 h-7 rounded-full text-white flex items-center justify-center text-[10px] font-bold ring-2 ring-white shadow-2xs"
                      style={{ backgroundColor: member.bg || member.barColor || '#10B981' }}
                      title={`${member.name} (${member.status || 'Active'})`}
                    >
                      {member.initial || member.name.charAt(0)}
                    </span>
                  ))}
                  {vault.members.length > 4 && (
                    <span className="w-7 h-7 rounded-full bg-gray-100 text-gray-700 flex items-center justify-center text-[10px] font-bold ring-2 ring-white shadow-2xs">
                      +{vault.members.length - 4}
                    </span>
                  )}
                </div>

                {/* Progress Bar */}
                <div className="w-full bg-gray-100 rounded-full h-1.5 overflow-hidden mb-2">
                  <div 
                    className="h-full rounded-full transition-all duration-500" 
                    style={{ 
                      width: `${vault.progressPercent}%`,
                      backgroundColor: vault.progressColor || '#10B981'
                    }} 
                  />
                </div>
              </div>

              {/* Card Footer */}
              <div className="flex items-center justify-between text-xs text-gray-500 pt-2 border-t border-gray-50">
                <span className="font-semibold text-gray-700">
                  {vault.paidFraction} paid
                </span>

                {isWarning ? (
                  <span className="text-[#F59E0B] font-semibold flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#F59E0B] animate-pulse" />
                    {vault.daysLeftText}
                  </span>
                ) : (
                  <span className="text-gray-400">
                    {vault.daysLeftText}
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Escrow Protection & Standby Automation Banner */}
      <div className="bg-[#0D1E36] rounded-2xl p-5 sm:p-6 text-white shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-[#10B981] animate-pulse" />
            <h4 className="text-sm font-bold tracking-tight">
              Micro-Escrow Autonomous Guarantee
            </h4>
          </div>
          <p className="text-xs sm:text-sm text-gray-300 max-w-2xl leading-relaxed">
            When Kabir missed the payment deadline on Netflix Premium, SubSplit auto-slotted Divya from the standby pool. All ₹649 was disbursed to the merchant on time with zero out-of-pocket loss.
          </p>
        </div>

        <button
          onClick={() => onSelectVaultDetail('netflix')}
          className="self-start md:self-auto px-4 py-2 rounded-full bg-white hover:bg-gray-100 text-[#0D1E36] text-xs font-bold transition flex items-center gap-1.5 shadow-xs cursor-pointer whitespace-nowrap"
        >
          <span>Inspect Netflix Ledger</span>
          <ChevronRight className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}
