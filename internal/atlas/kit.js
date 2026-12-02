/* Lab Atlas kit: shared drawing helpers. Load before emblems/*.js and before a page's own script. */
(function () {
  'use strict';
  const f2 = n => (Math.round(n * 100) / 100).toString();
  function mulberry32(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  const seedOf = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return h >>> 0; };

  // ---- path builders (any units; emblems use unit coords, roughly within radius 0.8) ----
  const line = (x1, y1, x2, y2) => `M${f2(x1)},${f2(y1)}L${f2(x2)},${f2(y2)}`;
  const rect = (x, y, w, h) => `M${f2(x)},${f2(y)}h${f2(w)}v${f2(h)}h${f2(-w)}Z`;
  const ellipse = (cx, cy, rx, ry = rx) => `M${f2(cx - rx)},${f2(cy)}a${f2(rx)},${f2(ry)} 0 1,0 ${f2(2 * rx)},0a${f2(rx)},${f2(ry)} 0 1,0 ${f2(-2 * rx)},0`;
  const poly = (pts, close = false) => pts.map(([x, y], i) => `${i ? 'L' : 'M'}${f2(x)},${f2(y)}`).join('') + (close ? 'Z' : '');
  const curve = (fn, n = 40) => poly(Array.from({ length: n + 1 }, (_, i) => fn(i / n)));
  const arrow = (x1, y1, x2, y2, s = .09) => { const a = Math.atan2(y2 - y1, x2 - x1); return line(x1, y1, x2, y2) + line(x2, y2, x2 - Math.cos(a - .5) * s, y2 - Math.sin(a - .5) * s) + line(x2, y2, x2 - Math.cos(a + .5) * s, y2 - Math.sin(a + .5) * s); };
  const qpt = (P, u) => { const [a, b, c] = P, m = 1 - u; return [m * m * a[0] + 2 * m * u * b[0] + u * u * c[0], m * m * a[1] + 2 * m * u * b[1] + u * u * c[1]]; };
  const qpath = P => `M${f2(P[0][0])},${f2(P[0][1])}Q${f2(P[1][0])},${f2(P[1][1])} ${f2(P[2][0])},${f2(P[2][1])}`;

  // ---- pebble outlines ----
  function pebble(seed, r, n = 12) {
    const R = mulberry32(seed); const ph = R() * Math.PI * 2, a = .09 + .11 * R(), b = .04 + .04 * R();
    return Array.from({ length: n }, (_, i) => { const th = i / n * Math.PI * 2; const d = r * (1 + a * Math.cos(2 * (th - ph)) + b * Math.cos(3 * th + ph) + .05 * (R() - .5)); return [Math.cos(th) * d, Math.sin(th) * d]; });
  }
  function closed(pts, dx = 0, dy = 0) {
    const n = pts.length; let s = `M${f2(pts[0][0] + dx)},${f2(pts[0][1] + dy)}`;
    for (let i = 0; i < n; i++) {
      const p0 = pts[(i - 1 + n) % n], p1 = pts[i], p2 = pts[(i + 1) % n], p3 = pts[(i + 2) % n];
      s += `C${f2(p1[0] + (p2[0] - p0[0]) / 6 + dx)},${f2(p1[1] + (p2[1] - p0[1]) / 6 + dy)} ${f2(p2[0] - (p3[0] - p1[0]) / 6 + dx)},${f2(p2[1] - (p3[1] - p1[1]) / 6 + dy)} ${f2(p2[0] + dx)},${f2(p2[1] + dy)}`;
    }
    return s + 'Z';
  }
  function scribble(seed, rx, ry) {
    const R = mulberry32(seed + 9); const a0 = R() * Math.PI * 2; let s = '';
    for (let i = 0; i <= 48; i++) { const u = i / 48, a = a0 + u * Math.PI * 2 * 1.1, k = 1 + .07 * u + .02 * Math.sin(3 * a); s += `${i ? 'L' : 'M'}${f2(Math.cos(a) * rx * k)},${f2(Math.sin(a) * ry * k)}`; }
    return s;
  }

  // ---- emblems: window.EMBLEMS[slug] = () => [{d, acc, fill, w, o, dash}] in unit coords ----
  window.EMBLEMS = window.EMBLEMS || {};
  function emblemSVG(slug, scale) {
    const fn = window.EMBLEMS[slug]; if (!fn) return '';
    return `<g transform="scale(${f2(scale)})">` + fn().map(p => {
      const stroke = p.fill ? 'none' : (p.acc ? 'var(--accent)' : 'var(--ink)');
      const fill = p.fill ? (p.acc ? 'var(--accent)' : 'var(--ink)') : 'none';
      return `<path d="${p.d}" fill="${fill}" stroke="${stroke}" stroke-width="${f2(.8 * (p.w || 1))}" stroke-linecap="round" stroke-linejoin="round"${p.dash ? ` stroke-dasharray="${p.dash}"` : ''} opacity="${p.o == null ? 1 : p.o}" vector-effect="non-scaling-stroke"></path>`;
    }).join('') + `</g>`;
  }
  // A stone centred at (0,0): paper fill, clipped emblem, outline, faint second sketch line.
  function stoneSVG(slug, r, opts = {}) {
    const seed = opts.seed != null ? opts.seed : seedOf(slug);
    const pts = pebble(seed, r), d = closed(pts), id = `clip-${slug}-${Math.round(r)}`;
    const sketch = closed(pts.map(([x, y], i) => { const R = mulberry32(seed * 31 + i); return [x * 1.025 + (R() - .5) * 1.6, y * 1.025 + (R() - .5) * 1.6]; }));
    return `<path d="${d}" fill="var(--paper)"></path><clipPath id="${id}"><path d="${d}"></path></clipPath>` +
      `<g clip-path="url(#${id})">${emblemSVG(slug, r * .9)}</g>` +
      `<path d="${d}" class="st outline" stroke-width="${opts.w || 1.2}"${opts.dashed ? ' stroke-dasharray="2.2 3.2"' : ''}></path>` +
      `<path d="${sketch}" class="st" stroke-width=".6" opacity=".35"></path>`;
  }
  function bigStone(svgEl, slug) {
    svgEl.setAttribute('viewBox', '-150 -150 300 300');
    svgEl.innerHTML = stoneSVG(slug, 118, { w: 1.5 });
  }

  // ---- figure text + escaping ----
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const T = (x, y, txt, cls = '', extra = '') => `<text x="${f2(x)}" y="${f2(y)}" class="t ${cls}" ${extra}>${esc(txt)}</text>`;
  const HATCH = `<pattern id="hatch" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="5" class="hatch-line"></line></pattern>`;

  const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  // Fixed-step loop. sim = { step(dt), render() }. Pre-simulates `presim` seconds so the first frame is complete.
  // Pauses off-screen and on hidden tabs. With reduced motion it pre-simulates `presimReduced` and renders once.
  function runLoop(sim, figEl, opts = {}) {
    const presim = opts.presim ?? 12, presimReduced = opts.presimReduced ?? 40;
    const speed = () => (typeof opts.speed === 'function' ? opts.speed() : 1);
    const warm = s => { for (let i = 0, n = Math.round(s * 60); i < n; i++) sim.step(1 / 60); };
    warm(reduced() ? presimReduced : presim); sim.render();
    if (reduced()) return { warm, still: true };
    let on = true, last = 0, acc = 0, raf = 0;
    const loop = now => {
      raf = 0; if (!on || document.hidden) { last = 0; return; }
      if (last) { acc += Math.min(.1, (now - last) / 1000) * speed(); let n = 0; while (acc > 1 / 60 && n < 40) { sim.step(1 / 60); acc -= 1 / 60; n++; } }
      last = now; sim.render(); raf = requestAnimationFrame(loop);
    };
    new IntersectionObserver(([e]) => { on = e.isIntersecting; if (on && !raf) raf = requestAnimationFrame(loop); }).observe(figEl);
    document.addEventListener('visibilitychange', () => { if (!document.hidden && !raf) raf = requestAnimationFrame(loop); });
    raf = requestAnimationFrame(loop);
    return { warm, still: false };
  }

  window.Kit = { f2, mulberry32, seedOf, line, rect, ellipse, poly, curve, arrow, qpt, qpath, pebble, closed, scribble, emblemSVG, stoneSVG, bigStone, esc, T, HATCH, reduced, runLoop };
})();
