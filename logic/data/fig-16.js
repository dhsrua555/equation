/* 논리 설계 16 — 순차 논리의 HDL 코딩 본문 그림 (도구: core/figkit.js). 파형은 아래의 작은 시뮬레이션으로 만듭니다. */
(function () {
  const { fig, wire, nd, term, gate, box, wave, T, L, R: rect } = window.FK;
  // 0/1 배열 → wave 문자열 (같은 값이 이어지면 '.')
  const str = (a) => a.map((v, i) => (i && v === a[i - 1] ? '.' : String(v))).join('');
  const range = (n, f) => Array.from({ length: n }, (_, t) => f(t));
  // D 플립플롭 기호: 왼쪽 위 (x, y), 50×50, D는 위, 클록은 아래
  const dff = (x, y, q = 'Q') => box(x, y, 50, 50, '', [['l', 15, 'D'], ['l', 37, '>'], ['r', 15, q]]);
  const mux = (x, y, h, sel) => box(x, y, 30, h, '', [['l', h * 0.3, '1'], ['l', h * 0.7, '0'], ['r', h / 2], ['b', 15, '', sel]], { mux: 1 });
  // 클록이 1인 구간을 옅게 칠한 띠
  const bands = (x0, w, y0, y1, clk) => clk.map((v, t) => (v ? rect(x0 + t * w, y0, w, y1 - y0, 'fl') : '')).join('');
  window.SITE_FIGS = Object.assign(window.SITE_FIGS || {}, {
    // 같은 d를 받는 래치(clk = 1일 때 투명)와 상승 에지 플립플롭
    g16LatchFF() {
      const N = 40, w = 10, x0 = 110;
      const clk = range(N, (t) => (t % 8 >= 4 ? 1 : 0));
      const ev = [[0, 0], [6, 1], [10, 0], [11, 1], [15, 0], [22, 1], [30, 0]];
      const d = range(N, (t) => ev.filter((e) => e[0] <= t).pop()[1]);
      const ql = [], qf = [];
      for (let t = 0; t < N; t++) {
        ql.push(clk[t] ? d[t] : t ? ql[t - 1] : 0);
        qf.push(t && clk[t] && !clk[t - 1] ? d[t] : t ? qf[t - 1] : 0);
      }
      let s = bands(x0, w, 20, 176, clk);
      s += wave(x0, 28, w, 16, str(clk), { name: 'clk (= G)' }) + wave(x0, 68, w, 16, str(d), { name: 'd' });
      s += wave(x0, 108, w, 16, str(ql), { name: '래치 Q', c: 'rx' }) + wave(x0, 148, w, 16, str(qf), { name: '플립플롭 q', c: 'ld' });
      for (let t = 1; t < N; t++) if (clk[t] && !clk[t - 1]) s += L(x0 + t * w, 20, x0 + t * w, 176, 'dm ds');
      return fig(560, 186, '같은 입력 d를 받는 래치와 상승 에지 플립플롭의 출력 파형',
        s, '옅은 띠는 clk = 1인 구간, 점선은 상승 에지입니다. 래치는 띠 안에서 $d$의 변화를 모두 따라가고 띠가 끝날 때의 값을 붙잡습니다. 플립플롭은 점선 순간의 $d$ 하나만 받아 다음 에지까지 유지합니다.');
    },
    // 비동기 리셋과 동기 리셋: 리셋(0일 때 활성)이 23–37 ns, d = 1
    g16Reset() {
      const N = 50, w = 8, x0 = 120;
      const clk = range(N, (t) => (t % 10 < 5 ? 1 : 0));
      const rn = range(N, (t) => (t >= 23 && t < 37 ? 0 : 1));
      const qa = [], qs = [];
      for (let t = 0; t < N; t++) {
        const edge = t % 10 === 0;
        qa.push(!rn[t] ? 0 : edge ? 1 : t ? qa[t - 1] : 1);
        qs.push(edge ? (rn[t] ? 1 : 0) : t ? qs[t - 1] : 1);
      }
      let s = wave(x0, 24, w, 16, str(clk), { name: 'clk' }) + wave(x0, 62, w, 16, str(rn), { name: 'rst_n' });
      s += wave(x0, 100, w, 16, str(qa), { name: 'q (비동기)', c: 'ld' }) + wave(x0, 138, w, 16, str(qs), { name: 'q (동기)', c: 'rx' });
      [0, 10, 20, 30, 40].forEach((t) => { s += L(x0 + t * w, 18, x0 + t * w, 160, 'dm ds') + T(x0 + t * w, 176, t + ' ns', { s: 10 }); });
      s += T(x0 + 23 * w, 96, '23', { s: 10, c: 'lb' }) + T(x0 + 30 * w + 8, 134, '30', { s: 10, c: 'rl' });
      return fig(560, 186, '리셋이 23 ns부터 37 ns까지 걸릴 때 비동기 리셋과 동기 리셋 플립플롭의 출력',
        s, '$d=1$인 플립플롭에 23–37 ns 동안 리셋을 걸었을 때. 비동기 리셋은 23 ns에 곧바로 0이 되고, 동기 리셋은 리셋을 샘플하는 30 ns 에지에서야 0이 됩니다. 둘 다 리셋이 풀린 뒤 첫 에지(40 ns)에서 1로 돌아옵니다.');
    },
    // 인에이블 레지스터(MUX 되먹임)와 토글 레지스터(XOR 되먹임)
    g16Enable() {
      let s = term(30, 58, 'd') + wire(30, 58, 70, 58) + mux(80, 40, 60, 'en') + wire(120, 70, 150, 70, 150, 65, 160, 65);
      s += dff(170, 50) + wire(230, 65, 256, 65) + term(256, 65, 'q', 'start') + nd(244, 65) + wire(244, 65, 244, 30, 56, 30, 56, 82, 70, 82);
      s += term(146, 87, 'clk') + wire(146, 87, 160, 87) + T(150, 150, '(a) if (en) q <= d;', { s: 11 }) + T(150, 166, 'q⁺ = en·d + en′·q', { s: 10, c: 'lb' });
      const X = 310;
      s += term(X, 72, 'en') + wire(X, 72, X + 20, 72) + gate('XOR', X + 20, 65) + wire(X + 80, 65, X + 100, 65);
      s += dff(X + 110, 50, 'Q') + wire(X + 170, 65, X + 200, 65) + term(X + 200, 65, 'a', 'start') + nd(X + 186, 65) + wire(X + 186, 65, X + 186, 30, X + 10, 30, X + 10, 58, X + 20, 58);
      s += term(X + 92, 87, 'clk') + wire(X + 92, 87, X + 100, 87) + T(X + 105, 150, '(b) if (en) a <= ~a;', { s: 11 }) + T(X + 105, 166, 'a⁺ = a ⊕ en', { s: 10, c: 'lb' });
      return fig(560, 180, 'MUX 되먹임으로 만든 인에이블 레지스터와 XOR 되먹임으로 만든 토글 레지스터',
        s, '(a) else 없는 if가 만드는 인에이블 레지스터. 클록은 매 주기 들어오고, $en=0$이면 MUX가 현재 출력을 다시 넣어 값을 유지합니다. (b) 대입할 값이 $\\overline{a}$이면 MUX가 XOR 하나로 줄어든 T 플립플롭이 됩니다(강의 14 슬라이드 15).');
    },
    // 게이트 클록의 글리치와, clk = 0일 때 투명한 래치로 enable을 붙잡은 클록 게이팅
    g16Gated() {
      const N = 45, w = 9, x0 = 120;
      const clk = range(N, (t) => (t % 10 < 5 ? 1 : 0));
      const en = range(N, (t) => (t >= 13 && t < 32 ? 1 : 0));
      const g = range(N, (t) => clk[t] & en[t]);
      const enl = [];
      for (let t = 0; t < N; t++) enl.push(clk[t] ? (t ? enl[t - 1] : 0) : en[t]);
      const gl = range(N, (t) => clk[t] & enl[t]);
      let s = wave(x0, 22, w, 14, str(clk), { name: 'clk' }) + wave(x0, 54, w, 14, str(en), { name: 'enable' });
      s += wave(x0, 86, w, 14, str(g), { name: 'clk & enable', c: 'rx' }) + wave(x0, 118, w, 14, str(enl), { name: 'en_L (래치)' });
      s += wave(x0, 150, w, 14, str(gl), { name: 'clk & en_L', c: 'ld' });
      [0, 10, 20, 30, 40].forEach((t) => { s += L(x0 + t * w, 16, x0 + t * w, 168, 'dm ds') + T(x0 + t * w, 182, t + ' ns', { s: 10 }); });
      s += T(x0 + 13 * w, 82, '여분의 에지', { s: 10, c: 'rl' }) + T(x0 + 31 * w + 4, 82, '잘린 펄스', { s: 10, c: 'rl', a: 'start' });
      return fig(560, 192, 'AND 하나로 만든 게이트 클록의 글리치와 래치로 enable을 붙잡은 클록 게이팅',
        s, 'clk가 1인 동안 enable이 바뀌면 AND 출력에 여분의 상승 에지(13 ns)와 잘린 펄스(30–32 ns)가 생깁니다. clk = 0일 때 투명한 래치로 enable을 붙잡으면($en_L$) 게이트 클록의 에지는 20, 30 ns 두 번뿐이고, 인에이블 레지스터가 세는 횟수와 같습니다.');
    },
    // 블로킹 Q = D; P = Q; 는 플립플롭 하나, 논블로킹 Q <= D; P <= Q; 는 두 단
    g16Stages() {
      let s = term(40, 65, 'D') + wire(40, 65, 70, 65) + dff(80, 50) + wire(140, 65, 190, 65) + term(190, 65, 'Q', 'start');
      s += nd(165, 65) + wire(165, 65, 165, 105, 190, 105) + term(190, 105, 'P', 'start') + term(50, 87, 'CLK') + wire(50, 87, 70, 87);
      s += T(120, 150, '(a) Q = D; P = Q;  (블로킹)', { s: 11 }) + T(120, 166, '플립플롭 하나, P = Q', { s: 10, c: 'rl' });
      const X = 300;
      s += term(X, 65, 'D') + wire(X, 65, X + 20, 65) + dff(X + 30, 50) + wire(X + 90, 65, X + 120, 65) + nd(X + 105, 65) + T(X + 105, 56, 'Q', { s: 11 });
      s += dff(X + 130, 50, 'P') + wire(X + 190, 65, X + 210, 65) + term(X + 210, 65, 'P', 'start');
      s += term(X, 110, 'CLK') + wire(X, 110, X + 115, 110) + nd(X + 15, 110) + wire(X + 15, 110, X + 15, 87, X + 20, 87) + wire(X + 115, 110, X + 115, 87, X + 120, 87);
      s += T(X + 110, 150, '(b) Q <= D; P <= Q;  (논블로킹)', { s: 11 }) + T(X + 110, 166, '두 단: D → Q → P', { s: 10, c: 'lb' });
      return fig(560, 180, '블로킹 대입이 만드는 플립플롭 하나와 논블로킹 대입이 만드는 두 단 레지스터',
        s, '(a) 블로킹에서는 $P=Q$가 방금 바뀐 $Q$를 읽어 두 변수가 같은 에지의 $D$를 받습니다(강의 14 슬라이드 17). (b) 논블로킹에서는 $P$가 에지 직전의 $Q$를 받아 두 단 시프트 레지스터가 되고, 두 문장의 순서를 바꿔도 같습니다(슬라이드 18).');
    },
  });
})();
