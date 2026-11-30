-- PyQuest Arena: hardened teacher/student authorization, class-code-first
-- guest-grant access & membership, server-side grading RPCs, teacher-only
-- answer vault, class-list (student number + PIN) sign-in, and 150-user
-- Google signup cap.
--
-- PUBLIC REPOSITORY FILE: contains ZERO solutions, ZERO answers, ZERO hidden test
-- expectations, ZERO class access codes, and ZERO teacher email addresses.
--
-- Run this in Supabase -> SQL Editor for the pyquest-arena project, OR run the
-- private combined migration + seed file (.private/supabase-complete-migration.sql)
-- to install both this schema and all verified answer keys / grader cases atomically.
-- Safe to run multiple times (100% idempotent).
--
-- IMPORTANT:
-- After running this SQL, ensure the Postgres "Before User Created" Auth Hook
-- is enabled in Supabase Authentication -> Hooks and points to:
--   public.hook_limit_pyquest_users

begin;

create extension if not exists pgcrypto with schema extensions;

-- ---------------------------------------------------------------------------
-- 0) Shared updated_at trigger helper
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

revoke all on table public.user_roles from public, anon, authenticated;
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
-- 2) Private schema & authorization / grading helpers
-- Never exposed directly through PostgREST.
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

-- Normalize and compare stdout text with numeric float tolerance (1e-5)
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
  v_ta text[];
  v_tb text[];
  v_na numeric;
  v_nb numeric;
  v_x text;
  v_y text;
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
      begin
        v_na := v_ta[v_j]::numeric;
        v_nb := v_tb[v_j]::numeric;
      exception when others then
        return false;
      end;
      if abs(v_na - v_nb) > greatest(1e-5::numeric, 1e-5::numeric * greatest(abs(v_na), abs(v_nb))) then
        return false;
      end if;
    end loop;
  end loop;

  return true;
end;
$$;

revoke all on function private.same_text(text, text) from public, anon, authenticated;

-- Recursive JSONB structural comparison with numeric float tolerance (1e-5)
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
  if p_depth > 25 then
    return false;
  end if;
  if p_exp is null and p_got is null then
    return true;
  end if;
  if p_exp is null or p_got is null then
    return false;
  end if;

  v_te := jsonb_typeof(p_exp);
  v_tg := jsonb_typeof(p_got);
  if v_te <> v_tg then
    return false;
  end if;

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
    if v_len <> jsonb_array_length(p_got) then
      return false;
    end if;
    for v_i in 0..(v_len - 1) loop
      if not private.same_json_value(p_exp -> v_i, p_got -> v_i, p_depth + 1) then
        return false;
      end if;
    end loop;
    return true;
  elsif v_te = 'object' then
    select count(*) into v_cnt_e from jsonb_object_keys(p_exp);
    select count(*) into v_cnt_g from jsonb_object_keys(p_got);
    if v_cnt_e <> v_cnt_g then
      return false;
    end if;
    for v_key, v_val in select key, value from jsonb_each(p_exp) loop
      if not (p_got ? v_key) then
        return false;
      end if;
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

-- Safe Python literal parsers for server-side BugBot validation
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
  if v_s !~ '^[+-]?\d+$' then
    return null;
  end if;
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
  if v_m is null then
    return null;
  end if;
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
  v_jb jsonb;
  v_elem jsonb;
  v_txt text;
  v_out bigint[] := array[]::bigint[];
begin
  if p_raw is null then return null; end if;
  v_s := btrim(p_raw);
  if left(v_s, 1) = '(' and right(v_s, 1) = ')' then
    v_s := btrim(substring(v_s from 2 for length(v_s) - 2));
    v_s := regexp_replace(v_s, ',\s*$', '');
  end if;
  if left(v_s, 1) <> '[' or right(v_s, 1) <> ']' then
    return null;
  end if;
  begin
    v_jb := v_s::jsonb;
  exception when others then
    return null;
  end;
  if jsonb_typeof(v_jb) <> 'array' then
    return null;
  end if;
  if jsonb_array_length(v_jb) > 500 then
    return null;
  end if;
  for v_elem in select value from jsonb_array_elements(v_jb) loop
    if jsonb_typeof(v_elem) <> 'number' then
      return null;
    end if;
    v_txt := v_elem #>> '{}';
    if v_txt !~ '^-?\d+$' then
      return null;
    end if;
    begin
      v_out := array_append(v_out, v_txt::bigint);
    exception when others then
      return null;
    end;
  end loop;
  return v_out;
end;
$$;

revoke all on function private.parse_py_int_list(text) from public, anon, authenticated;

create or replace function private.parse_py_str(p_raw text)
returns text
language plpgsql
immutable
set search_path = ''
as $$
declare
  v_s text;
  v_q text;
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
  v_q := left(v_s, 1);
  if v_q not in ('''', '"') or right(v_s, 1) <> v_q then
    return null;
  end if;
  v_inner := substring(v_s from 2 for length(v_s) - 2);
  v_len := length(v_inner);
  while v_i <= v_len loop
    v_ch := substr(v_inner, v_i, 1);
    if v_ch = E'\\' then
      if v_i = v_len then
        return null;
      end if;
      v_nxt := substr(v_inner, v_i + 1, 1);
      if v_nxt = 'n' then v_out := v_out || E'\n';
      elsif v_nxt = 't' then v_out := v_out || E'\t';
      elsif v_nxt = 'r' then v_out := v_out || E'\r';
      elsif v_nxt in (E'\\', '''', '"') then v_out := v_out || v_nxt;
      else v_out := v_out || E'\\' || v_nxt;
      end if;
      v_i := v_i + 2;
    elsif v_ch = v_q then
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
-- 3) Player progress
-- Students: read/write only their own row.
-- Teacher: read student rows only (cannot modify student rows; never writes own
-- demo row into player_progress).
-- Anonymous visitors: no database access.
-- ---------------------------------------------------------------------------

create table if not exists public.player_progress (
  user_id uuid primary key references auth.users(id) on delete cascade,
  state jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

do $$
begin
  if not exists (
    select 1
    from pg_constraint
    where conname = 'player_progress_state_size_chk'
      and conrelid = 'public.player_progress'::regclass
  ) then
    alter table public.player_progress
      add constraint player_progress_state_size_chk
      check (pg_catalog.pg_column_size(state) <= 524288);
  end if;
end
$$;

drop trigger if exists trg_player_progress_updated_at on public.player_progress;
create trigger trg_player_progress_updated_at
before update on public.player_progress
for each row execute function public.set_updated_at();

alter table public.player_progress enable row level security;

revoke all on table public.player_progress from public, anon, authenticated;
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

create policy "read own student progress or class progress for teacher"
on public.player_progress
for select
to authenticated
using (
  (
    (select auth.uid()) = user_id
    and not (select private.is_teacher())
  )
  or (
    (select private.is_teacher())
    and not exists (
      select 1
      from public.user_roles ur
      where ur.user_id = public.player_progress.user_id
        and ur.role = 'teacher'
    )
  )
);

create policy "students insert own progress"
on public.player_progress
for insert
to authenticated
with check (
  (select auth.uid()) = user_id
  and not (select private.is_teacher())
);

create policy "students update own progress"
on public.player_progress
for update
to authenticated
using (
  (select auth.uid()) = user_id
  and not (select private.is_teacher())
)
with check (
  (select auth.uid()) = user_id
  and not (select private.is_teacher())
);

-- ---------------------------------------------------------------------------
-- 4) Hard signup cap: maximum 150 registered Supabase users total
--    (class-list students sign in without a Supabase account and do not count)
--
-- Before User Created Auth Hook (SECURITY INVOKER, executed only by
-- supabase_auth_admin). Advisory transaction lock serializes concurrent signups.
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
        'message', 'PyQuest registration is full. The course account limit is 150 users.'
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
-- 5) Teacher-only answer vault (`public.teacher_answer_keys`)
-- ZERO student or anon access.
-- ---------------------------------------------------------------------------

create table if not exists public.teacher_answer_keys (
  item_id text primary key,
  kind text not null default 'code',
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

alter table public.teacher_answer_keys add column if not exists title text;
alter table public.teacher_answer_keys add column if not exists correct_option text;
alter table public.teacher_answer_keys add column if not exists alt_solution text;
alter table public.teacher_answer_keys add column if not exists expected_output text;
alter table public.teacher_answer_keys add column if not exists teacher_notes text;
alter table public.teacher_answer_keys add column if not exists concept text;
alter table public.teacher_answer_keys add column if not exists runnable_code text;
alter table public.teacher_answer_keys add column if not exists step_meta jsonb not null default '{}'::jsonb;
alter table public.teacher_answer_keys add column if not exists bug_lines integer[];
alter table public.teacher_answer_keys add column if not exists updated_by uuid references auth.users(id) on delete set null;

do $$
begin
  alter table public.teacher_answer_keys
    drop constraint if exists teacher_answer_keys_kind_chk;
  alter table public.teacher_answer_keys
    add constraint teacher_answer_keys_kind_chk
    check (kind in ('code', 'quiz', 'bug', 'parsons', 'bot', 'bugbot', 'golf', 'professor', 'escape', 'explain', 'decompose'));
end
$$;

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

-- ---------------------------------------------------------------------------
-- 6) Teacher-only grader cases (`public.grader_cases`)
-- Students and anon CANNOT select rows directly; they use protected RPCs below.
-- ---------------------------------------------------------------------------

create table if not exists public.grader_cases (
  item_id text primary key,
  kind text not null default 'code',
  payload jsonb not null default '{}'::jsonb,
  specs jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

alter table public.grader_cases add column if not exists kind text not null default 'code';
alter table public.grader_cases add column if not exists payload jsonb not null default '{}'::jsonb;
alter table public.grader_cases add column if not exists specs jsonb not null default '{}'::jsonb;
alter table public.grader_cases alter column payload set default '{}'::jsonb;
alter table public.grader_cases alter column specs set default '{}'::jsonb;

do $$
begin
  alter table public.grader_cases
    drop constraint if exists grader_cases_kind_chk;
  alter table public.grader_cases
    add constraint grader_cases_kind_chk
    check (kind in ('code', 'bug', 'parsons', 'bot', 'bugbot', 'golf', 'professor', 'decompose'));
end
$$;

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

-- ---------------------------------------------------------------------------
-- 7) Student attempts (`public.quiz_attempts`)
-- Written EXCLUSIVELY by protected SECURITY DEFINER grading RPCs below.
-- Retries are allowed without lockout; first_solve prevents repeat XP abuse.
-- Teacher demos NEVER write rows here.
-- ---------------------------------------------------------------------------

create table if not exists public.quiz_attempts (
  user_id uuid not null references auth.users(id) on delete cascade,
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
  primary key (user_id, item_id)
);

alter table public.quiz_attempts add column if not exists mode text not null default 'quiz';
alter table public.quiz_attempts add column if not exists attempt_count integer not null default 1;
alter table public.quiz_attempts add column if not exists first_correct boolean not null default false;
alter table public.quiz_attempts add column if not exists latest_correct boolean not null default false;
alter table public.quiz_attempts add column if not exists solved_at timestamptz;
alter table public.quiz_attempts add column if not exists updated_at timestamptz not null default now();
alter table public.quiz_attempts alter column submitted_answer set default '';
alter table public.quiz_attempts alter column correct set default false;

-- Idempotent backfill for rows created under the earlier single-attempt schema
update public.quiz_attempts
set
  first_correct = correct,
  latest_correct = correct,
  solved_at = case when correct then coalesce(solved_at, created_at) else solved_at end
where solved_at is null and correct = true;

drop trigger if exists trg_quiz_attempts_updated_at on public.quiz_attempts;
create trigger trg_quiz_attempts_updated_at
before update on public.quiz_attempts
for each row execute function public.set_updated_at();

alter table public.quiz_attempts enable row level security;
revoke all on table public.quiz_attempts from public, anon, authenticated;
grant select on table public.quiz_attempts to authenticated;

do $$
declare
  p record;
begin
  for p in
    select policyname from pg_policies
    where schemaname = 'public' and tablename = 'quiz_attempts'
  loop
    execute format('drop policy %I on public.quiz_attempts', p.policyname);
  end loop;
end
$$;

create policy "read own quiz attempts or class attempts for teacher"
on public.quiz_attempts for select to authenticated
using (
  (select auth.uid()) = user_id
  or (select private.is_teacher())
);

-- ---------------------------------------------------------------------------
-- 7b) Secure Class Access, Salted-Hash Access Codes & Memberships
-- ZERO hardcoded access codes in public schema; ZERO student membership forgery.
-- ---------------------------------------------------------------------------

