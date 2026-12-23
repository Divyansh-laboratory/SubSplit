import React, { useState, useEffect, useRef } from 'react';
import { X, CheckCircle2, ShieldCheck, Landmark, RefreshCw, FileText, Sparkles, Copy, Check } from 'lucide-react';
import useFocusTrap from '../../utils/useFocusTrap';
import confetti from '../../utils/confetti';
import { copyToClipboard } from '../../utils/clipboard';
import CustomDropdown from '../ui/CustomDropdown';
import { useBodyScrollLock } from '../../hooks/useBodyScrollLock';
import ModalPortal from '../ui/ModalPortal';

export default function PaymentProofModal({
  isOpen,
  onClose,
  member,
  vault,
  onVerifyAndMarkPaid,
  onShowToast
}) {
  const modalRef = useRef(null);
  useFocusTrap(modalRef, isOpen);
  useBodyScrollLock(isOpen);

  const [utrNumber, setUtrNumber] = useState('');
  const [bankName, setBankName] = useState('HDFC Bank');
  const [isVerifying, setIsVerifying] = useState(false);
  const [isVerified, setIsVerified] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (member && isOpen) {
      const generated = member.paymentRef?.replace('•••• ', '428190') || `4281${Math.floor(10000000 + Math.random() * 90000000)}`;
      setUtrNumber(generated);
      setIsVerified(member.status === 'Paid');
      setIsVerifying(false);
    }
  }, [member, isOpen]);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    if (isOpen) window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen || !member) return null;

  const handleSimulateAutoCheck = () => {
    if (!utrNumber || utrNumber.length < 8) {
      if (onShowToast) onShowToast("Please enter a valid 12-digit UPI UTR number.");
      return;
    }

    setIsVerifying(true);
    setTimeout(() => {
      setIsVerifying(false);
      setIsVerified(true);
      confetti({ particleCount: 50, spread: 60, origin: { y: 0.6 } });
      if (onVerifyAndMarkPaid) {
        onVerifyAndMarkPaid(member.id, utrNumber, bankName);
      }
      if (onShowToast) {
        onShowToast(`UTR ${utrNumber} reconciled successfully in prototype simulation.`);
      }
    }, 1000);
  };

  const handleCopyUtr = async () => {
    const success = await copyToClipboard(utrNumber);
    if (success) {
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    }
  };

  const amount = member.share || member.cost || 162;

  return (
    <ModalPortal>
      <div
        className="fixed inset-0 z-[9999] flex items-center justify-center p-4 subsplit-modal-backdrop animate-fadeIn"
        onClick={(e) => {
          if (e.target === e.currentTarget) onClose();
        }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="proof-modal-title"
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
              <Landmark className="w-4 h-4 text-[#2FBE7B]" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 id="proof-modal-title" className="font-heading text-base font-bold text-[#0F2138]">
                  Bank Reconciliation & Proof
                </h3>
                <span className="text-[9px] font-mono bg-emerald-50 text-emerald-700 border border-emerald-200 px-1.5 py-0.5 rounded-full font-bold">
                  Prototype Simulation
                </span>
              </div>
              <p className="text-[11px] text-[#63728A]">
                Peer Payment Proof & Ledger Reconciliation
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

        {/* Member and Vault Context */}
        <div className="p-3.5 bg-[#F5F3EC] rounded-2xl border border-[rgba(15,33,56,0.08)] flex items-center justify-between text-xs">
          <div className="flex items-center gap-2.5">
            <div
              className="w-8 h-8 rounded-full text-white flex items-center justify-center font-bold text-xs"
              style={{ backgroundColor: member.bg || '#2FBE7B' }}
            >
              {member.initial || member.name.charAt(0)}
            </div>
            <div>
              <span className="font-bold text-[#0F2138] block">{member.name}</span>
              <span className="text-[#63728A] text-[11px]">{vault?.name || 'Subscription Vault'}</span>
            </div>
          </div>

          <div className="text-right">
            <span className="text-[10px] text-[#63728A] block uppercase font-mono">Amount Due</span>
            <span className="font-heading text-base font-black text-[#0F2138]">₹{amount}</span>
          </div>
        </div>

        {/* UTR Reference Input & Bank Selection */}
        <div className="space-y-3">
          <div>
            <label className="block text-xs font-semibold text-[#0F2138] mb-1">
              Bank UPI Reference / UTR Number (12 Digits)
            </label>
            <div className="relative">
              <input
                type="text"
                maxLength="16"
                value={utrNumber}
                onChange={(e) => setUtrNumber(e.target.value.replace(/[^0-9]/g, ''))}
                placeholder="428190382910"
                className="w-full px-3 py-2 text-xs font-mono font-bold tracking-wider rounded-xl border border-[rgba(15,33,56,0.15)] focus:outline-none focus:ring-2 focus:ring-[#0F2138] bg-white pr-9"
              />
              <button
                type="button"
                onClick={handleCopyUtr}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#63728A] hover:text-[#0F2138]"
                title="Copy UTR"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-[#1F8F5C]" /> : <Copy className="w-3.5 h-3.5" />}
              </button>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#0F2138] mb-1">
              Remitting Bank
            </label>
            <CustomDropdown
              value={bankName}
              onChange={setBankName}
              options={[
                { value: 'HDFC Bank', label: 'HDFC Bank' },
                { value: 'ICICI Bank', label: 'ICICI Bank' },
                { value: 'State Bank of India', label: 'State Bank of India (SBI)' },
                { value: 'Axis Bank', label: 'Axis Bank' },
                { value: 'Kotak Mahindra Bank', label: 'Kotak Mahindra Bank' },
                { value: 'Paytm Payments Bank', label: 'Paytm Payments Bank' }
              ]}
              fullWidth={true}
              size="sm"
              buttonClassName="rounded-xl px-3 py-2 bg-white border-[rgba(15,33,56,0.15)] text-xs font-medium"
              menuClassName="w-full"
              menuAlign="left"
            />
          </div>
        </div>

        {/* Verification State Box */}
        {isVerifying && (
          <div className="p-4 bg-[#ECFDF5] rounded-xl border border-[#A7F3D0] flex flex-col items-center justify-center space-y-2 text-center">
            <RefreshCw className="w-6 h-6 text-[#1F8F5C] animate-spin" />
            <span className="font-heading text-xs font-bold text-[#065F46]">
              Querying NPCI IMPS Switch...
            </span>
            <span className="text-[10px] text-[#047857]">
              Validating RRN checksum and escrow account credit
            </span>
          </div>
        )}

        {isVerified && (
          <div className="p-3.5 bg-[#ECFDF5] rounded-xl border border-[#A7F3D0] space-y-1.5 text-xs text-[#065F46] animate-fadeIn">
            <div className="flex items-center gap-2 font-bold text-[#1F8F5C]">
              <CheckCircle2 className="w-4 h-4" />
              <span>Settlement Reconciled & Verified</span>
            </div>
            <p className="text-[11px] text-[#047857] leading-relaxed">
              UTR <strong>{utrNumber}</strong> confirmed with {bankName}. Escrow pool credited with ₹{amount}.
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
            Cancel
          </button>

          {!isVerified ? (
            <button
              type="button"
              disabled={isVerifying || !utrNumber}
              onClick={handleSimulateAutoCheck}
              className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#0F2138] hover:bg-[#16324F] text-white text-xs font-bold transition-all shadow-xs cursor-pointer disabled:opacity-50"
            >
              <Sparkles className="w-3.5 h-3.5 text-[#2FBE7B]" />
              <span>{isVerifying ? 'Reconciling...' : 'Verify Bank UTR'}</span>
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
