import React from 'react';
import { CheckCircle2, ExternalLink, ShieldAlert, ShieldCheck } from 'lucide-react';
import type { ChecklistItem } from '../../types';
import { VERIFIED_PORTALS, VERIFIED_RULES } from '../../data/referenceData';
import { toggleChecklistItem } from '../../db/database';
import { InkCheckbox } from '../InkCheckbox';

interface GatewaysSectionProps {
  items: ChecklistItem[];
  progress: number;
}

export const GatewaysSection: React.FC<GatewaysSectionProps> = ({ items, progress }) => {
  return (
    <div className="space-y-6 animate-paper-turn">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="font-serif text-[25px] font-semibold text-[#2B2D2F] leading-tight">
            Gateways &amp; Official Portals
          </h2>
          <p className="mt-0.5 text-[13px] text-[#66696C]">
            Verified statutory rules &amp; live government links (Dec 2026 audit).
          </p>
        </div>
        <div className="rounded-xl border border-[#E5DFD3] bg-[#FCF9F4] px-3 py-1.5 text-[12px] font-medium text-[#3A6B5C]">
          Gateway Readiness: <span className="font-mono font-semibold">{progress}%</span>
        </div>
      </div>

      {/* Checklist */}
      <div className="space-y-2">
        <h3 className="text-[12.5px] font-semibold text-[#5C5F62]">
          Step-by-Step Clearance Checklist
        </h3>
        {items.map((item) => (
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

      {/* Verified Statutory Rules */}
      <div>
        <h3 className="font-serif text-[18px] font-semibold text-[#2B2D2F] mb-2.5">
          Verified Key Rules (B.Tech CSE → Nepal)
        </h3>
        <div className="grid grid-cols-1 gap-2.5 md:grid-cols-2">
          {VERIFIED_RULES.map((rule) => (
            <div
              key={rule.id}
              className="rounded-xl border border-[#E5DFD3] bg-[#FCF9F4] p-3.5"
            >
              <div className="flex items-start justify-between gap-2">
                <h4 className="text-[13px] font-semibold text-[#2B2D2F]">{rule.topic}</h4>
                <span
                  className={`inline-flex shrink-0 items-center gap-1 rounded-md px-1.5 py-0.5 text-[10.5px] font-semibold ${
                    rule.status === 'FIXED'
                      ? 'bg-[#F9EBE6] text-[#A65339]'
                      : 'bg-[#E8F0ED] text-[#3A6B5C]'
                  }`}
                >
                  {rule.status === 'FIXED' ? (
                    <ShieldAlert className="h-3 w-3" />
                  ) : (
                    <ShieldCheck className="h-3 w-3" />
                  )}
                  {rule.status}
                </span>
              </div>
              <p className="mt-1.5 text-[12.5px] leading-relaxed text-[#5C5F62]">{rule.fact}</p>
              <div className="mt-2 font-mono text-[11px] text-[#8A857C]">Basis: {rule.basis}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Direct Working Portals */}
      <div>
        <h3 className="font-serif text-[18px] font-semibold text-[#2B2D2F] mb-2.5">
          Direct Official Portals
        </h3>
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          {VERIFIED_PORTALS.map((portal) => (
            <a
              key={portal.id}
              href={portal.url}
              target="_blank"
              rel="noreferrer"
              className="group flex items-start justify-between gap-3 rounded-xl border border-[#E5DFD3] bg-[#FCF9F4] p-3 hover:border-[#C86D51]/60 transition-all"
            >
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="text-[13px] font-semibold text-[#2B2D2F] group-hover:text-[#C86D51] transition-colors">
                    {portal.org}
                  </span>
                  {portal.badge && (
                    <span className="rounded bg-[#EFECE4] px-1.5 py-0.2 text-[10px] font-medium text-[#5C5F62]">
                      {portal.badge}
                    </span>
                  )}
                </div>
                <div className="text-[12px] text-[#5C5F62]">{portal.purpose}</div>
                <div className="mt-0.5 text-[11px] text-[#8A857C] truncate">{portal.notes}</div>
              </div>
              <ExternalLink className="h-4 w-4 shrink-0 text-[#8A857C] group-hover:text-[#C86D51] mt-0.5" />
            </a>
          ))}
        </div>
      </div>

      <div className="flex items-center gap-2 rounded-xl border border-[#C6D8D1] bg-[#E8F0ED]/70 px-3.5 py-2.5 text-[12px] text-[#2F584B]">
        <CheckCircle2 className="h-4 w-4 shrink-0" />
        Indian university graduates do NOT need a passport/visa for UGC equivalence — keep citizenship, +2 &amp; B.Tech PDFs ready.
      </div>
    </div>
  );
};
