import React, { useState } from 'react';
import { 
  GraduationCap, 
  Database, 
  Server, 
  CheckCircle2, 
  ChevronDown, 
  ChevronUp, 
  Users
} from 'lucide-react';
import { teamMembers, vivaQuestions } from '../data/mockData';

export default function VivaGuide() {
  const [openIndex, setOpenIndex] = useState(0);

  const rubrics = [
    { id: 'R1', title: 'Project Presentation & Demonstration', note: 'Interactive 15-slide pitch deck + live functional software walkthrough.' },
    { id: 'R2', title: 'UI/UX Design', note: 'Authentic fintech dashboard aesthetics, responsive grids, and clean tabular hierarchy.' },
    { id: 'R3', title: 'AI Integration', note: 'Machine learning heuristic default risk scoring and context-aware reminder drafter.' },
    { id: 'R4', title: 'Functional & Technical Implementation', note: 'Pro-Rata mathematical engine, Slide 10 failsafe guardrails, and deterministic state machine.' },
    { id: 'R5', title: 'Viva & Theoretical Defense', note: 'Relational database schema, Celery worker orchestration, and defense question guides.' }
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="border-b border-slate-800 pb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-white tracking-tight">
            System Architecture & Viva Defense Manual
          </h1>
          <p className="text-xs text-slate-400 mt-0.5">
            Technical blueprint, PostgreSQL schema DDL, and rubric compliance guide for Web Stack Presentation – 2.
          </p>
        </div>

        <div className="text-xs text-slate-400">
          Presentation Date: <strong className="text-white">01/10/2026</strong>
        </div>
      </div>

      {/* Team Members from Slide 14 */}
      <div className="bg-[#0e172a] rounded-lg border border-slate-800 p-4 space-y-3">
        <div className="flex items-center justify-between border-b border-slate-800 pb-2">
          <span className="text-xs font-semibold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
            <Users className="w-3.5 h-3.5 text-cyan-400" />
            Slide 14: Project Team Members & Engineering Responsibilities
          </span>
          <span className="text-[11px] text-emerald-400 font-mono">100% Attendance Prepared</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
          {teamMembers.map((member, idx) => (
            <div key={idx} className="p-3 rounded bg-slate-900 border border-slate-800 space-y-1.5">
              <div className="font-bold text-white text-sm">{member.name}</div>
              <div className="text-[10px] font-semibold text-cyan-400 uppercase tracking-wider">
                {member.role}
              </div>
              <ul className="text-[11px] text-slate-400 space-y-1 pt-1 border-t border-slate-800">
                {member.specialties.map((s, sIdx) => (
                  <li key={sIdx} className="list-disc list-inside">{s}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>

      {/* Evaluation Rubrics Matrix */}
      <div className="bg-[#0e172a] rounded-lg border border-slate-800 p-4 space-y-3">
        <span className="text-xs font-semibold text-slate-300 uppercase tracking-wider block border-b border-slate-800 pb-2">
          Evaluation Rubrics Checklist
        </span>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 text-xs">
          {rubrics.map(r => (
            <div key={r.id} className="p-3 rounded bg-slate-900 border border-slate-800 space-y-1">
              <div className="flex justify-between items-center">
                <span className="font-mono font-bold text-cyan-400">{r.id}</span>
                <span className="text-[10px] font-semibold text-emerald-400">Satisfied</span>
              </div>
              <div className="font-semibold text-white">{r.title}</div>
              <p className="text-[11px] text-slate-400 leading-snug">{r.note}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Database Schema & Technical Architecture */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-6 bg-[#0e172a] rounded-lg border border-slate-800 p-4 space-y-3 text-xs">
          <span className="font-semibold text-slate-300 uppercase tracking-wider text-[11px] block border-b border-slate-800 pb-2">
            PostgreSQL Database Schema DDL
          </span>

          <pre className="p-3 rounded bg-slate-950 border border-slate-800 font-mono text-[11px] text-slate-300 overflow-x-auto">
{`CREATE TABLE vaults (
  id UUID PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  total_cost NUMERIC(10,2) NOT NULL,
  billing_cycle VARCHAR(20) NOT NULL,
  next_renewal DATE NOT NULL,
  split_model VARCHAR(20) DEFAULT 'pro-rata',
  status VARCHAR(20) DEFAULT 'HEALTHY'
);

CREATE TABLE vault_members (
  vault_id UUID REFERENCES vaults(id),
  user_id UUID NOT NULL,
  usage_units NUMERIC(10,2) DEFAULT 0,
  calculated_share NUMERIC(10,2),
  state VARCHAR(20) DEFAULT 'PENDING'
);

CREATE TABLE standby_pool (
  vault_id UUID REFERENCES vaults(id),
  user_id UUID NOT NULL,
  priority_order INT NOT NULL
);`}
          </pre>
        </div>

        <div className="lg:col-span-6 bg-[#0e172a] rounded-lg border border-slate-800 p-4 space-y-3 text-xs">
          <span className="font-semibold text-slate-300 uppercase tracking-wider text-[11px] block border-b border-slate-800 pb-2">
            System Component Architecture (Slide 11)
          </span>

          <div className="space-y-2 text-[11px] text-slate-300 leading-relaxed font-mono">
            <div className="p-2 rounded bg-slate-900 border border-slate-800">
              <strong className="text-white font-sans">Frontend: </strong>
              React.js, Tailwind CSS, Lucide Component Icons.
            </div>
            <div className="p-2 rounded bg-slate-900 border border-slate-800">
              <strong className="text-white font-sans">Backend APIs: </strong>
              FastAPI / Node.js Express managing REST endpoints and escrow authentication.
            </div>
            <div className="p-2 rounded bg-slate-900 border border-slate-800">
              <strong className="text-white font-sans">Database: </strong>
              PostgreSQL for ACID transactional guarantees during state machine transitions.
            </div>
            <div className="p-2 rounded bg-slate-900 border border-slate-800">
              <strong className="text-white font-sans">Background Workers: </strong>
              Celery Worker Queue and Celery Beat for cron sweeps.
            </div>
          </div>
        </div>
      </div>

      {/* Evaluator Viva Q&A Accordion */}
      <div className="bg-[#0e172a] rounded-lg border border-slate-800 p-4 space-y-3">
        <span className="text-xs font-semibold text-slate-300 uppercase tracking-wider block border-b border-slate-800 pb-2">
          Top Evaluator Viva Questions & Model Answers
        </span>

        <div className="space-y-2 text-xs">
          {vivaQuestions.map((item, idx) => (
            <div key={idx} className="rounded bg-slate-900 border border-slate-800 overflow-hidden">
              <button
                onClick={() => setOpenIndex(openIndex === idx ? -1 : idx)}
                className="w-full p-3 text-left font-medium text-slate-200 hover:text-white flex justify-between items-center transition"
              >
                <span>Q{idx + 1}: {item.question}</span>
                {openIndex === idx ? <ChevronUp className="w-4 h-4 text-slate-400" /> : <ChevronDown className="w-4 h-4 text-slate-400" />}
              </button>

              {openIndex === idx && (
                <div className="p-3 bg-slate-950/80 border-t border-slate-800 text-slate-300 leading-relaxed text-[11px]">
                  <strong className="text-cyan-400 block mb-1">Answer:</strong>
                  {item.answer}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
