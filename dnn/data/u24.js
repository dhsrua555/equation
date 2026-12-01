/* 24 확률 미분방정식: 흐름, 브라운 운동, Fokker–Planck — 12주차 대체 영상 1(ODE·벡터장·흐름, Euler·Heun, 흐름 모델; 앞부분 VAE 마무리는 23단원),
   12주차 대체 영상 2(브라운 운동, ODE에서 SDE로, Itô 적분, Euler–Maruyama, OU 과정), 13주차 월요일 판서 1–5(Fokker–Planck, OU 과정의 조건부 분포) */
window.EM = window.EM || { chapters: [], exams: [] };
(function () {
  const R = String.raw;
  EM.chapters.push({
    n: 24, part: 'J', title: '확률 미분방정식: 흐름, 브라운 운동, Fokker–Planck', en: 'Stochastic Differential Equations: Flows, Brownian Motion, Fokker–Planck', ref: 'W12 월·수 · W13 월 필기 1–5', plot: 'ouband',
    fig: R`OU 과정 dX = −X dt + √2 dW를 X₀ = 3에서 출발시켰을 때의 분포. 옅은 선은 Euler–Maruyama로 뽑은 경로 일곱 개, 굵은 선은 평균 3e^(−t), 가는 진한 선 두 개는 평균 ± 2σ_t(σ_t² = 1 − e^(−2t))이다. 출발점의 흔적은 지수적으로 사라지고, 분포는 폭이 일정한 N(0, 1)의 띠로 모인다`,
    tagline: R`확산 모델의 언어인 미분방정식을 다룹니다. 벡터장을 따라 흐르는 ODE와 그 수치 해법에서 출발해, 브라운 운동으로 노이즈를 더한 SDE와 Itô 적분, Euler–Maruyama 방법을 거쳐, 데이터를 가우시안 노이즈로 바꾸는 OU 과정과 밀도의 변화를 적는 Fokker–Planck 방정식까지 갑니다.`,
    summary: R`11/16·11/18 수업을 대신한 12주차 영상 두 편과 11/23 수업의 내용입니다. 첫 영상은 VAE를 마무리한 뒤([[ch23:23.6|23.6절]]–[[ch23:23.7|23.7절]]) 'Diffusion Model' 판서에서 궤적, 벡터장, 흐름 $\psi_t$를 정의하고 $u_t(x)=-\theta x$의 흐름 $e^{-\theta t}x_0$, Euler·Heun 방법, 흐름 모델을 소개했습니다. 둘째 영상은 브라운 운동을 정의하고 Euler 한 걸음에 노이즈를 더해 SDE $dX_t=u_t(X_t)\,dt+\sigma_t\,dW_t$를 만든 뒤, Itô 적분과 Euler–Maruyama 방법, OU 과정을 다뤘습니다. 11/23 판서는 시험 함수와 테일러 전개로 Fokker–Planck 방정식을 유도하고, Itô 등거리로 OU 과정의 조건부 분포 $\N\big(e^{-\beta t}X_0,\frac{\sigma^2}{2\beta}(1-e^{-2\beta t})\big)$를 구했습니다. 판서가 진술만 한 Itô 적분의 성질, Euler·Heun의 오차 차수, OU의 정상 분포는 증명을 채웠습니다.`,
    goals: [
      R`궤적, 벡터장, 흐름을 정의하고 $u_t(x)=-\theta x$의 흐름이 $e^{-\theta t}x_0$임을 확인할 수 있다`,
      R`Euler 방법과 Heun 방법으로 ODE를 한 걸음씩 풀고, 두 방법의 오차 차수를 비교할 수 있다`,
      R`브라운 운동의 정의를 쓰고, 시뮬레이션의 걸음이 $\sqrt h$에 비례하는 이유와 $\Cov(W_s,W_t)=\min(s,t)$를 설명할 수 있다`,
      R`Euler 한 걸음에서 SDE를 만들고, Itô 적분을 왼쪽 끝 리만 합으로 정의하며 평균 $0$과 Itô 등거리를 쓸 수 있다`,
      R`Euler–Maruyama 방법으로 SDE를 시뮬레이션하고, 한 걸음의 조건부 분포를 쓸 수 있다`,
      R`OU 과정의 조건부 평균과 분산 $\frac{\sigma^2}{2\beta}(1-e^{-2\beta t})$를 Itô 등거리와 Euler–Maruyama 점화식으로 유도할 수 있다`,
      R`시험 함수와 테일러 전개로 Fokker–Planck 방정식을 유도하고, 모멘트 방정식과 OU의 정상 분포를 확인할 수 있다`,
    ],
    secTitles: { '24.1': 'ODE와 흐름', '24.2': 'Euler와 Heun', '24.3': '브라운 운동', '24.4': 'SDE와 Itô 적분', '24.5': 'Euler–Maruyama', '24.6': 'OU 과정', '24.7': 'Fokker–Planck' },
    sections: [
      { k: '24.1', src: 'W12 월 영상', title: 'ODE, 벡터장, 흐름', body: R`
:::idea 쉽게 말하면
남은 학기의 주제인 확산 모델(diffusion model)은 노이즈를 조금씩 더해 이미지를 망가뜨리는 과정과, 그 과정을 거꾸로 돌려 노이즈에서 이미지를 만드는 과정으로 이루어집니다. 두 과정은 모두 시간에 따라 움직이는 점, 곧 미분방정식으로 씁니다. 먼저 노이즈가 없는 ODE부터 봅니다. 벡터장은 공간의 모든 점에 화살표를 하나씩 꽂아 둔 것이고, ODE의 해는 그 화살표를 따라 흘러가는 입자의 길입니다.
:::

**영상 앞부분.** 12주차 첫 영상의 앞 23분은 VAE의 남은 계산(가우시안 KL의 닫힌 형태, 최종 손실 (3), 재매개변수화)이며 [[ch23:23.6|23.6절]]과 [[ch23:23.7|23.7절]]에 정리되어 있습니다. 이 단원은 그 뒤의 'Diffusion Model' 판서부터 시작합니다. 교수님은 SDE 자체를 배우려는 것이 아니라 SDE를 이용하는 확산 모델을 배우려는 것이라고 했습니다.

:::hand 수업 필기 — 궤적, 벡터장, 흐름
궤적(trajectory)은 시각마다 점을 하나 주는 함수 $X:[0,1]\to\R^d$, $t\mapsto X_t$이고, 벡터장(vector field)은 $u:\R^d\times[0,1]\to\R^d$, $(x,t)\mapsto u_t(x)$입니다. ODE는 궤적에 ‘$x_0$에서 출발해 벡터장의 선을 따라가라’는 조건을 겁니다.
$$\frac{d}{dt}X_t=u_t(X_t),\qquad X_0=x_0$$
둘째 식이 초기 조건입니다. 판서는 뒤의 SDE와 모양을 맞추려고 이것을 $dX_t=u_t(X_t)\,dt$로도 씁니다. 흐름(flow) $\psi:\R^d\times[0,1]\to\R^d$, $(x_0,t)\mapsto\psi_t(x_0)$은 모든 출발점에 대해 한꺼번에 푼 해입니다.
$$\frac{d}{dt}\psi_t(x_0)=u_t(\psi_t(x_0)),\qquad\psi_0(x_0)=x_0$$
궤적은 $X_t=\psi_t(x_0)$로 다시 얻습니다.
:::

:::key ODE와 흐름
벡터장 $u_t(x)$에 대해 ODE $\frac{d}{dt}X_t=u_t(X_t)$, $X_0=x_0$의 해는 궤적이고, 흐름 $\psi_t$는 $\frac{d}{dt}\psi_t(x_0)=u_t(\psi_t(x_0))$, $\psi_0(x_0)=x_0$을 만족하는 사상이다. $u$가 연속 미분 가능하고 도함수가 유계이면 해는 존재하고 유일하며 흐름으로 주어진다(Picard–Lindelöf 정리, 증명은 다루지 않음).
:::

**예: 원점으로 끌려가는 흐름.** $\theta>0$이고 $u_t(x)=-\theta x$이면 $\psi_t(x_0)=e^{-\theta t}x_0$입니다. 초기 조건은 $\psi_0(x_0)=e^0x_0=x_0$이고, 미분하면 $\frac{d}{dt}\psi_t(x_0)=-\theta e^{-\theta t}x_0=-\theta\psi_t(x_0)=u_t(\psi_t(x_0))$입니다. 모든 점이 지수적으로 원점에 다가가고, 원점까지의 거리가 반으로 주는 데 $\ln2/\theta$의 시간이 걸립니다. 판서는 이것을 ‘나중에 다시 부를 유명한 사상’이라 했고, 24.6절 OU 과정의 끌어당기는 항이 바로 이 벡터장입니다.

:::fig flowfield
:::

**흐름 모델.** 단순한 분포 $p_{init}$(보통 가우시안)를 복잡한 $p_{data}$로 바꾸는 것이 목표라면 ODE를 시뮬레이션하는 것이 자연스러운 선택입니다. $X_0\sim p_{init}$에서 출발해 신경망 벡터장 $u^\theta_t:\R^d\times[0,1]\to\R^d$를 따라 흐르게 하고, 궤적의 끝점이 $p_{data}$를 따르도록, 곧 $\psi^\theta_1(X_0)\sim p_{data}$가 되도록 $\theta$를 학습합니다. 확산 모델은 이 흐름에 노이즈를 더한 SDE 판이고, ODE는 뒤에 DDIM과 flow matching에서 다시 나옵니다.

:::ex 예제 1 — 흐름 확인하기
(a) $u_t(x)=-2x$, $x_0=3$일 때 $t=0.5$의 위치는? (b) 시간에만 의존하는 벡터장 $u_t(x)=t$의 흐름을 구하고 ODE를 만족하는지 확인하라.
---
(a) $\psi_{0.5}(3)=3e^{-1}\approx1.104$입니다. (b) $u$가 $x$에 의존하지 않으므로 그대로 적분해 $\psi_t(x_0)=x_0+\frac{t^2}2$입니다. $\psi_0(x_0)=x_0$이고 $\frac{d}{dt}\psi_t(x_0)=t=u_t(\psi_t(x_0))$이므로 흐름입니다. 모든 점이 같은 거리만큼 평행 이동합니다.
:::

### 더 깊이

정리의 ‘도함수가 유계’라는 조건이 왜 필요한지는 $u(x)=x^2$, $x_0=1$에서 보입니다. 해는 $X_t=\frac1{1-t}$이고 $t\to1$에서 무한대로 터지므로 $[0,1]$ 전체에서는 해가 없습니다. 도함수 $2x$가 유계가 아니어서 멀리 간 점일수록 더 빨리 밀려나기 때문입니다. 반대로 $u(x)=\sqrt{\lvert x\rvert}$, $x_0=0$은 연속이지만 $0$에서 미분 가능하지 않아, $X_t=0$과 $X_t=\frac{t^2}4$가 모두 해가 되어 유일성이 깨집니다.
` },
      { k: '24.2', src: 'W12 월 영상', title: 'Euler 방법과 Heun 방법', body: R`
:::idea 쉽게 말하면
대부분의 벡터장은 흐름을 식으로 쓸 수 없어서, 시간을 작은 간격 $h$로 잘라 한 걸음씩 따라갑니다. Euler 방법은 지금 자리의 화살표만 보고 $h$만큼 가고, Heun 방법은 일단 가 본 자리의 화살표도 본 뒤 두 화살표의 평균으로 다시 갑니다. 벡터장을 한 번 더 계산하는 대신 훨씬 정확합니다.
:::

:::hand 수업 필기 — 수치 방법
일반적으로 $\psi_t$는 식으로 계산할 수 없으므로($u_t$가 단순하지 않을 수 있으므로) 수치 방법으로 시뮬레이션해야 합니다. 간격을 $h=\frac1n>0$으로 두고 $X_0=x_0$에서 $t=0,h,\dots,1-h$에 대해 되풀이합니다. 가장 단순한 Euler 방법은
$$X_{t+h}=X_t+h\,u_t(X_t)$$
입니다. Heun 방법은 먼저 예측하고 두 화살표의 평균으로 보정합니다.
$$X'_{t+h}=X_t+h\,u_t(X_t),\qquad X_{t+h}=X_t+\frac h2\big(u_t(X_t)+u_{t+h}(X'_{t+h})\big)$$
교수님은 확산 모델에서 ODE를 푸는 과정이 핵심이라고 했습니다.
:::

:::key Euler 방법과 Heun 방법
간격 $h$로 $X_{t+h}=X_t+h\,u_t(X_t)$를 되풀이하는 것이 Euler 방법이고, 예측 $X'_{t+h}=X_t+h\,u_t(X_t)$ 뒤 보정 $X_{t+h}=X_t+\frac h2\big(u_t(X_t)+u_{t+h}(X'_{t+h})\big)$를 되풀이하는 것이 Heun 방법이다. 한 걸음의 오차는 Euler가 $O(h^2)$, Heun이 $O(h^3)$이고, 시각 $1$까지 $1/h$걸음을 쌓은 오차는 Euler가 $O(h)$, Heun이 $O(h^2)$이다.
:::

**어디서 차이가 나는가.** 참 해의 테일러 전개 $X_{t+h}=X_t+hX'_t+\frac{h^2}2X''_t+O(h^3)$과 비교하면 Euler는 $h^2$ 항을 통째로 버립니다. Heun은 끝점의 화살표 $u_{t+h}(X'_{t+h})\approx u_t+h\,X''_t$를 섞어 평균을 내므로 $\frac{h^2}2X''_t$까지 맞습니다. 판서는 오차 차수를 말하지 않았고, 증명은 증명 페이지에 있습니다. 걸음 수가 $1/h$이므로 한 걸음의 오차에 $1/h$를 곱하면 전체 오차의 차수가 나옵니다.

:::fig eulerheun
:::

:::ex 예제 2 — 한 걸음
$u_t(x)=-x$, $x_0=1$, $h=0.5$일 때 Euler와 Heun의 한 걸음을 계산하고 참값 $e^{-0.5}$와 비교하라.
---
Euler는 $X_{0.5}=1+0.5\cdot(-1)=0.5$입니다. Heun은 예측 $X'_{0.5}=0.5$, 보정 $X_{0.5}=1+0.25\big(-1+(-0.5)\big)=0.625$입니다. 참값 $e^{-0.5}\approx0.6065$에 대해 오차는 $0.107$과 $0.018$로 Heun이 약 여섯 배 작습니다.
:::

:::ex 예제 3 — 간격을 반으로
같은 ODE를 $t=1$까지 풀 때 $h=0.5$와 $h=0.25$에서 두 방법의 오차를 비교하라.
---
$u=-x$에서 Euler 한 걸음은 $X\mapsto(1-h)X$, Heun 한 걸음은 $X\mapsto(1-h+\frac{h^2}2)X$이므로 $X_1=(1-h)^{1/h}$과 $(1-h+\frac{h^2}2)^{1/h}$입니다. 참값 $e^{-1}\approx0.3679$와 비교하면 Euler는 $0.2500$(오차 $0.1179$)과 $0.3164$(오차 $0.0515$), Heun은 $0.3906$(오차 $0.0227$)과 $0.3725$(오차 $0.0047$)입니다. 간격을 반으로 줄이면 Euler의 오차는 약 $2.3$배, Heun의 오차는 약 $4.9$배 줄어 각각 $O(h)$와 $O(h^2)$에 가깝습니다.
:::

### 더 깊이

$X_{t+h}-X_t=\int_t^{t+h}u_s(X_s)\,ds$로 쓰면 Euler는 이 적분을 왼쪽 끝 값 하나로 어림하고, Heun은 양 끝 값의 평균, 곧 사다리꼴 공식으로 어림합니다. 다만 오른쪽 끝의 $X_{t+h}$를 아직 모르므로 Euler로 먼저 예측해 그 자리에 씁니다. 확산 모델의 결정적 샘플러 가운데에는 같은 계산량에서 더 정확하다는 이유로 Heun 방법을 쓰는 것도 있습니다.
` },
      { k: '24.3', src: 'W12 수 영상', title: '브라운 운동', body: R`
:::idea 쉽게 말하면
브라운 운동은 걸음이 한없이 작고 잦은 취객의 걸음입니다. 매 순간 무작위로 흔들리지만 경로는 끊기지 않고, 지나간 흔들림은 앞으로의 흔들림에 아무 정보도 주지 않습니다. 퍼짐(분산)이 시간에 비례해 자라므로, 한 걸음의 크기는 시간 간격이 아니라 그 제곱근에 비례합니다.
:::

:::hand 수업 필기 — 확률 과정과 브라운 운동
SDE는 ODE의 결정적 궤적을 확률적으로 넓힌 것입니다. 확률 과정 $(X_t)_{0\le t\le1}$은 시각마다 확률변수 $X_t$가 있는 것이고, 한 번 뽑을 때마다 무작위 궤적 $X:[0,1]\to\R^d$가 하나 나옵니다. 같은 과정을 두 번 시뮬레이션하면 다른 결과가 나올 수 있습니다. 브라운 운동(Wiener 과정) $W=(W_t)_{0\le t\le1}$은 $W_0=0$이고 $t\mapsto W_t$가 연속이며 다음을 만족합니다.

(i) 정규 증분: $0\le s<t$이면 $W_t-W_s\sim\N(0,(t-s)I_d)$. 분산이 시간에 선형으로 자랍니다.

(ii) 독립 증분: $0\le t_0<t_1<\dots<t_n=1$이면 $W_{t_1}-W_{t_0},\dots,W_{t_n}-W_{t_{n-1}}$이 서로 독립입니다.

시뮬레이션은 $W_0=0$에서 $W_{t+h}=W_t+\sqrt h\,\epsilon_t$, $\epsilon_t\sim\N(0,I_d)$로 합니다. (i)에서 $W_{t+h}-W_t\sim\N(0,hI_d)$이고 $\Var(\sqrt h\,\epsilon_t)=hI_d$이기 때문입니다.
:::

:::key 브라운 운동
$W_0=0$, 연속 경로, 증분 $W_t-W_s\sim\N(0,(t-s)I)$, 겹치지 않는 구간의 증분은 독립이다. 간격 $h$의 시뮬레이션은 $W_{t+h}=W_t+\sqrt h\,\epsilon$, $\epsilon\sim\N(0,I)$이다. 1차원에서 $\E[W_t]=0$, $\Var(W_t)=t$, $\Cov(W_s,W_t)=\min(s,t)$이다.
:::

**왜 $\sqrt h$인가.** 독립인 걸음을 더하면 표준편차가 아니라 분산이 더해집니다. 간격 $h$로 $n=t/h$걸음을 가면 분산은 $n\cdot h=t$로 간격과 상관없이 같습니다. 걸음을 $h\,\epsilon$으로 두면 분산이 $n h^2=th\to0$이 되어 흔들림이 사라지고, $\epsilon$으로 두면 분산 $n=t/h$가 무한대로 갑니다. 극한이 살아남는 크기는 $\sqrt h$뿐입니다.

**크기 감.** $\Delta W\sim\sqrt{\Delta t}$이므로 $(\Delta W)^2$은 $\Delta t$와 같은 차수입니다. 보통의 미적분에서는 $(\Delta t)^2$을 버리지만 여기서는 $(\Delta W)^2$을 버릴 수 없고, 실제로 $\sum_k(\Delta W_k)^2$은 $t$로 모입니다(증명 페이지). 24.7절의 Fokker–Planck 방정식에 이계도함수가 나타나는 이유가 이것입니다.

:::fig bmpaths
:::

:::ex 예제 4 — 공분산, 확률, 시뮬레이션
1차원 브라운 운동에서 (a) $\Cov(W_1,W_3)$, (b) $P(W_4>2)$, (c) $h=0.25$로 시뮬레이션할 때 뽑힌 잡음이 $\epsilon=(1,-0.5,0.2,0.8)$이면 $W_1$은?
---
(a) $W_3=W_1+(W_3-W_1)$이고 둘째 항은 $W_1$과 독립이므로 $\Cov(W_1,W_3)=\Var(W_1)=1=\min(1,3)$입니다. (b) $W_4\sim\N(0,4)$의 표준편차가 $2$이므로 $P(W_4>2)=P(Z>1)\approx0.159$입니다. (c) 걸음의 크기가 $\sqrt{0.25}=0.5$이므로 $W_1=0.5(1-0.5+0.2+0.8)=0.75$입니다.
:::

### 더 깊이

브라운 운동의 경로는 모든 점에서 연속이지만, 확률 1로 어디서도 미분 가능하지 않습니다. 차분몫 $\frac{W_{t+h}-W_t}h$의 표준편차가 $\frac1{\sqrt h}$이라 $h\to0$에서 터지기 때문입니다. 그래서 $\frac{dW_t}{dt}$를 그대로 쓰지 않고, 다음 절처럼 적분 꼴로 SDE의 뜻을 정합니다.
` },
      { k: '24.4', src: 'W12 수 영상', title: 'ODE에서 SDE로, Itô 적분', body: R`
:::idea 쉽게 말하면
ODE의 Euler 한 걸음에 브라운 운동의 증분을 더하면, 화살표를 따라가면서 매 순간 무작위로 떠밀리는 입자가 됩니다. 이 걸음을 한없이 잘게 한 극한이 확률 미분방정식(SDE)입니다. 해는 궤적 하나가 아니라 궤적들의 분포이고, 노이즈 항은 Itô 적분이라는 특별한 리만 합으로 뜻을 정합니다.
:::

:::hand 수업 필기 — ODE에서 SDE로
ODE $\frac{d}{dt}X_t=u_t(X_t)$는 $\frac1h(X_{t+h}-X_t)=u_t(X_t)+R_t(h)$, 곧 $X_{t+h}=X_t+h\,u_t(X_t)+h\,R_t(h)$로 쓸 수 있고 오차는 $\lim_{h\to0}R_t(h)=0$입니다. 마지막 식에 노이즈를 더해 확률적으로 만듭니다.
$$X_{t+h}=X_t+h\,u_t(X_t)+\sigma_t(W_{t+h}-W_t)+h\,R_t(h)$$
$\sigma_t\ge0$을 확산 계수(diffusion coefficient)라 하고, 오차는 $\E[\lVert R_t(h)\rVert^2]^{1/2}\to0$을 만족합니다. $\Delta X_t=u_t(X_t)\Delta t+\sigma_t\Delta W_t+h\,R_t(h)$에서 $h\to0$으로 보내면
$$dX_t=u_t(X_t)\,dt+\sigma_t\,dW_t,\qquad X_0=x_0$$
입니다. 존재와 유일성: $u_t(x)$가 연속 미분 가능하고 도함수가 유계이며 확산 계수가 연속이면 해가 하나 존재합니다(Øksendal의 책, 증명은 다루지 않음).
:::

11/23 판서부터는 drift를 $f(x,t)$, 확산 계수를 $g(t)$로 씁니다. 두 표기는 같은 것입니다.

:::key SDE
$dX_t=f(X_t,t)\,dt+g(t)\,dW_t$는 적분식
$$X_t=x_0+\int_0^tf(X_s,s)\,ds+\int_0^tg(s)\,dW_s$$
을 뜻한다. $f$는 결정적으로 미는 drift, $g$는 노이즈의 크기이다. 해는 확률적이어서 시뮬레이션할 때마다 다른 경로가 나오고, 결정되는 것은 각 시각의 분포 $X_t\sim p_t$이다.
:::

**Itô 적분.** 노이즈 항은 리만 합의 극한으로 정합니다. 구간을 $t_k=k\Delta t$로 나누고 $\Delta W_k=W_{t_{k+1}}-W_{t_k}=\sqrt{\Delta t}\,Z_k$ ($Z_k\sim\N(0,I)$ 독립)로 쓰면
$$\int_0^tg(X_s,s)\,dW_s=\lim_{\Delta t\to0}\sum_kg(X_{t_k},t_k)\,\Delta W_k$$
입니다. 핵심은 피적분 함수를 구간의 **왼쪽 끝** $t_k$에서 잰다는 것입니다. 그러면 $g(X_{t_k},t_k)$는 $t_k$까지의 일로만 정해져서 다음 증분 $\Delta W_k$와 독립입니다. 판서는 해의 경로가 오른쪽 연속이고 왼쪽 극한을 갖는다고 덧붙였지만, 이 성질은 묻지 않는다고 했습니다.

:::key Itô 적분의 두 성질
$H_s$가 시각 $s$까지의 정보로 정해지고 $\int_0^t\E[H_s^2]\,ds<\infty$이면
$$\E\Big[\int_0^tH_s\,dW_s\Big]=0,\qquad\E\Big[\Big(\int_0^tH_s\,dW_s\Big)^2\Big]=\int_0^t\E[H_s^2]\,ds$$
이다. 둘째 식을 Itô 등거리(isometry)라 한다.
:::

두 성질 모두 리만 합에서 보입니다. 평균은 $\E[H_k\Delta W_k]=\E[H_k]\,\E[\Delta W_k]=0$이고, 제곱의 평균은 교차항 $\E[H_jH_k\Delta W_j\Delta W_k]$ ($j<k$)가 $\Delta W_k$의 독립성으로 $0$이 되어 대각항 $\E[H_k^2]\,\Delta t$의 합, 곧 $\int\E[H_s^2]\,ds$의 리만 합만 남습니다. 11/23 판서는 Itô 등거리를 진술만 하고 OU 과정의 분산을 구하는 데 썼습니다(24.6절).

:::ex 예제 5 — Itô 등거리
(a) $\E\big[(\int_0^1s\,dW_s)^2\big]$와 (b) $\E\big[(\int_0^2W_s\,dW_s)^2\big]$를 구하라.
---
(a) 피적분 함수가 결정적이므로 $\int_0^1s^2\,ds=\frac13$입니다. (b) $\E[W_s^2]=s$이므로 $\int_0^2s\,ds=2$입니다. 두 적분 모두 평균은 $0$입니다.
:::

:::ex 예제 6 — 왼쪽 끝이 중요하다
$t=1$까지 $\sum_kW_{t_k}\Delta W_k$의 극한(Itô)과 오른쪽 끝을 쓴 $\sum_kW_{t_{k+1}}\Delta W_k$의 극한을 비교하라.
---
$W_{t_{k+1}}^2-W_{t_k}^2=2W_{t_k}\Delta W_k+(\Delta W_k)^2$을 $k$에 대해 더하면 $W_1^2=2\sum_kW_{t_k}\Delta W_k+\sum_k(\Delta W_k)^2$입니다. 둘째 합은 $1$로 모이므로 $\int_0^1W_s\,dW_s=\frac12(W_1^2-1)$이고 평균은 $0$입니다. 오른쪽 끝을 쓰면 $\sum_kW_{t_{k+1}}\Delta W_k=\sum_kW_{t_k}\Delta W_k+\sum_k(\Delta W_k)^2\to\frac12(W_1^2+1)$로 평균이 $1$입니다. 보통의 미적분이라면 $\frac12W_1^2$였을 값이 어느 끝에서 재느냐에 따라 $\mp\frac12$만큼 달라집니다.
:::
` },
      { k: '24.5', src: 'W12 수 영상', title: 'Euler–Maruyama 방법', body: R`
:::idea 쉽게 말하면
SDE를 컴퓨터로 푸는 가장 단순한 방법은 Euler 한 걸음에 크기 $\sqrt h\,\sigma_t$의 가우시안 충격을 하나 더하는 것입니다. 충격을 새로 뽑을 때마다 다른 경로가 나오고, 경로를 많이 모으면 각 시각의 분포 $p_t$가 보입니다.
:::

:::hand 수업 필기 — Euler–Maruyama
$X_0=x_0$에서 $X_{t+h}=X_t+h\,u_t(X_t)+\sqrt h\,\sigma_t\,\epsilon_t$, $\epsilon_t\sim\N(0,I_d)$를 되풀이합니다. Euler 방법에 크기 $\sqrt h\,\sigma_t$의 가우시안 잡음을 더한 것입니다. 생성 모델로 쓰면 $X_0\sim p_{init}$에서 $dX_t=u^\theta_t(X_t)\,dt+\sigma_t\,dW_t$를 따라가고($u^\theta_t$는 신경망), 목표는 $X_1\sim p_{data}$입니다.
:::

:::key Euler–Maruyama 방법
$$X_{t+h}=X_t+h\,u_t(X_t)+\sqrt h\,\sigma_t\,\epsilon_t,\qquad\epsilon_t\sim\N(0,I)$$
이고 걸음마다 $\epsilon_t$를 독립으로 새로 뽑는다. 한 걸음의 조건부 분포는 $X_{t+h}\mid X_t\sim\N\big(X_t+h\,u_t(X_t),\ h\sigma_t^2I\big)$이다. $\sigma_t=0$이면 Euler 방법이 된다.
:::

판서는 ODE와 SDE를 세 가지로 나란히 놓았습니다.

| | ODE | SDE |
|---|---|---|
| 해 | 궤적 하나 $X_t=\psi_t(x_0)$ | 궤적들의 분포, 시각마다 $X_t\sim p_t$ |
| 존재와 유일성 | Picard–Lindelöf | Øksendal |
| 수치 방법 | Euler, Heun | Euler–Maruyama |

:::fig emsteps
:::

:::ex 예제 7 — 한 걸음과 그 분포
$u(x)=-x$, $\sigma=1$, $h=0.25$, $X_0=2$이고 뽑힌 잡음이 $\epsilon=-0.4$일 때 $X_{0.25}$와 그 조건부 분포는?
---
$X_{0.25}=2+0.25\cdot(-2)+0.5\cdot(-0.4)=2-0.5-0.2=1.3$입니다. 조건부 분포는 $\N(1.5,\,0.25)$이고, 뽑힌 값은 평균보다 표준편차($0.5$)의 $0.4$배만큼 아래에 있습니다.
:::

:::ex 예제 8 — 오차 없는 경우
drift와 확산 계수가 상수인 $dX_t=\mu\,dt+\sigma\,dW_t$를 Euler–Maruyama로 $n$걸음 풀면 $X_t$의 분포는?
---
$X_t=x_0+n h\mu+\sigma\sqrt h\sum_{k}\epsilon_k$이고 $nh=t$이므로 평균은 $x_0+\mu t$, 분산은 $\sigma^2hn=\sigma^2t$인 가우시안입니다. 참 해 $X_t=x_0+\mu t+\sigma W_t$와 분포가 정확히 같아서, 이 경우에는 간격에 따른 오차가 없습니다.
:::

### 더 깊이

drift가 $x$에 따라 바뀌면 Euler–Maruyama에는 간격에 따른 오차가 생깁니다. 경로 하나하나를 맞추는 정도(강한 수렴)는 일반적으로 $O(\sqrt h)$이지만 이 단원의 SDE처럼 $g$가 $x$에 의존하지 않으면 $O(h)$이고, 분포의 기댓값들을 맞추는 정도(약한 수렴)는 $O(h)$입니다. 확산 모델에서 중요한 것은 분포이므로 뒤쪽이 더 의미 있습니다. 24.6절의 예제 11은 OU 과정에서 이 치우침을 직접 계산합니다.
` },
      { k: '24.6', src: 'W12 수 영상 · W13 월 · 필기 4–5', title: 'Ornstein–Uhlenbeck 과정', body: R`
:::idea 쉽게 말하면
OU 과정은 용수철에 매달린 입자가 노이즈에 흔들리는 모습입니다. 용수철 항 $-\beta X$는 원점으로 끌어당기고 노이즈 $\sigma\,dW$는 흩뜨립니다. 시간이 지나면 출발점의 흔적은 $e^{-\beta t}$로 사라지고, 두 힘이 균형을 이루는 분산 $\frac{\sigma^2}{2\beta}$의 가우시안만 남습니다. 확산 모델은 바로 이 성질로 데이터를 노이즈로 바꿉니다.
:::

:::hand 수업 필기 — OU 과정의 조건부 분포
$f(x,t)=-\beta x$, $g=\sigma$로 둔 SDE $dX_t=-\beta X_t\,dt+\sigma\,dW_t$ ($\beta>0$)를 OU 과정이라 합니다. 해는
$$X_t=e^{-\beta t}X_0+\sigma e^{-\beta t}M_t,\qquad M_t=\int_0^te^{\beta s}\,dW_s$$
입니다(Itô 공식에서 나오는 식으로, 판서는 증명 없이 씁니다). 평균은 $\E[M_t]=0$이므로 $e^{-\beta t}X_0$입니다. 분산은 $X_0$를 상수로 보고 Itô 등거리를 쓰면
$$\sigma^2e^{-2\beta t}\,\E[M_t^2]=\sigma^2e^{-2\beta t}\int_0^te^{2\beta s}\,ds=\sigma^2e^{-2\beta t}\,\frac{e^{2\beta t}-1}{2\beta}=\frac{\sigma^2}{2\beta}\big(1-e^{-2\beta t}\big)$$
입니다. $X_0\sim\N(0,\frac{\sigma^2}{2\beta})$로 출발하면 모든 $t$에서 $X_t\sim\N(0,\frac{\sigma^2}{2\beta})$이고, 이것은 24.7절의 Fokker–Planck 방정식으로 직접 확인할 수 있습니다.
:::

:::key OU 과정의 조건부 분포
$dX_t=-\beta X_t\,dt+\sigma\,dW_t$이면
$$X_t\mid X_0\sim\N\big(e^{-\beta t}X_0,\ \sigma_t^2I\big),\qquad\sigma_t^2=\frac{\sigma^2}{2\beta}\big(1-e^{-2\beta t}\big)$$
이고, $t\to\infty$이면 출발점과 상관없이 $\N\big(\mathbf 0,\frac{\sigma^2}{2\beta}I\big)$로 간다.
:::

:::warn 판서 표기
12주차 둘째 영상의 판서는 OU 과정이 ‘$\N(0,\sigma^2)$로 수렴한다’고 적었습니다. 이 값은 $\beta=\frac12$일 때만 맞고, 11/23 판서에서 $\frac{\sigma^2}{2\beta}$로 바로잡았습니다. 영상 판서의 기호 $\theta$는 이 단원의 $\beta$와 같습니다.
:::

**왜 가우시안인가.** $M_t$는 가우시안 증분 $\Delta W_k$의 선형 결합의 극한이므로 가우시안이고, $X_0$를 고정하면 $X_t$는 그것을 옮기고 늘인 것이라 역시 가우시안입니다. 평균과 분산만 알면 분포가 정해집니다.

**Itô 없이: Euler–Maruyama 점화식.** 간격 $h$의 한 걸음은 $X_{k+1}=(1-\beta h)X_k+\sigma\sqrt h\,\epsilon_k$입니다. 평균은 $(1-\beta h)^kx_0$이고 $k=t/h$로 두면 $(1-\beta h)^{t/h}\to e^{-\beta t}$입니다. 분산 $v_k$는 $v_{k+1}=(1-\beta h)^2v_k+\sigma^2h$를 따르고, 고정점은
$$v^*=\frac{\sigma^2h}{1-(1-\beta h)^2}=\frac{\sigma^2}{2\beta-\beta^2h}\ \xrightarrow{\ h\to0\ }\ \frac{\sigma^2}{2\beta}$$
입니다. 같은 극한이 Itô 계산 없이 나옵니다. 세 번째 방법은 24.7절의 모멘트 방정식입니다.

:::fig oupaths
:::

**확산 모델에서의 역할.** $T$가 크면 어떤 데이터 점 $X_0$에서 출발하든 $X_T$는 거의 $\N\big(\mathbf 0,\frac{\sigma^2}{2\beta}I\big)$를 따릅니다. 데이터를 잊고 정해진 노이즈가 되는 것입니다. 이것이 확산 모델의 forward 과정이고, 25단원은 이 과정을 거꾸로 돌립니다.

:::ex 예제 9 — 조건부 분포
$\beta=1$, $\sigma=2$, $X_0=3$, $t=\ln2$일 때 $X_t$의 평균, 분산, 그리고 $t\to\infty$의 극한 분포는?
---
평균은 $3e^{-\ln2}=1.5$, 분산은 $\frac42\big(1-e^{-2\ln2}\big)=2\cdot\frac34=1.5$이고, 극한은 $\N(0,2)$입니다.
:::

:::ex 예제 10 — 얼마나 지나야 잊는가
$\beta=2$, $\sigma=1$에서 평균이 출발점의 $1\%$가 되는 시각과 그때의 분산은?
---
$e^{-2t}=0.01$에서 $t=\frac{\ln100}2\approx2.30$입니다. 그때 분산은 $\frac14\big(1-e^{-4t}\big)=\frac14\big(1-10^{-4}\big)\approx0.25$로 극한 $\frac14$에 거의 닿아 있습니다.
:::

:::ex 예제 11 — 이산화의 치우침
$\beta=2$, $\sigma=1$을 Euler–Maruyama로 오래 돌리면, $h=0.1$과 $h=0.01$에서 분산은 어디로 가는가?
---
고정점 $\frac{\sigma^2}{2\beta-\beta^2h}$에 넣으면 $\frac1{4-0.4}\approx0.278$과 $\frac1{4-0.04}\approx0.253$입니다. 참값 $0.25$보다 크고, 치우침이 대략 $h$에 비례해 줄어듭니다.
:::
` },
      { k: '24.7', src: 'W13 월 · 필기 1–4', title: 'Fokker–Planck 방정식', body: R`
:::idea 쉽게 말하면
SDE의 경로 하나는 무작위지만, 수많은 입자를 함께 놓으면 그 밀도 $p_t$는 결정적인 편미분방정식을 따릅니다. drift는 강물처럼 질량을 실어 나르고(수송), 노이즈는 물에 떨어뜨린 잉크처럼 밀도를 번지게 합니다(확산). 이 두 효과를 합친 식이 Fokker–Planck 방정식입니다.
:::

:::hand 수업 필기 — Fokker–Planck 방정식의 유도
$dX_t=f(X_t,t)\,dt+g(t)\,dW_t$이고 $X_t\sim p_t$(주변 밀도)라 합니다. 부분적분을 상기합니다: $\varphi$, $f$가 매끄럽고 $\lvert x\rvert\to\infty$에서 빨리 줄면(예: $\varphi\in C_c^\infty$) $\int\varphi f'\,dx=-\int\varphi'f\,dx$이고, 다차원에서는 $\int\varphi\cdot\nabla f\,dx=-\int(\nabla\cdot\varphi)f\,dx$입니다. 시험 함수 $\varphi\in C_c^\infty(\R)$를 잡고 다음 순서로 갑니다.

1. 차분으로 $\partial_t\E_{p_t}[\varphi(X)]\approx\frac1{\Delta t}\big(\E_{p_{t+\Delta t}}[\varphi(X)]-\E_{p_t}[\varphi(X)]\big)$.
2. Euler–Maruyama 한 걸음을 넣으면 $\approx\frac1{\Delta t}\E_{X\sim p_t,\,Z\sim\N(0,1)}\big[\varphi(X+\Delta t\,f+\sqrt{\Delta t}\,gZ)-\varphi(X)\big]$.
3. $\delta_1=\Delta t\,f$, $\delta_2=\sqrt{\Delta t}\,gZ$로 두고 테일러 전개하면 $\varphi(x+\delta_1+\delta_2)=\varphi+\varphi'(\delta_1+\delta_2)+\frac12\varphi''(\delta_1^2+\delta_2^2)+\varphi''\delta_1\delta_2+\cdots$이고, 교차항은 $O(\Delta t^{3/2})$.
4. $\E[Z]=0$, $\E[Z^2]=\Var(Z)+(\E Z)^2=1$을 쓰고 $\Delta t$로 나누면 $\E\big[\varphi'f+\frac12\varphi''g^2\big]$.
5. 왼쪽은 $\int\varphi\,\partial_tp_t\,dx$이고, 오른쪽은 부분적분으로 $\int\varphi\big(-\partial_x(fp_t)+\frac12g^2\partial_x^2p_t\big)dx$.
6. 모든 $\varphi\in C_c^\infty$에서 성립하므로 두 피적분 함수가 같습니다.
:::

:::key Fokker–Planck 방정식
1차원에서 $dX_t=f(X_t,t)\,dt+g(t)\,dW_t$의 주변 밀도 $p_t$는
$$\partial_tp_t(x)=-\partial_x\big(f(x,t)\,p_t(x)\big)+\frac{g^2(t)}2\,\partial_x^2p_t(x)$$
를 따른다. 다차원에서는 $\partial_tp_t=-\nabla\cdot(f\,p_t)+\frac12\mathrm{Tr}\big(g^T\nabla_x^2p_t\,g\big)$이다(판서는 진술만).
:::

**두 항의 뜻.** $g=0$이면 $\partial_tp_t=-\partial_x(fp_t)$로, ODE 흐름이 질량을 실어 나르는 연속 방정식입니다. $f=0$이면 $\partial_tp_t=\frac{g^2}2\partial_x^2p_t$로 열 방정식이며, 뾰족한 곳은 깎이고 오목한 곳은 채워집니다. 이계도함수는 24.3절에서 본 $(\Delta W)^2\sim\Delta t$에서 나옵니다. 4단계에서 $\delta_2^2=\Delta t\,g^2Z^2$이 $\Delta t$와 같은 차수로 살아남기 때문입니다.

:::fig fpdensity
:::

**모멘트 방정식.** 4단계의 식 $\frac{d}{dt}\E[\varphi(X_t)]=\E\big[\varphi'f+\frac12\varphi''g^2\big]$에 $\varphi=x$와 $\varphi=x^2$을 형식적으로 넣으면(이 함수들은 지지집합이 유계가 아니지만 가우시안처럼 빨리 줄어드는 분포에서는 결과가 맞습니다) 평균 $m_1=\E[X_t]$와 이차 모멘트 $m_2=\E[X_t^2]$에 대한 식이 나옵니다.
$$m_1'=\E[f(X_t,t)],\qquad m_2'=\E\big[2X_tf(X_t,t)\big]+g^2$$
OU 과정에서는 $m_1'=-\beta m_1$, $m_2'=-2\beta m_2+\sigma^2$이므로 정상 상태는 $m_1=0$, $m_2=\frac{\sigma^2}{2\beta}$입니다. OU 분산의 세 번째 유도입니다.

:::key OU의 정상 분포
$f=-\beta x$, $g=\sigma$일 때 $p_\infty(x)\propto e^{-\beta x^2/\sigma^2}$, 곧 $\N\big(0,\frac{\sigma^2}{2\beta}\big)$는 $-\partial_x(fp)+\frac{\sigma^2}2\partial_x^2p=0$을 만족한다. 모멘트는 $m_1'=-\beta m_1$, $m_2'=-2\beta m_2+\sigma^2$을 따른다.
:::

판서는 정상 분포를 ‘직접 확인해 보라’고 남겼습니다. 오른쪽을 $\partial_x\big[\beta xp+\frac{\sigma^2}2\partial_xp\big]$로 묶으면, $\partial_xp=-\frac{2\beta x}{\sigma^2}p$이므로 괄호 안이 $\beta xp-\beta xp=0$이 되어 $\partial_tp=0$입니다.

:::ex 예제 12 — 열 방정식 확인
$f=0$, $g=\sigma$일 때 $p_t=\N(0,\sigma^2t)$가 Fokker–Planck 방정식을 만족함을 확인하라.
---
$p_t(x)=(2\pi\sigma^2t)^{-1/2}e^{-x^2/(2\sigma^2t)}$이면 $\partial_tp_t=\big(-\frac1{2t}+\frac{x^2}{2\sigma^2t^2}\big)p_t$이고, $\partial_xp_t=-\frac x{\sigma^2t}p_t$, $\partial_x^2p_t=\big(-\frac1{\sigma^2t}+\frac{x^2}{\sigma^4t^2}\big)p_t$입니다. $\frac{\sigma^2}2\partial_x^2p_t$가 $\partial_tp_t$와 같습니다. $X_t=\sigma W_t$의 분포이므로 당연한 결과입니다.
:::

:::ex 예제 13 — 모멘트로 푸는 OU
$\beta=1$, $\sigma=\sqrt2$, $X_0=3$일 때 $m_2(t)$를 구하고 $t=\ln2$에서 조건부 분포의 결과와 맞는지 확인하라.
---
$m_2'=-2m_2+2$, $m_2(0)=9$를 풀면 $m_2=1+8e^{-2t}$이고 $t=\ln2$에서 $1+2=3$입니다. 조건부 분포로는 평균 $1.5$, 분산 $\frac22\big(1-\frac14\big)=0.75$이므로 $m_2=1.5^2+0.75=3$으로 같습니다.
:::
` },
    ],
    problems: [
      // 24.1
      { sec: '24.1', type: 'mc', lv: 1, q: R`벡터장 $u_t$의 흐름 $\psi_t$에 대한 설명으로 옳은 것은?`,
        choices: [R`$\psi_0(x_0)=x_0$이고 $\frac{d}{dt}\psi_t(x_0)=u_t(\psi_t(x_0))$이다`, R`$\psi_t(x_0)=x_0+t\,u_0(x_0)$이다`, R`$\psi_t$는 출발점 $x_0$ 하나에 대해서만 정의된다`, R`$\frac{d}{dt}\psi_t(x_0)=u_t(x_0)$이다`], ans: 0,
        sol: R`흐름은 모든 출발점에 대해 한꺼번에 푼 해로, 초기 조건 $\psi_0=\mathrm{id}$와 ODE $\frac{d}{dt}\psi_t(x_0)=u_t(\psi_t(x_0))$을 만족합니다. 둘째는 Euler 한 걸음이고, 넷째는 화살표를 현재 위치가 아니라 출발점에서 잰 것이라 틀립니다.` },
      { sec: '24.1', type: 'num', lv: 1, q: R`$u_t(x)=-0.5x$, $x_0=4$일 때 $t=2$에서의 위치 $\psi_2(4)$는?`, ans: '4*e^(-1)', ansTex: R`4e^{-1}\approx1.472`,
        sol: R`$\psi_t(x_0)=e^{-0.5t}x_0$이므로 $\psi_2(4)=4e^{-1}\approx1.472$입니다.` },
      { sec: '24.1', type: 'num', lv: 2, q: R`$u_t(x)=-\theta x$ ($\theta=0.2$)의 흐름에서 원점까지의 거리가 처음의 절반이 되는 시각은?`, ans: '5*ln(2)', ansTex: R`\frac{\ln2}{0.2}\approx3.466`,
        sol: R`$e^{-0.2t}=\frac12$에서 $t=\frac{\ln2}{0.2}=5\ln2\approx3.466$입니다. 출발점과 상관없이 같습니다.` },
      { sec: '24.1', type: 'mc', lv: 2, q: R`$\frac{d}{dt}X_t=X_t^2$, $X_0=1$의 해 $X_t=\frac1{1-t}$은 $t=1$에서 무한대로 터진다. Picard–Lindelöf 정리의 조건 가운데 어긋나는 것은?`,
        choices: [R`도함수가 유계여야 한다는 조건`, R`벡터장이 연속이어야 한다는 조건`, R`초기 조건이 하나여야 한다는 조건`, R`벡터장이 시간에 의존하지 않아야 한다는 조건`], ans: 0,
        sol: R`$u(x)=x^2$은 매끄럽지만 도함수 $2x$가 유계가 아닙니다. 멀리 간 점일수록 더 빨리 밀려나 유한 시간에 무한대로 갑니다. 시간 의존성은 정리의 조건이 아닙니다.` },
      { sec: '24.1', type: 'open', lv: 2, proof: true, q: R`$\theta>0$, $u_t(x)=-\theta x$에 대해 (1) $\psi_t(x_0)=e^{-\theta t}x_0$이 흐름임을 보이시오. (2) 해가 이것뿐임을 $\frac{d}{dt}\big(e^{\theta t}X_t\big)$를 계산해 보이시오. (3) $d$차원에서 $u_t(x)=-\theta x$의 흐름이 모든 점을 원점으로 같은 비율로 줄인다는 것을 설명하시오.`,
        sol: R`**(1)** $\psi_0(x_0)=x_0$이고 $\frac{d}{dt}\psi_t(x_0)=-\theta e^{-\theta t}x_0=-\theta\psi_t(x_0)=u_t(\psi_t(x_0))$입니다.
**(2)** $X_t$가 해이면 $\frac{d}{dt}\big(e^{\theta t}X_t\big)=\theta e^{\theta t}X_t+e^{\theta t}(-\theta X_t)=0$이므로 $e^{\theta t}X_t$는 상수 $X_0=x_0$이고 $X_t=e^{-\theta t}x_0$입니다.
**(3)** 좌표마다 같은 ODE가 따로 성립하므로 $\psi_t(x_0)=e^{-\theta t}x_0$이고, 모든 점의 위치 벡터가 같은 배율 $e^{-\theta t}$로 줄어듭니다. 그래서 점들 사이의 거리도 같은 비율로 줄어듭니다.`,
        rubric: R`- (1) 초기 조건과 ODE 확인 — 3점
- (2) $e^{\theta t}X_t$의 미분이 $0$이라 상수 — 4점
- (3) 좌표별 분리와 같은 배율 — 3점` },
      // 24.2
      { sec: '24.2', type: 'num', lv: 1, q: R`$u_t(x)=-2x$, $x_0=1$, $h=0.1$일 때 Euler 방법의 한 걸음 $X_{0.1}$은?`, ans: '0.8', ansTex: R`1+0.1\cdot(-2)=0.8`,
        sol: R`$X_{0.1}=1+0.1\cdot(-2\cdot1)=0.8$입니다. 참값은 $e^{-0.2}\approx0.819$입니다.` },
      { sec: '24.2', type: 'num', lv: 2, q: R`같은 조건($u_t(x)=-2x$, $x_0=1$, $h=0.1$)에서 Heun 방법의 한 걸음 $X_{0.1}$은?`, ans: '0.82', ansTex: R`1+0.05\big(-2-1.6\big)=0.82`,
        sol: R`예측 $X'=0.8$, 끝점의 화살표 $u(X')=-1.6$이므로 $X_{0.1}=1+\frac{0.1}2(-2-1.6)=0.82$입니다. 참값 $0.8187$과의 차이가 $0.0013$으로 Euler의 $0.019$보다 훨씬 작습니다.` },
      { sec: '24.2', type: 'mc', lv: 2, q: R`시각 $1$까지 간격 $h$로 풀 때 전체 오차의 차수로 옳은 것은?`,
        choices: [R`Euler $O(h)$, Heun $O(h^2)$`, R`Euler $O(h^2)$, Heun $O(h^3)$`, R`둘 다 $O(h)$`, R`Euler $O(\sqrt h)$, Heun $O(h)$`], ans: 0,
        sol: R`한 걸음의 오차는 Euler $O(h^2)$, Heun $O(h^3)$이고 걸음이 $1/h$개이므로 전체 오차는 $O(h)$와 $O(h^2)$입니다. 둘째는 한 걸음의 오차입니다.` },
      { sec: '24.2', type: 'num', lv: 1, q: R`Heun 방법으로 $h=0.1$, 시각 $0$에서 $1$까지 풀 때 벡터장 $u$를 계산하는 총 횟수는?`, ans: '20', ansTex: R`10\cdot2=20`,
        sol: R`걸음이 $10$개이고 걸음마다 $u_t(X_t)$와 $u_{t+h}(X'_{t+h})$를 한 번씩 계산하므로 $20$번입니다. Euler는 $10$번입니다.` },
      { sec: '24.2', type: 'open', lv: 3, proof: true, quiz: true, q: R`선형 ODE $\frac{d}{dt}X_t=-\lambda X_t$ ($\lambda>0$)를 다룬다. (a) Euler 한 걸음과 Heun 한 걸음이 각각 $X\mapsto(1-\lambda h)X$, $X\mapsto\big(1-\lambda h+\frac{\lambda^2h^2}2\big)X$임을 보이시오. (b) 참 해의 한 걸음 $e^{-\lambda h}X$와 비교해 두 방법의 한 걸음 오차의 차수를 구하시오. (c) $\lambda=1$, $x_0=1$, $h=0.5$로 $t=1$까지 두 걸음 갔을 때 두 방법의 값과 오차를 구하시오.`,
        sol: R`**(a)** Euler: $X+h(-\lambda X)=(1-\lambda h)X$. Heun: 예측 $X'=(1-\lambda h)X$, 보정 $X+\frac h2\big(-\lambda X-\lambda(1-\lambda h)X\big)=\big(1-\lambda h+\frac{\lambda^2h^2}2\big)X$.
**(b)** $e^{-\lambda h}=1-\lambda h+\frac{\lambda^2h^2}2-\frac{\lambda^3h^3}6+\cdots$이므로 Euler는 $\frac{\lambda^2h^2}2$부터 틀려 한 걸음 오차가 $O(h^2)$이고, Heun은 $\frac{\lambda^3h^3}6$부터 틀려 $O(h^3)$입니다.
**(c)** Euler $(0.5)^2=0.25$, Heun $(0.625)^2=0.390625$, 참값 $e^{-1}\approx0.3679$. 오차는 $0.118$과 $0.023$입니다.`,
        rubric: R`- (a) 두 방법의 한 걸음 계산 — 4점
- (b) 테일러 전개와 비교해 $O(h^2)$, $O(h^3)$ — 4점
- (c) 두 값과 오차 — 2점` },
      // 24.3
      { sec: '24.3', type: 'mc', lv: 1, q: R`브라운 운동 $W_t$의 성질이 **아닌** 것은?`,
        choices: [R`$0\le s<t$이면 $W_t-W_s\sim\N(0,(t-s)^2)$`, R`$W_0=0$`, R`겹치지 않는 구간의 증분은 독립이다`, R`경로 $t\mapsto W_t$는 연속이다`], ans: 0,
        sol: R`증분의 분산은 $(t-s)^2$이 아니라 $t-s$입니다. 분산이 시간에 선형이라서 시뮬레이션의 걸음이 $\sqrt h$에 비례합니다.` },
      { sec: '24.3', type: 'num', lv: 1, q: R`1차원 브라운 운동에서 $\Var(W_5-W_2)$는?`, ans: '3', ansTex: R`5-2=3`,
        sol: R`정규 증분 성질로 $W_5-W_2\sim\N(0,3)$입니다.` },
      { sec: '24.3', type: 'num', lv: 2, q: R`1차원 브라운 운동에서 $\Var(W_1+W_2)$는?`, ans: '5', ansTex: R`\Var\big(2W_1+(W_2-W_1)\big)=4+1=5`,
        sol: R`$W_1+W_2=2W_1+(W_2-W_1)$이고 두 항은 독립이므로 $4\cdot1+1=5$입니다. $\Var W_1+\Var W_2+2\Cov(W_1,W_2)=1+2+2=5$로도 됩니다.` },
      { sec: '24.3', type: 'num', lv: 1, q: R`브라운 운동을 간격 $h=0.01$로 시뮬레이션할 때 한 걸음 $W_{t+h}-W_t$의 표준편차는?`, ans: '0.1', ansTex: R`\sqrt{0.01}=0.1`,
        sol: R`$W_{t+h}-W_t\sim\N(0,h)$이므로 표준편차는 $\sqrt h=0.1$입니다.` },
      { sec: '24.3', type: 'mc', lv: 2, q: R`시뮬레이션의 한 걸음을 $\sqrt h\,\epsilon$ 대신 $h\,\epsilon$으로 두면 $h\to0$에서 무엇이 일어나는가?`,
        choices: [R`시각 $t$의 분산이 $th\to0$이 되어 흔들림이 사라진다`, R`분산이 무한대로 커진다`, R`브라운 운동과 같은 극한이 나온다`, R`평균이 $0$이 아니게 된다`], ans: 0,
        sol: R`$n=t/h$걸음의 분산이 $n h^2=th$이므로 $0$으로 갑니다. 분산이 $t$로 유지되는 크기는 $\sqrt h$뿐입니다.` },
      { sec: '24.3', type: 'open', lv: 3, proof: true, q: R`$[0,t]$를 $n$등분하고 $h=t/n$, $\Delta W_k=W_{(k+1)h}-W_{kh}$라 하자. $Q_n=\sum_{k=0}^{n-1}(\Delta W_k)^2$에 대해 (1) $\E[Q_n]=t$, (2) $\Var(Q_n)=\frac{2t^2}n$임을 보이시오($Z\sim\N(0,1)$이면 $\E Z^4=3$). (3) 이 결과가 $(dW)^2$을 $dt$로 바꿔 쓰는 근거가 되는 이유를 설명하시오.`,
        sol: R`**(1)** $\Delta W_k=\sqrt h\,Z_k$이므로 $\E[(\Delta W_k)^2]=h$이고 $\E[Q_n]=nh=t$.
**(2)** $\Var\big((\Delta W_k)^2\big)=h^2\Var(Z_k^2)=h^2(\E Z^4-1)=2h^2$이고 증분이 독립이므로 $\Var(Q_n)=n\cdot2h^2=\frac{2t^2}n$.
**(3)** $n\to\infty$에서 평균은 $t$로 그대로이고 분산은 $0$으로 가므로 $Q_n$은 $t$로 모입니다. 작은 구간마다 $(\Delta W)^2$의 합이 그 구간의 길이와 같아진다는 뜻이고, 그래서 테일러 전개에서 $(dW)^2$을 버리지 않고 $dt$로 바꿉니다.`,
        rubric: R`- (1) $\E[(\Delta W)^2]=h$로 평균 — 3점
- (2) $\E Z^4=3$과 독립성으로 분산 — 4점
- (3) 평균 유지, 분산 $\to0$의 해석 — 3점` },
      // 24.4
      { sec: '24.4', type: 'mc', lv: 1, q: R`Itô 적분 $\int_0^tH_s\,dW_s$를 리만 합으로 정의할 때 피적분 함수를 재는 곳은?`,
        choices: [R`각 구간의 왼쪽 끝`, R`각 구간의 오른쪽 끝`, R`각 구간의 가운데`, R`어디서 재도 극한이 같다`], ans: 0,
        sol: R`왼쪽 끝에서 재야 $H_{t_k}$가 다음 증분 $\Delta W_k$와 독립이 되어 평균 $0$과 Itô 등거리가 성립합니다. 예제 6처럼 끝을 바꾸면 극한이 달라집니다.` },
      { sec: '24.4', type: 'num', lv: 1, q: R`$\E\big[\int_0^3W_s\,dW_s\big]$는?`, ans: '0', ansTex: R`0`,
        sol: R`Itô 적분의 평균은 언제나 $0$입니다. 실제로 $\int_0^3W\,dW=\frac12(W_3^2-3)$이고 $\E W_3^2=3$입니다.` },
      { sec: '24.4', type: 'num', lv: 2, q: R`$\E\big[(\int_0^12s\,dW_s)^2\big]$는?`, ans: '4/3', ansTex: R`\int_0^14s^2\,ds=\frac43`,
        sol: R`Itô 등거리로 $\int_0^1(2s)^2\,ds=\frac43$입니다.` },
      { sec: '24.4', type: 'num', lv: 2, q: R`$\E\big[(\int_0^3W_s\,dW_s)^2\big]$는?`, ans: '4.5', ansTex: R`\int_0^3s\,ds=\frac92`,
        sol: R`$\E[W_s^2]=s$이므로 Itô 등거리로 $\int_0^3s\,ds=4.5$입니다. $\frac12(W_3^2-3)$의 분산 $\frac14\Var(W_3^2)=\frac14\cdot2\cdot9=4.5$로도 확인됩니다.` },
      { sec: '24.4', type: 'mc', lv: 1, q: R`SDE $dX_t=f\,dt+g\,dW_t$의 ‘해’에 대한 설명으로 옳은 것은?`,
        choices: [R`시뮬레이션할 때마다 경로가 달라지고, 정해지는 것은 시각마다의 분포 $p_t$이다`, R`ODE처럼 경로 하나가 정해진다`, R`$g$가 상수이면 경로 하나가 정해진다`, R`평균 경로만 정해지고 분포는 정해지지 않는다`], ans: 0,
        sol: R`해는 확률적이라 두 번 돌리면 경로가 두 개 나옵니다. 결정적으로 정해지는 것은 분포 $X_t\sim p_t$이고, 그 변화를 24.7절의 Fokker–Planck 방정식이 적습니다.` },
      { sec: '24.4', type: 'open', lv: 3, proof: true, quiz: true, q: R`$[0,t]$를 $t_k=k\Delta t$로 나누고 $H_k$가 $t_k$까지의 정보로 정해진다고 하자. (a) $\E\big[\sum_kH_k\Delta W_k\big]=0$임을 보이시오. (b) $\E\big[(\sum_kH_k\Delta W_k)^2\big]=\sum_k\E[H_k^2]\,\Delta t$임을 보이고, 이것이 Itô 등거리의 리만 합임을 설명하시오. (c) $\beta>0$일 때 $\Var\big(\int_0^te^{\beta s}\,dW_s\big)$를 구하고 $\beta=1$, $t=1$에서 값을 쓰시오.`,
        sol: R`**(a)** $H_k$는 $\Delta W_k$와 독립이므로 $\E[H_k\Delta W_k]=\E[H_k]\,\E[\Delta W_k]=0$이고, 합의 평균도 $0$입니다.
**(b)** 제곱을 펴면 $\sum_k\E[H_k^2(\Delta W_k)^2]+2\sum_{j<k}\E[H_jH_k\Delta W_j\Delta W_k]$입니다. $j<k$이면 $H_jH_k\Delta W_j$는 $t_k$까지의 정보로 정해지고 $\Delta W_k$와 독립이므로 교차항은 $\E[H_jH_k\Delta W_j]\,\E[\Delta W_k]=0$입니다. 대각항은 같은 이유로 $\E[H_k^2]\,\E[(\Delta W_k)^2]=\E[H_k^2]\,\Delta t$입니다. $\Delta t\to0$에서 이 합은 $\int_0^t\E[H_s^2]\,ds$의 리만 합이므로 Itô 등거리가 됩니다.
**(c)** 평균이 $0$이므로 분산은 둘째 모멘트이고 $\int_0^te^{2\beta s}\,ds=\frac{e^{2\beta t}-1}{2\beta}$입니다. $\beta=1$, $t=1$이면 $\frac{e^2-1}2\approx3.195$입니다.`,
        rubric: R`- (a) 독립성으로 각 항의 평균이 $0$ — 2점
- (b) 교차항이 $0$인 이유(나중 증분의 독립성) — 3점
- (b) 대각항 $\E[H_k^2]\Delta t$와 리만 합 — 2점
- (c) 분산 $\frac{e^{2\beta t}-1}{2\beta}$와 값 $3.195$ — 3점` },
      // 24.5
      { sec: '24.5', type: 'num', lv: 1, q: R`$u(x)=-x$, $\sigma=2$, $h=0.04$, $X_t=1$이고 뽑힌 잡음이 $\epsilon=0.5$일 때 Euler–Maruyama의 한 걸음 $X_{t+h}$는?`, ans: '1.16', ansTex: R`1-0.04+0.2\cdot2\cdot0.5=1.16`,
        sol: R`$\sqrt h=0.2$이므로 $X_{t+h}=1+0.04\cdot(-1)+0.2\cdot2\cdot0.5=0.96+0.2=1.16$입니다.` },
      { sec: '24.5', type: 'num', lv: 1, q: R`위 문제의 한 걸음에서 $X_t=1$이 주어졌을 때 $X_{t+h}$의 조건부 분산은?`, ans: '0.16', ansTex: R`h\sigma^2=0.04\cdot4=0.16`,
        sol: R`조건부 분포는 $\N\big(X_t+h\,u(X_t),\,h\sigma^2\big)=\N(0.96,\,0.16)$입니다.` },
      { sec: '24.5', type: 'mc', lv: 1, q: R`판서의 ODE·SDE 비교표에서 SDE의 수치 방법 칸에 들어가는 것은?`,
        choices: [R`Euler–Maruyama`, R`Heun`, R`Picard–Lindelöf`, R`Øksendal`], ans: 0,
        sol: R`해는 궤적 대 궤적의 분포, 존재는 Picard–Lindelöf 대 Øksendal, 수치 방법은 Euler·Heun 대 Euler–Maruyama입니다.` },
      { sec: '24.5', type: 'mc', lv: 2, q: R`Euler–Maruyama 한 걸음에서 잡음 항이 $\sqrt h\,\sigma_t\,\epsilon_t$이고 $h\,\sigma_t\,\epsilon_t$가 아닌 이유는?`,
        choices: [R`브라운 운동의 증분 $W_{t+h}-W_t$가 $\N(0,hI)$를 따르기 때문이다`, R`계산을 빠르게 하려고`, R`drift 항과 크기를 맞추려고`, R`$\sigma_t$가 시간에 의존하기 때문이다`], ans: 0,
        sol: R`잡음 항은 $\sigma_t(W_{t+h}-W_t)$를 시뮬레이션한 것이고, 그 증분의 표준편차가 $\sqrt h$입니다.` },
      { sec: '24.5', type: 'open', lv: 2, q: R`drift와 확산 계수가 상수인 $dX_t=\mu\,dt+\sigma\,dW_t$, $X_0=x_0$을 다룬다. (1) Euler–Maruyama로 $n$걸음($nh=t$) 간 $X_t$의 분포를 구하시오. (2) 참 해 $X_t=x_0+\mu t+\sigma W_t$의 분포와 비교하시오. (3) $\mu=1$, $\sigma=2$, $x_0=0$, $t=4$에서 $P(X_4<0)$을 표준 정규분포의 누적분포 $\Phi$로 쓰시오.`,
        sol: R`**(1)** $X_t=x_0+n h\mu+\sigma\sqrt h\sum_{k=0}^{n-1}\epsilon_k$이고 $\sum_k\epsilon_k\sim\N(0,n)$이므로 $X_t\sim\N(x_0+\mu t,\ \sigma^2hn)=\N(x_0+\mu t,\ \sigma^2t)$.
**(2)** $W_t\sim\N(0,t)$이므로 참 해도 $\N(x_0+\mu t,\sigma^2t)$로 같습니다. drift와 계수가 상수이면 이산화 오차가 없습니다.
**(3)** $X_4\sim\N(4,16)$이므로 $P(X_4<0)=\Phi\big(\frac{0-4}4\big)=\Phi(-1)\approx0.159$.`,
        rubric: R`- (1) 잡음의 합과 분포 — 4점
- (2) 참 해와 같음 — 3점
- (3) 표준화와 값 — 3점` },
      // 24.6
      { sec: '24.6', type: 'num', lv: 1, q: R`OU 과정 $dX_t=-2X_t\,dt+2\,dW_t$의 $t\to\infty$ 극한 분포의 분산은?`, ans: '1', ansTex: R`\frac{\sigma^2}{2\beta}=\frac44=1`,
        sol: R`$\frac{\sigma^2}{2\beta}=\frac{4}{4}=1$입니다.` },
      { sec: '24.6', type: 'num', lv: 2, q: R`$\beta=1$, $\sigma=1$, $X_0=2$, $t=\ln2$일 때 OU 과정의 조건부 분산 $\sigma_t^2$은?`, ans: '3/8', ansTex: R`\frac12\Big(1-\frac14\Big)=\frac38`,
        sol: R`$\sigma_t^2=\frac12(1-e^{-2\ln2})=\frac12\cdot\frac34=\frac38$입니다. 평균은 $2e^{-\ln2}=1$입니다.` },
      { sec: '24.6', type: 'num', lv: 2, q: R`$\beta=0.5$일 때 OU 과정의 정상 분포가 $\N(0,1)$이 되게 하는 $\sigma>0$은?`, ans: '1', ansTex: R`\sigma^2=2\beta=1`,
        sol: R`$\frac{\sigma^2}{2\beta}=1$에서 $\sigma^2=2\beta=1$, $\sigma=1$입니다. 12주차 영상 판서의 $\N(0,\sigma^2)$가 맞는 것은 바로 이 $\beta=\frac12$의 경우입니다.` },
      { sec: '24.6', type: 'mc', lv: 2, q: R`12주차 영상의 판서는 OU 과정 $dX_t=-\theta X_t\,dt+\sigma\,dW_t$가 $\N(0,\sigma^2)$로 수렴한다고 적었다. 옳은 설명은?`,
        choices: [R`극한은 $\N(0,\frac{\sigma^2}{2\theta})$이고 판서의 값은 $\theta=\frac12$일 때만 맞다`, R`판서가 맞고 $\theta$와 상관없다`, R`극한은 $\N(0,\frac{\sigma^2}{\theta})$이다`, R`OU 과정은 수렴하지 않는다`], ans: 0,
        sol: R`Itô 등거리로 분산이 $\frac{\sigma^2}{2\theta}(1-e^{-2\theta t})\to\frac{\sigma^2}{2\theta}$입니다. 11/23 판서에서 이렇게 바로잡았습니다.` },
      { sec: '24.6', type: 'num', lv: 3, q: R`$\beta=1$, $\sigma=1$인 OU 과정을 Euler–Maruyama로 $h=0.5$로 오래 돌리면 분산은 어디로 가는가?`, ans: '2/3', ansTex: R`\frac{1}{2-0.5}=\frac23`,
        sol: R`$v_{k+1}=(1-\beta h)^2v_k+\sigma^2h=0.25v_k+0.5$의 고정점은 $v=\frac{0.5}{0.75}=\frac23$입니다. 공식 $\frac{\sigma^2}{2\beta-\beta^2h}=\frac1{1.5}$과 같고, 참값 $0.5$보다 큽니다.` },
      { sec: '24.6', type: 'open', lv: 3, proof: true, quiz: true, q: R`OU 과정 $dX_t=-\beta X_t\,dt+\sigma\,dW_t$ ($\beta>0$)를 다룬다. (a) 해가 $X_t=e^{-\beta t}X_0+\sigma e^{-\beta t}\int_0^te^{\beta s}\,dW_s$임을 받아들이고, $X_0$가 주어졌을 때 평균과 분산을 Itô 등거리로 구하시오. (b) Itô 적분을 쓰지 않고, Euler–Maruyama 점화식에서 분산의 고정점을 구한 뒤 $h\to0$의 극한으로 정상 분산을 얻으시오. (c) $\beta=1$, $\sigma=2$, $X_0=3$, $t=\ln2$에서 평균, 분산, 극한 분포를 구하시오.`,
        sol: R`**(a)** Itô 적분의 평균이 $0$이므로 $\E[X_t\mid X_0]=e^{-\beta t}X_0$. 분산은 $\sigma^2e^{-2\beta t}\E\big[(\int_0^te^{\beta s}dW_s)^2\big]=\sigma^2e^{-2\beta t}\int_0^te^{2\beta s}ds=\frac{\sigma^2}{2\beta}(1-e^{-2\beta t})$.
**(b)** 한 걸음은 $X_{k+1}=(1-\beta h)X_k+\sigma\sqrt h\,\epsilon_k$이고 $\epsilon_k$가 $X_k$와 독립이므로 $v_{k+1}=(1-\beta h)^2v_k+\sigma^2h$. 고정점은 $v=\frac{\sigma^2h}{1-(1-\beta h)^2}=\frac{\sigma^2h}{2\beta h-\beta^2h^2}=\frac{\sigma^2}{2\beta-\beta^2h}$이고 $h\to0$이면 $\frac{\sigma^2}{2\beta}$.
**(c)** 평균 $1.5$, 분산 $\frac42\cdot\frac34=1.5$, 극한 $\N(0,2)$.`,
        rubric: R`- (a) 평균 $e^{-\beta t}X_0$ — 2점
- (a) Itô 등거리로 분산 — 3점
- (b) 분산 점화식과 고정점, 극한 — 3점
- (c) 세 값 — 2점` },
      // 24.7
      { sec: '24.7', type: 'mc', lv: 1, q: R`Fokker–Planck 방정식 $\partial_tp_t=-\partial_x(fp_t)+\frac{g^2}2\partial_x^2p_t$의 두 항의 뜻으로 옳은 것은?`,
        choices: [R`첫째는 drift가 질량을 나르는 수송, 둘째는 노이즈가 밀도를 번지게 하는 확산`, R`첫째는 확산, 둘째는 수송`, R`둘 다 수송`, R`첫째는 노이즈, 둘째는 정규화 상수`], ans: 0,
        sol: R`$g=0$이면 연속 방정식(수송), $f=0$이면 열 방정식(확산)이 남습니다.` },
      { sec: '24.7', type: 'mc', lv: 2, q: R`Fokker–Planck 유도에서 테일러 전개의 이차 항 $\frac12\varphi''\delta_2^2$ ($\delta_2=\sqrt{\Delta t}\,gZ$)를 버릴 수 없는 이유는?`,
        choices: [R`$\delta_2^2=\Delta t\,g^2Z^2$이 $\Delta t$와 같은 차수라 $\Delta t$로 나눈 뒤에도 남기 때문이다`, R`$\E[Z]=0$이기 때문이다`, R`$\varphi$의 지지집합이 유계이기 때문이다`, R`$\delta_1\delta_2$가 $0$이기 때문이다`], ans: 0,
        sol: R`$\E[\delta_2^2]=g^2\Delta t$이므로 $\Delta t$로 나누면 $g^2$이 남아 이계도함수 항이 됩니다. $\delta_1^2=O(\Delta t^2)$과 $\delta_1\delta_2=O(\Delta t^{3/2})$는 사라집니다.` },
      { sec: '24.7', type: 'num', lv: 2, q: R`$\beta=1$, $\sigma=\sqrt2$, $X_0=3$인 OU 과정에서 $t=\ln3$일 때 $m_2=\E[X_t^2]$은?`, ans: '17/9', ansTex: R`1+8e^{-2\ln3}=1+\frac89=\frac{17}9`,
        sol: R`모멘트 방정식 $m_2'=-2m_2+2$, $m_2(0)=9$의 해는 $m_2=1+8e^{-2t}$이므로 $1+\frac89=\frac{17}9$입니다. 평균 $1$, 분산 $1-\frac19=\frac89$로도 $1+\frac89$가 됩니다.` },
      { sec: '24.7', type: 'num', lv: 2, q: R`같은 OU 과정($\beta=1$, $\sigma=\sqrt2$, $X_0=3$)에서 $t=0$일 때 $m_2'(0)$은?`, ans: '-16', ansTex: R`-2\cdot9+2=-16`,
        sol: R`$m_2'=\E[2Xf]+g^2=-2m_2+2$이므로 $-18+2=-16$입니다. 처음에는 끌어당기는 힘이 노이즈보다 훨씬 셉니다.` },
      { sec: '24.7', type: 'open', lv: 3, proof: true, quiz: true, q: R`$dX_t=f(X_t,t)\,dt+g(t)\,dW_t$, $X_t\sim p_t$를 다룬다. (a) 시험 함수 $\varphi\in C_c^\infty(\R)$와 Euler–Maruyama 한 걸음, 테일러 전개로 $\frac{d}{dt}\E[\varphi(X_t)]=\E\big[\varphi'(X_t)f+\frac12\varphi''(X_t)g^2\big]$를 보이시오. 어떤 항이 왜 사라지는지 밝히시오. (b) 부분적분으로 Fokker–Planck 방정식을 얻으시오. (c) OU 과정($f=-\beta x$, $g=\sigma$)에서 $\N(0,\frac{\sigma^2}{2\beta})$가 정상 분포임을 확인하시오.`,
        sol: R`**(a)** $\delta=\Delta t\,f+\sqrt{\Delta t}\,gZ$로 $\varphi(X+\delta)=\varphi+\varphi'\delta+\frac12\varphi''\delta^2+O(\lvert\delta\rvert^3)$. $\E[Z]=0$이므로 $\E[\delta\mid X]=\Delta t\,f$, $\E[Z^2]=1$이므로 $\E[\delta^2\mid X]=g^2\Delta t+\Delta t^2f^2$입니다. $\Delta t\,f\cdot\sqrt{\Delta t}\,gZ$의 평균은 $0$이고 $(\Delta t\,f)^2$과 $\E\lvert\delta\rvert^3$은 $o(\Delta t)$이므로 $\Delta t$로 나누고 $\Delta t\to0$이면 $\E\big[\varphi'f+\frac12\varphi''g^2\big]$.
**(b)** 왼쪽은 $\int\varphi\,\partial_tp_t\,dx$. 오른쪽은 $\int\varphi'fp_t\,dx+\frac{g^2}2\int\varphi''p_t\,dx=-\int\varphi\,\partial_x(fp_t)\,dx+\frac{g^2}2\int\varphi\,\partial_x^2p_t\,dx$ (한 번, 두 번 부분적분, $\varphi$의 지지집합이 유계라 경계항이 $0$). 모든 $\varphi$에서 같으므로 $\partial_tp_t=-\partial_x(fp_t)+\frac{g^2}2\partial_x^2p_t$.
**(c)** $p\propto e^{-\beta x^2/\sigma^2}$이면 $\partial_xp=-\frac{2\beta x}{\sigma^2}p$. 오른쪽 $=\partial_x\big[\beta xp+\frac{\sigma^2}2\partial_xp\big]=\partial_x[\beta xp-\beta xp]=0$이므로 $\partial_tp=0$.`,
        rubric: R`- (a) 테일러 전개와 $\E Z=0$, $\E Z^2=1$의 사용 — 3점
- (a) 사라지는 항과 그 차수 — 2점
- (b) 부분적분 두 번과 경계항, ‘모든 $\varphi$’ 논증 — 3점
- (c) 정상 분포 확인 — 2점` },
      { sec: '24.7', type: 'open', lv: 2, q: R`$f=0$, $g=\sigma$인 SDE $dX_t=\sigma\,dW_t$, $X_0=0$을 다룬다. (1) 모멘트 방정식으로 $m_2(t)$를 구하시오. (2) $p_t=\N(0,\sigma^2t)$가 Fokker–Planck 방정식 $\partial_tp_t=\frac{\sigma^2}2\partial_x^2p_t$를 만족함을 확인하시오. (3) 밀도의 꼭대기 $p_t(0)$가 시간에 따라 어떻게 변하는지 쓰시오.`,
        sol: R`**(1)** $m_2'=\E[2X\cdot0]+\sigma^2=\sigma^2$, $m_2(0)=0$이므로 $m_2=\sigma^2t$.
**(2)** $p_t=(2\pi\sigma^2t)^{-1/2}e^{-x^2/(2\sigma^2t)}$에서 $\partial_tp_t=\big(-\frac1{2t}+\frac{x^2}{2\sigma^2t^2}\big)p_t$, $\partial_x^2p_t=\big(-\frac1{\sigma^2t}+\frac{x^2}{\sigma^4t^2}\big)p_t$이므로 $\frac{\sigma^2}2\partial_x^2p_t=\partial_tp_t$.
**(3)** $p_t(0)=\frac1{\sqrt{2\pi\sigma^2t}}$로 $t^{-1/2}$에 비례해 낮아집니다. 꼭대기는 깎이고 질량이 양옆으로 번집니다.`,
        rubric: R`- (1) 모멘트 방정식 — 3점
- (2) 두 편미분과 비교 — 5점
- (3) 꼭대기의 변화 — 2점` },
    ],
  });
})();
