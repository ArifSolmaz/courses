-- PyQuest Platform Step 2: Comprehensive Multi-Course DB & Security Scenarios.
-- Executed via run.sh after supabase-stub.sql + double-applied supabase-schema.sql.
\set ON_ERROR_STOP 1
\pset tuples_only on
\pset format unaligned

-- ============================================================================
-- 0) Setup users, teacher role, test vault items & helper scratch tables
-- ============================================================================
insert into auth.users (id, email, raw_user_meta_data) values
  ('00000000-0000-0000-0000-00000000000a', 'teacher@school.edu', '{"full_name":"Prof. Teacher"}'),
  ('00000000-0000-0000-0000-00000000000b', 'google.student@school.edu', '{"full_name":"Bora Google"}'),
  ('00000000-0000-0000-0000-00000000000c', 'ada.google@school.edu', '{"full_name":"Ada Google"}'),
  ('00000000-0000-0000-0000-00000000000d', 'other.google@school.edu', '{"full_name":"Other Google"}');

insert into public.user_roles (user_id, role) values
  ('00000000-0000-0000-0000-00000000000a', 'teacher');

-- Synthetic test answer keys & grader cases across CP1, CP2, DSA (zero real curriculum answers)
insert into public.teacher_answer_keys (item_id, course_id, kind, correct_option, explanation, step_meta) values
  ('cp1-test-q1', 'cp1', 'quiz', 'A', 'CP1 test explanation', '{"week":1,"diff":1}'::jsonb),
  ('cp2-test-q1', 'cp2', 'quiz', 'B', 'CP2 test explanation', '{"week":2,"diff":1}'::jsonb),
  ('cp2-test-q2', 'cp2', 'quiz', 'C', 'CP2 test 2 explanation', '{"week":3,"diff":2}'::jsonb),
  ('dsa-test-q1', 'dsa', 'quiz', 'D', 'DSA test explanation', '{"week":1,"diff":1}'::jsonb),
  ('dsa-test-bug1', 'dsa', 'bug', null, 'Bug on line 3', '{"week":2,"diff":2,"errorType":"LogicError"}'::jsonb),
  ('dsa-test-dec1', 'dsa', 'decompose', null, 'Ordered steps', '{"week":2,"diff":2,"correct_order":["Step 1","Step 2"]}'::jsonb);

update public.teacher_answer_keys set bug_lines = array[3] where item_id = 'dsa-test-bug1';

insert into public.grader_cases (item_id, course_id, kind, specs) values
  ('dsa-test-code1', 'dsa', 'code', '{
    "mode": "function",
    "ref_ops": 10,
    "tests": [
      {"idx": 0, "name": "Visible", "kind": "value", "expr": "f(2)", "exp": "4", "exp_type": "int", "exp_json": 4, "hidden": false},
      {"idx": 1, "name": "Hidden", "kind": "value", "expr": "f(5)", "exp": "25", "exp_type": "int", "exp_json": 25, "hidden": true}
    ]
  }'::jsonb);

insert into public.teacher_answer_keys (item_id, course_id, kind, step_meta) values
  ('dsa-test-code1', 'dsa', 'code', '{"week":3,"diff":2}'::jsonb);

-- Test scratch schema to hold ephemeral IDs/PINs/tokens between role switches
create schema t;
grant usage on schema t to anon, authenticated;
create table t.cls(slug text primary key, id uuid);
create table t.pins(student_no text primary key, pin text);
create table t.tok(name text primary key, token text);
create table t.att(name text primary key, id uuid, nonce text);
create table t.chk(name text primary key, id uuid, variant_index integer);
create table t.stu(student_no text primary key, id uuid);
grant all on t.cls, t.pins, t.tok, t.att, t.chk, t.stu to anon, authenticated;

-- ============================================================================
-- 1) Schema, Seeded Courses, RLS & Privilege Verification
-- ============================================================================
select 'seeded_courses', string_agg(id, ',' order by id) from public.courses;
select 'tables_without_rls', count(*)
  from pg_class c join pg_namespace n on n.oid = c.relnamespace
  where n.nspname = 'public' and c.relkind = 'r' and c.relrowsecurity = false;
select 'students_table_privs',
  has_table_privilege('anon', 'public.students', 'select'),
  has_table_privilege('authenticated', 'public.students', 'select'),
  has_table_privilege('authenticated', 'public.students', 'update');
select 'sensitive_direct_writes_blocked',
  has_table_privilege('authenticated', 'public.player_progress', 'insert'),
  has_table_privilege('authenticated', 'public.attempts', 'insert'),
  has_table_privilege('authenticated', 'public.reward_claims', 'insert'),
  has_table_privilege('authenticated', 'public.league_evidence', 'update'),
  has_table_privilege('authenticated', 'public.class_memberships', 'insert');
select 'anon_teacher_rpc_privs',
  has_function_privilege('anon', 'public.teacher_create_class(text,text,text,text,text)', 'execute'),
  has_function_privilege('anon', 'public.teacher_set_class_signin_method(uuid,text)', 'execute'),
  has_function_privilege('anon', 'public.teacher_import_roster(uuid,jsonb,boolean)', 'execute'),
  has_function_privilege('anon', 'public.teacher_reset_roster_pins(uuid,text[])', 'execute'),
  has_function_privilege('anon', 'public.teacher_get_roster(uuid)', 'execute'),
  has_function_privilege('anon', 'public.teacher_delete_roster(uuid,text)', 'execute'),
  has_function_privilege('anon', 'public.teacher_get_class_overview(text)', 'execute'),
  has_function_privilege('anon', 'public.teacher_get_league_analytics(uuid)', 'execute'),
  has_function_privilege('anon', 'public.teacher_recompute_class_league(uuid)', 'execute'),
  has_function_privilege('anon', 'public.get_vault_status(text)', 'execute'),
  has_function_privilege('anon', 'public.link_google_with_pin(text,text)', 'execute'),
  has_function_privilege('anon', 'public.claim_guest_grant(text)', 'execute');

-- ============================================================================
-- 2) Teacher Creates Classes Across CP1 (google), CP2 (pin), DSA (both) + Review Grants
-- ============================================================================
set role authenticated;
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-00000000000a', false);

with c1 as (
  select public.teacher_create_class('cp1', 'CP1 Fall Section', '2025-2026', 'google', 'FALL-CP1') j
)
insert into t.cls select 'cp1', (j ->> 'class_id')::uuid from c1;

with c2 as (
  select public.teacher_create_class('cp2', 'CP2 Spring Section', '2025-2026', 'pin', 'SPRING-CP2') j
)
insert into t.cls select 'cp2', (j ->> 'class_id')::uuid from c2;

with c3 as (
  select public.teacher_create_class('dsa', 'DSA Spring Section', '2025-2026', 'both', 'SPRING-DSA') j
)
insert into t.cls select 'dsa', (j ->> 'class_id')::uuid from c3;

-- Setting 'pin' before uploading roster works cleanly
select 'set_pin_before_roster',
  j ->> 'ok', j ->> 'sign_in_method', j ->> 'roster_required'
  from (select public.teacher_set_class_signin_method((select id from t.cls where slug='cp2'), 'pin') j) x;

-- Configure CP1 review access for CP2 and DSA classes
select 'review_grant_cp2', (public.teacher_set_review_grant((select id from t.cls where slug='cp2'), 'cp1', true) ->> 'ok');
select 'review_grant_dsa', (public.teacher_set_review_grant((select id from t.cls where slug='dsa'), 'cp1', true) ->> 'ok');

-- Overview: all courses vs filtered by cp2
select 'overview_all_count', jsonb_array_length(public.teacher_get_class_overview(null) -> 'classes');
select 'overview_cp2',
  c ->> 'course_id', c ->> 'sign_in_method', c ->> 'roster_required', c ->> 'active_code', (c -> 'review_courses')::text
  from jsonb_array_elements(public.teacher_get_class_overview('cp2') -> 'classes') c;

-- Duplicate code across two classes is rejected
select 'dup_code_rejected',
  public.teacher_rotate_class_code((select id from t.cls where slug='dsa'), 'SPRING-CP2') ->> 'error';

-- ============================================================================
-- 3) Multi-Class Roster Import & ONE Shared PIN Across CP2 + DSA
-- ============================================================================
-- Import 3 valid + 1 invalid + 1 duplicate into CP2
with r as (
  select public.teacher_import_roster(
    (select id from t.cls where slug='cp2'),
    '[
      {"student_no":"2025001","full_name":"Ada  Yılmaz"},
      {"student_no":" 2025002 ","full_name":"Can Demir"},
      {"student_no":"2025003","full_name":"Ece Kaya"},
      {"student_no":"bad no!","full_name":"Invalid"},
      {"student_no":"2025001","full_name":"Dup Ada"}
    ]'::jsonb
  ) j
)
insert into t.pins
select e ->> 'student_no', e ->> 'pin'
from r, jsonb_array_elements(r.j -> 'new_pins') e;

select 'cp2_pins_issued', count(*), min(length(pin)), max(length(pin)) from t.pins;

-- Replace toggle deactivates Ece (2025003), then reimport reactivates without issuing new PIN
select 'cp2_replace',
  j ->> 'inserted', j ->> 'updated', j ->> 'deactivated', jsonb_array_length(j -> 'new_pins')
  from (select public.teacher_import_roster(
    (select id from t.cls where slug='cp2'),
    '[{"student_no":"2025001","full_name":"Ada Yılmaz"},{"student_no":"2025002","full_name":"Can Demir"}]'::jsonb,
    true
  ) j) x;

select 'cp2_reactivate_ece',
  j ->> 'updated', jsonb_array_length(j -> 'new_pins')
  from (select public.teacher_import_roster(
    (select id from t.cls where slug='cp2'),
    '[{"student_no":"2025003","full_name":"Ece Kaya"}]'::jsonb,
    false
  ) j) x;

-- Import Ada (2025001), Ece (2025003) [BOTH already in CP2!] and Deniz (2025004) [new!] into DSA
with r as (
  select public.teacher_import_roster(
    (select id from t.cls where slug='dsa'),
    '[
      {"student_no":"2025001","full_name":"Ada Yılmaz"},
      {"student_no":"2025003","full_name":"Ece Kaya"},
      {"student_no":"2025004","full_name":"Deniz Arslan"}
    ]'::jsonb
  ) j
)
select 'dsa_multiclass_import',
  j ->> 'inserted', j ->> 'reused_existing_pin', jsonb_array_length(j -> 'new_pins'),
  (j -> 'new_pins' -> 0 ->> 'student_no')
from r;

-- Confirm ONE person = ONE students row across CP2 + DSA
reset role;
select 'total_students_rows', count(*) from public.students;

-- ============================================================================
-- 4) Sign-In Method Enforcement: google vs pin vs both
-- ============================================================================
set role anon;
select set_config('request.jwt.claim.sub', '', false);

select 'gate_google_class',
  j ->> 'ok', j ->> 'requires_google', j ->> 'sign_in_method', j ->> 'allow_pin', j ->> 'allow_google'
  from (select public.enter_class_with_code('FALL-CP1', 'c-g1') j) x;

select 'gate_pin_class',
  j ->> 'ok', j ->> 'needs_roster', j ->> 'sign_in_method', j ->> 'allow_pin', j ->> 'allow_google'
  from (select public.enter_class_with_code('SPRING-CP2', 'c-p1') j) x;

select 'gate_both_class',
  j ->> 'ok', j ->> 'sign_in_method', j ->> 'allow_pin', j ->> 'allow_google'
  from (select public.enter_class_with_code('SPRING-DSA', 'c-b1') j) x;

-- PIN sign-in rejected on google-only class
select 'pin_on_google_class',
  j ->> 'ok', j ->> 'requires_google', j ->> 'sign_in_method'
  from (select public.enter_class_with_roster('FALL-CP1', '2025001', (select pin from t.pins where student_no='2025001'), 'c-pg1') j) x;

-- Authenticated Google student (Bora) tries joining pin-only CP2 (rejected), then google CP1 (ok) and both DSA (ok)
reset role; set role authenticated;
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-00000000000b', false);

select 'google_join_pin_class',
  j ->> 'ok', j ->> 'needs_roster', j ->> 'sign_in_method'
  from (select public.join_class_with_code('SPRING-CP2') j) x;

select 'google_join_cp1',
  j ->> 'ok', j ->> 'enrolled', j ->> 'course_id'
  from (select public.join_class_with_code('FALL-CP1') j) x;

select 'google_join_dsa_both',
  j ->> 'ok', j ->> 'enrolled', j ->> 'course_id'
  from (select public.join_class_with_code('SPRING-DSA') j) x;

-- Non-teacher student calling teacher RPC raises exception
do $$
begin
  perform public.teacher_get_roster((select id from t.cls where slug='cp2'));
  raise exception 'FAIL: student should not run teacher_get_roster';
exception when others then
  if sqlerrm <> 'Teacher access required' then raise; end if;
end;
$$;
select 'student_blocked_from_teacher_rpc', 'ok';

-- ============================================================================
-- 5) PIN Lockout (5 wrong -> 15m lock) & Shared Classroom NAT IP Isolation
-- ============================================================================
reset role; set role anon;
select set_config('request.jwt.claim.sub', '', false);

select 'wrong_code', public.enter_class_with_roster('NOPE', '2025001', '123456', 'cl-badcode') ->> 'error';
select 'unknown_student', public.enter_class_with_roster('SPRING-CP2', '2099999', '123456', 'cl-unk') ->> 'error';

-- 5 wrong PINs for Can (2025002) -> locked on 6th attempt EVEN WITH RIGHT PIN
select 'can_wrong_' || g, j ->> 'ok'
  from generate_series(1, 5) g,
  lateral (select public.enter_class_with_roster('SPRING-CP2', '2025002', '000000', 'cl-can-' || g) j) x;

select 'can_locked_right_pin',
  j ->> 'ok', j ->> 'locked', j ->> 'error'
  from (select public.enter_class_with_roster('SPRING-CP2', '2025002', (select pin from t.pins where student_no='2025002'), 'cl-can-ok') j) x;

-- 12 classroom lab PCs behind ONE shared IP make wrong PIN typos -> ZERO shared IP rate limit!
select 'classroom_ip_isolated_' || g, coalesce(j ->> 'rate_limited', 'no')
  from generate_series(1, 12) g,
  lateral (select public.enter_class_with_roster('SPRING-CP2', '2025003', '99999' || (g % 10), 'lab-pc-' || g) j) x
  where g in (9, 12);

-- ============================================================================
-- 6) Multi-Course PIN Session: ONE PIN across CP2 + DSA + CP1 Review
-- ============================================================================
-- Ada signs into CP2 with her 1 shared PIN
with r as (
  select public.enter_class_with_roster('SPRING-CP2', ' 2025001 ', (select pin from t.pins where student_no='2025001'), 'cl-ada') j
)
insert into t.tok select 'ada_cp2', j ->> 'guest_token' from r;

select 'ada_verify_session',
  j ->> 'valid', j ->> 'student_no', j ->> 'full_name', j ->> 'has_pin', j ->> 'has_google',
  jsonb_array_length(j -> 'enrolled_courses'), (j -> 'review_courses')::text
  from (select public.verify_session_token((select token from t.tok where name='ada_cp2')) j) x;

-- Ada also signs into DSA with the EXACT SAME PIN!
with r as (
  select public.enter_class_with_roster('SPRING-DSA', '2025001', (select pin from t.pins where student_no='2025001'), 'cl-ada-dsa') j
)
insert into t.tok select 'ada_dsa', j ->> 'guest_token' from r;

select 'ada_dsa_same_pin_ok', (select length(token) from t.tok where name='ada_dsa');

-- Ece signs into BOTH CP2 and DSA (we will verify DSA survives CP2 delete later!)
reset role;
-- Clear Ece's failed_count/lockout from the 12 classroom typo test above before Ece signs in
update public.students set failed_count = 0, locked_until = null where student_no = '2025003';
set role anon; select set_config('request.jwt.claim.sub', '', false);

with r as (
  select public.enter_class_with_roster('SPRING-CP2', '2025003', (select pin from t.pins where student_no='2025003'), 'cl-ece-cp2') j
)
insert into t.tok select 'ece_cp2', j ->> 'guest_token' from r;

with r as (
  select public.enter_class_with_roster('SPRING-DSA', '2025003', (select pin from t.pins where student_no='2025003'), 'cl-ece-dsa') j
)
insert into t.tok select 'ece_dsa', j ->> 'guest_token' from r;

-- Course-isolated progress saving + anti-tamper XP stripping
select 'ada_save_cp2_strips_xp',
  j ->> 'ok', j ->> 'course_id', j ->> 'authoritative_xp'
  from (select public.save_player_progress('{"xp":99999,"done":{"cp2_m1":1}}'::jsonb, null, 'cp2', (select token from t.tok where name='ada_cp2')) j) x;

select 'ada_save_dsa_isolated',
  j ->> 'ok', j ->> 'course_id', j ->> 'authoritative_xp'
  from (select public.save_player_progress('{"done":{"dsa_m1":1,"dsa_m2":1}}'::jsonb, null, 'dsa', (select token from t.tok where name='ada_cp2')) j) x;

select 'ada_save_cp1_review',
  j ->> 'ok', j ->> 'course_id'
  from (select public.save_player_progress('{"done":{"cp1_rev":1}}'::jsonb, null, 'cp1', (select token from t.tok where name='ada_cp2')) j) x;

select 'ada_load_cp2_vs_dsa_done_keys',
  (select count(*) from jsonb_object_keys(public.load_course_progress('cp2', (select token from t.tok where name='ada_cp2')) -> 'state' -> 'done')),
  (select count(*) from jsonb_object_keys(public.load_course_progress('dsa', (select token from t.tok where name='ada_cp2')) -> 'state' -> 'done')),
  (select public.load_course_progress('cp1', (select token from t.tok where name='ada_cp2')) ->> 'is_review');

select 'save_non_object', public.roster_save_progress((select token from t.tok where name='ada_cp2'), '[1]'::jsonb, 'CP2') ->> 'error';
select 'save_bogus_token', public.roster_save_progress(repeat('a', 64), '{}'::jsonb, 'CP2') ->> 'code';

-- Ece saves isolated progress in both CP2 and DSA
select 'ece_save_cp2', public.roster_save_progress((select token from t.tok where name='ece_cp2'), '{"done":{"ece_cp2":1}}'::jsonb, 'CP2') ->> 'ok';
select 'ece_save_dsa', public.roster_save_progress((select token from t.tok where name='ece_dsa'), '{"done":{"ece_dsa":1}}'::jsonb, 'DSA') ->> 'ok';

-- ============================================================================
-- 7) Grading RPCs + Nonce Challenge Attempts + Idempotent Reward Claims + League Isolation
-- ============================================================================
-- Ada grades CP2 quiz (wrong -> right -> repeat)
select 'ada_cp2_quiz_wrong', j ->> 'correct', j ->> 'attempt_count'
  from (select public.grade_quiz_answer('cp2-test-q1', 'A', 'quiz', false, (select token from t.tok where name='ada_cp2')) j) x;
select 'ada_cp2_quiz_right', j ->> 'correct', j ->> 'attempt_count', j ->> 'first_solve', j ->> 'course_id'
  from (select public.grade_quiz_answer('cp2-test-q1', 'B', 'quiz', false, (select token from t.tok where name='ada_cp2')) j) x;
select 'ada_cp2_quiz_again', j ->> 'attempt_count', j ->> 'first_solve'
  from (select public.grade_quiz_answer('cp2-test-q1', 'B', 'quiz', false, (select token from t.tok where name='ada_cp2')) j) x;

-- Ada claims unverified CP2 item -> NOT_VERIFIED
select 'ada_claim_unverified',
  public.claim_activity_reward('cp2-test-q2', 'quiz', 'first_solve', 3::smallint, 'cp2_w03', 'campaign', 2::smallint, '{}'::jsonb, 1, null, null, 'cp2', null, (select token from t.tok where name='ada_cp2')) ->> 'code';

-- Ada starts server-issued challenge attempt & claims verified CP2 quiz (+30 XP)
with a as (
  select public.start_challenge_attempt('cp2-test-q1', 'quiz', null, 3600, '{}'::jsonb, 'cp2', (select token from t.tok where name='ada_cp2')) j
)
insert into t.att select 'ada_cp2_q1', (j ->> 'attempt_id')::uuid, j ->> 'nonce' from a;

