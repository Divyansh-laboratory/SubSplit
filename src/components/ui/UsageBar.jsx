import React from 'react';
import { Trash2 } from 'lucide-react';
import { useCurrency } from '../../context/CurrencyContext';

export default function UsageBar({ 
  name, 
  usage, 
  totalUsage, 
  totalCost, 
  planCapacityGb = 2000,
  maxSlider = 2000,
  color = '#2FBE7B',
  unit = 'GB',
  isInteractive = false,
  onUsageChange,
  onRemove
}) {
  const { formatAmount } = useCurrency();
  const safeTotal = Math.max(1, totalUsage || 1);
  const percentage = Math.min(100, Math.round(((usage || 0) / safeTotal) * 100));
  const planPct = Math.round(((usage || 0) / (planCapacityGb || 2000)) * 100);
  const share = Math.round(((usage || 0) / safeTotal) * (totalCost || 0));

  return (
    <div className="space-y-1.5 py-1">
      <div className="flex items-center gap-3 sm:gap-4">
        {/* Member Name */}
        <div className="w-16 sm:w-20 font-heading text-sm font-bold text-[#0F2138] flex-shrink-0">
          {name}
        </div>

        {/* Proportional Bar Track */}
        <div className="flex-1 bg-[#E5E7EB] rounded-full h-3.5 sm:h-4 overflow-hidden relative">
          <div
            className="h-full rounded-full transition-all duration-400 ease-out"
            style={{
              width: `${percentage}%`,
              backgroundColor: color
            }}
            role="progressbar"
            aria-valuenow={percentage}
            aria-valuemin="0"
            aria-valuemax="100"
            aria-label={`${name}'s usage proportion: ${percentage}%`}
          />
        </div>

        {/* Cost Share & Inline Action */}
        <div className="flex items-center justify-end gap-1.5 min-w-[80px] sm:min-w-[96px] flex-shrink-0">
          <span className="font-heading text-sm sm:text-base font-bold text-[#0F2138] text-right">
            {formatAmount(share)}
          </span>
          {onRemove && (
            <button
              type="button"
              onClick={onRemove}
              className="p-1 text-[#94A3B8] hover:text-[#FF6B54] hover:bg-red-50 rounded-full transition-colors cursor-pointer shrink-0"
              title={`Remove ${name} from usage pool`}
              aria-label={`Remove ${name}`}
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Interactive Slider & GB Tag */}
      {isInteractive ? (
        <div className="flex items-center gap-3 pl-16 sm:pl-20 pr-16 sm:pr-20 text-xs text-[#63728A] animate-fadeIn">
          <input
            type="range"
            min="10"
            max={maxSlider || planCapacityGb || 2000}
            step="10"
            value={usage || 0}
            onChange={(e) => onUsageChange && onUsageChange(parseInt(e.target.value, 10))}
            className="flex-1 h-1.5 bg-[#E5E7EB] rounded-lg appearance-none cursor-pointer accent-[#0F2138]"
            aria-label={`Adjust ${name}'s usage in ${unit}`}
          />
          <span className="font-mono text-[11px] font-semibold text-[#0F2138] w-28 text-right">
            {usage} {unit} ({planPct}% plan)
          </span>
        </div>
      ) : (
        <div className="flex justify-between pl-16 sm:pl-20 pr-16 sm:pr-20 text-[11px] text-[#63728A]">
          <span>{usage} {unit} ({planPct}% of plan)</span>
          <span>{percentage}% of active pool</span>
        </div>
      )}
    </div>
  );
}
