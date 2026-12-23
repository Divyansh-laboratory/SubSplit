import React from 'react';

export default function StatusPill({ variant = 'paid', label }) {
  const normalized = variant?.toLowerCase();

  const styles = {
    paid: {
      bg: 'bg-[#ECFDF5]',
      text: 'text-[#1F8F5C]',
      border: 'border-[#A7F3D0]',
      defaultLabel: 'Paid'
    },
    pending: {
      bg: 'bg-[#FFFBEB]',
      text: 'text-[#B45309]',
      border: 'border-[#FDE68A]',
      defaultLabel: 'Pending'
    },
    partial: {
      bg: 'bg-[#FFF7ED]',
      text: 'text-[#C2410C]',
      border: 'border-[#FDBA74]',
      defaultLabel: 'Partial'
    },
    defaulted: {
      bg: 'bg-[#FEF2F2]',
      text: 'text-[#DC2626]',
      border: 'border-[#FECACA]',
      defaultLabel: 'Defaulted'
    }
  };

  const current = styles[normalized] || styles.paid;
  const displayLabel = label || current.defaultLabel;

  return (
    <span 
      className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold border ${current.bg} ${current.text} ${current.border} select-none transition-colors duration-300 ease-out`}
    >
      {displayLabel}
    </span>
  );
}
