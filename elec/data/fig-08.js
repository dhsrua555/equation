/* 기초전자회로 08 — 본문 그림 (도구: core/figkit.js) */
(function () {
  const { fig, el, wire, nd, term, gnd, rail, iar, mos, T, L, A, G, dim, dot, P, R: rect, C: circ } = window.FK;
  const k1 = (v, u) => (v < u ? u * v - v * v / 2 : u * u / 2); // normalised drain current, u = overdrive
  // a MOS cross-section: substrate from x0 to x1, top at y; wells [[x, w, label]]; gates [[x, w]]
  const xsec = (x0, x1, y, sub, wells, gates) =>
    rect(x0, y, x1 - x0, 80, 'bm') + L(x0, y, x1, y, 'gd') + T(x0 + 8, y + 72, sub, { a: 'start' }) +
    wells.map(([x, w, lab, c]) => rect(x, y, w, 26, c || 'bm2') + T(x + w / 2, y + 17, lab)).join('') +
    gates.map(([x, w]) => rect(x, y - 7, w, 7, 'fl2') + L(x, y - 7, x + w, y - 7, 'gd') + rect(x, y - 19, w, 12, 'sp')).join('');
  const pin = (x, y1, y2, lab) => L(x, y1, x, y2, 'vl') + circ(x, y2 - 3, 3, 'sp') + T(x, y2 - 11, lab);
  window.SITE_FIGS = Object.assign(window.SITE_FIGS || {}, {
    e08Struct() {
      const y = 110;
      return fig(560, 220, 'NMOS 트랜지스터의 단면과 회로 기호',
        xsec(30, 370, y, 'p형 기판', [[55, 70, 'n+'], [265, 70, 'n+']], [[115, 160]]) +
        pin(90, y, 62, 'S') + pin(235, y - 19, 62, 'G') + pin(300, y, 62, 'D') + pin(380, y + 40, 150, '') + L(370, y + 40, 380, y + 40, 'vl') + T(392, y + 44, 'B', { a: 'start' }) +
        dim(125, 265, y + 44, 'L') + T(180, y + 22, 't_ox', { a: 'start', c: 'lb' }) + A(174, y + 14, 174, y - 2, 'dm', 6) +
        T(165, y - 26, '폴리실리콘 게이트', { s: 11 }) + T(195, y + 64, '폭 W는 지면에 수직', { s: 11 }) +
        mos(450, 120, { name: 'M_1' }) + wire(480, 90, 480, 64) + T(480, 58, 'D') + wire(480, 150, 480, 176) + T(480, 192, 'S') + wire(420, 120, 450, 120) + T(414, 124, 'G', { a: 'end' }),
        '왼쪽: p형 기판에 두 $n^+$ 영역(소스·드레인)을 만들고 그 사이를 얇은 산화막($t_{ox}$)과 게이트로 덮은 NMOS. 두 $n^+$ 영역 사이의 거리가 채널 길이 $L$입니다. 오른쪽: 회로 기호(몸체 단자 B는 보통 생략하고 가장 낮은 전위에 연결합니다).');
    },
    e08Taper() {
      const y = 100;
      const panel = (ox, pinch, cap) => {
        const xs = ox + 70, xd = ox + 200, xe = pinch ? ox + 168 : xd;
        const ch = pinch ? 'M' + xs + ',' + y + 'L' + xe + ',' + y + 'L' + xs + ',' + (y + 9) + 'Z' : 'M' + xs + ',' + y + 'L' + xd + ',' + y + 'L' + xd + ',' + (y + 3) + 'L' + xs + ',' + (y + 10) + 'Z';
        return xsec(ox + 20, ox + 250, y, '', [[ox + 30, 40, 'n+'], [ox + 200, 40, 'n+']], [[xs, xd - xs]]) +
          P(ch, 'fl2') + P(ch.replace(/Z$/, ''), 'ld') +
          pin(ox + 50, y, 52, 'S') + pin(ox + 135, y - 19, 52, 'V_G') + pin(ox + 220, y, 52, 'V_D') +
          (pinch ? L(xe, y + 14, xe, y + 40, 'dm ds') + T(xe, y + 52, 'L_1', { c: 'lb' }) + T(xd, y + 52, 'L') + L(xd, y + 30, xd, y + 40, 'dm') : T(xd, y + 52, 'L')) +
          T(ox + 70, y + 52, '0') + T(ox + 135, y + 92, cap, { c: 'em' });
      };
      return fig(560, 210, '트라이오드와 포화에서 채널 모양',
        panel(10, false, '트라이오드: V_DS < V_GS − V_TH') + panel(290, true, '포화: V_DS ≥ V_GS − V_TH'),
        '채널(파란 쐐기)의 두께는 그 지점의 게이트-채널 전압 $V_{GS}-V(x)$에서 $V_{TH}$를 뺀 값에 비례합니다. 왼쪽: 드레인 쪽으로 얇아지지만 끝까지 이어짐. 오른쪽: 드레인 끝의 전압이 $V_{TH}$ 아래로 내려가 채널이 $L_1$에서 끊긴 핀치오프 상태.');
    },
    e08IdVds() {
      const us = [0.4, 0.6, 0.8, 1.0];
      const c = [];
      us.forEach((u) => {
        c.push({ f: (v) => k1(v, u), a: 0, b: 1.9, c: 'vl' });
        c.push({ f: (v) => u * v - v * v / 2, a: u, b: Math.min(2 * u, 1.9), c: 'dm ds' });
      });
      c.push({ f: (v) => v * v / 2, a: 0, b: 1.05, c: 'rx' });
      return G({ x: [0, 2], y: [0, 0.6], h: 260, m: [16, 20, 28, 40], label: 'NMOS의 ID-VDS 특성 곡선족과 트라이오드·포화 경계',
        xl: 'V_DS', yl: 'I_D', xt: us.map((u) => [u, '']), c,
        t: [[0.26, 0.5, '트라이오드', { c: 'rl' }], [1.55, 0.53, '포화', { c: 'em' }], [1.08, 0.58, 'V_DS = V_GS − V_TH', { a: 'start', c: 'rl' }],
          ...us.map((u, i) => [1.92, u * u / 2 + 0.022, 'V_GS' + (i + 1), { a: 'end', s: 11 }])],
        cap: '오버드라이브 $V_{GS}-V_{TH}$를 0.4, 0.6, 0.8, 1.0 V로 바꾼 곡선($\\tfrac12\\mu_nC_{ox}W/L=1\\,\\mathrm{mA/V^2}$). 각 곡선은 포물선으로 오르다 꼭짓점 $V_{DS}=V_{GS}-V_{TH}$에서 평평해집니다. 점선은 트라이오드 식을 그대로 이어 그린 비물리적 부분이고, 주황 곡선 $I_D=\\tfrac12\\mu_nC_{ox}\\tfrac WLV_{DS}^2$이 두 영역의 경계입니다.' });
    },
    e08Ex() {
      return fig(560, 240, '드레인 저항이 달린 NMOS 바이어스 회로',
        rail(240, 320, 40, 'V_DD = 1.8 V') + el('R', 280, 40, 280, 120, 'R_D = 5 kΩ') + iar(280, 108, 'd') + T(270, 112, 'I_D', { a: 'end', c: 'lb' }) + nd(280, 120) + T(290, 122, 'X', { a: 'start' }) +
        mos(250, 150, { name: 'M_1' }) + T(316, 172, 'W/L = 2/0.18', { a: 'start' }) + gnd(280, 180) +
        wire(250, 150, 180, 150) + el('V', 180, 150, 180, 210, '1 V', { side: -1 }) + gnd(180, 210) +
        T(380, 110, 'μ_{n}C_{ox} = 100 μA/V²', { a: 'start' }) + T(380, 132, 'V_TH = 0.4 V', { a: 'start' }),
        '6.2c절 예제의 회로. 게이트-소스 전압 1 V로 $M_1$을 켜고, 드레인 전압 $V_X$로 동작 영역을 판정합니다.');
    },
    e08Clm() {
      const lam = 0.25, us = [0.5, 0.7, 0.9];
      const c = [];
      us.forEach((u, i) => {
        c.push({ f: (v) => k1(v, u) * (1 + lam * v), a: 0, b: 2.2, c: i === 1 ? 'ld' : 'vl' });
        c.push({ f: (v) => (u * u / 2) * (1 + lam * v), a: -1 / lam, b: u, c: 'dm ds' });
      });
      return G({ x: [-4.3, 2.3], y: [0, 0.75], h: 230, m: [16, 20, 28, 20], label: '채널 길이 변조로 기울어진 포화 구간',
        xl: 'V_DS', yl: 'I_D', xt: [[-1 / lam, '−1/λ'], [0, '0']], c,
        extra: (X, Y) => dot(X, Y, -1 / lam, 0),
        t: [[1.4, 0.71, 'λ ∝ 1/L', { a: 'start', c: 'lb' }]],
        cap: '$\\lambda\\ne0$이면 포화 구간의 전류가 $(1+\\lambda V_{DS})$에 비례해 기울어집니다. 직선을 왼쪽으로 늘이면 모두 $V_{DS}=-1/\\lambda$에서 만납니다(바이폴라의 얼리 전압과 같은 그림). 기울기의 역수가 출력 저항 $r_O\\approx1/(\\lambda I_D)$입니다.' });
    },
    e08Models() {
      const sat = // large-signal, saturation
        term(50, 70, 'G', 'end') + T(62, 92, '+') + T(70, 112, 'V_GS', { a: 'start' }) + T(62, 134, '−') +
        wire(50, 150, 130, 150) + nd(130, 150) + wire(130, 150, 130, 175) + term(130, 178, '') + T(142, 182, 'S', { a: 'start' }) +
        el('I', 130, 70, 130, 150, '') + wire(130, 70, 130, 55, 170, 55) + term(173, 55, 'D', 'start') +
        T(18, 214, 'I_D = ½μ_{n}C_{ox}(W/L)(V_GS − V_TH)²(1 + λV_DS)', { a: 'start', s: 11 }) + T(110, 24, '(a) 대신호 모델 (포화)', { c: 'em' });
      const ss = // small-signal
        term(290, 70, 'G', 'end') + T(302, 92, '+') + T(310, 112, 'v_gs', { a: 'start' }) + T(302, 134, '−') +
        wire(290, 150, 480, 150) + nd(390, 150) + wire(390, 150, 390, 175) + term(390, 178, '') + T(402, 182, 'S', { a: 'start' }) +
        el('cs', 390, 60, 390, 150, 'g_m v_gs') + el('R', 480, 60, 480, 150, 'r_O') + wire(390, 60, 520, 60) + nd(480, 60) + term(523, 60, 'D', 'start') +
        T(410, 24, '(b) 소신호 모델', { c: 'em' }) + T(300, 214, 'g_m = 2I_{D}/(V_{GS} − V_{TH}),  r_O ≈ 1/(λI_D)', { a: 'start', s: 11 });
      return fig(560, 228, 'MOSFET의 대신호 모델과 소신호 모델', sat + ss,
        '(a) 포화 영역의 대신호 모델: 게이트는 열려 있고, 드레인에서 소스로 $V_{GS}$로 조절되는 전류가 흐릅니다. (b) 바이어스점에서 선형화한 소신호 모델: 종속 전류원 $g_mv_{gs}$와 채널 길이 변조를 나타내는 $r_O$.');
    },
    e08Pmos() {
      const a = // PMOS biased with a gate voltage, drain resistor to ground
        rail(70, 150, 30, 'V_DD') + mos(80, 80, { pmos: 1, name: 'M_1' }) + wire(110, 50, 110, 30) +
        wire(80, 80, 40, 80) + el('V', 40, 80, 40, 150, 'V_G', { side: -1 }) + gnd(40, 150) +
        iar(110, 122, 'd', 'I_D') + el('R', 110, 110, 110, 190, 'R_D') + gnd(110, 190) + nd(110, 110) + T(100, 108, 'V_D', { a: 'end' }) +
        T(95, 222, '(a) PMOS 바이어스', { c: 'em' });
      const b = // diode-connected NMOS and PMOS
        mos(270, 130, { name: 'M_1' }) + wire(300, 100, 300, 80) + wire(270, 130, 255, 130, 255, 90, 300, 90) + nd(300, 90) + gnd(300, 160) + term(300, 77, '') +
        A(318, 46, 302, 66, 'ld') + T(322, 44, 'R_X', { a: 'start', c: 'lb' }) +
        rail(390, 470, 30, 'V_DD') + mos(400, 80, { pmos: 1, name: 'M_2' }) + wire(430, 50, 430, 30) + wire(400, 80, 385, 80, 385, 120, 430, 120) + nd(430, 120) + wire(430, 110, 430, 140) + term(430, 143, '') +
        A(450, 184, 434, 152, 'ld') + T(454, 196, 'R_Y', { a: 'start', c: 'lb' }) +
        T(370, 222, '(b) 다이오드 연결: R_X = R_Y = (1/g_m) ∥ r_O', { c: 'em' });
      return fig(560, 236, 'PMOS 바이어스 회로와 다이오드 연결 소자', a + b,
        '(a) 소스를 $V_{DD}$에 둔 PMOS. 전류는 소스에서 드레인으로 흐르고, $V_D\\le V_G+\\lvert V_{TH}\\rvert$이면 포화입니다. (b) 게이트를 드레인에 묶은 NMOS와 PMOS는 두 단자에서 본 소신호 임피던스가 모두 $\\tfrac1{g_m}\\|r_O$입니다.');
    },
    e08Cmos() {
      const y = 110;
      return fig(560, 210, 'n-웰을 쓴 CMOS 공정의 단면',
        rect(20, y, 520, 80, 'bm') + L(20, y, 540, y, 'gd') + T(30, y + 72, 'p형 기판', { a: 'start' }) +
        rect(300, y, 220, 58, 'bm2') + T(400, y + 52, 'n-웰', { c: 'lb' }) +
        [[30, 'p+'], [80, 'n+'], [190, 'n+'], [320, 'p+'], [430, 'p+'], [475, 'n+']].map(([x, lab]) => rect(x, y, 36, 22, lab === 'p+' ? 'sp' : 'fl2') + L(x, y + 22, x + 36, y + 22, 'dm') + T(x + 18, y + 16, lab)).join('') +
        [[116, 74], [356, 74]].map(([x, w]) => rect(x, y - 7, w, 7, 'fl2') + L(x, y - 7, x + w, y - 7, 'gd') + rect(x, y - 19, w, 12, 'sp')).join('') +
        [[48, 'B'], [98, 'S'], [153, 'G'], [208, 'D'], [338, 'S'], [393, 'G'], [448, 'D'], [493, 'B']].map(([x, lab]) => pin(x, lab === 'G' ? y - 19 : y, 62, lab)).join('') +
        T(153, 34, 'NMOS', { c: 'em' }) + T(393, 34, 'PMOS', { c: 'em' }) + T(48, 34, '→ 접지', { s: 11 }) + T(493, 34, '→ V_DD', { s: 11 }),
        'p형 기판에 n-웰을 만들어 NMOS(기판)와 PMOS(웰)를 한 칩에 함께 만듭니다. 기판은 $p^+$ 접점으로 가장 낮은 전위에, n-웰은 $n^+$ 접점으로 가장 높은 전위에 연결해 모든 접합을 역바이어스합니다.');
    },
  });
})();
