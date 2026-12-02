/* English text — 26 Sampling and DDPM (W14 Wed board notes 1–7). */
window.EM = window.EM || { chapters: [], exams: [] };
EM.en = EM.en || { ch: {}, pf: {}, ex: {}, qz: {}, fig: {} };
(function () {
  const R = String.raw;
  EM.en.figText = Object.assign(EM.en.figText || {}, {
    'Tweedie 공식으로 구한 조건부 평균': 'Conditional mean from Tweedie’s formula',
    '데이터 ±2 (반반)': 'data ±2 (half and half)',
    '가우시안 데이터, 분산 4': 'Gaussian data, variance 4',
    '관측값 그대로': 'observation as is',
    'DDPM 선형 일정의 두 몫': 'The two shares in the DDPM linear schedule',
    '데이터의 몫 (선형 일정)': 'data share (linear schedule)',
    '노이즈의 몫 (선형 일정)': 'noise share (linear schedule)',
    '데이터의 몫 (β = 0.01 고정)': 'data share (fixed β = 0.01)',
    '역방향 걸음의 분산': 'Variance of the reverse step',
    '정확한 사후 분산': 'exact posterior variance',
    '작은 노이즈 근사 β/α': 'small-noise approximation β/α',
    'DDPM이 쓰는 β': 'β used by DDPM',
  });
  Object.assign(EM.en.fig, {
    tweedie: R`The denoised value from Tweedie’s formula $\E[X\mid Y=y]=y+\nabla\log p_Y(y)$ for $Y=X+Z$. If the data are the two points $\pm2$ (bold line), the score of $p_Y$ is $-y+2\tanh2y$, so the mean is $2\tanh2y$. At $y=1$ it is $1.928$, pulled hard toward the data point $2$. For Gaussian data with the same variance $4$ (thin line), the mean is the straight line $0.8y$. The diagonal is the observation $y$ with no noise removed. Both curves are computed from the score alone, without using $p_X$.`,
    ddpmsched: R`The two coefficients of $X_t=\sqrt{\bar\alpha_t}X_0+\sqrt{1-\bar\alpha_t}\,\varepsilon$ in the linear schedule of the DDPM paper ($\beta_t$ from $10^{-4}$ to $0.02$, $T=1000$). The data share $\sqrt{\bar\alpha_t}$ (bold line) is $0.724$ at $t=250$, $0.280$ at $t=500$, and $0.006$ at $t=1000$. The squares of the two shares always add up to $1$, and the two shares are equal, at $\frac1{\sqrt2}$, near $t\approx260$. With $\beta$ fixed at $0.01$ (dashed line), the data share drops faster at first, but $0.007$ is still left at $t=1000$.`,
    revkvar: R`The variance when we guess $X_0$ from one step $X_1=\sqrt{\alpha}X_0+\sqrt\beta Z$ with $p_0=\N(0,4)$. The exact value $\frac{4\beta}{4\alpha+\beta}$ (bold line), the small-noise approximation $\frac\beta\alpha$, and the $\beta$ that DDPM uses all start at $\beta\to0$ with the same slope $1$. At $\beta=0.19$ they are $0.222$ versus $0.19$, a $14\,\%$ gap, and at $\beta=0.01$ they are $0.01008$ versus $0.01$. The mean from Tweedie is always exact, so the reasons to keep the steps small are the variance and the Gaussian shape.`,
  });
  EM.en.ch[26] = {
    title: 'Sampling and DDPM',
    fig: R`The data share √ᾱ_t (bold line) and the noise share √(1 − ᾱ_t) (light line) in the linear schedule of the DDPM paper (β from 0.0001 to 0.02, T = 1000). The two shares become equal at t ≈ 260, and at t = 1000 only 0.6 % of the data is left, so X_T is practically N(0, I). The light dashed line is the schedule with β fixed at 0.01`,
    tagline: R`This unit covers how to actually make samples with the trained noise-prediction network $\varepsilon_\theta$, and DDPM, which moves the same idea to discrete time. The key tool is Tweedie’s formula, which writes the conditional mean of the clean value given a noisy observation in terms of the score.`,
    summary: R`The 12/2 class was held in person, and only 7 pages of board notes remain. The first part continued the ε-parametrization of Week 14 Monday and wrote the sampling formulas by putting the trained $\varepsilon_\theta$ into the reverse SDE and its ODE counterpart (the road to DDIM and flow matching). Next the class proved Tweedie’s formula $\E[X\mid Y]=\frac1\gamma\big(Y+\sigma^2\nabla\log p_Y(Y)\big)$ (the variance was left as ‘D.I.Y.’) and said that for small noise the posterior can be approximated by a Gaussian. Last came the forward chain of DDPM (Ho et al., NeurIPS 2020) with the closed form $X_t=\sqrt{\bar\alpha_t}X_0+\sqrt{1-\bar\alpha_t}\,\varepsilon$, the reverse model $\N(\mu(x_t,t),\beta_tI)$ obtained from Tweedie, and the loss and training loop. The variance formula the board skipped, the marginals of the probability flow ODE, the loss weight $\tilde\lambda_t$, and the sampling formula are filled in as ‘proofs not on the board’, and notation slips such as the normalizing constant of $\phi_\sigma$ are corrected here.`,
    goals: [
      R`Write the reverse SDE and the probability flow ODE of the OU process with the trained $\varepsilon_\theta$, and compute one step by hand`,
      R`Show with the Fokker–Planck equation that the probability flow ODE has the same marginals as the SDE`,
      R`Prove the mean in Tweedie’s formula, derive the variance formula, and check both on a Gaussian and on a two-point distribution`,
      R`Derive $X_t\mid X_0\sim\N(\sqrt{\bar\alpha_t}X_0,(1-\bar\alpha_t)I)$ from the forward chain of DDPM`,
      R`Derive the mean $\mu(x_t,t)$ of the reverse model with Tweedie’s formula, and explain why a small $\beta_t$ is needed`,
      R`Turn the mean-matching loss into a noise-prediction loss, and write the DDPM training loop and one sampling step`,
    ],
    secTitles: { '26.1': 'Sampling with ε', '26.2': 'Tweedie’s formula', '26.3': 'DDPM forward', '26.4': 'Reverse model', '26.5': 'Training and sampling' },
    secs: {
      '26.1': { title: 'Sampling with the ε-Parametrization: Reverse SDE and ODE', body: R`
:::idea In plain words
On Week 14 Monday we trained the network to predict the added noise $\varepsilon$ instead of the score. Now it is time to make pictures with that network. We put $-\varepsilon_\theta/\sigma_t$ in the place of the score in the reverse SDE, and that is all. There are two ways. The SDE way repeats a step that removes noise and then adds a little back. The ODE way follows a single path with no noise.
:::

:::hand Class notes — the reverse SDE with the trained network
After training $s_\theta$ and $\varepsilon_\theta$, we write the reverse SDE as
$$d\bar X_t=\big(f(\bar X_t,t)-g^2(t)\,s_\theta(\bar X_t,t)\big)dt+g(t)\,d\bar W_t,\qquad\bar X_T\sim\N(\mathbf 0,\sigma_T^2I)$$
For the OU process ($f=-\beta x$, $g=\sigma$) this becomes
$$d\bar X_t=\big(-\beta\bar X_t-\sigma^2s_\theta(\bar X_t,t)\big)dt+\sigma\,d\bar W_t=\Big(\frac{\sigma^2}{\sigma_t}\varepsilon_\theta(\bar X_t,t)-\beta\bar X_t\Big)dt+\sigma\,d\bar W_t$$
and one step backward is
$$\bar X_{k-1}=\bar X_k-\Delta t\Big(\frac{\sigma^2}{\sigma_t}\varepsilon_\theta(\bar X_k,k\Delta t)-\beta\bar X_k\Big)+\sigma\sqrt{\Delta t}\,Z_k,\qquad Z_k\sim\N(\mathbf 0,I)$$
There is also the ODE counterpart we studied:
$$d\bar X_t=\Big(f(\bar X_t,t)-\frac{g^2(t)}2s_\theta(\bar X_t,t)\Big)dt\ \Longrightarrow\ d\bar X_t=\Big(\frac{\sigma^2}{2\sigma_t}\varepsilon_\theta(\bar X_t,t)-\beta\bar X_t\Big)dt.$$
(A note in red says this leads to DDIM and flow matching.)
:::

:::key The ε form of the reverse SDE
For the OU forward process $dX_t=-\beta X_t\,dt+\sigma\,dW_t$, set $s_\theta=-\varepsilon_\theta/\sigma_t$. Then the reverse SDE and its Euler–Maruyama step are
$$d\bar X_t=\Big(\frac{\sigma^2}{\sigma_t}\varepsilon_\theta(\bar X_t,t)-\beta\bar X_t\Big)dt+\sigma\,d\bar W_t,\qquad\bar X_{k-1}=\bar X_k-\Delta t\Big(\frac{\sigma^2}{\sigma_{t_k}}\varepsilon_\theta(\bar X_k,t_k)-\beta\bar X_k\Big)+\sigma\sqrt{\Delta t}\,Z_k$$
where $t_k=k\Delta t$. The start is $\bar X_T\sim\N(\mathbf 0,\sigma_T^2I)$.
:::

**Reading the signs.** We walk backward in time, so we subtract the drift ([[ch25:25.2|Section 25.2]]). If the network says ‘this point contains upward noise’ ($\varepsilon_\theta\gt0$), the step moves $\bar X$ down and clears that noise away. The $-\beta\bar X$ term undoes the pull toward the origin of the forward process, so going backward it spreads points outward. The starting distribution $\N(\mathbf 0,\sigma_T^2I)$ is $p_T$ when $e^{-\beta T}\approx0$.

:::key The probability flow ODE
The ODE
$$d\bar X_t=\Big(f(\bar X_t,t)-\frac{g^2(t)}2\nabla\log p_t(\bar X_t)\Big)dt$$
which has the same marginals $p_t$ as the reverse SDE, is called the probability flow ODE. For OU, writing $s_\theta=-\varepsilon_\theta/\sigma_t$ gives the drift $\frac{\sigma^2}{2\sigma_t}\varepsilon_\theta-\beta\bar X_t$. There is no noise term, and the coefficient of the score is half that of the SDE.
:::

**Why the marginals are the same.** The board said only ‘as we studied’. Take the Fokker–Planck equation $\partial_tp=-\nabla\cdot(fp)+\frac{g^2}2\Delta p$ of Section 24.7 and rewrite $\Delta p=\nabla\cdot(\nabla p)=\nabla\cdot(p\nabla\log p)$. Then $\partial_tp=-\nabla\cdot\big[(f-\frac{g^2}2\nabla\log p)\,p\big]$. This is the Fokker–Planck equation of a process with no noise ($g=0$), that is, of the ODE with drift $f-\frac{g^2}2\nabla\log p$. The starting distribution is also the same, so $p_t$ is the same at every $t$. The ‘spreading’ that the noise used to do is taken over by a drift that pushes against the score.

:::warn Board notation
The board’s step just wrote $\sigma_t$, but the time changes at every step, so it is $\sigma_{t_k}$, the value at the same time as in $\varepsilon_\theta(\bar X_k,k\Delta t)$.
:::

:::ex Example 1 — One step written with ε
Take VP with $\beta=1$, $\sigma=\sqrt2$. At $t_k=\frac12\ln2$ we have $\bar X_k=1$, and the network outputs $\varepsilon_\theta=0.5$. With $\Delta t=0.1$ and $Z_k=0$, find one SDE step and one ODE step.
---
$\sigma_{t_k}^2=1-e^{-2t_k}=\frac12$, so $\sigma_{t_k}=\frac1{\sqrt2}$ and $\frac{\sigma^2}{\sigma_{t_k}}=2\sqrt2$. The SDE drift is $2\sqrt2\cdot0.5-1=\sqrt2-1\approx0.414$, and $\bar X_{k-1}=1-0.0414=0.9586$. In terms of the score, $s_\theta=-0.5\sqrt2\approx-0.707$ and $f-g^2s_\theta=-1+2\cdot0.707=0.414$, the same. The ODE drift is $\frac{2}{2\sigma_{t_k}}\cdot0.5-1=\frac{\sqrt2}2-1\approx-0.293$, so $\bar X_{k-1}=1.0293$.
:::

:::ex Example 2 — In the stationary OU the ODE stands still
If $p_0=\N(0,1)$, $\beta=1$, and $\sigma=\sqrt2$, then $p_t=\N(0,1)$ for every $t$. Compare the drifts of the SDE and the ODE that use the true score.
---
The score is $-x$. The SDE drift is $-x-2(-x)=x$, and it balances the noise. The ODE drift is $-x-\frac22(-x)=0$, so every point stays where it is. That is the right answer, since the distribution does not change. With $x=1$, $\Delta t=0.1$, and $Z=0.5$, the SDE moves to $1-0.1+\sqrt2\sqrt{0.1}\cdot0.5\approx1.124$, and the ODE stays at $1$.
:::
` },
      '26.2': { title: 'Tweedie’s Formula', body: R`
:::idea In plain words
Given a noisy photo $Y$, the best guess of the original photo $X$ is the conditional mean $\E[X\mid Y]$. Tweedie’s formula writes this value with one thing only, the score of the noisy distribution. We start at $Y$ and take a step of $\sigma^2$ times the score. So a network that has learned the score is already a denoiser.
:::

:::hand Class notes — Tweedie’s formula
Consider the random variable $Y=X+\sigma Z$, $X\sim p_X$, $Z\sim\N(\mathbf 0,I)$. We want $\E[X\mid Y=y]$ and $\Var[X\mid Y=y]$. If $Y=\gamma X+\sigma Z$, then
$$\E[X\mid Y]=\frac1\gamma\E[\gamma X\mid Y]=\frac1\gamma\big(Y+\sigma^2\nabla_Y\log p_Y(Y)\big),\qquad\Var[X\mid Y]=\frac{\sigma^2}{\gamma^2}\big(I+\sigma^2\nabla_Y^2\log p_Y(Y)\big)$$
The proof is done for $\gamma=1$. The marginal density is $p_Y(y)=\int_{\R^d}p_X(x)\phi_\sigma(y-x)\,dx$, and differentiating gives
$$\nabla_yp_Y(y)=\int p_X(x)\Big(-\frac{y-x}{\sigma^2}\Big)\phi_\sigma(y-x)\,dx=-\frac1{\sigma^2}\Big(y\,p_Y(y)-p_Y(y)\,\E[X\mid Y=y]\Big)$$
so $\sigma^2\nabla_y\log p_Y(y)+y=\E[X\mid Y=y]$. The variance was left as ‘D.I.Y.’
:::

:::key Tweedie’s formula
If $Y=\gamma X+\sigma Z$, where $Z\sim\N(\mathbf 0,I)$ is independent of $X$, and $p_Y$ is the density of $Y$, then
$$\E[X\mid Y=y]=\frac1\gamma\big(y+\sigma^2\nabla_y\log p_Y(y)\big),\qquad\Var[X\mid Y=y]=\frac{\sigma^2}{\gamma^2}\big(I+\sigma^2\nabla_y^2\log p_Y(y)\big).$$
:::

**The skeleton of the proof.** $\phi_\sigma(u)=\frac1{(2\pi\sigma^2)^{d/2}}e^{-\lVert u\rVert^2/(2\sigma^2)}$ is the density of $\N(\mathbf 0,\sigma^2I_d)$. There are four steps.
1. Given $X=x$, we have $Y=x+W$ with $W\sim\N(\mathbf 0,\sigma^2I)$, so $p_{Y\mid X}(y\mid x)=\phi_\sigma(y-x)$ and $p_Y(y)=\int p_X(x)\phi_\sigma(y-x)\,dx$.
2. Differentiate inside the integral and use $\nabla_y\phi_\sigma(y-x)=-\frac{y-x}{\sigma^2}\phi_\sigma(y-x)$.
3. The term (I) that carries $y$ is $p_Y(y)$. The term (II) that carries $x$ is $p_Y(y)\E[X\mid Y=y]$, because $p_X(x)\phi_\sigma(y-x)=p_{X,Y}(x,y)=p_Y(y)\,p_{X\mid Y}(x\mid y)$.
4. Dividing by $p_Y(y)$ turns the left side into $\nabla_y\log p_Y(y)$.

General $\gamma$ is just the first line of the board. Treat $\gamma X$ as a new clean variable. Then the result for $\gamma=1$ gives $\E[\gamma X\mid Y]$, and we divide by $\gamma$.

:::warn Board notation
In the board’s $\phi_\sigma(u)=\frac1{(2\pi\sigma)^{d/2}}\exp\big(-\frac{\lVert u\rVert^2}{2\sigma^2}\big)$ the constant should be $\frac1{(2\pi\sigma^2)^{d/2}}$, because the covariance is $\sigma^2I_d$. This does not affect the proof. The constant cancels when we divide, and $\nabla\phi_\sigma(u)=-\frac{u}{\sigma^2}\phi_\sigma(u)$ holds whatever the constant is. The $\phi_\sigma(x-y)$ in the first line of page 4 equals $\phi_\sigma(y-x)$, because $\phi_\sigma$ is an even function.
:::

**What it means.** Denoising does not need $p_X$. The score of the noisy distribution is enough. The DSM of Section 25.3 learns exactly this score, so with a trained $s_\theta$, $\hat x=y+\sigma^2s_\theta(y)$ is a denoiser. The other way around, if we have a denoiser $\hat x$, the score is $\frac{\hat x-y}{\sigma^2}$.

:::fig tweedie
:::

:::ex Example 3 — A Gaussian prior
If $X\sim\N(0,a)$ and $Y=X+\sigma Z$, find $\E[X\mid Y=y]$ and $\Var[X\mid Y=y]$ with Tweedie’s formula, and give the values for $a=\sigma^2=1$, $y=2$.
---
$p_Y=\N(0,a+\sigma^2)$, so the score is $-\frac{y}{a+\sigma^2}$ and its derivative is $-\frac1{a+\sigma^2}$. The mean is $y-\frac{\sigma^2y}{a+\sigma^2}=\frac{a}{a+\sigma^2}y$ and the variance is $\sigma^2\big(1-\frac{\sigma^2}{a+\sigma^2}\big)=\frac{a\sigma^2}{a+\sigma^2}$, the same as the known formulas for the Gaussian posterior. For $a=\sigma^2=1$, $y=2$, the mean is $1$ and the variance is $\frac12$.
:::

:::ex Example 4 — Two-point data
If $X$ takes $\pm2$ with probability one half each and $Y=X+Z$, what are $\E[X\mid Y=1]$ and $\Var[X\mid Y=1]$?
---
The score of $p_Y=\frac12\N(2,1)+\frac12\N(-2,1)$ is $-y+2\tanh2y$, so the mean is $2\tanh2y$, and at $y=1$ it is $2\tanh2\approx1.928$. Bayes’ rule gives the same value directly, since $P(X=2\mid y)\propto e^{-(y-2)^2/2}$. The derivative of the score is $-1+4\,\sech^22y$, so the variance is $4\,\sech^22y\approx0.283$, and computing it directly as $4-(2\tanh2)^2$ gives the same.
:::
` },
      '26.3': { title: 'The Forward Process of DDPM', body: R`
:::idea In plain words
DDPM counts time in steps $t=1,2,\dots,T$. Each step shrinks the data a little and adds a little noise. The amount shrunk and the amount added are matched, so however many steps we have taken, the result can be written at once as ‘shrunk data + Gaussian noise’.
:::

:::hand Class notes — the forward chain and the closed form
$X_0\sim p_0=p_{data}$, $X_t\mid X_{t-1}\sim\N\big(\sqrt{1-\beta_t}\,X_{t-1},\,\beta_tI\big)$, $0\lt\beta_t\lt1$. That is, $X_t=\sqrt{1-\beta_t}\,X_{t-1}+\sqrt{\beta_t}\,Z_t$, $Z_t\sim\N(\mathbf 0,I)$. With $\alpha_t:=1-\beta_t$ and $\bar\alpha_t:=\prod_{s=1}^t\alpha_s$,
$$X_t=\sqrt{\alpha_t}X_{t-1}+\sqrt{1-\alpha_t}Z_t=\sqrt{\alpha_t\alpha_{t-1}}X_{t-2}+\sqrt{\alpha_t(1-\alpha_{t-1})}Z_{t-1}+\sqrt{1-\alpha_t}Z_t.$$
The sum of independent $\N(\mathbf 0,\sigma_1^2I)$ and $\N(\mathbf 0,\sigma_2^2I)$ is $\N(\mathbf 0,(\sigma_1^2+\sigma_2^2)I)$, and $(\alpha_t-\alpha_t\alpha_{t-1})+(1-\alpha_t)=1-\alpha_t\alpha_{t-1}$, so $X_t=\sqrt{\alpha_t\alpha_{t-1}}X_{t-2}+\sqrt{1-\alpha_t\alpha_{t-1}}\,\bar Z$. Continuing,
$$X_t=\sqrt{\bar\alpha_t}\,X_0+\sqrt{1-\bar\alpha_t}\,\varepsilon,\qquad X_t\mid X_0\sim\N\big(\sqrt{\bar\alpha_t}X_0,(1-\bar\alpha_t)I\big)=:q(X_t\mid X_0).$$
:::

:::key The forward process of DDPM
Start from $X_0\sim p_{data}$ and set $X_t=\sqrt{1-\beta_t}\,X_{t-1}+\sqrt{\beta_t}\,Z_t$ ($t=1,\dots,T$, with $Z_t\sim\N(\mathbf 0,I)$ independent of the past). We write $\alpha_t=1-\beta_t$ and $\bar\alpha_t=\prod_{s=1}^t\alpha_s$.
:::

:::key One-shot draw in DDPM
$$X_t=\sqrt{\bar\alpha_t}\,X_0+\sqrt{1-\bar\alpha_t}\,\varepsilon,\quad\varepsilon\sim\N(\mathbf 0,I),\qquad q(X_t\mid X_0)=\N\big(\sqrt{\bar\alpha_t}X_0,(1-\bar\alpha_t)I\big).$$
In the notation of Week 14 Monday, $\gamma_t=\sqrt{\bar\alpha_t}$ and $\sigma_t=\sqrt{1-\bar\alpha_t}$.
:::

**The induction behind ‘continuing’.** Suppose $X_{t-1}=\sqrt{\bar\alpha_{t-1}}X_0+\sqrt{1-\bar\alpha_{t-1}}\,\varepsilon'$. Then $X_t=\sqrt{\bar\alpha_t}X_0+\sqrt{\alpha_t(1-\bar\alpha_{t-1})}\,\varepsilon'+\sqrt{1-\alpha_t}\,Z_t$. Since $Z_t$ is independent of $X_0$ and $\varepsilon'$, the variances of the two noises add up to $\alpha_t-\bar\alpha_t+1-\alpha_t=1-\bar\alpha_t$.

:::warn Board notation
The ‘Tip’ on the board wrote only $X_1+X_2\sim\N(\mathbf 0,(\sigma_1^2+\sigma_2^2)I)$, but the two variables must be independent. If $X_2=-X_1$, the sum is $0$. Here it holds because $Z_{t-1}$ and $Z_t$ are independent. The names $X_1$, $X_2$ also clash with the $X_t$ of the chain, so read them as $U_1$, $U_2$.
:::

**The variance is kept.** If $\Var(X_0)=1$, then $\Var(X_t)=\bar\alpha_t+(1-\bar\alpha_t)=1$. The reason is that the share $\alpha_t$ kept and the share $\beta_t$ added in each step add up to $1$, and this makes DDPM a process of the VP type of Section 25.5. Putting $\gamma_t=\sqrt{\bar\alpha_t}$ and $\sigma_t=\sqrt{1-\bar\alpha_t}$ into the training loop of Section 25.6 gives the conditional score $-\varepsilon/\sqrt{1-\bar\alpha_t}$ and the noise-prediction network $\varepsilon_\theta=-\sqrt{1-\bar\alpha_t}\,s_\theta$.

:::fig ddpmsched
:::

:::ex Example 5 — Two steps and the one-shot draw
If $\beta_1=0.1$ and $\beta_2=0.2$, what is $\bar\alpha_2$? Check that the variance of the noise added over the two steps equals $1-\bar\alpha_2$, and find $x_2$ for $x_0=1$, $\varepsilon=0.5$.
---
$\bar\alpha_2=0.9\cdot0.8=0.72$. The noise variance of the two steps is $\alpha_2(1-\alpha_1)+(1-\alpha_2)=0.8\cdot0.1+0.2=0.28=1-0.72$, the same. Then $x_2=\sqrt{0.72}\cdot1+\sqrt{0.28}\cdot0.5\approx0.849+0.265=1.113$.
:::

:::ex Example 6 — The schedule of the DDPM paper
For the $T=1000$ schedule that raises $\beta_t$ evenly from $10^{-4}$ to $0.02$, what are $\bar\alpha_{500}$ and $\bar\alpha_{1000}$?
---
Computing the product directly gives $\bar\alpha_{500}\approx0.079$ and $\bar\alpha_{1000}\approx4.0\times10^{-5}$. The estimate $\log\bar\alpha_T\approx-\sum\beta_t\approx-10.05$ gives the same. Since $\sqrt{\bar\alpha_{1000}}\approx0.006$, almost no data is left in $X_T$, and sampling can start from $\N(\mathbf 0,I)$.
:::
` },
      '26.4': { title: 'The Reverse Model from Tweedie', body: R`
:::idea In plain words
To generate, we have to look at $X_t$ and draw $X_{t-1}$. If the noise added in one step is small, the distribution of $X_{t-1}$ guessed from $X_t$ is almost Gaussian. Tweedie’s formula gives its mean through the score, and its width is about the noise size $\beta_t$ of one step.
:::

:::hand Class notes — the small-noise approximation and the reverse model
If $Y=X+\sigma Z$, then $p_{Y\mid X}=\N(X,\sigma^2I)$, but we don’t know $p_{X\mid Y}$. For small $\sigma$, however, we approximate $p_{X\mid Y}$ by a Gaussian. If $Y=\gamma X+\sigma Z$,
$$p_{X\mid Y}(x\mid y)\approx\N\Big(\frac1\gamma\big(y+\sigma^2\nabla_y\log p_Y(y)\big),\ \frac{\sigma^2}{\gamma^2}I\Big)$$
The proof comes later. We need a reverse model $p(X_{t-1}\mid X_t)$. Claim: for small $\beta_t$,
$$p(X_{t-1}\mid X_t)\approx\N\big(\mu(X_t,t),\,\beta_tI\big),\qquad\mu(x_t,t)=\frac1{\sqrt{1-\beta_t}}\big(x_t+\beta_t\nabla_{x_t}\log p_t(x_t)\big).$$
Proof: in the forward step $X_t=\sqrt{1-\beta_t}X_{t-1}+\sqrt{\beta_t}Z_t$, set $X\to X_{t-1}$, $Y\to X_t$, $\gamma=\sqrt{1-\beta_t}$, $\sigma^2=\beta_t$ and use Tweedie.
:::

:::key The posterior under small noise
For $Y=\gamma X+\sigma Z$ with small $\sigma$, $p_{X\mid Y}(x\mid y)\approx\N\Big(\frac1\gamma\big(y+\sigma^2\nabla_y\log p_Y(y)\big),\ \frac{\sigma^2}{\gamma^2}I\Big)$. The mean is Tweedie’s exact mean, and the covariance is the Tweedie variance with the $\sigma^2\nabla^2\log p_Y$ term dropped.
:::

**Why Gaussian.** The board said ‘later’. The posterior is $p(x\mid y)\propto p_X(x)\exp\big(-\frac{\lVert y-\gamma x\rVert^2}{2\sigma^2}\big)$, and the Gaussian factor at the end is very narrow, with width $\sigma/\gamma$. On that narrow range $\log p_X$ is almost a linear function. A Gaussian times the exponential of a linear function is again a Gaussian: the covariance stays $\frac{\sigma^2}{\gamma^2}I$ and only the mean moves. The curvature of $\log p_X$ changes the covariance only by a relative $O(\sigma^2)$.

:::key The reverse model of DDPM
If $\beta_t$ is small, then $p(X_{t-1}\mid X_t)\approx\N\big(\mu(X_t,t),\beta_tI\big)$ with
$$\mu(x_t,t)=\frac1{\sqrt{1-\beta_t}}\big(x_t+\beta_t\nabla_{x_t}\log p_t(x_t)\big)$$
In training we replace the score by $s_\theta$ and use $p_\theta(X_{t-1}\mid X_t)\approx\N\big(\mu_\theta(X_t,t),\beta_tI\big)$, $\mu_\theta(x_t,t)=\frac1{\sqrt{1-\beta_t}}\big(x_t+\beta_ts_\theta(x_t,t)\big)$.
:::

**The substitution table.** Put Tweedie’s $Y=\gamma X+\sigma Z$ next to one forward step. Then $X\to X_{t-1}$, $Y\to X_t$, $\gamma=\sqrt{1-\beta_t}$, $\sigma^2=\beta_t$, and $p_Y$ is the marginal density $p_t$ of $X_t$. The condition that $Z_t$ is independent of $X_{t-1}$ also holds. The mean is then directly $\mu(x_t,t)$, and the covariance is $\frac{\sigma^2}{\gamma^2}=\frac{\beta_t}{1-\beta_t}=\beta_t+O(\beta_t^2)$, so we write it as $\beta_tI$.

:::warn Board notation
The approximate mean on page 4 is $\frac1\gamma\big(y+\sigma^2\log p_Y(y)\big)$, with the $\nabla$ missing. As in the Tweedie box on page 2 and on page 6, $\nabla_y\log p_Y(y)$ is right. The covariance of the approximation written again on page 6 is $\sigma^2I$, but the $\frac{\sigma^2}{\gamma^2}I$ of page 4 is the correct formula. In DDPM the two differ only by $O(\beta_t^2)$, so the $\beta_tI$ in the claim is right to first order. The $\mu(x_\cdot,t)$ in the claim line is also $\mu(x_t,t)$.
:::

:::fig revkvar
:::

:::ex Example 7 — Exact for the stationary distribution
If $p_0=\N(0,1)$, then $p_t=\N(0,1)$ for every $t$ ($\alpha_t+\beta_t=1$). Find $\mu(x_t,t)$ for $\beta_t=0.19$, $x_t=1$, and compare it with the exact reverse distribution.
---
The score is $-x$, so $\mu=\frac{1-0.19}{\sqrt{0.81}}=\frac{0.81}{0.9}=0.9$. Exact computation: $(X_{t-1},X_t)$ is Gaussian with variance $1$ and covariance $\sqrt{\alpha_t}$, so $X_{t-1}\mid X_t=x_t\sim\N(\sqrt{\alpha_t}x_t,\,1-\alpha_t)=\N(0.9,\,0.19)$. Both the mean and the variance $\beta_t$ match exactly.
:::

:::ex Example 8 — Where ‘small $\beta_t$’ is needed
Start from $p_0=\N(0,4)$, look at $X_1$ after one step, and guess $X_0$. Compare the exact posterior variance $\frac{4\beta}{4\alpha+\beta}$ with $\frac\beta\alpha$ and $\beta$ (for $\beta=0.19$ and $\beta=0.01$).
---
For $\beta=0.19$ the exact value is $0.2216$, while $\frac\beta\alpha=0.2346$ and $\beta=0.19$, a large gap. For $\beta=0.01$ the three are $0.01008$, $0.01010$, and $0.01$, almost the same. The mean is exact by Tweedie whatever $\beta$ is, and the approximation enters only the covariance. This is why DDPM uses small values such as $\beta_t\le0.02$.
:::
` },
      '26.5': { title: 'Training and Sampling in DDPM', body: R`
:::idea In plain words
Matching the mean of the reverse model comes down to matching the score, and matching the score is matching the noise, as we saw in Unit 25. So the DDPM training loop has the same shape as the loop of Week 14 Monday. Generation starts from $\N(\mathbf 0,I)$ and repeats, $T$ times, a step that moves to the mean and adds a little noise.
:::

:::hand Class notes — the loss and the implementation
The trained reverse model is $p_\theta(X_{t-1}\mid X_t)\approx\N\big(\mu_\theta(X_t,t),\beta_tI\big)$, $\mu_\theta(X_t,t)=\frac1{\sqrt{1-\beta_t}}\big(X_t+\beta_ts_\theta(X_t,t)\big)$, and the loss is
$$\mathcal L(\theta)=\sum_{t=1}^T\lambda_t\,\E_{X_t}\Big[\big\lVert\mu(X_t,t)-\mu_\theta(X_t,t)\big\rVert^2\Big]$$
Implementation: until convergence, draw $X_0\sim p_0=p_{data}$, $t\sim$ uniform, and $\varepsilon\sim\N(\mathbf 0,I)$, form $X_t=\sqrt{\bar\alpha_t}X_0+\sqrt{1-\bar\alpha_t}\,\varepsilon$, and optimize with $\tilde\lambda_t\nabla_\theta\lVert\varepsilon_\theta-\varepsilon\rVert^2$.
:::

:::key DDPM training
$\lVert\mu-\mu_\theta\rVert^2=\frac{\beta_t^2}{\alpha_t}\lVert s_\theta-\nabla\log p_t\rVert^2$, and with denoising score matching and $s_\theta=-\varepsilon_\theta/\sqrt{1-\bar\alpha_t}$ the loss becomes, up to a constant,
$$\mathcal L(\theta)=\sum_{t=1}^T\tilde\lambda_t\,\E_{X_0,\varepsilon}\big\lVert\varepsilon_\theta(\sqrt{\bar\alpha_t}X_0+\sqrt{1-\bar\alpha_t}\,\varepsilon,t)-\varepsilon\big\rVert^2,\qquad\tilde\lambda_t=\lambda_t\frac{\beta_t^2}{\alpha_t(1-\bar\alpha_t)}$$
The training loop draws $t$ uniformly from $\{1,\dots,T\}$ and reduces one term at a time.
:::

**Where $\tilde\lambda_t$ comes from.** The board wrote $\tilde\lambda_t$ directly. There are three steps. ① $\mu-\mu_\theta=\frac{\beta_t}{\sqrt{\alpha_t}}(\nabla\log p_t-s_\theta)$, so squaring brings in $\frac{\beta_t^2}{\alpha_t}$. ② Replacing the unknown $\nabla\log p_t$ by the conditional score $\nabla\log q(X_t\mid X_0)=-\varepsilon/\sqrt{1-\bar\alpha_t}$ changes the loss only by a constant (the DSM of [[ch25:25.3|Section 25.3]]). ③ If $s_\theta=-\varepsilon_\theta/\sqrt{1-\bar\alpha_t}$, then $\lVert s_\theta-\nabla\log q\rVert^2=\frac{\lVert\varepsilon_\theta-\varepsilon\rVert^2}{1-\bar\alpha_t}$. The ‘simple’ loss of the DDPM paper sets $\tilde\lambda_t=1$.

:::key DDPM sampling
Start from $X_T\sim\N(\mathbf 0,I)$ and for $t=T,\dots,1$ walk
$$X_{t-1}=\frac1{\sqrt{\alpha_t}}\Big(X_t-\frac{\beta_t}{\sqrt{1-\bar\alpha_t}}\,\varepsilon_\theta(X_t,t)\Big)+\sqrt{\beta_t}\,Z_t,\qquad Z_t\sim\N(\mathbf 0,I)$$
This is $\mu_\theta$ with $s_\theta=-\varepsilon_\theta/\sqrt{1-\bar\alpha_t}$ plugged in, plus noise of variance $\beta_t$.
:::

**Not on the board.** The lecture stopped at the training loop. The sampling formula above is Algorithm 2 of the DDPM paper, and the paper adds no noise at the last step ($t=1$). Comparing the training loop with the loop of Week 14 Monday, the only differences are $\gamma_t=\sqrt{\bar\alpha_t}$, $\sigma_t=\sqrt{1-\bar\alpha_t}$, and $t$ drawn uniformly from the integers instead of from a continuous uniform distribution.

**DDPM is a discretized VP SDE.** For small $\beta$, $\sqrt{1-\beta}\approx1-\frac\beta2$, so the forward step is $X_t-X_{t-1}\approx-\frac{\beta_t}2X_{t-1}+\sqrt{\beta_t}\,Z_t$, that is, an Euler–Maruyama step of $dX=-\frac{\beta(t)}2X\,dt+\sqrt{\beta(t)}\,dW$. In place of the OU $\beta$ goes $\frac{\beta(t)}2$, and in place of $\sigma^2$ goes $\beta(t)$, so $\frac{\sigma^2}{2\beta}=1$. The reverse step is also $\frac1{\sqrt{1-\beta}}(x+\beta s)\approx x+\frac\beta2x+\beta s=x-(f-g^2s)$, so it matches the reverse Euler–Maruyama step of Section 26.1 to first order.

:::ex Example 9 — One sampling step
At $x_t=1$, $\beta_t=0.19$, $\bar\alpha_t=0.64$, the network outputs $\varepsilon_\theta=0.3$. What is $x_{t-1}$ for $Z_t=0$ and for $Z_t=1$? Compute the same step with $s_\theta$ as well.
---
$\sqrt{\alpha_t}=0.9$ and $\sqrt{1-\bar\alpha_t}=0.6$, so the mean is $\frac1{0.9}\big(1-\frac{0.19}{0.6}\cdot0.3\big)=\frac{0.905}{0.9}\approx1.0056$. For $Z_t=1$ we add $\sqrt{0.19}\approx0.4359$ and get $1.4414$. Written with $s_\theta=-0.3/0.6=-0.5$, $\mu_\theta=\frac{1+0.19\cdot(-0.5)}{0.9}=\frac{0.905}{0.9}$, the same.
:::

:::ex Example 10 — The size of the weight
With $\lambda_t=\frac1{2\beta_t}$, which comes from the ELBO, what is $\tilde\lambda_t$? Find its value at $\beta_t=0.02$, $\bar\alpha_t=0.5$.
---
$\tilde\lambda_t=\frac1{2\beta_t}\cdot\frac{\beta_t^2}{\alpha_t(1-\bar\alpha_t)}=\frac{\beta_t}{2\alpha_t(1-\bar\alpha_t)}$, and its value is $\frac{0.02}{2\cdot0.98\cdot0.5}\approx0.0204$. Its size differs from time to time, and DDPM reported that the simple loss, which replaces it with $1$, gives better sample quality.
:::
` },
    },
    probs: [
      // 26.1
      { q: R`For the OU process with $\beta=1$, $\sigma=\sqrt2$, and $\sigma_t=\frac1{\sqrt2}$, what is the coefficient $\frac{\sigma^2}{\sigma_t}$ of $\varepsilon_\theta$ in the drift of the ε form of the reverse SDE?`,
        sol: R`$-\sigma^2s_\theta=-\sigma^2\big(-\frac{\varepsilon_\theta}{\sigma_t}\big)=\frac{\sigma^2}{\sigma_t}\varepsilon_\theta$, so the coefficient is $\frac{2}{1/\sqrt2}=2\sqrt2$.` },
      { q: R`In the same process ($\beta=1$, $\sigma=\sqrt2$, $\sigma_{t_k}=\frac1{\sqrt2}$), if $\bar X_k=2$, $\varepsilon_\theta=-0.5$, $\Delta t=0.1$, and $Z_k=0$, what is one reverse Euler–Maruyama step $\bar X_{k-1}$?`,
        sol: R`The drift is $\frac{\sigma^2}{\sigma_{t_k}}\varepsilon_\theta-\beta\bar X_k=2\sqrt2\cdot(-0.5)-2=-\sqrt2-2\approx-3.414$, and we subtract it, so $\bar X_{k-1}=2+0.3414=2.3414$. The step moves up as it clears away the downward noise ($\varepsilon_\theta\lt0$), and it spreads outward as it follows the $-\beta\bar X$ term backward.` },
      { q: R`Which statement about the reverse SDE of OU and its ODE counterpart (the probability flow ODE) is correct?`,
        choices: [R`The ODE has no noise term, and the coefficient of its score term is $\frac{g^2}2$, half that of the SDE`, R`The ODE has no score term, and only the noise term is left`, R`The score coefficient of the ODE is $2g^2$, twice that of the SDE`, R`The two are the same equation, and only the starting distributions differ`],
        sol: R`The SDE is $(f-g^2s_\theta)dt+g\,d\bar W$, and the ODE is $(f-\frac{g^2}2s_\theta)dt$. In place of the spreading that the noise did, the ODE pulls in with only half of the score.` },
      { q: R`For the stationary OU with $p_0=\N(0,1)$, $\beta=1$, $\sigma=\sqrt2$, find the drift $f-\frac{g^2}2\nabla\log p_t$ of the probability flow ODE with the true score at $x=1.5$.`,
        sol: R`$p_t=\N(0,1)$, so the score is $-x$ and the drift is $-x-\frac22(-x)=0$. The distribution does not change, so the points of the ODE do not move. At the same point the SDE drift is $x=1.5$, which balances the noise.` },
      { q: R`What is the best reason that the probability flow ODE has the same marginals $p_t$ as the SDE?`,
        choices: [R`Rewriting $\frac{g^2}2\Delta p$ in the Fokker–Planck equation as $\nabla\cdot(\frac{g^2}2p\nabla\log p)$ turns it into the equation of a noise-free process with drift $f-\frac{g^2}2\nabla\log p$`, R`Because the sample paths of the ODE and the SDE are the same`, R`Because the noise has mean 0, so it can simply be deleted`, R`Because the noise term vanishes as $\Delta t\to0$`],
        sol: R`$\Delta p=\nabla\cdot(p\nabla\log p)$, so $\partial_tp=-\nabla\cdot\big[(f-\frac{g^2}2\nabla\log p)p\big]$. The same equation with the same start gives the same $p_t$. The paths differ (the ODE is deterministic). Simply deleting the noise gets the variance wrong.` },
      { q: R`Consider the OU forward process $dX_t=-\beta X_t\,dt+\sigma\,dW_t$ and the trained $\varepsilon_\theta=-\sigma_ts_\theta$. (a) Write the reverse SDE $d\bar X_t=(f-g^2s_\theta)dt+g\,d\bar W_t$ in terms of $\varepsilon_\theta$. (b) Write one reverse Euler–Maruyama step. (c) Write the probability flow ODE $d\bar X_t=(f-\frac{g^2}2s_\theta)dt$ in terms of $\varepsilon_\theta$. (d) For $\beta=1$, $\sigma=\sqrt2$, $\sigma_{t_k}=\frac1{\sqrt2}$, $\bar X_k=1$, $\varepsilon_\theta=0.5$, $\Delta t=0.1$, $Z_k=0$, compute one step of (b) and one step of (c).`,
        sol: R`**(a)** Substituting $f=-\beta x$, $g=\sigma$, $s_\theta=-\varepsilon_\theta/\sigma_t$ gives $-\sigma^2s_\theta=\frac{\sigma^2}{\sigma_t}\varepsilon_\theta$, so $d\bar X_t=\big(\frac{\sigma^2}{\sigma_t}\varepsilon_\theta(\bar X_t,t)-\beta\bar X_t\big)dt+\sigma\,d\bar W_t$.
**(b)** We go backward in time, so we subtract the drift: $\bar X_{k-1}=\bar X_k-\Delta t\big(\frac{\sigma^2}{\sigma_{t_k}}\varepsilon_\theta(\bar X_k,t_k)-\beta\bar X_k\big)+\sigma\sqrt{\Delta t}\,Z_k$.
**(c)** Only the coefficient is halved, and there is no noise: $d\bar X_t=\big(\frac{\sigma^2}{2\sigma_t}\varepsilon_\theta-\beta\bar X_t\big)dt$.
**(d)** $\frac{\sigma^2}{\sigma_{t_k}}=2\sqrt2$. SDE: drift $\sqrt2-1\approx0.414$, $\bar X_{k-1}\approx0.9586$. ODE: drift $\frac{\sqrt2}2-1\approx-0.293$, $\bar X_{k-1}\approx1.0293$.`,
        rubric: R`- (a) Substituting $s_\theta=-\varepsilon_\theta/\sigma_t$ and the sign — 3 points
- (b) The step that subtracts the drift, and the noise term — 3 points
- (c) The coefficient $\frac{\sigma^2}{2\sigma_t}$ and no noise — 2 points
- (d) The two values — 2 points` },
      // 26.2
      { q: R`If $X\sim\N(0,1)$ and $Y=X+Z$ ($Z\sim\N(0,1)$ independent), find $\E[X\mid Y=2]$ with Tweedie’s formula.`,
        sol: R`$p_Y=\N(0,2)$, so the score is $-\frac y2$ and $\E[X\mid Y=2]=2+1\cdot(-1)=1$. It equals the Gaussian posterior mean $\frac{a}{a+\sigma^2}y=\frac12\cdot2$.` },
      { q: R`In the previous problem, find $\Var[X\mid Y=2]$ with Tweedie’s variance formula.`,
        sol: R`The derivative of the score is $-\frac12$, so $\Var=\sigma^2(1+\sigma^2\cdot(-\frac12))=\frac12$. The variance stays the same whatever the observation $y$ is only for a Gaussian prior.` },
      { q: R`If $X$ takes $\pm2$ with probability one half each and $Y=X+Z$, what is $\E[X\mid Y=0.5]$?`,
        sol: R`The score is $-y+2\tanh2y$, so $\E[X\mid Y=y]=y+(-y+2\tanh2y)=2\tanh2y$, and at $y=0.5$ it is $2\tanh1\approx1.523$. Even though $y$ is only $0.5$, the guess is pulled far toward the data point $2$.` },
      { q: R`$X_0$ is $-2$ with probability $\frac14$ and $+2$ with probability $\frac34$, and $X_t=\frac12X_0+\varepsilon$ ($\varepsilon\sim\N(0,1)$ independent). If the marginal score is $\frac{d}{dx}\log p_t(0)=\frac12$, find $\E[X_0\mid X_t=0]$ with Tweedie’s formula.`,
        sol: R`$\gamma=\frac12$ and $\sigma=1$, so $\E[X_0\mid X_t=0]=2(0+\frac12)=1$. Computing directly, the two likelihoods are equal at $x_t=0$, so the posterior equals the prior, and $-2\cdot\frac14+2\cdot\frac34=1$. These are the numbers of Quiz 3, Problem 2.` },
      { q: R`To remove noise with Tweedie’s formula $\E[X\mid Y=y]=y+\sigma^2\nabla_y\log p_Y(y)$ ($\gamma=1$), what do we need?`,
        choices: [R`The score of the noisy distribution $p_Y$ and the noise size $\sigma$`, R`The density of the clean distribution $p_X$`, R`The normalizing constants of $p_X$ and $p_Y$`, R`The clean sample $X$ itself`],
        sol: R`The only things in the formula are $\sigma$ and $\nabla\log p_Y$. The score does not need the normalizing constant, and DSM can learn it from noisy samples. So a score network is already a denoiser.` },
      { q: R`In the proof of the Tweedie mean, which fact turns the term (II) $\int x\,p_X(x)\phi_\sigma(y-x)\,dx$ into $p_Y(y)\E[X\mid Y=y]$?`,
        choices: [R`$p_X(x)\phi_\sigma(y-x)=p_{X,Y}(x,y)=p_Y(y)\,p_{X\mid Y}(x\mid y)$`, R`That $\phi_\sigma$ is an even function`, R`$\nabla_y\phi_\sigma(y-x)=-\frac{y-x}{\sigma^2}\phi_\sigma(y-x)$`, R`That $X$ and $Z$ are independent, so $\E[XZ]=0$`],
        sol: R`$\phi_\sigma(y-x)=p_{Y\mid X}(y\mid x)$, so the product is the joint density. Rewriting it as $p_Y\,p_{X\mid Y}$ gives $\int x\,p_{X\mid Y}(x\mid y)dx=\E[X\mid Y=y]$. The derivative formula is used in the step before.` },
      { q: R`Let $Y=X+\sigma Z$ with $X\sim p_X$ and $Z\sim\N(\mathbf 0,I_d)$ independent of $X$, and let $\phi_\sigma$ be the density of $\N(\mathbf 0,\sigma^2I_d)$. (a) Show that $p_Y(y)=\int p_X(x)\phi_\sigma(y-x)\,dx$. (b) Prove $\E[X\mid Y=y]=y+\sigma^2\nabla_y\log p_Y(y)$. (c) Derive from (b) that if $Y=\gamma X+\sigma Z$, then $\E[X\mid Y]=\frac1\gamma\big(Y+\sigma^2\nabla\log p_Y(Y)\big)$. (d) Check (b) for $X\sim\N(0,a)$ ($d=1$).`,
        sol: R`**(a)** If $X=x$, then $Y=x+W$ with $W\sim\N(\mathbf 0,\sigma^2I)$, so $p_{Y\mid X}(y\mid x)=p_W(y-x)=\phi_\sigma(y-x)$ and $p_Y(y)=\int p_{Y\mid X}(y\mid x)p_X(x)\,dx$.
**(b)** Differentiating inside the integral gives $\nabla_yp_Y=\int p_X(x)\big(-\frac{y-x}{\sigma^2}\big)\phi_\sigma(y-x)\,dx=-\frac1{\sigma^2}\big(y\,p_Y(y)-\int x\,p_X\phi_\sigma\,dx\big)$. Since $p_X(x)\phi_\sigma(y-x)=p_Y(y)p_{X\mid Y}(x\mid y)$, the second integral is $p_Y(y)\E[X\mid Y=y]$. Dividing by $p_Y$ gives $\nabla\log p_Y=\frac{\E[X\mid y]-y}{\sigma^2}$.
**(c)** Applying (b) to $X'=\gamma X$ gives $\E[\gamma X\mid Y]=Y+\sigma^2\nabla\log p_Y(Y)$, and since the conditional mean is linear, we divide by $\gamma$.
**(d)** $p_Y=\N(0,a+\sigma^2)$ and the score is $-\frac{y}{a+\sigma^2}$, so $y-\frac{\sigma^2y}{a+\sigma^2}=\frac{a}{a+\sigma^2}y$, the same as the Gaussian posterior mean.`,
        rubric: R`- (a) The conditional density $\phi_\sigma(y-x)$ and the marginalization — 2 points
- (b) The derivative, splitting into (I) and (II), the joint density identity, dividing by $p_Y$ — 5 points
- (c) Applying it to $\gamma X$ — 1 point
- (d) The Gaussian check — 2 points` },
      { q: R`We derive the variance formula that the board left as ‘D.I.Y.’ For $Y=X+\sigma Z$, (a) show that $\nabla_y^2\phi_\sigma(y-x)=\big(\frac{(y-x)(y-x)^T}{\sigma^4}-\frac{I}{\sigma^2}\big)\phi_\sigma(y-x)$. (b) Prove $\Var[X\mid Y=y]=\sigma^2\big(I+\sigma^2\nabla_y^2\log p_Y(y)\big)$. (c) If $X$ takes $\pm2$ with probability one half each and $\sigma=1$, check $\Var[X\mid Y=y]=4\,\sech^2(2y)$ both with the formula and by direct computation.`,
        sol: R`**(a)** Differentiating $\nabla_y\phi_\sigma(y-x)=-\frac{y-x}{\sigma^2}\phi_\sigma$ once more, the product rule gives $-\frac{I}{\sigma^2}\phi_\sigma+\frac{(y-x)(y-x)^T}{\sigma^4}\phi_\sigma$.
**(b)** Integrating (a) and dividing by $p_Y$ gives $\frac{\nabla^2p_Y}{p_Y}=\frac{\E[(X-y)(X-y)^T\mid y]}{\sigma^4}-\frac{I}{\sigma^2}$. Since $\nabla^2\log p=\frac{\nabla^2p}p-\frac{\nabla p}p\frac{\nabla p^T}p$ and $\frac{\nabla p_Y}{p_Y}=\frac{\E[X\mid y]-y}{\sigma^2}$, we get $\nabla^2\log p_Y=\frac{\Cov[X\mid y]}{\sigma^4}-\frac I{\sigma^2}$ (shifting by the constant $y$ does not change the covariance). Rearranging gives the claimed formula.
**(c)** The derivative of the score $-y+2\tanh2y$ is $-1+4\sech^22y$, so $\Var=1+(-1+4\sech^22y)=4\sech^22y$. Directly: $X^2=4$, so $\Var=4-(2\tanh2y)^2=4\sech^22y$.`,
        rubric: R`- (a) The second derivative — 2 points
- (b) Splitting $\nabla^2\log p$ and grouping the terms into a covariance — 5 points
- (c) The two computations — 3 points` },
      // 26.3
      { q: R`If $\beta_1=0.1$, $\beta_2=0.2$, and $\beta_3=0.5$, what is $\bar\alpha_3$?`,
        sol: R`Multiplying the $\alpha_t=1-\beta_t$ gives $\bar\alpha_3=0.9\cdot0.8\cdot0.5=0.36$.` },
      { q: R`If $\bar\alpha_t=0.36$, $x_0=2$, and $\varepsilon=-0.5$, what is the one-shot draw $x_t$?`,
        sol: R`$\sqrt{\bar\alpha_t}=0.6$ and $\sqrt{1-\bar\alpha_t}=0.8$, so $x_t=1.2-0.4=0.8$.` },
      { q: R`If $\Var(X_0)=4$ and $\bar\alpha_t=0.36$, what is $\Var(X_t)$? (one dimension)`,
        sol: R`In $X_t=\sqrt{\bar\alpha_t}X_0+\sqrt{1-\bar\alpha_t}\,\varepsilon$ the two terms are independent, so $\Var(X_t)=0.36\cdot4+0.64=2.08$. With $\Var(X_0)=1$ instead, it would stay exactly $1$.` },
      { q: R`In the schedule with fixed $\beta_t=0.01$, what is $\bar\alpha_{100}$?`,
        sol: R`$\bar\alpha_{100}=0.99^{100}\approx e^{-1.005}\approx0.366$. Even after 100 steps the data share $\sqrt{\bar\alpha}\approx0.61$ is still left.` },
      { q: R`When we combine two steps, what condition is essential for the ‘sum of Gaussians’ $U_1+U_2\sim\N(\mathbf 0,(\sigma_1^2+\sigma_2^2)I)$ to hold?`,
        choices: [R`$U_1$ and $U_2$ are independent`, R`$\sigma_1=\sigma_2$`, R`$U_1$ and $U_2$ have the same mean`, R`The dimension is 1`],
        sol: R`Without independence the variances do not add. For example, if $U_2=-U_1$, the sum is $0$. In DDPM it holds because $Z_{t-1}$ and $Z_t$ are independent.` },
      { q: R`When we view the DDPM closed form $q(X_t\mid X_0)$ in the form $X_t\overset{D}{=}\gamma_tX_0+\sigma_t\varepsilon$ of Week 14 Monday, which statement is correct?`,
        choices: [R`$\gamma_t=\sqrt{\bar\alpha_t}$ and $\sigma_t=\sqrt{1-\bar\alpha_t}$, and it is of the VP type, which keeps the variance when $\Var(X_0)=1$`, R`It is of the VE type with $\gamma_t=1$ and $\sigma_t^2=\sum_s\beta_s$`, R`$\gamma_t=\bar\alpha_t$ and $\sigma_t=1-\bar\alpha_t$`, R`$\gamma_t=\sqrt{\alpha_t}$ and $\sigma_t=\sqrt{\beta_t}$`],
        sol: R`$q(X_t\mid X_0)=\N(\sqrt{\bar\alpha_t}X_0,(1-\bar\alpha_t)I)$, so the standard deviation is $\sqrt{1-\bar\alpha_t}$. $\sqrt{\alpha_t}$ and $\sqrt{\beta_t}$ are the values for one step.` },
      { q: R`Consider the DDPM forward chain $X_t=\sqrt{\alpha_t}X_{t-1}+\sqrt{1-\alpha_t}\,Z_t$ ($Z_t\sim\N(\mathbf 0,I)$ independent of $X_0,Z_1,\dots,Z_{t-1}$). (a) Write $X_t$ in terms of $X_{t-2}$ and a single noise. State which fact you use. (b) Prove $X_t\mid X_0\sim\N(\sqrt{\bar\alpha_t}X_0,(1-\bar\alpha_t)I)$ by induction. (c) Find $x_2$ for $\beta_1=0.1$, $\beta_2=0.2$, $x_0=1$, $\varepsilon=0.5$.`,
        sol: R`**(a)** Substituting $X_{t-1}$ gives $X_t=\sqrt{\alpha_t\alpha_{t-1}}X_{t-2}+\sqrt{\alpha_t(1-\alpha_{t-1})}Z_{t-1}+\sqrt{1-\alpha_t}Z_t$. The two noises are independent Gaussians with mean $0$, so their sum is a Gaussian with variance $\alpha_t-\alpha_t\alpha_{t-1}+1-\alpha_t=1-\alpha_t\alpha_{t-1}$: $X_t=\sqrt{\alpha_t\alpha_{t-1}}X_{t-2}+\sqrt{1-\alpha_t\alpha_{t-1}}\,\bar Z$.
**(b)** $t=1$ is the definition itself ($\bar\alpha_1=\alpha_1$). Suppose $X_{t-1}=\sqrt{\bar\alpha_{t-1}}X_0+\sqrt{1-\bar\alpha_{t-1}}\,\varepsilon'$ ($\varepsilon'$ is a function of $Z_1,\dots,Z_{t-1}$). Then $X_t=\sqrt{\bar\alpha_t}X_0+\sqrt{\alpha_t(1-\bar\alpha_{t-1})}\varepsilon'+\sqrt{1-\alpha_t}Z_t$. $Z_t$ is independent of $\varepsilon'$ and $X_0$, so the variance of the noise is $\alpha_t-\bar\alpha_t+1-\alpha_t=1-\bar\alpha_t$. Fixing $X_0$ gives $\N(\sqrt{\bar\alpha_t}X_0,(1-\bar\alpha_t)I)$.
**(c)** $\bar\alpha_2=0.72$, $x_2=\sqrt{0.72}+\sqrt{0.28}\cdot0.5\approx1.113$.`,
        rubric: R`- (a) The substitution and the sum of independent Gaussians (with independence stated) — 3 points
- (b) The base case and the step of the induction, and the variance computation — 5 points
- (c) The value — 2 points` },
      // 26.4
      { q: R`If $p_t=\N(0,1)$ for every $t$ and $\beta_t=0.19$, find $\mu(x_t,t)=\frac1{\sqrt{1-\beta_t}}\big(x_t+\beta_t\nabla\log p_t(x_t)\big)$ at $x_t=2$.`,
        sol: R`The score is $-x$, so $\mu=\frac{2-0.19\cdot2}{0.9}=\frac{1.62}{0.9}=1.8=\sqrt{\alpha_t}\,x_t$, the same as the exact reverse mean.` },
      { q: R`If $p_t=\N(0,4)$ and $\beta_t=0.19$, find $\mu(x_t,t)$ at $x_t=2$.`,
        sol: R`The score is $-\frac x4=-0.5$, so $\mu=\frac{2+0.19\cdot(-0.5)}{0.9}=\frac{1.905}{0.9}\approx2.117$. For a wide distribution the score is weak, so the spreading by $\frac1{\sqrt{\alpha_t}}$ has the larger effect.` },
      { q: R`When we get the DDPM reverse mean from Tweedie’s formula $Y=\gamma X+\sigma Z$, which correspondence is correct?`,
        choices: [R`$X\to X_{t-1}$, $Y\to X_t$, $\gamma=\sqrt{1-\beta_t}$, $\sigma^2=\beta_t$, $p_Y=p_t$`, R`$X\to X_t$, $Y\to X_{t-1}$, $\gamma=\sqrt{\beta_t}$, $\sigma^2=1-\beta_t$`, R`$X\to X_0$, $Y\to X_t$, $\gamma=\sqrt{1-\beta_t}$, $\sigma^2=\beta_t$`, R`$X\to X_{t-1}$, $Y\to X_t$, $\gamma=\sqrt{\bar\alpha_t}$, $\sigma^2=1-\bar\alpha_t$`],
        sol: R`One forward step $X_t=\sqrt{1-\beta_t}X_{t-1}+\sqrt{\beta_t}Z_t$ is exactly of the form $Y=\gamma X+\sigma Z$. The values $\gamma=\sqrt{\bar\alpha_t}$, $\sigma^2=1-\bar\alpha_t$ in the fourth choice belong to the one-shot jump from $X_0$ to $X_t$, so they do not fit guessing $X_{t-1}$.` },
      { q: R`In the reverse model $p(X_{t-1}\mid X_t)\approx\N(\mu,\beta_tI)$, what does the condition ‘$\beta_t$ is small’ do?`,
        choices: [R`It justifies the approximation that treats the posterior as Gaussian and writes the covariance $\frac{\beta_t}{1-\beta_t}$ as $\beta_t$. The mean is exact by Tweedie`, R`It makes Tweedie’s formula for the mean $\mu$ hold`, R`It makes $p_t$ Gaussian`, R`It makes $\bar\alpha_T$ equal to 0`],
        sol: R`The Tweedie mean is exact whatever the noise size is. The approximation enters only the shape of the posterior (Gaussian) and its covariance, and both get more accurate as $\beta_t$ gets smaller.` },
      { q: R`For $p_0=\N(0,4)$, $X_1=\sqrt{\alpha}X_0+\sqrt{\beta}Z$, and $\beta=0.19$, what is the exact posterior variance $\Var[X_0\mid X_1]=\frac{4\beta}{4\alpha+\beta}$?`,
        sol: R`$\frac{4\cdot0.19}{4\cdot0.81+0.19}=\frac{0.76}{3.43}\approx0.2216$. The approximation $\beta=0.19$ is $14\,\%$ smaller than this. For $\beta=0.01$ it is $0.01008$ versus $0.01$, almost the same.` },
      { q: R`(a) Accept the small-$\sigma$ approximation $p_{X\mid Y}(x\mid y)\approx\N\big(\frac1\gamma(y+\sigma^2\nabla\log p_Y(y)),\frac{\sigma^2}{\gamma^2}I\big)$, and match it to the DDPM forward step to derive $p(X_{t-1}\mid X_t)\approx\N(\mu(X_t,t),\beta_tI)$ with $\mu(x_t,t)=\frac1{\sqrt{1-\beta_t}}\big(x_t+\beta_t\nabla\log p_t(x_t)\big)$. Also state why the covariance can be written as $\beta_tI$. (b) For $p_0=\N(0,1)$, find the exact reverse distribution from the joint distribution of $(X_{t-1},X_t)$ and compare it with (a).`,
        sol: R`**(a)** $X_t=\sqrt{1-\beta_t}X_{t-1}+\sqrt{\beta_t}Z_t$ and $Z_t$ is independent of $X_{t-1}$, so we use the approximation with $X\to X_{t-1}$, $Y\to X_t$, $\gamma=\sqrt{1-\beta_t}$, $\sigma^2=\beta_t$. $p_Y$ is the density $p_t$ of $X_t$. The mean is $\frac1{\sqrt{1-\beta_t}}(x_t+\beta_t\nabla\log p_t(x_t))=\mu(x_t,t)$, and the covariance is $\frac{\beta_t}{1-\beta_t}I=(\beta_t+O(\beta_t^2))I$, which is $\beta_tI$ to first order.
**(b)** Every $p_t=\N(0,1)$ and $\Cov(X_{t-1},X_t)=\sqrt{\alpha_t}$, so $X_{t-1}\mid X_t\sim\N(\sqrt{\alpha_t}X_t,1-\alpha_t)=\N(\sqrt{\alpha_t}X_t,\beta_t)$. (a) gives $\frac{(1-\beta_t)x_t}{\sqrt{\alpha_t}}=\sqrt{\alpha_t}x_t$ and $\beta_t$, exactly the same.`,
        rubric: R`- (a) The correspondence ($\gamma$, $\sigma^2$, $p_Y=p_t$, independence) — 4 points
- (a) The reasons for the mean and the covariance — 3 points
- (b) The exact distribution from the joint Gaussian, and the comparison — 3 points` },
      { q: R`For $Y=\gamma X+\sigma Z$, $p(x\mid y)\propto p_X(x)\exp\big(-\frac{\lVert y-\gamma x\rVert^2}{2\sigma^2}\big)$. (a) Expand $\log p_X$ to first order around $x^*=y/\gamma$, and show that the posterior is approximately $\N\big(x^*+\frac{\sigma^2}{\gamma^2}\nabla\log p_X(x^*),\frac{\sigma^2}{\gamma^2}I\big)$. (b) For one-dimensional $X\sim\N(0,a)$, show that the ratio of the exact posterior variance to $\frac{\sigma^2}{\gamma^2}$ is $1+O(\sigma^2)$.`,
        sol: R`**(a)** $\lVert y-\gamma x\rVert^2=\gamma^2\lVert x-x^*\rVert^2$, and $\log p_X(x)\approx\log p_X(x^*)+g^T(x-x^*)$ with $g=\nabla\log p_X(x^*)$. The exponent is $-\frac{\gamma^2}{2\sigma^2}\lVert x-x^*\rVert^2+g^T(x-x^*)$, and completing the square gives $-\frac{\gamma^2}{2\sigma^2}\lVert x-x^*-\frac{\sigma^2}{\gamma^2}g\rVert^2+$ a constant. The dropped quadratic term is small, $O(\sigma^2/\gamma^2)$ within the width $\sigma/\gamma$.
**(b)** The exact posterior variance is $\frac{a\sigma^2}{\gamma^2a+\sigma^2}$, so the ratio is $\frac{\gamma^2a}{\gamma^2a+\sigma^2}=1-\frac{\sigma^2}{\gamma^2a}+O(\sigma^4)$.`,
        rubric: R`- (a) The first-order expansion and completing the square — 6 points
- (b) The exact variance and the ratio — 4 points` },
      // 26.5
      { q: R`In DDPM, if $\bar\alpha_t=0.64$ and $\varepsilon_\theta(x_t,t)=0.3$, what is the corresponding score $s_\theta(x_t,t)$?`,
        sol: R`$\sigma_t=\sqrt{1-\bar\alpha_t}=0.6$, and $s_\theta=-\varepsilon_\theta/\sigma_t=-0.5$.` },
      { q: R`If $x_t=2$, $\beta_t=0.19$, $\bar\alpha_t=0.64$, $\varepsilon_\theta=0.6$, and $Z_t=0$, what is one DDPM sampling step $x_{t-1}$?`,
        sol: R`$\frac{\beta_t}{\sqrt{1-\bar\alpha_t}}\varepsilon_\theta=\frac{0.19}{0.6}\cdot0.6=0.19$, so $x_{t-1}=\frac{2-0.19}{0.9}=\frac{1.81}{0.9}\approx2.011$.` },
      { q: R`If $\lambda_t=1$, $\beta_t=0.1$, and $\bar\alpha_t=0.5$, what is the weight $\tilde\lambda_t=\lambda_t\frac{\beta_t^2}{\alpha_t(1-\bar\alpha_t)}$ of the ε loss?`,
        sol: R`$\frac{0.01}{0.9\cdot0.5}=\frac{0.01}{0.45}\approx0.0222$. Its size varies a lot from time to time, so in practice the simple loss with $\tilde\lambda_t=1$ is widely used.` },
      { q: R`Which is one iteration of the DDPM training loop?`,
        choices: [R`Draw $X_0$, an integer $t$, and $\varepsilon$, form $X_t=\sqrt{\bar\alpha_t}X_0+\sqrt{1-\bar\alpha_t}\varepsilon$, then take one step with $\tilde\lambda_t\nabla_\theta\lVert\varepsilon_\theta(X_t,t)-\varepsilon\rVert^2$`, R`Simulate $X_1,\dots,X_t$ one after another from $X_0$, then reduce $\lVert X_t-X_0\rVert^2$`, R`Reduce the distance between the data and samples made by walking backward from $X_T\sim\N(\mathbf 0,I)$`, R`Compute $\mu(X_t,t)$ directly and reduce $\lVert\mu-\mu_\theta\rVert^2$`],
        sol: R`Thanks to the one-shot draw, we do not simulate the chain. $\mu(X_t,t)$ contains the unknown $\nabla\log p_t$ and cannot be computed directly, so DSM turns the loss into a noise-prediction loss.` },
      { q: R`Which is $\mu(x_t,t)-\mu_\theta(x_t,t)$ written with the score?`,
        choices: [R`$\frac{\beta_t}{\sqrt{\alpha_t}}\big(\nabla\log p_t(x_t)-s_\theta(x_t,t)\big)$`, R`$\beta_t\big(\nabla\log p_t(x_t)-s_\theta(x_t,t)\big)$`, R`$\frac{1}{\sqrt{\alpha_t}}\big(\nabla\log p_t(x_t)-s_\theta(x_t,t)\big)$`, R`$\sqrt{\alpha_t}\,\beta_t\big(s_\theta(x_t,t)-\nabla\log p_t(x_t)\big)$`],
        sol: R`The $x_t$ terms cancel, and $\frac1{\sqrt{1-\beta_t}}\beta_t(\nabla\log p_t-s_\theta)$ is left. Here $1-\beta_t=\alpha_t$.` },
      { q: R`For small $\beta$, the DDPM forward step $X_t=\sqrt{1-\beta_t}X_{t-1}+\sqrt{\beta_t}Z_t$ matches the Euler–Maruyama step ($\Delta t=1$) of which SDE?`,
        choices: [R`$dX=-\frac{\beta(t)}2X\,dt+\sqrt{\beta(t)}\,dW$`, R`$dX=-\beta(t)X\,dt+\beta(t)\,dW$`, R`$dX=\sqrt{\beta(t)}\,dW$`, R`$dX=-\sqrt{\beta(t)}X\,dt+dW$`],
        sol: R`$\sqrt{1-\beta}\approx1-\frac\beta2$, so $X_t-X_{t-1}\approx-\frac{\beta_t}2X_{t-1}+\sqrt{\beta_t}Z_t$. It is the VP process with $\frac{\beta(t)}2$ in place of the OU $\beta$ and $\beta(t)$ in place of $\sigma^2$.` },
      { q: R`Consider the DDPM loss $\mathcal L(\theta)=\sum_t\lambda_t\E_{X_t}\lVert\mu(X_t,t)-\mu_\theta(X_t,t)\rVert^2$. (a) Show that $\lVert\mu-\mu_\theta\rVert^2=\frac{\beta_t^2}{\alpha_t}\lVert s_\theta-\nabla\log p_t\rVert^2$. (b) Using denoising score matching and $s_\theta=-\varepsilon_\theta/\sqrt{1-\bar\alpha_t}$, show that up to a constant the loss becomes $\sum_t\tilde\lambda_t\E\lVert\varepsilon_\theta(\sqrt{\bar\alpha_t}X_0+\sqrt{1-\bar\alpha_t}\varepsilon,t)-\varepsilon\rVert^2$, and find $\tilde\lambda_t$. (c) Write $\mu_\theta$ in terms of $\varepsilon_\theta$, and write one sampling step. (d) Compute (c) for $x_t=1$, $\beta_t=0.19$, $\bar\alpha_t=0.64$, $\varepsilon_\theta=0.3$, $Z_t=0$.`,
        sol: R`**(a)** $\mu-\mu_\theta=\frac{\beta_t}{\sqrt{1-\beta_t}}(\nabla\log p_t-s_\theta)$ and $1-\beta_t=\alpha_t$, so squaring gives $\frac{\beta_t^2}{\alpha_t}\lVert s_\theta-\nabla\log p_t\rVert^2$.
**(b)** By DSM, $\E_{X_t}\lVert s_\theta-\nabla\log p_t\rVert^2=\E_{X_0}\E_{X_t\mid X_0}\lVert s_\theta-\nabla\log q(X_t\mid X_0)\rVert^2+C$, and the score of $q$ is $-\frac{X_t-\sqrt{\bar\alpha_t}X_0}{1-\bar\alpha_t}=-\frac{\varepsilon}{\sqrt{1-\bar\alpha_t}}$. Substituting $s_\theta=-\varepsilon_\theta/\sqrt{1-\bar\alpha_t}$ gives $\frac{\lVert\varepsilon_\theta-\varepsilon\rVert^2}{1-\bar\alpha_t}$, so $\tilde\lambda_t=\lambda_t\frac{\beta_t^2}{\alpha_t(1-\bar\alpha_t)}$.
**(c)** $\mu_\theta=\frac1{\sqrt{\alpha_t}}\big(x_t-\frac{\beta_t}{\sqrt{1-\bar\alpha_t}}\varepsilon_\theta\big)$, $x_{t-1}=\mu_\theta+\sqrt{\beta_t}Z_t$.
**(d)** $\frac{1-0.095}{0.9}\approx1.0056$.`,
        rubric: R`- (a) The difference and $\frac{\beta_t^2}{\alpha_t}$ — 2 points
- (b) Switching by DSM, the conditional score, $\tilde\lambda_t$ — 5 points
- (c) The sampling step — 2 points
- (d) The value — 1 point` },
    ],
  };
})();
