import React, { useEffect, useState } from 'react';
import { Smartphone, ShieldCheck, RefreshCw, Copy, X } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

async function androidRequest(path, options = {}) {
  const token = localStorage.getItem('subsplit_auth_token');
  if (!token) throw new Error('Sign in to pair an Android device.');
  const response = await fetch(`/api/integrations/android${path}`, {
    ...options,
    headers: {
      Authorization: `Bearer ${token}`,
      ...(options.body ? { 'Content-Type': 'application/json' } : {}),
      ...(options.headers || {})
    }
  });
  const data = response.status === 204 ? {} : await response.json();
  if (!response.ok) throw new Error(data.error || 'Android integration request failed.');
  return data;
}

export default function AndroidSmsPanel() {
  const { currentUser } = useAuth();
  const [devicesEntry, setDevicesEntry] = useState(null);
  const [loadedUserId, setLoadedUserId] = useState(null);
  const [pairingCode, setPairingCode] = useState(null);
  const [action, setAction] = useState('');
  const [errorEntry, setErrorEntry] = useState(null);
  const devices = devicesEntry?.userId === currentUser?.id ? devicesEntry.data : [];
  const loading = Boolean(currentUser && loadedUserId !== currentUser.id);
  const error = errorEntry?.userId === currentUser?.id ? errorEntry.message : '';
  const visiblePairingCode = pairingCode?.userId === currentUser?.id ? pairingCode : null;

  const loadDevices = async userId => {
    const result = await androidRequest('/devices');
    if (userId === currentUser?.id) setDevicesEntry({ userId, data: result.devices });
  };

  useEffect(() => {
    if (!currentUser?.id) return undefined;
    let active = true;
    androidRequest('/devices')
      .then(result => {
        if (active) setDevicesEntry({ userId: currentUser.id, data: result.devices });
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

  const createPairingCode = async () => {
    setAction('pair');
    setErrorEntry(null);
    setPairingCode(null);
    try {
      const result = await androidRequest('/pairing-code', { method: 'POST' });
      setPairingCode({ ...result, userId: currentUser?.id });
    } catch (requestError) {
      setErrorEntry({ userId: currentUser?.id, message: requestError.message });
    } finally {
      setAction('');
    }
  };

  const revokeDevice = async device => {
    if (!window.confirm(`Unpair ${device.name}? It will stop sending SMS imports to SubSplit.`)) return;
    setAction(device.id);
    setErrorEntry(null);
    try {
      await androidRequest(`/devices/${encodeURIComponent(device.id)}`, { method: 'DELETE' });
      await loadDevices(currentUser.id);
    } catch (requestError) {
      setErrorEntry({ userId: currentUser?.id, message: requestError.message });
    } finally {
      setAction('');
    }
  };

  return (
    <section className="bg-white rounded-2xl border border-[rgba(15,33,56,0.1)] shadow-2xs overflow-hidden">
      <div className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#F1F5F9] text-[#16324F] flex items-center justify-center shrink-0">
            <Smartphone className="w-5 h-5" />
          </div>
          <div>
            <h2 className="font-heading text-base font-bold text-[#0F2138]">Android SMS automation</h2>
            <p className="text-xs text-[#63728A] mt-1 max-w-2xl">
              Pair the Android companion to import new bank alerts automatically. Messages are parsed on your phone; only transaction details and a duplicate-prevention reference are uploaded.
            </p>
            <p className="text-[11px] text-[#63728A] mt-1 flex items-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5" />
              You must grant SMS permission on your phone. You can revoke a paired device here at any time.
            </p>
          </div>
        </div>
        {!currentUser ? (
          <p className="text-xs font-semibold text-[#63728A]">Sign in to pair an Android device.</p>
        ) : loading ? (
          <span className="text-xs text-[#63728A]">Checking paired devices…</span>
        ) : (
          <button
            onClick={createPairingCode}
            disabled={Boolean(action)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#16324F] text-white text-xs font-bold disabled:opacity-60"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${action === 'pair' ? 'animate-spin' : ''}`} />
            {action === 'pair' ? 'Generating…' : 'Pair Android device'}
          </button>
        )}
      </div>

      {visiblePairingCode && (
        <div className="px-4 sm:px-5 pb-4">
          <div className="rounded-xl bg-[#F9F8F5] border border-[rgba(15,33,56,0.08)] p-3">
            <p className="text-xs font-bold text-[#0F2138]">Enter this one-time code in the Android app</p>
            <div className="flex items-center justify-between gap-3 mt-2">
              <code className="text-sm font-bold tracking-wider text-[#16324F] break-all">{visiblePairingCode.code}</code>
              <button
                onClick={() => navigator.clipboard?.writeText(visiblePairingCode.code)}
                className="p-2 rounded-full bg-white border text-[#4B5970]"
                aria-label="Copy Android pairing code"
              >
                <Copy className="w-4 h-4" />
              </button>
            </div>
            <p className="text-[10px] text-[#63728A] mt-2">Expires {new Date(visiblePairingCode.expiresAt).toLocaleTimeString()} · generating another code invalidates this one.</p>
          </div>
        </div>
      )}

      {devices.length > 0 && (
        <div className="border-t border-[rgba(15,33,56,0.08)] p-4 sm:p-5 space-y-2">
          <h3 className="text-sm font-bold text-[#0F2138]">Paired devices ({devices.length})</h3>
          {devices.map(device => (
            <div key={device.id} className="flex items-center justify-between gap-3 rounded-xl bg-[#F9F8F5] p-3">
              <div>
                <p className="text-xs font-semibold text-[#0F2138]">{device.name}</p>
                <p className="text-[10px] text-[#63728A]">
                  {device.lastSeenAt ? `Last connected ${new Date(device.lastSeenAt).toLocaleString()}` : 'Not synced yet'}
                </p>
              </div>
              <button
                onClick={() => revokeDevice(device)}
                disabled={Boolean(action)}
                className="p-2 rounded-full hover:bg-white text-[#63728A] disabled:opacity-50"
                aria-label={`Unpair ${device.name}`}
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      )}
      {error && <p role="alert" className="px-4 sm:px-5 pb-4 text-xs text-red-700">{error}</p>}
    </section>
  );
}
