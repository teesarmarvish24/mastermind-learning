# Backend, Database and Automation Specification

> Document 2 of 2. Stack, data, lead routing/automation, security and tests.
> Written for the AI coding assistant. Wins over Document 1 on data and
> security.
> December 2026

## Start here

### Your job

Build the server side for the Mastermind Solutions restructure and connect
it to the screens in Document 1, without breaking the Mastermind Learning
data that already exists in the live Supabase project. Follow the build
order in `CLAUDE.md`. This file does not restyle anything.

### Rules

1. Work through every step without waiting for approval; `CLAUDE.md` lists
   the only reasons to stop.
2. After each step: run type check, lint and tests, fix failures, record
   real results in `PROGRESS.md`.
3. Read current official documentation before using a library or provider
   API — names and endpoints change between versions.
4. Never ask for secrets in chat, print them, or commit them.
5. Never invent business values. Use `EXAMPLE`-marked seed data and list
   every one in `TODO-CLIENT.md`.
6. Ask before deleting data, changing an applied migration, or spending
   money.
7. No payment provider is wired up in this phase. None of the four
   properties charges money yet.

## Architecture

### Stack (unchanged, extended)

| Layer | Choice |
|---|---|
| App | Next.js, App Router, TypeScript strict (existing) |
| Data | Supabase: Postgres, Auth, Storage, Row Level Security (existing project, reused) |
| Email | Resend (new) |
| Automation/routing | Server-side rules in `lib/leads/route.ts`, no third-party workflow tool yet (see "What not to build") |
| Hosting and cron | Vercel |
| Validation | zod |
| Tests | Vitest for logic, Playwright for journeys |
| Errors | Sentry (recommended, not yet wired — add if a key is provided) |

### How requests flow

`Browser → Next.js server action / route handler → Postgres`. Every lead,
enquiry, and tutoring request goes through a server function that validates
with zod, inserts the row, and enqueues a notification — never a direct
client insert for anything that triggers a notification or needs the fields
restricted.

### Environment variables

| Name | Secret | Purpose |
|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | No | Existing project address (unchanged) |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | No | Existing public key (unchanged) |
| `SUPABASE_SERVICE_ROLE_KEY` | Yes | Server only — new, needed for the cron/outbox job |
| `RESEND_API_KEY` | Yes | Lead/enquiry notification email |
| `NEXT_PUBLIC_ANSYS_LMS_URL` | No | Existing, unchanged |
| `CRON_SECRET` | Yes | Protects the outbox-sending job route |
| `OWNER_NOTIFY_EMAIL` | No | Where new-lead notifications land until a real inbox is confirmed in the intake form |

Check Supabase's and Resend's current key names before writing
`.env.example`.

## Conventions

- Ids: `uuid`. Every new table has `created_at`; mutable ones also get
  `updated_at`.
- Time: `timestamptz`.
- Archive with `active = false` / `status = 'closed'`; never hard-delete a
  lead or testimonial.
- Accept only the fields each form actually collects — validate with a zod
  schema per form, reject the rest. Never spread an entire request body into
  an insert.

## Database

Additive migrations only. Nothing below touches `profiles`, `user_progress`,
or `contact_messages` — those stay exactly as they are; existing users and
their progress must not be affected.

### Migration 004 — verticals and leads

```sql
create type vertical as enum ('solutions', 'learning', 'scaleup', 'simulation_mastery');
create type lead_status as enum ('new', 'routed', 'contacted', 'closed');

create table public.leads (
  id uuid primary key default gen_random_uuid(),
  vertical vertical not null,
  name text not null,
  email text,
  phone text,
  message text,
  meta jsonb not null default '{}',        -- e.g. {"school_year": "SS2"} or {"business_type": "retail", "bottleneck": "..."}
  placeholder_signup boolean not null default false, -- true = "notify me when this launches" on a WIP page
  status lead_status not null default 'new',
  source_page text not null,                -- which route the form was submitted from
  utm jsonb not null default '{}',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (email is not null or phone is not null)
);

alter table public.leads enable row level security;

-- Anyone may submit a lead; no public read policy (service role / dashboard only),
-- same pattern already used for contact_messages.
create policy "Anyone can submit a lead"
  on public.leads for insert
  with check (true);
```

