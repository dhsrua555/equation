/* 시험 대비 문제 풀이 — 기초전자회로 「Problems for Final Exam」 12–21쪽(교재 Razavi 연습문제 8.11, 8.26, 8.32, 8.34, 8.57, 16.3, 16.14, 16.35, 16.50, 16.52).
   받은 자료에는 풀이가 없어 모두 새로 풀었습니다. 문제는 교재 문장을 한국어로 옮겼고, 그림은 core/figkit.js(FK)로 다시 그렸습니다.
   식은 무작위 소자값에서 노드 방정식을 수치로 푼 값과, 수치 답은 python으로 다시 계산해 맞추었습니다. secs는 문제의 개념이 있는 절. */
window.EM = window.EM || { chapters: [], exams: [] };
EM.quizzes = EM.quizzes || [];
(function () {
  const R = String.raw;

  // ---------- figures ----------
  (function () {
    const { fig, el, wire, nd, term, gnd, rail, mos, opamp, wave, T, A, A2, L, G, legend } = window.FK;
    const grey = (s) => `<g opacity="0.35">${s}</g>`;

    // 16.52: series–parallel transistor networks. net = 'A' (one transistor) | ['s', …] (series, top to bottom) | ['p', …] (parallel, left to right)
    const IDX = { A: 1, B: 2, C: 3, D: 4 }, LW = 70, LC = 46, BUS = 8, SP = 6;
    const dual = (n) => (typeof n === 'string' ? n : [n[0] === 's' ? 'p' : 's', ...n.slice(1).map(dual)]);
    // layout: w, h, col (x of the vertical lead that connects the block), draw(x, y) with the block's top-left at (x, y)
    function lay(n, pm) {
      if (typeof n === 'string') return { w: LW, h: 60, col: LC, draw: (x, y) => term(x + 13, y + 30, n) + mos(x + 16, y + 30, { pmos: pm, name: 'M_' + (IDX[n] + (pm ? 4 : 0)) }) };
      const k = n.slice(1).map((c) => lay(c, pm));
      if (n[0] === 's') {
        const col = Math.max(...k.map((c) => c.col)), w = Math.max(...k.map((c) => col - c.col + c.w));
        const h = k.reduce((a, c) => a + c.h, 0);
        return { w, h, col, draw(x, y) {
          let s = '', yy = y;
          k.forEach((c) => { s += c.draw(x + col - c.col, yy); yy += c.h; }); // stacked blocks share the node where they touch
          return s;
        } };
      }
      let xo = 0;
      const off = k.map((c) => { const o = xo; xo += c.w + SP; return o; });
      const cols = k.map((c, i) => off[i] + c.col), col = cols[cols.length - 1], h = Math.max(...k.map((c) => c.h)) + 2 * BUS;
      return { w: xo - SP, h, col, draw(x, y) {
        let s = wire(x + cols[0], y, x + col, y) + wire(x + cols[0], y + h, x + col, y + h);
        k.forEach((c, i) => { const cx = x + cols[i]; s += wire(cx, y, cx, y + BUS) + c.draw(x + off[i], y + BUS) + wire(cx, y + BUS + c.h, cx, y + h); if (i) s += nd(cx, y) + nd(cx, y + h); });
        return s;
      } };
    }
    // a given NMOS section (pull-down only), top lead going up to the (missing) PMOS section
    function nsec(x, y, net, tag) {
      const N = lay(net, false), cx = x + N.col;
      const s = wire(cx, y, cx, y + 26) + nd(cx, y + 12) + wire(cx, y + 12, cx + 18, y + 12) + term(cx + 21, y + 12, 'V_{out}', 'start') + N.draw(x, y + 26) + gnd(cx, y + 26 + N.h);
      const b = y + 26 + N.h + 16;
      return { s: s + T(x + N.w / 2, b + 20, tag), h: b + 26 };
    }
    // the full static CMOS gate: dual PMOS section from V_DD on top, the NMOS section below
    function cmos(x, y, net, tag) {
      const P = lay(dual(net), true), N = lay(net, false), col = Math.max(P.col, N.col), cx = x + col;
      const px = cx - P.col, nx = cx - N.col, yo = y + 10 + P.h + 14;
      let s = rail(px + 30, cx + 16, y, 'V_{DD}') + wire(cx, y, cx, y + 10) + P.draw(px, y + 10);
      s += wire(cx, y + 10 + P.h, cx, yo + 14) + nd(cx, yo) + wire(cx, yo, cx + 22, yo) + term(cx + 25, yo, 'V_{out}', 'start');
      s += N.draw(nx, yo + 14) + gnd(cx, yo + 14 + N.h);
      const b = yo + 14 + N.h + 16, W = Math.max(px + P.w, nx + N.w) - x;
      return { s: s + T(x + W / 2, b + 20, tag), h: b + 26 };
    }
    const NET = {
      a: ['s', 'A', ['p', 'C', 'B']],
      b: ['s', ['p', 'C', 'B'], 'A'],
      c: ['s', 'A', 'D', ['p', 'C', 'B']],
      d: ['p', ['s', 'C', 'D'], ['s', 'B', 'A']],
      e: ['s', ['p', 'C', 'B'], ['p', 'D', 'A']],
    };

    window.SITE_FIGS = Object.assign(window.SITE_FIGS || {}, {
      // 8.11 — noninverting amplifier with a T feedback network (Razavi Fig. 8.50)
      eqb811() {
        return fig(560, 250, '+ 입력에 V_in, 출력과 − 입력 사이에 R1–R3의 T형 귀환망, 노드 X에서 R2, 노드 Y에서 R4가 접지로 가는 비반전 증폭기',
          opamp(250, 70, { swap: true, name: 'A_0' }) +
          el('V', 150, 105, 150, 145, 'V_{in}', { side: -1 }) + gnd(150, 145) + wire(150, 105, 150, 55, 240, 55) +
          wire(240, 85, 200, 85, 200, 170) + wire(320, 70, 400, 70) + nd(350, 70) + term(403, 70, 'V_{out}', 'start') +
          el('R', 350, 70, 350, 170, 'R_1') + el('R', 200, 170, 350, 170, 'R_3') + nd(200, 170) + nd(350, 170) +
          el('R', 200, 170, 200, 220, 'R_2', { side: -1 }) + gnd(200, 220) + el('R', 350, 170, 350, 220, 'R_4') + gnd(350, 220) +
          T(192, 165, 'X', { a: 'end', c: 'it' }) + T(342, 163, 'Y', { a: 'end', c: 'it' }),
          '교재 그림 8.50. − 입력 노드를 $X$, $R_1$·$R_3$·$R_4$가 만나는 노드를 $Y$라 부릅니다.');
      },
      // 8.26 — differentiator (Fig. 8.54)
      eqb826() {
        return fig(560, 180, 'V_in이 C1을 거쳐 − 입력 X로, R1이 X와 출력 사이에 있고 + 입력은 접지인 미분기',
          opamp(300, 100, { name: 'A_0' }) +
          el('V', 130, 115, 130, 155, 'V_{in}', { side: -1 }) + gnd(130, 155) + wire(130, 115, 130, 85) +
          el('C', 130, 85, 240, 85, 'C_1') + nd(240, 85) + wire(240, 85, 290, 85) + wire(240, 85, 240, 40) +
          el('R', 240, 40, 400, 40, 'R_1') + wire(400, 40, 400, 100) + nd(400, 100) + wire(370, 100, 440, 100) + term(443, 100, 'V_{out}', 'start') +
          wire(290, 115, 270, 115) + gnd(270, 115) + T(234, 78, 'X', { a: 'end', c: 'it' }),
          '교재 그림 8.54 — 연산 증폭기를 쓴 미분기.');
      },
      // op amp model with a finite input impedance (Fig. 8.45)
      eqbM45() {
        return fig(560, 200, '두 입력 사이에 R_in이 있고 출력은 A0(Vin1 − Vin2)인 전압 제어 전압원인 연산 증폭기 모델',
          el('V', 80, 80, 80, 120, 'V_{in1}', { side: -1 }) + gnd(80, 120) + wire(80, 80, 80, 50, 220, 50) +
          el('R', 220, 50, 220, 120, 'R_{in}') + T(205, 68, '+', { a: 'middle' }) + T(205, 112, '−', { a: 'middle' }) +
          wire(220, 120, 220, 135, 160, 135) + el('V', 160, 135, 160, 170, 'V_{in2}', { side: -1 }) + gnd(160, 170) +
          el('vs', 360, 80, 360, 120, 'A_{0}(V_{in1}−V_{in2})') + gnd(360, 120) + wire(360, 80, 360, 50, 430, 50) + term(433, 50, 'V_{out}', 'start'),
          '교재 그림 8.45 — 입력 임피던스가 유한한 연산 증폭기 모델. 두 입력 사이에 $R_{in}$, 출력은 $A_0(V_{in1}-V_{in2})$.');
      },
      // op amp model with a finite output impedance (Fig. 8.46)
      eqbM46() {
        return fig(560, 180, '입력은 열린 단자이고 출력은 A0(Vin1 − Vin2) 전압원에 R_out이 직렬로 붙은 연산 증폭기 모델',
          el('V', 80, 80, 80, 120, 'V_{in1}', { side: -1 }) + gnd(80, 120) + wire(80, 80, 80, 50, 210, 50) + T(218, 54, '+', { a: 'start' }) +
          el('V', 150, 110, 150, 150, 'V_{in2}', { side: -1 }) + gnd(150, 150) + wire(150, 110, 150, 80, 210, 80) + T(218, 84, '−', { a: 'start' }) +
          el('vs', 320, 80, 320, 120, 'A_{0}(V_{in1}−V_{in2})') + gnd(320, 120) + wire(320, 80, 320, 50) +
          el('R', 320, 50, 430, 50, 'R_{out}') + term(433, 50, 'V_{out}', 'start'),
          '교재 그림 8.46 — 출력 임피던스가 유한한 연산 증폭기 모델. 입력 전류는 0, 내부 전압원 뒤에 $R_{out}$.');
      },
      // 8.32 — voltage adder (Fig. 8.56)
      eqb832() {
        return fig(560, 170, 'V1은 R2, V2는 R1을 거쳐 − 입력 X로 모이고 RF가 X와 출력 사이에 있는 반전 가산기',
          opamp(300, 100, { name: 'A_0' }) +
          term(70, 60, 'V_1') + el('R', 73, 60, 183, 60, 'R_2') + term(70, 110, 'V_2') + el('R', 73, 110, 183, 110, 'R_1', { side: -1 }) +
          wire(183, 60, 200, 60, 200, 110, 183, 110) + nd(200, 85) + wire(200, 85, 290, 85) + nd(240, 85) + wire(240, 85, 240, 40) +
          el('R', 240, 40, 400, 40, 'R_F') + wire(400, 40, 400, 100) + nd(400, 100) + wire(370, 100, 440, 100) + term(443, 100, 'V_{out}', 'start') +
          wire(290, 115, 270, 115) + gnd(270, 115) + T(234, 79, 'X', { a: 'end', c: 'it' }),
          '교재 그림 8.56 — 전압 가산기. $V_1$은 $R_2$, $V_2$는 $R_1$을 거쳐 들어옵니다.');
      },
      // 8.34 — voltage adder with a parasitic R_P at the + input (Fig. 8.58)
      eqb834() {
        return fig(560, 210, '전압 가산기의 + 입력 P가 기생 저항 RP를 거쳐 접지된 회로',
          opamp(300, 100, { name: 'A_0' }) +
          term(70, 60, 'V_1') + el('R', 73, 60, 183, 60, 'R_2') + term(70, 110, 'V_2') + el('R', 73, 110, 183, 110, 'R_1', { side: -1 }) +
          wire(183, 60, 200, 60, 200, 110, 183, 110) + nd(200, 85) + wire(200, 85, 290, 85) + nd(240, 85) + wire(240, 85, 240, 40) +
          el('R', 240, 40, 400, 40, 'R_F') + wire(400, 40, 400, 100) + nd(400, 100) + wire(370, 100, 440, 100) + term(443, 100, 'V_{out}', 'start') +
          wire(290, 115, 260, 115) + el('R', 260, 115, 260, 175, 'R_P') + gnd(260, 175) + T(234, 79, 'X', { a: 'end', c: 'it' }) + T(254, 112, 'P', { a: 'end', c: 'it' }),
          '교재 그림 8.58 — + 입력 노드 $P$와 접지 사이에 기생 저항 $R_P$가 있는 전압 가산기.');
      },
      // 8.57 — integrator with a one-pole op amp (Fig. 8.66)
      eqb857() {
        return fig(560, 180, 'V_in이 R1을 거쳐 − 입력 X로, C1이 X와 출력 사이에 있는 적분기. 연산 증폭기 이득은 A(s)',
          opamp(300, 100) + T(330, 150, 'A(s)', { c: 'it' }) +
          el('V', 110, 115, 110, 155, 'V_{in}', { side: -1 }) + gnd(110, 155) + wire(110, 115, 110, 85) +
          el('R', 110, 85, 240, 85, 'R_1') + nd(240, 85) + wire(240, 85, 290, 85) + wire(240, 85, 240, 40) +
          el('C', 240, 40, 400, 40, 'C_1') + wire(400, 40, 400, 100) + nd(400, 100) + wire(370, 100, 440, 100) + term(443, 100, 'V_{out}', 'start') +
          wire(290, 115, 270, 115) + gnd(270, 115) + T(234, 78, 'X', { a: 'end', c: 'it' }),
          R`교재 그림 8.66 — 연산 증폭기의 이득이 $A(s)=A_0/(1+s/\omega_0)$인 적분기.`);
      },
      // 8.57 — magnitude response: exact vs ideal (A0 = 100, ω0 = 10/(R1C1))
      eqb857g() {
        const A0 = 100, w0 = 10; // R1C1 = 1
        const H = (lw) => { const w = Math.pow(10, lw); return 20 * Math.log10(A0 / Math.hypot(1 - (w * w) / w0, (A0 + 1 + 1 / w0) * w)); };
        const p1 = Math.log10(1 / (A0 + 1)), p2 = Math.log10((A0 + 1) * w0);
        return G({ w: 560, h: 260, label: '유한 대역폭 연산 증폭기 적분기의 크기 응답과 이상적 적분기 비교', x: [-4, 5], y: [-170, 100], ax0: -170, ay0: -4, m: [14, 18, 30, 40],
          xt: [[-4, '10⁻⁴'], [-2, '10⁻²'], [0, '1'], [2, '10²'], [4, '10⁴']], yt: [[80, '80'], [40, '40'], [0, '0'], [-40, '−40'], [-80, '−80'], [-120, '−120'], [-160, '−160']],
          hg: [0], vg: [p1, p2], xl: 'ωR_{1}C_{1}', yl: 'dB',
          c: [{ f: (x) => -20 * x, c: 'dm ds' }, { f: H, c: 'ld' }],
          t: [[p1 + 0.08, 84, 'ω_{p1}', { a: 'start' }], [p2 + 0.08, 84, 'ω_{p2}', { a: 'start' }]],
          extra: () => legend(180, 200, [['ld', '실제 (A_0 = 100)'], ['dm ds', '이상적 −1/(R_{1}C_{1}s)']]),
          cap: R`예로 $A_0=100$, $\omega_0=10/(R_1C_1)$를 넣은 크기 응답(가로축은 $\omega R_1C_1$, 로그). 낮은 주파수에서는 $A_0$(40 dB)에 머물고, $\omega_{p1}\approx1/[(A_0+1)R_1C_1]$부터 $\omega_{p2}\approx(A_0+1)\omega_0$까지는 이상적 적분기(점선)와 겹치며, 그 위에서는 −40 dB/decade로 꺾입니다.` });
      },
      // 16.3 — PMOS common-source stage (Fig. 16.38)
      eqb1603() {
        return fig(560, 210, '소스가 VDD, 게이트가 Vin, 드레인이 Vout이고 RD가 접지로 가는 PMOS 공통 소스 단',
          rail(260, 300, 40, 'V_{DD}') + mos(250, 70, { pmos: true, name: 'M_1' }) + term(220, 70, 'V_{in}') + wire(223, 70, 250, 70) +
          wire(280, 100, 280, 120) + nd(280, 120) + wire(280, 120, 330, 120) + term(333, 120, 'V_{out}', 'start') +
          el('R', 280, 120, 280, 180, 'R_D') + gnd(280, 180),
          '교재 그림 16.38 — PMOS 공통 소스 단을 인버터로 씁니다.');
      },
      // 16.14 — resistor-load inverter with a switch (Fig. 16.43)
      eqb1614() {
        return fig(560, 220, 'VDD에서 R2가 출력 노드로, 출력 노드에서 Ron1과 스위치 S1이 접지로, CL이 출력에서 접지로 가는 인버터',
          rail(230, 270, 30, 'V_{DD}') + el('R', 250, 30, 250, 90, 'R_2', { side: -1 }) + nd(250, 90) + wire(250, 90, 380, 90) + nd(320, 90) +
          el('C', 320, 90, 320, 140, 'C_L') + gnd(320, 140) + term(383, 90, 'V_{out}', 'start') +
          el('R', 250, 90, 250, 145, 'R_{on1}') + el('sw', 250, 145, 250, 190, 'S_1') + gnd(250, 190) +
          term(170, 168, 'A') + L(173, 168, 244, 168, 'dm ds'),
          '교재 그림 16.43 — 입력 $A$가 스위치 $S_1$을 켜고 끕니다. $R_{on1}$은 켜진 스위치의 저항.');
      },
      // 16.35 — NMOS discharging C_L (Fig. 16.23(a)); M2 greyed out
      eqb1635() {
        return fig(560, 220, '입력이 0에서 V1로 뛰는 계단이고, NMOS M1이 출력의 CL을 방전하는 회로. 위의 PMOS M2는 회색으로 꺼져 있음',
          L(40, 150, 75, 150, 'vl') + L(75, 150, 75, 95, 'vl') + L(75, 95, 115, 95, 'vl') + T(34, 154, '0', { a: 'end' }) + T(120, 99, 'V_1', { a: 'start' }) +
          grey(rail(240, 280, 30, 'V_{DD}') + mos(230, 60, { pmos: true, name: 'M_2' }) + wire(200, 120, 200, 60, 230, 60) + wire(260, 90, 260, 120)) +
          term(150, 120, 'V_{in}') + wire(153, 120, 200, 120) + nd(200, 120) + wire(200, 120, 200, 160, 230, 160) + mos(230, 160, { name: 'M_1' }) +
          wire(260, 130, 260, 120) + gnd(260, 190) + nd(260, 120) + wire(260, 120, 400, 120) + nd(350, 120) + term(403, 120, 'V_{out}', 'start') +
          el('C', 350, 120, 350, 170, 'C_L') + gnd(350, 170) + A(310, 132, 310, 176, 'ld') + T(316, 160, 'I_{D1}', { a: 'start', c: 'lb' }),
          '교재 그림 16.23(a). 회색 $M_2$는 꺼져 있다고 보고 $M_1$만이 $C_L$을 방전합니다.');
      },
      // 16.35 — V_out(t) for the two input levels
      eqb1635g() {
        const k = 200e-6 / 0.18, CL = 30e-15, VDD = 1.8, VT = 0.4, ov = VDD - VT;
        const I1 = (k * ov * ov) / 2, t1 = ((VT * CL) / I1) * 1e12, tau = (CL / (k * ov)) * 1e12;
        const ta = t1 + tau * Math.log(3 - (4 * VT) / VDD);
        const va = (t) => (t <= t1 ? VDD - (VT * t) / t1 : (2 * ov) / (1 + Math.exp((t - t1) / tau)));
        const Ib = (k * (VDD / 2 - VT) ** 2) / 2, tb = ((CL * VDD) / 2 / Ib) * 1e12;
        const vb = (t) => VDD - (Ib * t * 1e-12) / CL;
        return G({ w: 560, h: 240, label: '두 입력 레벨에서 출력 전압이 VDD에서 떨어지는 파형', x: [0, 220], y: [0, 2], m: [14, 18, 26, 40],
          xt: [[0, '0'], [50, '50'], [100, '100'], [150, '150'], [200, '200']], yt: [[0.9, '0.9'], [1.4, '1.4'], [1.8, '1.8']],
          hg: [0.9], vg: [ta, tb], xl: 't (ps)', yl: 'V_{out} (V)',
          c: [{ f: va, c: 'ld' }, { f: vb, c: 'rx' }],
          t: [[ta + 3, 0.15, ta.toFixed(1) + ' ps', { a: 'start' }], [tb - 3, 0.15, tb.toFixed(0) + ' ps', { a: 'end' }],
            [40, 0.55, '(a) V_1 = V_{DD}', { a: 'start' }], [95, 1.5, '(b) V_1 = V_{DD}/2', { a: 'start' }]],
          cap: R`$(W/L)_1=1/0.18$, $C_L=30\,\mathrm{fF}$. (a)는 1.4 V까지 직선(포화), 그 아래는 휘어지는 곡선(트라이오드)이고, (b)는 $V_{DD}/2$까지 내내 포화라 직선입니다.` });
      },
      // 16.50 — input waveforms and the NOR output
      eqb1650() {
        const x0 = 90, w = 36;
        return fig(560, 200, '입력 A와 B는 같은 주파수의 구형파로 B가 A보다 4분의 1주기 늦고, NOR 출력 Y는 한 주기에 한 번 4분의 1주기 동안 높음',
          wave(x0, 20, w, 24, '011001100110', { name: 'A' }) + wave(x0, 64, w, 24, '001100110011', { name: 'B' }) +
          wave(x0, 108, w, 24, '100010001000', { name: 'Y', c: 'ld' }) +
          A(x0, 150, x0 + 12 * w + 20, 150, 'dm') + T(x0 + 12 * w + 26, 154, 't', { a: 'start', c: 'it' }) +
          A2(x0 + w, 172, x0 + 5 * w, 172) + T(x0 + 3 * w, 188, 'T_1 = 1/f_1 = 2 ns') +
          L(x0 + 4 * w, 104, x0 + 4 * w, 136, 'rx ds') + L(x0 + 8 * w, 104, x0 + 8 * w, 136, 'rx ds'),
          '교재 그림 16.46의 입력 $A$, $B$(같은 주파수, $B$가 1/4 주기 늦음)와 NOR 출력 $Y$. 점선이 출력이 올라가며 $C_L$을 충전하는 순간으로, 한 주기에 한 번입니다.');
      },
      // 16.52 — the given NMOS sections (Fig. 16.47)
      eqb1652n1() {
        const a = nsec(10, 14, NET.a, '(a)'), b = nsec(194, 14, NET.b, '(b)'), c = nsec(378, 14, NET.c, '(c)');
        return fig(560, Math.max(a.h, b.h, c.h), '그림 16.47의 NMOS 부분 (a), (b), (c)', a.s + b.s + c.s, '교재 그림 16.47 (a)–(c) — 주어진 NMOS 부분(풀다운 망). 위로 열린 도선이 PMOS 부분이 붙을 자리입니다.');
      },
      eqb1652n2() {
        const d = nsec(70, 14, NET.d, '(d)'), e = nsec(320, 14, NET.e, '(e)');
        return fig(560, Math.max(d.h, e.h), '그림 16.47의 NMOS 부분 (d), (e)', d.s + e.s, '교재 그림 16.47 (d), (e). (e)는 (d)에서 가운데 두 노드를 도선으로 이은 것입니다.');
      },
      // 16.52 — the complete CMOS gates
      eqb1652c1() {
        const a = cmos(20, 20, NET.a, '(a)'), b = cmos(300, 20, NET.b, '(b)');
        return fig(560, Math.max(a.h, b.h), '(a)와 (b)의 완성된 CMOS 게이트', a.s + b.s, R`(a), (b)의 완성된 CMOS 게이트. 위가 쌍대 PMOS 부분($M_5$–$M_7$), 아래가 주어진 NMOS 부분입니다. 둘 다 $Y=\overline{A(B+C)}$.`);
      },
      eqb1652c2() {
        const c = cmos(150, 20, NET.c, '(c)');
        return fig(560, c.h, '(c)의 완성된 CMOS 게이트', c.s, R`(c)의 완성된 CMOS 게이트. PMOS 부분은 $M_5\parallel M_8\parallel(M_7$–$M_6$ 직렬$)$. $Y=\overline{AD(B+C)}$.`);
      },
      eqb1652c3() {
        const d = cmos(20, 20, NET.d, '(d)'), e = cmos(300, 20, NET.e, '(e)');
        return fig(560, Math.max(d.h, e.h), '(d)와 (e)의 완성된 CMOS 게이트', d.s + e.s, R`(d), (e)의 완성된 CMOS 게이트. (d) $Y=\overline{AB+CD}$, (e) $Y=\overline{(B+C)(A+D)}$.`);
      },
    });
  })();

  EM.quizzes.push({
    id: 'fb', mark: 'G', title: '기말고사 대비 문제 II', short: '기말 II',
    meta: '기초전자회로 · Razavi 연습문제 8.11–8.57, 16.3–16.52 · 10문제 · 기말고사 범위',
    intro: R`
받은 「Problems for Final Exam」의 뒷부분(12–21쪽)은 교재 8장(블랙박스 연산 증폭기) 다섯 문제와 16장(CMOS 디지털 회로) 다섯 문제입니다.

- **8장**: 가상 단락으로 푸는 T형 귀환망(8.11)에서 시작해, 연산 증폭기 모델에 유한 입력 임피던스(8.26, 8.34), 유한 출력 임피던스(8.32), 유한 대역폭(8.57)을 하나씩 넣어 봅니다. 모두 **같은 노드 방정식 두세 개**로 풀립니다.
- **16장**: 인버터의 출력 레벨(16.3), 저항 부하 인버터의 RC 과도 응답(16.14), 트랜지스터 하나가 부하를 방전하는 시간(16.35), 게이트의 동적 소비 전력(16.50), NMOS 망에서 쌍대 PMOS 망을 만드는 법(16.52)입니다.

:::tip 답안 작성의 공통 원칙
1. **모델을 그대로 그린다.** 연산 증폭기를 문제가 준 모델(그림 8.45의 $R_{in}$, 그림 8.46의 $R_{out}$, $A(s)$)로 바꾸어 그린 뒤, 미지 노드(보통 − 입력 $X$와 $V_{out}$)마다 KCL을 하나씩, 그리고 증폭기 식 $V_{out}=A_0(V_+-V_-)$를 씁니다. 가상 단락은 $A_0=\infty$일 때만 씁니다.
2. **극한으로 검산한다.** $A_0\to\infty$이면 이상적인 결과, 기생 소자를 0이나 $\infty$로 보내면 이미 아는 결과가 나와야 합니다. 문제가 “확인하라”고 하지 않아도 한 줄 적어 두면 부호와 빠진 항을 잡아냅니다.
3. **16장의 공통 가정.** 문제에 없는 값은 교재 16장 연습문제의 가정 $\mu_nC_{ox}=200\,\mu\mathrm{A/V^2}$, $\mu_pC_{ox}=100\,\mu\mathrm{A/V^2}$, $V_{DD}=1.8\,\mathrm V$, $V_{TH,n}=0.4\,\mathrm V$, $V_{TH,p}=-0.4\,\mathrm V$, $\lambda=0$을 씁니다.
4. **영역은 가정하고 확인한다.** 트랜지스터가 포화인지 트라이오드인지 먼저 가정하고, 답을 얻은 뒤 $V_{DS}$와 $V_{GS}-V_{TH}$를 비교해 확인합니다.
:::
`,
    problems: [
      { id: 'p1', label: '문제 8.11', title: 'T형 귀환망을 가진 비반전 증폭기', where: '교재 연습문제 8.11 · 그림 8.50 · ★★', secs: ['ch10:8.1', 'ch10:8.2'],
        body: R`
:::def 문제
(교재 연습문제 8.11) 그림 8.50의 비반전 증폭기에서 $A_0=\infty$일 때 폐루프 이득 $V_{out}/V_{in}$을 구하라. $R_1\to0$ 또는 $R_3\to0$일 때 결과가 예상한 값으로 돌아가는지 확인하라.
:::fig eqb811
:::
:::

:::key 핵심 포인트
- $A_0=\infty$이면 가상 단락(virtual short)으로 $V_X=V_{in}$이고, 연산 증폭기 입력으로는 전류가 들어가지 않습니다.
- 그래서 $R_2$에 흐르는 전류 $V_{in}/R_2$는 **전부 $R_3$를 지나** 옵니다. 이것이 노드 $Y$의 전압을 정합니다.
- 마지막으로 $Y$에서 KCL: $R_1$로 내려온 전류가 $R_4$와 $R_3$로 나뉩니다. $R_1$–$R_4$를 단순한 분압기로 볼 수 없는 이유입니다.
:::

:::ex 풀이
$X$에서 출발해 $Y$, 출력 순으로 거슬러 올라갑니다.
---
**1단계 (노드 $X$).** $V_X=V_{in}$. $R_2$의 전류는 $V_{in}/R_2$(아래 방향)이고, − 입력으로 들어가는 전류가 없으므로 같은 전류가 $R_3$를 $Y\to X$로 흐릅니다.

**2단계 (노드 $Y$의 전압).**
$$V_Y=V_X+R_3\frac{V_{in}}{R_2}=V_{in}\Big(1+\frac{R_3}{R_2}\Big).$$

**3단계 ($Y$에서 KCL).** $R_1$로 들어온 전류 = $R_4$로 나가는 전류 + $R_3$로 나가는 전류:
$$\frac{V_{out}-V_Y}{R_1}=\frac{V_Y}{R_4}+\frac{V_{in}}{R_2}
\;\Longrightarrow\;
V_{out}=V_Y\Big(1+\frac{R_1}{R_4}\Big)+\frac{R_1}{R_2}V_{in}.$$
2단계를 넣으면
$$\boxed{\frac{V_{out}}{V_{in}}=\Big(1+\frac{R_3}{R_2}\Big)\Big(1+\frac{R_1}{R_4}\Big)+\frac{R_1}{R_2}}$$

**극한 검산.**
- $R_1\to0$: 출력이 곧 $Y$이므로 $V_{out}/V_{in}=1+R_3/R_2$. $R_3$와 $R_2$가 만드는 보통의 비반전 증폭기이고, $R_4$는 이상적인 출력에 걸린 부하일 뿐입니다. 예상과 같습니다.
- $R_3\to0$: $X$와 $Y$가 한 노드가 되어 $1+\dfrac{R_1}{R_4}+\dfrac{R_1}{R_2}=1+\dfrac{R_1}{R_2\parallel R_4}$. 귀환 저항 $R_1$, 접지 쪽 저항 $R_2\parallel R_4$인 비반전 증폭기의 이득 그대로입니다.

**수치 감각.** 네 저항이 모두 $10\,\mathrm{k}\Omega$이면 $2\cdot2+1=5$. 같은 저항으로 보통 비반전 증폭기를 만들면 2이므로, T형 망은 저항비를 키우지 않고도 이득을 키우는 방법입니다.
:::

:::warn 자주 하는 실수
- $R_3$의 전류를 0으로 두는 것. 0인 것은 연산 증폭기 **입력** 전류이고, $R_2$에는 $V_{in}/R_2$가 흐르며 그 전류는 $R_3$에서 옵니다.
- $V_Y=V_{out}R_4/(R_1+R_4)$로 쓰는 것. $Y$에서 $R_3$로 전류가 빠져나가므로 분압 공식이 성립하지 않습니다.
:::
` },
      { id: 'p2', label: '문제 8.26', title: '입력 임피던스가 유한한 연산 증폭기의 미분기', where: '교재 연습문제 8.26 · 그림 8.54, 8.45 · ★★', secs: ['ch10:8.2', 'ch10:8.4'],
        body: R`
:::def 문제
(교재 연습문제 8.26) 그림 8.54의 연산 증폭기가 유한한 입력 임피던스를 가지며 그림 8.45처럼 모델링된다고 하자. 전달 함수 $V_{out}/V_{in}$을 구하고 그 결과를 교재 식 (8.43)과 비교하라.
:::fig eqb826
:::
:::fig eqbM45
:::
:::

:::key 핵심 포인트
- 모델: 두 입력 사이에 $R_{in}$, 출력은 $A_0(V_{in1}-V_{in2})$. + 입력이 접지이므로 $V_{out}=-A_0V_X$, 곧 $V_X=-V_{out}/A_0$.
- + 입력이 접지이므로 $R_{in}$은 **$X$에서 접지로 가는 저항**이 됩니다. 노드 $X$에 가지가 하나 늘어날 뿐입니다.
- 비교 대상인 식 (8.43)은 유한 이득만 넣은 미분기(강의의 “손실 미분기”)입니다.
$$\frac{V_{out}}{V_{in}}=\frac{-R_1C_1s}{1+\dfrac{1}{A_0}\big(1+R_1C_1s\big)}\qquad(8.43)$$
:::

:::ex 풀이
노드 $X$에서 KCL 하나와 $V_X=-V_{out}/A_0$로 끝납니다.
---
**노드 $X$의 KCL** ($C_1$로 들어온 전류 = $R_{in}$과 $R_1$로 나가는 전류):
$$(V_{in}-V_X)\,C_1s=\frac{V_X}{R_{in}}+\frac{V_X-V_{out}}{R_1}.$$
$V_X=-V_{out}/A_0$를 넣고 $V_{in}$ 항만 왼쪽에 남기면
$$V_{in}C_1s=-\frac{V_{out}}{A_0}\Big(C_1s+\frac1{R_{in}}+\frac1{R_1}\Big)-\frac{V_{out}}{R_1}.$$
양변에 $R_1$을 곱해 정리합니다.
$$R_1C_1s\,V_{in}=-V_{out}\Big[1+\frac1{A_0}\Big(1+\frac{R_1}{R_{in}}+R_1C_1s\Big)\Big]$$
$$\boxed{\frac{V_{out}}{V_{in}}=\frac{-R_1C_1s}{1+\dfrac{1}{A_0}\Big(1+\dfrac{R_1}{R_{in}}+R_1C_1s\Big)}}$$

**식 (8.43)과 비교.**
- 차이는 분모의 괄호 안에 $R_1/R_{in}$이 더해진 것뿐입니다. $R_{in}\to\infty$이면 식 (8.43)과 같아집니다.
- $A_0\to\infty$이면 $R_{in}$과 상관없이 $-R_1C_1s$(이상적 미분기)입니다. $X$가 가상 접지라 $R_{in}$ 양단 전압이 0이고, 전류가 흐르지 않기 때문입니다.
- 유한한 $A_0$에서는 $R_{in}$이 오차를 키웁니다. 극점은
$$s_p=-\frac{A_0+1+R_1/R_{in}}{R_1C_1}$$
로, 식 (8.43)의 $-(A_0+1)/(R_1C_1)$에서 조금 옮겨 갑니다. 낮은 주파수의 이득 오차는 $\frac{1}{A_0}(1+R_1/R_{in})$ 정도이므로, $R_{in}\gg R_1$이면 무시할 수 있습니다.
:::

:::warn 자주 하는 실수
- $V_X=+V_{out}/A_0$로 쓰는 것. 신호가 − 입력으로 들어가므로 $V_{out}=A_0(0-V_X)$입니다.
- “입력 임피던스가 유한하면 이상적인 경우에도 오차가 남는다”고 결론짓는 것. $A_0=\infty$이면 $R_{in}$ 양단 전압이 0이라 아무 효과가 없습니다. $R_{in}$은 유한한 $A_0$와 **함께**일 때만 오차를 만듭니다.
:::
` },
      { id: 'p3', label: '문제 8.32', title: '출력 임피던스가 있는 연산 증폭기의 전압 가산기', where: '교재 연습문제 8.32 · 그림 8.56, 8.46 · ★', secs: ['ch10:8.2', 'ch10:8.4'],
        body: R`
:::def 문제
(교재 연습문제 8.32) 그림 8.56의 전압 가산기에 쓴 연산 증폭기는 유한한 출력 임피던스 $R_{out}$을 갖는다. 그림 8.46의 연산 증폭기 모델을 써서 $V_{out}$을 $V_1$과 $V_2$로 나타내라.
:::fig eqb832
:::
:::fig eqbM46
:::
:::

:::key 핵심 포인트
- 모델: 내부 전압원 $A_0(V_{in1}-V_{in2})=-A_0V_X$ 뒤에 $R_{out}$이 직렬로 있고, 그 끝이 $V_{out}$ 노드입니다. 입력 전류는 0.
- 미지수는 $V_X$와 $V_{out}$ 두 개 → **노드 방정식 두 개**($X$와 출력).
- 출력 노드에 붙은 것은 $R_F$뿐이므로 $R_{out}$과 $R_F$에는 같은 전류가 흐릅니다.
:::

:::ex 풀이
출력 노드 식으로 $V_X$를 $V_{out}$으로 나타내고, $X$의 KCL에 넣습니다.
---
**노드 $X$** (그림대로 $V_1$은 $R_2$, $V_2$는 $R_1$을 거쳐 들어옵니다):
$$\frac{V_1-V_X}{R_2}+\frac{V_2-V_X}{R_1}+\frac{V_{out}-V_X}{R_F}=0
\;\Longrightarrow\;
\frac{V_1}{R_2}+\frac{V_2}{R_1}+\frac{V_{out}}{R_F}=V_X\Big(\frac1{R_1}+\frac1{R_2}+\frac1{R_F}\Big).\quad(1)$$

**출력 노드** ($R_{out}$으로 들어온 전류 = $R_F$로 나가는 전류):
$$\frac{-A_0V_X-V_{out}}{R_{out}}=\frac{V_{out}-V_X}{R_F}
\;\Longrightarrow\;
V_X=-\frac{R_F+R_{out}}{A_0R_F-R_{out}}\,V_{out}.\quad(2)$$

**정리.** (2)를 (1)에 넣고 양변에 $R_F$를 곱하면
$$\boxed{V_{out}=-\frac{R_F\Big(\dfrac{V_1}{R_2}+\dfrac{V_2}{R_1}\Big)}{1+\Big(1+\dfrac{R_F}{R_1}+\dfrac{R_F}{R_2}\Big)\dfrac{R_F+R_{out}}{A_0R_F-R_{out}}}}$$

**해석과 검산.**
- 분모를 $1+\big(1+\frac{R_F}{R_1}+\frac{R_F}{R_2}\big)/A_{\text{eff}}$로 쓰면 유효 이득은
$$A_{\text{eff}}=\frac{A_0R_F-R_{out}}{R_F+R_{out}}\approx A_0\frac{R_F}{R_F+R_{out}}.$$
$R_{out}$과 $R_F$가 출력에서 분압기를 이루어 연산 증폭기의 이득을 깎는 셈입니다. (분자의 $-R_{out}$은 $X$에서 $R_F$를 거쳐 출력으로 곧장 넘어가는 전류의 몫으로, 보통 무시할 만큼 작습니다.)
- $R_{out}\to0$: 분모가 $1+\big(1+\frac{R_F}{R_1}+\frac{R_F}{R_2}\big)/A_0$ — 유한 이득 반전 증폭기의 결과에서 입력 저항 자리에 $R_1\parallel R_2$가 들어간 꼴입니다.
- $A_0\to\infty$: $V_{out}=-R_F\big(\frac{V_1}{R_2}+\frac{V_2}{R_1}\big)$. 귀환이 $R_{out}$의 효과를 완전히 지웁니다.
:::

:::warn 자주 하는 실수
- 출력 노드를 내부 전압원과 같은 점으로 보는 것. $R_{out}$이 있으면 $V_{out}\ne-A_0V_X$이고, 그 차이 $R_{out}\times(\text{전류})$가 바로 이 문제의 핵심입니다.
- 그림의 이름을 뒤바꾸는 것. 이 그림에서는 $V_1$이 $R_2$, $V_2$가 $R_1$과 짝입니다.
:::
` },
      { id: 'p4', label: '문제 8.34', title: '기생 저항과 유한 입력 임피던스가 있는 전압 가산기', where: '교재 연습문제 8.34 · 그림 8.58, 8.45 · ★★', secs: ['ch10:8.2', 'ch10:8.4'],
        body: R`
:::def 문제
(교재 연습문제 8.34) 그림 8.58의 전압 가산기를 보자. $R_P$는 기생 저항이고, 연산 증폭기는 유한한 입력 임피던스를 갖는다. 그림 8.45의 연산 증폭기 모델을 써서 $V_{out}$을 $V_1$과 $V_2$로 나타내라.
:::fig eqb834
:::
:::fig eqbM45
:::
:::

:::key 핵심 포인트
- 모델을 넣으면 $X$에서 $R_{in}$, + 입력 노드 $P$, $R_P$를 거쳐 접지로 가는 **직렬 경로**가 생깁니다.
- 연산 증폭기가 보는 차동 전압은 이 직렬 경로의 분압으로 정해집니다:
$$V_P-V_X=-\frac{R_{in}}{R_{in}+R_P}V_X.$$
- 그 밖에는 8.32와 같은 가산기의 $X$ 노드 KCL입니다.
:::

:::ex 풀이
$P$의 분압으로 $V_X$와 $V_{out}$의 관계를 얻고, $X$의 KCL에 넣습니다.
---
**연산 증폭기 식.** $P$에 들어오는 전류는 $R_{in}$을 지나 $R_P$로 나가므로 $V_P=\dfrac{R_P}{R_{in}+R_P}V_X$. 따라서
$$V_{out}=A_0(V_P-V_X)=-\frac{A_0R_{in}}{R_{in}+R_P}V_X
\;\Longrightarrow\;
V_X=-\frac{R_{in}+R_P}{A_0R_{in}}V_{out}.$$

**노드 $X$의 KCL** ($R_{in}+R_P$로 접지에 빠지는 전류가 더해집니다):
$$\frac{V_1-V_X}{R_2}+\frac{V_2-V_X}{R_1}+\frac{V_{out}-V_X}{R_F}=\frac{V_X}{R_{in}+R_P}$$
$$\Longrightarrow\;\frac{V_1}{R_2}+\frac{V_2}{R_1}+\frac{V_{out}}{R_F}=V_X\Big(\frac1{R_1}+\frac1{R_2}+\frac1{R_F}+\frac1{R_{in}+R_P}\Big).$$

**정리.** $V_X$를 넣고 $R_F$를 곱하면, $\frac{R_{in}+R_P}{A_0R_{in}}\cdot\frac{R_F}{R_{in}+R_P}=\frac{R_F}{A_0R_{in}}$이 되어
$$\boxed{V_{out}=-\frac{R_F\Big(\dfrac{V_1}{R_2}+\dfrac{V_2}{R_1}\Big)}{1+\dfrac{1}{A_0}\Big[\Big(1+\dfrac{R_P}{R_{in}}\Big)\Big(1+\dfrac{R_F}{R_1}+\dfrac{R_F}{R_2}\Big)+\dfrac{R_F}{R_{in}}\Big]}}$$

**극한 검산.**
- $A_0\to\infty$: 이상적인 가산기 $-R_F(V_1/R_2+V_2/R_1)$. 가상 단락이면 $R_{in}$에 전류가 없고 $R_P$에도 전압이 걸리지 않습니다.
- $R_{in}\to\infty$: 대괄호가 $1+R_F/R_1+R_F/R_2$ — $R_P$에 전류가 흐르지 않으니 $R_P$는 아무 영향이 없습니다(8.32에서 $R_{out}=0$인 경우와 같음).
- $R_P\to0$: 대괄호가 $1+R_F/R_1+R_F/R_2+R_F/R_{in}$ — $R_{in}$이 $X$에서 접지로 가는 세 번째 입력 저항(신호 0 V)처럼 보입니다.
:::

:::warn 자주 하는 실수
- $V_P=0$으로 두는 것. $R_{in}$이 유한하면 $R_P$에 전류가 흘러 + 입력도 0이 아닙니다.
- $X$의 KCL에서 $R_{in}$ 쪽 가지를 빼먹는 것. 그 가지의 전류 $V_X/(R_{in}+R_P)$가 대괄호의 $R_F/R_{in}$ 항을 만듭니다.
:::
` },
      { id: 'p5', label: '문제 8.57', title: '대역폭이 유한한 연산 증폭기로 만든 적분기', where: '교재 연습문제 8.57 · 그림 8.66 · ★★★', secs: ['ch10:8.2', 'ch10:8.4'],
        body: R`
:::def 문제
(교재 연습문제 8.57) 그림 8.66은 주파수 응답이
$$A(s)=\frac{A_0}{1+\dfrac{s}{\omega_0}}\qquad(8.116)$$
인 연산 증폭기를 쓴 적분기이다. 전체 적분기의 전달 함수를 구하라. $\omega_0\gg1/(R_1C_1)$이면 결과를 간단히 하라.
:::fig eqb857
:::
:::

:::key 핵심 포인트
- 먼저 이득 $A$가 유한한 적분기(강의의 “손실 적분기”)를 풀고, 마지막에 $A\to A(s)$로 바꿉니다.
$$\frac{V_{out}}{V_{in}}=\frac{-1}{R_1C_1s+\dfrac{1}{A}\big(1+R_1C_1s\big)}$$
- $1/A(s)=(1+s/\omega_0)/A_0$이라 분모가 $s$의 2차식이 됩니다: 극점이 두 개.
- $\omega_0\gg1/(R_1C_1)$이면 두 극점이 멀리 떨어집니다. 느린 극점 $\approx-1/[(A_0+1)R_1C_1]$(유한 이득 탓), 빠른 극점 $\approx-(A_0+1)\omega_0$(연산 증폭기의 이득–대역폭 탓).
:::

:::ex 풀이
노드 $X$의 KCL, $A(s)$ 대입, 근사의 순서입니다.
---
**1단계 (노드 $X$).** $\dfrac{V_{in}-V_X}{R_1}=(V_X-V_{out})C_1s$이고 $V_X=-V_{out}/A$. 대입하면
$$\frac{V_{in}}{R_1}=-\frac{V_{out}}{A}\Big(\frac1{R_1}+C_1s\Big)-V_{out}C_1s
\;\Longrightarrow\;
\frac{V_{out}}{V_{in}}=\frac{-1}{R_1C_1s+\dfrac{1+R_1C_1s}{A}}.$$

**2단계 ($A(s)$ 대입).** 분자·분모에 $A_0$를 곱하면
$$\frac{V_{out}}{V_{in}}=\frac{-A_0}{A_0R_1C_1s+(1+R_1C_1s)\Big(1+\dfrac{s}{\omega_0}\Big)}
=\boxed{\frac{-A_0}{\dfrac{R_1C_1}{\omega_0}s^2+\Big[(A_0+1)R_1C_1+\dfrac1{\omega_0}\Big]s+1}}$$

**3단계 (근사).** $\omega_0\gg1/(R_1C_1)$은 $1/\omega_0\ll R_1C_1\ (<(A_0+1)R_1C_1)$라는 뜻이므로 $s$의 계수에서 $1/\omega_0$를 버립니다.
$$\frac{V_{out}}{V_{in}}\approx\frac{-A_0}{\dfrac{R_1C_1}{\omega_0}s^2+(A_0+1)R_1C_1s+1}.$$
판별식에서 $\big[(A_0+1)R_1C_1\big]^2\big/\big(4R_1C_1/\omega_0\big)=(A_0+1)^2\omega_0R_1C_1/4\gg1$이므로 두 극점은 멀리 떨어진 실수이고, 분모를 다음처럼 인수분해할 수 있습니다.
$$\frac{V_{out}}{V_{in}}\approx\frac{-A_0}{\big[1+(A_0+1)R_1C_1s\big]\Big[1+\dfrac{s}{(A_0+1)\omega_0}\Big]}$$
(곱을 펼치면 $s^2$ 계수는 정확히 $R_1C_1/\omega_0$, $s$ 계수는 $(A_0+1)R_1C_1$에 아주 작은 $1/[(A_0+1)\omega_0]$이 더해질 뿐입니다.)

**4단계 (해석).**
- $\omega\ll\omega_{p1}=\dfrac{1}{(A_0+1)R_1C_1}$: 이득이 $-A_0$에서 멈춥니다(직류 이득이 유한한 손실 적분기).
- $\omega_{p1}\ll\omega\ll\omega_{p2}=(A_0+1)\omega_0$: $\dfrac{V_{out}}{V_{in}}\approx\dfrac{-A_0}{(A_0+1)R_1C_1s}\approx-\dfrac{1}{R_1C_1s}$ — 이상적 적분기.
- $\omega\gtrsim\omega_{p2}\approx A_0\omega_0$(연산 증폭기의 이득–대역폭 곱): 연산 증폭기의 이득이 바닥나 응답이 −40 dB/decade로 꺾입니다.

:::fig eqb857g
:::
:::

:::warn 자주 하는 실수
- 조건 $\omega_0\gg1/(R_1C_1)$을 “$s^2$ 항을 버려도 된다”로 읽는 것. 버리는 것은 $s$ 계수 안의 $1/\omega_0$이고, $s^2$ 항은 높은 주파수의 두 번째 극점을 만들므로 남겨야 합니다.
- $1/A(s)$ 대신 $A(s)$를 곱해 분모에 $1/(1+s/\omega_0)$를 넣는 것. 유한 이득 식에서 $A$는 분모의 분모에 있습니다.
:::
` },
      { id: 'p6', label: '문제 16.3', title: 'PMOS 공통 소스 단을 인버터로 쓸 때의 출력 레벨', where: '교재 연습문제 16.3 · 그림 16.38 · ★', secs: ['ch11:16.1'],
        body: R`
:::def 문제
(교재 연습문제 16.3) 그림 16.38의 PMOS 공통 소스 단을 논리 인버터로 쓰려 한다. $(W/L)_1=20/0.18$, $R_D=5\,\mathrm{k}\Omega$일 때 출력의 낮은 레벨과 높은 레벨을 구하라. 입력은 0에서 $V_{DD}$까지 움직인다고 가정한다. ($\mu_pC_{ox}=100\,\mu\mathrm{A/V^2}$, $V_{TH,p}=-0.4\,\mathrm V$, $V_{DD}=1.8\,\mathrm V$, $\lambda=0$: 교재 16장 공통 가정)
:::fig eqb1603
:::
:::

:::key 핵심 포인트
- PMOS는 $V_{SG}>|V_{TH}|$일 때 켜집니다. $V_{in}=V_{DD}$이면 $V_{SG}=0$이라 꺼지고, 출력은 $R_D$를 통해 **정확히 0 V**.
- $V_{in}=0$이면 $V_{SG}=V_{DD}$로 강하게 켜지고, 출력이 $V_{DD}$ 가까이 올라가 $V_{SD}$가 작으므로 **트라이오드**입니다. $M_1$은 저항 $R_{on1}$처럼 동작해
$$V_{OH}\approx V_{DD}\frac{R_D}{R_D+R_{on1}},\qquad R_{on1}=\frac{1}{\mu_pC_{ox}(W/L)_1(V_{DD}-|V_{TH}|)}.$$
- NMOS 인버터(낮은 레벨이 저하)의 거울상: PMOS 단은 **높은 레벨이 저하**됩니다.
:::

:::ex 풀이
두 입력 레벨을 따로 계산하고, 높은 레벨에서는 트라이오드 가정을 확인합니다.
---
**낮은 레벨 ($V_{in}=V_{DD}=1.8\,\mathrm V$).** $V_{SG}=0<0.4\,\mathrm V$ → $M_1$ 꺼짐, $I_D=0$ → $V_{OL}=0$.

**높은 레벨 ($V_{in}=0$).** $V_{SG}=1.8\,\mathrm V$, 오버드라이브 $V_{SG}-|V_{TH}|=1.4\,\mathrm V$.
$$\mu_pC_{ox}\frac WL=100\,\mu\mathrm{A/V^2}\times\frac{20}{0.18}=11.1\,\mathrm{mA/V^2},\qquad R_{on1}=\frac{1}{11.1\,\mathrm{mA/V^2}\times1.4\,\mathrm V}=64.3\,\Omega.$$
저항으로 보면 $V_{OH}\approx1.8\times\dfrac{5000}{5064.3}=1.777\,\mathrm V$.

정확히는 $V_{SD}=u$로 두고 트라이오드 식과 $I_D=V_{out}/R_D=(V_{DD}-u)/R_D$를 같게 놓습니다.
$$\frac{1.8-u}{5\,\mathrm{k}\Omega}=11.1\,\mathrm{mA/V^2}\Big(1.4u-\frac{u^2}{2}\Big)
\;\Longrightarrow\;5.56u^2-15.76u+0.36=0\quad(\text{mA 단위})$$
작은 근 $u=23.0\,\mathrm{mV}$. 따라서
$$V_{OH}=1.8-0.023=1.78\,\mathrm V,\qquad I_D=\frac{1.777\,\mathrm V}{5\,\mathrm{k}\Omega}=0.355\,\mathrm{mA}.$$
**영역 확인:** $V_{SD}=0.023\,\mathrm V<V_{SG}-|V_{TH}|=1.4\,\mathrm V$ → 트라이오드 맞음.

**답:** $V_{OL}=0$, $V_{OH}\approx1.78\,\mathrm V$(약 23 mV 저하). 덧붙여, 출력이 높은 동안에는 $V_{DD}I_D=1.8\times0.355\,\mathrm{mA}=0.640\,\mathrm{mW}$의 정적 전력을 씁니다.
:::

:::warn 자주 하는 실수
- $V_{in}=0$에서 포화를 가정하는 것. 포화 전류는 $\frac12\times11.1\,\mathrm{mA/V^2}\times1.4^2=10.9\,\mathrm{mA}$이고, 이것이 $R_D$에 흐르면 $54.4\,\mathrm V$가 되어 $V_{DD}$를 넘습니다. 가정이 틀렸다는 신호입니다.
- PMOS의 켜짐 조건을 $V_{GS}>V_{TH}$로 NMOS처럼 쓰는 것. $V_{SG}>|V_{TH,p}|$(또는 $V_{GS}<V_{TH,p}$)입니다.
:::
` },
      { id: 'p7', label: '문제 16.14', title: '스위치와 저항 부하 인버터의 상승·하강 시간', where: '교재 연습문제 16.14 · 그림 16.43 · ★', secs: ['ch11:16.1'],
        body: R`
:::def 문제
(교재 연습문제 16.14) 인버터를 그림 16.43처럼 만들었다. $R_{on}$은 스위치의 온 저항이고, $R_{on}\ll R_2$여서 출력의 낮은 레벨 저하는 무시할 수 있다고 가정한다.
(a) $t=0$에 $S_1$이 꺼질 때 출력이 $V_{DD}$의 95 %에 이르는 시간을 구하라.
(b) $t=0$에 $S_1$이 켜질 때 출력이 $V_{DD}$의 5 %로 떨어지는 시간을 구하라. 결과를 (a)와 비교하라.
:::fig eqb1614
:::
:::

:::key 핵심 포인트
- 두 경우 모두 $C_L$ 하나의 1차 RC 회로입니다.
$$v(t)=v_\infty+(v_0-v_\infty)e^{-t/\tau}\;\Longrightarrow\;t=\tau\ln\frac{v_0-v_\infty}{v-v_\infty}.$$
- (a) 스위치가 열리면 $C_L$은 $R_2$로만 충전: $\tau=R_2C_L$.
- (b) 스위치가 닫히면 테브난 등가가 $v_\infty=V_{DD}\frac{R_{on1}}{R_2+R_{on1}}\approx0$, $\tau=(R_2\parallel R_{on1})C_L\approx R_{on1}C_L$.
:::

:::ex 풀이
초기값, 최종값, 시정수를 정하고 위 식에 넣습니다.
---
**(a) 상승.** $t<0$에서 $S_1$이 켜져 있었으므로 $v_0=V_{DD}\dfrac{R_{on1}}{R_2+R_{on1}}\approx0$. $t>0$에서 $v_\infty=V_{DD}$, $\tau=R_2C_L$.
$$v_{out}(t)\approx V_{DD}\big(1-e^{-t/R_2C_L}\big),\qquad0.95V_{DD}\;\Rightarrow\;e^{-t/R_2C_L}=0.05$$
$$t_{95\%}=R_2C_L\ln20\approx3.00\,R_2C_L.$$
(초기값을 살리면 $t=R_2C_L\ln\frac{20R_2}{R_2+R_{on1}}$로, $R_{on1}\ll R_2$에서 같은 값.)

**(b) 하강.** $v_0=V_{DD}$, $v_\infty=V_{DD}\dfrac{R_{on1}}{R_2+R_{on1}}\approx0$, $\tau=(R_2\parallel R_{on1})C_L\approx R_{on1}C_L$.
$$t_{5\%}=(R_2\parallel R_{on1})C_L\ln\frac{V_{DD}-v_\infty}{0.05V_{DD}-v_\infty}\approx R_{on1}C_L\ln20\approx3.00\,R_{on1}C_L.$$

**비교.**
$$\frac{t_{5\%}}{t_{95\%}}\approx\frac{R_{on1}}{R_2}\ll1.$$
하강이 훨씬 빠릅니다. 낮은 레벨을 깨끗하게 하려면 $R_2$를 크게 해야 하고(5 % 저하 이내로 두려면 $R_2\ge19R_{on1}$), 그러면 상승이 느려집니다. 저항 부하 인버터의 이 비대칭이 CMOS 인버터(풀업도 트랜지스터)로 넘어가는 동기입니다.
:::

:::warn 자주 하는 실수
- (b)의 시정수를 $R_2C_L$로 쓰는 것. 스위치가 닫히면 $C_L$이 보는 저항은 $R_2$와 $R_{on1}$의 **병렬**입니다.
- $R_{on}\ll R_2$ 가정의 역할을 놓치는 것. $R_2\le19R_{on1}$이면 $v_\infty\ge0.05V_{DD}$라 출력이 5 %에 **영원히** 닿지 못합니다. 그래서 문제가 이 가정을 둡니다.
:::
` },
      { id: 'p8', label: '문제 16.35', title: 'NMOS가 부하 커패시턴스를 방전하는 시간', where: '교재 연습문제 16.35 · 그림 16.23(a) · ★', secs: ['ch11:16.2'],
        body: R`
:::def 문제
(교재 연습문제 16.35) 그림 16.23(a)의 회로에서 입력이 $t=0$에 0에서 $V_1$으로 뛴다. $V_{out}(t=0)=V_{DD}$, $(W/L)_1=1/0.18$, $C_L=30\,\mathrm{fF}$일 때 출력이 $V_{DD}/2$로 떨어지는 데 걸리는 시간을 (a) $V_1=V_{DD}$, (b) $V_1=V_{DD}/2$에 대해 구하라. ($\mu_nC_{ox}=200\,\mu\mathrm{A/V^2}$, $V_{TH}=0.4\,\mathrm V$, $V_{DD}=1.8\,\mathrm V$: 교재 16장 공통 가정)
:::fig eqb1635
:::
:::

:::key 핵심 포인트
- 회색 $M_2$는 꺼져 있다고 보므로 $M_1$의 전류만이 $C_L$을 방전합니다: $C_L\,\dfrac{dV_{out}}{dt}=-I_{D1}$.
- $V_{out}\ge V_1-V_{TH}$인 동안 $M_1$은 **포화** → 전류 일정, 출력이 직선으로 떨어짐. 그 아래는 **트라이오드** → 전류가 줄며 곡선.
- $V_1=V_{DD}$이면 강의의 식이 그대로 쓰입니다.
$$T_{PHL}=R_{on1}C_L\Big[\frac{2V_{TH}}{V_{DD}-V_{TH}}+\ln\Big(3-\frac{4V_{TH}}{V_{DD}}\Big)\Big],\qquad R_{on1}=\frac{1}{\mu_nC_{ox}(W/L)_1(V_{DD}-V_{TH})}$$
:::

:::ex 풀이
(a)는 포화 구간과 트라이오드 구간을 나누어 더하고, (b)는 포화가 끝까지 유지되는지부터 봅니다.
---
공통: $\mu_nC_{ox}(W/L)_1=200\,\mu\mathrm{A/V^2}\times\dfrac{1}{0.18}=1.11\,\mathrm{mA/V^2}$.

**(a) $V_1=V_{DD}=1.8\,\mathrm V$** (오버드라이브 1.4 V).

**포화 구간** ($1.8\,\mathrm V\to V_{DD}-V_{TH}=1.4\,\mathrm V$):
$$I_{D1}=\tfrac12(1.11\,\mathrm{mA/V^2})(1.4\,\mathrm V)^2=1.09\,\mathrm{mA},\qquad t_1=\frac{C_L\,\Delta V}{I_{D1}}=\frac{30\,\mathrm{fF}\times0.4\,\mathrm V}{1.09\,\mathrm{mA}}=11.0\,\mathrm{ps}.$$
**트라이오드 구간** ($1.4\,\mathrm V\to0.9\,\mathrm V$): $C_L\dfrac{dV}{dt}=-\mu_nC_{ox}\dfrac WL\Big[(V_{DD}-V_{TH})V-\dfrac{V^2}{2}\Big]$를 적분하면
$$t_2=R_{on1}C_L\ln\frac{2(V_{DD}-V_{TH})-V_{DD}/2}{V_{DD}/2}=R_{on1}C_L\ln\Big(3-\frac{4V_{TH}}{V_{DD}}\Big).$$
$R_{on1}=\dfrac{1}{1.11\,\mathrm{mA/V^2}\times1.4\,\mathrm V}=643\,\Omega$, $R_{on1}C_L=19.3\,\mathrm{ps}$, $\ln(2.111)=0.747$ → $t_2=14.4\,\mathrm{ps}$.
$$T_a=t_1+t_2=11.0+14.4=25.4\,\mathrm{ps}.$$
(강의 식으로 한 번에: $19.3\,\mathrm{ps}\times[0.571+0.747]=19.3\times1.319=25.4\,\mathrm{ps}$.)

**(b) $V_1=V_{DD}/2=0.9\,\mathrm V$** (오버드라이브 0.5 V).
포화 경계는 $V_{out}=V_1-V_{TH}=0.5\,\mathrm V$. 출력은 1.8 V에서 0.9 V까지만 내려가므로 **내내 포화**이고 전류가 일정합니다.
$$I_{D1}=\tfrac12(1.11\,\mathrm{mA/V^2})(0.5\,\mathrm V)^2=139\,\mu\mathrm A,\qquad T_b=\frac{C_L(V_{DD}/2)}{I_{D1}}=\frac{30\,\mathrm{fF}\times0.9\,\mathrm V}{139\,\mu\mathrm A}=194\,\mathrm{ps}.$$

**비교.** $T_b/T_a=7.64$. 포화 전류가 오버드라이브의 제곱에 비례하므로 $(1.4/0.5)^2=7.84$배 가까이 느려집니다. 입력 레벨이 저하되면 다음 단의 속도가 크게 떨어진다는 뜻입니다.

:::fig eqb1635g
:::
:::

:::warn 자주 하는 실수
- (b)에도 (a)의 강의 식을 그대로 쓰는 것. 그 식은 $V_{GS}=V_{DD}$일 때 유도한 것이고, $V_1=V_{DD}/2$이면 포화 경계가 $0.5\,\mathrm V$로 내려가 트라이오드 구간이 없습니다.
- (a)를 처음부터 트라이오드($R_{on1}C_L\ln2$ 같은 RC 방전)로 계산하는 것. 처음에는 $V_{DS}=1.8\,\mathrm V>1.4\,\mathrm V$라 포화입니다.
- 실제 CMOS 인버터라면 $V_{in}=V_{DD}/2$에서 $M_2$도 켜져($V_{SG2}=0.9\,\mathrm V>0.4\,\mathrm V$) 방전 전류를 깎습니다. 이 문제는 그림대로 $M_2$를 빼고 계산한 값입니다.
:::
` },
      { id: 'p9', label: '문제 16.50', title: 'CMOS NOR 게이트의 동적 소비 전력', where: '교재 연습문제 16.50 · 그림 16.46 · ★', secs: ['ch11:16.2', 'ch11:16.3'],
        body: R`
:::def 문제
(교재 연습문제 16.50) CMOS NOR 게이트가 $20\,\mathrm{fF}$의 부하 커패시턴스를 구동한다. 입력 파형이 그림 16.46과 같고 각각의 주파수가 $f_1=500\,\mathrm{MHz}$일 때 게이트가 소비하는 전력을 구하라. 크로바 전류(crowbar current, 두 망이 동시에 켜져 흐르는 관통 전류)는 무시한다. ($V_{DD}=1.8\,\mathrm V$: 교재 16장 공통 가정)
:::

:::key 핵심 포인트
- 출력이 0에서 $V_{DD}$로 한 번 올라갈 때마다 전원은 $C_LV_{DD}^2$의 에너지를 내줍니다(절반은 $C_L$에 저장되었다가 방전 때 NMOS에서, 절반은 충전 중 PMOS에서 열이 됨).
- 그래서 $P=(\text{출력의 상승 횟수/초})\times C_LV_{DD}^2$. **입력이 아니라 출력이 몇 번 바뀌는지**를 세는 문제입니다.
- 그림에서 $B$는 $A$보다 1/4 주기 늦습니다. NOR 출력은 $A=B=0$일 때만 1.
:::

:::ex 풀이
한 주기를 네 토막으로 나누어 출력을 적고, 상승 횟수를 셉니다.
---
| 구간 (1/4 주기) | $A$ | $B$ | $Y=\overline{A+B}$ |
|---|---|---|---|
| 1 | 1 | 0 | 0 |
| 2 | 1 | 1 | 0 |
| 3 | 0 | 1 | 0 |
| 4 | 0 | 0 | 1 |

출력은 한 주기에 1/4 주기 동안만 높고, 상승은 **한 주기에 한 번**($B$가 내려가는 순간)입니다. 곧 출력이 바뀌는 주파수도 $f_1$.

:::fig eqb1650
:::

$$P=f_1C_LV_{DD}^2=(500\times10^{6})(20\times10^{-15})(1.8)^2=32.4\,\mu\mathrm W.$$
(한 주기에 전원이 내주는 에너지는 $C_LV_{DD}^2=64.8\,\mathrm{fJ}$, 주기는 $1/f_1=2\,\mathrm{ns}$.)

**참고.** 출력 주파수는 입력의 위상 관계로 정해집니다. 두 입력이 같은 위상이어도 출력은 한 주기에 한 번 바뀌어 같은 전력이지만, $B=\overline A$처럼 서로 반대이면 출력은 늘 0이라 (내부 노드를 무시하면) 동적 전력이 0입니다.
:::

:::warn 자주 하는 실수
- $\frac12C_LV_{DD}^2f$를 쓰는 것. 그것은 PMOS(또는 NMOS) 한쪽에서만 소모되는 몫입니다. 전원이 내주는 전체는 $C_LV_{DD}^2f$.
- 입력이 둘이라고 $2f_1$을 쓰는 것. 전력은 **출력**이 올라가는 횟수로 정해집니다.
:::
` },
      { id: 'p10', label: '문제 16.52', title: 'NMOS 부분에서 쌍대 PMOS 부분과 CMOS 게이트 만들기', where: '교재 연습문제 16.52 · 그림 16.47 · ★★', secs: ['ch11:16.3'],
        body: R`
:::def 문제
(교재 연습문제 16.52) 그림 16.47의 각 NMOS 부분에 대해 쌍대(dual) PMOS 부분을 그리고, 전체 CMOS 게이트를 구성하고, 그 게이트가 수행하는 논리 함수를 구하라.
:::fig eqb1652n1
:::
:::fig eqb1652n2
:::
:::

:::key 핵심 포인트
- NMOS 망: **직렬 = AND, 병렬 = OR**. 풀다운 함수 $F_n$이 1이면 출력이 0이므로 $Y=\overline{F_n}$.
- 쌍대 PMOS 망: 같은 입력을 쓰되 **직렬과 병렬을 모든 단계에서 맞바꿉니다.** PMOS는 입력이 0일 때 켜지므로, 드모르간 법칙에 의해 풀업이 켜지는 조건이 정확히 $\overline{F_n}$이 됩니다.
- 검산: 어떤 입력 조합에서도 두 망 중 **정확히 하나만** 켜져야 합니다(출력이 떠 있거나 전원이 단락되지 않음).
:::

:::ex 풀이
각 그림을 직렬·병렬 묶음으로 읽고, 묶음마다 직렬↔병렬을 바꿉니다. PMOS는 입력 A, B, C, D 순으로 $M_5$–$M_8$이라 부릅니다.
---
| | NMOS 부분 | $F_n$ | 쌍대 PMOS 부분 | $Y$ |
|---|---|---|---|---|
| (a) | $M_1$ 직렬 $(M_3\parallel M_2)$ | $A(B+C)$ | $M_5\parallel(M_7$–$M_6$ 직렬$)$ | $\overline{A(B+C)}$ |
| (b) | $(M_3\parallel M_2)$ 직렬 $M_1$ | $A(B+C)$ | $(M_7$–$M_6$ 직렬$)\parallel M_5$ | $\overline{A(B+C)}$ |
| (c) | $M_1$–$M_4$–$(M_3\parallel M_2)$ 직렬 | $AD(B+C)$ | $M_5\parallel M_8\parallel(M_7$–$M_6$ 직렬$)$ | $\overline{AD(B+C)}$ |
| (d) | $(M_3$–$M_4)\parallel(M_2$–$M_1)$ | $AB+CD$ | $(M_7\parallel M_8)$ 직렬 $(M_6\parallel M_5)$ | $\overline{AB+CD}$ |
| (e) | $(M_3\parallel M_2)$ 직렬 $(M_4\parallel M_1)$ | $(B+C)(A+D)$ | $(M_7$–$M_6$ 직렬$)\parallel(M_8$–$M_5$ 직렬$)$ | $\overline{(B+C)(A+D)}$ |

:::fig eqb1652c1
:::
:::fig eqb1652c2
:::
:::fig eqb1652c3
:::

**드모르간으로 검산** (PMOS가 켜지는 조건 = $Y$):
- (a), (b): $\overline{A(B+C)}=\bar A+\bar B\bar C$ → $A$ 하나 **또는** ($B$, $C$ 직렬)이 켜지는 풀업. 표와 같습니다.
- (c): $\overline{AD(B+C)}=\bar A+\bar D+\bar B\bar C$ → 세 가지가 병렬.
- (d): $\overline{AB+CD}=(\bar A+\bar B)(\bar C+\bar D)$ → 두 병렬 쌍이 직렬.
- (e): $\overline{(B+C)(A+D)}=\bar B\bar C+\bar A\bar D$ → 두 직렬 쌍이 병렬.

16개 입력 조합을 모두 넣어 보면 다섯 게이트 모두 풀업과 풀다운이 정확히 하나씩만 켜집니다.

**덧붙여.**
- (a)와 (b)는 논리 함수가 같고 트랜지스터의 순서만 다릅니다. (a)는 출력 노드에 드레인 하나($M_1$)만, (b)는 두 개($M_2$, $M_3$)가 붙어 출력 커패시턴스가 조금 다릅니다.
- (e)는 (d)에 가운데 도선 하나를 더한 것인데, 그 도선이 $C$–$A$, $B$–$D$ 경로를 새로 만들어 $F_n=(B+C)(A+D)=AB+CD+AC+BD$로 바뀝니다.
:::

:::warn 자주 하는 실수
- 맨 바깥 묶음만 바꾸는 것. 예를 들어 (c)의 PMOS는 “셋이 직렬”이 아니라 $M_5$, $M_8$, 그리고 $(M_7$–$M_6$ 직렬$)$의 **세 가지 병렬**입니다. 안쪽 묶음까지 모두 바꿔야 합니다.
- PMOS 게이트에 반전된 입력($\bar A$ 등)을 넣는 것. PMOS는 입력이 0일 때 스스로 켜지므로 같은 신호 $A$를 그대로 씁니다.
- (e)의 가운데 도선을 무시하고 (d)의 답을 쓰는 것.
:::
` },
    ],
  });
})();
