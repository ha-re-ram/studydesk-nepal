import React, { useEffect, useRef, useState } from 'react';
import {
  BookOpen,
  Cloud,
  CloudOff,
  Flame,
  Maximize2,
  Menu,
  Minimize2,
  Moon,
  Pause,
  Play,
  RefreshCw,
  RotateCcw,
  Search,
  Sparkles,
  Sun,
} from 'lucide-react';
import type { SyncStatus } from '../types';
import type { ThemeMode } from '../lib/theme';

interface FocusBarProps {
  oneThing: string;
  onUpdateOneThing: (val: string) => void;
  streak: number;
  onBumpStreak: () => void;
  calmMode: boolean;
  onToggleCalmMode: () => void;
  onOpenSearch: () => void;
  onOpenMobileMenu: () => void;
  syncStatus: SyncStatus;
  onOpenSyncModal: () => void;
  onOpenAITutor?: () => void;
  theme: ThemeMode;
  onToggleTheme: () => void;
  mobileView: 'tracker' | 'notebook';
  onChangeMobileView: (view: 'tracker' | 'notebook') => void;
}

function playSoftChime() {
  try {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(528, ctx.currentTime);
    gain.gain.setValueAtTime(0.08, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 1.4);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 1.4);
  } catch {
    // Audio playback optional
  }
}