select 'ada_claim_cp2_q1',
  j ->> 'ok', j ->> 'awarded', j ->> 'awarded_xp', j ->> 'authoritative_xp', j ->> 'course_id'
  from (select public.claim_activity_reward(
    'cp2-test-q1', 'quiz', 'first_solve', 2::smallint, 'cp2_w02', 'campaign', 1::smallint, '{}'::jsonb, 1,
    (select id from t.att where name='ada_cp2_q1'),
    (select nonce from t.att where name='ada_cp2_q1'),
    'cp2', null, (select token from t.tok where name='ada_cp2')
  ) j) x;

-- Replaying finalized attempt nonce is rejected!
select 'ada_replay_attempt',
  public.claim_activity_reward(
    'cp2-test-q1', 'quiz', 'first_solve', 2::smallint, 'cp2_w02', 'campaign', 1::smallint, '{}'::jsonb, 1,
    (select id from t.att where name='ada_cp2_q1'),
    (select nonce from t.att where name='ada_cp2_q1'),
    'cp2', null, (select token from t.tok where name='ada_cp2')
  ) ->> 'code';

-- Duplicate claim without nonce is idempotently rejected (+0 XP)
select 'ada_dup_claim_cp2_q1',
  j ->> 'ok', j ->> 'awarded', j ->> 'already_claimed', j ->> 'awarded_xp', j ->> 'authoritative_xp'
  from (select public.claim_activity_reward(
    'cp2-test-q1', 'quiz', 'first_solve', 2::smallint, 'cp2_w02', 'campaign', 1::smallint, '{}'::jsonb, 1,
    null, null, 'cp2', null, (select token from t.tok where name='ada_cp2')
  ) j) x;

-- Ada grades & claims DSA quiz (+30 XP) + DSA code (+70 XP, diff 2) + DSA bug line + DSA decomposition
select 'ada_dsa_harness_hides_exp',
  (j -> 'tests' -> 1 ? 'exp'), (j -> 'tests' -> 1 ->> 'name')
  from (select public.get_activity_test_harness('dsa-test-code1', (select token from t.tok where name='ada_dsa')) j) x;

select 'ada_dsa_quiz',
  public.grade_quiz_answer('dsa-test-q1', 'D', 'quiz', false, (select token from t.tok where name='ada_dsa')) ->> 'correct';

select 'ada_dsa_code',
  j ->> 'all_passed', j ->> 'passed', j ->> 'total', j ->> 'ref_ops_met'
  from (select public.grade_code_submission(
    'dsa-test-code1',
    '[{"idx":0,"val":"4","val_type":"int","val_json":4},{"idx":1,"val":"25","val_type":"int","val_json":25}]'::jsonb,
    8, false, (select token from t.tok where name='ada_dsa')
  ) j) x;

select 'ada_dsa_bug_line',
  public.grade_bug_line('dsa-test-bug1', 3, false, (select token from t.tok where name='ada_dsa')) ->> 'correct';

select 'ada_dsa_decompose',
  public.grade_decomposition('dsa-test-dec1', '["Step 1","Step 2"]'::jsonb, false, (select token from t.tok where name='ada_dsa')) ->> 'correct';

select 'ada_claim_dsa_q1',
  j ->> 'awarded_xp', j ->> 'authoritative_xp'
  from (select public.claim_activity_reward('dsa-test-q1', 'quiz', 'first_solve', 1::smallint, 'dsa_w01', 'campaign', 1::smallint, '{}'::jsonb, 1, null, null, 'dsa', null, (select token from t.tok where name='ada_dsa')) j) x;

select 'ada_claim_dsa_code1',
  j ->> 'awarded_xp', j ->> 'authoritative_xp'
  from (select public.claim_activity_reward('dsa-test-code1', 'code', 'first_solve', 3::smallint, 'dsa_w03', 'campaign', 2::smallint, '{}'::jsonb, 1, null, null, 'dsa', null, (select token from t.tok where name='ada_dsa')) j) x;

-- Verify strict per-course XP & League isolation (CP2 = 30 XP, DSA = 100 XP — NEVER combined!)
select 'ada_isolated_xp_cp2_vs_dsa',
  (public.load_course_progress('cp2', (select token from t.tok where name='ada_cp2')) ->> 'authoritative_xp'),
  (public.load_course_progress('dsa', (select token from t.tok where name='ada_dsa')) ->> 'authoritative_xp');

-- Ada solves a CP1 review item (allowed via review_grants, NEVER puts Ada on CP1 leaderboard!)
select 'ada_cp1_review_quiz',
  public.grade_quiz_answer('cp1-test-q1', 'A', 'quiz', false, (select token from t.tok where name='ada_cp2')) ->> 'correct';

-- Ece solves DSA quiz so we verify her DSA attempts & claims survive CP2 deletion
select 'ece_dsa_quiz',
  public.grade_quiz_answer('dsa-test-q1', 'D', 'quiz', false, (select token from t.tok where name='ece_dsa')) ->> 'correct';
select 'ece_dsa_claim',
  public.claim_activity_reward('dsa-test-q1', 'quiz', 'first_solve', 1::smallint, 'dsa_w01', 'campaign', 1::smallint, '{}'::jsonb, 1, null, null, 'dsa', null, (select token from t.tok where name='ece_dsa')) ->> 'awarded_xp';

-- Per-class leaderboards:
--   1) CP1 leaderboard has ONLY Bora (CP1-enrolled); Ada (CP1 review-only) is NOT included!
--   2) CP2 leaderboard shows Ada's CP2 XP (30), NOT her DSA XP (100)!
--   3) DSA leaderboard shows Ada (100 XP) above Ece (30 XP) and Bora (0 XP)!
reset role; set role authenticated;
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-00000000000b', false);
select 'lb_cp1_excludes_review_only',
  jsonb_array_length(j -> 'entries'), (j -> 'entries' -> 0 ->> 'name'), (j -> 'entries' -> 0 ->> 'is_me')
  from (select public.get_class_leaderboard((select id from t.cls where slug='cp1'), null) j) x;

reset role; set role anon; select set_config('request.jwt.claim.sub', '', false);
select 'lb_cp2_ada_cp2_only',
  (j -> 'entries' -> 0 ->> 'name'), (j -> 'entries' -> 0 ->> 'xp'), (j -> 'entries' -> 0 ->> 'is_me')
  from (select public.get_class_leaderboard((select id from t.cls where slug='cp2'), (select token from t.tok where name='ada_cp2')) j) x;

select 'lb_dsa_ranked',
  (j -> 'entries' -> 0 ->> 'name'), (j -> 'entries' -> 0 ->> 'xp'),
  (j -> 'entries' -> 1 ->> 'name'), (j -> 'entries' -> 1 ->> 'xp')
  from (select public.get_class_leaderboard((select id from t.cls where slug='dsa'), (select token from t.tok where name='ada_dsa')) j) x;

-- ============================================================================
-- 8) Google <-> PIN Account Linking (requires BOTH Google auth & valid PIN; no XP dup!)
-- ============================================================================
-- Ada's Google account first joins CP1 ('google' class), solves & claims cp1-test-q1 (+30 XP)
reset role; set role authenticated;
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-00000000000c', false);

select 'google_ada_join_cp1',
  public.join_class_with_code('FALL-CP1') ->> 'enrolled';
select 'google_ada_cp1_quiz',
  public.grade_quiz_answer('cp1-test-q1', 'A', 'quiz', false, null) ->> 'correct';
select 'google_ada_cp1_claim',
  public.claim_activity_reward('cp1-test-q1', 'quiz', 'first_solve', 1::smallint, 'w01_vars', 'campaign', 1::smallint, '{}'::jsonb, 1, null, null, 'cp1', null, null) ->> 'awarded_xp';

-- claim_guest_grant MUST reject PIN session pass
select 'claim_pin_pass_rejected',
  public.claim_guest_grant((select token from t.tok where name='ada_cp2')) ->> 'error';

-- Wrong PIN rejected for link_google_with_pin
select 'link_wrong_pin',
  public.link_google_with_pin('2025001', '000000') ->> 'ok';

-- Correct PIN links Google onto Ada's unified student record & merges CP1 cleanly!
select 'link_google_with_pin_ok',
  j ->> 'ok', j ->> 'linked', j ->> 'merged', j ->> 'student_no',
  j ->> 'has_google', j ->> 'has_pin',
  jsonb_array_length(j -> 'enrolled_courses'), (j -> 'review_courses')::text
  from (select public.link_google_with_pin('2025001', (select pin from t.pins where student_no='2025001')) j) x;

-- Verify get_my_class_status as Google Ada shows unified identity & all 3 courses, zero duplicate CP1 XP!
select 'google_ada_status_after_link',
  j ->> 'student_no', j ->> 'has_google', j ->> 'has_pin',
  jsonb_array_length(j -> 'enrolled_courses'), (j -> 'review_courses')::text
  from (select public.get_my_class_status() j) x;

select 'google_ada_unified_xp_all_3_courses',
  (public.load_course_progress('cp1', null) ->> 'authoritative_xp'),
  (public.load_course_progress('cp2', null) ->> 'authoritative_xp'),
  (public.load_course_progress('dsa', null) ->> 'authoritative_xp');

-- Another Google user CANNOT hijack Ada's already-linked student number even with PIN
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-00000000000d', false);
select 'hijack_linked_student_rejected',
  public.link_google_with_pin('2025001', (select pin from t.pins where student_no='2025001')) ->> 'error';

-- ============================================================================
-- 9) Teacher Roster, Analytics & PIN Reset (Revokes Active Sessions + Clears Lock)
-- ============================================================================
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-00000000000a', false);

select 'teacher_roster_cp2',
  e ->> 'student_no', e ->> 'full_name', e ->> 'has_pin', e ->> 'has_google',
  e ->> 'locked', e ->> 'xp', e ->> 'graded_solved', e ->> 'other_active_classes', (e ? 'pin_hash')
  from jsonb_array_elements(public.teacher_get_roster((select id from t.cls where slug='cp2')) -> 'students') e;

select 'teacher_league_analytics_dsa',
  j -> 'summary' ->> 'enrolled_count', j -> 'summary' ->> 'active_students'
  from (select public.teacher_get_league_analytics((select id from t.cls where slug='dsa')) j) x;

select 'teacher_recompute_dsa',
  j ->> 'ok', j ->> 'recomputed_count'
  from (select public.teacher_recompute_class_league((select id from t.cls where slug='dsa')) j) x;

-- Reset Ada & Can PINs -> Ada's active CP2 & DSA sessions both stop working; Can unlocked!
with r as (
  select public.teacher_reset_roster_pins((select id from t.cls where slug='cp2'), array['2025001', '2025002']) j
)
insert into t.pins
select e ->> 'student_no', e ->> 'pin'
from r, jsonb_array_elements(r.j -> 'new_pins') e
on conflict (student_no) do update set pin = excluded.pin;

reset role; set role anon; select set_config('request.jwt.claim.sub', '', false);

select 'ada_old_cp2_token_revoked',
  public.verify_guest_grant((select token from t.tok where name='ada_cp2')) ->> 'valid';
select 'ada_old_dsa_token_revoked',
  public.verify_guest_grant((select token from t.tok where name='ada_dsa')) ->> 'valid';
select 'can_unlocked_new_pin_ok',
  public.enter_class_with_roster('SPRING-CP2', '2025002', (select pin from t.pins where student_no='2025002'), 'cl-can-new') ->> 'ok';

-- ============================================================================
-- 10) Class-Scoped teacher_delete_roster: Purges Single-Class Student, Preserves Multi-Class!
-- ============================================================================
reset role; set role authenticated;
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-00000000000a', false);

select 'delete_no_confirm',
  public.teacher_delete_roster((select id from t.cls where slug='cp2'), 'yes') ->> 'error';

-- Delete CP2 roster:
--   - Can (2025002, CP2-only, PIN-only) -> 100% PURGED from students + all CP2 tables
--   - Ece (2025003, CP2 + DSA, PIN-only) -> CP2 data wiped; students row, PIN, DSA session & DSA XP PRESERVED!
--   - Ada (2025001, CP2 + DSA + CP1 Google) -> CP2 data wiped; students row, Google link, CP1 & DSA PRESERVED!
select 'delete_cp2_roster',
  j ->> 'ok', j ->> 'deleted', j ->> 'purged_students', j ->> 'preserved_students'
  from (select public.teacher_delete_roster((select id from t.cls where slug='cp2'), 'DELETE') j) x;

-- Verify Ece's CP2 pass is gone, while her DSA pass, DSA progress, and DSA XP (30) remain 100% intact!
reset role; set role anon; select set_config('request.jwt.claim.sub', '', false);
select 'ece_cp2_pass_after_delete',
  public.verify_guest_grant((select token from t.tok where name='ece_cp2')) ->> 'valid';
select 'ece_dsa_pass_intact_after_cp2_delete',
  j ->> 'valid', j ->> 'student_no',
  (public.load_course_progress('dsa', (select token from t.tok where name='ece_dsa')) ->> 'authoritative_xp')
  from (select public.verify_guest_grant((select token from t.tok where name='ece_dsa')) j) x;

-- Superuser check of database state after CP2 delete
reset role;
select 'after_cp2_delete_db_audit',
  (select exists(select 1 from public.students where student_no = '2025002')),
  (select exists(select 1 from public.students where student_no = '2025003')),
  (select exists(select 1 from public.students where student_no = '2025001' and auth_user_id is not null)),
  (select count(*) from public.class_memberships where class_id = (select id from t.cls where slug='cp2')),
  (select count(*) from public.player_progress where course_id = 'cp2'),
  (select count(*) from public.attempts where course_id = 'cp2'),
  (select count(*) from public.reward_claims where course_id = 'cp2'),
  (select count(*) from public.reward_claims where course_id = 'dsa');

-- ============================================================================
-- 11) Step 3: Privilege, RLS & Non-Teacher Authorization Audit
-- ============================================================================
-- Seed additional synthetic DSA checkpoint/diagnostic items (zero real curriculum answers)
insert into public.teacher_answer_keys (item_id, course_id, kind, correct_option, explanation, step_meta) values
  ('dsa-chk-var1', 'dsa', 'quiz', 'V0', 'Variant quiz', '{"week":6,"skills":["hashing"],"variants":[{"correct_option":"V0"},{"correct_option":"V1"},{"correct_option":"V2"}]}'::jsonb),
  ('dsa-chk-mis1', 'dsa', 'quiz', 'D', 'Misconception quiz', '{"week":4,"skills":["stack_queue"],"option_mis":{"A":"list_pop0"}}'::jsonb),
  ('dsa-diag-1', 'dsa', 'quiz', 'B', 'Big-O diagnostic', '{"week":1,"skills":["big_o"]}'::jsonb),
  ('dsa-diag-2', 'dsa', 'quiz', 'C', 'Recursion diagnostic', '{"week":5,"skills":["recursion"]}'::jsonb);

-- Direct table privilege lockdown for all Step 3 tables
select 'step3_tables_rls_and_privs',
  (select count(*) from pg_class c join pg_namespace n on n.oid = c.relnamespace where n.nspname = 'public' and c.relkind = 'r' and c.relrowsecurity = false),
  has_table_privilege('anon', 'public.checkpoints', 'select'),
  has_table_privilege('anon', 'public.checkpoint_attempts', 'select'),
  has_table_privilege('authenticated', 'public.checkpoint_attempts', 'select'),
  has_table_privilege('anon', 'public.diagnostic_results', 'select'),
  has_table_privilege('authenticated', 'public.diagnostic_results', 'select'),
  has_table_privilege('authenticated', 'public.checkpoints', 'insert'),
  has_table_privilege('authenticated', 'public.checkpoints', 'update'),
  has_table_privilege('authenticated', 'public.grades', 'insert'),
  has_table_privilege('authenticated', 'public.grades', 'update');

-- Anon blocked from ALL Step 3 teacher RPCs; both anon & authenticated blocked from internal grade recomputer
select 'step3_rpc_privs_locked',
  has_function_privilege('anon', 'public.teacher_set_class_calendar(uuid,jsonb)', 'execute'),
  has_function_privilege('anon', 'public.teacher_set_checkpoint_policy(uuid,jsonb)', 'execute'),
  has_function_privilege('anon', 'public.teacher_set_checkpoint_excused(uuid,uuid,integer,boolean,text)', 'execute'),
  has_function_privilege('anon', 'public.teacher_get_class_pacing_grid(uuid)', 'execute'),
  has_function_privilege('anon', 'private.recompute_student_checkpoint_grade(uuid,uuid,timestamptz)', 'execute'),
  has_function_privilege('authenticated', 'private.recompute_student_checkpoint_grade(uuid,uuid,timestamptz)', 'execute');

-- Non-teacher authenticated student (Bora) blocked from all 4 Step 3 teacher RPCs
set role authenticated;
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-00000000000b', false);

do $$
begin
  perform public.teacher_set_class_calendar((select id from t.cls where slug='dsa'), '{"total_weeks":14}'::jsonb);
  raise exception 'FAIL: student should not run teacher_set_class_calendar';
exception when others then
  if sqlerrm <> 'Teacher access required' then raise; end if;
end;
$$;
do $$
begin
  perform public.teacher_set_checkpoint_policy((select id from t.cls where slug='dsa'), '{"grade_weight_pct":20}'::jsonb);
  raise exception 'FAIL: student should not run teacher_set_checkpoint_policy';
exception when others then
  if sqlerrm <> 'Teacher access required' then raise; end if;
end;
$$;
do $$
begin
  perform public.teacher_set_checkpoint_excused((select id from t.cls where slug='dsa'), gen_random_uuid(), 1, true, 'x');
  raise exception 'FAIL: student should not run teacher_set_checkpoint_excused';
exception when others then
  if sqlerrm <> 'Teacher access required' then raise; end if;
end;
$$;
do $$
begin
  perform public.teacher_get_class_pacing_grid((select id from t.cls where slug='dsa'));
  raise exception 'FAIL: student should not run teacher_get_class_pacing_grid';
exception when others then
  if sqlerrm <> 'Teacher access required' then raise; end if;
end;
$$;
select 'step3_student_blocked_from_teacher_rpcs', 'ok';

-- ============================================================================
-- 12) Step 3: Pure Calendar Engine (Holidays, Exam Weeks, Overrides, Open-All)
-- ============================================================================
reset role; set role anon; select set_config('request.jwt.claim.sub', '', false);

-- Mon/Wed schedule with holidays on Wed 2026-02-18 & Mon 2026-02-23, exam week 8, overrides W1=locked & W4=open
with s as (
  select public.compute_class_calendar_schedule(
    '{
      "term_start": "2026-02-16",
      "class_days": [1, 3],
      "holidays": ["2026-02-18", "2026-02-23"],
      "exam_weeks": [8],
      "week_overrides": {"1": "locked", "4": "open"},
      "open_all_weeks": false,
      "total_weeks": 14,
      "timezone": "Europe/Istanbul"
    }'::jsonb,
    '2026-02-26 12:00:00+03'::timestamptz
  ) sched
)
select 'cal_holidays_overrides_w' || (e ->> 'week'),
  e ->> 'open_date', e ->> 'due_date', e ->> 'is_exam_week',
  coalesce(e ->> 'override', 'none'), e ->> 'unlocked',
  e ->> 'is_past', e ->> 'is_current', e ->> 'is_future'
from s, jsonb_array_elements(s.sched) e
where (e ->> 'week')::integer in (1, 2, 3, 4, 8);

-- Open-all-weeks unlocks all 14 weeks even before term_start
select 'cal_open_all_weeks',
  count(*) filter (where (e ->> 'unlocked')::boolean),
  count(*)
from jsonb_array_elements(
  public.compute_class_calendar_schedule(
    '{"term_start":"2026-09-07","class_days":[1],"open_all_weeks":true,"total_weeks":14}'::jsonb,
    '2026-08-01 12:00:00+03'::timestamptz
  )
) e;

