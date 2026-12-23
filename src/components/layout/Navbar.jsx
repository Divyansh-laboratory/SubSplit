import React from 'react';
import VaultLogo from '../VaultLogo';
import UserDropdown from './UserDropdown';
import { Plus, ShieldCheck, Bell, Sparkles, Globe } from 'lucide-react';
import { useCurrency } from '../../context/CurrencyContext';
import CustomDropdown from '../ui/CustomDropdown';

export default function Navbar({ 
  activeTab, 
  setActiveTab, 
  onOpenCreateModal,
  onOpenPrivacyModal,
  onOpenLegal,
  onOpenNotifications,
  onOpenTour,
  onOpenAuth,
  onShowToast
}) {
  const { currency, setCurrency, CURRENCY_RATES } = useCurrency();
  const tabs = [
    { id: 'dashboard', label: 'Dashboard' },
    { id: 'tracker', label: 'Spend tracker' },
    { id: 'ledger', label: 'Vault ledger' },
    { id: 'usage', label: 'Usage split' },
    { id: 'calendar', label: 'Renewal calendar' }
  ];

  return (
    <header className="sticky top-0 z-40 w-full border-b border-[rgba(15,33,56,0.10)] bg-[rgba(245,243,236,0.8)] backdrop-blur-xl supports-[backdrop-filter]:bg-[rgba(245,243,236,0.72)] shadow-[0_8px_30px_rgba(15,33,56,0.03)]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className="flex items-center justify-between h-16 gap-3">
          {/* SubSplit Brand Logo */}
          <div 
            onClick={() => setActiveTab('dashboard')}
            className="flex items-center gap-3 cursor-pointer select-none rounded-full px-2 py-1.5 transition-all hover:bg-white/70"
            role="button"
            tabIndex={0}
            aria-label="SubSplit Home Dashboard"
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                setActiveTab('dashboard');
              }
            }}
          >
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-[#0F2138] to-[#173D5C] ring-1 ring-white/70 shadow-sm">
              <VaultLogo className="h-5 w-5" showText={false} />
            </div>
            <div className="leading-none hidden sm:block">
              <div className="font-heading text-sm font-black tracking-tight text-[#0F2138]">SubSplit</div>
              <div className="mt-0.5 text-[9px] font-semibold uppercase tracking-[0.22em] text-[#63728A]">Shared escrow</div>
            </div>
          </div>

          {/* Desktop Navigation Tabs - Core Product Routes Only */}
          <nav aria-label="Main application navigation" className="hidden md:flex items-center gap-1.5 rounded-full border border-[rgba(15,33,56,0.08)] bg-white/60 p-1 shadow-[0_8px_18px_rgba(15,33,56,0.04)]">
            {tabs.map((tab) => {
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F2138] ${
                    isActive
                      ? 'bg-[#0F2138] text-white shadow-[0_8px_18px_rgba(15,33,56,0.18)]'
                      : 'text-[#4B5970] hover:text-[#0F2138] hover:bg-black/5'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </nav>

          {/* Right Action: Currency, Tour, Privacy, Notifications, Create Vault + Avatar A */}
          <div className="flex items-center gap-1.5 sm:gap-2">
            {/* Currency Selector */}
            <CustomDropdown
              value={currency}
              onChange={setCurrency}
              options={Object.keys(CURRENCY_RATES).map(c => ({
                value: c,
                label: c,
                symbol: CURRENCY_RATES[c].symbol,
                subLabel: c === 'INR' ? 'Indian Rupee' : c === 'USD' ? 'US Dollar' : c === 'EUR' ? 'Euro' : 'British Pound'
              }))}
              size="sm"
              ariaLabel="Change display currency"
              menuAlign="right"
              menuClassName="min-w-[155px]"
              buttonClassName="bg-white/90 hover:bg-white text-[11px] font-bold shadow-2xs border-[rgba(15,33,56,0.15)]"
            />

            {/* Interactive Feature Tour Button */}
            <button
              onClick={onOpenTour}
              className="hidden lg:flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold text-[#1F8F5C] hover:text-[#0F2138] bg-[#ECFDF5] hover:bg-[#D1FAE5] border border-[#A7F3D0] transition-all cursor-pointer shadow-2xs"
              title="Interactive Feature Showcase & Tour"
              aria-label="Take interactive app tour"
            >
              <Sparkles className="w-3 h-3 text-[#1F8F5C]" />
              <span>Tour</span>
            </button>

            <button
              onClick={onOpenNotifications}
              className="relative p-1.5 rounded-full text-[#4B5970] hover:text-[#0F2138] hover:bg-black/5 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F2138]"
              title="Notifications & Smart Nudges"
              aria-label="Open notifications and smart nudge drawer"
            >
              <Bell className="w-4 h-4 text-[#0F2138]" />
              <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-[#2FBE7B] ring-2 ring-[#F5F3EC]" />
            </button>

            <button
              onClick={onOpenPrivacyModal}
              className="p-1.5 rounded-full text-[#4B5970] hover:text-[#0F2138] hover:bg-black/5 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F2138]"
              title="Privacy, DPDP Compliance & Data Export"
              aria-label="Privacy, DPDP Compliance and Data settings"
            >
              <ShieldCheck className="w-4 h-4 text-[#1F8F5C]" />
            </button>

            <button
              onClick={onOpenCreateModal}
              className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold bg-[#0F2138] hover:bg-[#16324F] text-white transition-colors cursor-pointer shadow-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F2138]"
            >
              <Plus className="w-3.5 h-3.5 text-[#2FBE7B]" />
              <span className="hidden sm:inline">Create a vault</span>
              <span className="sm:hidden">New</span>
            </button>

            {/* User Account / Profile Dropdown & Auth Controls */}
            <UserDropdown
              onOpenAuth={onOpenAuth}
              onOpenPrivacyModal={onOpenPrivacyModal}
              onShowToast={onShowToast}
            />
          </div>
        </div>
      </div>
    </header>
  );
}