export const FocusBar: React.FC<FocusBarProps> = ({
  oneThing,
  onUpdateOneThing,
  streak,
  onBumpStreak,
  calmMode,
  onToggleCalmMode,
  onOpenSearch,
  onOpenMobileMenu,
  syncStatus,
  onOpenSyncModal,
  onOpenAITutor,
  theme,
  onToggleTheme,
  mobileView,
  onChangeMobileView,
}) => {
  const [mode, setMode] = useState<25 | 50>(25);
  const [secondsLeft, setSecondsLeft] = useState(25 * 60);
  const [running, setRunning] = useState(false);
  const [editingGoal, setEditingGoal] = useState(false);
  const [draftGoal, setDraftGoal] = useState(oneThing);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setDraftGoal(oneThing);
  }, [oneThing]);

  useEffect(() => {
    if (editingGoal) inputRef.current?.focus();
  }, [editingGoal]);

  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setRunning(false);
          playSoftChime();
          return mode * 60;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [running, mode]);

  const switchMode = (nextMode: 25 | 50) => {
    setRunning(false);
    setMode(nextMode);
    setSecondsLeft(nextMode * 60);
  };

  const mins = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const secs = String(secondsLeft % 60).padStart(2, '0');

  const commitGoal = () => {
    setEditingGoal(false);
    const trimmed = draftGoal.trim();
    if (trimmed && trimmed !== oneThing) onUpdateOneThing(trimmed);
    else setDraftGoal(oneThing);
  };

  const syncBadge = {
    synced: { icon: Cloud, label: 'Synced', cls: 'text-[#3A6B5C] bg-[#E8F0ED] border-[#C6D8D1]' },
    syncing: { icon: RefreshCw, label: 'Syncing…', cls: 'text-[#C86D51] bg-[#F9EBE6] border-[#E8C5B8]' },
    offline: { icon: CloudOff, label: 'Offline — queued', cls: 'text-[#A65339] bg-[#F9EBE6] border-[#E8C5B8]' },
    local: { icon: Cloud, label: 'Saved on device', cls: 'text-[#5C5F62] bg-[#F1EFEA] border-[#E2DCD0]' },
  }[syncStatus];
  const SyncIcon = syncBadge.icon;

  return (
    <header className="sticky top-0 z-30 border-b border-[#E0D9CC] bg-[#FAF7F2]/95 backdrop-blur-md shadow-[0_1px_4px_rgba(43,45,47,0.03)]">
      <div className="flex flex-wrap items-center gap-1.5 px-2.5 py-2 sm:gap-2 sm:px-3 md:px-5">
        {/* Left: mobile menu + Pomodoro */}
        <div className="flex min-w-0 items-center gap-1.5 sm:gap-2">
          {!calmMode && (
            <button
              type="button"
              onClick={onOpenMobileMenu}
              className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[#E5DFD3] bg-[#F1EFEA] text-[#2B2D2F] lg:hidden cursor-pointer"
              aria-label="Open navigation menu"
            >
              <Menu className="h-4 w-4" />
            </button>
          )}

          {/* Pomodoro Pill */}
          <div className="flex items-center gap-0.5 sm:gap-1 rounded-xl border border-[#E5DFD3] bg-[#F5F0E8] px-1 py-1 sm:px-1.5">
            <button
              type="button"
              onClick={() => switchMode(25)}
              className={`rounded-lg px-1.5 py-0.5 text-[11px] font-medium transition-colors cursor-pointer sm:px-2 ${
                mode === 25 ? 'bg-[#FAF7F2] text-[#2B2D2F] shadow-xs' : 'text-[#7A756C] hover:text-[#2B2D2F]'
              }`}
            >
              25m
            </button>
            <button
              type="button"
              onClick={() => switchMode(50)}
              className={`hidden xs:inline-flex rounded-lg px-1.5 py-0.5 text-[11px] font-medium transition-colors cursor-pointer sm:inline-flex sm:px-2 ${
                mode === 50 ? 'bg-[#FAF7F2] text-[#2B2D2F] shadow-xs' : 'text-[#7A756C] hover:text-[#2B2D2F]'
              }`}
            >
              50m
            </button>
            <span
              className={`px-1.5 font-mono text-[13px] font-semibold tabular-nums ${
                running ? 'text-[#C86D51]' : 'text-[#2B2D2F]'
              }`}
            >
              {mins}:{secs}
            </span>
            <button
              type="button"
              onClick={() => setRunning((r) => !r)}
              className={`inline-flex h-6 w-6 items-center justify-center rounded-lg transition-colors cursor-pointer ${
                running
                  ? 'bg-[#C86D51] text-[#FAF7F2]'
                  : 'bg-[#3A6B5C] text-[#FAF7F2] hover:bg-[#315C4F]'
              }`}
              title={running ? 'Pause timer' : 'Start focus timer'}
              aria-label={running ? 'Pause focus timer' : 'Start focus timer'}
            >
              {running ? <Pause className="h-3 w-3" /> : <Play className="h-3 w-3 ml-0.5" />}
            </button>
            <button
              type="button"
              onClick={() => {
                setRunning(false);
                setSecondsLeft(mode * 60);
              }}
              className="inline-flex h-6 w-6 items-center justify-center rounded-lg text-[#7A756C] hover:bg-[#EAE4D9] hover:text-[#2B2D2F] cursor-pointer"
              title="Reset timer"
              aria-label="Reset timer"
            >
              <RotateCcw className="h-3 w-3" />
            </button>
          </div>

          {/* Streak */}
          <button
            type="button"
            onClick={onBumpStreak}
            title="Click to log another study day streak"
            className="hidden sm:inline-flex items-center gap-1 rounded-xl border border-[#E5DFD3] bg-[#F9EBE6]/70 px-2.5 py-1 text-[12px] font-medium text-[#A65339] hover:bg-[#F9EBE6] transition-colors cursor-pointer"
          >
            <Flame className="h-3.5 w-3.5 text-[#C86D51]" />
            <span className="font-mono font-semibold">{streak}</span>
            <span className="hidden md:inline">day streak</span>
          </button>
        </div>

        {/* Center: Today's 1-Thing spotlight */}
        <div className="order-3 flex w-full min-w-0 flex-1 items-center gap-2 rounded-xl border border-[#E5DFD3] bg-[#FCF9F4] px-2.5 py-1 xl:order-2 xl:w-auto">
          <Sparkles className="h-3.5 w-3.5 shrink-0 text-[#C86D51]" />
          <span className="shrink-0 text-[11px] font-semibold text-[#8A857C]">Today&apos;s 1-Thing:</span>
          {editingGoal ? (
            <input
              ref={inputRef}
              value={draftGoal}
              onChange={(e) => setDraftGoal(e.target.value)}
              onBlur={commitGoal}
              onKeyDown={(e) => {
                if (e.key === 'Enter') commitGoal();
                if (e.key === 'Escape') {
                  setDraftGoal(oneThing);
                  setEditingGoal(false);
                }
              }}
              className="w-full min-w-0 bg-transparent text-[12.5px] font-medium text-[#2B2D2F] outline-none"
            />
          ) : (
            <button
              type="button"
              onClick={() => setEditingGoal(true)}
              className="truncate text-left text-[12.5px] font-medium text-[#2B2D2F] hover:text-[#C86D51] transition-colors cursor-pointer"
              title="Click to edit Today's 1-Thing"
            >
              {oneThing}
            </button>
          )}
        </div>

        {/* Right: Search, Sync, Calm Mode */}
        <div className="order-2 ml-auto flex items-center gap-1.5 xl:order-3 xl:ml-0">
          <button
            type="button"
            onClick={onOpenSearch}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#E5DFD3] bg-[#F1EFEA] px-2.5 py-1 text-[12px] text-[#5C5F62] hover:border-[#C8BFA9] hover:text-[#2B2D2F] transition-colors cursor-pointer"
            title="Search notes, topics & checklists (Ctrl+K)"
          >
            <Search className="h-3.5 w-3.5" />
            <span className="hidden md:inline">Search</span>
            <kbd className="hidden md:inline rounded bg-[#FAF7F2] px-1 py-0.2 font-mono text-[10px] text-[#8A857C] border border-[#E2DCD0]">
              ⌘K
            </kbd>
          </button>

          {onOpenAITutor && (
            <button
              type="button"
              onClick={onOpenAITutor}
              className="inline-flex items-center gap-1 rounded-xl border border-[#E8C5B8] bg-[#F9EBE6] px-2.5 py-1 text-[12px] font-medium text-[#A65339] hover:bg-[#F3DDD5] transition-colors cursor-pointer"
              title="Open Gemini Tutor & NotebookLM Bridge"
            >
              <Sparkles className="h-3.5 w-3.5" />
              <span className="hidden md:inline">AI Tutor</span>
            </button>
          )}

          <button
            type="button"
            onClick={onOpenSyncModal}
            className={`hidden sm:inline-flex items-center gap-1 rounded-xl border px-2 py-1 text-[11.5px] font-medium transition-colors cursor-pointer ${syncBadge.cls}`}
            title="Sync status & JSON backup"
          >
            <SyncIcon className={`h-3.5 w-3.5 ${syncStatus === 'syncing' ? 'animate-spin' : ''}`} />
            <span className="hidden lg:inline">{syncBadge.label}</span>
          </button>

          <button
            type="button"
            onClick={onToggleTheme}
            className="inline-flex h-8 w-8 items-center justify-center rounded-xl border border-[#E5DFD3] bg-[#F1EFEA] text-[#2B2D2F] hover:border-[#C8BFA9] transition-colors cursor-pointer"
            title={theme === 'dark' ? 'Switch to Light Calm Paper' : 'Switch to Dark Mode'}
            aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
          >
            {theme === 'dark' ? <Sun className="h-3.5 w-3.5 text-[#D49B86]" /> : <Moon className="h-3.5 w-3.5" />}
          </button>

          <button
            type="button"
            onClick={onToggleCalmMode}
            className={`inline-flex items-center gap-1 rounded-xl border px-2.5 py-1 text-[12px] font-medium transition-colors cursor-pointer ${
              calmMode
                ? 'border-[#3A6B5C] bg-[#3A6B5C] text-[#FAF7F2]'
                : 'border-[#E5DFD3] bg-[#F1EFEA] text-[#2B2D2F] hover:border-[#C8BFA9]'
            }`}
            title={calmMode ? 'Exit Calm Mode' : 'Enter Calm / Distraction-Free Mode'}
          >
            {calmMode ? <Minimize2 className="h-3.5 w-3.5" /> : <Maximize2 className="h-3.5 w-3.5" />}
            <span className="hidden sm:inline">{calmMode ? 'Exit Calm' : 'Calm Mode'}</span>
          </button>
        </div>
      </div>

      {/* Mobile Tab Toggle between Tracker & Copy-Paper Notebook */}
      <div className="flex border-t border-[#E5DFD3] bg-[#F5F0E8] px-3 py-1.5 lg:hidden">
        <div className="grid w-full grid-cols-2 gap-1 rounded-lg bg-[#EAE4D9] p-0.5">
          <button
            type="button"
            onClick={() => onChangeMobileView('tracker')}
            className={`rounded-md py-1 text-[12px] font-medium transition-colors cursor-pointer ${
              mobileView === 'tracker'
                ? 'bg-[#FAF7F2] text-[#2B2D2F] shadow-xs'
                : 'text-[#66696C]'
            }`}
          >
            Checklist & Tracker
          </button>
          <button
            type="button"
            onClick={() => onChangeMobileView('notebook')}
            className={`inline-flex items-center justify-center gap-1 rounded-md py-1 text-[12px] font-medium transition-colors cursor-pointer ${
              mobileView === 'notebook'
                ? 'bg-[#FAF7F2] text-[#C86D51] shadow-xs'
                : 'text-[#66696C]'
            }`}
          >
            <BookOpen className="h-3.5 w-3.5" />
            Copy-Paper Notes
          </button>
        </div>
      </div>
    </header>
  );
};
