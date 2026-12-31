# Build instructions — Mastermind Solutions

Build the complete Mastermind Solutions platform described in `docs/`, in this
same repository (it already holds the working Mastermind Learning / PERRIO
app — this is a restructure and expansion, not a new project). Everything in
all four documents below is in scope for the one-month window. Nothing is
postponed except what each document's own "not part of this delivery" note
says.

## Read first

1. `docs/1-Product-and-Design-Specification.md` — screens, wording, business
   rules, information architecture, design system.
2. `docs/2-Backend-Database-Automation-Specification.md` — data, code,
   automation/lead-routing, security. Wins over Document 1 on data and
   security; the stricter rule always wins.
3. `docs/Launch-Shield.md` — security, release, SEO and design-quality rules,
   specific to this project. Follow every **Must** and record proof in
   `SECURITY-STATUS.md`.
4. `docs/Senior-Engineering-Recommendations.md` — advice on sequencing,
   risk and what not to build yet. Advisory, not a requirement — but read it
   before arguing for a shortcut.
5. `docs/Brand-and-Business-Information-Form.md` — the real facts about
   Mastermind Solutions and its three children. Until the owner fills this
   in, everything is `EXAMPLE` placeholder content, tracked in
   `TODO-CLIENT.md`.
6. **`mastermind-scaleup-playbook` (separate repo, same owner)** — the
   canonical, fully-sourced deep-reference docs this project's own specs
   summarize and apply:
   - `docs/Security-Protocols.md` — OWASP Top 10:2025, ASVS 5.0, NIST
     auth standard, CSP, **and the anti-hacking technical protocol**
     (§11: WAF/rate limiting, canary tokens, incident response). Follow
     this for anything `docs/Launch-Shield.md` references but doesn't
     spell out in full.
   - `docs/Design-Rules.md` and `docs/Animation-and-Motion-Rules.md` —
     the full technical grounding (WCAG 2.2, OKLCH, fluid type, Material
     3 motion tokens, GSAP/View-Transitions/FLIP) behind every concrete
     choice made in `docs/1-Product-and-Design-Specification.md`'s
     design system section.
   - `docs/Tested-Core-Logic-Suite.md` — the pattern to follow for
     `submitLead`/routing logic: pure, dependency-free, unit-tested
     functions, not logic buried inline in a route handler.
   Read these when a decision in this project's own docs needs tracing
   back to its source or extending beyond what's written here.
7. `PROGRESS.md`, if it exists — where the work stopped.

## The shape of this project

One repo, one Next.js app, four brand identities sharing infrastructure:

| Org | Role | State today | State in one month |
|---|---|---|---|
| **Mastermind Solutions** | Parent consultancy. Introduces the three verticals, captures enquiries, routes them. | Does not exist as its own identity yet — `/` currently speaks as "Mastermind Learning" | Full parent landing, lead capture, routing |
| **Mastermind Learning** | Learning-skills consultancy. PERRIO is its first built product; now expanding into year-round tutoring routed through PERRIO. | Fully working portal at `/mastermind`, `/login`, `/dashboard`, `/modules/*` | Same portal, moved under `/learning`, plus tutorial scheduling/routing |
| **Mastermind ScaleUp** | Automation/growth consultancy for small and mid-size businesses. | Does not exist | Full marketing site + working lead-capture automation (its own product is the proof) |
| **Mastermind Simulation Mastery** | Engineering simulation consultancy (Ansys, SimScale). | A programme page at `/ansys-simulation-mastery` linking to the external Ansys LMS | Same, moved under `/simulation-mastery`, content refreshed under the Solutions identity |

Day 1 of this work ships the **Solutions parent landing page** with all three
children cards wired up — but ScaleUp and the refreshed Simulation Mastery
page point at a plain "we're building this — check back soon" placeholder
until their real step is reached in the build order below. Mastermind
Learning is never put behind a placeholder: it already works, so it is
migrated, not rebuilt.

## Work without being prompted again

- Go through the build order below from step 1 to step 10. When a step
  passes its check, commit it and start the next one. Do not stop to ask for
  approval between steps.
- When a business fact is missing (pricing, real copy, a real case study),
  use an `EXAMPLE` placeholder that is obviously a placeholder, add the
  question to `TODO-CLIENT.md`, and continue.
- When a design detail is missing, choose the plainest option that follows
  Document 1, note it in `PROGRESS.md` under Decisions, and continue.
- When a key for email, WhatsApp, automation, or analytics is missing, build
  the feature behind its interface, keep messages `queued` in an outbox, show
  "not connected" on the owner's settings page, and continue. Never report an
  unsent message as sent.
- When a check fails, find the cause and fix it before moving on. Do not
  weaken or skip a test to make it pass.

