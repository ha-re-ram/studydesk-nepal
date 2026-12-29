import React from 'react';
import {
  BookMarked,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Compass,
  DatabaseBackup,
  Globe2,
  GraduationCap,
  LayoutDashboard,
  UserCircle2,
  WalletCards,
  X,
} from 'lucide-react';
import type { SectionId } from '../types';
import { SECTION_META } from '../data/referenceData';
import { ProgressRing } from './ProgressRing';

interface SidebarProps {
  activeSection: SectionId;
  onSelectSection: (id: SectionId) => void;
  collapsed: boolean;
  onToggleCollapse: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  sectionProgress: Record<SectionId, number>;
  overallReadiness: number;
  onOpenSyncModal: () => void;
}

const NAV_ITEMS: { id: SectionId; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'dashboard', icon: LayoutDashboard },
  { id: 'syllabus', icon: BookMarked },
  { id: 'practice', icon: GraduationCap },
  { id: 'plan90', icon: CalendarDays },
  { id: 'gateways', icon: Globe2 },
  { id: 'roadmap', icon: Compass },
  { id: 'budget', icon: WalletCards },
  { id: 'profile', icon: UserCircle2 },
];

export const Sidebar: React.FC<SidebarProps> = ({
  activeSection,
  onSelectSection,
  collapsed,
  onToggleCollapse,
  mobileOpen,
  onCloseMobile,
  sectionProgress,
  overallReadiness,
  onOpenSyncModal,
}) => {
  const inner = (
    <div className="flex h-full flex-col bg-[#F1EFEA] border-r border-[#E2DCD0]">
      {/* Brand header */}
      <div className={`flex items-center justify-between border-b border-[#E2DCD0] px-3.5 py-3.5 ${collapsed ? 'justify-center px-2' : ''}`}>
        {!collapsed && (
          <div className="min-w-0">
            <h1 className="font-serif text-[19px] font-semibold tracking-tight text-[#2B2D2F] leading-tight">
              StudyDesk
            </h1>
            <p className="text-[11px] text-[#7A756C] truncate">
              Nepal Engg &amp; Lok Sewa
            </p>
          </div>
        )}
        <button
          type="button"
          onClick={onToggleCollapse}
          className="hidden lg:inline-flex h-7 w-7 items-center justify-center rounded-lg text-[#7A756C] hover:bg-[#E5DFD3] hover:text-[#2B2D2F] transition-colors cursor-pointer"
          aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          {collapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
        </button>
        <button
          type="button"
          onClick={onCloseMobile}
          className="inline-flex lg:hidden h-7 w-7 items-center justify-center rounded-lg text-[#7A756C] hover:bg-[#E5DFD3] cursor-pointer"
          aria-label="Close menu"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* Readiness widget */}
      {!collapsed && (
        <div className="mx-3 mt-3 flex items-center gap-3 rounded-xl border border-[#DFD8CA] bg-[#FAF7F2]/90 px-3 py-2.5 shadow-[0_1px_2px_rgba(43,45,47,0.03)]">
          <ProgressRing value={overallReadiness} size={46} strokeWidth={5} />
          <div className="min-w-0">
            <div className="text-[12px] font-semibold tracking-tight text-[#2B2D2F]">Master Readiness</div>
            <div className="text-[11px] text-[#7A756C]">Synced across all sections</div>
          </div>
        </div>
      )}

      {/* Navigation list */}
      <nav className="mt-3 flex-1 space-y-0.5 overflow-y-auto px-2.5" aria-label="Main sections">
        {NAV_ITEMS.map(({ id, icon: Icon }) => {
          const active = activeSection === id;
          const pct = sectionProgress[id] ?? 0;
          return (
            <button
              key={id}
              type="button"
              onClick={() => {
                onSelectSection(id);
                onCloseMobile();
              }}
              aria-current={active ? 'page' : undefined}
              title={collapsed ? SECTION_META[id].label : undefined}
              className={`group flex w-full items-center gap-2.5 rounded-xl px-2.5 py-2 text-left transition-all duration-150 cursor-pointer active:scale-[0.99] ${
                active
                  ? 'nav-bookmark-active bg-[#FAF7F2] text-[#2B2D2F] shadow-[0_1px_3px_rgba(43,45,47,0.06)] border border-[#DDD6C7]'
                  : 'text-[#5C5F62] border border-transparent hover:bg-[#E7E2D8]/80 hover:text-[#2B2D2F]'
              } ${collapsed ? 'justify-center px-0' : ''}`}
            >
              <Icon
                className={`h-4 w-4 shrink-0 ${
                  active ? 'text-[#C86D51]' : 'text-[#7A756C] group-hover:text-[#2B2D2F]'
                }`}
              />
              {!collapsed && (
                <>
                  <span className={`min-w-0 flex-1 truncate text-[13px] ${active ? 'font-semibold' : 'font-medium'}`}>
                    {SECTION_META[id].label}
                  </span>
                  {id !== 'dashboard' && id !== 'profile' && (
                    <span
                      className={`font-mono text-[10.5px] font-medium px-1.5 py-0.2 rounded-md ${
                        pct >= 100
                          ? 'bg-[#E8F0ED] text-[#3A6B5C]'
                          : 'text-[#8A857C]'
                      }`}
                    >
                      {pct}%
                    </span>
                  )}
                </>
              )}
            </button>
          );
        })}
      </nav>

      {/* Bottom backup / sync control */}
      <div className="border-t border-[#E2DCD0] p-2.5">
        <button
          type="button"
          onClick={onOpenSyncModal}
          className={`flex w-full items-center gap-2 rounded-xl border border-[#DFD8CA] bg-[#FAF7F2] px-2.5 py-2 text-[12px] font-medium text-[#2B2D2F] hover:border-[#C86D51]/50 transition-colors cursor-pointer ${
            collapsed ? 'justify-center px-0' : ''
          }`}
          title="Backup & Cloud Sync"
        >
          <DatabaseBackup className="h-4 w-4 shrink-0 text-[#3A6B5C]" />
          {!collapsed && <span>Sync &amp; JSON Backup</span>}
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop rail */}
      <aside
        className={`hidden lg:block shrink-0 transition-[width] duration-200 ease-out ${
          collapsed ? 'w-[64px]' : 'w-[248px]'
        }`}
      >
        {inner}
      </aside>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="fixed inset-0 bg-[#2B2D2F]/35 backdrop-blur-[1px]" onClick={onCloseMobile} />
          <div className="relative z-10 h-full w-[268px] max-w-[82vw] shadow-xl">
            {inner}
          </div>
        </div>
      )}
    </>
  );
};
