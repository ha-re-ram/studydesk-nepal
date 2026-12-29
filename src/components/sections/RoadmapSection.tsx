import React, { useMemo, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import {
  ArrowUpDown,
  Download,
  ExternalLink,
  Filter,
  Pencil,
  Plus,
  RotateCcw,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import type { CareerRole, ChecklistItem } from '../../types';
import { CAREER_ROLES, TIMELINE_PHASES } from '../../data/referenceData';
import { db, setSetting, toggleChecklistItem } from '../../db/database';
import { InkCheckbox } from '../InkCheckbox';

interface RoadmapSectionProps {
  items: ChecklistItem[];
  progress: number;
}

interface TrackerState {
  appliedIds: string[];
  customRoles: CareerRole[];
  hiddenRoleIds: string[];
  notes: Record<string, string>;
}

const DEFAULT_STATE: TrackerState = {
  appliedIds: [],
  customRoles: [],
  hiddenRoleIds: [],
  notes: {},
};

const TRACKS: Array<'All' | CareerRole['track']> = [
  'All',
  'Govt Tech',
  'Non-Tech Lok Sewa',
  'Govt Banks',
  'Private & Remote',
  'Academia',
];

function requiresNec(role: CareerRole): boolean {
  const txt = role.requirements.toLowerCase();
  if (txt.includes('no nec') || txt.includes('zero ugc')) return false;
  return txt.includes('nec');
}

function parseMinFee(fee: string): number {
  if (fee.toLowerCase().includes('free')) return 0;
  const m = fee.replace(/,/g, '').match(/\d+/);
  return m ? Number(m[0]) : 0;
}

export const RoadmapSection: React.FC<RoadmapSectionProps> = ({ items, progress }) => {
  const stateRow = useLiveQuery(() => db.settings.get('careerTrackerState'), []);
  const state: TrackerState = useMemo(() => {
    const raw = stateRow?.value as Partial<TrackerState> | undefined;
    return {
      appliedIds: Array.isArray(raw?.appliedIds) ? raw.appliedIds : [],
      customRoles: Array.isArray(raw?.customRoles) ? raw.customRoles : [],
      hiddenRoleIds: Array.isArray(raw?.hiddenRoleIds) ? raw.hiddenRoleIds : [],
      notes: raw?.notes && typeof raw.notes === 'object' ? raw.notes : {},
    };
  }, [stateRow]);

  const persistState = async (next: TrackerState) => {
    await setSetting('careerTrackerState', next);
  };

  // Controls matching Germany University Tracker pattern
  const [search, setSearch] = useState('');
  const [track, setTrack] = useState<'All' | CareerRole['track']>('All');
  const [necFilter, setNecFilter] = useState<'all' | 'yes' | 'no'>('all');
  const [appliedFilter, setAppliedFilter] = useState<'all' | 'applied' | 'pending'>('all');
  const [sortBy, setSortBy] = useState<'title' | 'agency' | 'track' | 'fee' | 'applied'>('track');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('asc');
  const [showFilters, setShowFilters] = useState(true);
  const [showTimeline, setShowTimeline] = useState(false);

  // Add / Edit Role Modal
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<CareerRole>({
    id: '',
    track: 'Govt Tech',
    agency: '',
    title: '',
    level: 'Level 7',
    seats: '',
    fee: 'NPR 1,000',
    pay: '',
    requirements: 'UGC Equivalence',
    calendar: '',
    competition: '',
    portal: 'https://psc.gov.np/',
    strategy: '',
  });

  const allRoles = useMemo(() => {
    const merged = [
      ...CAREER_ROLES.filter((r) => !state.hiddenRoleIds.includes(r.id)),
      ...state.customRoles,
    ];
    return merged;
  }, [state.customRoles, state.hiddenRoleIds]);

  const visibleRoles = useMemo(() => {
    const q = search.trim().toLowerCase();
    const filtered = allRoles.filter((r) => {
      if (track !== 'All' && r.track !== track) return false;
      const nec = requiresNec(r);
      if (necFilter === 'yes' && !nec) return false;
      if (necFilter === 'no' && nec) return false;
      const isApplied = state.appliedIds.includes(r.id);
      if (appliedFilter === 'applied' && !isApplied) return false;
      if (appliedFilter === 'pending' && isApplied) return false;
      if (q) {
        const hay = `${r.title} ${r.agency} ${r.track} ${r.pay} ${r.requirements} ${r.calendar} ${r.strategy} ${state.notes[r.id] ?? ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    const sorted = [...filtered].sort((a, b) => {
      let cmp = 0;
      if (sortBy === 'title') cmp = a.title.localeCompare(b.title);
      else if (sortBy === 'agency') cmp = a.agency.localeCompare(b.agency);
      else if (sortBy === 'track') cmp = a.track.localeCompare(b.track);
      else if (sortBy === 'fee') cmp = parseMinFee(a.fee) - parseMinFee(b.fee);
      else if (sortBy === 'applied') {
        cmp =
          Number(state.appliedIds.includes(b.id)) -
          Number(state.appliedIds.includes(a.id));
      }
      return sortDir === 'asc' ? cmp : -cmp;
    });
    return sorted;
  }, [allRoles, track, necFilter, appliedFilter, search, sortBy, sortDir, state.appliedIds, state.notes]);

  // Live KPIs
  const totalCount = allRoles.length;
  const noNecCount = allRoles.filter((r) => !requiresNec(r)).length;
  const necCount = totalCount - noNecCount;
  const appliedCount = allRoles.filter((r) => state.appliedIds.includes(r.id)).length;
  const appliedPct = totalCount ? Math.round((appliedCount / totalCount) * 100) : 0;

  const toggleApplied = async (id: string) => {
    const nextApplied = state.appliedIds.includes(id)
      ? state.appliedIds.filter((x) => x !== id)
      : [...state.appliedIds, id];
    await persistState({ ...state, appliedIds: nextApplied });
  };

  const openAddModal = () => {
    setEditingId(null);
    setForm({
      id: `custom-role-${Date.now()}`,
      track: 'Govt Tech',
      agency: '',
      title: '',
      level: 'Level 7',
      seats: '',
      fee: 'NPR 1,000',
      pay: '',
      requirements: 'B.E./B.Tech + UGC Equivalence',
      calendar: '',
      competition: '',
      portal: 'https://psc.gov.np/',
      strategy: '',
    });
    setModalOpen(true);
  };

  const openEditModal = (r: CareerRole) => {
    setEditingId(r.id);
    setForm({ ...r });
    setModalOpen(true);
  };

  const saveModalRole = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title.trim() || !form.agency.trim()) return;
    if (editingId) {
      const isCustom = state.customRoles.some((c) => c.id === editingId);
      const nextCustom = isCustom
        ? state.customRoles.map((c) => (c.id === editingId ? form : c))
        : [...state.customRoles, form];
      const nextHidden = isCustom
        ? state.hiddenRoleIds
        : [...state.hiddenRoleIds, editingId];
      await persistState({ ...state, customRoles: nextCustom, hiddenRoleIds: nextHidden });
    } else {
      await persistState({ ...state, customRoles: [form, ...state.customRoles] });
    }
    setModalOpen(false);
  };

  const deleteRole = async (id: string) => {
    const isCustom = state.customRoles.some((c) => c.id === id);
    await persistState({
      ...state,
      customRoles: isCustom ? state.customRoles.filter((c) => c.id !== id) : state.customRoles,
      hiddenRoleIds: isCustom ? state.hiddenRoleIds : [...state.hiddenRoleIds, id],
      appliedIds: state.appliedIds.filter((x) => x !== id),
    });
  };

  const resetTracker = async () => {
    await persistState(DEFAULT_STATE);
    setSearch('');
    setTrack('All');
    setNecFilter('all');
    setAppliedFilter('all');
  };

  const exportVisibleCSV = () => {
    const headers = ['Track', 'Agency', 'Position', 'Level', 'Applied', 'NEC Required', 'Fee', 'Pay', 'Calendar', 'Portal'];
    const rows = visibleRoles.map((r) => [
      r.track,
      r.agency,
      r.title,
      r.level,
      state.appliedIds.includes(r.id) ? 'Yes' : 'No',
      requiresNec(r) ? 'Yes' : 'No',
      r.fee,
      r.pay,
      r.calendar,
      r.portal,
    ]);
    const esc = (v: string) => `"${v.replace(/"/g, '""')}"`;
    const csv = [headers.map(esc).join(','), ...rows.map((row) => row.map(esc).join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `studydesk-applications-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(a.href);
  };

  return (
    <div className="space-y-5 animate-paper-turn">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="font-serif text-[25px] font-semibold text-[#2B2D2F] leading-tight">
            Job &amp; Exam Application Tracker
          </h2>
          <p className="mt-0.5 text-[13px] text-[#66696C]">
            Search, filter, sort, mark Applied, add custom vacancies &amp; export visible results — saved privately on your device.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowTimeline((v) => !v)}
          className="rounded-xl border border-[#DCD5C7] bg-[#FCF9F4] px-3 py-1.5 text-[12px] font-medium text-[#3A6B5C] hover:bg-[#E8F0ED] cursor-pointer"
        >
          {showTimeline ? 'Hide' : 'Show'} 2027–28 Milestones ({progress}%)
        </button>
      </div>

      {/* 4-Tile Live Summary KPI Strip (Germany Tracker Pattern) */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="rounded-xl border border-[#E5DFD3] bg-[#FCF9F4] p-3">
          <div className="text-[11px] text-[#7A756C]">Opportunities</div>
          <div className="mt-0.5 font-mono text-[22px] font-semibold text-[#2B2D2F]">{totalCount}</div>
          <div className="text-[11px] text-[#8A857C]">{visibleRoles.length} visible</div>
        </div>
        <div className="rounded-xl border border-[#C6D8D1] bg-[#E8F0ED]/60 p-3">
          <div className="text-[11px] text-[#2F584B]">No NEC Needed</div>
          <div className="mt-0.5 font-mono text-[22px] font-semibold text-[#3A6B5C]">{noNecCount}</div>
          <div className="text-[11px] text-[#3A6B5C]">Apply with UGC / Skills</div>
        </div>
        <div className="rounded-xl border border-[#E8C5B8] bg-[#F9EBE6]/60 p-3">
          <div className="text-[11px] text-[#A65339]">Applied</div>
          <div className="mt-0.5 font-mono text-[22px] font-semibold text-[#C86D51]">{appliedCount}</div>
          <div className="text-[11px] text-[#A65339]">{appliedPct}% complete</div>
        </div>
        <div className="rounded-xl border border-[#E5DFD3] bg-[#FCF9F4] p-3">
          <div className="text-[11px] text-[#7A756C]">NEC Required</div>
          <div className="mt-0.5 font-mono text-[22px] font-semibold text-[#2B2D2F]">{necCount}</div>
          <div className="text-[11px] text-[#8A857C]">Marked Mandatory</div>
        </div>
      </div>

      {/* Collapsible 2027–2028 Chronological Milestones */}
      {showTimeline && (
        <div className="rounded-2xl border border-[#E5DFD3] bg-[#FCF9F4] p-4 space-y-2.5 animate-paper-turn">
          <h3 className="font-serif text-[17px] font-semibold text-[#2B2D2F]">
            Chronological Milestones (Apr 2027 – Apr 2028)
          </h3>
          <div className="space-y-2">
            {items.map((item, idx) => {
              const detail = TIMELINE_PHASES[idx];
              return (
                <InkCheckbox
                  key={item.id}
                  checked={item.completed}
                  onToggle={() => void toggleChecklistItem(item.id)}
                  title={item.title}
                  subtitle={detail ? `Avoid: ${detail.pitfall} • Est: ${detail.cost}` : undefined}
                  priority={item.priority}
                />
              );
            })}
          </div>
        </div>
      )}

      {/* Live Controls Card */}
      <div className="rounded-2xl border border-[#E5DFD3] bg-[#FCF9F4] p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="font-serif text-[17px] font-semibold text-[#2B2D2F]">
            Find and manage applications
          </h3>
          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={openAddModal}
              className="inline-flex items-center gap-1 rounded-xl bg-[#3A6B5C] px-3 py-1.5 text-[12px] font-medium text-[#FAF7F2] hover:bg-[#315C4F] cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" /> Add opportunity
            </button>
            <button
              type="button"
              onClick={exportVisibleCSV}
              className="inline-flex items-center gap-1 rounded-xl border border-[#DCD5C7] bg-[#F1EFEA] px-3 py-1.5 text-[12px] font-medium text-[#2B2D2F] hover:bg-[#E7E2D8] cursor-pointer"
            >
              <Download className="h-3.5 w-3.5" /> Download CSV
            </button>
            <button
              type="button"
              onClick={() => void resetTracker()}
              className="inline-flex items-center gap-1 rounded-xl border border-[#E8C5B8] bg-[#F9EBE6]/70 px-2.5 py-1.5 text-[12px] font-medium text-[#A65339] hover:bg-[#F9EBE6] cursor-pointer"
              title="Reset personal edits & Applied marks"
            >
              <RotateCcw className="h-3.5 w-3.5" /> Reset
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-2 sm:grid-cols-[minmax(0,1fr)_auto_auto_auto]">
          <div className="flex items-center gap-2 rounded-xl border border-[#DCD5C7] bg-[#FAF7F2] px-3 py-1.5">
            <Search className="h-3.5 w-3.5 text-[#8A857C]" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search agency, role, salary, portal, calendar…"
              className="w-full bg-transparent text-[12.5px] text-[#2B2D2F] outline-none"
            />
          </div>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
            className="rounded-xl border border-[#DCD5C7] bg-[#FAF7F2] px-2.5 py-1.5 text-[12px]"
          >
            <option value="track">Sort: Track</option>
            <option value="agency">Sort: Agency</option>
            <option value="title">Sort: Position</option>
            <option value="fee">Sort: Fee</option>
            <option value="applied">Sort: Applied</option>
          </select>
          <button
            type="button"
            onClick={() => setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'))}
            className="inline-flex items-center justify-center gap-1 rounded-xl border border-[#DCD5C7] bg-[#FAF7F2] px-2.5 py-1.5 text-[12px] cursor-pointer"
          >
            <ArrowUpDown className="h-3.5 w-3.5 text-[#7A756C]" />
            {sortDir === 'asc' ? 'A–Z' : 'Z–A'}
          </button>
          <button
            type="button"
            onClick={() => setShowFilters((f) => !f)}
            className="inline-flex items-center justify-center gap-1 rounded-xl border border-[#DCD5C7] bg-[#F1EFEA] px-2.5 py-1.5 text-[12px] font-medium cursor-pointer"
          >
            <Filter className="h-3.5 w-3.5" />
            {showFilters ? 'Hide Filters' : 'Filters'}
          </button>
        </div>

        {showFilters && (
          <div className="grid grid-cols-1 gap-2 border-t border-[#E5DFD3] pt-3 sm:grid-cols-3">
            <label className="text-[11px] font-medium text-[#7A756C]">
              Track
              <select
                value={track}
                onChange={(e) => setTrack(e.target.value as typeof track)}
                className="mt-1 w-full rounded-lg border border-[#DCD5C7] bg-[#FAF7F2] px-2.5 py-1.5 text-[12px] text-[#2B2D2F]"
              >
                {TRACKS.map((t) => (
                  <option key={t} value={t}>
                    {t === 'All' ? 'All tracks' : t}
                  </option>
                ))}
              </select>
            </label>
            <label className="text-[11px] font-medium text-[#7A756C]">
              NEC License Required
              <select
                value={necFilter}
                onChange={(e) => setNecFilter(e.target.value as typeof necFilter)}
                className="mt-1 w-full rounded-lg border border-[#DCD5C7] bg-[#FAF7F2] px-2.5 py-1.5 text-[12px] text-[#2B2D2F]"
              >
                <option value="all">All</option>
                <option value="no">No NEC Needed</option>
                <option value="yes">NEC Mandatory</option>
              </select>
            </label>
            <label className="text-[11px] font-medium text-[#7A756C]">
              Application Status
              <select
                value={appliedFilter}
                onChange={(e) => setAppliedFilter(e.target.value as typeof appliedFilter)}
                className="mt-1 w-full rounded-lg border border-[#DCD5C7] bg-[#FAF7F2] px-2.5 py-1.5 text-[12px] text-[#2B2D2F]"
              >
                <option value="all">All</option>
                <option value="applied">Applied</option>
                <option value="pending">Not applied yet</option>
              </select>
            </label>
          </div>
        )}
      </div>

      {/* Results List */}
      <div className="space-y-2.5">
        {visibleRoles.map((role) => {
          const isApplied = state.appliedIds.includes(role.id);
          const needsNec = requiresNec(role);
          return (
            <article
              key={role.id}
              className={`rounded-2xl border p-4 transition-colors ${
                isApplied
                  ? 'border-[#C6D8D1] bg-[#E8F0ED]/45'
                  : 'border-[#E5DFD3] bg-[#FCF9F4]'
              }`}
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
                    <span className="rounded-md bg-[#EFECE4] px-2 py-0.5 font-semibold text-[#5C5F62]">
                      {role.track}
                    </span>
                    <span
                      className={`rounded-md px-2 py-0.5 font-semibold ${
                        needsNec
                          ? 'bg-[#F9EBE6] text-[#A65339]'
                          : 'bg-[#E8F0ED] text-[#3A6B5C]'
                      }`}
                    >
                      {needsNec ? 'NEC Required' : 'No NEC Needed'}
                    </span>
                    <span className="font-mono text-[#7A756C]">{role.fee}</span>
                  </div>
                  <h4 className="mt-1.5 font-serif text-[17.5px] font-semibold text-[#2B2D2F] leading-snug">
                    {role.title}
                  </h4>
                  <div className="text-[12px] font-medium text-[#66696C]">
                    {role.agency} • {role.level}
                  </div>
                </div>

                {/* Live Applied Toggle + Edit/Delete/Portal */}
                <div className="flex items-center gap-1.5 shrink-0">
                  <label className="inline-flex items-center gap-1.5 rounded-xl border border-[#DCD5C7] bg-[#FAF7F2] px-2.5 py-1.5 text-[12px] font-medium text-[#2B2D2F] cursor-pointer hover:border-[#3A6B5C]">
                    <input
                      type="checkbox"
                      checked={isApplied}
                      onChange={() => void toggleApplied(role.id)}
                      className="h-3.5 w-3.5 accent-[#3A6B5C]"
                    />
                    {isApplied ? 'Applied' : 'Mark Applied'}
                  </label>
                  <button
                    type="button"
                    onClick={() => openEditModal(role)}
                    className="rounded-lg border border-[#DCD5C7] bg-[#FAF7F2] p-1.5 text-[#5C5F62] hover:text-[#2B2D2F] cursor-pointer"
                    title="Edit opportunity"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => void deleteRole(role.id)}
                    className="rounded-lg border border-[#DCD5C7] bg-[#FAF7F2] p-1.5 text-[#8A857C] hover:text-[#C86D51] cursor-pointer"
                    title="Remove opportunity"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                  {role.portal && (
                    <a
                      href={role.portal}
                      target="_blank"
                      rel="noreferrer"
                      className="rounded-lg border border-[#E8C5B8] bg-[#F9EBE6] p-1.5 text-[#A65339] hover:bg-[#F3DDD5]"
                      title="Open official portal"
                    >
                      <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  )}
                </div>
              </div>

              <div className="mt-2.5 grid grid-cols-1 gap-1.5 text-[12px] sm:grid-cols-2">
                <div><span className="text-[#8A857C]">Pay:</span> <strong className="text-[#2B2D2F]">{role.pay || '—'}</strong></div>
                <div><span className="text-[#8A857C]">Seats:</span> <span className="text-[#4F5255]">{role.seats || '—'}</span></div>
                <div><span className="text-[#8A857C]">Calendar:</span> <span className="text-[#4F5255]">{role.calendar || '—'}</span></div>
                <div><span className="text-[#8A857C]">Requirements:</span> <span className="text-[#4F5255]">{role.requirements}</span></div>
              </div>
              {role.strategy && (
                <p className="mt-2.5 rounded-lg bg-[#F5F0E8] px-2.5 py-1.5 text-[11.5px] leading-relaxed text-[#4F5255]">
                  {role.strategy}
                </p>
              )}
            </article>
          );
        })}

        {visibleRoles.length === 0 && (
          <div className="rounded-2xl border border-dashed border-[#D5CDBE] bg-[#FCF9F4] p-8 text-center text-[13px] text-[#7A756C]">
            No opportunities match your current filters. Try clearing search or resetting filters.
          </div>
        )}
      </div>

      {/* Add / Edit Opportunity Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-[#2B2D2F]/35 backdrop-blur-[2px]" onClick={() => setModalOpen(false)} />
          <form
            onSubmit={saveModalRole}
            className="relative z-10 max-h-[88vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-[#DFD8CA] bg-[#FAF7F2] p-5 shadow-2xl space-y-3 animate-paper-turn"
          >
            <div className="flex items-center justify-between border-b border-[#E5DFD3] pb-2.5">
              <h3 className="font-serif text-[20px] font-semibold text-[#2B2D2F]">
                {editingId ? 'Edit Opportunity' : 'Add Opportunity'}
              </h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-lg p-1 text-[#8A857C] hover:bg-[#EFECE4] cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 text-[12px]">
              <label className="sm:col-span-2 text-[#5C5F62]">
                Position Title *
                <input
                  required
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-[#DCD5C7] bg-[#FCF9F4] px-3 py-1.5 text-[13px]"
                />
              </label>
              <label className="sm:col-span-2 text-[#5C5F62]">
                Agency / Company *
                <input
                  required
                  value={form.agency}
                  onChange={(e) => setForm({ ...form, agency: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-[#DCD5C7] bg-[#FCF9F4] px-3 py-1.5 text-[13px]"
                />
              </label>
              <label className="text-[#5C5F62]">
                Track
                <select
                  value={form.track}
                  onChange={(e) => setForm({ ...form, track: e.target.value as CareerRole['track'] })}
                  className="mt-1 w-full rounded-lg border border-[#DCD5C7] bg-[#FCF9F4] px-2.5 py-1.5"
                >
                  {TRACKS.filter((t) => t !== 'All').map((t) => (
                    <option key={t} value={t}>{t}</option>
                  ))}
                </select>
              </label>
              <label className="text-[#5C5F62]">
                Fee
                <input
                  value={form.fee}
                  onChange={(e) => setForm({ ...form, fee: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-[#DCD5C7] bg-[#FCF9F4] px-3 py-1.5"
                />
              </label>
              <label className="text-[#5C5F62]">
                Pay
                <input
                  value={form.pay}
                  onChange={(e) => setForm({ ...form, pay: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-[#DCD5C7] bg-[#FCF9F4] px-3 py-1.5"
                />
              </label>
              <label className="text-[#5C5F62]">
                Calendar / Deadline
                <input
                  value={form.calendar}
                  onChange={(e) => setForm({ ...form, calendar: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-[#DCD5C7] bg-[#FCF9F4] px-3 py-1.5"
                />
              </label>
              <label className="sm:col-span-2 text-[#5C5F62]">
                Requirements (include &ldquo;NEC&rdquo; or &ldquo;No NEC&rdquo;)
                <input
                  value={form.requirements}
                  onChange={(e) => setForm({ ...form, requirements: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-[#DCD5C7] bg-[#FCF9F4] px-3 py-1.5"
                />
              </label>
              <label className="sm:col-span-2 text-[#5C5F62]">
                Portal URL
                <input
                  type="url"
                  value={form.portal}
                  onChange={(e) => setForm({ ...form, portal: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-[#DCD5C7] bg-[#FCF9F4] px-3 py-1.5 font-mono text-[12px]"
                />
              </label>
              <label className="sm:col-span-2 text-[#5C5F62]">
                Strategy / Notes
                <textarea
                  rows={2}
                  value={form.strategy}
                  onChange={(e) => setForm({ ...form, strategy: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-[#DCD5C7] bg-[#FCF9F4] px-3 py-1.5"
                />
              </label>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-xl border border-[#DCD5C7] bg-[#F1EFEA] px-3.5 py-1.5 text-[12.5px] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-xl bg-[#3A6B5C] px-4 py-1.5 text-[12.5px] font-medium text-[#FAF7F2] cursor-pointer"
              >
                Save Opportunity
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
