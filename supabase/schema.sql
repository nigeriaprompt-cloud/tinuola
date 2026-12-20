-- =====================================================================
-- Tinuola Student Portal: database schema
-- Paste this whole file into the Supabase SQL editor and press Run.
-- It is safe to run again: it will not delete any data.
--
-- How answers stay hidden
--   * Correct answers live in question_answers and course_quiz_answers.
--     No student policy exists on those tables, so students cannot read them.
--   * Students cannot read the questions table either. They receive
--     questions only through get_attempt_questions(), which leaves the
--     answers out. Answers come back through get_attempt_review(), and
--     only after the test has been submitted.
--   * Students cannot write to attempts or attempt_answers directly.
--     They go through the functions below, which check who is calling.
-- =====================================================================

create extension if not exists pgcrypto;

-- ---------------------------------------------------------------------
-- 1. Types
-- ---------------------------------------------------------------------
do $$ begin create type public.user_role as enum ('student', 'teacher', 'admin');
exception when duplicate_object then null; end $$;
do $$ begin create type public.exam_type as enum ('waec', 'neco', 'jamb');
exception when duplicate_object then null; end $$;
do $$ begin create type public.difficulty_level as enum ('easy', 'medium', 'hard');
exception when duplicate_object then null; end $$;
do $$ begin create type public.publish_status as enum ('draft', 'published');
exception when duplicate_object then null; end $$;
do $$ begin create type public.attempt_mode as enum ('practice', 'mock');
exception when duplicate_object then null; end $$;
do $$ begin create type public.attempt_status as enum ('in_progress', 'submitted', 'expired');
exception when duplicate_object then null; end $$;

-- ---------------------------------------------------------------------
-- 2. Tables
-- ---------------------------------------------------------------------

-- One row per person who can sign in. Created by the admin Edge Function
-- (Task 2), never by the student.
create table if not exists public.profiles (
  id                   uuid primary key references auth.users (id) on delete cascade,
  student_id           text unique,
  full_name            text not null check (length(trim(full_name)) > 0),
  role                 public.user_role not null default 'student',
  class_level          text check (class_level in ('JSS1', 'JSS2', 'JSS3', 'SS1', 'SS2', 'SS3')),
  must_change_password boolean not null default true,
  active               boolean not null default true,
  created_at           timestamptz not null default now(),
  constraint profiles_student_id_format
    check (student_id is null or student_id ~ '^TIC/[0-9]{4}/[0-9]{3,}$'),
  constraint profiles_students_have_id
    check (role <> 'student' or student_id is not null)
);

create table if not exists public.subjects (
  id    smallint generated always as identity primary key,
  name  text not null,
  slug  text not null unique,
  exams public.exam_type[] not null default '{}'
);

create table if not exists public.questions (
  id            uuid primary key default gen_random_uuid(),
  exam          public.exam_type not null,
  subject_id    smallint not null references public.subjects (id),
  topic         text,
  year          smallint check (year is null or year between 1970 and 2100),
  question_text text not null check (length(trim(question_text)) > 0),
  option_a      text not null,
  option_b      text not null,
  option_c      text not null,
  option_d      text not null,
  difficulty    public.difficulty_level not null default 'medium',
  status        public.publish_status not null default 'draft',
  created_by    uuid default auth.uid() references public.profiles (id) on delete set null,
  created_at    timestamptz not null default now()
);
create index if not exists questions_pick_idx on public.questions (exam, subject_id, status);

-- Hidden from students. Staff only.
create table if not exists public.question_answers (
  question_id uuid primary key references public.questions (id) on delete cascade,
  correct     text not null check (correct in ('a', 'b', 'c', 'd')),
  explanation text
);

create table if not exists public.attempts (
  id               uuid primary key default gen_random_uuid(),
  student_id       uuid not null references public.profiles (id) on delete cascade,
  exam             public.exam_type not null,
  mode             public.attempt_mode not null,
  subject_ids      smallint[] not null,
  duration_minutes integer check (duration_minutes is null or duration_minutes between 1 and 300),
  started_at       timestamptz not null default now(),
  expires_at       timestamptz,            -- null means no time limit (practice)
  submitted_at     timestamptz,
  score            integer,
  total            integer not null default 0,
  status           public.attempt_status not null default 'in_progress',
  tab_leaves       integer not null default 0
);
create index if not exists attempts_student_idx on public.attempts (student_id, status);

