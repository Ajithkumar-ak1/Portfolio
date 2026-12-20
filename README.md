# Ajith Kumar — Portfolio (Next.js)

A comic-style portfolio: red poster hero, inked full-body About panel, Skills statement, Projects carousel and a
Contact section where a paper plane has to be dropped into an animated window to send your message.

Built with **Next.js (App Router) + React + TypeScript**. No UI library, no animation library: all motion is CSS
plus one small spring simulation in `Contact.tsx`.

## Run it

```bash
npm install
cp .env.example .env.local   # then edit the values
npm run dev                  # http://localhost:3000
npm run build && npm start   # production
```

Requires Node 20.9 or newer.

## Make the contact form really send email

The form posts to `src/app/api/contact/route.ts`, which sends the message through [Resend](https://resend.com)
(no extra npm package needed). Set these in `.env.local` (or your host's environment settings):

| Variable | Purpose |
| --- | --- |
| `NEXT_PUBLIC_CONTACT_EMAIL` | Your address (`ajithkumar.proff@gmail.com`). Shown in the fallback message, direct links, and `mailto:` fallback. |
| `CONTACT_TO_EMAIL` | Where messages are delivered (defaults to `ajithkumar.proff@gmail.com`). |
| `RESEND_API_KEY` | Your Resend API key. |
| `CONTACT_FROM_EMAIL` | Sender, on a domain you verified in Resend. The default (`Portfolio <onboarding@resend.dev>`) only works for testing. |

If `RESEND_API_KEY` is missing, the API answers `501` and the page falls back to opening the visitor's email app with the message filled in (`mailto:`). The route also has a honeypot field, input validation
and a small per-IP rate limit (in memory, per server instance; use a shared store such as Upstash if you scale out).

The mail is only sent after the plane reaches the window: dragging it there, or pressing **Launch message**, which
flies the plane in for you (that path keeps the form usable with a keyboard and on phones).

## Where to change things

| What | Where |
| --- | --- |
| Name, title, SEO description, email, links | `src/lib/site.ts` |
| Projects (title, problem, built, tags, demo/GitHub URLs) | `src/data/projects.ts` |
| Hero, About, Skills copy | `src/components/Hero.tsx`, `About.tsx`, `Skills.tsx` |
| Colours, sizes, breakpoints, animation timings | `src/app/globals.css` |
| Window animation (spring, shutters, character) | `src/components/Contact.tsx` (`render`, `tick`) |
| Images | `public/images/` |

### Images

| File | Used for | Size |
| --- | --- | --- |
| `hero-portrait.png` | Hero portrait (transparent, lines pass in front of the red name) | 1304 × 1292 |
| `about-figure.png` | Full-body figure in About (transparent) | 380 × 1137 |
| `window-character.png` | Character leaning out of the contact window (transparent) | 865 × 729 |

They are lossless PNGs with an alpha channel and are served with `unoptimized` on purpose: lossy re-encoding smears the
fine line art and halftone dots. If you replace them with larger originals, keep the same framing and aspect ratio, or
adjust the percentages in `globals.css` (`.hp`) and the inline `style` on the character in `Contact.tsx`.

Fonts (League Gothic, Anton, Bangers, Comic Neue) are self-hosted from `public/fonts/`, so there are no requests to
Google Fonts.

## Accessibility and motion

- Every image has alt text; the plane is a focusable button (Enter or Space launches it).
- `prefers-reduced-motion` is respected: the window snaps open and closed, and the plane does not fly.
- Content stays visible without JavaScript (a `<noscript>` rule disables the scroll reveals).

## Project structure

```
src/
  app/            layout.tsx, page.tsx, globals.css, icon.svg, api/contact/route.ts
  components/     StickyNav, Hero, About, Skills, Projects, Contact, Reveal, Footer
  lib/site.ts     name, email, nav links, projects
public/
  fonts/          self-hosted woff2 files
  images/         artwork
```
