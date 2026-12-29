import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db, setSetting } from './db/database';
import { ensureDatabaseSeeded } from './db/seed';
import { getSavedCloudConfig, syncWithCloud } from './db/sync';
import { applyTheme, getInitialTheme, type ThemeMode } from './lib/theme';
import type { NoteTabId, SectionId, SyncStatus } from './types';
import { Sidebar } from './components/Sidebar';
import { FocusBar } from './components/FocusBar';
import { CopyPaperNotebook } from './components/CopyPaperNotebook';
import { GlobalSearchModal } from './components/GlobalSearchModal';
import { SyncModal } from './components/SyncModal';
import { AITutorModal } from './components/AITutorModal';
import { DashboardSection } from './components/sections/DashboardSection';
import { GatewaysSection } from './components/sections/GatewaysSection';
import { Plan90Section } from './components/sections/Plan90Section';
import { SyllabusSection } from './components/sections/SyllabusSection';
import { PracticeLabSection } from './components/sections/PracticeLabSection';
import { RoadmapSection } from './components/sections/RoadmapSection';
import { BudgetSection } from './components/sections/BudgetSection';
import { ProfileSection } from './components/sections/ProfileSection';
import { ALL_MCQS } from './data/mcqBank';

type BootState =
  | { status: 'seeding' }
  | { status: 'ready' }
  | { status: 'error'; message: string };