## Stop and ask only for these

1. A required key in the table below is missing or refused.
2. Something would rename, delete, or break the live Mastermind Learning
   portal's existing user data (`profiles`, `user_progress`,
   `contact_messages`) in a way that isn't a reversible migration.
3. Something would send a real message to a real customer, or spend money.
4. Two of the documents contradict each other on data or security.
5. The ScaleUp case-study content would use the fashion-client project's
   real business details without confirmation that they may be shown
   publicly.

Ask everything you need in one message, and carry on with work that does not
depend on the answer.

## Required before step 4 (automation/backend work starts)

| In `.env.local` | Where it comes from |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY` | The existing Mastermind Learning Supabase project (reused, not replaced) |
| `RESEND_API_KEY` | Resend dashboard, for enquiry/lead emails |
| `CRON_SECRET` | Generate a long random value |

Steps 1–3 (Solutions landing, placeholders, Learning migration) need none of
these beyond what already exists in `.env.local.example`.

## Build order

| Step | Build | Passes when |
|---|---|---|
| 1 | Reorganise routes: `/learning` (was `/mastermind`), `/simulation-mastery` (was `/ansys-simulation-mastery`); redirects from the old paths; shared nav/footer updated to the three-vertical structure | Old URLs 301 to new ones; every existing link still resolves |
| 2 | New `/` as the Mastermind Solutions parent landing: hero, three-vertical grid, proof/testimonial section, lead-capture CTA | Loads at 360px and 1280px; each vertical card links correctly |
| 3 | `/scaleup` and refreshed `/simulation-mastery` placeholder pages ("work in progress — we'll be back soon", with an email-capture so interest isn't lost) | Both load, are indexable (no `noindex`), and the email capture writes to the database |
| 4 | Lead/enquiry data model, Resend wiring, routing logic (which vertical an enquiry is for, who gets notified) | A submitted enquiry on any of the four properties reaches the right place and is visible on an internal "enquiries" view |
| 5 | Mastermind Learning v2: tutorial-for-all-years content model routed through PERRIO, portal moved to `/learning/*`, existing auth/progress data intact | A signed-in user's existing progress still loads after the move; a new tutorial booking flow works end to end |
| 6 | Mastermind ScaleUp real site: service packages, how-it-works, case study (placeholder-safe version until real client details are confirmed), its own lead form feeding the automation demo | Case study section renders with clearly marked `EXAMPLE` data where unconfirmed; lead form produces a routed enquiry |
| 7 | Mastermind Simulation Mastery real content under the new identity (reuses existing Ansys-LMS-linking pattern) | Page matches Document 1; links out correctly |
| 8 | Design system pass: third accent colour, animation layer across all properties (respecting reduced-motion) | Contrast checks pass; animations finish under 300ms; reduced-motion users see no motion |
| 9 | Security pass against `docs/Launch-Shield.md`; `SECURITY-STATUS.md` complete | `node launch-check.mjs <url>` shows 0 to fix |
| 10 | Full journeys, handover docs | Delivery check below passes |

## After every step

1. Run type check, lint, unit tests, and whatever journeys exist so far.
2. Look at each new/changed screen at 360px and 1280px; fix what looks wrong.
3. Update `PROGRESS.md`: step finished, decisions made, known problems, next
   action.
4. Commit with a clear message.

If the session ends or its memory is shortened, read `PROGRESS.md` and
continue from the next action.

## Rules that are never broken

- The server decides every price, date, and routing decision; the browser's
  figures are never trusted.
- Secret keys never reach the browser.
- No invented reviews, ratings, customers, testimonials, or case-study
  numbers. Mark every unconfirmed figure `EXAMPLE` and list it in
  `TODO-CLIENT.md`.
- Mastermind Learning's existing users and their progress are never silently
  dropped by a migration.
- Follow "Design that does not look generated" and the movement rules in
  `docs/Launch-Shield.md`. Those patterns are banned.
- Read the current official documentation before using a provider's API or a
  library feature you are unsure of.

## Delivery check

1. All tests pass on a clean install, using only the steps in `README.md`.
2. These journeys pass at phone width: visit Solutions, open each of the
   three vertical cards, submit a lead from a placeholder page, sign up and
   complete a module on Learning, submit the ScaleUp lead form.
3. `README.md` covers set-up, local dev, and deployment for the whole
   four-identity site.
4. `TODO-CLIENT.md` lists every `EXAMPLE` value still in use.
5. The relevant attack tests in `docs/Launch-Shield.md` pass, and
   `node launch-check.mjs <address>` shows 0 to fix.

Finish with a report: what was built, test results as they actually came
out, what is not connected yet, and what the owner must do to go live on
each property. Never call something finished that was not run.