create table if not exists public.attempt_answers (
  attempt_id  uuid not null references public.attempts (id) on delete cascade,
  question_id uuid not null references public.questions (id),
  position    integer not null,
  chosen      text check (chosen in ('a', 'b', 'c', 'd')),
  is_correct  boolean,                     -- stays null until the test is marked
  flagged     boolean not null default false,
  answered_at timestamptz,
  primary key (attempt_id, question_id),
  unique (attempt_id, position)
);

create table if not exists public.courses (
  id          uuid primary key default gen_random_uuid(),
  slug        text not null unique,
  title       text not null,
  description text,
  level       text not null default 'Beginner',
  position    integer not null default 0,
  published   boolean not null default false,
  created_at  timestamptz not null default now()
);

create table if not exists public.lessons (
  id        uuid primary key default gen_random_uuid(),
  course_id uuid not null references public.courses (id) on delete cascade,
  position  integer not null,
  title     text not null,
  content   text not null default '',
  video_url text,
  minutes   integer not null default 5 check (minutes > 0),
  published boolean not null default true,
  unique (course_id, position)
);
create index if not exists lessons_course_idx on public.lessons (course_id, position);

create table if not exists public.lesson_progress (
  student_id   uuid not null references public.profiles (id) on delete cascade,
  lesson_id    uuid not null references public.lessons (id) on delete cascade,
  completed_at timestamptz not null default now(),
  primary key (student_id, lesson_id)
);

-- Quiz questions for a lesson (lesson_id set) or for the course final quiz
-- (lesson_id null). Answers are kept apart, exactly like exam questions.
create table if not exists public.course_quiz_questions (
  id            uuid primary key default gen_random_uuid(),
  course_id     uuid not null references public.courses (id) on delete cascade,
  lesson_id     uuid references public.lessons (id) on delete cascade,
  question_text text not null,
  option_a      text not null,
  option_b      text not null,
  option_c      text not null,
  option_d      text not null,
  created_at    timestamptz not null default now()
);
create index if not exists quiz_questions_course_idx on public.course_quiz_questions (course_id);

create table if not exists public.course_quiz_answers (
  question_id uuid primary key references public.course_quiz_questions (id) on delete cascade,
  correct     text not null check (correct in ('a', 'b', 'c', 'd')),
  explanation text
);

create table if not exists public.certificates (
  id         uuid primary key default gen_random_uuid(),
  student_id uuid not null references public.profiles (id) on delete cascade,
  course_id  uuid not null references public.courses (id) on delete cascade,
  code       text not null unique,
  issued_at  timestamptz not null default now(),
  unique (student_id, course_id)
);

-- ---------------------------------------------------------------------
-- 3. Helper functions used by the policies
-- ---------------------------------------------------------------------
create or replace function public.is_admin()
returns boolean
language sql stable security definer set search_path = public
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'admin' and active
  );
$$;

create or replace function public.is_staff()
returns boolean
language sql stable security definer set search_path = public
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role in ('teacher', 'admin') and active
  );
$$;

-- ---------------------------------------------------------------------
-- 4. Row Level Security
-- ---------------------------------------------------------------------
alter table public.profiles              enable row level security;
alter table public.subjects              enable row level security;
alter table public.questions             enable row level security;
alter table public.question_answers      enable row level security;
alter table public.attempts              enable row level security;
alter table public.attempt_answers       enable row level security;
alter table public.courses               enable row level security;
alter table public.lessons               enable row level security;
alter table public.lesson_progress       enable row level security;
alter table public.course_quiz_questions enable row level security;
alter table public.course_quiz_answers   enable row level security;
alter table public.certificates          enable row level security;

-- profiles: you see yourself; staff see everyone; only admins change profiles.
-- Students get no update policy, so nobody can promote themselves.
drop policy if exists profiles_select on public.profiles;
create policy profiles_select on public.profiles for select to authenticated
  using (id = (select auth.uid()) or public.is_staff());
drop policy if exists profiles_admin_insert on public.profiles;
create policy profiles_admin_insert on public.profiles for insert to authenticated
  with check (public.is_admin());
