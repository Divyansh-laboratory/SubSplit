import React, { useState, useEffect, useRef } from 'react';
import { X, Copy, Check, MessageSquareShare, ShieldCheck, Share2, LoaderCircle, AlertCircle } from 'lucide-react';
import { useCurrency } from '../../context/CurrencyContext';
import useFocusTrap from '../../utils/useFocusTrap';
import { useBodyScrollLock } from '../../hooks/useBodyScrollLock';
import ModalPortal from '../ui/ModalPortal';
import { vaultService } from '../../api/vaultService';

export default function VaultInviteModal({ isOpen, onClose, vault, onShowToast }) {
  const { formatAmount } = useCurrency();
  const [inviteUrl, setInviteUrl] = useState('');
  const [inviteError, setInviteError] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [copiedLink, setCopiedLink] = useState(false);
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

  useEffect(() => {
    if (!isOpen || !vault?.id) return undefined;
    let cancelled = false;

    const createInvite = async () => {
      const invite = await vaultService.createVaultInvite(vault.id);
      const url = new URL('/', window.location.origin);
      url.searchParams.set('join', invite.token);
      if (!cancelled) setInviteUrl(url.toString());
    };

    createInvite()
      .catch(error => {
        if (!cancelled) setInviteError(error.message || 'Unable to create an invite link.');
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [isOpen, vault?.id]);

  if (!isOpen || !vault) return null;

  const memberShare = vault.totalCost
    ? Math.round(vault.totalCost / ((vault.members?.length || 0) + 1))
    : 0;
  const inviteMessage = `You're invited to join "${vault.name}" on SubSplit.\nEstimated share: ${formatAmount(memberShare)} / ${vault.period || 'month'}.\nSign in or create an account to join:\n${inviteUrl}`;

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(inviteUrl);
      setCopiedLink(true);
      if (onShowToast) onShowToast('Invite link copied to clipboard.');
      setTimeout(() => setCopiedLink(false), 2500);
    } catch (error) {
      setInviteError(error.message || 'Clipboard access failed. Select and copy the link instead.');
    }
  };

  const handleWhatsAppShare = () => {
    const text = encodeURIComponent(inviteMessage);
    window.open(`https://api.whatsapp.com/send?text=${text}`, '_blank', 'noopener,noreferrer');
  };

  return (
    <ModalPortal>
      <div 
        className="fixed inset-0 z-[9999] flex items-center justify-center p-3 sm:p-4 subsplit-modal-backdrop animate-fadeIn"
        role="dialog"
        aria-modal="true"
        aria-labelledby="invite-modal-title"
        onClick={(e) => {
          if (e.target === e.currentTarget) onClose();
        }}
      >
      <div 
        ref={modalRef}
        className="bg-[#FBF9F5] rounded-[24px] max-w-md w-full shadow-2xl overflow-hidden border border-[rgba(15,33,56,0.15)] animate-scaleUp"
      >
        {/* Header */}
        <div className="bg-[#16324F] text-white p-5 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-[#2FBE7B] text-[#0F2138] flex items-center justify-center font-bold">
              <Share2 className="w-4 h-4" />
            </div>
            <div>
              <h2 id="invite-modal-title" className="font-heading text-lg font-bold">
                Share Vault & Invite Members
              </h2>
              <p className="text-xs text-[#94A3B8]">
                Share this secure link with multiple people to invite them to join.
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-full text-white/80 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-5 sm:p-6 space-y-5">
          {/* Invite details */}
          <div className="bg-white rounded-2xl border-2 border-dashed border-[#0F2138]/20 p-5 shadow-sm relative overflow-hidden space-y-4">
            <div className="flex items-center justify-between border-b border-gray-100 pb-3">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-[#63728A] block">
                  Subscription Vault Pass
                </span>
                <h3 className="font-heading font-extrabold text-lg text-[#0F2138]">
                  {vault.name}
                </h3>
              </div>
              <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-[#ECFDF5] text-[#1F8F5C] border border-[#A7F3D0]">
                {vault.category || 'Shared'}
              </span>
            </div>

            <div className="flex items-center justify-between gap-4 border-t border-gray-100 pt-3">
              <div>
                <span className="text-[10px] text-[#63728A] block font-semibold">Estimated share for the next member</span>
                <span className="font-heading font-extrabold text-2xl text-[#0F2138]">
                  {formatAmount(memberShare)}
                </span>
                <span className="text-[10px] text-[#63728A]"> / {vault.period || 'month'}</span>
              </div>
              <span className="text-xs text-[#63728A]">{vault.members?.length || 0} current members</span>
            </div>

            <div className="pt-2 border-t border-gray-100 flex items-center justify-between text-[11px] text-[#4B5970]">
              <span className="flex items-center gap-1 text-[#1F8F5C] font-semibold">
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>Invite expires in 30 days</span>
              </span>
              <span>Joining adds a pending member</span>
            </div>
          </div>

          {/* Quick Copy Link Box */}
          <div className="space-y-1.5">
            <label htmlFor="vault-invite-link" className="text-xs font-bold text-[#0F2138] block">Direct invite link</label>
            <div className="flex items-center gap-2">
              <input
                id="vault-invite-link"
                type="text"
                readOnly
                value={isLoading ? 'Creating secure invite link…' : inviteUrl}
                className="w-full bg-white border border-gray-300 rounded-lg px-3 py-2 text-xs font-mono text-[#4B5970] select-all focus:outline-none"
              />
              <button
                onClick={handleCopyLink}
                disabled={!inviteUrl || isLoading}
                className="px-3.5 py-2 rounded-lg bg-[#0F2138] text-white hover:bg-[#16324F] disabled:opacity-50 disabled:cursor-not-allowed transition-colors cursor-pointer flex-shrink-0 flex items-center gap-1.5 text-xs font-semibold"
              >
                {copiedLink ? <Check className="w-3.5 h-3.5 text-[#2FBE7B]" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedLink ? 'Copied' : 'Copy'}</span>
              </button>
            </div>
          </div>

          {/* WhatsApp Direct Share Button */}
          <button
            onClick={handleWhatsAppShare}
            disabled={!inviteUrl || isLoading}
            className="w-full py-2.5 px-4 rounded-xl bg-[#25D366] hover:bg-[#20BA5A] disabled:opacity-50 disabled:cursor-not-allowed text-white text-xs font-bold transition-all cursor-pointer shadow-xs flex items-center justify-center gap-2"
          >
            <MessageSquareShare className="w-4 h-4" />
            <span>Share invite via WhatsApp</span>
          </button>
          {isLoading && <p className="text-xs text-[#63728A] flex items-center gap-2"><LoaderCircle className="w-4 h-4 animate-spin" />Preparing a secure invite link…</p>}
          {inviteError && <p role="alert" className="text-xs text-[#9F1239] flex items-center gap-2"><AlertCircle className="w-4 h-4" />{inviteError}</p>}
          {vault.splitModel !== 'equal' && (
            <p className="text-xs text-[#63728A]">
              This vault uses a custom split. Add the invitee to the ledger first; they must join with the same account name.
            </p>
          )}
        </div>

        {/* Footer */}
        <div className="bg-white p-3.5 border-t border-gray-200 text-center">
          <p className="text-[11px] text-[#63728A]">
            Members sign in to accept. No payment is collected by joining.
          </p>
        </div>
      </div>
    </div>
  </ModalPortal>
);
}
