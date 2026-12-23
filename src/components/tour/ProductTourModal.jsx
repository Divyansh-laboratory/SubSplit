import React, { useState, useEffect, useRef } from 'react';
import { X, ArrowRight, ArrowLeft, ShieldCheck, QrCode, Users, Sliders, PieChart, Lock, Sparkles, Check, Wallet } from 'lucide-react';
import useFocusTrap from '../../utils/useFocusTrap';
import { useBodyScrollLock } from '../../hooks/useBodyScrollLock';
import ModalPortal from '../ui/ModalPortal';

const TOUR_STEPS = [
  {
    step: 1,
    title: 'Automated Micro-Escrow',
    subtitle: 'Zero awkward debt reminders & zero personal liability',
    description: 'SubSplit introduces peer-to-peer micro-escrow. Member shares are collected and held in escrow before your subscription billing date hits. The host card is charged only when 100% of the funds are locked in.',
    icon: ShieldCheck,
    accent: '#2FBE7B',
    tag: 'Escrow Security'
  },
  {
    step: 2,
    title: 'Instant Dynamic UPI & Receipts',
    subtitle: 'Pay via Google Pay, PhonePe, Paytm with 1 tap',
    description: 'Each member gets a dynamic UPI QR Code and deep-intent link with precise paisa-level amount pre-filled. Every payment generates a cryptographically masked digital receipt with transaction UTR.',
    icon: QrCode,
    accent: '#10B981',
    tag: 'Zero Friction UPI'
  },
  {
    step: 3,
    title: 'Standby Auto-Replacement Queue',
    subtitle: 'Never pay for a ghosting friend again',
    description: 'Vault owners configure a customized Grace Period (1-7 days). If a member fails to settle by the deadline, SubSplit’s scheduled engine automatically defaults them and promotes the next pre-authorized standby candidate.',
    icon: Users,
    accent: '#3B82F6',
    tag: 'Automated Resilience'
  },
  {
    step: 4,
    title: 'Dynamic Pro-Rata Engine',
    subtitle: 'Fair cost allocation based on actual usage, not headcount',
    description: 'For shared cloud storage (e.g. 2TB iCloud/Google One) or variable usage tiers, our Pro-Rata Engine lets members pay for the exact gigabytes or days they actually consume.',
    icon: Sliders,
    accent: '#8B5CF6',
    tag: 'Precision Mathematics'
  },
  {
    step: 5,
    title: 'Axio-Grade Spend Tracker & Bank SMS Sync',
    subtitle: 'Automate daily expense tracking and 1-click group splitting',
    description: 'Track liquid bank balances, credit card due dates, and daily expenses. Our smart Regex SMS parser ingests HDFC, ICICI, SBI, and UPI alerts with 1 tap, letting you instantly split shared expenses into SubSplit vaults.',
    icon: Wallet,
    accent: '#00BAF2',
    tag: 'Automated Cashflow'
  },
  {
    step: 6,
    title: 'Spend Insights & Plan Optimizer',
    subtitle: 'See real-time annual savings across your subscription stack',
    description: 'Explore our built-in Plan Optimizer to simulate family vs solo subscription costs, find lower tiers, and export full tax-compliant audit logs directly to CSV.',
    icon: PieChart,
    accent: '#F59E0B',
    tag: 'Financial Intelligence'
  },
  {
    step: 7,
    title: 'DPDP Act 2023 & Brave Shields Clean',
    subtitle: '100% Local typography with zero 3rd-party ad trackers',
    description: 'We respect privacy. SubSplit strictly collects only essential operational data, utilizes client-side storage, and complies with India’s Digital Personal Data Protection Act 2023 with full data export and right to be forgotten.',
    icon: Lock,
    accent: '#EC4899',
    tag: 'Statutory Privacy'
  }
];

