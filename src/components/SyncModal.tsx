import React, { useRef, useState } from 'react';
import { Cloud, Download, RefreshCw, Upload, X } from 'lucide-react';
import { exportDatabaseJSON, importDatabaseJSON } from '../db/database';
import { getSavedCloudConfig, saveCloudConfig, syncWithCloud } from '../db/sync';
import type { SyncStatus } from '../types';

interface SyncModalProps {
  open: boolean;
  onClose: () => void;
  syncStatus: SyncStatus;
  onStatusChange: (s: SyncStatus) => void;
}

export const SyncModal: React.FC<SyncModalProps> = ({
  open,
  onClose,
  syncStatus,
  onStatusChange,
}) => {
  const existing = getSavedCloudConfig();
  const [url, setUrl] = useState(existing?.supabaseUrl ?? '');
  const [anonKey, setAnonKey] = useState(existing?.supabaseAnonKey ?? '');
  const [message, setMessage] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  if (!open) return null;

  const handleExport = async () => {
    const json = await exportDatabaseJSON();
    const blob = new Blob([json], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `studydesk-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(a.href);
    setMessage('Exported full offline backup JSON.');
  };

  const handleImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      await importDatabaseJSON(text);
      setMessage('Backup restored! All checklists, notes, logs & budget updated.');
    } catch {
      setMessage('Could not import file. Make sure it is a valid StudyDesk JSON backup.');
    } finally {
      e.target.value = '';
    }
  };

  const handleSaveCloud = async () => {
    if (url.trim() && anonKey.trim()) {
      saveCloudConfig({ supabaseUrl: url.trim(), supabaseAnonKey: anonKey.trim() });
      setMessage('Cloud config saved. Running sync check…');
      await syncWithCloud((s, d) => {
        onStatusChange(s);
        if (d) setMessage(d);
      });
    } else {
      saveCloudConfig(null);
      onStatusChange('local');
      setMessage('Cleared cloud config. Running in 100% offline local mode.');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center px-4">
      <div className="fixed inset-0 bg-[#2B2D2F]/35 backdrop-blur-[2px]" onClick={onClose} />
      <div className="relative z-10 w-full max-w-lg rounded-2xl border border-[#DFD8CA] bg-[#FAF7F2] p-5 shadow-2xl animate-paper-turn">
        <div className="flex items-start justify-between gap-4 border-b border-[#E5DFD3] pb-3">
          <div>
            <h2 className="font-serif text-[20px] font-semibold text-[#2B2D2F]">
              Sync &amp; Manual Backup
            </h2>
            <p className="text-[12.5px] text-[#7A756C]">
              Offline-first IndexedDB (Dexie.js) with optional Supabase Realtime sync.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1 text-[#8A857C] hover:bg-[#EFECE4] cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Manual JSON Backup */}
        <div className="mt-4 rounded-xl border border-[#E5DFD3] bg-[#FCF9F4] p-4">
          <div className="text-[13px] font-semibold text-[#2B2D2F]">Manual JSON Backup</div>
          <p className="mt-0.5 text-[12px] text-[#66696C]">
            Download every checklist, notebook page, study log, mock score, and budget item anytime.
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={handleExport}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#3A6B5C] px-3.5 py-2 text-[12.5px] font-medium text-[#FAF7F2] hover:bg-[#315C4F] transition-colors cursor-pointer"
            >
              <Download className="h-3.5 w-3.5" />
              Export JSON Backup
            </button>
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#D5CDBE] bg-[#F1EFEA] px-3.5 py-2 text-[12.5px] font-medium text-[#2B2D2F] hover:bg-[#E7E2D8] transition-colors cursor-pointer"
            >
              <Upload className="h-3.5 w-3.5" />
              Import JSON Backup
            </button>
            <input
              ref={fileRef}
              type="file"
              accept="application/json"
              className="hidden"
              onChange={handleImport}
            />
          </div>
        </div>

        {/* Optional Supabase Cloud Sync */}
        <div className="mt-3 rounded-xl border border-[#E5DFD3] bg-[#FCF9F4] p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5 text-[13px] font-semibold text-[#2B2D2F]">
              <Cloud className="h-4 w-4 text-[#C86D51]" />
              Supabase Realtime Sync (Optional)
            </div>
            <span className="rounded-md bg-[#F1EFEA] px-2 py-0.5 font-mono text-[10.5px] text-[#5C5F62]">
              {syncStatus}
            </span>
          </div>
          <p className="mt-1 text-[11.5px] text-[#7A756C]">
            Paste your project URL and anon key (schema provided in <code>supabase/schema.sql</code>). Uses last-write-wins conflict resolution.
          </p>
          <div className="mt-3 space-y-2">
            <input
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="https://your-project.supabase.co"
              className="w-full rounded-lg border border-[#DCD5C7] bg-[#FAF7F2] px-3 py-1.5 font-mono text-[12px] text-[#2B2D2F] outline-none focus:border-[#C86D51]"
            />
            <input
              value={anonKey}
              onChange={(e) => setAnonKey(e.target.value)}
              placeholder="Supabase anon public key"
              type="password"
              className="w-full rounded-lg border border-[#DCD5C7] bg-[#FAF7F2] px-3 py-1.5 font-mono text-[12px] text-[#2B2D2F] outline-none focus:border-[#C86D51]"
            />
          </div>
          <div className="mt-3 flex items-center gap-2">
            <button
              type="button"
              onClick={handleSaveCloud}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#C86D51] px-3.5 py-2 text-[12.5px] font-medium text-[#FAF7F2] hover:bg-[#B45E44] transition-colors cursor-pointer"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              Save &amp; Sync Now
            </button>
          </div>
        </div>

        {message && (
          <div className="mt-3 rounded-lg border border-[#C6D8D1] bg-[#E8F0ED] px-3 py-2 text-[12px] text-[#2F584B]">
            {message}
          </div>
        )}
      </div>
    </div>
  );
};