create table if not exists public.classes (
  id uuid primary key default gen_random_uuid(),
  course_key text unique not null,
  display_name text not null,
  academic_year text not null,
  enrollment_open boolean not null default true,
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

drop trigger if exists trg_classes_updated_at on public.classes;
create trigger trg_classes_updated_at
before update on public.classes
for each row execute function public.set_updated_at();

alter table public.classes enable row level security;
revoke all on table public.classes from public, anon, authenticated;
grant select on table public.classes to authenticated;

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

alter table public.class_access_codes add column if not exists updated_at timestamptz not null default now();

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

create table if not exists public.class_memberships (
  user_id uuid not null references auth.users(id) on delete cascade,
  class_id uuid not null references public.classes(id) on delete cascade,
  role text not null default 'student' check (role in ('student', 'teacher')),
  active boolean not null default true,
  joined_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (user_id, class_id)
);

create index if not exists idx_class_memberships_class_active
  on public.class_memberships (class_id)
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
  ((select auth.uid()) = user_id and active = true)
  or (select private.is_teacher())
);

-- Classes RLS policy (defined after class_memberships exists; zero circular reference)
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
        and cm.user_id = (select auth.uid())
        and cm.active = true
    )
  )
);

create table if not exists public.class_join_attempts (
  user_id uuid primary key references auth.users(id) on delete cascade,
  failed_count integer not null default 0,
  window_started_at timestamptz not null default now(),
  locked_until timestamptz,
  updated_at timestamptz not null default now()
);

alter table public.class_join_attempts add column if not exists updated_at timestamptz not null default now();

drop trigger if exists trg_class_join_attempts_updated_at on public.class_join_attempts;
create trigger trg_class_join_attempts_updated_at
before update on public.class_join_attempts
for each row execute function public.set_updated_at();

alter table public.class_join_attempts enable row level security;
revoke all on table public.class_join_attempts from public, anon, authenticated;

do $$
declare
  p record;
begin
  for p in
    select policyname from pg_policies
    where schemaname = 'public' and tablename = 'class_join_attempts'
  loop
    execute format('drop policy %I on public.class_join_attempts', p.policyname);
  end loop;
end
$$;

create policy "no direct client access to class join attempts"
on public.class_join_attempts
for all
to authenticated
using (false)
with check (false);

-- Server-issued guest class passes (256-bit random token; ONLY SHA-256 hash stored)
create table if not exists public.class_guest_grants (
  id uuid primary key default gen_random_uuid(),
  class_id uuid not null references public.classes(id) on delete cascade,
  access_code_id uuid references public.class_access_codes(id) on delete set null,
  token_hash text not null unique,
  expires_at timestamptz not null,
  revoked boolean not null default false,
  claimed_by_user_id uuid,
  claimed_at timestamptz,
  created_at timestamptz not null default now(),
  last_seen_at timestamptz not null default now()
);

create index if not exists idx_class_guest_grants_lookup
  on public.class_guest_grants (class_id, revoked, expires_at);

create index if not exists idx_class_guest_grants_access_code_id
  on public.class_guest_grants (access_code_id);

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

-- Dual-bucket rate limits (IP/header bucket + user/client bucket) for class-code entry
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

-- ---------------------------------------------------------------------------
-- 6b) Class list (roster): student number + teacher-issued PIN sign-in
--
-- The teacher uploads the class list (student number + full name). Each student
-- gets a 6-digit PIN that the teacher hands out. Signing in with class code +
-- student number + PIN issues the same kind of server-side class pass as guest
-- access (class_guest_grants), tied to the student's class-list row, so every
-- grading RPC works unchanged and attempts/progress are kept per student.
-- Class-list students do NOT create Supabase Auth accounts.
--
-- Personal data kept: student number, full name, PIN hash (bcrypt), progress.
-- teacher_delete_roster() removes all of it for a class at the end of term.
-- ---------------------------------------------------------------------------

alter table public.classes add column if not exists roster_required boolean not null default false;

create table if not exists public.class_roster (
  id uuid primary key default gen_random_uuid(),
  class_id uuid not null references public.classes(id) on delete cascade,
  student_no text not null,
  full_name text not null,
  pin_hash text,
  active boolean not null default true,
  failed_count integer not null default 0,
  locked_until timestamptz,
  last_login_at timestamptz,
  migrated_from_user_id uuid,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (class_id, student_no)
);

do $$
begin
  if not exists (
    select 1 from pg_constraint
    where conname = 'class_roster_student_no_chk'
      and conrelid = 'public.class_roster'::regclass
  ) then
    alter table public.class_roster
      add constraint class_roster_student_no_chk
      check (student_no ~ '^[0-9A-Za-z][0-9A-Za-z-]{1,23}$');
  end if;
  if not exists (
    select 1 from pg_constraint
    where conname = 'class_roster_full_name_chk'
      and conrelid = 'public.class_roster'::regclass
  ) then
    alter table public.class_roster
      add constraint class_roster_full_name_chk
      check (length(btrim(full_name)) between 1 and 120);
  end if;
end
$$;

drop trigger if exists trg_class_roster_updated_at on public.class_roster;
create trigger trg_class_roster_updated_at
before update on public.class_roster
for each row execute function public.set_updated_at();

alter table public.class_roster enable row level security;
revoke all on table public.class_roster from public, anon, authenticated;

do $$
declare
  p record;
begin
  for p in
    select policyname from pg_policies
    where schemaname = 'public' and tablename = 'class_roster'
  loop
    execute format('drop policy %I on public.class_roster', p.policyname);
  end loop;
end
$$;

create policy "no direct client access to class roster"
on public.class_roster
for all
to authenticated
using (false)
with check (false);

alter table public.class_guest_grants
  add column if not exists roster_id uuid references public.class_roster(id) on delete cascade;

create index if not exists idx_class_guest_grants_roster_id
  on public.class_guest_grants (roster_id)
  where roster_id is not null;

-- Saved game state for class-list students (same shape as player_progress.state)
create table if not exists public.roster_progress (
  roster_id uuid primary key references public.class_roster(id) on delete cascade,
  state jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

do $$
begin
  if not exists (
    select 1 from pg_constraint
    where conname = 'roster_progress_state_size_chk'
      and conrelid = 'public.roster_progress'::regclass
  ) then
    alter table public.roster_progress
      add constraint roster_progress_state_size_chk
      check (pg_catalog.pg_column_size(state) <= 524288);
  end if;
end
$$;

drop trigger if exists trg_roster_progress_updated_at on public.roster_progress;
create trigger trg_roster_progress_updated_at
before update on public.roster_progress
for each row execute function public.set_updated_at();

alter table public.roster_progress enable row level security;
revoke all on table public.roster_progress from public, anon, authenticated;

do $$
declare
  p record;
begin
  for p in
    select policyname from pg_policies
    where schemaname = 'public' and tablename = 'roster_progress'
  loop
    execute format('drop policy %I on public.roster_progress', p.policyname);
  end loop;
end
$$;

create policy "no direct client access to roster progress"
on public.roster_progress
for all
to authenticated
using (false)
with check (false);

-- Server-graded attempts for class-list students (mirrors quiz_attempts)
create table if not exists public.roster_attempts (
  roster_id uuid not null references public.class_roster(id) on delete cascade,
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
  primary key (roster_id, item_id)
);

drop trigger if exists trg_roster_attempts_updated_at on public.roster_attempts;
create trigger trg_roster_attempts_updated_at
before update on public.roster_attempts
for each row execute function public.set_updated_at();

alter table public.roster_attempts enable row level security;
revoke all on table public.roster_attempts from public, anon, authenticated;

do $$
declare
  p record;
begin
  for p in
    select policyname from pg_policies
    where schemaname = 'public' and tablename = 'roster_attempts'
  loop
    execute format('drop policy %I on public.roster_attempts', p.policyname);
  end loop;
end
$$;

create policy "no direct client access to roster attempts"
on public.roster_attempts
for all
to authenticated
using (false)
with check (false);

-- Derive a privacy-preserving hashed IP/header bucket from PostgREST request.headers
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
  v_raw := current_setting('request.headers', true);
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

-- Check class-code rate limit for a bucket (8 failures in 15 min -> 5-minute lock)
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
    return jsonb_build_object(
      'allowed', true,
      'rate_limited', false,
      'retry_after_seconds', 0,
      'failed_count', 0
    );
  end if;

  select *
  into v_row
  from public.class_code_rate_limits
  where bucket_key = p_bucket;

  if found and v_row.locked_until is not null and v_row.locked_until > now() then
    v_retry := greatest(1, ceil(extract(epoch from (v_row.locked_until - now())))::integer);
    return jsonb_build_object(
      'allowed', false,
      'rate_limited', true,
      'retry_after_seconds', v_retry,
      'failed_count', v_row.failed_count
    );
  end if;

  return jsonb_build_object(
    'allowed', true,
    'rate_limited', false,
    'retry_after_seconds', 0,
    'failed_count', coalesce(v_row.failed_count, 0)
  );
end;
$$;

revoke all on function private.check_class_code_rate_limit(text) from public, anon, authenticated;

-- Record a failed class-code attempt in the bucket (8 failures in 15 min -> 5-minute lock)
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

  perform pg_catalog.pg_advisory_xact_lock(
    pg_catalog.hashtextextended('ccrl:' || p_bucket, 0)
  );

  select *
  into v_row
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

-- Clear failed class-code attempts for a bucket after a valid entry
create or replace function private.clear_class_code_failures(p_bucket text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if p_bucket is null or length(btrim(p_bucket)) = 0 then
    return;
  end if;

  delete from public.class_code_rate_limits
  where bucket_key = p_bucket;
end;
$$;

revoke all on function private.clear_class_code_failures(text) from public, anon, authenticated;

-- Internal authorization helper (fail-closed):
-- Grants access ONLY if caller is:
--   1) verified teacher, OR
--   2) authenticated student with an active class_memberships row in an active class, OR
--   3) holder of a valid, non-revoked, non-expired server-issued guest token in an active class.
drop function if exists private.has_class_access(uuid);
drop function if exists private.has_class_access();
drop function if exists private.has_class_access(text);

create or replace function private.has_class_access(p_guest_token text)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select
    (
      (select auth.uid()) is not null
      and private.is_teacher()
    )
    or (
      (select auth.uid()) is not null
      and exists (
        select 1
        from public.class_memberships cm
        join public.classes c on c.id = cm.class_id
        where cm.user_id = (select auth.uid())
          and cm.active = true
          and c.active = true
      )
    )
    or (
      p_guest_token is not null
      and length(btrim(p_guest_token)) between 16 and 256
      and exists (
        select 1
        from public.class_guest_grants g
        join public.classes c on c.id = g.class_id
        where g.token_hash = pg_catalog.encode(
                extensions.digest(btrim(p_guest_token), 'sha256'),
                'hex'
              )
          and g.revoked = false
          and g.expires_at > now()
          and c.active = true
          and (
            g.roster_id is null
            or exists (
              select 1 from public.class_roster r
              where r.id = g.roster_id and r.active = true
            )
          )
      )
    );
$$;

create or replace function private.has_class_access()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select private.has_class_access(null::text);
$$;

revoke all on function private.has_class_access(text) from public, anon, authenticated;
revoke all on function private.has_class_access() from public, anon, authenticated;

-- ---------------------------------------------------------------------------
-- 8) Protected Server-Side Grading RPCs
-- All SECURITY DEFINER with search_path = '', deriving uid := auth.uid().
-- ---------------------------------------------------------------------------

-- 8a) get_activity_test_harness: returns ONLY test inputs (NEVER exp, solution, ref_ops)
drop function if exists public.get_activity_test_harness(text);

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
  v_uid uuid;
  v_gc public.grader_cases%rowtype;
  v_spec jsonb;
  v_tests jsonb := '[]'::jsonb;
  v_t jsonb;
  v_i integer := 0;
  v_hidden boolean;
begin
  v_uid := auth.uid();
  if not private.has_class_access(p_guest_token) then
    return jsonb_build_object('ok', false, 'error', 'Class access required', 'code', 'CLASS_REQUIRED');
  end if;

  if p_item_id is null or length(btrim(p_item_id)) = 0 or length(p_item_id) > 120 then
    return jsonb_build_object('ok', false, 'error', 'Invalid item id');
  end if;

  select *
  into v_gc
  from public.grader_cases
  where item_id = p_item_id;

  if not found then
    return jsonb_build_object('ok', false, 'error', 'Grader is not configured for this item', 'item_id', p_item_id);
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
    'kind', v_gc.kind,
    'mode', coalesce(v_spec ->> 'mode', 'function'),
    'files', v_spec -> 'files',
    'tests', v_tests
  );
end;
$$;

revoke all on function public.get_activity_test_harness(text, text) from public, anon, authenticated;
grant execute on function public.get_activity_test_harness(text, text) to anon, authenticated;

-- 8b) grade_code_submission: grades student/guest Pyodide outputs against private grader_cases
drop function if exists public.grade_code_submission(text, jsonb, integer, boolean);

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
  v_roster_rec jsonb;
  v_uid uuid;
  v_is_teacher boolean;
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
  v_was_solved boolean := false;
  v_first_solve boolean := false;
  v_attempt_count integer := 0;
  v_ops_clean integer;
