import React, { useEffect } from 'react';
import { useBodyScrollLock } from '../../hooks/useBodyScrollLock';
import ModalPortal from './ModalPortal';

export default function UnlockModal({ isOpen, onComplete, vaultName }) {
  useBodyScrollLock(isOpen);

  useEffect(() => {
    if (!isOpen) return;
    const timer = setTimeout(() => {
      onComplete && onComplete();
    }, 650);
    return () => clearTimeout(timer);
  }, [isOpen, onComplete]);

  if (!isOpen) return null;

  return (
    <ModalPortal>
      <div 
        className="fixed inset-0 z-[9999] flex items-center justify-center p-4 subsplit-modal-backdrop animate-fadeIn"
        role="dialog"
        aria-modal="true"
        aria-labelledby="unlock-modal-title"
      >
      <div 
        className="bg-white rounded-[24px] p-8 max-w-sm w-full flex flex-col items-center justify-center text-center shadow-2xl space-y-4"
        style={{ border: '1px solid rgba(15, 33, 56, 0.10)' }}
      >
        {/* Dial Mark doing 1 deliberate rotation + scale click */}
        <div className="w-16 h-16 rounded-full bg-[#0F2138] text-white flex items-center justify-center shadow-md animate-vault-unlock">
          <svg viewBox="0 0 24 24" fill="none" className="w-8 h-8" aria-hidden="true">
            <path
              d="M7 17L17 7"
              stroke="#2FBE7B"
              strokeWidth="3.2"
              strokeLinecap="round"
            />
          </svg>
        </div>

        <div>
          <h3 id="unlock-modal-title" className="font-heading text-lg font-bold text-[#0F2138]">
            Deploying Vault
          </h3>
          <p className="text-xs text-[#63728A] mt-1">
            Setting up micro-escrow smart reserve for {vaultName || 'subscription'}...
          </p>
        </div>
      </div>
    </div>
  </ModalPortal>
);
}
