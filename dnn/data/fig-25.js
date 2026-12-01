/* 25 점수 기반 확산 모델 — 본문 그림 (13주차 월·수요일과 14주차 월요일 판서를 새로 그림) */
(function () {
  const R = String.raw;
  const FK = window.FK;
  const pdf = (m, v) => (x) => Math.exp(-((x - m) ** 2) / (2 * v)) / Math.sqrt(2 * Math.PI * v);

  window.SITE_FIGS = Object.assign(window.SITE_FIGS || {}, {
    // 25.1 a two-bump density and its score: arrows point toward the modes (W13 Mon board 5–7)
    scorefield() {
      const p = (x) => (pdf(-2, 1)(x) + pdf(2, 1)(x)) / 2, sc = (x) => -x + 2 * Math.tanh(2 * x);
      const fill = (X, Y) => { let d = `M${X(-5)},${Y(0)}`; for (let i = 0; i <= 200; i++) { const x = -5 + i / 20; d += `L${X(x)},${Y(p(x))}`; } return FK.P(d + `L${X(5)},${Y(0)}Z`, 'fl'); };
      const arrows = (X, Y) => {
        let s = '';
        for (let x = -4.5; x <= 4.51; x += 0.75) { const L = Math.max(-26, Math.min(26, 11 * sc(x))); if (Math.abs(L) > 4) s += FK.A(X(x), Y(0), X(x) + L, Y(0), 'rx', 7); }
        return s;
      };
      return FK.G2(560, 290, '두 봉우리 분포와 그 score', [
        { ox: 0, oy: 0, w: 560, h: 110, x: [-5, 5], y: [0, 0.23], m: [10, 18, 6, 34], noY: true, xt: [],
          inner: fill, c: [{ f: p, c: 'ld' }], t: [[-4.6, 0.17, 'p(x)', { a: 'start', c: 'it' }]] },
        { ox: 0, oy: 112, w: 560, h: 178, x: [-5, 5], y: [-3.2, 3.2], m: [8, 18, 24, 34], xl: 'x',
          xt: [[-2, '−2'], [2, '2']], yt: [[-2, '−2'], [2, '2']],
          c: [{ f: sc, c: 'ld' }],
          extra: (X, Y) => arrows(X, Y) + FK.dot(X, Y, -1.9987, 0) + FK.dot(X, Y, 1.9987, 0) + FK.dot(X, Y, 0, 0, true) + FK.dot(X, Y, 1, sc(1)),
          t: [[4.9, 2.6, '∇log p(x) = −x + 2tanh 2x', { a: 'end', c: 'it' }], [1.15, 1.35, '0.93', { a: 'start', s: 10 }]] },
      ], R`위: 데이터 분포 $p=\frac12\N(-2,1)+\frac12\N(2,1)$. 아래: 그 score $\nabla\log p(x)=-x+2\tanh2x$(곡선)와 축 위의 화살표(score의 방향과 크기). score는 밀도가 높아지는 쪽을 가리키므로 화살표는 두 봉우리 근처의 영점 $x\approx\pm2$(채운 점)로 모이고, 두 봉우리 사이 $x=0$(빈 점)에서 갈라집니다. $x=1$이면 score는 $0.93$으로 오른쪽 봉우리를 가리킵니다. reverse SDE의 drift는 표본을 이 방향으로 밉니다.`);
    },
    // 25.2 variance of reverse Euler–Maruyama for dX = dW, p₀ = N(0,1): with the score term it follows 1 + t, noise alone grows (W13 Wed board 1–4)
    revvar() {
      const run = (dt, score) => {
        const pts = [[2, 3]];
        let v = 3;
        for (let k = 1; k <= Math.round(2 / dt); k++) { const t = 2 - (k - 1) * dt; v = (score ? (1 - dt / (1 + t)) ** 2 : 1) * v + dt; pts.push([2 - k * dt, v]); }
        return pts;
      };
      const a = run(0.5, true), b = run(0.1, true), c = run(0.5, false);
      return FK.G({ w: 560, h: 250, x: [0, 2.15], y: [0, 5.4], m: [14, 18, 24, 34], label: 'reverse 샘플링의 분산', xl: 't',
        xt: [[0.5, '0.5'], [1, '1'], [1.5, '1.5'], [2, '2']], yt: [[1, '1'], [2, '2'], [3, '3'], [4, '4'], [5, '5']],
        c: [{ f: (t) => 1 + t, c: 'vl' }, { pts: b, c: 'ld ds' }, { pts: a, c: 'ld' }, { pts: c, c: 'rx' }],
        extra: (X, Y) => a.map((q) => FK.dot(X, Y, q[0], q[1])).join('') + c.map((q) => FK.dot(X, Y, q[0], q[1], true)).join('')
          + FK.A(X(1.4), Y(5.2), X(0.8), Y(5.2), 'dm', 7) + FK.T(X(1.45), Y(5.2) + 4, '거꾸로 가는 시간', { a: 'start', s: 10 })
          + FK.legend(X(1.2), Y(1.9), [['vl', '참 분산 1 + t'], ['ld', 'score 항 포함, Δt = 0.5'], ['ld ds', 'score 항 포함, Δt = 0.1'], ['rx', '노이즈만, Δt = 0.5']]),
        cap: R`forward 과정 $dX_t=dW_t$, $p_0=\N(0,1)$이면 $p_t=\N(0,1+t)$입니다. $t=2$에서 $\N(0,3)$으로 출발해 reverse Euler–Maruyama로 $t=0$까지 간 표본의 분산(오른쪽에서 왼쪽으로 읽음). score 항을 넣으면 분산이 참값 $1+t$를 따라 줄고, $t=0$에서 $\Delta t=0.5$는 $1.26$, $\Delta t=0.1$은 $1.05$로 $1$에 다가갑니다. 노이즈만 더하면 분산은 걸음마다 $\Delta t$씩 커져 $5$가 됩니다.` });
    },
    // 25.3 conditional scores for data ±1 and the true score as their posterior mix (W13 Wed board 5–9)
    scoremix() {
      const sc = (x) => -x + Math.tanh(x);
      return FK.G({ w: 560, h: 260, x: [-3, 3], y: [-3.3, 3.3], m: [14, 18, 24, 34], label: '조건부 score와 진짜 score', xl: 'x', ax0: -3.3, ay0: -3, hg: [0], vg: [0],
        xt: [[-2, '−2'], [-1, '−1'], [1, '1'], [2, '2']], yt: [[-2, '−2'], [-1, '−1'], [1, '1'], [2, '2']],
        c: [{ f: (x) => -(x - 1), c: 'rx' }, { f: (x) => -(x + 1), c: 'rx ds' }, { f: sc, c: 'ld' }],
        extra: (X, Y) => FK.dot(X, Y, 0.5, sc(0.5)) + FK.dot(X, Y, 0.5, 0.5, true) + FK.dot(X, Y, 0.5, -1.5, true) + FK.L(X(0.5), Y(0.5), X(0.5), Y(-1.5), 'dm ds')
          + FK.legend(X(0.95), Y(3.0), [['ld', '진짜 score −x + tanh x'], ['rx', 'x_0 = 1일 때 −(x − 1)'], ['rx ds', 'x_0 = −1일 때 −(x + 1)']]),
        t: [[0.6, -0.75, '−0.038', { a: 'start', s: 10 }]],
        cap: R`데이터가 $\pm1$ 두 점이고 $X_t=X_0+\varepsilon$($\gamma_t=1$, $\sigma_t^2=1$)일 때. 조건부 score $-(x-x_0)$(두 직선)는 각자 자기 데이터 점을 가리키고, 진짜 score $-x+\tanh x$(굵은 선)는 두 직선을 사후 확률 $P(X_0=1\mid x)=\frac{1+\tanh x}2$로 섞은 평균입니다. $x=0.5$에서 이 확률은 $0.731$이고 score는 $0.731\cdot0.5+0.269\cdot(-1.5)=-0.038$입니다(세로 점선 위의 세 점). DSM은 직선 하나씩을 목표로 주지만, 제곱 오차를 최소로 만드는 것은 그 평균인 굵은 선입니다.` });
    },
    // 25.4 ideal loss (a+1)² and the SSM loss a² + 2a for s(x) = ax, X ~ N(0,1): same minimizer (W14 Mon board 1–5)
    ssmloss() {
      return FK.G({ w: 560, h: 240, x: [-3, 1], y: [-1.4, 4.4], m: [14, 18, 24, 34], label: '두 손실의 최소점', xl: 'a', ay0: -3, vg: [0],
        xt: [[-2, '−2'], [-1, '−1'], [1, '1']], yt: [[-1, '−1'], [1, '1'], [2, '2'], [3, '3'], [4, '4']],
        c: [{ f: (a) => (a + 1) ** 2, c: 'ld' }, { f: (a) => a * a + 2 * a, c: 'rx' }],
        extra: (X, Y) => FK.dot(X, Y, -1, 0) + FK.dot(X, Y, -1, -1, true) + FK.dimv(X(-2.2), Y(1.44), Y(0.44), '1')
          + FK.legend(X(-1.9), Y(4.0), [['ld', '이상적인 손실 (a + 1)²'], ['rx', 'SSM 손실 a² + 2a']]),
        cap: R`1차원 데이터 $X\sim\N(0,1)$과 모델 $s(x)=ax$. 진짜 score는 $-x$이고, 이상적인 손실 $\E(aX+X)^2=(a+1)^2$와 SSM 손실 $\E[s(X)^2+2s'(X)]=a^2+2a$는 모든 $a$에서 $1$만큼 차이 나므로 최소점 $a=-1$(점)이 같습니다. SSM 손실은 데이터 표본만으로 계산되는 대신 음수가 될 수 있습니다. 값이 아니라 최소점이 같다는 것이 요점입니다.` });
    },
    // 25.5 mean factor γ_t and variance σ_t² of VE and VP with σ = √2, β = 1 (W14 Mon board 5–7)
    vevp() {
      const pan = (ox, o) => Object.assign({ ox, oy: 0, w: 280, h: 240, x: [0, 2.6], m: [22, 14, 24, 34], xl: 't', xt: [[1, '1'], [2, '2']] }, o);
      return FK.G2(560, 240, 'VE와 VP의 평균 배율과 분산', [
        pan(0, { y: [0, 1.25], title: '평균 배율 γ_t', yt: [[0.5, '0.5'], [1, '1']],
          c: [{ f: () => 1, b: 2.35, c: 'rx' }, { f: (t) => Math.exp(-t), b: 2.35, c: 'ld' }],
          t: [[2.1, 1.08, 'VE', { c: 'rl' }], [2.1, 0.27, 'VP', { c: 'lb' }]] }),
        pan(280, { y: [0, 5.4], title: '분산 σ_{t}²', hg: [1], yt: [[1, '1'], [2, '2'], [3, '3'], [4, '4'], [5, '5']],
          c: [{ f: (t) => 2 * t, c: 'rx' }, { f: (t) => 1 - Math.exp(-2 * t), c: 'ld' }],
          t: [[2.0, 4.6, 'VE: 2t', { a: 'end', c: 'rl' }], [2.1, 1.35, 'VP: 1 − exp(−2t)', { a: 'end', c: 'lb' }]] }),
      ], R`$\sigma=\sqrt2$, $\beta=1$일 때 조건부 분포 $\N(\gamma_tX_0,\sigma_t^2I)$의 두 값. 왼쪽: VE는 $\gamma_t=1$이라 데이터가 줄지 않고, VP는 $\gamma_t=e^{-t}$로 줄어듭니다. 오른쪽: VE의 분산 $\sigma^2t=2t$는 끝없이 커지고, VP의 분산 $1-e^{-2t}$는 $\frac{\sigma^2}{2\beta}=1$(가로 점선)에 머뭅니다. 작은 $t$에서는 두 분산이 기울기 $\sigma^2=2$로 같게 출발합니다. 둘 다 $X_t=\gamma_tX_0+\sigma_t\varepsilon$로 한 번에 뽑습니다.`);
    },
    // 25.6 the weight 1/σ_t² of the score loss blows up near t = 0; λ = σ_t² makes it 1 (W14 Mon board 7–9)
    epsweight() {
      const v = (t) => 1 - Math.exp(-2 * t);
      return FK.G({ w: 560, h: 240, x: [0, 2.1], y: [0, 8.4], m: [14, 18, 24, 34], label: 'score 손실의 가중치', xl: 't',
        xt: [[0.5, '0.5'], [1, '1'], [1.5, '1.5'], [2, '2']], yt: [[1, '1'], [2, '2'], [4, '4'], [6, '6'], [8, '8']],
        c: [{ f: (t) => 1 / v(t), a: 0.01, b: 2.1, n: 600, c: 'rx' }, { f: (t) => 1 / Math.sqrt(v(t)), a: 0.01, b: 2.1, n: 600, c: 'ld' }, { f: () => 1, c: 'vl' }],
        extra: (X, Y) => FK.dot(X, Y, 0.1, 1 / v(0.1)) + FK.legend(X(0.9), Y(7.6), [['rx', 'λ = 1일 때 가중치 1/σ_{t}²'], ['ld', '조건부 score의 크기 배율 1/σ_t'], ['vl', 'λ = σ_{t}²일 때 가중치 1']]),
        t: [[0.14, 1 / v(0.1) + 0.2, 't = 0.1: 5.5', { a: 'start', s: 10 }]],
        cap: R`VP($\beta=1$, $\sigma=\sqrt2$, $\sigma_t^2=1-e^{-2t}$)에서 ε-매개변수화한 손실의 가중치 $\lambda/\sigma_t^2$. $\lambda=1$이면 가중치 $1/\sigma_t^2$이 $t\to0$에서 터집니다. $t=0.1$이면 $5.5$, $t=0.01$이면 $50.5$입니다. 조건부 score $-\varepsilon/\sigma_t$의 크기도 $1/\sigma_t$배로 커집니다. $\lambda=\sigma_t^2$로 고르면 가중치가 $1$이 되어 모든 시각이 같은 크기로 손실에 들어갑니다.` });
    },
  });
})();
