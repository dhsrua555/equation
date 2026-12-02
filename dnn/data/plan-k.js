/* 증명의 길잡이 — 26단원의 증명. 형식은 plan-a.js와 같습니다:
   쉬운 요약(easy)과 단계(nodes), 각 단계의 at은 한국어 본문에서 그 단계가 시작하는 조각의 첫머리입니다. */
window.EM = window.EM || { chapters: [], exams: [] };
EM.plans = EM.plans || {};
(function () {
  const R = String.raw;
  Object.assign(EM.plans, {
    // ───── 26
    'ch26-epssample': {
      easy: R`reverse SDE의 score 자리에 $-\varepsilon_\theta/\sigma_t$를 넣고, 시간을 거꾸로 가므로 drift를 빼는 걸음으로 적습니다.`,
      easyEn: R`Put $-\varepsilon_\theta/\sigma_t$ in the score slot of the reverse SDE, and write a step that subtracts the drift because time runs backward.`,
      nodes: [
        { id: 'sub', at: '**대입.**', t: R`drift $\frac{\sigma^2}{\sigma_t}\varepsilon_\theta-\beta\bar X$`, en: R`Drift $\frac{\sigma^2}{\sigma_t}\varepsilon_\theta-\beta\bar X$`,
          d: R`$-g^2s_\theta=\frac{\sigma^2}{\sigma_t}\varepsilon_\theta$.`, dEn: R`$-g^2s_\theta=\frac{\sigma^2}{\sigma_t}\varepsilon_\theta$.` },
        { id: 'step', at: '**거꾸로 한 걸음.**', t: 'drift를 빼고 노이즈를 더한다', en: 'Subtract the drift, add noise',
          d: R`drift 안의 값은 모두 시각 $t_k$에서 잽니다.`, dEn: R`Everything inside the drift is evaluated at time $t_k$.` },
        { id: 'start', at: '**출발점.**', t: R`$\bar X_T\sim\N(\mathbf 0,\sigma_T^2I)$`, en: R`$\bar X_T\sim\N(\mathbf 0,\sigma_T^2I)$`,
          d: R`$\gamma_T\approx0$이면 데이터가 남지 않습니다.`, dEn: R`With $\gamma_T\approx0$ no data is left.` },
      ],
    },
    'ch26-pfode': {
      easy: R`Fokker–Planck 방정식의 확산 항을 score로 다시 쓰면 노이즈 없는 흐름의 연속 방정식이 됩니다. 같은 방정식, 같은 출발이면 같은 분포입니다.`,
      easyEn: R`Rewriting the diffusion term of the Fokker–Planck equation through the score turns it into the continuity equation of a noise-free flow. Same equation and same start give the same distribution.`,
      nodes: [
        { id: 'fp', at: '**SDE의 방정식.**', t: 'Fokker–Planck', en: 'Fokker–Planck',
          d: R`$\partial_tp=-\nabla\cdot(fp)+\frac{g^2}2\Delta p$.`, dEn: R`$\partial_tp=-\nabla\cdot(fp)+\frac{g^2}2\Delta p$.` },
        { id: 'lap', at: '**라플라시안 바꾸기.**', t: R`$\Delta p=\nabla\cdot(p\nabla\log p)$`, en: R`$\Delta p=\nabla\cdot(p\nabla\log p)$`,
          d: R`확산 항이 drift 항으로 들어갑니다.`, dEn: R`The diffusion term moves into the drift term.` },
        { id: 'ode', at: '**ODE의 방정식.**', t: '연속 방정식', en: 'Continuity equation',
          d: R`노이즈 없는 흐름은 $g=0$인 Fokker–Planck를 따릅니다.`, dEn: R`A noise-free flow follows Fokker–Planck with $g=0$.` },
        { id: 'same', at: '**같은 해.**', t: R`$q_t=p_t$`, en: R`$q_t=p_t$`,
          d: '출발이 같고 해가 하나뿐이면 같습니다.', dEn: 'Same start and a unique solution give equality.' },
        { id: 'ou', at: '**OU의 경우.**', t: R`drift $\frac{\sigma^2}{2\sigma_t}\varepsilon_\theta-\beta x$`, en: R`Drift $\frac{\sigma^2}{2\sigma_t}\varepsilon_\theta-\beta x$`,
          d: 'score 계수가 SDE의 절반입니다.', dEn: 'The score coefficient is half that of the SDE.' },
      ],
    },
    'ch26-tweedie': {
      easy: R`주변 밀도를 적분으로 쓰고 $y$로 미분하면, 가우시안의 미분이 $x$를 끌어내 조건부 평균이 나옵니다. $p_Y$로 나누면 score가 됩니다.`,
      easyEn: R`Write the marginal density as an integral and differentiate in $y$: the Gaussian's derivative pulls out $x$, which produces the conditional mean. Dividing by $p_Y$ gives the score.`,
      nodes: [
        { id: 'marg', at: '**주변 밀도.**', t: R`$p_Y=\int p_X\phi_\sigma(y-x)\,dx$`, en: R`$p_Y=\int p_X\phi_\sigma(y-x)\,dx$`,
          d: R`$p_{Y\mid X}(y\mid x)=\phi_\sigma(y-x)$.`, dEn: R`$p_{Y\mid X}(y\mid x)=\phi_\sigma(y-x)$.` },
        { id: 'diff', at: '**적분 안에서 미분.**', t: '(I)과 (II)로 나누기', en: 'Split into (I) and (II)',
          d: R`$\nabla\phi_\sigma(u)=-\frac{u}{\sigma^2}\phi_\sigma(u)$.`, dEn: R`$\nabla\phi_\sigma(u)=-\frac{u}{\sigma^2}\phi_\sigma(u)$.` },
        { id: 'two', at: '**둘째 적분.**', t: R`(II) $=p_Y\,\E[X\mid y]$`, en: R`(II) $=p_Y\,\E[X\mid y]$`,
          d: '결합 밀도를 조건부 밀도로 다시 씁니다.', dEn: 'Rewrite the joint density through the conditional density.' },
        { id: 'div', at: '**나누기.**', t: R`$\E[X\mid y]=y+\sigma^2\nabla\log p_Y$`, en: R`$\E[X\mid y]=y+\sigma^2\nabla\log p_Y$`,
          d: R`$\nabla p_Y/p_Y=\nabla\log p_Y$.`, dEn: R`$\nabla p_Y/p_Y=\nabla\log p_Y$.` },
        { id: 'gam', at: '**일반 γ.**', t: R`$\gamma$로 나누기`, en: R`Divide by $\gamma$`,
          d: R`$\gamma X$를 깨끗한 변수로 봅니다.`, dEn: R`Treat $\gamma X$ as the clean variable.` },
      ],
    },
    'ch26-tweedievar': {
      easy: R`한 번 더 미분하면 $(X-y)$의 이차 모멘트가 나오고, $\log$의 헤시안으로 바꾸면 평균의 제곱이 빠져 공분산이 남습니다.`,
      easyEn: R`Differentiating once more brings out the second moment of $(X-y)$, and switching to the Hessian of $\log$ subtracts the squared mean, leaving the covariance.`,
      nodes: [
        { id: 'd2', at: '**둘째 미분.**', t: R`$\nabla^2\phi_\sigma$`, en: R`$\nabla^2\phi_\sigma$`,
          d: '곱의 미분입니다.', dEn: 'The product rule.' },
        { id: 'post', at: '**사후 기댓값으로.**', t: R`$\nabla^2p_Y/p_Y$`, en: R`$\nabla^2p_Y/p_Y$`,
          d: '평균 증명과 같은 결합 밀도 항등식을 씁니다.', dEn: 'The same joint-density identity as in the mean proof.' },
        { id: 'log', at: '**로그로.**', t: '공분산이 남는다', en: 'The covariance remains',
          d: R`$\nabla^2\log p=\frac{\nabla^2p}p-\frac{\nabla p\nabla p^T}{p^2}$.`, dEn: R`$\nabla^2\log p=\frac{\nabla^2p}p-\frac{\nabla p\nabla p^T}{p^2}$.` },
        { id: 'gam', at: '**일반 γ.**', t: R`$\gamma^2$으로 나누기`, en: R`Divide by $\gamma^2$`,
          d: R`$\Var[\gamma X\mid Y]=\gamma^2\Var[X\mid Y]$.`, dEn: R`$\Var[\gamma X\mid Y]=\gamma^2\Var[X\mid Y]$.` },
        { id: 'chk', at: '**확인.**', t: '가우시안 사후 분산', en: 'Gaussian posterior variance',
          d: R`$\frac{a\sigma^2}{a+\sigma^2}$.`, dEn: R`$\frac{a\sigma^2}{a+\sigma^2}$.` },
      ],
    },
    'ch26-abar': {
      easy: R`두 걸음을 합치면 독립인 두 가우시안 노이즈가 하나로 합쳐집니다. 같은 일을 귀납으로 되풀이하면 노이즈 분산이 $1-\bar\alpha_t$가 됩니다.`,
      easyEn: R`Combining two steps merges two independent Gaussian noises into one. Repeating this by induction makes the noise variance $1-\bar\alpha_t$.`,
      nodes: [
        { id: 'two', at: '**두 걸음.**', t: '대입', en: 'Substitute',
          d: R`$X_{t-1}$을 $X_{t-2}$로 씁니다.`, dEn: R`Write $X_{t-1}$ through $X_{t-2}$.` },
        { id: 'sum', at: '**독립 가우시안의 합.**', t: R`분산 $1-\alpha_t\alpha_{t-1}$`, en: R`Variance $1-\alpha_t\alpha_{t-1}$`,
          d: '독립이어야 분산이 더해집니다.', dEn: 'Variances add only for independent noises.' },
        { id: 'ind', at: '**귀납.**', t: R`분산 $1-\bar\alpha_t$`, en: R`Variance $1-\bar\alpha_t$`,
          d: R`$\alpha_t(1-\bar\alpha_{t-1})+1-\alpha_t$.`, dEn: R`$\alpha_t(1-\bar\alpha_{t-1})+1-\alpha_t$.` },
        { id: 'cond', at: '**조건부 분포.**', t: R`$q(X_t\mid X_0)$`, en: R`$q(X_t\mid X_0)$`,
          d: R`$X_0$을 고정합니다.`, dEn: R`Fix $X_0$.` },
      ],
    },
    'ch26-postgauss': {
      easy: R`가능도 인자는 폭 $\sigma/\gamma$의 좁은 가우시안입니다. 그 안에서 사전분포의 로그를 일차식으로 보면, 평균만 옮긴 가우시안이 됩니다.`,
      easyEn: R`The likelihood factor is a narrow Gaussian of width $\sigma/\gamma$. Inside it the log prior is nearly linear, which only shifts the mean of the Gaussian.`,
      nodes: [
        { id: 'bayes', at: '**베이즈 규칙.**', t: R`폭 $\sigma/\gamma$`, en: R`Width $\sigma/\gamma$`,
          d: R`가능도는 $x^*=y/\gamma$ 둘레의 좁은 가우시안입니다.`, dEn: R`The likelihood is a narrow Gaussian around $x^*=y/\gamma$.` },
        { id: 'lin', at: '**사전분포를 일차로.**', t: '일차 전개', en: 'Linear expansion',
          d: R`버린 항은 $O(\sigma^2/\gamma^2)$입니다.`, dEn: R`The dropped term is $O(\sigma^2/\gamma^2)$.` },
        { id: 'sq', at: '**제곱 완성.**', t: R`공분산 $\frac{\sigma^2}{\gamma^2}I$`, en: R`Covariance $\frac{\sigma^2}{\gamma^2}I$`,
          d: '평균만 옮겨집니다.', dEn: 'Only the mean moves.' },
        { id: 'mean', at: '**평균은 Tweedie로.**', t: '정확한 평균을 쓴다', en: 'Use the exact mean',
          d: R`공분산은 Tweedie 분산의 1차 항입니다.`, dEn: R`The covariance is the leading term of the Tweedie variance.` },
        { id: 'ex', at: '**가우시안 예.**', t: R`비 $1-O(\sigma^2)$`, en: R`Ratio $1-O(\sigma^2)$`,
          d: '정확한 분산과 비교합니다.', dEn: 'Compare with the exact variance.' },
      ],
    },
    'ch26-revkernel': {
      easy: R`forward 한 걸음이 Tweedie의 $Y=\gamma X+\sigma Z$ 모양이라, 평균은 Tweedie가 정확히 주고 공분산은 작은 노이즈 근사로 $\beta_t$입니다.`,
      easyEn: R`One forward step has Tweedie's shape $Y=\gamma X+\sigma Z$, so Tweedie gives the mean exactly and the small-noise approximation gives the covariance $\beta_t$.`,
      nodes: [
        { id: 'match', at: '**모양 맞추기.**', t: R`$\gamma=\sqrt{1-\beta_t}$, $\sigma^2=\beta_t$`, en: R`$\gamma=\sqrt{1-\beta_t}$, $\sigma^2=\beta_t$`,
          d: R`$p_Y=p_t$.`, dEn: R`$p_Y=p_t$.` },
        { id: 'mean', at: '**평균.**', t: R`$\mu(x_t,t)$`, en: R`$\mu(x_t,t)$`,
          d: '정확합니다.', dEn: 'Exact.' },
        { id: 'cov', at: '**공분산.**', t: R`$\frac{\beta_t}{1-\beta_t}\approx\beta_t$`, en: R`$\frac{\beta_t}{1-\beta_t}\approx\beta_t$`,
          d: '1차까지 맞습니다.', dEn: 'Correct to first order.' },
        { id: 'chk', at: '**정상 분포에서 확인.**', t: R`$\N(\sqrt{\alpha_t}x_t,\beta_t)$`, en: R`$\N(\sqrt{\alpha_t}x_t,\beta_t)$`,
          d: '결합 가우시안으로 정확히 계산합니다.', dEn: 'Computed exactly from the joint Gaussian.' },
      ],
    },
    'ch26-ddpmloss': {
      easy: R`평균의 차이는 score의 차이에 $\frac{\beta_t}{\sqrt{\alpha_t}}$를 곱한 것입니다. score 차이는 DSM으로 조건부 score와의 차이로 바꾸고, 그것을 노이즈로 쓰면 가중치 $\tilde\lambda_t$가 나옵니다.`,
      easyEn: R`The mean difference is the score difference times $\frac{\beta_t}{\sqrt{\alpha_t}}$. DSM replaces the score difference by one against the conditional score, and writing that through the noise produces the weight $\tilde\lambda_t$.`,
      nodes: [
        { id: 'mu', at: '**평균의 차이.**', t: R`$\frac{\beta_t^2}{\alpha_t}\lVert s_\theta-\nabla\log p_t\rVert^2$`, en: R`$\frac{\beta_t^2}{\alpha_t}\lVert s_\theta-\nabla\log p_t\rVert^2$`,
          d: R`$x_t$ 항이 지워집니다.`, dEn: R`The $x_t$ terms cancel.` },
        { id: 'dsm', at: '**모르는 score 바꾸기.**', t: 'DSM', en: 'DSM',
          d: R`상수 $C_t$만 달라집니다.`, dEn: R`Only a constant $C_t$ changes.` },
        { id: 'eps', at: '**노이즈로.**', t: R`$\tilde\lambda_t$`, en: R`$\tilde\lambda_t$`,
          d: R`조건부 score $-\varepsilon/\sqrt{1-\bar\alpha_t}$.`, dEn: R`Conditional score $-\varepsilon/\sqrt{1-\bar\alpha_t}$.` },
        { id: 'loop', at: '**학습 루프.**', t: R`균등한 $t$`, en: R`Uniform $t$`,
          d: '한 번 뽑기로 불편 추정.', dEn: 'One draw gives an unbiased estimate.' },
        { id: 'samp', at: '**샘플링 식.**', t: R`$\mu_\theta+\sqrt{\beta_t}Z_t$`, en: R`$\mu_\theta+\sqrt{\beta_t}Z_t$`,
          d: 'DDPM 논문의 Algorithm 2.', dEn: 'Algorithm 2 of the DDPM paper.' },
      ],
    },
  });
})();
