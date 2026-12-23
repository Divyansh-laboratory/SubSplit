import React from 'react';
import { Layers, Receipt, Sliders, Calendar, Wallet } from 'lucide-react';

export default function MobileBottomNav({ activeTab, setActiveTab }) {
  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: Layers },
    { id: 'tracker', label: 'Tracker', icon: Wallet },
    { id: 'ledger', label: 'Ledger', icon: Receipt },
    { id: 'usage', label: 'Usage', icon: Sliders },
    { id: 'calendar', label: 'Calendar', icon: Calendar }
  ];

  return (
    <nav 
      aria-label="Mobile Bottom Navigation"
      className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-[#F5F3EC] border-t border-[rgba(15,33,56,0.10)] px-4 py-2 flex items-center justify-around shadow-lg"
    >
      {navItems.map((item) => {
        const Icon = item.icon;
        const isActive = activeTab === item.id;

        return (
          <button
            key={item.id}
            onClick={() => setActiveTab(item.id)}
            className={`flex flex-col items-center justify-center p-2 rounded-full transition-all cursor-pointer ${
              isActive
                ? 'bg-[#0F2138] text-white shadow-xs px-5 py-1.5'
                : 'text-[#63728A] hover:text-[#0F2138]'
            }`}
            title={item.label}
            aria-label={item.label}
            aria-current={isActive ? 'page' : undefined}
          >
            <Icon className="w-4 h-4" />
          </button>
        );
      })}
    </nav>
  );
}