export default function ProductTourModal({ isOpen, onClose, onOpenOptimizer, onShowToast }) {
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const modalRef = useRef(null);
  useBodyScrollLock(isOpen);

  useFocusTrap(modalRef, isOpen);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (!isOpen) return;
      if (e.key === 'ArrowRight') {
        setCurrentStepIndex(prev => Math.min(TOUR_STEPS.length - 1, prev + 1));
      } else if (e.key === 'ArrowLeft') {
        setCurrentStepIndex(prev => Math.max(0, prev - 1));
      } else if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const current = TOUR_STEPS[currentStepIndex];
  const Icon = current.icon;
  const isLast = currentStepIndex === TOUR_STEPS.length - 1;

  const handleNext = () => {
    if (isLast) {
      onClose();
      if (onShowToast) onShowToast("Tour complete! Enjoy exploring SubSplit.");
    } else {
      setCurrentStepIndex(prev => prev + 1);
    }
  };

  const handlePrev = () => {
    setCurrentStepIndex(prev => Math.max(0, prev - 1));
  };

  return (
    <ModalPortal>
      <div 
        className="fixed inset-0 z-[9999] flex items-center justify-center p-3 sm:p-4 subsplit-modal-backdrop animate-fadeIn"
        role="dialog"
        aria-modal="true"
        aria-labelledby="tour-modal-title"
        onClick={(e) => {
          if (e.target === e.currentTarget) onClose();
        }}
    >
      <div 
        ref={modalRef}
        className="bg-[#FBF9F5] rounded-[24px] max-w-xl w-full shadow-2xl overflow-hidden border border-[rgba(15,33,56,0.15)] flex flex-col animate-scaleUp"
      >
        {/* Header */}
        <div className="bg-[#16324F] text-white p-5 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-[#2FBE7B]" />
            <span className="text-xs font-bold text-[#94A3B8] uppercase tracking-wider">
              SubSplit Feature Showcase
            </span>
          </div>

          <div className="flex items-center gap-3">
            <span className="text-xs font-mono text-white/70">
              {currentStepIndex + 1} of {TOUR_STEPS.length}
            </span>
            <button
              onClick={onClose}
              className="p-1.5 rounded-full text-white/80 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
              aria-label="Close tour"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Tour Body */}
        <div className="p-6 sm:p-8 space-y-6 flex-1">
          {/* Step Pill & Icon */}
          <div className="flex items-center justify-between">
            <span 
              className="px-3 py-1 rounded-full text-xs font-bold text-white shadow-2xs"
              style={{ backgroundColor: current.accent }}
            >
              {current.tag}
            </span>

            <div 
              className="w-12 h-12 rounded-2xl flex items-center justify-center shadow-xs"
              style={{ backgroundColor: `${current.accent}20` }}
            >
              <Icon className="w-6 h-6" style={{ color: current.accent }} />
            </div>
          </div>

          {/* Title & Description */}
          <div className="space-y-2">
            <h2 id="tour-modal-title" className="font-heading text-2xl sm:text-3xl font-extrabold text-[#0F2138] tracking-tight">
              {current.title}
            </h2>
            <h3 className="font-heading text-sm sm:text-base font-semibold text-[#63728A]">
              {current.subtitle}
            </h3>
            <p className="text-xs sm:text-sm text-[#4B5970] leading-relaxed pt-2">
              {current.description}
            </p>
          </div>

          {/* Step Progress Indicators */}
          <div className="flex items-center gap-2 pt-2">
            {TOUR_STEPS.map((s, idx) => (
              <button
                key={s.step}
                onClick={() => setCurrentStepIndex(idx)}
                className={`h-2 rounded-full transition-all cursor-pointer ${
                  idx === currentStepIndex
                    ? 'w-8 bg-[#0F2138]'
                    : 'w-2 bg-gray-300 hover:bg-gray-400'
                }`}
                aria-label={`Go to step ${s.step}`}
              />
            ))}
          </div>
        </div>

        {/* Footer Navigation */}
        <div className="bg-white p-4 sm:p-5 border-t border-[rgba(15,33,56,0.1)] flex items-center justify-between gap-3">
          <button
            onClick={handlePrev}
            disabled={currentStepIndex === 0}
            className={`flex items-center gap-1.5 px-3.5 py-2 rounded-full border border-gray-300 text-xs font-semibold transition-colors cursor-pointer ${
              currentStepIndex === 0
                ? 'opacity-40 cursor-not-allowed text-gray-400'
                : 'text-[#0F2138] hover:bg-gray-50'
            }`}
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Previous</span>
          </button>

          <div className="flex items-center gap-2">
            {currentStepIndex === 4 && onOpenOptimizer && (
              <button
                onClick={() => {
                  onClose();
                  onOpenOptimizer();
                }}
                className="px-3.5 py-2 rounded-full bg-[#ECFDF5] hover:bg-[#D1FAE5] text-[#1F8F5C] border border-[#A7F3D0] text-xs font-bold transition-all cursor-pointer shadow-2xs"
              >
                Launch Optimizer
              </button>
            )}

            <button
              onClick={handleNext}
              className="flex items-center gap-1.5 px-5 py-2 rounded-full bg-[#0F2138] hover:bg-[#16324F] text-white text-xs font-bold transition-all cursor-pointer shadow-xs"
            >
              <span>{isLast ? 'Complete Tour' : 'Next Feature'}</span>
              {isLast ? <Check className="w-4 h-4 text-[#2FBE7B]" /> : <ArrowRight className="w-4 h-4 text-[#2FBE7B]" />}
            </button>
          </div>
        </div>
      </div>
    </div>
  </ModalPortal>
);
}
