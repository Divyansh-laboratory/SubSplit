import React, { useState, useMemo, useEffect, useRef } from 'react';
import { X, Sparkles, TrendingUp, ShieldCheck, ArrowRight, Zap, Check, Calculator } from 'lucide-react';
import { useCurrency } from '../../context/CurrencyContext';
import useFocusTrap from '../../utils/useFocusTrap';
import { useBodyScrollLock } from '../../hooks/useBodyScrollLock';
import ModalPortal from '../ui/ModalPortal';

const PRESET_PLANS = [
  { id: 'netflix', name: 'Netflix Premium', category: 'Streaming', defaultCost: 649, defaultSeats: 4, period: 'month', iconBg: '#E50914', description: '4K Ultra HD • 4 simultaneous screens' },
  { id: 'spotify', name: 'Spotify Family', category: 'Music', defaultCost: 179, defaultSeats: 6, period: 'month', iconBg: '#1DB954', description: '6 individual premium accounts • Ad-free' },
  { id: 'youtube', name: 'YouTube Premium Family', category: 'Streaming', defaultCost: 299, defaultSeats: 5, period: 'month', iconBg: '#FF0000', description: 'YouTube + Music • 5 family members' },
  { id: 'chatgpt', name: 'ChatGPT Team', category: 'Productivity', defaultCost: 2500, defaultSeats: 3, period: 'month', iconBg: '#10A37F', description: 'GPT-4o unlimited • Shared workspaces & GPTs' },
  { id: 'apple', name: 'Apple One Family', category: 'Cloud Storage', defaultCost: 365, defaultSeats: 5, period: 'month', iconBg: '#000000', description: 'Apple Music, TV+, Arcade & 200GB iCloud' },
  { id: 'icloud', name: 'iCloud+ 2TB', category: 'Cloud Storage', defaultCost: 299, defaultSeats: 4, period: 'month', iconBg: '#0070C9', description: '2TB secure storage • Private Relay & Hide Email' },
  { id: 'hotstar', name: 'Disney+ Hotstar Premium', category: 'Streaming', defaultCost: 1499, defaultSeats: 4, period: 'year', iconBg: '#0C111B', description: '4K resolution • 4 concurrent devices • Ad-free' },
  { id: 'copilot', name: 'GitHub Copilot Business', category: 'Developer Tools', defaultCost: 1650, defaultSeats: 2, period: 'month', iconBg: '#24292F', description: 'Enterprise code completion & chat' }
];