### Migration 005 — notifications outbox

```sql
create type notify_channel as enum ('email', 'whatsapp');
create type notify_status as enum ('queued', 'sent', 'failed');

create table public.notifications_outbox (
  id uuid primary key default gen_random_uuid(),
  lead_id uuid not null references public.leads(id) on delete cascade,
  channel notify_channel not null default 'email',
  status notify_status not null default 'queued',
  payload jsonb not null,
  attempts int not null default 0,
  last_error text,
  created_at timestamptz not null default now(),
  sent_at timestamptz
);

alter table public.notifications_outbox enable row level security;
-- No public policy at all: written only by the server (service role), read only by the cron job.
```

### Migration 006 — proof: case studies and testimonials

```sql
create table public.case_studies (
  id uuid primary key default gen_random_uuid(),
  vertical vertical not null,
  title text not null,
  summary text not null,
  metrics jsonb not null default '{}',      -- e.g. {"missed_orders_before": "EXAMPLE", "after": "EXAMPLE"}
  client_named boolean not null default false, -- true only once the owner confirms the client may be identified
  published boolean not null default false,
  created_at timestamptz not null default now()
);

create table public.testimonials (
  id uuid primary key default gen_random_uuid(),
  vertical vertical not null,
  author_name text not null,
  quote text not null,
  approved boolean not null default false,  -- owner must approve before it can ever be shown
  created_at timestamptz not null default now()
);

alter table public.case_studies enable row level security;
alter table public.testimonials enable row level security;

-- Public may read only published/approved rows; nothing else.
create policy "Public reads published case studies"
  on public.case_studies for select
  using (published = true);

create policy "Public reads approved testimonials"
  on public.testimonials for select
  using (approved = true);

-- No public insert/update policy on either table: these are entered by the
-- owner via the Supabase dashboard (service role) in this phase. No admin
-- UI is built this month — see "Not part of this delivery".
```

### Migration 007 — Learning tutoring extension

```sql
-- Tutoring requests are leads with vertical = 'learning' and meta carrying
-- {"school_year": "...", "subject": "...", "preferred_days": "..."}.
-- No new table needed: this keeps one lead model instead of duplicating it
-- per vertical, per the "accept only listed fields" rule — the zod schema
-- for the Learning tutoring form is what restricts which meta keys are
-- allowed, not the database.
```

## Lead routing (the automation Document 1 calls for)

1. Every form in Document 1 (Solutions lead form, placeholder email-capture,
   ScaleUp lead form, Learning tutoring enquiry, `/contact`) posts to one
   server action: `submitLead(input)`.
2. `submitLead` validates with a per-vertical zod schema, inserts into
   `leads`, then inserts one row into `notifications_outbox` with a
   rendered email payload addressed to `OWNER_NOTIFY_EMAIL` (or the real
   inbox once the intake form supplies it).
3. A Vercel cron job (`app/api/cron/outbox/route.ts`, protected by
   `CRON_SECRET`) runs every few minutes, sends any `queued` row via Resend,
   marks it `sent` or `failed` with `last_error`, and never retries more
   than a few times. A message is never reported as "sent" until Resend
   actually confirms it.
4. This is the literal "automation workflow" ScaleUp's own marketing claims
   to sell — ScaleUp's lead form should link to a short explanation that
   this exact routing is an example of what it builds for clients.

### Write `submitLead` as pure, tested logic — not inline route-handler code

Follow `mastermind-scaleup-playbook`'s `docs/Tested-Core-Logic-Suite.md`
pattern: the parts of `submitLead` that decide *what* a submission should
become (which zod schema applies, what the outbox payload looks like,
which notification channel/address it routes to) belong in a pure,
dependency-free function —

```ts
// lib/leads/route.ts (pure: no database, no network calls inside)
export function routeLead(input: ValidatedLead): {
  outboxPayload: NotificationPayload;
  channel: 'email' | 'whatsapp';
} {
  // vertical -> notify-address mapping, subject line, template choice
  // decided here, as a plain function of its input — testable without
  // ever touching Supabase or Resend.
}
```