begin
  v_uid := auth.uid();
  if not private.has_class_access(p_guest_token) then
    return jsonb_build_object('ok', false, 'error', 'Class access required', 'code', 'CLASS_REQUIRED');
  end if;

  if p_item_id is null or length(btrim(p_item_id)) = 0 or length(p_item_id) > 120 then
    return jsonb_build_object('ok', false, 'error', 'Invalid item id');
  end if;
  if p_results is null or jsonb_typeof(p_results) <> 'array' then
    return jsonb_build_object('ok', false, 'error', 'Results payload must be a JSON array');
  end if;
  if jsonb_array_length(p_results) > 50 or octet_length(p_results::text) > 200000 then
    return jsonb_build_object('ok', false, 'error', 'Results payload exceeds size limits');
  end if;

  -- Never trust p_demo or treat guests as teachers
  v_is_teacher := case when v_uid is not null then private.is_teacher() else false end;
  v_ops_clean := greatest(0, coalesce(p_ops, 0));

  select *
  into v_gc
  from public.grader_cases
  where item_id = p_item_id;

  if not found then
    return jsonb_build_object('ok', false, 'error', 'Grader is not ready for this item');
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

    -- Locate student result matching idx = v_i, falling back to positional index
    select elem
    into v_res
    from jsonb_array_elements(p_results) as elem
    where (elem ->> 'idx') ~ '^\d+$' and (elem ->> 'idx')::integer = v_i
    limit 1;

    if v_res is null then
      v_res := p_results -> v_i;
    end if;
    if v_res is not null and jsonb_typeof(v_res) <> 'object' then
      v_res := null;
    end if;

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
      if v_ok then
        v_msg := 'Passed';
      elsif v_hidden then
        v_msg := 'Mystery test failed. Check edge cases.';
      else
        v_msg := 'Output did not match expected output.';
      end if;
    elsif v_kind = 'value' then
      v_exp_str := coalesce(v_exp ->> 'exp', '');
      v_exp_type := coalesce(v_exp ->> 'exp_type', '');
      v_got_val := coalesce(v_res ->> 'val', '');
      v_got_type := coalesce(v_res ->> 'val_type', '');

      if (v_res ? 'val_json') and (v_exp ? 'exp_json')
         and not (jsonb_typeof(v_res -> 'val_json') = 'null' and v_got_type <> '' and v_got_type <> 'NoneType') then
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
        elsif v_exp_type in ('int', 'float') then
          begin
            v_na := btrim(v_exp_str)::numeric;
            v_nb := btrim(v_got_val)::numeric;
            v_ok := abs(v_na - v_nb) <= greatest(1e-5::numeric, 1e-5::numeric * greatest(abs(v_na), abs(v_nb)));
          exception when others then
            v_ok := false;
          end;
        elsif v_exp ? 'exp_json' then
          begin
            v_ok := private.same_json_value(v_exp -> 'exp_json', v_got_val::jsonb, 0);
          exception when others then
            v_ok := false;
          end;
        end if;
      end if;

      if v_ok then
        v_msg := 'Passed';
      elsif v_hidden then
        v_msg := 'Mystery test failed. Check edge cases.';
      elsif coalesce((v_res ->> 'printed')::boolean, false) then
        v_msg := 'Printed a value instead of returning it.';
      else
        v_msg := 'Returned value did not match expected value.';
      end if;
    else
      v_ok := false;
      v_msg := 'Unsupported test specification.';
    end if;

    if v_ok then
      v_passed := v_passed + 1;
    end if;

    -- NEVER include hidden expected values, hidden stdin/expr, or solutions!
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
    if v_all_passed and v_prof_ops > 0 then
      v_ops_ratio := round((v_ops_clean::numeric / v_prof_ops::numeric), 3);
    end if;
  else
    v_ref_ops_met := (v_all_passed and v_ops_clean > 0 and v_ref_ops > 0 and v_ops_clean <= v_ref_ops);
    if v_all_passed and v_ref_ops > 0 then
      v_ops_ratio := round((v_ops_clean::numeric / v_ref_ops::numeric), 3);
    end if;
  end if;

  -- Teachers and Guests NEVER write quiz_attempts; authenticated students track atomically
  if v_uid is not null and not v_is_teacher then
    perform pg_catalog.pg_advisory_xact_lock(
      pg_catalog.hashtextextended(v_uid::text || ':code:' || p_item_id, 0)
    );

    select (solved_at is not null)
    into v_was_solved
    from public.quiz_attempts
    where user_id = v_uid and item_id = p_item_id;

    v_was_solved := coalesce(v_was_solved, false);
    v_first_solve := (v_all_passed and not v_was_solved);

    insert into public.quiz_attempts (
      user_id, item_id, mode, submitted_answer, correct,
      attempt_count, first_correct, latest_correct, solved_at
    )
    values (
      v_uid, p_item_id, v_gc.kind,
      left(format('passed:%s/%s;ops:%s', v_passed, v_total, v_ops_clean), 200),
      v_all_passed, 1, v_all_passed, v_all_passed,
      case when v_all_passed then now() else null end
    )
    on conflict (user_id, item_id) do update set
      mode = excluded.mode,
      submitted_answer = excluded.submitted_answer,
      correct = (public.quiz_attempts.correct or excluded.correct),
      attempt_count = public.quiz_attempts.attempt_count + 1,
      latest_correct = excluded.latest_correct,
      solved_at = coalesce(public.quiz_attempts.solved_at, excluded.solved_at),
      updated_at = now()
    returning attempt_count into v_attempt_count;
  elsif v_uid is null then
    -- Class-list students: the guest pass is tied to a class_roster row
    v_roster_rec := private.record_roster_attempt(p_guest_token, p_item_id, v_gc.kind, format('passed:%s/%s;ops:%s', v_passed, v_total, v_ops_clean), v_all_passed);
    v_attempt_count := coalesce((v_roster_rec ->> 'attempt_count')::integer, 1);
    v_first_solve := coalesce((v_roster_rec ->> 'first_solve')::boolean, v_all_passed);
  end if;

  return jsonb_strip_nulls(
    jsonb_build_object(
      'ok', true,
      'item_id', v_gc.item_id,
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
      'demo', v_is_teacher,
      'results', v_out_results
    )
  );
end;
$$;

revoke all on function public.grade_code_submission(text, jsonb, integer, boolean, text) from public, anon, authenticated;
grant execute on function public.grade_code_submission(text, jsonb, integer, boolean, text) to anon, authenticated;

-- 8c) grade_quiz_answer: supports quiz, explain, and escape; allows retries; never leaks on wrong guess
drop function if exists public.grade_quiz_answer(text, text);
drop function if exists public.grade_quiz_answer(text, text, text, boolean);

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
  v_roster_rec jsonb;
  v_uid uuid;
  v_is_teacher boolean;
  v_key public.teacher_answer_keys%rowtype;
  v_expected text;
  v_submitted text;
  v_is_correct boolean;
  v_was_solved boolean := false;
  v_first_solve boolean := false;
  v_attempt_count integer := 0;
  v_mis text := null;
  v_mode_clean text;
begin
  v_uid := auth.uid();
  if not private.has_class_access(p_guest_token) then
    return jsonb_build_object('ok', false, 'error', 'Class access required', 'code', 'CLASS_REQUIRED');
  end if;

  if p_item_id is null or length(btrim(p_item_id)) = 0 or length(p_item_id) > 120 then
    return jsonb_build_object('ok', false, 'error', 'Invalid item id');
  end if;
  if p_answer is null or length(p_answer) > 1000 then
    return jsonb_build_object('ok', false, 'error', 'Invalid answer length');
  end if;

  v_is_teacher := case when v_uid is not null then private.is_teacher() else false end;
  v_mode_clean := left(coalesce(nullif(btrim(p_mode), ''), 'quiz'), 32);

  select *
  into v_key
  from public.teacher_answer_keys
  where item_id = p_item_id
    and kind in ('quiz', 'explain', 'escape');

  if not found then
    return jsonb_build_object('ok', false, 'error', 'Quiz answer key is not ready for this item');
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

  -- Teachers and Guests NEVER write quiz_attempts; authenticated students track retries atomically
  if v_uid is not null and not v_is_teacher then
    perform pg_catalog.pg_advisory_xact_lock(
      pg_catalog.hashtextextended(v_uid::text || ':quiz:' || p_item_id, 0)
    );

    select (solved_at is not null)
    into v_was_solved
    from public.quiz_attempts
    where user_id = v_uid and item_id = p_item_id;

    v_was_solved := coalesce(v_was_solved, false);
    v_first_solve := (v_is_correct and not v_was_solved);

    insert into public.quiz_attempts (
      user_id, item_id, mode, submitted_answer, correct,
      attempt_count, first_correct, latest_correct, solved_at
    )
    values (
      v_uid, p_item_id, v_mode_clean, left(v_submitted, 500),
      v_is_correct, 1, v_is_correct, v_is_correct,
      case when v_is_correct then now() else null end
    )
    on conflict (user_id, item_id) do update set
      mode = excluded.mode,
      submitted_answer = excluded.submitted_answer,
      correct = (public.quiz_attempts.correct or excluded.correct),
      attempt_count = public.quiz_attempts.attempt_count + 1,
      latest_correct = excluded.latest_correct,
      solved_at = coalesce(public.quiz_attempts.solved_at, excluded.solved_at),
      updated_at = now()
    returning attempt_count into v_attempt_count;
  elsif v_uid is null then
    -- Class-list students: the guest pass is tied to a class_roster row
    v_roster_rec := private.record_roster_attempt(p_guest_token, p_item_id, v_mode_clean, v_submitted, v_is_correct);
    v_attempt_count := coalesce((v_roster_rec ->> 'attempt_count')::integer, 1);
    v_first_solve := coalesce((v_roster_rec ->> 'first_solve')::boolean, v_is_correct);
  end if;

  -- Strict anti-leak: NEVER return explanation, clue, or correct_option on wrong student/guest guess
  if not v_is_correct and not v_is_teacher then
    return jsonb_build_object(
      'ok', true,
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
      'correct', v_is_correct,
      'attempt_count', v_attempt_count,
      'first_solve', v_first_solve,
      'explanation', v_key.explanation,
      'clue', case when v_key.kind = 'escape' and (v_is_correct or v_is_teacher) then v_key.step_meta ->> 'clue' else null end,
      'misconception', v_mis,
      'demo', v_is_teacher
    )
  );
end;
$$;

revoke all on function public.grade_quiz_answer(text, text, text, boolean, text) from public, anon, authenticated;
grant execute on function public.grade_quiz_answer(text, text, text, boolean, text) to anon, authenticated;

-- 8d) grade_bug_line: Stage 1 Bug Hunt & Boss Raid bug-line check; never leaks bug_lines on miss
drop function if exists public.grade_bug_line(text, integer, boolean);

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
  v_roster_rec jsonb;
  v_uid uuid;
  v_is_teacher boolean;
  v_key public.teacher_answer_keys%rowtype;
  v_is_correct boolean;
  v_attempt_key text;
  v_was_solved boolean := false;
  v_first_solve boolean := false;
  v_attempt_count integer := 0;
begin
  v_uid := auth.uid();
  if not private.has_class_access(p_guest_token) then
    return jsonb_build_object('ok', false, 'error', 'Class access required', 'code', 'CLASS_REQUIRED');
  end if;

  if p_item_id is null or length(btrim(p_item_id)) = 0 or length(p_item_id) > 120 then
    return jsonb_build_object('ok', false, 'error', 'Invalid item id');
  end if;
  if p_line is null or p_line < 1 or p_line > 500 then
    return jsonb_build_object('ok', false, 'error', 'Invalid line number');
  end if;

  v_is_teacher := case when v_uid is not null then private.is_teacher() else false end;

  select *
  into v_key
  from public.teacher_answer_keys
  where item_id = p_item_id
    and kind = 'bug';

  if not found or v_key.bug_lines is null then
    return jsonb_build_object('ok', false, 'error', 'Bug line key is not ready for this item');
  end if;

  v_is_correct := (p_line = any(v_key.bug_lines));
  v_attempt_key := p_item_id || ':line';

  if v_uid is not null and not v_is_teacher then
    perform pg_catalog.pg_advisory_xact_lock(
      pg_catalog.hashtextextended(v_uid::text || ':bugline:' || v_attempt_key, 0)
    );

    select (solved_at is not null)
    into v_was_solved
    from public.quiz_attempts
    where user_id = v_uid and item_id = v_attempt_key;

    v_was_solved := coalesce(v_was_solved, false);
    v_first_solve := (v_is_correct and not v_was_solved);

    insert into public.quiz_attempts (
      user_id, item_id, mode, submitted_answer, correct,
      attempt_count, first_correct, latest_correct, solved_at
    )
    values (
      v_uid, v_attempt_key, 'bug_line', p_line::text,
      v_is_correct, 1, v_is_correct, v_is_correct,
      case when v_is_correct then now() else null end
    )
    on conflict (user_id, item_id) do update set
      submitted_answer = excluded.submitted_answer,
      correct = (public.quiz_attempts.correct or excluded.correct),
      attempt_count = public.quiz_attempts.attempt_count + 1,
      latest_correct = excluded.latest_correct,
      solved_at = coalesce(public.quiz_attempts.solved_at, excluded.solved_at),
      updated_at = now()
    returning attempt_count into v_attempt_count;
  elsif v_uid is null then
    -- Class-list students: the guest pass is tied to a class_roster row
    v_roster_rec := private.record_roster_attempt(p_guest_token, v_attempt_key, 'bug_line', p_line::text, v_is_correct);
    v_attempt_count := coalesce((v_roster_rec ->> 'attempt_count')::integer, 1);
    v_first_solve := coalesce((v_roster_rec ->> 'first_solve')::boolean, v_is_correct);
  end if;

  if not v_is_correct then
    return jsonb_build_object(
      'ok', true,
      'correct', false,
      'line', p_line,
      'attempt_count', v_attempt_count,
      'first_solve', false,
      'demo', v_is_teacher
    );
  end if;

  return jsonb_strip_nulls(
    jsonb_build_object(
      'ok', true,
      'correct', true,
      'line', p_line,
      'bug_lines', to_jsonb(v_key.bug_lines),
      'error_type', v_key.step_meta ->> 'errorType',
      'attempt_count', v_attempt_count,
      'first_solve', v_first_solve,
      'demo', v_is_teacher
    )
  );
