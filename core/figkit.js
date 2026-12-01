/* 역학 그림 도구: 보, 지점, 하중 화살표, 치수선, 모멘트 화살표를 SVG 문자열로 만듭니다.
   분야의 figs.js가 window.SITE_FIGS에 그림을 등록할 때 씁니다. 색은 core/style.css의 .fig 클래스가 정합니다. */
(function () {
  const f1 = (v) => (Math.round(v * 10) / 10).toString();
  const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const HEAD = { ld: 'ldh', rx: 'rxh', dm: 'dmh', ax: 'axh', gd: 'axh', vl: 'vlh', th: 'axh' };

  function fig(w, h, label, body, cap) {
    return `<figure class="fig"><svg viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(label)}">${body}</svg>${cap ? `<figcaption>${cap}</figcaption>` : ''}</figure>`;
  }
  const L = (x1, y1, x2, y2, c = 'gd') => `<line class="${c}" x1="${f1(x1)}" y1="${f1(y1)}" x2="${f1(x2)}" y2="${f1(y2)}"/>`;
  function head(x1, y1, x2, y2, c, h) {
    const a = Math.atan2(y2 - y1, x2 - x1), w = h * 0.42;
    const bx = x2 - h * Math.cos(a), by = y2 - h * Math.sin(a);
    return `<path class="${HEAD[c] || 'ldh'}" d="M${f1(x2)},${f1(y2)}L${f1(bx - w * Math.sin(a))},${f1(by + w * Math.cos(a))}L${f1(bx + w * Math.sin(a))},${f1(by - w * Math.cos(a))}Z"/>`;
  }
  // arrow from (x1,y1) to (x2,y2), head at the end
  function A(x1, y1, x2, y2, c = 'ld', h = 9) {
    const a = Math.atan2(y2 - y1, x2 - x1);
    return L(x1, y1, x2 - (h * 0.6) * Math.cos(a), y2 - (h * 0.6) * Math.sin(a), c) + head(x1, y1, x2, y2, c, h);
  }
  const A2 = (x1, y1, x2, y2, c = 'dm', h = 7) => A((x1 + x2) / 2, (y1 + y2) / 2, x2, y2, c, h) + A((x1 + x2) / 2, (y1 + y2) / 2, x1, y1, c, h);
  // label text; "R_A" or "σ_{max}" puts the part after _ in a subscript (a bare subscript stops at a space or at | , ; : = ) ]).
  // Combining hats and dots (x̂, θ̇, ω̂) are drawn as separate accents centred over the letter: the label fonts
  // have no Greek, so a combining mark would otherwise land in a fallback font beside the letter.
  // g: glyph, w: advance (em; pinned with textLength when `fit`, since fonts disagree), up: raise above the baseline (em)
  const uc = String.fromCharCode;
  const ACC = {
    [uc(0x302)]: { g: uc(0x2c6), w: 0.34, fit: true, up: 0 }, // hat → spacing circumflex
    [uc(0x307)]: { g: '.', w: 0.27, fit: false, up: 0.6 }, // dot → a raised full stop (the spacing dot is a hairline in some fonts)
    [uc(0x308)]: { g: uc(0xa8), w: 0.34, fit: true, up: 0 }, // diaeresis
  };
  const wid = (ch) => /[ilj.,:;'|!]/.test(ch) ? 0.3 : /[mwMWωΩ]/.test(ch) ? 0.74 : /[A-Z]/.test(ch) ? 0.64 : /[ftr]/.test(ch) ? 0.38 : 0.54;
  function T(x, y, s, o = {}) {
    const cls = o.c ? ` class="${o.c}"` : '';
    const sz = o.s ? ` font-size="${o.s}"` : '';
    const fs = o.s || (/\bit\b/.test(o.c || '') ? 13 : 12);
    const str = String(s), re = /_(\{([^}]*)\}|[^\s_{|,;:=)\]]+)/g;
    let body = '', cur = 0, pdx = 0, last = 0, m;
    // emit text whose baseline sits `off` px below the label's baseline, at relative size k
    const out = (t, off, k, tl) => {
      if (!t) return;
      const a = (tl ? ` textLength="${f1(tl)}" lengthAdjust="spacingAndGlyphs"` : '') + (off !== cur ? ` dy="${f1(off - cur)}"` : '') + (pdx ? ` dx="${f1(pdx)}"` : '') + (k !== 1 ? ` font-size="${k}em"` : '');
      body += a ? `<tspan${a}>${esc(t)}</tspan>` : esc(t);
      cur = off; pdx = 0;
    };
    const run = (t, off, k) => {
      const em = fs * k;
      let buf = '';
      // precomposed letters (ŷ, ẑ, ṡ) are split too, since the italic font lacks most of them
      const chars = [...t].flatMap((c) => { const d = c.normalize('NFD'); return d.length === 2 && ACC[d[1]] && c.codePointAt(0) < 0x2000 ? [...d] : [c]; });
      for (const ch of chars) {
        if (!ACC[ch]) { buf += ch; continue; }
        const b = [...buf].pop() || ' ';
        out(buf, off, k); buf = '';
        const ac = ACC[ch], wb = wid(b) * em, wa = ac.w * em, up = (ac.up + (/[A-Zbdfhkltβδζθλξφψ]/.test(b) ? 0.2 : 0)) * em;
        pdx = -(wb + wa) / 2; out(ac.g, off - up, k, ac.fit ? wa : 0); pdx = (wb - wa) / 2;
      }
      out(buf, off, k);
    };
    while ((m = re.exec(str))) {
      run(str.slice(last, m.index), 0, 1);
      run(m[2] != null ? m[2] : m[1], 3, 0.78);
      last = re.lastIndex;
    }
    run(str.slice(last), 0, 1);
    return `<text x="${f1(x)}" y="${f1(y)}" text-anchor="${o.a || 'middle'}"${cls}${sz}>${body}</text>`;
  }
  const R = (x, y, w, h, c = 'bm') => `<rect class="${c}" x="${f1(x)}" y="${f1(y)}" width="${f1(w)}" height="${f1(h)}"/>`;
  const C = (cx, cy, r, c = 'sp') => `<circle class="${c}" cx="${f1(cx)}" cy="${f1(cy)}" r="${f1(r)}"/>`;
  const P = (d, c = 'gd') => `<path class="${c}" d="${d}"/>`;
  // hatched ground under y from x1 to x2
  function ground(x1, x2, y, down = true) {
    let s = L(x1, y, x2, y, 'gd');
    for (let x = x1 + 4; x <= x2; x += 8) s += down ? L(x, y, x - 6, y + 7, 'ht') : L(x, y, x + 6, y - 7, 'ht');
    return s;
  }
  // fixed wall: vertical line at x from y1 to y2, hatch on the side away from the member
  function wall(x, y1, y2, side = 'left') {
    let s = L(x, y1, x, y2, 'gd');
    const d = side === 'left' ? -7 : 7;
    for (let y = y1 + 4; y <= y2; y += 8) s += L(x, y, x + d, y + 6, 'ht');
    return s;
  }
  // pin support whose apex touches (x,y)
  function pin(x, y, s = 1) {
    const h = 16 * s, w = 11 * s;
    return P(`M${f1(x)},${f1(y)}L${f1(x - w)},${f1(y + h)}L${f1(x + w)},${f1(y + h)}Z`, 'sp') + C(x, y, 2.6 * s, 'jt') + ground(x - w - 5, x + w + 5, y + h);
  }
  // roller support whose top touches (x,y)
  function roller(x, y, s = 1) {
    const h = 12 * s, w = 10 * s, r = 3.4 * s;
    return P(`M${f1(x)},${f1(y)}L${f1(x - w)},${f1(y + h)}L${f1(x + w)},${f1(y + h)}Z`, 'sp') + C(x - w / 2, y + h + r, r, 'sp') + C(x + w / 2, y + h + r, r, 'sp') + ground(x - w - 5, x + w + 5, y + h + 2 * r);
  }
  // uniformly (h1 = h2) or linearly varying distributed load acting down on a beam top at y
  function dist(x1, x2, y, h1, h2 = h1, n = 0, c = 'ld') {
    const k = n || Math.max(3, Math.round((x2 - x1) / 22));
    let s = '';
    for (let i = 0; i <= k; i++) {
      const x = x1 + ((x2 - x1) * i) / k, h = h1 + ((h2 - h1) * i) / k;
      if (h > 5) s += A(x, y - h, x, y, c, 7);
    }
    return s + L(x1, y - h1, x2, y - h2, c);
  }
  // horizontal dimension line with end ticks, label above (or below with o.below)
  function dim(x1, x2, y, label, o = {}) {
    return L(x1, y - 5, x1, y + 5, 'dm') + L(x2, y - 5, x2, y + 5, 'dm') + A2(x1, y, x2, y, 'dm', 6) + (label ? T((x1 + x2) / 2, o.below ? y + 15 : y - 5, label, { c: o.c, s: o.s }) : '');
  }
  function dimv(x, y1, y2, label, o = {}) {
    return L(x - 5, y1, x + 5, y1, 'dm') + L(x - 5, y2, x + 5, y2, 'dm') + A2(x, y1, x, y2, 'dm', 6) + (label ? T(o.left ? x - 7 : x + 7, (y1 + y2) / 2 + 4, label, { a: o.left ? 'end' : 'start', c: o.c, s: o.s }) : '');
  }
  // circular arrow for a couple: centre, radius, start/end angles in degrees (math sense, y up), head at the end
  function mom(cx, cy, r, a0, a1, c = 'ld') {
    const pt = (a) => [cx + r * Math.cos((a * Math.PI) / 180), cy - r * Math.sin((a * Math.PI) / 180)];
    const [x0, y0] = pt(a0), [x1, y1] = pt(a1), [xb, yb] = pt(a1 - Math.sign(a1 - a0) * 12);
    const large = Math.abs(a1 - a0) > 180 ? 1 : 0, sweep = a1 > a0 ? 0 : 1;
    return `<path class="${c}" d="M${f1(x0)},${f1(y0)}A${f1(r)},${f1(r)} 0 ${large} ${sweep} ${f1(xb)},${f1(yb)}"/>` + head(xb, yb, x1, y1, c, 8);
  }
  // polyline of y = f(x) in plot coordinates: X = x0 + sx·x, Y = y0 − sy·f(x)
  function fn(x0, y0, sx, sy, f, a, b, n = 80) {
    let d = '';
    for (let k = 0; k <= n; k++) {
      const x = a + ((b - a) * k) / n, y = f(x);
      if (!isFinite(y)) continue;
      d += `${d ? 'L' : 'M'}${f1(x0 + sx * x)},${f1(y0 - sy * y)}`;
    }
    return d;
  }
  // filled area between y = f(x) and the axis, same mapping as fn
  function area(x0, y0, sx, sy, f, a, b, n = 80) {
    return `M${f1(x0 + sx * a)},${f1(y0)}` + fn(x0, y0, sx, sy, f, a, b, n).replace(/^M/, 'L') + `L${f1(x0 + sx * b)},${f1(y0)}Z`;
  }
  // ---- function graphs (moved from em/figs.js so every field can plot): G one panel, G2 several ----
  let UID = 0;
  // one graph panel. o: x:[a,b], y:[c,d], w,h (panel size), ox,oy (offset), m:[top,right,bottom,left],
  // xt/yt: [[value,label]], xl/yl: axis names, hg/vg: dashed guide values, c: curves [{f|pts, a, b, n, c}],
  // t: labels [[x,y,text,{a,c,s}]], extra(X,Y): raw svg in data coordinates, title: small caption above the panel
  function Gp(o) {
    const W = o.w || 560, H = o.h || 250, ox = o.ox || 0, oy = o.oy || 0;
    const [mt, mr, mb, ml] = o.m || [14, 18, 24, 34];
    const [xa, xb] = o.x, [ya, yb] = o.y;
    const X = (x) => ox + ml + ((x - xa) / (xb - xa)) * (W - ml - mr);
    const Y = (y) => oy + mt + ((yb - y) / (yb - ya)) * (H - mt - mb);
    const id = 'emg' + (++UID);
    const ax0 = o.ax0 != null ? o.ax0 : (ya <= 0 && yb >= 0 ? 0 : ya);
    const ay0 = o.ay0 != null ? o.ay0 : (xa <= 0 && xb >= 0 ? 0 : xa);
    let s = `<defs><clipPath id="${id}"><rect x="${f1(X(xa))}" y="${f1(Y(yb) - 3)}" width="${f1(X(xb) - X(xa))}" height="${f1(Y(ya) - Y(yb) + 6)}"/></clipPath></defs>`;
    (o.hg || []).forEach((v) => { s += L(X(xa), Y(v), X(xb), Y(v), 'dm ds'); });
    (o.vg || []).forEach((v) => { s += L(X(v), Y(ya), X(v), Y(yb), 'dm ds'); });
    if (o.axes !== false) s += L(X(xa), Y(ax0), X(xb), Y(ax0), 'ax') + (o.noY ? '' : L(X(ay0), Y(ya), X(ay0), Y(yb), 'ax'));
    (o.xt || []).forEach(([v, lab]) => { s += L(X(v), Y(ax0) - 3, X(v), Y(ax0) + 3, 'ax') + (lab !== '' ? T(X(v), Y(ax0) + 15, lab) : ''); });
    (o.yt || []).forEach(([v, lab]) => { s += L(X(ay0) - 3, Y(v), X(ay0) + 3, Y(v), 'ax') + (lab !== '' ? T(X(ay0) - 6, Y(v) + 4, lab, { a: 'end' }) : ''); });
    if (o.xl) s += T(X(xb) - 2, Y(ax0) - 7, o.xl, { a: 'end' });
    if (o.yl) s += T(X(ay0) + 6, Y(yb) + 9, o.yl, { a: 'start' });
    if (o.title) s += T(ox + W / 2, oy + 11, o.title, { c: 'em' });
    let g = '';
    (o.c || []).forEach((cv) => {
      let d = '';
      if (cv.pts) {
        let pen = false;
        cv.pts.forEach((p) => {
          if (!p) { pen = false; return; }
          d += (pen ? 'L' : 'M') + f1(X(p[0])) + ',' + f1(Y(p[1])); pen = true;
        });
      } else {
        const a = cv.a != null ? cv.a : xa, b = cv.b != null ? cv.b : xb, n = cv.n || 320;
        const lim = (yb - ya) * 1.5;
        let pen = false;
        for (let k = 0; k <= n; k++) {
          const x = a + ((b - a) * k) / n, y = cv.f(x);
          if (!isFinite(y) || y > yb + lim || y < ya - lim) { pen = false; continue; }
          d += (pen ? 'L' : 'M') + f1(X(x)) + ',' + f1(Y(y)); pen = true;
        }
      }
      g += `<path class="${cv.c || 'ld'}" d="${d}"/>`;
    });
    s += `<g clip-path="url(#${id})">${g}${o.inner ? o.inner(X, Y) : ''}</g>`;
    if (o.extra) s += o.extra(X, Y);
    (o.t || []).forEach(([x, y, str, opt]) => { s += T(X(x), Y(y), str, opt || {}); });
    return s;
  }
  const G = (o) => fig(o.w || 560, o.h || 250, o.label || '', Gp(o), o.cap);
  // several panels in one figure: G2(W, H, label, [panel options...], cap)
  const G2 = (W, H, label, ps, cap) => fig(W, H, label, ps.map(Gp).join(''), cap);
  // stems (spectra, sequences) and dots drawn in data coordinates inside extra/inner
  const stems = (X, Y, pts, c = 'ld') => pts.map(([x, y]) => L(X(x), Y(0), X(x), Y(y), c) + `<circle class="dotf" cx="${f1(X(x))}" cy="${f1(Y(y))}" r="2.6"/>`).join('');
  const dot = (X, Y, x, y, open) => `<circle class="${open ? 'doto' : 'dotf'}" cx="${f1(X(x))}" cy="${f1(Y(y))}" r="3"/>`;
  // wire-frame torus seen from above at a slant (k: sine of the view elevation), tube-centre radius R, tube radius r.
  // The loop around the hole (o.l1, on top) and one loop around the tube (o.l2, front right) are drawn bold and labelled.
  function torus(cx, cy, R, r, o = {}) {
    const k = o.k || 0.42, c = Math.sqrt(1 - k * k), TAU = 2 * Math.PI;
    const pt = (ph, ps) => { const w = R + r * Math.cos(ps); return [cx + w * Math.cos(ph), cy - (w * Math.sin(ph) * k + r * Math.sin(ps) * c)]; };
    const loop = (f, cls, n = 72) => `<path class="${cls}" d="M${Array.from({ length: n + 1 }, (_, i) => f((TAU * i) / n).map(f1).join(',')).join('L')}"/>`;
    let s = '';
    for (let i = 0; i < 12; i++) s += loop((t) => pt((TAU * i) / 12, t), 'dm', 36);
    s += loop((t) => pt(t, Math.PI), 'dm') + loop((t) => pt(t, 0), 'gd');
    s += loop((t) => pt(t, Math.PI / 2), 'rx') + loop((t) => pt(-Math.PI / 3, t), 'ld', 36);
    const p1 = pt(Math.PI, Math.PI / 2), p2 = pt(-Math.PI / 3, 0);
    if (o.l1) s += T(p1[0] - 6, p1[1] - 6, o.l1, { a: 'end', c: 'rl' });
    if (o.l2) s += T(p2[0] + 8, p2[1] + 12, o.l2, { a: 'start', c: 'lb' });
    return s;
  }
  // legend rows at a pixel position: [[line class, text], ...]
  const legend = (px, py, items) => items.map(([c, t], i) => L(px, py + i * 16 - 4, px + 20, py + i * 16 - 4, c) + T(px + 26, py + i * 16, t, { a: 'start' })).join('');
  window.FK = { fig, L, A, A2, T, R, C, P, ground, wall, pin, roller, dist, dim, dimv, mom, fn, area, f1, Gp, G, G2, stems, dot, legend, torus };
})();

