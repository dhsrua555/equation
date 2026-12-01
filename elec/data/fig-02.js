/* 기초전자회로 02 — 본문 그림 (도구: core/figkit.js) */
(function () {
  const { fig, el, wire, term, T, L, A, A2, P, Gp, G, G2, dot, dimv, legend, R: rect, C: circ } = window.FK;
  const ion = (x, y, sgn) => circ(x, y, 6, 'sp') + L(x - 3, y, x + 3, y, 'vl') + (sgn > 0 ? L(x, y - 3, x, y + 3, 'vl') : '');
  const f1 = (v) => v.toFixed(1);
  // potential across an abrupt junction (n side on the left at V0, p side at 0), depletion edges -xn..xp around the junction j
  const vprof = (x, j, xn, xp, V0) => {
    const u = x - j, a = V0 / (xn * (xn + xp)), b = V0 / (xp * (xn + xp));
    if (u <= -xn) return V0;
    if (u >= xp) return 0;
    return u < 0 ? V0 - a * (u + xn) ** 2 : b * (xp - u) ** 2;
  };

  window.SITE_FIGS = Object.assign(window.SITE_FIGS || {}, {
    e02Junction() {
      const x0 = 40, x1 = 400, j = 230, xn = 48, xp = 24, top = 32, bot = 112;
      let s = rect(x0, top, x1 - x0, bot - top, 'bm') + rect(j - xn, top, xn + xp, bot - top, 'fl2');
      [j - xn, j, j + xp].forEach((x) => { s += L(x, top, x, 270, 'dm ds'); });
      const rows = [46, 63, 80, 97];
      rows.forEach((y, r) => {
        for (let x = 54 + (r % 2) * 11; x < j - xn - 6; x += 22) s += T(x, y + 4, '−', { s: 14 });
        for (let x = j + xp + 14 + (r % 2) * 11; x < x1 - 4; x += 22) s += T(x, y + 4, '+', { s: 13 });
        s += ion(j - 36, y, 1) + ion(j - 13, y, 1) + ion(j + 12, y, -1);
      });
      s += T(110, 24, 'n (N_D)', { c: 'it' }) + T(330, 24, 'p (N_A)', { c: 'it' }) + A(j - 26, 20, j + 18, 20, 'vl', 8) + T(j + 24, 24, 'E', { a: 'start', c: 'it' });
      s += wire(x0, 72, 24, 72) + term(21, 72) + wire(x1, 72, 418, 72) + term(421, 72);
      // diode symbol: cathode (n) on the left, anode (p) on the right
      s += el('D', 520, 72, 462, 72, '') + T(462, 100, '캐소드', { s: 11 }) + T(520, 100, '애노드', { s: 11 }) + T(462, 114, '(n)', { s: 11 }) + T(520, 114, '(p)', { s: 11 });
      // E(x): triangle peaking at the junction
      const eb = 178, eh = 40;
      s += L(x0, eb, x1, eb, 'ax') + P(`M${x0},${eb}L${j - xn},${eb}L${j},${eb - eh}L${j + xp},${eb}L${x1},${eb}`, 'ld') + T(x0 + 4, eb - 22, 'E(x)', { a: 'start' }) +
        T(j - xn, eb + 15, '−x_n') + T(j, eb + 15, '0') + T(j + xp + 8, eb + 15, 'x_p');
      // V(x): V0 on the n side falling to 0 on the p side
      const vb = 268, vh = 52;
      let d = '';
      for (let x = x0; x <= x1; x += 2) d += (d ? 'L' : 'M') + f1(x) + ',' + f1(vb - vh * vprof(x, j, xn, xp, 1));
      s += L(x0, vb, x1, vb, 'ax') + P(d, 'rx') + T(x0 + 4, vb - vh - 8, 'V(x)', { a: 'start' }) + L(j + xp, vb - vh, 392, vb - vh, 'dm ds') + dimv(392, vb - vh, vb, 'V_0');
      return fig(560, 280, '평형 상태의 PN 접합. 왼쪽 n 영역에는 자유 전자, 오른쪽 p 영역에는 정공이 있고, 접합 근처의 공핍 영역에는 n쪽에 양의 도너 이온, p쪽에 음의 억셉터 이온만 남는다. 아래에 접합에서 최대인 삼각형 전기장과 n쪽이 V_0만큼 높은 전위가 그려져 있다', s,
        '평형 PN 접합($N_A=2N_D$). 공핍 영역(음영)에는 고정 이온만 남고, 그 전하가 n에서 p 쪽을 향하는 전기장과 내장 전위 $V_0$를 만듭니다. 도핑이 낮은 n쪽으로 공핍 영역이 더 깊게 들어갑니다($N_Dx_n=N_Ax_p$). 오른쪽은 다이오드 기호입니다.');
    },
    e02Bias() {
      const V0 = 0.73, rows = [['순방향 V_F', 0.5], ['평형', 0], ['역방향 V_R', -3]];
      let s = T(105, 18, 'n', { c: 'it' }) + T(205, 18, 'p', { c: 'it' });
      rows.forEach(([name, v], i) => {
        const y = 30 + i * 50, w = 40 * Math.sqrt(V0 - v), jx = 155;
        s += rect(70, y, 170, 28, 'bm') + rect(jx - w / 2, y, w, 28, 'fl2') + L(jx, y, jx, y + 28, 'dm ds') + T(62, y + 18, name, { a: 'end', s: 11 });
      });
      s += T(155, 182, '공핍 폭 W ∝ √(V_0 − V_D)', { s: 11 });
      const g = Gp({ ox: 262, w: 298, h: 196, x: [-0.6, 5], y: [0, 1.75], m: [16, 18, 26, 34], ay0: 0, xl: 'V_R (V)', yl: 'C_j',
        xt: [[1, '1'], [2, '2'], [3, '3'], [4, '4']], yt: [[1, 'C_j0']], hg: [1],
        c: [{ f: (x) => 1 / Math.sqrt(1 + x / V0), a: 0, b: 5 }, { f: (x) => 1 / Math.sqrt(1 + x / V0), a: -0.5, b: 0, c: 'ld ds' }],
        t: [[1.2, 0.72, '0.65 C_j0 (V_R = 1 V)', { a: 'start', c: 'lb', s: 11 }]],
        extra: (X, Y) => dot(X, Y, 1, 1 / Math.sqrt(1 + 1 / V0)) });
      return fig(560, 196, '왼쪽: 순방향, 평형, 역방향 바이어스에서 공핍 영역의 폭. 역방향일수록 넓다. 오른쪽: 역방향 전압 V_R에 따른 접합 커패시턴스 C_j로, V_R이 커질수록 줄어든다', s + g,
        '역방향 전압이 공핍 폭을 넓혀 접합 커패시턴스를 줄입니다. 곡선은 $V_0=0.73$ V일 때의 $C_j/C_{j0}=1/\\sqrt{1+V_R/V_0}$이고, 점선은 식을 순방향 쪽으로 늘린 부분입니다(그쪽에서는 다른 커패시턴스가 더해져 이 식만으로는 맞지 않습니다).');
    },
    e02Carriers() {
      const k = 1 / (0.026 * Math.LN10), V0 = 0.6964, lnn = 15.699, lpp = 16, lpn = Math.log10(2.3328e4), lnp = Math.log10(1.1664e4);
      const panel = (ox, VF, title) => {
        const s = Math.sqrt((V0 - VF) / V0), xn = 0.2 * s, xp = 0.1 * s, Ld = 0.045, up = VF * k, drop = (V0 - VF) * k;
        const u = (x) => 1 - vprof(x, 0, xn, xp, 1); // 0 on the n side, 1 on the p side
        const hole = (x) => x < -xn ? Math.log10(10 ** lpn + (10 ** (lpn + up) - 10 ** lpn) * Math.exp((x + xn) / Ld)) : x > xp ? lpp : lpn + up + drop * u(x);
        const elec = (x) => x > xp ? Math.log10(10 ** lnp + (10 ** (lnp + up) - 10 ** lnp) * Math.exp(-(x - xp) / Ld)) : x < -xn ? lnn : lnn - drop * u(x);
        return { ox, w: 275, h: 220, x: [-1, 1], y: [0, 18.5], ay0: -1, m: [22, 10, 24, 38], xl: 'x', title,
          yt: [[4, '10⁴'], [10, '10¹⁰'], [16, '10¹⁶']], vg: [-xn, xp], hg: [16],
          c: [{ f: elec, n: 400 }, { f: hole, n: 400, c: 'rx' }],
          t: [[-0.62, 16.6, 'n_n', { c: 'lb' }], [0.62, 16.9, 'p_p', { c: 'rl' }], [VF ? -0.8 : -0.62, VF ? 7.8 : 5.3, 'p_n', { c: 'rl' }], [VF ? 0.8 : 0.62, VF ? 7.4 : 5.0, 'n_p', { c: 'lb' }], [-0.95, 17.7, 'n', { a: 'start', c: 'it' }], [0.95, 17.7, 'p', { a: 'end', c: 'it' }]] };
      };
      return G2(560, 222, '로그 눈금으로 그린 PN 접합의 운반자 농도. (a) 평형에서는 공핍 영역을 지나며 전자와 정공 농도가 12자리 바뀐다. (b) 순방향 0.5 V에서는 공핍 영역 경계의 소수 운반자가 약 10^8배로 늘고, 중성 영역으로 들어가며 지수적으로 줄어든다',
        [panel(0, 0, '(a) 평형'), panel(285, 0.5, '(b) 순방향 V_F = 0.5 V')],
        '$N_D=5\\times10^{15}$, $N_A=10^{16}\\ \\mathrm{cm^{-3}}$인 접합. 파랑은 전자, 주황은 정공이고 세로 점선은 공핍 영역의 경계입니다. 순방향에서 경계의 소수 운반자는 $e^{V_F/V_T}=e^{19.2}\\approx2\\times10^8$배가 되지만 여전히 다수 운반자보다 훨씬 적습니다. 로그 눈금이라 중성 영역에서 지수적으로 줄어드는 소수 운반자가 직선으로 보입니다(가로축은 개략적인 거리).');
    },
    e02Current() {
      const dn = 0.12, Ip0 = 0.35, In0 = 0.65, Lp = 0.9, Ln = 0.9;
      const Ip = (x) => (x < -dn ? Ip0 * Math.exp((x + dn) / Lp) : x > dn ? 1 - In0 * Math.exp(-(x - dn) / Ln) : Ip0);
      const g = Gp({ w: 430, h: 200, x: [-3, 3], y: [0, 1.22], ay0: -3, m: [18, 10, 24, 36], xl: 'x', yt: [[1, 'I_D']], vg: [-dn, dn],
        c: [{ f: () => 1, c: 'vl' }, { f: Ip, n: 300, c: 'rx' }, { f: (x) => 1 - Ip(x), n: 300 }],
        t: [[-2.7, 1.08, 'n 영역', { a: 'start', c: 'it' }], [2.7, 1.08, 'p 영역', { a: 'end', c: 'it' }]] });
      const lg = legend(445, 60, [['vl', '전체 전류'], ['ld', '전자 전류'], ['rx', '정공 전류']]) +
        T(445, 130, '접합 근처: 소수', { a: 'start', s: 11 }) + T(445, 145, '운반자의 확산 전류', { a: 'start', s: 11 }) + T(445, 168, '깊은 곳: 다수', { a: 'start', s: 11 }) + T(445, 183, '운반자의 전류', { a: 'start', s: 11 });
      return fig(560, 200, '순방향 바이어스 PN 접합에서 위치에 따른 전자 전류와 정공 전류. n 영역 깊은 곳은 거의 전자 전류, p 영역 깊은 곳은 거의 정공 전류이고, 접합 근처에서는 소수 운반자의 확산 전류가 커진다. 둘의 합은 어디서나 같다', g + lg,
        'n 영역에 주입된 정공의 확산 전류는 재결합으로 줄어들고, 그만큼을 전자(다수 운반자) 전류가 채워 전체 전류는 위치에 관계없이 일정합니다. 그림은 p쪽 도핑이 더 낮아 전자 주입이 더 큰 경우의 개략도입니다.');
    },
    e02IV() {
      const IS = 0.07, VBD = -4.4;
      const f = (v) => (v > VBD ? IS * (Math.exp(v / 0.16) - 1) : -IS - 0.03 * (Math.exp((VBD - v) / 0.025) - 1));
      return G({ w: 560, h: 236, x: [-5.6, 1.4], y: [-1.15, 1.25], m: [30, 18, 18, 18], xl: 'V_D', yl: 'I_D',
        xt: [[VBD, '']], hg: [-IS],
        c: [{ f, a: -5.6, b: 1.4, n: 800 }],
        t: [[VBD, 0.14, '−V_BD', { a: 'middle' }], [-2.2, -0.24, '−I_S (과장해 그림)', { a: 'middle', c: 'lb', s: 11 }], [-0.2, 0.72, 'I_D ≈ I_S exp(V_{D}/V_{T})', { a: 'end', c: 'lb', s: 11 }], [-4.3, -0.85, '항복', { a: 'start', c: 'rl' }]],
        extra: (X, Y) => A2(X(VBD), Y(1.38), X(0), Y(1.38), 'dm', 6) + T((X(VBD) + X(0)) / 2, Y(1.38) - 5, '역방향 바이어스', { s: 11 }) +
          A2(X(0), Y(1.38), X(1.35), Y(1.38), 'dm', 6) + T((X(0) + X(1.35)) / 2 + 8, Y(1.38) - 5, '순방향', { s: 11 }),
        label: '다이오드의 전류-전압 특성: 순방향에서는 지수적으로 늘고, 역방향에서는 작은 음의 포화 전류 −I_S에 머물다가 −V_BD에서 항복해 큰 역전류가 흐른다',
        cap: '다이오드의 전체 I–V 특성(눈금은 개략). 역방향 포화 전류 $-I_S$는 실제로는 $10^{-15}$ A 수준이라 보이지 않을 만큼 작지만 보이도록 과장했습니다. 왼쪽 끝의 급격한 하강이 역방향 항복입니다.' });
    },
    e02Decade() {
      const VT = 0.026, IS = 1.77e-17, lg = (I) => (V) => Math.log10(I * Math.exp(V / VT));
      const y1 = lg(IS)(0.7);
      return G({ w: 560, h: 220, x: [0.3, 0.86], y: [-12.6, -1.4], m: [12, 16, 26, 50], xl: 'V_D (V)',
        xt: [[0.4, '0.4'], [0.5, '0.5'], [0.6, '0.6'], [0.7, '0.7'], [0.8, '0.8']], yt: [[-12, '1 pA'], [-9, '1 nA'], [-6, '1 μA'], [-3, '1 mA']],
        c: [{ f: lg(IS) }, { f: lg(2 * IS), c: 'rx ds' }],
        t: [[0.6, -10.2, '실선: I_S = 1.77×10⁻¹⁷ A', { a: 'start', c: 'lb', s: 11 }], [0.6, -11.4, '점선: 2I_S (두 접합 병렬)', { a: 'start', c: 'rl', s: 11 }]],
        extra: (X, Y) => L(X(0.7), Y(y1), X(0.76), Y(y1), 'vl') + L(X(0.76), Y(y1), X(0.76), Y(y1 + 1), 'vl') + dot(X, Y, 0.7, y1) +
          T(X(0.73), Y(y1) + 15, '60 mV', { s: 11 }) + T(X(0.76) + 6, Y(y1 + 0.5) + 4, '×10', { a: 'start', s: 11 }),
        label: '로그 눈금으로 그린 다이오드 전류: 직선이 되며 전압이 60 mV 늘 때마다 전류가 10배가 된다. 같은 접합 두 개를 병렬로 둔 2I_S 곡선은 약 18 mV 왼쪽에 있다',
        cap: '세로축을 로그로 그리면 지수 특성이 기울기 $1/(V_T\\ln10)$인 직선이 됩니다. 전류 10배마다 약 60 mV이고, $I_S$를 두 배로 하면(접합 두 개를 병렬) 같은 전류에서 $V_T\\ln2\\approx18$ mV가 줄어듭니다.' });
    },
    e02Breakdown() {
      const panel = (x0, wd, x1d, w1d, title, sub) => rect(x0, 40, wd, 104, 'bm') + rect(x1d, 40, w1d, 104, 'fl2') + L(x1d, 40, x1d, 144, 'dm ds') + L(x1d + w1d, 40, x1d + w1d, 144, 'dm ds') +
        T(x0 + 14, 56, 'n', { c: 'it' }) + T(x0 + wd - 14, 56, 'p', { c: 'it' }) + A(x1d + w1d / 2 - 22, 28, x1d + w1d / 2 + 22, 28, 'vl', 8) + T(x1d + w1d / 2 + 28, 32, 'E', { a: 'start', c: 'it' }) +
        T(x0 + wd / 2, 166, title, { c: 'em' }) + T(x0 + wd / 2, 182, sub, { s: 11 });
      const e = (x, y) => circ(x, y, 3.4, 'dotf');
      // (a) Zener: a narrow, very strong field pulls an electron straight out of a bond
      let a = panel(20, 250, 120, 50, '(a) 제너 항복', '좁은 공핍 영역의 강한 전기장이 결합을 끊음');
      a += T(131, 98, 'Si', { s: 11 }) + T(160, 98, 'Si', { s: 11 }) + L(139, 91, 152, 91, 'vl') + circ(146, 97, 3.6, 'doto') + e(143, 74) + A(139, 72, 112, 64, 'ld', 7);
      // (b) avalanche: an accelerated electron knocks out more electrons
      let b = panel(290, 250, 345, 140, '(b) 애벌랜치 항복', '가속된 운반자의 충돌이 전자–정공 쌍을 만듦');
      b += e(472, 92) + A(466, 92, 432, 92, 'ld', 7) + circ(428, 92, 3.6, 'doto') + e(424, 92) +
        A(420, 89, 392, 72, 'ld', 7) + A(420, 95, 392, 112, 'ld', 7) + e(388, 70) + e(388, 114) +
        A(384, 68, 360, 58, 'ld', 6) + A(384, 72, 360, 80, 'ld', 6) + A(384, 112, 360, 104, 'ld', 6) + A(384, 116, 360, 126, 'ld', 6);
      return fig(560, 192, '두 가지 역방향 항복. (a) 제너: 도핑이 높아 얇은 공핍 영역의 매우 강한 전기장이 공유 결합에서 전자를 직접 떼어 낸다. (b) 애벌랜치: 넓은 공핍 영역에서 가속된 전자가 원자와 부딪쳐 새 전자-정공 쌍을 만들고, 그 전자들이 다시 같은 일을 되풀이해 수가 불어난다', a + b,
        '두 경우 모두 전자는 전기장의 반대 방향(p에서 n 쪽)으로 움직입니다. 점은 전자, 빈 원은 결합에 남은 정공입니다.');
    },
  });
})();
