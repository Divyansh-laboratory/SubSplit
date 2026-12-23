import React, { useState, useRef, useEffect } from 'react';
import { ChevronDown, Check } from 'lucide-react';

export default function CustomDropdown({
  value,
  onChange,
  options = [],
  icon: Icon = null,
  placeholder = 'Select option',
  className = '',
  buttonClassName = '',
  menuClassName = '',
  size = 'md',
  menuAlign = 'right',
  fullWidth = false,
  ariaLabel = 'Select option'
}) {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef(null);

  // Close when clicking outside
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    };
    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isOpen]);

  // Handle keyboard navigation
  const handleKeyDown = (e) => {
    if (e.key === 'Escape') {
      setIsOpen(false);
    } else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      if (!options || options.length === 0) return;
      if (!isOpen) {
        setIsOpen(true);
        return;
      }
      const currentIndex = options.findIndex((opt) => opt.value === value);
      const nextIndex =
        e.key === 'ArrowDown'
          ? (currentIndex + 1) % options.length
          : (currentIndex - 1 + options.length) % options.length;
      if (options[nextIndex]) {
        onChange(options[nextIndex].value);
      }
    }
  };

  const selectedOption = options.find((opt) => opt.value === value) || options[0];

  const sizeClasses = size === 'sm'
    ? 'px-2.5 py-1 text-[11px] gap-1.5'
    : 'px-3 py-1.5 text-xs gap-2';

  return (
    <div ref={dropdownRef} className={`relative ${fullWidth ? 'w-full' : 'inline-block text-left'} ${className}`} onKeyDown={handleKeyDown}>
      {/* Trigger Button */}
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        aria-label={ariaLabel}
        className={`flex items-center ${fullWidth ? 'w-full justify-between' : ''} bg-white hover:bg-[#FAF9F5] border border-[rgba(15,33,56,0.12)] hover:border-[rgba(15,33,56,0.25)] rounded-full font-semibold text-[#0F2138] shadow-2xs transition-all cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#0F2138]/20 select-none ${sizeClasses} ${buttonClassName}`}
      >
        <div className="flex items-center gap-1.5 truncate">
          {selectedOption?.symbol && (
            <span className="w-4 h-4 rounded-full bg-[#F5F3EC] border border-[rgba(15,33,56,0.1)] flex items-center justify-center text-[10px] font-bold text-[#0F2138] flex-shrink-0">
              {selectedOption.symbol}
            </span>
          )}
          {Icon && <Icon className={size === 'sm' ? 'w-3 h-3 text-[#63728A]' : 'w-3.5 h-3.5 text-[#63728A]'} aria-hidden="true" />}
          <span className="truncate">{selectedOption ? selectedOption.label : placeholder}</span>
        </div>
        <ChevronDown
          className={`${size === 'sm' ? 'w-3 h-3' : 'w-3.5 h-3.5'} text-[#63728A] transition-transform duration-200 flex-shrink-0 ${isOpen ? 'rotate-180' : ''}`}
          aria-hidden="true"
        />
      </button>

      {/* Popover Menu */}
      {isOpen && (
        <div
          role="listbox"
          tabIndex={-1}
          className={`absolute z-50 mt-1.5 ${menuClassName || 'min-w-[170px]'} bg-white rounded-2xl p-1.5 shadow-xl border border-[rgba(15,33,56,0.12)] space-y-0.5 animate-scaleUp origin-top ${
            menuAlign === 'right' ? 'right-0' : 'left-0'
          }`}
          style={{
            boxShadow: '0 10px 25px -5px rgba(15, 33, 56, 0.12), 0 8px 10px -6px rgba(15, 33, 56, 0.08)'
          }}
        >
          {options.map((option) => {
            const isSelected = option.value === value;
            return (
              <button
                key={option.value}
                type="button"
                role="option"
                aria-selected={isSelected}
                onClick={() => {
                  onChange(option.value);
                  setIsOpen(false);
                }}
                className={`w-full flex items-center justify-between gap-2.5 px-3 py-2 rounded-xl text-xs font-medium transition-colors text-left cursor-pointer ${
                  isSelected
                    ? 'bg-[#F5F3EC] text-[#0F2138] font-bold'
                    : 'text-[#4B5970] hover:bg-gray-50 hover:text-[#0F2138]'
                }`}
              >
                <div className="flex items-center gap-2 truncate">
                  {option.symbol && (
                    <span className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold flex-shrink-0 ${
                      isSelected
                        ? 'bg-[#0F2138] text-white'
                        : 'bg-[#FAF9F5] border border-[rgba(15,33,56,0.12)] text-[#0F2138]'
                    }`}>
                      {option.symbol}
                    </span>
                  )}
                  {option.icon && (
                    <option.icon className={`w-3.5 h-3.5 ${isSelected ? 'text-[#1F8F5C]' : 'text-[#63728A]'}`} />
                  )}
                  <div className="truncate">
                    <span className="truncate block font-semibold">{option.label}</span>
                    {option.subLabel && (
                      <span className="text-[10px] text-[#63728A] block font-normal leading-tight">{option.subLabel}</span>
                    )}
                  </div>
                </div>
                {isSelected && (
                  <Check className="w-3.5 h-3.5 text-[#1F8F5C] flex-shrink-0 stroke-[2.5]" aria-hidden="true" />
                )}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
