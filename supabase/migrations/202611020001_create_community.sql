-- Provide a small authenticated community directory with groups and weekly challenges.
create table if not exists public.community_groups (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  category text not null,
  description text not null,
  accent text not null check (accent in ('mint', 'peach', 'blue')),
  created_at timestamptz not null default now()
);

create table if not exists public.group_memberships (
  group_id uuid not null references public.community_groups (id) on delete cascade,
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  joined_at timestamptz not null default now(),
  primary key (group_id, user_id)
);

create table if not exists public.fitness_challenges (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  group_id uuid references public.community_groups (id) on delete set null,
  title text not null,
  description text not null,
  goal_type text not null check (goal_type in ('workouts', 'minutes')),
  goal_target integer not null check (goal_target > 0),
  goal_unit text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.fitness_challenge_participants (
  challenge_id uuid not null references public.fitness_challenges (id) on delete cascade,
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  joined_at timestamptz not null default now(),
  primary key (challenge_id, user_id)
);

create index if not exists group_memberships_user_idx on public.group_memberships (user_id);
create index if not exists challenge_participants_user_idx on public.fitness_challenge_participants (user_id);

alter table public.community_groups enable row level security;
alter table public.group_memberships enable row level security;
alter table public.fitness_challenges enable row level security;
alter table public.fitness_challenge_participants enable row level security;

revoke all on table public.community_groups from anon;
revoke all on table public.group_memberships from anon;
revoke all on table public.fitness_challenges from anon;
revoke all on table public.fitness_challenge_participants from anon;
grant select on table public.community_groups to authenticated;
grant select, insert, delete on table public.group_memberships to authenticated;
grant select on table public.fitness_challenges to authenticated;
grant select, insert, delete on table public.fitness_challenge_participants to authenticated;

drop policy if exists "Authenticated users can view community groups" on public.community_groups;
create policy "Authenticated users can view community groups"
  on public.community_groups for select to authenticated using (true);

drop policy if exists "Users can read their own group memberships" on public.group_memberships;
create policy "Users can read their own group memberships"
  on public.group_memberships for select to authenticated
  using ((select auth.uid()) = user_id);
drop policy if exists "Users can join groups as themselves" on public.group_memberships;
create policy "Users can join groups as themselves"
  on public.group_memberships for insert to authenticated
  with check ((select auth.uid()) = user_id);
drop policy if exists "Users can leave their own groups" on public.group_memberships;
create policy "Users can leave their own groups"
  on public.group_memberships for delete to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "Authenticated users can view fitness challenges" on public.fitness_challenges;
create policy "Authenticated users can view fitness challenges"
  on public.fitness_challenges for select to authenticated using (true);

drop policy if exists "Users can read their own challenge participation" on public.fitness_challenge_participants;
create policy "Users can read their own challenge participation"
  on public.fitness_challenge_participants for select to authenticated
  using ((select auth.uid()) = user_id);
drop policy if exists "Users can join challenges as themselves" on public.fitness_challenge_participants;
create policy "Users can join challenges as themselves"
  on public.fitness_challenge_participants for insert to authenticated
  with check ((select auth.uid()) = user_id);
drop policy if exists "Users can leave their own challenges" on public.fitness_challenge_participants;
create policy "Users can leave their own challenges"
  on public.fitness_challenge_participants for delete to authenticated
  using ((select auth.uid()) = user_id);

insert into public.community_groups (slug, name, category, description, accent)
values
  ('walk-and-talk', 'Walk & Talk', 'EVERYDAY MOVEMENT', 'A welcoming place for daily walks, small wins, and friendly check-ins.', 'mint'),
  ('strength-together', 'Strength, Together', 'STRENGTH TRAINING', 'Share routines, celebrate consistency, and encourage each other.', 'peach'),
  ('weekend-explorers', 'Weekend Explorers', 'OUTDOOR FITNESS', 'Find motivation for hikes, bike rides, and getting outside.', 'blue')
on conflict (slug) do update set
  name = excluded.name,
  category = excluded.category,
  description = excluded.description,
  accent = excluded.accent;

insert into public.fitness_challenges (slug, group_id, title, description, goal_type, goal_target, goal_unit)
select 'three-workout-week', id, 'Three workouts this week', 'Choose movement that works for you and log three sessions before the week ends.', 'workouts', 3, 'workouts'
from public.community_groups where slug = 'strength-together'
on conflict (slug) do nothing;

insert into public.fitness_challenges (slug, group_id, title, description, goal_type, goal_target, goal_unit)
select 'ninety-active-minutes', id, 'Find 90 active minutes', 'Build your week a little at a time with any activities you enjoy.', 'minutes', 90, 'minutes'
from public.community_groups where slug = 'walk-and-talk'
on conflict (slug) do nothing;