/* 회로·논리 기호 (기초회로이론·기초전자회로·논리 설계): 좌표는 SVG px, 선은 .vl(잉크).
   FK.el(종류, x1, y1, x2, y2, 이름, o)는 두 점 사이에 소자를 놓고 나머지를 도선으로 채웁니다.
   이름은 수평 소자면 위, 수직 소자면 오른쪽에 붙고 o.side = -1이면 반대쪽입니다. */
(function () {
  const { L, T, P, C, f1 } = window.FK;
  const pl = (pts, c = 'vl') => `<path class="${c}" d="M${pts.map((p) => f1(p[0]) + ',' + f1(p[1])).join('L')}"/>`;
  const arc = (cx, cy, r, c) => `<circle class="${c}" cx="${f1(cx)}" cy="${f1(cy)}" r="${f1(r)}"/>`;
  // a frame along the segment: p(t, s) is t px along it from the midpoint and s px to the label side (up or right)
  function frame(x1, y1, x2, y2, side = 1) {
    const dx = x2 - x1, dy = y2 - y1, len = Math.hypot(dx, dy) || 1, ux = dx / len, uy = dy / len;
    let nx = uy, ny = -ux;
    if (ny > 0.5 || nx < -0.5) { nx = -nx; ny = -ny; }
    nx *= side; ny *= side;
    const mx = (x1 + x2) / 2, my = (y1 + y2) / 2;
    return { len, nx, ny, p: (t, s = 0) => [mx + ux * t + nx * s, my + uy * t + ny * s] };
  }
  function lab(F, off, s, cls) {
    if (s == null || s === '') return '';
    const [x, y] = F.p(0, off);
    const a = Math.abs(F.nx) > 0.5 ? (F.nx > 0 ? 'start' : 'end') : 'middle';
    return T(x, a === 'middle' ? (F.ny < 0 ? y : y + 10) : y + 4, s, { a, c: cls });
  }
  const plus = (x, y) => L(x - 3, y, x + 3, y, 'vl') + L(x, y - 3, x, y + 3, 'vl');
  const minus = (x, y) => L(x - 3, y, x + 3, y, 'vl');
  function arrowIn(F, t0, t1) { // arrow along the element inside a source
    const [ax, ay] = F.p(t0), [bx, by] = F.p(t1), [hx, hy] = F.p(t1 - 6);
    const w = 3.5, px = F.nx, py = F.ny; // the head spreads across the element
    return L(ax, ay, hx, hy, 'vl') + P(`M${f1(bx)},${f1(by)}L${f1(hx + px * w)},${f1(hy + py * w)}L${f1(hx - px * w)},${f1(hy - py * w)}Z`, 'vlh');
  }
  // two-terminal element. kinds: R C L V I ac vs cs bat D Z sw W
  // o.rev: + end / arrow / diode toward (x2,y2) instead of (x1,y1)→(x2,y2) defaults; o.vl: '+ v −' marks on the other side
  // o.closed: closed switch; o.c: class of the element body (e.g. 'ld' to highlight)
  function el(kind, x1, y1, x2, y2, name, o = {}) {
    const F = frame(x1, y1, x2, y2, o.side || 1), c = o.c || 'vl';
    const half = { R: 18, C: 4, L: 18, V: 14, I: 14, ac: 14, vs: 15, cs: 15, bat: 4, D: 8, Z: 15, sw: 13, W: 0 }[kind];
    const h = Math.min(half, F.len / 2);
    const s = (kind === 'W' ? '' : pl([[x1, y1], F.p(-h)]) + pl([F.p(h), [x2, y2]]));
    let b = '', wide = 8;
    const rv = o.rev ? -1 : 1;
    if (kind === 'W') b = L(x1, y1, x2, y2, c);
    else if (kind === 'R') {
      const pts = [F.p(-18)];
      for (let k = 0; k < 6; k++) pts.push(F.p(-15 + 6 * k, k % 2 ? -6 : 6));
      pts.push(F.p(18));
      b = pl(pts, c); wide = 9;
    } else if (kind === 'C') {
      b = pl([F.p(-4, -11), F.p(-4, 11)], c) + pl([F.p(4, -11), F.p(4, 11)], c); wide = 13;
    } else if (kind === 'L') {
      const pts = [];
      for (let k = 0; k < 4; k++) for (let i = 0; i <= 10; i++) { const ph = (Math.PI * i) / 10; pts.push(F.p(-18 + 9 * k + 4.5 - 4.5 * Math.cos(ph), 5 * Math.sin(ph))); }
      b = pl(pts, c); wide = 8;
    } else if (kind === 'V' || kind === 'I' || kind === 'ac') {
      const [cx, cy] = F.p(0);
      b = arc(cx, cy, 14, 'sp');
      if (kind === 'V') { const [ax, ay] = F.p(-7 * rv), [bx, by] = F.p(7 * rv); b += plus(ax, ay) + minus(bx, by); }
      else if (kind === 'I') b += arrowIn(F, -8 * rv, 8 * rv);
      else b += pl(Array.from({ length: 17 }, (_, i) => F.p(-8 + i, -5 * Math.sin((Math.PI * 2 * i) / 16))));
      wide = 17;
    } else if (kind === 'vs' || kind === 'cs') {
      b = P(`M${[F.p(-15), F.p(0, 15), F.p(15), F.p(0, -15)].map((q) => f1(q[0]) + ',' + f1(q[1])).join('L')}Z`, 'sp');
      if (kind === 'vs') { const [ax, ay] = F.p(-7 * rv), [bx, by] = F.p(7 * rv); b += plus(ax, ay) + minus(bx, by); }
      else b += arrowIn(F, -8 * rv, 8 * rv);
      wide = 17;
    } else if (kind === 'bat') {
      b = pl([F.p(-4 * rv, -12), F.p(-4 * rv, 12)], c) + pl([F.p(4 * rv, -6), F.p(4 * rv, 6)], c); wide = 14;
    } else if (kind === 'D') {
      const a = -8 * rv, k = 8 * rv;
      b = P(`M${[F.p(a, -8), F.p(a, 8), F.p(k, 0)].map((q) => f1(q[0]) + ',' + f1(q[1])).join('L')}Z`, 'vlh') + pl([F.p(k, -8), F.p(k, 8)], c); wide = 10;
    } else if (kind === 'Z') {
      const q = [F.p(-15, -6), F.p(15, -6), F.p(15, 6), F.p(-15, 6)];
      b = P(`M${q.map((r) => f1(r[0]) + ',' + f1(r[1])).join('L')}Z`, 'sp'); wide = 9;
    } else if (kind === 'sw') {
      const [ax, ay] = F.p(-13), [bx, by] = F.p(13);
      b = arc(ax, ay, 2.2, 'jt') + arc(bx, by, 2.2, 'jt') + pl([F.p(-11), o.closed ? F.p(12) : F.p(11, 10)], c); wide = 13;
    }
    let out = s + b + lab(F, wide + 3, name, o.nc);
    if (o.vl != null) {
      const [ax, ay] = F.p(-h - 2 - (o.vlr ? -2 * h - 4 : 0), -wide - 6), [bx, by] = F.p(h + 2 + (o.vlr ? -2 * h - 4 : 0), -wide - 6);
      out += plus(ax, ay) + minus(bx, by) + lab(frame(x1, y1, x2, y2, -(o.side || 1)), wide + 3, o.vl, 'lb');
    }
    return out;
  }
  const wire = (...xy) => { const pts = []; for (let i = 0; i + 1 < xy.length; i += 2) pts.push([xy[i], xy[i + 1]]); return pl(pts); };
  const nd = (x, y) => arc(x, y, 2.6, 'vlh');
  const term = (x, y, name, a = 'end') => arc(x, y, 3, 'sp') + (name ? T(a === 'end' ? x - 6 : x + 6, y + 4, name, { a }) : '');
  const gnd = (x, y) => L(x, y, x, y + 8, 'vl') + L(x - 10, y + 8, x + 10, y + 8, 'vl') + L(x - 6, y + 12, x + 6, y + 12, 'vl') + L(x - 2, y + 16, x + 2, y + 16, 'vl');
  const rail = (x1, x2, y, name) => L(x1, y, x2, y, 'th') + (name ? T(x2 + 6, y + 4, name, { a: 'start' }) : '');
  // current arrowhead on a wire at (x,y) pointing r/l/u/d, label beside it
  function iar(x, y, dir, name, o = {}) {
    const d = { r: [1, 0], l: [-1, 0], u: [0, -1], d: [0, 1] }[dir], w = 4;
    const tip = [x + d[0] * 5, y + d[1] * 5], base = [x - d[0] * 5, y - d[1] * 5];
    const hd = P(`M${f1(tip[0])},${f1(tip[1])}L${f1(base[0] - d[1] * w)},${f1(base[1] + d[0] * w)}L${f1(base[0] + d[1] * w)},${f1(base[1] - d[0] * w)}Z`, 'ldh');
    if (!name) return hd;
    const s = o.side || 1;
    return hd + (d[1] === 0 ? T(x, y - 8 * s + (s < 0 ? 10 : 0), name, { c: 'lb' }) : T(x + 8 * s, y + 4, name, { a: s > 0 ? 'start' : 'end', c: 'lb' }));
  }
  // transistors: (x,y) is the base/gate terminal; the device faces right (o.flip: left).
  // npn: C (x+30,y-30), E (x+30,y+30); pnp: E on top, C below. nmos: D (x+30,y-30), S (x+30,y+30); pmos: S on top, D below
  function bjt(x, y, o = {}) {
    const k = o.flip ? -1 : 1, X = (d) => x + k * d;
    let s = L(x, y, X(16), y, 'vl') + L(X(16), y - 13, X(16), y + 13, 'th');
    s += pl([[X(16), y - 6], [X(30), y - 16], [X(30), y - 30]]) + pl([[X(16), y + 6], [X(30), y + 16], [X(30), y + 30]]);
    // emitter arrow: npn points out of the base on the lower leg, pnp points in on the upper leg
    const [ex, ey, sx, sy] = o.pnp ? [X(16), y - 6, X(30), y - 16] : [X(30), y + 16, X(16), y + 6];
    const a = Math.atan2(ey - sy, ex - sx), hx = ex - 7 * Math.cos(a), hy = ey - 7 * Math.sin(a);
    s += P(`M${f1(ex)},${f1(ey)}L${f1(hx - 3.5 * Math.sin(a))},${f1(hy + 3.5 * Math.cos(a))}L${f1(hx + 3.5 * Math.sin(a))},${f1(hy - 3.5 * Math.cos(a))}Z`, 'vlh');
    if (o.name) s += T(X(36), y + 4, o.name, { a: k > 0 ? 'start' : 'end', c: 'it' });
    return s;
  }
  function mos(x, y, o = {}) {
    const k = o.flip ? -1 : 1, X = (d) => x + k * d;
    let s = o.pmos ? L(x, y, X(8), y, 'vl') + arc(X(11), y, 3, 'sp') : L(x, y, X(14), y, 'vl');
    s += L(X(14), y - 12, X(14), y + 12, 'vl') + L(X(19), y - 15, X(19), y + 15, 'th');
    s += pl([[X(19), y - 10], [X(30), y - 10], [X(30), y - 30]]) + pl([[X(19), y + 10], [X(30), y + 10], [X(30), y + 30]]);
    if (o.name) s += T(X(36), y + 4, o.name, { a: k > 0 ? 'start' : 'end', c: 'it' });
    return s;
  }
  // op amp: inputs at (x-10, y∓15) (− on top unless o.swap), output at (x+70, y)
  function opamp(x, y, o = {}) {
    const top = o.swap ? plus : minus, bot = o.swap ? minus : plus;
    return P(`M${f1(x)},${f1(y - 30)}L${f1(x + 60)},${f1(y)}L${f1(x)},${f1(y + 30)}Z`, 'sp') +
      L(x - 10, y - 15, x, y - 15, 'vl') + L(x - 10, y + 15, x, y + 15, 'vl') + L(x + 60, y, x + 70, y, 'vl') +
      top(x + 8, y - 15) + bot(x + 8, y + 15) + (o.name ? T(x + 22, y + 4, o.name, { a: 'middle', c: 'it' }) : '');
  }
  // logic gates, inputs on the left at x, output at (x+60, y). kinds: AND OR NAND NOR XOR XNOR NOT BUF; o.n inputs (default 2),
  // input i at (x, y + (i − (n−1)/2)·o.sp) with o.sp = 14; o.ins / o.out: pin names; o.name: text under the gate
  function gate(kind, x, y, o = {}) {
    const K = kind.toUpperCase(), one = K === 'NOT' || K === 'BUF', n = one ? 1 : o.n || 2, sp = o.sp || 14;
    const h = Math.max(15, ((n - 1) * sp) / 2 + 8), bub = /^(NAND|NOR|NOT|XNOR)$/.test(K);
    const ys = Array.from({ length: n }, (_, i) => y + (i - (n - 1) / 2) * sp);
    let body = '', right, backX = () => x + 10;
    if (one) { body = P(`M${f1(x + 12)},${f1(y - 14)}L${f1(x + 40)},${f1(y)}L${f1(x + 12)},${f1(y + 14)}Z`, 'sp'); right = 40; backX = () => x + 12; }
    else if (/AND/.test(K)) { body = P(`M${f1(x + 10)},${f1(y - h)}L${f1(x + 26)},${f1(y - h)}A19,${f1(h)} 0 0 1 ${f1(x + 26)},${f1(y + h)}L${f1(x + 10)},${f1(y + h)}Z`, 'sp'); right = 45; }
    else {
      const b0 = /X/.test(K) ? 14 : 9;
      const back = (yy) => { const t = (1 - (yy - y) / h) / 2; return x + b0 + 16 * t * (1 - t); };
      backX = back;
      body = P(`M${f1(x + b0)},${f1(y - h)}Q${f1(x + b0 + 18)},${f1(y - h)} ${f1(x + 47)},${f1(y)}Q${f1(x + b0 + 18)},${f1(y + h)} ${f1(x + b0)},${f1(y + h)}Q${f1(x + b0 + 8)},${f1(y)} ${f1(x + b0)},${f1(y - h)}Z`, 'sp');
      if (/X/.test(K)) body += P(`M${f1(x + b0 - 5)},${f1(y + h)}Q${f1(x + b0 + 3)},${f1(y)} ${f1(x + b0 - 5)},${f1(y - h)}`, 'vl');
      right = 47;
    }
    let s = ys.map((yy) => L(x, yy, /X/.test(K) && !one ? Math.min(backX(yy), x + 9) : backX(yy), yy, 'vl')).join('') + body;
    if (bub) { s += arc(x + right + 3.5, y, 3.5, 'sp'); right += 7; }
    s += L(x + right, y, x + 60, y, 'vl');
    (o.ins || []).slice(0, n).forEach((t, i) => { if (t) s += T(x - 4, ys[i] + 4, t, { a: 'end' }); });
    if (o.out) s += T(x + 64, y + 4, o.out, { a: 'start' });
    if (o.name) s += T(x + 28, y + h + 14, o.name, { c: 'em' });
    return s;
  }
  // a block (flip-flop, register, adder, mux): pins = [[side 'l'|'r'|'t'|'b', offset px from the top/left corner, name, outside name]];
  // a pin's stub is 10 px; a name with a leading '>' gets the clock triangle. o.mux: trapezoid (right side 12 px shorter at each end)
  function box(x, y, w, h, name, pins = [], o = {}) {
    let s = o.mux ? P(`M${f1(x)},${f1(y)}L${f1(x + w)},${f1(y + 12)}L${f1(x + w)},${f1(y + h - 12)}L${f1(x)},${f1(y + h)}Z`, 'sp') : `<rect class="sp" x="${f1(x)}" y="${f1(y)}" width="${f1(w)}" height="${f1(h)}"/>`;
    if (name) s += T(x + w / 2, y + (o.top ? 14 : h / 2 + 4), name, { c: 'em' });
    pins.forEach(([side, at, pn, outn]) => {
      const clk = /^>/.test(pn || ''), nm = (pn || '').replace(/^>/, '');
      if (side === 'l') { s += L(x - 10, y + at, x, y + at, 'vl') + (nm ? T(x + (clk ? 11 : 4), y + at + 4, nm, { a: 'start' }) : '') + (outn ? T(x - 13, y + at + 4, outn, { a: 'end' }) : '');
        if (clk) s += pl([[x, y + at - 5], [x + 7, y + at], [x, y + at + 5]]); }
      if (side === 'r') s += L(x + w, y + at, x + w + 10, y + at, 'vl') + (nm ? T(x + w - 4, y + at + 4, nm, { a: 'end' }) : '') + (outn ? T(x + w + 13, y + at + 4, outn, { a: 'start' }) : '');
      if (side === 't') s += L(x + at, y - 10, x + at, y, 'vl') + (nm ? T(x + at, y + 13, nm) : '') + (outn ? T(x + at, y - 13, outn) : '');
      if (side === 'b') s += L(x + at, y + h, x + at, y + h + 10, 'vl') + (nm ? T(x + at, y + h - 5, nm) : '') + (outn ? T(x + at, y + h + 22, outn) : '');
    });
    return s;
  }
  // timing waveform from (x, y) (y = the high level), one character per step of w px, height h:
  // 0 1 low/high, z middle, x unknown, = a new bus value (text from o.vals in order), . continue the previous step
  function wave(x, y, w, h, str, o = {}) {
    const lo = y + h, mid = y + h / 2, vals = (o.vals || []).slice();
    let s = o.name ? T(x - 8, mid + 4, o.name, { a: 'end' }) : '', prev = null, lvl = null;
    const seg = (x0, x1, ch) => {
      if (ch === '0' || ch === '1' || ch === 'z') { const yy = ch === '1' ? y : ch === '0' ? lo : mid; s += L(x0, yy, x1, yy, ch === 'z' ? 'dm' : o.c || 'vl'); return yy; }
      s += L(x0 + 2, y, x1, y, 'vl') + L(x0 + 2, lo, x1, lo, 'vl');
      if (ch === 'x') s += P(`M${f1(x0 + 2)},${f1(y)}L${f1(x1)},${f1(y)}L${f1(x1)},${f1(lo)}L${f1(x0 + 2)},${f1(lo)}Z`, 'fl2');
      return null;
    };
    const runs = [];
    [...str].forEach((ch, i) => { if (ch === '.' && runs.length) runs[runs.length - 1].n++; else runs.push({ ch: ch === '.' ? '0' : ch, i, n: 1 }); });
    runs.forEach((r) => {
      const x0 = x + r.i * w, x1 = x0 + r.n * w, bus = r.ch === '=' || r.ch === 'x';
      if (prev != null) {
        if (bus || prev === '=' || prev === 'x') s += L(x0 - 2, y, x0 + 2, lo, 'vl') + L(x0 - 2, lo, x0 + 2, y, 'vl');
        else if (lvl != null) s += L(x0, lvl, x0, r.ch === '1' ? y : r.ch === '0' ? lo : mid, 'vl');
      }
      lvl = seg(x0, x1, r.ch);
      if (r.ch === '=') { const v = vals.shift(); if (v != null) s += T((x0 + x1) / 2, mid + 4, v); }
      prev = r.ch;
    });
    return s;
  }
  // a clock of n periods (period 2w) starting high (o.low: starting low)
  const clk = (x, y, w, h, n, o = {}) => wave(x, y, w, h, (o.low ? '01' : '10').repeat(n), o);
  Object.assign(window.FK, { el, wire, nd, term, gnd, rail, iar, bjt, mos, opamp, gate, box, wave, clk, pl });
})();
