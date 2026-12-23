import React, { useState } from 'react';
import { 
  Calendar as CalendarIcon, 
  ChevronLeft, 
  ChevronRight, 
  Clock, 
  Download, 
  ExternalLink, 
  CheckCircle2, 
  AlertCircle, 
  List, 
  Grid, 
  MessageSquareShare, 
  ArrowRight,
  ShieldCheck
} from 'lucide-react';
import { useCurrency } from '../context/CurrencyContext';
import { downloadAllVaultsIcs, downloadVaultIcs, getVaultRenewalDate, calculateVaultDaysLeft } from '../utils/calendar';

export default function CalendarView({ 
  vaults = [], 
  onSelectVault, 
  onShowToast 
}) {
  const { formatAmount } = useCurrency();
  const [currentDate, setCurrentDate] = useState(() => new Date()); // Dynamic current date
  const [viewMode, setViewMode] = useState('grid'); // 'grid' | 'list'
  const [selectedVault, setSelectedVault] = useState(null);

  const realToday = new Date();
  const realYear = realToday.getFullYear();
  const realMonth = realToday.getMonth();
  const realDay = realToday.getDate();

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  const monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];

  // Calendar math
  const firstDayIndex = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const daysInPrevMonth = new Date(year, month, 0).getDate();

  const handlePrevMonth = () => {
    setCurrentDate(new Date(year, month - 1, 1));
    setSelectedVault(null);
  };

  const handleNextMonth = () => {
    setCurrentDate(new Date(year, month + 1, 1));
    setSelectedVault(null);
  };

  const handleToday = () => {
    setCurrentDate(new Date());
    setSelectedVault(null);
  };

  // Map vaults to calendar renewal dates using unified calendar utilities
  const scheduledVaults = vaults.map((v) => {
    const renewalDate = getVaultRenewalDate(v);
    const renewalMetrics = calculateVaultDaysLeft(v);
    return {
      ...v,
      daysLeft: renewalMetrics.daysLeft,
      daysLeftText: renewalMetrics.daysLeftText,
      formattedRenewalDate: renewalMetrics.formattedDate,
      isWarning: renewalMetrics.isWarning,
      scheduledDate: renewalDate,
      renewalDay: renewalDate.getDate(),
      renewalMonth: renewalDate.getMonth(),
      renewalYear: renewalDate.getFullYear()
    };
  });

  // Calculate monthly stats
  const monthlyVaults = scheduledVaults.filter(
    v => v.renewalMonth === month && v.renewalYear === year
  );
  const totalMonthlyCost = monthlyVaults.reduce((sum, v) => sum + (Number(v.totalCost) || 0), 0);
  const totalCollectedInMonth = monthlyVaults.reduce((sum, v) => {
    return sum + (v.members || []).reduce((mSum, m) => mSum + (Number(m.amountPaid) || 0), 0);
  }, 0);

  // Group events by day of month
  const eventsByDay = {};
  monthlyVaults.forEach(v => {
    const day = v.renewalDay;
    if (!eventsByDay[day]) eventsByDay[day] = [];
    eventsByDay[day].push(v);
  });

  // Generate calendar days
  const calendarCells = [];
  // Previous month trailing days
  for (let i = firstDayIndex - 1; i >= 0; i--) {
    const prevD = daysInPrevMonth - i;
    const prevDate = new Date(year, month - 1, prevD);
    const prevVaults = scheduledVaults.filter(
      v => v.renewalMonth === prevDate.getMonth() && v.renewalYear === prevDate.getFullYear() && v.renewalDay === prevD
    );
    calendarCells.push({
      dayNumber: prevD,
      isCurrentMonth: false,
      date: prevDate,
      vaultsOnDay: prevVaults
    });
  }
  // Current month days
  for (let d = 1; d <= daysInMonth; d++) {
    calendarCells.push({
      dayNumber: d,
      isCurrentMonth: true,
      date: new Date(year, month, d),
      isToday: year === realYear && month === realMonth && d === realDay,
      vaultsOnDay: eventsByDay[d] || []
    });
  }
  // Next month leading days to complete the 35 or 42 grid
  const remainingCells = 35 - calendarCells.length;
  const paddingCount = remainingCells >= 0 ? remainingCells : (42 - calendarCells.length);
  for (let d = 1; d <= paddingCount; d++) {
    const nextDate = new Date(year, month + 1, d);
    const nextVaults = scheduledVaults.filter(
      v => v.renewalMonth === nextDate.getMonth() && v.renewalYear === nextDate.getFullYear() && v.renewalDay === d
    );
    calendarCells.push({
      dayNumber: d,
      isCurrentMonth: false,
      date: nextDate,
      vaultsOnDay: nextVaults
    });
  }

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Top Header Card */}
      <div 
        className="bg-white rounded-[22px] p-6 sm:p-7 shadow-sm border border-[rgba(15,33,56,0.1)] space-y-4"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-full bg-[#0F2138] text-white flex items-center justify-center shadow-xs">
                <CalendarIcon className="w-4 h-4 text-[#2FBE7B]" />
              </div>
              <div>
                <h2 className="font-heading text-xl sm:text-2xl font-bold text-[#0F2138] tracking-tight">
                  Subscription Renewal Calendar
                </h2>
                <p className="text-xs text-[#63728A] font-medium">
                  Track recurring cycle dates, member escrow funding, and renewal deadlines
                </p>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 flex-wrap self-start sm:self-auto">
            {/* View Mode Toggle */}
            <div className="flex items-center bg-[#F5F3EC] p-1 rounded-full text-xs font-semibold">
              <button
                onClick={() => setViewMode('grid')}
                className={`px-3 py-1 rounded-full transition-all cursor-pointer flex items-center gap-1 ${
                  viewMode === 'grid'
                    ? 'bg-[#0F2138] text-white shadow-xs'
                    : 'text-[#63728A] hover:text-[#0F2138]'
                }`}
                title="Calendar month grid view"
              >
                <Grid className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Grid</span>
              </button>
              <button
                onClick={() => setViewMode('list')}
                className={`px-3 py-1 rounded-full transition-all cursor-pointer flex items-center gap-1 ${
                  viewMode === 'list'
                    ? 'bg-[#0F2138] text-white shadow-xs'
                    : 'text-[#63728A] hover:text-[#0F2138]'
                }`}
                title="Chronological timeline schedule view"
              >
                <List className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Schedule</span>
              </button>
            </div>

            {/* Sync Calendar Button */}
            <button
              onClick={() => {
                downloadAllVaultsIcs(vaults);
                if (onShowToast) onShowToast('Exported complete renewal schedule (.ics) for Google/Apple/Outlook Calendar!');
              }}
              className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white hover:bg-gray-50 border border-[rgba(15,33,56,0.12)] text-[#0F2138] text-xs font-semibold shadow-2xs transition-all cursor-pointer"
              title="Download RFC 5545 .ics file for calendar sync"
            >
              <Download className="w-3.5 h-3.5 text-[#2FBE7B]" />
              <span>Sync All (.ics)</span>
            </button>
          </div>
        </div>

        {/* Month Navigation & Metrics Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-3 border-t border-[rgba(15,33,56,0.06)]">
          <div className="flex items-center gap-3">
            <h3 className="font-heading text-lg font-bold text-[#0F2138]">
              {monthNames[month]} {year}
            </h3>

            <div className="flex items-center gap-1">
              <button
                onClick={handlePrevMonth}
                className="p-1.5 rounded-full hover:bg-gray-100 text-[#63728A] hover:text-[#0F2138] transition-colors cursor-pointer"
                aria-label="Previous month"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                onClick={handleToday}
                className="px-2.5 py-0.5 rounded-full bg-[#F5F3EC] hover:bg-[#E8E6DF] text-[#0F2138] text-[11px] font-semibold transition-colors cursor-pointer"
              >
                Today
              </button>
              <button
                onClick={handleNextMonth}
                className="p-1.5 rounded-full hover:bg-gray-100 text-[#63728A] hover:text-[#0F2138] transition-colors cursor-pointer"
                aria-label="Next month"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="flex items-center gap-3 text-xs flex-wrap">
            <span className="text-[#63728A]">
              Renewals: <strong className="text-[#0F2138]">{monthlyVaults.length}</strong>
            </span>
            <span className="text-[#63728A]">•</span>
            <span className="text-[#63728A]">
              Monthly Commitments: <strong className="text-[#0F2138]">{formatAmount(totalMonthlyCost)}</strong>
            </span>
            <span className="text-[#63728A]">•</span>
            <span className="text-[#1F8F5C] font-semibold">
              Escrow Funded: {formatAmount(totalCollectedInMonth)}
            </span>
          </div>
        </div>
      </div>

      {/* Grid Mode */}
      {viewMode === 'grid' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Calendar Grid Container */}
          <div className="lg:col-span-8 bg-white rounded-[22px] p-4 sm:p-6 shadow-sm border border-[rgba(15,33,56,0.1)]">
            {/* Weekday headers */}
            <div className="grid grid-cols-7 gap-1 text-center font-bold text-[11px] text-[#63728A] uppercase tracking-wider pb-2 border-b border-[rgba(15,33,56,0.06)]">
              <span>Sun</span>
              <span>Mon</span>
              <span>Tue</span>
              <span>Wed</span>
              <span>Thu</span>
              <span>Fri</span>
              <span>Sat</span>
            </div>

            {/* Day Cells */}
            <div className="grid grid-cols-7 gap-1.5 pt-2">
              {calendarCells.map((cell, idx) => {
                const hasEvents = cell.vaultsOnDay && cell.vaultsOnDay.length > 0;
                return (
                  <div
                    key={idx}
                    onClick={() => {
                      if (hasEvents) {
                        setSelectedVault(cell.vaultsOnDay[0]);
                      } else {
                        setSelectedVault(null);
                      }
                    }}
                    className={`min-h-[82px] sm:min-h-[96px] p-1.5 rounded-xl border flex flex-col justify-between transition-all cursor-pointer ${
                      cell.isCurrentMonth
                        ? 'bg-white border-[rgba(15,33,56,0.08)] hover:border-[rgba(15,33,56,0.2)]'
                        : 'bg-gray-50/60 border-transparent opacity-40'
                    } ${cell.isToday ? 'ring-2 ring-[#0F2138] bg-blue-50/20' : ''}`}
                  >
                    <div className="flex items-center justify-between">
                      <span className={`text-xs font-mono font-semibold ${
                        cell.isToday
                          ? 'w-5 h-5 rounded-full bg-[#0F2138] text-white flex items-center justify-center font-bold'
                          : 'text-[#0F2138]'
                      }`}>
                        {cell.dayNumber}
                      </span>
                      {hasEvents && (
                        <span className="w-1.5 h-1.5 rounded-full bg-[#2FBE7B]" />
                      )}
                    </div>

                    {/* Subscription Pills on this day */}
                    <div className="space-y-1 mt-1">
                      {cell.vaultsOnDay?.map((v) => {
                        const isSelected = selectedVault?.id === v.id;
                        const isFull = v.progressPercent === 100;
                        return (
                          <div
                            key={v.id}
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelectedVault(v);
                            }}
                            className={`p-1 rounded-md text-[10px] font-bold truncate transition-all cursor-pointer shadow-2xs ${
                              isSelected
                                ? 'bg-[#0F2138] text-white ring-1 ring-black'
                                : isFull
                                ? 'bg-[#ECFDF5] text-[#1F8F5C] hover:bg-[#D1FAE5] border border-[#A7F3D0]'
                                : 'bg-[#FFFBEB] text-[#B45309] hover:bg-[#FEF3C7] border border-[#FDE68A]'
                            }`}
                            title={`${v.name} • ${formatAmount(v.totalCost)} (Click to view details)`}
                          >
                            <span className="block truncate">{v.name}</span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Selected Vault Detail Sidebar */}
          <div className="lg:col-span-4 space-y-4">
            {selectedVault ? (
              <div className="bg-white rounded-[22px] p-5 sm:p-6 shadow-sm border border-[rgba(15,33,56,0.1)] space-y-4 animate-scaleUp">
                <div className="flex items-center justify-between pb-3 border-b border-[rgba(15,33,56,0.08)]">
                  <div>
                    <span className="text-[10px] uppercase font-mono font-bold text-[#63728A] tracking-wider block">
                      Selected Renewal
                    </span>
                    <h4 className="font-heading text-lg font-bold text-[#0F2138]">
                      {selectedVault.name}
                    </h4>
                  </div>
                  <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[#0F2138] text-white">
                    {formatAmount(selectedVault.totalCost)}
                  </span>
                </div>

                <div className="space-y-2 text-xs text-[#4B5970]">
                  <div className="flex items-center justify-between">
                    <span className="text-[#63728A]">Renewal Date:</span>
                    <div className="text-right">
                      <span className="font-semibold text-[#0F2138] block">
                        {monthNames[selectedVault.renewalMonth]} {selectedVault.renewalDay}, {selectedVault.renewalYear}
                      </span>
                      {selectedVault.daysLeftText && (
                        <span className={`text-[10px] font-bold ${selectedVault.isWarning ? 'text-[#F0A93B]' : 'text-[#63728A]'}`}>
                          ({selectedVault.daysLeftText})
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-[#63728A]">Billing Cycle:</span>
                    <span className="capitalize font-semibold text-[#0F2138]">{selectedVault.period || 'month'}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-[#63728A]">Grace Period:</span>
                    <span className="font-semibold text-[#0F2138]">{selectedVault.grace_period_days || 2} days</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-[#63728A]">Members Funded:</span>
                    <span className="font-bold text-[#1F8F5C]">{selectedVault.paidFraction}</span>
                  </div>
                </div>

                {/* Member Escrow Status */}
                <div className="space-y-2 pt-2 border-t border-[rgba(15,33,56,0.06)]">
                  <span className="text-[11px] font-bold text-[#0F2138] block">Members Status:</span>
                  <div className="space-y-1.5 max-h-40 overflow-y-auto pr-1">
                    {(selectedVault.members || []).map((m) => (
                      <div key={m.id} className="flex items-center justify-between text-xs p-2 rounded-lg bg-[#F5F3EC]/60">
                        <span className="font-semibold text-[#0F2138]">{m.name}</span>
                        <span className={`text-[11px] font-bold ${m.status === 'Paid' ? 'text-[#1F8F5C]' : 'text-[#F0A93B]'}`}>
                          {m.status === 'Paid' ? `Paid (${formatAmount(m.share)})` : `Due ${formatAmount(m.share)}`}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Actions */}
                <div className="space-y-2 pt-2">
                  <button
                    onClick={() => onSelectVault(selectedVault.id)}
                    className="w-full py-2 rounded-xl bg-[#0F2138] hover:bg-[#16324F] text-white text-xs font-bold transition-all shadow-xs flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <span>Open Vault Ledger</span>
                    <ArrowRight className="w-3.5 h-3.5 text-[#2FBE7B]" />
                  </button>

                  <button
                    onClick={() => {
                      downloadVaultIcs(selectedVault);
                      if (onShowToast) onShowToast(`Downloaded .ics reminder for ${selectedVault.name}!`);
                    }}
                    className="w-full py-2 rounded-xl bg-white hover:bg-gray-50 border border-[rgba(15,33,56,0.12)] text-[#0F2138] text-xs font-semibold transition-all flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5 text-[#2FBE7B]" />
                    <span>Download .ics Calendar Event</span>
                  </button>
                </div>
              </div>
            ) : (
              <div className="bg-[#FBF9F5] rounded-[22px] p-8 text-center border border-dashed border-[rgba(15,33,56,0.12)] space-y-2 text-xs text-[#63728A]">
                <CalendarIcon className="w-8 h-8 text-[#94A3B8] mx-auto opacity-70" />
                <p className="font-bold text-[#0F2138]">Select a Subscription</p>
                <p className="text-[11px] leading-relaxed">
                  Click on any subscription chip in the calendar grid to inspect member funding and renewal details.
                </p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* List Mode */}
      {viewMode === 'list' && (
        <div className="bg-white rounded-[22px] p-6 shadow-sm border border-[rgba(15,33,56,0.1)] space-y-4">
          <h3 className="font-heading text-lg font-bold text-[#0F2138] pb-2 border-b border-[rgba(15,33,56,0.08)]">
            Chronological Renewal Schedule
          </h3>

          <div className="space-y-3">
            {scheduledVaults.length > 0 ? (
              scheduledVaults
                .sort((a, b) => a.daysLeft - b.daysLeft)
                .map((vault) => {
                  const isFull = vault.progressPercent === 100;
                  return (
                    <div
                      key={vault.id}
                      className="p-4 rounded-2xl bg-[#FBF9F5] border border-[rgba(15,33,56,0.08)] flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:border-[rgba(15,33,56,0.18)] transition-all"
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-white border border-[rgba(15,33,56,0.1)] flex flex-col items-center justify-center text-center shadow-2xs">
                          <span className="text-[10px] text-[#63728A] uppercase font-bold leading-none">
                            {monthNames[vault.renewalMonth].substring(0, 3)}
                          </span>
                          <span className="text-sm font-heading font-extrabold text-[#0F2138] leading-none mt-0.5">
                            {vault.renewalDay}
                          </span>
                        </div>

                        <div>
                          <div className="flex items-center gap-2">
                            <h4 className="font-heading text-base font-bold text-[#0F2138]">
                              {vault.name}
                            </h4>
                            <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                              isFull ? 'bg-[#ECFDF5] text-[#1F8F5C]' : 'bg-[#FFFBEB] text-[#B45309]'
                            }`}>
                              {isFull ? 'Fully Funded' : 'Pending Dues'}
                            </span>
                          </div>
                          <p className="text-xs text-[#63728A] mt-0.5">
                            {formatAmount(vault.totalCost)} / {vault.period || 'month'} • {vault.paidFraction} deposited • <span className={`font-semibold ${vault.isWarning ? 'text-[#F0A93B]' : 'text-[#0F2138]'}`}>{vault.daysLeftText}</span> ({vault.formattedRenewalDate})
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => {
                            downloadVaultIcs(vault);
                            if (onShowToast) onShowToast(`Exported .ics event for ${vault.name}!`);
                          }}
                          className="p-2 rounded-full hover:bg-white text-[#63728A] hover:text-[#0F2138] transition-colors cursor-pointer border border-transparent hover:border-gray-200"
                          title="Download calendar event (.ics)"
                        >
                          <Download className="w-4 h-4" />
                        </button>

                        <button
                          onClick={() => onSelectVault(vault.id)}
                          className="px-4 py-1.5 rounded-full bg-[#0F2138] hover:bg-[#16324F] text-white text-xs font-semibold shadow-2xs transition-all cursor-pointer flex items-center gap-1.5"
                        >
                          <span>View Ledger</span>
                          <ArrowRight className="w-3.5 h-3.5 text-[#2FBE7B]" />
                        </button>
                      </div>
                    </div>
                  );
                })
            ) : (
              <p className="text-xs text-[#63728A] text-center py-6">No scheduled renewals found.</p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
