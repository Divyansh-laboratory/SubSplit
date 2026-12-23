import React, { useState, useMemo } from 'react';
import { 
  Calculator, 
  ShieldCheck, 
  AlertTriangle, 
  RotateCcw,
  CheckCircle2,
  Info
} from 'lucide-react';

export default function ProRataEngine({ vaults }) {
  const [selectedVaultId, setSelectedVaultId] = useState(vaults[0]?.id || 'vault-1');
  const activeVault = vaults.find(v => v.id === selectedVaultId) || vaults[0];

  const [totalCost, setTotalCost] = useState(activeVault.totalCost);
  const [unit, setUnit] = useState(activeVault.unit || 'Hours');
  const [usages, setUsages] = useState(() => {
    const init = {};
    activeVault.members.forEach(m => { init[m.id] = m.usage; });
    return init;
  });

  const [simulateZeroUsage, setSimulateZeroUsage] = useState(false);
  const [simulateMissingData, setSimulateMissingData] = useState(false);

  const handleVaultSelect = (id) => {
    setSelectedVaultId(id);
    const v = vaults.find(item => item.id === id);
    if (v) {
      setTotalCost(v.totalCost);
      setUnit(v.unit || 'Hours');
      const reset = {};
      v.members.forEach(m => { reset[m.id] = m.usage; });
      setUsages(reset);
      setSimulateZeroUsage(false);
      setSimulateMissingData(false);
    }
  };

  const handleUsageInput = (memberId, val) => {
    setUsages(prev => ({
      ...prev,
      [memberId]: Math.max(0, parseInt(val) || 0)
    }));
    setSimulateZeroUsage(false);
  };

  // Math calculation logic
  const results = useMemo(() => {
    const count = activeVault.members.length;
    const naiveSplit = count > 0 ? totalCost / count : 0;

    let effectiveUsages = { ...usages };
    if (simulateZeroUsage) {
      Object.keys(effectiveUsages).forEach(k => { effectiveUsages[k] = 0; });
    }

    const totalUsageSum = Object.values(effectiveUsages).reduce((acc, curr) => acc + (curr || 0), 0);
    const isGuardrailTriggered = totalUsageSum <= 0 || simulateMissingData;

    const breakdown = activeVault.members.map(member => {
      const u = simulateZeroUsage ? 0 : (usages[member.id] || 0);
      let calculatedShare = 0;
      let sharePercent = 0;

      if (isGuardrailTriggered) {
        // Fallback to Equal Split (Slide 10)
        calculatedShare = naiveSplit;
        sharePercent = count > 0 ? (100 / count) : 0;
      } else {
        // Pro-Rata formula (Slide 9)
        sharePercent = (u / totalUsageSum) * 100;
        calculatedShare = (u / totalUsageSum) * totalCost;
      }

      const diff = calculatedShare - naiveSplit;

      return {
        ...member,
        usage: u,
        sharePercent: sharePercent.toFixed(1),
        calculatedShare: Math.round(calculatedShare * 100) / 100,
        naiveSplit: Math.round(naiveSplit * 100) / 100,
        diff: Math.round(diff * 100) / 100
      };
    });

    return {
      totalUsage: totalUsageSum,
      isGuardrailTriggered,
      breakdown,
      naiveSplit: Math.round(naiveSplit)
    };
  }, [activeVault, usages, totalCost, simulateZeroUsage, simulateMissingData]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="border-b border-slate-800 pb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-white tracking-tight">
            Usage-Based Dynamic Splitting Engine
          </h1>
          <p className="text-xs text-slate-400 mt-0.5">
            Implementation of mathematical Pro-Rata model (Slide 9) and defensive fallback guardrails (Slide 10).
          </p>
        </div>

        {/* Formula Box */}
        <div className="p-2.5 rounded-md bg-[#0e172a] border border-slate-800 text-xs font-mono">
          <span className="text-slate-400">Formula: </span>
          <span className="text-cyan-400 font-semibold">User Share = (User Usage / Total Usage) × Total Cost</span>
        </div>
      </div>

      {/* Control Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="p-3 rounded-lg bg-[#0e172a] border border-slate-800 text-xs">
          <label className="text-slate-400 font-medium block mb-1.5">Select Subscription Vault</label>
          <select
            value={selectedVaultId}
            onChange={(e) => handleVaultSelect(e.target.value)}
            className="w-full bg-slate-900 border border-slate-700 rounded p-1.5 text-white text-xs focus:outline-none focus:border-blue-500"
          >
            {vaults.map(v => (
              <option key={v.id} value={v.id}>{v.name} (₹{v.totalCost})</option>
            ))}
          </select>
        </div>

        <div className="p-3 rounded-lg bg-[#0e172a] border border-slate-800 text-xs">
          <label className="text-slate-400 font-medium block mb-1.5">Plan Subscription Cost (₹)</label>
          <input
            type="number"
            value={totalCost}
            onChange={(e) => setTotalCost(Math.max(1, parseInt(e.target.value) || 0))}
            className="w-full bg-slate-900 border border-slate-700 rounded p-1.5 text-white font-mono text-xs focus:outline-none focus:border-blue-500"
          />
        </div>

        <div className="p-3 rounded-lg bg-[#0e172a] border border-slate-800 text-xs">
          <label className="text-slate-400 font-medium block mb-1.5">Usage Metric Dimension</label>
          <input
            type="text"
            value={unit}
            onChange={(e) => setUnit(e.target.value)}
            className="w-full bg-slate-900 border border-slate-700 rounded p-1.5 text-white text-xs focus:outline-none focus:border-blue-500"
          />
        </div>
      </div>

      {/* Failsafe Guardrail Bench (Slide 10) */}
      <div className={`p-4 rounded-lg border text-xs transition ${
        results.isGuardrailTriggered
          ? 'bg-amber-950/30 border-amber-800/80 text-amber-200'
          : 'bg-[#0e172a] border-slate-800 text-slate-300'
      }`}>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start gap-2.5">
            {results.isGuardrailTriggered ? (
              <AlertTriangle className="w-5 h-5 text-amber-400 flex-shrink-0 mt-0.5" />
            ) : (
              <ShieldCheck className="w-5 h-5 text-emerald-400 flex-shrink-0 mt-0.5" />
            )}
            <div>
              <div className="font-semibold text-white flex items-center gap-2">
                <span>Failsafe Guardrail System (Slide 10)</span>
                <span className={`text-[10px] px-1.5 py-0.2 rounded font-semibold ${
                  results.isGuardrailTriggered ? 'bg-amber-900/60 text-amber-300' : 'bg-slate-800 text-slate-400'
                }`}>
                  {results.isGuardrailTriggered ? 'Active Fallback Mode' : 'Monitoring Active'}
                </span>
              </div>
              <p className="text-[11px] text-slate-400 mt-0.5">
                {results.isGuardrailTriggered
                  ? 'Total group usage is 0 or unrecorded. The system automatically engaged defensive fallback to uniform equal split, preventing division by zero without interrupting the billing cycle.'
                  : 'Total group usage is valid. Real-time Pro-Rata dynamic calculation is running normally.'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 self-start sm:self-center">
            <button
              onClick={() => {
                setSimulateZeroUsage(!simulateZeroUsage);
                setSimulateMissingData(false);
              }}
              className={`px-2.5 py-1 rounded text-xs font-medium border transition ${
                simulateZeroUsage
                  ? 'bg-amber-600 text-white border-amber-500 font-semibold'
                  : 'bg-slate-900 hover:bg-slate-800 text-slate-300 border-slate-700'
              }`}
            >
              Simulate 0 Total Usage
            </button>
            <button
              onClick={() => {
                setSimulateMissingData(!simulateMissingData);
                setSimulateZeroUsage(false);
              }}
              className={`px-2.5 py-1 rounded text-xs font-medium border transition ${
                simulateMissingData
                  ? 'bg-rose-700 text-white border-rose-600 font-semibold'
                  : 'bg-slate-900 hover:bg-slate-800 text-slate-300 border-slate-700'
              }`}
            >
              Simulate Missing Telemetry
            </button>
            {(simulateZeroUsage || simulateMissingData) && (
              <button
                onClick={() => {
                  setSimulateZeroUsage(false);
                  setSimulateMissingData(false);
                }}
                className="p-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-300"
                title="Reset Guardrail"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Main Split Interface */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Sliders Input Table */}
        <div className="lg:col-span-5 bg-[#0e172a] rounded-lg border border-slate-800 p-4 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-800 pb-2">
            <span className="text-xs font-semibold text-slate-300 uppercase tracking-wider">
              Adjust Member Usage
            </span>
            <span className="text-xs font-mono font-semibold text-cyan-400">
              Total: {results.totalUsage} {unit}
            </span>
          </div>

          <div className="space-y-4">
            {activeVault.members.map(member => {
              const currentVal = simulateZeroUsage ? 0 : (usages[member.id] || 0);

              return (
                <div key={member.id} className="space-y-1.5 text-xs">
                  <div className="flex justify-between items-center">
                    <span className="font-medium text-slate-200">{member.name}</span>
                    <div className="flex items-center gap-1.5">
                      <input
                        type="number"
                        min="0"
                        max="1000"
                        disabled={simulateZeroUsage || simulateMissingData}
                        value={currentVal}
                        onChange={(e) => handleUsageInput(member.id, e.target.value)}
                        className="w-16 bg-slate-900 border border-slate-700 rounded px-1.5 py-0.5 text-right font-mono text-xs text-white"
                      />
                      <span className="text-[11px] text-slate-500 font-mono">{unit}</span>
                    </div>
                  </div>

                  <input
                    type="range"
                    min="0"
                    max="300"
                    step="5"
                    disabled={simulateZeroUsage || simulateMissingData}
                    value={currentVal}
                    onChange={(e) => handleUsageInput(member.id, e.target.value)}
                    className="w-full accent-blue-500 cursor-pointer disabled:opacity-30"
                  />
                </div>
              );
            })}
          </div>

          <div className="p-2.5 rounded bg-slate-900 border border-slate-800/80 text-[11px] text-slate-400 flex items-start gap-2">
            <Info className="w-3.5 h-3.5 text-slate-500 flex-shrink-0 mt-0.5" />
            <span>
              Moving the slider updates total group consumption and recalculates individual shares instantly.
            </span>
          </div>
        </div>

        {/* Results Table */}
        <div className="lg:col-span-7 bg-[#0e172a] rounded-lg border border-slate-800 p-4 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between border-b border-slate-800 pb-2 mb-3">
              <span className="text-xs font-semibold text-slate-300 uppercase tracking-wider">
                Cost Allocation Table
              </span>
              <span className="text-xs font-mono text-slate-400">
                Naive Equal Split: <strong className="text-white">₹{results.naiveSplit}</strong>
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-800 text-slate-500 font-semibold uppercase text-[10px]">
                    <th className="pb-2">Member</th>
                    <th className="pb-2 text-center">Usage</th>
                    <th className="pb-2 text-center">% Share</th>
                    <th className="pb-2 text-right">Naive Fixed</th>
                    <th className="pb-2 text-right text-cyan-400">Pro-Rata Share</th>
                    <th className="pb-2 text-right">Delta</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60 font-mono">
                  {results.breakdown.map(item => (
                    <tr key={item.id} className="hover:bg-slate-900/40">
                      <td className="py-2.5 font-sans font-medium text-slate-200">
                        {item.name}
                      </td>
                      <td className="py-2.5 text-center text-slate-400">
                        {item.usage}
                      </td>
                      <td className="py-2.5 text-center text-slate-300">
                        {item.sharePercent}%
                      </td>
                      <td className="py-2.5 text-right text-slate-500">
                        ₹{item.naiveSplit}
                      </td>
                      <td className="py-2.5 text-right font-bold text-white">
                        ₹{item.calculatedShare}
                      </td>
                      <td className="py-2.5 text-right text-[11px]">
                        {results.isGuardrailTriggered ? (
                          <span className="text-slate-500">Fallback (0)</span>
                        ) : item.diff < 0 ? (
                          <span className="text-emerald-400 font-medium">
                            -₹{Math.abs(item.diff)}
                          </span>
                        ) : item.diff > 0 ? (
                          <span className="text-rose-400 font-medium">
                            +₹{item.diff}
                          </span>
                        ) : (
                          <span className="text-slate-500">0</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Proportion Bar */}
            <div className="mt-5 space-y-1.5">
              <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider block">
                Usage Proportion Breakdown
              </span>
              <div className="w-full h-3 rounded-md overflow-hidden flex bg-slate-900 border border-slate-800">
                {results.breakdown.map((item, idx) => {
                  const colors = ['#38BDF8', '#818CF8', '#A78BFA', '#F59E0B', '#F43F5E'];
                  return (
                    <div
                      key={item.id}
                      style={{ width: `${item.sharePercent}%`, backgroundColor: colors[idx % colors.length] }}
                      className="h-full transition-all duration-200"
                      title={`${item.name}: ${item.sharePercent}%`}
                    />
                  );
                })}
              </div>
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-slate-800 flex items-center justify-between text-xs text-slate-400">
            <span>Total Escrow Pool Target: <strong className="text-white font-mono">₹{totalCost}</strong></span>
            <span className="text-emerald-400 flex items-center gap-1 font-medium">
              <CheckCircle2 className="w-3.5 h-3.5" /> Balanced Accounting
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
