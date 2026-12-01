/* 기초회로이론 01 — 본문 그림 (도구: core/figkit.js) */
(function () {
  const R = String.raw;
  const { fig, el, wire, term, iar, T, L, G2 } = window.FK;
  // a two-terminal box between a (x1) and b (x2) on the line y, with open terminals
  const box2 = (x1, x2, y, na = 'a', nb = 'b') => term(x1, y, na) + el('Z', x1 + 3, y, x2 - 3, y, '') + term(x2, y, nb, 'start');
  // "+ v −" (or "− v +") spelled under/over a box centred at cx
  const pol = (cx, y, left, name, right, c = 'lb') => T(cx - 34, y, left, { c }) + T(cx, y, name, { c: c + ' it' }) + T(cx + 34, y, right, { c });
  window.SITE_FIGS = Object.assign(window.SITE_FIGS || {}, {
    // 1.2 / 1.4 reference directions of the current and the voltage of one element
    c01Ref() {
      return fig(560, 150, '두 단자 소자의 전류 기준 방향 i1, i2와 전압 기준 극성 v_ab, v_ba',
        box2(50, 250, 80) + iar(95, 80, 'r', 'i_1') + iar(205, 80, 'l', 'i_2', { side: -1 }) +
        T(150, 135, '(a) 전류: i_1 = −i_2', { c: 'em' }) +
        box2(320, 520, 80) + pol(420, 58, '−', 'v_ba', '+', 'rl') + pol(420, 108, '+', 'v_ab', '−') +
        T(420, 135, '(b) 전압: v_ab = −v_ba', { c: 'em' }),
        R`기준 방향은 값이 아니라 **약속**입니다. 같은 전하 흐름을 $i_1$(a→b)로 적으면 양수, $i_2$(b→a)로 적으면 음수가 됩니다. 전압도 $+$를 어느 단자에 붙이느냐에 따라 부호가 바뀝니다.`);
    },
    // 1.2 DC and three time-varying currents
    c01Waves() {
      const p = (ox, title, f, yr, yt) => ({ ox, w: 140, h: 150, x: [-0.3, 4], y: yr, xl: 't', yl: 'i', title, m: [24, 10, 16, 22], yt, c: [{ f, a: 0, b: 4, c: 'ld' }] });
      return G2(560, 150, '직류, 램프, 정현파, 지수 전류의 시간 파형', [
        p(0, '(a) 직류 i = I', () => 1, [-0.3, 1.4], [[1, 'I']]),
        p(140, '(b) 램프 i = Mt', (t) => 0.3 * t, [-0.3, 1.4], []),
        p(280, '(c) 정현파 i = I sin ωt', (t) => Math.sin(Math.PI * t), [-1.3, 1.4], [[1, 'I'], [-1, '−I']]),
        p(420, '(d) 지수 i = Ie⁻ᵇᵗ', (t) => Math.exp(-1.1 * t), [-0.3, 1.4], [[1, 'I']]),
      ], R`세기가 변하지 않는 전류가 **직류**(DC), 시간에 따라 변하는 전류를 넓게 **교류**(AC)라 부르기도 하지만, 좁은 뜻의 교류는 (c)처럼 방향이 주기적으로 바뀌는 정현파 전류입니다.`);
    },
    // 1.2 example: the charge is the area under i(t)
    c01Charge() {
      const f = (t) => (t < 0 ? 0 : t < 1 ? 2 : 2 + 1.5 * (t - 1));
      return G2(560, 210, '구간별로 주어진 전류 i(t)와 0~3 s의 넓이', [{
        w: 560, h: 210, x: [-1, 3.8], y: [0, 6.4], xl: 't (s)', yl: 'i (A)', m: [14, 20, 24, 40],
        xt: [[-1, '−1'], [1, '1'], [2, '2'], [3, '3']], yt: [[2, '2'], [5, '5']], hg: [5], vg: [3],
        c: [{ f, a: -1, b: 3.6, n: 460, c: 'ld' }],
        inner: (X, Y) => `<path class="fl2" d="M${X(0)},${Y(0)}L${X(0)},${Y(2)}L${X(1)},${Y(2)}L${X(3)},${Y(5)}L${X(3)},${Y(0)}Z"/>`,
        t: [[0.5, 1, '2 C', { c: 'em' }], [2, 1.8, '7 C', { c: 'em' }]],
      }], R`전하는 전류 곡선 아래의 넓이입니다. 직사각형 $2\times1=2$ C와 사다리꼴 $\tfrac{(2+5)}{2}\times2=7$ C를 더해 $q(3)-q(0)=9$ C입니다.`);
    },
    // 1.5 passive sign convention: absorbed vs supplied
    c01Passive() {
      return fig(560, 160, '수동 부호 규약을 따르는 소자와 따르지 않는 소자',
        box2(40, 240, 70) + iar(80, 70, 'r', 'i') + pol(140, 100, '+', 'v', '−') +
        T(140, 140, '(a) i가 +단자로 들어감: vi = 받는 전력', { c: 'em' }) +
        box2(320, 520, 70) + iar(360, 70, 'r', 'i') + pol(420, 100, '−', 'v', '+') +
        T(420, 140, '(b) i가 −단자로 들어감: vi = 공급 전력', { c: 'em' }),
        R`(a)처럼 전류의 기준 방향이 전압의 $+$단자로 들어가게 잡는 것이 **수동 부호 규약**입니다. 그때 $p=vi$는 소자가 받는 전력이고, (b)에서는 같은 곱 $vi$가 소자가 내주는 전력입니다.`);
    },
    // 1.5 four devices: which absorb, which supply
    c01Four() {
      const dev = (cx, nm, left, v, right, I, dir) => box2(cx - 60, cx + 60, 60, '', '') + T(cx - 34, 36, left) + T(cx, 36, v) + T(cx + 34, 36, right) +
        iar(cx, 84, dir) + T(cx, 104, I) + T(cx, 128, nm, { c: 'em' });
      return fig(560, 140, '네 소자 A, B, C, D의 전압 극성과 전류 기준 방향',
        dev(70, '(A)', '+', '5 V', '−', '2 A', 'r') + dev(210, '(B)', '−', '2 V', '+', '5 A', 'r') +
        dev(350, '(C)', '+', '4 V', '−', '2.5 A', 'l') + dev(490, '(D)', '−', '2.5 V', '+', '4 A', 'l'),
        R`화살표는 전류의 기준 방향(그 방향으로 흐르는 전류의 값)입니다. 소자마다 전류가 $+$단자로 들어가는지부터 확인합니다.`);
    },
    // 1.5 example: supplied power and the energy delivered so far
    c01Exp() {
      const pa = { w: 280, h: 190, x: [0, 0.42], y: [0, 46], xl: 't (s)', m: [24, 12, 22, 34], xt: [[0.1, '0.1'], [0.2, '0.2'], [0.3, '0.3'], [0.4, '0.4']], vg: [0.1] };
      return G2(560, 190, '공급 전력 p(t) = 40exp(−10t)와 누적 에너지 w(t) = 4(1 − exp(−10t))', [
        Object.assign({}, pa, { title: '(a) 공급 전력 p (W)', yt: [[40, '40'], [20, '20']], c: [{ f: (t) => 40 * Math.exp(-10 * t), c: 'ld' }],
          inner: (X, Y) => `<path class="fl" d="M${X(0)},${Y(0)}` + Array.from({ length: 41 }, (_, k) => `L${X(k * 0.0025).toFixed(1)},${Y(40 * Math.exp(-k * 0.025)).toFixed(1)}`).join('') + `L${X(0.1)},${Y(0)}Z"/>` }),
        Object.assign({}, pa, { ox: 280, y: [0, 4.6], title: '(b) 공급한 에너지 w (J)', yt: [[4, '4'], [2.53, '2.53']], hg: [4, 2.53],
          c: [{ f: (t) => 4 * (1 - Math.exp(-10 * t)), c: 'rx' }] }),
      ], R`(a)의 칠한 넓이가 처음 $0.1$ s 동안 내준 에너지 $4(1-e^{-1})\approx2.53$ J이고, (b)는 그 넓이를 시간에 따라 누적한 곡선입니다. 끝까지 내주는 에너지는 $4$ J에 다가갑니다.`);
    },
  });
})();
