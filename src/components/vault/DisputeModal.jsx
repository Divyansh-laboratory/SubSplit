import React, { useState, useEffect, useRef } from 'react';
import { X, AlertCircle } from 'lucide-react';
import useFocusTrap from '../../utils/useFocusTrap';
import { useBodyScrollLock } from '../../hooks/useBodyScrollLock';
import ModalPortal from '../ui/ModalPortal';

export default function DisputeModal({ 
  isOpen, 
  onClose, 
  member, 
  vault, 
  onSubmitDispute 
}) {
  const [reason, setReason] = useState('Payment debited on UPI but unverified');
  const [isConfirmed, setIsConfirmed] = useState(false);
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

  if (!isOpen || !member) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!reason.trim() || !isConfirmed) return;
    onSubmitDispute(member.id, reason.trim());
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
      aria-labelledby="dispute-modal-title"
    >
      <div 
        ref={modalRef}
        className="bg-white rounded-[22px] max-w-md w-full p-6 space-y-4 shadow-xl text-xs animate-scaleUp"
        style={{ border: '1px solid rgba(15, 33, 56, 0.10)' }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between pb-3 border-b border-[rgba(15,33,56,0.08)]">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-[#F0A93B]" />
            <h3 className="font-heading text-base font-bold text-[#0F2138]">
              Flag Payment Dispute
            </h3>
          </div>
          <button 
            onClick={onClose}
            className="p-1 rounded-md text-[#63728A] hover:text-[#0F2138] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <p className="text-xs text-[#63728A] leading-relaxed">
            Flagging payment for <strong className="text-[#0F2138]">{member.name}</strong> on {vault.name}. This is logged for the vault owner to review manually without altering the payment state automatically.
          </p>

          <div>
            <label htmlFor="dispute-reason-input" className="text-xs font-semibold text-[#0F2138] block mb-1.5">
              One-line reason for dispute *
            </label>
            <input
              id="dispute-reason-input"
              type="text"
              required
              maxLength={120}
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="e.g. Bank debited twice, UPI Ref 4092..."
              className="w-full bg-[#F5F3EC] border border-[rgba(15,33,56,0.15)] rounded-xl p-2.5 text-xs text-[#0F2138] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F2138]"
            />
          </div>

          {/* Dispute Confirmation Checkbox */}
          <div className="p-3 bg-[#F5F3EC]/70 rounded-xl border border-[rgba(15,33,56,0.08)]">
            <label htmlFor="dispute-confirm-checkbox" className="flex items-start gap-2.5 text-xs text-[#4B5970] cursor-pointer">
              <input
                type="checkbox"
                required
                id="dispute-confirm-checkbox"
                checked={isConfirmed}
                onChange={(e) => setIsConfirmed(e.target.checked)}
                className="mt-0.5 rounded text-[#0F2138] focus-visible:ring-2 focus-visible:ring-[#0F2138] cursor-pointer"
              />
              <span className="leading-relaxed">
                I verify that this dispute claim is legitimate and understand that bank UPI reference verification will be conducted pursuant to our{' '}
                <span className="text-[#1F8F5C] font-semibold underline">Refund & Dispute Policy</span>.
              </span>
            </label>
          </div>

          <div className="flex items-center justify-end gap-2 pt-2 border-t border-[rgba(15,33,56,0.08)]">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-full text-xs font-semibold text-[#4B5970] hover:text-[#0F2138] cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={!isConfirmed || !reason.trim()}
              className="px-5 py-2 rounded-full bg-[#0F2138] hover:bg-[#16324F] disabled:opacity-40 disabled:cursor-not-allowed text-white text-xs font-semibold transition-colors cursor-pointer shadow-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F2138]"
            >
              Submit Dispute
            </button>
          </div>
        </form>
      </div>
    </div>
  </ModalPortal>
);
}
