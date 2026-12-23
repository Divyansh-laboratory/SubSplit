import React from 'react';
import { useCurrency } from '../../context/CurrencyContext';

export default function VaultCard({ vault, onClick }) {
  const { formatAmount } = useCurrency();
  const isDueSoon = vault.isWarning || vault.daysLeft <= 1 || vault.daysLeftText?.toLowerCase().includes('due');

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={onClick}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onClick && onClick();
        }
      }}
      className="bg-white rounded-[18px] p-5 sm:p-6 transition-all duration-200 cursor-pointer group flex flex-col justify-between hover:-translate-y-0.5 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F2138]"
      style={{
        border: '1px solid rgba(15, 33, 56, 0.10)'
      }}
    >
      <div>
        {/* Header: Service Name & Price */}
        <div className="flex items-start justify-between mb-4">
          <h3 className="font-heading text-base sm:text-lg font-bold text-[#0F2138] group-hover:text-[#1F8F5C] transition-colors">
            {vault.name}
          </h3>
          <span className="font-heading text-base sm:text-lg font-bold text-[#0F2138]">
            {formatAmount(vault.totalCost || vault.cost)}
          </span>
        </div>

        {/* Member Avatar Stack */}
        {(!vault.members || vault.members.length === 0) ? (
          <div className="flex items-center gap-2 mb-4 text-xs text-[#94A3B8]">
            <span className="w-7 h-7 rounded-full border border-dashed border-[#CBD5E1] flex items-center justify-center text-[10px] text-[#94A3B8] font-mono">
              0
            </span>
            <span>No members yet</span>
          </div>
        ) : (
          <div className="flex items-center -space-x-2 mb-4">
            {vault.members.slice(0, 4).map((member, i) => (
              <span
                key={member.id || i}
                className="w-7 h-7 rounded-full text-white flex items-center justify-center text-xs font-bold ring-2 ring-white shadow-xs"
                style={{ backgroundColor: member.bg || member.barColor || '#2FBE7B' }}
                title={member.name}
              >
                {member.initial || member.name?.charAt(0)}
              </span>
            ))}
            {vault.members.length > 4 && (
              <span className="w-7 h-7 rounded-full bg-[#F5F3EC] text-[#0F2138] flex items-center justify-center text-xs font-bold ring-2 ring-white shadow-xs">
                +{vault.members.length - 4}
              </span>
            )}
          </div>
        )}

        {/* Progress Bar */}
        <div className="w-full bg-[#E5E7EB] rounded-full h-1.5 overflow-hidden mb-2">
          <div
            className="h-full rounded-full transition-all duration-500 ease-out"
            style={{
              width: `${vault.progressPercent ?? 0}%`,
              backgroundColor: isDueSoon ? '#F0A93B' : (vault.progressColor || '#2FBE7B')
            }}
          />
        </div>
      </div>

      {/* Footer Info */}
      <div className="flex items-center justify-between text-xs text-[#63728A] pt-2">
        <span className="font-medium">
          {(!vault.members || vault.members.length === 0)
            ? '0 members'
            : (vault.paidFraction ? (vault.paidFraction.includes('paid') || vault.paidFraction.includes('members') ? vault.paidFraction : `${vault.paidFraction} paid`) : '')}
        </span>
        <div className="text-right">
          <span className={`font-medium block leading-tight ${isDueSoon ? 'text-[#F0A93B] font-bold' : ''}`}>
            {vault.daysLeftText || `${vault.daysLeft}d left`}
          </span>
          {vault.formattedRenewalDate && (
            <span className="text-[10px] text-[#94A3B8] font-mono block leading-tight mt-0.5">
              {vault.formattedRenewalDate}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