export default function App() {
  const [boot, setBoot] = useState<BootState>({ status: 'seeding' });
  const [theme, setTheme] = useState<ThemeMode>(() => getInitialTheme());
  const ready = boot.status === 'ready';
  const [activeSection, setActiveSection] = useState<SectionId>('dashboard');
  const [activeNoteTab, setActiveNoteTab] = useState<string>('summary');
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [calmMode, setCalmMode] = useState(false);
  const [mobileView, setMobileView] = useState<'tracker' | 'notebook'>('tracker');
  const [searchOpen, setSearchOpen] = useState(false);
  const [syncModalOpen, setSyncModalOpen] = useState(false);
  const [aiModalOpen, setAiModalOpen] = useState(false);
  const [syncStatus, setSyncStatus] = useState<SyncStatus>(() =>
    navigator.onLine ? (getSavedCloudConfig() ? 'syncing' : 'local') : 'offline'
  );

  // Apply selected theme cleanly via data-theme attribute
  useEffect(() => {
    applyTheme(theme);
  }, [theme]);

  // Seed IndexedDB once on boot with explicit error state
  useEffect(() => {
    void ensureDatabaseSeeded()
      .then(() => setBoot({ status: 'ready' }))
      .catch((err) =>
        setBoot({
          status: 'error',
          message: err instanceof Error ? err.message : 'Unable to initialize offline database.',
        })
      );
  }, []);

  // Online/offline listeners & auto-sync on reconnect
  const triggerSync = useCallback(() => {
    void syncWithCloud((s) => setSyncStatus(s));
  }, []);

  useEffect(() => {
    if (!ready) return;
    triggerSync();
    const onOnline = () => triggerSync();
    const onOffline = () => setSyncStatus('offline');
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    return () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
    };
  }, [ready, triggerSync]);

  // Ctrl/Cmd + K global search
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      }
      if (e.key === 'Escape') {
        setSearchOpen(false);
        setSyncModalOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  // Live reactive queries from Dexie (IndexedDB)
  const checklists = useLiveQuery(() => db.checklists.orderBy('orderIndex').toArray(), []) ?? [];
  const notes = useLiveQuery(() => db.notes.toArray(), []) ?? [];
  const budgetItems = useLiveQuery(() => db.budgetItems.orderBy('orderIndex').toArray(), []) ?? [];
  const studyLogs = useLiveQuery(() => db.studyLogs.orderBy('dayNumber').toArray(), []) ?? [];
  const mockTests = useLiveQuery(() => db.mockTests.orderBy('mockNumber').toArray(), []) ?? [];
  const oneThingSetting = useLiveQuery(() => db.settings.get('todayOneThing'), []);
  const streakSetting = useLiveQuery(() => db.settings.get('studyStreak'), []);
  const lastNoteSetting = useLiveQuery(() => db.settings.get('lastOpenedNote'), []);
  const masteredSetting = useLiveQuery(() => db.settings.get('masteredQuestions'), []);

  const oneThing = (oneThingSetting?.value as string) ?? 'Finish IPv4 CIDR subnetting drills';
  const streak = Number(streakSetting?.value ?? 3);
  const lastOpenedNote = lastNoteSetting?.value as
    | { sectionId: SectionId; tabId: NoteTabId; title: string }
    | undefined;

  // Live progress calculations per section + overall readiness
  const sectionChecklists = useMemo(() => {
    const bySec: Record<SectionId, typeof checklists> = {
      dashboard: [],
      gateways: [],
      plan90: [],
      syllabus: [],
      practice: [],
      roadmap: [],
      budget: [],
      profile: [],
    };
    for (const c of checklists) {
      bySec[c.sectionId]?.push(c);
    }
    return bySec;
  }, [checklists]);

  const sectionProgress = useMemo<Record<SectionId, number>>(() => {
    const pct = (arr: typeof checklists) =>
      arr.length === 0 ? 0 : Math.round((arr.filter((i) => i.completed).length / arr.length) * 100);
    const masteredCount = Array.isArray(masteredSetting?.value)
      ? (masteredSetting.value as string[]).length
      : 0;
    const practicePct = Math.round((masteredCount / ALL_MCQS.length) * 100);
    return {
      dashboard: pct(checklists),
      gateways: pct(sectionChecklists.gateways),
      plan90: pct(sectionChecklists.plan90),
      syllabus: pct(sectionChecklists.syllabus),
      practice: practicePct,
      roadmap: pct(sectionChecklists.roadmap),
      budget: pct(sectionChecklists.budget),
      profile: 100,
    };
  }, [checklists, sectionChecklists, masteredSetting]);

  const overallReadiness = sectionProgress.dashboard;

  const handleNavigate = (section: SectionId, noteTab?: NoteTabId) => {
    setActiveSection(section);
    if (noteTab) {
      setActiveNoteTab(noteTab);
      setMobileView('notebook');
    } else {
      setMobileView('tracker');
    }
  };

  if (boot.status === 'error') {
    return (
      <div className="flex h-full items-center justify-center bg-[#FAF7F2] px-4">
        <div className="max-w-md rounded-2xl border border-[#E8C5B8] bg-[#FCF9F4] p-6 text-center">
          <div className="font-serif text-[24px] font-semibold text-[#2B2D2F]">StudyDesk</div>
          <p className="mt-2 text-[13px] text-[#A65339]">{boot.message}</p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="mt-4 rounded-xl bg-[#3A6B5C] px-4 py-2 text-[12.5px] font-medium text-[#FAF7F2] cursor-pointer"
          >
            Reload Workspace
          </button>
        </div>
      </div>
    );
  }

  if (!ready) {
    return (
      <div className="flex h-full items-center justify-center bg-[#FAF7F2]">
        <div className="text-center">
          <div className="font-serif text-[26px] font-semibold text-[#2B2D2F]">StudyDesk</div>
          <p className="mt-1 text-[13px] text-[#7A756C]">Preparing your calm paper workspace…</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-[100dvh] w-full overflow-hidden bg-[#FAF7F2] text-[#2B2D2F]">
      {/* Left Sidebar (hidden in Calm Mode) */}
      {!calmMode && (
        <Sidebar
          activeSection={activeSection}
          onSelectSection={(id) => handleNavigate(id)}
          collapsed={sidebarCollapsed}
          onToggleCollapse={() => setSidebarCollapsed((c) => !c)}
          mobileOpen={mobileMenuOpen}
          onCloseMobile={() => setMobileMenuOpen(false)}
          sectionProgress={sectionProgress}
          overallReadiness={overallReadiness}
          onOpenSyncModal={() => setSyncModalOpen(true)}
        />
      )}

      {/* Right Main Area */}
      <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
        <FocusBar
          oneThing={oneThing}
          onUpdateOneThing={(val) => void setSetting('todayOneThing', val)}
          streak={streak}
          onBumpStreak={() => void setSetting('studyStreak', streak + 1)}
          calmMode={calmMode}
          onToggleCalmMode={() => setCalmMode((c) => !c)}
          onOpenSearch={() => setSearchOpen(true)}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
          syncStatus={syncStatus}
          onOpenSyncModal={() => setSyncModalOpen(true)}
          onOpenAITutor={() => setAiModalOpen(true)}
          theme={theme}
          onToggleTheme={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
          mobileView={mobileView}
          onChangeMobileView={setMobileView}
        />

        {/* Split-Screen Workspace: Tracker + Copy-Paper Notebook */}
        <main className="grid min-h-0 flex-1 grid-cols-1 lg:grid-cols-[minmax(0,1.15fr)_minmax(390px,0.85fr)] overflow-hidden">
          {/* Left Pane: Active Section Tracker */}
          <div
            className={`desk-canvas min-h-0 overflow-y-auto px-4 py-5 md:px-6 md:py-6 ${
              mobileView === 'notebook' ? 'hidden lg:block' : 'block'
            }`}
          >
            <div className="mx-auto max-w-3xl pb-12">
              {activeSection === 'dashboard' && (
                <DashboardSection
                  checklists={checklists}
                  budgetItems={budgetItems}
                  studyLogs={studyLogs}
                  mockTests={mockTests}
                  sectionProgress={sectionProgress}
                  overallReadiness={overallReadiness}
                  lastOpenedNote={lastOpenedNote}
                  onNavigate={handleNavigate}
                />
              )}
              {activeSection === 'gateways' && (
                <GatewaysSection
                  items={sectionChecklists.gateways}
                  progress={sectionProgress.gateways}
                />
              )}
              {activeSection === 'plan90' && (
                <Plan90Section
                  items={sectionChecklists.plan90}
                  studyLogs={studyLogs}
                  mockTests={mockTests}
                  progress={sectionProgress.plan90}
                />
              )}
              {activeSection === 'syllabus' && (
                <SyllabusSection
                  items={sectionChecklists.syllabus}
                  progress={sectionProgress.syllabus}
                  onOpenPractice={() => handleNavigate('practice')}
                />
              )}
              {activeSection === 'practice' && (
                <PracticeLabSection onOpenAITutor={() => setAiModalOpen(true)} />
              )}
              {activeSection === 'roadmap' && (
                <RoadmapSection
                  items={sectionChecklists.roadmap}
                  progress={sectionProgress.roadmap}
                />
              )}
              {activeSection === 'budget' && (
                <BudgetSection
                  items={sectionChecklists.budget}
                  budgetItems={budgetItems}
                  progress={sectionProgress.budget}
                />
              )}
              {activeSection === 'profile' && (
                <ProfileSection
                  overallReadiness={overallReadiness}
                  masteredCount={
                    Array.isArray(masteredSetting?.value)
                      ? (masteredSetting.value as string[]).length
                      : 0
                  }
                  totalMcqs={ALL_MCQS.length}
                  totalHours={studyLogs.reduce(
                    (sum, l) =>
                      sum +
                      (l.techHours || 0) +
                      (l.practicalHours || 0) +
                      (l.gkIqHours || 0) +
                      (l.revisionHours || 0),
                    0
                  )}
                  streak={streak}
                />
              )}
            </div>
          </div>

          {/* Right Pane: Authentic Copy-Paper Notebook */}
          <div
            className={`min-h-0 h-full overflow-hidden ${
              mobileView === 'tracker' ? 'hidden lg:block' : 'block'
            }`}
          >
            <CopyPaperNotebook
              sectionId={activeSection}
              activeTab={activeNoteTab}
              onSelectTab={setActiveNoteTab}
              syncStatus={syncStatus}
              onNoteSaved={triggerSync}
            />
          </div>
        </main>
      </div>

      {/* Modals */}
      <GlobalSearchModal
        open={searchOpen}
        onClose={() => setSearchOpen(false)}
        checklists={checklists}
        notes={notes}
        onJump={(sec, tab) => handleNavigate(sec, tab)}
      />

      <SyncModal
        open={syncModalOpen}
        onClose={() => setSyncModalOpen(false)}
        syncStatus={syncStatus}
        onStatusChange={setSyncStatus}
      />

      <AITutorModal
        open={aiModalOpen}
        onClose={() => setAiModalOpen(false)}
        activeSection={activeSection}
        activeNoteTab={activeNoteTab}
        overallReadiness={overallReadiness}
        streak={streak}
        oneThing={oneThing}
      />
    </div>
  );
}
