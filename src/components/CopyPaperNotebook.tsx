import React, { useEffect, useMemo, useRef, useState } from 'react';
import { EditorContent, useEditor } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import Placeholder from '@tiptap/extension-placeholder';
import Highlight from '@tiptap/extension-highlight';
import TaskList from '@tiptap/extension-task-list';
import TaskItem from '@tiptap/extension-task-item';
import { useLiveQuery } from 'dexie-react-hooks';
import {
  Bold,
  CheckCircle2,
  Code2,
  Download,
  Heading2,
  Highlighter,
  Italic,
  List,
  ListTodo,
  Plus,
  Quote,
  Redo2,
  Save,
  Trash2,
  Undo2,
} from 'lucide-react';
import { db, setSetting } from '../db/database';
import { NOTE_TABS, SECTION_META } from '../data/referenceData';
import type { NotebookPage, NoteTabId, SectionId, SyncStatus } from '../types';

interface CopyPaperNotebookProps {
  sectionId: SectionId;
  activeTab: NoteTabId | string;
  onSelectTab: (tab: string) => void;
  syncStatus: SyncStatus;
  onNoteSaved?: () => void;
}

const DEFAULT_TAB_IDS = new Set(['summary', 'formulas', 'mistakes']);

type SaveState = 'saved' | 'saving' | 'error';

