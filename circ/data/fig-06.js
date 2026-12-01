/* 기초회로이론 06 — 에너지 저장 소자: 본문 그림 (도구: core/figkit.js) */
(function () {
  const R = String.raw;
  const { fig, el, wire, nd, term, gnd, iar, opamp, T, L, A, C: circ, mom, G2 } = window.FK;
  // switch el('sw', x1, y, x2, y) drawn left to right: label above, curved arrow about the pivot (opening: blade lifts; closing: blade drops)
  const piv = (x1, x2) => (x1 + x2) / 2 - 13;
  const sw = (x1, x2, y, name, open) => el('sw', x1, y, x2, y, '', { closed: !!open }) + T((x1 + x2) / 2, y - 26, name) +
    (open ? mom(piv(x1, x2), y, 18, 6, 58, 'ld') : mom(piv(x1, x2), y, 18, 62, 12, 'ld'));
  // capacitors with their own + v − marks (the plates are too short for el's o.vl)
  const capV = (x, y1, y2, name, v) => { const m = (y1 + y2) / 2; return el('C', x, y1, x, y2, name) + T(x - 16, m - 8, '+', { c: 'lb' }) + T(x - 16, m + 17, '−', { c: 'lb' }) + T(x - 24, m + 5, v, { a: 'end', c: 'lb' }); };
  const capH = (x1, x2, y, name, v) => { const m = (x1 + x2) / 2; return el('C', x1, y, x2, y, name) + T(m - 14, y + 20, '+', { c: 'lb' }) + T(m + 14, y + 20, '−', { c: 'lb' }) + T(m, y + 34, v, { c: 'lb' }); };
  // current source with a drawn arrow (x1,y1) → (x2,y2)
  const isrc = (x1, y1, x2, y2, name, o) => { const cx = (x1 + x2) / 2, cy = (y1 + y2) / 2, d = Math.hypot(x2 - x1, y2 - y1), ux = (x2 - x1) / d, uy = (y2 - y1) / d; return el('I', x1, y1, x2, y2, name, o) + A(cx - 8 * ux, cy - 8 * uy, cx + 9 * ux, cy + 9 * uy, 'vl', 7); };
  window.SITE_FIGS = Object.assign(window.SITE_FIGS || {}, {
    c06CapTri() {
      const tk = [[1, '1'], [2, '2'], [3, '3']];
      return G2(560, 200, '커패시터 전압의 삼각 파형과 그 전류의 계단 파형', [
        { w: 280, h: 200, x: [-0.4, 4], y: [-5, 15], xt: tk, yt: [[12, '12']], hg: [12], xl: 't (s)', yl: 'v (V)',
          c: [{ pts: [[-0.4, 0], [0, 0], [2, 12], [3, 0], [4, 0]] }] },
        { w: 280, h: 200, ox: 280, x: [-0.4, 4], y: [-30, 18], xt: tk, yt: [[12, '12'], [-24, '−24']], hg: [12, -24], xl: 't (s)', yl: 'i (mA)',
          c: [{ pts: [[-0.4, 0], [0, 0], [0, 12], [2, 12], [2, -24], [3, -24], [3, 0], [4, 0]], c: 'rx' }] },
      ], R`7.2절 예제 1: $C=2\,\mathrm{mF}$. 전압의 기울기가 바뀌는 순간 전류 $i=C\,dv/dt$는 계단처럼 뛰지만, 전압은 끊기지 않습니다.`);
    },
    c06CapEnergy() {
      const tk = [[1, '1'], [2, '2'], [3, '3'], [4, '4']], x = [-0.3, 5];
      const v = (t) => (t < 2 ? 50 * t : t < 3 ? 100 - 50 * (t - 2) : 50);
      return G2(560, 290, '커패시터의 전압, 전류, 전력, 에너지 파형', [
        { w: 280, h: 145, x, y: [-12, 118], xt: tk, yt: [[100, '100'], [50, '50']], hg: [50], xl: 't (s)', yl: 'v (V)',
          c: [{ f: v, a: 0, b: 5 }] },
        { w: 280, h: 145, ox: 280, x, y: [-0.15, 0.15], xt: tk, yt: [[0.1, '0.1'], [-0.1, '−0.1']], xl: 't (s)', yl: 'i (A)',
          c: [{ pts: [[0, 0.1], [2, 0.1], [2, -0.1], [3, -0.1], [3, 0], [5, 0]], c: 'rx' }] },
        { w: 280, h: 145, oy: 145, x, y: [-13, 13], xt: tk, yt: [[10, '10'], [-10, '−10']], hg: [-5], xl: 't (s)', yl: 'p (W)',
          c: [{ pts: [[0, 0], [2, 10], [2, -10], [3, -5], [3, 0], [5, 0]] }],
          t: [[0.9, 7, '저장', { c: 'lb' }], [3.9, -8, '반환', { c: 'lb' }]] },
        { w: 280, h: 145, ox: 280, oy: 145, x, y: [-1.2, 12], xt: tk, yt: [[10, '10'], [2.5, '2.5']], hg: [2.5], xl: 't (s)', yl: 'w (J)',
          c: [{ f: (t) => 0.001 * v(t) * v(t), a: 0, b: 5, c: 'rx' }] },
      ], R`7.3절 예제 2: $C=2\,\mathrm{mF}$. 전력이 양수인 동안 에너지가 쌓여 $t=2$ s에 10 J이 되고, 전력이 음수인 1초 동안 7.5 J을 돌려준 뒤 2.5 J이 남습니다.`);
    },
    c06CapSP() {
      return fig(560, 200, '전압원에 C1이 직렬, C2와 C3가 병렬로 연결된 회로',
        el('V', 80, 50, 80, 170, 'v_s', { side: -1 }) + capH(80, 240, 50, 'C_1', 'v_1') + iar(108, 50, 'r', 'i') +
        capV(240, 50, 170, 'C_2', 'v_2') + wire(240, 50, 400, 50) + capV(400, 50, 170, 'C_3', 'v_3') +
        wire(80, 170, 400, 170) + nd(240, 50) + nd(240, 170),
        R`7.4절 예제 1의 회로. $C_2$와 $C_3$은 같은 두 노드 사이에 있으므로 병렬이고, 그 묶음은 $C_1$과 같은 전류 $i$를 받으므로 $C_1$과 직렬입니다.`);
    },
    c06IndSP() {
      return fig(560, 200, '단자 a, b 사이에 4 mH와 2 mH가 직렬이고 6 mH와 12 mH가 병렬인 회로',
        term(100, 50, 'a') + term(100, 170, 'b') + T(84, 104, '+') + T(84, 128, '−') + T(70, 116, 'v', { c: 'it' }) +
        el('L', 100, 50, 260, 50, '4 mH') + iar(124, 50, 'r', 'i') + el('L', 100, 170, 260, 170, '2 mH', { side: -1 }) +
        wire(260, 50, 420, 50) + wire(260, 170, 420, 170) + el('L', 300, 50, 300, 170, '6 mH') + el('L', 420, 50, 420, 170, '12 mH') +
        nd(300, 50) + nd(300, 170),
        R`7.7절 예제 1의 회로. 6 mH와 12 mH는 병렬, 그 묶음과 위·아래의 4 mH, 2 mH는 같은 전류 $i$가 지나므로 직렬입니다.`);
    },
    c06Init1() {
      return fig(560, 210, '12 V 전원, 2 옴, t=0에 열리는 스위치, 커패시터, 4 옴, 인덕터로 된 회로',
        el('V', 70, 60, 70, 180, '12 V', { side: -1 }) + el('R', 70, 60, 170, 60, '2 Ω') + sw(170, 250, 60, 't = 0', 1) +
        capV(270, 60, 180, '1/2 F', 'v_C') + wire(250, 60, 270, 60) + el('R', 270, 60, 410, 60, '4 Ω') +
        el('L', 410, 60, 410, 180, '1 H') + iar(410, 84, 'd', 'i_L') + wire(70, 180, 410, 180) + nd(270, 60) + nd(270, 180),
        R`7.8절 예제 1. 스위치는 $t<0$ 동안 닫혀 있다가 $t=0$에 열립니다. $t=0^-$에서는 커패시터를 개방, 인덕터를 단락으로 보고 풉니다.`);
    },
    c06Init2() {
      // SPDT switch 2: pivot P, contact B (to node b, before t = 0), contact A (back to node a, after t = 0)
      const P = [340, 70], B = [378, 70], A = [372, 40];
      const spdt = circ(P[0], P[1], 2.2, 'jt') + circ(B[0], B[1], 2.2, 'jt') + circ(A[0], A[1], 2.2, 'jt') + L(P[0] + 2, P[1], B[0] - 2, B[1], 'vl') +
        mom(P[0], P[1], 30, 4, 50, 'ld') + T(352, 96, 'S_2, t = 0', { a: 'start' });
      return fig(560, 250, '스위치 두 개와 3 A 전류원이 있는 회로',
        el('V', 60, 130, 60, 220, '12 V', { side: -1 }) + el('R', 60, 130, 150, 130, '2 Ω') + sw(150, 230, 130, 'S_1, t = 0', 0) + wire(230, 130, 240, 130) +
        capV(240, 130, 220, '1/2 F', 'v_C') + el('R', 240, 130, 420, 130, '1 Ω') + el('L', 420, 130, 420, 220, '1 H') + iar(420, 146, 'd', 'i_L') +
        wire(240, 130, 240, 22, A[0], 22, A[0], A[1] - 2) + isrc(240, 70, 338, 70, '3 A') + wire(B[0] + 2, B[1], 420, 70, 420, 130) + spdt +
        wire(60, 220, 420, 220) + nd(240, 130) + nd(420, 130) + nd(240, 220) + nd(240, 70) + T(250, 148, 'a', { a: 'start', c: 'it' }) + T(430, 124, 'b', { a: 'start', c: 'it' }),
        R`7.8절 예제 2. 스위치 1은 $t=0$에 닫힙니다. 스위치 2는 $t<0$ 동안 3 A 전류원을 노드 a에서 b로 잇다가, $t=0$에 위쪽 접점으로 넘어가 전류원의 두 단자를 단락시켜 회로에서 떼어 냅니다.`);
    },
    c06Integ() {
      const amp = (ox, inEl, fbEl, title) => {
        const x = ox + 140, y = 96;
        return T(ox + 140, 158, title, { c: 'em' }) + term(ox + 24, y - 15, 'x(t)') +
          el(inEl, ox + 24, y - 15, ox + 120, y - 15, inEl === 'C' ? '1 μF' : '1 MΩ') + wire(ox + 120, y - 15, x - 10, y - 15) +
          wire(ox + 120, y - 15, ox + 120, 42) + el(fbEl, ox + 120, 42, x + 90, 42, fbEl === 'C' ? '1 μF' : '1 MΩ') + wire(x + 90, 42, x + 90, y) +
          opamp(x, y) + wire(x + 70, y, x + 110, y) + term(x + 110, y, '', 'start') + nd(ox + 120, y - 15) + nd(x + 90, y) +
          wire(x - 10, y + 15, x - 18, y + 15, x - 18, y + 22) + gnd(x - 18, y + 22);
      };
      return fig(560, 170, '연산 증폭기 미분기와 적분기',
        amp(0, 'C', 'R', '미분기') + T(258, 120, 'y', { a: 'middle', c: 'it' }) + amp(280, 'R', 'C', '적분기') + T(538, 120, 'y', { a: 'middle', c: 'it' }),
        R`왼쪽: 반전 미분기 $y=-RC\,\dfrac{dx}{dt}$. 오른쪽: 반전 적분기 $y=-\dfrac{1}{RC}\displaystyle\int_0^t x\,d\tau$. 두 회로 모두 $RC=1$ s입니다.`);
    },
    c06SumInt() {
      const x = 330, y = 120;
      return fig(560, 190, '입력 두 개를 받는 가산 적분기',
        term(90, 60, 'x_1') + el('R', 90, 60, 250, 60, 'R_1') + iar(118, 60, 'r', 'i_1') + term(90, 120, 'x_2') + el('R', 90, 120, 250, 120, 'R_2') + iar(118, 120, 'r', 'i_2', { side: -1 }) +
        wire(250, 120, 250, 105, x - 10, 105) + wire(250, 60, 250, 105) + wire(250, 60, 250, 30) + el('C', 250, 30, x + 100, 30, 'C') + wire(x + 100, 30, x + 100, y) +
        opamp(x, y) + wire(x + 70, y, x + 150, y) + term(x + 150, y, 'y', 'start') + nd(250, 60) + nd(250, 105) + nd(x + 100, y) + iar(285, 30, 'r', 'i_C') +
        wire(x - 10, y + 15, x - 18, y + 15, x - 18, y + 22) + gnd(x - 18, y + 22),
        R`가산 적분기. 반전 입력 노드는 가상 접지이므로 $i_1=x_1/R_1$, $i_2=x_2/R_2$이고, 두 전류의 합이 모두 커패시터로 흘러 $y=-\displaystyle\int_0^t\Big(\frac{x_1}{R_1C}+\frac{x_2}{R_2C}\Big)d\tau$가 됩니다.`);
    },
  });
})();
