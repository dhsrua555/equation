/* 증명 — 24단원: 12주차 대체 영상 1·2(흐름, 브라운 운동, Itô 적분, OU 과정), 13주차 월요일 판서(Fokker–Planck, OU 과정의 조건부 분포).
   판서에서 유도한 것은 src를 달았고, Euler·Heun의 오차 차수, 브라운 운동의 공분산과 이차 변동, Itô 적분의 두 성질, Euler–Maruyama로 본 OU 분산,
   OU의 정상 분포와 모멘트 방정식은 ‘판서에 없는 증명’(src 없음)입니다. */
window.EM = window.EM || { chapters: [], exams: [] };
EM.proofs = EM.proofs || [];
(function () {
  const R = String.raw;
  EM.proofs.push(
  // ───── 24
  { ch: 'ch24', id: 'flowexp', title: R`벡터장 $-\theta x$의 흐름은 $e^{-\theta t}x_0$뿐이다`, keys: ['ODE와 흐름'], src: '강의 필기 · W12 월',
    tags: 'flow vector field ODE linear exponential decay uniqueness contraction 흐름 벡터장 상미분방정식 지수 감소 유일성 수축',
    stmt: R`$\theta>0$이고 $u_t(x)=-\theta x$ ($x\in\R^d$)이면 $\psi_t(x_0)=e^{-\theta t}x_0$는 흐름이고, ODE $\frac{d}{dt}X_t=-\theta X_t$, $X_0=x_0$의 해는 이것뿐이다. 또 $\lVert\psi_t(x)-\psi_t(y)\rVert=e^{-\theta t}\lVert x-y\rVert$이다.`,
    body: R`
**흐름의 확인.** $\psi_0(x_0)=e^0x_0=x_0$이므로 초기 조건이 맞습니다. 미분하면 $\frac{d}{dt}\psi_t(x_0)=-\theta e^{-\theta t}x_0=-\theta\,\psi_t(x_0)=u_t(\psi_t(x_0))$이므로 흐름의 ODE도 맞습니다.

**유일성.** $X_t$가 해라고 하고 $Z_t=e^{\theta t}X_t$를 미분하면
$$\frac{d}{dt}Z_t=\theta e^{\theta t}X_t+e^{\theta t}\frac{d}{dt}X_t=\theta e^{\theta t}X_t-\theta e^{\theta t}X_t=\mathbf 0$$
입니다. 그래서 $Z_t$는 상수 $Z_0=x_0$이고 $X_t=e^{-\theta t}x_0$입니다. 다른 해는 없습니다.

**거리의 수축.** $\psi_t$는 선형 사상 $x\mapsto e^{-\theta t}x$이므로 $\psi_t(x)-\psi_t(y)=e^{-\theta t}(x-y)$이고 양변의 노름을 잡으면 됩니다. 모든 점 사이의 거리가 같은 비율 $e^{-\theta t}$로 줄어듭니다.`,
    note: R`곱하는 인자 $e^{\theta t}$는 24.6절에서 OU 과정의 해를 구할 때도 같은 역할을 합니다. 노이즈 항이 붙으면 $d(e^{\beta t}X_t)=\sigma e^{\beta t}dW_t$가 되어 상수 대신 Itô 적분이 남습니다.` },
  { ch: 'ch24', id: 'eulerheun', title: 'Euler 방법은 1차, Heun 방법은 2차 방법이다', keys: ['Euler 방법과 Heun 방법'],
    tags: 'Euler method Heun method local truncation error global error order Taylor expansion Lipschitz trapezoid 오일러 방법 호인 방법 국소 오차 전역 오차 차수 테일러 전개 립시츠 사다리꼴',
    stmt: R`$u_t(x)$가 매끄럽고 $x$에 대해 립시츠 상수 $L$을 가진다고 하자(1차원). 참 해에서 출발한 한 걸음의 오차는 Euler 방법이 $O(h^2)$, Heun 방법이 $O(h^3)$이고, 시각 $1$까지 $1/h$걸음을 간 전체 오차는 각각 $O(h)$, $O(h^2)$이다.`,
    body: R`
**참 해의 전개.** $\frac{d}{dt}X_t=u_t(X_t)$를 한 번 더 미분하면 연쇄 법칙으로 $\frac{d^2}{dt^2}X_t=\partial_tu+u\,\partial_xu$입니다(모두 $(X_t,t)$에서). 테일러 전개로
$$X_{t+h}=X_t+h\,u+\frac{h^2}2\big(\partial_tu+u\,\partial_xu\big)+O(h^3)$$
입니다.

**Euler의 한 걸음.** Euler는 $X_t+h\,u$이므로 참값과의 차이는 $\frac{h^2}2(\partial_tu+u\,\partial_xu)+O(h^3)=O(h^2)$입니다.

**Heun의 한 걸음.** 예측점 $X'=X_t+h\,u$에서 화살표를 전개하면 $u_{t+h}(X')=u+h\,\partial_tu+h\,u\,\partial_xu+O(h^2)$입니다. 그러면
$$X_t+\frac h2\big(u+u_{t+h}(X')\big)=X_t+h\,u+\frac{h^2}2\big(\partial_tu+u\,\partial_xu\big)+O(h^3)$$
로 참 해의 전개와 $h^2$ 항까지 같아 차이가 $O(h^3)$입니다.

**전체 오차.** 한 걸음 사상을 $\Phi$라 하면 $\lvert\Phi(x)-\Phi(y)\rvert\le(1+Kh)\lvert x-y\rvert$인 상수 $K$가 있습니다(Euler는 $K=L$). $e_k$를 $k$번째 오차, 한 걸음의 오차를 $Ch^{p+1}$이라 하면 $e_{k+1}\le(1+Kh)e_k+Ch^{p+1}$이고, $e_0=0$에서 시작해 풀면
$$e_n\le Ch^{p+1}\sum_{j<n}(1+Kh)^j\le Ch^{p+1}\cdot\frac{e^{Knh}-1}{Kh}=\frac{C(e^K-1)}K\,h^p\qquad(nh=1)$$
입니다. Euler는 $p=1$, Heun은 $p=2$이므로 전체 오차는 $O(h)$와 $O(h^2)$입니다.`,
    note: R`24.2절 예제 3에서 간격을 반으로 줄였을 때 오차가 Euler는 약 $2.3$배, Heun은 약 $4.9$배 줄었습니다. $h$가 아직 커서 $2$와 $4$에서 조금 벗어나 있지만 차수가 그대로 보입니다. 판서는 오차 차수를 말하지 않았습니다.` },
  { ch: 'ch24', id: 'bmscale', title: '브라운 운동의 공분산과 이차 변동', keys: ['브라운 운동'],
    tags: 'Brownian motion Wiener process covariance min quadratic variation sqrt h scaling independent increments 브라운 운동 위너 과정 공분산 이차 변동 독립 증분',
    stmt: R`1차원 브라운 운동에서 $\Cov(W_s,W_t)=\min(s,t)$이다. $[0,t]$를 간격 $h=t/n$으로 나눈 증분 $\Delta W_k$에 대해 $Q_n=\sum_k(\Delta W_k)^2$은 $\E[Q_n]=t$, $\Var(Q_n)=\frac{2t^2}n$을 만족해 $t$로 모인다. 반면 $\sum_k\lvert\Delta W_k\rvert$의 평균은 $\sqrt{2tn/\pi}$로 무한대로 간다.`,
    body: R`
**공분산.** $s\le t$라 하고 $W_t=W_s+(W_t-W_s)$로 씁니다. 둘째 항은 $[s,t]$의 증분이라 $[0,s]$의 증분 $W_s=W_s-W_0$와 독립이고 평균이 $0$입니다. 그래서 $\Cov(W_s,W_t)=\Var(W_s)+\Cov(W_s,W_t-W_s)=s+0=\min(s,t)$입니다.

**이차 변동.** $\Delta W_k=\sqrt h\,Z_k$, $Z_k\sim\N(0,1)$ 독립이므로 $\E[(\Delta W_k)^2]=h$이고 $\E[Q_n]=nh=t$입니다. $\E Z^4=3$이므로 $\Var\big((\Delta W_k)^2\big)=h^2(3-1)=2h^2$이고, 독립이라 분산이 더해져 $\Var(Q_n)=2nh^2=\frac{2t^2}n$입니다. 평균은 그대로이고 분산이 $0$으로 가므로 $\E[(Q_n-t)^2]\to0$입니다.

**경로의 길이.** $\E\lvert Z\rvert=\sqrt{2/\pi}$이므로 $\E\sum_k\lvert\Delta W_k\rvert=n\sqrt h\sqrt{2/\pi}=\sqrt{2tn/\pi}$이고 $n\to\infty$에서 발산합니다. 걸음 하나는 $\sqrt h$ 크기로 작아지지만 개수가 $1/h$로 늘어 길이의 합은 터지고, 제곱의 합만 유한한 값 $t$로 남습니다.`,
    note: R`이 계산이 24.3절의 ‘$(dW)^2$을 $dt$로 바꿔 쓴다’는 규칙과 24.7절 Fokker–Planck 방정식의 이계도함수 항의 근거입니다. 보통의 매끄러운 곡선이라면 $\sum(\Delta x)^2\le\max\lvert\Delta x\rvert\sum\lvert\Delta x\rvert\to0$이라 이차 변동이 $0$입니다.` },
  { ch: 'ch24', id: 'itoiso', title: R`Itô 적분의 평균은 $0$이고 Itô 등거리가 성립한다`, keys: ['Itô 적분의 두 성질'],
    tags: 'Ito integral isometry zero mean left endpoint Riemann sum adapted independent increments 이토 적분 등거리 평균 왼쪽 끝 리만 합',
    stmt: R`$H_s$가 시각 $s$까지의 정보로 정해지고 $\int_0^t\E[H_s^2]\,ds<\infty$이면 $\E\big[\int_0^tH_s\,dW_s\big]=0$이고 $\E\big[(\int_0^tH_s\,dW_s)^2\big]=\int_0^t\E[H_s^2]\,ds$이다.`,
    body: R`
**리만 합.** $t_k=k\Delta t$, $H_k=H_{t_k}$, $\Delta W_k=W_{t_{k+1}}-W_{t_k}$로 두고 $I_n=\sum_kH_k\Delta W_k$를 봅니다. Itô 적분은 $\Delta t\to0$에서 $I_n$의 극한이고, 두 성질을 $I_n$에서 보이면 극한에서도 성립합니다. 핵심은 $H_k$가 $t_k$까지의 정보로 정해지므로 그 뒤의 증분 $\Delta W_k$와 독립이라는 점입니다.

**평균.** 독립이므로 $\E[H_k\Delta W_k]=\E[H_k]\,\E[\Delta W_k]=0$이고, 더해도 $\E[I_n]=0$입니다.

**교차항.** 제곱을 펴면 $\E[I_n^2]=\sum_k\E[H_k^2(\Delta W_k)^2]+2\sum_{j<k}\E[H_jH_k\Delta W_j\Delta W_k]$입니다. $j<k$이면 $H_j$, $H_k$, $\Delta W_j$가 모두 $t_k$까지의 정보로 정해지므로 $\Delta W_k$와 독립이고, $\E[H_jH_k\Delta W_j\Delta W_k]=\E[H_jH_k\Delta W_j]\,\E[\Delta W_k]=0$입니다.

**대각항과 극한.** 같은 이유로 $\E[H_k^2(\Delta W_k)^2]=\E[H_k^2]\,\E[(\Delta W_k)^2]=\E[H_k^2]\,\Delta t$입니다. 그래서 $\E[I_n^2]=\sum_k\E[H_k^2]\Delta t$이고, 이것은 $\int_0^t\E[H_s^2]\,ds$의 리만 합이라 $\Delta t\to0$에서 그 적분으로 갑니다.`,
    note: R`오른쪽 끝 $H_{t_{k+1}}$을 쓰면 $H$와 $\Delta W_k$가 독립이 아니어서 두 성질이 모두 깨집니다. $H=W$일 때 오른쪽 끝의 합은 평균이 $t$로 가는 것을 24.4절 예제 6에서 보았습니다.` },
  { ch: 'ch24', id: 'ouvar', title: 'OU 과정의 조건부 분포', keys: ['OU 과정의 조건부 분포'], src: '강의 필기 · W13 월',
    tags: 'Ornstein-Uhlenbeck OU process conditional distribution mean variance Ito isometry stationary Gaussian 오른슈타인 울렌벡 조건부 분포 평균 분산 이토 등거리 정상 분포 가우시안',
    stmt: R`$dX_t=-\beta X_t\,dt+\sigma\,dW_t$ ($\beta>0$)의 해 $X_t=e^{-\beta t}X_0+\sigma e^{-\beta t}\int_0^te^{\beta s}\,dW_s$에 대해 $X_t\mid X_0\sim\N\big(e^{-\beta t}X_0,\frac{\sigma^2}{2\beta}(1-e^{-2\beta t})\big)$이고, $t\to\infty$이면 $\N(0,\frac{\sigma^2}{2\beta})$로 간다.`,
    body: R`
**해의 식.** 판서는 해를 증명 없이 썼습니다. 결정적인 인자 $e^{\beta t}$를 곱하면 $d(e^{\beta t}X_t)=\beta e^{\beta t}X_t\,dt+e^{\beta t}dX_t=\sigma e^{\beta t}\,dW_t$이고(곱하는 인자가 결정적이라 Itô 보정 항이 생기지 않습니다), $0$에서 $t$까지 적분하면 위의 식이 나옵니다.

**평균.** $X_0$를 고정하면 첫 항은 상수이고, Itô 적분 $M_t=\int_0^te^{\beta s}\,dW_s$의 평균은 $0$이므로 $\E[X_t\mid X_0]=e^{-\beta t}X_0$입니다.

**분산.** 상수는 분산에 기여하지 않으므로 $\Var(X_t\mid X_0)=\sigma^2e^{-2\beta t}\,\E[M_t^2]$이고, Itô 등거리로
$$\E[M_t^2]=\int_0^te^{2\beta s}\,ds=\frac{e^{2\beta t}-1}{2\beta}$$
입니다. 곱하면 $\frac{\sigma^2}{2\beta}(1-e^{-2\beta t})$입니다.

**가우시안과 극한.** $M_t$는 가우시안 증분 $\Delta W_k$의 결정적 계수 선형 결합의 극한이므로 가우시안입니다. 그래서 $X_t\mid X_0$는 위의 평균과 분산을 갖는 가우시안입니다. $t\to\infty$이면 $e^{-\beta t}\to0$, $e^{-2\beta t}\to0$이라 출발점과 상관없이 $\N(0,\frac{\sigma^2}{2\beta})$로 갑니다.`,
    note: R`12주차 영상 판서는 극한을 $\N(0,\sigma^2)$로 적었는데 $\beta=\frac12$일 때만 맞고, 11/23 판서에서 $\frac{\sigma^2}{2\beta}$로 바로잡았습니다. $d$차원에서는 좌표마다 같은 계산이라 공분산이 $\sigma_t^2I$입니다.` },
  { ch: 'ch24', id: 'ouem', title: 'Euler–Maruyama 점화식으로 OU 분산을 얻는다', keys: ['OU 과정의 조건부 분포'],
    tags: 'Euler-Maruyama recursion OU variance fixed point discretization bias limit 오일러 마루야마 점화식 OU 분산 고정점 이산화 치우침 극한',
    stmt: R`$X_{k+1}=(1-\beta h)X_k+\sigma\sqrt h\,\epsilon_k$, $X_0=x_0$이면 $\E[X_k]=(1-\beta h)^kx_0$, $\Var(X_k)=v^*\big(1-(1-\beta h)^{2k}\big)$, $v^*=\frac{\sigma^2}{2\beta-\beta^2h}$이다. $k=t/h$로 두고 $h\to0$이면 OU 과정의 조건부 평균 $e^{-\beta t}x_0$와 분산 $\frac{\sigma^2}{2\beta}(1-e^{-2\beta t})$이 나온다.`,
    body: R`
**평균.** $\epsilon_k$의 평균이 $0$이므로 $\E[X_{k+1}]=(1-\beta h)\E[X_k]$이고 $\E[X_k]=(1-\beta h)^kx_0$입니다.

**분산 점화식.** $\epsilon_k$는 $X_k$와 독립이므로 $v_{k+1}=(1-\beta h)^2v_k+\sigma^2h$, $v_0=0$입니다. 고정점 $v^*$는 $v^*=(1-\beta h)^2v^*+\sigma^2h$에서
$$v^*=\frac{\sigma^2h}{1-(1-\beta h)^2}=\frac{\sigma^2h}{2\beta h-\beta^2h^2}=\frac{\sigma^2}{2\beta-\beta^2h}$$
입니다. 점화식에서 고정점을 빼면 $v_{k+1}-v^*=(1-\beta h)^2(v_k-v^*)$이므로 $v_k=v^*\big(1-(1-\beta h)^{2k}\big)$입니다.

**극한.** $k=t/h$이면 $(1-\beta h)^{t/h}\to e^{-\beta t}$이고 $(1-\beta h)^{2t/h}\to e^{-2\beta t}$, $v^*\to\frac{\sigma^2}{2\beta}$입니다. 평균은 $e^{-\beta t}x_0$, 분산은 $\frac{\sigma^2}{2\beta}(1-e^{-2\beta t})$로 Itô 계산과 같습니다. 가우시안 잡음의 선형 결합이므로 분포도 가우시안입니다.`,
    note: R`$h$가 유한하면 정상 분산이 $\frac{\sigma^2}{2\beta-\beta^2h}$로 참값보다 큽니다. $\beta=2$, $\sigma=1$에서 $h=0.1$이면 $0.278$, $h=0.01$이면 $0.253$으로, 치우침이 대략 $h$에 비례해 줄어듭니다. $\beta h\ge2$이면 $\lvert1-\beta h\rvert\ge1$이라 점화식이 아예 발산합니다.` },
  { ch: 'ch24', id: 'fp', title: 'Fokker–Planck 방정식', keys: ['Fokker–Planck 방정식'], src: '강의 필기 · W13 월',
    tags: 'Fokker-Planck equation Kolmogorov forward test function Taylor expansion integration by parts drift diffusion density evolution 포커 플랑크 방정식 시험 함수 테일러 전개 부분적분 표류 확산 밀도',
    stmt: R`$dX_t=f(X_t,t)\,dt+g(t)\,dW_t$ (1차원)이고 $X_t\sim p_t$이면 $\partial_tp_t=-\partial_x(fp_t)+\frac{g^2}2\partial_x^2p_t$이다.`,
    body: R`
**시험 함수.** 매끄럽고 지지집합이 유계인 $\varphi\in C_c^\infty(\R)$를 잡습니다. $\E[\varphi(X_t)]=\int\varphi\,p_t\,dx$이므로 $\frac{d}{dt}\E[\varphi(X_t)]=\int\varphi\,\partial_tp_t\,dx$입니다. 왼쪽을 차분 $\frac1{\Delta t}\big(\E[\varphi(X_{t+\Delta t})]-\E[\varphi(X_t)]\big)$으로 쓰고 Euler–Maruyama 한 걸음 $X_{t+\Delta t}=X+\delta$, $\delta=\Delta t\,f+\sqrt{\Delta t}\,gZ$ ($X\sim p_t$, $Z\sim\N(0,1)$ 독립)를 넣습니다.

**테일러 전개.** $\varphi(X+\delta)=\varphi(X)+\varphi'(X)\,\delta+\frac12\varphi''(X)\,\delta^2+O(\lvert\delta\rvert^3)$입니다. $\E Z=0$이므로 $\E[\delta\mid X]=\Delta t\,f$이고, $\delta^2=\Delta t^2f^2+2\Delta t^{3/2}fgZ+\Delta t\,g^2Z^2$에서 $\E Z^2=1$이므로 $\E[\delta^2\mid X]=g^2\Delta t+O(\Delta t^2)$입니다. $\E\lvert\delta\rvert^3=O(\Delta t^{3/2})$입니다.

**극한.** $\Delta t$로 나누고 $\Delta t\to0$이면 $o(\Delta t)$인 항이 모두 사라져
$$\frac{d}{dt}\E[\varphi(X_t)]=\E\Big[\varphi'(X_t)f(X_t,t)+\frac12\varphi''(X_t)g^2\Big]$$
입니다. 이차 항 $\frac12\varphi''\delta^2$이 살아남는 것은 $\delta^2$의 평균이 $\Delta t$와 같은 차수이기 때문입니다.

**부분적분.** 오른쪽은 $\int\varphi'fp_t\,dx+\frac{g^2}2\int\varphi''p_t\,dx$이고, $\varphi$의 지지집합이 유계라 경계항이 없으므로 한 번과 두 번 부분적분하면 $-\int\varphi\,\partial_x(fp_t)\,dx+\frac{g^2}2\int\varphi\,\partial_x^2p_t\,dx$입니다.

**결론.** 모든 $\varphi\in C_c^\infty$에 대해 $\int\varphi\big(\partial_tp_t+\partial_x(fp_t)-\frac{g^2}2\partial_x^2p_t\big)dx=0$이므로 괄호 안이 $0$입니다.`,
    note: R`유도는 엄밀하게 하려면 차분의 극한과 기댓값의 순서 교환을 정당화해야 하지만 판서처럼 형식적으로 했습니다. 다차원에서는 같은 계산으로 $\partial_tp_t=-\nabla\cdot(fp_t)+\frac12\mathrm{Tr}(g^T\nabla^2p_t\,g)$가 나옵니다.` },
  { ch: 'ch24', id: 'oustat', title: 'OU의 정상 분포와 모멘트 방정식', keys: ['OU의 정상 분포'],
    tags: 'stationary distribution OU process moment equations Fokker-Planck first second moment mean variance 정상 분포 모멘트 방정식 평균 분산 포커 플랑크',
    stmt: R`$f=-\beta x$, $g=\sigma$일 때 $p_\infty=\N(0,\frac{\sigma^2}{2\beta})$는 Fokker–Planck 방정식의 정상해이다. 또 $X_0=x_0$이면 $m_1=\E X_t$, $m_2=\E X_t^2$은 $m_1'=-\beta m_1$, $m_2'=-2\beta m_2+\sigma^2$을 따르고, 그 해에서 OU 과정의 조건부 분산이 다시 나온다.`,
    body: R`
**정상 분포.** $p\propto e^{-\beta x^2/\sigma^2}$이면 $\partial_xp=-\frac{2\beta x}{\sigma^2}p$입니다. Fokker–Planck의 오른쪽을 묶으면
$$-\partial_x(-\beta xp)+\frac{\sigma^2}2\partial_x^2p=\partial_x\Big[\beta xp+\frac{\sigma^2}2\partial_xp\Big]=\partial_x\big[\beta xp-\beta xp\big]=0$$
이므로 $\partial_tp=0$입니다. 지수의 계수 $\frac{\beta}{\sigma^2}=\frac1{2v}$에서 분산은 $v=\frac{\sigma^2}{2\beta}$입니다.

**모멘트 방정식.** Fokker–Planck 유도의 중간식 $\frac{d}{dt}\E\varphi(X_t)=\E[\varphi'f+\frac12\varphi''g^2]$에 $\varphi=x$와 $\varphi=x^2$을 넣으면(가우시안처럼 빨리 줄어드는 분포에서는 유계 지지집합 조건 없이도 결과가 맞습니다) $m_1'=\E[f]=-\beta m_1$, $m_2'=\E[2Xf]+g^2=-2\beta m_2+\sigma^2$입니다.

**풀기.** $m_1=e^{-\beta t}x_0$이고, $m_2-\frac{\sigma^2}{2\beta}$이 $e^{-2\beta t}$로 줄어드므로 $m_2=\frac{\sigma^2}{2\beta}+\big(x_0^2-\frac{\sigma^2}{2\beta}\big)e^{-2\beta t}$입니다. 분산은 $m_2-m_1^2=\frac{\sigma^2}{2\beta}(1-e^{-2\beta t})$로 Itô 등거리와 Euler–Maruyama 점화식에서 얻은 값과 같습니다.`,
    note: R`정상 상태에서는 괄호 안의 ‘확률의 흐름’ $\beta xp+\frac{\sigma^2}2\partial_xp$가 모든 곳에서 $0$입니다. drift가 원점으로 끌어오는 양과 확산이 바깥으로 밀어내는 양이 점마다 정확히 맞습니다.` },
  );
})();
