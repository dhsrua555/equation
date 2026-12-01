/* 논리 설계 07 — 논리 변환 그림: NAND-NAND, NOR-NOR, 다단 변환, 거품 밀기, 팬인 분해 (도구: core/figkit.js) */
(function () {
  const { fig, T, L, C: circ, gate, wire, nd } = window.FK;
  // gate with bubbles on the inputs listed in o.ib (indices); input i sits at y + (i − (n−1)/2)·sp like FK.gate
  function gb(kind, x, y, o = {}) {
    const K = kind.toUpperCase(), n = o.n || 2, sp = o.sp || 14, h = Math.max(15, ((n - 1) * sp) / 2 + 8);
    let s = gate(kind, x, y, o);
    (o.ib || []).forEach((i) => {
      const yy = y + (i - (n - 1) / 2) * sp;
      let bx = x + 6.5;
      if (/OR/.test(K)) { const t = (1 - (yy - y) / h) / 2; bx = x + (/X/.test(K) ? 14 : 9) + 16 * t * (1 - t) - 3.5; }
      s += circ(bx, yy, 3.5, 'sp');
    });
    return s;
  }
  const lab = (x, y, t) => T(x, y + 4, t, { a: 'end' });
  // two-level network of two 2-input gates feeding one 2-input gate (Z = AB + CD and its conversions), panel origin (px, py)
  function two(px, py, k1, k2, o = {}) {
    const ins = o.ins || ['A', 'B', 'C', 'D'];
    let s = gb(k1, px + 30, py + 35, { ins: ins.slice(0, 2), ib: o.ib1 }) + gb(k1, px + 30, py + 85, { ins: ins.slice(2), ib: o.ib1 });
    s += wire(px + 90, py + 35, px + 105, py + 35, px + 105, py + 53, px + 120, py + 53) + wire(px + 90, py + 85, px + 105, py + 85, px + 105, py + 67, px + 120, py + 67);
    s += gb(k2, px + 120, py + 60, { ib: o.ib2 });
    if (o.inv) s += gate('NOT', px + 180, py + 60) + T(px + 244, py + 64, o.out || 'Z', { a: 'start' });
    else s += T(px + 184, py + 64, o.out || 'Z', { a: 'start' });
    if (o.ob) s += circ(px + 183.5, py + 60, 3.5, 'sp');
    return s + T(px + 4, py + 8, o.t, { a: 'start', c: 'em' });
  }
  window.SITE_FIGS = Object.assign(window.SITE_FIGS || {}, {
    g07Equiv() {
      const row = (y, k1, k2, f) => gate(k1, 70, y, { ins: ['A', 'B'], out: '' }) + T(165, y + 5, '≡', { s: 18 }) + gb(k2, 200, y, { ins: ['A', 'B'], ib: [0, 1] }) + T(300, y + 4, f, { a: 'start', c: 'it' });
      return fig(560, 170, 'NAND는 입력에 거품을 단 OR, NOR는 입력에 거품을 단 AND와 같다',
        row(45, 'NAND', 'OR', "NAND:  (AB)' = A' + B'") + row(120, 'NOR', 'AND', "NOR:  (A + B)' = A'B'"),
        '거품(작은 원)은 인버터입니다. 드모르간 법칙 때문에 “AND 뒤에 거품”과 “입력마다 거품을 단 OR”는 같은 게이트(NAND)이고, “OR 뒤에 거품”과 “입력마다 거품을 단 AND”는 같은 게이트(NOR)입니다. 변환은 이 두 그림을 오가는 일입니다.');
    },
    g07NandNand() {
      const panel = (px, k1, k2, ib2, t) => {
        let s = gb(k1, px + 22, 50, { n: 3, sp: 12, ins: ['A', "B'", "C'"] }) + gb(k1, px + 22, 110, { ins: ["A'", 'B'] }) + gb(k1, px + 22, 170, { ins: ['B', 'C'] });
        s += wire(px + 82, 50, px + 96, 50, px + 96, 94, px + 108, 94) + wire(px + 82, 110, px + 108, 110) + wire(px + 82, 170, px + 96, 170, px + 96, 126, px + 108, 126);
        s += gb(k2, px + 108, 110, { n: 3, sp: 16, ib: ib2 }) + T(px + 172, 114, 'F', { a: 'start' });
        return s + T(px + 95, 218, t, { c: 'em' });
      };
      return fig(560, 232, 'AND-OR 회로를 NAND-NAND 회로로 바꾸는 세 단계',
        panel(6, 'AND', 'OR', [], '(a) AND-OR') + panel(192, 'NAND', 'OR', [0, 1, 2], '(b) 거품 한 쌍씩 추가') + panel(378, 'NAND', 'NAND', [], '(c) NAND-NAND'),
        '$F=AB\'C\'+A\'B+BC$. (b) 첫 단의 AND 출력에 거품을 달아 NAND로 만들고, 같은 선의 OR 입력에도 거품을 달아 상쇄합니다. (c) 입력마다 거품을 단 OR는 NAND이므로 회로 전체가 NAND 게이트만으로 됩니다.');
    },
    g07NorNor() {
      return fig(560, 260, 'Z = AB + CD를 NOR 게이트로 바꾸는 과정과 POS의 NOR-NOR 구현',
        two(0, 0, 'AND', 'OR', { t: '(a) AND-OR' }) +
        two(285, 0, 'AND', 'OR', { t: '(b) 거품 넣기', ins: ["A'", "B'", "C'", "D'"], ib1: [0, 1], ob: true, inv: true }) +
        two(0, 130, 'NOR', 'NOR', { t: '(c) NOR-NOR와 출력 인버터', ins: ["A'", "B'", "C'", "D'"], inv: true }) +
        two(285, 130, 'NOR', 'NOR', { t: '(d) POS: G = (A+B)(C+D)', out: 'G' }),
        '(b) AND 입력의 거품은 보수 입력 $A\',B\',C\',D\'$와 짝을 이뤄 상쇄되고, OR 출력의 거품은 뒤의 인버터와 짝을 이룹니다(거품 보존). (c) 입력에 거품을 단 AND는 NOR입니다($AB=(A\'+B\')\'$). 그래서 NOR 세 개와 인버터 하나로 $Z$를 만듭니다. (d) POS는 첫 단이 OR라서 인버터 없이 바로 NOR-NOR가 됩니다.');
    },
    g07Multi() {
      const row = (r, K, t) => {
        const [k1, k3, k4, k2, k5] = K.ks, iv = K.inv;
        let s = T(8, r + 2, t, { a: 'start', c: 'em' });
        s += gb(k1, 70, r + 22, { ins: K.i1 }) + wire(130, r + 22, 160, r + 22);
        s += lab(46, r + 46, K.b) + wire(50, r + 46, 150, r + 46, 150, r + 36, 160, r + 36) + gb(k3, 160, r + 29, {});
        s += wire(220, r + 29, 250, r + 29) + lab(46, r + 56, K.a) + wire(50, r + 56, 240, r + 56, 240, r + 43, 250, r + 43) + gb(k4, 250, r + 36, {});
        s += gb(k2, 70, r + 80, { ins: K.i2 }) + wire(310, r + 36, 325, r + 36, 325, r + 51, 340, r + 51) + wire(130, r + 80, 325, r + 80, 325, r + 65, 340, r + 65);
        s += gb(k5, 340, r + 58, {});
        s += iv ? gate('NOT', 400, r + 58) + T(464, r + 62, 'F', { a: 'start' }) : T(404, r + 62, 'F', { a: 'start' });
        [[70, 22, 1], [70, 80, 2], [160, 29, 3], [250, 36, 4], [340, 58, 5]].forEach(([x, y, k]) => { s += T(x + 27, r + y + 3, `G${k}`, { s: 9 }); });
        return s;
      };
      return fig(560, 330, 'F = A(B + CD) + BC′의 원래 AND-OR 회로, NAND 회로, NOR 회로',
        row(14, { ks: ['AND', 'OR', 'AND', 'AND', 'OR'], i1: ['C', 'D'], i2: ['B', "C'"], b: 'B', a: 'A' }, '(a) 원래 회로') +
        row(120, { ks: ['NAND', 'NAND', 'NAND', 'NAND', 'NAND'], i1: ['C', 'D'], i2: ['B', "C'"], b: "B'", a: 'A' }, '(b) NAND만') +
        row(226, { ks: ['NOR', 'NOR', 'NOR', 'NOR', 'NOR'], i1: ["C'", "D'"], i2: ["B'", 'C'], b: 'B', a: "A'", inv: true }, '(c) NOR만'),
        '네 단이 AND와 OR로 번갈아 있으므로 (b)에서는 모든 게이트를 NAND로 바꾸고 둘째 단에 직접 들어가는 $B$만 $B\'$로 바꾸면 됩니다. (c)에서는 홀수 단(AND)에 직접 들어가는 입력 $C,D,B,C\'$와 $A$가 보수로 바뀌고, 출력에 인버터가 붙습니다.');
    },
    g07Mixed() {
      const panel = (py, o) => {
        let s = T(8, py + 6, o.t, { a: 'start', c: 'em' });
        s += gb(o.k1, 90, py + 80, { ins: ['B', 'C'] });
        if (o.inv) s += wire(150, py + 80, 165, py + 80) + gate('NOT', 165, py + 80) + wire(225, py + 80, 240, py + 80) + T(158, py + 72, "X'", { s: 11 });
        else s += wire(150, py + 80, 240, py + 80);
        s += nd(240, py + 80) + T(246, py + 96, 'X', { a: 'start', s: 11 });
        s += lab(66, py + 23, 'A') + wire(70, py + 23, 290, py + 23) + wire(240, py + 80, 240, py + 37, 290, py + 37) + gb(o.k2, 290, py + 30, {});
        s += wire(350, py + 30, 375, py + 30, 375, py + 64, 400, py + 64) + wire(240, py + 80, 400, py + 80);
        s += lab(66, py + 112, o.d) + wire(70, py + 112, 375, py + 112, 375, py + 96, 400, py + 96);
        s += gb(o.k3, 400, py + 80, { n: 3, sp: 16, ib: o.ib3 }) + T(464, py + 84, 'F', { a: 'start' });
        return s;
      };
      return fig(560, 285, 'F = AX + X′ + D, X = BC를 NAND 회로로 바꾸기: 원래 회로와 결과',
        panel(4, { t: '(a) 원래 회로', k1: 'AND', k2: 'AND', k3: 'OR', ib3: [1], d: 'D' }) +
        panel(150, { t: '(b) 거품을 밀고 인버터를 넣은 결과', k1: 'NAND', k2: 'NAND', k3: 'NAND', d: "D'", inv: true }),
        '(a) OR의 가운데 입력에는 원래 거품($X\'$)이 있습니다. (b) OR의 세 입력에 모두 거품을 두면 NAND가 되고, 그 때문에 생긴 거품은 위쪽 AND의 출력(→ NAND)과 입력 $D$(→ $D\'$)가 받습니다. 가운데 선은 원래 거품과 새 거품이 상쇄되어 $X$ 그대로 들어가므로 NAND3의 입력은 $(AX)\'$, $X$, $D\'$입니다. $X=BC$의 AND도 NAND로 바꾸면 그 출력 $X\'$는 두 곳에 $X$로 쓰여야 하므로 인버터 하나가 들어갑니다.');
    },
    g07NorBox() {
      const row = (py, conv) => {
        let s = T(8, py + 6, conv ? '(b) NOR로 바꾼 회로: 18개' : '(a) 원래 회로: 22개', { a: 'start', c: 'em' });
        s += gb(conv ? 'NOR' : 'OR', 60, py + 90, { ins: ['a', 'b'] });
        if (conv) s += gate('NOT', 125, py + 90) + wire(120, py + 90, 125, py + 90) + wire(185, py + 90, 205, py + 90);
        else s += wire(120, py + 90, 205, py + 90);
        s += nd(205, py + 90) + T(208, py + 104, 'P', { a: 'start', s: 11 });
        s += lab(36, py + 33, 'c') + wire(40, py + 33, 260, py + 33) + wire(205, py + 90, 205, py + 47, 260, py + 47) + gb(conv ? 'NOR' : 'OR', 260, py + 40, {});
        s += wire(320, py + 40, 355, py + 40, 355, py + 74, 380, py + 74);
        if (conv) s += wire(205, py + 90, 380, py + 90) + lab(36, py + 122, 'd') + wire(40, py + 122, 240, py + 122) + gate('NOT', 240, py + 122) + wire(300, py + 122, 355, py + 122, 355, py + 106, 380, py + 106);
        else s += wire(205, py + 90, 265, py + 90) + gate('NOT', 265, py + 90) + wire(325, py + 90, 380, py + 90) + lab(36, py + 122, 'd') + wire(40, py + 122, 355, py + 122, 355, py + 106, 380, py + 106);
        s += gb(conv ? 'NOR' : 'AND', 380, py + 90, { n: 3, sp: 16 }) + T(444, py + 94, 'Z', { a: 'start' });
        s += T(552, py + 60, conv ? 'NOR2 4+4' : 'OR2 6+6', { a: 'end', s: 11 }) + T(552, py + 76, conv ? 'NOR3 6' : 'AND3 8', { a: 'end', s: 11 }) + T(552, py + 92, conv ? 'INV 2+2' : 'INV 2', { a: 'end', s: 11 });
        return s;
      };
      return fig(560, 290, 'OR, OR, 인버터, AND3로 된 회로를 NOR 망으로 바꿔 트랜지스터 수를 22개에서 18개로 줄이기',
        row(2, false) + row(150, true),
        '$Z=(c+P)\\,P\'\\,d$, $P=a+b$. CMOS에서 OR와 AND는 NOR·NAND 뒤에 인버터를 단 것이라 비쌉니다. AND3의 세 입력에 거품을 두면 NOR3이 되고, 그 거품은 OR2의 출력(→ NOR2), 인버터(거품끼리 상쇄되어 사라짐), 입력 $d$(→ 인버터)가 받습니다. 첫 OR도 NOR로 바꾸면 $P$를 되살리는 인버터가 하나 필요합니다.');
    },
    g07Decomp() {
      const row = (y, t, k, note) => {
        let s = T(8, y - 18, t, { a: 'start', c: 'em' });
        if (k === 'one') return s + gate('NOR', 290, y, { n: 3, ins: ['x', 'y', 'z'] }) + T(354, y + 4, 'F', { a: 'start' }) + T(552, y + 4, note, { a: 'end', s: 11 });
        const [a, b, c] = k;
        s += gate('NOR', 140, y - 7, { ins: [a, b] });
        if (k[3]) s += gate('NOT', 210, y - 7) + wire(200, y - 7, 210, y - 7) + wire(270, y - 7, 290, y - 7);
        else s += wire(200, y - 7, 290, y - 7);
        s += lab(116, y + 18, c) + wire(120, y + 18, 280, y + 18, 280, y + 7, 290, y + 7) + gate('NOR', 290, y) + T(354, y + 4, 'F', { a: 'start' });
        return s + T(552, y + 4, note, { a: 'end', s: 11 });
      };
      return fig(560, 280, '3입력 NOR를 2입력 NOR로 나누는 세 방법',
        row(36, '(a) 3입력 NOR', 'one', "F = (x + y + z)'") +
        row(102, '(b) 틀린 분해', ['x', 'y', 'z'], "F = (x + y)z'  ← 논리가 바뀜") +
        row(172, '(c) 맞지만 느린 분해', ['x', 'z', 'y', true], 'z 도착 3 → 출력 6') +
        row(242, '(d) 가장 좋은 분해', ['x', 'y', 'z', true], 'z 도착 3 → 출력 4'),
        '$x,y$는 시각 0, $z$는 시각 3에 도착하고 게이트(인버터 포함)마다 지연이 1이라 합니다. NOR 두 개를 바로 이으면 첫 NOR의 거품이 남아 논리가 바뀝니다(b). 인버터로 거품을 지우면 맞지만, 늦게 오는 $z$를 첫 NOR에 넣으면 $z$가 게이트 세 개를 지나야 합니다(c). 늦은 신호를 마지막 NOR에 바로 넣는 것이 가장 빠릅니다(d).');
    },
  });
})();
