# meryemcilingir.github.io

Personal portfolio of Meryem Çilingir. Plain HTML, CSS and JavaScript, no framework and no build step.
GSAP 3 (core, ScrollTrigger, SplitText) and Lenis are self-hosted in `/vendor`. No trackers, no cookies,
no external requests. Design spec: [DESIGN.md](DESIGN.md).

```
index.html                      home: intro, hero + showreel, project panels, brand gallery, how I work, contact
work/tonoz.html, irl.html,      case studies (Tonoz and Adaptif: one interaction each; irl: screenshots)
  adaptif.html
writing/midnight-bookings.html  article (DRAFT, noindex, not in the sitemap)
404.html                        GitHub Pages "not found" page
css/main.css                    home page styles
css/longform.css                case studies, article, 404 (includes the recoloured interactive figures)
js/main.js                      home page motion (needs /vendor)
js/site.js                      the interactive figures (isolation, outbox, state machine, business date) and players
js/nav.js                       page-transition fallback (curtain) for browsers without cross-document View Transitions
vendor/                         gsap.min.js, ScrollTrigger.min.js, SplitText.min.js (GSAP standard licence, see file headers), lenis.min.js (MIT)
fonts/                          Inter Tight, Instrument Serif italic, JetBrains Mono (subset woff2, OFL)
assets/                         posters (.webp, originals kept), videos, silent loops (*-loop.mp4), CV
og-image.png, og-source.html    Open Graph image and its source
```

## Run locally

```sh
python -m http.server 8080      # then open http://127.0.0.1:8080
```
The intro plays once per browser session; open a new tab or window to see it again.

## Changing a link or the product name

Every link is listed in the **SITE CONFIG** comment at the top of `index.html`, with its key.
Each place that uses it carries the same key, e.g. `data-link="email"`. To change one, search for
the old value and replace all (in `index.html`, `work/*.html` and `writing/midnight-bookings.html`).

- **Hidden until set** (`hidden` attribute): the Fiverr link in the contact list, and the Ember & Oak "Code" link.
  The Ember & Oak repo's `tests/auth*.test.ts` contain hard-coded `ADMIN_PASSWORD` strings in its history;
  show the link once they are confirmed to be test-only values (or the history is cleaned).
- **Second product name:** each use is `<span data-name="product2">Adaptif</span>`. To rename it,
  replace `data-name="product2">Adaptif<` with `data-name="product2">adaptive-education<`.
- **Video note:** delete the `<span data-link="adaptif-video-note">…</span>` on `work/adaptif.html`
  when the video and the site use the same name.

## Adding a project panel (home page)

Copy the `<section class="panel" id="tonoz">` block. Add `flip` to the class to put the video on the left.
`data-split` on a heading or line gives it the line reveal; `.odo-n` spans roll like an odometer.
Give the panel a silent loop: `ffmpeg -i in.mp4 -an -vf scale=960:-2 -c:v libx264 -crf 30 -movflags +faststart x-loop.mp4`.

## Adding a gallery item

Copy one `<article class="shot">` inside `.gallery-track`. Keep "Concept project" on anything that is not
client work. Poster: `ffmpeg -i name.jpg -vf "scale='min(800,iw)':-2" -c:v libwebp -quality 72 name.webp`.

## Adding a case study page

Copy `work/adaptif.html`. Sections are `<section class="part">` with an `<h2>`; wide media gets `class="breakout"`.
Keep exactly one interactive figure per page.

## Open Graph image

Edit `og-source.html`, serve the folder, and take a 1200×630 screenshot of it as `og-image.png`
(e.g. `chrome --headless --screenshot=og-image.png --window-size=1200,630 http://127.0.0.1:8080/og-source.html`).

## Publishing the article

When the draft in `writing/midnight-bookings.html` is final: remove its `<meta name="robots" content="noindex">`,
the DRAFT comment and the draft banner; link it from the home page or the Tonoz case study; add it to `sitemap.xml`.

## Checks before a release

- Lighthouse: Performance ≥ 90 mobile, ≥ 98 desktop; Accessibility, Best Practices, SEO 100.
  Measure on a machine with free memory: on a loaded 8 GB machine scores drop by 10–25 points for every page.
- axe-core with motion on and with reduced motion: no violations. `html-validate`: no errors.
- Reduced motion: no intro, no smooth scroll, no pinning, no autoplay; everything in its final state.
- JavaScript off: readable static page, posters with controls.
- Every external link answers 200. No file over 25 MB.

## Licences

Fonts: Inter Tight, Instrument Serif, JetBrains Mono — SIL Open Font License 1.1 (`fonts/OFL-*.txt`).
GSAP: GreenSock standard no-charge licence (https://gsap.com/standard-license). Lenis: MIT (`vendor/LICENSE-lenis.txt`).
AURA footage: a capture of OFFSCRIPT's AURA concept, also by Meryem Çilingir.
Content and code © 2026 Meryem Çilingir.
