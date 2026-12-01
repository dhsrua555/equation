/* 기초전자회로 05 — 바이폴라 트랜지스터의 물리: 본문 그림 (도구: core/figkit.js) */
(function () {
  const { fig, el, wire, nd, term, gnd, iar, bjt, T, L, A, R: rect, Gp } = window.FK;
  const VT = 0.026;
  window.SITE_FIGS = Object.assign(window.SITE_FIGS || {}, {
    // 4.1 voltage-controlled current source driving a load (slide 3)
    e05Vccs() {
      return fig(560, 200, '입력 저항 r_in 위의 전압 V_1이 전류원 K V_1을 제어하고, 그 전류가 부하 R_L에 출력 전압을 만드는 회로',
        el('V', 60, 50, 60, 150, 'V_in', { side: -1 }) + wire(60, 50, 160, 50) + el('R', 160, 50, 160, 150, 'r_in', { side: -1, vl: 'V_1' }) +
        el('cs', 290, 50, 290, 150, 'K V_1') + wire(290, 50, 470, 50) + el('R', 400, 50, 400, 150, 'R_L') + wire(60, 150, 470, 150) +
        nd(160, 150) + nd(290, 150) + nd(400, 50) + nd(400, 150) + nd(225, 150) + gnd(225, 150) + term(470, 50) + term(470, 150) +
        T(490, 80, '+') + T(498, 104, 'V_out') + T(490, 132, '−') + iar(290, 70, 'd', 'I_1', { side: -1 }) +
        rect(122, 34, 222, 132, 'dm ds') + T(233, 188, '전압 제어 전류원', { c: 'em' }),
        '전류원이 출력 노드에서 $KV_1$을 끌어내리므로 $V_{out}=-KR_LV_1$입니다. 입력 쪽 $r_{in}$은 이상적인 전압원과 병렬이라 $V_1=V_{in}$을 바꾸지 못합니다.');
    },
    // 4.2 npn sandwich and the circuit symbol with terminal voltages (slide 5)
    e05Struct() {
      const x = 70, w = 70;
      const left = rect(x, 40, w, 52, 'bm') + rect(x, 92, w, 28, 'bm2') + rect(x, 120, w, 52, 'bm') +
        T(x + w / 2, 70, 'n', { c: 'it' }) + T(x + w / 2, 110, 'p', { c: 'it' }) + T(x + w / 2, 150, 'n+', { c: 'it' }) +
        wire(x + w / 2, 40, x + w / 2, 22) + term(x + w / 2, 19, '컬렉터 C', 'start') + wire(x + w / 2, 172, x + w / 2, 192) + term(x + w / 2, 195, '이미터 E', 'start') +
        wire(x, 106, 34, 106) + term(31, 106, 'B') +
        T(x + w + 12, 66, '컬렉터: 넓은 n 영역', { a: 'start' }) + T(x + w + 12, 110, '베이스: 얇고 도핑이 낮은 p', { a: 'start', c: 'lb' }) + T(x + w + 12, 150, '이미터: 도핑이 높은 n+', { a: 'start' });
      const bx = 400, by = 110;
      const right = bjt(bx, by, { name: 'Q_1' }) + wire(bx + 30, by - 30, bx + 30, 40) + term(bx + 30, 37, 'C', 'start') +
        wire(bx + 30, by + 30, bx + 30, 180) + term(bx + 30, 183, 'E', 'start') + wire(bx, by, 350, by) + term(347, by, 'B') +
        T(392, 64, '+') + T(386, 82, 'V_CB', { a: 'end' }) + T(392, 100, '−') +
        T(372, 126, '+') + T(372, 150, 'V_BE', { a: 'end' }) + T(410, 166, '−') +
        T(510, 56, '+') + T(518, 114, 'V_CE') + T(510, 170, '−');
      return fig(560, 210, 'npn 트랜지스터의 세 영역(컬렉터 n, 베이스 p, 이미터 n+)과 회로 기호, 단자 전압 V_BE, V_CB, V_CE', left + right,
        '왼쪽: 같은 극성의 두 영역 사이에 반대 극성의 얇은 베이스가 끼인 샌드위치 구조. 오른쪽: npn 기호(화살표는 이미터 전류 방향)와 단자 전압, $V_{CE}=V_{CB}+V_{BE}$.');
    },
    // 4.3 carrier flow in the active mode and the electron profile in the base (slides 8, 9, 12, 16)
    e05Flow() {
      const y0 = 30, y1 = 100, xe = 50, xb = 220, xc = 290, xr = 500;
      let s = rect(xe, y0, xb - xe, y1 - y0, 'bm') + rect(xb, y0, xc - xb, y1 - y0, 'bm2') + rect(xc, y0, xr - xc, y1 - y0, 'bm');
      s += rect(xb - 6, y0, 10, y1 - y0, 'fl2') + rect(xc - 4, y0, 22, y1 - y0, 'fl2');
      s += T((xe + xb) / 2, y0 - 8, '이미터 n+') + T((xb + xc) / 2, y0 - 8, '베이스 p') + T((xc + xr) / 2, y0 - 8, '컬렉터 n');
      s += A(80, 52, 470, 52, 'ld') + T(380, 46, '전자 → 컬렉터 전류 I_C', { c: 'lb' });
      s += A(245, 84, 120, 84, 'rx') + T(150, 78, '정공 → 이미터', { c: 'rl' });
      s += A(250, 62, 258, 92, 'rx', 7) + T(266, 116, '재결합', { a: 'start', c: 'rl' });
      s += T(xb, 116, 'V_BE > 0 (순방향)', { a: 'end' }) + T(xc + 30, 116, 'V_BC < 0 (역방향)', { a: 'start' });
      // electron profile in the base
      const py0 = 200, ph = 56;
      s += L(xb - 10, py0, xc + 20, py0, 'ax') + L(xb, py0 + 4, xb, py0 - ph - 8, 'ax') + L(xc, py0 + 4, xc, py0 - ph - 8, 'dm ds');
      s += L(xb, py0 - ph, xc, py0, 'ld') + T(xb - 6, py0 - ph + 4, 'Δn(x_1)', { a: 'end' }) + T(xb + 40, py0 - ph + 6, 'n(x)', { a: 'start', c: 'lb' });
      s += T(xb, py0 + 16, 'x_1') + T(xc, py0 + 16, 'x_2') + T(xc + 26, py0 + 4, 'x', { a: 'start' });
      s += T((xb + xc) / 2, py0 + 16, '← W_B →');
      s += T(xc + 40, 160, '기울기가 일정 → 확산 전류', { a: 'start' }) + T(xc + 40, 178, 'J_n = qD_n dn/dx ∝ Δn(x_1)/W_B', { a: 'start' });
      return fig(560, 225, '활성 모드에서 이미터가 베이스로 주입한 전자가 얇은 베이스를 확산해 지나 컬렉터로 쓸려 가고, 베이스는 정공을 이미터로 주입하고 재결합으로 잃는 모습, 그리고 베이스 안의 전자 농도가 직선으로 줄어드는 그래프',
        s, '위: 순방향인 BE 접합이 전자를 베이스로 주입하고, 역방향인 BC 접합의 전기장이 베이스 끝에 닿은 전자를 컬렉터로 쓸어 갑니다. 정공의 역주입과 재결합(주황)이 베이스 전류입니다. 아래: 얇은 베이스 안의 과잉 전자 농도는 $x_1$에서 $\Delta n(x_1)$, $x_2$에서 0인 직선입니다.');
    },
    // 4.4 example: maximum collector resistance (slide 22)
    e05MaxRc() {
      const bx = 80, by = 140, cx = bx + 30;
      const ckt = bjt(bx, by, { name: 'Q_1' }) + el('R', cx, 34, cx, 96, 'R_C') + wire(cx, 96, cx, by - 30) + nd(cx, 102) + T(cx + 8, 112, 'X', { a: 'start', c: 'it' }) +
        wire(cx, 34, 200, 34, 200, 80) + el('bat', 200, 80, 200, 130, 'V_CC = 2 V') + gnd(200, 130) + gnd(cx, by + 30) +
        wire(bx, by, 40, by, 40, 150) + el('bat', 40, 150, 40, 182, 'V_BE', { side: -1 }) + gnd(40, 182) + iar(cx, 82, 'd', 'I_C', { side: -1 });
      const I = 5e-17 * Math.exp(0.8 / VT), rmax = 1.2 / I;
      const g = Gp({ ox: 250, w: 310, h: 210, m: [16, 30, 34, 44], x: [0, 1300], y: [0, 2.2],
        xt: [[500, '500'], [rmax, '1041']], yt: [[2, '2.0'], [2 - 500 * I, '1.42'], [0.8, '0.80']], xl: 'R_C (Ω)', yl: 'V_X (V)',
        hg: [0.8], c: [{ f: (r) => 2 - r * I, a: 0, b: rmax, c: 'ld' }, { f: (r) => 2 - r * I, a: rmax, b: 1300, c: 'dm ds' }],
        extra: (X, Y) => L(X(500), Y(0), X(500), Y(2 - 500 * I), 'dm ds') + L(X(rmax), Y(0), X(rmax), Y(0.8), 'dm ds') + `<circle class="dotf" cx="${X(rmax).toFixed(1)}" cy="${Y(0.8).toFixed(1)}" r="3"/>` +
          T(X(1080), Y(1.05), '포화', { a: 'start', c: 'rl' }) + T(X(300), Y(1.95), 'V_X = V_CC − R_C I_C', { a: 'start' }) });
      return fig(560, 215, '컬렉터 저항 R_C가 커질수록 컬렉터 전압 V_X가 직선으로 떨어지고, V_X가 V_BE인 0.8 V에 닿는 R_C = 1041 Ω가 활성 영역의 한계임을 보이는 회로와 그래프',
        ckt + g, '$I_S=5\\times10^{-17}\\,\\mathrm{A}$, $V_{BE}=0.8\\,\\mathrm{V}$이면 $I_C=1.153\\,\\mathrm{mA}$로 고정되고, $V_X$는 $R_C$에 비례해 떨어집니다. $V_X<V_{BE}$가 되면 BC 접합이 순방향이 되어 활성 영역을 벗어납니다.');
    },
    // 4.4 / 4.5 large-signal model, with the B–C diode that only matters in saturation (slides 21, 38, 42)
    e05Large() {
      const yt = 70, yb = 160, xb = 160, xc = 330, xe = 245;
      const s = term(40, yt, 'B', 'end') + wire(40, yt, xb, yt) + nd(xb, yt) + iar(90, yt, 'r', 'I_B') +
        el('D', xb, yt, xb, yb, '') + T(xb - 14, 104, '+') + T(xb - 10, 120, 'V_BE', { a: 'end' }) + T(xb - 14, 140, '−') + T(xb + 14, 120, 'D_BE', { a: 'start' }) +
        el('D', xb, yt, xc, yt, 'D_BC (포화에서만)', { c: 'rx', nc: 'rl' }) +
        el('cs', xc, yt, xc, yb, '') + T(xc + 22, 112, 'I_S exp(V_{BE}/V_T)', { a: 'start' }) + T(xc + 22, 130, '× (1 + V_{CE}/V_A)', { a: 'start', c: 'lb' }) +
        wire(xc, yt, 500, yt) + nd(xc, yt) + term(500, yt, 'C', 'start') + iar(440, yt, 'l', 'I_C') +
        wire(xb, yb, xc, yb) + nd(xe, yb) + wire(xe, yb, xe, 196) + term(xe, 199, 'E', 'start') + iar(xe, 182, 'd', 'I_E') +
        T(72, 136, '(I_{S}/β) exp(V_{BE}/V_T)', { a: 'middle', s: 11 }) + A(98, 146, 150, 146, 'dm', 7);
      return fig(560, 215, 'BJT의 대신호 모델: 베이스와 이미터 사이의 다이오드, 컬렉터와 이미터 사이의 지수 전압 제어 전류원, 포화에서만 켜지는 베이스-컬렉터 다이오드', s,
        '활성 영역에서는 BE 다이오드(베이스 전류 $I_C/\\beta$)와 전류원 $I_S\\exp(V_{BE}/V_T)$만 남습니다. 파란 인수 $(1+V_{CE}/V_A)$는 얼리 효과, 주황 다이오드 $D_{BC}$는 포화에서 BC 접합이 순방향이 될 때만 전류를 흘립니다.');
    },
    // 4.4 I–V characteristics: exponential transfer with tangents (gm) and the output family with saturation and Early slope
    e05IV() {
      const Is = 5e-17, ic = (v) => (Is * Math.exp(v / VT)) * 1e3; // mA
      const tan = (v0) => (v) => ic(v0) + (ic(v0) / VT) * (v - v0);
      const left = { w: 250, h: 240, m: [18, 16, 34, 40], x: [0.6, 0.865], y: [0, 1.45], ax0: 0, ay0: 0.6,
        xt: [[0.7, '0.70'], [0.75, '0.75'], [0.8, '0.80']], yt: [[ic(0.75), '0.17'], [ic(0.8), '1.15']], xl: 'V_BE (V)', yl: 'I_C (mA)',
        c: [{ f: ic, a: 0.6, b: 0.815, c: 'ld' }, { f: tan(0.8), a: 0.784, b: 0.822, c: 'rx' }, { f: tan(0.75), a: 0.715, b: 0.79, c: 'rx' }],
        extra: (X, Y) => L(X(0.8), Y(0), X(0.8), Y(ic(0.8)), 'dm ds') + L(X(0.75), Y(0), X(0.75), Y(ic(0.75)), 'dm ds') + L(X(0.6), Y(ic(0.8)), X(0.8), Y(ic(0.8)), 'dm ds') +
          T(X(0.61), Y(0.75), '접선 기울기 g_m = I_{C}/V_T', { a: 'start', c: 'rl' }) };
      const VA = 3, knee = (v) => 1 - Math.exp(-v / 0.13);
      const lv = [0.32, 0.55, 0.85];
      const right = { ox: 255, w: 305, h: 240, m: [18, 52, 34, 22], x: [-VA - 0.2, 3.1], y: [0, 1.95],
        xt: [[-VA, '−V_A'], [0.4, '']], yt: [], xl: 'V_CE', yl: 'I_C',
        c: lv.map((I0, i) => ({ f: (v) => I0 * (1 + v / VA) * knee(v), a: 0, b: 3.1, c: i === 1 ? 'ld' : 'vl' }))
          .concat(lv.map((I0) => ({ f: (v) => I0 * (1 + v / VA), a: -VA, b: 0, c: 'dm ds' }))),
        extra: (X, Y) => L(X(0.4), Y(0), X(0.4), Y(1.9), 'dm ds') + T(X(0) - 4, Y(1.55), '포화', { a: 'end', c: 'rl' }) + T(X(0.4) + 5, Y(1.55), '활성', { a: 'start', c: 'lb' }) +
          lv.map((I0, i) => T(X(3.1) + 4, Y(I0 * (1 + 3.1 / VA)) + 4, 'V_BE' + (i + 1), { a: 'start' })).join('') +
          `<circle class="dotf" cx="${X(-VA).toFixed(1)}" cy="${Y(0).toFixed(1)}" r="3"/>` };
      return fig(560, 245, '왼쪽: I_C 대 V_BE 지수 곡선과 두 동작점에서의 접선(기울기 g_m). 오른쪽: 세 V_BE에서의 I_C 대 V_CE 곡선. 무릎 왼쪽이 포화 영역, 오른쪽이 기울어진 활성 영역이고 연장선은 −V_A에서 만난다',
        Gp(left) + Gp(right),
        '왼쪽: $I_S=5\\times10^{-17}\\,\\mathrm{A}$일 때 $I_C$–$V_{BE}$ 곡선. 50 mV 오를 때마다 전류가 약 6.8배가 되고, 접선 기울기 $g_m=I_C/V_T$도 같은 비율로 커집니다. 오른쪽: $V_{BE1}<V_{BE2}<V_{BE3}$의 출력 특성. 이상적으로는 수평선이지만 얼리 효과로 기울고, 그 연장선(점선)은 모두 $V_{CE}=-V_A$에서 만납니다.');
    },
    // 4.4 small-signal model with the output resistance (slides 30, 39)
    e05Small() {
      const yt = 60, yb = 150, xp = 130, xg = 290, xo = 400;
      const s = term(40, yt, 'B', 'end') + wire(40, yt, xp, yt) + iar(80, yt, 'r', 'i_b') + el('R', xp, yt, xp, yb, 'r_π', { side: -1, vl: 'v_π' }) +
        el('cs', xg, yt, xg, yb, 'g_m v_π') + el('R', xo, yt, xo, yb, 'r_O', { c: 'rx', nc: 'rl' }) +
        wire(xg, yt, 500, yt) + nd(xo, yt) + term(500, yt, 'C', 'start') + iar(460, yt, 'l', 'i_c') +
        wire(xp, yb, xo, yb) + nd(xg, yb) + nd(240, yb) + wire(240, yb, 240, 184) + term(240, 187, 'E', 'start');
      return fig(560, 200, 'BJT의 소신호 모델: 베이스와 이미터 사이의 r_π, 컬렉터와 이미터 사이의 전류원 g_m v_π와 출력 저항 r_O', s,
        '$r_\\pi=\\beta/g_m$, 전류원 $g_mv_\\pi$($v_\\pi=v_b-v_e$), 그리고 얼리 효과가 더하는 $r_O=V_A/I_C$(주황). 이상적인 BJT($V_A=\\infty$)에서는 $r_O$가 열린 회로입니다. PNP도 이 모델 그대로입니다.');
    },
    // 4.6 PNP biasing (slide 52) and the PNP large-signal model (slide 51)
    e05Pnp() {
      const bx = 110, by = 90, ex = bx + 30;
      const ckt = bjt(bx, by, { pnp: 1, name: 'Q_1' }) + wire(ex, by - 30, ex, 40, 250, 40, 250, 85) + el('bat', 250, 85, 250, 135, 'V_CC = 2 V') + wire(250, 135, 250, 190, 50, 190) +
        wire(bx, by, 50, by, 50, 120) + el('bat', 50, 120, 50, 160, '1.2 V', { side: -1 }) + wire(50, 160, 50, 190) +
        wire(ex, by + 30, ex, 128) + nd(ex, 128) + T(ex + 8, 132, 'X', { a: 'start', c: 'it' }) + el('R', ex, 128, ex, 190, 'R_C = 200 Ω') + nd(ex, 190) + iar(ex, 112, 'd', 'I_C', { side: -1 });
      const yt = 70, yb = 150, xd = 350, xs = 440;
      const mdl = term(395, 24, 'E', 'start') + wire(395, 24, 395, yt) + iar(395, 46, 'd', 'I_E') + wire(xd, yt, xs, yt) + nd(395, yt) +
        el('D', xd, yt, xd, yb, '') + T(xd + 16, 92, '+') + T(xd + 12, 114, 'V_EB', { a: 'start' }) + T(xd + 16, 136, '−') + wire(xd, yb, 300, yb) + term(297, yb, 'B', 'end') + iar(325, yb, 'l', 'I_B') +
        el('cs', xs, yt, xs, yb, '') + T(xs + 20, 104, 'I_S exp(V_{EB}/V_T)', { a: 'start' }) + wire(xs, yb, 530, yb) + term(533, yb, 'C', 'start') + iar(495, yb, 'r', 'I_C') +
        T(xd + 2, yb + 30, '베이스 전류 I_{C}/β', { s: 11 });
      return fig(560, 210, '왼쪽: 이미터가 2 V 전원, 베이스가 1.2 V, 컬렉터가 200 Ω 저항을 거쳐 접지된 PNP 바이어스 회로. 오른쪽: 이미터에서 베이스로 가는 다이오드와 이미터에서 컬렉터로 가는 전류원으로 된 PNP 대신호 모델',
        ckt + mdl, '왼쪽: 이미터가 가장 높은 전위에 있고 $V_{EB}=0.8\\,\\mathrm{V}$입니다. 오른쪽: PNP의 대신호 모델. 전류는 이미터로 들어와 베이스와 컬렉터로 나갑니다.');
    },
  });
})();