end;
$$;

revoke all on function public.grade_bug_line(text, integer, boolean, text) from public, anon, authenticated;
grant execute on function public.grade_bug_line(text, integer, boolean, text) to anon, authenticated;

-- 8e) grade_bugbot_input: server-side counterexample validation without exposing solution
drop function if exists public.grade_bugbot_input(text, text, text, text, boolean);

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
  v_roster_rec jsonb;
  v_uid uuid;
  v_is_teacher boolean;
  v_gc public.grader_cases%rowtype;
  v_key public.teacher_answer_keys%rowtype;
  v_spec jsonb;
  v_rule text;
  v_broke boolean := false;
  v_exp text := null;
  v_pair bigint[];
  v_list bigint[];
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
  v_was_solved boolean := false;
  v_first_solve boolean := false;
  v_attempt_count integer := 0;
begin
  v_uid := auth.uid();
  if not private.has_class_access(p_guest_token) then
    return jsonb_build_object(
      'ok', false,
      'error', 'Class access required',
      'code', 'CLASS_REQUIRED',
      'reason', 'class_required',
      'message', 'Class access required'
    );
  end if;

  if p_item_id is null or length(btrim(p_item_id)) = 0 or length(p_item_id) > 120 then
    return jsonb_build_object('ok', false, 'reason', 'invalid', 'message', 'Invalid item id');
  end if;
  if p_args is null or length(btrim(p_args)) = 0 or length(p_args) > 1000 then
    return jsonb_build_object('ok', false, 'reason', 'parse', 'message', 'Enter valid Python arguments.');
  end if;

  v_is_teacher := case when v_uid is not null then private.is_teacher() else false end;

  select *
  into v_gc
  from public.grader_cases
  where item_id = p_item_id
    and kind = 'bugbot';

  if not found then
    return jsonb_build_object('ok', false, 'reason', 'invalid', 'message', 'BugBot grader is not ready for this item.');
  end if;

  select *
  into v_key
  from public.teacher_answer_keys
  where item_id = p_item_id
    and kind = 'bugbot';

  v_spec := coalesce(nullif(v_gc.specs, '{}'::jsonb), v_gc.payload);
  v_rule := v_spec ->> 'rule';

  if v_rule = 'abs_diff_order' then
    v_pair := private.parse_py_two_ints(p_args);
    if v_pair is null then
      return jsonb_build_object('ok', false, 'reason', 'invalid', 'message', 'Expected two integers, e.g. a, b.');
    end if;
    v_broke := (v_pair[1] < v_pair[2]);
    v_exp := abs(v_pair[1]::numeric - v_pair[2]::numeric)::text;

  elsif v_rule = 'all_negative_max' then
    v_list := private.parse_py_int_list(p_args);
    if v_list is null or coalesce(cardinality(v_list), 0) = 0 then
      return jsonb_build_object('ok', false, 'reason', 'invalid', 'message', 'Expected a non-empty list of integers.');
    end if;
    select max(x) into v_max from unnest(v_list) as x;
    v_broke := (v_max < 0);
    v_exp := v_max::text;

  elsif v_rule = 'non_divisible_avg' then
    v_list := private.parse_py_int_list(p_args);
    if v_list is null or coalesce(cardinality(v_list), 0) = 0 then
      return jsonb_build_object('ok', false, 'reason', 'invalid', 'message', 'Expected a non-empty list of integers.');
    end if;
    select sum(x), count(*) into v_sum, v_cnt from unnest(v_list) as x;
    v_broke := ((v_sum % v_cnt) <> 0);
    v_exp := regexp_replace(
      regexp_replace(round(v_sum::numeric / v_cnt::numeric, 6)::text, '(\.\d*?[1-9])0+$', '\1'),
      '\.0+$',
      '.0'
    );

  elsif v_rule = 'has_upper_vowel' then
    v_str := private.parse_py_str(p_args);
    if v_str is null then
      return jsonb_build_object('ok', false, 'reason', 'invalid', 'message', 'Expected a Python string literal.');
    end if;
    v_broke := (v_str ~ '[AEIOU]');
    v_exp := length(regexp_replace(lower(v_str), '[^aeiou]', '', 'g'))::text;

  elsif v_rule = 'century_non_leap' then
    v_num := private.parse_py_int(p_args);
    if v_num is null or v_num < 1 or v_num > 9999 then
      return jsonb_build_object('ok', false, 'reason', 'invalid', 'message', 'Expected an integer year from 1 to 9999.');
    end if;
    v_broke := ((v_num % 100 = 0) and (v_num % 400 <> 0));
    v_exp := case when (v_num % 4 = 0 and (v_num % 100 <> 0 or v_num % 400 = 0)) then 'True' else 'False' end;

  elsif v_rule = 'endpoints_ordered_interior_drop' then
    v_list := private.parse_py_int_list(p_args);
    if v_list is null or coalesce(cardinality(v_list), 0) = 0 then
      return jsonb_build_object('ok', false, 'reason', 'invalid', 'message', 'Expected a non-empty list of integers.');
    end if;
    v_cnt := cardinality(v_list);
    v_desc := false;
    for v_i in 1..(v_cnt - 1) loop
      if v_list[v_i] > v_list[v_i + 1] then
        v_desc := true;
        exit;
      end if;
    end loop;
    v_broke := (v_desc and v_list[1] <= v_list[v_cnt]);
    v_exp := case when v_desc then 'False' else 'True' end;

  elsif v_rule = 'duplicate_max_second' then
    v_list := private.parse_py_int_list(p_args);
    if v_list is null then
      return jsonb_build_object('ok', false, 'reason', 'invalid', 'message', 'Expected a list of integers with at least two distinct values.');
    end if;
    select count(distinct x), max(x) into v_distinct, v_max from unnest(v_list) as x;
    if coalesce(v_distinct, 0) < 2 then
      return jsonb_build_object('ok', false, 'reason', 'invalid', 'message', 'List must contain at least two different integers.');
    end if;
    select count(*) into v_max_cnt from unnest(v_list) as x where x = v_max;
    select max(x) into v_second from unnest(v_list) as x where x < v_max;
    v_broke := (v_max_cnt >= 2);
    v_exp := v_second::text;

  elsif v_rule = 'case_insensitive_palindrome' then
    v_str := private.parse_py_str(p_args);
    if v_str is null then
      return jsonb_build_object('ok', false, 'reason', 'invalid', 'message', 'Expected a Python string literal.');
    end if;
    v_broke := (lower(v_str) = reverse(lower(v_str)) and v_str <> reverse(v_str));
    v_exp := case when lower(v_str) = reverse(lower(v_str)) then 'True' else 'False' end;

  elsif v_rule = 'split_whitespace_mismatch' then
    v_str := private.parse_py_str(p_args);
    if v_str is null or btrim(v_str, E' \t\r\n\f\v') = '' then
      return jsonb_build_object('ok', false, 'reason', 'invalid', 'message', 'Expected a string containing at least one word.');
    end if;
    v_words := regexp_split_to_array(btrim(v_str, E' \t\r\n\f\v'), E'[ \t\r\n\f\v]+');
    v_real_last := v_words[cardinality(v_words)];
    v_sp_parts := string_to_array(v_str, ' ');
    v_bug_last := v_sp_parts[cardinality(v_sp_parts)];
    v_broke := (v_bug_last is distinct from v_real_last);
    v_exp := '''' || replace(v_real_last, '''', chr(92) || '''') || '''';

  elsif v_rule = 'temp_band_zero_boundary' then
    v_num := private.parse_py_int(p_args);
    if v_num is null then
      return jsonb_build_object('ok', false, 'reason', 'invalid', 'message', 'Expected an integer temperature.');
    end if;
    v_broke := (v_num = 0);
    v_exp := case
      when v_num <= 0 then '''FREEZE'''
      when v_num < 100 then '''NORMAL'''
      else '''BOIL'''
    end;

  elsif v_rule = 'sum_between_miss_end' then
    v_pair := private.parse_py_two_ints(p_args);
    if v_pair is null or v_pair[1] > v_pair[2] or (v_pair[2] - v_pair[1]) > 100000 then
      return jsonb_build_object('ok', false, 'reason', 'invalid', 'message', 'Expected two integers a, b with a <= b (span <= 100000).');
    end if;
    v_broke := (v_pair[2] <> 0);
    v_exp := (((v_pair[2] - v_pair[1] + 1)::numeric * (v_pair[1] + v_pair[2])::numeric) / 2)::bigint::text;

  elsif v_rule = 'count_digits_zero' then
    v_num := private.parse_py_int(p_args);
    if v_num is null or v_num < 0 then
      return jsonb_build_object('ok', false, 'reason', 'invalid', 'message', 'Expected a non-negative integer (n >= 0).');
    end if;
    v_broke := (v_num = 0);
    v_exp := length(v_num::text)::text;

  elsif v_rule = 'all_positive_early_true' then
    v_list := private.parse_py_int_list(p_args);
    if v_list is null or coalesce(cardinality(v_list), 0) = 0 then
      return jsonb_build_object('ok', false, 'reason', 'invalid', 'message', 'Expected a non-empty list of integers.');
    end if;
    select
      exists(select 1 from unnest(v_list) as x where x > 0),
      exists(select 1 from unnest(v_list) as x where x <= 0)
    into v_has_pos, v_has_nonpos;
    v_broke := (v_has_pos and v_has_nonpos);
    v_exp := case when v_has_nonpos then 'False' else 'True' end;

  elsif v_rule = 'majority_strict_half' then
    v_list := private.parse_py_int_list(p_args);
    if v_list is null or coalesce(cardinality(v_list), 0) = 0 then
      return jsonb_build_object('ok', false, 'reason', 'invalid', 'message', 'Expected a non-empty list of integers.');
    end if;
    v_cnt := cardinality(v_list);
    select max(c)::integer into v_best from (select count(*) as c from unnest(v_list) as x group by x) as t;
    v_broke := ((v_best >= (v_cnt / 2)) <> (v_best * 2 > v_cnt));
    v_exp := case when v_best * 2 > v_cnt then 'True' else 'False' end;

  elsif v_rule = 'empty_str_split_comma' then
    v_str := private.parse_py_str(p_args);
    if v_str is null then
      return jsonb_build_object('ok', false, 'reason', 'invalid', 'message', 'Expected a Python string literal.');
    end if;
    v_broke := (btrim(v_str, E' \t\r\n\f\v') = '');
    v_exp := case when v_broke then '0' else coalesce(cardinality(string_to_array(v_str, ',')), 0)::text end;

  elsif v_rule = 'early_return_first_positive' then
    v_list := private.parse_py_int_list(p_args);
    if v_list is null or coalesce(cardinality(v_list), 0) = 0 then
      return jsonb_build_object('ok', false, 'reason', 'invalid', 'message', 'Expected a non-empty list of integers.');
    end if;
    v_first_pos := null;
    for v_i in 1..cardinality(v_list) loop
      if v_list[v_i] > 0 then
        v_first_pos := v_list[v_i];
        exit;
      end if;
    end loop;
    v_broke := (v_list[1] <= 0 and v_first_pos is not null);
    v_exp := coalesce(v_first_pos::text, 'None');

  elsif v_rule = 'zero_denom_crash' then
    v_pair := private.parse_py_two_ints(p_args);
    if v_pair is null then
      return jsonb_build_object('ok', false, 'reason', 'invalid', 'message', 'Expected two integers, e.g. a, b.');
    end if;
    v_broke := (v_pair[1] <> 0 and v_pair[2] = 0);
    v_exp := case
      when v_pair[2] = 0 then '0'
      else floor(v_pair[1]::numeric / v_pair[2]::numeric)::bigint::text
    end;

  elsif v_rule = 'blank_line_int_crash' then
    v_str := private.parse_py_str(p_args);
    if v_str is null then
      return jsonb_build_object('ok', false, 'reason', 'invalid', 'message', 'Expected a Python string literal.');
    end if;
    v_lines := string_to_array(v_str, E'\n');
    v_sum := 0;
    v_has_blank := false;
    for v_i in 1..coalesce(cardinality(v_lines), 0) loop
      v_line_trim := btrim(v_lines[v_i], E' \t\r\n\f\v');
      if v_line_trim = '' then
        v_has_blank := true;
      elsif v_line_trim !~ '^[+-]?\d+$' then
        return jsonb_build_object('ok', false, 'reason', 'invalid', 'message', 'Each non-blank line must contain an integer.');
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

  if v_uid is not null and not v_is_teacher then
    perform pg_catalog.pg_advisory_xact_lock(
      pg_catalog.hashtextextended(v_uid::text || ':bugbot:' || p_item_id, 0)
    );

    select (solved_at is not null)
    into v_was_solved
    from public.quiz_attempts
    where user_id = v_uid and item_id = p_item_id;

    v_was_solved := coalesce(v_was_solved, false);
    v_first_solve := (v_broke and not v_was_solved);

    insert into public.quiz_attempts (
      user_id, item_id, mode, submitted_answer, correct,
      attempt_count, first_correct, latest_correct, solved_at
    )
    values (
      v_uid, p_item_id, 'bugbot', left(btrim(p_args), 300),
      v_broke, 1, v_broke, v_broke,
      case when v_broke then now() else null end
    )
    on conflict (user_id, item_id) do update set
      submitted_answer = excluded.submitted_answer,
      correct = (public.quiz_attempts.correct or excluded.correct),
      attempt_count = public.quiz_attempts.attempt_count + 1,
      latest_correct = excluded.latest_correct,
      solved_at = coalesce(public.quiz_attempts.solved_at, excluded.solved_at),
      updated_at = now()
    returning attempt_count into v_attempt_count;
  elsif v_uid is null then
    -- Class-list students: the guest pass is tied to a class_roster row
    v_roster_rec := private.record_roster_attempt(p_guest_token, p_item_id, 'bugbot', btrim(p_args), v_broke);
    v_attempt_count := coalesce((v_roster_rec ->> 'attempt_count')::integer, 1);
    v_first_solve := coalesce((v_roster_rec ->> 'first_solve')::boolean, v_broke);
  end if;

  if not v_broke then
    return jsonb_build_object(
      'ok', true,
      'broke', false,
      'args', left(btrim(p_args), 120),
      'got', left(coalesce(nullif(p_buggy_err, ''), p_buggy_out, ''), 200),
      'attempt_count', v_attempt_count,
      'first_solve', false,
      'demo', v_is_teacher
    );
  end if;

  return jsonb_strip_nulls(
    jsonb_build_object(
      'ok', true,
      'broke', true,
      'args', left(btrim(p_args), 120),
      'exp', v_exp,
      'got', left(coalesce(nullif(p_buggy_err, ''), p_buggy_out, ''), 200),
      'explanation', v_key.explanation,
      'attempt_count', v_attempt_count,
      'first_solve', v_first_solve,
      'demo', v_is_teacher
    )
  );
