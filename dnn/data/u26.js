/* 26 샘플링과 DDPM — 14주차 수요일(12/2) 판서 1–7: 학습한 ε_θ로 쓴 reverse SDE와 확률 흐름 ODE, Tweedie 공식과 증명,
   작은 노이즈에서의 가우시안 근사, DDPM의 forward 과정과 ᾱ_t, Tweedie로 만든 reverse 모델, 손실과 학습 루프 */
window.EM = window.EM || { chapters: [], exams: [] };
(function () {
  const R = String.raw;
  EM.chapters.push({
    n: 26, part: 'J', title: '샘플링과 DDPM', en: 'Sampling and DDPM', ref: 'W14 수 필기 1–7', plot: 'ddpm',
    fig: R`DDPM 논문의 선형 일정(β가 0.0001에서 0.02까지, T = 1000)에서 데이터의 몫 √ᾱ_t(굵은 선)와 노이즈의 몫 √(1 − ᾱ_t)(옅은 선). t ≈ 260에서 두 몫이 같아지고, t = 1000에서는 데이터가 0.6 %만 남아 X_T가 사실상 N(0, I)가 된다. 옅은 점선은 β를 0.01로 고정한 일정이다`,
    tagline: R`학습한 노이즈 예측망 $\varepsilon_\theta$로 실제로 샘플을 만드는 법과, 같은 생각을 이산 시간으로 옮긴 DDPM을 다룹니다. 핵심 도구는 노이즈 낀 관측에서 깨끗한 값의 조건부 평균을 score로 쓰는 Tweedie 공식입니다.`,
    summary: R`12/2 수업은 대면 수업이었고 판서 7쪽만 남았습니다. 앞부분은 14주차 월요일의 ε-매개변수화를 이어, 학습한 $\varepsilon_\theta$를 reverse SDE와 그 ODE 짝(DDIM·flow matching으로 가는 길)에 넣어 샘플링 식을 썼습니다. 이어서 Tweedie 공식 $\E[X\mid Y]=\frac1\gamma\big(Y+\sigma^2\nabla\log p_Y(Y)\big)$를 증명하고(분산은 ‘D.I.Y.’로 남김), 작은 노이즈에서는 사후분포를 가우시안으로 근사할 수 있다고 했습니다. 마지막으로 DDPM(Ho 외, NeurIPS 2020)의 forward 사슬과 닫힌 식 $X_t=\sqrt{\bar\alpha_t}X_0+\sqrt{1-\bar\alpha_t}\,\varepsilon$, Tweedie로 얻는 reverse 모델 $\N(\mu(x_t,t),\beta_tI)$, 손실과 학습 루프를 다뤘습니다. 판서에서 건너뛴 분산 공식, 확률 흐름 ODE의 주변 분포, 손실 가중치 $\tilde\lambda_t$와 샘플링 식은 ‘판서에 없는 증명’으로 채웠고, $\phi_\sigma$의 정규화 상수 같은 표기 실수는 바로잡아 적었습니다.`,
    goals: [
      R`학습한 $\varepsilon_\theta$로 OU 과정의 reverse SDE와 확률 흐름 ODE를 쓰고, 한 걸음을 직접 계산할 수 있다`,
      R`Fokker–Planck 방정식으로 확률 흐름 ODE가 SDE와 같은 주변 분포를 가짐을 보일 수 있다`,
      R`Tweedie 공식의 평균을 증명하고, 분산 공식을 유도하고, 가우시안과 두 점 분포에서 확인할 수 있다`,
      R`DDPM의 forward 사슬에서 $X_t\mid X_0\sim\N(\sqrt{\bar\alpha_t}X_0,(1-\bar\alpha_t)I)$를 유도할 수 있다`,
      R`Tweedie 공식으로 reverse 모델의 평균 $\mu(x_t,t)$를 유도하고, 작은 $\beta_t$가 왜 필요한지 설명할 수 있다`,
      R`평균을 맞추는 손실을 노이즈 예측 손실로 바꾸고, DDPM의 학습 루프와 샘플링 한 걸음을 쓸 수 있다`,
    ],
    secTitles: { '26.1': 'ε로 샘플링', '26.2': 'Tweedie 공식', '26.3': 'DDPM forward', '26.4': 'reverse 모델', '26.5': '학습과 샘플링' },
    sections: [
      { k: '26.1', src: 'W14 수 · 필기 1–2', title: 'ε-매개변수화로 샘플링: reverse SDE와 ODE', body: R`
:::idea 쉽게 말하면
14주차 월요일에는 신경망이 score 대신 더해진 노이즈 $\varepsilon$을 맞히도록 학습했습니다. 이제 그 신경망으로 그림을 만들 차례입니다. reverse SDE의 score 자리에 $-\varepsilon_\theta/\sigma_t$를 넣으면 끝입니다. 노이즈를 빼고 다시 조금 넣는 걸음을 되풀이하는 SDE 방식과, 노이즈 없이 한 길로 가는 ODE 방식이 있습니다.
:::

:::hand 수업 필기 — 학습한 신경망으로 쓴 reverse SDE
$s_\theta$와 $\varepsilon_\theta$를 학습한 뒤에는 reverse SDE를
$$d\bar X_t=\big(f(\bar X_t,t)-g^2(t)\,s_\theta(\bar X_t,t)\big)dt+g(t)\,d\bar W_t,\qquad\bar X_T\sim\N(\mathbf 0,\sigma_T^2I)$$
로 씁니다. OU 과정($f=-\beta x$, $g=\sigma$)이면
$$d\bar X_t=\big(-\beta\bar X_t-\sigma^2s_\theta(\bar X_t,t)\big)dt+\sigma\,d\bar W_t=\Big(\frac{\sigma^2}{\sigma_t}\varepsilon_\theta(\bar X_t,t)-\beta\bar X_t\Big)dt+\sigma\,d\bar W_t$$
이고, 거꾸로 한 걸음은
$$\bar X_{k-1}=\bar X_k-\Delta t\Big(\frac{\sigma^2}{\sigma_t}\varepsilon_\theta(\bar X_k,k\Delta t)-\beta\bar X_k\Big)+\sigma\sqrt{\Delta t}\,Z_k,\qquad Z_k\sim\N(\mathbf 0,I)$$
입니다. 우리가 공부한 ODE 짝도 있습니다:
$$d\bar X_t=\Big(f(\bar X_t,t)-\frac{g^2(t)}2s_\theta(\bar X_t,t)\Big)dt\ \Longrightarrow\ d\bar X_t=\Big(\frac{\sigma^2}{2\sigma_t}\varepsilon_\theta(\bar X_t,t)-\beta\bar X_t\Big)dt.$$
(DDIM과 flow matching으로 이어진다는 메모가 빨간 글씨로 붙어 있습니다.)
:::

:::key reverse SDE의 ε 형태
OU forward 과정 $dX_t=-\beta X_t\,dt+\sigma\,dW_t$에서 $s_\theta=-\varepsilon_\theta/\sigma_t$로 두면 reverse SDE와 그 Euler–Maruyama 걸음은
$$d\bar X_t=\Big(\frac{\sigma^2}{\sigma_t}\varepsilon_\theta(\bar X_t,t)-\beta\bar X_t\Big)dt+\sigma\,d\bar W_t,\qquad\bar X_{k-1}=\bar X_k-\Delta t\Big(\frac{\sigma^2}{\sigma_{t_k}}\varepsilon_\theta(\bar X_k,t_k)-\beta\bar X_k\Big)+\sigma\sqrt{\Delta t}\,Z_k$$
이다($t_k=k\Delta t$). 출발은 $\bar X_T\sim\N(\mathbf 0,\sigma_T^2I)$이다.
:::

**부호 읽기.** 시간을 거꾸로 걸으므로 drift를 뺍니다([[ch25:25.2|25.2절]]). 신경망이 ‘이 점에는 위쪽 노이즈가 들어 있다’($\varepsilon_\theta\gt0$)고 하면 걸음은 $\bar X$를 아래로 옮겨 노이즈를 걷어 냅니다. $-\beta\bar X$ 항은 forward에서 원점으로 당기던 힘을 되돌려, 거꾸로 갈 때는 바깥으로 폅니다. 출발 분포 $\N(\mathbf 0,\sigma_T^2I)$는 $e^{-\beta T}\approx0$일 때의 $p_T$입니다.

:::key 확률 흐름 ODE
reverse SDE와 같은 주변 분포 $p_t$를 갖는 ODE
$$d\bar X_t=\Big(f(\bar X_t,t)-\frac{g^2(t)}2\nabla\log p_t(\bar X_t)\Big)dt$$
를 확률 흐름 ODE라 한다. OU에서 $s_\theta=-\varepsilon_\theta/\sigma_t$로 쓰면 drift는 $\frac{\sigma^2}{2\sigma_t}\varepsilon_\theta-\beta\bar X_t$이다. 노이즈 항이 없고 score의 계수가 SDE의 절반이다.
:::

**같은 주변 분포인 이유.** 판서는 ‘공부한 대로’라고만 했습니다. 24.7절의 Fokker–Planck 방정식 $\partial_tp=-\nabla\cdot(fp)+\frac{g^2}2\Delta p$에서 $\Delta p=\nabla\cdot(\nabla p)=\nabla\cdot(p\nabla\log p)$로 바꾸면 $\partial_tp=-\nabla\cdot\big[(f-\frac{g^2}2\nabla\log p)\,p\big]$입니다. 이것은 노이즈가 없는($g=0$) 과정, 곧 drift가 $f-\frac{g^2}2\nabla\log p$인 ODE의 Fokker–Planck 방정식과 같습니다. 출발 분포도 같으므로 모든 $t$에서 $p_t$가 같습니다. 노이즈가 하던 ‘퍼뜨리기’를 score의 반대 방향으로 미는 drift가 대신합니다.

:::warn 판서 표기
판서의 한 걸음은 $\sigma_t$를 그냥 썼지만 걸음마다 시각이 바뀌므로 $\sigma_{t_k}$, 곧 $\varepsilon_\theta(\bar X_k,k\Delta t)$와 같은 시각의 값입니다.
:::

:::ex 예제 1 — ε로 쓴 한 걸음
VP, $\beta=1$, $\sigma=\sqrt2$, $t_k=\frac12\ln2$에서 $\bar X_k=1$이고 신경망이 $\varepsilon_\theta=0.5$를 냈다. $\Delta t=0.1$, $Z_k=0$일 때 SDE 한 걸음과 ODE 한 걸음을 구하라.
---
$\sigma_{t_k}^2=1-e^{-2t_k}=\frac12$이므로 $\sigma_{t_k}=\frac1{\sqrt2}$, $\frac{\sigma^2}{\sigma_{t_k}}=2\sqrt2$입니다. SDE의 drift는 $2\sqrt2\cdot0.5-1=\sqrt2-1\approx0.414$이고 $\bar X_{k-1}=1-0.0414=0.9586$입니다. score로 쓰면 $s_\theta=-0.5\sqrt2\approx-0.707$, $f-g^2s_\theta=-1+2\cdot0.707=0.414$로 같습니다. ODE의 drift는 $\frac{2}{2\sigma_{t_k}}\cdot0.5-1=\frac{\sqrt2}2-1\approx-0.293$이므로 $\bar X_{k-1}=1.0293$입니다.
:::

:::ex 예제 2 — 정상 OU에서 ODE는 멈춰 있다
$p_0=\N(0,1)$, $\beta=1$, $\sigma=\sqrt2$이면 모든 $t$에서 $p_t=\N(0,1)$이다. 진짜 score를 쓴 SDE와 ODE의 drift를 비교하라.
---
score는 $-x$입니다. SDE의 drift는 $-x-2(-x)=x$이고 노이즈와 균형을 이룹니다. ODE의 drift는 $-x-\frac22(-x)=0$이라 모든 점이 제자리에 있습니다. 분포가 변하지 않으니 옳은 답입니다. $x=1$, $\Delta t=0.1$, $Z=0.5$이면 SDE는 $1-0.1+\sqrt2\sqrt{0.1}\cdot0.5\approx1.124$로 움직이고, ODE는 $1$에 머뭅니다.
:::
` },
      { k: '26.2', src: 'W14 수 · 필기 2–4', title: 'Tweedie 공식', body: R`
:::idea 쉽게 말하면
노이즈 낀 사진 $Y$를 보고 원래 사진 $X$를 가장 잘 맞히는 값은 조건부 평균 $\E[X\mid Y]$입니다. Tweedie 공식은 이 값을 노이즈 낀 분포의 score 하나로 씁니다. $Y$에서 score 방향으로 $\sigma^2$만큼 가면 됩니다. 그래서 score를 배운 신경망은 곧 노이즈 제거기입니다.
:::

:::hand 수업 필기 — Tweedie 공식
확률변수 $Y=X+\sigma Z$, $X\sim p_X$, $Z\sim\N(\mathbf 0,I)$를 생각합니다. 알고 싶은 것은 $\E[X\mid Y=y]$와 $\Var[X\mid Y=y]$입니다. $Y=\gamma X+\sigma Z$이면
$$\E[X\mid Y]=\frac1\gamma\E[\gamma X\mid Y]=\frac1\gamma\big(Y+\sigma^2\nabla_Y\log p_Y(Y)\big),\qquad\Var[X\mid Y]=\frac{\sigma^2}{\gamma^2}\big(I+\sigma^2\nabla_Y^2\log p_Y(Y)\big)$$
입니다. 증명은 $\gamma=1$에서 합니다. 주변 밀도는 $p_Y(y)=\int_{\R^d}p_X(x)\phi_\sigma(y-x)\,dx$이고, 미분하면
$$\nabla_yp_Y(y)=\int p_X(x)\Big(-\frac{y-x}{\sigma^2}\Big)\phi_\sigma(y-x)\,dx=-\frac1{\sigma^2}\Big(y\,p_Y(y)-p_Y(y)\,\E[X\mid Y=y]\Big)$$
이므로 $\sigma^2\nabla_y\log p_Y(y)+y=\E[X\mid Y=y]$입니다. 분산은 ‘D.I.Y.’로 남겼습니다.
:::

:::key Tweedie 공식
$Y=\gamma X+\sigma Z$, $Z\sim\N(\mathbf 0,I)$가 $X$와 독립이고 $p_Y$가 $Y$의 밀도이면
$$\E[X\mid Y=y]=\frac1\gamma\big(y+\sigma^2\nabla_y\log p_Y(y)\big),\qquad\Var[X\mid Y=y]=\frac{\sigma^2}{\gamma^2}\big(I+\sigma^2\nabla_y^2\log p_Y(y)\big).$$
:::

**증명의 뼈대.** $\phi_\sigma(u)=\frac1{(2\pi\sigma^2)^{d/2}}e^{-\lVert u\rVert^2/(2\sigma^2)}$는 $\N(\mathbf 0,\sigma^2I_d)$의 밀도입니다. 네 걸음입니다.
1. $X=x$가 주어지면 $Y=x+W$, $W\sim\N(\mathbf 0,\sigma^2I)$이므로 $p_{Y\mid X}(y\mid x)=\phi_\sigma(y-x)$이고, $p_Y(y)=\int p_X(x)\phi_\sigma(y-x)\,dx$입니다.
2. 적분 안에서 미분하고 $\nabla_y\phi_\sigma(y-x)=-\frac{y-x}{\sigma^2}\phi_\sigma(y-x)$를 씁니다.
3. $y$가 붙은 항 (I)은 $p_Y(y)$이고, $x$가 붙은 항 (II)는 $p_X(x)\phi_\sigma(y-x)=p_{X,Y}(x,y)=p_Y(y)\,p_{X\mid Y}(x\mid y)$이므로 $p_Y(y)\E[X\mid Y=y]$입니다.
4. $p_Y(y)$로 나누면 왼쪽이 $\nabla_y\log p_Y(y)$가 됩니다.

일반 $\gamma$는 판서의 첫 줄 그대로입니다. $\gamma X$를 새 깨끗한 변수로 보면 $\gamma=1$의 결과가 $\E[\gamma X\mid Y]$를 주고, $\gamma$로 나누면 됩니다.

:::warn 판서 표기
판서의 $\phi_\sigma(u)=\frac1{(2\pi\sigma)^{d/2}}\exp\big(-\frac{\lVert u\rVert^2}{2\sigma^2}\big)$에서 상수는 $\frac1{(2\pi\sigma^2)^{d/2}}$이어야 합니다. 공분산이 $\sigma^2I_d$이기 때문입니다. 증명에는 영향이 없습니다. 상수는 나눌 때 사라지고, $\nabla\phi_\sigma(u)=-\frac{u}{\sigma^2}\phi_\sigma(u)$는 상수와 상관없이 성립합니다. 4쪽 첫 줄의 $\phi_\sigma(x-y)$는 $\phi_\sigma$가 짝함수라 $\phi_\sigma(y-x)$와 같습니다.
:::

**뜻.** 노이즈 제거에 $p_X$는 필요 없고 노이즈 낀 분포의 score만 있으면 됩니다. 25.3절의 DSM이 바로 이 score를 배우므로, 학습한 $s_\theta$가 있으면 $\hat x=y+\sigma^2s_\theta(y)$가 노이즈 제거기입니다. 반대로 노이즈 제거기 $\hat x$가 있으면 score는 $\frac{\hat x-y}{\sigma^2}$입니다.

:::fig tweedie
:::

:::ex 예제 3 — 가우시안 사전분포
$X\sim\N(0,a)$, $Y=X+\sigma Z$일 때 Tweedie 공식으로 $\E[X\mid Y=y]$와 $\Var[X\mid Y=y]$를 구하고, $a=\sigma^2=1$, $y=2$에서 값을 적어라.
---
$p_Y=\N(0,a+\sigma^2)$이므로 score는 $-\frac{y}{a+\sigma^2}$, 그 미분은 $-\frac1{a+\sigma^2}$입니다. 평균은 $y-\frac{\sigma^2y}{a+\sigma^2}=\frac{a}{a+\sigma^2}y$, 분산은 $\sigma^2\big(1-\frac{\sigma^2}{a+\sigma^2}\big)=\frac{a\sigma^2}{a+\sigma^2}$로, 가우시안 사후분포의 알려진 식과 같습니다. $a=\sigma^2=1$, $y=2$이면 평균 $1$, 분산 $\frac12$입니다.
:::

:::ex 예제 4 — 두 점 데이터
$X$가 $\pm2$를 반반의 확률로 갖고 $Y=X+Z$일 때 $\E[X\mid Y=1]$과 $\Var[X\mid Y=1]$은?
---
$p_Y=\frac12\N(2,1)+\frac12\N(-2,1)$의 score는 $-y+2\tanh2y$이므로 평균은 $2\tanh2y$이고 $y=1$에서 $2\tanh2\approx1.928$입니다. 베이즈 규칙으로 직접 구해도 $P(X=2\mid y)\propto e^{-(y-2)^2/2}$라서 같은 값입니다. score의 미분은 $-1+4\,\sech^22y$이므로 분산은 $4\,\sech^22y\approx0.283$이고, 직접 $4-(2\tanh2)^2$로 구해도 같습니다.
:::
` },
      { k: '26.3', src: 'W14 수 · 필기 5–6', title: 'DDPM의 forward 과정', body: R`
:::idea 쉽게 말하면
DDPM은 시간을 $t=1,2,\dots,T$로 끊어 셉니다. 한 걸음마다 데이터를 조금 줄이고 노이즈를 조금 더합니다. 줄이는 양과 더하는 양을 맞춰 두었기 때문에, 몇 걸음을 갔든 결과는 ‘줄인 데이터 + 가우시안 노이즈’ 한 번으로 바로 쓸 수 있습니다.
:::

:::hand 수업 필기 — forward 사슬과 닫힌 식
$X_0\sim p_0=p_{data}$, $X_t\mid X_{t-1}\sim\N\big(\sqrt{1-\beta_t}\,X_{t-1},\,\beta_tI\big)$, $0\lt\beta_t\lt1$. 곧 $X_t=\sqrt{1-\beta_t}\,X_{t-1}+\sqrt{\beta_t}\,Z_t$, $Z_t\sim\N(\mathbf 0,I)$입니다. $\alpha_t:=1-\beta_t$, $\bar\alpha_t:=\prod_{s=1}^t\alpha_s$로 두면
$$X_t=\sqrt{\alpha_t}X_{t-1}+\sqrt{1-\alpha_t}Z_t=\sqrt{\alpha_t\alpha_{t-1}}X_{t-2}+\sqrt{\alpha_t(1-\alpha_{t-1})}Z_{t-1}+\sqrt{1-\alpha_t}Z_t.$$
독립인 $\N(\mathbf 0,\sigma_1^2I)$와 $\N(\mathbf 0,\sigma_2^2I)$의 합은 $\N(\mathbf 0,(\sigma_1^2+\sigma_2^2)I)$이고 $(\alpha_t-\alpha_t\alpha_{t-1})+(1-\alpha_t)=1-\alpha_t\alpha_{t-1}$이므로 $X_t=\sqrt{\alpha_t\alpha_{t-1}}X_{t-2}+\sqrt{1-\alpha_t\alpha_{t-1}}\,\bar Z$입니다. 계속하면
$$X_t=\sqrt{\bar\alpha_t}\,X_0+\sqrt{1-\bar\alpha_t}\,\varepsilon,\qquad X_t\mid X_0\sim\N\big(\sqrt{\bar\alpha_t}X_0,(1-\bar\alpha_t)I\big)=:q(X_t\mid X_0).$$
:::

:::key DDPM의 forward 과정
$X_0\sim p_{data}$에서 $X_t=\sqrt{1-\beta_t}\,X_{t-1}+\sqrt{\beta_t}\,Z_t$ ($t=1,\dots,T$, $Z_t\sim\N(\mathbf 0,I)$는 과거와 독립). $\alpha_t=1-\beta_t$, $\bar\alpha_t=\prod_{s=1}^t\alpha_s$로 쓴다.
:::

:::key DDPM의 한 번에 뽑기
$$X_t=\sqrt{\bar\alpha_t}\,X_0+\sqrt{1-\bar\alpha_t}\,\varepsilon,\quad\varepsilon\sim\N(\mathbf 0,I),\qquad q(X_t\mid X_0)=\N\big(\sqrt{\bar\alpha_t}X_0,(1-\bar\alpha_t)I\big).$$
14주차 월요일의 기호로는 $\gamma_t=\sqrt{\bar\alpha_t}$, $\sigma_t=\sqrt{1-\bar\alpha_t}$이다.
:::

**‘계속하면’의 귀납.** $X_{t-1}=\sqrt{\bar\alpha_{t-1}}X_0+\sqrt{1-\bar\alpha_{t-1}}\,\varepsilon'$이라 하면 $X_t=\sqrt{\bar\alpha_t}X_0+\sqrt{\alpha_t(1-\bar\alpha_{t-1})}\,\varepsilon'+\sqrt{1-\alpha_t}\,Z_t$입니다. $Z_t$는 $X_0$, $\varepsilon'$과 독립이므로 두 노이즈의 분산을 더하면 $\alpha_t-\bar\alpha_t+1-\alpha_t=1-\bar\alpha_t$입니다.

:::warn 판서 표기
판서의 ‘Tip’은 $X_1+X_2\sim\N(\mathbf 0,(\sigma_1^2+\sigma_2^2)I)$라고만 적었지만 두 변수가 독립이어야 합니다. $X_2=-X_1$이면 합은 $0$입니다. 여기서는 $Z_{t-1}$과 $Z_t$가 독립이라 성립합니다. 이름 $X_1$, $X_2$도 사슬의 $X_t$와 겹치니 $U_1$, $U_2$로 읽으세요.
:::

**분산이 유지된다.** $\Var(X_0)=1$이면 $\Var(X_t)=\bar\alpha_t+(1-\bar\alpha_t)=1$입니다. 한 걸음마다 줄이는 몫 $\alpha_t$와 더하는 몫 $\beta_t$의 합이 $1$이기 때문이고, 그래서 DDPM은 25.5절의 VP 종류입니다. 25.6절의 학습 루프에 $\gamma_t=\sqrt{\bar\alpha_t}$, $\sigma_t=\sqrt{1-\bar\alpha_t}$를 넣으면 조건부 score는 $-\varepsilon/\sqrt{1-\bar\alpha_t}$, 노이즈 예측망은 $\varepsilon_\theta=-\sqrt{1-\bar\alpha_t}\,s_\theta$입니다.

:::fig ddpmsched
:::

:::ex 예제 5 — 두 걸음과 한 번에 뽑기
$\beta_1=0.1$, $\beta_2=0.2$일 때 $\bar\alpha_2$는? 두 걸음으로 더해진 노이즈의 분산이 $1-\bar\alpha_2$와 같은지 확인하고, $x_0=1$, $\varepsilon=0.5$에서 $x_2$를 구하라.
---
$\bar\alpha_2=0.9\cdot0.8=0.72$입니다. 두 걸음의 노이즈 분산은 $\alpha_2(1-\alpha_1)+(1-\alpha_2)=0.8\cdot0.1+0.2=0.28=1-0.72$로 같습니다. $x_2=\sqrt{0.72}\cdot1+\sqrt{0.28}\cdot0.5\approx0.849+0.265=1.113$입니다.
:::

:::ex 예제 6 — DDPM 논문의 일정
$\beta_t$를 $10^{-4}$에서 $0.02$까지 고르게 늘리는 $T=1000$ 일정에서 $\bar\alpha_{500}$과 $\bar\alpha_{1000}$은?
---
곱을 직접 계산하면 $\bar\alpha_{500}\approx0.079$, $\bar\alpha_{1000}\approx4.0\times10^{-5}$입니다. $\log\bar\alpha_T\approx-\sum\beta_t\approx-10.05$로 어림해도 같습니다. $\sqrt{\bar\alpha_{1000}}\approx0.006$이라 $X_T$에 데이터가 거의 남지 않고, 샘플링을 $\N(\mathbf 0,I)$에서 시작할 수 있습니다.
:::
` },
      { k: '26.4', src: 'W14 수 · 필기 4, 6', title: 'Tweedie로 만든 reverse 모델', body: R`
:::idea 쉽게 말하면
생성하려면 $X_t$를 보고 $X_{t-1}$을 뽑아야 합니다. 한 걸음에 더해진 노이즈가 작으면, $X_t$를 보고 짐작한 $X_{t-1}$의 분포는 거의 가우시안입니다. 그 평균은 Tweedie 공식이 score로 알려 주고, 폭은 한 걸음의 노이즈 크기 $\beta_t$ 정도입니다.
:::

:::hand 수업 필기 — 작은 노이즈 근사와 reverse 모델
$Y=X+\sigma Z$이면 $p_{Y\mid X}=\N(X,\sigma^2I)$이지만 $p_{X\mid Y}$는 모릅니다. 그러나 작은 $\sigma$에서는 $p_{X\mid Y}$를 가우시안으로 근사합니다. $Y=\gamma X+\sigma Z$이면
$$p_{X\mid Y}(x\mid y)\approx\N\Big(\frac1\gamma\big(y+\sigma^2\nabla_y\log p_Y(y)\big),\ \frac{\sigma^2}{\gamma^2}I\Big)$$
입니다(증명은 나중에). 역방향 모델 $p(X_{t-1}\mid X_t)$가 필요합니다. 주장: 작은 $\beta_t$에서
$$p(X_{t-1}\mid X_t)\approx\N\big(\mu(X_t,t),\,\beta_tI\big),\qquad\mu(x_t,t)=\frac1{\sqrt{1-\beta_t}}\big(x_t+\beta_t\nabla_{x_t}\log p_t(x_t)\big).$$
증명: forward 걸음 $X_t=\sqrt{1-\beta_t}X_{t-1}+\sqrt{\beta_t}Z_t$에서 $X\to X_{t-1}$, $Y\to X_t$, $\gamma=\sqrt{1-\beta_t}$, $\sigma^2=\beta_t$로 두고 Tweedie를 씁니다.
:::

:::key 작은 노이즈의 사후분포
$Y=\gamma X+\sigma Z$에서 $\sigma$가 작으면 $p_{X\mid Y}(x\mid y)\approx\N\Big(\frac1\gamma\big(y+\sigma^2\nabla_y\log p_Y(y)\big),\ \frac{\sigma^2}{\gamma^2}I\Big)$이다. 평균은 Tweedie의 정확한 평균이고, 공분산은 Tweedie 분산에서 $\sigma^2\nabla^2\log p_Y$ 항을 버린 것이다.
:::

**왜 가우시안인가.** 판서는 ‘나중에’라고 했습니다. 사후분포는 $p(x\mid y)\propto p_X(x)\exp\big(-\frac{\lVert y-\gamma x\rVert^2}{2\sigma^2}\big)$이고, 뒤의 가우시안 인자는 폭이 $\sigma/\gamma$로 아주 좁습니다. 그 좁은 구간에서 $\log p_X$는 거의 일차함수이고, 가우시안에 일차함수의 지수를 곱하면 공분산은 그대로 $\frac{\sigma^2}{\gamma^2}I$이고 평균만 옮겨진 가우시안이 됩니다. $\log p_X$의 곡률은 공분산을 상대적으로 $O(\sigma^2)$만큼만 바꿉니다.

:::key DDPM의 reverse 모델
$\beta_t$가 작으면 $p(X_{t-1}\mid X_t)\approx\N\big(\mu(X_t,t),\beta_tI\big)$이고
$$\mu(x_t,t)=\frac1{\sqrt{1-\beta_t}}\big(x_t+\beta_t\nabla_{x_t}\log p_t(x_t)\big)$$
이다. 학습에서는 score를 $s_\theta$로 바꾼 $p_\theta(X_{t-1}\mid X_t)\approx\N\big(\mu_\theta(X_t,t),\beta_tI\big)$, $\mu_\theta(x_t,t)=\frac1{\sqrt{1-\beta_t}}\big(x_t+\beta_ts_\theta(x_t,t)\big)$를 쓴다.
:::

**대입 표.** Tweedie의 $Y=\gamma X+\sigma Z$와 forward 한 걸음을 나란히 놓으면 $X\to X_{t-1}$, $Y\to X_t$, $\gamma=\sqrt{1-\beta_t}$, $\sigma^2=\beta_t$이고, $p_Y$는 $X_t$의 주변 밀도 $p_t$입니다. $Z_t$가 $X_{t-1}$과 독립이라는 조건도 맞습니다. 그러면 평균은 곧바로 $\mu(x_t,t)$이고, 공분산은 $\frac{\sigma^2}{\gamma^2}=\frac{\beta_t}{1-\beta_t}=\beta_t+O(\beta_t^2)$이라 $\beta_tI$로 씁니다.

:::warn 판서 표기
4쪽의 근사 평균은 $\frac1\gamma\big(y+\sigma^2\log p_Y(y)\big)$로 $\nabla$가 빠져 있습니다. 2쪽의 Tweedie 상자와 6쪽처럼 $\nabla_y\log p_Y(y)$가 맞습니다. 6쪽에서 다시 적은 근사의 공분산은 $\sigma^2I$인데, 4쪽의 $\frac{\sigma^2}{\gamma^2}I$가 맞는 식입니다. DDPM에서는 둘이 $O(\beta_t^2)$만큼만 달라 주장의 $\beta_tI$는 1차까지 옳습니다. 주장 줄의 $\mu(x_\cdot,t)$도 $\mu(x_t,t)$입니다.
:::

:::fig revkvar
:::

:::ex 예제 7 — 정상 분포에서는 정확하다
$p_0=\N(0,1)$이면 모든 $t$에서 $p_t=\N(0,1)$이다($\alpha_t+\beta_t=1$). $\beta_t=0.19$, $x_t=1$에서 $\mu(x_t,t)$를 구하고 정확한 역방향 분포와 비교하라.
---
score가 $-x$이므로 $\mu=\frac{1-0.19}{\sqrt{0.81}}=\frac{0.81}{0.9}=0.9$입니다. 정확한 계산: $(X_{t-1},X_t)$는 분산 $1$, 공분산 $\sqrt{\alpha_t}$인 가우시안이라 $X_{t-1}\mid X_t=x_t\sim\N(\sqrt{\alpha_t}x_t,\,1-\alpha_t)=\N(0.9,\,0.19)$입니다. 평균도 분산 $\beta_t$도 정확히 맞습니다.
:::

:::ex 예제 8 — ‘작은 $\beta_t$’가 필요한 곳
$p_0=\N(0,4)$에서 한 걸음 간 $X_1$을 보고 $X_0$을 짐작한다. 정확한 사후 분산 $\frac{4\beta}{4\alpha+\beta}$를 $\frac\beta\alpha$, $\beta$와 비교하라($\beta=0.19$와 $\beta=0.01$).
---
$\beta=0.19$이면 정확한 값 $0.2216$, $\frac\beta\alpha=0.2346$, $\beta=0.19$로 차이가 큽니다. $\beta=0.01$이면 $0.01008$, $0.01010$, $0.01$로 거의 같습니다. 평균은 $\beta$와 상관없이 Tweedie로 정확하고, 근사가 들어가는 것은 공분산뿐입니다. DDPM이 $\beta_t\le0.02$처럼 작은 값을 쓰는 이유입니다.
:::
` },
      { k: '26.5', src: 'W14 수 · 필기 7', title: 'DDPM의 학습과 샘플링', body: R`
:::idea 쉽게 말하면
reverse 모델의 평균을 맞추는 것은 결국 score를 맞추는 것이고, score를 맞추는 것은 25단원에서 본 대로 노이즈를 맞추는 것입니다. 그래서 DDPM의 학습 루프는 14주차 월요일의 루프와 같은 모양입니다. 생성은 $\N(\mathbf 0,I)$에서 출발해 평균으로 옮기고 노이즈를 조금 넣는 걸음을 $T$번 되풀이합니다.
:::

:::hand 수업 필기 — 손실과 구현
학습한 reverse 모델은 $p_\theta(X_{t-1}\mid X_t)\approx\N\big(\mu_\theta(X_t,t),\beta_tI\big)$, $\mu_\theta(X_t,t)=\frac1{\sqrt{1-\beta_t}}\big(X_t+\beta_ts_\theta(X_t,t)\big)$이고 손실은
$$\mathcal L(\theta)=\sum_{t=1}^T\lambda_t\,\E_{X_t}\Big[\big\lVert\mu(X_t,t)-\mu_\theta(X_t,t)\big\rVert^2\Big]$$
입니다. 구현: 수렴할 때까지 $X_0\sim p_0=p_{data}$, $t\sim$ 균등, $\varepsilon\sim\N(\mathbf 0,I)$를 뽑고 $X_t=\sqrt{\bar\alpha_t}X_0+\sqrt{1-\bar\alpha_t}\,\varepsilon$를 만들어 $\tilde\lambda_t\nabla_\theta\lVert\varepsilon_\theta-\varepsilon\rVert^2$로 최적화합니다.
:::

:::key DDPM 학습
$\lVert\mu-\mu_\theta\rVert^2=\frac{\beta_t^2}{\alpha_t}\lVert s_\theta-\nabla\log p_t\rVert^2$이고, denoising score matching과 $s_\theta=-\varepsilon_\theta/\sqrt{1-\bar\alpha_t}$로 손실은 상수 차이를 빼고
$$\mathcal L(\theta)=\sum_{t=1}^T\tilde\lambda_t\,\E_{X_0,\varepsilon}\big\lVert\varepsilon_\theta(\sqrt{\bar\alpha_t}X_0+\sqrt{1-\bar\alpha_t}\,\varepsilon,t)-\varepsilon\big\rVert^2,\qquad\tilde\lambda_t=\lambda_t\frac{\beta_t^2}{\alpha_t(1-\bar\alpha_t)}$$
이 된다. 학습 루프는 $t$를 $\{1,\dots,T\}$에서 균등하게 뽑아 한 항씩 줄인다.
:::

**$\tilde\lambda_t$가 나오는 길.** 판서는 $\tilde\lambda_t$를 바로 썼습니다. 세 걸음입니다. ① $\mu-\mu_\theta=\frac{\beta_t}{\sqrt{\alpha_t}}(\nabla\log p_t-s_\theta)$라 제곱하면 $\frac{\beta_t^2}{\alpha_t}$이 붙습니다. ② 모르는 $\nabla\log p_t$를 조건부 score $\nabla\log q(X_t\mid X_0)=-\varepsilon/\sqrt{1-\bar\alpha_t}$로 바꿔도 손실은 상수만큼만 달라집니다([[ch25:25.3|25.3절]]의 DSM). ③ $s_\theta=-\varepsilon_\theta/\sqrt{1-\bar\alpha_t}$이면 $\lVert s_\theta-\nabla\log q\rVert^2=\frac{\lVert\varepsilon_\theta-\varepsilon\rVert^2}{1-\bar\alpha_t}$입니다. DDPM 논문의 ‘simple’ 손실은 $\tilde\lambda_t=1$로 둔 것입니다.

:::key DDPM 샘플링
$X_T\sim\N(\mathbf 0,I)$에서 출발해 $t=T,\dots,1$에 대해
$$X_{t-1}=\frac1{\sqrt{\alpha_t}}\Big(X_t-\frac{\beta_t}{\sqrt{1-\bar\alpha_t}}\,\varepsilon_\theta(X_t,t)\Big)+\sqrt{\beta_t}\,Z_t,\qquad Z_t\sim\N(\mathbf 0,I)$$
로 걷는다. 이것은 $\mu_\theta$에 $s_\theta=-\varepsilon_\theta/\sqrt{1-\bar\alpha_t}$를 넣고 분산 $\beta_t$의 노이즈를 더한 것이다.
:::

**판서에 없는 부분.** 강의는 학습 루프에서 멈췄습니다. 위의 샘플링 식은 DDPM 논문의 Algorithm 2이며, 논문은 마지막 걸음($t=1$)에서 노이즈를 넣지 않습니다. 학습 루프와 14주차 월요일의 루프를 비교하면 $\gamma_t=\sqrt{\bar\alpha_t}$, $\sigma_t=\sqrt{1-\bar\alpha_t}$이고, $t$가 연속 균등분포 대신 정수 균등분포라는 것만 다릅니다.

**DDPM은 이산화한 VP SDE다.** $\beta$가 작으면 $\sqrt{1-\beta}\approx1-\frac\beta2$이므로 forward 걸음은 $X_t-X_{t-1}\approx-\frac{\beta_t}2X_{t-1}+\sqrt{\beta_t}\,Z_t$, 곧 $dX=-\frac{\beta(t)}2X\,dt+\sqrt{\beta(t)}\,dW$의 Euler–Maruyama 걸음입니다. OU의 $\beta$ 자리에 $\frac{\beta(t)}2$, $\sigma^2$ 자리에 $\beta(t)$가 들어가 $\frac{\sigma^2}{2\beta}=1$입니다. reverse 걸음도 $\frac1{\sqrt{1-\beta}}(x+\beta s)\approx x+\frac\beta2x+\beta s=x-(f-g^2s)$라서, 26.1절의 reverse Euler–Maruyama 걸음과 1차까지 같습니다.

:::ex 예제 9 — 샘플링 한 걸음
$x_t=1$, $\beta_t=0.19$, $\bar\alpha_t=0.64$에서 신경망이 $\varepsilon_\theta=0.3$을 냈다. $Z_t=0$과 $Z_t=1$일 때 $x_{t-1}$은? 같은 걸음을 $s_\theta$로도 계산하라.
---
$\sqrt{\alpha_t}=0.9$, $\sqrt{1-\bar\alpha_t}=0.6$이므로 평균은 $\frac1{0.9}\big(1-\frac{0.19}{0.6}\cdot0.3\big)=\frac{0.905}{0.9}\approx1.0056$입니다. $Z_t=1$이면 $\sqrt{0.19}\approx0.4359$를 더해 $1.4414$입니다. $s_\theta=-0.3/0.6=-0.5$로 쓰면 $\mu_\theta=\frac{1+0.19\cdot(-0.5)}{0.9}=\frac{0.905}{0.9}$로 같습니다.
:::

:::ex 예제 10 — 가중치의 크기
ELBO에서 나오는 $\lambda_t=\frac1{2\beta_t}$를 쓰면 $\tilde\lambda_t$는? $\beta_t=0.02$, $\bar\alpha_t=0.5$에서 값을 구하라.
---
$\tilde\lambda_t=\frac1{2\beta_t}\cdot\frac{\beta_t^2}{\alpha_t(1-\bar\alpha_t)}=\frac{\beta_t}{2\alpha_t(1-\bar\alpha_t)}$이고, 값은 $\frac{0.02}{2\cdot0.98\cdot0.5}\approx0.0204$입니다. 시각마다 크기가 달라서 DDPM은 이것을 $1$로 바꾼 simple 손실이 샘플 품질에 더 낫다고 보고했습니다.
:::
` },
    ],
    problems: [
      // 26.1
      { sec: '26.1', type: 'num', lv: 1, q: R`OU 과정 $\beta=1$, $\sigma=\sqrt2$에서 $\sigma_t=\frac1{\sqrt2}$일 때, ε 형태 reverse SDE의 drift에서 $\varepsilon_\theta$의 계수 $\frac{\sigma^2}{\sigma_t}$는?`, ans: '2*sqrt(2)', ansTex: R`\frac{2}{1/\sqrt2}=2\sqrt2\approx2.828`,
        sol: R`$-\sigma^2s_\theta=-\sigma^2\big(-\frac{\varepsilon_\theta}{\sigma_t}\big)=\frac{\sigma^2}{\sigma_t}\varepsilon_\theta$이므로 계수는 $\frac{2}{1/\sqrt2}=2\sqrt2$입니다.` },
      { sec: '26.1', type: 'num', lv: 2, q: R`같은 과정($\beta=1$, $\sigma=\sqrt2$, $\sigma_{t_k}=\frac1{\sqrt2}$)에서 $\bar X_k=2$, $\varepsilon_\theta=-0.5$, $\Delta t=0.1$, $Z_k=0$이면 reverse Euler–Maruyama 한 걸음 $\bar X_{k-1}$은?`, ans: '2+0.1*(sqrt(2)+2)', ansTex: R`2-0.1\,(2\sqrt2\cdot(-0.5)-2)\approx2.341`,
        sol: R`drift는 $\frac{\sigma^2}{\sigma_{t_k}}\varepsilon_\theta-\beta\bar X_k=2\sqrt2\cdot(-0.5)-2=-\sqrt2-2\approx-3.414$이고, 이것을 빼므로 $\bar X_{k-1}=2+0.3414=2.3414$입니다. 아래쪽 노이즈($\varepsilon_\theta\lt0$)를 걷어 내며 위로 가고, $-\beta\bar X$ 항을 거꾸로 따라가며 바깥으로 펴집니다.` },
      { sec: '26.1', type: 'mc', lv: 1, q: R`OU의 reverse SDE와 그 ODE 짝(확률 흐름 ODE)을 비교한 것으로 옳은 것은?`,
        choices: [R`ODE는 노이즈 항이 없고, score 항의 계수가 $\frac{g^2}2$로 SDE의 절반이다`, R`ODE는 score 항이 없고 노이즈 항만 남는다`, R`ODE의 score 계수는 $2g^2$로 SDE의 두 배이다`, R`둘은 같은 식이고 출발 분포만 다르다`], ans: 0,
        sol: R`SDE는 $(f-g^2s_\theta)dt+g\,d\bar W$, ODE는 $(f-\frac{g^2}2s_\theta)dt$입니다. 노이즈가 하던 퍼뜨리기를 score의 반만큼 덜 끌어당기는 것으로 대신합니다.` },
      { sec: '26.1', type: 'num', lv: 2, q: R`$p_0=\N(0,1)$, $\beta=1$, $\sigma=\sqrt2$인 정상 OU에서 진짜 score를 쓴 확률 흐름 ODE의 drift $f-\frac{g^2}2\nabla\log p_t$를 $x=1.5$에서 구하시오.`, ans: '0', ansTex: R`-1.5-1\cdot(-1.5)=0`,
        sol: R`$p_t=\N(0,1)$이라 score는 $-x$이고 drift는 $-x-\frac22(-x)=0$입니다. 분포가 변하지 않으므로 ODE의 점들은 움직이지 않습니다. 같은 점에서 SDE의 drift는 $x=1.5$로, 노이즈와 균형을 이룹니다.` },
      { sec: '26.1', type: 'mc', lv: 2, q: R`확률 흐름 ODE가 SDE와 같은 주변 분포 $p_t$를 갖는 이유로 가장 알맞은 것은?`,
        choices: [R`Fokker–Planck 방정식의 $\frac{g^2}2\Delta p$를 $\nabla\cdot(\frac{g^2}2p\nabla\log p)$로 바꾸면, drift가 $f-\frac{g^2}2\nabla\log p$인 노이즈 없는 과정의 방정식이 된다`, R`ODE와 SDE의 표본 경로가 같기 때문이다`, R`노이즈의 평균이 0이라 그냥 지워도 되기 때문이다`, R`$\Delta t\to0$이면 노이즈 항이 사라지기 때문이다`], ans: 0,
        sol: R`$\Delta p=\nabla\cdot(p\nabla\log p)$이므로 $\partial_tp=-\nabla\cdot\big[(f-\frac{g^2}2\nabla\log p)p\big]$입니다. 같은 방정식, 같은 출발이면 같은 $p_t$입니다. 경로는 다릅니다(ODE는 결정적). 노이즈를 그냥 지우면 분산이 맞지 않습니다.` },
      { sec: '26.1', type: 'open', lv: 3, proof: true, quiz: true, q: R`OU forward 과정 $dX_t=-\beta X_t\,dt+\sigma\,dW_t$와 학습한 $\varepsilon_\theta=-\sigma_ts_\theta$를 생각한다. (a) reverse SDE $d\bar X_t=(f-g^2s_\theta)dt+g\,d\bar W_t$를 $\varepsilon_\theta$로 쓰시오. (b) reverse Euler–Maruyama 한 걸음을 쓰시오. (c) 확률 흐름 ODE $d\bar X_t=(f-\frac{g^2}2s_\theta)dt$를 $\varepsilon_\theta$로 쓰시오. (d) $\beta=1$, $\sigma=\sqrt2$, $\sigma_{t_k}=\frac1{\sqrt2}$, $\bar X_k=1$, $\varepsilon_\theta=0.5$, $\Delta t=0.1$, $Z_k=0$에서 (b)와 (c)의 한 걸음을 계산하시오.`,
        sol: R`**(a)** $f=-\beta x$, $g=\sigma$, $s_\theta=-\varepsilon_\theta/\sigma_t$를 넣으면 $-\sigma^2s_\theta=\frac{\sigma^2}{\sigma_t}\varepsilon_\theta$이므로 $d\bar X_t=\big(\frac{\sigma^2}{\sigma_t}\varepsilon_\theta(\bar X_t,t)-\beta\bar X_t\big)dt+\sigma\,d\bar W_t$입니다.
**(b)** 시간을 거꾸로 가므로 drift를 뺍니다: $\bar X_{k-1}=\bar X_k-\Delta t\big(\frac{\sigma^2}{\sigma_{t_k}}\varepsilon_\theta(\bar X_k,t_k)-\beta\bar X_k\big)+\sigma\sqrt{\Delta t}\,Z_k$.
**(c)** 계수만 절반이 되고 노이즈가 없습니다: $d\bar X_t=\big(\frac{\sigma^2}{2\sigma_t}\varepsilon_\theta-\beta\bar X_t\big)dt$.
**(d)** $\frac{\sigma^2}{\sigma_{t_k}}=2\sqrt2$. SDE: drift $\sqrt2-1\approx0.414$, $\bar X_{k-1}\approx0.9586$. ODE: drift $\frac{\sqrt2}2-1\approx-0.293$, $\bar X_{k-1}\approx1.0293$.`,
        rubric: R`- (a) $s_\theta=-\varepsilon_\theta/\sigma_t$ 대입과 부호 — 3점
- (b) drift를 빼는 걸음과 노이즈 항 — 3점
- (c) 계수 $\frac{\sigma^2}{2\sigma_t}$와 노이즈 없음 — 2점
- (d) 두 값 — 2점` },
      // 26.2
      { sec: '26.2', type: 'num', lv: 1, q: R`$X\sim\N(0,1)$, $Y=X+Z$ ($Z\sim\N(0,1)$ 독립)일 때 Tweedie 공식으로 $\E[X\mid Y=2]$를 구하시오.`, ans: '1', ansTex: R`2+1\cdot\big(-\tfrac22\big)=1`,
        sol: R`$p_Y=\N(0,2)$이므로 score는 $-\frac y2$이고 $\E[X\mid Y=2]=2+1\cdot(-1)=1$입니다. 가우시안 사후평균 $\frac{a}{a+\sigma^2}y=\frac12\cdot2$와 같습니다.` },
      { sec: '26.2', type: 'num', lv: 1, q: R`앞 문제에서 Tweedie 분산 공식으로 $\Var[X\mid Y=2]$를 구하시오.`, ans: '0.5', ansTex: R`1\cdot\big(1+1\cdot(-\tfrac12)\big)=0.5`,
        sol: R`score의 미분은 $-\frac12$이므로 $\Var=\sigma^2(1+\sigma^2\cdot(-\frac12))=\frac12$입니다. 관측값 $y$와 상관없이 일정한 것은 가우시안 사전분포에서만 그렇습니다.` },
      { sec: '26.2', type: 'num', lv: 2, q: R`$X$가 $\pm2$를 반반의 확률로 갖고 $Y=X+Z$일 때 $\E[X\mid Y=0.5]$는?`, ans: '2*tanh(1)', ansTex: R`2\tanh1\approx1.523`,
        sol: R`score가 $-y+2\tanh2y$이므로 $\E[X\mid Y=y]=y+(-y+2\tanh2y)=2\tanh2y$이고, $y=0.5$에서 $2\tanh1\approx1.523$입니다. $y$가 $0.5$뿐인데도 짐작은 데이터 점 $2$ 쪽으로 많이 끌려갑니다.` },
      { sec: '26.2', type: 'num', lv: 2, quiz: 'q3-p2', q: R`$X_0$은 확률 $\frac14$로 $-2$, $\frac34$로 $+2$이고 $X_t=\frac12X_0+\varepsilon$ ($\varepsilon\sim\N(0,1)$ 독립)이다. 주변 score가 $\frac{d}{dx}\log p_t(0)=\frac12$일 때 Tweedie 공식으로 $\E[X_0\mid X_t=0]$을 구하시오.`, ans: '1', ansTex: R`\frac1{1/2}\big(0+1\cdot\tfrac12\big)=1`,
        sol: R`$\gamma=\frac12$, $\sigma=1$이므로 $\E[X_0\mid X_t=0]=2(0+\frac12)=1$입니다. 직접 계산해도 $x_t=0$에서 두 가능도가 같아 사후확률이 사전확률과 같으므로 $-2\cdot\frac14+2\cdot\frac34=1$입니다. Quiz 3 문제 2의 숫자입니다.` },
      { sec: '26.2', type: 'mc', lv: 1, q: R`Tweedie 공식 $\E[X\mid Y=y]=y+\sigma^2\nabla_y\log p_Y(y)$ ($\gamma=1$)로 노이즈를 제거하는 데 필요한 것은?`,
        choices: [R`노이즈 낀 분포 $p_Y$의 score와 노이즈 크기 $\sigma$`, R`깨끗한 분포 $p_X$의 밀도`, R`$p_X$와 $p_Y$의 정규화 상수`, R`깨끗한 표본 $X$ 자체`], ans: 0,
        sol: R`공식에 들어가는 것은 $\sigma$와 $\nabla\log p_Y$뿐입니다. score는 정규화 상수를 몰라도 되고, DSM으로 노이즈 낀 표본에서 배울 수 있습니다. 그래서 score 신경망이 곧 노이즈 제거기입니다.` },
      { sec: '26.2', type: 'mc', lv: 2, q: R`Tweedie 평균의 증명에서 항 (II) $\int x\,p_X(x)\phi_\sigma(y-x)\,dx$를 $p_Y(y)\E[X\mid Y=y]$로 바꾸는 데 쓰는 사실은?`,
        choices: [R`$p_X(x)\phi_\sigma(y-x)=p_{X,Y}(x,y)=p_Y(y)\,p_{X\mid Y}(x\mid y)$`, R`$\phi_\sigma$가 짝함수라는 것`, R`$\nabla_y\phi_\sigma(y-x)=-\frac{y-x}{\sigma^2}\phi_\sigma(y-x)$`, R`$X$와 $Z$가 독립이라 $\E[XZ]=0$이라는 것`], ans: 0,
        sol: R`$\phi_\sigma(y-x)=p_{Y\mid X}(y\mid x)$이므로 곱은 결합 밀도이고, 이를 $p_Y\,p_{X\mid Y}$로 다시 쓰면 $\int x\,p_{X\mid Y}(x\mid y)dx=\E[X\mid Y=y]$가 나옵니다. 미분 공식은 그 앞 단계에서 쓰입니다.` },
      { sec: '26.2', type: 'open', lv: 3, proof: true, quiz: true, q: R`$Y=X+\sigma Z$, $X\sim p_X$, $Z\sim\N(\mathbf 0,I_d)$는 $X$와 독립이고 $\phi_\sigma$는 $\N(\mathbf 0,\sigma^2I_d)$의 밀도이다. (a) $p_Y(y)=\int p_X(x)\phi_\sigma(y-x)\,dx$임을 보이시오. (b) $\E[X\mid Y=y]=y+\sigma^2\nabla_y\log p_Y(y)$를 증명하시오. (c) $Y=\gamma X+\sigma Z$이면 $\E[X\mid Y]=\frac1\gamma\big(Y+\sigma^2\nabla\log p_Y(Y)\big)$임을 (b)에서 이끌어 내시오. (d) $X\sim\N(0,a)$ ($d=1$)에서 (b)를 확인하시오.`,
        sol: R`**(a)** $X=x$이면 $Y=x+W$, $W\sim\N(\mathbf 0,\sigma^2I)$이므로 $p_{Y\mid X}(y\mid x)=p_W(y-x)=\phi_\sigma(y-x)$이고 $p_Y(y)=\int p_{Y\mid X}(y\mid x)p_X(x)\,dx$입니다.
**(b)** 적분 안에서 미분하면 $\nabla_yp_Y=\int p_X(x)\big(-\frac{y-x}{\sigma^2}\big)\phi_\sigma(y-x)\,dx=-\frac1{\sigma^2}\big(y\,p_Y(y)-\int x\,p_X\phi_\sigma\,dx\big)$. $p_X(x)\phi_\sigma(y-x)=p_Y(y)p_{X\mid Y}(x\mid y)$이므로 둘째 적분은 $p_Y(y)\E[X\mid Y=y]$. $p_Y$로 나누면 $\nabla\log p_Y=\frac{\E[X\mid y]-y}{\sigma^2}$.
**(c)** $X'=\gamma X$에 (b)를 쓰면 $\E[\gamma X\mid Y]=Y+\sigma^2\nabla\log p_Y(Y)$이고, 조건부 평균은 선형이므로 $\gamma$로 나눕니다.
**(d)** $p_Y=\N(0,a+\sigma^2)$, score $-\frac{y}{a+\sigma^2}$이므로 $y-\frac{\sigma^2y}{a+\sigma^2}=\frac{a}{a+\sigma^2}y$로 가우시안 사후평균과 같습니다.`,
        rubric: R`- (a) 조건부 밀도 $\phi_\sigma(y-x)$와 주변화 — 2점
- (b) 미분, (I)·(II) 나누기, 결합 밀도 항등식, $p_Y$로 나누기 — 5점
- (c) $\gamma X$에 적용 — 1점
- (d) 가우시안 확인 — 2점` },
      { sec: '26.2', type: 'open', lv: 3, proof: true, q: R`판서가 ‘D.I.Y.’로 남긴 분산 공식을 유도한다. $Y=X+\sigma Z$일 때 (a) $\nabla_y^2\phi_\sigma(y-x)=\big(\frac{(y-x)(y-x)^T}{\sigma^4}-\frac{I}{\sigma^2}\big)\phi_\sigma(y-x)$임을 보이시오. (b) $\Var[X\mid Y=y]=\sigma^2\big(I+\sigma^2\nabla_y^2\log p_Y(y)\big)$를 증명하시오. (c) $X$가 $\pm2$를 반반으로 갖고 $\sigma=1$일 때 $\Var[X\mid Y=y]=4\,\sech^2(2y)$임을 공식과 직접 계산으로 확인하시오.`,
        sol: R`**(a)** $\nabla_y\phi_\sigma(y-x)=-\frac{y-x}{\sigma^2}\phi_\sigma$를 한 번 더 미분하면 곱의 미분으로 $-\frac{I}{\sigma^2}\phi_\sigma+\frac{(y-x)(y-x)^T}{\sigma^4}\phi_\sigma$입니다.
**(b)** (a)를 적분하고 $p_Y$로 나누면 $\frac{\nabla^2p_Y}{p_Y}=\frac{\E[(X-y)(X-y)^T\mid y]}{\sigma^4}-\frac{I}{\sigma^2}$. $\nabla^2\log p=\frac{\nabla^2p}p-\frac{\nabla p}p\frac{\nabla p^T}p$이고 $\frac{\nabla p_Y}{p_Y}=\frac{\E[X\mid y]-y}{\sigma^2}$이므로 $\nabla^2\log p_Y=\frac{\Cov[X\mid y]}{\sigma^4}-\frac I{\sigma^2}$ (상수 $y$만큼 옮겨도 공분산은 같다). 정리하면 주장한 식입니다.
**(c)** score $-y+2\tanh2y$의 미분은 $-1+4\sech^22y$이므로 $\Var=1+(-1+4\sech^22y)=4\sech^22y$. 직접: $X^2=4$이므로 $\Var=4-(2\tanh2y)^2=4\sech^22y$.`,
        rubric: R`- (a) 둘째 미분 — 2점
- (b) $\nabla^2\log p$의 분해와 공분산으로 묶기 — 5점
- (c) 두 계산 — 3점` },
      // 26.3
      { sec: '26.3', type: 'num', lv: 1, q: R`$\beta_1=0.1$, $\beta_2=0.2$, $\beta_3=0.5$일 때 $\bar\alpha_3$은?`, ans: '0.36', ansTex: R`0.9\cdot0.8\cdot0.5=0.36`,
        sol: R`$\alpha_t=1-\beta_t$를 곱하면 $\bar\alpha_3=0.9\cdot0.8\cdot0.5=0.36$입니다.` },
      { sec: '26.3', type: 'num', lv: 1, q: R`$\bar\alpha_t=0.36$, $x_0=2$, $\varepsilon=-0.5$일 때 한 번에 뽑은 $x_t$는?`, ans: '0.8', ansTex: R`0.6\cdot2+0.8\cdot(-0.5)=0.8`,
        sol: R`$\sqrt{\bar\alpha_t}=0.6$, $\sqrt{1-\bar\alpha_t}=0.8$이므로 $x_t=1.2-0.4=0.8$입니다.` },
      { sec: '26.3', type: 'num', lv: 2, q: R`$\Var(X_0)=4$이고 $\bar\alpha_t=0.36$일 때 $\Var(X_t)$는? (1차원)`, ans: '2.08', ansTex: R`0.36\cdot4+0.64=2.08`,
        sol: R`$X_t=\sqrt{\bar\alpha_t}X_0+\sqrt{1-\bar\alpha_t}\,\varepsilon$에서 두 항이 독립이므로 $\Var(X_t)=0.36\cdot4+0.64=2.08$입니다. $\Var(X_0)=1$이었다면 정확히 $1$로 유지됩니다.` },
      { sec: '26.3', type: 'num', lv: 2, q: R`$\beta_t=0.01$로 고정한 일정에서 $\bar\alpha_{100}$은?`, ans: '0.99^100', ansTex: R`0.99^{100}\approx0.366`,
        sol: R`$\bar\alpha_{100}=0.99^{100}\approx e^{-1.005}\approx0.366$입니다. 100걸음 뒤에도 데이터의 몫 $\sqrt{\bar\alpha}\approx0.61$이 남아 있습니다.` },
      { sec: '26.3', type: 'mc', lv: 1, q: R`두 걸음을 합칠 때 쓰는 ‘가우시안의 합’ $U_1+U_2\sim\N(\mathbf 0,(\sigma_1^2+\sigma_2^2)I)$가 성립하기 위해 꼭 필요한 조건은?`,
        choices: [R`$U_1$과 $U_2$가 독립이다`, R`$\sigma_1=\sigma_2$이다`, R`$U_1$과 $U_2$의 평균이 같다`, R`차원이 1이다`], ans: 0,
        sol: R`독립이 아니면 분산이 더해지지 않습니다. 예를 들어 $U_2=-U_1$이면 합은 $0$입니다. DDPM에서는 $Z_{t-1}$과 $Z_t$가 독립이라 성립합니다.` },
      { sec: '26.3', type: 'mc', lv: 2, q: R`DDPM의 닫힌 식 $q(X_t\mid X_0)$를 14주차 월요일의 $X_t\overset{D}{=}\gamma_tX_0+\sigma_t\varepsilon$ 꼴로 볼 때 옳은 것은?`,
        choices: [R`$\gamma_t=\sqrt{\bar\alpha_t}$, $\sigma_t=\sqrt{1-\bar\alpha_t}$이고, $\Var(X_0)=1$이면 분산이 유지되는 VP 종류이다`, R`$\gamma_t=1$, $\sigma_t^2=\sum_s\beta_s$인 VE 종류이다`, R`$\gamma_t=\bar\alpha_t$, $\sigma_t=1-\bar\alpha_t$이다`, R`$\gamma_t=\sqrt{\alpha_t}$, $\sigma_t=\sqrt{\beta_t}$이다`], ans: 0,
        sol: R`$q(X_t\mid X_0)=\N(\sqrt{\bar\alpha_t}X_0,(1-\bar\alpha_t)I)$이므로 표준편차는 $\sqrt{1-\bar\alpha_t}$입니다. $\sqrt{\alpha_t}$, $\sqrt{\beta_t}$는 한 걸음의 값입니다.` },
      { sec: '26.3', type: 'open', lv: 3, proof: true, quiz: true, q: R`DDPM forward 사슬 $X_t=\sqrt{\alpha_t}X_{t-1}+\sqrt{1-\alpha_t}\,Z_t$ ($Z_t\sim\N(\mathbf 0,I)$는 $X_0,Z_1,\dots,Z_{t-1}$과 독립)를 생각한다. (a) $X_t$를 $X_{t-2}$와 노이즈 하나로 쓰시오. 어떤 사실을 쓰는지 밝히시오. (b) 귀납법으로 $X_t\mid X_0\sim\N(\sqrt{\bar\alpha_t}X_0,(1-\bar\alpha_t)I)$를 증명하시오. (c) $\beta_1=0.1$, $\beta_2=0.2$, $x_0=1$, $\varepsilon=0.5$에서 $x_2$를 구하시오.`,
        sol: R`**(a)** $X_{t-1}$을 대입하면 $X_t=\sqrt{\alpha_t\alpha_{t-1}}X_{t-2}+\sqrt{\alpha_t(1-\alpha_{t-1})}Z_{t-1}+\sqrt{1-\alpha_t}Z_t$. 두 노이즈는 독립인 평균 $0$ 가우시안이므로 합은 분산 $\alpha_t-\alpha_t\alpha_{t-1}+1-\alpha_t=1-\alpha_t\alpha_{t-1}$의 가우시안입니다: $X_t=\sqrt{\alpha_t\alpha_{t-1}}X_{t-2}+\sqrt{1-\alpha_t\alpha_{t-1}}\,\bar Z$.
**(b)** $t=1$은 정의 그대로입니다($\bar\alpha_1=\alpha_1$). $X_{t-1}=\sqrt{\bar\alpha_{t-1}}X_0+\sqrt{1-\bar\alpha_{t-1}}\,\varepsilon'$ ($\varepsilon'$은 $Z_1,\dots,Z_{t-1}$의 함수)라 하면 $X_t=\sqrt{\bar\alpha_t}X_0+\sqrt{\alpha_t(1-\bar\alpha_{t-1})}\varepsilon'+\sqrt{1-\alpha_t}Z_t$. $Z_t$는 $\varepsilon'$, $X_0$과 독립이므로 노이즈의 분산은 $\alpha_t-\bar\alpha_t+1-\alpha_t=1-\bar\alpha_t$입니다. $X_0$을 고정하면 $\N(\sqrt{\bar\alpha_t}X_0,(1-\bar\alpha_t)I)$.
**(c)** $\bar\alpha_2=0.72$, $x_2=\sqrt{0.72}+\sqrt{0.28}\cdot0.5\approx1.113$.`,
        rubric: R`- (a) 대입과 독립 가우시안의 합(독립 명시) — 3점
- (b) 귀납의 시작과 단계, 분산 계산 — 5점
- (c) 값 — 2점` },
      // 26.4
      { sec: '26.4', type: 'num', lv: 1, q: R`모든 $t$에서 $p_t=\N(0,1)$이고 $\beta_t=0.19$일 때 $\mu(x_t,t)=\frac1{\sqrt{1-\beta_t}}\big(x_t+\beta_t\nabla\log p_t(x_t)\big)$를 $x_t=2$에서 구하시오.`, ans: '1.8', ansTex: R`\frac{2-0.38}{0.9}=1.8`,
        sol: R`score가 $-x$이므로 $\mu=\frac{2-0.19\cdot2}{0.9}=\frac{1.62}{0.9}=1.8=\sqrt{\alpha_t}\,x_t$로, 정확한 역방향 평균과 같습니다.` },
      { sec: '26.4', type: 'num', lv: 2, q: R`$p_t=\N(0,4)$이고 $\beta_t=0.19$일 때 $\mu(x_t,t)$를 $x_t=2$에서 구하시오.`, ans: '(2-0.19*2/4)/0.9', ansTex: R`\frac{2-0.095}{0.9}\approx2.117`,
        sol: R`score는 $-\frac x4=-0.5$이므로 $\mu=\frac{2+0.19\cdot(-0.5)}{0.9}=\frac{1.905}{0.9}\approx2.117$입니다. 넓은 분포에서는 score가 약해 $\frac1{\sqrt{\alpha_t}}$로 펴는 효과가 더 큽니다.` },
      { sec: '26.4', type: 'mc', lv: 1, q: R`Tweedie 공식 $Y=\gamma X+\sigma Z$로 DDPM의 reverse 평균을 얻을 때의 대응으로 옳은 것은?`,
        choices: [R`$X\to X_{t-1}$, $Y\to X_t$, $\gamma=\sqrt{1-\beta_t}$, $\sigma^2=\beta_t$, $p_Y=p_t$`, R`$X\to X_t$, $Y\to X_{t-1}$, $\gamma=\sqrt{\beta_t}$, $\sigma^2=1-\beta_t$`, R`$X\to X_0$, $Y\to X_t$, $\gamma=\sqrt{1-\beta_t}$, $\sigma^2=\beta_t$`, R`$X\to X_{t-1}$, $Y\to X_t$, $\gamma=\sqrt{\bar\alpha_t}$, $\sigma^2=1-\bar\alpha_t$`], ans: 0,
        sol: R`forward 한 걸음 $X_t=\sqrt{1-\beta_t}X_{t-1}+\sqrt{\beta_t}Z_t$가 바로 $Y=\gamma X+\sigma Z$ 꼴입니다. 넷째 보기의 $\gamma=\sqrt{\bar\alpha_t}$, $\sigma^2=1-\bar\alpha_t$는 $X_0$에서 $X_t$로 한 번에 가는 값이라, $X_{t-1}$을 짐작할 때와 맞지 않습니다.` },
      { sec: '26.4', type: 'mc', lv: 2, q: R`reverse 모델 $p(X_{t-1}\mid X_t)\approx\N(\mu,\beta_tI)$에서 ‘$\beta_t$가 작다’는 조건이 하는 일로 옳은 것은?`,
        choices: [R`사후분포를 가우시안으로 보고 공분산 $\frac{\beta_t}{1-\beta_t}$를 $\beta_t$로 쓰는 근사를 정당화한다. 평균은 Tweedie로 정확하다`, R`평균 $\mu$의 Tweedie 공식이 성립하게 한다`, R`$p_t$를 가우시안으로 만든다`, R`$\bar\alpha_T$를 0으로 만든다`], ans: 0,
        sol: R`Tweedie 평균은 노이즈 크기와 상관없이 정확합니다. 근사는 사후분포의 모양(가우시안)과 공분산에만 들어가고, 둘 다 $\beta_t$가 작을수록 정확합니다.` },
      { sec: '26.4', type: 'num', lv: 2, q: R`$p_0=\N(0,4)$에서 $X_1=\sqrt{\alpha}X_0+\sqrt{\beta}Z$, $\beta=0.19$일 때 정확한 사후 분산 $\Var[X_0\mid X_1]=\frac{4\beta}{4\alpha+\beta}$는?`, ans: '0.76/3.43', ansTex: R`\frac{0.76}{3.43}\approx0.2216`,
        sol: R`$\frac{4\cdot0.19}{4\cdot0.81+0.19}=\frac{0.76}{3.43}\approx0.2216$입니다. 근사 $\beta=0.19$는 이보다 $14\,\%$ 작습니다. $\beta=0.01$이면 $0.01008$ 대 $0.01$로 거의 같습니다.` },
      { sec: '26.4', type: 'open', lv: 3, proof: true, quiz: true, q: R`(a) 작은 $\sigma$에서의 근사 $p_{X\mid Y}(x\mid y)\approx\N\big(\frac1\gamma(y+\sigma^2\nabla\log p_Y(y)),\frac{\sigma^2}{\gamma^2}I\big)$를 받아들이고, DDPM의 forward 걸음에 맞춰 $p(X_{t-1}\mid X_t)\approx\N(\mu(X_t,t),\beta_tI)$, $\mu(x_t,t)=\frac1{\sqrt{1-\beta_t}}\big(x_t+\beta_t\nabla\log p_t(x_t)\big)$를 유도하시오. 공분산을 $\beta_tI$로 쓰는 근거도 밝히시오. (b) $p_0=\N(0,1)$일 때 $(X_{t-1},X_t)$의 결합 분포로 정확한 역방향 분포를 구해 (a)와 비교하시오.`,
        sol: R`**(a)** $X_t=\sqrt{1-\beta_t}X_{t-1}+\sqrt{\beta_t}Z_t$이고 $Z_t$는 $X_{t-1}$과 독립이므로 $X\to X_{t-1}$, $Y\to X_t$, $\gamma=\sqrt{1-\beta_t}$, $\sigma^2=\beta_t$로 근사를 씁니다. $p_Y$는 $X_t$의 밀도 $p_t$입니다. 평균은 $\frac1{\sqrt{1-\beta_t}}(x_t+\beta_t\nabla\log p_t(x_t))=\mu(x_t,t)$이고, 공분산은 $\frac{\beta_t}{1-\beta_t}I=(\beta_t+O(\beta_t^2))I$이라 1차까지 $\beta_tI$입니다.
**(b)** 모든 $p_t=\N(0,1)$이고 $\Cov(X_{t-1},X_t)=\sqrt{\alpha_t}$이므로 $X_{t-1}\mid X_t\sim\N(\sqrt{\alpha_t}X_t,1-\alpha_t)=\N(\sqrt{\alpha_t}X_t,\beta_t)$. (a)는 $\frac{(1-\beta_t)x_t}{\sqrt{\alpha_t}}=\sqrt{\alpha_t}x_t$와 $\beta_t$로 정확히 같습니다.`,
        rubric: R`- (a) 대응($\gamma$, $\sigma^2$, $p_Y=p_t$, 독립) — 4점
- (a) 평균과 공분산의 근거 — 3점
- (b) 결합 가우시안으로 구한 정확한 분포와 비교 — 3점` },
      { sec: '26.4', type: 'open', lv: 2, proof: true, q: R`$Y=\gamma X+\sigma Z$에서 $p(x\mid y)\propto p_X(x)\exp\big(-\frac{\lVert y-\gamma x\rVert^2}{2\sigma^2}\big)$이다. (a) $\log p_X$를 $x^*=y/\gamma$ 근처에서 일차까지 전개해, 사후분포가 근사적으로 $\N\big(x^*+\frac{\sigma^2}{\gamma^2}\nabla\log p_X(x^*),\frac{\sigma^2}{\gamma^2}I\big)$임을 보이시오. (b) 1차원 $X\sim\N(0,a)$에서 정확한 사후 분산과 $\frac{\sigma^2}{\gamma^2}$의 비가 $1+O(\sigma^2)$임을 보이시오.`,
        sol: R`**(a)** $\lVert y-\gamma x\rVert^2=\gamma^2\lVert x-x^*\rVert^2$이고 $\log p_X(x)\approx\log p_X(x^*)+g^T(x-x^*)$, $g=\nabla\log p_X(x^*)$. 지수는 $-\frac{\gamma^2}{2\sigma^2}\lVert x-x^*\rVert^2+g^T(x-x^*)$이고 제곱을 완성하면 $-\frac{\gamma^2}{2\sigma^2}\lVert x-x^*-\frac{\sigma^2}{\gamma^2}g\rVert^2+$상수입니다. 버린 이차항은 폭 $\sigma/\gamma$ 안에서 $O(\sigma^2/\gamma^2)$로 작습니다.
**(b)** 정확한 사후 분산은 $\frac{a\sigma^2}{\gamma^2a+\sigma^2}$이므로 비는 $\frac{\gamma^2a}{\gamma^2a+\sigma^2}=1-\frac{\sigma^2}{\gamma^2a}+O(\sigma^4)$입니다.`,
        rubric: R`- (a) 일차 전개와 제곱 완성 — 6점
- (b) 정확한 분산과 비 — 4점` },
      // 26.5
      { sec: '26.5', type: 'num', lv: 1, q: R`DDPM에서 $\bar\alpha_t=0.64$이고 $\varepsilon_\theta(x_t,t)=0.3$이면 이에 해당하는 score $s_\theta(x_t,t)$는?`, ans: '-0.5', ansTex: R`-\frac{0.3}{\sqrt{0.36}}=-0.5`,
        sol: R`$\sigma_t=\sqrt{1-\bar\alpha_t}=0.6$이고 $s_\theta=-\varepsilon_\theta/\sigma_t=-0.5$입니다.` },
      { sec: '26.5', type: 'num', lv: 2, q: R`$x_t=2$, $\beta_t=0.19$, $\bar\alpha_t=0.64$, $\varepsilon_\theta=0.6$, $Z_t=0$일 때 DDPM 샘플링 한 걸음 $x_{t-1}$은?`, ans: '1.81/0.9', ansTex: R`\frac{2-0.19}{0.9}\approx2.011`,
        sol: R`$\frac{\beta_t}{\sqrt{1-\bar\alpha_t}}\varepsilon_\theta=\frac{0.19}{0.6}\cdot0.6=0.19$이므로 $x_{t-1}=\frac{2-0.19}{0.9}=\frac{1.81}{0.9}\approx2.011$입니다.` },
      { sec: '26.5', type: 'num', lv: 2, q: R`$\lambda_t=1$, $\beta_t=0.1$, $\bar\alpha_t=0.5$일 때 ε 손실의 가중치 $\tilde\lambda_t=\lambda_t\frac{\beta_t^2}{\alpha_t(1-\bar\alpha_t)}$는?`, ans: '0.01/0.45', ansTex: R`\frac{0.01}{0.9\cdot0.5}\approx0.0222`,
        sol: R`$\frac{0.01}{0.9\cdot0.5}=\frac{0.01}{0.45}\approx0.0222$입니다. 시각마다 크기가 크게 달라서 실제로는 $\tilde\lambda_t=1$인 simple 손실을 많이 씁니다.` },
      { sec: '26.5', type: 'mc', lv: 1, q: R`DDPM 학습 루프의 한 번 반복으로 옳은 것은?`,
        choices: [R`$X_0$, 정수 $t$, $\varepsilon$을 뽑고 $X_t=\sqrt{\bar\alpha_t}X_0+\sqrt{1-\bar\alpha_t}\varepsilon$를 만든 뒤 $\tilde\lambda_t\nabla_\theta\lVert\varepsilon_\theta(X_t,t)-\varepsilon\rVert^2$로 한 걸음`, R`$X_0$에서 $X_1,\dots,X_t$를 차례로 시뮬레이션한 뒤 $\lVert X_t-X_0\rVert^2$를 줄인다`, R`$X_T\sim\N(\mathbf 0,I)$에서 거꾸로 걸어 만든 표본과 데이터의 거리를 줄인다`, R`$\mu(X_t,t)$를 직접 계산해 $\lVert\mu-\mu_\theta\rVert^2$를 줄인다`], ans: 0,
        sol: R`한 번에 뽑기 덕분에 사슬을 시뮬레이션하지 않습니다. $\mu(X_t,t)$에는 모르는 $\nabla\log p_t$가 들어 있어 직접 계산할 수 없으므로, DSM으로 노이즈 예측 손실로 바꿉니다.` },
      { sec: '26.5', type: 'mc', lv: 2, q: R`$\mu(x_t,t)-\mu_\theta(x_t,t)$를 score로 쓴 것으로 옳은 것은?`,
        choices: [R`$\frac{\beta_t}{\sqrt{\alpha_t}}\big(\nabla\log p_t(x_t)-s_\theta(x_t,t)\big)$`, R`$\beta_t\big(\nabla\log p_t(x_t)-s_\theta(x_t,t)\big)$`, R`$\frac{1}{\sqrt{\alpha_t}}\big(\nabla\log p_t(x_t)-s_\theta(x_t,t)\big)$`, R`$\sqrt{\alpha_t}\,\beta_t\big(s_\theta(x_t,t)-\nabla\log p_t(x_t)\big)$`], ans: 0,
        sol: R`$x_t$ 항은 서로 지워지고 $\frac1{\sqrt{1-\beta_t}}\beta_t(\nabla\log p_t-s_\theta)$가 남습니다. $1-\beta_t=\alpha_t$입니다.` },
      { sec: '26.5', type: 'mc', lv: 2, q: R`$\beta$가 작을 때 DDPM의 forward 걸음 $X_t=\sqrt{1-\beta_t}X_{t-1}+\sqrt{\beta_t}Z_t$는 어떤 SDE의 Euler–Maruyama 걸음($\Delta t=1$)과 같아지는가?`,
        choices: [R`$dX=-\frac{\beta(t)}2X\,dt+\sqrt{\beta(t)}\,dW$`, R`$dX=-\beta(t)X\,dt+\beta(t)\,dW$`, R`$dX=\sqrt{\beta(t)}\,dW$`, R`$dX=-\sqrt{\beta(t)}X\,dt+dW$`], ans: 0,
        sol: R`$\sqrt{1-\beta}\approx1-\frac\beta2$이므로 $X_t-X_{t-1}\approx-\frac{\beta_t}2X_{t-1}+\sqrt{\beta_t}Z_t$입니다. OU의 $\beta$ 자리에 $\frac{\beta(t)}2$, $\sigma^2$ 자리에 $\beta(t)$가 들어간 VP 과정입니다.` },
      { sec: '26.5', type: 'open', lv: 3, proof: true, quiz: true, q: R`DDPM의 손실 $\mathcal L(\theta)=\sum_t\lambda_t\E_{X_t}\lVert\mu(X_t,t)-\mu_\theta(X_t,t)\rVert^2$를 다룬다. (a) $\lVert\mu-\mu_\theta\rVert^2=\frac{\beta_t^2}{\alpha_t}\lVert s_\theta-\nabla\log p_t\rVert^2$을 보이시오. (b) denoising score matching과 $s_\theta=-\varepsilon_\theta/\sqrt{1-\bar\alpha_t}$로, 손실이 상수 차이를 빼고 $\sum_t\tilde\lambda_t\E\lVert\varepsilon_\theta(\sqrt{\bar\alpha_t}X_0+\sqrt{1-\bar\alpha_t}\varepsilon,t)-\varepsilon\rVert^2$이 됨을 보이고 $\tilde\lambda_t$를 구하시오. (c) $\mu_\theta$를 $\varepsilon_\theta$로 써서 샘플링 한 걸음을 쓰시오. (d) $x_t=1$, $\beta_t=0.19$, $\bar\alpha_t=0.64$, $\varepsilon_\theta=0.3$, $Z_t=0$에서 (c)를 계산하시오.`,
        sol: R`**(a)** $\mu-\mu_\theta=\frac{\beta_t}{\sqrt{1-\beta_t}}(\nabla\log p_t-s_\theta)$이고 $1-\beta_t=\alpha_t$이므로 제곱하면 $\frac{\beta_t^2}{\alpha_t}\lVert s_\theta-\nabla\log p_t\rVert^2$.
**(b)** DSM에 의해 $\E_{X_t}\lVert s_\theta-\nabla\log p_t\rVert^2=\E_{X_0}\E_{X_t\mid X_0}\lVert s_\theta-\nabla\log q(X_t\mid X_0)\rVert^2+C$이고, $q$의 score는 $-\frac{X_t-\sqrt{\bar\alpha_t}X_0}{1-\bar\alpha_t}=-\frac{\varepsilon}{\sqrt{1-\bar\alpha_t}}$. $s_\theta=-\varepsilon_\theta/\sqrt{1-\bar\alpha_t}$를 넣으면 $\frac{\lVert\varepsilon_\theta-\varepsilon\rVert^2}{1-\bar\alpha_t}$이므로 $\tilde\lambda_t=\lambda_t\frac{\beta_t^2}{\alpha_t(1-\bar\alpha_t)}$.
**(c)** $\mu_\theta=\frac1{\sqrt{\alpha_t}}\big(x_t-\frac{\beta_t}{\sqrt{1-\bar\alpha_t}}\varepsilon_\theta\big)$, $x_{t-1}=\mu_\theta+\sqrt{\beta_t}Z_t$.
**(d)** $\frac{1-0.095}{0.9}\approx1.0056$.`,
        rubric: R`- (a) 차이와 $\frac{\beta_t^2}{\alpha_t}$ — 2점
- (b) DSM으로 바꾸기, 조건부 score, $\tilde\lambda_t$ — 5점
- (c) 샘플링 걸음 — 2점
- (d) 값 — 1점` },
    ],
  });
})();
