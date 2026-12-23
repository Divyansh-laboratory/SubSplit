import React, { useState } from 'react';
import { 
  Sliders, 
  RotateCcw, 
  Copy, 
  Check, 
  HardDrive, 
  DollarSign, 
  Users,
  ShieldCheck,
  Sparkles
} from 'lucide-react';
import { usageSplitReference } from '../data/mockData';

export default function UsageBasedSplit({ onShowToast }) {
  const [members, setMembers] = useState(usageSplitReference.members);
  const [totalCost, setTotalCost] = useState(usageSplitReference.totalCost); // 899
  const [copiedId, setCopiedId] = useState(null);

  const totalGb = members.reduce((sum, m) => sum + (m.usageGb || 0), 0);

  const handleUpdateGb = (id, newGb) => {
    const parsed = Math.max(10, parseInt(newGb, 10) || 0);
    setMembers(prev => {
      const nextMembers = prev.map(m => m.id === id ? { ...m, usageGb: parsed } : m);
      const newTotal = nextMembers.reduce((sum, m) => sum + m.usageGb, 0);
      return nextMembers.map(m => {
        const percent = Math.round((m.usageGb / newTotal) * 100);
        const cost = Math.round((m.usageGb / newTotal) * totalCost);
        return {
          ...m,
          percent,
          cost
        };
      });
    });
  };

  const setPreset = (type) => {
    if (type === 'reference') {
      setMembers(usageSplitReference.members);
    } else if (type === 'equal') {
      setMembers(prev => prev.map(m => ({
        ...m,
        usageGb: 500,
        percent: 25,
        cost: Math.round(totalCost / 4)
      })));
    } else if (type === 'heavy') {
      setMembers([
        { id: '1', name: 'Aanya', usageGb: 1400, percent: 70, cost: 629, barColor: '#10B981' },
        { id: '2', name: 'Rohan', usageGb: 300, percent: 15, cost: 135, barColor: '#34D399' },
        { id: '3', name: 'Saanvi', usageGb: 200, percent: 10, cost: 90, barColor: '#F59E0B' },
        { id: '4', name: 'Kabir', usageGb: 100, percent: 5, cost: 45, barColor: '#F87171' }
      ]);
    }
  };

  const handleCopyLink = (member) => {
    setCopiedId(member.id);
    navigator.clipboard?.writeText?.(`upi://pay?pa=escrow@subsplit&pn=SubSplit&am=${member.cost}&cu=INR&tn=CloudStorageShare`);
    if (onShowToast) {
      onShowToast(`Copied UPI payment link for ${member.name} (₹${member.cost})`);
    }
    setTimeout(() => setCopiedId(null), 2500);
  };

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Top Header Row */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-[#E4E4DC] gap-3">
        <div>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-[#0D1E36] tracking-tight">
            Usage-Based Pro-Rata Split
          </h1>
          <p className="text-sm sm:text-base text-gray-600 font-medium mt-1">
            Cost divided by actual usage rather than a flat share, with the pro-rata formula shown inline.
          </p>
        </div>

        {/* Quick Presets */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => setPreset('reference')}
            className="px-3 py-1.5 rounded-full bg-white hover:bg-gray-50 text-xs font-semibold text-[#0D1E36] border border-gray-200/80 shadow-2xs transition cursor-pointer"
          >
            Reference Preset
          </button>
          <button
            onClick={() => setPreset('equal')}
            className="px-3 py-1.5 rounded-full bg-white hover:bg-gray-50 text-xs font-semibold text-gray-600 border border-gray-200/80 shadow-2xs transition cursor-pointer"
          >
            Equal (500GB)
          </button>
          <button
            onClick={() => setPreset('heavy')}
            className="px-3 py-1.5 rounded-full bg-white hover:bg-gray-50 text-xs font-semibold text-gray-600 border border-gray-200/80 shadow-2xs transition cursor-pointer"
          >
            Power User
          </button>
        </div>
      </div>

      {/* Main Usage-Based Split Card - Matching Reference Mockup */}
      <div className="bg-white rounded-2xl p-6 sm:p-8 border border-gray-200/80 shadow-[0_2px_4px_rgba(0,0,0,0.02)] space-y-6">
        {/* Vault Header inside Frame */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-3 border-b border-gray-100 gap-2">
          <div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0D1E36] tracking-tight">
              {usageSplitReference.title}
            </h2>
            <p className="text-xs sm:text-sm text-gray-500 font-medium mt-0.5">
              {usageSplitReference.subtitle}
            </p>
          </div>

          <div className="flex items-center gap-3">
            <span className="text-xs font-mono font-bold text-gray-500 bg-gray-100 px-3 py-1.5 rounded-full">
              {totalGb} GB Active
            </span>
          </div>
        </div>

        {/* Proportional Usage Bars - Styled strictly to match reference mockups */}
        <div className="space-y-5 pt-2">
          {members.map((member) => (
            <div key={member.id} className="space-y-2">
              <div className="flex items-center gap-3 sm:gap-4">
                {/* Member Name */}
                <div className="w-20 sm:w-24 text-sm font-bold text-[#0D1E36] flex-shrink-0">
                  {member.name}
                </div>

                {/* Horizontal Bar Track */}
                <div className="flex-1 bg-gray-200/90 rounded-full h-3.5 sm:h-4 overflow-hidden relative shadow-inner">
                  <div 
                    className="h-full rounded-full transition-all duration-500 ease-out"
                    style={{ 
                      width: `${member.percent}%`,
                      backgroundColor: member.barColor
                    }} 
                  />
                </div>

                {/* Cost Share */}
                <div className="w-16 sm:w-20 text-right text-base sm:text-lg font-extrabold text-[#0D1E36] flex-shrink-0">
                  ₹{member.cost}
                </div>
              </div>

              {/* Real-time Slider & Details */}
              <div className="flex items-center gap-3 pl-20 sm:pl-24 pr-16 sm:pr-20 text-xs text-gray-500">
                <input 
                  type="range" 
                  min="20" 
                  max="1400" 
                  step="10"
                  value={member.usageGb}
                  onChange={(e) => handleUpdateGb(member.id, e.target.value)}
                  className="flex-1 h-1.5 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-[#0D1E36]"
                />
                <span className="font-mono text-gray-600 font-semibold w-24 text-right">
                  {member.usageGb} GB ({member.percent}%)
                </span>
                <button
                  onClick={() => handleCopyLink(member)}
                  className="p-1 text-gray-400 hover:text-gray-700 cursor-pointer"
                  title="Copy UPI payment link"
                >
                  {copiedId === member.id ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Pro-Rata Formula Banner - Verbatim & Styled from Reference Design */}
        <div className="bg-[#0C1D34] rounded-xl p-4 sm:p-5 text-xs sm:text-sm text-white shadow-sm flex items-center">
          <p className="leading-relaxed">
            Your share = <span className="text-[#10B981] font-semibold">(your usage ÷ group usage) × total cost</span> — recalculated automatically every cycle.
          </p>
        </div>
      </div>

      {/* Explanatory Technical Card */}
      <div className="bg-white rounded-2xl p-6 border border-gray-200/80 shadow-[0_2px_4px_rgba(0,0,0,0.02)] grid grid-cols-1 md:grid-cols-3 gap-4">
        <div>
          <h4 className="text-xs font-bold text-gray-500 uppercase tracking-wider">Dynamic Sizing</h4>
          <p className="text-xs text-gray-600 mt-1 leading-relaxed">
            Instead of manually calculating who owes what, SubSplit queries storage APIs (or takes monthly check-ins) to automatically assign pro-rata shares.
          </p>
        </div>
        <div>
          <h4 className="text-xs font-bold text-gray-500 uppercase tracking-wider">NPCI e-Mandate Link</h4>
          <p className="text-xs text-gray-600 mt-1 leading-relaxed">
            Members authorize flexible recurring UPI e-mandates with a cap, so exact variable amounts can be auto-collected 48 hours prior to renewal.
          </p>
        </div>
        <div>
          <h4 className="text-xs font-bold text-gray-500 uppercase tracking-wider">Zero Host Exposure</h4>
          <p className="text-xs text-gray-600 mt-1 leading-relaxed">
            If a member defaults, standby waitlisted members auto-absorb the difference or the vault triggers an immediate notification to downgrade.
          </p>
        </div>
      </div>
    </div>
  );
}
