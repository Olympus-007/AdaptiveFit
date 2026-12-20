-- Store manual workout sessions and restrict every row to its owner.
create table if not exists public.workout_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  activity_type text not null check (activity_type in ('walking', 'running', 'cycling', 'strength', 'yoga', 'sports', 'other')),
  started_at timestamptz not null,
  duration_minutes smallint not null check (duration_minutes between 1 and 1440),
  notes text not null default '' check (char_length(notes) <= 500),
  source text not null default 'manual' check (source = 'manual'),
  created_at timestamptz not null default now()
);

create index if not exists workout_logs_user_started_idx
  on public.workout_logs (user_id, started_at desc);

alter table public.workout_logs enable row level security;
revoke all on table public.workout_logs from anon;
grant select, insert, update, delete on table public.workout_logs to authenticated;

drop policy if exists "Users can read their own workouts" on public.workout_logs;
create policy "Users can read their own workouts"
  on public.workout_logs for select to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "Users can create their own workouts" on public.workout_logs;
create policy "Users can create their own workouts"
  on public.workout_logs for insert to authenticated
  with check ((select auth.uid()) = user_id);

drop policy if exists "Users can update their own workouts" on public.workout_logs;
create policy "Users can update their own workouts"
  on public.workout_logs for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

drop policy if exists "Users can delete their own workouts" on public.workout_logs;
create policy "Users can delete their own workouts"
  on public.workout_logs for delete to authenticated
  using ((select auth.uid()) = user_id);
