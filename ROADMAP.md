# Tinuola Student Portal: roadmap and handoff

Read this first if you are picking the project up. Update the status column and the "Next up" section at the end of every working session, then commit and push.

## How the project is built

- Plain static site: HTML, CSS and JavaScript. **No build step, no framework.** Hosted on Vercel at https://tinuola.vercel.app.
- Shared styles live in `assets/css/site.css`, shared behaviour in `assets/js/site.js`. Every new page links both.
- Database and security: Supabase (see `supabase/README.md`). The browser only ever uses the public project URL and anon key. Never commit a `service_role` key.
- Brand: green `#0f3d26`, gold `#f5cf12`, Georgia headings, system-ui body text. Colours are CSS variables at the top of `site.css`.

## Rules for every page

1. **Fast first.** No large libraries. 3D motion is done with CSS transforms and `perspective` only (GPU friendly). Images get `width` and `height`. Scripts use `defer`. Target: page usable in under 2 seconds on a mid-range phone on 3G/4G.
2. **Responsive.** Design for a 360px phone first, then widen. Test at 360, 768 and 1280.
3. **Respect `prefers-reduced-motion`.** Every animation needs an off switch (see the end of `site.css`).
4. **Accessible.** Labels on inputs, visible focus, 44px tap targets, real buttons and links.
5. **Small steps.** One feature per commit, message starting with the task number, for example `Task 2: student login page`.

## Task list

| # | Task | Status |
| --- | --- | --- |
| 1 | Supabase schema, security rules, setup guide | Done |
| 1b | Split inline CSS/JS into shared files (`assets/css`, `assets/js`) | Done |
| 2 | Supabase connection and real login (student ID + password, forced first password change, staff sign-in) | Waiting for project URL and anon key |
| 3 | Student dashboard (greeting, open test to resume, recent scores, courses) | Not started |
| 4 | Exam picker and CBT screen (timer from server clock, question navigator, flag, tab-leave warning) | Not started |
| 5 | Results and review page (score, per-subject breakdown, right answers and explanations) | Not started |
| 6 | Digital skills: course list, lesson pages, lesson quizzes, progress | Not started |
| 7 | Certificates (issued by a database function, printable page with a code) | Not started |
| 8 | Admin and teacher area: create students (Edge Function), question bank editor, limit teachers to their own classes | Not started |
| 9 | Polish: motion pass, performance check, SEO and link previews for new pages, 404 page | Not started |

## Things that must come from the school

- Supabase **Project URL** and **anon (publishable) key** (README Step 6). Needed before Task 2.
- Real phone number, email and street address for the contact section on the home page.
- Real questions written by teachers (WAEC/NECO/JAMB past questions are copyrighted). The 10 `[SAMPLE]` questions must be deleted before real students start.

## Next up

1. Get the Supabase URL and anon key, then build Task 2.
2. While waiting: Task 3 and Task 4 screens can be designed with placeholder data.
