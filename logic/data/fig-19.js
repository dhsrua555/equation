/* 논리 설계 19 — 수 체계 본문 그림 (도구: core/figkit.js) */
(function () {
  const { fig, T, L, A, P, R: rect, C: circ, f1 } = window.FK;
  const RAD = Math.PI / 180;
  // 4비트 수 바퀴: 비트 패턴 k(0..15)는 맨 위에서 시계 방향으로 (k + 0.5)·22.5°에 놓입니다
  const at = (cx, cy, r, k) => { const a = (k + 0.5) * 22.5 * RAD; return [cx + r * Math.sin(a), cy - r * Math.cos(a)]; };
  function wheel(cx, cy, r, val, o = {}) {
    let s = circ(cx, cy, r, 'ring vl');
    for (let k = 0; k < 16; k++) {
      const [xi, yi] = at(cx, cy, r - 17, k), [xo, yo] = at(cx, cy, r + 15, k);
      const [t1x, t1y] = at(cx, cy, r - 3, k), [t2x, t2y] = at(cx, cy, r + 3, k);
      s += L(t1x, t1y, t2x, t2y, 'vl');
      s += T(xi, yi + 3, k.toString(2).padStart(4, '0'), { s: 9 });
      const v = val(k);
      s += T(xo, yo + 4, v, { s: 11, c: (o.neg && /^[−-]/.test(v)) ? 'lb' : '' });
    }
    if (o.title) s += T(cx, cy + 4, o.title, { c: 'em' });
    return s;
  }
  const sgn = (v) => (v > 0 ? '+' + v : v < 0 ? '−' + -v : '0');
  // 바퀴 위의 호와 화살표: 패턴 k0에서 k1까지 (k1 > k0이면 시계 방향)
  function arc(cx, cy, r, k0, k1, cls) {
    const [x0, y0] = at(cx, cy, r, k0), [x1, y1] = at(cx, cy, r, k1);
    const sweep = k1 > k0 ? 1 : 0, big = Math.abs(k1 - k0) > 8 ? 1 : 0;
    const a1 = (k1 + 0.5) * 22.5 * RAD, dir = sweep ? 1 : -1;
    const tx = Math.cos(a1) * dir, ty = Math.sin(a1) * dir;
    return P(`M${f1(x0)},${f1(y0)}A${r},${r} 0 ${big} ${sweep} ${f1(x1)},${f1(y1)}`, cls) + A(x1 - tx * 10, y1 - ty * 10, x1, y1, cls, 8);
  }
  window.SITE_FIGS = Object.assign(window.SITE_FIGS || {}, {
    // 부호-크기와 1의 보수의 수 바퀴
    g19Wheels() {
      const sm = (k) => (k < 8 ? sgn(k) : (k === 8 ? '−0' : sgn(-(k - 8))));
      const oc = (k) => (k < 8 ? sgn(k) : (k === 15 ? '−0' : sgn(-(15 - k))));
      let s = wheel(140, 135, 88, sm, { title: '부호-크기', neg: 1 }) + wheel(420, 135, 88, oc, { title: '1의 보수', neg: 1 });
      return fig(560, 262, '4비트 부호-크기 표현과 1의 보수 표현에서 비트 패턴과 값을 둥글게 늘어놓은 두 수 바퀴',
        s, '4비트 패턴 16개를 둥글게 늘어놓고 바깥에 값을 적었습니다. 두 표현 모두 0이 둘(**0000**과 **1000**, **0000**과 **1111**)이고 범위는 $-7$부터 $+7$까지입니다. 부호-크기는 음수 쪽으로 갈수록 값이 커지는 방향이 반대이고, 1의 보수는 시계 방향으로 갈수록 값이 커지지만 맨 위의 경계에서 $-0$을 한 번 더 지납니다.');
    },
    // 2의 보수 수 바퀴와 오버플로
    g19Twos() {
      const tw = (k) => sgn(k < 8 ? k : k - 16);
      const cx = 160, cy = 140;
      let s = wheel(cx, cy, 96, tw, { neg: 1 });
      const [bx0, by0] = [cx, cy + 96 - 12], [bx1, by1] = [cx, cy + 96 + 12];
      s += L(bx0, by0, bx1, by1, 'th');
      s += arc(cx, cy, 124, 5, 8, 'ld') + arc(cx, cy, 138, 9, 7, 'rx');
      s += L(cx, cy - 96 - 10, cx, cy - 96 + 10, 'dm ds');
      s += T(cx, cy - 4, '2의 보수', { c: 'em' }) + T(cx, cy + 14, '−8 … +7', { s: 11 });
      s += T(340, 70, '5 + 3: 0101에서 시계 방향으로 3칸', { a: 'start', s: 11, c: 'lb' }) + T(340, 88, '→ 1000 = −8 (양수 + 양수 = 음수)', { a: 'start', s: 11 });
      s += T(340, 124, '−7 − 2: 1001에서 반시계 방향으로 2칸', { a: 'start', s: 11, c: 'rl' }) + T(340, 142, '→ 0111 = +7 (음수 + 음수 = 양수)', { a: 'start', s: 11 });
      s += T(340, 186, '굵은 막대: +7과 −8 사이의 경계', { a: 'start', s: 11 }) + T(340, 204, '이 경계를 넘으면 오버플로', { a: 'start', s: 11 });
      s += T(340, 230, '점선: −1과 0 사이 (넘어도 정상)', { a: 'start', s: 11 });
      return fig(560, 290, '2의 보수 수 바퀴 위에서 5 더하기 3과 마이너스 7 빼기 2가 +7과 −8 사이의 경계를 넘는 모습',
        s, '2의 보수 바퀴는 1의 보수 바퀴의 음수 쪽을 시계 방향으로 한 칸 돌린 것입니다. 0은 하나뿐이고 음수가 하나 더 많습니다($-8$). 덧셈은 바퀴를 도는 일이라, 맨 위($-1\\to0$)를 넘는 것은 정상이지만 맨 아래의 굵은 경계($+7\\leftrightarrow-8$)를 넘으면 결과가 틀립니다.');
    },
    // 부호 확장
    g19SignExt() {
      const cell = 26, row = (x, y, bits, hi) => bits.split('').map((b, i) => rect(x + i * cell, y, cell, cell, hi && hi(i) ? 'bm2' : 'sp') + T(x + i * cell + cell / 2, y + 18, b, { s: 13 })).join('');
      let s = T(12, 58, '4비트', { a: 'start', s: 11 }) + T(12, 126, '8비트', { a: 'start', s: 11 });
      const ex = [{ x: 20, src: '1011', dst: '11111011', v: '−5' }, { x: 300, src: '0110', dst: '00000110', v: '+6' }];
      ex.forEach(({ x, src, dst, v }) => {
        const x4 = x + 4 * cell;
        s += row(x4, 40, src, (i) => i === 0) + T(x4 + 4 * cell + 8, 58, `= ${v}`, { a: 'start', s: 12 });
        s += row(x, 140, dst, (i) => i <= 4) + T(x + 8 * cell + 8, 158, `= ${v}`, { a: 'start', s: 12 });
        for (let i = 0; i < 4; i++) s += A(x4 + cell / 2, 66, x + i * cell + cell / 2, 138, 'ld', 7);
        for (let i = 0; i < 4; i++) s += L(x4 + i * cell + cell / 2, 66, x4 + i * cell + cell / 2, 138, 'dm');
        s += T(x + 2 * cell, 196, '부호 비트를 복사', { s: 11, c: 'lb' }) + T(x4 + 2 * cell, 196, '그대로', { s: 11 });
      });
      return fig(560, 210, '4비트 2의 보수 1011과 0110을 8비트로 늘릴 때 부호 비트를 왼쪽 네 자리에 복사하는 부호 확장',
        s, '부호 확장: 4비트 수를 8비트로 늘릴 때 새로 생기는 왼쪽 자리를 모두 부호 비트(색칠한 칸)로 채웁니다. $1011=-5$는 $11111011=-5$, $0110=+6$은 $00000110=+6$이 됩니다.');
    },
  });
})();
