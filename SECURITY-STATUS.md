# Security status

Checked on 2027-01-02 against `docs/Launch-Shield.md`. This repository is public, so this file says what is done and what is left, and nothing more.

States: **Done**, **Owner** (only the owner can do it, in an account setting), **Waiting** (starts when something else is connected), **Not needed**.

| Rule | State | Proof |
|---|---|---|
| A1 No password outside Supabase Auth | Done | No password column in `supabase/schema.sql` or any migration |
| A5 Second factor for the owner | Owner | Turn on for Supabase, Vercel, GitHub and the owner's Gmail. The site's own log-in has none yet |
| A12 Redirects stay on this site | Done | `tests/safe-redirect.test.ts` |
| A15 Log-in cookies | Done | Set by Supabase's own library, `SameSite=Lax`. The address is https only |
| A17 A new sign-up is an ordinary user | Done | `tests/guard.test.ts` signs up with extra `role` and `plan` fields; they are ignored |
| I1, I2 Every field checked, others refused | Done | `tests/leads.test.ts`, `e2e/live.spec.ts` |
| I3 No SQL built from text | Done | The form calls one database function with parameters |
| I4 Visitor text shown as text | Done | No `dangerouslySetInnerHTML` in `app`, `components` or `lib`. Emails are plain text |
| I12 Posts from other websites refused | Done | `tests/guard.test.ts`, `e2e/live.spec.ts` |
| S1, S2 Secrets kept on the server | Done | `.env.local` is ignored by Git. No secret name starts with `NEXT_PUBLIC_` |
| S3 No secrets in browser files | Done | Searched `.next/static` for the names and values; `launch-check.mjs` |
| S4 Secret scanning on GitHub | Owner | Repository settings, Code security |
| S8 No key in the history | Done | Searched every commit |
| H1 https | Done | Vercel |
| H2, H6 Protective headers | Done | `next.config.js`, `launch-check.mjs` |
| H3 Other sites cannot read replies | Done | `launch-check.mjs` |
| H4 Plain error messages | Done | `launch-check.mjs`; the enquiry form logs only an error code |
| H5 Private files not reachable | Done | `launch-check.mjs` |
| H8 Previews hidden from Google | Done by Vercel | Vercel marks preview addresses `noindex`. Password protection: Owner |
| L1 Limits on forms | Done | One form endpoint. Ten tries an hour for each network address, counted in the server's memory (ten rather than five because many phones share one address). The database also limits each email to 5 an hour and the whole site to 200 |
| L2 Address cannot be faked | Done | Uses the header Vercel sets itself |
| L3 Cap on email sending | Done | 20 emails a run, 4 tries each. A business can send 20 messages an hour and the enquiry limits are above. Gmail stops at about 500 a day |
| L5 No endless lists | Done | No public endpoint returns a list |
| Who can read what | Done | Row level security is on for every table. `tests/*-access.test.ts` try each table as a visitor, a stranger, a student and the tutor |
| One organisation cannot see another’s | Done | `tests/sites-access.test.ts`: a student of one school gets nothing from the other, a business sees only its own messages and meetings, and a meeting link is shown only to the business that booked it |
| Admin pages | Done | `e2e-portal/journey.spec.ts`: students and businesses get “not found” on every admin page. The database checks again |
| Packages | Done | `npm audit --omit=dev`: 0 known problems. `resend` was replaced by `nodemailer` 11 |
| G4 to G8 | Done | `e2e/routes.spec.ts` |
| Privacy and terms | Done | `/privacy`, `/terms`, and one of each for every organisation |
| Backups | Owner | Check in Supabase whether the plan includes them. Free projects may not |
| Leaked-password check | Owner | Supabase, Authentication, Passwords. May need a paid plan |

## Attack tests

| | Tried | Result |
|---|---|---|
| 1 | Extra fields on an enquiry | Refused (400) |
| 2 | 20 quick enquiries | The first 10 are read, the other 10 refused (429) |
| 3 | Posting straight to the address with bad content | Refused (400, 413, 415) |
| 4 | Code typed as a name | Shown as text: React escapes it, and nothing bypasses that |
| 5 | Reading enquiries as a visitor | Refused by the database |
| 6 | `/.env` and `/.git/config` | Not found |
| 7 | An existing student after the move | Progress still loads, on the stand-in database. Not tried with a real student’s account |
| 8 | A server error on the form | A plain message. No internal details |
| 9 | `node launch-check.mjs` | On the built site on this computer: 0 to fix, 0 to look at. On the live address Vercel’s bot protection answers 403 partway through, so the script reports a missing 404 and sitemap. Opened in Chrome on the live site, a missing page gives 404 and the sitemap gives 200 |

## Not covered

- These checks were made by the person who built the site, not by an outside tester.
- The visitor limit starts again when Vercel starts a new server. The database limits do not.
- The content security policy allows inline scripts, because Next.js needs them.
