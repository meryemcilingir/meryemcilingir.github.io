# DESIGN.md — meryemcilingir.github.io

An engineering notebook. The page should read like something an engineer wrote down carefully,
and its motion should behave like the systems it describes. Nothing moves to decorate.

---

## 1. Palette

| Token            | Hex       | Use                                                                 | Contrast on cream |
|------------------|-----------|---------------------------------------------------------------------|-------------------|
| `--paper`        | `#F5F0E6` | Page background                                                     | —                 |
| `--paper-deep`   | `#EDE6D8` | Diagram panels, code/ledger strips, card poster frame               | —                 |
| `--ink`          | `#1B2A4A` | Text, diagram lines, buttons                                        | 12.9 : 1          |
| `--ink-soft`     | `#4A5670` | Secondary text, captions, mono labels                               | 6.5 : 1 (AA)      |
| `--clay`         | `#8A4B2A` | The one thing that matters per diagram; links on hover; progress    | 5.9 : 1 (AA)      |
| `--rule`         | `#CFC7B6` | Hairlines, grid dots, card borders. Never used for text.           | decorative        |
| `--focus`        | `#8A4B2A` | 2 px focus ring, 3 px offset                                        | 5.9 : 1 vs paper  |

- Background carries the same faint dot grid as the Tonoz poster: a 24 px SVG pattern in
  `--rule` at 55 % opacity, as a data-URI `background-image` (no CSS gradients anywhere).
- Clay appears at most once per diagram. If two things look clay, one of them is wrong.
- No dark mode in v1 (the video and posters are cream); `color-scheme: light`.

## 2. Type

Self-hosted woff2, Latin + Latin Extended subset (Turkish ç ğ ı İ ö ş ü, plus `№ · → ← ×`),
`font-display: swap`. Licence: SIL OFL 1.1 for all three, copied to `/fonts/OFL.txt`.

| File                                   | Role                         | Preload |
|----------------------------------------|------------------------------|---------|
| `source-serif-4-600.woff2`             | h1, h2, h3                   | yes     |
| `ibm-plex-sans-400.woff2`              | body                         | yes     |
| `ibm-plex-sans-600.woff2`              | buttons, strong              | no      |
| `ibm-plex-mono-400.woff2`              | labels, dates, numbers       | no      |
| `ibm-plex-mono-500.woff2`              | ledger and counter numbers   | no      |

Fallback stacks are metric-matched with `size-adjust` so the swap does not shift layout
(Georgia for serif, Arial for sans, Courier New for mono).

Scale (fluid between 360 px and 1280 px; base 1.125 rem = 18 px body):

| Step        | Font        | Size                                   | Line-height | Notes                          |
|-------------|-------------|----------------------------------------|-------------|--------------------------------|
| `display`   | Serif 600   | `clamp(2.75rem, 2rem + 4vw, 5rem)`     | 1.02        | Name only, tracking −0.015em   |
| `h2`        | Serif 600   | `clamp(2rem, 1.6rem + 2vw, 3rem)`      | 1.1         | Section titles                 |
| `h3`        | Serif 600   | `1.5rem`                               | 1.25        | Sub-heads in case studies      |
| `lead`      | Sans 400    | `clamp(1.25rem, 1.1rem + .7vw, 1.5rem)`| 1.45        | Hero claim, section intros     |
| `body`      | Sans 400    | `1.125rem`                             | 1.6         | Max 68ch                       |
| `small`     | Sans 400    | `0.9375rem`                            | 1.5         | Captions, notes                |
| `label`     | Mono 400    | `0.8125rem`, uppercase, +0.08em        | 1.4         | `№ 01`, dates, stack lines     |
| `number`    | Mono 500    | `clamp(2.25rem, 1.8rem + 2vw, 3.5rem)` | 1           | Ledger, counters; tabular-nums |

## 3. Spacing and layout

8 px base: `--s1 .5rem · --s2 1rem · --s3 1.5rem · --s4 2rem · --s5 3rem · --s6 5rem · --s7 8rem`.
Sections are separated by `--s7` and a single hairline. No boxes around sections.

One CSS grid on `<main>` with named lines, so any child picks its width with one class:

