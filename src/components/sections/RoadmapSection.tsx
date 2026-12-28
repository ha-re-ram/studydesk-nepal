import React, { useMemo, useState } from 'react';
import { ExternalLink } from 'lucide-react';
import type { CareerRole, ChecklistItem } from '../../types';
import { CAREER_ROLES, TIMELINE_PHASES } from '../../data/referenceData';
import { toggleChecklistItem } from '../../db/database';
import { InkCheckbox } from '../InkCheckbox';

interface RoadmapSectionProps {
  items: ChecklistItem[];
  progress: number;
}

const TRACKS: Array<'All' | CareerRole['track']> = [
  'All',
  'Govt Tech',
  'Non-Tech Lok Sewa',
  'Govt Banks',
  'Private & Remote',
  'Academia',
];

export const RoadmapSection: React.FC<RoadmapSectionProps> = ({ items, progress }) => {
  const [track, setTrack] = useState<'All' | CareerRole['track']>('All');

  const filteredRoles = useMemo(
    () => (track === 'All' ? CAREER_ROLES : CAREER_ROLES.filter((r) => r.track === track)),
    [track]
  );

  return (
    <div className="space-y-6 animate-paper-turn">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="font-serif text-[25px] font-semibold text-[#2B2D2F] leading-tight">
            Job &amp; 2027–2028 Roadmap
          </h2>
          <p className="mt-0.5 text-[13px] text-[#66696C]">
            Dual-track execution: earn in tech immediately from April 2027 while clearing civil exams.
          </p>
        </div>
        <div className="rounded-xl border border-[#E5DFD3] bg-[#FCF9F4] px-3 py-1.5 text-[12px] font-medium text-[#3A6B5C]">
          Milestones: <span className="font-mono font-semibold">{progress}%</span>
        </div>
      </div>

      {/* Chronological 2027–2028 Checklist */}
      <div className="rounded-2xl border border-[#E5DFD3] bg-[#FCF9F4] p-4 space-y-2.5">
        <h3 className="font-serif text-[18px] font-semibold text-[#2B2D2F]">
          Chronological Phase Checkpoints (Apr 2027 – Apr 2028)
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
                subtitle={detail ? `Pitfall to avoid: ${detail.pitfall} • Est: ${detail.cost}` : undefined}
                priority={item.priority}
              />
            );
          })}
        </div>
      </div>

      {/* Filterable Roles Directory */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="font-serif text-[18px] font-semibold text-[#2B2D2F]">
            Career Tracks Directory ({filteredRoles.length})
          </h3>
          <div className="flex flex-wrap gap-1.5">
            {TRACKS.map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setTrack(t)}
                className={`rounded-xl border px-2.5 py-1 text-[11.5px] font-medium transition-colors cursor-pointer ${
                  track === t
                    ? 'bg-[#C86D51] border-[#C86D51] text-[#FAF7F2]'
                    : 'bg-[#FCF9F4] border-[#E5DFD3] text-[#5C5F62] hover:border-[#C8BFA9]'
                }`}
              >
                {t}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          {filteredRoles.map((role) => (
            <div
              key={role.id}
              className="flex flex-col justify-between rounded-2xl border border-[#E5DFD3] bg-[#FCF9F4] p-4"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <span className="rounded-md bg-[#EFECE4] px-2 py-0.5 text-[10.5px] font-semibold text-[#5C5F62]">
                    {role.track}
                  </span>
                  <a
                    href={role.portal}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-[11.5px] font-medium text-[#C86D51] hover:underline"
                  >
                    Portal
                    <ExternalLink className="h-3 w-3" />
                  </a>
                </div>
                <h4 className="mt-2 font-serif text-[17px] font-semibold text-[#2B2D2F] leading-snug">
                  {role.title}
                </h4>
                <div className="text-[12px] font-medium text-[#66696C]">
                  {role.agency} • {role.level}
                </div>

                <dl className="mt-2.5 space-y-1 text-[12px]">
                  <div className="flex gap-1.5">
                    <dt className="text-[#8A857C] shrink-0">Pay:</dt>
                    <dd className="text-[#2B2D2F] font-medium">{role.pay}</dd>
                  </div>
                  <div className="flex gap-1.5">
                    <dt className="text-[#8A857C] shrink-0">Seats:</dt>
                    <dd className="text-[#5C5F62]">{role.seats}</dd>
                  </div>
                  <div className="flex gap-1.5">
                    <dt className="text-[#8A857C] shrink-0">Calendar:</dt>
                    <dd className="text-[#5C5F62]">{role.calendar}</dd>
                  </div>
                  <div className="flex gap-1.5">
                    <dt className="text-[#8A857C] shrink-0">Reqs:</dt>
                    <dd className="text-[#5C5F62]">{role.requirements}</dd>
                  </div>
                </dl>
              </div>
              <p className="mt-3 rounded-lg bg-[#F5F0E8] px-2.5 py-2 text-[11.5px] leading-relaxed text-[#4F5255]">
                {role.strategy}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
