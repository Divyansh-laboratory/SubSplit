import React, { useState } from 'react';
import { 
  GitFork, 
  ArrowRight, 
  Clock, 
  AlertCircle, 
  UserPlus, 
  UserMinus, 
  Play, 
  RotateCcw,
  CheckCircle2,
  Terminal
} from 'lucide-react';
import confetti from 'canvas-confetti';

export default function StateMachineSimulator({ vaults, setVaults }) {
  const [selectedVaultId] = useState('vault-1');
  const [currentStep, setCurrentStep] = useState(1);
  const [isRunning, setIsRunning] = useState(false);
  const [logs, setLogs] = useState([
    { time: '14:00:00', event: 'DAEMON_INIT', detail: 'State machine cron worker listening on renewal scheduler queue.' },
    { time: '14:01:22', event: 'VAULT_POLL', detail: 'Vault #vault-1 (Netflix 4K): 3/4 members verified in escrow.' }
  ]);

  const activeVault = vaults.find(v => v.id === selectedVaultId) || vaults[0];

  const appendLog = (event, detail) => {
    const timeStr = new Date().toTimeString().split(' ')[0];
    setLogs(prev => [{ time: timeStr, event, detail }, ...prev]);
  };

  const handleSimulateDefault = () => {
    if (!activeVault.standbyPool || activeVault.standbyPool.length === 0) {
      alert('Standby pool is empty for this vault.');
      return;
    }

    setIsRunning(true);
    appendLog('CRON_TICK', 'Renewal cut-off deadline reached (T = 00:00:00). Initiating payment audit.');

    // Step 2: Grace Period scan
    setTimeout(() => {
      setCurrentStep(2);
      appendLog('AUDIT_SCAN', 'Detected unpaid slot: Aryan Jain (Overdue, ₹185). Entering 12-hour grace period.');
    }, 700);

    // Step 3: Defaulted
    setTimeout(() => {
      setCurrentStep(3);
      appendLog('TRANSITION_DEFAULT', 'Grace period elapsed with zero deposit -> Aryan Jain transitioned to [DEFAULTED].');
    }, 1500);

    // Step 4: Standby swap
    setTimeout(() => {
      setCurrentStep(4);
      const candidate = activeVault.standbyPool[0];
      appendLog('STANDBY_POLL', `Invoking Standby Pool. Candidate #${candidate.priority}: ${candidate.name} queued for hot-swap.`);

      setVaults(prev => prev.map(vault => {
        if (vault.id !== activeVault.id) return vault;
        const remaining = vault.standbyPool.slice(1);
        const updated = vault.members.map(m => {
          if (m.name.includes('Aryan') || m.status === 'Overdue' || m.status === 'Defaulted') {
            return {
              id: `m-${Date.now()}`,
              name: `${candidate.name} (Standby #1)`,
              role: 'Member',
              email: candidate.email,
              usage: 22,
              status: 'Paid',
              amountPaid: 185,
              riskScore: 3
            };
          }
          return m;
        });

        return { ...vault, members: updated, standbyPool: remaining };
      }));

      try {
        confetti({ particleCount: 70, spread: 60, origin: { y: 0.6 } });
      } catch (e) {}

      appendLog('SWAP_COMPLETE', `Standby member ${candidate.name} auto-debited and activated. Vault restored to 100% funded.`);
      setIsRunning(false);
    }, 2400);
  };

  const handleReset = () => {
    setCurrentStep(1);
    setVaults(prev => prev.map(vault => {
      if (vault.id !== 'vault-1') return vault;
      return {
        ...vault,
        members: [
          { id: 'm-1', name: 'Divyansh', role: 'Owner', email: 'divyansh@subsplit.dev', usage: 45, status: 'Paid', amountPaid: 219, riskScore: 5 },
          { id: 'm-2', name: 'Ashi Yadev', role: 'Member', email: 'ashi@subsplit.dev', usage: 38, status: 'Paid', amountPaid: 185, riskScore: 8 },
          { id: 'm-3', name: 'Ashutosh', role: 'Member', email: 'ashutosh@subsplit.dev', usage: 32, status: 'Pending', amountPaid: 0, riskScore: 24 },
          { id: 'm-4', name: 'Aryan Jain', role: 'Member', email: 'aryan@subsplit.dev', usage: 18, status: 'Overdue', amountPaid: 0, riskScore: 78 }
        ],
        standbyPool: [
          { id: 'sb-1', name: 'Rohit Sharma', email: 'rohit.s@gmail.com', priority: 1, addedDate: '2026-09-18' },
          { id: 'sb-2', name: 'Sneha Patel', email: 'sneha.p@gmail.com', priority: 2, addedDate: '2026-09-21' }
        ]
      };
    }));
    appendLog('RESET', 'Restored initial test bench state.');
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="border-b border-slate-800 pb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-white tracking-tight">
            State Machine & Auto-Default Handler
          </h1>
          <p className="text-xs text-slate-400 mt-0.5">
            Technical blueprint from Slide 8: Deterministic escrow state transitions and automated Standby Pool substitution.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleSimulateDefault}
            disabled={isRunning}
            className="px-3 py-1.5 rounded-md bg-blue-600 hover:bg-blue-500 text-white font-semibold text-xs transition flex items-center gap-1.5 disabled:opacity-50"
          >
            <Play className="w-3.5 h-3.5 fill-current" />
            <span>{isRunning ? 'Running Cron Pipeline...' : 'Trigger Deadline & Auto-Swap'}</span>
          </button>
          <button
            onClick={handleReset}
            className="p-1.5 rounded-md bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700"
            title="Reset Test State"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* State Transition Flow Diagram */}
      <div className="bg-[#0e172a] rounded-lg border border-slate-800 p-4 space-y-3">
        <div className="flex items-center justify-between border-b border-slate-800 pb-2">
          <span className="text-xs font-semibold text-slate-300 uppercase tracking-wider">
            Deterministic State Transition Flow
          </span>
          <span className="text-xs font-mono text-slate-400">Step {currentStep} of 4</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-3 text-xs">
          {/* Step 1 */}
          <div className={`p-3 rounded-md border transition ${
            currentStep === 1
              ? 'bg-blue-950/40 border-blue-600 text-white'
              : 'bg-slate-900 border-slate-800 text-slate-400'
          }`}>
            <div className="flex items-center justify-between font-mono text-[10px] text-slate-500 mb-1">
              <span>STATE 1</span>
              <Clock className="w-3.5 h-3.5" />
            </div>
            <div className="font-semibold text-slate-200">UPCOMING / PENDING</div>
            <p className="text-[11px] text-slate-400 mt-1">Cost share calculated. Awaiting member deposit.</p>
          </div>

          {/* Step 2 */}
          <div className={`p-3 rounded-md border transition ${
            currentStep === 2
              ? 'bg-amber-950/40 border-amber-600 text-white'
              : 'bg-slate-900 border-slate-800 text-slate-400'
          }`}>
            <div className="flex items-center justify-between font-mono text-[10px] text-slate-500 mb-1">
              <span>STATE 2</span>
              <AlertCircle className="w-3.5 h-3.5" />
            </div>
            <div className="font-semibold text-slate-200">OVERDUE (GRACE)</div>
            <p className="text-[11px] text-slate-400 mt-1">Deadline passed without payment. 12h grace window.</p>
          </div>

          {/* Step 3 */}
          <div className={`p-3 rounded-md border transition ${
            currentStep === 3
              ? 'bg-rose-950/40 border-rose-600 text-white'
              : 'bg-slate-900 border-slate-800 text-slate-400'
          }`}>
            <div className="flex items-center justify-between font-mono text-[10px] text-slate-500 mb-1">
              <span>STATE 3</span>
              <UserMinus className="w-3.5 h-3.5" />
            </div>
            <div className="font-semibold text-slate-200">DEFAULTED</div>
            <p className="text-[11px] text-slate-400 mt-1">Grace expired. Slot revoked to prevent shortfall.</p>
          </div>

          {/* Step 4 */}
          <div className={`p-3 rounded-md border transition ${
            currentStep === 4
              ? 'bg-emerald-950/40 border-emerald-600 text-white'
              : 'bg-slate-900 border-slate-800 text-slate-400'
          }`}>
            <div className="flex items-center justify-between font-mono text-[10px] text-slate-500 mb-1">
              <span>STATE 4</span>
              <UserPlus className="w-3.5 h-3.5" />
            </div>
            <div className="font-semibold text-slate-200">STANDBY HOT-SWAP</div>
            <p className="text-[11px] text-slate-400 mt-1">Waitlist #1 candidate auto-promoted into vault.</p>
          </div>
        </div>
      </div>

      {/* Vault Status & Standby Pool */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Members Status Table */}
        <div className="lg:col-span-7 bg-[#0e172a] rounded-lg border border-slate-800 p-4 space-y-3">
          <div className="flex items-center justify-between border-b border-slate-800 pb-2">
            <span className="text-xs font-semibold text-slate-300 uppercase tracking-wider">
              Target Vault Slots: {activeVault.name}
            </span>
            <span className="text-xs font-mono text-slate-400">Total: ₹{activeVault.totalCost}</span>
          </div>

          <div className="space-y-1.5">
            {activeVault.members.map(member => (
              <div
                key={member.id}
                className="p-2.5 rounded-md bg-slate-900 border border-slate-800/80 flex items-center justify-between text-xs"
              >
                <div>
                  <div className="font-medium text-slate-200 flex items-center gap-1.5">
                    {member.name}
                    {member.role === 'Owner' && (
                      <span className="text-[10px] text-slate-500 font-mono">(Owner)</span>
                    )}
                  </div>
                  <span className="text-[11px] text-slate-500">
                    Usage: {member.usage} {activeVault.unit} • Risk Score: {member.riskScore}%
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <span className={`text-[10px] font-semibold px-2 py-0.5 rounded ${
                    member.status === 'Paid'
                      ? 'bg-emerald-950 text-emerald-300 border border-emerald-800/80'
                      : member.status === 'Overdue'
                        ? 'bg-rose-950 text-rose-300 border border-rose-800/80'
                        : 'bg-amber-950 text-amber-300 border border-amber-800/80'
                  }`}>
                    {member.status}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Standby Pool & Terminal Logs */}
        <div className="lg:col-span-5 space-y-4">
          {/* Standby Pool */}
          <div className="bg-[#0e172a] rounded-lg border border-slate-800 p-4 space-y-2.5">
            <div className="flex items-center justify-between border-b border-slate-800 pb-2">
              <span className="text-xs font-semibold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
                <UserPlus className="w-3.5 h-3.5 text-cyan-400" />
                Standby Pool (Waitlist)
              </span>
              <span className="text-xs font-mono text-slate-400">
                {activeVault.standbyPool ? activeVault.standbyPool.length : 0} Candidates
              </span>
            </div>

            {(!activeVault.standbyPool || activeVault.standbyPool.length === 0) ? (
              <div className="text-xs text-slate-500 text-center py-4">
                Pool queue empty. Top candidate was already substituted into slot.
              </div>
            ) : (
              <div className="space-y-1.5">
                {activeVault.standbyPool.map((c, idx) => (
                  <div key={c.id} className="p-2 rounded bg-slate-900 border border-slate-800 flex items-center justify-between text-xs">
                    <div>
                      <span className="font-mono text-slate-500 mr-1.5">#{idx + 1}</span>
                      <span className="text-slate-200 font-medium">{c.name}</span>
                      <div className="text-[11px] text-slate-500">{c.email}</div>
                    </div>
                    <span className="text-[10px] text-emerald-400 font-mono">Auto-Debit Ready</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Execution Log */}
          <div className="bg-[#0e172a] rounded-lg border border-slate-800 p-3 space-y-2">
            <div className="flex items-center justify-between border-b border-slate-800 pb-1.5">
              <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider flex items-center gap-1.5 font-mono">
                <Terminal className="w-3.5 h-3.5 text-slate-400" />
                Daemon Execution Stream
              </span>
            </div>

            <div className="font-mono text-[11px] space-y-1.5 max-h-36 overflow-y-auto">
              {logs.map((log, i) => (
                <div key={i} className="text-slate-400">
                  <span className="text-slate-600">[{log.time}]</span>{' '}
                  <span className="text-cyan-400 font-semibold">{log.event}:</span>{' '}
                  <span className="text-slate-300">{log.detail}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
