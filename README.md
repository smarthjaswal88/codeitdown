# smarth-portfolio

Personal portfolio for a software engineering job search. One visitor in mind:
a hiring manager at an AI product company, on a phone, giving the page about 40
seconds before deciding whether to open the resume.

The claim the site has to prove is that I build the interfaces AI products need —
screens to launch an agent run, watch it stream, and review what it produced
before it ships. The live demo is the centrepiece; everything else stays quiet.

## Running it

```bash
npm install
npm run dev          # http://localhost:3000
npm run build && npm run start
npx tsc --noEmit     # types
npm run lint         # eslint — internal route links must use next/link
```

## Layout

```
app/
  layout.tsx              fonts, metadata, header, skip link
  page.tsx                hero → demo → work → skills → about → contact
  agent-demo/page.tsx     the demo standalone, linkable in applications
  api/run/route.ts        SSE handler; replays recorded runs, optional live mode
  icon.svg                favicon
components/
  hero/ demo/ work/ skills/ about/ contact/ shared/
content/
  profile.ts work.ts skills.ts
  runs/run-success.json run-toolcall.json run-failure.json
  runs/presets.ts         the visitor-facing prompt list (never imports the JSON)
lib/
  gsap.ts                 single plugin-registration point
  useReducedMotion.ts
public/
  resume.pdf
  work/leadforge-dashboard.webp      Lead Forge job list
  work/leadforge-job-detail.webp     one job opened up
  work/hackerrank-orchestrate.webp   Orchestrate certificate
```

### Case-study media

`WorkMedia` in `content/work.ts` has three shapes: `diagram` (the hand-built
Helix architecture diagram), `images` (a stacked gallery of captioned
screenshots), and `none`. Adding a screenshot is a content-only change — drop
the file in `public/work` and add an entry:

```ts
media: {
  kind: "images",
  items: [{ src: "/work/thing.webp", alt: "…", width: 1800, height: 951, caption: "…" }],
}
```

Every image links to its own file, so full size is one click and it still works
with JavaScript off. Screenshots go in as WebP — the two Lead Forge captures came
to 51 KB and 64 KB from 539 KB and 341 KB of PNG. `unoptimized: true` is there
for animated sources, which the optimiser would otherwise flatten to one frame.

## The demo

`POST /api/run` (and `GET` for curl) streams `text/event-stream` with real
per-chunk delays and is abortable mid-run. `GET` makes it easy to see for
yourself:

```bash
curl -N "http://localhost:3000/api/run?run=failure"
```

By default it replays one of three recorded runs from `content/runs`. The
transport, the timings, the abort path and the failure handling are all real —
only the content is fixed, and the panel says so in small type rather than
implying a live model call.

- `run-success.json` — clean run, three tool calls
- `run-toolcall.json` — five tool calls, one rejected by a policy check and regenerated
- `run-failure.json` — fails on an SP-API quota wall before any write lands, and
  carries a separate `retry` track that backs off, reduces batch size and recovers

Live mode is off by default. See `.env.example`; the key is server-side only and
never reaches the client bundle.

## Design notes

The subject matter is observability of machine work, so the page is a cool spec
sheet and the demo is the one dark instrument panel on it. One signal colour
(ultramarine) is reserved for live/active state and focus rings — nothing
decorative is ever coloured. Status labels and elapsed timers are real data
pulled from the stream, not ornament.

Typefaces: Bricolage Grotesque (display), Inter (body), JetBrains Mono (run
logs, statuses, timestamps, tool output — mono because the content genuinely is
machine output). All three through `next/font`, so there is no layout shift.

### Motion

The original brief asked for four or five moments. It is now eight, at the
owner's request, because the site has to visibly demonstrate GSAP rather than
merely depend on it. Each one is still transform/opacity only, still gated on
`prefers-reduced-motion`, and none of it blocks content.

**Above the fold** — nothing here waits on hydration except the eyebrow:

1. **Hero headline** — CSS only, no JavaScript. The H1 is the LCP element, so it
   animates with `transform` alone and never drops below `opacity: 1`. Gating it
   behind hydration cost 2.4s of LCP render delay; this version paints with the
   document and survives a failed bundle.
2. **Sub-headline, meta row, buttons** — CSS stagger via `--hero-step`. Also
   deliberately JS-free so they appear immediately on a slow phone.
