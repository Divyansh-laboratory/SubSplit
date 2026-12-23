import React, { useState, useEffect, useRef } from 'react';
import { X, Download, ShieldCheck, Trash2, Lock, LogOut, LogIn, User } from 'lucide-react';
import { vaultService } from '../../api/vaultService';
import { useAuth } from '../../context/AuthContext';
import useFocusTrap from '../../utils/useFocusTrap';
import { useBodyScrollLock } from '../../hooks/useBodyScrollLock';
import ModalPortal from '../ui/ModalPortal';

export default function PrivacyModal({ isOpen, onClose, onShowToast, onOpenLegal, onOpenAuth }) {
  const { currentUser, isAuthenticated, logout } = useAuth();
  const [confirmDelete, setConfirmDelete] = useState(false);
  const modalRef = useRef(null);
  useBodyScrollLock(isOpen);

  useFocusTrap(modalRef, isOpen);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    if (isOpen) {
      window.addEventListener('keydown', handleKeyDown);
    }
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleLogout = () => {
    logout();
    onClose();
    if (onShowToast) {
      onShowToast("You have been signed out successfully.");
    }
  };

  const handleDownloadData = () => {
    const data = vaultService.exportUserData(currentUser?.id, currentUser || {});
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `subsplit-data-export-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    if (onShowToast) {
      onShowToast("Your account data export has been downloaded (JSON).");
    }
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
      aria-labelledby="privacy-modal-title"
    >
      <div 
        ref={modalRef}
        className="bg-white rounded-[22px] max-w-lg w-full p-6 sm:p-7 space-y-4 shadow-2xl text-xs animate-scaleUp"
        style={{ border: '1px solid rgba(15, 33, 56, 0.10)' }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between pb-3 border-b border-[rgba(15,33,56,0.08)]">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-[#2FBE7B]" />
            <h3 id="privacy-modal-title" className="font-heading text-base font-bold text-[#0F2138]">
              Privacy & Data Protection
            </h3>
          </div>
          <button 
            onClick={onClose}
            className="p-1 rounded-md text-[#63728A] hover:text-[#0F2138] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Active Account Authentication Status Bar */}
        <div className="bg-[#FBF9F5] rounded-xl p-3.5 border border-[rgba(15,33,56,0.1)] flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <div 
              className="w-8 h-8 rounded-full text-white flex items-center justify-center font-bold text-xs flex-shrink-0 shadow-2xs"
              style={{ backgroundColor: currentUser?.bg || '#63728A' }}
            >
              {currentUser?.initial || 'G'}
            </div>
            <div className="min-w-0">
              <span className="font-bold text-[#0F2138] block truncate">
                {isAuthenticated ? currentUser?.name : 'Guest User'}
              </span>
              <span className="text-[11px] text-[#63728A] block truncate font-mono">
                {isAuthenticated ? currentUser?.email : 'Not logged in'}
              </span>
            </div>
          </div>

          <div>
            {isAuthenticated ? (
              <button
                onClick={handleLogout}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold text-[#E11D48] bg-red-50 hover:bg-red-100 transition-colors cursor-pointer border border-red-200"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Sign Out</span>
              </button>
            ) : (
              <button
                onClick={() => {
                  onClose();
                  onOpenAuth && onOpenAuth('login');
                }}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold text-white bg-[#0F2138] hover:bg-[#16324F] transition-colors cursor-pointer shadow-xs"
              >
                <LogIn className="w-3.5 h-3.5 text-[#2FBE7B]" />
                <span>Log In</span>
              </button>
            )}
          </div>
        </div>

        {/* Masked Identifiers Confirmation */}
        <div className="bg-[#F5F3EC] rounded-xl p-4 space-y-2 border border-[rgba(15,33,56,0.08)]">
          <div className="flex items-center gap-2 font-bold text-[#0F2138]">
            <Lock className="w-3.5 h-3.5 text-[#1F8F5C]" />
            <span>Masked Financial Identifiers</span>
          </div>
          <p className="text-xs text-[#63728A] leading-relaxed">
            All stored payment tokens, UPI VPAs, and transaction references are masked except the last 4 characters (e.g. <code>•••• 4092</code>). Raw credit card numbers and full banking VPAs are never stored in SubSplit databases.
          </p>
        </div>

        {/* Scoped Visibility Confirmation */}
        <div className="space-y-1.5 text-xs text-[#4B5970]">
          <span className="font-bold text-[#0F2138] block">API Visibility Scoping</span>
          <p className="leading-relaxed">
            Vault query endpoints enforce strict user tenancy: you can only query vaults and ledger records where you are an active member or verified owner.
          </p>
        </div>

        {/* DPDP Act 2023 Statutory Rights */}
        <div className="bg-[#ECFDF5] rounded-xl p-3.5 border border-[#A7F3D0] space-y-1.5 text-xs text-[#065F46]">
          <div className="flex items-center justify-between">
            <span className="font-bold text-[#065F46] flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-[#1F8F5C]" />
              DPDP Act 2023 Rights (Data Principal)
            </span>
            <button
              onClick={() => {
                onClose();
                onOpenLegal && onOpenLegal('privacy');
              }}
              className="text-[11px] font-bold text-[#1F8F5C] hover:underline cursor-pointer"
            >
              Full Policy &rarr;
            </button>
          </div>
          <p className="text-[11px] leading-relaxed text-[#047857]">
            You have the statutory right to access, correct, erase your personal data, or submit grievances to our designated Grievance Officer (<code className="bg-white/80 px-1 rounded text-[#065F46]">grievance@subsplit.app</code>).
          </p>
        </div>

        {/* Action Buttons */}
        <div className="pt-2 border-t border-[rgba(15,33,56,0.08)] flex flex-col sm:flex-row items-center justify-between gap-3">
          <button
            onClick={handleDownloadData}
            className="w-full sm:w-auto px-4 py-2 rounded-full bg-[#0F2138] hover:bg-[#16324F] text-white font-semibold transition-colors cursor-pointer flex items-center justify-center gap-2 shadow-xs"
          >
            <Download className="w-3.5 h-3.5 text-[#2FBE7B]" />
            <span>Download my data (JSON)</span>
          </button>

          <button
            onClick={() => setConfirmDelete(!confirmDelete)}
            className="w-full sm:w-auto px-3 py-1.5 rounded-full text-[#FF6B54] hover:bg-red-50 font-semibold transition-colors cursor-pointer text-center"
          >
            Delete Account Request
          </button>
        </div>

        {confirmDelete && (
          <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-xs text-red-700 animate-fadeIn space-y-1.5">
            <span className="font-bold block">Account Deletion Notice:</span>
            <p>
              In shared vaults where you are an active member, your personal data will be purged. Vault ownership transfer requires assigning a new designated organizer before final deletion.
            </p>
          </div>
        )}
      </div>
    </div>
  </ModalPortal>
);
}
