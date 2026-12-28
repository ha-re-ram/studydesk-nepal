import React, { useMemo, useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import type { ChecklistItem, MockTestEntry, StudyLogEntry } from '../../types';
import { STUDY_PHASES } from '../../data/referenceData';
import { db, toggleChecklistItem } from '../../db/database';
import { InkCheckbox } from '../InkCheckbox';

interface Plan90SectionProps {
  items: ChecklistItem[];
  studyLogs: StudyLogEntry[];
  mockTests: MockTestEntry[];
  progress: number;
}

export const Plan90Section: React.FC<Plan90SectionProps> = ({
  items,
  studyLogs,
  mockTests,
  progress,
}) => {
  const [subTab, setSubTab] = useState<'plan' | 'logs' | 'mocks'>('plan');

  // Study log form
  const [techH, setTechH] = useState('2.5');
  const [pracH, setPracH] = useState('1.0');
  const [gkH, setGkH] = useState('1.0');
  const [revH, setRevH] = useState('0');
  const [mcqs, setMcqs] = useState('25');

  // Mock test form
  const [mockExam, setMockExam] = useState('NEC License (No Neg. Mark)');
  const [mockTotal, setMockTotal] = useState('100');
  const [mockCorrect, setMockCorrect] = useState('65');
  const [mockWrong, setMockWrong] = useState('0');
  const [mockWeak, setMockWeak] = useState('');

  const grouped = useMemo(() => {
    const map = new Map<string, ChecklistItem[]>();
    for (const item of items) {
      const list = map.get(item.category) ?? [];
      list.push(item);
      map.set(item.category, list);
    }
    return Array.from(map.entries());
  }, [items]);

  const handleAddLog = async (e: React.FormEvent) => {
    e.preventDefault();
    const nextDay = studyLogs.length ? Math.max(...studyLogs.map((l) => l.dayNumber)) + 1 : 1;
    await db.studyLogs.put({
      id: `log-${Date.now()}`,
      dayNumber: nextDay,
      date: new Date().toISOString().slice(0, 10),
      techHours: Number(techH) || 0,
      practicalHours: Number(pracH) || 0,
      gkIqHours: Number(gkH) || 0,
      revisionHours: Number(revH) || 0,
      mcqsSolved: Number(mcqs) || 0,
      updatedAt: new Date().toISOString(),
    });
  };

  const handleAddMock = async (e: React.FormEvent) => {
    e.preventDefault();
    const nextNum = mockTests.length ? Math.max(...mockTests.map((m) => m.mockNumber)) + 1 : 1;
    await db.mockTests.put({
      id: `mock-${Date.now()}`,
      mockNumber: nextNum,
      date: new Date().toISOString().slice(0, 10),
      targetExam: mockExam,
      totalMarks: Number(mockTotal) || 100,
      correctMarks: Number(mockCorrect) || 0,
      wrongAnswers: Number(mockWrong) || 0,
      weakChapters: mockWeak.trim() || '—',
      updatedAt: new Date().toISOString(),
    });
    setMockWeak('');
  };

  return (
    <div className="space-y-5 animate-paper-turn">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="font-serif text-[25px] font-semibold text-[#2B2D2F] leading-tight">
            90-Day Study Plan (Weeks 1–12)
          </h2>
          <p className="mt-0.5 text-[13px] text-[#66696C]">
            Calm 4.5 hours/day structure: 2.5h tech • 1.0h practical/writing • 1.0h GK &amp; IQ.
          </p>
        </div>
        <div className="rounded-xl border border-[#E5DFD3] bg-[#FCF9F4] px-3 py-1.5 text-[12px] font-medium text-[#3A6B5C]">
          Plan Complete: <span className="font-mono font-semibold">{progress}%</span>
        </div>
      </div>

      {/* Sub-tabs */}
      <div className="inline-flex rounded-xl border border-[#E5DFD3] bg-[#F1EFEA] p-1">
        {(
          [
            { id: 'plan', label: 'Weeks 1–12 Plan' },
            { id: 'logs', label: `Study Log (${studyLogs.length})` },
            { id: 'mocks', label: `Mock Tests (${mockTests.length})` },
          ] as const
        ).map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setSubTab(t.id)}
            className={`rounded-lg px-3 py-1.5 text-[12px] font-medium transition-colors cursor-pointer ${
              subTab === t.id
                ? 'bg-[#FAF7F2] text-[#2B2D2F] shadow-xs'
                : 'text-[#66696C] hover:text-[#2B2D2F]'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {subTab === 'plan' && (
        <div className="space-y-4">
          {grouped.map(([category, groupItems], idx) => {
            const done = groupItems.filter((i) => i.completed).length;
            const pct = Math.round((done / groupItems.length) * 100);
            const meta = STUDY_PHASES[idx];
            return (
              <div
                key={category}
                className="rounded-2xl border border-[#E5DFD3] bg-[#FCF9F4] p-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="text-[14px] font-semibold text-[#2B2D2F]">{category}</h3>
                    {meta && (
                      <p className="text-[11.5px] text-[#7A756C]">
                        Milestone: {meta.milestone}
                      </p>
                    )}
                  </div>
                  <span className="font-mono text-[12px] font-semibold text-[#3A6B5C]">
                    {done}/{groupItems.length} ({pct}%)
                  </span>
                </div>
                <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-[#EAE4D9]">
                  <div
                    className="h-full rounded-full bg-[#3A6B5C] transition-all duration-500"
                    style={{ width: `${pct}%` }}
                  />
                </div>
                <div className="mt-3 space-y-2">
                  {groupItems.map((item) => (
                    <InkCheckbox
                      key={item.id}
                      checked={item.completed}
                      onToggle={() => void toggleChecklistItem(item.id)}
                      title={item.title}
                      subtitle={item.subtitle}
                      priority={item.priority}
                    />
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {subTab === 'logs' && (
        <div className="space-y-4">
          <form
            onSubmit={handleAddLog}
            className="rounded-2xl border border-[#E5DFD3] bg-[#FCF9F4] p-4"
          >
            <h3 className="text-[13.5px] font-semibold text-[#2B2D2F] mb-3">
              Log Today&apos;s Study Hours
            </h3>
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-5">
              <label className="text-[11px] text-[#7A756C]">
                Tech (hrs)
                <input
                  type="number"
                  step="0.5"
                  min="0"
                  value={techH}
                  onChange={(e) => setTechH(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-[#DCD5C7] bg-[#FAF7F2] px-2.5 py-1.5 font-mono text-[12.5px] text-[#2B2D2F]"
                />
              </label>
              <label className="text-[11px] text-[#7A756C]">
                Practical (hrs)
                <input
                  type="number"
                  step="0.5"
                  min="0"
                  value={pracH}
                  onChange={(e) => setPracH(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-[#DCD5C7] bg-[#FAF7F2] px-2.5 py-1.5 font-mono text-[12.5px] text-[#2B2D2F]"
                />
              </label>
              <label className="text-[11px] text-[#7A756C]">
                GK &amp; IQ (hrs)
                <input
                  type="number"
                  step="0.5"
                  min="0"
                  value={gkH}
                  onChange={(e) => setGkH(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-[#DCD5C7] bg-[#FAF7F2] px-2.5 py-1.5 font-mono text-[12.5px] text-[#2B2D2F]"
                />
              </label>
              <label className="text-[11px] text-[#7A756C]">
                Revision (hrs)
                <input
                  type="number"
                  step="0.5"
                  min="0"
                  value={revH}
                  onChange={(e) => setRevH(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-[#DCD5C7] bg-[#FAF7F2] px-2.5 py-1.5 font-mono text-[12.5px] text-[#2B2D2F]"
                />
              </label>
              <label className="text-[11px] text-[#7A756C]">
                MCQs Solved
                <input
                  type="number"
                  min="0"
                  value={mcqs}
                  onChange={(e) => setMcqs(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-[#DCD5C7] bg-[#FAF7F2] px-2.5 py-1.5 font-mono text-[12.5px] text-[#2B2D2F]"
                />
              </label>
            </div>
            <button
              type="submit"
              className="mt-3 inline-flex items-center gap-1.5 rounded-xl bg-[#3A6B5C] px-3.5 py-2 text-[12.5px] font-medium text-[#FAF7F2] hover:bg-[#315C4F] cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" />
              Add Day Log
            </button>
          </form>

          <div className="overflow-x-auto rounded-2xl border border-[#E5DFD3] bg-[#FCF9F4]">
            <table className="w-full text-left text-[12.5px]">
              <thead className="border-b border-[#E5DFD3] bg-[#F5F0E8] text-[11px] text-[#66696C]">
                <tr>
                  <th className="px-3 py-2.5">Day</th>
                  <th className="px-3 py-2.5">Date</th>
                  <th className="px-3 py-2.5">Total Hrs</th>
                  <th className="px-3 py-2.5">MCQs</th>
                  <th className="px-3 py-2.5">Status (4.5h Goal)</th>
                  <th className="px-3 py-2.5" />
                </tr>
              </thead>
              <tbody className="divide-y divide-[#ECE6DB]">
                {[...studyLogs].sort((a, b) => b.dayNumber - a.dayNumber).map((log) => {
                  const total =
                    (log.techHours || 0) +
                    (log.practicalHours || 0) +
                    (log.gkIqHours || 0) +
                    (log.revisionHours || 0);
                  const met = total >= 4.5;
                  return (
                    <tr key={log.id}>
                      <td className="px-3 py-2 font-mono font-medium">Day {log.dayNumber}</td>
                      <td className="px-3 py-2 text-[#66696C]">{log.date}</td>
                      <td className="px-3 py-2 font-mono font-semibold">{total.toFixed(1)}h</td>
                      <td className="px-3 py-2 font-mono">{log.mcqsSolved}</td>
                      <td className="px-3 py-2">
                        <span
                          className={`rounded-md px-2 py-0.5 text-[11px] font-medium ${
                            met
                              ? 'bg-[#E8F0ED] text-[#3A6B5C]'
                              : 'bg-[#F9EBE6] text-[#A65339]'
                          }`}
                        >
                          {met ? 'Goal Met' : `${Math.round((total / 4.5) * 100)}%`}
                        </span>
                      </td>
                      <td className="px-3 py-2 text-right">
                        <button
                          type="button"
                          onClick={() => void db.studyLogs.delete(log.id)}
                          className="rounded p-1 text-[#8A857C] hover:bg-[#F9EBE6] hover:text-[#A65339] cursor-pointer"
                          aria-label="Delete log"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {subTab === 'mocks' && (
        <div className="space-y-4">
          <form
            onSubmit={handleAddMock}
            className="rounded-2xl border border-[#E5DFD3] bg-[#FCF9F4] p-4"
          >
            <h3 className="text-[13.5px] font-semibold text-[#2B2D2F] mb-3">
              Add Mock Test Result (Auto-calculates NEC &amp; PSC 20% neg.)
            </h3>
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              <label className="text-[11px] text-[#7A756C]">
                Target Exam
                <select
                  value={mockExam}
                  onChange={(e) => setMockExam(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-[#DCD5C7] bg-[#FAF7F2] px-2.5 py-1.5 text-[12.5px] text-[#2B2D2F]"
                >
                  <option>NEC License (No Neg. Mark)</option>
                  <option>Lok Sewa Paper 1 (20% Neg.)</option>
                  <option>Sakha Adhikrit Stage I (20% Neg.)</option>
                  <option>NRB IT Pre-test (20% Neg.)</option>
                </select>
              </label>
              <label className="text-[11px] text-[#7A756C]">
                Weak Chapters to Revise
                <input
                  value={mockWeak}
                  onChange={(e) => setMockWeak(e.target.value)}
                  placeholder="e.g., CIDR, AVL rotations, ETA 2063"
                  className="mt-1 w-full rounded-lg border border-[#DCD5C7] bg-[#FAF7F2] px-2.5 py-1.5 text-[12.5px] text-[#2B2D2F]"
                />
              </label>
            </div>
            <div className="mt-2.5 grid grid-cols-3 gap-2.5">
              <label className="text-[11px] text-[#7A756C]">
                Total Marks
                <input
                  type="number"
                  value={mockTotal}
                  onChange={(e) => setMockTotal(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-[#DCD5C7] bg-[#FAF7F2] px-2.5 py-1.5 font-mono text-[12.5px]"
                />
              </label>
              <label className="text-[11px] text-[#7A756C]">
                Correct Marks
                <input
                  type="number"
                  value={mockCorrect}
                  onChange={(e) => setMockCorrect(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-[#DCD5C7] bg-[#FAF7F2] px-2.5 py-1.5 font-mono text-[12.5px]"
                />
              </label>
              <label className="text-[11px] text-[#7A756C]">
                Wrong MCQs
                <input
                  type="number"
                  value={mockWrong}
                  onChange={(e) => setMockWrong(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-[#DCD5C7] bg-[#FAF7F2] px-2.5 py-1.5 font-mono text-[12.5px]"
                />
              </label>
            </div>
            <button
              type="submit"
              className="mt-3 inline-flex items-center gap-1.5 rounded-xl bg-[#3A6B5C] px-3.5 py-2 text-[12.5px] font-medium text-[#FAF7F2] hover:bg-[#315C4F] cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" />
              Record Mock Score
            </button>
          </form>

          <div className="space-y-2">
            {[...mockTests].sort((a, b) => b.mockNumber - a.mockNumber).map((m) => {
              const isNec = m.targetExam.toLowerCase().includes('nec');
              const net = isNec ? m.correctMarks : m.correctMarks - m.wrongAnswers * 0.2;
              const pct = m.totalMarks > 0 ? (net / m.totalMarks) * 100 : 0;
              const pass = pct >= (isNec ? 50 : 40);
              return (
                <div
                  key={m.id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#E5DFD3] bg-[#FCF9F4] p-3.5"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-[12px] font-semibold text-[#8A857C]">
                        Mock #{m.mockNumber}
                      </span>
                      <span className="text-[13.5px] font-semibold text-[#2B2D2F]">
                        {m.targetExam}
                      </span>
                    </div>
                    <div className="mt-0.5 text-[12px] text-[#66696C]">
                      {m.date} • Weak areas: {m.weakChapters}
                    </div>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <div className="text-right">
                      <div className="font-mono text-[15px] font-semibold text-[#2B2D2F]">
                        {pct.toFixed(1)}%
                      </div>
                      <span
                        className={`rounded-md px-1.5 py-0.2 text-[10.5px] font-semibold ${
                          pass
                            ? 'bg-[#E8F0ED] text-[#3A6B5C]'
                            : 'bg-[#F9EBE6] text-[#A65339]'
                        }`}
                      >
                        {pass ? 'PASS' : 'REVISE'}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => void db.mockTests.delete(m.id)}
                      className="rounded p-1 text-[#8A857C] hover:bg-[#F9EBE6] hover:text-[#A65339] cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