```
|  gutter  | margin column |      reading column (68ch)      |  breakout  | gutter |
[full-start [margin-start   [content-start      content-end]  breakout-end] full-end]
                             <--------------- .breakout (max 1120px) ------------->
```

- `.prose` (default): content column, ~68ch.
- `.breakout`: diagrams, video, work grid. Up to 1120 px, centred on the reading column.
- `.margin-note`: sits in the margin column from 1200 px up (sticky section number, small notes,
  e.g. "ADR-0003"); below 1200 px it falls inline above the heading as a mono label.
- The reading-progress hairline lives on the left edge of the margin column.

Breakpoints: 640 px (two-column cards), 960 px (diagrams switch from vertical to horizontal),
1200 px (margin column appears).

## 4. Components

All are copy-paste HTML blocks; README.md documents each with its required attributes.

- **Section header** — `<header class="sec">`: mono `№ 01` in the margin, serif h2, one-line
  lead. Ends with the small arch glyph on the hairline (section ends only).
- **Button** — 44 px min height, 1 px ink border, square corners (2 px radius), Plex Sans 600.
  Primary: ink fill, paper text. Secondary: transparent. Hover: clay border. Focus: clay ring.
- **Ledger** — a single row of mono numbers separated by `·`, each `<data value="228">`.
  Wraps to two lines on mobile, never to a stacked card grid.
- **Case study** (`<article class="case">`): margin № · title · meta line (stack in mono,
  releases) · lead video · Problem / What I built / How I made it correct / Results, each an
  `h3` · signature diagrams as `.breakout` figures · links row.
- **Figure** (`<figure class="fig">`): `--paper-deep` panel, hairline border, inline SVG,
  controls row below in mono, a `<figcaption>` with "Fig. 1.2 —" in mono and one sentence.
- **Player** (`<div class="player">`): `<video preload="none" poster>` + "Sound on" button +
  transcript-free caption. Uses the shared video manager (one video plays at a time).
- **Work card** (`<article class="card">`): 16:9 poster `<img>` with the loop `<video>` stacked
  on top (hidden until playing), name in serif, one line, stack in mono, `Concept project`
  label in a hairline box, links. The whole card is not one link (two links inside); the poster
  area is a focusable `<a>` to the live site or code, which also triggers the loop.
- **Arch** — one SVG `<symbol id="arch">` (a single semicircular arch with a keystone tick),
  reused at: hero (large, behind the name), section ends (24 px), 404 (large, broken keystone).

## 5. Motion

Global rules
- Easing token `--ease: cubic-bezier(.2,.7,.2,1)`. Durations 300–700 ms unless noted.
- Everything starts from the final, readable state in the HTML. JS adds `.js` to `<html>`,
  and only then are elements put into their "before" state. No JS → no hidden content.
- `@media (prefers-reduced-motion: reduce)`: all transitions and animations are `none`; the
  JS checks the same query and jumps every diagram to its final state; signature interactions
  still work, but state changes are instant (the dot appears at its stop, no travel).
- One shared `IntersectionObserver` (threshold .35, fires once) adds `.in` to `[data-reveal]`.

| # | Animation                  | What it explains                         | Mechanics                                                                 | Duration / easing                     |
|---|----------------------------|------------------------------------------|---------------------------------------------------------------------------|---------------------------------------|
| B1| SVG line draw              | Diagrams are drawn, not pasted           | `pathLength="1"`, `stroke-dasharray:1`, offset 1 → 0 on `.in`             | 700 ms, `--ease`, 60 ms stagger/path  |
| B2| Number count-up            | Numbers are the hero                     | rAF from 0 to `<data value>`; final frame writes the exact text; `aria-live` off, real value always in DOM for SR | 900 ms ease-out (single exception to 700 ms cap; noted) |
| B3| List fade-in               | Reading order                            | `opacity 0→1`, `translateY 6px→0`, `--i` index × 50 ms delay              | 400 ms, `--ease`                      |
| B4| Reading progress hairline  | Where you are in a long page             | `animation-timeline: scroll(root)`; `scaleY 0→1` on a 1 px clay line; `@supports` only | linked to scroll                      |
| H1| Hero arch draw             | The motif, once                          | B1 on the arch path, on load, behind the name                             | 1200 ms, `--ease` (hero only)         |
| S1| Isolation "try to leak it" | Defence in depth: each layer refuses alone | see §6.1                                                                | dot 500 ms/segment, flash 300 ms      |
| S2| Outbox / inbox             | Event and state commit together          | see §6.2                                                                  | 4 steps × 600 ms                      |
| S3| Question workflow          | Who may move what                        | see §6.3                                                                  | 300 ms highlight                      |
| S4| Business-date clock        | The midnight bug                         | see §6.4                                                                  | instant (direct manipulation)         |
| V | Work-card loops            | Show the real work                       | see §6.5                                                                  | 200 ms poster→video crossfade         |

