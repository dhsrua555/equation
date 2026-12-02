/* English text — proofs for Unit 26, from the W14 Wed (12/2) board (one step of the reverse SDE written with ε, Tweedie's mean,
   DDPM one-shot sampling, the DDPM reverse model obtained from Tweedie).
   The marginals of the probability flow ODE, Tweedie's variance (‘D.I.Y.’), the Gaussian approximation for small noise (‘later’),
   and the computation that turns the mean loss into the noise loss are proofs not on the board. */
window.EM = window.EM || { chapters: [], exams: [] };
EM.en = EM.en || { ch: {}, pf: {}, ex: {}, qz: {}, fig: {} };
(function () {
  const R = String.raw;
  Object.assign(EM.en.pf, {
  // ───── 26
  'ch26-epssample': { title: R`The reverse SDE written with the learned $\varepsilon_\theta$, and one step of it`,
    stmt: R`For the OU forward process $dX_t=-\beta X_t\,dt+\sigma\,dW_t$ with $s_\theta=-\varepsilon_\theta/\sigma_t$, the reverse SDE is $d\bar X_t=\big(\frac{\sigma^2}{\sigma_t}\varepsilon_\theta(\bar X_t,t)-\beta\bar X_t\big)dt+\sigma\,d\bar W_t$, and one backward Euler–Maruyama step is
$$\bar X_{k-1}=\bar X_k-\Delta t\Big(\frac{\sigma^2}{\sigma_{t_k}}\varepsilon_\theta(\bar X_k,t_k)-\beta\bar X_k\Big)+\sigma\sqrt{\Delta t}\,Z_k$$
where $t_k=k\Delta t$.`,
    body: R`
**Substitution.** The reverse SDE of Section 25.2 is $d\bar X_t=(f-g^2s_\theta)dt+g\,d\bar W_t$. For the OU process, $f(x,t)=-\beta x$ and $g=\sigma$, and $s_\theta=-\varepsilon_\theta/\sigma_t$, so $-g^2s_\theta=\frac{\sigma^2}{\sigma_t}\varepsilon_\theta$. The drift is therefore $\frac{\sigma^2}{\sigma_t}\varepsilon_\theta-\beta\bar X_t$.

**One step backward.** The reverse SDE runs from time $T$ to $0$. Going from $t_k=k\Delta t$ to $t_{k-1}$ decreases the time by $\Delta t$, so we multiply the drift by $\Delta t$ and subtract it. The noise has no direction, so we add $\sigma\sqrt{\Delta t}\,Z_k$ as it is. Both $\sigma_t$ and $\varepsilon_\theta$ inside the drift take their values at the starting time $t_k$, so we write $\sigma_{t_k}$.

**The starting point.** The distribution of $X_T$ is $\N(\gamma_TX_0,\sigma_T^2I)$ mixed over $X_0$, and when $\gamma_T=e^{-\beta T}\approx0$ it is $\N(\mathbf 0,\sigma_T^2I)$. So we start from $\bar X_T\sim\N(\mathbf 0,\sigma_T^2I)$.`,
    note: R`The board wrote $\sigma_t$ inside the step as it is. Its value changes from step to step, so read it as $\sigma_{t_k}$. A way to remember the sign: if the network says ‘there is positive noise in here’, the step removes that noise, that is, it moves down.` },

  'ch26-pfode': { title: 'The probability flow ODE has the same marginals as the reverse SDE',
    stmt: R`Let $p_t$ be the marginal density of $dX_t=f(X_t,t)dt+g(t)dW_t$. If the ODE $\frac{dx}{dt}=f(x,t)-\frac{g^2(t)}2\nabla\log p_t(x)$ starts from $X_0\sim p_0$, its distribution is $p_t$ at every $t$. So solving this ODE from $T$ to $0$ turns samples of $p_T$ into samples of $p_0$.`,
    body: R`
**The equation of the SDE.** The Fokker–Planck equation of Section 24.7 is $\partial_tp_t=-\nabla\cdot(fp_t)+\frac{g^2}2\Delta p_t$.

**Rewriting the Laplacian.** Since $\nabla p=p\nabla\log p$, $\Delta p=\nabla\cdot(\nabla p)=\nabla\cdot(p\nabla\log p)$. Substituting this gives
$$\partial_tp_t=-\nabla\cdot\Big[\Big(f-\frac{g^2}2\nabla\log p_t\Big)p_t\Big]$$
so the diffusion term has become part of the drift.

**The equation of the ODE.** For a noise-free flow $\frac{dx}{dt}=v(x,t)$, the distribution $q_t$ follows the continuity equation $\partial_tq_t=-\nabla\cdot(vq_t)$. This is the Fokker–Planck equation with $g=0$. With $v=f-\frac{g^2}2\nabla\log p_t$, $p_t$ satisfies this equation.

**The same solution.** $q_0=p_0$, and the two densities follow the same linear equation $\partial_tq=-\nabla\cdot(vq)$, so, provided the solution is unique, $q_t=p_t$ for every $t$. Solving backward follows the same flow in reverse, so samples of $p_T$ are carried to samples of $p_0$.

**The OU case.** With $f=-\beta x$, $g=\sigma$, and $\nabla\log p_t\approx s_\theta=-\varepsilon_\theta/\sigma_t$, the drift is $-\beta x+\frac{\sigma^2}{2\sigma_t}\varepsilon_\theta$.`,
    note: R`The board wrote down the ODE partner ‘as we studied’ and only said that it leads to DDIM and flow matching. The paths differ from those of the SDE. Once the starting point is fixed, the ODE fixes the endpoint too; only the marginals agree. At the stationary distribution $\N(0,1)$ the drift is $0$, so the points do not move.` },

  'ch26-tweedie': { title: 'Tweedie’s formula: the conditional mean is written with the score of the noisy distribution',
    stmt: R`Let $Y=\gamma X+\sigma Z$, where $Z\sim\N(\mathbf 0,I_d)$ is independent of $X$, and let $p_Y$ be the density of $Y$. Then $\E[X\mid Y=y]=\frac1\gamma\big(y+\sigma^2\nabla_y\log p_Y(y)\big)$.`,
    body: R`
**The marginal density.** First set $\gamma=1$. Let $\phi_\sigma(u)=(2\pi\sigma^2)^{-d/2}e^{-\lVert u\rVert^2/(2\sigma^2)}$ be the density of $\N(\mathbf 0,\sigma^2I)$. Given $X=x$, $Y=x+\sigma Z$, so $p_{Y\mid X}(y\mid x)=\phi_\sigma(y-x)$. Hence $p_Y(y)=\int p_X(x)\phi_\sigma(y-x)\,dx$.

**Differentiating under the integral.** Since $\nabla_y\phi_\sigma(y-x)=-\frac{y-x}{\sigma^2}\phi_\sigma(y-x)$,
$$\nabla_yp_Y(y)=-\frac1{\sigma^2}\Big(y\int p_X(x)\phi_\sigma(y-x)\,dx-\int x\,p_X(x)\phi_\sigma(y-x)\,dx\Big)$$
The first integral (I) is $p_Y(y)$.

**The second integral.** $p_X(x)\phi_\sigma(y-x)=p_{X,Y}(x,y)=p_Y(y)\,p_{X\mid Y}(x\mid y)$, so (II) is $p_Y(y)\int x\,p_{X\mid Y}(x\mid y)\,dx=p_Y(y)\,\E[X\mid Y=y]$.

**Dividing.** Dividing both sides by $p_Y(y)$ gives $\nabla_y\log p_Y(y)=\frac{\E[X\mid Y=y]-y}{\sigma^2}$, that is, $\E[X\mid Y=y]=y+\sigma^2\nabla_y\log p_Y(y)$.

**General γ.** Set $X'=\gamma X$. Then $Y=X'+\sigma Z$, so the result above gives $\E[\gamma X\mid Y=y]=y+\sigma^2\nabla\log p_Y(y)$. The conditional mean is linear, so we divide by $\gamma$.`,
    note: R`The normalizing constant $(2\pi\sigma)^{d/2}$ on the board is a slip for $(2\pi\sigma^2)^{d/2}$. The constant disappears when we divide by $p_Y$ at the end, so it does not affect the result. What the formula says: denoising needs only the score of the noisy distribution, and that score can be learned by the DSM (denoising score matching) of Section 25.3.` },

  'ch26-tweedievar': { title: 'Tweedie’s variance formula',
    stmt: R`Under the same assumptions, $\Var[X\mid Y=y]=\frac{\sigma^2}{\gamma^2}\big(I+\sigma^2\nabla_y^2\log p_Y(y)\big)$.`,
    body: R`
**The second derivative.** Start from $\gamma=1$. Differentiating $\nabla_y\phi_\sigma(y-x)=-\frac{y-x}{\sigma^2}\phi_\sigma(y-x)$ once more by the product rule gives
$$\nabla_y^2\phi_\sigma(y-x)=\Big(\frac{(y-x)(y-x)^T}{\sigma^4}-\frac{I}{\sigma^2}\Big)\phi_\sigma(y-x)$$
as a $d\times d$ matrix.

**Into a posterior expectation.** Multiplying by $p_X(x)$, integrating, and dividing by $p_Y(y)$ gives, for the same reason as in the proof of the mean, $\frac{\nabla^2p_Y}{p_Y}=\frac{\E[(X-y)(X-y)^T\mid Y=y]}{\sigma^4}-\frac{I}{\sigma^2}$.

**Taking the log.** $\nabla^2\log p=\frac{\nabla^2p}{p}-\frac{\nabla p}{p}\frac{\nabla p^T}{p}$, and the mean formula gives $\frac{\nabla p_Y}{p_Y}=\frac{\E[X-y\mid Y=y]}{\sigma^2}$. Subtracting the two leaves $\frac1{\sigma^4}\big(\E[(X-y)(X-y)^T\mid y]-\E[X-y\mid y]\E[X-y\mid y]^T\big)=\frac{\Cov[X\mid Y=y]}{\sigma^4}$, because shifting by the constant $y$ does not change the covariance. Hence $\nabla^2\log p_Y=\frac{\Var[X\mid y]}{\sigma^4}-\frac{I}{\sigma^2}$, that is, $\Var[X\mid Y=y]=\sigma^2(I+\sigma^2\nabla^2\log p_Y)$.

**General γ.** Applying this to $X'=\gamma X$ gives $\Var[\gamma X\mid Y]=\sigma^2(I+\sigma^2\nabla^2\log p_Y)$, and $\Var[\gamma X\mid Y]=\gamma^2\Var[X\mid Y]$, so we divide by $\gamma^2$.

**A check.** For $X\sim\N(0,a)$ and $d=1$, $\nabla^2\log p_Y=-\frac1{a+\sigma^2}$, and $\Var=\sigma^2\big(1-\frac{\sigma^2}{a+\sigma^2}\big)=\frac{a\sigma^2}{a+\sigma^2}$, the same as the Gaussian posterior variance.`,
    note: R`The board left this formula as ‘D.I.Y.’. The more negative the curvature $\nabla^2\log p_Y$ (the sharper the distribution), the smaller the posterior variance. For the two-point data $\pm2$ and $\sigma=1$, $\Var[X\mid y]=4\sech^2(2y)$, which is largest near $y=0$.` },

  'ch26-abar': { title: R`In DDPM, $t$ steps add up to $\sqrt{\bar\alpha_t}X_0$ plus one Gaussian noise`,
    stmt: R`If $X_t=\sqrt{\alpha_t}X_{t-1}+\sqrt{1-\alpha_t}\,Z_t$ and $Z_t\sim\N(\mathbf 0,I)$ is independent of $X_0,Z_1,\dots,Z_{t-1}$, then $X_t=\sqrt{\bar\alpha_t}X_0+\sqrt{1-\bar\alpha_t}\,\varepsilon$, where $\varepsilon\sim\N(\mathbf 0,I)$ is independent of $X_0$.`,
    body: R`
**Two steps.** Substituting $X_{t-1}=\sqrt{\alpha_{t-1}}X_{t-2}+\sqrt{1-\alpha_{t-1}}Z_{t-1}$ gives $X_t=\sqrt{\alpha_t\alpha_{t-1}}X_{t-2}+\sqrt{\alpha_t(1-\alpha_{t-1})}Z_{t-1}+\sqrt{1-\alpha_t}Z_t$.

**A sum of independent Gaussians.** If $U_1\sim\N(\mathbf 0,s_1^2I)$ and $U_2\sim\N(\mathbf 0,s_2^2I)$ are independent, then $U_1+U_2\sim\N(\mathbf 0,(s_1^2+s_2^2)I)$. Here $s_1^2+s_2^2=\alpha_t-\alpha_t\alpha_{t-1}+1-\alpha_t=1-\alpha_t\alpha_{t-1}$, so $X_t=\sqrt{\alpha_t\alpha_{t-1}}X_{t-2}+\sqrt{1-\alpha_t\alpha_{t-1}}\,\bar Z$.

**Induction.** For $t=1$ this is the definition. Suppose $X_{t-1}=\sqrt{\bar\alpha_{t-1}}X_0+\sqrt{1-\bar\alpha_{t-1}}\,\varepsilon'$, where $\varepsilon'$ is a function of $Z_1,\dots,Z_{t-1}$. Then
$$X_t=\sqrt{\bar\alpha_t}X_0+\sqrt{\alpha_t(1-\bar\alpha_{t-1})}\,\varepsilon'+\sqrt{1-\alpha_t}\,Z_t$$
Since $Z_t$ is independent of $\varepsilon'$ and $X_0$, the sum of the two noises is a Gaussian with variance $\alpha_t-\bar\alpha_t+1-\alpha_t=1-\bar\alpha_t$.

**The conditional distribution.** Fixing $X_0$ gives $X_t\mid X_0\sim\N\big(\sqrt{\bar\alpha_t}X_0,(1-\bar\alpha_t)I\big)=q(X_t\mid X_0)$.`,
    note: R`The ‘Tip’ on the board leaves out the independence condition. Without independence the variances do not add (if $U_2=-U_1$, the sum is $0$). The board stopped after two steps with ‘continuing this way’, and the induction above is that part. In the notation of Section 25.4, $\gamma_t=\sqrt{\bar\alpha_t}$ and $\sigma_t=\sqrt{1-\bar\alpha_t}$.` },

  'ch26-postgauss': { title: 'With small noise, the posterior is close to a Gaussian',
    stmt: R`Let $Y=\gamma X+\sigma Z$ with $\log p_X$ smooth. As $\sigma\to0$, $p_{X\mid Y}(\cdot\mid y)$ is close to $\N\big(\frac1\gamma(y+\sigma^2\nabla\log p_Y(y)),\frac{\sigma^2}{\gamma^2}I\big)$. The relative error of the covariance is $O(\sigma^2)$.`,
    body: R`
**Bayes’ rule.** $p(x\mid y)\propto p_X(x)\exp\big(-\frac{\lVert y-\gamma x\rVert^2}{2\sigma^2}\big)=p_X(x)\exp\big(-\frac{\gamma^2}{2\sigma^2}\lVert x-x^*\rVert^2\big)$, where $x^*=y/\gamma$. The likelihood factor is a narrow Gaussian of width $\sigma/\gamma$.

**The prior to first order.** In that narrow region, $\log p_X(x)\approx\log p_X(x^*)+g^T(x-x^*)$, where $g=\nabla\log p_X(x^*)$. The dropped quadratic term has the form $\frac12(x-x^*)^TH(x-x^*)$, and since $\lVert x-x^*\rVert\sim\sigma/\gamma$, its size is $O(\sigma^2/\gamma^2)$.

**Completing the square.** The exponent is $-\frac{\gamma^2}{2\sigma^2}\lVert x-x^*\rVert^2+g^T(x-x^*)=-\frac{\gamma^2}{2\sigma^2}\Big\lVert x-x^*-\frac{\sigma^2}{\gamma^2}g\Big\rVert^2+(\text{const})$. So the posterior is approximately a Gaussian with mean $x^*+\frac{\sigma^2}{\gamma^2}g$ and covariance $\frac{\sigma^2}{\gamma^2}I$.

**The mean from Tweedie.** The mean above is also correct up to $O(\sigma^4)$, but the exact posterior mean is Tweedie’s formula $\frac1\gamma(y+\sigma^2\nabla\log p_Y(y))$. So we put this exact value in the mean of the approximating Gaussian. The covariance equals Tweedie’s variance $\frac{\sigma^2}{\gamma^2}(I+\sigma^2\nabla^2\log p_Y)$ with the $O(\sigma^2)$ relative term dropped.

**A Gaussian example.** If $X\sim\N(0,a)$, the exact posterior variance is $\frac{a\sigma^2}{\gamma^2a+\sigma^2}$, and its ratio to $\frac{\sigma^2}{\gamma^2}$ is $\frac{\gamma^2a}{\gamma^2a+\sigma^2}=1-\frac{\sigma^2}{\gamma^2a}+O(\sigma^4)$.`,
    note: R`The board left this as ‘(pf) Later’. The computation above is not a rigorous proof but the reason the approximation works. If $p_X$ has several peaks or is a point mass (e.g., the two points $\pm2$), $\sigma$ must be well below the distance between the peaks for the approximation to hold. Page 6 of the board rewrote the covariance as $\sigma^2I$, but $\frac{\sigma^2}{\gamma^2}I$ on page 4 is correct.` },

  'ch26-revkernel': { title: R`The DDPM reverse model $\N(\mu(x_t,t),\beta_tI)$`,
    stmt: R`If $\beta_t$ is small, $p(X_{t-1}\mid X_t=x_t)\approx\N\big(\mu(x_t,t),\beta_tI\big)$, where $\mu(x_t,t)=\frac1{\sqrt{1-\beta_t}}\big(x_t+\beta_t\nabla\log p_t(x_t)\big)$. The mean is exact.`,
    body: R`
**Matching the form.** One forward step is $X_t=\sqrt{1-\beta_t}\,X_{t-1}+\sqrt{\beta_t}\,Z_t$, with $Z_t$ independent of $X_{t-1}$. This is Tweedie’s $Y=\gamma X+\sigma Z$ with $X\to X_{t-1}$, $Y\to X_t$, $\gamma=\sqrt{1-\beta_t}$, $\sigma^2=\beta_t$, and $p_Y$ is the marginal density $p_t$ of $X_t$.

**The mean.** By Tweedie’s formula, $\E[X_{t-1}\mid X_t=x_t]=\frac1{\sqrt{1-\beta_t}}\big(x_t+\beta_t\nabla\log p_t(x_t)\big)=\mu(x_t,t)$. This is not an approximation.

**The covariance.** In the small-noise approximation the covariance is $\frac{\sigma^2}{\gamma^2}I=\frac{\beta_t}{1-\beta_t}I=(\beta_t+\beta_t^2+\dots)I$. For small $\beta_t$ it is $\beta_tI$ to first order.

**A check at the stationary distribution.** If $p_0=\N(0,1)$, then every $p_t=\N(0,1)$, and $(X_{t-1},X_t)$ is Gaussian with variances $1$ and covariance $\sqrt{\alpha_t}$. So $X_{t-1}\mid X_t=x_t\sim\N(\sqrt{\alpha_t}x_t,1-\alpha_t)=\N(\sqrt{\alpha_t}x_t,\beta_t)$, and the formula also gives $\frac{x_t-\beta_tx_t}{\sqrt{\alpha_t}}=\sqrt{\alpha_t}x_t$ and variance $\beta_t$.`,
    note: R`In the line of the claim, the board wrote the first argument faintly, like $\mu(x_\cdot,t)$, but it is a function of $X_t$, that is, $\mu(x_t,t)$. Training uses $\mu_\theta$, in which the unknown $\nabla\log p_t$ is replaced by $s_\theta$. When $\beta_t$ is large, the posterior moves away from a Gaussian, so DDPM uses small values around $\beta_t\le0.02$ and many steps ($T=1000$).` },

  'ch26-ddpmloss': { title: 'The mean-matching loss is a noise-prediction loss',
    stmt: R`If $\mu_\theta(x_t,t)=\frac1{\sqrt{\alpha_t}}\big(x_t+\beta_ts_\theta(x_t,t)\big)$ and $s_\theta=-\varepsilon_\theta/\sqrt{1-\bar\alpha_t}$, then, up to a constant, $\sum_t\lambda_t\E\lVert\mu-\mu_\theta\rVert^2$ equals $\sum_t\tilde\lambda_t\E\lVert\varepsilon_\theta(\sqrt{\bar\alpha_t}X_0+\sqrt{1-\bar\alpha_t}\varepsilon,t)-\varepsilon\rVert^2$ with $\tilde\lambda_t=\lambda_t\frac{\beta_t^2}{\alpha_t(1-\bar\alpha_t)}$. In this case $\mu_\theta=\frac1{\sqrt{\alpha_t}}\big(x_t-\frac{\beta_t}{\sqrt{1-\bar\alpha_t}}\varepsilon_\theta\big)$.`,
    body: R`
**The difference of the means.** The $x_t$ terms cancel and $\mu-\mu_\theta=\frac{\beta_t}{\sqrt{\alpha_t}}\big(\nabla\log p_t(x_t)-s_\theta(x_t,t)\big)$, so $\lVert\mu-\mu_\theta\rVert^2=\frac{\beta_t^2}{\alpha_t}\lVert s_\theta-\nabla\log p_t\rVert^2$.

**Replacing the unknown score.** We do not know $\nabla\log p_t$. By denoising score matching in Section 25.3, $\E_{X_t}\lVert s_\theta-\nabla\log p_t\rVert^2=\E_{X_0}\E_{X_t\mid X_0}\lVert s_\theta-\nabla\log q(X_t\mid X_0)\rVert^2+C_t$, where $C_t$ does not depend on $\theta$.

**In terms of the noise.** The score of $q(X_t\mid X_0)=\N(\sqrt{\bar\alpha_t}X_0,(1-\bar\alpha_t)I)$ is $-\frac{X_t-\sqrt{\bar\alpha_t}X_0}{1-\bar\alpha_t}=-\frac{\varepsilon}{\sqrt{1-\bar\alpha_t}}$. Plugging in $s_\theta=-\varepsilon_\theta/\sqrt{1-\bar\alpha_t}$ gives $\lVert s_\theta-\nabla\log q\rVert^2=\frac{\lVert\varepsilon_\theta-\varepsilon\rVert^2}{1-\bar\alpha_t}$. Multiplying the three factors gives $\tilde\lambda_t=\lambda_t\frac{\beta_t^2}{\alpha_t(1-\bar\alpha_t)}$.

**The training loop.** $\sum_{t=1}^T$ is $T$ times the expectation over $t$ drawn uniformly from $\{1,\dots,T\}$, so a single draw of $(X_0,t,\varepsilon)$ gives $\tilde\lambda_t\nabla_\theta\lVert\varepsilon_\theta-\varepsilon\rVert^2$, and we take a gradient descent step with it.

**The sampling formula.** Putting $s_\theta=-\varepsilon_\theta/\sqrt{1-\bar\alpha_t}$ into $\mu_\theta$ gives $\mu_\theta=\frac1{\sqrt{\alpha_t}}\big(x_t-\frac{\beta_t}{\sqrt{1-\bar\alpha_t}}\varepsilon_\theta\big)$, and drawing from the reverse model gives $X_{t-1}=\mu_\theta(X_t,t)+\sqrt{\beta_t}\,Z_t$.`,
    note: R`The board went straight from the mean loss written with $\lambda_t$ to an implementation with $\tilde\lambda_t\lVert\varepsilon_\theta-\varepsilon\rVert^2$, without defining $\tilde\lambda_t$. The formula above is my calculation that fills that gap. The ‘simple’ loss of the DDPM paper (Ho et al., 2020) has $\tilde\lambda_t=1$, and the sampling formula is the same as Algorithm 2 of the paper (no noise is added at the last step, $t=1$).` },
  });
})();
