-- PyQuest Arena: hardened teacher/student authorization, server-side grading RPCs,
-- teacher-only answer vault, and 99-user signup cap.
--
-- PUBLIC REPOSITORY FILE: contains ZERO solutions, ZERO answers, ZERO hidden test
-- expectations, and ZERO teacher email addresses.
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
-- 4) Hard signup cap: maximum 99 registered Supabase users total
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

  if v_current_user_count >= 99 then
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
-- 8) Protected Server-Side Grading RPCs
-- All SECURITY DEFINER with search_path = '', deriving uid := auth.uid().
-- ---------------------------------------------------------------------------

-- 8a) get_activity_test_harness: returns ONLY test inputs (NEVER exp, solution, ref_ops)
create or replace function public.get_activity_test_harness(p_item_id text)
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
  if v_uid is null then
    raise exception 'Authentication required';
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

revoke all on function public.get_activity_test_harness(text) from public, anon, authenticated;
grant execute on function public.get_activity_test_harness(text) to authenticated;

-- 8b) grade_code_submission: grades student Pyodide outputs against private grader_cases
create or replace function public.grade_code_submission(
  p_item_id text,
  p_results jsonb,
  p_ops integer default 0,
  p_demo boolean default false
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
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
  if v_uid is null then
    raise exception 'Authentication required';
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

  v_is_teacher := private.is_teacher();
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

  -- Teachers NEVER write attempts; students always have attempts tracked atomically
  if not v_is_teacher then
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

revoke all on function public.grade_code_submission(text, jsonb, integer, boolean) from public, anon, authenticated;
grant execute on function public.grade_code_submission(text, jsonb, integer, boolean) to authenticated;

-- 8c) grade_quiz_answer: supports quiz, explain, and escape; allows retries; never leaks on wrong guess
drop function if exists public.grade_quiz_answer(text, text);

create or replace function public.grade_quiz_answer(
  p_item_id text,
  p_answer text,
  p_mode text default 'quiz',
  p_demo boolean default false
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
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
  if v_uid is null then
    raise exception 'Authentication required';
  end if;

  if p_item_id is null or length(btrim(p_item_id)) = 0 or length(p_item_id) > 120 then
    return jsonb_build_object('ok', false, 'error', 'Invalid item id');
  end if;
  if p_answer is null or length(p_answer) > 1000 then
    return jsonb_build_object('ok', false, 'error', 'Invalid answer length');
  end if;

  v_is_teacher := private.is_teacher();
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

  -- Teachers NEVER write attempts; students track retries atomically with first_solve
  if not v_is_teacher then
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
  end if;

  -- Strict anti-leak: NEVER return explanation, clue, or correct_option on wrong student guess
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

revoke all on function public.grade_quiz_answer(text, text, text, boolean) from public, anon, authenticated;
grant execute on function public.grade_quiz_answer(text, text, text, boolean) to authenticated;

-- 8d) grade_bug_line: Stage 1 Bug Hunt & Boss Raid bug-line check; never leaks bug_lines on miss
create or replace function public.grade_bug_line(
  p_item_id text,
  p_line integer,
  p_demo boolean default false
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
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
  if v_uid is null then
    raise exception 'Authentication required';
  end if;

  if p_item_id is null or length(btrim(p_item_id)) = 0 or length(p_item_id) > 120 then
    return jsonb_build_object('ok', false, 'error', 'Invalid item id');
  end if;
  if p_line is null or p_line < 1 or p_line > 500 then
    return jsonb_build_object('ok', false, 'error', 'Invalid line number');
  end if;

  v_is_teacher := private.is_teacher();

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

  if not v_is_teacher then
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

revoke all on function public.grade_bug_line(text, integer, boolean) from public, anon, authenticated;
grant execute on function public.grade_bug_line(text, integer, boolean) to authenticated;

-- 8e) grade_bugbot_input: server-side counterexample validation without exposing solution
create or replace function public.grade_bugbot_input(
  p_item_id text,
  p_args text,
  p_buggy_out text,
  p_buggy_err text default null,
  p_demo boolean default false
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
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
  v_was_solved boolean := false;
  v_first_solve boolean := false;
  v_attempt_count integer := 0;
begin
  v_uid := auth.uid();
  if v_uid is null then
    raise exception 'Authentication required';
  end if;

  if p_item_id is null or length(btrim(p_item_id)) = 0 or length(p_item_id) > 120 then
    return jsonb_build_object('ok', false, 'reason', 'invalid', 'message', 'Invalid item id');
  end if;
  if p_args is null or length(btrim(p_args)) = 0 or length(p_args) > 1000 then
    return jsonb_build_object('ok', false, 'reason', 'parse', 'message', 'Enter valid Python arguments.');
  end if;

  v_is_teacher := private.is_teacher();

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

  else
    return jsonb_build_object('ok', false, 'reason', 'invalid', 'message', 'Unsupported BugBot validation rule.');
  end if;

  if not v_is_teacher then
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

revoke all on function public.grade_bugbot_input(text, text, text, text, boolean) from public, anon, authenticated;
grant execute on function public.grade_bugbot_input(text, text, text, text, boolean) to authenticated;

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

select count(*) as registered_users, 99 as maximum_users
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
    'grader_cases'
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
    'get_vault_status'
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
