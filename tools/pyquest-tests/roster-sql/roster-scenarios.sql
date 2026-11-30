-- Class-list sign-in scenarios. Run through run.sh (needs the stub + schema loaded).
\set ON_ERROR_STOP 1
\pset tuples_only on
\pset format unaligned
-- setup as superuser
insert into auth.users (id, email) values
 ('00000000-0000-0000-0000-00000000000a','teacher@x'),
 ('00000000-0000-0000-0000-00000000000b','oldstudent@x');
insert into public.user_roles values ('00000000-0000-0000-0000-00000000000a','teacher');
insert into public.classes (id, course_key, display_name, academic_year) values
 ('11111111-1111-1111-1111-111111111111','CP2','CP2 — Computer Programming II','2025-2026');
insert into public.teacher_answer_keys (item_id, kind, correct_option) values ('cp2-q1','quiz','B');
insert into public.player_progress (user_id, state) values ('00000000-0000-0000-0000-00000000000b','{"xp": 420, "done": {"a":1,"b":1}}');
insert into public.quiz_attempts (user_id, item_id, correct, solved_at, first_correct, latest_correct) values ('00000000-0000-0000-0000-00000000000b','old-item',true,now(),true,true);

create schema t; grant usage on schema t to anon, authenticated; create table t.pins(student_no text, pin text);
grant all on t.pins to authenticated, anon;
create table t.tok(name text, t text);
grant all on t.tok to authenticated, anon;

-- teacher
set role authenticated; select set_config('request.jwt.claim.sub','00000000-0000-0000-0000-00000000000a',false);
select 'rotate', public.teacher_rotate_class_code('11111111-1111-1111-1111-111111111111','SPRING-CP2') ->> 'ok';
select 'require-before-list', public.teacher_set_roster_required('11111111-1111-1111-1111-111111111111', true) ->> 'error';
with r as (select public.teacher_import_roster('11111111-1111-1111-1111-111111111111',
  '[{"student_no":"2025001","full_name":"Ada  Yılmaz"},{"student_no":" 2025002 ","full_name":"Can Demir"},{"student_no":"2025003","full_name":"Ece Kaya"},{"student_no":"bad no!","full_name":"X"},{"student_no":"2025001","full_name":"dup"}]'::jsonb) j)
insert into t.pins select e->>'student_no', e->>'pin' from r, jsonb_array_elements(r.j->'new_pins') e;
select 'pins', count(*), min(length(pin)), max(length(pin)) from t.pins;
select 'reimport', (j->>'inserted'), (j->>'updated'), (j->>'deactivated'), jsonb_array_length(j->'new_pins') from (select public.teacher_import_roster('11111111-1111-1111-1111-111111111111','[{"student_no":"2025001","full_name":"Ada Yılmaz"},{"student_no":"2025002","full_name":"Can Demir"}]'::jsonb, true) j) x;
select 'reactivate', public.teacher_import_roster('11111111-1111-1111-1111-111111111111','[{"student_no":"2025003","full_name":"Ece Kaya"}]'::jsonb) ->> 'updated';