-- Single-day class [1] (Monday) with Monday holiday shifts Week 2 cleanly without date collision
with s as (
  select public.compute_class_calendar_schedule(
    '{"term_start":"2026-02-16","class_days":[1],"holidays":["2026-02-23"],"total_weeks":4}'::jsonb,
    '2026-02-20 12:00:00+03'::timestamptz
  ) sched
)
select 'cal_single_day_holiday_shift',
  (sched -> 0 ->> 'open_date'), (sched -> 0 ->> 'due_date'),
  (sched -> 1 ->> 'open_date'), (sched -> 1 ->> 'due_date'),
  (sched -> 2 ->> 'open_date')
from s;

-- ============================================================================
-- 13) Step 3: Teacher Sets Relative Live Calendar & Policy on DSA Class
-- ============================================================================
reset role; set role authenticated;
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-00000000000a', false);

-- Input validation rejections
select 'cal_reject_bad_date', public.teacher_set_class_calendar((select id from t.cls where slug='dsa'), '{"term_start":"2026-02-30"}'::jsonb) ->> 'ok';
select 'cal_reject_bad_day', public.teacher_set_class_calendar((select id from t.cls where slug='dsa'), '{"class_days":[9]}'::jsonb) ->> 'ok';
select 'cal_reject_bad_override', public.teacher_set_class_calendar((select id from t.cls where slug='dsa'), '{"week_overrides":{"2":"hack"}}'::jsonb) ->> 'ok';
select 'pol_reject_bad_penalty', public.teacher_set_checkpoint_policy((select id from t.cls where slug='dsa'), '{"late_penalty_pct":150}'::jsonb) ->> 'ok';
select 'pol_reject_zero_attempts', public.teacher_set_checkpoint_policy((select id from t.cls where slug='dsa'), '{"max_attempts":0}'::jsonb) ->> 'ok';

-- Configure live relative DSA calendar (always deterministic regardless of day/time):
--   term_start = Monday 3 ISO weeks ago, class_days = [1, 7] (Mon & Sun), timezone = Europe/Istanbul
--   W1, W2 = past & past-due; W3 = past exam week (exempt from 0); W4 = current week (on-time now!);
--   W5 = future & locked; W6 = future with teacher override 'open'.
with cal as (
  select jsonb_build_object(
    'term_start', to_char((date_trunc('week', (now() at time zone 'Europe/Istanbul')::date::timestamp)::date - 21), 'YYYY-MM-DD'),
    'class_days', '[1, 7]'::jsonb,
    'holidays', '[]'::jsonb,
    'exam_weeks', '[3]'::jsonb,
    'week_overrides', '{"6": "open"}'::jsonb,
    'open_all_weeks', false,
    'total_weeks', 14,
    'timezone', 'Europe/Istanbul'
  ) c
)
select 'teacher_set_dsa_calendar',
  j ->> 'ok', j ->> 'has_calendar', j ->> 'current_week', j ->> 'recomputed_students',
  (j -> 'schedule' -> 3 ->> 'is_current'),
  (j -> 'schedule' -> 4 ->> 'unlocked'),
  (j -> 'schedule' -> 5 ->> 'unlocked')
from cal, lateral (
  select public.teacher_set_class_calendar((select id from t.cls where slug='dsa'), cal.c) j
) x;

select 'teacher_set_dsa_policy_initial',
  j ->> 'ok',
  j -> 'policy' ->> 'grade_weight_pct',
  j -> 'policy' ->> 'late_penalty_pct',
  j -> 'policy' ->> 'drop_lowest',
  j -> 'policy' ->> 'max_attempts',
  j -> 'policy' ->> 'retry_new_variant'
from (
  select public.teacher_set_checkpoint_policy(
    (select id from t.cls where slug='dsa'),
    '{"grade_weight_pct":20,"late_penalty_pct":0,"drop_lowest":0,"max_attempts":2,"retry_new_variant":true}'::jsonb
  ) j
) x;

-- Also configure CP1 calendar so CP1 W1 is open (to test review-student checkpoint rejection)
with cal as (
  select jsonb_build_object(
    'term_start', to_char((date_trunc('week', (now() at time zone 'Europe/Istanbul')::date::timestamp)::date), 'YYYY-MM-DD'),
    'class_days', '[1, 7]'::jsonb,
    'total_weeks', 14,
    'timezone', 'Europe/Istanbul'
  ) c
)
select 'teacher_set_cp1_calendar',
  public.teacher_set_class_calendar((select id from t.cls where slug='cp1'), cal.c) ->> 'ok'
from cal;

-- ============================================================================
-- 14) Step 3: Review Rejection, Week Lock, Variant Rotation, Anti-Tamper & Max Attempts
-- ============================================================================
reset role; set role anon; select set_config('request.jwt.claim.sub', '', false);

-- Review-only student (Ece has CP1 review via DSA review_grants, NOT enrolled in CP1) CANNOT take CP1 checkpoints!
select 'review_student_checkpoint_rejected',
  j ->> 'ok', j ->> 'error', j ->> 'code'
from (
  select public.start_checkpoint_attempt(
    (select id from t.cls where slug='cp1'), 1, 3, '["cp1-test-q1"]'::jsonb,
    (select token from t.tok where name='ece_dsa')
  ) j
) x;

-- Locked future week (W5) rejected on server!
select 'future_week_locked_rejected',
  j ->> 'ok', j ->> 'error', j ->> 'code'
from (
  select public.start_checkpoint_attempt(
    (select id from t.cls where slug='dsa'), 5, 3, '["dsa-test-q1"]'::jsonb,
    (select token from t.tok where name='ece_dsa')
  ) j
) x;

-- Ece starts W4 (current week, on-time) Attempt 1 with 2 items: dsa-chk-mis1 + dsa-test-code1
with a as (
  select public.start_checkpoint_attempt(
    (select id from t.cls where slug='dsa'), 4, 3, '["dsa-chk-mis1","dsa-test-code1"]'::jsonb,
    (select token from t.tok where name='ece_dsa')
  ) j
)
insert into t.chk select 'ece_w4_a1', (j ->> 'attempt_id')::uuid, (j ->> 'variant_index')::integer from a;

-- Calling start_checkpoint_attempt again while in_progress RESUMES same attempt & variant (no variant-shopping!)
select 'ece_w4_a1_resume_idempotent',
  j ->> 'ok', j ->> 'resumed',
  ((j ->> 'attempt_id')::uuid = (select id from t.chk where name='ece_w4_a1')),
  ((j ->> 'variant_index')::integer = (select variant_index from t.chk where name='ece_w4_a1')),
  j ->> 'is_late_now'
from (
  select public.start_checkpoint_attempt(
    (select id from t.cls where slug='dsa'), 4, 3, '["dsa-chk-mis1","dsa-test-code1"]'::jsonb,
    (select token from t.tok where name='ece_dsa')
  ) j
) x;

-- Ece submits W4 Attempt 1: dsa-chk-mis1 WRONG ('A' -> triggers list_pop0) WITH TAMPERED client score=100/correct=true;
-- dsa-test-code1 PASSES both visible & hidden tests -> Server MUST score 50.00 (ignoring client score=100)!
select 'ece_w4_a1_submit_anti_tamper',
  j ->> 'ok', j ->> 'raw_score', j ->> 'effective_score', j ->> 'is_late',
  j ->> 'passed_items', j ->> 'total_items', j ->> 'attempts_remaining',
  (j -> 'item_results' -> 0 ->> 'correct'), (j -> 'item_results' -> 0 ->> 'misconception'),
  (j -> 'item_results' -> 1 ->> 'correct')
from (
  select public.submit_checkpoint_attempt(
    (select id from t.chk where name='ece_w4_a1'),
    '[
      {"item_id":"dsa-chk-mis1","mode":"quiz","answer":"A","score":100,"correct":true,"passed":true},
      {"item_id":"dsa-test-code1","mode":"code","ops":8,"results":[{"idx":0,"val":"4","val_type":"int","val_json":4},{"idx":1,"val":"25","val_type":"int","val_json":25}]}
    ]'::jsonb,
    (select token from t.tok where name='ece_dsa')
  ) j
) x;

-- Resubmitting already-submitted attempt MUST be rejected!
select 'ece_w4_a1_resubmit_rejected',
  j ->> 'ok', j ->> 'error', j ->> 'code'
from (
  select public.submit_checkpoint_attempt(
    (select id from t.chk where name='ece_w4_a1'),
    '[{"item_id":"dsa-chk-mis1","mode":"quiz","answer":"D"}]'::jsonb,
    (select token from t.tok where name='ece_dsa')
  ) j
) x;

-- Ece starts W4 Attempt 2 -> retry_new_variant=true MUST assign a DIFFERENT variant_index!
with a as (
  select public.start_checkpoint_attempt(
    (select id from t.cls where slug='dsa'), 4, 3, '["dsa-chk-mis1","dsa-test-code1"]'::jsonb,
    (select token from t.tok where name='ece_dsa')
  ) j
)
insert into t.chk select 'ece_w4_a2', (j ->> 'attempt_id')::uuid, (j ->> 'variant_index')::integer from a;

select 'ece_w4_a2_new_variant_rotated',
  ((select variant_index from t.chk where name='ece_w4_a2') <> (select variant_index from t.chk where name='ece_w4_a1'));

-- Another student (Google Ada) CANNOT submit Ece's in-progress W4 Attempt 2!
reset role; set role authenticated;
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-00000000000c', false);
select 'ada_cannot_submit_ece_attempt',
  public.submit_checkpoint_attempt(
    (select id from t.chk where name='ece_w4_a2'),
    '[{"item_id":"dsa-chk-mis1","mode":"quiz","answer":"D"}]'::jsonb,
    null
  ) ->> 'error';

-- Google student Bora starts W4 with 2 pinned items and omits 1 item -> server grades omitted item as 0 (50.00, NEVER 100.00)!
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-00000000000b', false);
with a as (
  select public.start_checkpoint_attempt(
    (select id from t.cls where slug='dsa'), 4, 3, '["dsa-test-q1","dsa-chk-mis1"]'::jsonb, null
  ) j
)
insert into t.chk select 'bora_w4_a1', (j ->> 'attempt_id')::uuid, (j ->> 'variant_index')::integer from a;

select 'bora_omitted_item_cannot_inflate_score',
  j ->> 'ok', j ->> 'passed_items', j ->> 'total_items', j ->> 'raw_score'
from (
  select public.submit_checkpoint_attempt(
    (select id from t.chk where name='bora_w4_a1'),
    '[{"item_id":"dsa-test-q1","mode":"quiz","answer":"D"}]'::jsonb,
    null
  ) j
) x;

-- Ece submits W4 Attempt 2 with BOTH items right -> 100.00 on-time, 0 attempts remaining!
reset role; set role anon; select set_config('request.jwt.claim.sub', '', false);
select 'ece_w4_a2_submit_100',
  j ->> 'ok', j ->> 'raw_score', j ->> 'effective_score', j ->> 'is_late', j ->> 'attempts_remaining'
from (
  select public.submit_checkpoint_attempt(
    (select id from t.chk where name='ece_w4_a2'),
    '[
      {"item_id":"dsa-chk-mis1","mode":"quiz","answer":"D"},
      {"item_id":"dsa-test-code1","mode":"code","ops":8,"results":[{"idx":0,"val":"4","val_type":"int","val_json":4},{"idx":1,"val":"25","val_type":"int","val_json":25}]}
    ]'::jsonb,
    (select token from t.tok where name='ece_dsa')
  ) j
) x;

-- Attempt 3 of W4 rejected (max_attempts = 2)!
select 'ece_w4_a3_max_attempts_rejected',
  j ->> 'ok', j ->> 'error', j ->> 'attempts_used', j ->> 'max_attempts'
from (
  select public.start_checkpoint_attempt(
    (select id from t.cls where slug='dsa'), 4, 3, '["dsa-chk-mis1","dsa-test-code1"]'::jsonb,
    (select token from t.tok where name='ece_dsa')
  ) j
) x;

-- Early-opened W6 (teacher override 'open') with variant-indexed answer key dsa-chk-var1
with a as (
  select public.start_checkpoint_attempt(
    (select id from t.cls where slug='dsa'), 6, 3, '["dsa-chk-var1"]'::jsonb,
    (select token from t.tok where name='ece_dsa')
  ) j
)
insert into t.chk select 'ece_w6_a1', (j ->> 'attempt_id')::uuid, (j ->> 'variant_index')::integer from a;

select 'ece_w6_override_variant_key_100',
  j ->> 'ok', j ->> 'raw_score', j ->> 'effective_score', j ->> 'is_late'
from (
  select public.submit_checkpoint_attempt(
    (select id from t.chk where name='ece_w6_a1'),
    jsonb_build_array(jsonb_build_object(
      'item_id', 'dsa-chk-var1',
      'mode', 'quiz',
      'answer', 'V' || (select variant_index from t.chk where name='ece_w6_a1')::text
    )),
    (select token from t.tok where name='ece_dsa')
  ) j
) x;

-- ============================================================================
-- 15) Step 3: Late Penalty (0% -> 20% Recompute), Excused Exclusion & Drop Lowest
-- ============================================================================
-- Ece submits past-due W1 (100% raw). With late_penalty_pct = 0: effective_score = 100.00, is_late = true.
-- Countable weeks for Ece: W1=100, W2=0 (missing past due), W4=100, W6=100 (W3 is exam week, excluded!) -> avg = 75.00, weighted = 15.00 (20%)
with a as (
  select public.start_checkpoint_attempt(
    (select id from t.cls where slug='dsa'), 1, 3, '["dsa-test-q1"]'::jsonb,
    (select token from t.tok where name='ece_dsa')
  ) j
)
insert into t.chk select 'ece_w1_a1', (j ->> 'attempt_id')::uuid, (j ->> 'variant_index')::integer from a;

select 'ece_w1_late_zero_penalty',
  j ->> 'ok', j ->> 'raw_score', j ->> 'effective_score', j ->> 'is_late',
  j -> 'grade_summary' ->> 'checkpoint_avg',
  j -> 'grade_summary' ->> 'weighted_grade',
  (j -> 'grade_summary' -> 'missing_weeks')::text
from (
  select public.submit_checkpoint_attempt(
    (select id from t.chk where name='ece_w1_a1'),
    '[{"item_id":"dsa-test-q1","mode":"quiz","answer":"D"}]'::jsonb,
    (select token from t.tok where name='ece_dsa')
  ) j
) x;

-- Teacher updates policy to late_penalty_pct=20, grade_weight_pct=25, drop_lowest=0 -> IMMEDIATE server recompute!
-- W1 becomes 80.00; countable [W1=80, W2=0, W4=100, W6=100] -> avg = 70.00, weighted = 17.50!
reset role; set role authenticated;
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-00000000000a', false);

select 'policy_late_20_recomputes',
  public.teacher_set_checkpoint_policy(
    (select id from t.cls where slug='dsa'),
    '{"grade_weight_pct":25,"late_penalty_pct":20,"drop_lowest":0,"max_attempts":2,"retry_new_variant":true}'::jsonb
  ) ->> 'recomputed_students';

-- Inspect Ece's server-recomputed grade & W1 effective score, and capture student IDs for teacher RPC calls
reset role;
insert into t.stu (student_no, id)
select student_no, id from public.students where student_no in ('2025003', '2025004');

select 'ece_after_late_20',
  (select cp.effective_score from public.checkpoints cp join public.students s on s.id = cp.student_id where s.student_no='2025003' and cp.week=1),
  (select g.score from public.grades g join public.students s on s.id = g.student_id where s.student_no='2025003' and g.component='checkpoints'),
  (select g.weighted_score from public.grades g join public.students s on s.id = g.student_id where s.student_no='2025003' and g.component='checkpoints');

-- Teacher excuses Ece's missing W2 -> W2 excluded from denominator -> [W1=80, W4=100, W6=100] -> avg=93.33, weighted=23.33
set role authenticated;
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-00000000000a', false);

select 'ece_excuse_w2',
  j ->> 'ok',
  j -> 'checkpoint' ->> 'status',
  j -> 'checkpoint' ->> 'excused',
  j -> 'grade' ->> 'checkpoint_avg',
  j -> 'grade' ->> 'weighted_grade',
  (j -> 'grade' -> 'excused_weeks')::text
from (
  select public.teacher_set_checkpoint_excused(
    (select id from t.cls where slug='dsa'),
    (select id from t.stu where student_no='2025003'),
    2, true, 'Medical note'
  ) j
) x;

-- Teacher enables drop_lowest = 1 -> excused W2 stays excluded; drops W1 (80), keeps [W4=100, W6=100] -> avg=100.00, weighted=25.00!
select 'policy_drop_lowest_1',
  public.teacher_set_checkpoint_policy(
    (select id from t.cls where slug='dsa'),
    '{"grade_weight_pct":25,"late_penalty_pct":20,"drop_lowest":1,"max_attempts":2,"retry_new_variant":true}'::jsonb
  ) ->> 'ok';

reset role;
select 'ece_excused_plus_drop_lowest',
  g.score, g.weighted_score,
  (g.breakdown -> 'dropped_weeks')::text,
  (g.breakdown -> 'excused_weeks')::text
from public.grades g
join public.students s on s.id = g.student_id
where s.student_no = '2025003' and g.component = 'checkpoints';

-- Teacher unexcuses Ece's W2 -> W2 (0) is now lowest & dropped, keeping [W1=80, W4=100, W6=100] -> avg=93.33, weighted=23.33!
set role authenticated;
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-00000000000a', false);

select 'ece_unexcuse_w2',
  j -> 'checkpoint' ->> 'excused',
  j -> 'grade' ->> 'checkpoint_avg',
  j -> 'grade' ->> 'weighted_grade',
  (j -> 'grade' -> 'dropped_weeks')::text,
  (j -> 'grade' -> 'excused_weeks')::text
from (
  select public.teacher_set_checkpoint_excused(
    (select id from t.cls where slug='dsa'),
    (select id from t.stu where student_no='2025003'),
    2, false, null
  ) j
) x;

-- All-excused edge case (Deniz 2025004 has only past-due W1 & W2; excusing both -> avg=null, weighted=null, countable=0)
select 'deniz_excuse_w1',
  public.teacher_set_checkpoint_excused((select id from t.cls where slug='dsa'), (select id from t.stu where student_no='2025004'), 1, true, 'Excused W1') ->> 'ok';
select 'deniz_all_excused_null_grade',
  coalesce(j -> 'grade' ->> 'checkpoint_avg', 'NULL'),
  coalesce(j -> 'grade' ->> 'weighted_grade', 'NULL'),
  j -> 'grade' ->> 'countable_count',
  j -> 'grade' ->> 'excused_count'
from (
  select public.teacher_set_checkpoint_excused((select id from t.cls where slug='dsa'), (select id from t.stu where student_no='2025004'), 2, true, 'Excused W2') j
) x;

-- ============================================================================
-- 16) Step 3: Placement Diagnostic (Server-Graded, ZERO Impact on public.grades!)
-- ============================================================================
reset role; set role anon; select set_config('request.jwt.claim.sub', '', false);

select 'ece_diagnostic_submit',
  j ->> 'ok', j ->> 'counts_toward_grade', j ->> 'overall_score',
  (j -> 'weak_skills')::text,
  (j -> 'skill_scores' -> 'big_o' ->> 'score'),
  (j -> 'skill_scores' -> 'recursion' ->> 'score')
from (
  select public.submit_placement_diagnostic(
    (select id from t.cls where slug='dsa'),
    'dsa',
    'dsa-placement-v1',
    '[
      {"item_id":"dsa-diag-1","mode":"quiz","answer":"B"},
      {"item_id":"dsa-diag-2","mode":"quiz","answer":"WRONG","score":100,"correct":true}
    ]'::jsonb,
    (select token from t.tok where name='ece_dsa')
  ) j
) x;

-- Confirm diagnostic did NOT touch Ece's server grade!
reset role;
select 'ece_grade_unchanged_after_diagnostic',
  g.score, g.weighted_score,
  (select dr.counts_toward_grade from public.diagnostic_results dr join public.students s on s.id = dr.student_id where s.student_no='2025003' limit 1)
from public.grades g
join public.students s on s.id = g.student_id
where s.student_no = '2025003' and g.component = 'checkpoints';

