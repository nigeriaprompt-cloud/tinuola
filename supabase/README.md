# Tinuola Student Portal: database setup

This folder holds the database for the portal. You set it up once, in about 15 minutes, using the Supabase website. You do not need to install anything.

## What you need

- An email address for the Supabase account
- A browser
- About 15 minutes

## Step 1: Create the Supabase project

1. Go to https://supabase.com and sign up (the free plan is enough to start).
2. Click **New project**.
3. Name it `tinuola-portal`.
4. Choose a **database password**. Use the generator and **save the password somewhere safe**. You will not need it every day, but you cannot see it again.
5. Choose the **region closest to Nigeria**. South Africa (Cape Town) is best if it is offered. If not, choose Europe (London).
6. Click **Create new project** and wait about two minutes until it is ready.

## Step 2: Run the schema

1. In the left menu, click **SQL Editor**, then **New query**.
2. Open `supabase/schema.sql` in this repo on GitHub, click **Raw**, select everything and copy it.
3. Paste it into the SQL Editor and click **Run**.
4. You should see **Success. No rows returned.** Some notices about things "skipping" are normal.

It is safe to run the file again later. It never deletes your data.

## Step 3: Check it worked

Paste this in a new query and run it:

```sql
select
  (select count(*) from public.subjects)   as subjects,        -- expect 6
  (select count(*) from public.questions)  as sample_questions, -- expect 10
  (select count(*) from pg_class
    where relnamespace = 'public'::regnamespace
      and relkind = 'r' and relrowsecurity) as tables_with_rls; -- expect 12
```

You should see `6`, `10` and `12`. If the last number is lower than 12, tell me.

## Step 4: Turn off public sign-up

Students never create their own accounts. The school office creates them.

1. Go to **Authentication**, then **Sign In / Providers** (the wording may differ a little).
2. Turn **off** "Allow new users to sign up".
3. Open the **Email** provider and turn **off** "Confirm email". Student accounts use made-up addresses, so no confirmation email can be delivered.

## Step 5: Create the first admin (you)

1. Go to **Authentication**, then **Users**, then **Add user**, then **Create new user**.
2. Enter your real email address and a strong password. Tick **Auto Confirm User**. Click **Create user**.
3. Click the new user and copy its **User UID** (a long code like `3f2a...`).
4. Go back to **SQL Editor** and run this, with your own UID and name:

```sql
insert into public.profiles (id, full_name, role, must_change_password)
values ('PASTE-YOUR-USER-UID-HERE', 'Your Name', 'admin', false);
```

You can now sign in as an admin. The sign-in page for staff is built in Task 2.

## Step 6: Send me the project keys

1. Go to **Project Settings**, then **API** (or **API Keys**).
2. Copy the **Project URL**.
3. Copy the **anon public key** (newer projects may call it the **publishable key**).

Send me both. They are meant to be public, because the database rules protect the data.

> **Never send or share the `service_role` key** (or any key marked "secret"). It bypasses all security. It only ever goes into Edge Function secrets, which I will walk you through in Task 2.

## Before real students start: remove the sample questions

Ten test questions are included. Every one begins with `[SAMPLE]`. To delete them, run:

```sql
delete from public.questions where question_text like '[SAMPLE]%';
```

Their answers are deleted with them.

## How the security works

| Who | What they can do |
| --- | --- |
| Signed-out visitor | Nothing. |
| Student | Read their own profile, tests, scores and certificates. Take tests and mark lessons complete. |
| Teacher | Everything a student can, plus read all students and tests, add questions and answers, edit their own questions, and manage courses. |
| Admin | Everything, including all profiles and any question. |

Three rules protect the exams:

1. **Correct answers are in a separate table** (`question_answers`) that students cannot read at all.
2. **Students cannot read the question table.** They receive questions only through `get_attempt_questions`, which never includes answers.
3. **Marking happens on the server.** `submit_attempt` does the marking. `get_attempt_review` shows answers only after the test has ended. The timer uses the server clock, and answers saved after the deadline (plus 5 seconds of grace for slow networks) are refused.

## The functions the portal will call

| Function | What it does |
| --- | --- |
| `start_attempt(exam, mode, subject_ids, question_count, duration_minutes)` | Picks random published questions, shared evenly across the chosen subjects, and starts a test. A mock test needs a time limit. Only one open test at a time. |
| `get_active_attempt()` | The open test, if any, so a refreshed page can resume. |
| `get_attempt_state(attempt)` | Status, server time, deadline and counts. |
| `get_attempt_questions(attempt)` | The questions, without answers. |
| `save_answer(attempt, question, chosen, flagged)` | Saves one answer. Returns `saved` or `ended`. |
| `record_tab_leave(attempt)` | Counts a tab leave. |
| `submit_attempt(attempt)` | Marks the test. Safe to call twice. |
| `get_attempt_review(attempt)` | Right answers and explanations, after the test has ended. |
| `mark_password_changed()` | Clears the "change your password" flag after a student sets a new one. |

## Good to know

- **Computer Studies** is set up for WAEC and NECO only, because JAMB UTME does not offer it. To change that, run: `update public.subjects set exams = '{waec,neco,jamb}' where slug = 'computer-studies';`
- **Question copyright:** WAEC, NECO and JAMB past questions are copyrighted. Load questions your teachers write or that you have permission to use.
- **Teachers see all students for now.** Task 8 adds the rule that limits each teacher to their own classes.
