/* 기초회로이론 단원 표지: 각 단원을 정의하는 곡선족 (그리는 틀은 core/plots.js) */
// ── 01
(function () {
  const { frame, curve } = window.EMPlots.util;
  window.EMPlots.add({
    // 01 — iso-power hyperbolas v·i = p in the v–i plane: quadrants 1 and 3 absorb, 2 and 4 deliver
    ci01(ctx, w, h, c) {
      const asp = w / h, X = 1.7 * asp, T = frame(w, h, -X, X, -1.7, 1.7);
      ctx.strokeStyle = c.faint; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(T.X(-X), T.Y(0)); ctx.lineTo(T.X(X), T.Y(0)); ctx.moveTo(T.X(0), T.Y(-1.7)); ctx.lineTo(T.X(0), T.Y(1.7)); ctx.stroke();
      [0.12, 0.35, 0.8].forEach((p, k) => [1, -1].forEach((s) => {
        const hi = k === 1 && s === 1;
        ctx.strokeStyle = hi ? c.b : c.a; ctx.lineWidth = hi ? 1.9 : 1.1;
        curve(ctx, (v) => (s * p) / v, p / 1.8, X, 240, T); // v > 0 branch
        curve(ctx, (v) => (s * p) / v, -X, -p / 1.8, 240, T); // v < 0 branch
      }));
    },
  });
})();
// ── 02
(function () {
  const { frame, curve } = window.EMPlots.util;
  window.EMPlots.add({
    // 02 — element characteristics in the i–v plane: resistor lines v = Ri, a resistor that bends at large current,
    // an ideal voltage source (horizontal) and an ideal current source (vertical)
    ci02(ctx, w, h, c) {
      const asp = w / h, X = 1.5 * asp, T = frame(w, h, -X, X, -1.5, 1.5);
      const line = (x1, y1, x2, y2) => { ctx.beginPath(); ctx.moveTo(T.X(x1), T.Y(y1)); ctx.lineTo(T.X(x2), T.Y(y2)); ctx.stroke(); };
      ctx.strokeStyle = c.faint; ctx.lineWidth = 1; line(-X, 0, X, 0); line(0, -1.5, 0, 1.5);
      ctx.strokeStyle = c.a; ctx.lineWidth = 1.1;
      [0.3, 0.55, 1.6, 3.2].forEach((r) => curve(ctx, (i) => r * i, -X, X, 2, T));
      line(-X, 1.15, X, 1.15); // ideal voltage source
      line(1.25, -1.5, 1.25, 1.5); // ideal current source
      curve(ctx, (i) => (i < 0 ? NaN : 1.0 - 0.25 * Math.exp(4 * (i - 1.05))), 0, X, 200, T); // a battery that droops past its limit
      ctx.strokeStyle = c.b; ctx.lineWidth = 1.9;
      curve(ctx, (i) => 0.95 * Math.tanh(i), -X, X, 240, T); // a resistor, linear only near the origin
    },
  });
})();
// ── 03
(function () {
  const { frame, curve } = window.EMPlots.util;
  window.EMPlots.add({
    // 03 — loaded potentiometer divider: v_o/v_s against the wiper position a for load ratios k = R_L/R_p
    ci03(ctx, w, h, c) {
      const asp = w / h, half = 0.62 * Math.max(1, asp / 1.2), T = frame(w, h, 0.5 - half, 0.5 + half, -0.1, 1.1);
      ctx.strokeStyle = c.faint; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(T.X(0), T.Y(0)); ctx.lineTo(T.X(1), T.Y(0)); ctx.lineTo(T.X(1), T.Y(1)); ctx.stroke();
      const ratio = (k) => (a) => { const p = (a * k) / (a + k); return p / (1 - a + p); };
      [Infinity, 2, 0.5, 0.25, 0.12, 0.05].forEach((k, n) => {
        const hi = n === 2;
        ctx.strokeStyle = hi ? c.b : c.a; ctx.lineWidth = hi ? 1.9 : 1.1;
        curve(ctx, k === Infinity ? (a) => a : ratio(k), 0, 1, 240, T);
      });
    },
  });
})();
// ── 04
/* 기초회로이론 04 표지: (v_a, v_b) 평면의 노드 방정식 직선들. 노드 a의 KCL 3v_a − v_b = i_s (i_s = 1…5)와 노드 b의 KCL v_b = v_a·R_3/(1 + R_3) (R_3 다섯 개), i_s = 4 강조 */
(function () {
  const { frame, curve } = window.EMPlots.util;
  window.EMPlots.add({
    // 04 — two families of KCL lines for R1 = 1, R2 = 0.5: each crossing is a solution (v_a, v_b); the bold line i_s = 4 meets R3 = 0.5 at (1.5, 0.5)
    ci04(ctx, w, h, c) {
      const asp = w / h, X = -0.25 + Math.max(2.8, 2 * asp), T = frame(w, h, -0.25, X, -0.25, 1.75);
      ctx.strokeStyle = c.faint; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(T.X(-0.25), T.Y(0)); ctx.lineTo(T.X(X), T.Y(0)); ctx.moveTo(T.X(0), T.Y(-0.25)); ctx.lineTo(T.X(0), T.Y(1.75)); ctx.stroke();
      [0.25, 0.5, 1, 2, 4].forEach((r3) => { ctx.strokeStyle = c.a; ctx.lineWidth = 1.1; curve(ctx, (va) => (va * r3) / (1 + r3), 0, X, 2, T); });
      [1, 2, 3, 4, 5].forEach((is) => {
        const hi = is === 4;
        ctx.strokeStyle = hi ? c.b : c.a; ctx.lineWidth = hi ? 1.9 : 1.1;
        curve(ctx, (va) => 3 * va - is, (is - 0.25) / 3, (is + 1.75) / 3, 2, T);
      });
    },
  });
})();
// ── 05
/* 기초회로이론 05 표지: 이득 K가 다른 증폭기의 입출력 특성 v_o = K v_in을 ±v_sat에서 자른 꺾은선 일곱 개, K = 4 강조 */
(function () {
  const { frame, curve } = window.EMPlots.util;
  window.EMPlots.add({
    // 05 — v_o = clip(K v_in, −1, 1) for inverting and noninverting gains; the faint lines are ±v_sat and the axes
    ci05(ctx, w, h, c) {
      const asp = w / h, X = 1.3 * asp, T = frame(w, h, -X, X, -1.3, 1.3);
      const seg = (x1, y1, x2, y2) => { ctx.beginPath(); ctx.moveTo(T.X(x1), T.Y(y1)); ctx.lineTo(T.X(x2), T.Y(y2)); ctx.stroke(); };
      ctx.strokeStyle = c.faint; ctx.lineWidth = 1;
      seg(-X, 0, X, 0); seg(0, -1.3, 0, 1.3); seg(-X, 1, X, 1); seg(-X, -1, X, -1);
      [-5, -1.8, -0.8, 0.6, 1.5, 4, 11].forEach((K) => {
        const hi = K === 4;
        ctx.strokeStyle = hi ? c.b : c.a; ctx.lineWidth = hi ? 1.9 : 1.1;
        curve(ctx, (v) => Math.max(-1, Math.min(1, K * v)), -X, X, 600, T);
      });
    },
  });
})();
// ── 06
/* 기초회로이론 06 표지: 구형파 전압을 RC로 받은 커패시터 전압(주기 정상상태), 시정수 일곱 개, τ = 0.38 강조 */
(function () {
  const { frame, curve } = window.EMPlots.util;
  window.EMPlots.add({
    // 06 — square wave ±1 (half period 1) through R into C: v = ±1 ∓ (1 + Vp)e^{-t'/τ} with Vp = tanh(1/(2τ))
    ci06(ctx, w, h, c) {
      const asp = w / h, tmax = Math.max(2.4, 2.3 * asp), T = frame(w, h, -0.15, tmax, -1.3, 1.3);
      const sq = (t) => (Math.floor(t) % 2 === 0 ? 1 : -1);
      ctx.strokeStyle = c.faint; ctx.lineWidth = 1;
      curve(ctx, () => 0, -0.15, tmax, 2, T);
      ctx.beginPath();
      for (let k = 0; k <= Math.ceil(tmax); k++) { const s = sq(k + 0.5); ctx.moveTo(T.X(k), T.Y(-s)); ctx.lineTo(T.X(k), T.Y(s)); ctx.lineTo(T.X(Math.min(k + 1, tmax)), T.Y(s)); }
      ctx.stroke();
      [0.06, 0.12, 0.22, 0.38, 0.6, 1.0, 1.8].forEach((tau) => {
        const hi = tau === 0.38, vp = Math.tanh(1 / (2 * tau));
        ctx.strokeStyle = hi ? c.b : c.a; ctx.lineWidth = hi ? 1.9 : 1.1;
        curve(ctx, (t) => { const s = sq(t), tp = t - Math.floor(t); return s - s * (1 + vp) * Math.exp(-tp / tau); }, 0, tmax, 900, T);
      });
    },
  });
})();
// ── 07
/* 기초회로이론 07 표지: 1 − e^{-t/τ}와 e^{-t/τ}를 시정수 여섯 개로, τ = 0.5 쌍과 그 접선 강조 */
(function () {
  const { frame, curve } = window.EMPlots.util;
  window.EMPlots.add({
    // 07 — x(t) = x(∞) + [x(0) − x(∞)]e^{-t/τ}: charging (0 → 1) and discharging (1 → 0) for six τ; the bold pair's tangents at 0 meet the final values at t = τ
    ci07(ctx, w, h, c) {
      const asp = w / h, tmax = Math.max(2.4, Math.min(2 * asp, 6)), T = frame(w, h, -0.1, tmax, -0.14, 1.14), hiT = 0.5;
      const seg = (x1, y1, x2, y2) => { ctx.beginPath(); ctx.moveTo(T.X(x1), T.Y(y1)); ctx.lineTo(T.X(x2), T.Y(y2)); ctx.stroke(); };
      ctx.strokeStyle = c.faint; ctx.lineWidth = 1;
      seg(-0.1, 0, tmax, 0); seg(-0.1, 1, tmax, 1); seg(0, -0.14, 0, 1.14);
      seg(0, 0, hiT, 1); seg(0, 1, hiT, 0); seg(hiT, -0.06, hiT, 1.06);
      [0.18, 0.3, hiT, 0.8, 1.3, 2.1].forEach((tau) => {
        const hi = tau === hiT;
        ctx.strokeStyle = hi ? c.b : c.a; ctx.lineWidth = hi ? 1.9 : 1.1;
        curve(ctx, (t) => 1 - Math.exp(-t / tau), 0, tmax, 500, T);
        curve(ctx, (t) => Math.exp(-t / tau), 0, tmax, 500, T);
      });
    },
  });
})();
// ── 08
/* 기초회로이론 08 표지: 감쇠비를 2.5에서 0.1까지 줄인 2차 회로의 고유 응답, 임계감쇠 강조 */
(function () {
  const { frame, curve } = window.EMPlots.util;
  window.EMPlots.add({
    // 08 — x'' + 2ζx' + x = 0, x(0) = 1, x'(0) = 0: overdamped (top) through critical (bold) to lightly damped ringing
    ci08(ctx, w, h, c) {
      const asp = w / h, tmax = 7.5 * asp, T = frame(w, h, -0.4, tmax, -0.95, 1.2);
      ctx.strokeStyle = c.faint; ctx.lineWidth = 1;
      curve(ctx, () => 0, -0.4, tmax, 2, T);
      ctx.beginPath(); ctx.moveTo(T.X(0), T.Y(-0.95)); ctx.lineTo(T.X(0), T.Y(1.2)); ctx.stroke();
      const nat = (z) => {
        if (z === 1) return (t) => (1 + t) * Math.exp(-t);
        if (z > 1) { const r = Math.sqrt(z * z - 1), s1 = -z + r, s2 = -z - r; return (t) => (s2 * Math.exp(s1 * t) - s1 * Math.exp(s2 * t)) / (s2 - s1); }
        const wd = Math.sqrt(1 - z * z);
        return (t) => Math.exp(-z * t) * (Math.cos(wd * t) + (z / wd) * Math.sin(wd * t));
      };
      [2.5, 1.6, 1, 0.7, 0.45, 0.3, 0.18, 0.1].forEach((z) => {
        const hi = z === 1;
        ctx.strokeStyle = hi ? c.b : c.a; ctx.lineWidth = hi ? 1.9 : 1.1;
        curve(ctx, nat(z), 0, tmax, 500, T);
      });
    },
  });
})();
// ── 09
(function () {
  const { TAU, frame, curve } = window.EMPlots.util;
  window.EMPlots.add({
    // 09 — rotating phasors on a circle and their shadows: sinusoids differing only in amplitude and phase
    ci09(ctx, w, h, c) {
      // keep at least ~2.6 units of waveform beside the circle; on narrow canvases grow the world vertically instead
      const asp = w / h, W = Math.max(2.9 * asp, 5.4), yr = W / (2 * asp), x1 = -1.45 + W, T = frame(w, h, -1.45, x1, -yr, yr);
      const x0 = 1.35, k0 = TAU / Math.max((x1 - x0) / 1.6, 0.8);
      const seg = (a, b, p, q) => { ctx.beginPath(); ctx.moveTo(T.X(a), T.Y(b)); ctx.lineTo(T.X(p), T.Y(q)); ctx.stroke(); };
      ctx.strokeStyle = c.faint; ctx.lineWidth = 1;
      seg(-1.3, 0, x1, 0); seg(0, -1.3, 0, 1.3); seg(x0, -1.3, x0, 1.3);
      ctx.beginPath(); ctx.arc(T.X(0), T.Y(0), T.X(1) - T.X(0), 0, TAU); ctx.stroke();
      for (let k = 0; k < 8; k++) {
        const r = 1 - 0.05 * k, th = (k * 40 * Math.PI) / 180, hi = k === 2;
        ctx.strokeStyle = hi ? c.b : c.a; ctx.lineWidth = hi ? 1.9 : 1.1;
        seg(0, 0, r * Math.cos(th), r * Math.sin(th));
        curve(ctx, (x) => r * Math.sin(th + k0 * (x - x0)), x0, x1, 240, T);
        if (hi) { ctx.lineWidth = 1; seg(r * Math.cos(th), r * Math.sin(th), x0, r * Math.sin(th)); }
      }
    },
  });
})();
// ── 10
(function () {
  const { TAU, frame, curve } = window.EMPlots.util;
  window.EMPlots.add({
    // 10 — instantaneous power p = cos(th) + cos(2wt - th) for phase angles 0..90 deg: every curve swings at 2w, the mean cos(th) sinks to 0
    ci10(ctx, w, h, c) {
      const asp = w / h, T = frame(w, h, 0, 1.6 * TAU * asp / 1.5, -1.25, 2.25);
      ctx.strokeStyle = c.faint; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(T.X(0), T.Y(0)); ctx.lineTo(T.X(9 * TAU), T.Y(0)); ctx.stroke();
      const n = 7;
      for (let k = 0; k < n; k++) {
        const th = (Math.PI / 2) * (k / (n - 1)), hi = k === 4;
        ctx.strokeStyle = hi ? c.b : c.a; ctx.lineWidth = hi ? 1.9 : 1.1;
        curve(ctx, (x) => Math.cos(th) + Math.cos(2 * x - th), 0, 1.6 * TAU * asp / 1.5, 600, T);
      }
    },
  });
})();
// ── 11
(function () {
  const { frame, curve } = window.EMPlots.util;
  window.EMPlots.add({
    // 11 — Bode magnitude of a second-order low-pass factor against log10(w/w0) for several damping ratios, with its asymptote
    ci11(ctx, w, h, c) {
      const asp = w / h, X = 1.1 * asp / 1.5, T = frame(w, h, -X, X, -46, 26);
      const db = (x, z) => { const u = Math.pow(10, x); return -10 * Math.log10((1 - u * u) ** 2 + (2 * z * u) ** 2); };
      ctx.strokeStyle = c.faint; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(T.X(-X), T.Y(0)); ctx.lineTo(T.X(X), T.Y(0)); ctx.stroke();
      [0.06, 0.1, 0.16, 0.25, 0.4, 0.6, 0.85].forEach((z) => { ctx.strokeStyle = c.a; ctx.lineWidth = 1.1; curve(ctx, (x) => db(x, z), -X, X, 500, T); });
      ctx.strokeStyle = c.b; ctx.lineWidth = 1.9;
      ctx.beginPath(); ctx.moveTo(T.X(-X), T.Y(0)); ctx.lineTo(T.X(0), T.Y(0)); ctx.lineTo(T.X(X), T.Y(-40 * X)); ctx.stroke();
    },
  });
})();
