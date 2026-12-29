# Changelog

All notable changes to StudyDesk are documented in this file.

## [1.0.0] - 2026-12-29

### Added
- **Calm Paper PWA shell:** Warm stationery palette, `Newsreader` + `DM Sans` + `JetBrains Mono` typography, dot-grid desk canvas, hairline-ruled ledger lists, terracotta active bookmark rail, collapsible sidebar, `Ctrl/Cmd + K` global search, **Calm Mode**, and `25/50 min` Pomodoro Focus Bar with streak counter and editable **Today's 1-Thing**.
- **5-Rule Dark Mode:** Token-driven dark grey palette (`#121417` base, `#1C1F24` / `#262A31` surfaces, `#E6E8EB` / `#A0A6AE` text, desaturated sage and clay accents) with a Sun/Moon toggle and zero-flash startup script.
- **Offline-first database & sync:** Dexie.js IndexedDB schema (`studydesk-nepal-v1`), JSON export/import backup, and optional Supabase Realtime last-write-wins sync (`supabase/schema.sql`).
- **Copy-Paper Notebook:** Tiptap rich-text editor aligned to `28px` ruled lines inside every section, default tabs (`Summary Notes`, `Formula & Law Sheet`, `Mistake Log`), custom page creation/deletion, manual save button, and Markdown export.
- **Learning & Practice Hub:**
  - Rich expandable syllabus study guides and P1–P3 free resource map.
  - **567 verified MCQs** (116 core CS/NEC/PSC, 60 Nepal/NTC/NRB/Banks/ICT Law/GK/IQ, 391 computed numerical/port/HTTP/series drills).
  - **40 structured 10-mark subjective models and interview board Q&As** with a 12-minute timer.
  - Dedicated 4-week preparation plans for **NTC**, **NRB**, **Govt Banks**, and **NEA**.
  - Randomized 10/25/50-question timed quiz mode (0% or 20% negative marking) saving directly to the Mock Tracker, plus a live IPv4 CIDR subnetting drill.
- **Live Job & Exam Application Tracker:** 4-tile summary KPI strip, full-field search, sorting, collapsible filters (`Track`, `NEC Required`, `Application Status`), `Applied` checkboxes, add/edit/delete opportunity modal, visible-only CSV export, and collapsible 2027–2028 milestones.
- **Candidate Profile & Credential Vault:** Offline tracker for academic details, UGC/NEC/PSC/NRB/NTC IDs, Madhesi quota status, and target exams.
- **Cloudflare Workers Deployment & Gemini Proxy:** Custom domain `studydesk-nepal.hareramkushwaha.com.np`, server-side `/api/gemini` proxy reading `GEMINI_API_KEY` secret, model selector (`gemini-3.5-flash-lite`, `gemini-3.8-flash`, `gemini-4-hydrogen`, `gemini-4-helium`), automatic fallback, recursive response text parser, live Candidate Profile context, safe Markdown rendering, persistent chat history, and Google NotebookLM Markdown export bridge.
- **Explicit state machines & reliability:** Typed `BootState`, `SaveState`, `TutorPhase`, and `subnetState` unions; `overflow-x: clip`; `16px` mobile inputs to avoid iOS zoom; `<meta name="mobile-web-app-capable" content="yes" />` tag.
- **Documentation:** Added `README.md`, `docs/ARCHITECTURE.md`, `CHANGELOG.md`, and `.env.example`.

### Removed
- Removed duplicate `.github/workflows/deploy.yml` after verifying native Cloudflare Workers Builds auto-deploy on push to `main`.
