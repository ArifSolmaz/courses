-- PyQuest Arena: secure teacher/student authorization + 99-user signup cap
-- Run this in Supabase -> SQL Editor for the pyquest-arena project.
-- Safe to run again. No teacher email address is stored in this public file.
--
-- IMPORTANT:
-- After running this SQL, enable the Postgres "Before User Created" Auth Hook
-- in Supabase Authentication -> Hooks and choose:
--   public.hook_limit_pyquest_users
--
-- The hook rejects the 100th account, so auth.users can never grow past 99
-- through normal signup flows once the hook is enabled.

begin;

-- ---------------------------------------------------------------------------
-- 1) Privileged roles
-- Absence of a row means "student".
-- Authenticated users can read only their own role row.
-- Browser clients receive no INSERT / UPDATE / DELETE permission here.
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
-- 4) Hard signup cap: maximum 99 registered Supabase users total
--
-- This is a Before User Created Auth Hook.
-- It runs before auth.users receives the new account.
-- It is SECURITY INVOKER, per Supabase's Auth Hook guidance, and executes
-- only as supabase_auth_admin. A transaction-level advisory lock serializes
-- concurrent signup attempts so two simultaneous signups cannot both slip
-- through when the count is 98.
-- ---------------------------------------------------------------------------

create or replace function public.hook_limit_pyquest_users(event jsonb)
returns jsonb
language plpgsql
security invoker
set search_path = ''
as $
declare
  current_user_count integer;
begin
  -- A fixed project-local lock key. Held only for this signup transaction.
  perform pg_catalog.pg_advisory_xact_lock(79493521);

  select count(*)
  into current_user_count
  from auth.users;

  if current_user_count >= 99 then
    return jsonb_build_object(
      'error', jsonb_build_object(
        'http_code', 403,
        'message', 'PyQuest registration is full. The course account limit is 99 users.'
      )
    );
  end if;

  return '{}'::jsonb;
end;
$$;

revoke all on function public.hook_limit_pyquest_users(jsonb)
from public, anon, authenticated;

grant usage on schema public to supabase_auth_admin;

grant execute on function public.hook_limit_pyquest_users(jsonb)
to supabase_auth_admin;

-- ---------------------------------------------------------------------------
-- 5) Teacher-only answer vault + public grader manifest
-- ---------------------------------------------------------------------------

create table if not exists public.teacher_answer_keys (
  item_id text primary key,
  kind text not null default 'code',
  solution text,
  answer text,
  explanation text,
  updated_at timestamptz not null default now()
);

alter table public.teacher_answer_keys enable row level security;
revoke all on table public.teacher_answer_keys from anon, authenticated;
grant select, insert, update, delete on table public.teacher_answer_keys to authenticated;

do $
declare p record;
begin
  for p in
    select policyname from pg_policies
    where schemaname='public' and tablename='teacher_answer_keys'
  loop
    execute format('drop policy %I on public.teacher_answer_keys', p.policyname);
  end loop;
end
$;

create policy "teacher reads answer vault"
on public.teacher_answer_keys for select to authenticated
using ((select private.is_teacher()));

create policy "teacher inserts answer vault"
on public.teacher_answer_keys for insert to authenticated
with check ((select private.is_teacher()));

create policy "teacher updates answer vault"
on public.teacher_answer_keys for update to authenticated
using ((select private.is_teacher()))
with check ((select private.is_teacher()));

create policy "teacher deletes answer vault"
on public.teacher_answer_keys for delete to authenticated
using ((select private.is_teacher()));

-- Student quiz attempts are written only by the protected RPC below.
create table if not exists public.quiz_attempts (
  user_id uuid not null references auth.users(id) on delete cascade,
  item_id text not null,
  submitted_answer text not null,
  correct boolean not null,
  created_at timestamptz not null default now(),
  primary key (user_id, item_id)
);

alter table public.quiz_attempts enable row level security;
revoke all on table public.quiz_attempts from anon, authenticated;
grant select on table public.quiz_attempts to authenticated;

