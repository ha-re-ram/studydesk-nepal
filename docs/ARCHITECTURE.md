# Architecture

This document describes the current `v1.0.0` implementation of StudyDesk across the frontend PWA, offline database, theme system, explicit state machines, and Cloudflare Worker backend.

## Stack

- **Frontend:** React 19, Vite 8, TypeScript, Tailwind CSS v4, `lucide-react`
- **Rich-text editor:** Tiptap 3 (`@tiptap/react`, `StarterKit`, `Placeholder`, `Highlight`, `TaskList`, `TaskItem`)
- **Offline database:** IndexedDB via `dexie` and `dexie-react-hooks` (`studydesk-nepal-v1`)
- **PWA:** `vite-plugin-pwa` (Workbox `generateSW`, 13 precached entries)
- **Optional sync:** `@supabase/supabase-js` with schema in `supabase/schema.sql`
- **Backend & hosting:** Cloudflare Workers with Static Assets (`worker/index.ts`, `wrangler.jsonc`)

## Repository layout

```text
├── public/                     # App icons (SVG) and favicon
├── docs/ARCHITECTURE.md        # This architecture reference
├── supabase/schema.sql         # Optional Postgres + RLS + Realtime schema
├── worker/
│   ├── index.ts                # Worker proxy (/api/gemini*) + ASSETS fallback
│   └── tsconfig.json           # Worker-scoped TypeScript config
├── src/
│   ├── components/
│   │   ├── AITutorModal.tsx    # Gemini Tutor + model selector + chat history + NotebookLM bridge
│   │   ├── CopyPaperNotebook.tsx # Ruled 28px Tiptap notebook with custom pages
│   │   ├── FocusBar.tsx        # Pomodoro timer, streak, 1-Thing, search, theme, Calm Mode
│   │   ├── GlobalSearchModal.tsx # Ctrl/Cmd + K jump palette
│   │   ├── InkCheckbox.tsx     # Animated stationery checkbox
│   │   ├── ProgressRing.tsx    # SVG circular readiness gauge
│   │   ├── Sidebar.tsx         # Collapsible oatmeal navigation rail
│   │   ├── SyncModal.tsx       # JSON export/import backup & optional Supabase config
│   │   └── sections/           # Dashboard, Gateways, Plan90, Syllabus, PracticeLab, Roadmap, Budget, Profile
│   ├── data/
│   │   ├── mcqBank.ts          # Barrel export (567 verified MCQs)
│   │   ├── mcqBankCore.ts      # 116 curated core CS/NEC/PSC MCQs
│   │   ├── mcqBankNepal.ts     # 60 curated NTC/NRB/Banks/ICT Law/GK/IQ MCQs
│   │   ├── mcqBankDrills.ts    # 391 deterministic computed numerical/port/HTTP/series MCQs
│   │   ├── subjectiveBank.ts   # Combined 40 subjective & interview models + 4 exam prep plans
│   │   ├── subjectiveExtra.ts  # 30 additional 10-mark models & interview board Q&As
│   │   ├── syllabusData.ts     # Chapter study guides + P1–P3 free resource links
│   │   └── referenceData.ts    # Section metadata, verified portals/rules, career roles, timeline
│   ├── db/
│   │   ├── database.ts         # Dexie schema, helpers & JSON export/import
│   │   ├── seed.ts             # Idempotent first-run database seeder
│   │   └── sync.ts             # Optional last-write-wins Supabase sync client
│   ├── lib/theme.ts            # Light/dark theme state & persistence
│   ├── App.tsx                 # Shell, boot state machine & live Dexie queries
│   ├── index.css               # Tailwind v4 tokens, ruled paper CSS & dark mode tokens
│   ├── main.tsx                # React mount & production SW registration
│   └── types.ts                # Shared domain TypeScript interfaces
├── .env.example                # Optional env/secret variable names (no secrets)
├── CHANGELOG.md                # Release history
├── index.html                  # Fonts, PWA meta tags & no-flash theme bootstrap
├── package.json                # Dependencies & scripts
├── vite.config.ts              # Vite + Tailwind + VitePWA manifest/Workbox config
└── wrangler.jsonc              # Cloudflare Worker, custom domain & observability config
```