drop policy if exists profiles_admin_update on public.profiles;
create policy profiles_admin_update on public.profiles for update to authenticated
  using (public.is_admin()) with check (public.is_admin());
drop policy if exists profiles_admin_delete on public.profiles;
create policy profiles_admin_delete on public.profiles for delete to authenticated
  using (public.is_admin());

-- subjects: everyone signed in can read; admins change.
drop policy if exists subjects_select on public.subjects;
create policy subjects_select on public.subjects for select to authenticated using (true);
drop policy if exists subjects_admin_write on public.subjects;
create policy subjects_admin_write on public.subjects for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

-- questions: staff only. Teachers add questions and edit their own;
-- admins edit anything.
drop policy if exists questions_staff_select on public.questions;
create policy questions_staff_select on public.questions for select to authenticated
  using (public.is_staff());
drop policy if exists questions_staff_insert on public.questions;
create policy questions_staff_insert on public.questions for insert to authenticated
  with check (public.is_staff() and created_by = (select auth.uid()));
drop policy if exists questions_staff_update on public.questions;
create policy questions_staff_update on public.questions for update to authenticated
  using (public.is_admin() or (public.is_staff() and created_by = (select auth.uid())))
  with check (public.is_admin() or (public.is_staff() and created_by = (select auth.uid())));
drop policy if exists questions_staff_delete on public.questions;
create policy questions_staff_delete on public.questions for delete to authenticated
  using (public.is_admin() or (public.is_staff() and created_by = (select auth.uid())));

-- question_answers: staff only, following the same ownership rule.
-- There is deliberately NO policy for students.
drop policy if exists answers_staff_select on public.question_answers;
create policy answers_staff_select on public.question_answers for select to authenticated
  using (public.is_staff());
drop policy if exists answers_staff_insert on public.question_answers;
create policy answers_staff_insert on public.question_answers for insert to authenticated
  with check (
    public.is_admin() or exists (
      select 1 from public.questions q
      where q.id = question_id and q.created_by = (select auth.uid()) and public.is_staff())
  );
drop policy if exists answers_staff_update on public.question_answers;
create policy answers_staff_update on public.question_answers for update to authenticated
  using (
    public.is_admin() or exists (
      select 1 from public.questions q
      where q.id = question_id and q.created_by = (select auth.uid()) and public.is_staff())
  )
  with check (
    public.is_admin() or exists (
      select 1 from public.questions q
      where q.id = question_id and q.created_by = (select auth.uid()) and public.is_staff())
  );
drop policy if exists answers_staff_delete on public.question_answers;
create policy answers_staff_delete on public.question_answers for delete to authenticated
  using (
    public.is_admin() or exists (
      select 1 from public.questions q
      where q.id = question_id and q.created_by = (select auth.uid()) and public.is_staff())
  );

-- attempts and attempt_answers: students read their own; staff read all.
-- Nobody writes directly. The functions below do the writing.
drop policy if exists attempts_select on public.attempts;
create policy attempts_select on public.attempts for select to authenticated
  using (student_id = (select auth.uid()) or public.is_staff());

drop policy if exists attempt_answers_select on public.attempt_answers;
create policy attempt_answers_select on public.attempt_answers for select to authenticated
  using (
    public.is_staff() or exists (
      select 1 from public.attempts a
      where a.id = attempt_id and a.student_id = (select auth.uid()))
  );

-- courses and lessons: students read published ones; staff manage.
drop policy if exists courses_select on public.courses;
create policy courses_select on public.courses for select to authenticated
  using (published or public.is_staff());
drop policy if exists courses_staff_write on public.courses;
create policy courses_staff_write on public.courses for all to authenticated
  using (public.is_staff()) with check (public.is_staff());

drop policy if exists lessons_select on public.lessons;
create policy lessons_select on public.lessons for select to authenticated
  using (
    public.is_staff() or (published and exists (
      select 1 from public.courses c where c.id = course_id and c.published))
  );
drop policy if exists lessons_staff_write on public.lessons;
create policy lessons_staff_write on public.lessons for all to authenticated
  using (public.is_staff()) with check (public.is_staff());