do $
declare p record;
begin
  for p in
    select policyname from pg_policies
    where schemaname='public' and tablename='quiz_attempts'
  loop
    execute format('drop policy %I on public.quiz_attempts', p.policyname);
  end loop;
end
$;

create policy "students read own quiz attempts"
on public.quiz_attempts for select to authenticated
using ((select auth.uid()) = user_id);

create or replace function public.grade_quiz_answer(p_item_id text, p_answer text)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $
declare
  uid uuid;
  key_answer text;
  key_explanation text;
  prior public.quiz_attempts%rowtype;
  is_correct boolean;
begin
  uid := auth.uid();
  if uid is null then
    raise exception 'Authentication required';
  end if;

  select *
  into prior
  from public.quiz_attempts
  where user_id = uid and item_id = p_item_id;

  if found then
    select explanation into key_explanation
    from public.teacher_answer_keys
    where item_id = p_item_id;

    return jsonb_build_object(
      'correct', prior.correct,
      'already_answered', true,
      'explanation', key_explanation
    );
  end if;

  select answer, explanation
  into key_answer, key_explanation
  from public.teacher_answer_keys
  where item_id = p_item_id;

  if key_answer is null then
    raise exception 'Quiz answer key is not ready for this item';
  end if;

  is_correct := (p_answer = key_answer);

  insert into public.quiz_attempts(user_id, item_id, submitted_answer, correct)
  values (uid, p_item_id, p_answer, is_correct);

  return jsonb_build_object(
    'correct', is_correct,
    'already_answered', false,
    'explanation', key_explanation
  );
end;
$;

revoke all on function public.grade_quiz_answer(text, text)
from public, anon;

grant execute on function public.grade_quiz_answer(text, text)
to authenticated;

create table if not exists public.grader_cases (
  item_id text primary key,
  payload jsonb not null,
  updated_at timestamptz not null default now()
);

alter table public.grader_cases enable row level security;
revoke all on table public.grader_cases from anon, authenticated;
grant select on table public.grader_cases to authenticated;
grant insert, update, delete on table public.grader_cases to authenticated;

do $
declare p record;
begin
  for p in
    select policyname from pg_policies
    where schemaname='public' and tablename='grader_cases'
  loop
    execute format('drop policy %I on public.grader_cases', p.policyname);
  end loop;
end
$;

create policy "signed in users read grader cases"
on public.grader_cases for select to authenticated
using (true);

create policy "teacher writes grader cases"
on public.grader_cases for insert to authenticated
with check ((select private.is_teacher()));

create policy "teacher updates grader cases"
on public.grader_cases for update to authenticated
using ((select private.is_teacher()))
with check ((select private.is_teacher()));

create policy "teacher deletes grader cases"
on public.grader_cases for delete to authenticated
using ((select private.is_teacher()));


commit;

-- ---------------------------------------------------------------------------
-- Verification queries
-- ---------------------------------------------------------------------------

select count(*) as registered_users, 99 as maximum_users
from auth.users;

select count(*) as teacher_role_count
from public.user_roles
where role = 'teacher';

select c.relname as table_name, c.relrowsecurity as rls_enabled
from pg_class c
join pg_namespace n on n.oid = c.relnamespace
where n.nspname = 'public'
  and c.relname in ('player_progress', 'user_roles')
order by c.relname;

-- ---------------------------------------------------------------------------
-- PRIVATE ONE-TIME TEACHER SETUP -- DO NOT COMMIT YOUR REAL EMAIL
--
-- Run the following separately in Supabase SQL Editor after replacing the
-- placeholder with your teacher Google account. Do not save the edited query
-- in the public GitHub repository.
--
-- insert into public.user_roles (user_id, role)
-- select id, 'teacher'
-- from auth.users
-- where lower(email) = lower('YOUR_TEACHER_EMAIL_HERE')
-- on conflict (user_id) do update set role = excluded.role;
--
-- Then sign out of PyQuest and sign back in. The Teacher tab will appear only
-- for that authenticated Google account.
