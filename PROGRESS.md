# Progress

## Where things stand

Documentation phase complete: `CLAUDE.md` and the four `docs/` files
(Product & Design Spec, Backend/Database/Automation Spec, Launch-Shield,
Brand & Business Information Form, Senior Engineering Recommendations) are
written and describe the full Mastermind Solutions restructure. No code for
the restructure itself has been written yet — the working Mastermind
Learning app (`/`, `/mastermind`, `/ansys-simulation-mastery`, `/about`,
`/contact`, `/login`, `/signup`, `/dashboard`, `/modules/*`) is unchanged on
`main`.

## Next action

Start `CLAUDE.md` build order step 1 (route reorganisation) once the owner
has reviewed the docs, or sooner if told to proceed without waiting —
whichever the owner prefers.

## Decisions log

- Same repo, same Supabase project, reused rather than duplicated —
  confirmed by the owner.
- Auth paths (`/login`, `/signup`, `/dashboard`, `/modules/*`) stay where
  they are rather than moving under `/learning/*`, to avoid breaking
  existing bookmarks/sessions for no real benefit.
- One `leads` table with a `vertical` + `meta jsonb` column, instead of a
  separate table per vertical.

## Known open questions

See `TODO-CLIENT.md` and `docs/Brand-and-Business-Information-Form.md` —
none of the real business facts (ScaleUp pricing, the fashion case study's
publishability, tutoring logistics, final domain) are settled yet.
