import React, { useState } from 'react';
import { KeyRound, Eye, EyeOff, Copy, Check, ShieldCheck, Edit3, Save, Plus, Trash2, AlertTriangle } from 'lucide-react';
import { copyToClipboard } from '../../utils/clipboard';

const DEFAULT_PROFILES = [
  { id: '1', name: 'Profile 1 (Host)', pin: '4892', isPrimary: true },
  { id: '2', name: 'Profile 2 (Member)', pin: '7103', isPrimary: false },
  { id: '3', name: 'Profile 3 (Member)', pin: '9421', isPrimary: false },
  { id: '4', name: 'Profile 4 (Guest / Open)', pin: '1100', isPrimary: false }
];

export default function VaultCredentialsSafe({ vault, onShowToast }) {
  const [profiles, setProfiles] = useState(() => {
    try {
      const stored = localStorage.getItem(`subsplit_safe_${vault?.id}`);
      if (stored) return JSON.parse(stored);
    } catch {
      // safe fallback
    }
    return DEFAULT_PROFILES;
  });

  const [houseRules, setHouseRules] = useState(() => {
    try {
      const stored = localStorage.getItem(`subsplit_rules_${vault?.id}`);
      if (stored) return stored;
    } catch {
      // safe fallback
    }
    return "1. Only stream on 1 active screen at a time per profile.\n2. Do not change the master account email or billing card.\n3. Vault renews automatically every cycle; ensure UPI payment is complete before grace period ends.";
  });

  const [showPins, setShowPins] = useState({});
  const [copiedId, setCopiedId] = useState(null);
  const [isEditingRules, setIsEditingRules] = useState(false);
  const [isAddingProfile, setIsAddingProfile] = useState(false);
  const [newProfileName, setNewProfileName] = useState('');
  const [newProfilePin, setNewProfilePin] = useState('');

  const saveProfiles = (updated) => {
    setProfiles(updated);
    try {
      localStorage.setItem(`subsplit_safe_${vault?.id}`, JSON.stringify(updated));
    } catch (e) {
      console.warn('Error saving safe profiles:', e);
    }
  };

  const togglePin = (id) => {
    setShowPins(prev => ({ ...prev, [id]: !prev[id] }));
  };

  const handleCopyPin = async (id, pin) => {
    const success = await copyToClipboard(pin);
    if (success) {
      setCopiedId(id);
      if (onShowToast) onShowToast("Profile PIN copied to clipboard!");
      setTimeout(() => setCopiedId(null), 2500);
    } else if (onShowToast) {
      onShowToast("Unable to copy PIN to clipboard. Please write down manually.");
    }
  };

  const handleSaveRules = () => {
    setIsEditingRules(false);
    try {
      localStorage.setItem(`subsplit_rules_${vault?.id}`, houseRules);
    } catch {}
    if (onShowToast) onShowToast("Vault house rules saved!");
  };

  const handleAddProfile = (e) => {
    e.preventDefault();
    if (!newProfileName.trim() || !newProfilePin.trim()) return;

    const newEntry = {
      id: String(Date.now()),
      name: newProfileName.trim(),
      pin: newProfilePin.trim(),
      isPrimary: false
    };

    const updated = [...profiles, newEntry];
    saveProfiles(updated);
    setNewProfileName('');
    setNewProfilePin('');
    setIsAddingProfile(false);
    if (onShowToast) onShowToast(`Added credentials for "${newEntry.name}".`);
  };

  const handleDeleteProfile = (id) => {
    const updated = profiles.filter(p => p.id !== id);
    saveProfiles(updated);
    if (onShowToast) onShowToast("Profile credentials removed.");
  };

  return (
    <div className="space-y-6">
      {/* Accurate Security Notice */}
      <div className="bg-[#ECFDF5] border border-[#A7F3D0] rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-[#065F46]">
        <div className="flex items-center gap-2">
          <ShieldCheck className="w-5 h-5 text-[#1F8F5C] flex-shrink-0" />
          <div>
            <strong>Client-Side Local Safe:</strong> In this prototype preview, credentials & PINs are stored securely in your browser's local sandbox (`localStorage`).
          </div>
        </div>
        <span className="font-mono text-[10px] bg-white px-2 py-0.5 rounded border border-[#A7F3D0] text-[#1F8F5C] self-start sm:self-auto whitespace-nowrap">
          Client Sandbox (Prototype Demo)
        </span>
      </div>

      {/* Profiles Header & Action */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h3 className="font-heading font-bold text-sm text-[#0F2138] flex items-center gap-1.5">
            <KeyRound className="w-4 h-4 text-[#2FBE7B]" />
            <span>Assigned Profile PINs & Screens</span>
          </h3>

          <button
            onClick={() => setIsAddingProfile(!isAddingProfile)}
            className="flex items-center gap-1 text-[11px] font-bold text-[#0F2138] bg-white hover:bg-gray-50 border border-[rgba(15,33,56,0.1)] px-3 py-1 rounded-full cursor-pointer shadow-2xs"
          >
            <Plus className="w-3.5 h-3.5 text-[#1F8F5C]" />
            <span>Add Profile</span>
          </button>
        </div>

        {/* Add Profile Drawer */}
        {isAddingProfile && (
          <form onSubmit={handleAddProfile} className="mb-3 p-3.5 bg-white rounded-xl border border-[rgba(15,33,56,0.12)] space-y-3 animate-fadeIn">
            <span className="font-bold text-xs text-[#0F2138] block">Add Profile Credentials</span>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <input
                type="text"
                value={newProfileName}
                onChange={(e) => setNewProfileName(e.target.value)}
                placeholder="e.g. Profile 5 (Kunal)"
                className="px-3 py-1.5 bg-[#FBF9F5] border border-gray-200 rounded-lg text-xs text-[#0F2138] focus:outline-none focus:ring-2 focus:ring-[#0F2138]"
              />
              <input
                type="text"
                value={newProfilePin}
                onChange={(e) => setNewProfilePin(e.target.value)}
                placeholder="e.g. 8821"
                maxLength={8}
                className="px-3 py-1.5 bg-[#FBF9F5] border border-gray-200 rounded-lg text-xs text-[#0F2138] focus:outline-none focus:ring-2 focus:ring-[#0F2138]"
              />
            </div>
            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setIsAddingProfile(false)}
                className="px-3 py-1 rounded-lg text-xs text-[#63728A] hover:bg-gray-100 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-3 py-1 rounded-lg text-xs font-bold bg-[#0F2138] text-white hover:bg-[#16324F] cursor-pointer"
              >
                Save Profile
              </button>
            </div>
          </form>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {profiles.map((p) => {
            const isVisible = showPins[p.id];
            const isCopied = copiedId === p.id;

            return (
              <div 
                key={p.id}
                className="bg-white rounded-xl p-4 border border-[rgba(15,33,56,0.1)] shadow-2xs space-y-3"
              >
                <div className="flex items-center justify-between">
                  <span className="font-bold text-xs text-[#0F2138]">{p.name}</span>
                  <div className="flex items-center gap-1.5">
                    {p.isPrimary && (
                      <span className="text-[10px] font-bold bg-[#0F2138] text-white px-2 py-0.5 rounded-full">
                        Host
                      </span>
                    )}
                    {!p.isPrimary && (
                      <button
                        onClick={() => handleDeleteProfile(p.id)}
                        className="p-1 rounded text-gray-400 hover:text-[#FF6B54] transition-colors cursor-pointer"
                        title="Remove profile"
                        aria-label="Remove profile"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>

                <div className="flex items-center justify-between bg-[#FBF9F5] p-2.5 rounded-lg border border-gray-200">
                  <div className="flex items-center gap-2">
                    <span className="text-[11px] text-[#63728A] font-semibold">PIN:</span>
                    <span className="font-mono text-sm font-bold tracking-widest text-[#0F2138]">
                      {isVisible ? p.pin : '••••'}
                    </span>
                  </div>

                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => togglePin(p.id)}
                      className="p-1 rounded text-gray-500 hover:text-[#0F2138] hover:bg-gray-200 transition-colors cursor-pointer"
                      title={isVisible ? "Hide PIN" : "Reveal PIN"}
                      aria-label={isVisible ? "Hide PIN" : "Reveal PIN"}
                    >
                      {isVisible ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                    </button>

                    <button
                      onClick={() => handleCopyPin(p.id, p.pin)}
                      className="p-1 rounded text-gray-500 hover:text-[#0F2138] hover:bg-gray-200 transition-colors cursor-pointer"
                      title="Copy PIN"
                      aria-label="Copy PIN"
                    >
                      {isCopied ? <Check className="w-3.5 h-3.5 text-[#2FBE7B]" /> : <Copy className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Vault House Rules */}
      <div className="bg-white rounded-xl p-4 sm:p-5 border border-[rgba(15,33,56,0.1)] space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-[#F0A93B]" />
            <h4 className="font-heading font-bold text-xs text-[#0F2138]">
              Vault Member House Rules & Guidelines
            </h4>
          </div>

          <button
            onClick={() => isEditingRules ? handleSaveRules() : setIsEditingRules(true)}
            className="flex items-center gap-1 text-[11px] font-bold text-[#0F2138] hover:text-[#1F8F5C] bg-[#F5F3EC] px-2.5 py-1 rounded-full transition-colors cursor-pointer"
          >
            {isEditingRules ? (
              <>
                <Save className="w-3 h-3 text-[#2FBE7B]" />
                <span>Save Rules</span>
              </>
            ) : (
              <>
                <Edit3 className="w-3 h-3 text-[#63728A]" />
                <span>Edit</span>
              </>
            )}
          </button>
        </div>

        {isEditingRules ? (
          <textarea
            value={houseRules}
            onChange={(e) => setHouseRules(e.target.value)}
            rows={4}
            className="w-full bg-[#FBF9F5] border border-gray-300 rounded-lg p-3 text-xs text-[#0F2138] font-sans focus:outline-none focus:ring-2 focus:ring-[#0F2138]"
          />
        ) : (
          <div className="bg-[#FBF9F5] p-3.5 rounded-lg border border-gray-100 text-xs text-[#4B5970] whitespace-pre-line leading-relaxed font-sans">
            {houseRules}
          </div>
        )}
      </div>
    </div>
  );
}
