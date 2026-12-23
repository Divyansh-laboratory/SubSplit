import React, { useState, useEffect, useRef } from 'react';
import { X, CheckCircle2, ArrowRight, ShieldCheck, Building2, CreditCard, Sparkles, AlertCircle } from 'lucide-react';
import confetti from '../../utils/confetti';
import useFocusTrap from '../../utils/useFocusTrap';
import { useBodyScrollLock } from '../../hooks/useBodyScrollLock';
import ModalPortal from '../ui/ModalPortal';

export default function SettlementModal({ isOpen, onClose, vault, onSettlementComplete }) {
  const [isSettling, setIsSettling] = useState(false);
  const [settled, setSettled] = useState(false);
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

  if (!isOpen || !vault) return null;

  const collectedPool = (vault.members || []).reduce((sum, m) => sum + (Number(m.amountPaid) || 0), 0);
  const totalCost = vault.totalCost || 649;
  const pendingAmount = Math.max(0, totalCost - collectedPool);
  const hostName = 'Host Organizer';
  const destination = 'HDFC Corporate Visa •••• 4092 (Simulated)';

  const handleSettle = () => {
    if (collectedPool <= 0) return;
    setIsSettling(true);
    setTimeout(() => {
      setIsSettling(false);
      setSettled(true);
      confetti({ particleCount: 60, spread: 80, origin: { y: 0.6 } });
      setTimeout(() => {
        onSettlementComplete && onSettlementComplete(vault.id, collectedPool);
        setSettled(false);
        onClose();
      }, 1800);
    }, 1500);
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
      aria-labelledby="settlement-modal-title"
    >
      <div 
        ref={modalRef}
        className="bg-white rounded-[24px] max-w-md w-full p-6 sm:p-7 space-y-5 shadow-2xl relative animate-scaleUp"
        style={{ border: '1px solid rgba(15, 33, 56, 0.12)' }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-[rgba(15,33,56,0.08)]">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-[#0F2138] text-white flex items-center justify-center">
              <Building2 className="w-4 h-4 text-[#2FBE7B]" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 id="settlement-modal-title" className="font-heading text-base font-bold text-[#0F2138]">
                  Disburse Pool Contribution to Host
                </h3>
                <span className="text-[9px] font-mono bg-amber-50 text-amber-700 border border-amber-200 px-1.5 py-0.5 rounded-full font-bold">
                  Prototype Sandbox
                </span>
              </div>
              <p className="text-[11px] text-[#4B5970]">
                {vault.name} • Renewal Coordination Settlement
              </p>
            </div>
          </div>
          <button 
            onClick={onClose}
            className="p-1.5 rounded-md text-[#4B5970] hover:text-[#0F2138] hover:bg-gray-100 transition-colors cursor-pointer"
            aria-label="Close settlement modal"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {settled ? (
          <div className="py-8 text-center space-y-3 animate-fadeIn">
            <div className="w-16 h-16 rounded-full bg-[#ECFDF5] text-[#1F8F5C] flex items-center justify-center mx-auto shadow-sm">
              <CheckCircle2 className="w-8 h-8" />
            </div>
            <h4 className="font-heading text-lg font-bold text-[#0F2138]">
              ₹{collectedPool} Disbursed Successfully!
            </h4>
            <p className="text-xs text-[#4B5970]">
              Simulated payout credited to {destination}. Vault renewal reconciled for the billing cycle.
            </p>
          </div>
        ) : (
          <>
            {/* Escrow Pool Summary Box */}
            <div className="bg-[#F5F3EC] rounded-2xl p-4 space-y-3 border border-[rgba(15,33,56,0.08)]">
              <div className="flex items-center justify-between">
                <span className="text-xs text-[#4B5970] font-medium">Accumulated Contribution Pool:</span>
                <span className="font-heading text-xl font-black text-[#0F2138]">₹{collectedPool}.00</span>
              </div>
              <div className="flex items-center justify-between text-xs text-[#4B5970]">
                <span>Vault Target Cost:</span>
                <span className="font-mono text-[#0F2138] font-semibold">₹{totalCost}.00</span>
              </div>
              {pendingAmount > 0 && (
                <div className="flex items-center justify-between text-xs text-[#F0A93B]">
                  <span>Still Uncollected from Members:</span>
                  <span className="font-mono font-semibold">₹{pendingAmount}.00</span>
                </div>
              )}
              <div className="flex items-center justify-between text-xs text-[#4B5970]">
                <span>Platform Commission / Fees:</span>
                <span className="font-mono text-[#1F8F5C] font-semibold">₹0.00 (Zero Fee)</span>
              </div>
              <div className="pt-2 border-t border-[rgba(15,33,56,0.08)] flex items-center justify-between font-bold text-xs text-[#0F2138]">
                <span>Available Release Amount:</span>
                <span className="font-mono text-base font-extrabold text-[#1F8F5C]">₹{collectedPool}.00</span>
              </div>
            </div>

            {collectedPool === 0 && (
              <div className="p-3 bg-amber-50 rounded-xl border border-amber-200 flex items-center gap-2 text-xs text-amber-800">
                <AlertCircle className="w-4 h-4 text-amber-600 flex-shrink-0" />
                <span>No contributions collected yet in this vault. Record member payments before releasing funds.</span>
              </div>
            )}

            {/* Destination Account */}
            <div className="p-3.5 bg-white rounded-xl border border-[rgba(15,33,56,0.10)] flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#0F2138] text-white flex items-center justify-center flex-shrink-0">
                <CreditCard className="w-5 h-5 text-[#2FBE7B]" />
              </div>
              <div>
                <span className="text-[10px] text-[#63728A] uppercase font-mono block">Primary Payout Destination:</span>
                <span className="font-bold text-xs text-[#0F2138] block">{destination}</span>
                <span className="text-[11px] text-[#4B5970]">Beneficiary: {hostName}</span>
              </div>
            </div>

            {/* Checklist */}
            <div className="space-y-1.5 text-xs text-[#4B5970] bg-[#ECFDF5] p-3 rounded-xl border border-[#A7F3D0]">
              <div className="flex items-center gap-2 text-[#065F46] font-semibold text-[11px]">
                <ShieldCheck className="w-4 h-4 text-[#1F8F5C]" />
                <span>Simulated Escrow Release Rules</span>
              </div>
              <p className="text-[10px] text-[#047857] leading-relaxed">
                Releases accumulated member contributions to reimburse the cardholder who pays the provider subscription bill.
              </p>
            </div>

            {/* Action Button */}
            <button
              onClick={handleSettle}
              disabled={isSettling || collectedPool === 0}
              className="w-full py-3 px-4 rounded-full bg-[#0F2138] hover:bg-[#16324F] text-white font-semibold text-xs transition-colors cursor-pointer flex items-center justify-center gap-2 shadow-xs disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isSettling ? (
                <>
                  <span className="w-3.5 h-3.5 rounded-full border-2 border-white/30 border-t-white animate-spin" />
                  <span>Processing Host Transfer...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4 text-[#2FBE7B]" />
                  <span>Confirm Settlement & Release ₹{collectedPool}</span>
                </>
              )}
            </button>
          </>
        )}
      </div>
    </div>
  </ModalPortal>
);
}
