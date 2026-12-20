-- Remember that the initial profile setup has been completed.
-- Existing profiles are considered complete; new profiles start incomplete.
alter table public.profiles
  add column if not exists profile_completed boolean not null default true;

alter table public.profiles
  alter column profile_completed set default false;
