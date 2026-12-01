/* English text — final exam prep mock exam A (exams-5.js). Problems are listed in the same order as in the exam. */
window.EM = window.EM || { chapters: [], exams: [] };
EM.en = EM.en || { ch: {}, pf: {}, ex: {}, qz: {}, fig: {} };
(function () {
  const R = String.raw;
  const G = 'Final prep · Weeks 12–14';
  Object.assign(EM.en.ex, {
  fa: {
    group: G,
    groupDesc: 'One exam-style set covering Units 24–25 (stochastic differential equations, score-based diffusion models). The first ten problems are short checks of numerical methods, the Itô integral, the OU process, Fokker–Planck, reverse sampling, the conditional score, Hutchinson, JVP and one-shot sampling; the two written problems at the end find the moments of the OU process in two ways and derive everything from denoising score matching to the ε-parametrization.',
    kind: 'Final exam style · Diffusion models', title: 'SDEs, the Reverse SDE, and Score Matching', scopeText: 'Units 24–25',
    desc: 'Briefly check a Heun step, the Itô isometry, the OU variance, Fokker–Planck, reverse Euler–Maruyama, the conditional score, Hutchinson, JVP and a VE sample, then derive the OU moments and go from DSM to the ε-parametrization.',
    probs: [
      { q: R`When the SDE $dX_t=u_t(X_t)\,dt+\sigma\,dW_t$ is solved by Euler–Maruyama with step $h$, which is the correct size of the noise term added in one step? ($\epsilon\sim\N(0,1)$)`,
        choices: [R`$h\,\sigma\epsilon$`, R`$\sqrt h\,\sigma\epsilon$`, R`$h^2\sigma\epsilon$`, R`$\sigma\epsilon$`],
        sol: R`$W_{t+h}-W_t\sim\N(0,h)$, so the increment is $\sqrt h\,\epsilon$. With $h\epsilon$ the variance over $n=t/h$ steps is $th\to0$ and vanishes, and with $\epsilon$ it is $t/h\to\infty$ and blows up.` },
      { q: R`Taking one Heun step of size $h=0.2$ for the ODE $\frac{d}{dt}X_t=X_t$, $X_0=1$, what is $X_{0.2}$?`,
        sol: R`The prediction is $X'_{0.2}=1+0.2\cdot1=1.2$ and the correction $X_{0.2}=1+\frac{0.2}2(1+1.2)=1.22$. The difference from the true value $e^{0.2}\approx1.2214$ is $0.0014$, while Euler’s $1.2$ is off by $0.021$.` },
      { q: R`What is $\E\Big[\Big(\int_0^2(1+s)\,dW_s\Big)^2\Big]$? (you may enter an expression)`,
        sol: R`By the Itô isometry it is $\int_0^2(1+s)^2ds=\Big[\frac{(1+s)^3}3\Big]_0^2=\frac{27-1}3=\frac{26}3\approx8.667$. The integrand is deterministic, so no expectation is needed.` },
      { q: R`For the OU process $dX_t=-2X_t\,dt+2\,dW_t$, $X_0=1$, what is $\Var(X_t)$ at $t=\frac{\ln2}2$?`,
        sol: R`$\beta=2$ and $\sigma=2$, so $\frac{\sigma^2}{2\beta}=1$ and $e^{-2\beta t}=e^{-2\ln2}=\frac14$. The variance is $1-\frac14=0.75$, and the mean is $e^{-\ln2}=0.5$.` },
      { q: R`Which Fokker–Planck equation does the density $p_t$ of the one-dimensional SDE $dX_t=f(X_t,t)\,dt+g(t)\,dW_t$ satisfy?`,
        choices: [R`$\partial_tp_t=-\partial_x(fp_t)+\frac{g^2}2\partial_x^2p_t$`, R`$\partial_tp_t=\partial_x(fp_t)+g^2\partial_x^2p_t$`, R`$\partial_tp_t=-f\,\partial_xp_t+\frac{g^2}2\partial_x^2p_t$`, R`$\partial_tp_t=-\partial_x(fp_t)+g\,\partial_xp_t$`],
        sol: R`The transport term is $-\partial_x(fp_t)$, the derivative of the product of $f$ and $p_t$, and the diffusion term is $\frac{g^2}2\partial_x^2p_t$, which comes from $(\Delta W)^2\approx\Delta t$. The third choice misses $-p_t\,\partial_xf$ when $f$ varies with $x$.` },
      { q: R`The forward process is $dX_t=dW_t$ with $p_0=\N(0,1)$, so $p_t=\N(0,1+t)$. Using reverse Euler–Maruyama $X_{k-1}=X_k-\Delta t\,[f-g^2\nabla\log p_t(X_k)]+g\sqrt{\Delta t}\,Z$, we take a step of $\Delta t=0.5$ from $t=1$, $X_k=2$ and draw $Z=0.4$. What is $X_{k-1}$? (you may enter an expression)`,
        sol: R`The score is $-\frac x{1+t}=-1$, and $f=0$, $g=1$, so $f-g^2\nabla\log p_t=1$. Then $X_{k-1}=2-0.5\cdot1+\sqrt{0.5}\cdot0.4=1.5+0.283=1.783$. The score term pulled the sample by $0.5$ toward the origin, where the density is higher.` },
      { q: R`For the VP process $dX_t=-X_t\,dt+\sqrt2\,dW_t$ with $t=\ln2$ and $x_0=1$, what is the conditional score $\nabla_x\log p_{t|0}(x\mid x_0)$ at $x=1$? (you may enter an expression)`,
        sol: R`$\gamma_t=e^{-\ln2}=\frac12$ and $\sigma_t^2=1-e^{-2\ln2}=\frac34$. The conditional score is $-\frac{x-\gamma_tx_0}{\sigma_t^2}=-\frac{1-0.5}{0.75}=-\frac23$.` },
      { q: R`For the Hutchinson estimator $\E[\mathbf v^TA\mathbf v]=\mathrm{Tr}A$ to hold for every square matrix $A$, what does the random vector $\mathbf v$ need?`,
        choices: [R`$\E[\mathbf v\mathbf v^T]=I$`, R`$\lVert\mathbf v\rVert=1$`, R`$\mathbf v$ is Gaussian`, R`$\E[\mathbf v]=\mathbf 0$ is enough`],
        sol: R`$\E[\mathbf v^TA\mathbf v]=\E[\mathrm{Tr}(A\mathbf v\mathbf v^T)]=\mathrm{Tr}(A\,\E[\mathbf v\mathbf v^T])$, so $\E[\mathbf v\mathbf v^T]=I$ is enough. A Rademacher vector with entries $\pm1$ also works, so it need not be Gaussian, and a unit vector drawn uniformly on the sphere gives $\E[\mathbf v\mathbf v^T]=\frac1dI$ and therefore $\frac1d\mathrm{Tr}A$.` },
      { q: R`For $\mathbf s(\mathbf x)=(x_1^2x_2,\ x_1+x_2^3)$, $\mathbf x=(1,1)$ and $\mathbf v=(1,-1)$, what is the quantity $\mathbf v^T(D_{\mathbf x}\mathbf s)\mathbf v$ that enters sliced score matching?`,
        sol: R`The Jacobian is $\begin{pmatrix}2x_1x_2&x_1^2\\1&3x_2^2\end{pmatrix}=\begin{pmatrix}2&1\\1&3\end{pmatrix}$, and the JVP is $D\mathbf s\,\mathbf v=(2-1,\ 1-3)=(1,-2)$. So $\mathbf v^T(1,-2)=1+2=3$. Differentiating the scalar function $h\mapsto\mathbf v^T\mathbf s(\mathbf x+h\mathbf v)$ at $h=0$ gives the same value.` },
      { q: R`For the VE process $dX_t=2\,dW_t$, what is the $X_t$ drawn in one shot with $x_0=3$, $t=0.25$, $\varepsilon=-1$?`,
        sol: R`For VE, $\gamma_t=1$ and $\sigma_t=\sigma\sqrt t=2\cdot0.5=1$, so $X_t=3+1\cdot(-1)=2$. It is drawn directly, without simulating the SDE up to $0.25$.` },
      { q: R`Consider the OU process $dX_t=-\beta X_t\,dt+\sigma\,dW_t$ ($\beta>0$) with $X_0=x_0$ (a fixed number).
(a) Compute the change $dY_t$ of $Y_t=e^{\beta t}X_t$ and show that $X_t=e^{-\beta t}x_0+\sigma\int_0^te^{-\beta(t-s)}\,dW_s$. State where you use the fact that $e^{\beta t}$ is a deterministic function.
(b) Using the two properties of the Itô integral, find $\E[X_t]$ and $\Var(X_t)$, and write down the limiting distribution as $t\to\infty$.
(c) Multiplying the Fokker–Planck equation by $x^2$ and integrating shows that $m_2(t)=\E[X_t^2]$ follows $m_2'=-2\beta m_2+\sigma^2$. Solve this ODE, check that it gives the same answer as (b), and find the value of $m_2$ for $\beta=1$, $\sigma=\sqrt2$, $x_0=3$, $t=\ln2$.`,
        sol: R`
**(a)** $e^{\beta t}$ is deterministic and differentiable, so the product rule has no Itô correction term. $dY_t=\beta e^{\beta t}X_t\,dt+e^{\beta t}dX_t=\beta e^{\beta t}X_t\,dt+e^{\beta t}(-\beta X_t\,dt+\sigma\,dW_t)=\sigma e^{\beta t}dW_t$. Integrating from $0$ to $t$ gives $Y_t=x_0+\sigma\int_0^te^{\beta s}dW_s$, and multiplying by $e^{-\beta t}$,
$$X_t=e^{-\beta t}x_0+\sigma\int_0^te^{-\beta(t-s)}\,dW_s$$
as claimed.
**(b)** The Itô integral has mean $0$, so $\E[X_t]=e^{-\beta t}x_0$. By the isometry,
$$\Var(X_t)=\sigma^2\int_0^te^{-2\beta(t-s)}ds=\frac{\sigma^2}{2\beta}\big(1-e^{-2\beta t}\big).$$
The Itô integral of a deterministic function is Gaussian, so $X_t\sim\N\big(e^{-\beta t}x_0,\frac{\sigma^2}{2\beta}(1-e^{-2\beta t})\big)$, and as $t\to\infty$ it tends to $\N\big(0,\frac{\sigma^2}{2\beta}\big)$. The process forgets its starting point $x_0$.
**(c)** The stationary solution is $m_2^*=\frac{\sigma^2}{2\beta}$, and the difference $m_2-m_2^*$ decays like $e^{-2\beta t}$, so
$$m_2(t)=\frac{\sigma^2}{2\beta}+\Big(x_0^2-\frac{\sigma^2}{2\beta}\Big)e^{-2\beta t}.$$
From (b), $\E[X_t^2]=\E[X_t]^2+\Var(X_t)=e^{-2\beta t}x_0^2+\frac{\sigma^2}{2\beta}(1-e^{-2\beta t})$, which rearranges to the same formula. For $\beta=1$, $\sigma=\sqrt2$, $x_0=3$, $t=\ln2$, $m_2=1+(9-1)\cdot\frac14=\boxed{3}$, which matches the square of the mean, $2.25$ (the mean is $1.5$), plus the variance $0.75$.`,
        rubric: R`
- (a) Computing $dY_t=\sigma e^{\beta t}dW_t$ and stating why there is no correction term (a deterministic function) — 5 points
- (a) Integrating to get the formula for $X_t$ — 2 points
- (b) The mean $e^{-\beta t}x_0$ (the Itô integral has mean $0$) — 2 points
- (b) The variance $\frac{\sigma^2}{2\beta}(1-e^{-2\beta t})$ by the isometry, and the limit $\N(0,\frac{\sigma^2}{2\beta})$ — 4 points
- (c) The solution of the ODE and its agreement with (b) — 3 points
- (c) $m_2=3$ — 2 points` },
      { q: R`For a forward process with $X_t\mid X_0\sim\N(\gamma_tX_0,\sigma_t^2I)$ we train a score model $\mathbf s_\theta(\mathbf x,t)$. Here $p_t$ is the marginal density of $X_t$ and $p_{t|0}$ the conditional density.
(a) Show that $\nabla_{\mathbf x}\log p_{t|0}(\mathbf x\mid\mathbf x_0)=-\frac{\mathbf x-\gamma_t\mathbf x_0}{\sigma_t^2}$, and that for $X_t=\gamma_tX_0+\sigma_t\varepsilon$ this is $-\varepsilon/\sigma_t$.
(b) Show that $\nabla\log p_t(\mathbf x)=\E\big[\nabla\log p_{t|0}(\mathbf x\mid X_0)\,\big|\,X_t=\mathbf x\big]$, and use it to show that $\E\lVert\mathbf s_\theta(X_t)-\nabla\log p_t(X_t)\rVert^2$ and $\E\lVert\mathbf s_\theta(X_t)-\nabla\log p_{t|0}(X_t\mid X_0)\rVert^2$ differ only by a constant that does not depend on $\theta$. Assume that differentiation and integration can be interchanged.
(c) Show that with $\varepsilon_\theta=-\sigma_t\mathbf s_\theta$ the loss term $\lambda(t)\lVert\mathbf s_\theta-\nabla\log p_{t|0}\rVert^2$ becomes $\frac{\lambda(t)}{\sigma_t^2}\lVert\varepsilon_\theta-\varepsilon\rVert^2$, and, in one dimension with $\sigma_t=0.2$, $\varepsilon=0.3$, $s_\theta=-1$, find the value of the loss for $\lambda=1$ and for $\lambda=\sigma_t^2$. Give the reason for choosing $\lambda=\sigma_t^2$ in one sentence.`,
        sol: R`
**(a)** $\log p_{t|0}(\mathbf x\mid\mathbf x_0)=-\frac{\lVert\mathbf x-\gamma_t\mathbf x_0\rVert^2}{2\sigma_t^2}+C$ ($C$ does not depend on $\mathbf x$), so the gradient is $-\frac{\mathbf x-\gamma_t\mathbf x_0}{\sigma_t^2}$. Substituting $\mathbf x=\gamma_t\mathbf x_0+\sigma_t\varepsilon$ makes the numerator $\sigma_t\varepsilon$, which gives $-\varepsilon/\sigma_t$.
**(b)** Differentiating $p_t(\mathbf x)=\int p_{t|0}(\mathbf x\mid\mathbf x_0)p_0(\mathbf x_0)\,d\mathbf x_0$ and using $\nabla p_{t|0}=p_{t|0}\nabla\log p_{t|0}$,
$$\nabla\log p_t(\mathbf x)=\frac{\int\nabla\log p_{t|0}(\mathbf x\mid\mathbf x_0)\,p_{t|0}(\mathbf x\mid\mathbf x_0)p_0(\mathbf x_0)\,d\mathbf x_0}{p_t(\mathbf x)},$$
and since $\frac{p_{t|0}p_0}{p_t}$ is the posterior density $p(\mathbf x_0\mid\mathbf x)$, this is a conditional expectation. Now expand the two squares. The $\lVert\mathbf s_\theta\rVert^2$ terms are the same, and the terms $\lVert\nabla\log p_t\rVert^2$ and $\lVert\nabla\log p_{t|0}\rVert^2$, which do not depend on $\theta$, are constants. For the cross terms, the tower property gives
$$\E\big[\mathbf s_\theta(X_t)^T\nabla\log p_{t|0}(X_t\mid X_0)\big]=\E\big[\mathbf s_\theta(X_t)^T\E[\nabla\log p_{t|0}(X_t\mid X_0)\mid X_t]\big]=\E\big[\mathbf s_\theta(X_t)^T\nabla\log p_t(X_t)\big],$$
so they are equal. Therefore the two losses differ only by a constant and have the same minimizer.
**(c)** $\mathbf s_\theta-\nabla\log p_{t|0}=-\frac{\varepsilon_\theta}{\sigma_t}+\frac{\varepsilon}{\sigma_t}=-\frac{\varepsilon_\theta-\varepsilon}{\sigma_t}$, so squaring and multiplying by $\lambda$ gives $\frac{\lambda}{\sigma_t^2}\lVert\varepsilon_\theta-\varepsilon\rVert^2$. With the numbers, $\varepsilon_\theta=-0.2\cdot(-1)=0.2$; for $\lambda=1$ the loss is $\frac{(0.2-0.3)^2}{0.04}=\boxed{0.25}$ (directly, $(-1+0.3/0.2)^2=0.5^2$ gives the same), and for $\lambda=\sigma_t^2$ it is $(0.2-0.3)^2=\boxed{0.01}$. With $\lambda=1$, $1/\sigma_t^2$ blows up as $t\to0$ and small $t$ dominates the loss, so choosing $\lambda=\sigma_t^2$ makes the weight $1$ and trains all times evenly.`,
        rubric: R`
- (a) The gradient of the Gaussian log and $-\varepsilon/\sigma_t$ — 4 points
- (b) Differentiating the marginal density, and the conditional expectation written with the posterior density — 5 points
- (b) Expanding the squares, separating the constant terms, and the cross term by the tower property — 5 points
- (c) Deriving $\frac{\lambda}{\sigma_t^2}\lVert\varepsilon_\theta-\varepsilon\rVert^2$ — 2 points
- (c) $0.25$ and $0.01$ — 2 points
- (c) The reason for $\lambda=\sigma_t^2$ — 1 point` },
    ],
  },
  });
})();
