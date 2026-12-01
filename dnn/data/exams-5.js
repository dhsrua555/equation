/* 기말 대비 모의고사 A — 12주차 영상–14주차 월요일(24–25단원, 확률 미분방정식과 점수 기반 확산 모델). 연습문제와 겹치지 않는 별도 문항이고,
   짧은 선택·수치 문항 열 개와 (a)(b)(c)로 나뉜 서술형 두 문항으로 75분짜리입니다. manifest에서 exams-4.js 앞에 두어 모의고사 페이지에서 기말 묶음이 먼저 보이게 합니다. */
window.EM = window.EM || { chapters: [], exams: [] };
(function () {
  const R = String.raw;
  const G = '기말 대비 · 12주차–14주차';
  EM.exams.push(
  {
    id: 'fa', roman: 'A', group: G,
    groupDesc: '24–25단원(확률 미분방정식, 점수 기반 확산 모델) 범위의 실전형 한 세트입니다. 앞의 열 문항은 수치 방법, Itô 적분, OU 과정, Fokker–Planck, reverse 샘플링, 조건부 score, Hutchinson, JVP, 한 번에 뽑기를 짧게 확인하고, 뒤의 두 서술형은 OU 과정의 모멘트를 두 가지로 구하고 denoising score matching에서 ε-매개변수화까지 유도합니다.',
    kind: '기말 실전형 · 확산 모델', title: 'SDE, reverse SDE, score matching', scopeText: '24–25 단원',
    desc: 'Heun 한 걸음, Itô 등거리, OU의 분산, Fokker–Planck, reverse Euler–Maruyama, 조건부 score, Hutchinson, JVP, VE 표본을 짧게 확인하고, OU의 모멘트와 DSM에서 ε-매개변수화까지를 유도합니다.',
    minutes: 75, plot: 'diffuse',
    problems: [
      { ch: 'ch24', type: 'mc', lv: 1, pts: 5, q: R`간격 $h$로 SDE $dX_t=u_t(X_t)\,dt+\sigma\,dW_t$를 Euler–Maruyama로 풀 때, 한 걸음에 더하는 잡음 항의 크기로 옳은 것은? ($\epsilon\sim\N(0,1)$)`,
        choices: [R`$h\,\sigma\epsilon$`, R`$\sqrt h\,\sigma\epsilon$`, R`$h^2\sigma\epsilon$`, R`$\sigma\epsilon$`], ans: 1,
        sol: R`$W_{t+h}-W_t\sim\N(0,h)$이므로 증분은 $\sqrt h\,\epsilon$입니다. $h\epsilon$이면 $n=t/h$걸음의 분산이 $th\to0$으로 사라지고, $\epsilon$이면 $t/h\to\infty$로 터집니다.` },
      { ch: 'ch24', type: 'num', lv: 1, pts: 6, q: R`ODE $\frac{d}{dt}X_t=X_t$, $X_0=1$을 Heun 방법으로 $h=0.2$만큼 한 걸음 가면 $X_{0.2}$는?`, ans: '1.22', ansTex: R`1+0.1\,(1+1.2)=1.22`,
        sol: R`예측 $X'_{0.2}=1+0.2\cdot1=1.2$, 보정 $X_{0.2}=1+\frac{0.2}2(1+1.2)=1.22$입니다. 참값 $e^{0.2}\approx1.2214$와의 차이는 $0.0014$이고, Euler의 $1.2$는 $0.021$ 어긋납니다.` },
      { ch: 'ch24', type: 'num', lv: 2, pts: 7, q: R`$\E\Big[\Big(\int_0^2(1+s)\,dW_s\Big)^2\Big]$은? (식으로 입력해도 됩니다)`, ans: '26/3', ansTex: R`\int_0^2(1+s)^2ds=\tfrac{26}3\approx8.667`,
        sol: R`Itô 등거리에서 $\int_0^2(1+s)^2ds=\Big[\frac{(1+s)^3}3\Big]_0^2=\frac{27-1}3=\frac{26}3\approx8.667$입니다. 피적분 함수가 결정적이라 기댓값이 필요 없습니다.` },
      { ch: 'ch24', type: 'num', lv: 2, pts: 7, q: R`OU 과정 $dX_t=-2X_t\,dt+2\,dW_t$, $X_0=1$에서 $t=\frac{\ln2}2$일 때 $\Var(X_t)$는?`, ans: '3/4', ansTex: R`\tfrac{\sigma^2}{2\beta}(1-e^{-2\beta t})=1-\tfrac14=0.75`,
        sol: R`$\beta=2$, $\sigma=2$이므로 $\frac{\sigma^2}{2\beta}=1$이고 $e^{-2\beta t}=e^{-2\ln2}=\frac14$입니다. 분산은 $1-\frac14=0.75$이고, 평균은 $e^{-\ln2}=0.5$입니다.` },
      { ch: 'ch24', type: 'mc', lv: 1, pts: 5, q: R`1차원 SDE $dX_t=f(X_t,t)\,dt+g(t)\,dW_t$의 밀도 $p_t$가 따르는 Fokker–Planck 방정식은?`,
        choices: [R`$\partial_tp_t=-\partial_x(fp_t)+\frac{g^2}2\partial_x^2p_t$`, R`$\partial_tp_t=\partial_x(fp_t)+g^2\partial_x^2p_t$`, R`$\partial_tp_t=-f\,\partial_xp_t+\frac{g^2}2\partial_x^2p_t$`, R`$\partial_tp_t=-\partial_x(fp_t)+g\,\partial_xp_t$`], ans: 0,
        sol: R`수송 항은 $f$와 $p_t$의 곱을 미분한 $-\partial_x(fp_t)$이고, 확산 항은 $(\Delta W)^2\approx\Delta t$에서 오는 $\frac{g^2}2\partial_x^2p_t$입니다. 셋째 보기는 $f$가 $x$에 따라 변하면 $-p_t\,\partial_xf$가 빠집니다.` },
      { ch: 'ch25', type: 'num', lv: 2, pts: 8, q: R`forward 과정 $dX_t=dW_t$, $p_0=\N(0,1)$이라 $p_t=\N(0,1+t)$이다. reverse Euler–Maruyama $X_{k-1}=X_k-\Delta t\,[f-g^2\nabla\log p_t(X_k)]+g\sqrt{\Delta t}\,Z$로 $t=1$, $X_k=2$에서 $\Delta t=0.5$만큼 가고 $Z=0.4$를 뽑았다. $X_{k-1}$은? (식으로 입력해도 됩니다)`, ans: '1.5+0.4*sqrt(0.5)', ansTex: R`2-0.5\cdot1+0.4\sqrt{0.5}\approx1.783`,
        sol: R`score는 $-\frac x{1+t}=-1$이고 $f=0$, $g=1$이므로 $f-g^2\nabla\log p_t=1$입니다. $X_{k-1}=2-0.5\cdot1+\sqrt{0.5}\cdot0.4=1.5+0.283=1.783$입니다. score 항이 표본을 밀도가 높은 원점 쪽으로 $0.5$만큼 당겼습니다.` },
      { ch: 'ch25', type: 'num', lv: 2, pts: 7, q: R`VP 과정 $dX_t=-X_t\,dt+\sqrt2\,dW_t$에서 $t=\ln2$, $x_0=1$일 때 조건부 score $\nabla_x\log p_{t|0}(x\mid x_0)$를 $x=1$에서 구하면? (식으로 입력해도 됩니다)`, ans: '-2/3', ansTex: R`-\tfrac{1-1/2}{3/4}=-\tfrac23`,
        sol: R`$\gamma_t=e^{-\ln2}=\frac12$, $\sigma_t^2=1-e^{-2\ln2}=\frac34$입니다. 조건부 score는 $-\frac{x-\gamma_tx_0}{\sigma_t^2}=-\frac{1-0.5}{0.75}=-\frac23$입니다.` },
      { ch: 'ch25', type: 'mc', lv: 1, pts: 5, q: R`Hutchinson 추정량 $\E[\mathbf v^TA\mathbf v]=\mathrm{Tr}A$가 모든 정사각행렬 $A$에 대해 성립하려면 무작위 벡터 $\mathbf v$에 무엇이 필요한가?`,
        choices: [R`$\E[\mathbf v\mathbf v^T]=I$`, R`$\lVert\mathbf v\rVert=1$`, R`$\mathbf v$가 가우시안`, R`$\E[\mathbf v]=\mathbf 0$이기만 하면 된다`], ans: 0,
        sol: R`$\E[\mathbf v^TA\mathbf v]=\E[\mathrm{Tr}(A\mathbf v\mathbf v^T)]=\mathrm{Tr}(A\,\E[\mathbf v\mathbf v^T])$이므로 $\E[\mathbf v\mathbf v^T]=I$이면 충분합니다. 성분이 $\pm1$인 Rademacher 벡터도 되므로 가우시안일 필요는 없고, 구면 위에서 균등하게 뽑은 단위 벡터면 $\E[\mathbf v\mathbf v^T]=\frac1dI$라 $\frac1d\mathrm{Tr}A$가 됩니다.` },
      { ch: 'ch25', type: 'num', lv: 2, pts: 7, q: R`$\mathbf s(\mathbf x)=(x_1^2x_2,\ x_1+x_2^3)$, $\mathbf x=(1,1)$, $\mathbf v=(1,-1)$일 때 sliced score matching에 들어가는 $\mathbf v^T(D_{\mathbf x}\mathbf s)\mathbf v$는?`, ans: '3', ansTex: R`\mathbf v\cdot(1,-2)=3`,
        sol: R`Jacobian은 $\begin{pmatrix}2x_1x_2&x_1^2\\1&3x_2^2\end{pmatrix}=\begin{pmatrix}2&1\\1&3\end{pmatrix}$이고 JVP는 $D\mathbf s\,\mathbf v=(2-1,\ 1-3)=(1,-2)$입니다. $\mathbf v^T(1,-2)=1+2=3$입니다. 스칼라 함수 $h\mapsto\mathbf v^T\mathbf s(\mathbf x+h\mathbf v)$를 $h=0$에서 미분해도 같습니다.` },
      { ch: 'ch25', type: 'num', lv: 1, pts: 6, q: R`VE 과정 $dX_t=2\,dW_t$에서 $x_0=3$, $t=0.25$, $\varepsilon=-1$로 한 번에 뽑은 $X_t$는?`, ans: '2', ansTex: R`3+2\sqrt{0.25}\cdot(-1)=2`,
        sol: R`VE는 $\gamma_t=1$, $\sigma_t=\sigma\sqrt t=2\cdot0.5=1$이므로 $X_t=3+1\cdot(-1)=2$입니다. SDE를 $0.25$까지 시뮬레이션하지 않고 바로 뽑습니다.` },
      { ch: 'ch24', type: 'open', lv: 3, pts: 18, q: R`OU 과정 $dX_t=-\beta X_t\,dt+\sigma\,dW_t$ ($\beta>0$), $X_0=x_0$ (고정된 수)를 생각한다.
(a) $Y_t=e^{\beta t}X_t$의 변화 $dY_t$를 계산해 $X_t=e^{-\beta t}x_0+\sigma\int_0^te^{-\beta(t-s)}\,dW_s$임을 보이시오. $e^{\beta t}$가 결정적인 함수라는 점을 어디에 쓰는지 밝히시오.
(b) Itô 적분의 두 성질을 써서 $\E[X_t]$와 $\Var(X_t)$를 구하고, $t\to\infty$의 극한 분포를 쓰시오.
(c) Fokker–Planck 방정식에 $x^2$을 곱해 적분하면 $m_2(t)=\E[X_t^2]$가 $m_2'=-2\beta m_2+\sigma^2$을 따른다. 이 ODE를 풀어 (b)와 같은 답이 나오는지 확인하고, $\beta=1$, $\sigma=\sqrt2$, $x_0=3$, $t=\ln2$에서 $m_2$의 값을 구하시오.`,
        sol: R`
**(a)** $e^{\beta t}$는 결정적이고 미분 가능하므로 곱의 미분에 Itô 보정 항이 없습니다. $dY_t=\beta e^{\beta t}X_t\,dt+e^{\beta t}dX_t=\beta e^{\beta t}X_t\,dt+e^{\beta t}(-\beta X_t\,dt+\sigma\,dW_t)=\sigma e^{\beta t}dW_t$입니다. $0$부터 $t$까지 적분하면 $Y_t=x_0+\sigma\int_0^te^{\beta s}dW_s$이고, $e^{-\beta t}$를 곱하면
$$X_t=e^{-\beta t}x_0+\sigma\int_0^te^{-\beta(t-s)}\,dW_s$$
입니다.
**(b)** Itô 적분의 평균은 $0$이므로 $\E[X_t]=e^{-\beta t}x_0$입니다. 등거리에서
$$\Var(X_t)=\sigma^2\int_0^te^{-2\beta(t-s)}ds=\frac{\sigma^2}{2\beta}\big(1-e^{-2\beta t}\big)$$
입니다. 결정적 함수의 Itô 적분은 가우시안이므로 $X_t\sim\N\big(e^{-\beta t}x_0,\frac{\sigma^2}{2\beta}(1-e^{-2\beta t})\big)$이고, $t\to\infty$이면 $\N\big(0,\frac{\sigma^2}{2\beta}\big)$로 갑니다. 출발점 $x_0$을 잊습니다.
**(c)** 정상해는 $m_2^*=\frac{\sigma^2}{2\beta}$이고 차이 $m_2-m_2^*$는 $e^{-2\beta t}$로 줄어드므로
$$m_2(t)=\frac{\sigma^2}{2\beta}+\Big(x_0^2-\frac{\sigma^2}{2\beta}\Big)e^{-2\beta t}$$
입니다. (b)에서 $\E[X_t^2]=\E[X_t]^2+\Var(X_t)=e^{-2\beta t}x_0^2+\frac{\sigma^2}{2\beta}(1-e^{-2\beta t})$이고 정리하면 같은 식입니다. $\beta=1$, $\sigma=\sqrt2$, $x_0=3$, $t=\ln2$이면 $m_2=1+(9-1)\cdot\frac14=\boxed{3}$이고, 평균 $1.5$의 제곱 $2.25$와 분산 $0.75$의 합과 맞습니다.`,
        rubric: R`
- (a) $dY_t=\sigma e^{\beta t}dW_t$를 계산하고 보정 항이 없는 이유(결정적 함수)를 밝힘 — 5점
- (a) 적분해 $X_t$의 식을 얻음 — 2점
- (b) 평균 $e^{-\beta t}x_0$ (Itô 적분의 평균 $0$) — 2점
- (b) 등거리로 분산 $\frac{\sigma^2}{2\beta}(1-e^{-2\beta t})$와 극한 $\N(0,\frac{\sigma^2}{2\beta})$ — 4점
- (c) ODE의 해와 (b)와의 일치 — 3점
- (c) $m_2=3$ — 2점` },
      { ch: 'ch25', type: 'open', lv: 3, pts: 19, q: R`$X_t\mid X_0\sim\N(\gamma_tX_0,\sigma_t^2I)$인 forward 과정에서 score 모델 $\mathbf s_\theta(\mathbf x,t)$를 학습한다. $p_t$는 $X_t$의 주변 밀도, $p_{t|0}$은 조건부 밀도이다.
(a) $\nabla_{\mathbf x}\log p_{t|0}(\mathbf x\mid\mathbf x_0)=-\frac{\mathbf x-\gamma_t\mathbf x_0}{\sigma_t^2}$임을 보이고, $X_t=\gamma_tX_0+\sigma_t\varepsilon$에서 이것이 $-\varepsilon/\sigma_t$임을 보이시오.
(b) $\nabla\log p_t(\mathbf x)=\E\big[\nabla\log p_{t|0}(\mathbf x\mid X_0)\,\big|\,X_t=\mathbf x\big]$임을 보이고, 이를 써서 $\E\lVert\mathbf s_\theta(X_t)-\nabla\log p_t(X_t)\rVert^2$와 $\E\lVert\mathbf s_\theta(X_t)-\nabla\log p_{t|0}(X_t\mid X_0)\rVert^2$이 $\theta$와 무관한 상수만큼만 다름을 보이시오. 미분과 적분의 순서를 바꿀 수 있다고 가정한다.
(c) $\varepsilon_\theta=-\sigma_t\mathbf s_\theta$로 두면 손실 항 $\lambda(t)\lVert\mathbf s_\theta-\nabla\log p_{t|0}\rVert^2$이 $\frac{\lambda(t)}{\sigma_t^2}\lVert\varepsilon_\theta-\varepsilon\rVert^2$이 됨을 보이고, 1차원에서 $\sigma_t=0.2$, $\varepsilon=0.3$, $s_\theta=-1$일 때 $\lambda=1$과 $\lambda=\sigma_t^2$의 손실 값을 각각 구하시오. $\lambda=\sigma_t^2$로 고르는 이유를 한 문장으로 쓰시오.`,
        sol: R`
**(a)** $\log p_{t|0}(\mathbf x\mid\mathbf x_0)=-\frac{\lVert\mathbf x-\gamma_t\mathbf x_0\rVert^2}{2\sigma_t^2}+C$ ($C$는 $\mathbf x$와 무관)이므로 기울기는 $-\frac{\mathbf x-\gamma_t\mathbf x_0}{\sigma_t^2}$입니다. $\mathbf x=\gamma_t\mathbf x_0+\sigma_t\varepsilon$을 넣으면 분자가 $\sigma_t\varepsilon$이라 $-\varepsilon/\sigma_t$입니다.
**(b)** $p_t(\mathbf x)=\int p_{t|0}(\mathbf x\mid\mathbf x_0)p_0(\mathbf x_0)\,d\mathbf x_0$를 미분하고 $\nabla p_{t|0}=p_{t|0}\nabla\log p_{t|0}$를 쓰면
$$\nabla\log p_t(\mathbf x)=\frac{\int\nabla\log p_{t|0}(\mathbf x\mid\mathbf x_0)\,p_{t|0}(\mathbf x\mid\mathbf x_0)p_0(\mathbf x_0)\,d\mathbf x_0}{p_t(\mathbf x)}$$
이고, $\frac{p_{t|0}p_0}{p_t}$는 사후 밀도 $p(\mathbf x_0\mid\mathbf x)$이므로 조건부 기댓값입니다. 이제 두 제곱을 펼치면 $\lVert\mathbf s_\theta\rVert^2$ 항은 같고, $\theta$와 무관한 $\lVert\nabla\log p_t\rVert^2$, $\lVert\nabla\log p_{t|0}\rVert^2$ 항은 상수입니다. 교차항은 반복 기댓값으로
$$\E\big[\mathbf s_\theta(X_t)^T\nabla\log p_{t|0}(X_t\mid X_0)\big]=\E\big[\mathbf s_\theta(X_t)^T\E[\nabla\log p_{t|0}(X_t\mid X_0)\mid X_t]\big]=\E\big[\mathbf s_\theta(X_t)^T\nabla\log p_t(X_t)\big]$$
라 같습니다. 따라서 두 손실은 상수만큼만 다르고 최소점이 같습니다.
**(c)** $\mathbf s_\theta-\nabla\log p_{t|0}=-\frac{\varepsilon_\theta}{\sigma_t}+\frac{\varepsilon}{\sigma_t}=-\frac{\varepsilon_\theta-\varepsilon}{\sigma_t}$이므로 제곱에 $\lambda$를 곱하면 $\frac{\lambda}{\sigma_t^2}\lVert\varepsilon_\theta-\varepsilon\rVert^2$입니다. 숫자로는 $\varepsilon_\theta=-0.2\cdot(-1)=0.2$이고, $\lambda=1$이면 $\frac{(0.2-0.3)^2}{0.04}=\boxed{0.25}$ (직접 $(-1+0.3/0.2)^2=0.5^2$로도 같음), $\lambda=\sigma_t^2$이면 $(0.2-0.3)^2=\boxed{0.01}$입니다. $\lambda=1$이면 $t\to0$에서 $1/\sigma_t^2$이 터져 작은 $t$가 손실을 지배하므로, $\lambda=\sigma_t^2$로 가중치를 $1$로 만들어 모든 시각을 고르게 학습합니다.`,
        rubric: R`
- (a) 가우시안 로그의 기울기와 $-\varepsilon/\sigma_t$ — 4점
- (b) 주변 밀도의 미분과 사후 밀도로 쓴 조건부 기댓값 — 5점
- (b) 제곱 전개, 상수 항 구분, 교차항의 반복 기댓값 — 5점
- (c) $\frac{\lambda}{\sigma_t^2}\lVert\varepsilon_\theta-\varepsilon\rVert^2$의 유도 — 2점
- (c) $0.25$와 $0.01$ — 2점
- (c) $\lambda=\sigma_t^2$의 이유 — 1점` },
    ],
  });
})();
