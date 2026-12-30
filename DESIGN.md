# DESIGN.md — dark cinematic (v2, 2026-12-31)

The site is the proof of the front-end and motion work: cinematic, few words, big visuals.
The engineering depth is one click away, on the case-study pages.

## Palette
| Token     | Hex       | Use                                                              |
|-----------|-----------|------------------------------------------------------------------|
| `--bg`    | `#0C0C10` | Background (the showreel's ink)                                  |
| `--text`  | `#F4F2EE` | Text, primary buttons                                            |
| `--muted` | `#8B8A93` | Secondary text, mono labels (5.7 : 1 on bg)                      |
| `--line`  | `#26262E` | Hairlines, button borders                                        |
| `--amber` | `#E4A85B` | The one accent: hover, cursor, key numbers, № labels (9.3 : 1)   |

No gradients, icons, emoji, boxed card grids or dotted backgrounds. One static grain overlay (SVG noise, 7 %).

## Type (self-hosted, OFL)
- **Inter Tight** 400/600 — display and UI. Hero name 14.5vw desktop, 20vw phone; tracking −0.055em.
- **Instrument Serif italic** — one or two accent words per section (`<em>`).
- **JetBrains Mono** 400 — tiny uppercase labels only.
- Subsets: Basic Latin, Latin-1, Turkish (Ğğ İı Şş), punctuation. 18–30 KB each.

## Home page (index.html)
1. Intro (first visit per session, ≈1.2 s, any key/click skips): name assembles letter by letter, curtain lifts.
2. Hero: name over the AURA loop (OFFSCRIPT's audiovisual record), one line, mono location line.
   Desktop: on scroll a 14 s Tonoz + Adaptif reel (cut from the showreel, 30–44 s) fades in full-screen and scales
   (1 → .72) into a framed player over a dimmed AURA; "Play with sound" plays that reel with its music.
   Phone: AURA behind the name, framed reel below. The full 49 s showreel (with the brand sites) is a link in the gallery.
3. № 01 Tonoz, № 02 Adaptif: pinned full-screen panels (desktop), video clip-reveal + scale 1.15 → 1,
   title mask-reveal, odometer number, stack line, buttons. Marquees between them drift with scroll velocity.
4. № 03 Brand websites & 3D: pinned horizontal gallery (desktop) with velocity skew/scale; native swipe on phones.
5. How I work: four large lines, revealed one by one.
6. Contact: giant "Let's talk" (amber fill on hover) → e-mail; Email, GitHub, LinkedIn, CV, Fiverr (hidden until set).

## Case studies (work/*.html) and the article (writing/)
Dark long-form, 68ch column, 19 px. Exactly one interaction per case study:
Tonoz → "Try to leak it" (isolation layers); Adaptif → question workflow state machine (follows the code).
The outbox and business-date figures live on the draft article. Figures are the verified components from v1,
recoloured through the old CSS variable names in `css/longform.css`.

## Motion
| Effect                 | Spec                                                                 |
|------------------------|----------------------------------------------------------------------|
| Line reveal            | SplitText lines + mask, yPercent 110 → 0, 1.05 s, expo.out, stagger .06 |
| Media reveal           | clip-path inset(100% 0 0 0) → 0, 1.3 s; inner video scale 1.15 → 1, 1.6 s |
| Odometer               | each digit rolls two cycles, 1.8–2.3 s expo.out, ends on the exact value |
| Hero scrub             | pinned 120 %, scrub .6                                                |
| Panels                 | pinned 60 %, media parallax −6 %                                      |
| Gallery                | pinned horizontal scroll, scrub .8, skew ±5°, scale ≥ .96 from velocity |
| Marquee                | 28 s / 38 s loop; timeScale follows scroll velocity, settles in 1.2 s |
| Smooth scroll          | Lenis lerp .1 (wheel only; touch native)                              |
| Cursor                 | 10 px amber dot → 88 px circle with "View"/"Play"/"Email"; magnetic buttons (×.3) |
| Page transitions       | cross-document View Transitions (fade/slide); curtain fallback (js/nav.js) |

Reduced motion: no intro, no smooth scroll, no scrub, no pinning, no autoplay; everything in its final state.
JS off: static layout, posters with controls. Phones: no pinning, no custom cursor.
Performance: ScrollTrigger only for scroll-linked effects; one IntersectionObserver for one-time reveals;
text is split only when it arrives. Background loops are silent 960–1280 px encodes; full files load on demand.