## Offline database schema (`Dexie`)

Database name: `studydesk-nepal-v1` (version `1`), defined in `src/db/database.ts`.

| Table | Primary key | Indexes | Purpose |
| --- | --- | --- | --- |
| `checklists` | `id` | `sectionId, category, completed, priority, orderIndex, updatedAt` | Checklists across gateways, 90-day plan, syllabus, roadmap, and docs/quota |
| `notes` | `id` (`sectionId::tabId`) | `sectionId, tabId, updatedAt` | Copy-paper notebook pages (default 3 tabs + custom pages) |
| `budgetItems` | `id` | `category, paid, orderIndex, updatedAt` | Interactive NPR transition budget rows |
| `studyLogs` | `id` | `dayNumber, date, updatedAt` | Daily study hours and MCQ counts |
| `mockTests` | `id` | `mockNumber, date, updatedAt` | Mock exam and quiz results |
| `settings` | `key` | `updatedAt` | App preferences (`todayOneThing`, `studyStreak`, `lastOpenedNote`, `masteredQuestions`, `userProfile`, `careerTrackerState`, `aiSelectedModel`, `aiChatHistory`, `notebookLmUrl`) |

Seeding runs idempotently on boot (`ensureDatabaseSeeded` in `src/db/seed.ts`): each table is seeded only when its count is `0`.

## Explicit state machines

| Module | Type | Valid states |
| --- | --- | --- |
| `src/App.tsx` | `BootState` | `{ status: 'seeding' }` → `{ status: 'ready' }` or `{ status: 'error'; message }` |
| `src/components/CopyPaperNotebook.tsx` | `SaveState` | `'saved'`, `'saving'`, `'error'` |
| `src/components/AITutorModal.tsx` | `TutorPhase` | `{ status: 'idle' }`, `{ status: 'sending' }`, `{ status: 'error'; message }` |
| `src/components/sections/PracticeLabSection.tsx` | `subnetState` | `{ status: 'idle' \| 'correct' \| 'wrong' }` |

## Worker API contract (`worker/index.ts`)

Wrangler routes `/api/*` through the Worker before falling back to static SPA assets (`run_worker_first: ["/api/*"]`, `not_found_handling: "single-page-application"`).

### `GET /api/gemini/status`

Checks whether the `GEMINI_API_KEY` Worker secret is present without exposing its value.

- **Response (`200 OK`):** `{ "configured": true }` or `{ "configured": false }`

### `POST /api/gemini`

Proxies a study prompt server-side to Google's Gemini APIs using `env.GEMINI_API_KEY`.

- **Request body:**
  - `prompt` (string, required, max `16000` characters)
  - `model` (string, optional): one of `gemini-3.5-flash-lite` (default), `gemini-3.8-flash`, `gemini-4-hydrogen`, `gemini-4-helium`
- **Routing and fallback:** Tries the requested model first, then automatically falls back through the remaining allowed models on upstream error or empty parse. Uses `v1beta/interactions` for `gemini-4-*` (`35s` timeout) and `v1beta/models/<model>:generateContent` for Flash models (`22s` timeout).
- **Success (`200 OK`):** `{ "reply": "...", "modelUsed": "..." }`
- **Errors:** `400` invalid JSON/empty/oversized prompt, `503` missing secret or all models temporarily unavailable.

## Theme token system

Light and dark modes switch via `data-theme="light" | "dark"` on `<html>`, persisted under `localStorage["studydesk_theme"]` (`src/lib/theme.ts`) and applied before first paint in `index.html`.

- **Light (`Calm Paper`):** canvas `#FAF7F2`, surface `#FCF9F4`, sidebar `#F1EFEA`, ink `#2B2D2F`, forest `#3A6B5C`, terracotta `#C86D51`.
- **Dark (`5-Rule Crafted Dark Grey`):** base `#121417`, elevated surfaces `#1C1F24` and `#262A31`, sidebar `#181B20`, primary ink `#E6E8EB`, muted ink `#A0A6AE`, desaturated sage `#5F9685` / `#7FB2A2`, desaturated clay `#C2836E` / `#D49B86`, with drop shadows disabled in dark mode.
