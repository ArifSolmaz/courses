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
  project_policy jsonb not null default '{"steps_weight_pct":30,"demos_weight_pct":30,"final_weight_pct":40,"late_step_score_pct":0,"require_final_pass":true}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.classes
  add column if not exists project_policy jsonb not null
    default '{"steps_weight_pct":30,"demos_weight_pct":30,"final_weight_pct":40,"late_step_score_pct":0,"require_final_pass":true}'::jsonb;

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

-- Cross-course review practice activity log (written & read ONLY via SECURITY DEFINER RPCs; zero direct client access)
create table if not exists public.review_activity (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references public.students(id) on delete cascade,
  source_class_id uuid not null references public.classes(id) on delete cascade,
  source_course_id text not null references public.courses(id),
  review_course_id text not null references public.courses(id),
  item_id text not null check (length(btrim(item_id)) between 1 and 120),
  skill_id text check (skill_id is null or length(btrim(skill_id)) <= 80),
  visited_count integer not null default 1 check (visited_count >= 1),
  completed boolean not null default false,
  first_visited_at timestamptz not null default now(),
  last_visited_at timestamptz not null default now(),
  completed_at timestamptz,
  constraint review_activity_student_source_course_item_uniq
    unique (student_id, source_class_id, review_course_id, item_id)
);

create index if not exists idx_review_activity_source_class_student
  on public.review_activity (source_class_id, student_id);

create index if not exists idx_review_activity_student_review_course
  on public.review_activity (student_id, review_course_id);

alter table public.review_activity enable row level security;
revoke all on table public.review_activity from public, anon, authenticated;

do $$
declare
  p record;
begin
  for p in
    select policyname from pg_policies
    where schemaname = 'public' and tablename = 'review_activity'
  loop
    execute format('drop policy %I on public.review_activity', p.policyname);
  end loop;
end
$$;

create policy "no direct client access to review activity"
on public.review_activity
for all
to authenticated
using (false)
with check (false);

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
  ('build_structure', 'Structure Lab', 15),
  ('trace_structure', 'Trace It', 15),
  ('measure_ops', 'Complexity Lab', 15),
  ('write_tests', 'Write the Tests', 15),
  ('refactor', 'Refactor', 15),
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
    'algo_arena', 'trace', 'measure', 'build_structure', 'trace_structure', 'measure_ops',
    'write_tests', 'refactor', 'checkpoint', 'diagnostic', 'project'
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

alter table public.challenge_attempts drop constraint if exists challenge_attempts_activity_family_check;
alter table public.challenge_attempts add constraint challenge_attempts_activity_family_check check (activity_family in (
  'code', 'quiz', 'bug', 'codebots', 'decompose', 'parsons', 'explain',
  'arena_duel', 'bugbot', 'professor', 'golf', 'escape',
  'output_race', 'detective', 'daily_bite', 'drill',
  'boss_defeat', 'boss_raid', 'mock_final', 'sensor_project', 'class_battle',
  'algo_arena', 'trace', 'measure', 'build_structure', 'trace_structure', 'measure_ops',
  'write_tests', 'refactor', 'checkpoint', 'diagnostic', 'project'
));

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
    'algo_arena', 'trace', 'measure', 'build_structure', 'trace_structure', 'measure_ops',
    'write_tests', 'refactor', 'checkpoint', 'diagnostic', 'project'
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

alter table public.reward_claims drop constraint if exists reward_claims_activity_family_check;
alter table public.reward_claims add constraint reward_claims_activity_family_check check (activity_family in (
  'code', 'quiz', 'bug', 'codebots', 'decompose', 'parsons', 'explain',
  'arena_duel', 'bugbot', 'professor', 'golf', 'escape',
  'output_race', 'detective', 'daily_bite', 'drill',
  'boss_defeat', 'boss_raid', 'mock_final', 'sensor_project', 'class_battle',
  'algo_arena', 'trace', 'measure', 'build_structure', 'trace_structure', 'measure_ops',
  'write_tests', 'refactor', 'checkpoint', 'diagnostic', 'project'
));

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

-- Checkpoints, Checkpoint Attempts, Placement Diagnostics & Server-Computed Grades (Step 3)
-- Idempotent upgrade guard if migrating from a Step 2 placeholder database
do $$
begin
  if exists (
    select 1 from information_schema.tables
    where table_schema = 'public' and table_name = 'checkpoints'
  ) and not exists (
    select 1 from information_schema.columns
    where table_schema = 'public' and table_name = 'checkpoints' and column_name = 'student_id'
  ) then
    drop table if exists public.grades cascade;
    drop table if exists public.checkpoints cascade;
  elsif exists (
    select 1 from information_schema.tables
    where table_schema = 'public' and table_name = 'grades'
  ) and not exists (
    select 1 from information_schema.columns
    where table_schema = 'public' and table_name = 'grades' and column_name = 'component'
  ) then
    drop table if exists public.grades cascade;
  end if;
end
$$;

-- Per-student, per-class, per-week checkpoint summary (written ONLY by server RPCs)
create table if not exists public.checkpoints (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references public.students(id) on delete cascade,
  class_id uuid not null references public.classes(id) on delete cascade,
  course_id text not null references public.courses(id),
  week smallint not null check (week between 1 and 20),
  first_attempt_score numeric(5,2) check (first_attempt_score is null or first_attempt_score between 0 and 100),
  best_before_due_score numeric(5,2) check (best_before_due_score is null or best_before_due_score between 0 and 100),
  best_after_due_score numeric(5,2) check (best_after_due_score is null or best_after_due_score between 0 and 100),
  effective_score numeric(5,2) check (effective_score is null or effective_score between 0 and 100),
  attempt_count integer not null default 0 check (attempt_count >= 0),
  first_submitted_at timestamptz,
  last_submitted_at timestamptz,
  due_at timestamptz,
  is_late boolean not null default false,
  excused boolean not null default false,
  excused_reason text,
  excused_by uuid references auth.users(id) on delete set null,
  excused_at timestamptz,
  active_attempt_id uuid,
  last_variant_index integer,
  status text not null default 'not_started'
    check (status in ('not_started', 'in_progress', 'submitted', 'late', 'excused')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint checkpoints_student_class_week_uniq unique (student_id, class_id, week)
);

create index if not exists idx_checkpoints_class_week
  on public.checkpoints (class_id, week);

create index if not exists idx_checkpoints_student_class
  on public.checkpoints (student_id, class_id);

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

create policy "students read own checkpoints or teacher reads all"
on public.checkpoints
for select
to authenticated
using (
  (student_id = (select private.student_id_for_auth_uid()) and not (select private.is_teacher()))
  or (select private.is_teacher())
);

-- Individual server-graded checkpoint attempts (RLS enabled, ZERO direct client access)
create table if not exists public.checkpoint_attempts (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references public.students(id) on delete cascade,
  class_id uuid not null references public.classes(id) on delete cascade,
  course_id text not null references public.courses(id),
  week smallint not null check (week between 1 and 20),
  attempt_number integer not null check (attempt_number >= 1),
  variant_index integer not null default 0 check (variant_index >= 0),
  variant_seed text not null check (length(btrim(variant_seed)) between 1 and 64),
  item_ids jsonb not null default '[]'::jsonb,
  started_at timestamptz not null default now(),
  submitted_at timestamptz,
  due_at timestamptz,
  is_late boolean not null default false,
  raw_score numeric(5,2) check (raw_score is null or raw_score between 0 and 100),
  item_results jsonb not null default '[]'::jsonb,
  status text not null default 'in_progress'
    check (status in ('in_progress', 'submitted', 'expired')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint checkpoint_attempts_student_class_week_num_uniq unique (student_id, class_id, week, attempt_number)
);

create index if not exists idx_checkpoint_attempts_class_week
  on public.checkpoint_attempts (class_id, week, status);

create index if not exists idx_checkpoint_attempts_student_class_week
  on public.checkpoint_attempts (student_id, class_id, week, attempt_number desc);

drop trigger if exists trg_checkpoint_attempts_updated_at on public.checkpoint_attempts;
create trigger trg_checkpoint_attempts_updated_at
before update on public.checkpoint_attempts
for each row execute function public.set_updated_at();

alter table public.checkpoint_attempts enable row level security;
revoke all on table public.checkpoint_attempts from public, anon, authenticated;

do $$
declare
  p record;
begin
  for p in
    select policyname from pg_policies
    where schemaname = 'public' and tablename = 'checkpoint_attempts'
  loop
    execute format('drop policy %I on public.checkpoint_attempts', p.policyname);
  end loop;
end
$$;

create policy "no direct client access to checkpoint attempts"
on public.checkpoint_attempts
for all
to authenticated
using (false)
with check (false);

-- Ungraded placement diagnostic results (RLS enabled, ZERO direct client access, NEVER affects grades)
create table if not exists public.diagnostic_results (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references public.students(id) on delete cascade,
  class_id uuid references public.classes(id) on delete set null,
  course_id text not null references public.courses(id),
  diagnostic_id text not null check (length(btrim(diagnostic_id)) between 1 and 120),
  overall_score numeric(5,2) not null default 0 check (overall_score between 0 and 100),
  skill_scores jsonb not null default '{}'::jsonb,
  weak_skills jsonb not null default '[]'::jsonb,
  item_results jsonb not null default '[]'::jsonb,
  counts_toward_grade boolean not null default false check (counts_toward_grade = false),
  completed_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint diagnostic_results_student_course_diag_uniq unique (student_id, course_id, diagnostic_id)
);

create index if not exists idx_diagnostic_results_class_course
  on public.diagnostic_results (class_id, course_id);

drop trigger if exists trg_diagnostic_results_updated_at on public.diagnostic_results;
create trigger trg_diagnostic_results_updated_at
before update on public.diagnostic_results
for each row execute function public.set_updated_at();

alter table public.diagnostic_results enable row level security;
revoke all on table public.diagnostic_results from public, anon, authenticated;

do $$
declare
  p record;
begin
  for p in
    select policyname from pg_policies
    where schemaname = 'public' and tablename = 'diagnostic_results'
  loop
    execute format('drop policy %I on public.diagnostic_results', p.policyname);
  end loop;
end
$$;

create policy "no direct client access to diagnostic results"
on public.diagnostic_results
for all
to authenticated
using (false)
with check (false);

-- Server-computed per-student, per-class grade components (ZERO client writes!)
create table if not exists public.grades (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references public.students(id) on delete cascade,
  class_id uuid not null references public.classes(id) on delete cascade,
  course_id text not null references public.courses(id),
  component text not null default 'checkpoints'
    check (component in ('checkpoints', 'final_exam', 'project', 'overall')),
  score numeric(5,2) check (score is null or score between 0 and 100),
  max_score numeric(5,2) not null default 100 check (max_score > 0),
  weight_pct numeric(5,2) not null default 20 check (weight_pct between 0 and 100),
  weighted_score numeric(6,2) check (weighted_score is null or weighted_score >= 0),
  breakdown jsonb not null default '{}'::jsonb,
  computed_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint grades_student_class_component_uniq unique (student_id, class_id, component)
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
    'trace', 'measure', 'build_structure', 'trace_structure', 'measure_ops',
    'algo_arena', 'write_tests', 'refactor', 'diagnostic'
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

alter table public.teacher_answer_keys drop constraint if exists teacher_answer_keys_kind_check;
alter table public.teacher_answer_keys add constraint teacher_answer_keys_kind_check check (kind in (
  'code', 'quiz', 'bug', 'parsons', 'bot', 'bugbot',
  'golf', 'professor', 'escape', 'explain', 'decompose',
  'trace', 'measure', 'build_structure', 'trace_structure', 'measure_ops',
  'algo_arena', 'write_tests', 'refactor', 'diagnostic'
));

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
    'professor', 'decompose', 'trace', 'measure', 'build_structure', 'trace_structure', 'measure_ops',
    'algo_arena', 'write_tests', 'refactor'
  )),
  payload jsonb not null default '{}'::jsonb,
  specs jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

alter table public.grader_cases drop constraint if exists grader_cases_kind_check;
alter table public.grader_cases add constraint grader_cases_kind_check check (kind in (
  'code', 'bug', 'parsons', 'bot', 'bugbot', 'golf',
  'professor', 'decompose', 'trace', 'measure', 'build_structure', 'trace_structure', 'measure_ops',
  'algo_arena', 'write_tests', 'refactor'
));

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
-- 3b) Step 7: Term Projects Tables (CP2 & DSA — RLS enabled, ZERO direct client access)
-- ---------------------------------------------------------------------------

-- Project catalog definitions (12 projects per course, weekly steps metadata)
create table if not exists public.project_definitions (
  course_id text not null references public.courses(id) on delete cascade,
  project_slug text not null check (project_slug ~ '^[a-z0-9][a-z0-9_-]{0,63}$'),
  project_number integer not null check (project_number between 1 and 99),
  title text not null check (length(btrim(title)) between 1 and 160),
  summary text not null default '',
  steps_meta jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (course_id, project_slug)
);

create index if not exists idx_project_definitions_course_num
  on public.project_definitions (course_id, project_number);

drop trigger if exists trg_project_definitions_updated_at on public.project_definitions;
create trigger trg_project_definitions_updated_at
before update on public.project_definitions
for each row execute function public.set_updated_at();

alter table public.project_definitions enable row level security;
revoke all on table public.project_definitions from public, anon, authenticated;

do $$
declare
  p record;
begin
  for p in
    select policyname from pg_policies
    where schemaname = 'public' and tablename = 'project_definitions'
  loop
    execute format('drop policy %I on public.project_definitions', p.policyname);
  end loop;
end
$$;

create policy "no direct client access to project definitions"
on public.project_definitions
for all
to authenticated
using (false)
with check (false);

-- Per-step individualized datasets & SERVER-ONLY expected outputs (regular 0..39 + data-drop 40..44)
-- NEVER selectable by anon or authenticated clients; ONLY dataset_payload of own variant is returned via RPC!
create table if not exists public.project_step_variants (
  id uuid primary key default gen_random_uuid(),
  course_id text not null references public.courses(id) on delete cascade,
  project_slug text not null,
  step_id text not null check (length(btrim(step_id)) between 1 and 64),
  variant_index integer not null check (variant_index >= 0),
  is_data_drop boolean not null default false,
  seed integer not null default 0,
  dataset_payload jsonb not null default '{}'::jsonb,
  expected_output jsonb not null default '{}'::jsonb,
  fault_summary text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint project_step_variants_def_fk
    foreign key (course_id, project_slug)
    references public.project_definitions(course_id, project_slug)
    on delete cascade,
  constraint project_step_variants_unique
    unique (course_id, project_slug, step_id, variant_index)
);

create index if not exists idx_project_step_variants_lookup
  on public.project_step_variants (course_id, project_slug, step_id, is_data_drop, variant_index);

create index if not exists idx_project_step_variants_drop
  on public.project_step_variants (course_id, project_slug, is_data_drop, variant_index);

drop trigger if exists trg_project_step_variants_updated_at on public.project_step_variants;
create trigger trg_project_step_variants_updated_at
before update on public.project_step_variants
for each row execute function public.set_updated_at();

alter table public.project_step_variants enable row level security;
revoke all on table public.project_step_variants from public, anon, authenticated;

do $$
declare
  p record;
begin
  for p in
    select policyname from pg_policies
    where schemaname = 'public' and tablename = 'project_step_variants'
  loop
    execute format('drop policy %I on public.project_step_variants', p.policyname);
  end loop;
end
$$;

create policy "no direct client access to project step variants"
on public.project_step_variants
for all
to authenticated
using (false)
with check (false);

-- Per-student, per-class assigned term project & fixed variant_index (0..39)
create table if not exists public.project_assignments (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references public.students(id) on delete cascade,
  class_id uuid not null references public.classes(id) on delete cascade,
  course_id text not null references public.courses(id) on delete cascade,
  project_slug text not null,
  variant_index integer not null check (variant_index >= 0),
  assigned_at timestamptz not null default now(),
  assigned_by uuid references auth.users(id) on delete set null,
  updated_at timestamptz not null default now(),
  constraint project_assignments_def_fk
    foreign key (course_id, project_slug)
    references public.project_definitions(course_id, project_slug)
    on delete restrict,
  constraint project_assignments_student_class_uniq
    unique (student_id, class_id)
);

create index if not exists idx_project_assignments_class_slug
  on public.project_assignments (class_id, project_slug);

create index if not exists idx_project_assignments_student_course
  on public.project_assignments (student_id, course_id);

drop trigger if exists trg_project_assignments_updated_at on public.project_assignments;
create trigger trg_project_assignments_updated_at
before update on public.project_assignments
for each row execute function public.set_updated_at();

alter table public.project_assignments enable row level security;
revoke all on table public.project_assignments from public, anon, authenticated;

do $$
declare
  p record;
begin
  for p in
    select policyname from pg_policies
    where schemaname = 'public' and tablename = 'project_assignments'
  loop
    execute format('drop policy %I on public.project_assignments', p.policyname);
  end loop;
end
$$;

create policy "no direct client access to project assignments"
on public.project_assignments
for all
to authenticated
using (false)
with check (false);

-- Per-student, per-class, per-step server-graded submissions (written ONLY by submit_project_step)
create table if not exists public.project_step_submissions (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references public.students(id) on delete cascade,
  class_id uuid not null references public.classes(id) on delete cascade,
  course_id text not null references public.courses(id) on delete cascade,
  project_slug text not null,
  step_id text not null check (length(btrim(step_id)) between 1 and 64),
  variant_index integer not null check (variant_index >= 0),
  submitted_output jsonb,
  ops_count integer check (ops_count is null or ops_count >= 0),
  passed boolean not null default false,
  passed_on_time boolean not null default false,
  is_late boolean not null default false,
  due_at timestamptz,
  raw_score numeric(6,2) not null default 0 check (raw_score between 0 and 100),
  effective_score numeric(6,2) not null default 0 check (effective_score between 0 and 100),
  attempt_count integer not null default 1 check (attempt_count >= 1),
  first_submitted_at timestamptz not null default now(),
  last_submitted_at timestamptz not null default now(),
  first_passed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint project_step_submissions_student_class_step_uniq
    unique (student_id, class_id, step_id)
);

alter table public.project_step_submissions
  add column if not exists passed_on_time boolean not null default false;
alter table public.project_step_submissions
  add column if not exists first_passed_at timestamptz;

create index if not exists idx_project_step_submissions_class_student
  on public.project_step_submissions (class_id, student_id);

drop trigger if exists trg_project_step_submissions_updated_at on public.project_step_submissions;
create trigger trg_project_step_submissions_updated_at
before update on public.project_step_submissions
for each row execute function public.set_updated_at();

alter table public.project_step_submissions enable row level security;
revoke all on table public.project_step_submissions from public, anon, authenticated;

do $$
declare
  p record;
begin
  for p in
    select policyname from pg_policies
    where schemaname = 'public' and tablename = 'project_step_submissions'
  loop
    execute format('drop policy %I on public.project_step_submissions', p.policyname);
  end loop;
end
$$;

create policy "no direct client access to project step submissions"
on public.project_step_submissions
for all
to authenticated
using (false)
with check (false);