-- anonymous guest before roster required
reset role; set role anon; select set_config('request.jwt.claim.sub','',false);
insert into t.tok select 'plainguest', public.enter_class_with_code('SPRING-CP2','client-1') ->> 'guest_token';
select 'plain guest token len', length(t) from t.tok where name='plainguest';
select 'anon/authenticated can read class_roster', has_table_privilege('anon','public.class_roster','select'), has_table_privilege('authenticated','public.class_roster','select');
reset role;
-- teacher requires the class list
set role authenticated; select set_config('request.jwt.claim.sub','00000000-0000-0000-0000-00000000000a',false);
select 'require', j->>'ok', j->>'revoked_guest_passes' from (select public.teacher_set_roster_required('11111111-1111-1111-1111-111111111111', true) j) x;
reset role; set role anon; select set_config('request.jwt.claim.sub','',false);
select 'plain guest pass now', public.verify_guest_grant((select t from t.tok where name='plainguest')) ->> 'valid';
select 'code only', j->>'needs_roster', j->>'error' from (select public.enter_class_with_code('SPRING-CP2','client-2') j) x;
select 'wrong code', public.enter_class_with_roster('NOPE','2025001','123456','client-3') ->> 'error';
select 'unknown student', public.enter_class_with_roster('SPRING-CP2','2099999','123456','client-3') ->> 'error';
-- 5 wrong PINs for Can (use different client ids so the per-client bucket does not stop us first)
select 'wrong pin '||g, coalesce(j->>'error','') from generate_series(1,5) g, lateral (select public.enter_class_with_roster('SPRING-CP2','2025002','000000','cl-w'||g) j) x;
select 'can right pin while locked', j->>'locked', j->>'error' from (select public.enter_class_with_roster('SPRING-CP2','2025002',(select pin from t.pins where student_no='2025002'),'cl-x') j) x;
-- Ada signs in (lowercase/space tolerant)
insert into t.tok select 'ada', j->>'guest_token' from (select public.enter_class_with_roster('SPRING-CP2',' 2025001 ',(select pin from t.pins where student_no='2025001'),'cl-ada') j) x;
select 'ada verify', j->>'valid', j->>'full_name', j->>'student_no' from (select public.verify_guest_grant((select t from t.tok where name='ada')) j) x;
select 'ada empty progress', public.roster_get_progress((select t from t.tok where name='ada'))::text;
select 'ada save', public.roster_save_progress((select t from t.tok where name='ada'), '{"xp": 50, "done": {"x":1}}') ->> 'ok';
select 'ada load', public.roster_get_progress((select t from t.tok where name='ada')) -> 'state' ->> 'xp';
select 'save non-object', public.roster_save_progress((select t from t.tok where name='ada'), '[1]') ->> 'error';
select 'bogus token save', public.roster_save_progress(repeat('a',64), '{}') ->> 'error';
-- grading records attempts for Ada
select 'quiz wrong', j->>'correct', j->>'attempt_count' from (select public.grade_quiz_answer('cp2-q1','A','quiz',false,(select t from t.tok where name='ada')) j) x;
select 'quiz right', j->>'correct', j->>'attempt_count', j->>'first_solve' from (select public.grade_quiz_answer('cp2-q1','B','quiz',false,(select t from t.tok where name='ada')) j) x;
select 'quiz again', j->>'attempt_count', j->>'first_solve' from (select public.grade_quiz_answer('cp2-q1','B','quiz',false,(select t from t.tok where name='ada')) j) x;
-- Google student moves onto the class list (Ece)
reset role; set role authenticated; select set_config('request.jwt.claim.sub','00000000-0000-0000-0000-00000000000b',false);
insert into t.tok select 'ece', j->>'guest_token' from (select public.enter_class_with_roster('SPRING-CP2','2025003',(select pin from t.pins where student_no='2025003'),null) j) x;
select set_config('request.jwt.claim.sub','',false); reset role; set role anon;
select 'ece moved progress', public.roster_get_progress((select t from t.tok where name='ece')) -> 'state' ->> 'xp';
-- claim must not turn a class-list pass into a Google membership
reset role; set role authenticated; select set_config('request.jwt.claim.sub','00000000-0000-0000-0000-00000000000b',false);
select 'claim roster pass', public.claim_guest_grant((select t from t.tok where name='ada')) ->> 'error';
-- teacher views
select set_config('request.jwt.claim.sub','00000000-0000-0000-0000-00000000000a',false);
select 'roster', e->>'student_no', e->>'full_name', e->>'xp', e->>'solved', e->>'graded_solved', e->>'graded_attempts', e->>'locked', e->>'moved_from_google', (e->>'last_login_at') is not null
  from jsonb_array_elements(public.teacher_get_roster('11111111-1111-1111-1111-111111111111')->'students') e;
select 'overview', c->>'roster_required', c->>'roster_count' from jsonb_array_elements(public.teacher_get_class_overview()->'classes') c;
-- reset Ada's PIN -> her pass stops working; Can unlocked
select 'reset', jsonb_array_length(public.teacher_reset_roster_pins('11111111-1111-1111-1111-111111111111', array['2025001','2025002'])->'new_pins');
reset role; set role anon; select set_config('request.jwt.claim.sub','',false);
select 'ada after reset', public.verify_guest_grant((select t from t.tok where name='ada')) ->> 'valid';
select 'ada old pin', public.enter_class_with_roster('SPRING-CP2','2025001',(select pin from t.pins where student_no='2025001'),'cl-ada2') ->> 'ok';
select 'anon can run teacher_get_roster', has_function_privilege('anon','public.teacher_get_roster(uuid)','execute');
reset role; set role anon; select set_config('request.jwt.claim.sub','',false);
select 'classroom typos '||g, coalesce(j->>'rate_limited','no') from generate_series(1,12) g, lateral (select public.enter_class_with_roster('SPRING-CP2','2025003','99999'||(g%10),'lab-pc-'||g) j) x where g in (9,12);
reset role; set role authenticated; select set_config('request.jwt.claim.sub','00000000-0000-0000-0000-00000000000a',false);
select 'delete no confirm', public.teacher_delete_roster('11111111-1111-1111-1111-111111111111','yes') ->> 'error';
select 'delete', public.teacher_delete_roster('11111111-1111-1111-1111-111111111111','DELETE') ->> 'deleted';
reset role;
select 'left after delete', (select count(*) from public.class_roster), (select count(*) from public.roster_progress), (select count(*) from public.roster_attempts), (select count(*) from public.class_guest_grants where roster_id is not null);
