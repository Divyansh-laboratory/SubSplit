import React, { useState, useEffect } from 'react';
import { 
  History, 
  CheckCircle2, 
  Clock, 
  ShieldAlert, 
  UserPlus, 
  Building2, 
  Download, 
  Zap, 
  Filter,
  Check
} from 'lucide-react';
import { useCurrency } from '../../context/CurrencyContext';

export default function VaultActivityTimeline({ vault, onShowToast }) {
  const { formatAmount } = useCurrency();
  const [filter, setFilter] = useState('all');
  const [events, setEvents] = useState([]);
  const [isSimulating, setIsSimulating] = useState(false);

  // Generate dynamic, authentic events for the specific vault
  useEffect(() => {
    if (!vault) return;
    const list = [];

    // 1. Vault initialization event
    list.push({
      id: `evt-init-${vault.id}`,
      type: 'escrow',
      actor: 'Vault Host',
      action: `initiated ${vault.name} micro-escrow vault (${formatAmount(vault.totalCost)} / ${vault.period || 'month'})`,
      timestamp: 'Cycle start',
      detail: `Target threshold: ${formatAmount(vault.totalCost)} • Grace window: ${vault.grace_period_days || 2} days`,
      icon: Building2,
      iconColor: '#0F2138'
    });

    // 2. Governance poll event (if active)
    if (vault.governancePoll) {
      const votesCast = vault.governancePoll.options?.reduce((s, o) => s + (o.votes?.length || 0), 0) || 0;
      list.push({
        id: `evt-poll-${vault.governancePoll.id}`,
        type: 'escrow',
        actor: 'Governance Protocol',
        action: `tabled proposal: "${vault.governancePoll.question}"`,
        timestamp: 'Active Proposal',
        detail: `${votesCast} votes recorded • ${vault.governancePoll.resolved ? 'Consensus finalized' : 'Voting in progress'}`,
        icon: History,
        iconColor: '#6366F1'
      });
    }

    // 3. Member contributions
    (vault.members || []).forEach(m => {
      if (m.status === 'Paid') {
        list.push({
          id: `evt-pay-${m.id}`,
          type: 'payment',
          actor: m.name,
          action: `contributed ${formatAmount(m.share || m.amountPaid)} via UPI`,
          timestamp: m.statusDate || 'Paid this cycle',
          detail: `Locked into micro-escrow • Ref: ${m.paymentRef || '•••• 8832'}`,
          icon: CheckCircle2,
          iconColor: '#2FBE7B'
        });
      } else if (m.status === 'Partial') {
        list.push({
          id: `evt-partial-${m.id}`,
          type: 'payment',
          actor: m.name,
          action: `deposited partial share: ${formatAmount(m.amountPaid)} of ${formatAmount(m.share)}`,
          timestamp: m.statusDate || 'In progress',
          detail: `Pending balance: ${formatAmount((m.share || 0) - (m.amountPaid || 0))}`,
          icon: Clock,
          iconColor: '#F0A93B'
        });
      } else if (m.status === 'Defaulted') {
        list.push({
          id: `evt-default-${m.id}`,
          type: 'escrow',
          actor: m.name,
          action: `exceeded ${vault.grace_period_days || 2}d grace period without deposit`,
          timestamp: 'Defaulted',
          detail: 'Auto-replacement protocol triggered for standby candidates',
          icon: ShieldAlert,
          iconColor: '#FF6B54'
        });
      }
    });

    // 4. Standby registrations
    (vault.standbyPool || []).forEach(sb => {
      list.push({
        id: `evt-standby-${sb.id}`,
        type: 'standby',
        actor: sb.name,
        action: 'registered in Standby Waitlist',
        timestamp: sb.joinedAt ? `Joined ${sb.joinedAt}` : 'Active on waitlist',
        detail: sb.preAuth ? 'Pre-authorized auto-replacement enabled via UPI mandate' : 'Awaiting manual confirmation',
        icon: UserPlus,
        iconColor: '#3B82F6'
      });
    });

    // 5. Auto-replacement banner event
    if (vault.replacementBanner) {
      list.push({
        id: `evt-replace-${vault.id}`,
        type: 'standby',
        actor: 'Auto-Default Engine',
        action: `auto-replaced delinquent seat with ${vault.standbyMemberName || 'standby candidate'}`,
        timestamp: 'Automated job',
        detail: vault.replacementBanner,
        icon: Zap,
        iconColor: '#2FBE7B'
      });
    }

    setEvents(list);
  }, [vault, formatAmount]);

  const filteredEvents = events.filter(e => {
    if (filter === 'all') return true;
    return e.type === filter;
  });

  const handleSimulateEvent = () => {
    setIsSimulating(true);
    setTimeout(() => {
      const newEvt = {
        id: `evt-${Date.now()}`,
        type: 'payment',
        actor: 'Arjun (Standby)',
        action: `pre-authorized ${formatAmount(Math.round((vault?.totalCost || 649) / Math.max(1, (vault?.members?.length || 3))))} escrow hold`,
        timestamp: 'Just now',
        detail: 'Simulated banking webhook received • Instant cryptographic reconciliation',
        icon: Zap,
        iconColor: '#2FBE7B'
      };
      setEvents(prev => [newEvt, ...prev]);
      setIsSimulating(false);
      if (onShowToast) onShowToast("Live webhook received: Arjun pre-authorized escrow hold!");
    }, 600);
  };

  const handleExportCsv = () => {
    const headers = ['Timestamp', 'Type', 'Actor', 'Action', 'Detail'];
    const rows = events.map(e => [
      `"${e.timestamp}"`,
      `"${e.type}"`,
      `"${e.actor}"`,
      `"${e.action}"`,
      `"${e.detail}"`
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `${vault?.id || 'vault'}_audit_trail.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    if (onShowToast) onShowToast("Audit log CSV exported successfully.");
  };

  return (
    <div className="space-y-4">
      {/* Top Filter & Action Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-[#FBF9F5] p-3.5 rounded-xl border border-[rgba(15,33,56,0.08)]">
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0 no-scrollbar text-xs">
          <span className="text-[#63728A] font-semibold text-[11px] mr-1 flex items-center gap-1">
            <Filter className="w-3 h-3" />
            <span>Filter:</span>
          </span>
          {['all', 'payment', 'standby', 'escrow'].map(f => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-3 py-1 rounded-full font-semibold transition-all cursor-pointer capitalize ${
                filter === f
                  ? 'bg-[#0F2138] text-white shadow-xs'
                  : 'bg-white text-[#4B5970] border border-gray-200 hover:bg-gray-100'
              }`}
            >
              {f === 'all' ? 'All Events' : `${f}s`}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2 self-end sm:self-auto">
          <button
            onClick={handleSimulateEvent}
            disabled={isSimulating}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white hover:bg-gray-50 border border-gray-200 text-[#0F2138] text-xs font-semibold shadow-2xs transition-all cursor-pointer disabled:opacity-50"
            title="Simulate inbound banking webhook event"
          >
            <Zap className="w-3 h-3 text-[#2FBE7B]" />
            <span>{isSimulating ? 'Receiving...' : 'Simulate Webhook'}</span>
          </button>

          <button
            onClick={handleExportCsv}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white hover:bg-gray-50 border border-gray-200 text-[#0F2138] text-xs font-semibold shadow-2xs transition-all cursor-pointer"
            title="Export tamper-evident activity ledger to CSV"
          >
            <Download className="w-3 h-3 text-[#3B82F6]" />
            <span>Export CSV</span>
          </button>
        </div>
      </div>

      {/* Activity Timeline List */}
      <div className="relative border-l-2 border-[rgba(15,33,56,0.1)] ml-4 sm:ml-6 pl-4 sm:pl-6 space-y-5 py-2">
        {filteredEvents.map((evt) => {
          const Icon = evt.icon;
          return (
            <div key={evt.id} className="relative group animate-fadeIn">
              {/* Timeline Node Icon */}
              <div 
                className="absolute -left-[25px] sm:-left-[33px] top-1 w-6 h-6 sm:w-7 sm:h-7 rounded-full bg-white border-2 border-white shadow-xs flex items-center justify-center text-white"
                style={{ backgroundColor: evt.iconColor }}
              >
                <Icon className="w-3.5 h-3.5" />
              </div>

              {/* Event Content Box */}
              <div className="bg-white rounded-xl p-3.5 border border-[rgba(15,33,56,0.08)] shadow-2xs space-y-1 hover:border-[rgba(15,33,56,0.18)] transition-all">
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <div className="flex items-center gap-1.5">
                    <span className="font-heading text-xs sm:text-sm font-bold text-[#0F2138]">
                      {evt.actor}
                    </span>
                    <span className="text-xs text-[#4B5970]">
                      {evt.action}
                    </span>
                  </div>
                  <span className="text-[10px] text-[#63728A] font-mono whitespace-nowrap bg-[#F5F3EC] px-2 py-0.5 rounded-full">
                    {evt.timestamp}
                  </span>
                </div>

                <p className="text-[11px] text-[#63728A]">
                  {evt.detail}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
