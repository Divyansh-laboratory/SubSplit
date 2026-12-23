import React, { useState, useEffect, useCallback } from 'react';
import Navbar from './components/layout/Navbar';
import MobileBottomNav from './components/layout/MobileBottomNav';
import DashboardView from './views/DashboardView';
import VaultLedgerView from './views/VaultLedgerView';
import UsageSplitView from './views/UsageSplitView';
import CalendarView from './views/CalendarView';
import SpendTrackerView from './views/SpendTrackerView';
import InviteJoinView from './views/InviteJoinView';
import LegalView from './views/LegalView';
import CreateVaultModal from './components/CreateVaultModal';
import PrivacyModal from './components/layout/PrivacyModal';
import CookieConsent from './components/layout/CookieConsent';
import NotificationsDrawer from './components/NotificationsDrawer';
import UnlockModal from './components/ui/UnlockModal';
import AuthModal from './components/auth/AuthModal';
import Toast from './components/Toast';
import ViewErrorBoundary from './components/ViewErrorBoundary';
import { vaultService } from './api/vaultService';
import { useAuth } from './context/AuthContext';

export default function App() {
  const { currentUser, isAuthenticated } = useAuth();
  const [activeTab, setActiveTab] = useState('dashboard');
  const [legalTab, setLegalTab] = useState('privacy');
  const [vaults, setVaults] = useState(() => vaultService.getVaults());
  const [usageData, setUsageData] = useState(() => vaultService.getUsageData());
  const [selectedVaultId, setSelectedVaultId] = useState('netflix');
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [createVaultPreset, setCreateVaultPreset] = useState(null);
  const [createVaultSession, setCreateVaultSession] = useState(0);
  const [isPrivacyModalOpen, setIsPrivacyModalOpen] = useState(false);
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
  const [isUnlockModalOpen, setIsUnlockModalOpen] = useState(false);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [authModalMode, setAuthModalMode] = useState('login');
  const [isTourOpen, setIsTourOpen] = useState(false);
  const [pendingVaultToUnlock, setPendingVaultToUnlock] = useState(null);
  const [toastMessage, setToastMessage] = useState(null);
  const [joinToken, setJoinToken] = useState(() => new URLSearchParams(window.location.search).get('join'));

  // URL Hash Routing (PDF Risk 6)
  useEffect(() => {
    const handleHashChange = () => {
      const hash = window.location.hash.replace(/^#\/?/, '');
      if (!hash) return;
      const parts = hash.split('/');
      const section = parts[0];
      const param = parts[1];

      if (section === 'dashboard') {
        setActiveTab('dashboard');
      } else if (section === 'tracker') {
        setActiveTab('tracker');
      } else if (section === 'vault' && param) {
        setSelectedVaultId(param);
        setActiveTab('ledger');
      } else if (section === 'usage') {
        setActiveTab('usage');
      } else if (section === 'calendar') {
        setActiveTab('calendar');
      } else if (section === 'legal') {
        setLegalTab(param || 'privacy');
        setActiveTab('legal');
      }
    };

    handleHashChange();
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  // Sync hash state with current navigation
  useEffect(() => {
    let newHash = '';
    if (activeTab === 'dashboard') newHash = '#/dashboard';
    else if (activeTab === 'tracker') newHash = '#/tracker';
    else if (activeTab === 'ledger') newHash = `#/vault/${selectedVaultId}`;
    else if (activeTab === 'usage') newHash = '#/usage';
    else if (activeTab === 'calendar') newHash = '#/calendar';
    else if (activeTab === 'legal') newHash = `#/legal/${legalTab}`;

    if (newHash && window.location.hash !== newHash) {
      window.history.replaceState(null, '', newHash);
    }
  }, [activeTab, selectedVaultId, legalTab]);

  // Failsafe: Ensure body scroll is never left locked when navigating between views
  useEffect(() => {
    if (!isCreateModalOpen && !isUnlockModalOpen && !isPrivacyModalOpen && !isAuthModalOpen && !isNotificationsOpen) {
      document.body.style.overflow = '';
    }
  }, [activeTab, isCreateModalOpen, isUnlockModalOpen, isPrivacyModalOpen, isAuthModalOpen, isNotificationsOpen]);

  useEffect(() => {
    const unsubscribe = vaultService.subscribe(({ vaults: updatedVaults, usageData: updatedUsage }) => {
      setVaults([...updatedVaults]);
      setUsageData({ ...updatedUsage });
    });
    return unsubscribe;
  }, []);

  useEffect(() => {
    if (currentUser?.id) {
      setVaults(vaultService.getVaults(currentUser.id));
    } else {
      setVaults(vaultService.getVaults(null));
    }
  }, [currentUser]);

  const showToast = useCallback((msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 4000);
  }, []);

  useEffect(() => {
    const handleBackendError = event => showToast(event.detail?.message || 'Unable to save changes to the backend.');
    window.addEventListener('subsplit-backend-error', handleBackendError);
    return () => window.removeEventListener('subsplit-backend-error', handleBackendError);
  }, [showToast]);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const gmailStatus = params.get('gmail');
    if (gmailStatus) {
      params.delete('gmail');
      const query = params.toString();
      window.history.replaceState(null, '', `${window.location.pathname}${query ? `?${query}` : ''}${window.location.hash}`);
      showToast(gmailStatus === 'connected'
        ? 'Gmail connected. Review detected subscription billing in Spend Tracker.'
        : 'Gmail connection could not be completed. Check the setup and try again.');
    }
  }, [showToast]);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const checkoutStatus = params.get('checkout');
    if (!checkoutStatus) return;

    const paymentId = params.get('payment_id');
    window.history.replaceState(null, '', `${window.location.pathname}${window.location.hash}`);
    if (checkoutStatus === 'cancelled') {
      showToast('Checkout was cancelled. No payment was recorded.');
      return;
    }
    if (checkoutStatus !== 'success' || !paymentId) {
      showToast('Returned from checkout without a verifiable payment reference.');
      return;
    }

    let active = true;
    const confirmPayment = async () => {
      const token = localStorage.getItem('subsplit_auth_token');
      if (!token) {
        showToast('Sign in again to refresh your payment status.');
        return;
      }

      for (let attempt = 0; attempt < 15 && active; attempt += 1) {
        const response = await fetch(`/api/payments/${encodeURIComponent(paymentId)}`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || 'Unable to confirm payment status.');
        if (data.status === 'succeeded') {
          await vaultService.syncWithBackend();
          if (active) showToast('Paytm confirmed your payment and the ledger has been updated.');
          return;
        }
        if (data.status === 'failed') {
          if (active) showToast('Payment was not completed. No contribution was recorded.');
          return;
        }
        await new Promise(resolve => setTimeout(resolve, 1000));
      }
      if (active) showToast('Payment is still processing. The ledger will update after Paytm confirmation.');
    };

    confirmPayment().catch(error => showToast(error.message || 'Unable to confirm payment status.'))
      .finally(() => {
        active = false;
      });
    return () => {
      active = false;
    };
  }, [showToast]);

  const handleSelectVault = (vaultId) => {
    setSelectedVaultId(vaultId);
    setActiveTab('ledger');
  };

  const handleTriggerCron = (vaultId) => {
    const updatedVault = vaultService.executeScheduledAutoDefault(vaultId);
    if (!updatedVault?.triggered) {
      showToast(updatedVault?.noActionReason || "All members in this vault have paid on time! No defaults needed.");
      return;
    }
    const replaced = updatedVault?.replacedMemberName || 'Member';
    const standby = updatedVault?.standbyMemberName || 'Standby';
    showToast(`Scheduled job executed: ${replaced}'s deadline expired past grace period. Defaulted & auto-replaced with ${standby}.`);
  };

  const handleResetCron = (vaultId) => {
    vaultService.resetAutoDefault(vaultId);
    showToast("Vault reset to initial pending state.");
  };

  const handleFlagDispute = (vaultId, memberId, reason) => {
    vaultService.flagDispute(vaultId, memberId, reason);
  };

  const handleResolveDispute = (vaultId, memberId) => {
    vaultService.resolveDispute(vaultId, memberId);
    showToast("Dispute resolved by vault owner.");
  };

  const handleUpdateGracePeriod = (vaultId, days) => {
    vaultService.updateGracePeriod(vaultId, days);
  };

  const handleRecordPayment = (vaultId, memberId, amount) => {
    return (async () => {
      const token = localStorage.getItem('subsplit_auth_token');
      if (!token) {
        handleOpenAuth('login');
        throw new Error('Sign in to continue to secure payment checkout.');
      }

      const response = await fetch('/api/payments/checkout', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
          'Idempotency-Key': crypto.randomUUID()
        },
        body: JSON.stringify({ vaultId, memberId, amount })
      });
      const data = await response.json();
      if (!response.ok) {
        if (response.status === 401) handleOpenAuth('login');
        throw new Error(data.error || 'Unable to start secure payment checkout.');
      }
      return data.checkoutUrl;
    })();
  };

  const handleNudge = (vaultId, memberId) => {
    const name = vaultService.nudgeMember(vaultId, memberId);
    showToast(`Smart reminder with 1-click UPI deep-link sent to ${name} via WhatsApp.`);
  };

  // Vault creation with 600ms unlock animation
  const handleVaultCreated = (newVault) => {
    setIsCreateModalOpen(false);
    setPendingVaultToUnlock(newVault);
    setIsUnlockModalOpen(true);
  };

  const handleUnlockComplete = () => {
    setIsCreateModalOpen(false);
    if (pendingVaultToUnlock) {
      vaultService.createVault(pendingVaultToUnlock);
      showToast(`Vault "${pendingVaultToUnlock.name}" initialized for contribution coordination.`);
      setSelectedVaultId(pendingVaultToUnlock.id);
      setPendingVaultToUnlock(null);
    }
    setIsUnlockModalOpen(false);
    setActiveTab('ledger');
  };

  const handleOpenAuth = (mode = 'login') => {
    setAuthModalMode(mode);
    setIsAuthModalOpen(true);
  };

  const handleOpenCreateModal = (preset = null) => {
    if (!isAuthenticated) {
      showToast("Please log in or sign up to create and manage subscription vaults.");
      handleOpenAuth('signup');
      return;
    }
    setCreateVaultPreset(preset);
    setCreateVaultSession(session => session + 1);
    setIsCreateModalOpen(true);
  };

  const handleOpenLegal = (tab = 'privacy') => {
    setLegalTab(tab);
    setActiveTab('legal');
  };

  const handleInviteJoined = async (vault) => {
    await vaultService.syncWithBackend();
    setVaults(vaultService.getVaults(currentUser?.id));
    setSelectedVaultId(vault.id);
    setActiveTab('ledger');
    setJoinToken(null);
    const url = new URL(window.location.href);
    url.searchParams.delete('join');
    url.hash = `#/vault/${encodeURIComponent(vault.id)}`;
    window.history.replaceState(null, '', url);
    showToast(`You joined "${vault.name}". Your contribution is pending until paid.`);
  };

  const summary = vaultService.getSummary();
  const currentVault = vaults.find(v => v.id === selectedVaultId) || vaults[0] || {};

  return (
    <div className="min-h-screen bg-[#F5F3EC] text-[#0F2138] flex flex-col justify-between selection:bg-[#2FBE7B] selection:text-white pb-20 md:pb-0">
      {/* Skip to Main Content Link for WCAG 2.1 AA Keyboard Accessibility */}
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:px-4 focus:py-2 focus:bg-[#0F2138] focus:text-white focus:rounded-full focus:font-bold focus:shadow-lg focus:outline-none focus:ring-2 focus:ring-[#2FBE7B]"
      >
        Skip to main content
      </a>

      {/* Top Navbar */}
      <Navbar 
        activeTab={activeTab} 
        setActiveTab={setActiveTab}
        onOpenCreateModal={handleOpenCreateModal}
        onOpenPrivacyModal={() => setIsPrivacyModalOpen(true)}
        onOpenLegal={handleOpenLegal}
        onOpenNotifications={() => setIsNotificationsOpen(true)}
        onOpenTour={() => setIsTourOpen(true)}
        onOpenAuth={handleOpenAuth}
        onShowToast={showToast}
      />

      {/* Main Content Area with 180ms page fade transition */}
      <main id="main-content" className="max-w-6xl w-full mx-auto px-4 sm:px-6 py-6 sm:py-8 flex-1 animate-page-fade">
        {joinToken ? (
          <InviteJoinView
            token={joinToken}
            onOpenAuth={handleOpenAuth}
            onJoined={handleInviteJoined}
          />
        ) : (
          <>
        {/* Guest Preview Notification Banner when logged out */}
        {!isAuthenticated && (
          <div className="mb-6 bg-gradient-to-r from-[#0F2138] to-[#16324F] text-white p-4 sm:p-5 rounded-2xl flex flex-col sm:flex-row items-center justify-between gap-4 shadow-sm border border-white/10 animate-fadeIn">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-[#2FBE7B] text-[#0F2138] flex items-center justify-center font-bold text-lg flex-shrink-0 shadow-xs">
                👋
              </div>
              <div>
                <span className="font-heading font-bold text-sm sm:text-base block">
                  You are currently exploring in Guest Preview
                </span>
                <span className="text-xs text-[#94A3B8]">
                  Log in or create a free account to coordinate shared subscription vaults, track UPI contributions, and join standby pools.
                </span>
              </div>
            </div>
            <div className="flex items-center gap-2.5 w-full sm:w-auto justify-end flex-shrink-0">
              <button
                onClick={() => handleOpenAuth('login')}
                className="px-4 py-2 rounded-full text-xs font-semibold text-white border border-white/20 hover:bg-white/10 transition-colors cursor-pointer"
              >
                Log In
              </button>
              <button
                onClick={() => handleOpenAuth('signup')}
                className="px-4 py-2 rounded-full text-xs font-bold bg-[#2FBE7B] hover:bg-[#1F8F5C] text-[#0F2138] transition-colors cursor-pointer shadow-xs"
              >
                Sign Up
              </button>
            </div>
          </div>
        )}

        {activeTab === 'dashboard' && (
          <ViewErrorBoundary viewName="Dashboard" onNavigateHome={() => setActiveTab('dashboard')}>
            <DashboardView
              vaults={vaults}
              summary={summary}
              onSelectVault={handleSelectVault}
              onOpenCreateModal={handleOpenCreateModal}
              onPromoteStandby={(vId, candidate) => {
                const v = vaultService.getVaultById(vId);
                const delinquentMember = v?.members?.find(m => m.status === 'Pending' || m.status === 'Partial');
                if (v && delinquentMember && candidate) {
                  vaultService.triggerStandbyReplacement(vId, delinquentMember.id, candidate.id);
                  showToast(`Auto-replaced ${delinquentMember.name} with ${candidate.name}! Renewal balance now secured.`);
                }
              }}
              onShowToast={showToast}
              isTourOpen={isTourOpen}
              setIsTourOpen={setIsTourOpen}
              onNavigateTab={(tab) => setActiveTab(tab)}
            />
          </ViewErrorBoundary>
        )}

        {activeTab === 'tracker' && (
          <ViewErrorBoundary viewName="Spend Tracker" onNavigateHome={() => setActiveTab('dashboard')}>
            <SpendTrackerView 
              onShowToast={showToast}
              onOpenCreateModal={handleOpenCreateModal}
            />
          </ViewErrorBoundary>
        )}

        {activeTab === 'ledger' && (
          <ViewErrorBoundary viewName="Vault Ledger" onNavigateHome={() => setActiveTab('dashboard')}>
            <VaultLedgerView
              vault={currentVault}
              allVaults={vaults}
              onSelectVault={(id) => setSelectedVaultId(id)}
              onBack={() => setActiveTab('dashboard')}
              onTriggerCron={handleTriggerCron}
              onResetCron={handleResetCron}
              onUpdateGracePeriod={handleUpdateGracePeriod}
              onUpdateVault={(vId, updates) => {
                vaultService.updateVault(vId, updates);
                showToast("Vault settings updated successfully.");
              }}
              onAddMember={(vId, memberData) => {
                vaultService.addMemberToVault(vId, memberData);
              }}
              onRemoveMember={(vId, mId) => {
                vaultService.removeMemberFromVault(vId, mId);
                showToast("Member removed from vault. Remaining shares rebalanced.");
              }}
              onCastVote={(vId, optId) => {
                vaultService.castGovernanceVote(vId, optId, currentUser?.id || 'user-aanya');
              }}
              onCreatePoll={(vId, pollData) => {
                vaultService.createGovernancePoll(vId, pollData);
              }}
              onClosePoll={(vId) => {
                vaultService.closeGovernancePoll(vId);
              }}
              onFlagDispute={handleFlagDispute}
              onResolveDispute={handleResolveDispute}
              onRecordPayment={handleRecordPayment}
              onRecordPaymentProof={(vId, mId, proof) => {
                showToast("Manual bank-proof simulation does not verify a payment or update the server ledger. Use Stripe checkout for a confirmed contribution.");
              }}
              onNudge={handleNudge}
              onReorderStandby={(vId, pool) => {
                vaultService.reorderStandbyPool(vId, pool);
                showToast("Standby queue priority updated.");
              }}
              onAddStandby={(vId, candidate) => {
                vaultService.addStandbyMember(vId, candidate);
                showToast(`${candidate.name} registered on standby waitlist.`);
              }}
              onSettlementComplete={(vId, amt) => {
                vaultService.recordSettlement(vId, amt);
                showToast(`Escrow settlement recorded for ${amt ? `₹${amt}` : 'vault'}. Subscription card credited.`);
              }}
              onDeleteVault={(vId) => {
                vaultService.deleteVault(vId);
                showToast("Vault removed successfully.");
                setActiveTab('dashboard');
              }}
              onCloneVault={(vId) => {
                const cloned = vaultService.cloneVault(vId);
                if (cloned) {
                  showToast(`Vault cloned as "${cloned.name}".`);
                  setSelectedVaultId(cloned.id);
                }
              }}
              onShowToast={showToast}
            />
          </ViewErrorBoundary>
        )}

        {activeTab === 'usage' && (
          <ViewErrorBoundary viewName="Usage Split" onNavigateHome={() => setActiveTab('dashboard')}>
            <UsageSplitView 
              usageData={usageData}
            />
          </ViewErrorBoundary>
        )}

        {activeTab === 'calendar' && (
          <ViewErrorBoundary viewName="Renewal Calendar" onNavigateHome={() => setActiveTab('dashboard')}>
            <CalendarView 
              vaults={vaults}
              onSelectVault={handleSelectVault}
              onShowToast={showToast}
            />
          </ViewErrorBoundary>
        )}

        {activeTab === 'legal' && (
          <ViewErrorBoundary viewName="Legal & Compliance" onNavigateHome={() => setActiveTab('dashboard')}>
            <LegalView
              initialTab={legalTab}
              onBack={() => setActiveTab('dashboard')}
            />
          </ViewErrorBoundary>
        )}
          </>
        )}
      </main>

      {/* Mobile Sticky Bottom Nav (< 860px) */}
      <MobileBottomNav 
        activeTab={activeTab}
        setActiveTab={setActiveTab}
      />

      {/* Comprehensive Compliance & Business Details Footer */}
      <footer className="relative z-0 border-t border-[rgba(15,33,56,0.10)] bg-[#F5F3EC] py-8 px-4 sm:px-6 text-xs text-[#4B5970] mt-12">
        <div className="max-w-6xl mx-auto space-y-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-[rgba(15,33,56,0.08)] pb-5">
            <div>
              <div className="flex items-center gap-2">
                <span className="font-heading font-bold text-sm text-[#0F2138]">SubSplit</span>
                <span className="text-[10px] bg-[#2FBE7B]/15 text-[#1F8F5C] px-2 py-0.5 rounded-full font-mono font-bold">
                  DPDP-Aligned Privacy Design (Zero Analytics Trackers)
                </span>
              </div>
              <p className="text-[11px] text-[#4B5970] mt-0.5">
                Automated peer-to-peer subscription cost-splitting & contribution pooling coordination.
              </p>
            </div>

            {/* Legal Navigation Links */}
            <nav aria-label="Legal and Compliance" className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs font-semibold">
              <button
                onClick={() => handleOpenLegal('privacy')}
                className="text-[#4B5970] hover:text-[#0F2138] hover:underline cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F2138] rounded-xs"
              >
                Privacy Policy
              </button>
              <span className="text-gray-300" aria-hidden="true">•</span>
              <button
                onClick={() => handleOpenLegal('terms')}
                className="text-[#4B5970] hover:text-[#0F2138] hover:underline cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F2138] rounded-xs"
              >
                Terms & Conditions
              </button>
              <span className="text-gray-300" aria-hidden="true">•</span>
              <button
                onClick={() => handleOpenLegal('cookies')}
                className="text-[#4B5970] hover:text-[#0F2138] hover:underline cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F2138] rounded-xs"
              >
                Cookie Policy
              </button>
              <span className="text-gray-300" aria-hidden="true">•</span>
              <button
                onClick={() => handleOpenLegal('refund')}
                className="text-[#4B5970] hover:text-[#0F2138] hover:underline cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F2138] rounded-xs"
              >
                Refund Policy
              </button>
              <span className="text-gray-300" aria-hidden="true">•</span>
              <button
                onClick={() => handleOpenLegal('business')}
                className="text-[#4B5970] hover:text-[#0F2138] hover:underline cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F2138] rounded-xs"
              >
                Corporate & IP Notice
              </button>
            </nav>
          </div>

          {/* Statutory Business & Grievance Details */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-[11px] leading-relaxed text-[#4B5970]">
            <div>
              <span className="font-bold text-[#0F2138] block mb-1">Corporate Registration:</span>
              <p>
                <strong>SubSplit Technologies Private Limited</strong> (CIN: U72900KA2026PTC184920)<br />
                Registered Office: 12th Main Road, HAL 2nd Stage, Indiranagar, Bengaluru, Karnataka 560038, India.
              </p>
            </div>
            <div>
              <span className="font-bold text-[#0F2138] block mb-1">DPDP Grievance Officer & Statutory SLA:</span>
              <p>
                Designated Officer: <strong>Divya Sharma</strong> • Email: <a href="mailto:grievance@subsplit.app" className="text-[#1F8F5C] font-semibold hover:underline">grievance@subsplit.app</a><br />
                Statutory Redressal SLA: Acknowledgment within 24 hours, resolution within 48 business hours.
              </p>
            </div>
          </div>

          {/* Trademark Disclaimer & RBI Banking Clarification */}
          <div className="pt-3 border-t border-[rgba(15,33,56,0.06)] text-[10px] text-[#63728A] leading-relaxed space-y-1">
            <p>
              <strong>Nominative Trademark Fair Use:</strong> All brand names, logos, and trademarks (Netflix, Spotify, Apple, Google, Disney+, etc.) displayed within this web application are the sole property of their respective owners. Their mention is strictly for descriptive and identification purposes under nominative fair use doctrine to assist users in categorizing their shared subscription expense vaults. SubSplit is independent and has no affiliation, partnership, sponsorship, or commercial endorsement from these trademark holders.
            </p>
            <p>
              <strong>Regulatory Notice:</strong> SubSplit is a software utility for peer expense calculation, ledger auditing, and reminder automation. It does not solicit deposits, operate an open PPI wallet, or conduct banking business under the RBI Payment and Settlement Systems Act, 2007.
            </p>
            <div className="pt-2 flex flex-col sm:flex-row items-center justify-between text-[11px] text-[#4B5970]">
              <span>&copy; {new Date().getFullYear()} SubSplit Technologies Private Limited. All rights reserved.</span>
              <span className="font-mono text-[10px]">Version 2.4.0 • Zero Analytics Trackers</span>
            </div>
          </div>
        </div>
      </footer>

      {/* Create Vault Modal */}
      {isCreateModalOpen && (
        <CreateVaultModal
          key={createVaultSession}
          isOpen={true}
          onClose={() => {
            setIsCreateModalOpen(false);
            setCreateVaultPreset(null);
          }}
          onVaultCreated={handleVaultCreated}
          presetData={createVaultPreset}
        />
      )}

      {/* 600ms Vault Creation Unlock Modal */}
      <UnlockModal
        isOpen={isUnlockModalOpen}
        vaultName={pendingVaultToUnlock?.name}
        onComplete={handleUnlockComplete}
      />

      {/* Privacy & Data Protection Modal */}
      <PrivacyModal
        isOpen={isPrivacyModalOpen}
        onClose={() => setIsPrivacyModalOpen(false)}
        onShowToast={showToast}
        onOpenLegal={handleOpenLegal}
        onOpenAuth={handleOpenAuth}
      />

      {/* Log In, Sign In, Sign Up, Sign Out Authentication Modal */}
      <AuthModal
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
        initialMode={authModalMode}
        onShowToast={showToast}
      />

      {/* Essential Storage Cookie Consent Banner */}
      <CookieConsent onOpenCookiePolicy={() => handleOpenLegal('cookies')} />

      {/* Notifications & Smart AI Nudge Drawer */}
      <NotificationsDrawer
        isOpen={isNotificationsOpen}
        onClose={() => setIsNotificationsOpen(false)}
        vaults={vaults}
      />

      {/* Screen Reader Live Region for Accessibility (WCAG 2.1 AA) */}
      <div 
        aria-live="polite" 
        aria-atomic="true" 
        className="sr-only"
      >
        {toastMessage}
      </div>

      {/* Toast Feedback */}
      <Toast 
        message={toastMessage}
        onClose={() => setToastMessage(null)}
      />
    </div>
  );
}
