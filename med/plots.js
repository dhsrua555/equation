/* 의료 인공지능 단원 표지: 각 단원을 정의하는 곡선족 (그리는 틀은 core/plots.js) */
(function () {
  const { TAU, frame, curve, param } = window.EMPlots.util;
  function line(ctx, T, x1, y1, x2, y2) { ctx.beginPath(); ctx.moveTo(T.X(x1), T.Y(y1)); ctx.lineTo(T.X(x2), T.Y(y2)); ctx.stroke(); }
  function dot(ctx, T, x, y, r) { ctx.beginPath(); ctx.arc(T.X(x), T.Y(y), r, 0, TAU); ctx.fill(); }
  const noise = (k) => { const s = Math.sin(k * 12.9898 + 78.233) * 43758.5453; return 2 * (s - Math.floor(s)) - 1; };
  const gauss = (m, s) => (x) => Math.exp(-((x - m) ** 2) / (2 * s * s)) / (s * Math.sqrt(TAU));
  // standard normal CDF (Abramowitz–Stegun 7.1.26)
  const Phi = (x) => {
    const t = 1 / (1 + 0.3275911 * Math.abs(x) / Math.SQRT2);
    const y = 1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-(x * x) / 2);
    return x >= 0 ? 0.5 * (1 + y) : 0.5 * (1 - y);
  };
  function solve(A, y) {
    const n = y.length, M = A.map((r, i) => r.concat([y[i]]));
    for (let c = 0; c < n; c++) {
      let p = c; for (let r = c + 1; r < n; r++) if (Math.abs(M[r][c]) > Math.abs(M[p][c])) p = r;
      [M[c], M[p]] = [M[p], M[c]];
      for (let r = c + 1; r < n; r++) { const f = M[r][c] / M[c][c]; for (let k = c; k <= n; k++) M[r][k] -= f * M[c][k]; }
    }
    const x = new Array(n).fill(0);
    for (let r = n - 1; r >= 0; r--) { let s = M[r][n]; for (let k = r + 1; k < n; k++) s -= M[r][k] * x[k]; x[r] = s / M[r][r]; }
    return x;
  }
  // one heartbeat: P wave, QRS complex, T wave (period 1)
  const beat = (t) => {
    const u = t - Math.floor(t);
    return 0.12 * Math.exp(-((u - 0.18) ** 2) / 0.0012) - 0.12 * Math.exp(-((u - 0.36) ** 2) / 0.00012)
      + 1.0 * Math.exp(-((u - 0.4) ** 2) / 0.00018) - 0.22 * Math.exp(-((u - 0.44) ** 2) / 0.00015)
      + 0.28 * Math.exp(-((u - 0.68) ** 2) / 0.0035);
  };

  window.EMPlots.add({
    // 01 — electrocardiogram traces
    ecg(ctx, w, h, c) {
      const T = frame(w, h, 0, 4.2 * (w / h), -1.2, 5.2);
      ctx.strokeStyle = c.faint; ctx.lineWidth = 1;
      for (let k = -1; k <= 5; k++) line(ctx, T, 0, k, 40, k);
      [0.2, 1.6, 3.0, 4.4].forEach((y0, k) => {
        ctx.strokeStyle = k === 1 ? c.b : c.a; ctx.lineWidth = k === 1 ? 1.8 : 1.2;
        curve(ctx, (t) => y0 + 0.9 * beat(t * (0.9 + 0.08 * k) + 0.3 * k), 0, 40, 3000, T);
      });
    },
    // 02 — polynomial fits of sin(2πx) for M = 0, 1, 3, 9
    polyfit(ctx, w, h, c) {
      const T = frame(w, h, -0.04, 1.04, -1.7, 1.7);
      const xs = [], ts = [];
      for (let k = 0; k < 10; k++) { const x = k / 9; xs.push(x); ts.push(Math.sin(TAU * x) + 0.25 * noise(k + 5)); }
      const fit = (M) => {
        const phi = (x) => Array.from({ length: M + 1 }, (_, j) => x ** j);
        const A = Array.from({ length: M + 1 }, (_, i) => Array.from({ length: M + 1 }, (_, j) => xs.reduce((s, x) => s + phi(x)[i] * phi(x)[j], 0) + (i === j ? 1e-10 : 0)));
        const y = Array.from({ length: M + 1 }, (_, i) => xs.reduce((s, x, n) => s + phi(x)[i] * ts[n], 0));
        const b = solve(A, y);
        return (x) => phi(x).reduce((s, v, j) => s + v * b[j], 0);
      };
      ctx.strokeStyle = c.b; ctx.lineWidth = 2; curve(ctx, (x) => Math.sin(TAU * x), -0.04, 1.04, 300, T);
      [0, 1, 3, 9].forEach((M, k) => {
        const f = fit(M);
        ctx.strokeStyle = c.a; ctx.lineWidth = 1.2; ctx.globalAlpha = 0.45 + 0.15 * k;
        curve(ctx, (x) => { const v = f(x); return Math.abs(v) > 1.9 ? NaN : v; }, -0.02, 1.02, 500, T);
      });
      ctx.globalAlpha = 1;
      ctx.fillStyle = c.b; xs.forEach((x, k) => dot(ctx, T, x, ts[k], 2.8));
    },
    // 03 — ROC curves of a screening test for increasing separation between the two groups
    roc(ctx, w, h, c) {
      const s = Math.min(w, h), ox = (w - s) / 2, oy = (h - s) / 2;
      const T = { X: (x) => ox + s * (0.06 + 0.88 * x), Y: (y) => oy + s * (0.94 - 0.88 * y) };
      ctx.strokeStyle = c.faint; ctx.lineWidth = 1;
      line(ctx, T, 0, 0, 1, 0); line(ctx, T, 0, 0, 0, 1); line(ctx, T, 1, 0, 1, 1); line(ctx, T, 0, 1, 1, 1);
      ctx.setLineDash([4, 4]); line(ctx, T, 0, 0, 1, 1); ctx.setLineDash([]);
      [0.4, 0.8, 1.2, 1.7, 2.3, 3.0].forEach((d, k) => {
        ctx.strokeStyle = k === 3 ? c.b : c.a; ctx.lineWidth = k === 3 ? 1.9 : 1.1;
        param(ctx, (t) => 1 - Phi(t), (t) => 1 - Phi(t - d), -5, 7, 300, T);
      });
    },
    // 04 — Gaussian densities with several means and variances
    gauss(ctx, w, h, c) {
      const asp = w / h, T = frame(w, h, -4 * asp / 1.2, 4 * asp / 1.2, -0.04, 0.95);
      ctx.strokeStyle = c.faint; ctx.lineWidth = 1; line(ctx, T, -20, 0, 20, 0);
      [[-1.8, 1.4], [-1, 0.9], [0.4, 0.55], [1.3, 1.1], [2.2, 0.7], [0, 2]].forEach(([m, s2], k) => {
        ctx.strokeStyle = k === 2 ? c.b : c.a; ctx.lineWidth = k === 2 ? 1.9 : 1.15;
        curve(ctx, gauss(m, s2), -20, 20, 600, T);
      });
    },
    // 05 — a Gaussian pushed through a logistic map: the density's peak does not follow the curve
    transform(ctx, w, h, c) {
      const T = frame(w, h, -1.5, 10.5, -0.06, 1.06);
      const g = (x) => 1 / (1 + Math.exp(-(x - 5)));
      const px = gauss(6, 1);
      ctx.strokeStyle = c.faint; ctx.lineWidth = 1; line(ctx, T, 0, 0, 10, 0); line(ctx, T, 0, 0, 0, 1);
      ctx.strokeStyle = c.a; ctx.lineWidth = 1.4; curve(ctx, g, 0, 10, 400, T);
      ctx.strokeStyle = c.b; ctx.lineWidth = 1.8; curve(ctx, (x) => 1.9 * px(x) / 1, 0, 10, 400, T);
      // p_y(y) = p_x(g^{-1}(y)) |dg^{-1}/dy|, drawn sideways along the y-axis
      const inv = (y) => 5 + Math.log(y / (1 - y));
      ctx.strokeStyle = c.a; ctx.lineWidth = 1.2;
      param(ctx, (y) => 0.25 * px(inv(y)) / (y * (1 - y)), (y) => y, 0.02, 0.995, 400, T);
      ctx.setLineDash([3, 4]); ctx.strokeStyle = c.faint2;
      line(ctx, T, 6, 0, 6, g(6)); line(ctx, T, 0, g(6), 6, g(6)); ctx.setLineDash([]);
    },
    // 06 — posterior over a mean becomes sharper as data accumulate
    posterior(ctx, w, h, c) {
      const asp = w / h, T = frame(w, h, -2.2 * asp / 1.3, 2.2 * asp / 1.3, -0.1, 3.4);
      ctx.strokeStyle = c.faint; ctx.lineWidth = 1; line(ctx, T, -20, 0, 20, 0);
      [0, 1, 2, 5, 10, 20, 40].forEach((N, k) => {
        const s = 1 / Math.sqrt(1 + N * 1.2), m = (N * 0.8) / (N + 1.5);
        ctx.strokeStyle = k === 4 ? c.b : c.a; ctx.lineWidth = k === 4 ? 1.9 : 1.1; ctx.globalAlpha = 0.45 + 0.08 * k;
        curve(ctx, gauss(m, s), -20, 20, 600, T);
      });
      ctx.globalAlpha = 1;
    },
    // 07 — narrow valley: plain gradient descent zig-zags, momentum glides
    momentum(ctx, w, h, c) {
      const asp = w / h, T = frame(w, h, -2.3 * asp, 2.3 * asp, -2.3, 2.3);
      const A = 0.12, B = 2.4;
      ctx.strokeStyle = c.faint; ctx.lineWidth = 1;
      for (let k = 1; k <= 12; k++) { const r = 0.2 * k; param(ctx, (u) => (r / Math.sqrt(A)) * Math.cos(u), (u) => (r / Math.sqrt(B)) * Math.sin(u), 0, TAU, 160, T); }
      const path = (mu, eta, steps) => { let x = -3.6, y = 1.2, vx = 0, vy = 0; const P2 = [[x, y]]; for (let k = 0; k < steps; k++) { vx = mu * vx - eta * 2 * A * x; vy = mu * vy - eta * 2 * B * y; x += vx; y += vy; P2.push([x, y]); } return P2; };
      const draw = (P2) => { ctx.beginPath(); P2.forEach(([x, y], k) => (k ? ctx.lineTo(T.X(x), T.Y(y)) : ctx.moveTo(T.X(x), T.Y(y)))); ctx.stroke(); };
      ctx.strokeStyle = c.a; ctx.lineWidth = 1.2; draw(path(0, 0.38, 40));
      ctx.strokeStyle = c.b; ctx.lineWidth = 1.9; draw(path(0.75, 0.12, 40));
    },
    // 07 — a two-layer tanh network: three soft steps add up to a parabola
    univ(ctx, w, h, c) {
      const asp = w / h, T = frame(w, h, -1.25 * asp / 1.4, 1.25 * asp / 1.4, -1.35, 1.35);
      ctx.strokeStyle = c.faint; ctx.lineWidth = 1; line(ctx, T, -9, 0, 9, 0); line(ctx, T, 0, -9, 0, 9);
      // x² on [-1,1] ≈ c0 + v·tanh(s(x − 0.55)) − v·tanh(s(x + 0.55)) + …; drawn schematically
      const units = [[2.6, -0.55, -1], [2.6, 0.55, 1], [1.2, 0, 0.35]];
      units.forEach(([s, m, v]) => {
        ctx.strokeStyle = c.a; ctx.lineWidth = 1.05; ctx.setLineDash([4, 4]);
        curve(ctx, (x) => v * Math.tanh(s * (x - m)), -9, 9, 500, T);
      });
      const net = (x) => 0.95 * (Math.tanh(2.6 * (x - 0.55)) - Math.tanh(2.6 * (x + 0.55))) / 2 + 0.9 + 0.08 * x;
      ctx.setLineDash([]); ctx.strokeStyle = c.b; ctx.lineWidth = 2;
      curve(ctx, net, -9, 9, 500, T);
      ctx.fillStyle = c.b;
      for (let k = 0; k <= 16; k++) { const x = -1 + k / 8; dot(ctx, T, x, net(x) + 0.05 * noise(k), 2.4); }
    },
    // 08 — many activations with different means and spreads, and the standardized result
    bn(ctx, w, h, c) {
      const asp = w / h, T = frame(w, h, -6 * asp / 1.3, 6 * asp / 1.3, -0.04, 0.9);
      ctx.strokeStyle = c.faint; ctx.lineWidth = 1; line(ctx, T, -30, 0, 30, 0);
      [[-3.6, 1.5], [-2.1, 0.8], [2.6, 1.9], [3.9, 1.1], [1.2, 2.6], [-4.8, 0.9]].forEach(([m, s]) => {
        ctx.strokeStyle = c.a; ctx.lineWidth = 1.1; ctx.globalAlpha = 0.7; curve(ctx, gauss(m, s), -30, 30, 600, T);
      });
      ctx.globalAlpha = 1; ctx.strokeStyle = c.b; ctx.lineWidth = 2; curve(ctx, gauss(0, 1), -30, 30, 600, T);
    },
    // 09 — a two-layer network with error signals flowing back
    backprop(ctx, w, h, c) {
      const layers = [3, 5, 5, 2], L = layers.length;
      const pos = layers.map((n, l) => Array.from({ length: n }, (_, i) => [w * (0.14 + (0.72 * l) / (L - 1)), h * (0.5 + ((i - (n - 1) / 2) * 0.7) / 5)]));
      ctx.lineWidth = 0.9;
      for (let l = 0; l < L - 1; l++) pos[l].forEach((p, i) => pos[l + 1].forEach((q, j) => {
        ctx.strokeStyle = (i * 3 + j + l) % 4 === 0 ? c.a : c.faint;
        ctx.beginPath(); ctx.moveTo(p[0], p[1]); ctx.lineTo(q[0], q[1]); ctx.stroke();
      }));
      // backward arrows (error signals) from the last layer
      ctx.strokeStyle = c.b; ctx.lineWidth = 1.8;
      [[3, 0, 2, 1], [3, 1, 2, 3], [2, 1, 1, 2], [2, 3, 1, 2], [1, 2, 0, 1]].forEach(([l1, i1, l0, i0]) => {
        const [x1, y1] = pos[l1][i1], [x0, y0] = pos[l0][i0];
        const mx = x1 + (x0 - x1) * 0.82, my = y1 + (y0 - y1) * 0.82;
        ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(mx, my); ctx.stroke();
        const a = Math.atan2(my - y1, mx - x1);
        ctx.beginPath(); ctx.moveTo(mx, my); ctx.lineTo(mx - 7 * Math.cos(a - 0.4), my - 7 * Math.sin(a - 0.4)); ctx.moveTo(mx, my); ctx.lineTo(mx - 7 * Math.cos(a + 0.4), my - 7 * Math.sin(a + 0.4)); ctx.stroke();
      });
      const bg = getComputedStyle(ctx.canvas).getPropertyValue('--paper-2') || '#fff';
      pos.forEach((col) => col.forEach(([x, y]) => { ctx.beginPath(); ctx.arc(x, y, 8, 0, TAU); ctx.fillStyle = bg; ctx.fill(); ctx.strokeStyle = c.a; ctx.lineWidth = 1.2; ctx.stroke(); }));
    },
    // 10 — lasso diamond and ridge circle meeting the elliptic contours of the error
    lasso(ctx, w, h, c) {
      const asp = w / h, T = frame(w, h, -1.6 * asp, 1.6 * asp, -1.4, 1.8);
      ctx.strokeStyle = c.faint; ctx.lineWidth = 1; line(ctx, T, -10, 0, 10, 0); line(ctx, T, 0, -10, 0, 10);
      const cx = 0.9, cy = 1.15, th = 0.7;
      for (let k = 1; k <= 8; k++) {
        const a = 0.16 * k, b = 0.08 * k;
        ctx.strokeStyle = c.a; ctx.globalAlpha = 0.9 - 0.07 * k;
        param(ctx, (u) => cx + a * Math.cos(u) * Math.cos(th) - b * Math.sin(u) * Math.sin(th), (u) => cy + a * Math.cos(u) * Math.sin(th) + b * Math.sin(u) * Math.cos(th), 0, TAU, 160, T);
      }
      ctx.globalAlpha = 1; ctx.strokeStyle = c.b; ctx.lineWidth = 1.9;
      param(ctx, (u) => 0.62 * Math.cos(u), (u) => 0.62 * Math.sin(u), 0, TAU, 160, T);
      ctx.lineWidth = 1.5;
      ctx.beginPath(); [[0.62, 0], [0, 0.62], [-0.62, 0], [0, -0.62], [0.62, 0]].forEach(([x, y], k) => (k ? ctx.lineTo(T.X(x), T.Y(y)) : ctx.moveTo(T.X(x), T.Y(y)))); ctx.stroke();
    },
    // 11 — double descent: test error falls, peaks at the interpolation threshold, then falls again
    doubledescent(ctx, w, h, c) {
      const T = frame(w, h, -0.3, 10.3, -0.05, 1.25);
      ctx.strokeStyle = c.faint; ctx.lineWidth = 1; line(ctx, T, 0, 0, 10, 0);
      ctx.setLineDash([4, 4]); line(ctx, T, 4, 0, 4, 1.2); ctx.setLineDash([]);
      [0.8, 1, 1.25].forEach((s, k) => {
        ctx.strokeStyle = k === 1 ? c.b : c.a; ctx.lineWidth = k === 1 ? 2 : 1.1;
        curve(ctx, (x) => 0.35 + 0.35 * Math.exp(-x * 0.9) + (0.55 * s) / (1 + ((x - 4) / (0.45 * s)) ** 2) - 0.018 * Math.max(0, x - 4) * s, 0, 10, 500, T);
      });
      ctx.strokeStyle = c.a; ctx.lineWidth = 1.2; curve(ctx, (x) => (x < 4 ? 0.7 * Math.exp(-x * 0.55) - 0.08 * x / 4 : 0.02 + 0.0 * x), 0, 10, 500, T);
    },
    // 13 — 1-D sections of Gabor filters: Gaussian envelopes times sinusoids of rising frequency
    gabor(ctx, w, h, c) {
      const asp = w / h, T = frame(w, h, -3.2 * asp / 1.3, 3.2 * asp / 1.3, -1.25, 1.25);
      ctx.strokeStyle = c.faint; ctx.lineWidth = 1; line(ctx, T, -20, 0, 20, 0);
      [0.9, 1.6, 2.4, 3.3, 4.4].forEach((om, k) => {
        const s = 1.25 - 0.13 * k;
        ctx.strokeStyle = k === 2 ? c.b : c.a; ctx.lineWidth = k === 2 ? 1.9 : 1.05; ctx.globalAlpha = k === 2 ? 1 : 0.8;
        curve(ctx, (x) => Math.exp(-(x * x) / (2 * s * s)) * Math.sin(om * x + 0.3 * k), -20, 20, 900, T);
      });
      ctx.globalAlpha = 1; ctx.setLineDash([3, 4]); ctx.strokeStyle = c.faint2;
      curve(ctx, (x) => Math.exp(-(x * x) / (2 * 0.99 * 0.99)), -20, 20, 400, T); ctx.setLineDash([]);
    },
    // 14 — U-net: resolution falls then rises, skip connections join matching levels
    unet(ctx, w, h, c) {
      const levels = 5, cx = w / 2, top = h * 0.14, dy = (h * 0.66) / (levels - 1);
      const X = (l, side) => cx + side * (w * 0.42 - l * (w * 0.4) / (levels - 1));
      for (let l = 0; l < levels; l++) {
        const y = top + l * dy, bh = h * (0.2 - 0.03 * l);
        [-1, 1].forEach((side) => {
          if (l === levels - 1 && side === 1) return;
          const x = l === levels - 1 ? cx : X(l, side);
          ctx.strokeStyle = c.a; ctx.lineWidth = 1.2;
          for (let k = 0; k < 2; k++) ctx.strokeRect(x - 7 + k * 8 - 4, y - bh / 2, 6, bh);
        });
        if (l < levels - 1) {
          ctx.strokeStyle = c.b; ctx.lineWidth = 1.7;
          ctx.beginPath(); ctx.moveTo(X(l, -1) + 10, y); ctx.lineTo(X(l, 1) - 14, y); ctx.stroke();
          ctx.strokeStyle = c.faint; ctx.lineWidth = 1;
          const y2 = top + (l + 1) * dy, xa = l + 1 === levels - 1 ? cx : X(l + 1, -1), xb = l + 1 === levels - 1 ? cx : X(l + 1, 1);
          ctx.beginPath(); ctx.moveTo(X(l, -1) + 4, y + h * 0.1); ctx.lineTo(xa - 6, y2 - h * 0.07); ctx.stroke();
          ctx.beginPath(); ctx.moveTo(xb + 6, y2 - h * 0.07); ctx.lineTo(X(l, 1) - 4, y + h * 0.1); ctx.stroke();
        }
      }
    },
    // 15 — sinusoidal positional encoding: sines of geometrically growing wavelength
    posenc(ctx, w, h, c) {
      const T = frame(w, h, 0, 40, -0.9, 5.9);
      for (let k = 0; k < 6; k++) {
        ctx.strokeStyle = k === 2 ? c.b : c.a; ctx.lineWidth = k === 2 ? 1.8 : 1.05; ctx.globalAlpha = k === 2 ? 1 : 0.8;
        curve(ctx, (x) => k + 0.42 * Math.sin(x * Math.pow(30, -k / 6)), 0, 40, 600, T);
      }
      ctx.globalAlpha = 1; ctx.setLineDash([3, 4]); ctx.strokeStyle = c.faint2;
      [9, 27].forEach((x) => line(ctx, T, x, -0.9, x, 5.9)); ctx.setLineDash([]);
    },
    // exam cover — causal attention: each query row spreads its weights over itself and the earlier tokens only
    attn(ctx, w, h, c) {
      const n = 9, s = Math.min(w * 0.8, h * 0.84) / n, x0 = (w - n * s) / 2, y0 = (h - n * s) / 2;
      for (let i = 0; i < n; i++) {
        const row = [];
        for (let j = 0; j <= i; j++) row.push(Math.exp(1.4 * Math.cos(0.8 * (i - j)) + 0.5 * noise(i * n + j)));
        const z = row.reduce((a, b) => a + b, 0);
        for (let j = 0; j < n; j++) {
          if (j > i) { ctx.globalAlpha = 1; ctx.strokeStyle = c.faint; ctx.lineWidth = 0.8; ctx.strokeRect(x0 + j * s + 1.5, y0 + i * s + 1.5, s - 3, s - 3); continue; }
          ctx.globalAlpha = Math.min(1, 0.12 + 2.4 * row[j] / z);
          ctx.fillStyle = i === 6 ? c.b : c.a;
          ctx.fillRect(x0 + j * s + 1, y0 + i * s + 1, s - 2, s - 2);
        }
      }
      ctx.globalAlpha = 1;
    },
    // exam covers — a vital-sign line
    exam(ctx, w, h, c) {
      const T = frame(w, h, 0, 6, -1.4, 2.2);
      for (let k = 0; k < 5; k++) {
        ctx.strokeStyle = k === 2 ? c.b : c.a; ctx.lineWidth = k === 2 ? 1.6 : 1;
        curve(ctx, (t) => (k - 2) * 0.55 + 0.9 * beat(t * (1 + 0.1 * k) + 0.2 * k), 0, 6, 900, T);
      }
    },
  });
})();
// ── 16 (2026-12 추가)
(function () {
  const { frame, curve } = window.EMPlots.util;
  window.EMPlots.add({
    // 16 — one line through a bone scan at count fractions 5 % … 100 %: Poisson noise shrinks as 1/√(counts); the clean profile on top
    m16plot(ctx, w, h, c) {
      const asp = w / h, X1 = 4.2 * asp, T = frame(w, h, 0, X1, -0.6, 8.4);
      const hash = (k) => { const s = Math.sin(k * 12.9898 + 78.233) * 43758.5453; return 2 * (s - Math.floor(s)) - 1; };
      // vertebra-like peaks every 0.42 plus two hot spots (lesions) on a low background
      const g = (x) => {
        let v = 0.12;
        for (let k = 0; k * 0.42 < X1 + 1; k++) v += 0.32 * Math.exp(-((x - 0.2 - k * 0.42) ** 2) / 0.006);
        return v + 0.55 * Math.exp(-((x - 0.31 * X1) ** 2) / 0.01) + 0.45 * Math.exp(-((x - 0.74 * X1) ** 2) / 0.008);
      };
      // deterministic noise: hashed values every 0.025, linearly interpolated
      const nz = (x, lane) => { const u = x / 0.025, i = Math.floor(u), t = u - i; return (1 - t) * hash(i + 977 * lane) + t * hash(i + 1 + 977 * lane); };
      const ps = [0.05, 0.1, 0.2, 0.35, 0.5, 0.75, 1];
      ps.forEach((p, k) => {
        const y0 = k * 1.05;
        ctx.strokeStyle = c.a; ctx.lineWidth = 1.1; ctx.globalAlpha = 0.5 + 0.07 * k;
        curve(ctx, (x) => y0 + g(x) + 0.55 * nz(x, k) * Math.sqrt(g(x) / (60 * p)), 0, X1, 1400, T);
      });
      ctx.globalAlpha = 1; ctx.strokeStyle = c.b; ctx.lineWidth = 1.9;
      curve(ctx, (x) => 7.35 + g(x), 0, X1, 900, T);
    },
  });
})();
// ── 17 (2026-12 추가)
(function () {
  const { TAU, frame, curve } = window.EMPlots.util;
  const g = (m, s) => (x) => Math.exp(-((x - m) ** 2) / (2 * s * s)) / (s * Math.sqrt(TAU));
  window.EMPlots.add({
    // 17 — GAN training: the generator density p_G, one narrow bump at first, spreading onto the two-mode data density
    m17plot(ctx, w, h, c) {
      const asp = w / h, k = Math.max(1, asp / 1.5);
      const T = frame(w, h, -3.4 * k + 0.7, 3.4 * k + 0.7, -0.05, 0.8);
      const mix = (m1, s1, m2, s2) => (x) => 0.55 * g(m1, s1)(x) + 0.45 * g(m2, s2)(x);
      ctx.strokeStyle = c.faint; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(0, T.Y(0)); ctx.lineTo(w, T.Y(0)); ctx.stroke();
      // stages t = 0 … 6/7 of the way from N(2.7, 0.55²) to the data mixture
      for (let i = 0; i < 7; i++) {
        const t = 1 - (1 - i / 7) ** 1.5, L = (a, b) => a + (b - a) * t;
        ctx.strokeStyle = c.a; ctx.lineWidth = 1.1; ctx.globalAlpha = 0.35 + 0.09 * i;
        curve(ctx, mix(L(2.7, -1.1), L(0.55, 0.42), L(2.7, 1.2), L(0.55, 0.5)), -3.4 * k + 0.7, 3.4 * k + 0.7, 500, T);
      }
      ctx.globalAlpha = 1;
      ctx.strokeStyle = c.b; ctx.lineWidth = 1.9;
      curve(ctx, mix(-1.1, 0.42, 1.2, 0.5), -3.4 * k + 0.7, 3.4 * k + 0.7, 500, T);
    },
  });
})();
// ── 18 (2026-12 추가)
(function () {
  const { frame, curve } = window.EMPlots.util;
  window.EMPlots.add({
    // 18 — a Gaussian warped step by step into a three-bump density (one curve per step, stacked bottom to top)
    m18plot(ctx, w, h, c) {
      const asp = w / h, xr = 4.4 * Math.max(1, asp / 2.2), T = frame(w, h, -xr, xr, -0.3, 5.1);
      const phi = (x) => Math.exp(-x * x / 2) / Math.sqrt(2 * Math.PI);
      // every mixture component moves from N(0,1) to its final mean and width as τ goes 0 → 1
      const MIX = [[0.5, -2.1, 0.5], [0.2, 0.55, 0.45], [0.3, 2.3, 0.5]];
      const pdf = (u) => (x) => MIX.reduce((s, [wt, m, sd]) => { const sg = 1 + u * (sd - 1); return s + (wt * phi((x - u * m) / sg)) / sg; }, 0);
      const K = 8, gap = 0.62;
      ctx.strokeStyle = c.faint; ctx.lineWidth = 1;
      for (let j = 0; j < K; j++) { ctx.beginPath(); ctx.moveTo(T.X(-xr), T.Y(j * gap)); ctx.lineTo(T.X(xr), T.Y(j * gap)); ctx.stroke(); }
      for (let j = 0; j < K; j++) {
        const u = Math.sqrt(j / (K - 1)), p = pdf(u), top = j === K - 1;
        ctx.strokeStyle = top ? c.b : c.a; ctx.lineWidth = top ? 1.9 : 1.1; ctx.globalAlpha = top ? 1 : 0.45 + 0.07 * j;
        curve(ctx, (x) => j * gap + 1.6 * p(x), -4.6, 4.6, 400, T);
      }
      ctx.globalAlpha = 1;
    },
  });
})();
// ── 19 (2026-12 추가)
(function () {
  const { TAU, frame, param } = window.EMPlots.util;
  window.EMPlots.add({
    // 19 — VAE latent space: prior N(0, I) contours, encoder posteriors q(z|x) as 1σ ellipses, and an interpolation path through their means
    m19plot(ctx, w, h, c) {
      const asp = w / h, H = 3.1 * Math.max(1, 1.05 / asp), T = frame(w, h, -H * asp, H * asp, -H, H);
      const ell = (mx, my, a, b, th) => param(ctx, (t) => mx + a * Math.cos(t) * Math.cos(th) - b * Math.sin(t) * Math.sin(th),
        (t) => my + a * Math.cos(t) * Math.sin(th) + b * Math.sin(t) * Math.cos(th), 0, TAU, 160, T);
      ctx.strokeStyle = c.faint; ctx.lineWidth = 1;
      [1, 2, 3].forEach((r) => ell(0, 0, r, r, 0));
      const Q = [[-1.9, 0.7, 0.55, 0.32, 0.5], [-1.0, -0.9, 0.48, 0.3, -0.3], [-0.2, 0.9, 0.6, 0.36, 0.9], [0.5, -0.3, 0.62, 0.42, 0.2],
        [1.3, 1.1, 0.46, 0.3, -0.7], [1.8, -1.2, 0.5, 0.34, 0.4], [-2.5, -1.6, 0.4, 0.28, 1.1], [2.6, 0.2, 0.42, 0.3, -0.2]];
      Q.forEach(([mx, my, a, b, th], k) => {
        ctx.strokeStyle = k === 3 ? c.b : c.a; ctx.lineWidth = k === 3 ? 1.9 : 1.1;
        ell(mx, my, a, b, th);
      });
      // decoded walk: a smooth curve through the posterior means (Catmull-Rom)
      const P = [Q[6], Q[0], Q[2], Q[3], Q[4], Q[7]].map((q) => [q[0], q[1]]);
      ctx.strokeStyle = c.a; ctx.lineWidth = 1.1; ctx.setLineDash([5, 4]);
      ctx.beginPath();
      for (let i = 0; i + 1 < P.length; i++) {
        const p0 = P[Math.max(0, i - 1)], p1 = P[i], p2 = P[i + 1], p3 = P[Math.min(P.length - 1, i + 2)];
        for (let k = 0; k <= 24; k++) {
          const t = k / 24, t2 = t * t, t3 = t2 * t;
          const f = (a, b, cc, d) => 0.5 * (2 * b + (-a + cc) * t + (2 * a - 5 * b + 4 * cc - d) * t2 + (-a + 3 * b - 3 * cc + d) * t3);
          const x = f(p0[0], p1[0], p2[0], p3[0]), y = f(p0[1], p1[1], p2[1], p3[1]);
          i || k ? ctx.lineTo(T.X(x), T.Y(y)) : ctx.moveTo(T.X(x), T.Y(y));
        }
      }
      ctx.stroke(); ctx.setLineDash([]);
    },
  });
})();
// ── 20 (2026-12 추가)
(function () {
  const { TAU, frame, curve } = window.EMPlots.util;
  window.EMPlots.add({
    // 20 — a 1-D data density pushed through the diffusion kernel q(z_t|x) = N(√α_t x, (1−α_t)): it blurs into N(0, 1)
    m20plot(ctx, w, h, c) {
      const asp = w / h, mix = [[0.45, -1.3, 0.2], [0.3, 0.5, 0.16], [0.25, 1.7, 0.24]];
      const q = (a) => (z) => mix.reduce((s, [p, m, sd]) => { const v = a * sd * sd + 1 - a; return s + p * Math.exp(-((z - Math.sqrt(a) * m) ** 2) / (2 * v)) / Math.sqrt(TAU * v); }, 0);
      const al = [1, 0.97, 0.9, 0.78, 0.6, 0.4, 0.2, 0];
      const half = Math.max(2.9, 3.4 * asp / 1.6), T = frame(w, h, -half + 0.2, half + 0.2, -0.05, 0.42 * (al.length - 1) + 1.05);
      ctx.strokeStyle = c.faint; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(T.X(-20), T.Y(0)); ctx.lineTo(T.X(20), T.Y(0)); ctx.stroke();
      // bottom: data; each line above is one more stretch of forward diffusion
      al.forEach((a, k) => {
        ctx.strokeStyle = k === 0 ? c.b : c.a; ctx.lineWidth = k === 0 ? 1.9 : 1.1; ctx.globalAlpha = k === 0 ? 1 : 0.55 + 0.05 * k;
        curve(ctx, (z) => 0.42 * k + q(a)(z), -20, 20, 900, T);
      });
      ctx.globalAlpha = 1;
    },
  });
})();
