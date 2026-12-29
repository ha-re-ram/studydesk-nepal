import React, { useEffect, useState } from 'react';
import {
  BookOpen,
  Download,
  ExternalLink,
  KeyRound,
  Send,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import { db, getSetting, setSetting } from '../db/database';
import type { SectionId } from '../types';

interface AITutorModalProps {
  open: boolean;
  onClose: () => void;
  activeSection: SectionId;
  activeNoteTab: string;
}

interface ChatMsg {
  role: 'user' | 'assistant';
  text: string;
}

const GEMINI_KEY_STORAGE = 'studydesk_gemini_api_key';

export const AITutorModal: React.FC<AITutorModalProps> = ({
  open,
  onClose,
  activeSection,
  activeNoteTab,
}) => {
  const [tab, setTab] = useState<'gemini' | 'notebooklm'>('gemini');
  const [apiKey, setApiKey] = useState(() => localStorage.getItem(GEMINI_KEY_STORAGE) ?? '');
  const [showKey, setShowKey] = useState(false);
  const [workerProxyReady, setWorkerProxyReady] = useState(false);
  const [prompt, setPrompt] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [savedNotice, setSavedNotice] = useState<string | null>(null);
  const [messages, setMessages] = useState<ChatMsg[]>([
    {
      role: 'assistant',
      text: 'Ask me any NEC, Lok Sewa, NTC, NRB, Banking, or Sakha Adhikrit question! You can save any answer directly onto your Copy-Paper Notebook.',
    },
  ]);

  // NotebookLM saved URL
  const [nlmUrl, setNlmUrl] = useState('https://notebooklm.google.com/');
  const [nlmSavedMsg, setNlmSavedMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    void getSetting<string>('notebookLmUrl', 'https://notebooklm.google.com/').then(setNlmUrl);
    fetch('/api/gemini/status')
      .then((r) => (r.ok ? r.json() : null))
      .then((d: { configured?: boolean } | null) => {
        setWorkerProxyReady(Boolean(d?.configured));
      })
      .catch(() => setWorkerProxyReady(false));
  }, [open]);

  if (!open) return null;

  const handleSaveKey = (val: string) => {
    setApiKey(val);
    if (val.trim()) localStorage.setItem(GEMINI_KEY_STORAGE, val.trim());
    else localStorage.removeItem(GEMINI_KEY_STORAGE);
  };

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    const q = prompt.trim();
    if (!q || loading) return;
    setError(null);
    if (!workerProxyReady && !apiKey.trim()) {
      setError('GEMINI_API_KEY Worker secret is not set yet. Paste a Gemini API key above or configure it in Cloudflare Worker Secrets.');
      return;
    }

    const nextHistory: ChatMsg[] = [...messages, { role: 'user', text: q }];
    setMessages(nextHistory);
    setPrompt('');
    setLoading(true);

    const fullPrompt = `You are a calm, concise Nepal Engineering Council (NEC), Lok Sewa, NTC, NRB, and Govt Bank exam tutor. Give structured answers with bullet points, formulas, or 10-mark diagrams when helpful.\n\nRecent context:\n${nextHistory
      .slice(-4)
      .map((m) => `${m.role === 'user' ? 'Student' : 'Tutor'}: ${m.text}`)
      .join('\n\n')}`;

    try {
      let reply = 'No response received from Gemini.';

      if (workerProxyReady) {
        const res = await fetch('/api/gemini', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ prompt: fullPrompt }),
        });
        const data = (await res.json()) as {
          reply?: string;
          modelUsed?: string;
          error?: string;
          detail?: string;
        };
        if (!res.ok) {
          throw new Error(data.error ? `${data.error}${data.detail ? ` (${data.detail})` : ''}` : `HTTP ${res.status}`);
        }
        reply = data.reply ?? reply;
        if (data.modelUsed && data.modelUsed !== 'gemini-4-hydrogen') {
          reply = `${reply}\n\n— Answered via ${data.modelUsed}`;
        }
      } else {
        const res = await fetch(
          'https://generativelanguage.googleapis.com/v1beta/interactions',
          {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'x-goog-api-key': apiKey.trim(),
            },
            body: JSON.stringify({
              model: 'gemini-4-hydrogen',
              input: fullPrompt,
            }),
          }
        );

        if (!res.ok) {
          const errText = await res.text();
          throw new Error(`Gemini API error (${res.status}): ${errText.slice(0, 180)}`);
        }
        const data = await res.json();
        const outputs = Array.isArray(data?.outputs) ? data.outputs : [];
        const lastTextOutput = [...outputs]
          .reverse()
          .find((o: { type?: string; text?: string }) => typeof o?.text === 'string')?.text;
        reply =
          lastTextOutput ??
          data?.output_text ??
          data?.text ??
          data?.candidates?.[0]?.content?.parts?.[0]?.text ??
          reply;
      }
      setMessages((prev) => [...prev, { role: 'assistant', text: reply }]);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to reach Gemini API.');
    } finally {
      setLoading(false);
    }
  };

  const saveAnswerToNotebook = async (text: string) => {
    const id = `${activeSection}::${activeNoteTab}`;
    const existing = await db.notes.get(id);
    const escaped = text
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/\n/g, '<br/>');
    const appendHtml = `<blockquote><strong>Gemini Note:</strong><br/>${escaped}</blockquote><p></p>`;
    await db.notes.put({
      id,
      sectionId: activeSection,
      tabId: activeNoteTab as 'summary',
      title: existing?.title ?? 'Study Notes',
      contentHtml: (existing?.contentHtml ?? '') + appendHtml,
      plainText: (existing?.plainText ?? '') + '\n' + text,
      updatedAt: new Date().toISOString(),
    });
    setSavedNotice('Appended to your active Copy-Paper Notebook page!');
    window.setTimeout(() => setSavedNotice(null), 2500);
  };

  const handleExportForNotebookLM = async () => {
    const allNotes = await db.notes.toArray();
    const lines: string[] = [
      '# StudyDesk Master Study Pack (Exported for Google NotebookLM)',
      `Exported: ${new Date().toLocaleDateString()}`,
      '',
    ];
    for (const n of allNotes) {
      lines.push(`## [${n.sectionId.toUpperCase()} / ${n.tabId}] ${n.title || 'Untitled'}`);
      lines.push(n.plainText || '(empty)');
      lines.push('');
    }
    const blob = new Blob([lines.join('\n')], { type: 'text/markdown' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `studydesk-notebooklm-source-${new Date().toISOString().slice(0, 10)}.md`;
    a.click();
    URL.revokeObjectURL(a.href);
    setNlmSavedMsg('Downloaded Markdown source! Upload it inside NotebookLM.');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5">
      <div className="fixed inset-0 bg-[#2B2D2F]/35 backdrop-blur-[2px]" onClick={onClose} />
      <div className="relative z-10 flex h-[85vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-[#DFD8CA] bg-[#FAF7F2] shadow-2xl animate-paper-turn">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#E5DFD3] bg-[#F5F0E8] px-4 py-3">
          <div className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-[#C86D51]" />
            <h2 className="font-serif text-[19px] font-semibold text-[#2B2D2F]">
              Gemini Tutor &amp; NotebookLM Bridge
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1 text-[#8A857C] hover:bg-[#EAE4D9] cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Tabs */}
        <div className="flex gap-1 border-b border-[#E5DFD3] bg-[#F1EFEA] px-4 pt-2">
          <button
            type="button"
            onClick={() => setTab('gemini')}
            className={`rounded-t-lg border border-b-0 px-3 py-1.5 text-[12.5px] font-medium cursor-pointer ${
              tab === 'gemini'
                ? 'bg-[#FAF7F2] border-[#DFD8CA] text-[#2B2D2F] -mb-px'
                : 'border-transparent text-[#66696C]'
            }`}
          >
            Gemini Chat Tutor
          </button>
          <button
            type="button"
            onClick={() => setTab('notebooklm')}
            className={`rounded-t-lg border border-b-0 px-3 py-1.5 text-[12.5px] font-medium cursor-pointer ${
              tab === 'notebooklm'
                ? 'bg-[#FAF7F2] border-[#DFD8CA] text-[#2B2D2F] -mb-px'
                : 'border-transparent text-[#66696C]'
            }`}
          >
            NotebookLM Bridge
          </button>
        </div>

        {tab === 'gemini' ? (
          <div className="flex min-h-0 flex-1 flex-col">
            {/* Secure Worker Secret Badge OR Local API Key Fallback */}
            {workerProxyReady ? (
              <div className="flex items-center justify-between border-b border-[#C6D8D1] bg-[#E8F0ED] px-4 py-2 text-[12px] text-[#20453A]">
                <span className="inline-flex items-center gap-1.5 font-medium">
                  <KeyRound className="h-3.5 w-3.5 text-[#3A6B5C]" />
                  Secured via Cloudflare Worker Secret (<code>/api/gemini</code>)
                </span>
                <span className="font-mono text-[10.5px] text-[#3A6B5C]">gemini-4-hydrogen</span>
              </div>
            ) : (
              <div className="flex flex-wrap items-center gap-2 border-b border-[#E5DFD3] bg-[#FCF9F4] px-4 py-2">
                <KeyRound className="h-3.5 w-3.5 text-[#8A857C]" />
                <input
                  type={showKey ? 'text' : 'password'}
                  value={apiKey}
                  onChange={(e) => handleSaveKey(e.target.value)}
                  placeholder="Optional local Gemini key (or set GEMINI_API_KEY Worker Secret)"
                  className="min-w-[200px] flex-1 rounded-lg border border-[#DCD5C7] bg-[#FAF7F2] px-2.5 py-1 font-mono text-[11.5px] text-[#2B2D2F] outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowKey((s) => !s)}
                  className="text-[11px] text-[#66696C] hover:text-[#2B2D2F] cursor-pointer"
                >
                  {showKey ? 'Hide' : 'Show'}
                </button>
                <a
                  href="https://aistudio.google.com/app/apikey"
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-0.5 text-[11px] font-medium text-[#C86D51] hover:underline"
                >
                  Get free key <ExternalLink className="h-3 w-3" />
                </a>
              </div>
            )}

            {savedNotice && (
              <div className="bg-[#E8F0ED] px-4 py-1.5 text-[12px] font-medium text-[#2F584B]">
                {savedNotice}
              </div>
            )}

            {/* Chat stream */}
            <div className="flex-1 overflow-y-auto p-4 space-y-3">
              {messages.map((m, idx) => (
                <div
                  key={idx}
                  className={`flex flex-col ${m.role === 'user' ? 'items-end' : 'items-start'}`}
                >
                  <div
                    className={`max-w-[88%] whitespace-pre-wrap rounded-2xl px-3.5 py-2.5 text-[13px] leading-relaxed ${
                      m.role === 'user'
                        ? 'bg-[#3A6B5C] text-[#FAF7F2]'
                        : 'border border-[#E5DFD3] bg-[#FCF9F4] text-[#2B2D2F]'
                    }`}
                  >
                    {m.text}
                  </div>
                  {m.role === 'assistant' && idx > 0 && (
                    <button
                      type="button"
                      onClick={() => void saveAnswerToNotebook(m.text)}
                      className="mt-1 inline-flex items-center gap-1 text-[11px] font-medium text-[#C86D51] hover:underline cursor-pointer"
                    >
                      <BookOpen className="h-3 w-3" />
                      Save answer to Copy-Paper Notebook
                    </button>
                  )}
                </div>
              ))}
              {loading && (
                <div className="text-[12.5px] italic text-[#8A857C]">Thinking calmly with Gemini…</div>
              )}
              {error && (
                <div className="rounded-lg border border-[#E8C5B8] bg-[#F9EBE6] px-3 py-2 text-[12px] text-[#8E3F28]">
                  {error}
                </div>
              )}
            </div>

            {/* Input bar */}
            <form
              onSubmit={handleSend}
              className="flex items-center gap-2 border-t border-[#E5DFD3] bg-[#F5F0E8] p-3"
            >
              <input
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder="Ask e.g. 'Give me a 10-mark answer on FTTH GPON for NTC'…"
                className="flex-1 rounded-xl border border-[#DCD5C7] bg-[#FAF7F2] px-3 py-2 text-[13px] text-[#2B2D2F] outline-none focus:border-[#C86D51]"
              />
              <button
                type="submit"
                disabled={loading}
                className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-[#C86D51] text-[#FAF7F2] hover:bg-[#B45E44] disabled:opacity-50 cursor-pointer"
                aria-label="Send message"
              >
                <Send className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => setMessages([messages[0]])}
                className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-[#DCD5C7] bg-[#FAF7F2] text-[#7A756C] hover:text-[#A65339] cursor-pointer"
                title="Clear chat"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </form>
          </div>
        ) : (
          <div className="flex-1 overflow-y-auto p-5 space-y-4">
            <div className="rounded-2xl border border-[#E5DFD3] bg-[#FCF9F4] p-4 space-y-2.5">
              <h3 className="font-serif text-[18px] font-semibold text-[#2B2D2F]">
                Connect Your Google NotebookLM
              </h3>
              <p className="text-[12.5px] leading-relaxed text-[#5C5F62]">
                Because NotebookLM doesn’t allow third-party embedded iframes, StudyDesk connects in two calm steps:
                <strong> (1)</strong> export all your ruled notes as a single Markdown source, and
                <strong> (2)</strong> keep your NotebookLM notebook link pinned here for one-click access.
              </p>

              <label className="block pt-1 text-[11.5px] font-medium text-[#5C5F62]">
                Your NotebookLM URL
                <input
                  value={nlmUrl}
                  onChange={(e) => {
                    setNlmUrl(e.target.value);
                    void setSetting('notebookLmUrl', e.target.value);
                  }}
                  placeholder="https://notebooklm.google.com/notebook/..."
                  className="mt-1 w-full rounded-lg border border-[#DCD5C7] bg-[#FAF7F2] px-3 py-2 font-mono text-[12px] text-[#2B2D2F]"
                />
              </label>

              <div className="flex flex-wrap gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => void handleExportForNotebookLM()}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#3A6B5C] px-3.5 py-2 text-[12.5px] font-medium text-[#FAF7F2] hover:bg-[#315C4F] cursor-pointer"
                >
                  <Download className="h-3.5 w-3.5" />
                  Export All Notes for NotebookLM (.md)
                </button>
                <a
                  href={nlmUrl || 'https://notebooklm.google.com/'}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-xl border border-[#C86D51] bg-[#F9EBE6] px-3.5 py-2 text-[12.5px] font-medium text-[#A65339] hover:bg-[#F3DDD5]"
                >
                  Open NotebookLM
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              </div>
              {nlmSavedMsg && (
                <div className="text-[12px] font-medium text-[#3A6B5C]">{nlmSavedMsg}</div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