-- Fair random in-class demo draws & 0-2 rubric scores (students NEVER see other students' demos)
create table if not exists public.project_demo_draws (
  id uuid primary key default gen_random_uuid(),
  class_id uuid not null references public.classes(id) on delete cascade,
  course_id text not null references public.courses(id) on delete cascade,
  student_id uuid not null references public.students(id) on delete cascade,
  week integer check (week is null or week between 1 and 20),
  session_label text,
  status text not null default 'drawn' check (status in ('drawn', 'scored', 'absent')),
  score integer check (score is null or score in (0, 1, 2)),
  note text,
  drawn_at timestamptz not null default now(),
  scored_at timestamptz,
  drawn_by uuid references auth.users(id) on delete set null,
  updated_at timestamptz not null default now()
);

create index if not exists idx_project_demo_draws_class_status
  on public.project_demo_draws (class_id, status, drawn_at desc);

create index if not exists idx_project_demo_draws_class_student
  on public.project_demo_draws (class_id, student_id, status);

drop trigger if exists trg_project_demo_draws_updated_at on public.project_demo_draws;
create trigger trg_project_demo_draws_updated_at
before update on public.project_demo_draws
for each row execute function public.set_updated_at();

alter table public.project_demo_draws enable row level security;
revoke all on table public.project_demo_draws from public, anon, authenticated;

do $$
declare
  p record;
begin
  for p in
    select policyname from pg_policies
    where schemaname = 'public' and tablename = 'project_demo_draws'
  loop
    execute format('drop policy %I on public.project_demo_draws', p.policyname);
  end loop;
end
$$;

create policy "no direct client access to project demo draws"
on public.project_demo_draws
for all
to authenticated
using (false)
with check (false);

-- Live midterm & final presentation unseen data drops, elapsed timing & mandatory final pass gate
create table if not exists public.project_data_drops (
  id uuid primary key default gen_random_uuid(),
  class_id uuid not null references public.classes(id) on delete cascade,
  course_id text not null references public.courses(id) on delete cascade,
  student_id uuid not null references public.students(id) on delete cascade,
  project_slug text not null,
  step_id text,
  phase text not null check (phase in ('midterm', 'final')),
  variant_index integer not null check (variant_index >= 0),
  released_at timestamptz not null default now(),
  released_by uuid references auth.users(id) on delete set null,
  submitted_output jsonb,
  ops_count integer check (ops_count is null or ops_count >= 0),
  output_passed boolean,
  submitted_at timestamptz,
  elapsed_seconds numeric(10,2) check (elapsed_seconds is null or elapsed_seconds >= 0),
  live_change_task text,
  live_change_status text check (live_change_status is null or live_change_status in ('yes', 'partly', 'no')),
  presentation_score numeric(6,2) check (presentation_score is null or (presentation_score >= 0 and presentation_score <= 100)),
  presentation_passed boolean,
  teacher_note text,
  scored_at timestamptz,
  updated_at timestamptz not null default now()
);

alter table public.project_data_drops
  add column if not exists step_id text;

create index if not exists idx_project_data_drops_class_student_phase
  on public.project_data_drops (class_id, student_id, phase, released_at desc);

create index if not exists idx_project_data_drops_class_released
  on public.project_data_drops (class_id, released_at desc);

drop trigger if exists trg_project_data_drops_updated_at on public.project_data_drops;
create trigger trg_project_data_drops_updated_at
before update on public.project_data_drops
for each row execute function public.set_updated_at();

alter table public.project_data_drops enable row level security;
revoke all on table public.project_data_drops from public, anon, authenticated;

do $$
declare
  p record;
begin
  for p in
    select policyname from pg_policies
    where schemaname = 'public' and tablename = 'project_data_drops'
  loop
    execute format('drop policy %I on public.project_data_drops', p.policyname);
  end loop;
end
$$;

create policy "no direct client access to project data drops"
on public.project_data_drops
for all
to authenticated
using (false)
with check (false);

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
    if v_kind in ('code','quiz','bug','decompose','parsons','explain','bugbot','professor','golf','escape','algo_arena','trace','measure','build_structure','trace_structure','measure_ops','write_tests','refactor') then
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
    'algo_arena','trace','measure','build_structure','trace_structure','measure_ops','write_tests','refactor','checkpoint','diagnostic','project'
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
      when 'build_structure' then (array[50, 75, 105, 140])[v_d]
      when 'trace_structure' then (array[35, 50, 65, 85])[v_d]
      when 'measure_ops' then (array[45, 70, 95, 130])[v_d]
      when 'write_tests' then (array[45, 70, 95, 130])[v_d]
      when 'refactor' then (array[50, 75, 105, 140])[v_d]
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
      count(*) filter (where di.activity_family in ('code', 'bug', 'decompose', 'sensor_project', 'project', 'algo_arena', 'measure', 'build_structure', 'measure_ops', 'write_tests', 'refactor'))::integer as sub_w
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
      count(*) filter (where ia.activity_family in ('code', 'bug', 'decompose', 'sensor_project', 'project', 'algo_arena', 'measure', 'build_structure', 'measure_ops', 'write_tests', 'refactor'))::integer as sub_t,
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
        when rc.activity_family in ('code', 'refactor', 'build_structure') then 'code'
        when rc.activity_family in ('bug', 'write_tests') then 'bug'
        when rc.activity_family in ('quiz', 'daily_bite', 'output_race', 'detective', 'drill', 'explain', 'class_battle', 'trace', 'diagnostic') then 'quiz'
        when rc.activity_family in ('decompose', 'trace_structure') then 'decompose'
        when rc.activity_family in ('codebots', 'algo_arena') then 'codebots'
        when rc.activity_family in ('parsons', 'measure', 'measure_ops') then 'parsons'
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
    (select count(*)::integer from distinct_items di where di.activity_family in ('code', 'bug', 'sensor_project', 'project', 'algo_arena', 'build_structure', 'write_tests', 'refactor')),
    (select count(*)::integer from distinct_items di where di.activity_family in ('code', 'bug', 'decompose', 'sensor_project', 'project', 'algo_arena', 'measure', 'build_structure', 'measure_ops', 'write_tests', 'refactor')),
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
      count(*) filter (where ia.activity_family in ('code', 'bug', 'decompose', 'sensor_project', 'project', 'algo_arena', 'measure', 'build_structure', 'measure_ops', 'write_tests', 'refactor'))::integer as sub_t,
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

  -- Upsert league_evidence ONLY when student is actively enrolled in a class for this course
  -- (review-only practice NEVER pollutes target course league_evidence!)
  if v_class_id is not null then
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
  end if;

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

  if v_gc.kind = 'write_tests' or coalesce(v_spec ->> 'kind', '') = 'write_tests' then
    if jsonb_typeof(v_spec -> 'cases') = 'array' then
      for v_t in select value from jsonb_array_elements(v_spec -> 'cases') loop
        v_tests := v_tests || jsonb_build_array(
          jsonb_strip_nulls(
            jsonb_build_object(
              'idx', coalesce((v_t ->> 'idx')::integer, v_i),
              'id', coalesce(v_t ->> 'id', 'case_' || v_i),
              'role', coalesce(v_t ->> 'role', case when v_i = 0 then 'reference' else 'mutant' end),
              'label', coalesce(v_t ->> 'label', v_t ->> 'name', case when v_i = 0 then 'Correct implementation' else 'Bug ' || v_i end),
              'code', v_t ->> 'code'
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
      'mode', 'write_tests',
      'min_asserts', greatest(1, coalesce((v_spec ->> 'min_asserts')::integer, 1)),
      'files', v_spec -> 'files',
      'cases', v_tests,
      'tests', '[]'::jsonb
    );
  end if;

  if v_gc.kind = 'measure_ops' or coalesce(v_spec ->> 'kind', '') = 'measure_ops' then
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

    return jsonb_strip_nulls(
      jsonb_build_object(
        'ok', true,
        'item_id', v_gc.item_id,
        'course_id', v_gc.course_id,
        'kind', v_gc.kind,
        'mode', 'measure_ops',
        'sizes', v_spec -> 'sizes',
        'driver_template', v_spec ->> 'driver_template',
        'require_growth_class', coalesce((v_spec ->> 'require_growth_class')::boolean, (nullif(btrim(coalesce(v_spec ->> 'expected_growth_class', '')), '') is not null)),
        'has_op_budget', ((v_spec ? 'max_ops') and (v_spec ->> 'max_ops') is not null),
        'max_ops', case when coalesce((v_spec ->> 'hide_budget')::boolean, false) then null else (v_spec -> 'max_ops') end,
        'max_ops_n', v_spec -> 'max_ops_n',
        'files', v_spec -> 'files',
        'tests', v_tests
      )
    );
  end if;

  if jsonb_typeof(v_spec -> 'tests') = 'array' then
    for v_t in select value from jsonb_array_elements(v_spec -> 'tests') loop
      v_hidden := coalesce((v_t ->> 'hidden')::boolean, false);
      if coalesce(v_t ->> 'kind', '') = 'metric' then
        v_tests := v_tests || jsonb_build_array(
          jsonb_strip_nulls(
            jsonb_build_object(
              'idx', coalesce((v_t ->> 'idx')::integer, v_i),
              'id', v_t ->> 'id',
              'name', case when v_hidden then 'Quality check' else coalesce(v_t ->> 'name', 'Quality check ' || (v_i + 1)) end,
              'kind', 'metric',
              'metric', v_t ->> 'metric',
              'op', v_t ->> 'op',
              'limit', v_t -> 'limit',
              'hidden', v_hidden
            )
          )
        );
      else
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
      end if;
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
  v_is_write_tests boolean := false;
  v_is_measure_ops boolean := false;
  v_min_asserts integer := 1;
  v_assert_cnt integer := 0;
  v_got_verdict text;
  v_exp_verdict text;
  v_role text;
  v_case_id text;
  v_case_label text;
  v_metric_op text;
  v_metric_measured numeric;
  v_measure_obj jsonb := null;
  v_test_results jsonb := '[]'::jsonb;
  v_sub_points jsonb := null;
  v_pt jsonb;
  v_pt_n integer;
  v_pt_ops numeric;
  v_valid_points integer := 0;
  v_max_pt_n integer := 0;
  v_measured_max_ops numeric := null;
  v_target_n integer := null;
  v_target_n_ops numeric := null;
  v_min_points integer := 1;
  v_max_ops_budget numeric := null;
  v_budget_ok boolean := null;
  v_require_growth boolean := false;
  v_sub_growth text := '';
  v_exp_growth text := '';
  v_sub_growth_norm text := '';
  v_exp_growth_norm text := '';
  v_growth_ok boolean := null;
  v_size_elem jsonb;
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
  if p_results is null or jsonb_typeof(p_results) not in ('array', 'object') then
    return jsonb_build_object('ok', false, 'error', 'Results payload must be a JSON array');
  end if;
  if (jsonb_typeof(p_results) = 'array' and jsonb_array_length(p_results) > 50)
     or pg_catalog.octet_length(p_results::text) > 200000 then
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
  v_is_write_tests := (v_gc.kind = 'write_tests' or coalesce(v_spec ->> 'kind', '') = 'write_tests');
  v_is_measure_ops := (v_gc.kind = 'measure_ops' or coalesce(v_spec ->> 'kind', '') = 'measure_ops');

  if not v_is_measure_ops and jsonb_typeof(p_results) <> 'array' then
    return jsonb_build_object('ok', false, 'error', 'Results payload must be a JSON array');
  end if;

  if v_is_write_tests then
    v_tests := v_spec -> 'cases';
    if v_tests is null or jsonb_typeof(v_tests) <> 'array' or jsonb_array_length(v_tests) = 0 then
      return jsonb_build_object('ok', false, 'error', 'Write-tests grader specification has no cases');
    end if;

    v_min_asserts := greatest(1, coalesce((v_spec ->> 'min_asserts')::integer, 1));
    v_total := jsonb_array_length(v_tests);

    for v_i in 0..(v_total - 1) loop
      v_exp := v_tests -> v_i;
      v_case_id := coalesce(v_exp ->> 'id', 'case_' || v_i);
      v_role := lower(coalesce(v_exp ->> 'role', case when v_i = 0 then 'reference' else 'mutant' end));
      v_case_label := coalesce(v_exp ->> 'label', v_exp ->> 'name', case when v_role = 'reference' then 'Correct implementation' else 'Bug ' || v_i end);
      v_exp_verdict := upper(btrim(coalesce(v_exp ->> 'expected', case when v_role = 'reference' then 'PASS' else 'CAUGHT' end)));

      select elem into v_res
      from jsonb_array_elements(p_results) as elem
      where (elem ->> 'id') = v_case_id
         or ((elem ->> 'idx') ~ '^\d+$' and (elem ->> 'idx')::integer = v_i)
      order by case when (elem ->> 'id') = v_case_id then 0 else 1 end
      limit 1;

      if v_res is null then v_res := p_results -> v_i; end if;
      if v_res is not null and jsonb_typeof(v_res) <> 'object' then v_res := null; end if;

      v_ok := false;
      v_msg := '';
      v_err := null;
      v_got_verdict := '';
      v_assert_cnt := 0;

      if v_res is not null then
        if jsonb_typeof(v_res -> 'error') = 'object' then
          v_err := coalesce(v_res -> 'error' ->> 'type', 'RuntimeError');
        elsif (v_res ->> 'err') is not null and length(v_res ->> 'err') > 0 then
          v_err := v_res ->> 'err';
        end if;
        v_got_verdict := upper(btrim(coalesce(v_res ->> 'verdict', v_res ->> 'val', '')));
        if coalesce(v_res ->> 'assert_count', '') ~ '^\d+$' then
          v_assert_cnt := (v_res ->> 'assert_count')::integer;
        elsif jsonb_typeof(v_res -> 'val_json') = 'number' then
          v_assert_cnt := floor((v_res ->> 'val_json')::numeric)::integer;
        end if;
      end if;

      if v_res is null then
        v_ok := false;
        v_msg := 'Case did not run.';
      elsif v_err is not null or v_got_verdict = 'ERROR' then
        v_ok := false;
        v_msg := case when v_err is not null then 'Error: ' || left(v_err, 120) else 'Your test code raised an error.' end;
      elsif v_assert_cnt < v_min_asserts then
        v_ok := false;
        v_msg := format('Write at least %s assert statement(s).', v_min_asserts);
      elsif v_got_verdict = v_exp_verdict then
        v_ok := true;
        v_msg := case when v_role = 'reference' then 'Passed' else 'Caught' end;
      else
        v_ok := false;
        if v_role = 'reference' then
          v_msg := 'Your tests failed on the correct implementation.';
        elsif v_got_verdict in ('MISSED', 'PASS') then
          v_msg := 'Missed this bug. Add an assert for this case.';
        else
          v_msg := 'Test result did not match expected behavior.';
        end if;
      end if;

      if v_ok then v_passed := v_passed + 1; end if;

      v_out_results := v_out_results || jsonb_build_array(
        jsonb_strip_nulls(
          jsonb_build_object(
            'idx', v_i,
            'id', v_case_id,
            'role', v_role,
            'label', v_case_label,
            'name', v_case_label,
            'ok', v_ok,
            'hidden', false,
            'kind', 'write_tests',
            'verdict', nullif(v_got_verdict, ''),
            'message', v_msg,
            'mis', case when not v_ok then v_exp ->> 'mis' else null end
          )
        )
      );
    end loop;
  else
    if v_is_measure_ops then
      if jsonb_typeof(p_results) = 'object' then
        v_measure_obj := p_results;
        v_test_results := case when jsonb_typeof(p_results -> 'tests') = 'array' then p_results -> 'tests' else '[]'::jsonb end;
      else
        select elem into v_measure_obj
        from jsonb_array_elements(p_results) as elem
        where jsonb_typeof(elem) = 'object'
          and (coalesce(elem ->> 'kind', '') = 'measure_ops' or coalesce(elem ->> 'id', '') = '__measure__')
        limit 1;

        select coalesce(jsonb_agg(elem), '[]'::jsonb) into v_test_results
        from jsonb_array_elements(p_results) as elem
        where not (
          jsonb_typeof(elem) = 'object'
          and (coalesce(elem ->> 'kind', '') = 'measure_ops' or coalesce(elem ->> 'id', '') = '__measure__')
        );

        if jsonb_array_length(v_test_results) = 0 and v_measure_obj is not null and jsonb_typeof(v_measure_obj -> 'tests') = 'array' then
          v_test_results := v_measure_obj -> 'tests';
        end if;
      end if;

      v_tests := case when jsonb_typeof(v_spec -> 'tests') = 'array' then v_spec -> 'tests' else '[]'::jsonb end;
    else
      v_test_results := p_results;
      v_tests := v_spec -> 'tests';
      if v_tests is null or jsonb_typeof(v_tests) <> 'array' then
        return jsonb_build_object('ok', false, 'error', 'Grader specification has no tests');
      end if;
    end if;

    v_total := jsonb_array_length(v_tests);

    for v_i in 0..(v_total - 1) loop
      v_exp := v_tests -> v_i;
      v_hidden := coalesce((v_exp ->> 'hidden')::boolean, false);
      v_kind := coalesce(v_exp ->> 'kind', 'output');

      select elem into v_res
      from jsonb_array_elements(v_test_results) as elem
      where (elem ->> 'idx') ~ '^\d+$' and (elem ->> 'idx')::integer = v_i
      limit 1;

      if v_res is null and (v_exp ->> 'id') is not null then
        select elem into v_res
        from jsonb_array_elements(v_test_results) as elem
        where (elem ->> 'id') = (v_exp ->> 'id')
        limit 1;
      end if;

      if v_res is null then v_res := v_test_results -> v_i; end if;
      if v_res is not null and jsonb_typeof(v_res) <> 'object' then v_res := null; end if;

      v_ok := false;
      v_msg := '';
      v_err := null;
      v_metric_measured := null;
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
      elsif v_kind = 'metric' then
        v_metric_op := btrim(coalesce(v_exp ->> 'op', '<='));
        begin
          v_na := (v_exp ->> 'limit')::numeric;
          if jsonb_typeof(v_res -> 'val_json') = 'number' then
            v_nb := (v_res ->> 'val_json')::numeric;
          elsif (v_res ->> 'metric_value') is not null and btrim(v_res ->> 'metric_value') ~ '^-?\d+(?:\.\d+)?$' then
            v_nb := btrim(v_res ->> 'metric_value')::numeric;
          else
            v_nb := null;
          end if;
        exception when others then
          v_na := null;
          v_nb := null;
        end;

        v_metric_measured := v_nb;
        if v_na is null or v_nb is null then
          v_ok := false;
          v_msg := 'Could not measure code quality metric.';
        else
          v_ok := case v_metric_op
            when '<=' then v_nb <= v_na
            when '<' then v_nb < v_na
            when '>=' then v_nb >= v_na
            when '>' then v_nb > v_na
            when '==' then v_nb = v_na
            when '=' then v_nb = v_na
            when '!=' then v_nb <> v_na
            when '<>' then v_nb <> v_na
            else false
          end;
          if v_ok then
            v_msg := format('Passed (%s %s %s)', v_nb, v_metric_op, v_na);
          else
            v_msg := format('Measured %s (goal: %s %s).', v_nb, v_metric_op, v_na);
          end if;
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
            'id', v_exp ->> 'id',
            'name', case when v_hidden then 'Mystery test' else coalesce(v_exp ->> 'name', 'Test ' || (v_i + 1)) end,
            'ok', v_ok,
            'hidden', v_hidden,
            'kind', v_kind,
            'metric', case when v_kind = 'metric' then v_exp ->> 'metric' else null end,
            'measured', case when v_kind = 'metric' then v_metric_measured else null end,
            'message', v_msg,
            'mis', case when not v_ok then v_exp ->> 'mis' else null end,
            'printed', case when not v_ok and coalesce((v_res ->> 'printed')::boolean, false) then true else null end,
            'expected', case when (not v_hidden) and (not v_ok) and v_kind <> 'metric' then v_exp ->> 'exp' else null end
          )
        )
      );
    end loop;

    if v_is_measure_ops then
      v_sub_points := case
        when v_measure_obj is not null and jsonb_typeof(v_measure_obj -> 'points') = 'array' then v_measure_obj -> 'points'
        else '[]'::jsonb
      end;

      if (v_spec ->> 'max_ops_n') is not null and btrim(v_spec ->> 'max_ops_n') ~ '^\d+$' then
        v_target_n := (v_spec ->> 'max_ops_n')::integer;
      elsif jsonb_typeof(v_spec -> 'sizes') = 'array' and jsonb_array_length(v_spec -> 'sizes') > 0 then
        for v_size_elem in select value from jsonb_array_elements(v_spec -> 'sizes') loop
          if (v_size_elem #>> '{}') ~ '^\d+$' then
            v_target_n := greatest(coalesce(v_target_n, 0), (v_size_elem #>> '{}')::integer);
          end if;
        end loop;
      end if;

      v_min_points := greatest(
        0,
        coalesce(
          case when (v_spec ->> 'min_points') ~ '^\d+$' then (v_spec ->> 'min_points')::integer else null end,
          case when jsonb_typeof(v_spec -> 'sizes') = 'array' and jsonb_array_length(v_spec -> 'sizes') > 0
               then least(jsonb_array_length(v_spec -> 'sizes'), 3)
               else 1 end
        )
      );

      for v_pt in select value from jsonb_array_elements(v_sub_points) loop
        if jsonb_typeof(v_pt) <> 'object' then continue; end if;
        if coalesce((v_pt ->> 'ok')::boolean, false) is not true then continue; end if;
        if (v_pt -> 'error') is not null and jsonb_typeof(v_pt -> 'error') <> 'null' then continue; end if;
        if not (coalesce(v_pt ->> 'n', '') ~ '^\d+$') then continue; end if;
        if not (coalesce(v_pt ->> 'ops', '') ~ '^\d+(?:\.\d+)?$') then continue; end if;

        v_pt_n := (v_pt ->> 'n')::integer;
        v_pt_ops := (v_pt ->> 'ops')::numeric;
        if v_pt_n <= 0 or v_pt_ops <= 0 then continue; end if;

        v_valid_points := v_valid_points + 1;
        if v_pt_n >= v_max_pt_n then
          v_max_pt_n := v_pt_n;
          v_measured_max_ops := v_pt_ops;
        end if;
        if v_target_n is not null and v_pt_n = v_target_n then
          v_target_n_ops := v_pt_ops;
        end if;
      end loop;

      if v_target_n_ops is not null then
        v_measured_max_ops := v_target_n_ops;
      end if;
      if v_measured_max_ops is not null and v_measured_max_ops > 0 then
        v_ops_clean := greatest(v_ops_clean, floor(v_measured_max_ops)::integer);
      end if;

      -- Operation budget check when max_ops is configured on grader_cases
      if (v_spec ? 'max_ops') and (v_spec ->> 'max_ops') is not null and btrim(v_spec ->> 'max_ops') ~ '^\d+(?:\.\d+)?$' then
        v_max_ops_budget := (v_spec ->> 'max_ops')::numeric;
        v_budget_ok := (
          v_valid_points >= greatest(1, v_min_points)
          and v_measured_max_ops is not null
          and v_measured_max_ops > 0
          and (v_target_n is null or v_max_pt_n >= v_target_n)
          and v_measured_max_ops <= v_max_ops_budget
        );
        v_total := v_total + 1;
        if v_budget_ok then v_passed := v_passed + 1; end if;
        v_out_results := v_out_results || jsonb_build_array(
          jsonb_strip_nulls(
            jsonb_build_object(
              'idx', v_total - 1,
              'id', 'op_budget',
              'name', case when v_target_n is not null then format('Operation budget (n=%s)', v_target_n) else 'Operation budget' end,
              'ok', v_budget_ok,
              'hidden', false,
              'kind', 'op_budget',
              'measured', v_measured_max_ops,
              'budget', v_max_ops_budget,
              'message', case
                when v_valid_points < greatest(1, v_min_points) then 'Run measurements across all input sizes first.'
                when v_target_n is not null and v_max_pt_n < v_target_n then format('Measurement missing required size n=%s.', v_target_n)
                when v_budget_ok then format('Within budget (%s <= %s ops).', v_measured_max_ops, v_max_ops_budget)
                else format('Too many operations (%s > %s budget). Optimize your scaling.', coalesce(v_measured_max_ops::text, '0'), v_max_ops_budget)
              end,
              'mis', case when not v_budget_ok then v_spec ->> 'budget_mis' else null end
            )
          )
        );
      elsif v_valid_points < v_min_points then
        v_total := v_total + 1;
        v_out_results := v_out_results || jsonb_build_array(
          jsonb_build_object(
            'idx', v_total - 1,
            'id', 'measure_points',
            'name', 'Operation measurement',
            'ok', false,
            'hidden', false,
            'kind', 'measure_points',
            'message', 'Run measurements across the input sizes before submitting.'
          )
        );
      end if;

      -- Growth-class check when expected_growth_class is configured on grader_cases
      v_exp_growth := btrim(coalesce(v_spec ->> 'expected_growth_class', ''));
      v_require_growth := coalesce((v_spec ->> 'require_growth_class')::boolean, v_exp_growth <> '');
      if v_require_growth then
        v_sub_growth := btrim(coalesce(v_measure_obj ->> 'growth_class', ''));
        v_exp_growth_norm := regexp_replace(lower(replace(replace(v_exp_growth, '²', '^2'), '**2', '^2')), '\s+', '', 'g');
        v_sub_growth_norm := regexp_replace(lower(replace(replace(v_sub_growth, '²', '^2'), '**2', '^2')), '\s+', '', 'g');
        v_growth_ok := (v_exp_growth_norm <> '' and v_sub_growth_norm = v_exp_growth_norm);
        v_total := v_total + 1;
        if v_growth_ok then v_passed := v_passed + 1; end if;
        v_out_results := v_out_results || jsonb_build_array(
          jsonb_strip_nulls(
            jsonb_build_object(
              'idx', v_total - 1,
              'id', 'growth_class',
              'name', 'Growth class',
              'ok', v_growth_ok,
              'hidden', false,
              'kind', 'growth_class',
              'submitted', nullif(v_sub_growth, ''),
              'message', case
                when v_growth_ok then 'Growth class matched.'
                when v_sub_growth_norm = '' then 'Pick a Big-O growth class before submitting.'
                else 'Growth class does not match the measured operation curve.'
              end,
              'mis', case when not v_growth_ok then v_spec ->> 'growth_mis' else null end
            )
          )
        );
      end if;
    end if;
  end if;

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
      'growth_class_ok', v_growth_ok,
      'op_budget_ok', v_budget_ok,
      'measured_max_ops', v_measured_max_ops,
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
    and kind in ('quiz', 'explain', 'escape', 'trace', 'trace_structure', 'diagnostic');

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

    -- 6) Merge Step 3 checkpoints, checkpoint_attempts, diagnostic_results & grades
    update public.checkpoint_attempts ca
    set student_id = v_target.id,
        attempt_number = ca.attempt_number + coalesce((
          select max(ca2.attempt_number)
          from public.checkpoint_attempts ca2
          where ca2.student_id = v_target.id
            and ca2.class_id = ca.class_id
            and ca2.week = ca.week
        ), 0),
        updated_at = now()
    where ca.student_id = v_google_stu.id;

    insert into public.checkpoints (
      student_id, class_id, course_id, week,
      first_attempt_score, best_before_due_score, best_after_due_score, effective_score,
      attempt_count, first_submitted_at, last_submitted_at, due_at, is_late,
      excused, excused_reason, excused_by, excused_at, active_attempt_id, last_variant_index, status
    )
    select
      v_target.id, cp.class_id, cp.course_id, cp.week,
      cp.first_attempt_score, cp.best_before_due_score, cp.best_after_due_score, cp.effective_score,
      cp.attempt_count, cp.first_submitted_at, cp.last_submitted_at, cp.due_at, cp.is_late,
      cp.excused, cp.excused_reason, cp.excused_by, cp.excused_at, cp.active_attempt_id, cp.last_variant_index, cp.status
    from public.checkpoints cp
    where cp.student_id = v_google_stu.id
    on conflict (student_id, class_id, week) do update set
      first_attempt_score = coalesce(public.checkpoints.first_attempt_score, excluded.first_attempt_score),
      best_before_due_score = case
        when public.checkpoints.best_before_due_score is null then excluded.best_before_due_score
        when excluded.best_before_due_score is null then public.checkpoints.best_before_due_score
        else greatest(public.checkpoints.best_before_due_score, excluded.best_before_due_score)
      end,
      best_after_due_score = case
        when public.checkpoints.best_after_due_score is null then excluded.best_after_due_score
        when excluded.best_after_due_score is null then public.checkpoints.best_after_due_score
        else greatest(public.checkpoints.best_after_due_score, excluded.best_after_due_score)
      end,
      effective_score = case
        when public.checkpoints.excused or excluded.excused then null
        when public.checkpoints.effective_score is null then excluded.effective_score
        when excluded.effective_score is null then public.checkpoints.effective_score
        else greatest(public.checkpoints.effective_score, excluded.effective_score)
      end,
      attempt_count = public.checkpoints.attempt_count + excluded.attempt_count,
      first_submitted_at = least(
        coalesce(public.checkpoints.first_submitted_at, excluded.first_submitted_at),
        coalesce(excluded.first_submitted_at, public.checkpoints.first_submitted_at)
      ),
      last_submitted_at = greatest(
        coalesce(public.checkpoints.last_submitted_at, excluded.last_submitted_at),
        coalesce(excluded.last_submitted_at, public.checkpoints.last_submitted_at)
      ),
      excused = (public.checkpoints.excused or excluded.excused),
      excused_reason = coalesce(public.checkpoints.excused_reason, excluded.excused_reason),
      excused_by = coalesce(public.checkpoints.excused_by, excluded.excused_by),
      excused_at = coalesce(public.checkpoints.excused_at, excluded.excused_at),
      updated_at = now();

    insert into public.diagnostic_results (
      student_id, class_id, course_id, diagnostic_id,
      overall_score, skill_scores, weak_skills, item_results, counts_toward_grade, completed_at
    )
    select
      v_target.id, dr.class_id, dr.course_id, dr.diagnostic_id,
      dr.overall_score, dr.skill_scores, dr.weak_skills, dr.item_results, false, dr.completed_at
    from public.diagnostic_results dr
    where dr.student_id = v_google_stu.id
    on conflict (student_id, course_id, diagnostic_id) do update set
      overall_score = case when excluded.completed_at >= public.diagnostic_results.completed_at then excluded.overall_score else public.diagnostic_results.overall_score end,
      skill_scores = case when excluded.completed_at >= public.diagnostic_results.completed_at then excluded.skill_scores else public.diagnostic_results.skill_scores end,
      weak_skills = case when excluded.completed_at >= public.diagnostic_results.completed_at then excluded.weak_skills else public.diagnostic_results.weak_skills end,
      item_results = case when excluded.completed_at >= public.diagnostic_results.completed_at then excluded.item_results else public.diagnostic_results.item_results end,
      completed_at = greatest(public.diagnostic_results.completed_at, excluded.completed_at),
      updated_at = now();

    delete from public.grades where student_id = v_google_stu.id;

    -- 6b) Merge Step 4 cross-course review_activity cleanly (preserving completed & summing visited_count)
    insert into public.review_activity (
      student_id, source_class_id, source_course_id, review_course_id,
      item_id, skill_id, visited_count, completed,
      first_visited_at, last_visited_at, completed_at
    )
    select
      v_target.id, ra.source_class_id, ra.source_course_id, ra.review_course_id,
      ra.item_id, ra.skill_id, ra.visited_count, ra.completed,
      ra.first_visited_at, ra.last_visited_at, ra.completed_at
    from public.review_activity ra
    where ra.student_id = v_google_stu.id
    on conflict (student_id, source_class_id, review_course_id, item_id) do update set
      skill_id = coalesce(nullif(btrim(public.review_activity.skill_id), ''), excluded.skill_id),
      visited_count = public.review_activity.visited_count + excluded.visited_count,
      completed = (public.review_activity.completed or excluded.completed),
      first_visited_at = least(public.review_activity.first_visited_at, excluded.first_visited_at),
      last_visited_at = greatest(public.review_activity.last_visited_at, excluded.last_visited_at),
      completed_at = case
        when public.review_activity.completed_at is null then excluded.completed_at
        when excluded.completed_at is null then public.review_activity.completed_at
        else least(public.review_activity.completed_at, excluded.completed_at)
      end;

    -- 6c) Merge Step 7 term project assignments, step submissions, demo draws & data drops
    insert into public.project_assignments (
      student_id, class_id, course_id, project_slug, variant_index, assigned_at, assigned_by
    )
    select
      v_target.id, pa.class_id, pa.course_id, pa.project_slug, pa.variant_index, pa.assigned_at, pa.assigned_by
    from public.project_assignments pa
    where pa.student_id = v_google_stu.id
    on conflict (student_id, class_id) do nothing;

    insert into public.project_step_submissions (
      student_id, class_id, course_id, project_slug, step_id, variant_index,
      submitted_output, ops_count, passed, passed_on_time, is_late, due_at,
      raw_score, effective_score, attempt_count, first_submitted_at, last_submitted_at, first_passed_at
    )
    select
      v_target.id, ps.class_id, ps.course_id, ps.project_slug, ps.step_id, ps.variant_index,
      ps.submitted_output, ps.ops_count, ps.passed, ps.passed_on_time, ps.is_late, ps.due_at,
      ps.raw_score, ps.effective_score, ps.attempt_count, ps.first_submitted_at, ps.last_submitted_at, ps.first_passed_at
    from public.project_step_submissions ps
    where ps.student_id = v_google_stu.id
    on conflict (student_id, class_id, step_id) do update set
      passed = (public.project_step_submissions.passed or excluded.passed),
      passed_on_time = (public.project_step_submissions.passed_on_time or excluded.passed_on_time),
      is_late = case
        when (public.project_step_submissions.passed_on_time or excluded.passed_on_time) then false
        else (public.project_step_submissions.is_late and excluded.is_late)
      end,
      raw_score = greatest(public.project_step_submissions.raw_score, excluded.raw_score),
      effective_score = greatest(public.project_step_submissions.effective_score, excluded.effective_score),
      attempt_count = public.project_step_submissions.attempt_count + excluded.attempt_count,
      first_submitted_at = least(public.project_step_submissions.first_submitted_at, excluded.first_submitted_at),
      last_submitted_at = greatest(public.project_step_submissions.last_submitted_at, excluded.last_submitted_at),
      first_passed_at = least(
        coalesce(public.project_step_submissions.first_passed_at, excluded.first_passed_at),
        coalesce(excluded.first_passed_at, public.project_step_submissions.first_passed_at)
      ),
      updated_at = now()
    where public.project_step_submissions.project_slug = excluded.project_slug;

    update public.project_demo_draws
    set student_id = v_target.id, updated_at = now()
    where student_id = v_google_stu.id;

    update public.project_data_drops
    set student_id = v_target.id, updated_at = now()
    where student_id = v_google_stu.id;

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

  -- Recompute server checkpoint & project grades for any classes where rows were merged
  if v_has_google_stu then
    for v_pp in
      select distinct cp.class_id
      from public.checkpoints cp
      where cp.student_id = v_target.id
    loop
      perform private.recompute_student_checkpoint_grade(v_target.id, v_pp.class_id, now());
    end loop;

    for v_pp in
      select distinct cid as class_id from (
        select pa.class_id as cid from public.project_assignments pa where pa.student_id = v_target.id
        union
        select pd.class_id as cid from public.project_demo_draws pd where pd.student_id = v_target.id
        union
        select dd.class_id as cid from public.project_data_drops dd where dd.student_id = v_target.id
      ) proj_cls
    loop
      perform private.recompute_student_project_grade(v_target.id, v_pp.class_id);
    end loop;
  end if;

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

  -- Ensure league_evidence stays materialized ONLY for actively enrolled courses
  -- (review-only progress saves cleanly under (student_id, review_course_id) without polluting target course league_evidence!)
  if not coalesce(v_access.is_review, false) and v_access.class_id is not null then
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
  end if;

  return jsonb_build_object(
    'ok', true,
    'course_id', v_cid,
    'is_review', coalesce(v_access.is_review, false),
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
    'algo_arena', 'trace', 'measure', 'build_structure', 'trace_structure', 'measure_ops', 'write_tests', 'refactor', 'checkpoint', 'diagnostic', 'project'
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
    'algo_arena', 'trace', 'measure', 'build_structure', 'trace_structure', 'measure_ops', 'write_tests', 'refactor', 'checkpoint', 'diagnostic', 'project'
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
    'bugbot', 'professor', 'golf', 'escape', 'explain',
    'build_structure', 'trace_structure', 'measure_ops', 'write_tests', 'refactor'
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
    'is_review', coalesce(v_access.is_review, false),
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
      'algo_arena', 'trace', 'measure', 'build_structure', 'trace_structure', 'measure_ops', 'write_tests', 'refactor', 'checkpoint', 'diagnostic', 'project'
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

  -- Remove class-scoped checkpoints, attempts, grades, review activity & Step 7 project rows for this class
  delete from public.project_data_drops where class_id = p_class_id;
  delete from public.project_demo_draws where class_id = p_class_id;
  delete from public.project_step_submissions where class_id = p_class_id;
  delete from public.project_assignments where class_id = p_class_id;
  delete from public.checkpoint_attempts where class_id = p_class_id;
  delete from public.checkpoints where class_id = p_class_id;
  delete from public.grades where class_id = p_class_id;
  delete from public.review_activity where source_class_id = p_class_id;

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

    delete from public.diagnostic_results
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
    'course_id', v_class.course_id,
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
        'project_policy', row_data.project_policy,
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
      c.project_policy,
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
    where cm.class_id = p_class_id
      and cm.active = true
      and cm.role = 'student'
      and (
        s.auth_user_id is null
        or not exists (select 1 from public.user_roles ur where ur.user_id = s.auth_user_id and ur.role = 'teacher')
      );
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
    where (v_cid is null or pp.course_id = v_cid)
      and exists (
        select 1
        from public.class_memberships cm
        join public.classes c on c.id = cm.class_id
        where cm.student_id = pp.student_id
          and cm.active = true
          and cm.role = 'student'
          and c.active = true
          and c.course_id = pp.course_id
      )
      and (
        s.auth_user_id is null
        or not exists (select 1 from public.user_roles ur where ur.user_id = s.auth_user_id and ur.role = 'teacher')
      );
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

-- ---------------------------------------------------------------------------
-- 12) Step 3: Per-Class Course Calendar, Checkpoint Policy, Server-Graded
--     Checkpoints & Attempts, Ungraded Placement Diagnostics & Pacing Grid
-- ---------------------------------------------------------------------------

-- 12a) Normalize per-class calendar JSONB with safe defaults (internal helper)
create or replace function private.normalize_class_calendar(p_calendar jsonb)
returns jsonb
language plpgsql
stable
set search_path = ''
as $$
declare
  v_cal jsonb;
  v_total_weeks integer := 14;
  v_term_start date := null;
  v_ts_text text;
  v_days integer[] := array[]::integer[];
  v_holidays date[] := array[]::date[];
  v_exam_weeks integer[] := array[]::integer[];
  v_overrides jsonb := '{}'::jsonb;
  v_open_all boolean := false;
  v_tz text := 'Europe/Istanbul';
  v_elem jsonb;
  v_num integer;
  v_dt date;
  v_k text;
  v_v text;
