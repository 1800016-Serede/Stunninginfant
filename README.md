# Stunning Infant

Portfolio and digital innovation studio site for Macleans Serede.

Building Digital Experiences. Empowering Businesses. Creating Impact.

## Stack

Next.js (App Router) · React · TypeScript · Tailwind CSS v4 · Syne and Manrope via `next/font`.

Later phases add GSAP ScrollTrigger, Framer Motion and React Three Fiber. Nothing else goes in without a reason.

## Run it

```bash
npm install
npm run dev      # http://localhost:3000
npm run build && npm start
```

## Where things live

| Path | What |
|---|---|
| `src/content/site.ts` | All copy, services, projects, navigation. Edit content here, not in components. |
| `src/app/globals.css` | Design tokens: palette, type pairing, easing, buttons, hairline, sculpture. |
| `src/app/page.tsx` | Home page. Phase 1 ships the hero only. |
| `src/app/direction/page.tsx` | Phase 1 direction board: palette, type, components, layout concepts. Noindex. |

## Phases

1. **Direction** — visual identity, page layouts and hero concept. *(built)*
2. Core build — responsive site, navigation and hero.
3. Interaction — scroll animation, comparison slider, page transitions.
4. Content — services, case studies and working contact form.
5. Quality — device, browser, accessibility and performance testing, then launch.

## Contact delivery

The enquiry form posts to a server action (`src/app/contact/actions.ts`). It validates on the server, screens bots with a hidden field and a five-per-ten-minutes limit per address, and only reports success once delivery has actually happened.

Copy `.env.example` to `.env.local` and set **one** channel:

| Variable | Purpose |
|---|---|
| `RESEND_API_KEY`, `CONTACT_TO_EMAIL`, `CONTACT_FROM_EMAIL` | Emails the enquiry to the studio inbox, with `reply-to` set to the enquirer. Verify the sending domain at Resend first. |
| `CONTACT_ENDPOINT` | Posts the enquiry as JSON to any webhook (CRM, form service, serverless function). Used when the Resend pair is absent. |

With neither set, enquiries are appended to `.data/enquiries.jsonl` and a warning is logged, so nothing is lost during local work. Set a real channel before launch.

## Project imagery

Screenshots live in `public/work/` and are wired through `cover` in `src/content/projects.ts`, with their intrinsic width and height. The carousel crops them to the card with `object-cover`; the case study renders the same file at its own ratio in a framed panel. A project without a cover falls back to the conceptual artwork and is labelled as such, so a stock image is never passed off as client work.

## Content rules

Nothing is invented. Missing facts appear as labelled placeholders, never plausible numbers, clients, awards or testimonials. Transformation examples are labelled Concept demonstration. Testimonials stay hidden until real quotes exist.

## Still to supply

Portrait and biography · CV PDF · screenshots, role and links per project · timeline dates · certifications and verified testimonials · email, WhatsApp and social links · logo and domain.
