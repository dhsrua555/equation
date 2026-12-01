/* 논리 설계 04 — 본문 그림 (도구: core/figkit.js) */
(function () {
  const { fig, wire, nd, gate, T, L, A, C: circ } = window.FK;
  window.SITE_FIGS = Object.assign(window.SITE_FIGS || {}, {
    g04Impl() {
      // two-level Z1 = ABC' + A'C + B'C
      let s = gate('AND', 50, 28, { n: 3, sp: 13, ins: ['A', 'B', 'C′'] }) + gate('AND', 50, 72, { sp: 13, ins: ['A′', 'C'] }) + gate('AND', 50, 112, { sp: 13, ins: ['B′', 'C'] });
      s += gate('OR', 140, 72, { n: 3, sp: 14 }) + wire(110, 28, 125, 28, 125, 58, 140, 58) + wire(110, 72, 140, 72) + wire(110, 112, 125, 112, 125, 86, 140, 86);
      s += T(206, 76, 'Z_1', { a: 'start' }) + T(260, 64, 'Z_1 = ABC′ + A′C + B′C', { a: 'start', c: 'em' }) + T(260, 86, '2단: 게이트 4개, 입력 10개', { a: 'start' });
      // multi-level Z2 = TC' + T'C, T = AB
      s += gate('AND', 40, 200, { ins: ['A', 'B'] }) + T(104, 194, 'T', { a: 'start', s: 11 });
      s += wire(100, 200, 115, 200, 115, 183, 200, 183) + nd(115, 200) + wire(115, 200, 115, 235, 125, 235) + gate('NOT', 125, 235);
      s += gate('AND', 200, 190, { ins: [null, 'C′'] }) + wire(185, 235, 200, 235) + gate('AND', 200, 242, { ins: [null, 'C'] }) + T(188, 230, 'T′', { s: 11 });
      s += gate('OR', 290, 216) + wire(260, 190, 275, 190, 275, 209, 290, 209) + wire(260, 242, 275, 242, 275, 223, 290, 223);
      s += T(354, 220, 'Z_2', { a: 'start' }) + T(390, 208, '다단: 단순한 게이트,', { a: 'start' }) + T(390, 228, '경로가 김 (4단)', { a: 'start' });
      // XOR Z3 = (AB) xor C
      s += gate('AND', 40, 295, { ins: ['A', 'B'] }) + wire(100, 295, 130, 295) + gate('XOR', 130, 302, { ins: [null, 'C'] });
      s += T(194, 306, 'Z_3', { a: 'start' }) + T(260, 296, 'Z_3 = (AB) ⊕ C', { a: 'start', c: 'em' }) + T(260, 318, '게이트 수 최소, XOR가 느려 지연은 최악', { a: 'start' });
      s += L(20, 145, 540, 145, 'dm ds') + L(20, 268, 540, 268, 'dm ds');
      return fig(560, 335, '같은 함수 Z의 세 가지 구현: 위는 AND 세 개와 OR 하나의 2단 회로, 가운데는 T=AB를 거치는 다단 회로, 아래는 AND와 XOR 회로',
        s, '같은 진리표의 세 회로(강의 슬라이드 3). 2단 회로는 빠르고, 다단 회로는 단순한 게이트를 쓰지만 경로가 길며, XOR 회로는 가장 작지만 XOR 게이트가 느립니다.');
    },
    g04SopPos() {
      let s = gate('AND', 50, 45, { ins: ['A', 'B'] }) + wire(110, 45, 140, 45) + gate('OR', 140, 52, { ins: [null, 'C'] }) + T(204, 56, 'F_2', { a: 'start' });
      s += T(120, 110, 'AND–OR (SOP)', { c: 'em' }) + T(120, 128, 'F_2 = AB + C', {});
      s += gate('OR', 310, 30, { ins: ['A', 'C'] }) + gate('OR', 310, 78, { ins: ['B', 'C'] });
      s += wire(370, 30, 390, 30, 390, 47, 410, 47) + wire(370, 78, 390, 78, 390, 61, 410, 61) + gate('AND', 410, 54) + T(474, 58, 'F_4', { a: 'start' });
      s += T(400, 110, 'OR–AND (POS)', { c: 'em' }) + T(400, 128, 'F_4 = (A + C)(B + C)', {});
      return fig(560, 140, '최소 SOP AB+C를 AND 다음 OR로, 최소 POS (A+C)(B+C)를 OR 두 개 다음 AND로 구현한 두 회로',
        s, '같은 함수의 최소 SOP(왼쪽)와 최소 POS(오른쪽). 둘 다 2단이고, 게이트 입력은 4개와 6개입니다.');
    },
    g04Cube() {
      const P = (a, b, c) => [150 + 150 * c + 80 * a, 205 - 120 * b - 60 * a];
      const on = new Set([0, 1, 5, 7]);
      let s = '';
      for (let i = 0; i < 8; i++) for (let k = 0; k < 3; k++) {
        const j = i ^ (1 << k);
        if (j > i) { const p = P(i >> 2 & 1, i >> 1 & 1, i & 1), q = P(j >> 2 & 1, j >> 1 & 1, j & 1); s += L(p[0], p[1], q[0], q[1], 'dm'); }
      }
      const edge = (i, j, cls) => { const p = P(i >> 2 & 1, i >> 1 & 1, i & 1), q = P(j >> 2 & 1, j >> 1 & 1, j & 1); return L(p[0], p[1], q[0], q[1], cls); };
      s += edge(0, 1, 'ld') + edge(5, 7, 'ld') + edge(1, 5, 'rx ds');
      for (let i = 0; i < 8; i++) {
        const [x, y] = P(i >> 2 & 1, i >> 1 & 1, i & 1), code = (i >> 2 & 1) + '' + (i >> 1 & 1) + (i & 1);
        s += on.has(i) ? circ(x, y, 5.5, 'vlh') : circ(x, y, 5, 'sp');
        const right = (i & 1) === 1, low = right && !(i & 4);
        s += T(right ? x + 9 : x - 9, y + (low ? 16 : 4), code + ' (m_' + i + ')', { a: right ? 'start' : 'end', s: 11 });
      }
      s += A(30, 260, 60, 260, 'dm', 7) + T(64, 264, 'C', { a: 'start', s: 11 }) + A(30, 260, 30, 230, 'dm', 7) + T(30, 224, 'B', { s: 11 }) + A(30, 260, 52, 243, 'dm', 7) + T(56, 242, 'A', { a: 'start', s: 11 });
      s += T(440, 200, 'A′B′ = m_0 + m_1 (필수)', { a: 'start', c: 'lb' }) + T(440, 222, 'AC = m_5 + m_7 (필수)', { a: 'start', c: 'lb' }) + T(440, 244, 'B′C = m_1 + m_5', { a: 'start', c: 'rl' });
      return fig(560, 280, '3차원 큐브의 여덟 꼭짓점 중 m0, m1, m5, m7이 채워져 있고, 주항 A′B′과 AC는 실선 모서리, B′C는 점선 모서리로 표시',
        s, '$F=\\sum m(0,1,5,7)$을 3차원 큐브에 그린 것. 채운 점이 온셋이고, 이웃한 두 1을 잇는 모서리가 리터럴 2개짜리 임플리컨트입니다. 실선 두 개(필수 주항)만으로 네 점이 모두 덮이므로 점선 $B\'C$는 필요 없습니다.');
    },
    g04Multi() {
      const prods = [['A', 'D', 'F'], ['A', 'E', 'F'], ['B', 'D', 'F'], ['B', 'E', 'F'], ['C', 'D', 'F'], ['C', 'E', 'F']];
      const vx = [130, 122, 114, 114, 122, 130];
      let s = '';
      prods.forEach((p, i) => {
        const y = 22 + 30 * i, yi = 63 + 14 * i;
        s += gate('AND', 40, y, { n: 3, sp: 8 }) + T(34, y + 4, p.join(' '), { a: 'end', s: 10 });
        s += wire(100, y, vx[i], y, vx[i], yi, 150, yi);
      });
      s += gate('OR', 150, 105, { n: 7, sp: 14, ins: [null, null, null, null, null, null, 'G'] }) + T(214, 109, 'Z', { a: 'start' });
      s += gate('OR', 290, 45, { n: 3, sp: 14, ins: ['A', 'B', 'C'] }) + gate('OR', 290, 115, { ins: ['D', 'E'] });
      s += wire(350, 45, 365, 45, 365, 71, 380, 71) + wire(350, 115, 365, 115, 365, 99, 380, 99) + gate('AND', 380, 85, { n: 3, sp: 14, ins: [null, 'F', null] });
      s += wire(440, 85, 460, 85) + gate('OR', 460, 92, { ins: [null, 'G'] }) + T(524, 96, 'Z', { a: 'start' });
      s += T(120, 212, '2단: AND3 6개 + OR7 (리터럴 19)', { c: 'em' }) + T(410, 212, '다단: 3단, 리터럴 7', { c: 'em' });
      s += L(250, 10, 250, 196, 'dm ds');
      return fig(560, 225, '왼쪽은 3입력 AND 여섯 개와 7입력 OR 하나로 된 2단 회로, 오른쪽은 (A+B+C)(D+E)F+G를 구현한 3단 회로',
        s, '같은 함수 $Z$의 2단 구현(왼쪽, 각 AND 왼쪽의 글자가 그 입력)과 다단 구현(오른쪽). 다단 회로는 게이트 입력이 25개에서 10개로 줄지만 한 단이 늘어납니다.');
    },
  });
})();
