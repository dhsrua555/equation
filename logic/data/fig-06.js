/* 논리 설계 06 — 퀸-매클러스키 방법 그림 (도구: core/figkit.js, 카르노 맵은 fig-05.js의 LG05.kmap) */
(function () {
  const { fig, T, L, C: circ, R: rect, P } = window.FK;
  const km = (...a) => window.LG05.kmap(...a);
  window.SITE_FIGS = Object.assign(window.SITE_FIGS || {}, {
    g06Cube() {
      const p = (a, b, c) => [70 + 150 * a + 60 * b, 230 - 60 * b - 110 * c];
      const V = [];
      for (let m = 0; m < 8; m++) V.push([(m >> 2) & 1, (m >> 1) & 1, m & 1]);
      let s = '';
      // the A' face (0--), lightly filled, drawn first
      const face = [[0, 0, 0], [0, 1, 0], [0, 1, 1], [0, 0, 1]].map((v) => p(...v));
      s += P(`M${face.map((q) => q.join(',')).join('L')}Z`, 'rg');
      for (let i = 0; i < 8; i++) for (let j = i + 1; j < 8; j++) {
        const d = i ^ j;
        if (d && !(d & (d - 1))) {
          const [x1, y1] = p(...V[i]), [x2, y2] = p(...V[j]);
          const onFace = !(i & 4) && !(j & 4), hot = (i === 5 && j === 7);
          s += L(x1, y1, x2, y2, hot ? 'ld' : onFace ? 'rx' : 'vl');
        }
      }
      V.forEach((v, m) => {
        const [x, y] = p(...v);
        s += circ(x, y, 3.5, 'jt');
        const dx = v[0] ? 8 : -8;
        s += T(x + dx, y + (v[2] ? -6 : 16), v.join(''), { a: v[0] ? 'start' : 'end', s: 11 });
      });
      s += T(288, 108, '1-1 = AC', { a: 'start', c: 'lb' }) + T(8, 170, "0-- = A'", { a: 'start', c: 'rl' });
      s += T(150, 262, 'A →', { s: 11 }) + T(40, 60, 'C ↑', { s: 11 }) + T(262, 214, 'B ↗', { a: 'start', s: 11 });
      // combining columns on the right
      const X1 = 380, X2 = 455, X3 = 525;
      s += T(X1, 34, '열 I', { c: 'em' }) + T(X2, 34, '열 II', { c: 'em' }) + T(X3, 34, '열 III', { c: 'em' });
      const ys = [70, 105, 165, 200];
      ['000', '001', '010', '011'].forEach((t, i) => { s += T(X1, ys[i] + 4, t); });
      s += T(X2, 92, '00-') + T(X2, 187, '01-') + T(X3, 140, '0--', { c: 'rl' });
      s += L(X1 + 18, 70, X2 - 18, 86, 'dm') + L(X1 + 18, 105, X2 - 18, 90, 'dm') + L(X1 + 18, 165, X2 - 18, 181, 'dm') + L(X1 + 18, 200, X2 - 18, 185, 'dm');
      s += L(X2 + 18, 88, X3 - 16, 133, 'dm') + L(X2 + 18, 183, X3 - 16, 138, 'dm');
      s += T(455, 240, '한 비트만 다른 두 큐브 → 그 비트를 -로', { s: 11 });
      return fig(560, 270, '3차원 큐브 위의 민텀과 임플리컨트, 그리고 퀸-매클러스키의 결합 열',
        s, '꼭짓점은 민텀($ABC$), 모서리는 한 비트만 다른 두 민텀입니다. 모서리 하나가 2칸 임플리컨트(황토색 1-1, 곧 $AC$), 면 하나가 4칸 임플리컨트(청록색 0--, 곧 $A\'$)입니다. 오른쪽은 같은 면을 QM 표로 만드는 과정입니다. 이웃한 꼭짓점을 둘씩 합쳐 모서리(00-, 01-)를 만들고, 평행한 두 모서리를 합쳐 면을 만듭니다.');
    },
    g06Map() {
      const on = [4, 5, 6, 8, 9, 10, 13], dc = [0, 7, 15];
      return fig(560, 200, 'F = Σm(4,5,6,8,9,10,13) + d(0,7,15)의 주항 일곱 개와 최소 커버',
        km(90, 52, { n: 4, on, dc, title: '(a) 주항 일곱 개', groups: [
          { m: [4, 5, 6, 7], i: 3 }, { m: [8, 10], i: 3 }, { m: [9, 13], c: 'rx', i: 5 },
          { m: [5, 7, 13, 15], c: 'dm ds', i: 9 }, { m: [8, 9], c: 'dm ds', i: 8 }, { m: [0, 4], c: 'dm ds', i: 6 }, { m: [0, 8], c: 'dm ds', i: 10 }] }) +
        km(360, 52, { n: 4, on, dc, title: '(b) 최소 커버', groups: [{ m: [4, 5, 6, 7] }, { m: [8, 10] }, { m: [9, 13], c: 'rx' }] }),
        '(a) 황토색은 필수 주항 01--($A\'B$)와 10-0($AB\'D\'$), 청록색은 남은 $m_9,m_{13}$을 덮는 1-01($AC\'D$), 점선은 나머지 주항 -1-1, 100-, 0-00, -000입니다. (b) $F=A\'B+AB\'D\'+AC\'D$. 무관항 $m_7$은 1로, $m_0$과 $m_{15}$는 0으로 쓰인 셈입니다.');
    },
    g06Chart() {
      const cols = [4, 5, 6, 8, 9, 10, 13];
      const rows = [['0-00', [0, 4]], ['-000', [0, 8]], ['100-', [8, 9]], ['10-0', [8, 10]], ['1-01', [9, 13]], ['01--', [4, 5, 6, 7]], ['-1-1', [5, 7, 13, 15]]];
      const X = (j) => 205 + 46 * j, Y = (i) => 62 + 27 * i;
      let s = '';
      cols.forEach((m, j) => { s += T(X(j), 38, String(m), { c: 'em' }) + L(X(j), 46, X(j), Y(6) + 14, 'dm ds'); });
      s += L(160, 46, 160, Y(6) + 14, 'vl') + L(160, 46, X(6) + 24, 46, 'vl');
      const ess = [3, 5], pick = 4;
      rows.forEach(([cube, ms], i) => {
        const hot = ess.includes(i), chosen = i === pick;
        if (hot || chosen) s += L(160, Y(i), X(6) + 24, Y(i), hot ? 'ld' : 'rx') + rect(52, Y(i) - 12, 102, 20, hot ? 'ld' : 'rx');
        s += T(150, Y(i) + 4, `${ms.join(',')} (${cube})`, { a: 'end', s: 11 });
        cols.forEach((m, j) => {
          if (!ms.includes(m)) return;
          const only = rows.filter((r) => r[1].includes(m)).length === 1;
          s += T(X(j), Y(i) + 5, 'X', { c: 'em', s: 13 });
          if (only) s += circ(X(j), Y(i), 10, 'rx');
        });
      });
      s += T(X(3) - 23, Y(6) + 34, '열의 X가 하나뿐 → 그 행은 필수 주항', { s: 11 });
      return fig(560, 280, '주항표: 행은 주항, 열은 온셋 민텀, 필수 주항과 선택된 주항 표시',
        s, '행은 주항, 열은 덮어야 할 민텀(무관항 0, 7, 15는 열이 없습니다)입니다. 열 6과 열 10에는 X가 하나뿐이라(원) 01--과 10-0이 필수 주항입니다(황토색 줄). 이 둘이 덮은 열 4, 5, 6, 8, 10을 지우면 9와 13만 남고, 둘을 함께 덮는 1-01(청록색)을 고릅니다.');
    },
    g06Espresso() {
      const on = [0, 1, 2, 4, 5, 6, 9, 10, 11, 13, 14, 15], o = { n: 4, on, s: 26, br: false };
      return fig(560, 190, '에스프레소의 REDUCE, EXPAND, IRREDUNDANT 단계',
        km(56, 58, { ...o, title: '(a) 처음 커버', groups: [{ m: [0, 1, 4, 5], i: 3 }, { m: [1, 5, 9, 13], c: 'rx', i: 6 }, { m: [10, 11, 14, 15], i: 3 }, { m: [2, 6, 10, 14], c: 'rx', i: 6 }] }) +
        km(242, 58, { ...o, title: '(b) REDUCE', groups: [{ m: [0, 1, 4, 5], i: 3 }, { m: [9, 13], c: 'rx', i: 6 }, { m: [10, 11, 14, 15], i: 3 }, { m: [2, 6], c: 'rx', i: 6 }] }) +
        km(428, 58, { ...o, title: '(c) EXPAND 뒤', groups: [{ m: [0, 1, 4, 5], i: 3 }, { m: [9, 11, 13, 15], c: 'rx', i: 5 }, { m: [10, 11, 14, 15], c: 'dm ds', i: 8 }, { m: [2, 6, 10, 14], c: 'rx', i: 4 }] }),
        '(a) $A\'C\'+C\'D+AC+CD\'$는 모두 주항이고 어느 하나도 뺄 수 없지만(irredundant) 최소는 아닙니다. (b) 다른 항이 이미 덮은 칸을 내주며 $C\'D\to AC\'D$, $CD\'\to A\'CD\'$로 줄입니다. (c) $AC\'D$를 다른 방향으로 키우면 $AD$가 되고, 그러면 $AC$(점선)의 칸이 모두 다른 항에 덮여 빠집니다: $F=A\'C\'+AD+CD\'$.');
    },
  });
})();
