# Senior Engineering Recommendations

> How to build Mastermind Solutions and its three children in one month
> without quietly failing at it. Written from the viewpoint of an
> experienced engineer. Advisory — Documents 1 and 2 say what to build;
> this says how to sequence it and what to watch.
> December 2026

## The short answer

One month is enough to **ship** a Solutions parent page with three
honestly-staged children. It is not naturally enough to ship four
fully-built products of equal depth, because two of them (ScaleUp,
Simulation Mastery's refresh) start from nothing this month while Learning
already has months of work behind it. Build in the order that lets each
piece go live the moment it's real, instead of holding all four back until
the last one catches up.

## My five strongest recommendations

| Priority | Recommendation | Why |
|---|---|---|
| 1 | Ship the Solutions landing page with honest placeholders first, in week 1 | A real parent page with two "building this" cards beats no page at all for four weeks |
| 2 | Never let Mastermind Learning's existing users feel the restructure | It's the only one of the four with real users and real data today |
| 3 | Build ScaleUp's lead form and its own notification automation before its marketing copy | The automation *is* the product — prove it works on your own site before describing it on someone else's |
| 4 | Settle the fashion-client case-study permission question in week 1, not week 4 | A case study is ScaleUp's strongest proof; don't write copy around content you may not be allowed to publish |
| 5 | Treat the one-month date as a direction, reviewed weekly, not a fixed contract | Four properties, one engineer, true unknowns in two of them (ScaleUp, tutoring logistics) |

## Where each recommendation shows in the build

| Recommendation | In `CLAUDE.md` | In the docs |
|---|---|---|
| Honest placeholders first | Step 3 ships before steps 6–7 | Document 1, "placeholder state (interim)" |
| Learning stays safe | Step 1 is a route move, not a rebuild | Document 2, "additive migrations only" |
| Prove the automation on yourself | Step 4 before step 6 | Document 2, "lead routing" section |
| Settle the case study early | Flagged as a stop-and-ask trigger | `CLAUDE.md`, "stop and ask only for these" item 5 |
| Weekly review of the date | `PROGRESS.md` updated after every step | This document, "from start to steady running" |

## First, diagnose what's actually unknown

Three of the four properties have a known shape. One doesn't yet:

| Property | What's known | What's still open |
|---|---|---|
| Mastermind Learning | Full working product, 5 modules, real auth, real users | Tutoring logistics: who delivers it, on what schedule |
| Mastermind Simulation Mastery | Existing page, existing external LMS | Mostly a re-skin — lowest risk |
| Mastermind Solutions (parent) | A page you already half-have (the old Learning homepage already linked two verticals) | The third vertical card, the lead form, the positioning copy |
| Mastermind ScaleUp | The *idea* is clear; the fashion project is a real reference | Pricing, packaging, and whether the case study can be published |

Spend the first few days of real work closing the ScaleUp and tutoring
unknowns (via the intake form), not writing code for them — code written
against a guess gets rewritten once the real answer arrives.

## Prove the "automation" claim while building

ScaleUp's entire pitch is "we build automation that gets you more customers
and more profit without more headcount." The cheapest, most credible proof
is making its own lead form demonstrate that:

1. A visitor submits the ScaleUp lead form.
2. It's validated, stored, and routed — and the visitor sees a confirmation
   that explains, in one line, that this exact flow is the kind of system
   ScaleUp builds for clients.
3. The owner gets notified without manually checking a dashboard.

If this isn't working and reliable before the ScaleUp marketing page says
"we automate this for you," the page is making a promise the site itself
doesn't keep.

## One delivery per property, opened honestly

| Property | Opens when |
|---|---|
| Solutions parent | As soon as step 2 passes — it doesn't need to wait for ScaleUp or the refreshed Simulation Mastery page to be real, because the placeholder state (step 3) is itself a legitimate, honest version |
| Mastermind Learning | Opens continuously — it's already open; the route move must be invisible to existing users |
| Mastermind ScaleUp | Opens once the lead form + routing (step 4) and the real marketing content (step 6) are both done — not before, since a placeholder is fine but a half-true pitch is not |
| Mastermind Simulation Mastery | Opens once re-skinned (step 7) — lowest risk, can happen any time after step 2 |

### The risk of waiting for all four at once

If the whole thing is held until every property is "done," the Solutions
parent page — the easiest, most valuable win — sits unpublished for weeks
behind the hardest piece (ScaleUp). Ship in the order things become true.

## Money and effort, honestly

No property takes payment this phase, so there's no cash-flow risk in the
sense the general rule book warns about. The real cost here is **engineering
time across four surfaces in parallel with one person (plus AI assistance)
building them.** The failure mode isn't "ran out of money" — it's "every
property is 80% done and none of them is launchable." The build order in
`CLAUDE.md` exists specifically to avoid that: each step produces one
complete, shippable thing, not four half-things.

## Capacity note

- Don't add a fifth property, a staff/admin dashboard, or a CRM mid-build
  because it seems easy to bolt on — see "what not to build" in Document 2.
- If the ScaleUp case-study permission (recommendation 4) isn't settled by
  the time step 6 is reached, ship ScaleUp's page with the case study in
  clearly-marked `EXAMPLE` form rather than waiting on it.
- Keep the tutoring feature (Learning, step 5) to booking + routing only
  this month. A payment or calendar-sync layer is a reasonable phase two.

## Growth, once it's live

| Channel | Why it suits this | First action |
|---|---|---|
| Existing Learning audience | Already has emails/contacts from the live product | Announce the Solutions parent brand to them first |
| The ScaleUp case study itself | Trust travels with a concrete, named result | Settle permission, then lead with it |
| Referrals between verticals | A Learning parent might also need ScaleUp for their business | Cross-link naturally in `/about`, not as a pop-up |
| Paid ads | Only once the lead-routing automation is proven reliable | Small budget, one vertical at a time |

## Technical recommendations

| Decision | Recommendation | Reason |
|---|---|---|
| Repo | One repo, one Next.js app, as decided | Matches "same repo, name changes" — avoids duplicating the shared nav/footer/auth across four codebases |
| Database | Reuse the existing Supabase project; additive migrations only | A second project would split the one thing (Learning's real users) that must not break |
| Leads | One `leads` table with a `vertical` column and a `meta jsonb`, not four separate tables | Four nearly-identical tables would drift out of sync; one model is easier to secure and to extend |
| Notifications | Outbox pattern (queue, then a cron sends) | Never report a message as sent before it actually is — same principle as the fashion project's build rules |
| Ownership | All new accounts (Resend, domain) in the owner's own name | The business must survive without the builder |

## From start to steady running

| Order | Work | Result |
|---|---|---|
| 1 | Settle the open unknowns (tutoring logistics, case-study permission) via the intake form | Real facts instead of guesses |
| 2 | Ship the route reorg + Solutions parent + placeholders | A real, honest four-identity site exists |
| 3 | Build the lead/notification backbone | ScaleUp's claim is provably true on day one of its own page |
| 4 | Build out Learning's tutoring and ScaleUp's real page | Two of the three verticals fully real |
| 5 | Refresh Simulation Mastery | All three verticals real |
| 6 | Security pass, launch checklist | Safe to announce publicly |
| 7 | Review weekly against the one-month date; adjust scope before adjusting quality | Evidence-based, not deadline-panicked |

## Questions to settle before treating the one-month date as fixed

1. Who approves the ScaleUp case-study content once drafted — same day,
   or does it wait on someone else?
2. Is tutoring delivery (who actually teaches) solved outside the
   software, or does the software need to wait on that being solved?
3. If only three of the four properties are genuinely ready in four weeks,
   which one is acceptable to soft-launch a little later: Simulation
   Mastery refresh (lowest risk to delay) or something else?
4. Does "everything must be done" mean *built and deployed*, or *built,
   deployed, and actually announced/advertised*? The second is a much
   bigger bar than the first.

If several of these don't have fast answers, settle them in week 1 — not
by assuming and finding out in week 4.
