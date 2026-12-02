/* 증명 — 26단원: 14주차 수요일(12/2) 판서(ε로 쓴 reverse SDE의 한 걸음, Tweedie 평균, DDPM의 한 번에 뽑기, Tweedie로 얻는 reverse 모델).
   판서에서 유도한 것은 src를 달았고, 확률 흐름 ODE의 주변 분포, Tweedie 분산(‘D.I.Y.’), 작은 노이즈의 가우시안 근사(‘나중에’),
   평균 손실을 노이즈 손실로 바꾸는 계산은 ‘판서에 없는 증명’(src 없음)입니다. */
window.EM = window.EM || { chapters: [], exams: [] };
EM.proofs = EM.proofs || [];
(function () {
  const R = String.raw;
  EM.proofs.push(
  // ───── 26
  { ch: 'ch26', id: 'epssample', title: R`학습한 $\varepsilon_\theta$로 쓴 reverse SDE와 그 한 걸음`, keys: ['reverse SDE의 ε 형태'], src: '강의 필기 · W14 수',
    tags: 'reverse SDE epsilon form noise prediction sampling Euler-Maruyama step OU drift score substitution 역방향 SDE 엡실론 노이즈 예측 샘플링 한 걸음',
    stmt: R`OU forward 과정 $dX_t=-\beta X_t\,dt+\sigma\,dW_t$에서 $s_\theta=-\varepsilon_\theta/\sigma_t$이면 reverse SDE는 $d\bar X_t=\big(\frac{\sigma^2}{\sigma_t}\varepsilon_\theta(\bar X_t,t)-\beta\bar X_t\big)dt+\sigma\,d\bar W_t$이고, 거꾸로 가는 Euler–Maruyama 걸음은
$$\bar X_{k-1}=\bar X_k-\Delta t\Big(\frac{\sigma^2}{\sigma_{t_k}}\varepsilon_\theta(\bar X_k,t_k)-\beta\bar X_k\Big)+\sigma\sqrt{\Delta t}\,Z_k$$
이다.`,
    body: R`
**대입.** 25.2절의 reverse SDE는 $d\bar X_t=(f-g^2s_\theta)dt+g\,d\bar W_t$입니다. OU에서 $f(x,t)=-\beta x$, $g=\sigma$이고 $s_\theta=-\varepsilon_\theta/\sigma_t$이므로 $-g^2s_\theta=\frac{\sigma^2}{\sigma_t}\varepsilon_\theta$입니다. 따라서 drift는 $\frac{\sigma^2}{\sigma_t}\varepsilon_\theta-\beta\bar X_t$입니다.

**거꾸로 한 걸음.** reverse SDE는 시각 $T$에서 $0$으로 갑니다. 시각 $t_k=k\Delta t$에서 $t_{k-1}$로 가면 시간이 $\Delta t$만큼 줄어드므로, drift에 $\Delta t$를 곱해 뺍니다. 노이즈는 방향이 없어 $\sigma\sqrt{\Delta t}\,Z_k$를 그대로 더합니다. drift 안의 $\sigma_t$와 $\varepsilon_\theta$는 모두 출발 시각 $t_k$의 값이라 $\sigma_{t_k}$로 씁니다.

**출발점.** $X_T$의 분포는 $\N(\gamma_TX_0,\sigma_T^2I)$를 $X_0$에 대해 섞은 것이고, $\gamma_T=e^{-\beta T}\approx0$이면 $\N(\mathbf 0,\sigma_T^2I)$입니다. 그래서 $\bar X_T\sim\N(\mathbf 0,\sigma_T^2I)$에서 시작합니다.`,
    note: R`판서는 걸음 안에 $\sigma_t$를 그대로 적었습니다. 걸음마다 바뀌는 값이므로 $\sigma_{t_k}$로 읽어야 합니다. 부호를 기억하는 법: 신경망이 ‘양의 노이즈가 들어 있다’고 하면 걸음은 그 노이즈를 걷어 내는 쪽, 곧 아래로 갑니다.` },

  { ch: 'ch26', id: 'pfode', title: '확률 흐름 ODE는 reverse SDE와 같은 주변 분포를 갖는다', keys: ['확률 흐름 ODE'],
    tags: 'probability flow ODE same marginals Fokker-Planck continuity equation deterministic sampler DDIM flow matching Laplacian identity 확률 흐름 상미분방정식 주변 분포 포커 플랑크',
    stmt: R`$dX_t=f(X_t,t)dt+g(t)dW_t$의 주변 밀도를 $p_t$라 하자. ODE $\frac{dx}{dt}=f(x,t)-\frac{g^2(t)}2\nabla\log p_t(x)$를 $X_0\sim p_0$에서 출발시키면 모든 $t$에서 그 분포가 $p_t$이다. 따라서 이 ODE를 $T$에서 $0$으로 풀면 $p_T$의 표본이 $p_0$의 표본이 된다.`,
    body: R`
**SDE의 방정식.** 24.7절의 Fokker–Planck 방정식은 $\partial_tp_t=-\nabla\cdot(fp_t)+\frac{g^2}2\Delta p_t$입니다.

**라플라시안 바꾸기.** $\nabla p=p\nabla\log p$이므로 $\Delta p=\nabla\cdot(\nabla p)=\nabla\cdot(p\nabla\log p)$입니다. 대입하면
$$\partial_tp_t=-\nabla\cdot\Big[\Big(f-\frac{g^2}2\nabla\log p_t\Big)p_t\Big]$$
입니다.

**ODE의 방정식.** 노이즈가 없는 흐름 $\frac{dx}{dt}=v(x,t)$에서 분포 $q_t$는 연속 방정식 $\partial_tq_t=-\nabla\cdot(vq_t)$를 따릅니다. 이것은 $g=0$인 Fokker–Planck 방정식입니다. $v=f-\frac{g^2}2\nabla\log p_t$로 두면 $p_t$가 이 방정식을 만족합니다.

**같은 해.** $q_0=p_0$이고 두 밀도가 같은 선형 방정식 $\partial_tq=-\nabla\cdot(vq)$를 따르므로, 해가 하나뿐이라는 조건에서 모든 $t$에 $q_t=p_t$입니다. 거꾸로 푸는 것은 같은 흐름을 반대로 따라가는 것이라 $p_T$의 표본이 $p_0$의 표본으로 옮겨집니다.

**OU의 경우.** $f=-\beta x$, $g=\sigma$, $\nabla\log p_t\approx s_\theta=-\varepsilon_\theta/\sigma_t$이면 drift는 $-\beta x+\frac{\sigma^2}{2\sigma_t}\varepsilon_\theta$입니다.`,
    note: R`판서는 ‘공부한 대로’ ODE 짝을 적고 DDIM과 flow matching으로 이어진다고만 했습니다. 경로는 SDE와 다릅니다. ODE는 출발점이 정해지면 끝점도 하나로 정해지고, 주변 분포만 같습니다. 정상 분포 $\N(0,1)$에서는 drift가 $0$이 되어 점이 움직이지 않습니다.` },

  { ch: 'ch26', id: 'tweedie', title: 'Tweedie 공식: 조건부 평균은 노이즈 낀 분포의 score로 쓴다', keys: ['Tweedie 공식'], src: '강의 필기 · W14 수',
    tags: 'Tweedie formula posterior mean denoiser score of noisy distribution Gaussian convolution Bayes empirical Bayes 트위디 공식 조건부 평균 노이즈 제거',
    stmt: R`$Y=\gamma X+\sigma Z$, $Z\sim\N(\mathbf 0,I_d)$는 $X$와 독립이고 $p_Y$는 $Y$의 밀도이다. 그러면 $\E[X\mid Y=y]=\frac1\gamma\big(y+\sigma^2\nabla_y\log p_Y(y)\big)$이다.`,
    body: R`
**주변 밀도.** 먼저 $\gamma=1$로 둡니다. $\phi_\sigma(u)=(2\pi\sigma^2)^{-d/2}e^{-\lVert u\rVert^2/(2\sigma^2)}$를 $\N(\mathbf 0,\sigma^2I)$의 밀도라 하면, $X=x$가 주어졌을 때 $Y=x+\sigma Z$이므로 $p_{Y\mid X}(y\mid x)=\phi_\sigma(y-x)$입니다. 따라서 $p_Y(y)=\int p_X(x)\phi_\sigma(y-x)\,dx$입니다.

**적분 안에서 미분.** $\nabla_y\phi_\sigma(y-x)=-\frac{y-x}{\sigma^2}\phi_\sigma(y-x)$이므로
$$\nabla_yp_Y(y)=-\frac1{\sigma^2}\Big(y\int p_X(x)\phi_\sigma(y-x)\,dx-\int x\,p_X(x)\phi_\sigma(y-x)\,dx\Big)$$
입니다. 첫 적분 (I)은 $p_Y(y)$입니다.

**둘째 적분.** $p_X(x)\phi_\sigma(y-x)=p_{X,Y}(x,y)=p_Y(y)\,p_{X\mid Y}(x\mid y)$이므로 (II)는 $p_Y(y)\int x\,p_{X\mid Y}(x\mid y)\,dx=p_Y(y)\,\E[X\mid Y=y]$입니다.

**나누기.** 양변을 $p_Y(y)$로 나누면 $\nabla_y\log p_Y(y)=\frac{\E[X\mid Y=y]-y}{\sigma^2}$, 곧 $\E[X\mid Y=y]=y+\sigma^2\nabla_y\log p_Y(y)$입니다.

**일반 γ.** $X'=\gamma X$로 두면 $Y=X'+\sigma Z$이므로 위 결과가 $\E[\gamma X\mid Y=y]=y+\sigma^2\nabla\log p_Y(y)$를 줍니다. 조건부 평균은 선형이라 $\gamma$로 나누면 됩니다.`,
    note: R`판서의 정규화 상수 $(2\pi\sigma)^{d/2}$는 $(2\pi\sigma^2)^{d/2}$의 실수입니다. 상수는 마지막에 $p_Y$로 나눌 때 사라지므로 결과에는 영향이 없습니다. 공식의 뜻: 노이즈 제거에는 노이즈 낀 분포의 score만 있으면 되고, 그 score는 25.3절의 DSM으로 배울 수 있습니다.` },

  { ch: 'ch26', id: 'tweedievar', title: 'Tweedie 분산 공식', keys: ['Tweedie 공식'],
    tags: 'Tweedie variance posterior covariance Hessian of log density second derivative D.I.Y. 트위디 분산 조건부 공분산 헤시안',
    stmt: R`같은 가정에서 $\Var[X\mid Y=y]=\frac{\sigma^2}{\gamma^2}\big(I+\sigma^2\nabla_y^2\log p_Y(y)\big)$이다.`,
    body: R`
**둘째 미분.** $\gamma=1$에서 시작합니다. $\nabla_y\phi_\sigma(y-x)=-\frac{y-x}{\sigma^2}\phi_\sigma(y-x)$를 한 번 더 미분하면 곱의 미분으로
$$\nabla_y^2\phi_\sigma(y-x)=\Big(\frac{(y-x)(y-x)^T}{\sigma^4}-\frac{I}{\sigma^2}\Big)\phi_\sigma(y-x)$$
입니다.

**사후 기댓값으로.** $p_X(x)$를 곱해 적분하고 $p_Y(y)$로 나누면, 평균 증명과 같은 이유로 $\frac{\nabla^2p_Y}{p_Y}=\frac{\E[(X-y)(X-y)^T\mid Y=y]}{\sigma^4}-\frac{I}{\sigma^2}$입니다.

**로그로.** $\nabla^2\log p=\frac{\nabla^2p}{p}-\frac{\nabla p}{p}\frac{\nabla p^T}{p}$이고, 평균 공식에서 $\frac{\nabla p_Y}{p_Y}=\frac{\E[X-y\mid Y=y]}{\sigma^2}$입니다. 두 식을 빼면 $\frac1{\sigma^4}\big(\E[(X-y)(X-y)^T\mid y]-\E[X-y\mid y]\E[X-y\mid y]^T\big)=\frac{\Cov[X\mid Y=y]}{\sigma^4}$가 남습니다. 상수 $y$만큼 옮겨도 공분산은 같기 때문입니다. 따라서 $\nabla^2\log p_Y=\frac{\Var[X\mid y]}{\sigma^4}-\frac{I}{\sigma^2}$, 곧 $\Var[X\mid Y=y]=\sigma^2(I+\sigma^2\nabla^2\log p_Y)$입니다.

**일반 γ.** $X'=\gamma X$에 적용하면 $\Var[\gamma X\mid Y]=\sigma^2(I+\sigma^2\nabla^2\log p_Y)$이고, $\Var[\gamma X\mid Y]=\gamma^2\Var[X\mid Y]$이므로 $\gamma^2$으로 나눕니다.

**확인.** $X\sim\N(0,a)$, $d=1$이면 $\nabla^2\log p_Y=-\frac1{a+\sigma^2}$이고 $\Var=\sigma^2\big(1-\frac{\sigma^2}{a+\sigma^2}\big)=\frac{a\sigma^2}{a+\sigma^2}$로 가우시안 사후 분산과 같습니다.`,
    note: R`판서는 이 공식을 ‘D.I.Y.’로 남겼습니다. 곡률 $\nabla^2\log p_Y$가 음수로 클수록(분포가 뾰족할수록) 사후 분산이 작아집니다. $\pm2$ 두 점 데이터와 $\sigma=1$에서는 $\Var[X\mid y]=4\sech^2(2y)$로, $y=0$ 근처에서 가장 큽니다.` },

  { ch: 'ch26', id: 'abar', title: R`DDPM의 $t$걸음은 $\sqrt{\bar\alpha_t}X_0$에 가우시안 노이즈 하나를 더한 것이다`, keys: ['DDPM의 한 번에 뽑기'], src: '강의 필기 · W14 수',
    tags: 'DDPM forward process closed form alpha bar cumulative product sum of independent Gaussians induction variance preserving 확산 forward 닫힌 식 알파 바 누적곱 독립 가우시안 합 귀납',
    stmt: R`$X_t=\sqrt{\alpha_t}X_{t-1}+\sqrt{1-\alpha_t}\,Z_t$이고 $Z_t\sim\N(\mathbf 0,I)$가 $X_0,Z_1,\dots,Z_{t-1}$과 독립이면 $X_t=\sqrt{\bar\alpha_t}X_0+\sqrt{1-\bar\alpha_t}\,\varepsilon$, $\varepsilon\sim\N(\mathbf 0,I)$는 $X_0$과 독립이다.`,
    body: R`
**두 걸음.** $X_{t-1}=\sqrt{\alpha_{t-1}}X_{t-2}+\sqrt{1-\alpha_{t-1}}Z_{t-1}$을 대입하면 $X_t=\sqrt{\alpha_t\alpha_{t-1}}X_{t-2}+\sqrt{\alpha_t(1-\alpha_{t-1})}Z_{t-1}+\sqrt{1-\alpha_t}Z_t$입니다.

**독립 가우시안의 합.** $U_1\sim\N(\mathbf 0,s_1^2I)$와 $U_2\sim\N(\mathbf 0,s_2^2I)$가 독립이면 $U_1+U_2\sim\N(\mathbf 0,(s_1^2+s_2^2)I)$입니다. 여기서 $s_1^2+s_2^2=\alpha_t-\alpha_t\alpha_{t-1}+1-\alpha_t=1-\alpha_t\alpha_{t-1}$이므로 $X_t=\sqrt{\alpha_t\alpha_{t-1}}X_{t-2}+\sqrt{1-\alpha_t\alpha_{t-1}}\,\bar Z$입니다.

**귀납.** $t=1$은 정의 그대로입니다. $X_{t-1}=\sqrt{\bar\alpha_{t-1}}X_0+\sqrt{1-\bar\alpha_{t-1}}\,\varepsilon'$이고 $\varepsilon'$이 $Z_1,\dots,Z_{t-1}$의 함수라 하면
$$X_t=\sqrt{\bar\alpha_t}X_0+\sqrt{\alpha_t(1-\bar\alpha_{t-1})}\,\varepsilon'+\sqrt{1-\alpha_t}\,Z_t$$
입니다. $Z_t$는 $\varepsilon'$, $X_0$과 독립이므로 두 노이즈의 합은 분산 $\alpha_t-\bar\alpha_t+1-\alpha_t=1-\bar\alpha_t$의 가우시안입니다.

**조건부 분포.** $X_0$을 고정하면 $X_t\mid X_0\sim\N\big(\sqrt{\bar\alpha_t}X_0,(1-\bar\alpha_t)I\big)=q(X_t\mid X_0)$입니다.`,
    note: R`판서의 ‘Tip’에는 독립이라는 조건이 빠져 있습니다. 독립이 아니면 분산이 더해지지 않습니다($U_2=-U_1$이면 합은 $0$). 판서는 두 걸음 뒤 ‘계속하면’으로 끝냈고, 위의 귀납이 그 부분입니다. 25.4절의 기호로는 $\gamma_t=\sqrt{\bar\alpha_t}$, $\sigma_t=\sqrt{1-\bar\alpha_t}$입니다.` },

  { ch: 'ch26', id: 'postgauss', title: '작은 노이즈에서 사후분포는 가우시안에 가깝다', keys: ['작은 노이즈의 사후분포'],
    tags: 'small noise posterior Gaussian approximation Laplace linearization log prior completing the square Tweedie mean 작은 노이즈 사후분포 가우시안 근사 선형화 제곱 완성',
    stmt: R`$Y=\gamma X+\sigma Z$이고 $\log p_X$가 매끄러우면, $\sigma\to0$에서 $p_{X\mid Y}(\cdot\mid y)$는 $\N\big(\frac1\gamma(y+\sigma^2\nabla\log p_Y(y)),\frac{\sigma^2}{\gamma^2}I\big)$에 가깝다. 공분산의 상대 오차는 $O(\sigma^2)$이다.`,
    body: R`
**베이즈 규칙.** $p(x\mid y)\propto p_X(x)\exp\big(-\frac{\lVert y-\gamma x\rVert^2}{2\sigma^2}\big)=p_X(x)\exp\big(-\frac{\gamma^2}{2\sigma^2}\lVert x-x^*\rVert^2\big)$, $x^*=y/\gamma$입니다. 가능도 인자는 폭이 $\sigma/\gamma$인 좁은 가우시안입니다.

**사전분포를 일차로.** 그 좁은 구간에서 $\log p_X(x)\approx\log p_X(x^*)+g^T(x-x^*)$, $g=\nabla\log p_X(x^*)$입니다. 버린 이차항은 $\frac12(x-x^*)^TH(x-x^*)$ 꼴이고, $\lVert x-x^*\rVert\sim\sigma/\gamma$이므로 크기가 $O(\sigma^2/\gamma^2)$입니다.

**제곱 완성.** 지수는 $-\frac{\gamma^2}{2\sigma^2}\lVert x-x^*\rVert^2+g^T(x-x^*)=-\frac{\gamma^2}{2\sigma^2}\Big\lVert x-x^*-\frac{\sigma^2}{\gamma^2}g\Big\rVert^2+(\text{상수})$입니다. 따라서 사후분포는 근사적으로 평균 $x^*+\frac{\sigma^2}{\gamma^2}g$, 공분산 $\frac{\sigma^2}{\gamma^2}I$의 가우시안입니다.

**평균은 Tweedie로.** 위 평균도 $O(\sigma^4)$까지 맞지만, 정확한 사후평균은 Tweedie 공식 $\frac1\gamma(y+\sigma^2\nabla\log p_Y(y))$입니다. 그래서 근사 가우시안의 평균 자리에는 이 정확한 값을 씁니다. 공분산은 Tweedie 분산 $\frac{\sigma^2}{\gamma^2}(I+\sigma^2\nabla^2\log p_Y)$에서 $O(\sigma^2)$ 상대 항을 버린 것과 같습니다.

**가우시안 예.** $X\sim\N(0,a)$이면 정확한 사후 분산은 $\frac{a\sigma^2}{\gamma^2a+\sigma^2}$이고 $\frac{\sigma^2}{\gamma^2}$과의 비는 $\frac{\gamma^2a}{\gamma^2a+\sigma^2}=1-\frac{\sigma^2}{\gamma^2a}+O(\sigma^4)$입니다.`,
    note: R`판서는 ‘(pf) Later’로 남겼습니다. 위 계산은 엄밀한 증명이 아니라 근사의 이유입니다. $p_X$가 여러 봉우리를 갖거나 점 질량이면(예: $\pm2$ 두 점), $\sigma$가 봉우리 사이 거리보다 충분히 작아야 근사가 맞습니다. 6쪽 판서는 공분산을 $\sigma^2I$로 다시 적었지만 4쪽의 $\frac{\sigma^2}{\gamma^2}I$가 맞습니다.` },

  { ch: 'ch26', id: 'revkernel', title: R`DDPM의 reverse 모델 $\N(\mu(x_t,t),\beta_tI)$`, keys: ['DDPM의 reverse 모델'], src: '강의 필기 · W14 수',
    tags: 'DDPM reverse kernel posterior mean Tweedie small beta Gaussian reverse transition mu x_t t stationary check 역방향 모델 평균 작은 베타',
    stmt: R`$\beta_t$가 작으면 $p(X_{t-1}\mid X_t=x_t)\approx\N\big(\mu(x_t,t),\beta_tI\big)$, $\mu(x_t,t)=\frac1{\sqrt{1-\beta_t}}\big(x_t+\beta_t\nabla\log p_t(x_t)\big)$이다. 평균은 정확하다.`,
    body: R`
**모양 맞추기.** forward 한 걸음은 $X_t=\sqrt{1-\beta_t}\,X_{t-1}+\sqrt{\beta_t}\,Z_t$이고 $Z_t$는 $X_{t-1}$과 독립입니다. 이것은 Tweedie의 $Y=\gamma X+\sigma Z$에서 $X\to X_{t-1}$, $Y\to X_t$, $\gamma=\sqrt{1-\beta_t}$, $\sigma^2=\beta_t$인 경우이고, $p_Y$는 $X_t$의 주변 밀도 $p_t$입니다.

**평균.** Tweedie 공식으로 $\E[X_{t-1}\mid X_t=x_t]=\frac1{\sqrt{1-\beta_t}}\big(x_t+\beta_t\nabla\log p_t(x_t)\big)=\mu(x_t,t)$입니다. 근사가 아닙니다.

**공분산.** 작은 노이즈 근사에서 공분산은 $\frac{\sigma^2}{\gamma^2}I=\frac{\beta_t}{1-\beta_t}I=(\beta_t+\beta_t^2+\dots)I$입니다. $\beta_t$가 작으면 1차까지 $\beta_tI$입니다.

**정상 분포에서 확인.** $p_0=\N(0,1)$이면 모든 $p_t=\N(0,1)$이고 $(X_{t-1},X_t)$는 분산 $1$, 공분산 $\sqrt{\alpha_t}$인 가우시안입니다. 그래서 $X_{t-1}\mid X_t=x_t\sim\N(\sqrt{\alpha_t}x_t,1-\alpha_t)=\N(\sqrt{\alpha_t}x_t,\beta_t)$이고, 공식도 $\frac{x_t-\beta_tx_t}{\sqrt{\alpha_t}}=\sqrt{\alpha_t}x_t$와 분산 $\beta_t$를 줍니다.`,
    note: R`판서의 주장 줄에는 $\mu(x_\cdot,t)$처럼 첫 인자가 흐리게 적혀 있었지만 $X_t$의 함수, 곧 $\mu(x_t,t)$입니다. 학습에서는 모르는 $\nabla\log p_t$를 $s_\theta$로 바꾼 $\mu_\theta$를 씁니다. $\beta_t$가 크면 사후분포가 가우시안에서 멀어지므로 DDPM은 $\beta_t\le0.02$ 정도의 작은 값과 많은 걸음($T=1000$)을 씁니다.` },

  { ch: 'ch26', id: 'ddpmloss', title: '평균을 맞추는 손실은 노이즈 예측 손실이다', keys: ['DDPM 학습', 'DDPM 샘플링'],
    tags: 'DDPM loss mean matching noise prediction denoising score matching lambda tilde weight simple loss sampler algorithm 손실 평균 맞추기 노이즈 예측 가중치 샘플링',
    stmt: R`$\mu_\theta(x_t,t)=\frac1{\sqrt{\alpha_t}}\big(x_t+\beta_ts_\theta(x_t,t)\big)$, $s_\theta=-\varepsilon_\theta/\sqrt{1-\bar\alpha_t}$이면 $\sum_t\lambda_t\E\lVert\mu-\mu_\theta\rVert^2$는 상수 차이를 빼고 $\sum_t\tilde\lambda_t\E\lVert\varepsilon_\theta(\sqrt{\bar\alpha_t}X_0+\sqrt{1-\bar\alpha_t}\varepsilon,t)-\varepsilon\rVert^2$, $\tilde\lambda_t=\lambda_t\frac{\beta_t^2}{\alpha_t(1-\bar\alpha_t)}$이다. 이때 $\mu_\theta=\frac1{\sqrt{\alpha_t}}\big(x_t-\frac{\beta_t}{\sqrt{1-\bar\alpha_t}}\varepsilon_\theta\big)$이다.`,
    body: R`
**평균의 차이.** $x_t$ 항은 지워지고 $\mu-\mu_\theta=\frac{\beta_t}{\sqrt{\alpha_t}}\big(\nabla\log p_t(x_t)-s_\theta(x_t,t)\big)$이므로 $\lVert\mu-\mu_\theta\rVert^2=\frac{\beta_t^2}{\alpha_t}\lVert s_\theta-\nabla\log p_t\rVert^2$입니다.

**모르는 score 바꾸기.** $\nabla\log p_t$는 모릅니다. 25.3절의 denoising score matching에 따라 $\E_{X_t}\lVert s_\theta-\nabla\log p_t\rVert^2=\E_{X_0}\E_{X_t\mid X_0}\lVert s_\theta-\nabla\log q(X_t\mid X_0)\rVert^2+C_t$이고 $C_t$는 $\theta$와 무관합니다.

**노이즈로.** $q(X_t\mid X_0)=\N(\sqrt{\bar\alpha_t}X_0,(1-\bar\alpha_t)I)$의 score는 $-\frac{X_t-\sqrt{\bar\alpha_t}X_0}{1-\bar\alpha_t}=-\frac{\varepsilon}{\sqrt{1-\bar\alpha_t}}$입니다. $s_\theta=-\varepsilon_\theta/\sqrt{1-\bar\alpha_t}$를 넣으면 $\lVert s_\theta-\nabla\log q\rVert^2=\frac{\lVert\varepsilon_\theta-\varepsilon\rVert^2}{1-\bar\alpha_t}$입니다. 세 인자를 곱하면 $\tilde\lambda_t=\lambda_t\frac{\beta_t^2}{\alpha_t(1-\bar\alpha_t)}$입니다.

**학습 루프.** $\sum_{t=1}^T$는 $t$를 $\{1,\dots,T\}$에서 균등하게 뽑은 기댓값의 $T$배이므로, $(X_0,t,\varepsilon)$ 한 번 뽑기로 $\tilde\lambda_t\nabla_\theta\lVert\varepsilon_\theta-\varepsilon\rVert^2$를 계산해 경사 하강을 합니다.

**샘플링 식.** $\mu_\theta$에 $s_\theta=-\varepsilon_\theta/\sqrt{1-\bar\alpha_t}$를 넣으면 $\mu_\theta=\frac1{\sqrt{\alpha_t}}\big(x_t-\frac{\beta_t}{\sqrt{1-\bar\alpha_t}}\varepsilon_\theta\big)$이고, reverse 모델에서 뽑으면 $X_{t-1}=\mu_\theta(X_t,t)+\sqrt{\beta_t}\,Z_t$입니다.`,
    note: R`판서는 $\lambda_t$로 쓴 평균 손실에서 곧바로 $\tilde\lambda_t\lVert\varepsilon_\theta-\varepsilon\rVert^2$의 구현으로 넘어가 $\tilde\lambda_t$를 정의하지 않았습니다. 위 식은 그 사이를 채운 내 계산입니다. DDPM 논문(Ho 외, 2020)의 ‘simple’ 손실은 $\tilde\lambda_t=1$이고, 샘플링 식은 논문의 Algorithm 2와 같습니다(마지막 걸음 $t=1$에서는 노이즈를 넣지 않음).` },
  );
})();
