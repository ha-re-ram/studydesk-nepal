import React, { useEffect, useState } from 'react';
import {
  BookOpen,
  Download,
  ExternalLink,
  History,
  KeyRound,
  Plus,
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
  overallReadiness?: number;
  streak?: number;
  oneThing?: string;
}

interface ChatMsg {
  role: 'user' | 'assistant';
  text: string;
  modelUsed?: string;
}

interface SavedChatSession {
  id: string;
  title: string;
  updatedAt: string;
  messages: ChatMsg[];
}

const GEMINI_KEY_STORAGE = 'studydesk_gemini_api_key';

const MODEL_OPTIONS = [
  { id: 'gemini-3.5-flash-lite', label: 'Gemini 3.5 Flash Lite (Fast)' },
  { id: 'gemini-3.8-flash', label: 'Gemini 3.8 Flash (Balanced)' },
  { id: 'gemini-4-hydrogen', label: 'Gemini 4 Hydrogen (Deep)' },
  { id: 'gemini-4-helium', label: 'Gemini 4 Helium (Reasoning)' },
] as const;

type ModelId = (typeof MODEL_OPTIONS)[number]['id'];

const WELCOME_MSG: ChatMsg = {
  role: 'assistant',
  text: 'Ask me any NEC, Lok Sewa, NTC, NRB, Banking, or Sakha Adhikrit question! You can save any answer directly onto your Copy-Paper Notebook.',
};

function renderFormattedMessage(text: string): React.ReactNode {
  const lines = text.split('\n');
  const nodes: React.ReactNode[] = [];
  let inCode = false;
  let codeLines: string[] = [];

  const renderInline = (str: string): React.ReactNode[] => {
    const parts = str.split(/(\*\*[^*]+\*\*|`[^`]+`)/g);
    return parts.map((p, i) => {
      if (p.startsWith('**') && p.endsWith('**')) {
        return <strong key={i} className="font-semibold text-[#2B2D2F]">{p.slice(2, -2)}</strong>;
      }
      if (p.startsWith('`') && p.endsWith('`')) {
        return (
          <code key={i} className="rounded bg-[#EFECE4] px-1 py-0.5 font-mono text-[11.5px] text-[#3A6B5C]">
            {p.slice(1, -1)}
          </code>
        );
      }
      return <React.Fragment key={i}>{p}</React.Fragment>;
    });
  };

  lines.forEach((rawLine, idx) => {
    const line = rawLine.trimEnd();
    if (line.trim().startsWith('```')) {
      if (inCode) {
        nodes.push(
          <pre key={`code-${idx}`} className="my-2 overflow-x-auto rounded-lg border border-[#E5DFD3] bg-[#F1EFEA] p-2.5 font-mono text-[11.5px] leading-relaxed text-[#2B2D2F]">
            {codeLines.join('\n')}
          </pre>
        );
        codeLines = [];
        inCode = false;
      } else {
        inCode = true;
      }
      return;
    }
    if (inCode) {
      codeLines.push(rawLine);
      return;
    }
    if (/^-{3,}$/.test(line.trim())) {
      nodes.push(<hr key={`hr-${idx}`} className="my-2 border-[#E5DFD3]" />);
      return;
    }
    if (line.startsWith('### ')) {
      nodes.push(
        <h4 key={`h3-${idx}`} className="mt-2.5 mb-1 font-serif text-[14.5px] font-semibold text-[#3A6B5C]">
          {renderInline(line.slice(4))}
        </h4>
      );
      return;
    }
    if (line.startsWith('## ')) {
      nodes.push(
        <h3 key={`h2-${idx}`} className="mt-2.5 mb-1 font-serif text-[15.5px] font-semibold text-[#2B2D2F]">
          {renderInline(line.slice(3))}
        </h3>
      );
      return;
    }
    const bulletMatch = line.match(/^\s*[*-]\s+(.*)$/);
    if (bulletMatch) {
      nodes.push(
        <div key={`b-${idx}`} className="flex items-start gap-2 pl-1.5 my-0.5">
          <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#C86D51]" />
          <span>{renderInline(bulletMatch[1])}</span>
        </div>
      );
      return;
    }
    const numMatch = line.match(/^\s*(\d+\.)\s+(.*)$/);
    if (numMatch) {
      nodes.push(
        <div key={`n-${idx}`} className="flex items-start gap-2 pl-1 my-0.5">
          <span className="font-mono text-[12px] font-semibold text-[#3A6B5C] shrink-0">{numMatch[1]}</span>
          <span>{renderInline(numMatch[2])}</span>
        </div>
      );
      return;
    }
    if (line.trim() === '') {
      nodes.push(<div key={`sp-${idx}`} className="h-1.5" />);
      return;
    }
    nodes.push(
      <p key={`p-${idx}`} className="my-0.5 leading-relaxed">
        {renderInline(line)}
      </p>
    );
  });

  return nodes;
}

