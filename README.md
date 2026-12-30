# meryemcilingir.github.io

Personal portfolio of Meryem Çilingir. Plain HTML, CSS and one deferred JavaScript file (under 8 KB).
No framework, no build step, no trackers, no cookies, no external requests. Design spec: [DESIGN.md](DESIGN.md).

```
index.html                      the page (all sections)
writing/midnight-bookings.html  article (DRAFT, noindex, not in the sitemap)
404.html                        GitHub Pages "not found" page
css/site.css                    all styles
js/site.js                      motion + the four interactive diagrams
fonts/                          self-hosted subset woff2 + OFL licences
assets/                         posters (.webp, original .jpg kept), videos, CV
og-image.png, og-source.html    Open Graph image and its source
favicon.svg, robots.txt, sitemap.xml, .nojekyll
```

## Run locally

```sh
python -m http.server 8080      # then open http://127.0.0.1:8080
```

## Changing a link or the product name

Every link is listed once in the **SITE CONFIG** comment at the top of `index.html`, with its key.
Each place that uses it carries the same key, e.g. `data-link="email"`. To change one, search for
the old value and replace all (in `index.html` and `writing/midnight-bookings.html`).

- **Hidden until set** (`hidden` attribute): `data-link="fiverr"` and the Ember & Oak "Code" link.
  The Ember & Oak repo's `tests/auth*.test.ts` contain hard-coded `ADMIN_PASSWORD` strings in its history;
  show the link once they are confirmed to be test-only values (or the history is cleaned).
- **Second product name:** each use is `<span data-name="product2">Adaptif</span>`. To rename it,
  replace `data-name="product2">Adaptif<` with `data-name="product2">adaptive-education<`.
- **Video note:** delete the `<span data-link="adaptif-video-note">…</span>` when the video and the
  site use the same name.

## Adding a case study (`<article class="case">`)

Copy the `#adaptif` article in `index.html` (the shorter one) and change:

```html
<article class="grid case" id="new-id" aria-labelledby="new-id-h">
  <p class="margin"><span class="sec-no">№ 04</span>one fact<br>another fact</p>  <!-- margin column -->
  <h2 id="new-id-h">Name</h2>
  <p class="lead">One sentence: what it is and for whom.</p>
  <p class="stack">Tech · Tech · Tech</p>
  <div class="player breakout" data-player data-audio>   <!-- data-audio only if the file has sound -->
    <video controls preload="none" playsinline poster="assets/x-poster.webp" width="1920" height="1080" aria-label="Name in 40 seconds">
      <source src="assets/x.mp4" type="video/mp4">
    </video>
    <button class="btn small sound" type="button" data-sound hidden>Sound on</button>
  </div>
  <h3>Problem</h3> … <h3>What I built</h3> <ul data-stagger data-reveal>…</ul>
  <h3>How I made it correct</h3> … <h3>Results</h3> …
  <p class="links"><a href="…">GitHub</a></p>
  <svg class="end-arch draw" data-reveal viewBox="0 0 120 70" aria-hidden="true" focusable="false"><use href="#arch"/></svg>
</article>
```

Rules: `id` values must be unique; `.breakout` makes a child wider than the reading column;
`<p class="margin note">` before a paragraph puts a small note in the margin on wide screens.
A figure is `<figure class="fig breakout">` with `<figcaption><b>Fig. 3.1</b> …</figcaption>`.

## Adding a work card (`<article class="card">`)

Copy one card inside `<div class="cards">`:

```html
<article class="card" data-loop>
  <div class="media">
    <img src="assets/work/name.webp" alt="What the poster shows" width="960" height="540" loading="lazy" decoding="async">
    <video muted loop playsinline preload="none" aria-hidden="true" tabindex="-1"><source src="assets/work/name.mp4" type="video/mp4"></video>
  </div>
  <h3>Name <span class="tag">Concept project</span></h3>
  <p>One line.</p>
  <p class="stack">Tech · Tech</p>
  <p class="links"><a href="https://…">Live site</a><a href="https://github.com/…">Code</a></p>
</article>
```

The loop (5 s, muted, under ~1 MB) plays on hover or keyboard focus, or when 60 % in view on touch
screens. Only one video plays at a time, and none under reduced motion or Save-Data.
Keep "Concept project" on anything that is not client work.

Poster: `ffmpeg -i name.jpg -vf "scale='min(800,iw)':-2" -c:v libwebp -quality 72 name.webp`

## Open Graph image

Edit `og-source.html`, serve the folder, and take a 1200×630 screenshot of it as `og-image.png`
(any headless Chrome; e.g. `chrome --headless --screenshot=og-image.png --window-size=1200,630 http://127.0.0.1:8080/og-source.html`).

## Publishing the article

When the draft in `writing/midnight-bookings.html` is final: remove its `<meta name="robots" content="noindex">`,
the DRAFT comment and the draft banner; remove `hidden` from `<section id="writing">` and from the
"How I found and fixed it" link in Fig. 1.3; add the URL to `sitemap.xml`.

## Checks before a release

- Lighthouse (mobile and desktop): Performance ≥ 95 / 100, Accessibility, Best Practices, SEO 100.
- axe-core: no violations. `html-validate`: no errors.
- Reduced motion on: everything shows its final state, no video autoplays.
- JavaScript off: every diagram shows its static state; nothing is hidden.
- Every external link answers 200. No file over 25 MB.

## Licences

Fonts: Source Serif 4 and IBM Plex, SIL Open Font License 1.1 (`fonts/OFL-*.txt`).
Content and code © 2026 Meryem Çilingir.
