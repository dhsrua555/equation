/* 24 확률 미분방정식 — 본문 그림 (12주차 영상 1·2와 13주차 월요일 판서를 새로 그림) */
(function () {
  const R = String.raw;
  const FK = window.FK;
  // deterministic N(0, 1) draws (mulberry32 + Box–Muller), so every load draws the same paths
  const gauss = (seed) => {
    let a = seed >>> 0;
    const u = () => { a = (a + 0x6d2b79f5) >>> 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
    return () => Math.sqrt(-2 * Math.log(1 - u())) * Math.cos(2 * Math.PI * u());
  };
  // Euler–Maruyama path of dX = −βX dt + σ dW on [0, n·h]
  const emPath = (x0, beta, sig, h, n, seed) => {
    const z = gauss(seed), pts = [[0, x0]];
    let x = x0;
    for (let k = 1; k <= n; k++) { x += -beta * x * h + sig * Math.sqrt(h) * z(); pts.push([k * h, x]); }
    return pts;
  };

  window.SITE_FIGS = Object.assign(window.SITE_FIGS || {}, {
    // 24.1 the vector field u(x) = −θx and its flow e^{−θt}x₀ (W12 video 1)
    flowfield() {
      const field = (X, Y) => {
        let s = '';
        for (let i = 0; i < 13; i++) for (let j = -6; j <= 6; j++) {
          const t = 0.12 + i * 0.25, x = j * 0.5;
          if ((t > 1.5 && x > 2.2) || (t > 1.8 && x < -1.4)) continue;
          const dx = X(t + 0.1) - X(t), dy = Y(x - 0.1 * x) - Y(x), k = 6 / Math.hypot(dx, dy);
          s += FK.L(X(t) - dx * k, Y(x) - dy * k, X(t) + dx * k, Y(x) + dy * k, 'dm');
        }
        return s;
      };
      return FK.G({ w: 560, h: 260, x: [0, 3.2], y: [-3.3, 3.3], m: [14, 18, 24, 34], label: '벡터장 −θx와 그 흐름', xl: 't', yl: 'x', ax0: -3.3, hg: [0],
        xt: [[Math.LN2, 'ln2/θ'], [1, '1'], [2, '2'], [3, '3']], yt: [[-2, '−2'], [-1, '−1'], [1, '1'], [2, '2'], [3, '3']],
        inner: field,
        c: [3, -1.2, -2, -3].map((x0) => ({ f: (t) => x0 * Math.exp(-t), c: 'ld' })).concat([{ f: (t) => 2 * Math.exp(-t), c: 'vl' }]),
        extra: (X, Y) => FK.L(X(Math.LN2), Y(0), X(Math.LN2), Y(1), 'dm ds') + FK.L(X(0), Y(1), X(Math.LN2), Y(1), 'dm ds') + FK.dot(X, Y, Math.LN2, 1) + FK.dot(X, Y, 0, 2)
          + FK.legend(X(1.9), Y(-2.1), [['vl', 'x_0 = 2의 궤적'], ['ld', '다른 출발점의 궤적']]),
        t: [[2.2, 2.7, 'ψ_{t}(x_{0}) = exp(−θt) x_{0}', { c: 'it' }]],
        cap: R`벡터장 $u_t(x)=-\theta x$($\theta=1$)의 방향(짧은 선)과 흐름 $\psi_t(x_0)=e^{-\theta t}x_0$의 궤적(곡선). 어느 출발점이든 원점으로 지수적으로 끌려가고, 원점까지의 거리는 시간 $\ln2/\theta\approx0.69$마다 반으로 줄어듭니다(점: $x_0=2$의 궤적이 $1$을 지나는 곳). 궤적끼리 만나지 않는 것이 흐름의 유일성입니다.` });
    },
    // 24.2 Euler and Heun with h = 0.5 on u(x) = −x, x₀ = 1 against the true e^{−t} (W12 video 1)
    eulerheun() {
      const h = 0.5, eu = [[0, 1]], he = [[0, 1]];
      for (let k = 1; k <= 4; k++) { eu.push([k * h, eu[k - 1][1] * (1 - h)]); he.push([k * h, he[k - 1][1] * (1 - h + (h * h) / 2)]); }
      return FK.G({ w: 560, h: 250, x: [0, 2.15], y: [0, 1.1], m: [14, 18, 24, 34], label: 'Euler와 Heun의 걸음', xl: 't',
        xt: [[0.5, '0.5'], [1, '1'], [1.5, '1.5'], [2, '2']], yt: [[0.5, '0.5'], [1, '1']],
        c: [{ f: (t) => Math.exp(-t), a: 0, b: 2.15, c: 'vl' }, { pts: he, c: 'ld' }, { pts: eu, c: 'rx' }],
        extra: (X, Y) => he.map((p) => FK.dot(X, Y, p[0], p[1])).join('') + eu.map((p) => FK.dot(X, Y, p[0], p[1], true)).join('')
          + FK.legend(X(1.2), Y(0.98), [['vl', '참 해 exp(−t)'], ['ld', 'Heun (h = 0.5)'], ['rx', 'Euler (h = 0.5)']]),
        t: [[0.5, 0.7, '0.625', { s: 10, c: 'lb' }], [0.5, 0.4, '0.5', { s: 10, c: 'rl' }]],
        cap: R`$u_t(x)=-x$, $x_0=1$을 간격 $h=0.5$로 네 걸음 푼 결과. Euler는 한 걸음마다 $1-h=0.5$배, Heun은 $1-h+\frac{h^2}2=0.625$배가 되고 참 해는 $e^{-0.5}\approx0.607$배입니다. $t=2$에서 오차는 Euler가 $0.073$, Heun이 $0.017$입니다. Heun은 끝점의 화살표를 한 번 더 계산해 $h^2$ 항까지 맞춥니다.` });
    },
    // 24.3 Brownian paths and the ±2√t envelope (W12 video 2)
    bmpaths() {
      const n = 400, cls = ['ld', 'rx', 'vl', 'ld', 'rx'], seeds = [118, 135, 101, 152, 271];
      const paths = cls.map((_, p) => {
        const z = gauss(seeds[p]), pts = [[0, 0]];
        let w = 0;
        for (let k = 1; k <= n; k++) { w += Math.sqrt(1 / n) * z(); pts.push([k / n, w]); }
        return pts;
      });
      return FK.G({ w: 560, h: 250, x: [0, 1.05], y: [-2.7, 2.7], m: [14, 18, 24, 34], label: '브라운 운동의 경로', xl: 't', ax0: -2.7, hg: [0],
        xt: [[0.25, '0.25'], [0.5, '0.5'], [0.75, '0.75'], [1, '1']], yt: [[-2, '−2'], [-1, '−1'], [1, '1'], [2, '2']],
        c: paths.map((pts, i) => ({ pts, c: cls[i] })).concat([{ f: (t) => 2 * Math.sqrt(t), a: 0, b: 1.05, c: 'dm ds' }, { f: (t) => -2 * Math.sqrt(t), a: 0, b: 1.05, c: 'dm ds' }]),
        t: [[0.97, 2.35, '+2√t', { s: 10 }], [0.97, -2.5, '−2√t', { s: 10 }]],
        cap: R`표준 브라운 운동의 경로 다섯 개. 간격 $h=1/400$마다 독립인 걸음 $\sqrt h\,\epsilon$을 더해 그렸습니다. 시각 $t$에서 $W_t\sim\N(0,t)$이므로 점선 $\pm2\sqrt t$ 안에 약 $95\,\%$의 경로가 들어옵니다. 경로는 이어져 있지만 어디서나 꺾여 있어서, 간격을 줄여도 매끄러워지지 않습니다.` });
    },
    // 24.5 one Euler–Maruyama step: the drift move X + hu, then a Gaussian of variance hσ² (W12 video 2)
    emsteps() {
      const h = 0.1, beta = 1, sig = 1, pts = emPath(2, beta, sig, h, 10, 7);
      const k = 4, xk = pts[k][1], m = xk * (1 - beta * h), s = sig * Math.sqrt(h), tk = k * h, t1 = tk + h;
      const bell = [];
      for (let i = 0; i <= 60; i++) { const x = m - 3 * s + (6 * s * i) / 60; bell.push([t1 + 0.11 * Math.exp(-(((x - m) / s) ** 2) / 2), x]); }
      return FK.G({ w: 560, h: 250, x: [0, 1.08], y: [-0.4, 2.6], m: [14, 18, 24, 34], label: 'Euler–Maruyama의 한 걸음', xl: 't',
        xt: [[0.2, '0.2'], [0.4, '0.4'], [0.6, '0.6'], [0.8, '0.8'], [1, '1']], yt: [[1, '1'], [2, '2']],
        c: [{ f: (t) => 2 * Math.exp(-t), a: 0, b: 1.08, c: 'dm ds' }, { pts, c: 'ld' }, { pts: bell, c: 'rx' }],
        extra: (X, Y) => pts.map((p) => FK.dot(X, Y, p[0], p[1])).join('')
          + FK.L(X(t1), Y(m - 3 * s), X(t1), Y(m + 3 * s), 'dm')
          + FK.A(X(tk), Y(xk), X(t1), Y(m), 'vl', 7) + FK.dot(X, Y, t1, m, true)
          + FK.T(X(tk) - 4, Y(xk) - 8, 'X_k', { a: 'end', c: 'em' })
          + FK.T(X(t1) - 6, Y(m + 2.2 * s), '평균 X_k + h u', { a: 'end', s: 10 })
          + FK.T(X(t1) - 6, Y(m - 2.2 * s), '표준편차 √h σ', { a: 'end', s: 10 }),
        t: [[0.8, 1.25, '평균 2exp(−t)', { s: 10 }]],
        cap: R`$dX_t=-X_t\,dt+dW_t$($\beta=1$, $\sigma=1$)를 $X_0=2$에서 간격 $h=0.1$로 푼 경로 하나(점). $t=0.4$에서 $0.5$로 가는 한 걸음을 떼어 보면, 먼저 벡터장을 따라 $X_k+h\,u(X_k)$로 옮기고(화살표, 빈 점) 그 둘레에서 $\N\big(X_k+h\,u(X_k),\,h\sigma^2\big)$를 뽑습니다(옆으로 누운 종 모양). 점선은 참 평균 $2e^{-t}$입니다.` });
    },
    // 24.6 OU paths from two starts forget where they began (W12 video 2, W13 Mon board 4–5)
    oupaths() {
      const sd = (t) => Math.sqrt(1 - Math.exp(-2 * t));
      const up = [1, 2, 3].map((p) => emPath(3, 1, Math.SQRT2, 0.01, 300, 200 + p));
      const dn = [1, 2, 3].map((p) => emPath(-2, 1, Math.SQRT2, 0.01, 300, 300 + p));
      const band = (x0) => [{ f: (t) => x0 * Math.exp(-t) + 2 * sd(t), c: 'dm ds' }, { f: (t) => x0 * Math.exp(-t) - 2 * sd(t), c: 'dm ds' }, { f: (t) => x0 * Math.exp(-t), c: 'vl' }];
      return FK.G({ w: 560, h: 270, x: [0, 3.1], y: [-4, 4.2], m: [14, 18, 24, 34], label: 'OU 과정의 경로', xl: 't', hg: [2, 0, -2], ax0: -4,
        xt: [[1, '1'], [2, '2'], [3, '3']], yt: [[-3, '−3'], [-2, '−2'], [-1, '−1'], [1, '1'], [2, '2'], [3, '3']],
        c: up.map((pts) => ({ pts, c: 'ld' })).concat(dn.map((pts) => ({ pts, c: 'rx' })), band(3), band(-2)),
        extra: (X, Y) => FK.legend(X(1.75), Y(3.7), [['ld', 'X_0 = 3에서 출발'], ['rx', 'X_0 = −2에서 출발']]),
        cap: R`OU 과정 $dX_t=-X_t\,dt+\sqrt2\,dW_t$($\beta=1$, $\sigma=\sqrt2$)를 $X_0=3$(위에서 출발)과 $X_0=-2$(아래에서 출발)에서 Euler–Maruyama($h=0.01$)로 세 경로씩 그렸습니다. 굵은 선은 평균 $e^{-t}X_0$, 점선은 평균 $\pm2\sigma_t$이고 $\sigma_t^2=1-e^{-2t}$입니다. $t=3$이면 평균에 출발점의 $e^{-3}\approx5\,\%$만 남아 두 띠가 정상 분포 $\N(0,1)$의 $\pm2$(가로 점선) 안으로 겹칩니다.` });
    },
    // 24.7 the Fokker–Planck solution of the same OU: the density moves to 0 and settles at N(0, 1) (W13 Mon board 1–4)
    fpdensity() {
      const pdf = (m, v) => (x) => Math.exp(-((x - m) ** 2) / (2 * v)) / Math.sqrt(2 * Math.PI * v);
      const pt = (t) => pdf(3 * Math.exp(-t), 0.09 * Math.exp(-2 * t) + 1 - Math.exp(-2 * t));
      const ts = [[0, 'rx'], [0.2, 'ld'], [0.5, 'ld'], [1, 'ld'], [3, 'vl']];
      const lab = (t) => { const m = 3 * Math.exp(-t); return t ? [m - 0.08, pt(t)(m) + 0.03, 't = ' + t, { a: 'end', s: 10 }] : [m, pt(t)(m) + 0.06, 't = 0', { s: 10 }]; };
      return FK.G({ w: 560, h: 250, x: [-3.2, 4.4], y: [0, 1.45], m: [14, 18, 24, 14], label: 'Fokker–Planck 방정식의 해', xl: 'x', noY: true,
        xt: [[-2, '−2'], [-1, '−1'], [0, '0'], [1, '1'], [2, '2'], [3, '3']],
        c: [{ f: pdf(0, 1), c: 'dm ds' }].concat(ts.map(([t, c]) => ({ f: pt(t), n: 500, c }))),
        t: ts.map(([t]) => lab(t)).concat([[-2.3, 0.3, 'N(0, 1)', { s: 10 }]]),
        cap: R`같은 OU 과정($\beta=1$, $\sigma=\sqrt2$)에서 출발 밀도가 $\N(3,0.3^2)$일 때 Fokker–Planck 방정식의 해 $p_t=\N\big(3e^{-t},\,0.09e^{-2t}+1-e^{-2t}\big)$. 수송 항 $-\partial_x(fp)$는 봉우리를 원점으로 옮기며 좁히고, 확산 항 $\partial_x^2p$는 넓힙니다. 두 효과가 맞는 폭에서 멈춘 것이 정상 분포 $\N(0,1)$(점선)이고, $t=3$의 곡선은 이미 그것과 거의 겹칩니다.` });
    },
  });
})();
