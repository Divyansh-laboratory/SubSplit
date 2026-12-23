import React, { useState } from 'react';
import { 
  Search, 
  Download, 
  CheckCircle2, 
  AlertCircle, 
  Clock, 
  Eye, 
  X,
  FileSpreadsheet
} from 'lucide-react';
import ModalPortal from './ui/ModalPortal';

export default function DigitalLedger({ ledger }) {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [activeReceipt, setActiveReceipt] = useState(null);

  const filtered = ledger.filter(item => {
    const matchQuery = item.member.toLowerCase().includes(searchTerm.toLowerCase()) ||
                       item.vaultName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                       item.id.toLowerCase().includes(searchTerm.toLowerCase());
    const matchStatus = statusFilter === 'All' || item.status.toLowerCase() === statusFilter.toLowerCase();
    return matchQuery && matchStatus;
  });

  const exportCSV = () => {
    const headers = ['Transaction ID', 'Date', 'Vault', 'Member', 'Amount', 'Method', 'Status', 'Audit Hash'];
    const rows = filtered.map(t => [
      t.id, t.date, t.vaultName, t.member, `${t.currency}${t.amount}`, t.method, t.status, t.hash
    ]);
    const csv = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
    const link = document.createElement('a');
    link.href = encodeURI(csv);
    link.download = `SubSplit_Ledger_${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="border-b border-slate-800 pb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-white tracking-tight">Transparent Digital Ledger</h1>
          <p className="text-xs text-slate-400 mt-0.5">
            Immutable transaction records and cryptographic hash verification (Slides 2, 4, 7, 13).
          </p>
        </div>

        <button
          onClick={exportCSV}
          className="px-3 py-1.5 rounded-md bg-slate-800 hover:bg-slate-700 text-xs font-medium text-slate-200 border border-slate-700 transition flex items-center gap-1.5 self-start sm:self-auto"
        >
          <Download className="w-3.5 h-3.5 text-slate-400" />
          <span>Export CSV</span>
        </button>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">
        <div className="relative w-full sm:w-72">
          <Search className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-2.5" />
          <input
            type="text"
            placeholder="Search member, vault, or TXN..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-[#0e172a] border border-slate-800 rounded-md pl-9 pr-3 py-1.5 text-xs text-white focus:outline-none focus:border-blue-500"
          />
        </div>

        <div className="flex items-center gap-1.5 self-start sm:self-auto">
          {['All', 'Verified', 'Pending', 'Defaulted'].map(s => (
            <button
              key={s}
              onClick={() => setStatusFilter(s)}
              className={`px-3 py-1 rounded-md transition ${
                statusFilter === s
                  ? 'bg-slate-800 text-white font-semibold border border-slate-700'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      {/* Ledger Table */}
      <div className="bg-[#0e172a] rounded-lg border border-slate-800 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-800 text-slate-500 font-semibold uppercase text-[10px]">
                <th className="py-2.5 px-4">TXN ID</th>
                <th className="py-2.5 px-4">Timestamp</th>
                <th className="py-2.5 px-4">Subscription Vault</th>
                <th className="py-2.5 px-4">Member</th>
                <th className="py-2.5 px-4">Method</th>
                <th className="py-2.5 px-4 text-right">Amount</th>
                <th className="py-2.5 px-4 text-center">Escrow Status</th>
                <th className="py-2.5 px-4 text-center">Receipt</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 font-mono">
              {filtered.map(item => (
                <tr key={item.id} className="hover:bg-slate-900/40">
                  <td className="py-2.5 px-4 text-cyan-400 font-semibold">{item.id}</td>
                  <td className="py-2.5 px-4 text-slate-400">{item.date}</td>
                  <td className="py-2.5 px-4 font-sans font-medium text-slate-200">{item.vaultName}</td>
                  <td className="py-2.5 px-4 font-sans text-slate-300">{item.member}</td>
                  <td className="py-2.5 px-4 font-sans text-slate-400">{item.method}</td>
                  <td className="py-2.5 px-4 text-right font-bold text-white">
                    {item.currency}{item.amount}
                  </td>
                  <td className="py-2.5 px-4 text-center">
                    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-semibold ${
                      item.status === 'Verified'
                        ? 'bg-emerald-950 text-emerald-300 border border-emerald-800/80'
                        : item.status === 'Defaulted'
                          ? 'bg-rose-950 text-rose-300 border border-rose-800/80'
                          : 'bg-amber-950 text-amber-300 border border-amber-800/80'
                    }`}>
                      {item.status}
                    </span>
                  </td>
                  <td className="py-2.5 px-4 text-center">
                    <button
                      onClick={() => setActiveReceipt(item)}
                      className="p-1 rounded text-slate-400 hover:text-white hover:bg-slate-800 transition"
                      title="Inspect Receipt"
                    >
                      <Eye className="w-3.5 h-3.5" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Clean Receipt Modal */}
      {activeReceipt && (
        <ModalPortal>
          <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4 subsplit-modal-backdrop animate-fadeIn">
          <div className="bg-[#0e172a] rounded-lg border border-slate-700 max-w-sm w-full p-5 space-y-4 shadow-xl text-xs">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div>
                <h3 className="font-semibold text-white text-sm">Escrow Transaction Receipt</h3>
                <span className="font-mono text-[10px] text-slate-500">{activeReceipt.id}</span>
              </div>
              <button onClick={() => setActiveReceipt(null)} className="text-slate-400 hover:text-white">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-2 py-1">
              <div className="flex justify-between py-1 border-b border-slate-800/60">
                <span className="text-slate-400">Vault Plan:</span>
                <span className="text-white font-medium">{activeReceipt.vaultName}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-800/60">
                <span className="text-slate-400">Payer Name:</span>
                <span className="text-white font-medium">{activeReceipt.member}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-800/60">
                <span className="text-slate-400">Date & Time:</span>
                <span className="text-slate-300 font-mono">{activeReceipt.date}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-800/60">
                <span className="text-slate-400">Payment Gateway:</span>
                <span className="text-slate-300">{activeReceipt.method}</span>
              </div>
              <div className="flex justify-between py-2 items-baseline">
                <span className="text-slate-400 font-semibold">Total Settled:</span>
                <span className="text-lg font-bold text-emerald-400 font-mono">
                  {activeReceipt.currency}{activeReceipt.amount}
                </span>
              </div>
            </div>

            <div className="p-2.5 rounded bg-slate-900 border border-slate-800 text-[10px] font-mono text-slate-400 break-all">
              <span className="text-slate-500 block mb-0.5">Audit Hash:</span>
              {activeReceipt.hash}
            </div>

            <div className="flex justify-end pt-2 border-t border-slate-800">
              <button
                onClick={() => setActiveReceipt(null)}
                className="px-3 py-1.5 rounded-md bg-slate-800 hover:bg-slate-700 text-xs font-medium text-slate-200 transition"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      </ModalPortal>
      )}
    </div>
  );
}
