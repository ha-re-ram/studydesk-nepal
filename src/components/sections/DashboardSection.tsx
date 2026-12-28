import React from 'react';
import {
  ArrowRight,
  BookOpen,
  CalendarClock,
  CheckCircle2,
  Clock,
  FileCheck2,
  TrendingUp,
} from 'lucide-react';
import type {
  BudgetItem,
  ChecklistItem,
  MockTestEntry,
  NoteTabId,
  SectionId,
  StudyLogEntry,
} from '../../types';
import { SECTION_META, TIMELINE_PHASES } from '../../data/referenceData';
import { ProgressRing } from '../ProgressRing';

interface DashboardSectionProps {
  checklists: ChecklistItem[];
  budgetItems: BudgetItem[];
  studyLogs: StudyLogEntry[];
  mockTests: MockTestEntry[];
  sectionProgress: Record<SectionId, number>;
  overallReadiness: number;
  lastOpenedNote?: { sectionId: SectionId; tabId: NoteTabId; title: string } | null;
  onNavigate: (section: SectionId, noteTab?: NoteTabId) => void;
}

export const DashboardSection: React.FC<DashboardSectionProps> = ({
  checklists,
  budgetItems,
  studyLogs,
  mockTests,
  sectionProgress,
  overallReadiness,
  lastOpenedNote,
  onNavigate,
}) => {
  const totalChecks = checklists.length;
  const doneChecks = checklists.filter((c) => c.completed).length;

  const totalHours = studyLogs.reduce(
    (sum, l) => sum + (l.techHours || 0) + (l.practicalHours || 0) + (l.gkIqHours || 0) + (l.revisionHours || 0),
    0
  );
  const totalMcqs = studyLogs.reduce((sum, l) => sum + (l.mcqsSolved || 0), 0);

  const avgMockPct =
    mockTests.length > 0
      ? Math.round(
          mockTests.reduce((acc, m) => {
            const isNec = m.targetExam.toLowerCase().includes('nec');
            const net = isNec ? m.correctMarks : m.correctMarks - m.wrongAnswers * 0.2;
            return acc + (m.totalMarks > 0 ? (net / m.totalMarks) * 100 : 0);
          }, 0) / mockTests.length
        )
      : 0;

  const totalBudget = budgetItems.reduce((sum, b) => sum + b.unitCost * b.qty, 0);
  const paidBudget = budgetItems.filter((b) => b.paid).reduce((sum, b) => sum + b.unitCost * b.qty, 0);

  const nextTasks = checklists.filter((c) => !c.completed && c.priority === 'P1').slice(0, 4);

  return (
    <div className="space-y-6 animate-paper-turn">
      {/* Warm editorial hero */}
      <div className="flex flex-col gap-5 rounded-2xl border border-[#E5DFD3] bg-[#FCF9F4] p-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0">
          <h2 className="font-serif text-[26px] font-semibold tracking-tight text-[#2B2D2F] leading-tight">
            StudyDesk Master Overview
          </h2>
          <p className="mt-1 max-w-xl text-[13.5px] text-[#66696C]">
            Calm, daylight-ready tracking for your B.Tech CSE transition into NEC Licensure, Lok Sewa, NRB, NTC, and global tech roles.
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() =>
                onNavigate(lastOpenedNote?.sectionId ?? 'plan90', lastOpenedNote?.tabId ?? 'summary')
              }
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#3A6B5C] px-3.5 py-2 text-[12.5px] font-medium text-[#FAF7F2] hover:bg-[#315C4F] transition-colors cursor-pointer"
            >
              <BookOpen className="h-3.5 w-3.5" />
              Resume Notebook: {lastOpenedNote?.title ? lastOpenedNote.title.slice(0, 26) : '90-Day Plan'}
            </button>
            <button
              type="button"
              onClick={() => onNavigate('practice')}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#C86D51] px-3.5 py-2 text-[12.5px] font-medium text-[#FAF7F2] hover:bg-[#B45E44] transition-colors cursor-pointer"
            >
              Start Practice Quiz &amp; Lab
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => onNavigate('plan90')}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#D5CDBE] bg-[#F1EFEA] px-3.5 py-2 text-[12.5px] font-medium text-[#2B2D2F] hover:bg-[#E8E2D7] transition-colors cursor-pointer"
            >
              Open 90-Day Routine
            </button>
          </div>
        </div>

        <div className="flex items-center gap-4 rounded-2xl border border-[#E5DFD3] bg-[#FAF7F2] px-4 py-3 shrink-0">
          <ProgressRing
            value={overallReadiness}
            size={84}
            strokeWidth={7}
            sublabel="ready"
          />
          <div className="text-[12px]">
            <div className="font-semibold text-[#2B2D2F]">Overall Readiness</div>
            <div className="mt-0.5 text-[#66696C]">
              <span className="font-mono font-semibold text-[#3A6B5C]">{doneChecks}</span> / {totalChecks} items done
            </div>
            <div className="mt-0.5 text-[#8A857C]">Updates live on every tick</div>
          </div>
        </div>
      </div>

      {/* Four focused KPI tiles */}
      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        <div className="rounded-xl border border-[#E5DFD3] bg-[#FCF9F4] p-3.5">
          <div className="flex items-center gap-1.5 text-[11.5px] text-[#7A756C]">
            <TrendingUp className="h-3.5 w-3.5 text-[#C86D51]" />
            90-Day Plan
          </div>
          <div className="mt-1 font-mono text-[22px] font-semibold text-[#2B2D2F]">
            {sectionProgress.plan90}%
          </div>
          <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-[#ECE6DB]">
            <div
              className="h-full rounded-full bg-[#C86D51] transition-all duration-500"
              style={{ width: `${sectionProgress.plan90}%` }}
            />
          </div>
        </div>

        <div className="rounded-xl border border-[#E5DFD3] bg-[#FCF9F4] p-3.5">
          <div className="flex items-center gap-1.5 text-[11.5px] text-[#7A756C]">
            <Clock className="h-3.5 w-3.5 text-[#3A6B5C]" />
            Study Hours Logged
          </div>
          <div className="mt-1 font-mono text-[22px] font-semibold text-[#2B2D2F]">
            {totalHours.toFixed(1)}<span className="text-[13px] font-normal text-[#8A857C]"> h</span>
          </div>
          <div className="mt-1 text-[11.5px] text-[#7A756C]">{totalMcqs} MCQs solved</div>
        </div>

        <div className="rounded-xl border border-[#E5DFD3] bg-[#FCF9F4] p-3.5">
          <div className="flex items-center gap-1.5 text-[11.5px] text-[#7A756C]">
            <CheckCircle2 className="h-3.5 w-3.5 text-[#3A6B5C]" />
            Avg Mock Score
          </div>
          <div className="mt-1 font-mono text-[22px] font-semibold text-[#2B2D2F]">
            {mockTests.length ? `${avgMockPct}%` : '—'}
          </div>
          <div className="mt-1 text-[11.5px] text-[#3A6B5C]">
            {avgMockPct >= 50 ? 'On track to pass NEC (≥50%)' : 'Target ≥50% for NEC'}
          </div>
        </div>

        <div className="rounded-xl border border-[#E5DFD3] bg-[#FCF9F4] p-3.5">
          <div className="flex items-center gap-1.5 text-[11.5px] text-[#7A756C]">
            <FileCheck2 className="h-3.5 w-3.5 text-[#C86D51]" />
            Est. Budget (NPR)
          </div>
          <div className="mt-1 font-mono text-[20px] font-semibold text-[#2B2D2F]">
            {totalBudget.toLocaleString()}
          </div>
          <div className="mt-1 text-[11.5px] text-[#7A756C]">
            NPR {paidBudget.toLocaleString()} paid so far
          </div>
        </div>
      </div>

      {/* Section Progress Grid */}
      <div className="rounded-2xl border border-[#E5DFD3] bg-[#FCF9F4] p-4">
        <h3 className="font-serif text-[17px] font-semibold text-[#2B2D2F]">
          Section Readiness Breakdown
        </h3>
        <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          {(['syllabus', 'practice', 'plan90', 'gateways', 'roadmap', 'budget'] as SectionId[]).map((id) => {
            const pct = sectionProgress[id] ?? 0;
            return (
              <button
                key={id}
                type="button"
                onClick={() => onNavigate(id)}
                className="flex flex-col rounded-xl border border-[#E5DFD3] bg-[#FAF7F2] p-3 text-left hover:border-[#C8BFA9] transition-colors cursor-pointer"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[13px] font-medium text-[#2B2D2F]">
                    {SECTION_META[id].label}
                  </span>
                  <span className="font-mono text-[12px] font-semibold text-[#3A6B5C]">
                    {pct}%
                  </span>
                </div>
                <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-[#EAE4D9]">
                  <div
                    className="h-full rounded-full bg-[#3A6B5C] transition-all duration-500"
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Upcoming Deadlines + High-Priority Queue */}
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
        <div className="rounded-2xl border border-[#E5DFD3] bg-[#FCF9F4] p-4">
          <div className="flex items-center justify-between">
            <h3 className="flex items-center gap-1.5 font-serif text-[17px] font-semibold text-[#2B2D2F]">
              <CalendarClock className="h-4 w-4 text-[#C86D51]" />
              Key Exam &amp; Filing Windows
            </h3>
            <button
              type="button"
              onClick={() => onNavigate('roadmap')}
              className="text-[12px] font-medium text-[#C86D51] hover:underline cursor-pointer"
            >
              View roadmap
            </button>
          </div>
          <ul className="mt-3 space-y-2.5">
            {TIMELINE_PHASES.slice(0, 5).map((tp) => (
              <li
                key={tp.id}
                className="flex items-start justify-between gap-3 rounded-xl border border-[#EAE4D9] bg-[#FAF7F2] px-3 py-2"
              >
                <div className="min-w-0">
                  <div className="text-[12.5px] font-semibold text-[#2B2D2F]">{tp.milestone}</div>
                  <div className="text-[11.5px] text-[#7A756C]">{tp.window}</div>
                </div>
                <span className="shrink-0 rounded-md bg-[#F1EFEA] px-2 py-0.5 text-[10.5px] font-medium text-[#5C5F62]">
                  {tp.phase}
                </span>
              </li>
            ))}
          </ul>
        </div>

        <div className="rounded-2xl border border-[#E5DFD3] bg-[#FCF9F4] p-4">
          <h3 className="font-serif text-[17px] font-semibold text-[#2B2D2F]">
            Next P1 Focus Actions
          </h3>
          <p className="text-[12px] text-[#7A756C]">
            Top unchecked priority items across your tracker.
          </p>
          <ul className="mt-3 space-y-2">
            {nextTasks.map((t) => (
              <li key={t.id}>
                <button
                  type="button"
                  onClick={() => onNavigate(t.sectionId)}
                  className="flex w-full items-start justify-between gap-2 rounded-xl border border-[#EAE4D9] bg-[#FAF7F2] px-3 py-2 text-left hover:border-[#C86D51]/50 transition-colors cursor-pointer"
                >
                  <div className="min-w-0">
                    <div className="truncate text-[12.5px] font-medium text-[#2B2D2F]">{t.title}</div>
                    <div className="text-[11px] text-[#8A857C]">
                      {SECTION_META[t.sectionId].shortLabel}
                    </div>
                  </div>
                  <ArrowRight className="h-3.5 w-3.5 shrink-0 text-[#C86D51] mt-1" />
                </button>
              </li>
            ))}
            {nextTasks.length === 0 && (
              <li className="rounded-xl bg-[#E8F0ED] p-4 text-center text-[13px] text-[#3A6B5C]">
                All P1 focus actions completed! Great momentum.
              </li>
            )}
          </ul>
        </div>
      </div>
    </div>
  );
};
