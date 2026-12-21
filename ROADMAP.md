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
| 2 | Supabase connection and real login (student ID + password, forced first password change, staff sign-in) | Waiting for project URL and anon key. **Until then the whole portal is open with no login (see "Open access" below)** |
| 3 | Student dashboard (`dashboard.html`) | Built with placeholder data. Needs Task 2 to show real data |
| 4 | Exam picker and CBT screen (`exam.html`: setup, timer, navigator, flag, submit, basic result and review) | Built with placeholder questions. Needs Task 2 for server timer, marking and saving |
| 5 | Results and review page (saved results history, review of past tests) | Basic result and review already shown at the end of `exam.html`. A separate saved-results page is not started |
| 6 | Digital skills (`skills.html` course list, `lesson.html` lesson + quiz, sidebar, progress) | Built with 3 sample courses x 4 lessons. Progress is saved in the browser only (localStorage). Needs Task 2 to save to Supabase |
| 7 | Certificates (`certificate.html`: list, locked state, sample preview, earned certificate with editable name, print or save as one A4 landscape page) | Built with placeholder data. The date is today and the code is generated in the browser, so it proves nothing yet. Needs Task 7b |
| 7b | Real certificates: database function issues one per student and course with a stored code; public page to verify a code | Not started (after Task 2) |
| 8 | Admin and teacher area: create students (Edge Function), question bank editor, limit teachers to their own classes | Not started |
| 9 | Speed and polish pass | Done (first round, see "Performance and motion notes"). Still open: a manifest with 512px icon for installing as an app, a Content-Security-Policy once Supabase is connected, and a re-check on the live Vercel site |

## Open access (no login) while Task 2 is pending

By request, every page opens directly with no login: `dashboard.html`, `exam.html`, `skills.html`, `lesson.html`, `certificate.html`. None of them check a session. Everything shown is sample data, and progress and the certificate name are kept in the visitor's own browser.

- The home page "Open portal" buttons (nav and hero) go to `dashboard.html`. The portal section form opens the chosen page; Student ID and password are optional and ignored.
- The switch is `var OPEN_ACCESS = true;` in `assets/js/site.js`.
- **When Task 2 lands:** set `OPEN_ACCESS = false`, change the nav and hero buttons back to "Student login", make the form sign in with Supabase, and add a session check at the top of each portal page that redirects to `index.html#login` when there is none. Remove the "Preview" bars at the same time.
- Do not put anything private on these pages before that.

## Performance and motion notes

Measured on a throttled phone (slow 3G-like network, 4x slower CPU, cold cache), pages went from about 190 KB to about 60 KB (before compression), loading roughly 40% faster, and the dashboard layout-shift score from 0.64 to 0. Keep it that way:

- **Images:** the 148 KB `logo.png` is kept only as the master. Pages use `assets/logo-96.webp` (header, 7 KB), `logo-192.webp` (certificate, dashboard) and `logo-296.webp` (home coin, 28 KB). Always give images `width` and `height`.
- **No layout jumps:** anything filled in by JavaScript must have its space reserved in the HTML or CSS (see the placeholder tiles in `dashboard.html`, and `min-height` on lists in `portal.css`). Check with the layout-shift score, not by eye.
- **Only animate `transform`, `opacity` and `translate`.** Never animate `margin`, `top`, `width` or `height` (the home page floating cards used `margin-top` and were fixed).
- **3D tilt:** `assets/js/motion.js` (about 1 KB). Add `data-tilt="7"` and class `tilt` to a card. For a scene with several layers, put `data-tilt` on the container and use `var(--rx)` and `var(--ry)` in CSS (see `.hero-card` and `.hs-scene`). It switches itself off on touch screens and for visitors who prefer reduced motion. Every new animation needs a `prefers-reduced-motion` off switch.
- **Page transitions:** `@view-transition` in `site.css` fades between pages in browsers that support it. Pages also prefetch on hover through `speculationrules` (Chrome and Edge only; others ignore it).
- **`vercel.json`:** security headers on every page, images cached 1 week, CSS and JS cached 10 minutes (so a fix shows up quickly). It cannot be tested locally; after the next deploy, check the response headers in the browser's network tab. If you replace an image, give it a new file name.
- **`404.html`** is served automatically by Vercel for unknown addresses.
- Copy note: the home page no longer says "Log in" in the headline while login is off. Put login wording back with Task 2.

## Things that must come from the school

- ~~Supabase Project URL and anon (publishable) key~~ Received 21 Dec 2026 and saved in `assets/js/config.js`. The build session's network could not reach Supabase, so the connection and whether `supabase/schema.sql` was run on that project are **not yet verified**.
- ~~Real phone number, email and street address~~ Done on 21 Dec 2026: copied from https://tinuola.sch.ng/ into the home page contact box and admissions section (form fee, open classes, form download link). The school should confirm these are still correct. Not found on that site and still needed: proprietor/principal names, school history, office hours.
- Note: tinuola.sch.ng already has its own student portal (https://tinuola.sch.ng/secondary/students/student_login.php). Decide whether the new portal replaces it or sits beside it before Task 2.
- Real questions written by teachers (WAEC/NECO/JAMB past questions are copyrighted). The 10 `[SAMPLE]` questions must be deleted before real students start.

## How the placeholder screens work

- Sample data lives in `assets/js/portal-data.js` (`window.TIC_DEMO`). Every screen reads from it. In Task 2, replace it with Supabase calls and keep the shape of the data.
- `assets/js/exam.js` contains the demo marking. In the live portal the browser must **never** receive correct answers during a test. Use the functions in `supabase/README.md` (`start_attempt`, `get_attempt_questions`, `save_answer`, `submit_attempt`, `get_attempt_review`) and the server clock for the timer.
- Certificates: `assets/js/certificate.js`. A course is complete when `TIC_SKILLS.doneList(id).length >= lessons.length`. The page address is `certificate.html?c=<course id>` (`&preview=1` shows a watermarked sample). Print layout is in `certificate.css` (`@page` A4 landscape).
- Skills data lives in `assets/js/skills-data.js` (`window.TIC_SKILLS`: courses, lessons, quiz, plus demo progress helpers `doneList`, `markDone`, `find`, `nextIndex`). In Task 2, keep these function names but back them with the `courses`, `lessons` and `lesson_progress` tables. The lesson address is `lesson.html?c=<course id>&n=<lesson number from 1>`; both values are validated before use.
- The sample lessons were written for this demo. Teachers should replace them with the school's real course content.
- Class-name warning: do not reuse generic class names such as `.done`, `.flag`, `.card` outside their screen. Several collided with each other once already.
- The `[hidden]` attribute is forced to `display: none` in `portal.css`; use it to switch screens.

## Next up

1. Get the Supabase URL and anon key, then build Task 2 (login, forced password change, staff sign-in, wiring the screens above to real data, and turning open access off as described above).
2. While waiting: Task 8 (admin and teacher area screens: student list, question bank editor) can be built with placeholder data the same way, or Task 9 (polish and performance pass). Do not use real student data.
3. Gotcha: `portal.css` has `.portal-app section { padding: 0 }`. Any card built on a `<section>` needs a selector that beats it, such as `.portal-app .my-card`. This caused invisible-padding bugs three times.
