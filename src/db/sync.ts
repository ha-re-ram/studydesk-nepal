import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { db } from './database';
import type { SyncStatus } from '../types';

export interface CloudConfig {
  supabaseUrl: string;
  supabaseAnonKey: string;
}

const STORAGE_KEY = 'studydesk_supabase_config';

export function getSavedCloudConfig(): CloudConfig | null {
  try {
    const envUrl = import.meta.env.VITE_SUPABASE_URL as string | undefined;
    const envKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;
    if (envUrl && envKey) {
      return { supabaseUrl: envUrl, supabaseAnonKey: envKey };
    }
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as CloudConfig;
    if (parsed.supabaseUrl && parsed.supabaseAnonKey) return parsed;
    return null;
  } catch {
    return null;
  }
}

export function saveCloudConfig(config: CloudConfig | null): void {
  if (!config) {
    localStorage.removeItem(STORAGE_KEY);
    return;
  }
  localStorage.setItem(STORAGE_KEY, JSON.stringify(config));
}

let cachedClient: SupabaseClient | null = null;
let cachedConfigKey = '';

export function getSupabaseClient(): SupabaseClient | null {
  const cfg = getSavedCloudConfig();
  if (!cfg) return null;
  const key = `${cfg.supabaseUrl}::${cfg.supabaseAnonKey}`;
  if (cachedClient && cachedConfigKey === key) return cachedClient;
  cachedClient = createClient(cfg.supabaseUrl, cfg.supabaseAnonKey);
  cachedConfigKey = key;
  return cachedClient;
}

/**
 * Last-Write-Wins sync pass between Dexie (IndexedDB) and Supabase Postgres.
 * Returns the resulting sync status badge state.
 */
export async function syncWithCloud(
  onStatus?: (status: SyncStatus, detail?: string) => void
): Promise<SyncStatus> {
  if (!navigator.onLine) {
    onStatus?.('offline', 'Offline — changes queued on device');
    return 'offline';
  }

  const client = getSupabaseClient();
  if (!client) {
    onStatus?.('local', 'Saved on device');
    return 'local';
  }

  try {
    onStatus?.('syncing', 'Syncing...');
    const {
      data: { user },
    } = await client.auth.getUser();

    if (!user) {
      onStatus?.('local', 'Sign in for cloud sync');
      return 'local';
    }

    // Checklists LWW
    const localChecks = await db.checklists.toArray();
    const { data: remoteChecks } = await client
      .from('checklists')
      .select('*')
      .eq('user_id', user.id);

    const remoteMap = new Map((remoteChecks ?? []).map((r) => [r.id as string, r]));
    const toPush: Record<string, unknown>[] = [];
    const toPull = [];

    for (const local of localChecks) {
      const rem = remoteMap.get(local.id);
      if (!rem || new Date(local.updatedAt).getTime() > new Date(rem.updated_at).getTime()) {
        toPush.push({
          id: local.id,
          user_id: user.id,
          section_id: local.sectionId,
          category: local.category,
          title: local.title,
          subtitle: local.subtitle ?? null,
          meta: local.meta ?? {},
          completed: local.completed,
          priority: local.priority ?? 'normal',
          order_index: local.orderIndex,
          updated_at: local.updatedAt,
        });
      }
      remoteMap.delete(local.id);
    }

    for (const rem of remoteMap.values()) {
      toPull.push({
        id: rem.id,
        sectionId: rem.section_id,
        category: rem.category,
        title: rem.title,
        subtitle: rem.subtitle ?? undefined,
        meta: rem.meta ?? undefined,
        completed: Boolean(rem.completed),
        priority: rem.priority ?? 'normal',
        orderIndex: rem.order_index ?? 0,
        updatedAt: rem.updated_at,
      });
    }

    if (toPush.length > 0) await client.from('checklists').upsert(toPush);
    if (toPull.length > 0) await db.checklists.bulkPut(toPull);

    // Notes LWW
    const localNotes = await db.notes.toArray();
    const { data: remoteNotes } = await client
      .from('notes')
      .select('*')
      .eq('user_id', user.id);

    const rNotesMap = new Map((remoteNotes ?? []).map((r) => [r.id as string, r]));
    const pushNotes: Record<string, unknown>[] = [];
    const pullNotes = [];

    for (const note of localNotes) {
      const rem = rNotesMap.get(note.id);
      if (!rem || new Date(note.updatedAt).getTime() > new Date(rem.updated_at).getTime()) {
        pushNotes.push({
          id: note.id,
          user_id: user.id,
          section_id: note.sectionId,
          tab_id: note.tabId,
          title: note.title,
          content_html: note.contentHtml,
          plain_text: note.plainText,
          updated_at: note.updatedAt,
        });
      }
      rNotesMap.delete(note.id);
    }

    for (const rem of rNotesMap.values()) {
      pullNotes.push({
        id: rem.id,
        sectionId: rem.section_id,
        tabId: rem.tab_id,
        title: rem.title,
        contentHtml: rem.content_html,
        plainText: rem.plain_text,
        updatedAt: rem.updated_at,
      });
    }

    if (pushNotes.length > 0) await client.from('notes').upsert(pushNotes);
    if (pullNotes.length > 0) await db.notes.bulkPut(pullNotes);

    onStatus?.('synced', 'Synced');
    return 'synced';
  } catch {
    onStatus?.('offline', 'Offline — queued');
    return 'offline';
  }
}
