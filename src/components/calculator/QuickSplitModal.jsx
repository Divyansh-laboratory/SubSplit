import React, { useState, useMemo, useEffect, useRef } from 'react';
import { X, Split, Plus, Trash2, Copy, Check, MessageSquareShare, Calculator, Users } from 'lucide-react';
import { useCurrency } from '../../context/CurrencyContext';
import useFocusTrap from '../../utils/useFocusTrap';
import { useBodyScrollLock } from '../../hooks/useBodyScrollLock';
import ModalPortal from '../ui/ModalPortal';

export default function QuickSplitModal({ 
  isOpen, 
  onClose, 
  onShowToast,
  initialTitle = 'Shared Expense Split',
  initialTotalCost = 1200,
  onLaunchVault
}) {
  const { formatAmount, symbol } = useCurrency();
  const [billTitle, setBillTitle] = useState(initialTitle);
  const [totalAmount, setTotalAmount] = useState(String(initialTotalCost));
  const [splitMode, setSplitMode] = useState('equal'); // 'equal' | 'custom' | 'days'
  const [copied, setCopied] = useState(false);
  const [participants, setParticipants] = useState([
    { id: 1, name: 'Aanya (Host)', amount: 300, days: 30 },
    { id: 2, name: 'Rohan', amount: 300, days: 30 },
    { id: 3, name: 'Saanvi', amount: 300, days: 20 },
    { id: 4, name: 'Kabir', amount: 300, days: 10 }
  ]);
  const modalRef = useRef(null);
  useBodyScrollLock(isOpen);

  useFocusTrap(modalRef, isOpen);

  useEffect(() => {
    if (isOpen) {
      if (initialTitle) setBillTitle(initialTitle);
      if (initialTotalCost) setTotalAmount(String(initialTotalCost));
    }
  }, [isOpen, initialTitle, initialTotalCost]);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    if (isOpen) window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  const numTotal = parseFloat(totalAmount) || 0;

  // Recalculate shares based on split mode
  const calculatedParticipants = useMemo(() => {
    if (splitMode === 'equal') {
      const count = Math.max(1, participants.length);
      const equalShare = Math.round(numTotal / count);
      return participants.map((p, idx) => ({
        ...p,
        calculatedShare: idx === 0 ? numTotal - equalShare * (count - 1) : equalShare
      }));
    }

    if (splitMode === 'days') {
      const totalDays = participants.reduce((sum, p) => sum + (parseInt(p.days, 10) || 0), 0) || 1;
      return participants.map(p => {
        const share = Math.round((numTotal * (parseInt(p.days, 10) || 0)) / totalDays);
        return { ...p, calculatedShare: share };
      });
    }

    // custom mode
    return participants.map(p => ({
      ...p,
      calculatedShare: parseFloat(p.amount) || 0
    }));
  }, [participants, numTotal, splitMode]);

  const totalCalculated = calculatedParticipants.reduce((sum, p) => sum + (p.calculatedShare || 0), 0);
  const difference = numTotal - totalCalculated;

  if (!isOpen) return null;

  const handleAddParticipant = () => {
    const nextId = Date.now();
    setParticipants([
      ...participants,
      { id: nextId, name: `Friend ${participants.length + 1}`, amount: 0, days: 30 }
    ]);
  };

  const handleRemoveParticipant = (id) => {
    if (participants.length <= 2) {
      if (onShowToast) onShowToast("A split requires at least 2 participants.");
      return;
    }
    setParticipants(participants.filter(p => p.id !== id));
  };

  const handleNameChange = (id, newName) => {
    setParticipants(participants.map(p => p.id === id ? { ...p, name: newName } : p));
  };

  const handleAmountChange = (id, newAmt) => {
    setParticipants(participants.map(p => p.id === id ? { ...p, amount: newAmt } : p));
  };

  const handleDaysChange = (id, newDays) => {
    setParticipants(participants.map(p => p.id === id ? { ...p, days: newDays } : p));
  };

  const generateShareText = () => {
    let msg = `🧾 *SubSplit Quick Bill Summary*\n*${billTitle}*\nTotal: ${formatAmount(numTotal)}\nSplit Type: ${splitMode === 'equal' ? 'Equal Split' : splitMode === 'days' ? 'Pro-Rata by Days' : 'Custom Breakdown'}\n\n*Individual Shares:*\n`;
    calculatedParticipants.forEach(p => {
      msg += `• ${p.name}: *${formatAmount(p.calculatedShare)}*${splitMode === 'days' ? ` (${p.days} days)` : ''}\n`;
    });
    msg += `\n🔒 Settled through SubSplit micro-escrow vault\nPay via UPI: subsplit.vault@okhdfcbank`;
    return msg;
  };

  const handleCopySummary = () => {
    navigator.clipboard.writeText(generateShareText());
    setCopied(true);
    if (onShowToast) onShowToast("Breakdown copied to clipboard!");
    setTimeout(() => setCopied(false), 2500);
  };

  const handleWhatsAppShare = () => {
    const text = encodeURIComponent(generateShareText());
    window.open(`https://api.whatsapp.com/send?text=${text}`, '_blank');
  };

  return (
    <ModalPortal>
      <div 
        className="fixed inset-0 z-[9999] flex items-center justify-center p-3 sm:p-4 subsplit-modal-backdrop animate-fadeIn"
        role="dialog"
        aria-modal="true"
        aria-labelledby="quick-split-title"
        onClick={(e) => {
          if (e.target === e.currentTarget) onClose();
        }}
      >
      <div 
        ref={modalRef}
        className="bg-[#FBF9F5] rounded-[24px] max-w-xl w-full max-h-[92vh] flex flex-col shadow-2xl overflow-hidden border border-[rgba(15,33,56,0.15)] animate-scaleUp"
      >
        {/* Header */}
        <div className="bg-[#16324F] text-white p-5 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-[#2FBE7B] text-[#0F2138] flex items-center justify-center font-bold">
              <Split className="w-4 h-4" />
            </div>
            <div>
              <h2 id="quick-split-title" className="font-heading text-xl font-bold">
                Quick Bill Splitter
              </h2>
              <p className="text-xs text-[#94A3B8]">
                Calculate & share ad-hoc bill breakdowns in seconds.
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-full text-white/80 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
            aria-label="Close Quick Splitter"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="p-5 sm:p-6 space-y-4 overflow-y-auto flex-1 text-xs">
          {/* Bill Title & Total Input */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="font-bold text-[#0F2138] block mb-1">Expense Description</label>
              <input
                type="text"
                value={billTitle}
                onChange={(e) => setBillTitle(e.target.value)}
                placeholder="e.g. Annual Spotify Family"
                className="w-full bg-white border border-gray-300 rounded-lg px-3 py-2 text-xs text-[#0F2138] focus:outline-none focus:ring-2 focus:ring-[#0F2138]"
              />
            </div>
            <div>
              <label className="font-bold text-[#0F2138] block mb-1">Total Bill Amount ({symbol})</label>
              <input
                type="number"
                value={totalAmount}
                onChange={(e) => setTotalAmount(e.target.value)}
                placeholder="e.g. 1200"
                className="w-full bg-white border border-gray-300 rounded-lg px-3 py-2 text-xs font-bold text-[#0F2138] focus:outline-none focus:ring-2 focus:ring-[#0F2138]"
              />
            </div>
          </div>

          {/* Split Mode Selector */}
          <div>
            <label className="font-bold text-[#0F2138] block mb-1.5">Split Mode</label>
            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => setSplitMode('equal')}
                className={`py-2 px-3 rounded-lg font-semibold text-center transition-all cursor-pointer ${
                  splitMode === 'equal'
                    ? 'bg-[#0F2138] text-white shadow-xs'
                    : 'bg-white text-[#4B5970] border border-gray-200 hover:bg-gray-50'
                }`}
              >
                Equal Share
              </button>
              <button
                type="button"
                onClick={() => setSplitMode('days')}
                className={`py-2 px-3 rounded-lg font-semibold text-center transition-all cursor-pointer ${
                  splitMode === 'days'
                    ? 'bg-[#0F2138] text-white shadow-xs'
                    : 'bg-white text-[#4B5970] border border-gray-200 hover:bg-gray-50'
                }`}
              >
                Pro-Rata Days
              </button>
              <button
                type="button"
                onClick={() => setSplitMode('custom')}
                className={`py-2 px-3 rounded-lg font-semibold text-center transition-all cursor-pointer ${
                  splitMode === 'custom'
                    ? 'bg-[#0F2138] text-white shadow-xs'
                    : 'bg-white text-[#4B5970] border border-gray-200 hover:bg-gray-50'
                }`}
              >
                Custom Exact
              </button>
            </div>
          </div>

          {/* Participants Table */}
          <div className="bg-white rounded-xl border border-[rgba(15,33,56,0.1)] p-4 space-y-3">
            <div className="flex items-center justify-between">
              <span className="font-bold text-[#0F2138] flex items-center gap-1.5">
                <Users className="w-3.5 h-3.5 text-[#2FBE7B]" />
                <span>Participants ({participants.length})</span>
              </span>

              <button
                type="button"
                onClick={handleAddParticipant}
                className="flex items-center gap-1 text-[11px] font-bold text-[#1F8F5C] hover:text-[#0F2138] bg-[#ECFDF5] hover:bg-[#D1FAE5] px-2.5 py-1 rounded-full border border-[#A7F3D0] transition-colors cursor-pointer"
              >
                <Plus className="w-3 h-3" />
                <span>Add Person</span>
              </button>
            </div>

            <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
              {calculatedParticipants.map((p, idx) => (
                <div 
                  key={p.id}
                  className="flex items-center justify-between gap-2 p-2 bg-[#FBF9F5] rounded-lg border border-[rgba(15,33,56,0.06)]"
                >
                  <div className="flex items-center gap-2 flex-1">
                    <span className="w-6 h-6 rounded-full bg-[#0F2138] text-white font-bold text-[10px] flex items-center justify-center flex-shrink-0">
                      {idx + 1}
                    </span>
                    <input
                      type="text"
                      value={p.name}
                      onChange={(e) => handleNameChange(p.id, e.target.value)}
                      className="bg-transparent font-semibold text-[#0F2138] focus:outline-none focus:border-b focus:border-[#0F2138] text-xs w-28 sm:w-36"
                    />
                  </div>

                  {splitMode === 'days' && (
                    <div className="flex items-center gap-1">
                      <input
                        type="number"
                        min="1"
                        max="365"
                        value={p.days}
                        onChange={(e) => handleDaysChange(p.id, e.target.value)}
                        className="w-14 bg-white border border-gray-300 rounded px-1.5 py-1 text-center text-xs text-[#0F2138]"
                      />
                      <span className="text-[10px] text-[#63728A]">days</span>
                    </div>
                  )}

                  {splitMode === 'custom' && (
                    <div className="flex items-center gap-1">
                      <span className="text-gray-400">{symbol}</span>
                      <input
                        type="number"
                        value={p.amount}
                        onChange={(e) => handleAmountChange(p.id, e.target.value)}
                        className="w-20 bg-white border border-gray-300 rounded px-1.5 py-1 text-right text-xs font-bold text-[#0F2138]"
                      />
                    </div>
                  )}

                  <div className="flex items-center gap-2">
                    <span className="font-heading font-bold text-xs text-[#1F8F5C] min-w-16 text-right">
                      {formatAmount(p.calculatedShare)}
                    </span>

                    <button
                      type="button"
                      onClick={() => handleRemoveParticipant(p.id)}
                      className="text-gray-400 hover:text-[#FF6B54] p-1 transition-colors cursor-pointer"
                      title="Remove participant"
                      disabled={participants.length <= 2}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* Total Balance Check */}
            {splitMode === 'custom' && Math.abs(difference) > 0 && (
              <div className="bg-[#FFFBEB] text-[#B45309] p-2.5 rounded-lg border border-[#FDE68A] text-[11px] flex items-center justify-between">
                <span>Sum doesn't match total bill:</span>
                <strong>Difference: {formatAmount(difference)}</strong>
              </div>
            )}
          </div>
        </div>

        {/* Footer Actions with WhatsApp and Copy */}
        <div className="bg-white p-4 border-t border-[rgba(15,33,56,0.1)] flex flex-wrap items-center justify-between gap-3">
          <div className="text-[11px] text-[#63728A]">
            Total: <strong className="text-[#0F2138]">{formatAmount(numTotal)}</strong> • {participants.length} shares
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleCopySummary}
              className="flex items-center gap-1.5 px-3 py-2 rounded-full border border-gray-300 hover:bg-gray-50 text-xs font-semibold text-[#0F2138] transition-colors cursor-pointer"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-[#2FBE7B]" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copied ? 'Copied' : 'Copy'}</span>
            </button>

            <button
              onClick={handleWhatsAppShare}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-[#25D366] hover:bg-[#20BA5A] text-white text-xs font-bold transition-all cursor-pointer shadow-xs"
            >
              <MessageSquareShare className="w-3.5 h-3.5" />
              <span>Share WhatsApp</span>
            </button>

            {onLaunchVault && (
              <button
                onClick={() => {
                  onLaunchVault({
                    name: billTitle,
                    category: 'Shared Bill',
                    totalCost: numTotal,
                    period: 'month',
                    targetSeats: participants.length
                  });
                  onClose();
                }}
                className="flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-[#0F2138] hover:bg-[#16324F] text-white text-xs font-bold transition-all cursor-pointer shadow-xs"
              >
                <Split className="w-3.5 h-3.5 text-[#2FBE7B]" />
                <span>Create Vault</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  </ModalPortal>
);
}
