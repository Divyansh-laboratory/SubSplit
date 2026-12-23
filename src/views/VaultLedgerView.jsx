import React, { useState } from 'react';
import LedgerRow from '../components/vault/LedgerRow';
import DisputeModal from '../components/vault/DisputeModal';
import EmptyLedgerState from '../components/vault/EmptyLedgerState';
import GracePeriodControl from '../components/vault/GracePeriodControl';
import PaytmCheckoutModal from '../components/vault/PaytmCheckoutModal';
import ReceiptModal from '../components/vault/ReceiptModal';
import SettlementModal from '../components/vault/SettlementModal';
import StandbyQueueManager from '../components/vault/StandbyQueueManager';
import VaultActivityTimeline from '../components/vault/VaultActivityTimeline';
import VaultCredentialsSafe from '../components/vault/VaultCredentialsSafe';
import VaultInviteModal from '../components/vault/VaultInviteModal';
import EditVaultModal from '../components/vault/EditVaultModal';
import AddMemberModal from '../components/vault/AddMemberModal';
import GovernancePollWidget from '../components/vault/GovernancePollWidget';
import PaymentProofModal from '../components/vault/PaymentProofModal';
import {
  ArrowLeft, Clock, RefreshCw, ShieldCheck, Building2,
  Users, History, KeyRound, Share2, Trash2, Edit3, UserPlus, Vote, Calendar, Copy 
} from 'lucide-react';
import { useCurrency } from '../context/CurrencyContext';
import { useAuth } from '../context/AuthContext';
import confetti from '../utils/confetti';
import { vaultService } from '../api/vaultService';
import { downloadVaultIcs } from '../utils/calendar';