-- lesson_progress: a student records and reads only their own.
drop policy if exists progress_select on public.lesson_progress;
create policy progress_select on public.lesson_progress for select to authenticated
  using (student_id = (select auth.uid()) or public.is_staff());
drop policy if exists progress_insert on public.lesson_progress;
create policy progress_insert on public.lesson_progress for insert to authenticated
  with check (student_id = (select auth.uid()));
drop policy if exists progress_delete on public.lesson_progress;
create policy progress_delete on public.lesson_progress for delete to authenticated
  using (student_id = (select auth.uid()));

-- course quiz: students read questions of published courses (no answers);
-- answers are staff only.
drop policy if exists quiz_q_select on public.course_quiz_questions;
create policy quiz_q_select on public.course_quiz_questions for select to authenticated
  using (
    public.is_staff() or exists (
      select 1 from public.courses c where c.id = course_id and c.published)
  );
drop policy if exists quiz_q_staff_write on public.course_quiz_questions;
create policy quiz_q_staff_write on public.course_quiz_questions for all to authenticated
  using (public.is_staff()) with check (public.is_staff());
drop policy if exists quiz_a_staff_all on public.course_quiz_answers;
create policy quiz_a_staff_all on public.course_quiz_answers for all to authenticated
  using (public.is_staff()) with check (public.is_staff());

-- certificates: students read their own. Only a function (Task 7) issues them.
drop policy if exists certificates_select on public.certificates;
create policy certificates_select on public.certificates for select to authenticated
  using (student_id = (select auth.uid()) or public.is_staff());

-- Belt and braces: take away table permissions that no policy should ever grant.
revoke all on all tables in schema public from anon;
revoke insert, update, delete, truncate on public.attempts        from authenticated;
revoke insert, update, delete, truncate on public.attempt_answers from authenticated;
revoke insert, update, delete, truncate on public.certificates    from authenticated;

-- ---------------------------------------------------------------------
-- 5. Exam functions (all run with security definer and check auth.uid())
-- ---------------------------------------------------------------------

-- Internal: mark a test and close it. Not callable from the browser.
create or replace function public._finalize_attempt(p_attempt uuid, p_status public.attempt_status)
returns void
language plpgsql security definer set search_path = public
as $$
begin
  update public.attempt_answers aa
     set is_correct = (aa.chosen is not null and aa.chosen = qa.correct)
    from public.question_answers qa
   where aa.attempt_id = p_attempt and qa.question_id = aa.question_id;

  update public.attempts a
     set score = (select count(*) from public.attempt_answers x
                   where x.attempt_id = a.id and x.is_correct),
         total = (select count(*) from public.attempt_answers x where x.attempt_id = a.id),
         status = p_status,
         submitted_at = case when p_status = 'expired'
                             then coalesce(a.expires_at, now()) else now() end
   where a.id = p_attempt and a.status = 'in_progress';
end;
$$;

-- Internal: the signed-in, active user's id, or an error.
create or replace function public._require_user()
returns uuid
language plpgsql stable security definer set search_path = public
as $$
declare v_uid uuid := auth.uid();
begin
  if v_uid is null then
    raise exception 'Please sign in first.' using errcode = '28000';
  end if;
  if not exists (select 1 from public.profiles where id = v_uid and active) then
    raise exception 'This account is not active.' using errcode = '42501';
  end if;
  return v_uid;
end;
$$;

-- Start a test. Returns the new attempt id.
create or replace function public.start_attempt(
  p_exam public.exam_type,
  p_mode public.attempt_mode,
  p_subject_ids integer[],
  p_question_count integer,
  p_duration_minutes integer default null
)
returns uuid
language plpgsql security definer set search_path = public
as $$
#variable_conflict use_column
declare
  v_uid      uuid := public._require_user();
  v_subjects integer[];
  v_attempt  uuid;
  v_n        integer;
  v_base     integer;
  v_extra    integer;
  v_idx      integer := 0;
  v_take     integer;
  v_pos      integer := 0;
  v_picked   integer;
  v_sid      integer;
  r          record;
