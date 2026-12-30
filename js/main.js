/* main.js — cinematic motion for the home page. Needs GSAP 3 (core, ScrollTrigger, SplitText) and Lenis (/vendor).
   Reduced motion → no smooth scroll, no scrub, no autoplay; everything in its final state.
   JS or a library missing → the static page stays as it is (readable, videos with posters and controls).
   Performance: ScrollTrigger is used only for scroll-linked effects (hero scrub, panel pins, gallery pin).
   One-time reveals use a single IntersectionObserver, which never forces a layout. */
(() => {
const d = document, html = d.documentElement,
  R = matchMedia('(prefers-reduced-motion: reduce)').matches,
  SAVE = !!(navigator.connection && navigator.connection.saveData),
  FINE = matchMedia('(hover: hover) and (pointer: fine)').matches,
  $ = (s, r = d) => r.querySelector(s), $$ = (s, r = d) => [...r.querySelectorAll(s)],
  G = window.gsap, ST = window.ScrollTrigger, Split = window.SplitText;

const reveal = () => $$('[data-split]').forEach(el => el.style.visibility = 'visible');
if (R || !G || !ST || !Split) { html.classList.remove('intro-pending'); reveal(); return; }

G.registerPlugin(ST, Split);
html.classList.add('motion');
const EXPO = 'expo.out', mm = G.matchMedia();

/* ── one observer for every one-time reveal ── */
const enterFns = new WeakMap();
const io = new IntersectionObserver(es => es.forEach(e => {
  if (!e.isIntersecting) return;
  io.unobserve(e.target); const f = enterFns.get(e.target); enterFns.delete(e.target); f && f();
}), { rootMargin: '0px 0px -10% 0px' });
const onEnter = (el, f) => { if (!el) return; enterFns.set(el, f); io.observe(el); };

/* ── smooth scroll (Lenis on wheel; touch stays native) ── */
let lenis = null;
if (window.Lenis) {
  lenis = new Lenis({ lerp: .1, smoothWheel: true });
  lenis.on('scroll', ST.update);
  G.ticker.add(t => lenis.raf(t * 1000));
  G.ticker.lagSmoothing(0);
  $$('a[href^="#"]').forEach(a => a.addEventListener('click', e => {
    const t = $(a.getAttribute('href')); if (!t) return;
    e.preventDefault(); lenis.scrollTo(t, { duration: 1.2 });
    t.setAttribute('tabindex', '-1'); t.focus({ preventScroll: true });
  }));
}

/* ── text: split into lines (words never break), mask-reveal upwards; measured only when it arrives ── */
const doSplit = (el, delay = 0) => {
  el.style.visibility = 'visible';
  Split.create(el, {
    type: 'lines', mask: 'lines', autoSplit: true, linesClass: 'ln', aria: 'none',
    onSplit: s => G.from(s.lines, { yPercent: 110, duration: 1.05, ease: EXPO, stagger: .06, delay })
  });
};
const splitIn = el => { if (el.dataset.done) return; el.dataset.done = 1; onEnter(el, () => doSplit(el)); };

/* ── video: silent loops load and play only in view; never under Save-Data ── */
const play = v => { const p = v.play(); p && p.catch(() => {}); };
const autoLoop = (v, threshold = .35, ok = () => true) => {
  if (SAVE) return;
  v.controls = false;
  new IntersectionObserver(([e]) => {
    if (e.isIntersecting && ok()) { if (v.dataset.src && !v.getAttribute('src')) v.src = v.dataset.src; v.preload = 'auto'; play(v); }
    else v.pause();
  }, { threshold }).observe(v);
};

/* ── intro: name assembles, curtain lifts. First visit per session, about 1.2 s, any key or click skips ── */
const intro = () => new Promise(done => {
  let seen = false; try { seen = sessionStorage.getItem('introSeen'); sessionStorage.setItem('introSeen', '1'); } catch (e) {}
  if (seen) { html.classList.remove('intro-pending'); return done(); }
  const o = d.createElement('div');
  o.className = 'intro'; o.setAttribute('aria-hidden', 'true');
  o.innerHTML = '<div class="intro-name">Meryem Çilingir</div><p class="mono intro-skip">Skip</p>';
  d.body.appendChild(o); html.classList.remove('intro-pending');
  const chars = Split.create($('.intro-name', o), { type: 'chars', aria: 'none' }).chars;
  const skip = () => tl.progress(1);
  const tl = G.timeline({ onComplete: () => { o.remove(); removeEventListener('keydown', skip); } });
  tl.from(chars, { yPercent: 105, opacity: 0, duration: .45, ease: EXPO, stagger: .025 })
    .to(o, { yPercent: -100, duration: .55, ease: 'expo.inOut' }, .6)
    .add(done, .75);
  o.addEventListener('click', skip); addEventListener('keydown', skip, { once: true });
});

/* ── odometer: each digit rolls through two cycles and stops on the exact value ── */
const odometer = p => {
  const cols = [];
  $$('.odo-n', p).forEach((n, k) => {
    const txt = n.textContent; n.setAttribute('aria-hidden', 'true');
    n.insertAdjacentHTML('beforebegin', '<span class="sr">' + txt + '</span>');
    n.innerHTML = '<span class="odo-digits">' + [...txt].map(ch => /\d/.test(ch)
      ? '<span class="odo-col"><i>' + Array.from({ length: 20 }, (_, i) => '<b>' + i % 10 + '</b>').join('') + '<b>' + ch + '</b></i></span>'
      : ch).join('') + '</span>';
    $$('.odo-col i', n).forEach((col, i) => cols.push([col, 1.8 + i * .15 + k * .2]));
  });
  onEnter($('.odo', p), () => cols.forEach(([col, dur]) => G.fromTo(col, { yPercent: 0 }, { yPercent: -100 * 20 / 21, duration: dur, ease: EXPO })));
};

/* ── hero: AURA behind the name; on desktop the showreel fades in and scales into a framed player ── */
const aura = $('.aura'), reel = $('.reel-video'), sound = $('[data-sound]');
let reelIdle = false;                      // desktop: the showreel loads only once the visitor scrolls
if (aura) autoLoop(aura, .05);
if (reel) {
  const full = $('source', reel).src;
  reel.loop = true; reel.muted = true; reel.dataset.src = reel.dataset.loop;
  autoLoop(reel, .2, () => !reel.dataset.user && !reelIdle);
  sound.hidden = false;
  sound.addEventListener('click', () => {
    reel.dataset.user = 1; sound.hidden = true;
    reel.src = full; reel.loop = false; reel.muted = false; reel.controls = true; reel.currentTime = 0;
    play(reel); reel.focus();
  });
}
const heroIn = () => {
  $('#name').dataset.done = $('.hero-line').dataset.done = 1;
  doSplit($('#name')); doSplit($('.hero-line'), .25);
  G.from('.hero-meta', { opacity: 0, y: 12, duration: .9, ease: EXPO, delay: .45 });
};
mm.add('(min-width: 900px)', () => {
  html.classList.add('cine'); reelIdle = true;
  const tl = G.timeline({ scrollTrigger: {
    trigger: '.hero', start: 'top top', end: '+=120%', pin: true, scrub: .6,
    onUpdate: s => { if (reelIdle && s.progress > .02) { reelIdle = false; if (!SAVE && !reel.dataset.user) { reel.src = reel.dataset.src; play(reel); } } }
  } });
  tl.to('.hero-text', { yPercent: -30, autoAlpha: 0, ease: 'none', duration: .45 }, 0)
    .to('.aura', { opacity: .35, scale: 1.08, ease: 'none', duration: 1 }, 0)
    .fromTo('.reel', { autoAlpha: 0, scale: 1, borderRadius: 0 }, { autoAlpha: 1, ease: 'none', duration: .4 }, .1)
    .to('.reel', { scale: .72, borderRadius: 22, ease: 'none', duration: .9 }, .1)
    .fromTo(sound, { autoAlpha: 0, scale: .7 }, { autoAlpha: 1, scale: 1, ease: 'none', duration: .2 }, .8)
    .to('.reel-cap', { opacity: 1, ease: 'none', duration: .2 }, .85);
  return () => { html.classList.remove('cine'); reelIdle = false; };
});

/* ── project panels: media reveal + text on enter; pinned with a slow parallax on desktop ── */
$$('.panel').forEach(p => {
  const media = $('[data-reveal-media]', p), v = $('video', p), bits = $$('.mono:not(.wake), .actions', p);
  G.set(media, { clipPath: 'inset(100% 0% 0% 0%)' }); G.set(v, { scale: 1.15 }); G.set(bits, { opacity: 0, y: 14 });
  onEnter(media, () => {
    G.to(media, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.3, ease: EXPO });
    G.to(v, { scale: 1, duration: 1.6, ease: EXPO });
  });
  onEnter($('.panel-text', p), () => G.to(bits, { opacity: 1, y: 0, duration: .9, ease: EXPO, stagger: .08 }));
  $$('[data-split]', p).forEach(splitIn);
  odometer(p);
  if (v) autoLoop(v);
  mm.add('(min-width: 900px)', () => {
    G.timeline({ scrollTrigger: { trigger: p, start: 'top top', end: '+=60%', pin: true, scrub: true } })
      .to(media, { yPercent: -6, ease: 'none' });
  });
});

/* ── marquees: drift; speed and direction follow scroll velocity ── */
const tracks = $$('.marquee-track').map((t, i) => G.to(t, { xPercent: -50, repeat: -1, ease: 'none', duration: i ? 38 : 28 }));
let settle = null;
ST.create({ onUpdate: s => {
  const v = s.getVelocity() / 300, ts = G.utils.clamp(-6, 6, (v >= 0 ? 1 : -1) * (1 + Math.abs(v)));
  settle && settle.kill(); tracks.forEach(tw => tw.timeScale(ts));
  settle = G.to(tracks, { timeScale: ts > 0 ? 1 : -1, duration: 1.2, ease: 'power3.out' });
} });

/* ── brand gallery: horizontal pinned scroll on desktop, native swipe on touch ── */
const gal = $('.gallery'), track = $('.gallery-track', gal), shots = $$('.shot', gal);
$$('video', gal).forEach(v => autoLoop(v, .5));
G.set(shots, { opacity: 0, y: 40 });
onEnter(track, () => G.to(shots, { opacity: 1, y: 0, duration: 1, ease: EXPO, stagger: .07 }));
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

/* ── every other split heading (gallery, how I work, contact) and the contact links ── */
$$('[data-split]').forEach(el => el.closest('.hero') || splitIn(el));
const links = $$('.contact-links li:not([hidden])');
G.set(links, { opacity: 0, y: 16 });
onEnter($('.contact-links'), () => G.to(links, { opacity: 1, y: 0, duration: .8, ease: EXPO, stagger: .06 }));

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
intro().then(() => d.fonts.ready).then(heroIn);
})();
