# What we still need from you

Draft answers to every question are in `docs/Brand-and-Business-Information-Form.md`. Correct anything that is wrong there. These are the ones only you can answer.

## To go live

- [x] Tutor email: given in chat. Sign up with it on the site, then we make it the tutor account.
- [ ] Prices for Basic and Premium Pro (the owner is still deciding): tutorials, Ansys training and ScaleUp. Until then people ask for a plan and you email them the price.
- [ ] How should people pay (bank transfer, Paystack)?
- [ ] The real WhatsApp group link for Ansys students (coming later).
- [ ] Should current Ansys students and recordings move into this site?
- [x] Enquiries go to the tutor’s own email. Set it as `OWNER_NOTIFY_EMAIL` in Vercel too.
- [ ] An email address you are happy to show on the site. hello@mastermindlearning.com was taken off, because you do not have that domain yet.
- [ ] A domain. On hold until you have the money. The site uses https://mastermind-learning.vercel.app until then.
- [ ] Connect your Gmail so the site can send emails. Steps: `README.md`, "Connect email". **Until then, look at `/admin` for anything waiting.**

- [ ] Open some meeting times for businesses at `/scaleup/manage/meetings`.
- [ ] Free includes one meeting with ScaleUp; Basic and above book one at a time. Is that right?
- [ ] The old order list for businesses was taken out. Its table `business_orders` is still in the database. May we delete it?

## To keep it safe

- [ ] Turn on two-step verification for your Gmail, Supabase, Vercel and GitHub accounts.
- [ ] In GitHub, turn on secret scanning and push protection for this repository.
- [ ] In Supabase, check whether your plan includes backups, and turn on the leaked-password check if it is offered.

## To make the pages true

- [x] Years taught: 300, 400 and 500 level (`YEARS` in `lib/practices.ts`). Secondary school is a later phase.
- [ ] Check the engineering notes in the 3D book on the Learning tools (`components/stage/pages.ts`) and the three sample quiz questions (`components/SampleQuiz.tsx`). Swap in your own if you teach other subjects.
- [ ] Do students really get recordings, notes and past questions after each class? The site says so.
- [ ] Is “50+ hours” of Ansys training true? It was on the other Ansys site. We left it out.
- [ ] Read the five growth stages and their checklists (`lib/growth.ts`). They are our wording.
- [ ] Read the fixes the diagnosis suggests (`lib/diagnosis.ts`). They are our wording.
- [ ] Is SimScale taught as well as Ansys? The site mentions only Ansys.
- [ ] May we describe the real fashion project? The clothing shop on the ScaleUp page is a labelled EXAMPLE.
- [ ] What are your Instagram, LinkedIn and X addresses? The old links were never confirmed, so they were taken off.

## When you can

- [ ] Logo file and WhatsApp number.
- [ ] Real testimonials, with permission. The old ones, and the “250+” and “70%” figures, were taken off until you confirm them.
- [ ] Real photos: an online class, an Ansys result, a client. All photos now are free stock photos from Pexels (5905709, 7679740, 3862132, 5198239, 6169668, 3862130, 6147369), not your students, clients or staff.
