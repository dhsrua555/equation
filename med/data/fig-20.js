/* 20 확산 모델 — 본문 그림 (강의 Ch20 슬라이드의 도식을 다시 그리고, 1차원 예로 확산·역확산을 직접 계산해 그림) */
(function () {
  const R = String.raw;
  const FK = window.FK, MF = window.MF;
  const T = FK.T;
  const SQ2PI = Math.sqrt(2 * Math.PI);
  const npdf = (x, m, v) => Math.exp(-((x - m) ** 2) / (2 * v)) / Math.sqrt(v) / SQ2PI;
  // a 1-D "data density": mixture of Gaussians [weight, mean, sd]
  const MIX = [[0.45, -1.3, 0.22], [0.3, 0.5, 0.18], [0.25, 1.7, 0.25]];
  // q(z_t) = Σ π_k N(√α μ_k, α s_k² + 1 − α) (the diffusion kernel applied to every component)
  const qt = (z, a) => MIX.reduce((s, [p, m, sd]) => s + p * npdf(z, Math.sqrt(a) * m, a * sd * sd + 1 - a), 0);
  // exact noise predictor ε*(z, t) = −√(1−α) ∂/∂z ln q_t(z)
  function epsStar(z, a) {
    let num = 0, den = 0;
    MIX.forEach(([p, m, sd]) => { const v = a * sd * sd + 1 - a, w = p * npdf(z, Math.sqrt(a) * m, v); den += w; num += w * (-(z - Math.sqrt(a) * m) / v); });
    return -Math.sqrt(1 - a) * num / den;
  }
  // curved arrow: quadratic Bézier from (x1,y1) to (x2,y2) through control (cx,cy), head at the end
  function carrow(x1, y1, cx, cy, x2, y2, cls) {
    const ex = x2 - 0.12 * (x2 - cx), ey = y2 - 0.12 * (y2 - cy);
    return FK.P(`M${x1},${y1} Q${cx},${cy} ${ex},${ey}`, cls) + FK.A(ex, ey, x2, y2, cls.split(' ')[0], 9);
  }
  // grey image as one path per grey level, runs merged (MF.pix writes a rect per pixel: too big for five panels)
  function gpix(x0, y0, cell, g, lv = 16) {
    const by = {}, q = (v) => Math.round(Math.min(1, Math.max(0, v)) * (lv - 1));
    g.forEach((row, i) => {
      for (let j = 0; j < row.length;) {
        let k = j + 1; while (k < row.length && q(row[k]) === q(row[j])) k++;
        (by[q(row[j])] = by[q(row[j])] || []).push(`M${j} ${i}h${k - j}v1h${j - k}z`); j = k;
      }
    });
    let s = `<g transform="translate(${x0},${y0}) scale(${cell})" shape-rendering="crispEdges">`;
    for (const l in by) { const c = Math.round(255 * l / (lv - 1)); s += `<path style="fill:rgb(${c},${c},${c});stroke:none" d="${by[l].join('')}"/>`; }
    return s + `</g><rect class="dm" x="${x0}" y="${y0}" width="${cell * g[0].length}" height="${cell * g.length}"/>`;
  }

  window.SITE_FIGS = Object.assign(window.SITE_FIGS || {}, {
    // 20.1 the probabilistic graphical model of the diffusion process (slide 7)
    m20Chain() {
      const y = 132, r = 24, xs = { x: 54, a: 210, b: 350, T: 506 };
      let s = '';
      s += FK.C(xs.x, y, r, 'bm2') + T(xs.x, y + 5, 'x', { c: 'it' });
      [['a', 'z_{t−1}'], ['b', 'z_t'], ['T', 'z_T']].forEach(([k, lab]) => { s += FK.C(xs[k], y, r, 'nd') + T(xs[k], y + 5, lab, { c: 'it' }); });
      // forward arrows
      s += FK.A(xs.x + r, y, 112, y, 'rx') + T(130, y + 4, '· · ·', { c: 'em' }) + FK.A(148, y, xs.a - r, y, 'rx');
      s += FK.A(xs.a + r, y, xs.b - r, y, 'rx');
      s += FK.A(xs.b + r, y, 408, y, 'rx') + T(426, y + 4, '· · ·', { c: 'em' }) + FK.A(444, y, xs.T - r, y, 'rx');
      s += T((xs.a + xs.b) / 2, y - 8, 'q(z_t | z_{t−1})', { c: 'it', s: 12 });
      // conditional reverse (dashed, above) and learned reverse (below)
      s += carrow(xs.b - 4, y - r, (xs.a + xs.b) / 2, y - 92, xs.a + 4, y - r - 1, 'vl ds');
      s += T((xs.a + xs.b) / 2, y - 84, 'q(z_{t−1} | z_t, x)', { c: 'it', s: 12 });
      s += carrow(xs.b - 4, y + r, (xs.a + xs.b) / 2, y + 92, xs.a + 4, y + r + 1, 'ld');
      s += T((xs.a + xs.b) / 2, y + 90, 'p(z_{t−1} | z_t, w)', { c: 'it', s: 12 });
      // notes
      s += T(18, 34, '조건부 역방향 분포: 계산 가능,', { a: 'start', s: 11 }) + T(18, 49, '학습 목표를 정한다', { a: 'start', s: 11 });
      s += T(400, 70, '순방향 = 잡음 과정', { a: 'start', s: 11, c: 'rl' }) + T(400, 85, '= 인코더 (고정)', { a: 'start', s: 11, c: 'rl' });
      s += T(400, 196, '역방향 = 디코더', { a: 'start', s: 11, c: 'lb' }) + T(400, 211, '학습할 모델', { a: 'start', s: 11, c: 'lb' });
      return FK.fig(560, 236, '확산 과정의 확률 그래프 모형', s,
        R`확산 과정의 그래프 모형. 실선 화살표의 마르코프 사슬 $q(\mathbf z_t|\mathbf z_{t-1})$이 영상 $\mathbf x$에 잡음을 조금씩 더하는 **순방향 과정(인코더)**이고, 아래의 $p(\mathbf z_{t-1}|\mathbf z_t,\mathbf w)$가 그 과정을 거꾸로 되돌리도록 **학습하는 디코더**입니다. 위의 점선 $q(\mathbf z_{t-1}|\mathbf z_t,\mathbf x)$는 깨끗한 영상 $\mathbf x$를 알 때의 역방향 분포로, 닫힌 꼴로 계산되어 학습 목표를 정해 줍니다.`);
    },

    // 20.1.1 a phantom image noised by the diffusion kernel at several t (slides 3, 6)
    m20Strip() {
      const n = 24, cell = 88 / 24, W = n * cell, gap = 22, x0 = 20, y0 = 26;
      const r = MF.rng(20);
      const img = [];
      for (let i = 0; i < n; i++) {
        const row = [];
        for (let j = 0; j < n; j++) {
          const d = Math.hypot(i - 11.5, j - 11.5), l = Math.hypot(i - 9.25, j - 14.5);
          let v = d < 9.3 ? 0.78 : 0.08;
          if (l < 2.85) v = 0.32;
          row.push(2 * v - 1);
        }
        img.push(row);
      }
      const eps = img.map((row) => row.map(() => MF.normal(r)));
      const steps = [[0, 1], [100, 0.897], [250, 0.524], [500, 0.0786], [1000, 0.00004]];
      let s = '';
      steps.forEach(([t, a], k) => {
        const x = x0 + k * (W + gap);
        const g = img.map((row, i) => row.map((v, j) => (Math.sqrt(a) * v + Math.sqrt(1 - a) * eps[i][j] + 1) / 2));
        s += gpix(x, y0, cell, g);
        s += T(x + W / 2, y0 + W + 18, t ? `z_{${t}}` : 'x', { c: 'it' });
        s += T(x + W / 2, y0 + W + 34, t ? `α_t = ${a < 0.001 ? '0.00004' : a}` : 'α_0 = 1', { s: 11 });
        if (k < steps.length - 1) s += FK.A(x + W + 3, y0 + W / 2, x + W + gap - 3, y0 + W / 2, 'rx', 7);
      });
      s += T(280, 14, '순방향 확산: 같은 잡음 ε을 써서 z_t = √α_t x + √(1−α_t) ε', { s: 11, c: 'em' });
      return FK.fig(560, 166, '팬텀 영상에 확산 커널로 잡음을 더한 모습', s,
        R`밝은 원판 안에 어두운 병변이 있는 $24\times24$ 팬텀 영상($[-1,1]$로 정규화)에 확산 커널 $\mathbf z_t=\sqrt{\alpha_t}\mathbf x+\sqrt{1-\alpha_t}\boldsymbol\epsilon$을 적용했습니다. $\alpha_t$는 DDPM의 선형 스케줄($\beta_1=10^{-4}$에서 $\beta_{1000}=0.02$까지, $T=1000$)의 값입니다. $t=250$에서 이미 병변이 흐려지고, $t=500$에서는 윤곽만 남으며, $t=1000$에서는 표준 가우시안 잡음과 구별되지 않습니다.`);
    },

    // 20.1.1 signal and noise coefficients of the linear DDPM schedule
    m20Kernel() {
      const Tn = 1000, al = [1];
      for (let t = 1; t <= Tn; t++) al.push(al[t - 1] * (1 - (1e-4 + (0.02 - 1e-4) * (t - 1) / (Tn - 1))));
      const A = (t) => al[Math.max(0, Math.min(Tn, Math.round(t)))];
      return FK.G({ w: 560, h: 240, x: [0, 1000], y: [0, 1.08], m: [14, 24, 30, 40], label: '선형 스케줄의 신호 계수와 잡음 계수',
        xt: [[0, '0'], [250, '250'], [500, '500'], [750, '750'], [1000, '1000']], yt: [[0.5, '0.5'], [1, '1']], xl: 't', vg: [260], hg: [Math.SQRT1_2],
        c: [{ f: (t) => Math.sqrt(A(t)), c: 'ld' }, { f: (t) => Math.sqrt(1 - A(t)), c: 'rx' }],
        t: [[600, 0.33, '√α_t  (x의 계수)', { a: 'start', c: 'lb' }], [560, 0.88, '√(1−α_t)  (ε의 계수)', { a: 'start', c: 'rl' }], [270, 0.06, 't ≈ 260: α_t = ½', { a: 'start', s: 11 }]],
        cap: R`DDPM의 선형 스케줄 $\beta_t$ ($10^{-4}\to0.02$, $T=1000$)에서 $\mathbf x$의 계수 $\sqrt{\alpha_t}$와 잡음의 계수 $\sqrt{1-\alpha_t}$. 두 계수의 제곱합은 늘 1입니다(분산 보존). $t\approx260$에서 신호와 잡음의 분산이 같아지고($\alpha_t=\tfrac12$, 가로 점선 $\sqrt{1/2}$), $t=1000$에서는 $\sqrt{\alpha_T}\approx0.006$이라 $\mathbf x$의 흔적이 거의 없습니다.` });
    },

    // 20.2 why small noise increments (slide 13): reverse conditional for large and small β
    m20Small() {
      const zt = -1.0, rows = [[0.6, '큰 β_t = 0.6'], [0.05, '작은 β_t = 0.05']];
      const prior = (z) => MIX.reduce((s, [p, m, sd]) => s + p * npdf(z, m, sd * sd), 0);
      const ps = [];
      rows.forEach(([b, lab], k) => {
        const oy = 6 + k * 150;
        const lik = (z) => npdf(zt, Math.sqrt(1 - b) * z, b);
        let Z = 0; for (let i = 0; i <= 1200; i++) { const z = -3.5 + 7 * i / 1200; Z += lik(z) * prior(z) * 7 / 1200; }
        const post = (z) => lik(z) * prior(z) / Z;
        let zm = 0, pm = 0; for (let i = 0; i <= 600; i++) { const z = -3.5 + 7 * i / 600; if (post(z) > pm) { pm = post(z); zm = z; } }
        const top = Math.max(1.0, pm) * 1.1;
        const g = (z) => npdf(z, 0, b);
        ps.push({ w: 196, h: 140, ox: 0, oy, x: [-2.6, 2.6], y: [0, 1.95], m: [20, 10, 26, 16], axes: true, noY: true,
          xt: [[0, 'z_{t−1}']], c: [{ f: g, c: 'ld' }], title: lab,
          t: [[1.0, 1.3, 'q(z_t | z_{t−1})', { a: 'start', s: 11 }], [2.5, 0.08, 'z_t', { a: 'end', s: 11, c: 'it' }]] });
        ps.push({ w: 364, h: 140, ox: 196, oy, x: [-3.2, 3.2], y: [0, top], m: [20, 14, 26, 16], axes: true, noY: true,
          xt: [[zt, 'z_t']], c: [{ f: prior, c: 'rx' }, { f: post, c: 'ld' }],
          t: [[2.25, prior(1.7) + 0.24 * top, 'q(z_{t−1})', { a: 'start', s: 11, c: 'rl' }], [zm - 0.3, pm * 0.8, 'q(z_{t−1} | z_t)', { a: 'end', s: 11, c: 'lb' }], [3.15, 0.12 * top, 'z_{t−1}', { a: 'end', s: 11, c: 'it' }]] });
      });
      return FK.G2(560, 306, '노이즈 증분이 작아야 하는 이유', ps,
        R`(왼쪽) 순방향 한 단계 $q(z_t|z_{t-1})$: 평균 $\sqrt{1-\beta_t}\,z_{t-1}$, 분산 $\beta_t$인 가우시안. (오른쪽) 봉우리가 셋인 $q(z_{t-1})$(주황)과 베이즈 정리 $q(z_{t-1}|z_t)\propto q(z_t|z_{t-1})q(z_{t-1})$로 구한 역방향 분포(파랑), $z_t=-1$. $\beta_t$가 크면 가능도가 넓어 역방향 분포가 여러 봉우리를 가지지만, $\beta_t$가 작으면 가능도가 좁아 $q(z_{t-1})$이 그 안에서 거의 일정하므로 역방향 분포가 가우시안 하나에 가깝습니다.`);
    },

    // 20.2.4 one training step of a DDPM (slide 15)
    m20Train() {
      const b = (x, y, w, h, lab, cls) => MF.box(x, y, w, h, lab, cls);
      let s = '';
      s += b(14, 22, 92, 30, 'x ~ D', 'bm') + b(14, 82, 92, 30, 't ~ {1,…,T}', 'bm') + b(14, 142, 92, 30, 'ε ~ N(ε | 0, I)', 'bm');
      s += b(146, 64, 150, 48, '', 'bm2') + T(221, 84, 'z_t = √α_t x', { s: 12 }) + T(221, 101, '+ √(1−α_t) ε', { s: 12 });
      s += b(336, 64, 92, 48, '', 'bm2') + T(382, 84, 'g(z_t, w, t)', { s: 12 }) + T(382, 101, 'U-Net', { s: 11 });
      s += b(462, 64, 86, 48, '', 'bm') + T(505, 84, '‖g − ε‖²', { s: 12 }) + T(505, 101, '손실 L(w)', { s: 11 });
      s += FK.A(106, 37, 146, 74, 'ax', 7) + FK.A(106, 97, 146, 90, 'ax', 7) + FK.A(106, 157, 146, 104, 'ax', 7);
      s += FK.A(296, 88, 336, 88, 'ax', 7) + FK.A(428, 88, 462, 88, 'ax', 7);
      // t into the network, ε into the loss
      s += FK.P('M106,97 L126,97 L126,132 L360,132', 'dm') + FK.A(360, 132, 360, 112, 'dm', 7);
      s += FK.P('M106,157 L505,157', 'dm') + FK.A(505, 157, 505, 112, 'dm', 7);
      // optimizer feedback
      s += FK.P('M505,64 L505,40 L382,40', 'ld ds') + FK.A(382, 40, 382, 64, 'ld', 8) + T(444, 34, '옵티마이저 한 걸음 → w', { s: 11, c: 'lb' });
      return FK.fig(560, 186, 'DDPM 학습 한 단계의 자료 흐름', s,
        R`DDPM 학습 알고리즘의 한 반복. 자료 $\mathbf x$, 시점 $t$, 잡음 $\boldsymbol\epsilon$을 뽑아 확산 커널로 $\mathbf z_t$를 바로 만들고, 망 $\mathbf g(\mathbf z_t,\mathbf w,t)$가 **더해진 잡음 전체** $\boldsymbol\epsilon$을 맞히도록 제곱오차를 줄입니다. $t$는 망의 입력으로도 들어가므로 한 망이 모든 단계를 맡습니다.`);
    },

    // 20.2.5 DDPM sampling trajectories with the exact noise predictor of a 1-D mixture
    m20Paths() {
      const Tn = 100, beta = [0], al = [1];
      for (let t = 1; t <= Tn; t++) { beta.push(0.0015 + (0.12 - 0.0015) * (t - 1) / (Tn - 1)); al.push(al[t - 1] * (1 - beta[t])); }
      const r = MF.rng(2026);
      const paths = [];
      for (let k = 0; k < 12; k++) {
        let z = MF.normal(r);
        const pts = [[0, z]];
        for (let t = Tn; t >= 2; t--) {
          const mu = (z - beta[t] / Math.sqrt(1 - al[t]) * epsStar(z, al[t])) / Math.sqrt(1 - beta[t]);
          z = mu + Math.sqrt(beta[t]) * MF.normal(r);
          pts.push([Tn - t + 1, z]);
        }
        z = (z - beta[1] / Math.sqrt(1 - al[1]) * epsStar(z, al[1])) / Math.sqrt(1 - beta[1]);
        pts.push([Tn, z]);
        paths.push(pts);
      }
      const p0 = (z) => qt(z, 1), pT = (z) => npdf(z, 0, 1);
      const side = (f, x0, sc) => { const pts = []; for (let i = 0; i <= 240; i++) { const z = -3 + 6 * i / 240; pts.push([x0 + sc * f(z), z]); } return pts; };
      return FK.G({ w: 560, h: 270, x: [-26, 128], y: [-3, 3], m: [18, 10, 30, 10], axes: false,
        c: [...paths.map((p, k) => ({ pts: p, c: k === 4 ? 'ld' : 'dm' })), { pts: side(pT, -4, -48), c: 'rx' }, { pts: side(p0, 104, 13), c: 'rx' }],
        extra: (X, Y) => FK.L(X(0), Y(-3), X(0), Y(3), 'ax') + FK.L(X(100), Y(-3), X(100), Y(3), 'ax')
          + T(X(0), Y(-3) + 16, 'z_T (t = 100)', { s: 11 }) + T(X(100), Y(-3) + 16, 'x (t = 0)', { s: 11 }) + T(X(50), Y(-3) + 16, '역방향 단계 →', { s: 11 })
          + T(X(-14), Y(2.6), 'N(z_T | 0, 1)', { s: 11, c: 'rl' }) + T(X(116), Y(2.6), 'p(x)', { s: 11, c: 'rl' }),
        cap: R`1차원 자료 분포 $p(x)$(오른쪽, 봉우리 셋)에 대해 DDPM 표본 생성을 실제로 돌린 경로 12개($T=100$). 망 대신 이 분포의 **정확한** 잡음 예측 $\epsilon^\star(z,t)=-\sqrt{1-\alpha_t}\,\partial_z\ln q(z_t)$를 넣었습니다. 표준 가우시안(왼쪽)에서 출발한 경로가 매 단계 $\boldsymbol\mu$로 조금 옮기고 $\sqrt{\beta_t}\boldsymbol\epsilon$만큼 흔들리기를 반복하다가, 마지막 몇십 단계에서 봉우리 하나를 골라 정착합니다.` });
    },

    // 20.4.1 classifier guidance on a 1-D two-class problem
    m20Guide() {
      const px = (x) => 0.5 * npdf(x, -1, 1) + 0.5 * npdf(x, 1, 1);
      const pc = (x) => 1 / (1 + Math.exp(-2 * x));
      const guided = (lam) => {
        let Z = 0; for (let i = 0; i <= 1600; i++) { const x = -6 + 12 * i / 1600; Z += px(x) * pc(x) ** lam * 12 / 1600; }
        return (x) => px(x) * pc(x) ** lam / Z;
      };
      const g1 = guided(1), g3 = guided(3), g8 = guided(8);
      return FK.G({ w: 560, h: 250, x: [-4, 5], y: [0, 0.62], m: [14, 16, 26, 20], noY: true,
        xt: [[-1, '−1'], [0, '0'], [1, '1'], [2, '2'], [3, '3']], xl: 'x',
        c: [{ f: px, c: 'dm ds' }, { f: g1, c: 'dm' }, { f: g3, c: 'ld' }, { f: g8, c: 'rx' }],
        t: [[-2.9, 0.2, 'p(x)', { s: 11 }], [-0.2, 0.36, 'λ = 1: p(x | c)', { a: 'end', s: 11 }], [1.75, 0.5, 'λ = 3', { a: 'start', s: 11, c: 'lb' }], [2.4, 0.4, 'λ = 8', { a: 'start', s: 11, c: 'rl' }]],
        cap: R`두 클래스 $p(x|c{=}0)=\N(x|-1,1)$, $p(x|c{=}1)=\N(x|1,1)$을 반씩 섞은 $p(x)$(점선)에 분류기 유도를 걸면 표본 분포가 $p(x)\,p(c{=}1|x)^\lambda$에 비례합니다. $\lambda=1$이 조건부 분포 $p(x|c{=}1)$이고, $\lambda$를 키우면 분포가 다른 클래스에서 멀어지는 쪽으로 밀리며 좁아집니다. 클래스에 더 “전형적인” 표본을 얻는 대신 다양성을 잃는 것입니다.` });
    },
  });
})();
