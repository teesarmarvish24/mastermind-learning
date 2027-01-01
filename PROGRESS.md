# Progress

## Where things stand

Work is on the local branch `build/mastermind-solutions`. Not pushed, not deployed.

| Step | State |
|---|---|
| Upgrade: Next.js 14.2.5 to 16.5.3, React 19 | Done |
| 1. Routes, redirects, shared menu and footer | Done |
| 2. Solutions landing page at `/` | Next |
| 3. ScaleUp placeholder | Page is up; email capture waits for the leads table (step 4) |
| 4 to 10 | Not started |

## Next action

Step 2: replace the homepage at `/`, which still speaks as Mastermind Learning.

## Decisions

Confirmed by the owner:

- Same repo and same Supabase project (`xvrnnmyappgmfaoanodf`).
- Upgrade to Next.js 16 before building.
- No admin dashboard at launch: email alerts plus the Supabase table. This settles
  the conflict between `CLAUDE.md` step 4 and Document 2.
- ScaleUp enquiries email both the owner and the visitor. Visitor email needs a
  domain verified in Resend.
- Accent is bronze. The spec's hue of 117.5 is olive, so use a hue near 65 to 70.
- Tutoring is both live and self-paced.
- The fashion case study is not confirmed, so it stays a labelled EXAMPLE.

Made during the build:

- `/login`, `/signup`, `/dashboard` and `/modules/*` keep their addresses.
- The working Ansys page moved to `/simulation-mastery` as it was, rather than being
  replaced by a placeholder.
- Leads will be written by the server only. Document 2's "anyone can insert" policy
  would let a visitor skip the rate limit and set `status`, which Launch Shield I2 forbids.
- Alerts will be sent on submission, with the cron job as a retry, because Vercel's
  free plan only runs cron jobs daily.

## Known problems

- The Supabase project was paused and was restored on 2026-12-31. It held 0 users,
  0 progress rows and 0 messages, although the specs say Learning has real users.
- The homepage testimonials and the "250+" and "70%" figures on `/learning` are unconfirmed.
- The dashboard says "All 7 modules complete" but there are 5 modules.
- Signed-in journeys have not been tested since the upgrade; that needs a test account.
