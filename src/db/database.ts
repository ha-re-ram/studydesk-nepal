import Dexie, { type Table } from 'dexie';
import type {
  AppSetting,
  BudgetItem,
  ChecklistItem,
  MockTestEntry,
  NotebookPage,
  StudyLogEntry,
} from '../types';

export class StudyDeskDB extends Dexie {
  checklists!: Table<ChecklistItem, string>;
  notes!: Table<NotebookPage, string>;
  budgetItems!: Table<BudgetItem, string>;
  studyLogs!: Table<StudyLogEntry, string>;
  mockTests!: Table<MockTestEntry, string>;
  settings!: Table<AppSetting, string>;

  constructor() {
    super('studydesk-nepal-v1');
    this.version(1).stores({
      checklists: 'id, sectionId, category, completed, priority, orderIndex, updatedAt',
      notes: 'id, sectionId, tabId, updatedAt',
      budgetItems: 'id, category, paid, orderIndex, updatedAt',
      studyLogs: 'id, dayNumber, date, updatedAt',
      mockTests: 'id, mockNumber, date, updatedAt',
      settings: 'key, updatedAt',
    });
  }
}

export const db = new StudyDeskDB();

export async function getSetting<T>(key: string, fallback: T): Promise<T> {
  const row = await db.settings.get(key);
  return row ? (row.value as T) : fallback;
}

export async function setSetting<T>(key: string, value: T): Promise<void> {
  await db.settings.put({
    key,
    value,
    updatedAt: new Date().toISOString(),
  });
}

export async function toggleChecklistItem(id: string): Promise<void> {
  const item = await db.checklists.get(id);
  if (!item) return;
  await db.checklists.update(id, {
    completed: !item.completed,
    updatedAt: new Date().toISOString(),
  });
}

export async function addChecklistItem(
  item: Omit<ChecklistItem, 'id' | 'updatedAt'>
): Promise<string> {
  const id = `custom-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
  await db.checklists.put({
    ...item,
    id,
    updatedAt: new Date().toISOString(),
  });
  return id;
}

export async function exportDatabaseJSON(): Promise<string> {
  const [checklists, notes, budgetItems, studyLogs, mockTests, settings] =
    await Promise.all([
      db.checklists.toArray(),
      db.notes.toArray(),
      db.budgetItems.toArray(),
      db.studyLogs.toArray(),
      db.mockTests.toArray(),
      db.settings.toArray(),
    ]);

  return JSON.stringify(
    {
      app: 'StudyDesk',
      version: 1,
      exportedAt: new Date().toISOString(),
      data: { checklists, notes, budgetItems, studyLogs, mockTests, settings },
    },
    null,
    2
  );
}

export async function importDatabaseJSON(raw: string): Promise<void> {
  const parsed = JSON.parse(raw);
  if (!parsed || parsed.app !== 'StudyDesk' || !parsed.data) {
    throw new Error('Invalid StudyDesk backup file.');
  }

  const { checklists, notes, budgetItems, studyLogs, mockTests, settings } =
    parsed.data;

  await db.transaction(
    'rw',
    [db.checklists, db.notes, db.budgetItems, db.studyLogs, db.mockTests, db.settings],
    async () => {
      if (Array.isArray(checklists)) await db.checklists.bulkPut(checklists);
      if (Array.isArray(notes)) await db.notes.bulkPut(notes);
      if (Array.isArray(budgetItems)) await db.budgetItems.bulkPut(budgetItems);
      if (Array.isArray(studyLogs)) await db.studyLogs.bulkPut(studyLogs);
      if (Array.isArray(mockTests)) await db.mockTests.bulkPut(mockTests);
      if (Array.isArray(settings)) await db.settings.bulkPut(settings);
    }
  );
}