## 6. Signature interactions

### 6.1 Tenant isolation — "try to leak it" (Tonoz)

```
 Hotel A ──●──▶ ┃ 1 EF Core filter ┃ ── ┃ 2 PostgreSQL RLS ┃ ── ┃ 3 DB role, no BYPASSRLS ┃ ──▶ Hotel B rows
                  [x] on                 [x] on                  [x] on
```
- Static (no JS): dot drawn stopped at layer 1, layer 1 outlined in clay, label "refused".
- Button "Send a request from Hotel A for Hotel B's data". Dot (clay, r=5) moves along the path
  with `transform: translateX()`; stops at the first layer whose toggle is on; that layer's
  outline flashes clay and shows `refused` in mono; the result line (live region) says
  "Refused at layer 2: PostgreSQL row-level security."
- Toggles are real `<input type="checkbox" role="switch">` with labels. Layer 3 toggle exists
  but is the last line. All three off: dot reaches "Hotel B rows", the rows turn clay, text:
  "This is why there are three."
- Below: ledger `228 checks · 185 endpoints · 0 leaks` (B2) and the rule, set as a pull quote:
  "A check only counts if the request reached the code that must refuse it."
- Source: README tenant isolation suite, `tenant-isolation.json`, ADR-0002, ADR-0012.

### 6.2 Outbox and inbox (Tonoz)

```
 ┌ FrontDesk ─────────────────┐                 ┌ Housekeeping ─────────┐
 │ stays table   ▓▓▓  ← same  │   dispatcher    │ inbox  ▓▓▓  (dedupe)  │
 │ outbox        ▓▓▓  ← tx    │ ──── ● ───────▶ │ handler runs once     │
 └────────────────────────────┘   [crash here]  └───────────────────────┘
```
- On `.in`: step 1 the event chip appears in FrontDesk; step 2 the stays row and the outbox row
  fill together (one shared animation, one bracket labelled "one transaction"); step 3 the chip
  travels to Housekeeping's inbox; step 4 the inbox row fills, "handled once".
- "Crash here" button (between step 2 and 3): the process line goes grey with `process stopped`;
  the outbox row stays filled with `waiting`; a "Restart" button (focus moves to it) resumes and
  the chip is delivered. If pressed again later, the inbox shows "already handled, skipped".
- Sentence: "If the process dies after the save, the event is still in the outbox, so nothing is
  lost; the inbox remembers what it handled, so nothing runs twice."
- Source: ADR-0001, ADR-0003. Module names are real (FrontDesk, Housekeeping).

### 6.3 Question workflow as a state machine (Adaptif)

From the code (`question.rules.ts`, `questions.service.ts`, `publish-workflow.ts`,
`permission.model.ts`), not the README diagram. A question has a `state`
(Draft, Review, Published, Archived) and, while in Review, a `reviewStatus`
(Under review, Revision requested, Approved). Drawn as one machine with Review as a dashed
group containing its three sub-states:

| From                | To                  | Who                     | Rule in code                                       |
|---------------------|---------------------|-------------------------|----------------------------------------------------|
| Draft               | Under review        | Instructor              | `question:write`; only from Draft                  |
| Under review        | Approved            | Assessment specialist   | `question:publish`                                 |
| Under review        | Revision requested  | Assessment specialist   | reason required (request revision or reject)       |
| Revision requested  | Under review        | Instructor              | resubmit                                           |
| Approved            | Published           | Assessment specialist   | valid answer shape and at least one learning outcome |
| Review (any)        | Draft               | Assessment specialist   | withdraw                                           |
| Published           | Archived            | Assessment specialist   |                                                    |
| Archived            | Draft               | Assessment specialist   | never straight back to Published                   |

