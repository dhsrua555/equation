/* 18 정규화 흐름 — 본문 그림 (강의 Ch18 슬라이드의 도식과 그래프를 다시 그림) */
(function () {
  const R = String.raw;
  const FK = window.FK, MF = window.MF;
  const T = FK.T, f1 = FK.f1;
  const SQ2PI = Math.sqrt(2 * Math.PI);
  const phi = (x) => Math.exp(-x * x / 2) / SQ2PI;
  // standard normal CDF (Abramowitz–Stegun 7.1.26)
  const Phi = (x) => {
    const u = Math.abs(x) / Math.SQRT2, t = 1 / (1 + 0.3275911 * u);
    const y = 1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-u * u);
    return x >= 0 ? 0.5 * (1 + y) : 0.5 * (1 - y);
  };
  const bisect = (g, v, lo = -9, hi = 9) => { for (let k = 0; k < 60; k++) { const m = (lo + hi) / 2; if (g(m) < v) lo = m; else hi = m; } return (lo + hi) / 2; };
  // 1-D flow of the slides: N(0,1) carried to a three-bump mixture. At time t every component of the mixture
  // moves from N(0,1) to its final mean and width (m·τ, 1 + τ(sd − 1), τ = smoothstep t), and the point z travels
  // along the monotone map F_t = P_t⁻¹∘Φ, so trajectories never cross and p_t is known in closed form.
  const MIX = [[0.5, -2.1, 0.5], [0.2, 0.55, 0.45], [0.3, 2.3, 0.5]];
  const smooth = (t) => t * t * (3 - 2 * t);
  const comps = (t) => { const u = smooth(t); return MIX.map(([w, m, sd]) => [w, u * m, 1 + u * (sd - 1)]); };
  const pdf = (t) => { const c = comps(t); return (x) => c.reduce((s, [w, m, sd]) => s + (w * phi((x - m) / sd)) / sd, 0); };
  const cdf = (t) => { const c = comps(t); return (x) => c.reduce((s, [w, m, sd]) => s + w * Phi((x - m) / sd), 0); };
  const quant = (t, q) => bisect(cdf(t), q);
  const path = (pts, cls, st) => `<path class="${cls}"${st ? ` style="${st}"` : ''} d="${pts.map((p, k) => `${k ? 'L' : 'M'}${f1(p[0])},${f1(p[1])}`).join('')}"/>`;
  const circ = (x, y, sym) => FK.C(x, y, 11, 'nd') + T(x, y + 5, sym, { c: 'em', s: 14 });
  const nn = (x, y, lab) => MF.box(x - 34, y, 68, 30, lab, 'bm2');
  const ar = (x1, y1, x2, y2, c = 'gd') => FK.A(x1, y1, x2, y2, c, 7);

  window.SITE_FIGS = Object.assign(window.SITE_FIGS || {}, {
    // 18 intro: successive transforms carry slices of equal probability from the Gaussian to the data density (slides 2, 6)
    m18Fluid() {
      const X = (x) => 70 + ((x + 4) / 8) * 400, base = [282, 206, 130, 54], H = 40, mx = 0.45;
      const ts = [0, 0.39, 0.61, 1], Q = [0.03, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 0.97];
      const pos = ts.map((t) => Q.map((q) => quant(t, q)));
      let s = '';
      ts.forEach((t, r) => {
        const b = base[r], p = pdf(t);
        s += FK.L(X(-4), b, X(4), b, 'ax') + path(Array.from({ length: 241 }, (_, k) => { const x = -4 + k / 30; return [X(x), b - (H * p(x)) / mx]; }), r === 3 ? 'rx' : 'ld');
        pos[r].forEach((x) => { s += FK.L(X(x), b - 3, X(x), b + 3, 'ax'); });
        if (r < 3) pos[r].forEach((x, k) => { s += FK.L(X(x), b - H - 4, X(pos[r + 1][k]), base[r + 1] + 4, 'dm'); });
      });
      [['z  (기저 분포)', 0], ['1층 뒤', 1], ['2층 뒤', 2], ['x  (데이터)', 3]].forEach(([t, r]) => { s += T(480, base[r] - 6, t, { a: 'start', s: 11, c: r % 3 ? '' : 'em' }); });
      s += ar(30, 260, 30, 60, 'ld') + T(24, 160, 'f: 생성', { a: 'end', s: 11, c: 'lb' }).replace('<text', '<text transform="rotate(-90 24 160)"');
      s += ar(48, 60, 48, 260, 'rx') + T(60, 160, 'g: 정규화', { s: 11, c: 'rl' }).replace('<text', '<text transform="rotate(90 60 160)"');
      return FK.fig(560, 296, '가역 변환을 거듭하며 가우시안이 데이터 분포로 바뀌는 모습', s,
        R`맨 아래 가우시안 $p_{\mathbf z}(\mathbf z)$에 가역 변환을 세 번($\mathbf f^C$, $\mathbf f^B$, $\mathbf f^A$) 거듭하면 맨 위의 봉우리 셋인 분포 $p_{\mathbf x}(\mathbf x)$가 됩니다. 눈금은 확률이 같은 조각(분위수)의 경계이고, 점선은 그 경계가 변환마다 어디로 옮겨 가는지 보여 줍니다. 경계가 모이는 곳은 공간이 압축되어 밀도가 높아지고(봉우리), 벌어지는 곳은 밀도가 낮아집니다. 거꾸로 $\mathbf g$를 따라 내려가면 복잡한 분포가 가우시안으로 “정규화”됩니다(슬라이드 6의 유체 흐름 그림).`);
    },
    // 18.1 one RealNVP coupling layer (slide 9)
    m18Realnvp() {
      let s = '';
      s += FK.R(66, 30, 36, 170, 'bm') + FK.R(458, 30, 36, 170, 'bm');
      s += FK.L(48, 115, 120, 115, 'rx') + FK.L(440, 115, 512, 115, 'rx');
      s += T(84, 70, 'z_A', { c: 'it' }) + T(84, 165, 'z_B', { c: 'it' }) + T(476, 70, 'x_A', { c: 'it' }) + T(476, 165, 'x_B', { c: 'it' });
      s += ar(102, 58, 457, 58) + ar(102, 168, 208, 168) + ar(231, 168, 338, 168) + ar(361, 168, 457, 168);
      s += FK.C(220, 58, 2.6, 'jt') + FK.C(350, 58, 2.6, 'jt');
      s += ar(220, 58, 220, 88) + nn(220, 88, 'NN1') + ar(220, 118, 220, 156) + circ(220, 168, '⊙');
      s += ar(350, 58, 350, 88) + nn(350, 88, 'NN2') + ar(350, 118, 350, 156) + circ(350, 168, '+');
      s += T(228, 142, 'exp(s(·))', { a: 'start', s: 11 }) + T(358, 142, 'b(·)', { a: 'start', s: 11 });
      s += T(285, 48, 'x_A = z_A  (그대로 복사)', { s: 11, c: 'lb' }) + T(220, 198, '아다마르 곱(성분별 곱)', { s: 10 });
      s += T(84, 222, 'z = (z_A, z_B)', { s: 11 }) + T(476, 222, 'x = (x_A, x_B)', { s: 11 });
      return FK.fig(560, 232, 'RealNVP 결합층 하나의 구조', s,
        R`잠재 벡터를 $\mathbf z=(\mathbf z_A,\mathbf z_B)$로 나눕니다(빨간 선). 윗부분은 그대로 복사하고($\mathbf x_A=\mathbf z_A$), 아랫부분은 $\mathbf z_A$를 입력으로 받는 두 신경망이 내놓은 배율 $\exp(\mathbf s(\mathbf z_A,\mathbf w))$와 이동 $\mathbf b(\mathbf z_A,\mathbf w)$로 선형 변환합니다: $\mathbf x_B=\exp(\mathbf s)\odot\mathbf z_B+\mathbf b$. 역변환은 $\mathbf z_B=\exp(-\mathbf s)\odot(\mathbf x_B-\mathbf b)$이고, 이때 필요한 $\mathbf s,\mathbf b$는 $\mathbf x_A=\mathbf z_A$에서 다시 계산할 수 있으므로 NN1·NN2 자체는 가역일 필요가 없습니다(슬라이드 9).`);
    },
    // 18.1 sparsity pattern of the Jacobian: dense, coupling (block triangular), autoregressive (triangular) (slides 4, 10, 15)
    m18Jacpat() {
      const c = 21, n = 6, y0 = 40;
      const grid = (x0, nz, diag) => {
        let s = '';
        for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
          const x = x0 + j * c, y = y0 + i * c;
          if (i === j) s += FK.R(x, y, c, c, 'bm2') + FK.R(x, y, c, c, 'fl2') + T(x + c / 2, y + c / 2 + 4, diag(i), { s: 9 });
          else s += FK.R(x, y, c, c, nz(i, j) ? 'bm2' : 'bm');
        }
        return s;
      };
      let s = '';
      s += grid(30, () => true, () => '') + grid(214, (i, j) => i >= 3 && j < 3, (i) => (i < 3 ? '1' : 'e⁻ˢ')) + grid(398, (i, j) => j < i, () => '');
      s += FK.L(214 + 3 * c, y0 - 4, 214 + 3 * c, y0 + n * c + 4, 'rx') + FK.L(210, y0 + 3 * c, 214 + n * c + 4, y0 + 3 * c, 'rx');
      [[93, '일반 가역 변환'], [277, '결합층 (d = 3)'], [461, '자기회귀 흐름']].forEach(([x, t]) => { s += T(x, 26, t, { c: 'em' }); });
      [[93, '행렬식 계산 O(D³)'], [277, '대각 원소의 곱 O(D)'], [461, '대각 원소의 곱 O(D)']].forEach(([x, t], k) => { s += T(x, y0 + n * c + 20, t, { s: 11, c: k ? 'lb' : 'rl' }); });
      s += T(277, y0 + n * c + 36, '왼쪽 아래 블록은 행렬식에 영향 없음', { s: 10 });
      return FK.fig(560, 222, '야코비안의 0 패턴 비교', s,
        R`$D=6$일 때 야코비안 $\mathbf J=\partial\mathbf z/\partial\mathbf x$의 모양. 칠한 칸은 0이 아닐 수 있는 원소, 흰 칸은 구조상 0인 원소, 진한 칸은 대각 원소입니다. 일반 변환은 꽉 찬 행렬이라 행렬식에 $O(D^3)$ 연산이 들지만, 결합층(가운데: 위 $d=3$개는 복사라 단위 행렬, 오른쪽 위 블록은 0)과 자기회귀 흐름(오른쪽: $z_i$가 $x_1,\dots,x_i$에만 의존)은 하삼각이라 행렬식이 대각 원소의 곱입니다(슬라이드 4, 10, 15).`);
    },
    // 18.1 two coupling layers with the roles of z_A and z_B exchanged (slide 11, left)
    m18Double() {
      let s = '';
      s += FK.R(36, 30, 32, 160, 'bm') + FK.R(478, 30, 32, 160, 'bm') + FK.L(22, 110, 82, 110, 'rx') + FK.L(464, 110, 524, 110, 'rx');
      s += T(52, 70, 'z_A', { c: 'it' }) + T(52, 155, 'z_B', { c: 'it' });
      s += ar(68, 60, 309, 60) + ar(331, 60, 389, 60) + ar(411, 60, 477, 60);
      s += ar(68, 160, 129, 160) + ar(151, 160, 209, 160) + ar(231, 160, 477, 160);
      s += FK.C(140, 60, 2.6, 'jt') + FK.C(220, 60, 2.6, 'jt') + FK.C(320, 160, 2.6, 'jt') + FK.C(400, 160, 2.6, 'jt');
      s += ar(140, 60, 140, 95) + nn(140, 95, 'NN1') + ar(140, 125, 140, 149) + circ(140, 160, '⊙');
      s += ar(220, 60, 220, 95) + nn(220, 95, 'NN2') + ar(220, 125, 220, 149) + circ(220, 160, '+');
      s += ar(320, 160, 320, 125) + nn(320, 95, 'NN3') + ar(320, 95, 320, 71) + circ(320, 60, '⊙');
      s += ar(400, 160, 400, 125) + nn(400, 95, 'NN4') + ar(400, 95, 400, 71) + circ(400, 60, '+');
      s += FK.A(510, 60, 548, 60, 'dm ds', 6) + FK.A(510, 160, 548, 160, 'dm ds', 6);
      s += FK.L(104, 184, 256, 184, 'dm') + T(180, 200, '1층: z_{A}가 z_{B}를 바꿈', { s: 11, c: 'lb' });
      s += FK.L(284, 184, 436, 184, 'dm') + T(360, 200, '2층: z_{B}가 z_{A}를 바꿈', { s: 11, c: 'rl' });
      return FK.fig(560, 210, 'RealNVP의 겹층 구조', s,
        R`결합층 하나는 $\mathbf z_A$를 바꾸지 못하므로, 다음 층에서 두 부분의 역할을 바꿉니다. 1층에서는 $\mathbf z_A$가 NN1·NN2를 거쳐 $\mathbf z_B$의 배율과 이동을 정하고, 2층에서는 갱신된 $\mathbf z_B$가 NN3·NN4를 거쳐 $\mathbf z_A$를 바꿉니다. 이 두 층을 한 묶음으로 여러 번 되풀이합니다(오른쪽 점선, 슬라이드 11).`);
    },
    // 18.1 a Gaussian warped by four alternating affine coupling layers (slide 11, right: panels a–f)
    m18Warp() {
      // layer k updates coordinate u given v: u ← u·exp(s(v)) + b(v); odd layers update x₂ from x₁, even layers x₁ from x₂
      const L = [
        { up: 1, s: () => -1.0, b: (v) => 1.2 * Math.tanh(3 * v) },
        { up: 0, s: () => 0, b: (v) => -1.0 * Math.tanh(3 * v) },
        { up: 1, s: (v) => -0.4 * v * v, b: () => 0 },
        { up: 0, s: () => 0.2, b: (v) => 0.7 * v },
      ];
      const fwd = (p, K) => { const q = p.slice(); for (let k = 0; k < K; k++) { const l = L[k], v = q[1 - l.up]; q[l.up] = q[l.up] * Math.exp(l.s(v)) + l.b(v); } return q; };
      // p_x(x) = N(g(x)) · Π exp(−s): run the layers backwards, adding −s to the log-density
      const dens = (K) => (a, b) => {
        const q = [a, b]; let ld = 0;
        for (let k = K - 1; k >= 0; k--) { const l = L[k], v = q[1 - l.up], sv = l.s(v); q[l.up] = (q[l.up] - l.b(v)) * Math.exp(-sv); ld -= sv; }
        return Math.exp(-(q[0] * q[0] + q[1] * q[1]) / 2 + ld) / (2 * Math.PI);
      };
      const xr = [-3.6, 3.6], yr = [-3, 3];
      const top = (f) => { let m = 0; for (let i = 0; i <= 90; i++) for (let j = 0; j <= 75; j++) m = Math.max(m, f(xr[0] + (7.2 * i) / 90, yr[0] + (6 * j) / 75)); return m; };
      const r = MF.rng(18), pts = Array.from({ length: 220 }, () => fwd([MF.normal(r), MF.normal(r)], 4)).filter(([a, b]) => Math.abs(a) < 3.5 && Math.abs(b) < 2.9);
      const P = (k, lab, ox, oy) => ({ w: 186, h: 165, ox, oy, x: xr, y: yr, title: lab, m: [20, 8, 6, 8], xt: [], yt: [], axes: false,
        inner: (X, Y) => {
          let s = FK.R(X(xr[0]), Y(yr[1]), X(xr[1]) - X(xr[0]), Y(yr[0]) - Y(yr[1]), 'dm');
          if (k < 0) return s + MF.dots(X, Y, pts);
          const f = dens(k), mx = top(f);
          return s + MF.contour(f, xr, yr, [0.08, 0.3, 0.55, 0.8].map((v) => v * mx), 72, (i) => (i === 3 ? 'ld' : 'rx'))(X, Y);
        } });
      return FK.G2(560, 332, '결합층을 거듭할 때 가우시안 밀도가 휘는 모습', [
        P(0, '(a) 기저 N(0, I)', 0, 0), P(1, '(b) 1층 뒤', 187, 0), P(2, '(c) 2층 뒤', 374, 0),
        P(3, '(d) 3층 뒤', 0, 166), P(4, '(e) 4층 뒤', 187, 166), P(-1, '(f) (e)에서 뽑은 표본', 374, 166),
      ], R`2차원 가우시안(a)에 아핀 결합층 네 개를 번갈아 적용했습니다. 홀수 층은 $x_1$을 보고 $x_2$를, 짝수 층은 $x_2$를 보고 $x_1$을 바꿉니다. 1층 $x_2\leftarrow e^{-1}x_2+1.2\tanh(3x_1)$은 오른쪽 절반을 위로, 왼쪽 절반을 아래로 밀어 원을 S자 띠로 비틀고, 2층 $x_1\leftarrow x_1-\tanh(3x_2)$는 위·아래 덩어리를 서로 반대쪽으로 밉니다. 이 두 층은 $s$가 상수라 밀도 값을 바꾸지 않고 옮기기만 하므로, 가장 진한 곳(파란 등고선)은 원래 원점에서 온 가운데 띠입니다. 3층의 배율 $e^{-0.4x_1^2}$은 양 끝을 $x_2=0$ 쪽으로 오므려 두 팔을 활처럼 휘게 하고, 4층은 기울입니다. 등고선은 $p_{\mathbf x}(\mathbf x)=\N(\mathbf g(\mathbf x)\mid\mathbf 0,\mathbf I)\prod_k\prod_ie^{-s_{k,i}}$로 정확히 계산했고(각 패널 최댓값의 8, 30, 55, 80 %), (f)는 가우시안 표본을 네 층에 통과시킨 점들입니다. 슬라이드 11의 (a)–(f)는 $\mathbf s,\mathbf b$를 신경망으로 학습해 두 개의 반달 모양을 만든 예입니다.`);
    },
    // 18.2 MAF and IAF dependency graphs (slides 16–17)
    m18Arflow() {
      const ys = [52, 100, 148, 214], labs = ['1', '2', '3', 'n'];
      const node = (x, y, l, v) => MF.nd(x, y, '', 15) + T(x, y + 5, `${v}_${l}`, { c: 'it' });
      const curved = (x, y1, y2) => {
        const b = 18 + 0.28 * (y2 - y1);
        return FK.P(`M${x + 14},${y1 + 5} C${x + 14 + b},${y1 + 5} ${x + 14 + b},${y2 - 3} ${x + 22},${y2 - 3}`, 'rx') + FK.A(x + 23, y2 - 3, x + 15, y2 - 3, 'rx', 6);
      };
      let s = '';
      const panel = (ox, maf) => {
        const zx = ox + 48, xx = ox + 168;
        ys.forEach((y, i) => { s += MF.link(zx, y, xx, y, 15, 15, 'ld', 7); });
        ys.forEach((yi, i) => ys.forEach((yj, j) => {
          if (j >= i) return;
          s += maf ? curved(xx, yj, yi) : MF.link(zx, yj, xx, yi, 15, 15, 'rx', 6);
        }));
        ys.forEach((y, i) => { s += node(zx, y, labs[i], 'z') + node(xx, y, labs[i], 'x'); });
        s += T(zx, 186, '⋮', { c: 'em' }) + T(xx, 186, '⋮', { c: 'em' });
      };
      panel(0, true); panel(290, false);
      s += T(140, 20, 'MAF:  xᵢ = h(zᵢ, gᵢ(x_{1:i−1}, wᵢ))', { s: 11, c: 'em' }) + T(420, 20, 'IAF:  xᵢ = h(zᵢ, g̃ᵢ(z_{1:i−1}, wᵢ))', { s: 11, c: 'em' });
      s += T(118, 250, '생성: 순차(느림) · 밀도: 병렬(빠름)', { s: 11, c: 'rl' }) + T(408, 250, '생성: 병렬(빠름) · 밀도: 순차(느림)', { s: 11, c: 'lb' });
      s += FK.L(280, 34, 280, 236, 'dm ds');
      return FK.fig(560, 262, 'MAF와 IAF의 의존 관계', s,
        R`(왼쪽) 가면 자기회귀 흐름(MAF): $x_i$의 배율·이동은 **앞서 만든 $x_1,\dots,x_{i-1}$**로 정해지므로(곡선 화살표), 표본을 만들 때는 $x_1,x_2,\dots$를 하나씩 차례로 계산해야 하지만, 데이터 $\mathbf x$가 주어진 밀도 평가는 모든 $z_i$를 한 번에 구합니다. (오른쪽) 역자기회귀 흐름(IAF): $x_i$가 **앞의 잡음 $z_1,\dots,z_{i-1}$**에 의존하므로, $\mathbf z$를 뽑으면 모든 $x_i$를 한 번에 만들 수 있지만, 주어진 $\mathbf x$의 밀도를 구하려면 $z_1,z_2,\dots$를 차례로 되풀어야 합니다. 마지막 성분의 번호 $n$은 슬라이드 그림을 따른 것으로, 차원 수 $D$와 같습니다(슬라이드 16–17).`);
    },
    // 18.3.1 residual network vs ODE network: fixed layers vs adaptive evaluation points (slide 20)
    m18Odenet() {
      const f = (z, t) => 0.2 * z + 0.45 * Math.sin(0.9 * z) * Math.cos(0.7 * t);
      const z0s = [-5.2, -3.4, -2.1, -1.1, -0.35, 0.4, 1.3, 2.4, 3.6];
      const clip = (pts) => pts.filter(([z]) => Math.abs(z) <= 6.4);
      const field = (X, Y) => {
        let s = '';
        for (let t = 0.25; t < 5; t += 0.75) for (let z = -5.5; z <= 5.6; z += 1.1) {
          const v = f(z, t), n = Math.hypot(v, 1), d = 0.32;
          s += FK.A(X(z), Y(t), X(z + (d * v) / n * 2.2), Y(t + d / n), 'dm', 4);
        }
        return s;
      };
      const res = z0s.map((z0) => { const pts = [[z0, 0]]; let z = z0; for (let k = 0; k < 5; k++) { z += f(z, k); pts.push([z, k + 1]); } return pts; });
      // adaptive Heun–Euler pair: accepted steps are where the solver evaluates the network
      const ode = z0s.map((z0) => {
        const fine = [], pts = [[z0, 0]]; let z = z0, t = 0, h = 0.5;
        const tol = 0.03;
        while (t < 5 - 1e-9) {
          h = Math.min(h, 5 - t);
          const k1 = f(z, t), k2 = f(z + h * k1, t + h), err = Math.abs((h * (k2 - k1)) / 2);
          if (err > tol && h > 0.05) { h *= Math.max(0.3, 0.9 * Math.sqrt(tol / err)); continue; }
          for (let j = 1; j <= 8; j++) { const u = (h * j) / 8, a = f(z, t), bb = f(z + u * a, t + u); fine.push([z + (u * (a + bb)) / 2, t + u]); }
          z += (h * (k1 + k2)) / 2; t += h; pts.push([z, t]);
          h *= Math.min(2.2, 0.9 * Math.sqrt(tol / Math.max(err, 1e-9)));
        }
        return { fine: [[z0, 0], ...fine], pts };
      });
      const P = (title, ox, inner) => ({ w: 280, h: 262, ox, x: [-6.5, 6.5], y: [0, 5], title, m: [22, 10, 34, 30], xl: '', yl: '',
        xt: [[-5, '−5'], [0, '0'], [5, '5']], yt: [[0, '0'], [1, '1'], [2, '2'], [3, '3'], [4, '4'], [5, '5']], ay0: -6.5, inner });
      return FK.G2(560, 262, '잔차 신경망과 ODE 신경망의 궤적', [
        P('잔차 신경망', 0, (X, Y) => field(X, Y) + res.map((p) => MF.poly(X, Y, clip(p), 'vl') + MF.dots(X, Y, clip(p))).join('')),
        P('ODE 신경망', 280, (X, Y) => field(X, Y) + ode.map((o) => MF.poly(X, Y, clip(o.fine), 'vl') + MF.dots(X, Y, clip(o.pts))).join('')),
      ].map((p, k) => Object.assign(p, { t: [[0, -0.75, '입력 / 은닉 / 출력', { s: 11 }], [-6.3, 5.25, '깊이 t', { a: 'start', s: 11 }]] })),
        R`가로축은 은닉 상태 $z$(1차원), 세로축은 깊이(시간) $t$이고 회색 화살표는 벡터장 $\big(f(z,t,\mathbf w),1\big)$의 방향입니다. (왼쪽) 잔차 신경망 $z^{(t+1)}=z^{(t)}+f(z^{(t)},t,\mathbf w)$는 정수 깊이 $t=0,\dots,5$에서만 $f$를 계산하고 그 사이를 곧게 건너뜁니다. (오른쪽) ODE 신경망은 같은 벡터장을 적응형 풀이기(여기서는 오차를 재며 보폭을 고르는 Heun–Euler 쌍)로 적분해, 궤적이 매끄럽고 $f$를 계산하는 점(검은 점)이 입력마다 다른 간격으로 놓입니다. 벡터장이 급히 변하는 곳에서는 점이 촘촘하고 완만한 곳에서는 성깁니다(슬라이드 20).`);
    },
    // 18.3.3 continuous normalizing flow: density over time with trajectories (slide 22)
    m18Cnf() {
      const x0 = 74, x1 = 524, X = (x) => x0 + ((x + 4) / 8) * (x1 - x0), cell = 5, nx = (x1 - x0) / cell, ny = 28, hy0 = 76;
      const Yt = (t) => hy0 + ny * cell * (1 - t);
      // density image: row i at time t = 1 − (i + ½)/ny, column j at position y; interpolate the pushed-forward density
      const g = [];
      for (let i = 0; i < ny; i++) { const p = pdf(1 - (i + 0.5) / ny); g.push(Array.from({ length: nx }, (_, j) => p(-4 + (8 * (j + 0.5)) / nx))); }
      let s = MF.pix(x0, hy0, cell, g, { max: 0.45, pos: 'ldh' });
      [0.02, 0.06, 0.12, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.88, 0.94, 0.98].forEach((q) => {
        const tr = Array.from({ length: 41 }, (_, j) => [X(quant(j / 40, q)), Yt(j / 40)]);
        s += path(tr, 'vl', 'stroke-width:0.9;stroke-opacity:0.7') + FK.A(tr[19][0], tr[19][1], tr[21][0], tr[21][1], 'vl', 5);
      });
      const dens = (p, yb, hgt, cls) => FK.R(x0, yb - hgt - 6, x1 - x0, hgt + 6, 'dm') + path(Array.from({ length: 241 }, (_, k) => { const x = -4 + k / 30; return [X(x), yb - (hgt * p(x)) / 0.45]; }), cls);
      s += dens(pdf(1), 66, 52, 'rx') + dens(pdf(0), 290, 52, 'rx');
      s += T(x0 - 8, 42, 'p(z(T))', { a: 'end', c: 'it', s: 12 }) + T(x0 - 8, 266, 'p(z(0))', { a: 'end', c: 'it', s: 12 });
      s += T(x0 - 8, Yt(1) + 10, 'T', { a: 'end', c: 'it' }) + T(x0 - 8, Yt(0), '0', { a: 'end' }) + T(x0 - 28, (Yt(0) + Yt(1)) / 2 + 4, 't', { c: 'it' });
      s += T((x0 + x1) / 2, 306, 'z', { c: 'it' });
      return FK.fig(560, 312, '연속 정규화 흐름에서 밀도가 시간에 따라 변하는 모습', s,
        R`아래에서 위로 시간이 흐릅니다. 바닥의 가우시안 $p(\mathbf z(0))$에서 출발한 점들이 $d\mathbf z/dt=\mathbf f(\mathbf z(t),\mathbf w)$를 따라 움직이고(가는 곡선), 가운데의 진하기는 각 시각의 밀도 $p(\mathbf z(t))$입니다. 궤적이 모이는 곳($\partial f/\partial z\lt0$)에서는 밀도가 짙어지고 벌어지는 곳에서는 옅어져, 맨 위에서 봉우리 셋인 $p(\mathbf z(T))$가 됩니다. 궤적은 서로 교차하지 않으므로 이 변환은 저절로 가역입니다(슬라이드 22).`);
    },
    // 18.3.3 flow matching with straight paths between independent pairs (slide 23)
    m18Match() {
      const r = MF.rng(23), N = 70;
      const src = Array.from({ length: N }, () => [0.035 * MF.normal(r), 1.05 * MF.normal(r)]);
      const tgt = Array.from({ length: N }, (_, i) => [1 + 0.035 * MF.normal(r), (i % 2 ? -1.35 : 1.35) + 0.38 * MF.normal(r)]);
      // independent coupling: pair source i with a shuffled target
      const perm = Array.from({ length: N }, (_, i) => i); for (let i = N - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [perm[i], perm[j]] = [perm[j], perm[i]]; }
      const top = src.reduce((a, p, i) => (p[1] > src[a][1] && tgt[perm[i]][1] < 0 ? i : a), 0);
      const bot = src.reduce((a, p, i) => (p[1] < src[a][1] && tgt[perm[i]][1] > 0 ? i : a), 0);
      return FK.G({ w: 560, h: 250, x: [-0.3, 1.3], y: [-2.9, 2.9], m: [14, 20, 30, 20], axes: false, xt: [], yt: [],
        inner: (X, Y) => {
          let s = '';
          src.forEach((p, i) => { const q = tgt[perm[i]]; s += `<path class="dm" style="stroke-opacity:0.45" d="M${f1(X(p[0]))},${f1(Y(p[1]))}L${f1(X(q[0]))},${f1(Y(q[1]))}"/>`; });
          [[top, 'rx'], [bot, 'ld']].forEach(([i, c]) => { const p = src[i], q = tgt[perm[i]]; s += MF.poly(X, Y, [p, q], c); });
          src.forEach((p, i) => { s += FK.dot(X, Y, p[0], p[1], tgt[perm[i]][1] < 0); });
          tgt.forEach((q) => { s += FK.dot(X, Y, q[0], q[1], q[1] < 0); });
          const p = src[bot], q = tgt[perm[bot]], t = 0.35, xt = [p[0] + t * (q[0] - p[0]), p[1] + t * (q[1] - p[1])];
          s += FK.C(X(xt[0]), Y(xt[1]), 4, 'jt') + FK.A(X(xt[0]), Y(xt[1]), X(xt[0] + 0.22 * (q[0] - p[0])), Y(xt[1] + 0.22 * (q[1] - p[1])), 'ld', 8);
          return s;
        },
        extra: (X, Y) => T(X(0), Y(-2.9) + 18, 't = 0:  z ~ N(0, I)', { s: 11 }) + T(X(1), Y(-2.9) + 18, 't = 1:  데이터 x', { s: 11 })
          + T(X(0.5), Y(2.9) + 4, '목표 속도 x − z (직선 경로)', { s: 11, c: 'lb' }),
        label: '흐름 정합의 직선 경로',
        cap: R`왼쪽은 기저 분포의 표본 $\mathbf z$, 오른쪽은 데이터 $\mathbf x$(위·아래 두 덩어리)입니다. 흐름 정합은 무작위로 짝지은 $(\mathbf z,\mathbf x)$를 직선 $\mathbf x_t=(1-t)\mathbf z+t\mathbf x$로 잇고, 그 위의 점에서 신경망 $\mathbf f(\mathbf x_t,t,\mathbf w)$가 목표 속도 $\mathbf x-\mathbf z$(파란 화살표)를 맞히도록 회귀합니다. ODE를 풀 필요가 없습니다. 짝이 무작위라 개별 직선은 서로 교차하지만(굵은 두 선), 학습된 벡터장은 한 점을 지나는 여러 직선의 속도를 평균한 것이라 그 ODE의 궤적은 교차하지 않습니다. 점의 모양은 그 표본의 짝이 위 덩어리(채운 점)인지 아래 덩어리(빈 점)인지를 뜻합니다(슬라이드 23).`,
      });
    },
  });
})();
