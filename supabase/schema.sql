-- StudyDesk — Supabase Postgres Schema (Offline-First + Realtime Sync)
-- Conflict resolution: Last-Write-Wins (updated_at ISO timestamp)

create table if not exists public.checklists (
  id text primary key,
  user_id uuid references auth.users(id) on delete cascade,
  section_id text not null,
  category text not null,
  title text not null,
  subtitle text,
  meta jsonb default '{}'::jsonb,
  completed boolean not null default false,
  priority text default 'normal',
  order_index integer not null default 0,
  updated_at timestamptz not null default now(),
  deleted_at timestamptz
);

create index if not exists idx_checklists_section on public.checklists (section_id);
create index if not exists idx_checklists_updated_at on public.checklists (updated_at);

create table if not exists public.notes (
  id text primary key,
  user_id uuid references auth.users(id) on delete cascade,
  section_id text not null,
  tab_id text not null, -- 'summary' | 'formulas' | 'mistakes'
  title text not null default '',
  content_html text not null default '',
  plain_text text not null default '',
  updated_at timestamptz not null default now()
);

create index if not exists idx_notes_section_tab on public.notes (section_id, tab_id);
create index if not exists idx_notes_updated_at on public.notes (updated_at);

create table if not exists public.budget_items (
  id text primary key,
  user_id uuid references auth.users(id) on delete cascade,
  category text not null,
  item text not null,
  unit_cost numeric not null default 0,
  qty integer not null default 1,
  payment_method text,
  paid boolean not null default false,
  order_index integer not null default 0,
  updated_at timestamptz not null default now()
);

create table if not exists public.study_logs (
  id text primary key,
  user_id uuid references auth.users(id) on delete cascade,
  day_number integer not null,
  date text,
  tech_hours numeric not null default 0,
  practical_hours numeric not null default 0,
  gk_iq_hours numeric not null default 0,
  revision_hours numeric not null default 0,
  mcqs_solved integer not null default 0,
  updated_at timestamptz not null default now()
);

create table if not exists public.mock_tests (
  id text primary key,
  user_id uuid references auth.users(id) on delete cascade,
  mock_number integer not null,
  date text,
  target_exam text not null,
  total_marks numeric not null default 100,
  correct_marks numeric not null default 0,
  wrong_answers integer not null default 0,
  weak_chapters text,
  updated_at timestamptz not null default now()
);

create table if not exists public.app_settings (
  key text primary key,
  user_id uuid references auth.users(id) on delete cascade,
  value jsonb not null,
  updated_at timestamptz not null default now()
);

-- Enable Row Level Security
alter table public.checklists enable row level security;
alter table public.notes enable row level security;
alter table public.budget_items enable row level security;
alter table public.study_logs enable row level security;
alter table public.mock_tests enable row level security;
alter table public.app_settings enable row level security;

-- Owner policies
create policy "Users manage own checklists" on public.checklists
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "Users manage own notes" on public.notes
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "Users manage own budget_items" on public.budget_items
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "Users manage own study_logs" on public.study_logs
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "Users manage own mock_tests" on public.mock_tests
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "Users manage own app_settings" on public.app_settings
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- Enable Realtime replication
alter publication supabase_realtime add table public.checklists;
alter publication supabase_realtime add table public.notes;
alter publication supabase_realtime add table public.budget_items;
alter publication supabase_realtime add table public.study_logs;
alter publication supabase_realtime add table public.mock_tests;
alter publication supabase_realtime add table public.app_settings;