begin
  v_cal := case when p_calendar is not null and jsonb_typeof(p_calendar) = 'object' then p_calendar else '{}'::jsonb end;

  if coalesce(v_cal ->> 'total_weeks', '') ~ '^\d+$' then
    v_total_weeks := greatest(1, least(20, (v_cal ->> 'total_weeks')::integer));
  end if;

  v_ts_text := nullif(btrim(coalesce(v_cal ->> 'term_start', '')), '');
  if v_ts_text is not null and v_ts_text ~ '^\d{4}-\d{2}-\d{2}$' then
    begin
      v_term_start := v_ts_text::date;
    exception when others then
      v_term_start := null;
    end;
  end if;

  if jsonb_typeof(v_cal -> 'class_days') = 'array' then
    for v_elem in select value from jsonb_array_elements(v_cal -> 'class_days') loop
      if coalesce(v_elem #>> '{}', '') ~ '^[1-7]$' then
        v_num := (v_elem #>> '{}')::integer;
        if not (v_num = any(v_days)) then
          v_days := array_append(v_days, v_num);
        end if;
      end if;
    end loop;
  end if;
  if coalesce(cardinality(v_days), 0) = 0 then
    v_days := array[1];
  else
    select array_agg(d order by d asc) into v_days from unnest(v_days) as d;
  end if;

  if jsonb_typeof(v_cal -> 'holidays') = 'array' then
    for v_elem in select value from jsonb_array_elements(v_cal -> 'holidays') loop
      v_ts_text := btrim(coalesce(v_elem #>> '{}', ''));
      if v_ts_text ~ '^\d{4}-\d{2}-\d{2}$' then
        begin
          v_dt := v_ts_text::date;
          if not (v_dt = any(v_holidays)) then
            v_holidays := array_append(v_holidays, v_dt);
          end if;
        exception when others then
          null;
        end;
      end if;
    end loop;
    if coalesce(cardinality(v_holidays), 0) > 0 then
      select array_agg(h order by h asc) into v_holidays from unnest(v_holidays) as h;
    end if;
  end if;

  if jsonb_typeof(v_cal -> 'exam_weeks') = 'array' then
    for v_elem in select value from jsonb_array_elements(v_cal -> 'exam_weeks') loop
      if coalesce(v_elem #>> '{}', '') ~ '^\d+$' then
        v_num := (v_elem #>> '{}')::integer;
        if v_num between 1 and v_total_weeks and not (v_num = any(v_exam_weeks)) then
          v_exam_weeks := array_append(v_exam_weeks, v_num);
        end if;
      end if;
    end loop;
    if coalesce(cardinality(v_exam_weeks), 0) > 0 then
      select array_agg(w order by w asc) into v_exam_weeks from unnest(v_exam_weeks) as w;
    end if;
  end if;

  if jsonb_typeof(v_cal -> 'week_overrides') = 'object' then
    for v_k, v_v in select key, value #>> '{}' from jsonb_each(v_cal -> 'week_overrides') loop
      if v_k ~ '^\d+$' and v_k::integer between 1 and v_total_weeks then
        v_v := lower(btrim(coalesce(v_v, '')));
        if v_v in ('open', 'locked') then
          v_overrides := v_overrides || jsonb_build_object(v_k::integer::text, v_v);
        end if;
      end if;
    end loop;
  end if;

  if coalesce(v_cal ->> 'open_all_weeks', '') in ('true', 'false') then
    v_open_all := (v_cal ->> 'open_all_weeks')::boolean;
  end if;

  if nullif(btrim(coalesce(v_cal ->> 'timezone', '')), '') is not null then
    if exists (select 1 from pg_catalog.pg_timezone_names where name = btrim(v_cal ->> 'timezone')) then
      v_tz := btrim(v_cal ->> 'timezone');
    end if;
  end if;

  return jsonb_build_object(
    'term_start', case when v_term_start is not null then to_char(v_term_start, 'YYYY-MM-DD') else null end,
    'class_days', coalesce(to_jsonb(v_days), '[1]'::jsonb),
    'holidays', coalesce((select jsonb_agg(to_char(h, 'YYYY-MM-DD') order by h) from unnest(v_holidays) as h), '[]'::jsonb),
    'exam_weeks', coalesce(to_jsonb(v_exam_weeks), '[]'::jsonb),
    'week_overrides', v_overrides,
    'open_all_weeks', v_open_all,
    'total_weeks', v_total_weeks,
    'timezone', v_tz
  );
end;
$$;

revoke all on function private.normalize_class_calendar(jsonb) from public, anon, authenticated;

-- 12b) Normalize per-class checkpoint policy JSONB with safe defaults (internal helper)
create or replace function private.normalize_checkpoint_policy(p_policy jsonb)
returns jsonb
language plpgsql
immutable
set search_path = ''
as $$
declare
  v_pol jsonb;
  v_weight numeric := 20;
  v_late numeric := 0;
  v_drop integer := 0;
  v_max_att integer := 2;
  v_retry_new boolean := true;
begin
  v_pol := case when p_policy is not null and jsonb_typeof(p_policy) = 'object' then p_policy else '{}'::jsonb end;

  if coalesce(v_pol ->> 'grade_weight_pct', '') ~ '^\d+(?:\.\d+)?$' then
    v_weight := greatest(0::numeric, least(100::numeric, round((v_pol ->> 'grade_weight_pct')::numeric, 2)));
  end if;

  if coalesce(v_pol ->> 'late_penalty_pct', '') ~ '^\d+(?:\.\d+)?$' then
    v_late := greatest(0::numeric, least(100::numeric, round((v_pol ->> 'late_penalty_pct')::numeric, 2)));
  end if;

  if coalesce(v_pol ->> 'drop_lowest', '') ~ '^\d+$' then
    v_drop := greatest(0, least(10, (v_pol ->> 'drop_lowest')::integer));
  end if;

  if coalesce(v_pol ->> 'max_attempts', '') ~ '^\d+$' then
    v_max_att := greatest(1, least(10, (v_pol ->> 'max_attempts')::integer));
  end if;

  if coalesce(v_pol ->> 'retry_new_variant', '') in ('true', 'false') then
    v_retry_new := (v_pol ->> 'retry_new_variant')::boolean;
  end if;

  return jsonb_build_object(
    'grade_weight_pct', v_weight,
    'late_penalty_pct', v_late,
    'drop_lowest', v_drop,
    'max_attempts', v_max_att,
    'retry_new_variant', v_retry_new
  );
end;
$$;

revoke all on function private.normalize_checkpoint_policy(jsonb) from public, anon, authenticated;

-- 12c) Pure server calendar engine: computes open/due timestamps & lock state for every week
create or replace function public.compute_class_calendar_schedule(
  p_calendar jsonb,
  p_now timestamptz default now()
)
returns jsonb
language plpgsql
stable
security invoker
set search_path = ''
as $$
declare
  v_cal jsonb;
  v_now timestamptz;
  v_total_weeks integer := 14;
  v_term_start date := null;
  v_ts_text text;
  v_days integer[] := array[]::integer[];
  v_holidays date[] := array[]::date[];
  v_exam_weeks integer[] := array[]::integer[];
  v_overrides jsonb := '{}'::jsonb;
  v_open_all boolean := false;
  v_tz text := 'Europe/Istanbul';
  v_elem jsonb;
  v_num integer;
  v_dt date;
  v_k text;
  v_v text;
  v_open_dates date[];
  v_due_dates date[];
  v_open_ats timestamptz[];
  v_due_ats timestamptz[];
  v_w integer;
  v_cur_date date;
  v_prev_open date := null;
  v_due_date date;
  v_guard integer;
  v_current_week integer := 0;
  v_override text;
  v_is_exam boolean;
  v_is_future boolean;
  v_is_current boolean;
  v_is_past boolean;
  v_unlocked boolean;
  v_out jsonb := '[]'::jsonb;
begin
  v_now := coalesce(p_now, now());
  v_cal := case when p_calendar is not null and jsonb_typeof(p_calendar) = 'object' then p_calendar else '{}'::jsonb end;

  if coalesce(v_cal ->> 'total_weeks', '') ~ '^\d+$' then
    v_total_weeks := greatest(1, least(20, (v_cal ->> 'total_weeks')::integer));
  end if;

  v_ts_text := nullif(btrim(coalesce(v_cal ->> 'term_start', '')), '');
  if v_ts_text is not null and v_ts_text ~ '^\d{4}-\d{2}-\d{2}$' then
    begin
      v_term_start := v_ts_text::date;
    exception when others then
      v_term_start := null;
    end;
  end if;

  if jsonb_typeof(v_cal -> 'class_days') = 'array' then
    for v_elem in select value from jsonb_array_elements(v_cal -> 'class_days') loop
      if coalesce(v_elem #>> '{}', '') ~ '^[1-7]$' then
        v_num := (v_elem #>> '{}')::integer;
        if not (v_num = any(v_days)) then
          v_days := array_append(v_days, v_num);
        end if;
      end if;
    end loop;
  end if;
  if coalesce(cardinality(v_days), 0) = 0 then
    v_days := array[1];
  else
    select array_agg(d order by d asc) into v_days from unnest(v_days) as d;
  end if;

  if jsonb_typeof(v_cal -> 'holidays') = 'array' then
    for v_elem in select value from jsonb_array_elements(v_cal -> 'holidays') loop
      v_ts_text := btrim(coalesce(v_elem #>> '{}', ''));
      if v_ts_text ~ '^\d{4}-\d{2}-\d{2}$' then
        begin
          v_dt := v_ts_text::date;
          if not (v_dt = any(v_holidays)) then
            v_holidays := array_append(v_holidays, v_dt);
          end if;
        exception when others then
          null;
        end;
      end if;
    end loop;
  end if;

  if jsonb_typeof(v_cal -> 'exam_weeks') = 'array' then
    for v_elem in select value from jsonb_array_elements(v_cal -> 'exam_weeks') loop
      if coalesce(v_elem #>> '{}', '') ~ '^\d+$' then
        v_num := (v_elem #>> '{}')::integer;
        if v_num between 1 and v_total_weeks and not (v_num = any(v_exam_weeks)) then
          v_exam_weeks := array_append(v_exam_weeks, v_num);
        end if;
      end if;
    end loop;
  end if;

  if jsonb_typeof(v_cal -> 'week_overrides') = 'object' then
    for v_k, v_v in select key, value #>> '{}' from jsonb_each(v_cal -> 'week_overrides') loop
      if v_k ~ '^\d+$' and v_k::integer between 1 and v_total_weeks then
        v_v := lower(btrim(coalesce(v_v, '')));
        if v_v in ('open', 'locked') then
          v_overrides := v_overrides || jsonb_build_object(v_k::integer::text, v_v);
        end if;
      end if;
    end loop;
  end if;

  if coalesce(v_cal ->> 'open_all_weeks', '') in ('true', 'false') then
    v_open_all := (v_cal ->> 'open_all_weeks')::boolean;
  end if;

  if nullif(btrim(coalesce(v_cal ->> 'timezone', '')), '') is not null then
    if exists (select 1 from pg_catalog.pg_timezone_names where name = btrim(v_cal ->> 'timezone')) then
      v_tz := btrim(v_cal ->> 'timezone');
    end if;
  end if;

  -- Unconfigured calendar: graceful fallback with all non-locked weeks unlocked
  if v_term_start is null then
    for v_w in 1..v_total_weeks loop
      v_override := nullif(v_overrides ->> (v_w::text), '');
      v_is_exam := (v_w = any(v_exam_weeks));
      v_unlocked := case
        when v_override = 'locked' then false
        else true
      end;
      v_out := v_out || jsonb_build_array(
        jsonb_build_object(
          'week', v_w,
          'open_date', null,
          'open_at', null,
          'due_date', null,
          'due_at', null,
          'is_exam_week', v_is_exam,
          'override', v_override,
          'unlocked', v_unlocked,
          'is_current', (v_w = 1),
          'is_past', false,
          'is_future', false
        )
      );
    end loop;
    return v_out;
  end if;

  v_open_dates := array_fill(null::date, array[v_total_weeks]);
  v_due_dates := array_fill(null::date, array[v_total_weeks]);
  v_open_ats := array_fill(null::timestamptz, array[v_total_weeks]);
  v_due_ats := array_fill(null::timestamptz, array[v_total_weeks]);

  for v_w in 1..v_total_weeks loop
    if v_w = 1 then
      v_cur_date := v_term_start;
    else
      -- Monday of the next ISO week after the previous week's open date
      v_cur_date := (date_trunc('week', v_prev_open::timestamp)::date + 7);
    end if;

    v_guard := 0;
    while v_guard < 400 loop
      if extract(isodow from v_cur_date)::integer = any(v_days)
         and not (v_cur_date = any(v_holidays)) then
        exit;
      end if;
      v_cur_date := v_cur_date + 1;
      v_guard := v_guard + 1;
    end loop;

    v_open_dates[v_w] := v_cur_date;
    v_prev_open := v_cur_date;

    -- Next class day strictly after v_cur_date skipping holidays
    v_due_date := v_cur_date + 1;
    v_guard := 0;
    while v_guard < 400 loop
      if extract(isodow from v_due_date)::integer = any(v_days)
         and not (v_due_date = any(v_holidays)) then
        exit;
      end if;
      v_due_date := v_due_date + 1;
      v_guard := v_guard + 1;
    end loop;

    v_due_dates[v_w] := v_due_date;
    v_open_ats[v_w] := (v_cur_date::timestamp at time zone v_tz);
    v_due_ats[v_w] := ((v_due_date::timestamp + interval '23 hours 59 minutes 59 seconds') at time zone v_tz);

    if v_open_ats[v_w] <= v_now then
      v_current_week := v_w;
    end if;
  end loop;

  for v_w in 1..v_total_weeks loop
    v_override := nullif(v_overrides ->> (v_w::text), '');
    v_is_exam := (v_w = any(v_exam_weeks));
    v_is_future := (v_open_ats[v_w] > v_now);
    v_is_current := (v_current_week > 0 and v_w = v_current_week);
    v_is_past := (v_current_week > 0 and v_w < v_current_week);
    v_unlocked := case
      when v_override = 'locked' then false
      when v_open_all then true
      when v_override = 'open' then true
      else not v_is_future
    end;

    v_out := v_out || jsonb_build_array(
      jsonb_build_object(
        'week', v_w,
        'open_date', to_char(v_open_dates[v_w], 'YYYY-MM-DD'),
        'open_at', v_open_ats[v_w],
        'due_date', to_char(v_due_dates[v_w], 'YYYY-MM-DD'),
        'due_at', v_due_ats[v_w],
        'is_exam_week', v_is_exam,
        'override', v_override,
        'unlocked', v_unlocked,
        'is_current', v_is_current,
        'is_past', v_is_past,
        'is_future', v_is_future
      )
    );
  end loop;

  return v_out;
end;
$$;

revoke all on function public.compute_class_calendar_schedule(jsonb, timestamptz) from public, anon, authenticated;
grant execute on function public.compute_class_calendar_schedule(jsonb, timestamptz) to anon, authenticated;

-- 12d) Internal server-only single-item grader for checkpoints & placement diagnostics
--      NEVER trusts any client-supplied score, ok, passed, or correct field!
create or replace function private.grade_checkpoint_item(
  p_course_id text,
  p_item_id text,
  p_mode text,
  p_submission jsonb,
  p_variant_index integer default 0
)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_cid text;
  v_raw_id text;
  v_item_id text;
  v_mode text;
  v_sub jsonb;
  v_vidx integer;
  v_gc public.grader_cases%rowtype;
  v_has_gc boolean := false;
  v_key public.teacher_answer_keys%rowtype;
  v_has_key boolean := false;
  v_spec jsonb;
  v_variants jsonb;
  v_var_obj jsonb;
  v_tests jsonb;
  v_results jsonb;
  v_total integer := 0;
  v_passed integer := 0;
  v_i integer;
  v_exp jsonb;
  v_res jsonb;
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
  v_all_passed boolean := false;
  v_expected text;
  v_submitted text;
  v_line integer;
  v_opt_mis jsonb;
  v_mis text := null;
  v_correct_order jsonb;
  v_steps jsonb;
  v_exp_arr text[] := array[]::text[];
  v_sub_arr text[] := array[]::text[];
  v_elem jsonb;
  v_skills jsonb := '[]'::jsonb;
  v_act_skills text[];
  v_min_asserts integer := 1;
  v_assert_cnt integer := 0;
  v_got_verdict text;
  v_exp_verdict text;
  v_metric_op text;
  v_is_measure_ops boolean := false;
  v_measure_obj jsonb := null;
  v_sub_points jsonb := null;
  v_pt jsonb;
  v_pt_n integer;
  v_pt_ops numeric;
  v_valid_points integer := 0;
  v_max_pt_n integer := 0;
  v_measured_max_ops numeric := null;
  v_target_n integer := null;
  v_target_n_ops numeric := null;
  v_min_points integer := 1;
  v_max_ops_budget numeric := null;
  v_require_growth boolean := false;
  v_sub_growth text := '';
  v_exp_growth text := '';
  v_size_elem jsonb;
begin
  v_cid := lower(btrim(coalesce(p_course_id, '')));
  v_raw_id := left(btrim(coalesce(p_item_id, '')), 120);
  v_item_id := private.canonicalize_activity_id(v_raw_id);
  v_mode := lower(btrim(coalesce(nullif(p_mode, ''), 'quiz')));
  v_sub := case when p_submission is not null and jsonb_typeof(p_submission) = 'object' then p_submission else '{}'::jsonb end;
  v_vidx := greatest(0, coalesce(p_variant_index, 0));

  if v_item_id = '' then
    return jsonb_build_object(
      'item_id', v_raw_id, 'mode', v_mode, 'correct', false, 'score', 0,
      'skills', '[]'::jsonb, 'misconception', null, 'message', 'Invalid item id.'
    );
  end if;

  select * into v_key
  from public.teacher_answer_keys
  where item_id in (v_raw_id, v_item_id)
    and course_id = v_cid
  order by case when item_id = v_raw_id then 0 else 1 end
  limit 1;
  v_has_key := found;

  select * into v_gc
  from public.grader_cases
  where item_id in (v_raw_id, v_item_id)
    and course_id = v_cid
  order by case when item_id = v_raw_id then 0 else 1 end
  limit 1;
  v_has_gc := found;

  -- Extract authoritative skills metadata for diagnostics & misconception tracking
  if v_has_key and jsonb_typeof(v_key.step_meta -> 'skills') = 'array' and jsonb_array_length(v_key.step_meta -> 'skills') > 0 then
    v_skills := v_key.step_meta -> 'skills';
  else
    select a.skills into v_act_skills
    from public.activities a
    where a.id in (v_raw_id, v_item_id) and a.course_id = v_cid
    limit 1;
    if v_act_skills is not null and coalesce(cardinality(v_act_skills), 0) > 0 then
      v_skills := to_jsonb(v_act_skills);
    elsif v_has_key and nullif(btrim(coalesce(v_key.concept, '')), '') is not null then
      v_skills := jsonb_build_array(lower(btrim(v_key.concept)));
    end if;
  end if;

  -- 1) Code / Harness-graded item (grader_cases, incl. refactor, write_tests, build_structure, trace_structure, measure_ops)
  if v_has_gc and (
    v_mode in ('code', 'refactor', 'write_tests', 'build_structure', 'measure_ops', 'golf', 'professor', 'bot', 'codebots', 'parsons', 'algo_arena', 'measure', 'bug_fix')
    or (v_mode in ('bug', 'trace_structure') and jsonb_typeof(v_sub -> 'results') = 'array')
    or (not v_has_key and jsonb_typeof(v_sub -> 'results') = 'array')
  ) then
    v_spec := coalesce(nullif(v_gc.specs, '{}'::jsonb), v_gc.payload);
    v_results := v_sub -> 'results';
    v_is_measure_ops := (v_gc.kind = 'measure_ops' or coalesce(v_spec ->> 'kind', '') = 'measure_ops');

    -- 1a) Write-the-tests mutant-catch grading
    if v_gc.kind = 'write_tests' or coalesce(v_spec ->> 'kind', '') = 'write_tests' then
      v_tests := v_spec -> 'cases';
      if v_tests is null or jsonb_typeof(v_tests) <> 'array' or jsonb_array_length(v_tests) = 0 then
        return jsonb_build_object(
          'item_id', v_raw_id, 'mode', 'write_tests', 'correct', false, 'score', 0,
          'passed_tests', 0, 'total_tests', 0, 'skills', v_skills, 'misconception', null,
          'message', 'Grader cases are not configured for this item.'
        );
      end if;
      v_total := jsonb_array_length(v_tests);
      v_min_asserts := greatest(1, coalesce((v_spec ->> 'min_asserts')::integer, 1));
      if v_results is null or jsonb_typeof(v_results) <> 'array' then
        return jsonb_build_object(
          'item_id', v_raw_id, 'mode', 'write_tests', 'correct', false, 'score', 0,
          'passed_tests', 0, 'total_tests', v_total, 'skills', v_skills, 'misconception', null,
          'message', 'No test results submitted.'
        );
      end if;

      for v_i in 0..(v_total - 1) loop
        v_exp := v_tests -> v_i;
        v_exp_verdict := upper(btrim(coalesce(v_exp ->> 'expected', case when lower(coalesce(v_exp ->> 'role', '')) = 'reference' then 'PASS' else 'CAUGHT' end)));

        select elem into v_res
        from jsonb_array_elements(v_results) as elem
        where (elem ->> 'idx') ~ '^\d+$' and (elem ->> 'idx')::integer = v_i
        limit 1;
        if v_res is null then v_res := v_results -> v_i; end if;
        if v_res is not null and jsonb_typeof(v_res) <> 'object' then v_res := null; end if;

        v_ok := false;
        v_err := null;
        v_got_verdict := '';
        v_assert_cnt := 0;
        if v_res is not null then
          if jsonb_typeof(v_res -> 'error') = 'object' then
            v_err := coalesce(v_res -> 'error' ->> 'type', 'RuntimeError');
          elsif (v_res ->> 'err') is not null and length(v_res ->> 'err') > 0 then
            v_err := v_res ->> 'err';
          end if;
          v_got_verdict := upper(btrim(coalesce(v_res ->> 'verdict', v_res ->> 'val', '')));
          if coalesce(v_res ->> 'assert_count', '') ~ '^\d+$' then
            v_assert_cnt := (v_res ->> 'assert_count')::integer;
          elsif jsonb_typeof(v_res -> 'val_json') = 'number' then
            v_assert_cnt := floor((v_res -> 'val_json')::numeric)::integer;
          end if;
        end if;

        if v_res is not null and v_err is null and v_got_verdict <> 'ERROR' and v_assert_cnt >= v_min_asserts and v_got_verdict = v_exp_verdict then
          v_ok := true;
        end if;

        if v_ok then
          v_passed := v_passed + 1;
        elsif v_mis is null and nullif(btrim(coalesce(v_exp ->> 'mis', '')), '') is not null then
          v_mis := btrim(v_exp ->> 'mis');
        end if;
      end loop;

      v_all_passed := (v_total > 0 and v_passed = v_total);
      return jsonb_build_object(
        'item_id', v_raw_id, 'mode', 'write_tests', 'correct', v_all_passed,
        'score', case when v_all_passed then 100 else 0 end,
        'passed_tests', v_passed, 'total_tests', v_total,
        'skills', v_skills, 'misconception', case when not v_all_passed then v_mis else null end,
        'message', case when v_all_passed then 'All targets matched.' else format('Matched %s of %s targets.', v_passed, v_total) end
      );
    end if;

    -- 1b) Standard behavioral + refactor metric grading
    v_tests := v_spec -> 'tests';
    if jsonb_typeof(v_spec -> 'variants') = 'array' and jsonb_array_length(v_spec -> 'variants') > 0 then
      v_var_obj := (v_spec -> 'variants') -> (v_vidx % jsonb_array_length(v_spec -> 'variants'));
      if jsonb_typeof(v_var_obj -> 'tests') = 'array' then
        v_tests := v_var_obj -> 'tests';
      end if;
    end if;

    if not v_is_measure_ops and (v_tests is null or jsonb_typeof(v_tests) <> 'array' or jsonb_array_length(v_tests) = 0) then
      return jsonb_build_object(
        'item_id', v_raw_id, 'mode', v_gc.kind, 'correct', false, 'score', 0,
        'passed_tests', 0, 'total_tests', 0, 'skills', v_skills, 'misconception', null,
        'message', 'Grader tests are not configured for this item.'
      );
    end if;

    v_tests := case when jsonb_typeof(v_tests) = 'array' then v_tests else '[]'::jsonb end;
    v_total := jsonb_array_length(v_tests);
    if not v_is_measure_ops and (v_results is null or jsonb_typeof(v_results) <> 'array') then
      return jsonb_build_object(
        'item_id', v_raw_id, 'mode', v_gc.kind, 'correct', false, 'score', 0,
        'passed_tests', 0, 'total_tests', v_total, 'skills', v_skills, 'misconception', null,
        'message', 'No test results submitted.'
      );
    end if;
    if v_results is null or jsonb_typeof(v_results) <> 'array' then
      v_results := '[]'::jsonb;
    end if;

    for v_i in 0..(v_total - 1) loop
      v_exp := v_tests -> v_i;
      v_kind := coalesce(v_exp ->> 'kind', 'output');

      select elem into v_res
      from jsonb_array_elements(v_results) as elem
      where (elem ->> 'idx') ~ '^\d+$' and (elem ->> 'idx')::integer = v_i
      limit 1;
      if v_res is null then v_res := v_results -> v_i; end if;
      if v_res is not null and jsonb_typeof(v_res) <> 'object' then v_res := null; end if;

      v_ok := false;
      v_err := null;
      if v_res is not null then
        if jsonb_typeof(v_res -> 'error') = 'object' then
          v_err := coalesce(v_res -> 'error' ->> 'type', 'RuntimeError');
        elsif (v_res ->> 'err') is not null and length(v_res ->> 'err') > 0 then
          v_err := v_res ->> 'err';
        end if;
      end if;

      if v_res is null or v_err is not null then
        v_ok := false;
      elsif v_kind = 'output' then
        v_got_out := coalesce(v_res ->> 'out', '');
        v_exp_str := coalesce(v_exp ->> 'exp', '');
        v_ok := private.same_text(v_exp_str, v_got_out);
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
      elsif v_kind = 'metric' then
        v_metric_op := btrim(coalesce(v_exp ->> 'op', '<='));
        begin
          v_na := (v_exp ->> 'limit')::numeric;
          if jsonb_typeof(v_res -> 'val_json') = 'number' then
            v_nb := (v_res -> 'val_json')::numeric;
          elsif (v_res ->> 'metric_value') is not null and btrim(v_res ->> 'metric_value') ~ '^-?\d+(?:\.\d+)?$' then
            v_nb := btrim(v_res ->> 'metric_value')::numeric;
          else
            v_nb := null;
          end if;
        exception when others then
          v_na := null;
          v_nb := null;
        end;
        if v_na is not null and v_nb is not null then
          v_ok := case v_metric_op
            when '<=' then v_nb <= v_na
            when '<' then v_nb < v_na
            when '>=' then v_nb >= v_na
            when '>' then v_nb > v_na
            when '==' then v_nb = v_na
            when '=' then v_nb = v_na
            when '!=' then v_nb <> v_na
            when '<>' then v_nb <> v_na
            else false
          end;
        end if;
      end if;

      if v_ok then
        v_passed := v_passed + 1;
      elsif v_mis is null and nullif(btrim(coalesce(v_exp ->> 'mis', '')), '') is not null then
        v_mis := btrim(v_exp ->> 'mis');
      end if;
    end loop;

    if v_is_measure_ops then
      if jsonb_typeof(v_sub -> 'points') = 'array' or (v_sub ? 'growth_class') then
        v_measure_obj := v_sub;
      else
        select elem into v_measure_obj
        from jsonb_array_elements(v_results) as elem
        where jsonb_typeof(elem) = 'object'
          and (coalesce(elem ->> 'kind', '') = 'measure_ops' or coalesce(elem ->> 'id', '') = '__measure__')
        limit 1;
      end if;

      v_sub_points := case
        when v_measure_obj is not null and jsonb_typeof(v_measure_obj -> 'points') = 'array' then v_measure_obj -> 'points'
        else '[]'::jsonb
      end;

      if (v_spec ->> 'max_ops_n') is not null and btrim(v_spec ->> 'max_ops_n') ~ '^\d+$' then
        v_target_n := (v_spec ->> 'max_ops_n')::integer;
      elsif jsonb_typeof(v_spec -> 'sizes') = 'array' and jsonb_array_length(v_spec -> 'sizes') > 0 then
        for v_size_elem in select value from jsonb_array_elements(v_spec -> 'sizes') loop
          if (v_size_elem #>> '{}') ~ '^\d+$' then
            v_target_n := greatest(coalesce(v_target_n, 0), (v_size_elem #>> '{}')::integer);
          end if;
        end loop;
      end if;

      v_min_points := greatest(
        0,
        coalesce(
          case when (v_spec ->> 'min_points') ~ '^\d+$' then (v_spec ->> 'min_points')::integer else null end,
          case when jsonb_typeof(v_spec -> 'sizes') = 'array' and jsonb_array_length(v_spec -> 'sizes') > 0
               then least(jsonb_array_length(v_spec -> 'sizes'), 3)
               else 1 end
        )
      );

      for v_pt in select value from jsonb_array_elements(v_sub_points) loop
        if jsonb_typeof(v_pt) <> 'object' then continue; end if;
        if coalesce((v_pt ->> 'ok')::boolean, false) is not true then continue; end if;
        if (v_pt -> 'error') is not null and jsonb_typeof(v_pt -> 'error') <> 'null' then continue; end if;
        if not (coalesce(v_pt ->> 'n', '') ~ '^\d+$') then continue; end if;
        if not (coalesce(v_pt ->> 'ops', '') ~ '^\d+(?:\.\d+)?$') then continue; end if;
        v_pt_n := (v_pt ->> 'n')::integer;
        v_pt_ops := (v_pt ->> 'ops')::numeric;
        if v_pt_n <= 0 or v_pt_ops <= 0 then continue; end if;
        v_valid_points := v_valid_points + 1;
        if v_pt_n >= v_max_pt_n then
          v_max_pt_n := v_pt_n;
          v_measured_max_ops := v_pt_ops;
        end if;
        if v_target_n is not null and v_pt_n = v_target_n then
          v_target_n_ops := v_pt_ops;
        end if;
      end loop;
      if v_target_n_ops is not null then v_measured_max_ops := v_target_n_ops; end if;

      if (v_spec ? 'max_ops') and (v_spec ->> 'max_ops') is not null and btrim(v_spec ->> 'max_ops') ~ '^\d+(?:\.\d+)?$' then
        v_max_ops_budget := (v_spec ->> 'max_ops')::numeric;
        v_total := v_total + 1;
        if v_valid_points >= greatest(1, v_min_points)
           and v_measured_max_ops is not null and v_measured_max_ops > 0
           and (v_target_n is null or v_max_pt_n >= v_target_n)
           and v_measured_max_ops <= v_max_ops_budget then
          v_passed := v_passed + 1;
        elsif v_mis is null and nullif(btrim(coalesce(v_spec ->> 'budget_mis', '')), '') is not null then
          v_mis := btrim(v_spec ->> 'budget_mis');
        end if;
      elsif v_valid_points < v_min_points then
        v_total := v_total + 1;
      end if;

      v_exp_growth := btrim(coalesce(v_spec ->> 'expected_growth_class', ''));
      v_require_growth := coalesce((v_spec ->> 'require_growth_class')::boolean, v_exp_growth <> '');
      if v_require_growth then
        v_sub_growth := btrim(coalesce(v_measure_obj ->> 'growth_class', v_sub ->> 'growth_class', v_sub ->> 'answer', ''));
        v_total := v_total + 1;
        if v_exp_growth <> '' and regexp_replace(lower(replace(replace(v_sub_growth, '²', '^2'), '**2', '^2')), '\s+', '', 'g')
           = regexp_replace(lower(replace(replace(v_exp_growth, '²', '^2'), '**2', '^2')), '\s+', '', 'g') then
          v_passed := v_passed + 1;
        elsif v_mis is null and nullif(btrim(coalesce(v_spec ->> 'growth_mis', '')), '') is not null then
          v_mis := btrim(v_spec ->> 'growth_mis');
        end if;
      end if;
    end if;

    v_all_passed := (v_total > 0 and v_passed = v_total);
    return jsonb_build_object(
      'item_id', v_raw_id,
      'mode', v_gc.kind,
      'correct', v_all_passed,
      'score', case when v_all_passed then 100 else 0 end,
      'passed_tests', v_passed,
      'total_tests', v_total,
      'skills', v_skills,
      'misconception', case when not v_all_passed then v_mis else null end,
      'message', case when v_all_passed then 'Passed all tests.' else format('Passed %s of %s tests.', v_passed, v_total) end
    );
  end if;

  -- 2) Answer-key graded items (quiz / explain / escape / trace / bug_line / decompose / parsons)
  if v_has_key then
    v_variants := v_key.step_meta -> 'variants';
    v_var_obj := null;
    if jsonb_typeof(v_variants) = 'array' and jsonb_array_length(v_variants) > 0 then
      v_var_obj := v_variants -> (v_vidx % jsonb_array_length(v_variants));
    end if;

    -- 2a) Bug line selection
    if v_key.kind = 'bug' and v_key.bug_lines is not null and (v_mode in ('bug', 'bug_line') or not v_has_gc) then
      v_submitted := btrim(coalesce(v_sub ->> 'answer', v_sub ->> 'line', ''));
      if v_submitted ~ '^\d+$' then
        v_line := v_submitted::integer;
        v_ok := (v_line = any(v_key.bug_lines));
      else
        v_ok := false;
      end if;
      return jsonb_build_object(
        'item_id', v_raw_id, 'mode', 'bug_line', 'correct', v_ok,
        'score', case when v_ok then 100 else 0 end,
        'skills', v_skills, 'misconception', null,
        'message', case when v_ok then 'Correct bug line.' else 'Incorrect bug line.' end
      );
    end if;

    -- 2b) Decomposition / Parsons ordered steps
    if v_key.kind in ('decompose', 'parsons') then
      v_correct_order := coalesce(
        case when v_var_obj is not null and jsonb_typeof(v_var_obj -> 'correct_order') = 'array' then v_var_obj -> 'correct_order' else null end,
        v_key.step_meta -> 'correct_order'
      );
      v_steps := case
        when jsonb_typeof(v_sub -> 'steps') = 'array' then v_sub -> 'steps'
        when jsonb_typeof(v_sub -> 'answer') = 'array' then v_sub -> 'answer'
        else null
      end;

      if v_correct_order is null or jsonb_typeof(v_correct_order) <> 'array' or jsonb_array_length(v_correct_order) = 0 then
        return jsonb_build_object(
          'item_id', v_raw_id, 'mode', v_key.kind, 'correct', false, 'score', 0,
          'skills', v_skills, 'misconception', null, 'message', 'Answer key is incomplete.'
        );
      end if;

      if v_steps is null or jsonb_array_length(v_steps) > 40 then
        return jsonb_build_object(
          'item_id', v_raw_id, 'mode', v_key.kind, 'correct', false, 'score', 0,
          'skills', v_skills, 'misconception', null, 'message', 'No ordered steps submitted.'
        );
      end if;

      for v_elem in select value from jsonb_array_elements(v_correct_order) loop
        v_exp_arr := array_append(v_exp_arr, btrim(coalesce(v_elem #>> '{}', '')));
      end loop;
      for v_elem in select value from jsonb_array_elements(v_steps) loop
        v_sub_arr := array_append(v_sub_arr, btrim(coalesce(v_elem #>> '{}', '')));
      end loop;

      v_ok := (coalesce(cardinality(v_exp_arr), 0) > 0 and v_exp_arr = v_sub_arr);
      return jsonb_build_object(
        'item_id', v_raw_id, 'mode', v_key.kind, 'correct', v_ok,
        'score', case when v_ok then 100 else 0 end,
        'skills', v_skills, 'misconception', null,
        'message', case when v_ok then 'Correct order.' else 'Step order did not match.' end
      );
    end if;

    -- 2c) Quiz / Explain / Escape / Trace / Short Answer
    v_expected := coalesce(
      nullif(btrim(coalesce(v_var_obj ->> 'correct_option', v_var_obj ->> 'answer', '')), ''),
      nullif(btrim(coalesce(v_key.correct_option, v_key.answer, '')), '')
    );
    if v_expected is null then
      return jsonb_build_object(
        'item_id', v_raw_id, 'mode', v_key.kind, 'correct', false, 'score', 0,
        'skills', v_skills, 'misconception', null, 'message', 'Answer key is incomplete.'
      );
    end if;

    v_submitted := btrim(coalesce(v_sub ->> 'answer', ''));
    if v_key.kind = 'escape' then
      v_ok := (lower(v_submitted) = lower(v_expected));
    else
      v_ok := (v_submitted = v_expected);
    end if;

    v_opt_mis := coalesce(
      case when v_var_obj is not null and jsonb_typeof(v_var_obj -> 'option_mis') = 'object' then v_var_obj -> 'option_mis' else null end,
      case when jsonb_typeof(v_key.step_meta -> 'option_mis') = 'object' then v_key.step_meta -> 'option_mis' else null end
    );
    if not v_ok and v_opt_mis is not null then
      v_mis := nullif(btrim(coalesce(v_opt_mis ->> v_submitted, '')), '');
    end if;

    return jsonb_build_object(
      'item_id', v_raw_id, 'mode', v_key.kind, 'correct', v_ok,
      'score', case when v_ok then 100 else 0 end,
      'skills', v_skills, 'misconception', v_mis,
      'message', case when v_ok then 'Correct.' else 'Incorrect.' end
    );
  end if;

  -- Fail closed: NEVER accept an unverified or client-claimed score!
  return jsonb_build_object(
    'item_id', v_raw_id, 'mode', v_mode, 'correct', false, 'score', 0,
    'skills', v_skills, 'misconception', null,
    'message', 'Item answer key or grader is not configured.'
  );
end;
$$;

revoke all on function private.grade_checkpoint_item(text, text, text, jsonb, integer) from public, anon, authenticated;

-- 12e) Internal server-only checkpoint grade calculator (NOT executable by anon or authenticated!)
create or replace function private.recompute_student_checkpoint_grade(
  p_student_id uuid,
  p_class_id uuid,
  p_now timestamptz default now()
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_now timestamptz;
  v_class record;
  v_cal jsonb;
  v_pol jsonb;
  v_sched jsonb;
  v_total_weeks integer;
  v_weight numeric;
  v_late_pen numeric;
  v_drop_lowest integer;
  v_wk_obj jsonb;
  v_w integer;
  v_due_at timestamptz;
  v_unlocked boolean;
  v_is_exam boolean;
  v_chk public.checkpoints%rowtype;
  v_has_chk boolean;
  v_att_count integer;
  v_first_score numeric;
  v_best_before numeric;
  v_best_after numeric;
  v_first_sub timestamptz;
  v_last_sub timestamptz;
  v_pen_late numeric;
  v_eff numeric;
  v_eff_is_late boolean;
  v_new_status text;
  v_countable_weeks integer[] := array[]::integer[];
  v_countable_scores numeric[] := array[]::numeric[];
  v_excused_weeks integer[] := array[]::integer[];
  v_missing_weeks integer[] := array[]::integer[];
  v_dropped_weeks integer[] := array[]::integer[];
  v_scores_by_week jsonb := '{}'::jsonb;
  v_count integer := 0;
  v_drop_count integer := 0;
  v_kept_count integer := 0;
  v_avg numeric := null;
  v_weighted numeric := null;
  v_breakdown jsonb;
  v_computed_at timestamptz;
begin
  v_now := coalesce(p_now, now());
  v_computed_at := now();

  select id, course_id, calendar, checkpoint_policy
  into v_class
  from public.classes
  where id = p_class_id;

  if not found or p_student_id is null then
    return jsonb_build_object(
      'checkpoint_avg', null, 'grade_weight_pct', 20, 'weighted_grade', null, 'weighted_score', null,
      'max_score', 100, 'countable_count', 0, 'kept_count', 0, 'dropped_count', 0, 'excused_count', 0,
      'dropped_weeks', '[]'::jsonb, 'excused_weeks', '[]'::jsonb, 'missing_weeks', '[]'::jsonb,
      'breakdown', '{}'::jsonb, 'computed_at', v_computed_at
    );
  end if;

  v_cal := private.normalize_class_calendar(v_class.calendar);
  v_pol := private.normalize_checkpoint_policy(v_class.checkpoint_policy);
  v_sched := public.compute_class_calendar_schedule(v_cal, v_now);

  v_total_weeks := coalesce((v_cal ->> 'total_weeks')::integer, 14);
  v_weight := coalesce((v_pol ->> 'grade_weight_pct')::numeric, 20);
  v_late_pen := coalesce((v_pol ->> 'late_penalty_pct')::numeric, 0);
  v_drop_lowest := coalesce((v_pol ->> 'drop_lowest')::integer, 0);

  for v_w in 1..v_total_weeks loop
    v_wk_obj := v_sched -> (v_w - 1);
    v_due_at := case when nullif(v_wk_obj ->> 'due_at', '') is not null then (v_wk_obj ->> 'due_at')::timestamptz else null end;
    v_unlocked := coalesce((v_wk_obj ->> 'unlocked')::boolean, false);
    v_is_exam := coalesce((v_wk_obj ->> 'is_exam_week')::boolean, false);

    select * into v_chk
    from public.checkpoints cp
    where cp.student_id = p_student_id
      and cp.class_id = p_class_id
      and cp.week = v_w;
    v_has_chk := found;

    -- Refresh submitted attempt lateness (extending a deadline forgives late attempts; shortening never retroactively penalizes on-time ones)
    if v_due_at is not null then
      update public.checkpoint_attempts ca
      set due_at = v_due_at,
          is_late = (ca.is_late and ca.submitted_at > v_due_at),
          updated_at = now()
      where ca.student_id = p_student_id
        and ca.class_id = p_class_id
        and ca.week = v_w
        and ca.status = 'submitted'
        and (ca.due_at is distinct from v_due_at or (ca.is_late and ca.submitted_at <= v_due_at));
    end if;

    -- Re-aggregate submitted attempts from checkpoint_attempts when present
    select
      count(*)::integer,
      (array_agg(ca.raw_score order by ca.attempt_number asc))[1],
      max(ca.raw_score) filter (where not ca.is_late),
      max(ca.raw_score) filter (where ca.is_late),
      min(ca.submitted_at),
      max(ca.submitted_at)
    into v_att_count, v_first_score, v_best_before, v_best_after, v_first_sub, v_last_sub
    from public.checkpoint_attempts ca
    where ca.student_id = p_student_id
      and ca.class_id = p_class_id
      and ca.week = v_w
      and ca.status = 'submitted';

    if v_has_chk then
      if v_att_count > 0 then
        v_pen_late := case
          when v_best_after is not null
          then round(greatest(0::numeric, v_best_after * (1.0 - v_late_pen / 100.0)), 2)
          else null
        end;

        if v_chk.excused then
          v_eff := null;
          v_eff_is_late := false;
          v_new_status := 'excused';
        else
          if v_best_before is not null and v_pen_late is not null then
            if v_pen_late > v_best_before then
              v_eff := v_pen_late;
              v_eff_is_late := true;
            else
              v_eff := v_best_before;
              v_eff_is_late := false;
            end if;
          elsif v_best_before is not null then
            v_eff := v_best_before;
            v_eff_is_late := false;
          elsif v_pen_late is not null then
            v_eff := v_pen_late;
            v_eff_is_late := true;
          else
            v_eff := 0;
            v_eff_is_late := false;
          end if;
          v_new_status := case when v_eff_is_late then 'late' else 'submitted' end;
        end if;

        update public.checkpoints
        set first_attempt_score = v_first_score,
            best_before_due_score = v_best_before,
            best_after_due_score = v_best_after,
            effective_score = v_eff,
            attempt_count = v_att_count,
            first_submitted_at = v_first_sub,
            last_submitted_at = v_last_sub,
            due_at = coalesce(v_due_at, due_at),
            is_late = v_eff_is_late,
            status = v_new_status,
            updated_at = now()
        where id = v_chk.id;

        v_chk.effective_score := v_eff;
        v_chk.attempt_count := v_att_count;
        v_chk.last_submitted_at := v_last_sub;
      else
        -- No submitted attempts yet (excused, in_progress, or not_started)
        v_new_status := case
          when v_chk.excused then 'excused'
          when v_chk.active_attempt_id is not null then 'in_progress'
          else 'not_started'
        end;
        update public.checkpoints
        set effective_score = null,
            due_at = coalesce(v_due_at, due_at),
            is_late = false,
            status = v_new_status,
            updated_at = now()
        where id = v_chk.id;
        v_chk.effective_score := null;
      end if;
    end if;

    -- Determine whether week v_w enters the grade pool
    if v_has_chk and v_chk.excused then
      v_excused_weeks := array_append(v_excused_weeks, v_w);
    elsif v_has_chk and v_att_count > 0 then
      v_countable_weeks := array_append(v_countable_weeks, v_w);
      v_countable_scores := array_append(v_countable_scores, coalesce(v_chk.effective_score, 0::numeric));
      v_scores_by_week := v_scores_by_week || jsonb_build_object(v_w::text, coalesce(v_chk.effective_score, 0::numeric));
    elsif v_due_at is not null and v_due_at < v_now and v_unlocked and not v_is_exam then
      -- Past-due unattempted non-exam unlocked checkpoint counts as 0
      v_countable_weeks := array_append(v_countable_weeks, v_w);
      v_countable_scores := array_append(v_countable_scores, 0::numeric);
      v_missing_weeks := array_append(v_missing_weeks, v_w);
      v_scores_by_week := v_scores_by_week || jsonb_build_object(v_w::text, 0);
    end if;
  end loop;

  v_count := coalesce(cardinality(v_countable_scores), 0);

  if v_count = 0 then
    v_avg := null;
    v_weighted := null;
    v_drop_count := 0;
    v_kept_count := 0;
    v_dropped_weeks := array[]::integer[];
  else
    v_drop_count := least(v_drop_lowest, greatest(v_count - 1, 0));
    v_kept_count := v_count - v_drop_count;

    with ranked as (
      select
        w,
        s,
        row_number() over (order by s asc, w asc) as rn
      from unnest(v_countable_weeks, v_countable_scores) as t(w, s)
    )
    select
      coalesce(array_agg(w order by w asc) filter (where rn <= v_drop_count), array[]::integer[]),
      round(avg(s) filter (where rn > v_drop_count), 2)
    into v_dropped_weeks, v_avg
    from ranked;

    if v_avg is not null then
      v_weighted := round(v_avg * v_weight / 100.0, 2);
    end if;
  end if;

  v_breakdown := jsonb_build_object(
    'countable_weeks', coalesce(to_jsonb(v_countable_weeks), '[]'::jsonb),
    'dropped_weeks', coalesce(to_jsonb(v_dropped_weeks), '[]'::jsonb),
    'excused_weeks', coalesce(to_jsonb(v_excused_weeks), '[]'::jsonb),
    'missing_weeks', coalesce(to_jsonb(v_missing_weeks), '[]'::jsonb),
    'counted_count', v_kept_count,
    'dropped_count', v_drop_count,
    'excused_count', coalesce(cardinality(v_excused_weeks), 0),
    'policy', v_pol,
    'scores_by_week', v_scores_by_week
  );

  insert into public.grades (
    student_id, class_id, course_id, component,
    score, max_score, weight_pct, weighted_score, breakdown, computed_at
  )
  values (
    p_student_id, p_class_id, v_class.course_id, 'checkpoints',
    v_avg, 100, v_weight, v_weighted, v_breakdown, v_computed_at
  )
  on conflict (student_id, class_id, component) do update set
    score = excluded.score,
    max_score = excluded.max_score,
    weight_pct = excluded.weight_pct,
    weighted_score = excluded.weighted_score,
    breakdown = excluded.breakdown,
    computed_at = excluded.computed_at,
    updated_at = now();

  return jsonb_build_object(
    'checkpoint_avg', v_avg,
    'grade_weight_pct', v_weight,
    'weighted_grade', v_weighted,
    'weighted_score', v_weighted,
    'max_score', 100,
    'countable_count', v_count,
    'kept_count', v_kept_count,
    'dropped_count', v_drop_count,
    'excused_count', coalesce(cardinality(v_excused_weeks), 0),
    'dropped_weeks', coalesce(to_jsonb(v_dropped_weeks), '[]'::jsonb),
    'excused_weeks', coalesce(to_jsonb(v_excused_weeks), '[]'::jsonb),
    'missing_weeks', coalesce(to_jsonb(v_missing_weeks), '[]'::jsonb),
    'breakdown', v_breakdown,
    'computed_at', v_computed_at
  );
end;
$$;

revoke all on function private.recompute_student_checkpoint_grade(uuid, uuid, timestamptz) from public, anon, authenticated;

-- 12f) teacher_set_class_calendar (teacher-only; validates calendar, saves & recomputes grades)
create or replace function public.teacher_set_class_calendar(
  p_class_id uuid,
  p_calendar jsonb
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_class record;
  v_total_weeks integer := 14;
  v_ts_text text;
  v_dt date;
  v_elem jsonb;
  v_num integer;
  v_k text;
  v_v text;
  v_norm jsonb;
  v_sched jsonb;
  v_current_week integer := 0;
  v_stu record;
  v_recomputed integer := 0;
begin
  if auth.uid() is null or not private.is_teacher() then
    raise exception 'Teacher access required';
  end if;

  select id, course_id into v_class from public.classes where id = p_class_id;
  if not found then
    return jsonb_build_object('ok', false, 'error', 'Class not found.');
  end if;

  if p_calendar is null or jsonb_typeof(p_calendar) <> 'object' then
    return jsonb_build_object('ok', false, 'error', 'Calendar must be a JSON object.');
  end if;

  if p_calendar ? 'total_weeks' and p_calendar -> 'total_weeks' <> 'null'::jsonb then
    if coalesce(p_calendar ->> 'total_weeks', '') !~ '^\d+$'
       or (p_calendar ->> 'total_weeks')::integer not between 1 and 20 then
      return jsonb_build_object('ok', false, 'error', 'total_weeks must be an integer between 1 and 20.');
    end if;
    v_total_weeks := (p_calendar ->> 'total_weeks')::integer;
  end if;

  if p_calendar ? 'term_start' and nullif(btrim(coalesce(p_calendar ->> 'term_start', '')), '') is not null then
    v_ts_text := btrim(p_calendar ->> 'term_start');
    if v_ts_text !~ '^\d{4}-\d{2}-\d{2}$' then
      return jsonb_build_object('ok', false, 'error', 'term_start must be an ISO date (YYYY-MM-DD).');
    end if;
    begin
      v_dt := v_ts_text::date;
    exception when others then
      return jsonb_build_object('ok', false, 'error', 'term_start is not a valid calendar date.');
    end;
  end if;

  if p_calendar ? 'class_days' and p_calendar -> 'class_days' <> 'null'::jsonb then
    if jsonb_typeof(p_calendar -> 'class_days') <> 'array' or jsonb_array_length(p_calendar -> 'class_days') = 0 then
      return jsonb_build_object('ok', false, 'error', 'class_days must be a non-empty array of ISO weekdays (1..7).');
    end if;
    for v_elem in select value from jsonb_array_elements(p_calendar -> 'class_days') loop
      if coalesce(v_elem #>> '{}', '') !~ '^[1-7]$' then
        return jsonb_build_object('ok', false, 'error', 'Each class_days entry must be an integer from 1 (Mon) to 7 (Sun).');
      end if;
    end loop;
  end if;

  if p_calendar ? 'holidays' and p_calendar -> 'holidays' <> 'null'::jsonb then
    if jsonb_typeof(p_calendar -> 'holidays') <> 'array' or jsonb_array_length(p_calendar -> 'holidays') > 100 then
      return jsonb_build_object('ok', false, 'error', 'holidays must be an array of at most 100 ISO dates.');
    end if;
    for v_elem in select value from jsonb_array_elements(p_calendar -> 'holidays') loop
      v_ts_text := btrim(coalesce(v_elem #>> '{}', ''));
      if v_ts_text !~ '^\d{4}-\d{2}-\d{2}$' then
        return jsonb_build_object('ok', false, 'error', 'Every holiday must be an ISO date (YYYY-MM-DD).');
      end if;
      begin
        v_dt := v_ts_text::date;
      exception when others then
        return jsonb_build_object('ok', false, 'error', format('Invalid holiday date: %s', v_ts_text));
      end;
    end loop;
  end if;

  if p_calendar ? 'exam_weeks' and p_calendar -> 'exam_weeks' <> 'null'::jsonb then
    if jsonb_typeof(p_calendar -> 'exam_weeks') <> 'array' then
      return jsonb_build_object('ok', false, 'error', 'exam_weeks must be an array of week numbers.');
    end if;
    for v_elem in select value from jsonb_array_elements(p_calendar -> 'exam_weeks') loop
      if coalesce(v_elem #>> '{}', '') !~ '^\d+$' then
        return jsonb_build_object('ok', false, 'error', 'Each exam week must be an integer.');
      end if;
      v_num := (v_elem #>> '{}')::integer;
      if v_num not between 1 and v_total_weeks then
        return jsonb_build_object('ok', false, 'error', format('Exam week %s is out of range (1..%s).', v_num, v_total_weeks));
      end if;
    end loop;
  end if;

  if p_calendar ? 'week_overrides' and p_calendar -> 'week_overrides' <> 'null'::jsonb then
    if jsonb_typeof(p_calendar -> 'week_overrides') <> 'object' then
      return jsonb_build_object('ok', false, 'error', 'week_overrides must be a JSON object.');
    end if;
    for v_k, v_v in select key, value #>> '{}' from jsonb_each(p_calendar -> 'week_overrides') loop
      if v_k !~ '^\d+$' or v_k::integer not between 1 and v_total_weeks then
        return jsonb_build_object('ok', false, 'error', format('Invalid override week key: %s', v_k));
      end if;
      v_v := lower(btrim(coalesce(v_v, '')));
      if v_v <> '' and v_v not in ('open', 'locked', 'default') then
        return jsonb_build_object('ok', false, 'error', format('Override for week %s must be open, locked, or default.', v_k));
      end if;
    end loop;
  end if;

  if p_calendar ? 'open_all_weeks' and p_calendar -> 'open_all_weeks' <> 'null'::jsonb then
    if jsonb_typeof(p_calendar -> 'open_all_weeks') <> 'boolean' then
      return jsonb_build_object('ok', false, 'error', 'open_all_weeks must be a boolean.');
    end if;
  end if;

  if p_calendar ? 'timezone' and nullif(btrim(coalesce(p_calendar ->> 'timezone', '')), '') is not null then
    if not exists (select 1 from pg_catalog.pg_timezone_names where name = btrim(p_calendar ->> 'timezone')) then
      return jsonb_build_object('ok', false, 'error', 'Unknown IANA timezone name.');
    end if;
  end if;

  v_norm := private.normalize_class_calendar(p_calendar);

  update public.classes
  set calendar = v_norm,
      updated_at = now()
  where id = p_class_id;

  v_sched := public.compute_class_calendar_schedule(v_norm, now());
  select coalesce(max((e ->> 'week')::integer) filter (where (e ->> 'is_current')::boolean), 0)
  into v_current_week
  from jsonb_array_elements(v_sched) as e;

  for v_stu in
    select cm.student_id
    from public.class_memberships cm
    join public.students s on s.id = cm.student_id
    where cm.class_id = p_class_id
      and cm.active = true
      and cm.role = 'student'
      and (s.auth_user_id is null or not exists (select 1 from public.user_roles ur where ur.user_id = s.auth_user_id and ur.role = 'teacher'))
  loop
    perform private.recompute_student_checkpoint_grade(v_stu.student_id, p_class_id, now());
    if exists (
      select 1 from public.project_assignments pa
      where pa.student_id = v_stu.student_id and pa.class_id = p_class_id
    ) then
      perform private.recompute_student_project_grade(v_stu.student_id, p_class_id);
    end if;
    v_recomputed := v_recomputed + 1;
  end loop;

  return jsonb_build_object(
    'ok', true,
    'class_id', p_class_id,
    'course_id', v_class.course_id,
    'has_calendar', (nullif(v_norm ->> 'term_start', '') is not null),
    'calendar', v_norm,
    'schedule', v_sched,
    'current_week', v_current_week,
    'recomputed_students', v_recomputed
  );
end;
$$;

revoke all on function public.teacher_set_class_calendar(uuid, jsonb) from public, anon, authenticated;
grant execute on function public.teacher_set_class_calendar(uuid, jsonb) to authenticated;

-- 12g) teacher_set_checkpoint_policy (teacher-only; saves policy & immediately recomputes class grades!)
create or replace function public.teacher_set_checkpoint_policy(
  p_class_id uuid,
  p_policy jsonb
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_class record;
  v_norm jsonb;
  v_stu record;
  v_recomputed integer := 0;
begin
  if auth.uid() is null or not private.is_teacher() then
    raise exception 'Teacher access required';
  end if;

  select id, course_id into v_class from public.classes where id = p_class_id;
  if not found then
    return jsonb_build_object('ok', false, 'error', 'Class not found.');
  end if;

  if p_policy is null or jsonb_typeof(p_policy) <> 'object' then
    return jsonb_build_object('ok', false, 'error', 'Policy must be a JSON object.');
  end if;

  if p_policy ? 'grade_weight_pct' and p_policy -> 'grade_weight_pct' <> 'null'::jsonb then
    if coalesce(p_policy ->> 'grade_weight_pct', '') !~ '^\d+(?:\.\d+)?$'
       or (p_policy ->> 'grade_weight_pct')::numeric < 0
       or (p_policy ->> 'grade_weight_pct')::numeric > 100 then
      return jsonb_build_object('ok', false, 'error', 'grade_weight_pct must be between 0 and 100.');
    end if;
  end if;

  if p_policy ? 'late_penalty_pct' and p_policy -> 'late_penalty_pct' <> 'null'::jsonb then
    if coalesce(p_policy ->> 'late_penalty_pct', '') !~ '^\d+(?:\.\d+)?$'
       or (p_policy ->> 'late_penalty_pct')::numeric < 0
       or (p_policy ->> 'late_penalty_pct')::numeric > 100 then
      return jsonb_build_object('ok', false, 'error', 'late_penalty_pct must be between 0 and 100.');
    end if;
  end if;

  if p_policy ? 'drop_lowest' and p_policy -> 'drop_lowest' <> 'null'::jsonb then
    if coalesce(p_policy ->> 'drop_lowest', '') !~ '^\d+$'
       or (p_policy ->> 'drop_lowest')::integer < 0
       or (p_policy ->> 'drop_lowest')::integer > 10 then
      return jsonb_build_object('ok', false, 'error', 'drop_lowest must be an integer between 0 and 10.');
    end if;
  end if;

  if p_policy ? 'max_attempts' and p_policy -> 'max_attempts' <> 'null'::jsonb then
    if coalesce(p_policy ->> 'max_attempts', '') !~ '^\d+$'
       or (p_policy ->> 'max_attempts')::integer < 1
       or (p_policy ->> 'max_attempts')::integer > 10 then
      return jsonb_build_object('ok', false, 'error', 'max_attempts must be an integer between 1 and 10.');
    end if;
  end if;

  if p_policy ? 'retry_new_variant' and p_policy -> 'retry_new_variant' <> 'null'::jsonb then
    if jsonb_typeof(p_policy -> 'retry_new_variant') <> 'boolean' then
      return jsonb_build_object('ok', false, 'error', 'retry_new_variant must be a boolean.');
    end if;
  end if;

  v_norm := private.normalize_checkpoint_policy(p_policy);

  update public.classes
  set checkpoint_policy = v_norm,
      updated_at = now()
  where id = p_class_id;

  for v_stu in
    select cm.student_id
    from public.class_memberships cm
    join public.students s on s.id = cm.student_id
    where cm.class_id = p_class_id
      and cm.active = true
      and cm.role = 'student'
      and (s.auth_user_id is null or not exists (select 1 from public.user_roles ur where ur.user_id = s.auth_user_id and ur.role = 'teacher'))
  loop
    perform private.recompute_student_checkpoint_grade(v_stu.student_id, p_class_id, now());
    v_recomputed := v_recomputed + 1;
  end loop;

  return jsonb_build_object(
    'ok', true,
    'class_id', p_class_id,
    'course_id', v_class.course_id,
    'policy', v_norm,
    'recomputed_students', v_recomputed
  );
end;
$$;

revoke all on function public.teacher_set_checkpoint_policy(uuid, jsonb) from public, anon, authenticated;
grant execute on function public.teacher_set_checkpoint_policy(uuid, jsonb) to authenticated;

-- 12h) teacher_set_checkpoint_excused (teacher-only; excuses/unexcuses week & recomputes grade)
create or replace function public.teacher_set_checkpoint_excused(
  p_class_id uuid,
  p_student_id uuid,
  p_week integer,
  p_excused boolean,
  p_reason text default null
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid uuid;
  v_class record;
  v_cal jsonb;
  v_total_weeks integer;
  v_sched jsonb;
  v_due_at timestamptz;
  v_exc boolean;
  v_reason text;
  v_grade jsonb;
  v_chk public.checkpoints%rowtype;
begin
  v_uid := auth.uid();
  if v_uid is null or not private.is_teacher() then
    raise exception 'Teacher access required';
  end if;

  select id, course_id, calendar into v_class from public.classes where id = p_class_id;
  if not found then
    return jsonb_build_object('ok', false, 'error', 'Class not found.');
  end if;

  if p_student_id is null or not exists (
    select 1 from public.class_memberships cm
    where cm.class_id = p_class_id and cm.student_id = p_student_id and cm.active = true
  ) then
    return jsonb_build_object('ok', false, 'error', 'Student is not enrolled in this class.');
  end if;

  v_cal := private.normalize_class_calendar(v_class.calendar);
  v_total_weeks := coalesce((v_cal ->> 'total_weeks')::integer, 14);
  if p_week is null or p_week not between 1 and v_total_weeks then
    return jsonb_build_object('ok', false, 'error', format('Week must be between 1 and %s.', v_total_weeks));
  end if;

  v_sched := public.compute_class_calendar_schedule(v_cal, now());
  v_due_at := case when nullif((v_sched -> (p_week - 1)) ->> 'due_at', '') is not null
    then ((v_sched -> (p_week - 1)) ->> 'due_at')::timestamptz else null end;

  v_exc := coalesce(p_excused, false);
  v_reason := case when v_exc then nullif(left(btrim(coalesce(p_reason, '')), 240), '') else null end;

  insert into public.checkpoints (
    student_id, class_id, course_id, week, due_at,
    excused, excused_reason, excused_by, excused_at, status
  )
  values (
    p_student_id, p_class_id, v_class.course_id, p_week::smallint, v_due_at,
    v_exc, v_reason, case when v_exc then v_uid else null end, case when v_exc then now() else null end,
    case when v_exc then 'excused' else 'not_started' end
  )
  on conflict (student_id, class_id, week) do update set
    excused = v_exc,
    excused_reason = v_reason,
    excused_by = case when v_exc then v_uid else null end,
    excused_at = case when v_exc then now() else null end,
    due_at = coalesce(v_due_at, public.checkpoints.due_at),
    updated_at = now();

  v_grade := private.recompute_student_checkpoint_grade(p_student_id, p_class_id, now());

  select * into v_chk
  from public.checkpoints
  where student_id = p_student_id and class_id = p_class_id and week = p_week::smallint;

  return jsonb_build_object(
    'ok', true,
    'class_id', p_class_id,
    'student_id', p_student_id,
    'week', p_week,
    'checkpoint', jsonb_build_object(
      'week', v_chk.week,
      'status', v_chk.status,
      'excused', v_chk.excused,
      'excused_reason', v_chk.excused_reason,
      'excused_at', v_chk.excused_at,
      'attempt_count', v_chk.attempt_count,
      'first_attempt_score', v_chk.first_attempt_score,
      'best_before_due_score', v_chk.best_before_due_score,
      'best_after_due_score', v_chk.best_after_due_score,
      'effective_score', v_chk.effective_score,
      'is_late', v_chk.is_late,
      'due_at', v_chk.due_at,
      'first_submitted_at', v_chk.first_submitted_at,
      'last_submitted_at', v_chk.last_submitted_at
    ),
    'grade', v_grade
  );
end;
$$;

revoke all on function public.teacher_set_checkpoint_excused(uuid, uuid, integer, boolean, text) from public, anon, authenticated;
grant execute on function public.teacher_set_checkpoint_excused(uuid, uuid, integer, boolean, text) to authenticated;

-- 12i) start_checkpoint_attempt (Google & PIN students; server-clock only; enforces enrollment, week lock, attempts, variant rotation)
create or replace function public.start_checkpoint_attempt(
  p_class_id uuid,
  p_week integer,
  p_variant_count integer default 3,
  p_item_ids jsonb default '[]'::jsonb,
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
  v_is_enrolled boolean := false;
  v_has_review boolean := false;
  v_cal jsonb;
  v_pol jsonb;
  v_sched jsonb;
  v_total_weeks integer;
  v_wk_obj jsonb;
  v_unlocked boolean;
  v_due_at timestamptz;
  v_max_attempts integer;
  v_retry_new boolean;
  v_vcount integer;
  v_clean_items jsonb := '[]'::jsonb;
  v_elem jsonb;
  v_item_txt text;
  v_existing public.checkpoint_attempts%rowtype;
  v_submitted_count integer := 0;
  v_last_variant integer := null;
  v_next_attempt_num integer;
  v_next_variant integer;
  v_seed text;
  v_attempt_id uuid;
  v_now timestamptz := now();
  v_rl_bucket text;
begin
  select * into v_caller from private.resolve_caller_student(p_guest_token);

  select id, course_id, display_name, active, calendar, checkpoint_policy
  into v_class
  from public.classes
  where id = p_class_id and active = true;

  if not found then
    return jsonb_build_object('ok', false, 'error', 'class_not_found', 'code', 'CLASS_NOT_FOUND', 'message', 'Class not found.');
  end if;

  v_cal := private.normalize_class_calendar(v_class.calendar);
  v_pol := private.normalize_checkpoint_policy(v_class.checkpoint_policy);
  v_total_weeks := coalesce((v_cal ->> 'total_weeks')::integer, 14);
  v_max_attempts := coalesce((v_pol ->> 'max_attempts')::integer, 2);
  v_retry_new := coalesce((v_pol ->> 'retry_new_variant')::boolean, true);

  if p_week is null or p_week not between 1 and v_total_weeks then
    return jsonb_build_object('ok', false, 'error', 'invalid_week', 'code', 'INVALID_WEEK', 'message', 'Invalid checkpoint week.');
  end if;

  v_sched := public.compute_class_calendar_schedule(v_cal, v_now);
  v_wk_obj := v_sched -> (p_week - 1);
  v_unlocked := coalesce((v_wk_obj ->> 'unlocked')::boolean, false);
  v_due_at := case when nullif(v_wk_obj ->> 'due_at', '') is not null then (v_wk_obj ->> 'due_at')::timestamptz else null end;

  if v_caller.is_teacher then
    return jsonb_build_object(
      'ok', true, 'demo', true, 'resumed', false, 'attempt_id', null,
      'class_id', v_class.id, 'course_id', v_class.course_id, 'week', p_week,
      'attempt_number', 1, 'max_attempts', v_max_attempts,
      'attempts_remaining_after_this', greatest(0, v_max_attempts - 1),
      'variant_index', 0, 'variant_seed', 'demo',
      'item_ids', coalesce(case when jsonb_typeof(p_item_ids) = 'array' then p_item_ids else '[]'::jsonb end, '[]'::jsonb),
      'due_at', v_due_at, 'is_late_now', (v_due_at is not null and v_now > v_due_at)
    );
  end if;

  if v_caller.student_id is null then
    return jsonb_build_object('ok', false, 'error', 'class_required', 'code', 'CLASS_REQUIRED', 'message', 'Sign in to your class first.');
  end if;

  -- Strictly verify ACTIVE enrollment in p_class_id (review-only access MUST NOT allow checkpoints!)
  select exists (
    select 1 from public.class_memberships cm
    where cm.class_id = p_class_id
      and cm.student_id = v_caller.student_id
      and cm.role = 'student'
      and cm.active = true
  ) into v_is_enrolled;

  if not v_is_enrolled then
    select exists (
      select 1
      from public.class_memberships cm
      join public.classes c on c.id = cm.class_id
      join public.review_grants rg on rg.class_id = c.id
      where cm.student_id = v_caller.student_id
        and cm.active = true
        and c.active = true
        and rg.enabled = true
        and rg.target_course_id = v_class.course_id
    ) into v_has_review;

    if v_has_review then
      return jsonb_build_object(
        'ok', false, 'error', 'review_mode_no_checkpoints', 'code', 'REVIEW_MODE_NO_CHECKPOINTS',
        'message', 'Checkpoints are only available in your enrolled classes, not in review courses.'
      );
    end if;

    return jsonb_build_object(
      'ok', false, 'error', 'not_enrolled', 'code', 'NOT_ENROLLED',
      'message', 'You are not enrolled in this class.'
    );
  end if;

  v_rl_bucket := 'chk_start:stu:' || v_caller.student_id::text;
  if not private.check_rpc_rate_limit(v_rl_bucket, 60, 30, 60) then
    return jsonb_build_object(
      'ok', false, 'error', 'rate_limited', 'code', 'RATE_LIMITED',
      'message', 'Too many checkpoint requests. Please wait a moment.',
      'retry_after_sec', private.rpc_rate_limit_retry_after(v_rl_bucket)
    );
  end if;

  if not v_unlocked then
    return jsonb_build_object(
      'ok', false, 'error', 'week_locked', 'code', 'WEEK_LOCKED',
      'week', p_week, 'open_date', v_wk_obj ->> 'open_date', 'open_at', v_wk_obj -> 'open_at',
      'message', 'This week is not open yet.'
    );
  end if;

  -- Clean item_ids array
  if p_item_ids is not null and jsonb_typeof(p_item_ids) = 'array' then
    if jsonb_array_length(p_item_ids) > 40 then
      return jsonb_build_object('ok', false, 'error', 'too_many_items', 'code', 'TOO_MANY_ITEMS', 'message', 'Too many items in checkpoint.');
    end if;
    for v_elem in select value from jsonb_array_elements(p_item_ids) loop
      v_item_txt := left(btrim(coalesce(v_elem #>> '{}', '')), 120);
      if v_item_txt <> '' and not (v_clean_items ? v_item_txt) then
        v_clean_items := v_clean_items || jsonb_build_array(v_item_txt);
      end if;
    end loop;
  end if;

  perform pg_catalog.pg_advisory_xact_lock(
    pg_catalog.hashtextextended('chk_att:' || v_caller.student_id::text || ':' || p_class_id::text || ':' || p_week::text, 0)
  );

  -- If an attempt is already in progress for this week, resume it (prevents refresh-shopping variants!)
  select * into v_existing
  from public.checkpoint_attempts ca
  where ca.student_id = v_caller.student_id
    and ca.class_id = p_class_id
    and ca.week = p_week::smallint
    and ca.status = 'in_progress'
  order by ca.attempt_number desc
  limit 1;

  if found then
    return jsonb_build_object(
      'ok', true,
      'resumed', true,
      'attempt_id', v_existing.id,
      'class_id', p_class_id,
      'course_id', v_class.course_id,
      'week', p_week,
      'attempt_number', v_existing.attempt_number,
      'max_attempts', v_max_attempts,
      'attempts_remaining_after_this', greatest(0, v_max_attempts - v_existing.attempt_number),
      'variant_index', v_existing.variant_index,
      'variant_seed', v_existing.variant_seed,
      'item_ids', v_existing.item_ids,
      'due_at', v_due_at,
      'is_late_now', (v_due_at is not null and v_now > v_due_at)
    );
  end if;

  select
    count(*) filter (where ca.status = 'submitted')::integer,
    (array_agg(ca.variant_index order by ca.attempt_number desc))[1]
  into v_submitted_count, v_last_variant
  from public.checkpoint_attempts ca
  where ca.student_id = v_caller.student_id
    and ca.class_id = p_class_id
    and ca.week = p_week::smallint;

  if v_submitted_count >= v_max_attempts then
    return jsonb_build_object(
      'ok', false,
      'error', 'max_attempts_reached',
      'code', 'MAX_ATTEMPTS_REACHED',
      'attempts_used', v_submitted_count,
      'max_attempts', v_max_attempts,
      'message', 'You have used all allowed attempts for this checkpoint.'
    );
  end if;

  v_next_attempt_num := coalesce((
    select max(ca.attempt_number) from public.checkpoint_attempts ca
    where ca.student_id = v_caller.student_id and ca.class_id = p_class_id and ca.week = p_week::smallint
  ), 0) + 1;

  v_vcount := greatest(1, least(50, coalesce(p_variant_count, 3)));
  if v_last_variant is null then
    v_next_variant := abs(pg_catalog.hashtext(v_caller.student_id::text || ':' || p_class_id::text || ':' || p_week::text)) % v_vcount;
  elsif v_retry_new and v_vcount > 1 then
    -- Strictly rotates variant index so retries NEVER repeat the previous variant
    v_next_variant := (v_last_variant + 1) % v_vcount;
  else
    v_next_variant := v_last_variant % v_vcount;
  end if;

  v_seed := pg_catalog.encode(extensions.gen_random_bytes(8), 'hex');

  insert into public.checkpoint_attempts (
    student_id, class_id, course_id, week, attempt_number,
    variant_index, variant_seed, item_ids, started_at, due_at, status
  )
  values (
    v_caller.student_id, p_class_id, v_class.course_id, p_week::smallint, v_next_attempt_num,
    v_next_variant, v_seed, v_clean_items, v_now, v_due_at, 'in_progress'
  )
  returning id into v_attempt_id;

  insert into public.checkpoints (
    student_id, class_id, course_id, week, due_at,
    active_attempt_id, last_variant_index, status
  )
  values (
    v_caller.student_id, p_class_id, v_class.course_id, p_week::smallint, v_due_at,
    v_attempt_id, v_next_variant, 'in_progress'
  )
  on conflict (student_id, class_id, week) do update set
    active_attempt_id = v_attempt_id,
    last_variant_index = v_next_variant,
    due_at = coalesce(v_due_at, public.checkpoints.due_at),
    status = case when public.checkpoints.status = 'not_started' then 'in_progress' else public.checkpoints.status end,
    updated_at = now();

  return jsonb_build_object(
    'ok', true,
    'resumed', false,
    'attempt_id', v_attempt_id,
    'class_id', p_class_id,
    'course_id', v_class.course_id,
    'week', p_week,
    'attempt_number', v_next_attempt_num,
    'max_attempts', v_max_attempts,
    'attempts_remaining_after_this', greatest(0, v_max_attempts - v_next_attempt_num),
    'variant_index', v_next_variant,
    'variant_seed', v_seed,
    'item_ids', v_clean_items,
    'due_at', v_due_at,
    'is_late_now', (v_due_at is not null and v_now > v_due_at)
  );
end;
$$;

revoke all on function public.start_checkpoint_attempt(uuid, integer, integer, jsonb, text) from public, anon, authenticated;
grant execute on function public.start_checkpoint_attempt(uuid, integer, integer, jsonb, text) to anon, authenticated;

-- 12j) submit_checkpoint_attempt (Google & PIN students; 100% server-graded; idempotent; server clock only!)
create or replace function public.submit_checkpoint_attempt(
  p_attempt_id uuid,
  p_submissions jsonb,
  p_guest_token text default null
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_caller record;
  v_att public.checkpoint_attempts%rowtype;
  v_class record;
  v_cal jsonb;
  v_pol jsonb;
  v_sched jsonb;
  v_wk_obj jsonb;
  v_due_at timestamptz;
  v_max_attempts integer;
  v_late_pen numeric;
  v_now timestamptz := now();
  v_is_late boolean := false;
  v_item_ids text[] := array[]::text[];
  v_seen text[] := array[]::text[];
  v_elem jsonb;
  v_item_id text;
  v_sub jsonb;
  v_mode text;
  v_res jsonb;
  v_item_results jsonb := '[]'::jsonb;
  v_total_items integer := 0;
  v_passed_items integer := 0;
  v_raw_score numeric := 0;
  v_grade_summary jsonb;
  v_chk public.checkpoints%rowtype;
  v_rl_bucket text;
  v_other_course text;
begin
  select * into v_caller from private.resolve_caller_student(p_guest_token);

  if v_caller.is_teacher and p_attempt_id is null then
    return jsonb_build_object('ok', true, 'demo', true, 'raw_score', 0, 'effective_score', 0, 'item_results', '[]'::jsonb);
  end if;

  if v_caller.student_id is null then
    return jsonb_build_object('ok', false, 'error', 'class_required', 'code', 'CLASS_REQUIRED', 'message', 'Sign in to your class first.');
  end if;

  v_rl_bucket := 'chk_submit:stu:' || v_caller.student_id::text;
  if not private.check_rpc_rate_limit(v_rl_bucket, 60, 30, 60) then
    return jsonb_build_object(
      'ok', false, 'error', 'rate_limited', 'code', 'RATE_LIMITED',
      'message', 'Too many checkpoint submissions. Please wait a moment.',
      'retry_after_sec', private.rpc_rate_limit_retry_after(v_rl_bucket)
    );
  end if;

  if p_attempt_id is null then
    return jsonb_build_object('ok', false, 'error', 'attempt_not_found', 'code', 'ATTEMPT_NOT_FOUND', 'message', 'Checkpoint attempt not found.');
  end if;

  if p_submissions is null or jsonb_typeof(p_submissions) <> 'array' then
    return jsonb_build_object('ok', false, 'error', 'invalid_submissions', 'code', 'INVALID_SUBMISSIONS', 'message', 'Submissions must be a JSON array.');
  end if;

  if jsonb_array_length(p_submissions) > 40 or pg_catalog.octet_length(p_submissions::text) > 250000 then
    return jsonb_build_object('ok', false, 'error', 'payload_too_large', 'code', 'PAYLOAD_TOO_LARGE', 'message', 'Submission payload exceeds limits.');
  end if;

  -- Lock attempt row; strictly verify ownership!
  select * into v_att
  from public.checkpoint_attempts ca
  where ca.id = p_attempt_id
    and ca.student_id = v_caller.student_id
  for update;

  if not found then
    -- If caller only has review access to this attempt's target course (and is not enrolled), return review_mode_no_checkpoints
    select ca.course_id into v_other_course
    from public.checkpoint_attempts ca
    where ca.id = p_attempt_id
    limit 1;

    if v_other_course is not null
       and not exists (
         select 1
         from public.class_memberships cm
         join public.classes c on c.id = cm.class_id
         where cm.student_id = v_caller.student_id
           and cm.active = true
           and c.active = true
           and c.course_id = v_other_course
       )
       and exists (
         select 1
         from public.class_memberships cm
         join public.classes c on c.id = cm.class_id
         join public.review_grants rg on rg.class_id = c.id
         where cm.student_id = v_caller.student_id
           and cm.active = true
           and c.active = true
           and rg.enabled = true
           and rg.target_course_id = v_other_course
       ) then
      return jsonb_build_object(
        'ok', false, 'error', 'review_mode_no_checkpoints', 'code', 'REVIEW_MODE_NO_CHECKPOINTS',
        'message', 'Checkpoints are only available in your enrolled classes, not in review courses.'
      );
    end if;

    return jsonb_build_object('ok', false, 'error', 'attempt_not_found', 'code', 'ATTEMPT_NOT_FOUND', 'message', 'Checkpoint attempt not found.');
  end if;

  -- Idempotency guard: an already submitted attempt can NEVER be re-submitted or altered!
  if v_att.status <> 'in_progress' then
    return jsonb_build_object(
      'ok', false,
      'error', 'attempt_already_submitted',
      'code', 'ATTEMPT_ALREADY_SUBMITTED',
      'attempt_id', v_att.id,
      'raw_score', v_att.raw_score,
      'message', 'This checkpoint attempt has already been submitted.'
    );
  end if;

  select id, course_id, active, calendar, checkpoint_policy
  into v_class
  from public.classes
  where id = v_att.class_id and active = true;

  if not found then
    return jsonb_build_object('ok', false, 'error', 'class_not_found', 'code', 'CLASS_NOT_FOUND', 'message', 'Class not found.');
  end if;

  -- Re-verify ACTIVE enrollment in v_att.class_id (review-only access MUST NEVER submit checkpoints!)
  if not exists (
    select 1 from public.class_memberships cm
    where cm.class_id = v_att.class_id
      and cm.student_id = v_caller.student_id
      and cm.role = 'student'
      and cm.active = true
  ) then
    if exists (
      select 1
      from public.class_memberships cm
      join public.classes c on c.id = cm.class_id
      join public.review_grants rg on rg.class_id = c.id
      where cm.student_id = v_caller.student_id
        and cm.active = true
        and c.active = true
        and rg.enabled = true
        and rg.target_course_id = v_class.course_id
    ) then
      return jsonb_build_object(
        'ok', false, 'error', 'review_mode_no_checkpoints', 'code', 'REVIEW_MODE_NO_CHECKPOINTS',
        'message', 'Checkpoints are only available in your enrolled classes, not in review courses.'
      );
    end if;
    return jsonb_build_object(
      'ok', false, 'error', 'not_enrolled', 'code', 'NOT_ENROLLED',
      'message', 'You are not enrolled in this class.'
    );
  end if;

  v_cal := private.normalize_class_calendar(v_class.calendar);
  v_pol := private.normalize_checkpoint_policy(v_class.checkpoint_policy);
  v_max_attempts := coalesce((v_pol ->> 'max_attempts')::integer, 2);
  v_late_pen := coalesce((v_pol ->> 'late_penalty_pct')::numeric, 0);

  v_sched := public.compute_class_calendar_schedule(v_cal, v_now);
  v_wk_obj := v_sched -> (v_att.week - 1);
  v_due_at := coalesce(
    case when nullif(v_wk_obj ->> 'due_at', '') is not null then (v_wk_obj ->> 'due_at')::timestamptz else null end,
    v_att.due_at
  );
  v_is_late := (v_due_at is not null and v_now > v_due_at);

  -- Build authoritative item list: if item_ids were pinned at attempt start, grade EVERY pinned item (omitted = 0!)
  if jsonb_typeof(v_att.item_ids) = 'array' and jsonb_array_length(v_att.item_ids) > 0 then
    for v_elem in select value from jsonb_array_elements(v_att.item_ids) loop
      v_item_id := left(btrim(coalesce(v_elem #>> '{}', '')), 120);
      if v_item_id <> '' and not (v_item_id = any(v_item_ids)) then
        v_item_ids := array_append(v_item_ids, v_item_id);
      end if;
    end loop;
  else
    for v_elem in select value from jsonb_array_elements(p_submissions) loop
      if jsonb_typeof(v_elem) = 'object' then
        v_item_id := left(btrim(coalesce(v_elem ->> 'item_id', '')), 120);
        if v_item_id <> '' and not (v_item_id = any(v_seen)) then
          v_seen := array_append(v_seen, v_item_id);
          v_item_ids := array_append(v_item_ids, v_item_id);
        end if;
      end if;
    end loop;
  end if;

  v_total_items := coalesce(cardinality(v_item_ids), 0);
  if v_total_items = 0 then
    return jsonb_build_object('ok', false, 'error', 'empty_submission', 'code', 'EMPTY_SUBMISSION', 'message', 'No checkpoint items to grade.');
  end if;

  foreach v_item_id in array v_item_ids loop
    select elem into v_sub
    from jsonb_array_elements(p_submissions) as elem
    where jsonb_typeof(elem) = 'object'
      and left(btrim(coalesce(elem ->> 'item_id', '')), 120) = v_item_id
    limit 1;

    if v_sub is null then
      v_res := jsonb_build_object(
        'item_id', v_item_id, 'mode', 'quiz', 'correct', false, 'score', 0,
        'skills', '[]'::jsonb, 'misconception', null, 'message', 'No answer submitted.'
      );
    else
      v_mode := lower(btrim(coalesce(nullif(v_sub ->> 'mode', ''), 'quiz')));
      v_res := private.grade_checkpoint_item(v_att.course_id, v_item_id, v_mode, v_sub, v_att.variant_index);
    end if;

    if coalesce((v_res ->> 'correct')::boolean, false) then
      v_passed_items := v_passed_items + 1;
    end if;

    v_item_results := v_item_results || jsonb_build_array(v_res);
  end loop;

  v_raw_score := round((100.0 * v_passed_items::numeric) / v_total_items::numeric, 2);

  update public.checkpoint_attempts
  set status = 'submitted',
      submitted_at = v_now,
      due_at = v_due_at,
      is_late = v_is_late,
      raw_score = v_raw_score,
      item_results = v_item_results,
      updated_at = now()
  where id = v_att.id;

  -- Ensure checkpoints summary row exists & clear active_attempt_id before server grade recomputation
  insert into public.checkpoints (
    student_id, class_id, course_id, week, due_at, active_attempt_id, last_variant_index, status
  )
  values (
    v_att.student_id, v_att.class_id, v_att.course_id, v_att.week, v_due_at,
    null, v_att.variant_index, case when v_is_late then 'late' else 'submitted' end
  )
  on conflict (student_id, class_id, week) do update set
    active_attempt_id = null,
    last_variant_index = v_att.variant_index,
    due_at = coalesce(v_due_at, public.checkpoints.due_at),
    updated_at = now();

  v_grade_summary := private.recompute_student_checkpoint_grade(v_att.student_id, v_att.class_id, v_now);

  select * into v_chk
  from public.checkpoints
  where student_id = v_att.student_id and class_id = v_att.class_id and week = v_att.week;

  return jsonb_build_object(
    'ok', true,
    'attempt_id', v_att.id,
    'class_id', v_att.class_id,
    'course_id', v_att.course_id,
    'week', v_att.week,
    'raw_score', v_raw_score,
    'effective_score', v_chk.effective_score,
    'is_late', v_is_late,
    'late_penalty_pct', v_late_pen,
    'attempt_number', v_att.attempt_number,
    'max_attempts', v_max_attempts,
    'attempts_remaining', greatest(0, v_max_attempts - v_chk.attempt_count),
    'submitted_at', v_now,
    'due_at', v_due_at,
    'passed_items', v_passed_items,
    'total_items', v_total_items,
    'item_results', v_item_results,
    'grade_summary', v_grade_summary
  );
end;
$$;

revoke all on function public.submit_checkpoint_attempt(uuid, jsonb, text) from public, anon, authenticated;
grant execute on function public.submit_checkpoint_attempt(uuid, jsonb, text) to anon, authenticated;

-- 12k) submit_placement_diagnostic (Google & PIN students; 100% server-graded; counts_toward_grade = false; NEVER modifies public.grades!)
create or replace function public.submit_placement_diagnostic(
  p_class_id uuid,
  p_course_id text,
  p_diagnostic_id text,
  p_submissions jsonb,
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
  v_class_id uuid;
  v_diag_id text;
  v_elem jsonb;
  v_item_id text;
  v_mode text;
  v_seen text[] := array[]::text[];
  v_res jsonb;
  v_item_results jsonb := '[]'::jsonb;
  v_total_items integer := 0;
  v_passed_items integer := 0;
  v_overall numeric := 0;
  v_item_skills jsonb;
  v_sk_elem jsonb;
  v_sk text;
  v_skill_map jsonb := '{}'::jsonb;
  v_sk_cur jsonb;
  v_sk_corr integer;
  v_sk_tot integer;
  v_skill_scores jsonb := '{}'::jsonb;
  v_weak_skills jsonb := '[]'::jsonb;
  v_now timestamptz := now();
  v_rl_bucket text;
begin
  select * into v_caller from private.resolve_caller_student(p_guest_token);

  v_cid := nullif(lower(btrim(coalesce(p_course_id, ''))), '');
  if v_cid is null and p_class_id is not null then
    select c.course_id into v_cid from public.classes c where c.id = p_class_id;
  end if;
  v_cid := coalesce(v_cid, v_caller.token_course_id, 'cp1');

  v_diag_id := left(btrim(coalesce(p_diagnostic_id, '')), 120);
  if v_diag_id = '' then
    return jsonb_build_object('ok', false, 'error', 'invalid_diagnostic_id', 'code', 'INVALID_DIAGNOSTIC_ID', 'message', 'Diagnostic ID is required.');
  end if;

  if p_submissions is null or jsonb_typeof(p_submissions) <> 'array' or jsonb_array_length(p_submissions) = 0 then
    return jsonb_build_object('ok', false, 'error', 'invalid_submissions', 'code', 'INVALID_SUBMISSIONS', 'message', 'Diagnostic submissions must be a non-empty JSON array.');
  end if;

  if jsonb_array_length(p_submissions) > 50 or pg_catalog.octet_length(p_submissions::text) > 250000 then
    return jsonb_build_object('ok', false, 'error', 'payload_too_large', 'code', 'PAYLOAD_TOO_LARGE', 'message', 'Submission payload exceeds limits.');
  end if;

  if not v_caller.is_teacher then
    if v_caller.student_id is null then
      return jsonb_build_object('ok', false, 'error', 'class_required', 'code', 'CLASS_REQUIRED', 'message', 'Sign in to your class first.');
    end if;

    v_rl_bucket := 'diag_submit:stu:' || v_caller.student_id::text;
    if not private.check_rpc_rate_limit(v_rl_bucket, 60, 20, 60) then
      return jsonb_build_object(
        'ok', false, 'error', 'rate_limited', 'code', 'RATE_LIMITED',
        'message', 'Too many diagnostic submissions. Please wait a moment.',
        'retry_after_sec', private.rpc_rate_limit_retry_after(v_rl_bucket)
      );
    end if;

    select * into v_access from private.student_has_course_access(v_caller.student_id, v_cid);
    if not coalesce(v_access.allowed, false) then
      return jsonb_build_object('ok', false, 'error', 'course_access_denied', 'code', 'COURSE_ACCESS_DENIED', 'message', 'You do not have access to this course.');
    end if;

    if p_class_id is not null and exists (
      select 1 from public.class_memberships cm
      join public.classes c on c.id = cm.class_id
      where cm.class_id = p_class_id and cm.student_id = v_caller.student_id and cm.active = true and c.course_id = v_cid
    ) then
      v_class_id := p_class_id;
    else
      v_class_id := v_access.class_id;
    end if;
  else
    v_class_id := p_class_id;
  end if;

  for v_elem in select value from jsonb_array_elements(p_submissions) loop
    if jsonb_typeof(v_elem) <> 'object' then
      continue;
    end if;
    v_item_id := left(btrim(coalesce(v_elem ->> 'item_id', '')), 120);
    if v_item_id = '' or v_item_id = any(v_seen) then
      continue;
    end if;
    v_seen := array_append(v_seen, v_item_id);
    v_mode := lower(btrim(coalesce(nullif(v_elem ->> 'mode', ''), 'quiz')));

    v_res := private.grade_checkpoint_item(v_cid, v_item_id, v_mode, v_elem, 0);
    v_total_items := v_total_items + 1;
    if coalesce((v_res ->> 'correct')::boolean, false) then
      v_passed_items := v_passed_items + 1;
    end if;

    v_item_results := v_item_results || jsonb_build_array(v_res);

    -- Prefer server-authoritative skill tags; fallback to submission grouping label ONLY when server key lacks skills
    v_item_skills := case
      when jsonb_typeof(v_res -> 'skills') = 'array' and jsonb_array_length(v_res -> 'skills') > 0 then v_res -> 'skills'
      when jsonb_typeof(v_elem -> 'skills') = 'array' and jsonb_array_length(v_elem -> 'skills') > 0 then v_elem -> 'skills'
      else '["general"]'::jsonb
    end;

    for v_sk_elem in select value from jsonb_array_elements(v_item_skills) loop
      v_sk := left(lower(btrim(coalesce(v_sk_elem #>> '{}', ''))), 64);
      if v_sk = '' then continue; end if;
      v_sk_cur := coalesce(v_skill_map -> v_sk, '{"correct":0,"total":0}'::jsonb);
      v_sk_corr := coalesce((v_sk_cur ->> 'correct')::integer, 0) + case when coalesce((v_res ->> 'correct')::boolean, false) then 1 else 0 end;
      v_sk_tot := coalesce((v_sk_cur ->> 'total')::integer, 0) + 1;
      v_skill_map := v_skill_map || jsonb_build_object(
        v_sk,
        jsonb_build_object('correct', v_sk_corr, 'total', v_sk_tot, 'score', round((100.0 * v_sk_corr::numeric) / v_sk_tot::numeric, 2))
      );
    end loop;
  end loop;

  if v_total_items = 0 then
    return jsonb_build_object('ok', false, 'error', 'empty_submission', 'code', 'EMPTY_SUBMISSION', 'message', 'No diagnostic items to grade.');
  end if;

  v_overall := round((100.0 * v_passed_items::numeric) / v_total_items::numeric, 2);
  v_skill_scores := v_skill_map;

  select coalesce(jsonb_agg(key order by (value ->> 'score')::numeric asc, key asc), '[]'::jsonb)
  into v_weak_skills
  from jsonb_each(v_skill_scores)
  where (value ->> 'score')::numeric < 70;

  if not v_caller.is_teacher and v_caller.student_id is not null then
    insert into public.diagnostic_results (
      student_id, class_id, course_id, diagnostic_id,
      overall_score, skill_scores, weak_skills, item_results,
      counts_toward_grade, completed_at
    )
    values (
      v_caller.student_id, v_class_id, v_cid, v_diag_id,
      v_overall, v_skill_scores, v_weak_skills, v_item_results,
      false, v_now
    )
    on conflict (student_id, course_id, diagnostic_id) do update set
      class_id = coalesce(excluded.class_id, public.diagnostic_results.class_id),
      overall_score = excluded.overall_score,
      skill_scores = excluded.skill_scores,
      weak_skills = excluded.weak_skills,
      item_results = excluded.item_results,
      counts_toward_grade = false,
      completed_at = excluded.completed_at,
      updated_at = now();
  end if;

  -- Strictly NEVER modifies public.grades or public.checkpoints!
  return jsonb_build_object(
    'ok', true,
    'demo', v_caller.is_teacher,
    'course_id', v_cid,
    'class_id', v_class_id,
    'diagnostic_id', v_diag_id,
    'counts_toward_grade', false,
    'overall_score', v_overall,
    'passed_items', v_passed_items,
    'total_items', v_total_items,
    'skill_scores', v_skill_scores,
    'weak_skills', v_weak_skills,
    'item_results', v_item_results,
    'completed_at', v_now
  );
end;
$$;

revoke all on function public.submit_placement_diagnostic(uuid, text, text, jsonb, text) from public, anon, authenticated;
grant execute on function public.submit_placement_diagnostic(uuid, text, text, jsonb, text) to anon, authenticated;

-- 12l) get_my_course_pacing (Google & PIN students; strictly own checkpoints, grade & diagnostics; server clock only!)
create or replace function public.get_my_course_pacing(
  p_course_id text,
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
  v_class record;
  v_has_class boolean := false;
  v_cal jsonb;
  v_pol jsonb;
  v_sched jsonb;
  v_current_week integer := 0;
  v_max_attempts integer := 2;
  v_total_weeks integer := 14;
  v_grade jsonb := null;
  v_chks jsonb := '[]'::jsonb;
  v_chks_by_week jsonb := '{}'::jsonb;
  v_diags jsonb := '[]'::jsonb;
  v_w integer;
  v_wk_obj jsonb;
  v_due_at timestamptz;
  v_unlocked boolean;
  v_is_exam boolean;
  v_chk public.checkpoints%rowtype;
  v_has_chk boolean;
  v_is_missing boolean;
  v_chk_obj jsonb;
  v_granting_classes jsonb := '[]'::jsonb;
  v_now timestamptz := now();
begin
  select * into v_caller from private.resolve_caller_student(p_guest_token);
  v_cid := lower(btrim(coalesce(nullif(p_course_id, ''), v_caller.token_course_id, 'cp1')));

  -- Teacher demo view
  if v_caller.is_teacher then
    if p_class_id is not null then
      select id, course_id, display_name, calendar, checkpoint_policy
      into v_class from public.classes where id = p_class_id and active = true;
      v_has_class := found;
    else
      select id, course_id, display_name, calendar, checkpoint_policy
      into v_class from public.classes where course_id = v_cid and active = true order by created_at asc limit 1;
      v_has_class := found;
    end if;

    v_cal := private.normalize_class_calendar(case when v_has_class then v_class.calendar else '{}'::jsonb end);
    v_pol := private.normalize_checkpoint_policy(case when v_has_class then v_class.checkpoint_policy else '{}'::jsonb end);
    v_sched := public.compute_class_calendar_schedule(v_cal, v_now);
    select coalesce(max((e ->> 'week')::integer) filter (where (e ->> 'is_current')::boolean), 0)
    into v_current_week
    from jsonb_array_elements(v_sched) as e;

    return jsonb_build_object(
      'ok', true,
      'demo', true,
      'course_id', v_cid,
      'class_id', case when v_has_class then v_class.id else null end,
      'display_name', case when v_has_class then v_class.display_name else '' end,
      'is_review', false,
      'has_calendar', (nullif(v_cal ->> 'term_start', '') is not null),
      'calendar', v_cal,
      'schedule', v_sched,
      'current_week', v_current_week,
      'policy', v_pol,
      'checkpoints', '[]'::jsonb,
      'checkpoints_by_week', '{}'::jsonb,
      'grade', null,
      'diagnostics', '[]'::jsonb,
      'granting_classes', '[]'::jsonb
    );
  end if;

  if v_caller.student_id is null then
    return jsonb_build_object('ok', false, 'code', 'CLASS_REQUIRED', 'error', 'Class pass is invalid or expired.');
  end if;

  select * into v_access from private.student_has_course_access(v_caller.student_id, v_cid);
  if not coalesce(v_access.allowed, false) then
    return jsonb_build_object('ok', false, 'code', 'COURSE_ACCESS_DENIED', 'error', 'You do not have access to this course.');
  end if;

  -- Own diagnostics for this course (available in both enrolled & review modes)
  select coalesce(jsonb_agg(
    jsonb_build_object(
      'diagnostic_id', dr.diagnostic_id,
      'overall_score', dr.overall_score,
      'skill_scores', dr.skill_scores,
      'weak_skills', dr.weak_skills,
      'counts_toward_grade', false,
      'completed_at', dr.completed_at
    )
    order by dr.completed_at desc
  ), '[]'::jsonb)
  into v_diags
  from public.diagnostic_results dr
  where dr.student_id = v_caller.student_id
    and dr.course_id = v_cid;

  -- Review-only mode: all built weeks unlocked, NO checkpoints, NO grade, lists granting_classes!
  if coalesce(v_access.is_review, false) then
    v_cal := private.normalize_class_calendar('{"open_all_weeks":true,"total_weeks":14}'::jsonb);
    v_sched := public.compute_class_calendar_schedule(v_cal, v_now);

    select coalesce(
      jsonb_agg(
        jsonb_build_object(
          'class_id', c.id,
          'course_id', c.course_id,
          'course_key', c.course_key,
          'display_name', c.display_name
        )
        order by cm.joined_at desc, c.created_at asc
      ),
      '[]'::jsonb
    )
    into v_granting_classes
    from public.class_memberships cm
    join public.classes c on c.id = cm.class_id
    join public.review_grants rg on rg.class_id = c.id
    where cm.student_id = v_caller.student_id
      and cm.active = true
      and c.active = true
      and rg.enabled = true
      and rg.target_course_id = v_cid;

    return jsonb_build_object(
      'ok', true,
      'course_id', v_cid,
      'class_id', null,
      'display_name', '',
      'is_review', true,
      'has_calendar', false,
      'calendar', v_cal,
      'schedule', v_sched,
      'current_week', 14,
      'policy', null,
      'checkpoints', '[]'::jsonb,
      'checkpoints_by_week', '{}'::jsonb,
      'grade', null,
      'diagnostics', v_diags,
      'granting_classes', v_granting_classes
    );
  end if;

  -- Enrolled student: resolve exact class (honoring p_class_id only if student is actively enrolled in it for v_cid)
  if p_class_id is not null then
    select c.id, c.course_id, c.display_name, c.calendar, c.checkpoint_policy
    into v_class
    from public.classes c
    join public.class_memberships cm on cm.class_id = c.id
    where c.id = p_class_id
      and c.course_id = v_cid
      and c.active = true
      and cm.student_id = v_caller.student_id
      and cm.active = true
    limit 1;
    v_has_class := found;
  end if;

  if not v_has_class then
    select c.id, c.course_id, c.display_name, c.calendar, c.checkpoint_policy
    into v_class
    from public.classes c
    where c.id = v_access.class_id and c.active = true
    limit 1;
    v_has_class := found;
  end if;

  if not v_has_class then
    return jsonb_build_object('ok', false, 'code', 'CLASS_NOT_FOUND', 'error', 'Active class not found.');
  end if;

  v_cal := private.normalize_class_calendar(v_class.calendar);
  v_pol := private.normalize_checkpoint_policy(v_class.checkpoint_policy);
  v_total_weeks := coalesce((v_cal ->> 'total_weeks')::integer, 14);
  v_max_attempts := coalesce((v_pol ->> 'max_attempts')::integer, 2);
  v_sched := public.compute_class_calendar_schedule(v_cal, v_now);

  select coalesce(max((e ->> 'week')::integer) filter (where (e ->> 'is_current')::boolean), 0)
  into v_current_week
  from jsonb_array_elements(v_sched) as e;

  -- Always compute fresh server grade (reflects elapsed deadlines & latest policy!)
  v_grade := private.recompute_student_checkpoint_grade(v_caller.student_id, v_class.id, v_now);

  for v_w in 1..v_total_weeks loop
    v_wk_obj := v_sched -> (v_w - 1);
    v_due_at := case when nullif(v_wk_obj ->> 'due_at', '') is not null then (v_wk_obj ->> 'due_at')::timestamptz else null end;
    v_unlocked := coalesce((v_wk_obj ->> 'unlocked')::boolean, false);
    v_is_exam := coalesce((v_wk_obj ->> 'is_exam_week')::boolean, false);

    select * into v_chk
    from public.checkpoints cp
    where cp.student_id = v_caller.student_id
      and cp.class_id = v_class.id
      and cp.week = v_w;
    v_has_chk := found;

    v_is_missing := (
      v_due_at is not null
      and v_due_at < v_now
      and v_unlocked
      and not v_is_exam
      and (not v_has_chk or (not v_chk.excused and v_chk.attempt_count = 0))
    );

    if v_has_chk or v_is_missing then
      v_chk_obj := jsonb_build_object(
        'week', v_w,
        'status', case when v_has_chk then v_chk.status else 'not_started' end,
        'attempt_count', case when v_has_chk then v_chk.attempt_count else 0 end,
        'max_attempts', v_max_attempts,
        'attempts_remaining', greatest(0, v_max_attempts - case when v_has_chk then v_chk.attempt_count else 0 end),
        'first_attempt_score', case when v_has_chk then v_chk.first_attempt_score else null end,
        'best_before_due_score', case when v_has_chk then v_chk.best_before_due_score else null end,
        'best_after_due_score', case when v_has_chk then v_chk.best_after_due_score else null end,
        'effective_score', case when v_has_chk then v_chk.effective_score when v_is_missing then 0 else null end,
        'is_late', case when v_has_chk then v_chk.is_late else false end,
        'is_missing', v_is_missing,
        'excused', case when v_has_chk then v_chk.excused else false end,
        'excused_reason', case when v_has_chk then v_chk.excused_reason else null end,
        'due_at', coalesce(case when v_has_chk then v_chk.due_at else null end, v_due_at),
        'first_submitted_at', case when v_has_chk then v_chk.first_submitted_at else null end,
        'last_submitted_at', case when v_has_chk then v_chk.last_submitted_at else null end,
        'active_attempt_id', case when v_has_chk then v_chk.active_attempt_id else null end,
        'last_variant_index', case when v_has_chk then v_chk.last_variant_index else null end
      );
      v_chks := v_chks || jsonb_build_array(v_chk_obj);
      v_chks_by_week := v_chks_by_week || jsonb_build_object(v_w::text, v_chk_obj);
    end if;
  end loop;

  return jsonb_build_object(
    'ok', true,
    'course_id', v_cid,
    'class_id', v_class.id,
    'display_name', v_class.display_name,
    'is_review', false,
    'has_calendar', (nullif(v_cal ->> 'term_start', '') is not null),
    'calendar', v_cal,
    'schedule', v_sched,
    'current_week', v_current_week,
    'policy', v_pol,
    'checkpoints', v_chks,
    'checkpoints_by_week', v_chks_by_week,
    'grade', v_grade,
    'diagnostics', v_diags,
    'granting_classes', '[]'::jsonb
  );
end;
$$;

revoke all on function public.get_my_course_pacing(text, uuid, text) from public, anon, authenticated;
grant execute on function public.get_my_course_pacing(text, uuid, text) to anon, authenticated;

-- 12m) teacher_get_class_pacing_grid (teacher-only; full Student x Week pacing grid, server grades, misconceptions, diagnostics & review activity)
create or replace function public.teacher_get_class_pacing_grid(p_class_id uuid)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_class record;
  v_cal jsonb;
  v_pol jsonb;
  v_sched jsonb;
  v_has_cal boolean;
  v_total_weeks integer;
  v_current_week integer := 0;
  v_max_attempts integer;
  v_now timestamptz := now();
  v_stu record;
  v_grade jsonb;
  v_chks_map jsonb;
  v_core_map jsonb;
  v_w integer;
  v_wk_obj jsonb;
  v_due_at timestamptz;
  v_unlocked boolean;
  v_is_exam boolean;
  v_chk public.checkpoints%rowtype;
  v_has_chk boolean;
  v_is_missing boolean;
  v_behind_weeks integer;
  v_missed_core integer[];
  v_has_late_or_pending boolean;
  v_status_label text;
  v_core_src jsonb;
  v_core_wk jsonb;
  v_core_done integer;
  v_core_total integer;
  v_act_total integer;
  v_act_done integer;
  v_diag jsonb;
  v_rev_courses text[];
  v_rev_used_courses jsonb;
  v_rev_skills jsonb;
  v_rev_visited integer;
  v_rev_completed integer;
  v_rev_last_at timestamptz;
  v_ra_courses text[];
  v_ra_skills text[];
  v_ra_visited integer;
  v_ra_completed integer;
  v_ra_last_at timestamptz;
  v_st_rev jsonb;
  v_st_courses text[];
  v_st_skills text[];
  v_st_visited integer;
  v_st_completed integer;
  v_st_last_at timestamptz;
  v_st_last_txt text;
  v_rev_activity jsonb;
  v_students jsonb := '[]'::jsonb;
  v_enrolled_count integer := 0;
  v_on_track_count integer := 0;
  v_catching_up_count integer := 0;
  v_behind_count integer := 0;
  v_excused_total integer := 0;
  v_missing_total integer := 0;
  v_grade_sum numeric := 0;
  v_grade_n integer := 0;
  v_top_mis jsonb := '[]'::jsonb;
  v_diag_summary jsonb := '[]'::jsonb;
begin
  if auth.uid() is null or not private.is_teacher() then
    raise exception 'Teacher access required';
  end if;

  select id, course_id, course_key, display_name, academic_year, calendar, checkpoint_policy
  into v_class
  from public.classes
  where id = p_class_id;

  if not found then
    return jsonb_build_object('ok', false, 'error', 'Class not found.');
  end if;

  v_cal := private.normalize_class_calendar(v_class.calendar);
  v_pol := private.normalize_checkpoint_policy(v_class.checkpoint_policy);
  v_has_cal := (nullif(v_cal ->> 'term_start', '') is not null);
  v_total_weeks := coalesce((v_cal ->> 'total_weeks')::integer, 14);
  v_max_attempts := coalesce((v_pol ->> 'max_attempts')::integer, 2);
  v_sched := public.compute_class_calendar_schedule(v_cal, v_now);

  select coalesce(max((e ->> 'week')::integer) filter (where (e ->> 'is_current')::boolean), 0)
  into v_current_week
  from jsonb_array_elements(v_sched) as e;

  select coalesce(array_agg(rg.target_course_id order by rg.target_course_id), array[]::text[])
  into v_rev_courses
  from public.review_grants rg
  where rg.class_id = p_class_id and rg.enabled = true;

  for v_stu in
    select
      s.id as student_id,
      s.student_no,
      s.full_name,
      coalesce(pp.state, '{}'::jsonb) as state
    from public.class_memberships cm
    join public.students s on s.id = cm.student_id
    left join public.player_progress pp
      on pp.student_id = s.id and pp.course_id = v_class.course_id
    where cm.class_id = p_class_id
      and cm.active = true
      and cm.role = 'student'
      and (s.auth_user_id is null or not exists (select 1 from public.user_roles ur where ur.user_id = s.auth_user_id and ur.role = 'teacher'))
    order by s.full_name asc, s.student_no asc, s.id asc
  loop
    v_enrolled_count := v_enrolled_count + 1;
    v_grade := private.recompute_student_checkpoint_grade(v_stu.student_id, p_class_id, v_now);

    if v_grade ->> 'checkpoint_avg' is not null then
      v_grade_sum := v_grade_sum + (v_grade ->> 'checkpoint_avg')::numeric;
      v_grade_n := v_grade_n + 1;
    end if;

    -- Read engine-synced CORE summary (supports both state.pacingCore and state.coreByWeek)
    v_core_src := case
      when jsonb_typeof(v_stu.state -> 'pacingCore') = 'object' then v_stu.state -> 'pacingCore'
      when jsonb_typeof(v_stu.state -> 'coreByWeek') = 'object' then v_stu.state -> 'coreByWeek'
      else '{}'::jsonb
    end;

    v_chks_map := '{}'::jsonb;
    v_core_map := '{}'::jsonb;
    v_behind_weeks := 0;
    v_missed_core := array[]::integer[];
    v_has_late_or_pending := false;

    for v_w in 1..v_total_weeks loop
      v_wk_obj := v_sched -> (v_w - 1);
      v_due_at := case when nullif(v_wk_obj ->> 'due_at', '') is not null then (v_wk_obj ->> 'due_at')::timestamptz else null end;
      v_unlocked := coalesce((v_wk_obj ->> 'unlocked')::boolean, false);
      v_is_exam := coalesce((v_wk_obj ->> 'is_exam_week')::boolean, false);

      -- Per-week CORE completion
      v_core_done := 0;
      v_core_total := 0;
      v_core_wk := v_core_src -> (v_w::text);
      if v_core_wk is not null and jsonb_typeof(v_core_wk) = 'object' then
        v_core_done := greatest(0, coalesce(case when coalesce(v_core_wk ->> 'done', '') ~ '^\d+$' then (v_core_wk ->> 'done')::integer else 0 end, 0));
        v_core_total := greatest(0, coalesce(case when coalesce(v_core_wk ->> 'total', '') ~ '^\d+$' then (v_core_wk ->> 'total')::integer else 0 end, 0));
      else
        -- Fallback to public.activities(part='core') + public.attempts / state.done
        select
          count(*)::integer,
          count(*) filter (
            where exists (
              select 1 from public.attempts a
              where a.student_id = v_stu.student_id and a.course_id = v_class.course_id and a.item_id = act.id and a.solved_at is not null
            ) or (jsonb_typeof(v_stu.state -> 'done') = 'object' and (v_stu.state -> 'done') ? act.id)
          )::integer
        into v_act_total, v_act_done
        from public.activities act
        where act.course_id = v_class.course_id
          and act.week = v_w
          and act.part = 'core'
          and act.active = true;
        v_core_total := coalesce(v_act_total, 0);
        v_core_done := coalesce(v_act_done, 0);
      end if;

      v_core_map := v_core_map || jsonb_build_object(
        v_w::text,
        jsonb_build_object('done', v_core_done, 'total', v_core_total)
      );

      -- Per-week checkpoint status
      select * into v_chk
      from public.checkpoints cp
      where cp.student_id = v_stu.student_id
        and cp.class_id = p_class_id
        and cp.week = v_w;
      v_has_chk := found;

      v_is_missing := (
        v_due_at is not null
        and v_due_at < v_now
        and v_unlocked
        and not v_is_exam
        and (not v_has_chk or (not v_chk.excused and v_chk.attempt_count = 0))
      );

      if v_has_chk and v_chk.excused then
        v_excused_total := v_excused_total + 1;
      end if;
      if v_is_missing then
        v_missing_total := v_missing_total + 1;
      end if;

      v_chks_map := v_chks_map || jsonb_build_object(
        v_w::text,
        jsonb_build_object(
          'week', v_w,
          'status', case
            when v_has_chk and v_chk.excused then 'excused'
            when v_is_missing then 'missing'
            when v_has_chk then v_chk.status
            else 'not_started'
          end,
          'attempt_count', case when v_has_chk then v_chk.attempt_count else 0 end,
          'max_attempts', v_max_attempts,
          'first_attempt_score', case when v_has_chk then v_chk.first_attempt_score else null end,
          'best_before_due_score', case when v_has_chk then v_chk.best_before_due_score else null end,
          'best_after_due_score', case when v_has_chk then v_chk.best_after_due_score else null end,
          'effective_score', case when v_has_chk then v_chk.effective_score when v_is_missing then 0 else null end,
          'is_late', case when v_has_chk then v_chk.is_late else false end,
          'is_missing', v_is_missing,
          'excused', case when v_has_chk then v_chk.excused else false end,
          'excused_reason', case when v_has_chk then v_chk.excused_reason else null end,
          'due_at', coalesce(case when v_has_chk then v_chk.due_at else null end, v_due_at),
          'last_submitted_at', case when v_has_chk then v_chk.last_submitted_at else null end
        )
      );

      -- Pacing classification across past & current unlocked non-exam weeks
      if v_has_cal and v_unlocked and not v_is_exam and v_current_week > 0 then
        if v_w < v_current_week then
          if (v_core_total > 0 and v_core_done < v_core_total) or v_is_missing then
            v_behind_weeks := v_behind_weeks + 1;
            v_missed_core := array_append(v_missed_core, v_w);
          elsif v_has_chk and v_chk.is_late then
            v_has_late_or_pending := true;
          end if;
        elsif v_w = v_current_week then
          if v_is_missing or (v_has_chk and v_chk.is_late) then
            v_has_late_or_pending := true;
          end if;
        end if;
      end if;
    end loop;

    if v_behind_weeks = 1 then
      v_status_label := 'Behind by 1 week';
      v_behind_count := v_behind_count + 1;
    elsif v_behind_weeks > 1 then
      v_status_label := format('Behind by %s weeks', v_behind_weeks);
      v_behind_count := v_behind_count + 1;
    elsif v_has_late_or_pending then
      v_status_label := 'Catching up';
      v_catching_up_count := v_catching_up_count + 1;
    else
      v_status_label := 'On track';
      v_on_track_count := v_on_track_count + 1;
    end if;

    -- Latest placement diagnostic for this student in this course
    select jsonb_build_object(
      'diagnostic_id', dr.diagnostic_id,
      'overall_score', dr.overall_score,
      'skill_scores', dr.skill_scores,
      'weak_skills', dr.weak_skills,
      'counts_toward_grade', false,
      'completed_at', dr.completed_at
    )
    into v_diag
    from public.diagnostic_results dr
    where dr.student_id = v_stu.student_id
      and dr.course_id = v_class.course_id
    order by dr.completed_at desc
    limit 1;

    -- Review activity in other courses: aggregates directly from public.review_activity + state.reviewActivity fallback
    select
      coalesce(array_agg(distinct ra.review_course_id order by ra.review_course_id), array[]::text[]),
      coalesce(array_agg(distinct btrim(ra.skill_id) order by btrim(ra.skill_id)) filter (where nullif(btrim(coalesce(ra.skill_id, '')), '') is not null), array[]::text[]),
      count(*)::integer,
      count(*) filter (where ra.completed)::integer,
      max(ra.last_visited_at)
    into v_ra_courses, v_ra_skills, v_ra_visited, v_ra_completed, v_ra_last_at
    from public.review_activity ra
    where ra.source_class_id = p_class_id
      and ra.student_id = v_stu.student_id;

    v_st_courses := array[]::text[];
    v_st_skills := array[]::text[];
    v_st_visited := 0;
    v_st_completed := 0;
    v_st_last_at := null;

    if jsonb_typeof(v_stu.state -> 'reviewActivity') = 'object' then
      v_st_rev := v_stu.state -> 'reviewActivity';

      if coalesce(v_st_rev ->> 'items_visited', '') ~ '^\d+$' then
        v_st_visited := (v_st_rev ->> 'items_visited')::integer;
      elsif coalesce(v_st_rev ->> 'visited_count', '') ~ '^\d+$' then
        v_st_visited := (v_st_rev ->> 'visited_count')::integer;
      elsif coalesce(v_st_rev ->> 'count', '') ~ '^\d+$' then
        v_st_visited := (v_st_rev ->> 'count')::integer;
      end if;

      if coalesce(v_st_rev ->> 'completed_count', '') ~ '^\d+$' then
        v_st_completed := (v_st_rev ->> 'completed_count')::integer;
      elsif coalesce(v_st_rev ->> 'count', '') ~ '^\d+$' then
        v_st_completed := (v_st_rev ->> 'count')::integer;
      end if;

      if jsonb_typeof(v_st_rev -> 'courses') = 'array' then
        select coalesce(array_agg(distinct lower(btrim(val)) order by lower(btrim(val))), array[]::text[])
        into v_st_courses
        from (select value #>> '{}' as val from jsonb_array_elements(v_st_rev -> 'courses')) t
        where nullif(btrim(coalesce(val, '')), '') is not null;
      end if;

      if jsonb_typeof(v_st_rev -> 'skills_visited') = 'array' or jsonb_typeof(v_st_rev -> 'skills') = 'array' then
        select coalesce(array_agg(distinct btrim(val) order by btrim(val)), array[]::text[])
        into v_st_skills
        from (
          select value #>> '{}' as val
          from jsonb_array_elements(
            case when jsonb_typeof(v_st_rev -> 'skills_visited') = 'array' then v_st_rev -> 'skills_visited' else '[]'::jsonb end
          )
          union
          select value #>> '{}' as val
          from jsonb_array_elements(
            case when jsonb_typeof(v_st_rev -> 'skills') = 'array' then v_st_rev -> 'skills' else '[]'::jsonb end
          )
        ) t
        where nullif(btrim(coalesce(val, '')), '') is not null;
      end if;

      v_st_last_txt := nullif(btrim(coalesce(v_st_rev ->> 'last_activity_at', v_st_rev ->> 'last_at', '')), '');
      if v_st_last_txt is not null then
        begin
          v_st_last_at := v_st_last_txt::timestamptz;
        exception when others then
          v_st_last_at := null;
        end;
      end if;
    end if;

    select coalesce(jsonb_agg(distinct c order by c), '[]'::jsonb)
    into v_rev_used_courses
    from (
      select unnest(coalesce(v_ra_courses, array[]::text[])) as c
      union
      select unnest(coalesce(v_st_courses, array[]::text[])) as c
    ) rc
    where nullif(btrim(coalesce(c, '')), '') is not null;

    select coalesce(jsonb_agg(distinct sk order by sk), '[]'::jsonb)
    into v_rev_skills
    from (
      select unnest(coalesce(v_ra_skills, array[]::text[])) as sk
      union
      select unnest(coalesce(v_st_skills, array[]::text[])) as sk
    ) rsk
    where nullif(btrim(coalesce(sk, '')), '') is not null;

    v_rev_completed := greatest(coalesce(v_ra_completed, 0), coalesce(v_st_completed, 0));
    v_rev_visited := greatest(coalesce(v_ra_visited, 0), coalesce(v_st_visited, 0), v_rev_completed);
    v_rev_last_at := case
      when v_ra_last_at is null then v_st_last_at
      when v_st_last_at is null then v_ra_last_at
      else greatest(v_ra_last_at, v_st_last_at)
    end;

    v_rev_activity := jsonb_build_object(
      'courses', coalesce(v_rev_used_courses, '[]'::jsonb),
      'skills_visited', coalesce(v_rev_skills, '[]'::jsonb),
      'items_visited', v_rev_visited,
      'completed_count', v_rev_completed,
      'last_activity_at', v_rev_last_at
    );

    v_students := v_students || jsonb_build_array(
      jsonb_build_object(
        'student_id', v_stu.student_id,
        'student_no', v_stu.student_no,
        'full_name', v_stu.full_name,
        'status_label', v_status_label,
        'behind_weeks', v_behind_weeks,
        'missed_core_weeks', coalesce(to_jsonb(v_missed_core), '[]'::jsonb),
        'checkpoints_by_week', v_chks_map,
        'grade', v_grade,
        'progress_core_by_week', v_core_map,
        'diagnostic', v_diag,
        'review_activity', v_rev_activity
      )
    );
  end loop;

  -- Aggregate top misconceptions (from state.misconceptions, legacy state.mis, and checkpoint attempt item_results)
  with class_students as (
    select cm.student_id, coalesce(pp.state, '{}'::jsonb) as state
    from public.class_memberships cm
    join public.students s on s.id = cm.student_id
    left join public.player_progress pp
      on pp.student_id = cm.student_id and pp.course_id = v_class.course_id
    where cm.class_id = p_class_id
      and cm.active = true
      and cm.role = 'student'
      and (s.auth_user_id is null or not exists (select 1 from public.user_roles ur where ur.user_id = s.auth_user_id and ur.role = 'teacher'))
  ),
  raw_mis as (
    -- From state.misconceptions: { tag: { count, week, weeks: { "2": count } } } or { tag: number }
    select
      cs.student_id,
      e.key as misconception,
      case
        when jsonb_typeof(e.value) = 'object'
             and v_current_week > 0
             and jsonb_typeof(e.value -> 'weeks') = 'object'
             and coalesce(e.value -> 'weeks' ->> (v_current_week::text), '') ~ '^\d+$'
          then (e.value -> 'weeks' ->> (v_current_week::text))::integer
        when jsonb_typeof(e.value) = 'object' and coalesce(e.value ->> 'count', '') ~ '^\d+$'
          then (e.value ->> 'count')::integer
        when jsonb_typeof(e.value) = 'number'
          then greatest(0, (e.value #>> '{}')::integer)
        else 0
      end as cnt,
      case
        when jsonb_typeof(e.value) = 'object'
             and v_current_week > 0
             and jsonb_typeof(e.value -> 'weeks') = 'object'
             and (e.value -> 'weeks') ? (v_current_week::text)
          then v_current_week
        when jsonb_typeof(e.value) = 'object' and coalesce(e.value ->> 'week', '') ~ '^\d+$'
          then (e.value ->> 'week')::integer
        else greatest(1, v_current_week)
      end as wk
    from class_students cs
    cross join lateral jsonb_each(
      case when jsonb_typeof(cs.state -> 'misconceptions') = 'object' then cs.state -> 'misconceptions' else '{}'::jsonb end
    ) as e

    union all

    -- Fallback legacy state.mis when state.misconceptions is empty
    select
      cs.student_id,
      e.key as misconception,
      case when coalesce(e.value #>> '{}', '') ~ '^\d+$' then (e.value #>> '{}')::integer else 0 end as cnt,
      greatest(1, v_current_week) as wk
    from class_students cs
    cross join lateral jsonb_each(
      case
        when jsonb_typeof(cs.state -> 'misconceptions') <> 'object'
             and jsonb_typeof(cs.state -> 'mis') = 'object'
          then cs.state -> 'mis'
        else '{}'::jsonb
      end
    ) as e

    union all

    -- Server-graded checkpoint attempt misconceptions
    select
      ca.student_id,
      btrim(ir ->> 'misconception') as misconception,
      1 as cnt,
      ca.week::integer as wk
    from public.checkpoint_attempts ca
    join class_students cs on cs.student_id = ca.student_id
    cross join lateral jsonb_array_elements(
      case when jsonb_typeof(ca.item_results) = 'array' then ca.item_results else '[]'::jsonb end
    ) as ir
    where ca.class_id = p_class_id
      and ca.status = 'submitted'
      and nullif(btrim(coalesce(ir ->> 'misconception', '')), '') is not null
  ),
  agg_mis as (
    select
      misconception,
      sum(cnt)::integer as total_cnt,
      count(distinct student_id)::integer as stu_cnt,
      max(wk)::integer as wk
    from raw_mis
    where cnt > 0 and nullif(btrim(coalesce(misconception, '')), '') is not null
    group by misconception
    order by sum(cnt) desc, count(distinct student_id) desc, misconception asc
    limit 15
  )
  select coalesce(
    jsonb_agg(
      jsonb_build_object(
        'misconception', a.misconception,
        'count', a.total_cnt,
        'students_count', a.stu_cnt,
        'week', a.wk
      )
      order by a.total_cnt desc, a.stu_cnt desc, a.misconception asc
    ),
    '[]'::jsonb
  )
  into v_top_mis
  from agg_mis a;

  -- Aggregate diagnostic results per skill across active students in this class
  with latest_diags as (
    select distinct on (dr.student_id)
      dr.student_id,
      dr.skill_scores
    from public.diagnostic_results dr
    join public.class_memberships cm
      on cm.student_id = dr.student_id and cm.class_id = p_class_id and cm.active = true and cm.role = 'student'
    where dr.course_id = v_class.course_id
    order by dr.student_id, dr.completed_at desc
  ),
  skill_rows as (
    select
      ld.student_id,
      e.key as skill_id,
      (e.value ->> 'score')::numeric as score
    from latest_diags ld
    cross join lateral jsonb_each(
      case when jsonb_typeof(ld.skill_scores) = 'object' then ld.skill_scores else '{}'::jsonb end
    ) as e
    where coalesce(e.value ->> 'score', '') ~ '^\d+(?:\.\d+)?$'
  ),
  skill_agg as (
    select
      skill_id,
      round(avg(score), 1) as avg_score,
      count(distinct student_id)::integer as students_tested,
      count(distinct student_id) filter (where score < 70)::integer as weak_student_count
    from skill_rows
    group by skill_id
    order by avg(score) asc, count(distinct student_id) filter (where score < 70) desc, skill_id asc
  )
  select coalesce(
    jsonb_agg(
      jsonb_build_object(
        'skill_id', sa.skill_id,
        'avg_score', sa.avg_score,
        'students_tested', sa.students_tested,
        'weak_student_count', sa.weak_student_count
      )
      order by sa.avg_score asc, sa.weak_student_count desc, sa.skill_id asc
    ),
    '[]'::jsonb
  )
  into v_diag_summary
  from skill_agg sa;

  return jsonb_build_object(
    'ok', true,
    'class_id', v_class.id,
    'course_id', v_class.course_id,
    'course_key', v_class.course_key,
    'display_name', v_class.display_name,
    'academic_year', v_class.academic_year,
    'has_calendar', v_has_cal,
    'calendar', v_cal,
    'schedule', v_sched,
    'policy', v_pol,
    'current_week', v_current_week,
    'review_courses', coalesce(to_jsonb(v_rev_courses), '[]'::jsonb),
    'summary', jsonb_build_object(
      'enrolled_count', v_enrolled_count,
      'on_track_count', v_on_track_count,
      'catching_up_count', v_catching_up_count,
      'behind_count', v_behind_count,
      'avg_checkpoint_grade', case when v_grade_n > 0 then round(v_grade_sum / v_grade_n::numeric, 2) else null end,
      'excused_count', v_excused_total,
      'missing_count', v_missing_total
    ),
    'students', v_students,
    'top_misconceptions', v_top_mis,
    'diagnostic_skill_summary', v_diag_summary
  );
end;
$$;

revoke all on function public.teacher_get_class_pacing_grid(uuid) from public, anon, authenticated;
grant execute on function public.teacher_get_class_pacing_grid(uuid) to authenticated;

-- ---------------------------------------------------------------------------
-- 13) Step 4: Cross-Course Review Access & Prerequisite Activity RPCs
-- ---------------------------------------------------------------------------

-- 13a) record_review_activity (Google & PIN students; verifies active review_grant; upserts review_activity)
create or replace function public.record_review_activity(
  p_review_course_id text,
  p_item_id text,
  p_skill_id text default null,
  p_completed boolean default false,
  p_source_class_id uuid default null,
  p_source_course_id text default null,
  p_guest_token text default null
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_caller record;
  v_rev_cid text;
  v_item_id text;
  v_skill_id text;
  v_src_cid_filter text;
  v_completed boolean;
  v_src_class_id uuid := null;
  v_src_course_id text := null;
  v_rl_bucket text;
  v_now timestamptz := now();
  v_row record;
begin
  select * into v_caller from private.resolve_caller_student(p_guest_token);

  v_rev_cid := lower(btrim(coalesce(p_review_course_id, '')));
  v_item_id := left(btrim(coalesce(p_item_id, '')), 120);
  v_skill_id := nullif(left(btrim(coalesce(p_skill_id, '')), 80), '');
  v_src_cid_filter := nullif(lower(btrim(coalesce(p_source_course_id, ''))), '');
  v_completed := coalesce(p_completed, false);

  if v_caller.is_teacher then
    return jsonb_build_object(
      'ok', true,
      'demo', true,
      'source_class_id', p_source_class_id,
      'source_course_id', v_src_cid_filter,
      'review_course_id', v_rev_cid,
      'item_id', v_item_id,
      'skill_id', v_skill_id,
      'visited_count', 1,
      'completed', v_completed,
      'last_visited_at', v_now,
      'completed_at', case when v_completed then v_now else null end
    );
  end if;

  if v_caller.student_id is null then
    return jsonb_build_object(
      'ok', false,
      'error', 'class_required',
      'code', 'CLASS_REQUIRED',
      'message', 'Class pass is invalid or expired.'
    );
  end if;

  v_rl_bucket := 'rev_act:stu:' || v_caller.student_id::text;
  if not private.check_rpc_rate_limit(v_rl_bucket, 60, 120, 30) then
    return jsonb_build_object(
      'ok', false,
      'error', 'rate_limited',
      'code', 'RATE_LIMITED',
      'message', 'Too many review activity requests. Please wait a moment.',
      'retry_after_sec', private.rpc_rate_limit_retry_after(v_rl_bucket)
    );
  end if;

  if v_item_id = '' then
    return jsonb_build_object(
      'ok', false,
      'error', 'invalid_item_id',
      'code', 'INVALID_ITEM_ID',
      'message', 'Item ID is required.'
    );
  end if;

  if v_rev_cid = '' or not exists (
    select 1 from public.courses co where co.id = v_rev_cid and co.active = true
  ) then
    return jsonb_build_object(
      'ok', false,
      'error', 'review_access_not_granted',
      'code', 'REVIEW_ACCESS_NOT_GRANTED',
      'message', 'Review access is not enabled for this course.'
    );
  end if;

  -- Priority 1: explicit p_source_class_id if student is actively enrolled AND class holds active review_grant
  if p_source_class_id is not null then
    select c.id, c.course_id
    into v_src_class_id, v_src_course_id
    from public.class_memberships cm
    join public.classes c on c.id = cm.class_id
    join public.review_grants rg on rg.class_id = c.id
    where cm.student_id = v_caller.student_id
      and cm.class_id = p_source_class_id
      and cm.active = true
      and c.active = true
      and c.course_id <> v_rev_cid
      and rg.target_course_id = v_rev_cid
      and rg.enabled = true
    limit 1;
  end if;

  -- Priority 2: matching enrolled class for p_source_course_id holding active review_grant
  if v_src_class_id is null and v_src_cid_filter is not null then
    select c.id, c.course_id
    into v_src_class_id, v_src_course_id
    from public.class_memberships cm
    join public.classes c on c.id = cm.class_id
    join public.review_grants rg on rg.class_id = c.id
    where cm.student_id = v_caller.student_id
      and cm.active = true
      and c.active = true
      and c.course_id = v_src_cid_filter
      and c.course_id <> v_rev_cid
      and rg.target_course_id = v_rev_cid
      and rg.enabled = true
    order by cm.joined_at desc, c.created_at desc
    limit 1;
  end if;

  -- Priority 3: PIN session's own token class if it holds active review_grant
  if v_src_class_id is null and v_caller.token_class_id is not null then
    select c.id, c.course_id
    into v_src_class_id, v_src_course_id
    from public.class_memberships cm
    join public.classes c on c.id = cm.class_id
    join public.review_grants rg on rg.class_id = c.id
    where cm.student_id = v_caller.student_id
      and cm.class_id = v_caller.token_class_id
      and cm.active = true
      and c.active = true
      and c.course_id <> v_rev_cid
      and rg.target_course_id = v_rev_cid
      and rg.enabled = true
    limit 1;
  end if;

  -- Priority 4: any active enrolled class granting p_review_course_id
  if v_src_class_id is null then
    select c.id, c.course_id
    into v_src_class_id, v_src_course_id
    from public.class_memberships cm
    join public.classes c on c.id = cm.class_id
    join public.review_grants rg on rg.class_id = c.id
    where cm.student_id = v_caller.student_id
      and cm.active = true
      and c.active = true
      and c.course_id <> v_rev_cid
      and rg.target_course_id = v_rev_cid
      and rg.enabled = true
    order by cm.joined_at desc, c.created_at desc
    limit 1;
  end if;

  if v_src_class_id is null then
    return jsonb_build_object(
      'ok', false,
      'error', 'review_access_not_granted',
      'code', 'REVIEW_ACCESS_NOT_GRANTED',
      'message', 'Review access is not enabled for this course.'
    );
  end if;

  insert into public.review_activity (
    student_id, source_class_id, source_course_id, review_course_id,
    item_id, skill_id, visited_count, completed,
    first_visited_at, last_visited_at, completed_at
  )
  values (
    v_caller.student_id, v_src_class_id, v_src_course_id, v_rev_cid,
    v_item_id, v_skill_id, 1, v_completed,
    v_now, v_now, case when v_completed then v_now else null end
  )
  on conflict (student_id, source_class_id, review_course_id, item_id) do update set
    skill_id = coalesce(excluded.skill_id, public.review_activity.skill_id),
    visited_count = public.review_activity.visited_count + 1,
    completed = (public.review_activity.completed or excluded.completed),
    last_visited_at = v_now,
    completed_at = case
      when public.review_activity.completed_at is not null then public.review_activity.completed_at
      when excluded.completed then v_now
      else null
    end
  returning visited_count, completed, skill_id, last_visited_at, completed_at
  into v_row;

  return jsonb_build_object(
    'ok', true,
    'source_class_id', v_src_class_id,
    'source_course_id', v_src_course_id,
    'review_course_id', v_rev_cid,
    'item_id', v_item_id,
    'skill_id', v_row.skill_id,
    'visited_count', v_row.visited_count,
    'completed', v_row.completed,
    'last_visited_at', v_row.last_visited_at,
    'completed_at', v_row.completed_at
  );
end;
$$;

revoke all on function public.record_review_activity(text, text, text, boolean, uuid, text, text) from public, anon, authenticated;
grant execute on function public.record_review_activity(text, text, text, boolean, uuid, text, text) to anon, authenticated;

-- 13b) teacher_get_review_grants (teacher-only; grants + recommended flags + class review summary & per-student activity)
create or replace function public.teacher_get_review_grants(p_class_id uuid)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_class record;
  v_grants jsonb := '[]'::jsonb;
  v_top_skills jsonb := '[]'::jsonb;
  v_students jsonb := '[]'::jsonb;
  v_active_students integer := 0;
  v_total_visited integer := 0;
  v_total_completed integer := 0;
begin
  if auth.uid() is null or not private.is_teacher() then
    raise exception 'Teacher access required';
  end if;

  select id, course_id, course_key, display_name, academic_year
  into v_class
  from public.classes
  where id = p_class_id;

  if not found then
    return jsonb_build_object('ok', false, 'error', 'Class not found.');
  end if;

  -- All other active courses with enabled state and default recommended hints
  select coalesce(
    jsonb_agg(
      jsonb_build_object(
        'target_course_id', g.target_course_id,
        'course_key', g.course_key,
        'title', g.title,
        'tagline', g.tagline,
        'enabled', g.enabled,
        'recommended', g.recommended
      )
      order by g.recommended desc, g.target_course_id asc
    ),
    '[]'::jsonb
  )
  into v_grants
  from (
    select
      co.id as target_course_id,
      co.course_key,
      co.title,
      co.tagline,
      coalesce(rg.enabled, false) as enabled,
      (
        (v_class.course_id = 'dsa' and co.id in ('cp1', 'cp2'))
        or (v_class.course_id = 'cp2' and co.id = 'cp1')
      ) as recommended
    from public.courses co
    left join public.review_grants rg
      on rg.class_id = v_class.id
     and rg.target_course_id = co.id
    where co.active = true
      and co.id <> v_class.course_id
  ) g;

  -- Per-student review activity for active students of this class
  with active_students as (
    select
      s.id as student_id,
      s.student_no,
      s.full_name
    from public.class_memberships cm
    join public.students s on s.id = cm.student_id
    where cm.class_id = p_class_id
      and cm.active = true
      and cm.role = 'student'
      and (
        s.auth_user_id is null
        or not exists (select 1 from public.user_roles ur where ur.user_id = s.auth_user_id and ur.role = 'teacher')
      )
  ),
  stu_agg as (
    select
      st.student_id,
      st.student_no,
      st.full_name,
      coalesce(
        (select jsonb_agg(distinct ra.review_course_id order by ra.review_course_id)
         from public.review_activity ra
         where ra.source_class_id = p_class_id and ra.student_id = st.student_id),
        '[]'::jsonb
      ) as courses,
      coalesce(
        (select jsonb_agg(distinct btrim(ra.skill_id) order by btrim(ra.skill_id))
         from public.review_activity ra
         where ra.source_class_id = p_class_id
           and ra.student_id = st.student_id
           and nullif(btrim(coalesce(ra.skill_id, '')), '') is not null),
        '[]'::jsonb
      ) as skills_visited,
      coalesce(
        (select count(*)::integer
         from public.review_activity ra
         where ra.source_class_id = p_class_id and ra.student_id = st.student_id),
        0
      ) as items_visited,
      coalesce(
        (select count(*) filter (where ra.completed)::integer
         from public.review_activity ra
         where ra.source_class_id = p_class_id and ra.student_id = st.student_id),
        0
      ) as completed_count,
      (select max(ra.last_visited_at)
       from public.review_activity ra
       where ra.source_class_id = p_class_id and ra.student_id = st.student_id) as last_activity_at
    from active_students st
  )
  select
    coalesce(
      jsonb_agg(
        jsonb_build_object(
          'student_id', sa.student_id,
          'student_no', sa.student_no,
          'full_name', sa.full_name,
          'courses', sa.courses,
          'skills_visited', sa.skills_visited,
          'items_visited', sa.items_visited,
          'completed_count', sa.completed_count,
          'last_activity_at', sa.last_activity_at
        )
        order by sa.items_visited desc, sa.completed_count desc, sa.last_activity_at desc nulls last, sa.full_name asc, sa.student_no asc, sa.student_id asc
      ),
      '[]'::jsonb
    ),
    count(*) filter (where sa.items_visited > 0)::integer,
    coalesce(sum(sa.items_visited)::integer, 0),
    coalesce(sum(sa.completed_count)::integer, 0)
  into v_students, v_active_students, v_total_visited, v_total_completed
  from stu_agg sa;

  -- Top revisited prerequisite skills across active students in this class
  with skill_agg as (
    select
      btrim(ra.skill_id) as skill_id,
      ra.review_course_id,
      count(distinct ra.student_id)::integer as students_count,
      count(*)::integer as items_visited,
      count(*) filter (where ra.completed)::integer as completed_count
    from public.review_activity ra
    join public.class_memberships cm
      on cm.class_id = p_class_id
     and cm.student_id = ra.student_id
     and cm.active = true
     and cm.role = 'student'
    join public.students s on s.id = cm.student_id
    where ra.source_class_id = p_class_id
      and nullif(btrim(coalesce(ra.skill_id, '')), '') is not null
      and (
        s.auth_user_id is null
        or not exists (select 1 from public.user_roles ur where ur.user_id = s.auth_user_id and ur.role = 'teacher')
      )
    group by btrim(ra.skill_id), ra.review_course_id
    order by count(distinct ra.student_id) desc, count(*) filter (where ra.completed) desc, count(*) desc, btrim(ra.skill_id) asc, ra.review_course_id asc
    limit 15
  )
  select coalesce(
    jsonb_agg(
      jsonb_build_object(
        'skill_id', sk.skill_id,
        'review_course_id', sk.review_course_id,
        'students_count', sk.students_count,
        'items_visited', sk.items_visited,
        'completed_count', sk.completed_count
      )
      order by sk.students_count desc, sk.completed_count desc, sk.items_visited desc, sk.skill_id asc, sk.review_course_id asc
    ),
    '[]'::jsonb
  )
  into v_top_skills
  from skill_agg sk;

  return jsonb_build_object(
    'ok', true,
    'class_id', v_class.id,
    'course_id', v_class.course_id,
    'course_key', v_class.course_key,
    'display_name', v_class.display_name,
    'academic_year', v_class.academic_year,
    'grants', v_grants,
    'summary', jsonb_build_object(
      'active_students_count', v_active_students,
      'total_items_visited', v_total_visited,
      'total_items_completed', v_total_completed,
      'top_skills', v_top_skills
    ),
    'students', v_students
  );
end;
$$;

revoke all on function public.teacher_get_review_grants(uuid) from public, anon, authenticated;
grant execute on function public.teacher_get_review_grants(uuid) to authenticated;

-- ---------------------------------------------------------------------------
-- 14) Step 7: Term Projects — Private Helpers, Server Grading, Teacher & Student RPCs
-- ---------------------------------------------------------------------------

-- 14a) Normalize per-class term project grading policy (internal server helper)
create or replace function private.normalize_project_policy(p_policy jsonb)
returns jsonb
language plpgsql
immutable
set search_path = ''
as $$
declare
  v_pol jsonb;
  v_ws numeric := 30;
  v_wd numeric := 30;
  v_wf numeric := 40;
  v_late numeric := 0;
  v_req_final boolean := true;
  v_sum numeric;
begin
  v_pol := case when p_policy is not null and jsonb_typeof(p_policy) = 'object' then p_policy else '{}'::jsonb end;

  if coalesce(v_pol ->> 'steps_weight_pct', '') ~ '^\d+(?:\.\d+)?$' then
    v_ws := greatest(0::numeric, least(100::numeric, round((v_pol ->> 'steps_weight_pct')::numeric, 2)));
  end if;

  if coalesce(v_pol ->> 'demos_weight_pct', '') ~ '^\d+(?:\.\d+)?$' then
    v_wd := greatest(0::numeric, least(100::numeric, round((v_pol ->> 'demos_weight_pct')::numeric, 2)));
  end if;

  if coalesce(v_pol ->> 'final_weight_pct', '') ~ '^\d+(?:\.\d+)?$' then
    v_wf := greatest(0::numeric, least(100::numeric, round((v_pol ->> 'final_weight_pct')::numeric, 2)));
  end if;

  if coalesce(v_pol ->> 'late_step_score_pct', '') ~ '^\d+(?:\.\d+)?$' then
    v_late := greatest(0::numeric, least(100::numeric, round((v_pol ->> 'late_step_score_pct')::numeric, 2)));
  end if;

  if coalesce(v_pol ->> 'require_final_pass', '') in ('true', 'false') then
    v_req_final := (v_pol ->> 'require_final_pass')::boolean;
  end if;

  v_sum := v_ws + v_wd + v_wf;
  if abs(v_sum - 100::numeric) > 0.01::numeric then
    if v_sum <= 0::numeric then
      v_ws := 30;
      v_wd := 30;
      v_wf := 40;
    else
      v_ws := round(v_ws * 100.0 / v_sum, 2);
      v_wd := round(v_wd * 100.0 / v_sum, 2);
      v_wf := round(100.0 - v_ws - v_wd, 2);
    end if;
  end if;

  return jsonb_build_object(
    'steps_weight_pct', v_ws,
    'demos_weight_pct', v_wd,
    'final_weight_pct', v_wf,
    'late_step_score_pct', v_late,
    'require_final_pass', v_req_final
  );
end;
$$;

revoke all on function private.normalize_project_policy(jsonb) from public, anon, authenticated;

-- 14b) Recursive JSON comparator for term project outputs with 1e-4 float tolerance (internal)
create or replace function private.same_project_json(
  p_exp jsonb,
  p_got jsonb,
  p_tol numeric default 1e-4,
  p_depth integer default 0
)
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
  elsif v_te = 'boolean' then
    return p_exp = p_got;
  elsif v_te = 'string' then
    return btrim(p_exp #>> '{}') = btrim(p_got #>> '{}');
  elsif v_te = 'number' then
    begin
      v_na := (p_exp #>> '{}')::numeric;
      v_nb := (p_got #>> '{}')::numeric;
    exception when others then
      return p_exp = p_got;
    end;
    return abs(v_na - v_nb) <= greatest(p_tol, p_tol * greatest(abs(v_na), abs(v_nb)));
  elsif v_te = 'array' then
    v_len := jsonb_array_length(p_exp);
    if v_len <> jsonb_array_length(p_got) then return false; end if;
    for v_i in 0..(v_len - 1) loop
      if not private.same_project_json(p_exp -> v_i, p_got -> v_i, p_tol, p_depth + 1) then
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
      if not private.same_project_json(v_val, p_got -> v_key, p_tol, p_depth + 1) then
        return false;
      end if;
    end loop;
    return true;
  end if;

  return false;
end;
$$;

revoke all on function private.same_project_json(jsonb, jsonb, numeric, integer) from public, anon, authenticated;

-- 14c) Server-only term project output grader (NEVER leaks expected_output values!)
create or replace function private.grade_project_output(
  p_submitted jsonb,
  p_expected jsonb
)
returns jsonb
language plpgsql
immutable
set search_path = ''
as $$
declare
  v_key text;
  v_exp_val jsonb;
  v_total integer := 0;
  v_matched integer := 0;
  v_details jsonb := '[]'::jsonb;
  v_ok boolean;
  v_reason text;
begin
  if p_expected is null then
    return jsonb_build_object(
      'passed', false,
      'matched_keys', 0,
      'total_keys', 0,
      'details', '[]'::jsonb
    );
  end if;

  if jsonb_typeof(p_expected) <> 'object' then
    v_ok := private.same_project_json(p_expected, p_submitted, 1e-4::numeric, 0);
    return jsonb_build_object(
      'passed', v_ok,
      'matched_keys', case when v_ok then 1 else 0 end,
      'total_keys', 1,
      'details', jsonb_build_array(
        jsonb_build_object(
          'key', 'result',
          'matched', v_ok,
          'reason', case when v_ok then 'ok' else 'mismatch' end
        )
      )
    );
  end if;

  if p_submitted is null or jsonb_typeof(p_submitted) <> 'object' then
    for v_key in select key from jsonb_object_keys(p_expected) as key order by key asc loop
      v_total := v_total + 1;
      v_details := v_details || jsonb_build_array(
        jsonb_build_object('key', v_key, 'matched', false, 'reason', 'missing_or_invalid_object')
      );
    end loop;
    return jsonb_build_object(
      'passed', false,
      'matched_keys', 0,
      'total_keys', v_total,
      'details', v_details
    );
  end if;

  for v_key, v_exp_val in
    select key, value from jsonb_each(p_expected) order by key asc
  loop
    v_total := v_total + 1;
    if not (p_submitted ? v_key) then
      v_ok := false;
      v_reason := 'missing_key';
    elsif private.same_project_json(v_exp_val, p_submitted -> v_key, 1e-4::numeric, 0) then
      v_ok := true;
      v_reason := 'ok';
      v_matched := v_matched + 1;
    else
      v_ok := false;
      v_reason := 'mismatch';
    end if;

    v_details := v_details || jsonb_build_array(
      jsonb_build_object('key', v_key, 'matched', v_ok, 'reason', v_reason)
    );
  end loop;

  return jsonb_build_object(
    'passed', (v_total > 0 and v_matched = v_total),
    'matched_keys', v_matched,
    'total_keys', v_total,
    'details', v_details
  );
end;
$$;

revoke all on function private.grade_project_output(jsonb, jsonb) from public, anon, authenticated;

-- 14d) Internal helper: resolve a project step's due_date & due_at from class calendar schedule
create or replace function private.project_step_due_info(
  p_schedule jsonb,
  p_due_week integer,
  p_week integer default null
)
returns jsonb
language plpgsql
immutable
set search_path = ''
as $$
declare
  v_target_week integer;
  v_elem jsonb;
begin
  v_target_week := coalesce(p_due_week, p_week);
  if v_target_week is null or p_schedule is null or jsonb_typeof(p_schedule) <> 'array' then
    return jsonb_build_object('due_date', null, 'due_at', null, 'open_date', null, 'open_at', null);
  end if;

  select e into v_elem
  from jsonb_array_elements(p_schedule) as e
  where coalesce(e ->> 'week', '') ~ '^\d+$'
    and (e ->> 'week')::integer = v_target_week
  limit 1;

  if v_elem is null then
    return jsonb_build_object('due_date', null, 'due_at', null, 'open_date', null, 'open_at', null);
  end if;

  return jsonb_build_object(
    'due_date', nullif(v_elem ->> 'due_date', ''),
    'due_at', nullif(v_elem ->> 'due_at', ''),
    'open_date', nullif(v_elem ->> 'open_date', ''),
    'open_at', nullif(v_elem ->> 'open_at', '')
  );
end;
$$;

revoke all on function private.project_step_due_info(jsonb, integer, integer) from public, anon, authenticated;

-- 14e) Internal server-only term project grade calculator (enforces mandatory final live presentation pass rule!)
create or replace function private.recompute_student_project_grade(
  p_student_id uuid,
  p_class_id uuid
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_now timestamptz := now();
  v_class record;
  v_pol jsonb;
  v_cal jsonb;
  v_sched jsonb;
  v_ws numeric;
  v_wd numeric;
  v_wf numeric;
  v_late_pct numeric;
  v_req_final boolean;
  v_assign public.project_assignments%rowtype;
  v_has_assign boolean := false;
  v_def public.project_definitions%rowtype;
  v_has_def boolean := false;
  v_step jsonb;
  v_step_id text;
  v_due_info jsonb;
  v_due_at timestamptz;
  v_sub public.project_step_submissions%rowtype;
  v_has_sub boolean;
  v_sub_on_time boolean;
  v_sub_is_late boolean;
  v_sub_eff numeric;
  v_steps_total integer := 0;
  v_steps_completed integer := 0;
  v_steps_on_time integer := 0;
  v_steps_late integer := 0;
  v_steps_sum numeric := 0;
  v_steps_score_pct numeric := null;
  v_demos_count integer := 0;
  v_demos_avg_2 numeric := null;
  v_demos_score_pct numeric := null;
  v_final_drop record;
  v_has_final_scored boolean := false;
  v_final_score_pct numeric := null;
  v_final_passed boolean := false;
  v_raw_grade numeric := 0;
  v_project_passed boolean := false;
  v_fail_reason text := null;
  v_weighted numeric := 0;
  v_has_any_activity boolean := false;
  v_breakdown jsonb;
begin
  select id, course_id, calendar, project_policy
  into v_class
  from public.classes
  where id = p_class_id;

  if not found or p_student_id is null then
    return null;
  end if;

  v_pol := private.normalize_project_policy(v_class.project_policy);
  v_cal := private.normalize_class_calendar(v_class.calendar);
  v_sched := public.compute_class_calendar_schedule(v_cal, v_now);

  v_ws := (v_pol ->> 'steps_weight_pct')::numeric;
  v_wd := (v_pol ->> 'demos_weight_pct')::numeric;
  v_wf := (v_pol ->> 'final_weight_pct')::numeric;
  v_late_pct := (v_pol ->> 'late_step_score_pct')::numeric;
  v_req_final := (v_pol ->> 'require_final_pass')::boolean;

  select * into v_assign
  from public.project_assignments pa
  where pa.student_id = p_student_id
    and pa.class_id = p_class_id;
  v_has_assign := found;

  if v_has_assign then
    v_has_any_activity := true;
    select * into v_def
    from public.project_definitions pd
    where pd.course_id = v_assign.course_id
      and pd.project_slug = v_assign.project_slug;
    v_has_def := found;
  end if;

  -- Weekly milestone steps score
  if v_has_assign and v_has_def and jsonb_typeof(v_def.steps_meta) = 'array' then
    for v_step in
      select e
      from jsonb_array_elements(v_def.steps_meta) as e
      order by coalesce((e ->> 'order_idx')::integer, 0) asc, coalesce(e ->> 'step_id', '') asc
    loop
      v_step_id := nullif(btrim(coalesce(v_step ->> 'step_id', '')), '');
      if v_step_id is null then
        continue;
      end if;

      v_steps_total := v_steps_total + 1;
      v_due_info := private.project_step_due_info(
        v_sched,
        case when coalesce(v_step ->> 'due_week', '') ~ '^\d+$' then (v_step ->> 'due_week')::integer else null end,
        case when coalesce(v_step ->> 'week', '') ~ '^\d+$' then (v_step ->> 'week')::integer else null end
      );
      v_due_at := case when nullif(v_due_info ->> 'due_at', '') is not null then (v_due_info ->> 'due_at')::timestamptz else null end;

      select * into v_sub
      from public.project_step_submissions ps
      where ps.student_id = p_student_id
        and ps.class_id = p_class_id
        and ps.step_id = v_step_id
        and ps.project_slug = v_assign.project_slug;
      v_has_sub := found;

      if v_has_sub then
        v_sub_on_time := v_sub.passed_on_time;

        -- Extending a class deadline cleanly forgives lateness; shortening never penalizes an on-time pass
        if v_sub.passed and not v_sub_on_time and v_due_at is not null
           and coalesce(v_sub.first_passed_at, v_sub.first_submitted_at) <= v_due_at then
          v_sub_on_time := true;
        end if;

        if v_sub_on_time then
          v_sub_eff := 100::numeric;
          v_sub_is_late := false;
          v_steps_completed := v_steps_completed + 1;
          v_steps_on_time := v_steps_on_time + 1;
        elsif v_sub.passed then
          v_sub_eff := v_late_pct;
          v_sub_is_late := true;
          v_steps_completed := v_steps_completed + 1;
          v_steps_late := v_steps_late + 1;
        else
          v_sub_eff := 0::numeric;
          v_sub_is_late := v_sub.is_late;
        end if;

        if v_sub.effective_score is distinct from v_sub_eff
           or v_sub.passed_on_time is distinct from v_sub_on_time
           or v_sub.is_late is distinct from v_sub_is_late
           or (v_due_at is not null and v_sub.due_at is distinct from v_due_at) then
          update public.project_step_submissions
          set effective_score = v_sub_eff,
              passed_on_time = v_sub_on_time,
              is_late = v_sub_is_late,
              due_at = coalesce(v_due_at, due_at),
              updated_at = v_now
          where id = v_sub.id;
        end if;

        v_steps_sum := v_steps_sum + v_sub_eff;
      end if;
    end loop;

    if v_steps_total > 0 then
      v_steps_score_pct := round(v_steps_sum / v_steps_total::numeric, 2);
    end if;
  end if;

  -- Scored random in-class demos (absent and unscored draws excluded!)
  select
    count(*)::integer,
    case when count(*) > 0 then round(avg(dd.score::numeric), 2) else null end,
    case when count(*) > 0 then round(avg((dd.score::numeric / 2.0) * 100.0), 2) else null end
  into v_demos_count, v_demos_avg_2, v_demos_score_pct
  from public.project_demo_draws dd
  where dd.class_id = p_class_id
    and dd.student_id = p_student_id
    and dd.status = 'scored'
    and dd.score is not null;

  if v_demos_count > 0 then
    v_has_any_activity := true;
  end if;

  -- Latest scored final live presentation data drop
  select
    pdd.presentation_score,
    pdd.presentation_passed,
    pdd.scored_at
  into v_final_drop
  from public.project_data_drops pdd
  where pdd.class_id = p_class_id
    and pdd.student_id = p_student_id
    and pdd.phase = 'final'
    and pdd.scored_at is not null
  order by pdd.scored_at desc, pdd.released_at desc
  limit 1;
  v_has_final_scored := found;

  if v_has_final_scored then
    v_has_any_activity := true;
    v_final_score_pct := v_final_drop.presentation_score;
    v_final_passed := coalesce(v_final_drop.presentation_passed, false);
  else
    v_final_score_pct := null;
    v_final_passed := false;
  end if;

  v_raw_grade := greatest(
    0::numeric,
    least(
      100::numeric,
      round(
        coalesce(v_steps_score_pct, 0::numeric) * v_ws / 100.0
        + coalesce(v_demos_score_pct, 0::numeric) * v_wd / 100.0
        + coalesce(v_final_score_pct, 0::numeric) * v_wf / 100.0,
        2
      )
    )
  );

  -- Mandatory final live presentation pass gate!
  if v_req_final and not v_final_passed then
    v_project_passed := false;
    v_fail_reason := 'final_presentation_not_passed';
  elsif v_raw_grade >= 50::numeric then
    v_project_passed := true;
    v_fail_reason := null;
  else
    v_project_passed := false;
    v_fail_reason := 'below_passing_threshold';
  end if;

  v_weighted := case when v_project_passed then v_raw_grade else 0::numeric end;

  v_breakdown := jsonb_build_object(
    'steps_score_pct', v_steps_score_pct,
    'steps_completed', v_steps_completed,
    'steps_on_time', v_steps_on_time,
    'steps_late', v_steps_late,
    'steps_total', v_steps_total,
    'demos_score_pct', v_demos_score_pct,
    'demos_count', v_demos_count,
    'demos_avg_2', v_demos_avg_2,
    'final_score_pct', v_final_score_pct,
    'final_passed', v_final_passed,
    'raw_project_grade', v_raw_grade,
    'project_passed', v_project_passed,
    'fail_reason', v_fail_reason,
    'policy', v_pol
  );

  if v_has_any_activity then
    insert into public.grades (
      student_id, class_id, course_id, component,
      score, max_score, weight_pct, weighted_score, breakdown, computed_at
    )
    values (
      p_student_id, p_class_id, v_class.course_id, 'project',
      v_raw_grade, 100, 100, v_weighted, v_breakdown, v_now
    )
    on conflict (student_id, class_id, component) do update set
      score = excluded.score,
      max_score = excluded.max_score,
      weight_pct = excluded.weight_pct,
      weighted_score = excluded.weighted_score,
      breakdown = excluded.breakdown,
      computed_at = excluded.computed_at,
      updated_at = now();
  end if;

  return jsonb_build_object(
    'score', v_raw_grade,
    'raw_project_grade', v_raw_grade,
    'weighted_score', v_weighted,
    'max_score', 100,
    'steps_score_pct', v_steps_score_pct,
    'steps_completed', v_steps_completed,
    'steps_on_time', v_steps_on_time,
    'steps_late', v_steps_late,
    'steps_total', v_steps_total,
    'demos_score_pct', v_demos_score_pct,
    'demos_count', v_demos_count,
    'demos_avg_2', v_demos_avg_2,
    'final_score_pct', v_final_score_pct,
    'final_passed', v_final_passed,
    'project_passed', v_project_passed,
    'fail_reason', v_fail_reason,
    'policy', v_pol,
    'breakdown', v_breakdown,
    'computed_at', v_now
  );
end;
$$;

revoke all on function private.recompute_student_project_grade(uuid, uuid) from public, anon, authenticated;

-- 14f) teacher_set_project_policy (teacher-only; validates & saves policy, recomputes all class project grades)
create or replace function public.teacher_set_project_policy(
  p_class_id uuid,
  p_policy jsonb
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_class record;
  v_existing jsonb;
  v_ws numeric := 30;
  v_wd numeric := 30;
  v_wf numeric := 40;
  v_norm jsonb;
  v_stu record;
  v_recomputed integer := 0;
begin
  if auth.uid() is null or not private.is_teacher() then
    raise exception 'Teacher access required';
  end if;

  select id, course_id, project_policy
  into v_class
  from public.classes
  where id = p_class_id;

  if not found then
    return jsonb_build_object('ok', false, 'error', 'Class not found.');
  end if;

  if p_policy is null or jsonb_typeof(p_policy) <> 'object' then
    return jsonb_build_object('ok', false, 'error', 'Project policy must be a JSON object.');
  end if;

  v_existing := private.normalize_project_policy(v_class.project_policy);
  v_ws := (v_existing ->> 'steps_weight_pct')::numeric;
  v_wd := (v_existing ->> 'demos_weight_pct')::numeric;
  v_wf := (v_existing ->> 'final_weight_pct')::numeric;

  if p_policy ? 'steps_weight_pct' and p_policy -> 'steps_weight_pct' <> 'null'::jsonb then
    if coalesce(p_policy ->> 'steps_weight_pct', '') !~ '^\d+(?:\.\d+)?$'
       or (p_policy ->> 'steps_weight_pct')::numeric < 0
       or (p_policy ->> 'steps_weight_pct')::numeric > 100 then
      return jsonb_build_object('ok', false, 'error', 'steps_weight_pct must be between 0 and 100.');
    end if;
    v_ws := (p_policy ->> 'steps_weight_pct')::numeric;
  end if;

  if p_policy ? 'demos_weight_pct' and p_policy -> 'demos_weight_pct' <> 'null'::jsonb then
    if coalesce(p_policy ->> 'demos_weight_pct', '') !~ '^\d+(?:\.\d+)?$'
       or (p_policy ->> 'demos_weight_pct')::numeric < 0
       or (p_policy ->> 'demos_weight_pct')::numeric > 100 then
      return jsonb_build_object('ok', false, 'error', 'demos_weight_pct must be between 0 and 100.');
    end if;
    v_wd := (p_policy ->> 'demos_weight_pct')::numeric;
  end if;

  if p_policy ? 'final_weight_pct' and p_policy -> 'final_weight_pct' <> 'null'::jsonb then
    if coalesce(p_policy ->> 'final_weight_pct', '') !~ '^\d+(?:\.\d+)?$'
       or (p_policy ->> 'final_weight_pct')::numeric < 0
       or (p_policy ->> 'final_weight_pct')::numeric > 100 then
      return jsonb_build_object('ok', false, 'error', 'final_weight_pct must be between 0 and 100.');
    end if;
    v_wf := (p_policy ->> 'final_weight_pct')::numeric;
  end if;

  if abs((v_ws + v_wd + v_wf) - 100::numeric) > 0.01::numeric then
    return jsonb_build_object('ok', false, 'error', 'Project weights (steps + demos + final) must sum to 100%.');
  end if;

  if p_policy ? 'late_step_score_pct' and p_policy -> 'late_step_score_pct' <> 'null'::jsonb then
    if coalesce(p_policy ->> 'late_step_score_pct', '') !~ '^\d+(?:\.\d+)?$'
       or (p_policy ->> 'late_step_score_pct')::numeric < 0
       or (p_policy ->> 'late_step_score_pct')::numeric > 100 then
      return jsonb_build_object('ok', false, 'error', 'late_step_score_pct must be between 0 and 100.');
    end if;
  end if;

  if p_policy ? 'require_final_pass' and p_policy -> 'require_final_pass' <> 'null'::jsonb then
    if jsonb_typeof(p_policy -> 'require_final_pass') <> 'boolean' then
      return jsonb_build_object('ok', false, 'error', 'require_final_pass must be a boolean.');
    end if;
  end if;

  v_norm := private.normalize_project_policy(v_existing || p_policy);

  update public.classes
  set project_policy = v_norm,
      updated_at = now()
  where id = p_class_id;

  for v_stu in
    select distinct sid as student_id from (
      select cm.student_id as sid
      from public.class_memberships cm
      join public.students s on s.id = cm.student_id
      where cm.class_id = p_class_id
        and cm.active = true
        and cm.role = 'student'
        and (s.auth_user_id is null or not exists (select 1 from public.user_roles ur where ur.user_id = s.auth_user_id and ur.role = 'teacher'))
      union
      select pa.student_id as sid from public.project_assignments pa where pa.class_id = p_class_id
      union
      select pd.student_id as sid from public.project_demo_draws pd where pd.class_id = p_class_id
      union
      select dd.student_id as sid from public.project_data_drops dd where dd.class_id = p_class_id
    ) all_s
  loop
    perform private.recompute_student_project_grade(v_stu.student_id, p_class_id);
    v_recomputed := v_recomputed + 1;
  end loop;

  return jsonb_build_object(
    'ok', true,
    'class_id', p_class_id,
    'course_id', v_class.course_id,
    'policy', v_norm,
    'recomputed_students', v_recomputed
  );
end;
$$;

revoke all on function public.teacher_set_project_policy(uuid, jsonb) from public, anon, authenticated;
grant execute on function public.teacher_set_project_policy(uuid, jsonb) to authenticated;

-- 14g) teacher_assign_projects_random (teacher-only; balanced fair draw across course projects + fixed variant 0..39)
create or replace function public.teacher_assign_projects_random(
  p_class_id uuid,
  p_project_slugs text[] default null,
  p_reassign_existing boolean default false
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_class record;
  v_eligible_slugs text[];
  v_target_ids uuid[];
  v_done_ids uuid[] := array[]::uuid[];
  v_skipped integer := 0;
  v_stu record;
  v_pick_proj record;
  v_pick_var integer;
  v_has_seeded_vars boolean;
  v_assigned_count integer := 0;
  v_assignments jsonb := '[]'::jsonb;
  v_counts jsonb := '{}'::jsonb;
  v_now timestamptz := now();
begin
  if auth.uid() is null or not private.is_teacher() then
    raise exception 'Teacher access required';
  end if;

  select id, course_id into v_class from public.classes where id = p_class_id;
  if not found then
    return jsonb_build_object('ok', false, 'error', 'Class not found.');
  end if;

  select coalesce(array_agg(pd.project_slug order by pd.project_number asc, pd.project_slug asc), array[]::text[])
  into v_eligible_slugs
  from public.project_definitions pd
  where pd.course_id = v_class.course_id
    and (
      p_project_slugs is null
      or cardinality(p_project_slugs) = 0
      or pd.project_slug = any(p_project_slugs)
    );

  if coalesce(cardinality(v_eligible_slugs), 0) = 0 then
    return jsonb_build_object('ok', false, 'error', 'No project definitions found for this course.');
  end if;

  -- Active enrolled non-teacher students in this class
  if coalesce(p_reassign_existing, false) then
    select coalesce(array_agg(cm.student_id order by random()), array[]::uuid[])
    into v_target_ids
    from public.class_memberships cm
    join public.students s on s.id = cm.student_id
    where cm.class_id = p_class_id
      and cm.active = true
      and cm.role = 'student'
      and (s.auth_user_id is null or not exists (select 1 from public.user_roles ur where ur.user_id = s.auth_user_id and ur.role = 'teacher'));
    v_skipped := 0;
  else
    select coalesce(array_agg(cm.student_id order by random()), array[]::uuid[])
    into v_target_ids
    from public.class_memberships cm
    join public.students s on s.id = cm.student_id
    where cm.class_id = p_class_id
      and cm.active = true
      and cm.role = 'student'
      and (s.auth_user_id is null or not exists (select 1 from public.user_roles ur where ur.user_id = s.auth_user_id and ur.role = 'teacher'))
      and not exists (
        select 1 from public.project_assignments pa
        where pa.class_id = p_class_id and pa.student_id = cm.student_id
      );

    select count(*)::integer
    into v_skipped
    from public.class_memberships cm
    join public.students s on s.id = cm.student_id
    where cm.class_id = p_class_id
      and cm.active = true
      and cm.role = 'student'
      and (s.auth_user_id is null or not exists (select 1 from public.user_roles ur where ur.user_id = s.auth_user_id and ur.role = 'teacher'))
      and exists (
        select 1 from public.project_assignments pa
        where pa.class_id = p_class_id and pa.student_id = cm.student_id
      );
  end if;

  for v_stu in
    select s.id as student_id, s.student_no, s.full_name
    from unnest(v_target_ids) with ordinality as u(sid, ord)
    join public.students s on s.id = u.sid
    order by u.ord asc
  loop
    -- Pick the eligible project with the FEWEST assigned students so far (random tie-break)
    select pd.project_slug, pd.project_number, pd.title
    into v_pick_proj
    from public.project_definitions pd
    where pd.course_id = v_class.course_id
      and pd.project_slug = any(v_eligible_slugs)
    order by (
      select count(*)::integer
      from public.project_assignments pa
      where pa.class_id = p_class_id
        and pa.project_slug = pd.project_slug
        and (not (pa.student_id = any(v_target_ids)) or pa.student_id = any(v_done_ids))
    ) asc, random() asc
    limit 1;

    -- Pick a fixed regular variant_index (0..39) minimizing reuse on the same project in this class
    select exists (
      select 1 from public.project_step_variants v
      where v.course_id = v_class.course_id
        and v.project_slug = v_pick_proj.project_slug
        and v.is_data_drop = false
    ) into v_has_seeded_vars;

    if v_has_seeded_vars then
      select cand.vi
      into v_pick_var
      from (
        select distinct v.variant_index as vi
        from public.project_step_variants v
        where v.course_id = v_class.course_id
          and v.project_slug = v_pick_proj.project_slug
          and v.is_data_drop = false
      ) cand
      order by (
        select count(*)::integer
        from public.project_assignments pa
        where pa.class_id = p_class_id
          and pa.project_slug = v_pick_proj.project_slug
          and pa.variant_index = cand.vi
          and (not (pa.student_id = any(v_target_ids)) or pa.student_id = any(v_done_ids))
      ) asc, random() asc
      limit 1;
    else
      select gs.vi
      into v_pick_var
      from generate_series(0, 39) as gs(vi)
      order by (
        select count(*)::integer
        from public.project_assignments pa
        where pa.class_id = p_class_id
          and pa.project_slug = v_pick_proj.project_slug
          and pa.variant_index = gs.vi
          and (not (pa.student_id = any(v_target_ids)) or pa.student_id = any(v_done_ids))
      ) asc, random() asc
      limit 1;
    end if;

    insert into public.project_assignments (
      student_id, class_id, course_id, project_slug, variant_index, assigned_at, assigned_by
    )
    values (
      v_stu.student_id, p_class_id, v_class.course_id, v_pick_proj.project_slug, v_pick_var, v_now, auth.uid()
    )
    on conflict (student_id, class_id) do update set
      project_slug = excluded.project_slug,
      variant_index = excluded.variant_index,
      assigned_at = excluded.assigned_at,
      assigned_by = excluded.assigned_by,
      updated_at = v_now;

    v_done_ids := array_append(v_done_ids, v_stu.student_id);
    v_assigned_count := v_assigned_count + 1;

    perform private.recompute_student_project_grade(v_stu.student_id, p_class_id);

    v_assignments := v_assignments || jsonb_build_array(
      jsonb_build_object(
        'student_id', v_stu.student_id,
        'student_no', v_stu.student_no,
        'full_name', v_stu.full_name,
        'project_slug', v_pick_proj.project_slug,
        'project_number', v_pick_proj.project_number,
        'project_title', v_pick_proj.title,
        'variant_index', v_pick_var
      )
    );
  end loop;

  select coalesce(jsonb_object_agg(cnt.project_slug, cnt.c), '{}'::jsonb)
  into v_counts
  from (
    select pd.project_slug, count(pa.student_id)::integer as c
    from public.project_definitions pd
    left join public.project_assignments pa
      on pa.class_id = p_class_id
     and pa.project_slug = pd.project_slug
    where pd.course_id = v_class.course_id
    group by pd.project_slug
  ) cnt;

  return jsonb_build_object(
    'ok', true,
    'class_id', p_class_id,
    'course_id', v_class.course_id,
    'assigned_count', v_assigned_count,
    'skipped_existing_count', v_skipped,
    'assignments', v_assignments,
    'project_counts', v_counts
  );
end;
$$;

revoke all on function public.teacher_assign_projects_random(uuid, text[], boolean) from public, anon, authenticated;
grant execute on function public.teacher_assign_projects_random(uuid, text[], boolean) to authenticated;

-- 14h) teacher_assign_student_project (teacher-only; assign or reassign one student to a specific project & variant)
create or replace function public.teacher_assign_student_project(
  p_class_id uuid,
  p_student_id uuid,
  p_project_slug text,
  p_variant_index integer default null
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_class record;
  v_def record;
  v_slug text;
  v_var integer;
  v_has_seeded_vars boolean;
  v_row public.project_assignments%rowtype;
  v_grade jsonb;
begin
  if auth.uid() is null or not private.is_teacher() then
    raise exception 'Teacher access required';
  end if;

  select id, course_id into v_class from public.classes where id = p_class_id;
  if not found then
    return jsonb_build_object('ok', false, 'error', 'Class not found.');
  end if;

  if not exists (
    select 1 from public.class_memberships cm
    where cm.class_id = p_class_id and cm.student_id = p_student_id and cm.active = true and cm.role = 'student'
  ) then
    return jsonb_build_object('ok', false, 'error', 'Student is not actively enrolled in this class.');
  end if;

  v_slug := lower(btrim(coalesce(p_project_slug, '')));
  select course_id, project_slug, project_number, title
  into v_def
  from public.project_definitions
  where course_id = v_class.course_id
    and project_slug = v_slug;

  if not found then
    return jsonb_build_object('ok', false, 'error', 'Project definition not found for this course.');
  end if;

  select exists (
    select 1 from public.project_step_variants v
    where v.course_id = v_class.course_id
      and v.project_slug = v_slug
      and v.is_data_drop = false
  ) into v_has_seeded_vars;

  if p_variant_index is not null then
    if p_variant_index < 0 then
      return jsonb_build_object('ok', false, 'error', 'variant_index must be >= 0.');
    end if;
    if exists (
      select 1 from public.project_step_variants v
      where v.course_id = v_class.course_id
        and v.project_slug = v_slug
        and v.variant_index = p_variant_index
        and v.is_data_drop = true
    ) then
      return jsonb_build_object('ok', false, 'error', 'Cannot assign an unseen data-drop variant as a regular project variant.');
    end if;
    if v_has_seeded_vars and not exists (
      select 1 from public.project_step_variants v
      where v.course_id = v_class.course_id
        and v.project_slug = v_slug
        and v.variant_index = p_variant_index
        and v.is_data_drop = false
    ) then
      return jsonb_build_object('ok', false, 'error', 'Requested variant_index is not a valid regular variant for this project.');
    end if;
    v_var := p_variant_index;
  elsif v_has_seeded_vars then
    select cand.vi
    into v_var
    from (
      select distinct v.variant_index as vi
      from public.project_step_variants v
      where v.course_id = v_class.course_id
        and v.project_slug = v_slug
        and v.is_data_drop = false
    ) cand
    order by (
      select count(*)::integer
      from public.project_assignments pa
      where pa.class_id = p_class_id
        and pa.project_slug = v_slug
        and pa.variant_index = cand.vi
        and pa.student_id <> p_student_id
    ) asc, random() asc
    limit 1;
  else
    select gs.vi
    into v_var
    from generate_series(0, 39) as gs(vi)
    order by (
      select count(*)::integer
      from public.project_assignments pa
      where pa.class_id = p_class_id
        and pa.project_slug = v_slug
        and pa.variant_index = gs.vi
        and pa.student_id <> p_student_id
    ) asc, random() asc
    limit 1;
  end if;

  insert into public.project_assignments (
    student_id, class_id, course_id, project_slug, variant_index, assigned_at, assigned_by
  )
  values (
    p_student_id, p_class_id, v_class.course_id, v_slug, v_var, now(), auth.uid()
  )
  on conflict (student_id, class_id) do update set
    project_slug = excluded.project_slug,
    variant_index = excluded.variant_index,
    assigned_at = excluded.assigned_at,
    assigned_by = excluded.assigned_by,
    updated_at = now()
  returning * into v_row;

  v_grade := private.recompute_student_project_grade(p_student_id, p_class_id);

  return jsonb_build_object(
    'ok', true,
    'assignment', jsonb_build_object(
      'id', v_row.id,
      'student_id', v_row.student_id,
      'class_id', v_row.class_id,
      'course_id', v_row.course_id,
      'project_slug', v_row.project_slug,
      'project_number', v_def.project_number,
      'project_title', v_def.title,
      'variant_index', v_row.variant_index,
      'assigned_at', v_row.assigned_at
    ),
    'grade', v_grade
  );
end;
$$;

revoke all on function public.teacher_assign_student_project(uuid, uuid, text, integer) from public, anon, authenticated;
grant execute on function public.teacher_assign_student_project(uuid, uuid, text, integer) to authenticated;

-- 14i) teacher_draw_demo_students (teacher-only; FAIR draw — fewest non-absent draws ALWAYS come first!)
create or replace function public.teacher_draw_demo_students(
  p_class_id uuid,
  p_count integer default 3,
  p_week integer default null,
  p_session_label text default null
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_class record;
  v_count integer;
  v_session text;
  v_now timestamptz := now();
  v_pick record;
  v_ins public.project_demo_draws%rowtype;
  v_draws jsonb := '[]'::jsonb;
  v_drawn_count integer := 0;
begin
  if auth.uid() is null or not private.is_teacher() then
    raise exception 'Teacher access required';
  end if;

  select id, course_id into v_class from public.classes where id = p_class_id;
  if not found then
    return jsonb_build_object('ok', false, 'error', 'Class not found.');
  end if;

  v_count := coalesce(p_count, 3);
  if v_count < 1 or v_count > 50 then
    return jsonb_build_object('ok', false, 'error', 'Draw count must be between 1 and 50.');
  end if;

  if p_week is not null and (p_week < 1 or p_week > 20) then
    return jsonb_build_object('ok', false, 'error', 'Week must be between 1 and 20.');
  end if;

  v_session := nullif(left(btrim(coalesce(p_session_label, '')), 120), '');

  for v_pick in
    select
      s.id as student_id,
      s.student_no,
      s.full_name,
      pa.project_slug,
      pd.project_number,
      pd.title as project_title,
      pa.variant_index,
      coalesce((
        select count(*)::integer
        from public.project_demo_draws dd
        where dd.class_id = p_class_id
          and dd.student_id = s.id
          and dd.status in ('drawn', 'scored')
      ), 0) as prev_count
    from public.class_memberships cm
    join public.students s on s.id = cm.student_id
    left join public.project_assignments pa
      on pa.class_id = p_class_id and pa.student_id = s.id
    left join public.project_definitions pd
      on pd.course_id = pa.course_id and pd.project_slug = pa.project_slug
    where cm.class_id = p_class_id
      and cm.active = true
      and cm.role = 'student'
      and (s.auth_user_id is null or not exists (select 1 from public.user_roles ur where ur.user_id = s.auth_user_id and ur.role = 'teacher'))
      -- Skip students already waiting with an open 'drawn' card in this class
      and not exists (
        select 1 from public.project_demo_draws dd2
        where dd2.class_id = p_class_id
          and dd2.student_id = s.id
          and dd2.status = 'drawn'
      )
      -- Skip students already marked absent in this exact named session
      and not (
        v_session is not null
        and exists (
          select 1 from public.project_demo_draws dd3
          where dd3.class_id = p_class_id
            and dd3.student_id = s.id
            and dd3.status = 'absent'
            and dd3.session_label = v_session
        )
      )
    order by prev_count asc, random() asc
    limit v_count
  loop
    insert into public.project_demo_draws (
      class_id, course_id, student_id, week, session_label, status, drawn_at, drawn_by
    )
    values (
      p_class_id, v_class.course_id, v_pick.student_id, p_week, v_session, 'drawn', v_now, auth.uid()
    )
    returning * into v_ins;

    v_drawn_count := v_drawn_count + 1;
    v_draws := v_draws || jsonb_build_array(
      jsonb_build_object(
        'id', v_ins.id,
        'draw_id', v_ins.id,
        'class_id', v_ins.class_id,
        'student_id', v_ins.student_id,
        'student_no', v_pick.student_no,
        'full_name', v_pick.full_name,
        'project_slug', v_pick.project_slug,
        'project_number', v_pick.project_number,
        'project_title', v_pick.project_title,
        'variant_index', v_pick.variant_index,
        'previous_demo_count', v_pick.prev_count,
        'week', v_ins.week,
        'session_label', v_ins.session_label,
        'status', v_ins.status,
        'score', v_ins.score,
        'note', v_ins.note,
        'drawn_at', v_ins.drawn_at
      )
    );
  end loop;

  return jsonb_build_object(
    'ok', true,
    'class_id', p_class_id,
    'course_id', v_class.course_id,
    'week', p_week,
    'session_label', v_session,
    'drawn_count', v_drawn_count,
    'draws', v_draws
  );
end;
$$;

revoke all on function public.teacher_draw_demo_students(uuid, integer, integer, text) from public, anon, authenticated;
grant execute on function public.teacher_draw_demo_students(uuid, integer, integer, text) to authenticated;

-- 14j) teacher_mark_demo_absent_and_redraw (teacher-only; marks absent without inflating count & draws next fairest student)
create or replace function public.teacher_mark_demo_absent_and_redraw(
  p_draw_id uuid
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_draw public.project_demo_draws%rowtype;
  v_abs_stu record;
  v_pick record;
  v_rep public.project_demo_draws%rowtype;
  v_rep_json jsonb := null;
  v_now timestamptz := now();
begin
  if auth.uid() is null or not private.is_teacher() then
    raise exception 'Teacher access required';
  end if;

  select * into v_draw
  from public.project_demo_draws
  where id = p_draw_id
  for update;

  if not found then
    return jsonb_build_object('ok', false, 'error', 'Demo draw not found.');
  end if;

  if v_draw.status = 'scored' then
    return jsonb_build_object('ok', false, 'error', 'Cannot mark an already scored demo as absent.');
  end if;

  if v_draw.status = 'absent' then
    return jsonb_build_object('ok', false, 'error', 'This demo draw is already marked absent.');
  end if;

  update public.project_demo_draws
  set status = 'absent',
      score = null,
      scored_at = v_now,
      updated_at = v_now
  where id = p_draw_id
  returning * into v_draw;

  select s.student_no, s.full_name
  into v_abs_stu
  from public.students s
  where s.id = v_draw.student_id;

  -- Draw next fairest eligible student (excluding currently drawn, absent in same session, or already scored in same named session)
  select
    s.id as student_id,
    s.student_no,
    s.full_name,
    pa.project_slug,
    pd.project_number,
    pd.title as project_title,
    pa.variant_index,
    coalesce((
      select count(*)::integer
      from public.project_demo_draws dd
      where dd.class_id = v_draw.class_id
        and dd.student_id = s.id
        and dd.status in ('drawn', 'scored')
    ), 0) as prev_count
  into v_pick
  from public.class_memberships cm
  join public.students s on s.id = cm.student_id
  left join public.project_assignments pa
    on pa.class_id = v_draw.class_id and pa.student_id = s.id
  left join public.project_definitions pd
    on pd.course_id = pa.course_id and pd.project_slug = pa.project_slug
  where cm.class_id = v_draw.class_id
    and cm.active = true
    and cm.role = 'student'
    and s.id <> v_draw.student_id
    and (s.auth_user_id is null or not exists (select 1 from public.user_roles ur where ur.user_id = s.auth_user_id and ur.role = 'teacher'))
    and not exists (
      select 1 from public.project_demo_draws dd2
      where dd2.class_id = v_draw.class_id
        and dd2.student_id = s.id
        and dd2.status = 'drawn'
    )
    and not exists (
      select 1 from public.project_demo_draws dd3
      where dd3.class_id = v_draw.class_id
        and dd3.student_id = s.id
        and dd3.status = 'absent'
        and (
          (v_draw.session_label is not null and dd3.session_label = v_draw.session_label)
          or (
            v_draw.session_label is null
            and dd3.session_label is null
            and dd3.week is not distinct from v_draw.week
            and dd3.drawn_at >= v_draw.drawn_at - interval '12 hours'
          )
        )
    )
    and not (
      v_draw.session_label is not null
      and exists (
        select 1 from public.project_demo_draws dd4
        where dd4.class_id = v_draw.class_id
          and dd4.student_id = s.id
          and dd4.status = 'scored'
          and dd4.session_label = v_draw.session_label
      )
    )
  order by prev_count asc, random() asc
  limit 1;

  if found then
    insert into public.project_demo_draws (
      class_id, course_id, student_id, week, session_label, status, drawn_at, drawn_by
    )
    values (
      v_draw.class_id, v_draw.course_id, v_pick.student_id, v_draw.week, v_draw.session_label, 'drawn', v_now, auth.uid()
    )
    returning * into v_rep;

    v_rep_json := jsonb_build_object(
      'id', v_rep.id,
      'draw_id', v_rep.id,
      'class_id', v_rep.class_id,
      'student_id', v_rep.student_id,
      'student_no', v_pick.student_no,
      'full_name', v_pick.full_name,
      'project_slug', v_pick.project_slug,
      'project_number', v_pick.project_number,
      'project_title', v_pick.project_title,
      'variant_index', v_pick.variant_index,
      'previous_demo_count', v_pick.prev_count,
      'week', v_rep.week,
      'session_label', v_rep.session_label,
      'status', v_rep.status,
      'score', v_rep.score,
      'note', v_rep.note,
      'drawn_at', v_rep.drawn_at
    );
  end if;

  return jsonb_build_object(
    'ok', true,
    'absent_draw', jsonb_build_object(
      'id', v_draw.id,
      'draw_id', v_draw.id,
      'class_id', v_draw.class_id,
      'student_id', v_draw.student_id,
      'student_no', v_abs_stu.student_no,
      'full_name', v_abs_stu.full_name,
      'week', v_draw.week,
      'session_label', v_draw.session_label,
      'status', v_draw.status,
      'drawn_at', v_draw.drawn_at,
      'scored_at', v_draw.scored_at
    ),
    'replacement_draw', v_rep_json
  );
end;
$$;

revoke all on function public.teacher_mark_demo_absent_and_redraw(uuid) from public, anon, authenticated;
grant execute on function public.teacher_mark_demo_absent_and_redraw(uuid) to authenticated;

-- 14k) teacher_score_demo (teacher-only; saves 0/1/2 demo rubric score + note, recomputes server project grade)
create or replace function public.teacher_score_demo(
  p_draw_id uuid,
  p_score integer,
  p_note text default null
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_draw public.project_demo_draws%rowtype;
  v_note text;
  v_now timestamptz := now();
  v_grade jsonb;
begin
  if auth.uid() is null or not private.is_teacher() then
    raise exception 'Teacher access required';
  end if;

  if p_score is null or p_score not in (0, 1, 2) then
    return jsonb_build_object('ok', false, 'error', 'Demo score must be 0, 1, or 2.');
  end if;

  select * into v_draw
  from public.project_demo_draws
  where id = p_draw_id
  for update;

  if not found then
    return jsonb_build_object('ok', false, 'error', 'Demo draw not found.');
  end if;

  v_note := nullif(left(btrim(coalesce(p_note, '')), 500), '');

  update public.project_demo_draws
  set status = 'scored',
      score = p_score,
      note = v_note,
      scored_at = v_now,
      updated_at = v_now
  where id = p_draw_id
  returning * into v_draw;

  v_grade := private.recompute_student_project_grade(v_draw.student_id, v_draw.class_id);

  return jsonb_build_object(
    'ok', true,
    'draw', jsonb_build_object(
      'id', v_draw.id,
      'draw_id', v_draw.id,
      'class_id', v_draw.class_id,
      'course_id', v_draw.course_id,
      'student_id', v_draw.student_id,
      'week', v_draw.week,
      'session_label', v_draw.session_label,
      'status', v_draw.status,
      'score', v_draw.score,
      'note', v_draw.note,
      'drawn_at', v_draw.drawn_at,
      'scored_at', v_draw.scored_at
    ),
    'grade', v_grade
  );
end;
$$;

revoke all on function public.teacher_score_demo(uuid, integer, text) from public, anon, authenticated;
grant execute on function public.teacher_score_demo(uuid, integer, text) to authenticated;

-- 14l) teacher_release_data_drop (teacher-only; releases unseen is_data_drop=true variant != regular & not previously dropped)
create or replace function public.teacher_release_data_drop(
  p_class_id uuid,
  p_student_id uuid,
  p_phase text
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_class record;
  v_phase text;
  v_assign public.project_assignments%rowtype;
  v_def public.project_definitions%rowtype;
  v_stu record;
  v_target_step_id text := null;
  v_drop_variant integer := null;
  v_drop public.project_data_drops%rowtype;
  v_now timestamptz := now();
begin
  if auth.uid() is null or not private.is_teacher() then
    raise exception 'Teacher access required';
  end if;

  select id, course_id into v_class from public.classes where id = p_class_id;
  if not found then
    return jsonb_build_object('ok', false, 'error', 'Class not found.');
  end if;

  v_phase := lower(btrim(coalesce(p_phase, '')));
  if v_phase not in ('midterm', 'final') then
    return jsonb_build_object('ok', false, 'error', 'Data drop phase must be midterm or final.');
  end if;

  if not exists (
    select 1 from public.class_memberships cm
    where cm.class_id = p_class_id and cm.student_id = p_student_id and cm.active = true and cm.role = 'student'
  ) then
    return jsonb_build_object('ok', false, 'error', 'Student is not actively enrolled in this class.');
  end if;

  select * into v_assign
  from public.project_assignments pa
  where pa.class_id = p_class_id and pa.student_id = p_student_id;

  if not found then
    return jsonb_build_object('ok', false, 'error', 'Assign a project to this student before releasing a data drop.');
  end if;

  select * into v_def
  from public.project_definitions pd
  where pd.course_id = v_assign.course_id and pd.project_slug = v_assign.project_slug;

  -- Resolve target step_id for midterm vs final
  if v_phase = 'final' then
    select s.step_id
    into v_target_step_id
    from (
      select
        e ->> 'step_id' as step_id,
        coalesce((e ->> 'order_idx')::integer, 0) as order_idx
      from jsonb_array_elements(
        case when v_def.steps_meta is not null and jsonb_typeof(v_def.steps_meta) = 'array' then v_def.steps_meta else '[]'::jsonb end
      ) as e
      where nullif(btrim(coalesce(e ->> 'step_id', '')), '') is not null
    ) s
    where exists (
      select 1 from public.project_step_variants v
      where v.course_id = v_assign.course_id
        and v.project_slug = v_assign.project_slug
        and v.step_id = s.step_id
        and v.is_data_drop = true
    )
    order by s.order_idx desc, s.step_id desc
    limit 1;
  else
    select s.step_id
    into v_target_step_id
    from (
      select
        e ->> 'step_id' as step_id,
        coalesce((e ->> 'due_week')::integer, (e ->> 'week')::integer, 8) as dw,
        coalesce((e ->> 'order_idx')::integer, 0) as order_idx
      from jsonb_array_elements(
        case when v_def.steps_meta is not null and jsonb_typeof(v_def.steps_meta) = 'array' then v_def.steps_meta else '[]'::jsonb end
      ) as e
      where nullif(btrim(coalesce(e ->> 'step_id', '')), '') is not null
    ) s
    where exists (
      select 1 from public.project_step_variants v
      where v.course_id = v_assign.course_id
        and v.project_slug = v_assign.project_slug
        and v.step_id = s.step_id
        and v.is_data_drop = true
    )
    order by
      (case when s.step_id in ('w07_numpy_plot', 'w07_improve1') then 0 else 1 end) asc,
      abs(s.dw - 8) asc,
      s.order_idx asc
    limit 1;
  end if;

  if v_target_step_id is null then
    select v.step_id
    into v_target_step_id
    from public.project_step_variants v
    where v.course_id = v_assign.course_id
      and v.project_slug = v_assign.project_slug
      and v.is_data_drop = true
    order by case when v_phase = 'final' then v.step_id else null end desc, v.step_id asc
    limit 1;
  end if;

  if v_target_step_id is null then
    return jsonb_build_object('ok', false, 'error', 'No data-drop variants are seeded for this project yet.');
  end if;

  -- Pick a brand-new unseen data-drop variant != student's regular variant AND never dropped to this student before
  select v.variant_index
  into v_drop_variant
  from public.project_step_variants v
  where v.course_id = v_assign.course_id
    and v.project_slug = v_assign.project_slug
    and v.step_id = v_target_step_id
    and v.is_data_drop = true
    and v.variant_index <> v_assign.variant_index
    and not exists (
      select 1
      from public.project_data_drops dd
      where dd.class_id = p_class_id
        and dd.student_id = p_student_id
        and dd.variant_index = v.variant_index
    )
  order by random()
  limit 1;

  if v_drop_variant is null then
    return jsonb_build_object('ok', false, 'error', 'No unseen data-drop variants remain for this student.');
  end if;

  insert into public.project_data_drops (
    class_id, course_id, student_id, project_slug, step_id, phase, variant_index, released_at, released_by
  )
  values (
    p_class_id, v_assign.course_id, p_student_id, v_assign.project_slug, v_target_step_id, v_phase, v_drop_variant, v_now, auth.uid()
  )
  returning * into v_drop;

  select s.student_no, s.full_name into v_stu from public.students s where s.id = p_student_id;

  return jsonb_build_object(
    'ok', true,
    'drop', jsonb_build_object(
      'id', v_drop.id,
      'drop_id', v_drop.id,
      'class_id', v_drop.class_id,
      'course_id', v_drop.course_id,
      'student_id', v_drop.student_id,
      'student_no', v_stu.student_no,
      'full_name', v_stu.full_name,
      'project_slug', v_drop.project_slug,
      'project_number', v_def.project_number,
      'project_title', v_def.title,
      'step_id', v_drop.step_id,
      'phase', v_drop.phase,
      'variant_index', v_drop.variant_index,
      'released_at', v_drop.released_at,
      'submitted_output', v_drop.submitted_output,
      'ops_count', v_drop.ops_count,
      'output_passed', v_drop.output_passed,
      'submitted_at', v_drop.submitted_at,
      'elapsed_seconds', v_drop.elapsed_seconds,
      'live_change_task', v_drop.live_change_task,
      'live_change_status', v_drop.live_change_status,
      'presentation_score', v_drop.presentation_score,
      'presentation_passed', v_drop.presentation_passed,
      'teacher_note', v_drop.teacher_note,
      'scored_at', v_drop.scored_at
    )
  );
end;
$$;

revoke all on function public.teacher_release_data_drop(uuid, uuid, text) from public, anon, authenticated;
grant execute on function public.teacher_release_data_drop(uuid, uuid, text) to authenticated;

-- 14m) teacher_score_data_drop (teacher-only; saves live change & presentation score/pass gate, recomputes server grade)
create or replace function public.teacher_score_data_drop(
  p_drop_id uuid,
  p_live_change_task text,
  p_live_change_status text,
  p_score numeric,
  p_passed boolean,
  p_note text default null
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_drop public.project_data_drops%rowtype;
  v_lc_status text;
  v_lc_task text;
  v_note text;
  v_score numeric;
  v_now timestamptz := now();
  v_grade jsonb;
begin
  if auth.uid() is null or not private.is_teacher() then
    raise exception 'Teacher access required';
  end if;

  select * into v_drop
  from public.project_data_drops
  where id = p_drop_id
  for update;

  if not found then
    return jsonb_build_object('ok', false, 'error', 'Data drop not found.');
  end if;

  v_lc_status := lower(btrim(coalesce(p_live_change_status, '')));
  if v_lc_status not in ('yes', 'partly', 'no') then
    return jsonb_build_object('ok', false, 'error', 'live_change_status must be yes, partly, or no.');
  end if;

  if p_score is null or p_score < 0 or p_score > 100 then
    return jsonb_build_object('ok', false, 'error', 'Presentation score must be between 0 and 100.');
  end if;

  if p_passed is null then
    return jsonb_build_object('ok', false, 'error', 'Presentation pass/fail result is required.');
  end if;

  v_lc_task := nullif(left(btrim(coalesce(p_live_change_task, '')), 500), '');
  v_note := nullif(left(btrim(coalesce(p_note, '')), 500), '');
  v_score := round(p_score::numeric, 2);

  update public.project_data_drops
  set live_change_task = v_lc_task,
      live_change_status = v_lc_status,
      presentation_score = v_score,
      presentation_passed = p_passed,
      teacher_note = v_note,
      scored_at = v_now,
      updated_at = v_now
  where id = p_drop_id
  returning * into v_drop;

  v_grade := private.recompute_student_project_grade(v_drop.student_id, v_drop.class_id);

  return jsonb_build_object(
    'ok', true,
    'drop', jsonb_build_object(
      'id', v_drop.id,
      'drop_id', v_drop.id,
      'class_id', v_drop.class_id,
      'course_id', v_drop.course_id,
      'student_id', v_drop.student_id,
      'project_slug', v_drop.project_slug,
      'step_id', v_drop.step_id,
      'phase', v_drop.phase,
      'variant_index', v_drop.variant_index,
      'released_at', v_drop.released_at,
      'submitted_output', v_drop.submitted_output,
      'ops_count', v_drop.ops_count,
      'output_passed', v_drop.output_passed,
      'submitted_at', v_drop.submitted_at,
      'elapsed_seconds', v_drop.elapsed_seconds,
      'live_change_task', v_drop.live_change_task,
      'live_change_status', v_drop.live_change_status,
      'presentation_score', v_drop.presentation_score,
      'presentation_passed', v_drop.presentation_passed,
      'teacher_note', v_drop.teacher_note,
      'scored_at', v_drop.scored_at
    ),
    'grade', v_grade
  );
end;
$$;

revoke all on function public.teacher_score_data_drop(uuid, text, text, numeric, boolean, text) from public, anon, authenticated;
grant execute on function public.teacher_score_data_drop(uuid, text, text, numeric, boolean, text) to authenticated;

-- 14n) teacher_get_project_grid (teacher-only; complete Student x Project Steps grid, open demos & live data drops)
create or replace function public.teacher_get_project_grid(
  p_class_id uuid
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_now timestamptz := now();
  v_class record;
  v_pol jsonb;
  v_cal jsonb;
  v_sched jsonb;
  v_has_cal boolean;
  v_projects jsonb := '[]'::jsonb;
  v_canonical_steps jsonb := '[]'::jsonb;
  v_first_steps_meta jsonb := '[]'::jsonb;
  v_students jsonb := '[]'::jsonb;
  v_open_draws jsonb := '[]'::jsonb;
  v_recent_drops jsonb := '[]'::jsonb;
  v_stu record;
  v_assign record;
  v_has_assign boolean;
  v_steps_by_id jsonb;
  v_step jsonb;
  v_step_id text;
  v_due_info jsonb;
  v_due_at timestamptz;
  v_sub record;
  v_has_sub boolean;
  v_step_status text;
  v_demos jsonb;
  v_demo_count integer;
  v_demo_drawn_total integer;
  v_demo_avg numeric;
  v_midterm_drop jsonb;
  v_final_drop jsonb;
  v_all_drops jsonb;
  v_grade jsonb;
begin
  if auth.uid() is null or not private.is_teacher() then
    raise exception 'Teacher access required';
  end if;

  select id, course_id, course_key, display_name, calendar, project_policy
  into v_class
  from public.classes
  where id = p_class_id;

  if not found then
    return jsonb_build_object('ok', false, 'error', 'Class not found.');
  end if;

  v_pol := private.normalize_project_policy(v_class.project_policy);
  v_cal := private.normalize_class_calendar(v_class.calendar);
  v_has_cal := (nullif(v_cal ->> 'term_start', '') is not null);
  v_sched := public.compute_class_calendar_schedule(v_cal, v_now);

  select coalesce(
    jsonb_agg(
      jsonb_build_object(
        'project_slug', pd.project_slug,
        'project_number', pd.project_number,
        'title', pd.title,
        'summary', pd.summary,
        'steps_meta', pd.steps_meta,
        'assigned_count', coalesce((
          select count(*)::integer
          from public.project_assignments pa
          join public.class_memberships cm
            on cm.class_id = pa.class_id and cm.student_id = pa.student_id and cm.active = true and cm.role = 'student'
          where pa.class_id = p_class_id and pa.project_slug = pd.project_slug
        ), 0)
      )
      order by pd.project_number asc, pd.project_slug asc
    ),
    '[]'::jsonb
  )
  into v_projects
  from public.project_definitions pd
  where pd.course_id = v_class.course_id;

  select pd.steps_meta
  into v_first_steps_meta
  from public.project_definitions pd
  where pd.course_id = v_class.course_id
  order by pd.project_number asc, pd.project_slug asc
  limit 1;

  if v_first_steps_meta is not null and jsonb_typeof(v_first_steps_meta) = 'array' then
    for v_step in
      select e from jsonb_array_elements(v_first_steps_meta) as e
      order by coalesce((e ->> 'order_idx')::integer, 0) asc, coalesce(e ->> 'step_id', '') asc
    loop
      v_due_info := private.project_step_due_info(
        v_sched,
        case when coalesce(v_step ->> 'due_week', '') ~ '^\d+$' then (v_step ->> 'due_week')::integer else null end,
        case when coalesce(v_step ->> 'week', '') ~ '^\d+$' then (v_step ->> 'week')::integer else null end
      );
      v_canonical_steps := v_canonical_steps || jsonb_build_array(
        jsonb_build_object(
          'step_id', v_step ->> 'step_id',
          'label', coalesce(v_step ->> 'label', v_step ->> 'step_id'),
          'week', case when coalesce(v_step ->> 'week', '') ~ '^\d+$' then (v_step ->> 'week')::integer else null end,
          'due_week', case when coalesce(v_step ->> 'due_week', '') ~ '^\d+$' then (v_step ->> 'due_week')::integer else null end,
          'order_idx', case when coalesce(v_step ->> 'order_idx', '') ~ '^\d+$' then (v_step ->> 'order_idx')::integer else 0 end,
          'due_date', nullif(v_due_info ->> 'due_date', ''),
          'due_at', case when nullif(v_due_info ->> 'due_at', '') is not null then (v_due_info ->> 'due_at')::timestamptz else null end
        )
      );
    end loop;
  end if;

  for v_stu in
    select s.id as student_id, s.student_no, s.full_name
    from public.class_memberships cm
    join public.students s on s.id = cm.student_id
    where cm.class_id = p_class_id
      and cm.active = true
      and cm.role = 'student'
      and (s.auth_user_id is null or not exists (select 1 from public.user_roles ur where ur.user_id = s.auth_user_id and ur.role = 'teacher'))
    order by lower(coalesce(s.full_name, '')) asc, coalesce(s.student_no, '') asc, s.id asc
  loop
    v_grade := private.recompute_student_project_grade(v_stu.student_id, p_class_id);

    select
      pa.id, pa.project_slug, pa.variant_index, pa.assigned_at,
      pd.project_number, pd.title as project_title, pd.steps_meta
    into v_assign
    from public.project_assignments pa
    join public.project_definitions pd
      on pd.course_id = pa.course_id and pd.project_slug = pa.project_slug
    where pa.class_id = p_class_id
      and pa.student_id = v_stu.student_id;
    v_has_assign := found;

    v_steps_by_id := '{}'::jsonb;
    if v_has_assign and jsonb_typeof(v_assign.steps_meta) = 'array' then
      for v_step in
        select e from jsonb_array_elements(v_assign.steps_meta) as e
        order by coalesce((e ->> 'order_idx')::integer, 0) asc, coalesce(e ->> 'step_id', '') asc
      loop
        v_step_id := nullif(btrim(coalesce(v_step ->> 'step_id', '')), '');
        if v_step_id is null then continue; end if;

        v_due_info := private.project_step_due_info(
          v_sched,
          case when coalesce(v_step ->> 'due_week', '') ~ '^\d+$' then (v_step ->> 'due_week')::integer else null end,
          case when coalesce(v_step ->> 'week', '') ~ '^\d+$' then (v_step ->> 'week')::integer else null end
        );
        v_due_at := case when nullif(v_due_info ->> 'due_at', '') is not null then (v_due_info ->> 'due_at')::timestamptz else null end;

        select * into v_sub
        from public.project_step_submissions ps
        where ps.student_id = v_stu.student_id
          and ps.class_id = p_class_id
          and ps.step_id = v_step_id
          and ps.project_slug = v_assign.project_slug;
        v_has_sub := found;

        if v_has_sub and v_sub.passed_on_time then
          v_step_status := 'on_time';
        elsif v_has_sub and v_sub.passed then
          v_step_status := 'late';
        elsif v_has_sub then
          v_step_status := 'failed';
        elsif v_due_at is not null and v_due_at < v_now then
          v_step_status := 'missing';
        else
          v_step_status := 'not_started';
        end if;

        v_steps_by_id := v_steps_by_id || jsonb_build_object(
          v_step_id,
          jsonb_build_object(
            'step_id', v_step_id,
            'label', coalesce(v_step ->> 'label', v_step_id),
            'week', case when coalesce(v_step ->> 'week', '') ~ '^\d+$' then (v_step ->> 'week')::integer else null end,
            'due_week', case when coalesce(v_step ->> 'due_week', '') ~ '^\d+$' then (v_step ->> 'due_week')::integer else null end,
            'order_idx', case when coalesce(v_step ->> 'order_idx', '') ~ '^\d+$' then (v_step ->> 'order_idx')::integer else 0 end,
            'status', v_step_status,
            'passed', case when v_has_sub then v_sub.passed else false end,
            'passed_on_time', case when v_has_sub then v_sub.passed_on_time else false end,
            'is_late', case when v_has_sub then v_sub.is_late else false end,
            'due_date', nullif(v_due_info ->> 'due_date', ''),
            'due_at', coalesce(case when v_has_sub then v_sub.due_at else null end, v_due_at),
            'raw_score', case when v_has_sub then v_sub.raw_score else 0 end,
            'effective_score', case when v_has_sub then v_sub.effective_score else 0 end,
            'attempt_count', case when v_has_sub then v_sub.attempt_count else 0 end,
            'ops_count', case when v_has_sub then v_sub.ops_count else null end,
            'first_submitted_at', case when v_has_sub then v_sub.first_submitted_at else null end,
            'last_submitted_at', case when v_has_sub then v_sub.last_submitted_at else null end
          )
        );
      end loop;
    end if;

    select
      coalesce(jsonb_agg(
        jsonb_build_object(
          'id', dd.id,
          'draw_id', dd.id,
          'week', dd.week,
          'session_label', dd.session_label,
          'status', dd.status,
          'score', dd.score,
          'note', dd.note,
          'drawn_at', dd.drawn_at,
          'scored_at', dd.scored_at
        )
        order by dd.drawn_at desc
      ), '[]'::jsonb),
      count(*) filter (where dd.status = 'scored' and dd.score is not null)::integer,
      count(*) filter (where dd.status in ('drawn', 'scored'))::integer,
      case when count(*) filter (where dd.status = 'scored' and dd.score is not null) > 0
           then round(avg(dd.score::numeric) filter (where dd.status = 'scored' and dd.score is not null), 2)
           else null end
    into v_demos, v_demo_count, v_demo_drawn_total, v_demo_avg
    from public.project_demo_draws dd
    where dd.class_id = p_class_id
      and dd.student_id = v_stu.student_id;

    select jsonb_build_object(
      'id', pdd.id, 'drop_id', pdd.id, 'phase', pdd.phase, 'project_slug', pdd.project_slug,
      'step_id', pdd.step_id, 'variant_index', pdd.variant_index, 'released_at', pdd.released_at,
      'submitted_output', pdd.submitted_output, 'ops_count', pdd.ops_count, 'output_passed', pdd.output_passed,
      'submitted_at', pdd.submitted_at, 'elapsed_seconds', pdd.elapsed_seconds,
      'live_change_task', pdd.live_change_task, 'live_change_status', pdd.live_change_status,
      'presentation_score', pdd.presentation_score, 'presentation_passed', pdd.presentation_passed,
      'teacher_note', pdd.teacher_note, 'scored_at', pdd.scored_at
    )
    into v_midterm_drop
    from public.project_data_drops pdd
    where pdd.class_id = p_class_id and pdd.student_id = v_stu.student_id and pdd.phase = 'midterm'
    order by pdd.released_at desc
    limit 1;

    select jsonb_build_object(
      'id', pdd.id, 'drop_id', pdd.id, 'phase', pdd.phase, 'project_slug', pdd.project_slug,
      'step_id', pdd.step_id, 'variant_index', pdd.variant_index, 'released_at', pdd.released_at,
      'submitted_output', pdd.submitted_output, 'ops_count', pdd.ops_count, 'output_passed', pdd.output_passed,
      'submitted_at', pdd.submitted_at, 'elapsed_seconds', pdd.elapsed_seconds,
      'live_change_task', pdd.live_change_task, 'live_change_status', pdd.live_change_status,
      'presentation_score', pdd.presentation_score, 'presentation_passed', pdd.presentation_passed,
      'teacher_note', pdd.teacher_note, 'scored_at', pdd.scored_at
    )
    into v_final_drop
    from public.project_data_drops pdd
    where pdd.class_id = p_class_id and pdd.student_id = v_stu.student_id and pdd.phase = 'final'
    order by pdd.released_at desc
    limit 1;

    select coalesce(jsonb_agg(
      jsonb_build_object(
        'id', pdd.id, 'drop_id', pdd.id, 'phase', pdd.phase, 'project_slug', pdd.project_slug,
        'step_id', pdd.step_id, 'variant_index', pdd.variant_index, 'released_at', pdd.released_at,
        'submitted_output', pdd.submitted_output, 'ops_count', pdd.ops_count, 'output_passed', pdd.output_passed,
        'submitted_at', pdd.submitted_at, 'elapsed_seconds', pdd.elapsed_seconds,
        'live_change_task', pdd.live_change_task, 'live_change_status', pdd.live_change_status,
        'presentation_score', pdd.presentation_score, 'presentation_passed', pdd.presentation_passed,
        'teacher_note', pdd.teacher_note, 'scored_at', pdd.scored_at
      )
      order by pdd.released_at desc
    ), '[]'::jsonb)
    into v_all_drops
    from public.project_data_drops pdd
    where pdd.class_id = p_class_id and pdd.student_id = v_stu.student_id;

    v_students := v_students || jsonb_build_array(
      jsonb_build_object(
        'student_id', v_stu.student_id,
        'student_no', v_stu.student_no,
        'full_name', v_stu.full_name,
        'assignment', case when v_has_assign then jsonb_build_object(
          'id', v_assign.id,
          'project_slug', v_assign.project_slug,
          'project_number', v_assign.project_number,
          'project_title', v_assign.project_title,
          'variant_index', v_assign.variant_index,
          'assigned_at', v_assign.assigned_at
        ) else null end,
        'steps_by_id', v_steps_by_id,
        'demos', v_demos,
        'demo_count', v_demo_count,
        'demo_drawn_total', v_demo_drawn_total,
        'demo_avg', v_demo_avg,
        'midterm_drop', v_midterm_drop,
        'final_drop', v_final_drop,
        'data_drops', v_all_drops,
        'grade', v_grade
      )
    );
  end loop;

  -- Open (unscored) demo draws for active live class session
  select coalesce(
    jsonb_agg(
      jsonb_build_object(
        'id', od.id,
        'draw_id', od.id,
        'class_id', od.class_id,
        'student_id', od.student_id,
        'student_no', od.student_no,
        'full_name', od.full_name,
        'project_slug', od.project_slug,
        'project_number', od.project_number,
        'project_title', od.project_title,
        'variant_index', od.variant_index,
        'previous_demo_count', od.prev_count,
        'week', od.week,
        'session_label', od.session_label,
        'status', od.status,
        'score', od.score,
        'note', od.note,
        'drawn_at', od.drawn_at
      )
      order by od.drawn_at asc, od.id asc
    ),
    '[]'::jsonb
  )
  into v_open_draws
  from (
    select
      dd.id, dd.class_id, dd.student_id, dd.week, dd.session_label, dd.status, dd.score, dd.note, dd.drawn_at,
      s.student_no, s.full_name,
      pa.project_slug, pd.project_number, pd.title as project_title, pa.variant_index,
      coalesce((
        select count(*)::integer
        from public.project_demo_draws dd2
        where dd2.class_id = dd.class_id
          and dd2.student_id = dd.student_id
          and dd2.status = 'scored'
      ), 0) as prev_count
    from public.project_demo_draws dd
    join public.students s on s.id = dd.student_id
    left join public.project_assignments pa
      on pa.class_id = dd.class_id and pa.student_id = dd.student_id
    left join public.project_definitions pd
      on pd.course_id = pa.course_id and pd.project_slug = pa.project_slug
    where dd.class_id = p_class_id
      and dd.status = 'drawn'
  ) od;

  -- Recent live data drops across this class
  select coalesce(
    jsonb_agg(
      jsonb_build_object(
        'id', rd.id,
        'drop_id', rd.id,
        'class_id', rd.class_id,
        'course_id', rd.course_id,
        'student_id', rd.student_id,
        'student_no', rd.student_no,
        'full_name', rd.full_name,
        'project_slug', rd.project_slug,
        'project_number', rd.project_number,
        'project_title', rd.project_title,
        'step_id', rd.step_id,
        'phase', rd.phase,
        'variant_index', rd.variant_index,
        'released_at', rd.released_at,
        'submitted_output', rd.submitted_output,
        'ops_count', rd.ops_count,
        'output_passed', rd.output_passed,
        'submitted_at', rd.submitted_at,
        'elapsed_seconds', rd.elapsed_seconds,
        'live_change_task', rd.live_change_task,
        'live_change_status', rd.live_change_status,
        'presentation_score', rd.presentation_score,
        'presentation_passed', rd.presentation_passed,
        'teacher_note', rd.teacher_note,
        'scored_at', rd.scored_at
      )
      order by rd.released_at desc, rd.id desc
    ),
    '[]'::jsonb
  )
  into v_recent_drops
  from (
    select
      pdd.*,
      s.student_no, s.full_name,
      pd.project_number, pd.title as project_title
    from public.project_data_drops pdd
    join public.students s on s.id = pdd.student_id
    left join public.project_definitions pd
      on pd.course_id = pdd.course_id and pd.project_slug = pdd.project_slug
    where pdd.class_id = p_class_id
    order by pdd.released_at desc
    limit 100
  ) rd;

  return jsonb_build_object(
    'ok', true,
    'class_id', v_class.id,
    'course_id', v_class.course_id,
    'course_key', v_class.course_key,
    'display_name', v_class.display_name,
    'policy', v_pol,
    'has_calendar', v_has_cal,
    'steps', v_canonical_steps,
    'projects', v_projects,
    'students', v_students,
    'open_draws', v_open_draws,
    'recent_drops', v_recent_drops
  );
end;
$$;

revoke all on function public.teacher_get_project_grid(uuid) from public, anon, authenticated;
grant execute on function public.teacher_get_project_grid(uuid) to authenticated;

-- 14o) get_my_project_status (student + teacher demo; strictly OWN project, OWN demos, OWN data drops WITHOUT expected_output!)
create or replace function public.get_my_project_status(
  p_course_id text,
  p_class_id uuid default null,
  p_guest_token text default null
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_now timestamptz := now();
  v_caller record;
  v_access record;
  v_cid text;
  v_class record;
  v_has_class boolean := false;
  v_pol jsonb;
  v_cal jsonb;
  v_sched jsonb;
  v_assign public.project_assignments%rowtype;
  v_has_assign boolean := false;
  v_def public.project_definitions%rowtype;
  v_has_def boolean := false;
  v_steps jsonb := '[]'::jsonb;
  v_step jsonb;
  v_step_id text;
  v_due_info jsonb;
  v_due_at timestamptz;
  v_sub record;
  v_has_sub boolean;
  v_step_status text;
  v_demos jsonb := '[]'::jsonb;
  v_drops jsonb := '[]'::jsonb;
  v_grade jsonb := null;
  v_catalog jsonb := '[]'::jsonb;
begin
  select * into v_caller from private.resolve_caller_student(p_guest_token);
  v_cid := lower(btrim(coalesce(nullif(p_course_id, ''), v_caller.token_course_id, 'cp2')));

  -- Teacher demo mode preview
  if v_caller.is_teacher then
    if p_class_id is not null then
      select id, course_id, display_name, calendar, project_policy
      into v_class from public.classes where id = p_class_id and active = true;
      v_has_class := found;
    else
      select id, course_id, display_name, calendar, project_policy
      into v_class from public.classes where course_id = v_cid and active = true order by created_at asc limit 1;
      v_has_class := found;
    end if;

    v_pol := private.normalize_project_policy(case when v_has_class then v_class.project_policy else '{}'::jsonb end);

    select coalesce(
      jsonb_agg(
        jsonb_build_object(
          'project_slug', pd.project_slug,
          'project_number', pd.project_number,
          'title', pd.title,
          'summary', pd.summary,
          'steps_meta', pd.steps_meta
        )
        order by pd.project_number asc, pd.project_slug asc
      ),
      '[]'::jsonb
    )
    into v_catalog
    from public.project_definitions pd
    where pd.course_id = v_cid;

    return jsonb_build_object(
      'ok', true,
      'demo', true,
      'course_id', v_cid,
      'class_id', case when v_has_class then v_class.id else null end,
      'display_name', case when v_has_class then v_class.display_name else '' end,
      'is_review', false,
      'policy', v_pol,
      'assigned', false,
      'assignment', null,
      'project', null,
      'steps', '[]'::jsonb,
      'demos', '[]'::jsonb,
      'data_drops', '[]'::jsonb,
      'grade', null,
      'catalog', v_catalog
    );
  end if;

  if v_caller.student_id is null then
    return jsonb_build_object('ok', false, 'code', 'CLASS_REQUIRED', 'error', 'Class pass is invalid or expired.');
  end if;

  select * into v_access from private.student_has_course_access(v_caller.student_id, v_cid);
  if not coalesce(v_access.allowed, false) then
    return jsonb_build_object('ok', false, 'code', 'COURSE_ACCESS_DENIED', 'error', 'You do not have access to this course.');
  end if;

  -- Review-only access: NO graded project!
  if coalesce(v_access.is_review, false) then
    return jsonb_build_object(
      'ok', true,
      'course_id', v_cid,
      'class_id', null,
      'display_name', '',
      'is_review', true,
      'policy', null,
      'assigned', false,
      'assignment', null,
      'project', null,
      'steps', '[]'::jsonb,
      'demos', '[]'::jsonb,
      'data_drops', '[]'::jsonb,
      'grade', null,
      'message', 'Term projects are only for students enrolled in this course.'
    );
  end if;

  -- Resolve enrolled class
  if p_class_id is not null then
    select c.id, c.course_id, c.display_name, c.calendar, c.project_policy
    into v_class
    from public.classes c
    join public.class_memberships cm on cm.class_id = c.id
    where c.id = p_class_id
      and c.course_id = v_cid
      and c.active = true
      and cm.student_id = v_caller.student_id
      and cm.active = true
    limit 1;
    v_has_class := found;
  end if;

  if not v_has_class then
    select c.id, c.course_id, c.display_name, c.calendar, c.project_policy
    into v_class
    from public.classes c
    where c.id = v_access.class_id and c.active = true
    limit 1;
    v_has_class := found;
  end if;

  if not v_has_class then
    return jsonb_build_object('ok', false, 'code', 'CLASS_NOT_FOUND', 'error', 'Active class not found.');
  end if;

  v_pol := private.normalize_project_policy(v_class.project_policy);
  v_cal := private.normalize_class_calendar(v_class.calendar);
  v_sched := public.compute_class_calendar_schedule(v_cal, v_now);

  -- Fresh server-computed project grade
  v_grade := private.recompute_student_project_grade(v_caller.student_id, v_class.id);

  select * into v_assign
  from public.project_assignments pa
  where pa.student_id = v_caller.student_id
    and pa.class_id = v_class.id;
  v_has_assign := found;

  if v_has_assign then
    select * into v_def
    from public.project_definitions pd
    where pd.course_id = v_assign.course_id
      and pd.project_slug = v_assign.project_slug;
    v_has_def := found;
  end if;

  if v_has_assign and v_has_def and jsonb_typeof(v_def.steps_meta) = 'array' then
    for v_step in
      select e from jsonb_array_elements(v_def.steps_meta) as e
      order by coalesce((e ->> 'order_idx')::integer, 0) asc, coalesce(e ->> 'step_id', '') asc
    loop
      v_step_id := nullif(btrim(coalesce(v_step ->> 'step_id', '')), '');
      if v_step_id is null then continue; end if;

      v_due_info := private.project_step_due_info(
        v_sched,
        case when coalesce(v_step ->> 'due_week', '') ~ '^\d+$' then (v_step ->> 'due_week')::integer else null end,
        case when coalesce(v_step ->> 'week', '') ~ '^\d+$' then (v_step ->> 'week')::integer else null end
      );
      v_due_at := case when nullif(v_due_info ->> 'due_at', '') is not null then (v_due_info ->> 'due_at')::timestamptz else null end;

      select * into v_sub
      from public.project_step_submissions ps
      where ps.student_id = v_caller.student_id
        and ps.class_id = v_class.id
        and ps.step_id = v_step_id
        and ps.project_slug = v_assign.project_slug;
      v_has_sub := found;

      if v_has_sub and v_sub.passed_on_time then
        v_step_status := 'on_time';
      elsif v_has_sub and v_sub.passed then
        v_step_status := 'late';
      elsif v_has_sub then
        v_step_status := 'failed';
      elsif v_due_at is not null and v_due_at < v_now then
        v_step_status := 'missing';
      else
        v_step_status := 'not_started';
      end if;

      v_steps := v_steps || jsonb_build_array(
        jsonb_build_object(
          'step_id', v_step_id,
          'label', coalesce(v_step ->> 'label', v_step_id),
          'week', case when coalesce(v_step ->> 'week', '') ~ '^\d+$' then (v_step ->> 'week')::integer else null end,
          'due_week', case when coalesce(v_step ->> 'due_week', '') ~ '^\d+$' then (v_step ->> 'due_week')::integer else null end,
          'order_idx', case when coalesce(v_step ->> 'order_idx', '') ~ '^\d+$' then (v_step ->> 'order_idx')::integer else 0 end,
          'due_date', nullif(v_due_info ->> 'due_date', ''),
          'due_at', coalesce(case when v_has_sub then v_sub.due_at else null end, v_due_at),
          'status', v_step_status,
          'passed', case when v_has_sub then v_sub.passed else false end,
          'passed_on_time', case when v_has_sub then v_sub.passed_on_time else false end,
          'is_late', case when v_has_sub then v_sub.is_late else false end,
          'raw_score', case when v_has_sub then v_sub.raw_score else 0 end,
          'effective_score', case when v_has_sub then v_sub.effective_score else 0 end,
          'attempt_count', case when v_has_sub then v_sub.attempt_count else 0 end,
          'ops_count', case when v_has_sub then v_sub.ops_count else null end,
          'first_submitted_at', case when v_has_sub then v_sub.first_submitted_at else null end,
          'last_submitted_at', case when v_has_sub then v_sub.last_submitted_at else null end
        )
      );
    end loop;
  end if;

  -- Strictly THIS student's OWN scored demos ONLY!
  select coalesce(
    jsonb_agg(
      jsonb_build_object(
        'id', dd.id,
        'week', dd.week,
        'session_label', dd.session_label,
        'score', dd.score,
        'note', dd.note,
        'drawn_at', dd.drawn_at,
        'scored_at', dd.scored_at
      )
      order by dd.scored_at desc, dd.drawn_at desc
    ),
    '[]'::jsonb
  )
  into v_demos
  from public.project_demo_draws dd
  where dd.class_id = v_class.id
    and dd.student_id = v_caller.student_id
    and dd.status = 'scored';

  -- Strictly THIS student's OWN released data drops with dataset_payload ONLY (NEVER expected_output or fault_summary!)
  select coalesce(
    jsonb_agg(
      jsonb_build_object(
        'id', pdd.id,
        'drop_id', pdd.id,
        'phase', pdd.phase,
        'project_slug', pdd.project_slug,
        'step_id', pdd.step_id,
        'variant_index', pdd.variant_index,
        'released_at', pdd.released_at,
        'dataset_payload', v.dataset_payload,
        'submitted_output', pdd.submitted_output,
        'ops_count', pdd.ops_count,
        'output_passed', pdd.output_passed,
        'submitted_at', pdd.submitted_at,
        'elapsed_seconds', pdd.elapsed_seconds,
        'live_change_task', pdd.live_change_task,
        'live_change_status', pdd.live_change_status,
        'presentation_score', pdd.presentation_score,
        'presentation_passed', pdd.presentation_passed,
        'teacher_note', pdd.teacher_note,
        'scored_at', pdd.scored_at
      )
      order by pdd.released_at desc
    ),
    '[]'::jsonb
  )
  into v_drops
  from public.project_data_drops pdd
  left join lateral (
    select psv.dataset_payload
    from public.project_step_variants psv
    where psv.course_id = pdd.course_id
      and psv.project_slug = pdd.project_slug
      and psv.variant_index = pdd.variant_index
      and (pdd.step_id is null or psv.step_id = pdd.step_id)
    order by psv.is_data_drop desc
    limit 1
  ) v on true
  where pdd.class_id = v_class.id
    and pdd.student_id = v_caller.student_id;

  return jsonb_build_object(
    'ok', true,
    'course_id', v_cid,
    'class_id', v_class.id,
    'display_name', v_class.display_name,
    'is_review', false,
    'policy', v_pol,
    'assigned', v_has_assign,
    'assignment', case when v_has_assign and v_has_def then jsonb_build_object(
      'project_slug', v_assign.project_slug,
      'project_number', v_def.project_number,
      'title', v_def.title,
      'summary', v_def.summary,
      'variant_index', v_assign.variant_index,
      'assigned_at', v_assign.assigned_at
    ) else null end,
    'project', case when v_has_assign and v_has_def then jsonb_build_object(
      'project_slug', v_def.project_slug,
      'project_number', v_def.project_number,
      'title', v_def.title,
      'summary', v_def.summary,
      'steps_meta', v_def.steps_meta
    ) else null end,
    'steps', v_steps,
    'demos', v_demos,
    'data_drops', v_drops,
    'grade', v_grade
  );
end;
$$;

revoke all on function public.get_my_project_status(text, uuid, text) from public, anon, authenticated;
grant execute on function public.get_my_project_status(text, uuid, text) to anon, authenticated;

-- 14p) get_project_step_dataset (student-only; returns ONLY student's fixed variant dataset_payload — NEVER expected_output!)
create or replace function public.get_project_step_dataset(
  p_class_id uuid,
  p_step_id text,
  p_guest_token text default null
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_caller record;
  v_step_id text;
  v_assign public.project_assignments%rowtype;
  v_dataset jsonb;
begin
  select * into v_caller from private.resolve_caller_student(p_guest_token);

  if v_caller.is_teacher then
    return jsonb_build_object(
      'ok', false,
      'code', 'TEACHER_DEMO_NO_VARIANT',
      'error', 'Teacher Demo mode uses the public practice sample.'
    );
  end if;

  if v_caller.student_id is null then
    return jsonb_build_object('ok', false, 'code', 'CLASS_REQUIRED', 'error', 'Class pass is invalid or expired.');
  end if;

  if p_class_id is null or not exists (
    select 1
    from public.class_memberships cm
    join public.classes c on c.id = cm.class_id
    where cm.class_id = p_class_id
      and cm.student_id = v_caller.student_id
      and cm.active = true
      and c.active = true
  ) then
    return jsonb_build_object('ok', false, 'code', 'ENROLLMENT_REQUIRED', 'error', 'You must be enrolled in this class to load a project dataset.');
  end if;

  v_step_id := nullif(btrim(coalesce(p_step_id, '')), '');
  if v_step_id is null then
    return jsonb_build_object('ok', false, 'code', 'INVALID_STEP', 'error', 'Step ID is required.');
  end if;

  select * into v_assign
  from public.project_assignments pa
  where pa.class_id = p_class_id
    and pa.student_id = v_caller.student_id;

  if not found then
    return jsonb_build_object('ok', false, 'code', 'PROJECT_NOT_ASSIGNED', 'error', 'No project has been assigned to you in this class yet.');
  end if;

  select v.dataset_payload
  into v_dataset
  from public.project_step_variants v
  where v.course_id = v_assign.course_id
    and v.project_slug = v_assign.project_slug
    and v.step_id = v_step_id
    and v.variant_index = v_assign.variant_index
    and v.is_data_drop = false;

  if not found then
    return jsonb_build_object('ok', false, 'code', 'VARIANT_NOT_FOUND', 'error', 'Dataset variant not found for this step.');
  end if;

  return jsonb_build_object(
    'ok', true,
    'class_id', p_class_id,
    'course_id', v_assign.course_id,
    'project_slug', v_assign.project_slug,
    'step_id', v_step_id,
    'variant_index', v_assign.variant_index,
    'dataset_payload', v_dataset
  );
end;
$$;

revoke all on function public.get_project_step_dataset(uuid, text, text) from public, anon, authenticated;
grant execute on function public.get_project_step_dataset(uuid, text, text) to anon, authenticated;

-- 14q) submit_project_step (student-only; server clock now() ONLY; server-grades against expected_output, records late/done, recomputes grade)
create or replace function public.submit_project_step(
  p_class_id uuid,
  p_step_id text,
  p_output jsonb,
  p_ops integer default null,
  p_guest_token text default null
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_now timestamptz := now();
  v_caller record;
  v_rl_bucket text;
  v_class record;
  v_step_id text;
  v_assign public.project_assignments%rowtype;
  v_def public.project_definitions%rowtype;
  v_step_meta jsonb := null;
  v_variant record;
  v_pol jsonb;
  v_late_pct numeric;
  v_cal jsonb;
  v_sched jsonb;
  v_due_info jsonb;
  v_due_at timestamptz := null;
  v_eval jsonb;
  v_now_passed boolean;
  v_is_late_now boolean;
  v_prev public.project_step_submissions%rowtype;
  v_has_prev boolean := false;
  v_same_proj boolean := false;
  v_new_passed_on_time boolean;
  v_new_passed boolean;
  v_new_is_late boolean;
  v_new_raw numeric;
  v_new_eff numeric;
  v_new_ops integer;
  v_row public.project_step_submissions%rowtype;
  v_grade jsonb;
  v_status text;
begin
  select * into v_caller from private.resolve_caller_student(p_guest_token);

  if v_caller.is_teacher then
    return jsonb_build_object(
      'ok', false,
      'code', 'TEACHER_DEMO_READONLY',
      'error', 'Teacher Demo mode does not record student project submissions.'
    );
  end if;

  if v_caller.student_id is null then
    return jsonb_build_object('ok', false, 'code', 'CLASS_REQUIRED', 'error', 'Class pass is invalid or expired.');
  end if;

  v_rl_bucket := 'proj_step:stu:' || v_caller.student_id::text;
  if not private.check_rpc_rate_limit(v_rl_bucket, 60, 60, 30) then
    return jsonb_build_object(
      'ok', false,
      'code', 'RATE_LIMITED',
      'error', 'Too many project submissions. Please wait a moment.',
      'retry_after_sec', private.rpc_rate_limit_retry_after(v_rl_bucket)
    );
  end if;

  select c.id, c.course_id, c.calendar, c.project_policy
  into v_class
  from public.classes c
  join public.class_memberships cm on cm.class_id = c.id
  where c.id = p_class_id
    and c.active = true
    and cm.student_id = v_caller.student_id
    and cm.active = true
  limit 1;

  if not found then
    return jsonb_build_object('ok', false, 'code', 'ENROLLMENT_REQUIRED', 'error', 'You must be enrolled in this class to submit project steps.');
  end if;

  v_step_id := nullif(btrim(coalesce(p_step_id, '')), '');
  if v_step_id is null then
    return jsonb_build_object('ok', false, 'code', 'INVALID_STEP', 'error', 'Step ID is required.');
  end if;

  if p_output is null then
    return jsonb_build_object('ok', false, 'code', 'INVALID_OUTPUT', 'error', 'Submitted output JSON is required.');
  end if;

  if pg_catalog.pg_column_size(p_output) > 65536 then
    return jsonb_build_object('ok', false, 'code', 'PAYLOAD_TOO_LARGE', 'error', 'Submitted output exceeds maximum size (64 KB).');
  end if;

  select * into v_assign
  from public.project_assignments pa
  where pa.class_id = p_class_id
    and pa.student_id = v_caller.student_id;

  if not found then
    return jsonb_build_object('ok', false, 'code', 'PROJECT_NOT_ASSIGNED', 'error', 'No project has been assigned to you in this class yet.');
  end if;

  select * into v_def
  from public.project_definitions pd
  where pd.course_id = v_assign.course_id
    and pd.project_slug = v_assign.project_slug;

  select v.expected_output
  into v_variant
  from public.project_step_variants v
  where v.course_id = v_assign.course_id
    and v.project_slug = v_assign.project_slug
    and v.step_id = v_step_id
    and v.variant_index = v_assign.variant_index
    and v.is_data_drop = false;

  if not found then
    return jsonb_build_object('ok', false, 'code', 'VARIANT_NOT_FOUND', 'error', 'Project step variant not found.');
  end if;

  -- Compute step deadline from class calendar using server clock now() ONLY
  v_pol := private.normalize_project_policy(v_class.project_policy);
  v_late_pct := (v_pol ->> 'late_step_score_pct')::numeric;
  v_cal := private.normalize_class_calendar(v_class.calendar);
  v_sched := public.compute_class_calendar_schedule(v_cal, v_now);

  if v_def.steps_meta is not null and jsonb_typeof(v_def.steps_meta) = 'array' then
    select e into v_step_meta
    from jsonb_array_elements(v_def.steps_meta) as e
    where e ->> 'step_id' = v_step_id
    limit 1;
  end if;

  if v_step_meta is not null then
    v_due_info := private.project_step_due_info(
      v_sched,
      case when coalesce(v_step_meta ->> 'due_week', '') ~ '^\d+$' then (v_step_meta ->> 'due_week')::integer else null end,
      case when coalesce(v_step_meta ->> 'week', '') ~ '^\d+$' then (v_step_meta ->> 'week')::integer else null end
    );
    v_due_at := case when nullif(v_due_info ->> 'due_at', '') is not null then (v_due_info ->> 'due_at')::timestamptz else null end;
  end if;

  -- Grade strictly on server against private expected_output
  v_eval := private.grade_project_output(p_output, v_variant.expected_output);
  v_now_passed := coalesce((v_eval ->> 'passed')::boolean, false);
  v_is_late_now := (v_due_at is not null and v_now > v_due_at);
  v_new_ops := case when p_ops is not null and p_ops >= 0 then p_ops else null end;

  select * into v_prev
  from public.project_step_submissions ps
  where ps.student_id = v_caller.student_id
    and ps.class_id = p_class_id
    and ps.step_id = v_step_id
  for update;
  v_has_prev := found;
  v_same_proj := (v_has_prev and v_prev.project_slug = v_assign.project_slug and v_prev.variant_index = v_assign.variant_index);

  -- Preserve earlier on-time pass if student resubmits later!
  v_new_passed_on_time := (v_same_proj and v_prev.passed_on_time) or (v_now_passed and not v_is_late_now);
  v_new_passed := (v_same_proj and v_prev.passed) or v_now_passed;
  v_new_is_late := case
    when v_new_passed_on_time then false
    when v_new_passed then true
    else v_is_late_now
  end;
  v_new_raw := case when v_new_passed then 100::numeric else 0::numeric end;
  v_new_eff := case
    when v_new_passed_on_time then 100::numeric
    when v_new_passed then v_late_pct
    else 0::numeric
  end;

  insert into public.project_step_submissions (
    student_id, class_id, course_id, project_slug, step_id, variant_index,
    submitted_output, ops_count, passed, passed_on_time, is_late, due_at,
    raw_score, effective_score, attempt_count, first_submitted_at, last_submitted_at, first_passed_at
  )
  values (
    v_caller.student_id, p_class_id, v_assign.course_id, v_assign.project_slug, v_step_id, v_assign.variant_index,
    p_output, v_new_ops, v_new_passed, v_new_passed_on_time, v_new_is_late, v_due_at,
    v_new_raw, v_new_eff, 1, v_now, v_now, case when v_now_passed then v_now else null end
  )
  on conflict (student_id, class_id, step_id) do update set
    course_id = excluded.course_id,
    project_slug = excluded.project_slug,
    variant_index = excluded.variant_index,
    submitted_output = excluded.submitted_output,
    ops_count = coalesce(excluded.ops_count, case when v_same_proj then public.project_step_submissions.ops_count else null end),
    passed = v_new_passed,
    passed_on_time = v_new_passed_on_time,
    is_late = v_new_is_late,
    due_at = excluded.due_at,
    raw_score = v_new_raw,
    effective_score = v_new_eff,
    attempt_count = case when v_same_proj then public.project_step_submissions.attempt_count + 1 else 1 end,
    first_submitted_at = case when v_same_proj then public.project_step_submissions.first_submitted_at else v_now end,
    last_submitted_at = v_now,
    first_passed_at = case
      when v_same_proj and public.project_step_submissions.first_passed_at is not null then public.project_step_submissions.first_passed_at
      when v_now_passed then v_now
      else null
    end,
    updated_at = v_now
  returning * into v_row;

  v_grade := private.recompute_student_project_grade(v_caller.student_id, p_class_id);

  v_status := case
    when v_row.passed_on_time then 'on_time'
    when v_row.passed then 'late'
    else 'failed'
  end;

  return jsonb_build_object(
    'ok', true,
    'class_id', p_class_id,
    'course_id', v_assign.course_id,
    'project_slug', v_assign.project_slug,
    'step_id', v_step_id,
    'variant_index', v_assign.variant_index,
    'passed', v_now_passed,
    'step_passed', v_row.passed,
    'passed_on_time', v_row.passed_on_time,
    'is_late', v_row.is_late,
    'status', v_status,
    'due_at', v_row.due_at,
    'raw_score', v_row.raw_score,
    'effective_score', v_row.effective_score,
    'attempt_count', v_row.attempt_count,
    'matched_keys', (v_eval ->> 'matched_keys')::integer,
    'total_keys', (v_eval ->> 'total_keys')::integer,
    'details', v_eval -> 'details',
    'grade', v_grade
  );
end;
$$;

revoke all on function public.submit_project_step(uuid, text, jsonb, integer, text) from public, anon, authenticated;
grant execute on function public.submit_project_step(uuid, text, jsonb, integer, text) to anon, authenticated;

-- 14r) submit_project_data_drop (student-only; server clock now() ONLY; verifies ownership, grades drop output & records elapsed_seconds)
create or replace function public.submit_project_data_drop(
  p_drop_id uuid,
  p_output jsonb,
  p_ops integer default null,
  p_guest_token text default null
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_now timestamptz := now();
  v_caller record;
  v_rl_bucket text;
  v_drop public.project_data_drops%rowtype;
  v_variant record;
  v_eval jsonb;
  v_passed boolean;
  v_elapsed numeric;
  v_ops integer;
begin
  select * into v_caller from private.resolve_caller_student(p_guest_token);

  if v_caller.is_teacher then
    return jsonb_build_object(
      'ok', false,
      'code', 'TEACHER_DEMO_READONLY',
      'error', 'Teacher Demo mode does not record student data drop submissions.'
    );
  end if;

  if v_caller.student_id is null then
    return jsonb_build_object('ok', false, 'code', 'CLASS_REQUIRED', 'error', 'Class pass is invalid or expired.');
  end if;

  v_rl_bucket := 'proj_drop:stu:' || v_caller.student_id::text;
  if not private.check_rpc_rate_limit(v_rl_bucket, 60, 60, 30) then
    return jsonb_build_object(
      'ok', false,
      'code', 'RATE_LIMITED',
      'error', 'Too many data drop submissions. Please wait a moment.',
      'retry_after_sec', private.rpc_rate_limit_retry_after(v_rl_bucket)
    );
  end if;

  if p_output is null then
    return jsonb_build_object('ok', false, 'code', 'INVALID_OUTPUT', 'error', 'Submitted output JSON is required.');
  end if;

  if pg_catalog.pg_column_size(p_output) > 65536 then
    return jsonb_build_object('ok', false, 'code', 'PAYLOAD_TOO_LARGE', 'error', 'Submitted output exceeds maximum size (64 KB).');
  end if;

  select * into v_drop
  from public.project_data_drops
  where id = p_drop_id
  for update;

  if not found then
    return jsonb_build_object('ok', false, 'code', 'DROP_NOT_FOUND', 'error', 'Data drop not found.');
  end if;

  if v_drop.student_id <> v_caller.student_id then
    return jsonb_build_object('ok', false, 'code', 'FORBIDDEN', 'error', 'This data drop does not belong to you.');
  end if;

  if not exists (
    select 1
    from public.class_memberships cm
    join public.classes c on c.id = cm.class_id
    where cm.class_id = v_drop.class_id
      and cm.student_id = v_caller.student_id
      and cm.active = true
      and c.active = true
  ) then
    return jsonb_build_object('ok', false, 'code', 'ENROLLMENT_REQUIRED', 'error', 'You are no longer enrolled in this class.');
  end if;

  select v.expected_output
  into v_variant
  from public.project_step_variants v
  where v.course_id = v_drop.course_id
    and v.project_slug = v_drop.project_slug
    and v.variant_index = v_drop.variant_index
    and (v_drop.step_id is null or v.step_id = v_drop.step_id)
  order by v.is_data_drop desc
  limit 1;

  if not found then
    return jsonb_build_object('ok', false, 'code', 'VARIANT_NOT_FOUND', 'error', 'Data drop variant not found.');
  end if;

  v_eval := private.grade_project_output(p_output, v_variant.expected_output);
  v_passed := coalesce((v_eval ->> 'passed')::boolean, false);
  v_elapsed := round(greatest(0::numeric, extract(epoch from (v_now - v_drop.released_at))::numeric), 2);
  v_ops := case when p_ops is not null and p_ops >= 0 then p_ops else v_drop.ops_count end;

  update public.project_data_drops
  set submitted_output = p_output,
      ops_count = v_ops,
      output_passed = v_passed,
      submitted_at = v_now,
      elapsed_seconds = v_elapsed,
      updated_at = v_now
  where id = p_drop_id
  returning * into v_drop;

  return jsonb_build_object(
    'ok', true,
    'drop_id', v_drop.id,
    'phase', v_drop.phase,
    'project_slug', v_drop.project_slug,
    'step_id', v_drop.step_id,
    'variant_index', v_drop.variant_index,
    'output_passed', v_drop.output_passed,
    'submitted_at', v_drop.submitted_at,
    'elapsed_seconds', v_drop.elapsed_seconds,
    'matched_keys', (v_eval ->> 'matched_keys')::integer,
    'total_keys', (v_eval ->> 'total_keys')::integer,
    'details', v_eval -> 'details'
  );
end;
$$;

revoke all on function public.submit_project_data_drop(uuid, jsonb, integer, text) from public, anon, authenticated;
grant execute on function public.submit_project_data_drop(uuid, jsonb, integer, text) to anon, authenticated;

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