-- ============================================================================
-- 17) Step 3: Student Pacing Isolation & Direct RLS Isolation
-- ============================================================================
-- Ece saves pacingCore & misconceptions into DSA progress
set role anon; select set_config('request.jwt.claim.sub', '', false);
select 'ece_save_pacing_state',
  public.save_player_progress(
    '{"done":{"ece_dsa":1},"pacingCore":{"1":{"done":3,"total":3},"2":{"done":2,"total":3},"4":{"done":2,"total":2}},"misconceptions":{"lost_pointer":{"count":2,"week":4,"weeks":{"4":2}}}}'::jsonb,
    null, 'dsa', (select token from t.tok where name='ece_dsa')
  ) ->> 'ok';

-- Ece calls get_my_course_pacing on enrolled DSA & review CP1
select 'ece_my_pacing_dsa',
  j ->> 'ok', j ->> 'is_review', j ->> 'has_calendar', j ->> 'current_week',
  j -> 'grade' ->> 'checkpoint_avg',
  j -> 'checkpoints_by_week' -> '1' ->> 'effective_score',
  j -> 'checkpoints_by_week' -> '4' ->> 'effective_score',
  jsonb_array_length(j -> 'diagnostics')
from (
  select public.get_my_course_pacing('dsa', (select id from t.cls where slug='dsa'), (select token from t.tok where name='ece_dsa')) j
) x;

select 'ece_my_pacing_cp1_review',
  j ->> 'ok', j ->> 'is_review', j ->> 'has_calendar',
  coalesce(j ->> 'grade', 'NULL'),
  jsonb_array_length(j -> 'checkpoints')
from (
  select public.get_my_course_pacing('cp1', null, (select token from t.tok where name='ece_dsa')) j
) x;

-- Google Ada calls get_my_course_pacing on DSA: sees ONLY Ada's data (0 diagnostics, 0 submitted checkpoints), NEVER Ece's!
reset role; set role authenticated;
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-00000000000c', false);

select 'ada_my_pacing_isolated_from_ece',
  j ->> 'ok', j ->> 'is_review',
  j -> 'grade' ->> 'checkpoint_avg',
  jsonb_array_length(j -> 'diagnostics'),
  (j -> 'checkpoints_by_week' ? '4')
from (
  select public.get_my_course_pacing('dsa', (select id from t.cls where slug='dsa'), null) j
) x;

-- Direct RLS check as Google Ada: can read ONLY own grades & own checkpoints (NEVER Ece's or Deniz's!)
select 'ada_rls_direct_isolation',
  (select count(*) from public.grades),
  (select count(*) from public.checkpoints);

-- ============================================================================
-- 18) Step 3: Teacher Pacing Grid (Student x Week, Behind, Misconceptions, Diagnostics)
-- ============================================================================
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-00000000000a', false);

select 'teacher_pacing_grid_summary',
  j ->> 'ok', j ->> 'course_id', j ->> 'current_week',
  j -> 'summary' ->> 'enrolled_count',
  j -> 'summary' ->> 'behind_count',
  jsonb_array_length(j -> 'students'),
  jsonb_array_length(j -> 'top_misconceptions'),
  jsonb_array_length(j -> 'diagnostic_skill_summary')
from (
  select public.teacher_get_class_pacing_grid((select id from t.cls where slug='dsa')) j
) x;

select 'teacher_pacing_grid_ece',
  s ->> 'student_no',
  s ->> 'status_label',
  s ->> 'behind_weeks',
  s -> 'grade' ->> 'checkpoint_avg',
  s -> 'grade' ->> 'weighted_grade',
  s -> 'checkpoints_by_week' -> '1' ->> 'effective_score',
  s -> 'checkpoints_by_week' -> '2' ->> 'status',
  s -> 'checkpoints_by_week' -> '4' ->> 'effective_score',
  s -> 'progress_core_by_week' -> '1' ->> 'done',
  s -> 'progress_core_by_week' -> '1' ->> 'total',
  s -> 'diagnostic' ->> 'overall_score'
from jsonb_array_elements(public.teacher_get_class_pacing_grid((select id from t.cls where slug='dsa')) -> 'students') s
where s ->> 'student_no' = '2025003';

select 'teacher_pacing_grid_misconceptions',
  m ->> 'misconception', m ->> 'count', m ->> 'students_count'
from jsonb_array_elements(public.teacher_get_class_pacing_grid((select id from t.cls where slug='dsa')) -> 'top_misconceptions') m;

select 'teacher_pacing_grid_diag_skills',
  d ->> 'skill_id', d ->> 'avg_score', d ->> 'students_tested', d ->> 'weak_student_count'
from jsonb_array_elements(public.teacher_get_class_pacing_grid((select id from t.cls where slug='dsa')) -> 'diagnostic_skill_summary') d;

-- ============================================================================
-- 19) Step 4: review_activity RLS, Privilege Lockdown & Teacher Authorization
-- ============================================================================
reset role;

select 'step4_review_activity_rls_and_privs',
  (select count(*) from pg_class c join pg_namespace n on n.oid = c.relnamespace where n.nspname = 'public' and c.relkind = 'r' and c.relrowsecurity = false),
  has_table_privilege('anon', 'public.review_activity', 'select'),
  has_table_privilege('anon', 'public.review_activity', 'insert'),
  has_table_privilege('authenticated', 'public.review_activity', 'select'),
  has_table_privilege('authenticated', 'public.review_activity', 'insert'),
  has_table_privilege('authenticated', 'public.review_activity', 'update'),
  has_table_privilege('authenticated', 'public.review_activity', 'delete'),
  has_function_privilege('anon', 'public.teacher_get_review_grants(uuid)', 'execute'),
  has_function_privilege('anon', 'public.teacher_set_review_grant(uuid,text,boolean)', 'execute'),
  has_function_privilege('anon', 'public.record_review_activity(text,text,text,boolean,uuid,text,text)', 'execute'),
  has_function_privilege('authenticated', 'public.record_review_activity(text,text,text,boolean,uuid,text,text)', 'execute');

-- Non-teacher authenticated student (Bora) MUST be blocked from teacher_get_review_grants & teacher_set_review_grant
set role authenticated;
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-00000000000b', false);

do $$
declare
  v_blocked integer := 0;
  v_cid uuid;
begin
  select id into v_cid from t.cls where slug = 'dsa';
  begin perform public.teacher_get_review_grants(v_cid); exception when others then v_blocked := v_blocked + 1; end;
  begin perform public.teacher_set_review_grant(v_cid, 'cp2', true); exception when others then v_blocked := v_blocked + 1; end;
  if v_blocked <> 2 then
    raise exception 'Expected both Step 4 teacher RPCs to reject student, got %', v_blocked;
  end if;
end $$;
select 'step4_student_blocked_from_teacher_rpcs', 'ok';

-- ============================================================================
-- 20) Step 4: Review Grants, Recommended Flags, Self-Grant Rejection & Toggle
-- ============================================================================
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-00000000000a', false);

-- Self-grant MUST be rejected
select 'step4_self_grant_rejected',
  j ->> 'ok', j ->> 'error'
from (
  select public.teacher_set_review_grant((select id from t.cls where slug='dsa'), 'dsa', true) j
) x;

-- DSA grants CP2 in addition to CP1; test idempotent on -> off -> on toggle
select 'step4_dsa_grant_cp2_on',
  j ->> 'ok', j ->> 'course_id', j ->> 'target_course_id', j ->> 'enabled'
from (
  select public.teacher_set_review_grant((select id from t.cls where slug='dsa'), 'cp2', true) j
) x;

select 'step4_dsa_grant_cp2_off',
  j ->> 'ok', j ->> 'enabled'
from (
  select public.teacher_set_review_grant((select id from t.cls where slug='dsa'), 'cp2', false) j
) x;

select 'step4_dsa_grant_cp2_re_on',
  j ->> 'ok', j ->> 'enabled'
from (
  select public.teacher_set_review_grant((select id from t.cls where slug='dsa'), 'cp2', true) j
) x;

-- Verify recommended defaults across DSA (cp1+cp2 recommended), CP2 (cp1 recommended), CP1 (none recommended)
select 'step4_grants_dsa',
  g ->> 'target_course_id', g ->> 'enabled', g ->> 'recommended'
from jsonb_array_elements(public.teacher_get_review_grants((select id from t.cls where slug='dsa')) -> 'grants') g;

select 'step4_grants_cp2',
  g ->> 'target_course_id', g ->> 'enabled', g ->> 'recommended'
from jsonb_array_elements(public.teacher_get_review_grants((select id from t.cls where slug='cp2')) -> 'grants') g;

select 'step4_grants_cp1',
  g ->> 'target_course_id', g ->> 'enabled', g ->> 'recommended'
from jsonb_array_elements(public.teacher_get_review_grants((select id from t.cls where slug='cp1')) -> 'grants') g;

-- ============================================================================
-- 21) Step 4: Review Pacing (All Weeks Unlocked, Granting Classes) & Checkpoint Blocks
-- ============================================================================
-- Ece (DSA-enrolled, CP1 review-only) gets ALL 14 CP1 weeks unlocked despite CP1 calendar, grade=null, checkpoints=[], and granting_classes=[DSA]
reset role; set role anon; select set_config('request.jwt.claim.sub', '', false);

select 'step4_ece_cp1_review_pacing',
  j ->> 'ok',
  j ->> 'is_review',
  j ->> 'has_calendar',
  coalesce(j ->> 'grade', 'NULL'),
  jsonb_array_length(j -> 'checkpoints'),
  (select count(*) from jsonb_array_elements(j -> 'schedule') e where (e ->> 'unlocked')::boolean = true),
  jsonb_array_length(j -> 'schedule'),
  jsonb_array_length(j -> 'granting_classes'),
  (j -> 'granting_classes' -> 0 ->> 'course_id'),
  (j -> 'granting_classes' -> 0 ->> 'display_name')
from (
  select public.get_my_course_pacing('cp1', null, (select token from t.tok where name='ece_dsa')) j
) x;

-- Bora (CP1-enrolled) starts a CP1 W1 checkpoint attempt; Ece (CP1 review-only) MUST be blocked from BOTH start & submit!
reset role; set role authenticated;
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-00000000000b', false);

with a as (
  select public.start_checkpoint_attempt(
    (select id from t.cls where slug='cp1'), 1, 3, '["cp1-test-q1"]'::jsonb, null
  ) j
)
insert into t.chk select 'bora_cp1_w1_a1', (j ->> 'attempt_id')::uuid, (j ->> 'variant_index')::integer from a;

reset role; set role anon; select set_config('request.jwt.claim.sub', '', false);

select 'step4_review_student_start_cp1_blocked',
  j ->> 'ok', j ->> 'error', j ->> 'code'
from (
  select public.start_checkpoint_attempt(
    (select id from t.cls where slug='cp1'), 1, 3, '["cp1-test-q1"]'::jsonb,
    (select token from t.tok where name='ece_dsa')
  ) j
) x;

select 'step4_review_student_submit_cp1_blocked',
  j ->> 'ok', j ->> 'error', j ->> 'code'
from (
  select public.submit_checkpoint_attempt(
    (select id from t.chk where name='bora_cp1_w1_a1'),
    '[{"item_id":"cp1-test-q1","mode":"quiz","answer":"A"}]'::jsonb,
    (select token from t.tok where name='ece_dsa')
  ) j
) x;

-- ============================================================================
-- 22) Step 4: Isolated Review Practice & STRICT Target Course Exclusion
-- ============================================================================
-- Ece solves a CP1 review item first (verified attempt), then claims CP1 review reward, then saves separate CP1 review progress
select 'step4_ece_cp1_review_quiz',
  public.grade_quiz_answer('cp1-test-q1', 'A', 'quiz', false, (select token from t.tok where name='ece_dsa')) ->> 'correct';

select 'step4_ece_cp1_review_claim_and_save',
  c ->> 'ok',
  c ->> 'is_review',
  c ->> 'awarded',
  c ->> 'awarded_xp',
  sv ->> 'ok',
  sv ->> 'is_review'
from (
  select public.claim_activity_reward(
    'cp1-test-q1', 'quiz', 'first_solve', 1::smallint, 'w01_vars', 'campaign', 1::smallint,
    '{}'::jsonb, 1, null, null, 'cp1', null, (select token from t.tok where name='ece_dsa')
  ) c,
  public.save_player_progress(
    '{"done":{"cp1-test-q1":1,"cp1-w04-lists-1":1},"reviewMarker":"cp1_only"}'::jsonb,
    null, 'cp1', (select token from t.tok where name='ece_dsa')
  ) sv
) x;

-- Confirm Ece's CP1 progress is saved separately with class_id=NULL, DSA XP/progress untouched, and ZERO CP1 league_evidence row!
reset role;
select 'step4_ece_progress_and_league_isolation',
  (select pp.class_id is null from public.player_progress pp join public.students s on s.id = pp.student_id where s.student_no='2025003' and pp.course_id='cp1'),
  (select pp.state ->> 'reviewMarker' from public.player_progress pp join public.students s on s.id = pp.student_id where s.student_no='2025003' and pp.course_id='cp1'),
  (select (pp.state -> 'done' ? 'ece_dsa') from public.player_progress pp join public.students s on s.id = pp.student_id where s.student_no='2025003' and pp.course_id='dsa'),
  (select le.authoritative_xp from public.league_evidence le join public.students s on s.id = le.student_id where s.student_no='2025003' and le.course_id='dsa'),
  (select count(*) from public.league_evidence le join public.students s on s.id = le.student_id where s.student_no='2025003' and le.course_id='cp1');

-- Confirm Ece is STRICTLY EXCLUDED from ALL CP1 target-course views:
--   1) CP1 leaderboard
--   2) CP1 teacher_get_class_progress (by class_id AND by course_id only!)
--   3) CP1 teacher_get_league_analytics
--   4) CP1 teacher_get_class_pacing_grid
set role authenticated;
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-00000000000a', false);

select 'step4_cp1_strictly_excludes_review_ece',
  (select count(*) from jsonb_array_elements(public.get_class_leaderboard((select id from t.cls where slug='cp1'), null) -> 'entries') e where e ->> 'name' like '%Ece%'),
  (select count(*) from jsonb_array_elements(public.teacher_get_class_progress((select id from t.cls where slug='cp1'), null) -> 'rows') r where r ->> 'student_no' = '2025003'),
  (select count(*) from jsonb_array_elements(public.teacher_get_class_progress(null, 'cp1') -> 'rows') r where r ->> 'student_no' = '2025003'),
  (select count(*) from jsonb_array_elements(public.teacher_get_league_analytics((select id from t.cls where slug='cp1')) -> 'entries') e where e ->> 'student_no' = '2025003'),
  (select count(*) from jsonb_array_elements(public.teacher_get_class_pacing_grid((select id from t.cls where slug='cp1')) -> 'students') s where s ->> 'student_no' = '2025003');

-- ============================================================================
-- 23) Step 4: record_review_activity -> teacher_get_review_grants & Pacing Grid
-- ============================================================================
reset role; set role anon; select set_config('request.jwt.claim.sub', '', false);

-- Visit -> Complete -> Re-visit (NEVER un-completes; visited_count increments 1 -> 2 -> 3)
select 'step4_ece_ra_visit1',
  j ->> 'ok', j ->> 'source_course_id', j ->> 'review_course_id', j ->> 'item_id', j ->> 'skill_id',
  j ->> 'visited_count', j ->> 'completed', (j ->> 'completed_at' is not null)
from (
  select public.record_review_activity('cp1', 'cp1-w04-lists-1', 'lists', false, null, 'dsa', (select token from t.tok where name='ece_dsa')) j
) x;

select 'step4_ece_ra_complete',
  j ->> 'ok', j ->> 'visited_count', j ->> 'completed', (j ->> 'completed_at' is not null)
from (
  select public.record_review_activity('cp1', 'cp1-w04-lists-1', 'lists', true, null, 'dsa', (select token from t.tok where name='ece_dsa')) j
) x;

select 'step4_ece_ra_revisit_stays_completed',
  j ->> 'ok', j ->> 'visited_count', j ->> 'completed', (j ->> 'completed_at' is not null)
from (
  select public.record_review_activity('cp1', 'cp1-w04-lists-1', null, false, null, 'dsa', (select token from t.tok where name='ece_dsa')) j
) x;

-- Ece also completes a CP1 recursion item and visits a CP2 classes item
select 'step4_ece_ra_more',
  (public.record_review_activity('cp1', 'cp1-w08-rec-1', 'recursion', true, (select id from t.cls where slug='dsa'), 'dsa', (select token from t.tok where name='ece_dsa')) ->> 'ok'),
  (public.record_review_activity('cp2', 'cp2-w03-oop-1', 'classes', false, (select id from t.cls where slug='dsa'), 'dsa', (select token from t.tok where name='ece_dsa')) ->> 'ok');

-- Bora (Google student in DSA) visits CP1 recursion item attributed to DSA
reset role; set role authenticated;
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-00000000000b', false);

select 'step4_bora_ra_visit',
  j ->> 'ok', j ->> 'source_course_id', j ->> 'review_course_id', j ->> 'visited_count', j ->> 'completed'
from (
  select public.record_review_activity('cp1', 'cp1-w08-rec-1', 'recursion', false, null, 'dsa', null) j
) x;

-- Teacher verifies DSA teacher_get_review_grants summary, top_skills & student rows
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-00000000000a', false);

select 'step4_teacher_review_grants_summary',
  j ->> 'ok',
  j ->> 'course_id',
  j -> 'summary' ->> 'active_students_count',
  j -> 'summary' ->> 'total_items_visited',
  j -> 'summary' ->> 'total_items_completed',
  (j -> 'summary' -> 'top_skills' -> 0 ->> 'skill_id'),
  (j -> 'summary' -> 'top_skills' -> 0 ->> 'review_course_id'),
  (j -> 'summary' -> 'top_skills' -> 0 ->> 'students_count'),
  (j -> 'summary' -> 'top_skills' -> 0 ->> 'completed_count')
from (
  select public.teacher_get_review_grants((select id from t.cls where slug='dsa')) j
) x;

select 'step4_teacher_review_grants_ece',
  s ->> 'student_no',
  (s -> 'courses')::text,
  (s -> 'skills_visited')::text,
  s ->> 'items_visited',
  s ->> 'completed_count',
  (s ->> 'last_activity_at' is not null)
from jsonb_array_elements(public.teacher_get_review_grants((select id from t.cls where slug='dsa')) -> 'students') s
where s ->> 'student_no' = '2025003';

-- Teacher verifies upgraded teacher_get_class_pacing_grid surfaces review_activity directly from public.review_activity!
select 'step4_pacing_grid_review_activity_ece',
  (g -> 'review_courses')::text,
  (s -> 'review_activity' -> 'courses')::text,
  (s -> 'review_activity' -> 'skills_visited')::text,
  (s -> 'review_activity' ->> 'items_visited'),
  (s -> 'review_activity' ->> 'completed_count'),
  ((s -> 'review_activity' ->> 'last_activity_at') is not null)
from (
  select public.teacher_get_class_pacing_grid((select id from t.cls where slug='dsa')) g
) x,
jsonb_array_elements(x.g -> 'students') s
where s ->> 'student_no' = '2025003';

-- ============================================================================
-- 24) Step 4: Revoking Review Grant Blocks New Activity While Keeping Progress Intact
-- ============================================================================
select 'step4_revoke_dsa_cp1',
  public.teacher_set_review_grant((select id from t.cls where slug='dsa'), 'cp1', false) ->> 'enabled';

reset role; set role anon; select set_config('request.jwt.claim.sub', '', false);

select 'step4_revoked_blocks_record_and_load',
  (public.record_review_activity('cp1', 'cp1-w09-dict-1', 'dicts', false, null, 'dsa', (select token from t.tok where name='ece_dsa')) ->> 'ok'),
  (public.record_review_activity('cp1', 'cp1-w09-dict-1', 'dicts', false, null, 'dsa', (select token from t.tok where name='ece_dsa')) ->> 'error'),
  (public.load_course_progress('cp1', (select token from t.tok where name='ece_dsa')) ->> 'code');

