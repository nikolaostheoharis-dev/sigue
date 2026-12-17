-- Sigue – sync table (progress_es: separate from the German app, so both can use the same Supabase project). Run once in Supabase → SQL Editor → New query → Run.
create table if not exists public.progress_es (
  user_id    uuid primary key references auth.users(id) on delete cascade,
  data       jsonb not null,
  updated_at timestamptz not null default now()
);

alter table public.progress_es enable row level security;

-- each signed-in person can only see and change their own row
create policy "read own progress_es"   on public.progress_es for select using (auth.uid() = user_id);
create policy "insert own progress_es" on public.progress_es for insert with check (auth.uid() = user_id);
create policy "update own progress_es" on public.progress_es for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