export default function VaultLedgerView({ 
  vault, 
  allVaults = [],
  onSelectVault,
  onBack, 
  onTriggerCron, 
  onResetCron,
  onUpdateGracePeriod,
  onUpdateVault,
  onAddMember,
  onRemoveMember,
  onCastVote,
  onCreatePoll,
  onClosePoll,
  onCloneVault,
  onFlagDispute,
  onResolveDispute,
  onRecordPayment,
  onRecordPaymentProof,
  onNudge,
  onReorderStandby,
  onAddStandby,
  onSettlementComplete,
  onDeleteVault,
  onShowToast 
}) {
  const { formatAmount } = useCurrency();
  const [activeLedgerTab, setActiveLedgerTab] = useState('members'); // 'members' | 'governance' | 'standby' | 'timeline' | 'safe'
  const [isDisputeModalOpen, setIsDisputeModalOpen] = useState(false);
  const [selectedDisputeMember, setSelectedDisputeMember] = useState(null);
  const [isUpiModalOpen, setIsUpiModalOpen] = useState(false);
  const [selectedUpiMember, setSelectedUpiMember] = useState(null);
  const [isReceiptModalOpen, setIsReceiptModalOpen] = useState(false);
  const [selectedReceiptMember, setSelectedReceiptMember] = useState(null);
  const [isProofModalOpen, setIsProofModalOpen] = useState(false);
  const [selectedProofMember, setSelectedProofMember] = useState(null);
  const [isSettlementModalOpen, setIsSettlementModalOpen] = useState(false);
  const [isInviteModalOpen, setIsInviteModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isAddMemberModalOpen, setIsAddMemberModalOpen] = useState(false);
  const [isPaytmModalOpen, setIsPaytmModalOpen] = useState(false);
  const [selectedPaytmMember, setSelectedPaytmMember] = useState(null);

  if (!vault || !vault.id) {
    return (
      <div className="text-center py-16 space-y-4 animate-fadeIn">
        <div className="text-4xl">🔒</div>
        <p className="text-[#63728A] text-sm">No vault selected or vault not found.</p>
        <button onClick={onBack} className="px-4 py-2 bg-[#2FBE7B] text-white rounded-lg text-xs font-semibold hover:bg-[#28a86b] transition-colors">Back to Dashboard</button>
      </div>
    );
  }

  const members = vault?.members || [];
  const hasMembers = members.length > 0;
  const isDefaulted = members.some(m => m.status === 'Defaulted');
  const { currentUser } = useAuth();
  const isAccountOwner = (member) => {
    if (!currentUser) return true;
    if (member.userId && member.userId === currentUser.id) return true;
    if (member.email && member.email.trim().toLowerCase() === currentUser.email?.trim().toLowerCase()) return true;
    return false;
  };

  const handleSimulate = () => {
    try {
      confetti({ particleCount: 40, spread: 60, origin: { y: 0.6 } });
    } catch (e) {}
    onTriggerCron(vault.id);
  };

  const handleOpenDispute = (member) => {
    setSelectedDisputeMember(member);
    setIsDisputeModalOpen(true);
  };

  const handleSubmitDispute = (memberId, reason) => {
    onFlagDispute(vault.id, memberId, reason);
    if (onShowToast) {
      onShowToast(`Dispute logged: "${reason}". Awaiting owner review.`);
    }
  };

  const handlePay = (memberId) => {
    const member = members.find(m => m.id === memberId);
    if (member) {
      setSelectedPaytmMember(member);
      setIsPaytmModalOpen(true);
    }
  };

  const handleNudgeMember = (member) => {
    if (onNudge) {
      onNudge(vault.id, member.id);
    } else if (onShowToast) {
      onShowToast(`Smart reminder with 1-click UPI deep-link sent to ${member.name} via WhatsApp.`);
    }
  };

  return (
    <div className="space-y-6 animate-page-fade">
      {/* Top Navigation & Vault Switcher Pills */}
      <div className="space-y-3 pb-3 border-b border-[rgba(15,33,56,0.10)]">
        <div className="flex items-center justify-between">
          <button
            onClick={onBack}
            className="flex items-center gap-1.5 text-xs font-semibold text-[#63728A] hover:text-[#0F2138] transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Dashboard</span>
          </button>

          {/* Tactile Grace Period Control Stepper */}
          <GracePeriodControl
            graceDays={vault?.grace_period_days ?? 2}
            onChange={(newDays) => onUpdateGracePeriod(vault.id, newDays)}
            onShowToast={onShowToast}
          />
        </div>

        {/* Vault Switcher Pills */}
        {allVaults.length > 1 && (
          <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar pt-1">
            {allVaults.map((v) => {
              const isSelected = v.id === vault?.id;
              const isEmpty = !v.members || v.members.length === 0;
              return (
                <button
                  key={v.id}
                  onClick={() => onSelectVault && onSelectVault(v.id)}
                  className={`flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
                    isSelected
                      ? 'bg-[#0F2138] text-white shadow-xs font-bold'
                      : 'bg-white text-[#63728A] hover:text-[#0F2138] border border-[rgba(15,33,56,0.10)] hover:bg-gray-50'
                  }`}
                >
                  <span 
                    className="w-2 h-2 rounded-full"
                    style={{ backgroundColor: isSelected ? '#2FBE7B' : (isEmpty ? '#94A3B8' : '#3B82F6') }}
                  />
                  <span>{v.name}</span>
                  {isEmpty && (
                    <span className="text-[10px] font-normal opacity-70 bg-black/10 px-1.5 rounded-full">
                      Empty
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Main Ledger Card Container - Matching Reference Mockup Page 3 */}
      <div 
        className="bg-white rounded-[22px] p-6 sm:p-8 space-y-6 shadow-sm"
        style={{ border: '1px solid rgba(15, 33, 56, 0.10)' }}
      >
        {/* Header: Title, Price, Renewal Pill & Action Buttons */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-[rgba(15,33,56,0.08)] gap-3">
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h2 className="font-heading text-2xl sm:text-3xl font-bold text-[#0F2138] tracking-tight">
                {vault?.name}
              </h2>
              {hasMembers ? (
                <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[#0F2138] text-white shadow-2xs flex items-center gap-1.5">
                  <span>Renews: {vault?.daysLeftText || `${vault?.daysLeft ?? 4}d`}</span>
                  {vault?.formattedRenewalDate && (
                    <span className="text-[#94A3B8] font-normal">({vault.formattedRenewalDate})</span>
                  )}
                </span>
              ) : (
                <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[#F5F3EC] text-[#4B5970] border border-[rgba(15,33,56,0.1)]">
                  Pending Setup
                </span>
              )}
            </div>
            <p className="text-xs sm:text-sm text-[#63728A] font-medium mt-1">
              {formatAmount(vault?.totalCost)} / {vault?.period || 'month'} • {members.length === 1 ? '1 member' : `${members.length} members`}
              {vault?.formattedRenewalDate && ` • Renews on ${vault.formattedRenewalDate}`}
            </p>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <button
              onClick={() => setIsEditModalOpen(true)}
              className="px-3.5 py-2 rounded-full bg-white hover:bg-gray-50 text-[#0F2138] border border-[rgba(15,33,56,0.15)] text-xs font-semibold shadow-2xs transition-all cursor-pointer flex items-center gap-1.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F2138]"
              title="Edit vault title, cost, cycle period, and grace period"
            >
              <Edit3 className="w-3.5 h-3.5 text-[#63728A]" />
              <span>Edit Vault</span>
            </button>

            <button
              onClick={() => {
                downloadVaultIcs(vault);
                if (onShowToast) onShowToast(`Downloaded renewal schedule (.ics) for ${vault.name}!`);
              }}
              className="px-3.5 py-2 rounded-full bg-white hover:bg-gray-50 text-[#0F2138] border border-[rgba(15,33,56,0.15)] text-xs font-semibold shadow-2xs transition-all cursor-pointer flex items-center gap-1.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F2138]"
              title="Export subscription renewal calendar event (.ics)"
            >
              <Calendar className="w-3.5 h-3.5 text-[#63728A]" />
              <span className="hidden sm:inline">Calendar</span>
            </button>

            {onCloneVault && (
              <button
                onClick={() => {
                  const newName = window.prompt(`Clone vault structure into a new template:`, `${vault.name} (Copy)`);
                  if (newName && newName.trim()) {
                    onCloneVault(vault.id, newName.trim());
                  }
                }}
                className="px-3 py-2 rounded-full bg-white hover:bg-gray-50 text-[#0F2138] border border-[rgba(15,33,56,0.15)] text-xs font-semibold shadow-2xs transition-all cursor-pointer flex items-center gap-1.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F2138]"
                title="Clone this vault structure into a new subscription vault"
              >
                <Copy className="w-3.5 h-3.5 text-[#63728A]" />
                <span className="hidden sm:inline">Clone</span>
              </button>
            )}

            <button
              onClick={() => setIsInviteModalOpen(true)}
              className="px-3.5 py-2 rounded-full bg-white hover:bg-gray-50 text-[#0F2138] border border-[rgba(15,33,56,0.15)] text-xs font-semibold shadow-2xs transition-all cursor-pointer flex items-center gap-1.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F2138]"
              title="Share VIP pass & QR code with friends"
            >
              <Share2 className="w-3.5 h-3.5 text-[#63728A]" />
              <span>Invite & Share</span>
            </button>

            {hasMembers && (
              <>
                <button
                  onClick={() => setIsSettlementModalOpen(true)}
                  className="px-3.5 py-2 rounded-full bg-[#ECFDF5] hover:bg-[#D1FAE5] text-[#1F8F5C] border border-[#A7F3D0] text-xs font-semibold shadow-2xs transition-all cursor-pointer flex items-center gap-1.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1F8F5C]"
                  title="Disburse verified escrow pool to primary account holder"
                >
                  <Building2 className="w-3.5 h-3.5 text-[#1F8F5C]" />
                  <span>Settle & Disburse</span>
                </button>

                {!isDefaulted ? (
                  <button
                    onClick={handleSimulate}
                    className="px-4 py-2 rounded-full bg-[#0F2138] hover:bg-[#16324F] text-white text-xs font-semibold shadow-xs transition-all cursor-pointer flex items-center gap-1.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F2138]"
                  >
                    <Clock className="w-3.5 h-3.5 text-[#2FBE7B]" />
                    <span>Simulate deadline pass</span>
                  </button>
                ) : (
                  <button
                    onClick={() => onResetCron(vault.id)}
                    className="px-4 py-2 rounded-full bg-white hover:bg-gray-50 text-[#0F2138] border border-[rgba(15,33,56,0.2)] text-xs font-semibold shadow-2xs transition-all cursor-pointer flex items-center gap-1.5"
                  >
                    <RefreshCw className="w-3.5 h-3.5 text-[#63728A]" />
                    <span>Reset to pending</span>
                  </button>
                )}
              </>
            )}

            {onDeleteVault && (
              <button
                onClick={() => {
                  if (window.confirm(`Are you sure you want to delete or archive vault "${vault.name}"? This will remove it from your active dashboard.`)) {
                    onDeleteVault(vault.id);
                  }
                }}
                className="p-2 rounded-full text-[#63728A] hover:text-[#FF6B54] hover:bg-red-50 border border-[rgba(15,33,56,0.15)] transition-all cursor-pointer shadow-2xs"
                title="Delete or Archive Vault"
                aria-label="Delete or Archive Vault"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* View Switcher Sub-Tabs: Always accessible even for empty vaults */}
        <div className="flex items-center gap-2 border-b border-[rgba(15,33,56,0.08)] pb-3 overflow-x-auto no-scrollbar">
          <button
            onClick={() => setActiveLedgerTab('members')}
            className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer flex items-center gap-1.5 whitespace-nowrap ${
              activeLedgerTab === 'members'
                ? 'bg-[#0F2138] text-white shadow-xs'
                : 'bg-[#F5F3EC] text-[#4B5970] hover:text-[#0F2138]'
            }`}
          >
            <span>Active Members</span>
            <span className="text-[10px] opacity-75 font-mono">({members.length})</span>
          </button>

          <button
            onClick={() => setActiveLedgerTab('governance')}
            className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer flex items-center gap-1.5 whitespace-nowrap ${
              activeLedgerTab === 'governance'
                ? 'bg-[#0F2138] text-white shadow-xs'
                : 'bg-[#F5F3EC] text-[#4B5970] hover:text-[#0F2138]'
            }`}
          >
            <Vote className="w-3.5 h-3.5 text-[#1F8F5C]" />
            <span>Group Poll</span>
            {vault?.governancePoll && !vault.governancePoll.resolved && (
              <span className="w-2 h-2 rounded-full bg-[#2FBE7B] animate-pulse" />
            )}
          </button>

          <button
            onClick={() => setActiveLedgerTab('standby')}
            className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer flex items-center gap-1.5 whitespace-nowrap ${
              activeLedgerTab === 'standby'
                ? 'bg-[#0F2138] text-white shadow-xs'
                : 'bg-[#F5F3EC] text-[#4B5970] hover:text-[#0F2138]'
            }`}
          >
            <Users className="w-3.5 h-3.5 text-[#2FBE7B]" />
            <span>Standby Waitlist</span>
            <span className="text-[10px] opacity-75 font-mono">({vault?.standbyPool?.length ?? 0})</span>
          </button>

          <button
            onClick={() => setActiveLedgerTab('timeline')}
            className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer flex items-center gap-1.5 whitespace-nowrap ${
              activeLedgerTab === 'timeline'
                ? 'bg-[#0F2138] text-white shadow-xs'
                : 'bg-[#F5F3EC] text-[#4B5970] hover:text-[#0F2138]'
            }`}
          >
            <History className="w-3.5 h-3.5 text-[#3B82F6]" />
            <span>Activity & Audit</span>
          </button>

          <button
            onClick={() => setActiveLedgerTab('safe')}
            className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer flex items-center gap-1.5 whitespace-nowrap ${
              activeLedgerTab === 'safe'
                ? 'bg-[#0F2138] text-white shadow-xs'
                : 'bg-[#F5F3EC] text-[#4B5970] hover:text-[#0F2138]'
            }`}
          >
            <KeyRound className="w-3.5 h-3.5 text-[#F0A93B]" />
            <span>Shared Safe & PINs</span>
          </button>
        </div>

        {/* Tab 1: Member Ledger Rows OR Empty Vault Ledger State */}
        {activeLedgerTab === 'members' && (
          <div className="space-y-4">
            {/* Active Proposal Quick Teaser Banner */}
            {vault?.governancePoll && !vault.governancePoll.resolved && (
              <div 
                onClick={() => setActiveLedgerTab('governance')}
                className="bg-[#ECFDF5] border border-[#A7F3D0] p-3 rounded-xl flex items-center justify-between gap-3 text-xs text-[#1F8F5C] cursor-pointer hover:bg-[#D1FAE5] transition-all"
              >
                <div className="flex items-center gap-2">
                  <Vote className="w-4 h-4 flex-shrink-0" />
                  <span>
                    <strong>Active Group Proposal:</strong> {vault.governancePoll.question}
                  </span>
                </div>
                <span className="font-bold underline text-[11px] whitespace-nowrap flex-shrink-0">
                  Cast Vote &rarr;
                </span>
              </div>
            )}

            {/* Members Section Header: Split info + Add Member button */}
            <div className="flex items-center justify-between gap-2 pt-1 pb-1">
              <span className="text-xs text-[#63728A] font-medium">
                {hasMembers ? (
                  <>Split: <strong className="text-[#0F2138]">{formatAmount(Math.round(vault.totalCost / members.length))}</strong> / seat ({vault.splitModel || 'equal'})</>
                ) : (
                  <>No members yet • Share VIP link or add directly</>
                )}
              </span>

              <button
                onClick={() => setIsAddMemberModalOpen(true)}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#0F2138] hover:bg-[#16324F] text-white text-xs font-semibold shadow-2xs transition-all cursor-pointer"
              >
                <UserPlus className="w-3.5 h-3.5 text-[#2FBE7B]" />
                <span>Add Member</span>
              </button>
            </div>

            {hasMembers ? (
              <div className="space-y-3">
                {members.map((member) => (
                  <LedgerRow
                    key={member.id}
                    member={member}
                    vault={vault}
                    isOwner={true}
                    isAccountOwner={isAccountOwner(member)}
                    isJustPaid={false}
                    onDisputeClick={handleOpenDispute}
                    onResolveDispute={(mId) => onResolveDispute(vault.id, mId)}
                    onPay={handlePay}
                    onOpenUpi={(m) => {
                      setSelectedUpiMember(m);
                      setIsUpiModalOpen(true);
                    }}
                    onOpenReceipt={(m) => {
                      setSelectedReceiptMember(m);
                      setIsReceiptModalOpen(true);
                    }}
                    onOpenProof={(m) => {
                      setSelectedProofMember(m);
                      setIsProofModalOpen(true);
                    }}
                    onNudge={handleNudgeMember}
                    onRemoveMember={(mId) => onRemoveMember && onRemoveMember(vault.id, mId)}
                  />
                ))}
              </div>
            ) : (
              <EmptyLedgerState onInvite={() => setIsInviteModalOpen(true)} />
            )}
          </div>
        )}

        {/* Tab 1.5: Governance Poll Widget */}
        {activeLedgerTab === 'governance' && (
          <GovernancePollWidget
            vault={vault}
            onCastVote={onCastVote}
            onCreatePoll={onCreatePoll}
            onClosePoll={onClosePoll}
            onShowToast={onShowToast}
          />
        )}

        {/* Tab 2: Standby Queue Manager */}
        {activeLedgerTab === 'standby' && (
          <StandbyQueueManager
            vault={vault}
            onShowToast={onShowToast}
            onPromoteStandby={(vId, candidate) => {
              vaultService.promoteStandbyMember(vId, candidate);
            }}
            onAddStandby={onAddStandby}
            onReorderStandby={onReorderStandby}
          />
        )}

        {/* Tab 3: Cryptographic Activity Audit Trail */}
        {activeLedgerTab === 'timeline' && (
          <VaultActivityTimeline
            vault={vault}
            onShowToast={onShowToast}
          />
        )}

        {/* Tab 4: Profile PINs & Credentials Safe */}
        {activeLedgerTab === 'safe' && (
          <VaultCredentialsSafe
            vault={vault}
            onShowToast={onShowToast}
          />
        )}

        {/* Standby Protection Active Info (before default) */}
        {hasMembers && vault?.standbyPool?.length > 0 && !vault?.replacementBanner && activeLedgerTab === 'members' && (
          <div className="mt-4 bg-[#F5F3EC]/70 rounded-xl p-3.5 text-xs text-[#63728A] flex flex-col sm:flex-row sm:items-center justify-between gap-2 border border-[rgba(15,33,56,0.06)]">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-3.5 h-3.5 text-[#2FBE7B] flex-shrink-0" />
              <span>
                Standby protection: <strong className="text-[#0F2138]">{vault.standbyPool[0].name}</strong> (pre-authorized) will auto-replace any member who defaults past {vault.grace_period_days || 2}d grace.
              </span>
            </div>
            <button
              onClick={() => setActiveLedgerTab('standby')}
              className="font-mono text-[10px] text-[#1F8F5C] hover:underline bg-white px-2.5 py-1 rounded-full border border-[rgba(15,33,56,0.08)] self-start sm:self-auto font-bold cursor-pointer"
            >
              Manage Standby Queue &rarr;
            </button>
          </div>
        )}

        {/* Informational notice if everyone in this vault is paid up */}
        {hasMembers && vault?.noActionReason && (
          <div className="mt-4 bg-emerald-50 rounded-xl p-3.5 text-xs text-emerald-800 flex items-center gap-2 border border-emerald-200 animate-fadeIn">
            <span className="w-2 h-2 rounded-full bg-[#2FBE7B] flex-shrink-0" />
            <span>{vault.noActionReason}</span>
          </div>
        )}

        {/* Standby Replacement Notification Banner (when triggered on active vault) */}
        {hasMembers && vault?.replacementBanner && (
          <div className="mt-4 bg-[#F5F3EC] rounded-xl p-4 text-xs sm:text-sm text-[#0F2138] flex items-center gap-2.5 border border-[rgba(15,33,56,0.08)] animate-fadeIn">
            <span className="w-2 h-2 rounded-full bg-[#2FBE7B] flex-shrink-0" />
            <p className="leading-relaxed">
              {vault.replacedMemberName || 'Member'}'s spot was auto-replaced.{' '}
              <strong className="text-[#1F8F5C] font-bold">
                {vault.standbyMemberName || 'Divya'}
              </strong>{' '}
              joined from the standby list — no action needed.
            </p>
          </div>
        )}
      </div>

      {/* Dispute Modal */}
      <DisputeModal
        isOpen={isDisputeModalOpen}
        onClose={() => setIsDisputeModalOpen(false)}
        member={selectedDisputeMember}
        vault={vault}
        onSubmitDispute={handleSubmitDispute}
      />

      {/* Paytm Secure Contribution Checkout */}
      <PaytmCheckoutModal
        key={selectedUpiMember?.id || selectedPaytmMember?.id || 'no-member'}
        isOpen={isUpiModalOpen || isPaytmModalOpen}
        onClose={() => {
          setIsUpiModalOpen(false);
          setIsPaytmModalOpen(false);
          setSelectedUpiMember(null);
          setSelectedPaytmMember(null);
        }}
        vault={vault}
        member={selectedUpiMember || selectedPaytmMember}
        onPaymentComplete={(vId, mId, amount, idempotencyKey) => {
          if (onRecordPayment) {
            return onRecordPayment(vId, mId, amount, idempotencyKey);
          }
        }}
      />

      {/* Cryptographic Digital Contribution Receipt */}
      <ReceiptModal
        isOpen={isReceiptModalOpen}
        onClose={() => {
          setIsReceiptModalOpen(false);
          setSelectedReceiptMember(null);
        }}
        vault={vault}
        member={selectedReceiptMember}
      />

      {/* Escrow Settlement & Disburse to Host Modal */}
      <SettlementModal
        isOpen={isSettlementModalOpen}
        onClose={() => setIsSettlementModalOpen(false)}
        vault={vault}
        onSettlementComplete={(vId, amt) => {
          if (onSettlementComplete) onSettlementComplete(vId, amt);
          else if (onShowToast) onShowToast(`Full escrow disbursement executed for ${vault.name}. Subscription card credited.`);
        }}
      />

      {isInviteModalOpen && (
        <VaultInviteModal
          isOpen={true}
          onClose={() => setIsInviteModalOpen(false)}
          vault={vault}
          onShowToast={onShowToast}
        />
      )}

      {/* Edit Vault Settings Modal */}
      <EditVaultModal
        isOpen={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
        vault={vault}
        onSave={(vId, updates) => {
          if (onUpdateVault) onUpdateVault(vId, updates);
        }}
        onShowToast={onShowToast}
      />

      {/* Add Direct Member Modal */}
      <AddMemberModal
        isOpen={isAddMemberModalOpen}
        onClose={() => setIsAddMemberModalOpen(false)}
        vault={vault}
        onAddMember={(vId, memberData) => {
          if (onAddMember) onAddMember(vId, memberData);
        }}
        onShowToast={onShowToast}
      />

      {/* Bank Reconciliation & Proof Verification Modal */}
      <PaymentProofModal
        isOpen={isProofModalOpen}
        onClose={() => {
          setIsProofModalOpen(false);
          setSelectedProofMember(null);
        }}
        member={selectedProofMember}
        vault={vault}
        onVerifyAndMarkPaid={(memberId, utr, bank) => {
          if (onRecordPaymentProof) {
            onRecordPaymentProof(vault.id, memberId, { utr, bank });
          } else {
            vaultService.recordPaymentProof(vault.id, memberId, { utr, bank });
            if (onShowToast) onShowToast("Payment proof verified and ledger updated atomically.");
          }
          setIsProofModalOpen(false);
          setSelectedProofMember(null);
        }}
        onShowToast={onShowToast}
      />
    </div>
  );
}
