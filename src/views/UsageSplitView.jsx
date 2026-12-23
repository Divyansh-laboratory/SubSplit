import React, { useState, useEffect } from 'react';
import UsageBar from '../components/ui/UsageBar';
import { RotateCcw, Sliders, UserPlus, Download, Check, Plus, AlertTriangle, HardDrive, Sparkles } from 'lucide-react';
import { useCurrency } from '../context/CurrencyContext';
import { vaultService } from '../api/vaultService';
import CustomDropdown from '../components/ui/CustomDropdown';

const MEMBER_COLORS = ['#2FBE7B', '#4ADE80', '#F0A93B', '#FF6B54', '#3B82F6', '#8B5CF6', '#EC4899'];

export const CLOUD_STORAGE_PLANS = [
  { id: '200gb', name: '200 GB Plan', capacityGb: 200, defaultCost: 210 },
  { id: '2tb', name: '2 TB Plan', capacityGb: 2000, defaultCost: 899 },
  { id: '5tb', name: '5 TB Plan', capacityGb: 5000, defaultCost: 1625 },
  { id: '10tb', name: '10 TB Plan', capacityGb: 10000, defaultCost: 3250 }
];

export default function UsageSplitView({ usageData = {} }) {
  const { formatAmount } = useCurrency();
  const [selectedPlanId, setSelectedPlanId] = useState(usageData?.planId || '2tb');
  const activePlan = CLOUD_STORAGE_PLANS.find(p => p.id === selectedPlanId) || CLOUD_STORAGE_PLANS[1];
  const planCapacityGb = activePlan.capacityGb;
  const totalCost = usageData?.totalCost || activePlan.defaultCost;
  
  const title = `Cloud Storage ${planCapacityGb >= 1000 ? `${planCapacityGb / 1000}TB` : `${planCapacityGb}GB`} — usage-based split`;
  const subtitle = `Total cost ${formatAmount(totalCost)} • split by GB used, not headcount`;
  
  const [members, setMembers] = useState(usageData?.members || []);
  const [isInteractive, setIsInteractive] = useState(false);
  const [isAddingUser, setIsAddingUser] = useState(false);
  const [newUserName, setNewUserName] = useState('');
  const [newUserGb, setNewUserGb] = useState('200');

  // Synchronize when usageData updates from vaultService or external state
  useEffect(() => {
    if (usageData?.members) {
      setMembers(usageData.members);
    }
    if (usageData?.planId) {
      setSelectedPlanId(usageData.planId);
    }
  }, [usageData]);

  const totalUsage = members.reduce((sum, m) => sum + (Number(m.usage) || 0), 0);
  const isOverCapacity = totalUsage > planCapacityGb;
  const excessGb = Math.max(0, totalUsage - planCapacityGb);
  const freeGb = Math.max(0, planCapacityGb - totalUsage);
  const poolUsagePercentage = Math.round((totalUsage / planCapacityGb) * 100);

  const handleUsageChange = (memberId, newUsage) => {
    const updated = members.map(m => m.id === memberId ? { ...m, usage: Math.max(0, Number(newUsage) || 0) } : m);
    setMembers(updated);
    vaultService.updateUsageData({ members: updated, planId: selectedPlanId, planCapacityGb, totalCost });
  };

  const handlePlanChange = (newPlanId) => {
    setSelectedPlanId(newPlanId);
    const plan = CLOUD_STORAGE_PLANS.find(p => p.id === newPlanId) || CLOUD_STORAGE_PLANS[1];
    vaultService.updateUsageData({ 
      members, 
      planId: newPlanId, 
      planCapacityGb: plan.capacityGb, 
      totalCost: plan.defaultCost 
    });
  };

  // Automatically scale all members proportionally so sum matches the plan capacity
  const handleFitToCapacity = () => {
    if (members.length === 0) return;
    const currentTotal = members.reduce((sum, m) => sum + (Number(m.usage) || 0), 0);
    if (currentTotal <= 0) return;

    let remaining = planCapacityGb;
    const scaled = members.map((m, idx) => {
      if (idx === members.length - 1) {
        return { ...m, usage: Math.max(10, remaining) };
      }
      const proportional = Math.max(10, Math.round((m.usage / currentTotal) * planCapacityGb));
      remaining -= proportional;
      return { ...m, usage: proportional };
    });

    setMembers(scaled);
    vaultService.updateUsageData({ members: scaled, planId: selectedPlanId, planCapacityGb, totalCost });
  };

  const handleReset = () => {
    const default2TbMembers = [
      { id: 'u1', name: 'Aanya', usage: 960, color: '#2FBE7B' },
      { id: 'u2', name: 'Rohan', usage: 580, color: '#4ADE80' },
      { id: 'u3', name: 'Saanvi', usage: 280, color: '#F0A93B' },
      { id: 'u4', name: 'Kabir', usage: 180, color: '#FF6B54' }
    ];
    setMembers(default2TbMembers);
    setSelectedPlanId('2tb');
    setIsInteractive(false);
    vaultService.updateUsageData({ 
      members: default2TbMembers, 
      planId: '2tb', 
      planCapacityGb: 2000, 
      totalCost: 899 
    });
  };

  const handleAddMember = (e) => {
    e.preventDefault();
    if (!newUserName.trim()) return;

    const newMember = {
      id: `u-${Date.now()}`,
      name: newUserName.trim(),
      usage: Math.max(10, Number(newUserGb) || 100),
      color: MEMBER_COLORS[members.length % MEMBER_COLORS.length]
    };

    const updated = [...members, newMember];
    setMembers(updated);
    vaultService.updateUsageData({ members: updated, planId: selectedPlanId, planCapacityGb, totalCost });
    setNewUserName('');
    setNewUserGb('200');
    setIsAddingUser(false);
  };

  const handleRemoveMember = (id) => {
    if (members.length <= 1) return;
    const updated = members.filter(m => m.id !== id);
    setMembers(updated);
    vaultService.updateUsageData({ members: updated, planId: selectedPlanId, planCapacityGb, totalCost });
  };

  const handleExportCsv = () => {
    const headers = ['Member Name', 'Usage (GB)', 'Share of Pool', 'Share of Plan', 'Monthly Cost'];
    const rows = members.map(m => {
      const poolPct = Math.round((m.usage / Math.max(1, totalUsage)) * 100);
      const planPct = Math.round((m.usage / planCapacityGb) * 100);
      const cost = Math.round((m.usage / Math.max(1, totalUsage)) * totalCost);
      return [`"${m.name}"`, m.usage, `"${poolPct}%"`, `"${planPct}%"`, `"${cost}"`];
    });

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `usage_split_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Main Container Card */}
      <div 
        className="bg-white rounded-[22px] p-6 sm:p-8 space-y-6 shadow-sm border border-[rgba(15,33,56,0.10)]"
      >
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-3 border-b border-[rgba(15,33,56,0.08)] gap-3">
          <div>
            <div className="flex items-center gap-2">
              <h2 className="font-heading text-2xl sm:text-3xl font-bold text-[#0F2138] tracking-tight">
                {title}
              </h2>
              {/* Plan Tier Selector Dropdown */}
              <CustomDropdown
                value={selectedPlanId}
                onChange={handlePlanChange}
                options={CLOUD_STORAGE_PLANS.map(p => ({
                  value: p.id,
                  label: `${p.name} (${formatAmount(p.defaultCost)}/mo)`
                }))}
                size="sm"
                ariaLabel="Change cloud storage plan size"
                menuAlign="left"
                buttonClassName="bg-gray-100 hover:bg-gray-200 border-none text-xs font-bold"
              />
            </div>
            <p className="text-xs sm:text-sm text-[#63728A] font-medium mt-1">
              {subtitle} • Capacity: <strong>{planCapacityGb} GB</strong>
            </p>
          </div>

          <div className="flex items-center gap-2 self-start sm:self-auto flex-wrap">
            <button
              onClick={() => setIsAddingUser(!isAddingUser)}
              className="text-xs font-semibold px-3 py-1.5 rounded-full border border-[rgba(15,33,56,0.12)] bg-white hover:bg-gray-50 text-[#0F2138] transition-all cursor-pointer flex items-center gap-1.5 shadow-2xs"
            >
              <UserPlus className="w-3.5 h-3.5 text-[#2FBE7B]" />
              <span>Add Member</span>
            </button>

            <button
              onClick={handleExportCsv}
              className="text-xs font-semibold px-3 py-1.5 rounded-full border border-[rgba(15,33,56,0.12)] bg-white hover:bg-gray-50 text-[#0F2138] transition-all cursor-pointer flex items-center gap-1.5 shadow-2xs"
              title="Download pro-rata CSV breakdown"
            >
              <Download className="w-3.5 h-3.5 text-[#3B82F6]" />
              <span className="hidden sm:inline">Export CSV</span>
            </button>

            {isInteractive && (
              <button
                onClick={handleReset}
                className="text-xs font-semibold text-[#63728A] hover:text-[#0F2138] bg-[#F5F3EC] hover:bg-[#E8E6DF] px-3 py-1.5 rounded-full border border-[rgba(15,33,56,0.08)] transition-colors cursor-pointer flex items-center gap-1.5"
                title="Reset to 2TB default allocations (960GB, 580GB, 280GB, 180GB)"
              >
                <RotateCcw className="w-3 h-3 text-[#63728A]" />
                <span>Reset to 2TB</span>
              </button>
            )}

            <button
              onClick={() => setIsInteractive(!isInteractive)}
              className={`text-xs font-semibold px-3.5 py-1.5 rounded-full border transition-all cursor-pointer flex items-center gap-1.5 ${
                isInteractive
                  ? 'bg-[#0F2138] text-white border-[#0F2138] shadow-xs'
                  : 'bg-[#F5F3EC] text-[#0F2138] border-[rgba(15,33,56,0.08)] hover:bg-[#E8E6DF]'
              }`}
            >
              <span className={`w-2 h-2 rounded-full ${isInteractive ? 'bg-[#2FBE7B] animate-pulse' : 'bg-[#63728A]'}`} />
              <span>{isInteractive ? 'Tuning Active' : 'Adjust Usage'}</span>
            </button>
          </div>
        </div>

        {/* --- OVERALL POOL STORAGE CAPACITY METER --- */}
        <div className="bg-[#F9F8F5] rounded-xl p-4 border border-[rgba(15,33,56,0.08)] space-y-2.5">
          <div className="flex items-center justify-between flex-wrap gap-2 text-xs">
            <div className="flex items-center gap-2">
              <HardDrive className="w-4 h-4 text-[#0F2138]" />
              <span className="font-bold text-[#0F2138]">Total Plan Allocation:</span>
              <span className="font-mono text-[#4B5970] font-bold">
                {totalUsage} GB / {planCapacityGb} GB
              </span>
              <span className="text-[11px] text-[#63728A]">
                ({poolUsagePercentage}% quota used)
              </span>
            </div>

            <div>
              {isOverCapacity ? (
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-[#DC2626] bg-red-100 px-2.5 py-0.5 rounded-full flex items-center gap-1">
                    <AlertTriangle className="w-3 h-3" />
                    Overallocated by {excessGb} GB
                  </span>
                  <button
                    onClick={handleFitToCapacity}
                    className="text-xs font-bold bg-[#0F2138] text-white hover:bg-[#16324F] px-3 py-1 rounded-full transition-colors cursor-pointer shadow-2xs flex items-center gap-1"
                  >
                    <Sparkles className="w-3 h-3 text-[#2FBE7B]" />
                    <span>Fit to {planCapacityGb >= 1000 ? `${planCapacityGb / 1000}TB` : `${planCapacityGb}GB`}</span>
                  </button>
                </div>
              ) : (
                <span className="text-xs font-bold text-[#1F8F5C] bg-green-100 px-2.5 py-0.5 rounded-full">
                  {freeGb} GB Unallocated Free Space
                </span>
              )}
            </div>
          </div>

          {/* Segmented Progress Bar */}
          <div className="w-full h-3.5 bg-gray-200 rounded-full overflow-hidden flex">
            {members.map(m => {
              const segWidth = Math.min(100, Math.round((m.usage / planCapacityGb) * 100));
              return (
                <div 
                  key={m.id}
                  style={{ width: `${segWidth}%`, backgroundColor: m.color }}
                  className="h-full transition-all duration-300"
                  title={`${m.name}: ${m.usage} GB (${segWidth}% of plan)`}
                />
              );
            })}
            {isOverCapacity && (
              <div 
                style={{ width: `${Math.min(100, Math.round((excessGb / planCapacityGb) * 100))}%` }}
                className="h-full bg-[#DC2626] animate-pulse"
                title={`Excess storage: ${excessGb} GB above plan!`}
              />
            )}
          </div>

          {/* Member Color Legend */}
          <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-[11px] text-[#63728A]">
            <div className="flex flex-wrap items-center gap-3">
              {members.map(m => (
                <div key={m.id} className="flex items-center gap-1">
                  <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: m.color }} />
                  <span className="font-semibold text-[#0F2138]">{m.name}:</span>
                  <span className="font-mono text-[#4B5970]">{m.usage} GB</span>
                </div>
              ))}
              {!isOverCapacity && freeGb > 0 && (
                <div className="flex items-center gap-1">
                  <span className="w-2.5 h-2.5 rounded-full bg-gray-300 shrink-0" />
                  <span className="font-medium text-[#63728A]">Free:</span>
                  <span className="font-mono">{freeGb} GB</span>
                </div>
              )}
            </div>

            {isOverCapacity && (
              <span className="text-[11px] text-[#DC2626] font-semibold">
                ⚠️ Plan limit is {planCapacityGb} GB. Cloud storage rejects writes if quota is exceeded.
              </span>
            )}
          </div>
        </div>

        {/* Inline Add Member Form */}
        {isAddingUser && (
          <form onSubmit={handleAddMember} className="bg-[#F5F3EC] rounded-xl p-4 animate-fadeIn border border-[rgba(15,33,56,0.08)]">
            <span className="font-bold text-xs text-[#0F2138] block mb-2">Add Member to Usage Pool</span>
            <div className="flex flex-col sm:flex-row items-center gap-3">
              <input
                type="text"
                required
                placeholder="Member name (e.g. Vikram)"
                value={newUserName}
                onChange={(e) => setNewUserName(e.target.value)}
                className="flex-1 text-xs bg-white border border-[rgba(15,33,56,0.15)] rounded-lg px-3 py-2 outline-none focus:border-[#0F2138]"
              />
              <div className="flex items-center gap-1 w-full sm:w-auto">
                <input
                  type="number"
                  min="10"
                  max={planCapacityGb}
                  step="10"
                  value={newUserGb}
                  onChange={(e) => setNewUserGb(e.target.value)}
                  className="w-24 text-xs font-mono bg-white border border-[rgba(15,33,56,0.15)] rounded-lg px-2 py-2 outline-none focus:border-[#0F2138]"
                />
                <span className="text-xs text-[#63728A]">GB</span>
              </div>
              <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
                <button
                  type="submit"
                  className="px-4 py-2 bg-[#0F2138] text-white rounded-lg text-xs font-semibold hover:bg-[#16324F] transition-colors cursor-pointer"
                >
                  Confirm
                </button>
                <button
                  type="button"
                  onClick={() => setIsAddingUser(false)}
                  className="px-3 py-1.5 text-xs text-[#63728A] hover:text-[#0F2138] cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            </div>
          </form>
        )}

        {/* Proportional Usage Bars */}
        <div className="space-y-4 pt-1">
          {members.map((member) => (
            <div key={member.id}>
              <UsageBar
                name={member.name}
                usage={member.usage}
                totalUsage={totalUsage}
                totalCost={totalCost}
                planCapacityGb={planCapacityGb}
                maxSlider={planCapacityGb}
                color={member.color}
                unit="GB"
                isInteractive={isInteractive}
                onUsageChange={(val) => handleUsageChange(member.id, val)}
                onRemove={isInteractive && members.length > 1 ? () => handleRemoveMember(member.id) : undefined}
              />
            </div>
          ))}
        </div>

        {/* Pro-Rata Formula Banner */}
        <div className="bg-[#0F2138] rounded-xl p-4 sm:p-5 text-xs sm:text-sm text-white shadow-xs flex items-center justify-between gap-4 flex-wrap">
          <p className="leading-relaxed">
            Your share = <span className="text-[#2FBE7B] font-semibold">(your usage ÷ group usage) × total cost</span> — recalculated automatically every cycle.
          </p>

          <span className="font-mono text-[11px] text-[#94A3B8] bg-white/10 px-2.5 py-1 rounded-full">
            Active Allocations Persisted
          </span>
        </div>
      </div>
    </div>
  );
}
