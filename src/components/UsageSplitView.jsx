import React, { useState } from 'react';
import { referenceData } from '../data/mockData';

export default function UsageSplitView() {
  const initialData = referenceData.usageSplitData;
  const [members, setMembers] = useState(initialData.members);
  const [isInteractive, setIsInteractive] = useState(false);

  const totalCost = initialData.totalCost; // 899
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

  const resetToReference = () => {
    setMembers(initialData.members);
    setIsInteractive(false);
  };

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Vault Header inside Frame */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-2 border-b border-gray-100 gap-2">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold text-[#0D1E36] tracking-tight">
            {initialData.title}
          </h2>
          <p className="text-xs sm:text-sm text-gray-500 font-medium mt-0.5">
            {initialData.subtitle}
          </p>
        </div>

        {/* Live Simulator Toggle for Presentation */}
        <button
          onClick={() => setIsInteractive(!isInteractive)}
          className="self-start sm:self-auto text-xs font-semibold px-3 py-1.5 rounded-full border border-gray-200 text-gray-600 hover:text-[#0D1E36] hover:bg-gray-100/70 transition-colors cursor-pointer flex items-center gap-1.5"
        >
          <span className={`w-2 h-2 rounded-full ${isInteractive ? 'bg-emerald-500 animate-pulse' : 'bg-gray-300'}`} />
          {isInteractive ? 'Tuning Active' : 'Tune GB Usage'}
        </button>
      </div>

      {/* Usage Bars */}
      <div className="space-y-4 pt-1">
        {members.map((member) => (
          <div key={member.id} className="space-y-1.5">
            <div className="flex items-center gap-3 sm:gap-4">
              {/* Member Name */}
              <div className="w-16 sm:w-20 text-xs sm:text-sm font-semibold text-[#0D1E36] flex-shrink-0">
                {member.name}
              </div>

              {/* Horizontal Bar Track */}
              <div className="flex-1 bg-gray-200/90 rounded-full h-3 sm:h-3.5 overflow-hidden relative">
                <div 
                  className="h-full rounded-full transition-all duration-500 ease-out"
                  style={{ 
                    width: `${member.percent}%`,
                    backgroundColor: member.barColor
                  }}
                />
              </div>

              {/* Cost Share */}
              <div className="w-12 sm:w-16 text-right text-xs sm:text-sm font-bold text-[#0D1E36] flex-shrink-0">
                ₹{member.cost}
              </div>
            </div>

            {/* Interactive Slider if enabled */}
            {isInteractive && (
              <div className="flex items-center gap-3 pl-16 sm:pl-20 pr-12 sm:pr-16 text-[11px] text-gray-500">
                <input 
                  type="range" 
                  min="20" 
                  max="1400" 
                  step="10"
                  value={member.usageGb}
                  onChange={(e) => handleUpdateGb(member.id, e.target.value)}
                  className="flex-1 h-1 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-[#0D1E36]"
                />
                <span className="font-mono text-gray-600 w-16 text-right font-medium">
                  {member.usageGb} GB ({member.percent}%)
                </span>
              </div>
            )}
          </div>
        ))}
      </div>

      {isInteractive && (
        <div className="flex justify-end pt-1">
          <button
            onClick={resetToReference}
            className="text-xs font-semibold text-gray-500 hover:text-gray-900 underline underline-offset-4 cursor-pointer"
          >
            Reset to reference values (960GB, 580GB, 280GB, 180GB)
          </button>
        </div>
      )}

      {/* Pro-Rata Formula Banner strictly matching PDF */}
      <div className="bg-[#0C1D34] rounded-xl p-3.5 sm:p-4 text-xs sm:text-sm text-white shadow-sm flex items-center">
        <p className="leading-relaxed">
          Your share = <span className="text-[#10B981] font-semibold">(your usage ÷ group usage) × total cost</span> — recalculated automatically every cycle.
        </p>
      </div>
    </div>
  );
}
