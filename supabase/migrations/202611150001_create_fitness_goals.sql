-- Store one active fitness goal per user so it follows them across devices.
create table if not exists public.fitness_goals (
  user_id uuid primary key default auth.uid() references auth.users (id) on delete cascade,
  goal_type text not null check (goal_type in ('workouts', 'minutes', 'steps')),
  target integer not null check (
    (goal_type = 'workouts' and target between 1 and 14)
    or (goal_type = 'minutes' and target between 100 and 100000)
    or (goal_type = 'steps' and target between 100 and 100000)
  ),
  updated_at timestamptz not null default now()
);

alter table public.fitness_goals enable row level security;
revoke all on table public.fitness_goals from anon;
grant select, insert, update, delete on table public.fitness_goals to authenticated;

drop policy if exists "Users can read their own fitness goal" on public.fitness_goals;
create policy "Users can read their own fitness goal"
  on public.fitness_goals for select to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "Users can create their own fitness goal" on public.fitness_goals;
create policy "Users can create their own fitness goal"
  on public.fitness_goals for insert to authenticated
  with check ((select auth.uid()) = user_id);

drop policy if exists "Users can update their own fitness goal" on public.fitness_goals;
create policy "Users can update their own fitness goal"
  on public.fitness_goals for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

drop policy if exists "Users can delete their own fitness goal" on public.fitness_goals;
create policy "Users can delete their own fitness goal"
  on public.fitness_goals for delete to authenticated
  using ((select auth.uid()) = user_id);