begin
  if p_question_count is null or p_question_count not between 1 and 200 then
    raise exception 'Choose between 1 and 200 questions.';
  end if;
  if p_mode = 'mock' and (p_duration_minutes is null or p_duration_minutes not between 1 and 300) then
    raise exception 'A mock test needs a time limit between 1 and 300 minutes.';
  end if;
  if p_duration_minutes is not null and p_duration_minutes not between 1 and 300 then
    raise exception 'The time limit must be between 1 and 300 minutes.';
  end if;

  -- Subjects: remove duplicates but keep the order chosen.
  select coalesce(array_agg(s order by first_pos), '{}')
    into v_subjects
    from (select t.s, min(t.ord) as first_pos
            from unnest(coalesce(p_subject_ids, '{}')) with ordinality as t(s, ord)
           group by t.s) d;
  v_n := coalesce(array_length(v_subjects, 1), 0);
  if v_n = 0 then
    raise exception 'Choose at least one subject.';
  end if;
  if (select count(*) from public.subjects
       where id = any (v_subjects) and p_exam = any (exams)) <> v_n then
    raise exception 'One of those subjects is not available for this exam.';
  end if;

  -- Close any test whose time has run out, then allow only one open test.
  for r in select id from public.attempts
            where student_id = v_uid and status = 'in_progress'
              and expires_at is not null and expires_at < now()
  loop
    perform public._finalize_attempt(r.id, 'expired');
  end loop;
  if exists (select 1 from public.attempts
              where student_id = v_uid and status = 'in_progress') then
    raise exception 'You already have a test in progress. Finish it first.';
  end if;

  insert into public.attempts (student_id, exam, mode, subject_ids, duration_minutes, expires_at)
  values (v_uid, p_exam, p_mode, v_subjects::smallint[], p_duration_minutes,
          case when p_duration_minutes is null then null
               else now() + make_interval(mins => p_duration_minutes) end)
  returning id into v_attempt;

  -- Share the questions across the subjects as evenly as possible.
  v_base  := p_question_count / v_n;
  v_extra := p_question_count % v_n;
  foreach v_sid in array v_subjects loop
    v_idx  := v_idx + 1;
    v_take := v_base + case when v_idx <= v_extra then 1 else 0 end;
    continue when v_take = 0;
    insert into public.attempt_answers (attempt_id, question_id, position)
    select v_attempt, q.id, v_pos + row_number() over (order by random())
      from (select id from public.questions
             where exam = p_exam and status = 'published' and subject_id = v_sid
             order by random() limit v_take) q;
    get diagnostics v_picked = row_count;
    v_pos := v_pos + v_picked;
  end loop;

  if v_pos = 0 then
    raise exception 'There are no questions for that choice yet.';
  end if;

  update public.attempts set total = v_pos where id = v_attempt;
  return v_attempt;
end;
$$;

-- The caller's open test, if any, so the portal can resume it.
create or replace function public.get_active_attempt()
returns uuid
language plpgsql security definer set search_path = public
as $$
declare
  v_uid uuid := public._require_user();
  r     record;
begin
  for r in select id from public.attempts
            where student_id = v_uid and status = 'in_progress'
              and expires_at is not null and expires_at < now()
  loop
    perform public._finalize_attempt(r.id, 'expired');
  end loop;
  return (select id from public.attempts
           where student_id = v_uid and status = 'in_progress'
           order by started_at desc limit 1);
end;
$$;

-- Status, server time and counts. The timer must use server_time, not the phone clock.
create or replace function public.get_attempt_state(p_attempt uuid)
returns jsonb
language plpgsql security definer set search_path = public
as $$
#variable_conflict use_column
declare
  v_uid uuid := public._require_user();
  a     public.attempts%rowtype;
begin
  select * into a from public.attempts where id = p_attempt and student_id = v_uid;
  if not found then raise exception 'That test was not found.'; end if;
  if a.status = 'in_progress' and a.expires_at is not null and a.expires_at < now() then
    perform public._finalize_attempt(p_attempt, 'expired');
    select * into a from public.attempts where id = p_attempt;
  end if;
  return jsonb_build_object(
    'status', a.status, 'exam', a.exam, 'mode', a.mode,
    'started_at', a.started_at, 'expires_at', a.expires_at,
    'server_time', now(), 'total', a.total, 'score', a.score,
    'answered', (select count(*) from public.attempt_answers x
                  where x.attempt_id = a.id and x.chosen is not null),
    'tab_leaves', a.tab_leaves);
end;
$$;

