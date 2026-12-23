import React from 'react';
import { 
  Layers, 
  Receipt, 
  Sliders, 
  History, 
  Plus, 
  Bell, 
  ShieldCheck 
} from 'lucide-react';
import VaultLogo from './VaultLogo';

export default function Navbar({ 
  activeTab, 
  setActiveTab, 
  onOpenCreateModal, 
  onOpenNotifications,
  unreadCount = 2 
}) {
  const tabs = [
    { id: 'dashboard', label: 'Dashboard', icon: Layers },
    { id: 'ledger', label: 'Vaults & Ledger', icon: Receipt },
    { id: 'usage', label: 'Usage Split', icon: Sliders },
    { id: 'activity', label: 'Escrow Activity', icon: History }
  ];

  return (
    <header className="sticky top-0 z-40 w-full border-b border-[#E4E4DC] bg-[#F7F7F2]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex items-center justify-between h-16 gap-3">
          {/* Brand Logo */}
          <div 
            className="cursor-pointer flex items-center gap-3 select-none" 
            onClick={() => setActiveTab('dashboard')}
          >
            <VaultLogo className="h-7 w-7" textClassName="text-base font-extrabold text-[#0D1E36]" />
            <span className="hidden sm:inline-block text-[10px] font-bold text-gray-500 uppercase tracking-widest bg-gray-200/60 px-2 py-0.5 rounded">
              Fintech Escrow
            </span>
          </div>

          {/* Segmented Pill Navigation */}
          <nav className="hidden md:flex items-center p-1 bg-[#E8E8E0] rounded-full text-xs font-semibold">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-full transition-all cursor-pointer ${
                    isActive
                      ? 'bg-[#0D1E36] text-white shadow-xs font-bold'
                      : 'text-gray-600 hover:text-[#0D1E36]'
                  }`}
                >
                  <Icon className={`w-3.5 h-3.5 ${isActive ? 'text-[#10B981]' : 'text-gray-400'}`} />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </nav>

          {/* Right Action Icons & User Profile */}
          <div className="flex items-center gap-2.5 sm:gap-3">
            {/* Escrow Pool Balance Badge */}
            <div className="hidden lg:flex items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-50 border border-emerald-200 text-xs font-semibold text-emerald-800">
              <span className="w-2 h-2 rounded-full bg-[#10B981] animate-pulse" />
              <span className="text-gray-500 font-normal">Escrow Secured:</span>
              <span className="font-mono font-bold text-emerald-700">₹3,120</span>
            </div>

            {/* Notification Bell */}
            <button
              onClick={onOpenNotifications}
              className="p-2 rounded-full text-gray-600 hover:text-[#0D1E36] hover:bg-gray-200/50 transition relative cursor-pointer"
              title="Notifications & Standby Alerts"
            >
              <Bell className="w-4 h-4" />
              {unreadCount > 0 && (
                <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-[#10B981] ring-2 ring-white" />
              )}
            </button>

            {/* Create Vault Button */}
            <button
              onClick={onOpenCreateModal}
              className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold bg-[#0D1E36] hover:bg-[#132A4B] text-white transition shadow-xs cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5 text-[#10B981]" />
              <span className="hidden sm:inline">New Vault</span>
              <span className="sm:hidden">New</span>
            </button>

            {/* User Profile Avatar A matching the reference design */}
            <div 
              onClick={() => setActiveTab('dashboard')}
              className="w-8 h-8 rounded-full bg-[#F87171] text-white flex items-center justify-center font-bold text-xs select-none shadow-2xs cursor-pointer ring-2 ring-white"
              title="Aanya (Vault Organizer)"
            >
              A
            </div>
          </div>
        </div>

        {/* Mobile Navigation Row */}
        <nav className="flex md:hidden items-center gap-1 overflow-x-auto py-2 border-t border-[#E4E4DC] text-xs no-scrollbar">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-1 px-3 py-1.5 rounded-full whitespace-nowrap font-medium transition cursor-pointer ${
                  isActive
                    ? 'bg-[#0D1E36] text-white font-bold'
                    : 'text-gray-600 hover:text-[#0D1E36]'
                }`}
              >
                <Icon className={`w-3.5 h-3.5 ${isActive ? 'text-[#10B981]' : 'text-gray-400'}`} />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
