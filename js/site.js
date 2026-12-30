/* site.js — motion and the four signature interactions. Spec: DESIGN.md §5–6. Budget: 8 KB. */
(() => {
const d = document, R = matchMedia('(prefers-reduced-motion: reduce)').matches,
  C = navigator.connection, OK = !R && !(C && C.saveData),
  $ = (s, r = d) => r.querySelector(s), $$ = (s, r = d) => [...r.querySelectorAll(s)],
  wait = (f, ms) => setTimeout(f, R ? 0 : ms);
d.documentElement.classList.add('js');

/* B2 — count up once, stop on the exact text that was in the HTML */
const count = el => {
  if (el.dataset.done) return; el.dataset.done = 1;
  const v = +el.getAttribute('value'), t = el.textContent, suf = t.replace(/[\d,]/g, '');
  if (R || !v) return;
  el.innerHTML = '<span aria-hidden="true"></span><span class="sr">' + t + '</span>';
  const o = el.firstChild, t0 = performance.now();
  const f = now => {
    const p = Math.min(1, (now - t0) / 900);
    o.textContent = Math.round(v * (1 - (1 - p) ** 3)).toLocaleString('en-US');
    p < 1 ? requestAnimationFrame(f) : (el.textContent = t);
  };
  requestAnimationFrame(f);
};

/* B1/B3 — reveal: line drawing and staggered lists are CSS; this only adds .in once */
let obRun = () => {};
const reveal = el => { el.classList.add('in'); $$('[data-count]', el).forEach(count); if (el.id == 'ob') obRun(); };
$$('[data-stagger]').forEach(l => [...l.children].forEach((c, i) => c.style.setProperty('--i', i)));
const io = new IntersectionObserver(es => es.forEach(e => {
  if (e.isIntersecting) { io.unobserve(e.target); reveal(e.target); }
}), { threshold: .2 });
$$('[data-reveal]').forEach(el => R ? reveal(el) : io.observe(el));

/* S1 — tenant isolation: the dot stops at the first layer that is on */
const iso = $('#iso');
if (iso) {
  const cells = $$('[data-layer]', iso), sw = $$('[data-l]', iso), res = $('[data-result]', iso),
    dot = $('.dot', iso), send = $('[data-send]', iso);
  let busy = 0;
  send.hidden = $('[data-switches]', iso).hidden = false;
  const clear = () => cells.forEach(c => c.classList.remove('stop', 'leak', 'flash'));
  sw.forEach(s => s.onchange = () => {
    cells[s.dataset.l - 1].classList.toggle('off', !s.checked);
    clear(); iso.dataset.at = 0;
    res.textContent = 'Layer ' + s.dataset.l + ' is ' + (s.checked ? 'on' : 'off') + '. Send the request again.';
  });
  send.onclick = () => {
    if (busy) return; busy = 1;
    const at = sw.findIndex(s => s.checked) + 1 || 4, ms = R ? 0 : at * 450;
    clear();
    dot.style.setProperty('--d', '0s'); iso.dataset.at = 0; dot.offsetWidth;
    dot.style.setProperty('--d', ms + 'ms'); iso.dataset.at = at;
    res.textContent = 'Sending…';
    setTimeout(() => {
      const c = cells[at - 1];
      c.classList.add(at > 3 ? 'leak' : 'stop'); R || c.classList.add('flash');
      res.textContent = c.dataset.msg; busy = 0;
    }, ms);
  };
}

/* S2 — outbox and inbox: save, (crash), send, handle once */
const ob = $('#ob');
if (ob) {
  const res = $('[data-result]', ob), pipe = $('.pipe', ob),
    [bR, bC, bS] = ['replay', 'crash', 'restart'].map(k => $('[data-' + k + ']', ob));
  let T = [];
  const set = (st, out, p, m) => {
    ob.dataset.step = st;
    out && ($('[data-out]', ob).textContent = 'outbox: ' + out);
    p && ($('[data-pipe]', ob).textContent = p);
    m && (res.textContent = m);
  };
  const run = seq => { T.forEach(clearTimeout); T = seq.map((a, i) => setTimeout(() => set(...a), R ? 0 : i * 650)); };
  const SAVE = [[0, 'empty', 'running', 'A guest checks out of room 204.'],
      [1, 'waiting', 0, 'Saved: the stay and its event, in one transaction.']],
    SEND = [[2, 'sending'], [3], [4, 'sent', 'running', 'Delivered. Housekeeping marked room 204 dirty and made one cleaning task.']];
  bR.hidden = bC.hidden = false;
  bR.textContent = 'Check out a guest';
  bR.onclick = () => { pipe.classList.remove('down'); bS.hidden = true; run(SAVE.concat(SEND)); };
  bC.onclick = () => {
    bS.hidden = true;
    run(SAVE.concat([[1, 0, 'process stopped', 'The process died after the save. The event is still in the outbox, waiting.']]));
    T.push(wait(() => { pipe.classList.add('down'); bS.hidden = false; bS.focus(); }, 1300));
  };
  bS.onclick = () => {
    pipe.classList.remove('down'); bS.hidden = true; bC.focus();
    run([[1, 0, 'running', 'Restarted. The dispatcher finds the waiting event in the outbox.']].concat(SEND));
  };
  obRun = () => R || run(SAVE.concat(SEND));
}

/* S3 — question workflow: select a state, light its outgoing edges */
const sm = $('#sm');
if (sm) {
  const bs = $$('[data-s]', sm), es = $$('[data-from]', sm), ps = $$('[data-pane]', sm);
  const sel = b => {
    const s = b.dataset.s;
    bs.forEach(x => { x.setAttribute('aria-pressed', x == b); x.classList.remove('to'); });
    ps.forEach(p => p.hidden = p.dataset.pane != s);
    es.forEach(e => {
      const on = e.dataset.from.split(' ').includes(s);
      e.classList.toggle('on', on);
      on && e.dataset.to && $('[data-s="' + e.dataset.to + '"]', sm).classList.add('to');
    });
  };
  bs.forEach((b, i) => {
    b.onclick = b.onfocus = () => sel(b);
    b.onkeydown = e => {
      const k = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
      if (k) { e.preventDefault(); bs[(i + k + bs.length) % bs.length].focus(); }
    };
  });
  sel(bs[0]);
}

/* S4 — business date vs calendar date. Steps of 15 min from 22:00; 00:00 = 8, audit 03:00 = 20 */
$$('[data-bd]').forEach(f => {
  const r = $('input', f), now = $('[data-now]', f), cal = $('[data-cal]', f), biz = $('[data-biz]', f),
    w = $('[data-walk]', f), D = ['12 June', '13 June'];
  r.disabled = false;
  const up = () => {
    const v = +r.value, m = (1320 + v * 15) % 1440,
      t = String(m / 60 | 0).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0'),
      after = v >= 8, audit = v >= 20, b = D[+audit];
    now.textContent = t; r.setAttribute('aria-valuetext', t);
    cal.textContent = D[+after]; biz.textContent = b;
    biz.classList.toggle('diff', after && !audit);
    f.dataset.phase = audit ? 'audited' : after ? 'gap' : 'evening';
    if (w) w.innerHTML = 'A walk-in at ' + t + ' is booked for the night of <b>' + b + '</b>' +
      (after && !audit ? ': last night, on the business date.' : '.');
  };
  r.oninput = up; up();
});

/* Video manager: one video at a time; loops only on intent; nothing under reduced motion or Save-Data */
let cur;
d.addEventListener('play', e => { cur && cur != e.target && cur.pause(); cur = e.target; }, true);
const play = v => { const p = v.play(); p && p.catch(() => {}); };
const watch = (el, th, f) => new IntersectionObserver(([e]) => f(e.isIntersecting), { threshold: th }).observe(el);
if (OK) {
  $$('[data-player]').forEach(p => {
    const v = $('video', p), b = $('[data-sound]', p);
    v.controls = false; v.muted = true; b.hidden = false;
    const open = () => { v.controls = true; p.classList.add('has-controls'); };
    v.onended = open;
    b.onclick = () => { p.dataset.user = 1; v.currentTime = 0; v.muted = false; open(); play(v); v.focus(); };
    watch(p, .5, i => p.dataset.user || (i ? play(v) : v.pause()));
  });
  const hover = matchMedia('(hover: hover)').matches;
  $$('[data-loop]').forEach(c => {
    const v = $('video', c), on = () => play(v), off = () => v.pause();
    v.onplaying = () => v.classList.add('on');
    if (hover && c.dataset.loop != 'view') {
      c.addEventListener('pointerenter', on); c.addEventListener('pointerleave', off);
    } else watch(c, .6, i => i ? on() : off());
    c.addEventListener('focusin', on); c.addEventListener('focusout', off);
  });
}
})();
