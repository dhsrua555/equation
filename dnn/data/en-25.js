/* English text — 25 Score-Based Diffusion Models (W13 Mon board notes 5–7, W13 Wed board notes 1–9, W14 Mon recorded lecture board notes 1–9). */
window.EM = window.EM || { chapters: [], exams: [] };
EM.en = EM.en || { ch: {}, pf: {}, ex: {}, qz: {}, fig: {} };
(function () {
  const R = String.raw;
  EM.en.figText = Object.assign(EM.en.figText || {}, {
    '두 봉우리 분포와 그 score': 'A two-peak distribution and its score',
    'reverse 샘플링의 분산': 'Variance of reverse sampling',
    '거꾸로 가는 시간': 'time runs backward',
    '참 분산 1 + t': 'true variance 1 + t',
    'score 항 포함, Δt = 0.5': 'with the score term, Δt = 0.5',
    'score 항 포함, Δt = 0.1': 'with the score term, Δt = 0.1',
    '노이즈만, Δt = 0.5': 'noise only, Δt = 0.5',
    '조건부 score와 진짜 score': 'Conditional scores and the true score',
    '진짜 score −x + tanh x': 'true score −x + tanh x',
    'x_0 = 1일 때 −(x − 1)': 'x_0 = 1: −(x − 1)',
    'x_0 = −1일 때 −(x + 1)': 'x_0 = −1: −(x + 1)',
    '두 손실의 최소점': 'Minimizers of the two losses',
    '이상적인 손실 (a + 1)²': 'ideal loss (a + 1)²',
    'SSM 손실 a² + 2a': 'SSM loss a² + 2a',
    'VE와 VP의 평균 배율과 분산': 'Mean factor and variance of VE and VP',
    '평균 배율 γ_t': 'mean factor γ_t',
    '분산 σ_{t}²': 'variance σ_t²',
    'score 손실의 가중치': 'Weight of the score loss',
    'λ = 1일 때 가중치 1/σ_{t}²': 'λ = 1 — weight 1/σ_t²',
    '조건부 score의 크기 배율 1/σ_t': 'size factor of the conditional score 1/σ_t',
    'λ = σ_{t}²일 때 가중치 1': 'λ = σ_t² — weight 1',
    // the figure kit splits a label at its subscript (σ_t → σ + subscript t), so the pieces it actually draws are listed too
    '= 1일 때 −(x − 1)': '= 1: −(x − 1)',
    '= −1일 때 −(x + 1)': '= −1: −(x + 1)',
    '평균 배율 γ': 'mean factor γ',
    '분산 σ': 'variance σ',
    'λ = 1일 때 가중치 1/σ': 'λ = 1 — weight 1/σ',
    '조건부 score의 크기 배율 1/σ': 'size factor of the conditional score 1/σ',
    '²일 때 가중치 1': '² — weight 1',
  });
  Object.assign(EM.en.fig, {
    scorefield: R`Top: the data distribution $p=\frac12\N(-2,1)+\frac12\N(2,1)$. Bottom: its score $\nabla\log p(x)=-x+2\tanh2x$ (curve) and arrows on the axis (the direction and size of the score). The score points toward higher density, so the arrows gather at the zeros $x\approx\pm2$ near the two peaks (filled dots) and split apart at $x=0$ between the two peaks (open dot). At $x=1$ the score is $0.93$ and points to the right peak. The drift of the reverse SDE pushes samples in this direction.`,
    revvar: R`If the forward process is $dX_t=dW_t$ with $p_0=\N(0,1)$, then $p_t=\N(0,1+t)$. The plot shows the variance of samples that start from $\N(0,3)$ at $t=2$ and go to $t=0$ with reverse Euler–Maruyama (read from right to left). With the score term the variance shrinks along the true value $1+t$, and at $t=0$ it is $1.26$ for $\Delta t=0.5$ and $1.05$ for $\Delta t=0.1$, approaching $1$. With noise alone the variance grows by $\Delta t$ every step and ends at $5$.`,
    scoremix: R`The data are the two points $\pm1$ and $X_t=X_0+\varepsilon$ ($\gamma_t=1$, $\sigma_t^2=1$). The conditional scores $-(x-x_0)$ (the two lines) each point to their own data point, and the true score $-x+\tanh x$ (bold line) is the average of the two lines mixed with the posterior probability $P(X_0=1\mid x)=\frac{1+\tanh x}2$. At $x=0.5$ this probability is $0.731$ and the score is $0.731\cdot0.5+0.269\cdot(-1.5)=-0.038$ (the three dots on the vertical dashed line). DSM gives one line at a time as the target, but what minimizes the squared error is their average, the bold line.`,
    ssmloss: R`One-dimensional data $X\sim\N(0,1)$ and the model $s(x)=ax$. The true score is $-x$, and the ideal loss $\E(aX+X)^2=(a+1)^2$ and the SSM loss $\E[s(X)^2+2s'(X)]=a^2+2a$ differ by $1$ at every $a$, so they share the minimizer $a=-1$ (dot). The SSM loss is computed from data samples alone, but in exchange it can be negative. The point is that the minimizers agree, not the values.`,
    vevp: R`The two quantities of the conditional distribution $\N(\gamma_tX_0,\sigma_t^2I)$ for $\sigma=\sqrt2$, $\beta=1$. Left: VE has $\gamma_t=1$, so the data do not shrink, while VP shrinks them by $\gamma_t=e^{-t}$. Right: the VE variance $\sigma^2t=2t$ grows without bound, and the VP variance $1-e^{-2t}$ levels off at $\frac{\sigma^2}{2\beta}=1$ (horizontal dashed line). For small $t$ the two variances start out the same, with slope $\sigma^2=2$. Both are drawn in one shot as $X_t=\gamma_tX_0+\sigma_t\varepsilon$.`,
    epsweight: R`The weight $\lambda/\sigma_t^2$ of the ε-parametrized loss for VP ($\beta=1$, $\sigma=\sqrt2$, $\sigma_t^2=1-e^{-2t}$). With $\lambda=1$ the weight $1/\sigma_t^2$ blows up as $t\to0$. It is $5.5$ at $t=0.1$ and $50.5$ at $t=0.01$. The size of the conditional score $-\varepsilon/\sigma_t$ also grows by the factor $1/\sigma_t$. Choosing $\lambda=\sigma_t^2$ makes the weight $1$, so every time enters the loss with the same size.`,
  });
  EM.en.ch[25] = {
    title: 'Score-Based Diffusion Models',
    fig: R`The density p_t made by the OU process dX = −X dt + √2 dW when the data are just the two points −2 and 2. The darkest line (t = 0.05) has two sharp peaks, and as t goes to 0.2, 0.5, 1, 2 the peaks move to the center and spread until they become a single N(0, 1). A diffusion model follows this change in reverse, that is, from N(0, 1) back to the two peaks`,
    tagline: R`Diffusion models make data from noise. The forward OU process turns data into a Gaussian, and the reverse SDE runs this process backward as long as we know the score $\nabla_x\log p_t$. The score is learned with denoising or sliced score matching, and in practice training uses the ε-parametrization, which predicts the added noise.`,
    summary: R`The second half of the 11/23 board notes took the OU process as the forward process and introduced Anderson’s reverse SDE. The 11/25 board notes covered the time reversal $Y_t=\bar X_{T-t}$, reverse Euler–Maruyama sampling, the ideal score loss, and denoising score matching (A1), and proved that (A1) has the same minimizer. The 11/30 recorded lecture proved sliced score matching (A2) with the Hutchinson trace estimator, integration by parts, and the Jacobian–vector product, and finished with the two OU processes VE and VP, the one-shot draw $X_t\overset{D}{=}\gamma_tX_0+\sigma_t\varepsilon$, the conditional score $-\varepsilon/\sigma_t$, the ε-parametrization, and the training loop. Notation slips on the board such as $\mathrm{Tr}(CBD)$, $\frac{d}{dt}$, and $dt$ are corrected here. The 12/2 class continues with the remaining part and DDPM.`,
    goals: [
      R`Explain what the score $\nabla_x\log p(x)$ means, and compute the score of a Gaussian and of a Gaussian mixture`,
      R`Write the reverse SDE, and explain why simply adding noise backward does not return to the data`,
      R`Derive one reverse Euler–Maruyama step by time reversal and compute it by hand`,
      R`Write the ideal score loss, and prove that denoising score matching (A1) equals it up to a constant`,
      R`Derive sliced score matching (A2) with the Hutchinson estimator, integration by parts, and the Jacobian–vector product`,
      R`Write the conditional distributions of the VE and VP processes, and derive the formula that draws $X_t$ in one shot and the conditional score $-\varepsilon/\sigma_t$`,
      R`Turn the loss into a noise-prediction problem with weight $\lambda(t)/\sigma_t^2$ through the ε-parametrization, and write the training loop`,
    ],
    secTitles: { '25.1': 'Reverse SDE', '25.2': 'Time reversal and sampling', '25.3': 'Score loss and DSM', '25.4': 'Sliced score matching', '25.5': 'VE, VP, one-shot draws', '25.6': 'ε-parametrization and training' },
    secs: {
      '25.1': { title: 'The Forward Process and the Reverse SDE', body: R`
:::idea In plain words
The forward process of a diffusion model mixes noise into the data little by little, until any image ends up as a fixed Gaussian noise. Generation runs this process backward. But adding noise backward is not enough to get back. To gather what has spread out, we need an arrow that points to “which way looks more like data,” and that arrow is the score.
:::

:::hand Class notes — the forward process and the reverse SDE
Let the data be $X_0\sim p_0=p_{data}$ and run the OU process $dX_t=-\beta X_t\,dt+\sigma\,dW_t$ up to time $T$; by [[ch24:24.6|Section 24.6]], $X_T\approx\N(\mathbf 0,\sigma_T^2I)$. Now we want to go back from noise to data.

For an ODE we simply walk backward: $x_{k-1}=x_k-\Delta t\,f(x_k,k\Delta t)$. For an SDE, walking with $X_{k-1}=X_k-\Delta t\,f-g\sqrt{\Delta t}\,Z_k$ does not work. Instead we solve the following reverse SDE from time $T$ down to $0$ (Anderson, 1982; the proof is not covered).
$$d\bar X_t=\big[f(\bar X_t,t)-g^2(t)\,\nabla_x\log p_t(\bar X_t)\big]dt+g(t)\,d\bar W_t,\qquad\bar X_T\sim p_T$$
Here $\bar W_t$ is a Brownian motion running backward in time, and $p_t$ is the marginal density of the forward process.
:::

:::key The reverse SDE
Let $p_t$ be the marginal density of the forward process $dX_t=f(X_t,t)\,dt+g(t)\,dW_t$, $X_0\sim p_0$. Start from $\bar X_T\sim p_T$ and solve the reverse SDE
$$d\bar X_t=\big[f(\bar X_t,t)-g^2(t)\,\nabla_x\log p_t(\bar X_t)\big]dt+g(t)\,d\bar W_t$$
from $t=T$ down to $0$. Then $\bar X_t\sim p_t$ at every time, and in particular $\bar X_0\sim p_0$. $\nabla_x\log p_t$ is called the score.
:::

**The score.** $\nabla_x\log p(x)=\frac{\nabla_xp(x)}{p(x)}$ is an arrow pointing in the direction where the density grows fastest. Think of it as pointing uphill on the probability landscape. Even if we don't know the normalizing constant $Z$, as in $p=\tilde p/Z$, we have $\nabla\log p=\nabla\log\tilde p$, so the computation does not need $Z$. For a Gaussian $\N(\mathbf m,s^2I)$, $\log p=-\frac{\lVert x-\mathbf m\rVert^2}{2s^2}+C$, so
$$\nabla_x\log\N(x;\mathbf m,s^2I)=-\frac{x-\mathbf m}{s^2}$$
which points toward the mean and gets longer the farther away we are.

**Why simply going backward fails.** The board wrote only the conclusion that it fails. The reason shows up in the variance. The noise $g\sqrt{\Delta t}\,Z$ only increases the variance, whichever direction it is added in. But to return to data we have to *gather* the spread-out distribution back into the sharp shape of the data, and only a drift that points toward higher density can reduce the variance. When we walk backward in time, $dt<0$, so $-g^2\nabla\log p_t\,dt$ becomes $+g^2\lvert dt\rvert\,\nabla\log p_t$ and pushes the sample in the direction of the score, that is, toward the data. Example 3 in Section 25.2 shows this effect in numbers.

:::fig scorefield
:::

:::ex Example 1 — Computing scores
(a) Find the score of $\N(2,\,0.5)$ at $x=3$. (b) Find the score of the mixture $p=\frac12\N(2,1)+\frac12\N(-2,1)$ at $x=1$.
---
(a) $-\frac{3-2}{0.5}=-2$. (b) With $\varphi$ the standard normal density, $p'(x)=\frac12\big(-(x-2)\varphi(x-2)-(x+2)\varphi(x+2)\big)$, so
$$\nabla\log p(x)=w(x)(2-x)+\big(1-w(x)\big)(-2-x),\qquad w(x)=\frac{\varphi(x-2)}{\varphi(x-2)+\varphi(x+2)}=\frac1{1+e^{-4x}}$$
Here $w$ is the posterior probability that $x$ came from the right peak, and the score is the average of the two component scores weighted by that probability. At $x=1$, $w=0.982$, so the score is $0.982\cdot1+0.018\cdot(-3)\approx0.928$. Simplifying the formula gives $-x+2\tanh(2x)$, which gives the same value. Even between the two peaks, the score points toward the nearer peak $2$.
:::

### Going deeper

Why the reverse SDE is right can be checked with the Fokker–Planck equation ([[ch24:24.7|Section 24.7]]). The forward density follows $\partial_tp_t=-\nabla\cdot(fp_t)+\frac{g^2}2\Delta p_t$. The diffusion term can be written as $\frac{g^2}2\Delta p_t=\nabla\cdot\big(\frac{g^2}2p_t\nabla\log p_t\big)$, so the same equation can be regrouped as the equation of a process with drift $f-g^2\nabla\log p_t$ and diffusion $g$, run backward. The board did not do this check.
` },
      '25.2': { title: 'Time Reversal and Reverse Euler–Maruyama Sampling', body: R`
:::idea In plain words
The reverse SDE is written with time decreasing from $T$ to $0$, so the familiar Euler–Maruyama cannot be used on it as it is. With a new clock $s=T-t$, it becomes an ordinary SDE whose time runs forward again, and we can apply Euler–Maruyama to that. The result is a simple step: one move in the score direction and one dose of noise.
:::

:::hand Class notes — time reversal and reverse Euler–Maruyama
Set $Y_t=\bar X_{T-t}$. Then $s=T-t$ and $ds=-dt$, so
$$dY_t=-\big[f-g^2\nabla\log p_{T-t}\big](Y_t,\,T-t)\,dt+g(T-t)\,dW_t,\qquad Y_0\sim p_T$$
The sign of the noise does not matter. Since the Gaussian is symmetric, the increments of $\bar W_s=W_T-W_{T-s}$ have the same distribution as the increments of $W$. With step $\Delta t$ and $k_f\Delta t=T$, applying Euler–Maruyama for $k=k_f,\dots,1$ gives
$$X_{k-1}=X_k-\Delta t\big[f(X_k,k\Delta t)-g^2(k\Delta t)\,\nabla\log p_{k\Delta t}(X_k)\big]+g(k\Delta t)\sqrt{\Delta t}\,Z_k$$
The board circled the signs in red. Opening the bracket, the score term becomes $+\Delta t\,g^2\nabla\log p$. For the OU process we start from $\bar X_{k_f}\sim\N(\mathbf 0,\sigma_T^2I)$ and walk
$$\bar X_{k-1}=\bar X_k-\Delta t\big(-\beta\bar X_k-\sigma^2s_\theta(\bar X_k,k\Delta t)\big)+\sigma\sqrt{\Delta t}\,Z_k$$
In place of the unknown score we put the trained neural network $s_\theta$.
:::

:::key Reverse Euler–Maruyama sampling
Start from $X_{k_f}\sim p_T$ (in practice $\N(\mathbf 0,\sigma_T^2I)$) and for $k=k_f,\dots,1$ repeat
$$X_{k-1}=X_k-\Delta t\big[f(X_k,t_k)-g^2(t_k)\,s_\theta(X_k,t_k)\big]+g(t_k)\sqrt{\Delta t}\,Z_k,\qquad t_k=k\Delta t,\ Z_k\sim\N(\mathbf 0,I)$$
then output $X_0$ as the sample. If $s_\theta\approx\nabla\log p_t$, then $X_0$ roughly follows $p_0=p_{data}$.
:::

**Check: the stationary OU.** If $p_0=\N(0,1)$, $\beta=1$, and $\sigma=\sqrt2$, then $\frac{\sigma^2}{2\beta}=1$, so $p_t=\N(0,1)$ for every $t$. The score is $-x$ and the reverse drift is $f-g^2\nabla\log p=-x+2x=x$. In the time of $Y$ the drift becomes $-x$, exactly the original OU process. This means that an OU process in its stationary state looks the same when run backward.

:::fig revvar
:::

:::ex Example 2 — One step
In the stationary OU above, what is $\bar X_{k-1}$ when $\bar X_k=2$, $\Delta t=0.5$, and $Z_k=0.5$?
---
$\bar X_{k-1}=2-0.5\cdot(-2-2\cdot(-2))+\sqrt2\sqrt{0.5}\cdot0.5=2-0.5\cdot2+0.5=1.5$. The bracket $f-g^2\nabla\log p$ is $-2+4=2$, and since we walk backward we move $\Delta t$ in the opposite direction.
:::

:::ex Example 3 — Does the variance shrink?
If the forward process is $dX_t=dW_t$ and $p_0=\N(0,1)$, then $p_t=\N(0,1+t)$. Start at $t=1$ with $X\sim\N(0,2)$ and take one reverse step with $\Delta t=0.5$. What is the variance? What if only noise is added, without the score term?
---
The score is $-\frac x2$, so one step is $X'=X-0.5\cdot\big(0-1\cdot(-\frac X2)\big)+\sqrt{0.5}\,Z=0.75X+\sqrt{0.5}\,Z$. The variance is $0.5625\cdot2+0.5=1.625$, which shrinks close to the variance $1.5$ of the true $p_{0.5}$. Without the score term it is $2+0.5=2.5$, which grows instead. Making the step smaller shrinks the gap $0.125$ in proportion to $\Delta t^2$ (proof page).
:::

### Going deeper

Three things must hold for the sampling to be right. They are the error of replacing the starting distribution $p_T$ by $\N(\mathbf 0,\sigma_T^2I)$, the error of $s_\theta$ differing from the true score, and the step error of Euler–Maruyama. The first shrinks like $e^{-\beta T}$, and the third shrinks as the step gets smaller. In the end the quality depends on the second, that is, on how well the score is learned, and that is the story from Section 25.3 on. The class did not prove these errors.
` },
      '25.3': { title: 'The Score Loss and Denoising Score Matching', body: R`
:::idea In plain words
We want to learn the score with a neural network $s_\theta(x,t)$, but we don't know the correct arrow $\nabla\log p_t$. What we do know is the correct answer for each training sample. If we made $x_t$ by adding noise to a data point $x_0$, the “arrow that undoes the added noise” can be written as a formula. This arrow is a noisy label of the true score, and least squares with noisy labels still has the same minimizer. This is denoising score matching.
:::

:::hand Class notes — the score loss and (A1)
We approximate the score with a neural network $s_\theta(x,t)$. For a weight $\lambda(t)>0$, the ideal loss is
$$\mathcal L(\theta)=\int_0^T\lambda(t)\,\E_{X_t}\big\lVert s_\theta(X_t,t)-\nabla_{x_t}\log p_t(X_t)\big\rVert^2dt$$
The problem is that $p_t$ is a blurred version of the unknown data distribution, so we don't know its score. So we change it into the following form.

(A1) denoising score matching:
$$\mathcal L(\theta)=\int_0^T\lambda(t)\,\E_{X_0}\E_{X_t\mid X_0}\big\lVert s_\theta(X_t,t)-\nabla_{x_t}\log p_{t|0}(X_t\mid X_0)\big\rVert^2dt+C$$

For the OU process, $p_{t|0}=\N(e^{-\beta t}x_0,\sigma_t^2I)$ has a closed form, so the target can be computed. The board also wrote down (A2) sliced score matching, but the professor said to focus only on (A1) that day. (A2) is covered in Section 25.4.
:::

:::key The score loss
$$\mathcal L(\theta)=\int_0^T\lambda(t)\,\E_{X_t\sim p_t}\big\lVert s_\theta(X_t,t)-\nabla_{x}\log p_t(X_t)\big\rVert^2dt,\qquad\lambda(t)>0$$
Its minimizer is $s_\theta(x,t)=\nabla_x\log p_t(x)$, but since $p_t$ is unknown, this formula cannot be computed as it is.
:::

:::key Denoising score matching (A1)
$$\mathcal L_{DSM}(\theta)=\int_0^T\lambda(t)\,\E_{X_0}\E_{X_t\mid X_0}\big\lVert s_\theta(X_t,t)-\nabla_{x_t}\log p_{t|0}(X_t\mid X_0)\big\rVert^2dt$$
This loss differs from $\mathcal L(\theta)$ only by a constant that does not depend on $\theta$. Hence the two losses have the same minimizer, and $\mathcal L_{DSM}$ is computed from data samples and the closed form $p_{t|0}$ alone.
:::

**The key identity.** The key to the proof is the fact that the true score is the posterior mean of the conditional score.
$$\nabla_x\log p_t(x)=\E\big[\nabla_x\log p_{t|0}(x\mid X_0)\ \big|\ X_t=x\big]$$
It follows by differentiating $p_t(x)=\int p_{t|0}(x\mid x_0)p_0(x_0)\,dx_0$ and using $\nabla p_{t|0}=p_{t|0}\nabla\log p_{t|0}$ and Bayes’ rule $p_{0|t}=\frac{p_{t|0}p_0}{p_t}$. Then (A1) becomes least squares on “noisy labels whose mean is the right answer,” and since the least-squares solution is the conditional mean, the minimizer does not change. The full proof is on the proof page.

:::key Conditional score of the OU process
Since $X_t\mid X_0\sim\N(e^{-\beta t}X_0,\sigma_t^2I)$,
$$\nabla_x\log p_{t|0}(x\mid x_0)=-\frac{x-e^{-\beta t}x_0}{\sigma_t^2}=-\frac{\varepsilon}{\sigma_t}\qquad\big(x=e^{-\beta t}x_0+\sigma_t\varepsilon\big)$$
It is an arrow that says to go back opposite to the added noise, and its length is proportional to $1/\sigma_t$.
:::

The board wrote that with $\lambda(t)=\sigma_t^2$ the loss term $\lambda\lVert s_\theta+\varepsilon/\sigma_t\rVert^2$ becomes $\lVert\sigma_ts_\theta+\varepsilon\rVert^2$, a problem of predicting the noise $\varepsilon$. It did not give the reason for this weight. As $t\to0$, $\sigma_t\to0$, so the size $1/\sigma_t$ of the conditional score blows up, and this weight prevents that and gives every time a similar weight. Section 25.6 reorganizes this as the ε-parametrization.

:::fig scoremix
:::

:::ex Example 4 — Conditional score and loss
With $\beta=1$, $\sigma=\sqrt2$, $t=\frac12\ln2$, $x_0=2\sqrt2$, and $x_t=3$, find the conditional score, $\varepsilon$, and the value of the loss term when $s_\theta=0$ and $\lambda=\sigma_t^2$.
---
$\sigma_t^2=1-e^{-\ln2}=\frac12$ and the mean is $e^{-t}x_0=\frac1{\sqrt2}\cdot2\sqrt2=2$, so the conditional score is $-\frac{3-2}{1/2}=-2$. $\varepsilon=\frac{3-2}{\sigma_t}=\sqrt2$, and $-\varepsilon/\sigma_t=-\sqrt2\cdot\sqrt2=-2$ matches. The loss term is $\frac12\cdot(0+2)^2=2$.
:::

:::ex Example 5 — The score as a posterior mean
The data are the two points $\pm1$ (each with probability one half) and $\gamma_t=1$, $\sigma_t^2=1$, so $p_t=\frac12\N(1,1)+\frac12\N(-1,1)$. At $x=0.5$, find the two conditional scores, the posterior probability, and the true score.
---
The conditional score is $-(0.5-1)=0.5$ for $x_0=1$ and $-(0.5+1)=-1.5$ for $x_0=-1$. The posterior probability is $P(X_0=1\mid x)=\frac1{1+e^{-2x}}=\frac1{1+e^{-1}}\approx0.731$. The true score is $0.731\cdot0.5+0.269\cdot(-1.5)\approx-0.038$, the same as the closed form $-x+\tanh x=-0.5+0.462$. The labels seen during training are either $0.5$ or $-1.5$, but the value the average converges to is $-0.038$.
:::
` },
      '25.4': { title: 'Sliced Score Matching', body: R`
:::idea In plain words
(A1) can be used only if we know the conditional distribution $p_{t|0}$ as a formula. Sliced score matching needs no correct arrow at all. Integration by parts moves the derivative of the unknown $p_t$ onto the neural network, which leaves the divergence of $s_\theta$ in the loss, and the divergence is estimated cheaply as the average rate of change along one random direction.
:::

:::hand Class notes — three losses and (A2)
After the original loss and (A1), (A2) sliced score matching is
$$\mathcal L(\theta)=\int_0^T\lambda(t)\,\E_{X_t}\Big[\lVert s_\theta(X_t,t)\rVert^2+2\,\E_v\Big[\frac{d}{dh}\,v^Ts_\theta(X_t+hv,t)\Big|_{h=0}\Big]\Big]dt+C$$
Here $v\in\R^d$ is a random vector with $\E[v_iv_j]=\delta_{ij}$, that is, $\E_v[vv^T]=I$, and the board’s example is $v_1,\dots,v_d\sim\N(0,1)$ independent. It looks very different from the original loss, but the goal that day was to show that it differs only by a constant $C$. The steps are as follows.

1. Hutchinson: $\E_v[v^TAv]=\mathrm{Tr}(A)$.
2. Expanding the original loss gives $\lVert s\rVert^2-2\langle s,\nabla\log p_t\rangle+\lVert\nabla\log p_t\rVert^2$, and the last term goes into $C$.
3. Integration by parts (Gauss–Green): $-\E_{X_t}\langle s_\theta,\nabla\log p_t\rangle=\E_{X_t}[\nabla_x\cdot s_\theta]$.
4. The divergence is the trace of the Jacobian $D_xs_\theta\in\R^{d\times d}$, so apply 1 to $A=D_xs_\theta$.
5. $v^TD_xs_\theta\,v=\frac{d}{dh}v^Ts_\theta(x+hv,t)\big|_{h=0}$ (the Jacobian–vector product, JVP).
:::

:::key Hutchinson trace estimator
If a random vector $v\in\R^n$ satisfies $\E[vv^T]=I_n$, then for every $A\in\R^{n\times n}$
$$\E_v\big[v^TAv\big]=\mathrm{Tr}(A)$$
holds. The proof follows from $v^TAv=\mathrm{Tr}(v^TAv)=\mathrm{Tr}(Avv^T)$ (the cyclic property of the trace) and the linearity of expectation and trace.
:::

:::warn Board notation
Both the board and the spoken lecture wrote the cyclic property of the trace as $\mathrm{Tr}(BCD)=\mathrm{Tr}(DBC)=\mathrm{Tr}(CBD)$, but the last one should be $\mathrm{Tr}(CDB)$. The step the proof actually uses, $\mathrm{Tr}(v^TAv)=\mathrm{Tr}(Avv^T)$, is a correct cycle with $B=v^T$, $C=A$, $D=v$, so the conclusion stands. In (A2) on the first page the derivative is written like $\frac{d}{dt}$, but it should be $\frac{d}{dh}$. The integral in the first line of the third page ends with $dt$, but it is an integral over space, so it should be $dx$.
:::

**One step of integration by parts.** Since $X_t\sim p_t$,
$$-\E_{X_t}\langle s_\theta,\nabla\log p_t\rangle=-\int\Big\langle s_\theta(x,t),\frac{\nabla p_t(x)}{p_t(x)}\Big\rangle p_t(x)\,dx=-\int\langle s_\theta,\nabla p_t\rangle\,dx=\int(\nabla_x\cdot s_\theta)\,p_t\,dx$$
The last equality uses $\int s_i\,\partial_ip_t\,dx=-\int(\partial_is_i)\,p_t\,dx$ coordinate by coordinate, and the boundary term vanishes because $s_\theta p_t\to0$ at infinity. The lecture called this “compact support,” but a Gaussian does not have bounded support, so what is really needed is the condition that it decays fast enough at infinity. The result is
$$\mathcal L(\theta)=\int_0^T\lambda(t)\,\E_{X_t\sim p_t}\big[\lVert s_\theta(X_t,t)\rVert^2+2\,\nabla_x\cdot s_\theta(X_t,t)\big]dt+C$$
so the derivative of the unknown $p_t$ has moved onto the neural network, which we can differentiate. Now we only need samples of $X_t$.

:::key Sliced score matching (A2)
$$\mathcal L(\theta)=\int_0^T\lambda(t)\,\E_{X_t}\Big[\lVert s_\theta(X_t,t)\rVert^2+2\,\E_v\Big[\frac{d}{dh}\,v^Ts_\theta(X_t+hv,t)\Big|_{h=0}\Big]\Big]dt+C,\qquad\E[vv^T]=I$$
holds. It rests on $\nabla_x\cdot s=\mathrm{Tr}(D_xs)=\E_v[v^TD_xs\,v]$ and $\frac{d}{dh}v^Ts(x+hv)\big|_{h=0}=v^TD_xs(x)\,v$. Neither $p_t$ nor $p_{t|0}$ is needed.
:::

**Why “sliced,” and why it is cheap.** Building the $d\times d$ Jacobian takes $d$ backward passes. For a $64\times64\times3$ image, $d=12288$, and there are about $1.5\times10^8$ entries. The JVP $D_xs_\theta\,v$ looks only at how $s_\theta$ changes along one random direction $v$, that is, at one slice of the vector field cut along one direction, so forward-mode automatic differentiation computes it for about the cost of one forward pass. The professor said that both DSM and SSM are known to work well.

:::fig ssmloss
:::

:::ex Example 6 — Hutchinson by hand
For $A=\begin{pmatrix}1&2\\3&4\end{pmatrix}$ and random signs $v\in\{\pm1\}^2$ (each case with probability $\frac14$), what are the values of $v^TAv$ and their mean?
---
$v^TAv=a_{11}v_1^2+a_{22}v_2^2+v_1v_2(a_{12}+a_{21})=5+5v_1v_2$. For $v=(1,1),(1,-1),(-1,1),(-1,-1)$ it is $10,0,0,10$, and the mean is $5=\mathrm{Tr}A$. The off-diagonal entries cancel because $\E[v_1v_2]=0$.
:::

:::ex Example 7 — Comparing the two losses in one dimension
With $p_t=\N(0,1)$ and $s_a(x)=ax$, compare the integrand of (A2), $\E[s_a^2+2s_a']$, with the original loss $\E[(s_a-\nabla\log p)^2]$.
---
The (A2) side is $\E[a^2X^2]+2a=a^2+2a$, and the original loss is $\E[(aX+X)^2]=(a+1)^2=a^2+2a+1$. The difference is the constant $1=\E\lvert\nabla\log p\rvert^2$, and both are smallest at $a=-1$, that is, at the true score $-x$.
:::

:::ex Example 8 — A JVP as a scalar derivative
For $s(x)=(x_1^2,\,x_1x_2)$, $x=(1,3)$, and $v=(1,2)$, compute $v^TD_xs\,v$ in two ways.
---
$D_xs=\begin{pmatrix}2x_1&0\\x_2&x_1\end{pmatrix}=\begin{pmatrix}2&0\\3&1\end{pmatrix}$, so $D_xs\,v=(2,5)$ and $v^TD_xs\,v=2+10=12$. As a scalar, $g(h)=v^Ts(x+hv)=(1+h)^2+2(1+h)(3+2h)=7+12h+5h^2$, so $g'(0)=12$, the same. At this point the divergence is $\mathrm{Tr}\,D_xs=3$, and averaging over random choices of $v$ converges to $3$.
:::
` },
      '25.5': { title: 'VE and VP, and One-Shot Draws', body: R`
:::idea In plain words
Two forward processes are used in practice. VE spreads forever, like ink dropped into still water, and VP stops at a fixed width, like ink tied to a spring. For both, a sample at time $t$ can be made in one line, “shrink the data and add one Gaussian,” without solving the SDE step by step.
:::

:::hand Class notes — two OU processes and a remark
The conditional distribution of the OU process is $X_t\mid X_0\sim\N\big(e^{-\beta t}X_0,\frac{\sigma^2}{2\beta}(1-e^{-2\beta t})\big)$.

(i) VE (variance exploding): $dX_t=\sigma\,dW_t$, the case $\beta\to0$. The mean is $e^{-\beta t}X_0\to X_0$, and the variance has the form $\frac00$ at $\beta=0$, so L’Hôpital’s rule in $\beta$ gives $\frac{2t\sigma^2e^{-2\beta t}}2\to t\sigma^2$. Hence $X_t\mid X_0\sim\N(X_0,\,t\sigma^2I)$, and the variance explodes as $t\to\infty$.

(ii) VP (variance preserving): $dX_t=-\beta X_t\,dt+\sigma\,dW_t$. As $t\to\infty$ the variance converges to $\frac{\sigma^2}{2\beta}$.

Remark: in both cases $X_t\mid X_0\sim\N(\gamma_tX_0,\sigma_t^2I)$. If $\varepsilon\sim\N(\mathbf 0,I)$ is drawn independent of $X_0$ and $Y_t=\gamma_tX_0+\sigma_t\varepsilon$, then $X_t\overset{D}{=}Y_t$.
:::

| | $\gamma_t$ | $\sigma_t^2$ | $t\to\infty$ |
|---|---|---|---|
| VE $dX_t=\sigma\,dW_t$ | $1$ | $t\sigma^2$ | variance goes to infinity |
| VP $dX_t=-\beta X_t\,dt+\sigma\,dW_t$ | $e^{-\beta t}$ | $\frac{\sigma^2}{2\beta}(1-e^{-2\beta t})$ | $\N(\mathbf 0,\frac{\sigma^2}{2\beta}I)$ |

:::key VE and VP
The VE process $dX_t=\sigma\,dW_t$ has $X_t\mid X_0\sim\N(X_0,t\sigma^2I)$, and the VP process $dX_t=-\beta X_t\,dt+\sigma\,dW_t$ has $X_t\mid X_0\sim\N\big(e^{-\beta t}X_0,\frac{\sigma^2}{2\beta}(1-e^{-2\beta t})I\big)$. VE is the limit of VP as $\beta\to0$.
:::

**What the names mean.** The “variance preserving” of VP holds exactly when $\Var(X_0)=\frac{\sigma^2}{2\beta}$. Then $\Var(X_t)=e^{-2\beta t}\frac{\sigma^2}{2\beta}+\frac{\sigma^2}{2\beta}(1-e^{-2\beta t})=\frac{\sigma^2}{2\beta}$, the same for every $t$. If the data are normalized to variance $1$, choose $\sigma^2=2\beta$. The lecture only said that the variance stays at a fixed value. When sampling starts, VE does not shrink the mean, so $T\sigma^2$ must be much larger than the spread of the data before the starting distribution can be taken as $\N(\mathbf 0,T\sigma^2I)$.

:::key One-shot draw
If $X_t\mid X_0\sim\N(\gamma_tX_0,\sigma_t^2I)$ and $\varepsilon\sim\N(\mathbf 0,I)$ is independent of $X_0$,
$$X_t\overset{D}{=}\gamma_tX_0+\sigma_t\varepsilon$$
holds. Fixing $X_0=x_0$, the right side is also $\N(\gamma_tx_0,\sigma_t^2I)$, so the conditional distributions agree, and averaging over $p_0$ the marginal distributions agree too.
:::

:::warn Board notation
On this page and the next two, the board wrote $\varepsilon\sim\N(0,1)$. Since the covariance is $\sigma_t^2I$, in $d$ dimensions it means $\varepsilon\sim\N(\mathbf 0,I)$.
:::

When training needs a sample at time $t$, there is no need to simulate the SDE up to $t$. We shrink the data point by the factor $\gamma_t$ and add one Gaussian. This has the same form as the VAE reparameterization $\mathbf z=\mu+\sigma\odot\varepsilon$ ([[ch23:23.7|Section 23.7]]).

:::fig vevp
:::

:::ex Example 9 — VE as the limit of VP
For $\sigma=2$ and $t=3$, compare the conditional variance of VE with the conditional variance of VP for $\beta=1,\,0.1,\,0.01,\,10^{-4}$.
---
VE gives $t\sigma^2=12$. The VP variance $\frac{4}{2\beta}(1-e^{-6\beta})$ is $1.995$, $9.024$, $11.647$, $11.996$ in turn, approaching $12$.
:::

:::ex Example 10 — One-shot draw
For VP with $\beta=1$, $\sigma=\sqrt2$, $t=\frac12\ln2$, we drew $x_0=2\sqrt2$ and $\varepsilon=\sqrt2$. What is $x_t$? What about VE with $\sigma=1$, $t=4$, $x_0=1$, $\varepsilon=0.5$?
---
For VP, $\gamma_t=e^{-t}=\frac1{\sqrt2}$ and $\sigma_t=\frac1{\sqrt2}$, so $x_t=2+1=3$ (the same point as in Example 4). For VE, $\gamma_t=1$ and $\sigma_t=\sqrt{4}=2$, so $x_t=1+2\cdot0.5=2$.
:::
` },
      '25.6': { title: 'The ε-Parametrization and Training', body: R`
:::idea In plain words
The conditional score is the added noise $\varepsilon$ times $-\frac1{\sigma_t}$. So instead of asking the neural network to predict the score, we can ask it to predict the noise itself. The noise is a standard Gaussian at every time, so the size of the target stays fixed and training becomes much easier. The professor called this technique “very important.”
:::

:::hand Class notes — conditional score, ε-parametrization, training
Since $\log p_{t|0}(x_t\mid x_0)=-\frac1{2\sigma_t^2}\lVert x_t-\gamma_tx_0\rVert^2+C$, we get $\nabla_{x_t}\log p_{t|0}(x_t\mid x_0)=-\frac{x_t-\gamma_tx_0}{\sigma_t^2}$, and substituting $X_t\overset{D}{=}\gamma_tX_0+\sigma_t\varepsilon$ gives
$$\nabla_{x_t}\log p_{t|0}(X_t\mid X_0)\overset{D}{=}-\frac{\varepsilon}{\sigma_t}$$
Defining the scaled score network $\varepsilon_\theta(x_t,t):=-\sigma_t\,s_\theta(x_t,t)$, (A1) becomes
$$\mathcal L(\theta)=\int_0^T\frac{\lambda(t)}{\sigma_t^2}\,\E_{X_0\sim p_0}\E_{\varepsilon\sim\N(\mathbf 0,I)}\big\lVert\varepsilon_\theta(\gamma_tX_0+\sigma_t\varepsilon,t)-\varepsilon\big\rVert^2dt$$
The time integral is replaced by an expectation over $t\sim U[0,T]$: $\int_0^Tf(t)\,dt=T\,\E_{t\sim U[0,T]}[f(t)]$.
:::

:::key The ε-parametrization
With $\varepsilon_\theta(x_t,t)=-\sigma_t\,s_\theta(x_t,t)$, that is, $s_\theta=-\varepsilon_\theta/\sigma_t$, denoising score matching becomes
$$\mathcal L(\theta)=T\,\E_{t\sim U[0,T],\,X_0\sim p_0,\,\varepsilon\sim\N(\mathbf 0,I)}\Big[\frac{\lambda(t)}{\sigma_t^2}\big\lVert\varepsilon_\theta(\gamma_tX_0+\sigma_t\varepsilon,t)-\varepsilon\big\rVert^2\Big]$$
The neural network predicts the added noise instead of the score, and the score is recovered as $-\varepsilon_\theta/\sigma_t$.
:::

**Why the weight is $\lambda/\sigma_t^2$.** $s_\theta-\nabla\log p_{t|0}=-\frac{\varepsilon_\theta}{\sigma_t}+\frac{\varepsilon}{\sigma_t}=-\frac{\varepsilon_\theta-\varepsilon}{\sigma_t}$, and squaring removes the sign and leaves $\frac1{\sigma_t^2}$. Choosing $\lambda(t)=\sigma_t^2$ makes the weight $1$, so the loss is just $\lVert\varepsilon_\theta-\varepsilon\rVert^2$, the same expression as $\lVert\sigma_ts_\theta+\varepsilon\rVert^2$ in Section 25.3.

:::warn Board notation
In the recorded audio the weight sounds like “lambda t sigma t squared,” which can be mistaken for a product, but as on the board it is the quotient $\lambda(t)/\sigma_t^2$. It is the factor that comes from squaring $-\frac1{\sigma_t}$, as above.
:::

**Why performance changes.** If we predict the score directly, the target $-\varepsilon/\sigma_t$ has size about $1/\sigma_t$, which blows up as $t\to0$. If we predict the noise, the target $\varepsilon$ has size about $1$ regardless of time, and the neural network solves the same kind of problem at every $t$. The professor said that performance differs a lot depending on whether this technique is used. The lecture also called this a reparametrization, but added that it is different from the VAE reparameterization. The VAE rewrites a random variable, while here we rewrite the output of the neural network.

:::key Training loop
Repeat until the loss is small enough.
1. Draw $X_0\sim p_0=p_{data}$, $t\sim U[0,T]$, and $\varepsilon\sim\N(\mathbf 0,I)$.
2. Form $X_t=\gamma_tX_0+\sigma_t\varepsilon$ ($\gamma_t$ and $\sigma_t$ are the closed forms in the VE and VP table).
3. Take one optimization step with $\frac{\lambda(t)}{\sigma_t^2}\nabla_\theta\lVert\varepsilon_\theta(X_t,t)-\varepsilon\rVert^2$.
:::

One draw of $(t,X_0,\varepsilon)$ gives an unbiased estimate of the loss, so stochastic gradient descent can be used as it is, and the factor $T$ in front does not change the minimizer. The lecture stopped at training. For sampling, put $s_\theta=-\varepsilon_\theta/\sigma_t$ in place of the score in the reverse Euler–Maruyama of Section 25.2. The 12/2 class was announced to cover the remaining part and the start of DDPM.

:::fig epsweight
:::

:::ex Example 11 — The size of the two losses
For VE with $\sigma_t=2$ and $\varepsilon=0.5$ (the point of Example 10), the neural network output $s_\theta=-0.2$. What are $\varepsilon_\theta$, the noise loss $\lVert\varepsilon_\theta-\varepsilon\rVert^2$, and the score loss $\lVert s_\theta-\nabla\log p_{t|0}\rVert^2$?
---
$\varepsilon_\theta=-2\cdot(-0.2)=0.4$, and the noise loss is $(0.4-0.5)^2=0.01$. The conditional score is $-0.5/2=-0.25$, so the score loss is $(-0.2+0.25)^2=0.0025$. Since $0.0025=0.01/\sigma_t^2$, the weight $1/\sigma_t^2$ shows up directly.
:::

:::ex Example 12 — The time integral by sampling
For $f(t)=t^2$ and $T=3$, compare $\int_0^Tf(t)\,dt$ with $T\,\E_{t\sim U[0,T]}[f(t)]$.
---
$\int_0^3t^2\,dt=9$, and $\E[t^2]=\frac{T^2}3=3$, so $T\cdot3=9$, the same.
:::
` },
    },
    probs: [
      // 25.1
      { q: R`Which statement about the score $\nabla_x\log p(x)$ is correct?`,
        choices: [R`It points in the direction where the density grows fastest, and it can be computed without knowing the normalizing constant`, R`It is the value of the density $p(x)$ itself`, R`It can be computed only if the normalizing constant is known`, R`It always points to the origin`],
        sol: R`$\nabla\log p=\nabla p/p$, so it has the same direction as $\nabla p$. If $p=\tilde p/Z$, then $\nabla\log p=\nabla\log\tilde p$, so $Z$ disappears. It points to the origin only for a Gaussian with mean $0$.` },
      { q: R`Find the score of $\N(1,\,4)$ at $x=3$.`,
        sol: R`The score of a Gaussian is $-\frac{x-m}{s^2}=-\frac24=-0.5$. It points toward the mean $1$, that is, to the left.` },
      { q: R`Find the score of the mixture $p=\frac12\N(2,1)+\frac12\N(-2,1)$ at $x=-1$.`,
        sol: R`The score is $-x+2\tanh(2x)$, so $1+2\tanh(-2)=1-2\cdot0.964\approx-0.928$. It is the value of Example 1 with only the sign flipped, and it points toward the nearer peak $-2$.` },
      { q: R`When a forward SDE is solved backward, what is the best reason that adding only the noise backward, as in $X_{k-1}=X_k-\Delta t\,f-g\sqrt{\Delta t}\,Z_k$, fails to return to the data?`,
        choices: [R`New noise only increases the variance, so it cannot gather the spread-out distribution toward the data`, R`Because the sign of $Z_k$ is wrong`, R`Because $\Delta t$ becomes negative`, R`Because the drift $f$ cannot be computed`],
        sol: R`The sign of the noise does not affect the distribution. Only a drift pointing toward higher density, that is, the score term $-g^2\nabla\log p_t$, can reduce the variance and restore the sharp shape of the data.` },
      { q: R`When the OU forward process is run up to a long enough $T$, what is used in practice as the starting distribution of the reverse SDE?`,
        choices: [R`$\N(\mathbf 0,\sigma_T^2I)$`, R`The data distribution $p_0$`, R`$\N(\mathbf 0,T\,I)$`, R`A uniform distribution`],
        sol: R`$X_T\mid X_0\sim\N(e^{-\beta T}X_0,\sigma_T^2I)$ and $e^{-\beta T}\approx0$, so $p_T\approx\N(\mathbf 0,\sigma_T^2I)$. This can be drawn without knowing the data.` },
      { q: R`In the one-dimensional VP process $dX_t=-\beta X_t\,dt+\sigma\,dW_t$, let the data be $p_0=\N(0,a)$. (1) Find $p_t$. (2) Write the score $\nabla\log p_t$ and the reverse drift $f-g^2\nabla\log p_t$. (3) Show that the reverse drift becomes $\beta x$ when $a=\frac{\sigma^2}{2\beta}$, and explain what this means.`,
        sol: R`**(1)** $X_t$ is $e^{-\beta t}X_0$ plus an independent $\N(0,\sigma_t^2)$, so $p_t=\N(0,v_t)$ with $v_t=e^{-2\beta t}a+\frac{\sigma^2}{2\beta}(1-e^{-2\beta t})$.
**(2)** The score is $-x/v_t$, and the reverse drift is $-\beta x+\sigma^2x/v_t$.
**(3)** If $a=\frac{\sigma^2}{2\beta}$, then $v_t=\frac{\sigma^2}{2\beta}$ is constant and the reverse drift is $-\beta x+2\beta x=\beta x$. Since we walk backward, $x\mapsto x-\Delta t\,\beta x$, which has the same shape as an OU process pulling toward the origin, so the stationary OU process looks the same when run backward.`,
        rubric: R`- (1) The variance of $p_t$ — 4 points
- (2) The score and the reverse drift — 3 points
- (3) $\beta x$ and its interpretation — 3 points` },
      // 25.2
      { q: R`In the stationary OU with $p_t=\N(0,1)$ ($\beta=1$, $\sigma=\sqrt2$), what is $\bar X_{k-1}$ after one reverse Euler–Maruyama step with $\bar X_k=1$, $\Delta t=0.1$, and $Z_k=1$?`,
        sol: R`The reverse drift is $f-g^2\nabla\log p=-x+2x=x$, so $\bar X_{k-1}=1-0.1\cdot1+\sqrt{0.2}\cdot1\approx0.9+0.447=1.347$.` },
      { q: R`Which is a correct reverse Euler–Maruyama step? ($t_k=k\Delta t$, $Z_k\sim\N(\mathbf 0,I)$)`,
        choices: [R`$X_{k-1}=X_k-\Delta t\big[f(X_k,t_k)-g^2\nabla\log p_{t_k}(X_k)\big]+g\sqrt{\Delta t}\,Z_k$`, R`$X_{k-1}=X_k+\Delta t\big[f(X_k,t_k)-g^2\nabla\log p_{t_k}(X_k)\big]+g\sqrt{\Delta t}\,Z_k$`, R`$X_{k-1}=X_k-\Delta t\big[f(X_k,t_k)+g^2\nabla\log p_{t_k}(X_k)\big]+g\sqrt{\Delta t}\,Z_k$`, R`$X_{k-1}=X_k-\Delta t\,f(X_k,t_k)-g\sqrt{\Delta t}\,Z_k$`],
        sol: R`The drift of the time reversal $Y_t=\bar X_{T-t}$ is $-[f-g^2\nabla\log p]$. Opening the bracket, the score term is $+\Delta t\,g^2\nabla\log p$, which pushes the sample toward higher density. The fourth is the wrong method with no score term.` },
      { q: R`With the forward process $dX_t=dW_t$ and $p_0=\N(0,1)$, $p_t=\N(0,1+t)$. Starting at $t=3$ with $X\sim\N(0,4)$, what is the variance after one reverse step with $\Delta t=1$?`,
        sol: R`Putting in the score $-x/4$ gives $X'=X-1\cdot\big(0-1\cdot(-\frac X4)\big)+Z=0.75X+Z$, with variance $0.5625\cdot4+1=3.25$. The variance of the true $p_2$ is $3$, and without the score term it would be $5$.` },
      { q: R`When time is reversed with $Y_t=\bar X_{T-t}$, why don't we need to worry about the sign of the noise term?`,
        choices: [R`Because the Gaussian is symmetric, so the backward-counted increment $W_T-W_{T-s}$ also has the same distribution as an increment of Brownian motion`, R`Because $g$ is always positive`, R`Because the noise term is proportional to $\Delta t$ and negligible`, R`Because the score term cancels the noise`],
        sol: R`$\N(\mathbf 0,hI)$ keeps the same distribution when multiplied by $-1$, and the backward-counted increments are also independent of each other. So $\bar W$ can be replaced by an ordinary $W$.` },
      { q: R`Consider the reverse SDE $d\bar X_t=\big[f-g^2\nabla\log p_t\big](\bar X_t,t)\,dt+g(t)\,d\bar W_t$, $\bar X_T\sim p_T$. (a) Derive the SDE of $Y_t=\bar X_{T-t}$ and explain the sign of the noise term. (b) Apply Euler–Maruyama to $Y$ and write one reverse Euler–Maruyama step for $X_{k-1}$. (c) For the OU process with $p_0=\N(0,1)$, $\beta=1$, $\sigma=\sqrt2$, find the reverse drift and take one step with $\bar X_k=2$, $\Delta t=0.5$, $Z_k=0.5$.`,
        sol: R`**(a)** With $s=T-t$, $ds=-dt$, so $dY_t=-\big[f-g^2\nabla\log p_{T-t}\big](Y_t,T-t)\,dt+g(T-t)\,dW_t$, $Y_0\sim p_T$. The backward-counted increment $W_T-W_{T-s}$ has the same distribution as an increment of Brownian motion because of the symmetry of the Gaussian, so the sign of the noise does not matter.
**(b)** The step of $Y$ from its time $T-t_k$ to $T-t_{k-1}$, that is, from time $t_k$ to $t_{k-1}$ of $X$, is $X_{k-1}=X_k-\Delta t\big[f(X_k,t_k)-g^2(t_k)\nabla\log p_{t_k}(X_k)\big]+g(t_k)\sqrt{\Delta t}\,Z_k$.
**(c)** $\frac{\sigma^2}{2\beta}=1$, so $p_t=\N(0,1)$ with score $-x$, and the reverse drift is $-x+2x=x$. One step gives $2-0.5\cdot2+\sqrt2\sqrt{0.5}\cdot0.5=1.5$.`,
        rubric: R`- (a) The sign of the drift from $ds=-dt$ — 3 points
- (a) Why the sign of the noise does not matter — 2 points
- (b) The reverse Euler–Maruyama formula — 2 points
- (c) The reverse drift $x$ and the value $1.5$ — 3 points` },
      { q: R`With the forward process $dX_t=\sigma\,dW_t$ and $p_0=\N(0,a)$, $p_t=\N(0,v_t)$ with $v_t=a+\sigma^2t$. (1) Write one reverse Euler–Maruyama step $X'$ in terms of $X$ and $Z$. (2) Show that if $X\sim\N(0,v_t)$, then $\Var(X')=v_{t-\Delta t}+\frac{\sigma^4\Delta t^2}{v_t}$. (3) Compare with the variance of a step that drops the score term and adds only noise, and explain the role of the score term.`,
        sol: R`**(1)** $f=0$ and the score is $-x/v_t$, so $X'=X-\Delta t\big(0-\sigma^2(-X/v_t)\big)+\sigma\sqrt{\Delta t}\,Z=\big(1-\frac{\sigma^2\Delta t}{v_t}\big)X+\sigma\sqrt{\Delta t}\,Z$.
**(2)** $Z$ is independent of $X$, so $\Var(X')=\big(1-\frac{\sigma^2\Delta t}{v_t}\big)^2v_t+\sigma^2\Delta t=v_t-2\sigma^2\Delta t+\frac{\sigma^4\Delta t^2}{v_t}+\sigma^2\Delta t=v_t-\sigma^2\Delta t+\frac{\sigma^4\Delta t^2}{v_t}$, and $v_t-\sigma^2\Delta t=v_{t-\Delta t}$.
**(3)** Adding only noise gives $v_t+\sigma^2\Delta t$, so the variance grows and moves $2\sigma^2\Delta t$ away from the true value. The score term shrinks $X$ by the factor $1-\frac{\sigma^2\Delta t}{v_t}$ and takes $2\sigma^2\Delta t$ off the variance, so it beats the $\sigma^2\Delta t$ added by the noise, and the variance shrinks correctly up to an error of order $\Delta t^2$.`,
        rubric: R`- (1) The formula for one step — 3 points
- (2) The variance computation and $v_{t-\Delta t}$ — 4 points
- (3) Comparison with adding only noise, and the role of the score term — 3 points` },
      // 25.3
      { q: R`Why can't the ideal score loss $\int\lambda\,\E\lVert s_\theta-\nabla\log p_t\rVert^2dt$ be computed as it is?`,
        choices: [R`$p_t$ is a blurred version of the unknown data distribution, so its score is unknown`, R`$\lambda(t)$ cannot be chosen`, R`$s_\theta$ cannot be differentiated`, R`The time integral diverges`],
        sol: R`$p_t=\int p_{t|0}(\cdot\mid x_0)p_0(x_0)\,dx_0$ and $p_0$ is unknown, so the target $\nabla\log p_t$ cannot be computed. DSM replaces the target with the conditional score, which has a closed form.` },
      { q: R`For the VP process with $\beta=1$, $\sigma=\sqrt2$, $t=\ln2$, and $x_0=2$, $x_t=2$, what is the conditional score $\nabla_x\log p_{t|0}(x_t\mid x_0)$?`,
        sol: R`$\gamma_t=e^{-\ln2}=\frac12$, so the mean is $1$, and $\sigma_t^2=1-\frac14=\frac34$. The conditional score is $-\frac{2-1}{3/4}=-\frac43$.` },
      { q: R`For the sample of the previous problem, what is the added noise $\varepsilon$?`,
        sol: R`$x_t=\gamma_tx_0+\sigma_t\varepsilon$, so $\varepsilon=\frac{2-1}{\sqrt3/2}=\frac2{\sqrt3}\approx1.155$. $-\varepsilon/\sigma_t=-\frac2{\sqrt3}\cdot\frac2{\sqrt3}=-\frac43$ matches the previous answer.` },
      { q: R`The data are the two points $\pm1$ (each with probability one half) and $p_t=\frac12\N(1,1)+\frac12\N(-1,1)$. Find the true score at $x=1$.`,
        sol: R`The score is $-x+\tanh x$, so $-1+0.762=-0.238$. Averaging the two conditional scores $0$ and $-2$ with the posterior probability $P(X_0=1\mid x=1)=\frac1{1+e^{-2}}\approx0.881$ also gives $0.881\cdot0+0.119\cdot(-2)\approx-0.238$.` },
      { q: R`If the denoising score matching loss is minimized with an expressive enough $s_\theta$, what is the optimal $s_\theta(x,t)$?`,
        choices: [R`The true score $\nabla_x\log p_t(x)$`, R`The conditional score of one particular data point`, R`$\mathbf 0$`, R`The maximum of the conditional scores`],
        sol: R`The least-squares solution is the conditional mean of the labels, $\E[\nabla\log p_{t|0}(x\mid X_0)\mid X_t=x]$, and this equals the true score. That is why the two losses have the same minimizer.` },
      { q: R`Using the OU conditional score $-\varepsilon/\sigma_t$ and setting $\lambda(t)=\sigma_t^2$, what does the loss term $\lambda\lVert s_\theta+\varepsilon/\sigma_t\rVert^2$ become?`,
        choices: [R`$\lVert\sigma_ts_\theta+\varepsilon\rVert^2$`, R`$\lVert s_\theta+\varepsilon\rVert^2$`, R`$\sigma_t^4\lVert s_\theta+\varepsilon\rVert^2$`, R`$\lVert\sigma_ts_\theta-\varepsilon\rVert^2/\sigma_t^2$`],
        sol: R`$\sigma_t^2\lVert s_\theta+\varepsilon/\sigma_t\rVert^2=\lVert\sigma_ts_\theta+\varepsilon\rVert^2$. It is a problem in which $-\sigma_ts_\theta$ predicts the noise $\varepsilon$.` },
      { q: R`Let $p_t(x)=\int p_{t|0}(x\mid x_0)\,p_0(x_0)\,dx_0$ and $\tilde u_t=\nabla_x\log p_{t|0}(X_t\mid X_0)$. (a) Show that $\nabla_x\log p_t(x)=\E\big[\tilde u_t\mid X_t=x\big]$. (b) Use this to show that the ideal loss $\int\lambda\,\E_{X_t}\lVert s_\theta-\nabla\log p_t\rVert^2dt$ and (A1) $\int\lambda\,\E_{X_0}\E_{X_t\mid X_0}\lVert s_\theta-\tilde u_t\rVert^2dt$ differ by a constant that does not depend on $\theta$. (c) Write $\tilde u_t$ for the OU process, and find its value at $\beta=1$, $\sigma=\sqrt2$, $t=\frac12\ln2$, $x_0=2\sqrt2$, $x_t=3$.`,
        sol: R`**(a)** Swapping the derivative and the integral and using $\nabla p_{t|0}=p_{t|0}\nabla\log p_{t|0}$,
$\nabla\log p_t(x)=\frac{1}{p_t(x)}\int\nabla_xp_{t|0}(x\mid x_0)p_0(x_0)\,dx_0=\int\frac{p_{t|0}(x\mid x_0)p_0(x_0)}{p_t(x)}\nabla\log p_{t|0}(x\mid x_0)\,dx_0$, and by Bayes’ rule the fraction is $p_{0|t}(x_0\mid x)$, so this is $\E[\tilde u_t\mid X_t=x]$.
**(b)** In $\lVert s-u\rVert^2=\lVert s\rVert^2-2\langle s,u\rangle+\lVert u\rVert^2$ the last term has no $\theta$, so it is a constant. Since $s$ depends only on $X_t$, by (a) $\E_{X_t}\langle s,u\rangle=\E_{X_t}\E_{X_0\mid X_t}\langle s,\tilde u\rangle$, and also $\E_{X_t}\lVert s\rVert^2=\E_{X_t}\E_{X_0\mid X_t}\lVert s\rVert^2$. By iterated expectation $\E_{X_t}\E_{X_0\mid X_t}=\E_{X_0}\E_{X_t\mid X_0}$, and adding and subtracting $\lVert\tilde u\rVert^2$, which has no $\theta$, gives $\E_{X_0}\E_{X_t\mid X_0}\lVert s-\tilde u\rVert^2+C$.
**(c)** $\tilde u_t=-\frac{X_t-e^{-\beta t}X_0}{\sigma_t^2}$. For the given values $\sigma_t^2=\frac12$ and the mean is $2$, so the value is $-\frac{3-2}{1/2}=-2$.`,
        rubric: R`- (a) Moving the derivative inside the integral, $\nabla p=p\nabla\log p$ — 2 points
- (a) The posterior mean by Bayes’ rule — 2 points
- (b) Expanding the square and the constant term — 2 points
- (b) The (A1) form from (a) and iterated expectation — 2 points
- (c) The conditional score formula and the value $-2$ — 2 points` },
      { q: R`For random variables $X$ and $Y$, consider a function $s(X)$ of $X$ alone. (1) Show that $\E\lVert s(X)-Y\rVert^2=\E\lVert s(X)-\E[Y\mid X]\rVert^2+c$ and that $c$ does not depend on $s$. (2) Explain what this corresponds to in denoising score matching.`,
        sol: R`**(1)** Let $m(X)=\E[Y\mid X]$ and write $s-Y=(s-m)+(m-Y)$. The cross term is $2\E\big[\langle s-m,\ \E[m-Y\mid X]\rangle\big]=0$. Hence $\E\lVert s-Y\rVert^2=\E\lVert s-m\rVert^2+\E\lVert m-Y\rVert^2$, and the second term is $c$.
**(2)** With $X=X_t$ and $Y=\tilde u_t$ (the conditional score), $m(X_t)=\nabla\log p_t(X_t)$. The conditional score is a label of the true score that is noisy but unbiased, and least squares with noisy labels still has its minimizer at the conditional mean, that is, at the true score.`,
        rubric: R`- (1) The decomposition and why the cross term is $0$ — 6 points
- (2) The correspondence with DSM — 4 points` },
      // 25.4
      { q: R`For $A=\begin{pmatrix}1&2\\3&4\end{pmatrix}$ and $v=(1,-1)$, what is $v^TAv$?`,
        sol: R`$v^TAv=a_{11}-a_{12}-a_{21}+a_{22}=0$. A single value differs from $\mathrm{Tr}A=5$, but averaging over random signs gives $5$.` },
      { q: R`What condition on the random vector $v$ is needed for the Hutchinson estimator $\E_v[v^TAv]=\mathrm{Tr}(A)$ to hold?`,
        choices: [R`$\E[vv^T]=I$`, R`$\lVert v\rVert=1$`, R`All components of $v$ are positive`, R`$v$ is an eigenvector of $A$`],
        sol: R`$\E[v^TAv]=\mathrm{Tr}(A\,\E[vv^T])$, so $\E[vv^T]=I$ is enough. Standard normal components or random $\pm1$ signs satisfy this condition.` },
      { q: R`Which is a correct statement of the cyclic property of the trace?`,
        choices: [R`$\mathrm{Tr}(BCD)=\mathrm{Tr}(DBC)=\mathrm{Tr}(CDB)$`, R`$\mathrm{Tr}(BCD)=\mathrm{Tr}(CBD)$`, R`$\mathrm{Tr}(BCD)=\mathrm{Tr}(DCB)$`, R`$\mathrm{Tr}(BCD)=\mathrm{Tr}(B)\mathrm{Tr}(C)\mathrm{Tr}(D)$`],
        sol: R`The trace stays the same when the order of a product is rotated, but in general it changes when the order is swapped. The board’s $\mathrm{Tr}(CBD)$ is a mistake for $\mathrm{Tr}(CDB)$. For example, with $B=\begin{pmatrix}0&1\\0&0\end{pmatrix}$, $C=\begin{pmatrix}0&0\\1&0\end{pmatrix}$, $D=\begin{pmatrix}1&0\\0&0\end{pmatrix}$, $\mathrm{Tr}(BCD)=1$ but $\mathrm{Tr}(CBD)=0$.` },
      { q: R`With $p_t=\N(0,4)$ and $s_a(x)=ax$, which $a$ minimizes the integrand of (A2), $\E[s_a(X)^2+2s_a'(X)]$?`,
        sol: R`$\E[a^2X^2]+2a=4a^2+2a$, which is smallest at $a=-\frac14$. This equals the true score $-x/4$.` },
      { q: R`For $s(x)=(x_1x_2,\,x_2^2)$, $x=(2,1)$, and $v=(1,1)$, what is $\frac{d}{dh}v^Ts(x+hv)\big|_{h=0}$?`,
        sol: R`$D_xs=\begin{pmatrix}x_2&x_1\\0&2x_2\end{pmatrix}=\begin{pmatrix}1&2\\0&2\end{pmatrix}$ and $D_xs\,v=(3,2)$, so the answer is $5$. As a scalar, $g(h)=(2+h)(1+h)+(1+h)^2$ and $g'(0)=1+2+2=5$.` },
      { q: R`Why does (A2) compute the divergence with $\frac{d}{dh}v^Ts_\theta(x+hv)$ instead of the full Jacobian?`,
        choices: [R`The Jacobian needs $d$ backward passes, but a JVP costs about one forward pass`, R`The Jacobian is not symmetric, so its trace is not defined`, R`A JVP is more accurate than the Jacobian`, R`Because $v$ is an eigenvector of the Jacobian`],
        sol: R`Building the $d\times d$ Jacobian requires a backward pass for every output component, but the rate of change along one direction $v$ is computed at once by forward-mode automatic differentiation. The accuracy is the same, and the trace comes out only after averaging over $v$.` },
      { q: R`For a $64\times64\times3$ image, how many entries does the Jacobian $D_xs_\theta$ of $s_\theta$ have?`,
        sol: R`$d=64\cdot64\cdot3=12288$, so there are $d^2\approx1.51\times10^8$ entries.` },
      { q: R`Derive (A2) sliced score matching. (a) Use the cyclic property of the trace to show that $\E[vv^T]=I$ implies $\E_v[v^TAv]=\mathrm{Tr}(A)$. (b) Show that $-\E_{X_t\sim p_t}\langle s_\theta,\nabla\log p_t\rangle=\E_{X_t\sim p_t}[\nabla_x\cdot s_\theta]$ when $p_t$ decays fast enough at infinity. (c) Show that $\frac{d}{dh}v^Ts(x+hv)\big|_{h=0}=v^TD_xs(x)\,v$, and put (a)–(c) together to explain why (A2) differs from the original loss only by a constant.`,
        sol: R`**(a)** $v^TAv$ is $1\times1$, so $\mathrm{Tr}(v^TAv)=\mathrm{Tr}(Avv^T)$. Expectation and trace are linear, so they can be swapped, and $A$ is constant, so $\E[v^TAv]=\mathrm{Tr}(A\,\E[vv^T])=\mathrm{Tr}(A)$.
**(b)** $-\int\langle s,\frac{\nabla p_t}{p_t}\rangle p_t\,dx=-\int\langle s,\nabla p_t\rangle\,dx$, and integrating by parts in each coordinate gives $-\int s_i\partial_ip_t\,dx=\int(\partial_is_i)p_t\,dx$ (the boundary term is $0$ because $s\,p_t\to0$). Summing gives $\int(\nabla\cdot s)p_t\,dx=\E[\nabla\cdot s]$.
**(c)** By the chain rule $\frac{d}{dh}s(x+hv)=D_xs(x+hv)\,v$, and $v$ does not depend on $h$, so $\frac{d}{dh}v^Ts(x+hv)=v^TD_xs(x+hv)\,v$, which is $v^TD_xs(x)\,v$ at $h=0$. Expanding the original loss gives $\lVert s\rVert^2-2\langle s,\nabla\log p_t\rangle+\lVert\nabla\log p_t\rVert^2$, and the last term does not depend on $\theta$. By (b) the middle term becomes $2\nabla\cdot s=2\,\mathrm{Tr}(D_xs)$, and by (a) and (c) this becomes $2\,\E_v\big[\frac{d}{dh}v^Ts(x+hv)\big|_{h=0}\big]$. This is (A2).`,
        rubric: R`- (a) The cyclic property and linearity — 3 points
- (b) Canceling $p_t$, integration by parts, and the boundary term — 3 points
- (c) The JVP by the chain rule — 2 points
- (c) Putting the three steps together into (A2) — 2 points` },
      // 25.5
      { q: R`For the VE process $dX_t=3\,dW_t$, what is the variance of $X_2\mid X_0$?`,
        sol: R`$X_t\mid X_0\sim\N(X_0,t\sigma^2)$, so the variance is $18$.` },
      { q: R`For the VP process with $\beta=0.5$ and $\sigma=1$, if $\Var(X_0)=1$, what is $\Var(X_3)$?`,
        sol: R`$\frac{\sigma^2}{2\beta}=1=\Var(X_0)$, so $\Var(X_t)=e^{-2\beta t}\cdot1+1\cdot(1-e^{-2\beta t})=1$, the same for every $t$. This is the case where variance preservation holds exactly.` },
      { q: R`Which statement about VE and VP is correct?`,
        choices: [R`VE has $\gamma_t=1$ and a conditional variance $t\sigma^2$ that grows without bound, while the variance of VP converges to $\frac{\sigma^2}{2\beta}$`, R`The variance of VE converges to $\frac{\sigma^2}{2\beta}$`, R`The mean of VP stays at $X_0$`, R`Both have $\gamma_t=e^{-\beta t}$`],
        sol: R`VE has no drift, so its mean stays at $X_0$ and its variance explodes as $t\sigma^2$. VP shrinks its mean as $e^{-\beta t}X_0$, and its variance goes to a finite value.` },
      { q: R`For VP with $\beta=1$, $\sigma=\sqrt2$, $t=\ln2$, we drew $x_0=4$ and $\varepsilon=-1$. What is the $x_t$ made by the one-shot draw?`,
        sol: R`$\gamma_t=\frac12$ and $\sigma_t=\sqrt{1-\frac14}=\frac{\sqrt3}2$, so $x_t=2-0.866\approx1.134$.` },
      { q: R`What is the limit as $\beta\to0$ of the conditional variance $\frac{\sigma^2}{2\beta}(1-e^{-2\beta t})$ of the VP process with $\sigma=2$ and $t=1$?`,
        sol: R`L’Hôpital’s rule in $\beta$ gives $\frac{2t\sigma^2e^{-2\beta t}}{2}\to t\sigma^2=4$. It equals the variance of VE.` },
      { q: R`Which condition is essential in the proof of $X_t\overset{D}{=}\gamma_tX_0+\sigma_t\varepsilon$?`,
        choices: [R`$\varepsilon\sim\N(\mathbf 0,I)$ is independent of $X_0$`, R`$X_0$ is Gaussian`, R`$\gamma_t=1$`, R`$\sigma_t$ is monotone in $t$`],
        sol: R`For $\gamma_tx_0+\sigma_t\varepsilon\sim\N(\gamma_tx_0,\sigma_t^2I)$ to hold with $X_0=x_0$ fixed, the distribution of $\varepsilon$ must not change with $X_0$. The data distribution can be anything.` },
      { q: R`(a) Send $\beta\to0$ in the VP conditional distribution to get the VE conditional distribution $\N(X_0,t\sigma^2I)$ (L’Hôpital’s rule). (b) Show that if $X_t\mid X_0\sim\N(\gamma_tX_0,\sigma_t^2I)$ and $\varepsilon\sim\N(\mathbf 0,I)$ is independent of $X_0$, then $X_t\overset{D}{=}\gamma_tX_0+\sigma_t\varepsilon$. (c) Explain why (b) is useful in training.`,
        sol: R`**(a)** The mean is $e^{-\beta t}X_0\to X_0$. The variance $\frac{\sigma^2(1-e^{-2\beta t})}{2\beta}$ has the form $\frac00$ at $\beta=0$, and differentiating the numerator and the denominator in $\beta$ gives $\frac{2t\sigma^2e^{-2\beta t}}2\to t\sigma^2$.
**(b)** In $Y_t=\gamma_tX_0+\sigma_t\varepsilon$, fix $X_0=x_0$. Since $\varepsilon$ is independent of $X_0$, $Y_t\mid X_0=x_0\sim\N(\gamma_tx_0,\sigma_t^2I)$, the same distribution as $X_t\mid X_0=x_0$. Both start from the same $X_0\sim p_0$, so the marginal distributions averaged over $p_0$ are also the same.
**(c)** A sample at time $t$ can be made directly from one data point and one Gaussian, without solving the SDE step by step, so the cost stays fixed even when $t$ is drawn at random in the training loop.`,
        rubric: R`- (a) The limit of the mean and the variance by L’Hôpital — 4 points
- (b) Equal conditional distributions, then marginal distributions — 4 points
- (c) Its use in training — 2 points` },
      // 25.6
      { q: R`With $\sigma_t=0.5$ and $s_\theta(x_t,t)=1.2$, what is $\varepsilon_\theta(x_t,t)$?`,
        sol: R`$\varepsilon_\theta=-\sigma_ts_\theta=-0.6$.` },
      { q: R`With $\sigma_t=0.5$, actual noise $\varepsilon=-0.5$, and $\varepsilon_\theta=-0.6$, what is the score loss $\lVert s_\theta-\nabla\log p_{t|0}\rVert^2$?`,
        sol: R`The noise loss is $(-0.6+0.5)^2=0.01$, and the score loss is that divided by $\sigma_t^2=0.25$, which is $0.04$. Computing directly, $s_\theta=1.2$ and the conditional score is $-\varepsilon/\sigma_t=1$, so the score loss is $(0.2)^2=0.04$.` },
      { q: R`For $t\sim U[0,2]$, what is $\E[t^3]$? (Check that $\int_0^2t^3\,dt=T\,\E[t^3]$.)`,
        sol: R`$\E[t^3]=\frac1T\int_0^Tt^3\,dt=\frac12\cdot4=2$, and $T\cdot2=4=\int_0^2t^3\,dt$.` },
      { q: R`What is the best reason the ε-parametrization makes training easier?`,
        choices: [R`The target $\varepsilon$ has size about $1$ at every $t$, so it is easier to handle than the score target $-\varepsilon/\sigma_t$, which blows up as $t\to0$`, R`The number of network parameters goes down`, R`The conditional score is no longer needed`, R`The sampling stage is no longer needed`],
        sol: R`The score target has size $1/\sigma_t$ and blows up as $t\to0$, but the noise target is always a standard Gaussian. The neural network solves the same kind of problem at every time. Sampling is still done with reverse Euler–Maruyama.` },
      { q: R`What is the correct order of work in one iteration of the training loop?`,
        choices: [R`Draw $X_0$, $t$, $\varepsilon$ → $X_t=\gamma_tX_0+\sigma_t\varepsilon$ → one step with $\frac{\lambda(t)}{\sigma_t^2}\lVert\varepsilon_\theta(X_t,t)-\varepsilon\rVert^2$`, R`Draw $X_T$ → reverse SDE down to $X_0$ → compute the loss`, R`Draw $X_0$ → simulate the SDE up to $t$ → score loss`, R`Draw only $\varepsilon$ → one step with $\lVert\varepsilon_\theta(\varepsilon,t)\rVert^2$`],
        sol: R`Thanks to the one-shot draw, the SDE is not simulated. The second is sampling, not training.` },
      { q: R`Consider a forward process with $X_t\overset{D}{=}\gamma_tX_0+\sigma_t\varepsilon$, $\varepsilon\sim\N(\mathbf 0,I)$. (a) Show that the conditional score has the same distribution as $-\varepsilon/\sigma_t$. (b) Set $\varepsilon_\theta=-\sigma_ts_\theta$ and turn (A1) into $\int_0^T\frac{\lambda(t)}{\sigma_t^2}\E_{X_0}\E_\varepsilon\lVert\varepsilon_\theta(\gamma_tX_0+\sigma_t\varepsilon,t)-\varepsilon\rVert^2dt$. (c) Replace the time integral by an expectation over $t\sim U[0,T]$, and write the loss when $\lambda(t)=\sigma_t^2$. (d) For VE with $\sigma_t=2$, $\varepsilon=0.5$, and $s_\theta=-0.2$, find the noise loss and the score loss.`,
        sol: R`**(a)** $\log p_{t|0}(x_t\mid x_0)=-\frac{\lVert x_t-\gamma_tx_0\rVert^2}{2\sigma_t^2}+C$, so $\nabla_{x_t}\log p_{t|0}=-\frac{x_t-\gamma_tx_0}{\sigma_t^2}$, and substituting $x_t=\gamma_tx_0+\sigma_t\varepsilon$ gives $-\varepsilon/\sigma_t$.
**(b)** $s_\theta-\nabla\log p_{t|0}=-\frac{\varepsilon_\theta}{\sigma_t}+\frac{\varepsilon}{\sigma_t}=-\frac{\varepsilon_\theta-\varepsilon}{\sigma_t}$, and squaring gives $\frac1{\sigma_t^2}\lVert\varepsilon_\theta-\varepsilon\rVert^2$. The expectation over $X_t\mid X_0$ becomes an expectation over $\varepsilon$, which gives the stated formula.
**(c)** $\int_0^Tf\,dt=T\,\E_{t\sim U[0,T]}[f(t)]$, so $\mathcal L=T\,\E_{t,X_0,\varepsilon}\big[\frac{\lambda(t)}{\sigma_t^2}\lVert\varepsilon_\theta-\varepsilon\rVert^2\big]$, and with $\lambda=\sigma_t^2$ it is $T\,\E\lVert\varepsilon_\theta(\gamma_tX_0+\sigma_t\varepsilon,t)-\varepsilon\rVert^2$.
**(d)** $\varepsilon_\theta=0.4$, the noise loss is $0.01$, and the score loss is $(-0.2+0.25)^2=0.0025=0.01/4$.`,
        rubric: R`- (a) The gradient of the Gaussian log and the substitution — 2 points
- (b) Grouping the difference by $\sigma_t$ and squaring, and the weight $\lambda/\sigma_t^2$ — 3 points
- (c) Switching to the uniform distribution and $\lambda=\sigma_t^2$ — 3 points
- (d) The two values — 2 points` },
    ],
  };
})();