export const CopyPaperNotebook: React.FC<CopyPaperNotebookProps> = ({
  sectionId,
  activeTab,
  onSelectTab,
  syncStatus,
  onNoteSaved,
}) => {
  // Fetch ALL pages for this section (default 3 + user-created custom pages)
  const sectionNotes = useLiveQuery(
    () => db.notes.where('sectionId').equals(sectionId).toArray(),
    [sectionId]
  );

  const noteId = `${sectionId}::${activeTab}`;
  const note = useLiveQuery(async () => (await db.notes.get(noteId)) ?? null, [noteId]);

  const [title, setTitle] = useState('');
  const [saveState, setSaveState] = useState<SaveState>('saved');
  const saveTimerRef = useRef<number | null>(null);
  const loadedIdRef = useRef<string>('');
  const titleRef = useRef<string>('');

  // Combine default tabs + any custom tabs created by user
  const allTabs = useMemo(() => {
    const base = NOTE_TABS.map((t) => {
      const found = sectionNotes?.find((n) => n.tabId === t.id);
      return { id: t.id as string, label: t.label, isCustom: false, title: found?.title ?? t.label };
    });
    const custom = (sectionNotes ?? [])
      .filter((n) => !DEFAULT_TAB_IDS.has(n.tabId))
      .sort((a, b) => a.tabId.localeCompare(b.tabId))
      .map((n) => ({
        id: n.tabId,
        label: n.title?.trim() || 'Untitled Page',
        isCustom: true,
        title: n.title,
      }));
    return [...base, ...custom];
  }, [sectionNotes]);

  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        heading: { levels: [1, 2, 3] },
      }),
      Placeholder.configure({
        placeholder:
          activeTab === 'formulas'
            ? 'Write key formulas, SQL patterns, or statutory law clauses…'
            : activeTab === 'mistakes'
              ? 'Log tricky MCQ traps, wrong mock questions, and how to avoid them…'
              : 'Write clean study notes on the ruled lines…',
      }),
      Highlight,
      TaskList,
      TaskItem.configure({ nested: true }),
    ],
    content: '',
    onUpdate: ({ editor: ed }) => {
      if (loadedIdRef.current !== noteId) return;
      scheduleSave(noteId, sectionId, activeTab, titleRef.current, ed.getHTML(), ed.getText());
    },
  });

  const persistNow = async (
    id: string,
    sec: SectionId,
    tab: string,
    pageTitle: string,
    html: string,
    text: string
  ) => {
    try {
      await db.notes.put({
        id,
        sectionId: sec,
        tabId: tab as NoteTabId,
        title: pageTitle,
        contentHtml: html,
        plainText: text,
        updatedAt: new Date().toISOString(),
      });
      await setSetting('lastOpenedNote', {
        sectionId: sec,
        tabId: tab,
        title: pageTitle || SECTION_META[sec].label,
        updatedAt: new Date().toISOString(),
      });
      setSaveState('saved');
      onNoteSaved?.();
    } catch {
      setSaveState('error');
    }
  };

  const scheduleSave = (
    id: string,
    sec: SectionId,
    tab: string,
    pageTitle: string,
    html: string,
    text: string
  ) => {
    setSaveState('saving');
    if (saveTimerRef.current) window.clearTimeout(saveTimerRef.current);
    saveTimerRef.current = window.setTimeout(() => {
      void persistNow(id, sec, tab, pageTitle, html, text);
    }, 320);
  };

  useEffect(() => {
    if (!editor || note === undefined) return;
    if (loadedIdRef.current === noteId) return;
    loadedIdRef.current = noteId;

    const nextTitle = note?.title ?? '';
    setTitle(nextTitle);
    titleRef.current = nextTitle;
    editor.commands.setContent(note?.contentHtml ?? '', { emitUpdate: false });

    void setSetting('lastOpenedNote', {
      sectionId,
      tabId: activeTab,
      title: nextTitle || SECTION_META[sectionId].label,
      updatedAt: new Date().toISOString(),
    });
  }, [editor, note, noteId, sectionId, activeTab]);

  useEffect(() => {
    return () => {
      if (saveTimerRef.current) window.clearTimeout(saveTimerRef.current);
    };
  }, []);

  const handleTitleChange = (val: string) => {
    setTitle(val);
    titleRef.current = val;
    if (editor) {
      scheduleSave(noteId, sectionId, activeTab, val, editor.getHTML(), editor.getText());
    }
  };

  const handleManualSave = async () => {
    if (!editor) return;
    if (saveTimerRef.current) window.clearTimeout(saveTimerRef.current);
    setSaveState('saving');
    await persistNow(noteId, sectionId, activeTab, titleRef.current, editor.getHTML(), editor.getText());
  };

  const handleCreatePage = async () => {
    const newTabId = `page-${Date.now()}`;
    const newId = `${sectionId}::${newTabId}`;
    const pageNumber = (sectionNotes?.filter((n) => !DEFAULT_TAB_IDS.has(n.tabId)).length ?? 0) + 1;
    const newPage: NotebookPage = {
      id: newId,
      sectionId,
      tabId: newTabId as NoteTabId,
      title: `Study Sheet ${pageNumber}`,
      contentHtml: '<p></p>',
      plainText: '',
      updatedAt: new Date().toISOString(),
    };
    await db.notes.put(newPage);
    loadedIdRef.current = '';
    onSelectTab(newTabId);
  };

  const handleDeleteCustomPage = async (tabId: string) => {
    if (DEFAULT_TAB_IDS.has(tabId)) return;
    await db.notes.delete(`${sectionId}::${tabId}`);
    if (activeTab === tabId) {
      loadedIdRef.current = '';
      onSelectTab('summary');
    }
  };

  const handleExportPage = () => {
    if (!editor) return;
    const md = `# ${title || SECTION_META[sectionId].label}\n\n${editor.getText()}\n`;
    const blob = new Blob([md], { type: 'text/markdown' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `${(title || sectionId).toLowerCase().replace(/[^a-z0-9]+/g, '-')}.md`;
    a.click();
    URL.revokeObjectURL(a.href);
  };

  const ToolbarBtn: React.FC<{
    onClick: () => void;
    active?: boolean;
    label: string;
    children: React.ReactNode;
  }> = ({ onClick, active, label, children }) => (
    <button
      type="button"
      onClick={onClick}
      title={label}
      aria-label={label}
      className={`inline-flex h-7 w-7 items-center justify-center rounded-md transition-colors cursor-pointer ${
        active
          ? 'bg-[#C86D51]/15 text-[#A65339]'
          : 'text-[#66696C] hover:bg-[#EAE4D9] hover:text-[#2B2D2F]'
      }`}
    >
      {children}
    </button>
  );

  const isCustomActive = !DEFAULT_TAB_IDS.has(activeTab);

  return (
    <section
      aria-label="Copy-Paper Notebook"
      className="copy-paper-shell flex h-full min-h-0 flex-col border-l border-[#DDD6C8]"
    >
      {/* Spiral binding visual strip */}
      <div className="copy-paper-spiral" aria-hidden="true" />

      {/* Notebook Header + Page Tabs */}
      <div className="relative z-10 border-b border-[#E5DFD3] bg-[#F5F0E8]/90 px-4 pt-3 pb-0 pl-10 sm:pl-14">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-2">
          <div className="min-w-0">
            <span className="text-[11px] font-medium text-[#8A857C]">
              Copy-Paper Notebook • {SECTION_META[sectionId].shortLabel} ({allTabs.length} pages)
            </span>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => void handleManualSave()}
              className="inline-flex items-center gap-1 rounded-md border border-[#DCD5C7] bg-[#FAF7F2] px-2 py-0.5 text-[11px] font-medium text-[#2B2D2F] hover:border-[#3A6B5C] cursor-pointer"
              title="Save page now"
            >
              <Save className="h-3 w-3 text-[#3A6B5C]" />
              Save
            </button>
            <button
              type="button"
              onClick={handleExportPage}
              className="inline-flex items-center gap-1 rounded-md border border-[#DCD5C7] bg-[#FAF7F2] px-2 py-0.5 text-[11px] font-medium text-[#5C5F62] hover:text-[#2B2D2F] cursor-pointer"
              title="Export current page as Markdown"
            >
              <Download className="h-3 w-3" />
            </button>
            <div className="inline-flex items-center gap-1 text-[11px] text-[#3A6B5C]">
              <CheckCircle2 className={`h-3.5 w-3.5 ${saveState === 'saving' ? 'animate-pulse text-[#C86D51]' : saveState === 'error' ? 'text-[#A65339]' : ''}`} />
              <span className={`hidden sm:inline ${saveState === 'saving' ? 'text-[#C86D51]' : saveState === 'error' ? 'text-[#A65339]' : 'text-[#3A6B5C]'}`}>
                {saveState === 'saving'
                  ? 'Saving…'
                  : saveState === 'error'
                    ? 'Save failed'
                    : syncStatus === 'synced'
                      ? 'Saved & synced'
                      : syncStatus === 'offline'
                        ? 'Saved offline'
                        : 'Saved'}
              </span>
            </div>
          </div>
        </div>

        {/* Dynamic Page tabs + "+ New Page" */}
        <div className="flex items-center gap-1 overflow-x-auto pb-0">
          {allTabs.map((tab) => {
            const active = tab.id === activeTab;
            return (
              <div
                key={tab.id}
                className={`group flex shrink-0 items-center gap-1 rounded-t-lg border border-b-0 px-2.5 py-1.5 text-[12px] font-medium transition-all ${
                  active
                    ? 'bg-[#FCF9F4] text-[#2B2D2F] border-[#DFD8CA] -mb-px'
                    : 'bg-transparent text-[#7A756C] border-transparent hover:text-[#2B2D2F] hover:bg-[#ECE6DB]/70'
                }`}
              >
                <button
                  type="button"
                  onClick={() => onSelectTab(tab.id)}
                  className="max-w-[130px] truncate cursor-pointer"
                >
                  {tab.label}
                </button>
                {tab.isCustom && (
                  <button
                    type="button"
                    onClick={() => void handleDeleteCustomPage(tab.id)}
                    className="rounded p-0.5 text-[#A09A8E] hover:text-[#C86D51] cursor-pointer"
                    title="Delete custom page"
                    aria-label={`Delete ${tab.label}`}
                  >
                    <Trash2 className="h-3 w-3" />
                  </button>
                )}
              </div>
            );
          })}
          <button
            type="button"
            onClick={() => void handleCreatePage()}
            className="mb-1 ml-1 inline-flex shrink-0 items-center gap-1 rounded-lg border border-dashed border-[#C8BFA9] bg-[#FAF7F2]/80 px-2 py-1 text-[11px] font-medium text-[#3A6B5C] hover:border-[#3A6B5C] hover:bg-[#E8F0ED] transition-colors cursor-pointer"
            title="Create a new ruled copy-paper page"
          >
            <Plus className="h-3 w-3" />
            New Page
          </button>
        </div>
      </div>

      {/* Editor Formatting Toolbar */}
      {editor && (
        <div className="relative z-10 flex flex-wrap items-center gap-0.5 border-b border-[#E5DFD3] bg-[#FCF9F4] px-3 py-1.5 pl-10 sm:pl-14">
          <ToolbarBtn
            onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}
            active={editor.isActive('heading', { level: 2 })}
            label="Heading"
          >
            <Heading2 className="h-3.5 w-3.5" />
          </ToolbarBtn>
          <ToolbarBtn
            onClick={() => editor.chain().focus().toggleBold().run()}
            active={editor.isActive('bold')}
            label="Bold"
          >
            <Bold className="h-3.5 w-3.5" />
          </ToolbarBtn>
          <ToolbarBtn
            onClick={() => editor.chain().focus().toggleItalic().run()}
            active={editor.isActive('italic')}
            label="Italic"
          >
            <Italic className="h-3.5 w-3.5" />
          </ToolbarBtn>
          <ToolbarBtn
            onClick={() => editor.chain().focus().toggleHighlight().run()}
            active={editor.isActive('highlight')}
            label="Highlight"
          >
            <Highlighter className="h-3.5 w-3.5" />
          </ToolbarBtn>
          <div className="mx-1 h-4 w-px bg-[#E5DFD3]" />
          <ToolbarBtn
            onClick={() => editor.chain().focus().toggleBulletList().run()}
            active={editor.isActive('bulletList')}
            label="Bullet list"
          >
            <List className="h-3.5 w-3.5" />
          </ToolbarBtn>
          <ToolbarBtn
            onClick={() => editor.chain().focus().toggleTaskList().run()}
            active={editor.isActive('taskList')}
            label="Checklist"
          >
            <ListTodo className="h-3.5 w-3.5" />
          </ToolbarBtn>
          <ToolbarBtn
            onClick={() => editor.chain().focus().toggleCodeBlock().run()}
            active={editor.isActive('codeBlock')}
            label="Code block (DSA/SQL)"
          >
            <Code2 className="h-3.5 w-3.5" />
          </ToolbarBtn>
          <ToolbarBtn
            onClick={() => editor.chain().focus().toggleBlockquote().run()}
            active={editor.isActive('blockquote')}
            label="Formula / Law callout"
          >
            <Quote className="h-3.5 w-3.5" />
          </ToolbarBtn>
          <div className="mx-1 h-4 w-px bg-[#E5DFD3]" />
          <ToolbarBtn onClick={() => editor.chain().focus().undo().run()} label="Undo">
            <Undo2 className="h-3.5 w-3.5" />
          </ToolbarBtn>
          <ToolbarBtn onClick={() => editor.chain().focus().redo().run()} label="Redo">
            <Redo2 className="h-3.5 w-3.5" />
          </ToolbarBtn>
          {isCustomActive && (
            <button
              type="button"
              onClick={() => void handleDeleteCustomPage(activeTab)}
              className="ml-auto inline-flex items-center gap-1 rounded px-2 py-0.5 text-[11px] text-[#A65339] hover:bg-[#F9EBE6] cursor-pointer"
            >
              <Trash2 className="h-3 w-3" />
              Delete page
            </button>
          )}
        </div>
      )}

      {/* Ruled Copy-Paper Writing Canvas */}
      <div className="copy-paper-ruled flex-1 overflow-y-auto">
        <div className="px-4 pt-3 pb-1 pl-[54px] sm:pl-[74px] sm:pr-7">
          <input
            value={title}
            onChange={(e) => handleTitleChange(e.target.value)}
            placeholder="Page title…"
            className="w-full bg-transparent font-serif text-[22px] font-semibold leading-[36px] text-[#2B2D2F] placeholder:text-[#B0A99B] outline-none"
          />
        </div>
        <div className="copy-paper-editor">
          <EditorContent editor={editor} />
        </div>
      </div>
    </section>
  );
};
