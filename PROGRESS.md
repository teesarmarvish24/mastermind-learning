# Progress

## Where things stand

Work is on the local branch `build/mastermind-solutions`. Pushed for preview only; `main` is untouched.

| Step | State |
|---|---|
| Upgrade: Next.js 14.2.5 to 16.5.3, React 19 | Done |
| 1. Routes, redirects, shared menu and footer | Done |
| 2. Solutions landing page at `/` | Second design built, waiting for the owner's reaction |
| 3. ScaleUp placeholder | Full page with a form, saved to `contact_messages` until the leads table exists (step 4) |
| 5. Learning | Tutorials section done: join link, courses, lessons, files, videos. Enquiry form and emailed invites wait for step 4 |
| 4, 6 to 10 | Not started |

## Next action

Get the owner's reaction to the redesign, then bring the tutorial, login and dashboard screens to the same look, then step 4.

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
- Accent is bronze. The spec's hue of 117.5 is olive, so use a hue near 65 to 70.
- Tutoring is both live and self-paced.
- The fashion case study is not confirmed, so it stays a labelled EXAMPLE.

Made during the build:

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
- No owner is set yet. After the owner signs up, set their role in the SQL editor:
  `insert into public.learning_members (user_id, role) select id, 'owner' from auth.users where email = '...' on conflict (user_id) do update set role = 'owner';`
- There is no "forgot password" page. It needs custom SMTP in Supabase.
- Sign-up does not confirm email addresses. Turn that on once SMTP is connected.
- The owner login has no second factor (Launch Shield A5): open.
- Supabase advises tidying `handle_new_user` (search_path and execute rights): step 9.
- The homepage testimonials and the "250+" and "70%" figures on `/learning` are unconfirmed.
- The contact form has not been submitted on the live database since the fix; the database
  rule is covered by a test.
