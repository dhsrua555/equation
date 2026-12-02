/* 26 샘플링과 DDPM — 본문 그림 (14주차 수요일 판서를 바탕으로 새로 그림) */
(function () {
  const R = String.raw;
  const FK = window.FK;
  // DDPM linear schedule: β from 1e-4 to 0.02 over T = 1000 steps; abar[t] = ∏_{s ≤ t} (1 − β_s)
  const abar = [1];
  for (let t = 1; t <= 1000; t++) abar.push(abar[t - 1] * (1 - (1e-4 + (0.02 - 1e-4) * (t - 1) / 999)));

  window.SITE_FIGS = Object.assign(window.SITE_FIGS || {}, {
    // 26.2 Tweedie posterior mean for data ±2 (σ = 1) vs a Gaussian prior with the same variance (W14 Wed board 2–4)
    tweedie() {
      const m2 = (y) => 2 * Math.tanh(2 * y);
      return FK.G({ w: 560, h: 260, x: [-3, 3], y: [-3.2, 3.2], m: [14, 18, 24, 34], label: 'Tweedie 공식으로 구한 조건부 평균', xl: 'y', ax0: -3.2, ay0: -3, hg: [0], vg: [0],
        xt: [[-2, '−2'], [-1, '−1'], [1, '1'], [2, '2']], yt: [[-2, '−2'], [2, '2']],
        c: [{ f: (y) => y, c: 'vl' }, { f: (y) => 0.8 * y, c: 'rx' }, { f: m2, c: 'ld' }],
        extra: (X, Y) => FK.dot(X, Y, 1, m2(1)) + FK.dot(X, Y, 1, 0.8, true)
          + FK.legend(X(0.3), Y(-1.4), [['ld', '데이터 ±2 (반반)'], ['rx', '가우시안 데이터, 분산 4'], ['vl', '관측값 그대로']]),
        t: [[1.1, m2(1) + 0.35, '1.928', { a: 'start', s: 10 }], [1.1, 0.45, '0.8', { a: 'start', s: 10 }]],
        cap: R`$Y=X+Z$에서 Tweedie 공식 $\E[X\mid Y=y]=y+\nabla\log p_Y(y)$로 구한 노이즈 제거 값. 데이터가 $\pm2$ 두 점이면(굵은 선) $p_Y$의 score가 $-y+2\tanh2y$라서 평균은 $2\tanh2y$이고, $y=1$에서 $1.928$로 데이터 점 $2$ 쪽으로 강하게 끌립니다. 같은 분산 $4$의 가우시안 데이터면(가는 선) 평균은 $0.8y$로 직선입니다. 대각선은 노이즈를 빼지 않은 관측값 $y$입니다. 두 곡선 모두 score만으로 계산했고 $p_X$는 쓰지 않았습니다.` });
    },
    // 26.3 the data share √ᾱ_t and the noise share √(1 − ᾱ_t) of the DDPM linear schedule (W14 Wed board 5–6)
    ddpmsched() {
      const pts = (f) => abar.map((a, t) => [t, f(a)]).filter((q, t) => t % 5 === 0);
      const cst = []; for (let t = 0; t <= 1000; t += 10) cst.push([t, Math.sqrt(0.99 ** t)]);
      return FK.G({ w: 560, h: 250, x: [0, 1000], y: [0, 1.08], m: [14, 18, 24, 34], label: 'DDPM 선형 일정의 두 몫', xl: 't',
        xt: [[250, '250'], [500, '500'], [750, '750'], [1000, '1000']], yt: [[0.5, '0.5'], [1, '1']],
        c: [{ pts: cst, c: 'ld ds' }, { pts: pts((a) => Math.sqrt(1 - a)), c: 'rx' }, { pts: pts(Math.sqrt), c: 'ld' }],
        extra: (X, Y) => FK.dot(X, Y, 250, Math.sqrt(abar[250])) + FK.dot(X, Y, 500, Math.sqrt(abar[500])) + FK.dot(X, Y, 1000, Math.sqrt(abar[1000]))
          + FK.legend(X(560), Y(0.62), [['ld', '데이터의 몫 (선형 일정)'], ['rx', '노이즈의 몫 (선형 일정)'], ['ld ds', '데이터의 몫 (β = 0.01 고정)']]),
        t: [[232, 0.68, '0.724', { a: 'end', s: 10 }], [512, Math.sqrt(abar[500]) + 0.06, '0.280', { a: 'start', s: 10 }], [990, 0.13, '0.006', { a: 'end', s: 10 }]],
        cap: R`DDPM 논문의 선형 일정($\beta_t$가 $10^{-4}$에서 $0.02$까지, $T=1000$)에서 $X_t=\sqrt{\bar\alpha_t}X_0+\sqrt{1-\bar\alpha_t}\,\varepsilon$의 두 계수. 데이터의 몫 $\sqrt{\bar\alpha_t}$(굵은 선)은 $t=250$에서 $0.724$, $t=500$에서 $0.280$, $t=1000$에서 $0.006$입니다. 두 몫의 제곱의 합은 늘 $1$이고, 두 몫이 $\frac1{\sqrt2}$로 같아지는 곳은 $t\approx260$입니다. $\beta$를 $0.01$로 고정하면(점선) 처음에 더 빨리 줄지만 $t=1000$에도 $0.007$이 남습니다.` });
    },
    // 26.4 the reverse-step variance for p₀ = N(0, 4): exact posterior variance vs β/α and β (W14 Wed board 4, 6)
    revkvar() {
      const ex = (b) => (4 * b) / (4 * (1 - b) + b);
      return FK.G({ w: 560, h: 240, x: [0, 0.3], y: [0, 0.45], m: [14, 18, 24, 34], label: '역방향 걸음의 분산', xl: 'β',
        xt: [[0.1, '0.1'], [0.2, '0.2'], [0.3, '0.3']], yt: [[0.1, '0.1'], [0.2, '0.2'], [0.3, '0.3'], [0.4, '0.4']],
        c: [{ f: (b) => b / (1 - b), c: 'rx' }, { f: (b) => b, c: 'vl' }, { f: ex, c: 'ld' }],
        extra: (X, Y) => FK.dot(X, Y, 0.19, ex(0.19)) + FK.dot(X, Y, 0.19, 0.19, true)
          + FK.legend(X(0.012), Y(0.42), [['ld', '정확한 사후 분산'], ['rx', '작은 노이즈 근사 β/α'], ['vl', 'DDPM이 쓰는 β']]),
        t: [[0.182, ex(0.19) + 0.02, '0.222', { a: 'end', s: 10 }], [0.198, 0.15, '0.19', { a: 'start', s: 10 }]],
        cap: R`$p_0=\N(0,4)$에서 한 걸음 $X_1=\sqrt{\alpha}X_0+\sqrt\beta Z$를 보고 $X_0$을 짐작할 때의 분산. 정확한 값 $\frac{4\beta}{4\alpha+\beta}$(굵은 선)와 작은 노이즈 근사 $\frac\beta\alpha$, DDPM이 쓰는 $\beta$는 $\beta\to0$에서 같은 기울기 $1$로 출발합니다. $\beta=0.19$이면 $0.222$ 대 $0.19$로 $14\,\%$ 차이가 나고, $\beta=0.01$이면 $0.01008$ 대 $0.01$입니다. 평균은 Tweedie로 언제나 정확하므로, 걸음을 작게 해야 하는 이유는 분산과 가우시안 모양입니다.` });
    },
  });
})();