end;
$$;

revoke all on function public.grade_bugbot_input(text, text, text, text, boolean, text) from public, anon, authenticated;
grant execute on function public.grade_bugbot_input(text, text, text, text, boolean, text) to anon, authenticated;

-- 8f) get_vault_status: teacher-only diagnostic count of answer vault & grader cases
-- Uses SECURITY INVOKER so RLS on teacher_answer_keys and grader_cases is enforced natively.
create or replace function public.get_vault_status()
returns jsonb
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_ak_count integer;
  v_gc_count integer;
  v_ak_kinds jsonb;
  v_gc_kinds jsonb;
begin
  if auth.uid() is null or not private.is_teacher() then
    raise exception 'Teacher access required';
  end if;

  select count(*) into v_ak_count from public.teacher_answer_keys;
  select count(*) into v_gc_count from public.grader_cases;

  select coalesce(jsonb_object_agg(kind, cnt), '{}'::jsonb)
  into v_ak_kinds
  from (select kind, count(*) as cnt from public.teacher_answer_keys group by kind) t;

  select coalesce(jsonb_object_agg(kind, cnt), '{}'::jsonb)
  into v_gc_kinds
  from (select kind, count(*) as cnt from public.grader_cases group by kind) t;

  return jsonb_build_object(
    'ok', true,
    'answer_keys_count', v_ak_count,
    'grader_cases_count', v_gc_count,
    'answer_keys_by_kind', v_ak_kinds,
    'grader_cases_by_kind', v_gc_kinds
  );
end;
$$;

revoke all on function public.get_vault_status() from public, anon, authenticated;
grant execute on function public.get_vault_status() to authenticated;

-- 8g) grade_decomposition: grades ordered algorithmic steps without leaking correct_order on miss
drop function if exists public.grade_decomposition(text, jsonb, boolean);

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
  v_roster_rec jsonb;
  v_uid uuid;
  v_is_teacher boolean;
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
  v_was_solved boolean := false;
  v_first_solve boolean := false;
  v_attempt_count integer := 0;
begin
  v_uid := auth.uid();
  if not private.has_class_access(p_guest_token) then
    return jsonb_build_object('ok', false, 'error', 'Class access required', 'code', 'CLASS_REQUIRED');
  end if;

  if p_item_id is null or length(btrim(p_item_id)) = 0 or length(p_item_id) > 120 then
    return jsonb_build_object('ok', false, 'error', 'Invalid item id');
  end if;
  if p_steps is null or jsonb_typeof(p_steps) <> 'array' then
    return jsonb_build_object('ok', false, 'error', 'Steps payload must be a JSON array');
  end if;
  if jsonb_array_length(p_steps) > 30 or octet_length(p_steps::text) > 20000 then
    return jsonb_build_object('ok', false, 'error', 'Steps payload exceeds size limits');
  end if;

  v_is_teacher := case when v_uid is not null then private.is_teacher() else false end;

  select *
  into v_key
  from public.teacher_answer_keys
  where item_id = p_item_id
    and kind = 'decompose';

  if not found then
    return jsonb_build_object('ok', false, 'error', 'Decomposition key is not ready for this item');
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
      if not v_prefix_broken then
        v_matched_prefix := v_matched_prefix + 1;
      end if;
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

  if v_uid is not null and not v_is_teacher then
    perform pg_catalog.pg_advisory_xact_lock(
      pg_catalog.hashtextextended(v_uid::text || ':decompose:' || p_item_id, 0)
    );

    select (solved_at is not null)
    into v_was_solved
    from public.quiz_attempts
    where user_id = v_uid and item_id = p_item_id;

    v_was_solved := coalesce(v_was_solved, false);
    v_first_solve := (v_is_correct and not v_was_solved);

    insert into public.quiz_attempts (
      user_id, item_id, mode, submitted_answer, correct,
      attempt_count, first_correct, latest_correct, solved_at
    )
    values (
      v_uid, p_item_id, 'decompose',
      left(format('prefix:%s/%s;wrong:%s;decoy:%s', v_matched_prefix, v_expected_count, v_wrong_count, v_has_decoy), 200),
      v_is_correct, 1, v_is_correct, v_is_correct,
      case when v_is_correct then now() else null end
    )
    on conflict (user_id, item_id) do update set
      mode = excluded.mode,
      submitted_answer = excluded.submitted_answer,
      correct = (public.quiz_attempts.correct or excluded.correct),
      attempt_count = public.quiz_attempts.attempt_count + 1,
      latest_correct = excluded.latest_correct,
      solved_at = coalesce(public.quiz_attempts.solved_at, excluded.solved_at),
      updated_at = now()
    returning attempt_count into v_attempt_count;
  elsif v_uid is null then
    -- Class-list students: the guest pass is tied to a class_roster row
    v_roster_rec := private.record_roster_attempt(p_guest_token, p_item_id, 'decompose', format('prefix:%s/%s;wrong:%s;decoy:%s', v_matched_prefix, v_expected_count, v_wrong_count, v_has_decoy), v_is_correct);
    v_attempt_count := coalesce((v_roster_rec ->> 'attempt_count')::integer, 1);
    v_first_solve := coalesce((v_roster_rec ->> 'first_solve')::boolean, v_is_correct);
  end if;

  -- Strict anti-leak: NEVER return correct_order, explanation, or runnable_code on wrong student/guest guess
  if not v_is_correct and not v_is_teacher then
    return jsonb_build_object(
      'ok', true,
      'correct', false,
      'matched_prefix', v_matched_prefix,
      'expected_count', v_expected_count,
      'wrong_count', v_wrong_count,
      'has_decoy', v_has_decoy,
      'attempt_count', v_attempt_count,
      'first_solve', false,
      'demo', false
    );
  end if;

  return jsonb_strip_nulls(
    jsonb_build_object(
      'ok', true,
      'correct', v_is_correct,
      'matched_prefix', v_matched_prefix,
      'expected_count', v_expected_count,
      'wrong_count', v_wrong_count,
      'has_decoy', v_has_decoy,
      'explanation', v_key.explanation,
      'runnable_code', coalesce(v_key.runnable_code, v_key.solution),
      'attempt_count', v_attempt_count,
      'first_solve', v_first_solve,
      'demo', v_is_teacher
    )
  );
end;
$$;

revoke all on function public.grade_decomposition(text, jsonb, boolean, text) from public, anon, authenticated;
grant execute on function public.grade_decomposition(text, jsonb, boolean, text) to anon, authenticated;

-- ---------------------------------------------------------------------------
-- 9) Secure Class-Code-First Guest Access, Membership, Teacher Class Management
--    & Leaderboard RPCs
-- All SECURITY DEFINER with search_path = '', deriving uid := auth.uid().
-- ---------------------------------------------------------------------------

-- 9a) enter_class_with_code: primary class-code entry for BOTH anon (issues guest token)
--     and authenticated users (enrolls student membership). Dual-bucket rate limited.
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
  v_token text;
  v_token_hash text;
  v_expires_at timestamptz;
  v_is_teacher boolean := false;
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

  -- Check dual-bucket rate limits BEFORE validating code
  v_rl_ip := private.check_class_code_rate_limit(v_ip_bucket);
  if not coalesce((v_rl_ip ->> 'allowed')::boolean, true) then
    return jsonb_build_object(
      'ok', false,
      'rate_limited', true,
      'retry_after_seconds', coalesce((v_rl_ip ->> 'retry_after_seconds')::integer, 300),
      'error', 'Too many incorrect class code attempts. Please wait a few minutes and try again.'
    );
  end if;

  if v_actor_bucket is not null then
    v_rl_actor := private.check_class_code_rate_limit(v_actor_bucket);
    if not coalesce((v_rl_actor ->> 'allowed')::boolean, true) then
      return jsonb_build_object(
        'ok', false,
        'rate_limited', true,
        'retry_after_seconds', coalesce((v_rl_actor ->> 'retry_after_seconds')::integer, 300),
        'error', 'Too many incorrect class code attempts. Please wait a few minutes and try again.'
      );
    end if;
  end if;

  v_code := btrim(coalesce(p_code, ''));
  if length(v_code) = 0 then
    return jsonb_build_object(
      'ok', false,
      'error', 'Please enter the class code your teacher gave you.'
    );
  end if;

  if length(v_code) > 64 then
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
        'ok', false,
        'rate_limited', true,
        'retry_after_seconds', v_retry,
        'error', 'Too many incorrect class code attempts. Please wait a few minutes and try again.'
      );
    end if;
    return jsonb_build_object(
      'ok', false,
      'error', 'That class code is not valid. Check the code your teacher gave you and try again.'
    );
  end if;

  select
    cac.id as access_code_id,
    c.id as class_id,
    c.course_key,
    c.display_name,
    c.academic_year,
    c.roster_required
  into v_match
  from public.class_access_codes cac
  join public.classes c on c.id = cac.class_id
  where cac.active = true
    and (cac.expires_at is null or cac.expires_at > now())
    and c.active = true
    and c.enrollment_open = true
    and pg_catalog.encode(
          extensions.digest(cac.code_salt || ':' || v_code, 'sha256'),
          'hex'
        ) = cac.code_hash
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
        'ok', false,
        'rate_limited', true,
        'retry_after_seconds', v_retry,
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

  -- Class-list classes: everyone except the teacher signs in with student number + PIN
  if v_match.roster_required and not (v_uid is not null and private.is_teacher()) then
    return jsonb_build_object(
      'ok', false,
      'needs_roster', true,
      'display_name', v_match.display_name,
      'course_key', v_match.course_key,
      'error', 'This class uses student number and PIN sign-in.'
    );
  end if;

  if v_uid is not null then
    v_is_teacher := private.is_teacher();
    -- Enroll non-teacher as student only; NEVER touches public.user_roles
    if not v_is_teacher then
      insert into public.class_memberships (user_id, class_id, role, active, joined_at)
      values (v_uid, v_match.class_id, 'student', true, now())
      on conflict (user_id, class_id) do update set
        active = true,
        updated_at = now();
    end if;

    delete from public.class_join_attempts where user_id = v_uid;

    return jsonb_build_object(
      'ok', true,
      'mode', 'member',
      'enrolled', true,
      'class_id', v_match.class_id,
      'course_key', v_match.course_key,
      'display_name', v_match.display_name,
      'academic_year', v_match.academic_year
    );
  end if;

  -- Anonymous Guest path: issue 256-bit random hex token, store ONLY its SHA-256 hash
  v_token := pg_catalog.encode(extensions.gen_random_bytes(32), 'hex');
  v_token_hash := pg_catalog.encode(extensions.digest(v_token, 'sha256'), 'hex');
  v_expires_at := now() + interval '14 days';

  insert into public.class_guest_grants (
    class_id, access_code_id, token_hash, expires_at
  )
  values (
    v_match.class_id, v_match.access_code_id, v_token_hash, v_expires_at
  );

  return jsonb_build_object(
    'ok', true,
    'mode', 'guest',
    'guest_token', v_token,
    'expires_at', v_expires_at,
    'class_id', v_match.class_id,
    'course_key', v_match.course_key,
    'display_name', v_match.display_name,
    'academic_year', v_match.academic_year
  );
