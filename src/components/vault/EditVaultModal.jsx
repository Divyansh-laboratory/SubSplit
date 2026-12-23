import React, { useState, useEffect, useRef } from 'react';
import { X, Settings, ShieldCheck, Check, Info, Sliders } from 'lucide-react';
import { useCurrency } from '../../context/CurrencyContext';
import useFocusTrap from '../../utils/useFocusTrap';
import { useBodyScrollLock } from '../../hooks/useBodyScrollLock';
import CustomDropdown from '../ui/CustomDropdown';
import ModalPortal from '../ui/ModalPortal';

export default function EditVaultModal({
  isOpen,
  onClose,
  vault,
  onSave,
  onShowToast
}) {
  const { currency, formatAmount } = useCurrency();
  const modalRef = useRef(null);
  useFocusTrap(modalRef, isOpen);
  useBodyScrollLock(isOpen);

  const [name, setName] = useState('');
  const [category, setCategory] = useState('Streaming');
  const [totalCost, setTotalCost] = useState('');
  const [period, setPeriod] = useState('month');
  const [gracePeriodDays, setGracePeriodDays] = useState(2);
  const [splitModel, setSplitModel] = useState('equal');
  const [editableMembers, setEditableMembers] = useState([]);

  useEffect(() => {
    if (vault && isOpen) {
      setName(vault.name || '');
      setCategory(vault.category || 'Streaming');
      setTotalCost(vault.totalCost !== undefined ? String(vault.totalCost) : '');
      setPeriod(vault.period || 'month');
      setGracePeriodDays(vault.grace_period_days ?? 2);
      setSplitModel(vault.splitModel || 'equal');
      const count = vault.members?.length || 1;
      setEditableMembers(
        (vault.members || []).map(m => ({
          ...m,
          percentage: m.percentage || Math.round(100 / count),
          customShare: m.share || Math.round((vault.totalCost || 0) / count)
        }))
      );
    }
  }, [vault, isOpen]);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    if (isOpen) {
      window.addEventListener('keydown', handleKeyDown);
    }
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen || !vault) return null;

  const handleUpdateMemberField = (id, field, value) => {
    setEditableMembers(prev => prev.map(m => m.id === id ? { ...m, [field]: value } : m));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!name.trim()) {
      if (onShowToast) onShowToast('Please provide a vault title.');
      return;
    }

    const parsedCost = Math.max(1, Number(totalCost) || 0);
    const count = editableMembers.length;
    const rebalancedMembers = editableMembers.map(m => {
      let share = m.share;
      if (splitModel === 'percentage') {
        const pct = Number(m.percentage) || (count > 0 ? Math.round(100 / count) : 0);
        share = Math.round((parsedCost * pct) / 100);
      } else if (splitModel === 'custom') {
        share = Number(m.customShare) || (count > 0 ? Math.round(parsedCost / count) : 0);
      } else {
        share = count > 0 ? Math.round(parsedCost / count) : 0;
      }
      return {
        ...m,
        share,
        percentage: m.percentage || (count > 0 ? Math.round(100 / count) : 0)
      };
    });

    const updates = {
      name: name.trim(),
      category,
      totalCost: parsedCost,
      period,
      grace_period_days: Math.max(1, Number(gracePeriodDays) || 2),
      splitModel,
      members: rebalancedMembers
    };

    onSave(vault.id, updates);
    if (onShowToast) {
      onShowToast(`Vault "${name.trim()}" settings updated.`);
    }
    onClose();
  };

  const categories = ['Streaming', 'Music', 'Cloud Storage', 'Productivity', 'Gaming', 'Other'];

  return (
    <ModalPortal>
      <div
        className="fixed inset-0 z-[9999] flex items-center justify-center p-4 subsplit-modal-backdrop animate-fadeIn"
        onClick={(e) => {
          if (e.target === e.currentTarget) onClose();
        }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="edit-vault-title"
    >
      <div
        ref={modalRef}
        className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-7 shadow-2xl border border-[rgba(15,33,56,0.12)] space-y-5 animate-scaleUp"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="flex items-center justify-between pb-3 border-b border-[rgba(15,33,56,0.08)]">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-full bg-[#0F2138] text-white flex items-center justify-center shadow-xs">
              <Settings className="w-4 h-4 text-[#2FBE7B]" />
            </div>
            <div>
              <h3 id="edit-vault-title" className="font-heading text-lg font-bold text-[#0F2138]">
                Edit Vault Settings
              </h3>
              <p className="text-xs text-[#63728A]">
                Configure subscription parameters, billing period, and grace window
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-full hover:bg-gray-100 text-[#63728A] hover:text-[#0F2138] transition-colors cursor-pointer"
            aria-label="Close modal"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Edit Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Vault Title */}
          <div>
            <label className="block text-xs font-semibold text-[#0F2138] mb-1.5">
              Vault Title / Subscription
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Netflix Premium"
              className="w-full px-3.5 py-2 text-sm rounded-xl border border-[rgba(15,33,56,0.15)] focus:outline-none focus:ring-2 focus:ring-[#0F2138] transition-all bg-white"
              required
            />
          </div>

          {/* Category & Period Row */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-[#0F2138] mb-1.5">
                Category
              </label>
              <CustomDropdown
                value={category}
                onChange={setCategory}
                options={categories.map(c => ({ value: c, label: c }))}
                fullWidth={true}
                size="sm"
                buttonClassName="rounded-xl px-3 py-2 bg-white border-[rgba(15,33,56,0.15)] text-xs font-medium"
                menuClassName="w-full"
                menuAlign="left"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#0F2138] mb-1.5">
                Billing Cycle
              </label>
              <CustomDropdown
                value={period}
                onChange={setPeriod}
                options={[
                  { value: 'month', label: 'Monthly (/month)' },
                  { value: 'year', label: 'Annual (/year)' },
                  { value: 'quarter', label: 'Quarterly (/quarter)' }
                ]}
                fullWidth={true}
                size="sm"
                buttonClassName="rounded-xl px-3 py-2 bg-white border-[rgba(15,33,56,0.15)] text-xs font-medium"
                menuClassName="w-full"
                menuAlign="left"
              />
            </div>
          </div>

          {/* Total Cost & Grace Period */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-[#0F2138] mb-1.5">
                Total Subscription Cost ({currency.symbol})
              </label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs font-bold text-[#63728A]">
                  {currency.symbol}
                </span>
                <input
                  type="number"
                  min="1"
                  step="any"
                  value={totalCost}
                  onChange={(e) => setTotalCost(e.target.value)}
                  placeholder="649"
                  className="w-full pl-8 pr-3 py-2 text-sm rounded-xl border border-[rgba(15,33,56,0.15)] focus:outline-none focus:ring-2 focus:ring-[#0F2138] bg-white font-mono"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#0F2138] mb-1.5">
                Default Grace Window
              </label>
              <CustomDropdown
                value={gracePeriodDays}
                onChange={(val) => setGracePeriodDays(Number(val))}
                options={[
                  { value: 1, label: '1 day grace' },
                  { value: 2, label: '2 days grace (standard)' },
                  { value: 3, label: '3 days grace' },
                  { value: 5, label: '5 days grace' },
                  { value: 7, label: '7 days grace' }
                ]}
                fullWidth={true}
                size="sm"
                buttonClassName="rounded-xl px-3 py-2 bg-white border-[rgba(15,33,56,0.15)] text-xs font-medium"
                menuClassName="w-full"
                menuAlign="left"
              />
            </div>
          </div>

          {/* Split Model Configuration */}
          <div className="p-3 bg-[#F5F3EC] rounded-xl border border-[rgba(15,33,56,0.08)] space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="font-heading font-bold text-xs text-[#0F2138] flex items-center gap-1.5">
                <Sliders className="w-3.5 h-3.5 text-[#1F8F5C]" />
                <span>Split Distribution Model</span>
              </span>
              <span className="text-[11px] font-semibold text-[#63728A]">
                {splitModel === 'equal' && '1/N Equal Split'}
                {splitModel === 'percentage' && 'Percentage Split'}
                {splitModel === 'custom' && 'Fixed Amount Split'}
              </span>
            </div>

            <div className="grid grid-cols-3 gap-1.5 p-1 bg-white/80 rounded-lg border border-[rgba(15,33,56,0.08)]">
              {[
                { id: 'equal', label: 'Equal (1/N)' },
                { id: 'percentage', label: 'Percentage (%)' },
                { id: 'custom', label: 'Custom (₹)' }
              ].map(m => (
                <button
                  type="button"
                  key={m.id}
                  onClick={() => setSplitModel(m.id)}
                  className={`py-1 px-2 rounded text-xs font-semibold transition-all cursor-pointer text-center ${
                    splitModel === m.id
                      ? 'bg-[#0F2138] text-white shadow-2xs'
                      : 'text-[#63728A] hover:text-[#0F2138]'
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>

            {/* Member adjustment inputs if percentage or custom */}
            {splitModel !== 'equal' && editableMembers.length > 0 && (
              <div className="space-y-1.5 pt-1 max-h-32 overflow-y-auto pr-1">
                {editableMembers.map(m => {
                  const parsed = Math.max(1, Number(totalCost) || 0);
                  const calculatedShare = splitModel === 'percentage'
                    ? Math.round((parsed * (Number(m.percentage) || 0)) / 100)
                    : (splitModel === 'custom' ? Number(m.customShare) || 0 : Math.round(parsed / editableMembers.length));

                  return (
                    <div key={m.id} className="flex items-center justify-between p-2 rounded-lg bg-white border border-[rgba(15,33,56,0.08)] text-xs">
                      <span className="font-semibold text-[#0F2138] truncate">{m.name}</span>
                      <div className="flex items-center gap-1.5">
                        {splitModel === 'percentage' && (
                          <>
                            <input
                              type="number"
                              min="0"
                              max="100"
                              value={m.percentage ?? 50}
                              onChange={(e) => handleUpdateMemberField(m.id, 'percentage', Number(e.target.value))}
                              className="w-12 px-1 py-0.5 text-xs font-mono font-bold bg-[#F5F3EC] border border-[rgba(15,33,56,0.12)] rounded text-center"
                            />
                            <span className="text-[11px] text-[#63728A]">%</span>
                            <span className="text-[10px] font-mono font-bold text-[#1F8F5C] bg-[#ECFDF5] px-1.5 py-0.5 rounded">
                              ₹{calculatedShare}
                            </span>
                          </>
                        )}
                        {splitModel === 'custom' && (
                          <>
                            <span className="text-[11px] text-[#63728A]">₹</span>
                            <input
                              type="number"
                              min="0"
                              value={m.customShare ?? calculatedShare}
                              onChange={(e) => handleUpdateMemberField(m.id, 'customShare', Number(e.target.value))}
                              className="w-16 px-1.5 py-0.5 text-xs font-mono font-bold bg-[#F5F3EC] border border-[rgba(15,33,56,0.12)] rounded text-center"
                            />
                          </>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Auto Rebalancing Info */}
          <div className="bg-[#F5F3EC] p-3 rounded-xl flex items-start gap-2.5 text-xs text-[#4B5970] border border-[rgba(15,33,56,0.06)]">
            <Info className="w-4 h-4 text-[#1F8F5C] flex-shrink-0 mt-0.5" />
            <span className="leading-relaxed">
              When changing the total cost, active members' shares will rebalance according to the selected {splitModel === 'equal' ? 'equal distribution' : splitModel} model ({vault.members?.length ? `${vault.members.length} members` : 'no members'}). Existing payment streaks remain protected.
            </span>
          </div>

          {/* Modal Action Buttons */}
          <div className="flex items-center justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-semibold text-[#63728A] hover:text-[#0F2138] hover:bg-gray-100 rounded-xl transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 bg-[#0F2138] hover:bg-[#16324F] text-white text-xs font-bold rounded-xl transition-all shadow-xs cursor-pointer flex items-center gap-1.5"
            >
              <Check className="w-3.5 h-3.5 text-[#2FBE7B]" />
              <span>Save Changes</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  </ModalPortal>
);
}
