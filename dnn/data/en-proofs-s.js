/* English text — proofs for Unit 25: Score-Based Diffusion Models, from the W13 Wed board (time reversal, reverse Euler–Maruyama,
   the conditional score, denoising score matching) and the board of the recorded W14 Mon lecture (Hutchinson, integration by parts,
   sliced score matching via JVP, the VE limit, one-shot sampling, the ε-parametrization).
   The computation showing that the reverse step reduces the variance correctly is a proof not on the board. */
window.EM = window.EM || { chapters: [], exams: [] };
EM.en = EM.en || { ch: {}, pf: {}, ex: {}, qz: {}, fig: {} };
(function () {
  const R = String.raw;
  Object.assign(EM.en.pf, {
  // ───── 25
  'ch25-revtime': { title: 'Reversing time gives the reverse Euler–Maruyama step',
    stmt: R`In the reverse SDE $d\bar X_t=\big[f-g^2\nabla\log p_t\big](\bar X_t,t)\,dt+g(t)\,d\bar W_t$, $\bar X_T\sim p_T$, the process $Y_t=\bar X_{T-t}$ follows $dY_t=-\big[f-g^2\nabla\log p_{T-t}\big](Y_t,T-t)\,dt+g(T-t)\,dW_t$, $Y_0\sim p_T$. Applying Euler–Maruyama to it gives $X_{k-1}=X_k-\Delta t\big[f(X_k,t_k)-g^2(t_k)\nabla\log p_{t_k}(X_k)\big]+g(t_k)\sqrt{\Delta t}\,Z_k$.`,
    body: R`
**A new clock.** Set $s=T-t$. As $t$ decreases from $T$ to $0$, $s$ increases from $0$ to $T$, and $ds=-dt$. The drift of $Y_s=\bar X_{T-s}$ is the drift of $\bar X$ multiplied by $\frac{dt}{ds}=-1$, that is, $-\big[f-g^2\nabla\log p_{T-s}\big](Y_s,T-s)$, and the starting distribution is $Y_0=\bar X_T\sim p_T$.

**The sign of the noise.** The noise term also seems to flip sign, to $-g\,d\bar W$, but the distribution is the same. The increment counted backward, $\bar W_s=W_T-W_{T-s}$, is $\N(0,s)$ and independent over non-overlapping intervals, so it is a Brownian motion in its own right, and $\N(0,h)$ keeps the same distribution when multiplied by $-1$. So we may write the term as $+g(T-s)\,dW_s$.

**Euler–Maruyama.** One step of $Y$ from time $s=T-t_k$ to $s+\Delta t=T-t_{k-1}$ is
$$Y_{s+\Delta t}=Y_s-\Delta t\big[f-g^2\nabla\log p_{t_k}\big](Y_s,t_k)+g(t_k)\sqrt{\Delta t}\,Z_k.$$
Renaming $Y_s=X_k$ and $Y_{s+\Delta t}=X_{k-1}$ gives the claimed formula, and opening the brackets, the score term becomes $+\Delta t\,g^2\nabla\log p_{t_k}$, which pushes the sample toward higher density.

**A check with the stationary OU.** If $p_0=\N(0,1)$, $\beta=1$, $\sigma=\sqrt2$, then $p_t=\N(0,1)$ for every $t$, so the score is $-x$ and $f-g^2\nabla\log p=-x+2x=x$. The drift of $Y$ is $-x$, the same as the original OU process, so the stationary OU is the same process when run backward. With $\bar X_k=2$, $\Delta t=0.5$, $Z_k=0.5$, one step gives $2-0.5\cdot2+\sqrt2\sqrt{0.5}\cdot0.5=1.5$.`,
    note: R`The reverse SDE itself (Anderson, 1982) was not proved in class. The board circled the sign in red; the sign of the score term is the easiest place to make a mistake.` },
  'ch25-revvar': { title: 'The score term shrinks the variance of the reverse step correctly',
    stmt: R`If the forward process is $dX_t=\sigma\,dW_t$ with $p_0=\N(0,a)$, then $p_t=\N(0,v_t)$ with $v_t=a+\sigma^2t$. Taking one reverse Euler–Maruyama step $X'$ from $X\sim p_t$ gives $\Var(X')=v_{t-\Delta t}+\frac{\sigma^4\Delta t^2}{v_t}$, while adding only the noise, without the score term, gives $v_t+\sigma^2\Delta t$.`,
    body: R`
**One step.** $f=0$, $g=\sigma$, and the score of $p_t$ is $-x/v_t$, so the step is
$$X'=X-\Delta t\Big(0-\sigma^2\cdot\big(-\tfrac X{v_t}\big)\Big)+\sigma\sqrt{\Delta t}\,Z=\Big(1-\frac{\sigma^2\Delta t}{v_t}\Big)X+\sigma\sqrt{\Delta t}\,Z$$
in this example.

**Variance.** $Z$ is independent of $X$, so
$$\Var(X')=\Big(1-\frac{\sigma^2\Delta t}{v_t}\Big)^2v_t+\sigma^2\Delta t=v_t-2\sigma^2\Delta t+\frac{\sigma^4\Delta t^2}{v_t}+\sigma^2\Delta t=v_t-\sigma^2\Delta t+\frac{\sigma^4\Delta t^2}{v_t}$$
and $v_t-\sigma^2\Delta t=v_{t-\Delta t}$. The error of one step is of order $\Delta t^2$, so even after stacking $T/\Delta t$ steps the error shrinks at order $\Delta t$.

**Adding only the noise.** Without the score term, $X'=X+\sigma\sqrt{\Delta t}\,Z$, and the variance grows to $v_t+\sigma^2\Delta t$. The gap $2\sigma^2\Delta t$ from the true value $v_{t-\Delta t}$ piles up at every step, so the process cannot get back to the data variance $a$. The score term shrinks $X$ and takes $2\sigma^2\Delta t$ off the variance, the noise adds $\sigma^2\Delta t$ back, and the net effect is a decrease of $\sigma^2\Delta t$.`,
    note: R`With $a=1$, $\sigma=1$, $t=1$, $\Delta t=0.5$, starting from $v_t=2$ the variance after one step is $1.625$, close to the true value $1.5$, while adding only the noise gives $2.5$ (Example 3 of Section 25.2). This shows in numbers ‘why you cannot just add noise in reverse’.` },
  'ch25-condscore': { title: R`The Gaussian conditional score is $-\varepsilon/\sigma_t$`,
    stmt: R`If $X_t\mid X_0\sim\N(\gamma_tX_0,\sigma_t^2I)$, then $\nabla_{x}\log p_{t|0}(x\mid x_0)=-\frac{x-\gamma_tx_0}{\sigma_t^2}$, and for $x=\gamma_tx_0+\sigma_t\varepsilon$ this value is $-\varepsilon/\sigma_t$. For the OU process, $\gamma_t=e^{-\beta t}$.`,
    body: R`
**The log of a Gaussian.** The density of the $d$-dimensional Gaussian $\N(\mathbf m,s^2I)$ is $(2\pi s^2)^{-d/2}\exp\big(-\frac{\lVert x-\mathbf m\rVert^2}{2s^2}\big)$, so $\log p_{t|0}(x\mid x_0)=-\frac{\lVert x-\gamma_tx_0\rVert^2}{2\sigma_t^2}+C$, where $C$ does not depend on $x$.

**The gradient.** $\nabla_x\lVert x-\mathbf m\rVert^2=2(x-\mathbf m)$, so $\nabla_x\log p_{t|0}(x\mid x_0)=-\frac{x-\gamma_tx_0}{\sigma_t^2}$.

**In terms of the noise.** If $x=\gamma_tx_0+\sigma_t\varepsilon$, then $x-\gamma_tx_0=\sigma_t\varepsilon$, so the value is $-\frac{\sigma_t\varepsilon}{\sigma_t^2}=-\frac{\varepsilon}{\sigma_t}$. By one-shot sampling in Section 25.5, $X_t\overset{D}{=}\gamma_tX_0+\sigma_t\varepsilon$, so as a random variable, too, the conditional score has the same distribution as $-\varepsilon/\sigma_t$.`,
    note: R`The conditional score points opposite to the added noise, with $1/\sigma_t$ times its length. It is the direction that removes the noise, hence the name denoising. The 11/25 board did this computation for the OU process, and the 11/30 board for a general $\gamma_t$.` },
  'ch25-dsm': { title: 'Denoising score matching differs from the score loss only by a constant',
    stmt: R`Let $\tilde u_t=\nabla_x\log p_{t|0}(X_t\mid X_0)$. Then $\nabla_x\log p_t(x)=\E[\tilde u_t\mid X_t=x]$, and for every $\theta$
$$\int_0^T\lambda\,\E_{X_t}\lVert s_\theta-\nabla\log p_t\rVert^2dt=\int_0^T\lambda\,\E_{X_0}\E_{X_t\mid X_0}\lVert s_\theta-\tilde u_t\rVert^2dt+C$$
where $C$ does not depend on $\theta$.`,
    body: R`
**Four facts.** We use $\nabla\log p=\nabla p/p$, $p_t(x)=\int p_{t|0}(x\mid x_0)p_0(x_0)\,dx_0$, $\nabla p_{t|0}=p_{t|0}\nabla\log p_{t|0}$, and Bayes’ rule $p_{0|t}(x_0\mid x)=\frac{p_{t|0}(x\mid x_0)p_0(x_0)}{p_t(x)}$. We assume that differentiation and integration can be interchanged (the board did not prove this either).

**The posterior mean.** With $u_t(x)=\nabla\log p_t(x)$,
$$u_t(x)=\frac{1}{p_t(x)}\int\nabla_xp_{t|0}(x\mid x_0)\,p_0(x_0)\,dx_0=\int\frac{p_{t|0}(x\mid x_0)\,p_0(x_0)}{p_t(x)}\nabla\log p_{t|0}(x\mid x_0)\,dx_0=\E[\tilde u_t\mid X_t=x].$$
The true score is the posterior mean of the conditional scores over the possible starting points.

**Expanding the square.** $\lVert s-u\rVert^2=\lVert s\rVert^2-2\langle s,u\rangle+\lVert u\rVert^2$, and the last term has no $\theta$, so it goes into a constant $C_1$. Since $s=s_\theta(X_t,t)$ depends only on $X_t$, it can be moved inside the posterior mean, so $\E_{X_t}\langle s,u\rangle=\E_{X_t}\E_{X_0\mid X_t}\langle s,\tilde u_t\rangle$. Also, since $\int p_{0|t}\,dx_0=1$, $\E_{X_t}\lVert s\rVert^2=\E_{X_t}\E_{X_0\mid X_t}\lVert s\rVert^2$.

**The tower property.** Both are expectations over the joint distribution of $(X_0,X_t)$, so we may rewrite them using $\E_{X_t}\E_{X_0\mid X_t}=\E_{X_0}\E_{X_t\mid X_0}$. Adding and subtracting $\lVert\tilde u_t\rVert^2$, which has no $\theta$, and completing the square again gives
$$\E_{X_t}\lVert s-u\rVert^2=\E_{X_0}\E_{X_t\mid X_0}\lVert s-\tilde u_t\rVert^2+C_2,$$
and multiplying by $\lambda(t)$ and integrating over $t$ gives the claim.`,
    note: R`Seen as least squares, it is simple. $\E\lVert s(X)-Y\rVert^2=\E\lVert s(X)-\E[Y\mid X]\rVert^2+c$, so even if the label $Y=\tilde u_t$ is noisy, the minimizer is the same as long as its mean is the right answer $u_t$. In the example where the data are the two points $\pm1$ (Example 5 of Section 25.3), the label is only ever $0.5$ or $-1.5$, but the optimal value is their posterior mean $-0.038$.` },
  'ch25-hutch': { title: 'The Hutchinson trace estimator',
    stmt: R`If a random vector $v\in\R^n$ satisfies $\E[vv^T]=I_n$, then $\E_v[v^TAv]=\mathrm{Tr}(A)$ for every $A\in\R^{n\times n}$.`,
    body: R`
**A scalar is its own trace.** $v^TAv$ is a $1\times1$ matrix, so $v^TAv=\mathrm{Tr}(v^TAv)$.

**Cyclicity.** The trace does not change when the factors of a product are rotated: $\mathrm{Tr}(BCD)=\mathrm{Tr}(DBC)=\mathrm{Tr}(CDB)$. With $B=v^T$, $C=A$, $D=v$, $\mathrm{Tr}(v^TAv)=\mathrm{Tr}(Avv^T)$.

**Linearity.** Expectation and trace are both linear, so their order can be swapped, and $A$ is not random, so $\E[\mathrm{Tr}(Avv^T)]=\mathrm{Tr}(\E[Avv^T])=\mathrm{Tr}(A\,\E[vv^T])=\mathrm{Tr}(AI)=\mathrm{Tr}(A)$.`,
    note: R`In components, $v^TAv=\sum_{i,j}a_{ij}v_iv_j$, and since $\E[v_iv_j]=\delta_{ij}$ only the diagonal entries remain. The board wrote the last term of the cyclic rule as $\mathrm{Tr}(CBD)$, but swapping the order generally changes the value, so $\mathrm{Tr}(CDB)$ is correct. The step used in the proof is a correct rotation, so the conclusion stands.` },
  'ch25-ibpdiv': { title: 'Integration by parts turns the score inner product into a divergence',
    stmt: R`If $s_\theta(\cdot,t)$ and $p_t$ are smooth and $s_\theta p_t\to\mathbf 0$ fast enough as $\lVert x\rVert\to\infty$, then $-\E_{X_t\sim p_t}\langle s_\theta(X_t,t),\nabla_x\log p_t(X_t)\rangle=\E_{X_t\sim p_t}\big[\nabla_x\cdot s_\theta(X_t,t)\big]$, and so the score loss is $\int_0^T\lambda\,\E_{X_t}\big[\lVert s_\theta\rVert^2+2\nabla_x\cdot s_\theta\big]dt+C$.`,
    body: R`
**As an integral.** Since $X_t\sim p_t$, $-\E_{X_t}\langle s_\theta,\nabla\log p_t\rangle=-\int\big\langle s_\theta(x,t),\frac{\nabla_xp_t(x)}{p_t(x)}\big\rangle p_t(x)\,dx=-\int\langle s_\theta(x,t),\nabla_xp_t(x)\rangle\,dx$. The board ended this line with $dt$, but it is an integral over space, so it is $dx$.

**Integration by parts in each coordinate.** $\langle s,\nabla p\rangle=\sum_is_i\,\partial_ip$, and integrating by parts in $x_i$ gives $\int s_i\,\partial_ip\,dx=-\int(\partial_is_i)\,p\,dx$. The boundary term $[s_ip]$ vanishes because $s_ip\to0$. Summing, $-\int\langle s,\nabla p_t\rangle\,dx=\int(\nabla\cdot s)\,p_t\,dx=\E_{X_t}[\nabla\cdot s_\theta]$.

**Into the loss.** The integrand of the score loss is $\lVert s\rVert^2-2\langle s,\nabla\log p_t\rangle+\lVert\nabla\log p_t\rVert^2$, and the last term is a constant with no $\theta$. Using the result above for the middle term gives $\E_{X_t}\big[\lVert s_\theta\rVert^2+2\nabla\cdot s_\theta\big]+C$.`,
    note: R`The lecture gave ‘compact support’ as the reason the boundary term vanishes, but densities such as the Gaussian do not have bounded support. What is needed is decay that is fast enough at infinity. This form is the implicit score matching of Hyvärinen (2005); the lecture did not name it.` },
  'ch25-jvp': { title: 'A Jacobian–vector product is a scalar derivative along one direction and completes (A2)',
    stmt: R`If $s:\R^d\to\R^d$ is smooth, then $\frac{d}{dh}v^Ts(x+hv)\big|_{h=0}=v^TD_xs(x)\,v$. Hence, for $v$ with $\E[vv^T]=I$, $\nabla_x\cdot s=\E_v\big[\frac{d}{dh}v^Ts(x+hv)\big|_{h=0}\big]$, and the score loss differs from (A2) by a constant.`,
    body: R`
**The chain rule.** The derivative of $h\mapsto x+hv$ is $v$, so $\frac{d}{dh}s(x+hv)=D_xs(x+hv)\,v$. At $h=0$ this is $D_xs(x)\,v$, the directional derivative of $s$ along $v$, that is, the Jacobian–vector product.

**A scalar function.** $g(h)=v^Ts(x+hv)$ is a function $\R\to\R$, and $v$ does not depend on $h$, so it comes out of the derivative: $g'(h)=v^TD_xs(x+hv)\,v$ and $g'(0)=v^TD_xs(x)\,v$.

**Completing (A2).** The divergence is the trace of the Jacobian, $\nabla\cdot s=\sum_i\partial_is_i=\mathrm{Tr}(D_xs)$. Applying Hutchinson to $A=D_xs_\theta(X_t,t)$ and plugging in the result above gives $\E_{X_t}[\nabla\cdot s_\theta]=\E_{X_t}\E_v\big[\frac{d}{dh}v^Ts_\theta(X_t+hv,t)\big|_{h=0}\big]$. Putting this into $\int\lambda\,\E_{X_t}[\lVert s_\theta\rVert^2+2\nabla\cdot s_\theta]\,dt+C$, obtained by integration by parts, gives (A2).`,
    note: R`The first page of the board writes the derivative in (A2) like $\frac{d}{dt}$, but it is a derivative in $h$. The full Jacobian needs $d$ backward passes, but a JVP is computed by forward-mode automatic differentiation at about the cost of one forward pass, and this ‘slicing’ along a random direction is what the name sliced means.` },
  'ch25-ve': { title: R`The VE process is the $\beta\to0$ limit of the VP process`,
    stmt: R`The conditional distribution $\N\big(e^{-\beta t}X_0,\frac{\sigma^2}{2\beta}(1-e^{-2\beta t})I\big)$ of $dX_t=-\beta X_t\,dt+\sigma\,dW_t$ tends to $\N(X_0,t\sigma^2I)$ as $\beta\to0$, and this is the conditional distribution of $dX_t=\sigma\,dW_t$.`,
    body: R`
**Mean.** As $\beta\to0$, $e^{-\beta t}\to1$, so the mean tends to $X_0$.

**L’Hôpital.** The variance $\frac{\sigma^2(1-e^{-2\beta t})}{2\beta}$ has the form $\frac00$ at $\beta=0$. Differentiating the numerator and the denominator in $\beta$ gives $2t\sigma^2e^{-2\beta t}$ for the numerator and $2$ for the denominator, so the ratio is $t\sigma^2e^{-2\beta t}\to t\sigma^2$.

**A direct check.** $dX_t=\sigma\,dW_t$ gives $X_t=X_0+\sigma W_t$, and $W_t\sim\N(\mathbf 0,tI)$ is independent of $X_0$, so $X_t\mid X_0\sim\N(X_0,t\sigma^2I)$. This is the same as the limit.`,
    note: R`The VE variance $t\sigma^2$ grows without bound as $t\to\infty$, while the VP variance converges to $\frac{\sigma^2}{2\beta}$. For $\sigma=2$, $t=3$, the VP value approaches the VE value $12$: it is $1.995$, $9.024$, $11.647$ at $\beta=1,\,0.1,\,0.01$.` },
  'ch25-oneshot': { title: R`A sample at time $t$ is drawn in one shot as $\gamma_tX_0+\sigma_t\varepsilon$`,
    stmt: R`If $X_t\mid X_0\sim\N(\gamma_tX_0,\sigma_t^2I)$ and $\varepsilon\sim\N(\mathbf 0,I)$ is independent of $X_0$, then $Y_t=\gamma_tX_0+\sigma_t\varepsilon$ satisfies $X_t\overset{D}{=}Y_t$, and also, as pairs, $(X_0,X_t)\overset{D}{=}(X_0,Y_t)$.`,
    body: R`
**The conditional distribution.** Fix $X_0=x_0$. Since $\varepsilon$ is independent of $X_0$, it is still $\varepsilon\sim\N(\mathbf 0,I)$ after fixing, and $Y_t=\gamma_tx_0+\sigma_t\varepsilon$ is the shifted and scaled Gaussian $\N(\gamma_tx_0,\sigma_t^2I)$. This is the same distribution as $X_t\mid X_0=x_0$.

**The marginal distribution.** The two pairs start from the same $X_0\sim p_0$, and their conditional distributions agree for every $x_0$, so their joint distributions $p_0(x_0)\,p(x\mid x_0)$ are the same. Integrating over $x_0$, the marginals are the same too, so $X_t\overset{D}{=}Y_t$.`,
    note: R`The board wrote $\varepsilon\sim\N(0,1)$, but in $d$ dimensions it is $\N(\mathbf 0,I)$. In training we do not solve the SDE up to $t$; we make $X_t$ from one data point and one Gaussian, which has the same form as the VAE reparameterization $\mathbf z=\mu+\sigma\odot\varepsilon$.` },
  'ch25-epsparam': { title: 'The ε-parametrized loss and uniform time sampling',
    stmt: R`With $\varepsilon_\theta=-\sigma_ts_\theta$, (A1) becomes
$$\mathcal L(\theta)=T\,\E_{t\sim U[0,T],\,X_0\sim p_0,\,\varepsilon\sim\N(\mathbf 0,I)}\Big[\frac{\lambda(t)}{\sigma_t^2}\big\lVert\varepsilon_\theta(\gamma_tX_0+\sigma_t\varepsilon,t)-\varepsilon\big\rVert^2\Big]$$
and for $\lambda(t)=\sigma_t^2$ the weight is $1$.`,
    body: R`
**The difference as noise.** By definition $s_\theta=-\varepsilon_\theta/\sigma_t$, and the conditional score is $-\varepsilon/\sigma_t$, so $s_\theta-\nabla\log p_{t|0}=-\frac{\varepsilon_\theta}{\sigma_t}+\frac{\varepsilon}{\sigma_t}=-\frac{\varepsilon_\theta-\varepsilon}{\sigma_t}$.

**Squaring.** Squaring removes the sign and squares $\sigma_t$, so $\lVert s_\theta-\nabla\log p_{t|0}\rVert^2=\frac1{\sigma_t^2}\lVert\varepsilon_\theta(X_t,t)-\varepsilon\rVert^2$. By one-shot sampling, $X_t\overset{D}{=}\gamma_tX_0+\sigma_t\varepsilon$, so the expectation over $X_t\mid X_0$ becomes an expectation over $\varepsilon\sim\N(\mathbf 0,I)$, and (A1) is $\int_0^T\frac{\lambda(t)}{\sigma_t^2}\E_{X_0}\E_\varepsilon\lVert\varepsilon_\theta(\gamma_tX_0+\sigma_t\varepsilon,t)-\varepsilon\rVert^2dt$.

**Sampling the time.** If $t\sim U[0,T]$, then $\E_t[f(t)]=\frac1T\int_0^Tf(t)\,dt$, so $\int_0^Tf(t)\,dt=T\,\E_t[f(t)]$. Taking the integrand above as $f$ gives the claimed formula. For $\lambda=\sigma_t^2$ the weight is $1$ and the loss is $T\,\E\lVert\varepsilon_\theta-\varepsilon\rVert^2$, the same expression as $\lVert\sigma_ts_\theta+\varepsilon\rVert^2$ in Section 25.3.`,
    note: R`The recorded audio reads the weight so that it sounds like a product, but, as on the board and in the computation above, the division $\lambda(t)/\sigma_t^2$ is correct. Now a single draw of $(t,X_0,\varepsilon)$ gives an unbiased estimator of the loss, so stochastic gradient descent can be used as is, and the factor $T$ in front does not change the minimizer. The loss with weight $1$ has the same form as the loss used for DDPM in the next lecture.` },
  });
})();
