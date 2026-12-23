import React, { useState, useEffect } from 'react';
import { 
  ChevronLeft, 
  ChevronRight, 
  BookOpen, 
  Layers, 
  ArrowRight,
  Tv,
  Users
} from 'lucide-react';
import { presentationSlides } from '../data/mockData';
import VaultLogo from './VaultLogo';

export default function PresentationMode({ onNavigateToTab }) {
  const [currentSlideIndex, setCurrentSlideIndex] = useState(0);
  const [showSpeakerNotes, setShowSpeakerNotes] = useState(false);
  const [showThumbnails, setShowThumbnails] = useState(false);

  const currentSlide = presentationSlides[currentSlideIndex];

  // Arrow key navigation
  useEffect(() => {
    const handleKey = (e) => {
      if (e.key === 'ArrowRight' || e.key === ' ') {
        setCurrentSlideIndex(prev => Math.min(presentationSlides.length - 1, prev + 1));
      } else if (e.key === 'ArrowLeft') {
        setCurrentSlideIndex(prev => Math.max(0, prev - 1));
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, []);

  const next = () => setCurrentSlideIndex(prev => Math.min(presentationSlides.length - 1, prev + 1));
  const prev = () => setCurrentSlideIndex(prev => Math.max(0, prev - 1));

  return (
    <div className="space-y-4">
      {/* Deck Toolbar */}
      <div className="bg-[#0e172a] rounded-lg border border-slate-800 p-2.5 flex items-center justify-between text-xs">
        <div className="flex items-center gap-3">
          <button
            onClick={() => setShowThumbnails(!showThumbnails)}
            className="px-2.5 py-1 rounded bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-700 font-medium flex items-center gap-1.5"
          >
            <Layers className="w-3.5 h-3.5 text-cyan-400" />
            <span>Slide {currentSlideIndex + 1} / {presentationSlides.length}</span>
          </button>
          <span className="text-slate-500 hidden sm:inline">•</span>
          <span className="text-slate-300 font-medium hidden sm:inline truncate max-w-sm">
            {currentSlide.title}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowSpeakerNotes(!showSpeakerNotes)}
            className={`px-2.5 py-1 rounded font-medium transition flex items-center gap-1.5 ${
              showSpeakerNotes
                ? 'bg-blue-900/60 text-blue-300 border border-blue-700'
                : 'bg-slate-900 text-slate-400 hover:text-slate-200 border border-slate-800'
            }`}
          >
            <BookOpen className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Presenter Notes</span>
          </button>

          <div className="flex items-center gap-1">
            <button
              onClick={prev}
              disabled={currentSlideIndex === 0}
              className="p-1 rounded bg-slate-900 text-slate-300 hover:bg-slate-800 disabled:opacity-30 border border-slate-800"
              title="Previous (Left Arrow)"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              onClick={next}
              disabled={currentSlideIndex === presentationSlides.length - 1}
              className="p-1 rounded bg-blue-600 text-white hover:bg-blue-500 disabled:opacity-30"
              title="Next (Right Arrow)"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Slide Thumbnails Drawer */}
      {showThumbnails && (
        <div className="p-3 rounded-lg bg-[#0e172a] border border-slate-800 grid grid-cols-2 sm:grid-cols-5 gap-2 max-h-48 overflow-y-auto text-xs">
          {presentationSlides.map((slide, idx) => (
            <button
              key={slide.number}
              onClick={() => {
                setCurrentSlideIndex(idx);
                setShowThumbnails(false);
              }}
              className={`p-2 rounded text-left transition border ${
                currentSlideIndex === idx
                  ? 'bg-blue-950 border-blue-600 text-white font-medium'
                  : 'bg-slate-900/80 border-slate-800 text-slate-400 hover:text-slate-200'
              }`}
            >
              <span className="text-[10px] font-mono text-slate-500 block">Slide {slide.number}</span>
              <span className="truncate block font-medium mt-0.5">{slide.title}</span>
            </button>
          ))}
        </div>
      )}

      {/* Presentation Canvas Styled to match PDF Slides */}
      <div className="bg-[#0b162c] rounded-xl border border-slate-700/80 p-8 sm:p-12 min-h-[500px] flex flex-col justify-between shadow-2xl relative overflow-hidden">
        {/* Subtle slide watermark */}
        <div className="absolute top-6 right-6 opacity-20 pointer-events-none">
          <VaultLogo className="w-14 h-14" showText={false} />
        </div>

        {/* Slide Header */}
        <div>
          <div className="flex items-center gap-2 mb-2">
            <span className="text-[10px] font-mono font-semibold uppercase tracking-wider text-cyan-400">
              SLIDE {currentSlide.number} OF {presentationSlides.length}
            </span>
          </div>

          <h2 className="text-2xl sm:text-3xl font-extrabold text-white uppercase tracking-tight">
            {currentSlide.title}
          </h2>
          {currentSlide.subtitle && (
            <div className="text-xs sm:text-sm text-cyan-300 font-medium mt-1">
              {currentSlide.subtitle}
            </div>
          )}
        </div>

        {/* Slide Body */}
        <div className="my-8 flex-1 flex flex-col justify-center">
          {currentSlide.type === 'cover' ? (
            <div className="flex flex-col sm:flex-row items-center justify-between gap-6 py-6 border-y border-slate-700/60">
              <div className="space-y-3 max-w-lg">
                <VaultLogo className="h-12 w-12" textClassName="text-2xl" />
                <p className="text-sm text-slate-300 leading-relaxed">
                  Automated Recurring Micro-Escrow & Subscription Vault. Designed to solve payment delays, awkward manual collection, and financial burden in group subscriptions.
                </p>
              </div>

              <div className="p-4 rounded-lg bg-slate-900/80 border border-slate-700 text-xs space-y-1 text-slate-300">
                <div className="text-cyan-400 font-semibold uppercase">Web Stack Project Presentation – 2</div>
                <div>Scheduled: 01/10/2026 (Thursday)</div>
                <div className="text-slate-400">Status: Fully Functional Demonstration</div>
              </div>
            </div>
          ) : currentSlide.type === 'team' ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 py-4">
              {[
                { name: 'DIVYANSH', role: 'TEAM LEAD & BACKEND DEVELOPER' },
                { name: 'ASHI YADEV', role: 'PRESENTER & TEAM MANAGER' },
                { name: 'ASHUTOSH KUMAR', role: 'UI DESIGNER & FRONTEND DEVELOPER' },
                { name: 'ARYAN JAIN', role: 'CONTENT WRITING & PLANNER' }
              ].map((m, idx) => (
                <div key={idx} className="p-4 rounded-lg bg-slate-900/90 border border-slate-700 text-center space-y-2">
                  <div className="w-10 h-10 mx-auto rounded-full bg-slate-800 text-cyan-400 flex items-center justify-center font-bold text-sm">
                    {m.name.charAt(0)}
                  </div>
                  <h4 className="font-bold text-white text-sm">{m.name}</h4>
                  <p className="text-[10px] font-semibold text-cyan-300 uppercase tracking-wider">
                    {m.role}
                  </p>
                </div>
              ))}
            </div>
          ) : (
            <div className="space-y-3.5 max-w-3xl">
              {currentSlide.bullets.map((bullet, idx) => (
                <div key={idx} className="flex items-start gap-3">
                  <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 mt-2 flex-shrink-0" />
                  <p className="text-sm text-slate-200 leading-relaxed font-normal">
                    {bullet}
                  </p>
                </div>
              ))}

              {currentSlide.formula && (
                <div className="mt-4 p-3 rounded-md bg-slate-900/80 border border-cyan-500/40 text-center font-mono font-bold text-cyan-300 text-sm">
                  {currentSlide.formula}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Slide Footer */}
        <div className="pt-4 border-t border-slate-700/60 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
          <span className="text-slate-400 font-mono">SubSplit • Presentation Deck</span>

          {/* Quick jump to feature */}
          {currentSlide.number === 8 && (
            <button
              onClick={() => onNavigateToTab('statemachine')}
              className="text-cyan-400 hover:text-cyan-300 font-medium flex items-center gap-1.5"
            >
              <span>Jump to State Machine Demo</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          )}
          {currentSlide.number === 9 && (
            <button
              onClick={() => onNavigateToTab('prorata')}
              className="text-cyan-400 hover:text-cyan-300 font-medium flex items-center gap-1.5"
            >
              <span>Open Pro-Rata Lab</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          )}
          {currentSlide.number === 10 && (
            <button
              onClick={() => onNavigateToTab('prorata')}
              className="text-cyan-400 hover:text-cyan-300 font-medium flex items-center gap-1.5"
            >
              <span>Test Failsafe Guardrails</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          )}
          {currentSlide.number === 11 && (
            <button
              onClick={() => onNavigateToTab('workers')}
              className="text-cyan-400 hover:text-cyan-300 font-medium flex items-center gap-1.5"
            >
              <span>View Celery & Cron Workers</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          )}
          {currentSlide.number === 14 && (
            <button
              onClick={() => onNavigateToTab('viva')}
              className="text-cyan-400 hover:text-cyan-300 font-medium flex items-center gap-1.5"
            >
              <span>View Viva Defense Guide</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Speaker Notes */}
      {showSpeakerNotes && (
        <div className="p-3.5 rounded-lg bg-[#0e172a] border border-slate-800 text-xs space-y-1">
          <span className="font-semibold text-slate-300 uppercase tracking-wider text-[10px] block">
            Presenter Talking Points
          </span>
          <p className="text-slate-300 leading-relaxed">
            {currentSlide.speakerNotes}
          </p>
        </div>
      )}
    </div>
  );
}
