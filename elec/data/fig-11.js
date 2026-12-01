/* 기초전자회로 11 — 본문 그림: NMOS·CMOS 인버터, VTC와 잡음 여유, 지연 파형, 충전 과정, NOR·NAND (도구: core/figkit.js) */
(function () {
  const { fig, el, wire, nd, term, gnd, rail, mos, T, L, A, C: circ, G, G2, Gp, dim, dot } = window.FK;
  const R = String.raw, VDD = 1.8, VT = 0.4;
  // 저항 부하 NMOS 인버터의 VTC (예제 1: k_n R_D = 10 /V)
  const nmosVtc = (kR) => (v) => {
    const x = v - VT;
    if (x <= 0) return VDD;
    const ys = VDD - 0.5 * kR * x * x;
    if (ys >= x) return ys;
    const b = x + 1 / kR;
    return b - Math.sqrt(b * b - (2 * VDD) / kR);
  };
  // 제곱 법칙 전류 / k (ov = V_GS − V_TH, vds = V_DS)
  const sq = (ov, vds) => (ov <= 0 ? 0 : vds < ov ? ov * vds - (vds * vds) / 2 : (ov * ov) / 2);
  // CMOS 인버터 VTC: I_D1 = |I_D2|를 이분법으로 풂 (r = k_p/k_n, lam: 채널 길이 변조)
  const cmosVtc = (r, lam = 0) => (v) => {
    let lo = 0, hi = VDD;
    const f = (o) => sq(v - VT, o) * (1 + lam * o) - r * sq(VDD - v - VT, VDD - o) * (1 + lam * (VDD - o));
    for (let i = 0; i < 50; i++) { const m = (lo + hi) / 2; if (f(m) > 0) hi = m; else lo = m; }
    return (lo + hi) / 2;
  };
  // PMOS가 C_L을 충전: [시간(ps), V_out, |I_D2|(µA)]
  function charge(kp, CL = 50e-15, tEnd = 400e-12) {
    const out = [];
    let v = 0;
    const dt = 0.25e-12;
    for (let i = 0; i * dt <= tEnd + 1e-15; i++) {
      const id = kp * sq(VDD - VT, VDD - v);
      if (i % 8 === 0) out.push([i * dt * 1e12, v, id * 1e6]);
      v += (id / CL) * dt;
    }
    return out;
  }
  const num = (x, y, s) => circ(x, y, 7.5, 'sp') + T(x, y + 4, s, { s: 10 });

  window.SITE_FIGS = Object.assign(window.SITE_FIGS || {}, {
    e11NmosInv() {
      const f = nmosVtc(10);
      const sch = rail(90, 150, 35, 'V_DD') + el('R', 120, 35, 120, 105, 'R_D') + nd(120, 105) + wire(120, 105, 230, 105) +
        nd(185, 105) + el('C', 185, 105, 185, 165, 'C_L') + gnd(185, 165) + mos(90, 135, { name: 'M_1' }) + gnd(120, 165) +
        wire(55, 135, 90, 135) + term(55, 135, 'V_in') + term(230, 105, 'V_out', 'start');
      const pan = Gp({
        x: [0, 1.95], y: [0, 1.95], w: 290, h: 230, ox: 270, oy: 5,
        xt: [[0.4, 'V_TH'], [1.8, 'V_DD']], yt: [[1.8, 'V_DD'], [0.125, 'V_OL']], xl: 'V_in', yl: 'V_out',
        c: [{ f: (v) => v - VT, a: VT, b: 1.95, c: 'dm ds' }, { f, b: VDD, c: 'ld' }],
        extra: (X, Y) => dot(X, Y, 0.908, 0.508),
        t: [[0.06, 1.6, '꺼짐', { a: 'start' }], [0.72, 1.55, '포화', { a: 'start' }], [1.1, 0.5, '트라이오드', { a: 'start' }]],
      });
      return fig(560, 240, '저항 부하 NMOS 인버터의 회로도와 전압 전달 특성',
        sch + pan,
        R`저항 부하 NMOS 인버터와 그 VTC(예제 1의 값: $V_{DD}=1.8$ V, $V_{TH}=0.4$ V, $k_nR_D=10\ \mathrm{V^{-1}}$). 점선은 포화·트라이오드 경계 $V_{out}=V_{in}-V_{TH}$이고 점은 경계점 $(0.908,\ 0.508)$ V입니다. $V_{in}=V_{DD}$에서도 출력은 0이 아니라 $V_{OL}\approx0.125$ V에 머뭅니다.`);
    },
    e11NoiseMargin() {
      const f = nmosVtc(10), VIL = 0.5, VIH = 0.9928;
      return G({
        x: [0, 1.95], y: [0, 1.95], h: 250, label: 'NMOS 인버터 VTC의 기울기 -1 점과 잡음 여유',
        xt: [[VIL, 'V_IL'], [VIH, 'V_IH'], [1.8, 'V_DD']], yt: [[1.8, 'V_DD']], xl: 'V_in', yl: 'V_out', vg: [VIL, VIH],
        c: [{ f, b: VDD, c: 'ld' }, { f: (v) => 1.75 - (v - VIL), a: 0.33, b: 0.67, c: 'rx' }, { f: (v) => 0.3464 - (v - VIH), a: 0.84, b: 1.15, c: 'rx' }],
        extra: (X, Y) => dim(X(0), X(VIL), Y(1.0), 'NM_L') + dim(X(VIH), X(1.8), Y(1.0), 'NM_H') + dot(X, Y, VIL, 1.75) + dot(X, Y, VIH, 0.3464),
        t: [[0.3, 1.58, '−1', { a: 'end', c: 'rl' }], [0.8, 0.3, '−1', { a: 'end', c: 'rl' }]],
        cap: R`예제 1의 NMOS 인버터에서 VTC의 기울기가 $-1$인 두 점. $V_{IL}=0.5$ V에서 $M_1$은 포화, $V_{IH}=0.993$ V에서는 트라이오드 영역에 있습니다. 입력 0이 $V_{IL}$까지, 입력 1이 $V_{IH}$까지 흔들려도 출력은 거의 변하지 않으므로 $NM_L=V_{IL}$, $NM_H=V_{DD}-V_{IH}$입니다.`,
      });
    },
    e11Delay() {
      const vin = (t) => (t < 1 ? 0 : t < 1.3 ? (t - 1) / 0.3 : t < 5.5 ? 1 : t < 5.8 ? 1 - (t - 5.5) / 0.3 : 0);
      const vout = (t) => (t < 4.3 ? 1 / (1 + Math.exp((t - 2.2) / 0.22)) : 1 / (1 + Math.exp(-(t - 7.2) / 0.32)));
      const f9 = 2.2 - 0.22 * Math.log(9), f1 = 2.2 + 0.22 * Math.log(9), r1 = 7.2 - 0.32 * Math.log(9), r9 = 7.2 + 0.32 * Math.log(9);
      return G({
        x: [0, 10.2], y: [-0.2, 1.32], h: 250, m: [10, 40, 12, 40], label: '입력과 출력 파형에서 상승 시간, 하강 시간, 전파 지연',
        yt: [[1, 'V_DD']], hg: [0.1, 0.5, 0.9],
        c: [{ f: vin, c: 'rx', n: 600 }, { f: vout, c: 'ld', n: 600 }],
        extra: (X, Y) => T(X(10.2), Y(0) + 15, 't', { a: 'end' }) + ['10%', '50%', '90%'].map((s, i) => T(X(10.2) + 4, Y([0.1, 0.5, 0.9][i]) + 4, s, { a: 'start' })).join('') +
          dim(X(1.15), X(2.2), Y(0.5), 'T_PHL') + dim(X(5.65), X(7.2), Y(0.5), 'T_PLH') +
          L(X(f9), Y(0.9), X(f9), Y(1.17), 'dm ds') + L(X(f1), Y(0.1), X(f1), Y(1.17), 'dm ds') + dim(X(f9), X(f1), Y(1.17), 'T_F') +
          L(X(r1), Y(0.1), X(r1), Y(-0.1), 'dm ds') + L(X(r9), Y(0.9), X(r9), Y(-0.1), 'dm ds') + dim(X(r1), X(r9), Y(-0.1), 'T_R', { below: 1 }),
        t: [[0.55, 1.07, 'V_in', { c: 'rl' }], [3.1, 1.07, 'V_out', { c: 'lb' }]],
        cap: R`상승·하강 시간과 전파 지연의 정의. $T_F$, $T_R$은 출력이 $0.9V_{DD}$와 $0.1V_{DD}$ 사이를 지나는 시간이고, $T_{PHL}$, $T_{PLH}$는 입력이 $0.5V_{DD}$를 지난 순간부터 출력이 $0.5V_{DD}$를 지날 때까지의 시간입니다. 첨자 HL, LH는 출력이 바뀌는 방향입니다.`,
      });
    },
    e11CmosInv() {
      const f = cmosVtc(1, 0.02);
      const sch = rail(115, 175, 30, 'V_DD') + wire(145, 30, 145, 40) + mos(115, 70, { pmos: 1, name: 'M_2' }) + wire(145, 100, 145, 110) +
        mos(115, 140, { name: 'M_1' }) + gnd(145, 170) + nd(145, 105) + wire(145, 105, 235, 105) + nd(200, 105) +
        el('C', 200, 105, 200, 165, 'C_L') + gnd(200, 165) + wire(115, 70, 95, 70, 95, 140, 115, 140) + nd(95, 105) +
        wire(60, 105, 95, 105) + term(60, 105, 'V_in') + term(235, 105, 'V_out', 'start');
      const pan = Gp({
        x: [0, 1.95], y: [0, 1.95], w: 280, h: 240, ox: 280, oy: 2,
        xt: [[VT, 'V_TH1'], [0.9, 'V_M'], [1.4, ''], [1.8, 'V_DD']], yt: [[1.8, 'V_DD']], xl: 'V_in', yl: 'V_out', vg: [VT, 1.4],
        c: [{ f: (v) => v, c: 'dm ds' }, { f, c: 'ld', n: 500 }],
        extra: (X, Y) => num(X(0.2), Y(1.8) + 15, '1') + num(X(0.66) + 12, Y(f(0.66)) - 12, '2') + num(X(0.9) + 15, Y(0.9) - 4, '3') +
          num(X(1.14) + 4, Y(f(1.14)) - 15, '4') + num(X(1.62), Y(0) - 13, '5') + dot(X, Y, 0.9, 0.9),
      });
      return fig(560, 250, 'CMOS 인버터의 회로도와 다섯 영역으로 나뉜 전압 전달 특성',
        sch + pan,
        R`CMOS 인버터와 대칭 크기($k_n=k_p$, $V_{TH1}=\lvert V_{TH2}\rvert=0.4$ V, $V_{DD}=1.8$ V)의 VTC. ① $M_1$ 꺼짐 ② $M_1$ 포화·$M_2$ 트라이오드 ③ 둘 다 포화 ④ $M_1$ 트라이오드·$M_2$ 포화 ⑤ $M_2$ 꺼짐. 세로 점선은 $V_{TH1}$과 $V_{DD}-\lvert V_{TH2}\rvert=1.4$ V, 대각 점선 $V_{out}=V_{in}$과 만나는 점이 스위칭 문턱 $V_M=0.9$ V입니다.`);
    },
    e11Charge() {
      const runs = [200e-6, 400e-6, 800e-6].map((k) => charge(k));
      const tSat = (2 * VT * 50e-15) / (400e-6 * (VDD - VT) ** 2) * 1e12;
      const left = {
        x: [0, 400], y: [0, 2.0], w: 300, h: 230, m: [14, 16, 24, 52],
        xt: [[100, '100'], [200, '200'], [300, '300']], yt: [[VT, '|V_TH2|'], [VDD, 'V_DD']], hg: [VT, VDD], vg: [tSat], xl: 't (ps)', yl: 'V_out',
        c: runs.map((r, i) => ({ pts: r.map((p) => [p[0], p[1]]), c: i === 1 ? 'ld' : 'dm' })),
        t: [[45, 1.62, '800', { a: 'end' }], [215, 1.16, '400', { c: 'lb', a: 'start' }], [330, 1.12, '200', { a: 'start' }]],
      };
      const right = {
        x: [0, 400], y: [0, 450], w: 260, h: 230, ox: 300, m: [14, 16, 24, 40],
        xt: [[100, '100'], [200, '200'], [300, '300']], yt: [[200, '200'], [392, '392']], vg: [tSat], xl: 't (ps)', yl: '|I_D2| (µA)',
        c: [{ pts: runs[1].filter((p) => p[0] <= 340).map((p) => [p[0], p[2]]), c: 'ld' }],
        t: [[tSat + 8, 300, '포화', { a: 'start' }], [170, 330, '트라이오드', { a: 'start' }]],
      };
      return G2(560, 230, 'PMOS가 부하 커패시턴스를 충전할 때 출력 전압과 충전 전류의 시간 변화', [left, right],
        R`입력이 $V_{DD}$에서 0으로 바뀐 뒤 $M_2$가 $C_L=50$ fF를 충전하는 과정($V_{DD}=1.8$ V, $\lvert V_{TH2}\rvert=0.4$ V). 왼쪽: $k_p=\mu_pC_{ox}(W/L)_2$가 200, 400, 800 µA/V²일 때의 $V_{out}(t)$, 굵은 선이 400 µA/V². 오른쪽: 굵은 선의 충전 전류. $V_{out}<\lvert V_{TH2}\rvert$인 처음 51 ps 동안 $M_2$는 포화라 전류가 일정하고 출력이 직선으로 오르며, 그 뒤 트라이오드 영역에서 전류가 줄어 오름이 느려집니다.`);
    },
    e11Nor() {
      return fig(560, 260, 'CMOS 2입력 NOR 게이트의 회로도',
        rail(305, 355, 25, 'V_DD') + mos(300, 55, { pmos: 1, name: 'M_4' }) + mos(300, 115, { pmos: 1, name: 'M_3' }) + wire(330, 145, 330, 170) + nd(330, 160) +
        mos(150, 200, { name: 'M_1' }) + mos(300, 200, { name: 'M_2' }) + gnd(180, 230) + gnd(330, 230) +
        wire(180, 170, 180, 160, 330, 160) + wire(330, 160, 410, 160) + term(410, 160, 'V_out', 'start') +
        term(95, 200, 'A') + wire(95, 200, 150, 200) + nd(125, 200) + wire(125, 200, 125, 55, 300, 55) +
        term(255, 200, 'B') + wire(255, 200, 300, 200) + nd(275, 200) + wire(275, 200, 275, 115, 300, 115) +
        T(470, 70, '직렬 PMOS', { a: 'start' }) + T(470, 86, '(풀업)', { a: 'start' }) + T(470, 210, '병렬 NMOS', { a: 'start' }) + T(470, 226, '(풀다운)', { a: 'start' }),
        R`CMOS NOR: $V_{out}=\overline{A+B}$. 풀다운의 NMOS $M_1$, $M_2$는 병렬이라 어느 입력이든 1이면 출력이 0이 되고, 풀업의 PMOS $M_3$, $M_4$는 직렬이라 두 입력이 모두 0일 때만 출력이 $V_{DD}$로 올라갑니다. B의 세로선이 출력선과 엇갈리는 곳은 연결점(점)이 아닙니다.`);
    },
    e11Nand() {
      return fig(560, 285, 'CMOS 2입력 NAND 게이트의 회로도',
        rail(215, 345, 30, 'V_DD') + mos(200, 60, { pmos: 1, name: 'M_3' }) + mos(300, 60, { pmos: 1, name: 'M_4' }) +
        wire(230, 90, 230, 105, 330, 105) + wire(330, 90, 330, 140) + nd(330, 105) +
        mos(300, 170, { name: 'M_2' }) + mos(300, 230, { name: 'M_1' }) + gnd(330, 260) +
        wire(330, 105, 410, 105) + term(410, 105, 'V_out', 'start') +
        term(120, 230, 'A') + wire(120, 230, 300, 230) + nd(160, 230) + wire(160, 230, 160, 60, 200, 60) +
        term(220, 170, 'B') + wire(220, 170, 300, 170) + nd(270, 170) + wire(270, 170, 270, 60, 300, 60) +
        T(470, 50, '병렬 PMOS', { a: 'start' }) + T(470, 66, '(풀업)', { a: 'start' }) + T(470, 200, '직렬 NMOS', { a: 'start' }) + T(470, 216, '(풀다운)', { a: 'start' }),
        R`CMOS NAND: $V_{out}=\overline{AB}$. 풀다운의 NMOS $M_1$, $M_2$는 직렬이라 두 입력이 모두 1일 때만 출력이 0이 되고, 풀업의 PMOS $M_3$, $M_4$는 병렬이라 어느 입력이든 0이면 출력이 $V_{DD}$가 됩니다. 느린 PMOS가 직렬로 쌓이지 않아 NOR보다 유리합니다.`);
    },
    e11Aoi() {
      const g = (x, y, s) => term(x - 30, y, s) + wire(x - 30, y, x, y);
      return fig(560, 315, 'Y = not(AB + C)를 구현한 CMOS 회로: 풀다운과 풀업의 쌍대 구조',
        rail(340, 380, 25, 'V_DD') + mos(330, 55, { pmos: 1, name: 'M_6' }) + g(330, 55, 'C') + nd(360, 85) + wire(240, 85, 360, 85) +
        mos(210, 115, { pmos: 1, name: 'M_4' }) + g(210, 115, 'B') + mos(330, 115, { pmos: 1, name: 'M_5' }) + g(330, 115, 'A') +
        wire(240, 145, 240, 185) + wire(240, 160, 360, 160) + wire(360, 145, 360, 170) + nd(240, 160) + nd(360, 160) +
        wire(360, 160, 440, 160) + term(440, 160, 'V_out', 'start') +
        mos(330, 200, { name: 'M_1' }) + g(330, 200, 'A') + mos(330, 260, { name: 'M_2' }) + g(330, 260, 'B') + gnd(360, 290) +
        mos(210, 215, { name: 'M_3' }) + g(210, 215, 'C') + wire(240, 245, 240, 290) + gnd(240, 290),
        R`$V_{out}=\overline{AB+C}$의 CMOS 구현(같은 글자의 게이트는 같은 입력에 연결). 풀다운은 $A$, $B$의 **직렬**($M_1$–$M_2$)에 $C$($M_3$)가 **병렬**이고, 풀업은 그 쌍대로 $A$, $B$의 **병렬**($M_4$, $M_5$)에 $C$($M_6$)가 **직렬**입니다.`);
    },
  });
})();