end;
$$;

revoke all on function public.enter_class_with_code(text, text) from public, anon, authenticated;
grant execute on function public.enter_class_with_code(text, text) to anon, authenticated;

-- 9a-2) verify_guest_grant: validates a server-issued guest token hash and refreshes last_seen_at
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
begin
  v_tok := btrim(coalesce(p_guest_token, ''));
  if length(v_tok) < 16 or length(v_tok) > 256 then
    return jsonb_build_object('ok', true, 'valid', false, 'reason', 'expired_or_invalid');
  end if;

  v_hash := pg_catalog.encode(extensions.digest(v_tok, 'sha256'), 'hex');

  select
    g.id,
    g.class_id,
    g.expires_at,
    c.course_key,
    c.display_name,
    c.academic_year,
    r.student_no,
    r.full_name
  into v_row
  from public.class_guest_grants g
  join public.classes c on c.id = g.class_id
  left join public.class_roster r on r.id = g.roster_id
  where g.token_hash = v_hash
    and g.revoked = false
    and g.expires_at > now()
    and c.active = true
    and (g.roster_id is null or r.active = true)
  limit 1;

  if not found then
    return jsonb_build_object('ok', true, 'valid', false, 'reason', 'expired_or_invalid');
  end if;

  update public.class_guest_grants
  set last_seen_at = now()
  where id = v_row.id;

  return jsonb_build_object(
    'ok', true,
    'valid', true,
    'class_id', v_row.class_id,
    'course_key', v_row.course_key,
    'display_name', v_row.display_name,
    'academic_year', v_row.academic_year,
    'expires_at', v_row.expires_at,
    'student_no', v_row.student_no,
    'full_name', v_row.full_name
  );
end;
$$;

revoke all on function public.verify_guest_grant(text) from public, anon, authenticated;
grant execute on function public.verify_guest_grant(text) to anon, authenticated;

-- 9a-3) claim_guest_grant: upgrades a verified guest pass into a persistent student class membership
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
  v_is_teacher boolean := false;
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

  perform pg_catalog.pg_advisory_xact_lock(
    pg_catalog.hashtextextended('claim_gg:' || v_hash, 0)
  );

  select
    g.id,
    g.class_id,
    g.claimed_by_user_id,
    c.course_key,
    c.display_name,
    c.academic_year
  into v_row
  from public.class_guest_grants g
  join public.classes c on c.id = g.class_id
  where g.token_hash = v_hash
    and g.revoked = false
    and g.expires_at > now()
    and (g.claimed_by_user_id is null or g.claimed_by_user_id = v_uid)
    and g.roster_id is null
    and c.active = true
  limit 1;

  if not found then
    return jsonb_build_object('ok', false, 'error', 'Guest class pass is invalid or expired.');
  end if;

  v_is_teacher := private.is_teacher();

  -- Enroll non-teacher as student only; NEVER touches public.user_roles
  if not v_is_teacher then
    insert into public.class_memberships (user_id, class_id, role, active, joined_at)
    values (v_uid, v_row.class_id, 'student', true, now())
    on conflict (user_id, class_id) do update set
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
    'course_key', v_row.course_key,
    'display_name', v_row.display_name,
    'academic_year', v_row.academic_year
  );
end;
$$;

revoke all on function public.claim_guest_grant(text) from public, anon, authenticated;
grant execute on function public.claim_guest_grant(text) to authenticated;

-- 9a-4) join_class_with_code: backward-compatible authenticated wrapper delegating to enter_class_with_code
create or replace function public.join_class_with_code(p_code text)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid uuid;
begin
  v_uid := auth.uid();
  if v_uid is null then
    raise exception 'Authentication required';
  end if;

  return public.enter_class_with_code(p_code, null);
end;
$$;

revoke all on function public.join_class_with_code(text) from public, anon, authenticated;
grant execute on function public.join_class_with_code(text) to authenticated;

-- 9b) get_my_class_status: returns caller's enrollment status & active classes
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
  v_enrolled boolean := false;
begin
  v_uid := auth.uid();
  if v_uid is null then
    raise exception 'Authentication required';
  end if;

  v_is_teacher := private.is_teacher();
  select exists (select 1 from public.classes where active = true) into v_has_active_classes;

  if v_is_teacher then
    select coalesce(
      jsonb_agg(
        jsonb_build_object(
          'class_id', c.id,
          'course_key', c.course_key,
          'display_name', c.display_name,
          'academic_year', c.academic_year,
          'role', 'teacher',
          'joined_at', coalesce(cm.joined_at, c.created_at)
        )
        order by c.created_at asc
      ),
      '[]'::jsonb
    )
    into v_classes
    from public.classes c
    left join public.class_memberships cm
      on cm.class_id = c.id and cm.user_id = v_uid and cm.active = true
    where c.active = true;

    return jsonb_build_object(
      'ok', true,
      'is_teacher', true,
      'enrolled', true,
      'enrollment_required', false,
      'classes', v_classes
    );
  end if;

  select coalesce(
    jsonb_agg(
      jsonb_build_object(
        'class_id', c.id,
        'course_key', c.course_key,
        'display_name', c.display_name,
        'academic_year', c.academic_year,
        'role', cm.role,
        'joined_at', cm.joined_at
      )
      order by cm.joined_at asc
    ),
    '[]'::jsonb
  )
  into v_classes
  from public.class_memberships cm
  join public.classes c on c.id = cm.class_id
  where cm.user_id = v_uid
    and cm.active = true
    and c.active = true;

  v_enrolled := (jsonb_array_length(v_classes) > 0);

  return jsonb_build_object(
    'ok', true,
    'is_teacher', false,
    'enrolled', v_enrolled,
    'enrollment_required', (v_has_active_classes and not v_enrolled),
    'classes', v_classes
  );
end;
$$;

revoke all on function public.get_my_class_status() from public, anon, authenticated;
grant execute on function public.get_my_class_status() to authenticated;

-- 9c) teacher_get_class_overview: teacher-only class management & aggregate progress summary
create or replace function public.teacher_get_class_overview()
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_classes jsonb := '[]'::jsonb;
begin
  if auth.uid() is null or not private.is_teacher() then
    raise exception 'Teacher access required';
  end if;

  select coalesce(
    jsonb_agg(
      jsonb_build_object(
        'class_id', row_data.id,
        'id', row_data.id,
        'course_key', row_data.course_key,
        'display_name', row_data.display_name,
        'academic_year', row_data.academic_year,
        'enrollment_open', row_data.enrollment_open,
        'active', row_data.active,
        'active_code', row_data.active_code,
        'has_active_code', row_data.has_active_code,
        'code_expired', row_data.code_expired,
        'code_expires_at', row_data.code_expires_at,
        'code_created_at', row_data.code_created_at,
        'enrolled_count', row_data.enrolled_count,
        'active_guest_grants', row_data.active_guest_grants,
        'roster_required', row_data.roster_required,
        'roster_count', row_data.roster_count,
        'progress_summary', jsonb_build_object(
          'students_with_progress', row_data.students_with_progress,
          'avg_xp', row_data.avg_xp,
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
      c.course_key,
      c.display_name,
      c.academic_year,
      c.enrollment_open,
      c.active,
      c.created_at,
      c.updated_at,
      case
        when lc.id is not null then nullif(btrim(coalesce(v.active_code, '')), '')
        else null
      end as active_code,
      (lc.id is not null and (lc.expires_at is null or lc.expires_at > now())) as has_active_code,
      (lc.id is not null and lc.expires_at is not null and lc.expires_at <= now()) as code_expired,
      lc.expires_at as code_expires_at,
      lc.created_at as code_created_at,
      coalesce(st.enrolled_count, 0) as enrolled_count,
      coalesce(gg_stats.active_guest_grants, 0) as active_guest_grants,
      c.roster_required,
      (select count(*)::integer from public.class_roster r where r.class_id = c.id and r.active = true) as roster_count,
      coalesce(st.students_with_progress, 0) as students_with_progress,
      coalesce(st.avg_xp, 0) as avg_xp,
      coalesce(st.total_solved, 0) as total_solved,
      coalesce(st.avg_solved, 0) as avg_solved,
      coalesce(st.recent_active_7d, 0) as recent_active_7d
    from public.classes c
    left join public.teacher_class_code_vault v
      on v.class_id = c.id
    left join lateral (
      select cac.id, cac.expires_at, cac.created_at
      from public.class_access_codes cac
      where cac.class_id = c.id
        and cac.active = true
      order by cac.created_at desc
      limit 1
    ) lc on true
    left join lateral (
      select
        count(*)::integer as enrolled_count,
        count(pp.user_id)::integer as students_with_progress,
        coalesce(round(avg(
          case
            when pp.user_id is not null and coalesce(pp.state ->> 'xp', '') ~ '^\d+$'
            then (pp.state ->> 'xp')::numeric
            when pp.user_id is not null then 0
            else null
          end
        ))::integer, 0) as avg_xp,
        coalesce(sum(
          case
            when pp.user_id is not null and jsonb_typeof(pp.state -> 'done') = 'object'
            then (select count(*) from jsonb_object_keys(pp.state -> 'done'))
            else 0
          end
        )::integer, 0) as total_solved,
        coalesce(round(avg(
          case
            when pp.user_id is not null and jsonb_typeof(pp.state -> 'done') = 'object'
            then (select count(*)::numeric from jsonb_object_keys(pp.state -> 'done'))
            when pp.user_id is not null then 0
            else null
          end
        ), 1), 0) as avg_solved,
        count(*) filter (where pp.updated_at >= now() - interval '7 days')::integer as recent_active_7d
      from public.class_memberships cm
      left join public.player_progress pp
        on pp.user_id = cm.user_id
      where cm.class_id = c.id
        and cm.active = true
        and cm.role = 'student'
        and not exists (
          select 1 from public.user_roles ur
          where ur.user_id = cm.user_id and ur.role = 'teacher'
        )
    ) st on true
    left join lateral (
      select count(*)::integer as active_guest_grants
      from public.class_guest_grants gg
      where gg.class_id = c.id
        and gg.revoked = false
        and gg.expires_at > now()
    ) gg_stats on true
    where c.active = true
  ) as row_data;

  return jsonb_build_object(
    'ok', true,
    'classes', v_classes
  );
end;
$$;

revoke all on function public.teacher_get_class_overview() from public, anon, authenticated;
grant execute on function public.teacher_get_class_overview() to authenticated;

-- 9d) teacher_rotate_class_code: rotates salted SHA-256 code cleanly while preserving memberships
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
      and pg_catalog.encode(
            extensions.digest(cac.code_salt || ':' || v_code, 'sha256'),
            'hex'
          ) = cac.code_hash
  ) then
    return jsonb_build_object('ok', false, 'error', 'That code is already active for another class.');
  end if;

  update public.class_access_codes
  set active = false,
      deactivated_at = now(),
      updated_at = now()
  where class_id = p_class_id
    and active = true;

  v_salt := pg_catalog.encode(extensions.gen_random_bytes(16), 'hex');
  v_hash := pg_catalog.encode(extensions.digest(v_salt || ':' || v_code, 'sha256'), 'hex');

  insert into public.class_access_codes (
    class_id, code_salt, code_hash, active, expires_at, created_by
  )
  values (
    p_class_id, v_salt, v_hash, true, p_expires_at, v_uid
  )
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

-- 9e) teacher_set_enrollment_open: toggles new joins while preserving existing members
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
  set enrollment_open = coalesce(p_open, false),
      updated_at = now()
  where id = p_class_id
  returning id, course_key, display_name, enrollment_open
  into v_class;

  if not found then
    return jsonb_build_object('ok', false, 'error', 'Class not found.');
  end if;

  return jsonb_build_object(
    'ok', true,
    'class_id', v_class.id,
    'course_key', v_class.course_key,
    'display_name', v_class.display_name,
    'enrollment_open', v_class.enrollment_open
  );
end;
$$;

revoke all on function public.teacher_set_enrollment_open(uuid, boolean) from public, anon, authenticated;
grant execute on function public.teacher_set_enrollment_open(uuid, boolean) to authenticated;

