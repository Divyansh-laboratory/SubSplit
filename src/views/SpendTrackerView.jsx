import React, { useState, useMemo } from 'react';
import { 
  CreditCard, 
  Wallet, 
  Landmark, 
  TrendingUp, 
  TrendingDown, 
  Plus, 
  Search, 
  Download, 
  Sparkles, 
  Split, 
  X, 
  ArrowUpRight, 
  ArrowDownLeft, 
  Trash2, 
  Sliders, 
  Smartphone
} from 'lucide-react';
import { useCurrency } from '../context/CurrencyContext';
import { vaultService } from '../api/vaultService';
import QuickSplitModal from '../components/calculator/QuickSplitModal';
import CustomDropdown from '../components/ui/CustomDropdown';
import SmsImportModal from '../components/spend/SmsImportModal';
import StreamingBillingPanel from '../components/subscriptions/StreamingBillingPanel';
import AndroidSmsPanel from '../components/spend/AndroidSmsPanel';
import ModalPortal from '../components/ui/ModalPortal';
import { useBodyScrollLock } from '../hooks/useBodyScrollLock';

export default function SpendTrackerView({ onShowToast, onOpenCreateModal }) {
  const { formatAmount } = useCurrency();

  // Live state from vaultService (lazy initialization to avoid parse lag on re-renders)
  const [spends, setSpends] = useState(() => vaultService.getSpendTransactions());
  const [accounts, setAccounts] = useState(() => vaultService.getAccounts());
  const [budgets, setBudgets] = useState(() => vaultService.getCategoryBudgets());

  // UI state
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedAccount, setSelectedAccount] = useState('All');
  const [typeFilter, setTypeFilter] = useState('all'); // 'all' | 'debit' | 'credit' | 'shared'
  
  // Modals & Drawers
  const [isAddTxnOpen, setIsAddTxnOpen] = useState(false);
  const [isSmsParserOpen, setIsSmsParserOpen] = useState(false);
  const [isBudgetModalOpen, setIsBudgetModalOpen] = useState(false);
  const [quickSplitSpend, setQuickSplitSpend] = useState(null);

  useBodyScrollLock(isAddTxnOpen || isBudgetModalOpen);

  // Batch Ingestion handler
  const handleBatchIngestSms = (txnsList) => {
    const added = vaultService.batchAddSpendTransactions(txnsList);
    refreshData();
    return added;
  };

  // Manual Add Transaction Form state
  const [newTxn, setNewTxn] = useState({
    merchant: '',
    amount: '',
    type: 'debit',
    category: 'Food & Dining',
    accountId: accounts[0]?.id || 'acc-hdfc',
    paymentMode: 'UPI',
    isShared: false,
    shareCount: 3,
    notes: '',
    date: new Date().toISOString().split('T')[0]
  });

  // Category Edit State
  const [editingBudgets, setEditingBudgets] = useState({ ...budgets });

  // Sync with service updates
  const refreshData = () => {
    setSpends(vaultService.getSpendTransactions());
    setAccounts(vaultService.getAccounts());
    setBudgets(vaultService.getCategoryBudgets());
  };

  // Metrics
  const metrics = useMemo(() => {
    return vaultService.getSpendMetrics();
  }, [spends, accounts, budgets]);

  // Categories list for filter
  const categoriesList = ['All', 'Food & Dining', 'Shopping', 'Travel & Commute', 'Subscriptions', 'Bills & Utilities', 'Entertainment', 'Health & Fitness', 'Income', 'General'];

  // Filtered transactions
  const filteredSpends = useMemo(() => {
    return (spends || []).filter(s => {
      if (!s || typeof s !== 'object') return false;
      // Search
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim();
        const matchesMerchant = (s.merchant || '').toLowerCase().includes(q);
        const matchesCategory = (s.category || '').toLowerCase().includes(q);
        const matchesNotes = (s.notes || '').toLowerCase().includes(q);
        const matchesRef = (s.refId || '').toLowerCase().includes(q);
        if (!matchesMerchant && !matchesCategory && !matchesNotes && !matchesRef) return false;
      }
      // Category
      if (selectedCategory !== 'All' && s.category !== selectedCategory) {
        return false;
      }
      // Account
      if (selectedAccount !== 'All' && s.accountId !== selectedAccount) {
        return false;
      }
      // Type
      if (typeFilter === 'debit' && s.type !== 'debit') return false;
      if (typeFilter === 'credit' && s.type !== 'credit') return false;
      if (typeFilter === 'shared' && !s.isShared) return false;

      return true;
    });
  }, [spends, searchQuery, selectedCategory, selectedAccount, typeFilter]);

  // Handle Manual Add Transaction
  const handleCreateTransaction = (e) => {
    e.preventDefault();
    if (!newTxn.merchant.trim() || !newTxn.amount) {
      if (onShowToast) onShowToast('Please enter merchant and amount.');
      return;
    }

    const amt = parseFloat(newTxn.amount);
    const selectedAcc = accounts.find(a => a.id === newTxn.accountId);

    const created = vaultService.addSpendTransaction({
      merchant: newTxn.merchant.trim(),
      amount: amt,
      type: newTxn.type,
      category: newTxn.category,
      accountId: newTxn.accountId,
      accountLabel: selectedAcc ? `${selectedAcc.name} (${selectedAcc.accountNumber})` : 'Default A/c',
      paymentMode: newTxn.paymentMode,
      isShared: newTxn.isShared,
      splitStatus: newTxn.isShared ? `Split ${newTxn.shareCount} ways` : null,
      shareCount: newTxn.isShared ? Number(newTxn.shareCount) : 1,
      myShare: newTxn.isShared ? Math.round(amt / Number(newTxn.shareCount)) : amt,
      notes: newTxn.notes.trim(),
      date: newTxn.date || new Date().toISOString().split('T')[0]
    });

    refreshData();
    setIsAddTxnOpen(false);
    setNewTxn({
      merchant: '',
      amount: '',
      type: 'debit',
      category: 'Food & Dining',
      accountId: accounts[0]?.id || 'acc-hdfc',
      paymentMode: 'UPI',
      isShared: false,
      shareCount: 3,
      notes: '',
      date: new Date().toISOString().split('T')[0]
    });

    if (onShowToast) {
      onShowToast(`Recorded ${formatAmount(amt)} for ${created.merchant}!`);
    }
  };

  // Delete transaction
  const handleDeleteTransaction = (id) => {
    vaultService.deleteSpendTransaction(id);
    refreshData();
    if (onShowToast) onShowToast('Transaction removed from ledger.');
  };

  // Toggle Shared status
  const handleToggleShared = (txn) => {
    const updated = vaultService.updateSpendTransaction(txn.id, {
      isShared: !txn.isShared,
      splitStatus: !txn.isShared ? 'Marked for Splitting' : null
    });
    refreshData();
    if (onShowToast) {
      onShowToast(updated.isShared ? 'Marked transaction as shared with group!' : 'Reverted to personal spend.');
    }
  };

  // Save Budgets
  const handleSaveBudgets = () => {
    Object.keys(editingBudgets).forEach(cat => {
      vaultService.updateCategoryBudget(cat, editingBudgets[cat]);
    });
    refreshData();
    setIsBudgetModalOpen(false);
    if (onShowToast) onShowToast('Monthly category budget limits updated!');
  };

  // Export CSV
  const handleExportCsv = () => {
    const headers = ['Date', 'Merchant', 'Type', 'Amount (INR)', 'Category', 'Account', 'Payment Mode', 'Shared With Group', 'Reference ID', 'Notes'];
    const rows = spends.map(s => [
      s.date,
      `"${s.merchant.replace(/"/g, '""')}"`,
      s.type.toUpperCase(),
      s.amount,
      `"${s.category}"`,
      `"${(s.accountLabel || '').replace(/"/g, '""')}"`,
      s.paymentMode,
      s.isShared ? 'YES' : 'NO',
      s.refId || '',
      `"${(s.notes || '').replace(/"/g, '""')}"`
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `SubSplit_Spend_Ledger_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    if (onShowToast) onShowToast('Exported spend transactions ledger (.csv)!');
  };

  return (
    <div className="space-y-6 sm:space-y-8 animate-fadeIn">
      {/* Spend Tracker Hero & Cashflow Summary */}
      <div className="bg-[#16324F] text-white rounded-[24px] p-6 sm:p-8 shadow-xl relative overflow-hidden">
        {/* Subtle decorative glow */}
        <div className="absolute top-0 right-0 w-96 h-96 bg-[#2FBE7B]/10 rounded-full blur-3xl pointer-events-none -mr-20 -mt-20" />
        
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[11px] font-bold uppercase tracking-wider bg-[#2FBE7B]/20 text-[#2FBE7B] px-3 py-1 rounded-full flex items-center gap-1.5 border border-[#2FBE7B]/30">
                <Sparkles className="w-3 h-3" />
                Spend Tracker
              </span>
              <span className="text-xs text-[#94A3B8]">
                User-reviewed imports
              </span>
            </div>
            <h1 className="font-heading text-2xl sm:text-3xl lg:text-4xl font-bold mt-2">
              Personal Cashflow & Shared Spends
            </h1>
            <p className="text-xs sm:text-sm text-[#94A3B8] max-w-xl mt-1">
              Track spending with manual entries or bank SMS you choose to paste or upload. Review imported details before they are saved.
            </p>
          </div>

          {/* Quick Header Actions */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => setIsSmsParserOpen(true)}
              className="flex items-center gap-2 px-4 py-2 rounded-full bg-[#2FBE7B] hover:bg-[#27a86c] text-[#0F2138] text-xs font-bold transition-all shadow-md cursor-pointer hover:scale-[1.02] active:scale-[0.98]"
              title="Paste or upload bank SMS messages for review"
            >
              <Smartphone className="w-3.5 h-3.5" />
              <span>Import Bank SMS</span>
            </button>

            <button
              onClick={() => setIsAddTxnOpen(true)}
              className="flex items-center gap-1.5 px-4 py-2 rounded-full bg-white/10 hover:bg-white/20 text-white text-xs font-semibold transition-all border border-white/15 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5 text-[#2FBE7B]" />
              <span>Add Spend</span>
            </button>
            <button
              onClick={handleExportCsv}
              className="p-2 rounded-full bg-white/10 hover:bg-white/20 text-white text-xs transition-colors border border-white/15 cursor-pointer"
              title="Export CSV Statement"
            >
              <Download className="w-4 h-4 text-[#94A3B8] hover:text-white" />
            </button>
          </div>
        </div>

        {/* 4 Financial Stat Metric Tiles */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 mt-6 pt-6 border-t border-white/10">
          {/* 1. Monthly Outflow */}
          <div className="bg-white/5 rounded-2xl p-4 border border-white/10">
            <div className="flex items-center justify-between text-[#94A3B8] text-xs">
              <span>Monthly Spends</span>
              <TrendingDown className="w-4 h-4 text-[#FF6B54]" />
            </div>
            <div className="text-xl sm:text-2xl font-bold font-mono text-white mt-1">
              {formatAmount(metrics.totalOutflow)}
            </div>
            <div className="text-[11px] text-[#94A3B8] mt-1 flex items-center gap-1">
              <span className="text-[#FF6B54] font-semibold">{metrics.personalPercent}% personal</span>
              <span>• {metrics.sharedPercent}% shared</span>
            </div>
          </div>

          {/* 2. Monthly Inflow */}
          <div className="bg-white/5 rounded-2xl p-4 border border-white/10">
            <div className="flex items-center justify-between text-[#94A3B8] text-xs">
              <span>Monthly Inflow</span>
              <TrendingUp className="w-4 h-4 text-[#2FBE7B]" />
            </div>
            <div className="text-xl sm:text-2xl font-bold font-mono text-[#2FBE7B] mt-1">
              {formatAmount(metrics.totalInflow)}
            </div>
            <div className="text-[11px] text-[#94A3B8] mt-1">
              Salary, dividends & refunds
            </div>
          </div>

          {/* 3. Net Savings */}
          <div className="bg-white/5 rounded-2xl p-4 border border-white/10">
            <div className="flex items-center justify-between text-[#94A3B8] text-xs">
              <span>Net Cashflow</span>
              <span className="text-[10px] font-bold bg-[#2FBE7B]/20 text-[#2FBE7B] px-1.5 py-0.5 rounded-full">
                {metrics.savingsRate}% saved
              </span>
            </div>
            <div className="text-xl sm:text-2xl font-bold font-mono text-white mt-1">
              {metrics.netSavings >= 0 ? `+${formatAmount(metrics.netSavings)}` : `-${formatAmount(Math.abs(metrics.netSavings))}`}
            </div>
            <div className="text-[11px] text-[#94A3B8] mt-1">
              Retained in savings & emergency
            </div>
          </div>

          {/* 4. Liquid Balance vs Credit Card Due */}
          <div className="bg-white/5 rounded-2xl p-4 border border-white/10">
            <div className="flex items-center justify-between text-[#94A3B8] text-xs">
              <span>Liquid Balances</span>
              <Wallet className="w-4 h-4 text-[#00BAF2]" />
            </div>
            <div className="text-xl sm:text-2xl font-bold font-mono text-white mt-1">
              {formatAmount(metrics.totalLiquidBalance)}
            </div>
            <div className="text-[11px] text-[#FF6B54] mt-1 font-semibold">
              CC Due: {formatAmount(metrics.totalCreditCardDue)}
            </div>
          </div>
        </div>
      </div>

      <StreamingBillingPanel onShowToast={onShowToast} onOpenCreateModal={onOpenCreateModal} />
      <AndroidSmsPanel />

      {/* Linked Accounts & Cards Strip */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Landmark className="w-4 h-4 text-[#0F2138]" />
            <h2 className="font-heading text-sm font-bold text-[#0F2138]">
              Linked Bank Accounts & Cards
            </h2>
            <span className="text-[10px] bg-[#0F2138]/10 text-[#0F2138] px-2 py-0.5 rounded-full font-bold">
              {accounts.length} Active
            </span>
          </div>
          <span className="text-xs text-[#63728A] hidden sm:inline">
            Used to categorize imported transactions
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {(accounts || []).filter(Boolean).map(acc => {
            const isCC = acc.type === 'credit_card';
            return (
              <div 
                key={acc.id}
                className="bg-white rounded-2xl p-4 border border-[rgba(15,33,56,0.08)] shadow-2xs hover:shadow-xs transition-shadow flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div 
                        className="w-7 h-7 rounded-lg flex items-center justify-center text-white text-xs font-bold"
                        style={{ backgroundColor: acc.iconBg || '#0F2138' }}
                      >
                        {isCC ? <CreditCard className="w-3.5 h-3.5" /> : <Wallet className="w-3.5 h-3.5" />}
                      </div>
                      <div>
                        <span className="text-xs font-bold text-[#0F2138] block leading-tight">
                          {acc.name || 'Account'}
                        </span>
                        <span className="text-[10px] font-mono text-[#63728A]">
                          {acc.accountNumber || '••••'}
                        </span>
                      </div>
                    </div>
                    <span className="text-[10px] uppercase font-bold text-[#63728A] bg-gray-100 px-1.5 py-0.5 rounded-xs">
                      {acc.bank || 'BANK'}
                    </span>
                  </div>

                  <div className="mt-3">
                    <span className="text-[11px] text-[#63728A]">
                      {isCC ? 'Current Billing Due' : 'Available Balance'}
                    </span>
                    <div className={`text-base font-bold font-mono ${isCC ? 'text-[#FF6B54]' : 'text-[#0F2138]'}`}>
                      {formatAmount(Math.abs(Number(acc.balance) || 0))}
                    </div>
                  </div>
                </div>

                <div className="mt-3 pt-2.5 border-t border-[rgba(15,33,56,0.06)] flex items-center justify-between text-[11px] text-[#63728A]">
                  {isCC ? (
                    <span className="text-[#FF6B54] font-medium">Due: {acc.dueDate || 'End of Month'}</span>
                  ) : (
                    <span>UPI: {acc.upiHandle || 'Linked'}</span>
                  )}
                  <button 
                    onClick={() => {
                      setSelectedAccount(selectedAccount === acc.id ? 'All' : acc.id);
                    }}
                    className={`text-[10px] font-bold px-2 py-0.5 rounded-full transition-colors cursor-pointer ${
                      selectedAccount === acc.id ? 'bg-[#0F2138] text-white' : 'hover:bg-gray-100 text-[#0F2138]'
                    }`}
                  >
                    {selectedAccount === acc.id ? 'Viewing' : 'Filter Spends'}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Category Budgets & Burndown Section */}
      <div className="bg-white rounded-2xl p-5 border border-[rgba(15,33,56,0.08)] shadow-2xs space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Sliders className="w-4 h-4 text-[#1F8F5C]" />
            <h2 className="font-heading text-sm font-bold text-[#0F2138]">
              Monthly Category Budgets & Burndown
            </h2>
          </div>
          <button
            onClick={() => {
              setEditingBudgets({ ...budgets });
              setIsBudgetModalOpen(true);
            }}
            className="text-xs font-bold text-[#1F8F5C] hover:underline cursor-pointer"
          >
            Adjust Limits
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {(metrics?.categoryBreakdown || []).slice(0, 4).map(item => {
            const isDanger = item.percent >= 90;
            const isWarning = item.percent >= 75 && item.percent < 90;
            const barColor = isDanger ? 'bg-[#FF6B54]' : (isWarning ? 'bg-[#F0A93B]' : 'bg-[#2FBE7B]');

            return (
              <div key={item.category} className="p-3 bg-[#F9F8F5] rounded-xl border border-[rgba(15,33,56,0.06)] space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-[#0F2138] truncate">{item.category}</span>
                  <span className={`text-[10px] font-bold px-1.5 py-0.2 rounded-full ${
                    isDanger ? 'bg-red-100 text-red-700' : (isWarning ? 'bg-amber-100 text-amber-700' : 'bg-green-100 text-green-700')
                  }`}>
                    {item.percent}%
                  </span>
                </div>

                {/* Progress bar */}
                <div className="w-full h-2 bg-gray-200 rounded-full overflow-hidden">
                  <div 
                    className={`h-full ${barColor} transition-all duration-300`} 
                    style={{ width: `${Math.min(100, item.percent)}%` }} 
                  />
                </div>

                <div className="flex items-center justify-between text-[11px] text-[#63728A]">
                  <span className="font-mono">{formatAmount(item.spent)}</span>
                  <span className="font-mono">limit {formatAmount(item.budget)}</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Android SMS Companion Automation Panel */}
      <AndroidSmsPanel />

      {/* Main Transactions Ledger Table / Feed */}
      <div className="bg-white rounded-2xl border border-[rgba(15,33,56,0.08)] shadow-2xs overflow-hidden">
        {/* Table Controls / Filters Header */}
        <div className="p-4 sm:p-5 border-b border-[rgba(15,33,56,0.08)] space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <h3 className="font-heading text-base font-bold text-[#0F2138]">
                Transaction Activity
              </h3>
              <span className="text-xs text-[#63728A]">
                ({filteredSpends.length} entries)
              </span>
            </div>

            {/* Search Input */}
            <div className="relative min-w-[240px]">
              <Search className="w-3.5 h-3.5 text-[#63728A] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search merchant, notes, ref ID..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-[#F5F3EC] text-xs text-[#0F2138] rounded-full pl-9 pr-3 py-1.5 border border-transparent focus:border-[#0F2138] focus:bg-white outline-none transition-all placeholder:text-[#63728A]"
              />
              {searchQuery && (
                <button 
                  onClick={() => setSearchQuery('')}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>

          {/* Filter Pills */}
          <div className="flex flex-wrap items-center gap-1.5 pt-1">
            <span className="text-[11px] font-bold text-[#63728A] mr-1">Filter:</span>
            
            {/* Type filters */}
            <button
              onClick={() => setTypeFilter('all')}
              className={`px-2.5 py-1 rounded-full text-[11px] font-semibold transition-colors cursor-pointer ${
                typeFilter === 'all' ? 'bg-[#0F2138] text-white' : 'bg-gray-100 text-[#4B5970] hover:bg-gray-200'
              }`}
            >
              All Types
            </button>
            <button
              onClick={() => setTypeFilter('debit')}
              className={`px-2.5 py-1 rounded-full text-[11px] font-semibold transition-colors cursor-pointer ${
                typeFilter === 'debit' ? 'bg-[#0F2138] text-white' : 'bg-gray-100 text-[#4B5970] hover:bg-gray-200'
              }`}
            >
              Debits Only
            </button>
            <button
              onClick={() => setTypeFilter('credit')}
              className={`px-2.5 py-1 rounded-full text-[11px] font-semibold transition-colors cursor-pointer ${
                typeFilter === 'credit' ? 'bg-[#0F2138] text-white' : 'bg-gray-100 text-[#4B5970] hover:bg-gray-200'
              }`}
            >
              Income / Credits
            </button>
            <button
              onClick={() => setTypeFilter('shared')}
              className={`px-2.5 py-1 rounded-full text-[11px] font-semibold transition-colors cursor-pointer ${
                typeFilter === 'shared' ? 'bg-[#2FBE7B] text-[#0F2138] font-bold' : 'bg-green-50 text-[#1F8F5C] hover:bg-green-100'
              }`}
            >
              Shared Spends
            </button>

            {/* Category Dropdown */}
            <div className="ml-auto">
              <CustomDropdown
                value={selectedCategory}
                onChange={setSelectedCategory}
                options={categoriesList.map(c => ({
                  value: c,
                  label: c === 'All' ? 'All Categories' : c
                }))}
                size="sm"
                ariaLabel="Filter transactions by category"
                menuAlign="right"
                buttonClassName="bg-gray-100 hover:bg-gray-200 border-none text-[11px]"
              />
            </div>
          </div>
        </div>

        {/* Transactions List */}
        <div className="divide-y divide-[rgba(15,33,56,0.06)]">
          {filteredSpends.length > 0 ? (
            filteredSpends.map(s => {
              const isCredit = s.type === 'credit';
              return (
                <div 
                  key={s.id}
                  className="p-4 sm:px-6 hover:bg-[#FBF9F5] transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  {/* Left: Icon, Merchant, Notes & Tags */}
                  <div className="flex items-start sm:items-center gap-3">
                    <div className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 mt-0.5 sm:mt-0 ${
                      isCredit ? 'bg-[#ECFDF5] text-[#1F8F5C]' : 'bg-[#FFF1F2] text-[#FF6B54]'
                    }`}>
                      {isCredit ? <ArrowDownLeft className="w-4 h-4" /> : <ArrowUpRight className="w-4 h-4" />}
                    </div>

                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-bold text-sm text-[#0F2138]">
                          {s.merchant}
                        </span>
                        <span className="text-[10px] font-mono bg-gray-100 text-[#63728A] px-2 py-0.5 rounded-full">
                          {s.category}
                        </span>
                        {s.isShared && (
                          <span className="text-[10px] font-bold bg-[#2FBE7B]/15 text-[#1F8F5C] px-2 py-0.5 rounded-full flex items-center gap-1">
                            <Split className="w-2.5 h-2.5" />
                            {s.splitStatus || 'Shared'}
                          </span>
                        )}
                      </div>

                      <div className="text-xs text-[#63728A] mt-0.5 flex items-center gap-2 flex-wrap">
                        <span>{s.date}</span>
                        <span>•</span>
                        <span>{s.accountLabel || 'Bank'}</span>
                        <span>•</span>
                        <span>{s.paymentMode}</span>
                        {s.notes && (
                          <>
                            <span>•</span>
                            <span className="text-[#4B5970] italic">"{s.notes}"</span>
                          </>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Right: Amount & Split Action */}
                  <div className="flex items-center justify-between sm:justify-end gap-3 shrink-0 ml-12 sm:ml-0">
                    <div className="text-right">
                      <div className={`font-mono text-base font-bold ${
                        isCredit ? 'text-[#1F8F5C]' : 'text-[#0F2138]'
                      }`}>
                        {isCredit ? '+' : '-'}{formatAmount(s.amount)}
                      </div>
                      {s.isShared && s.myShare && (
                        <div className="text-[10px] text-[#63728A]">
                          My share: <span className="font-bold font-mono text-[#0F2138]">{formatAmount(s.myShare)}</span>
                        </div>
                      )}
                    </div>

                    {/* Action buttons */}
                    <div className="flex items-center gap-1">
                      {/* 1-Click Split Spend Button */}
                      {!isCredit && (
                        <button
                          onClick={() => {
                            setQuickSplitSpend(s);
                          }}
                          className={`flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer shadow-2xs ${
                            s.isShared 
                              ? 'bg-[#2FBE7B]/15 hover:bg-[#2FBE7B]/25 text-[#1F8F5C]' 
                              : 'bg-[#0F2138] hover:bg-[#16324F] text-white'
                          }`}
                          title="Split this bill with friends or convert to SubSplit Vault"
                        >
                          <Split className="w-3 h-3" />
                          <span>{s.isShared ? 'Split Again' : 'Split'}</span>
                        </button>
                      )}

                      <button
                        onClick={() => handleDeleteTransaction(s.id)}
                        className="p-1.5 rounded-full text-gray-400 hover:text-[#DC2626] hover:bg-gray-100 transition-colors cursor-pointer"
                        title="Delete spend entry"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })
          ) : (
            <div className="text-center py-12 px-4 space-y-3">
              <div className="w-12 h-12 rounded-full bg-gray-100 text-gray-400 flex items-center justify-center mx-auto">
                <Search className="w-5 h-5" />
              </div>
              <p className="text-xs text-[#63728A]">
                No transactions found matching your search or filters.
              </p>
              <button
                onClick={() => {
                  setSearchQuery('');
                  setSelectedCategory('All');
                  setSelectedAccount('All');
                  setTypeFilter('all');
                }}
                className="text-xs font-bold text-[#1F8F5C] hover:underline cursor-pointer"
              >
                Reset All Filters
              </button>
            </div>
          )}
        </div>
      </div>

      {/* --- Bank SMS import modal --- */}
      {isSmsParserOpen && (
        <SmsImportModal
          isOpen={isSmsParserOpen}
          onClose={() => setIsSmsParserOpen(false)}
          accounts={accounts}
          onBatchIngest={handleBatchIngestSms}
          onShowToast={onShowToast}
        />
      )}

      {/* --- 2. ADD MANUAL TRANSACTION MODAL --- */}
      {isAddTxnOpen && (
        <ModalPortal>
          <div 
            className="fixed inset-0 z-[9999] flex items-center justify-center p-3 sm:p-4 subsplit-modal-backdrop animate-fadeIn"
            role="dialog"
            aria-modal="true"
            onClick={(e) => {
              if (e.target === e.currentTarget) setIsAddTxnOpen(false);
            }}
          >
          <div className="bg-[#FBF9F5] rounded-[24px] max-w-lg w-full max-h-[92vh] flex flex-col shadow-2xl overflow-hidden border border-[rgba(15,33,56,0.15)] animate-scaleUp">
            {/* Header */}
            <div className="bg-[#16324F] text-white p-5 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-full bg-[#2FBE7B] text-[#0F2138] flex items-center justify-center font-bold">
                  <Plus className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-heading text-lg font-bold">
                    Add Spend Transaction
                  </h3>
                  <p className="text-xs text-[#94A3B8]">
                    Record manual expense, bill, or income credit
                  </p>
                </div>
              </div>
              <button
                onClick={() => setIsAddTxnOpen(false)}
                className="p-1.5 rounded-full hover:bg-white/10 text-white/80 hover:text-white transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Form Body */}
            <form onSubmit={handleCreateTransaction} className="p-5 sm:p-6 space-y-4 overflow-y-auto max-h-[70vh]">
              {/* Type Switch */}
              <div className="grid grid-cols-2 gap-2 p-1 bg-gray-200/60 rounded-xl">
                <button
                  type="button"
                  onClick={() => setNewTxn({ ...newTxn, type: 'debit' })}
                  className={`py-1.5 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                    newTxn.type === 'debit' ? 'bg-[#0F2138] text-white shadow-xs' : 'text-[#4B5970]'
                  }`}
                >
                  Expense (Debit)
                </button>
                <button
                  type="button"
                  onClick={() => setNewTxn({ ...newTxn, type: 'credit', category: 'Income' })}
                  className={`py-1.5 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                    newTxn.type === 'credit' ? 'bg-[#1F8F5C] text-white shadow-xs' : 'text-[#4B5970]'
                  }`}
                >
                  Income (Credit)
                </button>
              </div>

              {/* Merchant & Amount */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-[#0F2138]">Merchant / Payee *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Swiggy, Uber, Zara"
                    value={newTxn.merchant}
                    onChange={(e) => setNewTxn({ ...newTxn, merchant: e.target.value })}
                    className="w-full text-xs bg-white border border-[rgba(15,33,56,0.15)] rounded-xl p-2.5 focus:outline-none focus:ring-2 focus:ring-[#0F2138]"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-[#0F2138]">Amount (₹) *</label>
                  <input
                    type="number"
                    required
                    min="1"
                    placeholder="e.g. 849"
                    value={newTxn.amount}
                    onChange={(e) => setNewTxn({ ...newTxn, amount: e.target.value })}
                    className="w-full text-xs font-mono bg-white border border-[rgba(15,33,56,0.15)] rounded-xl p-2.5 focus:outline-none focus:ring-2 focus:ring-[#0F2138]"
                  />
                </div>
              </div>

              {/* Category & Account */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-[#0F2138]">Category</label>
                  <CustomDropdown
                    value={newTxn.category}
                    onChange={(val) => setNewTxn({ ...newTxn, category: val })}
                    options={categoriesList.filter(c => c !== 'All').map(c => ({ value: c, label: c }))}
                    fullWidth={true}
                    size="sm"
                    buttonClassName="w-full text-xs bg-white border border-[rgba(15,33,56,0.15)] rounded-xl p-2.5"
                    menuClassName="w-full"
                    menuAlign="left"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-[#0F2138]">Bank Account / Card</label>
                  <CustomDropdown
                    value={newTxn.accountId}
                    onChange={(val) => setNewTxn({ ...newTxn, accountId: val })}
                    options={accounts.map(a => ({ value: a.id, label: `${a.name} (${a.accountNumber})` }))}
                    fullWidth={true}
                    size="sm"
                    buttonClassName="w-full text-xs bg-white border border-[rgba(15,33,56,0.15)] rounded-xl p-2.5"
                    menuClassName="w-full"
                    menuAlign="left"
                  />
                </div>
              </div>

              {/* Date & Mode */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-[#0F2138]">Date</label>
                  <input
                    type="date"
                    value={newTxn.date}
                    onChange={(e) => setNewTxn({ ...newTxn, date: e.target.value })}
                    className="w-full text-xs bg-white border border-[rgba(15,33,56,0.15)] rounded-xl p-2.5 focus:outline-none focus:ring-2 focus:ring-[#0F2138]"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-[#0F2138]">Payment Mode</label>
                  <CustomDropdown
                    value={newTxn.paymentMode}
                    onChange={(val) => setNewTxn({ ...newTxn, paymentMode: val })}
                    options={[
                      { value: 'UPI', label: 'UPI (GPay / PhonePe / Paytm)' },
                      { value: 'Credit Card', label: 'Credit Card' },
                      { value: 'Debit Card', label: 'Debit Card' },
                      { value: 'Net Banking', label: 'Net Banking' },
                      { value: 'Cash', label: 'Cash' }
                    ]}
                    fullWidth={true}
                    size="sm"
                    buttonClassName="w-full text-xs bg-white border border-[rgba(15,33,56,0.15)] rounded-xl p-2.5"
                    menuClassName="w-full"
                    menuAlign="left"
                  />
                </div>
              </div>

              {/* Shared with Roommates / Friends Toggle */}
              {newTxn.type === 'debit' && (
                <div className="p-3 bg-white rounded-xl border border-[rgba(15,33,56,0.12)] space-y-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="text-xs font-bold text-[#0F2138] block">
                        Split with roommates or friends?
                      </span>
                      <span className="text-[11px] text-[#63728A]">
                        Mark this spend to calculate individual member shares
                      </span>
                    </div>
                    <input
                      type="checkbox"
                      checked={newTxn.isShared}
                      onChange={(e) => setNewTxn({ ...newTxn, isShared: e.target.checked })}
                      className="w-4 h-4 accent-[#2FBE7B] cursor-pointer"
                    />
                  </div>

                  {newTxn.isShared && (
                    <div className="pt-2 border-t border-gray-100 flex items-center justify-between text-xs">
                      <span className="text-[#4B5970]">Number of members:</span>
                      <div className="flex items-center gap-2">
                        {[2, 3, 4, 5].map(n => (
                          <button
                            key={n}
                            type="button"
                            onClick={() => setNewTxn({ ...newTxn, shareCount: n })}
                            className={`w-7 h-7 rounded-full text-xs font-bold transition-colors cursor-pointer ${
                              newTxn.shareCount === n ? 'bg-[#0F2138] text-white' : 'bg-gray-100 text-[#4B5970] hover:bg-gray-200'
                            }`}
                          >
                            {n}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Notes */}
              <div className="space-y-1">
                <label className="text-xs font-bold text-[#0F2138]">Notes / Reason (optional)</label>
                <input
                  type="text"
                  placeholder="e.g. Dinner with Rohan, office commute"
                  value={newTxn.notes}
                  onChange={(e) => setNewTxn({ ...newTxn, notes: e.target.value })}
                  className="w-full text-xs bg-white border border-[rgba(15,33,56,0.15)] rounded-xl p-2.5 focus:outline-none focus:ring-2 focus:ring-[#0F2138]"
                />
              </div>

              {/* Submit Buttons */}
              <div className="pt-2 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsAddTxnOpen(false)}
                  className="px-4 py-2 text-xs font-semibold text-[#4B5970] hover:text-[#0F2138] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 text-xs font-bold bg-[#0F2138] hover:bg-[#16324F] text-white rounded-full transition-colors cursor-pointer shadow-sm"
                >
                  Save Transaction
                </button>
              </div>
            </form>
          </div>
        </div>
      </ModalPortal>
      )}

      {/* --- 3. ADJUST CATEGORY BUDGETS MODAL --- */}
      {isBudgetModalOpen && (
        <ModalPortal>
          <div 
            className="fixed inset-0 z-[9999] flex items-center justify-center p-3 sm:p-4 subsplit-modal-backdrop animate-fadeIn"
            role="dialog"
            aria-modal="true"
            onClick={(e) => {
              if (e.target === e.currentTarget) setIsBudgetModalOpen(false);
            }}
          >
          <div className="bg-[#FBF9F5] rounded-[24px] max-w-md w-full max-h-[92vh] flex flex-col shadow-2xl overflow-hidden border border-[rgba(15,33,56,0.15)] animate-scaleUp">
            {/* Header */}
            <div className="bg-[#16324F] text-white p-5 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-full bg-[#2FBE7B] text-[#0F2138] flex items-center justify-center font-bold">
                  <Sliders className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-heading text-lg font-bold">
                    Category Spending Limits
                  </h3>
                  <p className="text-xs text-[#94A3B8]">
                    Configure monthly expense ceiling per category
                  </p>
                </div>
              </div>
              <button
                onClick={() => setIsBudgetModalOpen(false)}
                className="p-1.5 rounded-full hover:bg-white/10 text-white/80 hover:text-white transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Content */}
            <div className="p-5 sm:p-6 space-y-3 overflow-y-auto max-h-[60vh]">
              {Object.keys(editingBudgets).map(cat => (
                <div key={cat} className="flex items-center justify-between gap-3 bg-white p-2.5 rounded-xl border border-[rgba(15,33,56,0.08)]">
                  <span className="text-xs font-bold text-[#0F2138]">{cat}</span>
                  <div className="flex items-center gap-1.5">
                    <span className="text-xs text-[#63728A] font-mono">₹</span>
                    <input
                      type="number"
                      min="0"
                      step="500"
                      value={editingBudgets[cat]}
                      onChange={(e) => setEditingBudgets({ ...editingBudgets, [cat]: Number(e.target.value) || 0 })}
                      className="w-24 text-xs font-mono font-bold bg-[#F5F3EC] border border-[rgba(15,33,56,0.12)] rounded-lg p-1.5 text-right outline-none focus:border-[#0F2138]"
                    />
                  </div>
                </div>
              ))}
            </div>

            {/* Footer */}
            <div className="p-4 bg-white border-t border-[rgba(15,33,56,0.08)] flex items-center justify-end gap-2">
              <button
                onClick={() => setIsBudgetModalOpen(false)}
                className="px-4 py-2 text-xs font-semibold text-[#4B5970] hover:text-[#0F2138] cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={handleSaveBudgets}
                className="px-5 py-2 text-xs font-bold bg-[#0F2138] hover:bg-[#16324F] text-white rounded-full transition-colors cursor-pointer shadow-sm"
              >
                Save Budget Limits
              </button>
            </div>
          </div>
        </div>
      </ModalPortal>
      )}

      {/* --- 4. PRE-POPULATED QUICK BILL SPLITTER MODAL --- */}
      {quickSplitSpend && (
        <QuickSplitModal
          isOpen={!!quickSplitSpend}
          onClose={() => setQuickSplitSpend(null)}
          onShowToast={onShowToast}
          initialTitle={quickSplitSpend.merchant}
          initialTotalCost={quickSplitSpend.amount}
          onLaunchVault={(vaultData) => {
            // Mark original transaction as shared and link to vault
            vaultService.updateSpendTransaction(quickSplitSpend.id, {
              isShared: true,
              splitStatus: 'Converted to SubSplit Vault',
              notes: `${quickSplitSpend.notes || ''} (Converted to Vault)`.trim()
            });
            refreshData();
            setQuickSplitSpend(null);
            if (onOpenCreateModal) {
              onOpenCreateModal(vaultData);
            }
          }}
        />
      )}
    </div>
  );
}
