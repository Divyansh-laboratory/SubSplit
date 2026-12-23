import React, { useEffect, useState } from 'react';
import { AlertCircle, CheckCircle2, LoaderCircle, Users } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCurrency } from '../context/CurrencyContext';

export default function InviteJoinView({ token, onOpenAuth, onJoined }) {
  const { isAuthenticated } = useAuth();
  const { formatAmount } = useCurrency();
  const [invite, setInvite] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isJoining, setIsJoining] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;

    fetch(`/api/invites/${encodeURIComponent(token)}`)
      .then(async response => {
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || 'Unable to load this invite.');
        if (!data.invite?.vaultId) throw new Error('The server returned an invalid invite.');
        if (!cancelled) setInvite(data.invite);
      })
      .catch(fetchError => {
        if (!cancelled) setError(fetchError.message || 'Unable to load this invite.');
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [token]);

  const handleJoin = async () => {
    setIsJoining(true);
    setError('');
    try {
      const authToken = localStorage.getItem('subsplit_auth_token');
      if (!authToken) throw new Error('Sign in to accept this invite.');
      const response = await fetch(`/api/invites/${encodeURIComponent(token)}/accept`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${authToken}` }
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Unable to join this vault.');
      if (!data.vault?.id) throw new Error('The server returned an invalid vault.');
      await onJoined(data.vault);
    } catch (joinError) {
      setError(joinError.message || 'Unable to join this vault.');
    } finally {
      setIsJoining(false);
    }
  };

  return (
    <section className="mx-auto max-w-xl rounded-3xl border border-[rgba(15,33,56,0.12)] bg-white p-6 shadow-sm sm:p-9">
      <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-full bg-[#ECFDF5] text-[#1F8F5C]">
        {invite ? <Users className="h-6 w-6" /> : <LoaderCircle className="h-6 w-6 animate-spin" />}
      </div>
      <div className="text-center">
        <p className="text-xs font-bold uppercase tracking-[0.12em] text-[#1F8F5C]">SubSplit invitation</p>
        <h1 className="mt-2 font-heading text-2xl font-extrabold text-[#0F2138]">
          {isLoading ? 'Checking your invite…' : (invite ? `Join ${invite.name}` : 'Invite unavailable')}
        </h1>
        <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-[#63728A]">
          {invite
            ? `${invite.category || 'Shared'} · ${formatAmount(invite.totalCost)} / ${invite.period || 'month'} · ${invite.memberCount} current member${invite.memberCount === 1 ? '' : 's'}`
            : (isLoading ? 'Validating this invite link.' : 'Ask the vault owner to create a new invite link.')}
        </p>
      </div>

      {invite && (
        <div className="mt-6 rounded-2xl bg-[#F5F3EC] p-4 text-sm leading-6 text-[#4B5970]">
          {invite.splitModel === 'equal'
            ? 'Joining adds you as a pending member. Payment is not collected by accepting this invite.'
            : 'This vault uses a custom split. The owner must add you to the ledger first, and your account name must match the member name.'}
        </div>
      )}

      {error && (
        <p role="alert" className="mt-4 flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-800">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{error}</span>
        </p>
      )}

      {invite && (
        <div className="mt-6 flex flex-col gap-3 sm:flex-row">
          {isAuthenticated ? (
            <button
              type="button"
              onClick={handleJoin}
              disabled={isJoining}
              className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#0F2138] px-5 py-3 text-sm font-bold text-white hover:bg-[#16324F] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isJoining ? <LoaderCircle className="h-4 w-4 animate-spin" /> : <CheckCircle2 className="h-4 w-4 text-[#2FBE7B]" />}
              {isJoining ? 'Joining…' : 'Accept invite'}
            </button>
          ) : (
            <>
              <button
                type="button"
                onClick={() => onOpenAuth('signup')}
                className="flex-1 rounded-xl bg-[#0F2138] px-5 py-3 text-sm font-bold text-white hover:bg-[#16324F]"
              >
                Create account to join
              </button>
              <button
                type="button"
                onClick={() => onOpenAuth('login')}
                className="flex-1 rounded-xl border border-[rgba(15,33,56,0.15)] bg-white px-5 py-3 text-sm font-bold text-[#0F2138] hover:bg-gray-50"
              >
                Sign in
              </button>
            </>
          )}
        </div>
      )}
    </section>
  );
}
