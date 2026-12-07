/* 16 CNN으로 시작하는 의료 인공지능 — 본문 그림 (2026-11-10 특강의 도식·그래프·의료 영상을 모두 새로 그림; 영상은 단순한 도형으로 합성한 모형) */
(function () {
  const R = String.raw;
  const FK = window.FK, MF = window.MF;
  const T = FK.T, f1 = FK.f1;
  const up = (x1, y1, x2, y2, c = 'ax') => FK.A(x1, y1, x2, y2, c, 7);
  const bx = (x, y, w, h, label, cls = 'bm', s) => FK.R(x, y, w, h, cls) + T(x + w / 2, y + h / 2 + 4, label, { c: 'em', s });
  const tri = (x, y) => FK.P(`M${f1(x)},${f1(y - 4)}L${f1(x + 4)},${f1(y + 3)}L${f1(x - 4)},${f1(y + 3)}Z`, 'vl');

  // ---- synthetic medical pictures: every image below is computed here from simple shapes (no photographs) ----
  const clamp = (v, a, b) => (a === undefined ? (v < 0 ? 0 : v > 1 ? 1 : v) : v < a ? a : v > b ? b : v);
  // w×h grid of f(u, v), u and v in [−1, 1] across the width and height; ss×ss samples averaged per pixel
  const grid = (w, h, f, ss = 1) => Array.from({ length: h }, (_, i) => Array.from({ length: w }, (_, j) => {
    if (ss === 1) return f(-1 + (2 * j + 1) / w, -1 + (2 * i + 1) / h);
    let s = 0;
    for (let a = 0; a < ss; a++) for (let b = 0; b < ss; b++) s += f(-1 + (2 * j + (b + 0.5) / ss * 2) / w, -1 + (2 * i + (a + 0.5) / ss * 2) / h);
    return s / (ss * ss);
  }));
  const gmap = (g, f) => g.map((r, i) => r.map((v, j) => f(v, i, j)));
  // soft masks (1 inside, 0 outside): rotated ellipse and capsule around a segment
  // (a linear ramp with the slope of a logistic edge: cheap enough for many thousands of samples)
  const edgeR = (d, k) => { const t = 0.5 - ((d - 1) * k) / 4; return t < 0 ? 0 : t > 1 ? 1 : t; };
  const ell = (u, v, cx, cy, rx, ry, th = 0, k = 18) => {
    const c = th ? Math.cos(th) : 1, s = th ? Math.sin(th) : 0, x = ((u - cx) * c + (v - cy) * s) / rx, y = (-(u - cx) * s + (v - cy) * c) / ry;
    return edgeR(Math.sqrt(x * x + y * y), k);
  };
  const cap = (u, v, x1, y1, x2, y2, r, k = 6) => {
    const dx = x2 - x1, dy = y2 - y1, t0 = ((u - x1) * dx + (v - y1) * dy) / (dx * dx + dy * dy || 1), t = t0 < 0 ? 0 : t0 > 1 ? 1 : t0, ex = u - x1 - t * dx, ey = v - y1 - t * dy;
    return edgeR(Math.sqrt(ex * ex + ey * ey) / r, k);
  };
  // painter's layers [[mask(u, v), value], …] over a background value
  const paint = (bg, layers) => (u, v) => layers.reduce((a, [m, val]) => a + (val - a) * m(u, v), bg);
  function blur(g, s) {
    if (s <= 0) return g;
    const R = Math.ceil(2.5 * s), w = Array.from({ length: 2 * R + 1 }, (_, k) => Math.exp(-((k - R) ** 2) / (2 * s * s)));
    const pass = (G) => G.map((row) => row.map((_, j) => { let a = 0, b = 0; w.forEach((c, k) => { const jj = j + k - R; if (jj >= 0 && jj < row.length) { a += c * row[jj]; b += c; } }); return a / b; }));
    const tr = (G) => G[0].map((_, j) => G.map((r) => r[j]));
    return tr(pass(tr(pass(g))));
  }
  const gauss = (g, sd, seed) => { const r = MF.rng(seed); return gmap(g, (v) => v + sd * MF.normal(r)); };
  // photon counting: Poisson counts with mean v·lam, returned on the same scale (counts / lam)
  function pois(g, lam, seed) {
    const r = MF.rng(seed);
    return gmap(g, (v) => {
      const m = Math.max(0, v) * lam;
      if (m > 40) return Math.max(0, Math.round(m + Math.sqrt(m) * MF.normal(r))) / lam;
      let k = -1, p = 1;
      const L = Math.exp(-m);
      do { k++; p *= r(); } while (p > L);
      return k / lam;
    });
  }
  // the same picture sampled on an n-wide grid and shown on the fine grid (thick slices, low resolution)
  const coarse = (g, n, m = n) => {
    const H = g.length, W = g[0].length, blk = (k, N, L) => { const b = Math.floor((k * N) / L); return [Math.floor((b * L) / N), Math.floor(((b + 1) * L) / N)]; };
    return gmap(g, (_, i, j) => {
      const [i0, i1] = blk(i, m, H), [j0, j1] = blk(j, n, W);
      let s = 0;
      for (let a = i0; a < i1; a++) for (let b = j0; b < j1; b++) s += g[a][b];
      return s / ((i1 - i0) * (j1 - j0));
    });
  };
  const hex = (r, g, b) => '#' + [r, g, b].map((x) => Math.round(clamp(x) * 255).toString(16).padStart(2, '0')).join('');
  const qz = (t, lv) => Math.round(clamp(t) * (lv - 1)) / (lv - 1);
  const jet = (t) => [1.5 - Math.abs(4 * t - 3), 1.5 - Math.abs(4 * t - 2), 1.5 - Math.abs(4 * t - 1)].map((x) => clamp(x));
  const hot = (t) => [3 * t, 3 * t - 1, 3 * t - 2].map((x) => clamp(x));
  // colour maps: value → CSS colour, from a small table of quantised levels
  const LUT = (lv, f) => { const t = Array.from({ length: lv }, (_, k) => f(k / (lv - 1))); return (v) => (v == null ? null : t[Math.round(clamp(v) * (lv - 1))]); };
  const GRAY = (lv = 12) => LUT(lv, (t) => hex(t, t, t));
  const INV = (lv = 8) => LUT(lv, (t) => hex(1 - t, 1 - t, 1 - t));
  const CMAP = (fn, lv = 10) => LUT(lv, (t) => hex(...fn(t)));
  const RGB = (lv = 6) => { const M = new Map(), q = (x) => Math.round(clamp(x) * (lv - 1)); return (p) => { if (p == null) return null; const k = (q(p[0]) * lv + q(p[1])) * lv + q(p[2]); if (!M.has(k)) M.set(k, hex(qz(p[0], lv), qz(p[1], lv), qz(p[2], lv))); return M.get(k); }; };
  // grey picture with a coloured heat map laid over it (a·h of the colour where the heat h is large)
  const overlay = (g, h, fn = jet, a = 0.65, cut = 0.15) => gmap(g, (v, i, j) => {
    const t = clamp(h[i][j]), k = t < cut ? 0 : a * Math.min(1, (t - cut) / 0.25), c = fn(t);
    return c.map((x) => (1 - k) * clamp(v) + k * x);
  });
  // raster: each pixel is a run of one colour on one row; runs of one colour share one stroked path,
  // so a 40×40 picture costs a few KB. col(v) gives a CSS colour or null (transparent).
  function ras(x0, y0, c, g, col, o = {}) {
    const P = new Map();
    g.forEach((row0, i) => {
      const row = row0.map(col);
      let j = 0;
      while (j < row.length) {
        const k = row[j];
        let e = j + 1;
        while (e < row.length && row[e] === k) e++;
        if (k) { if (!P.has(k)) P.set(k, []); P.get(k).push([j, i, e - j]); }
        j = e;
      }
    });
    let s = '';
    P.forEach((runs, k) => {
      let d = '', px = 0, py = 0;
      runs.forEach(([j, i, n], q) => {
        const x = x0 + j * c, y = y0 + i * c + c / 2;
        d += q ? `m${f1(x - px)},${f1(y - py)}h${f1(n * c)}` : `M${f1(x)},${f1(y)}h${f1(n * c)}`;
        px = x + n * c; py = y;
      });
      s += `<path style="fill:none;stroke:${k};stroke-width:${c}${o.op ? ';stroke-opacity:' + o.op : ''}" d="${d}"/>`;
    });
    return `<g shape-rendering="crispEdges">${s}</g>` + (o.frame === false ? '' : FK.R(x0, y0, c * g[0].length, c * g.length, 'dm'));
  }
  // outline of a mask along pixel edges
  function edge(x0, y0, c, m, cls = 'ld', st = '') {
    const H = m.length, W = m[0].length, at = (i, j) => i >= 0 && i < H && j >= 0 && j < W && !!m[i][j];
    let d = '';
    for (let i = 0; i <= H; i++) for (let j = 0; j < W;) {
      if (at(i, j) !== at(i - 1, j)) { let e = j; while (e < W && at(i, e) !== at(i - 1, e)) e++; d += `M${f1(x0 + j * c)},${f1(y0 + i * c)}h${f1((e - j) * c)}`; j = e; } else j++;
    }
    for (let j = 0; j <= W; j++) for (let i = 0; i < H;) {
      if (at(i, j) !== at(i, j - 1)) { let e = i; while (e < H && at(e, j) !== at(e, j - 1)) e++; d += `M${f1(x0 + j * c)},${f1(y0 + i * c)}v${f1((e - i) * c)}`; i = e; } else i++;
    }
    return `<path class="${cls}"${st ? ` style="${st}"` : ''} d="${d}"/>`;
  }
  // picture with a small title above it
  const pan = (x, y, c, g, col, title, o = {}) => ras(x, y, c, g, col, o) + (title ? T(x + (c * g[0].length) / 2, y - 5, title, { s: o.s || 10.5, c: o.tc }) : '');
  const PAL = ['#e15759', '#f28e2b', '#edc948', '#59a14f', '#76b7b2', '#4e79a7', '#b07aa1', '#ff9da7', '#9c755f', '#bab0ac'];

  // phantoms. Abdominal CT slice (axial; patient's right on the image's left): value ~ X-ray attenuation
  const ctAbd = (o = {}) => paint(0, [
    [(u, v) => ell(u, v, 0, 0.05, 0.92, 0.72), 0.3], [(u, v) => ell(u, v, 0, 0.06, 0.84, 0.63), 0.5],
    [(u, v) => ell(u, v, -0.42, -0.08, 0.37, 0.34, 0.2), 0.62], [(u, v) => ell(u, v, 0.56, -0.05, 0.15, 0.22, -0.3), 0.6],
    [(u, v) => ell(u, v, 0.22, -0.26, 0.24, 0.15, 0.2), 0.47], [(u, v) => ell(u, v, 0.24, -0.33, 0.12, 0.05), 0.04],
    [(u, v) => ell(u, v, -0.3, 0.33, 0.11, 0.15, 0.3), 0.7], [(u, v) => ell(u, v, 0.32, 0.33, 0.11, 0.15, -0.3), 0.7],
    [(u, v) => ell(u, v, 0.06, 0.16, 0.06, 0.06), 0.74], [(u, v) => ell(u, v, 0, 0.42, 0.14, 0.12), 0.95],
    [(u, v) => cap(u, v, 0, 0.5, 0, 0.66, 0.045), 0.9], [(u, v) => ell(u, v, -0.22, 0.56, 0.13, 0.09), 0.54], [(u, v) => ell(u, v, 0.22, 0.56, 0.13, 0.09), 0.54],
    [(u, v) => ell(u, v, -0.05, 0.02, 0.05, 0.04), 0.05], [(u, v) => ell(u, v, 0.12, 0.42, 0.04, 0.03), 0.05],
    ...(o.tumor ? [[(u, v) => ell(u, v, 0.36, -0.12, 0.07, 0.07), 0.66]] : []),
  ]);
  // PET of the same slice: tracer uptake (FDG), the tumour bright
  const petAbd = paint(0, [
    [(u, v) => ell(u, v, 0, 0.05, 0.9, 0.7), 0.12], [(u, v) => ell(u, v, -0.42, -0.08, 0.37, 0.34, 0.2), 0.3],
    [(u, v) => ell(u, v, -0.3, 0.33, 0.11, 0.15, 0.3), 0.55], [(u, v) => ell(u, v, 0.32, 0.33, 0.11, 0.15, -0.3), 0.55],
    [(u, v) => ell(u, v, 0.36, -0.12, 0.08, 0.08), 1],
  ]);
  // axial brain: tissue label at (u, v); a = atrophy (0 normal … 1 severe)
  function brainLab(u, v, a = 0) {
    const rx = 0.7, ry = 0.86, rh = Math.hypot(u / 0.8, v / 0.95);
    if (rh > 1) return 0;
    if (Math.hypot(u / 0.76, v / 0.91) > 1) return 1;
    if (Math.hypot(u / 0.72, v / 0.87) > 1) return 2;
    const th = Math.atan2(v / ry, u / rx), rho = Math.hypot(u / rx, v / ry), rim = 1 - (0.03 + 0.07 * a) * (1 + Math.sin(13 * th + 1.3 * Math.cos(5 * th))) / 2 - 0.04 * a;
    if (rho > rim) return 3;
    if (Math.abs(u) < 0.012 + 0.02 * a && (v < -0.25 || v > 0.45)) return 3;
    const vs = 1 + 0.9 * a;
    if (ell(u, v, -0.11, -0.04, 0.06 * vs, 0.26 + 0.05 * a, 0.25, 40) > 0.5 || ell(u, v, 0.11, -0.04, 0.06 * vs, 0.26 + 0.05 * a, -0.25, 40) > 0.5) return 6;
    if (rho > rim * (0.8 - 0.04 * a)) return 4;
    return 5;
  }
  // tissue → intensity for each contrast (0 air, 1 scalp, 2 skull, 3 CSF, 4 grey matter, 5 white matter, 6 ventricle)
  const CON = { T1: [0, 0.72, 0.1, 0.12, 0.46, 0.74, 0.08], T2: [0, 0.5, 0.06, 0.92, 0.58, 0.36, 0.98], PD: [0, 0.58, 0.08, 0.74, 0.7, 0.55, 0.78], FLAIR: [0, 0.55, 0.08, 0.1, 0.6, 0.44, 0.08], CT: [0, 0.34, 0.98, 0.18, 0.42, 0.36, 0.17] };
  const brain = (con, a = 0, ss = 2, w = 32, h = 36) => grid(w, h, (u, v) => CON[con][brainLab(u, v, a)], ss);
  // FDG PET of the brain: cortex takes up the most glucose; in AD the temporo-parietal cortex fades
  const brainPet = (a = 0, w = 32, h = 36) => blur(grid(w, h, (u, v) => {
    const l = brainLab(u, v, a * 0.6);
    if (l === 4) { const tp = clamp((Math.abs(u) - 0.25) / 0.4) * clamp((v + 0.15) / 0.5) + 0.5 * clamp((v - 0.3) / 0.4); return 1 - 0.65 * a * clamp(tp); }
    return l === 5 ? 0.42 : l === 1 ? 0.06 : 0;
  }, 2), 0.9);
  // whole-body bone scan (⁹⁹ᵐTc-MDP uptake): x across, y from head (−1) to feet (1) in the same units; post: posterior view
  const bone = (asp, post = false, les = true) => (u, v) => {
    const x = u * asp, y = v, ax = Math.abs(x);
    if (ax > 0.26 || y < -1) return 0;
    const C = (x1, y1, x2, y2, r) => cap(ax, y, x1, y1, x2, y2, r, 5), E = (cx, cy, rx, ry) => ell(ax, y, cx, cy, rx, ry, 0, 10);
    let m = 0;
    const put = (val, w) => { if (val * w > m) m = val * w; };
    put(Math.max(ell(x, y, 0, -0.875, 0.075, 0.095, 0, 10) - 0.55 * ell(x, y, 0, -0.87, 0.052, 0.07, 0, 8), 0.75 * C(0.0, -0.79, 0.05, -0.81, 0.012)), 0.75);
    put(cap(x, y, 0, -0.78, 0, 0.0, 0.018, 5) * (0.85 + 0.15 * Math.sin(y * 75)), post ? 0.85 : 0.62);
    put(C(0.012, -0.665, 0.12, -0.685, 0.011), 0.55); put(E(0.135, -0.665, 0.022, 0.022), 0.7);
    put(C(0.14, -0.64, 0.165, -0.38, 0.013), 0.42); put(C(0.168, -0.36, 0.2, -0.1, 0.012), 0.38); put(E(0.205, -0.04, 0.022, 0.04), 0.55);
    if (y > -0.66 && y < -0.2 && ax < 0.14) for (let k = 0; k < 10; k++) { const y0 = -0.63 + 0.05 * k; put(Math.max(C(0.012, y0, 0.085, y0 - 0.008, 0.009), C(0.085, y0 - 0.008, 0.118, y0 + 0.035, 0.009), C(0.118, y0 + 0.035, 0.11, y0 + 0.09, 0.009)), 0.4); }
    put(post ? E(0.08, -0.55, 0.035, 0.06) : cap(x, y, 0, -0.64, 0, -0.44, 0.011, 5), post ? 0.4 : 0.5);
    put(Math.max(E(0.065, 0.05, 0.055, 0.05) - 0.5 * E(0.06, 0.06, 0.035, 0.03), 0), 0.6); put(ell(x, y, 0, 0.06, 0.025, 0.04), post ? 0.8 : 0.55); put(ell(x, y, 0, 0.16, 0.04, 0.013), 0.5);
    put(ell(x, y, 0, 0.135, 0.032, 0.028), post ? 0.7 : 1); put(E(0.05, -0.2, 0.018, 0.032), post ? 0.35 : 0.12);
    put(E(0.075, 0.13, 0.02, 0.02), 0.62); put(C(0.078, 0.14, 0.065, 0.5, 0.015), 0.48); put(E(0.063, 0.52, 0.024, 0.022), 0.7); put(C(0.062, 0.545, 0.055, 0.88, 0.012), 0.45); put(E(0.055, 0.925, 0.02, 0.035), 0.6);
    put(Math.max(ell(x, y, 0, -0.3, 0.15, 0.4), ell(x, y, 0, -0.87, 0.085, 0.11), C(0.14, -0.66, 0.2, -0.02, 0.03), C(0.075, 0.1, 0.06, 0.95, 0.04)), 0.06);
    if (les) put(Math.max(ell(x, y, post ? 0.07 : -0.07, -0.47, 0.016, 0.016), ell(x, y, 0, -0.32, 0.018, 0.018), ell(x, y, post ? -0.07 : 0.07, 0.03, 0.018, 0.018)), 1);
    return m;
  };
  // computed once at 30×90 and box-resampled to the smaller sizes (all views are 1:3)
  const BONE = new Map();
  const resample = (g, w, h) => Array.from({ length: h }, (_, i) => Array.from({ length: w }, (_, j) => {
    const H = g.length, W = g[0].length, i0 = Math.floor((i * H) / h), i1 = Math.max(i0 + 1, Math.floor(((i + 1) * H) / h)), j0 = Math.floor((j * W) / w), j1 = Math.max(j0 + 1, Math.floor(((j + 1) * W) / w));
    let a = 0;
    for (let p = i0; p < i1; p++) for (let q = j0; q < j1; q++) a += g[p][q];
    return a / ((i1 - i0) * (j1 - j0));
  }));
  const boneImg = (w, h, post, les = true) => {
    const k = [post, les].join();
    if (!BONE.has(k)) BONE.set(k, blur(grid(30, 90, bone(1 / 3, post, les), 2), 0.5));
    return w === 30 ? BONE.get(k) : resample(BONE.get(k), w, h);
  };
  // coronal pelvis: 0 air, 1 fat, 2 muscle, 3 cortical bone, 4 marrow, 5 bladder
  const pelvisLab = (u, v) => {
    if (ell(u, v, 0, 0.05, 0.95, 0.95, 0, 30) < 0.5) return 0;
    const ring = (cx, cy, rx, ry) => ell(u, v, cx, cy, rx, ry, 0, 30) > 0.5;
    if (ring(0, 0.2, 0.22, 0.14)) return 5;
    for (const sx of [-1, 1]) {
      if (ring(sx * 0.5, 0.05, 0.12, 0.12) || cap(u, v, sx * 0.55, 0.12, sx * 0.62, 0.95, 0.12, 30) > 0.5 || ring(sx * 0.42, -0.4, 0.34, 0.26)) {
        const inner = ring(sx * 0.5, 0.05, 0.085, 0.085) || cap(u, v, sx * 0.55, 0.12, sx * 0.62, 0.95, 0.07, 30) > 0.5 || ring(sx * 0.42, -0.4, 0.26, 0.18);
        return inner ? 4 : 3;
      }
    }
    return ell(u, v, 0, 0.05, 0.8, 0.82, 0, 30) > 0.5 ? 2 : 1;
  };
  // 2-D DFT of a real square picture (fine for 32×32), and its inverse magnitude
  function dft2(g, inv = false, im0) {
    const N = g.length, sg = inv ? 1 : -1, cs = Array.from({ length: N }, (_, k) => [Math.cos((2 * Math.PI * k) / N), Math.sin((2 * Math.PI * k) / N)]);
    const one = (re, im) => re.map((_, k) => { let a = 0, b = 0; re.forEach((r, n) => { const [c, s] = cs[(k * n) % N]; a += r * c - sg * im[n] * s; b += sg * r * s + im[n] * c; }); return [a, b]; });
    let R = g.map((r) => r.slice()), I = im0 ? im0.map((r) => r.slice()) : g.map((r) => r.map(() => 0));
    for (let pass = 0; pass < 2; pass++) {
      const out = R.map((r, i) => one(r, I[i]));
      R = out.map((r) => r.map((p) => p[0])); I = out.map((r) => r.map((p) => p[1]));
      R = R[0].map((_, j) => R.map((r) => r[j])); I = I[0].map((_, j) => I.map((r) => r[j]));
    }
    return [R, I];
  }
  // chest X-ray, frontal (patient's right on the image's left): bright = more attenuation.
  // o.ptx: pneumothorax on the image's left, o.tube: chest drain on the image's right, o.token: marker in the top-left corner, o.sh: shoulders raised to the corners
  const cxrF = (o = {}) => (u, v) => {
    let x = 0.03;
    const body = Math.max(ell(u, v, 0, 0.18, 0.9, 1.05), ell(u, v, 0, -0.9, 0.24, 0.3));
    x += (0.48 - x) * body;
    const shl = o.sh ? Math.max(ell(u, v, -0.85, -0.92, 0.2, 0.14), ell(u, v, 0.85, -0.92, 0.2, 0.14)) : Math.max(ell(u, v, -0.8, -0.66, 0.24, 0.16), ell(u, v, 0.8, -0.66, 0.24, 0.16));
    x += (0.55 - x) * shl;
    const lr = ell(u, v, -0.4, -0.04, 0.3, 0.6, 0.08), ll = ell(u, v, 0.4, -0.04, 0.3, 0.6, -0.08);
    const mark = 0.05 * Math.max(0, Math.sin(26 * Math.atan2(v + 0.05, Math.abs(u) - 0.15))) * clamp(1 - Math.hypot(Math.abs(u) - 0.2, v + 0.05) / 0.6);
    let lung = 0.17 + mark;
    if (o.ptx && u < 0) { const col = ell(u, v, -0.3, 0.04, 0.17, 0.44, 0.1); lung = 0.08 + (lung + 0.04 - 0.08) * col + 0.12 * Math.max(0, col * (1 - col) * 4 - 0.5); }
    x += (lung - x) * Math.max(lr, ll);
    let rib = 0;
    for (let k = 0; k < 9; k++) { const c = -0.66 + 0.125 * k + 0.32 * (Math.abs(u) - 0.1) ** 2; if (Math.abs(u) > 0.08 && Math.abs(u) < 0.85) rib = Math.max(rib, clamp(1 - Math.abs(v - c) / 0.022)); }
    x += 0.12 * rib * body;
    x += (0.62 - x) * Math.max(ell(u, v, 0.12, 0.3, 0.3, 0.24), ell(u, v, 0, -0.25, 0.12, 0.55));
    x += (0.72 - x) * Math.max(cap(u, v, -0.08, -0.66, -0.62, -0.76, 0.035), cap(u, v, 0.08, -0.66, 0.62, -0.76, 0.035)) + 0.06 * clamp(1 - Math.abs(u) / 0.05) * body;
    if (o.tube) x += (0.97 - x) * Math.max(cap(u, v, 0.98, 0.5, 0.7, 0.42, 0.02, 8), cap(u, v, 0.7, 0.42, 0.42, 0.05, 0.02, 8));
    if (o.token) x += (1 - x) * (Math.abs(u + 0.86) < 0.06 && Math.abs(v + 0.86) < 0.06 ? 1 : 0);
    return x;
  };
  const cxrL = (u, v) => {
    let x = 0.03 + (0.48 - 0.03) * ell(u, v, 0, 0.15, 0.75, 1.0);
    x += (0.18 - x) * ell(u, v, 0.05, -0.08, 0.5, 0.6);
    x += (0.6 - x) * ell(u, v, -0.28, 0.3, 0.32, 0.26);
    x += (0.74 - x) * (Math.abs(u - 0.56) < 0.08 && v > -0.85 && v < 0.95 ? 0.65 + 0.35 * (Math.sin(v * 26) > -0.6 ? 1 : 0) : 0);
    x += (0.62 - x) * (Math.abs(u + 0.64) < 0.03 && v > -0.6 && v < 0.3 ? 1 : 0);
    return x;
  };

  window.SITE_FIGS = Object.assign(window.SITE_FIGS || {}, {
    // slides 6–8: PET ring, annihilation photons and the line of response; the chain from tracer to image
    m16Pet() {
      const cx = 150, cy = 140, r0 = 92, r1 = 112, n = 32, hw = Math.PI / n * 0.78;
      const sx = 128, sy = 122, phi = -0.62; // annihilation point and photon direction
      // where the photon line meets the inner ring, both ways
      const hit = (sgn, ph = phi) => {
        const dx = sgn * Math.cos(ph), dy = sgn * Math.sin(ph), bq = (sx - cx) * dx + (sy - cy) * dy, cq = (sx - cx) ** 2 + (sy - cy) ** 2 - r0 * r0;
        const t = -bq + Math.sqrt(bq * bq - cq);
        return [sx + t * dx, sy + t * dy];
      };
      const h1 = hit(1), h2 = hit(-1);
      const ang = (p) => Math.atan2(p[1] - cy, p[0] - cx);
      const near = (a) => Math.round(((a + 2 * Math.PI) % (2 * Math.PI)) / (2 * Math.PI / n)) % n;
      const k1 = near(ang(h1)), k2 = near(ang(h2));
      let s = FK.P(`M${cx - 58},${cy} a58,40 0 1,0 116,0 a58,40 0 1,0 -116,0Z`, 'fl2') + FK.P(`M${cx - 58},${cy} a58,40 0 1,0 116,0 a58,40 0 1,0 -116,0Z`, 'dm');
      for (let k = 0; k < n; k++) {
        const a = (2 * Math.PI * k) / n, p = (rr, aa) => `${f1(cx + rr * Math.cos(aa))},${f1(cy + rr * Math.sin(aa))}`;
        s += FK.P(`M${p(r0, a - hw)}L${p(r1, a - hw)}L${p(r1, a + hw)}L${p(r0, a + hw)}Z`, k === k1 || k === k2 ? 'bm2' : 'bm');
      }
      const e1 = [cx + 132 * Math.cos(ang(h1)), cy + 132 * Math.sin(ang(h1))], e2 = [cx + 132 * Math.cos(ang(h2)), cy + 132 * Math.sin(ang(h2))];
      [0.8, 1.55, 2.3].forEach((d) => { const a = hit(1, phi + d), b = hit(-1, phi + d); s += FK.L(a[0], a[1], b[0], b[1], 'ht'); });
      s += FK.L(h2[0], h2[1], h1[0], h1[1], 'dm ds');
      s += FK.A(sx, sy, h1[0], h1[1], 'ld', 8) + FK.A(sx, sy, h2[0], h2[1], 'ld', 8) + FK.C(sx, sy, 4, 'jt');
      s += T(e1[0] + 2, e1[1] - 6, 'γ 511 keV', { a: 'start', s: 11, c: 'lb' }) + T(e2[0] - 2, e2[1] + 14, 'γ', { a: 'end', s: 11, c: 'lb' });
      s += T(sx + 8, sy + 18, '쌍소멸', { a: 'start', s: 11 }) + T(cx, cy + 58, '추적자가 모인 몸', { s: 10 });
      s += FK.L(e1[0], e1[1], e2[0], e2[1], 'ht') + T(cx, 268, '두 검출기가 동시에 잡으면 → 응답선(LOR) 하나', { s: 11 });
      // the chain on the right
      const steps = ['방사성 추적자 주입 (예: ¹⁸F-FDG)', 'β⁺ 붕괴: 핵이 양전자 β⁺를 냄', '쌍소멸: β⁺ + β⁻ → γ 2개', '동시 계수: 응답선 기록', '응답선 수백만 개 → 단층 영상'];
      steps.forEach((t, i) => {
        const y = 22 + i * 50;
        s += bx(322, y, 226, 30, t, i === 2 ? 'bm2' : 'bm', 11);
        if (i < steps.length - 1) s += up(435, y + 30, 435, y + 50);
      });
      return FK.fig(560, 280, 'PET 검출기 고리와 쌍소멸 광자', s,
        R`(왼쪽) PET(양전자방출단층촬영) 스캐너의 검출기 고리. 추적자 분자의 β⁺ 붕괴로 나온 양전자 $\beta^+$가 전자 $\beta^-$와 만나 사라지면 에너지가 $511\ \mathrm{keV}$인 광자 두 개가 거의 정반대로 날아갑니다. 칠한 두 검출기가 짧은 시간 창 안에 동시에 신호를 잡으면, 소멸은 둘을 잇는 점선(응답선) 위 어딘가에서 일어난 것입니다. 가는 선은 같은 곳에서 다른 방향으로 나간 광자 쌍들의 응답선입니다. (오른쪽) 추적자에서 영상까지의 단계.`);
    },
    // slide 17: hypothetical time course of Alzheimer's biomarkers along the clinical stage
    m16Cascade() {
      const L = (m, s = 0.75) => (x) => 1 / (1 + Math.exp(-(x - m) / s));
      const cs = [[2.4, 'ld', 'Aβ'], [3.9, 'rx', '타우 매개 신경 손상'], [5.2, 'vl', '뇌 구조'], [6.3, 'dm', '기억'], [7.4, 'ld ds', '임상 기능']];
      return FK.G({ w: 560, h: 260, x: [0, 10], y: [-0.02, 1.1], m: [14, 16, 34, 52], label: '알츠하이머 생체표지자의 가설적 시간 경과',
        xt: [], yt: [[0, '정상'], [1, '비정상']], vg: [4.6, 7.2], yl: '생체표지자 크기', xl: '임상 단계 →',
        c: cs.map(([m, c]) => ({ f: L(m), c })),
        t: [[2.3, -0.12, '인지 정상', {}], [5.9, -0.12, 'MCI', {}], [8.6, -0.12, '치매', {}]],
        extra: (X, Y) => FK.legend(X(0.25), Y(0.95), cs.map(([, c, lab]) => [c, lab])),
        cap: R`알츠하이머병의 생체표지자들이 비정상으로 바뀌는 순서를 나타낸 가설적 모델. 가로축은 임상 단계(인지 정상 → MCI → 치매), 세로축은 생체표지자의 크기(정상 → 비정상)입니다. 아밀로이드-β(Aβ)가 가장 먼저, 이어 타우 매개 신경 손상과 기능 이상, 뇌 구조(MRI로 보는 위축), 기억, 임상 기능 순으로 나빠집니다. 증상이 나타나기 전에 PET으로 Aβ·타우를 보면 더 일찍 분류할 수 있는 이유입니다. 곡선의 모양과 간격은 설명용입니다.` });
    },
    // slide 25: the original U-Net with its feature-map sizes
    m16Unet() {
      const ch = [64, 128, 256, 512], encS = [568, 280, 136, 64], decS = [388, 196, 100, 52], w = 40, h = 28;
      const xe = (i) => 60 + 55 * i, xd = (i) => 460 - 55 * i, y = (i) => 30 + 52 * i;
      let s = T(xe(0) + w / 2, 18, '입력 572²×1', { s: 10 });
      for (let i = 0; i < 4; i++) {
        s += bx(xe(i), y(i), w, h, String(ch[i]), 'bm', 11) + T(xe(i) + w / 2, y(i) + h + 12, encS[i] + '²', { s: 10 });
        s += bx(xd(i), y(i), w, h, String(ch[i]), 'bm2', 11) + T(xd(i) + w / 2, y(i) + h + 12, decS[i] + '²', { s: 10 });
        s += FK.A(xe(i) + w + 4, y(i) + h / 2, xd(i) - 4, y(i) + h / 2, 'dm', 7);
        const nx = i < 3 ? xe(i + 1) + w / 2 : 270, ny = i < 3 ? y(i + 1) : y(4);
        s += FK.A(xe(i) + w / 2, y(i) + h + 16, nx - 6, ny - 2, 'rx', 7);
        const ox = i < 3 ? xd(i + 1) + w / 2 : 290, oy = i < 3 ? y(i + 1) : y(4);
        s += FK.A(ox + 6, oy - 2, xd(i) + w / 2, y(i) + h + 16, 'ld', 7);
      }
      s += bx(250, y(4), w, h, '1024', 'bm', 11) + T(270, y(4) + h + 12, '28²', { s: 10 });
      s += FK.A(xd(0) + w + 2, y(0) + h / 2, xd(0) + w + 30, y(0) + h / 2, 'ax', 7) + T(xd(0) + w + 32, y(0) + h / 2 - 10, '출력', { a: 'end', s: 10 });
      s += T(xd(0) + w / 2, 18, '388²×2', { s: 10 });
      s += T(280, y(0) + h / 2 - 5, '복사·자르기 568² → 392²', { s: 10 });
      s += FK.legend(22, 248, [['rx', '2×2 최대 풀링 (크기 ½)'], ['ld', '2×2 업 합성곱 (크기 ×2)'], ['dm', '복사·자르기 후 채널로 이어 붙임']]);
      s += T(400, 302, '칸 안의 수: 채널 수, 아래: 두 번의 3×3 합성곱 뒤 한 변', { s: 10 });
      return FK.fig(560, 312, '원래 U-Net의 구조와 특징 맵 크기', s,
        R`원래 U-Net(Ronneberger 외 2015)을 특징 맵의 크기와 함께 그렸습니다. 왼쪽 인코더는 층마다 패딩 없는 $3\times3$ 합성곱 두 번(한 변 $-4$)과 $2\times2$ 최대 풀링(절반)으로 내려가고, 오른쪽 디코더는 $2\times2$ 업 합성곱(두 배)으로 올라오며, 같은 층의 인코더 특징 맵을 가운데만 잘라 채널로 이어 붙입니다. 마지막 $1\times1$ 합성곱이 화소마다 2개 클래스의 점수를 냅니다. 입력 $572^2$에서 출력 $388^2$이 나옵니다.`);
    },
    // slide 29: target A and prediction B as overlapping sets, with the worked example's counts
    m16Overlap() {
      let s = FK.C(190, 100, 72, 'fl') + FK.C(278, 100, 64, 'fl2') + FK.C(190, 100, 72, 'sv') + FK.C(278, 100, 64, 'sv');
      s += T(150, 104, 'FN = 20', { s: 12 }) + T(238, 104, 'TP = 80', { c: 'em' }) + T(312, 104, 'FP = 10', { s: 12 });
      s += T(150, 20, 'A: 정답 (100화소)', { c: 'lb', s: 11 }) + T(300, 20, 'B: 예측 (90화소)', { c: 'lb', s: 11 });
      s += T(370, 70, 'Dice = 2·80 / (100 + 90) = 0.842', { a: 'start', s: 11 }) + T(370, 96, 'IoU = 80 / (80 + 10 + 20) = 0.727', { a: 'start', s: 11 })
        + T(370, 122, '2·IoU / (1 + IoU) = 0.842', { a: 'start', s: 11 }) + T(370, 148, 'TN: 두 원 밖 (식에 없음)', { a: 'start', s: 11 });
      return FK.fig(560, 190, '정답과 예측 영역의 겹침', s,
        R`정답 영역 $A$와 예측 영역 $B$의 벤 다이어그램. 겹친 부분이 참양성 TP, $A$에만 있는 부분이 놓친 화소 FN, $B$에만 있는 부분이 잘못 칠한 화소 FP입니다. 수는 16.6절 예제 1의 값입니다. Dice와 IoU 모두 넓은 배경(TN)을 식에 넣지 않으므로, 작은 병변에서도 배경 화소 수에 휘둘리지 않습니다.`);
    },
    // slide 30: focal loss for several γ
    m16Focal() {
      const gs = [[0, 'vl', 'γ = 0 (교차 엔트로피)'], [0.5, 'dm', 'γ = 0.5'], [1, 'rx', 'γ = 1'], [2, 'ld', 'γ = 2'], [5, 'dm ds', 'γ = 5']];
      return FK.G({ w: 560, h: 250, x: [0, 1], y: [0, 4.6], m: [14, 18, 30, 34], label: '초점 손실 곡선',
        xt: [[0, '0'], [0.2, '0.2'], [0.4, '0.4'], [0.6, '0.6'], [0.8, '0.8'], [1, '1']], yt: [[1, '1'], [2, '2'], [3, '3'], [4, '4']], xl: 'p_t', yl: '손실',
        vg: [0.6], c: gs.map(([g, c]) => ({ f: (p) => -((1 - p) ** g) * Math.log(p), a: 0.02, b: 1, c })),
        extra: (X, Y) => FK.legend(X(0.66), Y(4.2), gs.map(([, c, t]) => [c, t])) + T(X(0.8), Y(0.6), '잘 맞힌 화소', { s: 11 }),
        cap: R`초점 손실 $-(1-p_t)^\gamma\log p_t$ ($\alpha_t=1$). $p_t$는 정답 클래스에 준 확률입니다. $\gamma=0$이면 보통의 교차 엔트로피이고, $\gamma$가 클수록 이미 잘 맞힌 화소($p_t>0.6$, 점선 오른쪽)의 손실이 0으로 눌려, 학습이 어려운 화소에 집중합니다.` });
    },
    // slide 31: Hausdorff distance on the worked example's two point sets
    m16Hausdorff() {
      const Xs = [[0, 0], [1, 0], [2, 0]], Ys = [[0, 1], [1, 1], [4, 1]];
      return FK.G({ w: 560, h: 220, x: [-0.6, 4.8], y: [-0.55, 1.55], m: [12, 12, 12, 12], label: '하우스도르프 거리의 예', axes: false, xt: [], yt: [],
        extra: (X, Y) => {
          let s = '';
          s += FK.L(X(0), Y(0), X(0), Y(1), 'dm') + FK.L(X(1), Y(0), X(1), Y(1), 'dm');
          s += FK.L(X(2), Y(0), X(1), Y(1), 'ld') + FK.L(X(4), Y(1), X(2), Y(0), 'rx');
          s += Xs.map(([x, y]) => FK.dot(X, Y, x, y)).join('') + Ys.map(([x, y]) => FK.dot(X, Y, x, y, true)).join('');
          s += T(X(-0.15), Y(0) + 4, 'X', { a: 'end', c: 'it' }) + T(X(-0.15), Y(1) + 4, 'Y', { a: 'end', c: 'it' });
          s += T(X(1.62), Y(0.5) + 4, '√2', { a: 'start', c: 'lb' }) + T(X(3.1), Y(0.5) + 16, '√5', { a: 'start', c: 'rl' });
          s += T(X(1.2), Y(1.4), 'sup_x d(x, Y) = √2 ≈ 1.41', { s: 11, c: 'lb' }) + T(X(3.6), Y(1.4), 'sup_y d(X, y) = √5 ≈ 2.24', { s: 11, c: 'rl' });
          s += T(X(2.6), Y(-0.42), 'd_{H}(X, Y) = max(1.41, 2.24) = 2.24', { s: 11, c: 'em' });
          return s;
        },
        cap: R`점 집합 $X=\{(0,0),(1,0),(2,0)\}$(채운 점)와 $Y=\{(0,1),(1,1),(4,1)\}$(빈 점). 가는 선은 각 점에서 상대 집합의 가장 가까운 점까지입니다. $X$ 쪽에서 가장 먼 거리는 $\sqrt2$(파랑), $Y$ 쪽에서는 동떨어진 점 $(4,1)$의 $\sqrt5$(주황)이고, 하우스도르프 거리는 둘 중 큰 $\sqrt5$입니다. 같은 생각을 두 윤곽선에 적용한 그림은 아래에 있습니다.` });
    },
    // slides 32–33: the deep learning pipeline as imagined and as it really is
    m16Pipeline() {
      const lab = ['질문 정의', '데이터 수집', '데이터 정리', '학습 설정', '실제 학습'];
      const chev = (x, yc, w, h, t) => {
        const d = Math.min(16, h / 2);
        return FK.P(`M${f1(x)},${f1(yc - h / 2)}L${f1(x + w - d)},${f1(yc - h / 2)}L${f1(x + w)},${f1(yc)}L${f1(x + w - d)},${f1(yc + h / 2)}L${f1(x)},${f1(yc + h / 2)}L${f1(x + d)},${f1(yc)}Z`, 'bm2')
          + T(x + w / 2 + d / 4, yc + 4, t, { c: 'em', s: h < 40 && w < 95 ? 10 : 11 });
      };
      let s = T(20, 24, '겉으로 보이는 딥러닝', { a: 'start', c: 'em' });
      lab.forEach((t, i) => { s += chev(20 + i * 104, 56, 100, 34, t); });
      s += T(20, 108, '실제 딥러닝 (일의 양)', { a: 'start', c: 'em' });
      const ws = [106, 114, 126, 82, 82], hs = [70, 76, 84, 34, 34];
      let x = 20;
      lab.forEach((t, i) => { s += chev(x, 160, ws[i], hs[i], t); x += ws[i] + 4; });
      return FK.fig(560, 210, '딥러닝 작업의 실제 비중', s,
        R`(위) 흔히 떠올리는 딥러닝: 다섯 단계가 비슷한 무게. (아래) 실제 딥러닝: 무엇을 물을지 정하고, 자료를 모으고, 정리하는 앞의 세 단계가 대부분이고 학습 설정과 학습 자체는 작은 부분입니다. 크기는 대략의 인상이며 측정값이 아닙니다.`);
    },
    // slides 39–44: one 1-D signal through four observation operators A
    m16Degrade() {
      const r = MF.rng(16);
      const x = (t) => 0.25 + (t > 0.32 && t < 0.58 ? 0.45 : 0) + 0.45 * Math.exp(-((t - 0.8) ** 2) / 0.0015);
      const N = 120, ts = Array.from({ length: N + 1 }, (_, k) => k / N);
      const noisy = ts.map((t) => [t, x(t) + 0.07 * MF.normal(r)]);
      const blur = (t) => { let s = 0, w = 0; for (let k = -40; k <= 40; k++) { const u = t + k * 0.002, g = Math.exp(-((k * 0.002) ** 2) / (2 * 0.035 ** 2)); s += g * x(Math.min(1, Math.max(0, u))); w += g; } return s / w; };
      const lo = []; for (let k = 0; k < 10; k++) { const v = x((k + 0.5) / 10); lo.push([k / 10, v], [(k + 1) / 10, v]); }
      const keep = (t) => !((t > 0.18 && t < 0.3) || (t > 0.62 && t < 0.74));
      const mask = []; ts.forEach((t) => { mask.push(keep(t) ? [t, x(t)] : null); });
      const P = (title, ox, oy, c) => ({ w: 280, h: 150, ox, oy, x: [0, 1], y: [0, 1.05], title, m: [20, 8, 10, 8], xt: [], yt: [], axes: false,
        c: [{ f: x, c: 'dm ds', n: 400 }, ...c] });
      return FK.G2(560, 300, '네 가지 관측 연산자', [
        P('(a) 잡음: A = I', 0, 0, [{ pts: noisy, c: 'ld' }]),
        P('(b) 흐림: A = 블러', 280, 0, [{ f: blur, c: 'ld', n: 240 }]),
        P('(c) 저해상도: A = 평균 후 솎기', 0, 150, [{ pts: lo, c: 'ld' }]),
        P('(d) 결손: A = 마스크', 280, 150, [{ pts: mask, c: 'ld' }]),
      ], R`같은 원 신호 $x$(점선)를 네 가지 관측 모델 $y=Ax+\varepsilon$으로 본 결과(실선). (a) 잡음 제거는 $A=I$, (b) 흐림 제거는 $A$가 흐림 커널과의 합성곱, (c) 초해상도는 $A$가 구간 평균 뒤 솎아내기, (d) 인페인팅·MRI 가속은 $A$가 일부 표본만 남기는 마스크입니다. (c)와 (d)는 미지수보다 관측이 적어 $A^TA$의 역행렬이 없습니다.`);
    },
    // slide 47: Noise2Clean vs Noise2Noise as gradient pictures
    m16N2N() {
      let s = '';
      // left: Noise2Clean
      s += T(140, 20, 'Noise2Clean (N2C)', { c: 'em' });
      s += FK.C(130, 150, 7, 'jt') + T(130, 176, '깨끗한 표적 x', { s: 11 }) + FK.C(196, 70, 5, 'bm2') + T(204, 66, '잡음 입력', { a: 'start', s: 11 });
      s += FK.A(192, 76, 136, 144, 'ld', 9) + T(176, 120, '기울기', { a: 'start', s: 11, c: 'lb' });
      // right: Noise2Noise
      s += T(420, 20, 'Noise2Noise (N2N)', { c: 'em' });
      const cx = 410, cy = 150, ox = 476, oy = 70;
      const pts = [[-34, -10], [26, -22], [38, 18], [-18, 30], [8, -38], [-40, 20], [30, 40], [-8, 4]];
      pts.forEach(([dx, dy]) => { s += FK.L(ox, oy, cx + dx, cy + dy, 'ht') + FK.C(cx + dx, cy + dy, 3.2, 'sp'); });
      s += FK.C(cx, cy, 7, 'sv') + FK.C(ox, oy, 5, 'bm2') + FK.A(ox - 4, oy + 6, cx + 6, cy - 6, 'ld', 9);
      s += T(cx, cy + 66, '보이지 않는 깨끗한 표적 (잡음 표적들의 평균)', { s: 11 }) + T(ox + 8, oy - 6, '잡음 입력', { a: 'start', s: 11 });
      s += T(ox + 2, 128, '평균 기울기', { a: 'start', s: 11, c: 'lb' }) + T(cx - 52, cy - 46, '잡음 표적들', { a: 'end', s: 11 });
      s += FK.P(`M${cx - 46},${cy}a46,46 0 1,0 92,0a46,46 0 1,0 -92,0Z`, 'dm ds');
      // bottom: the two training set-ups as encoder–decoder bow-ties (slide 47)
      const bow = (x, yc, tgt) => FK.P(`M${x},${yc - 24}L${x + 70},${yc + 24}L${x + 70},${yc - 24}L${x},${yc + 24}Z`, 'gd')
        + T(x - 6, yc + 4, '잡음 영상', { a: 'end', s: 11 }) + T(x + 78, yc + 4, '출력', { a: 'start', s: 11 })
        + FK.A2(x + 108, yc, x + 136, yc, 'ld', 6) + T(x + 142, yc + 4, tgt, { a: 'start', s: 11, c: 'lb' });
      s += bow(60, 268, '깨끗한 영상') + bow(350, 268, '잡음 영상');
      return FK.fig(560, 306, 'Noise2Clean과 Noise2Noise의 기울기', s,
        R`(위 왼쪽) 깨끗한 표적이 있으면 잡음 입력에서 출발한 L2 손실의 기울기가 출력을 곧장 그쪽으로 끕니다. (위 오른쪽) 표적도 잡음이 낀 영상이면 표본마다 기울기 방향이 흩어지지만(가는 선), 잡음의 평균이 0이므로 **평균 기울기**는 보이지 않는 깨끗한 표적을 향합니다. (아래) 같은 인코더–디코더 망에 잡음 영상을 넣고, 출력을 N2C는 깨끗한 영상과, N2N은 또 다른 잡음 영상과 비교합니다. 자료가 충분하면 두 학습의 해가 같아지는 이유입니다.`);
    },
    // slides 54, 57–58: list-mode events binned into K = 4 frames; inputs and targets of N2N and N2F
    m16ListMode() {
      const x0 = 40, x1 = 520, tx = (m) => x0 + ((x1 - x0) * m) / 20;
      const hash = (k) => { const v = Math.sin(k * 91.17 + 3.3) * 43758.5453; return v - Math.floor(v); };
      let s = FK.L(x0, 70, x1, 70, 'ax');
      for (let k = 0; k < 120; k++) { const m = 20 * hash(k), hgt = 8 + 10 * hash(k + 500); s += FK.L(tx(m), 70, tx(m), 70 - hgt, m < 5 ? 'ld' : m < 10 ? 'rx' : 'dm'); }
      [0, 5, 10, 15, 20].forEach((m) => { s += FK.L(tx(m), 30, tx(m), 78, m % 20 ? 'dm ds' : 'ax') + T(tx(m), 92, m + '분', { s: 10 }); });
      s += T(x0, 24, '리스트 모드: 검출된 사건 하나하나의 시각·위치·에너지', { a: 'start', s: 11 });
      ['y_1', 'y_2', 'y_3', 'y_4'].forEach((t, i) => { s += bx(tx(5 * i) + 14, 106, tx(5) - tx(0) - 28, 26, t, i === 0 ? 'bm2' : 'bm', 12); });
      s += FK.P(`M${tx(0) + 6},146 L${tx(0) + 6},154 L${tx(20) - 6},154 L${tx(20) - 6},146`, 'gd') + T(tx(10), 172, 'ȳ = y_1 + y_2 + y_3 + y_4 : 전체 스캔 (20분)', { s: 11 });
      s += T(tx(2.5), 196, '입력 (짧은 스캔)', { s: 10, c: 'lb' }) + T(tx(7.5), 196, 'N2N 표적', { s: 10, c: 'rl' }) + T(tx(15), 196, 'N2F 표적: ȳ 전체', { s: 10 });
      s += T(280, 222, 'pred(ȳ | y_1) = α·y_1 + (1 − α)·f_{θ*}(y_1),   α ≈ 1/K = 1/4', { c: 'em', s: 11 });
      return FK.fig(560, 232, '리스트 모드 자료와 시간 구간 나누기', s,
        R`리스트 모드 자료는 사건마다 기록되므로, 20분 촬영을 $K=4$개의 5분 구간으로 나누어 $y_1,\dots,y_4$를 뒤늦게 만들 수 있습니다. $y_1$(파랑)이 짧은 스캔 입력, $y_2$(주황)가 Noise2Noise의 표적, 합 $\bar y$가 전체 스캔입니다. 전체 스캔에는 입력 $y_1$이 **그대로 들어 있으므로**, 전체 스캔을 흉내 내려면 출력과 입력을 $\alpha\approx1/K$로 섞습니다.`);
    },
    // slide 63 (A): PSNR vs test count, graph readings of every method against the Poisson limits
    m16Psnr() {
      const base = 26.2, ideal = base + 10 * Math.log10(19), ps = [5, 10, 15, 20, 25, 30, 35, 40, 45, 50];
      const z = (v) => ps.map((m, k) => [m, v[k]]);
      const rin = z([26.2, 29.4, 31.4, 33.0, 34.2, 35.3, 36.3, 37.2, 38.1, 38.9]);
      const ri = z([37.9, 38.6, 39.0, 39.4, 39.8, 40.1, 40.5, 40.9, 41.3, 41.7]);
      const rf = z([37.6, 38.4, 38.8, 39.25, 39.7, 40.1, 40.45, 40.9, 41.3, 41.7]);
      const rn = z([37.8, 38.2, 38.5, 38.6, 38.7, 38.75, 38.8, 38.85, 38.85, 38.9]);
      const rg = z([35.5, 36.1, 36.6, 36.9, 37.05, 37.2, 37.3, 38.0, 38.75, 39.5]);
      const rb = z([34.3, 35.75, 36.4, 36.8, 37.0, 37.25, 37.4, 37.5, 37.6, 38.15]);
      return FK.G({ w: 560, h: 300, x: [2, 52], y: [25, 43], m: [14, 18, 30, 40], ax0: 25, ay0: 2, label: 'PSNR과 시험 계수 비율',
        xt: [5, 10, 20, 30, 40, 50].map((v) => [v, String(v)]), yt: [26, 30, 34, 38, 42].map((v) => [v, String(v)]), xl: 'Test Count p (%)', yl: 'PSNR (dB)',
        c: [{ f: (m) => base + 10 * Math.log10((19 * m / 100) / (1 - m / 100)), a: 4, b: 51, c: 'vl' },
          { f: () => ideal, a: 4, b: 51, c: 'dm ds' },
          { f: (m) => ideal + 10 * Math.log10(1 / (1 - m / 100)), a: 4, b: 51, c: 'ld' }],
        extra: (X, Y) => {
          let s = rin.map(([m, v]) => FK.dot(X, Y, m, v)).join('') + ri.map(([m, v]) => FK.dot(X, Y, m, v, true)).join('');
          s += rn.map(([m, v]) => FK.L(X(m) - 3, Y(v) - 3, X(m) + 3, Y(v) + 3, 'vl') + FK.L(X(m) - 3, Y(v) + 3, X(m) + 3, Y(v) - 3, 'vl')).join('');
          s += rf.map(([m, v]) => FK.L(X(m) - 4, Y(v), X(m) + 4, Y(v), 'rx') + FK.L(X(m), Y(v) - 4, X(m), Y(v) + 4, 'rx')).join('');
          s += rg.map(([m, v]) => tri(X(m), Y(v))).join('') + rb.map(([m, v]) => FK.R(X(m) - 3, Y(v) - 3, 6, 6, 'sv')).join('');
          s += FK.legend(X(22), Y(31.6), [['vl', '이론: 입력 26.2 + 10log₁₀(19p/(1−p))'], ['dm ds', '이론: 이상적 N2N (깨끗한 영상)'], ['ld', '이론: 이상적 iN2N']]);
          s += T(X(22), Y(27.9), '● 입력  ○ iN2N  + N2F  × N2N', { a: 'start', s: 11 }) + T(X(22), Y(26.7), '△ 가우시안  □ VST-BM3D (그래프에서 읽은 값)', { a: 'start', s: 11 });
          return s;
        },
        cap: R`논문의 PSNR 그래프에서 읽은 값(기호)과 포아송 통계로 계산한 곡선(16.11절 예제 4). 범례의 N2N, iN2N, N2F는 논문 범례의 N2N POI, iN2N POI, N2F POI(포아송 손실로 학습)입니다. 입력의 곡선은 5%의 읽은 값 하나에만 맞추었는데도 나머지 아홉 점을 0.1 dB 안팎으로 지나갑니다. 깨끗한 영상을 내는 N2N은 전체 스캔 자체의 잡음 때문에 약 $39$ dB에서 멈추고, 입력을 $\alpha=p$만큼 섞는 iN2N은 $10\log_{10}\frac1{1-p}$만큼 더 올라갑니다. N2F는 iN2N과 거의 겹치고, 고전적 방법인 가우시안 필터와 VST-BM3D는 그보다 2–4 dB 아래에 있습니다. 실제 망은 이상적 한계보다 조금 아래에 있습니다.` });
    },
    // slide 63 (B): SSIM vs test count, graph readings
    m16Ssim() {
      const ps = [5, 10, 15, 20, 25, 30, 35, 40, 45, 50], z = (v) => ps.map((m, k) => [m, v[k]]);
      const S = [
        ['vl', '입력 (짧은 스캔)', z([0.65, 0.735, 0.79, 0.828, 0.856, 0.879, 0.897, 0.913, 0.926, 0.936]), 'dot'],
        ['ld', 'iN2N ≈ N2F', z([0.899, 0.910, 0.918, 0.925, 0.931, 0.936, 0.942, 0.947, 0.952, 0.957]), 'open'],
        ['dm ds', 'N2N', z([0.894, 0.898, 0.900, 0.902, 0.903, 0.903, 0.904, 0.905, 0.905, 0.905]), 'x'],
        ['rx', '가우시안 필터', z([0.859, 0.867, 0.877, 0.881, 0.885, 0.896, 0.910, 0.923, 0.934, 0.943]), 'tri'],
        ['dm', 'VST-BM3D', z([0.848, 0.862, 0.869, 0.873, 0.876, 0.879, 0.893, 0.906, 0.920, 0.930]), 'sq'],
      ];
      return FK.G({ w: 560, h: 270, x: [2, 52], y: [0.63, 0.97], m: [14, 18, 30, 44], ax0: 0.63, ay0: 2, label: 'SSIM과 시험 계수 비율',
        xt: [5, 10, 20, 30, 40, 50].map((v) => [v, String(v)]), yt: [0.65, 0.7, 0.75, 0.8, 0.85, 0.9, 0.95].map((v) => [v, v.toFixed(2)]), xl: 'Test Count p (%)', yl: 'SSIM',
        c: S.map(([c, , pts]) => ({ pts, c })),
        extra: (X, Y) => {
          let s = '';
          S.forEach(([, , pts, mk]) => pts.forEach(([m, v]) => {
            const x = X(m), y = Y(v);
            s += mk === 'dot' ? FK.dot(X, Y, m, v) : mk === 'open' ? FK.dot(X, Y, m, v, true) : mk === 'tri' ? tri(x, y)
              : mk === 'sq' ? FK.R(x - 3, y - 3, 6, 6, 'sv') : FK.L(x - 3, y - 3, x + 3, y + 3, 'vl') + FK.L(x - 3, y + 3, x + 3, y - 3, 'vl');
          }));
          return s + FK.legend(X(30), Y(0.775), S.map(([c, t]) => [c, t]));
        },
        cap: R`논문의 SSIM 그래프에서 읽은 값(전체 스캔 기준). 입력은 5%에서 $0.65$로 가장 낮고 계수가 늘수록 빠르게 오르며, N2N은 약 $0.90$에서 평평합니다(PSNR과 같은 이유로, 깨끗한 영상이 잡음 낀 기준과 닮을 수 있는 정도에 한계가 있습니다). 입력을 섞는 iN2N(과 거의 겹치는 N2F)이 모든 비율에서 가장 높고, 고전적 방법은 그 아래에 있습니다.` });
    },
    // slide 15: the residual building block, and plain vs residual stacks
    m16ResBlock() {
      let s = T(200, 20, 'x', { c: 'em', s: 13 }) + up(200, 26, 200, 42);
      s += bx(140, 42, 120, 26, '가중치 층', 'bm', 11) + up(200, 68, 200, 90) + T(208, 84, 'ReLU', { a: 'start', s: 10 });
      s += bx(140, 90, 120, 26, '가중치 층', 'bm', 11) + up(200, 116, 200, 137);
      s += FK.C(200, 146, 9, 'jt') + T(200, 150.5, '+', { c: 'em', s: 13 }) + up(200, 155, 200, 178) + T(200, 192, 'ReLU', { s: 10 });
      s += FK.P('M200,32 L310,32 L310,146 L214,146', 'ld') + FK.A(222, 146, 210, 146, 'ld', 8);
      s += T(318, 84, 'x', { a: 'start', c: 'em', s: 13 }) + T(318, 102, '항등 (identity)', { a: 'start', s: 11, c: 'lb' });
      s += T(130, 84, 'F(x)', { a: 'end', c: 'it' }) + T(186, 166, 'F(x) + x', { a: 'end', c: 'it' });
      // right: plain and residual stacks
      const col = (x, title, res, n = 8) => {
        const w = 38;
        let t = T(x + w / 2, 12, title[0], { s: 10, c: 'em' }) + T(x + w / 2, 25, title[1], { s: 10, c: 'em' });
        for (let k = 0; k < n; k++) t += FK.R(x, 30 + k * 20, w, 12, res === null ? 'bm' : 'bm2') + (k < n - 1 ? FK.L(x + w / 2, 42 + k * 20, x + w / 2, 50 + k * 20, 'gd') : '');
        if (res) for (let k = 0; k < 8; k += 2) t += FK.P(`M${x + w},${36 + k * 20} C${x + w + 18},${40 + k * 20} ${x + w + 18},${72 + k * 20} ${x + w + 2},${76 + k * 20}`, 'ld');
        return t;
      };
      s += col(404, ['VGG-19', ''], null, 6) + col(452, ['34층', '일반망'], false) + col(500, ['34층', '잔차망'], true);
      return FK.fig(560, 200, '잔차 학습의 기본 블록', s,
        R`(왼쪽) ResNet의 기본 블록(“Residual learning: a building block”). 입력 $\mathbf x$가 가중치 층 두 개(사이에 ReLU)를 지나 $\mathcal F(\mathbf x)$가 되고, 지름길로 온 $\mathbf x$가 더해져 $\mathcal F(\mathbf x)+\mathbf x$가 된 뒤 ReLU를 거칩니다. (오른쪽) ResNet 논문이 비교한 VGG-19, 34층 일반망, 34층 잔차망을 줄여 그린 것: 잔차망에만 층 두 개마다 지름길(곡선)이 있습니다.`);
    },
    // slide 28: channel-wise probabilities of a segmentation output sum to 1 at every pixel
    m16PixelSoftmax() {
      const cell = 22, x0 = 60, y0 = 84, pr = [0.7, 0.2, 0.1];
      let s = '';
      for (let c = 2; c >= 0; c--) {
        const ox = x0 + c * 20, oy = y0 - c * 16;
        for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) s += FK.R(ox + j * cell, oy + i * cell, cell, cell, i === 1 && j === 2 ? 'bm2' : 'bm');
        s += T(ox - 6, oy - 2 + (c ? 0 : 16), `c = ${c + 1}`, { a: 'end', s: 10.5 });
      }
      s += FK.A2(x0 + 2 * cell + 11, y0 + cell + 11, x0 + 40 + 2 * cell + 11, y0 - 32 + cell + 11, 'ld', 6);
      s += T(x0 + 44, y0 + 4 * cell + 22, '채널 c: 클래스, 칸: 화소', { s: 10.5 });
      const tx = 300;
      s += T(tx, 40, '칠한 화소 n 하나의 채널 방향 값', { a: 'start', c: 'em', s: 11 });
      pr.forEach((v, k) => { s += T(tx, 66 + k * 22, `p_{θ}${'¹²³'[k]}(x_{n}) = ${v}`, { a: 'start', s: 11.5 }); });
      s += FK.L(tx, 126, tx + 150, 126, 'gd') + T(tx, 144, '합 = 1 (화소마다 소프트맥스)', { a: 'start', s: 11.5, c: 'lb' });
      s += T(tx, 172, '정답 y_{n} = (1, 0, 0) → 이 화소의 손실', { a: 'start', s: 11 }) + T(tx, 192, '−log 0.7 = 0.357', { a: 'start', s: 11.5, c: 'em' });
      return FK.fig(560, 210, '분할 출력의 채널 방향 확률', s,
        R`분할 망의 출력은 영상 크기의 채널 $C$개(그림은 $C=3$)이고, 화소마다 채널 방향으로 소프트맥스를 취해 확률의 합이 1이 됩니다(“Channel-wise pixel sum = 1”). 칠한 화소의 세 채널 값 $(0.7,0.2,0.1)$과 정답 클래스 1로 그 화소의 교차 엔트로피 $-\log0.7=0.357$을 얻고, 이를 모든 화소에 대해 평균한 것이 화소별 교차 엔트로피입니다.`);
    },
    // slide 34: the nnU-Net blueprint
    m16NnUnet() {
      let s = '';
      const head = (x, w, t) => T(x + w / 2, 18, t, { c: 'em', s: 11 });
      const col = (x, w, items, cls, y0 = 28, h = 26, gap = 6) => items.map((t, k) => bx(x, y0 + k * (h + gap), w, h, t, cls, 10)).join('');
      s += head(8, 104, '자료 지문') + col(8, 104, ['크기의 중앙값', '복셀 간격 분포', '강도 분포', '영상 종류'], 'bm');
      s += head(132, 170, '규칙 기반 설정') + col(132, 170, ['목표 간격, 영상·주석 재표본화', '강도 정규화', '패치·배치 크기, 망 구조', '저해상도 설정, 3D 단계적 여부'], 'bm2');
      s += bx(150, 162, 134, 22, 'GPU 메모리 한도', 'bm', 10) + up(217, 162, 217, 152);
      s += head(322, 96, '교차 검증 학습') + col(322, 96, ['2D U-Net', '3D U-Net', '3D 단계적'], 'bm');
      s += head(438, 114, '경험적 설정') + col(438, 114, ['앙상블 선택', '후처리 설정'], 'bm2') + bx(438, 124, 114, 26, '시험 자료 → 예측', 'bm', 10);
      s += up(112, 80, 130, 80) + up(302, 80, 320, 80) + up(418, 60, 436, 60) + up(495, 86, 495, 122);
      s += FK.R(8, 200, 544, 52, 'sv') + T(16, 218, '고정 설정 (자료와 무관)', { a: 'start', c: 'em', s: 11 })
        + T(16, 240, '구조 틀(U-Net) · 옵티마이저 · 학습률 · 학습 절차 · 자료 증강 · 추론 절차 · 손실 함수', { a: 'start', s: 10.5 });
      s += up(370, 200, 370, 126);
      return FK.fig(560, 262, 'nnU-Net의 자기 설정 방식', s,
        R`nnU-Net(Isensee 외 2021)의 설정 방식을 그렸습니다. 학습 자료에서 읽은 **자료 지문**과 GPU 메모리 한도로 **규칙 기반 설정**을 정하고, 자료와 무관한 **고정 설정**과 함께 2D, 3D, 3D 단계적 U-Net을 교차 검증으로 학습합니다. 마지막으로 **경험적 설정**(어느 조합을 앙상블할지, 어떤 후처리를 할지)을 교차 검증 성적으로 고른 뒤 시험 자료를 예측합니다.`);
    },
    // slide 60: the modified U-Net of the bone-scan study
    m16BoneNet() {
      const W = 36, H = 22, row = (r) => 34 + r * 50;
      const box = (x, r, t, cls) => bx(x, row(r), W, H, t, cls, 10.5);
      const ar = (x1, r) => up(x1 + W, row(r) + H / 2, x1 + W + 8, row(r) + H / 2);
      let s = '';
      // encoder
      s += box(20, 0, '64', 'bm') + ar(20, 0) + box(64, 0, '64', 'bm') + ar(64, 0) + box(108, 0, 'MP', 'sp');
      s += up(126, row(0) + H, 126, row(1)) + box(108, 1, '128', 'bm') + ar(108, 1) + box(152, 1, '128', 'bm') + ar(152, 1) + box(196, 1, 'MP', 'sp');
      s += up(214, row(1) + H, 214, row(2)) + box(196, 2, '128', 'bm') + ar(196, 2) + box(240, 2, '128', 'bm') + ar(240, 2) + box(284, 2, 'UP', 'sp');
      // decoder
      s += up(302, row(2), 302, row(1) + H) + box(284, 1, '64', 'bm2') + ar(284, 1) + box(328, 1, '64', 'bm') + ar(328, 1) + box(372, 1, 'UP', 'sp');
      s += up(390, row(1), 390, row(0) + H) + box(372, 0, '64', 'bm2') + ar(372, 0) + box(416, 0, '64', 'bm') + ar(416, 0) + box(460, 0, '1', 'jt');
      // skip connections (dashed)
      s += up(144, row(0) + H / 2, 370, row(0) + H / 2, 'dm ds') + T(258, row(0) + H / 2 - 6, '건너뛰는 연결', { s: 10.5 });
      s += up(232, row(1) + H / 2, 282, row(1) + H / 2, 'dm ds');
      s += T(330, 158, 'N: 3×3 합성곱 (출력 N채널)', { a: 'start', s: 10.5 }) + T(330, 174, '옅은 칸: 이어 붙인 뒤 3×3 합성곱', { a: 'start', s: 10.5 })
        + T(330, 190, 'MP: 최대 풀링, UP: 업샘플링(쌍선형)', { a: 'start', s: 10.5 }) + T(330, 206, '1: 1×1 합성곱 (1채널 출력)', { a: 'start', s: 10.5 });
      return FK.fig(560, 216, '뼈 스캔 잡음 제거에 쓴 U-Net', s,
        R`뼈 스캔 연구의 망: U-Net을 고쳐 64–128–128채널의 세 단으로 줄였습니다. 인코더는 $3\times3$ 합성곱 두 번 뒤 최대 풀링(MP)으로 내려가고, 디코더는 쌍선형 보간 업샘플링(UP) 뒤 같은 단의 인코더 특징을 이어 붙여(점선) $3\times3$ 합성곱을 하며, 마지막 $1\times1$ 합성곱이 1채널 영상(예측 계수)을 냅니다. 활성화는 ReLU이고 정규화 층은 없습니다.`);
    },
    // slide 65 (C, D): grade distributions of two evaluators, read from the bars
    m16Grades() {
      // grade counts read off the published bars (approximate); per bar [lowest grade … highest grade]
      const G = {
        A: [100, [[0, 32, 58, 10], [0, 2, 18, 80], [0, 7, 37, 56], [0, 2, 29, 69], [0, 3, 37, 60]], [[1, 46, 53, 0], [0, 8, 58, 34], [0, 16, 59, 25], [0, 10, 68, 22], [0, 6, 72, 22]]],
        B: [132, [[3, 63, 53, 13], [3, 15, 44, 70], [5, 23, 48, 56], [6, 16, 42, 68], [0, 25, 48, 59]], [[14, 87, 31, 0], [3, 33, 73, 23], [3, 53, 71, 5], [3, 42, 66, 21], [0, 40, 77, 15]]],
        C: [50, [[0, 25, 25, 0], [0, 0, 0, 50], [0, 2, 8, 40], [0, 0, 0, 50], [0, 2, 27, 21]], [[13, 37, 0, 0], [0, 0, 1, 49], [0, 2, 47, 1], [0, 0, 46, 4], [0, 16, 34, 0]]],
        D: [50, [[0, 0, 3, 47], [1, 7, 32, 10], [0, 0, 9, 41], [0, 3, 13, 34], [0, 0, 2, 48]], [[0, 0, 0, 50], [8, 37, 5, 0], [0, 2, 32, 16], [0, 0, 40, 10], [0, 0, 4, 46]]],
        E: [74, [[7, 2, 43, 18, 4], [5, 0, 35, 21, 13], [4, 0, 37, 21, 12], [7, 0, 34, 17, 16], [4, 1, 39, 21, 9]], [[4, 0, 40, 25, 5], [4, 0, 34, 28, 8], [4, 0, 36, 29, 5], [4, 0, 37, 27, 6], [4, 0, 37, 29, 4]]],
        F: [74, [[5, 37, 0, 32], [1, 22, 0, 51], [1, 19, 0, 54], [3, 14, 0, 57], [1, 17, 0, 56]], [[3, 35, 0, 36], [1, 20, 0, 53], [1, 15, 0, 58], [0, 16, 0, 58], [2, 15, 0, 57]]],
      };
      const F4 = [['rxh', 0.85], ['rxh', 0.32], ['ldh', 0.32], ['ldh', 0.85]], F5 = [['rxh', 0.85], ['dmh', 0.3], ['ldh', 0.22], ['ldh', 0.5], ['ldh', 0.9]];
      const tl = { A: '(A) 큰 뼈 구조의 해상도', B: '(B) 작은 뼈 구조의 해상도', C: '(C) 잡음 수준', D: '(D) 흐림', E: '(E) 소견의 섭취 정도', F: '(F) 소견의 구별' };
      const rect = (x, y, w, h, [c, o]) => `<rect class="${c}" x="${f1(x)}" y="${f1(y)}" width="${f1(w)}" height="${f1(h)}" style="fill-opacity:${o}"/>`;
      let s = '';
      Object.keys(G).forEach((key, n) => {
        const [tot, e1, e2] = G[key], x0 = 6 + (n % 3) * 185, y0 = Math.floor(n / 3) * 128, yb = y0 + 100, hb = 76 / tot, fc = key === 'E' ? F5 : F4;
        s += T(x0 + 96, y0 + 14, tl[key], { s: 10.5, c: 'em' }) + FK.L(x0 + 24, yb, x0 + 180, yb, 'ax') + FK.L(x0 + 24, yb, x0 + 24, yb - 76, 'ax');
        s += T(x0 + 20, yb + 4, '0', { a: 'end', s: 9 }) + T(x0 + 20, yb - 72, String(tot), { a: 'end', s: 9 });
        [e1, e2].forEach((ev, e) => {
          const gx = x0 + 30 + e * 78;
          ev.forEach((cnt, k) => {
            let y = yb;
            const x = gx + k * 14;
            cnt.forEach((m, g) => { if (m) { s += rect(x, y - m * hb, 11, m * hb, fc[g]); y -= m * hb; } });
            s += FK.R(x, yb - 76, 11, 76, 'sv');
          });
          s += T(gx + 33, yb + 13, `평가자 ${e + 1}`, { s: 9.5 });
        });
      });
      const leg = (y, items, fcs, head) => T(6, y + 10, head, { a: 'start', s: 10.5 }) + items.map((t, g) => rect(150 + g * 82, y, 14, 12, fcs[g]) + FK.R(150 + g * 82, y, 14, 12, 'sv') + T(168 + g * 82, y + 10, t, { a: 'start', s: 10.5 })).join('');
      s += leg(262, ['1 나쁨', '2 보통', '3 좋음', '4 우수'], F4, '등급 (E 제외)') + leg(282, ['−1 결손', '0 없음', '1 경미', '2 중등도', '3 뚜렷'], F5, '섭취 정도 (E)');
      s += T(6, 312, '막대 순서(평가자마다): QS · N2N · N2F · iN2N · FS', { a: 'start', s: 10.5 });
      return FK.fig(560, 320, '의사의 판정 등급 분포', s,
        R`임상 의사 두 명이 여섯 항목을 판정한 등급의 분포(논문 그림의 막대에서 읽은 근삿값). 세로축은 판정 건수로, 항목마다 전체 건수가 다릅니다((C)·(D)는 환자 50명). QS는 짧은(4분의 1 시간) 스캔, FS는 전체 스캔입니다. (C) 잡음 수준에서는 N2N이 두 평가자 모두에게 거의 전부 ‘우수’를 받았지만, (D) 흐림에서는 평가자 2가 N2N의 대부분을 ‘나쁨’·‘보통’으로 매겼습니다. iN2N은 해상도·잡음·흐림 모두에서 고르게 ‘좋음’ 이상이고, 섭취 정도와 소견의 구별에서는 방법 사이의 차이가 작습니다(16.11절 예제 5).`);
    },

    // ---- pictures of the medical images themselves (all synthetic phantoms) ----
    m16Modality() {
      const ct = grid(40, 32, ctAbd(), 2), mr = brain('T2'), pet = brainPet(0);
      let s = pan(20, 34, 3, ct, GRAY(14), 'X선 CT (복부 단면)') + pan(186, 22, 3, mr, GRAY(12), 'MRI (뇌, T2 강조)') + pan(320, 22, 3, pet, CMAP(jet, 12), 'PET (뇌, FDG)');
      for (let k = 0; k < 10; k++) s += FK.R(440, 22 + k * 10.8, 10, 10.8, '') .replace('class=""', `style="fill:${hex(...jet(1 - k / 9))}"`);
      s += FK.R(440, 22, 10, 108, 'dm') + T(454, 30, '섭취 많음', { a: 'start', s: 10 }) + T(454, 130, '적음', { a: 'start', s: 10 });
      s += FK.P('M20,148v6h120v-6', 'gd') + T(80, 170, '구조적 변화 진단', { s: 11.5, c: 'lb' });
      s += FK.P('M186,148v6h230v-6', 'gd') + T(301, 170, '기능적·생화학적 변화 진단', { s: 11.5, c: 'lb' });
      return FK.fig(560, 180, 'CT, MRI, PET 영상의 예', s,
        R`세 장비가 만든 영상(모두 단순한 도형으로 합성한 모형). CT는 X선 감쇠를 재므로 뼈(척추)는 희고 공기(장 속 가스)는 검으며 장기의 경계가 또렷합니다. T2 강조 MRI에서는 물이 많은 뇌척수액(가운데 뇌실, 뇌 둘레)이 밝습니다. FDG PET은 포도당을 많이 쓰는 대뇌 피질에서 섭취가 높고(빨강) 백질은 낮으며(초록), 해부 구조는 흐릿합니다.`);
    },
    m16Fusion() {
      const W = 40, H = 32, ctg = grid(W, H, ctAbd({ tumor: true }), 2);
      const pet = blur(pois(grid(W, H, petAbd, 2), 40, 61), 0.9), pm = Math.max(...pet.flat()), pn = gmap(pet, (v) => v / pm);
      const fus = overlay(ctg, pn, hot, 0.85, 0.4);
      const tx = (x0) => x0 + 0.68 * W * 3, ty = 34 + 0.44 * H * 3;
      const arr = (x0) => FK.A(tx(x0) + 22, ty - 22, tx(x0) + 6, ty - 6, 'rx', 8);
      let s = pan(20, 34, 3, pn, INV(10), 'PET (FDG)') + pan(200, 34, 3, fus, RGB(6), '융합 (PET/CT)') + pan(380, 34, 3, ctg, GRAY(14), 'CT');
      s += arr(20) + arr(200) + arr(380) + T(tx(20) + 24, ty - 26, '종양', { a: 'start', s: 10.5, c: 'rl' });
      return FK.fig(560, 140, 'PET, 융합 영상, CT의 같은 복부 단면', s,
        R`같은 복부 단면의 PET, 두 영상을 겹친 융합 영상, CT(합성 모형). PET(진할수록 섭취가 많음)에서 종양은 짙은 점(화살표)으로 드러나지만 어느 장기인지 알기 어렵고, CT는 장기 경계가 또렷하지만 종양의 대사는 보이지 않습니다. 융합 영상은 CT 위에 PET의 섭취를 색으로 얹어 “어디에서 무슨 일이 일어나는가”를 함께 보여 줍니다. 신장도 FDG가 배설되며 모여 밝게 보입니다.`);
    },
    m16Dementia() {
      const st = [[0, '정상'], [0.45, 'MCI'], [1, 'AD']], PC = (v) => (v < 0.05 ? '#000000' : CMAP(jet, 12)(v));
      let s = T(56, 80, 'MRI', { a: 'end', c: 'em' }) + T(56, 196, 'FDG PET', { a: 'end', c: 'em', s: 11 });
      st.forEach(([a, t], k) => {
        const x = 66 + k * 108;
        s += pan(x, 22, 3, brain('T1', a), GRAY(12), t) + pan(x, 140, 3, brainPet(a), PC, '');
      });
      s += T(400, 70, '나이·병이 진행하면', { a: 'start', s: 11 }) + T(400, 88, '→ 뇌실과 고랑이 넓어짐', { a: 'start', s: 11 });
      s += T(400, 186, '→ 측두·두정엽의', { a: 'start', s: 11 }) + T(400, 204, '포도당 대사가 먼저 줄어듦', { a: 'start', s: 11 });
      return FK.fig(560, 256, '정상, 경도인지장애, 알츠하이머병의 MRI와 PET', s,
        R`정상 → 경도인지장애(MCI) → 알츠하이머병(AD)의 뇌 단면을 흉내 낸 합성 모형. 위 줄 T1 강조 MRI에서는 위축이 진행하며 뇌실과 고랑(어두운 뇌척수액)이 넓어지고, 아래 줄 FDG PET에서는 양옆·뒤쪽(측두·두정엽) 피질의 섭취가 빨강에서 초록·파랑으로 떨어집니다. 구조의 변화는 늦고 대사의 변화는 이르기 때문에, MCI 단계에서는 PET이 더 많은 정보를 줄 수 있습니다.`);
    },
    m16AdInputs() {
      const amy = blur(grid(26, 30, (u, v) => { const l = brainLab(u, v, 0.6); return l === 4 ? 0.95 : l === 5 ? 0.6 : l === 1 ? 0.05 : 0; }, 2), 0.8);
      const tau = blur(grid(26, 30, (u, v) => { const l = brainLab(u, v, 0.6); return l === 4 ? 0.15 + 0.85 * clamp((Math.abs(u) - 0.3) / 0.25) * clamp((v + 0.1) / 0.3) : l === 5 ? 0.12 : 0; }, 2), 0.8);
      let s = pan(20, 30, 3, brain('T1', 0.7, 2, 26, 30), GRAY(12), 'MRI') + pan(108, 30, 3, amy, CMAP(hot, 10), '아밀로이드-β PET') + pan(196, 30, 3, tau, INV(8), '타우 PET');
      s += FK.A(282, 75, 302, 75, 'ax', 8) + bx(304, 50, 64, 50, 'CNN', 'bm2', 12);
      const cl = ['인지 정상 (CN)', '경도인지장애 (MCI)', '알츠하이머병 (AD)'];
      cl.forEach((t, k) => { const y = 34 + k * 42; s += FK.A(370, 75, 404, y + 13, 'ld', 7) + bx(406, y, 140, 26, t, k === 2 ? 'bm2' : 'bm', 11); });
      return FK.fig(560, 136, '알츠하이머병 단계 분류의 입력과 출력', s,
        R`알츠하이머병 단계 분류. 한 환자의 MRI(구조), 아밀로이드-β PET, 타우 PET(분자 변화) 같은 영상을 CNN에 넣고 세 클래스 중 하나를 고릅니다(그림은 AD 환자를 흉내 낸 합성 모형: 아밀로이드는 피질 전체에, 타우는 측두엽에 많이 모였습니다). ADNI 같은 공개 자료가 이런 영상과 진단 레이블을 함께 제공합니다.`);
    },
    m16Cxr() {
      const fr = grid(40, 40, cxrF(), 2), la = grid(34, 40, cxrL, 2);
      let s = pan(20, 26, 3, fr, GRAY(12), '정면 (PA)') + pan(150, 26, 3, la, GRAY(12), '측면');
      const lab = ['소견 없음', '종격동 확대', '심비대', '폐 음영', '폐 병변', '부종', '경화', '폐렴', '무기폐', '기흉', '흉수', '기타 흉막 소견', '골절', '의료 기구'];
      lab.forEach((t, k) => { const y = 16 + k * 15.2; s += FK.A(262, 86, 318, y - 4, 'dm', 5) + T(322, y, t, { a: 'start', s: 11 }); });
      s += T(470, 60, '한 사진에', { a: 'start', s: 10.5, c: 'lb' }) + T(470, 76, '여러 소견이', { a: 'start', s: 10.5, c: 'lb' }) + T(470, 92, '함께 있을 수', { a: 'start', s: 10.5, c: 'lb' }) + T(470, 108, '있음', { a: 'start', s: 10.5, c: 'lb' });
      return FK.fig(560, 226, '흉부 X선과 14가지 소견', s,
        R`흉부 X선 정면·측면 사진(합성 모형: 폐는 공기라 어둡고, 심장·뼈·횡격막 아래는 밝습니다)에서 14가지 소견을 판정합니다. 화살표가 모두 나가 있듯 한 사진에 여러 소견이 함께 있을 수 있으므로 소견마다 따로 “있다/없다”를 내는 다중 레이블 문제입니다. MIMIC-CXR, CheXpert, NIH Chest X-ray가 이런 레이블을 단 대표 자료입니다.`);
    },
    m16Datasets() {
      const ch = [['포유류', '태반류', '식육목', '갯과', '개', '사역견', '허스키'], ['탈것', '운송체', '수상 운송체', '범선', '돛단배', '삼동선']];
      let s = T(14, 16, 'ImageNet: 클래스가 단어 계층에 놓임', { a: 'start', c: 'em', s: 11.5 });
      ch.forEach((row, r) => row.forEach((t, k) => {
        const x = 14 + k * 78, y = 26 + r * 34;
        s += bx(x, y, 64, 24, t, k === row.length - 1 ? 'bm2' : 'bm', 10.5) + (k ? FK.A(x - 13, y + 12, x - 1, y + 12, 'ax', 6) : '');
      }));
      // MNIST-like digits drawn from strokes with a little random slant, size and thickness
      const DG = [
        Array.from({ length: 17 }, (_, k) => [0.5 + 0.27 * Math.sin((2 * Math.PI * k) / 16), 0.5 - 0.37 * Math.cos((2 * Math.PI * k) / 16)]),
        [[0.36, 0.26], [0.55, 0.12], [0.55, 0.88]], [[0.25, 0.3], [0.38, 0.14], [0.6, 0.13], [0.72, 0.28], [0.66, 0.45], [0.26, 0.86], [0.78, 0.86]],
        [[0.26, 0.18], [0.6, 0.12], [0.72, 0.28], [0.48, 0.47], [0.74, 0.62], [0.66, 0.84], [0.28, 0.86]], [[0.64, 0.88], [0.62, 0.12], [0.22, 0.62], [0.8, 0.62]],
        [[0.74, 0.13], [0.34, 0.13], [0.3, 0.45], [0.6, 0.42], [0.75, 0.62], [0.6, 0.86], [0.26, 0.8]], [[0.68, 0.12], [0.4, 0.3], [0.28, 0.62], [0.4, 0.86], [0.64, 0.84], [0.72, 0.64], [0.55, 0.5], [0.3, 0.6]],
        [[0.22, 0.14], [0.78, 0.14], [0.45, 0.88]], [...Array.from({ length: 17 }, (_, k) => [0.5 + 0.2 * Math.sin((2 * Math.PI * k) / 16), 0.31 - 0.17 * Math.cos((2 * Math.PI * k) / 16)]), ...Array.from({ length: 17 }, (_, k) => [0.5 - 0.24 * Math.sin((2 * Math.PI * k) / 16), 0.68 - 0.2 * Math.cos((2 * Math.PI * k) / 16)])],
        [[0.7, 0.38], [0.5, 0.5], [0.3, 0.36], [0.42, 0.14], [0.68, 0.18], [0.7, 0.38], [0.6, 0.88]],
      ];
      const r = MF.rng(28);
      const digit = (d) => {
        const th = 0.35 * (r() - 0.5), sc = 0.85 + 0.2 * r(), dx = 0.08 * (r() - 0.5), dy = 0.08 * (r() - 0.5), tk = 0.075 + 0.04 * r(), c = Math.cos(th), sn = Math.sin(th);
        const P = DG[d].map(([x, y]) => [0.5 + sc * ((x - 0.5) * c - (y - 0.5) * sn) + dx, 0.5 + sc * ((x - 0.5) * sn + (y - 0.5) * c) + dy]);
        return blur(grid(12, 12, (u, v) => { const x = (u + 1) / 2, y = (v + 1) / 2; let m = 0; for (let k = 1; k < P.length; k++) m = Math.max(m, cap(x, y, ...P[k - 1], ...P[k], tk, 5)); return m; }), 0.35);
      };
      s += T(14, 112, 'MNIST: 28×28 흑백 손글씨 숫자 (10클래스)', { a: 'start', c: 'em', s: 11.5 });
      for (let d = 0; d < 10; d++) for (let k = 0; k < 4; k++) s += ras(14 + d * 25, 120 + k * 25, 2, digit(d), GRAY(6), { frame: false });
      s += FK.R(14, 120, 249, 99, 'dm');
      s += T(290, 112, 'CIFAR-10: 32×32 컬러 사진 (10클래스)', { a: 'start', c: 'em', s: 11.5 });
      ['비행기', '자동차', '새', '고양이', '사슴', '개', '개구리', '말', '배', '트럭'].forEach((t, k) => { s += bx(290 + (k % 2) * 124, 120 + Math.floor(k / 2) * 20, 118, 17, t, 'bm', 10.5); });
      return FK.fig(560, 226, '대표적인 영상 분류 자료', s,
        R`대표적인 분류 자료. (위) ImageNet의 클래스는 단어 계층의 잎에 놓여 있어, 허스키와 다른 사역견처럼 계층에서 가까운 클래스끼리 헷갈리기 쉽습니다. (아래 왼쪽) MNIST풍 손글씨 숫자(여기서는 획을 조금씩 비틀어 합성), (아래 오른쪽) CIFAR-10의 열 개 클래스. CIFAR-100은 같은 크기의 사진을 100개 클래스로 나눕니다.`);
    },
    m16AlexNet() {
      const Ls = [[224, 3, '224²×3'], [55, 96, '55²×96'], [27, 256, '27²×256'], [13, 384, '13²×384'], [13, 384, '13²×384'], [13, 256, '13²×256']];
      let s = '', x = 14;
      const yc = 100, pool = [false, true, true, false, false, true];
      Ls.forEach(([n, c, t], k) => {
        const h = 16 + 0.45 * n, w = 8 + 3 * Math.log2(c);
        s += FK.R(x, yc - h / 2, w, h, k ? 'bm2' : 'bm') + (k ? FK.L(x, yc, x + w, yc, 'dm ds') : '') + T(x + w / 2, yc + h / 2 + 13, t, { s: 9.5 });
        s += FK.A(x + w + 2, yc, x + w + 16, yc, 'ax', 6) + (pool[k] ? T(x + w + 9, yc - 26, '풀링', { s: 9, c: 'rl' }) : '');
        x += w + 18;
      });
      [['4096', 0.9], ['4096', 0.9], ['1000', 0.5]].forEach(([t, f], k) => { s += FK.R(x, yc - 50 * f, 12, 100 * f, 'bm2') + T(x + 6, yc + 50 * f + 13 + (k === 1 ? 12 : 0), t, { s: 9.5 }) + (k < 2 ? FK.A(x + 13, yc, x + 23, yc, 'ax', 6) : ''); x += 26; });
      s += T(14, 18, '합성곱층 5개 + 완전 연결층 3개 (점선: GPU 두 개로 채널을 반씩 나눔)', { a: 'start', s: 10.5 });
      s += T(x - 40, 192, '완전 연결', { s: 9.5 });
      // top-5 guesses for a leopard-like photo
      const X0 = 404, rr = MF.rng(14), spots = Array.from({ length: 22 }, () => [2 * rr() - 1, 2 * rr() - 1, 0.08 + 0.06 * rr()]);
      const img = grid(20, 20, (u, v) => { const sp = spots.some(([a, b, q]) => Math.hypot(u - a, v - b) < q && Math.hypot(u - a, v - b) > q * 0.45); const bg = 0.75 + 0.15 * v; return sp ? [0.25, 0.18, 0.1] : [bg, 0.62 * bg, 0.25 * bg]; });
      s += ras(X0 + 30, 32, 3, img, RGB(6)) + T(X0 + 60, 26, '입력: 표범 무늬 사진', { s: 10 });
      [['표범', 0.82], ['재규어', 0.1], ['치타', 0.05], ['눈표범', 0.02], ['이집트고양이', 0.01]].forEach(([t, p], k) => {
        const y = 124 + k * 13;
        s += FK.R(X0 + 66, y - 9, 70 * p + 1, 9, k ? 'bm' : 'bm2') + T(X0 + 62, y, t, { a: 'end', s: 9.5 });
      });
      s += T(X0 + 62, 108, '상위 5개 예측', { s: 10 });
      return FK.fig(560, 200, 'AlexNet의 구조와 상위 5개 예측', s,
        R`AlexNet(2012). 입력 $224\times224\times3$ 사진에 $11\times11$ 합성곱(보폭 4)부터 $3\times3$ 합성곱까지 다섯 층과 최대 풀링을 거쳐 특징 맵이 작고 깊어지고(상자의 높이: 한 변, 너비: 채널 수의 로그), 완전 연결층 4096 → 4096 → 1000이 클래스 점수를 냅니다. 당시 GPU 메모리가 작아 채널을 두 GPU에 반씩 나누어 계산했습니다. 오른쪽은 표범 무늬 사진에 대한 상위 5개 예측의 모양으로, 틀린 후보도 재규어·치타처럼 비슷한 클래스입니다(막대 길이는 설명용).`);
    },
    m16Triage() {
      let s = pan(14, 40, 3, blur(grid(24, 24, cxrF()), 0.4), GRAY(10), '흉부 X선');
      s += FK.A(90, 76, 112, 76, 'ax', 7);
      for (let k = 2; k >= 0; k--) s += FK.R(114 + 5 * k, 58 - 5 * k, 72, 40, k ? 'bm' : 'bm2');
      s += T(150, 82, 'CNN 앙상블', { s: 10, c: 'em' }) + FK.A(198, 76, 216, 76, 'ax', 7);
      s += T(236, 46, '예측 우선순위', { s: 10 }) + bx(220, 60, 32, 32, 'U', 'bm2', 13);
      const Q = ['N', 'N', 'NU', 'U', 'U', 'U', 'C'], op = { N: 0, NU: 0.15, U: 0.35, C: 0.75 };
      s += T(412, 46, '판독 대기열', { s: 10.5 });
      Q.forEach((t, k) => { const x = 300 + k * 32; s += `<rect class="rxh" x="${x}" y="60" width="32" height="32" style="fill-opacity:${op[t]}"/>` + FK.R(x, 60, 32, 32, 'sv') + T(x + 16, 81, t, { c: 'em' }); });
      s += FK.P('M236,92V116H412V98', 'gd') + FK.A(412, 104, 412, 94, 'ax', 7) + T(324, 130, '같은 우선순위의 맨 뒤에 끼워 넣음', { s: 10.5 });
      s += FK.A(530, 76, 552, 76, 'ld', 7) + T(552, 108, '먼저 읽음', { a: 'end', s: 10.5, c: 'lb' });
      s += T(300, 150, 'N 정상 · NU 비긴급 · U 긴급 · C 위급', { a: 'start', s: 10.5 });
      return FK.fig(560, 160, '판독 우선순위 분류와 대기열', s,
        R`판독 우선순위 분류(triage). 흉부 X선 한 장을 CNN 앙상블이 읽어 우선순위(여기서는 긴급 U)를 예측하면, 영상의학과 판독 대기열에서 같은 우선순위의 맨 뒤에 끼워 넣습니다. 대기열은 오른쪽(위급 C)부터 읽으므로, 급한 사진일수록 일찍 판독됩니다. 소견의 위치와 종류는 여전히 사람이 읽습니다.`);
    },
    m16GradCam() {
      const W = 24, sc = (u, v) => {
        let x = 0.5 + 0.12 * v + 0.04 * Math.sin(9 * u);
        const dog = [ell(u, v, -0.3, 0.02, 0.36, 0.46), ell(u, v, -0.3, -0.45, 0.24, 0.2)], cat = [ell(u, v, 0.45, 0.62, 0.42, 0.24), ell(u, v, 0.66, 0.3, 0.17, 0.15)];
        x += (0.8 - x) * Math.max(...dog);
        x += (0.3 - x) * Math.max(ell(u, v, -0.5, -0.62, 0.07, 0.14, 0.3), ell(u, v, -0.1, -0.62, 0.07, 0.14, -0.3)) + (0.15 - x) * Math.max(ell(u, v, -0.38, -0.47, 0.035, 0.035), ell(u, v, -0.22, -0.47, 0.035, 0.035));
        x += (0.38 + 0.14 * Math.sin(20 * u) - x) * Math.max(...cat);
        return x;
      };
      const img = grid(W, W, sc, 2), md = grid(W, W, (u, v) => Math.max(ell(u, v, -0.3, 0.02, 0.36, 0.46), ell(u, v, -0.3, -0.45, 0.24, 0.2)), 2), mc = grid(W, W, (u, v) => Math.max(ell(u, v, 0.45, 0.62, 0.42, 0.24), ell(u, v, 0.66, 0.3, 0.17, 0.15)), 2);
      const nrm = (g) => { const m = Math.max(...g.flat()); return gmap(g, (v) => v / m); };
      const gx = gmap(img, (v, i, j) => (img[i][Math.min(W - 1, j + 1)] - img[i][Math.max(0, j - 1)] + img[Math.min(W - 1, i + 1)][j] - img[Math.max(0, i - 1)][j]) * 1.6);
      const DIV = (t) => (t >= 0 ? [1 - 0.9 * t, 1 - 0.7 * t, 1] : [1, 1 + 0.75 * t, 1 + 0.75 * t]);
      let s = '';
      [['', '원본'], ['유도', '역전파'], ['', 'Grad-CAM'], ['유도', 'Grad-CAM'], ['가림', '지도'], ['ResNet', 'Grad-CAM']].forEach(([a, b], k) => { s += T(96 + k * 82, 10, a, { s: 10 }) + T(96 + k * 82, 22, b, { s: 10 }); });
      [['고양이', mc, md], ['개', md, mc]].forEach(([t, m, o], r) => {
        const y = 28 + r * 84, cam = nrm(blur(coarse(m, 6), 1.4)), res = nrm(blur(coarse(m, 3), 2.4));
        s += T(52, y + 40, `‘${t}’`, { a: 'end', c: 'em' });
        s += ras(60, y, 3, img, GRAY(10)) + ras(142, y, 3, gmap(gx, (v) => 0.5 + v), GRAY(8));
        s += ras(224, y, 3, overlay(img, cam, jet, 0.6, 0.05), RGB(6)) + ras(306, y, 3, gmap(gx, (v, i, j) => 0.5 + v * cam[i][j]), GRAY(8));
        s += ras(388, y, 3, gmap(cam, (v, i, j) => DIV(clamp(v - 0.25 * o[i][j], -1, 1) * 0.9 - 0.15)), RGB(6)) + ras(470, y, 3, overlay(img, res, jet, 0.6, 0.05), RGB(6));
      });
      return FK.fig(560, 198, 'Grad-CAM으로 본 근거: 고양이와 개', s,
        R`개(왼쪽 위)와 고양이(오른쪽 아래)가 함께 있는 장면(합성)에 대해 ‘고양이’와 ‘개’ 클래스의 근거를 여러 방법으로 본 모습. 유도 역전파는 물은 클래스와 상관없이 두 동물의 윤곽을 모두 드러내지만, Grad-CAM(마지막 합성곱층의 특징 맵을 클래스 점수의 기울기로 가중한 열지도, 빨강일수록 큼)은 물은 클래스 쪽으로 옮겨 갑니다. 유도 Grad-CAM은 둘을 곱해 그 클래스의 윤곽만 남기고, 가림 지도는 영상의 한 부분을 가렸을 때 점수가 떨어지는 곳(파랑)입니다. 마지막 합성곱층의 해상도가 낮은 ResNet의 Grad-CAM은 더 넓게 퍼집니다.`);
    },
    m16Shortcut() {
      const N = 30, a = blur(grid(N, N, cxrF({ ptx: true })), 0.4), b = blur(grid(N, N, cxrF({ tube: true })), 0.4);
      const ha = blur(grid(N, N, (u, v) => 0.2 * ell(u, v, 0.35, 0, 0.3, 0.5) + ell(u, v, -0.45, -0.28, 0.22, 0.22)), 1.5);
      const hb = blur(grid(N, N, (u, v) => 0.15 + 0.9 * Math.max(cap(u, v, 0.98, 0.5, 0.7, 0.42, 0.12), cap(u, v, 0.7, 0.42, 0.45, 0.1, 0.12))), 1.5);
      const P = (u) => (u + 1) * 1.5 * N;
      let s = T(65, 16, '흉부 X선', { s: 10.5 }) + T(165, 16, '열지도', { s: 10.5 });
      s += ras(20, 24, 3, a, GRAY(10)) + FK.R(20 + P(-0.68), 24 + P(-0.5), P(-0.22) - P(-0.68), P(-0.05) - P(-0.5), 'rx');
      s += ras(120, 24, 3, overlay(a, ha, hot, 0.85, 0.15), RGB(6));
      s += ras(20, 122, 3, b, GRAY(10)) + FK.A(20 + P(0.5), 122 + P(-0.3), 20 + P(0.5), 122 + P(0.02), 'rx', 7) + FK.A(20 + P(0.85), 122 + P(0.95), 20 + P(0.82), 122 + P(0.62), 'rx', 7);
      s += ras(120, 122, 3, overlay(b, hb, hot, 0.85, 0.15), RGB(6));
      s += T(232, 50, '기흉 부위(상자)에 열지도가 모임', { a: 'start' }) + T(232, 70, '→ 병변을 보고 판단', { a: 'start', c: 'lb' });
      s += T(232, 148, '열지도가 폐가 아니라 흉관(화살표)에 몰림', { a: 'start' }) + T(232, 168, '→ “기흉”이 아니라 “흉관”을 찾는 지름길', { a: 'start', c: 'rl' });
      s += T(232, 188, '(흉관은 이미 치료받은 기흉 환자에게 있음)', { a: 'start', s: 10.5 });
      return FK.fig(560, 220, '기흉 분류기의 열지도: 옳은 근거와 지름길', s,
        R`기흉 분류기의 근거를 열지도로 본 두 경우(합성 모형, 밝을수록 기여가 큼). 위: 공기가 찬 부위(상자, 폐 무늬가 없는 어두운 곳)에 열지도가 모입니다. 아래: 정답은 맞혔지만 열지도가 폐가 아니라 가슴에 꽂힌 흉관(화살표)에 몰려 있습니다. 학습 자료에서 흉관과 기흉 레이블이 함께 나타났기 때문에 생긴 지름길로, 아직 흉관이 없는 응급 환자에서는 무너집니다(16.4절 예제 3).`);
    },
    m16Token() {
      const N = 20, r = MF.rng(22);
      const rows = [
        { a: '양성 영상', b: '양성 영상 + 음성 표지', act: '표지 바꾸기', v0: '10.00', v1: '4.37', o: { token: true }, mu: 0.3, sd: 0.9, red: -5.63, ax: [-7, 4] },
        { a: '음성 영상', b: '음성 영상 + 양성 표지', act: '표지 바꾸기', v0: '−13.86', v1: '−0.01', o: { token: true }, mu: 1.1, sd: 0.9, red: 13.85, ax: [-3, 15] },
        { a: '음성 영상', b: '어깨를 위 모서리로', act: '어깨 옮기기', v0: '−11.24', v1: '−4.77', o: { sh: true }, mu: 3.3, sd: 0.85, red: 6.47, ax: [0, 8] },
      ];
      let s = T(400, 14, '같은 조작을 한 시험 영상들의 출력 변화 Δ(로그 오즈)', { s: 10.5 });
      rows.forEach((q, k) => {
        const y = 26 + k * 100, g0 = blur(grid(N, N, cxrF(k === 2 ? {} : { token: true })), 0.4), g1 = blur(grid(N, N, cxrF(q.o)), 0.4);
        const ht = grid(N, N, (u, v) => (k === 2 ? Math.max(ell(u, v, -0.85, -0.92, 0.22, 0.16), ell(u, v, 0.85, -0.92, 0.22, 0.16)) : ell(u, v, -0.86, -0.86, 0.14, 0.14)) + 0.15 * ell(u, v, 0, 0.3, 0.6, 0.4));
        s += pan(14, y + 12, 3, g0, GRAY(8), q.a, { s: 10 }) + T(44, y + 86, q.v0, { s: 10.5 });
        s += FK.A(82, y + 42, 142, y + 42, 'ax', 7) + T(112, y + 36, q.act, { s: 10 });
        s += pan(150, y + 12, 3, overlay(g1, ht, hot, 0.9, 0.2), RGB(6), q.b, { s: 10 }) + T(180, y + 86, q.v1, { s: 10.5, c: 'rl' });
        const [a0, a1] = q.ax, X = (t) => 256 + ((t - a0) / (a1 - a0)) * 284, yc = y + 44;
        s += FK.L(256, yc + 22, 540, yc + 22, 'ax');
        for (let t = Math.ceil(a0); t <= a1; t += (a1 - a0 > 10 ? 2 : 1)) s += FK.L(X(t), yc + 22, X(t), yc + 25, 'ax') + T(X(t), yc + 36, String(t).replace('-', '−'), { s: 9.5 });
        for (let n = 0; n < 110; n++) {
          const t = clamp(q.mu + q.sd * MF.normal(r) * (r() < 0.1 ? 1.8 : 1), a0 + 0.2, a1 - 0.2);
          s += `<circle class="dmh" cx="${f1(X(t))}" cy="${f1(yc + 14 * (r() - 0.5) * 2 * Math.exp(-((t - q.mu) ** 2) / (2 * q.sd * q.sd)))}" r="1.3"/>`;
        }
        s += FK.C(X(q.red), yc, 4, 'rxh') + T(X(q.red), yc - 9, 'Δ = ' + (q.red > 0 ? '+' : '−') + Math.abs(q.red).toFixed(2), { s: 10, c: 'rl' });
      });
      return FK.fig(560, 326, '표지와 자세를 바꾸면 흔들리는 COVID-19 분류기', s,
        R`COVID-19 흉부 X선 분류기의 지름길을 확인한 실험(DeGrave 외 2021을 합성 모형으로 다시 그림). 왼쪽 수는 원래 영상의 출력(로그 오즈), 가운데는 폐를 그대로 둔 채 구석의 좌우 표지(흰 네모)를 상대 클래스 병원의 것으로 바꾸거나 어깨를 위 모서리로 옮긴 영상과 그 출력이며, 열지도(밝은 곳)가 표지와 어깨에 몰립니다. 오른쪽은 여러 시험 영상에 같은 조작을 했을 때의 출력 변화로, 주황 점이 왼쪽 예입니다. 점의 퍼짐은 설명용 모양이고, 주황 점의 값은 실험의 수입니다.`);
    },
    m16Cites() {
      const d = [[2017, 800], [2018, 3200], [2019, 7000], [2020, 10800], [2021, 15000], [2022, 18300], [2023, 21300], [2024, 24700], [2025, 28100], [2026, 22500]];
      return FK.G({ w: 560, h: 220, x: [2016.4, 2026.6], y: [0, 34000], m: [16, 16, 30, 44], label: 'U-Net 논문의 연간 인용 수',
        xt: d.map(([y]) => [y, String(y)]), yt: [[0, '0'], [10000, '1만'], [20000, '2만'], [30000, '3만']], yl: '연간 인용 수 (대략)', hg: [10000, 20000],
        extra: (X, Y) => d.map(([y, v]) => FK.R(X(y) - 13, Y(v), 26, Y(0) - Y(v), y === 2026 ? 'bm' : 'bm2')).join('') + T(X(2026), Y(22500) - 6, '11월까지', { s: 10 }),
        cap: R`U-Net 논문(MICCAI 2015)의 해마다 인용 수(검색 서비스의 막대그래프에서 읽은 대략값). 2017년 약 800회에서 2025년 약 2만 8천 회로 늘었고, 2026년은 특강 시점(11월)까지의 값입니다. 누적 인용은 15만 4천 회가 넘습니다.` });
    },
    m16CellSeg() {
      const sd = [[-0.55, -0.45], [-0.1, -0.6], [0.4, -0.5], [-0.62, 0.1], [-0.15, -0.05], [0.35, 0.0], [0.7, 0.35], [-0.4, 0.6], [0.1, 0.5], [0.55, -0.85]];
      const f = (u, v) => { const d = sd.map(([a, b]) => Math.hypot(u - a, v - b)).sort((p, q) => p - q); return [d[0], d[1] - d[0]]; };
      const inp = grid(40, 40, (u, v) => {
        const [d1, gap] = f(u, v);
        let x = 0.42 + 0.05 * Math.sin(13 * u + 7 * v);
        if (d1 < 0.36) x = gap < 0.06 ? 0.22 : 0.58 + 0.06 * Math.sin(25 * u) * Math.cos(21 * v) - 0.25 * clamp(1 - d1 / 0.07);
        else if (d1 < 0.4) x = 0.3;
        return x;
      }, 2);
      const out = grid(40, 40, (u, v) => { const [d1, gap] = f(u, v); return d1 < 0.37 && gap >= 0.05 ? 1 : 0; }, 2);
      let s = pan(20, 26, 3, gauss(inp, 0.03, 9), GRAY(10), '입력 타일 (세포 현미경 영상)') + FK.A(146, 86, 176, 86, 'ax', 8) + bx(180, 66, 70, 40, 'U-Net', 'bm2', 12) + FK.A(254, 86, 284, 86, 'ax', 8);
      s += pan(290, 26, 3, gmap(out, (v) => (v > 0.5 ? 1 : 0)), GRAY(2), '출력 분할 지도');
      s += T(420, 66, '흰색: 세포', { a: 'start', s: 10.5 }) + T(420, 84, '검정: 배경과', { a: 'start', s: 10.5 }) + T(420, 100, '맞닿은 세포 사이의 경계', { a: 'start', s: 10.5 });
      return FK.fig(560, 156, 'U-Net의 입력 타일과 출력 분할 지도', s,
        R`U-Net이 처음 풀었던 과제(합성 모형). 현미경으로 찍은 세포 영상 타일을 넣으면 화소마다 세포/배경을 칠한 분할 지도가 나옵니다. 세포끼리 맞닿은 곳에서도 그 사이의 얇은 경계를 배경으로 남겨야 세포 하나하나를 따로 셀 수 있습니다.`);
    },
    m16HausContour() {
      const n = 240, cx = 200, cy = 118, R0 = 78;
      const cv = (rf) => Array.from({ length: n }, (_, k) => { const t = (2 * Math.PI * k) / n, rr = rf(t); return [cx + R0 * rr * Math.cos(t), cy + R0 * rr * Math.sin(t)]; });
      const bump = (t, c, w) => Math.exp(-((Math.atan2(Math.sin(t - c), Math.cos(t - c)) / w) ** 2));
      const Xc = cv((t) => 0.98 + 0.05 * Math.sin(3 * t) + 0.04 * Math.cos(5 * t) - 0.3 * bump(t, -1.2, 0.11));
      const Yc = cv((t) => 1.12 + 0.04 * Math.sin(4 * t + 1) + 0.3 * bump(t, 2.3, 0.1));
      const far = (A, B) => { let best = [0, null, null]; A.forEach((p) => { let m = 1e9, q = null; B.forEach((b) => { const d = Math.hypot(p[0] - b[0], p[1] - b[1]); if (d < m) { m = d; q = b; } }); if (m > best[0]) best = [m, p, q]; }); return best; };
      const [dx, px, qx] = far(Xc, Yc), [dy, py, qy] = far(Yc, Xc);
      const path = (P, c) => FK.P('M' + P.map((p) => p.map(f1).join(',')).join('L') + 'Z', c);
      let s = path(Yc, 'rx') + path(Xc, 'ld');
      s += FK.L(px[0], px[1], qx[0], qx[1], 'dm ds') + FK.C(px[0], px[1], 3, 'jt') + FK.A(px[0], px[1], qx[0], qx[1], 'ld', 7);
      s += FK.L(py[0], py[1], qy[0], qy[1], 'dm ds') + FK.C(py[0], py[1], 3, 'jt') + FK.A(py[0], py[1], qy[0], qy[1], 'rx', 7);
      s += T(cx - 34, cy + 4, 'X', { c: 'it' }) + T(cx + R0 * 1.18, cy + 34, 'Y', { c: 'it' });
      s += T(px[0] + 16, px[1] + 6, 'sup_{x∈X} d(x, Y)', { a: 'start', s: 11, c: 'lb' }) + T(py[0] - 8, py[1] + 14, 'sup_{y∈Y} d(X, y)', { a: 'end', s: 11, c: 'rl' });
      s += T(372, 70, `X 쪽에서 가장 먼 거리 ${(dx / R0).toFixed(2)}`, { a: 'start', s: 11 }) + T(372, 90, `Y 쪽에서 가장 먼 거리 ${(dy / R0).toFixed(2)}`, { a: 'start', s: 11 });
      s += T(372, 116, `d_{H}(X, Y) = ${(Math.max(dx, dy) / R0).toFixed(2)}`, { a: 'start', c: 'em' }) + T(372, 140, '(길이 단위: X의 평균 반지름)', { a: 'start', s: 10 });
      return FK.fig(560, 236, '두 윤곽선의 하우스도르프 거리', s,
        R`두 윤곽선 $X$(파랑)와 $Y$(주황)의 하우스도르프 거리. 파란 화살표는 $X$의 점 가운데 $Y$에서 가장 멀리 떨어진 점(움푹 들어간 곳)에서 $Y$의 가장 가까운 점까지, 주황 화살표는 $Y$의 점 가운데 $X$에서 가장 먼 점(튀어나온 곳)에서 $X$까지입니다. 두 값 중 큰 것이 $d_H$이며, 넓이가 거의 같아도 윤곽의 한 곳이 크게 어긋나면 커집니다.`);
    },
    m16SegExamples() {
      const N = 28, L = (v) => (v ? PAL[(v - 1) % PAL.length] : null), r = MF.rng(34);
      const sd = Array.from({ length: 14 }, () => [2 * r() - 1, 2 * r() - 1]), near = (u, v) => { const d = sd.map(([a, b], k) => [Math.hypot(u - a, v - b), k]).sort((p, q) => p[0] - q[0]); return [d[0][1], d[1][0] - d[0][0]]; };
      const cases = [
        ['척추 CT', (u, v) => { let x = 0.35 * ell(u, v, 0, 0, 0.9, 1.2); for (let k = 0; k < 6; k++) x = Math.max(x, 0.92 * ell(u, v, 0.15 * Math.sin(1.3 * (-0.85 + 0.32 * k)), -0.85 + 0.32 * k, 0.28, 0.12)); return x; },
          (u, v) => { for (let k = 0; k < 6; k++) if (ell(u, v, 0.15 * Math.sin(1.3 * (-0.85 + 0.32 * k)), -0.85 + 0.32 * k, 0.28, 0.12) > 0.5) return k + 1; return 0; }],
        ['세포', (u, v) => 0.05 + 0.8 * Math.max(ell(u, v, -0.4, -0.3, 0.3, 0.22, 0.4), ell(u, v, 0.35, 0.1, 0.26, 0.3), ell(u, v, -0.2, 0.55, 0.22, 0.18)),
          (u, v) => (ell(u, v, -0.4, -0.3, 0.3, 0.22, 0.4) > 0.5 ? 1 : ell(u, v, 0.35, 0.1, 0.26, 0.3) > 0.5 ? 4 : ell(u, v, -0.2, 0.55, 0.22, 0.18) > 0.5 ? 6 : 0)],
        ['폐 CT', (u, v) => paint(0, [[(a, b) => ell(a, b, 0, 0, 0.95, 0.75), 0.5], [(a, b) => ell(a, b, -0.45, -0.05, 0.38, 0.55), 0.07], [(a, b) => ell(a, b, 0.45, -0.05, 0.38, 0.55), 0.07], [(a, b) => ell(a, b, 0.5, -0.2, 0.16, 0.14), 0.55]])(u, v),
          (u, v) => (ell(u, v, 0.5, -0.2, 0.16, 0.14) > 0.5 ? 1 : 0)],
        ['복부 CT', ctAbd(), (u, v) => (ell(u, v, -0.42, -0.08, 0.37, 0.34, 0.2) > 0.5 ? 6 : ell(u, v, 0.56, -0.05, 0.15, 0.22, -0.3) > 0.5 ? 2 : ell(u, v, -0.3, 0.33, 0.11, 0.15, 0.3) > 0.5 || ell(u, v, 0.32, 0.33, 0.11, 0.15, -0.3) > 0.5 ? 4 : ell(u, v, 0.06, 0.16, 0.06, 0.06) > 0.5 ? 1 : 0)],
        ['전자현미경', (u, v) => { const [, g] = near(u, v); return g < 0.07 ? 0.15 : 0.65 + 0.08 * Math.sin(17 * u + 11 * v); }, (u, v) => { const [k, g] = near(u, v); return g < 0.07 ? 0 : k + 1; }],
        ['뇌종양 MRI', (u, v) => CON.FLAIR[brainLab(u, v)] + (brainLab(u, v) >= 4 ? 0.4 * ell(u, v, 0.3, -0.2, 0.3, 0.26) : 0),
          (u, v) => (ell(u, v, 0.32, -0.2, 0.13, 0.11) > 0.5 ? 1 : ell(u, v, 0.3, -0.2, 0.3, 0.26) > 0.5 && brainLab(u, v) >= 4 ? 3 : 0)],
      ];
      let s = '';
      cases.forEach(([t, fi, fl], k) => {
        const x = 14 + k * 91, g = grid(N, N, fi, 2), lab = grid(N, N, fl);
        s += pan(x, 24, 3, g, GRAY(10), `(${'abcdef'[k]}) ${t}`, { s: 10 }) + ras(x, 24, 3, lab, L, { op: 0.5, frame: false });
      });
      return FK.fig(560, 116, 'nnU-Net으로 분할한 여러 종류의 의료 영상', s,
        R`nnU-Net 하나의 틀로 분할한 여러 과제(합성 모형, 색: 분할 결과): (a) CT의 척추뼈 하나하나, (b) 형광 현미경의 세포, (c) 폐 CT의 병변, (d) 복부 CT의 간·비장·신장·대동맥, (e) 전자현미경 영상의 신경 세포, (f) MRI의 뇌종양(가운데 괴사 부분과 둘레의 부종). 영상 종류와 크기가 제각각이어도 자료 지문에 맞춰 설정을 정하므로 같은 절차로 학습합니다.`);
    },
    m16TotalSeg() {
      const W = 30, H = 60, bodyF = (u, v) => Math.max(ell(u, v, 0, -0.86, 0.34, 0.13), ell(u, v, 0, -0.7, 0.2, 0.08), ell(u, v, 0, -0.1, 0.9, 0.62), ell(u, v, 0, 0.55, 0.88, 0.2), ell(u, v, -0.42, 0.85, 0.34, 0.22), ell(u, v, 0.42, 0.85, 0.34, 0.22));
      const ribs = (u, v) => { let m = 0; for (let k = 0; k < 8; k++) { const y = -0.5 + 0.075 * k, x = 0.8 - 0.03 * Math.abs(k - 3); m = Math.max(m, ell(u, v, x, y, 0.07, 0.022), ell(u, v, -x, y, 0.07, 0.022)); } return m; };
      // [mask, CT value, colour index or colour]
      const O = [
        [(u, v) => ell(u, v, 0, -0.86, 0.28, 0.1), 0.5, '#4e79a7'], [(u, v) => Math.max(ell(u, v, -0.4, -0.36, 0.34, 0.24), ell(u, v, 0.4, -0.36, 0.34, 0.24)), 0.07, '#76b7b2'],
        [(u, v) => ell(u, v, 0.12, -0.24, 0.32, 0.11), 0.56, '#e15759'], [(u, v) => ell(u, v, -0.4, 0.0, 0.48, 0.12, 0.15), 0.62, '#59a14f'],
        [(u, v) => ell(u, v, 0.56, -0.04, 0.2, 0.08), 0.6, '#b07aa1'], [(u, v) => ell(u, v, 0.25, -0.03, 0.22, 0.07), 0.44, '#f28e2b'],
        [(u, v) => Math.max(ell(u, v, -0.42, 0.14, 0.14, 0.07), ell(u, v, 0.42, 0.14, 0.14, 0.07)), 0.68, '#edc948'], [(u, v) => ell(u, v, 0, 0.32, 0.6, 0.12), 0.42, '#f28e2b'],
        [(u, v) => ell(u, v, 0, 0.6, 0.2, 0.06), 0.4, '#ff9da7'], [(u, v) => Math.max(cap(u, v, -0.17, 0.12, -0.32, 0.5, 0.08), cap(u, v, 0.17, 0.12, 0.32, 0.5, 0.08), ell(u, v, -0.72, 0.6, 0.16, 0.1), ell(u, v, 0.72, 0.6, 0.16, 0.1)), 0.52, '#d37295'],
        [(u, v) => cap(u, v, 0.12, -0.36, 0.12, 0.3, 0.06), 0.72, '#e15759'],
        [(u, v) => Math.max(cap(u, v, 0, -0.7, 0, 0.45, 0.08), ribs(u, v), ell(u, v, -0.44, 0.52, 0.3, 0.1), ell(u, v, 0.44, 0.52, 0.3, 0.1), cap(u, v, -0.5, 0.6, -0.44, 1, 0.08), cap(u, v, 0.5, 0.6, 0.44, 1, 0.08), ell(u, v, 0, -0.86, 0.34, 0.13) - ell(u, v, 0, -0.86, 0.28, 0.1)), 0.95, '#c9b26b'],
      ];
      const ct = grid(W, H, (u, v) => { let x = 0.03 + (0.32 - 0.03) * bodyF(u, v); x += (0.47 - x) * clamp(bodyF(u, v) * 1.2 - 0.2) * ell(u, v, 0, -0.1, 0.84, 0.56, 0, 10); O.forEach(([m, val]) => { x += (val - x) * m(u, v); }); return x; }, 2);
      const lab = grid(W, H, (u, v) => { let c = null; O.forEach(([m, , col]) => { if (m(u, v) > 0.5) c = col; }); return c; });
      let s = pan(20, 24, 3, ct, GRAY(12), 'CT (관상면)') + pan(126, 24, 3, ct, GRAY(12), '분할 결과');
      s += ras(126, 24, 3, lab, (c) => c, { op: 0.6, frame: false });
      const leg = [['#c9b26b', '뼈대', '두개골, 척추, 갈비뼈, 골반, 대퇴골'], ['#f28e2b', '위장관', '식도, 위, 소장, 대장'], ['#e15759', '심혈관', '심장, 대동맥, 정맥'], ['#59a14f', '기타 장기', '뇌, 폐, 간, 비장, 신장, 방광'], ['#d37295', '근육', '장요근, 둔근 …']];
      leg.forEach(([c, a, b], k) => { const y = 50 + k * 34; s += `<rect x="236" y="${y - 10}" width="14" height="14" style="fill:${c}"/>` + T(258, y + 1, a, { a: 'start', c: 'em', s: 11.5 }) + T(258, y + 17, b, { a: 'start', s: 10.5 }); });
      s += T(236, 226, '모두 104개 구조를 한 번에 (CT; MRI판도 있음)', { a: 'start', s: 10.5 });
      return FK.fig(560, 236, 'TotalSegmentator의 전신 분할', s,
        R`TotalSegmentator의 출력을 흉내 낸 그림(합성 모형). nnU-Net으로 학습한 모델 하나가 CT 한 번에 뼈대, 위장관, 심혈관계, 기타 장기, 근육의 104개 구조를 칠합니다. 큰 장기(간, 폐)부터 척추뼈 하나하나, 심방·심실 같은 세부 구역까지 다루며, 이후 MRI에서도 같은 일을 하는 판이 나왔습니다.`);
    },
    m16SynthSeg() {
      const N = 40, lab = grid(N, N, (u, v) => brainLab(u, v)), sm = (con) => blur(grid(N, N, (u, v) => CON[con][brainLab(u, v)], 2), 0.5);
      const P = [['T1 1 mm', 'T1', N], ['PD 1 mm', 'PD', N], ['T2 3 mm', 'T2', 13], ['CT 4 mm', 'CT', 10], ['FLAIR 5 mm', 'FLAIR', 8], ['T1 7 mm', 'T1', 6]];
      let s = '';
      const steps = [['FreeSurfer (2012)', '고전적 긴 파이프라인 · T1만'], ['FastSurfer (2020)', '딥러닝으로 빠르게 · T1만'], ['SynthSeg (2023)', '어떤 대비·해상도의 MRI·CT도']];
      steps.forEach(([a, b], k) => { const x = 14 + k * 186; s += bx(x, 8, 168, 22, a, k === 2 ? 'bm2' : 'bm', 11) + T(x + 84, 44, b, { s: 10.5 }) + (k < 2 ? FK.A(x + 170, 19, x + 184, 19, 'ax', 7) : ''); });
      P.forEach(([t, con, rows], k) => {
        const x = 14 + k * 91, g = rows === N ? sm(con) : coarse(sm(con), N, rows);
        s += pan(x, 72, 2, g, GRAY(12), t, { s: 10 });
        s += edge(x, 72, 2, gmap(lab, (l) => l === 5), '', 'fill:none;stroke:#f28e2b;stroke-width:1.1') + edge(x, 72, 2, gmap(lab, (l) => l === 6), '', 'fill:none;stroke:#e15759;stroke-width:1.1') + edge(x, 72, 2, gmap(lab, (l) => l >= 4), '', 'fill:none;stroke:#59a14f;stroke-width:1.1');
      });
      return FK.fig(560, 160, '대비와 해상도가 달라도 같은 뇌 분할', s,
        R`(위) 뇌 MRI 분할 도구의 흐름. FreeSurfer는 두개골 제거부터 피질 표면 만들기, 아틀라스 정렬, 구역 나누기까지 긴 고전적 파이프라인이고, FastSurfer는 같은 분할을 딥러닝으로 빠르게 하지만 둘 다 T1 강조 MRI에서만 됩니다. (아래) SynthSeg는 대비(T1, PD, T2, FLAIR, CT)와 절편 두께(1–7 mm)가 제각각인 영상에서도 재학습 없이 같은 1 mm 분할(초록: 뇌, 주황: 백질, 빨강: 뇌실)을 냅니다(합성 모형). 두꺼운 절편일수록 영상이 세로로 뭉개져 보입니다.`);
    },
    m16DnCnn() {
      const N = 28, c = grid(N, N, ctAbd(), 2), eps = gauss(gmap(c, () => 0), 0.16, 40), y = gmap(c, (v, i, j) => v + eps[i][j]);
      const yb = blur(y, 1), est = gmap(eps, (v, i, j) => 0.85 * v + 0.15 * (y[i][j] - yb[i][j]));
      const out = gmap(y, (v, i, j) => v - est[i][j]);
      let s = pan(14, 26, 3, y, GRAY(8), '잡음 영상 y') + FK.A(100, 68, 114, 68, 'ax', 7);
      const lay = [['Conv+ReLU', 'bm'], ['Conv+BN+ReLU', 'bm2'], ['Conv+BN+ReLU', 'bm2'], ['…', ''], ['Conv+BN+ReLU', 'bm2'], ['Conv', 'bm']];
      lay.forEach(([t, cl], k) => {
        const x = 118 + k * 28;
        if (!cl) { s += T(x + 10, 72, '⋯', { s: 14 }); return; }
        s += FK.R(x, 26, 20, 84, cl) + `<g transform="rotate(-90,${x + 14},68)">` + T(x + 14, 68, t, { s: 9.5 }) + '</g>';
        if (k < lay.length - 1) s += FK.L(x + 20, 68, x + 28, 68, 'ax');
      });
      s += FK.A(288, 68, 302, 68, 'ax', 7) + pan(306, 26, 3, gmap(est, (v) => 0.5 + v), GRAY(8), '잔차 영상 ε̂');
      s += T(420, 64, 'x̂ = y − ε̂', { c: 'em' }) + FK.A(394, 74, 446, 74, 'ax', 7) + pan(452, 26, 3, out, GRAY(10), '복원 x̂');
      const cmp = [['원본', c], ['잡음 14.76 dB', gauss(c, 0.18, 41)], ['BM3D 26.21 dB', null], ['DnCNN-B 26.92 dB', null]];
      cmp[2][1] = blur(cmp[1][1], 1.1);
      const nb = blur(cmp[1][1], 0.8);
      cmp[3][1] = gmap(c, (v, i, j) => 0.55 * v + 0.45 * nb[i][j]);
      cmp.forEach(([t, g], k) => { s += pan(14 + k * 110, 150, 3, g, GRAY(9), t, { s: 10 }); });
      s += T(456, 186, '같은 잡음 영상을', { a: 'start', s: 10.5 }) + T(456, 202, '여러 방법으로 지운', { a: 'start', s: 10.5 }) + T(456, 218, '결과와 PSNR', { a: 'start', s: 10.5 });
      return FK.fig(560, 244, 'DnCNN의 잔차 학습과 잡음 제거 비교', s,
        R`(위) DnCNN: 잡음 영상 $y$를 넣으면 망이 깨끗한 영상 대신 잡음 $\hat\varepsilon$(잔차 영상)을 예측하고, 복원은 $\hat x=y-\hat\varepsilon$입니다. 층은 Conv+ReLU 하나, Conv+BN+ReLU 여러 개, 마지막 Conv입니다. (아래) 같은 잡음 영상을 지운 결과의 모양과 논문이 보고한 PSNR(합성 모형이라 그림 자체의 PSNR은 아님). DnCNN-B는 고전적 방법 BM3D보다 0.71 dB 높습니다(16.8절 예제 2).`);
    },
    m16LowDose() {
      const N = 40, br = [];
      [[-1, 1], [1, 1]].forEach(([sx]) => { for (let k = 0; k < 7; k++) { const a = -1.2 + (2.4 * k) / 6, L = 0.35 + 0.12 * Math.cos(3 * k); br.push([sx * 0.16, 0.02, sx * (0.16 + L * Math.cos(a) * 0.9), 0.02 + L * Math.sin(a)]); } });
      const f = (u, v) => {
        let x = 0.03 + (0.32 - 0.03) * ell(u, v, 0, 0.05, 0.94, 0.74);
        x += (0.5 - x) * ell(u, v, 0, 0.06, 0.86, 0.66);
        const lung = Math.max(ell(u, v, -0.44, -0.02, 0.36, 0.52), ell(u, v, 0.44, -0.02, 0.36, 0.52));
        let ves = 0; br.forEach((b) => { ves = Math.max(ves, cap(u, v, ...b, 0.018, 4)); });
        x += (0.06 + 0.32 * ves - x) * lung;
        x += (0.58 - x) * ell(u, v, 0.52, -0.28, 0.06, 0.06);
        x += (0.95 - x) * ell(u, v, 0, 0.56, 0.12, 0.1);
        return x;
      };
      const c = blur(grid(N, N, f), 0.4);
      let s = pan(20, 26, 3, gauss(c, 0.11, 44), GRAY(9), '저선량 선별 CT') + pan(220, 26, 3, gauss(c, 0.02, 45), GRAY(12), '일반 선량 진단 CT');
      s += FK.A(146, 86, 212, 86, 'ld', 8) + T(179, 78, '잡음 제거', { s: 10.5, c: 'lb' });
      s += FK.A(20 + 0.76 * 120 + 18, 26 + 0.36 * 120 - 16, 20 + 0.76 * 120 + 5, 26 + 0.36 * 120 - 3, 'rx', 7) + FK.A(220 + 0.76 * 120 + 18, 26 + 0.36 * 120 - 16, 220 + 0.76 * 120 + 5, 26 + 0.36 * 120 - 3, 'rx', 7);
      s += T(360, 60, '선량을 줄이면 X선 광자 수가', { a: 'start', s: 10.5 }) + T(360, 76, '줄어 잡음이 커집니다.', { a: 'start', s: 10.5 }) + T(360, 100, '폐 결절(화살표)과 혈관이', { a: 'start', s: 10.5 }) + T(360, 116, '잡음에 묻히기 쉽습니다.', { a: 'start', s: 10.5 });
      return FK.fig(560, 156, '저선량 CT와 진단 품질 CT', s,
        R`폐암 선별에 쓰는 저선량 CT와 뒤이어 찍은 일반 선량의 진단 CT(합성 모형: 검은 폐 속의 흰 가지는 혈관, 화살표는 결절). 저선량 영상을 진단 품질처럼 만드는 것이 의료 영상 잡음 제거의 대표 과제입니다.`);
    },
    m16SrCnn() {
      const big = grid(48, 48, (u, v) => CON.T2[brainLab(u * 0.9, v * 0.9)], 2), sm = (n) => coarse(big, n), lr = blur(coarse(big, 12), 0.5);
      let s = pan(14, 24, 2, coarse(big, 16), GRAY(10), '저해상도 입력', { s: 10 }) + FK.A(114, 72, 130, 72, 'ax', 7);
      const stg = [['패치 추출·표현', 'f₁×f₁, n₁개'], ['비선형 사상', 'f₂×f₂, n₂개'], ['재구성', 'f₃×f₃']];
      stg.forEach(([a, b], k) => {
        const x = 134 + k * 100, m = k < 2 ? 4 : 1;
        for (let q = m - 1; q >= 0; q--) s += FK.R(x + 18 + q * 6, 36 + q * 4, 30, 60, q ? 'bm' : 'bm2');
        s += T(x + 44, 118, a, { s: 10.5 }) + T(x + 44, 132, b, { s: 10 });
        s += FK.A(x + 76, 72, x + 96, 72, 'ax', 7);
      });
      s += pan(436, 24, 2, big, GRAY(10), '고해상도 출력', { s: 10 });
      [['192×192', 18], ['320×320', 30], ['512×512', 48]].forEach(([t, n], k) => { s += pan(14 + k * 106, 170, 2, n === 48 ? big : sm(n), GRAY(10), 'MRI ' + t, { s: 10 }); });
      const crop = (g) => g.slice(12, 36).map((r) => r.slice(12, 36)), bic = blur(lr, 1.1);
      [['원본', crop(big)], ['쌍삼차 24.04 dB', crop(bic)], ['SC 25.58 dB', crop(gmap(big, (v, i, j) => 0.3 * v + 0.7 * bic[i][j]))], ['SRCNN 27.95 dB', crop(gmap(big, (v, i, j) => 0.65 * v + 0.35 * bic[i][j]))]].forEach(([t, g], k) => {
        s += pan(340 + (k % 2) * 112, 170 + Math.floor(k / 2) * 76, 2, g, GRAY(10), t, { s: 10 });
      });
      return FK.fig(560, 326, 'SRCNN과 MRI 초해상도', s,
        R`(위) SRCNN의 세 층: $f_1\times f_1$ 필터 $n_1$개로 저해상도 영상의 패치를 특징으로 나타내고, $f_2\times f_2$ 필터 $n_2$개로 고해상도 영상의 특징으로 비선형 사상한 뒤, $f_3\times f_3$ 필터로 고해상도 영상을 재구성합니다. (아래 왼쪽) 같은 뇌를 $192^2$, $320^2$, $512^2$ 격자로 찍은 MRI(합성 모형): 초해상도는 앞의 것에서 뒤의 것을 만듭니다. (아래 오른쪽) 확대한 부분과 논문이 보고한 PSNR: 쌍삼차 보간보다 희소 부호화(SC), 그보다 SRCNN이 더 선명합니다.`);
    },
    m16Inpaint() {
      const fac = (cols, rows, wall, door) => (u, v) => {
        let x = wall + 0.05 * Math.sin(7 * v);
        const gx = ((u + 1) / 2) * cols, gy = ((v + 1) / 2) * rows, fx = gx - Math.floor(gx), fy = gy - Math.floor(gy);
        if (fx > 0.25 && fx < 0.75 && fy > 0.2 && fy < 0.8 && gy < rows - 1) x = 0.15 + 0.1 * (Math.floor(gx) % 2);
        if (Math.abs(u - door) < 0.18 && v > 0.55) x = 0.1;
        if (v < -0.85) x = 0.85;
        return x;
      };
      const r = MF.rng(43), ex = [fac(4, 5, 0.62, 0), fac(5, 4, 0.5, -0.5), fac(3, 5, 0.72, 0.45)];
      let s = T(52, 64, '가린 입력', { a: 'end', s: 10.5 }) + T(52, 144, '채운 결과', { a: 'end', s: 10.5 }) + T(52, 224, '원본', { a: 'end', s: 10.5 });
      ex.forEach((f, k) => {
        const g = grid(24, 24, f, 2), bl = Array.from({ length: 3 }, () => [1.6 * r() - 0.8, 1.6 * r() - 0.8, 0.2 + 0.2 * r(), 0.15 + 0.2 * r(), 3 * r()]);
        const m = grid(24, 24, (u, v) => (bl.some(([a, b, rx, ry, th]) => ell(u, v, a, b, rx, ry, th) > 0.5) ? 1 : 0)), gb = blur(g, 1.3);
        const x = 58 + k * 78;
        s += ras(x, 24, 3, gmap(g, (v, i, j) => (m[i][j] ? 1 : v)), GRAY(10)) + ras(x, 104, 3, gmap(g, (v, i, j) => (m[i][j] ? 0.45 * v + 0.55 * gb[i][j] : v)), GRAY(10)) + ras(x, 184, 3, g, GRAY(10));
      });
      // Shift-Net: U-Net with a shift connection
      const enc = [66, 52, 40, 30, 22], X0 = 300;
      let t = '';
      enc.forEach((h, k) => { t += FK.R(X0 + k * 24, 110 - h, 16, 2 * h, 'bm2') + FK.R(X0 + 236 - k * 24 - 16, 110 - h, 16, 2 * h, k === 2 ? 'bm' : 'bm2'); });
      for (let k = 0; k < 4; k++) t += FK.P(`M${X0 + k * 24 + 8},${110 - enc[k] - 2}V${40 - k * 6}H${X0 + 236 - k * 24 - 8}V${110 - enc[k] - 4}`, 'dm ds');
      t += FK.A(X0 + 2 * 24 + 8, 110 + enc[2] + 2, X0 + 2 * 24 + 8, 196, 'dm', 6) + bx(X0 + 88, 186, 60, 22, 'Shift', 'bm', 11) + FK.P(`M${X0 + 66},197H${X0 + 88}`, 'dm') + FK.A(X0 + 148, 197, X0 + 236 - 2 * 24 - 8, 110 + enc[2] + 4, 'ld', 7);
      t += T(X0 + 52, 190, 'Φ_{l}(I)', { a: 'end', c: 'it' }) + T(X0 + 186, 190, 'Φ_{L−l}(I)', { a: 'start', c: 'it' }) + T(X0 + 118, 226, '가려진 곳의 특징을 바깥의 비슷한 특징으로 이동', { s: 10 });
      t += T(X0 + 118, 18, 'Shift-Net: 인코더–디코더 + 이동 연결', { s: 10.5, c: 'em' });
      return FK.fig(560, 236, '인페인팅의 예와 Shift-Net', s + t,
        R`(왼쪽) 인페인팅: 건물 정면 사진의 일부를 흰 얼룩으로 가리고(위), 망이 주변과 어울리게 채운 결과(가운데)를 원본(아래)과 비교합니다(합성 모형). (오른쪽) Shift-Net은 U-Net 꼴의 망에서 인코더 $l$번째 층의 특징 $\Phi_l(I)$와 대칭인 디코더 층의 특징 $\Phi_{L-l}(I)$를 함께 보고, 가려진 곳의 특징을 바깥에서 가장 비슷한 인코더 특징으로 옮겨(shift) 만든 $\Phi^{shift}_{L-l}(I)$를 디코더에 이어 붙입니다. 점선은 건너뛰는 연결입니다.`);
    },
    m16Kspace() {
      const N = 32, img = grid(N, N, (u, v) => CON.T1[brainLab(u * 0.95, v * 0.95)], 2);
      const [KR, KI] = dft2(img), sh = (i) => (i + N / 2) % N, r = MF.rng(52);
      const kr = (i) => (i <= N / 2 ? i : i - N);
      const masks = [
        ['기준 (전부 측정)', () => 1],
        ['부분 푸리에', (i) => (kr(i) >= -5 ? 1 : 0)],
        ['병렬 영상 (한 줄 건너)', (i) => (i % 2 === 0 || Math.abs(kr(i)) <= 2 ? 1 : 0)],
        ['압축 센싱 (무작위)', (i, j) => (r() < 0.12 + 0.88 * Math.exp(-(kr(i) ** 2 + kr(j) ** 2) / 18) ? 1 : 0)],
      ];
      const ref = Math.max(...img.flat());
      let s = T(54, 84, 'k-공간', { a: 'end', s: 11 }) + T(54, 204, '영상', { a: 'end', s: 11 });
      masks.forEach(([t, mf], k) => {
        const M = Array.from({ length: N }, (_, i) => Array.from({ length: N }, (_, j) => mf(i, j)));
        const [R2, I2] = dft2(KR.map((row, i) => row.map((v, j) => v * M[i][j])), true, KI.map((row, i) => row.map((v, j) => v * M[i][j])));
        const mag = R2.map((row, i) => row.map((v, j) => Math.hypot(v, I2[i][j]) / (N * N * ref)));
        const ksp = Array.from({ length: N }, (_, i) => Array.from({ length: N }, (_, j) => { const a = sh(i), b = sh(j); return M[a][b] ? Math.log(1 + Math.hypot(KR[a][b], KI[a][b])) / Math.log(1 + N * N * 0.5) : 0; }));
        const x = 62 + k * 124;
        s += pan(x, 36, 3, ksp, GRAY(7), t, { s: 10 }) + ras(x, 156, 3, mag, GRAY(10));
      });
      return FK.fig(560, 260, 'MRI 촬영 가속: k-공간 표본과 영상', s,
        R`MRI는 영상의 2차원 푸리에 변환(k-공간)을 한 줄씩 측정하므로, 일부 줄만 측정하면 촬영이 빨라집니다(합성 모형, 위: 측정한 k-공간, 가운데가 낮은 주파수; 아래: 측정하지 않은 곳을 0으로 두고 역변환한 영상). 부분 푸리에는 한쪽 고주파를 빼 세로로 흐려지고, 한 줄 건너 측정하면 영상이 세로로 반 칸 밀린 유령과 겹치며, 무작위로 측정하면 잡음 같은 인공물이 생깁니다. 빠진 k-공간이나 그 인공물을 채우는 것이 인페인팅 문제이고, 관측 연산자 $A$는 “푸리에 변환 뒤 마스크”입니다.`);
    },
    m16Cycle() {
      let s = '';
      // (a) the two mappings and two discriminators
      s += bx(20, 44, 28, 26, 'X', 'bm', 13) + bx(130, 44, 28, 26, 'Y', 'bm', 13) + FK.P('M50,48Q89,24 128,48', 'ld') + FK.A(118, 42, 128, 48, 'ld', 7) + FK.P('M128,66Q89,90 50,66', 'rx') + FK.A(60, 72, 50, 66, 'rx', 7);
      s += T(89, 30, 'G', { c: 'it' }) + T(89, 96, 'F', { c: 'it' }) + T(34, 24, 'D_X', { c: 'it' }) + T(144, 24, 'D_Y', { c: 'it' }) + FK.A(34, 28, 34, 42, 'dm', 6) + FK.A(144, 28, 144, 42, 'dm', 6) + T(89, 118, '(a)', { s: 10.5 });
      // (b), (c) cycles
      const cyc = (x0, a, b, c, g1, g2, lab, cls1, cls2) => {
        let t = bx(x0, 44, 26, 24, a, 'bm', 12) + FK.A(x0 + 28, 56, x0 + 52, 56, cls1, 7) + T(x0 + 40, 48, g1, { c: 'it' }) + bx(x0 + 54, 44, 26, 24, b, 'bm2', 12) + FK.A(x0 + 82, 56, x0 + 106, 56, cls2, 7) + T(x0 + 94, 48, g2, { c: 'it' }) + bx(x0 + 108, 44, 26, 24, c, 'bm', 12);
        t += FK.P(`M${x0 + 13},70V84H${x0 + 121}V70`, 'dm ds') + T(x0 + 67, 98, '순환 일관성 손실', { s: 10 }) + T(x0 + 67, 118, lab, { s: 10.5 });
        return t;
      };
      s += cyc(196, 'x', 'Ŷ', 'x̂', 'G', 'F', '(b)', 'ld', 'rx') + cyc(378, 'y', 'X̂', 'ŷ', 'F', 'G', '(c)', 'rx', 'ld');
      // examples: summer → winter landscape, MRI → CT
      const land = (winter) => grid(32, 22, (u, v) => {
        const ridge = -0.1 - 0.35 * Math.max(0, 1 - Math.abs(u + 0.3) / 0.6) - 0.25 * Math.max(0, 1 - Math.abs(u - 0.45) / 0.5);
        const tree = [-0.7, -0.45, 0.2, 0.6].some((c) => Math.abs(u - c) < 0.1 * (0.55 - v) / 0.3 && v > 0.15 && v < 0.55);
        if (tree) return winter ? [0.25, 0.3, 0.3] : [0.1, 0.35, 0.12];
        if (v > 0.45) return winter ? [0.95, 0.96, 0.98] : [0.35, 0.65, 0.25];
        if (v > ridge) return winter ? [0.82 - 0.2 * (v - ridge), 0.85 - 0.2 * (v - ridge), 0.9] : [0.4, 0.45, 0.5];
        return winter ? [0.7, 0.74, 0.8] : [0.45, 0.7, 0.95];
      });
      s += pan(20, 150, 3, land(false), RGB(6), '여름', { s: 10 }) + FK.A(120, 183, 140, 183, 'ld', 7) + T(130, 176, 'G', { c: 'it', s: 11 }) + pan(144, 150, 3, land(true), RGB(6), '겨울', { s: 10 });
      const PC = { MRI: [0, 0.82, 0.38, 0.06, 0.72, 0.12], CT: [0, 0.3, 0.45, 0.97, 0.62, 0.42] };
      const pel = (m) => grid(28, 26, (u, v) => PC[m][pelvisLab(u, v)], 2);
      s += pan(300, 150, 3, pel('MRI'), GRAY(10), 'MRI', { s: 10 }) + FK.A(388, 183, 410, 183, 'ld', 7) + T(399, 176, 'G', { c: 'it', s: 11 }) + pan(414, 150, 3, pel('CT'), GRAY(10), '만든 CT', { s: 10 });
      return FK.fig(560, 236, 'CycleGAN의 순환 일관성과 변환의 예', s,
        R`CycleGAN(Zhu 외 2017). (a) 두 영상 모음 $X$, $Y$ 사이의 변환 $G:X\to Y$, $F:Y\to X$를 판별자 $D_X$, $D_Y$와 함께 학습합니다. (b) $x\to G\to\hat Y\to F\to\hat x$로 갔다 오면 $\hat x\approx x$, (c) $y\to F\to\hat X\to G\to\hat y$로 갔다 오면 $\hat y\approx y$여야 한다는 순환 일관성 손실이 짝 없는 자료에서도 내용을 지키게 합니다. (아래) 여름 풍경을 겨울로, 골반 MRI를 CT처럼 바꾼 예(합성 모형): MRI에서 어둡던 뼈의 겉질이 CT에서는 가장 밝고, 밝던 지방은 어두워집니다.`);
    },
    m16Noisy() {
      const c = grid(36, 30, ctAbd({ tumor: true }), 2), e = gauss(gmap(c, () => 0), 0.12, 70), y = gmap(c, (v, i, j) => v + e[i][j]);
      const crop = (g, i0, j0) => g.slice(i0, i0 + 8).map((r) => r.slice(j0, j0 + 8));
      let s = pan(20, 26, 3, c, GRAY(12), '깨끗한 영상 x') + T(140, 72, '+', { s: 18 }) + pan(152, 26, 3, gmap(e, (v) => 0.5 + v * 2), GRAY(8), '잡음 ε ~ N(0, I)') + T(272, 72, '=', { s: 18 }) + pan(284, 26, 3, y, GRAY(9), '잡음 영상 y = x + ε');
      [[20, c], [284, y]].forEach(([x0, g]) => {
        s += FK.R(x0 + 3 * 22, 26 + 3 * 6, 24, 24, 'rx') + FK.R(x0 + 3 * 4, 26 + 3 * 14, 24, 24, 'ld');
        s += ras(x0, 132, 5, crop(g, 6, 22), GRAY(10), { frame: false }) + FK.R(x0, 132, 40, 40, 'rx') + ras(x0 + 50, 132, 5, crop(g, 14, 4), GRAY(10), { frame: false }) + FK.R(x0 + 50, 132, 40, 40, 'ld');
      });
      s += T(410, 60, '잡음 제거: y에서 ε을', { a: 'start', s: 10.5 }) + T(410, 76, '추정해 지움 (A = I)', { a: 'start', s: 10.5 }) + T(410, 150, '확대: 테두리와 가는', { a: 'start', s: 10.5 }) + T(410, 166, '무늬가 잡음에 묻힘', { a: 'start', s: 10.5 });
      return FK.fig(560, 184, '깨끗한 영상과 잡음 영상', s,
        R`잡음 제거의 설정(합성 모형). 깨끗한 영상 $x$에 평균 0인 가우시안 잡음 $\varepsilon$이 더해져 잡음 영상 $y=x+\varepsilon$이 관측됩니다. 아래는 두 영상의 같은 부분(주황·파랑 테두리)을 확대한 것으로, 잡음 영상에서는 장기 경계와 작은 구조가 잡음에 묻힙니다. 깨끗한 $x$가 있으면 $\lVert f_\theta(y)-x\rVert^2$으로 학습하면 되지만, 실제로는 $x$를 얻을 수 없는 경우가 많습니다.`);
    },
    m16BoneScan() {
      const lam = 25, W = 30, H = 90, a = pois(boneImg(W, H, false), lam, 81), p = pois(boneImg(W, H, true), lam, 82), D = (g) => gmap(g, (v) => v / 0.7);
      let s = pan(40, 26, 2, D(a), INV(7), '앞면') + pan(120, 26, 2, D(p), INV(7), '뒷면');
      const at = (x0, u, v) => [x0 + ((u / (W / H) + 1) / 2) * W * 2, 26 + ((v + 1) / 2) * H * 2];
      [[-0.07, -0.47], [0, -0.32], [0.07, 0.03]].forEach(([u, v]) => { const [x, y] = at(40, u, v); s += FK.A(x - 26 - (u < 0 ? 0 : 10), y - 6, x - 6 - (u > 0 ? 0 : 0), y, 'rx', 7); });
      s += T(220, 50, '감마 카메라 평면 영상 2장 (앞면·뒷면)', { a: 'start' }) + T(220, 72, '추적자 ⁹⁹ᵐTc-MDP가 뼈에 모임', { a: 'start' }) + T(220, 94, '진할수록 섭취(계수)가 많음', { a: 'start' });
      s += T(220, 126, '방광: 소변으로 배설된 추적자', { a: 'start', s: 11 }) + T(220, 148, '화살표: 뼈 전이를 흉내 낸 섭취 증가', { a: 'start', s: 11, c: 'rl' }) + T(220, 180, '15–20분 리스트 모드 수집', { a: 'start', s: 11 });
      return FK.fig(560, 214, '전신 뼈 스캔의 앞면과 뒷면', s,
        R`전신 뼈 신티그래피(합성 모형). 뼈에 모이는 추적자 $^{99m}\mathrm{Tc}$-MDP를 주사하고 감마 카메라로 앞면·뒷면 평면 영상 2장을 얻습니다. 검출한 광자 수를 화소마다 센 영상이라 포아송 잡음이 섞여 있습니다. 뼈의 대사가 활발한 곳(염증, 골절, 뼈 전이)이 진하게 보입니다.`);
    },
    m16ShortScan() {
      const W = 22, H = 66, lam = 25, a = boneImg(W, H, false), p = boneImg(W, H, true);
      const full = [pois(a, lam, 91), pois(p, lam, 92)], q = [pois(a, lam / 4, 93), pois(p, lam / 4, 94)], cl = [blur(a, 0.6), blur(p, 0.6)], dn = q.map((g, k) => gmap(g, (v, i, j) => 0.25 * v + 0.75 * cl[k][i][j]));
      const D = (g) => gmap(g, (v) => v / 0.7);
      let s = '';
      [['전체 스캔 (20분)', full], ['4분의 1 시간 (5분)', q], ['5분 + 잡음 제거', dn]].forEach(([t, pr], k) => {
        const x = 20 + k * 120;
        s += T(x + 47, 18, t, { s: 10.5, c: k === 2 ? 'lb' : undefined }) + ras(x, 26, 2, D(pr[0]), INV(7)) + ras(x + 50, 26, 2, D(pr[1]), INV(7));
      });
      s += FK.A(236, 92, 256, 92, 'ld', 7);
      s += T(380, 60, '계수가 4분의 1이면', { a: 'start', s: 11 }) + T(380, 78, '상대 잡음이 2배', { a: 'start', s: 11 }) + T(380, 96, '(1/√λ, λ: 평균 계수)', { a: 'start', s: 11 });
      s += T(380, 130, '잡음을 지워 20분 영상과', { a: 'start', s: 11 }) + T(380, 148, '비슷하게 만드는 것이 목표', { a: 'start', s: 11, c: 'lb' });
      return FK.fig(560, 166, '전체 스캔, 짧은 스캔, 잡음 제거', s,
        R`리스트 모드 자료에서 20분 전체를 쓴 영상, 처음 5분만 쓴 영상, 5분 영상의 잡음을 지운 영상(합성 모형, 각 쌍은 앞면·뒷면). 5분 영상은 계수가 4분의 1이라 점점이 거칠고, 잡음 제거로 이를 20분 영상에 가깝게 만들면 같은 장비로 검사 시간을 4분의 1로 줄일 수 있습니다.`);
    },
    m16Target() {
      const W = 16, H = 48, a = boneImg(W, H, false), D = (g) => gmap(g, (v) => v / 0.7);
      let s = pan(24, 30, 2, D(pois(a, 25, 101)), INV(7), '전체 스캔') + T(40, 146, '임상 수준', { s: 10.5 }) + T(40, 160, '받아들일 만함', { s: 10.5 });
      s += pan(100, 30, 2, gmap(a, (v) => (0.3 * v) / 0.7), INV(7), '참 영상') + T(116, 88, '?', { s: 26, c: 'em' }) + T(116, 146, '알 수 없고', { s: 10.5, c: 'rl' }) + T(116, 160, '볼 수 없음', { s: 10.5, c: 'rl' });
      const cx = 272, cy = 86;
      s += FK.C(cx, cy, 66, 'fl') + FK.C(cx, cy, 40, 'fl2') + FK.C(cx, cy, 14, 'fl2') + FK.C(cx, cy, 66, 'dm') + FK.C(cx, cy, 40, 'dm') + FK.C(cx, cy, 14, 'dm');
      s += FK.C(cx, cy, 4, 'jt') + FK.C(cx - 20, cy - 22, 4, 'jt') + FK.C(cx + 28, cy - 52, 4, 'jt');
      s += FK.A(cx - 24, cy - 25, 60, 60, 'dm', 7) + FK.A(cx - 6, cy + 1, 136, 86, 'dm', 7) + FK.A(cx + 32, cy - 54, 392, 50, 'dm', 7);
      s += T(cx, 170, '핵의학 영상의 과녁', { s: 10.5 });
      s += pan(396, 30, 2, D(pois(a, 25 / 4, 102)), INV(7), '잡음 영상') + T(412, 146, '받아들일 수', { s: 10.5 }) + T(412, 160, '없는 품질', { s: 10.5 });
      s += FK.A(432, 84, 476, 84, 'rx', 8) + T(454, 76, '잡음 제거', { s: 10, c: 'rl' });
      s += pan(482, 30, 2, D(blur(a, 0.7)), INV(7), '결과') + T(498, 146, '어디를', { s: 10.5, c: 'rl' }) + T(498, 160, '향해야 하나?', { s: 10.5, c: 'rl' });
      return FK.fig(560, 178, '잡음 제거는 무엇을 향해야 하는가', s,
        R`뼈 스캔 잡음 제거의 질문을 과녁으로 그린 그림. 가운데의 참 영상(잡음 없는 기댓값)은 어떤 촬영으로도 얻을 수 없고, 그 둘레의 고리가 임상에서 받아들이는 전체 스캔, 바깥이 받아들일 수 없는 짧은 스캔입니다. 짧은 스캔의 잡음을 지운 결과가 보이지 않는 참 영상을 향해야 하는지, 의사가 익숙한 전체 스캔을 향해야 하는지에 따라 학습 방법이 달라집니다(16.10절의 iN2N).`);
    },
    m16Results() {
      const W = 20, H = 60, a = boneImg(W, H, false), D = (g) => gmap(g, (v) => v / 0.7), n2n = blur(a, 0.9);
      let s = pan(18, 40, 2, D(pois(a, 25, 111)), INV(7), '(A) 전체 스캔', { s: 10 });
      const cols = [['(B)', '입력'], ['(C)', '가우시안'], ['(D)', 'VST-BM3D'], ['(E)', 'N2F'], ['(F)', 'N2N'], ['(G)', 'iN2N']];
      cols.forEach(([a, t], k) => { s += T(112 + k * 76, 18, a, { s: 10 }) + T(112 + k * 76, 32, t, { s: 10 }); });
      [[0.1, '10%'], [0.25, '25%']].forEach(([p, lab], r) => {
        const y = 40 + r * 140, nz = pois(a, 25 * p, 120 + r), mix = gmap(nz, (v, i, j) => p * v + (1 - p) * n2n[i][j]);
        const out = [nz, blur(nz, 1.0), blur(nz, 1.4), gmap(mix, (v, i, j) => 0.9 * v + 0.1 * n2n[i][j]), n2n, mix];
        out.forEach((g, k) => { s += ras(92 + k * 76, y, 2, D(g), INV(7)); });
        s += T(86, y + 64, lab, { a: 'end', s: 10.5, c: 'em' });
      });
      return FK.fig(560, 310, '뼈 스캔 잡음 제거 결과의 비교', s,
        R`잡음 제거 결과의 정성 비교를 흉내 낸 그림(합성 모형, 앞면만). (A) 전체 스캔, (B) 10%(위)·25%(아래) 스캔, (C) 가우시안 필터(FWHM 3 mm), (D) VST-BM3D, (E) N2F, (F) N2N, (G) iN2N. 고전적 필터는 잡음과 함께 경계를 뭉개거나 얼룩을 남기고, N2N은 가장 매끈하지만 흐리며, 입력을 섞는 iN2N과 N2F는 전체 스캔과 비슷한 질감을 냅니다. 의사의 판정은 16.11절의 등급 분포 그림에 있습니다.`);
    },
    m16Spect() {
      let s = '';
      // gamma camera: source → lead collimator → crystal → photomultipliers
      s += FK.P('M30,176 a70,22 0 1,0 140,0 a70,22 0 1,0 -140,0Z', 'fl2') + FK.C(100, 176, 6, 'jt') + T(100, 210, '추적자가 모인 곳', { s: 10 });
      s += FK.R(30, 98, 140, 22, 'sp');
      for (let k = 0; k <= 14; k++) s += FK.L(30 + k * 10, 98, 30 + k * 10, 120, 'vl');
      s += FK.R(30, 84, 140, 12, 'bm2') + Array.from({ length: 5 }, (_, k) => FK.R(34 + k * 28, 58, 20, 24, 'bm')).join('');
      s += FK.A(100, 170, 100, 90, 'ld', 7) + FK.A(94, 168, 70, 122, 'rx', 7) + T(66, 132, '×', { s: 14, c: 'rl' });
      s += T(176, 112, '납 콜리메이터', { a: 'start', s: 10.5 }) + T(176, 94, '섬광 결정', { a: 'start', s: 10.5 }) + T(176, 72, '광전자증배관', { a: 'start', s: 10.5 }) + T(100, 40, '감마 카메라', { c: 'em' });
      s += T(176, 140, '수직으로 온 광자만 통과', { a: 'start', s: 10, c: 'lb' });
      // PET and SPECT isotopes
      const nuc = (x, y) => [[0, 0], [7, -3], [3, 6], [-6, 4], [-4, -6], [8, 6], [-1, -9]].map(([dx, dy], k) => FK.C(x + dx, y + dy, 5, k % 2 ? 'sp' : 'bm2')).join('');
      s += T(350, 24, 'PET 동위원소', { c: 'em' }) + nuc(300, 110) + FK.A(310, 104, 336, 96, 'ld', 6) + T(322, 88, 'β⁺', { s: 11 });
      s += FK.C(344, 96, 4, 'bm2') + FK.C(356, 100, 4, 'sp') + T(372, 112, 'β⁻', { s: 11 }) + FK.A(350, 98, 380, 30, 'rx', 7) + FK.A(350, 98, 322, 166, 'rx', 7) + T(386, 40, 'γ', { s: 12 }) + T(316, 160, 'γ', { a: 'end', s: 12 });
      s += T(340, 192, '¹⁸F, ¹¹C, ¹⁵O, ⁶⁸Ga …', { s: 10 }) + T(340, 208, '광자 2개, 정반대', { s: 10.5, c: 'lb' });
      s += T(486, 24, 'SPECT 동위원소', { c: 'em' }) + nuc(452, 110) + FK.A(462, 104, 526, 74, 'rx', 7) + T(532, 72, 'γ', { a: 'start', s: 12 });
      s += T(482, 192, '⁹⁹ᵐTc, ¹²³I, ¹³¹I, ¹¹¹In, ¹⁷⁷Lu …', { s: 10 }) + T(482, 208, '광자 1개', { s: 10.5, c: 'lb' });
      return FK.fig(560, 220, '감마 카메라, PET 동위원소, SPECT 동위원소', s,
        R`(왼쪽) 감마 카메라: 납으로 만든 콜리메이터의 가는 구멍이 한 방향(수직)으로 오는 광자만 통과시키고(비스듬한 광자는 막힘), 섬광 결정이 광자를 빛으로 바꾸어 광전자증배관이 그 위치를 잽니다. (가운데) PET 동위원소의 핵은 양전자 $\beta^+$를 내고, 이것이 전자 $\beta^-$와 쌍소멸해 정반대로 가는 광자 2개가 나옵니다. (오른쪽) SPECT 동위원소는 감마선 광자를 1개씩 내므로 방향을 콜리메이터로 정합니다.`);
    },
    m16Planar() {
      const stack = (x, y) => [4, 3, 2, 1, 0].map((k) => FK.P(`M${x + k * 10},${y + k * 12} a42,14 0 1,0 84,0 a42,14 0 1,0 -84,0Z`, 'sp')).join('');
      const det = (x, y, w) => FK.R(x, y, w, 8, 'bm2') + Array.from({ length: Math.floor(w / 6) }, (_, k) => FK.L(x + 3 + k * 6, y + 8, x + 3 + k * 6, y + 14, 'dm')).join('');
      let s = T(110, 18, '평면 영상: N장의 2D 투영 (N×2D)', { c: 'em', s: 11 }) + det(30, 30, 150) + stack(36, 56) + FK.A(24, 50, 8, 110, 'ld', 8);
      s += T(390, 18, '단층 영상: 3D 영상 하나 (SPECT)', { c: 'em', s: 11 }) + det(316, 30, 150) + stack(322, 56) + FK.P('M500,60 C528,80 528,126 502,144', 'ld') + FK.A(510, 136, 500, 146, 'ld', 8) + T(520, 166, '검출기가 몸 둘레를 돎', { a: 'end', s: 10 });
      const lungs = grid(16, 16, (u, v) => Math.max(ell(u, v, -0.42, 0, 0.32, 0.7), ell(u, v, 0.42, 0.05, 0.3, 0.65)) * (0.8 + 0.2 * Math.sin(6 * v)), 2);
      const liver = grid(16, 16, (u, v) => 0.85 * ell(u, v, -0.2, -0.1, 0.65, 0.42, 0.3) + 0.5 * ell(u, v, 0.55, -0.1, 0.22, 0.3), 2);
      const heart = grid(16, 16, (u, v) => { const r = Math.hypot(u, v); return clamp(1 - Math.abs(r - 0.55) / 0.22) * (Math.atan2(v, u) > 0.6 && Math.atan2(v, u) < 1.4 ? 0.35 : 1); }, 2);
      const ex = [['뼈 스캔', boneImg(10, 30, false), INV(8), 2], ['간 스캔', liver, INV(8), 3], ['폐 스캔', lungs, INV(8), 3]];
      s += T(110, 198, '예: 뼈·간·폐 스캔', { s: 10.5 });
      ex.forEach(([t, g, c, z], k) => { s += pan(22 + k * 64, 214, z, g, c, '', {}) + T(22 + k * 64 + (z * g[0].length) / 2, 286, t, { s: 10 }); });
      s += T(400, 198, '예: 뇌 관류·심근 SPECT', { s: 10.5 });
      s += pan(336, 214, 3, brainPet(0, 18, 20), CMAP(hot, 10), '', {}) + T(363, 286, '뇌', { s: 10 }) + pan(416, 214, 3, heart, CMAP(hot, 10), '', {}) + T(440, 286, '심근 (짧은 축)', { s: 10 });
      return FK.fig(560, 296, '감마 카메라의 평면 영상과 단층 영상', s,
        R`(왼쪽) 감마 카메라를 고정하면 몸을 한 방향으로 투영한 2차원 평면 영상을 얻습니다. 뼈 스캔(앞면·뒷면 2장), 간 스캔, 폐 스캔이 그 예입니다. (오른쪽) 검출기가 몸 둘레를 돌며 여러 방향의 투영을 모아 재구성하면 3차원 단층 영상(SPECT) 하나가 됩니다. 뇌 관류와 심근 SPECT(짧은 축 단면에서 고리 모양의 심근, 한쪽의 섭취 결손)가 그 예입니다(모두 합성 모형).`);
    },
    m16Deblur() {
      const fl = (u, v) => { const r = Math.hypot(u, v), a = Math.atan2(v, u); return 0.15 + 0.75 * clamp((0.75 + 0.2 * Math.cos(5 * a) - r) * 6) - 0.5 * ell(u, v, 0, 0, 0.18, 0.18); };
      const sharp = grid(12, 12, fl, 2), mot = (g, n) => gmap(g, (_, i, j) => { let a = 0; for (let k = -n; k <= n; k++) a += g[i][clamp(j + k, 0, 11)]; return a / (2 * n + 1); });
      let s = '';
      [1, 2, 3].forEach((k) => {
        const y = 22 + (k - 1) * 58, ym = y + 12;
        s += pan(14, y, 2, mot(sharp, 2), GRAY(8), '') + T(26, y + 37, `B_${k}`, { s: 10.5, c: 'it' });
        const bb = (x, w, t, c) => FK.R(x, y + 2, w, 20, c) + T(x + w / 2, ym + 3, t, { s: 8 });
        s += FK.A(40, ym, 52, ym, 'ax', 6) + bb(52, 30, 'CONV', 'bm') + FK.A(82, ym, 90, ym, 'ax', 6) + bb(90, 44, 'ResBlock', 'bm2') + T(141, ym + 4, '⋯', { s: 12 });
        s += bb(148, 44, 'ResBlock', 'bm2') + FK.A(192, ym, 200, ym, 'ax', 6) + bb(200, 30, 'CONV', 'bm') + FK.A(230, ym, 242, ym, 'ax', 6);
        s += pan(244, y, 2, gmap(mot(sharp, 1), (v, i, j) => 0.25 * v + 0.75 * sharp[i][j]), GRAY(8), '') + T(256, y + 37, `L_${k}`, { s: 10.5, c: 'it' });
        s += pan(292, y, 2, sharp, GRAY(8), '') + T(304, y + 37, `S_${k}`, { s: 10.5, c: 'it' }) + FK.A(290, ym, 270, ym, 'rx', 6);
        if (k > 1) s += FK.P(`M256,${y}V${y - 12}H46V${y - 22}`, 'dm') + FK.A(46, y - 30, 46, y - 45, 'dm', 6) + FK.P(`M40,${y - 22}h12l-2,-8h-8z`, 'bm') + T(62, y - 15, '업 합성곱', { a: 'start', s: 8.5 });
      });
      s += T(281, 14, '역전파', { s: 9.5, c: 'rl' });
      const N = 30, pet0 = brainPet(0, N, 34), mv = gmap(pet0, (_, i, j) => { let a = 0; for (let k = -3; k <= 3; k++) a += pet0[clamp(i + k, 0, 33)][clamp(j + Math.round(k / 2), 0, N - 1)]; return a / 7; });
      s += pan(344, 30, 2, mv, INV(10), '보정 전', { s: 10 }) + pan(410, 30, 2, pet0, INV(10), '보정 후', { s: 10 }) + pan(476, 30, 2, brain('T1', 0, 2, N, 34), GRAY(12), 'MRI', { s: 10 });
      s += `<rect x="344" y="118" width="120" height="8" style="fill:url(#m16suv)"/>` + `<defs><linearGradient id="m16suv"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#000000"/></linearGradient></defs>` + FK.R(344, 118, 120, 8, 'dm') + T(344, 140, '0', { s: 10 }) + T(464, 140, '10', { s: 10 }) + T(404, 140, 'SUV', { s: 10 });
      s += T(410, 166, 'PET 움직임 보정', { c: 'em', s: 11 });
      return FK.fig(560, 196, '다중 스케일 흐림 제거와 PET 움직임 보정', s,
        R`(왼쪽) 다중 스케일 흐림 제거 망(Nah 외 2017). 가우시안 피라미드의 각 단계 $k$에서 흐린 영상 $B_k$를 CONV → ResBlock 여러 개 → CONV에 통과시켜 선명한 잠재 영상 $L_k$를 내고, 정답 선명 영상 $S_k$와 비교해 역전파합니다. 거친 단계($k=3$)의 결과는 업 합성곱으로 키워 한 단계 위의 입력에 보탭니다. (오른쪽) 긴 PET 촬영 중 머리가 움직여 흐려진 영상과 보정한 영상(진할수록 표준섭취계수 SUV가 큼), 그리고 같은 환자의 MRI(합성 모형).`);
    },
  });
})();