-- 9f) teacher_deactivate_class_codes: revokes active join codes while preserving existing members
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
  set active = false,
      deactivated_at = now(),
      updated_at = now()
  where class_id = p_class_id
    and active = true;
  get diagnostics v_deactivated = row_count;

  insert into public.teacher_class_code_vault (class_id, active_code, updated_by, updated_at)
  values (p_class_id, '', v_uid, now())
  on conflict (class_id) do update set
    active_code = '',
    updated_by = excluded.updated_by,
    updated_at = now();

  return jsonb_build_object(
    'ok', true,
    'class_id', p_class_id,
    'deactivated_count', v_deactivated
  );
end;
$$;

revoke all on function public.teacher_deactivate_class_codes(uuid) from public, anon, authenticated;
grant execute on function public.teacher_deactivate_class_codes(uuid) to authenticated;

-- 9f-2) teacher_revoke_guest_grants: revokes active guest passes for a class (preserves enrolled members)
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
  where class_id = p_class_id
    and revoked = false
    and expires_at > now();
  get diagnostics v_revoked = row_count;

  return jsonb_build_object(
    'ok', true,
    'class_id', p_class_id,
    'revoked_count', v_revoked
  );
end;
$$;

revoke all on function public.teacher_revoke_guest_grants(uuid) from public, anon, authenticated;
grant execute on function public.teacher_revoke_guest_grants(uuid) to authenticated;

-- 9g) get_class_leaderboard: privacy-preserving leaderboard scoped strictly to caller's class
create or replace function public.get_class_leaderboard(p_class_id uuid default null)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid uuid;
  v_is_teacher boolean;
  v_class record;
  v_entries jsonb := '[]'::jsonb;
begin
  v_uid := auth.uid();
  if v_uid is null then
    raise exception 'Authentication required';
  end if;

  v_is_teacher := private.is_teacher();

  if v_is_teacher then
    if p_class_id is not null then
      select id, course_key, display_name, academic_year
      into v_class
      from public.classes
      where id = p_class_id and active = true;
    else
      select id, course_key, display_name, academic_year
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
      select c.id, c.course_key, c.display_name, c.academic_year
      into v_class
      from public.class_memberships cm
      join public.classes c on c.id = cm.class_id
      where cm.user_id = v_uid
        and cm.class_id = p_class_id
        and cm.active = true
        and c.active = true;
    else
      select c.id, c.course_key, c.display_name, c.academic_year
      into v_class
      from public.class_memberships cm
      join public.classes c on c.id = cm.class_id
      where cm.user_id = v_uid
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
        'xp', ranked.xp,
        'level', ranked.lvl,
        'solved_count', ranked.solved_count,
        'streak', ranked.streak,
        'is_me', ranked.is_me
      )
      order by ranked.rn asc
    ),
    '[]'::jsonb
  )
  into v_entries
  from (
    select
      row_number() over (order by base.xp desc, base.solved_count desc, base.streak desc, base.joined_at asc) as rn,
      coalesce(nullif(base.clean_name, ''), 'Student ' || row_number() over (order by base.joined_at asc)) as display_name,
      base.xp,
      greatest(1, floor((1.0 + sqrt(1.0 + (4.0 * greatest(0, base.xp)::numeric) / 25.0)) / 2.0)::integer) as lvl,
      base.solved_count,
      base.streak,
      base.is_me
    from (
      select
        cm.joined_at,
        (cm.user_id = v_uid) as is_me,
        left(btrim(split_part(coalesce(pp.state ->> 'name', ''), '@', 1)), 40) as clean_name,
        case
          when coalesce(pp.state ->> 'xp', '') ~ '^\d+$' then (pp.state ->> 'xp')::integer
          else 0
        end as xp,
        case
          when jsonb_typeof(pp.state -> 'done') = 'object'
          then (select count(*)::integer from jsonb_object_keys(pp.state -> 'done'))
          else 0
        end as solved_count,
        case
          when jsonb_typeof(pp.state -> 'streak') = 'object' and coalesce(pp.state -> 'streak' ->> 'count', '') ~ '^\d+$'
          then (pp.state -> 'streak' ->> 'count')::integer
          when coalesce(pp.state ->> 'streak', '') ~ '^\d+$'
          then (pp.state ->> 'streak')::integer
          else 0
        end as streak
      from public.class_memberships cm
      left join public.player_progress pp
        on pp.user_id = cm.user_id
      where cm.class_id = v_class.id
        and cm.active = true
        and cm.role = 'student'
        and not exists (
          select 1 from public.user_roles ur
          where ur.user_id = cm.user_id and ur.role = 'teacher'
        )
    ) as base
    limit 100
  ) as ranked;

  return jsonb_build_object(
    'ok', true,
    'class_id', v_class.id,
    'course_key', v_class.course_key,
    'display_name', v_class.display_name,
    'academic_year', v_class.academic_year,
    'entries', v_entries
  );
end;
$$;

revoke all on function public.get_class_leaderboard(uuid) from public, anon, authenticated;
grant execute on function public.get_class_leaderboard(uuid) to authenticated;

-- ---------------------------------------------------------------------------
-- 10) Class-list sign-in RPCs (student number + teacher-issued PIN)
-- ---------------------------------------------------------------------------

-- 10a) Resolve a class-list pass to its class_roster row (null for plain guests)
create or replace function private.roster_id_for_token(p_guest_token text)
returns uuid
language sql
stable
security definer
set search_path = ''
as $$
  select g.roster_id
  from public.class_guest_grants g
  join public.classes c on c.id = g.class_id
  join public.class_roster r on r.id = g.roster_id
  where p_guest_token is not null
    and length(btrim(p_guest_token)) between 16 and 256
    and g.token_hash = pg_catalog.encode(
          extensions.digest(btrim(p_guest_token), 'sha256'),
          'hex'
        )
    and g.revoked = false
    and g.expires_at > now()
    and c.active = true
    and r.active = true
  limit 1;
$$;

revoke all on function private.roster_id_for_token(text) from public, anon, authenticated;

-- 10b) Record one graded attempt for a class-list student; null for plain guests
create or replace function private.record_roster_attempt(
  p_guest_token text,
  p_item_id text,
  p_mode text,
  p_answer text,
  p_correct boolean
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_rid uuid;
  v_was_solved boolean;
  v_count integer;
begin
  v_rid := private.roster_id_for_token(p_guest_token);
  if v_rid is null or p_item_id is null then
    return null;
  end if;

  perform pg_catalog.pg_advisory_xact_lock(
    pg_catalog.hashtextextended(v_rid::text || ':roster:' || p_item_id, 0)
  );

  select (solved_at is not null)
  into v_was_solved
  from public.roster_attempts
  where roster_id = v_rid and item_id = p_item_id;
  v_was_solved := coalesce(v_was_solved, false);

  insert into public.roster_attempts (
    roster_id, item_id, mode, submitted_answer, correct,
    attempt_count, first_correct, latest_correct, solved_at
  )
  values (
    v_rid, p_item_id, coalesce(p_mode, 'quiz'), left(coalesce(p_answer, ''), 500),
    coalesce(p_correct, false), 1, coalesce(p_correct, false), coalesce(p_correct, false),
    case when p_correct then now() else null end
  )
  on conflict (roster_id, item_id) do update set
    mode = excluded.mode,
    submitted_answer = excluded.submitted_answer,
    correct = (public.roster_attempts.correct or excluded.correct),
    attempt_count = public.roster_attempts.attempt_count + 1,
    latest_correct = excluded.latest_correct,
    solved_at = coalesce(public.roster_attempts.solved_at, excluded.solved_at)
  returning attempt_count into v_count;

  return jsonb_build_object(
    'attempt_count', v_count,
    'first_solve', (coalesce(p_correct, false) and not v_was_solved)
  );
end;
$$;

revoke all on function private.record_roster_attempt(text, text, text, text, boolean) from public, anon, authenticated;

-- 10c) Fresh 6-digit PIN (CSPRNG; modulo bias is negligible at 2^32)
create or replace function private.new_roster_pin()
returns text
language sql
volatile
security definer
set search_path = ''
as $$
  select pg_catalog.lpad(
    (('x' || pg_catalog.encode(extensions.gen_random_bytes(4), 'hex'))::bit(32)::bigint % 1000000)::text,
    6, '0'
  );
$$;

revoke all on function private.new_roster_pin() from public, anon, authenticated;

-- 10d) enter_class_with_roster: class code + student number + PIN -> class-list pass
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
  v_row public.class_roster%rowtype;
  v_ok boolean := false;
  v_have boolean := false;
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
    return jsonb_build_object('ok', false, 'rate_limited', true,
      'retry_after_seconds', coalesce((v_rl ->> 'retry_after_seconds')::integer, 300),
      'error', 'Too many incorrect attempts. Please wait a few minutes and try again.');
  end if;
  if v_actor_bucket is not null then
    v_rl := private.check_class_code_rate_limit(v_actor_bucket);
    if not coalesce((v_rl ->> 'allowed')::boolean, true) then
      return jsonb_build_object('ok', false, 'rate_limited', true,
        'retry_after_seconds', coalesce((v_rl ->> 'retry_after_seconds')::integer, 300),
        'error', 'Too many incorrect attempts. Please wait a few minutes and try again.');
    end if;
  end if;

  v_code := btrim(coalesce(p_code, ''));
  v_no := pg_catalog.upper(pg_catalog.regexp_replace(coalesce(p_student_no, ''), '\s', '', 'g'));
  v_pin := pg_catalog.regexp_replace(coalesce(p_pin, ''), '\s', '', 'g');

  if v_code = '' or v_no = '' or v_pin = '' then
    return jsonb_build_object('ok', false,
      'error', 'Enter the class code, your student number and your PIN.');
  end if;

  select c.id, c.course_key, c.display_name, c.academic_year
  into v_class
  from public.class_access_codes cac
  join public.classes c on c.id = cac.class_id
  where length(v_code) <= 64
    and cac.active = true
    and (cac.expires_at is null or cac.expires_at > now())
    and c.active = true
    and c.enrollment_open = true
    and pg_catalog.encode(
          extensions.digest(cac.code_salt || ':' || v_code, 'sha256'),
          'hex'
        ) = cac.code_hash
  limit 1;

  if not found then
    perform private.record_class_code_failure(v_ip_bucket);
    if v_actor_bucket is not null then
      perform private.record_class_code_failure(v_actor_bucket);
    end if;
    return jsonb_build_object('ok', false,
      'error', 'That class code is not valid. Check the code your teacher gave you and try again.');
  end if;

  -- Row lock: serializes PIN checks for one student
  select * into v_row
  from public.class_roster
  where class_id = v_class.id
    and student_no = v_no
  for update;
  v_have := found;

  if v_have and v_row.locked_until is not null and v_row.locked_until > now() then
    return jsonb_build_object('ok', false, 'locked', true,
      'retry_after_seconds', greatest(1, ceil(extract(epoch from (v_row.locked_until - now())))::integer),
      'error', 'Too many wrong PINs for this student number. Wait 15 minutes or ask your teacher for a new PIN.');
  end if;

  if v_have and v_row.active and v_row.pin_hash is not null and length(v_pin) between 4 and 12 then
    v_ok := (extensions.crypt(v_pin, v_row.pin_hash) = v_row.pin_hash);
  end if;

  if not v_ok then
    -- Wrong PINs do not count against the shared IP bucket: a classroom sits behind
    -- one address. Guessing is stopped by the per-student lockout (5 tries / 15 min).
    if v_actor_bucket is not null then
      perform private.record_class_code_failure(v_actor_bucket);
    end if;
    if v_have and v_row.active then
      update public.class_roster
      set failed_count = case when failed_count + 1 >= 5 then 0 else failed_count + 1 end,
          locked_until = case when failed_count + 1 >= 5 then now() + interval '15 minutes' else locked_until end
      where id = v_row.id;
    end if;
    return jsonb_build_object('ok', false, 'error', v_bad_msg);
  end if;

  perform private.clear_class_code_failures(v_ip_bucket);
  if v_actor_bucket is not null then
    perform private.clear_class_code_failures(v_actor_bucket);
  end if;

  update public.class_roster
  set failed_count = 0,
      locked_until = null,
      last_login_at = now()
  where id = v_row.id;

  -- One-time move of a Google-account student's progress onto the class list
  if v_uid is not null and not private.is_teacher() then
    insert into public.roster_progress (roster_id, state)
    select v_row.id, pp.state
    from public.player_progress pp
    where pp.user_id = v_uid
    on conflict (roster_id) do nothing;

    insert into public.roster_attempts (
      roster_id, item_id, mode, submitted_answer, correct, attempt_count,
      first_correct, latest_correct, solved_at, created_at
    )
    select v_row.id, qa.item_id, qa.mode, qa.submitted_answer, qa.correct, qa.attempt_count,
           qa.first_correct, qa.latest_correct, qa.solved_at, qa.created_at
    from public.quiz_attempts qa
    where qa.user_id = v_uid
    on conflict (roster_id, item_id) do nothing;

    update public.class_roster
    set migrated_from_user_id = coalesce(migrated_from_user_id, v_uid)
    where id = v_row.id;
  end if;

  v_token := pg_catalog.encode(extensions.gen_random_bytes(32), 'hex');
  v_expires_at := now() + interval '30 days';

  insert into public.class_guest_grants (class_id, access_code_id, token_hash, expires_at, roster_id)
  select v_class.id, cac.id, pg_catalog.encode(extensions.digest(v_token, 'sha256'), 'hex'), v_expires_at, v_row.id
  from public.class_access_codes cac
  where cac.class_id = v_class.id and cac.active = true
  order by cac.created_at desc
  limit 1;

  return jsonb_build_object(
    'ok', true,
    'mode', 'guest',
    'roster', true,
    'guest_token', v_token,
    'expires_at', v_expires_at,
    'class_id', v_class.id,
    'course_key', v_class.course_key,
    'display_name', v_class.display_name,
    'academic_year', v_class.academic_year,
    'student_no', v_row.student_no,
    'full_name', v_row.full_name
  );
