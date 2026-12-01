/* 기초전자회로 단원 표지: 각 단원을 정의하는 곡선족 (그리는 틀은 core/plots.js) */
// ── 01
(function () {
  const { frame, curve } = window.EMPlots.util;
  window.EMPlots.add({
    // 01 — one bit stream drawn through ever slower RC responses: square digital edges melt into a smooth analog wave
    el01(ctx, w, h, c) {
      const asp = w / h, bits = [0, 1, 1, 0, 1, 0, 0, 1, 1, 1, 0, 1, 0, 0, 1, 0, 1, 1, 0, 1];
      const nb = Math.min(bits.length, Math.max(5, Math.round(3.2 * asp + 1)));
      const T = frame(w, h, -0.3, nb + 0.3, -0.55, 1.55);
      const wave = (tau) => (t) => {
        let v = 0;
        const n = Math.max(0, Math.min(Math.floor(t), bits.length - 1));
        for (let k = 0; k < n; k++) v = bits[k] + (v - bits[k]) * Math.exp(-1 / tau);
        return bits[n] + (v - bits[n]) * Math.exp(-(Math.max(t, 0) - n) / tau);
      };
      ctx.strokeStyle = c.faint; ctx.lineWidth = 1;
      [0, 1].forEach((y) => curve(ctx, () => y, -0.3, nb + 0.3, 2, T));
      const taus = [0.015, 0.05, 0.1, 0.17, 0.26, 0.38, 0.55, 0.8, 1.15];
      taus.forEach((tau, i) => {
        const hi = i === 4;
        ctx.strokeStyle = hi ? c.b : c.a; ctx.lineWidth = hi ? 1.9 : 1.1;
        curve(ctx, wave(tau), 0, nb, Math.round(nb * 90), T);
      });
    },
  });
})();
// ── 02
(function () {
  const { frame, curve } = window.EMPlots.util;
  window.EMPlots.add({
    // 02 — diode exponentials I_S(e^{V/V_T} − 1) for I_S stepped by decades: each curve sits about 60 mV left of the last
    el02(ctx, w, h, c) {
      const asp = w / h, VT = 0.026, n = Math.max(6, Math.min(11, Math.round(4 * asp)));
      const von = (IS) => VT * Math.log(1e-3 / IS); // voltage where the curve reaches 1 mA
      const x1 = von(1e-17) + 0.05, x0 = von(1e-17 * 10 ** (n - 1)) - 0.14;
      const T = frame(w, h, x0, x1, -0.12, 1.15);
      ctx.strokeStyle = c.faint; ctx.lineWidth = 1;
      curve(ctx, () => 0, x0, x1, 2, T);
      for (let k = 0; k < n; k++) {
        const IS = 1e-17 * 10 ** k, hi = k === Math.floor(n / 2);
        ctx.strokeStyle = hi ? c.b : c.a; ctx.lineWidth = hi ? 1.9 : 1.1;
        curve(ctx, (v) => (IS * (Math.exp(v / VT) - 1)) / 1e-3, x0, Math.min(x1, von(IS / 1.3)), 260, T);
      }
    },
  });
})();
// ── 03
(function () {
  const { frame, curve } = window.EMPlots.util;
  window.EMPlots.add({
    // 03 — two-sided diode clippers (constant-voltage model): slope 1 inside ±V_D,on, then slope R2/(R1+R2) from 0 to 1 outside
    el03(ctx, w, h, c) {
      const asp = w / h, xm = Math.max(2.2, 1.5 * asp), ym = 2.1, T = frame(w, h, -xm, xm, -ym, ym), k0 = 0.55;
      ctx.strokeStyle = c.faint; ctx.lineWidth = 1;
      curve(ctx, () => 0, -xm, xm, 2, T);
      ctx.beginPath(); ctx.moveTo(T.X(0), T.Y(-ym)); ctx.lineTo(T.X(0), T.Y(ym)); ctx.stroke();
      [0, 0.08, 0.18, 0.3, 0.45, 0.62, 0.8, 1].forEach((s, i) => {
        const hi = i === 3;
        ctx.strokeStyle = hi ? c.b : c.a; ctx.lineWidth = hi ? 1.9 : 1.1;
        curve(ctx, (v) => (Math.abs(v) < k0 ? v : Math.sign(v) * (k0 + s * (Math.abs(v) - k0))), -xm, xm, 400, T);
      });
    },
  });
})();
// ── 04
(function () {
  const { frame, curve } = window.EMPlots.util;
  window.EMPlots.add({
    // 04 — half-wave rectifier with a capacitor: the output follows the sine to its peak, then sags as RC discharges; six time constants
    el04(ctx, w, h, c) {
      const asp = w / h, tm = Math.max(2.2, 1.6 * asp), T = frame(w, h, -0.05, tm, -1.15, 1.2);
      ctx.strokeStyle = c.faint; ctx.lineWidth = 1;
      curve(ctx, () => 0, -0.05, tm, 2, T);
      curve(ctx, (t) => Math.sin(2 * Math.PI * t), 0, tm, 400, T);
      [0.12, 0.25, 0.5, 1, 2, 5].forEach((tau, i) => {
        const hi = i === 3, n = 800, dt = tm / n, ys = [];
        let v = 0;
        for (let k = 0; k <= n; k++) { const u = Math.sin(2 * Math.PI * k * dt) - 0.08; v = u > v ? u : v * Math.exp(-dt / tau); ys.push(v); }
        ctx.strokeStyle = hi ? c.b : c.a; ctx.lineWidth = hi ? 1.9 : 1.1;
        curve(ctx, (t) => ys[Math.round(t / dt)], 0, tm, n, T);
      });
    },
  });
})();
// ── 05
(function () {
  const { TAU, frame, curve } = window.EMPlots.util;
  window.EMPlots.add({
    // 05 — BJT output characteristics: I_C–V_CE for eight equal V_BE steps (geometric current steps), saturation knee,
    // Early slope, and the extrapolations that all meet at V_CE = −V_A
    el05(ctx, w, h, c) {
      const asp = w / h, VA = 6, vmax = 5, xr = Math.max(12, 4.6 * asp);
      // tall plates: stretch the current axis only part of the way, so the Early slopes stay gentle
      const yr = 2.56 * Math.max(1, Math.pow(2.2 / asp, 0.6)), y0 = -0.16 - (yr - 2.56) * 0.45;
      const x0 = -VA - 0.5 - (xr - 12) / 2, T = frame(w, h, x0, x0 + xr, y0, y0 + yr);
      const line = (x1, y1, x2, y2) => { ctx.beginPath(); ctx.moveTo(T.X(x1), T.Y(y1)); ctx.lineTo(T.X(x2), T.Y(y2)); ctx.stroke(); };
      ctx.strokeStyle = c.faint; ctx.lineWidth = 1;
      line(x0, 0, x0 + xr, 0); line(0, y0, 0, y0 + yr);
      const I0 = [0, 1, 2, 3, 4, 5, 6, 7].map((k) => 0.3 * Math.pow(1.22, k)), hi = 5;
      ctx.setLineDash([3, 4]);
      I0.forEach((i0) => line(-VA, 0, 0, i0));
      ctx.setLineDash([]);
      I0.forEach((i0, k) => {
        ctx.strokeStyle = k === hi ? c.b : c.a; ctx.lineWidth = k === hi ? 1.9 : 1.1;
        curve(ctx, (v) => i0 * (1 + v / VA) * (1 - Math.exp(-v / 0.12)), 0, vmax, 260, T);
      });
      ctx.fillStyle = c.b; ctx.beginPath(); ctx.arc(T.X(-VA), T.Y(0), 3, 0, TAU); ctx.fill();
    },
  });
})();
// ── 06
(function () {
  const { frame, curve } = window.EMPlots.util;
  window.EMPlots.add({
    // 06 — BJT output characteristics I_C(V_CE) for five base currents, crossed by load lines I_C = (V_CC − V_CE)/R_C for four R_C
    el06(ctx, w, h, c) {
      const asp = w / h, xm = Math.max(3.5, 2.3 * asp), T = frame(w, h, -0.15, xm, -0.25, 3.1);
      ctx.strokeStyle = c.faint; ctx.lineWidth = 1;
      curve(ctx, () => 0, -0.15, xm, 2, T);
      ctx.beginPath(); ctx.moveTo(T.X(0), T.Y(-0.25)); ctx.lineTo(T.X(0), T.Y(3.1)); ctx.stroke();
      // output characteristics: saturation knee, then a gentle Early slope (V_A = 20)
      ctx.strokeStyle = c.a; ctx.lineWidth = 1.1;
      [0.5, 1, 1.5, 2, 2.5].forEach((ik) => curve(ctx, (v) => ik * (1 - Math.exp(-v / 0.12)) * (1 + v / 20), 0, xm, 300, T));
      // load lines from V_CC = 3: R_C in kΩ, the 1 kΩ line highlighted
      [0.75, 1, 1.5, 2.5].forEach((rc) => {
        const hi = rc === 1;
        ctx.strokeStyle = hi ? c.b : c.a; ctx.lineWidth = hi ? 1.9 : 1.1;
        curve(ctx, (v) => (3 - v) / rc, 0, 3, 2, T);
      });
    },
  });
})();
// ── 07
/* 기초전자회로 07 표지: CE 단의 전압 전달 곡선족 */
(function () {
  const { frame, curve } = window.EMPlots.util;
  window.EMPlots.add({
    // 07 — CE voltage-transfer curves Vout = VCC − RC·IS·e^(Vin/VT), floored softly at VCE,sat, for eight RC in a geometric
    // series: a larger RC moves the drop to a smaller Vin and makes it steeper. The spacing widens with the aspect ratio
    el07(ctx, w, h, c) {
      const asp = w / h, VT = 0.026, VCC = 1.8, IS = 1e-16, sat = 0.12, s = 0.03, xc = 0.765;
      const hx = 0.12 * Math.sqrt(Math.max(asp, 0.6) / 1.4), hy = 1.15, yc = 0.85;
      const T = frame(w, h, xc - hx, xc + hx, yc - hy, yc + hy);
      const line = (x1, y1, x2, y2) => { ctx.beginPath(); ctx.moveTo(T.X(x1), T.Y(y1)); ctx.lineTo(T.X(x2), T.Y(y2)); ctx.stroke(); };
      ctx.strokeStyle = c.faint; ctx.lineWidth = 1;
      line(xc - hx, 0, xc + hx, 0); line(xc - hx, VCC, xc + hx, VCC);
      const vo = (RC) => (x) => { const v = VCC - RC * IS * Math.exp(x / VT); return sat + s * Math.log1p(Math.exp((v - sat) / s)); };
      const lnk = Math.max(Math.log(1.3), (1.2 * hx - 0.07) / (7 * VT));
      const Rmid = (VCC - (VCC + sat) / 2) / (IS * Math.exp(xc / VT));
      for (let i = 0; i < 8; i++) {
        const hi = i === 4;
        ctx.strokeStyle = hi ? c.b : c.a; ctx.lineWidth = hi ? 1.9 : 1.1;
        curve(ctx, vo(Rmid * Math.exp(lnk * (i - 3.5))), xc - hx, xc + hx, 500, T);
      }
    },
  });
})();
// ── 08
(function () {
  const { frame, curve } = window.EMPlots.util;
  window.EMPlots.add({
    // 08 — NMOS I_D–V_DS family: triode parabola up to V_DS = V_ov, then a slightly tilted saturation line;
    // the boundary parabola I_D = V_DS^2/2 through the knees is highlighted
    el08(ctx, w, h, c) {
      const asp = w / h, xr = Math.max(1.5, 1.05 * asp), T = frame(w, h, -0.06 * xr, xr, -0.04, 0.47), lam = 0.06;
      ctx.strokeStyle = c.faint; ctx.lineWidth = 1;
      curve(ctx, () => 0, -1, xr, 2, T);
      ctx.beginPath(); ctx.moveTo(T.X(0), T.Y(-0.04)); ctx.lineTo(T.X(0), T.Y(0.47)); ctx.stroke();
      [0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9].forEach((u) => {
        ctx.strokeStyle = c.a; ctx.lineWidth = 1.1;
        curve(ctx, (v) => (v < u ? u * v - v * v / 2 : (u * u / 2) * (1 + lam * (v - u))), 0, xr, 300, T);
      });
      ctx.strokeStyle = c.b; ctx.lineWidth = 1.9;
      curve(ctx, (v) => v * v / 2, 0, 0.93, 200, T);
    },
  });
})();
// ── 09
(function () {
  const { frame, curve } = window.EMPlots.util;
  window.EMPlots.add({
    // 09 — common-source transfer curves V_out(V_in) for growing ½·μnCox(W/L)·R_D (V_DD = 1, V_TH = 0.25):
    // flat at V_DD in cut-off, the square-law fall in saturation, the flattening triode tail; the boundary V_out = V_in − V_TH is faint
    el09(ctx, w, h, c) {
      const asp = w / h, xr = Math.max(1, 0.62 * asp), T = frame(w, h, -0.04 * xr, xr, -0.06, 1.12), vt = 0.25;
      const vtc = (a) => (vi) => {
        const u = vi - vt;
        if (u <= 0) return 1;
        const vs = 1 - a * u * u;
        if (vs >= u) return vs;
        const b = 2 * a * u + 1;
        return (b - Math.sqrt(b * b - 4 * a)) / (2 * a);
      };
      ctx.strokeStyle = c.faint; ctx.lineWidth = 1;
      curve(ctx, () => 0, -1, xr, 2, T);
      curve(ctx, (x) => x - vt, vt, Math.min(xr, 1.1 + vt), 2, T);
      [1.5, 2.5, 4, 6, 9, 14, 22, 36].forEach((a, i) => {
        ctx.strokeStyle = i === 4 ? c.b : c.a; ctx.lineWidth = i === 4 ? 1.9 : 1.1;
        curve(ctx, vtc(a), 0, xr, 400, T);
      });
    },
  });
})();
// ── 10
(function () {
  const { frame, curve } = window.EMPlots.util;
  window.EMPlots.add({
    // 10 — closed-loop gain of a noninverting amplifier vs open-loop gain A0 (log-log): G0/(1+G0/A0) for G0 = 1 … 3000
    el10(ctx, w, h, c) {
      const asp = w / h, x1 = Math.max(6.6, 4.4 * asp) - 0.3, T = frame(w, h, -0.3, x1, -0.5, 4.1);
      ctx.strokeStyle = c.faint; ctx.lineWidth = 1;
      curve(ctx, () => 0, -0.3, x1, 2, T);
      curve(ctx, (x) => x, 0, 4.1, 2, T); // the open-loop asymptote G = A0
      [1, 3, 10, 30, 100, 300, 1000, 3000].forEach((g) => {
        const hi = g === 100;
        ctx.strokeStyle = hi ? c.b : c.a; ctx.lineWidth = hi ? 1.9 : 1.1;
        curve(ctx, (x) => Math.log10(g / (1 + g / 10 ** x)), 0, x1, 240, T);
      });
    },
  });
})();
// ── 11
/* 기초전자회로 11 표지: W_p/W_n 비를 바꿔 가며 그린 CMOS 인버터의 전압 전달 곡선 */
(function () {
  const { frame, curve } = window.EMPlots.util;
  window.EMPlots.add({
    // 11 — CMOS inverter VTCs for several W_p/W_n (μn = 2.5μp): the switching threshold walks right as the PMOS grows
    el11(ctx, w, h, c) {
      const asp = w / h, VDD = 1.8, Vt = 0.4, lam = 0.12, s = 2.3;
      const hx = (asp >= 1 ? s * asp : s) / 2, hy = (asp >= 1 ? s : s / asp) / 2;
      const T = frame(w, h, 0.9 - hx, 0.9 + hx, 0.9 - hy, 0.9 + hy);
      const sq = (ov, vds) => (ov <= 0 ? 0 : vds < ov ? ov * vds - (vds * vds) / 2 : (ov * ov) / 2);
      const vtc = (r) => (v) => {
        let lo = 0, hi = VDD;
        const f = (o) => sq(v - Vt, o) * (1 + lam * o) - r * sq(VDD - v - Vt, VDD - o) * (1 + lam * (VDD - o));
        for (let i = 0; i < 40; i++) { const m = (lo + hi) / 2; if (f(m) > 0) hi = m; else lo = m; }
        return (lo + hi) / 2;
      };
      ctx.strokeStyle = c.faint; ctx.lineWidth = 1;
      curve(ctx, () => 0, -1, VDD + 0.3, 2, T);
      ctx.beginPath(); ctx.moveTo(T.X(0), T.Y(-0.1)); ctx.lineTo(T.X(0), T.Y(1.95)); ctx.stroke();
      curve(ctx, (v) => v, 0, VDD, 2, T);
      [0.4, 0.8, 1.4, 2.5, 4.5, 8, 14].forEach((wr) => {
        const hi = wr === 2.5;
        ctx.strokeStyle = hi ? c.b : c.a; ctx.lineWidth = hi ? 1.9 : 1.1;
        curve(ctx, vtc(wr / 2.5), 0, VDD, 360, T);
      });
    },
  });
})();
