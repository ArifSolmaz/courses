-- PyQuest Arena: secure teacher/student authorization for Supabase
-- Run this once in Supabase -> SQL Editor for the pyquest-arena project.
-- Safe to run again: policies and the teacher role are recreated idempotently.

begin;

-- ---------------------------------------------------------------------------
-- 1) Privileged roles
-- Absence of a row means "student". Authenticated users can read only their
-- own role row and can never create or promote roles from the browser.
-- ---------------------------------------------------------------------------

create table if not exists public.user_roles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  role text not null check (role in ('teacher')),
  created_at timestamptz not null default now()
);

alter table public.user_roles enable row level security;

revoke all on table public.user_roles from anon, authenticated;
grant select on table public.user_roles to authenticated;

do $$
declare
  p record;
begin
  for p in
    select policyname
    from pg_policies
    where schemaname = 'public' and tablename = 'user_roles'
  loop
    execute format('drop policy %I on public.user_roles', p.policyname);
  end loop;
end
$$;

create policy "users can read only their own role"
on public.user_roles
for select
to authenticated
using ((select auth.uid()) = user_id);

-- ---------------------------------------------------------------------------
-- 2) Private helper used by RLS
-- It lives outside the exposed public schema and has a pinned search_path.
-- ---------------------------------------------------------------------------

create schema if not exists private;
revoke all on schema private from public, anon, authenticated;
grant usage on schema private to authenticated;

create or replace function private.is_teacher()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.user_roles
    where user_id = (select auth.uid())
      and role = 'teacher'
  );
$$;

revoke all on function private.is_teacher() from public, anon, authenticated;
grant execute on function private.is_teacher() to authenticated;

-- ---------------------------------------------------------------------------
-- 3) Player progress
-- Students: read/write only their own row.
-- Teacher: read every student's row, but cannot modify another student's row.
-- Anonymous visitors: no database access.
-- ---------------------------------------------------------------------------

alter table public.player_progress enable row level security;

revoke all on table public.player_progress from anon, authenticated;
grant select, insert, update on table public.player_progress to authenticated;

do $$
declare
  p record;
begin
  for p in
    select policyname
    from pg_policies
    where schemaname = 'public' and tablename = 'player_progress'
  loop
    execute format('drop policy %I on public.player_progress', p.policyname);
  end loop;
end
$$;

create policy "students read own progress"
on public.player_progress
for select
to authenticated
using ((select auth.uid()) = user_id);

create policy "teacher reads class progress"
on public.player_progress
for select
to authenticated
using ((select private.is_teacher()));

create policy "students insert own progress"
on public.player_progress
for insert
to authenticated
with check ((select auth.uid()) = user_id);

create policy "students update own progress"
on public.player_progress
for update
to authenticated
using ((select auth.uid()) = user_id)
with check ((select auth.uid()) = user_id);

-- ---------------------------------------------------------------------------
-- 4) Mark the instructor account as teacher.
-- This is executed server-side in the SQL editor; students cannot run it
-- through the browser because user_roles has no INSERT/UPDATE grants.
-- ---------------------------------------------------------------------------

insert into public.user_roles (user_id, role)
select id, 'teacher'
from auth.users
where lower(email) = lower('arif.solmaz@gmail.com')
on conflict (user_id) do update set role = excluded.role;

commit;

-- ---------------------------------------------------------------------------
-- Verification queries. Expected:
--   teacher_role_count = 1
--   RLS enabled for both tables
-- ---------------------------------------------------------------------------

select count(*) as teacher_role_count
from public.user_roles
where role = 'teacher';

select c.relname as table_name, c.relrowsecurity as rls_enabled
from pg_class c
join pg_namespace n on n.oid = c.relnamespace
where n.nspname = 'public'
  and c.relname in ('player_progress', 'user_roles')
order by c.relname;