- Nodes are `<button>`s laid over the SVG edges; arrow keys move between states; focus or click
  selects one. The selected node and its outgoing edges go clay; the panel lists "Who can move
  it, to where, and the rule". Other four roles: "cannot change a question's state".
- Static (no JS): full table above, under the diagram, with Draft pre-selected in the drawing.
- Small note: "Two assessment specialists cannot decide on the same question at once: the
  write checks the version and returns 409." (optimistic concurrency in `patch()`).

### 6.4 Business date vs calendar date (writing page; teaser in Tonoz)

```
 22:00 ───────── 00:00 ───────── 02:00 ──── night audit ──── 04:00
                  ▲ calendar flips              ▲ business date flips
 Calendar date       │ 14 Mar │ 15 Mar ───────────────────────────────
 Hotel business date │ 14 Mar ────────────────────│ 15 Mar ──────────
                                  ● walk-in 02:00 → 14 Mar (business row, clay)
```
- `<input type="range">` 22:00–04:00 in 15-min steps, labelled, `aria-valuetext="02:00"`.
- Calendar row flips at 00:00. Business row flips at the night audit marker. A "walk-in booked"
  pin at 02:00 drops onto the business-date row in clay.
- Night audit in Tonoz is run by the front desk, not at a fixed hour. The marker is set at
  03:00 and labelled "night audit (run by the front desk; 03:00 here)". Static: slider at 02:00.
- Teaser in Tonoz is the same component at 320 px wide, slider only, linking to the article.

### 6.5 Work-card loops (video manager)

- `<video muted loop playsinline preload="none" poster>`, no `src` until first needed
  (`data-src`). Triggers: pointer enter / focus-within (desktop), or 60 % in view on
  `(hover: none)` devices.
- A single manager pauses any other playing video first (cards, showreel, case-study leads).
- Disabled entirely under reduced motion and `navigator.connection.saveData`.
- Lead videos (showreel, Tonoz 30 s, Adaptif 40 s): muted autoplay when 50 % in view, pause when
  out of view; "Sound on" button restarts from 0 with sound and shows controls. No autoplay under
  reduced motion (poster + play button only). Posters are the LCP-safe images; videos never
  load before interaction or scroll.

## 7. Page layout

```
index.html
 ├─ Hero            name · role · claim · 3 buttons · location line · ledger · arch
 ├─ Showreel        breakout player + one line
 ├─ № 01 Tonoz      case study: lead video · S1 · S2 · built · quality · AI concierge · S4 teaser · walkthrough · links
 ├─ № 02 Adaptif    case study: lead video · features · S3 · links (live demo note)
 ├─ How I work      four numbered items, no icons
 ├─ № 03 Smaller    six cards (OFFSCRIPT = one entry with two loops)
 ├─ Writing         (hidden until approved) card with mini clock
 ├─ Freelance       one line + email (+ Fiverr when set)
 ├─ About           TODO + neutral draft
 └─ Contact         email · GitHub · LinkedIn · arch end
writing/midnight-bookings.html   S4 at top, 600–900 words, DRAFT
404.html                          broken-keystone arch, link home
```

Config block: a single `<script type="application/json" id="site-config">` at the top of
`index.html` would need JS; instead links live in one commented HTML block at the top that
lists every URL, and each link carries `data-link="email|github|linkedin|cv|fiverr|offscript"`
so a search-and-replace on that block is the only edit (documented in README).

## 8. Budgets

- JS: one deferred `site.js`, hand-written, ≤ 8 KB uncompressed. The diagrams' states live in
  HTML/CSS classes; JS only toggles classes and moves the dot.
- CSS: one file, target ≤ 20 KB.
- Fonts: ~5 subset files, ~15–25 KB each.
- Above the fold: HTML + CSS + 2 fonts + no images except the hero SVG. Showreel poster is
  `loading="lazy"` unless it is in the first viewport on desktop (then `fetchpriority="high"`).
