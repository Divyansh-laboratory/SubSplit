import React, { useState, useRef, useEffect } from 'react';
import { LogIn, LogOut, ShieldCheck, UserCheck, ChevronDown, User, Sparkles } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export default function UserDropdown({ onOpenAuth, onOpenPrivacyModal, onShowToast }) {
  const { currentUser, isAuthenticated, logout } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleLogout = () => {
    logout();
    setIsOpen(false);
    if (onShowToast) {
      onShowToast("You have been signed out. SubSplit is in guest preview mode.");
    }
  };

  if (!isAuthenticated || !currentUser) {
    return (
      <div className="flex items-center gap-1.5 sm:gap-2">
        <button
          onClick={() => onOpenAuth('login')}
          className="px-3 py-1.5 rounded-full text-xs font-semibold text-[#0F2138] hover:bg-black/5 transition-colors cursor-pointer"
        >
          Log in
        </button>
        <button
          onClick={() => onOpenAuth('signup')}
          className="px-3.5 py-1.5 rounded-full text-xs font-bold bg-[#0F2138] hover:bg-[#16324F] text-white transition-colors cursor-pointer shadow-xs flex items-center gap-1"
        >
          <span>Sign up</span>
        </button>
      </div>
    );
  }

  return (
    <div className="relative" ref={dropdownRef}>
      {/* Avatar Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-1.5 p-1 rounded-full hover:bg-black/5 transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F2138]"
        aria-label="User account menu"
        aria-expanded={isOpen}
      >
        <div 
          className="w-8 h-8 rounded-full text-white flex items-center justify-center font-bold text-xs select-none shadow-xs ring-2 ring-transparent hover:ring-[#0F2138] transition-all"
          style={{ backgroundColor: currentUser.bg || '#FF6B54' }}
        >
          {currentUser.initial || currentUser.name?.charAt(0)}
        </div>
        <ChevronDown className="w-3.5 h-3.5 text-[#63728A] hidden sm:block" />
      </button>

      {/* Dropdown Menu */}
      {isOpen && (
        <div 
          className="absolute right-0 mt-2 w-64 bg-white rounded-2xl shadow-xl border border-[rgba(15,33,56,0.12)] p-3 space-y-2 z-50 animate-scaleUp text-xs"
        >
          {/* User Details */}
          <div className="p-2 border-b border-[rgba(15,33,56,0.08)] pb-3">
            <div className="flex items-center gap-2.5">
              <div 
                className="w-9 h-9 rounded-full text-white flex items-center justify-center font-bold text-sm shadow-xs flex-shrink-0"
                style={{ backgroundColor: currentUser.bg || '#FF6B54' }}
              >
                {currentUser.initial || currentUser.name?.charAt(0)}
              </div>
              <div className="min-w-0">
                <div className="font-heading font-bold text-sm text-[#0F2138] truncate">
                  {currentUser.name}
                </div>
                <div className="text-[11px] text-[#63728A] truncate font-mono">
                  {currentUser.email}
                </div>
              </div>
            </div>
            <div className="mt-2">
              <span className="text-[10px] font-bold bg-[#ECFDF5] text-[#1F8F5C] px-2 py-0.5 rounded-full border border-[#A7F3D0]">
                {currentUser.role || 'Member'}
              </span>
            </div>
          </div>

          <div className="border-t border-[rgba(15,33,56,0.08)] pt-1 space-y-0.5">
            {/* Privacy & DPDP Settings */}
            <button
              onClick={() => {
                setIsOpen(false);
                onOpenPrivacyModal();
              }}
              className="w-full text-left px-2 py-2 rounded-lg text-[#4B5970] hover:text-[#0F2138] hover:bg-gray-50 transition-colors flex items-center gap-2 cursor-pointer"
            >
              <ShieldCheck className="w-3.5 h-3.5 text-[#1F8F5C]" />
              <span>Privacy & DPDP Settings</span>
            </button>

            {/* Log Out / Sign Out Button */}
            <button
              onClick={handleLogout}
              className="w-full text-left px-2 py-2 rounded-lg text-[#E11D48] hover:bg-[#FFF1F2] transition-colors flex items-center gap-2 cursor-pointer font-semibold"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Log out / Sign out</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