-- The questions for an open test. Never includes the correct answers.
create or replace function public.get_attempt_questions(p_attempt uuid)
returns table (
  pos integer, qid uuid, subject text, topic text, question_text text,
  option_a text, option_b text, option_c text, option_d text,
  chosen text, flagged boolean
)
language plpgsql security definer set search_path = public
as $$
#variable_conflict use_column
declare
  v_uid uuid := public._require_user();
  a     public.attempts%rowtype;
begin
  select * into a from public.attempts where id = p_attempt and student_id = v_uid;
  if not found then raise exception 'That test was not found.'; end if;
  if a.status = 'in_progress' and a.expires_at is not null and a.expires_at < now() then
    perform public._finalize_attempt(p_attempt, 'expired');
    return;
  end if;
  if a.status <> 'in_progress' then
    return;
  end if;
  return query
    select aa.position, q.id, s.name, q.topic, q.question_text,
           q.option_a, q.option_b, q.option_c, q.option_d, aa.chosen, aa.flagged
      from public.attempt_answers aa
      join public.questions q on q.id = aa.question_id
      join public.subjects  s on s.id = q.subject_id
     where aa.attempt_id = p_attempt
     order by aa.position;
end;
$$;

-- Save one answer. Returns 'saved', or 'ended' if the test is already over.
-- Passing p_chosen = null clears the answer. Passing p_flagged = null keeps the flag.
create or replace function public.save_answer(
  p_attempt uuid, p_question uuid, p_chosen text, p_flagged boolean default null
)
returns text
language plpgsql security definer set search_path = public
as $$
#variable_conflict use_column
declare
  v_uid    uuid := public._require_user();
  v_chosen text := lower(nullif(trim(p_chosen), ''));
  a        public.attempts%rowtype;
begin
  if v_chosen is not null and v_chosen not in ('a', 'b', 'c', 'd') then
    raise exception 'Choose A, B, C or D.';
  end if;
  select * into a from public.attempts
   where id = p_attempt and student_id = v_uid for update;
  if not found then raise exception 'That test was not found.'; end if;
  if a.status <> 'in_progress' then return 'ended'; end if;
  -- Five seconds of grace so a slow connection does not lose the last answer.
  if a.expires_at is not null and a.expires_at + interval '5 seconds' < now() then
    perform public._finalize_attempt(p_attempt, 'expired');
    return 'ended';
  end if;
  update public.attempt_answers
     set chosen      = v_chosen,
         flagged     = coalesce(p_flagged, flagged),
         answered_at = case when v_chosen is null then null else now() end
   where attempt_id = p_attempt and question_id = p_question;
  if not found then raise exception 'That question is not part of this test.'; end if;
  return 'saved';
end;
$$;

