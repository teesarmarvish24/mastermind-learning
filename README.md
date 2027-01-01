# Mastermind Solutions

One website for four names: **Mastermind Solutions** (the parent), **Mastermind Learning** (online tutorials with a student portal), **Mastermind ScaleUp** (systems for small businesses) and **Simulation Mastery** (Ansys training, which links to its own learning site).

Built with Next.js, Supabase (accounts, database, files) and Vercel (hosting).

## Pages

| Address | What it is |
|---|---|
| `/`, `/about`, `/contact`, `/privacy`, `/terms` | The parent site |
| `/learning`, `/learning/planner`, `/learning/grades` | Tutorials, study planner, grade calculator |
| `/scaleup`, `/scaleup/check`, `/scaleup/delivery-dates` | ScaleUp, business check, delivery date calculator |
| `/simulation-mastery`, `/simulation-mastery/beam`, `/simulation-mastery/first-layer` | Ansys training, beam and mesh calculators |
| `/login`, `/signup`, `/join/...`, `/dashboard`, `/tutorials` | Student portal |
| `/business/login`, `/business` | Business accounts: diagnosis, to-do list, orders, numbers |
| `/business/manage` | The ScaleUp pages for the owner |
| `/plans/...` | Free, Basic and Premium Pro, and how to ask for one |
| `/tutorials/manage` | The tutor’s pages: courses, lessons, quizzes, classes, announcements, questions, students |

## Set up on a computer

```bash
npm install
cp .env.local.example .env.local   # then fill in the Supabase address and public key
npm run dev
```

Open http://localhost:3000.

## Set up the database

The live project already has all of this. For a new Supabase project, run these in the SQL editor in order: `supabase/schema.sql`, then each file in `supabase/migrations` by number. Never run anything in `supabase/local`: it is only for tests.

To make someone the tutor, they sign up first. Then run this with their email:

```sql
insert into public.learning_members (user_id, role) select id, 'owner' from auth.users where email = '...'
on conflict (user_id) do update set role = 'owner';
```

## Put it online

The site is at https://mastermind-learning.vercel.app. Vercel builds `main` again each time it changes; other branches get a private-to-Google preview address.

1. In Vercel, import this repository and add the settings listed in `.env.local.example`.
2. Once the domain is chosen, set `NEXT_PUBLIC_SITE_URL` to it, such as `https://example.com`. In Supabase, under Authentication, add the same address to the allowed redirect addresses.
3. Enquiry emails need a Resend account with a verified domain. Until `SUPABASE_SERVICE_ROLE_KEY`, `RESEND_API_KEY`, `OWNER_NOTIFY_EMAIL` and `MAIL_FROM` are set, enquiries are saved in the `leads` table and their emails wait in `notifications_outbox`. `CRON_SECRET` lets Vercel send anything left over once a day.

## Checks

```bash
npm run check         # types, lint and unit tests, including who can read what in the database
npm run build
npm run test:e2e      # public pages in Chrome, phone and computer. Build first.
npm run test:portal   # tutor and student journey against a stand-in database on this computer. Run it by itself.
node launch-check.mjs http://localhost:3000   # the outside of a running site
```

## Where things are

- `components/stage`: the 3D object from each logo, and its pause button. `public/brand` holds the logos.
- `components/tools` and `lib/{planner,gpa,capacity,business-check,beam,boundary-layer}.ts`: the free tools and their formulas.
- `lib/leads`: what happens to an enquiry.
- `SECURITY-STATUS.md`: security rules, and the proof for each.
- `PROGRESS.md`: decisions and what is next. `TODO-CLIENT.md`: what the owner still has to answer.
