-- Store each user's device step summary for a local calendar day.
create table if not exists public.step_summaries (
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  local_date date not null,
  step_count integer not null check (step_count >= 0),
  source text not null default 'pedometer' check (source = 'pedometer'),
  updated_at timestamptz not null default now(),
  primary key (user_id, local_date)
);

alter table public.step_summaries enable row level security;
revoke all on table public.step_summaries from anon;
grant select, insert, update on table public.step_summaries to authenticated;

drop policy if exists "Users can read their own step summaries" on public.step_summaries;
create policy "Users can read their own step summaries"
  on public.step_summaries for select to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "Users can create their own step summaries" on public.step_summaries;
create policy "Users can create their own step summaries"
  on public.step_summaries for insert to authenticated
  with check ((select auth.uid()) = user_id);

drop policy if exists "Users can update their own step summaries" on public.step_summaries;
create policy "Users can update their own step summaries"
  on public.step_summaries for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);
