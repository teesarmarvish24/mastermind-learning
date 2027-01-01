# Progress

## Where things stand

`main` is what Vercel puts live at https://mastermind-learning.vercel.app. Work happens on `build/mastermind-solutions`.

| Step | State |
|---|---|
| Upgrade: Next.js 14.2.5 to 16.5.3, React 19 | Done |
| 1. Routes, redirects, shared menu and footer | Done |
| 2. Solutions landing page at `/` | Done, in the fourth design |
| 3. ScaleUp and Simulation pages | Done as full pages, not placeholders |
| 4. Enquiries | Saved with a reference and sorted. Email sending is written but not connected or tried: no Resend or service role key yet |
| 5. Learning | Done: join links, courses, files, videos, timetable with calendar files, progress, notes, quizzes, questions, announcements, plans (Free, Basic, Premium Pro), plan requests, assessments, time spent. Emailed invites wait for Resend |
| 6. ScaleUp | Done except a real case study. Business check and delivery date calculator added. Business accounts: ten-question diagnosis, to-do list, orders, numbers, advice |
| 7. Simulation Mastery | Done. Synced with the ANSYS-TUTORIAL-LMS repo and taken into this app. Beam and first mesh layer calculators added |
| 8. Design pass | Real logos, serif type, and a 3D object from each logo. Waiting for the owner’s view |
| 9. Security pass | Done. Results and what is left for the owner: `SECURITY-STATUS.md` |
| 10. Handover | Done |

## Next action

Nothing until the owner has a domain (on hold for about two months from 2027-01-01, for cost). Then: set `NEXT_PUBLIC_SITE_URL`, connect Resend, turn on email confirmation, and set `CONTACT_EMAIL`. Prices and the WhatsApp link can come at any time.

## Decisions

Confirmed by the owner:

- Same repo and same Supabase project (`xvrnnmyappgmfaoanodf`).
- Upgrade to Next.js 16 before building.
- Learning has two sections: Tutorials, and "How to Really Learn and Become an A-Grade
  Student" (PERRIO), which is coming soon. Open it with `PERRIO.open` in `lib/site-config.ts`.
- Tutorials are for enrolled students. They join by private link now, and by emailed
  link once Resend is connected. Under 30 students.
- The owner can create courses and upload materials at `/tutorials/manage`.
- No admin dashboard for enquiries at launch: email alerts plus the Supabase table. This settles
  the conflict between `CLAUDE.md` step 4 and Document 2.
- ScaleUp enquiries email both the owner and the visitor. Visitor email needs a
  domain verified in Resend.