-- Count a tab leave (used by the exam screen's gentle warning).
create or replace function public.record_tab_leave(p_attempt uuid)
returns void
language plpgsql security definer set search_path = public
as $$
declare v_uid uuid := public._require_user();
begin
  update public.attempts set tab_leaves = tab_leaves + 1
   where id = p_attempt and student_id = v_uid and status = 'in_progress';
end;
$$;

-- Submit and mark on the server. Safe to call twice.
create or replace function public.submit_attempt(p_attempt uuid)
returns jsonb
language plpgsql security definer set search_path = public
as $$
#variable_conflict use_column
declare
  v_uid uuid := public._require_user();
  a     public.attempts%rowtype;
begin
  select * into a from public.attempts
   where id = p_attempt and student_id = v_uid for update;
  if not found then raise exception 'That test was not found.'; end if;
  if a.status = 'in_progress' then
    perform public._finalize_attempt(
      p_attempt,
      case when a.expires_at is not null and a.expires_at + interval '5 seconds' < now()
           then 'expired'::public.attempt_status else 'submitted'::public.attempt_status end);
    select * into a from public.attempts where id = p_attempt;
  end if;
  return jsonb_build_object('status', a.status, 'score', a.score, 'total', a.total,
                            'submitted_at', a.submitted_at);
end;
$$;

-- The marked test with the right answers. Only after the test has ended.
create or replace function public.get_attempt_review(p_attempt uuid)
returns table (
  pos integer, qid uuid, subject text, topic text, question_text text,
  option_a text, option_b text, option_c text, option_d text,
  chosen text, correct text, is_correct boolean, flagged boolean, explanation text
)
language plpgsql security definer set search_path = public
as $$
#variable_conflict use_column
declare
  v_uid uuid := public._require_user();
  a     public.attempts%rowtype;
begin
  select * into a from public.attempts
   where id = p_attempt and (student_id = v_uid or public.is_staff());
  if not found then raise exception 'That test was not found.'; end if;
  if a.status = 'in_progress' and a.expires_at is not null and a.expires_at < now() then
    perform public._finalize_attempt(p_attempt, 'expired');
    select * into a from public.attempts where id = p_attempt;
  end if;
  if a.status = 'in_progress' then
    raise exception 'Submit the test to see the answers.';
  end if;
  return query
    select aa.position, q.id, s.name, q.topic, q.question_text,
           q.option_a, q.option_b, q.option_c, q.option_d,
           aa.chosen, qa.correct, aa.is_correct, aa.flagged, qa.explanation
      from public.attempt_answers aa
      join public.questions q on q.id = aa.question_id
      join public.subjects  s on s.id = q.subject_id
      left join public.question_answers qa on qa.question_id = q.id
     where aa.attempt_id = p_attempt
     order by aa.position;
end;
$$;

-- After the student changes the first password. The only way to clear the flag.
create or replace function public.mark_password_changed()
returns void
language plpgsql security definer set search_path = public
as $$
declare v_uid uuid := public._require_user();
begin
  update public.profiles set must_change_password = false where id = v_uid;
end;
$$;

-- Who may call what. Nothing here is open to the public (signed-out) role.
revoke all on function public._finalize_attempt(uuid, public.attempt_status) from public, anon, authenticated;
revoke all on function public._require_user() from public, anon, authenticated;
revoke all on function public.is_admin() from public, anon;
revoke all on function public.is_staff() from public, anon;
revoke all on function public.start_attempt(public.exam_type, public.attempt_mode, integer[], integer, integer) from public, anon;
revoke all on function public.get_active_attempt() from public, anon;
revoke all on function public.get_attempt_state(uuid) from public, anon;
revoke all on function public.get_attempt_questions(uuid) from public, anon;
revoke all on function public.save_answer(uuid, uuid, text, boolean) from public, anon;
revoke all on function public.record_tab_leave(uuid) from public, anon;
revoke all on function public.submit_attempt(uuid) from public, anon;
revoke all on function public.get_attempt_review(uuid) from public, anon;
revoke all on function public.mark_password_changed() from public, anon;

grant execute on function public.is_admin() to authenticated;
grant execute on function public.is_staff() to authenticated;
grant execute on function public.start_attempt(public.exam_type, public.attempt_mode, integer[], integer, integer) to authenticated;
grant execute on function public.get_active_attempt() to authenticated;
grant execute on function public.get_attempt_state(uuid) to authenticated;
grant execute on function public.get_attempt_questions(uuid) to authenticated;
grant execute on function public.save_answer(uuid, uuid, text, boolean) to authenticated;
grant execute on function public.record_tab_leave(uuid) to authenticated;
grant execute on function public.submit_attempt(uuid) to authenticated;
grant execute on function public.get_attempt_review(uuid) to authenticated;
grant execute on function public.mark_password_changed() to authenticated;

-- ---------------------------------------------------------------------
-- 6. Starter data
-- ---------------------------------------------------------------------
insert into public.subjects (name, slug, exams) values
  ('English Language', 'english',          '{waec,neco,jamb}'),
  ('Mathematics',      'mathematics',      '{waec,neco,jamb}'),
  ('Biology',          'biology',          '{waec,neco,jamb}'),
  ('Physics',          'physics',          '{waec,neco,jamb}'),
  ('Chemistry',        'chemistry',        '{waec,neco,jamb}'),
  ('Computer Studies', 'computer-studies', '{waec,neco}')
on conflict (slug) do nothing;

-- Ten test questions. Every one starts with [SAMPLE] so they are easy to find
-- and delete before real students begin (see supabase/README.md).
insert into public.questions (id, exam, subject_id, topic, question_text, option_a, option_b, option_c, option_d, difficulty, status)
values
 ('00000000-0000-4000-8000-000000000001', 'waec', (select id from public.subjects where slug = 'english'), 'Vocabulary',
  '[SAMPLE] Choose the word that is opposite in meaning to "generous".', 'Kind', 'Stingy', 'Wealthy', 'Careful', 'easy', 'published'),
 ('00000000-0000-4000-8000-000000000002', 'jamb', (select id from public.subjects where slug = 'english'), 'Concord',
  '[SAMPLE] Choose the correct option: She ___ to school every day.', 'go', 'goes', 'going', 'gone', 'easy', 'published'),
 ('00000000-0000-4000-8000-000000000003', 'waec', (select id from public.subjects where slug = 'mathematics'), 'Algebra',
  '[SAMPLE] Simplify 3(x + 4) - 2x.', 'x + 12', '5x + 12', 'x + 4', '5x + 4', 'easy', 'published'),
 ('00000000-0000-4000-8000-000000000004', 'neco', (select id from public.subjects where slug = 'mathematics'), 'Percentages',
  '[SAMPLE] What is 25% of 240?', '40', '50', '60', '80', 'easy', 'published'),
 ('00000000-0000-4000-8000-000000000005', 'jamb', (select id from public.subjects where slug = 'mathematics'), 'Linear equations',
  '[SAMPLE] If 2x + 6 = 14, find x.', '2', '3', '4', '5', 'easy', 'published'),
 ('00000000-0000-4000-8000-000000000006', 'waec', (select id from public.subjects where slug = 'biology'), 'Cell biology',
  '[SAMPLE] Which part of a plant cell is the site of photosynthesis?', 'Mitochondrion', 'Chloroplast', 'Nucleus', 'Ribosome', 'easy', 'published'),
 ('00000000-0000-4000-8000-000000000007', 'jamb', (select id from public.subjects where slug = 'biology'), 'Cell biology',
  '[SAMPLE] The basic unit of life is the', 'tissue', 'organ', 'cell', 'organism', 'easy', 'published'),
 ('00000000-0000-4000-8000-000000000008', 'neco', (select id from public.subjects where slug = 'physics'), 'Forces',
  '[SAMPLE] The SI unit of force is the', 'joule', 'watt', 'newton', 'pascal', 'easy', 'published'),
 ('00000000-0000-4000-8000-000000000009', 'waec', (select id from public.subjects where slug = 'chemistry'), 'Atoms and symbols',
  '[SAMPLE] What is the chemical symbol for sodium?', 'S', 'So', 'Na', 'N', 'easy', 'published'),
 ('00000000-0000-4000-8000-000000000010', 'waec', (select id from public.subjects where slug = 'computer-studies'), 'Hardware',
  '[SAMPLE] Which of these is an input device?', 'Monitor', 'Printer', 'Keyboard', 'Speaker', 'easy', 'published')
on conflict (id) do nothing;

insert into public.question_answers (question_id, correct, explanation) values
 ('00000000-0000-4000-8000-000000000001', 'b', 'Stingy means unwilling to give, the opposite of generous.'),
 ('00000000-0000-4000-8000-000000000002', 'b', 'A singular subject (she) takes the verb with -s: goes.'),
 ('00000000-0000-4000-8000-000000000003', 'a', '3(x + 4) = 3x + 12. Then 3x + 12 - 2x = x + 12.'),
 ('00000000-0000-4000-8000-000000000004', 'c', '25% is one quarter. 240 divided by 4 is 60.'),
 ('00000000-0000-4000-8000-000000000005', 'c', 'Subtract 6: 2x = 8. Divide by 2: x = 4.'),
 ('00000000-0000-4000-8000-000000000006', 'b', 'Chloroplasts contain chlorophyll, where photosynthesis happens.'),
 ('00000000-0000-4000-8000-000000000007', 'c', 'All living things are made of one or more cells.'),
 ('00000000-0000-4000-8000-000000000008', 'c', 'Force is measured in newtons (N).'),
 ('00000000-0000-4000-8000-000000000009', 'c', 'Sodium comes from the Latin name natrium, so its symbol is Na.'),
 ('00000000-0000-4000-8000-000000000010', 'c', 'A keyboard sends data into the computer, so it is an input device.')
on conflict (question_id) do nothing;
