/* 기초회로이론 02 — 본문 그림 (도구: core/figkit.js) */
(function () {
  const R = String.raw;
  const { fig, el, wire, nd, term, iar, T, L, C, G2, dot } = window.FK;
  // a meter drawn as a circle with its letter; plus: where the + terminal mark goes
  const meter = (x, y, ch, px, py) => C(x, y, 13, 'sp') + T(x, y + 5, ch, { c: 'em', s: 13 }) + (px != null ? T(px, py, '+', { c: 'lb' }) : '');
  window.SITE_FIGS = Object.assign(window.SITE_FIGS || {}, {
    // 2.2 a linear element (through the origin) and an affine one
    c02Linear() {
      return G2(560, 210, '측정점을 지나는 선형 소자의 직선과, 원점을 지나지 않는 직선 v = mi + b', [
        { w: 300, h: 210, x: [0, 115], y: [0, 36], xl: 'i (mA)', yl: 'v (V)', title: '(a) 측정값과 v = 300i', m: [24, 14, 22, 30],
          xt: [[20, '20'], [50, '50'], [100, '100']], yt: [[6, '6'], [15, '15'], [30, '30']],
          c: [{ f: (i) => 0.3 * i, c: 'ld' }], extra: (X, Y) => [[20, 6], [50, 15], [100, 30]].map(([a, b]) => dot(X, Y, a, b)).join('') },
        { ox: 300, w: 260, h: 210, x: [-1.2, 3], y: [-1, 4], xl: 'i', yl: 'v', title: '(b) v = mi + b (b ≠ 0)', m: [24, 14, 22, 26],
          c: [{ f: (i) => 0.8 * i + 1, c: 'rx' }, { f: (i) => 0.8 * i, c: 'dm ds' }],
          extra: (X, Y) => dot(X, Y, 0, 1) + T(X(0) - 6, Y(1) + 4, 'b', { a: 'end', c: 'it' }) },
      ], R`(a) 세 측정점이 원점을 지나는 한 직선 위에 있으므로 $v=300i$로 모델링할 수 있습니다. (b) 기울기가 같아도 원점을 지나지 않으면(점선과 비교) 중첩성과 동차성이 깨져 선형 소자가 아닙니다.`);
    },
    // 2.5 ideal sources and their special cases
    c02Src() {
      return fig(560, 180, '이상 전압원, 이상 전류원, 개방 회로, 단락 회로',
        term(60, 30) + el('V', 60, 33, 60, 127, 'v_s') + term(60, 130) + iar(60, 50, 'd') + T(52, 54, 'i', { a: 'end', c: 'lb' }) +
        T(70, 158, '(a) 전압원', { c: 'em' }) +
        term(205, 30) + el('I', 205, 33, 205, 127, 'i_s', { rev: 1, vl: 'v' }) + term(205, 130) + T(210, 158, '(b) 전류원', { c: 'em' }) +
        term(350, 40) + term(350, 120) + T(340, 66, '+', { c: 'lb' }) + T(340, 84, 'v', { c: 'lb it' }) + T(340, 102, '−', { c: 'lb' }) + T(362, 84, 'i = 0', { a: 'start' }) +
        T(355, 158, '(c) 개방 (R = ∞)', { c: 'em' }) +
        term(490, 40) + wire(490, 43, 490, 117) + term(490, 120) + iar(490, 80, 'd') + T(500, 84, 'i', { a: 'start', c: 'lb' }) + T(470, 84, 'v = 0', { a: 'end' }) +
        T(490, 158, '(d) 단락 (R = 0)', { c: 'em' }),
        R`이상 전압원은 어떤 전류가 흘러도 단자 전압이 $v_s$이고, 이상 전류원은 어떤 전압이 걸려도 전류가 $i_s$입니다. 개방 회로는 $0$ A인 전류원, 단락 회로는 $0$ V인 전압원으로 볼 수 있습니다.`);
    },
    // 2.6 an ammeter in series and a voltmeter in parallel
    c02Meter() {
      return fig(560, 230, '12 V 전원, 6 kΩ, 4 kΩ의 직렬 회로에 전류계를 직렬로, 전압계를 4 kΩ에 병렬로 단 모습',
        el('V', 110, 50, 110, 190, '12 V', { side: -1 }) + el('R', 110, 50, 320, 50, '6 kΩ') + el('R', 320, 50, 320, 190, '4 kΩ') +
        wire(320, 190, 228, 190) + meter(215, 190, 'A', 238, 182) + wire(202, 190, 110, 190) + iar(270, 190, 'l', 'i_m') +
        wire(320, 50, 430, 50, 430, 107) + meter(430, 120, 'V', 444, 104) + wire(430, 133, 430, 190, 320, 190) +
        nd(320, 50) + nd(320, 190) + T(450, 128, 'v_m', { a: 'start', c: 'lb it' }) +
        T(215, 220, '전류계: 경로에 직렬', { c: 'em' }) + T(430, 220, '전압계: 소자에 병렬', { c: 'em' }),
        R`이상 전류계는 전압이 $0$인 단락, 이상 전압계는 전류가 $0$인 개방이라 회로를 바꾸지 않습니다. 계기는 $+$단자로 들어가는 전류, $+$단자 쪽이 높은 전압을 양수로 읽습니다. 여기서는 $i_m=1.2$ mA, $v_m=4.8$ V입니다.`);
    },
    // 2.7 the four dependent sources with their controlling branches
    c02Dep() {
      const panel = (x0, shortCtl, kind, expr, nm) => {
        let s = '';
        if (shortCtl) s += term(x0 + 30, 40) + wire(x0 + 30, 43, x0 + 30, 117) + term(x0 + 30, 120) + iar(x0 + 30, 80, 'd') + T(x0 + 38, 84, 'i_c', { a: 'start', c: 'lb' });
        else s += term(x0 + 30, 40) + term(x0 + 30, 120) + T(x0 + 30, 66, '+', { c: 'lb' }) + T(x0 + 30, 84, 'v_c', { c: 'lb it' }) + T(x0 + 30, 102, '−', { c: 'lb' });
        s += term(x0 + 95, 30) + el(kind, x0 + 95, 33, x0 + 95, 127, '') + term(x0 + 95, 130);
        return s + T(x0 + 68, 156, expr, { c: 'it' }) + T(x0 + 68, 178, nm, { c: 'em' });
      };
      return fig(560, 190, '네 가지 종속 전원: CCVS, VCVS, VCCS, CCCS와 제어 변수',
        panel(0, true, 'vs', 'v_d = r i_c', 'CCVS') + panel(140, false, 'vs', 'v_d = b v_c', 'VCVS') +
        panel(280, false, 'cs', 'i_d = g v_c', 'VCCS') + panel(420, true, 'cs', 'i_d = d i_c', 'CCCS'),
        R`왼쪽이 제어 변수를 재는 곳(전류는 단락을 지나는 전류, 전압은 개방 양단의 전압), 오른쪽 마름모가 종속 전원입니다. 이득의 단위는 $r$ [V/A $=\Omega$], $b$ [V/V], $g$ [A/V $=$ S], $d$ [A/A]입니다.`);
    },
    // 2.7 example: a CCVS controlled by the series current
    c02Ccvs() {
      return fig(560, 200, '20 V 전원, 4 Ω 직렬 저항, 12 Ω, 그리고 6i를 내는 CCVS',
        el('V', 120, 40, 120, 170, '20 V', { side: -1 }) + el('R', 120, 40, 280, 40, '4 Ω') + iar(160, 40, 'r', 'i') +
        el('R', 280, 40, 280, 170, '12 Ω') + wire(280, 40, 420, 40) + el('vs', 420, 40, 420, 170, '6i') + wire(120, 170, 420, 170) +
        nd(280, 40) + nd(280, 170) + T(288, 30, 'x', { a: 'start', c: 'it' }) + iar(420, 80, 'd', 'i_d', { side: -1 }),
        R`종속 전원 $6i$는 4 Ω을 지나는 전류 $i$에 따라 전압이 정해지는 CCVS입니다. 노드 $x$와 바닥 사이에 직접 걸려 있으므로 노드 전압이 곧 $6i$입니다.`);
    },
    // 2.7 example 2.7-1 (values changed): the power of a VCVS from the meter readings
    c02Vcvs() {
      return fig(560, 210, '12 V 전원, 1 Ω, 1 A 전류원, 2v_c를 내는 VCVS, 2 Ω',
        el('V', 80, 50, 80, 180, '12 V', { side: -1 }) + el('R', 80, 50, 220, 50, '1 Ω', { vl: 'v_c' }) +
        el('I', 220, 180, 220, 50, '1 A') + el('vs', 220, 50, 380, 50, '2v_c') + iar(405, 50, 'r', 'i_d') +
        el('R', 450, 50, 450, 180, '2 Ω') + wire(380, 50, 450, 50) + wire(80, 180, 450, 180) + nd(220, 50) + nd(220, 180),
        R`VCVS의 $+$단자는 왼쪽이고, $v_c$는 1 Ω 양단의 전압입니다. 전압계로 $v_c$를, 전류계로 $i_d$를 재면 VCVS의 전력을 바로 구할 수 있습니다.`);
    },
    // 2.7 BJT small-signal model as a VCCS in an amplifier
    c02Bjt() {
      return fig(560, 230, '트랜지스터 증폭기의 모델: v_in, R_B, r_π, 전압 제어 전류원 g_m v_be, R_C',
        el('V', 60, 60, 60, 190, 'v_in', { side: -1 }) + el('R', 60, 60, 200, 60, 'R_B') + iar(170, 60, 'r', 'i_b') +
        el('R', 200, 60, 200, 190, 'r_π', { vl: 'v_be', side: 1 }) + el('cs', 330, 60, 330, 190, 'g_m v_be') +
        wire(330, 60, 460, 60) + iar(400, 60, 'l', 'i_c') + el('R', 460, 60, 460, 190, 'R_C', { side: -1, vl: 'v_o' }) + wire(60, 190, 460, 190) +
        nd(200, 190) + nd(330, 190) + T(200, 50, 'b', { c: 'it' }) + T(330, 50, 'c', { c: 'it' }) + T(265, 212, 'e', { c: 'it' }) + nd(265, 190),
        R`베이스-이미터 사이는 저항 $r_\pi$, 컬렉터 전류는 $v_{be}$에 비례하는 VCCS $g_mv_{be}$로 모델링합니다. 종속 전원의 전류가 $R_C$에서 아래에서 위로 흐르므로 $v_o=-g_mv_{be}R_C$입니다.`);
    },
  });
})();
