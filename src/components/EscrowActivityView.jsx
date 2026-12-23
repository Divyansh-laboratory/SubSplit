import React from 'react';
import { 
  ShieldCheck, 
  ArrowUpRight, 
  ArrowDownLeft, 
  RefreshCw, 
  CheckCircle2, 
  AlertCircle,
  Clock,
  ExternalLink
} from 'lucide-react';
import { recentActivity } from '../data/mockData';

export default function EscrowActivityView() {
  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-[#E4E4DC] gap-3">
        <div>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-[#0D1E36] tracking-tight">
            Escrow Activity & Audit Log
          </h1>
          <p className="text-sm sm:text-base text-gray-600 font-medium mt-1">
            Immutable log of recurring micro-escrow deposits, standby replacements, and auto-debits.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1.5 bg-emerald-50 text-emerald-800 text-xs font-semibold px-3 py-1.5 rounded-full border border-emerald-200">
            <span className="w-2 h-2 rounded-full bg-[#10B981] animate-pulse" />
            Escrow Engine Healthy
          </span>
        </div>
      </div>

      {/* Overview Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white rounded-2xl p-5 border border-gray-200/80 shadow-[0_2px_4px_rgba(0,0,0,0.02)]">
          <span className="text-xs text-gray-500 font-medium">Total Escrow Processed</span>
          <div className="text-2xl font-extrabold text-[#0D1E36] mt-1">₹18,450</div>
          <span className="text-[11px] text-emerald-600 font-medium mt-1 block">Past 6 billing cycles</span>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-gray-200/80 shadow-[0_2px_4px_rgba(0,0,0,0.02)]">
          <span className="text-xs text-gray-500 font-medium">Standby Interventions</span>
          <div className="text-2xl font-extrabold text-[#10B981] mt-1">3 Auto-Swaps</div>
          <span className="text-[11px] text-gray-400 font-medium mt-1 block">100% host zero-loss record</span>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-gray-200/80 shadow-[0_2px_4px_rgba(0,0,0,0.02)]">
          <span className="text-xs text-gray-500 font-medium">Current Lockup</span>
          <div className="text-2xl font-extrabold text-[#0D1E36] mt-1">₹3,120</div>
          <span className="text-[11px] text-gray-400 font-medium mt-1 block">Disbursing in 4 days</span>
        </div>
      </div>

      {/* Activity Feed */}
      <div className="bg-white rounded-2xl p-6 sm:p-8 border border-gray-200/80 shadow-[0_2px_4px_rgba(0,0,0,0.02)] space-y-4">
        <h3 className="text-lg font-bold text-[#0D1E36] pb-3 border-b border-gray-100">
          Recent Events
        </h3>

        <div className="space-y-4">
          {recentActivity.map((activity) => (
            <div 
              key={activity.id}
              className="flex items-start justify-between p-4 rounded-xl bg-[#FBFBFA] border border-gray-200/70 hover:border-gray-300 transition-all gap-4"
            >
              <div className="flex items-start gap-3.5">
                <div className="w-8 h-8 rounded-full bg-emerald-50 border border-emerald-200 text-[#10B981] flex items-center justify-center flex-shrink-0 mt-0.5">
                  <ShieldCheck className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-[#0D1E36]">
                    {activity.title}
                  </h4>
                  <p className="text-xs text-gray-600 mt-1 leading-relaxed">
                    {activity.desc}
                  </p>
                  <span className="text-[11px] text-gray-400 font-medium mt-1.5 block">
                    {activity.timestamp}
                  </span>
                </div>
              </div>

              <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 whitespace-nowrap">
                {activity.badge}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
