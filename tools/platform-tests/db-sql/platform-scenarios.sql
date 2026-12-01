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
grant all on t.cls, t.pins, t.tok, t.att to anon, authenticated;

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
