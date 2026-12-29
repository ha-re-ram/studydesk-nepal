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
    (sum, l) =>
      sum +
      (l.techHours || 0) +
      (l.practicalHours || 0) +
      (l.gkIqHours || 0) +
      (l.revisionHours || 0),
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
  const paidBudget = budgetItems
    .filter((b) => b.paid)
    .reduce((sum, b) => sum + b.unitCost * b.qty, 0);

  const nextTasks = checklists.filter((c) => !c.completed && c.priority === 'P1').slice(0, 5);

  return (
    <div className="space-y-6 animate-paper-turn">
      {/* Calm editorial masthead — one clear primary action + quiet secondary links */}
      <section className="desk-sheet rounded-2xl p-4 sm:p-6">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0 max-w-xl">
            <h2 className="font-serif text-[29px] font-semibold tracking-tight text-[#2B2D2F] leading-[1.18]">
              StudyDesk Master Overview
            </h2>
            <p className="mt-2 text-[14px] leading-relaxed text-[#5C5F62]">
              A quiet, daylight workspace for B.Tech CSE preparation across NEC Licensure, Lok Sewa, NTC, NRB, commercial banks, and tech roles.
            </p>
            <div className="mt-5 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => onNavigate('practice')}
                className="inline-flex items-center gap-2 rounded-xl bg-[#3A6B5C] px-4 py-2.5 text-[13px] font-medium text-[#FAF7F2] shadow-[0_2px_8px_rgba(58,107,92,0.22)] transition-all hover:bg-[#315C4F] active:scale-[0.99] cursor-pointer"
              >
                Start Practice Quiz &amp; Lab
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() =>
                  onNavigate(
                    lastOpenedNote?.sectionId ?? 'plan90',
                    lastOpenedNote?.tabId ?? 'summary'
                  )
                }
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#DDD6C7] bg-[#FAF7F2] px-3.5 py-2 text-[12.5px] font-medium text-[#2B2D2F] transition-colors hover:border-[#C8BFA9] hover:bg-[#F5F0E8] cursor-pointer"
              >
                <BookOpen className="h-3.5 w-3.5 text-[#C86D51]" />
                Resume: {lastOpenedNote?.title ? lastOpenedNote.title.slice(0, 24) : '90-Day Plan'}
              </button>
              <button
                type="button"
                onClick={() => onNavigate('plan90')}
                className="text-[12.5px] font-medium text-[#66696C] underline-offset-4 hover:text-[#2B2D2F] hover:underline cursor-pointer"
              >
                90-day routine
              </button>
            </div>
          </div>

          <div className="flex items-center gap-4 border-t border-[#EBE5D9] pt-4 sm:border-t-0 sm:border-l sm:pt-0 sm:pl-6 shrink-0">
            <ProgressRing value={overallReadiness} size={86} strokeWidth={6.5} sublabel="ready" />
            <div className="text-[12px] leading-snug">
              <div className="font-semibold text-[#2B2D2F]">Overall Readiness</div>
              <div className="mt-1 text-[#5C5F62]">
                <span className="font-mono font-semibold tabular-nums text-[#3A6B5C]">
                  {doneChecks}
                </span>{' '}
                of {totalChecks} items
              </div>
              <div className="mt-0.5 text-[11px] text-[#8A857C]">Updates live on every tick</div>
            </div>
          </div>
        </div>

        {/* Integrated KPI ledger bar — single calm band instead of 4 separate floating boxes */}
        <div className="mt-6 grid grid-cols-2 gap-y-4 gap-x-6 border-t border-[#EBE5D9] pt-4 sm:grid-cols-4">
          <div>
            <div className="flex items-center gap-1.5 text-[11.5px] text-[#7A756C]">
              <TrendingUp className="h-3.5 w-3.5 text-[#C86D51]" />
              90-Day Plan
            </div>
            <div className="mt-1 font-serif text-[25px] font-semibold tabular-nums leading-none text-[#2B2D2F]">
              {sectionProgress.plan90}%
            </div>
            <div className="mt-2 h-1 w-full overflow-hidden rounded-full bg-[#EBE5D9]">
              <div
                className="h-full rounded-full bg-[#C86D51] transition-all duration-500"
                style={{ width: `${sectionProgress.plan90}%` }}
              />
            </div>
          </div>

          <div>
            <div className="flex items-center gap-1.5 text-[11.5px] text-[#7A756C]">
              <Clock className="h-3.5 w-3.5 text-[#3A6B5C]" />
              Study Hours
            </div>
            <div className="mt-1 font-serif text-[25px] font-semibold tabular-nums leading-none text-[#2B2D2F]">
              {totalHours.toFixed(1)}
              <span className="ml-0.5 font-sans text-[12px] font-normal text-[#8A857C]">hrs</span>
            </div>
            <div className="mt-1.5 text-[11.5px] text-[#7A756C]">{totalMcqs} MCQs solved</div>
          </div>

          <div>
            <div className="flex items-center gap-1.5 text-[11.5px] text-[#7A756C]">
              <CheckCircle2 className="h-3.5 w-3.5 text-[#3A6B5C]" />
              Avg Mock Score
            </div>
            <div className="mt-1 font-serif text-[25px] font-semibold tabular-nums leading-none text-[#2B2D2F]">
              {mockTests.length ? `${avgMockPct}%` : '—'}
            </div>
            <div className="mt-1.5 text-[11.5px] text-[#3A6B5C]">
              {avgMockPct >= 50 ? 'Above NEC 50% cutoff' : 'Target ≥50% for NEC'}
            </div>
          </div>

          <div>
            <div className="flex items-center gap-1.5 text-[11.5px] text-[#7A756C]">
              <FileCheck2 className="h-3.5 w-3.5 text-[#C86D51]" />
              Transition Budget
            </div>
            <div className="mt-1 font-serif text-[23px] font-semibold tabular-nums leading-none text-[#2B2D2F]">
              NPR {totalBudget.toLocaleString()}
            </div>
            <div className="mt-1.5 text-[11.5px] text-[#7A756C]">
              {paidBudget.toLocaleString()} paid so far
            </div>
          </div>
        </div>
      </section>

      {/* Clean hairline-ruled Section Progress Ledger */}
      <section className="desk-sheet rounded-2xl px-5 py-4">
        <div className="flex items-baseline justify-between gap-2 pb-2">
          <h3 className="font-serif text-[18px] font-semibold text-[#2B2D2F]">
            Section Readiness
          </h3>
          <span className="text-[11.5px] text-[#8A857C]">Click any track to open</span>
        </div>
        <div className="grid grid-cols-1 gap-x-8 sm:grid-cols-2">
          {(['syllabus', 'practice', 'plan90', 'gateways', 'roadmap', 'budget'] as SectionId[]).map(
            (id) => {
              const pct = sectionProgress[id] ?? 0;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => onNavigate(id)}
                  className="group flex flex-col border-t border-[#EBE5D9] py-3 text-left transition-colors hover:bg-[#F7F3EC]/70 -mx-2 px-2 rounded-lg cursor-pointer"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[13.5px] font-medium text-[#2B2D2F] group-hover:text-[#C86D51] transition-colors">
                      {SECTION_META[id].label}
                    </span>
                    <span className="font-mono text-[12px] font-semibold tabular-nums text-[#3A6B5C]">
                      {pct}%
                    </span>
                  </div>
                  <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-[#EBE5D9]">
                    <div
                      className="h-full rounded-full bg-[#3A6B5C] transition-all duration-500"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </button>
              );
            }
          )}
        </div>
      </section>

      {/* Two-column printed journal lists: Upcoming Windows + Next P1 Actions */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
        <section className="desk-sheet rounded-2xl px-5 py-4">
          <div className="flex items-center justify-between pb-2">
            <h3 className="flex items-center gap-2 font-serif text-[18px] font-semibold text-[#2B2D2F]">
              <CalendarClock className="h-4 w-4 text-[#C86D51]" />
              Key Exam &amp; Filing Windows
            </h3>
            <button
              type="button"
              onClick={() => onNavigate('roadmap')}
              className="text-[12px] font-medium text-[#C86D51] underline-offset-4 hover:underline cursor-pointer"
            >
              Tracker
            </button>
          </div>
          <ul className="desk-ledger">
            {TIMELINE_PHASES.slice(0, 5).map((tp) => (
              <li key={tp.id} className="flex items-start justify-between gap-3 py-2.5">
                <div className="min-w-0">
                  <div className="text-[13px] font-medium text-[#2B2D2F] leading-snug">
                    {tp.milestone}
                  </div>
                  <div className="mt-0.5 text-[11.5px] text-[#7A756C]">{tp.window}</div>
                </div>
                <span className="shrink-0 font-mono text-[10.5px] font-medium text-[#66696C] bg-[#F1EFEA] px-2 py-0.5 rounded">
                  {tp.phase}
                </span>
              </li>
            ))}
          </ul>
        </section>

        <section className="desk-sheet rounded-2xl px-5 py-4">
          <div className="pb-2">
            <h3 className="font-serif text-[18px] font-semibold text-[#2B2D2F]">
              Next Priority Actions
            </h3>
            <p className="text-[12px] text-[#7A756C]">
              Unchecked P1 items across your syllabus, docs &amp; study plan.
            </p>
          </div>
          <div className="desk-ledger">
            {nextTasks.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => onNavigate(t.sectionId)}
                className="group flex w-full items-start justify-between gap-3 py-2.5 text-left transition-colors hover:text-[#C86D51] cursor-pointer"
              >
                <div className="min-w-0">
                  <div className="truncate text-[13px] font-medium text-[#2B2D2F] group-hover:text-[#C86D51] transition-colors">
                    {t.title}
                  </div>
                  <div className="mt-0.5 text-[11px] text-[#8A857C]">
                    {SECTION_META[t.sectionId].shortLabel}
                  </div>
                </div>
                <ArrowRight className="mt-1 h-3.5 w-3.5 shrink-0 text-[#B0A899] group-hover:translate-x-0.5 group-hover:text-[#C86D51] transition-all" />
              </button>
            ))}
            {nextTasks.length === 0 && (
              <div className="rounded-xl bg-[#E8F0ED] p-4 text-center text-[13px] text-[#3A6B5C]">
                All P1 focus actions completed! Great momentum.
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  );
};
