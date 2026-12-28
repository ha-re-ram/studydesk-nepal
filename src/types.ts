export type SectionId =
  | 'dashboard'
  | 'gateways'
  | 'plan90'
  | 'syllabus'
  | 'practice'
  | 'roadmap'
  | 'budget'
  | 'profile';

export type NoteTabId = 'summary' | 'formulas' | 'mistakes';

export type SyncStatus = 'synced' | 'syncing' | 'offline' | 'local';

export interface ChecklistItem {
  id: string;
  sectionId: SectionId;
  category: string;
  title: string;
  subtitle?: string;
  meta?: Record<string, string | number | boolean | undefined>;
  completed: boolean;
  priority?: 'P1' | 'P2' | 'P3' | 'VERIFIED' | 'FIXED' | 'normal';
  orderIndex: number;
  updatedAt: string;
}

export interface NotebookPage {
  id: string; // `${sectionId}::${tabId}`
  sectionId: SectionId;
  tabId: NoteTabId;
  title: string;
  contentHtml: string;
  plainText: string;
  updatedAt: string;
}

export interface BudgetItem {
  id: string;
  category: string;
  item: string;
  unitCost: number;
  qty: number;
  paymentMethod: string;
  paid: boolean;
  orderIndex: number;
  updatedAt: string;
}

export interface StudyLogEntry {
  id: string;
  dayNumber: number;
  date: string;
  techHours: number;
  practicalHours: number;
  gkIqHours: number;
  revisionHours: number;
  mcqsSolved: number;
  updatedAt: string;
}

export interface MockTestEntry {
  id: string;
  mockNumber: number;
  date: string;
  targetExam: string;
  totalMarks: number;
  correctMarks: number;
  wrongAnswers: number;
  weakChapters: string;
  updatedAt: string;
}

export interface AppSetting {
  key: string;
  value: unknown;
  updatedAt: string;
}

export interface VerifiedPortal {
  id: string;
  org: string;
  purpose: string;
  url: string;
  notes: string;
  badge?: string;
}

export interface VerifiedRule {
  id: string;
  topic: string;
  status: 'VERIFIED' | 'FIXED';
  fact: string;
  basis: string;
}

export interface CareerRole {
  id: string;
  track: 'Govt Tech' | 'Non-Tech Lok Sewa' | 'Govt Banks' | 'Private & Remote' | 'Academia';
  agency: string;
  title: string;
  level: string;
  seats: string;
  fee: string;
  pay: string;
  requirements: string;
  calendar: string;
  competition: string;
  portal: string;
  strategy: string;
}

export interface TimelinePhase {
  id: string;
  phase: string;
  window: string;
  milestone: string;
  domain: string;
  bureaucratic: string;
  study: string;
  earning: string;
  cost: string;
  pitfall: string;
}

export interface StudyPhase {
  id: string;
  phase: string;
  weeks: string;
  focus: string;
  routine: string[];
  milestone: string;
}

export interface QuestionItem {
  id: string;
  priority: 'P1' | 'P2' | 'P3';
  subject: string;
  format: string;
  question: string;
  answer: string;
}
