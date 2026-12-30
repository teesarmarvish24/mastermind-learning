# Product and Design Specification

> Document 1 of 2. Screens, wording, business rules, information architecture
> and the design system. Document 2 wins on data and security.
> December 2026

## What Mastermind Solutions is

Mastermind Solutions is a consultancy organisation. It does not sell one
thing — it sells three kinds of expertise, each run as its own child
organisation:

| Child | Consultancy type | What it does |
|---|---|---|
| **Mastermind Learning** | Learning consultancy | Teaches people how to learn (PERRIO, the practice-first method), now expanding into year-round tutoring for all school years, booked and tracked through PERRIO |
| **Mastermind ScaleUp** | Scaling consultancy | Builds automation workflows and customer-acquisition systems for small and mid-size businesses, so they get more customers and keep more profit without hiring more people |
| **Mastermind Simulation Mastery** | Engineering consultancy | Teaches Ansys and SimScale simulation mastery, delivered through a separate LMS this site links to |

The parent site's job: make a visitor trust the Mastermind Solutions name,
understand which of the three they need, and reach it in one click — or
leave an enquiry if they're not sure which one yet.

## Information architecture

| Route | Owner | Purpose |
|---|---|---|
| `/` | Solutions | Parent landing — hero, three verticals, proof, lead capture |
| `/learning` | Learning | Programme landing (replaces `/mastermind`) |
| `/learning/login`, `/learning/signup` → kept at `/login`, `/signup` | Learning | Auth is shared app-wide; no path change needed, see note below |
| `/dashboard`, `/modules/*` | Learning | PERRIO portal (existing, unchanged behaviour) |
| `/scaleup` | ScaleUp | Programme landing, placeholder until step 6 |
| `/simulation-mastery` | Simulation Mastery | Programme landing (replaces `/ansys-simulation-mastery`) |
| `/about` | Solutions | Parent story, mission, the three-vertical structure explained |
| `/contact` | Solutions | General enquiry form, routes to the right vertical |
| `/api/leads` | all | Lead-capture endpoint, see Document 2 |

**Note on auth paths:** `/login`, `/signup`, `/dashboard`, and `/modules/*`
stay where they are. They belong to Learning today, but changing them is a
breaking change for existing users and bookmarked links for no real benefit
— the nav and page content make the ownership clear without the URL needing
to carry it. Old marketing paths (`/mastermind`, `/ansys-simulation-mastery`)
301-redirect to their new names.

## Shared navigation and footer

