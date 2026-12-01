/* 기초전자회로 04 — 본문 그림: 소신호 기울기, 어댑터, 정류기와 리플, 브리지, 제너 레귤레이터, 리미터, 클램프, 전압 체배기 (도구: core/figkit.js) */
(function () {
  const { fig, el, wire, nd, term, gnd, T, L, A, Gp, dot } = window.FK;
  const port = (x, y1, y2, name) => term(x, y1) + term(x, y2) + T(x, y1 + 18, '+') + T(x, y2 - 8, '−') + T(x + 8, (y1 + y2) / 2 + 4, name, { a: 'start' });
  const src = (x, y1, y2, name, kind = 'V') => el(kind, x, y1 + 30, x, y2 - 30, name, { side: -1 }) + wire(x, y1 + 30, x, y1) + wire(x, y2 - 30, x, y2);
  // zener: a diode with its cathode at (x2,y2) plus the bent ends of the cathode bar (vertical only)
  const zener = (x, y1, y2, name) => { const yc = (y1 + y2) / 2 - 8; return el('D', x, y1, x, y2, name) + L(x - 8, yc, x - 12, yc + 4, 'vl') + L(x + 8, yc, x + 12, yc - 4, 'vl'); };
  // peak rectifier with RC discharge: output follows vin - von while it is higher, otherwise decays with time constant tau (in periods)
  function ripple(tau, von, full, t1 = 2.2, n = 900) {
    const pts = []; let v = 0;
    for (let k = 0; k <= n; k++) {
      const t = (t1 * k) / n, s = Math.sin(2 * Math.PI * t), u = (full ? Math.abs(s) : s) - von;
      v = u > v ? u : v * Math.exp(-(t1 / n) / tau);
      pts.push([t, v]);
    }
    return pts;
  }
  window.SITE_FIGS = Object.assign(window.SITE_FIGS || {}, {
    e04Tangent() {
      const b = 0.16, a = 1 / Math.exp(0.86 / b), I = (v) => a * (Math.exp(v / b) - 1), v1 = 0.7, v2 = 0.76, i1 = I(v1), i2 = I(v2);
      const g = Gp({ w: 560, h: 230, x: [0, 0.95], y: [-0.05, 1.15], m: [14, 20, 26, 40], xl: 'V_D', yl: 'I_D', xt: [[v1, 'V_{D1}'], [v2, 'V_{D2}']], yt: [[i1, 'I_{D1}'], [i2, 'I_{D2}']],
        c: [{ f: I, c: 'ld' }, { f: (v) => i1 + (i1 / b) * (v - v1), a: 0.55, b: 0.9, c: 'rx' }, { pts: [[v1, 0], [v1, i1], [0, i1]], c: 'dm ds' }, { pts: [[v2, 0], [v2, i2], [0, i2]], c: 'dm ds' }],
        extra: (X, Y) => dot(X, Y, v1, i1) + dot(X, Y, v2, i2, 1) + T(X(v1) - 8, Y(i1) - 6, 'A', { a: 'end' }) + T(X(v2) - 8, Y(i2) - 4, 'B', { a: 'end' }) +
          T(X(0.06), Y(0.95), '접선의 기울기 I_{D1}/V_T = 1/r_d', { a: 'start', c: 'rl' }) });
      return fig(560, 230, '다이오드의 지수 곡선과 동작점 A에서의 접선. 가까운 점 B까지의 변화가 접선으로 근사된다', g,
        '동작점 $A$에서 그은 접선(갈색)의 기울기가 $dI_D/dV_D=I_{D1}/V_T$입니다. $B$가 $A$에 가까울수록 곡선과 접선의 차이가 작아집니다.');
    },
    e04Adapter() {
      const big = src(30, 30, 180, '3 V') + el('R', 30, 30, 130, 30, 'R_1') + T(80, 58, '100 Ω') + wire(130, 30, 180, 30) + nd(150, 30) +
        el('D', 150, 30, 150, 80, '') + el('D', 150, 80, 150, 130, '') + el('D', 150, 130, 150, 180, '') + wire(30, 180, 180, 180) + nd(150, 180) + port(180, 30, 180, 'V_out') + T(118, 108, 'I_X', { c: 'lb' }) + A(130, 92, 130, 122, 'ld', 7);
      const small = src(310, 30, 180, 'v_ad', 'ac') + el('R', 310, 30, 410, 30, 'R_1') + wire(410, 30, 460, 30) + nd(430, 30) +
        el('R', 430, 30, 430, 80, 'r_d') + el('R', 430, 80, 430, 130, 'r_d') + el('R', 430, 130, 430, 180, 'r_d') + wire(310, 180, 460, 180) + nd(430, 180) + port(460, 30, 180, 'v_out');
      return fig(560, 200, '휴대전화 어댑터 회로: 3 V 어댑터, 100 옴 저항, 직렬 다이오드 세 개, 그리고 각 다이오드를 소신호 저항 r_d로 바꾼 소신호 등가 회로', big + small + T(245, 110, '⇒'),
        '왼쪽: 대신호 회로(바이어스 6 mA, $V_{out}=2.4$ V). 오른쪽: 직류 전원을 끄고 다이오드마다 $r_d=V_T/I_D$를 넣은 소신호 회로.');
    },
    e04HalfC() {
      const c = src(30, 40, 170, 'V_in') + el('D', 30, 40, 120, 40, 'D_1') + wire(120, 40, 230, 40) + nd(150, 40) + nd(200, 40) +
        el('C', 150, 40, 150, 170, 'C_1') + el('R', 200, 40, 200, 170, 'R_L') + wire(30, 170, 230, 170) + nd(150, 170) + nd(200, 170) + port(230, 40, 170, 'V_out');
      const von = 0.12, pk = 1 - von, pts = ripple(2.2, von, false, 2.15);
      const k3 = pts.findIndex((p, k) => p[0] > 1 && p[1] > pts[k - 1][1]), t3 = pts[k3 - 1][0], lo = pts[k3 - 1][1];
      const g = Gp({ ox: 285, w: 272, h: 210, x: [0, 2.15], y: [-1.15, 1.25], xl: 't', yt: [[pk, 'V_p − V_{D,on}']], xt: [[0.25, 't_1'], [t3, 't_3']], hg: [pk, lo], m: [14, 12, 24, 78],
        c: [{ f: (t) => Math.sin(2 * Math.PI * t), c: 'dm ds' }, { pts, c: 'ld' }],
        extra: (X, Y) => A(X(1.62), Y(pk) - 18, X(1.62), Y(pk), 'rx', 6) + A(X(1.62), Y(lo) + 18, X(1.62), Y(lo), 'rx', 6) + T(X(1.67), Y(lo) + 16, 'V_R', { a: 'start', c: 'rl' }) + T(X(0.75), Y(-0.95), 'V_in') + T(X(0.6), Y(0.98), 'V_out', { c: 'lb' }) });
      return fig(560, 210, '커패시터와 부하 저항이 달린 반파 정류기와 리플이 있는 출력 파형', c + g,
        '부하 $R_L$이 있으면 $C_1$이 다이오드가 꺼진 동안 방전하며 출력이 $V_R$만큼 내려갑니다. 다음 주기 $t_3$에 다이오드가 다시 켜져 꼭대기로 충전합니다.');
    },
    e04Bridge() {
      const Tn = [160, 40], P = [230, 110], B = [160, 180], N = [90, 110];
      const c = wire(160, 40, 160, 20, 40, 20, 40, 80) + el('V', 40, 80, 40, 140, 'V_in', { side: -1 }) + wire(40, 140, 40, 200, 160, 200, 160, 180) +
        el('D', ...Tn, ...P, 'D_3') + el('D', ...B, ...P, 'D_1') + el('D', ...N, ...Tn, 'D_2', { side: -1 }) + el('D', ...N, ...B, 'D_4', { side: -1 }) +
        el('R', ...P, ...N, 'R_L', { vl: 'V_out' }) + nd(...Tn) + nd(...P) + nd(...B) + nd(...N);
      const von = 0.15, s = (t) => Math.sin(2 * Math.PI * t);
      const g = Gp({ ox: 270, w: 288, h: 220, x: [0, 2.1], y: [-1.15, 1.2], xl: 't', yt: [[1 - 2 * von, 'V_p − 2V_{D,on}']], m: [14, 12, 24, 84], hg: [1 - 2 * von],
        c: [{ f: s, c: 'dm ds' }, { f: (t) => Math.max(Math.abs(s(t)) - 2 * von, 0), c: 'ld' }], t: [[0.75, -1.05, 'V_in'], [0.5, 1.0, 'V_out', { c: 'lb' }]] });
      return fig(560, 220, '다이오드 네 개로 된 브리지 정류기와 전파 정류 출력 파형', c + g,
        '브리지 정류기: 양의 반주기에는 $D_3$, $D_4$가, 음의 반주기에는 $D_1$, $D_2$가 켜져 $R_L$에 늘 같은 방향으로 전류가 흐릅니다. 출력 꼭대기는 다이오드 두 개만큼 낮은 $V_p-2V_{D,on}$입니다.');
    },
    e04Zener() {
      const c = term(30, 50, 'V_in') + el('R', 30, 50, 130, 50, 'R_1') + wire(130, 50, 210, 50) + nd(160, 50) + term(210, 50) + T(216, 54, 'V_out', { a: 'start' }) +
        zener(160, 150, 50, 'D_1') + gnd(160, 150);
      const m = term(330, 50, 'V_in') + el('R', 330, 50, 430, 50, 'R_1') + wire(430, 50, 510, 50) + nd(460, 50) + term(510, 50) + T(516, 54, 'V_out', { a: 'start' }) +
        el('R', 460, 50, 460, 150, 'r_D') + gnd(460, 150);
      return fig(560, 180, '제너 다이오드를 쓴 전압 레귤레이터와 그 소신호 등가 회로', c + m + T(272, 104, '⇒'),
        '제너 다이오드는 항복 영역에서 $V_{BR}$ 근처에 머물며, 작은 변화에 대해서는 작은 저항 $r_D$처럼 동작합니다. 그래서 입력의 변화는 $r_D/(r_D+R_1)$로 크게 줄어 출력에 나타납니다.');
    },
    e04Limit() {
      const c = src(30, 40, 190, 'V_in') + el('R', 30, 40, 110, 40, 'R_1') + wire(110, 40, 230, 40) + nd(140, 40) + nd(200, 40) +
        el('D', 140, 40, 140, 100, 'D_1') + el('bat', 140, 110, 140, 160, 'V_{B1}') + wire(140, 100, 140, 110) + wire(140, 160, 140, 190) +
        el('D', 200, 100, 200, 40, 'D_2') + el('bat', 200, 160, 200, 110, 'V_{B2}') + wire(200, 100, 200, 110) + wire(200, 160, 200, 190) +
        wire(30, 190, 230, 190) + nd(140, 190) + nd(200, 190) + port(230, 40, 190, 'V_out');
      const hi = 2, lo = -3;
      const g = Gp({ ox: 300, w: 258, h: 220, x: [-5, 5], y: [-4, 3], xl: 'V_in', yl: 'V_out', xt: [[hi, '2'], [lo, '−3']], yt: [[hi, '2'], [lo, '−3']], vg: [hi, lo],
        c: [{ pts: [[-5, lo], [lo, lo], [hi, hi], [5, hi]], c: 'ld' }], t: [[4.9, 1.35, 'V_{D,on} + V_{B1}', { a: 'end', c: 'lb' }], [-4.6, -3.65, '−(V_{D,on} + V_{B2})', { a: 'start', c: 'lb' }]] });
      return fig(560, 220, '배터리 두 개와 역병렬 다이오드로 양쪽을 자르는 일반적인 리미터와 입출력 특성', c + g,
        '일반적인 리미터. 그래프는 $V_{B1}=1.2$ V, $V_{B2}=2.2$ V, $V_{D,on}=0.8$ V일 때로, 출력이 $-3$ V와 $+2$ V 사이에 갇힙니다.');
    },
    e04Clamp() {
      const c = src(30, 40, 170, 'V_in') + el('C', 30, 40, 130, 40, 'C_1') + wire(130, 40, 220, 40) + nd(170, 40) +
        el('D', 170, 170, 170, 40, 'D_1') + wire(30, 170, 220, 170) + nd(170, 170) + port(220, 40, 170, 'V_out') + T(66, 30, '−') + T(96, 30, '+');
      const s = (t) => Math.sin(2 * Math.PI * t);
      const g = Gp({ ox: 285, w: 272, h: 210, x: [0, 2.15], y: [-1.2, 2.3], xl: 't', yt: [[1, 'V_p'], [2, '2V_p'], [-1, '−V_p']], hg: [2],
        c: [{ f: s, c: 'dm ds' }, { f: (t) => (t < 0.75 ? Math.max(s(t), 0) : s(t) + 1), c: 'ld' }], t: [[0.95, -1.08, 'V_in'], [1.25, 2.12, 'V_out', { c: 'lb' }]] });
      return fig(560, 210, '커패시터와 다이오드로 된 레벨 시프터(클램프)와, 입력을 위로 V_p만큼 올린 출력 파형', c + g,
        '첫 음의 꼭대기에서 $D_1$이 켜져 $C_1$을 $V_p$로 충전한 뒤로는 $V_{out}=V_{in}+V_p$: 파형 모양은 그대로 두고 0과 $2V_p$ 사이로 올립니다.');
    },
    e04Doubler() {
      const c = src(30, 40, 170, 'V_in') + el('C', 30, 40, 110, 40, 'C_1') + wire(110, 40, 130, 40) + nd(130, 40) + T(130, 30, 'X') +
        el('D', 130, 170, 130, 40, 'D_1') + el('D', 130, 40, 210, 40, 'D_2') + wire(210, 40, 240, 40) + nd(225, 40) +
        el('C', 225, 40, 225, 170, 'C_2', { side: -1 }) + wire(30, 170, 240, 170) + nd(130, 170) + nd(225, 170) + port(240, 40, 170, 'V_out');
      // ideal diodes, C1 = C2: X = Vin + vc1 is clamped at 0 by D1 and shares charge with C2 through D2
      const pts = [], vin = [], n = 1500, t1 = 4.3; let vc1 = 0, vo = 0;
      for (let k = 0; k <= n; k++) {
        const t = (t1 * k) / n, u = -Math.sin(2 * Math.PI * t);
        let x = u + vc1;
        if (x < 0) { x = 0; vc1 = -u; }
        if (x > vo) { vo = (x + vo) / 2; vc1 = vo - u; }
        pts.push([t, vo]); vin.push([t, u]);
      }
      const g = Gp({ ox: 285, w: 272, h: 210, x: [0, 4.3], y: [-1.2, 2.25], xl: 't', yt: [[1, 'V_p'], [1.5, '1.5V_p'], [2, '2V_p']], hg: [1, 1.5, 1.75, 2],
        c: [{ pts: vin, c: 'dm ds' }, { pts, c: 'ld' }], t: [[0.25, -1.1, 'V_in', { a: 'start' }]] });
      return fig(560, 210, '커패시터 두 개와 다이오드 두 개로 된 전압 체배기와, 계단처럼 2V_p로 다가가는 출력', c + g,
        '전압 체배기($C_1=C_2$, 이상적 다이오드): 출력이 주기마다 $V_p$, $V_p/2$, $V_p/4$, …씩 올라 $2V_p$로 다가갑니다.');
    },
  });
})();
