import React, { useState, useMemo } from 'react';
import LandingPage from '../components/LandingPage';
import VaultCard from '../components/vault/VaultCard';
import EmptyState from '../components/ui/EmptyState';
import ExpenseAnalyticsModal from '../components/analytics/ExpenseAnalyticsModal';
import PlanOptimizerModal from '../components/calculator/PlanOptimizerModal';
import QuickSplitModal from '../components/calculator/QuickSplitModal';
import ProductTourModal from '../components/tour/ProductTourModal';
import UrgentRenewalBanner from '../components/dashboard/UrgentRenewalBanner';
import { PieChart, Calculator, Split, Sparkles, Compass, Plus, Search, ArrowUpDown, Calendar, X, Wallet } from 'lucide-react';
import { useCurrency } from '../context/CurrencyContext';
import { downloadAllVaultsIcs } from '../utils/calendar';
import CustomDropdown from '../components/ui/CustomDropdown';

const SORT_OPTIONS = [
  { value: 'due_soon', label: 'Due soonest' },
  { value: 'cost_desc', label: 'Highest cost' },
  { value: 'cost_asc', label: 'Lowest cost' },
  { value: 'name_asc', label: 'Name A-Z' }
];

export default function DashboardView({ 
  vaults = [], 
  summary = {}, 
  onSelectVault, 
  onOpenCreateModal,
  onPromoteStandby,
  onShowToast,
  isTourOpen = false,
  setIsTourOpen = () => {},
  onNavigateTab
}) {
  const { formatAmount } = useCurrency();
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState('due_soon');
  const [isAnalyticsOpen, setIsAnalyticsOpen] = useState(false);
  const [isOptimizerOpen, setIsOptimizerOpen] = useState(false);
  const [isQuickSplitOpen, setIsQuickSplitOpen] = useState(false);
  const [projectionPeriod, setProjectionPeriod] = useState('monthly'); // 'monthly' | 'annual'

  // Calculate normalized run-rate (monthly & annual)
  const { totalMonthlyRunRate, totalAnnualRunRate, estimatedAnnualSavings } = useMemo(() => {
    const monthlyRate = vaults.reduce((sum, v) => {
      const cost = Number(v.totalCost) || 0;
      if (v.period === 'year') return sum + cost / 12;
      if (v.period === 'quarter') return sum + cost / 3;
      return sum + cost;
    }, 0);

    const annualRate = Math.round(monthlyRate * 12);
    const annualSolo = Math.round(vaults.reduce((sum, v) => {
      const memberCount = Math.max(1, (v.members?.length || 1));
      const cost = Number(v.totalCost) || 0;
      const monthly = v.period === 'year' ? cost / 12 : (v.period === 'quarter' ? cost / 3 : cost);
      return sum + (monthly * memberCount * 0.75 * 12);
    }, 0));

    return {
      totalMonthlyRunRate: monthlyRate,
      totalAnnualRunRate: annualRate,
      estimatedAnnualSavings: Math.max(0, annualSolo - annualRate)
    };
  }, [vaults]);

  const safeSummary = {
    collectedThisCycle: summary?.collectedThisCycle ?? 0,
    stillPending: summary?.stillPending ?? 0,
    activeVaultsCount: summary?.activeVaultsCount ?? vaults.length ?? 0,
    renewingSoon: summary?.renewingSoon ?? 'None pending',
    autoReplacedThisMonth: summary?.autoReplacedThisMonth ?? 0
  };

  // Derive categories dynamically from available vaults
  const categories = useMemo(() => {
    return ['All', ...Array.from(new Set(vaults.map(v => v.category).filter(Boolean)))];
  }, [vaults]);

  // Search and Sort Pipeline
  const processedVaults = useMemo(() => {
    return vaults
      .filter(v => {
        // Category filter
        if (selectedCategory !== 'All' && v.category?.toLowerCase() !== selectedCategory.toLowerCase()) {
          return false;
        }
        // Search filter
        if (searchQuery.trim()) {
          const q = searchQuery.toLowerCase().trim();
          const matchesName = v.name?.toLowerCase().includes(q);
          const matchesCat = v.category?.toLowerCase().includes(q);
          const matchesMember = v.members?.some(m => m.name?.toLowerCase().includes(q));
          return matchesName || matchesCat || matchesMember;
        }
        return true;
      })
      .sort((a, b) => {
        if (sortBy === 'due_soon') {
          const daysA = a.daysLeft !== undefined ? a.daysLeft : 999;
          const daysB = b.daysLeft !== undefined ? b.daysLeft : 999;
          return daysA - daysB;
        }
        if (sortBy === 'cost_desc') {
          return (b.totalCost || 0) - (a.totalCost || 0);
        }
        if (sortBy === 'cost_asc') {
          return (a.totalCost || 0) - (b.totalCost || 0);
        }
        if (sortBy === 'name_asc') {
          return (a.name || '').localeCompare(b.name || '');
        }
        return 0;
      });
  }, [vaults, selectedCategory, searchQuery, sortBy]);

  const hasVaults = vaults && vaults.length > 0;

  return (
    <div className="space-y-6 sm:space-y-8 animate-fadeIn">
      <LandingPage
        onCreateVault={onOpenCreateModal}
        onNavigateToProRata={() => onNavigateTab?.('usage')}
        onExploreWorkspace={() => document.getElementById('vault-workspace')?.scrollIntoView({ behavior: 'smooth', block: 'start' })}
      />

      {/* Urgent Renewal Deadline Warning Banner */}
      <div id="vault-workspace" className="scroll-mt-24">
        <UrgentRenewalBanner
          vaults={vaults}
          onSelectVault={onSelectVault}
          onPromoteStandby={onPromoteStandby}
          onShowToast={onShowToast}
        />
      </div>

      {/* Mobile Top 4 KPI Cards in 2x2 Grid */}
      <div className="grid grid-cols-2 gap-2.5 sm:hidden">
        <div 
          className="bg-white rounded-[16px] p-3.5 flex flex-col justify-between shadow-2xs border border-[rgba(15,33,56,0.10)]"
        >
          <span className="text-[11px] text-[#63728A] font-medium">Collected</span>
          <span className="font-heading text-lg font-extrabold text-[#0F2138] mt-1">
            {formatAmount(safeSummary.collectedThisCycle)}
          </span>
        </div>

        <div 
          className="bg-white rounded-[16px] p-3.5 flex flex-col justify-between shadow-2xs border border-[rgba(15,33,56,0.10)]"
        >
          <span className="text-[11px] text-[#63728A] font-medium">Pending</span>
          <span className="font-heading text-lg font-extrabold text-[#F0A93B] mt-1">
            {formatAmount(safeSummary.stillPending)}
          </span>
        </div>

        <div 
          className="bg-white rounded-[16px] p-3.5 flex flex-col justify-between shadow-2xs border border-[rgba(15,33,56,0.10)]"
        >
          <span className="text-[11px] text-[#63728A] font-medium">Active Vaults</span>
          <span className="font-heading text-lg font-extrabold text-[#0F2138] mt-1">
            {safeSummary.activeVaultsCount}
          </span>
        </div>

        <div 
          className="bg-white rounded-[16px] p-3.5 flex flex-col justify-between shadow-2xs border border-[rgba(15,33,56,0.10)]"
        >
          <span className="text-[11px] text-[#63728A] font-medium">Renewing Soon</span>
          <span className="font-heading text-xs font-bold text-[#F0A93B] mt-1 truncate">
            {safeSummary.renewingSoon}
          </span>
        </div>
      </div>

      {/* Desktop Hero Stats Section */}
      <div className="hidden sm:grid grid-cols-1 md:grid-cols-12 gap-4">
        {/* Dark Primary Card (Collected This Cycle) */}
        <div 
          className="md:col-span-8 bg-[#16324F] text-white rounded-[22px] p-6 sm:p-8 flex flex-col justify-between shadow-sm min-h-[160px] border border-white/10"
        >
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <span className="text-xs text-[#94A3B8] font-medium tracking-tight">
              {projectionPeriod === 'monthly' ? 'Collected this cycle' : 'Projected Annual Run-Rate'}
            </span>

            {/* Projection Mode Toggle */}
            <div className="flex items-center bg-white/10 p-0.5 rounded-full text-[11px] font-semibold">
              <button
                type="button"
                onClick={() => setProjectionPeriod('monthly')}
                className={`px-2.5 py-0.5 rounded-full transition-all cursor-pointer ${
                  projectionPeriod === 'monthly'
                    ? 'bg-[#2FBE7B] text-[#0F2138] font-bold shadow-xs'
                    : 'text-[#94A3B8] hover:text-white'
                }`}
              >
                Monthly
              </button>
              <button
                type="button"
                onClick={() => setProjectionPeriod('annual')}
                className={`px-2.5 py-0.5 rounded-full transition-all cursor-pointer ${
                  projectionPeriod === 'annual'
                    ? 'bg-[#2FBE7B] text-[#0F2138] font-bold shadow-xs'
                    : 'text-[#94A3B8] hover:text-white'
                }`}
              >
                Annual Projection
              </button>
            </div>
          </div>

          <div className="my-2">
            <span className="font-heading text-4xl sm:text-5xl font-extrabold tracking-tight">
              {projectionPeriod === 'monthly' ? formatAmount(safeSummary.collectedThisCycle) : `${formatAmount(totalAnnualRunRate)}/yr`}
            </span>
          </div>

          <div className="flex items-center justify-between gap-2 flex-wrap">
            <span className="text-xs text-[#94A3B8] font-medium">
              {projectionPeriod === 'monthly' ? (
                <>{safeSummary.activeVaultsCount} active vault{safeSummary.activeVaultsCount !== 1 ? 's' : ''} • {formatAmount(safeSummary.stillPending)} still pending</>
              ) : (
                <>Combined annual pool • <strong className="text-[#2FBE7B]">Saves ~{formatAmount(estimatedAnnualSavings)}/yr</strong> vs solo plans</>
              )}
            </span>

            <button
              onClick={() => setIsAnalyticsOpen(true)}
              className="flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-[#2FBE7B] hover:bg-[#1F8F5C] text-[#0F2138] hover:text-white transition-all cursor-pointer shadow-xs"
            >
              <PieChart className="w-3.5 h-3.5" />
              <span>Spend Insights & Savings</span>
            </button>
          </div>
        </div>

        {/* Secondary Right Stack (Renewing soon + Auto-replaced) */}
        <div className="md:col-span-4 flex flex-col gap-4">
          {/* Renewing Soon Card */}
          <div 
            className="flex-1 bg-white rounded-[18px] p-5 flex flex-col justify-center shadow-xs border border-[rgba(15,33,56,0.10)]"
          >
            <span className="text-xs text-[#63728A] font-medium block mb-1">
              Renewing soon
            </span>
            <span className="font-heading text-base sm:text-lg font-bold text-[#F0A93B]">
              {safeSummary.renewingSoon}
            </span>
          </div>

          {/* Auto-Replaced Card */}
          <div 
            className="flex-1 bg-white rounded-[18px] p-5 flex flex-col justify-center shadow-xs border border-[rgba(15,33,56,0.10)]"
          >
            <span className="text-xs text-[#63728A] font-medium block mb-1">
              Auto-replaced this month
            </span>
            <span className="font-heading text-base sm:text-lg font-bold text-[#2FBE7B]">
              {safeSummary.autoReplacedThisMonth} {safeSummary.autoReplacedThisMonth === 1 ? 'seat' : 'seats'}
            </span>
          </div>
        </div>
      </div>

      {/* Quick Tools & Power Features Strip */}
      <div className="bg-gradient-to-r from-white via-white to-[#FBF9F5] p-3.5 sm:p-4 rounded-[18px] border border-[rgba(15,33,56,0.1)] shadow-2xs flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-full bg-[#2FBE7B]/15 text-[#1F8F5C] flex items-center justify-center font-bold flex-shrink-0">
            <Sparkles className="w-4 h-4" />
          </div>
          <div>
            <span className="font-heading text-xs sm:text-sm font-bold text-[#0F2138] block">
              SubSplit Power Tools & Calculators
            </span>
            <span className="text-[11px] text-[#63728A]">
              Interactive plan simulator, instant bill splitter & guided feature showcase
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2 flex-wrap w-full sm:w-auto justify-end">
          <button
            onClick={() => onOpenCreateModal()}
            className="flex-1 sm:flex-none flex items-center justify-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#2FBE7B] hover:bg-[#1F8F5C] text-[#0F2138] hover:text-white text-xs font-bold shadow-2xs transition-all cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>New Vault</span>
          </button>

          <button
            onClick={() => {
              if (onNavigateTab) onNavigateTab('tracker');
            }}
            className="flex-1 sm:flex-none flex items-center justify-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#16324F] hover:bg-[#0F2138] text-white text-xs font-semibold shadow-2xs transition-all cursor-pointer"
            title="Open Axio-grade personal spend and bank account tracker"
          >
            <Wallet className="w-3.5 h-3.5 text-[#2FBE7B]" />
            <span>Spend Tracker</span>
          </button>

          <button
            onClick={() => {
              setIsTourOpen(false);
              setIsQuickSplitOpen(false);
              setIsAnalyticsOpen(false);
              setIsOptimizerOpen(true);
            }}
            className="flex-1 sm:flex-none flex items-center justify-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#0F2138] hover:bg-[#16324F] text-white text-xs font-semibold shadow-2xs transition-all cursor-pointer"
          >
            <Calculator className="w-3.5 h-3.5 text-[#2FBE7B]" />
            <span>Plan Optimizer</span>
          </button>

          <button
            onClick={() => {
              setIsTourOpen(false);
              setIsOptimizerOpen(false);
              setIsAnalyticsOpen(false);
              setIsQuickSplitOpen(true);
            }}
            className="flex-1 sm:flex-none flex items-center justify-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white hover:bg-gray-50 text-[#0F2138] border border-[rgba(15,33,56,0.15)] text-xs font-semibold shadow-2xs transition-all cursor-pointer"
          >
            <Split className="w-3.5 h-3.5 text-[#63728A]" />
            <span>Quick Split</span>
          </button>

          <button
            onClick={() => {
              setIsOptimizerOpen(false);
              setIsQuickSplitOpen(false);
              setIsAnalyticsOpen(false);
              setIsTourOpen(true);
            }}
            className="flex-1 sm:flex-none flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-full bg-[#ECFDF5] hover:bg-[#D1FAE5] text-[#1F8F5C] border border-[#A7F3D0] text-xs font-bold transition-all cursor-pointer"
          >
            <Compass className="w-3.5 h-3.5" />
            <span>Tour</span>
          </button>
        </div>
      </div>

      {hasVaults ? (
        <>
          {/* Category Filter Pills & Vaults Count */}
          <div className="flex items-center justify-between gap-3 pt-1">
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar">
              {categories.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
                    selectedCategory === cat
                      ? 'bg-[#0F2138] text-white shadow-xs'
                      : 'bg-white text-[#63728A] hover:text-[#0F2138] border border-[rgba(15,33,56,0.08)] hover:bg-gray-50'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => setIsAnalyticsOpen(true)}
                className="sm:hidden flex items-center gap-1 text-[11px] font-bold text-[#1F8F5C] bg-[#ECFDF5] px-2.5 py-1 rounded-full border border-[#A7F3D0]"
              >
                <PieChart className="w-3 h-3" />
                <span>Savings</span>
              </button>
              <span className="text-xs text-[#63728A] font-medium whitespace-nowrap hidden sm:inline">
                {processedVaults.length} vault{processedVaults.length !== 1 ? 's' : ''}
              </span>
            </div>
          </div>

          {/* Search, Sort & Calendar Export Bar */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 pt-1">
            <div className="relative flex-1 max-w-md">
              <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-[#63728A]" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search vaults by name, category, or member..."
                className="w-full pl-8 pr-7 py-1.5 text-xs rounded-full border border-[rgba(15,33,56,0.12)] bg-white focus:outline-none focus:ring-1 focus:ring-[#0F2138] placeholder:text-[#94A3B8]"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#63728A] hover:text-[#0F2138] cursor-pointer"
                  aria-label="Clear search"
                >
                  <X className="w-3 h-3" />
                </button>
              )}
            </div>

            <div className="flex items-center gap-2 justify-end flex-wrap">
              {/* Custom Styled Sort Dropdown */}
              <CustomDropdown
                value={sortBy}
                onChange={setSortBy}
                options={SORT_OPTIONS}
                icon={ArrowUpDown}
                ariaLabel="Sort subscription vaults"
                menuAlign="right"
              />

              {/* Calendar Sync Button */}
              <button
                onClick={() => {
                  downloadAllVaultsIcs(vaults);
                  if (onShowToast) onShowToast('Exported full subscription renewal calendar (.ics) for Google/Apple/Outlook!');
                }}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white hover:bg-gray-50 border border-[rgba(15,33,56,0.12)] text-[#0F2138] text-xs font-semibold shadow-2xs transition-all cursor-pointer whitespace-nowrap"
                title="Export all vault renewal dates to .ics file for calendar sync"
              >
                <Calendar className="w-3 h-3 text-[#2FBE7B]" />
                <span className="hidden sm:inline">Sync Calendar (.ics)</span>
                <span className="sm:hidden">Calendar (.ics)</span>
              </button>
            </div>
          </div>

          {/* Subscription Vaults List */}
          <div className="space-y-3.5">
            {processedVaults.length > 0 ? (
              processedVaults.map((vault) => (
                <VaultCard
                  key={vault.id}
                  vault={vault}
                  onClick={() => onSelectVault(vault.id)}
                />
              ))
            ) : (
              <div className="text-center py-10 bg-white rounded-2xl border border-[rgba(15,33,56,0.08)] text-xs text-[#63728A] space-y-2">
                <p>No vaults found matching your filters.</p>
                {searchQuery && (
                  <button
                    onClick={() => setSearchQuery('')}
                    className="text-xs font-bold text-[#1F8F5C] hover:underline cursor-pointer"
                  >
                    Clear Search Query
                  </button>
                )}
              </div>
            )}
          </div>
        </>
      ) : (
        <EmptyState onAction={() => onOpenCreateModal()} />
      )}

      {/* Expense Analytics & Savings Modal */}
      <ExpenseAnalyticsModal
        isOpen={isAnalyticsOpen}
        onClose={() => setIsAnalyticsOpen(false)}
        vaults={vaults}
        summary={safeSummary}
        onShowToast={onShowToast}
      />

      {/* Plan Optimizer & Savings Simulator Modal */}
      <PlanOptimizerModal
        isOpen={isOptimizerOpen}
        onClose={() => setIsOptimizerOpen(false)}
        onLaunchVault={(planData) => {
          setIsOptimizerOpen(false);
          onOpenCreateModal(planData);
        }}
        onShowToast={onShowToast}
      />

      {/* Quick Bill Splitter Modal */}
      <QuickSplitModal
        isOpen={isQuickSplitOpen}
        onClose={() => setIsQuickSplitOpen(false)}
        onShowToast={onShowToast}
      />

      {/* Feature Walkthrough Tour Modal */}
      <ProductTourModal
        isOpen={isTourOpen}
        onClose={() => setIsTourOpen(false)}
        onOpenOptimizer={() => {
          setIsTourOpen(false);
          setIsOptimizerOpen(true);
        }}
        onShowToast={onShowToast}
      />
    </div>
  );
}
