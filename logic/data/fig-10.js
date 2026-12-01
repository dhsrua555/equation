/* 논리 설계 10 — 템플릿 기반 설계 본문 그림 (도구: core/figkit.js) */
(function () {
  const { fig, wire, nd, term, gate, box, T, L, P, C: circ } = window.FK;
  // inverters drawn along a vertical line: invUp has its input at (x, y) and its output 21 px above, invDown 21 px below
  const invUp = (x, y) => P(`M${x - 7},${y}L${x + 7},${y}L${x},${y - 14}Z`, 'sp') + circ(x, y - 17.5, 3.5, 'sp');
  const invDown = (x, y) => P(`M${x - 7},${y}L${x + 7},${y}L${x},${y + 14}Z`, 'sp') + circ(x, y + 17.5, 3.5, 'sp');
  const rot = (svg, x, y) => `<g transform="rotate(90 ${x} ${y})">${svg}</g>`;
  const xm = (x, y) => L(x - 4, y - 4, x + 4, y + 4, 'vl') + L(x - 4, y + 4, x + 4, y - 4, 'vl');
  // input pairs (true line, complement line through an inverter) for A, B, C, ending at y = bottom
  const LIT = { A: 50, "A'": 66, B: 110, "B'": 126, C: 170, "C'": 186 };
  function inputs(bottom) {
    let s = '';
    [['A', 50], ['B', 110], ['C', 170]].forEach(([n, x]) => {
      s += term(x, 14, n) + wire(x, 17, x, bottom) + nd(x, 28) + wire(x, 28, x + 16, 28, x + 16, 34) + invDown(x + 16, 34) + wire(x + 16, 55, x + 16, bottom);
    });
    return s;
  }
  // a product row: crosses at the literals, then an AND gate with one wide input whose output runs right from x = 275
  const andS = (x, y) => P(`M${x + 10},${y - 8}L${x + 20},${y - 8}A8,8 0 0 1 ${x + 20},${y + 8}L${x + 10},${y + 8}Z`, 'sp') + L(x + 28, y, x + 60, y, 'vl');
  const product = (y, lits) => wire(40, y, 225, y) + lits.map((l) => xm(LIT[l], y)).join('') + andS(215, y);
  window.SITE_FIGS = Object.assign(window.SITE_FIGS || {}, {
    // 2:4 디코더: 활성 신호 G와 선택 S1 S0의 민텀
    g10Dec24() {
      let s = '';
      [['G', 100], ['S_1', 130], ['S_0', 180]].forEach(([n, x]) => { s += wire(x, 30, x, 280) + circ(x, 283, 3, 'sp') + T(x, 302, n); });
      [130, 180].forEach((x) => { s += nd(x, 262) + wire(x, 262, x + 20, 262, x + 20, 255) + invUp(x + 20, 255) + wire(x + 20, 234, x + 20, 30); });
      [['G', 100], ['S_1', 130], ["S_{1}'", 150], ['S_0', 180], ["S_{0}'", 200]].forEach(([n, x]) => { s += T(x, 22, n, { s: 10 }); });
      const rows = [[50, [100, 150, 200], "O_0 = G·S_{1}'·S_{0}'"], [100, [100, 150, 180], "O_1 = G·S_{1}'·S_{0}"], [150, [100, 130, 200], "O_2 = G·S_{1}·S_{0}'"], [200, [100, 130, 180], 'O_3 = G·S_{1}·S_{0}']];
      rows.forEach(([y, xs, eq], k) => {
        xs.forEach((x, i) => { const yy = y + (i - 1) * 14; s += nd(x, yy) + wire(x, yy, 260, yy); });
        s += gate('AND', 260, y, { n: 3 }) + wire(320, y, 335, y) + term(335, y, 'O_' + k, 'start') + T(390, y + 4, eq, { a: 'start' });
      });
      return fig(560, 312, '활성 입력이 있는 2대4 디코더의 게이트 구현',
        s, '2:4 디코더. 출력 $O_k$는 $G=1$일 때 선택 입력 $S_1S_0$이 $k$를 나타내면 1이 됩니다. 곧 출력 하나가 민텀 하나입니다.');
    },
    // 4:16 디코더와 OR 게이트로 만든 세 함수
    g10DecF() {
      const pins = Array.from({ length: 16 }, (_, i) => ['r', 20 + 20 * i, String(i)]);
      let s = box(60, 15, 60, 340, '', [...pins, ['l', 170, '', 'EN'], ['b', 12, '', 'A'], ['b', 24, '', 'B'], ['b', 36, '', 'C'], ['b', 48, '', 'D']]);
      s += T(82, 185, '4:16', { c: 'em' }) + T(82, 201, 'DEC', { c: 'em' });
      s += wire(130, 95, 300, 95) + wire(130, 135, 270, 135, 270, 109, 300, 109);
      s += wire(130, 335, 300, 335) + nd(230, 335) + wire(230, 335, 230, 81, 300, 81) + nd(230, 251) + wire(230, 251, 300, 251);
      s += wire(130, 275, 260, 275, 260, 265, 300, 265) + wire(130, 315, 275, 315, 275, 279, 300, 279);
      s += gate('OR', 300, 95, { n: 3 }) + gate('OR', 300, 265, { n: 3 }) + gate('NOT', 300, 335);
      s += term(372, 95, 'F_1', 'start') + wire(360, 95, 372, 95) + term(372, 265, 'F_2', 'start') + wire(360, 265, 372, 265) + term(372, 335, 'F_3', 'start') + wire(360, 335, 372, 335);
      s += T(410, 99, '= m_3 + m_5 + m_{15}', { a: 'start', s: 11 }) + T(410, 269, '= m_{12} + m_{14} + m_{15}', { a: 'start', s: 11 }) + T(410, 339, "= m_{15}'", { a: 'start', s: 11 });
      return fig(560, 388, '4대16 디코더 출력에 OR 게이트를 달아 만든 세 함수',
        s, '디코더 출력은 $A,B,C,D$의 민텀 $m_0,\\dots,m_{15}$입니다. 필요한 민텀을 OR로 모으면 어떤 함수든 됩니다. $m_{15}$는 세 함수가 함께 씁니다.');
    },
    // PLA: AND 평면과 OR 평면을 모두 프로그램하고, 곱항을 여러 출력이 나눠 씁니다
    g10Pla() {
      const terms = [['AB', ['A', 'B']], ["B'C", ["B'", 'C']], ["AC'", ['A', "C'"]], ["B'C'", ["B'", "C'"]], ['A', ['A']]];
      const outs = [[3, 4], [2, 0], [3, 0], [1, 4]], cols = [320, 370, 420, 470];
      let s = inputs(232);
      terms.forEach(([nm, lits], i) => { const y = 85 + 30 * i; s += product(y, lits) + wire(275, y, 500, y) + T(506, y + 4, nm, { a: 'start', s: 11 }); });
      cols.forEach((x, j) => {
        s += wire(x, 70, x, 245) + rot(gate('OR', x, 245, { n: 1 }), x, 245) + T(x, 320, 'F_' + j);
        outs[j].forEach((t) => { s += xm(x, 85 + 30 * t); });
      });
      s += T(128, 250, 'AND 평면', { c: 'em' }) + T(395, 60, 'OR 평면', { c: 'em' });
      return fig(560, 330, '입력 세 개, 곱항 다섯 개, 출력 네 개인 PLA',
        s, 'PLA로 만든 $F_0=A+B\'C\'$, $F_1=AC\'+AB$, $F_2=B\'C\'+AB$, $F_3=B\'C+A$. ×는 프로그램한 연결입니다. 곱항 $AB$, $B\'C\'$, $A$는 두 출력이 함께 씁니다.');
    },
    // PAL: AND 평면만 프로그램하고 OR 게이트마다 정해진 곱항 두 개
    g10Pal() {
      const rows = [['A', ['A']], ["B'C'", ["B'", "C'"]], ["AC'", ['A', "C'"]], ['AB', ['A', 'B']], ["B'C'", ["B'", "C'"]], ['AB', ['A', 'B']], ["B'C", ["B'", 'C']], ['A', ['A']]];
      const cols = [320, 370, 420, 470];
      let s = inputs(252);
      rows.forEach(([nm, lits], i) => {
        const y = 75 + 22 * i, x = cols[i >> 1];
        s += product(y, lits) + wire(275, y, x, y) + nd(x, y) + T(280, y - 4, nm, { a: 'start', s: 9 });
      });
      cols.forEach((x, j) => { s += wire(x, 75 + 44 * j, x, 265) + rot(gate('OR', x, 265, { n: 1 }), x, 265) + T(x, 340, 'F_' + j); });
      s += T(128, 270, 'AND 평면 (프로그램)', { c: 'em' }) + T(500, 160, 'OR 연결 고정', { a: 'middle', c: 'em', s: 11 });
      return fig(560, 350, '곱항이 출력마다 두 개씩 고정된 PAL',
        s, '같은 네 함수를 PAL로. OR 게이트마다 쓸 수 있는 곱항 두 개가 정해져 있어(●) 공유가 안 되므로 $AB$, $B\'C\'$, $A$를 두 번씩 만듭니다. 대신 OR 평면에 프로그램 소자가 없어 빠르고 작습니다.');
    },
  });
})();