-- Existing CP1 review progress row stays intact in DB; re-enabling restores access immediately!
reset role; set role authenticated;
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-00000000000a', false);
select 'step4_reenable_dsa_cp1',
  public.teacher_set_review_grant((select id from t.cls where slug='dsa'), 'cp1', true) ->> 'enabled';

reset role; set role anon; select set_config('request.jwt.claim.sub', '', false);
select 'step4_reenable_restores_intact_cp1_progress',
  j ->> 'ok', j ->> 'is_review', (j -> 'state' ->> 'reviewMarker')
from (
  select public.load_course_progress('cp1', (select token from t.tok where name='ece_dsa')) j
) x;

-- ============================================================================
-- 25) Step 4: link_google_with_pin Merges review_activity & teacher_delete_roster Cleans source_class_id
-- ============================================================================
reset role;
insert into auth.users (id, email, raw_user_meta_data) values
  ('00000000-0000-0000-0000-00000000000e', 'deniz.google@school.edu', '{"full_name":"Deniz Google"}');

-- Teacher issues a fresh PIN for Deniz (2025004) so we can log in via PIN
set role authenticated;
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-00000000000a', false);
with r as (
  select public.teacher_reset_roster_pins((select id from t.cls where slug='dsa'), array['2025004']) j
)
insert into t.pins
select e ->> 'student_no', e ->> 'pin'
from r, jsonb_array_elements(r.j -> 'new_pins') e
on conflict (student_no) do update set pin = excluded.pin;

-- PIN Deniz (2025004) enters DSA via PIN, saves a state.reviewActivity fallback skill, and logs 2 visits (not completed) on cp1-w04-lists-1
reset role; set role anon; select set_config('request.jwt.claim.sub', '', false);
with r as (
  select public.enter_class_with_roster('SPRING-DSA', '2025004', (select pin from t.pins where student_no='2025004')) j
)
insert into t.tok select 'deniz_dsa', j ->> 'guest_token' from r;

select 'step4_deniz_pin_ra',
  (public.save_player_progress('{"reviewActivity":{"count":1,"skills":["functions"],"courses":["cp1"]}}'::jsonb, null, 'dsa', (select token from t.tok where name='deniz_dsa')) ->> 'ok'),
  (public.record_review_activity('cp1', 'cp1-w04-lists-1', 'lists', false, null, 'dsa', (select token from t.tok where name='deniz_dsa')) ->> 'visited_count'),
  (public.record_review_activity('cp1', 'cp1-w04-lists-1', 'lists', false, null, 'dsa', (select token from t.tok where name='deniz_dsa')) ->> 'visited_count');

-- Google Deniz joins DSA separately and logs completed=true on cp1-w04-lists-1 + visit on cp1-w05-loops-1
reset role; set role authenticated;
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-00000000000e', false);

select 'step4_deniz_google_join_and_ra',
  (public.join_class_with_code('SPRING-DSA') ->> 'enrolled'),
  (public.record_review_activity('cp1', 'cp1-w04-lists-1', 'lists', true, null, 'dsa', null) ->> 'completed'),
  (public.record_review_activity('cp1', 'cp1-w05-loops-1', 'loops', false, null, 'dsa', null) ->> 'ok');

-- Link Google Deniz onto PIN Deniz (2025004): MUST merge review_activity (visited_count = 2 + 1 = 3, completed = true, loops row moved!)
select 'step4_deniz_link_merge_ok',
  j ->> 'ok', j ->> 'merged', j ->> 'student_no'
from (
  select public.link_google_with_pin('2025004', (select pin from t.pins where student_no='2025004')) j
) x;

reset role;
select 'step4_deniz_merged_review_activity',
  ra.item_id, ra.skill_id, ra.visited_count, ra.completed, (ra.completed_at is not null)
from public.review_activity ra
join public.students s on s.id = ra.student_id
where s.student_no = '2025004'
order by ra.item_id asc;

-- Confirm teacher_get_class_pacing_grid merges public.review_activity + state.reviewActivity fallback cleanly for Deniz!
set role authenticated;
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-00000000000a', false);
select 'step4_pacing_grid_deniz_merged_fallback',
  (s -> 'review_activity' -> 'courses')::text,
  (s -> 'review_activity' -> 'skills_visited')::text,
  (s -> 'review_activity' ->> 'items_visited'),
  (s -> 'review_activity' ->> 'completed_count')
from jsonb_array_elements(public.teacher_get_class_pacing_grid((select id from t.cls where slug='dsa')) -> 'students') s
where s ->> 'student_no' = '2025004';

-- teacher_delete_roster on CP2 MUST delete CP2 source_class_id review_activity rows while preserving DSA rows!
set role authenticated;
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-00000000000a', false);

select 'step4_reimport_ece_cp2',
  public.teacher_import_roster((select id from t.cls where slug='cp2'), '[{"student_no":"2025003","full_name":"Ece Kaya"}]'::jsonb, false) ->> 'ok';

reset role; set role anon; select set_config('request.jwt.claim.sub', '', false);
with r as (
  select public.enter_class_with_roster('SPRING-CP2', '2025003', (select pin from t.pins where student_no='2025003')) j
)
insert into t.tok select 'ece_cp2_step4', j ->> 'guest_token' from r;

select 'step4_ece_cp2_ra_recorded',
  j ->> 'ok', j ->> 'source_course_id', j ->> 'review_course_id'
from (
  select public.record_review_activity('cp1', 'cp1-w02-cond-1', 'conditionals', true, (select id from t.cls where slug='cp2'), 'cp2', (select token from t.tok where name='ece_cp2_step4')) j
) x;

reset role; set role authenticated;
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-00000000000a', false);

select 'step4_delete_cp2_roster_ok',
  public.teacher_delete_roster((select id from t.cls where slug='cp2'), 'DELETE') ->> 'ok';

reset role;
select 'step4_delete_cp2_cleans_source_class_ra',
  (select count(*) from public.review_activity where source_class_id = (select id from t.cls where slug='cp2')),
  (select count(*) from public.review_activity where source_class_id = (select id from t.cls where slug='dsa'));

-- ============================================================================
-- 26) Step 5: write_tests, refactor (Metric Anti-Tamper) & CP2 Placement Diagnostic
-- ============================================================================
reset role;

-- Verify 'write_tests' and 'refactor' families are registered for CP2
select 'step5_activity_families_registered',
  (select count(*) from public.activity_families where course_id = 'cp2' and id in ('write_tests', 'refactor'));

-- Insert synthetic Step 5 CP2 items (ZERO real curriculum answers or mutants)
insert into public.teacher_answer_keys (item_id, course_id, kind, title, solution, explanation, step_meta) values
  ('cp2-step5-wt1', 'cp2', 'write_tests', 'Synthetic Write-Tests Item', 'assert f(0) == 0\nassert f(5) == 10', 'Synthetic write_tests explanation', '{"week":1,"diff":2,"skills":["assert_test"]}'::jsonb),
  ('cp2-step5-rf1', 'cp2', 'refactor', 'Synthetic Refactor Item', 'def clean(v):\n    return v * 2', 'Synthetic refactor explanation', '{"week":1,"diff":2,"skills":["refactor"]}'::jsonb);

insert into public.teacher_answer_keys (item_id, course_id, kind, correct_option, explanation, step_meta) values
  ('cp2-step5-diag1', 'cp2', 'quiz', 'A', 'Synthetic diag 1 explanation', '{"week":1,"diff":1,"skills":["cp1:loops"]}'::jsonb),
  ('cp2-step5-diag2', 'cp2', 'quiz', 'B', 'Synthetic diag 2 explanation', '{"week":1,"diff":1,"skills":["cp1:dicts"]}'::jsonb);

insert into public.grader_cases (item_id, course_id, kind, specs) values
  ('cp2-step5-wt1', 'cp2', 'write_tests', '{
    "kind": "write_tests",
    "min_asserts": 2,
    "cases": [
      {"id": "ref", "role": "reference", "label": "Correct implementation", "code": "def f(x): return x * 2", "expected": "PASS"},
      {"id": "m1", "role": "mutant", "label": "Zero boundary bug", "code": "def f(x): return 1 if x == 0 else x * 2", "expected": "CAUGHT", "mis": "untested_edge"},
      {"id": "m2", "role": "mutant", "label": "Off-by-one bug", "code": "def f(x): return x * 2 + 1", "expected": "CAUGHT", "mis": "off_by_one"}
    ]
  }'::jsonb),
  ('cp2-step5-rf1', 'cp2', 'refactor', '{
    "mode": "function",
    "ref_ops": 40,
    "tests": [
      {"idx": 0, "name": "Normal value", "hidden": false, "kind": "value", "expr": "clean(3)", "exp": "6", "exp_type": "int", "exp_json": 6},
      {"idx": 1, "name": "Secret edge", "hidden": true, "kind": "value", "expr": "clean(0)", "exp": "0", "exp_type": "int", "exp_json": 0, "mis": "edge_case"},
      {"idx": 2, "id": "q_nesting", "name": "Max nesting <= 2", "hidden": false, "kind": "metric", "metric": "max_nesting", "op": "<=", "limit": 2, "exp": "PASS", "mis": "god_function"},
      {"idx": 3, "id": "q_short", "name": "No 1-letter names", "hidden": false, "kind": "metric", "metric": "short_names", "op": "==", "limit": 0, "exp": "PASS", "mis": "magic_numbers"}
    ]
  }'::jsonb);

-- Re-enroll Ece (2025003) into CP2 and configure an open CP2 calendar & policy
set role authenticated;
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-00000000000a', false);

select 'step5_setup_cp2_ece_and_calendar',
  (public.teacher_import_roster((select id from t.cls where slug='cp2'), '[{"student_no":"2025003","full_name":"Ece Kaya"}]'::jsonb, false) ->> 'ok'),
  (public.teacher_set_class_calendar((select id from t.cls where slug='cp2'), '{"term_start":"2026-02-16","class_days":[1,3],"timezone":"Europe/Istanbul","open_all_weeks":true}'::jsonb) ->> 'ok'),
  (public.teacher_set_checkpoint_policy((select id from t.cls where slug='cp2'), '{"weight_pct":20,"late_penalty_pct":0,"drop_lowest":0,"max_attempts":2,"allow_late":true}'::jsonb) ->> 'ok');

reset role; set role anon; select set_config('request.jwt.claim.sub', '', false);
with r as (
  select public.enter_class_with_roster('SPRING-CP2', '2025003', (select pin from t.pins where student_no='2025003')) j
)
insert into t.tok select 'ece_cp2_step5', j ->> 'guest_token' from r;

-- 26a) write_tests harness strips expected & mis while returning id/role/label/code & min_asserts
select 'step5_wt_harness_strips_secrets',
  j ->> 'ok',
  j ->> 'kind',
  j ->> 'min_asserts',
  jsonb_array_length(j -> 'cases'),
  ((j -> 'cases' -> 0) ? 'expected'),
  ((j -> 'cases' -> 1) ? 'expected'),
  ((j -> 'cases' -> 1) ? 'mis'),
  (j -> 'cases' -> 0 ->> 'role'),
  (j -> 'cases' -> 1 ->> 'id')
from (
  select public.get_activity_test_harness('cp2-step5-wt1', (select token from t.tok where name='ece_cp2_step5')) j
) x;

-- 26b) write_tests server grading: missed mutant MUST FAIL and report server misconception
select 'step5_wt_missed_mutant_fails',
  j ->> 'ok',
  j ->> 'all_passed',
  j ->> 'passed',
  j ->> 'total',
  (j -> 'results' -> 2 ->> 'ok'),
  (j -> 'results' -> 2 ->> 'mis')
from (
  select public.grade_code_submission(
    'cp2-step5-wt1',
    '[
      {"idx":0,"id":"ref","verdict":"PASS","assert_count":3},
      {"idx":1,"id":"m1","verdict":"CAUGHT","assert_count":3},
      {"idx":2,"id":"m2","verdict":"MISSED","assert_count":3}
    ]'::jsonb,
    12, false, (select token from t.tok where name='ece_cp2_step5')
  ) j
) x;

-- 26c) write_tests server grading: failing reference implementation MUST FAIL
select 'step5_wt_failed_ref_fails',
  j ->> 'ok',
  j ->> 'all_passed',
  j ->> 'passed',
  (j -> 'results' -> 0 ->> 'ok')
from (
  select public.grade_code_submission(
    'cp2-step5-wt1',
    '[
      {"idx":0,"id":"ref","verdict":"CAUGHT","assert_count":3},
      {"idx":1,"id":"m1","verdict":"CAUGHT","assert_count":3},
      {"idx":2,"id":"m2","verdict":"CAUGHT","assert_count":3}
    ]'::jsonb,
    10, false, (select token from t.tok where name='ece_cp2_step5')
  ) j
) x;

-- 26d) write_tests server grading: too few asserts (< min_asserts) MUST FAIL even if verdicts match
select 'step5_wt_too_few_asserts_fails',
  j ->> 'ok',
  j ->> 'all_passed',
  j ->> 'passed',
  (j -> 'results' -> 0 ->> 'message')
from (
  select public.grade_code_submission(
    'cp2-step5-wt1',
    '[
      {"idx":0,"id":"ref","verdict":"PASS","assert_count":1},
      {"idx":1,"id":"m1","verdict":"CAUGHT","assert_count":1},
      {"idx":2,"id":"m2","verdict":"CAUGHT","assert_count":1}
    ]'::jsonb,
    10, false, (select token from t.tok where name='ece_cp2_step5')
  ) j
) x;

-- 26e) Unverified write_tests reward claim MUST be rejected
select 'step5_wt_unverified_claim_blocked',
  public.claim_activity_reward(
    'cp2-step5-wt1', 'write_tests', 'first_solve', 1::smallint, 'cp2_w01_refactor', 'campaign', 2::smallint,
    '{}'::jsonb, 1, null, null, 'cp2', null, (select token from t.tok where name='ece_cp2_step5')
  ) ->> 'code';

-- 26f) write_tests server grading: passing ref + all mutants caught + enough asserts PASSES & unlocks reward
select 'step5_wt_all_caught_passes_and_claims',
  g ->> 'ok',
  g ->> 'all_passed',
  g ->> 'passed',
  g ->> 'total',
  c ->> 'ok',
  c ->> 'awarded',
  c ->> 'awarded_xp'
from (
  select public.grade_code_submission(
    'cp2-step5-wt1',
    '[
      {"idx":0,"id":"ref","verdict":"PASS","assert_count":3},
      {"idx":1,"id":"m1","verdict":"CAUGHT","assert_count":3},
      {"idx":2,"id":"m2","verdict":"CAUGHT","assert_count":3}
    ]'::jsonb,
    15, false, (select token from t.tok where name='ece_cp2_step5')
  ) g
) x,
lateral (
  select public.claim_activity_reward(
    'cp2-step5-wt1', 'write_tests', 'first_solve', 1::smallint, 'cp2_w01_refactor', 'campaign', 2::smallint,
    '{}'::jsonb, 1, null, null, 'cp2', null, (select token from t.tok where name='ece_cp2_step5')
  ) c
) y;

-- 26g) refactor harness returns behavioral tests (hidden masked) + metric rules WITHOUT exp/mis
select 'step5_refactor_harness_strips_secrets',
  j ->> 'ok',
  j ->> 'kind',
  jsonb_array_length(j -> 'tests'),
  (j -> 'tests' -> 1 ->> 'name'),
  ((j -> 'tests' -> 1) ? 'exp'),
  (j -> 'tests' -> 2 ->> 'kind'),
  (j -> 'tests' -> 2 ->> 'metric'),
  (j -> 'tests' -> 2 ->> 'op'),
  (j -> 'tests' -> 2 ->> 'limit'),
  ((j -> 'tests' -> 2) ? 'exp'),
  ((j -> 'tests' -> 2) ? 'mis')
from (
  select public.get_activity_test_harness('cp2-step5-rf1', (select token from t.tok where name='ece_cp2_step5')) j
) x;

-- 26h) refactor server grading REJECTS spoofed PASS when measured value violates server op/limit
select 'step5_refactor_spoofed_pass_rejected',
  j ->> 'ok',
  j ->> 'all_passed',
  j ->> 'passed',
  j ->> 'total',
  (j -> 'results' -> 2 ->> 'ok'),
  (j -> 'results' -> 2 ->> 'measured'),
  (j -> 'results' -> 2 ->> 'mis'),
  (j -> 'results' -> 3 ->> 'ok'),
  (j -> 'results' -> 3 ->> 'measured')
from (
  select public.grade_code_submission(
    'cp2-step5-rf1',
    '[
      {"idx":0,"val":"6","val_type":"int","val_json":6},
      {"idx":1,"val":"0","val_type":"int","val_json":0},
      {"idx":2,"id":"q_nesting","val":"PASS","ok":true,"val_json":4},
      {"idx":3,"id":"q_short","val":"PASS","ok":true,"val_json":2}
    ]'::jsonb,
    20, false, (select token from t.tok where name='ece_cp2_step5')
  ) j
) x;

-- 26i) refactor server grading REJECTS spoofed PASS with missing numeric measurement
select 'step5_refactor_missing_metric_rejected',
  j ->> 'all_passed',
  j ->> 'passed',
  (j -> 'results' -> 2 ->> 'ok')
from (
  select public.grade_code_submission(
    'cp2-step5-rf1',
    '[
      {"idx":0,"val":"6","val_type":"int","val_json":6},
      {"idx":1,"val":"0","val_type":"int","val_json":0},
      {"idx":2,"id":"q_nesting","val":"PASS","ok":true},
      {"idx":3,"id":"q_short","val":"PASS","ok":true,"val_json":0}
    ]'::jsonb,
    20, false, (select token from t.tok where name='ece_cp2_step5')
  ) j
) x;

-- 26j) refactor server grading PASSES when behavioral outputs AND measured metrics satisfy server rules
select 'step5_refactor_valid_passes_and_claims',
  g ->> 'ok',
  g ->> 'all_passed',
  g ->> 'passed',
  g ->> 'total',
  (g -> 'results' -> 2 ->> 'measured'),
  (g -> 'results' -> 3 ->> 'measured'),
  c ->> 'ok',
  c ->> 'awarded',
  c ->> 'awarded_xp'
from (
  select public.grade_code_submission(
    'cp2-step5-rf1',
    '[
      {"idx":0,"val":"6","val_type":"int","val_json":6},
      {"idx":1,"val":"0","val_type":"int","val_json":0},
      {"idx":2,"id":"q_nesting","val":"PASS","val_json":2},
      {"idx":3,"id":"q_short","val":"PASS","val_json":0}
    ]'::jsonb,
    20, false, (select token from t.tok where name='ece_cp2_step5')
  ) g
) x,
lateral (
  select public.claim_activity_reward(
    'cp2-step5-rf1', 'refactor', 'first_solve', 1::smallint, 'cp2_w01_refactor', 'campaign', 2::smallint,
    '{}'::jsonb, 1, null, null, 'cp2', null, (select token from t.tok where name='ece_cp2_step5')
  ) c
) y;

-- 26k) Checkpoint grading also enforces write_tests & refactor metric rules authoritatively
with a as (
  select public.start_checkpoint_attempt(
    (select id from t.cls where slug='cp2'), 1, 3, '["cp2-step5-wt1","cp2-step5-rf1"]'::jsonb,
    (select token from t.tok where name='ece_cp2_step5')
  ) j
)
insert into t.chk select 'ece_cp2_w1_step5', (j ->> 'attempt_id')::uuid, (j ->> 'variant_index')::integer from a;

select 'step5_checkpoint_wt_and_spoofed_refactor',
  j ->> 'ok',
  j ->> 'raw_score',
  j ->> 'effective_score',
  (j -> 'item_results' -> 0 ->> 'correct'),
  (j -> 'item_results' -> 1 ->> 'correct'),
  (j -> 'item_results' -> 1 ->> 'misconception')