- Logo mark reads "Mastermind Solutions" site-wide now, with a small
  wordmark under it on child pages naming the vertical (e.g. "Mastermind
  Solutions / Learning").
- Primary nav: **Learning · ScaleUp · Simulation Mastery · About · Contact**,
  plus the existing auth-aware Login/Dashboard control.
- Footer gains a fourth column or a top strip: "Part of Mastermind
  Solutions" with the three vertical names as links, so a visitor who lands
  directly on a child page can still discover the others.

## Page specs

### `/` — Mastermind Solutions parent landing

1. **Hero.** Positioning statement (from the intake form) + one sentence per
   vertical reachable by anchor links. Primary CTA: "Tell us what you need"
   (scrolls to lead form). No invented stats, no countdown.
2. **Three-vertical grid.** One card per child: name, one-sentence pitch,
   "Learn more" link to its programme page. ScaleUp and Simulation Mastery
   cards show a small "building this now" tag until their real site ships
   (not a broken promise — a dated, honest state).
3. **Why one consultancy, three practices.** Short section explaining the
   through-line: structured, practice-first, measurable — whichever
   discipline it's applied to.
4. **Proof.** Real testimonials only, each tagged with which vertical it's
   for. Empty state (no invented reviews) until real ones exist — see
   Launch-Shield "never publish" rule.
5. **Lead capture.** "Not sure which one you need?" form: name, email/phone,
   one free-text field, and a vertical selector (`learning` / `scaleup` /
   `simulation-mastery` / `not sure`). Posts to `/api/leads`.
6. **Closing CTA + footer.**

### `/scaleup` and `/simulation-mastery` placeholder state (interim)

Until their step in the build order is reached:

- Full nav/footer (never a dead-end page with no way back).
- One sentence: what this vertical will be, in the same voice as the parent
  hero.
- "We're building this — leave your email and we'll tell you the moment it's
  ready." Single-field form, posts to `/api/leads` with vertical set and a
  `placeholder_signup` flag.
- No `noindex` — Google is allowed to find it, per Launch-Shield G5/G6; it is
  real (if early) content, not a dead page.

### `/learning` — Mastermind Learning programme page

Everything the current `/mastermind` page has (hero, 5-module breakdown,
curriculum accordion, FAQ, CTA into `/signup`/`/login`), plus:

- A new section: **"Year-round tutoring, for every year."** Explains that
  Learning now also runs scheduled tutoring routed through PERRIO's
  practice-first method, for any school year — not only the self-paced
  PERRIO modules.
- A simple "which year are you in?" selector that, combined with the lead
  form, becomes a tutoring enquiry (see Document 2 for the data model).
- PERRIO's 5 structured modules remain exactly as built — this is additive,
  not a replacement.

### `/scaleup` — Mastermind ScaleUp programme page (step 6)

1. **Hero.** "We build the systems that let a small business take on more
   customers without falling apart." No "elevate your experience" language.
2. **What we do.** Concrete: automation workflows (order intake, scheduling,
   payment confirmation, customer messaging), and the systems that bring
   more customers in. Named outcomes, not adjectives: fewer missed orders,
   faster response time, more repeat customers.
3. **How it works.** 3–4 step process: diagnose the business → prove demand
   while building → deliver and open gradually → review and grow. (This
   mirrors `docs/Senior-Engineering-Recommendations.md`'s own method — ScaleUp
   practises what it teaches.)
4. **Case study.** One real example, built from the made-to-order fashion
   automation project referenced in `docs/Brand-and-Business-Information-Form.md`
   — shown only once the owner confirms what may be made public (client name,
   numbers, screenshots). Until confirmed, this section stays in `EXAMPLE`
   form, clearly labelled as illustrative, per `TODO-CLIENT.md`.
5. **Lead form.** Business name, business type, biggest current bottleneck
   (free text), contact details. This is the one doing the "proof" of
   ScaleUp's own automation: submitting it should itself trigger a routed,
   automated acknowledgement (email now, WhatsApp later) — see Document 2.

### `/simulation-mastery` — refreshed Ansys/SimScale page (step 7)

Same content and function as the existing `/ansys-simulation-mastery` page
(hero, module cards, FAQ, CTAs out to the external Ansys LMS), re-skinned
under the Mastermind Solutions identity and moved to its new path.

### `/about`

Rewritten to explain Mastermind Solutions as the parent, then the three
verticals as "the same method, three practices" — not three unrelated
products bolted together.

### `/contact`

Becomes the general Solutions-level enquiry point. Keeps its existing form
mechanics (validated, stored via `/api/contact` today — merges into the
unified lead model in Document 2), gains the same vertical selector as the
homepage lead form.

## Design system

### Colour

Keep the existing navy (`navy-950` etc.) and white base. Add **one new
accent colour** that "deepens the feel" — a richer, more saturated
complement to navy rather than a second pastel. Derive it the way
Launch-Shield's worked example does: pick a hue roughly 137.5° round the
wheel from the navy's hue, then darken/desaturate until it reads as premium
rather than playful (think deep amber/bronze or a deep teal — decide during
the build and record the exact hex + contrast ratios in
`SECURITY-STATUS.md`/`PROGRESS.md`, not guessed at here). Check every
text/background pairing against the 4.5:1 (normal text) / 3:1 (large text)
minimums before using it on real content, exactly as Launch-Shield requires.

### Animation

The user has asked explicitly for animation to be a first-class part of the
UX, not an afterthought. Within Launch-Shield's movement rules (explains
something, finishes under 300ms, respects reduced-motion, one thing moves at
a time):

- **Hero entrances:** staggered fade/slide-up on first load for the parent
  landing and each programme page, once per visit (not replayed on scroll
  back up).
- **Vertical cards:** a subtle lift/scale on hover/focus (desktop) and on
  tap (mobile) — ties to "where am I about to go."
- **Scroll-linked reveals:** section-by-section reveal as the visitor
  scrolls down the long programme pages (module breakdowns, how-it-works
  steps) — one effect, used consistently, not a different one per section.
- **Nav transparency-to-solid on scroll:** keep the existing behaviour,
  extend it to all new marketing pages.
- **Placeholder pages:** a small, calm "building" animation (e.g. a
  pulsing/progress-style mark) so "work in progress" feels alive, not
  broken.
- Respect `prefers-reduced-motion` everywhere; nothing flashes; every
  animation can be interrupted by a tap.

### What makes this not look generated

Follow Launch-Shield's checklist directly: no purple/blue glowing gradient
glass cards, no three-equal-icon-boxes filler, real photos once available
(workshop/team/screens), facts instead of adjectives in headings, and
emoji-free icons — use one consistent icon set.

## Not part of this delivery

- Native mobile apps for any vertical.
- Payments of any kind (none of the four properties takes money yet — if
  ScaleUp or Learning's tutoring later need to charge, that's a new spec).
- A client-facing portal for ScaleUp (it is a marketing + lead-capture site
  for now, not a SaaS product).
- Multi-language support.
