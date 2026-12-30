/* main.js — cinematic motion. Needs GSAP 3 (core, ScrollTrigger, SplitText) and Lenis, all in /vendor.
   Rules: reduced motion → no smooth scroll, no scrub, no autoplay, everything in its final state.
          JS or a library missing → the static page stays as it is (readable, videos with controls). */
(() => {
const d = document, html = d.documentElement,
  R = matchMedia('(prefers-reduced-motion: reduce)').matches,
  SAVE = !!(navigator.connection && navigator.connection.saveData),
  FINE = matchMedia('(hover: hover) and (pointer: fine)').matches,
  $ = (s, r = d) => r.querySelector(s), $$ = (s, r = d) => [...r.querySelectorAll(s)],
  G = window.gsap, ST = window.ScrollTrigger, Split = window.SplitText;

const reveal = () => $$('[data-split]').forEach(el => el.style.visibility = 'visible');
if (R || !G || !ST || !Split) { html.classList.remove('intro-pending'); reveal(); return; }   // static page: native video controls, no autoplay

G.registerPlugin(ST, Split);
html.classList.add('motion');
const EXPO = 'expo.out';

/* ── smooth scroll (Lenis, desktop wheel only; touch stays native) ── */
let lenis = null;
if (window.Lenis) {
  lenis = new Lenis({ lerp: .1, smoothWheel: true });
  lenis.on('scroll', ST.update);
  G.ticker.add(t => lenis.raf(t * 1000));
  G.ticker.lagSmoothing(0);
  $$('a[href^="#"]').forEach(a => a.addEventListener('click', e => {
    const t = $(a.getAttribute('href')); if (!t) return;
    e.preventDefault(); lenis.scrollTo(t, { duration: 1.2 }); t.setAttribute('tabindex', '-1'); t.focus({ preventScroll: true });
  }));
}

/* ── text: split into lines, mask-reveal upwards ── */
const splitIn = (el, opts = {}) => {
  el.style.visibility = 'visible';
  Split.create(el, {
    type: 'lines', mask: 'lines', autoSplit: true, linesClass: 'ln', aria: 'none',
    onSplit: s => G.from(s.lines, {
      yPercent: 110, duration: 1.05, ease: EXPO, stagger: .06, delay: opts.delay || 0,
      scrollTrigger: opts.now ? null : { trigger: el, start: 'top 88%', once: true }
    })
  });
};

/* ── video: silent loops play only when in view; never under Save-Data ── */
const play = v => { const p = v.play(); p && p.catch(() => {}); };
const autoLoop = (v, threshold = .35) => {
  if (SAVE) return;
  v.controls = false;
  new IntersectionObserver(([e]) => e.isIntersecting ? (v.preload = 'auto', play(v)) : v.pause(), { threshold }).observe(v);
};

/* ── intro: name assembles, curtain lifts. First visit per session, < 1.2 s, any key or click skips ── */
const intro = () => new Promise(done => {
  let seen = false; try { seen = sessionStorage.getItem('introSeen'); sessionStorage.setItem('introSeen', '1'); } catch (e) {}
  if (seen) { html.classList.remove('intro-pending'); return done(); }
  const o = d.createElement('div');
  o.className = 'intro'; o.setAttribute('aria-hidden', 'true');
  o.innerHTML = '<div class="intro-name">Meryem Çilingir</div><p class="mono intro-skip">Skip</p>';
  d.body.appendChild(o); html.classList.remove('intro-pending');
  const chars = Split.create($('.intro-name', o), { type: 'chars', aria: 'none' }).chars;
  const tl = G.timeline({ onComplete: () => { o.remove(); off(); } });
  tl.from(chars, { yPercent: 105, opacity: 0, duration: .45, ease: EXPO, stagger: .025 })
    .to(o, { yPercent: -100, duration: .55, ease: 'expo.inOut' }, .6)
    .add(done, .75);
  const skip = () => tl.progress(1);
  const off = () => { removeEventListener('keydown', skip); };
  o.addEventListener('click', skip); addEventListener('keydown', skip, { once: true });
});

/* ── odometer: each digit rolls through two cycles and stops on the exact value ── */
const odometer = p => {
  $$('.odo-n', p).forEach((n, k) => {
    const txt = n.textContent; n.setAttribute('aria-hidden', 'true');
    n.insertAdjacentHTML('beforebegin', '<span class="sr">' + txt + '</span>');
    n.innerHTML = '<span class="odo-digits">' + [...txt].map(ch => /\d/.test(ch)
      ? '<span class="odo-col"><i>' + Array.from({ length: 20 }, (_, i) => '<b>' + i % 10 + '</b>').join('') + '<b>' + ch + '</b></i></span>'
      : ch).join('') + '</span>';
    $$('.odo-col i', n).forEach((col, i) => G.fromTo(col, { yPercent: 0 }, {
      yPercent: -100 * 20 / 21, duration: 1.8 + i * .15 + k * .2, ease: 'expo.out',
      scrollTrigger: { trigger: p, start: 'top 85%', once: true }
    }));
  });
};

const mm = G.matchMedia();

/* ── hero ── */
const heroIn = () => {
  splitIn($('#name'), { now: true });
  splitIn($('.hero-line'), { now: true, delay: .25 });
  G.from('.hero-meta', { opacity: 0, y: 12, duration: .9, ease: EXPO, delay: .45 });
};
const reel = $('.reel-video'), full = reel && $('source', reel).src, sound = $('[data-sound]');
if (reel) {
  reel.controls = false; reel.muted = true; reel.loop = true;
  if (!SAVE) { reel.src = reel.dataset.loop; reel.preload = 'auto'; }
  sound.hidden = false;
  new IntersectionObserver(([e]) => { if (!reel.dataset.user && !SAVE) e.isIntersecting ? play(reel) : reel.pause(); }, { threshold: .2 }).observe(reel);
  sound.addEventListener('click', () => {
    reel.dataset.user = 1; sound.hidden = true;
    reel.src = full; reel.loop = false; reel.muted = false; reel.controls = true; reel.currentTime = 0;
    play(reel); reel.focus();
  });
}
mm.add('(min-width: 900px)', () => {
  html.classList.add('cine');
  const tl = G.timeline({ scrollTrigger: { trigger: '.hero', start: 'top top', end: '+=110%', pin: true, scrub: .6 } });
  tl.to('.hero-text', { yPercent: -35, autoAlpha: 0, ease: 'none', duration: .5 }, 0)
    .fromTo('.reel', { scale: 1, borderRadius: 0 }, { scale: .74, borderRadius: 22, ease: 'none', duration: 1 }, 0)
    .to('.reel', { '--shade': 0, ease: 'none', duration: .6 }, 0)
    .fromTo(sound, { autoAlpha: 0, scale: .7 }, { autoAlpha: 1, scale: 1, ease: 'none', duration: .25 }, .75);
  G.set('.reel', { '--shade': .68 });
  return () => html.classList.remove('cine');
});

/* ── project panels ── */
$$('.panel').forEach(p => {
  const media = $('[data-reveal-media]', p), v = $('video', p);
  G.fromTo(media, { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.3, ease: EXPO, scrollTrigger: { trigger: media, start: 'top 82%', once: true } });
  G.fromTo(v, { scale: 1.15 }, { scale: 1, duration: 1.6, ease: EXPO, scrollTrigger: { trigger: media, start: 'top 82%', once: true } });
  $$('[data-split]', p).forEach(el => splitIn(el));
  G.from($$('.mono, .actions', p), { opacity: 0, y: 14, duration: .9, ease: EXPO, stagger: .08, scrollTrigger: { trigger: p, start: 'top 70%', once: true } });
  odometer(p);
  if (v) autoLoop(v);
  mm.add('(min-width: 900px)', () => {
    ST.create({ trigger: p, start: 'top top', end: '+=60%', pin: true, pinSpacing: true });
    G.to(media, { yPercent: -6, ease: 'none', scrollTrigger: { trigger: p, start: 'top top', end: '+=60%', scrub: true } });
  });
});

/* ── marquees: drift, speed and direction follow scroll velocity ── */
$$('.marquee-track').forEach((t, i) => {
  const tw = G.to(t, { xPercent: -50, repeat: -1, ease: 'none', duration: i ? 38 : 28 });
  let to = null;
  ST.create({ onUpdate: s => {
    const v = s.getVelocity() / 300, ts = G.utils.clamp(-6, 6, (v >= 0 ? 1 : -1) * (1 + Math.abs(v)));
    to && to.kill(); tw.timeScale(ts);
    to = G.to(tw, { timeScale: ts > 0 ? 1 : -1, duration: 1.2, ease: 'power3.out' });
  } });
});

/* ── brand gallery: horizontal pinned scroll on desktop, native swipe on touch ── */
const gal = $('.gallery'), track = $('.gallery-track', gal), shots = $$('.shot', gal);
splitIn($('.gallery-head .title'));
$$('video', gal).forEach(v => autoLoop(v, .5));
G.from(shots, { opacity: 0, y: 40, duration: 1, ease: EXPO, stagger: .07, scrollTrigger: { trigger: track, start: 'top 85%', once: true } });
mm.add('(min-width: 900px)', () => {
  const dist = () => track.scrollWidth - innerWidth;
  const skew = G.quickTo(shots, 'skewX', { duration: .5, ease: 'power3' }),
    scale = G.quickTo($$('.shot-media', gal), 'scale', { duration: .5, ease: 'power3' });
  G.to(track, {
    x: () => -dist(), ease: 'none',
    scrollTrigger: {
      trigger: gal, start: 'top top', end: () => '+=' + dist(), pin: true, scrub: .8, invalidateOnRefresh: true,
      onUpdate: s => { const v = G.utils.clamp(-5, 5, s.getVelocity() / -400); skew(v); scale(1 - Math.abs(v) / 120); },
      onLeave: () => { skew(0); scale(1); }, onLeaveBack: () => { skew(0); scale(1); }
    }
  });
});

/* ── end ── */
splitIn($('.talk'));

/* ── cursor + magnetic buttons (fine pointer only) ── */
if (FINE) {
  html.classList.add('has-cursor');
  const c = $('.cursor'), dot = $('span', c),
    x = G.quickTo(c, 'x', { duration: .35, ease: 'power3' }), y = G.quickTo(c, 'y', { duration: .35, ease: 'power3' });
  addEventListener('pointermove', e => { x(e.clientX); y(e.clientY); }, { passive: true });
  $$('[data-cursor]').forEach(el => {
    el.addEventListener('pointerenter', () => { c.classList.add('label'); dot.textContent = el.dataset.cursor; });
    el.addEventListener('pointerleave', () => { c.classList.remove('label'); dot.textContent = ''; });
  });
  $$('[data-magnetic]').forEach(el => {
    const mx = G.quickTo(el, 'x', { duration: .5, ease: 'power3' }), my = G.quickTo(el, 'y', { duration: .5, ease: 'power3' });
    el.addEventListener('pointermove', e => { const r = el.getBoundingClientRect(); mx((e.clientX - r.left - r.width / 2) * .3); my((e.clientY - r.top - r.height / 2) * .3); });
    el.addEventListener('pointerleave', () => { mx(0); my(0); });
  });
}

/* ── start: intro first (if any), then the hero ── */
intro().then(() => d.fonts.ready).then(heroIn).then(() => ST.refresh());
})();
