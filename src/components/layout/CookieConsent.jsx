import React, { useState, useEffect } from 'react';
import { Cookie, ShieldCheck, X } from 'lucide-react';

export default function CookieConsent({ onOpenCookiePolicy }) {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    try {
      const consent = typeof window !== 'undefined' && window.localStorage 
        ? localStorage.getItem('subsplit_cookie_consent_v1') 
        : null;
      if (!consent) {
        // Small delay so it animates in smoothly without layout shift
        const timer = setTimeout(() => setIsVisible(true), 800);
        return () => clearTimeout(timer);
      }
    } catch (e) {
      // If blocked by browser privacy settings, show banner safely
      const timer = setTimeout(() => setIsVisible(true), 800);
      return () => clearTimeout(timer);
    }
  }, []);

  const handleAccept = () => {
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        localStorage.setItem('subsplit_cookie_consent_v1', 'accepted');
      }
    } catch (e) {}
    setIsVisible(false);
  };

  if (!isVisible) return null;

  return (
    <aside 
      aria-label="Cookie and Privacy Consent Banner"
      className="fixed bottom-20 sm:bottom-4 left-4 right-4 sm:left-6 sm:right-auto sm:max-w-md z-50 bg-[#0F2138] text-white p-4 sm:p-5 rounded-[20px] shadow-2xl border border-[rgba(255,255,255,0.15)] animate-page-fade space-y-3"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-[#2FBE7B] text-[#0F2138] flex items-center justify-center flex-shrink-0 font-bold">
            <Cookie className="w-4 h-4" />
          </div>
          <h2 className="font-heading text-xs sm:text-sm font-bold text-white tracking-tight">
            Strictly Essential Storage Only
          </h2>
        </div>

        <button
          onClick={handleAccept}
          className="text-[#94A3B8] hover:text-white p-1 rounded-md transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-white"
          aria-label="Dismiss cookie notice"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <p className="text-xs text-[#CBD5E1] leading-relaxed">
        SubSplit only uses essential local storage to save your vault rosters and pro-rata state. We do <strong>not</strong> use third-party tracking cookies or advertising pixels.
      </p>

      <div className="flex items-center gap-2.5 pt-1">
        <button
          onClick={handleAccept}
          className="flex-1 px-4 py-2 rounded-full bg-[#2FBE7B] hover:bg-[#1F8F5C] text-[#0F2138] hover:text-white text-xs font-bold transition-all cursor-pointer shadow-xs text-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2FBE7B]"
        >
          Accept Essential Storage
        </button>

        <button
          onClick={() => {
            handleAccept();
            onOpenCookiePolicy && onOpenCookiePolicy();
          }}
          className="px-3.5 py-2 rounded-full bg-white/10 hover:bg-white/15 text-white text-xs font-semibold transition-colors cursor-pointer text-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
        >
          Cookie Policy
        </button>
      </div>
    </aside>
  );
}