from (
  select public.submit_checkpoint_attempt(
    (select id from t.chk where name='ece_cp2_w1_step5'),
    '[
      {"item_id":"cp2-step5-wt1","mode":"write_tests","results":[
        {"idx":0,"id":"ref","verdict":"PASS","assert_count":3},
        {"idx":1,"id":"m1","verdict":"CAUGHT","assert_count":3},
        {"idx":2,"id":"m2","verdict":"CAUGHT","assert_count":3}
      ]},
      {"item_id":"cp2-step5-rf1","mode":"refactor","results":[
        {"idx":0,"val":"6","val_type":"int","val_json":6},
        {"idx":1,"val":"0","val_type":"int","val_json":0},
        {"idx":2,"val":"PASS","val_json":5},
        {"idx":3,"val":"PASS","val_json":0}
      ]}
    ]'::jsonb,
    (select token from t.tok where name='ece_cp2_step5')
  ) j
) x;

-- 26l) CP2 Placement Diagnostic (cp2-diag-cp1): counts_toward_grade = false, weak_skills returned, ZERO impact on public.grades
reset role;
create temp table t_cp2_grade_before as
  select component, score, weighted_score
  from public.grades g
  join public.students s on s.id = g.student_id
  where s.student_no = '2025003' and g.class_id = (select id from t.cls where slug='cp2');

set role anon; select set_config('request.jwt.claim.sub', '', false);

select 'step5_cp2_placement_diagnostic_submit',
  j ->> 'ok',
  j ->> 'counts_toward_grade',
  j ->> 'overall_score',
  (j -> 'weak_skills')::text,
  (j -> 'skill_scores' -> 'cp1:loops' ->> 'score'),
  (j -> 'skill_scores' -> 'cp1:dicts' ->> 'score')
from (
  select public.submit_placement_diagnostic(
    (select id from t.cls where slug='cp2'),
    'cp2',
    'cp2-diag-cp1',
    '[
      {"item_id":"cp2-step5-diag1","mode":"quiz","answer":"A"},
      {"item_id":"cp2-step5-diag2","mode":"quiz","answer":"WRONG","score":100,"correct":true}
    ]'::jsonb,
    (select token from t.tok where name='ece_cp2_step5')
  ) j
) x;

reset role;
select 'step5_cp2_diagnostic_zero_grade_impact',
  (select dr.counts_toward_grade
     from public.diagnostic_results dr
     join public.students s on s.id = dr.student_id
     where s.student_no = '2025003' and dr.course_id = 'cp2' and dr.diagnostic_id = 'cp2-diag-cp1'),
  (select count(*) from public.grades g join public.students s on s.id = g.student_id where s.student_no = '2025003' and g.class_id = (select id from t.cls where slug='cp2') and g.component ilike '%diag%'),
  (select count(*) = 0 from (
    (select component, score, weighted_score from t_cp2_grade_before except select g.component, g.score, g.weighted_score from public.grades g join public.students s on s.id = g.student_id where s.student_no = '2025003' and g.class_id = (select id from t.cls where slug='cp2'))
    union all
    (select g.component, g.score, g.weighted_score from public.grades g join public.students s on s.id = g.student_id where s.student_no = '2025003' and g.class_id = (select id from t.cls where slug='cp2') except select component, score, weighted_score from t_cp2_grade_before)
  ) diff_rows);

-- ============================================================================
-- 27) Step 6: DSA build_structure, trace_structure, measure_ops, Checkpoints & Warm-Up Diagnostic
-- ============================================================================
reset role;

-- 27a) Verify 'build_structure', 'trace_structure', and 'measure_ops' families are registered for DSA
select 'step6_activity_families_registered',
  (select count(*) from public.activity_families where course_id = 'dsa' and id in ('build_structure', 'trace_structure', 'measure_ops'));

-- Insert synthetic Step 6 DSA items (ZERO real curriculum answers or hidden expectations)
insert into public.teacher_answer_keys (item_id, course_id, kind, title, solution, explanation, step_meta) values
  ('dsa-step6-build1', 'dsa', 'build_structure', 'Synthetic Structure Build', 'class Box:\n    def __init__(self, v): self.v = v\n    def get(self): return self.v', 'Synthetic build_structure explanation', '{"week":3,"diff":2,"skills":["linked_list"]}'::jsonb),
  ('dsa-step6-trace-fix1', 'dsa', 'trace_structure', 'Synthetic Trace Fix', 'def fix_link(a, b): return [b, a]', 'Synthetic trace_structure fix explanation', '{"week":3,"diff":2,"skills":["linked_list"]}'::jsonb),
  ('dsa-step6-measure1', 'dsa', 'measure_ops', 'Synthetic Measure Ops', 'def fast_count(n): return n', 'Synthetic measure_ops explanation', '{"week":3,"diff":2,"skills":["big_o","benchmark"]}'::jsonb);

insert into public.teacher_answer_keys (item_id, course_id, kind, correct_option, explanation, step_meta) values
  ('dsa-step6-trace-q1', 'dsa', 'trace_structure', 'head -> B -> A -> None', 'Prepend links new node before old head.', '{"week":3,"diff":2,"skills":["linked_list"],"option_mis":{"head -> A -> None":"lost_pointer"}}'::jsonb),
  ('dsa-step6-chk-q1', 'dsa', 'quiz', 'O(n)', 'Single pass scales linearly with n.', '{"week":3,"diff":2,"skills":["big_o"],"option_mis":{"O(n^2)":"quadratic_in"}}'::jsonb),
  ('dsa-step6-diag1', 'dsa', 'quiz', 'O(1)', 'Synthetic DSA warmup diag 1', '{"week":1,"diff":1,"skills":["cp1:lists"]}'::jsonb),
  ('dsa-step6-diag2', 'dsa', 'quiz', 'B', 'Synthetic DSA warmup diag 2', '{"week":1,"diff":1,"skills":["cp2:adv_funcs"]}'::jsonb);

insert into public.grader_cases (item_id, course_id, kind, specs) values
  ('dsa-step6-build1', 'dsa', 'build_structure', '{
    "mode": "function",
    "ref_ops": 60,
    "tests": [
      {"idx": 0, "name": "Visible store & get", "hidden": false, "kind": "value", "expr": "Box(7).get()", "exp": "7", "exp_type": "int", "exp_json": 7},
      {"idx": 1, "name": "Hidden edge zero", "hidden": true, "kind": "value", "expr": "Box(0).get()", "exp": "0", "exp_type": "int", "exp_json": 0, "mis": "self_missing"}
    ]
  }'::jsonb),
  ('dsa-step6-trace-fix1', 'dsa', 'trace_structure', '{
    "mode": "function",
    "tests": [
      {"idx": 0, "name": "Visible link order", "hidden": false, "kind": "value", "expr": "fix_link(1, 2)", "exp": "[2, 1]", "exp_type": "list", "exp_json": [2, 1]},
      {"idx": 1, "name": "Hidden empty check", "hidden": true, "kind": "value", "expr": "fix_link(0, 9)", "exp": "[9, 0]", "exp_type": "list", "exp_json": [9, 0], "mis": "lost_pointer"}
    ]
  }'::jsonb),
  ('dsa-step6-measure1', 'dsa', 'measure_ops', '{
    "kind": "measure_ops",
    "mode": "measure_ops",
    "sizes": [20, 40, 80, 160],
    "driver_template": "res = fast_count(n)",
    "max_ops": 5000,
    "max_ops_n": 160,
    "expected_growth_class": "O(n)",
    "require_growth_class": true,
    "budget_mis": "quadratic_in",
    "growth_mis": "big_o_confuse",
    "tests": [
      {"idx": 0, "name": "Visible count", "hidden": false, "kind": "value", "expr": "fast_count(10)", "exp": "10", "exp_type": "int", "exp_json": 10},
      {"idx": 1, "name": "Hidden zero", "hidden": true, "kind": "value", "expr": "fast_count(0)", "exp": "0", "exp_type": "int", "exp_json": 0, "mis": "edge_case"}
    ]
  }'::jsonb);

-- Reset rate limits for clean deterministic Step 6 batch grading checks
truncate public.rpc_rate_limits;

set role anon; select set_config('request.jwt.claim.sub', '', false);

-- 27b) build_structure harness strips hidden test exp/mis & masks name as 'Mystery test'
select 'step6_build_harness_strips_secrets',
  j ->> 'ok',
  j ->> 'kind',
  jsonb_array_length(j -> 'tests'),
  (j -> 'tests' -> 1 ->> 'name'),
  ((j -> 'tests' -> 0) ? 'exp'),
  ((j -> 'tests' -> 1) ? 'exp'),
  ((j -> 'tests' -> 1) ? 'mis')
from (
  select public.get_activity_test_harness('dsa-step6-build1', (select token from t.tok where name='ece_dsa')) j
) x;

-- 27c) build_structure grading passes & unlocks first_solve reward
select 'step6_build_grade_and_claim',
  g ->> 'ok',
  g ->> 'all_passed',
  g ->> 'passed',
  g ->> 'total',
  c ->> 'ok',
  c ->> 'awarded',
  c ->> 'awarded_xp'
from (
  select public.grade_code_submission(
    'dsa-step6-build1',
    '[
      {"idx":0,"val":"7","val_type":"int","val_json":7},
      {"idx":1,"val":"0","val_type":"int","val_json":0}
    ]'::jsonb,
    24, false, (select token from t.tok where name='ece_dsa')
  ) g
) x,
lateral (
  select public.claim_activity_reward(
    'dsa-step6-build1', 'build_structure', 'first_solve', 2::smallint, 'dsa_w03_linked', 'campaign', 3::smallint,
    '{}'::jsonb, 1, null, null, 'dsa', null, (select token from t.tok where name='ece_dsa')
  ) c
) y;

-- 27d) measure_ops harness strips expected_growth_class, budget_mis, growth_mis & test exp/mis
select 'step6_measure_harness_strips_secrets',
  j ->> 'ok',
  j ->> 'kind',
  j ->> 'mode',
  j ->> 'require_growth_class',
  j ->> 'has_op_budget',
  j ->> 'max_ops',
  j ->> 'max_ops_n',
  (j ? 'expected_growth_class'),
  (j ? 'budget_mis'),
  (j ? 'growth_mis'),
  (j -> 'tests' -> 1 ->> 'name'),
  ((j -> 'tests' -> 1) ? 'exp'),
  ((j -> 'tests' -> 1) ? 'mis')
from (
  select public.get_activity_test_harness('dsa-step6-measure1', (select token from t.tok where name='ece_dsa')) j
) x;

-- 27e) measure_ops REJECTS wrong growth class even when behavioral tests & op budget pass
select 'step6_measure_wrong_growth_rejected',
  j ->> 'ok',
  j ->> 'all_passed',
  j ->> 'passed',
  j ->> 'total',
  j ->> 'op_budget_ok',
  j ->> 'growth_class_ok',
  (j -> 'results' -> 3 ->> 'mis')
from (
  select public.grade_code_submission(
    'dsa-step6-measure1',
    '{
      "growth_class": "O(n^2)",
      "points": [
        {"n": 20, "ops": 200, "ok": true},
        {"n": 40, "ops": 400, "ok": true},
        {"n": 80, "ops": 800, "ok": true},
        {"n": 160, "ops": 1600, "ok": true}
      ],
      "tests": [
        {"idx": 0, "val": "10", "val_type": "int", "val_json": 10},
        {"idx": 1, "val": "0", "val_type": "int", "val_json": 0}
      ]
    }'::jsonb,
    1600, false, (select token from t.tok where name='ece_dsa')
  ) j
) x;

-- 27f) measure_ops REJECTS ops exceeding max_ops budget even when behavioral tests & growth class pass
select 'step6_measure_over_budget_rejected',
  j ->> 'ok',
  j ->> 'all_passed',
  j ->> 'passed',
  j ->> 'total',
  j ->> 'op_budget_ok',
  j ->> 'growth_class_ok',
  j ->> 'measured_max_ops',
  (j -> 'results' -> 2 ->> 'mis')
from (
  select public.grade_code_submission(
    'dsa-step6-measure1',
    '[
      {"idx": 0, "val": "10", "val_type": "int", "val_json": 10},
      {"idx": 1, "val": "0", "val_type": "int", "val_json": 0},
      {"kind": "measure_ops", "id": "__measure__", "growth_class": "O(n)", "points": [
        {"n": 20, "ops": 800, "ok": true},
        {"n": 40, "ops": 2800, "ok": true},
        {"n": 80, "ops": 9600, "ok": true},
        {"n": 160, "ops": 24500, "ok": true}
      ]}
    ]'::jsonb,
    24500, false, (select token from t.tok where name='ece_dsa')
  ) j
) x;

-- 27g) measure_ops REJECTS spoofed pass flags & empty/zero points, and blocks unverified reward claim
select 'step6_measure_spoofed_pass_rejected',
  g ->> 'ok',
  g ->> 'all_passed',
  g ->> 'op_budget_ok',
  g ->> 'growth_class_ok',
  c ->> 'code'
from (
  select public.grade_code_submission(
    'dsa-step6-measure1',
    '{
      "ok": true,
      "all_passed": true,
      "op_budget_ok": true,
      "growth_class_ok": true,
      "growth_class": "O(1)",
      "points": [{"n": 160, "ops": 0, "ok": true}],
      "tests": [
        {"idx": 0, "val": "10", "val_type": "int", "val_json": 10},
        {"idx": 1, "val": "0", "val_type": "int", "val_json": 0}
      ]
    }'::jsonb,
    10, false, (select token from t.tok where name='ece_dsa')
  ) g
) x,
lateral (
  select public.claim_activity_reward(
    'dsa-step6-measure1', 'measure_ops', 'first_solve', 2::smallint, 'dsa_w03_linked', 'campaign', 3::smallint,
    '{}'::jsonb, 1, null, null, 'dsa', null, (select token from t.tok where name='ece_dsa')
  ) c
) y;

-- 27h) measure_ops ACCEPTS valid growth class + ops within budget + passing behavioral tests & awards XP
select 'step6_measure_valid_passes_and_claims',
  g ->> 'ok',
  g ->> 'all_passed',
  g ->> 'passed',
  g ->> 'total',
  g ->> 'op_budget_ok',
  g ->> 'growth_class_ok',
  c ->> 'ok',
  c ->> 'awarded',
  c ->> 'awarded_xp'
from (
  select public.grade_code_submission(
    'dsa-step6-measure1',
    '[
      {"idx": 0, "val": "10", "val_type": "int", "val_json": 10},
      {"idx": 1, "val": "0", "val_type": "int", "val_json": 0},
      {"kind": "measure_ops", "id": "__measure__", "growth_class": " o(n) ", "points": [
        {"n": 20, "ops": 200, "ok": true},
        {"n": 40, "ops": 400, "ok": true},
        {"n": 80, "ops": 800, "ok": true},
        {"n": 160, "ops": 1600, "ok": true}
      ]}
    ]'::jsonb,
    1600, false, (select token from t.tok where name='ece_dsa')
  ) g
) x,
lateral (
  select public.claim_activity_reward(
    'dsa-step6-measure1', 'measure_ops', 'first_solve', 2::smallint, 'dsa_w03_linked', 'campaign', 3::smallint,
    '{}'::jsonb, 1, null, null, 'dsa', null, (select token from t.tok where name='ece_dsa')
  ) c
) y;

-- 27i) trace_structure quiz mode: wrong answer returns server misconception; right answer passes & claims reward
select 'step6_trace_quiz_wrong_and_right',
  w ->> 'ok',
  w ->> 'correct',
  w ->> 'misconception',
  r ->> 'ok',
  r ->> 'correct',
  c ->> 'ok',
  c ->> 'awarded',
  c ->> 'awarded_xp'
from (
  select public.grade_quiz_answer('dsa-step6-trace-q1', 'head -> A -> None', 'trace_structure', false, (select token from t.tok where name='ece_dsa')) w
) x,
lateral (
  select public.grade_quiz_answer('dsa-step6-trace-q1', 'head -> B -> A -> None', 'trace_structure', false, (select token from t.tok where name='ece_dsa')) r
) y,
lateral (
  select public.claim_activity_reward(
    'dsa-step6-trace-q1', 'trace_structure', 'first_solve', 2::smallint, 'dsa_w03_linked', 'campaign', 3::smallint,
    '{}'::jsonb, 1, null, null, 'dsa', null, (select token from t.tok where name='ece_dsa')
  ) c
) z;

-- 27j) trace_structure editable fix mode: code grading passes 2/2 & claims reward
select 'step6_trace_fix_code_passes',
  g ->> 'ok',
  g ->> 'all_passed',
  g ->> 'passed',
  g ->> 'total',
  c ->> 'ok',
  c ->> 'awarded'
from (
  select public.grade_code_submission(
    'dsa-step6-trace-fix1',
    '[
      {"idx":0,"val":"[2, 1]","val_type":"list","val_json":[2, 1]},
      {"idx":1,"val":"[9, 0]","val_type":"list","val_json":[9, 0]}
    ]'::jsonb,
    18, false, (select token from t.tok where name='ece_dsa')
  ) g
) x,
lateral (
  select public.claim_activity_reward(
    'dsa-step6-trace-fix1', 'trace_structure', 'first_solve', 2::smallint, 'dsa_w03_linked', 'campaign', 3::smallint,
    '{}'::jsonb, 1, null, null, 'dsa', null, (select token from t.tok where name='ece_dsa')
  ) c
) y;

-- 27k) DSA Weekly Checkpoint combining build_structure class hidden tests + growth-class quiz + measure_ops
with a as (
  select public.start_checkpoint_attempt(
    (select id from t.cls where slug='dsa'), 3, 3, '["dsa-step6-build1","dsa-step6-chk-q1","dsa-step6-measure1"]'::jsonb,
    (select token from t.tok where name='ece_dsa')
  ) j
)
insert into t.chk select 'ece_dsa_w3_step6_a1', (j ->> 'attempt_id')::uuid, (j ->> 'variant_index')::integer from a;

select 'step6_dsa_checkpoint_partial_over_budget',
  j ->> 'ok',
  j ->> 'raw_score',
  (j -> 'item_results' -> 0 ->> 'correct'),
  (j -> 'item_results' -> 1 ->> 'correct'),
  (j -> 'item_results' -> 2 ->> 'correct'),
  (j -> 'item_results' -> 2 ->> 'misconception')
from (
  select public.submit_checkpoint_attempt(
    (select id from t.chk where name='ece_dsa_w3_step6_a1'),
    '[
      {"item_id":"dsa-step6-build1","mode":"build_structure","results":[
        {"idx":0,"val":"7","val_type":"int","val_json":7},
        {"idx":1,"val":"0","val_type":"int","val_json":0}
      ]},
      {"item_id":"dsa-step6-chk-q1","mode":"quiz","answer":"O(n)"},
      {"item_id":"dsa-step6-measure1","mode":"measure_ops","growth_class":"O(n)","points":[
        {"n":20,"ops":900,"ok":true},{"n":40,"ops":3000,"ok":true},{"n":80,"ops":9500,"ok":true},{"n":160,"ops":22000,"ok":true}
      ],"results":[
        {"idx":0,"val":"10","val_type":"int","val_json":10},
        {"idx":1,"val":"0","val_type":"int","val_json":0}
      ]}
    ]'::jsonb,
    (select token from t.tok where name='ece_dsa')
  ) j
) x;

with a as (
  select public.start_checkpoint_attempt(
    (select id from t.cls where slug='dsa'), 3, 3, '["dsa-step6-build1","dsa-step6-chk-q1","dsa-step6-measure1"]'::jsonb,
    (select token from t.tok where name='ece_dsa')
  ) j
)
insert into t.chk select 'ece_dsa_w3_step6_a2', (j ->> 'attempt_id')::uuid, (j ->> 'variant_index')::integer from a;

select 'step6_dsa_checkpoint_full_100',
  j ->> 'ok',
  j ->> 'raw_score',
  (j -> 'item_results' -> 0 ->> 'correct'),
  (j -> 'item_results' -> 1 ->> 'correct'),
  (j -> 'item_results' -> 2 ->> 'correct')
from (
  select public.submit_checkpoint_attempt(
    (select id from t.chk where name='ece_dsa_w3_step6_a2'),
    '[
      {"item_id":"dsa-step6-build1","mode":"build_structure","results":[
        {"idx":0,"val":"7","val_type":"int","val_json":7},
        {"idx":1,"val":"0","val_type":"int","val_json":0}
      ]},
      {"item_id":"dsa-step6-chk-q1","mode":"quiz","answer":"O(n)"},
      {"item_id":"dsa-step6-measure1","mode":"measure_ops","growth_class":"O(n)","points":[
        {"n":20,"ops":200,"ok":true},{"n":40,"ops":400,"ok":true},{"n":80,"ops":800,"ok":true},{"n":160,"ops":1600,"ok":true}
      ],"results":[
        {"idx":0,"val":"10","val_type":"int","val_json":10},
        {"idx":1,"val":"0","val_type":"int","val_json":0}
      ]}
    ]'::jsonb,
    (select token from t.tok where name='ece_dsa')
  ) j
) x;

