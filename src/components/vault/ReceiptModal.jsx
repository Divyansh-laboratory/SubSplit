import React, { useState, useEffect, useRef } from 'react';
import { X, Printer, CheckCircle2, ShieldCheck, Download, Copy, Check, FileText, Info } from 'lucide-react';
import useFocusTrap from '../../utils/useFocusTrap';
import { useBodyScrollLock } from '../../hooks/useBodyScrollLock';
import ModalPortal from '../ui/ModalPortal';

export default function ReceiptModal({ isOpen, onClose, vault, member }) {
  const [copiedLink, setCopiedLink] = useState(false);
  const [showLookupInfo, setShowLookupInfo] = useState(false);
  const modalRef = useRef(null);

  useFocusTrap(modalRef, isOpen);
  useBodyScrollLock(isOpen);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    if (isOpen) window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen || !vault || !member) return null;

  const utr = member.paymentRef ? member.paymentRef.replace('•••• ', 'UPI-849204-') : 'UPI-983427-4092';
  const timestamp = member.statusDate || 'Sep 22, 2026 • 14:32 IST';
  const amount = member.amountPaid || member.share || 162;
  const receiptNumber = `REC-${vault.id.toUpperCase()}-${member.id}-${new Date().getFullYear()}`;

  const handlePrint = () => {
    window.print();
  };

  const handleCopyLink = () => {
    const shareableUrl = `${window.location.origin}/#receipt-${receiptNumber}`;
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(shareableUrl).catch(() => {});
      }
    } catch {}
    setCopiedLink(true);
    setShowLookupInfo(true);
    setTimeout(() => setCopiedLink(false), 2500);
  };

  return (
    <ModalPortal>
      <div 
        className="fixed inset-0 z-[9999] flex items-center justify-center p-4 subsplit-modal-backdrop animate-fadeIn print:p-0 print:bg-white"
        onClick={(e) => {
          if (e.target === e.currentTarget) onClose();
        }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="receipt-modal-title"
    >
      <div 
        ref={modalRef}
        className="bg-white rounded-[24px] max-w-lg w-full p-6 sm:p-8 space-y-6 shadow-2xl relative print:shadow-none print:border-none print:max-w-none print:rounded-none max-h-[92vh] overflow-y-auto animate-scaleUp"
        style={{ border: '1px solid rgba(15, 33, 56, 0.12)' }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Controls (Hidden in print) */}
        <div className="flex items-center justify-between pb-3 border-b border-[rgba(15,33,56,0.08)] print:hidden">
          <div className="flex items-center gap-2">
            <FileText className="w-4 h-4 text-[#1F8F5C]" />
            <h3 id="receipt-modal-title" className="font-heading text-sm font-bold text-[#0F2138]">
              Digital Escrow Receipt
            </h3>
            <span className="text-[10px] font-bold bg-[#F5F3EC] text-[#63728A] px-2 py-0.5 rounded-full border border-[rgba(15,33,56,0.1)]">
              Prototype Verification
            </span>
          </div>
          <button 
            onClick={onClose}
            className="p-1 rounded-md text-[#4B5970] hover:text-[#0F2138] hover:bg-gray-100 transition-colors cursor-pointer"
            aria-label="Close receipt"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Official Printable Receipt Card */}
        <div className="border border-[rgba(15,33,56,0.12)] rounded-2xl p-5 sm:p-6 bg-[#FBFBFA] space-y-5 print:border-black">
          {/* Header */}
          <div className="flex items-start justify-between border-b border-[rgba(15,33,56,0.08)] pb-4">
            <div>
              <div className="flex items-center gap-2">
                <span className="font-heading font-extrabold text-lg text-[#0F2138]">SubSplit</span>
                <span className="text-[10px] bg-[#ECFDF5] text-[#1F8F5C] px-2 py-0.5 rounded-full font-mono font-bold">
                  VERIFIED DEPOSIT
                </span>
              </div>
              <p className="text-[11px] text-[#4B5970] mt-0.5">
                SubSplit Technologies Pvt. Ltd. • CIN: U72900KA2026PTC184920
              </p>
            </div>
            <div className="text-right">
              <span className="font-mono text-xs font-bold text-[#0F2138] block">
                {receiptNumber}
              </span>
              <span className="text-[10px] text-[#63728A]">
                {timestamp}
              </span>
            </div>
          </div>

          {/* Member & Vault Details */}
          <div className="grid grid-cols-2 gap-4 text-xs">
            <div>
              <span className="text-[#63728A] block text-[10px] uppercase font-mono">Contributor:</span>
              <span className="font-bold text-[#0F2138] text-sm">{member.name}</span>
              <span className="text-[#4B5970] block text-[11px]">Member ID: {member.id}</span>
            </div>
            <div>
              <span className="text-[#63728A] block text-[10px] uppercase font-mono">Subscription Vault:</span>
              <span className="font-bold text-[#0F2138] text-sm">{vault.name}</span>
              <span className="text-[#4B5970] block text-[11px]">Plan Cost: ₹{vault.totalCost}/cycle</span>
            </div>
          </div>

          {/* Ledger Breakdown Table */}
          <div className="border-t border-b border-[rgba(15,33,56,0.08)] py-3 space-y-2 text-xs">
            <div className="flex justify-between text-[#4B5970]">
              <span>Individual Cost-Share (Equal Pro-Rata)</span>
              <span className="font-mono font-medium text-[#0F2138]">₹{amount}.00</span>
            </div>
            <div className="flex justify-between text-[#4B5970]">
              <span>Micro-Escrow Smart Hold Fee (Peer-to-Peer)</span>
              <span className="font-mono font-medium text-[#1F8F5C]">₹0.00</span>
            </div>
            <div className="flex justify-between text-[#4B5970]">
              <span>UPI Settlement Gateway Cost</span>
              <span className="font-mono font-medium text-[#1F8F5C]">₹0.00</span>
            </div>
            <div className="flex justify-between pt-2 border-t border-[rgba(15,33,56,0.08)] font-bold text-sm text-[#0F2138]">
              <span>Total Micro-Escrow Funded</span>
              <span className="font-mono font-black text-base text-[#1F8F5C]">₹{amount}.00</span>
            </div>
          </div>

          {/* Financial & Cryptographic Audit Proof */}
          <div className="space-y-1.5 text-[11px] text-[#4B5970]">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-3.5 h-3.5 text-[#1F8F5C]" />
              <span className="font-bold text-[#0F2138]">Bank Reference / UTR:</span>
              <span className="font-mono bg-white px-1.5 py-0.5 rounded border border-gray-200">{utr}</span>
            </div>
            <p className="text-[10px] leading-relaxed text-[#63728A]">
              This digital receipt certifies that funds have been received and locked into the shared vault escrow pool. Funds are released exclusively to the designated account organizer upon subscription renewal confirmation.
            </p>
          </div>
        </div>

        {/* Modal Action Buttons (Hidden in print) */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-2 print:hidden">
          <button
            onClick={handleCopyLink}
            className="w-full sm:w-auto px-4 py-2 rounded-full bg-white hover:bg-gray-50 border border-[rgba(15,33,56,0.12)] text-[#0F2138] text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
          >
            {copiedLink ? <Check className="w-3.5 h-3.5 text-[#1F8F5C]" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copiedLink ? 'Link Copied' : 'Copy Verification Link'}</span>
          </button>

          <button
            onClick={handlePrint}
            className="w-full sm:w-auto px-5 py-2 rounded-full bg-[#0F2138] hover:bg-[#16324F] text-white text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer shadow-xs"
          >
            <Printer className="w-3.5 h-3.5 text-[#2FBE7B]" />
            <span>Print / Save PDF</span>
          </button>
        </div>
      </div>
    </div>
  </ModalPortal>
);
}
