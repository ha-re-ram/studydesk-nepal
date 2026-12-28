import React, { useEffect, useMemo, useRef, useState } from 'react';
import { BookOpen, CheckSquare, Compass, Globe2, Search, X } from 'lucide-react';
import type { ChecklistItem, NotebookPage, SectionId, NoteTabId } from '../types';
import { CAREER_ROLES, SECTION_META, VERIFIED_PORTALS } from '../data/referenceData';

interface GlobalSearchModalProps {
  open: boolean;
  onClose: () => void;
  checklists: ChecklistItem[];
  notes: NotebookPage[];
  onJump: (section: SectionId, noteTab?: NoteTabId) => void;
}

interface SearchHit {
  id: string;
  kind: 'Checklist' | 'Notebook' | 'Portal' | 'Career';
  title: string;
  subtitle: string;
  section: SectionId;
  noteTab?: NoteTabId;
}

export const GlobalSearchModal: React.FC<GlobalSearchModalProps> = ({
  open,
  onClose,
  checklists,
  notes,
  onJump,
}) => {
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) {
      setQuery('');
      window.setTimeout(() => inputRef.current?.focus(), 40);
    }
  }, [open]);

  const hits = useMemo<SearchHit[]>(() => {
    const q = query.trim().toLowerCase();
    const list: SearchHit[] = [];

    for (const item of checklists) {
      const hay = `${item.title} ${item.subtitle ?? ''} ${item.category}`.toLowerCase();
      if (!q || hay.includes(q)) {
        list.push({
          id: `c-${item.id}`,
          kind: 'Checklist',
          title: item.title,
          subtitle: `${SECTION_META[item.sectionId].shortLabel} • ${item.category}`,
          section: item.sectionId,
        });
      }
    }

    for (const n of notes) {
      const hay = `${n.title} ${n.plainText} ${n.sectionId} ${n.tabId}`.toLowerCase();
      if (!q || hay.includes(q)) {
        list.push({
          id: `n-${n.id}`,
          kind: 'Notebook',
          title: n.title || `${SECTION_META[n.sectionId].shortLabel} note`,
          subtitle: `${SECTION_META[n.sectionId].shortLabel} • ${n.tabId} page`,
          section: n.sectionId,
          noteTab: n.tabId,
        });
      }
    }

    for (const p of VERIFIED_PORTALS) {
      const hay = `${p.org} ${p.purpose} ${p.url} ${p.notes}`.toLowerCase();
      if (q && hay.includes(q)) {
        list.push({
          id: `p-${p.id}`,
          kind: 'Portal',
          title: p.org,
          subtitle: p.purpose,
          section: 'gateways',
        });
      }
    }

    for (const r of CAREER_ROLES) {
      const hay = `${r.agency} ${r.title} ${r.track} ${r.requirements} ${r.strategy}`.toLowerCase();
      if (q && hay.includes(q)) {
        list.push({
          id: `r-${r.id}`,
          kind: 'Career',
          title: `${r.title} — ${r.agency}`,
          subtitle: `${r.track} • ${r.pay}`,
          section: 'roadmap',
        });
      }
    }

    return list.slice(0, 24);
  }, [query, checklists, notes]);

  if (!open) return null;

  const iconFor = (kind: SearchHit['kind']) => {
    switch (kind) {
      case 'Checklist':
        return <CheckSquare className="h-4 w-4 text-[#3A6B5C]" />;
      case 'Notebook':
        return <BookOpen className="h-4 w-4 text-[#C86D51]" />;
      case 'Portal':
        return <Globe2 className="h-4 w-4 text-[#5C5F62]" />;
      case 'Career':
        return <Compass className="h-4 w-4 text-[#5C5F62]" />;
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center px-4 pt-[12vh]">
      <div className="fixed inset-0 bg-[#2B2D2F]/35 backdrop-blur-[2px]" onClick={onClose} />
      <div className="relative z-10 w-full max-w-xl overflow-hidden rounded-2xl border border-[#DFD8CA] bg-[#FAF7F2] shadow-2xl animate-paper-turn">
        <div className="flex items-center gap-2.5 border-b border-[#E5DFD3] px-4 py-3">
          <Search className="h-4 w-4 text-[#8A857C]" />
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Jump to any syllabus topic, note, formula, portal, or checklist…"
            className="w-full bg-transparent text-[14px] text-[#2B2D2F] placeholder:text-[#9A9488] outline-none"
          />
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1 text-[#8A857C] hover:bg-[#EFECE4] hover:text-[#2B2D2F] cursor-pointer"
            aria-label="Close search"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="max-h-[55vh] overflow-y-auto p-2">
          {hits.length === 0 ? (
            <div className="px-4 py-10 text-center text-[13px] text-[#8A857C]">
              No matching notes or items for &ldquo;{query}&rdquo;. Try searching &ldquo;UGC&rdquo;, &ldquo;DBMS&rdquo;, &ldquo;NRB&rdquo;, or &ldquo;Madhesi&rdquo;.
            </div>
          ) : (
            <ul className="space-y-0.5">
              {hits.map((hit) => (
                <li key={hit.id}>
                  <button
                    type="button"
                    onClick={() => {
                      onJump(hit.section, hit.noteTab);
                      onClose();
                    }}
                    className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left hover:bg-[#F1EFEA] transition-colors cursor-pointer"
                  >
                    <div className="shrink-0">{iconFor(hit.kind)}</div>
                    <div className="min-w-0 flex-1">
                      <div className="truncate text-[13.5px] font-medium text-[#2B2D2F]">
                        {hit.title}
                      </div>
                      <div className="truncate text-[11.5px] text-[#7A756C]">
                        {hit.subtitle}
                      </div>
                    </div>
                    <span className="shrink-0 rounded-md bg-[#EFECE4] px-1.5 py-0.5 text-[10.5px] font-medium text-[#66696C]">
                      {hit.kind}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
};
