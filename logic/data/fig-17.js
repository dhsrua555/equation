/* 논리 설계 17 — FSM 모델링과 합성 본문 그림 (도구: core/figkit.js). 상태도는 아래의 작은 도우미(원, 곡선 화살표, 자기 고리)로 그립니다. */
(function () {
  const { fig, wire, nd, term, box, wave, pl, T, L, A, P, f1, R: rect, C: circ } = window.FK;
  const SR = 19;
  // 상태 원: 이름과 (무어면) 출력 [o]; hi면 옅게 칠함
  const st = (x, y, name, out, hi) => circ(x, y, SR, hi ? 'bm2' : 'jt')
    + (out == null ? T(x, y + 4, name, { s: 11 }) : T(x, y - 1, name, { s: 11 }) + T(x, y + 11, '[' + out + ']', { s: 9 }));
  // 상태 (x1,y1)에서 (x2,y2)로 가는 화살표. b: 진행 방향 왼쪽으로 휘는 양(px, 음수면 오른쪽), lab: 곡선 가운데의 글자
  // o.at: 글자를 놓을 곡선 위 위치(0–1), o.off: 곡선에서 글자까지 거리, o.a: 글자 정렬, o.c: 선 종류
  function edge(x1, y1, x2, y2, lab, o = {}) {
    const b = o.b || 0, c = o.c || 'vl', dx = x2 - x1, dy = y2 - y1, len = Math.hypot(dx, dy);
    const nx = dy / len, ny = -dx / len; // 진행 방향의 왼쪽 (화면 좌표)
    const cx = (x1 + x2) / 2 + nx * 2 * b, cy = (y1 + y2) / 2 + ny * 2 * b;
    const a0 = Math.atan2(cy - y1, cx - x1), a1 = Math.atan2(cy - y2, cx - x2);
    const sx = x1 + SR * Math.cos(a0), sy = y1 + SR * Math.sin(a0), ex = x2 + SR * Math.cos(a1), ey = y2 + SR * Math.sin(a1);
    const tl = Math.hypot(ex - cx, ey - cy), ux = (ex - cx) / tl, uy = (ey - cy) / tl;
    let s = P(`M${f1(sx)},${f1(sy)}Q${f1(cx)},${f1(cy)} ${f1(ex - 6 * ux)},${f1(ey - 6 * uy)}`, c) + A(ex - 8 * ux, ey - 8 * uy, ex, ey, c, 8);
    if (lab) {
      const t = o.at == null ? 0.5 : o.at, q = 1 - t;
      const px = q * q * sx + 2 * q * t * cx + t * t * ex, py = q * q * sy + 2 * q * t * cy + t * t * ey;
      const sg = o.side || (b < 0 ? -1 : 1), off = o.off == null ? 9 : o.off;
      const lx = px + nx * off * sg, ly = py + ny * off * sg;
      const al = o.a || (Math.abs(nx * sg) < 0.3 ? 'middle' : nx * sg > 0 ? 'start' : 'end');
      s += T(lx, ly + 4, lab, { s: 10, a: al, c: o.lc });
    }
    return s;
  }
  // 자기 고리: 상태 (x,y)에서 각도 deg 방향으로 튀어나온 고리
  function loop(x, y, deg, lab, o = {}) {
    const a = (deg * Math.PI) / 180, sp = 0.45, k = SR * 2.7, c = o.c || 'vl';
    const p1 = [x + SR * Math.cos(a - sp), y + SR * Math.sin(a - sp)], p2 = [x + SR * Math.cos(a + sp), y + SR * Math.sin(a + sp)];
    const c1 = [x + k * Math.cos(a - 0.75), y + k * Math.sin(a - 0.75)], c2 = [x + k * Math.cos(a + 0.75), y + k * Math.sin(a + 0.75)];
    const tl = Math.hypot(p2[0] - c2[0], p2[1] - c2[1]), ux = (p2[0] - c2[0]) / tl, uy = (p2[1] - c2[1]) / tl;
    let s = P(`M${f1(p1[0])},${f1(p1[1])}C${f1(c1[0])},${f1(c1[1])} ${f1(c2[0])},${f1(c2[1])} ${f1(p2[0] - 5 * ux)},${f1(p2[1] - 5 * uy)}`, c) + A(p2[0] - 7 * ux, p2[1] - 7 * uy, p2[0], p2[1], c, 8);
    if (lab) {
      const r = SR * 2.35 + 4, lx = x + r * Math.cos(a), ly = y + r * Math.sin(a);
      const ca = Math.cos(a), al = Math.abs(ca) < 0.3 ? 'middle' : ca > 0 ? 'start' : 'end';
      s += T(lx, ly + (Math.sin(a) > 0.7 ? 10 : Math.sin(a) < -0.7 ? 0 : 4), lab, { s: 10, a: al, c: o.lc });
    }
    return s;
  }
  // 바깥에서 상태로 들어오는 리셋 화살표
  const init = (x1, y1, x, y, lab, a = 'middle') => {
    const ang = Math.atan2(y1 - y, x1 - x);
    return A(x1, y1, x + SR * Math.cos(ang), y + SR * Math.sin(ang), 'vl', 8) + T(x1 + (a === 'end' ? -4 : a === 'start' ? 4 : 0), y1 + (a === 'middle' ? -4 : 4), lab, { s: 10, a });
  };
  const str = (a) => a.map((v, i) => (i && v === a[i - 1] ? '.' : String(v))).join('');
  window.SITE_FIGS = Object.assign(window.SITE_FIGS || {}, {
    // 자판기의 무어 상태도와 밀리 상태도 (강의 15 슬라이드 4, 6)
    g17Vend() {
      const ys = [52, 117, 182, 247], nm = ['0¢', '5¢', '10¢', '15¢'];
      let s = '';
      [[150, 0], [420, 1]].forEach(([x, me]) => {
        s += init(x, 14, x, ys[0], 'Reset', 'end');
        ys.forEach((y, i) => { s += st(x, y, nm[i], me ? null : i === 3 ? 1 : 0, i === 3); });
        s += edge(x, ys[0], x, ys[1], me ? 'N/0' : 'N', { a: 'start', off: 7 }) + edge(x, ys[1], x, ys[2], me ? 'N/0' : 'N', { a: 'start', off: 7 });
        s += edge(x, ys[2], x, ys[3], me ? 'N+D/1' : 'N+D', { a: 'start', off: 7, c: me ? 'ld' : 'vl', lc: me ? 'lb' : '' });
        s += edge(x, ys[0], x, ys[2], me ? 'D/0' : 'D', { b: -62, off: 6 });
        s += edge(x, ys[1], x, ys[3], me ? 'D/1' : 'D', { b: -38, off: 6, c: me ? 'ld' : 'vl', lc: me ? 'lb' : '' });
        [0, 1, 2].forEach((i) => { s += loop(x, ys[i], 0, me ? 'N′D′/0' : 'N′D′'); });
        s += loop(x, ys[3], 0, me ? 'Reset′/1' : 'Reset′', { c: me ? 'ld' : 'vl', lc: me ? 'lb' : '' });
      });
      s += T(150, 285, '(a) 무어: 출력은 상태 안 [ ]', { s: 11 }) + T(420, 285, '(b) 밀리: 출력은 전이 위 /', { s: 11 });
      return fig(560, 296, '자판기의 무어 상태도와 밀리 상태도',
        s, '(a) 무어 자판기: 15¢ 상태에서 Open = 1(칠한 상태). (b) 밀리 자판기: 15¢로 들어가는 전이에서 곧바로 Open = 1(굵은 선). 두 기계 모두 15¢에서 Reset이 올 때까지 머물고, Reset이 오면 어느 상태에서든 0¢로 갑니다(화살표 생략).');
    },
    // 무어, 밀리, 동기식 밀리의 구조 (강의 15 슬라이드 9)
    g17Arch() {
      let s = '';
      [[22, 'Moore'], [102, 'Mealy'], [182, 'Sync']].forEach(([y, k]) => {
        s += k === 'Sync' ? T(8, y + 14, '동기식', { a: 'start', s: 11, c: 'lb' }) + T(8, y + 29, '밀리', { a: 'start', s: 11, c: 'lb' }) : T(8, y + 21, k === 'Moore' ? '무어' : '밀리', { a: 'start', s: 11, c: 'lb' });
        s += term(104, y + 17, '입력') + wire(104, y + 17, 150, y + 17) + box(150, y, 92, 34, '다음 상태 논리');
        s += wire(242, y + 17, 265, y + 17) + box(265, y + 2, 34, 30, '') + T(282, y + 21, 'reg', { s: 10 }) + L(272, y + 32, 282, y + 26, 'vl') + L(282, y + 26, 292, y + 32, 'vl');
        s += wire(299, y + 17, 340, y + 17) + nd(320, y + 17) + wire(320, y + 17, 320, y + 44, 136, y + 44, 136, y + 26, 150, y + 26) + box(340, y, 72, 34, '출력 논리');
        s += T(228, y + 56, '상태 되먹임', { s: 9 });
        if (k !== 'Moore') s += nd(125, y + 17) + pl([[125, y + 17], [125, y - 8], [376, y - 8], [376, y]], 'ld');
        if (k === 'Sync') s += wire(412, y + 17, 440, y + 17) + box(440, y + 2, 34, 30, '') + T(457, y + 21, 'reg', { s: 10 }) + L(447, y + 32, 457, y + 26, 'vl') + L(457, y + 26, 467, y + 32, 'vl') + wire(474, y + 17, 500, y + 17) + term(500, y + 17, '출력', 'start');
        else s += wire(412, y + 17, 440, y + 17) + term(440, y + 17, '출력', 'start');
      });
      return fig(560, 250, '무어, 밀리, 동기식 밀리 기계의 블록도',
        s, '무어 기계의 출력 논리는 상태만 받고, 밀리 기계의 출력 논리는 입력도 받습니다(굵은 선). 동기식 밀리 기계는 밀리 출력을 레지스터에 담아 출력이 클록 에지에서만 바뀌게 합니다.');
    },
    // 01 또는 10 검출기: 무어 5상태, 밀리 3상태 (강의 15 슬라이드 10–11)
    g17Det() {
      let s = A(2, 129, 23, 129, 'vl', 8) + T(4, 120, 'reset', { a: 'start', s: 10 });
      const M = { A: [42, 129], B: [140, 69], C: [140, 189], D: [262, 69], E: [262, 189] };
      s += st(...M.A, 'A', 0) + st(...M.B, 'B', 0) + st(...M.C, 'C', 0) + st(...M.D, 'D', 1, 1) + st(...M.E, 'E', 1, 1);
      s += edge(...M.A, ...M.B, '0', { off: 8 }) + edge(...M.A, ...M.C, '1', { side: -1, off: 8 });
      s += loop(...M.B, -90, '0') + loop(...M.C, 90, '1');
      s += edge(...M.B, ...M.D, '1') + edge(...M.C, ...M.E, '0', { side: -1 });
      s += edge(...M.D, ...M.E, '0', { b: -12, off: 6 }) + edge(...M.E, ...M.D, '1', { b: -12, off: 6 });
      s += edge(...M.D, ...M.C, '1', { at: 0.22, off: 8, side: -1 }) + edge(...M.E, ...M.B, '0', { at: 0.22, off: 8 });
      s += T(160, 262, '(a) 무어: 출력은 상태 안 [ ]', { s: 11 });
      const N = { A: [392, 129], B: [492, 69], C: [492, 189] };
      s += A(340, 129, 373, 129, 'vl', 8) + T(342, 120, 'reset/', { a: 'start', s: 10 });
      s += st(...N.A, 'A') + st(...N.B, 'B') + st(...N.C, 'C');
      s += edge(...N.A, ...N.B, '0/0') + edge(...N.A, ...N.C, '1/0', { side: -1 });
      s += loop(...N.B, -90, '0/0') + loop(...N.C, 90, '1/0');
      s += edge(...N.B, ...N.C, '1/1', { b: -16, c: 'ld', lc: 'lb' }) + edge(...N.C, ...N.B, '0/1', { b: -16, c: 'ld', lc: 'lb' });
      s += T(450, 262, '(b) 밀리: 출력은 전이 위', { s: 11 });
      return fig(560, 272, '01 또는 10을 검출하는 무어 상태도(5상태)와 밀리 상태도(3상태)',
        s, '(a) 무어 검출기. B, C는 마지막 입력이 0, 1이고 검출이 없는 상태, D, E는 각각 01, 10을 검출한 상태(출력 1)입니다. (b) 밀리 검출기. 마지막 입력만 기억하고, 입력이 바뀌는 전이(굵은 선)에서 1을 냅니다.');
    },
    // 일곱 상태 기계의 함의표 (강의 15 슬라이드 13–14)
    g17Chart() {
      const x0 = 70, y0 = 14, w = 70, h = 30;
      const cond = { '1,0': ['S_{1}–S_{3}', 'S_{2}–S_{4}', 2], '2,0': ['S_{1}–S_{5}', 'S_{2}–S_{6}', 2], '2,1': ['S_{3}–S_{5}', 'S_{4}–S_{6}', 0],
        '3,0': ['S_{1}–S_{0}', 'S_{2}–S_{0}', 2], '3,1': ['S_{3}–S_{0}', 'S_{4}–S_{0}', 2], '3,2': ['S_{5}–S_{0}', 'S_{6}–S_{0}', 2],
        '5,0': ['S_{1}–S_{0}', 'S_{2}–S_{0}', 2], '5,1': ['S_{3}–S_{0}', 'S_{4}–S_{0}', 2], '5,2': ['S_{5}–S_{0}', 'S_{6}–S_{0}', 2],
        '5,3': ['S_{0}–S_{0}', 'S_{0}–S_{0}', 0], '6,4': ['S_{0}–S_{0}', 'S_{0}–S_{0}', 0] };
      let s = '';
      for (let r = 1; r <= 6; r++) {
        s += T(x0 - 8, y0 + (r - 1) * h + 19, 'S_' + r, { a: 'end', s: 11 });
        for (let c = 0; c < r; c++) {
          const x = x0 + c * w, y = y0 + (r - 1) * h, k = cond[r + ',' + c];
          s += rect(x, y, w, h, k && !k[2] ? 'bm2' : 'sp');
          if (k) {
            s += T(x + w / 2, y + 13, k[0], { s: 9 }) + T(x + w / 2, y + 25, k[1], { s: 9 });
            if (k[2]) s += L(x + 4, y + 4, x + w - 4, y + h - 4, 'rx') + L(x + 4, y + h - 4, x + w - 4, y + 4, 'rx');
          } else s += L(x + 4, y + 4, x + w - 4, y + h - 4, 'vl') + L(x + 4, y + h - 4, x + w - 4, y + 4, 'vl');
        }
      }
      for (let c = 0; c < 6; c++) s += T(x0 + c * w + w / 2, y0 + 6 * h + 16, 'S_' + c, { s: 11 });
      s += L(330, 30, 350, 46, 'vl') + L(330, 46, 350, 30, 'vl') + T(358, 42, '출력이 달라 바로 X (2단계)', { a: 'start', s: 10 });
      s += L(330, 60, 350, 76, 'rx') + L(330, 76, 350, 60, 'rx') + T(358, 72, '함의 조건이 X라 나중에 X (4단계)', { a: 'start', s: 10 });
      s += rect(330, 88, 20, 16, 'bm2') + T(358, 100, '끝까지 남은 칸: 동치', { a: 'start', s: 10 });
      return fig(560, 222, '010 또는 110 검출기의 일곱 상태에 대한 함의표',
        s, '함의표. $S_4$, $S_6$만 $X=0$에서 1을 내므로 둘 중 하나만 든 칸은 곧바로 X입니다. 나머지 칸의 함의 조건을 따라 X를 번지게 하면 $S_2$–$S_1$, $S_5$–$S_3$, $S_6$–$S_4$ 세 칸만 남아 $S_1\\equiv S_2$, $S_3\\equiv S_5$, $S_4\\equiv S_6$입니다.');
    },
    // 교통 신호 제어기 (강의 15 슬라이드 16)
    g17Tlc() {
      const S = { HG: [280, 72], HY: [150, 150], FY: [410, 150], FG: [280, 228] };
      let s = init(370, 40, ...S.HG, 'Reset', 'start');
      Object.keys(S).forEach((k) => { s += st(...S[k], k); });
      s += loop(...S.HG, -90, '(TL·C)′') + loop(...S.HY, 180, 'TS′') + loop(...S.FG, 90, '(TL+C′)′') + loop(...S.FY, 0, 'TS′');
      s += edge(...S.HG, ...S.HY, 'TL·C / ST', { b: -10, off: 8 }) + edge(...S.HY, ...S.FG, 'TS / ST', { b: -10, off: 8 });
      s += edge(...S.FG, ...S.FY, 'TL+C′ / ST', { b: -10, off: 8 }) + edge(...S.FY, ...S.HG, 'TS / ST', { b: -10, off: 8 });
      return fig(560, 300, '교통 신호 제어기의 네 상태 HG, HY, FG, FY와 전이',
        s, '교통 신호 제어기. HG(큰길 녹색·농로 적색)에서 긴 타이머가 끝나고($TL$) 농로에 차가 있으면($C$) HY(큰길 황색)로, 짧은 타이머가 끝나면($TS$) FG(농로 녹색)로, 긴 타이머가 끝나거나 차가 없으면 FY(농로 황색)로, 다시 짧은 타이머 뒤 HG로 돌아옵니다. 상태가 바뀌는 전이마다 타이머를 다시 시작합니다($ST$).');
    },
    // 강의 문제 3의 무어 상태도 (홀수 패리티)
    g17Parity() {
      const S0 = [280, 66], S1 = [280, 142], S2 = [280, 218];
      let s = st(...S0, 'S0', 0) + st(...S1, 'S1', 1, 1) + st(...S2, 'S2', 0);
      s += loop(...S0, -90, '0') + loop(...S1, 0, '0') + loop(...S2, 90, '0');
      s += edge(...S0, ...S1, '1', { side: -1, a: 'end', off: 6 }) + edge(...S1, ...S2, '1', { b: 24, off: 6 }) + edge(...S2, ...S1, '1', { b: 24, off: 6 });
      return fig(560, 292, '세 상태 S0, S1, S2로 된 무어 상태도',
        s, '강의 문제 3의 무어 상태도. 출력은 S1에서만 1입니다.');
    },
    // 강의 15의 테스트벤치로 돌린 자판기 시뮬레이션 (0.5 ns 간격으로 계산)
    g17Sim() {
      const N = 170, w = 2.5, x0 = 112, ns = (k) => k / 2;
      const ev = [[16, 'r', 1], [21, 'n', 1, 0], [26, 'n', 0, 1], [31, 'n', 0, 0], [41, 'n', 0, 1], [46, 'n', 0, 1], [51, 'n', 0, 0], [61, 'n', 1, 0], [66, 'n', 1, 0], [71, 'n', 1, 0], [76, 'n', 0, 0]];
      const clk = [], rn = [], ni = [], di = [], sv = [], out = [];
      let r = 0, n = 0, d = 0, q = 0;
      for (let k = 0; k < N; k++) {
        const t = ns(k);
        ev.forEach((e) => { if (e[0] === t) { if (e[1] === 'r') r = 1; else { n = e[2]; d = e[3]; } } });
        const c = Math.floor(t / 2.5) % 2 === 0 ? 1 : 0;
        if (t > 0 && t % 5 === 0) q = !r ? 0 : q === 15 ? 0 : !n && !d ? q : n && !d ? q + 5 : d && !n ? Math.min(15, q + 10) : q;
        if (!r) q = 0;
        clk.push(c); rn.push(r); ni.push(n); di.push(d); sv.push(q); out.push(q === 15 ? 1 : 0);
      }
      const bs = sv.map((v, i) => (i && v === sv[i - 1] ? '.' : '=')).join(''), vals = sv.filter((v, i) => !i || v !== sv[i - 1]).map((v) => v + '¢');
      let s = wave(x0, 16, w, 12, str(clk), { name: 'clk' }) + wave(x0, 44, w, 12, str(rn), { name: 'rst_n' });
      s += wave(x0, 72, w, 12, str(ni), { name: 'nickel' }) + wave(x0, 100, w, 12, str(di), { name: 'dime' });
      s += wave(x0, 128, w, 16, bs, { name: 'state', vals }) + wave(x0, 162, w, 12, str(out), { name: 'out', c: 'ld' });
      [0, 20, 40, 60, 80].forEach((t) => { s += L(x0 + 2 * t * w, 10, x0 + 2 * t * w, 178, 'dm ds') + T(x0 + 2 * t * w, 192, t + ' ns', { s: 10 }); });
      return fig(560, 200, '강의 15 테스트벤치의 자극에 대한 무어 자판기의 파형',
        s, '200 MHz 클록(상승 에지 5, 10, 15, … ns), 16 ns에 리셋 해제. 니켈+다임, 다임+다임, 니켈 세 개가 들어올 때마다 15¢가 되고, 그다음 주기 동안 out = 1입니다. 이 모듈은 15¢ 다음 클록에 0¢로 돌아갑니다.');
    },
  });
})();
