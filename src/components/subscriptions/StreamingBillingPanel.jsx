import React, { useEffect, useState } from 'react';
import { CalendarClock, CheckCircle2, ExternalLink, Mail, RefreshCw, ShieldCheck, X } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

async function gmailRequest(path, options = {}) {
  const token = localStorage.getItem('subsplit_auth_token');
  if (!token) throw new Error('Sign in to connect Gmail.');
  const response = await fetch(`/api/integrations/gmail${path}`, {
    ...options,
    headers: {
      Authorization: `Bearer ${token}`,
      ...(options.body ? { 'Content-Type': 'application/json' } : {}),
      ...(options.headers || {})
    }
  });
  const data = response.status === 204 ? {} : await response.json();
  if (!response.ok) throw new Error(data.error || 'Gmail integration request failed.');
  return data;
}

function formatReceiptAmount(amount, currency) {
  if (amount === null || amount === undefined || !currency) return 'Amount not detected';
  try {
    return new Intl.NumberFormat(undefined, { style: 'currency', currency }).format(amount);
  } catch {
    return `${currency} ${amount}`;
  }
}

export default function StreamingBillingPanel({ onShowToast, onOpenCreateModal }) {
  const { currentUser } = useAuth();
  const [statusEntry, setStatusEntry] = useState(null);
  const [loadedUserId, setLoadedUserId] = useState(null);
  const [action, setAction] = useState('');
  const [errorEntry, setErrorEntry] = useState(null);
  const status = statusEntry?.userId === currentUser?.id ? statusEntry.data : null;
  const isLoading = Boolean(currentUser && loadedUserId !== currentUser.id);
  const error = errorEntry?.userId === currentUser?.id ? errorEntry.message : '';
  const updateStatus = updater => {
    setStatusEntry(previous => {
      if (previous?.userId !== currentUser?.id) return previous;
      const nextStatus = typeof updater === 'function' ? updater(previous.data) : updater;
      return { userId: previous.userId, data: nextStatus };
    });
  };
  const clearError = () => setErrorEntry(null);
  const reportError = requestError => setErrorEntry({
    userId: currentUser?.id,
    message: requestError.message
  });

  useEffect(() => {
    if (!currentUser?.id) return undefined;
    let active = true;
    gmailRequest('/status')
      .then(result => {
        if (active) setStatusEntry({ userId: currentUser.id, data: result });
      })
      .catch(requestError => {
        if (active) setErrorEntry({ userId: currentUser.id, message: requestError.message });
      })
      .finally(() => {
        if (active) setLoadedUserId(currentUser.id);
      });
    return () => {
      active = false;
    };
  }, [currentUser?.id]);

  const connect = async () => {
    setAction('connect');
    clearError();
    try {
      const result = await gmailRequest('/connect', { method: 'POST' });
      window.location.assign(result.authorizationUrl);
    } catch (requestError) {
      reportError(requestError);
      setAction('');
    }
  };

  const sync = async () => {
    setAction('sync');
    clearError();
    try {
      const result = await gmailRequest('/sync', { method: 'POST' });
      updateStatus(previous => ({
        ...previous,
        ...result,
        connection: { ...previous.connection, lastSyncedAt: result.lastSyncedAt, lastSyncError: null }
      }));
      onShowToast?.('Gmail billing messages synced. Review any detected subscription suggestions below.');
    } catch (requestError) {
      reportError(requestError);
    } finally {
      setAction('');
    }
  };

  const disconnect = async () => {
    if (!window.confirm('Disconnect Gmail and remove imported Gmail suggestions from SubSplit?')) return;
    setAction('disconnect');
    clearError();
    try {
      await gmailRequest('', { method: 'DELETE' });
      updateStatus(previous => ({ ...previous, connected: false, connection: null, suggestions: [] }));
      onShowToast?.('Gmail disconnected. Imported Gmail suggestions were removed.');
    } catch (requestError) {
      reportError(requestError);
    } finally {
      setAction('');
    }
  };

  const dismiss = async id => {
    clearError();
    try {
      await gmailRequest(`/suggestions/${encodeURIComponent(id)}/dismiss`, { method: 'POST' });
      updateStatus(previous => ({
        ...previous,
        suggestions: previous.suggestions.map(item => item.id === id ? { ...item, status: 'dismissed' } : item)
      }));
    } catch (requestError) {
      reportError(requestError);
    }
  };

  const setAutomaticManagement = async enabled => {
    setAction('automation');
    clearError();
    try {
      const result = await gmailRequest('/auto-management', {
        method: 'POST',
        body: JSON.stringify({ enabled })
      });
      updateStatus(previous => ({
        ...previous,
        connection: { ...previous.connection, autoManageVaults: result.autoManageVaults }
      }));
      onShowToast?.(enabled
        ? 'Automatic vault management enabled for eligible receipts.'
        : 'Automatic vault management disabled.');
    } catch (requestError) {
      reportError(requestError);
    } finally {
      setAction('');
    }
  };

  const suggestions = (status?.suggestions || []).filter(item => item.status === 'pending');

  return (
    <section className="bg-white rounded-2xl border border-[rgba(15,33,56,0.1)] shadow-2xs overflow-hidden">
      <div className="p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#F1F5F9] text-[#16324F] flex items-center justify-center shrink-0">
            <Mail className="w-5 h-5" />
          </div>
          <div>
            <h2 className="font-heading text-base font-bold text-[#0F2138]">Streaming subscription billing</h2>
            <p className="text-xs text-[#63728A] mt-1 max-w-2xl">
              Find billing receipts and renewal details for Netflix, Spotify, Prime Video, and Disney+ Hotstar. This tracks billing—not viewing or listening activity.
            </p>
            <p className="text-[11px] text-[#63728A] mt-1 flex items-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5" />
              Gmail read-only access. Raw email bodies are not saved. No payments are initiated automatically.
            </p>
          </div>
        </div>

        {!currentUser ? (
          <p className="text-xs font-semibold text-[#63728A]">Sign in to connect Gmail.</p>
        ) : isLoading ? (
          <span className="text-xs text-[#63728A]">Checking connection…</span>
        ) : status?.connected ? (
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs text-[#4B5970]">{status.connection.emailAddress}</span>
            <button
              onClick={sync}
              disabled={Boolean(action)}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-full bg-[#2FBE7B] text-[#0F2138] text-xs font-bold disabled:opacity-60"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${action === 'sync' ? 'animate-spin' : ''}`} />
              {action === 'sync' ? 'Syncing…' : 'Sync now'}
            </button>
            <button onClick={disconnect} disabled={Boolean(action)} className="px-3 py-2 rounded-full border text-xs font-semibold text-[#4B5970] disabled:opacity-60">
              Disconnect
            </button>
          </div>
        ) : (
          <button
            onClick={connect}
            disabled={Boolean(action) || status?.configured === false}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#16324F] text-white text-xs font-bold disabled:opacity-60"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            {action === 'connect' ? 'Opening Google…' : 'Connect Gmail'}
          </button>
        )}
      </div>

      {status?.connected && (
        <div className="px-4 sm:px-5 pb-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <p className="text-[11px] text-[#63728A] flex items-center gap-1">
            <CalendarClock className="w-3.5 h-3.5" />
            {status.connection.lastSyncedAt
              ? `Last synced ${new Date(status.connection.lastSyncedAt).toLocaleString()}`
              : 'Initial scan checks recent billing messages; daily sync runs on Vercel.'}
          </p>
          <label className="flex items-center gap-2 text-xs font-semibold text-[#4B5970]">
            <input
              type="checkbox"
              checked={status.connection.autoManageVaults === true}
              disabled={Boolean(action)}
              onChange={event => setAutomaticManagement(event.target.checked)}
            />
            Automatically create/update eligible personal vaults
          </label>
        </div>
      )}

      {currentUser && status?.configured === false && (
        <p className="px-4 sm:px-5 pb-4 text-xs text-amber-800">
          Gmail is not configured for this deployment. Missing environment variables: {status.missingVariables?.join(', ') || 'GMAIL_CLIENT_ID, GMAIL_CLIENT_SECRET, GMAIL_REDIRECT_URI, GMAIL_TOKEN_ENCRYPTION_KEY'}. The site administrator must set up Google OAuth before you can connect.
        </p>
      )}
      {status?.connection?.lastSyncError && (
        <p className="px-4 sm:px-5 pb-4 text-xs text-amber-800">
          The last scheduled sync failed: {status.connection.lastSyncError}
        </p>
      )}
      {error && <p role="alert" className="px-4 sm:px-5 pb-4 text-xs text-red-700">{error}</p>}

      {suggestions.length > 0 && (
        <div className="border-t border-[rgba(15,33,56,0.08)] p-4 sm:p-5 space-y-3">
          <h3 className="text-sm font-bold text-[#0F2138]">Detected billing ({suggestions.length})</h3>
          {suggestions.map(suggestion => {
            const automated = suggestion.autoManagement?.status;
            const canPrefill = suggestion.amount !== null &&
              suggestion.currency === 'INR' &&
              Boolean(suggestion.period) &&
              Boolean(onOpenCreateModal) &&
              !['created', 'updated'].includes(automated);
            const automationLabel = {
              created: 'Vault created automatically',
              updated: 'Vault updated automatically',
              manual_vault_exists: 'A matching manual vault exists; not changed',
              vault_in_use: 'Vault has members or activity; not changed',
              manual_override: 'Vault was manually edited; not changed',
              incomplete: 'Receipt needs review before it can create a vault'
            }[automated];
            return (
              <article key={suggestion.id} className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3 rounded-xl bg-[#F9F8F5] border border-[rgba(15,33,56,0.08)]">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-sm font-bold text-[#0F2138]">{suggestion.service}</span>
                    {suggestion.priceChanged && (
                      <span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-900 text-[10px] font-bold">Amount differs from prior receipt</span>
                    )}
                  </div>
                  <p className="text-xs text-[#4B5970] mt-1">
                    {formatReceiptAmount(suggestion.amount, suggestion.currency)}
                    {suggestion.period ? ` · ${suggestion.period === 'year' ? 'annual' : 'monthly'}` : ' · billing interval not found'}
                    {suggestion.renewalDate ? ` · renews ${suggestion.renewalDate}` : ''}
                  </p>
                  <p className="text-[10px] text-[#63728A] mt-0.5">Receipt date: {suggestion.chargedAt}</p>
                  {automationLabel && (
                    <p className="text-[10px] font-semibold text-[#4B5970] mt-1">{automationLabel}</p>
                  )}
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    onClick={() => onOpenCreateModal({
                      name: suggestion.service,
                      category: suggestion.category,
                      totalCost: suggestion.amount,
                      period: suggestion.period
                    })}
                    disabled={!canPrefill}
                    title={canPrefill ? 'Review details and create a vault' : 'Only INR receipts with a detected billing interval can prefill a vault'}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-white border border-[rgba(15,33,56,0.15)] text-xs font-bold text-[#0F2138] disabled:opacity-50"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    {automated === 'created' ? 'Vault created' : automated === 'updated' ? 'Vault updated' : 'Review in vault form'}
                  </button>
                  <button onClick={() => dismiss(suggestion.id)} aria-label={`Dismiss ${suggestion.service} suggestion`} className="p-2 rounded-full hover:bg-white text-[#63728A]">
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
