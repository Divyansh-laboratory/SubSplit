import React, { useState, useEffect, useRef } from 'react';
import { 
  Bell, 
  X, 
  Clock, 
  CheckCircle2, 
  AlertCircle, 
  Copy, 
  Check, 
  ExternalLink, 
  Sparkles,
  UserCheck,
  Send
} from 'lucide-react';
import { useCurrency } from '../context/CurrencyContext';
import useFocusTrap from '../utils/useFocusTrap';
import { useBodyScrollLock } from '../hooks/useBodyScrollLock';
import ModalPortal from './ui/ModalPortal';

export default function NotificationsDrawer({ isOpen, onClose, vaults = [] }) {
  const { formatAmount } = useCurrency();
  const drawerRef = useRef(null);
  useFocusTrap(drawerRef, isOpen);
  useBodyScrollLock(isOpen);

  const [activeTab, setActiveTab] = useState('activity');
  const [selectedVaultId, setSelectedVaultId] = useState('');
  const [selectedMemberId, setSelectedMemberId] = useState('');
  const [selectedTone, setSelectedTone] = useState('chill');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && isOpen) onClose();
    };
    if (isOpen) window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  // Find default vault and pending member for nudge drafter
  useEffect(() => {
    if (vaults && vaults.length > 0 && (!selectedVaultId || !vaults.find(v => v.id === selectedVaultId))) {
      // Find first vault with pending members
      const vaultWithPending = vaults.find(v => v.members?.some(m => m.status !== 'Paid')) || vaults[0];
      setSelectedVaultId(vaultWithPending.id);
      const firstPending = vaultWithPending.members?.find(m => m.status !== 'Paid') || vaultWithPending.members?.[0];
      if (firstPending) {
        setSelectedMemberId(firstPending.id);
      }
    }
  }, [vaults, selectedVaultId]);

  if (!isOpen) return null;

  const currentVault = vaults.find(v => v.id === selectedVaultId) || vaults[0];
  const pendingMembers = currentVault?.members?.filter(m => m.status !== 'Paid') || [];
  const allMembersInVault = currentVault?.members || [];
  const currentMember = allMembersInVault.find(m => m.id === selectedMemberId) || pendingMembers[0] || allMembersInVault[0];

  const pendingAmount = currentMember 
    ? Math.max(0, (Number(currentMember.share) || 0) - (Number(currentMember.amountPaid) || 0)) 
    : 162;
  const daysLeft = currentVault?.daysLeft !== undefined ? currentVault.daysLeft : 3;

  // Dynamically generate real notifications from user's vaults
  const dynamicNotifications = [];

  vaults.forEach(vault => {
    // 1. Pending members alert
    const delinquent = (vault.members || []).filter(m => m.status === 'Pending' || m.status === 'Partial');
    delinquent.forEach(m => {
      const due = Math.max(0, (Number(m.share) || 0) - (Number(m.amountPaid) || 0));
      dynamicNotifications.push({
        id: `notif-pending-${vault.id}-${m.id}`,
        time: m.statusDate || 'Action required',
        title: `Contribution Pending: ${m.name}`,
        desc: `${m.name} has a pending share of ${formatAmount(due)} for ${vault.name} (renews in ${vault.daysLeftText || `${vault.daysLeft}d`}).`,
        type: 'warning',
        icon: AlertCircle
      });
    });

    // 2. Auto-replaced notification
    if (vault.replacementBanner) {
      dynamicNotifications.push({
        id: `notif-replaced-${vault.id}`,
        time: 'Recent auto-default',
        title: `Seat Auto-Replaced in ${vault.name}`,
        desc: vault.replacementBanner,
        type: 'success',
        icon: UserCheck
      });
    }

    // 3. Paid members activity
    const paidList = (vault.members || []).filter(m => m.status === 'Paid');
    paidList.slice(0, 1).forEach(m => {
      dynamicNotifications.push({
        id: `notif-paid-${vault.id}-${m.id}`,
        time: m.statusDate || 'Confirmed',
        title: `Escrow Locked: ${m.name}`,
        desc: `${m.name} contributed ${formatAmount(m.share || m.amountPaid)} to ${vault.name}. Funds verified.`,
        type: 'success',
        icon: CheckCircle2
      });
    });

    // 4. Renewal warning
    if (vault.daysLeft !== undefined && vault.daysLeft <= 4) {
      dynamicNotifications.push({
        id: `notif-renewal-${vault.id}`,
        time: vault.daysLeft === 1 ? 'Tomorrow' : `In ${vault.daysLeft} days`,
        title: `${vault.name} Cycle Ending Soon`,
        desc: `Target subscription renews in ${vault.daysLeftText || `${vault.daysLeft}d`}. Current funding: ${vault.paidFraction} seats deposited.`,
        type: 'info',
        icon: Clock
      });
    }
  });

  const displayNotifications = dynamicNotifications.length > 0 ? dynamicNotifications : [
    {
      id: 'mock-1',
      time: '10 mins ago',
      title: 'Standby Auto-Replacement Executed',
      desc: "Kabir missed payment cutoff. Divya was promoted from standby queue with pre-authorized UPI intent.",
      type: 'success',
      icon: CheckCircle2
    },
    {
      id: 'mock-2',
      time: '1 hour ago',
      title: 'Renewal Approaching',
      desc: 'Netflix Premium renews in 4 days. Current funded: 75%.',
      type: 'info',
      icon: Clock
    }
  ];

  // Dynamic AI Nudge Drafts based on selected vault & member
  const vaultTitle = currentVault?.name || 'our shared subscription';
  const memberName = currentMember?.name || 'friend';
  const amountStr = formatAmount(pendingAmount);

  const reminderDrafts = {
    chill: `Hey ${memberName}! Quick reminder that our ${vaultTitle} vault renews in ${daysLeft} days. Your share is ${amountStr}. Send it over via UPI whenever you're free! 😊`,
    polite: `Hi ${memberName}! Just a gentle reminder that our ${vaultTitle} subscription renews in ${daysLeft} days. Your contribution is ${amountStr}. Thank you so much!`,
    formal: `[SubSplit Escrow Protocol] Notice: Contribution of ${amountStr} is due from ${memberName} for ${vaultTitle}. Standby auto-replacement activates at deadline cut-off.`,
    urgent: `⚠️ Action Required: ${memberName}, ${vaultTitle} deadline expires in ${daysLeft}d. Pending share: ${amountStr}. Please deposit now to retain your seat.`
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(reminderDrafts[selectedTone]);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const encodedWhatsAppText = encodeURIComponent(reminderDrafts[selectedTone]);
  const whatsAppUrl = `https://api.whatsapp.com/send?text=${encodedWhatsAppText}`;

  return (
    <ModalPortal>
      <div 
        className="fixed inset-0 z-[9999] overflow-hidden subsplit-modal-backdrop flex justify-end animate-page-fade"
        onClick={(e) => {
          if (e.target === e.currentTarget) onClose();
        }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="drawer-title"
    >
      <div 
        ref={drawerRef}
        className="w-full max-w-md bg-white h-full shadow-2xl flex flex-col justify-between animate-scaleUp"
        style={{ borderLeft: '1px solid rgba(15, 33, 56, 0.12)' }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Drawer Header */}
        <div className="p-5 border-b border-[rgba(15,33,56,0.08)] flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-full bg-[#0F2138] text-white flex items-center justify-center">
              <Bell className="w-4 h-4 text-[#2FBE7B]" />
            </div>
            <div>
              <h3 id="drawer-title" className="font-heading font-bold text-sm text-[#0F2138]">
                Notifications & Smart Nudges
              </h3>
              <p className="text-[11px] text-[#4B5970]">
                Vault ledger activity & automated reminder drafter
              </p>
            </div>
          </div>
          <button 
            onClick={onClose} 
            className="p-1 rounded-md text-[#4B5970] hover:text-[#0F2138] hover:bg-gray-100 cursor-pointer"
            aria-label="Close drawer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Tab switch */}
        <div className="flex border-b border-[rgba(15,33,56,0.08)] text-xs font-semibold bg-[#F5F3EC]/50 p-1.5 gap-1.5">
          <button
            onClick={() => setActiveTab('activity')}
            className={`flex-1 py-2 rounded-full text-center transition cursor-pointer text-xs font-semibold ${
              activeTab === 'activity'
                ? 'bg-[#0F2138] text-white shadow-xs font-bold'
                : 'text-[#4B5970] hover:text-[#0F2138]'
            }`}
          >
            Activity Timeline ({displayNotifications.length})
          </button>
          <button
            onClick={() => setActiveTab('drafter')}
            className={`flex-1 py-2 rounded-full text-center transition cursor-pointer flex items-center justify-center gap-1.5 text-xs font-semibold ${
              activeTab === 'drafter'
                ? 'bg-[#0F2138] text-white shadow-xs font-bold'
                : 'text-[#4B5970] hover:text-[#0F2138]'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5 text-[#2FBE7B]" />
            <span>AI Nudge Drafter</span>
          </button>
        </div>

        {/* Drawer Content */}
        <div className="p-5 flex-1 overflow-y-auto space-y-4">
          {activeTab === 'activity' ? (
            <div className="space-y-3">
              {displayNotifications.map((item) => {
                const Icon = item.icon;
                return (
                  <div 
                    key={item.id} 
                    className="p-3.5 rounded-2xl bg-[#F5F3EC]/60 hover:bg-[#F5F3EC] transition-colors border border-[rgba(15,33,56,0.08)] space-y-1.5 text-xs"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-1.5 font-bold text-[#0F2138]">
                        <Icon className={`w-3.5 h-3.5 ${
                          item.type === 'success' ? 'text-[#1F8F5C]' : item.type === 'warning' ? 'text-[#B45309]' : 'text-blue-600'
                        }`} />
                        <span>{item.title}</span>
                      </div>
                      <span className="text-[10px] text-[#63728A] font-mono">{item.time}</span>
                    </div>
                    <p className="text-[#4B5970] text-[11px] leading-relaxed pl-5">
                      {item.desc}
                    </p>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="space-y-4 text-xs">
              {/* Dynamic Vault & Member Selector */}
              <div className="space-y-2 bg-[#FBF9F5] p-3 rounded-xl border border-[rgba(15,33,56,0.08)]">
                <span className="font-bold text-[#0F2138] text-xs block">Select Target Vault & Member</span>
                
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <div>
                    <label className="block text-[10px] text-[#63728A] font-semibold mb-1">Vault</label>
                    <select
                      value={selectedVaultId}
                      onChange={(e) => {
                        setSelectedVaultId(e.target.value);
                        const v = vaults.find(item => item.id === e.target.value);
                        const first = v?.members?.[0];
                        if (first) setSelectedMemberId(first.id);
                      }}
                      className="w-full px-2 py-1.5 text-xs rounded-lg border border-[rgba(15,33,56,0.15)] bg-white focus:outline-none"
                    >
                      {vaults.map(v => (
                        <option key={v.id} value={v.id}>{v.name}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-[10px] text-[#63728A] font-semibold mb-1">Recipient</label>
                    <select
                      value={selectedMemberId}
                      onChange={(e) => setSelectedMemberId(e.target.value)}
                      className="w-full px-2 py-1.5 text-xs rounded-lg border border-[rgba(15,33,56,0.15)] bg-white focus:outline-none"
                    >
                      {allMembersInVault.map(m => (
                        <option key={m.id} value={m.id}>
                          {m.name} ({m.status === 'Paid' ? 'Paid' : `Pending ${formatAmount(m.share)}`})
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>

              <div>
                <span className="font-bold text-[#0F2138] block mb-1">Select Reminder Tone</span>
                <p className="text-[#4B5970] text-[11px] mb-2.5">
                  Eliminates awkward payment confrontations with polite, pre-composed templates.
                </p>
                <div className="grid grid-cols-2 gap-2">
                  {[
                    { id: 'chill', label: 'Casual & Friendly' },
                    { id: 'polite', label: 'Polite & Diplomatic' },
                    { id: 'formal', label: 'Automated Protocol' },
                    { id: 'urgent', label: 'Urgent Deadline' }
                  ].map(t => (
                    <button
                      key={t.id}
                      onClick={() => setSelectedTone(t.id)}
                      className={`p-2.5 rounded-xl border text-left transition cursor-pointer text-xs ${
                        selectedTone === t.id
                          ? 'bg-[#0F2138] text-white border-[#0F2138] font-bold shadow-xs'
                          : 'bg-[#F5F3EC]/60 border-[rgba(15,33,56,0.08)] text-[#4B5970] hover:bg-[#F5F3EC]'
                      }`}
                    >
                      {t.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-[#F5F3EC] border border-[rgba(15,33,56,0.08)] space-y-2">
                <span className="text-[10px] font-bold text-[#63728A] uppercase font-mono tracking-wider block">
                  Generated WhatsApp / SMS Message
                </span>
                <p className="text-[#0F2138] leading-relaxed text-xs">
                  {reminderDrafts[selectedTone]}
                </p>
              </div>

              <div className="space-y-2 pt-1">
                <button
                  onClick={handleCopy}
                  className="w-full py-2.5 rounded-full bg-[#0F2138] hover:bg-[#16324F] text-white font-semibold text-xs transition-colors flex items-center justify-center gap-1.5 cursor-pointer shadow-xs"
                >
                  {copied ? <Check className="w-3.5 h-3.5 text-[#2FBE7B]" /> : <Copy className="w-3.5 h-3.5 text-[#2FBE7B]" />}
                  <span>{copied ? 'Copied to Clipboard!' : 'Copy Reminder Message'}</span>
                </button>

                <a
                  href={whatsAppUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full py-2.5 rounded-full bg-[#ECFDF5] hover:bg-[#D1FAE5] text-[#1F8F5C] border border-[#A7F3D0] font-semibold text-xs transition-colors flex items-center justify-center gap-1.5 text-center cursor-pointer"
                >
                  <span>Send via WhatsApp Web</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-[rgba(15,33,56,0.08)] bg-[#F5F3EC]/30 flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-1.5 rounded-full bg-white border border-[rgba(15,33,56,0.12)] text-xs font-semibold text-[#0F2138] hover:bg-gray-50 transition cursor-pointer"
          >
            Close Drawer
          </button>
        </div>
      </div>
    </div>
  </ModalPortal>
);
}
