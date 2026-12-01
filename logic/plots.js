/* 논리 설계 단원 표지: 각 단원을 대표하는 선 그림 (그리는 틀은 core/plots.js) */
// ── 01
(function () {
  const { frame } = window.EMPlots.util;
  window.EMPlots.add({
    // 01 — design flow: slanted slabs stacked from system level (top) to layout (bottom); the logic level is highlighted
    lg01(ctx, w, h, c) {
      const asp = w / h, T = frame(w, h, -1.25 * asp, 1.25 * asp, -1.25, 1.25);
      const a = Math.min(0.82 * asp, 1.7), d = 0.13, s = 0.25, n = 6;
      const poly = (pts) => { ctx.beginPath(); pts.forEach(([x, y], i) => (i ? ctx.lineTo(T.X(x), T.Y(y)) : ctx.moveTo(T.X(x), T.Y(y)))); ctx.closePath(); ctx.stroke(); };
      const seg = (x1, y1, x2, y2) => { ctx.beginPath(); ctx.moveTo(T.X(x1), T.Y(y1)); ctx.lineTo(T.X(x2), T.Y(y2)); ctx.stroke(); };
      for (let k = 0; k < n; k++) {
        const y = 0.9 - k * 0.36;
        // inner texture: more lines on the more concrete (lower) layers
        ctx.strokeStyle = c.faint; ctx.lineWidth = 1;
        const m = 2 * k;
        for (let j = 1; j <= m; j++) { const u = -a + (2 * a * j) / (m + 1); seg(u + s * 0.8, y + d * 0.8, u - s * 0.8, y - d * 0.8); }
        if (k < n - 1) { seg(-a - s, y - d, -a - s, y - 0.36 - d); seg(a + s, y + d, a + s, y - 0.36 + d); }
        const hi = k === 2;
        ctx.strokeStyle = hi ? c.b : c.a; ctx.lineWidth = hi ? 1.9 : 1.1;
        poly([[-a + s, y + d], [a + s, y + d], [a - s, y - d], [-a - s, y - d]]);
      }
    },
  });
})();
// ── 02
(function () {
  const { frame, curve } = window.EMPlots.util;
  window.EMPlots.add({
    // 02 — gate delay: one driver charging ever larger loads, v = 1 − e^(−t/τ); each crosses the 50 % line at τ ln 2
    lg02(ctx, w, h, c) {
      const asp = w / h, X = 1.6 + 2.2 * asp, T = frame(w, h, -0.12 * X / 3, X, -0.1, 1.14);
      ctx.strokeStyle = c.faint; ctx.lineWidth = 1;
      curve(ctx, () => 0, 0, X, 2, T); curve(ctx, () => 1, 0, X, 2, T); curve(ctx, () => 0.5, 0, X, 2, T);
      for (let k = 0; k < 9; k++) {
        const tau = 0.22 * Math.pow(1.42, k), t50 = tau * Math.LN2;
        ctx.strokeStyle = c.faint; ctx.lineWidth = 1;
        curve(ctx, () => 0.5, t50, t50, 1, T);
        ctx.beginPath(); ctx.moveTo(T.X(t50), T.Y(0.46)); ctx.lineTo(T.X(t50), T.Y(0.54)); ctx.stroke();
        const hi = k === 4;
        ctx.strokeStyle = hi ? c.b : c.a; ctx.lineWidth = hi ? 1.9 : 1.1;
        curve(ctx, (t) => 1 - Math.exp(-t / tau), 0, X, 240, T);
      }
    },
  });
})();
// ── 03
(function () {
  const { frame } = window.EMPlots.util;
  window.EMPlots.add({
    // 03 — the Boolean 4-cube {0,1}^4 projected along four directions 45° apart; edges join inputs differing in one bit,
    // and the 3-cube x4 = 1 (eight minterms sharing one literal) is highlighted
    lg03(ctx, w, h, c) {
      const asp = w / h, T = frame(w, h, -1.3 * asp, 1.3 * asp, -1.3, 1.3);
      const dirs = [0, 1, 2, 3].map((k) => [Math.cos((k * Math.PI) / 4 + 0.2), Math.sin((k * Math.PI) / 4 + 0.2)]);
      const r = 0.47, P = (v) => { let x = 0, y = 0; for (let k = 0; k < 4; k++) { const b = (v >> k) & 1; x += (b - 0.5) * dirs[k][0] * r * 2; y += (b - 0.5) * dirs[k][1] * r * 2; } return [x, y]; };
      const edges = [];
      for (let v = 0; v < 16; v++) for (let k = 0; k < 4; k++) { const u = v ^ (1 << k); if (u > v) edges.push([v, u]); }
      const draw = ([v, u]) => { const p = P(v), q = P(u); ctx.beginPath(); ctx.moveTo(T.X(p[0]), T.Y(p[1])); ctx.lineTo(T.X(q[0]), T.Y(q[1])); ctx.stroke(); };
      const inCell = ([v, u]) => (v & 8) && (u & 8);
      ctx.strokeStyle = c.a; ctx.lineWidth = 1.1; edges.filter((e) => !inCell(e)).forEach(draw);
      ctx.strokeStyle = c.b; ctx.lineWidth = 1.9; edges.filter(inCell).forEach(draw);
    },
  });
})();
// ── 04
(function () {
  const { frame } = window.EMPlots.util;
  window.EMPlots.add({
    // 04 — two-level logic as a union of product terms: each term is a box anchored at the origin, and their OR is the staircase
    lg04(ctx, w, h, c) {
      const asp = w / h, X = 1.25 * asp, T = frame(w, h, -0.12, X + 0.12, -0.1, 1.12), n = 8;
      const xs = Array.from({ length: n }, (_, i) => (X * (i + 1)) / n), ys = Array.from({ length: n }, (_, i) => 1 - 0.86 * Math.pow(i / (n - 1), 1.5));
      const pl = (pts) => { ctx.beginPath(); pts.forEach(([x, y], i) => (i ? ctx.lineTo(T.X(x), T.Y(y)) : ctx.moveTo(T.X(x), T.Y(y)))); ctx.stroke(); };
      ctx.strokeStyle = c.faint; ctx.lineWidth = 1; pl([[0, 1.08], [0, 0], [X + 0.08, 0]]);
      ctx.strokeStyle = c.a; ctx.lineWidth = 1.1;
      for (let i = 0; i < n; i++) pl([[0, ys[i]], [xs[i], ys[i]], [xs[i], 0]]);
      const st = [[0, ys[0]]];
      for (let i = 0; i < n; i++) { st.push([xs[i], ys[i]]); st.push([xs[i], i + 1 < n ? ys[i + 1] : 0]); }
      ctx.strokeStyle = c.b; ctx.lineWidth = 1.9; pl(st);
    },
  });
})();
// ── 05
(function () {
  const { frame } = window.EMPlots.util;
  window.EMPlots.add({
    // 05 — a 4×4 Karnaugh map: wrap-around groups as rounded outlines, the four-corner group B'D' highlighted
    lg05(ctx, w, h, c) {
      const asp = w / h, T = frame(w, h, 2 - 2.9 * asp, 2 + 2.9 * asp, -0.9, 4.9);
      // cell (i, j): row i from the top, column j; x in [j, j+1], y in [3-i, 4-i]
      const box = (j0, j1, i0, i1, ins, op = {}) => {
        const e = 0.45, r = 0.22;
        const x0 = op.l ? j0 - e : j0 + ins, x1 = op.r ? j1 + 1 + e : j1 + 1 - ins;
        const yT = op.t ? 4 - i0 + e : 4 - i0 - ins, yB = op.b ? 3 - i1 - e : 3 - i1 + ins;
        const P = [[x0, yT], [x1, yT], [x1, yB], [x0, yB]], open = [op.t, op.r, op.b, op.l];
        const dir = [[1, 0], [0, -1], [-1, 0], [0, 1]];
        ctx.beginPath();
        const k0 = open.some(Boolean) ? (open.lastIndexOf(true) + 1) % 4 : 0;
        for (let q = 0; q < 4; q++) {
          const s = (k0 + q) % 4;
          if (open[s]) break;
          const a = P[s], b = P[(s + 1) % 4], [dx, dy] = dir[s];
          if (q === 0) { const st = open[(s + 3) % 4] ? a : [a[0] + dx * r, a[1] + dy * r]; ctx.moveTo(T.X(st[0]), T.Y(st[1])); }
          if (open[(s + 1) % 4]) ctx.lineTo(T.X(b[0]), T.Y(b[1]));
          else { const [nx, ny] = dir[(s + 1) % 4]; ctx.lineTo(T.X(b[0] - dx * r), T.Y(b[1] - dy * r)); ctx.quadraticCurveTo(T.X(b[0]), T.Y(b[1]), T.X(b[0] + nx * r), T.Y(b[1] + ny * r)); }
        }
        ctx.stroke();
      };
      ctx.strokeStyle = c.faint; ctx.lineWidth = 1;
      for (let k = 0; k <= 4; k++) {
        ctx.beginPath(); ctx.moveTo(T.X(k), T.Y(0)); ctx.lineTo(T.X(k), T.Y(4)); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(T.X(0), T.Y(k)); ctx.lineTo(T.X(4), T.Y(k)); ctx.stroke();
      }
      ctx.strokeStyle = c.a; ctx.lineWidth = 1.1;
      box(1, 2, 1, 2, 0.12);                                    // centre 2×2 (BD)
      box(0, 3, 1, 1, 0.24);                                    // a full row
      box(0, 0, 0, 1, 0.17);                                    // a vertical pair
      box(3, 3, 0, 0, 0.16, { t: true }); box(3, 3, 3, 3, 0.16, { b: true });  // wrap top–bottom
      box(0, 0, 2, 2, 0.1, { l: true }); box(3, 3, 2, 2, 0.1, { r: true });    // wrap left–right
      box(1, 2, 3, 3, 0.2, { b: true }); box(1, 2, 0, 0, 0.28, { t: true });   // two columns wrapping vertically
      ctx.strokeStyle = c.b; ctx.lineWidth = 1.9;               // the four corners
      box(0, 0, 0, 0, 0.3, { l: true, t: true }); box(3, 3, 0, 0, 0.3, { r: true, t: true });
      box(0, 0, 3, 3, 0.3, { l: true, b: true }); box(3, 3, 3, 3, 0.3, { r: true, b: true });
    },
  });
})();
// ── 06
(function () {
  const { frame } = window.EMPlots.util;
  window.EMPlots.add({
    // 06 — the 4-cube (tesseract): vertices are minterms, edges join minterms one bit apart; one square face (a 4-cell implicant) highlighted
    lg06(ctx, w, h, c) {
      const asp = w / h, T = frame(w, h, -1.32 * asp, 1.32 * asp, -1.32, 1.32);
      const ay = 0.62, ax = 0.38, cy = Math.cos(ay), sy = Math.sin(ay), cx = Math.cos(ax), sx = Math.sin(ax);
      const P = (m) => {
        const k = m & 8 ? 0.48 : 1, x = ((m >> 2 & 1) - 0.5) * 1.5 * k, y = ((m >> 1 & 1) - 0.5) * 1.5 * k, z = ((m & 1) - 0.5) * 1.5 * k;
        const x1 = x * cy + z * sy, z1 = -x * sy + z * cy, y1 = y * cx - z1 * sx;
        return [x1, y1];
      };
      const seg = (a, b) => { const p = P(a), q = P(b); ctx.beginPath(); ctx.moveTo(T.X(p[0]), T.Y(p[1])); ctx.lineTo(T.X(q[0]), T.Y(q[1])); ctx.stroke(); };
      const face = [0, 4, 6, 2]; // bits a,b vary with c = d = 0 (outer cube): the square 0--0 in this vertex order
      const onFace = (a, b) => face.includes(a) && face.includes(b);
      for (let a = 0; a < 16; a++) for (let bit = 1; bit < 16; bit <<= 1) {
        const b = a ^ bit;
        if (b < a || onFace(a, b)) continue;
        const inner = (a & 8) && (b & 8), link = bit === 8;
        ctx.strokeStyle = link ? c.faint : c.a; ctx.lineWidth = link ? 1 : inner ? 0.9 : 1.1;
        seg(a, b);
      }
      ctx.strokeStyle = c.b; ctx.lineWidth = 1.9;
      ctx.beginPath(); face.forEach((m, i) => { const p = P(m); i ? ctx.lineTo(T.X(p[0]), T.Y(p[1])) : ctx.moveTo(T.X(p[0]), T.Y(p[1])); }); ctx.closePath(); ctx.stroke();
      ctx.strokeStyle = c.a; ctx.lineWidth = 1.1;
      for (let m = 0; m < 16; m++) { const p = P(m); ctx.beginPath(); ctx.arc(T.X(p[0]), T.Y(p[1]), m & 8 ? 1.6 : 2.2, 0, 2 * Math.PI); ctx.stroke(); }
    },
  });
})();
// ── 07
(function () {
  const { frame } = window.EMPlots.util;
  window.EMPlots.add({
    // 07 — a NAND-NAND network drawn as NANDs feeding an OR with bubbled inputs; one bubble pair (one wire) highlighted
    lg07(ctx, w, h, c) {
      const asp = w / h, T = frame(w, h, 3.25 - 4.3 * asp, 3.25 + 4.3 * asp, -4.3, 4.3);
      const U = T.X(1) - T.X(0); // px per unit (same in x and y)
      const ln = (pts) => { ctx.beginPath(); pts.forEach(([x, y], i) => (i ? ctx.lineTo(T.X(x), T.Y(y)) : ctx.moveTo(T.X(x), T.Y(y)))); ctx.stroke(); };
      const bub = (x, y, r = 0.17) => { ctx.beginPath(); ctx.arc(T.X(x), T.Y(y), r * U, 0, 2 * Math.PI); ctx.stroke(); };
      const nand = (x, y) => { // body from x to x+1.6, half-height 0.6, output bubble
        ctx.beginPath(); ctx.moveTo(T.X(x + 1), T.Y(y + 0.6)); ctx.lineTo(T.X(x), T.Y(y + 0.6)); ctx.lineTo(T.X(x), T.Y(y - 0.6)); ctx.lineTo(T.X(x + 1), T.Y(y - 0.6));
        ctx.arc(T.X(x + 1), T.Y(y), 0.6 * U, Math.PI / 2, -Math.PI / 2, true); ctx.stroke();
        bub(x + 1.77, y);
        ln([[x - 0.8, y + 0.3], [x, y + 0.3]]); ln([[x - 0.8, y - 0.3], [x, y - 0.3]]);
      };
      const ys = [2.2, 0, -2.2], gx = 0, ox = 4.4, oy = 0;
      const inY = (k) => oy + (1 - k) * 0.42;
      const back = (y) => ox + 0.35 * (1 - ((y - oy) / 0.95) ** 2);
      ys.forEach((y, k) => {
        const hot = k === 0;
        ctx.strokeStyle = c.a; ctx.lineWidth = 1.1; nand(gx, y);
        ctx.strokeStyle = hot ? c.b : c.a; ctx.lineWidth = hot ? 1.9 : 1.1;
        if (hot) bub(gx + 1.77, y);
        const xb = back(inY(k)) - 0.17;
        ln([[gx + 1.94, y], [3.2 + 0.2 * k, y], [3.2 + 0.2 * k, inY(k)], [xb - 0.17, inY(k)]]);
        bub(xb, inY(k));
      });
      ctx.strokeStyle = c.a; ctx.lineWidth = 1.1;
      // OR body: concave back, two convex fronts meeting at the tip
      ctx.beginPath(); ctx.moveTo(T.X(ox), T.Y(oy + 0.95));
      ctx.quadraticCurveTo(T.X(ox + 0.6), T.Y(oy), T.X(ox), T.Y(oy - 0.95));
      ctx.quadraticCurveTo(T.X(ox + 1.3), T.Y(oy - 0.95), T.X(ox + 2.1), T.Y(oy));
      ctx.quadraticCurveTo(T.X(ox + 1.3), T.Y(oy + 0.95), T.X(ox), T.Y(oy + 0.95));
      ctx.stroke();
      ln([[ox + 2.1, oy], [ox + 2.9, oy]]);
    },
  });
})();
// ── 08
(function () {
  const { frame } = window.EMPlots.util;
  window.EMPlots.add({
    // 08 — standard-cell rows: cells of one height and many widths butted between shared power rails, one merged cell highlighted
    lg08(ctx, w, h, c) {
      const asp = w / h, half = 1.75 * asp, T = frame(w, h, -half, half, -0.45, 3.45), L = half * 0.92;
      const W = [0.36, 0.48, 0.6, 1.2, 0.48, 0.4, 0.72, 0.36, 0.84, 0.48, 1.2, 0.6, 0.36, 0.48];
      const line = (x1, y1, x2, y2) => { ctx.moveTo(T.X(x1), T.Y(y1)); ctx.lineTo(T.X(x2), T.Y(y2)); };
      ctx.strokeStyle = c.faint; ctx.lineWidth = 1;
      [0, 1, 2, 3].forEach((y) => { ctx.beginPath(); line(-L - 0.15, y, L + 0.15, y); ctx.stroke(); });
      let hi = null;
      [0, 1, 2].forEach((r) => {
        ctx.strokeStyle = c.a; ctx.lineWidth = 1.1; ctx.beginPath();
        let x = -L, k = r * 5;
        line(-L, r + 0.06, -L, r + 0.94);
        while (x < L) {
          const cw = Math.min(W[k % W.length], L - x), x2 = x + cw;
          line(x, r + 0.06, x2, r + 0.06); line(x, r + 0.94, x2, r + 0.94); line(x2, r + 0.06, x2, r + 0.94);
          if (r === 1 && k === 7) hi = [x, x2];
          x = x2; k++;
        }
        ctx.stroke();
      });
      if (hi) { ctx.strokeStyle = c.b; ctx.lineWidth = 1.9; ctx.beginPath(); line(hi[0], 1.06, hi[1], 1.06); line(hi[1], 1.06, hi[1], 1.94); line(hi[1], 1.94, hi[0], 1.94); line(hi[0], 1.94, hi[0], 1.06); ctx.stroke(); }
    },
  });
})();
// ── 09
(function () {
  const { frame } = window.EMPlots.util;
  window.EMPlots.add({
    // 09 — a 16-entry look-up table read through a 2:1 multiplexer tree; the path of one address is highlighted
    lg09(ctx, w, h, c) {
      const asp = w / h, half = 9.4 * asp, dx = Math.min(5, Math.max(1.2, 1.9 * asp)), T = frame(w, h, 2.65 * dx - half, 2.65 * dx + half, -1.6, 16.6);
      const line = (x1, y1, x2, y2) => { ctx.moveTo(T.X(x1), T.Y(y1)); ctx.lineTo(T.X(x2), T.Y(y2)); };
      const s = 0.36, sel = 9;
      ctx.strokeStyle = c.faint; ctx.lineWidth = 1;
      [1, 2, 3, 4].map((l) => s + dx * l).forEach((x) => { ctx.beginPath(); line(x, -1.2, x, 16.2); ctx.stroke(); });
      ctx.strokeStyle = c.a; ctx.lineWidth = 1.1; ctx.beginPath();
      for (let i = 0; i < 16; i++) { line(-s, i - s, s, i - s); line(s, i - s, s, i + s); line(s, i + s, -s, i + s); line(-s, i + s, -s, i - s); }
      ctx.stroke();
      let ys = Array.from({ length: 16 }, (_, i) => i), xs = s, path = [[s, sel]], idx = sel;
      for (let l = 0; l < 4; l++) {
        const nx = s + dx * (l + 1), ny = [];
        ctx.strokeStyle = c.a; ctx.lineWidth = 1.1; ctx.beginPath();
        for (let j = 0; j < ys.length; j += 2) { const m = (ys[j] + ys[j + 1]) / 2; ny.push(m); line(xs, ys[j], nx, m); line(xs, ys[j + 1], nx, m); }
        ctx.stroke();
        idx = idx >> 1; path.push([nx, ny[idx]]); ys = ny; xs = nx;
      }
      ctx.beginPath(); line(xs, ys[0], xs + dx, ys[0]); ctx.stroke();
      ctx.strokeStyle = c.b; ctx.lineWidth = 1.9; ctx.beginPath();
      path.forEach(([x, y], i) => (i ? ctx.lineTo(T.X(x), T.Y(y)) : ctx.moveTo(T.X(x), T.Y(y)))); ctx.lineTo(T.X(xs + dx), T.Y(ys[0]));
      line(-s, sel - s, s, sel - s); line(s, sel - s, s, sel + s); line(s, sel + s, -s, sel + s); line(-s, sel + s, -s, sel - s);
      ctx.stroke();
    },
  });
})();
// ── 10
(function () {
  const { frame } = window.EMPlots.util;
  window.EMPlots.add({
    // 10 — a PLA: literal lines down the AND plane, product lines across both planes, output lines down the OR plane, crosses at the programmed points
    lg10(ctx, w, h, c) {
      const asp = w / h, half = 4.3 * asp, T = frame(w, h, 5.2 - half, 5.2 + half, -0.9, 6.9);
      const line = (x1, y1, x2, y2) => { ctx.moveTo(T.X(x1), T.Y(y1)); ctx.lineTo(T.X(x2), T.Y(y2)); };
      const cross = (x, y) => { const d = 0.13; line(x - d, y - d, x + d, y + d); line(x - d, y + d, x + d, y - d); };
      const and = [[0, 2], [3, 4], [0, 5], [3, 5], [0]], or = [[3, 4], [2, 0], [3, 0], [1, 4]];
      ctx.strokeStyle = c.faint; ctx.lineWidth = 1; ctx.beginPath();
      line(-0.6, 0, 5.6, 0); line(5.6, 0, 5.6, 6); line(5.6, 6, -0.6, 6); line(-0.6, 6, -0.6, 0);
      line(6.6, 0, 10.6, 0); line(10.6, 0, 10.6, 6); line(10.6, 6, 6.6, 6); line(6.6, 6, 6.6, 0);
      ctx.stroke();
      ctx.strokeStyle = c.a; ctx.lineWidth = 1.1; ctx.beginPath();
      for (let x = 0; x < 6; x++) line(x, 6.5, x, 0.3);
      for (let j = 0; j < 4; j++) line(7 + j, 5.7, 7 + j, -0.5);
      ctx.stroke();
      and.forEach((lits, i) => {
        const y = 5 - i, hi = i === 3;
        ctx.strokeStyle = hi ? c.b : c.a; ctx.lineWidth = hi ? 1.9 : 1.1; ctx.beginPath();
        line(-0.4, y, 10.4, y); lits.forEach((x) => cross(x, y));
        or.forEach((rows, j) => { if (rows.includes(i)) cross(7 + j, y); });
        ctx.stroke();
      });
    },
  });
})();
// ── 11
(function () {
  const { frame } = window.EMPlots.util;
  window.EMPlots.add({
    // 11 — arbiter chains: for eight request vectors the "no request yet" signal c_i stays high from bit 0 and falls at the first request
    lg11(ctx, w, h, c) {
      const n = 12, first = [2, 5, 9, 3, 7, 11, 1, 6], gap = 1.35;
      const T = frame(w, h, -0.6, n + 0.6, -0.55, (first.length - 1) * gap + 1.55);
      const line = (x1, y1, x2, y2) => { ctx.moveTo(T.X(x1), T.Y(y1)); ctx.lineTo(T.X(x2), T.Y(y2)); };
      first.forEach((f, k) => {
        const y0 = k * gap, reqs = [f, f + 2, f + 3, f + 5].filter((i) => i < n);
        ctx.strokeStyle = c.faint; ctx.lineWidth = 1; ctx.beginPath();
        reqs.forEach((i) => line(i + 0.5, y0, i + 0.5, y0 + 0.55)); ctx.stroke();
        const hi = k === 4;
        ctx.strokeStyle = hi ? c.b : c.a; ctx.lineWidth = hi ? 1.9 : 1.1; ctx.beginPath();
        ctx.moveTo(T.X(0), T.Y(y0 + 1)); ctx.lineTo(T.X(f + 1), T.Y(y0 + 1)); ctx.lineTo(T.X(f + 1), T.Y(y0)); ctx.lineTo(T.X(n), T.Y(y0));
        ctx.stroke();
      });
    },
  });
})();
// ── 12
(function () {
  const { frame } = window.EMPlots.util;
  window.EMPlots.add({
    // 12 — level-sensitive latches: eight latch outputs, each following its own square-wave input only while the
    // clock is high (the transparency windows, faint vertical lines) and holding the value while it is low
    lg12(ctx, w, h, c) {
      const asp = w / h, N = Math.max(4, Math.round(3.2 * asp)), K = 8, gap = 1.25, amp = 0.8;
      const T = frame(w, h, -0.15, N + 0.15, -0.7, K * gap + 0.9);
      const line = (x1, y1, x2, y2) => { ctx.beginPath(); ctx.moveTo(T.X(x1), T.Y(y1)); ctx.lineTo(T.X(x2), T.Y(y2)); ctx.stroke(); };
      ctx.strokeStyle = c.faint; ctx.lineWidth = 1;
      for (let m = 0; m < N; m++) { line(m, -0.5, m, K * gap + 0.6); line(m + 0.5, -0.5, m + 0.5, K * gap + 0.6); }
      const hiClk = (t) => t - Math.floor(t) < 0.5;
      // the clock itself, faint, on top
      ctx.beginPath();
      for (let m = 0; m < N; m++) {
        const y0 = K * gap + 0.05, y1 = y0 + 0.5;
        ctx.moveTo(T.X(m), T.Y(y0)); ctx.lineTo(T.X(m), T.Y(y1)); ctx.lineTo(T.X(m + 0.5), T.Y(y1)); ctx.lineTo(T.X(m + 0.5), T.Y(y0)); ctx.lineTo(T.X(m + 1), T.Y(y0));
      }
      ctx.stroke();
      const n = 2400, dt = N / n;
      for (let k = 0; k < K; k++) {
        const p = 0.55 + 0.29 * k, ph = (0.37 * k * k) % p; // half-period and phase of this lane's input
        const D = (t) => Math.floor((t + ph) / p) % 2;
        const y0 = k * gap;
        let q = 0, prev = null;
        ctx.strokeStyle = k === 3 ? c.b : c.a; ctx.lineWidth = k === 3 ? 1.9 : 1.1;
        ctx.beginPath();
        for (let i = 0; i <= n; i++) {
          const t = i * dt;
          if (hiClk(t)) q = D(t);
          const y = y0 + q * amp;
          if (prev === null) ctx.moveTo(T.X(t), T.Y(y));
          else { if (y !== prev) ctx.lineTo(T.X(t), T.Y(prev)); ctx.lineTo(T.X(t), T.Y(y)); }
          prev = y;
        }
        ctx.stroke();
      }
    },
  });
})();
// ── 13
(function () {
  const { frame } = window.EMPlots.util;
  window.EMPlots.add({
    // 13 — the median filter as a shift register: input bits, the three state bits PS1–PS3 (each one clock later,
    // PS2 with lone zeros filled), and the output PS3 (highlighted) over a dashed copy of the input delayed by three
    lg13(ctx, w, h, c) {
      const asp = w / h, L = Math.max(16, Math.round(9 * asp));
      const src = '1101101001110110010110111010011011010110011101101';
      const I = Array.from({ length: L }, (_, i) => +src[i % src.length]);
      const s1 = [0], s2 = [0], s3 = [0];
      for (let i = 0; i < L; i++) { s1.push(I[i]); s2.push(s1[i] | (s2[i] & I[i])); s3.push(s2[i]); }
      const rows = [I, s1.slice(0, L), s2.slice(0, L), s3.slice(0, L)], gap = 1.6, amp = 0.9;
      const T = frame(w, h, -0.3, L + 0.3, -0.6, rows.length * gap + 0.9);
      const trace = (b, y0, shift = 0) => {
        ctx.beginPath();
        b.forEach((v, i) => {
          const x = i + shift, y = y0 + v * amp;
          if (i === 0) ctx.moveTo(T.X(x), T.Y(y)); else ctx.lineTo(T.X(x), T.Y(y));
          ctx.lineTo(T.X(x + 1), T.Y(y));
        });
        ctx.stroke();
      };
      ctx.strokeStyle = c.faint; ctx.lineWidth = 1;
      ctx.beginPath();
      for (let i = 0; i <= L; i++) { ctx.moveTo(T.X(i), T.Y(-0.4)); ctx.lineTo(T.X(i), T.Y(rows.length * gap + 0.4)); }
      ctx.stroke();
      // clock along the top
      const ck = rows.length * gap - 0.2;
      ctx.beginPath();
      for (let i = 0; i < L; i++) { ctx.moveTo(T.X(i), T.Y(ck)); ctx.lineTo(T.X(i), T.Y(ck + 0.5)); ctx.lineTo(T.X(i + 0.5), T.Y(ck + 0.5)); ctx.lineTo(T.X(i + 0.5), T.Y(ck)); ctx.lineTo(T.X(i + 1), T.Y(ck)); }
      ctx.stroke();
      rows.forEach((b, r) => {
        const y0 = (rows.length - 1 - r) * gap;
        ctx.strokeStyle = r === 3 ? c.b : c.a; ctx.lineWidth = r === 3 ? 1.9 : 1.1;
        trace(b, y0);
      });
      ctx.strokeStyle = c.a; ctx.lineWidth = 1.1; ctx.setLineDash([3, 4]);
      trace([0, 0, 0].concat(I).slice(0, L), 0.08);
      ctx.setLineDash([]);
    },
  });
})();
// ── 14
(function () {
  const { frame } = window.EMPlots.util;
  window.EMPlots.add({
    // 14 — slack bars: for each register-to-register path, clock-to-Q then logic delay from the launch edge,
    // ending some slack (dashed) before the setup window of the capture edge; the critical path is highlighted
    lg14(ctx, w, h, c) {
      const asp = w / h, Tc = 1, ts = 0.1, tcq = 0.08;
      const d = [0.42, 0.57, 0.31, 0.66, 0.75, 0.49, 0.61, 0.37, 0.53, 0.27], K = asp > 1.6 ? 8 : 10, crit = 4;
      const x0 = -0.12 - 0.05 * Math.max(0, asp - 1.5), x1 = Tc + 0.12 + 0.05 * Math.max(0, asp - 1.5);
      const T = frame(w, h, x0, x1, -1, K + 0.6);
      const line = (a, y1, b, y2) => { ctx.beginPath(); ctx.moveTo(T.X(a), T.Y(y1)); ctx.lineTo(T.X(b), T.Y(y2)); ctx.stroke(); };
      ctx.strokeStyle = c.faint; ctx.lineWidth = 1;
      line(0, -0.8, 0, K + 0.4); line(Tc, -0.8, Tc, K + 0.4);
      ctx.setLineDash([3, 4]); line(Tc - ts, -0.8, Tc - ts, K + 0.4); ctx.setLineDash([]);
      // the clock waveform along the bottom
      ctx.beginPath(); ctx.moveTo(T.X(x0), T.Y(-0.8)); ctx.lineTo(T.X(0), T.Y(-0.8)); ctx.lineTo(T.X(0), T.Y(-0.35)); ctx.lineTo(T.X(Tc / 2), T.Y(-0.35));
      ctx.lineTo(T.X(Tc / 2), T.Y(-0.8)); ctx.lineTo(T.X(Tc), T.Y(-0.8)); ctx.lineTo(T.X(Tc), T.Y(-0.35)); ctx.lineTo(T.X(x1), T.Y(-0.35)); ctx.stroke();
      for (let k = 0; k < K; k++) {
        const y = K - 0.5 - k, a = tcq + d[k], hi = k === crit;
        ctx.strokeStyle = hi ? c.b : c.a; ctx.lineWidth = hi ? 1.9 : 1.1;
        line(0, y, tcq, y); line(tcq, y - 0.18, tcq, y + 0.18); line(tcq, y, a, y); line(a, y - 0.28, a, y + 0.28);
        ctx.setLineDash([2, 4]); line(a, y, Tc - ts, y); ctx.setLineDash([]);
      }
    },
  });
})();
// ── 15
/* 논리 설계 15 표지: 여덟 입력을 세 단의 2대1 MUX로 하나씩 줄여 가는 MUX 트리, 선택된 경로 하나를 강조 */
(function () {
  const { frame, curve } = window.EMPlots.util;
  window.EMPlots.add({
    // 15 — 8-to-1 mux tree: each leaf-to-root path eases from its leaf height to the mean of its subtree at every level
    lg15(ctx, w, h, c) {
      const asp = w / h, xm = 1.7 * Math.max(1, asp), T = frame(w, h, 0, xm, -1.18, 1.18), N = 8, LV = 3;
      const xs = [0.06, 0.34, 0.58, 0.78, 0.96].map((t) => t * xm);
      const yl = (i) => 1 - (2 * i) / (N - 1);
      const ylev = (i, l) => { const g = 1 << l, a = Math.floor(i / g) * g; let s = 0; for (let j = a; j < a + g; j++) s += yl(j); return s / g; };
      const path = (i) => (x) => {
        if (x <= xs[0]) return yl(i);
        for (let l = 0; l < LV; l++) if (x <= xs[l + 1]) { const t = (x - xs[l]) / (xs[l + 1] - xs[l]), e = (1 - Math.cos(Math.PI * t)) / 2; return ylev(i, l) + (ylev(i, l + 1) - ylev(i, l)) * e; }
        return ylev(i, LV);
      };
      // faint bars where two branches meet (the 2:1 muxes)
      ctx.strokeStyle = c.faint; ctx.lineWidth = 1;
      for (let l = 0; l < LV; l++) for (let a = 0; a < N; a += 2 << l) {
        const x = xs[l + 1], y1 = ylev(a, l), y2 = ylev(a + (1 << l), l), pad = 0.08;
        ctx.beginPath(); ctx.moveTo(T.X(x), T.Y(Math.max(y1, y2) + pad)); ctx.lineTo(T.X(x), T.Y(Math.min(y1, y2) - pad)); ctx.stroke();
      }
      for (let i = 0; i < N; i++) {
        const hi = i === 5;
        ctx.strokeStyle = hi ? c.b : c.a; ctx.lineWidth = hi ? 1.9 : 1.1;
        curve(ctx, path(i), 0, xm, 500, T);
      }
    },
  });
})();
// ── 16
/* 논리 설계 16 표지: 같은 비트열이 단마다 한 클록씩 늦게 나타나는 파이프라인 레지스터의 출력들, 둘째 단을 강조 */
(function () {
  const { frame } = window.EMPlots.util;
  window.EMPlots.add({
    // 16 — register pipeline: stage k shows the input bit stream delayed by k clocks, stacked downward
    lg16(ctx, w, h, c) {
      const asp = w / h, n = Math.round(16 * Math.max(1, asp)), S = 7, T = frame(w, h, 0, n, -0.3, S + 0.1);
      const bits = []; let r = 0x5a3c;
      for (let k = 0; k < n + S; k++) { r = ((r << 1) | (((r >> 15) ^ (r >> 13) ^ (r >> 12) ^ (r >> 10)) & 1)) & 0xffff; bits.push(r & 1); }
      ctx.strokeStyle = c.faint; ctx.lineWidth = 1;
      for (let k = 1; k < n; k++) { ctx.beginPath(); ctx.moveTo(T.X(k), T.Y(-0.3)); ctx.lineTo(T.X(k), T.Y(S + 0.1)); ctx.stroke(); }
      for (let s = 0; s < S; s++) {
        const base = S - 1 - s, amp = 0.62, hi = s === 2;
        ctx.strokeStyle = hi ? c.b : c.a; ctx.lineWidth = hi ? 1.9 : 1.1;
        ctx.beginPath();
        for (let k = 0; k < n; k++) {
          const b = k - s >= 0 ? bits[k - s] : 0, y = T.Y(base + amp * b);
          if (k === 0) ctx.moveTo(T.X(0), y); else ctx.lineTo(T.X(k), y);
          ctx.lineTo(T.X(k + 1), y);
        }
        ctx.stroke();
      }
    },
  });
})();
// ── 17
/* 논리 설계 17 표지: 고리 모양으로 놓인 여덟 상태와 전이 호, 리셋 상태에서 한 바퀴 도는 경로를 강조 */
(function () {
  const { TAU } = window.EMPlots.util;
  window.EMPlots.add({
    // 17 — state graph: 8 states on an ellipse, chords bent toward the centre, the ring of consecutive transitions highlighted
    lg17(ctx, w, h, c) {
      const cx = w / 2, cy = h / 2, ry = h * 0.36, rx = Math.min(w * 0.4, ry * Math.max(1, w / h) * 0.9), N = 8, rs = Math.min(w, h) * 0.045;
      const P = (i) => [cx + rx * Math.cos(-TAU / 4 + (TAU * i) / N), cy + ry * Math.sin(-TAU / 4 + (TAU * i) / N)];
      const arc = (i, j, bend) => {
        const [x1, y1] = P(i), [x2, y2] = P(j), mx = (x1 + x2) / 2, my = (y1 + y2) / 2;
        const qx = mx + (cx - mx) * bend, qy = my + (cy - my) * bend;
        ctx.beginPath(); ctx.moveTo(x1, y1); ctx.quadraticCurveTo(qx, qy, x2, y2); ctx.stroke();
      };
      ctx.strokeStyle = c.a; ctx.lineWidth = 1.1;
      [[0, 3, 0.45], [1, 5, 0.3], [2, 6, 0.3], [3, 7, 0.45], [4, 1, 0.45], [5, 0, 0.4], [6, 3, 0.5], [7, 4, 0.5]].forEach(([i, j, b]) => arc(i, j, b));
      for (let i = 0; i < N; i++) { const [x, y] = P(i); ctx.beginPath(); ctx.arc(x, y, rs, 0, TAU); ctx.stroke(); }
      ctx.strokeStyle = c.b; ctx.lineWidth = 1.9;
      for (let i = 0; i < N; i++) arc(i, (i + 1) % N, -0.18);
    },
  });
})();
// ── 18
/* 논리 설계 18 표지: 비트 수가 다른 카운터 값(최댓값으로 나눈 값)이 클록마다 한 칸씩 오르다 0으로 떨어지는 계단, 3비트를 강조 */
(function () {
  const { frame } = window.EMPlots.util;
  window.EMPlots.add({
    // 18 — counter staircases: (k mod 2^n) / 2^n for n = 2..6 over the same clock axis
    lg18(ctx, w, h, c) {
      const asp = w / h, K = Math.round(20 * Math.max(1, asp) / 1.6), T = frame(w, h, -0.5, K + 0.5, -0.06, 1.02);
      ctx.strokeStyle = c.faint; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(T.X(-0.5), T.Y(0)); ctx.lineTo(T.X(K + 0.5), T.Y(0)); ctx.stroke();
      [2, 4, 5, 6, 3].forEach((n) => {
        const m = 1 << n, hi = n === 3;
        ctx.strokeStyle = hi ? c.b : c.a; ctx.lineWidth = hi ? 1.9 : 1.1;
        ctx.beginPath();
        for (let k = 0; k <= K; k++) {
          const y = T.Y((k % m) / m);
          if (k === 0) ctx.moveTo(T.X(0), y); else ctx.lineTo(T.X(k), y);
          if (k < K) ctx.lineTo(T.X(k + 1), y);
        }
        ctx.stroke();
      });
    },
  });
})();
// ── 19
(function () {
  const { TAU } = window.EMPlots.util;
  window.EMPlots.add({
    // 19 — the 4-bit two's-complement wheel: 16 ticks, the parallel chords joining each pattern to its negation
    // (k ↔ 16 − k), and the highlighted overflow arc 5 + 3 that crosses the +7 | −8 boundary
    lg19(ctx, w, h, c) {
      const R = 0.34 * Math.min(w, h * 1.1), cx = w / 2, cy = h / 2 - R * 0.06;
      const pt = (k, r) => { const a = (k + 0.5) * TAU / 16; return [cx + r * Math.sin(a), cy - r * Math.cos(a)]; };
      const seg = (p, q) => { ctx.beginPath(); ctx.moveTo(p[0], p[1]); ctx.lineTo(q[0], q[1]); ctx.stroke(); };
      ctx.strokeStyle = c.faint; ctx.lineWidth = 1;
      for (let k = 0; k < 16; k++) seg(pt(k, R * 0.92), pt(k, R * 1.08));
      seg([cx, cy + R * 0.86], [cx, cy + R * 1.14]); // the +7 | −8 boundary
      ctx.strokeStyle = c.a; ctx.lineWidth = 1.1;
      ctx.beginPath(); ctx.arc(cx, cy, R, 0, TAU); ctx.stroke();
      for (let k = 1; k < 8; k++) seg(pt(k, R), pt(16 - k, R));
      // overflow arc: from pattern 5 three steps clockwise to pattern 8 (−8), drawn just outside the wheel
      const a0 = (5 + 0.5) * TAU / 16 - TAU / 4, a1 = (8 + 0.5) * TAU / 16 - TAU / 4, Ro = R * 1.2;
      ctx.strokeStyle = c.b; ctx.lineWidth = 1.9;
      ctx.beginPath(); ctx.arc(cx, cy, Ro, a0, a1); ctx.stroke();
      const e = [cx + Ro * Math.cos(a1), cy + Ro * Math.sin(a1)], t = [-Math.sin(a1), Math.cos(a1)], n = [Math.cos(a1), Math.sin(a1)], L = R * 0.09;
      seg(e, [e[0] - t[0] * L + n[0] * L * 0.5, e[1] - t[1] * L + n[1] * L * 0.5]);
      seg(e, [e[0] - t[0] * L - n[0] * L * 0.5, e[1] - t[1] * L - n[1] * L * 0.5]);
    },
  });
})();
// ── 20
(function () {
  const { frame } = window.EMPlots.util;
  window.EMPlots.add({
    // 20 — carry arrival time t(C_i) against bit position i (unit gate delays): the ripple-carry staircase 2i (highlighted),
    // carry-select adders with blocks of 2, 4, 8 and growing blocks, a log-depth prefix adder, and the flat carry-save line
    lg20(ctx, w, h, c) {
      const asp = w / h, n = asp > 2.2 ? 24 : 16;
      const T = frame(w, h, -0.8, n + 0.8, -2, 2 * n + 3);
      const stair = (t) => {
        ctx.beginPath(); ctx.moveTo(T.X(0), T.Y(t[0]));
        for (let i = 0; i < n; i++) { ctx.lineTo(T.X(i + 1), T.Y(t[i])); ctx.lineTo(T.X(i + 1), T.Y(t[i + 1])); }
        ctx.stroke();
      };
      const range = Array.from({ length: n + 1 }, (_, i) => i);
      const csel = (sizes) => {
        const t = [0]; let s = 0, tin = 0;
        sizes.forEach((m, j) => {
          for (let i = 1; i <= m; i++) t[s + i] = j === 0 ? 2 * i : Math.max(tin, 2 * i) + 2;
          s += m; tin = t[s];
        });
        return t;
      };
      const blocks = (m) => Array.from({ length: n / m }, () => m);
      ctx.strokeStyle = c.faint; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(T.X(0), T.Y(0)); ctx.lineTo(T.X(n), T.Y(0)); ctx.moveTo(T.X(0), T.Y(0)); ctx.lineTo(T.X(0), T.Y(2 * n)); ctx.stroke();
      ctx.strokeStyle = c.a; ctx.lineWidth = 1.1;
      [2, 4, 8].forEach((m) => stair(csel(blocks(m))));
      stair(csel(n === 16 ? [2, 2, 3, 4, 5] : [2, 2, 3, 4, 5, 8]));
      stair(range.map((i) => (i ? 1 + 2 * Math.ceil(Math.log2(i + 1)) : 0)));
      stair(range.map(() => 2));
      ctx.strokeStyle = c.b; ctx.lineWidth = 1.9;
      stair(range.map((i) => 2 * i));
    },
  });
})();
// ── 21
(function () {
  window.EMPlots.add({
    // 21 — a Sklansky parallel-prefix graph: bit columns (faint), the combine edges of each level fanning out from the
    // top of every lower half-block, and the highlighted path that gathers the carry of the leftmost column in log2 n levels
    lg21(ctx, w, h, c) {
      const asp = w / h, n = asp > 1.25 ? 16 : 8, m = Math.log2(n);
      const mx = w * 0.07, my = h * 0.12, X = (p) => w - mx - ((w - 2 * mx) * p) / (n - 1), Y = (l) => my + ((h - 2 * my) * l) / m;
      const seg = (x1, y1, x2, y2) => { ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke(); };
      ctx.strokeStyle = c.faint; ctx.lineWidth = 1;
      for (let p = 0; p < n; p++) seg(X(p), Y(0), X(p), Y(m));
      const edges = [];
      for (let l = 0; l < m; l++) for (let p = 0; p < n; p++) if ((p >> l) & 1) edges.push([l, p, ((p >> (l + 1)) << (l + 1)) + (1 << l) - 1]);
      ctx.strokeStyle = c.a; ctx.lineWidth = 1.1;
      edges.forEach(([l, p, k]) => { if (p !== n - 1) seg(X(k), Y(l), X(p), Y(l + 1)); });
      ctx.strokeStyle = c.b; ctx.lineWidth = 1.9;
      edges.forEach(([l, p, k]) => { if (p === n - 1) seg(X(k), Y(l), X(p), Y(l + 1)); });
      seg(X(n - 1), Y(0), X(n - 1), Y(m));
    },
  });
})();
// ── 22
(function () {
  const { frame } = window.EMPlots.util;
  window.EMPlots.add({
    // 22 — the partial-product parallelogram of an n×n multiplier: row j covers weights j … j+n−1 (drawn MSB-left),
    // its two slanted envelope sides, and (highlighted) the column-height profile 1, 2, …, n, …, 1 that a Wallace/Dadda tree reduces
    lg22(ctx, w, h, c) {
      const asp = w / h, n = asp > 1.3 ? 8 : 6, W = 2 * n - 1;
      const span = Math.max(W + 2.4, (n + 4) * asp * 0.9), x0 = -(span - W) / 2;
      const T = frame(w, h, x0, x0 + span, -n - 2, n + 0.9);
      const px = (wt) => W - 1 - wt; // weight 0 at the right
      const seg = (x1, y1, x2, y2) => { ctx.beginPath(); ctx.moveTo(T.X(x1), T.Y(y1)); ctx.lineTo(T.X(x2), T.Y(y2)); ctx.stroke(); };
      ctx.strokeStyle = c.faint; ctx.lineWidth = 1;
      seg(px(0) + 0.3, n - 0.5, px(n - 1) + 0.3, 0.5); seg(px(n - 1) - 0.3, n - 0.5, px(W - 1) - 0.3, 0.5);
      seg(x0, -0.2, x0 + span, -0.2);
      ctx.strokeStyle = c.a; ctx.lineWidth = 1.1;
      for (let j = 0; j < n; j++) { const y = n - 0.5 - j; seg(px(j) + 0.3, y, px(j + n - 1) - 0.3, y); }
      ctx.strokeStyle = c.b; ctx.lineWidth = 1.9;
      ctx.beginPath();
      for (let k = 0; k < W; k++) {
        const hgt = Math.min(k + 1, W - k, n), x = px(k);
        if (!k) ctx.moveTo(T.X(x + 0.5), T.Y(-1));
        ctx.lineTo(T.X(x + 0.5), T.Y(-1 - hgt)); ctx.lineTo(T.X(x - 0.5), T.Y(-1 - hgt));
      }
      ctx.lineTo(T.X(px(W - 1) - 0.5), T.Y(-1));
      ctx.stroke();
    },
  });
})();
// ── 23
(function () {
  const { frame, curve } = window.EMPlots.util;
  window.EMPlots.add({
    // 23 — fault coverage vs number of random test vectors (log axis): c·(1 − exp(−(N/s)^0.55)); caps < 1 are circuits with redundant (undetectable) faults
    lg23(ctx, w, h, c) {
      const asp = w / h, x1 = Math.max(5.5, 2.2 * asp), T = frame(w, h, -0.2, x1, -0.08, 1.12);
      ctx.strokeStyle = c.faint; ctx.lineWidth = 1;
      [0, 1].forEach((y) => curve(ctx, () => y, -0.2, x1, 2, T));
      const fam = [[0.3, 1], [0.8, 1], [1.2, 0.95], [1.6, 1], [2.0, 1], [2.4, 0.9], [2.8, 1], [3.3, 0.97], [3.8, 1]];
      fam.forEach(([s, cap], i) => {
        const hi = i === 4;
        ctx.strokeStyle = hi ? c.b : c.a; ctx.lineWidth = hi ? 1.9 : 1.1;
        curve(ctx, (x) => cap * (1 - Math.exp(-Math.pow(10, 0.55 * (x - s)))), 0, x1, 400, T);
      });
    },
  });
})();
// ── 24
(function () {
  const { frame, curve } = window.EMPlots.util;
  window.EMPlots.add({
    // 24 — metastable resolution: v' = v(1 − v²) from v0 = ±e^{−k}; v(t) = v0·e^t / sqrt(1 + v0²(e^{2t} − 1)), every start leaves the balance point v = 0
    lg24(ctx, w, h, c) {
      const asp = w / h, t1 = Math.max(9.5, 3.6 * asp), T = frame(w, h, -0.4, t1, -1.3, 1.3);
      ctx.strokeStyle = c.faint; ctx.lineWidth = 1;
      [0, 1, -1].forEach((y) => curve(ctx, () => y, -0.4, t1, 2, T));
      const v = (v0) => (t) => { const g = Math.exp(t); return (v0 * g) / Math.sqrt(1 + v0 * v0 * (g * g - 1)); };
      [1.5, 3, 4.5, 6, 7.5].forEach((k, i) => [1, -1].forEach((sg) => {
        const hi = i === 3 && sg > 0;
        ctx.strokeStyle = hi ? c.b : c.a; ctx.lineWidth = hi ? 1.9 : 1.1;
        curve(ctx, v(sg * Math.exp(-k)), 0, t1, 500, T);
      }));
    },
  });
})();