3. **Hero eyebrow** — a `ScrambleTextPlugin` decode, ~1.2s. The one text
   animation above the fold, chosen because a small mono label is
   inconsequential to LCP if it lands late. The real text is server-rendered.
4. **Hero backdrop** (`components/shared/Backdrop.tsx`) — a CSS survey grid that
   GSAP moves three ways: a `ScrollTrigger` scrubbed parallax as the hero scrolls
   away, three hairlines drifting on their own slow timelines, and a scan band
   crossing the field. `gsap.quickTo` adds a few pixels of pointer parallax on
   fine-pointer devices only. The grid is ~6% ink and each section keeps its own
   opaque background, so text contrast is still measured against paper.

**Below the fold**, where hydration has certainly happened:

5. **Section headings** — SplitText line masks, reverted on complete so the DOM
   returns to plain text with nothing left to clip on resize.
6. **Mono labels** — ScrambleText decode, so section labels and case-study kind
   lines resolve like a readout settling.
7. **Case-study cards** — staggered rise, `start: top 70%`, no pinning. Card
   titles get their own SplitText line reveal.
8. **Demo micro-states** — streaming caret, active-step pulse, tool rows
   expanding on transform.

Plus a **scroll progress rail** (`ScrollRail.tsx`), a ScrollTrigger-scrubbed
hairline in the signal colour. It is state, not decoration, so unlike everything
else it keeps working under reduced motion — a progress indicator that stops
reporting progress is just broken.

Rules: `useGSAP()` with `{ scope: containerRef }`, never a raw `useEffect`.
`transform` and `opacity` only. Every non-essential animation sits inside
`gsap.matchMedia()` with a `(prefers-reduced-motion: reduce)` branch that sets
end states instantly. `lib/gsap.ts` registers ScrollTrigger and SplitText once;
ScrambleTextPlugin is imported on demand in `lib/scramble.ts`. Note that this
does *not* currently keep it out of the initial bundle — Turbopack merges it into
the shared GSAP chunk, since it resolves from the same package. The dynamic
import still means it is registered only when a container needs it, but do not
count the bytes as deferred: measured, it is in the first load.

Anything tagged `data-animate` is pre-hidden by CSS — but only under a `.js`
class set by a tiny inline script, so with JavaScript off nothing is ever
hidden. **A `data-animate` element must live inside a `<Reveal>`**, or it has
nothing to bring it back. `data-split` opts into the line reveal, `data-scramble`
into the decode.

## Measured

Production build, `/`:

| | |
|---|---|
| First-load JS | 193.3 KB gzipped on `/`, 140.4 KB on `/agent-demo` (plus a 38.5 KB `nomodule` legacy bundle modern browsers never fetch). Budget is 200 KB — 6.7 KB of headroom left, so weigh any new client dependency. |
| Lighthouse `/`, simulated throttling | Performance 95 · Accessibility 100 · Best practices 100 · SEO 100 |
| Lighthouse `/agent-demo` | Performance 97 · Accessibility 100 |
| Lighthouse, observed (4× CPU, slow 4G) | Performance 100 · **LCP 1.5s** · TBT 30ms · CLS 0.001 |
| 360px viewport | no horizontal scroll, no overflowing elements |
| Keyboard | 19 focusable elements after a run, all with visible rings; focus exits cleanly |
| Reduced motion | Lenis never initialises, no element left hidden, caret animation off |

Lighthouse's default simulated LCP reads 2.9s because its model attributes
deferred main-thread work to the LCP path. The observed measurement is 1.5s,
equal to FCP.

## Still open

- **Helix metric** — `content/work.ts` has `metric: null` for Helix, waiting on a
  confirmed agent-runs-per-week figure. It renders nothing until it is set; an
  unverified number would be worse than none.
- **Helix screenshots** — currently an abstract architecture diagram
  (`components/work/HelixDiagram.tsx`). When captures clear internally, change
  that entry to `{ kind: "image", ... }` and drop the file in `public/work`. No
  component changes needed.
- **Lead Forge** — no public repo or deploy yet, so the card renders no link row.
  The two product screenshots are in; the `290,617 US leads` metric is read
  straight off the dashboard capture, so change it if that figure moves.
