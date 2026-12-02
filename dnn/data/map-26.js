/* 논리 지도 — 26 샘플링과 DDPM. 학습한 ε_θ를 reverse SDE와 확률 흐름 ODE에 넣는 길, 그리고 Tweedie 공식이
   작은 노이즈 근사를 거쳐 DDPM의 reverse 모델이 되고, forward의 한 번에 뽑기와 만나 노이즈 예측 손실과 샘플링 식으로 모이는 길을 그립니다. */
window.EM = window.EM || { chapters: [], exams: [] };
EM.maps = EM.maps || [];
(function () {
  const R = String.raw;
  EM.maps.push({
    n: 26,
    easy: R`
학습한 노이즈 예측망 $\varepsilon_\theta$는 score $-\varepsilon_\theta/\sigma_t$를 줍니다. 이것을 **reverse SDE**에 넣으면 노이즈를 빼고 다시 조금 넣는 걸음으로 샘플을 만들고, 노이즈 없이 score를 반만 쓰는 **확률 흐름 ODE**로도 같은 분포를 얻습니다.

**Tweedie 공식**은 노이즈 낀 관측에서 깨끗한 값의 조건부 평균을 score로 씁니다. 노이즈가 작으면 사후분포 전체가 그 평균을 중심으로 한 **가우시안**에 가깝습니다.

DDPM은 시간을 정수로 끊습니다. **forward 사슬**의 노이즈는 독립이라 합쳐지고, $X_t$를 **한 번에 뽑을** 수 있습니다. forward 한 걸음에 Tweedie를 쓰면 **reverse 모델** $\N(\mu,\beta_tI)$가 나오고, 그 평균을 맞추는 손실은 **노이즈 예측 손실**이 됩니다. 마지막으로 $\mu_\theta$를 $\varepsilon_\theta$로 써서 $T$번 걸으면 **샘플링**입니다.`,
    easyEn: R`
A trained noise predictor $\varepsilon_\theta$ gives the score $-\varepsilon_\theta/\sigma_t$. Putting it into the **reverse SDE** makes samples by steps that remove noise and add a little back, and the **probability flow ODE**, which has no noise and uses half the score, gives the same distribution.

**Tweedie's formula** writes the conditional mean of the clean value given a noisy observation through the score. When the noise is small, the whole posterior is close to a **Gaussian** centred at that mean.

DDPM cuts time into integers. The noises of the **forward chain** are independent and merge, so $X_t$ can be **sampled in one shot**. Applying Tweedie to one forward step gives the **reverse model** $\N(\mu,\beta_tI)$, and the loss that matches its mean becomes a **noise-prediction loss**. Finally, writing $\mu_\theta$ through $\varepsilon_\theta$ and walking $T$ steps is **sampling**.`,
    nodes: [
      { id: 'epsrev', role: 'res', k: '26.1', at: ':::key reverse SDE의 ε 형태', t: R`ε로 쓴 reverse SDE`, en: R`Reverse SDE in ε-form`,
        d: R`drift $\frac{\sigma^2}{\sigma_t}\varepsilon_\theta-\beta\bar X$, 거꾸로 Euler–Maruyama.`,
        dEn: R`Drift $\frac{\sigma^2}{\sigma_t}\varepsilon_\theta-\beta\bar X$, backward Euler–Maruyama.` },
      { id: 'pfode', role: 'alt', k: '26.1', at: ':::key 확률 흐름 ODE', t: R`확률 흐름 ODE`, en: R`Probability flow ODE`,
        d: R`노이즈 없이 score를 반만. 주변 분포가 같습니다.`,
        dEn: R`No noise, half the score. Same marginals.` },
      { id: 'tw', role: 'tool', k: '26.2', at: ':::key Tweedie 공식', t: R`Tweedie 공식`, en: R`Tweedie's formula`,
        d: R`$\E[X\mid y]=\frac1\gamma(y+\sigma^2\nabla\log p_Y)$.`,
        dEn: R`$\E[X\mid y]=\frac1\gamma(y+\sigma^2\nabla\log p_Y)$.` },
      { id: 'fwd', role: 'def', k: '26.3', at: ':::key DDPM의 forward 과정', t: R`forward 사슬`, en: R`Forward chain`,
        d: R`$X_t=\sqrt{1-\beta_t}X_{t-1}+\sqrt{\beta_t}Z_t$.`,
        dEn: R`$X_t=\sqrt{1-\beta_t}X_{t-1}+\sqrt{\beta_t}Z_t$.` },
      { id: 'shot', role: 'tool', k: '26.3', at: ':::key DDPM의 한 번에 뽑기', t: R`한 번에 뽑기`, en: R`One-shot sampling`,
        d: R`$X_t=\sqrt{\bar\alpha_t}X_0+\sqrt{1-\bar\alpha_t}\varepsilon$.`,
        dEn: R`$X_t=\sqrt{\bar\alpha_t}X_0+\sqrt{1-\bar\alpha_t}\varepsilon$.` },
      { id: 'post', role: 'step', k: '26.4', at: ':::key 작은 노이즈의 사후분포', t: R`작은 노이즈의 사후분포`, en: R`Posterior at small noise`,
        d: R`평균은 Tweedie, 공분산 $\frac{\sigma^2}{\gamma^2}I$.`,
        dEn: R`Mean from Tweedie, covariance $\frac{\sigma^2}{\gamma^2}I$.` },
      { id: 'rev', role: 'res', k: '26.4', at: ':::key DDPM의 reverse 모델', t: R`reverse 모델`, en: R`Reverse model`,
        d: R`$\N(\mu(x_t,t),\beta_tI)$, $\mu=\frac{x_t+\beta_t\nabla\log p_t}{\sqrt{1-\beta_t}}$.`,
        dEn: R`$\N(\mu(x_t,t),\beta_tI)$, $\mu=\frac{x_t+\beta_t\nabla\log p_t}{\sqrt{1-\beta_t}}$.` },
      { id: 'loss', role: 'fix', k: '26.5', at: ':::key DDPM 학습', t: R`노이즈 예측 손실`, en: R`Noise-prediction loss`,
        d: R`$\tilde\lambda_t\lVert\varepsilon_\theta-\varepsilon\rVert^2$, $\tilde\lambda_t=\lambda_t\frac{\beta_t^2}{\alpha_t(1-\bar\alpha_t)}$.`,
        dEn: R`$\tilde\lambda_t\lVert\varepsilon_\theta-\varepsilon\rVert^2$, $\tilde\lambda_t=\lambda_t\frac{\beta_t^2}{\alpha_t(1-\bar\alpha_t)}$.` },
      { id: 'samp', role: 'res', k: '26.5', at: ':::key DDPM 샘플링', t: R`DDPM 샘플링`, en: R`DDPM sampling`,
        d: R`$X_{t-1}=\frac1{\sqrt{\alpha_t}}(X_t-\frac{\beta_t}{\sqrt{1-\bar\alpha_t}}\varepsilon_\theta)+\sqrt{\beta_t}Z$.`,
        dEn: R`$X_{t-1}=\frac1{\sqrt{\alpha_t}}(X_t-\frac{\beta_t}{\sqrt{1-\bar\alpha_t}}\varepsilon_\theta)+\sqrt{\beta_t}Z$.` },
    ],
    rows: [['epsrev', 'tw'], ['pfode', 'post', 'fwd'], ['rev', 'shot'], ['loss'], ['samp']],
    edges: [
      ['epsrev', 'pfode', R`노이즈를 빼면`, R`drop the noise`],
      ['tw', 'post', R`작은 σ에서`, R`at small σ`],
      ['fwd', 'shot', R`독립 노이즈를 합쳐`, R`merge independent noises`],
      ['post', 'rev', R`한 걸음에 적용`, R`apply to one step`],
      ['rev', 'loss', R`평균을 맞춘다`, R`match the mean`],
      ['shot', 'loss', R`조건부 score`, R`conditional score`],
      ['loss', 'samp', R`ε_θ로 평균`, R`mean from ε_θ`],
    ],
  });
})();
