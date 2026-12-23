import React, { useState, useEffect, useRef } from 'react';
import { X, TrendingDown, PieChart, Sparkles, Download, ArrowUpRight, DollarSign, ShieldCheck, Layers, Calendar } from 'lucide-react';
import useFocusTrap from '../../utils/useFocusTrap';
import { useBodyScrollLock } from '../../hooks/useBodyScrollLock';
import ModalPortal from '../ui/ModalPortal';

export default function ExpenseAnalyticsModal({ isOpen, onClose, vaults = [], summary = {}, onShowToast }) {
  const [selectedTimeframe, setSelectedTimeframe] = useState('monthly'); // 'monthly' | 'annual'
  const [hoveredCategory, setHoveredCategory] = useState(null);
  const modalRef = useRef(null);
  useBodyScrollLock(isOpen);

  useFocusTrap(modalRef, isOpen);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    if (isOpen) window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  // Normalized spend calculations
  const totalMonthlySpend = vaults.reduce((sum, v) => {
    const cost = Number(v.totalCost) || Number(v.cost) || 0;
    if (v.period === 'year') return sum + Math.round(cost / 12);
    if (v.period === 'quarter') return sum + Math.round(cost / 3);
    return sum + cost;
  }, 0);

  const totalAnnualSpend = vaults.reduce((sum, v) => {
    const cost = Number(v.totalCost) || Number(v.cost) || 0;
    if (v.period === 'year') return sum + cost;
    if (v.period === 'quarter') return sum + cost * 4;
    return sum + cost * 12;
  }, 0);

  const activeSpend = selectedTimeframe === 'annual' ? totalAnnualSpend : totalMonthlySpend;

  // Personal share across all vaults
  const personalShare = vaults.reduce((sum, v) => {
    const memberCount = Math.max(1, (v.members?.length || 1));
    const cost = Number(v.totalCost) || Number(v.cost) || 0;
    const normalized = selectedTimeframe === 'annual'
      ? (v.period === 'year' ? cost : cost * 12)
      : (v.period === 'year' ? Math.round(cost / 12) : cost);
    return sum + Math.round(normalized / memberCount);
  }, 0);

  const groupSavings = Math.max(0, activeSpend - personalShare);
  const annualSavingsPotential = Math.round(totalAnnualSpend * 0.18);

  // Dynamic category calculations
  const categoryPalette = {
    'Streaming': '#FF6B54',
    'Music': '#10B981',
    'Cloud Storage': '#F0A93B',
    'AI & Dev Tools': '#2FBE7B',
    'Productivity': '#6366F1',
    'Gaming': '#EC4899',
    'Other': '#64748B'
  };
  const fallbackColors = ['#FF6B54', '#2FBE7B', '#F0A93B', '#10B981', '#6366F1', '#EC4899', '#8B5CF6'];

  const categoryMap = {};
  vaults.forEach(v => {
    const cat = v.category || 'Other';
    const cost = Number(v.totalCost) || Number(v.cost) || 0;
    const normalized = selectedTimeframe === 'annual'
      ? (v.period === 'year' ? cost : cost * 12)
      : (v.period === 'year' ? Math.round(cost / 12) : cost);

    if (!categoryMap[cat]) {
      categoryMap[cat] = { name: cat, cost: 0, count: 0, vaults: [] };
    }
    categoryMap[cat].cost += normalized;
    categoryMap[cat].count += 1;
    categoryMap[cat].vaults.push(v.name);
  });

  const categories = Object.values(categoryMap).map((c, idx) => ({
    ...c,
    color: categoryPalette[c.name] || fallbackColors[idx % fallbackColors.length],
    pct: activeSpend > 0 ? Math.round((c.cost / activeSpend) * 100) : 0
  })).sort((a, b) => b.cost - a.cost);

  // SVG Donut calculation
  const radius = 64;
  const strokeWidth = 18;
  const circumference = 2 * Math.PI * radius;
  let accumulatedPct = 0;

  const handleExportCSV = () => {
    const rows = [
      ['Vault Name', 'Category', 'Cycle Cost (INR)', 'Billing Period', 'Split Model', 'Members Count', 'Status'],
      ...vaults.map(v => [
        `"${v.name}"`,
        `"${v.category || 'General'}"`,
        v.totalCost || v.cost || 0,
        `"${v.period || 'month'}"`,
        `"${v.splitModel || 'equal'}"`,
        v.members?.length || 0,
        `"${v.daysLeftText || 'Active'}"`
      ])
    ];

    const csvContent = 'data:text/csv;charset=utf-8,' + rows.map(e => e.join(',')).join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `subsplit-expense-analytics-${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    if (onShowToast) onShowToast("Expense summary CSV audit report downloaded successfully.");
  };

  return (
    <ModalPortal>
      <div 
        className="fixed inset-0 z-[9999] flex items-center justify-center p-4 subsplit-modal-backdrop animate-fadeIn"
        onClick={(e) => {
          if (e.target === e.currentTarget) onClose();
        }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="analytics-modal-title"
    >
      <div 
        ref={modalRef}
        className="bg-white rounded-[24px] max-w-xl w-full p-6 sm:p-7 space-y-5 shadow-2xl relative max-h-[90vh] overflow-y-auto animate-scaleUp border border-[rgba(15,33,56,0.12)]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-[rgba(15,33,56,0.08)]">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-full bg-[#0F2138] text-white flex items-center justify-center shadow-xs">
              <PieChart className="w-4 h-4 text-[#2FBE7B]" />
            </div>
            <div>
              <h3 id="analytics-modal-title" className="font-heading text-base font-bold text-[#0F2138]">
                Subscription Expense Intelligence & Analytics
              </h3>
              <p className="text-[11px] text-[#4B5970]">
                Live category distribution and automated optimization insights
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Timeframe Toggle */}
            <div className="flex items-center bg-[#F5F3EC] p-0.5 rounded-full text-[11px] font-semibold border border-[rgba(15,33,56,0.08)]">
              <button
                type="button"
                onClick={() => setSelectedTimeframe('monthly')}
                className={`px-2.5 py-0.5 rounded-full transition-all cursor-pointer ${
                  selectedTimeframe === 'monthly'
                    ? 'bg-[#0F2138] text-white shadow-2xs'
                    : 'text-[#63728A] hover:text-[#0F2138]'
                }`}
              >
                Monthly
              </button>
              <button
                type="button"
                onClick={() => setSelectedTimeframe('annual')}
                className={`px-2.5 py-0.5 rounded-full transition-all cursor-pointer ${
                  selectedTimeframe === 'annual'
                    ? 'bg-[#0F2138] text-white shadow-2xs'
                    : 'text-[#63728A] hover:text-[#0F2138]'
                }`}
              >
                Annual
              </button>
            </div>

            <button 
              onClick={onClose}
              className="p-1.5 rounded-full text-[#4B5970] hover:text-[#0F2138] hover:bg-gray-100 transition-colors cursor-pointer"
              aria-label="Close modal"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Top Metric Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="p-4 rounded-2xl bg-[#0F2138] text-white space-y-1">
            <span className="text-[10px] text-[#94A3B8] uppercase font-mono block">
              Total Pool ({selectedTimeframe === 'annual' ? 'Annual' : 'Monthly'}):
            </span>
            <span className="font-heading text-2xl font-black text-white">
              ₹{activeSpend.toLocaleString()}
            </span>
            <span className="text-[10px] text-[#2FBE7B] block">
              Across {vaults.length} active vaults
            </span>
          </div>

          <div className="p-4 rounded-2xl bg-[#F5F3EC] border border-[rgba(15,33,56,0.08)] space-y-1">
            <span className="text-[10px] text-[#63728A] uppercase font-mono block">Your Personal Share:</span>
            <span className="font-heading text-2xl font-black text-[#0F2138]">
              ₹{personalShare.toLocaleString()}
            </span>
            <span className="text-[10px] text-[#1F8F5C] font-semibold block">
              Saving ₹{groupSavings.toLocaleString()} via group split
            </span>
          </div>

          <div className="p-4 rounded-2xl bg-[#ECFDF5] border border-[#A7F3D0] space-y-1">
            <span className="text-[10px] text-[#065F46] uppercase font-mono block">Annual Savings Potential:</span>
            <span className="font-heading text-2xl font-black text-[#1F8F5C]">
              ₹{annualSavingsPotential.toLocaleString()}
            </span>
            <span className="text-[10px] text-[#047857] block">
              Optimizer Potential (~18%)
            </span>
          </div>
        </div>

        {/* Visual Donut & Category Breakdown Section */}
        <div className="p-4 bg-[#F5F3EC]/70 rounded-2xl border border-[rgba(15,33,56,0.08)] space-y-3.5">
          <div className="flex items-center justify-between text-xs font-semibold text-[#0F2138]">
            <span className="flex items-center gap-1.5">
              <Layers className="w-3.5 h-3.5 text-[#1F8F5C]" />
              <span>Category Spend Allocation</span>
            </span>
            <span className="text-[#63728A] font-mono text-[11px]">
              {selectedTimeframe === 'annual' ? 'Annualized View' : 'Normalized Monthly View'}
            </span>
          </div>

          <div className="flex flex-col sm:flex-row items-center gap-5">
            {/* SVG Donut Chart */}
            <div className="relative flex-shrink-0 flex items-center justify-center">
              <svg width="150" height="150" viewBox="0 0 160 160" className="transform -rotate-90">
                <circle
                  cx="80"
                  cy="80"
                  r={radius}
                  stroke="#E2E8F0"
                  strokeWidth={strokeWidth}
                  fill="transparent"
                />
                {categories.map((c) => {
                  const strokeDasharray = `${(c.pct / 100) * circumference} ${circumference}`;
                  const strokeDashoffset = -((accumulatedPct / 100) * circumference);
                  accumulatedPct += c.pct;

                  return (
                    <circle
                      key={c.name}
                      cx="80"
                      cy="80"
                      r={radius}
                      stroke={c.color}
                      strokeWidth={hoveredCategory === c.name ? strokeWidth + 4 : strokeWidth}
                      strokeDasharray={strokeDasharray}
                      strokeDashoffset={strokeDashoffset}
                      fill="transparent"
                      className="transition-all duration-300 cursor-pointer"
                      onMouseEnter={() => setHoveredCategory(c.name)}
                      onMouseLeave={() => setHoveredCategory(null)}
                    />
                  );
                })}
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                <span className="text-[10px] text-[#63728A] font-mono">
                  {hoveredCategory || 'Total'}
                </span>
                <span className="font-heading font-extrabold text-sm text-[#0F2138]">
                  {hoveredCategory 
                    ? `₹${categories.find(c => c.name === hoveredCategory)?.cost.toLocaleString()}`
                    : `₹${activeSpend.toLocaleString()}`
                  }
                </span>
              </div>
            </div>

            {/* Category Bars List */}
            <div className="flex-1 w-full space-y-2">
              {categories.map(c => (
                <div 
                  key={c.name}
                  onMouseEnter={() => setHoveredCategory(c.name)}
                  onMouseLeave={() => setHoveredCategory(null)}
                  className={`p-2 rounded-xl transition-all cursor-pointer border ${
                    hoveredCategory === c.name 
                      ? 'bg-white shadow-2xs border-[#CBD5E1]' 
                      : 'border-transparent hover:bg-white/60'
                  }`}
                >
                  <div className="flex items-center justify-between text-xs mb-1">
                    <div className="flex items-center gap-2">
                      <span className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ backgroundColor: c.color }} />
                      <span className="font-semibold text-[#0F2138]">{c.name}</span>
                      <span className="text-[10px] text-[#63728A]">({c.count} vault{c.count > 1 ? 's' : ''})</span>
                    </div>
                    <div className="flex items-center gap-2 font-mono text-xs">
                      <span className="font-bold text-[#0F2138]">₹{c.cost.toLocaleString()}</span>
                      <span className="text-[10px] text-[#63728A] w-7 text-right">{c.pct}%</span>
                    </div>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-1.5 overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-500"
                      style={{ width: `${c.pct}%`, backgroundColor: c.color }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* AI Savings Suggestions */}
        <div className="space-y-2.5">
          <span className="text-xs font-bold text-[#0F2138] flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-[#2FBE7B]" />
            <span>Optimization Opportunities</span>
          </span>

          <div className="p-3.5 bg-[#F5F3EC] rounded-xl border border-[rgba(15,33,56,0.08)] flex items-start justify-between gap-3 text-xs">
            <div className="space-y-1">
              <span className="font-bold text-[#0F2138] block">Switch Spotify Family to Annual Billing</span>
              <p className="text-[11px] text-[#4B5970] leading-relaxed">
                Paying annually reduces group cost by 16% (save ₹380/year across members).
              </p>
            </div>
            <span className="px-2 py-0.5 rounded-full bg-[#ECFDF5] text-[#1F8F5C] font-mono font-bold text-[10px] whitespace-nowrap">
              Save ₹380/yr
            </span>
          </div>

          <div className="p-3.5 bg-[#F5F3EC] rounded-xl border border-[rgba(15,33,56,0.08)] flex items-start justify-between gap-3 text-xs">
            <div className="space-y-1">
              <span className="font-bold text-[#0F2138] block">Pro-Rata Usage Rebalance for Cloud 2TB</span>
              <p className="text-[11px] text-[#4B5970] leading-relaxed">
                Aanya consumes 960 GB (48% of quota). Dynamic usage-based split saves Kabir ₹110/month compared to equal split.
              </p>
            </div>
            <span className="px-2 py-0.5 rounded-full bg-[#ECFDF5] text-[#1F8F5C] font-mono font-bold text-[10px] whitespace-nowrap">
              Fair Allocation
            </span>
          </div>
        </div>

        {/* Modal Actions */}
        <div className="pt-2 border-t border-[rgba(15,33,56,0.08)] flex flex-col sm:flex-row items-center justify-between gap-3">
          <button
            onClick={handleExportCSV}
            className="w-full sm:w-auto px-4 py-2 rounded-full bg-[#0F2138] hover:bg-[#16324F] text-white text-xs font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer shadow-xs"
          >
            <Download className="w-3.5 h-3.5 text-[#2FBE7B]" />
            <span>Export CSV Audit Report</span>
          </button>

          <button
            onClick={onClose}
            className="w-full sm:w-auto px-5 py-2 rounded-full bg-white hover:bg-gray-50 border border-[rgba(15,33,56,0.12)] text-[#0F2138] text-xs font-semibold transition-colors cursor-pointer"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  </ModalPortal>
);
}
