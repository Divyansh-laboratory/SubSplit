import React, { useEffect, useRef, useState } from 'react';
import { AlertCircle, CreditCard, LockKeyhole, ShieldCheck, X } from 'lucide-react';
import useFocusTrap from '../../utils/useFocusTrap';
import { useBodyScrollLock } from '../../hooks/useBodyScrollLock';
import ModalPortal from '../ui/ModalPortal';

export default function PaytmCheckoutModal({ isOpen, onClose, vault, member, onPaymentComplete }) {
  const [payAmount, setPayAmount] = useState(() =>
    Math.max(0, Number(member?.share || 0) - Number(member?.amountPaid || 0))
  );
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState('');
  const modalRef = useRef(null);

  useFocusTrap(modalRef, isOpen);
  useBodyScrollLock(isOpen);

  useEffect(() => {
    const handleKeyDown = event => {
      if (event.key === 'Escape' && !isProcessing) onClose();
    };
    if (isOpen) window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, isProcessing, onClose]);

  if (!isOpen || !vault || !member) return null;

  const remaining = Math.max(0, Number(member.share || 0) - Number(member.amountPaid || 0));

  const handleCheckout = async () => {
    setError('');
    if (!Number.isFinite(Number(payAmount)) || Number(payAmount) <= 0 || Number(payAmount) > remaining) {
      setError('Enter an amount within the outstanding share.');
      return;
    }

    setIsProcessing(true);
    try {
      const checkoutUrl = await onPaymentComplete?.(
        vault.id,
        member.id,
        Number(payAmount),
        window.crypto.randomUUID()
      );
      if (!checkoutUrl) throw new Error('Secure checkout could not be started.');
      window.location.assign(checkoutUrl);
    } catch (checkoutError) {
      setError(checkoutError.message || 'Secure checkout could not be started.');
      setIsProcessing(false);
    }
  };

  return (
    <ModalPortal>
      <div
        className="fixed inset-0 z-[9999] flex items-center justify-center p-3 sm:p-4 subsplit-modal-backdrop animate-fadeIn"
        onClick={event => {
          if (event.target === event.currentTarget && !isProcessing) onClose();
        }}
        role="dialog"
        aria-modal="true"
        aria-labelledby="payment-modal-title"
      >
        <div
          ref={modalRef}
          className="relative max-h-[92vh] w-full max-w-md space-y-5 overflow-y-auto rounded-[24px] border border-[rgba(15,33,56,0.12)] bg-white p-5 shadow-2xl sm:p-6"
          onClick={event => event.stopPropagation()}
        >
          <div className="flex items-start justify-between border-b border-[rgba(15,33,56,0.08)] pb-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#0F2138] text-white">
                <CreditCard className="h-5 w-5 text-[#2FBE7B]" />
              </div>
              <div>
                <h3 id="payment-modal-title" className="font-heading text-base font-bold text-[#0F2138]">
                  Paytm Secure Checkout
                </h3>
                <p className="text-[11px] text-[#63728A]">{vault.name} · {member.name}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              disabled={isProcessing}
              className="rounded-md p-1.5 text-[#63728A] transition-colors hover:bg-gray-100 hover:text-[#0F2138] disabled:opacity-50"
              aria-label="Close payment modal"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="rounded-2xl border border-[rgba(15,33,56,0.08)] bg-[#F5F3EC] p-4">
            <div className="flex items-center justify-between text-xs">
              <span className="text-[#63728A]">Outstanding share</span>
              <span className="font-bold text-[#0F2138]">₹{remaining.toFixed(2)}</span>
            </div>
            <label htmlFor="payment-amount" className="mb-1 mt-4 block text-xs font-semibold text-[#0F2138]">
              Amount to pay (INR)
            </label>
            <input
              id="payment-amount"
              type="number"
              inputMode="decimal"
              min="1"
              max={remaining}
              step="0.01"
              value={payAmount}
              onChange={event => setPayAmount(event.target.value)}
              className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm font-bold text-[#0F2138] focus:outline-none focus:ring-2 focus:ring-[#0F2138]"
            />
          </div>

          <div className="flex items-start gap-2 rounded-xl border border-emerald-100 bg-emerald-50 p-3 text-[11px] leading-relaxed text-emerald-900">
            <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700" />
            <span>
              Payment is processed securely by Paytm. Your contribution is added to the ledger only after Paytm confirms
              payment through verified checksum callback.
            </span>
          </div>

          {error && (
            <div className="flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs text-rose-800" role="alert">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <button
            type="button"
            onClick={handleCheckout}
            disabled={isProcessing || remaining <= 0}
            className="flex w-full items-center justify-center gap-2 rounded-full bg-[#0F2138] px-4 py-3 text-xs font-semibold text-white shadow-xs transition-colors hover:bg-[#16324F] disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isProcessing ? (
              <>
                <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                <span>Connecting to Paytm checkout...</span>
              </>
            ) : (
              <>
                <LockKeyhole className="h-4 w-4 text-[#2FBE7B]" />
                <span>Continue to Paytm checkout</span>
              </>
            )}
          </button>
          <p className="text-center text-[10px] text-[#63728A]">
            Payment details are entered on Paytm and are never stored by SubSplit.
          </p>
        </div>
      </div>
    </ModalPortal>
  );
}