-- 27l) DSA Warm-Up Diagnostic (dsa-diag-warmup): counts_toward_grade = false, cross-course cp1/cp2 weak_skills, ZERO impact on grades
reset role;
create temp table t_dsa_grade_before as
  select component, score, weighted_score
  from public.grades g
  join public.students s on s.id = g.student_id
  where s.student_no = '2025003' and g.class_id = (select id from t.cls where slug='dsa');

set role anon; select set_config('request.jwt.claim.sub', '', false);

select 'step6_dsa_warmup_diagnostic_submit',
  j ->> 'ok',
  j ->> 'counts_toward_grade',
  j ->> 'overall_score',
  (j -> 'weak_skills')::text,
  (j -> 'skill_scores' -> 'cp1:lists' ->> 'score'),
  (j -> 'skill_scores' -> 'cp2:adv_funcs' ->> 'score')
from (
  select public.submit_placement_diagnostic(
    (select id from t.cls where slug='dsa'),
    'dsa',
    'dsa-diag-warmup',
    '[
      {"item_id":"dsa-step6-diag1","mode":"quiz","answer":"O(1)"},
      {"item_id":"dsa-step6-diag2","mode":"quiz","answer":"WRONG","score":100,"correct":true}
    ]'::jsonb,
    (select token from t.tok where name='ece_dsa')
  ) j
) x;

reset role;
select 'step6_dsa_diagnostic_zero_grade_impact',
  (select dr.counts_toward_grade
     from public.diagnostic_results dr
     join public.students s on s.id = dr.student_id
     where s.student_no = '2025003' and dr.course_id = 'dsa' and dr.diagnostic_id = 'dsa-diag-warmup'),
  (select count(*) from public.grades g join public.students s on s.id = g.student_id where s.student_no = '2025003' and g.class_id = (select id from t.cls where slug='dsa') and g.component ilike '%diag%'),
  (select count(*) = 0 from (
    (select component, score, weighted_score from t_dsa_grade_before except select g.component, g.score, g.weighted_score from public.grades g join public.students s on s.id = g.student_id where s.student_no = '2025003' and g.class_id = (select id from t.cls where slug='dsa'))
    union all
    (select g.component, g.score, g.weighted_score from public.grades g join public.students s on s.id = g.student_id where s.student_no = '2025003' and g.class_id = (select id from t.cls where slug='dsa') except select component, score, weighted_score from t_dsa_grade_before)
  ) diff_rows);

-- ============================================================================
-- 28) Step 7: Term Projects — Assignment, Deadlines, Fair Demos, Data Drops & Final Pass Rule
-- ============================================================================
reset role;
truncate public.rpc_rate_limits;

-- 28a) Step 7 table RLS, zero direct client access, private helper isolation & zero p_now clock spoofing
select 'step7_tables_rls_and_privs',
  (select count(*) from pg_class c join pg_namespace n on n.oid = c.relnamespace where n.nspname = 'public' and c.relkind = 'r' and c.relrowsecurity = false),
  has_table_privilege('anon', 'public.project_definitions', 'select'),
  has_table_privilege('authenticated', 'public.project_definitions', 'select'),
  has_table_privilege('anon', 'public.project_step_variants', 'select'),
  has_table_privilege('authenticated', 'public.project_step_variants', 'select'),
  has_table_privilege('authenticated', 'public.project_assignments', 'select'),
  has_table_privilege('authenticated', 'public.project_step_submissions', 'insert'),
  has_table_privilege('authenticated', 'public.project_demo_draws', 'select'),
  has_table_privilege('authenticated', 'public.project_data_drops', 'select');

select 'step7_rpc_privs_and_no_p_now',
  has_function_privilege('anon', 'public.teacher_set_project_policy(uuid,jsonb)', 'execute'),
  has_function_privilege('anon', 'public.teacher_assign_projects_random(uuid,text[],boolean)', 'execute'),
  has_function_privilege('anon', 'public.teacher_assign_student_project(uuid,uuid,text,integer)', 'execute'),
  has_function_privilege('anon', 'public.teacher_draw_demo_students(uuid,integer,integer,text)', 'execute'),
  has_function_privilege('anon', 'public.teacher_mark_demo_absent_and_redraw(uuid)', 'execute'),
  has_function_privilege('anon', 'public.teacher_score_demo(uuid,integer,text)', 'execute'),
  has_function_privilege('anon', 'public.teacher_release_data_drop(uuid,uuid,text)', 'execute'),
  has_function_privilege('anon', 'public.teacher_score_data_drop(uuid,text,text,numeric,boolean,text)', 'execute'),
  has_function_privilege('anon', 'public.teacher_get_project_grid(uuid)', 'execute'),
  has_function_privilege('authenticated', 'private.normalize_project_policy(jsonb)', 'execute'),
  has_function_privilege('authenticated', 'private.grade_project_output(jsonb,jsonb)', 'execute'),
  has_function_privilege('authenticated', 'private.recompute_student_project_grade(uuid,uuid)', 'execute'),
  (select count(*)
     from pg_proc p
     join pg_namespace n on n.oid = p.pronamespace
     where n.nspname = 'public'
       and p.proname in (
         'teacher_set_project_policy', 'teacher_assign_projects_random', 'teacher_assign_student_project',
         'teacher_draw_demo_students', 'teacher_mark_demo_absent_and_redraw', 'teacher_score_demo',
         'teacher_release_data_drop', 'teacher_score_data_drop', 'teacher_get_project_grid',
         'get_my_project_status', 'get_project_step_dataset', 'submit_project_step', 'submit_project_data_drop'
       )
       and 'p_now' = any(coalesce(p.proargnames, array[]::text[])));

-- Seed 3 synthetic CP2 term project definitions (2 steps each) & regular (0..5) + data-drop (40..42) variants
insert into public.project_definitions (course_id, project_slug, project_number, title, summary, steps_meta) values
  ('cp2', 'proj-alpha', 1, 'Synthetic Alpha Project', 'Synthetic CP2 project A',
    '[{"step_id":"w03_plan","label":"Week 3 Plan","week":3,"due_week":3,"order_idx":1},{"step_id":"w05_clean","label":"Week 5 Clean","week":5,"due_week":6,"order_idx":2}]'::jsonb),
  ('cp2', 'proj-beta', 2, 'Synthetic Beta Project', 'Synthetic CP2 project B',
    '[{"step_id":"w03_plan","label":"Week 3 Plan","week":3,"due_week":3,"order_idx":1},{"step_id":"w05_clean","label":"Week 5 Clean","week":5,"due_week":6,"order_idx":2}]'::jsonb),
  ('cp2', 'proj-gamma', 3, 'Synthetic Gamma Project', 'Synthetic CP2 project C',
    '[{"step_id":"w03_plan","label":"Week 3 Plan","week":3,"due_week":3,"order_idx":1},{"step_id":"w05_clean","label":"Week 5 Clean","week":5,"due_week":6,"order_idx":2}]'::jsonb)
on conflict (course_id, project_slug) do update set
  title = excluded.title,
  steps_meta = excluded.steps_meta;

insert into public.project_step_variants (
  course_id, project_slug, step_id, variant_index, is_data_drop, seed, dataset_payload, expected_output, fault_summary
)
select
  'cp2',
  p.slug,
  st.step_id,
  v.vi,
  (v.vi >= 40),
  1000 + v.vi,
  jsonb_build_object('tag', p.slug || '-' || st.step_id || '-v' || v.vi, 'n', 10 + v.vi),
  jsonb_build_object(
    'count', 10 + v.vi,
    'mean', round(((10 + v.vi) * 1.25)::numeric, 4),
    'status', case when v.vi >= 40 then 'DROP_OK' else 'OK' end
  ),
  'hidden_fault_' || v.vi
from (values ('proj-alpha'), ('proj-beta'), ('proj-gamma')) as p(slug)
cross join (values ('w03_plan'), ('w05_clean')) as st(step_id)
cross join (values (0), (1), (2), (3), (4), (5), (40), (41), (42)) as v(vi)
on conflict (course_id, project_slug, step_id, variant_index) do update set
  dataset_payload = excluded.dataset_payload,
  expected_output = excluded.expected_output;

-- Create dedicated CP2 Term Projects test class & enroll 6 roster students (2025101..2025106)
set role authenticated;
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-00000000000a', false);

with c as (
  select public.teacher_create_class('cp2', 'CP2 Projects Section', '2025-2026', 'pin', 'SPRING-PROJ') j
)
insert into t.cls select 'cp2_proj', (j ->> 'class_id')::uuid from c;

with r as (
  select public.teacher_import_roster(
    (select id from t.cls where slug='cp2_proj'),
    '[
      {"student_no":"2025101","full_name":"Aylin A"},
      {"student_no":"2025102","full_name":"Burak B"},
      {"student_no":"2025103","full_name":"Cem C"},
      {"student_no":"2025104","full_name":"Deniz D"},
      {"student_no":"2025105","full_name":"Elif E"},
      {"student_no":"2025106","full_name":"Firat F"}
    ]'::jsonb,
    false
  ) j
)
insert into t.pins
select e ->> 'student_no', e ->> 'pin'
from r, jsonb_array_elements(r.j -> 'new_pins') e;

reset role;
insert into t.stu (student_no, id)
select student_no, id from public.students where student_no between '2025101' and '2025106'
on conflict (student_no) do update set id = excluded.id;

-- Non-teacher authenticated user is blocked from Step 7 teacher RPCs
set role authenticated;
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-00000000000d', false);

do $$
declare
  v_err text := '';
begin
  begin
    perform public.teacher_assign_projects_random((select id from t.cls where slug='cp2_proj'));
  exception when others then
    v_err := sqlerrm;
  end;
  create temp table if not exists t_s7_block(msg text);
  delete from t_s7_block;
  insert into t_s7_block values (v_err);
end
$$;
select 'step7_non_teacher_blocked', msg from t_s7_block;

-- 28b) Balanced random project + fixed variant_index assignment & zero expected_output leakage
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-00000000000a', false);

select 'step7_balanced_random_assign',
  j ->> 'ok',
  j ->> 'assigned_count',
  j ->> 'skipped_existing_count',
  (j -> 'project_counts' ->> 'proj-alpha'),
  (j -> 'project_counts' ->> 'proj-beta'),
  (j -> 'project_counts' ->> 'proj-gamma'),
  (select bool_and((e ->> 'variant_index')::integer between 0 and 5) from jsonb_array_elements(j -> 'assignments') e),
  (public.teacher_assign_projects_random((select id from t.cls where slug='cp2_proj'), array['proj-alpha','proj-beta','proj-gamma'], false) ->> 'assigned_count'),
  (public.teacher_assign_projects_random((select id from t.cls where slug='cp2_proj'), array['proj-alpha','proj-beta','proj-gamma'], false) ->> 'skipped_existing_count')
from (
  select public.teacher_assign_projects_random(
    (select id from t.cls where slug='cp2_proj'),
    array['proj-alpha','proj-beta','proj-gamma'],
    false
  ) j
) x;

-- Sign in Students A (2025101), B (2025102), C (2025103) via PIN
reset role; set role anon; select set_config('request.jwt.claim.sub', '', false);
with r1 as (select public.enter_class_with_roster('SPRING-PROJ', '2025101', (select pin from t.pins where student_no='2025101')) j),
     r2 as (select public.enter_class_with_roster('SPRING-PROJ', '2025102', (select pin from t.pins where student_no='2025102')) j),
     r3 as (select public.enter_class_with_roster('SPRING-PROJ', '2025103', (select pin from t.pins where student_no='2025103')) j)
insert into t.tok (name, token)
select 's7_stu_a', j ->> 'guest_token' from r1
union all select 's7_stu_b', j ->> 'guest_token' from r2
union all select 's7_stu_c', j ->> 'guest_token' from r3;

-- Verify get_project_step_dataset returns fixed variant_index & NEVER leaks expected_output or fault_summary
select 'step7_dataset_fixed_and_no_secret_leak',
  d1 ->> 'ok',
  (d1 ->> 'variant_index') = (d2 ->> 'variant_index'),
  (d1 -> 'dataset_payload') = (d2 -> 'dataset_payload'),
  ((d1 ->> 'variant_index')::integer between 0 and 5),
  (d1 ? 'expected_output'),
  (d1 ? 'fault_summary'),
  (d1 ? 'seed'),
  (d1::text ilike '%hidden_fault%'),
  (d1::text ilike '%DROP_OK%')
from (
  select
    public.get_project_step_dataset((select id from t.cls where slug='cp2_proj'), 'w03_plan', (select token from t.tok where name='s7_stu_a')) d1,
    public.get_project_step_dataset((select id from t.cls where slug='cp2_proj'), 'w03_plan', (select token from t.tok where name='s7_stu_a')) d2
) x;

-- Review-only student gets clean is_review=true (no project/grade) & cannot fetch/submit project datasets
reset role; set role authenticated;
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-00000000000a', false);
select 'step7_grant_dsa_cp2_review',
  public.teacher_set_review_grant((select id from t.cls where slug='dsa'), 'cp2', true) ->> 'ok';

with r as (
  select public.teacher_import_roster((select id from t.cls where slug='dsa'), '[{"student_no":"2025199","full_name":"DSA Only Reviewer"}]'::jsonb, false) j
)
insert into t.pins select e ->> 'student_no', e ->> 'pin' from r, jsonb_array_elements(r.j -> 'new_pins') e;

reset role; set role anon; select set_config('request.jwt.claim.sub', '', false);
with r as (select public.enter_class_with_roster('SPRING-DSA', '2025199', (select pin from t.pins where student_no='2025199')) j)
insert into t.tok select 's7_dsa_reviewer', j ->> 'guest_token' from r;

select 'step7_review_mode_blocks_graded_project',
  st ->> 'ok',
  st ->> 'is_review',
  st ->> 'assigned',
  (st -> 'grade') = 'null'::jsonb,
  ds ->> 'ok',
  ds ->> 'code'
from (
  select
    public.get_my_project_status('cp2', null, (select token from t.tok where name='s7_dsa_reviewer')) st,
    public.get_project_step_dataset((select id from t.cls where slug='cp2_proj'), 'w03_plan', (select token from t.tok where name='s7_dsa_reviewer')) ds
) x;

-- 28c) Calendar step deadlines & late scoring (server now() ONLY — past week 3 vs future week 6)
reset role; set role authenticated;
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-00000000000a', false);

select 'step7_set_calendar_mid_semester',
  public.teacher_set_class_calendar(
    (select id from t.cls where slug='cp2_proj'),
    jsonb_build_object(
      'term_start', to_char(current_date - 28, 'YYYY-MM-DD'),
      'class_days', jsonb_build_array(1, 3),
      'timezone', 'Europe/Istanbul',
      'open_all_weeks', true
    )
  ) ->> 'ok';

-- Fetch Student C's assigned variant_index via superuser helper table (for computing exact test outputs only)
reset role;
create temp table t_s7_assign as
  select s.student_no, pa.student_id, pa.project_slug, pa.variant_index
  from public.project_assignments pa
  join public.students s on s.id = pa.student_id
  where pa.class_id = (select id from t.cls where slug='cp2_proj');
grant select on t_s7_assign to anon, authenticated;

set role anon; select set_config('request.jwt.claim.sub', '', false);

-- Student C: wrong output fails & never leaks expected values; on-time w05_clean passes (within 1e-4 float tol) = 100; late w03_plan passes = is_late true & 0 pts!
select 'step7_student_c_wrong_then_ontime_then_late',
  w ->> 'ok',
  w ->> 'passed',
  w ->> 'effective_score',
  (w::text like '%"OK"%'),
  (w::text ilike '%expected%'),
  ot ->> 'passed',
  ot ->> 'passed_on_time',
  ot ->> 'is_late',
  ot ->> 'status',
  ot ->> 'effective_score',
  lt ->> 'passed',
  lt ->> 'passed_on_time',
  lt ->> 'is_late',
  lt ->> 'status',
  lt ->> 'raw_score',
  lt ->> 'effective_score',
  (lt -> 'grade' ->> 'steps_score_pct')
from (
  select variant_index as vi from t_s7_assign where student_no = '2025103'
) c,
lateral (
  select public.submit_project_step(
    (select id from t.cls where slug='cp2_proj'), 'w05_clean',
    jsonb_build_object('count', 999, 'mean', 0.0, 'status', 'WRONG'),
    50, (select token from t.tok where name='s7_stu_c')
  ) w
) q1,
lateral (
  select public.submit_project_step(
    (select id from t.cls where slug='cp2_proj'), 'w05_clean',
    jsonb_build_object('count', 10 + c.vi, 'mean', round(((10 + c.vi) * 1.25)::numeric, 4) + 0.00005, 'status', 'OK'),
    42, (select token from t.tok where name='s7_stu_c')
  ) ot
) q2,
lateral (
  select public.submit_project_step(
    (select id from t.cls where slug='cp2_proj'), 'w03_plan',
    jsonb_build_object('count', 10 + c.vi, 'mean', round(((10 + c.vi) * 1.25)::numeric, 4), 'status', 'OK'),
    30, (select token from t.tok where name='s7_stu_c')
  ) lt
) q3;

-- Preserving earlier on-time pass when resubmitting later with a failing attempt
select 'step7_preserve_ontime_pass_on_resubmit',
  r ->> 'passed',
  r ->> 'step_passed',
  r ->> 'passed_on_time',
  r ->> 'is_late',
  r ->> 'effective_score',
  r ->> 'attempt_count'
from (
  select public.submit_project_step(
    (select id from t.cls where slug='cp2_proj'), 'w05_clean',
    jsonb_build_object('count', -1, 'mean', -1, 'status', 'BAD'),
    10, (select token from t.tok where name='s7_stu_c')
  ) r
) x;

-- Policy validation rejects weights != 100%; configurable late_step_score_pct = 50 recomputes Student C cleanly (50% -> 75%)
reset role; set role authenticated;
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-00000000000a', false);

select 'step7_policy_validation',
  bad ->> 'ok',
  good ->> 'ok',
  (good -> 'policy' ->> 'late_step_score_pct')
from (
  select public.teacher_set_project_policy(
    (select id from t.cls where slug='cp2_proj'),
    '{"steps_weight_pct":50,"demos_weight_pct":50,"final_weight_pct":50}'::jsonb
  ) bad
) q1,
lateral (
  select public.teacher_set_project_policy(
    (select id from t.cls where slug='cp2_proj'),
    '{"steps_weight_pct":30,"demos_weight_pct":30,"final_weight_pct":40,"late_step_score_pct":50,"require_final_pass":true}'::jsonb
  ) good
) q2;

reset role;
select 'step7_late_policy_recomputed_db_rows',
  (select ps.effective_score
     from public.project_step_submissions ps
     where ps.class_id = (select id from t.cls where slug='cp2_proj')
       and ps.student_id = (select id from t.stu where student_no='2025103')
       and ps.step_id = 'w03_plan'),
  (select g.breakdown ->> 'steps_score_pct'
     from public.grades g
     where g.class_id = (select id from t.cls where slug='cp2_proj')
       and g.student_id = (select id from t.stu where student_no='2025103')
       and g.component = 'project');

set role authenticated;
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-00000000000a', false);

-- Restore default policy (late_step_score_pct = 0) & set future calendar so Students A & B pass all steps ON TIME
select 'step7_reset_default_policy_and_future_cal',
  (public.teacher_set_project_policy(
    (select id from t.cls where slug='cp2_proj'),
    '{"steps_weight_pct":30,"demos_weight_pct":30,"final_weight_pct":40,"late_step_score_pct":0,"require_final_pass":true}'::jsonb
  ) ->> 'ok'),
  (public.teacher_set_class_calendar(
    (select id from t.cls where slug='cp2_proj'),
    jsonb_build_object(
      'term_start', to_char(current_date + 7, 'YYYY-MM-DD'),
      'class_days', jsonb_build_array(1, 3),
      'timezone', 'Europe/Istanbul',
      'open_all_weeks', true
    )
  ) ->> 'ok');

