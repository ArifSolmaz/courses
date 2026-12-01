-- ============================================================================
-- PyQuest Arena Platform — Multi-Course Database Schema & Security RPCs
-- ============================================================================
-- PUBLIC REPOSITORY FILE:
--   Contains ZERO solutions, ZERO answers, ZERO hidden test expectations,
--   ZERO class access codes, ZERO student PII, and ZERO teacher email addresses.
--
-- Architecture:
--   - Course-aware multi-course schema (`cp1`, `cp2`, `dsa`, and future courses)
--   - Unified person identity (`public.students`): 1 student = 1 row across all
--     courses, supporting Google Sign-In, Student Number + 6-digit PIN, or Both
--   - Per-course isolated progress, attempts, mastery, reward claims, & League
--   - Row Level Security (RLS) enabled on EVERY table; zero client writes on
--     all sensitive tables; all mutations through SECURITY DEFINER RPCs
--   - 100% idempotent: safe to run repeatedly on PostgreSQL 15/16 / Supabase
--
-- IMPORTANT:
--   After applying this schema to a new Supabase project, configure the
--   "Before User Created" Postgres Auth Hook to point to:
--     public.hook_limit_pyquest_users
-- ============================================================================

begin;

create extension if not exists pgcrypto with schema extensions;

-- ---------------------------------------------------------------------------
-- 0) Shared updated_at trigger helper & private schema
-- ---------------------------------------------------------------------------

create or replace function public.set_updated_at()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

revoke all on function public.set_updated_at() from public, anon, authenticated;

create schema if not exists private;
revoke all on schema private from public, anon, authenticated;
grant usage on schema private to authenticated;

-- ---------------------------------------------------------------------------
-- 1) Courses & Privileged Roles
-- ---------------------------------------------------------------------------

create table if not exists public.courses (
  id text primary key check (id ~ '^[a-z0-9][a-z0-9_-]{0,31}$'),
  course_key text unique not null check (length(btrim(course_key)) between 1 and 32),
  title text not null check (length(btrim(title)) between 1 and 120),
  tagline text not null default '',
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

drop trigger if exists trg_courses_updated_at on public.courses;
create trigger trg_courses_updated_at
before update on public.courses
for each row execute function public.set_updated_at();

insert into public.courses (id, course_key, title, tagline, active)
values
  ('cp1', 'CP1', 'Computer Programming I', 'Variables, control flow, collections, functions, files, and NumPy.', true),
  ('cp2', 'CP2', 'Computer Programming II', 'Modular Python, classes, data processing, testing, and software design.', true),
  ('dsa', 'DSA', 'Data Structures & Algorithms', 'Complexity, linear structures, recursion, trees, hashing, sorting, and graphs.', true)
on conflict (id) do nothing;

create table if not exists public.user_roles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  role text not null check (role in ('teacher')),
  created_at timestamptz not null default now()
);

alter table public.user_roles enable row level security;
revoke all on table public.user_roles from public, anon, authenticated;
grant select on table public.user_roles to authenticated;

do $$
declare
  p record;
begin
  for p in
    select policyname from pg_policies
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

alter table public.courses enable row level security;
revoke all on table public.courses from public, anon, authenticated;
grant select on table public.courses to authenticated;

do $$
declare
  p record;
begin
  for p in
    select policyname from pg_policies
    where schemaname = 'public' and tablename = 'courses'
  loop
    execute format('drop policy %I on public.courses', p.policyname);
  end loop;
end
$$;

create policy "authenticated reads active courses or teacher reads all"
on public.courses
for select
to authenticated
using (active = true or (select private.is_teacher()));

-- ---------------------------------------------------------------------------
-- 2) Unified Student Identity, Classes, Access Codes, Memberships & Grants
-- ---------------------------------------------------------------------------

-- ONE person = ONE row across ALL courses (Google, PIN, or Both).
-- Contains bcrypt pin_hash: ZERO direct client SELECT/INSERT/UPDATE/DELETE!
create table if not exists public.students (
  id uuid primary key default gen_random_uuid(),
  student_no text unique check (student_no is null or student_no ~ '^[0-9A-Za-z][0-9A-Za-z-]{1,23}$'),
  full_name text not null default '' check (length(full_name) <= 120),
  pin_hash text,
  auth_user_id uuid unique references auth.users(id) on delete set null,
  failed_count integer not null default 0 check (failed_count >= 0),
  locked_until timestamptz,
  last_login_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

drop trigger if exists trg_students_updated_at on public.students;
create trigger trg_students_updated_at
before update on public.students
for each row execute function public.set_updated_at();

alter table public.students enable row level security;
revoke all on table public.students from public, anon, authenticated;

do $$
declare
  p record;
begin
  for p in
    select policyname from pg_policies
    where schemaname = 'public' and tablename = 'students'
  loop
    execute format('drop policy %I on public.students', p.policyname);
  end loop;
end
$$;

create policy "no direct client access to students"
on public.students
for all
to authenticated
using (false)
with check (false);

-- Private helper used by RLS policies so authenticated clients never need SELECT on public.students
create or replace function private.student_id_for_auth_uid()
returns uuid
language sql
stable
security definer
set search_path = ''
as $$
  select s.id
  from public.students s
  where s.auth_user_id = (select auth.uid())
  limit 1;
$$;

revoke all on function private.student_id_for_auth_uid() from public, anon, authenticated;
grant execute on function private.student_id_for_auth_uid() to authenticated;

-- Classes (course-aware; multiple classes/terms per course supported)
create table if not exists public.classes (
  id uuid primary key default gen_random_uuid(),
  course_id text not null references public.courses(id),
  course_key text not null,
  display_name text not null,
  academic_year text not null default '',
  sign_in_method text not null default 'pin' check (sign_in_method in ('google', 'pin', 'both')),
  roster_required boolean not null default false,
  enrollment_open boolean not null default true,
  active boolean not null default true,
  calendar jsonb not null default '{}'::jsonb,
  checkpoint_policy jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_classes_course_active
  on public.classes (course_id, active);

drop trigger if exists trg_classes_updated_at on public.classes;
create trigger trg_classes_updated_at
before update on public.classes
for each row execute function public.set_updated_at();

alter table public.classes enable row level security;
revoke all on table public.classes from public, anon, authenticated;
grant select on table public.classes to authenticated;

-- Salted SHA-256 class access codes (never stored in plaintext here)
create table if not exists public.class_access_codes (
  id uuid primary key default gen_random_uuid(),
  class_id uuid not null references public.classes(id) on delete cascade,
  code_salt text not null,
  code_hash text not null,
  active boolean not null default true,
  expires_at timestamptz,
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  deactivated_at timestamptz,
  updated_at timestamptz not null default now()
);

create index if not exists idx_class_access_codes_active
  on public.class_access_codes (class_id)
  where active = true;

drop trigger if exists trg_class_access_codes_updated_at on public.class_access_codes;
create trigger trg_class_access_codes_updated_at
before update on public.class_access_codes
for each row execute function public.set_updated_at();

alter table public.class_access_codes enable row level security;
revoke all on table public.class_access_codes from public, anon, authenticated;
grant select on table public.class_access_codes to authenticated;

do $$
declare
  p record;
begin
  for p in
    select policyname from pg_policies
    where schemaname = 'public' and tablename = 'class_access_codes'
  loop
    execute format('drop policy %I on public.class_access_codes', p.policyname);
  end loop;
end
$$;

create policy "teacher reads class access codes"
on public.class_access_codes
for select
to authenticated
using ((select private.is_teacher()));

-- Teacher-only display vault for active join codes
create table if not exists public.teacher_class_code_vault (
  class_id uuid primary key references public.classes(id) on delete cascade,
  active_code text not null default '',
  updated_by uuid references auth.users(id) on delete set null,
  updated_at timestamptz not null default now()
);

drop trigger if exists trg_teacher_class_code_vault_updated_at on public.teacher_class_code_vault;
create trigger trg_teacher_class_code_vault_updated_at
before update on public.teacher_class_code_vault
for each row execute function public.set_updated_at();

alter table public.teacher_class_code_vault enable row level security;
revoke all on table public.teacher_class_code_vault from public, anon, authenticated;
grant select on table public.teacher_class_code_vault to authenticated;

do $$
declare
  p record;
begin
  for p in
    select policyname from pg_policies
    where schemaname = 'public' and tablename = 'teacher_class_code_vault'
  loop
    execute format('drop policy %I on public.teacher_class_code_vault', p.policyname);
  end loop;
end
$$;

create policy "teacher reads class code vault"
on public.teacher_class_code_vault
for select
to authenticated
using ((select private.is_teacher()));

-- Class memberships linking students to classes
create table if not exists public.class_memberships (
  id uuid primary key default gen_random_uuid(),
  class_id uuid not null references public.classes(id) on delete cascade,
  student_id uuid not null references public.students(id) on delete cascade,
  role text not null default 'student' check (role in ('student', 'teacher')),
  active boolean not null default true,
  joined_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint class_memberships_class_student_uniq unique (class_id, student_id)
);

create index if not exists idx_class_memberships_class_active
  on public.class_memberships (class_id)
  where active = true;

create index if not exists idx_class_memberships_student_active
  on public.class_memberships (student_id)
  where active = true;

drop trigger if exists trg_class_memberships_updated_at on public.class_memberships;
create trigger trg_class_memberships_updated_at
before update on public.class_memberships
for each row execute function public.set_updated_at();

alter table public.class_memberships enable row level security;
revoke all on table public.class_memberships from public, anon, authenticated;
grant select on table public.class_memberships to authenticated;

do $$
declare
  p record;
begin
  for p in
    select policyname from pg_policies
    where schemaname = 'public' and tablename = 'class_memberships'
  loop
    execute format('drop policy %I on public.class_memberships', p.policyname);
  end loop;
end
$$;

create policy "students read own active memberships or teacher reads all"
on public.class_memberships
for select
to authenticated
using (
  (student_id = (select private.student_id_for_auth_uid()) and active = true)
  or (select private.is_teacher())
);

-- Classes RLS policy (defined after class_memberships exists; zero circular RLS)
do $$
declare
  p record;
begin
  for p in
    select policyname from pg_policies
    where schemaname = 'public' and tablename = 'classes'
  loop
    execute format('drop policy %I on public.classes', p.policyname);
  end loop;
end
$$;

create policy "enrolled members or teacher can read active classes"
on public.classes
for select
to authenticated
using (
  (select private.is_teacher())
  or (
    active = true
    and exists (
      select 1
      from public.class_memberships cm
      where cm.class_id = public.classes.id
        and cm.student_id = (select private.student_id_for_auth_uid())
        and cm.active = true
    )
  )
);

-- Server-issued session passes (PIN sessions with student_id IS NOT NULL, or optional anonymous preview passes)
create table if not exists public.class_guest_grants (
  id uuid primary key default gen_random_uuid(),
  class_id uuid not null references public.classes(id) on delete cascade,
  access_code_id uuid references public.class_access_codes(id) on delete set null,
  student_id uuid references public.students(id) on delete cascade,
  token_hash text not null unique,
  expires_at timestamptz not null,
  revoked boolean not null default false,
  claimed_by_user_id uuid references auth.users(id) on delete set null,
  claimed_at timestamptz,
  created_at timestamptz not null default now(),
  last_seen_at timestamptz not null default now()
);

create index if not exists idx_class_guest_grants_lookup
  on public.class_guest_grants (class_id, revoked, expires_at);

create index if not exists idx_class_guest_grants_student_active
  on public.class_guest_grants (student_id)
  where student_id is not null and revoked = false;

alter table public.class_guest_grants enable row level security;
revoke all on table public.class_guest_grants from public, anon, authenticated;

do $$
declare
  p record;
begin
  for p in
    select policyname from pg_policies
    where schemaname = 'public' and tablename = 'class_guest_grants'
  loop
    execute format('drop policy %I on public.class_guest_grants', p.policyname);
  end loop;
end
$$;

create policy "no direct client access to class guest grants"
on public.class_guest_grants
for all
to authenticated
using (false)
with check (false);

-- Cross-course review grants (e.g., CP2/DSA classes granting read/practice review access to CP1)
create table if not exists public.review_grants (
  class_id uuid not null references public.classes(id) on delete cascade,
  target_course_id text not null references public.courses(id) on delete cascade,
  enabled boolean not null default true,
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (class_id, target_course_id)
);

drop trigger if exists trg_review_grants_updated_at on public.review_grants;
create trigger trg_review_grants_updated_at
before update on public.review_grants
for each row execute function public.set_updated_at();

alter table public.review_grants enable row level security;
revoke all on table public.review_grants from public, anon, authenticated;
grant select on table public.review_grants to authenticated;

do $$
declare
  p record;
begin
  for p in
    select policyname from pg_policies
    where schemaname = 'public' and tablename = 'review_grants'
  loop
    execute format('drop policy %I on public.review_grants', p.policyname);
  end loop;
end
$$;

create policy "enrolled members or teacher can read review grants"
on public.review_grants
for select
to authenticated
using (
  (select private.is_teacher())
  or (
    enabled = true
    and exists (
      select 1
      from public.class_memberships cm
      where cm.class_id = public.review_grants.class_id
        and cm.student_id = (select private.student_id_for_auth_uid())
        and cm.active = true
    )
  )
);

-- Dual-bucket rate limits for class-code entry (internal only; zero client access)
create table if not exists public.class_code_rate_limits (
  bucket_key text primary key,
  failed_count integer not null default 0,
  window_started_at timestamptz not null default now(),
  locked_until timestamptz
);

alter table public.class_code_rate_limits enable row level security;
revoke all on table public.class_code_rate_limits from public, anon, authenticated;

do $$
declare
  p record;
begin
  for p in
    select policyname from pg_policies
    where schemaname = 'public' and tablename = 'class_code_rate_limits'
  loop
    execute format('drop policy %I on public.class_code_rate_limits', p.policyname);
  end loop;
end
$$;

create policy "no direct client access to class code rate limits"
on public.class_code_rate_limits
for all
to authenticated
using (false)
with check (false);

-- Generic sliding-window RPC rate limits (internal only; zero client access)
create table if not exists public.rpc_rate_limits (
  bucket_key text primary key,
  hit_count integer not null default 0,
  window_started_at timestamptz not null default now(),
  blocked_until timestamptz,
  updated_at timestamptz not null default now()
);

drop trigger if exists trg_rpc_rate_limits_updated_at on public.rpc_rate_limits;
create trigger trg_rpc_rate_limits_updated_at
before update on public.rpc_rate_limits
for each row execute function public.set_updated_at();

alter table public.rpc_rate_limits enable row level security;
revoke all on table public.rpc_rate_limits from public, anon, authenticated;

do $$
declare
  p record;
begin
  for p in
    select policyname from pg_policies
    where schemaname = 'public' and tablename = 'rpc_rate_limits'
  loop
    execute format('drop policy %I on public.rpc_rate_limits', p.policyname);
  end loop;
end
$$;

create policy "no direct client access to rpc rate limits"
on public.rpc_rate_limits
for all
to authenticated
using (false)
with check (false);

-- ---------------------------------------------------------------------------
-- 3) Activities, Families, Attempts, Rewards, Mastery, League, Progress,
--    Checkpoints, Grades, Answer Vault, Grader Cases & Audit Logs
-- ---------------------------------------------------------------------------

create table if not exists public.activities (
  id text primary key,
  course_id text not null references public.courses(id),
  week smallint not null default 1 check (week between 1 and 20),
  part text not null default 'core' check (part in ('core', 'practice', 'challenge', 'checkpoint', 'diagnostic', 'campaign', 'project')),
  topic text not null default '',
  difficulty smallint not null default 1 check (difficulty between 1 and 4),
  activity_type text not null default 'code',
  activity_family text not null default 'code',
  prerequisites text[] not null default '{}'::text[],
  skills text[] not null default '{}'::text[],
  active boolean not null default true,
  updated_at timestamptz not null default now()
);

create index if not exists idx_activities_course_week
  on public.activities (course_id, week, active);

drop trigger if exists trg_activities_updated_at on public.activities;
create trigger trg_activities_updated_at
before update on public.activities
for each row execute function public.set_updated_at();

alter table public.activities enable row level security;
revoke all on table public.activities from public, anon, authenticated;
grant select on table public.activities to authenticated;

do $$
declare
  p record;
begin
  for p in
    select policyname from pg_policies
    where schemaname = 'public' and tablename = 'activities'
  loop
    execute format('drop policy %I on public.activities', p.policyname);
  end loop;
end
$$;

create policy "authenticated reads active activities or teacher reads all"
on public.activities
for select
to authenticated
using (active = true or (select private.is_teacher()));

create table if not exists public.activity_families (
  id text not null,
  course_id text not null references public.courses(id),
  label text not null default '',
  volume_cap integer not null default 15 check (volume_cap >= 1),
  primary key (course_id, id)
);

alter table public.activity_families enable row level security;
revoke all on table public.activity_families from public, anon, authenticated;
grant select on table public.activity_families to authenticated;

do $$
declare
  p record;
begin
  for p in
    select policyname from pg_policies
    where schemaname = 'public' and tablename = 'activity_families'
  loop
    execute format('drop policy %I on public.activity_families', p.policyname);
  end loop;
end
$$;

create policy "authenticated reads activity families"
on public.activity_families
for select
to authenticated
using (true);

insert into public.activity_families (course_id, id, label, volume_cap)
select c.id, f.id, f.label, f.volume_cap
from public.courses c
cross join (values
  ('code', 'Code Mission', 15),
  ('quiz', 'Quiz & Prediction', 15),
  ('bug', 'Bug Hunt', 15),
  ('codebots', 'CodeBots', 15),
  ('decompose', 'Plan & Build', 15),
  ('parsons', 'Parsons Assembly', 15),
  ('explain', 'Explain Why', 15),
  ('arena_duel', 'Arena Duel', 15),
  ('bugbot', 'BugBot Counterexample', 15),
  ('professor', 'Professor Challenge', 15),
  ('golf', 'Code Golf', 15),
  ('escape', 'Escape Room', 15),
  ('sensor_project', 'Capstone Project', 15),
  ('algo_arena', 'Algorithm Arena', 15),
  ('trace', 'Trace It', 15),
  ('measure', 'Complexity Measure', 15),
  ('checkpoint', 'Weekly Checkpoint', 15),
  ('diagnostic', 'Diagnostic Check', 15),
  ('project', 'Course Project', 15)
) as f(id, label, volume_cap)
on conflict (course_id, id) do nothing;

-- Per-student, per-course server-graded attempts (written EXCLUSIVELY by grading RPCs)
create table if not exists public.attempts (
  student_id uuid not null references public.students(id) on delete cascade,
  course_id text not null references public.courses(id),
  class_id uuid references public.classes(id) on delete set null,
  item_id text not null,
  mode text not null default 'quiz',
  submitted_answer text not null default '',
  correct boolean not null default false,
  attempt_count integer not null default 1,
  first_correct boolean not null default false,
  latest_correct boolean not null default false,
  solved_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (student_id, course_id, item_id)
);

create index if not exists idx_attempts_class_student
  on public.attempts (class_id, student_id);

create index if not exists idx_attempts_student_course_solved
  on public.attempts (student_id, course_id, solved_at);

drop trigger if exists trg_attempts_updated_at on public.attempts;
create trigger trg_attempts_updated_at
before update on public.attempts
for each row execute function public.set_updated_at();

alter table public.attempts enable row level security;
revoke all on table public.attempts from public, anon, authenticated;
grant select on table public.attempts to authenticated;

do $$
declare
  p record;
begin
  for p in
    select policyname from pg_policies
    where schemaname = 'public' and tablename = 'attempts'
  loop
    execute format('drop policy %I on public.attempts', p.policyname);
  end loop;
end
$$;

create policy "students read own attempts or teacher reads all"
on public.attempts
for select
to authenticated
using (
  (student_id = (select private.student_id_for_auth_uid()) and not (select private.is_teacher()))
  or (select private.is_teacher())
);

-- Server-issued challenge attempt nonces (course-aware; zero direct client writes)
create table if not exists public.challenge_attempts (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references public.students(id) on delete cascade,
  course_id text not null references public.courses(id),
  class_id uuid references public.classes(id) on delete set null,
  activity_id text not null check (length(btrim(activity_id)) between 1 and 120),
  activity_family text not null check (activity_family in (
    'code', 'quiz', 'bug', 'codebots', 'decompose', 'parsons', 'explain',
    'arena_duel', 'bugbot', 'professor', 'golf', 'escape',
    'output_race', 'detective', 'daily_bite', 'drill',
    'boss_defeat', 'boss_raid', 'mock_final', 'sensor_project', 'class_battle',
    'algo_arena', 'trace', 'measure', 'checkpoint', 'diagnostic', 'project'
  )),
  variant_id text,
  nonce text not null check (length(btrim(nonce)) between 16 and 128),
  issued_at timestamptz not null default now(),
  expires_at timestamptz not null,
  finalized boolean not null default false,
  finalized_at timestamptz,
  duration_ms integer check (duration_ms is null or duration_ms >= 0),
  metadata jsonb not null default '{}'::jsonb check (pg_catalog.pg_column_size(metadata) <= 4096)
);

create index if not exists idx_challenge_attempts_student_course_act
  on public.challenge_attempts (student_id, course_id, activity_id, finalized, expires_at);

create index if not exists idx_challenge_attempts_student_course_issued
  on public.challenge_attempts (student_id, course_id, issued_at desc);

alter table public.challenge_attempts enable row level security;
revoke all on table public.challenge_attempts from public, anon, authenticated;
grant select on table public.challenge_attempts to authenticated;

do $$
declare
  p record;
begin
  for p in
    select policyname from pg_policies
    where schemaname = 'public' and tablename = 'challenge_attempts'
  loop
    execute format('drop policy %I on public.challenge_attempts', p.policyname);
  end loop;
end
$$;

create policy "students read own challenge attempts or teacher reads all"
on public.challenge_attempts
for select
to authenticated
using (
  (student_id = (select private.student_id_for_auth_uid()) and not (select private.is_teacher()))
  or (select private.is_teacher())
);

-- Course-aware idempotent reward claims ledger (zero direct client writes)
create table if not exists public.reward_claims (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references public.students(id) on delete cascade,
  course_id text not null references public.courses(id),
  class_id uuid references public.classes(id) on delete set null,
  activity_id text not null check (length(btrim(activity_id)) between 1 and 120),
  activity_family text not null check (activity_family in (
    'code', 'quiz', 'bug', 'codebots', 'decompose', 'parsons', 'explain',
    'arena_duel', 'bugbot', 'professor', 'golf', 'escape',
    'output_race', 'detective', 'daily_bite', 'drill',
    'boss_defeat', 'boss_raid', 'mock_final', 'sensor_project', 'class_battle',
    'algo_arena', 'trace', 'measure', 'checkpoint', 'diagnostic', 'project'
  )),
  reward_type text not null check (reward_type in (
    'first_solve', 'first_no_hint', 'first_harder_variant', 'first_transfer',
    'star_2', 'star_3',
    'golf_shortest', 'golf_readable', 'golf_fastest', 'golf_elegant',
    'escape_clue', 'escape_door',
    'boss_defeat', 'boss_raid_daily',
    'daily_bite', 'race_daily', 'detective_daily', 'drill_daily',
    'duel_win_1', 'duel_win_2',
    'mock_final_run', 'class_battle_round', 'explain_why',
    'checkpoint_complete', 'diagnostic_complete', 'legacy_backfill'
  )),
  reward_version integer not null default 1 check (reward_version >= 1),
  awarded_xp integer not null check (awarded_xp between 0 and 300),
  week smallint not null default 1 check (week between 1 and 20),
  topic text not null default '',
  mode text not null default 'campaign',
  difficulty smallint not null default 1 check (difficulty between 1 and 4),
  metadata jsonb not null default '{}'::jsonb check (pg_catalog.pg_column_size(metadata) <= 4096),
  awarded_at timestamptz not null default now(),
  constraint reward_claims_unique_claim unique (student_id, course_id, activity_id, reward_type, reward_version)
);

create index if not exists idx_reward_claims_student_course_awarded
  on public.reward_claims (student_id, course_id, awarded_at desc);

create index if not exists idx_reward_claims_student_course_week
  on public.reward_claims (student_id, course_id, week);

create index if not exists idx_reward_claims_student_course_family
  on public.reward_claims (student_id, course_id, activity_family);

create index if not exists idx_reward_claims_student_course_topic
  on public.reward_claims (student_id, course_id, topic);

alter table public.reward_claims enable row level security;
revoke all on table public.reward_claims from public, anon, authenticated;
grant select on table public.reward_claims to authenticated;

do $$
declare
  p record;
begin
  for p in
    select policyname from pg_policies
    where schemaname = 'public' and tablename = 'reward_claims'
  loop
    execute format('drop policy %I on public.reward_claims', p.policyname);
  end loop;
end
$$;

create policy "students read own reward claims or teacher reads all"
on public.reward_claims
for select
to authenticated
using (
  (student_id = (select private.student_id_for_auth_uid()) and not (select private.is_teacher()))
  or (select private.is_teacher())
);

-- Per-course topic mastery cache (server-computed; zero direct client writes)
create table if not exists public.mastery (
  student_id uuid not null references public.students(id) on delete cascade,
  course_id text not null references public.courses(id),
  topic text not null,
  tier text not null default 'not_started' check (tier in ('not_started', 'attempted', 'practicing', 'developing', 'strong', 'mastered')),
  distinct_solved integer not null default 0 check (distinct_solved >= 0),
  accuracy numeric(5,2) not null default 0 check (accuracy between 0 and 100),
  updated_at timestamptz not null default now(),
  primary key (student_id, course_id, topic)
);

drop trigger if exists trg_mastery_updated_at on public.mastery;
create trigger trg_mastery_updated_at
before update on public.mastery
for each row execute function public.set_updated_at();

alter table public.mastery enable row level security;
revoke all on table public.mastery from public, anon, authenticated;
grant select on table public.mastery to authenticated;

do $$
declare
  p record;
begin
  for p in
    select policyname from pg_policies
    where schemaname = 'public' and tablename = 'mastery'
  loop
    execute format('drop policy %I on public.mastery', p.policyname);
  end loop;
end
$$;

create policy "students read own mastery or teacher reads all"
on public.mastery
for select
to authenticated
using (
  (student_id = (select private.student_id_for_auth_uid()) and not (select private.is_teacher()))
  or (select private.is_teacher())
);

-- Per-course authoritative League evidence & XP cache (zero direct client writes)
create table if not exists public.league_evidence (
  student_id uuid not null references public.students(id) on delete cascade,
  course_id text not null references public.courses(id),
  class_id uuid references public.classes(id) on delete set null,
  authoritative_xp integer not null default 0,
  authoritative_level integer not null default 1,
  league_score integer not null default 0,
  explorer_rank text not null default 'Rookie',
  explorer_tier smallint not null default 1,
  weeks_covered integer not null default 0,
  strong_topics integer not null default 0,
  mastered_topics integer not null default 0,
  bosses_defeated integer not null default 0,
  league_breakdown jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now(),
  primary key (student_id, course_id)
);

create index if not exists idx_league_evidence_class_course_score
  on public.league_evidence (class_id, course_id, league_score desc);

drop trigger if exists trg_league_evidence_updated_at on public.league_evidence;
create trigger trg_league_evidence_updated_at
before update on public.league_evidence
for each row execute function public.set_updated_at();

alter table public.league_evidence enable row level security;
revoke all on table public.league_evidence from public, anon, authenticated;
grant select on table public.league_evidence to authenticated;

do $$
declare
  p record;
begin
  for p in
    select policyname from pg_policies
    where schemaname = 'public' and tablename = 'league_evidence'
  loop
    execute format('drop policy %I on public.league_evidence', p.policyname);
  end loop;
end
$$;

create policy "students read own league evidence or teacher reads all"
on public.league_evidence
for select
to authenticated
using (
  (student_id = (select private.student_id_for_auth_uid()) and not (select private.is_teacher()))
  or (select private.is_teacher())
);

-- Per-student, per-course player progress JSONB state (written ONLY via RPC)
create table if not exists public.player_progress (
  student_id uuid not null references public.students(id) on delete cascade,
  course_id text not null references public.courses(id),
  class_id uuid references public.classes(id) on delete set null,
  state jsonb not null default '{}'::jsonb check (pg_catalog.pg_column_size(state) <= 524288),
  legacy_xp_offset integer not null default 0 check (legacy_xp_offset >= 0),
  state_version bigint not null default 1,
  updated_at timestamptz not null default now(),
  primary key (student_id, course_id)
);

create index if not exists idx_player_progress_class_course
  on public.player_progress (class_id, course_id);

drop trigger if exists trg_player_progress_updated_at on public.player_progress;
create trigger trg_player_progress_updated_at
before update on public.player_progress
for each row execute function public.set_updated_at();

alter table public.player_progress enable row level security;
revoke all on table public.player_progress from public, anon, authenticated;
grant select on table public.player_progress to authenticated;

do $$
declare
  p record;
begin
  for p in
    select policyname from pg_policies
    where schemaname = 'public' and tablename = 'player_progress'
  loop
    execute format('drop policy %I on public.player_progress', p.policyname);
  end loop;
end
$$;

create policy "students read own progress or teacher reads all"
on public.player_progress
for select
to authenticated
using (
  (student_id = (select private.student_id_for_auth_uid()) and not (select private.is_teacher()))
  or (select private.is_teacher())
);

-- Checkpoints & Grades (ready for Step 3 weekly checkpoints & gradebooks)
create table if not exists public.checkpoints (
  id uuid primary key default gen_random_uuid(),
  class_id uuid not null references public.classes(id) on delete cascade,
  course_id text not null references public.courses(id),
  week smallint not null check (week between 1 and 20),
  title text not null default '',
  item_ids text[] not null default '{}'::text[],
  due_at timestamptz,
  max_attempts integer not null default 2 check (max_attempts >= 1),
  randomized_variants boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint checkpoints_class_week_uniq unique (class_id, week)
);

drop trigger if exists trg_checkpoints_updated_at on public.checkpoints;
create trigger trg_checkpoints_updated_at
before update on public.checkpoints
for each row execute function public.set_updated_at();

alter table public.checkpoints enable row level security;
revoke all on table public.checkpoints from public, anon, authenticated;
grant select on table public.checkpoints to authenticated;

do $$
declare
  p record;
begin
  for p in
    select policyname from pg_policies
    where schemaname = 'public' and tablename = 'checkpoints'
  loop
    execute format('drop policy %I on public.checkpoints', p.policyname);
  end loop;
end
$$;

create policy "enrolled members or teacher can read checkpoints"
on public.checkpoints
for select
to authenticated
using (
  (select private.is_teacher())
  or exists (
    select 1
    from public.class_memberships cm
    where cm.class_id = public.checkpoints.class_id
      and cm.student_id = (select private.student_id_for_auth_uid())
      and cm.active = true
  )
);

create table if not exists public.grades (
  id uuid primary key default gen_random_uuid(),
  checkpoint_id uuid not null references public.checkpoints(id) on delete cascade,
  class_id uuid not null references public.classes(id) on delete cascade,
  course_id text not null references public.courses(id),
  student_id uuid not null references public.students(id) on delete cascade,
  first_score numeric(5,2),
  best_on_time_score numeric(5,2),
  best_late_score numeric(5,2),
  effective_score numeric(5,2),
  attempt_count integer not null default 0 check (attempt_count >= 0),
  is_late boolean not null default false,
  excused boolean not null default false,
  first_submitted_at timestamptz,
  last_submitted_at timestamptz,
  updated_at timestamptz not null default now(),
  constraint grades_checkpoint_student_uniq unique (checkpoint_id, student_id)
);

create index if not exists idx_grades_class_student
  on public.grades (class_id, student_id);

drop trigger if exists trg_grades_updated_at on public.grades;
create trigger trg_grades_updated_at
before update on public.grades
for each row execute function public.set_updated_at();

alter table public.grades enable row level security;
revoke all on table public.grades from public, anon, authenticated;
grant select on table public.grades to authenticated;

do $$
declare
  p record;
begin
  for p in
    select policyname from pg_policies
    where schemaname = 'public' and tablename = 'grades'
  loop
    execute format('drop policy %I on public.grades', p.policyname);
  end loop;
end
$$;

create policy "students read own grades or teacher reads all"
on public.grades
for select
to authenticated
using (
  (student_id = (select private.student_id_for_auth_uid()) and not (select private.is_teacher()))
  or (select private.is_teacher())
);

-- Teacher-only Answer Vault (ZERO student or anon access)
create table if not exists public.teacher_answer_keys (
  item_id text primary key,
  course_id text not null default 'cp1' references public.courses(id),
  kind text not null default 'code' check (kind in (
    'code', 'quiz', 'bug', 'parsons', 'bot', 'bugbot',
    'golf', 'professor', 'escape', 'explain', 'decompose',
    'trace', 'measure', 'algo_arena'
  )),
  title text,
  solution text,
  answer text,
  correct_option text,
  explanation text,
  alt_solution text,
  expected_output text,
  teacher_notes text,
  concept text,
  runnable_code text,
  step_meta jsonb not null default '{}'::jsonb,
  bug_lines integer[],
  updated_by uuid references auth.users(id) on delete set null,
  updated_at timestamptz not null default now()
);

create index if not exists idx_teacher_answer_keys_course_kind
  on public.teacher_answer_keys (course_id, kind);

drop trigger if exists trg_teacher_answer_keys_updated_at on public.teacher_answer_keys;
create trigger trg_teacher_answer_keys_updated_at
before update on public.teacher_answer_keys
for each row execute function public.set_updated_at();

alter table public.teacher_answer_keys enable row level security;
revoke all on table public.teacher_answer_keys from public, anon, authenticated;
grant select, insert, update, delete on table public.teacher_answer_keys to authenticated;

do $$
declare
  p record;
begin
  for p in
    select policyname from pg_policies
    where schemaname = 'public' and tablename = 'teacher_answer_keys'
  loop
    execute format('drop policy %I on public.teacher_answer_keys', p.policyname);
  end loop;
end
$$;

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

-- Teacher-only Grader Cases (ZERO student or anon direct access; used by SECURITY DEFINER RPCs)
create table if not exists public.grader_cases (
  item_id text primary key,
  course_id text not null default 'cp1' references public.courses(id),
  kind text not null default 'code' check (kind in (
    'code', 'bug', 'parsons', 'bot', 'bugbot', 'golf',
    'professor', 'decompose', 'trace', 'measure', 'algo_arena'
  )),
  payload jsonb not null default '{}'::jsonb,
  specs jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

create index if not exists idx_grader_cases_course_kind
  on public.grader_cases (course_id, kind);

drop trigger if exists trg_grader_cases_updated_at on public.grader_cases;
create trigger trg_grader_cases_updated_at
before update on public.grader_cases
for each row execute function public.set_updated_at();

alter table public.grader_cases enable row level security;
revoke all on table public.grader_cases from public, anon, authenticated;
grant select, insert, update, delete on table public.grader_cases to authenticated;

do $$
declare
  p record;
begin
  for p in
    select policyname from pg_policies
    where schemaname = 'public' and tablename = 'grader_cases'
  loop
    execute format('drop policy %I on public.grader_cases', p.policyname);
  end loop;
end
$$;

create policy "teacher reads grader cases"
on public.grader_cases for select to authenticated
using ((select private.is_teacher()));

create policy "teacher inserts grader cases"
on public.grader_cases for insert to authenticated
with check ((select private.is_teacher()));

create policy "teacher updates grader cases"
on public.grader_cases for update to authenticated
using ((select private.is_teacher()))
with check ((select private.is_teacher()));

create policy "teacher deletes grader cases"
on public.grader_cases for delete to authenticated
using ((select private.is_teacher()));

-- Competitive integrity audit log (teacher-only SELECT; zero client writes)
create table if not exists public.competitive_audit_log (
  id bigint generated always as identity primary key,
  student_id uuid references public.students(id) on delete set null,
  user_id uuid references auth.users(id) on delete set null,
  course_id text references public.courses(id) on delete set null,
  event_type text not null check (event_type in (
    'reward_claimed', 'duplicate_rejected', 'rate_limited',
    'attempt_replayed', 'attempt_expired', 'invalid_attempt',
    'mock_final_started', 'mock_final_submitted', 'league_recomputed',
    'account_linked'
  )),
  activity_id text,
  activity_family text,
  attempt_id uuid,
  duration_ms integer,
  details jsonb not null default '{}'::jsonb check (pg_catalog.pg_column_size(details) <= 4096),
  created_at timestamptz not null default now()
);

create index if not exists idx_competitive_audit_log_student_created
  on public.competitive_audit_log (student_id, created_at desc);

create index if not exists idx_competitive_audit_log_event_created
  on public.competitive_audit_log (event_type, created_at desc);

alter table public.competitive_audit_log enable row level security;
revoke all on table public.competitive_audit_log from public, anon, authenticated;
grant select on table public.competitive_audit_log to authenticated;

do $$
declare
  p record;
begin
  for p in
    select policyname from pg_policies
    where schemaname = 'public' and tablename = 'competitive_audit_log'
  loop
    execute format('drop policy %I on public.competitive_audit_log', p.policyname);
  end loop;
end
$$;

create policy "teacher reads competitive audit log"
on public.competitive_audit_log
for select
to authenticated
using ((select private.is_teacher()));

-- Historical XP migration audit ledger (teacher-only SELECT; zero client writes)
create table if not exists public.xp_migration_audit (
  id uuid primary key default gen_random_uuid(),
  student_id uuid references public.students(id) on delete cascade,
  user_id uuid references auth.users(id) on delete set null,
  course_id text not null default 'cp1' references public.courses(id),
  display_name text not null default '',
  old_xp integer not null check (old_xp >= 0),
  old_legacy_xp_offset integer not null default 0 check (old_legacy_xp_offset >= 0),
  corrected_xp integer not null check (corrected_xp >= 0),
  reconstructed_legacy_xp integer not null default 0 check (reconstructed_legacy_xp >= 0),
  post_migration_xp integer not null default 0 check (post_migration_xp >= 0),
  duplicate_xp_removed integer not null default 0 check (duplicate_xp_removed >= 0),
  old_level integer not null default 1 check (old_level >= 1),
  corrected_level integer not null default 1 check (corrected_level >= 1),
  badges_removed text[] not null default '{}'::text[],
  counters_adjusted jsonb not null default '{}'::jsonb,
  reconstruction_confidence text not null default 'reliable'
    check (reconstruction_confidence in ('exact', 'reliable', 'estimated')),
  reason text not null default '',
  evidence_snapshot jsonb not null default '{}'::jsonb,
  migration_version text not null default 'v1_xp_reconciliation',
  migrated_at timestamptz not null default now(),
  unique (student_id, course_id, migration_version)
);

alter table public.xp_migration_audit enable row level security;
revoke all on table public.xp_migration_audit from public, anon, authenticated;
grant select on table public.xp_migration_audit to authenticated;

do $$
declare
  p record;
begin
  for p in
    select policyname from pg_policies
    where schemaname = 'public' and tablename = 'xp_migration_audit'
  loop
    execute format('drop policy %I on public.xp_migration_audit', p.policyname);
  end loop;
end
$$;

create policy "teacher reads xp migration audit"
on public.xp_migration_audit
for select
to authenticated
using ((select private.is_teacher()));

-- ---------------------------------------------------------------------------
-- 4) Hard Signup Cap for Google Auth Users (PIN students do NOT use auth.users)
-- ---------------------------------------------------------------------------

create or replace function public.hook_limit_pyquest_users(event jsonb)
returns jsonb
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_current_user_count integer;
begin
  perform pg_catalog.pg_advisory_xact_lock(79493521);

  select count(*)
  into v_current_user_count
  from auth.users;

  if v_current_user_count >= 150 then
    return jsonb_build_object(
      'error', jsonb_build_object(
        'http_code', 403,
        'message', 'PyQuest Google registration is full. Please contact your instructor.'
      )
    );
  end if;

  return '{}'::jsonb;
end;
$$;

revoke all on function public.hook_limit_pyquest_users(jsonb) from public, anon, authenticated;
grant usage on schema public to supabase_auth_admin;
grant execute on function public.hook_limit_pyquest_users(jsonb) to supabase_auth_admin;

-- ---------------------------------------------------------------------------
-- 5) Private Output / JSON / Python Literal Grading Helpers
-- ---------------------------------------------------------------------------

create or replace function private.same_text(p_exp text, p_got text)
returns boolean
language plpgsql
immutable
set search_path = ''
as $$
declare
  v_a text[];
  v_b text[];
  v_la integer;
  v_lb integer;
  v_i integer;
  v_j integer;
  v_k integer;
  v_ta text[];
  v_tb text[];
  v_sa text[];
  v_sb text[];
  v_na numeric;
  v_nb numeric;
  v_x text;
  v_y text;
  v_tok_ok boolean;
begin
  if p_exp is null and p_got is null then
    return true;
  end if;
  v_a := string_to_array(replace(coalesce(p_exp, ''), E'\r\n', E'\n'), E'\n');
  v_b := string_to_array(replace(coalesce(p_got, ''), E'\r\n', E'\n'), E'\n');

  v_la := coalesce(cardinality(v_a), 0);
  for v_i in 1..v_la loop
    v_a[v_i] := regexp_replace(v_a[v_i], '[ \t]+$', '');
  end loop;
  while v_la > 0 and v_a[v_la] = '' loop
    v_la := v_la - 1;
  end loop;

  v_lb := coalesce(cardinality(v_b), 0);
  for v_i in 1..v_lb loop
    v_b[v_i] := regexp_replace(v_b[v_i], '[ \t]+$', '');
  end loop;
  while v_lb > 0 and v_b[v_lb] = '' loop
    v_lb := v_lb - 1;
  end loop;

  if v_la <> v_lb then
    return false;
  end if;

  for v_i in 1..v_la loop
    v_x := v_a[v_i];
    v_y := v_b[v_i];
    if v_x = v_y then
      continue;
    end if;

    v_ta := array(select m[1] from regexp_matches(v_x, '\S+|\s+', 'g') as m);
    v_tb := array(select m[1] from regexp_matches(v_y, '\S+|\s+', 'g') as m);
    if coalesce(cardinality(v_ta), 0) <> coalesce(cardinality(v_tb), 0) then
      return false;
    end if;

    for v_j in 1..coalesce(cardinality(v_ta), 0) loop
      if v_ta[v_j] = v_tb[v_j] then
        continue;
      end if;

      v_tok_ok := false;
      begin
        v_na := v_ta[v_j]::numeric;
        v_nb := v_tb[v_j]::numeric;
        if abs(v_na - v_nb) <= greatest(1e-5::numeric, 1e-5::numeric * greatest(abs(v_na), abs(v_nb))) then
          v_tok_ok := true;
        else
          return false;
        end if;
      exception when others then
        v_tok_ok := false;
      end;

      if v_tok_ok then
        continue;
      end if;

      v_sa := array(
        select m[1]
        from regexp_matches(
          v_ta[v_j],
          '[+-]?(?:\d+\.\d+|\.\d+|\d+)(?:[eE][+-]?\d+)?|[^0-9.+-]+|[.+-]',
          'g'
        ) as m
      );
      v_sb := array(
        select m[1]
        from regexp_matches(
          v_tb[v_j],
          '[+-]?(?:\d+\.\d+|\.\d+|\d+)(?:[eE][+-]?\d+)?|[^0-9.+-]+|[.+-]',
          'g'
        ) as m
      );

      if coalesce(cardinality(v_sa), 0) <> coalesce(cardinality(v_sb), 0) then
        return false;
      end if;

      for v_k in 1..coalesce(cardinality(v_sa), 0) loop
        if v_sa[v_k] = v_sb[v_k] then
          continue;
        end if;
        if v_k > 1 and v_sa[v_k - 1] ~ '[A-Za-z_]$' then
          return false;
        end if;
        begin
          v_na := v_sa[v_k]::numeric;
          v_nb := v_sb[v_k]::numeric;
        exception when others then
          return false;
        end;
        if abs(v_na - v_nb) > greatest(1e-5::numeric, 1e-5::numeric * greatest(abs(v_na), abs(v_nb))) then
          return false;
        end if;
      end loop;
    end loop;
  end loop;

  return true;
end;
$$;

revoke all on function private.same_text(text, text) from public, anon, authenticated;

create or replace function private.canonical_py_dict(p_raw text)
returns text[]
language plpgsql
immutable
set search_path = ''
as $$
declare
  v_s text;
  v_inner text;
  v_len integer;
  v_i integer := 1;
  v_ch text;
  v_quote text := null;
  v_escape boolean := false;
  v_depth integer := 0;
  v_buf text := '';
  v_parts text[] := array[]::text[];
  v_entries text[] := array[]::text[];
  v_part text;
  v_colon_pos integer;
  v_j integer;
  v_k text;
  v_v text;
  v_sorted text[];
begin
  if p_raw is null then return null; end if;
  v_s := btrim(p_raw);
  if length(v_s) < 2 or left(v_s, 1) <> '{' or right(v_s, 1) <> '}' then
    return null;
  end if;

  v_inner := btrim(substring(v_s from 2 for length(v_s) - 2));
  if v_inner = '' then
    return array[]::text[];
  end if;

  v_len := length(v_inner);
  while v_i <= v_len loop
    v_ch := substr(v_inner, v_i, 1);
    if v_quote is not null then
      v_buf := v_buf || v_ch;
      if v_escape then
        v_escape := false;
      elsif v_ch = E'\\' then
        v_escape := true;
      elsif v_ch = v_quote then
        v_quote := null;
      end if;
    else
      if v_ch in ('''', '"') then
        v_quote := v_ch;
        v_buf := v_buf || v_ch;
      elsif v_ch in ('(', '[', '{') then
        v_depth := v_depth + 1;
        v_buf := v_buf || v_ch;
      elsif v_ch in (')', ']', '}') then
        v_depth := v_depth - 1;
        if v_depth < 0 then return null; end if;
        v_buf := v_buf || v_ch;
      elsif v_ch = ',' and v_depth = 0 then
        v_parts := array_append(v_parts, btrim(v_buf));
        v_buf := '';
      else
        v_buf := v_buf || v_ch;
      end if;
    end if;
    v_i := v_i + 1;
  end loop;

  if v_quote is not null or v_depth <> 0 then
    return null;
  end if;
  if btrim(v_buf) <> '' then
    v_parts := array_append(v_parts, btrim(v_buf));
  end if;
  if coalesce(cardinality(v_parts), 0) = 0 then
    return null;
  end if;

  foreach v_part in array v_parts loop
    if v_part = '' then
      return null;
    end if;
    v_quote := null;
    v_escape := false;
    v_depth := 0;
    v_colon_pos := 0;
    for v_j in 1..length(v_part) loop
      v_ch := substr(v_part, v_j, 1);
      if v_quote is not null then
        if v_escape then
          v_escape := false;
        elsif v_ch = E'\\' then
          v_escape := true;
        elsif v_ch = v_quote then
          v_quote := null;
        end if;
      else
        if v_ch in ('''', '"') then
          v_quote := v_ch;
        elsif v_ch in ('(', '[', '{') then
          v_depth := v_depth + 1;
        elsif v_ch in (')', ']', '}') then
          v_depth := v_depth - 1;
        elsif v_ch = ':' and v_depth = 0 then
          v_colon_pos := v_j;
          exit;
        end if;
      end if;
    end loop;

    if v_colon_pos <= 1 or v_colon_pos >= length(v_part) then
      return null;
    end if;

    v_k := btrim(substr(v_part, 1, v_colon_pos - 1));
    v_v := btrim(substr(v_part, v_colon_pos + 1));
    if v_k = '' or v_v = '' then
      return null;
    end if;
    v_entries := array_append(v_entries, v_k || ': ' || v_v);
  end loop;

  select array_agg(e order by e)
  into v_sorted
  from unnest(v_entries) as e;

  return coalesce(v_sorted, array[]::text[]);
end;
$$;

revoke all on function private.canonical_py_dict(text) from public, anon, authenticated;

create or replace function private.same_json_value(p_exp jsonb, p_got jsonb, p_depth integer default 0)
returns boolean
language plpgsql
immutable
set search_path = ''
as $$
declare
  v_te text;
  v_tg text;
  v_len integer;
  v_i integer;
  v_na numeric;
  v_nb numeric;
  v_key text;
  v_val jsonb;
  v_cnt_e integer;
  v_cnt_g integer;
begin
  if p_depth > 25 then return false; end if;
  if p_exp is null and p_got is null then return true; end if;
  if p_exp is null or p_got is null then return false; end if;

  v_te := jsonb_typeof(p_exp);
  v_tg := jsonb_typeof(p_got);
  if v_te <> v_tg then return false; end if;

  if v_te = 'null' then
    return true;
  elsif v_te in ('boolean', 'string') then
    return p_exp = p_got;
  elsif v_te = 'number' then
    begin
      v_na := (p_exp #>> '{}')::numeric;
      v_nb := (p_got #>> '{}')::numeric;
    exception when others then
      return p_exp = p_got;
    end;
    return abs(v_na - v_nb) <= greatest(1e-5::numeric, 1e-5::numeric * greatest(abs(v_na), abs(v_nb)));
  elsif v_te = 'array' then
    v_len := jsonb_array_length(p_exp);
    if v_len <> jsonb_array_length(p_got) then return false; end if;
    for v_i in 0..(v_len - 1) loop
      if not private.same_json_value(p_exp -> v_i, p_got -> v_i, p_depth + 1) then
        return false;
      end if;
    end loop;
    return true;
  elsif v_te = 'object' then
    select count(*) into v_cnt_e from jsonb_object_keys(p_exp);
    select count(*) into v_cnt_g from jsonb_object_keys(p_got);
    if v_cnt_e <> v_cnt_g then return false; end if;
    for v_key, v_val in select key, value from jsonb_each(p_exp) loop
      if not (p_got ? v_key) then return false; end if;
      if not private.same_json_value(v_val, p_got -> v_key, p_depth + 1) then
        return false;
      end if;
    end loop;
    return true;
  end if;

  return false;
end;
$$;

revoke all on function private.same_json_value(jsonb, jsonb, integer) from public, anon, authenticated;

create or replace function private.parse_py_int(p_raw text)
returns bigint
language plpgsql
immutable
set search_path = ''
as $$
declare
  v_s text;
begin
  if p_raw is null then return null; end if;
  v_s := btrim(p_raw);
  if left(v_s, 1) = '(' and right(v_s, 1) = ')' then
    v_s := btrim(substring(v_s from 2 for length(v_s) - 2));
    v_s := regexp_replace(v_s, ',\s*$', '');
  end if;
  if v_s !~ '^[+-]?\d+$' then return null; end if;
  begin
    return v_s::bigint;
  exception when others then
    return null;
  end;
end;
$$;

revoke all on function private.parse_py_int(text) from public, anon, authenticated;

create or replace function private.parse_py_two_ints(p_raw text)
returns bigint[]
language plpgsql
immutable
set search_path = ''
as $$
declare
  v_s text;
  v_m text[];
begin
  if p_raw is null then return null; end if;
  v_s := btrim(p_raw);
  if (left(v_s, 1) = '(' and right(v_s, 1) = ')') or (left(v_s, 1) = '[' and right(v_s, 1) = ']') then
    v_s := btrim(substring(v_s from 2 for length(v_s) - 2));
  end if;
  v_m := regexp_match(v_s, '^\s*([+-]?\d+)\s*,\s*([+-]?\d+)\s*,?\s*$');
  if v_m is null then return null; end if;
  begin
    return array[v_m[1]::bigint, v_m[2]::bigint];
  exception when others then
    return null;
  end;
end;
$$;

revoke all on function private.parse_py_two_ints(text) from public, anon, authenticated;

create or replace function private.parse_py_int_list(p_raw text)
returns bigint[]
language plpgsql
immutable
set search_path = ''
as $$
declare
  v_s text;
  v_inner text;
  v_parts text[];
  v_tok text;
  v_out bigint[] := array[]::bigint[];
begin
  if p_raw is null then return null; end if;
  v_s := btrim(p_raw);
  if left(v_s, 1) = '(' and right(v_s, 1) = ')' then
    v_s := btrim(substring(v_s from 2 for length(v_s) - 2));
    v_s := regexp_replace(v_s, ',\s*$', '');
  end if;
  if length(v_s) < 2 or left(v_s, 1) <> '[' or right(v_s, 1) <> ']' then return null; end if;
  v_inner := btrim(substring(v_s from 2 for length(v_s) - 2));
  if v_inner = '' then return v_out; end if;
  v_inner := btrim(regexp_replace(v_inner, ',\s*$', ''));
  if v_inner = '' then return null; end if;
  v_parts := string_to_array(v_inner, ',');
  if coalesce(cardinality(v_parts), 0) > 500 then return null; end if;
  foreach v_tok in array v_parts loop
    v_tok := btrim(coalesce(v_tok, ''));
    if v_tok !~ '^[+-]?\d+$' then return null; end if;
    begin
      v_out := array_append(v_out, v_tok::bigint);
    exception when others then
      return null;
    end;
  end loop;
  return v_out;
end;
$$;

revoke all on function private.parse_py_int_list(text) from public, anon, authenticated;

create or replace function private.parse_py_num_list(p_raw text)
returns numeric[]
language plpgsql
immutable
set search_path = ''
as $$
declare
  v_s text;
  v_inner text;
  v_parts text[];
  v_tok text;
  v_out numeric[] := array[]::numeric[];
begin
  if p_raw is null then return null; end if;
  v_s := btrim(p_raw);
  if left(v_s, 1) = '(' and right(v_s, 1) = ')' then
    v_s := btrim(substring(v_s from 2 for length(v_s) - 2));
    v_s := regexp_replace(v_s, ',\s*$', '');
  end if;
  if length(v_s) < 2 or left(v_s, 1) <> '[' or right(v_s, 1) <> ']' then return null; end if;
  v_inner := btrim(substring(v_s from 2 for length(v_s) - 2));
  if v_inner = '' then return v_out; end if;
  v_inner := btrim(regexp_replace(v_inner, ',\s*$', ''));
  if v_inner = '' then return null; end if;
  v_parts := string_to_array(v_inner, ',');
  if coalesce(cardinality(v_parts), 0) > 500 then return null; end if;
  foreach v_tok in array v_parts loop
    v_tok := btrim(coalesce(v_tok, ''));
    if v_tok !~ '^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?$' then return null; end if;
    begin
      v_out := array_append(v_out, v_tok::numeric);
    exception when others then
      return null;
    end;
  end loop;
  return v_out;
end;
$$;

revoke all on function private.parse_py_num_list(text) from public, anon, authenticated;

create or replace function private.parse_py_str(p_raw text)
returns text
language plpgsql
immutable
set search_path = ''
as $$
declare
  v_s text;
  v_q text;
  v_is_triple boolean := false;
  v_inner text;
  v_out text := '';
  v_i integer := 1;
  v_len integer;
  v_ch text;
  v_nxt text;
begin
  if p_raw is null then return null; end if;
  v_s := btrim(p_raw);
  if left(v_s, 1) = '(' and right(v_s, 1) = ')' then
    v_s := btrim(substring(v_s from 2 for length(v_s) - 2));
    v_s := regexp_replace(v_s, ',\s*$', '');
  end if;
  if length(v_s) < 2 then return null; end if;

  if length(v_s) >= 6 and (
    (left(v_s, 3) = '"""' and right(v_s, 3) = '"""')
    or (left(v_s, 3) = repeat('''', 3) and right(v_s, 3) = repeat('''', 3))
  ) then
    v_q := left(v_s, 3);
    v_is_triple := true;
    v_inner := substring(v_s from 4 for length(v_s) - 6);
  else
    v_q := left(v_s, 1);
    if v_q not in ('''', '"') or right(v_s, 1) <> v_q then return null; end if;
    v_inner := substring(v_s from 2 for length(v_s) - 2);
  end if;

  v_len := length(v_inner);
  while v_i <= v_len loop
    v_ch := substr(v_inner, v_i, 1);
    if v_ch = E'\\' then
      if v_i = v_len then return null; end if;
      v_nxt := substr(v_inner, v_i + 1, 1);
      if v_nxt = 'n' then v_out := v_out || E'\n';
      elsif v_nxt = 't' then v_out := v_out || E'\t';
      elsif v_nxt = 'r' then v_out := v_out || E'\r';
      elsif v_nxt = E'\n' then null;
      elsif v_nxt in (E'\\', '''', '"') then v_out := v_out || v_nxt;
      else v_out := v_out || E'\\' || v_nxt;
      end if;
      v_i := v_i + 2;
    elsif v_is_triple and substr(v_inner, v_i, 3) = v_q then
      return null;
    elsif (not v_is_triple) and (v_ch = v_q or v_ch = E'\n') then
      return null;
    else
      v_out := v_out || v_ch;
      v_i := v_i + 1;
    end if;
  end loop;
  return v_out;
end;
$$;

revoke all on function private.parse_py_str(text) from public, anon, authenticated;

-- ---------------------------------------------------------------------------
-- 6) Private Rate-Limit, Audit, Identity, Course-Access & Attempt Helpers
-- ---------------------------------------------------------------------------

create or replace function private.derive_request_ip_bucket()
returns text
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_raw text;
  v_hdrs jsonb;
  v_ip text := '';
begin
  v_raw := pg_catalog.current_setting('request.headers', true);
  if v_raw is not null and length(btrim(v_raw)) > 0 then
    begin
      v_hdrs := v_raw::jsonb;
      v_ip := coalesce(
        nullif(btrim(coalesce(v_hdrs ->> 'cf-connecting-ip', '')), ''),
        nullif(btrim(split_part(coalesce(v_hdrs ->> 'x-forwarded-for', ''), ',', 1)), ''),
        nullif(btrim(coalesce(v_hdrs ->> 'x-real-ip', '')), ''),
        nullif(btrim(coalesce(v_hdrs ->> 'x-client-ip', '')), ''),
        ''
      );
    exception when others then
      v_ip := '';
    end;
  end if;

  if length(v_ip) > 0 then
    return 'ip:' || pg_catalog.encode(extensions.digest(lower(left(v_ip, 128)), 'sha256'), 'hex');
  end if;

  return 'ip:direct';
end;
$$;

revoke all on function private.derive_request_ip_bucket() from public, anon, authenticated;

create or replace function private.check_class_code_rate_limit(p_bucket text)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_row public.class_code_rate_limits%rowtype;
  v_retry integer;
begin
  if p_bucket is null or length(btrim(p_bucket)) = 0 then
    return jsonb_build_object('allowed', true, 'rate_limited', false, 'retry_after_seconds', 0, 'failed_count', 0);
  end if;

  select * into v_row
  from public.class_code_rate_limits
  where bucket_key = p_bucket;

  if found and v_row.locked_until is not null and v_row.locked_until > now() then
    v_retry := greatest(1, ceil(extract(epoch from (v_row.locked_until - now())))::integer);
    return jsonb_build_object('allowed', false, 'rate_limited', true, 'retry_after_seconds', v_retry, 'failed_count', v_row.failed_count);
  end if;

  return jsonb_build_object('allowed', true, 'rate_limited', false, 'retry_after_seconds', 0, 'failed_count', coalesce(v_row.failed_count, 0));
end;
$$;

revoke all on function private.check_class_code_rate_limit(text) from public, anon, authenticated;

create or replace function private.record_class_code_failure(p_bucket text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_row public.class_code_rate_limits%rowtype;
  v_failed integer;
  v_window_start timestamptz;
  v_locked_until timestamptz;
begin
  if p_bucket is null or length(btrim(p_bucket)) = 0 then
    return;
  end if;

  perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended('ccrl:' || p_bucket, 0));

  select * into v_row
  from public.class_code_rate_limits
  where bucket_key = p_bucket;

  if not found
     or v_row.window_started_at < now() - interval '15 minutes'
     or (v_row.locked_until is not null and v_row.locked_until <= now()) then
    v_failed := 1;
    v_window_start := now();
    v_locked_until := null;
  else
    v_failed := v_row.failed_count + 1;
    v_window_start := v_row.window_started_at;
    if v_failed >= 8 then
      v_locked_until := now() + interval '5 minutes';
    else
      v_locked_until := null;
    end if;
  end if;

  insert into public.class_code_rate_limits (bucket_key, failed_count, window_started_at, locked_until)
  values (p_bucket, v_failed, v_window_start, v_locked_until)
  on conflict (bucket_key) do update set
    failed_count = excluded.failed_count,
    window_started_at = excluded.window_started_at,
    locked_until = excluded.locked_until;
end;
$$;

revoke all on function private.record_class_code_failure(text) from public, anon, authenticated;

create or replace function private.clear_class_code_failures(p_bucket text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if p_bucket is null or length(btrim(p_bucket)) = 0 then return; end if;
  delete from public.class_code_rate_limits where bucket_key = p_bucket;
end;
$$;

revoke all on function private.clear_class_code_failures(text) from public, anon, authenticated;

create or replace function private.check_rpc_rate_limit(
  p_bucket_key text,
  p_window_seconds integer,
  p_max_hits integer,
  p_block_seconds integer default 60
)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_row public.rpc_rate_limits%rowtype;
  v_win_sec integer;
  v_max integer;
  v_blk_sec integer;
  v_hits integer;
  v_win_start timestamptz;
  v_blocked timestamptz;
  v_allowed boolean := true;
begin
  if p_bucket_key is null or length(btrim(p_bucket_key)) = 0 then return true; end if;

  v_win_sec := greatest(1, coalesce(p_window_seconds, 60));
  v_max := greatest(1, coalesce(p_max_hits, 60));
  v_blk_sec := greatest(1, coalesce(p_block_seconds, 60));

  perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended('rpcrl:' || p_bucket_key, 0));

  select * into v_row
  from public.rpc_rate_limits rl
  where rl.bucket_key = p_bucket_key;

  if found and v_row.blocked_until is not null and v_row.blocked_until > now() then
    return false;
  end if;

  if not found
     or v_row.window_started_at < now() - make_interval(secs => v_win_sec)
     or (v_row.blocked_until is not null and v_row.blocked_until <= now()) then
    v_hits := 1;
    v_win_start := now();
    v_blocked := null;
    v_allowed := true;
  else
    v_hits := v_row.hit_count + 1;
    v_win_start := v_row.window_started_at;
    if v_hits > v_max then
      v_blocked := now() + make_interval(secs => v_blk_sec);
      v_allowed := false;
    else
      v_blocked := null;
      v_allowed := true;
    end if;
  end if;

  insert into public.rpc_rate_limits (bucket_key, hit_count, window_started_at, blocked_until, updated_at)
  values (p_bucket_key, v_hits, v_win_start, v_blocked, now())
  on conflict (bucket_key) do update set
    hit_count = excluded.hit_count,
    window_started_at = excluded.window_started_at,
    blocked_until = excluded.blocked_until,
    updated_at = now();

  return v_allowed;
end;
$$;

revoke all on function private.check_rpc_rate_limit(text, integer, integer, integer) from public, anon, authenticated;

create or replace function private.rpc_rate_limit_retry_after(p_bucket_key text)
returns integer
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_until timestamptz;
begin
  if p_bucket_key is null or length(btrim(p_bucket_key)) = 0 then return 60; end if;

  select rl.blocked_until into v_until
  from public.rpc_rate_limits rl
  where rl.bucket_key = p_bucket_key;

  if v_until is not null and v_until > now() then
    return greatest(1, ceil(extract(epoch from (v_until - now())))::integer);
  end if;

  return 60;
end;
$$;

revoke all on function private.rpc_rate_limit_retry_after(text) from public, anon, authenticated;

create or replace function private.log_competitive_event(
  p_student_id uuid,
  p_user_id uuid,
  p_course_id text,
  p_event_type text,
  p_activity_id text default null,
  p_activity_family text default null,
  p_attempt_id uuid default null,
  p_duration_ms integer default null,
  p_details jsonb default '{}'::jsonb
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_details jsonb;
begin
  v_details := case when p_details is not null and jsonb_typeof(p_details) = 'object' then p_details else '{}'::jsonb end;
  if pg_catalog.pg_column_size(v_details) > 4096 then
    v_details := '{}'::jsonb;
  end if;

  insert into public.competitive_audit_log (
    student_id, user_id, course_id, event_type, activity_id, activity_family, attempt_id, duration_ms, details
  )
  values (
    p_student_id,
    p_user_id,
    nullif(lower(btrim(coalesce(p_course_id, ''))), ''),
    p_event_type,
    nullif(left(btrim(coalesce(p_activity_id, '')), 120), ''),
    nullif(left(btrim(coalesce(p_activity_family, '')), 40), ''),
    p_attempt_id,
    case when p_duration_ms is not null then greatest(0, p_duration_ms) else null end,
    v_details
  );
end;
$$;

revoke all on function private.log_competitive_event(uuid, uuid, text, text, text, text, uuid, integer, jsonb) from public, anon, authenticated;

-- CSPRNG 6-digit PIN generator
create or replace function private.new_roster_pin()
returns text
language sql
volatile
security definer
set search_path = ''
as $$
  select pg_catalog.lpad(
    (
      (
        (pg_catalog.get_byte(b, 0)::bigint << 24)
        | (pg_catalog.get_byte(b, 1)::bigint << 16)
        | (pg_catalog.get_byte(b, 2)::bigint << 8)
        | pg_catalog.get_byte(b, 3)::bigint
      ) % 1000000
    )::text,
    6,
    '0'
  )
  from (select extensions.gen_random_bytes(4) as b) s;
$$;

revoke all on function private.new_roster_pin() from public, anon, authenticated;

-- Ensure a public.students row exists for a Google-authenticated user
create or replace function private.ensure_student_for_auth_user(p_uid uuid)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_sid uuid;
  v_name text := '';
begin
  if p_uid is null then return null; end if;

  select s.id into v_sid
  from public.students s
  where s.auth_user_id = p_uid;

  if found then
    return v_sid;
  end if;

  perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended('ensure_stu:' || p_uid::text, 0));

  select s.id into v_sid
  from public.students s
  where s.auth_user_id = p_uid;

  if found then
    return v_sid;
  end if;

  select left(btrim(coalesce(
    nullif(btrim(u.raw_user_meta_data ->> 'full_name'), ''),
    nullif(btrim(u.raw_user_meta_data ->> 'name'), ''),
    split_part(coalesce(u.email, ''), '@', 1),
    ''
  )), 120)
  into v_name
  from auth.users u
  where u.id = p_uid;

  insert into public.students (auth_user_id, full_name, last_login_at)
  values (p_uid, coalesce(v_name, ''), now())
  on conflict (auth_user_id) do update set
    last_login_at = now()
  returning id into v_sid;

  return v_sid;
end;
$$;

revoke all on function private.ensure_student_for_auth_user(uuid) from public, anon, authenticated;

-- Resolve caller identity across Teacher / Google Student / PIN Session / Anon Preview Guest
create or replace function private.resolve_caller_student(p_guest_token text default null)
returns table (
  student_id uuid,
  auth_user_id uuid,
  is_teacher boolean,
  is_pin_session boolean,
  is_anon_guest boolean,
  token_class_id uuid,
  token_course_id text
)
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_uid uuid;
  v_sid uuid;
  v_tok text;
  v_hash text;
  v_g record;
begin
  v_uid := auth.uid();

  if v_uid is not null then
    if private.is_teacher() then
      return query select null::uuid, v_uid, true, false, false, null::uuid, null::text;
      return;
    end if;

    select s.id into v_sid
    from public.students s
    where s.auth_user_id = v_uid;

    return query select v_sid, v_uid, false, false, false, null::uuid, null::text;
    return;
  end if;

  v_tok := btrim(coalesce(p_guest_token, ''));
  if length(v_tok) between 16 and 256 then
    v_hash := pg_catalog.encode(extensions.digest(v_tok, 'sha256'), 'hex');
    select g.student_id, g.class_id, c.course_id
    into v_g
    from public.class_guest_grants g
    join public.classes c on c.id = g.class_id
    where g.token_hash = v_hash
      and g.revoked = false
      and g.expires_at > now()
      and c.active = true
    limit 1;

    if found then
      if v_g.student_id is not null then
        if exists (
          select 1
          from public.class_memberships cm
          where cm.class_id = v_g.class_id
            and cm.student_id = v_g.student_id
            and cm.active = true
        ) then
          return query select v_g.student_id, null::uuid, false, true, false, v_g.class_id, v_g.course_id;
          return;
        end if;
      else
        return query select null::uuid, null::uuid, false, false, true, v_g.class_id, v_g.course_id;
        return;
      end if;
    end if;
  end if;

  return query select null::uuid, null::uuid, false, false, false, null::uuid, null::text;
end;
$$;

revoke all on function private.resolve_caller_student(text) from public, anon, authenticated;

-- List all active enrolled courses (with class details and per-class review_courses) for a student
create or replace function private.student_enrolled_courses(p_student_id uuid)
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce(
    jsonb_agg(
      jsonb_build_object(
        'class_id', c.id,
        'course_id', c.course_id,
        'course_key', c.course_key,
        'display_name', c.display_name,
        'academic_year', c.academic_year,
        'sign_in_method', c.sign_in_method,
        'role', cm.role,
        'joined_at', cm.joined_at,
        'review_courses', coalesce((
          select jsonb_agg(rg.target_course_id order by rg.target_course_id)
          from public.review_grants rg
          join public.courses tc on tc.id = rg.target_course_id
          where rg.class_id = c.id
            and rg.enabled = true
            and tc.active = true
        ), '[]'::jsonb)
      )
      order by cm.joined_at asc
    ),
    '[]'::jsonb
  )
  from public.class_memberships cm
  join public.classes c on c.id = cm.class_id
  join public.courses co on co.id = c.course_id
  where cm.student_id = p_student_id
    and cm.active = true
    and c.active = true
    and co.active = true;
$$;

revoke all on function private.student_enrolled_courses(uuid) from public, anon, authenticated;

-- List all enabled review target course_ids for a student (excluding courses already actively enrolled in)
create or replace function private.student_review_courses(p_student_id uuid)
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce(
    jsonb_agg(distinct rg.target_course_id order by rg.target_course_id),
    '[]'::jsonb
  )
  from public.class_memberships cm
  join public.classes c on c.id = cm.class_id
  join public.review_grants rg on rg.class_id = c.id
  join public.courses tc on tc.id = rg.target_course_id
  where cm.student_id = p_student_id
    and cm.active = true
    and c.active = true
    and rg.enabled = true
    and tc.active = true
    and not exists (
      select 1
      from public.class_memberships cm2
      join public.classes c2 on c2.id = cm2.class_id
      where cm2.student_id = p_student_id
        and cm2.active = true
        and c2.active = true
        and c2.course_id = rg.target_course_id
    );
$$;

revoke all on function private.student_review_courses(uuid) from public, anon, authenticated;

-- Verify whether a student can access a given course_id (either active enrollment or review grant)
create or replace function private.student_has_course_access(p_student_id uuid, p_course_id text)
returns table (
  allowed boolean,
  class_id uuid,
  is_review boolean
)
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_cid text;
  v_class_id uuid;
begin
  v_cid := lower(btrim(coalesce(p_course_id, '')));
  if p_student_id is null or v_cid = '' then
    return query select false, null::uuid, false;
    return;
  end if;

  select c.id into v_class_id
  from public.class_memberships cm
  join public.classes c on c.id = cm.class_id
  join public.courses co on co.id = c.course_id
  where cm.student_id = p_student_id
    and cm.active = true
    and c.active = true
    and co.active = true
    and c.course_id = v_cid
  order by cm.joined_at desc
  limit 1;

  if found then
    return query select true, v_class_id, false;
    return;
  end if;

  if exists (
    select 1
    from public.class_memberships cm
    join public.classes c on c.id = cm.class_id
    join public.review_grants rg on rg.class_id = c.id
    join public.courses tc on tc.id = rg.target_course_id
    where cm.student_id = p_student_id
      and cm.active = true
      and c.active = true
      and rg.enabled = true
      and rg.target_course_id = v_cid
      and tc.active = true
  ) then
    return query select true, null::uuid, true;
    return;
  end if;

  return query select false, null::uuid, false;
end;
$$;

revoke all on function private.student_has_course_access(uuid, text) from public, anon, authenticated;

-- Fail-closed class access gate for RPCs (Teacher OR active Google/PIN student OR valid preview guest pass)
create or replace function private.has_class_access(p_guest_token text default null)
returns boolean
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_c record;
begin
  select * into v_c from private.resolve_caller_student(p_guest_token);

  if v_c.is_teacher then
    return true;
  end if;

  if v_c.is_pin_session or v_c.is_anon_guest then
    return true;
  end if;

  if v_c.student_id is not null then
    return exists (
      select 1
      from public.class_memberships cm
      join public.classes c on c.id = cm.class_id
      where cm.student_id = v_c.student_id
        and cm.active = true
        and c.active = true
    );
  end if;

  return false;
end;
$$;

revoke all on function private.has_class_access(text) from public, anon, authenticated;

-- Record an attempt atomically in public.attempts for BOTH Google and PIN students
create or replace function private.record_student_attempt(
  p_student_id uuid,
  p_course_id text,
  p_class_id uuid,
  p_item_id text,
  p_mode text,
  p_answer text,
  p_correct boolean
)
returns table (
  attempt_count integer,
  first_solve boolean
)
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_was_solved boolean := false;
  v_cnt integer := 1;
  v_first boolean := false;
begin
  if p_student_id is null or p_course_id is null or p_item_id is null then
    return query select 1, coalesce(p_correct, false);
    return;
  end if;

  perform pg_catalog.pg_advisory_xact_lock(
    pg_catalog.hashtextextended(p_student_id::text || ':' || p_course_id || ':' || p_item_id, 0)
  );

  select (a.solved_at is not null)
  into v_was_solved
  from public.attempts a
  where a.student_id = p_student_id
    and a.course_id = p_course_id
    and a.item_id = p_item_id;

  v_was_solved := coalesce(v_was_solved, false);
  v_first := (coalesce(p_correct, false) and not v_was_solved);

  insert into public.attempts (
    student_id, course_id, class_id, item_id, mode, submitted_answer,
    correct, attempt_count, first_correct, latest_correct, solved_at
  )
  values (
    p_student_id, p_course_id, p_class_id, p_item_id,
    left(coalesce(nullif(btrim(p_mode), ''), 'quiz'), 32),
    left(coalesce(p_answer, ''), 500),
    coalesce(p_correct, false), 1, coalesce(p_correct, false), coalesce(p_correct, false),
    case when coalesce(p_correct, false) then now() else null end
  )
  on conflict (student_id, course_id, item_id) do update set
    class_id = coalesce(public.attempts.class_id, excluded.class_id),
    mode = excluded.mode,
    submitted_answer = excluded.submitted_answer,
    correct = (public.attempts.correct or excluded.correct),
    attempt_count = public.attempts.attempt_count + 1,
    latest_correct = excluded.latest_correct,
    solved_at = coalesce(public.attempts.solved_at, excluded.solved_at),
    updated_at = now()
  returning public.attempts.attempt_count into v_cnt;

  return query select v_cnt, v_first;
end;
$$;

revoke all on function private.record_student_attempt(uuid, text, uuid, text, text, text, boolean) from public, anon, authenticated;

-- ---------------------------------------------------------------------------
-- 7) Private Course-Aware Reward, Mastery & Explorer League Engine
-- Strictly isolated per (student_id, course_id). Zero single-course assumptions.
-- ---------------------------------------------------------------------------

create or replace function private.default_topic_for_course_week(p_course_id text, p_week integer)
returns text
language sql
immutable
set search_path = ''
as $$
  select case lower(btrim(coalesce(p_course_id, 'cp1')))
    when 'cp1' then
      case greatest(1, least(14, coalesce(p_week, 1)))
        when 1 then 'w01_vars'
        when 2 then 'w02_ops'
        when 3 then 'w03_cond'
        when 4 then 'w04_for'
        when 5 then 'w05_while'
        when 6 then 'w06_lists'
        when 7 then 'w07_dicts'
        when 8 then 'w08_strings'
        when 9 then 'w09_funcs'
        when 10 then 'w10_scope'
        when 11 then 'w11_errors'
        when 12 then 'w12_files'
        when 13 then 'w13_numpy'
        when 14 then 'w14_capstone'
        else 'w01_vars'
      end
    else
      lower(btrim(coalesce(nullif(p_course_id, ''), 'cp1')))
      || '_w'
      || pg_catalog.lpad(greatest(1, least(20, coalesce(p_week, 1)))::text, 2, '0')
  end;
$$;

revoke all on function private.default_topic_for_course_week(text, integer) from public, anon, authenticated;

create or replace function private.level_from_xp(p_xp integer)
returns integer
language plpgsql
immutable
set search_path = ''
as $$
declare
  v_xp integer;
  v_lvl integer;
begin
  v_xp := greatest(0, coalesce(p_xp, 0));
  v_lvl := greatest(1, floor((1.0 + sqrt(1.0 + (4.0 * v_xp::numeric) / 25.0)) / 2.0)::integer);
  while 25::bigint * (v_lvl + 1)::bigint * v_lvl::bigint <= v_xp::bigint loop
    v_lvl := v_lvl + 1;
  end loop;
  while v_lvl > 1 and 25::bigint * v_lvl::bigint * (v_lvl - 1)::bigint > v_xp::bigint loop
    v_lvl := v_lvl - 1;
  end loop;
  return v_lvl;
end;
$$;

revoke all on function private.level_from_xp(integer) from public, anon, authenticated;

create or replace function private.canonicalize_activity_id(p_activity_id text)
returns text
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_id text;
  v_stripped text;
begin
  v_id := btrim(coalesce(p_activity_id, ''));
  if v_id = '' then return ''; end if;

  if v_id ~ '^(?:golf|bugbot|prof|escape|explain):.+' then
    v_stripped := regexp_replace(v_id, '^(?:golf|bugbot|prof|escape|explain):', '');
    if v_stripped <> '' and (
      exists (select 1 from public.teacher_answer_keys tak where tak.item_id = v_stripped)
      or exists (select 1 from public.grader_cases gc where gc.item_id = v_stripped)
      or exists (select 1 from public.activities act where act.id = v_stripped)
      or v_stripped ~ '^(?:loop-lab|sensor-vault):'
    ) then
      v_id := v_stripped;
    end if;
  end if;

  -- Preserve all 18 legacy CP1 campaign quiz wrapper aliases
  v_id := case v_id
    when 'w1-signpost' then 'q-copy-int'
    when 'w1-market' then 'q-div-mod'
    when 'w2-crossroads' then 'q-elif-chain'
    when 'w2-odd-even' then 'q-truthy-odd'
    when 'w3-echo' then 'q-loop-acc'
    when 'w3-steps' then 'q-range-step'
    when 'w4-press' then 'q-print-return'
    when 'w4-scope' then 'q-scope'
    when 'w5-slices' then 'q-slicing'
    when 'w5-capitals' then 'q-capitals'
    when 'w5-search' then 'q-find-in'
    when 'w6-twins' then 'q-alias-list'
    when 'w6-grid' then 'q-nested-index'
    when 'w7-ledger' then 'q-dict-update'
    when 'w7-sets' then 'q-sets'
    when 'w7-membership' then 'q-dict-in'
    when 'w8-gate' then 'q-try-flow'
    when 'w9-mystery' then 'q-mystery-index'
    else v_id
  end;

  return left(v_id, 120);
end;
$$;

revoke all on function private.canonicalize_activity_id(text) from public, anon, authenticated;

create or replace function private.infer_item_week(
  p_item_id text,
  p_course_id text default 'cp1',
  p_fallback_week smallint default 1
)
returns smallint
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_id text;
  v_base text;
  v_course text;
  v_act_wk smallint;
  v_key record;
  v_world integer;
  v_m text[];
begin
  v_course := lower(btrim(coalesce(nullif(p_course_id, ''), 'cp1')));
  v_id := lower(btrim(coalesce(p_item_id, '')));
  if v_id = '' then
    return greatest(1, least(20, coalesce(p_fallback_week, 1)))::smallint;
  end if;

  v_base := regexp_replace(v_id, ':why$', '');

  -- 1) Authoritative activities catalog lookup
  select act.week into v_act_wk
  from public.activities act
  where act.id in (v_id, v_base)
  limit 1;

  if found and v_act_wk between 1 and 20 then
    return v_act_wk;
  end if;

  -- 2) Authoritative teacher_answer_keys metadata lookup
  select tak.step_meta, tak.concept
  into v_key
  from public.teacher_answer_keys tak
  where tak.item_id in (v_id, v_base)
  limit 1;

  if found then
    if coalesce(v_key.step_meta ->> 'week', '') ~ '^\d+$'
       and (v_key.step_meta ->> 'week')::integer between 1 and 20 then
      return (v_key.step_meta ->> 'week')::smallint;
    end if;

    if v_course = 'cp1' and coalesce(v_key.step_meta ->> 'world', '') ~ '^\d+$' then
      v_world := (v_key.step_meta ->> 'world')::integer;
      if v_world between 1 and 11 then
        return (case v_world
          when 1 then 1 when 2 then 3 when 3 then 4 when 4 then 9 when 5 then 8
          when 6 then 6 when 7 then 7 when 8 then 12 when 9 then 14 when 10 then 13 when 11 then 14
        end)::smallint;
      end if;
    end if;

    if v_course = 'cp1' and v_key.concept is not null and btrim(v_key.concept) <> '' then
      case lower(btrim(v_key.concept))
        when 'sensors' then return 14::smallint;
        when 'numpy', 'plot' then return 13::smallint;
        when 'file' then return 12::smallint;
        when 'exceptions', 'debug' then return 11::smallint;
        when 'scope' then return 10::smallint;
        when 'func' then return 9::smallint;
        when 'str' then return 8::smallint;
        when 'dict', 'tuple', 'set' then return 7::smallint;
        when 'list' then return 6::smallint;
        when 'while' then return 5::smallint;
        when 'for', 'loops_control' then return 4::smallint;
        when 'cond' then return 3::smallint;
        when 'types_ops' then return 2::smallint;
        when 'vars', 'io', 'notebooks' then return 1::smallint;
        else null;
      end case;
    end if;
  end if;

  -- 3) Explicit two-digit week tag (e.g. cp2-w03-*, dsa-w07-*, q-w08-*)
  v_m := regexp_match(v_base, '(?:^|[-_:])w(0[1-9]|1[0-9]|20)(?=$|[-_:])');
  if v_m is not null then
    return v_m[1]::smallint;
  end if;

  -- 4) Legacy CP1 IDs
  if v_course = 'cp1' then
    if v_base like 'sp-%' or v_base like 'sensor-vault%' or v_base like 'mock_final%' then return 14::smallint; end if;
    if v_base like 'loop-lab%' then return 4::smallint; end if;

    case regexp_replace(v_base, '^boss:', '')
      when 'slime', 'bot-first-steps', 'bot-coin-trail' then return 1::smallint;
      when 'bb-distance', 'bb-average' then return 2::smallint;
      when 'dragon', 'bot-fork', 'bb-leap' then return 3::smallint;
      when 'loop', 'bot-corridor', 'bot-square', 'bb-max', 'prof-sum', 'prof-primes' then return 4::smallint;
      when 'bot-canyon-run', 'bot-guards' then return 5::smallint;
      when 'hydra', 'boss-loops', 'bot-harvest', 'bb-sorted', 'bb-second', 'golf-odd-squares' then return 6::smallint;
      when 'keeper', 'boss-midterm', 'prof-dupes', 'prof-pairs' then return 7::smallint;
      when 'kraken', 'boss-data', 'bb-vowels', 'bb-palindrome', 'bb-last-word', 'golf-mirror', 'golf-longest' then return 8::smallint;
      when 'wizard', 'bot-stairs' then return 9::smallint;
      when 'boss-funcs' then return 10::smallint;
      when 'guardian', 'boss-errors' then return 12::smallint;
      when 'boss-sensor', 'bot-maze' then return 14::smallint;
      else null;
    end case;

    v_m := regexp_match(v_base, '^w(1[01]|[1-9])[-_]');
    if v_m is not null then
      v_world := v_m[1]::integer;
      return (case v_world
        when 1 then 1 when 2 then 3 when 3 then 4 when 4 then 9 when 5 then 8
        when 6 then 6 when 7 then 7 when 8 then 12 when 9 then 14 when 10 then 13 when 11 then 14
        else 1
      end)::smallint;
    end if;
  end if;

  return greatest(1, least(20, coalesce(p_fallback_week, 1)))::smallint;
end;
$$;

revoke all on function private.infer_item_week(text, text, smallint) from public, anon, authenticated;

create or replace function private.infer_item_family(p_item_id text, p_mode text default null)
returns text
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_id text;
  v_fam text;
  v_kind text;
  v_mode text;
begin
  v_id := lower(btrim(coalesce(p_item_id, '')));
  v_mode := lower(btrim(coalesce(p_mode, '')));

  if v_id like 'sp-%' then return 'sensor_project'; end if;
  if v_id like '%:why' then return 'explain'; end if;
  if v_id like 'boss:%' then return 'boss_defeat'; end if;
  if v_id like 'raid:%' then return 'boss_raid'; end if;
  if v_id like 'daily:%' then return 'daily_bite'; end if;
  if v_id like 'race:%' then return 'output_race'; end if;
  if v_id like 'det:%' then return 'detective'; end if;
  if v_id like 'drill:%' then return 'drill'; end if;
  if v_id like 'duel:%' then return 'arena_duel'; end if;
  if v_id like 'mock_final:%' then return 'mock_final'; end if;
  if v_id like 'battle:%' then return 'class_battle'; end if;

  select act.activity_family into v_fam
  from public.activities act
  where act.id = p_item_id
  limit 1;
  if v_fam is not null then return v_fam; end if;

  select tak.kind into v_kind
  from public.teacher_answer_keys tak
  where tak.item_id = p_item_id
  limit 1;

  if v_kind is not null then
    if v_kind = 'bot' then return 'codebots'; end if;
    if v_kind in ('code','quiz','bug','decompose','parsons','explain','bugbot','professor','golf','escape','algo_arena','trace','measure') then
      return v_kind;
    end if;
  end if;

  if v_mode = 'bot' then return 'codebots'; end if;
  if v_mode = 'bug_line' then return 'bug'; end if;
  if v_mode in (
    'code','quiz','bug','codebots','decompose','parsons','explain',
    'arena_duel','bugbot','professor','golf','escape',
    'output_race','detective','daily_bite','drill',
    'boss_defeat','boss_raid','mock_final','sensor_project','class_battle',
    'algo_arena','trace','measure','checkpoint','diagnostic','project'
  ) then
    return v_mode;
  end if;

  if v_id like 'bot-%' then return 'codebots'; end if;
  if v_id like 'bb-%' then return 'bugbot'; end if;
  if v_id like 'prof-%' then return 'professor'; end if;
  if v_id like 'golf-%' then return 'golf'; end if;
  if v_id like 'dec-%' then return 'decompose'; end if;
  if v_id like 'p-%' or v_id in ('w3-staircase', 'w4-assembly') then return 'parsons'; end if;
  if v_id like 'b-%' or v_id like '%-bug%' then return 'bug'; end if;
  if v_id like 'loop-lab%' or v_id like 'sensor-vault%' then return 'escape'; end if;
  if v_id like 'exp-%' then return 'explain'; end if;
  if v_id like 'q-%' or v_id like '%-q%' then return 'quiz'; end if;
  return 'code';
end;
$$;

revoke all on function private.infer_item_family(text, text) from public, anon, authenticated;

create or replace function private.compute_reward_xp(
  p_activity_id text,
  p_family text,
  p_reward_type text,
  p_difficulty smallint,
  p_metadata jsonb default '{}'::jsonb
)
returns integer
language plpgsql
immutable
set search_path = ''
as $$
declare
  v_d integer;
  v_xp integer := 0;
  v_correct_cnt integer;
  v_correct_flag boolean;
  v_meta jsonb;
begin
  v_d := greatest(1, least(4, coalesce(p_difficulty, 1)));
  v_meta := case when p_metadata is not null and jsonb_typeof(p_metadata) = 'object' then p_metadata else '{}'::jsonb end;

  if p_reward_type = 'legacy_backfill' then
    return 0;
  elsif p_reward_type = 'first_no_hint' then
    v_xp := 15;
  elsif p_reward_type in ('first_harder_variant', 'first_transfer') then
    v_xp := 20;
  elsif p_reward_type = 'explain_why' then
    v_xp := 15;
  elsif p_reward_type in ('star_2', 'star_3') then
    v_xp := (array[8, 12, 16, 20])[v_d];
  elsif p_reward_type in ('golf_shortest', 'golf_readable', 'golf_fastest', 'golf_elegant') then
    v_xp := 40;
  elsif p_reward_type = 'escape_clue' then
    v_xp := 15;
  elsif p_reward_type = 'escape_door' then
    v_xp := case when lower(coalesce(p_activity_id, '')) like 'sensor-vault%' then 160 else 120 end;
  elsif p_reward_type = 'boss_defeat' then
    v_xp := 150;
  elsif p_reward_type = 'boss_raid_daily' then
    v_xp := 15;
  elsif p_reward_type = 'checkpoint_complete' then
    v_xp := 50;
  elsif p_reward_type = 'diagnostic_complete' then
    v_xp := 30;
  elsif p_reward_type = 'daily_bite' then
    v_correct_flag := case when coalesce(v_meta ->> 'correct', '') in ('true', 'false') then (v_meta ->> 'correct')::boolean else true end;
    v_xp := case when v_correct_flag then 25 else 5 end;
  elsif p_reward_type = 'race_daily' then
    if coalesce(v_meta ->> 'correct_count', '') ~ '^\d+$' then
      v_correct_cnt := greatest(0, least(10, (v_meta ->> 'correct_count')::integer));
      v_xp := least(25, round(v_correct_cnt * 2.5)::integer);
    else
      v_xp := 25;
    end if;
  elsif p_reward_type = 'detective_daily' then
    if coalesce(v_meta ->> 'correct_count', '') ~ '^\d+$' then
      v_correct_cnt := greatest(0, least(6, (v_meta ->> 'correct_count')::integer));
      v_xp := least(25, round(v_correct_cnt * 4.2)::integer);
    else
      v_xp := 25;
    end if;
  elsif p_reward_type = 'drill_daily' then
    if coalesce(v_meta ->> 'correct_count', '') ~ '^\d+$' then
      v_correct_cnt := greatest(0, least(3, (v_meta ->> 'correct_count')::integer));
      v_xp := least(20, round(v_correct_cnt * 6.7)::integer);
    else
      v_xp := 20;
    end if;
  elsif p_reward_type in ('duel_win_1', 'duel_win_2') then
    v_xp := 25;
  elsif p_reward_type = 'mock_final_run' then
    v_xp := 40;
  elsif p_reward_type = 'class_battle_round' then
    v_correct_flag := case when coalesce(v_meta ->> 'correct', '') in ('true', 'false') then (v_meta ->> 'correct')::boolean else false end;
    v_xp := case when v_correct_flag then 10 else 5 end;
  elsif p_reward_type = 'first_solve' then
    v_xp := case p_family
      when 'code' then (array[40, 70, 100, 140])[v_d]
      when 'sensor_project' then (array[40, 70, 100, 140])[v_d]
      when 'project' then (array[60, 85, 115, 140])[v_d]
      when 'bug' then (array[50, 70, 90, 110])[v_d]
      when 'codebots' then (array[32, 48, 64, 80])[v_d]
      when 'decompose' then (array[30, 50, 75, 100])[v_d]
      when 'parsons' then (array[40, 55, 70, 90])[v_d]
      when 'algo_arena' then (array[40, 60, 80, 100])[v_d]
      when 'trace' then (array[30, 45, 55, 65])[v_d]
      when 'measure' then (array[40, 55, 70, 85])[v_d]
      when 'checkpoint' then 50
      when 'diagnostic' then 30
      when 'quiz' then 30
      when 'explain' then 15
      when 'bugbot' then 40
      when 'professor' then 80
      when 'golf' then 40
      when 'escape' then 15
      when 'boss_defeat' then 150
      when 'boss_raid' then 15
      when 'daily_bite' then 25
      when 'output_race' then 25
      when 'detective' then 25
      when 'drill' then 20
      when 'arena_duel' then 25
      when 'mock_final' then 40
      when 'class_battle' then 10
      else 0
    end;
  else
    v_xp := 0;
  end if;

  return least(300, greatest(0, coalesce(v_xp, 0)));
end;
$$;

revoke all on function private.compute_reward_xp(text, text, text, smallint, jsonb) from public, anon, authenticated;

-- Course-isolated 5-pillar League Score (0..1000) & 7 Explorer Ranks strictly for (p_student_id, p_course_id)
create or replace function private.compute_student_course_metrics(
  p_student_id uuid,
  p_course_id text
)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_cid text;
  v_legacy_xp integer := 0;
  v_claims_xp integer := 0;
  v_auth_xp integer := 0;
  v_auth_level integer := 1;
  v_active_days_total integer := 0;
  v_active_days_60d integer := 0;
  v_active_weeks_2d integer := 0;
  v_server_streak integer := 0;
  v_distinct_claims integer := 0;
  v_p1 integer := 0;
  v_weeks_covered integer := 0;
  v_p2 integer := 0;
  v_practicing_topics integer := 0;
  v_strong_topics integer := 0;
  v_mastered_topics integer := 0;
  v_diversity_buckets integer := 0;
  v_p3_diversity integer := 0;
  v_bosses_defeated integer := 0;
  v_p3_boss integer := 0;
  v_challenging_weeks integer := 0;
  v_challenging_solved integer := 0;
  v_p3_challenging integer := 0;
  v_project_stages integer := 0;
  v_has_mock_final boolean := false;
  v_has_mock_final_70 boolean := false;
  v_has_escape boolean := false;
  v_has_prof_or_bugbot boolean := false;
  v_p3_integration integer := 0;
  v_p3 integer := 0;
  v_p4_days integer := 0;
  v_p4_cadence integer := 0;
  v_p4 integer := 0;
  v_sum_week_capped integer := 0;
  v_sum_fam_capped integer := 0;
  v_eff_vol integer := 0;
  v_p5 integer := 0;
  v_code_or_bug_solved integer := 0;
  v_substantive_solved integer := 0;
  v_bug_solved integer := 0;
  v_bug_weeks integer := 0;
  v_league_score integer := 0;
  v_rank text := 'Rookie';
  v_tier smallint := 1;
  v_next_rank jsonb := null;
  v_breakdown jsonb;
begin
  v_cid := lower(btrim(coalesce(nullif(p_course_id, ''), 'cp1')));

  select coalesce(pp.legacy_xp_offset, 0)
  into v_legacy_xp
  from public.player_progress pp
  where pp.student_id = p_student_id
    and pp.course_id = v_cid;
  v_legacy_xp := greatest(0, coalesce(v_legacy_xp, 0));

  select
    coalesce(sum(rc.awarded_xp), 0)::integer,
    count(distinct (rc.awarded_at at time zone 'UTC')::date)::integer,
    count(distinct (rc.awarded_at at time zone 'UTC')::date)
      filter (where rc.awarded_at >= now() - interval '60 days')::integer
  into v_claims_xp, v_active_days_total, v_active_days_60d
  from public.reward_claims rc
  where rc.student_id = p_student_id
    and rc.course_id = v_cid;

  v_auth_xp := v_legacy_xp + coalesce(v_claims_xp, 0);
  v_auth_level := private.level_from_xp(v_auth_xp);

  select count(*)::integer
  into v_active_weeks_2d
  from (
    select to_char(rc.awarded_at at time zone 'UTC', 'IYYY-"W"IW') as iso_wk
    from public.reward_claims rc
    where rc.student_id = p_student_id
      and rc.course_id = v_cid
    group by 1
    having count(distinct (rc.awarded_at at time zone 'UTC')::date) >= 2
  ) wk_cad;

  with days as (
    select distinct (rc.awarded_at at time zone 'UTC')::date as d
    from public.reward_claims rc
    where rc.student_id = p_student_id
      and rc.course_id = v_cid
  ),
  anchor as (
    select max(d) as last_d from days
  ),
  numbered as (
    select d, row_number() over (order by d desc) - 1 as rn, (select last_d from anchor) as last_d
    from days
  )
  select count(*)::integer
  into v_server_streak
  from numbered
  where last_d >= ((now() at time zone 'UTC')::date - 1)
    and d = (last_d - rn::integer);

  select count(distinct rc.activity_id)::integer
  into v_distinct_claims
  from public.reward_claims rc
  where rc.student_id = p_student_id
    and rc.course_id = v_cid
    and rc.reward_type not in ('first_no_hint', 'first_harder_variant', 'first_transfer', 'star_2', 'star_3', 'boss_raid_daily');

  -- Pillar 1: Curriculum Breadth (max 350)
  with distinct_items as (
    select
      rc.activity_id,
      min(rc.week)::smallint as week,
      (array_agg(rc.activity_family order by rc.awarded_at asc))[1] as activity_family,
      max(rc.difficulty)::smallint as difficulty
    from public.reward_claims rc
    where rc.student_id = p_student_id
      and rc.course_id = v_cid
      and rc.activity_family not in ('boss_defeat', 'boss_raid', 'mock_final')
      and rc.reward_type not in ('first_no_hint', 'first_harder_variant', 'first_transfer', 'star_2', 'star_3', 'boss_raid_daily', 'boss_defeat', 'mock_final_run')
    group by rc.activity_id
  ),
  per_week as (
    select
      di.week,
      count(*)::integer as n_w,
      count(distinct di.activity_family)::integer as fam_w,
      count(*) filter (where di.activity_family in ('code', 'bug', 'decompose', 'sensor_project', 'project', 'algo_arena', 'measure'))::integer as sub_w
    from distinct_items di
    where di.week between 1 and 20
    group by di.week
  )
  select
    count(*) filter (where pw.n_w >= 1)::integer,
    least(350, coalesce(sum(
      case
        when pw.n_w >= 3 and (pw.fam_w >= 2 or pw.sub_w >= 1) then 25
        when pw.n_w >= 1 then 15
        else 0
      end
    ), 0))::integer,
    coalesce(sum(least(6, pw.n_w)), 0)::integer
  into v_weeks_covered, v_p1, v_sum_week_capped
  from per_week pw;

  -- Pillar 2: Topic & Mastery Breadth (max 300)
  with distinct_items as (
    select
      rc.activity_id,
      coalesce(nullif(btrim(min(rc.topic)), ''), private.default_topic_for_course_week(v_cid, min(rc.week)::integer)) as topic_id,
      (array_agg(rc.activity_family order by rc.awarded_at asc))[1] as activity_family,
      max(rc.difficulty)::smallint as difficulty
    from public.reward_claims rc
    where rc.student_id = p_student_id
      and rc.course_id = v_cid
      and rc.activity_family not in ('boss_defeat', 'boss_raid', 'mock_final')
      and rc.reward_type not in ('first_no_hint', 'first_harder_variant', 'first_transfer', 'star_2', 'star_3', 'boss_raid_daily', 'boss_defeat', 'mock_final_run')
    group by rc.activity_id
  ),
  item_acc as (
    select
      di.activity_id,
      di.topic_id,
      di.activity_family,
      di.difficulty,
      case
        when a.student_id is not null then
          case
            when a.first_correct then 1.0::numeric
            else greatest(0.2::numeric, least(1.0::numeric, 1.0::numeric / greatest(1, a.attempt_count)::numeric))
          end
        else 0.85::numeric
      end as acc
    from distinct_items di
    left join public.attempts a
      on a.student_id = p_student_id
     and a.course_id = v_cid
     and a.item_id = di.activity_id
     and a.solved_at is not null
  ),
  per_topic as (
    select
      ia.topic_id,
      count(*)::integer as n_t,
      count(distinct ia.activity_family)::integer as fmt_t,
      count(*) filter (where ia.activity_family in ('code', 'bug', 'decompose', 'sensor_project', 'project', 'algo_arena', 'measure'))::integer as sub_t,
      count(*) filter (where ia.difficulty >= 3)::integer as chal_t,
      coalesce(avg(ia.acc), 0::numeric) as acc_t
    from item_acc ia
    group by ia.topic_id
  ),
  scored_topics as (
    select
      pt.topic_id,
      case
        when pt.n_t >= 5 and pt.fmt_t >= 3 and pt.sub_t >= 2 and pt.chal_t >= 1 and pt.acc_t >= 0.80 then 5
        when pt.n_t >= 4 and pt.fmt_t >= 2 and pt.sub_t >= 1 and pt.acc_t >= 0.70 then 4
        when (pt.n_t >= 3 and pt.fmt_t >= 2) or (pt.n_t >= 2 and pt.sub_t >= 1) then 3
        when pt.n_t >= 2 then 2
        when pt.n_t >= 1 then 1
        else 0
      end as lvl_t
    from per_topic pt
  )
  select
    least(300, round(coalesce(sum(
      case st.lvl_t
        when 5 then 21.5::numeric
        when 4 then 18.0::numeric
        when 3 then 13.0::numeric
        when 2 then 8.0::numeric
        when 1 then 4.0::numeric
        else 0::numeric
      end
    ), 0))::integer),
    count(*) filter (where st.lvl_t >= 2)::integer,
    count(*) filter (where st.lvl_t >= 4)::integer,
    count(*) filter (where st.lvl_t = 5)::integer
  into v_p2, v_practicing_topics, v_strong_topics, v_mastered_topics
  from scored_topics st;

  -- Pillar 3a: Activity-Type Diversity across 8 buckets (max 120)
  select count(distinct bucket)::integer
  into v_diversity_buckets
  from (
    select
      case
        when rc.activity_family = 'code' then 'code'
        when rc.activity_family = 'bug' then 'bug'
        when rc.activity_family in ('quiz', 'daily_bite', 'output_race', 'detective', 'drill', 'explain', 'class_battle', 'trace', 'diagnostic') then 'quiz'
        when rc.activity_family = 'decompose' then 'decompose'
        when rc.activity_family in ('codebots', 'algo_arena') then 'codebots'
        when rc.activity_family in ('parsons', 'measure') then 'parsons'
        when rc.activity_family in ('bugbot', 'professor', 'golf', 'arena_duel') then 'arena'
        when rc.activity_family in ('sensor_project', 'project', 'escape', 'mock_final', 'checkpoint') then 'integration'
        else null
      end as bucket
    from public.reward_claims rc
    where rc.student_id = p_student_id
      and rc.course_id = v_cid
      and rc.activity_family not in ('boss_defeat', 'boss_raid')
      and rc.reward_type not in ('first_no_hint', 'first_harder_variant', 'first_transfer', 'star_2', 'star_3', 'boss_raid_daily')
  ) b
  where bucket is not null;

  v_p3_diversity := least(120, coalesce(v_diversity_buckets, 0) * 15);

  -- Pillar 3b: Boss Defeats (max 30)
  select count(distinct rc.activity_id)::integer
  into v_bosses_defeated
  from public.reward_claims rc
  where rc.student_id = p_student_id
    and rc.course_id = v_cid
    and rc.activity_family = 'boss_defeat'
    and rc.reward_type in ('boss_defeat', 'first_solve', 'legacy_backfill');

  v_p3_boss := case
    when v_bosses_defeated >= 3 then 30
    when v_bosses_defeated = 2 then 25
    when v_bosses_defeated = 1 then 15
    else 0
  end;

  with distinct_items as (
    select
      rc.activity_id,
      min(rc.week)::smallint as week,
      (array_agg(rc.activity_family order by rc.awarded_at asc))[1] as activity_family,
      max(rc.difficulty)::smallint as difficulty
    from public.reward_claims rc
    where rc.student_id = p_student_id
      and rc.course_id = v_cid
      and rc.activity_family not in ('boss_defeat', 'boss_raid', 'mock_final')
      and rc.reward_type not in ('first_no_hint', 'first_harder_variant', 'first_transfer', 'star_2', 'star_3', 'boss_raid_daily', 'boss_defeat', 'mock_final_run')
    group by rc.activity_id
  ),
  per_fam as (
    select di.activity_family, count(*)::integer as n_f
    from distinct_items di
    group by di.activity_family
  )
  select
    (select count(distinct di.week)::integer from distinct_items di where di.difficulty >= 3),
    (select count(*)::integer from distinct_items di where di.difficulty >= 3),
    (select count(*)::integer from distinct_items di where di.activity_family in ('sensor_project', 'project') or di.activity_id like 'sp-%'),
    (select count(*)::integer from distinct_items di where di.activity_family in ('code', 'bug', 'sensor_project', 'project', 'algo_arena')),
    (select count(*)::integer from distinct_items di where di.activity_family in ('code', 'bug', 'decompose', 'sensor_project', 'project', 'algo_arena', 'measure')),
    (select count(*)::integer from distinct_items di where di.activity_family = 'bug'),
    (select count(distinct di.week)::integer from distinct_items di where di.activity_family = 'bug'),
    coalesce((
      select sum(least(coalesce(af.volume_cap, 15), pf.n_f))::integer
      from per_fam pf
      left join public.activity_families af on af.course_id = v_cid and af.id = pf.activity_family
    ), 0)
  into
    v_challenging_weeks,
    v_challenging_solved,
    v_project_stages,
    v_code_or_bug_solved,
    v_substantive_solved,
    v_bug_solved,
    v_bug_weeks,
    v_sum_fam_capped;

  v_p3_challenging := least(25, coalesce(v_challenging_weeks, 0) * 5);

  select
    exists (
      select 1 from public.reward_claims rc
      where rc.student_id = p_student_id and rc.course_id = v_cid
        and rc.activity_family = 'mock_final'
        and rc.reward_type in ('mock_final_run', 'first_solve', 'legacy_backfill')
    ),
    exists (
      select 1 from public.reward_claims rc
      where rc.student_id = p_student_id and rc.course_id = v_cid
        and rc.activity_family = 'mock_final'
        and (
          (coalesce(rc.metadata ->> 'pct', '') ~ '^\d+(\.\d+)?$' and (rc.metadata ->> 'pct')::numeric >= 70)
          or (coalesce(rc.metadata ->> 'score_pct', '') ~ '^\d+(\.\d+)?$' and (rc.metadata ->> 'score_pct')::numeric >= 70)
        )
    ),
    exists (
      select 1 from public.reward_claims rc
      where rc.student_id = p_student_id and rc.course_id = v_cid
        and rc.activity_family = 'escape'
        and rc.reward_type in ('escape_door', 'escape_clue', 'first_solve', 'legacy_backfill')
    ),
    exists (
      select 1 from public.reward_claims rc
      where rc.student_id = p_student_id and rc.course_id = v_cid
        and rc.activity_family in ('professor', 'bugbot')
        and rc.reward_type in ('first_solve', 'legacy_backfill')
    )
  into v_has_mock_final, v_has_mock_final_70, v_has_escape, v_has_prof_or_bugbot;

  v_p3_integration := least(
    25,
    (case when v_project_stages >= 9 then 15 when v_project_stages >= 6 then 10 when v_project_stages >= 3 then 5 else 0 end)
    + (case when v_has_mock_final then 5 else 0 end)
    + (case when v_has_escape then 5 else 0 end)
    + (case when v_has_prof_or_bugbot then 5 else 0 end)
  );
  v_p3 := least(200, v_p3_diversity + v_p3_boss + v_p3_challenging + v_p3_integration);

  -- Pillar 4: Consistency (max 100)
  v_p4_days := least(70, coalesce(v_active_days_60d, 0) * 5);
  v_p4_cadence := least(30, coalesce(v_active_weeks_2d, 0) * 6);
  v_p4 := least(100, v_p4_days + v_p4_cadence);

  -- Pillar 5: Limited Diminishing Activity Volume (max 50)
  v_eff_vol := least(coalesce(v_sum_week_capped, 0), coalesce(v_sum_fam_capped, 0));
  v_p5 := least(
    50,
    round(
      (least(25, v_eff_vol)::numeric * 1.2)
      + (least(25, greatest(0, v_eff_vol - 25))::numeric * 0.6)
      + (least(25, greatest(0, v_eff_vol - 50))::numeric * 0.2)
    )::integer
  );

  v_league_score := least(1000, greatest(0, v_p1 + v_p2 + v_p3 + v_p4 + v_p5));

  -- 7 Explorer Progression Ranks
  if v_league_score >= 880 and v_weeks_covered >= 14 and v_strong_topics >= 12 and v_mastered_topics >= 7
     and v_diversity_buckets >= 7 and v_active_days_total >= 12 and (v_project_stages >= 6 or v_has_mock_final_70) then
    v_tier := 7; v_rank := 'Master Explorer'; v_next_rank := null;
  elsif v_league_score >= 740 and v_weeks_covered >= 12 and v_strong_topics >= 9 and v_mastered_topics >= 4
     and v_diversity_buckets >= 6 and v_active_days_total >= 10 and (v_bosses_defeated >= 1 or v_has_escape or v_has_mock_final) then
    v_tier := 6; v_rank := 'Code Adventurer';
    v_next_rank := jsonb_build_object(
      'rank', 'Master Explorer', 'tier', 7, 'min_score', 880, 'min_weeks', 14,
      'min_strong_topics', 12, 'min_mastered_topics', 7, 'min_families', 7, 'min_active_days', 12,
      'extra_gate', 'Complete 6+ project stages or score 70%+ on a Mock Final',
      'extra_gate_met', (v_project_stages >= 6 or v_has_mock_final_70)
    );
  elsif v_league_score >= 580 and v_weeks_covered >= 9 and v_strong_topics >= 6 and v_mastered_topics >= 2
     and v_diversity_buckets >= 5 and v_active_days_total >= 8 and v_challenging_solved >= 3 then
    v_tier := 5; v_rank := 'Pathfinder';
    v_next_rank := jsonb_build_object(
      'rank', 'Code Adventurer', 'tier', 6, 'min_score', 740, 'min_weeks', 12,
      'min_strong_topics', 9, 'min_mastered_topics', 4, 'min_families', 6, 'min_active_days', 10,
      'extra_gate', 'Defeat 1+ Boss, complete an Escape Room, or finish a Mock Final',
      'extra_gate_met', (v_bosses_defeated >= 1 or v_has_escape or v_has_mock_final)
    );
  elsif v_league_score >= 420 and v_weeks_covered >= 6 and v_strong_topics >= 4
     and v_diversity_buckets >= 4 and v_active_days_total >= 6 and v_bug_solved >= 3 and v_bug_weeks >= 2 then
    v_tier := 4; v_rank := 'Investigator';
    v_next_rank := jsonb_build_object(
      'rank', 'Pathfinder', 'tier', 5, 'min_score', 580, 'min_weeks', 9,
      'min_strong_topics', 6, 'min_mastered_topics', 2, 'min_families', 5, 'min_active_days', 8,
      'extra_gate', 'Solve 3+ Challenging (difficulty 3+) activities',
      'extra_gate_met', (v_challenging_solved >= 3)
    );
  elsif v_league_score >= 260 and v_weeks_covered >= 4 and v_strong_topics >= 2
     and v_diversity_buckets >= 3 and v_active_days_total >= 4 and v_substantive_solved >= 2 then
    v_tier := 3; v_rank := 'Explorer';
    v_next_rank := jsonb_build_object(
      'rank', 'Investigator', 'tier', 4, 'min_score', 420, 'min_weeks', 6,
      'min_strong_topics', 4, 'min_mastered_topics', 0, 'min_families', 4, 'min_active_days', 6,
      'extra_gate', 'Solve 3+ Bug Hunt challenges across 2+ weeks',
      'extra_gate_met', (v_bug_solved >= 3 and v_bug_weeks >= 2)
    );
  elsif v_league_score >= 120 and v_weeks_covered >= 2 and v_practicing_topics >= 2
     and v_diversity_buckets >= 2 and v_active_days_total >= 2 and v_code_or_bug_solved >= 1 then
    v_tier := 2; v_rank := 'Wanderer';
    v_next_rank := jsonb_build_object(
      'rank', 'Explorer', 'tier', 3, 'min_score', 260, 'min_weeks', 4,
      'min_strong_topics', 2, 'min_mastered_topics', 0, 'min_families', 3, 'min_active_days', 4,
      'extra_gate', 'Solve 2+ substantive (Code, Bug, or Decompose) activities',
      'extra_gate_met', (v_substantive_solved >= 2)
    );
  else
    v_tier := 1; v_rank := 'Rookie';
    v_next_rank := jsonb_build_object(
      'rank', 'Wanderer', 'tier', 2, 'min_score', 120, 'min_weeks', 2,
      'min_practicing_topics', 2, 'min_strong_topics', 0, 'min_mastered_topics', 0, 'min_families', 2, 'min_active_days', 2,
      'extra_gate', 'Solve 1+ Code or Bug Hunt activity',
      'extra_gate_met', (v_code_or_bug_solved >= 1)
    );
  end if;

  v_breakdown := jsonb_build_object(
    'formula_version', 'v1',
    'course_id', v_cid,
    'curriculum_breadth', v_p1,
    'curriculum_breadth_max', 350,
    'topic_mastery', v_p2,
    'topic_mastery_max', 300,
    'activity_diversity', v_p3,
    'activity_diversity_max', 200,
    'diversity_families_pts', v_p3_diversity,
    'boss_pts', v_p3_boss,
    'challenging_pts', v_p3_challenging,
    'integration_pts', v_p3_integration,
    'consistency', v_p4,
    'consistency_max', 100,
    'active_days_pts', v_p4_days,
    'weekly_cadence_pts', v_p4_cadence,
    'volume', v_p5,
    'volume_max', 50,
    'effective_volume', v_eff_vol,
    'weeks_covered', coalesce(v_weeks_covered, 0),
    'practicing_topics', coalesce(v_practicing_topics, 0),
    'strong_topics', coalesce(v_strong_topics, 0),
    'mastered_topics', coalesce(v_mastered_topics, 0),
    'bosses_defeated', coalesce(v_bosses_defeated, 0),
    'activity_families', coalesce(v_diversity_buckets, 0),
    'active_days', coalesce(v_active_days_total, 0),
    'active_days_60d', coalesce(v_active_days_60d, 0),
    'active_weeks_2d', coalesce(v_active_weeks_2d, 0),
    'server_streak', coalesce(v_server_streak, 0),
    'distinct_claims', coalesce(v_distinct_claims, 0),
    'next_rank', v_next_rank
  );

  return jsonb_build_object(
    'formula_version', 'v1',
    'course_id', v_cid,
    'legacy_xp_offset', v_legacy_xp,
    'claims_xp', coalesce(v_claims_xp, 0),
    'authoritative_xp', v_auth_xp,
    'authoritative_level', v_auth_level,
    'league_score', v_league_score,
    'explorer_rank', v_rank,
    'explorer_tier', v_tier,
    'weeks_covered', coalesce(v_weeks_covered, 0),
    'practicing_topics', coalesce(v_practicing_topics, 0),
    'strong_topics', coalesce(v_strong_topics, 0),
    'mastered_topics', coalesce(v_mastered_topics, 0),
    'bosses_defeated', coalesce(v_bosses_defeated, 0),
    'activity_families', coalesce(v_diversity_buckets, 0),
    'active_days', coalesce(v_active_days_total, 0),
    'server_streak', coalesce(v_server_streak, 0),
    'distinct_claims', coalesce(v_distinct_claims, 0),
    'breakdown', v_breakdown
  );
end;
$$;

revoke all on function private.compute_student_course_metrics(uuid, text) from public, anon, authenticated;

-- Materialize per-course mastery, league_evidence, and player_progress cache for (p_student_id, p_course_id)
create or replace function private.refresh_student_course_metrics(
  p_student_id uuid,
  p_course_id text,
  p_class_id uuid default null
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_cid text;
  v_class_id uuid;
  v_metrics jsonb;
  v_auth_xp integer;
  v_auth_level integer;
  v_league_score integer;
  v_rank text;
  v_tier smallint;
  v_weeks_cov integer;
  v_strong integer;
  v_mastered integer;
  v_bosses integer;
  v_breakdown jsonb;
  v_patch jsonb;
begin
  if p_student_id is null then return '{}'::jsonb; end if;
  v_cid := lower(btrim(coalesce(nullif(p_course_id, ''), 'cp1')));

  perform pg_catalog.pg_advisory_xact_lock(
    pg_catalog.hashtextextended('pq_stu_course:' || p_student_id::text || ':' || v_cid, 0)
  );

  v_class_id := p_class_id;
  if v_class_id is null then
    select c.id into v_class_id
    from public.class_memberships cm
    join public.classes c on c.id = cm.class_id
    where cm.student_id = p_student_id
      and cm.active = true
      and c.active = true
      and c.course_id = v_cid
    order by cm.joined_at desc
    limit 1;
  end if;

  v_metrics := private.compute_student_course_metrics(p_student_id, v_cid);

  v_auth_xp := coalesce((v_metrics ->> 'authoritative_xp')::integer, 0);
  v_auth_level := coalesce((v_metrics ->> 'authoritative_level')::integer, 1);
  v_league_score := coalesce((v_metrics ->> 'league_score')::integer, 0);
  v_rank := coalesce(v_metrics ->> 'explorer_rank', 'Rookie');
  v_tier := coalesce((v_metrics ->> 'explorer_tier')::smallint, 1);
  v_weeks_cov := coalesce((v_metrics ->> 'weeks_covered')::integer, 0);
  v_strong := coalesce((v_metrics ->> 'strong_topics')::integer, 0);
  v_mastered := coalesce((v_metrics ->> 'mastered_topics')::integer, 0);
  v_bosses := coalesce((v_metrics ->> 'bosses_defeated')::integer, 0);
  v_breakdown := coalesce(v_metrics -> 'breakdown', '{}'::jsonb);

  -- Refresh per-topic mastery rows for this student & course
  with distinct_items as (
    select
      rc.activity_id,
      coalesce(nullif(btrim(min(rc.topic)), ''), private.default_topic_for_course_week(v_cid, min(rc.week)::integer)) as topic_id,
      (array_agg(rc.activity_family order by rc.awarded_at asc))[1] as activity_family,
      max(rc.difficulty)::smallint as difficulty
    from public.reward_claims rc
    where rc.student_id = p_student_id
      and rc.course_id = v_cid
      and rc.activity_family not in ('boss_defeat', 'boss_raid', 'mock_final')
      and rc.reward_type not in ('first_no_hint', 'first_harder_variant', 'first_transfer', 'star_2', 'star_3', 'boss_raid_daily', 'boss_defeat', 'mock_final_run')
    group by rc.activity_id
  ),
  item_acc as (
    select
      di.topic_id,
      di.activity_family,
      di.difficulty,
      case
        when a.student_id is not null then
          case when a.first_correct then 1.0::numeric else greatest(0.2::numeric, least(1.0::numeric, 1.0::numeric / greatest(1, a.attempt_count)::numeric)) end
        else 0.85::numeric
      end as acc
    from distinct_items di
    left join public.attempts a
      on a.student_id = p_student_id and a.course_id = v_cid and a.item_id = di.activity_id and a.solved_at is not null
  ),
  per_topic as (
    select
      ia.topic_id,
      count(*)::integer as n_t,
      count(distinct ia.activity_family)::integer as fmt_t,
      count(*) filter (where ia.activity_family in ('code', 'bug', 'decompose', 'sensor_project', 'project', 'algo_arena', 'measure'))::integer as sub_t,
      count(*) filter (where ia.difficulty >= 3)::integer as chal_t,
      round(coalesce(avg(ia.acc), 0::numeric) * 100, 2)::numeric(5,2) as acc_pct
    from item_acc ia
    group by ia.topic_id
  )
  insert into public.mastery (student_id, course_id, topic, tier, distinct_solved, accuracy)
  select
    p_student_id,
    v_cid,
    pt.topic_id,
    case
      when pt.n_t >= 5 and pt.fmt_t >= 3 and pt.sub_t >= 2 and pt.chal_t >= 1 and pt.acc_pct >= 80 then 'mastered'
      when pt.n_t >= 4 and pt.fmt_t >= 2 and pt.sub_t >= 1 and pt.acc_pct >= 70 then 'strong'
      when (pt.n_t >= 3 and pt.fmt_t >= 2) or (pt.n_t >= 2 and pt.sub_t >= 1) then 'developing'
      when pt.n_t >= 2 then 'practicing'
      when pt.n_t >= 1 then 'attempted'
      else 'not_started'
    end,
    pt.n_t,
    pt.acc_pct
  from per_topic pt
  on conflict (student_id, course_id, topic) do update set
    tier = excluded.tier,
    distinct_solved = excluded.distinct_solved,
    accuracy = excluded.accuracy,
    updated_at = now();

  -- Upsert league_evidence for (student_id, course_id)
  insert into public.league_evidence (
    student_id, course_id, class_id, authoritative_xp, authoritative_level,
    league_score, explorer_rank, explorer_tier,
    weeks_covered, strong_topics, mastered_topics, bosses_defeated, league_breakdown
  )
  values (
    p_student_id, v_cid, v_class_id, v_auth_xp, v_auth_level,
    v_league_score, v_rank, v_tier,
    v_weeks_cov, v_strong, v_mastered, v_bosses, v_breakdown
  )
  on conflict (student_id, course_id) do update set
    class_id = coalesce(excluded.class_id, public.league_evidence.class_id),
    authoritative_xp = excluded.authoritative_xp,
    authoritative_level = excluded.authoritative_level,
    league_score = excluded.league_score,
    explorer_rank = excluded.explorer_rank,
    explorer_tier = excluded.explorer_tier,
    weeks_covered = excluded.weeks_covered,
    strong_topics = excluded.strong_topics,
    mastered_topics = excluded.mastered_topics,
    bosses_defeated = excluded.bosses_defeated,
    league_breakdown = excluded.league_breakdown,
    updated_at = now();

  -- Patch authoritative metrics into player_progress.state
  v_patch := jsonb_build_object(
    'xp', v_auth_xp,
    'level', v_auth_level,
    'leagueScore', v_league_score,
    'explorerRank', v_rank,
    'explorerTier', v_tier,
    'leagueBreakdown', v_breakdown
  );

  insert into public.player_progress (student_id, course_id, class_id, state)
  values (p_student_id, v_cid, v_class_id, v_patch)
  on conflict (student_id, course_id) do update set
    class_id = coalesce(excluded.class_id, public.player_progress.class_id),
    state = case
      when pg_catalog.pg_column_size(coalesce(public.player_progress.state, '{}'::jsonb) || v_patch) <= 524288
      then coalesce(public.player_progress.state, '{}'::jsonb) || v_patch
      else public.player_progress.state
    end,
    updated_at = now();

  return v_metrics;
end;
$$;

revoke all on function private.refresh_student_course_metrics(uuid, text, uuid) from public, anon, authenticated;

-- ---------------------------------------------------------------------------
-- 8) Protected Server-Side Grading & Harness RPCs
-- Course-aware; record per-student per-course attempts for BOTH Google & PIN!
-- ---------------------------------------------------------------------------

-- 8a) get_activity_test_harness
create or replace function public.get_activity_test_harness(
  p_item_id text,
  p_guest_token text default null
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_caller record;
  v_access record;
  v_gc public.grader_cases%rowtype;
  v_spec jsonb;
  v_tests jsonb := '[]'::jsonb;
  v_t jsonb;
  v_i integer := 0;
  v_hidden boolean;
begin
  if not private.has_class_access(p_guest_token) then
    return jsonb_build_object('ok', false, 'error', 'Class access required', 'code', 'CLASS_REQUIRED');
  end if;

  if p_item_id is null or length(btrim(p_item_id)) = 0 or length(p_item_id) > 120 then
    return jsonb_build_object('ok', false, 'error', 'Invalid item id');
  end if;

  select * into v_gc
  from public.grader_cases
  where item_id = p_item_id;

  if not found then
    return jsonb_build_object('ok', false, 'error', 'Grader is not configured for this item', 'item_id', p_item_id);
  end if;

  select * into v_caller from private.resolve_caller_student(p_guest_token);
  if not v_caller.is_teacher and v_caller.student_id is not null then
    select * into v_access from private.student_has_course_access(v_caller.student_id, v_gc.course_id);
    if not coalesce(v_access.allowed, false) then
      return jsonb_build_object('ok', false, 'error', 'You do not have access to this course.', 'code', 'COURSE_ACCESS_DENIED');
    end if;
  end if;

  v_spec := coalesce(nullif(v_gc.specs, '{}'::jsonb), v_gc.payload);
  if jsonb_typeof(v_spec -> 'tests') = 'array' then
    for v_t in select value from jsonb_array_elements(v_spec -> 'tests') loop
      v_hidden := coalesce((v_t ->> 'hidden')::boolean, false);
      v_tests := v_tests || jsonb_build_array(
        jsonb_strip_nulls(
          jsonb_build_object(
            'idx', coalesce((v_t ->> 'idx')::integer, v_i),
            'name', case when v_hidden then 'Mystery test' else coalesce(v_t ->> 'name', 'Test ' || (v_i + 1)) end,
            'stdin', v_t -> 'stdin',
            'expr', v_t -> 'expr',
            'files', v_t -> 'files',
            'hidden', v_hidden
          )
        )
      );
      v_i := v_i + 1;
    end loop;
  end if;

  return jsonb_build_object(
    'ok', true,
    'item_id', v_gc.item_id,
    'course_id', v_gc.course_id,
    'kind', v_gc.kind,
    'mode', coalesce(v_spec ->> 'mode', 'function'),
    'files', v_spec -> 'files',
    'tests', v_tests
  );
end;
$$;

revoke all on function public.get_activity_test_harness(text, text) from public, anon, authenticated;
grant execute on function public.get_activity_test_harness(text, text) to anon, authenticated;

-- 8b) grade_code_submission
create or replace function public.grade_code_submission(
  p_item_id text,
  p_results jsonb,
  p_ops integer default 0,
  p_demo boolean default false,
  p_guest_token text default null
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_caller record;
  v_access record;
  v_att record;
  v_rl_bucket text;
  v_gc public.grader_cases%rowtype;
  v_spec jsonb;
  v_tests jsonb;
  v_total integer;
  v_passed integer := 0;
  v_i integer;
  v_exp jsonb;
  v_res jsonb;
  v_hidden boolean;
  v_kind text;
  v_ok boolean;
  v_err text;
  v_got_out text;
  v_got_val text;
  v_exp_str text;
  v_exp_type text;
  v_got_type text;
  v_na numeric;
  v_nb numeric;
  v_msg text;
  v_out_results jsonb := '[]'::jsonb;
  v_all_passed boolean;
  v_ref_ops integer;
  v_prof_ops integer;
  v_ref_ops_met boolean := false;
  v_ops_ratio numeric := null;
  v_first_solve boolean := false;
  v_attempt_count integer := 0;
  v_ops_clean integer;
begin
  if not private.has_class_access(p_guest_token) then
    return jsonb_build_object('ok', false, 'error', 'Class access required', 'code', 'CLASS_REQUIRED');
  end if;

  select * into v_caller from private.resolve_caller_student(p_guest_token);

  v_rl_bucket := case
    when v_caller.student_id is not null then 'grade:stu:' || v_caller.student_id::text
    when v_caller.auth_user_id is not null then 'grade:uid:' || v_caller.auth_user_id::text
    when p_guest_token is not null and length(btrim(p_guest_token)) > 0
      then 'grade:gt:' || pg_catalog.encode(extensions.digest(btrim(p_guest_token), 'sha256'), 'hex')
    else 'grade:' || private.derive_request_ip_bucket()
  end;
  if not private.check_rpc_rate_limit(v_rl_bucket, 60, 60, 60) then
    perform private.log_competitive_event(v_caller.student_id, v_caller.auth_user_id, null, 'rate_limited', p_item_id, null, null, null, jsonb_build_object('rpc', 'grade_code_submission'));
    return jsonb_build_object(
      'ok', false,
      'error', 'Too many submissions in a short time. Please wait a moment and try again.',
      'code', 'RATE_LIMITED',
      'retry_after_sec', private.rpc_rate_limit_retry_after(v_rl_bucket)
    );
  end if;

  if p_item_id is null or length(btrim(p_item_id)) = 0 or length(p_item_id) > 120 then
    return jsonb_build_object('ok', false, 'error', 'Invalid item id');
  end if;
  if p_results is null or jsonb_typeof(p_results) <> 'array' then
    return jsonb_build_object('ok', false, 'error', 'Results payload must be a JSON array');
  end if;
  if jsonb_array_length(p_results) > 50 or pg_catalog.octet_length(p_results::text) > 200000 then
    return jsonb_build_object('ok', false, 'error', 'Results payload exceeds size limits');
  end if;

  v_ops_clean := greatest(0, coalesce(p_ops, 0));

  select * into v_gc
  from public.grader_cases
  where item_id = p_item_id;

  if not found then
    return jsonb_build_object('ok', false, 'error', 'Grader is not ready for this item');
  end if;

  if not v_caller.is_teacher and v_caller.student_id is not null then
    select * into v_access from private.student_has_course_access(v_caller.student_id, v_gc.course_id);
    if not coalesce(v_access.allowed, false) then
      return jsonb_build_object('ok', false, 'error', 'You do not have access to this course.', 'code', 'COURSE_ACCESS_DENIED');
    end if;
  end if;

  v_spec := coalesce(nullif(v_gc.specs, '{}'::jsonb), v_gc.payload);
  v_tests := v_spec -> 'tests';
  if v_tests is null or jsonb_typeof(v_tests) <> 'array' then
    return jsonb_build_object('ok', false, 'error', 'Grader specification has no tests');
  end if;

  v_total := jsonb_array_length(v_tests);

  for v_i in 0..(v_total - 1) loop
    v_exp := v_tests -> v_i;
    v_hidden := coalesce((v_exp ->> 'hidden')::boolean, false);
    v_kind := coalesce(v_exp ->> 'kind', 'output');

    select elem into v_res
    from jsonb_array_elements(p_results) as elem
    where (elem ->> 'idx') ~ '^\d+$' and (elem ->> 'idx')::integer = v_i
    limit 1;

    if v_res is null then v_res := p_results -> v_i; end if;
    if v_res is not null and jsonb_typeof(v_res) <> 'object' then v_res := null; end if;

    v_ok := false;
    v_msg := '';
    v_err := null;
    if v_res is not null then
      if jsonb_typeof(v_res -> 'error') = 'object' then
        v_err := coalesce(v_res -> 'error' ->> 'type', 'RuntimeError');
      elsif (v_res ->> 'err') is not null and length(v_res ->> 'err') > 0 then
        v_err := v_res ->> 'err';
      end if;
    end if;

    if v_res is null then
      v_ok := false;
      v_msg := case when v_hidden then 'Mystery test did not run.' else 'Test result missing.' end;
    elsif v_err is not null then
      v_ok := false;
      v_msg := case when v_hidden then 'Your code stopped with an error on a mystery test.' else 'Error: ' || left(v_err, 120) end;
    elsif v_kind = 'output' then
      v_got_out := coalesce(v_res ->> 'out', '');
      v_exp_str := coalesce(v_exp ->> 'exp', '');
      v_ok := private.same_text(v_exp_str, v_got_out);
      if v_ok then v_msg := 'Passed';
      elsif v_hidden then v_msg := 'Mystery test failed. Check edge cases.';
      else v_msg := 'Output did not match expected output.';
      end if;
    elsif v_kind = 'value' then
      v_exp_str := coalesce(v_exp ->> 'exp', '');
      v_exp_type := coalesce(v_exp ->> 'exp_type', '');
      v_got_val := coalesce(v_res ->> 'val', '');
      v_got_type := coalesce(v_res ->> 'val_type', '');

      if (v_res ? 'val_json') and (v_exp ? 'exp_json')
         and not (jsonb_typeof(v_res -> 'val_json') = 'null' and v_got_type <> '' and v_got_type <> 'NoneType')
         and not (jsonb_typeof(v_exp -> 'exp_json') = 'null' and v_exp_type <> '' and v_exp_type <> 'NoneType')
         and not (
           pg_catalog.strpos((v_res -> 'val_json')::text, '"__dict_non_str__"') > 0
           and pg_catalog.strpos((v_exp -> 'exp_json')::text, '"__dict_non_str__"') = 0
         ) then
        if (v_exp_type = 'bool' and v_got_type <> '' and v_got_type <> 'bool')
           or (v_exp_type <> 'bool' and v_got_type = 'bool')
           or (v_exp_type = 'tuple' and v_got_type = 'list')
           or (v_exp_type = 'list' and v_got_type = 'tuple') then
          v_ok := false;
        else
          v_ok := private.same_json_value(v_exp -> 'exp_json', v_res -> 'val_json', 0);
        end if;
      else
        if btrim(v_got_val) = btrim(v_exp_str) then
          v_ok := true;
        elsif v_exp_type in ('dict_non_str', 'dict') and v_got_type in ('dict_non_str', 'dict', '') then
          v_ok := (private.canonical_py_dict(v_exp_str) is not null and private.canonical_py_dict(v_exp_str) = private.canonical_py_dict(v_got_val));
        elsif v_exp_type in ('int', 'float') then
          begin
            v_na := btrim(v_exp_str)::numeric;
            v_nb := btrim(v_got_val)::numeric;
            v_ok := abs(v_na - v_nb) <= greatest(1e-5::numeric, 1e-5::numeric * greatest(abs(v_na), abs(v_nb)));
          exception when others then
            v_ok := false;
          end;
        elsif (v_exp ? 'exp_json') and jsonb_typeof(v_exp -> 'exp_json') <> 'null' then
          begin
            v_ok := private.same_json_value(v_exp -> 'exp_json', v_got_val::jsonb, 0);
          exception when others then
            v_ok := false;
          end;
        end if;
      end if;

      if v_ok then v_msg := 'Passed';
      elsif v_hidden then v_msg := 'Mystery test failed. Check edge cases.';
      elsif coalesce((v_res ->> 'printed')::boolean, false) then v_msg := 'Printed a value instead of returning it.';
      else v_msg := 'Returned value did not match expected value.';
      end if;
    else
      v_ok := false;
      v_msg := 'Unsupported test specification.';
    end if;

    if v_ok then v_passed := v_passed + 1; end if;

    v_out_results := v_out_results || jsonb_build_array(
      jsonb_strip_nulls(
        jsonb_build_object(
          'idx', v_i,
          'name', case when v_hidden then 'Mystery test' else coalesce(v_exp ->> 'name', 'Test ' || (v_i + 1)) end,
          'ok', v_ok,
          'hidden', v_hidden,
          'kind', v_kind,
          'message', v_msg,
          'mis', case when not v_ok then v_exp ->> 'mis' else null end,
          'printed', case when not v_ok and coalesce((v_res ->> 'printed')::boolean, false) then true else null end,
          'expected', case when (not v_hidden) and (not v_ok) then v_exp ->> 'exp' else null end
        )
      )
    );
  end loop;

  v_all_passed := (v_total > 0 and v_passed = v_total);
  v_ref_ops := coalesce((v_spec ->> 'ref_ops')::integer, 0);
  v_prof_ops := coalesce((v_spec ->> 'professor_ops')::integer, 0);

  if v_gc.kind = 'professor' then
    v_ref_ops_met := (v_all_passed and v_ops_clean > 0 and v_prof_ops > 0 and v_ops_clean < v_prof_ops);
    if v_all_passed and v_prof_ops > 0 then v_ops_ratio := round((v_ops_clean::numeric / v_prof_ops::numeric), 3); end if;
  else
    v_ref_ops_met := (v_all_passed and v_ops_clean > 0 and v_ref_ops > 0 and v_ops_clean <= v_ref_ops);
    if v_all_passed and v_ref_ops > 0 then v_ops_ratio := round((v_ops_clean::numeric / v_ref_ops::numeric), 3); end if;
  end if;

  -- Record attempt for BOTH Google and PIN students; never for teachers or anonymous preview guests
  if not v_caller.is_teacher and v_caller.student_id is not null then
    select * into v_att from private.record_student_attempt(
      v_caller.student_id,
      v_gc.course_id,
      v_access.class_id,
      p_item_id,
      v_gc.kind,
      left(format('passed:%s/%s;ops:%s', v_passed, v_total, v_ops_clean), 200),
      v_all_passed
    );
    v_attempt_count := v_att.attempt_count;
    v_first_solve := v_att.first_solve;
  elsif not v_caller.is_teacher then
    v_attempt_count := 1;
    v_first_solve := v_all_passed;
  end if;

  return jsonb_strip_nulls(
    jsonb_build_object(
      'ok', true,
      'item_id', v_gc.item_id,
      'course_id', v_gc.course_id,
      'kind', v_gc.kind,
      'passed', v_passed,
      'total', v_total,
      'all_passed', v_all_passed,
      'ref_ops_met', v_ref_ops_met,
      'ops_ratio', v_ops_ratio,
      'professor_ops', case when v_gc.kind = 'professor' and v_all_passed then v_prof_ops else null end,
      'short_par', case when v_gc.kind = 'golf' then (v_spec ->> 'short_par')::integer else null end,
      'attempt_count', v_attempt_count,
      'first_solve', v_first_solve,
      'demo', v_caller.is_teacher,
      'results', v_out_results
    )
  );
end;
$$;

revoke all on function public.grade_code_submission(text, jsonb, integer, boolean, text) from public, anon, authenticated;
grant execute on function public.grade_code_submission(text, jsonb, integer, boolean, text) to anon, authenticated;

-- 8c) grade_quiz_answer
create or replace function public.grade_quiz_answer(
  p_item_id text,
  p_answer text,
  p_mode text default 'quiz',
  p_demo boolean default false,
  p_guest_token text default null
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_caller record;
  v_access record;
  v_att record;
  v_rl_bucket text;
  v_key public.teacher_answer_keys%rowtype;
  v_expected text;
  v_submitted text;
  v_is_correct boolean;
  v_first_solve boolean := false;
  v_attempt_count integer := 0;
  v_mis text := null;
  v_mode_clean text;
begin
  if not private.has_class_access(p_guest_token) then
    return jsonb_build_object('ok', false, 'error', 'Class access required', 'code', 'CLASS_REQUIRED');
  end if;

  select * into v_caller from private.resolve_caller_student(p_guest_token);

  v_rl_bucket := case
    when v_caller.student_id is not null then 'grade:stu:' || v_caller.student_id::text
    when v_caller.auth_user_id is not null then 'grade:uid:' || v_caller.auth_user_id::text
    when p_guest_token is not null and length(btrim(p_guest_token)) > 0
      then 'grade:gt:' || pg_catalog.encode(extensions.digest(btrim(p_guest_token), 'sha256'), 'hex')
    else 'grade:' || private.derive_request_ip_bucket()
  end;
  if not private.check_rpc_rate_limit(v_rl_bucket, 60, 60, 60) then
    perform private.log_competitive_event(v_caller.student_id, v_caller.auth_user_id, null, 'rate_limited', p_item_id, null, null, null, jsonb_build_object('rpc', 'grade_quiz_answer'));
    return jsonb_build_object(
      'ok', false,
      'error', 'Too many submissions in a short time. Please wait a moment and try again.',
      'code', 'RATE_LIMITED',
      'retry_after_sec', private.rpc_rate_limit_retry_after(v_rl_bucket)
    );
  end if;

  if p_item_id is null or length(btrim(p_item_id)) = 0 or length(p_item_id) > 120 then
    return jsonb_build_object('ok', false, 'error', 'Invalid item id');
  end if;
  if p_answer is null or length(p_answer) > 1000 then
    return jsonb_build_object('ok', false, 'error', 'Invalid answer length');
  end if;

  v_mode_clean := left(coalesce(nullif(btrim(p_mode), ''), 'quiz'), 32);

  select * into v_key
  from public.teacher_answer_keys
  where item_id = p_item_id
    and kind in ('quiz', 'explain', 'escape', 'trace');

  if not found then
    return jsonb_build_object('ok', false, 'error', 'Quiz answer key is not ready for this item');
  end if;

  if not v_caller.is_teacher and v_caller.student_id is not null then
    select * into v_access from private.student_has_course_access(v_caller.student_id, v_key.course_id);
    if not coalesce(v_access.allowed, false) then
      return jsonb_build_object('ok', false, 'error', 'You do not have access to this course.', 'code', 'COURSE_ACCESS_DENIED');
    end if;
  end if;

  v_expected := coalesce(v_key.correct_option, v_key.answer);
  if v_expected is null then
    return jsonb_build_object('ok', false, 'error', 'Quiz answer key is incomplete');
  end if;

  v_submitted := btrim(p_answer);
  if v_key.kind = 'escape' then
    v_is_correct := (lower(v_submitted) = lower(btrim(v_expected)));
  else
    v_is_correct := (v_submitted = btrim(v_expected));
  end if;

  if not v_is_correct and jsonb_typeof(v_key.step_meta -> 'option_mis') = 'object' then
    v_mis := v_key.step_meta -> 'option_mis' ->> v_submitted;
  end if;

  if not v_caller.is_teacher and v_caller.student_id is not null then
    select * into v_att from private.record_student_attempt(
      v_caller.student_id,
      v_key.course_id,
      v_access.class_id,
      p_item_id,
      v_mode_clean,
      left(v_submitted, 500),
      v_is_correct
    );
    v_attempt_count := v_att.attempt_count;
    v_first_solve := v_att.first_solve;
  elsif not v_caller.is_teacher then
    v_attempt_count := 1;
    v_first_solve := v_is_correct;
  end if;

  if not v_is_correct and not v_caller.is_teacher then
    return jsonb_build_object(
      'ok', true,
      'course_id', v_key.course_id,
      'correct', false,
      'attempt_count', v_attempt_count,
      'first_solve', false,
      'misconception', v_mis,
      'demo', false
    );
  end if;

  return jsonb_strip_nulls(
    jsonb_build_object(
      'ok', true,
      'course_id', v_key.course_id,
      'correct', v_is_correct,
      'attempt_count', v_attempt_count,
      'first_solve', v_first_solve,
      'explanation', v_key.explanation,
      'clue', case when v_key.kind = 'escape' and (v_is_correct or v_caller.is_teacher) then v_key.step_meta ->> 'clue' else null end,
      'misconception', v_mis,
      'demo', v_caller.is_teacher
    )
  );
end;
$$;

revoke all on function public.grade_quiz_answer(text, text, text, boolean, text) from public, anon, authenticated;
grant execute on function public.grade_quiz_answer(text, text, text, boolean, text) to anon, authenticated;

-- 8d) grade_bug_line
create or replace function public.grade_bug_line(
  p_item_id text,
  p_line integer,
  p_demo boolean default false,
  p_guest_token text default null
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_caller record;
  v_access record;
  v_att record;
  v_rl_bucket text;
  v_key public.teacher_answer_keys%rowtype;
  v_is_correct boolean;
  v_attempt_key text;
  v_first_solve boolean := false;
  v_attempt_count integer := 0;
begin
  if not private.has_class_access(p_guest_token) then
    return jsonb_build_object('ok', false, 'error', 'Class access required', 'code', 'CLASS_REQUIRED');
  end if;

  select * into v_caller from private.resolve_caller_student(p_guest_token);

  v_rl_bucket := case
    when v_caller.student_id is not null then 'grade:stu:' || v_caller.student_id::text
    when v_caller.auth_user_id is not null then 'grade:uid:' || v_caller.auth_user_id::text
    when p_guest_token is not null and length(btrim(p_guest_token)) > 0
      then 'grade:gt:' || pg_catalog.encode(extensions.digest(btrim(p_guest_token), 'sha256'), 'hex')
    else 'grade:' || private.derive_request_ip_bucket()
  end;
  if not private.check_rpc_rate_limit(v_rl_bucket, 60, 60, 60) then
    perform private.log_competitive_event(v_caller.student_id, v_caller.auth_user_id, null, 'rate_limited', p_item_id, null, null, null, jsonb_build_object('rpc', 'grade_bug_line'));
    return jsonb_build_object(
      'ok', false,
      'error', 'Too many submissions in a short time. Please wait a moment and try again.',
      'code', 'RATE_LIMITED',
      'retry_after_sec', private.rpc_rate_limit_retry_after(v_rl_bucket)
    );
  end if;

  if p_item_id is null or length(btrim(p_item_id)) = 0 or length(p_item_id) > 120 then
    return jsonb_build_object('ok', false, 'error', 'Invalid item id');
  end if;
  if p_line is null or p_line < 1 or p_line > 500 then
    return jsonb_build_object('ok', false, 'error', 'Invalid line number');
  end if;

  select * into v_key
  from public.teacher_answer_keys
  where item_id = p_item_id
    and kind = 'bug';

  if not found or v_key.bug_lines is null then
    return jsonb_build_object('ok', false, 'error', 'Bug line key is not ready for this item');
  end if;

  if not v_caller.is_teacher and v_caller.student_id is not null then
    select * into v_access from private.student_has_course_access(v_caller.student_id, v_key.course_id);
    if not coalesce(v_access.allowed, false) then
      return jsonb_build_object('ok', false, 'error', 'You do not have access to this course.', 'code', 'COURSE_ACCESS_DENIED');
    end if;
  end if;

  v_is_correct := (p_line = any(v_key.bug_lines));
  v_attempt_key := p_item_id || ':line';

  if not v_caller.is_teacher and v_caller.student_id is not null then
    select * into v_att from private.record_student_attempt(
      v_caller.student_id,
      v_key.course_id,
      v_access.class_id,
      v_attempt_key,
      'bug_line',
      p_line::text,
      v_is_correct
    );
    v_attempt_count := v_att.attempt_count;
    v_first_solve := v_att.first_solve;
  elsif not v_caller.is_teacher then
    v_attempt_count := 1;
    v_first_solve := v_is_correct;
  end if;

  if not v_is_correct then
    return jsonb_build_object(
      'ok', true,
      'course_id', v_key.course_id,
      'correct', false,
      'line', p_line,
      'attempt_count', v_attempt_count,
      'first_solve', false,
      'demo', v_caller.is_teacher
    );
  end if;

  return jsonb_strip_nulls(
    jsonb_build_object(
      'ok', true,
      'course_id', v_key.course_id,
      'correct', true,
      'line', p_line,
      'bug_lines', to_jsonb(v_key.bug_lines),
      'error_type', v_key.step_meta ->> 'errorType',
      'attempt_count', v_attempt_count,
      'first_solve', v_first_solve,
      'demo', v_caller.is_teacher
    )
  );
end;
$$;

revoke all on function public.grade_bug_line(text, integer, boolean, text) from public, anon, authenticated;
grant execute on function public.grade_bug_line(text, integer, boolean, text) to anon, authenticated;

-- 8e) grade_bugbot_input
create or replace function public.grade_bugbot_input(
  p_item_id text,
  p_args text,
  p_buggy_out text,
  p_buggy_err text default null,
  p_demo boolean default false,
  p_guest_token text default null
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_caller record;
  v_access record;
  v_att record;
  v_rl_bucket text;
  v_gc public.grader_cases%rowtype;
  v_key public.teacher_answer_keys%rowtype;
  v_spec jsonb;
  v_rule text;
  v_broke boolean := false;
  v_exp text := null;
  v_pair bigint[];
  v_list bigint[];
  v_num_list numeric[];
  v_num bigint;
  v_str text;
  v_sum numeric;
  v_cnt integer;
  v_max bigint;
  v_max_cnt integer;
  v_second bigint;
  v_distinct integer;
  v_i integer;
  v_desc boolean;
  v_words text[];
  v_sp_parts text[];
  v_real_last text;
  v_bug_last text;
  v_has_pos boolean;
  v_has_nonpos boolean;
  v_best integer;
  v_first_pos bigint;
  v_lines text[];
  v_line_trim text;
  v_has_blank boolean;
  v_first_solve boolean := false;
  v_attempt_count integer := 0;
begin
  if not private.has_class_access(p_guest_token) then
    return jsonb_build_object('ok', false, 'error', 'Class access required', 'code', 'CLASS_REQUIRED', 'reason', 'class_required', 'message', 'Class access required');
  end if;

  select * into v_caller from private.resolve_caller_student(p_guest_token);

  v_rl_bucket := case
    when v_caller.student_id is not null then 'grade:stu:' || v_caller.student_id::text
    when v_caller.auth_user_id is not null then 'grade:uid:' || v_caller.auth_user_id::text
    when p_guest_token is not null and length(btrim(p_guest_token)) > 0
      then 'grade:gt:' || pg_catalog.encode(extensions.digest(btrim(p_guest_token), 'sha256'), 'hex')
    else 'grade:' || private.derive_request_ip_bucket()
  end;
  if not private.check_rpc_rate_limit(v_rl_bucket, 60, 60, 60) then
    perform private.log_competitive_event(v_caller.student_id, v_caller.auth_user_id, null, 'rate_limited', p_item_id, 'bugbot', null, null, jsonb_build_object('rpc', 'grade_bugbot_input'));
    return jsonb_build_object(
      'ok', false, 'error', 'Too many submissions in a short time. Please wait a moment and try again.',
      'code', 'RATE_LIMITED', 'reason', 'rate_limited', 'message', 'Too many submissions in a short time. Please wait a moment and try again.',
      'retry_after_sec', private.rpc_rate_limit_retry_after(v_rl_bucket)
    );
  end if;

  if p_item_id is null or length(btrim(p_item_id)) = 0 or length(p_item_id) > 120 then
    return jsonb_build_object('ok', false, 'reason', 'invalid', 'message', 'Invalid item id');
  end if;
  if p_args is null or length(btrim(p_args)) = 0 or length(p_args) > 1000 then
    return jsonb_build_object('ok', false, 'reason', 'parse', 'message', 'Enter valid Python arguments.');
  end if;

  select * into v_gc from public.grader_cases where item_id = p_item_id and kind = 'bugbot';
  if not found then
    return jsonb_build_object('ok', false, 'reason', 'invalid', 'message', 'BugBot grader is not ready for this item.');
  end if;

  if not v_caller.is_teacher and v_caller.student_id is not null then
    select * into v_access from private.student_has_course_access(v_caller.student_id, v_gc.course_id);
    if not coalesce(v_access.allowed, false) then
      return jsonb_build_object('ok', false, 'reason', 'access', 'code', 'COURSE_ACCESS_DENIED', 'message', 'You do not have access to this course.');
    end if;
  end if;

  select * into v_key from public.teacher_answer_keys where item_id = p_item_id and kind = 'bugbot';

  v_spec := coalesce(nullif(v_gc.specs, '{}'::jsonb), v_gc.payload);
  v_rule := v_spec ->> 'rule';

  if v_rule = 'abs_diff_order' then
    v_pair := private.parse_py_two_ints(p_args);
    if v_pair is null then return jsonb_build_object('ok', false, 'reason', 'invalid', 'message', 'Expected two integers, e.g. a, b.'); end if;
    v_broke := (v_pair[1] < v_pair[2]);
    v_exp := abs(v_pair[1]::numeric - v_pair[2]::numeric)::text;
  elsif v_rule = 'all_negative_max' then
    v_list := private.parse_py_int_list(p_args);
    if v_list is null or coalesce(cardinality(v_list), 0) = 0 then return jsonb_build_object('ok', false, 'reason', 'invalid', 'message', 'Expected a non-empty list of integers.'); end if;
    select max(x) into v_max from unnest(v_list) as x;
    v_broke := (v_max < 0);
    v_exp := v_max::text;
  elsif v_rule = 'non_divisible_avg' then
    v_list := private.parse_py_int_list(p_args);
    if v_list is null or coalesce(cardinality(v_list), 0) = 0 then return jsonb_build_object('ok', false, 'reason', 'invalid', 'message', 'Expected a non-empty list of integers.'); end if;
    select sum(x), count(*) into v_sum, v_cnt from unnest(v_list) as x;
    v_broke := ((v_sum % v_cnt) <> 0);
    v_exp := regexp_replace(regexp_replace(round(v_sum::numeric / v_cnt::numeric, 6)::text, '(\.\d*?[1-9])0+$', '\1'), '\.0+$', '.0');
  elsif v_rule = 'has_upper_vowel' then
    v_str := private.parse_py_str(p_args);
    if v_str is null then return jsonb_build_object('ok', false, 'reason', 'invalid', 'message', 'Expected a Python string literal.'); end if;
    v_broke := (v_str ~ '[AEIOU]');
    v_exp := length(regexp_replace(lower(v_str), '[^aeiou]', '', 'g'))::text;
  elsif v_rule = 'century_non_leap' then
    v_num := private.parse_py_int(p_args);
    if v_num is null or v_num < 1 or v_num > 9999 then return jsonb_build_object('ok', false, 'reason', 'invalid', 'message', 'Expected an integer year from 1 to 9999.'); end if;
    v_broke := ((v_num % 100 = 0) and (v_num % 400 <> 0));
    v_exp := case when (v_num % 4 = 0 and (v_num % 100 <> 0 or v_num % 400 = 0)) then 'True' else 'False' end;
  elsif v_rule = 'endpoints_ordered_interior_drop' then
    v_num_list := private.parse_py_num_list(p_args);
    if v_num_list is null or coalesce(cardinality(v_num_list), 0) = 0 then return jsonb_build_object('ok', false, 'reason', 'invalid', 'message', 'Expected a non-empty list of numbers.'); end if;
    v_cnt := cardinality(v_num_list);
    v_desc := false;
    for v_i in 1..(v_cnt - 1) loop
      if v_num_list[v_i] > v_num_list[v_i + 1] then v_desc := true; exit; end if;
    end loop;
    v_broke := (v_desc and v_num_list[1] <= v_num_list[v_cnt]);
    v_exp := case when v_desc then 'False' else 'True' end;
  elsif v_rule = 'duplicate_max_second' then
    v_list := private.parse_py_int_list(p_args);
    if v_list is null then return jsonb_build_object('ok', false, 'reason', 'invalid', 'message', 'Expected a list of integers with at least two distinct values.'); end if;
    select count(distinct x), max(x) into v_distinct, v_max from unnest(v_list) as x;
    if coalesce(v_distinct, 0) < 2 then return jsonb_build_object('ok', false, 'reason', 'invalid', 'message', 'List must contain at least two different integers.'); end if;
    select count(*) into v_max_cnt from unnest(v_list) as x where x = v_max;
    select max(x) into v_second from unnest(v_list) as x where x < v_max;
    v_broke := (v_max_cnt >= 2);
    v_exp := v_second::text;
  elsif v_rule = 'case_insensitive_palindrome' then
    v_str := private.parse_py_str(p_args);
    if v_str is null then return jsonb_build_object('ok', false, 'reason', 'invalid', 'message', 'Expected a Python string literal.'); end if;
    v_broke := (lower(v_str) = reverse(lower(v_str)) and v_str <> reverse(v_str));
    v_exp := case when lower(v_str) = reverse(lower(v_str)) then 'True' else 'False' end;
  elsif v_rule = 'split_whitespace_mismatch' then
    v_str := private.parse_py_str(p_args);
    if v_str is null or btrim(v_str, E' \t\r\n\f\v') = '' then return jsonb_build_object('ok', false, 'reason', 'invalid', 'message', 'Expected a string containing at least one word.'); end if;
    v_words := regexp_split_to_array(btrim(v_str, E' \t\r\n\f\v'), E'[ \t\r\n\f\v]+');
    v_real_last := v_words[cardinality(v_words)];
    v_sp_parts := string_to_array(v_str, ' ');
    v_bug_last := v_sp_parts[cardinality(v_sp_parts)];
    v_broke := (v_bug_last is distinct from v_real_last);
    v_exp := '''' || replace(v_real_last, '''', chr(92) || '''') || '''';
  elsif v_rule = 'temp_band_zero_boundary' then
    v_num := private.parse_py_int(p_args);
    if v_num is null then return jsonb_build_object('ok', false, 'reason', 'invalid', 'message', 'Expected an integer temperature.'); end if;
    v_broke := (v_num = 0);
    v_exp := case when v_num <= 0 then '''FREEZE''' when v_num < 100 then '''NORMAL''' else '''BOIL''' end;
  elsif v_rule = 'sum_between_miss_end' then
    v_pair := private.parse_py_two_ints(p_args);
    if v_pair is null or v_pair[1] > v_pair[2] or (v_pair[2] - v_pair[1]) > 100000 then return jsonb_build_object('ok', false, 'reason', 'invalid', 'message', 'Expected two integers a, b with a <= b (span <= 100000).'); end if;
    v_broke := (v_pair[2] <> 0);
    v_exp := (((v_pair[2] - v_pair[1] + 1)::numeric * (v_pair[1] + v_pair[2])::numeric) / 2)::bigint::text;
  elsif v_rule = 'count_digits_zero' then
    v_num := private.parse_py_int(p_args);
    if v_num is null or v_num < 0 then return jsonb_build_object('ok', false, 'reason', 'invalid', 'message', 'Expected a non-negative integer (n >= 0).'); end if;
    v_broke := (v_num = 0);
    v_exp := length(v_num::text)::text;
  elsif v_rule = 'all_positive_early_true' then
    v_list := private.parse_py_int_list(p_args);
    if v_list is null or coalesce(cardinality(v_list), 0) = 0 then return jsonb_build_object('ok', false, 'reason', 'invalid', 'message', 'Expected a non-empty list of integers.'); end if;
    select exists(select 1 from unnest(v_list) as x where x > 0), exists(select 1 from unnest(v_list) as x where x <= 0) into v_has_pos, v_has_nonpos;
    v_broke := (v_has_pos and v_has_nonpos);
    v_exp := case when v_has_nonpos then 'False' else 'True' end;
  elsif v_rule = 'majority_strict_half' then
    v_list := private.parse_py_int_list(p_args);
    if v_list is null or coalesce(cardinality(v_list), 0) = 0 then return jsonb_build_object('ok', false, 'reason', 'invalid', 'message', 'Expected a non-empty list of integers.'); end if;
    v_cnt := cardinality(v_list);
    select max(c)::integer into v_best from (select count(*) as c from unnest(v_list) as x group by x) as t;
    v_broke := ((v_best >= (v_cnt / 2)) <> (v_best * 2 > v_cnt));
    v_exp := case when v_best * 2 > v_cnt then 'True' else 'False' end;
  elsif v_rule = 'empty_str_split_comma' then
    v_str := private.parse_py_str(p_args);
    if v_str is null then return jsonb_build_object('ok', false, 'reason', 'invalid', 'message', 'Expected a Python string literal.'); end if;
    v_broke := (btrim(v_str, E' \t\r\n\f\v') = '');
    v_exp := case when v_broke then '0' else coalesce(cardinality(string_to_array(v_str, ',')), 0)::text end;
  elsif v_rule = 'early_return_first_positive' then
    v_list := private.parse_py_int_list(p_args);
    if v_list is null or coalesce(cardinality(v_list), 0) = 0 then return jsonb_build_object('ok', false, 'reason', 'invalid', 'message', 'Expected a non-empty list of integers.'); end if;
    v_first_pos := null;
    for v_i in 1..cardinality(v_list) loop
      if v_list[v_i] > 0 then v_first_pos := v_list[v_i]; exit; end if;
    end loop;
    v_broke := (v_list[1] <= 0 and v_first_pos is not null);
    v_exp := coalesce(v_first_pos::text, 'None');
  elsif v_rule = 'zero_denom_crash' then
    v_pair := private.parse_py_two_ints(p_args);
    if v_pair is null then return jsonb_build_object('ok', false, 'reason', 'invalid', 'message', 'Expected two integers, e.g. a, b.'); end if;
    v_broke := (v_pair[1] <> 0 and v_pair[2] = 0);
    v_exp := case when v_pair[2] = 0 then '0' else floor(v_pair[1]::numeric / v_pair[2]::numeric)::bigint::text end;
  elsif v_rule = 'blank_line_int_crash' then
    v_str := private.parse_py_str(p_args);
    if v_str is null then return jsonb_build_object('ok', false, 'reason', 'invalid', 'message', 'Expected a Python string literal.'); end if;
    v_lines := string_to_array(v_str, E'\n');
    v_sum := 0;
    v_has_blank := false;
    for v_i in 1..coalesce(cardinality(v_lines), 0) loop
      v_line_trim := btrim(v_lines[v_i], E' \t\r\n\f\v');
      if v_line_trim = '' then v_has_blank := true;
      elsif v_line_trim !~ '^[+-]?\d+$' then return jsonb_build_object('ok', false, 'reason', 'invalid', 'message', 'Each non-blank line must contain an integer.');
      else
        begin
          v_sum := v_sum + v_line_trim::numeric;
        exception when others then
          return jsonb_build_object('ok', false, 'reason', 'invalid', 'message', 'Each non-blank line must contain a valid integer.');
        end;
      end if;
    end loop;
    v_broke := (v_str = '' or v_has_blank);
    v_exp := coalesce(v_sum, 0)::bigint::text;
  else
    return jsonb_build_object('ok', false, 'reason', 'invalid', 'message', 'Unsupported BugBot validation rule.');
  end if;

  if not v_caller.is_teacher and v_caller.student_id is not null then
    select * into v_att from private.record_student_attempt(
      v_caller.student_id,
      v_gc.course_id,
      v_access.class_id,
      p_item_id,
      'bugbot',
      left(btrim(p_args), 300),
      v_broke
    );
    v_attempt_count := v_att.attempt_count;
    v_first_solve := v_att.first_solve;
  elsif not v_caller.is_teacher then
    v_attempt_count := 1;
    v_first_solve := v_broke;
  end if;

  if not v_broke then
    return jsonb_build_object(
      'ok', true, 'course_id', v_gc.course_id, 'broke', false,
      'args', left(btrim(p_args), 120),
      'got', left(coalesce(nullif(p_buggy_err, ''), p_buggy_out, ''), 200),
      'attempt_count', v_attempt_count, 'first_solve', false, 'demo', v_caller.is_teacher
    );
  end if;

  return jsonb_strip_nulls(
    jsonb_build_object(
      'ok', true, 'course_id', v_gc.course_id, 'broke', true,
      'args', left(btrim(p_args), 120), 'exp', v_exp,
      'got', left(coalesce(nullif(p_buggy_err, ''), p_buggy_out, ''), 200),
      'explanation', v_key.explanation,
      'attempt_count', v_attempt_count, 'first_solve', v_first_solve, 'demo', v_caller.is_teacher
    )
  );
end;
$$;

revoke all on function public.grade_bugbot_input(text, text, text, text, boolean, text) from public, anon, authenticated;
grant execute on function public.grade_bugbot_input(text, text, text, text, boolean, text) to anon, authenticated;

-- 8f) grade_decomposition
create or replace function public.grade_decomposition(
  p_item_id text,
  p_steps jsonb,
  p_demo boolean default false,
  p_guest_token text default null
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_caller record;
  v_access record;
  v_att record;
  v_rl_bucket text;
  v_key public.teacher_answer_keys%rowtype;
  v_correct_order jsonb;
  v_expected_arr text[] := array[]::text[];
  v_submitted_arr text[] := array[]::text[];
  v_elem jsonb;
  v_expected_count integer;
  v_submitted_count integer;
  v_min_len integer;
  v_max_len integer;
  v_i integer;
  v_matched_prefix integer := 0;
  v_prefix_broken boolean := false;
  v_wrong_count integer := 0;
  v_has_decoy boolean := false;
  v_is_correct boolean := false;
  v_first_solve boolean := false;
  v_attempt_count integer := 0;
begin
  if not private.has_class_access(p_guest_token) then
    return jsonb_build_object('ok', false, 'error', 'Class access required', 'code', 'CLASS_REQUIRED');
  end if;

  select * into v_caller from private.resolve_caller_student(p_guest_token);

  v_rl_bucket := case
    when v_caller.student_id is not null then 'grade:stu:' || v_caller.student_id::text
    when v_caller.auth_user_id is not null then 'grade:uid:' || v_caller.auth_user_id::text
    when p_guest_token is not null and length(btrim(p_guest_token)) > 0
      then 'grade:gt:' || pg_catalog.encode(extensions.digest(btrim(p_guest_token), 'sha256'), 'hex')
    else 'grade:' || private.derive_request_ip_bucket()
  end;
  if not private.check_rpc_rate_limit(v_rl_bucket, 60, 60, 60) then
    perform private.log_competitive_event(v_caller.student_id, v_caller.auth_user_id, null, 'rate_limited', p_item_id, null, null, null, jsonb_build_object('rpc', 'grade_decomposition'));
    return jsonb_build_object(
      'ok', false, 'error', 'Too many submissions in a short time. Please wait a moment and try again.',
      'code', 'RATE_LIMITED', 'retry_after_sec', private.rpc_rate_limit_retry_after(v_rl_bucket)
    );
  end if;

  if p_item_id is null or length(btrim(p_item_id)) = 0 or length(p_item_id) > 120 then
    return jsonb_build_object('ok', false, 'error', 'Invalid item id');
  end if;
  if p_steps is null or jsonb_typeof(p_steps) <> 'array' then
    return jsonb_build_object('ok', false, 'error', 'Steps payload must be a JSON array');
  end if;
  if jsonb_array_length(p_steps) > 30 or pg_catalog.octet_length(p_steps::text) > 20000 then
    return jsonb_build_object('ok', false, 'error', 'Steps payload exceeds size limits');
  end if;

  select * into v_key from public.teacher_answer_keys where item_id = p_item_id and kind = 'decompose';
  if not found then
    return jsonb_build_object('ok', false, 'error', 'Decomposition key is not ready for this item');
  end if;

  if not v_caller.is_teacher and v_caller.student_id is not null then
    select * into v_access from private.student_has_course_access(v_caller.student_id, v_key.course_id);
    if not coalesce(v_access.allowed, false) then
      return jsonb_build_object('ok', false, 'error', 'You do not have access to this course.', 'code', 'COURSE_ACCESS_DENIED');
    end if;
  end if;

  v_correct_order := v_key.step_meta -> 'correct_order';
  if v_correct_order is null or jsonb_typeof(v_correct_order) <> 'array' or jsonb_array_length(v_correct_order) = 0 then
    return jsonb_build_object('ok', false, 'error', 'Decomposition key is incomplete');
  end if;

  for v_elem in select value from jsonb_array_elements(v_correct_order) loop
    v_expected_arr := array_append(v_expected_arr, btrim(coalesce(v_elem #>> '{}', '')));
  end loop;

  for v_elem in select value from jsonb_array_elements(p_steps) loop
    if jsonb_typeof(v_elem) <> 'string' then
      return jsonb_build_object('ok', false, 'error', 'Each algorithm step must be text');
    end if;
    v_submitted_arr := array_append(v_submitted_arr, btrim(coalesce(v_elem #>> '{}', '')));
  end loop;

  v_expected_count := coalesce(cardinality(v_expected_arr), 0);
  v_submitted_count := coalesce(cardinality(v_submitted_arr), 0);
  v_min_len := least(v_expected_count, v_submitted_count);
  v_max_len := greatest(v_expected_count, v_submitted_count);

  for v_i in 1..v_max_len loop
    if v_i <= v_min_len and v_submitted_arr[v_i] = v_expected_arr[v_i] then
      if not v_prefix_broken then v_matched_prefix := v_matched_prefix + 1; end if;
    else
      v_prefix_broken := true;
      v_wrong_count := v_wrong_count + 1;
    end if;
  end loop;

  for v_i in 1..v_submitted_count loop
    if not (v_submitted_arr[v_i] = any(v_expected_arr)) then
      v_has_decoy := true;
      exit;
    end if;
  end loop;

  v_is_correct := (v_submitted_count = v_expected_count and v_matched_prefix = v_expected_count and v_expected_count > 0);

  if not v_caller.is_teacher and v_caller.student_id is not null then
    select * into v_att from private.record_student_attempt(
      v_caller.student_id,
      v_key.course_id,
      v_access.class_id,
      p_item_id,
      'decompose',
      left(format('prefix:%s/%s;wrong:%s;decoy:%s', v_matched_prefix, v_expected_count, v_wrong_count, v_has_decoy), 200),
      v_is_correct
    );
    v_attempt_count := v_att.attempt_count;
    v_first_solve := v_att.first_solve;
  elsif not v_caller.is_teacher then
    v_attempt_count := 1;
    v_first_solve := v_is_correct;
  end if;

  if not v_is_correct and not v_caller.is_teacher then
    return jsonb_build_object(
      'ok', true, 'course_id', v_key.course_id, 'correct', false,
      'matched_prefix', v_matched_prefix, 'expected_count', v_expected_count,
      'wrong_count', v_wrong_count, 'has_decoy', v_has_decoy,
      'attempt_count', v_attempt_count, 'first_solve', false, 'demo', false
    );
  end if;

  return jsonb_strip_nulls(
    jsonb_build_object(
      'ok', true, 'course_id', v_key.course_id, 'correct', v_is_correct,
      'matched_prefix', v_matched_prefix, 'expected_count', v_expected_count,
      'wrong_count', v_wrong_count, 'has_decoy', v_has_decoy,
      'explanation', v_key.explanation,
      'runnable_code', coalesce(v_key.runnable_code, v_key.solution),
      'attempt_count', v_attempt_count, 'first_solve', v_first_solve, 'demo', v_caller.is_teacher
    )
  );
end;
$$;

revoke all on function public.grade_decomposition(text, jsonb, boolean, text) from public, anon, authenticated;
grant execute on function public.grade_decomposition(text, jsonb, boolean, text) to anon, authenticated;

-- ---------------------------------------------------------------------------
-- 9) Auth, Class Access, Account Linking & Session Verification RPCs
-- ---------------------------------------------------------------------------

-- 9a) enter_class_with_code: enforces class sign_in_method ('google' | 'pin' | 'both')
create or replace function public.enter_class_with_code(
  p_code text,
  p_client_id text default null
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid uuid;
  v_ip_bucket text;
  v_actor_bucket text := null;
  v_rl_ip jsonb;
  v_rl_actor jsonb;
  v_retry integer := 0;
  v_code text;
  v_match record;
  v_is_teacher boolean := false;
  v_sid uuid;
  v_token text;
  v_token_hash text;
  v_expires_at timestamptz;
  v_allow_guest_preview boolean := false;
begin
  v_uid := auth.uid();
  v_ip_bucket := private.derive_request_ip_bucket();

  if v_uid is not null then
    v_actor_bucket := 'uid:' || v_uid::text;
  elsif p_client_id is not null and length(btrim(p_client_id)) > 0 then
    v_actor_bucket := 'cid:' || pg_catalog.encode(
      extensions.digest(left(btrim(p_client_id), 128), 'sha256'),
      'hex'
    );
  end if;

  v_rl_ip := private.check_class_code_rate_limit(v_ip_bucket);
  if not coalesce((v_rl_ip ->> 'allowed')::boolean, true) then
    return jsonb_build_object(
      'ok', false, 'rate_limited', true,
      'retry_after_seconds', coalesce((v_rl_ip ->> 'retry_after_seconds')::integer, 300),
      'error', 'Too many incorrect class code attempts. Please wait a few minutes and try again.'
    );
  end if;

  if v_actor_bucket is not null then
    v_rl_actor := private.check_class_code_rate_limit(v_actor_bucket);
    if not coalesce((v_rl_actor ->> 'allowed')::boolean, true) then
      return jsonb_build_object(
        'ok', false, 'rate_limited', true,
        'retry_after_seconds', coalesce((v_rl_actor ->> 'retry_after_seconds')::integer, 300),
        'error', 'Too many incorrect class code attempts. Please wait a few minutes and try again.'
      );
    end if;
  end if;

  v_code := btrim(coalesce(p_code, ''));
  if length(v_code) = 0 then
    return jsonb_build_object('ok', false, 'error', 'Please enter the class code your teacher gave you.');
  end if;

  select
    cac.id as access_code_id,
    c.id as class_id,
    c.course_id,
    c.course_key,
    c.display_name,
    c.academic_year,
    c.sign_in_method,
    c.roster_required,
    c.checkpoint_policy
  into v_match
  from public.class_access_codes cac
  join public.classes c on c.id = cac.class_id
  join public.courses co on co.id = c.course_id
  where length(v_code) <= 64
    and cac.active = true
    and (cac.expires_at is null or cac.expires_at > now())
    and c.active = true
    and c.enrollment_open = true
    and co.active = true
    and pg_catalog.encode(extensions.digest(cac.code_salt || ':' || v_code, 'sha256'), 'hex') = cac.code_hash
  limit 1;

  if not found then
    perform private.record_class_code_failure(v_ip_bucket);
    if v_actor_bucket is not null then
      perform private.record_class_code_failure(v_actor_bucket);
    end if;

    v_rl_ip := private.check_class_code_rate_limit(v_ip_bucket);
    v_rl_actor := case when v_actor_bucket is not null then private.check_class_code_rate_limit(v_actor_bucket) else null end;
    if not coalesce((v_rl_ip ->> 'allowed')::boolean, true)
       or (v_rl_actor is not null and not coalesce((v_rl_actor ->> 'allowed')::boolean, true)) then
      v_retry := greatest(
        coalesce((v_rl_ip ->> 'retry_after_seconds')::integer, 0),
        coalesce((v_rl_actor ->> 'retry_after_seconds')::integer, 0),
        1
      );
      return jsonb_build_object(
        'ok', false, 'rate_limited', true, 'retry_after_seconds', v_retry,
        'error', 'Too many incorrect class code attempts. Please wait a few minutes and try again.'
      );
    end if;

    return jsonb_build_object(
      'ok', false,
      'error', 'That class code is not valid. Check the code your teacher gave you and try again.'
    );
  end if;

  -- Valid class code: clear failures on both buckets
  perform private.clear_class_code_failures(v_ip_bucket);
  if v_actor_bucket is not null then
    perform private.clear_class_code_failures(v_actor_bucket);
  end if;

  if v_uid is not null then
    v_is_teacher := private.is_teacher();
  end if;

  -- Verified teachers always pass through cleanly
  if v_is_teacher then
    return jsonb_build_object(
      'ok', true,
      'mode', 'member',
      'enrolled', true,
      'is_teacher', true,
      'sign_in_method', v_match.sign_in_method,
      'class_id', v_match.class_id,
      'course_id', v_match.course_id,
      'course_key', v_match.course_key,
      'display_name', v_match.display_name,
      'academic_year', v_match.academic_year
    );
  end if;

  -- Enforce 'pin'-only classes (NEVER allows anonymous preview or Google-only join without PIN)
  if v_match.sign_in_method = 'pin' or v_match.roster_required = true then
    return jsonb_build_object(
      'ok', false,
      'needs_roster', true,
      'requires_google', false,
      'sign_in_method', 'pin',
      'allow_pin', true,
      'allow_google', false,
      'class_id', v_match.class_id,
      'course_id', v_match.course_id,
      'course_key', v_match.course_key,
      'display_name', v_match.display_name,
      'academic_year', v_match.academic_year,
      'error', 'This class uses student number and PIN sign-in.'
    );
  end if;

  -- Authenticated Google user joining a 'google' or 'both' class
  if v_uid is not null and v_match.sign_in_method in ('google', 'both') then
    v_sid := private.ensure_student_for_auth_user(v_uid);

    insert into public.class_memberships (class_id, student_id, role, active, joined_at)
    values (v_match.class_id, v_sid, 'student', true, now())
    on conflict (class_id, student_id) do update set
      active = true,
      updated_at = now();

    return jsonb_build_object(
      'ok', true,
      'mode', 'member',
      'enrolled', true,
      'sign_in_method', v_match.sign_in_method,
      'student_id', v_sid,
      'class_id', v_match.class_id,
      'course_id', v_match.course_id,
      'course_key', v_match.course_key,
      'display_name', v_match.display_name,
      'academic_year', v_match.academic_year,
      'enrolled_courses', private.student_enrolled_courses(v_sid),
      'review_courses', private.student_review_courses(v_sid)
    );
  end if;

  -- Anonymous caller with optional explicit guest preview configured (never for 'pin')
  v_allow_guest_preview := coalesce((v_match.checkpoint_policy ->> 'allow_guest_preview')::boolean, false);
  if v_uid is null and v_allow_guest_preview then
    v_token := pg_catalog.encode(extensions.gen_random_bytes(32), 'hex');
    v_token_hash := pg_catalog.encode(extensions.digest(v_token, 'sha256'), 'hex');
    v_expires_at := now() + interval '14 days';

    insert into public.class_guest_grants (class_id, access_code_id, student_id, token_hash, expires_at)
    values (v_match.class_id, v_match.access_code_id, null, v_token_hash, v_expires_at);

    return jsonb_build_object(
      'ok', true,
      'mode', 'guest',
      'roster', false,
      'sign_in_method', v_match.sign_in_method,
      'guest_token', v_token,
      'expires_at', v_expires_at,
      'class_id', v_match.class_id,
      'course_id', v_match.course_id,
      'course_key', v_match.course_key,
      'display_name', v_match.display_name,
      'academic_year', v_match.academic_year
    );
  end if;

  -- Anonymous caller on a 'google'-only class
  if v_match.sign_in_method = 'google' then
    return jsonb_build_object(
      'ok', false,
      'requires_google', true,
      'needs_roster', false,
      'sign_in_method', 'google',
      'allow_pin', false,
      'allow_google', true,
      'class_id', v_match.class_id,
      'course_id', v_match.course_id,
      'course_key', v_match.course_key,
      'display_name', v_match.display_name,
      'academic_year', v_match.academic_year,
      'error', 'Sign in with Google to join this class.'
    );
  end if;

  -- Anonymous caller on a 'both' class
  return jsonb_build_object(
    'ok', false,
    'needs_roster', false,
    'requires_google', false,
    'sign_in_method', 'both',
    'allow_pin', true,
    'allow_google', true,
    'class_id', v_match.class_id,
    'course_id', v_match.course_id,
    'course_key', v_match.course_key,
    'display_name', v_match.display_name,
    'academic_year', v_match.academic_year,
    'error', 'Sign in with your student number and PIN, or continue with Google.'
  );
end;
$$;

revoke all on function public.enter_class_with_code(text, text) from public, anon, authenticated;
grant execute on function public.enter_class_with_code(text, text) to anon, authenticated;

-- 9b) enter_class_with_roster: class code + student_no + 6-digit bcrypt PIN
--     5 wrong PINs -> 15 min per-student lock; wrong PINs NEVER touch shared IP bucket!
create or replace function public.enter_class_with_roster(
  p_code text,
  p_student_no text,
  p_pin text,
  p_client_id text default null
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid uuid;
  v_ip_bucket text;
  v_actor_bucket text := null;
  v_rl jsonb;
  v_code text;
  v_no text;
  v_pin text;
  v_class record;
  v_stu public.students%rowtype;
  v_have_stu boolean := false;
  v_in_class boolean := false;
  v_ok boolean := false;
  v_token text;
  v_expires_at timestamptz;
  v_bad_msg constant text := 'Student number or PIN is not correct. Check the slip your teacher gave you.';
begin
  v_uid := auth.uid();
  v_ip_bucket := private.derive_request_ip_bucket();
  if v_uid is not null then
    v_actor_bucket := 'uid:' || v_uid::text;
  elsif p_client_id is not null and length(btrim(p_client_id)) > 0 then
    v_actor_bucket := 'cid:' || pg_catalog.encode(
      extensions.digest(left(btrim(p_client_id), 128), 'sha256'),
      'hex'
    );
  end if;

  v_rl := private.check_class_code_rate_limit(v_ip_bucket);
  if not coalesce((v_rl ->> 'allowed')::boolean, true) then
    return jsonb_build_object(
      'ok', false, 'rate_limited', true,
      'retry_after_seconds', coalesce((v_rl ->> 'retry_after_seconds')::integer, 300),
      'error', 'Too many incorrect attempts. Please wait a few minutes and try again.'
    );
  end if;
  if v_actor_bucket is not null then
    v_rl := private.check_class_code_rate_limit(v_actor_bucket);
    if not coalesce((v_rl ->> 'allowed')::boolean, true) then
      return jsonb_build_object(
        'ok', false, 'rate_limited', true,
        'retry_after_seconds', coalesce((v_rl ->> 'retry_after_seconds')::integer, 300),
        'error', 'Too many incorrect attempts. Please wait a few minutes and try again.'
      );
    end if;
  end if;

  v_code := btrim(coalesce(p_code, ''));
  v_no := pg_catalog.upper(pg_catalog.regexp_replace(coalesce(p_student_no, ''), '\s', '', 'g'));
  v_pin := pg_catalog.regexp_replace(coalesce(p_pin, ''), '\s', '', 'g');

  if v_code = '' or v_no = '' or v_pin = '' then
    return jsonb_build_object('ok', false, 'error', 'Enter the class code, your student number and your PIN.');
  end if;

  select
    cac.id as access_code_id,
    c.id,
    c.course_id,
    c.course_key,
    c.display_name,
    c.academic_year,
    c.sign_in_method
  into v_class
  from public.class_access_codes cac
  join public.classes c on c.id = cac.class_id
  join public.courses co on co.id = c.course_id
  where length(v_code) <= 64
    and cac.active = true
    and (cac.expires_at is null or cac.expires_at > now())
    and c.active = true
    and c.enrollment_open = true
    and co.active = true
    and pg_catalog.encode(extensions.digest(cac.code_salt || ':' || v_code, 'sha256'), 'hex') = cac.code_hash
  limit 1;

  if not found then
    perform private.record_class_code_failure(v_ip_bucket);
    if v_actor_bucket is not null then
      perform private.record_class_code_failure(v_actor_bucket);
    end if;
    return jsonb_build_object('ok', false, 'error', 'That class code is not valid. Check the code your teacher gave you and try again.');
  end if;

  if v_class.sign_in_method = 'google' then
    return jsonb_build_object(
      'ok', false,
      'requires_google', true,
      'sign_in_method', 'google',
      'error', 'This class uses Google sign-in.'
    );
  end if;

  -- Row lock serializes concurrent PIN attempts for this student
  select * into v_stu
  from public.students
  where student_no = v_no
  for update;
  v_have_stu := found;

  if v_have_stu then
    select exists (
      select 1
      from public.class_memberships cm
      where cm.class_id = v_class.id
        and cm.student_id = v_stu.id
        and cm.active = true
    ) into v_in_class;
  end if;

  if v_have_stu and v_in_class and v_stu.locked_until is not null and v_stu.locked_until > now() then
    return jsonb_build_object(
      'ok', false,
      'locked', true,
      'retry_after_seconds', greatest(1, ceil(extract(epoch from (v_stu.locked_until - now())))::integer),
      'error', 'Too many wrong PINs for this student number. Wait 15 minutes or ask your teacher for a new PIN.'
    );
  end if;

  if v_have_stu and v_in_class and v_stu.pin_hash is not null and length(v_pin) between 4 and 12 then
    v_ok := (extensions.crypt(v_pin, v_stu.pin_hash) = v_stu.pin_hash);
  end if;

  if not v_ok then
    -- CRITICAL: Wrong PINs NEVER count against the shared classroom NAT IP bucket.
    if v_actor_bucket is not null then
      perform private.record_class_code_failure(v_actor_bucket);
    end if;
    if v_have_stu and v_in_class then
      update public.students
      set failed_count = case when failed_count + 1 >= 5 then 0 else failed_count + 1 end,
          locked_until = case when failed_count + 1 >= 5 then now() + interval '15 minutes' else locked_until end
      where id = v_stu.id;
    end if;
    return jsonb_build_object('ok', false, 'error', v_bad_msg);
  end if;

  perform private.clear_class_code_failures(v_ip_bucket);
  if v_actor_bucket is not null then
    perform private.clear_class_code_failures(v_actor_bucket);
  end if;

  update public.students
  set failed_count = 0,
      locked_until = null,
      last_login_at = now()
  where id = v_stu.id;

  v_token := pg_catalog.encode(extensions.gen_random_bytes(32), 'hex');
  v_expires_at := now() + interval '30 days';

  insert into public.class_guest_grants (class_id, access_code_id, student_id, token_hash, expires_at)
  values (
    v_class.id,
    v_class.access_code_id,
    v_stu.id,
    pg_catalog.encode(extensions.digest(v_token, 'sha256'), 'hex'),
    v_expires_at
  );

  return jsonb_build_object(
    'ok', true,
    'mode', 'guest',
    'roster', true,
    'student_id', v_stu.id,
    'student_no', v_stu.student_no,
    'full_name', v_stu.full_name,
    'has_google', (v_stu.auth_user_id is not null),
    'has_pin', true,
    'guest_token', v_token,
    'expires_at', v_expires_at,
    'class_id', v_class.id,
    'course_id', v_class.course_id,
    'course_key', v_class.course_key,
    'display_name', v_class.display_name,
    'academic_year', v_class.academic_year,
    'enrolled_courses', private.student_enrolled_courses(v_stu.id),
    'review_courses', private.student_review_courses(v_stu.id)
  );
end;
$$;

revoke all on function public.enter_class_with_roster(text, text, text, text) from public, anon, authenticated;
grant execute on function public.enter_class_with_roster(text, text, text, text) to anon, authenticated;

-- 9c) join_class_with_code: authenticated Google student joining a 'google' or 'both' class
create or replace function public.join_class_with_code(p_code text)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
begin
  if auth.uid() is null then
    raise exception 'Authentication required';
  end if;
  return public.enter_class_with_code(p_code, null);
end;
$$;

revoke all on function public.join_class_with_code(text) from public, anon, authenticated;
grant execute on function public.join_class_with_code(text) to authenticated;

-- 9d) link_google_with_pin: authenticated Google user + valid student_no + bcrypt PIN
--     Merges any pre-existing Google-only student cleanly without duplicating XP!
create or replace function public.link_google_with_pin(
  p_student_no text,
  p_pin text
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid uuid;
  v_no text;
  v_pin text;
  v_target public.students%rowtype;
  v_google_stu public.students%rowtype;
  v_has_google_stu boolean := false;
  v_pp record;
  v_cid text;
  v_bad_msg constant text := 'Student number or PIN is not correct. Check the slip your teacher gave you.';
begin
  v_uid := auth.uid();
  if v_uid is null then
    raise exception 'Authentication required';
  end if;

  if private.is_teacher() then
    return jsonb_build_object('ok', false, 'error', 'Teacher accounts cannot be linked to a student number.');
  end if;

  v_no := pg_catalog.upper(pg_catalog.regexp_replace(coalesce(p_student_no, ''), '\s', '', 'g'));
  v_pin := pg_catalog.regexp_replace(coalesce(p_pin, ''), '\s', '', 'g');

  if v_no = '' or v_pin = '' then
    return jsonb_build_object('ok', false, 'error', 'Enter both your student number and your PIN.');
  end if;

  -- Lock target roster student row
  select * into v_target
  from public.students
  where student_no = v_no
  for update;

  if not found then
    return jsonb_build_object('ok', false, 'error', v_bad_msg);
  end if;

  if v_target.locked_until is not null and v_target.locked_until > now() then
    return jsonb_build_object(
      'ok', false,
      'locked', true,
      'retry_after_seconds', greatest(1, ceil(extract(epoch from (v_target.locked_until - now())))::integer),
      'error', 'Too many wrong PINs for this student number. Wait 15 minutes or ask your teacher for a new PIN.'
    );
  end if;

  if v_target.pin_hash is null or length(v_pin) not between 4 and 12
     or extensions.crypt(v_pin, v_target.pin_hash) <> v_target.pin_hash then
    update public.students
    set failed_count = case when failed_count + 1 >= 5 then 0 else failed_count + 1 end,
        locked_until = case when failed_count + 1 >= 5 then now() + interval '15 minutes' else locked_until end
    where id = v_target.id;
    return jsonb_build_object('ok', false, 'error', v_bad_msg);
  end if;

  -- Already linked to a DIFFERENT Google user? Refuse!
  if v_target.auth_user_id is not null and v_target.auth_user_id <> v_uid then
    return jsonb_build_object('ok', false, 'error', 'This student number is already linked to another Google account.');
  end if;

  -- Already linked to THIS exact Google user? Idempotent success!
  if v_target.auth_user_id = v_uid then
    update public.students
    set failed_count = 0, locked_until = null, last_login_at = now()
    where id = v_target.id;

    return jsonb_build_object(
      'ok', true,
      'linked', true,
      'already_linked', true,
      'student_id', v_target.id,
      'student_no', v_target.student_no,
      'full_name', v_target.full_name,
      'has_google', true,
      'has_pin', true,
      'enrolled_courses', private.student_enrolled_courses(v_target.id),
      'review_courses', private.student_review_courses(v_target.id)
    );
  end if;

  -- Check if caller already has a separate Google-only students row to merge
  select * into v_google_stu
  from public.students
  where auth_user_id = v_uid
    and id <> v_target.id
  for update;
  v_has_google_stu := found;

  if v_has_google_stu then
    if v_google_stu.student_no is not null and v_google_stu.student_no <> v_target.student_no then
      return jsonb_build_object('ok', false, 'error', 'Your Google account is already linked to a different student number.');
    end if;

    -- 1) Merge class memberships
    insert into public.class_memberships (class_id, student_id, role, active, joined_at)
    select cm.class_id, v_target.id, cm.role, cm.active, cm.joined_at
    from public.class_memberships cm
    where cm.student_id = v_google_stu.id
    on conflict (class_id, student_id) do update set
      active = (public.class_memberships.active or excluded.active),
      joined_at = least(public.class_memberships.joined_at, excluded.joined_at),
      updated_at = now();

    -- 2) Merge server-graded attempts per (course_id, item_id)
    insert into public.attempts (
      student_id, course_id, class_id, item_id, mode, submitted_answer,
      correct, attempt_count, first_correct, latest_correct, solved_at, created_at
    )
    select
      v_target.id, a.course_id, a.class_id, a.item_id, a.mode, a.submitted_answer,
      a.correct, a.attempt_count, a.first_correct, a.latest_correct, a.solved_at, a.created_at
    from public.attempts a
    where a.student_id = v_google_stu.id
    on conflict (student_id, course_id, item_id) do update set
      class_id = coalesce(public.attempts.class_id, excluded.class_id),
      correct = (public.attempts.correct or excluded.correct),
      attempt_count = public.attempts.attempt_count + excluded.attempt_count,
      first_correct = (public.attempts.first_correct or excluded.first_correct),
      latest_correct = (public.attempts.latest_correct or excluded.latest_correct),
      solved_at = least(
        coalesce(public.attempts.solved_at, excluded.solved_at),
        coalesce(excluded.solved_at, public.attempts.solved_at)
      ),
      updated_at = now();

    -- 3) Move challenge attempts
    update public.challenge_attempts
    set student_id = v_target.id
    where student_id = v_google_stu.id;

    -- 4) Merge idempotent reward_claims (ZERO duplicate XP!)
    insert into public.reward_claims (
      student_id, course_id, class_id, activity_id, activity_family, reward_type,
      reward_version, awarded_xp, week, topic, mode, difficulty, metadata, awarded_at
    )
    select
      v_target.id, rc.course_id, rc.class_id, rc.activity_id, rc.activity_family, rc.reward_type,
      rc.reward_version, rc.awarded_xp, rc.week, rc.topic, rc.mode, rc.difficulty, rc.metadata, rc.awarded_at
    from public.reward_claims rc
    where rc.student_id = v_google_stu.id
    on conflict (student_id, course_id, activity_id, reward_type, reward_version) do nothing;

    -- 5) Merge per-course player_progress rows
    for v_pp in
      select * from public.player_progress where student_id = v_google_stu.id
    loop
      if exists (
        select 1 from public.player_progress
        where student_id = v_target.id and course_id = v_pp.course_id
      ) then
        update public.player_progress
        set
          class_id = coalesce(public.player_progress.class_id, v_pp.class_id),
          state = case
            when pg_catalog.pg_column_size(
              (coalesce(v_pp.state, '{}'::jsonb) || coalesce(public.player_progress.state, '{}'::jsonb))
              || jsonb_build_object(
                'done',
                coalesce(case when jsonb_typeof(v_pp.state -> 'done') = 'object' then v_pp.state -> 'done' else '{}'::jsonb end, '{}'::jsonb)
                || coalesce(case when jsonb_typeof(public.player_progress.state -> 'done') = 'object' then public.player_progress.state -> 'done' else '{}'::jsonb end, '{}'::jsonb)
              )
            ) <= 524288
            then
              (coalesce(v_pp.state, '{}'::jsonb) || coalesce(public.player_progress.state, '{}'::jsonb))
              || jsonb_build_object(
                'done',
                coalesce(case when jsonb_typeof(v_pp.state -> 'done') = 'object' then v_pp.state -> 'done' else '{}'::jsonb end, '{}'::jsonb)
                || coalesce(case when jsonb_typeof(public.player_progress.state -> 'done') = 'object' then public.player_progress.state -> 'done' else '{}'::jsonb end, '{}'::jsonb)
              )
            else public.player_progress.state
          end,
          legacy_xp_offset = greatest(public.player_progress.legacy_xp_offset, v_pp.legacy_xp_offset),
          state_version = public.player_progress.state_version + 1,
          updated_at = now()
        where student_id = v_target.id and course_id = v_pp.course_id;
      else
        update public.player_progress
        set student_id = v_target.id
        where student_id = v_google_stu.id and course_id = v_pp.course_id;
      end if;
    end loop;

    -- 6) Merge checkpoint grades
    insert into public.grades (
      checkpoint_id, class_id, course_id, student_id,
      first_score, best_on_time_score, best_late_score, effective_score,
      attempt_count, is_late, excused, first_submitted_at, last_submitted_at
    )
    select
      g.checkpoint_id, g.class_id, g.course_id, v_target.id,
      g.first_score, g.best_on_time_score, g.best_late_score, g.effective_score,
      g.attempt_count, g.is_late, g.excused, g.first_submitted_at, g.last_submitted_at
    from public.grades g
    where g.student_id = v_google_stu.id
    on conflict (checkpoint_id, student_id) do update set
      first_score = coalesce(public.grades.first_score, excluded.first_score),
      best_on_time_score = greatest(coalesce(public.grades.best_on_time_score, 0), coalesce(excluded.best_on_time_score, 0)),
      best_late_score = greatest(coalesce(public.grades.best_late_score, 0), coalesce(excluded.best_late_score, 0)),
      effective_score = greatest(coalesce(public.grades.effective_score, 0), coalesce(excluded.effective_score, 0)),
      attempt_count = public.grades.attempt_count + excluded.attempt_count,
      excused = (public.grades.excused or excluded.excused),
      updated_at = now();

    -- 7) Move active grants & audit rows, then remove the merged Google-only row
    update public.class_guest_grants set student_id = v_target.id where student_id = v_google_stu.id;
    update public.competitive_audit_log set student_id = v_target.id where student_id = v_google_stu.id;

    delete from public.students where id = v_google_stu.id;
  end if;

  -- Link auth_user_id onto the unified student row & reset lockout
  update public.students
  set auth_user_id = v_uid,
      failed_count = 0,
      locked_until = null,
      last_login_at = now()
  where id = v_target.id;

  -- Recompute authoritative League/XP/Mastery cache for every course this student has touched
  for v_cid in
    select distinct c_id from (
      select rc.course_id as c_id from public.reward_claims rc where rc.student_id = v_target.id
      union
      select pp.course_id as c_id from public.player_progress pp where pp.student_id = v_target.id
      union
      select cl.course_id as c_id from public.class_memberships cm join public.classes cl on cl.id = cm.class_id where cm.student_id = v_target.id and cm.active = true
    ) t
  loop
    perform private.refresh_student_course_metrics(v_target.id, v_cid, null);
  end loop;

  perform private.log_competitive_event(
    v_target.id, v_uid, null, 'account_linked', null, null, null, null,
    jsonb_build_object('merged_google_student', v_has_google_stu)
  );

  return jsonb_build_object(
    'ok', true,
    'linked', true,
    'merged', v_has_google_stu,
    'student_id', v_target.id,
    'student_no', v_target.student_no,
    'full_name', v_target.full_name,
    'has_google', true,
    'has_pin', true,
    'enrolled_courses', private.student_enrolled_courses(v_target.id),
    'review_courses', private.student_review_courses(v_target.id)
  );
end;
$$;

revoke all on function public.link_google_with_pin(text, text) from public, anon, authenticated;
grant execute on function public.link_google_with_pin(text, text) to authenticated;

-- 9e) verify_guest_grant & verify_session_token
create or replace function public.verify_guest_grant(p_guest_token text)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_tok text;
  v_hash text;
  v_row record;
  v_stu public.students%rowtype;
begin
  v_tok := btrim(coalesce(p_guest_token, ''));
  if length(v_tok) < 16 or length(v_tok) > 256 then
    return jsonb_build_object('ok', true, 'valid', false, 'reason', 'expired_or_invalid');
  end if;

  v_hash := pg_catalog.encode(extensions.digest(v_tok, 'sha256'), 'hex');

  select
    g.id,
    g.class_id,
    g.student_id,
    g.expires_at,
    c.course_id,
    c.course_key,
    c.display_name,
    c.academic_year
  into v_row
  from public.class_guest_grants g
  join public.classes c on c.id = g.class_id
  join public.courses co on co.id = c.course_id
  where g.token_hash = v_hash
    and g.revoked = false
    and g.expires_at > now()
    and c.active = true
    and co.active = true
  limit 1;

  if not found then
    return jsonb_build_object('ok', true, 'valid', false, 'reason', 'expired_or_invalid');
  end if;

  if v_row.student_id is not null then
    if not exists (
      select 1 from public.class_memberships cm
      where cm.class_id = v_row.class_id
        and cm.student_id = v_row.student_id
        and cm.active = true
    ) then
      return jsonb_build_object('ok', true, 'valid', false, 'reason', 'expired_or_invalid');
    end if;

    select * into v_stu from public.students where id = v_row.student_id;
  end if;

  update public.class_guest_grants
  set last_seen_at = now()
  where id = v_row.id;

  if v_row.student_id is not null then
    return jsonb_build_object(
      'ok', true,
      'valid', true,
      'roster', true,
      'class_id', v_row.class_id,
      'course_id', v_row.course_id,
      'course_key', v_row.course_key,
      'display_name', v_row.display_name,
      'academic_year', v_row.academic_year,
      'expires_at', v_row.expires_at,
      'student_id', v_stu.id,
      'student_no', v_stu.student_no,
      'full_name', v_stu.full_name,
      'has_google', (v_stu.auth_user_id is not null),
      'has_pin', (v_stu.pin_hash is not null),
      'enrolled_courses', private.student_enrolled_courses(v_stu.id),
      'review_courses', private.student_review_courses(v_stu.id)
    );
  end if;

  return jsonb_build_object(
    'ok', true,
    'valid', true,
    'roster', false,
    'class_id', v_row.class_id,
    'course_id', v_row.course_id,
    'course_key', v_row.course_key,
    'display_name', v_row.display_name,
    'academic_year', v_row.academic_year,
    'expires_at', v_row.expires_at,
    'student_id', null,
    'student_no', null,
    'full_name', null,
    'has_google', false,
    'has_pin', false,
    'enrolled_courses', jsonb_build_array(
      jsonb_build_object(
        'class_id', v_row.class_id,
        'course_id', v_row.course_id,
        'course_key', v_row.course_key,
        'display_name', v_row.display_name,
        'academic_year', v_row.academic_year
      )
    ),
    'review_courses', coalesce((
      select jsonb_agg(rg.target_course_id order by rg.target_course_id)
      from public.review_grants rg
      join public.courses tc on tc.id = rg.target_course_id
      where rg.class_id = v_row.class_id and rg.enabled = true and tc.active = true
    ), '[]'::jsonb)
  );
end;
$$;

revoke all on function public.verify_guest_grant(text) from public, anon, authenticated;
grant execute on function public.verify_guest_grant(text) to anon, authenticated;

create or replace function public.verify_session_token(p_guest_token text)
returns jsonb
language sql
security definer
set search_path = ''
as $$
  select public.verify_guest_grant(p_guest_token);
$$;

revoke all on function public.verify_session_token(text) from public, anon, authenticated;
grant execute on function public.verify_session_token(text) to anon, authenticated;

-- 9f) claim_guest_grant: upgrades anonymous preview pass ONLY (NEVER converts a PIN/roster session!)
create or replace function public.claim_guest_grant(p_guest_token text)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid uuid;
  v_tok text;
  v_hash text;
  v_row record;
  v_sid uuid;
begin
  v_uid := auth.uid();
  if v_uid is null then
    raise exception 'Authentication required';
  end if;

  v_tok := btrim(coalesce(p_guest_token, ''));
  if length(v_tok) < 16 or length(v_tok) > 256 then
    return jsonb_build_object('ok', false, 'error', 'Guest class pass is invalid or expired.');
  end if;

  v_hash := pg_catalog.encode(extensions.digest(v_tok, 'sha256'), 'hex');
  perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended('claim_gg:' || v_hash, 0));

  select
    g.id,
    g.class_id,
    g.claimed_by_user_id,
    c.course_id,
    c.course_key,
    c.display_name,
    c.academic_year,
    c.sign_in_method
  into v_row
  from public.class_guest_grants g
  join public.classes c on c.id = g.class_id
  where g.token_hash = v_hash
    and g.student_id is null
    and g.revoked = false
    and g.expires_at > now()
    and (g.claimed_by_user_id is null or g.claimed_by_user_id = v_uid)
    and c.active = true
    and c.sign_in_method in ('google', 'both')
  limit 1;

  if not found then
    return jsonb_build_object('ok', false, 'error', 'Guest class pass is invalid or expired.');
  end if;

  if not private.is_teacher() then
    v_sid := private.ensure_student_for_auth_user(v_uid);
    insert into public.class_memberships (class_id, student_id, role, active, joined_at)
    values (v_row.class_id, v_sid, 'student', true, now())
    on conflict (class_id, student_id) do update set
      active = true,
      updated_at = now();

    update public.class_guest_grants
    set claimed_by_user_id = v_uid,
        claimed_at = coalesce(claimed_at, now()),
        last_seen_at = now()
    where id = v_row.id;
  end if;

  return jsonb_build_object(
    'ok', true,
    'enrolled', true,
    'class_id', v_row.class_id,
    'course_id', v_row.course_id,
    'course_key', v_row.course_key,
    'display_name', v_row.display_name,
    'academic_year', v_row.academic_year
  );
end;
$$;

revoke all on function public.claim_guest_grant(text) from public, anon, authenticated;
grant execute on function public.claim_guest_grant(text) to authenticated;

-- 9g) get_my_class_status: returns caller's enrolled courses, review courses, & account link status
create or replace function public.get_my_class_status()
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid uuid;
  v_is_teacher boolean;
  v_has_active_classes boolean;
  v_classes jsonb := '[]'::jsonb;
  v_review jsonb := '[]'::jsonb;
  v_enrolled boolean := false;
  v_stu public.students%rowtype;
  v_has_stu boolean := false;
  v_teacher_name text := '';
begin
  v_uid := auth.uid();
  if v_uid is null then
    raise exception 'Authentication required';
  end if;

  v_is_teacher := private.is_teacher();
  select exists (select 1 from public.classes where active = true) into v_has_active_classes;

  if v_is_teacher then
    select left(btrim(coalesce(
      nullif(btrim(u.raw_user_meta_data ->> 'full_name'), ''),
      nullif(btrim(u.raw_user_meta_data ->> 'name'), ''),
      split_part(coalesce(u.email, ''), '@', 1),
      'Teacher'
    )), 120)
    into v_teacher_name
    from auth.users u
    where u.id = v_uid;

    select coalesce(
      jsonb_agg(
        jsonb_build_object(
          'class_id', c.id,
          'course_id', c.course_id,
          'course_key', c.course_key,
          'display_name', c.display_name,
          'academic_year', c.academic_year,
          'sign_in_method', c.sign_in_method,
          'role', 'teacher',
          'joined_at', c.created_at,
          'review_courses', coalesce((
            select jsonb_agg(rg.target_course_id order by rg.target_course_id)
            from public.review_grants rg
            where rg.class_id = c.id and rg.enabled = true
          ), '[]'::jsonb)
        )
        order by c.created_at asc
      ),
      '[]'::jsonb
    )
    into v_classes
    from public.classes c
    where c.active = true;

    return jsonb_build_object(
      'ok', true,
      'is_teacher', true,
      'enrolled', true,
      'enrollment_required', false,
      'student_id', null,
      'student_no', null,
      'full_name', coalesce(v_teacher_name, 'Teacher'),
      'has_google', true,
      'has_pin', false,
      'classes', v_classes,
      'enrolled_courses', v_classes,
      'review_courses', '[]'::jsonb
    );
  end if;

  select * into v_stu
  from public.students s
  where s.auth_user_id = v_uid;
  v_has_stu := found;

  if v_has_stu then
    v_classes := private.student_enrolled_courses(v_stu.id);
    v_review := private.student_review_courses(v_stu.id);
  end if;

  v_enrolled := (jsonb_array_length(v_classes) > 0);

  return jsonb_build_object(
    'ok', true,
    'is_teacher', false,
    'enrolled', v_enrolled,
    'enrollment_required', (v_has_active_classes and not v_enrolled),
    'student_id', case when v_has_stu then v_stu.id else null end,
    'student_no', case when v_has_stu then v_stu.student_no else null end,
    'full_name', case when v_has_stu then v_stu.full_name else '' end,
    'has_google', true,
    'has_pin', (v_has_stu and v_stu.pin_hash is not null),
    'classes', v_classes,
    'enrolled_courses', v_classes,
    'review_courses', v_review
  );
end;
$$;

revoke all on function public.get_my_class_status() from public, anon, authenticated;
grant execute on function public.get_my_class_status() to authenticated;

-- ---------------------------------------------------------------------------
-- 10) Course-Scoped Progress, Challenge Attempts, Rewards & Leaderboard RPCs
--     Work identically for BOTH Google and PIN students, strictly per course!
-- ---------------------------------------------------------------------------

-- 10a) load_course_progress
create or replace function public.load_course_progress(
  p_course_id text default 'cp1',
  p_guest_token text default null
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_caller record;
  v_access record;
  v_cid text;
  v_pp public.player_progress%rowtype;
  v_has_pp boolean := false;
  v_le public.league_evidence%rowtype;
  v_has_le boolean := false;
  v_state jsonb := null;
begin
  select * into v_caller from private.resolve_caller_student(p_guest_token);
  v_cid := lower(btrim(coalesce(nullif(p_course_id, ''), v_caller.token_course_id, 'cp1')));

  if v_caller.is_teacher then
    return jsonb_build_object(
      'ok', true, 'demo', true, 'course_id', v_cid, 'is_review', false,
      'state', null, 'state_version', 0, 'updated_at', null
    );
  end if;

  if v_caller.student_id is null then
    return jsonb_build_object('ok', false, 'code', 'CLASS_REQUIRED', 'error', 'Class pass is invalid or expired.');
  end if;

  select * into v_access from private.student_has_course_access(v_caller.student_id, v_cid);
  if not coalesce(v_access.allowed, false) then
    return jsonb_build_object('ok', false, 'code', 'COURSE_ACCESS_DENIED', 'error', 'You do not have access to this course.');
  end if;

  if v_caller.is_pin_session and p_guest_token is not null then
    update public.class_guest_grants
    set last_seen_at = now()
    where token_hash = pg_catalog.encode(extensions.digest(btrim(p_guest_token), 'sha256'), 'hex');
  end if;

  select * into v_pp
  from public.player_progress
  where student_id = v_caller.student_id and course_id = v_cid;
  v_has_pp := found;

  select * into v_le
  from public.league_evidence
  where student_id = v_caller.student_id and course_id = v_cid;
  v_has_le := found;

  if v_has_pp then
    v_state := v_pp.state;
    if v_has_le then
      v_state := coalesce(v_state, '{}'::jsonb) || jsonb_build_object(
        'xp', v_le.authoritative_xp,
        'level', v_le.authoritative_level,
        'leagueScore', v_le.league_score,
        'explorerRank', v_le.explorer_rank,
        'explorerTier', v_le.explorer_tier,
        'leagueBreakdown', v_le.league_breakdown
      );
    end if;
  end if;

  return jsonb_build_object(
    'ok', true,
    'course_id', v_cid,
    'class_id', v_access.class_id,
    'is_review', coalesce(v_access.is_review, false),
    'state', v_state,
    'state_version', case when v_has_pp then v_pp.state_version else null end,
    'updated_at', case when v_has_pp then v_pp.updated_at else null end,
    'authoritative_xp', case when v_has_le then v_le.authoritative_xp else 0 end,
    'total_xp', case when v_has_le then v_le.authoritative_xp else 0 end,
    'authoritative_level', case when v_has_le then v_le.authoritative_level else 1 end,
    'level', case when v_has_le then v_le.authoritative_level else 1 end,
    'legacy_xp_offset', case when v_has_pp then v_pp.legacy_xp_offset else 0 end,
    'league_score', case when v_has_le then v_le.league_score else 0 end,
    'explorer_rank', case when v_has_le then v_le.explorer_rank else 'Rookie' end,
    'explorer_tier', case when v_has_le then v_le.explorer_tier else 1 end,
    'league_breakdown', case when v_has_le then v_le.league_breakdown else '{}'::jsonb end,
    'breakdown', case when v_has_le then v_le.league_breakdown else '{}'::jsonb end
  );
end;
$$;

revoke all on function public.load_course_progress(text, text) from public, anon, authenticated;
grant execute on function public.load_course_progress(text, text) to anon, authenticated;

-- 10b) save_player_progress: sole write path to player_progress; strips client XP; course-isolated!
create or replace function public.save_player_progress(
  p_state jsonb,
  p_expected_version bigint default null,
  p_course_id text default 'cp1',
  p_guest_token text default null
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_caller record;
  v_access record;
  v_cid text;
  v_existing public.player_progress%rowtype;
  v_has_existing boolean := false;
  v_le public.league_evidence%rowtype;
  v_metrics jsonb;
  v_auth_xp integer;
  v_auth_level integer;
  v_legacy_xp integer;
  v_league_score integer;
  v_rank text;
  v_tier smallint;
  v_breakdown jsonb;
  v_week_xp integer := 0;
  v_clean_state jsonb;
  v_new_version bigint := 1;
  v_updated_at timestamptz;
begin
  select * into v_caller from private.resolve_caller_student(p_guest_token);

  if v_caller.is_teacher then
    return jsonb_build_object('ok', true, 'demo', true);
  end if;

  if v_caller.student_id is null then
    return jsonb_build_object('ok', false, 'code', 'CLASS_REQUIRED', 'error', 'Class pass is invalid or expired.');
  end if;

  v_cid := lower(btrim(coalesce(nullif(p_course_id, ''), v_caller.token_course_id, 'cp1')));

  select * into v_access from private.student_has_course_access(v_caller.student_id, v_cid);
  if not coalesce(v_access.allowed, false) then
    return jsonb_build_object('ok', false, 'code', 'COURSE_ACCESS_DENIED', 'error', 'You do not have access to this course.');
  end if;

  if p_state is null or jsonb_typeof(p_state) <> 'object' then
    return jsonb_build_object('ok', false, 'error', 'Progress must be a JSON object.');
  end if;

  if pg_catalog.pg_column_size(p_state) > 524288 then
    return jsonb_build_object('ok', false, 'error', 'Progress payload exceeds 512 KB size limit', 'code', 'PAYLOAD_TOO_LARGE');
  end if;

  perform pg_catalog.pg_advisory_xact_lock(
    pg_catalog.hashtextextended('pq_stu_course:' || v_caller.student_id::text || ':' || v_cid, 0)
  );

  select * into v_existing
  from public.player_progress pp
  where pp.student_id = v_caller.student_id and pp.course_id = v_cid;
  v_has_existing := found;

  if v_has_existing and p_expected_version is not null and v_existing.state_version <> p_expected_version then
    select * into v_le
    from public.league_evidence
    where student_id = v_caller.student_id and course_id = v_cid;

    return jsonb_build_object(
      'ok', false,
      'code', 'VERSION_CONFLICT',
      'error', 'Progress was updated in another tab or device.',
      'course_id', v_cid,
      'server_state', v_existing.state,
      'state_version', v_existing.state_version,
      'authoritative_xp', coalesce(v_le.authoritative_xp, 0),
      'total_xp', coalesce(v_le.authoritative_xp, 0),
      'authoritative_level', coalesce(v_le.authoritative_level, 1),
      'level', coalesce(v_le.authoritative_level, 1),
      'legacy_xp_offset', v_existing.legacy_xp_offset,
      'league_score', coalesce(v_le.league_score, 0),
      'explorer_rank', coalesce(v_le.explorer_rank, 'Rookie'),
      'explorer_tier', coalesce(v_le.explorer_tier, 1),
      'league_breakdown', coalesce(v_le.league_breakdown, '{}'::jsonb),
      'breakdown', coalesce(v_le.league_breakdown, '{}'::jsonb)
    );
  end if;

  v_metrics := private.compute_student_course_metrics(v_caller.student_id, v_cid);
  v_auth_xp := coalesce((v_metrics ->> 'authoritative_xp')::integer, 0);
  v_auth_level := coalesce((v_metrics ->> 'authoritative_level')::integer, 1);
  v_legacy_xp := coalesce((v_metrics ->> 'legacy_xp_offset')::integer, 0);
  v_league_score := coalesce((v_metrics ->> 'league_score')::integer, 0);
  v_rank := coalesce(v_metrics ->> 'explorer_rank', 'Rookie');
  v_tier := coalesce((v_metrics ->> 'explorer_tier')::smallint, 1);
  v_breakdown := coalesce(v_metrics -> 'breakdown', '{}'::jsonb);

  select coalesce(sum(rc.awarded_xp), 0)::integer
  into v_week_xp
  from public.reward_claims rc
  where rc.student_id = v_caller.student_id
    and rc.course_id = v_cid
    and to_char(rc.awarded_at at time zone 'UTC', 'IYYY-"W"IW') = to_char(now() at time zone 'UTC', 'IYYY-"W"IW');

  -- Strip client-writable XP / Level / League / creditedIds and inject server truth
  v_clean_state := p_state
    - 'xp' - 'level' - 'creditedIds' - 'leagueScore' - 'explorerRank' - 'explorerTier' - 'leagueBreakdown';

  if jsonb_typeof(v_clean_state -> 'week') = 'object' then
    v_clean_state := jsonb_set(v_clean_state, '{week,xp}', to_jsonb(v_week_xp), true);
  end if;

  v_clean_state := v_clean_state || jsonb_build_object(
    'xp', v_auth_xp,
    'level', v_auth_level,
    'leagueScore', v_league_score,
    'explorerRank', v_rank,
    'explorerTier', v_tier,
    'leagueBreakdown', v_breakdown
  );

  if pg_catalog.pg_column_size(v_clean_state) > 524288 then
    return jsonb_build_object('ok', false, 'error', 'Progress payload exceeds 512 KB size limit', 'code', 'PAYLOAD_TOO_LARGE');
  end if;

  if not v_has_existing then
    insert into public.player_progress (student_id, course_id, class_id, state, legacy_xp_offset, state_version)
    values (v_caller.student_id, v_cid, v_access.class_id, v_clean_state, v_legacy_xp, 1)
    returning state_version, updated_at into v_new_version, v_updated_at;
  else
    update public.player_progress
    set
      class_id = coalesce(v_access.class_id, public.player_progress.class_id),
      state = v_clean_state,
      state_version = public.player_progress.state_version + 1,
      updated_at = now()
    where student_id = v_caller.student_id and course_id = v_cid
    returning state_version, updated_at into v_new_version, v_updated_at;
  end if;

  -- Ensure league_evidence stays materialized for this course
  insert into public.league_evidence (
    student_id, course_id, class_id, authoritative_xp, authoritative_level,
    league_score, explorer_rank, explorer_tier,
    weeks_covered, strong_topics, mastered_topics, bosses_defeated, league_breakdown
  )
  values (
    v_caller.student_id, v_cid, v_access.class_id, v_auth_xp, v_auth_level,
    v_league_score, v_rank, v_tier,
    coalesce((v_metrics ->> 'weeks_covered')::integer, 0),
    coalesce((v_metrics ->> 'strong_topics')::integer, 0),
    coalesce((v_metrics ->> 'mastered_topics')::integer, 0),
    coalesce((v_metrics ->> 'bosses_defeated')::integer, 0),
    v_breakdown
  )
  on conflict (student_id, course_id) do update set
    class_id = coalesce(excluded.class_id, public.league_evidence.class_id),
    authoritative_xp = excluded.authoritative_xp,
    authoritative_level = excluded.authoritative_level,
    league_score = excluded.league_score,
    explorer_rank = excluded.explorer_rank,
    explorer_tier = excluded.explorer_tier,
    weeks_covered = excluded.weeks_covered,
    strong_topics = excluded.strong_topics,
    mastered_topics = excluded.mastered_topics,
    bosses_defeated = excluded.bosses_defeated,
    league_breakdown = excluded.league_breakdown,
    updated_at = now();

  return jsonb_build_object(
    'ok', true,
    'course_id', v_cid,
    'state_version', v_new_version,
    'updated_at', v_updated_at,
    'authoritative_xp', v_auth_xp,
    'total_xp', v_auth_xp,
    'authoritative_level', v_auth_level,
    'level', v_auth_level,
    'legacy_xp_offset', v_legacy_xp,
    'league_score', v_league_score,
    'explorer_rank', v_rank,
    'explorer_tier', v_tier,
    'league_breakdown', v_breakdown,
    'breakdown', v_breakdown
  );
end;
$$;

revoke all on function public.save_player_progress(jsonb, bigint, text, text) from public, anon, authenticated;
grant execute on function public.save_player_progress(jsonb, bigint, text, text) to anon, authenticated;

-- 10c) Backward-compatible roster_get_progress / roster_save_progress wrappers
create or replace function public.roster_get_progress(
  p_guest_token text,
  p_course_key text default null
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_cid text;
begin
  v_cid := nullif(lower(btrim(coalesce(p_course_key, ''))), '');
  return public.load_course_progress(v_cid, p_guest_token);
end;
$$;

revoke all on function public.roster_get_progress(text, text) from public, anon, authenticated;
grant execute on function public.roster_get_progress(text, text) to anon, authenticated;

create or replace function public.roster_save_progress(
  p_guest_token text,
  p_state jsonb,
  p_course_key text default null
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_cid text;
begin
  v_cid := nullif(lower(btrim(coalesce(p_course_key, ''))), '');
  return public.save_player_progress(p_state, null, v_cid, p_guest_token);
end;
$$;

revoke all on function public.roster_save_progress(text, jsonb, text) from public, anon, authenticated;
grant execute on function public.roster_save_progress(text, jsonb, text) to anon, authenticated;

-- 10d) start_challenge_attempt (course-aware; works for BOTH Google & PIN students)
create or replace function public.start_challenge_attempt(
  p_activity_id text,
  p_activity_family text,
  p_variant_id text default null,
  p_ttl_seconds integer default 3600,
  p_metadata jsonb default '{}'::jsonb,
  p_course_id text default 'cp1',
  p_guest_token text default null
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_caller record;
  v_access record;
  v_cid text;
  v_rl_bucket text;
  v_family text;
  v_activity_id text;
  v_variant_id text;
  v_ttl integer;
  v_meta jsonb;
  v_nonce text;
  v_issued_at timestamptz;
  v_expires_at timestamptz;
  v_attempt_id uuid;
  v_utc_day text;
  v_iso_week text;
  v_boss_slug text;
begin
  select * into v_caller from private.resolve_caller_student(p_guest_token);

  if v_caller.is_teacher then
    return jsonb_build_object('ok', true, 'demo', true);
  end if;

  if v_caller.student_id is null then
    return jsonb_build_object('ok', false, 'error', 'Class enrollment required', 'code', 'CLASS_REQUIRED');
  end if;

  v_cid := lower(btrim(coalesce(nullif(p_course_id, ''), v_caller.token_course_id, 'cp1')));
  select * into v_access from private.student_has_course_access(v_caller.student_id, v_cid);
  if not coalesce(v_access.allowed, false) then
    return jsonb_build_object('ok', false, 'error', 'You do not have access to this course.', 'code', 'COURSE_ACCESS_DENIED');
  end if;

  v_rl_bucket := 'start_attempt:stu:' || v_caller.student_id::text;
  if not private.check_rpc_rate_limit(v_rl_bucket, 60, 60, 60) then
    perform private.log_competitive_event(
      v_caller.student_id, v_caller.auth_user_id, v_cid, 'rate_limited', p_activity_id, p_activity_family, null, null,
      jsonb_build_object('rpc', 'start_challenge_attempt')
    );
    return jsonb_build_object(
      'ok', false, 'code', 'RATE_LIMITED',
      'error', 'Too many attempt starts in a short time. Please wait a moment.',
      'retry_after_sec', private.rpc_rate_limit_retry_after(v_rl_bucket)
    );
  end if;

  v_family := lower(btrim(coalesce(p_activity_family, '')));
  if v_family not in (
    'code', 'quiz', 'bug', 'codebots', 'decompose', 'parsons', 'explain',
    'arena_duel', 'bugbot', 'professor', 'golf', 'escape',
    'output_race', 'detective', 'daily_bite', 'drill',
    'boss_defeat', 'boss_raid', 'mock_final', 'sensor_project', 'class_battle',
    'algo_arena', 'trace', 'measure', 'checkpoint', 'diagnostic', 'project'
  ) then
    return jsonb_build_object('ok', false, 'error', 'Invalid activity family');
  end if;

  v_activity_id := private.canonicalize_activity_id(p_activity_id);
  if length(v_activity_id) = 0 or length(v_activity_id) > 120 then
    return jsonb_build_object('ok', false, 'error', 'Invalid activity id');
  end if;

  v_utc_day := to_char(now() at time zone 'UTC', 'YYYY-MM-DD');
  v_iso_week := to_char(now() at time zone 'UTC', 'IYYY-"W"IW');

  if v_family = 'explain' and v_activity_id not like '%:why' and exists (
    select 1 from public.teacher_answer_keys tak
    where tak.item_id = v_activity_id || ':why' and tak.kind = 'explain'
  ) then
    v_activity_id := left(v_activity_id || ':why', 120);
  elsif v_family = 'boss_defeat' then
    v_boss_slug := lower(btrim(regexp_replace(v_activity_id, '^boss:', '')));
    v_activity_id := left('boss:' || v_boss_slug, 120);
  elsif v_family = 'mock_final' then v_activity_id := 'mock_final:' || v_iso_week;
  elsif v_family = 'daily_bite' then v_activity_id := 'daily:' || v_utc_day;
  elsif v_family = 'output_race' then v_activity_id := 'race:' || v_utc_day;
  elsif v_family = 'detective' then v_activity_id := 'det:' || v_utc_day;
  elsif v_family = 'arena_duel' then v_activity_id := 'duel:' || v_utc_day;
  elsif v_family = 'boss_raid' then v_activity_id := 'raid:' || v_utc_day;
  end if;

  v_variant_id := nullif(left(btrim(coalesce(p_variant_id, '')), 120), '');
  v_ttl := greatest(60, least(7200, coalesce(p_ttl_seconds, 3600)));
  v_meta := case when p_metadata is not null and jsonb_typeof(p_metadata) = 'object' then p_metadata else '{}'::jsonb end;
  v_meta := v_meta - 'xp' - 'awarded_xp' - 'completed_in' - 'elapsed_ms' - 'inTime' - 'speed_bonus';
  if pg_catalog.pg_column_size(v_meta) > 4096 then
    return jsonb_build_object('ok', false, 'error', 'Metadata exceeds 4 KB limit');
  end if;

  perform pg_catalog.pg_advisory_xact_lock(
    pg_catalog.hashtextextended('pq_stu_course:' || v_caller.student_id::text || ':' || v_cid, 0)
  );

  if v_family = 'mock_final' then
    update public.challenge_attempts
    set finalized = true, finalized_at = now(),
        metadata = case
          when pg_catalog.pg_column_size(coalesce(metadata, '{}'::jsonb) || '{"superseded":true}'::jsonb) <= 4096
          then coalesce(metadata, '{}'::jsonb) || '{"superseded":true}'::jsonb
          else metadata
        end
    where student_id = v_caller.student_id
      and course_id = v_cid
      and activity_family = 'mock_final'
      and finalized = false;
  end if;

  v_nonce := pg_catalog.encode(extensions.gen_random_bytes(16), 'hex');
  v_issued_at := now();
  v_expires_at := v_issued_at + make_interval(secs => v_ttl);

  insert into public.challenge_attempts (
    student_id, course_id, class_id, activity_id, activity_family, variant_id,
    nonce, issued_at, expires_at, metadata
  )
  values (
    v_caller.student_id, v_cid, v_access.class_id, v_activity_id, v_family, v_variant_id,
    v_nonce, v_issued_at, v_expires_at, v_meta
  )
  returning id into v_attempt_id;

  if v_family = 'mock_final' then
    perform private.log_competitive_event(
      v_caller.student_id, v_caller.auth_user_id, v_cid, 'mock_final_started', v_activity_id, 'mock_final', v_attempt_id, null,
      jsonb_strip_nulls(jsonb_build_object('variant_id', v_variant_id, 'ttl_seconds', v_ttl))
    );
  end if;

  return jsonb_build_object(
    'ok', true,
    'course_id', v_cid,
    'attempt_id', v_attempt_id,
    'nonce', v_nonce,
    'activity_id', v_activity_id,
    'activity_family', v_family,
    'variant_id', v_variant_id,
    'issued_at', v_issued_at,
    'expires_at', v_expires_at
  );
end;
$$;

revoke all on function public.start_challenge_attempt(text, text, text, integer, jsonb, text, text) from public, anon, authenticated;
grant execute on function public.start_challenge_attempt(text, text, text, integer, jsonb, text, text) to anon, authenticated;

-- 10e) claim_activity_reward (course-aware; works for BOTH Google & PIN students)
create or replace function public.claim_activity_reward(
  p_activity_id text,
  p_activity_family text,
  p_reward_type text default 'first_solve',
  p_week smallint default 1,
  p_topic text default null,
  p_mode text default 'campaign',
  p_difficulty smallint default 1,
  p_metadata jsonb default '{}'::jsonb,
  p_reward_version integer default 1,
  p_attempt_id uuid default null,
  p_attempt_nonce text default null,
  p_course_id text default 'cp1',
  p_class_id uuid default null,
  p_guest_token text default null
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_caller record;
  v_access record;
  v_cid text;
  v_item_course text;
  v_class_id uuid;
  v_family text;
  v_reward_type text;
  v_version integer;
  v_diff smallint;
  v_mode text;
  v_meta jsonb;
  v_activity_id text;
  v_utc_day text;
  v_iso_week text;
  v_week smallint;
  v_topic text;
  v_tag text;
  v_boss_slug text;
  v_daily_cnt integer := 0;
  v_awarded_xp integer := 0;
  v_rows integer := 0;
  v_awarded boolean := false;
  v_metrics jsonb;
  v_tak record;
  v_act record;
  v_step_diff text;
  v_rl_min text;
  v_rl_hr text;
  v_rl_min_ok boolean;
  v_rl_hr_ok boolean;
  v_retry_sec integer;
  v_has_attempt_input boolean := false;
  v_attempt public.challenge_attempts%rowtype;
  v_duration_ms integer := null;
begin
  select * into v_caller from private.resolve_caller_student(p_guest_token);

  if v_caller.is_teacher then
    return jsonb_build_object(
      'ok', true, 'demo', true, 'awarded', false, 'already_claimed', false, 'awarded_xp', 0,
      'total_xp', 0, 'authoritative_xp', 0, 'level', 1, 'league_score', 0,
      'explorer_rank', 'Rookie', 'explorer_tier', 1, 'breakdown', '{}'::jsonb
    );
  end if;

  if v_caller.student_id is null then
    return jsonb_build_object('ok', false, 'error', 'Class enrollment required', 'code', 'CLASS_REQUIRED');
  end if;

  v_rl_min := 'claim_min:stu:' || v_caller.student_id::text;
  v_rl_hr := 'claim_hr:stu:' || v_caller.student_id::text;
  v_rl_min_ok := private.check_rpc_rate_limit(v_rl_min, 60, 30, 60);
  v_rl_hr_ok := private.check_rpc_rate_limit(v_rl_hr, 3600, 180, 120);
  if (not v_rl_min_ok) or (not v_rl_hr_ok) then
    v_retry_sec := greatest(
      case when not v_rl_min_ok then private.rpc_rate_limit_retry_after(v_rl_min) else 0 end,
      case when not v_rl_hr_ok then private.rpc_rate_limit_retry_after(v_rl_hr) else 0 end,
      1
    );
    perform private.log_competitive_event(
      v_caller.student_id, v_caller.auth_user_id, p_course_id, 'rate_limited', p_activity_id, p_activity_family, p_attempt_id, null,
      jsonb_build_object('rpc', 'claim_activity_reward', 'retry_after_sec', v_retry_sec)
    );
    return jsonb_build_object(
      'ok', false, 'code', 'RATE_LIMITED',
      'error', 'Too many reward claims in a short time. Please wait a moment and try again.',
      'awarded', false, 'awarded_xp', 0, 'retry_after_sec', v_retry_sec
    );
  end if;

  v_family := lower(btrim(coalesce(p_activity_family, '')));
  if v_family not in (
    'code', 'quiz', 'bug', 'codebots', 'decompose', 'parsons', 'explain',
    'arena_duel', 'bugbot', 'professor', 'golf', 'escape',
    'output_race', 'detective', 'daily_bite', 'drill',
    'boss_defeat', 'boss_raid', 'mock_final', 'sensor_project', 'class_battle',
    'algo_arena', 'trace', 'measure', 'checkpoint', 'diagnostic', 'project'
  ) then
    return jsonb_build_object('ok', false, 'error', 'Invalid activity family');
  end if;

  v_reward_type := lower(btrim(coalesce(p_reward_type, 'first_solve')));
  if v_reward_type = 'legacy_backfill' or v_reward_type not in (
    'first_solve', 'first_no_hint', 'first_harder_variant', 'first_transfer',
    'star_2', 'star_3',
    'golf_shortest', 'golf_readable', 'golf_fastest', 'golf_elegant',
    'escape_clue', 'escape_door',
    'boss_defeat', 'boss_raid_daily',
    'daily_bite', 'race_daily', 'detective_daily', 'drill_daily',
    'duel_win_1', 'duel_win_2',
    'mock_final_run', 'class_battle_round', 'explain_why',
    'checkpoint_complete', 'diagnostic_complete'
  ) then
    return jsonb_build_object('ok', false, 'error', 'Invalid reward type');
  end if;

  v_version := greatest(1, coalesce(p_reward_version, 1));
  v_diff := greatest(1, least(4, coalesce(p_difficulty, 1)))::smallint;
  v_mode := left(coalesce(nullif(btrim(p_mode), ''), 'campaign'), 40);
  v_meta := case when p_metadata is not null and jsonb_typeof(p_metadata) = 'object' then p_metadata else '{}'::jsonb end;
  v_meta := v_meta
    - 'xp' - 'awarded_xp' - 'awardedXp' - 'total_xp' - 'authoritative_xp'
    - 'completed_in' - 'completedIn' - 'elapsed_ms' - 'elapsedMs'
    - 'inTime' - 'in_time' - 'speed_bonus' - 'speedBonus';
  if pg_catalog.pg_column_size(v_meta) > 4096 then
    return jsonb_build_object('ok', false, 'error', 'Metadata exceeds 4 KB limit');
  end if;

  v_activity_id := private.canonicalize_activity_id(p_activity_id);
  if length(v_activity_id) = 0 or length(v_activity_id) > 120 then
    return jsonb_build_object('ok', false, 'error', 'Invalid activity id');
  end if;

  if v_family = 'explain' and v_activity_id not like '%:why' and exists (
    select 1 from public.teacher_answer_keys tak
    where tak.item_id = v_activity_id || ':why' and tak.kind = 'explain'
  ) then
    v_activity_id := left(v_activity_id || ':why', 120);
  end if;

  -- Authoritatively resolve course_id from catalog/vault/cases if item exists, else p_course_id
  select coalesce(
    (select act.course_id from public.activities act where act.id = v_activity_id limit 1),
    (select tak.course_id from public.teacher_answer_keys tak where tak.item_id in (v_activity_id, regexp_replace(v_activity_id, ':why$', '')) limit 1),
    (select gc.course_id from public.grader_cases gc where gc.item_id = v_activity_id limit 1)
  ) into v_item_course;

  v_cid := lower(btrim(coalesce(nullif(v_item_course, ''), nullif(p_course_id, ''), v_caller.token_course_id, 'cp1')));

  select * into v_access from private.student_has_course_access(v_caller.student_id, v_cid);
  if not coalesce(v_access.allowed, false) then
    return jsonb_build_object('ok', false, 'error', 'You do not have access to this course.', 'code', 'COURSE_ACCESS_DENIED');
  end if;

  -- Validate optional p_class_id belongs to this student and course
  if p_class_id is not null and exists (
    select 1 from public.class_memberships cm
    join public.classes c on c.id = cm.class_id
    where cm.student_id = v_caller.student_id
      and cm.class_id = p_class_id
      and cm.active = true
      and c.active = true
      and c.course_id = v_cid
  ) then
    v_class_id := p_class_id;
  else
    v_class_id := v_access.class_id;
  end if;

  perform pg_catalog.pg_advisory_xact_lock(
    pg_catalog.hashtextextended('pq_stu_course:' || v_caller.student_id::text || ':' || v_cid, 0)
  );

  v_utc_day := to_char(now() at time zone 'UTC', 'YYYY-MM-DD');
  v_iso_week := to_char(now() at time zone 'UTC', 'IYYY-"W"IW');

  -- Enforce canonical UTC-day / ISO-week keys & daily caps per course
  if v_family = 'daily_bite' or v_reward_type = 'daily_bite' then
    v_family := 'daily_bite'; v_reward_type := 'daily_bite'; v_activity_id := 'daily:' || v_utc_day;
  elsif v_family = 'output_race' or v_reward_type = 'race_daily' then
    v_family := 'output_race'; v_reward_type := 'race_daily'; v_activity_id := 'race:' || v_utc_day;
  elsif v_family = 'detective' or v_reward_type = 'detective_daily' then
    v_family := 'detective'; v_reward_type := 'detective_daily'; v_activity_id := 'det:' || v_utc_day;
  elsif v_family = 'drill' or v_reward_type = 'drill_daily' then
    v_family := 'drill'; v_reward_type := 'drill_daily';
    v_tag := lower(regexp_replace(
      coalesce(nullif(split_part(regexp_replace(v_activity_id, '^drill:', ''), ':', 1), ''), nullif(btrim(coalesce(p_topic, '')), ''), 'general'),
      '[^a-z0-9_-]', '', 'g'
    ));
    v_activity_id := 'drill:' || left(coalesce(nullif(v_tag, ''), 'general'), 40) || ':' || v_utc_day;
    select count(*)::integer into v_daily_cnt
    from public.reward_claims rc
    where rc.student_id = v_caller.student_id and rc.course_id = v_cid
      and rc.reward_type = 'drill_daily'
      and (rc.awarded_at at time zone 'UTC')::date = (now() at time zone 'UTC')::date;
    if v_daily_cnt >= 2 then
      perform private.log_competitive_event(v_caller.student_id, v_caller.auth_user_id, v_cid, 'duplicate_rejected', v_activity_id, v_family, p_attempt_id, null, jsonb_build_object('reason', 'daily_cap'));
      v_metrics := private.compute_student_course_metrics(v_caller.student_id, v_cid);
      return jsonb_build_object(
        'ok', true, 'course_id', v_cid, 'awarded', false, 'already_claimed', true, 'cap_reached', true, 'awarded_xp', 0,
        'total_xp', (v_metrics ->> 'authoritative_xp')::integer, 'authoritative_xp', (v_metrics ->> 'authoritative_xp')::integer,
        'legacy_xp_offset', (v_metrics ->> 'legacy_xp_offset')::integer, 'level', (v_metrics ->> 'authoritative_level')::integer,
        'league_score', (v_metrics ->> 'league_score')::integer, 'explorer_rank', v_metrics ->> 'explorer_rank',
        'explorer_tier', (v_metrics ->> 'explorer_tier')::smallint, 'breakdown', v_metrics -> 'breakdown'
      );
    end if;
  elsif v_family = 'arena_duel' or v_reward_type in ('duel_win_1', 'duel_win_2') then
    v_family := 'arena_duel';
    v_activity_id := 'duel:' || v_utc_day;
    if not exists (
      select 1 from public.reward_claims rc
      where rc.student_id = v_caller.student_id and rc.course_id = v_cid
        and rc.activity_id = v_activity_id and rc.reward_type = 'duel_win_1' and rc.reward_version = v_version
    ) then
      v_reward_type := 'duel_win_1';
    elsif not exists (
      select 1 from public.reward_claims rc
      where rc.student_id = v_caller.student_id and rc.course_id = v_cid
        and rc.activity_id = v_activity_id and rc.reward_type = 'duel_win_2' and rc.reward_version = v_version
    ) then
      v_reward_type := 'duel_win_2';
    else
      perform private.log_competitive_event(v_caller.student_id, v_caller.auth_user_id, v_cid, 'duplicate_rejected', v_activity_id, v_family, p_attempt_id, null, jsonb_build_object('reason', 'daily_cap'));
      v_metrics := private.compute_student_course_metrics(v_caller.student_id, v_cid);
      return jsonb_build_object(
        'ok', true, 'course_id', v_cid, 'awarded', false, 'already_claimed', true, 'cap_reached', true, 'awarded_xp', 0,
        'total_xp', (v_metrics ->> 'authoritative_xp')::integer, 'authoritative_xp', (v_metrics ->> 'authoritative_xp')::integer,
        'legacy_xp_offset', (v_metrics ->> 'legacy_xp_offset')::integer, 'level', (v_metrics ->> 'authoritative_level')::integer,
        'league_score', (v_metrics ->> 'league_score')::integer, 'explorer_rank', v_metrics ->> 'explorer_rank',
        'explorer_tier', (v_metrics ->> 'explorer_tier')::smallint, 'breakdown', v_metrics -> 'breakdown'
      );
    end if;
  elsif v_family = 'boss_defeat' or v_reward_type = 'boss_defeat' then
    v_family := 'boss_defeat'; v_reward_type := 'boss_defeat';
    v_boss_slug := lower(btrim(regexp_replace(v_activity_id, '^boss:', '')));
    if v_cid = 'cp1' and v_boss_slug not in (
      'slime', 'dragon', 'loop', 'wizard', 'kraken', 'hydra', 'keeper', 'guardian',
      'boss-midterm', 'boss-loops', 'boss-data', 'boss-funcs', 'boss-errors', 'boss-sensor'
    ) then
      return jsonb_build_object('ok', false, 'error', 'Unknown boss identifier');
    elsif v_boss_slug !~ '^[a-z0-9][a-z0-9_-]{1,48}$' then
      return jsonb_build_object('ok', false, 'error', 'Invalid boss identifier');
    end if;
    v_activity_id := 'boss:' || v_boss_slug;
  elsif v_family = 'boss_raid' or v_reward_type = 'boss_raid_daily' then
    v_family := 'boss_raid'; v_reward_type := 'boss_raid_daily';
    v_boss_slug := lower(btrim(coalesce(nullif(v_meta ->> 'boss_id', ''), nullif(split_part(regexp_replace(v_activity_id, '^(?:raid|boss):', ''), ':', 1), ''), '')));
    if v_boss_slug <> '' and exists (
      select 1 from public.reward_claims rc
      where rc.student_id = v_caller.student_id and rc.course_id = v_cid
        and rc.activity_family = 'boss_defeat'
        and rc.activity_id in ('boss:' || v_boss_slug, v_boss_slug)
    ) then
      perform private.log_competitive_event(v_caller.student_id, v_caller.auth_user_id, v_cid, 'duplicate_rejected', v_activity_id, v_family, p_attempt_id, null, jsonb_build_object('reason', 'boss_already_defeated'));
      v_metrics := private.compute_student_course_metrics(v_caller.student_id, v_cid);
      return jsonb_build_object(
        'ok', true, 'course_id', v_cid, 'awarded', false, 'already_claimed', true, 'reason', 'boss_already_defeated', 'awarded_xp', 0,
        'total_xp', (v_metrics ->> 'authoritative_xp')::integer, 'authoritative_xp', (v_metrics ->> 'authoritative_xp')::integer,
        'legacy_xp_offset', (v_metrics ->> 'legacy_xp_offset')::integer, 'level', (v_metrics ->> 'authoritative_level')::integer,
        'league_score', (v_metrics ->> 'league_score')::integer, 'explorer_rank', v_metrics ->> 'explorer_rank',
        'explorer_tier', (v_metrics ->> 'explorer_tier')::smallint, 'breakdown', v_metrics -> 'breakdown'
      );
    end if;
    v_activity_id := 'raid:' || v_utc_day;
  elsif v_family = 'mock_final' or v_reward_type = 'mock_final_run' then
    v_family := 'mock_final'; v_reward_type := 'mock_final_run';
    if coalesce(v_meta ->> 'graded_count', '') ~ '^\d+$' and (v_meta ->> 'graded_count')::integer < 10 then
      v_metrics := private.compute_student_course_metrics(v_caller.student_id, v_cid);
      return jsonb_build_object(
        'ok', true, 'course_id', v_cid, 'awarded', false, 'already_claimed', false, 'reason', 'min_items_not_met', 'awarded_xp', 0,
        'total_xp', (v_metrics ->> 'authoritative_xp')::integer, 'authoritative_xp', (v_metrics ->> 'authoritative_xp')::integer,
        'legacy_xp_offset', (v_metrics ->> 'legacy_xp_offset')::integer, 'level', (v_metrics ->> 'authoritative_level')::integer,
        'league_score', (v_metrics ->> 'league_score')::integer, 'explorer_rank', v_metrics ->> 'explorer_rank',
        'explorer_tier', (v_metrics ->> 'explorer_tier')::smallint, 'breakdown', v_metrics -> 'breakdown'
      );
    end if;
    v_activity_id := 'mock_final:' || v_iso_week;
  elsif v_family = 'class_battle' or v_reward_type = 'class_battle_round' then
    v_family := 'class_battle'; v_reward_type := 'class_battle_round';
    if v_activity_id !~* '^battle:' then v_activity_id := 'battle:' || upper(v_activity_id);
    else v_activity_id := 'battle:' || upper(substring(v_activity_id from 8));
    end if;
    v_activity_id := left(v_activity_id, 120);
    select count(*)::integer into v_daily_cnt
    from public.reward_claims rc
    where rc.student_id = v_caller.student_id and rc.course_id = v_cid
      and rc.reward_type = 'class_battle_round'
      and (rc.awarded_at at time zone 'UTC')::date = (now() at time zone 'UTC')::date;
    if v_daily_cnt >= 10 then
      perform private.log_competitive_event(v_caller.student_id, v_caller.auth_user_id, v_cid, 'duplicate_rejected', v_activity_id, v_family, p_attempt_id, null, jsonb_build_object('reason', 'daily_cap'));
      v_metrics := private.compute_student_course_metrics(v_caller.student_id, v_cid);
      return jsonb_build_object(
        'ok', true, 'course_id', v_cid, 'awarded', false, 'already_claimed', true, 'cap_reached', true, 'awarded_xp', 0,
        'total_xp', (v_metrics ->> 'authoritative_xp')::integer, 'authoritative_xp', (v_metrics ->> 'authoritative_xp')::integer,
        'legacy_xp_offset', (v_metrics ->> 'legacy_xp_offset')::integer, 'level', (v_metrics ->> 'authoritative_level')::integer,
        'league_score', (v_metrics ->> 'league_score')::integer, 'explorer_rank', v_metrics ->> 'explorer_rank',
        'explorer_tier', (v_metrics ->> 'explorer_tier')::smallint, 'breakdown', v_metrics -> 'breakdown'
      );
    end if;
  end if;

  -- Server-issued challenge attempt & nonce validation
  v_has_attempt_input := (p_attempt_id is not null) or (p_attempt_nonce is not null and btrim(p_attempt_nonce) <> '');
  if v_has_attempt_input then
    if p_attempt_id is null or p_attempt_nonce is null or btrim(p_attempt_nonce) = '' then
      perform private.log_competitive_event(v_caller.student_id, v_caller.auth_user_id, v_cid, 'invalid_attempt', v_activity_id, v_family, p_attempt_id, null, jsonb_build_object('reason', 'missing_id_or_nonce'));
      return jsonb_build_object('ok', false, 'code', 'INVALID_ATTEMPT', 'error', 'Invalid challenge attempt or nonce.', 'awarded', false, 'awarded_xp', 0);
    end if;

    select * into v_attempt
    from public.challenge_attempts ca
    where ca.id = p_attempt_id
      and ca.student_id = v_caller.student_id
      and ca.course_id = v_cid
    for update;

    if not found
       or v_attempt.nonce <> btrim(p_attempt_nonce)
       or not (
         v_attempt.activity_id = v_activity_id
         or (v_attempt.activity_family = v_family and v_family in ('daily_bite', 'output_race', 'detective', 'drill', 'arena_duel', 'boss_raid', 'mock_final', 'class_battle'))
       ) then
      perform private.log_competitive_event(v_caller.student_id, v_caller.auth_user_id, v_cid, 'invalid_attempt', v_activity_id, v_family, p_attempt_id, null, jsonb_build_object('reason', 'mismatch_or_missing'));
      return jsonb_build_object('ok', false, 'code', 'INVALID_ATTEMPT', 'error', 'Invalid challenge attempt or nonce.', 'awarded', false, 'awarded_xp', 0);
    end if;

    if v_attempt.finalized then
      perform private.log_competitive_event(v_caller.student_id, v_caller.auth_user_id, v_cid, 'attempt_replayed', v_activity_id, v_family, v_attempt.id, v_attempt.duration_ms, jsonb_build_object('reward_type', v_reward_type));
      return jsonb_build_object('ok', false, 'code', 'ATTEMPT_ALREADY_FINALIZED', 'error', 'This challenge attempt was already submitted.', 'awarded', false, 'awarded_xp', 0);
    end if;

    if now() > v_attempt.expires_at then
      perform private.log_competitive_event(v_caller.student_id, v_caller.auth_user_id, v_cid, 'attempt_expired', v_activity_id, v_family, v_attempt.id, null, jsonb_build_object('expired_at', v_attempt.expires_at));
      return jsonb_build_object('ok', false, 'code', 'ATTEMPT_EXPIRED', 'error', 'This challenge attempt expired. Please start a fresh attempt.', 'awarded', false, 'awarded_xp', 0);
    end if;

    v_duration_ms := greatest(0, floor(extract(epoch from (now() - v_attempt.issued_at)) * 1000)::integer);
  end if;

  -- Server-side proof verification against public.attempts for server-graded families
  if v_family in (
    'code', 'sensor_project', 'quiz', 'bug', 'decompose', 'parsons',
    'bugbot', 'professor', 'golf', 'escape', 'explain'
  ) then
    if not exists (
      select 1
      from public.attempts a
      where a.student_id = v_caller.student_id
        and a.course_id = v_cid
        and a.solved_at is not null
        and (
          a.item_id = v_activity_id
          or (v_family = 'explain' and a.item_id = v_activity_id || ':why')
        )
    ) then
      return jsonb_build_object(
        'ok', false,
        'error', 'Verified server-graded completion is required before claiming this reward.',
        'code', 'NOT_VERIFIED'
      );
    end if;
  elsif v_family = 'codebots' then
    if not exists (
      select 1 from public.teacher_answer_keys tak where tak.item_id = v_activity_id and tak.kind = 'bot'
    ) and not exists (
      select 1 from public.activities act where act.id = v_activity_id and act.activity_family = 'codebots'
    ) then
      return jsonb_build_object('ok', false, 'error', 'Unknown CodeBots level');
    end if;
  end if;

  if v_has_attempt_input then
    update public.challenge_attempts
    set finalized = true, finalized_at = now(), duration_ms = v_duration_ms
    where id = v_attempt.id and student_id = v_caller.student_id and finalized = false;

    if pg_catalog.pg_column_size(v_meta || jsonb_build_object('server_duration_ms', v_duration_ms)) <= 4096 then
      v_meta := v_meta || jsonb_build_object('server_duration_ms', v_duration_ms);
    end if;
  end if;

  -- Authoritative week, topic & difficulty
  v_week := private.infer_item_week(v_activity_id, v_cid, p_week);

  select act.topic, act.difficulty into v_act
  from public.activities act
  where act.id = v_activity_id
  limit 1;

  v_topic := coalesce(
    nullif(btrim(coalesce(v_act.topic, '')), ''),
    nullif(left(btrim(coalesce(p_topic, '')), 48), ''),
    private.default_topic_for_course_week(v_cid, v_week::integer)
  );

  if v_act.difficulty between 1 and 4 then
    v_diff := v_act.difficulty;
  else
    select tak.step_meta into v_tak
    from public.teacher_answer_keys tak
    where tak.item_id in (v_activity_id, regexp_replace(v_activity_id, ':why$', ''))
    limit 1;

    if found and v_tak.step_meta is not null then
      v_step_diff := lower(btrim(coalesce(v_tak.step_meta ->> 'diff', v_tak.step_meta ->> 'difficulty', '')));
      if v_step_diff ~ '^[1-4]$' then v_diff := v_step_diff::smallint;
      elsif v_step_diff = 'basic' then v_diff := 1;
      elsif v_step_diff = 'intermediate' then v_diff := 2;
      elsif v_step_diff = 'challenging' then v_diff := 3;
      elsif v_step_diff = 'stretch' then v_diff := 4;
      end if;
    end if;
  end if;

  v_awarded_xp := private.compute_reward_xp(v_activity_id, v_family, v_reward_type, v_diff, v_meta);

  insert into public.reward_claims (
    student_id, course_id, class_id, activity_id, activity_family, reward_type, reward_version,
    awarded_xp, week, topic, mode, difficulty, metadata
  )
  values (
    v_caller.student_id, v_cid, v_class_id, v_activity_id, v_family, v_reward_type, v_version,
    v_awarded_xp, v_week, v_topic, v_mode, v_diff, v_meta
  )
  on conflict (student_id, course_id, activity_id, reward_type, reward_version) do nothing;

  get diagnostics v_rows = row_count;
  v_awarded := (v_rows > 0);

  if v_awarded then
    v_metrics := private.refresh_student_course_metrics(v_caller.student_id, v_cid, v_class_id);
    perform private.log_competitive_event(
      v_caller.student_id, v_caller.auth_user_id, v_cid, 'reward_claimed', v_activity_id, v_family, p_attempt_id, v_duration_ms,
      jsonb_build_object('reward_type', v_reward_type, 'awarded_xp', v_awarded_xp)
    );
    if v_family = 'mock_final' or v_reward_type = 'mock_final_run' then
      perform private.log_competitive_event(
        v_caller.student_id, v_caller.auth_user_id, v_cid, 'mock_final_submitted', v_activity_id, 'mock_final', p_attempt_id, v_duration_ms,
        jsonb_strip_nulls(jsonb_build_object('graded_count', v_meta -> 'graded_count', 'pct', coalesce(v_meta -> 'pct', v_meta -> 'score_pct')))
      );
    end if;
  else
    v_awarded_xp := 0;
    perform private.log_competitive_event(
      v_caller.student_id, v_caller.auth_user_id, v_cid, 'duplicate_rejected', v_activity_id, v_family, p_attempt_id, v_duration_ms,
      jsonb_build_object('reward_type', v_reward_type)
    );
    v_metrics := private.compute_student_course_metrics(v_caller.student_id, v_cid);
  end if;

  return jsonb_build_object(
    'ok', true,
    'course_id', v_cid,
    'awarded', v_awarded,
    'already_claimed', (not v_awarded),
    'activity_id', v_activity_id,
    'activity_family', v_family,
    'reward_type', v_reward_type,
    'awarded_xp', v_awarded_xp,
    'duration_ms', v_duration_ms,
    'total_xp', (v_metrics ->> 'authoritative_xp')::integer,
    'authoritative_xp', (v_metrics ->> 'authoritative_xp')::integer,
    'legacy_xp_offset', (v_metrics ->> 'legacy_xp_offset')::integer,
    'level', (v_metrics ->> 'authoritative_level')::integer,
    'league_score', (v_metrics ->> 'league_score')::integer,
    'explorer_rank', v_metrics ->> 'explorer_rank',
    'explorer_tier', (v_metrics ->> 'explorer_tier')::smallint,
    'breakdown', v_metrics -> 'breakdown'
  );
end;
$$;

revoke all on function public.claim_activity_reward(text, text, text, smallint, text, text, smallint, jsonb, integer, uuid, text, text, uuid, text) from public, anon, authenticated;
grant execute on function public.claim_activity_reward(text, text, text, smallint, text, text, smallint, jsonb, integer, uuid, text, text, uuid, text) to anon, authenticated;

-- 10f) sync_guest_reward_claims: idempotent anonymous preview guest -> Google sync (<= 200 intents)
create or replace function public.sync_guest_reward_claims(
  p_claims jsonb,
  p_guest_token text default null,
  p_course_id text default 'cp1'
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid uuid;
  v_sid uuid;
  v_access record;
  v_cid text;
  v_rl_bucket text;
  v_tok text;
  v_tok_hash text;
  v_elem jsonb;
  v_raw_id text;
  v_activity_id text;
  v_family text;
  v_reward_type text;
  v_version integer;
  v_week smallint;
  v_topic text;
  v_mode text;
  v_diff smallint;
  v_meta jsonb;
  v_utc_day text;
  v_iso_week text;
  v_tag text;
  v_boss_slug text;
  v_daily_cnt integer;
  v_xp integer;
  v_rows integer;
  v_accepted integer := 0;
  v_skipped integer := 0;
  v_added_xp integer := 0;
  v_metrics jsonb;
begin
  v_uid := auth.uid();
  if v_uid is null then
    raise exception 'Authentication required';
  end if;

  if private.is_teacher() then
    return jsonb_build_object(
      'ok', true, 'demo', true, 'accepted_count', 0, 'skipped_duplicates', 0, 'added_xp', 0,
      'total_xp', 0, 'level', 1, 'league_score', 0, 'explorer_rank', 'Rookie', 'explorer_tier', 1, 'breakdown', '{}'::jsonb
    );
  end if;

  v_tok := btrim(coalesce(p_guest_token, ''));
  if v_tok <> '' then
    if length(v_tok) < 16 or length(v_tok) > 256 then
      return jsonb_build_object('ok', false, 'error', 'Invalid guest token');
    end if;
    v_tok_hash := pg_catalog.encode(extensions.digest(v_tok, 'sha256'), 'hex');
    if exists (
      select 1 from public.class_guest_grants g
      where g.token_hash = v_tok_hash
        and g.claimed_by_user_id is not null
        and g.claimed_by_user_id <> v_uid
    ) then
      return jsonb_build_object('ok', false, 'error', 'Guest pass belongs to another account');
    end if;
  end if;

  select s.id into v_sid from public.students s where s.auth_user_id = v_uid;
  if v_sid is null then
    return jsonb_build_object('ok', false, 'error', 'Class enrollment required', 'code', 'CLASS_REQUIRED');
  end if;

  v_cid := lower(btrim(coalesce(nullif(p_course_id, ''), 'cp1')));
  select * into v_access from private.student_has_course_access(v_sid, v_cid);
  if not coalesce(v_access.allowed, false) then
    return jsonb_build_object('ok', false, 'error', 'Class enrollment required', 'code', 'CLASS_REQUIRED');
  end if;

  v_rl_bucket := 'sync_guest:stu:' || v_sid::text;
  if not private.check_rpc_rate_limit(v_rl_bucket, 60, 10, 60) then
    perform private.log_competitive_event(v_sid, v_uid, v_cid, 'rate_limited', null, null, null, null, jsonb_build_object('rpc', 'sync_guest_reward_claims'));
    return jsonb_build_object('ok', false, 'code', 'RATE_LIMITED', 'error', 'Too many guest sync requests in a short time.', 'retry_after_sec', private.rpc_rate_limit_retry_after(v_rl_bucket));
  end if;

  if p_claims is null or jsonb_typeof(p_claims) <> 'array' then
    return jsonb_build_object('ok', false, 'error', 'Claims payload must be a JSON array');
  end if;
  if jsonb_array_length(p_claims) > 200 or pg_catalog.octet_length(p_claims::text) > 262144 then
    return jsonb_build_object('ok', false, 'error', 'Claims payload exceeds limit (max 200 claims)');
  end if;

  perform pg_catalog.pg_advisory_xact_lock(
    pg_catalog.hashtextextended('pq_stu_course:' || v_sid::text || ':' || v_cid, 0)
  );

  v_utc_day := to_char(now() at time zone 'UTC', 'YYYY-MM-DD');
  v_iso_week := to_char(now() at time zone 'UTC', 'IYYY-"W"IW');

  for v_elem in select value from jsonb_array_elements(p_claims) loop
    if jsonb_typeof(v_elem) <> 'object' then continue; end if;

    v_raw_id := coalesce(v_elem ->> 'activity_id', v_elem ->> 'activityId', '');
    v_activity_id := private.canonicalize_activity_id(v_raw_id);
    if length(v_activity_id) = 0 or length(v_activity_id) > 120 then continue; end if;

    v_family := lower(btrim(coalesce(v_elem ->> 'activity_family', v_elem ->> 'activityFamily', private.infer_item_family(v_activity_id, v_elem ->> 'mode'))));
    if v_family not in (
      'code', 'quiz', 'bug', 'codebots', 'decompose', 'parsons', 'explain',
      'arena_duel', 'bugbot', 'professor', 'golf', 'escape',
      'output_race', 'detective', 'daily_bite', 'drill',
      'boss_defeat', 'boss_raid', 'mock_final', 'sensor_project', 'class_battle',
      'algo_arena', 'trace', 'measure', 'checkpoint', 'diagnostic', 'project'
    ) then continue; end if;

    v_reward_type := lower(btrim(coalesce(v_elem ->> 'reward_type', v_elem ->> 'rewardType', 'first_solve')));
    if v_reward_type = 'legacy_backfill' or v_reward_type not in (
      'first_solve', 'first_no_hint', 'first_harder_variant', 'first_transfer',
      'star_2', 'star_3', 'golf_shortest', 'golf_readable', 'golf_fastest', 'golf_elegant',
      'escape_clue', 'escape_door', 'boss_defeat', 'boss_raid_daily',
      'daily_bite', 'race_daily', 'detective_daily', 'drill_daily',
      'duel_win_1', 'duel_win_2', 'mock_final_run', 'class_battle_round', 'explain_why',
      'checkpoint_complete', 'diagnostic_complete'
    ) then continue; end if;

    v_version := case when coalesce(v_elem ->> 'reward_version', v_elem ->> 'rewardVersion', '') ~ '^\d+$' then greatest(1, least(100, coalesce(v_elem ->> 'reward_version', v_elem ->> 'rewardVersion')::integer)) else 1 end;
    v_diff := case when coalesce(v_elem ->> 'difficulty', '') ~ '^[1-4]$' then (v_elem ->> 'difficulty')::smallint else 1::smallint end;
    v_week := case when coalesce(v_elem ->> 'week', '') ~ '^\d+$' then greatest(1, least(20, (v_elem ->> 'week')::integer))::smallint else 1::smallint end;
    v_mode := left(coalesce(nullif(btrim(coalesce(v_elem ->> 'mode', '')), ''), 'guest'), 40);
    v_meta := case when jsonb_typeof(v_elem -> 'metadata') = 'object' then v_elem -> 'metadata' else '{}'::jsonb end;
    v_meta := (v_meta - 'xp' - 'awarded_xp' - 'awardedXp' - 'total_xp' - 'authoritative_xp' - 'completed_in' - 'completedIn' - 'elapsed_ms' - 'elapsedMs' - 'inTime' - 'in_time' - 'speed_bonus' - 'speedBonus') || jsonb_build_object('source', 'guest_sync');
    if pg_catalog.pg_column_size(v_meta) > 4096 then v_meta := jsonb_build_object('source', 'guest_sync'); end if;

    if v_family = 'daily_bite' or v_reward_type = 'daily_bite' then
      v_family := 'daily_bite'; v_reward_type := 'daily_bite'; v_activity_id := 'daily:' || v_utc_day;
    elsif v_family = 'output_race' or v_reward_type = 'race_daily' then
      v_family := 'output_race'; v_reward_type := 'race_daily'; v_activity_id := 'race:' || v_utc_day;
    elsif v_family = 'detective' or v_reward_type = 'detective_daily' then
      v_family := 'detective'; v_reward_type := 'detective_daily'; v_activity_id := 'det:' || v_utc_day;
    elsif v_family = 'drill' or v_reward_type = 'drill_daily' then
      v_family := 'drill'; v_reward_type := 'drill_daily';
      v_tag := lower(regexp_replace(coalesce(nullif(split_part(regexp_replace(v_activity_id, '^drill:', ''), ':', 1), ''), 'general'), '[^a-z0-9_-]', '', 'g'));
      v_activity_id := 'drill:' || left(coalesce(nullif(v_tag, ''), 'general'), 40) || ':' || v_utc_day;
      select count(*)::integer into v_daily_cnt from public.reward_claims rc where rc.student_id = v_sid and rc.course_id = v_cid and rc.reward_type = 'drill_daily' and (rc.awarded_at at time zone 'UTC')::date = (now() at time zone 'UTC')::date;
      if v_daily_cnt >= 2 then v_skipped := v_skipped + 1; continue; end if;
    elsif v_family = 'arena_duel' or v_reward_type in ('duel_win_1', 'duel_win_2') then
      v_family := 'arena_duel'; v_activity_id := 'duel:' || v_utc_day;
      if not exists (select 1 from public.reward_claims rc where rc.student_id = v_sid and rc.course_id = v_cid and rc.activity_id = v_activity_id and rc.reward_type = 'duel_win_1' and rc.reward_version = v_version) then
        v_reward_type := 'duel_win_1';
      elsif not exists (select 1 from public.reward_claims rc where rc.student_id = v_sid and rc.course_id = v_cid and rc.activity_id = v_activity_id and rc.reward_type = 'duel_win_2' and rc.reward_version = v_version) then
        v_reward_type := 'duel_win_2';
      else v_skipped := v_skipped + 1; continue;
      end if;
    elsif v_family = 'boss_defeat' or v_reward_type = 'boss_defeat' then
      v_family := 'boss_defeat'; v_reward_type := 'boss_defeat';
      v_boss_slug := lower(btrim(regexp_replace(v_activity_id, '^boss:', '')));
      if v_boss_slug !~ '^[a-z0-9][a-z0-9_-]{1,48}$' then continue; end if;
      v_activity_id := 'boss:' || v_boss_slug;
    elsif v_family = 'boss_raid' or v_reward_type = 'boss_raid_daily' then
      v_family := 'boss_raid'; v_reward_type := 'boss_raid_daily'; v_activity_id := 'raid:' || v_utc_day;
    elsif v_family = 'mock_final' or v_reward_type = 'mock_final_run' then
      v_family := 'mock_final'; v_reward_type := 'mock_final_run';
      if coalesce(v_meta ->> 'graded_count', '') ~ '^\d+$' and (v_meta ->> 'graded_count')::integer < 10 then continue; end if;
      v_activity_id := 'mock_final:' || v_iso_week;
    elsif v_family = 'class_battle' or v_reward_type = 'class_battle_round' then
      v_family := 'class_battle'; v_reward_type := 'class_battle_round';
      v_activity_id := left('battle:' || upper(regexp_replace(v_activity_id, '^battle:', '', 'i')), 120);
    else
      if not exists (select 1 from public.teacher_answer_keys tak where tak.item_id in (v_activity_id, v_activity_id || ':why') and tak.course_id = v_cid)
         and not exists (select 1 from public.grader_cases gc where gc.item_id = v_activity_id and gc.course_id = v_cid)
         and not exists (select 1 from public.activities act where act.id = v_activity_id and act.course_id = v_cid) then
        continue;
      end if;
    end if;

    v_week := private.infer_item_week(v_activity_id, v_cid, v_week);
    v_topic := coalesce(nullif(left(btrim(coalesce(v_elem ->> 'topic', '')), 48), ''), private.default_topic_for_course_week(v_cid, v_week::integer));
    v_xp := private.compute_reward_xp(v_activity_id, v_family, v_reward_type, v_diff, v_meta);

    insert into public.reward_claims (
      student_id, course_id, class_id, activity_id, activity_family, reward_type, reward_version,
      awarded_xp, week, topic, mode, difficulty, metadata
    )
    values (
      v_sid, v_cid, v_access.class_id, v_activity_id, v_family, v_reward_type, v_version,
      v_xp, v_week, v_topic, v_mode, v_diff, v_meta
    )
    on conflict (student_id, course_id, activity_id, reward_type, reward_version) do nothing;

    get diagnostics v_rows = row_count;
    if v_rows > 0 then v_accepted := v_accepted + 1; v_added_xp := v_added_xp + v_xp;
    else v_skipped := v_skipped + 1;
    end if;
  end loop;

  v_metrics := private.refresh_student_course_metrics(v_sid, v_cid, v_access.class_id);

  return jsonb_build_object(
    'ok', true,
    'course_id', v_cid,
    'accepted_count', v_accepted,
    'skipped_duplicates', v_skipped,
    'added_xp', v_added_xp,
    'total_xp', (v_metrics ->> 'authoritative_xp')::integer,
    'authoritative_xp', (v_metrics ->> 'authoritative_xp')::integer,
    'legacy_xp_offset', (v_metrics ->> 'legacy_xp_offset')::integer,
    'level', (v_metrics ->> 'authoritative_level')::integer,
    'league_score', (v_metrics ->> 'league_score')::integer,
    'explorer_rank', v_metrics ->> 'explorer_rank',
    'explorer_tier', (v_metrics ->> 'explorer_tier')::smallint,
    'breakdown', v_metrics -> 'breakdown'
  );
end;
$$;

revoke all on function public.sync_guest_reward_claims(jsonb, text, text) from public, anon, authenticated;
grant execute on function public.sync_guest_reward_claims(jsonb, text, text) to authenticated;

-- 10g) get_class_leaderboard: strictly per-class, per-course!
--      NEVER combines scores across courses; NEVER includes review-only students!
create or replace function public.get_class_leaderboard(
  p_class_id uuid default null,
  p_guest_token text default null
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_caller record;
  v_class record;
  v_entries jsonb := '[]'::jsonb;
begin
  select * into v_caller from private.resolve_caller_student(p_guest_token);

  if not v_caller.is_teacher and v_caller.student_id is null then
    return jsonb_build_object('ok', false, 'error', 'Class enrollment required', 'code', 'CLASS_REQUIRED');
  end if;

  if v_caller.is_teacher then
    if p_class_id is not null then
      select id, course_id, course_key, display_name, academic_year
      into v_class
      from public.classes
      where id = p_class_id and active = true;
    else
      select id, course_id, course_key, display_name, academic_year
      into v_class
      from public.classes
      where active = true
      order by created_at asc
      limit 1;
    end if;

    if not found then
      return jsonb_build_object('ok', false, 'error', 'Class not found.');
    end if;
  else
    if p_class_id is not null then
      select c.id, c.course_id, c.course_key, c.display_name, c.academic_year
      into v_class
      from public.class_memberships cm
      join public.classes c on c.id = cm.class_id
      where cm.student_id = v_caller.student_id
        and cm.class_id = p_class_id
        and cm.active = true
        and c.active = true;
    elsif v_caller.token_class_id is not null then
      select c.id, c.course_id, c.course_key, c.display_name, c.academic_year
      into v_class
      from public.class_memberships cm
      join public.classes c on c.id = cm.class_id
      where cm.student_id = v_caller.student_id
        and cm.class_id = v_caller.token_class_id
        and cm.active = true
        and c.active = true;
    else
      select c.id, c.course_id, c.course_key, c.display_name, c.academic_year
      into v_class
      from public.class_memberships cm
      join public.classes c on c.id = cm.class_id
      where cm.student_id = v_caller.student_id
        and cm.active = true
        and c.active = true
      order by cm.joined_at asc
      limit 1;
    end if;

    if not found then
      return jsonb_build_object('ok', false, 'error', 'Class enrollment required', 'code', 'CLASS_REQUIRED');
    end if;
  end if;

  select coalesce(
    jsonb_agg(
      jsonb_build_object(
        'rank', ranked.rn,
        'name', ranked.display_name,
        'league_score', ranked.league_score,
        'explorer_rank', ranked.explorer_rank,
        'explorer_tier', ranked.explorer_tier,
        'xp', ranked.xp,
        'level', ranked.lvl,
        'weeks_covered', ranked.weeks_covered,
        'strong_topics', ranked.strong_topics,
        'mastered_topics', ranked.mastered_topics,
        'bosses_defeated', ranked.bosses_defeated,
        'activity_families', ranked.activity_families,
        'active_days', ranked.active_days,
        'solved_count', ranked.solved_count,
        'streak', ranked.streak,
        'breakdown', ranked.breakdown,
        'is_me', ranked.is_me
      )
      order by ranked.rn asc
    ),
    '[]'::jsonb
  )
  into v_entries
  from (
    select
      row_number() over (
        order by
          base.league_score desc,
          base.weeks_covered desc,
          base.strong_topics desc,
          base.xp desc,
          base.joined_at asc
      ) as rn,
      coalesce(nullif(base.clean_name, ''), 'Student ' || row_number() over (order by base.joined_at asc)) as display_name,
      base.league_score,
      base.explorer_rank,
      base.explorer_tier,
      base.xp,
      base.lvl,
      base.weeks_covered,
      base.strong_topics,
      base.mastered_topics,
      base.bosses_defeated,
      base.activity_families,
      base.active_days,
      base.solved_count,
      base.streak,
      base.breakdown,
      base.is_me
    from (
      select
        cm.joined_at,
        (v_caller.student_id is not null and cm.student_id = v_caller.student_id) as is_me,
        coalesce(
          nullif(left(btrim(split_part(coalesce(pp.state ->> 'name', ''), '@', 1)), 40), ''),
          nullif(left(btrim(s.full_name), 40), '')
        ) as clean_name,
        greatest(0, coalesce(le.league_score, 0))::integer as league_score,
        coalesce(nullif(btrim(le.explorer_rank), ''), 'Rookie') as explorer_rank,
        greatest(1, least(7, coalesce(le.explorer_tier, 1)))::smallint as explorer_tier,
        greatest(0, coalesce(le.authoritative_xp, 0))::integer as xp,
        greatest(1, coalesce(le.authoritative_level, 1))::integer as lvl,
        greatest(0, coalesce(le.weeks_covered, 0))::integer as weeks_covered,
        greatest(0, coalesce(le.strong_topics, 0))::integer as strong_topics,
        greatest(0, coalesce(le.mastered_topics, 0))::integer as mastered_topics,
        greatest(0, coalesce(le.bosses_defeated, 0))::integer as bosses_defeated,
        case when coalesce(le.league_breakdown ->> 'activity_families', '') ~ '^\d+$' then (le.league_breakdown ->> 'activity_families')::integer else 0 end as activity_families,
        case when coalesce(le.league_breakdown ->> 'active_days', '') ~ '^\d+$' then (le.league_breakdown ->> 'active_days')::integer else 0 end as active_days,
        case when coalesce(le.league_breakdown ->> 'distinct_claims', '') ~ '^\d+$' then (le.league_breakdown ->> 'distinct_claims')::integer else 0 end as solved_count,
        case when coalesce(le.league_breakdown ->> 'server_streak', '') ~ '^\d+$' then (le.league_breakdown ->> 'server_streak')::integer else 0 end as streak,
        coalesce(le.league_breakdown, '{}'::jsonb) as breakdown
      from public.class_memberships cm
      join public.students s on s.id = cm.student_id
      left join public.league_evidence le
        on le.student_id = cm.student_id and le.course_id = v_class.course_id
      left join public.player_progress pp
        on pp.student_id = cm.student_id and pp.course_id = v_class.course_id
      where cm.class_id = v_class.id
        and cm.active = true
        and cm.role = 'student'
        and (
          s.auth_user_id is null
          or not exists (select 1 from public.user_roles ur where ur.user_id = s.auth_user_id and ur.role = 'teacher')
        )
    ) as base
    limit 100
  ) as ranked;

  return jsonb_build_object(
    'ok', true,
    'class_id', v_class.id,
    'course_id', v_class.course_id,
    'course_key', v_class.course_key,
    'display_name', v_class.display_name,
    'academic_year', v_class.academic_year,
    'formula_version', 'v1',
    'entries', v_entries
  );
end;
$$;

revoke all on function public.get_class_leaderboard(uuid, text) from public, anon, authenticated;
grant execute on function public.get_class_leaderboard(uuid, text) to anon, authenticated;

-- ---------------------------------------------------------------------------
-- 11) Teacher-Only Management RPCs
-- Strictly require auth.uid() IS NOT NULL AND private.is_teacher().
-- NEVER granted to anon!
-- ---------------------------------------------------------------------------

-- 11a) teacher_rotate_class_code
create or replace function public.teacher_rotate_class_code(
  p_class_id uuid,
  p_new_code text,
  p_expires_at timestamptz default null
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid uuid;
  v_code text;
  v_salt text;
  v_hash text;
  v_new_id uuid;
begin
  v_uid := auth.uid();
  if v_uid is null or not private.is_teacher() then
    raise exception 'Teacher access required';
  end if;

  if p_class_id is null or not exists (select 1 from public.classes where id = p_class_id) then
    return jsonb_build_object('ok', false, 'error', 'Class not found.');
  end if;

  v_code := btrim(coalesce(p_new_code, ''));
  if length(v_code) < 4 or length(v_code) > 40 then
    return jsonb_build_object('ok', false, 'error', 'Class code must be 4 to 40 characters long.');
  end if;
  if v_code ~ '\s' then
    return jsonb_build_object('ok', false, 'error', 'Class code cannot contain spaces.');
  end if;
  if p_expires_at is not null and p_expires_at <= now() then
    return jsonb_build_object('ok', false, 'error', 'Expiration date must be in the future.');
  end if;

  if exists (
    select 1
    from public.class_access_codes cac
    join public.classes c on c.id = cac.class_id
    where cac.class_id <> p_class_id
      and cac.active = true
      and c.active = true
      and (cac.expires_at is null or cac.expires_at > now())
      and pg_catalog.encode(extensions.digest(cac.code_salt || ':' || v_code, 'sha256'), 'hex') = cac.code_hash
  ) then
    return jsonb_build_object('ok', false, 'error', 'That code is already active for another class.');
  end if;

  update public.class_access_codes
  set active = false, deactivated_at = now(), updated_at = now()
  where class_id = p_class_id and active = true;

  v_salt := pg_catalog.encode(extensions.gen_random_bytes(16), 'hex');
  v_hash := pg_catalog.encode(extensions.digest(v_salt || ':' || v_code, 'sha256'), 'hex');

  insert into public.class_access_codes (class_id, code_salt, code_hash, active, expires_at, created_by)
  values (p_class_id, v_salt, v_hash, true, p_expires_at, v_uid)
  returning id into v_new_id;

  insert into public.teacher_class_code_vault (class_id, active_code, updated_by, updated_at)
  values (p_class_id, v_code, v_uid, now())
  on conflict (class_id) do update set
    active_code = excluded.active_code,
    updated_by = excluded.updated_by,
    updated_at = now();

  return jsonb_build_object(
    'ok', true,
    'class_id', p_class_id,
    'code_id', v_new_id,
    'active_code', v_code,
    'expires_at', p_expires_at
  );
end;
$$;

revoke all on function public.teacher_rotate_class_code(uuid, text, timestamptz) from public, anon, authenticated;
grant execute on function public.teacher_rotate_class_code(uuid, text, timestamptz) to authenticated;

-- 11b) teacher_create_class
create or replace function public.teacher_create_class(
  p_course_id text,
  p_display_name text,
  p_academic_year text,
  p_sign_in_method text default 'pin',
  p_initial_code text default null
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid uuid;
  v_course record;
  v_name text;
  v_year text;
  v_method text;
  v_init_code text;
  v_class record;
  v_rot jsonb;
begin
  v_uid := auth.uid();
  if v_uid is null or not private.is_teacher() then
    raise exception 'Teacher access required';
  end if;

  select id, course_key, title
  into v_course
  from public.courses
  where id = lower(btrim(coalesce(p_course_id, '')))
    and active = true;

  if not found then
    return jsonb_build_object('ok', false, 'error', 'Course not found.');
  end if;

  v_name := pg_catalog.regexp_replace(btrim(coalesce(p_display_name, '')), '\s+', ' ', 'g');
  if length(v_name) < 2 or length(v_name) > 120 then
    return jsonb_build_object('ok', false, 'error', 'Class name must be 2 to 120 characters.');
  end if;

  v_year := left(btrim(coalesce(p_academic_year, '')), 40);
  v_method := lower(btrim(coalesce(nullif(p_sign_in_method, ''), 'pin')));
  if v_method not in ('google', 'pin', 'both') then
    return jsonb_build_object('ok', false, 'error', 'Sign-in method must be google, pin, or both.');
  end if;

  v_init_code := nullif(btrim(coalesce(p_initial_code, '')), '');
  if v_init_code is not null then
    if length(v_init_code) < 4 or length(v_init_code) > 40 or v_init_code ~ '\s' then
      return jsonb_build_object('ok', false, 'error', 'Class code must be 4 to 40 characters without spaces.');
    end if;
    if exists (
      select 1
      from public.class_access_codes cac
      join public.classes c on c.id = cac.class_id
      where cac.active = true
        and c.active = true
        and (cac.expires_at is null or cac.expires_at > now())
        and pg_catalog.encode(extensions.digest(cac.code_salt || ':' || v_init_code, 'sha256'), 'hex') = cac.code_hash
    ) then
      return jsonb_build_object('ok', false, 'error', 'That code is already active for another class.');
    end if;
  end if;

  insert into public.classes (
    course_id, course_key, display_name, academic_year, sign_in_method, roster_required
  )
  values (
    v_course.id, v_course.course_key, v_name, v_year, v_method, (v_method = 'pin')
  )
  returning * into v_class;

  if v_init_code is not null then
    v_rot := public.teacher_rotate_class_code(v_class.id, v_init_code, null);
    if not coalesce((v_rot ->> 'ok')::boolean, false) then
      raise exception '%', coalesce(v_rot ->> 'error', 'Could not set initial class code.');
    end if;
  end if;

  return jsonb_build_object(
    'ok', true,
    'class_id', v_class.id,
    'id', v_class.id,
    'course_id', v_class.course_id,
    'course_key', v_class.course_key,
    'display_name', v_class.display_name,
    'academic_year', v_class.academic_year,
    'sign_in_method', v_class.sign_in_method,
    'roster_required', v_class.roster_required,
    'enrollment_open', v_class.enrollment_open,
    'active_code', v_init_code
  );
end;
$$;

revoke all on function public.teacher_create_class(text, text, text, text, text) from public, anon, authenticated;
grant execute on function public.teacher_create_class(text, text, text, text, text) to authenticated;

-- 11c) teacher_set_class_signin_method: smoothly supports 'google' | 'pin' | 'both'
--      Allows setting 'pin' before roster upload; revokes anonymous preview passes when set to 'pin'
create or replace function public.teacher_set_class_signin_method(
  p_class_id uuid,
  p_method text
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_method text;
  v_revoked integer := 0;
begin
  if auth.uid() is null or not private.is_teacher() then
    raise exception 'Teacher access required';
  end if;

  if p_class_id is null or not exists (select 1 from public.classes where id = p_class_id) then
    return jsonb_build_object('ok', false, 'error', 'Class not found.');
  end if;

  v_method := lower(btrim(coalesce(p_method, '')));
  if v_method not in ('google', 'pin', 'both') then
    return jsonb_build_object('ok', false, 'error', 'Sign-in method must be google, pin, or both.');
  end if;

  update public.classes
  set sign_in_method = v_method,
      roster_required = (v_method = 'pin'),
      updated_at = now()
  where id = p_class_id;

  if v_method = 'pin' then
    update public.class_guest_grants
    set revoked = true
    where class_id = p_class_id
      and student_id is null
      and revoked = false;
    get diagnostics v_revoked = row_count;
  end if;

  return jsonb_build_object(
    'ok', true,
    'class_id', p_class_id,
    'sign_in_method', v_method,
    'roster_required', (v_method = 'pin'),
    'revoked_guest_passes', v_revoked
  );
end;
$$;

revoke all on function public.teacher_set_class_signin_method(uuid, text) from public, anon, authenticated;
grant execute on function public.teacher_set_class_signin_method(uuid, text) to authenticated;

-- 11d) teacher_set_roster_required: backward-compatible wrapper syncing sign_in_method
create or replace function public.teacher_set_roster_required(
  p_class_id uuid,
  p_required boolean
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
begin
  if auth.uid() is null or not private.is_teacher() then
    raise exception 'Teacher access required';
  end if;

  if coalesce(p_required, false) then
    return public.teacher_set_class_signin_method(p_class_id, 'pin');
  else
    return public.teacher_set_class_signin_method(p_class_id, 'both');
  end if;
end;
$$;

revoke all on function public.teacher_set_roster_required(uuid, boolean) from public, anon, authenticated;
grant execute on function public.teacher_set_roster_required(uuid, boolean) to authenticated;

-- 11e) teacher_import_roster: multi-class unified student import!
--      Existing student keeps their 1 shared bcrypt PIN; new student gets 6-digit CSPRNG PIN once.
create or replace function public.teacher_import_roster(
  p_class_id uuid,
  p_rows jsonb,
  p_replace boolean default false
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_elem jsonb;
  v_no text;
  v_name text;
  v_pin text;
  v_stu public.students%rowtype;
  v_stu_id uuid;
  v_mem_exists boolean;
  v_inserted integer := 0;
  v_updated integer := 0;
  v_deactivated integer := 0;
  v_reused_pin integer := 0;
  v_seen text[] := array[]::text[];
  v_bad jsonb := '[]'::jsonb;
  v_pins jsonb := '[]'::jsonb;
begin
  if auth.uid() is null or not private.is_teacher() then
    raise exception 'Teacher access required';
  end if;
  if p_class_id is null or not exists (select 1 from public.classes where id = p_class_id) then
    return jsonb_build_object('ok', false, 'error', 'Class not found.');
  end if;
  if p_rows is null or jsonb_typeof(p_rows) <> 'array' or jsonb_array_length(p_rows) = 0 then
    return jsonb_build_object('ok', false, 'error', 'The class list is empty.');
  end if;
  if jsonb_array_length(p_rows) > 400 then
    return jsonb_build_object('ok', false, 'error', 'The class list is limited to 400 students.');
  end if;

  for v_elem in select * from jsonb_array_elements(p_rows)
  loop
    v_no := pg_catalog.upper(pg_catalog.regexp_replace(coalesce(v_elem ->> 'student_no', ''), '\s', '', 'g'));
    v_name := pg_catalog.regexp_replace(btrim(coalesce(v_elem ->> 'full_name', '')), '\s+', ' ', 'g');

    if v_no !~ '^[0-9A-Za-z][0-9A-Za-z-]{1,23}$' or length(v_name) not between 1 and 120 then
      v_bad := v_bad || jsonb_build_array(jsonb_build_object(
        'student_no', v_elem ->> 'student_no',
        'full_name', v_elem ->> 'full_name'
      ));
      continue;
    end if;
    if v_no = any(v_seen) then
      continue;
    end if;
    v_seen := v_seen || v_no;

    v_pin := null;
    select * into v_stu
    from public.students
    where student_no = v_no
    for update;

    if found then
      v_stu_id := v_stu.id;
      if v_stu.pin_hash is null then
        v_pin := private.new_roster_pin();
        update public.students
        set full_name = v_name,
            pin_hash = extensions.crypt(v_pin, extensions.gen_salt('bf', 8)),
            updated_at = now()
        where id = v_stu_id;
      else
        update public.students
        set full_name = v_name,
            updated_at = now()
        where id = v_stu_id;
      end if;
    else
      v_pin := private.new_roster_pin();
      insert into public.students (student_no, full_name, pin_hash)
      values (v_no, v_name, extensions.crypt(v_pin, extensions.gen_salt('bf', 8)))
      returning id into v_stu_id;
    end if;

    select exists (
      select 1 from public.class_memberships
      where class_id = p_class_id and student_id = v_stu_id
    ) into v_mem_exists;

    if v_mem_exists then
      update public.class_memberships
      set active = true, updated_at = now()
      where class_id = p_class_id and student_id = v_stu_id;
      v_updated := v_updated + 1;
    else
      insert into public.class_memberships (class_id, student_id, role, active)
      values (p_class_id, v_stu_id, 'student', true);
      v_inserted := v_inserted + 1;
      if v_pin is null then
        v_reused_pin := v_reused_pin + 1;
      end if;
    end if;

    if v_pin is not null then
      v_pins := v_pins || jsonb_build_array(jsonb_build_object(
        'student_no', v_no,
        'full_name', v_name,
        'pin', v_pin
      ));
    end if;
  end loop;

  if p_replace and cardinality(v_seen) > 0 then
    update public.class_memberships cm
    set active = false, updated_at = now()
    from public.students s
    where cm.student_id = s.id
      and cm.class_id = p_class_id
      and cm.role = 'student'
      and cm.active = true
      and s.student_no is not null
      and not (s.student_no = any(v_seen));
    get diagnostics v_deactivated = row_count;
  end if;

  return jsonb_build_object(
    'ok', true,
    'inserted', v_inserted,
    'updated', v_updated,
    'deactivated', v_deactivated,
    'reused_existing_pin', v_reused_pin,
    'rejected', v_bad,
    'new_pins', v_pins
  );
end;
$$;

revoke all on function public.teacher_import_roster(uuid, jsonb, boolean) from public, anon, authenticated;
grant execute on function public.teacher_import_roster(uuid, jsonb, boolean) to authenticated;

-- 11f) teacher_reset_roster_pins: fresh bcrypt PIN, clears lockout, revokes ALL active sessions for that student!
create or replace function public.teacher_reset_roster_pins(
  p_class_id uuid,
  p_student_nos text[] default null
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_norm_nos text[] := null;
  v_r record;
  v_pin text;
  v_pins jsonb := '[]'::jsonb;
begin
  if auth.uid() is null or not private.is_teacher() then
    raise exception 'Teacher access required';
  end if;
  if p_class_id is null or not exists (select 1 from public.classes where id = p_class_id) then
    return jsonb_build_object('ok', false, 'error', 'Class not found.');
  end if;

  if p_student_nos is not null then
    select array_agg(pg_catalog.upper(pg_catalog.regexp_replace(coalesce(x, ''), '\s', '', 'g')))
    into v_norm_nos
    from unnest(p_student_nos) as x;
  end if;

  for v_r in
    select s.id as student_id, s.student_no, s.full_name
    from public.class_memberships cm
    join public.students s on s.id = cm.student_id
    where cm.class_id = p_class_id
      and cm.role = 'student'
      and cm.active = true
      and s.student_no is not null
      and (v_norm_nos is null or s.student_no = any(v_norm_nos))
    order by s.full_name asc, s.student_no asc
  loop
    v_pin := private.new_roster_pin();

    update public.students
    set pin_hash = extensions.crypt(v_pin, extensions.gen_salt('bf', 8)),
        failed_count = 0,
        locked_until = null,
        updated_at = now()
    where id = v_r.student_id;

    -- Revoke ALL active session passes for this student across all classes!
    update public.class_guest_grants
    set revoked = true
    where student_id = v_r.student_id
      and revoked = false;

    v_pins := v_pins || jsonb_build_array(jsonb_build_object(
      'student_no', v_r.student_no,
      'full_name', v_r.full_name,
      'pin', v_pin
    ));
  end loop;

  return jsonb_build_object('ok', true, 'new_pins', v_pins);
end;
$$;

revoke all on function public.teacher_reset_roster_pins(uuid, text[]) from public, anon, authenticated;
grant execute on function public.teacher_reset_roster_pins(uuid, text[]) to authenticated;

-- 11g) teacher_get_roster: per-class student roster & course-scoped stats (NEVER returns PINs/hashes)
create or replace function public.teacher_get_roster(p_class_id uuid)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_class record;
  v_students jsonb;
begin
  if auth.uid() is null or not private.is_teacher() then
    raise exception 'Teacher access required';
  end if;

  select id, course_id, course_key, display_name, academic_year, sign_in_method, roster_required
  into v_class
  from public.classes
  where id = p_class_id;

  if not found then
    return jsonb_build_object('ok', false, 'error', 'Class not found.');
  end if;

  select coalesce(jsonb_agg(row_to_json(x)::jsonb order by x.active desc, x.full_name asc, x.student_no asc), '[]'::jsonb)
  into v_students
  from (
    select
      s.id as student_id,
      s.student_no,
      s.full_name,
      cm.active,
      (s.pin_hash is not null) as has_pin,
      (s.auth_user_id is not null) as has_google,
      (s.locked_until is not null and s.locked_until > now()) as locked,
      s.last_login_at,
      pp.updated_at as progress_updated_at,
      coalesce(le.authoritative_xp, 0) as xp,
      coalesce(le.league_score, 0) as league_score,
      coalesce(le.explorer_rank, 'Rookie') as explorer_rank,
      case when jsonb_typeof(pp.state -> 'done') = 'object'
           then (select count(*)::integer from jsonb_object_keys(pp.state -> 'done'))
           else 0 end as solved,
      (select count(*)::integer from public.attempts a
        where a.student_id = s.id and a.course_id = v_class.course_id and a.solved_at is not null) as graded_solved,
      (select coalesce(sum(a.attempt_count), 0)::integer from public.attempts a
        where a.student_id = s.id and a.course_id = v_class.course_id) as graded_attempts,
      (select count(*)::integer from public.class_memberships cm2
        join public.classes c2 on c2.id = cm2.class_id
        where cm2.student_id = s.id and cm2.class_id <> p_class_id and cm2.active = true and c2.active = true) as other_active_classes
    from public.class_memberships cm
    join public.students s on s.id = cm.student_id
    left join public.player_progress pp
      on pp.student_id = s.id and pp.course_id = v_class.course_id
    left join public.league_evidence le
      on le.student_id = s.id and le.course_id = v_class.course_id
    where cm.class_id = p_class_id
      and cm.role = 'student'
  ) x;

  return jsonb_build_object(
    'ok', true,
    'class_id', v_class.id,
    'course_id', v_class.course_id,
    'course_key', v_class.course_key,
    'display_name', v_class.display_name,
    'academic_year', v_class.academic_year,
    'sign_in_method', v_class.sign_in_method,
    'roster_required', v_class.roster_required,
    'students', v_students
  );
end;
$$;

revoke all on function public.teacher_get_roster(uuid) from public, anon, authenticated;
grant execute on function public.teacher_get_roster(uuid) to authenticated;

-- 11h) teacher_delete_roster: class-scoped delete preserving multi-class & Google-linked students completely!
create or replace function public.teacher_delete_roster(
  p_class_id uuid,
  p_confirm text
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_class record;
  v_sids uuid[];
  v_course_only_sids uuid[];
  v_deleted integer := 0;
  v_purged integer := 0;
begin
  if auth.uid() is null or not private.is_teacher() then
    raise exception 'Teacher access required';
  end if;

  select id, course_id, course_key
  into v_class
  from public.classes
  where id = p_class_id;

  if not found then
    return jsonb_build_object('ok', false, 'error', 'Class not found.');
  end if;

  if coalesce(p_confirm, '') <> 'DELETE' then
    return jsonb_build_object('ok', false, 'error', 'Type DELETE to confirm.');
  end if;

  select coalesce(array_agg(distinct cm.student_id), array[]::uuid[])
  into v_sids
  from public.class_memberships cm
  where cm.class_id = p_class_id
    and cm.role = 'student';

  -- Students in this class who do NOT belong to another active class for the same course_id
  select coalesce(array_agg(sid), array[]::uuid[])
  into v_course_only_sids
  from unnest(v_sids) as sid
  where not exists (
    select 1
    from public.class_memberships cm2
    join public.classes c2 on c2.id = cm2.class_id
    where cm2.student_id = sid
      and cm2.class_id <> p_class_id
      and cm2.active = true
      and c2.active = true
      and c2.course_id = v_class.course_id
  );

  -- Turn off roster_required flag on this class
  update public.classes
  set roster_required = false, updated_at = now()
  where id = p_class_id;

  -- Remove passes issued for this class
  delete from public.class_guest_grants where class_id = p_class_id;

  -- Remove class-scoped grades
  delete from public.grades where class_id = p_class_id;

  -- Remove course-scoped data for students whose only class in this course was p_class_id
  if cardinality(v_course_only_sids) > 0 then
    delete from public.player_progress
    where student_id = any(v_course_only_sids) and course_id = v_class.course_id;

    delete from public.attempts
    where student_id = any(v_course_only_sids) and course_id = v_class.course_id;

    delete from public.reward_claims
    where student_id = any(v_course_only_sids) and course_id = v_class.course_id;

    delete from public.challenge_attempts
    where student_id = any(v_course_only_sids) and course_id = v_class.course_id;

    delete from public.mastery
    where student_id = any(v_course_only_sids) and course_id = v_class.course_id;

    delete from public.league_evidence
    where student_id = any(v_course_only_sids) and course_id = v_class.course_id;
  end if;

  -- Remove class memberships for this class
  delete from public.class_memberships
  where class_id = p_class_id and role = 'student';
  get diagnostics v_deleted = row_count;

  -- Wipe public.students ONLY when the student has NO remaining active memberships AND NO Google link!
  -- Multi-class students keep their students row, shared PIN, and all other-course data untouched!
  if cardinality(v_sids) > 0 then
    delete from public.students s
    where s.id = any(v_sids)
      and s.auth_user_id is null
      and not exists (
        select 1 from public.class_memberships cm
        where cm.student_id = s.id and cm.active = true
      );
    get diagnostics v_purged = row_count;
  end if;

  return jsonb_build_object(
    'ok', true,
    'deleted', v_deleted,
    'purged_students', v_purged,
    'preserved_students', greatest(0, v_deleted - v_purged),
    'kept_other_classes', greatest(0, v_deleted - v_purged)
  );
end;
$$;

revoke all on function public.teacher_delete_roster(uuid, text) from public, anon, authenticated;
grant execute on function public.teacher_delete_roster(uuid, text) to authenticated;

-- 11i) teacher_set_enrollment_open
create or replace function public.teacher_set_enrollment_open(
  p_class_id uuid,
  p_open boolean
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_class record;
begin
  if auth.uid() is null or not private.is_teacher() then
    raise exception 'Teacher access required';
  end if;

  update public.classes
  set enrollment_open = coalesce(p_open, false), updated_at = now()
  where id = p_class_id
  returning id, course_id, course_key, display_name, enrollment_open
  into v_class;

  if not found then
    return jsonb_build_object('ok', false, 'error', 'Class not found.');
  end if;

  return jsonb_build_object(
    'ok', true,
    'class_id', v_class.id,
    'course_id', v_class.course_id,
    'course_key', v_class.course_key,
    'display_name', v_class.display_name,
    'enrollment_open', v_class.enrollment_open
  );
end;
$$;

revoke all on function public.teacher_set_enrollment_open(uuid, boolean) from public, anon, authenticated;
grant execute on function public.teacher_set_enrollment_open(uuid, boolean) to authenticated;

-- 11j) teacher_deactivate_class_codes
create or replace function public.teacher_deactivate_class_codes(p_class_id uuid)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid uuid;
  v_deactivated integer := 0;
begin
  v_uid := auth.uid();
  if v_uid is null or not private.is_teacher() then
    raise exception 'Teacher access required';
  end if;

  if p_class_id is null or not exists (select 1 from public.classes where id = p_class_id) then
    return jsonb_build_object('ok', false, 'error', 'Class not found.');
  end if;

  update public.class_access_codes
  set active = false, deactivated_at = now(), updated_at = now()
  where class_id = p_class_id and active = true;
  get diagnostics v_deactivated = row_count;

  insert into public.teacher_class_code_vault (class_id, active_code, updated_by, updated_at)
  values (p_class_id, '', v_uid, now())
  on conflict (class_id) do update set
    active_code = '', updated_by = excluded.updated_by, updated_at = now();

  return jsonb_build_object('ok', true, 'class_id', p_class_id, 'deactivated_count', v_deactivated);
end;
$$;

revoke all on function public.teacher_deactivate_class_codes(uuid) from public, anon, authenticated;
grant execute on function public.teacher_deactivate_class_codes(uuid) to authenticated;

-- 11k) teacher_revoke_guest_grants
create or replace function public.teacher_revoke_guest_grants(p_class_id uuid)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_revoked integer := 0;
begin
  if auth.uid() is null or not private.is_teacher() then
    raise exception 'Teacher access required';
  end if;

  if p_class_id is null or not exists (select 1 from public.classes where id = p_class_id) then
    return jsonb_build_object('ok', false, 'error', 'Class not found.');
  end if;

  update public.class_guest_grants
  set revoked = true
  where class_id = p_class_id and revoked = false and expires_at > now();
  get diagnostics v_revoked = row_count;

  return jsonb_build_object('ok', true, 'class_id', p_class_id, 'revoked_count', v_revoked);
end;
$$;

revoke all on function public.teacher_revoke_guest_grants(uuid) from public, anon, authenticated;
grant execute on function public.teacher_revoke_guest_grants(uuid) to authenticated;

-- 11l) teacher_set_review_grant: enables or disables cross-course review access for a class
create or replace function public.teacher_set_review_grant(
  p_class_id uuid,
  p_target_course_id text,
  p_enabled boolean default true
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid uuid;
  v_class record;
  v_target text;
begin
  v_uid := auth.uid();
  if v_uid is null or not private.is_teacher() then
    raise exception 'Teacher access required';
  end if;

  select id, course_id into v_class from public.classes where id = p_class_id;
  if not found then
    return jsonb_build_object('ok', false, 'error', 'Class not found.');
  end if;

  v_target := lower(btrim(coalesce(p_target_course_id, '')));
  if not exists (select 1 from public.courses where id = v_target and active = true) then
    return jsonb_build_object('ok', false, 'error', 'Target course not found.');
  end if;
  if v_target = v_class.course_id then
    return jsonb_build_object('ok', false, 'error', 'A class cannot grant review access to its own course.');
  end if;

  insert into public.review_grants (class_id, target_course_id, enabled, created_by)
  values (p_class_id, v_target, coalesce(p_enabled, true), v_uid)
  on conflict (class_id, target_course_id) do update set
    enabled = excluded.enabled,
    updated_at = now();

  return jsonb_build_object(
    'ok', true,
    'class_id', p_class_id,
    'target_course_id', v_target,
    'enabled', coalesce(p_enabled, true)
  );
end;
$$;

revoke all on function public.teacher_set_review_grant(uuid, text, boolean) from public, anon, authenticated;
grant execute on function public.teacher_set_review_grant(uuid, text, boolean) to authenticated;

-- 11m) teacher_get_class_overview (optionally filtered by p_course_id)
create or replace function public.teacher_get_class_overview(
  p_course_id text default null
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_filter_cid text;
  v_classes jsonb := '[]'::jsonb;
begin
  if auth.uid() is null or not private.is_teacher() then
    raise exception 'Teacher access required';
  end if;

  v_filter_cid := nullif(lower(btrim(coalesce(p_course_id, ''))), '');

  select coalesce(
    jsonb_agg(
      jsonb_build_object(
        'class_id', row_data.id,
        'id', row_data.id,
        'course_id', row_data.course_id,
        'course_key', row_data.course_key,
        'display_name', row_data.display_name,
        'academic_year', row_data.academic_year,
        'sign_in_method', row_data.sign_in_method,
        'roster_required', row_data.roster_required,
        'enrollment_open', row_data.enrollment_open,
        'active', row_data.active,
        'calendar', row_data.calendar,
        'checkpoint_policy', row_data.checkpoint_policy,
        'review_courses', row_data.review_courses,
        'active_code', row_data.active_code,
        'has_active_code', row_data.has_active_code,
        'code_expired', row_data.code_expired,
        'code_expires_at', row_data.code_expires_at,
        'code_created_at', row_data.code_created_at,
        'enrolled_count', row_data.enrolled_count,
        'roster_count', row_data.roster_count,
        'active_guest_grants', row_data.active_guest_grants,
        'progress_summary', jsonb_build_object(
          'students_with_progress', row_data.students_with_progress,
          'avg_xp', row_data.avg_xp,
          'avg_league_score', row_data.avg_league_score,
          'total_solved', row_data.total_solved,
          'avg_solved', row_data.avg_solved,
          'recent_active_7d', row_data.recent_active_7d
        ),
        'created_at', row_data.created_at,
        'updated_at', row_data.updated_at
      )
      order by row_data.created_at asc
    ),
    '[]'::jsonb
  )
  into v_classes
  from (
    select
      c.id,
      c.course_id,
      c.course_key,
      c.display_name,
      c.academic_year,
      c.sign_in_method,
      c.roster_required,
      c.enrollment_open,
      c.active,
      c.calendar,
      c.checkpoint_policy,
      c.created_at,
      c.updated_at,
      coalesce((
        select jsonb_agg(rg.target_course_id order by rg.target_course_id)
        from public.review_grants rg
        where rg.class_id = c.id and rg.enabled = true
      ), '[]'::jsonb) as review_courses,
      case when lc.id is not null then nullif(btrim(coalesce(v.active_code, '')), '') else null end as active_code,
      (lc.id is not null and (lc.expires_at is null or lc.expires_at > now())) as has_active_code,
      (lc.id is not null and lc.expires_at is not null and lc.expires_at <= now()) as code_expired,
      lc.expires_at as code_expires_at,
      lc.created_at as code_created_at,
      coalesce(st.enrolled_count, 0) as enrolled_count,
      coalesce(st.roster_count, 0) as roster_count,
      coalesce(gg_stats.active_guest_grants, 0) as active_guest_grants,
      coalesce(st.students_with_progress, 0) as students_with_progress,
      coalesce(st.avg_xp, 0) as avg_xp,
      coalesce(st.avg_league_score, 0) as avg_league_score,
      coalesce(st.total_solved, 0) as total_solved,
      coalesce(st.avg_solved, 0) as avg_solved,
      coalesce(st.recent_active_7d, 0) as recent_active_7d
    from public.classes c
    left join public.teacher_class_code_vault v on v.class_id = c.id
    left join lateral (
      select cac.id, cac.expires_at, cac.created_at
      from public.class_access_codes cac
      where cac.class_id = c.id and cac.active = true
      order by cac.created_at desc
      limit 1
    ) lc on true
    left join lateral (
      select
        count(*)::integer as enrolled_count,
        count(*) filter (where s.student_no is not null)::integer as roster_count,
        count(pp.student_id)::integer as students_with_progress,
        coalesce(round(avg(case when le.student_id is not null then greatest(0, le.authoritative_xp)::numeric else null end))::integer, 0) as avg_xp,
        coalesce(round(avg(case when le.student_id is not null then greatest(0, le.league_score)::numeric else null end))::integer, 0) as avg_league_score,
        coalesce(sum(
          case
            when le.student_id is not null and coalesce(le.league_breakdown ->> 'distinct_claims', '') ~ '^\d+$'
              then (le.league_breakdown ->> 'distinct_claims')::integer
            when pp.student_id is not null and jsonb_typeof(pp.state -> 'done') = 'object'
              then (select count(*)::integer from jsonb_object_keys(pp.state -> 'done'))
            else 0
          end
        )::integer, 0) as total_solved,
        coalesce(round(avg(
          case
            when le.student_id is not null and coalesce(le.league_breakdown ->> 'distinct_claims', '') ~ '^\d+$'
              then (le.league_breakdown ->> 'distinct_claims')::numeric
            when pp.student_id is not null and jsonb_typeof(pp.state -> 'done') = 'object'
              then (select count(*)::numeric from jsonb_object_keys(pp.state -> 'done'))
            when pp.student_id is not null then 0
            else null
          end
        ), 1), 0) as avg_solved,
        count(*) filter (where pp.updated_at >= now() - interval '7 days')::integer as recent_active_7d
      from public.class_memberships cm
      join public.students s on s.id = cm.student_id
      left join public.player_progress pp
        on pp.student_id = s.id and pp.course_id = c.course_id
      left join public.league_evidence le
        on le.student_id = s.id and le.course_id = c.course_id
      where cm.class_id = c.id
        and cm.active = true
        and cm.role = 'student'
        and (s.auth_user_id is null or not exists (select 1 from public.user_roles ur where ur.user_id = s.auth_user_id and ur.role = 'teacher'))
    ) st on true
    left join lateral (
      select count(*)::integer as active_guest_grants
      from public.class_guest_grants gg
      where gg.class_id = c.id and gg.revoked = false and gg.expires_at > now()
    ) gg_stats on true
    where c.active = true
      and (v_filter_cid is null or c.course_id = v_filter_cid)
  ) as row_data;

  return jsonb_build_object('ok', true, 'classes', v_classes);
end;
$$;

revoke all on function public.teacher_get_class_overview(text) from public, anon, authenticated;
grant execute on function public.teacher_get_class_overview(text) to authenticated;

-- 11n) teacher_get_class_progress: teacher-only course/class progress rows (supports both Google & PIN)
create or replace function public.teacher_get_class_progress(
  p_class_id uuid default null,
  p_course_id text default null
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_cid text;
  v_rows jsonb := '[]'::jsonb;
begin
  if auth.uid() is null or not private.is_teacher() then
    raise exception 'Teacher access required';
  end if;

  if p_class_id is not null then
    select c.course_id into v_cid from public.classes c where c.id = p_class_id;
    if not found then
      return jsonb_build_object('ok', false, 'error', 'Class not found.');
    end if;

    select coalesce(jsonb_agg(
      jsonb_build_object(
        'student_id', s.id,
        'student_no', s.student_no,
        'full_name', s.full_name,
        'course_id', v_cid,
        'class_id', p_class_id,
        'state', coalesce(pp.state, '{}'::jsonb),
        'updated_at', pp.updated_at
      )
      order by pp.updated_at desc nulls last, s.full_name asc
    ), '[]'::jsonb)
    into v_rows
    from public.class_memberships cm
    join public.students s on s.id = cm.student_id
    left join public.player_progress pp on pp.student_id = s.id and pp.course_id = v_cid
    where cm.class_id = p_class_id and cm.active = true and cm.role = 'student';
  else
    v_cid := nullif(lower(btrim(coalesce(p_course_id, ''))), '');

    select coalesce(jsonb_agg(
      jsonb_build_object(
        'student_id', pp.student_id,
        'student_no', s.student_no,
        'full_name', s.full_name,
        'course_id', pp.course_id,
        'class_id', pp.class_id,
        'state', pp.state,
        'updated_at', pp.updated_at
      )
      order by pp.updated_at desc
    ), '[]'::jsonb)
    into v_rows
    from public.player_progress pp
    join public.students s on s.id = pp.student_id
    where (v_cid is null or pp.course_id = v_cid);
  end if;

  return jsonb_build_object('ok', true, 'rows', v_rows);
end;
$$;

revoke all on function public.teacher_get_class_progress(uuid, text) from public, anon, authenticated;
grant execute on function public.teacher_get_class_progress(uuid, text) to authenticated;

-- 11o) teacher_get_league_analytics: course/class-scoped League analytics for both Google & PIN students
create or replace function public.teacher_get_league_analytics(p_class_id uuid default null)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_class record;
  v_entries jsonb := '[]'::jsonb;
  v_rank_dist jsonb;
  v_summary jsonb;
begin
  if auth.uid() is null or not private.is_teacher() then
    raise exception 'Teacher access required';
  end if;

  if p_class_id is not null then
    select id, course_id, course_key, display_name, academic_year
    into v_class from public.classes where id = p_class_id and active = true;
  else
    select id, course_id, course_key, display_name, academic_year
    into v_class from public.classes where active = true order by created_at asc limit 1;
  end if;

  if not found then
    return jsonb_build_object('ok', false, 'error', 'Class not found.');
  end if;

  with roster as (
    select
      s.id as student_id,
      s.student_no,
      cm.joined_at,
      coalesce(
        nullif(left(btrim(split_part(coalesce(pp.state ->> 'name', ''), '@', 1)), 40), ''),
        nullif(left(btrim(s.full_name), 40), ''),
        'Student ' || row_number() over (order by cm.joined_at asc)
      ) as display_name,
      greatest(0, coalesce(le.league_score, 0))::integer as league_score,
      coalesce(nullif(btrim(le.explorer_rank), ''), 'Rookie') as explorer_rank,
      greatest(1, least(7, coalesce(le.explorer_tier, 1)))::smallint as explorer_tier,
      greatest(0, coalesce(le.authoritative_xp, 0))::integer as xp,
      greatest(0, coalesce(pp.legacy_xp_offset, 0))::integer as legacy_xp_offset,
      greatest(1, coalesce(le.authoritative_level, 1))::integer as lvl,
      greatest(0, coalesce(le.weeks_covered, 0))::integer as weeks_covered,
      greatest(0, coalesce(le.strong_topics, 0))::integer as strong_topics,
      greatest(0, coalesce(le.mastered_topics, 0))::integer as mastered_topics,
      greatest(0, coalesce(le.bosses_defeated, 0))::integer as bosses_defeated,
      case when coalesce(le.league_breakdown ->> 'activity_families', '') ~ '^\d+$' then (le.league_breakdown ->> 'activity_families')::integer else 0 end as activity_families,
      case when coalesce(le.league_breakdown ->> 'active_days', '') ~ '^\d+$' then (le.league_breakdown ->> 'active_days')::integer else 0 end as active_days,
      coalesce(rc_stats.distinct_claims, 0) as distinct_claims,
      case when coalesce(le.league_breakdown ->> 'server_streak', '') ~ '^\d+$' then (le.league_breakdown ->> 'server_streak')::integer else 0 end as streak,
      coalesce(le.league_breakdown, '{}'::jsonb) as breakdown,
      coalesce(rc_stats.last_claim_at, pp.updated_at) as last_activity_at,
      coalesce(audit_stats.duplicate_rejections, 0)::integer as duplicate_rejections,
      coalesce(audit_stats.rate_limit_hits, 0)::integer as rate_limit_hits,
      coalesce(audit_stats.attempt_rejections, 0)::integer as attempt_rejections,
      case when coalesce(audit_stats.timed_claims_count, 0) >= 5 then coalesce(audit_stats.near_zero_raw, 0)::integer else 0 end as near_zero_duration_count,
      coalesce(burst_stats.peak_claims_per_min, 0)::integer as peak_claims_per_min
    from public.class_memberships cm
    join public.students s on s.id = cm.student_id
    left join public.league_evidence le on le.student_id = s.id and le.course_id = v_class.course_id
    left join public.player_progress pp on pp.student_id = s.id and pp.course_id = v_class.course_id
    left join lateral (
      select
        count(distinct rc.activity_id) filter (
          where rc.reward_type not in ('first_no_hint', 'first_harder_variant', 'first_transfer', 'star_2', 'star_3', 'boss_raid_daily')
        )::integer as distinct_claims,
        max(rc.awarded_at) as last_claim_at
      from public.reward_claims rc
      where rc.student_id = s.id and rc.course_id = v_class.course_id
    ) rc_stats on true
    left join lateral (
      select
        count(*) filter (where cal.event_type = 'duplicate_rejected')::integer as duplicate_rejections,
        count(*) filter (where cal.event_type = 'rate_limited')::integer as rate_limit_hits,
        count(*) filter (where cal.event_type in ('attempt_replayed', 'attempt_expired', 'invalid_attempt'))::integer as attempt_rejections,
        count(*) filter (where cal.event_type = 'reward_claimed' and cal.duration_ms is not null)::integer as timed_claims_count,
        count(*) filter (where cal.event_type = 'reward_claimed' and cal.duration_ms is not null and cal.duration_ms < 1500)::integer as near_zero_raw
      from public.competitive_audit_log cal
      where cal.student_id = s.id and (cal.course_id is null or cal.course_id = v_class.course_id)
    ) audit_stats on true
    left join lateral (
      select coalesce(max(per_min.cnt), 0)::integer as peak_claims_per_min
      from (
        select count(*)::integer as cnt
        from public.reward_claims rc
        where rc.student_id = s.id and rc.course_id = v_class.course_id and rc.reward_type <> 'legacy_backfill'
        group by date_trunc('minute', rc.awarded_at at time zone 'UTC')
      ) per_min
    ) burst_stats on true
    where cm.class_id = v_class.id
      and cm.active = true
      and cm.role = 'student'
      and (s.auth_user_id is null or not exists (select 1 from public.user_roles ur where ur.user_id = s.auth_user_id and ur.role = 'teacher'))
  ),
  flagged as (
    select
      r.*,
      row_number() over (order by r.league_score desc, r.weeks_covered desc, r.strong_topics desc, r.xp desc, r.joined_at asc) as rn,
      (
        select coalesce(jsonb_agg(fl.flag_name), '[]'::jsonb)
        from (
          select 'narrow_weeks'::text as flag_name where r.distinct_claims >= 6 and r.weeks_covered <= 1
          union all
          select 'single_mode'::text as flag_name where r.distinct_claims >= 5 and r.activity_families <= 1
          union all
          select 'xp_inflation_flag'::text as flag_name where r.xp > greatest(400, r.distinct_claims * 180)
        ) fl
      ) as flags,
      case
        when r.rate_limit_hits >= 3 or r.duplicate_rejections >= 25 or r.peak_claims_per_min >= 15
          or r.near_zero_duration_count >= 10 or r.xp > greatest(400, r.distinct_claims * 180)
        then 'review_recommended'
        else 'normal'
      end as review_status
    from roster r
  )
  select
    coalesce(
      jsonb_agg(
        jsonb_build_object(
          'rank', f.rn, 'student_id', f.student_id, 'student_no', f.student_no, 'name', f.display_name,
          'league_score', f.league_score, 'explorer_rank', f.explorer_rank, 'explorer_tier', f.explorer_tier,
          'xp', f.xp, 'legacy_xp_offset', f.legacy_xp_offset, 'level', f.lvl,
          'weeks_covered', f.weeks_covered, 'strong_topics', f.strong_topics, 'mastered_topics', f.mastered_topics,
          'bosses_defeated', f.bosses_defeated, 'distinct_claims', f.distinct_claims,
          'activity_families', f.activity_families, 'active_days', f.active_days,
          'solved_count', f.distinct_claims, 'streak', f.streak, 'breakdown', f.breakdown,
          'flags', f.flags, 'review_status', f.review_status,
          'duplicate_rejections', f.duplicate_rejections, 'rate_limit_hits', f.rate_limit_hits,
          'attempt_rejections', f.attempt_rejections, 'near_zero_duration_count', f.near_zero_duration_count,
          'peak_claims_per_min', f.peak_claims_per_min, 'last_activity_at', f.last_activity_at
        )
        order by f.rn asc
      ),
      '[]'::jsonb
    ),
    jsonb_build_object(
      'Rookie', count(*) filter (where f.explorer_rank = 'Rookie'),
      'Wanderer', count(*) filter (where f.explorer_rank = 'Wanderer'),
      'Explorer', count(*) filter (where f.explorer_rank = 'Explorer'),
      'Investigator', count(*) filter (where f.explorer_rank = 'Investigator'),
      'Pathfinder', count(*) filter (where f.explorer_rank = 'Pathfinder'),
      'Code Adventurer', count(*) filter (where f.explorer_rank = 'Code Adventurer'),
      'Master Explorer', count(*) filter (where f.explorer_rank = 'Master Explorer')
    ),
    jsonb_build_object(
      'enrolled_count', count(*)::integer,
      'active_students', count(*) filter (where f.distinct_claims > 0 or f.xp > 0)::integer,
      'avg_league_score', coalesce(round(avg(f.league_score), 1), 0),
      'avg_weeks_covered', coalesce(round(avg(f.weeks_covered), 1), 0),
      'avg_xp', coalesce(round(avg(f.xp))::integer, 0),
      'avg_strong_topics', coalesce(round(avg(f.strong_topics), 1), 0),
      'flagged_count', count(*) filter (where jsonb_array_length(f.flags) > 0)::integer,
      'inflation_flagged_count', count(*) filter (where f.flags ? 'xp_inflation_flag')::integer,
      'review_recommended_count', count(*) filter (where f.review_status = 'review_recommended')::integer
    )
  into v_entries, v_rank_dist, v_summary
  from flagged f;

  return jsonb_build_object(
    'ok', true,
    'class_id', v_class.id,
    'course_id', v_class.course_id,
    'course_key', v_class.course_key,
    'display_name', v_class.display_name,
    'academic_year', v_class.academic_year,
    'formula_version', 'v1',
    'rank_distribution', coalesce(v_rank_dist, '{}'::jsonb),
    'summary', coalesce(v_summary, '{}'::jsonb),
    'entries', coalesce(v_entries, '[]'::jsonb)
  );
end;
$$;

revoke all on function public.teacher_get_league_analytics(uuid) from public, anon, authenticated;
grant execute on function public.teacher_get_league_analytics(uuid) to authenticated;

-- 11p) teacher_recompute_class_league
create or replace function public.teacher_recompute_class_league(p_class_id uuid default null)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid uuid;
  v_class record;
  v_stu record;
  v_recomputed integer := 0;
begin
  v_uid := auth.uid();
  if v_uid is null or not private.is_teacher() then
    raise exception 'Teacher access required';
  end if;

  if p_class_id is not null then
    select id, course_id, course_key, display_name
    into v_class from public.classes where id = p_class_id and active = true;
  else
    select id, course_id, course_key, display_name
    into v_class from public.classes where active = true order by created_at asc limit 1;
  end if;

  if not found then
    return jsonb_build_object('ok', false, 'error', 'Class not found.');
  end if;

  for v_stu in
    select cm.student_id
    from public.class_memberships cm
    join public.students s on s.id = cm.student_id
    where cm.class_id = v_class.id
      and cm.active = true
      and cm.role = 'student'
      and (s.auth_user_id is null or not exists (select 1 from public.user_roles ur where ur.user_id = s.auth_user_id and ur.role = 'teacher'))
  loop
    perform private.refresh_student_course_metrics(v_stu.student_id, v_class.course_id, v_class.id);
    v_recomputed := v_recomputed + 1;
  end loop;

  perform private.log_competitive_event(
    null, v_uid, v_class.course_id, 'league_recomputed', null, null, null, null,
    jsonb_build_object('class_id', v_class.id, 'recomputed_count', v_recomputed)
  );

  return jsonb_build_object(
    'ok', true,
    'class_id', v_class.id,
    'course_id', v_class.course_id,
    'course_key', v_class.course_key,
    'display_name', v_class.display_name,
    'recomputed_count', v_recomputed
  );
end;
$$;

revoke all on function public.teacher_recompute_class_league(uuid) from public, anon, authenticated;
grant execute on function public.teacher_recompute_class_league(uuid) to authenticated;

-- 11q) get_vault_status: teacher-only diagnostic count of answer vault & grader cases (total & per-course)
create or replace function public.get_vault_status(p_course_id text default null)
returns jsonb
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_cid text;
  v_ak_count integer;
  v_gc_count integer;
  v_ak_kinds jsonb;
  v_gc_kinds jsonb;
  v_ak_by_course jsonb;
  v_gc_by_course jsonb;
begin
  if auth.uid() is null or not private.is_teacher() then
    raise exception 'Teacher access required';
  end if;

  v_cid := nullif(lower(btrim(coalesce(p_course_id, ''))), '');

  select count(*) into v_ak_count
  from public.teacher_answer_keys
  where v_cid is null or course_id = v_cid;

  select count(*) into v_gc_count
  from public.grader_cases
  where v_cid is null or course_id = v_cid;

  select coalesce(jsonb_object_agg(kind, cnt), '{}'::jsonb) into v_ak_kinds
  from (select kind, count(*) as cnt from public.teacher_answer_keys where v_cid is null or course_id = v_cid group by kind) t;

  select coalesce(jsonb_object_agg(kind, cnt), '{}'::jsonb) into v_gc_kinds
  from (select kind, count(*) as cnt from public.grader_cases where v_cid is null or course_id = v_cid group by kind) t;

  select coalesce(jsonb_object_agg(course_id, cnt), '{}'::jsonb) into v_ak_by_course
  from (select course_id, count(*) as cnt from public.teacher_answer_keys group by course_id) t;

  select coalesce(jsonb_object_agg(course_id, cnt), '{}'::jsonb) into v_gc_by_course
  from (select course_id, count(*) as cnt from public.grader_cases group by course_id) t;

  return jsonb_build_object(
    'ok', true,
    'course_id', v_cid,
    'answer_keys_count', v_ak_count,
    'grader_cases_count', v_gc_count,
    'answer_keys_by_kind', v_ak_kinds,
    'grader_cases_by_kind', v_gc_kinds,
    'answer_keys_by_course', v_ak_by_course,
    'grader_cases_by_course', v_gc_by_course
  );
end;
$$;

revoke all on function public.get_vault_status(text) from public, anon, authenticated;
grant execute on function public.get_vault_status(text) to authenticated;

-- Harden Supabase's pre-installed event trigger helper if present
do $$
begin
  if exists (
    select 1
    from pg_proc p
    join pg_namespace n on n.oid = p.pronamespace
    where n.nspname = 'public'
      and p.proname = 'rls_auto_enable'
      and pg_catalog.pg_get_function_identity_arguments(p.oid) = ''
  ) then
    execute 'revoke all on function public.rls_auto_enable() from public, anon, authenticated';
  end if;
end
$$;

commit;

-- ---------------------------------------------------------------------------
-- Verification summary (safe read-only metadata queries)
-- ---------------------------------------------------------------------------
select c.relname as table_name, c.relrowsecurity as rls_enabled
from pg_class c
join pg_namespace n on n.oid = c.relnamespace
where n.nspname = 'public'
  and c.relkind = 'r'
order by c.relname;
