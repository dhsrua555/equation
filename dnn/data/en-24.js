/* English text — 24 Stochastic Differential Equations: Flows, Brownian Motion, Fokker–Planck (W12 replacement videos 1–2, W13 Mon board notes 1–5). */
window.EM = window.EM || { chapters: [], exams: [] };
EM.en = EM.en || { ch: {}, pf: {}, ex: {}, qz: {}, fig: {} };
(function () {
  const R = String.raw;
  EM.en.figText = Object.assign(EM.en.figText || {}, {
    '벡터장 −θx와 그 흐름': 'The vector field −θx and its flow',
    'Euler와 Heun의 걸음': 'Steps of Euler and Heun',
    '참 해 exp(−t)': 'true solution exp(−t)',
    '브라운 운동의 경로': 'Paths of Brownian motion',
    'Euler–Maruyama의 한 걸음': 'One Euler–Maruyama step',
    '평균 X_k + h u': 'mean X_k + h u',
    '표준편차 √h σ': 'standard deviation √h σ',
    '평균 2exp(−t)': 'mean 2exp(−t)',
    'OU 과정의 경로': 'Paths of the OU process',
    'Fokker–Planck 방정식의 해': 'Solution of the Fokker–Planck equation',
    'X_0 = 3에서 출발': 'X_0 = 3 (start)',
    'x_0 = 2의 궤적': 'x_0 = 2 trajectory',
    '다른 출발점의 궤적': 'other starting points',
    'X_0 = −2에서 출발': 'X_0 = −2 (start)',
    // the figure kit splits a label at its subscript (X_k → X + subscript k), so the pieces it draws are listed too
    '평균 X': 'mean X',
    '= 2의 궤적': '= 2 trajectory',
    '= 3에서 출발': '= 3 (start)',
    '= −2에서 출발': '= −2 (start)',
  });
  Object.assign(EM.en.fig, {
    flowfield: R`The direction of the vector field $u_t(x)=-\theta x$ ($\theta=1$) (short segments) and the trajectories of the flow $\psi_t(x_0)=e^{-\theta t}x_0$ (curves). From any starting point the flow pulls exponentially toward the origin, and the distance to the origin halves every $\ln2/\theta\approx0.69$ units of time (dot: where the trajectory from $x_0=2$ passes $1$). That trajectories never meet is the uniqueness of the flow.`,
    eulerheun: R`Solving $u_t(x)=-x$, $x_0=1$ in four steps of size $h=0.5$. Each step multiplies by $1-h=0.5$ in Euler and by $1-h+\frac{h^2}2=0.625$ in Heun, while the true solution multiplies by $e^{-0.5}\approx0.607$. At $t=2$ the error is $0.073$ for Euler and $0.017$ for Heun. Heun computes the arrow at the endpoint once more and gets the terms right up to $h^2$.`,
    bmpaths: R`Five paths of standard Brownian motion, drawn by adding an independent step $\sqrt h\,\epsilon$ at every interval $h=1/400$. At time $t$, $W_t\sim\N(0,t)$, so about $95\,\%$ of the paths stay inside the dashed lines $\pm2\sqrt t$. The paths are continuous but kinked everywhere, so they do not get smooth however small the interval gets.`,
    emsteps: R`One path (dots) of $dX_t=-X_t\,dt+dW_t$ ($\beta=1$, $\sigma=1$) solved from $X_0=2$ with interval $h=0.1$. Take out the single step from $t=0.4$ to $0.5$: it first moves along the vector field to $X_k+h\,u(X_k)$ (arrow, open dot) and then draws from $\N\big(X_k+h\,u(X_k),\,h\sigma^2\big)$ around that point (the bell lying on its side). The dashed line is the true mean $2e^{-t}$.`,
    oupaths: R`Three paths each of the OU process $dX_t=-X_t\,dt+\sqrt2\,dW_t$ ($\beta=1$, $\sigma=\sqrt2$) from $X_0=3$ (starting above) and $X_0=-2$ (starting below), drawn with Euler–Maruyama ($h=0.01$). The bold lines are the mean $e^{-t}X_0$, and the dashed lines are the mean $\pm2\sigma_t$, with $\sigma_t^2=1-e^{-2t}$. By $t=3$ only $e^{-3}\approx5\,\%$ of the starting point is left in the mean, and the two bands overlap inside the $\pm2$ (horizontal dashed lines) of the stationary distribution $\N(0,1)$.`,
    fpdensity: R`The solution $p_t=\N\big(3e^{-t},\,0.09e^{-2t}+1-e^{-2t}\big)$ of the Fokker–Planck equation for the same OU process ($\beta=1$, $\sigma=\sqrt2$) when the starting density is $\N(3,0.3^2)$. The transport term $-\partial_x(fp)$ moves the peak toward the origin and narrows it, and the diffusion term $\partial_x^2p$ widens it. Where the two effects balance at the right width is the stationary distribution $\N(0,1)$ (dashed), and the curve for $t=3$ already nearly coincides with it.`,
  });
  EM.en.ch[24] = {
    title: 'Stochastic Differential Equations: Flows, Brownian Motion, Fokker–Planck',
    fig: R`The distribution of the OU process dX = −X dt + √2 dW started at X₀ = 3. The faint lines are seven paths drawn with Euler–Maruyama, the bold line is the mean 3e^(−t), and the two thin dark lines are the mean ± 2σ_t (σ_t² = 1 − e^(−2t)). The trace of the starting point fades exponentially, and the distribution gathers into a band of constant width, N(0, 1)`,
    tagline: R`This unit covers differential equations, the language of diffusion models. It starts from ODEs that flow along a vector field and their numerical solvers, goes through SDEs that add noise with Brownian motion, the Itô integral, and the Euler–Maruyama method, and ends with the OU process, which turns data into Gaussian noise, and the Fokker–Planck equation, which describes how the density changes.`,
    summary: R`This unit covers the two Week 12 videos that replaced the 11/16 and 11/18 classes, and the 11/23 class. The first video finished the VAE ([[ch23:23.6|Section 23.6]]–[[ch23:23.7|Section 23.7]]), then on the 'Diffusion Model' board defined trajectories, vector fields, and the flow $\psi_t$, and introduced the flow $e^{-\theta t}x_0$ of $u_t(x)=-\theta x$, the Euler and Heun methods, and flow models. The second video defined Brownian motion, added noise to one Euler step to build the SDE $dX_t=u_t(X_t)\,dt+\sigma_t\,dW_t$, and covered the Itô integral, the Euler–Maruyama method, and the OU process. The 11/23 board derived the Fokker–Planck equation with test functions and Taylor expansion, and found the conditional distribution $\N\big(e^{-\beta t}X_0,\frac{\sigma^2}{2\beta}(1-e^{-2\beta t})\big)$ of the OU process with the Itô isometry. The properties of the Itô integral, the error orders of Euler and Heun, and the stationary distribution of OU, which the board only stated, are proved here.`,
    goals: [
      R`Define trajectories, vector fields, and flows, and check that the flow of $u_t(x)=-\theta x$ is $e^{-\theta t}x_0$`,
      R`Solve an ODE step by step with the Euler and Heun methods, and compare the error orders of the two methods`,
      R`Write the definition of Brownian motion, and explain why simulation steps are proportional to $\sqrt h$ and why $\Cov(W_s,W_t)=\min(s,t)$`,
      R`Build an SDE from one Euler step, define the Itô integral as a left-endpoint Riemann sum, and use its zero mean and the Itô isometry`,
      R`Simulate an SDE with the Euler–Maruyama method and write the conditional distribution of one step`,
      R`Derive the conditional mean and the variance $\frac{\sigma^2}{2\beta}(1-e^{-2\beta t})$ of the OU process with the Itô isometry and with the Euler–Maruyama recursion`,
      R`Derive the Fokker–Planck equation with test functions and Taylor expansion, and check the moment equations and the stationary distribution of OU`,
    ],
    secTitles: { '24.1': 'ODEs and flows', '24.2': 'Euler and Heun', '24.3': 'Brownian motion', '24.4': 'SDEs and the Itô integral', '24.5': 'Euler–Maruyama', '24.6': 'OU process', '24.7': 'Fokker–Planck' },
    secs: {
      '24.1': { title: 'ODEs, Vector Fields, and Flows', body: R`
:::idea In plain words
Diffusion models, the topic for the rest of the semester, consist of a process that ruins an image by adding a little noise at a time and a process that runs it backward to make an image out of noise. Both are written as points that move in time, that is, as differential equations. We start with ODEs, which have no noise. A vector field plants one arrow at every point of space, and a solution of an ODE is the path of a particle that flows along those arrows.
:::

**The start of the video.** The first 23 minutes of the first Week 12 video are the remaining VAE computations (the closed form of the Gaussian KL, the final loss (3), and the reparameterization), collected in [[ch23:23.6|Section 23.6]] and [[ch23:23.7|Section 23.7]]. This unit starts from the 'Diffusion Model' board that follows. The professor said that the goal is not to learn SDEs themselves but to learn diffusion models, which use SDEs.

:::hand Class notes — Trajectories, vector fields, and flows
A trajectory is a function $X:[0,1]\to\R^d$, $t\mapsto X_t$ that gives one point at each time, and a vector field is $u:\R^d\times[0,1]\to\R^d$, $(x,t)\mapsto u_t(x)$. An ODE puts the condition ‘start at $x_0$ and follow the lines of the vector field’ on a trajectory.
$$\frac{d}{dt}X_t=u_t(X_t),\qquad X_0=x_0$$
The second equation is the initial condition. To match the shape of the SDEs later, the board also writes this as $dX_t=u_t(X_t)\,dt$. The flow $\psi:\R^d\times[0,1]\to\R^d$, $(x_0,t)\mapsto\psi_t(x_0)$ is the solution for all starting points at once.
$$\frac{d}{dt}\psi_t(x_0)=u_t(\psi_t(x_0)),\qquad\psi_0(x_0)=x_0$$
The trajectory is recovered as $X_t=\psi_t(x_0)$.
:::

:::key ODEs and flows
For a vector field $u_t(x)$, the solution of the ODE $\frac{d}{dt}X_t=u_t(X_t)$, $X_0=x_0$ is a trajectory, and the flow $\psi_t$ is the map that satisfies $\frac{d}{dt}\psi_t(x_0)=u_t(\psi_t(x_0))$, $\psi_0(x_0)=x_0$. If $u$ is continuously differentiable with a bounded derivative, the solution exists, is unique, and is given by the flow (the Picard–Lindelöf theorem; the proof is not covered).
:::

**Example: a flow pulled toward the origin.** If $\theta>0$ and $u_t(x)=-\theta x$, then $\psi_t(x_0)=e^{-\theta t}x_0$. The initial condition is $\psi_0(x_0)=e^0x_0=x_0$, and differentiating gives $\frac{d}{dt}\psi_t(x_0)=-\theta e^{-\theta t}x_0=-\theta\psi_t(x_0)=u_t(\psi_t(x_0))$. Every point approaches the origin exponentially, and halving the distance to the origin takes time $\ln2/\theta$. The board called this ‘a famous map we will call on again later’, and the pulling term of the OU process in Section 24.6 is exactly this vector field.

:::fig flowfield
:::

**Flow models.** If the goal is to turn a simple distribution $p_{init}$ (usually a Gaussian) into a complicated $p_{data}$, simulating an ODE is a natural choice. Start from $X_0\sim p_{init}$, let it flow along a neural vector field $u^\theta_t:\R^d\times[0,1]\to\R^d$, and train $\theta$ so that the endpoint of the trajectory follows $p_{data}$, that is, so that $\psi^\theta_1(X_0)\sim p_{data}$. A diffusion model is the SDE version of this flow, with noise added, and ODEs come back later in DDIM and flow matching.

:::ex Example 1 — Checking a flow
(a) For $u_t(x)=-2x$ and $x_0=3$, where is the point at $t=0.5$? (b) Find the flow of the vector field $u_t(x)=t$, which depends only on time, and check that it satisfies the ODE.
---
(a) $\psi_{0.5}(3)=3e^{-1}\approx1.104$. (b) $u$ does not depend on $x$, so integrating directly gives $\psi_t(x_0)=x_0+\frac{t^2}2$. Since $\psi_0(x_0)=x_0$ and $\frac{d}{dt}\psi_t(x_0)=t=u_t(\psi_t(x_0))$, it is a flow. Every point is shifted by the same distance.
:::

### Going deeper

Why the theorem needs the condition ‘bounded derivative’ shows up in $u(x)=x^2$, $x_0=1$. The solution is $X_t=\frac1{1-t}$, which blows up to infinity as $t\to1$, so there is no solution on all of $[0,1]$. The derivative $2x$ is not bounded, so the farther a point has gone, the faster it is pushed. Conversely, $u(x)=\sqrt{\lvert x\rvert}$ with $x_0=0$ is continuous but not differentiable at $0$, and both $X_t=0$ and $X_t=\frac{t^2}4$ are solutions, so uniqueness breaks.
` },
      '24.2': { title: 'The Euler and Heun Methods', body: R`
:::idea In plain words
For most vector fields the flow cannot be written as a formula, so we cut time into small intervals $h$ and follow it one step at a time. The Euler method looks only at the arrow where it stands and moves by $h$. The Heun method also looks at the arrow at the spot it tentatively reached, then moves again by the average of the two arrows. It computes the vector field once more but is far more accurate.
:::

:::hand Class notes — Numerical methods
In general $\psi_t$ cannot be computed as a formula (because $u_t$ may not be simple), so it has to be simulated with a numerical method. Set the interval to $h=\frac1n>0$ and, starting from $X_0=x_0$, repeat for $t=0,h,\dots,1-h$. The simplest, the Euler method, is
$$X_{t+h}=X_t+h\,u_t(X_t)$$
The Heun method predicts first and then corrects with the average of the two arrows.
$$X'_{t+h}=X_t+h\,u_t(X_t),\qquad X_{t+h}=X_t+\frac h2\big(u_t(X_t)+u_{t+h}(X'_{t+h})\big)$$
The professor said that solving the ODE is the core of diffusion models.
:::

:::key The Euler and Heun methods
Repeating $X_{t+h}=X_t+h\,u_t(X_t)$ with interval $h$ is the Euler method, and repeating the prediction $X'_{t+h}=X_t+h\,u_t(X_t)$ followed by the correction $X_{t+h}=X_t+\frac h2\big(u_t(X_t)+u_{t+h}(X'_{t+h})\big)$ is the Heun method. The error of one step is $O(h^2)$ for Euler and $O(h^3)$ for Heun, and the error accumulated over $1/h$ steps up to time $1$ is $O(h)$ for Euler and $O(h^2)$ for Heun.
:::

**Where the difference comes from.** Compared with the Taylor expansion of the true solution, $X_{t+h}=X_t+hX'_t+\frac{h^2}2X''_t+O(h^3)$, Euler throws away the whole $h^2$ term. Heun mixes in the arrow at the endpoint, $u_{t+h}(X'_{t+h})\approx u_t+h\,X''_t$, and averages, so it gets $\frac{h^2}2X''_t$ right as well. The board did not state the error orders; the proof is on the proofs page. There are $1/h$ steps, so multiplying the one-step error by $1/h$ gives the order of the total error.

:::fig eulerheun
:::

:::ex Example 2 — One step
For $u_t(x)=-x$, $x_0=1$, and $h=0.5$, compute one step of Euler and of Heun and compare them with the true value $e^{-0.5}$.
---
Euler gives $X_{0.5}=1+0.5\cdot(-1)=0.5$. Heun predicts $X'_{0.5}=0.5$ and corrects to $X_{0.5}=1+0.25\big(-1+(-0.5)\big)=0.625$. Against the true value $e^{-0.5}\approx0.6065$ the errors are $0.107$ and $0.018$, so Heun's is about six times smaller.
:::

:::ex Example 3 — Halving the interval
Solve the same ODE up to $t=1$ and compare the errors of the two methods at $h=0.5$ and $h=0.25$.
---
For $u=-x$, one Euler step is $X\mapsto(1-h)X$ and one Heun step is $X\mapsto(1-h+\frac{h^2}2)X$, so $X_1=(1-h)^{1/h}$ and $(1-h+\frac{h^2}2)^{1/h}$. Against the true value $e^{-1}\approx0.3679$, Euler gives $0.2500$ (error $0.1179$) and $0.3164$ (error $0.0515$), and Heun gives $0.3906$ (error $0.0227$) and $0.3725$ (error $0.0047$). Halving the interval cuts Euler's error by about $2.3$ times and Heun's by about $4.9$ times, close to $O(h)$ and $O(h^2)$ respectively.
:::

### Going deeper

Writing $X_{t+h}-X_t=\int_t^{t+h}u_s(X_s)\,ds$, Euler approximates this integral by the single value at the left end, and Heun by the average of the values at the two ends, that is, by the trapezoidal rule. Since $X_{t+h}$ at the right end is not known yet, it is first predicted with Euler and used in its place. Some deterministic samplers for diffusion models use the Heun method because it is more accurate for the same amount of computation.
` },
      '24.3': { title: 'Brownian Motion', body: R`
:::idea In plain words
Brownian motion is the walk of a drunk whose steps are infinitely small and frequent. It shakes randomly at every instant, but the path never breaks, and past shakes give no information about future ones. The spread (variance) grows in proportion to time, so the size of one step is proportional not to the time interval but to its square root.
:::

:::hand Class notes — Stochastic processes and Brownian motion
An SDE widens the deterministic trajectory of an ODE into a random one. A stochastic process $(X_t)_{0\le t\le1}$ has a random variable $X_t$ at each time, and each draw produces one random trajectory $X:[0,1]\to\R^d$. Simulating the same process twice can give different results. Brownian motion (the Wiener process) $W=(W_t)_{0\le t\le1}$ has $W_0=0$, a continuous $t\mapsto W_t$, and the following properties.

(i) Gaussian increments: if $0\le s<t$, then $W_t-W_s\sim\N(0,(t-s)I_d)$. The variance grows linearly in time.

(ii) Independent increments: if $0\le t_0<t_1<\dots<t_n=1$, then $W_{t_1}-W_{t_0},\dots,W_{t_n}-W_{t_{n-1}}$ are mutually independent.

The simulation starts from $W_0=0$ and uses $W_{t+h}=W_t+\sqrt h\,\epsilon_t$, $\epsilon_t\sim\N(0,I_d)$. This is because (i) gives $W_{t+h}-W_t\sim\N(0,hI_d)$ and $\Var(\sqrt h\,\epsilon_t)=hI_d$.
:::

:::key Brownian motion
$W_0=0$, the paths are continuous, the increments are $W_t-W_s\sim\N(0,(t-s)I)$, and increments over non-overlapping intervals are independent. A simulation with interval $h$ is $W_{t+h}=W_t+\sqrt h\,\epsilon$, $\epsilon\sim\N(0,I)$. In one dimension $\E[W_t]=0$, $\Var(W_t)=t$, and $\Cov(W_s,W_t)=\min(s,t)$.
:::

**Why $\sqrt h$.** Adding independent steps adds their variances, not their standard deviations. Taking $n=t/h$ steps of interval $h$ gives variance $n\cdot h=t$, the same for every interval. With steps $h\,\epsilon$ the variance would be $n h^2=th\to0$ and the shaking would vanish; with steps $\epsilon$ the variance $n=t/h$ would go to infinity. $\sqrt h$ is the only size whose limit survives.

**A sense of size.** Since $\Delta W\sim\sqrt{\Delta t}$, $(\Delta W)^2$ is of the same order as $\Delta t$. Ordinary calculus drops $(\Delta t)^2$, but here $(\Delta W)^2$ cannot be dropped, and in fact $\sum_k(\Delta W_k)^2$ gathers to $t$ (proofs page). This is why a second derivative appears in the Fokker–Planck equation of Section 24.7.

:::fig bmpaths
:::

:::ex Example 4 — Covariance, probability, simulation
For one-dimensional Brownian motion, find (a) $\Cov(W_1,W_3)$, (b) $P(W_4>2)$, and (c) $W_1$ when simulating with $h=0.25$ and the drawn noise is $\epsilon=(1,-0.5,0.2,0.8)$.
---
(a) $W_3=W_1+(W_3-W_1)$ and the second term is independent of $W_1$, so $\Cov(W_1,W_3)=\Var(W_1)=1=\min(1,3)$. (b) $W_4\sim\N(0,4)$ has standard deviation $2$, so $P(W_4>2)=P(Z>1)\approx0.159$. (c) The step size is $\sqrt{0.25}=0.5$, so $W_1=0.5(1-0.5+0.2+0.8)=0.75$.
:::

### Going deeper

Brownian paths are continuous at every point, yet with probability 1 they are differentiable nowhere. The difference quotient $\frac{W_{t+h}-W_t}h$ has standard deviation $\frac1{\sqrt h}$, which blows up as $h\to0$. So $\frac{dW_t}{dt}$ is not used as it stands; as in the next section, the meaning of an SDE is set in integral form.
` },
      '24.4': { title: 'From ODEs to SDEs, the Itô Integral', body: R`
:::idea In plain words
Adding an increment of Brownian motion to one Euler step of an ODE gives a particle that follows the arrows while being pushed randomly at every instant. The limit as these steps become infinitely fine is a stochastic differential equation (SDE). Its solution is not one trajectory but a distribution of trajectories, and the noise term gets its meaning from a special Riemann sum called the Itô integral.
:::

:::hand Class notes — From ODEs to SDEs
The ODE $\frac{d}{dt}X_t=u_t(X_t)$ can be written as $\frac1h(X_{t+h}-X_t)=u_t(X_t)+R_t(h)$, that is, $X_{t+h}=X_t+h\,u_t(X_t)+h\,R_t(h)$, with error $\lim_{h\to0}R_t(h)=0$. Adding noise to the last equation makes it random.
$$X_{t+h}=X_t+h\,u_t(X_t)+\sigma_t(W_{t+h}-W_t)+h\,R_t(h)$$
$\sigma_t\ge0$ is called the diffusion coefficient, and the error satisfies $\E[\lVert R_t(h)\rVert^2]^{1/2}\to0$. Sending $h\to0$ in $\Delta X_t=u_t(X_t)\Delta t+\sigma_t\Delta W_t+h\,R_t(h)$ gives
$$dX_t=u_t(X_t)\,dt+\sigma_t\,dW_t,\qquad X_0=x_0$$
Existence and uniqueness: if $u_t(x)$ is continuously differentiable with a bounded derivative and the diffusion coefficient is continuous, there is exactly one solution (Øksendal's book; the proof is not covered).
:::

From the 11/23 board on, the drift is written $f(x,t)$ and the diffusion coefficient $g(t)$. The two notations mean the same thing.

:::key SDEs
$dX_t=f(X_t,t)\,dt+g(t)\,dW_t$ means the integral equation
$$X_t=x_0+\int_0^tf(X_s,s)\,ds+\int_0^tg(s)\,dW_s$$
Here $f$ is the drift that pushes deterministically, and $g$ is the size of the noise. The solution is random, so each simulation gives a different path; what is determined is the distribution $X_t\sim p_t$ at each time.
:::

**The Itô integral.** The noise term is defined as a limit of Riemann sums. Split the interval at $t_k=k\Delta t$ and write $\Delta W_k=W_{t_{k+1}}-W_{t_k}=\sqrt{\Delta t}\,Z_k$ ($Z_k\sim\N(0,I)$ independent); then
$$\int_0^tg(X_s,s)\,dW_s=\lim_{\Delta t\to0}\sum_kg(X_{t_k},t_k)\,\Delta W_k$$
The key is that the integrand is evaluated at the **left end** $t_k$ of each interval. Then $g(X_{t_k},t_k)$ is determined only by what happened up to $t_k$, so it is independent of the next increment $\Delta W_k$. The board added that the solution paths are right-continuous with left limits, but said this property will not be asked.

:::key Two properties of the Itô integral
If $H_s$ is determined by the information up to time $s$ and $\int_0^t\E[H_s^2]\,ds<\infty$, then
$$\E\Big[\int_0^tH_s\,dW_s\Big]=0,\qquad\E\Big[\Big(\int_0^tH_s\,dW_s\Big)^2\Big]=\int_0^t\E[H_s^2]\,ds$$
The second equation is called the Itô isometry.
:::

Both properties can be seen from the Riemann sum. The mean is $\E[H_k\Delta W_k]=\E[H_k]\,\E[\Delta W_k]=0$. For the mean of the square, the cross terms $\E[H_jH_k\Delta W_j\Delta W_k]$ ($j<k$) are $0$ by the independence of $\Delta W_k$, leaving only the sum of the diagonal terms $\E[H_k^2]\,\Delta t$, which is a Riemann sum of $\int\E[H_s^2]\,ds$. The 11/23 board only stated the Itô isometry and used it to find the variance of the OU process (Section 24.6).

:::ex Example 5 — The Itô isometry
Find (a) $\E\big[(\int_0^1s\,dW_s)^2\big]$ and (b) $\E\big[(\int_0^2W_s\,dW_s)^2\big]$.
---
(a) The integrand is deterministic, so the answer is $\int_0^1s^2\,ds=\frac13$. (b) $\E[W_s^2]=s$, so the answer is $\int_0^2s\,ds=2$. Both integrals have mean $0$.
:::

:::ex Example 6 — The left end matters
Compare the limit of $\sum_kW_{t_k}\Delta W_k$ up to $t=1$ (Itô) with the limit of $\sum_kW_{t_{k+1}}\Delta W_k$, which uses the right end.
---
Summing $W_{t_{k+1}}^2-W_{t_k}^2=2W_{t_k}\Delta W_k+(\Delta W_k)^2$ over $k$ gives $W_1^2=2\sum_kW_{t_k}\Delta W_k+\sum_k(\Delta W_k)^2$. The second sum gathers to $1$, so $\int_0^1W_s\,dW_s=\frac12(W_1^2-1)$, with mean $0$. With the right end, $\sum_kW_{t_{k+1}}\Delta W_k=\sum_kW_{t_k}\Delta W_k+\sum_k(\Delta W_k)^2\to\frac12(W_1^2+1)$, with mean $1$. A value that ordinary calculus would give as $\frac12W_1^2$ shifts by $\mp\frac12$ depending on which end is used.
:::
` },
      '24.5': { title: 'The Euler–Maruyama Method', body: R`
:::idea In plain words
The simplest way to solve an SDE on a computer is to add one Gaussian kick of size $\sqrt h\,\sigma_t$ to an Euler step. Each new draw of the kicks gives a different path, and collecting many paths shows the distribution $p_t$ at each time.
:::

:::hand Class notes — Euler–Maruyama
From $X_0=x_0$, repeat $X_{t+h}=X_t+h\,u_t(X_t)+\sqrt h\,\sigma_t\,\epsilon_t$, $\epsilon_t\sim\N(0,I_d)$. This is the Euler method plus Gaussian noise of size $\sqrt h\,\sigma_t$. Used as a generative model, it starts from $X_0\sim p_{init}$ and follows $dX_t=u^\theta_t(X_t)\,dt+\sigma_t\,dW_t$ ($u^\theta_t$ is a neural network), and the goal is $X_1\sim p_{data}$.
:::

:::key The Euler–Maruyama method
$$X_{t+h}=X_t+h\,u_t(X_t)+\sqrt h\,\sigma_t\,\epsilon_t,\qquad\epsilon_t\sim\N(0,I)$$
with $\epsilon_t$ drawn fresh and independently at every step. The conditional distribution of one step is $X_{t+h}\mid X_t\sim\N\big(X_t+h\,u_t(X_t),\ h\sigma_t^2I\big)$. With $\sigma_t=0$ it becomes the Euler method.
:::

The board set ODEs and SDEs side by side in three respects.

| | ODE | SDE |
|---|---|---|
| Solution | One trajectory $X_t=\psi_t(x_0)$ | A distribution of trajectories, $X_t\sim p_t$ at each time |
| Existence and uniqueness | Picard–Lindelöf | Øksendal |
| Numerical method | Euler, Heun | Euler–Maruyama |

:::fig emsteps
:::

:::ex Example 7 — One step and its distribution
For $u(x)=-x$, $\sigma=1$, $h=0.25$, $X_0=2$, and drawn noise $\epsilon=-0.4$, what are $X_{0.25}$ and its conditional distribution?
---
$X_{0.25}=2+0.25\cdot(-2)+0.5\cdot(-0.4)=2-0.5-0.2=1.3$. The conditional distribution is $\N(1.5,\,0.25)$, and the drawn value lies below the mean by $0.4$ times the standard deviation ($0.5$).
:::

:::ex Example 8 — A case with no error
If $dX_t=\mu\,dt+\sigma\,dW_t$, whose drift and diffusion coefficient are constant, is solved with Euler–Maruyama in $n$ steps, what is the distribution of $X_t$?
---
$X_t=x_0+n h\mu+\sigma\sqrt h\sum_{k}\epsilon_k$ and $nh=t$, so it is a Gaussian with mean $x_0+\mu t$ and variance $\sigma^2hn=\sigma^2t$. Its distribution is exactly that of the true solution $X_t=x_0+\mu t+\sigma W_t$, so in this case there is no error from the interval.
:::

### Going deeper

When the drift changes with $x$, Euler–Maruyama has an error that depends on the interval. How well it matches individual paths (strong convergence) is $O(\sqrt h)$ in general, but $O(h)$ when $g$ does not depend on $x$ as in every SDE of this unit, and how well it matches expectations under the distribution (weak convergence) is $O(h)$. In diffusion models the distribution is what matters, so the latter is more meaningful. Example 11 in Section 24.6 computes this bias directly for the OU process.
` },
      '24.6': { title: 'The Ornstein–Uhlenbeck Process', body: R`
:::idea In plain words
The OU process is a particle on a spring being shaken by noise. The spring term $-\beta X$ pulls toward the origin, and the noise $\sigma\,dW$ scatters. Over time the trace of the starting point fades as $e^{-\beta t}$, and only a Gaussian with variance $\frac{\sigma^2}{2\beta}$, where the two forces balance, remains. Diffusion models use exactly this property to turn data into noise.
:::

:::hand Class notes — Conditional distribution of the OU process
The SDE $dX_t=-\beta X_t\,dt+\sigma\,dW_t$ ($\beta>0$), with $f(x,t)=-\beta x$ and $g=\sigma$, is called the OU process. Its solution is
$$X_t=e^{-\beta t}X_0+\sigma e^{-\beta t}M_t,\qquad M_t=\int_0^te^{\beta s}\,dW_s$$
(This formula comes from Itô's formula, and the board writes it without proof.) Since $\E[M_t]=0$, the mean is $e^{-\beta t}X_0$. For the variance, treat $X_0$ as a constant and use the Itô isometry:
$$\sigma^2e^{-2\beta t}\,\E[M_t^2]=\sigma^2e^{-2\beta t}\int_0^te^{2\beta s}\,ds=\sigma^2e^{-2\beta t}\,\frac{e^{2\beta t}-1}{2\beta}=\frac{\sigma^2}{2\beta}\big(1-e^{-2\beta t}\big)$$
If it starts from $X_0\sim\N(0,\frac{\sigma^2}{2\beta})$, then $X_t\sim\N(0,\frac{\sigma^2}{2\beta})$ for every $t$, and this can be checked directly with the Fokker–Planck equation of Section 24.7.
:::

:::key Conditional distribution of the OU process
If $dX_t=-\beta X_t\,dt+\sigma\,dW_t$, then
$$X_t\mid X_0\sim\N\big(e^{-\beta t}X_0,\ \sigma_t^2I\big),\qquad\sigma_t^2=\frac{\sigma^2}{2\beta}\big(1-e^{-2\beta t}\big)$$
and as $t\to\infty$ it goes to $\N\big(\mathbf 0,\frac{\sigma^2}{2\beta}I\big)$ regardless of the starting point.
:::

:::warn Board notation
The board in the second Week 12 video wrote that the OU process ‘converges to $\N(0,\sigma^2)$’. This value is right only when $\beta=\frac12$, and the 11/23 board corrected it to $\frac{\sigma^2}{2\beta}$. The symbol $\theta$ on the video board is the same as $\beta$ in this unit.
:::

**Why Gaussian.** $M_t$ is a limit of linear combinations of the Gaussian increments $\Delta W_k$, so it is Gaussian, and with $X_0$ fixed, $X_t$ is a shifted and scaled copy of it, so it is Gaussian too. Knowing the mean and variance determines the distribution.

**Without Itô: the Euler–Maruyama recursion.** One step of interval $h$ is $X_{k+1}=(1-\beta h)X_k+\sigma\sqrt h\,\epsilon_k$. The mean is $(1-\beta h)^kx_0$, and setting $k=t/h$ gives $(1-\beta h)^{t/h}\to e^{-\beta t}$. The variance $v_k$ follows $v_{k+1}=(1-\beta h)^2v_k+\sigma^2h$, and its fixed point is
$$v^*=\frac{\sigma^2h}{1-(1-\beta h)^2}=\frac{\sigma^2}{2\beta-\beta^2h}\ \xrightarrow{\ h\to0\ }\ \frac{\sigma^2}{2\beta}$$
The same limit comes out without any Itô calculus. A third method is the moment equations of Section 24.7.

:::fig oupaths
:::

**Its role in diffusion models.** If $T$ is large, then whatever data point $X_0$ it starts from, $X_T$ nearly follows $\N\big(\mathbf 0,\frac{\sigma^2}{2\beta}I\big)$. It forgets the data and becomes a fixed noise. This is the forward process of a diffusion model, and Unit 25 runs this process backward.

:::ex Example 9 — The conditional distribution
For $\beta=1$, $\sigma=2$, $X_0=3$, and $t=\ln2$, what are the mean and variance of $X_t$, and the limiting distribution as $t\to\infty$?
---
The mean is $3e^{-\ln2}=1.5$, the variance is $\frac42\big(1-e^{-2\ln2}\big)=2\cdot\frac34=1.5$, and the limit is $\N(0,2)$.
:::

:::ex Example 10 — How long until it forgets
For $\beta=2$ and $\sigma=1$, at what time is the mean $1\%$ of the starting point, and what is the variance then?
---
$e^{-2t}=0.01$ gives $t=\frac{\ln100}2\approx2.30$. The variance then is $\frac14\big(1-e^{-4t}\big)=\frac14\big(1-10^{-4}\big)\approx0.25$, almost at the limit $\frac14$.
:::

:::ex Example 11 — Discretization bias
If the OU process with $\beta=2$, $\sigma=1$ is run with Euler–Maruyama for a long time, where does the variance go for $h=0.1$ and for $h=0.01$?
---
The fixed point $\frac{\sigma^2}{2\beta-\beta^2h}$ gives $\frac1{4-0.4}\approx0.278$ and $\frac1{4-0.04}\approx0.253$. Both are larger than the true value $0.25$, and the bias shrinks roughly in proportion to $h$.
:::
` },
      '24.7': { title: 'The Fokker–Planck Equation', body: R`
:::idea In plain words
One path of an SDE is random, but if we put many particles together, their density $p_t$ follows a deterministic partial differential equation. The drift carries mass like a river (transport), and the noise spreads the density like ink dropped in water (diffusion). The equation that combines these two effects is the Fokker–Planck equation.
:::

:::hand Class notes — Deriving the Fokker–Planck equation
Let $dX_t=f(X_t,t)\,dt+g(t)\,dW_t$ and $X_t\sim p_t$ (the marginal density). Recall integration by parts: if $\varphi$ and $f$ are smooth and decay fast as $\lvert x\rvert\to\infty$ (for example $\varphi\in C_c^\infty$), then $\int\varphi f'\,dx=-\int\varphi'f\,dx$, and in several dimensions $\int\varphi\cdot\nabla f\,dx=-\int(\nabla\cdot\varphi)f\,dx$. Take a test function $\varphi\in C_c^\infty(\R)$ and proceed in this order.

1. By a difference, $\partial_t\E_{p_t}[\varphi(X)]\approx\frac1{\Delta t}\big(\E_{p_{t+\Delta t}}[\varphi(X)]-\E_{p_t}[\varphi(X)]\big)$.
2. Inserting one Euler–Maruyama step gives $\approx\frac1{\Delta t}\E_{X\sim p_t,\,Z\sim\N(0,1)}\big[\varphi(X+\Delta t\,f+\sqrt{\Delta t}\,gZ)-\varphi(X)\big]$.
3. With $\delta_1=\Delta t\,f$ and $\delta_2=\sqrt{\Delta t}\,gZ$, Taylor expansion gives $\varphi(x+\delta_1+\delta_2)=\varphi+\varphi'(\delta_1+\delta_2)+\frac12\varphi''(\delta_1^2+\delta_2^2)+\varphi''\delta_1\delta_2+\cdots$, and the cross term is $O(\Delta t^{3/2})$.
4. Using $\E[Z]=0$ and $\E[Z^2]=\Var(Z)+(\E Z)^2=1$ and dividing by $\Delta t$ gives $\E\big[\varphi'f+\frac12\varphi''g^2\big]$.
5. The left side is $\int\varphi\,\partial_tp_t\,dx$, and integration by parts turns the right side into $\int\varphi\big(-\partial_x(fp_t)+\frac12g^2\partial_x^2p_t\big)dx$.
6. This holds for every $\varphi\in C_c^\infty$, so the two integrands are equal.
:::

:::key The Fokker–Planck equation
In one dimension the marginal density $p_t$ of $dX_t=f(X_t,t)\,dt+g(t)\,dW_t$ follows
$$\partial_tp_t(x)=-\partial_x\big(f(x,t)\,p_t(x)\big)+\frac{g^2(t)}2\,\partial_x^2p_t(x)$$
In several dimensions it is $\partial_tp_t=-\nabla\cdot(f\,p_t)+\frac12\mathrm{Tr}\big(g^T\nabla_x^2p_t\,g\big)$ (the board only stated it).
:::

**What the two terms mean.** If $g=0$, it is $\partial_tp_t=-\partial_x(fp_t)$, the continuity equation, in which the ODE flow carries mass. If $f=0$, it is $\partial_tp_t=\frac{g^2}2\partial_x^2p_t$, the heat equation, in which peaks are shaved down and dips are filled in. The second derivative comes from $(\Delta W)^2\sim\Delta t$, seen in Section 24.3: in step 4, $\delta_2^2=\Delta t\,g^2Z^2$ survives at the same order as $\Delta t$.

:::fig fpdensity
:::

**Moment equations.** Formally inserting $\varphi=x$ and $\varphi=x^2$ into the step 4 equation $\frac{d}{dt}\E[\varphi(X_t)]=\E\big[\varphi'f+\frac12\varphi''g^2\big]$ (these functions do not have bounded support, but the result is right for distributions that decay fast, like Gaussians) gives equations for the mean $m_1=\E[X_t]$ and the second moment $m_2=\E[X_t^2]$.
$$m_1'=\E[f(X_t,t)],\qquad m_2'=\E\big[2X_tf(X_t,t)\big]+g^2$$
For the OU process $m_1'=-\beta m_1$ and $m_2'=-2\beta m_2+\sigma^2$, so the steady state is $m_1=0$, $m_2=\frac{\sigma^2}{2\beta}$. This is the third derivation of the OU variance.

:::key Stationary distribution of OU
For $f=-\beta x$ and $g=\sigma$, $p_\infty(x)\propto e^{-\beta x^2/\sigma^2}$, that is, $\N\big(0,\frac{\sigma^2}{2\beta}\big)$, satisfies $-\partial_x(fp)+\frac{\sigma^2}2\partial_x^2p=0$. The moments follow $m_1'=-\beta m_1$ and $m_2'=-2\beta m_2+\sigma^2$.
:::

The board left the stationary distribution with ‘check it yourself’. Grouping the right side as $\partial_x\big[\beta xp+\frac{\sigma^2}2\partial_xp\big]$ and using $\partial_xp=-\frac{2\beta x}{\sigma^2}p$, the bracket becomes $\beta xp-\beta xp=0$, so $\partial_tp=0$.

:::ex Example 12 — Checking the heat equation
For $f=0$ and $g=\sigma$, check that $p_t=\N(0,\sigma^2t)$ satisfies the Fokker–Planck equation.
---
If $p_t(x)=(2\pi\sigma^2t)^{-1/2}e^{-x^2/(2\sigma^2t)}$, then $\partial_tp_t=\big(-\frac1{2t}+\frac{x^2}{2\sigma^2t^2}\big)p_t$, $\partial_xp_t=-\frac x{\sigma^2t}p_t$, and $\partial_x^2p_t=\big(-\frac1{\sigma^2t}+\frac{x^2}{\sigma^4t^2}\big)p_t$. So $\frac{\sigma^2}2\partial_x^2p_t$ equals $\partial_tp_t$. This is the distribution of $X_t=\sigma W_t$, so the result is expected.
:::

:::ex Example 13 — OU solved with moments
For $\beta=1$, $\sigma=\sqrt2$, and $X_0=3$, find $m_2(t)$ and check at $t=\ln2$ that it agrees with the conditional distribution.
---
Solving $m_2'=-2m_2+2$, $m_2(0)=9$ gives $m_2=1+8e^{-2t}$, which is $1+2=3$ at $t=\ln2$. The conditional distribution has mean $1.5$ and variance $\frac22\big(1-\frac14\big)=0.75$, so $m_2=1.5^2+0.75=3$, the same.
:::
` },
    },
    probs: [
      // 24.1
      { q: R`Which statement about the flow $\psi_t$ of a vector field $u_t$ is correct?`,
        choices: [R`$\psi_0(x_0)=x_0$ and $\frac{d}{dt}\psi_t(x_0)=u_t(\psi_t(x_0))$`, R`$\psi_t(x_0)=x_0+t\,u_0(x_0)$`, R`$\psi_t$ is defined for only one starting point $x_0$`, R`$\frac{d}{dt}\psi_t(x_0)=u_t(x_0)$`],
        sol: R`The flow is the solution for all starting points at once, and it satisfies the initial condition $\psi_0=\mathrm{id}$ and the ODE $\frac{d}{dt}\psi_t(x_0)=u_t(\psi_t(x_0))$. The second is one Euler step, and the fourth is wrong because it measures the arrow at the starting point instead of the current position.` },
      { q: R`For $u_t(x)=-0.5x$ and $x_0=4$, what is the position $\psi_2(4)$ at $t=2$?`,
        sol: R`$\psi_t(x_0)=e^{-0.5t}x_0$, so $\psi_2(4)=4e^{-1}\approx1.472$.` },
      { q: R`For the flow of $u_t(x)=-\theta x$ ($\theta=0.2$), at what time does the distance to the origin become half of what it was at the start?`,
        sol: R`$e^{-0.2t}=\frac12$ gives $t=\frac{\ln2}{0.2}=5\ln2\approx3.466$. It is the same for every starting point.` },
      { q: R`The solution $X_t=\frac1{1-t}$ of $\frac{d}{dt}X_t=X_t^2$, $X_0=1$ blows up to infinity at $t=1$. Which condition of the Picard–Lindelöf theorem fails?`,
        choices: [R`The condition that the derivative be bounded`, R`The condition that the vector field be continuous`, R`The condition that there be one initial condition`, R`The condition that the vector field not depend on time`],
        sol: R`$u(x)=x^2$ is smooth, but its derivative $2x$ is not bounded. The farther a point has gone, the faster it is pushed, and it reaches infinity in finite time. Time dependence is not a condition of the theorem.` },
      { q: R`For $\theta>0$ and $u_t(x)=-\theta x$: (1) Show that $\psi_t(x_0)=e^{-\theta t}x_0$ is a flow. (2) Show that it is the only solution by computing $\frac{d}{dt}\big(e^{\theta t}X_t\big)$. (3) Explain why, in $d$ dimensions, the flow of $u_t(x)=-\theta x$ shrinks every point toward the origin at the same rate.`,
        sol: R`**(1)** $\psi_0(x_0)=x_0$ and $\frac{d}{dt}\psi_t(x_0)=-\theta e^{-\theta t}x_0=-\theta\psi_t(x_0)=u_t(\psi_t(x_0))$.
**(2)** If $X_t$ is a solution, then $\frac{d}{dt}\big(e^{\theta t}X_t\big)=\theta e^{\theta t}X_t+e^{\theta t}(-\theta X_t)=0$, so $e^{\theta t}X_t$ is the constant $X_0=x_0$ and $X_t=e^{-\theta t}x_0$.
**(3)** The same ODE holds separately in each coordinate, so $\psi_t(x_0)=e^{-\theta t}x_0$, and the position vector of every point shrinks by the same factor $e^{-\theta t}$. So the distances between points also shrink at the same rate.`,
        rubric: R`- (1) Checking the initial condition and the ODE — 3 points
- (2) The derivative of $e^{\theta t}X_t$ is $0$, so it is constant — 4 points
- (3) Splitting by coordinates and the common factor — 3 points` },
      // 24.2
      { q: R`For $u_t(x)=-2x$, $x_0=1$, and $h=0.1$, what is one Euler step $X_{0.1}$?`,
        sol: R`$X_{0.1}=1+0.1\cdot(-2\cdot1)=0.8$. The true value is $e^{-0.2}\approx0.819$.` },
      { q: R`Under the same conditions ($u_t(x)=-2x$, $x_0=1$, $h=0.1$), what is one Heun step $X_{0.1}$?`,
        sol: R`The prediction is $X'=0.8$ and the arrow at the endpoint is $u(X')=-1.6$, so $X_{0.1}=1+\frac{0.1}2(-2-1.6)=0.82$. Its difference from the true value $0.8187$ is $0.0013$, much smaller than Euler's $0.019$.` },
      { q: R`When solving up to time $1$ with interval $h$, which gives the correct orders of the total error?`,
        choices: [R`Euler $O(h)$, Heun $O(h^2)$`, R`Euler $O(h^2)$, Heun $O(h^3)$`, R`Both $O(h)$`, R`Euler $O(\sqrt h)$, Heun $O(h)$`],
        sol: R`The one-step error is $O(h^2)$ for Euler and $O(h^3)$ for Heun, and there are $1/h$ steps, so the total errors are $O(h)$ and $O(h^2)$. The second choice gives the one-step errors.` },
      { q: R`How many times in total is the vector field $u$ evaluated when solving from time $0$ to $1$ with the Heun method and $h=0.1$?`,
        sol: R`There are $10$ steps, and each step evaluates $u_t(X_t)$ and $u_{t+h}(X'_{t+h})$ once each, so $20$ times. Euler needs $10$.` },
      { q: R`Consider the linear ODE $\frac{d}{dt}X_t=-\lambda X_t$ ($\lambda>0$). (a) Show that one Euler step and one Heun step are $X\mapsto(1-\lambda h)X$ and $X\mapsto\big(1-\lambda h+\frac{\lambda^2h^2}2\big)X$, respectively. (b) Compare them with one step of the true solution, $e^{-\lambda h}X$, and find the order of the one-step error of each method. (c) With $\lambda=1$, $x_0=1$, and $h=0.5$, take two steps to $t=1$ and find the value and the error of each method.`,
        sol: R`**(a)** Euler: $X+h(-\lambda X)=(1-\lambda h)X$. Heun: prediction $X'=(1-\lambda h)X$, correction $X+\frac h2\big(-\lambda X-\lambda(1-\lambda h)X\big)=\big(1-\lambda h+\frac{\lambda^2h^2}2\big)X$.
**(b)** $e^{-\lambda h}=1-\lambda h+\frac{\lambda^2h^2}2-\frac{\lambda^3h^3}6+\cdots$, so Euler goes wrong from $\frac{\lambda^2h^2}2$ on and its one-step error is $O(h^2)$, while Heun goes wrong from $\frac{\lambda^3h^3}6$ on, giving $O(h^3)$.
**(c)** Euler $(0.5)^2=0.25$, Heun $(0.625)^2=0.390625$, true value $e^{-1}\approx0.3679$. The errors are $0.118$ and $0.023$.`,
        rubric: R`- (a) One step of each method — 4 points
- (b) Comparison with the Taylor expansion, $O(h^2)$ and $O(h^3)$ — 4 points
- (c) The two values and their errors — 2 points` },
      // 24.3
      { q: R`Which is **not** a property of Brownian motion $W_t$?`,
        choices: [R`If $0\le s<t$, then $W_t-W_s\sim\N(0,(t-s)^2)$`, R`$W_0=0$`, R`Increments over non-overlapping intervals are independent`, R`The path $t\mapsto W_t$ is continuous`],
        sol: R`The variance of an increment is $t-s$, not $(t-s)^2$. Because the variance is linear in time, simulation steps are proportional to $\sqrt h$.` },
      { q: R`For one-dimensional Brownian motion, what is $\Var(W_5-W_2)$?`,
        sol: R`By the Gaussian increment property, $W_5-W_2\sim\N(0,3)$.` },
      { q: R`For one-dimensional Brownian motion, what is $\Var(W_1+W_2)$?`,
        sol: R`$W_1+W_2=2W_1+(W_2-W_1)$ and the two terms are independent, so $4\cdot1+1=5$. It also follows from $\Var W_1+\Var W_2+2\Cov(W_1,W_2)=1+2+2=5$.` },
      { q: R`When simulating Brownian motion with interval $h=0.01$, what is the standard deviation of one step $W_{t+h}-W_t$?`,
        sol: R`$W_{t+h}-W_t\sim\N(0,h)$, so the standard deviation is $\sqrt h=0.1$.` },
      { q: R`If the simulation step is set to $h\,\epsilon$ instead of $\sqrt h\,\epsilon$, what happens as $h\to0$?`,
        choices: [R`The variance at time $t$ becomes $th\to0$ and the shaking vanishes`, R`The variance grows to infinity`, R`The same limit as Brownian motion comes out`, R`The mean becomes nonzero`],
        sol: R`The variance after $n=t/h$ steps is $n h^2=th$, which goes to $0$. The only size that keeps the variance at $t$ is $\sqrt h$.` },
      { q: R`Divide $[0,t]$ into $n$ equal parts and let $h=t/n$ and $\Delta W_k=W_{(k+1)h}-W_{kh}$. For $Q_n=\sum_{k=0}^{n-1}(\Delta W_k)^2$: (1) Show that $\E[Q_n]=t$. (2) Show that $\Var(Q_n)=\frac{2t^2}n$ (if $Z\sim\N(0,1)$, then $\E Z^4=3$). (3) Explain why this result justifies replacing $(dW)^2$ by $dt$.`,
        sol: R`**(1)** $\Delta W_k=\sqrt h\,Z_k$, so $\E[(\Delta W_k)^2]=h$ and $\E[Q_n]=nh=t$.
**(2)** $\Var\big((\Delta W_k)^2\big)=h^2\Var(Z_k^2)=h^2(\E Z^4-1)=2h^2$, and the increments are independent, so $\Var(Q_n)=n\cdot2h^2=\frac{2t^2}n$.
**(3)** As $n\to\infty$ the mean stays at $t$ and the variance goes to $0$, so $Q_n$ gathers to $t$. This means that over small intervals the sum of $(\Delta W)^2$ equals the length of the interval, and that is why a Taylor expansion does not drop $(dW)^2$ but replaces it with $dt$.`,
        rubric: R`- (1) The mean from $\E[(\Delta W)^2]=h$ — 3 points
- (2) The variance from $\E Z^4=3$ and independence — 4 points
- (3) Interpreting the mean staying at $t$ and the variance $\to0$ — 3 points` },
      // 24.4
      { q: R`When the Itô integral $\int_0^tH_s\,dW_s$ is defined as a Riemann sum, where is the integrand evaluated?`,
        choices: [R`At the left end of each interval`, R`At the right end of each interval`, R`At the middle of each interval`, R`Anywhere; the limit is the same`],
        sol: R`Only evaluating at the left end makes $H_{t_k}$ independent of the next increment $\Delta W_k$, so that the zero mean and the Itô isometry hold. As in Example 6, changing the end changes the limit.` },
      { q: R`What is $\E\big[\int_0^3W_s\,dW_s\big]$?`,
        sol: R`The mean of an Itô integral is always $0$. Indeed $\int_0^3W\,dW=\frac12(W_3^2-3)$ and $\E W_3^2=3$.` },
      { q: R`What is $\E\big[(\int_0^12s\,dW_s)^2\big]$?`,
        sol: R`By the Itô isometry, $\int_0^1(2s)^2\,ds=\frac43$.` },
      { q: R`What is $\E\big[(\int_0^3W_s\,dW_s)^2\big]$?`,
        sol: R`$\E[W_s^2]=s$, so by the Itô isometry $\int_0^3s\,ds=4.5$. It also checks out as the variance of $\frac12(W_3^2-3)$: $\frac14\Var(W_3^2)=\frac14\cdot2\cdot9=4.5$.` },
      { q: R`Which statement about the ‘solution’ of the SDE $dX_t=f\,dt+g\,dW_t$ is correct?`,
        choices: [R`Each simulation gives a different path, and what is determined is the distribution $p_t$ at each time`, R`One path is determined, as for an ODE`, R`If $g$ is constant, one path is determined`, R`Only the mean path is determined, not the distribution`],
        sol: R`The solution is random, so running it twice gives two paths. What is determined is the distribution $X_t\sim p_t$, and the Fokker–Planck equation of Section 24.7 describes how it changes.` },
      { q: R`Divide $[0,t]$ at $t_k=k\Delta t$ and suppose $H_k$ is determined by the information up to $t_k$. (a) Show that $\E\big[\sum_kH_k\Delta W_k\big]=0$. (b) Show that $\E\big[(\sum_kH_k\Delta W_k)^2\big]=\sum_k\E[H_k^2]\,\Delta t$, and explain why this is a Riemann sum of the Itô isometry. (c) For $\beta>0$, find $\Var\big(\int_0^te^{\beta s}\,dW_s\big)$ and give its value at $\beta=1$, $t=1$.`,
        sol: R`**(a)** $H_k$ is independent of $\Delta W_k$, so $\E[H_k\Delta W_k]=\E[H_k]\,\E[\Delta W_k]=0$, and the mean of the sum is $0$ too.
**(b)** Expanding the square gives $\sum_k\E[H_k^2(\Delta W_k)^2]+2\sum_{j<k}\E[H_jH_k\Delta W_j\Delta W_k]$. If $j<k$, then $H_jH_k\Delta W_j$ is determined by the information up to $t_k$ and is independent of $\Delta W_k$, so the cross term is $\E[H_jH_k\Delta W_j]\,\E[\Delta W_k]=0$. For the same reason the diagonal term is $\E[H_k^2]\,\E[(\Delta W_k)^2]=\E[H_k^2]\,\Delta t$. As $\Delta t\to0$ this sum is a Riemann sum of $\int_0^t\E[H_s^2]\,ds$, which gives the Itô isometry.
**(c)** The mean is $0$, so the variance is the second moment, $\int_0^te^{2\beta s}\,ds=\frac{e^{2\beta t}-1}{2\beta}$. For $\beta=1$, $t=1$ it is $\frac{e^2-1}2\approx3.195$.`,
        rubric: R`- (a) Each term has mean $0$ by independence — 2 points
- (b) Why the cross terms are $0$ (independence of the later increment) — 3 points
- (b) The diagonal terms $\E[H_k^2]\Delta t$ and the Riemann sum — 2 points
- (c) The variance $\frac{e^{2\beta t}-1}{2\beta}$ and the value $3.195$ — 3 points` },
      // 24.5
      { q: R`For $u(x)=-x$, $\sigma=2$, $h=0.04$, $X_t=1$, and drawn noise $\epsilon=0.5$, what is one Euler–Maruyama step $X_{t+h}$?`,
        sol: R`$\sqrt h=0.2$, so $X_{t+h}=1+0.04\cdot(-1)+0.2\cdot2\cdot0.5=0.96+0.2=1.16$.` },
      { q: R`In the step of the previous problem, what is the conditional variance of $X_{t+h}$ given $X_t=1$?`,
        sol: R`The conditional distribution is $\N\big(X_t+h\,u(X_t),\,h\sigma^2\big)=\N(0.96,\,0.16)$.` },
      { q: R`In the board's ODE–SDE comparison table, what goes in the numerical method cell for SDEs?`,
        choices: [R`Euler–Maruyama`, R`Heun`, R`Picard–Lindelöf`, R`Øksendal`],
        sol: R`The solution is a trajectory versus a distribution of trajectories, existence is Picard–Lindelöf versus Øksendal, and the numerical method is Euler and Heun versus Euler–Maruyama.` },
      { q: R`Why is the noise term in one Euler–Maruyama step $\sqrt h\,\sigma_t\,\epsilon_t$ and not $h\,\sigma_t\,\epsilon_t$?`,
        choices: [R`Because the Brownian increment $W_{t+h}-W_t$ follows $\N(0,hI)$`, R`To make the computation faster`, R`To match the size of the drift term`, R`Because $\sigma_t$ depends on time`],
        sol: R`The noise term simulates $\sigma_t(W_{t+h}-W_t)$, and the standard deviation of that increment is $\sqrt h$.` },
      { q: R`Consider $dX_t=\mu\,dt+\sigma\,dW_t$, $X_0=x_0$, whose drift and diffusion coefficient are constant. (1) Find the distribution of $X_t$ after $n$ Euler–Maruyama steps ($nh=t$). (2) Compare it with the distribution of the true solution $X_t=x_0+\mu t+\sigma W_t$. (3) For $\mu=1$, $\sigma=2$, $x_0=0$, and $t=4$, write $P(X_4<0)$ in terms of the standard normal CDF $\Phi$.`,
        sol: R`**(1)** $X_t=x_0+n h\mu+\sigma\sqrt h\sum_{k=0}^{n-1}\epsilon_k$ and $\sum_k\epsilon_k\sim\N(0,n)$, so $X_t\sim\N(x_0+\mu t,\ \sigma^2hn)=\N(x_0+\mu t,\ \sigma^2t)$.
**(2)** $W_t\sim\N(0,t)$, so the true solution is also $\N(x_0+\mu t,\sigma^2t)$, the same. With constant drift and coefficient there is no discretization error.
**(3)** $X_4\sim\N(4,16)$, so $P(X_4<0)=\Phi\big(\frac{0-4}4\big)=\Phi(-1)\approx0.159$.`,
        rubric: R`- (1) The sum of the noise and its distribution — 4 points
- (2) The same as the true solution — 3 points
- (3) Standardizing and the value — 3 points` },
      // 24.6
      { q: R`What is the variance of the limiting distribution as $t\to\infty$ of the OU process $dX_t=-2X_t\,dt+2\,dW_t$?`,
        sol: R`$\frac{\sigma^2}{2\beta}=\frac{4}{4}=1$.` },
      { q: R`For $\beta=1$, $\sigma=1$, $X_0=2$, and $t=\ln2$, what is the conditional variance $\sigma_t^2$ of the OU process?`,
        sol: R`$\sigma_t^2=\frac12(1-e^{-2\ln2})=\frac12\cdot\frac34=\frac38$. The mean is $2e^{-\ln2}=1$.` },
      { q: R`For $\beta=0.5$, which $\sigma>0$ makes the stationary distribution of the OU process $\N(0,1)$?`,
        sol: R`$\frac{\sigma^2}{2\beta}=1$ gives $\sigma^2=2\beta=1$, so $\sigma=1$. This case, $\beta=\frac12$, is exactly when the $\N(0,\sigma^2)$ on the Week 12 video board is right.` },
      { q: R`The Week 12 video board wrote that the OU process $dX_t=-\theta X_t\,dt+\sigma\,dW_t$ converges to $\N(0,\sigma^2)$. Which explanation is correct?`,
        choices: [R`The limit is $\N(0,\frac{\sigma^2}{2\theta})$, and the board's value is right only when $\theta=\frac12$`, R`The board is right, whatever $\theta$ is`, R`The limit is $\N(0,\frac{\sigma^2}{\theta})$`, R`The OU process does not converge`],
        sol: R`By the Itô isometry the variance is $\frac{\sigma^2}{2\theta}(1-e^{-2\theta t})\to\frac{\sigma^2}{2\theta}$. The 11/23 board corrected it this way.` },
      { q: R`If the OU process with $\beta=1$, $\sigma=1$ is run with Euler–Maruyama at $h=0.5$ for a long time, where does the variance go?`,
        sol: R`The fixed point of $v_{k+1}=(1-\beta h)^2v_k+\sigma^2h=0.25v_k+0.5$ is $v=\frac{0.5}{0.75}=\frac23$. This matches the formula $\frac{\sigma^2}{2\beta-\beta^2h}=\frac1{1.5}$, and it is larger than the true value $0.5$.` },
      { q: R`Consider the OU process $dX_t=-\beta X_t\,dt+\sigma\,dW_t$ ($\beta>0$). (a) Accepting that the solution is $X_t=e^{-\beta t}X_0+\sigma e^{-\beta t}\int_0^te^{\beta s}\,dW_s$, find the mean and variance given $X_0$ with the Itô isometry. (b) Without the Itô integral, find the fixed point of the variance in the Euler–Maruyama recursion and get the stationary variance as the limit $h\to0$. (c) Find the mean, the variance, and the limiting distribution for $\beta=1$, $\sigma=2$, $X_0=3$, and $t=\ln2$.`,
        sol: R`**(a)** The Itô integral has mean $0$, so $\E[X_t\mid X_0]=e^{-\beta t}X_0$. The variance is $\sigma^2e^{-2\beta t}\E\big[(\int_0^te^{\beta s}dW_s)^2\big]=\sigma^2e^{-2\beta t}\int_0^te^{2\beta s}ds=\frac{\sigma^2}{2\beta}(1-e^{-2\beta t})$.
**(b)** One step is $X_{k+1}=(1-\beta h)X_k+\sigma\sqrt h\,\epsilon_k$, and $\epsilon_k$ is independent of $X_k$, so $v_{k+1}=(1-\beta h)^2v_k+\sigma^2h$. The fixed point is $v=\frac{\sigma^2h}{1-(1-\beta h)^2}=\frac{\sigma^2h}{2\beta h-\beta^2h^2}=\frac{\sigma^2}{2\beta-\beta^2h}$, which becomes $\frac{\sigma^2}{2\beta}$ as $h\to0$.
**(c)** Mean $1.5$, variance $\frac42\cdot\frac34=1.5$, limit $\N(0,2)$.`,
        rubric: R`- (a) The mean $e^{-\beta t}X_0$ — 2 points
- (a) The variance by the Itô isometry — 3 points
- (b) The variance recursion, its fixed point, and the limit — 3 points
- (c) The three values — 2 points` },
      // 24.7
      { q: R`What do the two terms of the Fokker–Planck equation $\partial_tp_t=-\partial_x(fp_t)+\frac{g^2}2\partial_x^2p_t$ mean?`,
        choices: [R`The first is transport, where the drift carries mass; the second is diffusion, where the noise spreads the density`, R`The first is diffusion and the second is transport`, R`Both are transport`, R`The first is noise and the second is a normalizing constant`],
        sol: R`With $g=0$ the continuity equation (transport) remains, and with $f=0$ the heat equation (diffusion) remains.` },
      { q: R`In the Fokker–Planck derivation, why can the second-order Taylor term $\frac12\varphi''\delta_2^2$ ($\delta_2=\sqrt{\Delta t}\,gZ$) not be dropped?`,
        choices: [R`Because $\delta_2^2=\Delta t\,g^2Z^2$ is of the same order as $\Delta t$, so it remains after dividing by $\Delta t$`, R`Because $\E[Z]=0$`, R`Because the support of $\varphi$ is bounded`, R`Because $\delta_1\delta_2$ is $0$`],
        sol: R`$\E[\delta_2^2]=g^2\Delta t$, so dividing by $\Delta t$ leaves $g^2$, which becomes the second-derivative term. $\delta_1^2=O(\Delta t^2)$ and $\delta_1\delta_2=O(\Delta t^{3/2})$ vanish.` },
      { q: R`For the OU process with $\beta=1$, $\sigma=\sqrt2$, and $X_0=3$, what is $m_2=\E[X_t^2]$ at $t=\ln3$?`,
        sol: R`The solution of the moment equation $m_2'=-2m_2+2$, $m_2(0)=9$ is $m_2=1+8e^{-2t}$, so the answer is $1+\frac89=\frac{17}9$. The mean $1$ and the variance $1-\frac19=\frac89$ also give $1+\frac89$.` },
      { q: R`For the same OU process ($\beta=1$, $\sigma=\sqrt2$, $X_0=3$), what is $m_2'(0)$ at $t=0$?`,
        sol: R`$m_2'=\E[2Xf]+g^2=-2m_2+2$, so $-18+2=-16$. At first the pulling force is much stronger than the noise.` },
      { q: R`Consider $dX_t=f(X_t,t)\,dt+g(t)\,dW_t$ with $X_t\sim p_t$. (a) Using a test function $\varphi\in C_c^\infty(\R)$, one Euler–Maruyama step, and a Taylor expansion, show that $\frac{d}{dt}\E[\varphi(X_t)]=\E\big[\varphi'(X_t)f+\frac12\varphi''(X_t)g^2\big]$. Say which terms vanish and why. (b) Obtain the Fokker–Planck equation by integration by parts. (c) For the OU process ($f=-\beta x$, $g=\sigma$), check that $\N(0,\frac{\sigma^2}{2\beta})$ is a stationary distribution.`,
        sol: R`**(a)** With $\delta=\Delta t\,f+\sqrt{\Delta t}\,gZ$, $\varphi(X+\delta)=\varphi+\varphi'\delta+\frac12\varphi''\delta^2+O(\lvert\delta\rvert^3)$. Since $\E[Z]=0$, $\E[\delta\mid X]=\Delta t\,f$, and since $\E[Z^2]=1$, $\E[\delta^2\mid X]=g^2\Delta t+\Delta t^2f^2$. The mean of $\Delta t\,f\cdot\sqrt{\Delta t}\,gZ$ is $0$, and $(\Delta t\,f)^2$ and $\E\lvert\delta\rvert^3$ are $o(\Delta t)$, so dividing by $\Delta t$ and letting $\Delta t\to0$ gives $\E\big[\varphi'f+\frac12\varphi''g^2\big]$.
**(b)** The left side is $\int\varphi\,\partial_tp_t\,dx$. The right side is $\int\varphi'fp_t\,dx+\frac{g^2}2\int\varphi''p_t\,dx=-\int\varphi\,\partial_x(fp_t)\,dx+\frac{g^2}2\int\varphi\,\partial_x^2p_t\,dx$ (integrating by parts once and twice; the support of $\varphi$ is bounded, so the boundary terms are $0$). This holds for every $\varphi$, so $\partial_tp_t=-\partial_x(fp_t)+\frac{g^2}2\partial_x^2p_t$.
**(c)** If $p\propto e^{-\beta x^2/\sigma^2}$, then $\partial_xp=-\frac{2\beta x}{\sigma^2}p$. The right side is $\partial_x\big[\beta xp+\frac{\sigma^2}2\partial_xp\big]=\partial_x[\beta xp-\beta xp]=0$, so $\partial_tp=0$.`,
        rubric: R`- (a) The Taylor expansion and the use of $\E Z=0$, $\E Z^2=1$ — 3 points
- (a) The terms that vanish and their orders — 2 points
- (b) Integrating by parts twice, the boundary terms, and the ‘every $\varphi$’ argument — 3 points
- (c) Checking the stationary distribution — 2 points` },
      { q: R`Consider the SDE $dX_t=\sigma\,dW_t$, $X_0=0$, with $f=0$ and $g=\sigma$. (1) Find $m_2(t)$ with the moment equation. (2) Check that $p_t=\N(0,\sigma^2t)$ satisfies the Fokker–Planck equation $\partial_tp_t=\frac{\sigma^2}2\partial_x^2p_t$. (3) Describe how the peak of the density, $p_t(0)$, changes over time.`,
        sol: R`**(1)** $m_2'=\E[2X\cdot0]+\sigma^2=\sigma^2$ and $m_2(0)=0$, so $m_2=\sigma^2t$.
**(2)** For $p_t=(2\pi\sigma^2t)^{-1/2}e^{-x^2/(2\sigma^2t)}$, $\partial_tp_t=\big(-\frac1{2t}+\frac{x^2}{2\sigma^2t^2}\big)p_t$ and $\partial_x^2p_t=\big(-\frac1{\sigma^2t}+\frac{x^2}{\sigma^4t^2}\big)p_t$, so $\frac{\sigma^2}2\partial_x^2p_t=\partial_tp_t$.
**(3)** $p_t(0)=\frac1{\sqrt{2\pi\sigma^2t}}$, which falls in proportion to $t^{-1/2}$. The peak is shaved down and the mass spreads out to both sides.`,
        rubric: R`- (1) The moment equation — 3 points
- (2) The two partial derivatives and the comparison — 5 points
- (3) How the peak changes — 2 points` },
    ],
  };
})();