type TutorPhase =
  | { status: 'idle' }
  | { status: 'sending' }
  | { status: 'error'; message: string };

export const AITutorModal: React.FC<AITutorModalProps> = ({
  open,
  onClose,
  activeSection,
  activeNoteTab,
  overallReadiness = 0,
  streak = 0,
  oneThing = '',
}) => {
  const [tab, setTab] = useState<'gemini' | 'notebooklm'>('gemini');
  const [apiKey, setApiKey] = useState(() => localStorage.getItem(GEMINI_KEY_STORAGE) ?? '');
  const [showKey, setShowKey] = useState(false);
  const [workerProxyReady, setWorkerProxyReady] = useState(false);
  const [selectedModel, setSelectedModel] = useState<ModelId>('gemini-3.5-flash-lite');
  const [prompt, setPrompt] = useState('');
  const [phase, setPhase] = useState<TutorPhase>({ status: 'idle' });
  const loading = phase.status === 'sending';
  const error = phase.status === 'error' ? phase.message : null;
  const setLoading = (v: boolean) => setPhase(v ? { status: 'sending' } : { status: 'idle' });
  const setError = (msg: string | null) =>
    setPhase(msg ? { status: 'error', message: msg } : { status: 'idle' });
  const [savedNotice, setSavedNotice] = useState<string | null>(null);

  // Chat history state (persisted in IndexedDB via Dexie)
  const [sessions, setSessions] = useState<SavedChatSession[]>([]);
  const [activeSessionId, setActiveSessionId] = useState<string>(() => `chat-${Date.now()}`);
  const [showHistory, setShowHistory] = useState(false);
  const [messages, setMessages] = useState<ChatMsg[]>([WELCOME_MSG]);

  // NotebookLM saved URL
  const [nlmUrl, setNlmUrl] = useState('https://notebooklm.google.com/');
  const [nlmSavedMsg, setNlmSavedMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    void getSetting<string>('notebookLmUrl', 'https://notebooklm.google.com/').then(setNlmUrl);
    void getSetting<ModelId>('aiSelectedModel', 'gemini-3.5-flash-lite').then((m) => {
      if (MODEL_OPTIONS.some((o) => o.id === m)) setSelectedModel(m);
    });
    void getSetting<SavedChatSession[]>('aiChatHistory', []).then((list) => {
      if (Array.isArray(list)) setSessions(list);
    });
    fetch('/api/gemini/status')
      .then((r) => (r.ok ? r.json() : null))
      .then((d: { configured?: boolean } | null) => {
        setWorkerProxyReady(Boolean(d?.configured));
      })
      .catch(() => setWorkerProxyReady(false));
  }, [open]);

  if (!open) return null;

  const persistSession = async (sessionId: string, nextMessages: ChatMsg[]) => {
    const firstUserMsg = nextMessages.find((m) => m.role === 'user')?.text ?? 'New Study Chat';
    const title = firstUserMsg.length > 44 ? `${firstUserMsg.slice(0, 44)}…` : firstUserMsg;
    const entry: SavedChatSession = {
      id: sessionId,
      title,
      updatedAt: new Date().toISOString(),
      messages: nextMessages,
    };
    const nextList = [entry, ...sessions.filter((s) => s.id !== sessionId)].slice(0, 30);
    setSessions(nextList);
    await setSetting('aiChatHistory', nextList);
  };

  const handleNewChat = () => {
    setActiveSessionId(`chat-${Date.now()}`);
    setMessages([WELCOME_MSG]);
    setError(null);
    setShowHistory(false);
  };

  const handleLoadSession = (s: SavedChatSession) => {
    setActiveSessionId(s.id);
    setMessages(s.messages.length > 0 ? s.messages : [WELCOME_MSG]);
    setError(null);
    setShowHistory(false);
  };

  const handleDeleteSession = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const nextList = sessions.filter((s) => s.id !== id);
    setSessions(nextList);
    await setSetting('aiChatHistory', nextList);
    if (activeSessionId === id) {
      setActiveSessionId(`chat-${Date.now()}`);
      setMessages([WELCOME_MSG]);
    }
  };

  const handleSaveKey = (val: string) => {
    setApiKey(val);
    if (val.trim()) localStorage.setItem(GEMINI_KEY_STORAGE, val.trim());
    else localStorage.removeItem(GEMINI_KEY_STORAGE);
  };

  const handleModelChange = (model: ModelId) => {
    setSelectedModel(model);
    void setSetting('aiSelectedModel', model);
  };

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    const q = prompt.trim();
    if (!q || loading) return;
    setError(null);

    if (!workerProxyReady && !apiKey.trim()) {
      setError('Paste a Gemini API key or deploy with GEMINI_API_KEY Worker secret.');
      return;
    }

    const sessionId = activeSessionId;
    const nextHistory: ChatMsg[] = [...messages, { role: 'user', text: q }];
    setMessages(nextHistory);
    setPrompt('');
    setLoading(true);

    // Load live user profile context from IndexedDB so Gemini knows the student personally
    const profileRow = await db.settings.get('userProfile');
    const prof = (profileRow?.value ?? {}) as Record<string, unknown>;
    const masteredRow = await db.settings.get('masteredQuestions');
    const masteredCount = Array.isArray(masteredRow?.value) ? masteredRow.value.length : 0;

    const studentContext = [
      `Name: ${String(prof.fullName || 'Hareram Kushwaha')}`,
      `Degree: ${String(prof.degree || 'B.E. / B.Tech Computer Science & Engineering')}`,
      `University: ${String(prof.college || 'KPRIET / Anna University, Chennai')}`,
      `CGPA/Credits: ${String(prof.cgpaCredits || '7.9 CGPA • 165 Credits')}`,
      `Home District: ${String(prof.homeDistrict || 'Parsa, Nepal (Madhesi Quota eligible)')}`,
      `Daily Study Goal: ${String(prof.dailyGoalHours || '4.5')} hrs/day`,
      `Target Exams: ${Array.isArray(prof.targetExams) ? prof.targetExams.join(', ') : 'NEC License, Lok Sewa CE/CO, NTC Level 7, NRB IT Asst Director, Govt Banks, Sakha Adhikrit'}`,
      `Current Readiness: ${overallReadiness}% | MCQs Mastered: ${masteredCount} | Study Streak: ${streak} days`,
      oneThing ? `Today's 1-Thing: ${oneThing}` : '',
      `Current StudyDesk Section: ${activeSection}`,
    ]
      .filter(Boolean)
      .join('\n');

    const fullPrompt = `You are StudyDesk Tutor — the student's personal mentor who ALREADY knows their profile below. Do NOT ask them for their academic background or target exams again. Give calm, direct, well-structured, concise answers tailored specifically to their background and exams.

STUDENT PROFILE:
${studentContext}

CONVERSATION:
${nextHistory
      .slice(-6)
      .map((m) => `${m.role === 'user' ? 'Student' : 'Tutor'}: ${m.text}`)
      .join('\n\n')}`;

    try {
      let reply = 'No response received from Gemini.';
      let modelUsed: string = selectedModel;

      if (workerProxyReady) {
        const res = await fetch('/api/gemini', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ prompt: fullPrompt, model: selectedModel }),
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
        if (data.modelUsed) modelUsed = data.modelUsed;
      } else {
        const isInteraction = selectedModel === 'gemini-4-hydrogen' || selectedModel === 'gemini-4-helium';
        const res = await fetch(
          isInteraction
            ? 'https://generativelanguage.googleapis.com/v1beta/interactions'
            : `https://generativelanguage.googleapis.com/v1beta/models/${selectedModel}:generateContent`,
          {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'x-goog-api-key': apiKey.trim(),
            },
            body: JSON.stringify(
              isInteraction
                ? { model: selectedModel, input: fullPrompt }
                : { contents: [{ role: 'user', parts: [{ text: fullPrompt }] }] }
            ),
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

      const finalMessages: ChatMsg[] = [
        ...nextHistory,
        { role: 'assistant', text: reply, modelUsed },
      ];
      setMessages(finalMessages);
      await persistSession(sessionId, finalMessages);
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
    const appendHtml = `<blockquote><strong>StudyDesk Tutor Note:</strong><br/>${escaped}</blockquote><p></p>`;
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
      <div className="relative z-10 flex h-[86vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-[#DFD8CA] bg-[#FAF7F2] shadow-2xl animate-paper-turn">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#E5DFD3] bg-[#F5F0E8] px-4 py-3">
          <div className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-[#C86D51]" />
            <h2 className="font-serif text-[19px] font-semibold text-[#2B2D2F]">
              StudyDesk Tutor &amp; NotebookLM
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
        <div className="flex items-center justify-between border-b border-[#E5DFD3] bg-[#F1EFEA] px-4 pt-2">
          <div className="flex gap-1">
            <button
              type="button"
              onClick={() => setTab('gemini')}
              className={`rounded-t-lg border border-b-0 px-3 py-1.5 text-[12.5px] font-medium cursor-pointer ${
                tab === 'gemini'
                  ? 'bg-[#FAF7F2] border-[#DFD8CA] text-[#2B2D2F] -mb-px'
                  : 'border-transparent text-[#66696C]'
              }`}
            >
              Chat Tutor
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
        </div>

        {tab === 'gemini' ? (
          <div className="flex min-h-0 flex-1 flex-col">
            {/* Clean Model Selector + History + New Chat Toolbar */}
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E5DFD3] bg-[#FCF9F4] px-3 py-2">
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setShowHistory((s) => !s)}
                  className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-[12px] font-medium transition-colors cursor-pointer ${
                    showHistory
                      ? 'border-[#3A6B5C] bg-[#E8F0ED] text-[#20453A]'
                      : 'border-[#DCD5C7] bg-[#FAF7F2] text-[#2B2D2F] hover:bg-[#F1EFEA]'
                  }`}
                >
                  <History className="h-3.5 w-3.5" />
                  History ({sessions.length})
                </button>
                <button
                  type="button"
                  onClick={handleNewChat}
                  className="inline-flex items-center gap-1 rounded-lg border border-[#DCD5C7] bg-[#FAF7F2] px-2.5 py-1 text-[12px] font-medium text-[#3A6B5C] hover:bg-[#E8F0ED] cursor-pointer"
                >
                  <Plus className="h-3.5 w-3.5" />
                  New Chat
                </button>
              </div>

              <div className="flex items-center gap-2">
                <select
                  value={selectedModel}
                  onChange={(e) => handleModelChange(e.target.value as ModelId)}
                  aria-label="Select Gemini model"
                  className="rounded-lg border border-[#DCD5C7] bg-[#FAF7F2] px-2.5 py-1 text-[12px] font-medium text-[#2B2D2F] outline-none focus:border-[#C86D51] cursor-pointer"
                >
                  {MODEL_OPTIONS.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Optional Local Key Input only when running without Worker secret */}
            {!workerProxyReady && (
              <div className="flex flex-wrap items-center gap-2 border-b border-[#E5DFD3] bg-[#F5F0E8]/70 px-4 py-1.5">
                <KeyRound className="h-3.5 w-3.5 text-[#8A857C]" />
                <input
                  type={showKey ? 'text' : 'password'}
                  value={apiKey}
                  onChange={(e) => handleSaveKey(e.target.value)}
                  placeholder="Optional local Gemini API key"
                  className="min-w-[180px] flex-1 rounded-md border border-[#DCD5C7] bg-[#FAF7F2] px-2 py-0.5 font-mono text-[11px] outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowKey((s) => !s)}
                  className="text-[11px] text-[#66696C] cursor-pointer"
                >
                  {showKey ? 'Hide' : 'Show'}
                </button>
              </div>
            )}

            {savedNotice && (
              <div className="bg-[#E8F0ED] px-4 py-1.5 text-[12px] font-medium text-[#2F584B]">
                {savedNotice}
              </div>
            )}

            {/* Main body: optional History drawer + Chat stream */}
            <div className="flex min-h-0 flex-1 overflow-hidden">
              {showHistory && (
                <aside className="w-[230px] shrink-0 overflow-y-auto border-r border-[#E5DFD3] bg-[#F1EFEA] p-2.5 space-y-1.5">
                  <div className="px-1.5 text-[11px] font-semibold text-[#7A756C]">
                    Previous Chats
                  </div>
                  {sessions.length === 0 ? (
                    <div className="px-1.5 py-4 text-[12px] text-[#8A857C]">
                      No saved chats yet. Start asking a question!
                    </div>
                  ) : (
                    sessions.map((s) => (
                      <div
                        key={s.id}
                        onClick={() => handleLoadSession(s)}
                        className={`group flex items-start justify-between gap-1.5 rounded-xl border px-2.5 py-2 cursor-pointer transition-colors ${
                          s.id === activeSessionId
                            ? 'border-[#DFD8CA] bg-[#FAF7F2] text-[#2B2D2F]'
                            : 'border-transparent text-[#5C5F62] hover:bg-[#E7E3DA]'
                        }`}
                      >
                        <div className="min-w-0">
                          <div className="truncate text-[12px] font-medium">{s.title}</div>
                          <div className="text-[10px] text-[#8A857C]">
                            {new Date(s.updatedAt).toLocaleDateString()} • {s.messages.length} msgs
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={(e) => void handleDeleteSession(s.id, e)}
                          className="shrink-0 rounded p-0.5 text-[#A09A8E] hover:text-[#C86D51] cursor-pointer"
                          title="Delete chat"
                        >
                          <Trash2 className="h-3 w-3" />
                        </button>
                      </div>
                    ))
                  )}
                </aside>
              )}

              {/* Chat stream */}
              <div className="flex-1 overflow-y-auto p-4 space-y-3">
                {messages.map((m, idx) => (
                  <div
                    key={idx}
                    className={`flex flex-col ${m.role === 'user' ? 'items-end' : 'items-start'}`}
                  >
                    <div
                      className={`max-w-[90%] rounded-2xl px-3.5 py-2.5 text-[13px] leading-relaxed ${
                        m.role === 'user'
                          ? 'whitespace-pre-wrap bg-[#3A6B5C] text-[#FAF7F2]'
                          : 'border border-[#E5DFD3] bg-[#FCF9F4] text-[#2B2D2F]'
                      }`}
                    >
                      {m.role === 'assistant' ? renderFormattedMessage(m.text) : m.text}
                    </div>
                    {m.role === 'assistant' && idx > 0 && (
                      <div className="mt-1 flex items-center gap-3 text-[11px]">
                        <button
                          type="button"
                          onClick={() => void saveAnswerToNotebook(m.text)}
                          className="inline-flex items-center gap-1 font-medium text-[#C86D51] hover:underline cursor-pointer"
                        >
                          <BookOpen className="h-3 w-3" />
                          Save to Notebook
                        </button>
                        {m.modelUsed && (
                          <span className="font-mono text-[10px] text-[#8A857C]">
                            {m.modelUsed}
                          </span>
                        )}
                      </div>
                    )}
                  </div>
                ))}
                {loading && (
                  <div className="text-[12.5px] italic text-[#8A857C]">
                    Thinking with {selectedModel}…
                  </div>
                )}
                {error && (
                  <div className="rounded-lg border border-[#E8C5B8] bg-[#F9EBE6] px-3 py-2 text-[12px] text-[#8E3F28]">
                    {error}
                  </div>
                )}
              </div>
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
            </form>
          </div>
        ) : (
          <div className="flex-1 overflow-y-auto p-5 space-y-4">
            <div className="rounded-2xl border border-[#E5DFD3] bg-[#FCF9F4] p-4 space-y-2.5">
              <h3 className="font-serif text-[18px] font-semibold text-[#2B2D2F]">
                Connect Your Google NotebookLM
              </h3>
              <p className="text-[12.5px] leading-relaxed text-[#5C5F62]">
                Because NotebookLM doesn’t allow embedded iframes, export your StudyDesk notes as a single Markdown source and keep your NotebookLM notebook pinned here for one-click access.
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
