import React, { useState, useEffect } from 'react';
import { 
  Server, 
  Clock, 
  Mail, 
  Play, 
  Terminal, 
  Activity, 
  RotateCw
} from 'lucide-react';

export default function WorkerDashboard() {
  const [ticker, setTicker] = useState(15);
  const [workerLogs, setWorkerLogs] = useState([
    { time: '20:25:01', worker: 'celery@worker-01', task: 'tasks.check_due_dates', status: 'SUCCESS', latency: '38ms' },
    { time: '20:24:45', worker: 'celery@worker-02', task: 'tasks.dispatch_email_nudge', status: 'DISPATCHED', latency: '115ms' },
    { time: '20:23:10', worker: 'celery@worker-01', task: 'tasks.sync_pro_rata_telemetry', status: 'SUCCESS', latency: '54ms' },
    { time: '20:20:00', worker: 'cron@scheduler-01', task: 'crons.auto_default_sweep', status: 'AUDITED', latency: '19ms' }
  ]);

  useEffect(() => {
    const timer = setInterval(() => {
      setTicker(prev => {
        if (prev <= 1) {
          const timeStr = new Date().toTimeString().split(' ')[0];
          setWorkerLogs(logs => [
            {
              time: timeStr,
              worker: 'celery@worker-01',
              task: 'tasks.check_due_dates',
              status: 'HEARTBEAT_OK',
              latency: `${Math.floor(Math.random() * 40 + 20)}ms`
            },
            ...logs.slice(0, 12)
          ]);
          return 15;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const handleManualTrigger = (taskName) => {
    const timeStr = new Date().toTimeString().split(' ')[0];
    setWorkerLogs(logs => [
      {
        time: timeStr,
        worker: 'manual@admin-cli',
        task: taskName,
        status: 'EXECUTED_MANUAL',
        latency: '31ms'
      },
      ...logs
    ]);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="border-b border-slate-800 pb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-white tracking-tight">
            Background Workers & Cron Orchestration
          </h1>
          <p className="text-xs text-slate-400 mt-0.5">
            Technical implementation from Slide 11: Celery asynchronous queues, periodic crons, and email notifications.
          </p>
        </div>

        <div className="text-xs font-mono text-slate-400">
          Heartbeat interval: <strong className="text-emerald-400">{ticker}s</strong>
        </div>
      </div>

      {/* Worker Nodes */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        <div className="p-3.5 rounded-lg bg-[#0e172a] border border-slate-800 space-y-2 text-xs">
          <div className="flex items-center justify-between">
            <span className="font-semibold text-white font-mono">celery@worker-01</span>
            <span className="text-[10px] font-semibold text-emerald-400">Active</span>
          </div>
          <p className="text-slate-400 text-[11px]">
            Executes Pro-Rata dynamic calculation tasks and state machine transition triggers.
          </p>
          <div className="text-[10px] font-mono text-slate-500 pt-1 border-t border-slate-800 flex justify-between">
            <span>Concurrency: 4</span>
            <span>Uptime: 99.9%</span>
          </div>
        </div>

        <div className="p-3.5 rounded-lg bg-[#0e172a] border border-slate-800 space-y-2 text-xs">
          <div className="flex items-center justify-between">
            <span className="font-semibold text-white font-mono">service@mailer-daemon</span>
            <span className="text-[10px] font-semibold text-cyan-400">Nodemailer</span>
          </div>
          <p className="text-slate-400 text-[11px]">
            Automated delivery of verified digital receipts, renewal notices, and standby pool invitations.
          </p>
          <div className="text-[10px] font-mono text-slate-500 pt-1 border-t border-slate-800 flex justify-between">
            <span>SendGrid API</span>
            <span>Delivery: 100%</span>
          </div>
        </div>

        <div className="p-3.5 rounded-lg bg-[#0e172a] border border-slate-800 space-y-2 text-xs">
          <div className="flex items-center justify-between">
            <span className="font-semibold text-white font-mono">cron@beat-scheduler</span>
            <span className="text-[10px] font-semibold text-purple-400">Celery Beat</span>
          </div>
          <p className="text-slate-400 text-[11px]">
            Midnight UTC scheduler executing the automated auto-default sweep and standby substitution.
          </p>
          <div className="text-[10px] font-mono text-slate-500 pt-1 border-t border-slate-800 flex justify-between">
            <span>Schedule: 60s heartbeats</span>
            <span>Zero drift</span>
          </div>
        </div>
      </div>

      {/* Cron Jobs Schedule Table */}
      <div className="bg-[#0e172a] rounded-lg border border-slate-800 p-4 space-y-3">
        <span className="text-xs font-semibold text-slate-300 uppercase tracking-wider block border-b border-slate-800 pb-2">
          Registered Periodic Tasks (Slide 11 Blueprint)
        </span>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs">
          <div className="p-2.5 rounded bg-slate-900 border border-slate-800 flex flex-col justify-between space-y-2">
            <div>
              <div className="flex justify-between font-mono">
                <span className="text-white font-medium">Due Date Scanner</span>
                <span className="text-cyan-400 text-[11px]">*/15 * * * *</span>
              </div>
              <p className="text-[11px] text-slate-500 mt-1">Queries upcoming vault renewals.</p>
            </div>
            <button
              onClick={() => handleManualTrigger('tasks.check_due_dates')}
              className="py-1 px-2 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 text-[11px] font-medium transition self-start"
            >
              Trigger Task
            </button>
          </div>

          <div className="p-2.5 rounded bg-slate-900 border border-slate-800 flex flex-col justify-between space-y-2">
            <div>
              <div className="flex justify-between font-mono">
                <span className="text-white font-medium">Auto-Default Sweep</span>
                <span className="text-rose-400 text-[11px]">0 0 * * *</span>
              </div>
              <p className="text-[11px] text-slate-500 mt-1">Evicts expired slots & calls standby.</p>
            </div>
            <button
              onClick={() => handleManualTrigger('tasks.auto_default_sweep')}
              className="py-1 px-2 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 text-[11px] font-medium transition self-start"
            >
              Trigger Task
            </button>
          </div>

          <div className="p-2.5 rounded bg-slate-900 border border-slate-800 flex flex-col justify-between space-y-2">
            <div>
              <div className="flex justify-between font-mono">
                <span className="text-white font-medium">Nodemailer Dispatcher</span>
                <span className="text-purple-400 text-[11px]">0 9 * * *</span>
              </div>
              <p className="text-[11px] text-slate-500 mt-1">Delivers email receipts & notifications.</p>
            </div>
            <button
              onClick={() => handleManualTrigger('tasks.dispatch_email_nudge')}
              className="py-1 px-2 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 text-[11px] font-medium transition self-start"
            >
              Trigger Task
            </button>
          </div>
        </div>
      </div>

      {/* Terminal Output */}
      <div className="bg-[#0e172a] rounded-lg border border-slate-800 p-3 space-y-2">
        <div className="flex items-center justify-between border-b border-slate-800 pb-1.5 text-xs text-slate-400">
          <span className="font-semibold uppercase tracking-wider text-[11px] flex items-center gap-1.5 font-mono">
            <Terminal className="w-3.5 h-3.5" />
            Celery Event Stream
          </span>
          <span className="font-mono text-[10px]">worker.log</span>
        </div>

        <div className="bg-slate-950 p-3 rounded font-mono text-[11px] space-y-1.5 max-h-48 overflow-y-auto">
          {workerLogs.map((log, i) => (
            <div key={i} className="text-slate-400 flex items-start gap-2">
              <span className="text-slate-600">[{log.time}]</span>
              <span className="text-cyan-400">{log.worker}</span>
              <span className="text-slate-300">{log.task}</span>
              <span className="ml-auto text-emerald-400">{log.status} ({log.latency})</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