export default function PlanOptimizerModal({ isOpen, onClose, onLaunchVault, onShowToast }) {
  const { formatAmount, symbol } = useCurrency();
  const [selectedPlanId, setSelectedPlanId] = useState('netflix');
  const [customName, setCustomName] = useState('');
  const [customCost, setCustomCost] = useState('');
  const [memberCount, setMemberCount] = useState(4);
  const [billingCycle, setBillingCycle] = useState('monthly'); // 'monthly' | 'annual'
  const modalRef = useRef(null);

  useFocusTrap(modalRef, isOpen);
  useBodyScrollLock(isOpen);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    if (isOpen) window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  const activePlan = useMemo(() => {
    if (selectedPlanId === 'custom') {
      return {
        id: 'custom',
        name: customName.trim() || 'Custom Subscription',
        category: 'Productivity',
        defaultCost: parseFloat(customCost) || 1000,
        defaultSeats: memberCount,
        period: billingCycle === 'annual' ? 'year' : 'month',
        iconBg: '#0F2138',
        description: 'Custom subscription split'
      };
    }
    return PRESET_PLANS.find(p => p.id === selectedPlanId) || PRESET_PLANS[0];
  }, [selectedPlanId, customName, customCost, memberCount, billingCycle]);

  const baseCost = selectedPlanId === 'custom' 
    ? (parseFloat(customCost) || 1000) 
    : activePlan.defaultCost;

  // Annual calculation
  const totalAnnualCost = useMemo(() => {
    if (activePlan.period === 'year') {
      return baseCost;
    }
    const monthlyCost = baseCost;
    return billingCycle === 'annual' ? Math.round(monthlyCost * 12 * 0.84) : (monthlyCost * 12);
  }, [baseCost, activePlan.period, billingCycle]);

  const effectiveMonthlyCost = useMemo(() => {
    if (activePlan.period === 'year') {
      return Math.round(totalAnnualCost / 12);
    }
    return billingCycle === 'annual' ? Math.round((baseCost * 12 * 0.84) / 12) : baseCost;
  }, [totalAnnualCost, activePlan.period, billingCycle, baseCost]);

  const perMemberMonthlyShare = Math.round(effectiveMonthlyCost / Math.max(1, memberCount));
  const soloMonthlyCost = baseCost;
  const monthlySavingsPerPerson = Math.max(0, soloMonthlyCost - perMemberMonthlyShare);
  const annualSavingsPerPerson = monthlySavingsPerPerson * 12;
  const annualGroupSavings = annualSavingsPerPerson * memberCount;
  const savingsPercent = soloMonthlyCost > 0 ? Math.round((monthlySavingsPerPerson / soloMonthlyCost) * 100) : 0;

  if (!isOpen) return null;

  const handleLaunch = () => {
    if (onLaunchVault) {
      onLaunchVault({
        name: activePlan.name,
        category: activePlan.category,
        totalCost: effectiveMonthlyCost,
        period: 'month',
        targetSeats: memberCount
      });
    }
    onClose();
    if (onShowToast) {
      onShowToast(`Plan "${activePlan.name}" configured! Opening vault creation...`);
    }
  };

  return (
    <ModalPortal>
      <div 
        className="fixed inset-0 z-[9999] flex items-center justify-center p-3 sm:p-4 subsplit-modal-backdrop animate-fadeIn"
        role="dialog"
        aria-modal="true"
        aria-labelledby="optimizer-modal-title"
        onClick={(e) => {
          if (e.target === e.currentTarget) onClose();
        }}
      >
      <div 
        ref={modalRef}
        className="bg-[#FBF9F5] rounded-[24px] max-w-2xl w-full max-h-[88vh] my-auto flex flex-col shadow-2xl overflow-hidden border border-[rgba(15,33,56,0.15)] animate-scaleUp"
      >
        {/* Header */}
        <div className="bg-[#16324F] text-white p-4 sm:p-5 flex items-center justify-between relative overflow-hidden">
          <div className="relative z-10">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-[#2FBE7B] text-[#0F2138] flex items-center justify-center font-bold">
                <Calculator className="w-4 h-4" />
              </div>
              <h2 id="optimizer-modal-title" className="font-heading text-lg sm:text-xl font-bold">
                Plan Optimizer & Savings Simulator
              </h2>
            </div>
            <p className="text-xs text-[#94A3B8] mt-0.5">
              Simulate true costs, see solo vs. group shares, and calculate annual savings in real-time.
            </p>
          </div>

          <button
            onClick={onClose}
            className="relative z-10 p-2 rounded-full text-white/80 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
            aria-label="Close Plan Optimizer modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Scrollable Body */}
        <div className="p-4 sm:p-5 space-y-4 overflow-y-auto flex-1">
          {/* Preset Plan Pills */}
          <div>
            <label className="text-xs font-bold text-[#0F2138] block mb-2">
              1. Choose a Service or Custom Plan:
            </label>
            <div className="flex flex-wrap gap-2">
              {PRESET_PLANS.map((plan) => {
                const isSelected = selectedPlanId === plan.id;
                return (
                  <button
                    key={plan.id}
                    onClick={() => {
                      setSelectedPlanId(plan.id);
                      setMemberCount(plan.defaultSeats);
                    }}
                    className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer flex items-center gap-1.5 ${
                      isSelected
                        ? 'bg-[#0F2138] text-white shadow-xs'
                        : 'bg-white text-[#4B5970] border border-[rgba(15,33,56,0.12)] hover:border-[#0F2138]'
                    }`}
                  >
                    <span 
                      className="w-2 h-2 rounded-full" 
                      style={{ backgroundColor: plan.iconBg }} 
                    />
                    <span>{plan.name}</span>
                  </button>
                );
              })}
              <button
                onClick={() => setSelectedPlanId('custom')}
                className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                  selectedPlanId === 'custom'
                    ? 'bg-[#0F2138] text-white shadow-xs'
                    : 'bg-white text-[#4B5970] border border-[rgba(15,33,56,0.12)] hover:border-[#0F2138]'
                }`}
              >
                + Custom Plan
              </button>
            </div>
          </div>

          {/* Custom plan inputs if selected */}
          {selectedPlanId === 'custom' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 bg-white p-4 rounded-xl border border-[rgba(15,33,56,0.1)]">
              <div>
                <label className="text-xs font-semibold text-[#4B5970] block mb-1">Service Name</label>
                <input
                  type="text"
                  placeholder="e.g. Figma Organization"
                  value={customName}
                  onChange={(e) => setCustomName(e.target.value)}
                  className="w-full bg-[#F5F3EC] border border-gray-300 rounded-lg px-3 py-2 text-xs text-[#0F2138] focus:outline-none focus:ring-2 focus:ring-[#0F2138]"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-[#4B5970] block mb-1">Total Monthly Cost ({symbol})</label>
                <input
                  type="number"
                  placeholder="e.g. 1500"
                  value={customCost}
                  onChange={(e) => setCustomCost(e.target.value)}
                  className="w-full bg-[#F5F3EC] border border-gray-300 rounded-lg px-3 py-2 text-xs text-[#0F2138] focus:outline-none focus:ring-2 focus:ring-[#0F2138]"
                />
              </div>
            </div>
          )}

          {/* Plan Meta Banner */}
          <div className="bg-white rounded-xl p-3.5 border border-[rgba(15,33,56,0.08)] flex items-center justify-between gap-3 text-xs">
            <div>
              <span className="font-bold text-[#0F2138]">{activePlan.name}</span>
              <p className="text-[#63728A] text-[11px]">{activePlan.description}</p>
            </div>
            <div className="text-right flex-shrink-0">
              <span className="text-[10px] text-[#63728A] uppercase font-bold block">Base Plan Price</span>
              <span className="font-heading font-extrabold text-sm text-[#0F2138]">
                {formatAmount(baseCost)} / {activePlan.period}
              </span>
            </div>
          </div>

          {/* Sliders & Configuration */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
            {/* Number of Members Slider & Quick Selectors */}
            <div className="bg-white rounded-xl p-3.5 sm:p-4 border border-[rgba(15,33,56,0.1)] space-y-2">
              <div className="flex items-center justify-between">
                <label htmlFor="member-slider" className="text-xs font-bold text-[#0F2138]">
                  Group Split Size:
                </label>
                <span className="font-heading font-bold text-sm text-[#2FBE7B] bg-[#ECFDF5] px-2 py-0.5 rounded-full">
                  {memberCount} members
                </span>
              </div>
              <input
                id="member-slider"
                type="range"
                min="2"
                max="8"
                step="1"
                value={memberCount}
                onChange={(e) => setMemberCount(parseInt(e.target.value, 10))}
                className="w-full accent-[#2FBE7B] cursor-pointer"
              />
              <div className="flex items-center justify-between gap-1 pt-0.5">
                {[2, 3, 4, 5, 6, 8].map(n => (
                  <button
                    key={n}
                    type="button"
                    onClick={() => setMemberCount(n)}
                    className={`w-7 h-7 rounded-full text-xs font-bold transition-all cursor-pointer ${
                      memberCount === n
                        ? 'bg-[#0F2138] text-white shadow-2xs'
                        : 'bg-gray-100 text-[#4B5970] hover:bg-gray-200'
                    }`}
                  >
                    {n}
                  </button>
                ))}
              </div>
            </div>

            {/* Billing Cycle Frequency */}
            <div className="bg-white rounded-xl p-3.5 sm:p-4 border border-[rgba(15,33,56,0.1)] space-y-2 flex flex-col justify-between">
              <label className="text-xs font-bold text-[#0F2138]">
                Billing Frequency:
              </label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setBillingCycle('monthly')}
                  className={`py-2 px-3 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                    billingCycle === 'monthly'
                      ? 'bg-[#0F2138] text-white shadow-xs'
                      : 'bg-gray-100 text-[#4B5970] hover:bg-gray-200'
                  }`}
                >
                  Monthly
                </button>
                <button
                  type="button"
                  onClick={() => setBillingCycle('annual')}
                  className={`py-2 px-3 rounded-lg text-xs font-semibold transition-all cursor-pointer relative ${
                    billingCycle === 'annual'
                      ? 'bg-[#0F2138] text-white shadow-xs'
                      : 'bg-gray-100 text-[#4B5970] hover:bg-gray-200'
                  }`}
                >
                  Annual
                  <span className="ml-1 text-[9px] bg-[#2FBE7B] text-white px-1 py-0.2 rounded font-bold">
                    -16%
                  </span>
                </button>
              </div>
              <span className="text-[10px] text-[#63728A]">
                {billingCycle === 'annual' ? 'Includes typical 16% annual billing prepayment discount' : 'Standard month-to-month subscription rate'}
              </span>
            </div>
          </div>

          {/* Savings Calculation Matrix */}
          <div className="bg-gradient-to-br from-[#ECFDF5] to-[#F0FDF4] rounded-2xl p-4 sm:p-5 border border-[#A7F3D0] space-y-3 sm:space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-[#1F8F5C]" />
                <span className="font-heading font-bold text-sm text-[#065F46]">
                  Calculated Savings Breakdown
                </span>
              </div>
              <span className="text-xs font-bold text-[#1F8F5C] bg-white px-2.5 py-0.5 rounded-full border border-[#A7F3D0]">
                {savingsPercent}% Lower Expense
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 sm:gap-3">
              <div className="bg-white rounded-xl p-3 border border-[#A7F3D0] shadow-xs">
                <span className="text-[10px] text-[#63728A] uppercase font-bold block">Solo Plan</span>
                <span className="font-heading font-extrabold text-base text-[#4B5970] line-through">
                  {formatAmount(soloMonthlyCost)}
                </span>
                <span className="text-[10px] text-[#94A3B8] block">if paying alone</span>
              </div>

              <div className="bg-white rounded-xl p-3 border-2 border-[#2FBE7B] shadow-xs">
                <span className="text-[10px] text-[#1F8F5C] uppercase font-bold block">SubSplit Share</span>
                <span className="font-heading font-extrabold text-xl text-[#0F2138]">
                  {formatAmount(perMemberMonthlyShare)}
                </span>
                <span className="text-[10px] text-[#1F8F5C] font-semibold block">per member / mo</span>
              </div>

              <div className="bg-white rounded-xl p-3 border border-[#A7F3D0] shadow-xs">
                <span className="text-[10px] text-[#1F8F5C] uppercase font-bold block">Your Savings / Yr</span>
                <span className="font-heading font-extrabold text-base text-[#1F8F5C]">
                  {formatAmount(annualSavingsPerPerson)}
                </span>
                <span className="text-[10px] text-[#1F8F5C] block">in your pocket</span>
              </div>

              <div className="bg-white rounded-xl p-3 border border-[#A7F3D0] shadow-xs">
                <span className="text-[10px] text-[#065F46] uppercase font-bold block">Group Savings / Yr</span>
                <span className="font-heading font-extrabold text-base text-[#065F46]">
                  {formatAmount(annualGroupSavings)}
                </span>
                <span className="text-[10px] text-[#065F46] block">vs {memberCount} solo plans</span>
              </div>
            </div>

            <p className="text-[11px] text-[#065F46] bg-white px-3 py-1.5 rounded-lg border border-[#A7F3D0]/60 shadow-xs">
              💡 <strong>How it works:</strong> Instead of {memberCount} people paying {formatAmount(soloMonthlyCost)}/mo separately ({formatAmount(soloMonthlyCost * memberCount)}/mo total), you pool 1 shared plan for {formatAmount(effectiveMonthlyCost)}/mo, saving {formatAmount(soloMonthlyCost - perMemberMonthlyShare)}/mo each.
            </p>

            {/* Escrow Guarantee Badge */}
            <div className="flex items-center gap-2 text-xs text-[#065F46] pt-1 border-t border-[#A7F3D0]/60">
              <ShieldCheck className="w-4 h-4 text-[#1F8F5C] flex-shrink-0" />
              <span>
                <strong>100% Escrow Protected:</strong> Standby pool auto-replaces any member who misses their renewal deadline. Zero host debt.
              </span>
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="bg-white p-4 sm:p-5 border-t border-[rgba(15,33,56,0.1)] flex items-center justify-between gap-3">
          <div className="text-xs text-[#63728A] hidden sm:block">
            Calculated share: <strong className="text-[#0F2138]">{formatAmount(perMemberMonthlyShare)}/mo</strong> for {memberCount} members
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
            <button
              onClick={onClose}
              className="px-4 py-2 rounded-full border border-gray-300 text-xs font-semibold text-[#4B5970] hover:bg-gray-50 transition-colors cursor-pointer"
            >
              Cancel
            </button>

            <button
              onClick={handleLaunch}
              className="flex-1 sm:flex-none flex items-center justify-center gap-1.5 px-5 py-2.5 rounded-full bg-[#0F2138] hover:bg-[#16324F] text-white text-xs font-bold transition-all cursor-pointer shadow-sm hover:shadow"
            >
              <span>Deploy as New Vault</span>
              <ArrowRight className="w-4 h-4 text-[#2FBE7B]" />
            </button>
          </div>
        </div>
      </div>
    </div>
  </ModalPortal>
);
}
