/* 논리 설계 05 — 카르노 맵 그림 (도구: core/figkit.js). 카르노 맵을 그리는 kmap()은 fig-06.js도 씁니다(window.LG05). */
(function () {
  const { fig, T, L, R: rect, f1 } = window.FK;
  const GRAY = [0, 1, 3, 2];
  const CODES = { 1: ['0', '1'], 2: ['00', '01', '11', '10'] };
  // rounded rectangle [x0,y0,x1,y1]; open sides (o.l, o.r, o.t, o.b) run e px past the edge with no corner (wrap-around groups)
  function grp(x0, y0, x1, y1, op, c, r = 8, e = 9) {
    const P = [[x0, y0], [x1, y0], [x1, y1], [x0, y1]]; // TL TR BR BL, sides: 0 top, 1 right, 2 bottom, 3 left
    const open = [op.t, op.r, op.b, op.l].map(Boolean);
    const dir = [[1, 0], [0, 1], [-1, 0], [0, -1]];
    if (!open.some(Boolean)) return `<rect class="${c}" x="${f1(x0)}" y="${f1(y0)}" width="${f1(x1 - x0)}" height="${f1(y1 - y0)}" rx="${r}"/>`;
    const k0 = (open.lastIndexOf(true) + 1) % 4; // first closed side after an open one
    let d = '';
    for (let q = 0; q < 4; q++) {
      const s = (k0 + q) % 4;
      if (open[s]) break;
      const a = P[s], b = P[(s + 1) % 4], [dx, dy] = dir[s];
      if (q === 0) { const st = open[(s + 3) % 4] ? [a[0] - dx * e, a[1] - dy * e] : [a[0] + dx * r, a[1] + dy * r]; d += `M${f1(st[0])},${f1(st[1])}`; }
      if (open[(s + 1) % 4]) d += `L${f1(b[0] + dx * e)},${f1(b[1] + dy * e)}`;
      else { const [nx, ny] = dir[(s + 1) % 4]; d += `L${f1(b[0] - dx * r)},${f1(b[1] - dy * r)}Q${f1(b[0])},${f1(b[1])} ${f1(b[0] + nx * r)},${f1(b[1] + ny * r)}`; }
    }
    return `<path class="${c}" d="${d}"/>`;
  }
  // contiguous runs of grid indices along one axis of size N, wrap-around split into two runs
  function runs(set, N) {
    const v = [...new Set(set)].sort((a, b) => a - b);
    if (v[v.length - 1] - v[0] + 1 === v.length) return [{ a: v[0], b: v[v.length - 1] }];
    const out = []; let s = v[0];
    for (let i = 1; i <= v.length; i++) if (i === v.length || v[i] !== v[i - 1] + 1) { out.push({ a: s, b: v[i - 1] }); s = v[i]; }
    out.forEach((q) => { q.lo = q.a === 0; q.hi = q.b === N - 1; });
    return out;
  }
  // Karnaugh map with its grid's top-left at (x, y). o.n: 2|3|4 variables (columns A / AB, rows B / C / CD, Gray order),
  // o.on, o.dc: minterm lists (other cells 0 unless o.blank), o.s: cell size, o.v: [column vars, row vars], o.num: small cell numbers,
  // o.br: A,B,C,D brackets (default on), o.title, o.hl: cells to shade, o.groups: [{m: [minterms], c: 'ld'|'rx'|'dm ds', i: inset}]
  function kmap(x, y, o) {
    const n = o.n, s = o.s || 30, nc = n === 2 ? 2 : 4, nr = n === 4 ? 4 : 2, rb = n === 4 ? 2 : 1;
    const v = o.v || { 2: ['A', 'B'], 3: ['AB', 'C'], 4: ['AB', 'CD'] }[n];
    const col = (j) => (nc === 4 ? GRAY[j] : j), row = (i) => (nr === 4 ? GRAY[i] : i);
    const at = (i, j) => (col(j) << rb) | row(i);
    const pos = {};
    for (let i = 0; i < nr; i++) for (let j = 0; j < nc; j++) pos[at(i, j)] = [i, j];
    const on = new Set(o.on || []), dc = new Set(o.dc || []);
    let str = '';
    (o.hl || []).forEach((m) => { const [i, j] = pos[m]; str += rect(x + j * s, y + i * s, s, s, 'fl2'); });
    for (let i = 0; i <= nr; i++) str += L(x, y + i * s, x + nc * s, y + i * s, i % nr ? 'dm' : 'vl');
    for (let j = 0; j <= nc; j++) str += L(x + j * s, y, x + j * s, y + nr * s, j % nc ? 'dm' : 'vl');
    for (let i = 0; i < nr; i++) for (let j = 0; j < nc; j++) {
      const m = at(i, j), cx = x + (j + 0.5) * s, cy = y + (i + 0.5) * s + 4;
      const val = on.has(m) ? '1' : dc.has(m) ? 'X' : o.blank ? '' : '0';
      if (val) str += T(cx, cy + (o.num ? 3 : 0), val, val === '1' ? { c: 'em' } : {});
      if (o.num) str += T(x + j * s + 3, y + i * s + 10, String(m), { a: 'start', s: 8 });
    }
    // headers: diagonal with the column / row variable names, Gray codes
    str += L(x - 24, y - 24, x, y, 'dm') + T(x - 6, y - 18, v[0], { a: 'start', s: 11 }) + T(x - 20, y - 2, v[1], { a: 'middle', s: 11 });
    for (let j = 0; j < nc; j++) str += T(x + (j + 0.5) * s, y - 5, CODES[nc === 4 ? 2 : 1][j], { s: 10 });
    for (let i = 0; i < nr; i++) str += T(x - 4, y + (i + 0.5) * s + 4, CODES[nr === 4 ? 2 : 1][i], { a: 'end', s: 10 });
    if (o.br !== false) {
      const W = nc * s, H = nr * s;
      const hb = (x0, x1, yy, t, up) => L(x0 + 2, yy, x1 - 2, yy, 'dm') + L(x0 + 2, yy, x0 + 2, yy + (up ? 4 : -4), 'dm') + L(x1 - 2, yy, x1 - 2, yy + (up ? 4 : -4), 'dm') + T((x0 + x1) / 2, up ? yy - 3 : yy + 12, t, { s: 11, c: 'it' });
      const vb = (y0, y1, xx, t, left) => L(xx, y0 + 2, xx, y1 - 2, 'dm') + L(xx, y0 + 2, xx + (left ? 4 : -4), y0 + 2, 'dm') + L(xx, y1 - 2, xx + (left ? 4 : -4), y1 - 2, 'dm') + T(left ? xx - 4 : xx + 4, (y0 + y1) / 2 + 4, t, { a: left ? 'end' : 'start', s: 11, c: 'it' });
      const ln = v[0].split(''), rn = v[1].split('');
      if (nc === 2) str += hb(x + s, x + 2 * s, y - 17, ln[0], true);
      else str += hb(x + 2 * s, x + 4 * s, y - 17, ln[0], true) + hb(x + s, x + 3 * s, y + H + 5, ln[1], false);
      if (nr === 2) str += vb(y + s, y + 2 * s, x - 22, rn[0], true);
      else str += vb(y + 2 * s, y + 4 * s, x - 26, rn[0], true) + vb(y + s, y + 3 * s, x + W + 6, rn[1], false);
    }
    (o.groups || []).forEach((g) => {
      const ps = g.m.map((m) => pos[m]), ins = g.i != null ? g.i : 4;
      runs(ps.map((p) => p[1]), nc).forEach((cr) => runs(ps.map((p) => p[0]), nr).forEach((rr) => {
        str += grp(x + cr.a * s + ins, y + rr.a * s + ins, x + (cr.b + 1) * s - ins, y + (rr.b + 1) * s - ins,
          { l: cr.lo, r: cr.hi, t: rr.lo, b: rr.hi }, g.c || 'ld');
      }));
    });
    if (o.title) str += T(x + (nc * s) / 2, y - (o.br === false ? 30 : 34), o.title, { c: 'em' });
    return str;
  }
  // five-variable map: two 4-variable maps (A = 0 left, A = 1 right), columns BC and rows DE; groups give minterms 0..31
  function kmap5(x, y, gap, o) {
    const lo = (ms) => ms.filter((m) => m < 16), hi = (ms) => ms.filter((m) => m >= 16).map((m) => m - 16);
    const part = (f, t) => ({ n: 4, s: o.s, v: ['BC', 'DE'], on: f(o.on || []), dc: f(o.dc || []), title: t, br: false,
      groups: (o.groups || []).map((g) => ({ ...g, m: f(g.m) })).filter((g) => g.m.length) });
    return kmap(x, y, part(lo, 'A = 0')) + kmap(x + 4 * (o.s || 30) + gap, y, part(hi, 'A = 1'));
  }
  window.LG05 = { kmap, kmap5 };

  window.SITE_FIGS = Object.assign(window.SITE_FIGS || {}, {
    g05Layout() {
      return fig(560, 200, '2, 3, 4변수 카르노 맵의 칸 배치와 칸 번호',
        kmap(60, 70, { n: 2, num: true, blank: true, s: 34, title: '2변수' }) +
        kmap(190, 70, { n: 3, num: true, blank: true, s: 34, title: '3변수' }) +
        kmap(380, 52, { n: 4, num: true, blank: true, s: 30 }) + T(440, 22, '4변수', { c: 'em' }),
        '칸 안의 작은 수가 민텀 번호입니다. 열과 행의 머리글은 $00,01,11,10$의 **그레이 코드** 순서라서 옆 칸끼리는 변수 하나만 다릅니다. 괄호는 그 변수가 1인 열·행입니다. 4변수 맵에서 $13=1101_2$는 $AB=11$ 열, $CD=01$ 행에 있고 $ABC\'D$입니다.');
    },
    g05Three() {
      return fig(560, 170, '3변수 카르노 맵 세 개: 전가산기 자리올림, f = Σm(0,4,5,7)의 1 묶기, 같은 함수의 0 묶기',
        kmap(52, 70, { n: 3, on: [3, 5, 6, 7], title: '(a) 자리올림 C_out', groups: [{ m: [6, 7], i: 3 }, { m: [3, 7], i: 6, c: 'rx' }, { m: [5, 7], i: 9 }] }) +
        kmap(237, 70, { n: 3, on: [0, 4, 5, 7], title: '(b) f = Σm(0,4,5,7)', groups: [{ m: [5, 7] }, { m: [0, 4] }, { m: [4, 5], c: 'dm ds', i: 8 }] }) +
        kmap(422, 70, { n: 3, on: [0, 4, 5, 7], title: '(c) 0을 묶어 f\'', groups: [{ m: [2, 6], c: 'rx' }, { m: [1, 3], c: 'rx' }] }),
        '(a) 세 입력 중 둘 이상이 1이면 자리올림이 납니다. 세 묶음 $AB$, $BC$, $AC$가 모두 필요합니다($C$는 $C_{in}$). (b) 양 끝 열은 이웃이므로 $m_0,m_4$가 한 묶음 $B\'C\'$가 되어 $f=AC+B\'C\'$입니다. 점선 $AB\'$는 다른 두 묶음이 이미 덮은 칸뿐이라 넣으면 손해입니다. (c) 0을 묶으면 $f\'=BC\'+A\'C$이고, 드모르간으로 $f=(B\'+C)(A+C\')$가 됩니다.');
    },
    g05Bcd() {
      const dc = [10, 11, 12, 13, 14, 15], o = { n: 4, s: 26, br: false, dc };
      return fig(560, 330, 'BCD 1 증가 회로의 출력 W, X, Y, Z 카르노 맵',
        kmap(80, 50, { ...o, on: [7, 8], title: 'W = BCD + AD\'', groups: [{ m: [7, 15] }, { m: [8, 10, 12, 14], c: 'rx' }] }) +
        kmap(360, 50, { ...o, on: [3, 4, 5, 6], title: 'X = BD\' + BC\' + B\'CD', groups: [{ m: [4, 6, 12, 14], i: 2 }, { m: [4, 5, 12, 13], c: 'rx', i: 8 }, { m: [3, 11], i: 5 }] }) +
        kmap(80, 210, { ...o, on: [1, 2, 5, 6], title: 'Y = A\'C\'D + CD\'', groups: [{ m: [1, 5] }, { m: [2, 6, 10, 14], c: 'rx' }] }) +
        kmap(360, 210, { ...o, on: [0, 2, 4, 6, 8], title: 'Z = D\'', groups: [{ m: [0, 2, 4, 6, 8, 10, 12, 14] }] }),
        '입력 $ABCD$는 BCD 숫자 0–9이고 출력 $WXYZ$는 그 수에 1을 더한 값(9 다음은 0)입니다. 입력 10–15는 나오지 않으므로 X(무관항)이고, 묶음을 키우는 데에만 씁니다. $W$의 $AD\'$는 $m_8$ 하나를 덮으려고 X 세 칸을 빌려 4칸 묶음을 만든 것입니다.');
    },
    g05Primes() {
      const on = [1, 3, 4, 5, 10, 11, 12, 13, 14, 15];
      return fig(560, 200, 'F = Σm(1,3,4,5,10,11,12,13,14,15)의 주항 여섯 개와 최소 커버',
        kmap(90, 52, { n: 4, on, title: '(a) 주항 여섯 개', hl: [4, 10], groups: [
          { m: [4, 5, 12, 13], c: 'ld', i: 3 }, { m: [10, 11, 14, 15], c: 'ld', i: 3 }, { m: [12, 13, 14, 15], c: 'dm ds', i: 7 },
          { m: [1, 3], c: 'rx', i: 4 }, { m: [1, 5], c: 'dm ds', i: 8 }, { m: [3, 11], c: 'dm ds', i: 8 }] }) +
        kmap(360, 52, { n: 4, on, title: '(b) 최소 커버', groups: [{ m: [4, 5, 12, 13] }, { m: [10, 11, 14, 15] }, { m: [1, 3], c: 'rx' }] }),
        '(a) 황토색 $BC\'$와 $AC$는 음영 칸($m_4$, $m_{10}$)을 혼자 덮으므로 **필수 주항**입니다. 점선은 $AB$, $A\'C\'D$, $B\'CD$이고 청록색은 $A\'B\'D$입니다. (b) 필수 주항 둘이 덮지 못한 $m_1,m_3$을 한 번에 덮는 $A\'B\'D$를 더해 $F=BC\'+AC+A\'B\'D$가 됩니다.');
    },
    g05Ex23() {
      return fig(560, 200, '필수 주항만으로 끝나는 예와 중복 주항이 있는 예',
        kmap(90, 52, { n: 4, on: [1, 5, 6, 7, 11, 12, 13, 15], title: '(a) Σm(1,5,6,7,11,12,13,15)', groups: [
          { m: [12, 13] }, { m: [11, 15] }, { m: [6, 7] }, { m: [1, 5] }, { m: [5, 7, 13, 15], c: 'dm ds', i: 9 }] }) +
        kmap(360, 52, { n: 4, on: [2, 3, 5, 7, 10, 11, 13, 14, 15], title: '(b) Σm(2,3,5,7,10,11,13,14,15)', groups: [
          { m: [5, 7, 13, 15], i: 3 }, { m: [10, 11, 14, 15], i: 5 }, { m: [2, 3, 10, 11], i: 3 }, { m: [3, 7, 11, 15], c: 'dm ds', i: 9 }] }),
        '(a) 가운데의 큰 묶음 $BD$(점선)는 주항이지만 그 네 칸은 바깥 네 묶음 $ABC\'$, $ACD$, $A\'BC$, $A\'C\'D$가 모두 덮고, 그 넷은 각각 혼자 덮는 칸이 있어 필수입니다. 가장 큰 묶음이 꼭 들어가는 것은 아닙니다. (b) $CD$(점선)는 주항이지만 $BD$, $AC$, $B\'C$가 그 칸을 이미 덮어 **중복**입니다.');
    },
    g05Dc() {
      return fig(560, 190, 'F = Σm(1,3,5,7,9) + d(6,12,13)의 카르노 맵',
        kmap(220, 52, { n: 4, on: [1, 3, 5, 7, 9], dc: [6, 12, 13], groups: [{ m: [1, 3, 5, 7], i: 3 }, { m: [1, 5, 9, 13], c: 'rx', i: 6 }] }),
        '황토색 묶음 $A\'D$가 1 네 개를, 청록색 묶음 $C\'D$가 남은 $m_9$를 덮습니다. 무관항 $m_{13}$을 1로 쳐서 $B\'C\'D$(3리터럴) 대신 $C\'D$(2리터럴)를 얻었고, $m_6$, $m_{12}$는 쓸모가 없으니 0으로 둡니다: $F=A\'D+C\'D$.');
    },
    g05Pos() {
      const on = [0, 2, 3, 5, 6, 7, 8, 10, 11, 14, 15];
      return fig(560, 200, 'F = Σm(0,2,3,5,6,7,8,10,11,14,15)의 1 묶기와 0 묶기',
        kmap(90, 52, { n: 4, on, title: '(a) 1 묶기: SOP', groups: [{ m: [2, 3, 6, 7, 10, 11, 14, 15], i: 3 }, { m: [0, 2, 8, 10], c: 'rx', i: 5 }, { m: [5, 7], i: 6 }] }) +
        kmap(360, 52, { n: 4, on, title: '(b) 0 묶기: POS', groups: [{ m: [1, 9], c: 'rx', i: 4 }, { m: [4, 12], c: 'rx', i: 4 }, { m: [12, 13], c: 'rx', i: 7 }] }),
        '(a) $F=C+B\'D\'+A\'BD$ (6리터럴). 네 모서리가 한 묶음 $B\'D\'$입니다. (b) 0인 칸은 $m_1,m_4,m_9,m_{12},m_{13}$이고 $F\'=B\'C\'D+BC\'D\'+ABC\'$, 따라서 $F=(B+C+D\')(B\'+C+D)(A\'+B\'+C)$ (9리터럴). 이 함수는 SOP가 더 쌉니다.');
    },
    g05Five() {
      const on = [0, 4, 9, 11, 16, 20, 22, 23, 30, 31];
      return fig(560, 200, '5변수 카르노 맵: A = 0과 A = 1인 두 4변수 맵',
        kmap5(110, 60, 70, { on, groups: [{ m: [0, 4, 16, 20] }, { m: [9, 11], c: 'rx' }, { m: [22, 23, 30, 31], c: 'rx' }] }),
        '두 맵은 위로 겹쳐 놓았다고 생각합니다. 같은 자리의 칸($m_k$와 $m_{k+16}$)은 $A$만 다르므로 이웃입니다. 황토색 묶음은 두 맵에 걸친 4칸 $B\'D\'E\'$이고, 청록색은 한 맵 안의 묶음 $A\'BC\'E$, $ACD$입니다.');
    },
  });
})();
