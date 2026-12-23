import React, { useState, useEffect, useRef } from 'react';
import { X, ShieldCheck, CheckCircle2, Clock, Landmark, CreditCard, Sparkles, RefreshCw, AlertCircle } from 'lucide-react';
import useFocusTrap from '../../utils/useFocusTrap';
import confetti from '../../utils/confetti';
import { useBodyScrollLock } from '../../hooks/useBodyScrollLock';
import ModalPortal from '../ui/ModalPortal';

export default function UpiMandateModal({
  isOpen,
  onClose,
  candidate,
  vaultName = 'Subscription Vault',
  onMandateVerified
}) {
  const modalRef = useRef(null);
  useFocusTrap(modalRef, isOpen);
  useBodyScrollLock(isOpen);

  const [testState, setTestState] = useState('idle'); // 'idle' | 'testing' | 'success'
  const [bank] = useState(() => {
    const banks = ['HDFC Bank', 'ICICI Bank', 'Axis Bank', 'State Bank of India'];
    return banks[Math.floor(Math.random() * banks.length)];
  });

  const mandateUrn = candidate?.mandateRef || `MNDT-${bank.slice(0, 4).toUpperCase()}-${Math.floor(100000 + Math.random() * 900000)}`;

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    if (isOpen) window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen || !candidate) return null;

  const handleExecuteTestDebit = () => {
    setTestState('testing');
    setTimeout(() => {
      setTestState('success');
      confetti({ particleCount: 40, spread: 60, origin: { y: 0.6 } });
      if (onMandateVerified) {
        onMandateVerified(candidate.id, mandateUrn);
      }
    }, 1200);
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
      aria-labelledby="upi-mandate-title"
    >
      <div
        ref={modalRef}
        className="bg-white rounded-3xl max-w-md w-full p-6 sm:p-7 shadow-2xl border border-[rgba(15,33,56,0.12)] space-y-5 animate-scaleUp"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-[rgba(15,33,56,0.08)]">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-full bg-[#0F2138] text-white flex items-center justify-center shadow-xs">
              <ShieldCheck className="w-4 h-4 text-[#2FBE7B]" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 id="upi-mandate-title" className="font-heading text-base font-bold text-[#0F2138]">
                  UPI e-Mandate Verification
                </h3>
                <span className="text-[9px] font-mono bg-emerald-50 text-emerald-700 border border-emerald-200 px-1.5 py-0.5 rounded-full font-bold">
                  Prototype Simulation
                </span>
              </div>
              <p className="text-[11px] text-[#63728A]">
                Pre-Authorized Standby Guarantee Simulation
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

        {/* Mandate Card Details */}
        <div className="p-4 bg-gradient-to-br from-[#0F2138] to-[#1E3A5F] text-white rounded-2xl shadow-sm space-y-3 relative overflow-hidden">
          <div className="absolute right-2 -bottom-4 opacity-10">
            <Landmark className="w-28 h-28 text-white" />
          </div>

          <div className="flex items-center justify-between text-[11px] text-[#94A3B8]">
            <span className="font-mono tracking-wider">STANDBY PRE-AUTH TOKEN (PROTOTYPE)</span>
            <span className="bg-[#2FBE7B]/20 text-[#2FBE7B] px-2 py-0.5 rounded-full font-bold text-[10px] border border-[#2FBE7B]/30 flex items-center gap-1">
              <CheckCircle2 className="w-3 h-3" /> ACTIVE
            </span>
          </div>

          <div>
            <span className="text-[10px] text-[#94A3B8] block">Mandate Reference (URN)</span>
            <span className="font-mono text-sm font-bold tracking-wider text-white">
              {mandateUrn}
            </span>
          </div>

          <div className="grid grid-cols-2 gap-2 pt-2 border-t border-white/10 text-xs">
            <div>
              <span className="text-[10px] text-[#94A3B8] block">Candidate</span>
              <span className="font-semibold text-white truncate block">{candidate.name}</span>
            </div>
            <div>
              <span className="text-[10px] text-[#94A3B8] block">Linked Bank</span>
              <span className="font-semibold text-white truncate block">{bank}</span>
            </div>
          </div>

          <div className="flex items-center justify-between text-[11px] pt-1">
            <span className="text-[#94A3B8]">Pre-Auth Upper Limit:</span>
            <span className="font-bold text-[#2FBE7B]">₹{candidate.amount || 250}/cycle</span>
          </div>
        </div>

        {/* Verification Status */}
        {testState === 'idle' && (
          <div className="p-3.5 bg-[#F5F3EC] rounded-xl border border-[rgba(15,33,56,0.08)] space-y-2 text-xs text-[#4B5970]">
            <div className="flex items-center gap-2 text-[#0F2138] font-bold">
              <Clock className="w-4 h-4 text-[#1F8F5C]" />
              <span>Zero-Risk Auto-Execution</span>
            </div>
            <p className="text-[11px] leading-relaxed">
              If an active member defaults past grace period, SubSplit immediately fires this UPI mandate to draw ₹{candidate.amount || 162} into the escrow pool without manual intervention.
            </p>
          </div>
        )}

        {testState === 'testing' && (
          <div className="p-4 bg-[#ECFDF5] rounded-xl border border-[#A7F3D0] flex flex-col items-center justify-center space-y-2.5 text-center">
            <RefreshCw className="w-6 h-6 text-[#1F8F5C] animate-spin" />
            <span className="font-heading text-xs font-bold text-[#065F46]">
              Pinging NPCI Mandate Switch...
            </span>
            <span className="text-[10px] text-[#047857]">
              Simulating ₹1 token validation ping via {bank}
            </span>
          </div>
        )}

        {testState === 'success' && (
          <div className="p-3.5 bg-[#ECFDF5] rounded-xl border border-[#A7F3D0] space-y-1.5 text-xs text-[#065F46] animate-fadeIn">
            <div className="flex items-center gap-2 font-bold text-[#1F8F5C]">
              <CheckCircle2 className="w-4 h-4" />
              <span>Mandate Successfully Verified!</span>
            </div>
            <p className="text-[11px] text-[#047857] leading-relaxed">
              Simulation response code <strong>00 (APPROVED)</strong>. {candidate.name}'s standby seat is pre-authorized with simulated auto-debit.
            </p>
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-[rgba(15,33,56,0.08)]">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-xs font-semibold text-[#63728A] hover:text-[#0F2138] transition-colors cursor-pointer"
          >
            Close
          </button>

          {testState !== 'success' ? (
            <button
              type="button"
              disabled={testState === 'testing'}
              onClick={handleExecuteTestDebit}
              className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#0F2138] hover:bg-[#16324F] text-white text-xs font-bold transition-all shadow-xs cursor-pointer disabled:opacity-50"
            >
              <Sparkles className="w-3.5 h-3.5 text-[#2FBE7B]" />
              <span>{testState === 'testing' ? 'Verifying...' : 'Run Test Verification'}</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={onClose}
              className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#1F8F5C] hover:bg-[#157347] text-white text-xs font-bold transition-all shadow-xs cursor-pointer"
            >
              <CheckCircle2 className="w-3.5 h-3.5 text-white" />
              <span>Done</span>
            </button>
          )}
        </div>
      </div>
    </div>
  </ModalPortal>
);
}
