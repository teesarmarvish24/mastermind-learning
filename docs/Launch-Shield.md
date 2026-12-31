# Launch Shield — Mastermind Solutions

> Security, deployment, Google and design rules for this project specifically:
> a four-identity Next.js + Supabase + Resend site on Vercel, with no
> payments and a single owner account. Adapted from the general Launch
> Shield rule book for the Mastermind Solutions restructure.
> December 2026

## How to use this

1. Read the whole file before the first line of code in `CLAUDE.md` step 4
   onward (once any backend/lead work starts).
2. Every rule marked **Must** is required. **Should** needs a written reason
   to skip.
3. Prove rules with tests or `launch-check.mjs`. Never mark a rule done
   because the code "looks right."
4. Keep `SECURITY-STATUS.md` with each rule's number, state (done, not
   needed, open), and proof.
5. If a rule here conflicts with Document 1 or 2, the stricter one wins.

> **Full depth:** this file is the short, project-specific checklist. The
> `mastermind-scaleup-playbook` repo's `docs/Security-Protocols.md`,
> `docs/Design-Rules.md`, and `docs/Animation-and-Motion-Rules.md` carry
> every rule below back to its primary source (OWASP, NIST, W3C, Apple,
> Google), **plus a full anti-hacking technical protocol** (WAF/rate
> limiting with working code, canary tokens, an incident-response
> runbook) not duplicated here. Read those before implementing anything
> this file only summarizes.

### What's different about this project