— with the actual database insert and Resend call as a thin wrapper
around it in the server action. Write unit tests for `routeLead` the same
way the playbook's suite tests `priceLine`/`schedule`: one test per
vertical, one for the `placeholder_signup` case, one for a submission
missing optional fields. This keeps the one piece of real "business
logic" in this project reviewable and testable in isolation, exactly like
the proven pricing/scheduling code it's modeled on.

### Rate-limit every lead endpoint

Per `Security-Protocols.md` §11.2 in the playbook repo — apply the same
Upstash sliding-window middleware pattern to every public lead-submitting
route:

```ts
// middleware.ts
import { Ratelimit } from "@upstash/ratelimit";
import { Redis } from "@upstash/redis";
import { NextResponse } from "next/server";

const ratelimit = new Ratelimit({
  redis: Redis.fromEnv(),
  limiter: Ratelimit.slidingWindow(5, "1 h"), // 5 submissions / hour / IP, per Launch-Shield L1
  analytics: true,
});

export async function middleware(request: Request) {
  const ip = request.headers.get("x-forwarded-for") ?? "127.0.0.1"; // Vercel's trusted header, not client-settable
  const { success } = await ratelimit.limit(ip);
  if (!success) return new NextResponse("Too many requests", { status: 429 });
  return NextResponse.next();
}

export const config = { matcher: ["/api/leads", "/api/contact"] };
```

Requires `UPSTASH_REDIS_REST_URL` / `UPSTASH_REDIS_REST_TOKEN` — add both
to the env var table above and to `TODO-CLIENT.md` if a Redis instance
isn't provisioned yet.

### A canary row (cheap breach-detection for the leads table)

Per `Security-Protocols.md` §11.4: seed one obviously-fake row into
`leads` (e.g. `name = '__canary__'`, a distinctive email) that no real
form ever produces. If it's ever read back via the anon key (which has no
select policy on this table — see Security below — so it shouldn't be
readable at all) or shows up anywhere unexpected, that's a near-zero-
false-positive signal something's wrong with the RLS policy. Check for
its presence as part of the monthly `launch-check.mjs` run.

### What this is not (yet)

No CRM, no WhatsApp integration, no multi-step workflow builder, no admin
dashboard for triaging leads beyond the Supabase table editor. These are
natural next phases once real lead volume justifies them — see
`docs/Senior-Engineering-Recommendations.md`.

## Security

Everything in `docs/Launch-Shield.md` applies. In particular, because this
phase has no payments and no staff roles beyond the single owner:

- Sections **A** (accounts) and **P1–P4, P7, P9** (permissions) apply as-is
  to the existing Learning auth.
- Section **I** (anything a visitor sends) applies fully to every lead form.
- Section **M** (money) does not apply — no property takes payment yet.
- Section **S** (secret keys) applies to `SUPABASE_SERVICE_ROLE_KEY`,
  `RESEND_API_KEY`, and `CRON_SECRET` specifically.
- `leads`, `notifications_outbox` have no public read policy at all — a
  leaked anon key must never expose a competitor's enquiry list.
- Multi-tenant isolation (`Security-Protocols.md` §11.3) does **not**
  apply here — Mastermind Solutions is a single organisation's own data,
  not a shared backend serving several ScaleUp clients. Skip that
  section for this project; it matters when ScaleUp builds a *client's*
  system, not this one.
- The WAF/rate-limiting and canary-token sections of `Security-Protocols.md`
  §11.1, §11.2, and §11.4 **do** apply — see "Rate-limit every lead
  endpoint" and "A canary row" above.

## Tests

- Unit: zod schemas for each lead type reject extra/malformed fields; the
  routing function picks the right notification payload per vertical.
- Integration: submitting each of the five forms in Document 1 produces
  exactly one `leads` row and one `notifications_outbox` row.
- Journey (Playwright): visit `/`, submit the Solutions lead form, confirm
  the success state; visit a placeholder page, submit the email-capture,
  confirm it is marked `placeholder_signup = true`.

## What not to build

CRM, WhatsApp/SMS integration, a client portal, an admin dashboard, payments,
AI chat, or a workflow-builder UI. None of these is needed to ship the four
properties this month; each is a reasonable "phase two" once real traffic
exists.
