/* 기초전자회로 01 — 본문 그림 (도구: core/figkit.js) */
(function () {
  const { fig, el, wire, nd, term, gnd, rail, iar, gate, box, T, L, A, A2, P, Gp, G2, dot, R: rect, C: circ } = window.FK;
  const mixer = (x, y) => circ(x, y, 12, 'sp') + L(x - 8.5, y - 8.5, x + 8.5, y + 8.5, 'vl') + L(x - 8.5, y + 8.5, x + 8.5, y - 8.5, 'vl');
  const antenna = (x, y) => L(x, y, x, y - 26, 'vl') + P(`M${x - 9},${y - 40}L${x + 9},${y - 40}L${x},${y - 26}Z`, 'vl') +
    P(`M${x + 14},${y - 44}A12,12 0 0 1 ${x + 14},${y - 26}`, 'dm') + P(`M${x + 20},${y - 49}A18,18 0 0 1 ${x + 20},${y - 21}`, 'dm');
  const mic = (x, y) => P(`M${x},${y - 9}L${x},${y + 9}A9,9 0 0 0 ${x},${y - 9}Z`, 'vl');
  const speaker = (x, y) => rect(x, y - 6, 8, 12, 'sp') + P(`M${x + 8},${y - 6}L${x + 20},${y - 15}L${x + 20},${y + 15}L${x + 8},${y + 6}Z`, 'vl');
  const osc = (x, y) => box(x - 30, y + 34, 60, 24, '발진기') + A(x, y + 34, x, y + 13, 'vl', 7);
  const small = (x, y, s, a = 'middle') => T(x, y, s, { a, s: 11 });
  // filled region under y = f(x) between a and b, in a panel's data coordinates
  const fillUnder = (X, Y, f, a, b, n = 60) => {
    let d = `M${X(a)},${Y(0)}`;
    for (let k = 0; k <= n; k++) { const x = a + ((b - a) * k) / n; d += `L${X(x).toFixed(1)},${Y(f(x)).toFixed(1)}`; }
    return `<path class="fl2" d="${d}L${X(b)},${Y(0)}Z"/>`;
  };
  // first-order (RC) response of a bit stream with time constant tau (in bit periods)
  const bitWave = (bits, tau) => (t) => {
    let v = 0;
    const n = Math.min(Math.floor(t), bits.length - 1);
    for (let k = 0; k < n; k++) v = bits[k] + (v - bits[k]) * Math.exp(-1 / tau);
    return bits[n] + (v - bits[n]) * Math.exp(-(t - n) / tau);
  };

  window.SITE_FIGS = Object.assign(window.SITE_FIGS || {}, {
    e01Transceiver() {
      const y1 = 66, y2 = 196;
      const tx = T(20, 18, '송신기 (TX)', { a: 'start', c: 'em' }) +
        mic(40, y1) + wire(49, y1, 80, y1) + gate('BUF', 80, y1) + small(106, y1 + 30, '오디오 증폭기') +
        wire(140, y1, 168, y1) + mixer(180, y1) + small(180, y1 - 20, '믹서') + osc(180, y1) +
        wire(192, y1, 230, y1) + gate('BUF', 230, y1) + small(256, y1 + 30, '전력 증폭기') + wire(290, y1, 320, y1) + antenna(320, y1) +
        small(375, y1 - 8, '음성(약 20 kHz 대역)을', 'start') + small(375, y1 + 8, '반송파 f_C 근처로 올림', 'start');
      const rx = T(20, 140, '수신기 (RX)', { a: 'start', c: 'em' }) +
        antenna(40, y2) + wire(40, y2, 70, y2) + gate('BUF', 70, y2) + small(96, y2 + 30, '저잡음 증폭기') +
        wire(130, y2, 168, y2) + mixer(180, y2) + small(180, y2 - 20, '믹서') + osc(180, y2) +
        wire(192, y2, 220, y2) + box(220, y2 - 14, 64, 28, '저역 통과') + wire(284, y2, 300, y2) +
        gate('BUF', 300, y2) + small(326, y2 + 30, '오디오 증폭기') + wire(360, y2, 380, y2) + speaker(380, y2) +
        small(420, y2 - 8, 'f_C 근처 신호를', 'start') + small(420, y2 + 8, '0 Hz 근처로 내림', 'start');
      return fig(560, 262, '휴대전화 송신기와 수신기의 블록도: 송신기는 마이크, 오디오 증폭기, 발진기가 달린 믹서, 전력 증폭기, 안테나이고 수신기는 안테나, 저잡음 증폭기, 믹서, 저역 통과 필터, 오디오 증폭기, 스피커', tx + rx,
        '휴대전화의 송수신기. 강의 슬라이드에서 “?”로 그린 상자 안을 채운 모습이며, 증폭기·발진기·믹서·필터가 모두 트랜지스터 회로입니다.');
    },
    e01Spectrum() {
      const base = { w: 172, h: 150, x: [-3.2, 3.2], y: [0, 1.3], m: [24, 8, 26, 8], xl: 'f' };
      const bump = (c, hgt) => (x) => (Math.abs(x - c) <= 0.8 ? hgt * Math.sqrt(1 - ((x - c) / 0.8) ** 2) : NaN);
      const p1 = Object.assign({}, base, { ox: 0, title: 'X(f)', xt: [[-0.8, '−B'], [0.8, 'B']],
        c: [{ f: bump(0, 0.9), a: -0.8, b: 0.8 }], inner: (X, Y) => fillUnder(X, Y, bump(0, 0.9), -0.8, 0.8) });
      const p2 = Object.assign({}, base, { ox: 194, title: 'cos 2πf_{C}t의 스펙트럼', xt: [[-2, '−f_C'], [2, 'f_C']],
        extra: (X, Y) => A(X(-2), Y(0), X(-2), Y(0.9), 'ld', 9) + A(X(2), Y(0), X(2), Y(0.9), 'ld', 9) });
      const p3 = Object.assign({}, base, { ox: 388, title: '곱의 스펙트럼', xt: [[-2, '−f_C'], [2, 'f_C']],
        c: [{ f: bump(-2, 0.45), a: -2.8, b: -1.2 }, { f: bump(2, 0.45), a: 1.2, b: 2.8 }],
        inner: (X, Y) => fillUnder(X, Y, bump(-2, 0.45), -2.8, -1.2) + fillUnder(X, Y, bump(2, 0.45), 1.2, 2.8) });
      return fig(560, 152, '주파수 상향 변환: 0 근처에 있는 음성 스펙트럼 X(f)를 ±f_C의 임펄스 두 개와 합성곱하면 ±f_C 근처로 옮겨진 두 복사본이 생긴다',
        Gp(p1) + T(183, 104, '*', { s: 22 }) + Gp(p2) + T(377, 96, '⇒', { s: 16 }) + Gp(p3),
        '시간 영역에서 $x(t)$에 $\\cos 2\\pi f_Ct$를 곱하면 주파수 영역에서는 스펙트럼이 $\\pm f_C$로 옮겨지고 높이는 절반이 됩니다. $B$는 음성 대역폭(약 20 kHz)입니다.');
    },
    e01Bits() {
      const bits = [0, 1, 0, 0, 1, 1, 1, 0, 1];
      const panel = (oy, tau, name, per, rate) => ({ w: 560, h: 96, oy, x: [0, 9], y: [-0.25, 1.45], m: [8, 70, 16, 56], xl: 't',
        c: [{ f: bitWave(bits, tau), a: 0, b: 9, n: 540 }],
        t: [[-0.15, 0.4, name, { a: 'end', c: 'it' }], [9.15, 0.4, rate, { a: 'start' }]],
        extra: (X, Y) => L(X(4), Y(1.05), X(4), Y(1.3), 'dm') + L(X(5), Y(1.05), X(5), Y(1.3), 'dm') + A2(X(4), Y(1.22), X(5), Y(1.22), 'dm', 6) + T((X(4) + X(5)) / 2 + 26, Y(1.22) + 4, per, { a: 'start' }) });
      return G2(560, 196, '같은 비트열 010011101을 100 Mb/s(비트 주기 10 ns)로 보낸 각진 파형과 1 Gb/s(비트 주기 1 ns)로 보낸 둥근 파형',
        [panel(0, 0.025, 'x_1(t)', '10 ns', '100 Mb/s'), panel(98, 0.3, 'x_2(t)', '1 ns', '1 Gb/s')],
        '같은 회로의 상승·하강 시간은 그대로인데 비트 주기만 10 ns에서 1 ns로 줄면, 모서리가 둥글게 무너져 파형이 “아날로그”처럼 보입니다. 가로축은 비트 주기 단위입니다.');
    },
    e01Amp() {
      const amp = gate('BUF', 60, 96) + term(60, 96, 'v_in') + term(120, 96, 'v_out', 'start') +
        L(86, 89, 86, 56, 'vl') + rail(70, 102, 56) + T(86, 46, 'V_CC') + L(86, 103, 86, 126, 'vl') + gnd(86, 126) + T(110, 158, '접지', { s: 11 });
      const g = Gp({ ox: 210, w: 350, h: 190, x: [0, 4], y: [0, 1.3], m: [16, 16, 24, 34], yl: '이득',
        c: [{ f: (x) => 1 / Math.sqrt(1 + 10 ** (2 * (x - 2.6))), n: 200 }], vg: [2.6],
        extra: (X, Y) => A2(X(0), Y(0.55), X(2.6), Y(0.55), 'dm', 6) + T((X(0) + X(2.6)) / 2, Y(0.55) - 6, '대역폭') + T(X(2.95), Y(0.85), '고주파 감쇠', { a: 'start' }) + T(X(4), Y(0) + 17, '주파수 (로그 눈금)', { a: 'end' }) });
      return fig(560, 190, '증폭기 기호와 전원 연결, 그리고 주파수가 높아지면 이득이 떨어지는 주파수 응답', amp + g,
        '왼쪽: 전원 $V_{CC}$와 접지를 함께 그린 증폭기 기호(보통 전원은 생략합니다). 오른쪽: 이득이 평평한 구간의 폭이 대역폭이고, 대역폭이 넓을수록 빠른 신호를 다룹니다.');
    },
    e01Thev() {
      const th = T(95, 20, '테브난 등가', { c: 'em' }) + el('V', 45, 60, 45, 150, 'V_Th', { side: -1 }) + el('R', 45, 60, 150, 60, 'R_Th') + term(153, 60, 'a', 'start') +
        wire(45, 150, 150, 150) + term(153, 150, 'b', 'start');
      const no = T(270, 20, '노턴 등가', { c: 'em' }) + wire(215, 60, 320, 60) + wire(215, 150, 320, 150) + el('I', 215, 150, 215, 60, 'I_N', { side: -1 }) +
        el('R', 275, 60, 275, 150, 'R_N') + nd(275, 60) + nd(275, 150) + term(323, 60, 'a', 'start') + term(323, 150, 'b', 'start');
      const ts = T(462, 20, '시험 전원으로 R_Th 구하기', { c: 'em' }) + el('V', 390, 60, 390, 150, 'v_x', { side: -1 }) + wire(390, 60, 505, 60) + iar(418, 60, 'r', 'i_x') +
        nd(450, 60) + T(450, 50, 'X') + el('R', 450, 60, 450, 150, 'R_1') + el('cs', 505, 60, 505, 150, 'g_{m}v_X') + wire(390, 150, 505, 150) + nd(450, 150) + gnd(450, 150);
      return fig(560, 180, '테브난 등가 회로(전압원과 직렬 저항), 노턴 등가 회로(전류원과 병렬 저항), 그리고 저항 R_1과 종속 전류원 g_m v_X가 병렬인 노드에 시험 전압 v_x를 걸어 i_x를 재는 회로', th + no + ts,
        '선형 단자 쌍은 $V_{Th}$와 $R_{Th}$의 직렬, 또는 $I_N=V_{Th}/R_{Th}$와 $R_N=R_{Th}$의 병렬로 바꿀 수 있습니다. 오른쪽은 예제의 시험 전원 회로입니다.');
    },
    e01Lattice() {
      const dx = 46, dy = 44;
      const hb = (x1, x2, y, one) => L(x1, y - 3, x2, y - 3, 'vl') + (one ? '' : L(x1, y + 3, x2, y + 3, 'vl'));
      const vb = (x, y1, y2, one) => L(x - 3, y1, x - 3, y2, 'vl') + (one ? '' : L(x + 3, y1, x + 3, y2, 'vl'));
      function lat(cx, cy, mid, broken) {
        let s = '';
        for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) {
          const x = cx + i * dx, y = cy + j * dy;
          s += T(x, y + 4, i === 0 && j === 0 ? mid : 'Si', { c: i === 0 && j === 0 && mid !== 'Si' ? 'rl' : '' });
          if (i < 1) s += hb(x + 11, x + dx - 11, y, broken === `h${i}${j}`);
          if (j < 1) s += vb(x, y + 9, y + dy - 11, broken === `v${i}${j}`);
          if (i === -1) s += hb(x - 25, x - 11, y);
          if (i === 1) s += hb(x + 11, x + 25, y);
          if (j === -1) s += vb(x, y - 25, y - 11);
          if (j === 1) s += vb(x, y + 9, y + 23);
        }
        return s;
      }
      const cy = 82, e = (x, y) => circ(x, y, 3.6, 'dotf'), h = (x, y) => circ(x, y, 4.2, 'doto');
      const a = lat(95, cy, 'Si', 'h00') + h(118, cy + 3) + e(130, cy - 24) + A(121, cy - 7, 128, cy - 18, 'ld', 6);
      const b = lat(280, cy, 'P', '') + e(296, cy - 14);
      const c = lat(465, cy, 'B', 'v00') + h(468, cy + 22);
      const key = e(196, 206) + T(204, 210, '자유 전자', { a: 'start', c: 'lb', s: 11 }) + h(296, 206) + T(304, 210, '정공', { a: 'start', c: 'rl', s: 11 });
      return fig(560, 218, '실리콘 결정의 2차원 그림: (a) 진성 실리콘에서 공유 결합이 끊어져 자유 전자와 정공이 생김, (b) 인(P) 원자가 남는 전자 하나를 내놓음, (c) 붕소(B) 원자 옆 결합에 전자가 하나 비어 정공이 됨',
        a + b + c + T(95, 184, '(a) 진성: 전자–정공 쌍') + T(280, 184, '(b) n형: 도너 P') + T(465, 184, '(c) p형: 억셉터 B') + key,
        '이중선 하나가 전자 두 개로 이루어진 공유 결합입니다. 원자가 전자 5개인 인은 남는 전자를 내놓고(도너), 3개인 붕소는 결합 하나를 비워 정공을 만듭니다(억셉터).');
    },
    e01Drift() {
      const bar = rect(30, 62, 200, 46, 'bm') + A(95, 46, 165, 46, 'vl', 9) + T(178, 50, 'E', { a: 'start', c: 'it' }) +
        circ(62, 76, 5, 'doto') + A(70, 76, 120, 76, 'rx', 8) + circ(196, 95, 3.8, 'dotf') + A(188, 95, 140, 95, 'ld', 8) +
        T(130, 128, '정공: v_h = μ_{p}E', { c: 'rl', s: 11 }) + T(130, 144, '전자: v_e = −μ_{n}E', { c: 'lb', s: 11 }) +
        wire(30, 85, 14, 85, 14, 176, 108, 176) + el('bat', 108, 176, 152, 176, '') + wire(152, 176, 246, 176, 246, 85, 230, 85) + T(104, 166, '+') + T(157, 166, '−');
      const vel = (E) => (1350 * E * 1e3) / (1 + (1350 * E * 1e3) / 1e7) / 1e6;
      const g = Gp({ ox: 262, w: 298, h: 196, x: [0, 100], y: [0, 13], m: [16, 14, 26, 34], xl: 'E (kV/cm)', yl: 'v',
        xt: [[50, '50'], [100, '100']], yt: [[5, '5'], [10, '10']], hg: [10],
        c: [{ f: (E) => 1.35 * E, c: 'rx ds', a: 0, b: 8.4 }, { f: vel, n: 200 }],
        t: [[97, 10.6, 'v_sat', { a: 'end' }], [9.5, 11.6, 'v = μ_{0}E', { a: 'start', c: 'rl' }], [53, 7.3, 'μ = 174 cm²/(V·s)', { a: 'start', c: 'lb', s: 11 }]],
        extra: (X, Y) => dot(X, Y, 50, vel(50)) });
      return fig(560, 196, '전기장이 걸린 반도체 막대에서 정공은 전기장 방향, 전자는 반대 방향으로 드리프트한다. 오른쪽은 전기장에 따른 전자 속도로, 처음에는 μ_0E로 늘다가 v_sat에 포화한다', bar + g,
        '왼쪽: 정공과 전자는 반대로 움직이지만 전하의 부호도 반대여서 두 전류는 모두 $E$ 방향입니다. 오른쪽: $\\mu_0=1350\\ \\mathrm{cm^2/(V\\cdot s)}$, $v_{sat}=10^7$ cm/s인 실리콘 전자의 속도(세로축 단위 $10^6$ cm/s). 점은 0.2 μm에 1 V를 건 예제($E=50$ kV/cm)입니다.');
    },
    e01Diff() {
      const base = { w: 272, h: 170, x: [0, 1.25], y: [0, 1.3], m: [22, 14, 24, 30], xl: 'x', yl: 'n(x)' };
      const flow = (X, Y, pts) => pts.map(([x, y]) => A(X(x), Y(y), X(x + 0.13), Y(y), 'rx', 7)).join('');
      const p1 = Object.assign({}, base, { ox: 0, title: '선형 분포: J_n 일정', xt: [[1, 'L']], yt: [[1, 'N']],
        c: [{ f: (x) => 1 - x, a: 0, b: 1 }], extra: (X, Y) => flow(X, Y, [[0.16, 0.98], [0.46, 0.68], [0.76, 0.38]]) });
      const p2 = Object.assign({}, base, { ox: 288, title: '지수 분포: J_{n}이 줄어듦', xt: [[0.3, 'L_d'], [1, '']], yt: [[1, 'N']],
        c: [{ f: (x) => Math.exp(-x / 0.3), a: 0, b: 1.25 }, { f: (x) => 1 - x / 0.3, a: 0, b: 0.3, c: 'dm ds' }, { f: (x) => Math.exp(-1) * (1 - (x - 0.3) / 0.3), a: 0.2, b: 0.6, c: 'dm ds' }],
        extra: (X, Y) => flow(X, Y, [[0.08, 0.92], [0.4, 0.4], [0.8, 0.14]]) });
      return G2(560, 172, '확산 분포 두 가지: 직선으로 줄어드는 농도는 어디서나 기울기가 같아 확산 전류가 일정하고, 지수로 줄어드는 농도는 기울기가 줄어 확산 전류도 줄어든다', [p1, p2],
        '확산 전류는 농도의 기울기에 비례합니다. 오른쪽의 점선은 $x=0$과 $x=L_d$에서의 접선으로, 기울기가 $1/e$로 줄어든 만큼 전류도 줄어듭니다.');
    },
  });
})();
