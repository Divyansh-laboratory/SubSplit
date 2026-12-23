import React from 'react';
import { Minus, Plus, Clock } from 'lucide-react';

export default function GracePeriodControl({ 
  graceDays = 2, 
  onChange, 
  onShowToast 
}) {
  const handleDecrement = (e) => {
    e.stopPropagation();
    if (graceDays > 1) {
      const next = graceDays - 1;
      onChange(next);
      if (onShowToast) onShowToast(`Grace period set to ${next} day${next > 1 ? 's' : ''}`);
    }
  };

  const handleIncrement = (e) => {
    e.stopPropagation();
    if (graceDays < 7) {
      const next = graceDays + 1;
      onChange(next);
      if (onShowToast) onShowToast(`Grace period set to ${next} days`);
    }
  };

  return (
    <div 
      className="inline-flex items-center gap-1.5 bg-white px-2.5 py-1 rounded-full text-xs shadow-2xs select-none"
      style={{ border: '1px solid rgba(15, 33, 56, 0.12)' }}
      title="Overdue grace period before triggering automated standby replacement"
    >
      <Clock className="w-3.5 h-3.5 text-[#63728A] flex-shrink-0" />
      <span className="text-[#63728A] font-medium">Grace:</span>

      {/* Tactile Minus Button */}
      <button
        type="button"
        onClick={handleDecrement}
        disabled={graceDays <= 1}
        className="w-5 h-5 rounded-full bg-[#F5F3EC] hover:bg-[#E8E6DF] active:scale-95 disabled:opacity-30 disabled:cursor-not-allowed text-[#0F2138] flex items-center justify-center transition cursor-pointer focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#0F2138]"
        aria-label="Decrease grace period"
      >
        <Minus className="w-2.5 h-2.5" />
      </button>

      {/* Current Days Value */}
      <span className="font-heading font-bold text-xs text-[#0F2138] min-w-[36px] text-center">
        {graceDays}d
      </span>

      {/* Tactile Plus Button */}
      <button
        type="button"
        onClick={handleIncrement}
        disabled={graceDays >= 7}
        className="w-5 h-5 rounded-full bg-[#F5F3EC] hover:bg-[#E8E6DF] active:scale-95 disabled:opacity-30 disabled:cursor-not-allowed text-[#0F2138] flex items-center justify-center transition cursor-pointer focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#0F2138]"
        aria-label="Increase grace period"
      >
        <Plus className="w-2.5 h-2.5" />
      </button>
    </div>
  );
}
