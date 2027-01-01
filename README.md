# Mastermind Solutions

Three organisations and their parent, in one codebase: **Mastermind Solutions** (the parent), **Mastermind Learning** (online tutorials), **Mastermind ScaleUp** (growth support for small businesses) and **Mastermind Simulation Mastery** (Ansys training). Each of the three has its own menu, colours, log-in, account and admin pages, and shows nothing of the others except one line in the footer.

Built with Next.js, Supabase (accounts, database, files) and Vercel (hosting).

## Pages

Every organisation uses the same pattern. `<org>` is `learning`, `scaleup` or `simulation-mastery`.

| Address | What it is |
|---|---|
| `/`, `/about`, `/privacy`, `/terms` | The parent site |
| `/<org>` | Home page, with its own enquiry form |
| `/<org>/login`, `signup`, `forgot-password`, `reset-password` | Its log-in pages |
| `/<org>/portal` | The account. Learning and Simulation: courses, lessons, classes, assessments. ScaleUp: growth stage, diagnosis, questions, meetings |
| `/<org>/manage` | Admin pages, for the owner only |
| `/<org>/plans`, `privacy`, `terms` | Plans and legal pages |
| `/learning/join/...`, `/simulation-mastery/join/...` | Private join links |
| `/learning/planner`, `flashcards`, `grades` | Free tools |
| `/scaleup/delivery-dates`, `price`, `invoice` | Free tools |
| `/simulation-mastery/beam`, `first-layer`, `mesh-check` | Free tools |
| `/admin` | For the owner: what is waiting in each organisation, and general enquiries |

Old addresses (`/login`, `/tutorials`, `/business` and others) move to the new ones in `next.config.js`.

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
3. Connect email, below.

## Connect email (Gmail)

Until this is done, everything is saved and no email is sent. `/admin` says which.

1. In your Google account, open Security and turn on 2-Step Verification.
2. Open https://myaccount.google.com/apppasswords, name it "Mastermind website" and copy the 16 letters. Treat them like a password.
3. In Vercel, open the project, Settings, Environment Variables. Add `MAIL_USER` (the Gmail address), `MAIL_PASSWORD` (the 16 letters), `SUPABASE_SERVICE_ROLE_KEY` (Supabase, Project Settings, API keys) and `CRON_SECRET` (any long random text). Then redeploy.
4. For password-reset emails, open Supabase, Authentication, Emails, SMTP settings. Host `smtp.gmail.com`, port `465`, and the same address and 16 letters.
5. In Supabase, Authentication, URL Configuration, add `https://mastermind-learning.vercel.app/**` to the redirect addresses.

Gmail allows about 500 emails a day.

## Checks

```bash
npm run check         # types, lint and unit tests, including who can read what in the database
npm run build
npm run test:e2e      # public pages in Chrome, phone and computer. Build first.
npm run test:portal   # tutor and student journey against a stand-in database on this computer. Run it by itself.
node launch-check.mjs http://localhost:3000   # the outside of a running site
```

## Where things are

- `lib/sites.ts`: the four organisations: names, menus and addresses. Start here.
- `app/[site]`: pages that Learning and Simulation Mastery share (ScaleUp uses its log-in, plans and legal pages). `app/learning`, `app/scaleup`, `app/simulation-mastery`: what only one of them has.
- `app/globals.css`: each organisation’s colours and corners, at the top.
- `components/stage`: the 3D object from each logo, and its pause button. `public/brand` holds the logos.
- `components/tools` and `lib/{planner,flashcards,gpa,capacity,pricing,invoice,beam,boundary-layer,mesh-check}.ts`: the free tools and their formulas.
- `lib/growth.ts`: the five growth stages and their checklists.
- `lib/leads`: what happens to an enquiry, and every email the site sends.
- `SECURITY-STATUS.md`: security rules, and the proof for each.
- `PROGRESS.md`: decisions and what is next. `TODO-CLIENT.md`: what the owner still has to answer.