end;
$$;

revoke all on function public.enter_class_with_roster(text, text, text, text) from public, anon, authenticated;
grant execute on function public.enter_class_with_roster(text, text, text, text) to anon, authenticated;

-- 10e) roster_get_progress / roster_save_progress: class-list students' saved game
create or replace function public.roster_get_progress(p_guest_token text)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_rid uuid;
  v_row record;
begin
  v_rid := private.roster_id_for_token(p_guest_token);
  if v_rid is null then
    return jsonb_build_object('ok', false, 'code', 'CLASS_REQUIRED', 'error', 'Class pass is invalid or expired.');
  end if;

  update public.class_guest_grants
  set last_seen_at = now()
  where token_hash = pg_catalog.encode(extensions.digest(btrim(p_guest_token), 'sha256'), 'hex');

  select state, updated_at into v_row
  from public.roster_progress
  where roster_id = v_rid;

  return jsonb_build_object(
    'ok', true,
    'state', case when found then v_row.state else null end,
    'updated_at', case when found then v_row.updated_at else null end
  );
end;
$$;

revoke all on function public.roster_get_progress(text) from public, anon, authenticated;
grant execute on function public.roster_get_progress(text) to anon, authenticated;

create or replace function public.roster_save_progress(p_guest_token text, p_state jsonb)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_rid uuid;
  v_at timestamptz;
begin
  v_rid := private.roster_id_for_token(p_guest_token);
  if v_rid is null then
    return jsonb_build_object('ok', false, 'code', 'CLASS_REQUIRED', 'error', 'Class pass is invalid or expired.');
  end if;
  if p_state is null or jsonb_typeof(p_state) <> 'object' then
    return jsonb_build_object('ok', false, 'error', 'Progress must be a JSON object.');
  end if;
  if pg_catalog.pg_column_size(p_state) > 524288 then
    return jsonb_build_object('ok', false, 'error', 'Progress is too large to save.');
  end if;

  insert into public.roster_progress (roster_id, state)
  values (v_rid, p_state)
  on conflict (roster_id) do update set state = excluded.state
  returning updated_at into v_at;

  return jsonb_build_object('ok', true, 'updated_at', v_at);
end;
$$;

revoke all on function public.roster_save_progress(text, jsonb) from public, anon, authenticated;
grant execute on function public.roster_save_progress(text, jsonb) to anon, authenticated;

-- 10f) teacher_import_roster: add/update students from the class list; new
--      students get a PIN, returned ONCE in plain text so the teacher can print slips.
--      p_rows: [{"student_no": "...", "full_name": "..."}, ...]
--      p_replace = true deactivates students missing from the list (keeps their data).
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
  v_existing public.class_roster%rowtype;
  v_inserted integer := 0;
  v_updated integer := 0;
  v_deactivated integer := 0;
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
      v_bad := v_bad || jsonb_build_array(jsonb_build_object('student_no', v_elem ->> 'student_no', 'full_name', v_elem ->> 'full_name'));
      continue;
    end if;
    if v_no = any(v_seen) then
      continue;
    end if;
    v_seen := v_seen || v_no;

    select * into v_existing
    from public.class_roster
    where class_id = p_class_id and student_no = v_no;

    if found then
      v_pin := null;
      if v_existing.pin_hash is null then
        v_pin := private.new_roster_pin();
      end if;
      update public.class_roster
      set full_name = v_name,
          active = true,
          pin_hash = case when v_pin is not null then extensions.crypt(v_pin, extensions.gen_salt('bf', 8)) else pin_hash end
      where id = v_existing.id;
      v_updated := v_updated + 1;
    else
      v_pin := private.new_roster_pin();
      insert into public.class_roster (class_id, student_no, full_name, pin_hash)
      values (p_class_id, v_no, v_name, extensions.crypt(v_pin, extensions.gen_salt('bf', 8)));
      v_inserted := v_inserted + 1;
    end if;

    if v_pin is not null then
      v_pins := v_pins || jsonb_build_array(jsonb_build_object('student_no', v_no, 'full_name', v_name, 'pin', v_pin));
    end if;
  end loop;

  if p_replace and cardinality(v_seen) > 0 then
    update public.class_roster
    set active = false
    where class_id = p_class_id
      and active = true
      and not (student_no = any(v_seen));
    get diagnostics v_deactivated = row_count;
  end if;

  return jsonb_build_object(
    'ok', true,
    'inserted', v_inserted,
    'updated', v_updated,
    'deactivated', v_deactivated,
    'rejected', v_bad,
    'new_pins', v_pins
  );
end;
$$;

revoke all on function public.teacher_import_roster(uuid, jsonb, boolean) from public, anon, authenticated;
grant execute on function public.teacher_import_roster(uuid, jsonb, boolean) to authenticated;

-- 10g) teacher_reset_roster_pins: new PINs for the listed students (or the whole
--      class when p_student_nos is null). Signs those students out everywhere.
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

  for v_r in
    select id, student_no, full_name
    from public.class_roster
    where class_id = p_class_id
      and active = true
      and (p_student_nos is null or student_no = any(p_student_nos))
    order by full_name
  loop
    v_pin := private.new_roster_pin();
    update public.class_roster
    set pin_hash = extensions.crypt(v_pin, extensions.gen_salt('bf', 8)),
        failed_count = 0,
        locked_until = null
    where id = v_r.id;
    update public.class_guest_grants
    set revoked = true
    where roster_id = v_r.id and revoked = false;
    v_pins := v_pins || jsonb_build_array(jsonb_build_object('student_no', v_r.student_no, 'full_name', v_r.full_name, 'pin', v_pin));
  end loop;

  return jsonb_build_object('ok', true, 'new_pins', v_pins);
end;
$$;

revoke all on function public.teacher_reset_roster_pins(uuid, text[]) from public, anon, authenticated;
grant execute on function public.teacher_reset_roster_pins(uuid, text[]) to authenticated;

-- 10h) teacher_get_roster: class list with per-student activity (never PINs)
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

  select id, course_key, display_name, academic_year, roster_required
  into v_class
  from public.classes
  where id = p_class_id;
  if not found then
    return jsonb_build_object('ok', false, 'error', 'Class not found.');
  end if;

  select coalesce(jsonb_agg(row_to_json(x)::jsonb order by x.active desc, x.full_name), '[]'::jsonb)
  into v_students
  from (
    select
      r.student_no,
      r.full_name,
      r.active,
      (r.pin_hash is not null) as has_pin,
      (r.locked_until is not null and r.locked_until > now()) as locked,
      r.last_login_at,
      (r.migrated_from_user_id is not null) as moved_from_google,
      rp.updated_at as progress_updated_at,
      case when coalesce(rp.state ->> 'xp', '') ~ '^\d+$' then (rp.state ->> 'xp')::integer else 0 end as xp,
      case when jsonb_typeof(rp.state -> 'done') = 'object'
           then (select count(*)::integer from jsonb_object_keys(rp.state -> 'done'))
           else 0 end as solved,
      (select count(*)::integer from public.roster_attempts ra
        where ra.roster_id = r.id and ra.solved_at is not null) as graded_solved,
      (select coalesce(sum(ra.attempt_count), 0)::integer from public.roster_attempts ra
        where ra.roster_id = r.id) as graded_attempts
    from public.class_roster r
    left join public.roster_progress rp on rp.roster_id = r.id
    where r.class_id = p_class_id
  ) x;

  return jsonb_build_object(
    'ok', true,
    'class_id', v_class.id,
    'course_key', v_class.course_key,
    'display_name', v_class.display_name,
    'academic_year', v_class.academic_year,
    'roster_required', v_class.roster_required,
    'students', v_students
  );
end;
$$;

revoke all on function public.teacher_get_roster(uuid) from public, anon, authenticated;
grant execute on function public.teacher_get_roster(uuid) to authenticated;

-- 10i) teacher_set_roster_required: switch a class to student number + PIN sign-in
create or replace function public.teacher_set_roster_required(p_class_id uuid, p_required boolean)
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
  if coalesce(p_required, false)
     and not exists (select 1 from public.class_roster where class_id = p_class_id and active = true) then
    return jsonb_build_object('ok', false, 'error', 'Upload the class list before requiring it.');
  end if;

  update public.classes
  set roster_required = coalesce(p_required, false)
  where id = p_class_id;

  -- Anonymous guest passes (not tied to a student) stop working once the list is required
  if coalesce(p_required, false) then
    update public.class_guest_grants
    set revoked = true
    where class_id = p_class_id
      and roster_id is null
      and revoked = false;
    get diagnostics v_revoked = row_count;
  end if;

  return jsonb_build_object('ok', true, 'roster_required', coalesce(p_required, false), 'revoked_guest_passes', v_revoked);
end;
$$;

revoke all on function public.teacher_set_roster_required(uuid, boolean) from public, anon, authenticated;
grant execute on function public.teacher_set_roster_required(uuid, boolean) to authenticated;

-- 10j) teacher_delete_roster: end-of-term removal of the class list, its passes,
--      saved progress and attempts. Turns class-list sign-in off for the class.
create or replace function public.teacher_delete_roster(p_class_id uuid, p_confirm text)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_deleted integer := 0;
begin
  if auth.uid() is null or not private.is_teacher() then
    raise exception 'Teacher access required';
  end if;
  if p_class_id is null or not exists (select 1 from public.classes where id = p_class_id) then
    return jsonb_build_object('ok', false, 'error', 'Class not found.');
  end if;
  if coalesce(p_confirm, '') <> 'DELETE' then
    return jsonb_build_object('ok', false, 'error', 'Type DELETE to confirm.');
  end if;

  update public.classes set roster_required = false where id = p_class_id;
  delete from public.class_roster where class_id = p_class_id;
  get diagnostics v_deleted = row_count;

  return jsonb_build_object('ok', true, 'deleted', v_deleted);
end;
$$;

revoke all on function public.teacher_delete_roster(uuid, text) from public, anon, authenticated;
grant execute on function public.teacher_delete_roster(uuid, text) to authenticated;

-- Harden Supabase's pre-installed event trigger helper if present so anon/authenticated cannot invoke it via RPC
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
-- Verification queries
-- ---------------------------------------------------------------------------

select count(*) as registered_users, 150 as maximum_users
from auth.users;

select count(*) as teacher_role_count
from public.user_roles
where role = 'teacher';

select c.relname as table_name, c.relrowsecurity as rls_enabled
from pg_class c
join pg_namespace n on n.oid = c.relnamespace
where n.nspname = 'public'
  and c.relname in (
    'player_progress',
    'user_roles',
    'teacher_answer_keys',
    'quiz_attempts',
    'grader_cases',
    'classes',
    'class_access_codes',
    'teacher_class_code_vault',
    'class_memberships',
    'class_join_attempts',
    'class_guest_grants',
    'class_code_rate_limits',
    'class_roster',
    'roster_progress',
    'roster_attempts'
  )
order by c.relname;

select
  p.proname as rpc_name,
  pg_catalog.pg_get_function_identity_arguments(p.oid) as args,
  p.prosecdef as security_definer,
  p.proconfig as config,
  has_function_privilege('anon', p.oid, 'execute') as anon_exec,
  has_function_privilege('authenticated', p.oid, 'execute') as auth_exec
from pg_proc p
join pg_namespace n on n.oid = p.pronamespace
where n.nspname = 'public'
  and p.proname in (
    'hook_limit_pyquest_users',
    'get_activity_test_harness',
    'grade_code_submission',
    'grade_quiz_answer',
    'grade_bug_line',
    'grade_bugbot_input',
    'grade_decomposition',
    'get_vault_status',
    'enter_class_with_code',
    'verify_guest_grant',
    'claim_guest_grant',
    'join_class_with_code',
    'get_my_class_status',
    'teacher_get_class_overview',
    'teacher_rotate_class_code',
    'teacher_set_enrollment_open',
    'teacher_deactivate_class_codes',
    'teacher_revoke_guest_grants',
    'get_class_leaderboard',
    'enter_class_with_roster',
    'roster_get_progress',
    'roster_save_progress',
    'teacher_import_roster',
    'teacher_reset_roster_pins',
    'teacher_get_roster',
    'teacher_set_roster_required',
    'teacher_delete_roster'
  )
order by p.proname;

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