No money is taken anywhere in this phase — there is no payment section here
(the general rule book's Money/M-series doesn't apply; revisit this document
when/if ScaleUp or Learning's tutoring later charges for anything). There is
one human account that matters (the owner); no staff roles exist yet. The
main real risk is **lead data exposure** (a leaked key showing a
competitor's enquiry list) and **spam/abuse of the public lead forms**, not
fraud or stolen funds.

## The rules that matter most here

| | Rule | Why |
|---|---|---|
| 1 | The server decides who can read what | `leads`, `notifications_outbox` have no public read policy at all |
| 2 | Accept only the fields each form lists | A lead form is the only place the public writes to this database |
| 3 | Secret keys stay server-side | `SUPABASE_SERVICE_ROLE_KEY`, `RESEND_API_KEY`, `CRON_SECRET` |
| 4 | Rate-limit every public form | Five forms (Solutions, two placeholders, ScaleUp, Learning tutoring) are open to anyone with no login |
| 5 | Existing Learning user data is never exposed or broken by this work | `profiles`, `user_progress` predate this project and have real users |

## Accounts and signing in (unchanged, reused)

The existing Supabase Auth setup for Mastermind Learning (`/login`,
`/signup`, `/dashboard`) is not touched by this work beyond adding tutoring
fields. Re-verify, because the restructure moves surrounding code:

| | Rule | Check |
|---|---|---|
| A1 | No password column anywhere outside Supabase Auth | Search the schema |
| A5 | The owner's own account (if it signs in anywhere beyond Supabase dashboard access) uses a second factor | N/A this phase — no owner-facing login exists yet; note as open in `SECURITY-STATUS.md` if one is added |
| A12 | After sign-in, redirect only to paths on this site | Try `?next=//evil.example` on `/login` |
| A15 | Auth cookies stay `Secure`, `SameSite=Lax` | Unchanged — verify after the route reorg |
| A17 | A new signup is always an ordinary user; nothing elevates a role from the client | Sign up with extra fields added to the request |

## Anything a visitor sends (the leads forms)

| | Rule | Check |
|---|---|---|
| I1 | Validate every field server-side with zod, for every lead form | Send letters where a date/select is expected |
| I2 | List the fields accepted per form; reject or ignore the rest | Add `"status": "closed"` to a lead submission and confirm it's ignored |
| I3 | Parameterised queries only — Supabase's client already does this; never build raw SQL from form input | Search the lead-insert code for string concatenation |
| I4 | Show any visitor-entered text (name, message, case-study quotes) as text, never inserted as HTML | Submit `<script>alert(1)</script>` as a lead name, view it in the Supabase dashboard and anywhere it's ever rendered publicly |
| I12 | The lead-submit action refuses cross-site requests | Post to `/api/leads` (or the server action) from a different origin |

Never let a lead submission set: `status`, `vertical` beyond what the form
UI actually offers, `published`, `approved`, `client_named`, `id`,
`created_at`.

## Secrets

| | Rule | Check |
|---|---|---|
| S1 | `SUPABASE_SERVICE_ROLE_KEY`, `RESEND_API_KEY`, `CRON_SECRET` live only in Vercel's env settings and a gitignored `.env.local` | `git check-ignore .env.local` prints it |
| S2 | None of the three has a `NEXT_PUBLIC_` prefix | Read `.env.example` |
| S3 | Search the built browser bundle for all three before each release | `launch-check.mjs` |
| S4 | Secret scanning / push protection on, on the GitHub repo | Repository settings |
| S8 | Never paste a live key into chat, a screenshot, or a commit | Ask everyone involved |

### If a key leaks

Replace it at Supabase/Resend/Vercel first, then remove it from Git history,
then check each service's access log for use that isn't yours.

## Server and connection

| | Rule | Check |
|---|---|---|
| H1 | Everything on https | `launch-check.mjs` |
| H2 | CSP, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `frame-ancestors 'none'` | `launch-check.mjs` |
| H3 | CORS allows only this site's own origin | `launch-check.mjs` |
| H4 | Debug mode off in production; errors show a plain message, not a stack trace or Supabase error text | Cause an error on a lead form in production |
| H5 | `.env*`, `.git`, source maps not publicly reachable | `launch-check.mjs` |
| H6 | `poweredByHeader: false` in `next.config.js` | Read the config |
| H8 | The Vercel preview deployment for this branch is not indexed and ideally password-protected while `EXAMPLE` content is still live | Check Vercel project settings |

## Abuse and surprise bills

| | Rule | Check |
|---|---|---|
| L1 | Rate-limit the lead endpoint by IP (and by email if repeated) | Submit the same form 20 times quickly; later ones should be refused or throttled |
| L2 | Take the visitor's IP from Vercel's trusted header, not one a client can forge | Send a false `X-Forwarded-For` |
| L3 | A spending cap/alert on Resend (email volume) | Resend dashboard |
| L5 | No endpoint returns an unbounded list (future admin views page results) | N/A yet — no list endpoint exists this phase |

Starting limit suggestion: 5 lead submissions per IP per hour across all
forms combined. Adjust once real traffic is seen.

## Reliability minimums

1. Daily Supabase backups (already on by default for the existing project —
   confirm the plan still includes them after any schema change).
2. Resend send failures land in `notifications_outbox.status = 'failed'`
   with `last_error` — someone must actually look at failed rows, not just
   log them.
3. Two-step verification on the Supabase, Vercel, GitHub, Resend and domain
   accounts (owner's own accounts — see Domain and email below).

## Code you did not write

Same as the general rule book: check a package exists and is spelled
correctly before adding it (AI sometimes invents names), commit the lock
file, keep dependency alerts on.

## Being found on Google

| | Rule | Check |
|---|---|---|
| G1 | Lead-gen and content words render in the page before scripts run | `launch-check.mjs`; view source |
| G4 | Sitemap includes `/`, `/learning`, `/scaleup`, `/simulation-mastery`, `/about`, `/contact` — never `/dashboard`, `/modules/*` | Read `sitemap.xml` |
| G5/G6 | No `noindex` on any of the public marketing pages, including the two interim placeholders — they're real content, not test pages | `launch-check.mjs` |
| G7 | Old URLs (`/mastermind`, `/ansys-simulation-mastery`) return a real 301 to their new names, not a 404 | Visit both |
| G8 | One canonical address per page | View source |

### Each page

Title says what it is and which vertical, e.g. "ScaleUp — Automation for
Growing Businesses | Mastermind Solutions". A real description per page. One
`<h1>`, then ordered headings.

## Design that does not look generated

Follow the general rule book's full checklist (flat colour + real pictures,
no three-equal-icon-box filler, facts not adjectives, one animation used
consistently, round corners and shadows used sparingly). The subject
sentence for this project: *"This site is built around one method —
structured, practice-first work — applied to three different kinds of
expertise."* If any page's copy would fit any consultancy, rewrite it.

### Animation specifically (the user has asked for this to be a strength)

- Movement explains something: where it came from, what changed.
- Finishes under 300ms; a tap is answered within 400ms.
- Respect `prefers-reduced-motion`; nothing flashes.
- One thing moves at a time; the more often a control is used, the less it
  should move.
- If an effect fails on a cheap phone, the page must still be complete
  without it.

## Legal and trust

| Have | Notes |
|---|---|
| Privacy policy | What a lead form collects, why, how long it's kept, how to ask for deletion |
| Terms | Minimal — what Mastermind Solutions is, what the site is for |
| Cookie choice | Only if analytics/tracking cookies are added later; none exist in this phase |
| Business details | Name, contact, registration number once the owner supplies them (see `docs/Brand-and-Business-Information-Form.md`) |

### Never publish

Fake testimonials, invented case-study numbers, a "number one" claim without
proof, a client's name or figures without their confirmed permission.

## Domain and email

1. Keep the domain in the owner's own name, with auto-renew, transfer lock,
   and a second factor.
2. Decide the final domain for Mastermind Solutions (parent) vs. whether
   each child vertical gets its own subdomain (`learning.`, `scaleup.`) or
   stays a path on the main domain — record the decision in `PROGRESS.md`
   once made; this spec assumes paths on one domain for now, matching the
   existing single-repo, single-deploy approach.
3. SPF/DKIM/DMARC records for whichever domain sends the lead-notification
   emails through Resend.

## Launch checklist (this phase)

| | Check | Done |
|---|---|---|
| 1 | Old marketing URLs 301 correctly | |
| 2 | Lead forms rate-limited and validated | |
| 3 | `launch-check.mjs` shows 0 to fix | |
| 4 | Service role / Resend / cron keys set in Vercel only | |
| 5 | `EXAMPLE` case-study and testimonial content clearly marked, nothing fake presented as real | |
| 6 | Existing Learning accounts still sign in and see their saved progress after the route reorg | |
| 7 | Sitemap and `robots.txt` correct for the new routes | |
| 8 | Someone who hasn't seen it completes: find ScaleUp from the homepage, leave a lead | |

## Attack tests relevant to this phase

| | Try this | It must |
|---|---|---|
| 1 | Submit a lead with extra fields (`"status":"closed"`, `"published":true`) | Fields are ignored |
| 2 | Submit the same lead form 20 times quickly | Be throttled |
| 3 | Open `/api/leads` (or equivalent) directly with a crafted body, no referrer | Still validates and refuses malformed input |
| 4 | Use a script tag as a lead's name; view it anywhere it could render | Shows as plain text |
| 5 | Try to read another lead's data via the anon key | Refused — no public select policy |
| 6 | Open `/.env`, `/.git/config` | Not found |
| 7 | Sign in as an existing Learning user after the route move | Still reaches their saved progress |
| 8 | Cause a server error on a lead form | Shows no file path, stack trace, or raw database error |
| 9 | Run `node launch-check.mjs <url>` | Shows 0 to fix |

## Sources

Same sources as the general Launch Shield rule book (OWASP Top 10 2025,
Supabase and Next.js production checklists) — see
`mastermind-scaleup-playbook`'s `docs/Security-Protocols.md` for every
link. Checked December 2026.
