/* 17 적대적 생성 신경망 — 본문 그림 (강의 Ch17 슬라이드의 도식과 그래프를 다시 그림) */
(function () {
  const R = String.raw;
  const FK = window.FK, MF = window.MF;
  const { G2, legend, f1 } = FK;
  const T = FK.T;
  const N = (m, s2) => (x) => Math.exp(-((x - m) ** 2) / (2 * s2)) / Math.sqrt(2 * Math.PI * s2);
  const lN = (m, s2) => (x) => -((x - m) ** 2) / (2 * s2) - 0.5 * Math.log(2 * Math.PI * s2);
  const sg = (a) => 1 / (1 + Math.exp(-a));
  const up = (x1, y1, x2, y2, c = 'ax') => FK.A(x1, y1, x2, y2, c, 7);
  const bx = (x, y, w, h, label, cls = 'bm', s) => FK.R(x, y, w, h, cls) + T(x + w / 2, y + h / 2 + 4, label, { c: 'em', s });
  const dotc = (x, y, r, cls) => `<circle class="${cls}" cx="${f1(x)}" cy="${f1(y)}" r="${f1(r)}"/>`;
  // a stack of three small picture cards, each showing a small face (real or synthetic training images)
  function stack(x, y, seed) {
    const r = MF.rng(seed);
    let s = '';
    for (let k = 2; k >= 0; k--) {
      const ox = x + 8 * k, oy = y + 6 * k;
      const p = { skin: lerp([0.95, 0.8, 0.67], [0.6, 0.42, 0.3], r()), hair: lerp([0.1, 0.08, 0.06], [0.55, 0.38, 0.2], r()), hl: k === 1 ? 1 : 0, lip: k === 1 ? 1 : 0, sm: r(), bg: [0.8, 0.79, 0.76] };
      s += FK.R(ox, oy, 40, 40, 'sp') + photo(ox + 4, oy + 4, 2, grid(16, 16, face(p), 2), { q: 10, frame: false });
    }
    return s;
  }
  // curved arrow along a quadratic Bézier from p0 through control c to p1
  function qarrow(p0, c, p1, cls = 'vl') {
    const t = 0.94, bx1 = (1 - t) ** 2 * p0[0] + 2 * (1 - t) * t * c[0] + t * t * p1[0], by1 = (1 - t) ** 2 * p0[1] + 2 * (1 - t) * t * c[1] + t * t * p1[1];
    return FK.P(`M${f1(p0[0])},${f1(p0[1])}Q${f1(c[0])},${f1(c[1])} ${f1(bx1)},${f1(by1)}`, cls) + FK.A(bx1, by1, p1[0], p1[1], cls, 8);
  }
  // the GAN schematic of slide 4; cond adds the conditioning input c to both networks (slide 8)
  function arch(cond) {
    let s = '';
    s += T(258, 16, '진짜 영상', { c: 'em' }) + stack(230, 24, 3);
    s += stack(230, 120, 11) + T(258, 192, '합성 영상', { c: 'em' });
    s += T(30, 150, 'z', { c: 'it' }) + up(40, 146, 78, 146);
    s += bx(80, 128, 100, 36, '생성기', 'bm2') + T(130, 120, 'g(z, w)', { c: 'it' }) + up(180, 146, 228, 146);
    s += bx(380, 80, 110, 36, '판별기', 'bm2') + T(435, 72, 'd(x, φ)', { c: 'it' });
    s += FK.P('M288,46 L340,46 L340,92', 'gd') + up(340, 92, 378, 92) + FK.P('M288,146 L340,146 L340,104', 'gd') + up(340, 104, 378, 104);
    s += up(490, 98, 528, 98) + T(538, 102, 't', { c: 'it' });
    if (cond) {
      s += FK.A(130, 198, 130, 166, 'rx', 8) + T(130, 212, 'c', { c: 'rl' })
        + FK.A(435, 152, 435, 118, 'rx', 8) + T(435, 166, 'c', { c: 'rl' });
    }
    return s;
  }

  // ---- small procedural pictures (fixed colours, like a photograph, so they look the same in both themes) ----
  const cl = (x) => Math.min(1, Math.max(0, x));
  const lerp = (a, b, t) => a.map((x, k) => x + (b[k] - x) * t);
  const shade = (c, k) => c.map((x) => x * k);
  const rgb = (c, k = 1) => `rgb(${c.map((t) => Math.round(255 * cl(t * k))).join(',')})`;
  // weighted sum of parameter objects (numbers or colour arrays): latent interpolation and arithmetic on them
  const comb = (ps, ws) => Object.fromEntries(Object.keys(ps[0]).map((k) => [k, Array.isArray(ps[0][k])
    ? ps[0][k].map((_, n) => ps.reduce((s, p, i) => s + ws[i] * p[k][n], 0)) : ps.reduce((s, p, i) => s + ws[i] * p[k], 0)]));
  // colour grid of fn(u, v) → [r, g, b] (u right, v down, both 0..1), averaged over ss × ss points in each cell
  function grid(nx, ny, fn, ss = 2) {
    return Array.from({ length: ny }, (_, i) => Array.from({ length: nx }, (__, j) => {
      const c = [0, 0, 0];
      for (let a = 0; a < ss; a++) for (let b = 0; b < ss; b++) fn((j + (b + 0.5) / ss) / nx, (i + (a + 0.5) / ss) / ny).forEach((x, n) => { c[n] += x / (ss * ss); });
      return c;
    }));
  }
  // draw a colour grid: each run of equal (quantised) colour along a row is one stroke of width one cell, and all runs
  // of a colour share one path, so a 30 × 30 picture stays a few kB. o.m: extra transform after the translation (DCGAN slab)
  function photo(x0, y0, cell, g, o = {}) {
    const q = o.q || 12, by = new Map(), nx = g[0].length;
    g.forEach((row, i) => {
      let k0 = null, j0 = 0;
      for (let j = 0; j <= nx; j++) {
        const k = j < nx ? row[j].map((x) => Math.round(cl(x) * q)).join(',') : null;
        if (k === k0) continue;
        if (k0 !== null) by.set(k0, (by.get(k0) || '') + `M${j0} ${i + 0.5}h${j - j0}`);
        k0 = k; j0 = j;
      }
    });
    let s = '';
    by.forEach((d, k) => { s += `<path style="stroke:rgb(${k.split(',').map((x) => Math.round((255 * x) / q)).join(',')})" d="${d}"/>`; });
    return `<g transform="translate(${f1(x0)} ${f1(y0)}) ${o.m || `scale(${cell})`}" style="fill:none;stroke-width:1" shape-rendering="crispEdges">${s}</g>`
      + (o.frame === false ? '' : FK.R(x0, y0, nx * cell, g.length * cell, 'dm'));
  }
  // a face drawn from a parameter vector: skin, hair, background and shirt colours, hair length hl, glasses gl,
  // smile sm, lip tint lip, centre cx, vertical shift cy, size s. Every field is a number, so faces can be averaged.
  const FACE = { skin: [0.93, 0.76, 0.62], hair: [0.25, 0.17, 0.11], bg: [0.78, 0.78, 0.76], shirt: [0.35, 0.45, 0.6], hl: 0, gl: 0, sm: 0.3, lip: 0, cx: 0.5, cy: 0, s: 1.25 };
  function face(p0) {
    const p = Object.assign({}, FACE, p0);
    return (u, v) => {
      const X = (u - p.cx) / p.s, Y = (v - 0.47 - p.cy) / p.s, ax = Math.abs(X);
      const e = (x0, y0, rx, ry) => ((X - x0) / rx) ** 2 + ((Y - y0) / ry) ** 2;
      let c = p.bg;
      if (e(0, 0.5, 0.36, 0.2) < 1) c = shade(p.shirt, 1 - 0.3 * (X / 0.36) ** 2);
      if (p.hl > 0.05 && e(0, 0.03, 0.26, 0.3) < 1 && Y < -0.1 + 0.42 * p.hl) c = shade(p.hair, 0.78);
      if (ax < 0.07 && Y > 0.12 && Y < 0.36) c = shade(p.skin, 0.8);
      if (((ax - 0.2) / 0.035) ** 2 + (Y / 0.055) ** 2 < 1) c = shade(p.skin, 0.88);
      if (e(0, 0, 0.2, 0.255) < 1) c = shade(p.skin, 1 - 0.22 * (X / 0.2) ** 2);
      const cap = e(0, -0.02, 0.218, 0.275) < 1;
      if (cap && Y < -0.13 + 0.12 * (X / 0.2) ** 2) c = p.hair;
      if (cap && p.hl > 0.3 && ax > 0.165 && Y < 0.14 * p.hl) c = p.hair;
      if (Math.abs(Y + 0.066) < 0.011 && Math.abs(ax - 0.08) < 0.04) c = shade(p.hair, 0.8);
      if (((ax - 0.08) / 0.036) ** 2 + (Y / 0.022) ** 2 < 1) c = ((ax - 0.08) / 0.017) ** 2 + (Y / 0.021) ** 2 < 1 ? [0.18, 0.12, 0.1] : [0.95, 0.94, 0.9];
      if (e(0, 0.075, 0.028, 0.014) < 1) c = shade(p.skin, 0.78);
      const ym = 0.135 + p.sm * 0.025 * (1 - (X / 0.075) ** 2);
      if (ax < 0.075 && Math.abs(Y - ym) < 0.012 + 0.004 * p.sm) c = lerp(shade(p.skin, 0.65), [0.75, 0.2, 0.28], 0.2 + 0.6 * cl(p.lip));
      const rr = Math.hypot(ax - 0.08, Y);
      if (p.gl > 0.02 && (Math.abs(rr - 0.058) < 0.011 || (ax < 0.024 && Math.abs(Y + 0.004) < 0.009) || (ax > 0.136 && ax < 0.2 && Math.abs(Y + 0.004) < 0.008))) c = lerp(c, [0.07, 0.07, 0.09], cl(p.gl));
      return c;
    };
  }
  // a bedroom in one-point perspective, drawn from a parameter vector (all numbers, so it can be interpolated):
  // wall, floor, headboard and sheet colours; window opacity win at wx; lamp brightness lamp at lx; bed at bx, width bw; picture pic
  function room(x, y, w, h, p) {
    const X = (u) => f1(x + u * w), Y = (v) => f1(y + v * h);
    const lit = 0.5 + 0.5 * cl(Math.max(p.win, 0.85 * p.lamp));
    const poly = (pts, c, ex = '') => `<path style="fill:${c}${ex}" d="M${pts.map(([u, v]) => `${X(u)},${Y(v)}`).join('L')}Z"/>`;
    const rc = (u, v, uw, vh, c, ex = '') => `<rect x="${X(u)}" y="${Y(v)}" width="${f1(uw * w)}" height="${f1(vh * h)}" style="fill:${c}${ex}"/>`;
    let s = rc(0, 0, 1, 1, rgb(p.wall, 0.72 * lit)) + poly([[0, 0], [1, 0], [0.85, 0.14], [0.15, 0.14]], rgb(p.wall, 0.86 * lit))
      + rc(0.15, 0.14, 0.7, 0.5, rgb(p.wall, lit)) + poly([[0.15, 0.64], [0.85, 0.64], [1, 1], [0, 1]], rgb(p.floor, lit));
    if (p.pic > 0.02) s += rc(0.42, 0.22, 0.16, 0.14, rgb([0.35, 0.5, 0.45], lit), `;fill-opacity:${f1(p.pic)}`);
    if (p.win > 0.02) {
      s += rc(p.wx, 0.2, 0.2, 0.3, rgb([0.88, 0.94, 1]), `;fill-opacity:${f1(p.win)}`)
        + `<path style="stroke:${rgb(p.wall, 0.55)};stroke-opacity:${f1(p.win)};stroke-width:1;fill:none" d="M${X(p.wx + 0.1)},${Y(0.2)}V${Y(0.5)}M${X(p.wx)},${Y(0.35)}H${X(p.wx + 0.2)}"/>`;
    }
    if (p.lamp > 0.02) s += `<ellipse cx="${X(p.lx)}" cy="${Y(0.44)}" rx="${f1(0.13 * w)}" ry="${f1(0.16 * h)}" style="fill:rgb(255,210,110);fill-opacity:${f1(0.55 * p.lamp)}"/>`;
    s += rc(p.lx - 0.03, 0.52, 0.06, 0.12, rgb([0.4, 0.3, 0.22], lit)) + poly([[p.lx - 0.035, 0.38], [p.lx + 0.035, 0.38], [p.lx + 0.05, 0.47], [p.lx - 0.05, 0.47]], rgb(lerp([0.85, 0.8, 0.7], [1, 0.85, 0.5], p.lamp), lit));
    const bx = p.bx, bw = p.bw;
    s += rc(bx, 0.44, bw, 0.2, rgb(p.head, lit)) + rc(bx + 0.04, 0.56, bw - 0.08, 0.06, rgb([0.97, 0.96, 0.94], lit))
      + poly([[bx, 0.62], [bx + bw, 0.62], [bx + bw + 0.06, 0.86], [bx - 0.06, 0.86]], rgb(p.sheet, lit)) + rc(bx - 0.06, 0.86, bw + 0.12, 0.06, rgb(p.sheet, 0.75 * lit));
    return s + FK.R(x, y, w, h, 'dm');
  }
  // two scenes for the CycleGAN figure (u right, v down): a river bank with trees and a harbour
  const hash = (k) => { const t = Math.sin(k * 127.1 + 311.7) * 43758.5453; return t - Math.floor(t); };
  function riverScene(u, v) {
    const hz = 0.5;
    if (v < hz) {
      const tree = 0.09 + 0.035 * Math.sin(u * 21) + 0.03 * Math.sin(u * 47 + 2) + 0.12 * Math.exp(-((u - 0.22) ** 2) / 0.006);
      if (u > 0.6 && u < 0.7 && v > hz - 0.075) return v < hz - 0.05 ? [0.68, 0.3, 0.22] : [0.94, 0.91, 0.85];
      if (v > hz - tree) return shade([0.24, 0.38, 0.2], 0.85 + 0.2 * Math.sin(u * 90) * Math.sin(v * 70));
      const cloud = Math.exp(-((u - 0.3) ** 2) / 0.02 - ((v - 0.14) ** 2) / 0.003) + Math.exp(-((u - 0.75) ** 2) / 0.03 - ((v - 0.24) ** 2) / 0.002);
      return lerp(lerp([0.4, 0.58, 0.85], [0.82, 0.88, 0.94], v / hz), [0.97, 0.97, 0.96], cl(cloud));
    }
    if (u < (v - 0.62) * 1.1) return lerp([0.42, 0.52, 0.2], [0.68, 0.66, 0.32], 0.5 + 0.5 * Math.sin(u * 60 + v * 25));
    if (v < hz + 0.025) return [0.4, 0.45, 0.25];
    const vr = Math.max(0, 2 * (hz + 0.025) - v - 0.03);
    return lerp(shade(riverScene(cl(u + 0.008 * Math.sin(v * 150)), Math.min(vr, hz - 0.001)), 0.82), [0.28, 0.42, 0.58], 0.3);
  }
  const HOUSE = [[0.86, 0.56, 0.36], [0.92, 0.87, 0.72], [0.76, 0.36, 0.3], [0.95, 0.76, 0.45], [0.62, 0.57, 0.52], [0.9, 0.66, 0.56]];
  function harborScene(u, v) {
    const hz = 0.58;
    if ([0.14, 0.29, 0.8].some((m) => Math.abs(u - m) < 0.008) && v > 0.2 && v < hz + 0.07) return [0.2, 0.18, 0.17];
    if (v < hz) {
      const k = Math.floor(u * 11), hgt = 0.16 + 0.12 * hash(k), top = hz - hgt;
      if (v > top) {
        const fu = u * 11 - k, fv = (v - top) / hgt;
        if (fv < 0.12) return shade(HOUSE[k % 6], 0.6);
        if (((fu > 0.22 && fu < 0.42) || (fu > 0.58 && fu < 0.78)) && (fv * 4) % 1 > 0.4 && (fv * 4) % 1 < 0.8) return [0.25, 0.22, 0.22];
        return shade(HOUSE[k % 6], 0.92 + 0.1 * hash(k + 7));
      }
      return lerp([0.5, 0.65, 0.88], [0.9, 0.86, 0.8], v / hz);
    }
    if (v < hz + 0.03) return [0.55, 0.52, 0.48];
    if (((u - 0.15) / 0.08) ** 2 + ((v - hz - 0.065) / 0.025) ** 2 < 1 || ((u - 0.8) / 0.07) ** 2 + ((v - hz - 0.075) / 0.022) ** 2 < 1) return [0.88, 0.86, 0.8];
    const vr = 2 * (hz + 0.03) - v;
    return lerp(shade(harborScene(cl(u + 0.012 * Math.sin(v * 130)), Math.min(vr, hz - 0.001)), 0.76), [0.2, 0.36, 0.52], 0.35);
  }
  // the same scene "painted": short horizontal strokes of one colour each, sampled with a jitter, more saturated,
  // with violet shadows and warm lights (the look a photo → painting generator has to produce). Use with ss = 1.
  function painted(scene, nx, ny, seed) {
    const r = MF.rng(seed), off = Array.from({ length: ny }, () => r() * 2), jit = new Map();
    return (u, v) => {
      const i = Math.min(ny - 1, Math.floor(v * ny)), k = Math.floor((u * nx + off[i]) / 2), key = i * 1000 + k;
      if (!jit.has(key)) jit.set(key, [r() - 0.5, r() - 0.5, r() - 0.5]);
      const q = jit.get(key), uc = (k + 0.5) * 2 - off[i] + q[0], vc = cl((i + 0.5 + 0.6 * q[1]) / ny);
      const c = [-0.6, 0, 0.6].map((d) => scene(cl((uc + d) / nx), vc)).reduce((a, b) => a.map((x, n) => x + b[n] / 3), [0, 0, 0]);
      const L = 0.3 * c[0] + 0.55 * c[1] + 0.15 * c[2], tint = L < 0.5 ? [0.04, -0.02, 0.12] : [0.07, 0.03, -0.05];
      return c.map((x, n) => L + 1.25 * (x - L) + tint[n] + 0.07 * q[2]);
    };
  }

  window.SITE_FIGS = Object.assign(window.SITE_FIGS || {}, {
    // 17.1 slide 4: generator, discriminator, real and synthetic images
    m17Arch() {
      return FK.fig(560, 200, 'GAN의 구조: 생성기와 판별기', arch(false),
        R`GAN의 구조. 잠재 변수 $\mathbf z$를 생성기 $\mathbf g(\mathbf z,\mathbf w)$가 합성 영상으로 바꾸고, 판별기 $d(\mathbf x,\boldsymbol\phi)$는 진짜 영상과 합성 영상을 하나씩 받아 진짜일 확률(목표 $t=1$: 진짜, $t=0$: 합성)을 냅니다. 생성기는 판별기를 거쳐 들어오는 기울기로만 학습합니다.`);
    },
    // 17.1 slide 8: the conditional GAN feeds c to both networks
    m17Cond() {
      return FK.fig(560, 220, '조건부 GAN: 조건 c를 두 망에 함께 넣는다', arch(true),
        R`조건부 GAN. 같은 구조에 조건 변수 $\mathbf c$(예: 클래스 레이블)를 생성기 $\mathbf g(\mathbf z,\mathbf c,\mathbf w)$와 판별기 $d(\mathbf x,\mathbf c,\boldsymbol\phi)$에 **모두** 넣습니다. 판별기는 영상이 진짜 같은지와 함께 영상과 조건이 맞는 쌍인지를 판정합니다.`);
    },
    // 17.1.1 three stages of training with the exact optimal discriminator in each
    m17Train() {
      const pd = N(0, 0.64), ld = lN(0, 0.64);
      const P = (mG, vG, title, ox, first, extra) => {
        const pg = N(mG, vG), lg = lN(mG, vG), same = mG === 0 && vG === 0.64;
        return { w: 187, h: 210, ox, x: [-3.5, 5.5], y: [0, 1.08], title, m: [22, 6, 20, first ? 24 : 8], xt: [], yt: first ? [[0.5, '½'], [1, '1']] : [], noY: !first, ay0: -3.5, hg: [0.5],
          c: [{ f: pd, c: 'rx' }, ...(same ? [] : [{ f: pg, c: 'ld' }]), { f: (x) => (same ? 0.5 : sg(ld(x) - lg(x))), c: 'vl ds' }],
          extra };
      };
      return G2(560, 210, '학습의 세 단계와 최적 판별기', [
        P(3.2, 0.36, '(a) 학습 초기', 0, true, (X, Y) => T(X(-1.3), Y(0.6), 'p_{Data}', { c: 'rl' }) + T(X(3.2), Y(0.78), 'p_G', { c: 'lb' }) + T(X(-2.6), Y(1.0) + 14, 'd*', { a: 'start' })),
        P(1.4, 0.5, '(b) 생성기가 다가감', 187, false, (X, Y) => FK.A(X(2.9), Y(0.62), X(2.0), Y(0.62), 'ld', 8) + T(X(2.9), Y(0.68), 'p_G', { c: 'lb', a: 'start' })),
        P(0, 0.64, '(c) 평형: d* = ½', 374, false, (X, Y) => T(X(1.4), Y(0.42), 'p_G = p_{Data}', { a: 'start' })),
      ], R`17.1c절의 결과를 세 단계로 그렸습니다. 자료 밀도 $p_{\text{Data}}$와 생성 분포 $p_G$, 그리고 점선은 그 순간의 최적 판별기 $d^\star=p_{\text{Data}}/(p_{\text{Data}}+p_G)$. (a) 두 분포가 떨어져 있으면 $d^\star$는 자료 쪽에서 1, 생성 쪽에서 0에 가깝고 그 사이에서 떨어집니다. (b) 생성기는 $d$가 커지는 쪽, 곧 자료 쪽으로 옮겨 갑니다. (c) $p_G=p_{\text{Data}}$이면 $d^\star$가 어디서나 $\tfrac12$(진짜와 합성 표본 모두에 $p=0.5$)이고 더는 움직일 이유가 없습니다.`);
    },
    // 17.1.1 example 4: d* = σ(2 − 2x) for N(0,1) against N(2,1)
    m17Dstar() {
      const pts = [[0, sg(2)], [1, 0.5], [2, sg(-2)]];
      return FK.G({ w: 560, h: 230, label: '두 가우시안의 최적 판별기', x: [-3.5, 5.5], y: [0, 1.08], m: [14, 14, 24, 34], ay0: -3.5,
        xt: [[-2, '−2'], [0, '0'], [1, '1'], [2, '2'], [4, '4']], yt: [[0.5, '0.5'], [1, '1']], hg: [0.5], vg: [1], xl: 'x',
        c: [{ f: N(0, 1), c: 'rx' }, { f: N(2, 1), c: 'ld' }, { f: (x) => sg(2 - 2 * x), c: 'vl' }],
        extra: (X, Y) => pts.map(([x, y]) => FK.dot(X, Y, x, y)).join('')
          + T(X(0) + 8, Y(sg(2)) - 6, '0.881', { a: 'start', s: 11 }) + T(X(2) + 8, Y(sg(-2)) - 6, '0.119', { a: 'start', s: 11 })
          + T(X(-1.9), Y(0.3), 'p_{Data} = N(0, 1)', { c: 'rl', a: 'end' }) + T(X(3.6), Y(0.3), 'p_G = N(2, 1)', { c: 'lb', a: 'start' })
          + T(X(-3.3), Y(1.0) + 16, 'd*(x) = σ(2 − 2x)', { a: 'start' }),
        cap: R`예제 4. $p_{\text{Data}}=\N(0,1)$과 $p_G=\N(2,1)$의 최적 판별기 $d^\star(x)=\sigma(2-2x)$(검은 선)는 로지스틱 곡선입니다. 두 밀도가 같은 $x=1$에서 정확히 $\tfrac12$이고, 자료 쪽($x=0$)에서 $0.881$, 생성 쪽($x=2$)에서 $0.119$입니다.` });
    },
    // 17.1.2 slide 10: a steep optimal discriminator against a smoothed one (instance noise, example 8)
    m17Smooth() {
      const r = MF.rng(17), real = Array.from({ length: 7 }, () => -1.5 + 0.5 * MF.normal(r)), fake = Array.from({ length: 7 }, () => 1.5 + 0.5 * MF.normal(r));
      return FK.G({ w: 560, h: 240, label: '가파른 판별기와 평활화한 판별기', x: [-3.6, 3.6], y: [0, 1.1], m: [16, 14, 22, 14], xt: [], yt: [], noY: true,
        c: [{ f: N(-1.5, 0.25), c: 'rx' }, { f: N(1.5, 0.25), c: 'ld' }, { f: (x) => sg(-12 * x), c: 'vl' }, { f: (x) => sg(-2.4 * x), c: 'vl ds' }],
        extra: (X, Y) => real.map((x) => dotc(X(x), Y(0), 3.4, 'doto')).join('') + fake.map((x) => FK.dot(X, Y, x, 0)).join('')
          + T(X(-3.45), Y(0.86), '진짜 표본 근처: d의 기울기 ≈ 0', { a: 'start', s: 11 })
          + legend(X(2.05), 26, [['rx', 'p_{Data}(x)'], ['ld', 'p_{G}(x)'], ['vl', 'd(x)'], ['vl ds', 'd̃(x) 평활화']]),
        cap: R`판별기 평활화(예제 8). 자료 밀도 $p_{\text{Data}}=\N(-1.5,0.5^2)$(열린 점: 진짜 표본)와 생성 분포 $p_G=\N(1.5,0.5^2)$(찬 점: 합성 표본)가 멀리 떨어져 있으면 최적 판별기 $d(x)=\sigma(-12x)$(실선)는 가운데서 매우 가파르게 떨어지고, 양쪽 표본 근처에서는 평평해 기울기가 사실상 0입니다. 두 표본에 $\N(0,1)$ 잡음을 더하면 평활화한 판별기 $\tilde d(x)=\sigma(-2.4x)$(점선)로 매끄러워져 표본 근처에서도 기울기가 남습니다.` });
    },
    // 17.1.2 slide 11: −ln d and ln(1 − d), and their gradients with respect to the logit
    m17Sat() {
      const aMark = Math.log(0.01 / 0.99);
      return G2(560, 240, '원래 생성기 목적과 비포화 목적의 기울기', [
        { w: 280, h: 240, x: [0, 1], y: [-2.6, 2.6], title: '두 곡선 (가로축 d)', m: [24, 14, 14, 30], xt: [[1, '1']], yt: [[-2, '−2'], [2, '2']], xl: 'd',
          c: [{ f: (d) => -Math.log(d), a: 0.06, b: 1, c: 'rx' }, { f: (d) => Math.log(1 - d), a: 0, b: 0.93, c: 'ld' }, { f: (d) => -d, a: 0, b: 0.55, c: 'dm ds' }],
          extra: (X, Y) => dotc(X(0), Y(0), 9, 'doto') + T(X(0.3), Y(1.5), '−ln d', { c: 'rl', a: 'start' }) + T(X(0.42), Y(-1.35), 'ln(1 − d)', { c: 'lb', a: 'start' })
            + T(X(0.05), Y(-0.75), '기울기 −1', { a: 'start', s: 11 }) },
        { w: 280, h: 240, ox: 280, x: [-6, 4], y: [0, 1.12], title: '로짓 a에 대한 기울기의 크기', m: [24, 14, 22, 28], xt: [[-4, '−4'], [0, '0'], [4, '4']], yt: [[1, '1']], xl: 'a',
          c: [{ f: (a) => sg(a), c: 'ld' }, { f: (a) => 1 - sg(a), c: 'rx' }],
          extra: (X, Y) => FK.dot(X, Y, aMark, 0.99) + FK.dot(X, Y, aMark, 0.01) + T(X(aMark) + 6, Y(0.01) - 8, 'd = 0.01', { a: 'start', s: 11 })
            + T(X(-5.7), Y(0.72), '1 − d (비포화)', { c: 'rl', a: 'start' }) + T(X(1.2), Y(0.62), 'd (원래)', { c: 'lb', a: 'start' }) },
      ], R`(왼쪽) $-\ln d$와 $\ln(1-d)$. 동그라미 친 $d=0$ 근처에서 $\ln(1-d)$는 기울기 $-1$(점선)로 완만하지만 $-\ln d$는 가파르게 솟습니다. (오른쪽) 시그모이드 $d=\sigma(a)$를 거친 로짓 기울기의 크기: 원래 목적은 $d$, 비포화 목적은 $1-d$입니다. 판별기가 확신을 갖고 거부하는 학습 초기($d=0.01$, 두 점)에 원래 목적의 기울기는 $0.01$로 포화하고 비포화 목적은 $0.99$입니다.`);
    },
    // 17.1.2 slide 12: moving earth between two densities, and JS against W₁ as the shift grows
    m17Wass() {
      const s2 = 0.36, mu = N(-1.4, s2), nu = N(1.4, s2);
      const fill = (X, Y, f, a, b, cls) => {
        let d = `M${f1(X(a))},${f1(Y(0))}`;
        for (let k = 0; k <= 80; k++) { const x = a + ((b - a) * k) / 80; d += `L${f1(X(x))},${f1(Y(f(x)))}`; }
        return FK.P(d + `L${f1(X(b))},${f1(Y(0))}Z`, cls);
      };
      // JS between N(0, σ²) and N(θ, σ²), σ = 0.6, by a Riemann sum
      const js = (th) => {
        const p = N(0, s2), q = N(th, s2);
        let s = 0;
        for (let x = -6; x <= 10; x += 0.02) {
          const a = p(x), b = q(x), m = (a + b) / 2;
          if (a > 1e-300) s += a * Math.log(a / m);
          if (b > 1e-300) s += b * Math.log(b / m);
        }
        return 0.5 * s * 0.02;
      };
      const jsPts = Array.from({ length: 161 }, (_, k) => { const th = -4 + k / 20; return [th, js(th)]; });
      return G2(560, 240, '와서스타인 거리와 JS 발산', [
        { w: 280, h: 240, x: [-3.2, 3.2], y: [0, 0.95], title: '흙 옮기기: 평행이동 θ', m: [24, 8, 14, 8], xt: [], yt: [], noY: true,
          inner: (X, Y) => fill(X, Y, mu, -3.2, 3.2, 'fl2') + fill(X, Y, nu, -3.2, 3.2, 'fl'),
          c: [{ f: mu, c: 'rx' }, { f: nu, c: 'ld' }],
          extra: (X, Y) => FK.A2(X(-1.4), Y(0.8), X(1.4), Y(0.8), 'vl', 8) + T(X(0), Y(0.8) - 8, 'W_1 = θ')
            + [-2.0, -1.4, -0.8].map((x) => FK.A(X(x), Y(0.45 * mu(x)), X(x + 2.8), Y(0.45 * mu(x)), 'dm', 6)).join('')
            + T(X(-1.4), Y(0.68), 'μ_x', { c: 'rl' }) + T(X(1.4), Y(0.68), 'ν_x', { c: 'lb' }) },
        { w: 280, h: 240, ox: 280, x: [-4, 4], y: [0, 2.3], title: '거리 θ에 따른 JS와 W₁ (σ = 0.6)', m: [24, 14, 22, 30], ay0: -4, xt: [[-4, '−4'], [-2, '−2'], [2, '2'], [4, '4']], yt: [[Math.log(2), 'ln 2'], [2, '2']], hg: [Math.log(2)], xl: 'θ',
          c: [{ f: (t) => Math.abs(t), c: 'rx' }, { pts: jsPts, c: 'ld' }],
          extra: (X, Y) => T(X(2.3), Y(1.75), 'W_1 = |θ|', { c: 'rl', a: 'start' }) + T(X(-3.8), Y(0.693) + 16, 'JS', { c: 'lb', a: 'start' }) },
      ], R`(왼쪽) 흙 옮기기. 분포 $\mu_x$를 $\theta$만큼 옮긴 $\nu_x$로 바꾸는 가장 싼 방법은 모든 흙을 오른쪽으로 $\theta$씩 옮기는 것이라 $W_1=\theta$입니다. (오른쪽) 표준편차 $0.6$인 두 가우시안 사이의 거리 $\theta$에 따른 JS 발산(수치 적분)과 $W_1=\lvert\theta\rvert$. 두 분포가 멀어지면 JS는 $\ln2$에 붙어 평평해지지만 $W_1$은 계속 자라 어느 거리에서든 생성기에 방향을 알려 줍니다.`);
    },
    // 17.2 slide 15: DCGAN-style generator, project and reshape then four transposed convolutions
    m17Dcgan() {
      const yc = 112;
      const slab = (x, w, h, lab) => {
        const y0 = yc - h / 2, y1 = yc + h / 2, dx = 0.45 * h, dy = -0.35 * h;
        const top = `M${f1(x)},${f1(y0)}L${f1(x + w)},${f1(y0)}L${f1(x + w + dx)},${f1(y0 + dy)}L${f1(x + dx)},${f1(y0 + dy)}Z`;
        const side = `M${f1(x + w)},${f1(y0)}L${f1(x + w + dx)},${f1(y0 + dy)}L${f1(x + w + dx)},${f1(y1 + dy)}L${f1(x + w)},${f1(y1)}Z`;
        return FK.P(top, 'bm2') + FK.P(side, 'bm2') + FK.R(x, y0, w, h, 'bm2') + T(x + (w + dx) / 2, y1 + 15, lab, { s: 10 });
      };
      let s = '';
      s += FK.R(10, yc - 30, 8, 60, 'bm2') + T(14, yc - 36, 'z', { c: 'it' }) + T(14, yc + 45, '100', { s: 10 });
      const blocks = [[50, 110, 10, '4×4×1024'], [190, 56, 20, '8×8×512'], [286, 28, 40, '16×16×256'], [362, 14, 76, '32×32×128'], [432, 3, 124, '64×64×3']];
      s += up(22, yc, 47, yc) + T(34, yc - 6, '투영', { s: 10 });
      blocks.forEach(([x, w, h, lab], i) => {
        s += slab(x, w, h, lab);
        // the 64 × 64 × 3 output is an image: paint a face on the slab's side face
        if (i === blocks.length - 1) {
          const n = 28, dx = 0.45 * h, dy = -0.35 * h, y0 = yc - h / 2;
          s += photo(x + w, y0, 1, grid(n, n, face({ bg: [0.62, 0.62, 0.6], hl: 0.8, lip: 0.6, s: 1.3, cy: 0.03 }), 2), { m: `matrix(${f1(dx / n * 100) / 100} ${f1(dy / n * 100) / 100} 0 ${f1(h / n * 100) / 100} 0 0)`, frame: false })
            + FK.P(`M${f1(x + w)},${f1(y0)}l${f1(dx)},${f1(dy)}v${f1(h)}l${f1(-dx)},${f1(-dy)}Z`, 'dm');
        }
        if (i < blocks.length - 1) {
          const xe = x + w + 0.45 * h + 4, xn = blocks[i + 1][0] - 3;
          s += up(xe, yc, xn, yc) + T((xe + xn) / 2, yc - 6, String(i + 1), { c: 'lb', s: 11 });
        }
      });
      return FK.fig(560, 210, 'DCGAN형 생성기의 특징 맵 크기', s,
        R`영상 생성기(Radford 외 2015). 100차원 $\mathbf z$를 선형층으로 투영해 $4\times4\times1024$로 모양을 바꾸고, 전치 합성곱 1–4가 층마다 공간 크기를 두 배로 키우고 채널을 절반으로 줄여 $64\times64\times3$ 영상을 만듭니다. 상자의 가로 길이는 채널 수, 높이는 공간 크기를 나타냅니다(비례는 대략). 마지막 층의 출력이 곧 컬러 영상입니다.`);
    },
    // 17.2 slide 16: the BigGAN generator and its conditional residual block
    m17BigGAN() {
      let s = '';
      // left: whole generator, bottom to top
      const cx = 92, bw = 100, bh = 22, rows = [[284, '나누기 (split)'], [246, '선형'], [208, '잔차 블록'], [170, '잔차 블록'], [132, '비국소'], [94, '잔차 블록']];
      s += T(cx, 330, 'z', { c: 'it' }) + up(cx, 320, cx, 284 + bh);
      rows.forEach(([y, lab], i) => {
        s += bx(cx - bw / 2, y, bw, bh, lab, /잔차/.test(lab) ? 'bm2' : 'bm', 11);
        if (i < rows.length - 1) s += up(cx, y, cx, rows[i + 1][0] + bh);
      });
      s += up(cx, 94, cx, 62) + T(cx, 56, 'x', { c: 'it' });
      const cc = 202, cw = 76;
      [[208, 'z_{2}'], [170, 'z_{3}'], [94, 'z_{4}']].forEach(([y, zl]) => {
        s += bx(cc - cw / 2, y, cw, bh, '이어 붙이기', 'bm', 10) + up(cc - cw / 2, y + bh / 2, cx + bw / 2 + 1, y + bh / 2)
          + up(cc, y + bh + 12, cc, y + bh) + T(cc - 5, y + bh + 12, zl, { a: 'end', s: 10, c: 'it' })
          + FK.L(256, y + bh / 2, cc + cw / 2 + 7, y + bh / 2, 'rx') + FK.A(cc + cw / 2 + 8, y + bh / 2, cc + cw / 2, y + bh / 2, 'rx', 7) + FK.C(256, y + bh / 2, 2.6, 'jt');
      });
      s += FK.L(256, 322, 256, 105, 'rx') + T(256, 334, 'c', { c: 'rl' }) + T(cx + bw / 2 + 6, 300, 'z_{1}', { a: 'start', s: 10, c: 'it' });
      s += T(150, 22, 'BigGAN 생성기', { c: 'em' });
      // right: one residual block
      s += FK.R(292, 40, 256, 278, 'bm');
      const mx = 425, sx = 340, w1 = 84, w2 = 70, h = 20;
      const main = [[272, '배치 정규화'], [244, 'ReLU'], [216, '업샘플'], [188, '합성곱'], [160, '배치 정규화'], [132, 'ReLU'], [104, '합성곱']];
      main.forEach(([y, lab], i) => {
        s += bx(mx - w1 / 2, y, w1, h, lab, /정규화/.test(lab) ? 'sp' : 'sp', 11);
        if (i < main.length - 1) s += up(mx, y, mx, main[i + 1][0] + h);
      });
      s += bx(sx - w2 / 2, 216, w2, h, '업샘플', 'sp', 11) + up(sx, 216, sx, 208) + bx(sx - w2 / 2, 188, w2, h, '합성곱', 'sp', 11);
      s += bx(357, 56, 50, h, '더하기', 'sp', 11) + FK.P(`M${mx},104 L${mx},66`, 'gd') + up(mx, 66, 408, 66) + FK.P(`M${sx},188 L${sx},66`, 'gd') + up(sx, 66, 356, 66);
      s += up(382, 56, 382, 22) + FK.P('M382,336 L382,304', 'gd') + FK.C(382, 304, 2.6, 'jt') + FK.P(`M${sx},304 L${mx},304`, 'gd') + up(mx, 304, mx, 293) + up(sx, 304, sx, 237);
      [[272], [160]].forEach(([y]) => {
        s += bx(474, y, 50, h, '선형', 'sp', 11) + up(474, y + h / 2, mx + w1 / 2 + 1, y + h / 2) + FK.L(536, y + h / 2, 525, y + h / 2, 'rx') + FK.A(532, y + h / 2, 525, y + h / 2, 'rx', 6);
      });
      s += FK.L(536, 170, 536, 282, 'rx') + FK.L(536, 226, 560, 226, 'rx') + FK.C(536, 226, 2.6, 'jt') + T(531, 230, '조건', { a: 'end', s: 10, c: 'rl' });
      s += T(548, 32, '잔차 블록 하나', { c: 'em', a: 'end' });
      return FK.fig(560, 348, 'BigGAN 생성기와 잔차 블록', s,
        R`(왼쪽) BigGAN 생성기(모수 7천만 개 이상). $\mathbf z$를 조각으로 나눠 첫 조각 $\mathbf z_1$은 선형층으로 작은 특징 맵을 만들고, 나머지 조각은 클래스 정보 $\mathbf c$와 이어 붙여 잔차 블록마다 하나씩 넣습니다. 비국소 블록은 공간 위치들 사이의 셀프 어텐션입니다. (오른쪽) 잔차 블록: 주 경로는 배치 정규화 → ReLU → 업샘플 → 합성곱 → 배치 정규화 → ReLU → 합성곱, 지름길은 업샘플 → 합성곱이고 둘을 더합니다. 두 배치 정규화의 척도와 이동은 조건 입력의 선형층이 정합니다(조건부 배치 정규화).`);
    },
    // 17.2.1 slide 18: a photograph, its painting, and the reconstruction
    m17Cycle() {
      let s = '';
      s += FK.R(40, 20, 220, 170, 'sv') + FK.R(300, 20, 220, 170, 'sv') + T(248, 182, 'X', { c: 'it', a: 'end' }) + T(508, 182, 'Y', { c: 'it', a: 'end' })
        + T(150, 208, '사진', { c: 'em' }) + T(410, 208, '그림', { c: 'em' });
      s += qarrow([186, 58], [300, 10], [394, 112], 'vl') + qarrow([392, 128], [290, 178], [184, 120], 'vl');
      s += dotc(180, 60, 5.5, 'ldh') + dotc(400, 118, 5.5, 'rxh') + dotc(176, 116, 5.5, 'ldh');
      s += T(174, 50, 'x_{n}', { c: 'it', a: 'end' }) + T(410, 140, 'g_{Y}(x_{n})', { c: 'it', a: 'middle' }) + T(176, 146, 'g_{X}(g_{Y}(x_{n}))', { c: 'it' });
      s += FK.P('M156,62 Q148,62 148,74 L148,82 Q148,88 142,88 Q148,88 148,94 L148,104 Q148,116 156,116', 'gd') + T(136, 92, 'E_{cyc}', { c: 'it', a: 'end' });
      return FK.fig(560, 218, '순환 일관성: 사진 → 그림 → 사진', s,
        R`순환 일관성. 사진 $\mathbf x_n$을 $\mathbf g_Y$로 그림 $\mathbf g_Y(\mathbf x_n)$으로 바꾸고 $\mathbf g_X$로 되돌린 $\mathbf g_X(\mathbf g_Y(\mathbf x_n))$이 원래 사진과 가까워야 합니다. 둘 사이의 L1 거리가 $E_{\text{cyc}}$입니다. 그림 쪽에서 출발하는 왕복 $\mathbf y\to\mathbf g_X(\mathbf y)\to\mathbf g_Y(\mathbf g_X(\mathbf y))\approx\mathbf y$도 같은 방식으로 잽니다.`);
    },
    // 17.2.1 slide 19: the two halves of the CycleGAN objective
    m17CycleNet() {
      const row = (y0, gIn, gIn2, dIn, dLab, gLab, g2Lab, swap) => {
        let s = '';
        const yd = swap ? y0 + 112 : y0, yg2 = swap ? y0 : y0 + 82, ym = y0 + 56;
        s += T(46, ym + 4, gIn, { c: 'it', a: 'end' }) + up(52, ym, 108, ym) + bx(110, ym - 15, 76, 30, gLab, 'bm2');
        s += FK.L(186, ym, 220, ym, 'gd') + FK.C(220, ym, 2.6, 'jt');
        s += FK.P(`M220,${ym} L220,${yd + 26} L290,${yd + 26}`, 'gd') + up(290, yd + 26, 300, yd + 26);
        s += FK.P(`M220,${ym} L220,${yg2 + 15} L290,${yg2 + 15}`, 'gd') + up(290, yg2 + 15, 300, yg2 + 15);
        s += bx(300, yd, 76, 36, dLab, 'bm') + bx(300, yg2, 76, 30, g2Lab, 'bm2');
        s += T(46, yd + 14, dIn, { c: 'it', a: 'end' }) + up(52, yd + 10, 299, yd + 10);
        s += up(376, yd + 18, 420, yd + 18) + T(428, yd + 22, 'E_{GAN}', { c: 'it', a: 'start' });
        s += up(376, yg2 + 15, 420, yg2 + 15) + T(428, yg2 + 19, 'E_{cyc}', { c: 'it', a: 'start' });
        return s;
      };
      const s = row(8, 'x_{n}', '', 'y_{n}', 'd_{Y}', 'g_{Y}', 'g_{X}', false) + FK.L(20, 140, 540, 140, 'dm ds') + row(150, 'y_{n}', '', 'x_{n}', 'd_{X}', 'g_{X}', 'g_{Y}', true);
      return FK.fig(560, 300, 'CycleGAN 목적 함수의 두 경로', s,
        R`CycleGAN의 두 경로. 위: 사진 $\mathbf x_n$을 $\mathbf g_Y$로 바꾼 결과는 판별기 $d_Y$가 진짜 그림 $\mathbf y_n$과 비교하고($E_{\text{GAN}}$), 동시에 $\mathbf g_X$로 되돌려 순환 오차($E_{\text{cyc}}$)를 잽니다. 아래: 그림 $\mathbf y_n$에서 출발해 역할을 바꾼 같은 구조입니다. 색을 칠한 생성기 두 개와 흰 판별기 두 개가 함께 학습됩니다.`);
    },
    // 17.2 slides 20–21: interpolation in latent space and attribute arithmetic
    m17Latent() {
      const rad = 2, za = [-Math.SQRT2, Math.SQRT2], zb = [Math.SQRT2, Math.SQRT2];
      const A = [2.6, 2.2], B = [2.6, 0.7], C = [0.5, 0.7], D = [0.5, 2.2], off = [[0.12, 0.1], [-0.14, 0.05], [0.03, -0.13]];
      const cl = (X, Y, p, open) => off.map(([dx, dy]) => dotc(X(p[0] + dx), Y(p[1] + dy), 2.2, open ? 'doto' : 'dotf')).join('') + dotc(X(p[0]), Y(p[1]), 4.5, open ? 'doto' : 'jt');
      return G2(560, 240, '잠재 공간의 보간과 벡터 산술', [
        { w: 280, h: 240, x: [-2.7, 2.7], y: [-0.35, 2.45], title: '보간: 직선과 구면', m: [24, 8, 10, 8], xt: [], yt: [], axes: false,
          extra: (X, Y) => {
            let s = MF.poly(X, Y, Array.from({ length: 121 }, (_, k) => { const t = Math.PI * (0.05 + 0.9 * k / 120); return [rad * Math.cos(t), rad * Math.sin(t)]; }), 'dm ds');
            s += MF.poly(X, Y, Array.from({ length: 61 }, (_, k) => { const t = Math.PI * (0.25 + 0.5 * k / 60); return [rad * Math.cos(t), rad * Math.sin(t)]; }), 'rx');
            s += FK.L(X(0), Y(0), X(za[0]), Y(za[1]), 'dm') + FK.L(X(0), Y(0), X(zb[0]), Y(zb[1]), 'dm') + MF.poly(X, Y, [za, zb], 'ld');
            s += FK.dot(X, Y, za[0], za[1]) + FK.dot(X, Y, zb[0], zb[1]) + dotc(X(0), Y(Math.SQRT2), 3.4, 'doto') + FK.dot(X, Y, 0, 2) + FK.C(X(0), Y(0), 2.4, 'jt');
            s += T(X(za[0]) - 8, Y(za[1]) + 4, 'z_{a}', { c: 'it', a: 'end' }) + T(X(zb[0]) + 8, Y(zb[1]) + 4, 'z_{b}', { c: 'it', a: 'start' }) + T(X(0) - 5, Y(0) + 4, 'O', { a: 'end', s: 11 })
              + T(X(0), Y(Math.SQRT2) + 18, '직선 중점: 노름 ×0.71', { c: 'lb', s: 11 }) + T(X(0), Y(2) - 8, '구면 보간', { c: 'rl', s: 11 })
              + T(X(2.05), Y(0.45), '‖z‖ ≈ √D', { a: 'start', s: 11 });
            return s;
          } },
        { w: 280, h: 240, ox: 280, x: [-0.5, 3.9], y: [0.05, 2.75], title: '벡터 산술: 안경 방향', m: [24, 8, 10, 8], xt: [], yt: [], axes: false,
          extra: (X, Y) => {
            let s = FK.L(X(B[0]), Y(B[1]), X(C[0]), Y(C[1]), 'dm ds') + FK.L(X(A[0]), Y(A[1]), X(D[0]), Y(D[1]), 'dm ds');
            s += FK.A(X(B[0]), Y(B[1]) - 7, X(A[0]), Y(A[1]) + 7, 'ld', 8) + FK.A(X(C[0]), Y(C[1]) - 7, X(D[0]), Y(D[1]) + 7, 'ld', 8);
            s += cl(X, Y, A) + cl(X, Y, B) + cl(X, Y, C) + cl(X, Y, D, true);
            s += T(X(A[0]), Y(A[1]) - 14, '안경 쓴 남자 (A)', { s: 11 }) + T(X(B[0]), Y(B[1]) + 22, '안경 없는 남자 (B)', { s: 11 })
              + T(X(C[0]), Y(C[1]) + 22, '안경 없는 여자 (C)', { s: 11 }) + T(X(D[0]), Y(D[1]) - 14, 'A − B + C', { c: 'rl', s: 11 })
              + T(X(2.7), Y(1.45), '안경', { c: 'lb', a: 'start', s: 11 }) + T(X(0.6), Y(1.45), '안경', { c: 'lb', a: 'start', s: 11 });
            return s;
          } },
      ], R`(왼쪽) 서로 직교하는 두 잠재 벡터 $\mathbf z_a,\mathbf z_b$를 잇는 직선 보간의 중점은 원점 쪽으로 들어가 노름이 $1/\sqrt2$배가 됩니다. 고차원 가우시안 표본은 반지름 $\sqrt D$인 껍질(점선) 근처에 모이므로, 껍질을 따라가는 구면 보간을 쓰기도 합니다. (오른쪽) 벡터 산술: 속성마다 세 표본(작은 점)의 평균(큰 점)을 내고 $A-B+C$를 생성하면 “안경 쓴 여자”(열린 점)가 나옵니다. $B\to A$와 $C\to(A-B+C)$는 같은 “안경” 방향입니다.`);
    },
    // 17.1c: face samples — each z ~ N(0, I) passed through one fixed drawing rule g(z) (a stand-in for a trained generator)
    m17Faces() {
      const r = MF.rng(1703), SK = [[0.97, 0.82, 0.7], [0.9, 0.7, 0.55], [0.7, 0.48, 0.34], [0.42, 0.28, 0.19]], HR = [[0.08, 0.07, 0.06], [0.28, 0.18, 0.1], [0.5, 0.34, 0.18], [0.78, 0.62, 0.38]];
      const pal = (P, t) => { const x = cl(t) * (P.length - 1), i = Math.min(P.length - 2, Math.floor(x)); return lerp(P[i], P[i + 1], x - i); };
      const g = (z) => face({ skin: pal(SK, sg(1.2 * z[0])), hair: pal(HR, sg(1.3 * z[1])), hl: sg(3 * z[2]), lip: sg(3 * z[2]), gl: sg(30 * (z[3] - 0.9)), sm: sg(1.5 * z[4]),
        bg: shade([0.82, 0.79, 0.74], 0.82 + 0.25 * sg(z[5])), shirt: lerp([0.22, 0.32, 0.52], [0.72, 0.36, 0.24], sg(1.5 * z[6])), cx: 0.5 + 0.02 * z[7], s: 1.24 + 0.04 * z[5] });
      let s = '';
      for (let k = 0; k < 8; k++) {
        const z = Array.from({ length: 8 }, () => MF.normal(r)), x = 40 + (k % 4) * 124, y = 10 + Math.floor(k / 4) * 134;
        s += photo(x, y, 3.2, grid(30, 30, g(z), 2)) + T(x + 48, y + 114, `g(z_{${k + 1}})`, { c: 'it', s: 12 });
      }
      return FK.fig(560, 270, '잠재 벡터 여덟 개에서 만든 얼굴 표본', s,
        R`표본 뽑기. $\mathbf z_1,\dots,\mathbf z_8\sim\N(\mathbf 0,\mathbf I)$를 하나씩 같은 생성기 $\mathbf g$에 넣으면 서로 다른 얼굴이 나옵니다. 피부색, 머리 길이와 색, 안경, 표정, 배경이 모두 $\mathbf z$의 성분에서 정해지고, 어느 얼굴도 훈련 자료에 그대로 있던 것이 아닙니다. (여기서는 훈련된 망 대신 $\mathbf z$를 얼굴 모양으로 바꾸는 간단한 그리기 규칙을 $\mathbf g$로 썼습니다. 실제 GAN의 얼굴 표본은 사진과 구별하기 어려울 만큼 정교합니다.)`);
    },
    // 17.2b: CycleGAN examples — painting → photograph and photograph → painting on two synthetic scenes
    m17Monet() {
      const nx = 46, ny = 30, c = 4;
      const row = (y, a, b, la, lb, gl, dir) => photo(40, y, c, a) + photo(336, y, c, b) + up(234, y + 60, 326, y + 60) + T(280, y + 50, gl, { c: 'it' })
        + T(280, y + 80, dir, { s: 10.5 }) + T(132, y + 138, la, { s: 11 }) + T(428, y + 138, lb, { s: 11 });
      const s = row(8, grid(nx, ny, painted(riverScene, nx, ny, 5), 1), grid(nx, ny, riverScene, 2), '진짜 그림 y (모네풍)', '합성 사진 g_{X}(y)', 'g_{X}', '그림 → 사진')
        + row(166, grid(nx, ny, harborScene, 2), grid(nx, ny, painted(harborScene, nx, ny, 9), 1), '진짜 사진 x', '합성 그림 g_{Y}(x)', 'g_{Y}', '사진 → 그림');
      return FK.fig(560, 316, 'CycleGAN의 양방향 변환: 그림에서 사진으로, 사진에서 그림으로', s,
        R`CycleGAN이 하는 일. 위: 모네풍 그림 $\mathbf y$를 $\mathbf g_X$가 사진처럼 바꿉니다(붓 자국이 매끈한 면으로, 보랏빛 그늘과 따뜻한 빛이 자연스러운 색으로). 아래: 항구 사진 $\mathbf x$를 $\mathbf g_Y$가 그림처럼 바꿉니다(짧은 붓질, 짙어진 채도, 보랏빛 그늘). 두 경우 모두 장면의 **내용**(물가, 나무, 집, 돛대, 물에 비친 그림자)은 그대로이고 **화풍**만 바뀝니다. 두 장면은 이 효과를 보이려고 간단한 규칙으로 합성한 것입니다.`);
    },
    // 17.2c: smooth latent interpolation — three rows, each g((1 − t) z_a + t z_b) for t = 0, 1/6, …, 1
    m17Interp() {
      const W = 62, H = 46, x0 = 45, base = { wall: [0.86, 0.8, 0.7], floor: [0.55, 0.4, 0.28], head: [0.45, 0.3, 0.2], sheet: [0.92, 0.9, 0.86], win: 0, wx: 0.6, lamp: 0, lx: 0.22, bx: 0.3, bw: 0.4, pic: 0 };
      const rows = [
        [{ lamp: 1, wall: [0.85, 0.74, 0.58] }, { win: 1, wall: [0.88, 0.88, 0.86] }],
        [{ bx: 0.1, bw: 0.4, sheet: [0.93, 0.5, 0.2], win: 0.8, wx: 0.62 }, { bx: 0.46, bw: 0.44, sheet: [0.9, 0.9, 0.88], win: 0.8, wx: 0.18, floor: [0.52, 0.52, 0.54], head: [0.3, 0.3, 0.32] }],
        [{ wall: [0.5, 0.4, 0.32], lamp: 0.7, floor: [0.36, 0.26, 0.18] }, { wall: [0.93, 0.91, 0.87], win: 0.9, wx: 0.62, pic: 1 }],
      ].map(([a, b]) => [Object.assign({}, base, a), Object.assign({}, base, b)]);
      let s = T(x0 + W / 2, 14, 't = 0', { s: 11 }) + T(x0 + 6 * (W + 6) + W / 2, 14, 't = 1', { s: 11 }) + FK.A(x0 + W + 10, 10, x0 + 6 * (W + 6) - 10, 10, 'dm', 6);
      rows.forEach(([za, zb], i) => {
        const y = 24 + i * 56;
        for (let k = 0; k < 7; k++) s += room(x0 + k * (W + 6), y, W, H, comb([za, zb], [1 - k / 6, k / 6]));
        s += T(x0 - 6, y + H / 2 + 4, 'z_{a}', { c: 'it', a: 'end' }) + T(x0 + 7 * (W + 6), y + H / 2 + 4, 'z_{b}', { c: 'it', a: 'start' });
      });
      return FK.fig(560, 196, '잠재 공간 보간: 침실 영상이 매끄럽게 바뀐다', s,
        R`잠재 공간 보간. 각 행은 두 잠재 벡터 $\mathbf z_a,\mathbf z_b$를 잇는 직선 위의 일곱 점 $\mathbf z(t)=(1-t)\mathbf z_a+t\mathbf z_b$에서 만든 침실 영상입니다. 첫 행에서는 창문이 서서히 생기며 빛이 램프에서 창으로 옮겨 가고, 둘째 행에서는 침대와 창의 위치·이불 색이, 셋째 행에서는 방의 밝기와 벽 그림이 조금씩 바뀝니다. 중간 영상도 모두 그럴듯한 방이라는 점이 잠재 공간이 의미에 따라 정리되었다는 증거입니다. (생성기 대신 단순한 그리기 규칙으로 흉내 냈습니다.)`);
    },
    // 17.2c: attribute arithmetic in latent space against the same arithmetic on pixels
    m17Arith() {
      const r = MF.rng(2117), SK = [[0.95, 0.8, 0.67], [0.86, 0.66, 0.5], [0.74, 0.54, 0.4]], HR = [[0.12, 0.09, 0.07], [0.32, 0.21, 0.12], [0.48, 0.32, 0.17]], SH = [[0.3, 0.4, 0.58], [0.55, 0.55, 0.52], [0.62, 0.34, 0.28]];
      const grp = (o, p) => [0, 1, 2].map((k) => Object.assign({}, FACE, { skin: SK[(k + o) % 3], hair: HR[(2 * k + o) % 3], shirt: SH[(k + 2 * o) % 3], cx: 0.5 + 0.14 * (r() - 0.5), cy: 0.1 * (r() - 0.5), s: 1.1 + 0.24 * r(), sm: r(), bg: shade([0.8, 0.79, 0.76], 0.85 + 0.25 * r()) }, p));
      const A = grp(0, { gl: 1 }), B = grp(1, { gl: 0 }), C = grp(2, { gl: 0, hl: 1, lip: 1 }), mean = (G) => comb(G, [1 / 3, 1 / 3, 1 / 3]);
      const mR = comb([mean(A), mean(B), mean(C)], [1, -1, 1]);
      const pmean = (G) => { const gs = G.map((p) => grid(16, 16, face(p), 3)); return gs[0].map((row, i) => row.map((_, j) => [0, 1, 2].map((n) => (gs[0][i][j][n] + gs[1][i][j][n] + gs[2][i][j][n]) / 3))); };
      const pA = pmean(A), pB = pmean(B), pC = pmean(C), ghost = pA.map((row, i) => row.map((c, j) => c.map((x, n) => x - pB[i][j][n] + pC[i][j][n])));
      const cols = [66, 166, 266], ops = [[142, '−'], [242, '+'], [334, '=']];
      let s = T(30, 72, '표본', { s: 11 }) + T(30, 172, '잠재 공간', { s: 11, c: 'em' }) + T(30, 264, '화소 공간', { s: 11, c: 'em' });
      [A, B, C].forEach((G, i) => {
        const x = cols[i];
        G.forEach((p, k) => { s += photo(x + 8, 8 + 40 * k, 1.8, grid(20, 20, face(p), 2), { q: 10 }); });
        s += FK.P(`M${x + 6},126v6h40v-6M${x + 26},132v6`, 'gd') + photo(x, 142, 2.36, grid(22, 22, face(mean(G)), 2), { q: 10 }) + photo(x, 234, 3.25, [pA, pB, pC][i], { q: 8 });
      });
      ops.forEach(([x, o]) => { s += T(x, 174, o, { s: 18, c: 'em' }) + T(x, 266, o, { s: 18, c: 'em' }); });
      [0, 1, 2].forEach((k) => { s += photo(350 + 58 * k, 142, 2.36, grid(22, 22, face(Object.assign({}, mR, { sm: [0.1, 0.5, 0.9][k], cx: 0.5 + [-0.03, 0, 0.03][k], bg: shade([0.8, 0.79, 0.76], [0.9, 1.05, 0.95][k]) })), 2), { q: 10 }); });
      s += photo(350, 234, 3.25, ghost, { q: 8 }) + T(414, 254, '같은 산술을 화소에 하면', { a: 'start', s: 11 }) + T(414, 272, '겹친 윤곽만 남는다', { a: 'start', s: 11 });
      ['A: 안경 쓴 남자', 'B: 안경 없는 남자', 'C: 안경 없는 여자'].forEach((t, i) => { s += T(cols[i] + 26, 210, t, { s: 10 }); });
      s += T(434, 210, 'A − B + C: 안경 쓴 여자', { s: 10.5, c: 'rl' });
      return FK.fig(560, 300, '잠재 공간의 벡터 산술과 화소 공간의 산술', s,
        R`벡터 산술. 위: 속성마다 표본 세 개(작은 얼굴)의 잠재 벡터를 평균하고(가운데 줄, 평균 벡터에서 만든 영상), $\bar{\mathbf z}_A-\bar{\mathbf z}_B+\bar{\mathbf z}_C$ 근처의 벡터 세 개로 영상을 만들면 “안경 쓴 여자”가 나옵니다. 아래: 같은 세 묶음의 **화소**를 평균해 같은 산술을 하면 위치와 크기가 다른 얼굴들의 윤곽이 겹친 흐릿한 영상이 될 뿐입니다. (얼굴은 잠재 벡터를 그림으로 바꾸는 간단한 규칙으로 그렸고, 아랫줄은 그 영상들의 화소값으로 실제로 계산한 결과입니다.)`);
    },
  });
})();