-- 28d) Fair demo draws, absent + redraw without inflating count, scoring 0-2 & strict student demo privacy
create temp table t_s7_draws(round_no integer, draw_id uuid, student_id uuid, full_name text, prev_cnt integer, status text);

do $$
declare
  v_cid uuid := (select id from t.cls where slug='cp2_proj');
  v_r1 jsonb;
  v_r2 jsonb;
  v_r3 jsonb;
  v_abs jsonb;
  v_d jsonb;
  v_first_draw_id uuid;
  v_absent_sid uuid;
  v_rep_id uuid;
  v_bad_score jsonb;
  v_row record;
begin
  -- Round 1: draw 3 students (all 6 have 0 draws)
  v_r1 := public.teacher_draw_demo_students(v_cid, 3, 5, 'W5-S1');
  for v_d in select value from jsonb_array_elements(v_r1 -> 'draws') loop
    insert into t_s7_draws values (1, (v_d ->> 'draw_id')::uuid, (v_d ->> 'student_id')::uuid, v_d ->> 'full_name', (v_d ->> 'previous_demo_count')::integer, 'drawn');
  end loop;

  -- Mark first Round 1 draw absent & redraw immediately
  select draw_id, student_id into v_first_draw_id, v_absent_sid from t_s7_draws where round_no = 1 order by draw_id asc limit 1;
  v_abs := public.teacher_mark_demo_absent_and_redraw(v_first_draw_id);
  update t_s7_draws set status = 'absent' where draw_id = v_first_draw_id;

  v_rep_id := (v_abs -> 'replacement_draw' ->> 'draw_id')::uuid;
  insert into t_s7_draws values (
    1, v_rep_id, (v_abs -> 'replacement_draw' ->> 'student_id')::uuid,
    v_abs -> 'replacement_draw' ->> 'full_name',
    (v_abs -> 'replacement_draw' ->> 'previous_demo_count')::integer, 'replacement'
  );

  -- Invalid demo score 3 must be rejected
  v_bad_score := public.teacher_score_demo(v_rep_id, 3, 'invalid');
  if coalesce((v_bad_score ->> 'ok')::boolean, true) then
    raise exception 'Expected score=3 to be rejected';
  end if;

  -- Score all 3 active Round 1 draws (Student A -> 2, Student B -> 2, others -> 1)
  for v_row in select draw_id, student_id, full_name from t_s7_draws where round_no = 1 and status <> 'absent' loop
    perform public.teacher_score_demo(
      v_row.draw_id,
      case
        when v_row.student_id = (select id from t.stu where student_no = '2025101') then 2
        when v_row.student_id = (select id from t.stu where student_no = '2025102') then 2
        else 1
      end,
      'Note for ' || v_row.full_name
    );
  end loop;

  -- Round 2: draw 3 students -> MUST pick the 3 students who still have 0 non-absent draws (including the absent student from Round 1!)
  v_r2 := public.teacher_draw_demo_students(v_cid, 3, 6, 'W6-S2');
  for v_d in select value from jsonb_array_elements(v_r2 -> 'draws') loop
    insert into t_s7_draws values (2, (v_d ->> 'draw_id')::uuid, (v_d ->> 'student_id')::uuid, v_d ->> 'full_name', (v_d ->> 'previous_demo_count')::integer, 'drawn');
    perform public.teacher_score_demo(
      (v_d ->> 'draw_id')::uuid,
      case
        when (v_d ->> 'student_id')::uuid = (select id from t.stu where student_no = '2025101') then 2
        when (v_d ->> 'student_id')::uuid = (select id from t.stu where student_no = '2025102') then 2
        else 1
      end,
      'Note for ' || (v_d ->> 'full_name')
    );
  end loop;

  -- Round 3: everyone now has count=1 -> draw 2 more students, verify both have previous_demo_count = 1
  v_r3 := public.teacher_draw_demo_students(v_cid, 2, 7, 'W7-S3');
  for v_d in select value from jsonb_array_elements(v_r3 -> 'draws') loop
    insert into t_s7_draws values (3, (v_d ->> 'draw_id')::uuid, (v_d ->> 'student_id')::uuid, v_d ->> 'full_name', (v_d ->> 'previous_demo_count')::integer, 'drawn');
  end loop;
end
$$;

reset role;
select 'step7_fair_demo_draws_and_absent_redraw',
  (select count(*) from t_s7_draws where round_no = 1 and status = 'absent'),
  (select count(*) from t_s7_draws where round_no = 1 and status = 'replacement' and prev_cnt = 0),
  (select bool_and(prev_cnt = 0) from t_s7_draws where round_no = 2),
  (select count(*) from t_s7_draws where round_no = 2),
  -- Absent student from Round 1 MUST appear in Round 2 because absent did NOT inflate their draw count!
  (select exists (
    select 1 from t_s7_draws d1
    join t_s7_draws d2 on d2.student_id = d1.student_id and d2.round_no = 2
    where d1.round_no = 1 and d1.status = 'absent'
  )),
  -- Round 1 scored (3) + Round 2 scored (3) = ALL 6 unique students!
  (select count(distinct student_id) from t_s7_draws where (round_no = 1 and status <> 'absent') or round_no = 2),
  -- Round 3 starts only after everyone has count=1
  (select bool_and(prev_cnt = 1) from t_s7_draws where round_no = 3);

-- Clean up Round 3 open draws and give Student A (2,2 -> 100%) and Student B (2,1 -> 75%) exact deterministic second demos
delete from public.project_demo_draws where class_id = (select id from t.cls where slug='cp2_proj') and status = 'drawn';

set role authenticated;
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-00000000000a', false);

-- Insert deterministic second demo draw for Student A (score 2) and Student B (score 1) via superuser + teacher_score_demo
reset role;
create temp table t_s7_extra_draws(tag text primary key, draw_id uuid);
with d_a as (
  insert into public.project_demo_draws (class_id, course_id, student_id, week, session_label, status)
  values ((select id from t.cls where slug='cp2_proj'), 'cp2', (select id from t.stu where student_no='2025101'), 9, 'W9-Check', 'drawn')
  returning id
),
d_b as (
  insert into public.project_demo_draws (class_id, course_id, student_id, week, session_label, status)
  values ((select id from t.cls where slug='cp2_proj'), 'cp2', (select id from t.stu where student_no='2025102'), 9, 'W9-Check', 'drawn')
  returning id
)
insert into t_s7_extra_draws
select 'stu_a', id from d_a
union all select 'stu_b', id from d_b;
grant select on t_s7_extra_draws to authenticated;

set role authenticated;
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-00000000000a', false);

select 'step7_score_second_demos_a_and_b',
  (public.teacher_score_demo((select draw_id from t_s7_extra_draws where tag='stu_a'), 2, 'Private demo feedback ONLY for Aylin') -> 'grade' ->> 'demos_score_pct'),
  (public.teacher_score_demo((select draw_id from t_s7_extra_draws where tag='stu_b'), 1, 'Private demo feedback ONLY for Burak') -> 'grade' ->> 'demos_score_pct');

-- Student demo privacy: A sees ONLY A's demos (NEVER B's); B sees ONLY B's demos (NEVER A's)!
reset role; set role anon; select set_config('request.jwt.claim.sub', '', false);

select 'step7_student_demo_privacy_isolation',
  jsonb_array_length(a -> 'demos'),
  (a -> 'demos')::text ilike '%Aylin%',
  (a -> 'demos')::text ilike '%Burak%',
  jsonb_array_length(b -> 'demos'),
  (b -> 'demos')::text ilike '%Burak%',
  (b -> 'demos')::text ilike '%Aylin%'
from (
  select
    public.get_my_project_status('cp2', (select id from t.cls where slug='cp2_proj'), (select token from t.tok where name='s7_stu_a')) a,
    public.get_my_project_status('cp2', (select id from t.cls where slug='cp2_proj'), (select token from t.tok where name='s7_stu_b')) b
) x;

-- 28e) Students A & B pass BOTH weekly steps ON TIME (100% steps), then Data Drops (midterm & final)
select 'step7_students_a_and_b_100pct_steps',
  a1 ->> 'status', a2 ->> 'status', (a2 -> 'grade' ->> 'steps_score_pct'),
  b1 ->> 'status', b2 ->> 'status', (b2 -> 'grade' ->> 'steps_score_pct')
from (
  select
    (select variant_index from t_s7_assign where student_no = '2025101') as vi_a,
    (select variant_index from t_s7_assign where student_no = '2025102') as vi_b
) v,
lateral (
  select public.submit_project_step((select id from t.cls where slug='cp2_proj'), 'w03_plan',
    jsonb_build_object('count', 10 + v.vi_a, 'mean', round(((10 + v.vi_a) * 1.25)::numeric, 4), 'status', 'OK'),
    25, (select token from t.tok where name='s7_stu_a')) a1
) s1,
lateral (
  select public.submit_project_step((select id from t.cls where slug='cp2_proj'), 'w05_clean',
    jsonb_build_object('count', 10 + v.vi_a, 'mean', round(((10 + v.vi_a) * 1.25)::numeric, 4), 'status', 'OK'),
    28, (select token from t.tok where name='s7_stu_a')) a2
) s2,
lateral (
  select public.submit_project_step((select id from t.cls where slug='cp2_proj'), 'w03_plan',
    jsonb_build_object('count', 10 + v.vi_b, 'mean', round(((10 + v.vi_b) * 1.25)::numeric, 4), 'status', 'OK'),
    21, (select token from t.tok where name='s7_stu_b')) b1
) s3,
lateral (
  select public.submit_project_step((select id from t.cls where slug='cp2_proj'), 'w05_clean',
    jsonb_build_object('count', 10 + v.vi_b, 'mean', round(((10 + v.vi_b) * 1.25)::numeric, 4), 'status', 'OK'),
    24, (select token from t.tok where name='s7_stu_b')) b2
) s4;

-- Release midterm & final unseen data drops to Student A, and final drop to Student B
reset role; set role authenticated;
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-00000000000a', false);

create temp table t_s7_drops(tag text primary key, drop_id uuid, variant_index integer);

with d_am as (
  select public.teacher_release_data_drop((select id from t.cls where slug='cp2_proj'), (select id from t.stu where student_no='2025101'), 'midterm') j
),
d_af as (
  select public.teacher_release_data_drop((select id from t.cls where slug='cp2_proj'), (select id from t.stu where student_no='2025101'), 'final') j
),
d_bf as (
  select public.teacher_release_data_drop((select id from t.cls where slug='cp2_proj'), (select id from t.stu where student_no='2025102'), 'final') j
)
insert into t_s7_drops
select 'a_mid', (j -> 'drop' ->> 'drop_id')::uuid, (j -> 'drop' ->> 'variant_index')::integer from d_am
union all select 'a_fin', (j -> 'drop' ->> 'drop_id')::uuid, (j -> 'drop' ->> 'variant_index')::integer from d_af
union all select 'b_fin', (j -> 'drop' ->> 'drop_id')::uuid, (j -> 'drop' ->> 'variant_index')::integer from d_bf;

grant select on t_s7_drops to anon, authenticated;

select 'step7_data_drops_unseen_and_distinct',
  (select variant_index between 40 and 42 from t_s7_drops where tag='a_mid'),
  (select variant_index between 40 and 42 from t_s7_drops where tag='a_fin'),
  (select d1.variant_index <> d2.variant_index from t_s7_drops d1, t_s7_drops d2 where d1.tag='a_mid' and d2.tag='a_fin'),
  (select d.variant_index <> a.variant_index from t_s7_drops d, t_s7_assign a where d.tag='a_mid' and a.student_no='2025101'),
  (select d.variant_index <> a.variant_index from t_s7_drops d, t_s7_assign a where d.tag='a_fin' and a.student_no='2025101'),
  (select variant_index between 40 and 42 from t_s7_drops where tag='b_fin');

-- Verify student data drop visibility (has dataset_payload, ZERO expected_output), cross-student FORBIDDEN, and live output + elapsed_seconds!
reset role; set role anon; select set_config('request.jwt.claim.sub', '', false);

select 'step7_data_drop_submit_timing_and_security',
  jsonb_array_length(st -> 'data_drops'),
  ((st -> 'data_drops' -> 0) ? 'dataset_payload'),
  ((st -> 'data_drops' -> 0) ? 'expected_output'),
  ((st -> 'data_drops' -> 0) ? 'fault_summary'),
  forb ->> 'ok',
  forb ->> 'code',
  sub_a ->> 'ok',
  sub_a ->> 'output_passed',
  ((sub_a ->> 'elapsed_seconds')::numeric >= 0),
  sub_b ->> 'ok',
  sub_b ->> 'output_passed',
  ((sub_b ->> 'elapsed_seconds')::numeric >= 0)
from (
  select
    (select drop_id from t_s7_drops where tag='a_fin') as a_fin_id,
    (select variant_index from t_s7_drops where tag='a_fin') as a_fin_vi,
    (select drop_id from t_s7_drops where tag='b_fin') as b_fin_id,
    (select variant_index from t_s7_drops where tag='b_fin') as b_fin_vi
) d,
lateral (
  select public.get_my_project_status('cp2', (select id from t.cls where slug='cp2_proj'), (select token from t.tok where name='s7_stu_a')) st
) q0,
lateral (
  select public.submit_project_data_drop(
    d.a_fin_id, jsonb_build_object('count', 1, 'mean', 1, 'status', 'DROP_OK'),
    10, (select token from t.tok where name='s7_stu_b')
  ) forb
) q1,
lateral (
  select public.submit_project_data_drop(
    d.a_fin_id,
    jsonb_build_object('count', 10 + d.a_fin_vi, 'mean', round(((10 + d.a_fin_vi) * 1.25)::numeric, 4), 'status', 'DROP_OK'),
    88, (select token from t.tok where name='s7_stu_a')
  ) sub_a
) q2,
lateral (
  select public.submit_project_data_drop(
    d.b_fin_id,
    jsonb_build_object('count', 10 + d.b_fin_vi, 'mean', round(((10 + d.b_fin_vi) * 1.25)::numeric, 4), 'status', 'DROP_OK'),
    75, (select token from t.tok where name='s7_stu_b')
  ) sub_b
) q3;

-- 28f) Mandatory Final Live Presentation Pass Rule (Student A fails final -> project_passed=false; Student B passes -> 86.50 PASS!)
reset role; set role authenticated;
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-00000000000a', false);

select 'step7_mandatory_final_pass_rule_and_grades',
  bad_lc ->> 'ok',
  -- Student A: 100% steps + 100% demos + final=40 (passed=false) -> raw=76.00, project_passed=false, fail_reason, weighted=0
  (sa -> 'drop' ->> 'live_change_status'),
  (sa -> 'grade' ->> 'steps_score_pct'),
  (sa -> 'grade' ->> 'demos_score_pct'),
  (sa -> 'grade' ->> 'final_score_pct'),
  (sa -> 'grade' ->> 'raw_project_grade'),
  (sa -> 'grade' ->> 'project_passed'),
  (sa -> 'grade' ->> 'fail_reason'),
  (sa -> 'grade' ->> 'weighted_score'),
  -- Student B: 100% steps + 75% demos + final=85 (passed=true) -> raw=86.50, project_passed=true, weighted=86.50
  (sb -> 'drop' ->> 'live_change_status'),
  (sb -> 'grade' ->> 'steps_score_pct'),
  (sb -> 'grade' ->> 'demos_score_pct'),
  (sb -> 'grade' ->> 'final_score_pct'),
  (sb -> 'grade' ->> 'raw_project_grade'),
  (sb -> 'grade' ->> 'project_passed'),
  (sb -> 'grade' -> 'fail_reason') = 'null'::jsonb,
  (sb -> 'grade' ->> 'weighted_score')
from (
  select public.teacher_score_data_drop((select drop_id from t_s7_drops where tag='a_fin'), 'Edit threshold', 'maybe', 40, false, 'bad status') bad_lc
) q0,
lateral (
  select public.teacher_score_data_drop((select drop_id from t_s7_drops where tag='a_fin'), 'Add cutoff filter', 'no', 40, false, 'Could not explain code or finish live edit') sa
) q1,
lateral (
  select public.teacher_score_data_drop((select drop_id from t_s7_drops where tag='b_fin'), 'Add cutoff filter', 'yes', 85, true, 'Clear explanation and clean live change') sb
) q2;

-- Also verify persisted public.grades (component = 'project') rows match server calculation 1:1
reset role;
select 'step7_persisted_grades_table_match',
  ga.score, ga.weighted_score, ga.breakdown ->> 'project_passed', ga.breakdown ->> 'fail_reason',
  gb.score, gb.weighted_score, gb.breakdown ->> 'project_passed', (gb.breakdown -> 'fail_reason') = 'null'::jsonb
from public.grades ga
join public.grades gb
  on gb.class_id = ga.class_id and gb.component = 'project'
where ga.class_id = (select id from t.cls where slug='cp2_proj')
  and ga.component = 'project'
  and ga.student_id = (select id from t.stu where student_no='2025101')
  and gb.student_id = (select id from t.stu where student_no='2025102');

-- 28g) teacher_get_project_grid shape & teacher_delete_roster class-scoped cleanup
set role authenticated;
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-00000000000a', false);

select 'step7_teacher_project_grid',
  g ->> 'ok',
  g ->> 'course_id',
  jsonb_array_length(g -> 'projects'),
  jsonb_array_length(g -> 'steps'),
  jsonb_array_length(g -> 'students'),
  jsonb_array_length(g -> 'recent_drops'),
  (select e -> 'grade' ->> 'project_passed' from jsonb_array_elements(g -> 'students') e where e ->> 'student_no' = '2025101'),
  (select e -> 'grade' ->> 'raw_project_grade' from jsonb_array_elements(g -> 'students') e where e ->> 'student_no' = '2025102')
from (
  select public.teacher_get_project_grid((select id from t.cls where slug='cp2_proj')) g
) x;

-- Verify link_google_with_pin safely merges Step 7 project rows & recomputes project grade
reset role;
insert into auth.users (id, email, raw_user_meta_data)
values ('00000000-0000-0000-0000-00000000000f', 'deniz.s7@school.edu', '{"full_name":"Deniz Google S7"}')
on conflict (id) do nothing;

with gs as (
  insert into public.students (auth_user_id, full_name)
  values ('00000000-0000-0000-0000-00000000000f', 'Deniz Google S7')
  returning id
)
insert into public.project_demo_draws (class_id, course_id, student_id, week, session_label, status, score, note, scored_at)
select (select id from t.cls where slug='cp2_proj'), 'cp2', gs.id, 10, 'W10-Merge', 'scored', 2, 'Merged demo', now()
from gs;

set role authenticated;
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-00000000000f', false);

select 'step7_link_google_merges_project_rows',
  j ->> 'ok',
  j ->> 'linked',
  j ->> 'merged',
  j ->> 'student_no',
  jsonb_array_length(public.get_my_project_status('cp2', (select id from t.cls where slug='cp2_proj'), null) -> 'demos')
from (
  select public.link_google_with_pin('2025104', (select pin from t.pins where student_no='2025104')) j
) x;

select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-00000000000a', false);

select 'step7_delete_roster_cleans_project_rows',
  public.teacher_delete_roster((select id from t.cls where slug='cp2_proj'), 'DELETE') ->> 'ok';

reset role;
select 'step7_delete_roster_verified_clean',
  (select count(*) from public.project_assignments where class_id = (select id from t.cls where slug='cp2_proj')),
  (select count(*) from public.project_step_submissions where class_id = (select id from t.cls where slug='cp2_proj')),
  (select count(*) from public.project_demo_draws where class_id = (select id from t.cls where slug='cp2_proj')),
  (select count(*) from public.project_data_drops where class_id = (select id from t.cls where slug='cp2_proj')),
  (select count(*) from public.grades where class_id = (select id from t.cls where slug='cp2_proj') and component = 'project'),
  (select count(*) > 0 from public.class_memberships where class_id = (select id from t.cls where slug='dsa'));
