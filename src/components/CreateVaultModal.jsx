import React, { useState, useEffect, useRef } from 'react';
import { X, Trash2, Sparkles, Clock, Sliders } from 'lucide-react';
import useFocusTrap from '../utils/useFocusTrap';
import { useBodyScrollLock } from '../hooks/useBodyScrollLock';
import { useAuth } from '../context/AuthContext';
import CustomDropdown from './ui/CustomDropdown';
import ModalPortal from './ui/ModalPortal';
import { calculateVaultDaysLeft } from '../utils/calendar';

const PRESETS = [
  { name: 'Netflix Premium', category: 'Streaming', cost: 649, period: 'month' },
  { name: 'Spotify Family', category: 'Music', cost: 179, period: 'month' },
  { name: 'iCloud+ 2TB', category: 'Cloud Storage', cost: 299, period: 'month' },
  { name: 'ChatGPT Plus Team', category: 'AI & Dev Tools', cost: 1999, period: 'month' },
  { name: 'Custom Subscription', category: 'General', cost: 499, period: 'month' }
];

export default function CreateVaultModal({ isOpen, onClose, onVaultCreated, presetData }) {
  const { currentUser } = useAuth();
  const [name, setName] = useState(presetData?.name || '');
  const [category, setCategory] = useState(presetData?.category || 'General');
  const [totalCost, setTotalCost] = useState(presetData?.totalCost ? String(presetData.totalCost) : '');
  const [period, setPeriod] = useState(presetData?.period || 'month');
  const [splitModel, setSplitModel] = useState('equal');
  const [gracePeriodDays, setGracePeriodDays] = useState(presetData?.grace_period_days || 2);
  const [startEmpty, setStartEmpty] = useState(false);
  const [members, setMembers] = useState(() => currentUser ? [{
    id: 'owner',
    name: currentUser.name,
    email: currentUser.email,
    isOwner: true,
    percentage: 100,
    customShare: Number(presetData?.totalCost) || 0
  }] : []);
  const [newMemberName, setNewMemberName] = useState('');
  const [hasConsented, setHasConsented] = useState(false);
  const modalRef = useRef(null);

  useFocusTrap(modalRef, isOpen);
  useBodyScrollLock(isOpen);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    if (isOpen) {
      window.addEventListener('keydown', handleKeyDown);
    }
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleApplyPreset = (preset) => {
    setName(preset.name);
    setCategory(preset.category);
    setTotalCost(String(preset.cost));
    setPeriod(preset.period);
  };

  const handleAddMember = (e) => {
    e.preventDefault();
    if (!newMemberName.trim()) return;
    const count = members.length + 1;
    const parsedCost = Number(totalCost) || 0;
    const defaultPct = Math.floor(100 / count);
    const defaultShare = Math.round(parsedCost / count);
    setMembers(prev => {
      const nextMembers = [
        ...prev,
        {
        id: String(Date.now()), 
        name: newMemberName.trim(), 
        isPaid: false, 
        percentage: defaultPct, 
        customShare: defaultShare 
        }
      ];
      if (splitModel === 'percentage') {
        const basePercentage = Math.floor(100 / count);
        return nextMembers.map((member, index) => ({
          ...member,
          percentage: index === count - 1
            ? 100 - basePercentage * (count - 1)
            : basePercentage
        }));
      }
      if (splitModel === 'custom') {
        const baseShare = Math.floor(parsedCost / count);
        return nextMembers.map((member, index) => ({
          ...member,
          customShare: index === count - 1
            ? parsedCost - baseShare * (count - 1)
            : baseShare
        }));
      }
      return nextMembers;
    });
    setNewMemberName('');
  };

  const handleUpdateMemberField = (id, field, value) => {
    setMembers(prev => prev.map(m => m.id === id ? { ...m, [field]: value } : m));
  };

  const handleRemoveMember = (id) => {
    setMembers(prev => prev.filter(m => m.id !== id));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!name.trim()) return;

    const parsedCost = Number(totalCost);

    const activeMembers = startEmpty ? [] : members;
    const count = activeMembers.length;

    const formattedMembers = activeMembers.map((m, idx) => {
      let share = 0;
      if (splitModel === 'percentage') {
        const pct = Number(m.percentage ?? 0);
        const totalMinorUnits = Math.round(parsedCost * 100);
        const allocatedEarlier = activeMembers
          .slice(0, idx)
          .reduce((sum, member) => sum + Math.round((totalMinorUnits * Number(member.percentage ?? 0)) / 100), 0);
        share = idx === count - 1
          ? (totalMinorUnits - allocatedEarlier) / 100
          : Math.round((totalMinorUnits * pct) / 100) / 100;
      } else if (splitModel === 'custom') {
        share = Number(m.customShare) || (count === 1 && m.isOwner ? parsedCost : 0);
      } else {
        const totalUnits = Math.round(parsedCost);
        const baseShare = count > 0 ? Math.floor(totalUnits / count) : 0;
        const remainder = count > 0 ? totalUnits % count : 0;
        share = baseShare + (idx < remainder ? 1 : 0);
      }

      return {
        id: `m-${Date.now()}-${idx}`,
        userId: m.isOwner ? currentUser?.id : null,
        name: m.name,
        initial: m.name.charAt(0).toUpperCase(),
        bg: m.isOwner ? (currentUser?.bg || '#2FBE7B') : '#3B82F6',
        email: m.email || undefined,
        status: 'Pending',
        statusDate: 'Awaiting verified payment',
        share,
        percentage: Number(m.percentage ?? (count > 0 ? Math.round(100 / count) : 0)),
        amountPaid: 0,
        hasStreak: false,
        streakCount: 0
      };
    });

    const paidCount = formattedMembers.filter(m => m.status === 'Paid').length;
    const totalPercent = count > 0 ? Math.round((paidCount / count) * 100) : 0;

    const now = new Date();
    const daysToAdd = period.toLowerCase() === 'year' ? 365 : 30;
    const renewalDateObj = new Date(now.getFullYear(), now.getMonth(), now.getDate() + daysToAdd);
    const renewalDateIso = `${renewalDateObj.getFullYear()}-${String(renewalDateObj.getMonth() + 1).padStart(2, '0')}-${String(renewalDateObj.getDate()).padStart(2, '0')}`;
    const calculatedDays = calculateVaultDaysLeft({ renewalDate: renewalDateIso });

    const newVault = {
      id: `vault-${Date.now()}`,
      name: name.trim(),
      category,
      totalCost: parsedCost,
      period: period.toLowerCase(),
      splitModel,
      daysLeftText: calculatedDays.daysLeftText,
      daysLeft: calculatedDays.daysLeft,
      renewalDate: renewalDateIso,
      billingCycle: period.toLowerCase() === 'year' ? 'annual' : 'monthly',
      grace_period_days: Number(gracePeriodDays) || 2,
      ownerId: currentUser?.id,
      paidFraction: count > 0 ? `${paidCount}/${count}` : '0 members',
      progressPercent: totalPercent,
      progressColor: totalPercent === 100 ? '#2FBE7B' : (totalPercent >= 50 ? '#F0A93B' : '#63728A'),
      members: formattedMembers,
      pendingInvites: [],
      standbyPool: [],
      replacementBanner: null
    };

    onVaultCreated(newVault);
  };

  const parsedCost = Number(totalCost) || 0;
  const totalPercentage = startEmpty ? 0 : members.reduce((sum, member) => sum + Number(member.percentage ?? 0), 0);
  const totalCustomAmount = startEmpty
    ? 0
    : members.reduce((sum, member) => sum + (
      Number(member.customShare) || (members.length === 1 && member.isOwner ? parsedCost : 0)
    ), 0);
  const distributionIsValid = startEmpty ||
    splitModel === 'equal' ||
    (splitModel === 'percentage' && totalPercentage === 100) ||
    (splitModel === 'custom' && totalCustomAmount === parsedCost);

  return (
    <ModalPortal>
      <div 
        className="fixed inset-0 z-[9999] flex items-center justify-center p-4 subsplit-modal-backdrop animate-fadeIn"
        onClick={(e) => {
          if (e.target === e.currentTarget) onClose();
        }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="create-vault-title"
    >
      <div 
        ref={modalRef}
        className="bg-white rounded-[24px] max-w-lg w-full p-6 sm:p-7 space-y-5 shadow-2xl text-xs max-h-[90vh] overflow-y-auto animate-scaleUp"
        style={{ border: '1px solid rgba(15, 33, 56, 0.10)' }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-[rgba(15,33,56,0.08)]">
          <div>
            <h3 id="create-vault-title" className="font-heading text-lg font-bold text-[#0F2138]">
              Create Subscription Vault
            </h3>
            <p className="text-[#63728A] text-xs mt-0.5">
              Add your real subscription details. Members start unpaid until a payment is verified.
            </p>
          </div>
          <button 
            onClick={onClose}
            className="p-1 rounded-md text-[#63728A] hover:text-[#0F2138] cursor-pointer"
            aria-label="Close modal"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Quick Presets Pills */}
        <div>
          <label className="text-xs font-semibold text-[#0F2138] block mb-1.5">
            Quick Presets
          </label>
          <div className="flex flex-wrap gap-1.5">
            {PRESETS.map((preset) => (
              <button
                type="button"
                key={preset.name}
                onClick={() => handleApplyPreset(preset)}
                className={`px-2.5 py-1 rounded-full text-[11px] font-medium transition-colors cursor-pointer border ${
                  name === preset.name
                    ? 'bg-[#0F2138] text-white border-[#0F2138]'
                    : 'bg-[#F5F3EC] text-[#0F2138] border-[rgba(15,33,56,0.08)] hover:bg-[#E8E6DF]'
                }`}
              >
                {preset.name}
              </button>
            ))}
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-semibold text-[#0F2138] block mb-1">
                Vault Name *
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Disney+ Hotstar"
                className="w-full bg-[#F5F3EC] border border-[rgba(15,33,56,0.12)] rounded-xl p-2.5 text-xs text-[#0F2138] font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F2138]"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-[#0F2138] block mb-1">
                Category
              </label>
              <input
                type="text"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                placeholder="e.g. Streaming"
                className="w-full bg-[#F5F3EC] border border-[rgba(15,33,56,0.12)] rounded-xl p-2.5 text-xs text-[#0F2138] font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F2138]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="text-xs font-semibold text-[#0F2138] block mb-1">
                Total Cost (₹) *
              </label>
              <input
                type="number"
                required
                min="10"
                value={totalCost}
                onChange={(e) => setTotalCost(e.target.value)}
                className="w-full bg-[#F5F3EC] border border-[rgba(15,33,56,0.12)] rounded-xl p-2.5 text-xs text-[#0F2138] font-bold font-mono focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F2138]"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-[#0F2138] block mb-1">
                Billing Cycle
              </label>
              <div className="flex bg-[#F5F3EC] p-0.5 rounded-xl border border-[rgba(15,33,56,0.12)]">
                {['month', 'year'].map(p => (
                  <button
                    type="button"
                    key={p}
                    onClick={() => setPeriod(p)}
                    className={`flex-1 py-1.5 text-center text-xs font-semibold rounded-lg transition-all cursor-pointer capitalize ${
                      period === p
                        ? 'bg-[#0F2138] text-white shadow-2xs'
                        : 'text-[#63728A] hover:text-[#0F2138]'
                    }`}
                  >
                    {p}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="text-xs font-semibold text-[#0F2138] block mb-1">
                Grace Period
              </label>
              <CustomDropdown
                value={gracePeriodDays}
                onChange={(val) => setGracePeriodDays(Number(val))}
                options={[
                  { value: 1, label: '1 day grace' },
                  { value: 2, label: '2 days grace' },
                  { value: 3, label: '3 days grace' },
                  { value: 5, label: '5 days grace' }
                ]}
                icon={Clock}
                fullWidth={true}
                size="sm"
                buttonClassName="bg-[#F5F3EC] border-[rgba(15,33,56,0.12)] text-[#0F2138]"
                menuClassName="w-full"
                menuAlign="left"
              />
            </div>
          </div>

          {/* Split Model Configuration */}
          <div className="p-3.5 rounded-2xl bg-[#F5F3EC] border border-[rgba(15,33,56,0.08)] space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="font-heading font-bold text-xs text-[#0F2138] flex items-center gap-1.5">
                <Sliders className="w-3.5 h-3.5 text-[#1F8F5C]" />
                <span>Split Distribution Model</span>
              </span>
              <span className="text-[11px] font-semibold text-[#63728A]">
                {splitModel === 'equal' && '1/N Equal Split'}
                {splitModel === 'percentage' && `${totalPercentage}% Allocated`}
                {splitModel === 'custom' && `₹${totalCustomAmount} / ₹${parseInt(totalCost, 10) || 0}`}
              </span>
            </div>

            <div className="grid grid-cols-3 gap-2 p-1 bg-white/70 rounded-xl border border-[rgba(15,33,56,0.08)]">
              {[
                { id: 'equal', label: 'Equal (1/N)' },
                { id: 'percentage', label: 'Percentage (%)' },
                { id: 'custom', label: 'Custom (₹)' }
              ].map(m => (
                <button
                  type="button"
                  key={m.id}
                  onClick={() => setSplitModel(m.id)}
                  className={`py-1.5 px-2 rounded-lg text-xs font-semibold transition-all cursor-pointer text-center ${
                    splitModel === m.id
                      ? 'bg-[#0F2138] text-white shadow-2xs'
                      : 'text-[#63728A] hover:text-[#0F2138]'
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>
            {!startEmpty && splitModel === 'percentage' && totalPercentage !== 100 && (
              <p role="alert" className="text-[11px] font-medium text-[#9F1239]">
                Member percentages must total 100% before you can create this vault.
              </p>
            )}
            {!startEmpty && splitModel === 'custom' && totalCustomAmount !== parsedCost && (
              <p role="alert" className="text-[11px] font-medium text-[#9F1239]">
                Member shares must add up to the subscription cost before you can create this vault.
              </p>
            )}
          </div>

          {/* Member Setup Mode */}
          <div className="p-3.5 rounded-2xl bg-[#F5F3EC] border border-[rgba(15,33,56,0.08)] space-y-3">
            <div className="flex items-center justify-between">
              <span className="font-heading font-bold text-xs text-[#0F2138]">
                Initial members and shares
              </span>

              <label className="flex items-center gap-1.5 text-xs text-[#63728A] cursor-pointer">
                <input
                  type="checkbox"
                  checked={startEmpty}
                  onChange={(e) => setStartEmpty(e.target.checked)}
                  className="rounded text-[#0F2138] focus:ring-0 cursor-pointer"
                />
                <span>Create without members</span>
              </label>
            </div>

            {!startEmpty && (
              <div className="space-y-2">
                <div className="space-y-1.5 max-h-36 overflow-y-auto pr-1">
                  {members.map(m => {
                    const parsed = parseInt(totalCost, 10) || 0;
                    const calculatedShare = splitModel === 'percentage'
                      ? Math.round((parsed * (Number(m.percentage) || 0)) / 100)
                      : (splitModel === 'custom' ? Number(m.customShare) || 0 : Math.round(parsed / Math.max(1, members.length)));

                    return (
                      <div 
                        key={m.id}
                        className="flex items-center justify-between p-2 rounded-xl bg-white border border-[rgba(15,33,56,0.08)] shadow-2xs gap-2"
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          <span className="w-6 h-6 rounded-full bg-[#0F2138] text-white flex items-center justify-center font-bold text-[10px] flex-shrink-0">
                            {m.name.charAt(0)}
                          </span>
                          <span className="font-semibold text-xs text-[#0F2138] truncate">{m.name}</span>
                          {m.isOwner && (
                            <span className="text-[10px] text-[#1F8F5C] font-semibold">You</span>
                          )}
                        </div>

                        {/* Split share inputs according to model */}
                        <div className="flex items-center gap-2 flex-shrink-0">
                          {splitModel === 'percentage' && (
                            <div className="flex items-center gap-1">
                              <input
                                type="number"
                                min="0"
                                max="100"
                                value={m.percentage ?? 50}
                                onChange={(e) => handleUpdateMemberField(m.id, 'percentage', Number(e.target.value))}
                                className="w-14 px-1.5 py-1 text-xs font-mono font-bold bg-[#F5F3EC] border border-[rgba(15,33,56,0.12)] rounded-lg text-center text-[#0F2138] focus:outline-none focus:ring-1 focus:ring-[#0F2138]"
                              />
                              <span className="text-[11px] text-[#63728A] font-semibold">%</span>
                              <span className="text-[10px] font-mono font-bold text-[#1F8F5C] bg-[#ECFDF5] px-1.5 py-0.5 rounded">
                                ₹{calculatedShare}
                              </span>
                            </div>
                          )}

                          {splitModel === 'custom' && (
                            <div className="flex items-center gap-1">
                              <span className="text-[11px] text-[#63728A] font-semibold">₹</span>
                              <input
                                type="number"
                                min="0"
                                value={m.customShare ?? calculatedShare}
                                onChange={(e) => handleUpdateMemberField(m.id, 'customShare', Number(e.target.value))}
                                className="w-16 px-1.5 py-1 text-xs font-mono font-bold bg-[#F5F3EC] border border-[rgba(15,33,56,0.12)] rounded-lg text-center text-[#0F2138] focus:outline-none focus:ring-1 focus:ring-[#0F2138]"
                              />
                            </div>
                          )}

                          {splitModel === 'equal' && (
                            <span className="text-xs font-mono font-bold text-[#0F2138] bg-[#F5F3EC] px-2 py-0.5 rounded-lg">
                              ₹{calculatedShare}
                            </span>
                          )}

                          {!m.isOwner && (
                            <button
                              type="button"
                              onClick={() => handleRemoveMember(m.id)}
                              className="text-[#63728A] hover:text-[#FF6B54] p-1 cursor-pointer transition-colors"
                              aria-label={`Remove ${m.name}`}
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>

                <div className="flex items-center gap-2 pt-1">
                  <input
                    type="text"
                    placeholder="New member name (e.g. Vikram)"
                    value={newMemberName}
                    onChange={(e) => setNewMemberName(e.target.value)}
                    className="flex-1 bg-white border border-[rgba(15,33,56,0.12)] rounded-xl p-2 text-xs text-[#0F2138] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#0F2138]"
                  />
                  <button
                    type="button"
                    onClick={handleAddMember}
                    className="px-3.5 py-2 rounded-xl bg-[#0F2138] hover:bg-[#16324F] text-white font-semibold transition-colors cursor-pointer text-xs"
                  >
                    Add
                  </button>
                </div>
              </div>
            )}

            {startEmpty && (
              <p className="text-[11px] text-[#63728A] leading-relaxed">
                The vault will start with no ledger members. You can create a real, single-use invite link from the vault after it is created.
              </p>
            )}
          </div>

          {/* Form Consent Checkbox (DPDP Act 2023) */}
          <div className="p-3 bg-[#F5F3EC]/70 rounded-xl border border-[rgba(15,33,56,0.08)]">
            <label htmlFor="vault-consent-checkbox" className="flex items-start gap-2.5 text-xs text-[#4B5970] cursor-pointer">
              <input
                type="checkbox"
                required
                id="vault-consent-checkbox"
                checked={hasConsented}
                onChange={(e) => setHasConsented(e.target.checked)}
                className="mt-0.5 rounded text-[#0F2138] focus-visible:ring-2 focus-visible:ring-[#0F2138] cursor-pointer"
              />
              <span className="leading-relaxed">
                I consent to SubSplit storing member names and payment references for calculating group shares under the{' '}
                <strong className="text-[#0F2138]">DPDP Act 2023</strong> and agree to the{' '}
                <span className="text-[#1F8F5C] font-semibold underline">Privacy Policy</span> and{' '}
                <span className="text-[#1F8F5C] font-semibold underline">Terms of Service</span>.
              </span>
            </label>
          </div>

          {/* Action buttons */}
          <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-[rgba(15,33,56,0.08)]">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-full text-xs font-semibold text-[#4B5970] hover:text-[#0F2138] cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={!hasConsented || !distributionIsValid}
              className="px-5 py-2 rounded-full bg-[#0F2138] hover:bg-[#16324F] disabled:opacity-40 disabled:cursor-not-allowed text-white text-xs font-bold transition-all cursor-pointer shadow-xs flex items-center gap-1.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F2138]"
            >
              <Sparkles className="w-3.5 h-3.5 text-[#2FBE7B]" />
              <span>Create Vault</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  </ModalPortal>
);
}
