/* 19 오토인코더와 변분 오토인코더 — 본문 그림 (강의 Ch19 슬라이드의 도식과 그래프를 다시 그림) */
(function () {
  const R = String.raw;
  const FK = window.FK, MF = window.MF;
  const T = FK.T, f1 = FK.f1;
  const ar = (x1, y1, x2, y2, c = 'ax') => FK.A(x1, y1, x2, y2, c, 7);
  const bx = (x, y, w, h, label, cls = 'bm', s) => FK.R(x, y, w, h, cls) + T(x + w / 2, y + h / 2 + 4, label, { c: 'em', s });
  // fully connected layers: cols = [{ x, n: [[y, label], ...], d: y of the ⋮ }]
  function net(cols, r) {
    let s = '';
    for (let i = 0; i + 1 < cols.length; i++) cols[i].n.forEach(([y]) => cols[i + 1].n.forEach(([v]) => { s += MF.link(cols[i].x, y, cols[i + 1].x, v, r, r); }));
    cols.forEach((c) => {
      c.n.forEach(([y, l]) => { s += MF.nd(c.x, y, '', r) + (l ? T(c.x, y + 4, l, { s: 11 }) : ''); });
      if (c.d) s += T(c.x, c.d, '⋮', { c: 'em' });
    });
    return s;
  }
  // quadratic Bézier with an arrowhead at the end
  const carc = (x1, y1, cx, cy, x2, y2, c = 'vl') => FK.P(`M${x1},${y1} Q${cx},${cy} ${x2},${y2}`, c) + FK.A(x2 - 0.08 * (x2 - cx), y2 - 0.08 * (y2 - cy), x2, y2, c.split(' ')[0], 8);
  // ellipse path in data coordinates (centre, semi-axes a, b, rotation th)
  const ell = (X, Y, cx, cy, a, b, th, cls) => {
    let d = '';
    for (let k = 0; k <= 64; k++) {
      const t = (2 * Math.PI * k) / 64, u = a * Math.cos(t), v = b * Math.sin(t);
      d += `${k ? 'L' : 'M'}${f1(X(cx + u * Math.cos(th) - v * Math.sin(th)))},${f1(Y(cy + u * Math.sin(th) + v * Math.cos(th)))}`;
    }
    return `<path class="${cls}" d="${d}Z"/>`;
  };
  // four marker shapes for four classes of latent codes
  const mark = (x, y, k) => k === 0 ? FK.C(x, y, 2.3, 'ldh')
    : k === 1 ? FK.C(x, y, 2.4, 'doto')
    : k === 2 ? FK.L(x - 2.8, y, x + 2.8, y, 'vl') + FK.L(x, y - 2.8, x, y + 2.8, 'vl')
    : FK.R(x - 2.2, y - 2.2, 4.4, 4.4, 'sv');

  window.SITE_FIGS = Object.assign(window.SITE_FIGS || {}, {
    // 19.1.1 linear autoencoder with a bottleneck (slide 3)
    m19LinAE() {
      let s = net([
        { x: 90, n: [[56, 'x_D'], [176, 'x_1']], d: 120 },
        { x: 280, n: [[86, 'z_M'], [146, 'z_1']], d: 120 },
        { x: 470, n: [[56, 'y_D'], [176, 'y_1']], d: 120 },
      ], 16);
      s += T(90, 24, '입력 (D개)', { c: 'em' }) + T(280, 24, '압축 표현 (M < D개)', { c: 'em' }) + T(470, 24, '출력 (D개)', { c: 'em' });
      s += T(185, 214, 'W⁽¹⁾  (M×D)', { c: 'lb' }) + T(375, 214, 'W⁽²⁾  (D×M)', { c: 'rl' });
      s += T(280, 240, '목표 출력 = 원래 입력 x_{n}  →  오차 ½Σ‖y(x_{n}, w) − x_{n}‖²', { s: 11 });
      return FK.fig(560, 252, '선형 오토인코더', s,
        R`입력 $D$개를 은닉 유닛 $M<D$개의 병목으로 압축했다가 출력 $D$개로 되살립니다. 활성화가 모두 선형이면 출력은 $\mathbf y=\mathbf W^{(2)}\mathbf W^{(1)}\mathbf x$(편향 제외)이고, 곱 $\mathbf W^{(2)}\mathbf W^{(1)}$의 계수는 $M$ 이하입니다. 목표 출력이 입력 자신이므로 레이블이 필요 없습니다.`);
    },
    // 19.1.1 PCA view: the optimal linear reconstruction is the orthogonal projection onto the principal axis
    m19PCA() {
      const r = MF.rng(19), th = Math.PI / 7;
      let pts = [];
      for (let i = 0; i < 24; i++) { const a = 1.6 * MF.normal(r), b = 0.45 * MF.normal(r); pts.push([a * Math.cos(th) - b * Math.sin(th), a * Math.sin(th) + b * Math.cos(th)]); }
      const mx = pts.reduce((s, p) => s + p[0], 0) / pts.length, my = pts.reduce((s, p) => s + p[1], 0) / pts.length;
      pts = pts.map(([x, y]) => [x - mx, y - my]);
      const sxx = pts.reduce((s, p) => s + p[0] * p[0], 0), syy = pts.reduce((s, p) => s + p[1] * p[1], 0), sxy = pts.reduce((s, p) => s + p[0] * p[1], 0);
      const ang = 0.5 * Math.atan2(2 * sxy, sxx - syy), u = [Math.cos(ang), Math.sin(ang)];
      const pr = pts.map(([x, y]) => { const t = x * u[0] + y * u[1]; return [t * u[0], t * u[1]]; });
      return FK.G({ w: 560, h: 260, x: [-5.25, 5.25], y: [-2.3, 2.3], m: [14, 14, 14, 14], axes: false, xt: [], yt: [],
        inner: (X, Y) => {
          let s = FK.L(X(-4.8 * u[0]), Y(-4.8 * u[1]), X(4.8 * u[0]), Y(4.8 * u[1]), 'ld')
            + FK.L(X(1.9 * u[1]), Y(-1.9 * u[0]), X(-1.9 * u[1]), Y(1.9 * u[0]), 'dm ds');
          pts.forEach((p, i) => { s += FK.L(X(p[0]), Y(p[1]), X(pr[i][0]), Y(pr[i][1]), 'dm'); });
          pr.forEach(([x, y]) => { s += FK.C(X(x), Y(y), 2.2, 'rxh'); });
          pts.forEach(([x, y]) => { s += FK.dot(X, Y, x, y); });
          return s;
        },
        extra: (X, Y) => T(X(4.9 * u[0]) - 4, Y(4.9 * u[1]) - 8, 'u_1 (최대 분산)', { a: 'end', c: 'lb' })
          + T(X(-1.95 * u[1]) + 6, Y(1.95 * u[0]) + 2, 'u_2', { a: 'start', c: 'it' })
          + T(X(-4.9), Y(-1.75), '● 자료 x_{n}', { a: 'start', s: 11, c: 'lb' }) + T(X(-4.9), Y(-2.1), '● 재구성 y_{n} = u_{1}u_{1}ᵀx_{n}', { a: 'start', s: 11, c: 'rl' }),
        cap: R`중심화한 2차원 자료(큰 점)를 $M=1$인 선형 오토인코더로 압축하면, 최적 재구성(직선 위의 작은 점)은 최대 분산 방향 $\mathbf u_1$ 위로의 직교 사영입니다. 가는 선분이 재구성 오차이고 모두 $\mathbf u_2$ 방향이므로, 최소 오차는 버린 방향의 분산 $\frac N2\lambda_2$입니다. PCA와 같은 결과입니다.` });
    },
    // 19.1.2 deep autoencoder: encoder F1, bottleneck, decoder F2 (slide 5)
    m19Deep() {
      let s = net([
        { x: 50, n: [[62, 'x_D'], [188, 'x_1']], d: 128 },
        { x: 165, n: [[84, ''], [166, '']], d: 128 },
        { x: 280, n: [[100, 'z_M'], [150, 'z_1']], d: 128 },
        { x: 395, n: [[84, ''], [166, '']], d: 128 },
        { x: 510, n: [[62, 'y_D'], [188, 'y_1']], d: 128 },
      ], 14);
      s += ar(56, 22, 272, 22, 'vl') + T(164, 15, 'F_1 (인코더)', { c: 'em' }) + ar(288, 22, 504, 22, 'vl') + T(396, 15, 'F_2 (디코더)', { c: 'em' });
      s += T(50, 40, '입력', { s: 11 }) + T(510, 40, '출력', { s: 11 }) + T(280, 76, '병목', { s: 11, c: 'lb' });
      s += FK.P('M165,196 L165,222 L395,222 L395,196', 'dm') + FK.A(165, 210, 165, 192, 'dm', 7) + FK.A(395, 210, 395, 192, 'dm', 7)
        + FK.R(240, 214, 80, 16, 'rg') + T(280, 226, '비선형', { s: 11 });
      return FK.fig(560, 240, '깊은 오토인코더', s,
        R`병목 앞뒤에 비선형 은닉층을 둔 깊은 오토인코더. 인코더 $\mathbf F_1$은 $D$차원 입력을 $M$차원 잠재 공간으로, 디코더 $\mathbf F_2$는 잠재 표현을 다시 $D$차원으로 보냅니다. 비선형 은닉층 덕분에 두 사상 모두 선형 사영에 갇히지 않습니다.`);
    },
    // 19.1.2 nonlinear dimensionality reduction: x space → z square → curved surface S (slide 6)
    m19Manifold() {
      const axes3 = (ox, oy, names) => ar(ox, oy, ox, oy - 112, 'ax') + ar(ox, oy, ox + 120, oy, 'ax') + ar(ox, oy, ox - 40, oy + 36, 'ax')
        + T(ox - 6, oy - 80, names[1], { a: 'end', c: 'it' }) + T(ox + 120, oy + 16, names[0], { c: 'it' }) + T(ox - 44, oy + 44, names[2], { c: 'it' });
      let s = axes3(70, 188, ['x_1', 'x_2', 'x_3']) + axes3(410, 188, ['y_1', 'y_2', 'y_3']);
      // z space: the square image of the encoder
      s += FK.R(218, 100, 90, 84, 'fl2') + FK.R(218, 100, 90, 84, 'dm') + ar(218, 184, 322, 184, 'ax') + ar(218, 184, 218, 86, 'ax')
        + T(322, 198, 'z_1', { c: 'it' }) + T(212, 114, 'z_2', { a: 'end', c: 'it' });
      // y space: a curved sheet S = F2(square)
      const tx = (t) => 424 + 112 * t, ty = (t) => 122 - 22 * t + 10 * Math.sin(2 * Math.PI * 1.3 * t);
      let top = '', bot = '';
      for (let k = 0; k <= 40; k++) { const t = k / 40; top += `${k ? 'L' : 'M'}${f1(tx(t))},${f1(ty(t))}`; }
      for (let k = 40; k >= 0; k--) { const t = k / 40; bot += `L${f1(tx(t) - 14)},${f1(ty(t) + 44)}`; }
      s += FK.P(top + bot + 'Z', 'fl2') + FK.P(top + bot + 'Z', 'dm') + T(438, 168, 'S', { c: 'it', s: 14 });
      const px = 112, py = 150, zx = 256, zy = 138, yx = tx(0.55) - 6, yy = ty(0.55) + 22;
      s += carc(px, py, 180, 36, zx, zy) + carc(zx, zy, 372, 26, yx, yy);
      s += FK.C(px, py, 3, 'ldh') + FK.C(zx, zy, 3, 'ldh') + FK.C(yx, yy, 3, 'ldh');
      s += T(px - 6, py + 4, 'x', { a: 'end', c: 'it' }) + T(zx + 6, zy + 14, 'z', { a: 'start', c: 'it' }) + T(yx + 6, yy - 6, 'y', { a: 'start', c: 'it' });
      s += T(180, 72, 'F_1', { c: 'em' }) + T(372, 64, 'F_2', { c: 'em' });
      s += T(70, 248, 'x 공간 (D차원)', { s: 11 }) + T(263, 248, 'z 공간 (M차원)', { s: 11 }) + T(455, 248, 'y 공간: S = F_{2}(z 공간)', { s: 11 });
      return FK.fig(560, 258, '깊은 오토인코더의 비선형 차원 축소', s,
        R`인코더 $\mathbf F_1$이 $D$차원 공간의 $\mathbf x$를 $M$차원 잠재 공간(색칠한 사각형)의 $\mathbf z$로 보내고, 디코더 $\mathbf F_2$가 이를 다시 $D$차원 공간의 $\mathbf y$로 보냅니다. 디코더가 만들 수 있는 출력 전체 $\mathcal S$는 $M$차원 곡면이며, $\mathbf F_2$가 비선형이므로 평면이 아니어도 됩니다.`);
    },
    // 19.1.3 soft thresholding (L1) vs shrinkage (L2) of one activation, λ = 1
    m19Shrink() {
      const lam = 1;
      return FK.G({ w: 560, h: 250, x: [-3.2, 3.2], y: [-2.4, 2.4], m: [14, 18, 24, 18], xl: 'a', yl: 'z*',
        xt: [[-2, '−2'], [-1, '−λ'], [1, 'λ'], [2, '2']], yt: [[-1, '−1'], [1, '1']], vg: [-1, 1],
        c: [
          { f: (a) => a, c: 'dm ds' },
          { f: (a) => a / (1 + lam), c: 'rx' },
          { f: (a) => Math.sign(a) * Math.max(Math.abs(a) - lam, 0), c: 'ld', n: 640 },
        ],
        extra: (X, Y) => FK.legend(40, 30, [['dm ds', '벌점 없음: z* = a'], ['ld', 'L_1 벌점: 연성 임계값'], ['rx', 'L_2 벌점: z* = a/(1+λ)']])
          + T(X(0), Y(-0.5), '정확히 0', { c: 'lb', s: 11 }),
        cap: R`활성화 하나에 대한 $\min_z\frac12(z-a)^2+\text{벌점}$의 해($\lambda=1$). $L_1$ 벌점 $\lambda\lvert z\rvert$의 해는 $\lvert a\rvert\le\lambda$ 구간에서 정확히 0이고 그 밖에서는 $\lambda$만큼 평행 이동합니다. $L_2$ 벌점 $\frac\lambda2z^2$의 해는 기울기만 줄어들 뿐 원점 밖에서 0이 되지 않습니다.` });
    },
    // 19.1.4 the two noise models of a denoising autoencoder on an 8×8 image (slide 8)
    m19Noise() {
      const r = MF.rng(8), n = 8;
      const clean = Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => { const d = Math.hypot(i - 3.5, j - 3.5); return Math.exp(-((d - 2.2) ** 2) / 0.9); }));
      const mask = clean.map((row) => row.map(() => r() < 0.3));
      const masked = clean.map((row, i) => row.map((v, j) => (mask[i][j] ? 0 : v)));
      const noisy = clean.map((row) => row.map((v) => v + 0.25 * MF.normal(r)));
      const cell = 17, ys = 28;
      let s = MF.pix(30, ys, cell, clean, { max: 1 }) + MF.pix(212, ys, cell, masked, { max: 1 }) + MF.pix(394, ys, cell, noisy, { max: 1 });
      mask.forEach((row, i) => row.forEach((m, j) => {
        if (!m) return;
        const x = 212 + j * cell, y = ys + i * cell;
        s += FK.L(x + 4, y + 4, x + cell - 4, y + cell - 4, 'dm') + FK.L(x + cell - 4, y + 4, x + 4, y + cell - 4, 'dm');
      }));
      s += T(98, 186, '깨끗한 입력 x', { c: 'em' }) + T(280, 186, '마스킹 잡음 (ν = 0.3)', { c: 'em' }) + T(462, 186, '가우시안 잡음 (σ = 0.25)', { c: 'em' });
      s += T(280, 206, '✕ = 0으로 바뀐 특징', { s: 11 }) + T(462, 206, '색이 다른 칸 = 음수가 된 값', { s: 11, c: 'rl' });
      return FK.fig(560, 216, '디노이징 오토인코더의 잡음 모형', s,
        R`디노이징 오토인코더의 두 가지 오염 방법. 마스킹 잡음은 입력 특징 중 비율 $\nu$를 무작위로 골라 0으로 만들고, 가우시안 잡음은 모든 특징에 평균 0인 독립 가우시안 잡음을 더합니다. 어느 경우든 망의 입력은 오른쪽 두 영상 $\widetilde{\mathbf x}$이고 목표 출력은 왼쪽의 깨끗한 $\mathbf x$입니다.`);
    },
    // 19.1.4 denoising directions point back to the data manifold (slide 9)
    m19Score() {
      const f = (x) => 0.85 * Math.tanh(1.5 * x) + 0.15 * x;
      return FK.G({ w: 560, h: 250, x: [-2.7, 2.7], y: [-1.7, 1.9], m: [14, 14, 14, 14], axes: false, xt: [], yt: [],
        c: [{ f, c: 'ld' }],
        extra: (X, Y) => {
          const P = (t) => [X(t), Y(f(t))];
          const nrm = (t) => { const a = P(t - 0.01), b = P(t + 0.01), dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy); return [dy / L, -dx / L]; };
          let s = '';
          [-2.3, -1.75, -1.2, -0.65, 0.75, 1.3, 1.85, 2.35].forEach((t, k) => {
            const [x, y] = P(t), [nx, ny] = nrm(t), sd = k % 2 ? 1 : -1, d0 = 34, d1 = 8;
            s += FK.A(x + sd * d0 * nx, y + sd * d0 * ny, x + sd * d1 * nx, y + sd * d1 * ny, 'vl', 7);
          });
          const t0 = 0.12, [cx, cy] = P(t0), [nx, ny] = nrm(t0), qx = cx + 74 * nx, qy = cy + 74 * ny;
          s += FK.L(qx, qy, cx, cy, 'dm ds') + FK.A(qx, qy, cx + 10 * nx, cy + 10 * ny, 'rx', 9);
          s += FK.C(qx, qy, 4, 'rxh') + FK.C(cx, cy, 3.5, 'rxh');
          s += T(qx + 8, qy + 4, '오염된 점 x̃', { a: 'start', c: 'rl' }) + T(cx + 10, cy + 18, '원래 점 x', { a: 'start' });
          s += T(qx - 8, qy + 30, 'y(x̃) − x̃ ≈ σ²∇ln p_{σ}(x̃)', { a: 'end', s: 11, c: 'rl' });
          s += T(X(-2.65), Y(f(-2.65)) - 12, '자료 매니폴드', { a: 'start', c: 'lb' });
          return s;
        },
        cap: R`자료가 곡선(매니폴드) 근처에 몰려 있으면, 디노이저는 잡음 섞인 점을 매니폴드 쪽으로 되돌리는 벡터장을 배웁니다. 가우시안 잡음에서 최적 디노이저의 되돌림 $\mathbf y(\widetilde{\mathbf x})-\widetilde{\mathbf x}$는 잡음 섞인 밀도의 점수 $\nabla\ln p_\sigma(\widetilde{\mathbf x})$에 $\sigma^2$를 곱한 것으로, 밀도가 높아지는 방향을 가리킵니다.` });
    },
    // 19.1.5 masked autoencoder pipeline (slide 10)
    m19MAE() {
      const vis = [1, 6, 11, 12], c = 20;
      const grid = (x0, y0, f) => { let s = ''; for (let i = 0; i < 16; i++) s += f(i, x0 + (i % 4) * c, y0 + Math.floor(i / 4) * c); return s; };
      let s = '';
      s += grid(10, 90, (i, x, y) => FK.R(x + 1, y + 1, c - 2, c - 2, vis.includes(i) ? 'bm2' : 'bm'));
      s += T(50, 80, '입력 패치', { c: 'em' }) + T(50, 188, '75%를 가림', { s: 11 });
      s += ar(94, 130, 110, 130);
      vis.forEach((_, k) => { s += FK.R(114, 99 + k * 17, 13, 13, 'bm2'); });
      s += T(120, 182, '보이는', { s: 10 }) + T(120, 194, '패치만', { s: 10 });
      s += ar(131, 130, 145, 130) + bx(148, 106, 62, 48, '인코더', 'bm2') + ar(212, 130, 226, 130);
      vis.forEach((_, k) => { s += FK.R(230, 99 + k * 17, 13, 13, 'ldh'); });
      s += T(237, 182, '잠재', { s: 10 }) + T(237, 194, '표현', { s: 10 });
      s += ar(247, 130, 260, 130);
      for (let i = 0; i < 16; i++) s += FK.R(264, 24 + i * 13, 11, 11, vis.includes(i) ? 'ldh' : 'bm');
      s += T(270, 16, '+ 마스크 토큰', { s: 10 }) + T(270, 248, '+ 위치 임베딩', { s: 10 });
      s += ar(279, 130, 293, 130) + bx(296, 106, 62, 48, '디코더', 'bm') + ar(360, 118, 392, 80);
      s += grid(396, 26, (i, x, y) => FK.R(x + 1, y + 1, c - 2, c - 2, vis.includes(i) ? 'bm' : 'bm2') + (vis.includes(i) ? '' : FK.R(x + 1, y + 1, c - 2, c - 2, 'rx')));
      s += grid(396, 152, (i, x, y) => FK.R(x + 1, y + 1, c - 2, c - 2, 'bm2') + (vis.includes(i) ? '' : FK.R(x + 1, y + 1, c - 2, c - 2, 'rx')));
      s += T(436, 18, '예측', { c: 'em' }) + T(436, 248, '목표(원본)', { c: 'em' });
      s += ar(436, 116, 436, 108, 'rx') + ar(436, 130, 436, 148, 'rx') + FK.L(436, 112, 436, 140, 'rx');
      s += T(484, 126, 'MSE:', { a: 'start', s: 11, c: 'rl' }) + T(484, 140, '가린 패치만', { a: 'start', s: 11, c: 'rl' });
      return FK.fig(560, 256, '마스크 오토인코더', s,
        R`영상을 패치로 나눠 대부분을 가리고(빈 칸), 보이는 패치(색칠한 칸)만 인코더에 넣습니다. 인코더 출력에 가린 자리의 마스크 토큰과 위치 임베딩을 더해 가벼운 디코더에 넣으면 모든 패치를 재구성하고, 손실은 가린 패치(강조색 테두리)에서만 계산합니다. 학습 뒤 디코더는 버리고 인코더를 분류·검출·분할에 씁니다.`);
    },
    // 19.1.5 MAE at 80 % masking on four synthetic 24×24 scenes: masked input, reconstruction, original
    m19MaeDemo() {
      const n = 24, P = 3, c = 3.5, sub = [1 / 6, 0.5, 5 / 6], r = MF.rng(11);
      const disk = (u, v, x, y, rr) => Math.hypot(u - x, v - y) < rr;
      const box = (u, v, a, b, a2, b2) => u >= a && u <= a2 && v >= b && v <= b2;
      const seg = (u, v, x1, y1, x2, y2) => {
        const dx = x2 - x1, dy = y2 - y1, t = Math.max(0, Math.min(1, ((u - x1) * dx + (v - y1) * dy) / (dx * dx + dy * dy)));
        return Math.hypot(u - x1 - t * dx, v - y1 - t * dy);
      };
      const ang = (deg) => [Math.cos((deg * Math.PI) / 180), Math.sin((deg * Math.PI) / 180)];
      const clock = (u, v) => {
        const rr = Math.hypot(u - 0.5, v - 0.5);
        if (rr > 0.43) { const row = Math.floor(v * 8); return (Math.abs(v * 8 - row - 0.5) > 0.4 || Math.abs(((u * 4 + (row % 2) * 0.5) % 1) - 0.5) > 0.45) ? 0.3 : 0.55; } // brick wall
        if (rr > 0.38) return 0.2; // rim
        if (rr > 0.35) return 0.62;
        const [hx, hy] = ang(150), [mx, my] = ang(30);
        if (seg(u, v, 0.5, 0.5, 0.5 + 0.17 * hx, 0.5 + 0.17 * hy) < 0.035 || seg(u, v, 0.5, 0.5, 0.5 + 0.27 * mx, 0.5 + 0.27 * my) < 0.028) return 0.12;
        for (let k = 0; k < 12; k++) { const [tx, ty] = ang(30 * k); if (disk(u, v, 0.5 + 0.29 * tx, 0.5 + 0.29 * ty, 0.024)) return 0.25; } // hour marks
        return 0.9;
      };
      const bus = (u, v) => {
        if (disk(u, v, 0.27, 0.83, 0.085) || disk(u, v, 0.78, 0.83, 0.085)) return 0.08; // wheels
        if (box(u, v, 0.06, 0.15, 0.95, 0.81)) {
          if (box(u, v, 0.1, 0.23, 0.91, 0.38) && (u - 0.1) % 0.2025 > 0.035) return 0.22; // upper-deck windows
          if (box(u, v, 0.1, 0.48, 0.2, 0.79)) return 0.3; // door
          if (box(u, v, 0.24, 0.5, 0.91, 0.63) && (u - 0.24) % 0.1675 > 0.03) return 0.22; // lower-deck windows
          if (box(u, v, 0.06, 0.42, 0.95, 0.45)) return 0.45; // stripe
          return 0.74;
        }
        return v < 0.78 ? 0.9 - 0.2 * v : 0.4; // sky, road
      };
      const cab = (u, v) => {
        if (!box(u, v, 0.1, 0.04, 0.9, 0.96)) return 0.88 - 0.12 * u; // wall
        if (box(u, v, 0.16, 0.1, 0.47, 0.6) || box(u, v, 0.53, 0.1, 0.84, 0.6)) { // glass doors
          if (Math.abs(v - 0.27) < 0.016 || Math.abs(v - 0.44) < 0.016) return 0.3; // shelves
          for (const y of [0.22, 0.39, 0.56]) for (const x of [0.23, 0.32, 0.41, 0.59, 0.68, 0.77]) if (((u - x) / 0.035) ** 2 + ((v - y) / 0.04) ** 2 < 1) return 0.97; // dishes
          return 0.66;
        }
        if (box(u, v, 0.16, 0.66, 0.84, 0.91)) { // drawers
          if (Math.abs(v - 0.785) < 0.012 || Math.abs(u - 0.5) < 0.012) return 0.22;
          if ([0.33, 0.67].some((x) => disk(u, v, x, 0.72, 0.022) || disk(u, v, x, 0.85, 0.022))) return 0.12;
          return 0.45;
        }
        return 0.3; // wooden frame
      };
      const spots = Array.from({ length: 30 }, () => [0.22 + 0.56 * r(), 0.24 + 0.62 * r()])
        .filter(([x, y]) => ((x - 0.5) / 0.3) ** 2 + ((y - 0.56) / 0.36) ** 2 < 1 && !disk(x, y, 0.38, 0.47, 0.08) && !disk(x, y, 0.62, 0.47, 0.08) && Math.abs(x - 0.5) + Math.abs(y - 0.68) > 0.16);
      const cat = (u, v) => {
        const inHead = ((u - 0.5) / 0.32) ** 2 + ((v - 0.56) / 0.38) ** 2 < 1;
        if (disk(u, v, 0.27, 0.23, 0.075) || disk(u, v, 0.73, 0.23, 0.075)) return inHead ? 0.78 : 0.5; // ears
        if (!inHead) return 0.32 + 0.3 * u; // blurred background
        if (disk(u, v, 0.38, 0.47, 0.045) || disk(u, v, 0.62, 0.47, 0.045) || disk(u, v, 0.5, 0.66, 0.04)) return 0.1; // eyes, nose
        if (seg(u, v, 0.37, 0.51, 0.43, 0.72) < 0.02 || seg(u, v, 0.63, 0.51, 0.57, 0.72) < 0.02) return 0.18; // tear marks
        if (((u - 0.5) / 0.12) ** 2 + ((v - 0.76) / 0.08) ** 2 < 1) return 0.95; // muzzle
        if (spots.some(([x, y]) => disk(u, v, x, y, 0.022))) return 0.22;
        return 0.8;
      };
      // image with 3×3 samples per pixel and a little grain; the 'reconstruction' blurs it and gives each patch a slight offset
      const img = (f) => Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => {
        let t = 0;
        for (const a of sub) for (const b of sub) t += f((j + a) / n, (i + b) / n);
        return Math.min(1, Math.max(0, t / 9 + 0.06 * (r() - 0.5)));
      }));
      const kern = [-3, -2, -1, 0, 1, 2, 3].map((d) => Math.exp(-(d * d) / (2 * 0.85 * 0.85))), ks = kern.reduce((a, b) => a + b);
      const at = (k) => Math.max(0, Math.min(n - 1, k));
      const recon = (g) => {
        const h = g.map((row) => row.map((_, j) => kern.reduce((t, w, k) => t + w * row[at(j + k - 3)], 0) / ks));
        const off = Array.from({ length: (n / P) ** 2 }, () => 0.05 * (r() - 0.5));
        return h.map((row, i) => row.map((_, j) => Math.min(1, Math.max(0, kern.reduce((t, w, k) => t + w * h[at(i + k - 3)][j], 0) / ks + off[Math.floor(i / P) * (n / P) + Math.floor(j / P)]))));
      };
      // grey photograph: values quantised to 12 grey levels, runs of one level merged, one path per level in pixel units
      const photo = (x0, y0, g) => {
        const d = Array(13).fill(''), q = (v) => Math.round(v * 12);
        g.forEach((row, i) => { for (let j = 0; j < n;) { if (row[j] == null) { j++; continue; } const l = q(row[j]); let k = j + 1; while (k < n && row[k] != null && q(row[k]) === l) k++; d[l] += `M${j},${i}h${k - j}v1h${j - k}z`; j = k; } });
        return `<g transform="translate(${f1(x0)},${f1(y0)}) scale(${c})" shape-rendering="crispEdges">`
          + d.map((p, l) => { const v = Math.round((255 * l) / 12); return p ? `<path style="fill:rgb(${v},${v},${v});stroke:none" d="${p}"/>` : ''; }).join('') + '</g>';
      };
      const W = n * c, gap = 5;
      let s = '';
      [clock, bus, cab, cat].forEach((f, k) => {
        const x0 = 11 + (k % 2) * 276, y0 = 30 + Math.floor(k / 2) * (W + 12), g = img(f);
        // keep 13 of the 64 patches (about 20 %)
        const order = Array.from({ length: (n / P) ** 2 }, (_, i) => i);
        for (let i = order.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [order[i], order[j]] = [order[j], order[i]]; }
        const vis = new Set(order.slice(0, 13));
        const masked = g.map((row, i) => row.map((v, j) => (vis.has(Math.floor(i / P) * (n / P) + Math.floor(j / P)) ? v : null)));
        s += `<rect x="${f1(x0)}" y="${f1(y0)}" width="${f1(W)}" height="${f1(W)}" style="fill:rgb(122,122,122);stroke:none"/>`;
        [masked, recon(g), g].forEach((im, p) => {
          const x = x0 + p * (W + gap);
          s += photo(x, y0, im) + FK.R(x, y0, W, W, 'dm');
          if (k < 2) s += T(x + W / 2, 20, ['80% 가림', '재구성', '원본'][p], { s: 11, c: p === 1 ? 'lb' : undefined });
        });
      });
      return FK.fig(560, 30 + 2 * W + 12 + 6, '마스크 오토인코더의 재구성 예: 80% 가린 입력, 재구성, 원본', s,
        R`패치의 80%를 가린 입력(왼쪽), 재구성(가운데), 원본(오른쪽)을 나란히 놓았습니다. 장면은 시계, 2층 버스, 찬장, 얼룩무늬 동물 얼굴을 단순한 도형으로 그린 $24\times24$ 합성 영상이고, 한 패치는 $3\times3$ 화소라 64개 패치 가운데 13개(약 20%)만 보입니다. 가운데 패널은 학습된 신경망의 출력이 아니라 MAE 재구성의 전형적인 모습을 흉내 낸 것입니다(원본을 흐리고 패치마다 밝기를 조금씩 어긋나게 함). 시계의 둥근 테두리와 바늘, 버스의 창 배열, 찬장의 선반, 얼굴의 윤곽과 눈처럼 큰 구조는 제자리에 있지만, 시계 눈금·그릇·얼룩무늬 같은 세부 질감은 뭉개집니다.`);
    },
    // 19.2 deterministic codes leave voids; VAE codes are overlapping distributions (slides 14–15)
    m19Voids() {
      const r = MF.rng(15);
      const farC = [[-2.0, 1.4], [1.9, 1.6], [-1.6, -1.7], [2.1, -1.3]], nearC = [[-0.75, 0.7], [0.8, 0.75], [-0.7, -0.75], [0.85, -0.7]];
      const pts = farC.map(([cx, cy]) => Array.from({ length: 6 }, () => [cx + 0.32 * MF.normal(r), cy + 0.32 * MF.normal(r)]));
      const mus = nearC.map(([cx, cy]) => Array.from({ length: 4 }, () => [cx + 0.3 * MF.normal(r), cy + 0.3 * MF.normal(r)]));
      const panel = (ox, title) => ({ w: 272, h: 250, ox, x: [-3.3, 3.3], y: [-3, 3], m: [24, 10, 10, 10], axes: false, xt: [], yt: [], title });
      const p1 = Object.assign(panel(0, '결정론적 AE: 코드 = 점'), {
        extra: (X, Y) => {
          let s = FK.L(X(-3.1), Y(0), X(3.1), Y(0), 'ax') + FK.L(X(0), Y(-2.8), X(0), Y(2.8), 'ax');
          pts.forEach((g, k) => g.forEach(([x, y]) => { s += mark(X(x), Y(y), k); }));
          s += FK.L(X(0.1) - 5, Y(0.15) - 5, X(0.1) + 5, Y(0.15) + 5, 'rx') + FK.L(X(0.1) - 5, Y(0.15) + 5, X(0.1) + 5, Y(0.15) - 5, 'rx');
          s += T(X(0.1) + 8, Y(0.15) + 18, '빈 곳의 z → 의미 없는 출력', { a: 'start', s: 11, c: 'rl' });
          return s;
        } });
      const p2 = Object.assign(panel(288, 'VAE: 코드 = 분포 N(μ, σ²)'), {
        extra: (X, Y) => {
          let s = FK.L(X(-3.1), Y(0), X(3.1), Y(0), 'ax') + FK.L(X(0), Y(-2.8), X(0), Y(2.8), 'ax');
          s += ell(X, Y, 0, 0, 2, 2, 0, 'dm ds');
          mus.forEach((g, k) => g.forEach(([x, y], i) => { s += ell(X, Y, x, y, 0.55, 0.42, 0.4 * k + i, k === 1 && i === 0 ? 'ld' : 'dm'); s += mark(X(x), Y(y), k); }));
          s += FK.L(X(0.1) - 5, Y(0.15) - 5, X(0.1) + 5, Y(0.15) + 5, 'rx') + FK.L(X(0.1) - 5, Y(0.15) + 5, X(0.1) + 5, Y(0.15) - 5, 'rx');
          s += T(X(2.1), Y(-2.55), '사전분포 2σ', { s: 11 });
          return s;
        } });
      return FK.G2(560, 250, '결정론적 오토인코더와 VAE의 잠재 공간', [p1, p2],
        R`(왼쪽) 결정론적 오토인코더는 입력마다 한 점을 찍어 잠재 공간이 조각나고, 덩어리 사이의 빈 곳에서 뽑은 $\mathbf z$(✕)는 의미 없는 출력으로 디코딩됩니다. (오른쪽) VAE는 입력마다 가우시안 분포(타원, 1σ)를 내고 KL 항으로 사전분포(점선 원) 근처에 모으므로, 분포들이 겹쳐 공간을 빈틈없이 덮어 어디서 뽑아도 그럴듯한 출력이 나옵니다.`);
    },
    // 19.2 MNIST-like latent codes under reconstruction only / KL only / both (slide 18)
    m19Latent() {
      const r = MF.rng(18), N = 22;
      const recon = [
        (t) => [-2.4 + 2.0 * t, 1.1 - 0.7 * t], (t) => [-1.9 + 1.9 * t, -2.1 + 1.5 * t],
        (t) => [1.1 + 0.25 * t, 0.2 + 1.9 * t], (t) => [1.5 + 0.7 * t, -0.9 + 0.5 * t],
      ];
      const both = [[-0.7, 0.75], [0.75, 0.75], [-0.75, -0.7], [0.75, -0.75]];
      const sets = [
        recon.map((g) => Array.from({ length: N }, () => { const [x, y] = g(r()); return [x + 0.16 * MF.normal(r), y + 0.16 * MF.normal(r)]; })),
        [0, 1, 2, 3].map(() => Array.from({ length: N }, () => [MF.normal(r), MF.normal(r)])),
        both.map(([cx, cy]) => Array.from({ length: N }, () => [cx + 0.42 * MF.normal(r), cy + 0.42 * MF.normal(r)])),
      ];
      const titles = ['재구성 손실만', 'KL 발산만', '재구성 + KL'];
      let s = '';
      sets.forEach((cls, p) => {
        const ox = 8 + p * 186, X = (x) => ox + 85 + 26 * x, Y = (y) => 130 - 26 * y;
        s += FK.R(ox, 34, 170, 192, 'dm') + T(ox + 85, 22, titles[p], { c: 'em' });
        s += `<g>${ell(X, Y, 0, 0, 2, 2, 0, 'dm ds')}</g>`;
        cls.forEach((g, k) => g.forEach(([x, y]) => { if (Math.abs(x) < 3.2 && Math.abs(y) < 3.6) s += mark(X(x), Y(y), k); }));
      });
      s += T(280, 246, '모양 = 숫자 종류 · 점선 원 = 사전분포 N(0, I)의 2σ', { s: 11 });
      return FK.fig(560, 254, '손실 항에 따른 잠재 공간', s,
        R`MNIST 손글씨 숫자의 2차원 잠재 코드를 흉내 낸 그림(숫자 네 종류만). 재구성 손실만 쓰면 종류별 덩어리가 떨어져 빈 곳이 생기고, KL 발산만 쓰면 모든 코드가 사전분포에 뒤섞여 종류를 구별하지 못합니다. 두 항을 함께 쓰면 덩어리가 유지되면서 사전분포 근처를 빈틈없이 채웁니다.`);
    },
    // 19.2 decomposition ln p = L + KL before and after improving the encoder
    m19Gap() {
      const base = 210, top = 40, W = 70;
      const bar = (x, kl, lab) => FK.R(x, top + kl, W, base - top - kl, 'bm2') + FK.R(x, top, W, kl, 'bm')
        + T(x + W / 2, top + kl / 2 + 4, 'D_{KL}', { c: 'rl' }) + T(x + W / 2, (top + kl + base) / 2 + 4, 'L(w, φ)', { c: 'lb' }) + T(x + W / 2, base + 18, lab, { s: 11 });
      let s = FK.L(110, top, 460, top, 'dm ds') + T(466, top + 4, 'ln p(x|w)', { a: 'start', c: 'em' });
      s += FK.L(110, base, 460, base, 'ax');
      s += bar(170, 70, 'φ 개선 전 (φ_0)') + bar(330, 22, 'φ 개선 후 (φ_1)');
      s += ar(244, top + 70, 326, top + 24, 'ld');
      s += T(286, top + 92, 'ELBO ↑ = KL ↓', { c: 'lb', s: 11 });
      s += T(104, top + 4, '천장', { a: 'end', s: 11 }) + T(104, base + 4, '기준', { a: 'end', s: 11 });
      return FK.fig(560, 240, 'ELBO와 KL 틈', s,
        R`로그 가능도 $\ln p(\mathbf x\mid\mathbf w)$(점선)는 ELBO $\mathcal L(\mathbf w,\boldsymbol\phi)$와 틈 $D_{\mathrm{KL}}(q\Vert p(\mathbf z\mid\mathbf x,\mathbf w))\ge0$의 합입니다. 디코더 $\mathbf w$를 고정하고 인코더 $\boldsymbol\phi$를 개선하면 천장은 그대로이고 ELBO가 오른 만큼 KL 틈이 줄어듭니다. 높이는 같은 기준에서 잰 값입니다.`);
    },
    // 19.2 the VAE as a loop between x space and z space (Kingma & Welling 2019, slide 17)
    m19Loop() {
      const d = 'vl ds';
      let s = bx(200, 8, 160, 28, '사전분포 p(z)', 'bm', 12) + carc(280, 36, 280, 46, 280, 56, d);
      s += FK.C(280, 98, 42, 'bm') + ell((x) => x, (y) => y, 262, 80, 10, 6, 0.3, 'bm2') + FK.C(300, 118, 2.6, 'vlh');
      s += T(330, 102, 'z 공간', { a: 'start', s: 11 });
      s += bx(30, 150, 180, 28, '인코더 q(z|x, φ)', 'bm', 12) + bx(350, 150, 180, 28, '디코더 p(x|z, w)', 'bm', 12);
      // x space: a curved band on which the data lie
      const cx = (t) => 196 + 168 * t, cy = (t) => 222 - 14 * Math.sin(2 * Math.PI * 1.25 * t);
      let up = '', dn = '';
      for (let k = 0; k <= 48; k++) {
        const t = k / 48, h = 1e-3, dx = cx(t + h) - cx(t - h), dy = cy(t + h) - cy(t - h), L = Math.hypot(dx, dy), nx = -dy / L, ny = dx / L;
        up += `${k ? 'L' : 'M'}${f1(cx(t) + 7 * nx)},${f1(cy(t) + 7 * ny)}`;
        dn = `L${f1(cx(t) - 7 * nx)},${f1(cy(t) - 7 * ny)}` + dn;
      }
      s += FK.P(up + dn + 'Z', 'bm') + T(372, 238, 'x 공간', { a: 'start', s: 11 });
      const ax = cx(0.1), ay = cy(0.1), ex = cx(0.86), ey = cy(0.86);
      s += FK.C(ax, ay, 2.6, 'vlh') + ell((x) => x, (y) => y, ex, ey, 9, 6, 0.6, 'bm2');
      s += bx(200, 266, 160, 26, '자료 집합 D', 'bm', 12) + carc(280, 266, 280, 256, 280, 236, d);
      // encoder: data point → small distribution in z space; decoder: point in z space → small distribution in x space
      s += carc(ax - 4, ay - 6, 120, 205, 118, 180, d) + carc(118, 148, 132, 70, 250, 78, d);
      s += carc(304, 122, 430, 112, 440, 148, d) + carc(440, 180, 448, 226, ex + 11, ey + 2, d);
      return FK.fig(560, 300, '변분 오토인코더의 두 공간', s,
        R`Kingma와 Welling(2019)의 VAE 구조 그림을 이 단원의 표기로 다시 그림. 자료 집합은 $\mathbf x$ 공간의 복잡한 모양(띠) 위에 놓여 있습니다. 인코더 $q(\mathbf z\mid\mathbf x,\boldsymbol\phi)$는 자료점 하나를 $\mathbf z$ 공간의 작은 분포(작은 타원)로 보내고, 디코더 $p(\mathbf x\mid\mathbf z,\mathbf w)$는 $\mathbf z$ 공간의 점 하나를 $\mathbf x$ 공간의 작은 분포로 보냅니다. $\mathbf z$ 공간(원)에는 단순한 사전분포 $p(\mathbf z)$가 깔려 있습니다. 원래 그림은 $p_{\boldsymbol\theta}(\mathbf z)$, $q_{\boldsymbol\phi}(\mathbf z\mid\mathbf x)$, $p_{\boldsymbol\theta}(\mathbf x\mid\mathbf z)$로 적습니다.`);
    },
    // 19.2.1 Bishop Fig. 19.8: alternating improvement of the ELBO
    m19ELBO() {
      const lp = (w) => 2.6 - 0.2 * (w - 1) ** 2, g0 = (w) => 0.3 - 0.9 * (w + 0.25) ** 2, g1 = (w) => 1.35 - 0.9 * (w - 0.3) ** 2;
      const w0 = -0.25, w1 = 0.3;
      const panel = (ox, title) => ({ w: 272, h: 260, ox, x: [-1.5, 2.6], y: [-1.3, 2.9], m: [24, 10, 26, 10], ax0: -1.3, noY: true, title, xl: 'w' });
      const pa = Object.assign(panel(0, '(a) w 고정, φ 최적화'), {
        c: [{ f: lp, c: 'rx' }, { f: g0, a: -0.9, b: 0.4, c: 'ld' }, { f: g1, a: -0.75, b: 1.35, c: 'ld' }],
        xt: [[w0, 'w_0']],
        extra: (X, Y) => FK.L(X(w0), Y(-1.3), X(w0), Y(g1(w0)), 'dm ds') + ar(X(w0), Y(g0(w0)), X(w0), Y(g1(w0)) + 3, 'vl')
          + FK.dot(X, Y, w0, g0(w0)) + FK.dot(X, Y, w0, g1(w0))
          + T(X(w0) + 6, Y(g0(w0)) + 46, 'L(w_0, φ_0)', { a: 'start' }) + T(X(w0) - 6, Y(g1(w0)) - 10, 'L(w_0, φ_1)', { a: 'end' })
          + T(X(2.5), Y(lp(2.5)) + 20, 'ln p(x|w)', { a: 'end', c: 'rl' }),
      });
      const pb = Object.assign(panel(288, '(b) φ 고정, w 최적화'), {
        c: [{ f: lp, c: 'rx' }, { f: g1, a: -0.75, b: 1.35, c: 'ld' }],
        xt: [[w0, 'w_0'], [w1, 'w_1']],
        extra: (X, Y) => FK.L(X(w0), Y(-1.3), X(w0), Y(g1(w0)), 'dm ds') + FK.L(X(w1), Y(-1.3), X(w1), Y(g1(w1)), 'dm ds')
          + FK.P(`M${f1(X(w0) + 3)},${f1(Y(g1(w0)) - 9)} Q${f1(X((w0 + w1) / 2))},${f1(Y(g1(w1)) - 16)} ${f1(X(w1) - 4)},${f1(Y(g1(w1)) - 9)}`, 'vl')
          + FK.A(X(w1) - 10, Y(g1(w1)) - 11, X(w1) - 3, Y(g1(w1)) - 8, 'vl', 7)
          + FK.dot(X, Y, w0, g1(w0)) + FK.dot(X, Y, w1, g1(w1))
          + T(X(w0) - 6, Y(g1(w0)) - 12, 'L(w_0, φ_1)', { a: 'end' }) + T(X(w1) + 8, Y(g1(w1)) - 14, 'L(w_1, φ_1)', { a: 'start' })
          + T(X(2.5), Y(lp(2.5)) + 20, 'ln p(x|w)', { a: 'end', c: 'rl' }),
      });
      return FK.G2(560, 260, 'ELBO의 교대 최적화', [pa, pb],
        R`교재 그림 19.8을 다시 그림. (a) 디코더 모수 $\mathbf w_0$를 고정하고 인코더 모수를 $\boldsymbol\phi_0\to\boldsymbol\phi_1$로 바꾸면 하한이 위로 올라갑니다. (b) $\boldsymbol\phi_1$을 고정하고 $\mathbf w$를 바꾸면 하한 곡선을 따라 $\mathbf w_0\to\mathbf w_1$로 올라갑니다. 아래쪽 ELBO 곡선은 위쪽 로그 가능도 곡선보다 늘 아래에 있습니다. 인코더가 참 사후분포를 정확히 맞추지 못하기 때문입니다.`);
    },
    // 19.2.2 VAE with the reparameterization trick and the backward (gradient) path (slides 15, 20)
    m19VAE() {
      let s = '';
      s += T(20, 104, 'x', { c: 'it' }) + ar(28, 100, 46, 100) + bx(48, 78, 66, 44, '인코더 φ', 'bm2', 11);
      s += FK.P('M114,100 L134,100 L134,58 L156,58', 'gd') + FK.A(150, 58, 158, 58, 'gd', 7)
        + FK.P('M134,100 L134,142 L156,142', 'gd') + FK.A(150, 142, 158, 142, 'gd', 7);
      s += T(172, 62, 'μ', { c: 'it' }) + T(176, 146, 'σ²', { c: 'it' });
      s += FK.P('M184,58 L246,58 L246,84', 'gd') + FK.A(246, 78, 246, 86, 'gd', 7)
        + FK.P('M186,142 L222,142 L236,112', 'gd') + FK.A(233, 118, 237, 110, 'gd', 7);
      s += MF.nd(250, 100, 'z', 14) + MF.nd(250, 172, 'ϵ', 13) + ar(250, 159, 250, 116, 'gd');
      s += T(272, 182, 'ϵ ~ N(0, I): 모수 없음', { a: 'start', s: 11 });
      s += ar(264, 100, 302, 100, 'gd') + bx(304, 78, 66, 44, '디코더 w', 'bm2', 11) + ar(370, 100, 392, 100, 'gd');
      s += T(398, 104, 'p(x | z, w)', { a: 'start', c: 'it' });
      // backward path (gradients)
      [[370, 68, 306, 68], [296, 86, 268, 86], [236, 46, 190, 46], [114, 68, 50, 68]].forEach(([x1, y1, x2, y2]) => { s += ar(x1, y1, x2, y2, 'rx'); });
      s += FK.P('M246,120 L232,152 L194,152', 'rx') + FK.A(198, 152, 190, 152, 'rx', 7);
      s += T(338, 58, '기울기', { c: 'rl', s: 11 });
      s += T(470, 46, 'z = σ ⊙ ϵ + μ', { c: 'em' }) + T(470, 66, '∂z/∂μ = 1', { s: 11 }) + T(470, 82, '∂z/∂σ = ϵ', { s: 11 });
      return FK.fig(560, 196, 'VAE와 재매개변수화 기법', s,
        R`인코더(모수 $\boldsymbol\phi$)가 입력 $\mathbf x$에서 평균 $\boldsymbol\mu$와 분산 $\boldsymbol\sigma^2$(실제 출력은 흔히 $\ln\boldsymbol\sigma^2$)을 내고, 따로 뽑은 잡음 $\boldsymbol\epsilon$으로 $\mathbf z=\boldsymbol\sigma\odot\boldsymbol\epsilon+\boldsymbol\mu$를 만들어 디코더(모수 $\mathbf w$)에 넣습니다. 무작위성이 $\boldsymbol\epsilon$에만 있으므로 ‘기울기’ 화살표의 역전파가 디코더에서 $\mathbf z$를 거쳐 $\boldsymbol\mu$, $\boldsymbol\sigma$, 인코더까지 이어집니다.`);
    },
  });
})();
