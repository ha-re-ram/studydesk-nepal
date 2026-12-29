import React, { useEffect, useMemo, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import {
  CheckCircle2,
  ClipboardCheck,
  Code2,
  Eye,
  EyeOff,
  Layers,
  Network,
  Pause,
  Play,
  RefreshCw,
  RotateCcw,
  Search,
  Sparkles,
  Trophy,
  XCircle,
} from 'lucide-react';
import { ALL_MCQS, ALL_MCQ_SUBJECTS, type BankMCQ, type ExamTag } from '../../data/mcqBank';
import { EXAM_PREP_TRACKS, SUBJECTIVE_MODELS } from '../../data/subjectiveBank';
import { db, setSetting } from '../../db/database';

interface PracticeLabSectionProps {
  onOpenAITutor: () => void;
}

const EXAM_FILTERS: Array<'All' | ExamTag> = [
  'All',
  'NEC',
  'Lok Sewa',
  'NTC',
  'NRB',
  'Banks',
  'Sakha Adhikrit',
];

interface SubnetProblem {
  ip: string;
  cidr: number;
  mask: string;
  subnets: number;
  hosts: number;
}

function makeSubnetProblem(): SubnetProblem {
  const cidr = 25 + Math.floor(Math.random() * 6);
  const hostBits = 32 - cidr;
  const borrowed = cidr - 24;
  const lastOctet = 256 - Math.pow(2, hostBits);
  const third = 1 + Math.floor(Math.random() * 200);
  return {
    ip: `192.168.${third}.0/${cidr}`,
    cidr,
    mask: `255.255.255.${lastOctet}`,
    subnets: Math.pow(2, borrowed),
    hosts: Math.pow(2, hostBits) - 2,
  };
}

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export const PracticeLabSection: React.FC<PracticeLabSectionProps> = ({ onOpenAITutor }) => {
  const [tab, setTab] = useState<'mcqs' | 'quiz' | 'subjective' | 'plans' | 'subnet'>('mcqs');

  const masteredRow = useLiveQuery(() => db.settings.get('masteredQuestions'), []);
  const masteredIds = useMemo<string[]>(
    () => (Array.isArray(masteredRow?.value) ? (masteredRow.value as string[]) : []),
    [masteredRow]
  );

  const toggleMastered = async (id: string) => {
    const next = masteredIds.includes(id)
      ? masteredIds.filter((x) => x !== id)
      : [...masteredIds, id];
    await setSetting('masteredQuestions', next);
  };

  // --- TAB 1: 500+ MCQ BANK WITH EXAM + SUBJECT FILTER & PAGINATION ---
  const [examFilter, setExamFilter] = useState<'All' | ExamTag>('All');
  const [subjectFilter, setSubjectFilter] = useState('All');
  const [query, setQuery] = useState('');
  const [page, setPage] = useState(1);
  const [revealed, setRevealed] = useState<Record<string, boolean>>({});
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const PAGE_SIZE = 20;

  const filteredMcqs = useMemo(() => {
    const q = query.trim().toLowerCase();
    return ALL_MCQS.filter((m) => {
      if (examFilter !== 'All' && !m.exam.includes(examFilter)) return false;
      if (subjectFilter !== 'All' && m.subject !== subjectFilter) return false;
      if (!q) return true;
      return `${m.question} ${m.explanation} ${m.subject} ${m.options.join(' ')}`
        .toLowerCase()
        .includes(q);
    });
  }, [examFilter, subjectFilter, query]);

  const totalPages = Math.max(1, Math.ceil(filteredMcqs.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const pageMcqs = filteredMcqs.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  useEffect(() => {
    setPage(1);
  }, [examFilter, subjectFilter, query]);

  const copyText = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      window.setTimeout(() => setCopiedId(null), 1400);
    } catch {
      // Clipboard optional
    }
  };

  // --- TAB 2: RANDOMIZED TIMED QUIZ (10 / 25 / 50 MCQs) ---
  const [quizSize, setQuizSize] = useState<10 | 25 | 50>(25);
  const [quizExam, setQuizExam] = useState<'All' | ExamTag>('All');
  const [quizNegMode, setQuizNegMode] = useState<'nec' | 'psc'>('nec');
  const [quizPool, setQuizPool] = useState<BankMCQ[]>(() => shuffle(ALL_MCQS).slice(0, 25));
  const [quizIdx, setQuizIdx] = useState(0);
  const [quizAnswers, setQuizAnswers] = useState<Record<string, number>>({});
  const [quizDone, setQuizDone] = useState(false);
  const [savedMockMsg, setSavedMockMsg] = useState<string | null>(null);

  const startNewQuiz = (size = quizSize, ex = quizExam) => {
    const base = ex === 'All' ? ALL_MCQS : ALL_MCQS.filter((m) => m.exam.includes(ex));
    const picked = shuffle(base).slice(0, Math.min(size, base.length));
    setQuizPool(picked);
    setQuizIdx(0);
    setQuizAnswers({});
    setQuizDone(false);
    setSavedMockMsg(null);
  };

  const currentQ = quizPool[quizIdx];
  const quizStats = useMemo(() => {
    let correct = 0;
    let wrong = 0;
    for (const q of quizPool) {
      if (quizAnswers[q.id] === undefined) continue;
      if (quizAnswers[q.id] === q.correctIndex) correct++;
      else wrong++;
    }
    const net = quizNegMode === 'nec' ? correct : Math.max(0, correct - wrong * 0.2);
    const pct = quizPool.length ? (net / quizPool.length) * 100 : 0;
    return { correct, wrong, net, pct };
  }, [quizPool, quizAnswers, quizNegMode]);

  const saveQuizToMockTracker = async () => {
    const count = await db.mockTests.count();
    await db.mockTests.put({
      id: `mock-quiz-${Date.now()}`,
      mockNumber: count + 1,
      date: new Date().toISOString().slice(0, 10),
      targetExam: `${quizExam === 'All' ? 'Mixed' : quizExam} Quiz (${quizNegMode === 'nec' ? 'No Neg.' : '20% Neg.'})`,
      totalMarks: quizPool.length,
      correctMarks: quizStats.correct,
      wrongAnswers: quizStats.wrong,
      weakChapters: 'Saved from 500+ MCQ Practice Quiz',
      updatedAt: new Date().toISOString(),
    });
    setSavedMockMsg('Saved straight to your 90-Day Mock Tracker!');
  };

  // --- TAB 3: SUBJECTIVE 10-MARK MODELS + INTERVIEW + TIMER ---
  const [subFilter, setSubFilter] = useState<'All' | ExamTag>('All');
  const [subType, setSubType] = useState<'All' | '10M' | 'Interview'>('All');
  const [subQuery, setSubQuery] = useState('');
  const [subRevealed, setSubRevealed] = useState<Record<string, boolean>>({});
  const [ansTimerSec, setAnsTimerSec] = useState(12 * 60);
  const [ansRunning, setAnsRunning] = useState(false);

  useEffect(() => {
    if (!ansRunning) return;
    const t = window.setInterval(() => {
      setAnsTimerSec((prev) => {
        if (prev <= 1) {
          setAnsRunning(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(t);
  }, [ansRunning]);

  const filteredSubj = useMemo(() => {
    const q = subQuery.trim().toLowerCase();
    return SUBJECTIVE_MODELS.filter((s) => {
      if (subFilter !== 'All' && !s.exam.includes(subFilter)) return false;
      const isInterview = s.marks.toLowerCase().includes('oral') || s.subject.toLowerCase().includes('interview');
      if (subType === 'Interview' && !isInterview) return false;
      if (subType === '10M' && isInterview) return false;
      if (q && !`${s.question} ${s.outline} ${s.subject}`.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [subFilter, subType, subQuery]);

  // --- TAB 5: SUBNET DRILL ---
  const [problem, setProblem] = useState<SubnetProblem>(() => makeSubnetProblem());
  const [maskIn, setMaskIn] = useState('');
  const [subIn, setSubIn] = useState('');
  const [hostIn, setHostIn] = useState('');
  const [subnetState, setSubnetState] = useState<{ status: 'idle' | 'correct' | 'wrong' }>({
    status: 'idle',
  });
  const subnetResult = subnetState.status === 'idle' ? null : subnetState.status;
  const setSubnetResult = (r: 'correct' | 'wrong' | null) =>
    setSubnetState({ status: r ?? 'idle' });
  const [subnetStreak, setSubnetStreak] = useState(0);

  const checkSubnet = (e: React.FormEvent) => {
    e.preventDefault();
    const ok =
      maskIn.trim() === problem.mask &&
      Number(subIn) === problem.subnets &&
      Number(hostIn) === problem.hosts;
    setSubnetResult(ok ? 'correct' : 'wrong');
    setSubnetStreak((s) => (ok ? s + 1 : 0));
  };

  const nextSubnet = () => {
    setProblem(makeSubnetProblem());
    setMaskIn('');
    setSubIn('');
    setHostIn('');
    setSubnetResult(null);
  };

  return (
    <div className="space-y-5 animate-paper-turn">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="font-serif text-[25px] font-semibold text-[#2B2D2F] leading-tight">
            {ALL_MCQS.length}+ MCQ Bank &amp; Exam Practice Hub
          </h2>
          <p className="mt-0.5 text-[13px] text-[#66696C]">
            Dedicated prep for <strong>NEC, Lok Sewa, NTC, NRB, Govt Banks &amp; Sakha Adhikrit</strong>.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <div className="rounded-xl border border-[#E5DFD3] bg-[#FCF9F4] px-3 py-1.5 text-[12px] font-medium text-[#3A6B5C]">
            Mastered: <span className="font-mono font-semibold">{masteredIds.length}</span> / {ALL_MCQS.length}
          </div>
          <button
            type="button"
            onClick={onOpenAITutor}
            className="inline-flex items-center gap-1 rounded-xl bg-[#C86D51] px-3 py-1.5 text-[12px] font-medium text-[#FAF7F2] hover:bg-[#B45E44] cursor-pointer"
          >
            <Sparkles className="h-3.5 w-3.5" />
            Ask Gemini / NotebookLM
          </button>
        </div>
      </div>

      {/* Mode Tabs */}
      <div className="flex flex-wrap gap-1.5 rounded-xl border border-[#E5DFD3] bg-[#F1EFEA] p-1">
        {(
          [
            { id: 'mcqs', label: `MCQ Bank (${ALL_MCQS.length})`, icon: Eye },
            { id: 'quiz', label: 'Timed Quiz', icon: Trophy },
            { id: 'subjective', label: `Subjective & Interview (${SUBJECTIVE_MODELS.length})`, icon: Code2 },
            { id: 'plans', label: 'NTC / NRB / Bank Plans', icon: Layers },
            { id: 'subnet', label: 'CIDR Drill', icon: Network },
          ] as const
        ).map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            type="button"
            onClick={() => setTab(id)}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-[12px] font-medium transition-colors cursor-pointer ${
              tab === id ? 'bg-[#FAF7F2] text-[#2B2D2F] shadow-xs' : 'text-[#66696C] hover:text-[#2B2D2F]'
            }`}
          >
            <Icon className="h-3.5 w-3.5 text-[#C86D51]" />
            {label}
          </button>
        ))}
      </div>

      {/* TAB 1: 550+ MCQ BANK */}
      {tab === 'mcqs' && (
        <div className="space-y-3.5">
          <div className="flex flex-col gap-2 sm:flex-row">
            <div className="flex flex-1 items-center gap-2 rounded-xl border border-[#E5DFD3] bg-[#FCF9F4] px-3 py-2">
              <Search className="h-4 w-4 text-[#8A857C]" />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search 500+ MCQs (e.g., GPON, RTGS, BCNF, port 443, PERT, ETA 2063)…"
                className="w-full bg-transparent text-[13px] text-[#2B2D2F] outline-none"
              />
            </div>
            <select
              value={subjectFilter}
              onChange={(e) => setSubjectFilter(e.target.value)}
              className="rounded-xl border border-[#E5DFD3] bg-[#FCF9F4] px-3 py-2 text-[12.5px] font-medium text-[#2B2D2F]"
            >
              {ALL_MCQ_SUBJECTS.map((s) => (
                <option key={s} value={s}>
                  {s === 'All' ? 'All Subjects' : s}
                </option>
              ))}
            </select>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {EXAM_FILTERS.map((ex) => (
              <button
                key={ex}
                type="button"
                onClick={() => setExamFilter(ex)}
                className={`rounded-lg border px-2.5 py-1 text-[11.5px] font-medium cursor-pointer ${
                  examFilter === ex
                    ? 'bg-[#2B2D2F] border-[#2B2D2F] text-[#FAF7F2]'
                    : 'bg-[#FCF9F4] border-[#E5DFD3] text-[#5C5F62] hover:border-[#C8BFA9]'
                }`}
              >
                {ex}
              </button>
            ))}
          </div>

          <div className="flex items-center justify-between text-[12px] text-[#7A756C]">
            <span>
              Showing <strong>{filteredMcqs.length}</strong> MCQs • Page {safePage} / {totalPages}
            </span>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                disabled={safePage <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="rounded-lg border border-[#DCD5C7] bg-[#FCF9F4] px-2.5 py-1 text-[11.5px] disabled:opacity-40 cursor-pointer"
              >
                Prev
              </button>
              <button
                type="button"
                disabled={safePage >= totalPages}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                className="rounded-lg border border-[#DCD5C7] bg-[#FCF9F4] px-2.5 py-1 text-[11.5px] disabled:opacity-40 cursor-pointer"
              >
                Next
              </button>
            </div>
          </div>

          <div className="space-y-2.5">
            {pageMcqs.map((m) => {
              const show = Boolean(revealed[m.id]);
              const mastered = masteredIds.includes(m.id);
              return (
                <article
                  key={m.id}
                  className={`rounded-2xl border p-3.5 transition-colors ${
                    mastered ? 'border-[#C6D8D1] bg-[#E8F0ED]/35' : 'border-[#E5DFD3] bg-[#FCF9F4]'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-1">
                    <div className="flex flex-wrap items-center gap-1.5 text-[10.5px]">
                      <span className="font-mono text-[#8A857C]">{m.id.toUpperCase()}</span>
                      <span className="rounded bg-[#F9EBE6] px-1.5 py-0.2 font-semibold text-[#A65339]">
                        {m.priority}
                      </span>
                      <span className="font-semibold text-[#3A6B5C]">{m.subject}</span>
                      {m.exam.map((e) => (
                        <span key={e} className="rounded bg-[#EFECE4] px-1.5 py-0.2 text-[#5C5F62]">
                          {e}
                        </span>
                      ))}
                    </div>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() =>
                          void copyText(
                            m.id,
                            `Q: ${m.question}\nAnswer: ${m.options[m.correctIndex]}\n${m.explanation}`
                          )
                        }
                        className="inline-flex items-center gap-1 rounded-md border border-[#DCD5C7] bg-[#FAF7F2] px-2 py-0.5 text-[10.5px] text-[#5C5F62] cursor-pointer"
                      >
                        <ClipboardCheck className="h-3 w-3" />
                        {copiedId === m.id ? 'Copied!' : 'Copy'}
                      </button>
                      <button
                        type="button"
                        onClick={() => void toggleMastered(m.id)}
                        className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-[10.5px] font-medium cursor-pointer ${
                          mastered
                            ? 'bg-[#3A6B5C] border-[#3A6B5C] text-[#FAF7F2]'
                            : 'bg-[#FAF7F2] border-[#DCD5C7] text-[#5C5F62]'
                        }`}
                      >
                        <CheckCircle2 className="h-3 w-3" />
                        {mastered ? 'Mastered' : 'Master'}
                      </button>
                    </div>
                  </div>
                  <p className="text-[13.5px] font-medium text-[#2B2D2F]">{m.question}</p>
                  <div className="mt-2 grid grid-cols-1 gap-1.5 sm:grid-cols-2">
                    {m.options.map((opt, idx) => {
                      const isCorrect = show && idx === m.correctIndex;
                      return (
                        <div
                          key={opt}
                          className={`rounded-lg border px-2.5 py-1.5 text-[12px] ${
                            isCorrect
                              ? 'border-[#3A6B5C] bg-[#E8F0ED] text-[#20453A] font-semibold'
                              : 'border-[#EAE4D9] bg-[#FAF7F2] text-[#4F5255]'
                          }`}
                        >
                          <span className="font-mono mr-1.5 text-[#8A857C]">
                            {String.fromCharCode(65 + idx)}.
                          </span>
                          {opt}
                        </div>
                      );
                    })}
                  </div>
                  <div className="mt-2 flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setRevealed((p) => ({ ...p, [m.id]: !p[m.id] }))}
                      className="inline-flex items-center gap-1 rounded-lg bg-[#F1EFEA] px-2.5 py-1 text-[11.5px] font-medium text-[#2B2D2F] hover:bg-[#E5DFD3] cursor-pointer"
                    >
                      {show ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                      {show ? 'Hide Answer' : 'Show Answer'}
                    </button>
                  </div>
                  {show && (
                    <div className="mt-2 rounded-lg bg-[#F5F0E8] px-3 py-2 text-[12px] text-[#2B2D2F]">
                      <strong className="text-[#3A6B5C]">Correct: {m.options[m.correctIndex]}</strong>
                      <div className="mt-0.5 text-[#4F5255]">{m.explanation}</div>
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 2: RANDOMIZED TIMED QUIZ */}
      {tab === 'quiz' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#E5DFD3] bg-[#FCF9F4] p-3">
            <div className="flex flex-wrap items-center gap-2 text-[12px]">
              <select
                value={quizExam}
                onChange={(e) => {
                  const ex = e.target.value as 'All' | ExamTag;
                  setQuizExam(ex);
                  startNewQuiz(quizSize, ex);
                }}
                className="rounded-lg border border-[#DCD5C7] bg-[#FAF7F2] px-2 py-1 font-medium text-[#2B2D2F]"
              >
                {EXAM_FILTERS.map((ex) => (
                  <option key={ex} value={ex}>
                    {ex === 'All' ? 'All Exams' : ex}
                  </option>
                ))}
              </select>
              <select
                value={quizSize}
                onChange={(e) => {
                  const sz = Number(e.target.value) as 10 | 25 | 50;
                  setQuizSize(sz);
                  startNewQuiz(sz, quizExam);
                }}
                className="rounded-lg border border-[#DCD5C7] bg-[#FAF7F2] px-2 py-1 font-mono"
              >
                <option value={10}>10 Qs</option>
                <option value={25}>25 Qs</option>
                <option value={50}>50 Qs</option>
              </select>
              <button
                type="button"
                onClick={() => setQuizNegMode((m) => (m === 'nec' ? 'psc' : 'nec'))}
                className={`rounded-lg px-2.5 py-1 font-medium cursor-pointer ${
                  quizNegMode === 'nec' ? 'bg-[#3A6B5C] text-[#FAF7F2]' : 'bg-[#C86D51] text-[#FAF7F2]'
                }`}
              >
                {quizNegMode === 'nec' ? 'NEC (0% Neg.)' : 'PSC/NRB (20% Neg.)'}
              </button>
              <button
                type="button"
                onClick={() => startNewQuiz()}
                className="inline-flex items-center gap-1 rounded-lg border border-[#DCD5C7] bg-[#F1EFEA] px-2.5 py-1 text-[11.5px] cursor-pointer"
              >
                <RefreshCw className="h-3 w-3" /> Shuffle
              </button>
            </div>
            <div className="font-mono text-[12px] text-[#2B2D2F]">
              <strong className="text-[#3A6B5C]">{quizStats.correct}</strong>✓ /{' '}
              <strong className="text-[#A65339]">{quizStats.wrong}</strong>✗ ({quizStats.pct.toFixed(0)}%)
            </div>
          </div>

          {!quizDone && currentQ ? (
            <div className="rounded-2xl border border-[#E5DFD3] bg-[#FCF9F4] p-5 space-y-4">
              <div className="flex items-center justify-between text-[12px] text-[#7A756C]">
                <span>
                  Q {quizIdx + 1} / {quizPool.length} • <strong>{currentQ.subject}</strong>
                </span>
                <span className="rounded bg-[#EFECE4] px-2 py-0.5">{currentQ.exam.join(', ')}</span>
              </div>
              <h3 className="text-[15.5px] font-semibold text-[#2B2D2F] leading-relaxed">
                {currentQ.question}
              </h3>
              <div className="space-y-2">
                {currentQ.options.map((opt, idx) => {
                  const chosen = quizAnswers[currentQ.id];
                  const answered = chosen !== undefined;
                  const correct = idx === currentQ.correctIndex;
                  const picked = chosen === idx;
                  let cls = 'border-[#E5DFD3] bg-[#FAF7F2] hover:border-[#C86D51]/60';
                  if (answered) {
                    if (correct) cls = 'border-[#3A6B5C] bg-[#E8F0ED] text-[#20453A] font-medium';
                    else if (picked) cls = 'border-[#C86D51] bg-[#F9EBE6] text-[#8E3F28]';
                    else cls = 'border-[#ECE6DB] bg-[#F6F3ED] text-[#8A857C]';
                  }
                  return (
                    <button
                      key={opt}
                      type="button"
                      disabled={answered}
                      onClick={() => setQuizAnswers((p) => ({ ...p, [currentQ.id]: idx }))}
                      className={`flex w-full items-center justify-between rounded-xl border px-3.5 py-2.5 text-left text-[13px] transition-colors cursor-pointer disabled:cursor-default ${cls}`}
                    >
                      <span>{opt}</span>
                      {answered && correct && <CheckCircle2 className="h-4 w-4 text-[#3A6B5C]" />}
                      {answered && picked && !correct && <XCircle className="h-4 w-4 text-[#C86D51]" />}
                    </button>
                  );
                })}
              </div>
              {quizAnswers[currentQ.id] !== undefined && (
                <div className="rounded-xl bg-[#F5F0E8] p-3 text-[12.5px] text-[#2B2D2F]">
                  {currentQ.explanation}
                </div>
              )}
              <div className="flex justify-between pt-1">
                <button
                  type="button"
                  disabled={quizIdx === 0}
                  onClick={() => setQuizIdx((i) => Math.max(0, i - 1))}
                  className="rounded-xl border border-[#DCD5C7] bg-[#F1EFEA] px-3 py-1.5 text-[12px] disabled:opacity-40 cursor-pointer"
                >
                  Previous
                </button>
                {quizIdx < quizPool.length - 1 ? (
                  <button
                    type="button"
                    onClick={() => setQuizIdx((i) => i + 1)}
                    className="rounded-xl bg-[#3A6B5C] px-4 py-1.5 text-[12.5px] font-medium text-[#FAF7F2] cursor-pointer"
                  >
                    Next
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => setQuizDone(true)}
                    className="rounded-xl bg-[#C86D51] px-4 py-1.5 text-[12.5px] font-medium text-[#FAF7F2] cursor-pointer"
                  >
                    Finish Quiz
                  </button>
                )}
              </div>
            </div>
          ) : (
            <div className="rounded-2xl border border-[#E5DFD3] bg-[#FCF9F4] p-6 text-center space-y-3">
              <Trophy className="mx-auto h-9 w-9 text-[#C86D51]" />
              <h3 className="font-serif text-[22px] font-semibold">
                Final Score: {quizStats.pct.toFixed(1)}%
              </h3>
              <p className="text-[13px] text-[#66696C]">
                {quizStats.correct} right • {quizStats.wrong} wrong • Net {quizStats.net.toFixed(1)} / {quizPool.length}
              </p>
              <div className="flex flex-wrap justify-center gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => void saveQuizToMockTracker()}
                  className="rounded-xl bg-[#3A6B5C] px-4 py-2 text-[12.5px] font-medium text-[#FAF7F2] cursor-pointer"
                >
                  Save to Mock Tracker
                </button>
                <button
                  type="button"
                  onClick={() => startNewQuiz()}
                  className="inline-flex items-center gap-1 rounded-xl border border-[#DCD5C7] bg-[#F1EFEA] px-4 py-2 text-[12.5px] font-medium cursor-pointer"
                >
                  <RotateCcw className="h-3.5 w-3.5" /> New Random Set
                </button>
              </div>
              {savedMockMsg && <div className="text-[12px] text-[#3A6B5C] font-medium">{savedMockMsg}</div>}
            </div>
          )}
        </div>
      )}

      {/* TAB 3: 10-MARK SUBJECTIVE MODELS & INTERVIEW Q&As */}
      {tab === 'subjective' && (
        <div className="space-y-3.5">
          <div className="space-y-2.5 rounded-xl border border-[#E5DFD3] bg-[#FCF9F4] p-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap gap-1.5">
                {(['All', '10M', 'Interview'] as const).map((tp) => (
                  <button
                    key={tp}
                    type="button"
                    onClick={() => setSubType(tp)}
                    className={`rounded-lg px-2.5 py-1 text-[11.5px] font-semibold cursor-pointer ${
                      subType === tp ? 'bg-[#C86D51] text-[#FAF7F2]' : 'bg-[#F1EFEA] text-[#5C5F62]'
                    }`}
                  >
                    {tp === 'All' ? `All (${SUBJECTIVE_MODELS.length})` : tp === '10M' ? '10-Mark Models' : 'Interview Board'}
                  </button>
                ))}
              </div>
              <div className="flex items-center gap-1.5 rounded-xl bg-[#F5F0E8] px-2.5 py-1">
                <span className="font-mono text-[12.5px] font-semibold">
                  {String(Math.floor(ansTimerSec / 60)).padStart(2, '0')}:
                  {String(ansTimerSec % 60).padStart(2, '0')}
                </span>
                <button
                  type="button"
                  onClick={() => setAnsRunning((r) => !r)}
                  className="rounded bg-[#3A6B5C] p-1 text-[#FAF7F2] cursor-pointer"
                  title="12-min subjective writing timer"
                >
                  {ansRunning ? <Pause className="h-3 w-3" /> : <Play className="h-3 w-3" />}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setAnsRunning(false);
                    setAnsTimerSec(12 * 60);
                  }}
                  className="rounded p-1 text-[#7A756C] hover:bg-[#EAE4D9] cursor-pointer"
                >
                  <RotateCcw className="h-3 w-3" />
                </button>
              </div>
            </div>

            <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
              <div className="flex flex-1 items-center gap-2 rounded-lg border border-[#DCD5C7] bg-[#FAF7F2] px-2.5 py-1.5">
                <Search className="h-3.5 w-3.5 text-[#8A857C]" />
                <input
                  value={subQuery}
                  onChange={(e) => setSubQuery(e.target.value)}
                  placeholder="Search FTTH, RTGS, TCP, DMA, ETA 2063, ransomware…"
                  className="w-full bg-transparent text-[12.5px] text-[#2B2D2F] outline-none"
                />
              </div>
              <div className="flex flex-wrap gap-1">
                {EXAM_FILTERS.map((ex) => (
                  <button
                    key={ex}
                    type="button"
                    onClick={() => setSubFilter(ex)}
                    className={`rounded-lg border px-2 py-1 text-[11px] font-medium cursor-pointer ${
                      subFilter === ex
                        ? 'bg-[#2B2D2F] border-[#2B2D2F] text-[#FAF7F2]'
                        : 'bg-[#FAF7F2] border-[#E5DFD3] text-[#5C5F62]'
                    }`}
                  >
                    {ex}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {filteredSubj.map((s) => {
            const open = Boolean(subRevealed[s.id]);
            return (
              <div key={s.id} className="rounded-2xl border border-[#E5DFD3] bg-[#FCF9F4] p-4 space-y-2.5">
                <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
                  <span className="rounded bg-[#F9EBE6] px-1.5 py-0.5 font-semibold text-[#A65339]">
                    {s.marks}
                  </span>
                  <span className="font-semibold text-[#3A6B5C]">{s.subject}</span>
                  {s.exam.map((e) => (
                    <span key={e} className="rounded bg-[#EFECE4] px-1.5 py-0.5 text-[#5C5F62]">
                      {e}
                    </span>
                  ))}
                </div>
                <p className="text-[14px] font-medium text-[#2B2D2F] leading-relaxed">{s.question}</p>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => setSubRevealed((p) => ({ ...p, [s.id]: !p[s.id] }))}
                    className="inline-flex items-center gap-1 rounded-lg bg-[#F1EFEA] px-3 py-1.5 text-[12px] font-medium cursor-pointer"
                  >
                    {open ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                    {open ? 'Hide Structure' : 'Reveal 10-Mark Structure'}
                  </button>
                  <button
                    type="button"
                    onClick={() => void copyText(s.id, `${s.question}\n\n${s.outline}`)}
                    className="inline-flex items-center gap-1 rounded-lg border border-[#DCD5C7] px-2.5 py-1.5 text-[11.5px] text-[#5C5F62] cursor-pointer"
                  >
                    <ClipboardCheck className="h-3 w-3" />
                    {copiedId === s.id ? 'Copied!' : 'Copy Outline'}
                  </button>
                </div>
                {open && (
                  <pre className="whitespace-pre-wrap rounded-xl border border-[#C6D8D1] bg-[#E8F0ED]/45 p-3 font-mono text-[12px] leading-relaxed text-[#2B2D2F]">
                    {s.outline}
                  </pre>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* TAB 4: DEDICATED NTC, NRB, GOVT BANKS & NEA PREP PLANS */}
      {tab === 'plans' && (
        <div className="space-y-4">
          {EXAM_PREP_TRACKS.map((tr) => (
            <div key={tr.id} className="rounded-2xl border border-[#E5DFD3] bg-[#FCF9F4] p-4 space-y-3">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <span className="rounded-md bg-[#C86D51]/15 px-2 py-0.5 text-[11px] font-semibold text-[#A65339]">
                    {tr.badge}
                  </span>
                  <h3 className="mt-1 font-serif text-[18px] font-semibold text-[#2B2D2F]">
                    {tr.exam}
                  </h3>
                </div>
                <span className="rounded-lg bg-[#E8F0ED] px-2.5 py-1 text-[11px] font-medium text-[#3A6B5C]">
                  {tr.necRule}
                </span>
              </div>
              <div className="flex flex-wrap gap-3 text-[12px] text-[#5C5F62]">
                <span><strong>Pay:</strong> {tr.pay}</span>
                <span>• <strong>Window:</strong> {tr.calendar}</span>
              </div>
              <div>
                <div className="text-[11.5px] font-semibold text-[#2B2D2F] mb-1">High-Yield Syllabus Focus</div>
                <ul className="list-disc pl-5 text-[12.5px] text-[#4F5255] space-y-0.5">
                  {tr.focusAreas.map((f) => (
                    <li key={f}>{f}</li>
                  ))}
                </ul>
              </div>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {tr.fourWeekPlan.map((w) => (
                  <div key={w.week} className="rounded-xl border border-[#EAE4D9] bg-[#FAF7F2] p-2.5">
                    <div className="text-[11px] font-semibold text-[#C86D51]">{w.week}</div>
                    <div className="text-[12px] text-[#2B2D2F]">{w.goal}</div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* TAB 5: IPv4 CIDR SUBNETTING DRILL */}
      {tab === 'subnet' && (
        <div className="rounded-2xl border border-[#E5DFD3] bg-[#FCF9F4] p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="font-serif text-[20px] font-semibold text-[#2B2D2F]">
                IPv4 CIDR Subnetting Drill
              </h3>
              <p className="text-[12.5px] text-[#66696C]">
                Practice /25 to /30 subnetting for NEC, Lok Sewa, NTC &amp; NRB.
              </p>
            </div>
            <span className="rounded-xl bg-[#E8F0ED] px-3 py-1 font-mono text-[12px] font-semibold text-[#3A6B5C]">
              Streak: {subnetStreak}
            </span>
          </div>
          <div className="rounded-xl border border-[#DFD8CA] bg-[#FAF7F2] p-4 text-center">
            <div className="font-mono text-[26px] font-semibold text-[#C86D51]">{problem.ip}</div>
          </div>
          <form onSubmit={checkSubnet} className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <label className="text-[12px] text-[#5C5F62]">
              Subnet Mask
              <input
                value={maskIn}
                onChange={(e) => setMaskIn(e.target.value)}
                placeholder="255.255.255.xxx"
                className="mt-1 w-full rounded-lg border border-[#DCD5C7] bg-[#FAF7F2] px-3 py-2 font-mono text-[13px]"
              />
            </label>
            <label className="text-[12px] text-[#5C5F62]">
              Subnets (vs /24)
              <input
                type="number"
                value={subIn}
                onChange={(e) => setSubIn(e.target.value)}
                placeholder="e.g., 4"
                className="mt-1 w-full rounded-lg border border-[#DCD5C7] bg-[#FAF7F2] px-3 py-2 font-mono text-[13px]"
              />
            </label>
            <label className="text-[12px] text-[#5C5F62]">
              Usable Hosts
              <input
                type="number"
                value={hostIn}
                onChange={(e) => setHostIn(e.target.value)}
                placeholder="e.g., 62"
                className="mt-1 w-full rounded-lg border border-[#DCD5C7] bg-[#FAF7F2] px-3 py-2 font-mono text-[13px]"
              />
            </label>
            <div className="sm:col-span-3 flex gap-2">
              <button type="submit" className="rounded-xl bg-[#3A6B5C] px-4 py-2 text-[12.5px] font-medium text-[#FAF7F2] cursor-pointer">
                Check Answer
              </button>
              <button type="button" onClick={nextSubnet} className="inline-flex items-center gap-1 rounded-xl border border-[#DCD5C7] bg-[#F1EFEA] px-4 py-2 text-[12.5px] cursor-pointer">
                <RefreshCw className="h-3.5 w-3.5" /> New Problem
              </button>
            </div>
          </form>
          {subnetResult && (
            <div className={`rounded-xl border p-3.5 text-[12.5px] ${subnetResult === 'correct' ? 'border-[#C6D8D1] bg-[#E8F0ED] text-[#20453A]' : 'border-[#E8C5B8] bg-[#F9EBE6] text-[#8E3F28]'}`}>
              <strong>{subnetResult === 'correct' ? 'Correct!' : 'Check the math:'}</strong>{' '}
              Mask = <code>{problem.mask}</code> • Subnets = <code>{problem.subnets}</code> • Hosts = <code>{problem.hosts}</code>.
            </div>
          )}
        </div>
      )}
    </div>
  );
};
