# StudyDesk — Nepal Engineering & Lok Sewa Master Tracker

StudyDesk is an offline-first Progressive Web App (PWA) for B.Tech / B.E. CSE graduates preparing for the Nepal Engineering Council (NEC) licensure exam, Federal and Provincial Lok Sewa, Nepal Telecom (NTC), Nepal Rastra Bank (NRB), government commercial banks, NEA, Sakha Adhikrit, and private or remote tech roles.

- **Status:** `v1.0.0` (live on Cloudflare Workers)
- **Live site:** https://studydesk-nepal.hareramkushwaha.com.np/
- **Storage model:** Offline-first IndexedDB (`Dexie.js`) with manual JSON backup and optional Supabase sync

## Features

- **Dashboard & focus bar:** Overall readiness ring, 90-day progress, study hours, mock average, upcoming windows, quick-resume to your last opened notebook page, 25/50-minute Pomodoro timer, streak counter, editable **Today's 1-Thing**, `Ctrl/Cmd + K` global search, **Calm Mode**, and **Light / Dark theme toggle**.
- **Syllabus, study material & booklist:** NEC (10 chapters × 10 marks), Lok Sewa Computer Engineer and Officer (Paper 1 & 2), and Sakha Adhikrit (Stage I & II) with expandable study guides (scope, theorems, numericals, textbooks, Nepali guides, strategy) and a P1–P3 overlap map with free lab links.
- **Question bank & practice lab:** **567 verified MCQs** across NEC, Lok Sewa, NTC, NRB, Banks, and Sakha Adhikrit; **40 structured 10-mark subjective models and interview board Q&As**; dedicated 4-week prep plans for NTC, NRB, Banks, and NEA; randomized 10/25/50-question timed quizzes (0% or 20% negative marking); live IPv4 CIDR subnetting drills; and a 12-minute subjective writing timer.
- **90-day study plan:** Weeks 1–12 checklist (4.5 hrs/day structure), daily study-hour log, and mock test score tracker.
- **Gateways & official portals:** Verified statutory rules and direct links for UGC equivalence, NEC licensure, PSC, NRB, NTC, NEA, Nepal Police, Nepal Army, Madhesh Pradesh PSC (`ppsconline.p2.gov.np`), and Electronic Transaction Act 2063.
- **Job & exam application tracker:** Full-field search, sorting, collapsible filters (`Track`, `NEC Required`, `Application Status`), `Applied` checkboxes, add/edit/delete modal, visible-only CSV export, and collapsible 2027–2028 milestones.
- **Budget & document/quota checklist:** Interactive NPR transition budget calculator plus India academic, Nepal document, and Ward Sifaris → DAO Parsa Madhesi quota checklists.
- **Candidate profile:** Offline credential tracker (degree, CGPA, UGC/NEC/PSC/NRB/NTC IDs, quota status, target exams).
- **Copy-paper notebook:** Tiptap rich-text editor aligned to `28px` ruled lines inside every section with default tabs (`Summary Notes`, `Formula & Law Sheet`, `Mistake Log`), unlimited custom pages (`+ New Page`), manual `Save`, delete custom page, and Markdown export.
- **StudyDesk tutor & NotebookLM bridge:** Server-side Gemini proxy (`POST /api/gemini`) with model selector (`gemini-3.5-flash-lite`, `gemini-3.8-flash`, `gemini-4-hydrogen`, `gemini-4-helium`), automatic fallback, live Candidate Profile context, safe Markdown rendering, persistent chat history, and Markdown source export for Google NotebookLM.

## Prerequisites

- **Node.js** 22 or newer (verified with Node `v24.21.0`)
- **npm** 10 or newer
- **Cloudflare account** (for deployment and Worker secrets)

## Local development

Install dependencies and start the Vite development server:

```bash
npm install
npm run dev
```

Vite serves the frontend locally. Note that `/api/gemini` runs on the Cloudflare Worker; during pure `vite dev` without Wrangler, you can optionally enter a local Gemini API key inside the **AI Tutor** modal (stored only in your browser's `localStorage`).

## Scripts

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the Vite development server |
| `npm run typecheck` | Run strict TypeScript checks for both the app (`tsconfig.json`) and Worker (`worker/tsconfig.json`) |
| `npm run build` | Typecheck the app and build the production PWA bundle into `dist/` |
| `npm run preview` | Preview the built production app locally |
| `npm run deploy` | Build the PWA and deploy the Worker and static assets with Wrangler |

## Configuration

Copy `.env.example` to `.env.local` if you want optional Supabase cloud sync during local builds:

- `VITE_SUPABASE_URL` (optional): Supabase project URL for Realtime sync (`supabase/schema.sql`)
- `VITE_SUPABASE_ANON_KEY` (optional): Supabase public anon key
- `GEMINI_API_KEY` (Worker secret, required for `/api/gemini`): Set directly on Cloudflare Workers — never commit it to Git

To configure the Gemini Worker secret in Cloudflare:

```bash
npx wrangler secret put GEMINI_API_KEY
```

Paste your Gemini API key when prompted. Confirm it is active (without exposing the key):

```bash
curl https://studydesk-nepal.hareramkushwaha.com.np/api/gemini/status
```

Expected output:

```json
{"configured":true}
```

## Deployment

Production deploys automatically on pushes to `main` via **Cloudflare Workers Builds** connected to this repository, using `wrangler.jsonc`.

To deploy manually from your machine:

```bash
npm run typecheck
npm run deploy
```

See [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) for the offline database schema, Worker API contract, state machines, and theme token architecture, and [CHANGELOG.md](CHANGELOG.md) for release notes.

## Security notes

- Never commit `.env`, `.env.local`, `.dev.vars`, or API keys.
- All user data (checklists, notes, mock scores, budget items, profile IDs, chat history) is stored privately in the visitor's browser IndexedDB unless Supabase sync is explicitly configured.
- Do not store portal passwords inside the Candidate Profile ID fields.
