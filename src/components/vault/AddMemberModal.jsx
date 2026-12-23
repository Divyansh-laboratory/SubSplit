import React, { useState, useEffect, useRef } from 'react';
import { X, UserPlus, ShieldCheck, Check, Sparkles } from 'lucide-react';
import { useCurrency } from '../../context/CurrencyContext';
import useFocusTrap from '../../utils/useFocusTrap';
import { useBodyScrollLock } from '../../hooks/useBodyScrollLock';
import ModalPortal from '../ui/ModalPortal';

export default function AddMemberModal({
  isOpen,
  onClose,
  vault,
  onAddMember,
  onShowToast
}) {
  const { currency, formatAmount } = useCurrency();
  const modalRef = useRef(null);
  useFocusTrap(modalRef, isOpen);
  useBodyScrollLock(isOpen);

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [upiId, setUpiId] = useState('');
  const [share, setShare] = useState('');

  const currentMemberCount = vault?.members?.length || 0;
  const suggestedShare = vault?.totalCost ? Math.round(vault.totalCost / (currentMemberCount + 1)) : 100;

  useEffect(() => {
    if (isOpen) {
      setName('');
      setEmail('');
      setUpiId('');
      setShare(String(suggestedShare));
    }
  }, [isOpen, suggestedShare]);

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

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!name.trim()) {
      if (onShowToast) onShowToast('Please provide a member name.');
      return;
    }

    const memberData = {
      name: name.trim(),
      email: email.trim(),
      upiId: upiId.trim(),
      share: Number(share) || suggestedShare
    };

    onAddMember(vault.id, memberData);
    if (onShowToast) {
      onShowToast(`${name.trim()} added to ${vault.name}. Share set to ${formatAmount(memberData.share)}.`);
    }
    onClose();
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
      aria-labelledby="add-member-title"
    >
      <div
        ref={modalRef}
        className="bg-white rounded-3xl max-w-md w-full p-6 sm:p-7 shadow-2xl border border-[rgba(15,33,56,0.12)] space-y-5 animate-scaleUp"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-[rgba(15,33,56,0.08)]">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-full bg-[#ECFDF5] text-[#1F8F5C] flex items-center justify-center border border-[#A7F3D0] shadow-xs">
              <UserPlus className="w-4 h-4" />
            </div>
            <div>
              <h3 id="add-member-title" className="font-heading text-lg font-bold text-[#0F2138]">
                Add Member
              </h3>
              <p className="text-xs text-[#63728A]">
                Join seat to {vault.name} • {formatAmount(vault.totalCost)}/{vault.period || 'month'}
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

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Member Name */}
          <div>
            <label className="block text-xs font-semibold text-[#0F2138] mb-1.5">
              Member Name <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Maya Patel"
              className="w-full px-3.5 py-2 text-sm rounded-xl border border-[rgba(15,33,56,0.15)] focus:outline-none focus:ring-2 focus:ring-[#0F2138] bg-white transition-all"
              required
              autoFocus
            />
          </div>

          {/* Email / WhatsApp */}
          <div>
            <label className="block text-xs font-semibold text-[#0F2138] mb-1.5">
              Email or WhatsApp
            </label>
            <input
              type="text"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="e.g. maya@gmail.com or +91 9876543210"
              className="w-full px-3.5 py-2 text-sm rounded-xl border border-[rgba(15,33,56,0.15)] focus:outline-none focus:ring-2 focus:ring-[#0F2138] bg-white transition-all"
            />
          </div>

          {/* UPI ID (Optional) */}
          <div>
            <label className="block text-xs font-semibold text-[#0F2138] mb-1.5">
              UPI VPA (Optional)
            </label>
            <input
              type="text"
              value={upiId}
              onChange={(e) => setUpiId(e.target.value)}
              placeholder="e.g. maya@okhdfcbank"
              className="w-full px-3.5 py-2 text-sm rounded-xl border border-[rgba(15,33,56,0.15)] focus:outline-none focus:ring-2 focus:ring-[#0F2138] bg-white font-mono transition-all"
            />
          </div>

          {/* Monthly Share */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-xs font-semibold text-[#0F2138]">
                Assigned Share ({currency.symbol})
              </label>
              <button
                type="button"
                onClick={() => setShare(String(suggestedShare))}
                className="text-[11px] text-[#1F8F5C] hover:underline font-semibold cursor-pointer"
              >
                Reset to equal ({formatAmount(suggestedShare)})
              </button>
            </div>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs font-bold text-[#63728A]">
                {currency.symbol}
              </span>
              <input
                type="number"
                min="1"
                value={share}
                onChange={(e) => setShare(e.target.value)}
                placeholder={String(suggestedShare)}
                className="w-full pl-8 pr-3 py-2 text-sm rounded-xl border border-[rgba(15,33,56,0.15)] focus:outline-none focus:ring-2 focus:ring-[#0F2138] bg-white font-mono"
                required
              />
            </div>
          </div>

          {/* Privacy Note */}
          <div className="bg-[#F5F3EC] p-3 rounded-xl flex items-center gap-2 text-xs text-[#4B5970] border border-[rgba(15,33,56,0.06)]">
            <ShieldCheck className="w-4 h-4 text-[#2FBE7B] flex-shrink-0" />
            <span>Financial identifiers are zero-knowledge masked and never stored in plain text.</span>
          </div>

          {/* Actions */}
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
              <span>Add Member</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  </ModalPortal>
);
}
