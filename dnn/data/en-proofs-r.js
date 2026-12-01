/* English text — proofs for Unit 24: Stochastic Differential Equations, from the Week 12 replacement videos 1–2 (flows, Brownian motion,
   the Itô integral, the OU process) and the W13 Mon board (Fokker–Planck, the conditional distribution of the OU process).
   The order of the Euler and Heun errors, the covariance and quadratic variation of Brownian motion, the two properties of the Itô integral,
   the OU variance from Euler–Maruyama, and the stationary distribution and moment equations of OU are proofs not on the board. */
window.EM = window.EM || { chapters: [], exams: [] };
EM.en = EM.en || { ch: {}, pf: {}, ex: {}, qz: {}, fig: {} };
(function () {
  const R = String.raw;
  Object.assign(EM.en.pf, {
  // ───── 24
  'ch24-flowexp': { title: R`The flow of the vector field $-\theta x$ is $e^{-\theta t}x_0$ and nothing else`,
    stmt: R`If $\theta>0$ and $u_t(x)=-\theta x$ ($x\in\R^d$), then $\psi_t(x_0)=e^{-\theta t}x_0$ is a flow, and it is the only solution of the ODE $\frac{d}{dt}X_t=-\theta X_t$, $X_0=x_0$. Moreover, $\lVert\psi_t(x)-\psi_t(y)\rVert=e^{-\theta t}\lVert x-y\rVert$.`,
    body: R`
**Checking the flow.** $\psi_0(x_0)=e^0x_0=x_0$, so the initial condition holds. Differentiating, $\frac{d}{dt}\psi_t(x_0)=-\theta e^{-\theta t}x_0=-\theta\,\psi_t(x_0)=u_t(\psi_t(x_0))$, so the flow ODE holds as well.

**Uniqueness.** Let $X_t$ be a solution and differentiate $Z_t=e^{\theta t}X_t$:
$$\frac{d}{dt}Z_t=\theta e^{\theta t}X_t+e^{\theta t}\frac{d}{dt}X_t=\theta e^{\theta t}X_t-\theta e^{\theta t}X_t=\mathbf 0.$$
So $Z_t$ is the constant $Z_0=x_0$, and $X_t=e^{-\theta t}x_0$. There is no other solution.

**Contraction of distances.** $\psi_t$ is the linear map $x\mapsto e^{-\theta t}x$, so $\psi_t(x)-\psi_t(y)=e^{-\theta t}(x-y)$, and it remains to take the norm of both sides. The distance between any two points shrinks by the same factor $e^{-\theta t}$.`,
    note: R`The factor $e^{\theta t}$ we multiply by plays the same role when we solve the OU process in Section 24.6. Once a noise term is added it becomes $d(e^{\beta t}X_t)=\sigma e^{\beta t}dW_t$, and an Itô integral is left instead of a constant.` },
  'ch24-eulerheun': { title: 'Euler’s method is a first-order method and Heun’s method a second-order method',
    stmt: R`Let $u_t(x)$ be smooth with Lipschitz constant $L$ in $x$ (one dimension). The error of one step started from the true solution is $O(h^2)$ for Euler’s method and $O(h^3)$ for Heun’s method, and the total error after $1/h$ steps up to time $1$ is $O(h)$ and $O(h^2)$, respectively.`,
    body: R`
**Expanding the true solution.** Differentiating $\frac{d}{dt}X_t=u_t(X_t)$ once more, the chain rule gives $\frac{d^2}{dt^2}X_t=\partial_tu+u\,\partial_xu$ (everything evaluated at $(X_t,t)$). Taylor expansion then gives
$$X_{t+h}=X_t+h\,u+\frac{h^2}2\big(\partial_tu+u\,\partial_xu\big)+O(h^3)$$
for a single step.

**One Euler step.** Euler takes $X_t+h\,u$, so its difference from the true value is $\frac{h^2}2(\partial_tu+u\,\partial_xu)+O(h^3)=O(h^2)$.

**One Heun step.** Expanding the arrow at the predicted point $X'=X_t+h\,u$ gives $u_{t+h}(X')=u+h\,\partial_tu+h\,u\,\partial_xu+O(h^2)$. Then
$$X_t+\frac h2\big(u+u_{t+h}(X')\big)=X_t+h\,u+\frac{h^2}2\big(\partial_tu+u\,\partial_xu\big)+O(h^3),$$
which agrees with the expansion of the true solution up to the $h^2$ term, so the difference is $O(h^3)$.

**Total error.** Call the one-step map $\Phi$. There is a constant $K$ with $\lvert\Phi(x)-\Phi(y)\rvert\le(1+Kh)\lvert x-y\rvert$ (for Euler, $K=L$). If $e_k$ is the error after $k$ steps and $Ch^{p+1}$ the error of one step, then $e_{k+1}\le(1+Kh)e_k+Ch^{p+1}$, and solving from $e_0=0$ gives
$$e_n\le Ch^{p+1}\sum_{j<n}(1+Kh)^j\le Ch^{p+1}\cdot\frac{e^{Knh}-1}{Kh}=\frac{C(e^K-1)}K\,h^p\qquad(nh=1).$$
Euler has $p=1$ and Heun $p=2$, so the total errors are $O(h)$ and $O(h^2)$.`,
    note: R`In Example 3 of Section 24.2, halving the step reduced the error by a factor of about $2.3$ for Euler and about $4.9$ for Heun. Since $h$ is still large, these are a little off from $2$ and $4$, but the orders show through. The board did not discuss the order of the error.` },
  'ch24-bmscale': { title: 'The covariance and quadratic variation of Brownian motion',
    stmt: R`For one-dimensional Brownian motion, $\Cov(W_s,W_t)=\min(s,t)$. For the increments $\Delta W_k$ of $[0,t]$ split with spacing $h=t/n$, $Q_n=\sum_k(\Delta W_k)^2$ satisfies $\E[Q_n]=t$ and $\Var(Q_n)=\frac{2t^2}n$, so it converges to $t$. On the other hand, the mean of $\sum_k\lvert\Delta W_k\rvert$ is $\sqrt{2tn/\pi}$, which goes to infinity.`,
    body: R`
**Covariance.** Take $s\le t$ and write $W_t=W_s+(W_t-W_s)$. The second term is the increment over $[s,t]$, so it is independent of the increment $W_s=W_s-W_0$ over $[0,s]$ and has mean $0$. Hence $\Cov(W_s,W_t)=\Var(W_s)+\Cov(W_s,W_t-W_s)=s+0=\min(s,t)$.

**Quadratic variation.** $\Delta W_k=\sqrt h\,Z_k$ with independent $Z_k\sim\N(0,1)$, so $\E[(\Delta W_k)^2]=h$ and $\E[Q_n]=nh=t$. Since $\E Z^4=3$, $\Var\big((\Delta W_k)^2\big)=h^2(3-1)=2h^2$, and by independence the variances add, so $\Var(Q_n)=2nh^2=\frac{2t^2}n$. The mean stays the same and the variance goes to $0$, so $\E[(Q_n-t)^2]\to0$.

**Length of the path.** $\E\lvert Z\rvert=\sqrt{2/\pi}$, so $\E\sum_k\lvert\Delta W_k\rvert=n\sqrt h\sqrt{2/\pi}=\sqrt{2tn/\pi}$, which diverges as $n\to\infty$. Each step shrinks like $\sqrt h$, but the number of steps grows like $1/h$, so the total length blows up, and only the sum of squares stays at the finite value $t$.`,
    note: R`This computation is the basis of the rule in Section 24.3, “write $(dW)^2$ as $dt$”, and of the second-derivative term of the Fokker–Planck equation in Section 24.7. For an ordinary smooth curve, $\sum(\Delta x)^2\le\max\lvert\Delta x\rvert\sum\lvert\Delta x\rvert\to0$, so the quadratic variation is $0$.` },
  'ch24-itoiso': { title: R`The Itô integral has mean $0$ and satisfies the Itô isometry`,
    stmt: R`If $H_s$ is determined by the information up to time $s$ and $\int_0^t\E[H_s^2]\,ds<\infty$, then $\E\big[\int_0^tH_s\,dW_s\big]=0$ and $\E\big[(\int_0^tH_s\,dW_s)^2\big]=\int_0^t\E[H_s^2]\,ds$.`,
    body: R`
**Riemann sums.** Set $t_k=k\Delta t$, $H_k=H_{t_k}$, $\Delta W_k=W_{t_{k+1}}-W_{t_k}$, and consider $I_n=\sum_kH_k\Delta W_k$. The Itô integral is the limit of $I_n$ as $\Delta t\to0$, and once the two properties are shown for $I_n$ they also hold in the limit. The key point is that $H_k$ is determined by the information up to $t_k$, so it is independent of the later increment $\Delta W_k$.

**Mean.** By independence, $\E[H_k\Delta W_k]=\E[H_k]\,\E[\Delta W_k]=0$, and summing still gives $\E[I_n]=0$.

**Cross terms.** Expanding the square, $\E[I_n^2]=\sum_k\E[H_k^2(\Delta W_k)^2]+2\sum_{j<k}\E[H_jH_k\Delta W_j\Delta W_k]$. If $j<k$, then $H_j$, $H_k$ and $\Delta W_j$ are all determined by the information up to $t_k$, so they are independent of $\Delta W_k$, and $\E[H_jH_k\Delta W_j\Delta W_k]=\E[H_jH_k\Delta W_j]\,\E[\Delta W_k]=0$.

**Diagonal terms and the limit.** For the same reason, $\E[H_k^2(\Delta W_k)^2]=\E[H_k^2]\,\E[(\Delta W_k)^2]=\E[H_k^2]\,\Delta t$. So $\E[I_n^2]=\sum_k\E[H_k^2]\Delta t$, which is a Riemann sum of $\int_0^t\E[H_s^2]\,ds$ and tends to that integral as $\Delta t\to0$.`,
    note: R`With the right endpoint $H_{t_{k+1}}$, $H$ and $\Delta W_k$ are not independent, and both properties fail. Example 6 of Section 24.4 showed that for $H=W$ the right-endpoint sum has a mean that tends to $t$.` },
  'ch24-ouvar': { title: 'The conditional distribution of the OU process',
    stmt: R`For the solution $X_t=e^{-\beta t}X_0+\sigma e^{-\beta t}\int_0^te^{\beta s}\,dW_s$ of $dX_t=-\beta X_t\,dt+\sigma\,dW_t$ ($\beta>0$), $X_t\mid X_0\sim\N\big(e^{-\beta t}X_0,\frac{\sigma^2}{2\beta}(1-e^{-2\beta t})\big)$, and as $t\to\infty$ it tends to $\N(0,\frac{\sigma^2}{2\beta})$.`,
    body: R`
**The formula for the solution.** The board wrote down the solution without proof. Multiplying by the deterministic factor $e^{\beta t}$ gives $d(e^{\beta t}X_t)=\beta e^{\beta t}X_t\,dt+e^{\beta t}dX_t=\sigma e^{\beta t}\,dW_t$ (the factor is deterministic, so no Itô correction term appears), and integrating from $0$ to $t$ gives the formula above.

**Mean.** With $X_0$ fixed, the first term is a constant, and the Itô integral $M_t=\int_0^te^{\beta s}\,dW_s$ has mean $0$, so $\E[X_t\mid X_0]=e^{-\beta t}X_0$.

**Variance.** A constant does not contribute to the variance, so $\Var(X_t\mid X_0)=\sigma^2e^{-2\beta t}\,\E[M_t^2]$, and by the Itô isometry
$$\E[M_t^2]=\int_0^te^{2\beta s}\,ds=\frac{e^{2\beta t}-1}{2\beta}.$$
Multiplying gives $\frac{\sigma^2}{2\beta}(1-e^{-2\beta t})$.

**Gaussian, and the limit.** $M_t$ is a limit of linear combinations of the Gaussian increments $\Delta W_k$ with deterministic coefficients, so it is Gaussian. Hence $X_t\mid X_0$ is Gaussian with the mean and variance above. As $t\to\infty$, $e^{-\beta t}\to0$ and $e^{-2\beta t}\to0$, so whatever the starting point, it tends to $\N(0,\frac{\sigma^2}{2\beta})$.`,
    note: R`The board in the Week 12 video wrote the limit as $\N(0,\sigma^2)$, which is right only for $\beta=\frac12$; the 11/23 board corrected it to $\frac{\sigma^2}{2\beta}$. In $d$ dimensions the computation is the same for each coordinate, so the covariance is $\sigma_t^2I$.` },
  'ch24-ouem': { title: 'The OU variance from the Euler–Maruyama recursion',
    stmt: R`If $X_{k+1}=(1-\beta h)X_k+\sigma\sqrt h\,\epsilon_k$ and $X_0=x_0$, then $\E[X_k]=(1-\beta h)^kx_0$ and $\Var(X_k)=v^*\big(1-(1-\beta h)^{2k}\big)$ with $v^*=\frac{\sigma^2}{2\beta-\beta^2h}$. Setting $k=t/h$ and letting $h\to0$ gives the conditional mean $e^{-\beta t}x_0$ and variance $\frac{\sigma^2}{2\beta}(1-e^{-2\beta t})$ of the OU process.`,
    body: R`
**Mean.** $\epsilon_k$ has mean $0$, so $\E[X_{k+1}]=(1-\beta h)\E[X_k]$ and $\E[X_k]=(1-\beta h)^kx_0$.

**The variance recursion.** $\epsilon_k$ is independent of $X_k$, so $v_{k+1}=(1-\beta h)^2v_k+\sigma^2h$ with $v_0=0$. The fixed point $v^*$ solves $v^*=(1-\beta h)^2v^*+\sigma^2h$, so
$$v^*=\frac{\sigma^2h}{1-(1-\beta h)^2}=\frac{\sigma^2h}{2\beta h-\beta^2h^2}=\frac{\sigma^2}{2\beta-\beta^2h}.$$
Subtracting the fixed point from the recursion gives $v_{k+1}-v^*=(1-\beta h)^2(v_k-v^*)$, so $v_k=v^*\big(1-(1-\beta h)^{2k}\big)$.

**The limit.** With $k=t/h$, $(1-\beta h)^{t/h}\to e^{-\beta t}$, $(1-\beta h)^{2t/h}\to e^{-2\beta t}$ and $v^*\to\frac{\sigma^2}{2\beta}$. The mean is $e^{-\beta t}x_0$ and the variance $\frac{\sigma^2}{2\beta}(1-e^{-2\beta t})$, the same as the Itô computation. The iterate is a linear combination of Gaussian noise, so its distribution is Gaussian as well.`,
    note: R`For finite $h$ the stationary variance is $\frac{\sigma^2}{2\beta-\beta^2h}$, larger than the true value. With $\beta=2$, $\sigma=1$ it is $0.278$ for $h=0.1$ and $0.253$ for $h=0.01$, so the bias shrinks roughly in proportion to $h$. If $\beta h\ge2$, then $\lvert1-\beta h\rvert\ge1$ and the recursion diverges outright.` },
  'ch24-fp': { title: 'The Fokker–Planck equation',
    stmt: R`If $dX_t=f(X_t,t)\,dt+g(t)\,dW_t$ (one dimension) and $X_t\sim p_t$, then $\partial_tp_t=-\partial_x(fp_t)+\frac{g^2}2\partial_x^2p_t$.`,
    body: R`
**A test function.** Take a smooth $\varphi\in C_c^\infty(\R)$ with bounded support. Since $\E[\varphi(X_t)]=\int\varphi\,p_t\,dx$, we have $\frac{d}{dt}\E[\varphi(X_t)]=\int\varphi\,\partial_tp_t\,dx$. Write the left side as the difference quotient $\frac1{\Delta t}\big(\E[\varphi(X_{t+\Delta t})]-\E[\varphi(X_t)]\big)$ and plug in one Euler–Maruyama step $X_{t+\Delta t}=X+\delta$, $\delta=\Delta t\,f+\sqrt{\Delta t}\,gZ$ ($X\sim p_t$ and $Z\sim\N(0,1)$ independent).

**Taylor expansion.** $\varphi(X+\delta)=\varphi(X)+\varphi'(X)\,\delta+\frac12\varphi''(X)\,\delta^2+O(\lvert\delta\rvert^3)$. Since $\E Z=0$, $\E[\delta\mid X]=\Delta t\,f$, and from $\delta^2=\Delta t^2f^2+2\Delta t^{3/2}fgZ+\Delta t\,g^2Z^2$ with $\E Z^2=1$, $\E[\delta^2\mid X]=g^2\Delta t+O(\Delta t^2)$. Also $\E\lvert\delta\rvert^3=O(\Delta t^{3/2})$.

**The limit.** Dividing by $\Delta t$ and letting $\Delta t\to0$, every term that is $o(\Delta t)$ vanishes, and
$$\frac{d}{dt}\E[\varphi(X_t)]=\E\Big[\varphi'(X_t)f(X_t,t)+\frac12\varphi''(X_t)g^2\Big].$$
The second-order term $\frac12\varphi''\delta^2$ survives because the mean of $\delta^2$ is of the same order as $\Delta t$.

**Integration by parts.** The right side is $\int\varphi'fp_t\,dx+\frac{g^2}2\int\varphi''p_t\,dx$. Since $\varphi$ has bounded support there are no boundary terms, so integrating by parts once and twice gives $-\int\varphi\,\partial_x(fp_t)\,dx+\frac{g^2}2\int\varphi\,\partial_x^2p_t\,dx$.

**Conclusion.** For every $\varphi\in C_c^\infty$, $\int\varphi\big(\partial_tp_t+\partial_x(fp_t)-\frac{g^2}2\partial_x^2p_t\big)dx=0$, so the expression in parentheses is $0$.`,
    note: R`A rigorous derivation would have to justify exchanging the limit of the difference quotient with the expectation, but, like the board, we did it formally. In several dimensions the same computation gives $\partial_tp_t=-\nabla\cdot(fp_t)+\frac12\mathrm{Tr}(g^T\nabla^2p_t\,g)$.` },
  'ch24-oustat': { title: 'The stationary distribution of OU and the moment equations',
    stmt: R`For $f=-\beta x$ and $g=\sigma$, $p_\infty=\N(0,\frac{\sigma^2}{2\beta})$ is a stationary solution of the Fokker–Planck equation. Also, if $X_0=x_0$, then $m_1=\E X_t$ and $m_2=\E X_t^2$ follow $m_1'=-\beta m_1$ and $m_2'=-2\beta m_2+\sigma^2$, and their solution gives back the conditional variance of the OU process.`,
    body: R`
**The stationary distribution.** If $p\propto e^{-\beta x^2/\sigma^2}$, then $\partial_xp=-\frac{2\beta x}{\sigma^2}p$. Grouping the right side of Fokker–Planck,
$$-\partial_x(-\beta xp)+\frac{\sigma^2}2\partial_x^2p=\partial_x\Big[\beta xp+\frac{\sigma^2}2\partial_xp\Big]=\partial_x\big[\beta xp-\beta xp\big]=0,$$
so $\partial_tp=0$. From the coefficient of the exponent, $\frac{\beta}{\sigma^2}=\frac1{2v}$, the variance is $v=\frac{\sigma^2}{2\beta}$.

**The moment equations.** Put $\varphi=x$ and $\varphi=x^2$ into the intermediate formula $\frac{d}{dt}\E\varphi(X_t)=\E[\varphi'f+\frac12\varphi''g^2]$ from the Fokker–Planck derivation (for distributions that decay fast, like a Gaussian, the result holds without the bounded-support condition). This gives $m_1'=\E[f]=-\beta m_1$ and $m_2'=\E[2Xf]+g^2=-2\beta m_2+\sigma^2$.

**Solving.** $m_1=e^{-\beta t}x_0$, and $m_2-\frac{\sigma^2}{2\beta}$ decays like $e^{-2\beta t}$, so $m_2=\frac{\sigma^2}{2\beta}+\big(x_0^2-\frac{\sigma^2}{2\beta}\big)e^{-2\beta t}$. The variance is $m_2-m_1^2=\frac{\sigma^2}{2\beta}(1-e^{-2\beta t})$, the same value we obtained from the Itô isometry and from the Euler–Maruyama recursion.`,
    note: R`In the stationary state the “probability flux” in the brackets, $\beta xp+\frac{\sigma^2}2\partial_xp$, is $0$ everywhere. At every point, the pull of the drift toward the origin exactly balances the push of diffusion outward.` },
  });
})();
