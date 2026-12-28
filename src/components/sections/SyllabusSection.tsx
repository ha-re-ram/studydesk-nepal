import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  Plus,
} from 'lucide-react';
import type { ChecklistItem } from '../../types';
import { PRIORITY_RESOURCES, SYLLABUS_DETAILS } from '../../data/syllabusData';
import { addChecklistItem, toggleChecklistItem } from '../../db/database';
import { InkCheckbox } from '../InkCheckbox';

interface SyllabusSectionProps {
  items: ChecklistItem[];
  progress: number;
  onOpenPractice: () => void;
}

const CATEGORIES = [
  'All',
  'NEC Computer Engineering (10 × 10 Marks)',
  'Lok Sewa Computer Engineer & Officer (Paper 1 & 2)',
  'Sakha Adhikrit (Stage I & II)',
];

export const SyllabusSection: React.FC<SyllabusSectionProps> = ({
  items,
  progress,
  onOpenPractice,
}) => {
  const [viewMode, setViewMode] = useState<'chapters' | 'resources'>('chapters');
  const [selectedCat, setSelectedCat] = useState('All');
  const [expandedId, setExpandedId] = useState<string | null>('nec-05');
  const [newTopic, setNewTopic] = useState('');

  const grouped = useMemo(() => {
    const map = new Map<string, ChecklistItem[]>();
    for (const item of items) {
      if (selectedCat !== 'All' && item.category !== selectedCat) continue;
      const list = map.get(item.category) ?? [];
      list.push(item);
      map.set(item.category, list);
    }
    return Array.from(map.entries());
  }, [items, selectedCat]);

  const handleAddTopic = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTopic.trim()) return;
    const cat = selectedCat === 'All' ? CATEGORIES[1] : selectedCat;
    await addChecklistItem({
      sectionId: 'syllabus',
      category: cat,
      title: newTopic.trim(),
      completed: false,
      priority: 'P2',
      orderIndex: items.length + 1,
    });
    setNewTopic('');
  };

  return (
    <div className="space-y-5 animate-paper-turn">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="font-serif text-[25px] font-semibold text-[#2B2D2F] leading-tight">
            Syllabus, Study Material &amp; Booklist
          </h2>
          <p className="mt-0.5 text-[13px] text-[#66696C]">
            Expand any chapter for full scope, theorems, numericals, textbooks &amp; exam strategy.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <div className="rounded-xl border border-[#E5DFD3] bg-[#FCF9F4] px-3 py-1.5 text-[12px] font-medium text-[#3A6B5C]">
            Covered: <span className="font-mono font-semibold">{progress}%</span>
          </div>
          <button
            type="button"
            onClick={onOpenPractice}
            className="inline-flex items-center gap-1 rounded-xl bg-[#C86D51] px-3 py-1.5 text-[12px] font-medium text-[#FAF7F2] hover:bg-[#B45E44] transition-colors cursor-pointer"
          >
            Practice Lab
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Mode toggle */}
      <div className="inline-flex rounded-xl border border-[#E5DFD3] bg-[#F1EFEA] p-1">
        <button
          type="button"
          onClick={() => setViewMode('chapters')}
          className={`rounded-lg px-3 py-1.5 text-[12px] font-medium transition-colors cursor-pointer ${
            viewMode === 'chapters' ? 'bg-[#FAF7F2] text-[#2B2D2F] shadow-xs' : 'text-[#66696C]'
          }`}
        >
          Chapter Study Guides
        </button>
        <button
          type="button"
          onClick={() => setViewMode('resources')}
          className={`rounded-lg px-3 py-1.5 text-[12px] font-medium transition-colors cursor-pointer ${
            viewMode === 'resources' ? 'bg-[#FAF7F2] text-[#2B2D2F] shadow-xs' : 'text-[#66696C]'
          }`}
        >
          Priority Map &amp; Free Labs
        </button>
      </div>

      {viewMode === 'resources' ? (
        <div className="space-y-3">
          {PRIORITY_RESOURCES.map((res) => (
            <div
              key={res.id}
              className="rounded-2xl border border-[#E5DFD3] bg-[#FCF9F4] p-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="font-serif text-[17px] font-semibold text-[#2B2D2F]">
                  {res.subject}
                </h3>
                <span
                  className={`rounded-md px-2 py-0.5 text-[11px] font-semibold ${
                    res.priority.startsWith('P1')
                      ? 'bg-[#F9EBE6] text-[#A65339]'
                      : res.priority.startsWith('P2')
                        ? 'bg-[#E8F0ED] text-[#3A6B5C]'
                        : 'bg-[#EFECE4] text-[#5C5F62]'
                  }`}
                >
                  {res.priority}
                </span>
              </div>
              <div className="mt-0.5 font-mono text-[11.5px] text-[#3A6B5C]">
                Weightage: {res.weightage}
              </div>
              <p className="mt-2 text-[12.5px] leading-relaxed text-[#5C5F62]">{res.topics}</p>
              <div className="mt-3 flex flex-wrap gap-2">
                {res.resources.map((link) => (
                  <a
                    key={link.url}
                    href={link.url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 rounded-lg border border-[#DCD5C7] bg-[#FAF7F2] px-2.5 py-1 text-[11.5px] font-medium text-[#2B2D2F] hover:border-[#C86D51] hover:text-[#C86D51] transition-colors"
                  >
                    {link.label}
                    <ExternalLink className="h-3 w-3" />
                  </a>
                ))}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <>
          {/* Category Filter Pills */}
          <div className="flex flex-wrap gap-1.5">
            {CATEGORIES.map((cat) => {
              const short =
                cat === 'All'
                  ? 'All Exams'
                  : cat.startsWith('NEC')
                    ? 'NEC (10×10)'
                    : cat.startsWith('Lok Sewa')
                      ? 'Lok Sewa CE/CO'
                      : 'Sakha Adhikrit';
              const active = selectedCat === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCat(cat)}
                  className={`rounded-xl border px-3 py-1.5 text-[12px] font-medium transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#2B2D2F] border-[#2B2D2F] text-[#FAF7F2]'
                      : 'bg-[#FCF9F4] border-[#E5DFD3] text-[#5C5F62] hover:border-[#C8BFA9]'
                  }`}
                >
                  {short}
                </button>
              );
            })}
          </div>

          {/* Grouped Chapter Checklists with Expandable Study Guides */}
          <div className="space-y-4">
            {grouped.map(([category, groupItems]) => {
              const done = groupItems.filter((i) => i.completed).length;
              const pct = Math.round((done / groupItems.length) * 100);
              return (
                <div
                  key={category}
                  className="rounded-2xl border border-[#E5DFD3] bg-[#FCF9F4] p-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="font-serif text-[17px] font-semibold text-[#2B2D2F]">
                      {category}
                    </h3>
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
                    {groupItems.map((item) => {
                      const detail = SYLLABUS_DETAILS[item.id];
                      const isExpanded = expandedId === item.id;
                      return (
                        <div key={item.id} className="rounded-xl border border-[#EAE4D9] bg-[#FAF7F2]/60 overflow-hidden">
                          <InkCheckbox
                            checked={item.completed}
                            onToggle={() => void toggleChecklistItem(item.id)}
                            title={item.title}
                            subtitle={item.subtitle}
                            priority={item.priority}
                            rightSlot={
                              detail && (
                                <button
                                  type="button"
                                  onClick={() => setExpandedId(isExpanded ? null : item.id)}
                                  className="inline-flex items-center gap-1 rounded-lg border border-[#DDD6C8] bg-[#F1EFEA] px-2 py-1 text-[11px] font-medium text-[#2B2D2F] hover:border-[#C86D51] cursor-pointer"
                                >
                                  <BookOpen className="h-3 w-3 text-[#C86D51]" />
                                  <span className="hidden sm:inline">{isExpanded ? 'Hide' : 'Study'}</span>
                                  {isExpanded ? <ChevronUp className="h-3 w-3" /> : <ChevronDown className="h-3 w-3" />}
                                </button>
                              )
                            }
                          />

                          {detail && isExpanded && (
                            <div className="border-t border-[#E5DFD3] bg-[#FCF9F4] px-4 py-3.5 text-[12.5px] space-y-2.5 animate-paper-turn">
                              <div className="flex flex-wrap gap-2 text-[11px]">
                                <span className="rounded bg-[#EFECE4] px-2 py-0.5 font-mono text-[#5C5F62]">
                                  {detail.format}
                                </span>
                                <span className="rounded bg-[#E8F0ED] px-2 py-0.5 font-semibold text-[#3A6B5C]">
                                  {detail.marks}
                                </span>
                                <span className="rounded bg-[#F9EBE6] px-2 py-0.5 text-[#A65339]">
                                  {detail.difficulty}
                                </span>
                              </div>
                              <div className="text-[11.5px] text-[#7A756C]">
                                <strong>Pattern:</strong> {detail.pattern}
                              </div>
                              <div>
                                <div className="font-semibold text-[#2B2D2F] mb-1">Core Topics to Master</div>
                                <ul className="list-disc pl-5 space-y-0.5 text-[#4F5255]">
                                  {detail.scope.map((s) => (
                                    <li key={s}>{s}</li>
                                  ))}
                                </ul>
                              </div>
                              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                                <div className="rounded-lg bg-[#F5F0E8] p-2.5">
                                  <div className="text-[11px] font-semibold text-[#3A6B5C]">Key Theorems / Laws</div>
                                  <p className="mt-0.5 text-[12px] text-[#2B2D2F]">{detail.principles}</p>
                                </div>
                                <div className="rounded-lg bg-[#F5F0E8] p-2.5">
                                  <div className="text-[11px] font-semibold text-[#C86D51]">High-Yield Numericals</div>
                                  <p className="mt-0.5 text-[12px] text-[#2B2D2F]">{detail.numericals}</p>
                                </div>
                              </div>
                              <div className="text-[12px] text-[#5C5F62] space-y-1">
                                <div><strong className="text-[#2B2D2F]">Textbooks:</strong> {detail.textbooks}</div>
                                <div><strong className="text-[#2B2D2F]">Nepali Guides:</strong> {detail.nepaliGuides}</div>
                              </div>
                              <div className="rounded-lg border-l-2 border-[#C86D51] bg-[#F9EBE6]/50 px-3 py-2 text-[12px] text-[#2B2D2F]">
                                <strong>Exam Strategy:</strong> {detail.strategy}
                              </div>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Add Custom Subtopic */}
          <form
            onSubmit={handleAddTopic}
            className="flex flex-wrap gap-2 rounded-xl border border-dashed border-[#D5CDBE] bg-[#F5F0E8]/60 p-3"
          >
            <input
              value={newTopic}
              onChange={(e) => setNewTopic(e.target.value)}
              placeholder="Add a custom subtopic or chapter to track…"
              className="min-w-[200px] flex-1 rounded-lg border border-[#DCD5C7] bg-[#FAF7F2] px-3 py-1.5 text-[13px] text-[#2B2D2F] outline-none focus:border-[#C86D51]"
            />
            <button
              type="submit"
              className="inline-flex items-center gap-1 rounded-lg bg-[#3A6B5C] px-3 py-1.5 text-[12.5px] font-medium text-[#FAF7F2] hover:bg-[#315C4F] cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" />
              Add Topic
            </button>
          </form>
        </>
      )}
    </div>
  );
};