- Colours come from the owner's logos: navy `#030B20`, white and orange `#F0592A`. This replaces the bronze accent.
- Learning is for university students in 300, 400 and 500 level only. Secondary school is a later phase.
- Each part of the site shows its own logo (`public/brand`, traced from the owner's files).
- Tutoring is both live and self-paced.
- The fashion case study is not confirmed, so it stays a labelled EXAMPLE.

- Tutor account: the address the owner gave in chat. Never grant the role by email in code: sign-up does not confirm addresses.
- Three plans for students and businesses. Free is blocked from videos and from anything marked higher. The ten-question diagnosis is open to every plan.

- No domain yet: the site runs on Vercel’s free address and email sending waits.

Made during the build:

- The footer and contact page no longer show hello@mastermindlearning.com or the social links: the owner does not have that domain and has not confirmed the accounts. Set them in `lib/site-config.ts`.
- Enquiry limit for each visitor is kept in the server’s memory instead of Upstash, which needs another account. The database limits back it up.
- Migration 012 removes unused database rights. See “Known problems” for whether it is applied.

- Plans (migrations 009 to 011): a person has one plan for tutorials and another for Ansys. Anyone with an account is on Free. There is no payment provider and no price yet, so people ask for a plan and the owner approves it at `/tutorials/manage` after payment. Locked lessons show their title and plan only; the database never returns their notes, files or video address.
- The Ansys site’s modules, requests, assessments (timed, mixed marking, one paper each), watch time and WhatsApp link (`ANSYS_WHATSAPP_GROUP_URL`) are in this app. Its students and recordings are not moved. Its “50+ hours” claim is left out until confirmed.
- ScaleUp staff (the same owner account) see diagnoses and to-do lists at `/business/manage`, and can ask the ten questions for a business. They cannot see orders.
- Interview scoring is ours (`lib/diagnosis.ts`): 0 to 2 points for each of nine questions; the tenth names the limit.
- The page-change stroke used to swallow quick second clicks. Now the last click wins.

- Fourth design (2027-01-01) replaces the thin-line backgrounds and the sans headings. EB Garamond and Nunito Sans. Each logo's symbol is a 3D object (`components/stage`, three.js, loaded after the page): the M, a book, stairs, and a truss solved by `lib/truss.ts`. They pause from the footer, stay still for reduced motion, and fall back to `public/stills` without 3D. One slanted orange stroke is used for page changes, buttons and rows. Added site search, a start guide, an order reader and a sample quiz.

- Third design (2027-01-01): photos, plain wording and a moving background (`components/backdrop`), approved for the homepage and carried to all pages. It rests for reduced motion, can be paused in the footer, and stops when the tab is hidden. This replaces the two earlier designs described below; `components/scenes`, `components/live`, `Magnetic` and `Story` are gone.
- Enquiries go in through the database function `submit_lead`, because there is no service role key. It limits each address to 5 an hour and the whole site to 200 an hour. Queued emails hold only the kind of email, so nobody can queue their own text.
- Migrations 004, 005 and 008 are applied to the live project. 009, 010 and 011 were applied on 2027-01-01 with the owner’s approval. 006 and 007 are kept free for Document 2.
- Students never receive quiz answers before marking: the column cannot be read, and the database does the marking.
- `npm run test:portal` uses a stand-in database (`e2e-portal/local-supabase.mjs`). It does not cover file uploads or real email.
- The content security policy allows inline scripts, because Next.js needs them without per-request nonces.

- Second design (2027-01-01), after the owner rejected the first two: light pages, Schibsted Grotesk headings, one bronze accent (`#9F5116`), and a picture for each section that plays when reached (`components/scenes`). Pictures show their finished state without scripts.
- From the playbook: `Magnetic`, `Story` and `SmoothScroll`, the `rise` scroll effect, unequal card grid, fluid type, and shared-picture page transitions.
- The owner rejected the second design too ("AI slop"). Homepage is now photo-led and plain: no drawings, slogans or effects. Other pages keep the old look until the owner approves the homepage.
- Owner prefers short, plain messages and wording.
- Hands-on pieces are in `components/live`, using real formulas from `lib/mechanics.ts`.
- Sections are never hidden until a script runs. The old scroll fade left most of Learning, Simulation and About blank.
- The testimonials, "250+" and "70%" were removed until the owner confirms them.

- `/login`, `/signup`, `/dashboard` and `/modules/*` keep their addresses.
- The working Ansys page moved to `/simulation-mastery` as it was, rather than being
  replaced by a placeholder.
- Long videos are added as YouTube, Vimeo or Google Drive links. Uploads stop at 50 MB a
  file, the limit of Supabase's free plan.
- Migrations 002 and 003 are applied to the live project. 004 onwards follow Document 2.
- Leads will be written by the server only. Document 2's "anyone can insert" policy
  would let a visitor skip the rate limit and set `status`, which Launch Shield I2 forbids.
- Alerts will be sent on submission, with the cron job as a retry, because Vercel's
  free plan only runs cron jobs daily.

## Known problems

- The Supabase project was paused until 2026-12-31 and held no users. The enrolled students
  never had accounts; they will be added by join link.
- Until 2027-01-01 the app had no rights on its own tables, so the live contact form and
  progress saving always failed. Migration 002 fixed that.
- The tutor account was set on 2027-01-01. To add another, set the role by hand in the SQL editor, never by email in code.
- `/forgot-password` works, but Supabase only sends a few emails an hour until custom SMTP is connected.
- Sign-up does not confirm email addresses. Turn that on once SMTP is connected.
- The owner login has no second factor (Launch Shield A5): open.
- Migration 012 is written and tested but not yet applied to the live project.
- No enquiry has been sent through the live database yet. The same path is tested on the stand-in.
- Until email is connected, nobody is alerted to a new enquiry. The owner must look in the `leads` table in Supabase.
