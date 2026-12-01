/* 25 점수 기반 확산 모델 — 13주차 월요일 판서 5–7(forward 과정, reverse SDE), 13주차 수요일 판서 1–9(시간 뒤집기, reverse Euler–Maruyama,
   score 손실, denoising score matching), 14주차 월요일 녹화 강의 판서 1–9(sliced score matching, VE·VP, ε-매개변수화, 학습 루프) */
window.EM = window.EM || { chapters: [], exams: [] };
(function () {
  const R = String.raw;
  EM.chapters.push({
    n: 25, part: 'J', title: '점수 기반 확산 모델', en: 'Score-Based Diffusion Models', ref: 'W13 월·수 · W14 월 필기 1–9', plot: 'diffuse',
    fig: R`데이터가 −2와 2 두 점뿐일 때 OU 과정 dX = −X dt + √2 dW가 만드는 밀도 p_t. 가장 진한 선(t = 0.05)은 두 봉우리가 뾰족하고, t = 0.2, 0.5, 1, 2로 갈수록 봉우리가 가운데로 모이며 퍼져 결국 N(0, 1) 하나가 된다. 확산 모델은 이 변화를 거꾸로, 곧 N(0, 1)에서 두 봉우리로 따라간다`,
    tagline: R`노이즈에서 데이터를 만드는 확산 모델을 다룹니다. forward OU 과정이 데이터를 가우시안으로 바꾸고, reverse SDE는 score $\nabla_x\log p_t$만 알면 이 과정을 거꾸로 돌립니다. score는 denoising·sliced score matching으로 배우고, 실제 학습은 더해진 노이즈를 맞히는 ε-매개변수화로 합니다.`,
    summary: R`11/23 판서 후반은 OU 과정을 forward 과정으로 놓고 Anderson의 reverse SDE를 소개했습니다. 11/25 판서는 시간 뒤집기 $Y_t=\bar X_{T-t}$와 reverse Euler–Maruyama 샘플링, 이상적인 score 손실과 denoising score matching(A1)을 다루고 (A1)의 최소점이 같음을 증명했습니다. 11/30 녹화 강의는 sliced score matching(A2)을 Hutchinson trace 추정량, 부분적분, Jacobian–벡터 곱으로 증명하고, VE·VP 두 OU 과정과 한 번에 뽑기 $X_t\overset{D}{=}\gamma_tX_0+\sigma_t\varepsilon$, 조건부 score $-\varepsilon/\sigma_t$, ε-매개변수화와 학습 루프로 마쳤습니다. 판서의 $\mathrm{Tr}(CBD)$, $\frac{d}{dt}$, $dt$ 같은 표기 실수는 바로잡아 적었습니다. 12/2 수업이 남은 부분과 DDPM으로 이어집니다.`,
    goals: [
      R`score $\nabla_x\log p(x)$의 뜻을 설명하고 가우시안과 가우시안 혼합의 score를 계산할 수 있다`,
      R`reverse SDE를 쓰고, 노이즈를 그냥 거꾸로 더하면 왜 데이터로 돌아가지 못하는지 설명할 수 있다`,
      R`시간 뒤집기로 reverse Euler–Maruyama 한 걸음을 유도하고 직접 계산할 수 있다`,
      R`이상적인 score 손실을 쓰고, denoising score matching(A1)이 상수 차이로 같음을 증명할 수 있다`,
      R`Hutchinson 추정량, 부분적분, Jacobian–벡터 곱으로 sliced score matching(A2)을 유도할 수 있다`,
      R`VE와 VP 과정의 조건부 분포를 쓰고, $X_t$를 한 번에 뽑는 식과 조건부 score $-\varepsilon/\sigma_t$를 유도할 수 있다`,
      R`ε-매개변수화로 손실을 가중치 $\lambda(t)/\sigma_t^2$의 노이즈 예측 문제로 바꾸고 학습 루프를 쓸 수 있다`,
    ],
    secTitles: { '25.1': 'reverse SDE', '25.2': '시간 뒤집기와 샘플링', '25.3': 'score 손실과 DSM', '25.4': 'sliced score matching', '25.5': 'VE·VP와 한 번에 뽑기', '25.6': 'ε-매개변수화와 학습' },
    sections: [
      { k: '25.1', src: 'W13 월 · 필기 5–7', title: 'forward 과정과 reverse SDE', body: R`
:::idea 쉽게 말하면
확산 모델의 forward 과정은 데이터에 노이즈를 조금씩 섞어, 어떤 이미지든 결국 정해진 가우시안 노이즈로 만드는 과정입니다. 생성은 이것을 거꾸로 돌리는 일입니다. 그런데 노이즈를 거꾸로 더하는 것만으로는 돌아갈 수 없습니다. 퍼진 것을 다시 모으려면 ‘어느 쪽이 더 데이터다운가’를 가리키는 화살표가 필요하고, 그 화살표가 score입니다.
:::

:::hand 수업 필기 — forward 과정과 reverse SDE
데이터를 $X_0\sim p_0=p_{data}$로 두고 OU 과정 $dX_t=-\beta X_t\,dt+\sigma\,dW_t$를 시각 $T$까지 돌리면 [[ch24:24.6|24.6절]]에 의해 $X_T\approx\N(\mathbf 0,\sigma_T^2I)$입니다. 이제 노이즈에서 데이터로 돌아가고 싶습니다.

ODE라면 그냥 거꾸로 걸으면 됩니다: $x_{k-1}=x_k-\Delta t\,f(x_k,k\Delta t)$. SDE에서 $X_{k-1}=X_k-\Delta t\,f-g\sqrt{\Delta t}\,Z_k$로 걷는 것은 되지 않습니다. 대신 다음 reverse SDE를 시각 $T$에서 $0$으로 풉니다(Anderson, 1982; 증명은 다루지 않음).
$$d\bar X_t=\big[f(\bar X_t,t)-g^2(t)\,\nabla_x\log p_t(\bar X_t)\big]dt+g(t)\,d\bar W_t,\qquad\bar X_T\sim p_T$$
여기서 $\bar W_t$는 시간을 거꾸로 흐르는 브라운 운동이고, $p_t$는 forward 과정의 주변 밀도입니다.
:::

:::key reverse SDE
forward 과정 $dX_t=f(X_t,t)\,dt+g(t)\,dW_t$, $X_0\sim p_0$의 주변 밀도를 $p_t$라 하자. $\bar X_T\sim p_T$에서 출발해 reverse SDE
$$d\bar X_t=\big[f(\bar X_t,t)-g^2(t)\,\nabla_x\log p_t(\bar X_t)\big]dt+g(t)\,d\bar W_t$$
를 $t=T$에서 $0$으로 풀면 모든 시각에서 $\bar X_t\sim p_t$이고, 특히 $\bar X_0\sim p_0$이다. $\nabla_x\log p_t$를 score라 한다.
:::

**score.** $\nabla_x\log p(x)=\frac{\nabla_xp(x)}{p(x)}$는 밀도가 가장 빨리 커지는 쪽을 가리키는 화살표입니다. 확률 언덕의 위쪽을 가리킨다고 보면 됩니다. $p=\tilde p/Z$처럼 정규화 상수 $Z$를 몰라도 $\nabla\log p=\nabla\log\tilde p$라서 계산에 $Z$가 필요 없습니다. 가우시안 $\N(\mathbf m,s^2I)$이면 $\log p=-\frac{\lVert x-\mathbf m\rVert^2}{2s^2}+C$이므로
$$\nabla_x\log\N(x;\mathbf m,s^2I)=-\frac{x-\mathbf m}{s^2}$$
로, 평균 쪽을 가리키고 멀수록 길어집니다.

**왜 그냥 거꾸로 가면 안 되는가.** 판서는 안 된다는 결론만 적었습니다. 이유는 분산에서 보입니다. 노이즈 $g\sqrt{\Delta t}\,Z$는 어느 방향으로 더하든 분산을 늘리기만 합니다. 그런데 데이터로 돌아가려면 퍼진 분포를 데이터의 뾰족한 모양으로 다시 *모아야* 하고, 분산을 줄이는 일은 밀도가 높은 쪽을 가리키는 drift만 할 수 있습니다. 시간을 거꾸로 걸을 때 $-g^2\nabla\log p_t\,dt$는 $dt<0$이므로 $+g^2\lvert dt\rvert\,\nabla\log p_t$가 되어, 표본을 score 방향, 곧 데이터 쪽으로 밉니다. 25.2절의 예제 3이 이 효과를 숫자로 보입니다.

:::fig scorefield
:::

:::ex 예제 1 — score 계산
(a) $\N(2,\,0.5)$의 score를 $x=3$에서 구하라. (b) 혼합 $p=\frac12\N(2,1)+\frac12\N(-2,1)$의 score를 $x=1$에서 구하라.
---
(a) $-\frac{3-2}{0.5}=-2$입니다. (b) $\varphi$를 표준 정규 밀도라 하면 $p'(x)=\frac12\big(-(x-2)\varphi(x-2)-(x+2)\varphi(x+2)\big)$이므로
$$\nabla\log p(x)=w(x)(2-x)+\big(1-w(x)\big)(-2-x),\qquad w(x)=\frac{\varphi(x-2)}{\varphi(x-2)+\varphi(x+2)}=\frac1{1+e^{-4x}}$$
입니다. $w$는 $x$가 오른쪽 봉우리에서 왔을 사후확률이고, score는 두 성분의 score를 그 확률로 평균한 것입니다. $x=1$에서 $w=0.982$이므로 $0.982\cdot1+0.018\cdot(-3)\approx0.928$입니다. 식을 정리하면 $-x+2\tanh(2x)$이고 같은 값이 나옵니다. 두 봉우리 사이에서도 score는 가까운 봉우리 $2$ 쪽을 가리킵니다.
:::

### 더 깊이

reverse SDE가 왜 맞는지는 Fokker–Planck 방정식으로 확인할 수 있습니다([[ch24:24.7|24.7절]]). forward 밀도는 $\partial_tp_t=-\nabla\cdot(fp_t)+\frac{g^2}2\Delta p_t$를 따릅니다. 확산 항은 $\frac{g^2}2\Delta p_t=\nabla\cdot\big(\frac{g^2}2p_t\nabla\log p_t\big)$로 쓸 수 있으므로, 같은 식을 drift가 $f-g^2\nabla\log p_t$이고 확산이 $g$인 과정을 거꾸로 돌린 식으로 다시 묶을 수 있습니다. 판서는 이 확인을 하지 않았습니다.
` },
      { k: '25.2', src: 'W13 수 · 필기 1–4', title: '시간 뒤집기와 reverse Euler–Maruyama 샘플링', body: R`
:::idea 쉽게 말하면
reverse SDE는 시간이 $T$에서 $0$으로 줄어드는 방향으로 적혀 있어, 그대로는 익숙한 Euler–Maruyama를 쓸 수 없습니다. 새 시계 $s=T-t$를 두면 시간이 다시 앞으로 흐르는 보통의 SDE가 되고, 거기에 Euler–Maruyama를 쓰면 됩니다. 결과는 score 방향으로 한 발, 노이즈 한 번인 단순한 걸음입니다.
:::

:::hand 수업 필기 — 시간 뒤집기와 reverse Euler–Maruyama
$Y_t=\bar X_{T-t}$로 두면 $s=T-t$, $ds=-dt$이므로
$$dY_t=-\big[f-g^2\nabla\log p_{T-t}\big](Y_t,\,T-t)\,dt+g(T-t)\,dW_t,\qquad Y_0\sim p_T$$
입니다. 노이즈의 부호는 상관없습니다. 가우시안이 대칭이라 $\bar W_s=W_T-W_{T-s}$의 증분은 $W$의 증분과 분포가 같기 때문입니다. 간격 $\Delta t$, $k_f\Delta t=T$로 $k=k_f,\dots,1$에 대해 Euler–Maruyama를 쓰면
$$X_{k-1}=X_k-\Delta t\big[f(X_k,k\Delta t)-g^2(k\Delta t)\,\nabla\log p_{k\Delta t}(X_k)\big]+g(k\Delta t)\sqrt{\Delta t}\,Z_k$$
입니다. 판서는 부호를 빨간 동그라미로 강조했습니다. 괄호를 풀면 score 항은 $+\Delta t\,g^2\nabla\log p$가 됩니다. OU 과정에서는 $\bar X_{k_f}\sim\N(\mathbf 0,\sigma_T^2I)$에서 출발해
$$\bar X_{k-1}=\bar X_k-\Delta t\big(-\beta\bar X_k-\sigma^2s_\theta(\bar X_k,k\Delta t)\big)+\sigma\sqrt{\Delta t}\,Z_k$$
로 걷습니다. 모르는 score 자리에는 학습한 신경망 $s_\theta$를 넣습니다.
:::

:::key reverse Euler–Maruyama 샘플링
$X_{k_f}\sim p_T$(실제로는 $\N(\mathbf 0,\sigma_T^2I)$)에서 출발해 $k=k_f,\dots,1$에 대해
$$X_{k-1}=X_k-\Delta t\big[f(X_k,t_k)-g^2(t_k)\,s_\theta(X_k,t_k)\big]+g(t_k)\sqrt{\Delta t}\,Z_k,\qquad t_k=k\Delta t,\ Z_k\sim\N(\mathbf 0,I)$$
를 되풀이하고 $X_0$를 표본으로 낸다. $s_\theta\approx\nabla\log p_t$이면 $X_0$는 대략 $p_0=p_{data}$를 따른다.
:::

**검산: 정상 OU.** $p_0=\N(0,1)$, $\beta=1$, $\sigma=\sqrt2$이면 $\frac{\sigma^2}{2\beta}=1$이라 모든 $t$에서 $p_t=\N(0,1)$입니다. score는 $-x$이고 reverse drift는 $f-g^2\nabla\log p=-x+2x=x$입니다. $Y$의 시간에서는 drift가 $-x$가 되어 원래 OU 과정과 똑같습니다. 정상 상태의 OU 과정은 거꾸로 돌려도 똑같아 보인다는 뜻입니다.

:::fig revvar
:::

:::ex 예제 2 — 한 걸음
위의 정상 OU에서 $\bar X_k=2$, $\Delta t=0.5$, $Z_k=0.5$일 때 $\bar X_{k-1}$은?
---
$\bar X_{k-1}=2-0.5\cdot(-2-2\cdot(-2))+\sqrt2\sqrt{0.5}\cdot0.5=2-0.5\cdot2+0.5=1.5$입니다. 괄호 안 $f-g^2\nabla\log p$가 $-2+4=2$이고, 거꾸로 걸으므로 그 반대 방향으로 $\Delta t$만큼 갑니다.
:::

:::ex 예제 3 — 분산이 줄어드는가
forward 과정이 $dX_t=dW_t$이고 $p_0=\N(0,1)$이면 $p_t=\N(0,1+t)$이다. $t=1$에서 $X\sim\N(0,2)$로 출발해 $\Delta t=0.5$로 reverse 한 걸음을 가면 분산은? score 항 없이 노이즈만 더하면?
---
score는 $-\frac x2$이므로 한 걸음은 $X'=X-0.5\cdot\big(0-1\cdot(-\frac X2)\big)+\sqrt{0.5}\,Z=0.75X+\sqrt{0.5}\,Z$입니다. 분산은 $0.5625\cdot2+0.5=1.625$로 참값 $p_{0.5}$의 분산 $1.5$에 가깝게 줄어듭니다. score 항을 빼면 $2+0.5=2.5$로 오히려 커집니다. 간격을 줄이면 차이 $0.125$는 $\Delta t^2$에 비례해 줄어듭니다(증명 페이지).
:::

### 더 깊이

샘플링이 맞으려면 세 가지가 필요합니다. 출발 분포 $p_T$를 $\N(\mathbf 0,\sigma_T^2I)$로 바꿔 쓴 오차, $s_\theta$가 참 score와 다른 오차, Euler–Maruyama의 간격 오차입니다. 첫째는 $e^{-\beta T}$로 줄고, 셋째는 간격을 줄이면 줄어듭니다. 결국 품질은 둘째, 곧 score를 얼마나 잘 배우느냐에 달려 있고, 25.3절부터가 그 이야기입니다. 수업은 이 오차들을 증명하지 않았습니다.
` },
      { k: '25.3', src: 'W13 수 · 필기 5–9', title: 'score 손실과 denoising score matching', body: R`
:::idea 쉽게 말하면
score를 신경망 $s_\theta(x,t)$로 배우고 싶지만 정답 화살표 $\nabla\log p_t$를 모릅니다. 대신 각 학습 표본에서는 정답을 압니다. 데이터 점 $x_0$에 노이즈를 더해 $x_t$를 만들었다면 ‘더한 노이즈를 되돌리는 화살표’는 식으로 쓸 수 있습니다. 이 화살표는 진짜 score에 잡음이 낀 라벨이고, 잡음 낀 라벨로 최소제곱을 해도 최소점은 같습니다. 이것이 denoising score matching입니다.
:::

:::hand 수업 필기 — score 손실과 (A1)
신경망 $s_\theta(x,t)$로 score를 근사합니다. 이상적인 손실은 가중치 $\lambda(t)>0$에 대해
$$\mathcal L(\theta)=\int_0^T\lambda(t)\,\E_{X_t}\big\lVert s_\theta(X_t,t)-\nabla_{x_t}\log p_t(X_t)\big\rVert^2dt$$
입니다. 문제는 $p_t$가 모르는 데이터 분포를 흐린 것이라 그 score를 모른다는 것입니다. 그래서 다음 꼴로 바꿉니다.

(A1) denoising score matching:
$$\mathcal L(\theta)=\int_0^T\lambda(t)\,\E_{X_0}\E_{X_t\mid X_0}\big\lVert s_\theta(X_t,t)-\nabla_{x_t}\log p_{t|0}(X_t\mid X_0)\big\rVert^2dt+C$$

OU 과정에서는 $p_{t|0}=\N(e^{-\beta t}x_0,\sigma_t^2I)$가 닫힌 식이라 목표를 계산할 수 있습니다. 판서는 (A2) sliced score matching도 적었지만 이날은 (A1)에만 집중하라고 했습니다. (A2)는 25.4절에서 다룹니다.
:::

:::key score 손실
$$\mathcal L(\theta)=\int_0^T\lambda(t)\,\E_{X_t\sim p_t}\big\lVert s_\theta(X_t,t)-\nabla_{x}\log p_t(X_t)\big\rVert^2dt,\qquad\lambda(t)>0$$
최소점은 $s_\theta(x,t)=\nabla_x\log p_t(x)$이지만, $p_t$를 모르므로 이 식은 그대로 계산할 수 없다.
:::

:::key denoising score matching (A1)
$$\mathcal L_{DSM}(\theta)=\int_0^T\lambda(t)\,\E_{X_0}\E_{X_t\mid X_0}\big\lVert s_\theta(X_t,t)-\nabla_{x_t}\log p_{t|0}(X_t\mid X_0)\big\rVert^2dt$$
는 $\theta$와 상관없는 상수만큼만 $\mathcal L(\theta)$와 다르다. 따라서 두 손실의 최소점이 같고, $\mathcal L_{DSM}$은 데이터 표본과 닫힌 식 $p_{t|0}$만으로 계산된다.
:::

**핵심 등식.** 증명의 열쇠는 진짜 score가 조건부 score의 사후 평균이라는 사실입니다.
$$\nabla_x\log p_t(x)=\E\big[\nabla_x\log p_{t|0}(x\mid X_0)\ \big|\ X_t=x\big]$$
$p_t(x)=\int p_{t|0}(x\mid x_0)p_0(x_0)\,dx_0$을 미분하고 $\nabla p_{t|0}=p_{t|0}\nabla\log p_{t|0}$과 베이즈 정리 $p_{0|t}=\frac{p_{t|0}p_0}{p_t}$를 쓰면 나옵니다. 그러면 (A1)은 ‘평균이 정답인 잡음 섞인 라벨’에 대한 최소제곱이 되고, 최소제곱의 해는 조건부 평균이므로 최소점이 바뀌지 않습니다. 전체 증명은 증명 페이지에 있습니다.

:::key OU의 조건부 score
$X_t\mid X_0\sim\N(e^{-\beta t}X_0,\sigma_t^2I)$이므로
$$\nabla_x\log p_{t|0}(x\mid x_0)=-\frac{x-e^{-\beta t}x_0}{\sigma_t^2}=-\frac{\varepsilon}{\sigma_t}\qquad\big(x=e^{-\beta t}x_0+\sigma_t\varepsilon\big)$$
이다. 더해진 노이즈의 반대 방향으로 돌아가라는 화살표이고, 길이는 $1/\sigma_t$에 비례한다.
:::

판서는 $\lambda(t)=\sigma_t^2$로 두면 손실 항 $\lambda\lVert s_\theta+\varepsilon/\sigma_t\rVert^2$이 $\lVert\sigma_ts_\theta+\varepsilon\rVert^2$이 되어 노이즈 $\varepsilon$을 맞히는 문제가 된다고 적었습니다. 이 가중치의 이유는 적지 않았는데, $t\to0$에서 $\sigma_t\to0$이라 조건부 score의 크기 $1/\sigma_t$가 터지는 것을 막고 모든 시각에 비슷한 무게를 주기 때문입니다. 25.6절이 이것을 ε-매개변수화로 다시 정리합니다.

:::fig scoremix
:::

:::ex 예제 4 — 조건부 score와 손실
$\beta=1$, $\sigma=\sqrt2$, $t=\frac12\ln2$, $x_0=2\sqrt2$, $x_t=3$일 때 조건부 score, $\varepsilon$, 그리고 $s_\theta=0$이고 $\lambda=\sigma_t^2$일 때 손실 항의 값은?
---
$\sigma_t^2=1-e^{-\ln2}=\frac12$, 평균은 $e^{-t}x_0=\frac1{\sqrt2}\cdot2\sqrt2=2$이므로 조건부 score는 $-\frac{3-2}{1/2}=-2$입니다. $\varepsilon=\frac{3-2}{\sigma_t}=\sqrt2$이고 $-\varepsilon/\sigma_t=-\sqrt2\cdot\sqrt2=-2$로 맞습니다. 손실 항은 $\frac12\cdot(0+2)^2=2$입니다.
:::

:::ex 예제 5 — 사후 평균으로서의 score
데이터가 $\pm1$ 두 점(확률 반반)이고 $\gamma_t=1$, $\sigma_t^2=1$, 곧 $p_t=\frac12\N(1,1)+\frac12\N(-1,1)$이다. $x=0.5$에서 두 조건부 score, 사후확률, 진짜 score를 구하라.
---
조건부 score는 $x_0=1$이면 $-(0.5-1)=0.5$, $x_0=-1$이면 $-(0.5+1)=-1.5$입니다. 사후확률은 $P(X_0=1\mid x)=\frac1{1+e^{-2x}}=\frac1{1+e^{-1}}\approx0.731$입니다. 진짜 score는 $0.731\cdot0.5+0.269\cdot(-1.5)\approx-0.038$이고, 닫힌 식 $-x+\tanh x=-0.5+0.462$와 같습니다. 학습 중에 보는 라벨은 $0.5$ 아니면 $-1.5$이지만, 평균으로 수렴하는 값은 $-0.038$입니다.
:::
` },
      { k: '25.4', src: 'W14 월 · 필기 1–5', title: 'sliced score matching', body: R`
:::idea 쉽게 말하면
(A1)은 조건부 분포 $p_{t|0}$를 식으로 알아야 쓸 수 있습니다. sliced score matching은 정답 화살표가 전혀 필요 없습니다. 부분적분으로 모르는 $p_t$의 미분을 신경망 쪽으로 옮기면 손실에 $s_\theta$의 발산(divergence)이 남고, 발산은 무작위 방향 하나로 잘라 본 변화율의 평균으로 싸게 추정됩니다.
:::

:::hand 수업 필기 — 세 손실과 (A2)
원래 손실과 (A1)에 이어, (A2) sliced score matching은
$$\mathcal L(\theta)=\int_0^T\lambda(t)\,\E_{X_t}\Big[\lVert s_\theta(X_t,t)\rVert^2+2\,\E_v\Big[\frac{d}{dh}\,v^Ts_\theta(X_t+hv,t)\Big|_{h=0}\Big]\Big]dt+C$$
입니다. $v\in\R^d$는 $\E[v_iv_j]=\delta_{ij}$, 곧 $\E_v[vv^T]=I$인 무작위 벡터이고, 판서의 예는 $v_1,\dots,v_d\sim\N(0,1)$ 독립입니다. 원래 손실과 모양이 아주 다르지만 상수 $C$만큼만 다르다는 것이 이날의 목표입니다. 순서는 다음과 같습니다.

1. Hutchinson: $\E_v[v^TAv]=\mathrm{Tr}(A)$.
2. 원래 손실을 펼치면 $\lVert s\rVert^2-2\langle s,\nabla\log p_t\rangle+\lVert\nabla\log p_t\rVert^2$이고 마지막 항은 $C$로 보냅니다.
3. 부분적분(Gauss–Green): $-\E_{X_t}\langle s_\theta,\nabla\log p_t\rangle=\E_{X_t}[\nabla_x\cdot s_\theta]$.
4. 발산은 Jacobian $D_xs_\theta\in\R^{d\times d}$의 trace이므로 1을 $A=D_xs_\theta$에 씁니다.
5. $v^TD_xs_\theta\,v=\frac{d}{dh}v^Ts_\theta(x+hv,t)\big|_{h=0}$ (Jacobian–벡터 곱, JVP).
:::

:::key Hutchinson trace 추정량
무작위 벡터 $v\in\R^n$이 $\E[vv^T]=I_n$을 만족하면 모든 $A\in\R^{n\times n}$에 대해
$$\E_v\big[v^TAv\big]=\mathrm{Tr}(A)$$
이다. 증명은 $v^TAv=\mathrm{Tr}(v^TAv)=\mathrm{Tr}(Avv^T)$(trace의 순환성)와 기댓값·trace의 선형성으로 끝난다.
:::

:::warn 판서 표기
판서와 말 모두 trace의 순환성을 $\mathrm{Tr}(BCD)=\mathrm{Tr}(DBC)=\mathrm{Tr}(CBD)$로 적었지만 마지막은 $\mathrm{Tr}(CDB)$가 맞습니다. 증명이 실제로 쓰는 $\mathrm{Tr}(v^TAv)=\mathrm{Tr}(Avv^T)$는 $B=v^T$, $C=A$, $D=v$인 올바른 순환이라 결론은 그대로입니다. 첫 쪽의 (A2)는 미분이 $\frac{d}{dt}$처럼 적혀 있지만 $\frac{d}{dh}$가 맞습니다. 셋째 쪽 첫 줄의 적분은 $dt$로 끝나지만 공간 적분이므로 $dx$입니다.
:::

**부분적분 한 단계.** $X_t\sim p_t$이므로
$$-\E_{X_t}\langle s_\theta,\nabla\log p_t\rangle=-\int\Big\langle s_\theta(x,t),\frac{\nabla p_t(x)}{p_t(x)}\Big\rangle p_t(x)\,dx=-\int\langle s_\theta,\nabla p_t\rangle\,dx=\int(\nabla_x\cdot s_\theta)\,p_t\,dx$$
입니다. 마지막 등호는 좌표마다 $\int s_i\,\partial_ip_t\,dx=-\int(\partial_is_i)\,p_t\,dx$를 쓴 것이고, 무한대에서 $s_\theta p_t\to0$이라 경계항이 사라집니다. 강의는 이것을 ‘compact support’라고 불렀지만 가우시안은 지지집합이 유계가 아니므로, 실제로 필요한 것은 무한대에서 충분히 빨리 줄어든다는 조건입니다. 결과는
$$\mathcal L(\theta)=\int_0^T\lambda(t)\,\E_{X_t\sim p_t}\big[\lVert s_\theta(X_t,t)\rVert^2+2\,\nabla_x\cdot s_\theta(X_t,t)\big]dt+C$$
로, 모르는 $p_t$의 미분이 미분할 수 있는 신경망 쪽으로 옮겨 갔습니다. 이제 $X_t$의 표본만 있으면 됩니다.

:::key sliced score matching (A2)
$$\mathcal L(\theta)=\int_0^T\lambda(t)\,\E_{X_t}\Big[\lVert s_\theta(X_t,t)\rVert^2+2\,\E_v\Big[\frac{d}{dh}\,v^Ts_\theta(X_t+hv,t)\Big|_{h=0}\Big]\Big]dt+C,\qquad\E[vv^T]=I$$
이다. 근거는 $\nabla_x\cdot s=\mathrm{Tr}(D_xs)=\E_v[v^TD_xs\,v]$와 $\frac{d}{dh}v^Ts(x+hv)\big|_{h=0}=v^TD_xs(x)\,v$이다. $p_t$도 $p_{t|0}$도 필요 없다.
:::

**왜 ‘sliced’이고 왜 싼가.** $d\times d$ Jacobian을 만들려면 역전파를 $d$번 해야 합니다. $64\times64\times3$ 이미지면 $d=12288$이고 원소가 약 $1.5\times10^8$개입니다. JVP $D_xs_\theta\,v$는 무작위 방향 $v$ 하나를 따라 $s_\theta$가 어떻게 변하는지, 곧 벡터장을 한 방향으로 자른 단면만 보므로, 자동 미분의 forward mode로 순전파 한 번 정도의 비용에 계산됩니다. 교수님은 DSM과 SSM 모두 잘 작동한다고 알려져 있다고 했습니다.

:::fig ssmloss
:::

:::ex 예제 6 — Hutchinson을 손으로
$A=\begin{pmatrix}1&2\\3&4\end{pmatrix}$에 부호가 무작위인 $v\in\{\pm1\}^2$(각 경우 확률 $\frac14$)를 쓰면 $v^TAv$의 값과 평균은?
---
$v^TAv=a_{11}v_1^2+a_{22}v_2^2+v_1v_2(a_{12}+a_{21})=5+5v_1v_2$입니다. $v=(1,1),(1,-1),(-1,1),(-1,-1)$에서 $10,0,0,10$이고 평균은 $5=\mathrm{Tr}A$입니다. 비대각 원소는 $\E[v_1v_2]=0$이라 지워집니다.
:::

:::ex 예제 7 — 1차원에서 두 손실 비교
$p_t=\N(0,1)$이고 $s_a(x)=ax$일 때, (A2)의 피적분 함수 $\E[s_a^2+2s_a']$와 원래 손실 $\E[(s_a-\nabla\log p)^2]$를 비교하라.
---
(A2) 쪽은 $\E[a^2X^2]+2a=a^2+2a$, 원래 손실은 $\E[(aX+X)^2]=(a+1)^2=a^2+2a+1$입니다. 차이는 상수 $1=\E\lvert\nabla\log p\rvert^2$이고, 둘 다 $a=-1$, 곧 참 score $-x$에서 최소입니다.
:::

:::ex 예제 8 — JVP를 스칼라 미분으로
$s(x)=(x_1^2,\,x_1x_2)$, $x=(1,3)$, $v=(1,2)$일 때 $v^TD_xs\,v$를 두 가지로 계산하라.
---
$D_xs=\begin{pmatrix}2x_1&0\\x_2&x_1\end{pmatrix}=\begin{pmatrix}2&0\\3&1\end{pmatrix}$이므로 $D_xs\,v=(2,5)$이고 $v^TD_xs\,v=2+10=12$입니다. 스칼라로는 $g(h)=v^Ts(x+hv)=(1+h)^2+2(1+h)(3+2h)=7+12h+5h^2$이므로 $g'(0)=12$로 같습니다. 이 점에서 발산은 $\mathrm{Tr}\,D_xs=3$이고, $v$를 무작위로 바꿔 가며 평균하면 $3$으로 모입니다.
:::
` },
      { k: '25.5', src: 'W14 월 · 필기 5–7', title: 'VE와 VP, 한 번에 뽑기', body: R`
:::idea 쉽게 말하면
실제로 쓰는 forward 과정은 두 가지입니다. VE는 잔잔한 물에 떨어진 잉크처럼 끝없이 퍼지고, VP는 용수철에 묶인 잉크처럼 일정한 폭에서 멈춥니다. 둘 다 시각 $t$의 표본을 SDE를 한 걸음씩 풀지 않고 ‘데이터를 줄이고 가우시안 하나를 더하는’ 한 줄로 만들 수 있습니다.
:::

:::hand 수업 필기 — 두 가지 OU 과정과 Remark
OU 과정의 조건부 분포는 $X_t\mid X_0\sim\N\big(e^{-\beta t}X_0,\frac{\sigma^2}{2\beta}(1-e^{-2\beta t})\big)$입니다.

(i) VE(variance exploding): $dX_t=\sigma\,dW_t$, 곧 $\beta\to0$인 경우. 평균은 $e^{-\beta t}X_0\to X_0$이고, 분산은 $\beta=0$에서 $\frac00$ 꼴이라 $\beta$에 대해 로피탈 정리를 쓰면 $\frac{2t\sigma^2e^{-2\beta t}}2\to t\sigma^2$입니다. 따라서 $X_t\mid X_0\sim\N(X_0,\,t\sigma^2I)$이고, $t\to\infty$에서 분산이 폭발합니다.

(ii) VP(variance preserving): $dX_t=-\beta X_t\,dt+\sigma\,dW_t$. $t\to\infty$에서 분산이 $\frac{\sigma^2}{2\beta}$로 수렴합니다.

Remark: 두 경우 모두 $X_t\mid X_0\sim\N(\gamma_tX_0,\sigma_t^2I)$ 꼴입니다. $\varepsilon\sim\N(\mathbf 0,I)$를 $X_0$와 독립으로 뽑아 $Y_t=\gamma_tX_0+\sigma_t\varepsilon$로 두면 $X_t\overset{D}{=}Y_t$입니다.
:::

| | $\gamma_t$ | $\sigma_t^2$ | $t\to\infty$ |
|---|---|---|---|
| VE $dX_t=\sigma\,dW_t$ | $1$ | $t\sigma^2$ | 분산이 무한대로 |
| VP $dX_t=-\beta X_t\,dt+\sigma\,dW_t$ | $e^{-\beta t}$ | $\frac{\sigma^2}{2\beta}(1-e^{-2\beta t})$ | $\N(\mathbf 0,\frac{\sigma^2}{2\beta}I)$ |

:::key VE와 VP
VE 과정 $dX_t=\sigma\,dW_t$는 $X_t\mid X_0\sim\N(X_0,t\sigma^2I)$이고, VP 과정 $dX_t=-\beta X_t\,dt+\sigma\,dW_t$는 $X_t\mid X_0\sim\N\big(e^{-\beta t}X_0,\frac{\sigma^2}{2\beta}(1-e^{-2\beta t})I\big)$이다. VE는 VP에서 $\beta\to0$으로 보낸 극한이다.
:::

**이름의 뜻.** VP의 ‘분산 보존’이 정확히 성립하는 것은 $\Var(X_0)=\frac{\sigma^2}{2\beta}$일 때입니다. 그러면 $\Var(X_t)=e^{-2\beta t}\frac{\sigma^2}{2\beta}+\frac{\sigma^2}{2\beta}(1-e^{-2\beta t})=\frac{\sigma^2}{2\beta}$로 모든 $t$에서 같습니다. 데이터를 분산 $1$로 정규화했다면 $\sigma^2=2\beta$로 고릅니다. 강의는 분산이 일정한 값에 머문다고만 했습니다. 샘플링을 시작할 때 VE는 평균이 줄지 않으므로 $T\sigma^2$이 데이터의 퍼짐보다 훨씬 커야 출발 분포를 $\N(\mathbf 0,T\sigma^2I)$로 볼 수 있습니다.

:::key 한 번에 뽑기
$X_t\mid X_0\sim\N(\gamma_tX_0,\sigma_t^2I)$이고 $\varepsilon\sim\N(\mathbf 0,I)$가 $X_0$와 독립이면
$$X_t\overset{D}{=}\gamma_tX_0+\sigma_t\varepsilon$$
이다. $X_0=x_0$를 고정하면 오른쪽도 $\N(\gamma_tx_0,\sigma_t^2I)$이므로 조건부 분포가 같고, $p_0$로 평균하면 주변 분포도 같다.
:::

:::warn 판서 표기
판서는 이 쪽과 뒤의 두 쪽에서 $\varepsilon\sim\N(0,1)$로 적었습니다. 공분산이 $\sigma_t^2I$이므로 $d$차원에서는 $\varepsilon\sim\N(\mathbf 0,I)$를 뜻합니다.
:::

학습할 때 시각 $t$의 표본이 필요하면 SDE를 $t$까지 시뮬레이션하지 않고 데이터 점을 $\gamma_t$배로 줄인 뒤 가우시안 하나를 더하면 됩니다. VAE의 재매개변수화 $\mathbf z=\mu+\sigma\odot\varepsilon$([[ch23:23.7|23.7절]])과 같은 꼴입니다.

:::fig vevp
:::

:::ex 예제 9 — VE는 VP의 극한
$\sigma=2$, $t=3$일 때 VE의 조건부 분산과, $\beta=1,\,0.1,\,0.01,\,10^{-4}$일 때 VP의 조건부 분산을 비교하라.
---
VE는 $t\sigma^2=12$입니다. VP의 $\frac{4}{2\beta}(1-e^{-6\beta})$는 차례로 $1.995$, $9.024$, $11.647$, $11.996$으로 $12$에 다가갑니다.
:::

:::ex 예제 10 — 한 번에 뽑기
VP, $\beta=1$, $\sigma=\sqrt2$, $t=\frac12\ln2$에서 $x_0=2\sqrt2$, $\varepsilon=\sqrt2$를 뽑았다. $x_t$는? VE, $\sigma=1$, $t=4$에서 $x_0=1$, $\varepsilon=0.5$이면?
---
VP는 $\gamma_t=e^{-t}=\frac1{\sqrt2}$, $\sigma_t=\frac1{\sqrt2}$이므로 $x_t=2+1=3$입니다(예제 4와 같은 점). VE는 $\gamma_t=1$, $\sigma_t=\sqrt{4}=2$이므로 $x_t=1+2\cdot0.5=2$입니다.
:::
` },
      { k: '25.6', src: 'W14 월 · 필기 7–9', title: 'ε-매개변수화와 학습', body: R`
:::idea 쉽게 말하면
조건부 score는 더해진 노이즈 $\varepsilon$을 $-\frac1{\sigma_t}$배 한 것입니다. 그렇다면 신경망에게 score를 맞히라고 하는 대신 노이즈 자체를 맞히라고 하면 됩니다. 노이즈는 어느 시각에서나 표준 가우시안이라 목표의 크기가 일정하고, 학습이 훨씬 쉬워집니다. 교수님은 이 기법을 ‘매우 중요’하다고 했습니다.
:::

:::hand 수업 필기 — 조건부 score, ε-매개변수화, 학습
$\log p_{t|0}(x_t\mid x_0)=-\frac1{2\sigma_t^2}\lVert x_t-\gamma_tx_0\rVert^2+C$이므로 $\nabla_{x_t}\log p_{t|0}(x_t\mid x_0)=-\frac{x_t-\gamma_tx_0}{\sigma_t^2}$이고, $X_t\overset{D}{=}\gamma_tX_0+\sigma_t\varepsilon$를 넣으면
$$\nabla_{x_t}\log p_{t|0}(X_t\mid X_0)\overset{D}{=}-\frac{\varepsilon}{\sigma_t}$$
입니다. scaled score network를 $\varepsilon_\theta(x_t,t):=-\sigma_t\,s_\theta(x_t,t)$로 정의하면 (A1)은
$$\mathcal L(\theta)=\int_0^T\frac{\lambda(t)}{\sigma_t^2}\,\E_{X_0\sim p_0}\E_{\varepsilon\sim\N(\mathbf 0,I)}\big\lVert\varepsilon_\theta(\gamma_tX_0+\sigma_t\varepsilon,t)-\varepsilon\big\rVert^2dt$$
가 됩니다. 시간 적분은 $t\sim U[0,T]$의 기댓값으로 바꿉니다: $\int_0^Tf(t)\,dt=T\,\E_{t\sim U[0,T]}[f(t)]$.
:::

:::key ε-매개변수화
$\varepsilon_\theta(x_t,t)=-\sigma_t\,s_\theta(x_t,t)$, 곧 $s_\theta=-\varepsilon_\theta/\sigma_t$로 두면 denoising score matching은
$$\mathcal L(\theta)=T\,\E_{t\sim U[0,T],\,X_0\sim p_0,\,\varepsilon\sim\N(\mathbf 0,I)}\Big[\frac{\lambda(t)}{\sigma_t^2}\big\lVert\varepsilon_\theta(\gamma_tX_0+\sigma_t\varepsilon,t)-\varepsilon\big\rVert^2\Big]$$
이 된다. 신경망은 score 대신 더해진 노이즈를 맞히고, score는 $-\varepsilon_\theta/\sigma_t$로 되찾는다.
:::

**가중치가 $\lambda/\sigma_t^2$인 이유.** $s_\theta-\nabla\log p_{t|0}=-\frac{\varepsilon_\theta}{\sigma_t}+\frac{\varepsilon}{\sigma_t}=-\frac{\varepsilon_\theta-\varepsilon}{\sigma_t}$이고, 제곱하면 부호는 사라지고 $\frac1{\sigma_t^2}$이 남습니다. $\lambda(t)=\sigma_t^2$로 고르면 가중치가 $1$이 되어 손실은 그냥 $\lVert\varepsilon_\theta-\varepsilon\rVert^2$이고, 이것이 25.3절의 $\lVert\sigma_ts_\theta+\varepsilon\rVert^2$와 같은 식입니다.

:::warn 판서 표기
녹화 음성으로는 가중치가 ‘람다 t 시그마 t 제곱’처럼 들려 곱셈으로 오해할 수 있지만, 판서대로 나눗셈 $\lambda(t)/\sigma_t^2$가 맞습니다. 위처럼 $-\frac1{\sigma_t}$를 제곱해서 생기는 인자이기 때문입니다.
:::

**왜 성능이 달라지는가.** score를 직접 맞히면 목표 $-\varepsilon/\sigma_t$의 크기가 약 $1/\sigma_t$라서 $t\to0$에서 터집니다. 노이즈를 맞히면 목표 $\varepsilon$의 크기가 시각과 상관없이 약 $1$이고, 신경망은 모든 $t$에서 같은 종류의 문제를 풉니다. 교수님은 이 기법이 있고 없음에 따라 성능이 많이 다르다고 했습니다. 강의는 이것을 reparametrization이라고도 불렀지만 VAE의 재매개변수화와는 다르다고 덧붙였습니다. VAE는 확률변수를 다시 쓰고, 여기서는 신경망의 출력을 다시 씁니다.

:::key 학습 루프
손실이 충분히 작아질 때까지 되풀이한다.
1. $X_0\sim p_0=p_{data}$, $t\sim U[0,T]$, $\varepsilon\sim\N(\mathbf 0,I)$를 뽑는다.
2. $X_t=\gamma_tX_0+\sigma_t\varepsilon$를 만든다($\gamma_t$, $\sigma_t$는 VE·VP 표의 닫힌 식).
3. $\frac{\lambda(t)}{\sigma_t^2}\nabla_\theta\lVert\varepsilon_\theta(X_t,t)-\varepsilon\rVert^2$로 최적화 한 걸음을 간다.
:::

한 번 뽑은 $(t,X_0,\varepsilon)$이 손실의 불편 추정량을 주므로 확률적 경사 하강법을 그대로 쓸 수 있고, 앞의 $T$는 최소점을 바꾸지 않습니다. 강의는 학습에서 멈췄습니다. 샘플링은 25.2절의 reverse Euler–Maruyama에서 score 자리에 $s_\theta=-\varepsilon_\theta/\sigma_t$를 넣으면 됩니다. 12/2 수업은 남은 부분과 DDPM의 시작을 다룬다고 예고했습니다.

:::fig epsweight
:::

:::ex 예제 11 — 두 손실의 크기
VE, $\sigma_t=2$, $\varepsilon=0.5$(예제 10의 점)에서 신경망이 $s_\theta=-0.2$를 냈다. $\varepsilon_\theta$, 노이즈 손실 $\lVert\varepsilon_\theta-\varepsilon\rVert^2$, score 손실 $\lVert s_\theta-\nabla\log p_{t|0}\rVert^2$는?
---
$\varepsilon_\theta=-2\cdot(-0.2)=0.4$이고 노이즈 손실은 $(0.4-0.5)^2=0.01$입니다. 조건부 score는 $-0.5/2=-0.25$이므로 score 손실은 $(-0.2+0.25)^2=0.0025$입니다. $0.0025=0.01/\sigma_t^2$로 가중치 $1/\sigma_t^2$이 그대로 보입니다.
:::

:::ex 예제 12 — 시간 적분을 표본으로
$f(t)=t^2$, $T=3$일 때 $\int_0^Tf(t)\,dt$와 $T\,\E_{t\sim U[0,T]}[f(t)]$를 비교하라.
---
$\int_0^3t^2\,dt=9$이고, $\E[t^2]=\frac{T^2}3=3$이므로 $T\cdot3=9$로 같습니다.
:::
` },
    ],
    problems: [
      // 25.1
      { sec: '25.1', type: 'mc', lv: 1, q: R`score $\nabla_x\log p(x)$에 대한 설명으로 옳은 것은?`,
        choices: [R`밀도가 가장 빨리 커지는 방향을 가리키고, 정규화 상수를 몰라도 계산된다`, R`밀도 $p(x)$의 값 자체이다`, R`정규화 상수를 알아야만 계산된다`, R`항상 원점을 가리킨다`], ans: 0,
        sol: R`$\nabla\log p=\nabla p/p$이므로 $\nabla p$와 같은 방향입니다. $p=\tilde p/Z$이면 $\nabla\log p=\nabla\log\tilde p$라서 $Z$가 사라집니다. 원점을 가리키는 것은 평균이 $0$인 가우시안의 경우뿐입니다.` },
      { sec: '25.1', type: 'num', lv: 1, q: R`$\N(1,\,4)$의 score를 $x=3$에서 구하시오.`, ans: '-0.5', ansTex: R`-\frac{3-1}4=-0.5`,
        sol: R`가우시안의 score는 $-\frac{x-m}{s^2}=-\frac24=-0.5$입니다. 평균 $1$ 쪽, 곧 왼쪽을 가리킵니다.` },
      { sec: '25.1', type: 'num', lv: 2, q: R`혼합 $p=\frac12\N(2,1)+\frac12\N(-2,1)$의 score를 $x=-1$에서 구하시오.`, ans: '1-2*tanh(2)', ansTex: R`1-2\tanh2\approx-0.928`,
        sol: R`score는 $-x+2\tanh(2x)$이므로 $1+2\tanh(-2)=1-2\cdot0.964\approx-0.928$입니다. 예제 1의 값과 부호만 반대로, 가까운 봉우리 $-2$ 쪽을 가리킵니다.` },
      { sec: '25.1', type: 'mc', lv: 2, q: R`forward SDE를 거꾸로 풀 때 $X_{k-1}=X_k-\Delta t\,f-g\sqrt{\Delta t}\,Z_k$처럼 노이즈만 거꾸로 더하면 데이터로 돌아가지 못하는 이유로 가장 알맞은 것은?`,
        choices: [R`새 노이즈는 분산을 늘리기만 해서, 퍼진 분포를 데이터 쪽으로 모으지 못한다`, R`$Z_k$의 부호가 틀렸기 때문이다`, R`$\Delta t$가 음수가 되기 때문이다`, R`drift $f$를 계산할 수 없기 때문이다`], ans: 0,
        sol: R`노이즈의 부호는 분포에 영향을 주지 않습니다. 분산을 줄여 데이터의 뾰족한 모양을 되살리는 일은 밀도가 높은 쪽을 가리키는 drift, 곧 score 항 $-g^2\nabla\log p_t$만 할 수 있습니다.` },
      { sec: '25.1', type: 'mc', lv: 1, q: R`OU forward 과정을 충분히 긴 $T$까지 돌렸을 때, reverse SDE의 출발 분포로 실제로 쓰는 것은?`,
        choices: [R`$\N(\mathbf 0,\sigma_T^2I)$`, R`데이터 분포 $p_0$`, R`$\N(\mathbf 0,T\,I)$`, R`균등분포`], ans: 0,
        sol: R`$X_T\mid X_0\sim\N(e^{-\beta T}X_0,\sigma_T^2I)$이고 $e^{-\beta T}\approx0$이므로 $p_T\approx\N(\mathbf 0,\sigma_T^2I)$입니다. 이것은 데이터를 몰라도 뽑을 수 있습니다.` },
      { sec: '25.1', type: 'open', lv: 2, q: R`1차원 VP 과정 $dX_t=-\beta X_t\,dt+\sigma\,dW_t$에서 데이터가 $p_0=\N(0,a)$라 하자. (1) $p_t$를 구하시오. (2) score $\nabla\log p_t$와 reverse drift $f-g^2\nabla\log p_t$를 쓰시오. (3) $a=\frac{\sigma^2}{2\beta}$일 때 reverse drift가 $\beta x$가 됨을 보이고 뜻을 설명하시오.`,
        sol: R`**(1)** $X_t$는 $e^{-\beta t}X_0$에 독립인 $\N(0,\sigma_t^2)$를 더한 것이므로 $p_t=\N(0,v_t)$, $v_t=e^{-2\beta t}a+\frac{\sigma^2}{2\beta}(1-e^{-2\beta t})$.
**(2)** score는 $-x/v_t$이고 reverse drift는 $-\beta x+\sigma^2x/v_t$입니다.
**(3)** $a=\frac{\sigma^2}{2\beta}$이면 $v_t=\frac{\sigma^2}{2\beta}$로 일정하고 reverse drift는 $-\beta x+2\beta x=\beta x$입니다. 거꾸로 걸으므로 $x\mapsto x-\Delta t\,\beta x$, 곧 원점으로 끌어당기는 OU와 같은 모양이 되어, 정상 상태의 OU는 거꾸로 돌려도 똑같아 보입니다.`,
        rubric: R`- (1) $p_t$의 분산 — 4점
- (2) score와 reverse drift — 3점
- (3) $\beta x$와 해석 — 3점` },
      // 25.2
      { sec: '25.2', type: 'num', lv: 1, q: R`$p_t=\N(0,1)$인 정상 OU($\beta=1$, $\sigma=\sqrt2$)에서 reverse Euler–Maruyama 한 걸음을 $\bar X_k=1$, $\Delta t=0.1$, $Z_k=1$로 가면 $\bar X_{k-1}$은?`, ans: '0.9+sqrt(0.2)', ansTex: R`1-0.1\cdot1+\sqrt2\sqrt{0.1}\approx1.347`,
        sol: R`reverse drift는 $f-g^2\nabla\log p=-x+2x=x$이므로 $\bar X_{k-1}=1-0.1\cdot1+\sqrt{0.2}\cdot1\approx0.9+0.447=1.347$입니다.` },
      { sec: '25.2', type: 'mc', lv: 2, q: R`reverse Euler–Maruyama 한 걸음으로 옳은 것은? ($t_k=k\Delta t$, $Z_k\sim\N(\mathbf 0,I)$)`,
        choices: [R`$X_{k-1}=X_k-\Delta t\big[f(X_k,t_k)-g^2\nabla\log p_{t_k}(X_k)\big]+g\sqrt{\Delta t}\,Z_k$`, R`$X_{k-1}=X_k+\Delta t\big[f(X_k,t_k)-g^2\nabla\log p_{t_k}(X_k)\big]+g\sqrt{\Delta t}\,Z_k$`, R`$X_{k-1}=X_k-\Delta t\big[f(X_k,t_k)+g^2\nabla\log p_{t_k}(X_k)\big]+g\sqrt{\Delta t}\,Z_k$`, R`$X_{k-1}=X_k-\Delta t\,f(X_k,t_k)-g\sqrt{\Delta t}\,Z_k$`], ans: 0,
        sol: R`시간 뒤집기 $Y_t=\bar X_{T-t}$의 drift는 $-[f-g^2\nabla\log p]$입니다. 괄호를 풀면 score 항은 $+\Delta t\,g^2\nabla\log p$로, 표본을 밀도가 높은 쪽으로 밉니다. 넷째는 score 항이 없는 잘못된 방법입니다.` },
      { sec: '25.2', type: 'num', lv: 2, q: R`forward $dX_t=dW_t$, $p_0=\N(0,1)$에서 $p_t=\N(0,1+t)$이다. $t=3$에서 $X\sim\N(0,4)$로 출발해 $\Delta t=1$로 reverse 한 걸음을 가면 분산은?`, ans: '3.25', ansTex: R`\Big(1-\frac14\Big)^2\cdot4+1=3.25`,
        sol: R`score $-x/4$를 넣으면 $X'=X-1\cdot\big(0-1\cdot(-\frac X4)\big)+Z=0.75X+Z$이고 분산은 $0.5625\cdot4+1=3.25$입니다. 참값 $p_2$의 분산은 $3$이고, score 항이 없으면 $5$가 됩니다.` },
      { sec: '25.2', type: 'mc', lv: 2, q: R`$Y_t=\bar X_{T-t}$로 시간을 뒤집을 때 노이즈 항의 부호를 신경 쓰지 않아도 되는 이유는?`,
        choices: [R`가우시안이 대칭이라 거꾸로 센 증분 $W_T-W_{T-s}$도 브라운 운동의 증분과 분포가 같기 때문이다`, R`$g$가 항상 양수이기 때문이다`, R`노이즈 항이 $\Delta t$에 비례해 무시할 만하기 때문이다`, R`score 항이 노이즈를 상쇄하기 때문이다`], ans: 0,
        sol: R`$\N(\mathbf 0,hI)$는 $-1$배를 해도 같은 분포이고, 거꾸로 센 증분들도 서로 독립입니다. 그래서 $\bar W$를 보통의 $W$로 바꿔 써도 됩니다.` },
      { sec: '25.2', type: 'open', lv: 3, proof: true, quiz: true, q: R`reverse SDE $d\bar X_t=\big[f-g^2\nabla\log p_t\big](\bar X_t,t)\,dt+g(t)\,d\bar W_t$, $\bar X_T\sim p_T$를 다룬다. (a) $Y_t=\bar X_{T-t}$의 SDE를 유도하고 노이즈 항의 부호를 설명하시오. (b) $Y$에 Euler–Maruyama를 써서 $X_{k-1}$에 대한 reverse Euler–Maruyama 한 걸음을 쓰시오. (c) $p_0=\N(0,1)$, $\beta=1$, $\sigma=\sqrt2$인 OU에서 reverse drift를 구하고 $\bar X_k=2$, $\Delta t=0.5$, $Z_k=0.5$로 한 걸음 가시오.`,
        sol: R`**(a)** $s=T-t$이면 $ds=-dt$이므로 $dY_t=-\big[f-g^2\nabla\log p_{T-t}\big](Y_t,T-t)\,dt+g(T-t)\,dW_t$, $Y_0\sim p_T$입니다. 거꾸로 센 증분 $W_T-W_{T-s}$는 가우시안의 대칭성 때문에 브라운 운동의 증분과 분포가 같아, 노이즈의 부호는 상관없습니다.
**(b)** $Y$의 시각 $T-t_k$에서 $T-t_{k-1}$로, 곧 $X$의 시각 $t_k$에서 $t_{k-1}$로 가는 한 걸음은 $X_{k-1}=X_k-\Delta t\big[f(X_k,t_k)-g^2(t_k)\nabla\log p_{t_k}(X_k)\big]+g(t_k)\sqrt{\Delta t}\,Z_k$입니다.
**(c)** $\frac{\sigma^2}{2\beta}=1$이라 $p_t=\N(0,1)$, score $-x$이고 reverse drift는 $-x+2x=x$입니다. 한 걸음은 $2-0.5\cdot2+\sqrt2\sqrt{0.5}\cdot0.5=1.5$입니다.`,
        rubric: R`- (a) $ds=-dt$로 drift의 부호 — 3점
- (a) 노이즈 부호가 상관없는 이유 — 2점
- (b) reverse Euler–Maruyama 식 — 2점
- (c) reverse drift $x$와 값 $1.5$ — 3점` },
      { sec: '25.2', type: 'open', lv: 3, proof: true, q: R`forward $dX_t=\sigma\,dW_t$, $p_0=\N(0,a)$이면 $p_t=\N(0,v_t)$, $v_t=a+\sigma^2t$이다. (1) reverse Euler–Maruyama 한 걸음 $X'$을 $X$와 $Z$로 쓰시오. (2) $X\sim\N(0,v_t)$이면 $\Var(X')=v_{t-\Delta t}+\frac{\sigma^4\Delta t^2}{v_t}$임을 보이시오. (3) score 항을 빼고 노이즈만 더한 걸음의 분산과 비교해 score 항의 역할을 설명하시오.`,
        sol: R`**(1)** $f=0$, score $-x/v_t$이므로 $X'=X-\Delta t\big(0-\sigma^2(-X/v_t)\big)+\sigma\sqrt{\Delta t}\,Z=\big(1-\frac{\sigma^2\Delta t}{v_t}\big)X+\sigma\sqrt{\Delta t}\,Z$.
**(2)** $Z$가 $X$와 독립이므로 $\Var(X')=\big(1-\frac{\sigma^2\Delta t}{v_t}\big)^2v_t+\sigma^2\Delta t=v_t-2\sigma^2\Delta t+\frac{\sigma^4\Delta t^2}{v_t}+\sigma^2\Delta t=v_t-\sigma^2\Delta t+\frac{\sigma^4\Delta t^2}{v_t}$이고 $v_t-\sigma^2\Delta t=v_{t-\Delta t}$입니다.
**(3)** 노이즈만 더하면 $v_t+\sigma^2\Delta t$로 분산이 늘어 참값에서 $2\sigma^2\Delta t$만큼 멀어집니다. score 항이 $X$를 $1-\frac{\sigma^2\Delta t}{v_t}$배로 줄여 분산을 $2\sigma^2\Delta t$만큼 빼 주므로, 노이즈가 더한 $\sigma^2\Delta t$를 이기고 분산이 $\Delta t^2$ 차수의 오차로 정확히 줄어듭니다.`,
        rubric: R`- (1) 한 걸음의 식 — 3점
- (2) 분산 계산과 $v_{t-\Delta t}$ — 4점
- (3) 노이즈만 더한 경우와 비교, score 항의 역할 — 3점` },
      // 25.3
      { sec: '25.3', type: 'mc', lv: 1, q: R`이상적인 score 손실 $\int\lambda\,\E\lVert s_\theta-\nabla\log p_t\rVert^2dt$를 그대로 계산할 수 없는 이유는?`,
        choices: [R`$p_t$가 모르는 데이터 분포를 흐린 것이라 그 score를 모른다`, R`$\lambda(t)$를 정할 수 없다`, R`$s_\theta$를 미분할 수 없다`, R`시간 적분이 발산한다`], ans: 0,
        sol: R`$p_t=\int p_{t|0}(\cdot\mid x_0)p_0(x_0)\,dx_0$이고 $p_0$를 모르므로 목표 $\nabla\log p_t$를 계산할 수 없습니다. DSM은 목표를 닫힌 식이 있는 조건부 score로 바꿉니다.` },
      { sec: '25.3', type: 'num', lv: 1, q: R`VP 과정 $\beta=1$, $\sigma=\sqrt2$, $t=\ln2$에서 $x_0=2$, $x_t=2$일 때 조건부 score $\nabla_x\log p_{t|0}(x_t\mid x_0)$는?`, ans: '-4/3', ansTex: R`-\frac{2-1}{3/4}=-\frac43`,
        sol: R`$\gamma_t=e^{-\ln2}=\frac12$이라 평균은 $1$이고 $\sigma_t^2=1-\frac14=\frac34$입니다. 조건부 score는 $-\frac{2-1}{3/4}=-\frac43$입니다.` },
      { sec: '25.3', type: 'num', lv: 2, q: R`바로 앞 문제의 표본에서 더해진 노이즈 $\varepsilon$은?`, ans: '2/sqrt(3)', ansTex: R`\frac{1}{\sqrt3/2}=\frac2{\sqrt3}\approx1.155`,
        sol: R`$x_t=\gamma_tx_0+\sigma_t\varepsilon$이므로 $\varepsilon=\frac{2-1}{\sqrt3/2}=\frac2{\sqrt3}\approx1.155$입니다. $-\varepsilon/\sigma_t=-\frac2{\sqrt3}\cdot\frac2{\sqrt3}=-\frac43$로 앞의 답과 맞습니다.` },
      { sec: '25.3', type: 'num', lv: 2, q: R`데이터가 $\pm1$ 두 점(확률 반반)이고 $p_t=\frac12\N(1,1)+\frac12\N(-1,1)$일 때, 진짜 score를 $x=1$에서 구하시오.`, ans: 'tanh(1)-1', ansTex: R`-1+\tanh1\approx-0.238`,
        sol: R`score는 $-x+\tanh x$이므로 $-1+0.762=-0.238$입니다. 사후확률 $P(X_0=1\mid x=1)=\frac1{1+e^{-2}}\approx0.881$로 두 조건부 score $0$과 $-2$를 평균해도 $0.881\cdot0+0.119\cdot(-2)\approx-0.238$입니다.` },
      { sec: '25.3', type: 'mc', lv: 2, q: R`denoising score matching 손실을 충분히 표현력 있는 $s_\theta$로 최소화하면 최적의 $s_\theta(x,t)$는?`,
        choices: [R`진짜 score $\nabla_x\log p_t(x)$`, R`어느 한 데이터 점의 조건부 score`, R`$\mathbf 0$`, R`조건부 score들의 최댓값`], ans: 0,
        sol: R`최소제곱의 해는 라벨의 조건부 평균 $\E[\nabla\log p_{t|0}(x\mid X_0)\mid X_t=x]$이고, 이것이 진짜 score와 같습니다. 그래서 두 손실의 최소점이 같습니다.` },
      { sec: '25.3', type: 'mc', lv: 1, q: R`OU 조건부 score $-\varepsilon/\sigma_t$를 쓰고 $\lambda(t)=\sigma_t^2$로 두면 손실 항 $\lambda\lVert s_\theta+\varepsilon/\sigma_t\rVert^2$은 무엇이 되는가?`,
        choices: [R`$\lVert\sigma_ts_\theta+\varepsilon\rVert^2$`, R`$\lVert s_\theta+\varepsilon\rVert^2$`, R`$\sigma_t^4\lVert s_\theta+\varepsilon\rVert^2$`, R`$\lVert\sigma_ts_\theta-\varepsilon\rVert^2/\sigma_t^2$`], ans: 0,
        sol: R`$\sigma_t^2\lVert s_\theta+\varepsilon/\sigma_t\rVert^2=\lVert\sigma_ts_\theta+\varepsilon\rVert^2$입니다. $-\sigma_ts_\theta$가 노이즈 $\varepsilon$을 맞히는 문제입니다.` },
      { sec: '25.3', type: 'open', lv: 3, proof: true, quiz: true, q: R`$p_t(x)=\int p_{t|0}(x\mid x_0)\,p_0(x_0)\,dx_0$이고 $\tilde u_t=\nabla_x\log p_{t|0}(X_t\mid X_0)$라 하자. (a) $\nabla_x\log p_t(x)=\E\big[\tilde u_t\mid X_t=x\big]$임을 보이시오. (b) 이를 이용해 이상적인 손실 $\int\lambda\,\E_{X_t}\lVert s_\theta-\nabla\log p_t\rVert^2dt$와 (A1) $\int\lambda\,\E_{X_0}\E_{X_t\mid X_0}\lVert s_\theta-\tilde u_t\rVert^2dt$의 차이가 $\theta$와 상관없는 상수임을 보이시오. (c) OU 과정에서 $\tilde u_t$를 쓰고, $\beta=1$, $\sigma=\sqrt2$, $t=\frac12\ln2$, $x_0=2\sqrt2$, $x_t=3$에서 값을 구하시오.`,
        sol: R`**(a)** 미분과 적분의 순서를 바꾸고 $\nabla p_{t|0}=p_{t|0}\nabla\log p_{t|0}$을 쓰면
$\nabla\log p_t(x)=\frac{1}{p_t(x)}\int\nabla_xp_{t|0}(x\mid x_0)p_0(x_0)\,dx_0=\int\frac{p_{t|0}(x\mid x_0)p_0(x_0)}{p_t(x)}\nabla\log p_{t|0}(x\mid x_0)\,dx_0$이고, 분수는 베이즈 정리로 $p_{0|t}(x_0\mid x)$이므로 $\E[\tilde u_t\mid X_t=x]$입니다.
**(b)** $\lVert s-u\rVert^2=\lVert s\rVert^2-2\langle s,u\rangle+\lVert u\rVert^2$에서 마지막 항은 $\theta$가 없어 상수입니다. $s$는 $X_t$에만 의존하므로 (a)로 $\E_{X_t}\langle s,u\rangle=\E_{X_t}\E_{X_0\mid X_t}\langle s,\tilde u\rangle$, 또 $\E_{X_t}\lVert s\rVert^2=\E_{X_t}\E_{X_0\mid X_t}\lVert s\rVert^2$입니다. 반복 기댓값으로 $\E_{X_t}\E_{X_0\mid X_t}=\E_{X_0}\E_{X_t\mid X_0}$이고, $\theta$가 없는 $\lVert\tilde u\rVert^2$를 더하고 빼면 $\E_{X_0}\E_{X_t\mid X_0}\lVert s-\tilde u\rVert^2+C$가 됩니다.
**(c)** $\tilde u_t=-\frac{X_t-e^{-\beta t}X_0}{\sigma_t^2}$입니다. 주어진 값에서 $\sigma_t^2=\frac12$, 평균 $2$이므로 $-\frac{3-2}{1/2}=-2$입니다.`,
        rubric: R`- (a) 미분을 적분 안으로, $\nabla p=p\nabla\log p$ — 2점
- (a) 베이즈 정리로 사후 평균 — 2점
- (b) 제곱 전개와 상수 항 — 2점
- (b) (a)와 반복 기댓값으로 (A1) 꼴 — 2점
- (c) 조건부 score 식과 값 $-2$ — 2점` },
      { sec: '25.3', type: 'open', lv: 2, q: R`확률변수 $X$, $Y$에 대해 $X$만의 함수 $s(X)$를 생각하자. (1) $\E\lVert s(X)-Y\rVert^2=\E\lVert s(X)-\E[Y\mid X]\rVert^2+c$이고 $c$가 $s$와 상관없음을 보이시오. (2) 이것이 denoising score matching에서 무엇에 해당하는지 설명하시오.`,
        sol: R`**(1)** $m(X)=\E[Y\mid X]$로 두고 $s-Y=(s-m)+(m-Y)$로 쓰면 교차항은 $2\E\big[\langle s-m,\ \E[m-Y\mid X]\rangle\big]=0$입니다. 따라서 $\E\lVert s-Y\rVert^2=\E\lVert s-m\rVert^2+\E\lVert m-Y\rVert^2$이고 둘째 항이 $c$입니다.
**(2)** $X=X_t$, $Y=\tilde u_t$(조건부 score)이면 $m(X_t)=\nabla\log p_t(X_t)$입니다. 조건부 score는 진짜 score에 잡음이 끼었지만 편향은 없는 라벨이고, 잡음 낀 라벨로 최소제곱을 해도 최소점은 조건부 평균, 곧 진짜 score입니다.`,
        rubric: R`- (1) 분해와 교차항이 $0$인 이유 — 6점
- (2) DSM과의 대응 — 4점` },
      // 25.4
      { sec: '25.4', type: 'num', lv: 1, q: R`$A=\begin{pmatrix}1&2\\3&4\end{pmatrix}$, $v=(1,-1)$일 때 $v^TAv$는?`, ans: '0', ansTex: R`1-2-3+4=0`,
        sol: R`$v^TAv=a_{11}-a_{12}-a_{21}+a_{22}=0$입니다. 한 번의 값은 $\mathrm{Tr}A=5$와 다르지만, 부호를 무작위로 바꿔 평균하면 $5$가 됩니다.` },
      { sec: '25.4', type: 'mc', lv: 1, q: R`Hutchinson 추정량 $\E_v[v^TAv]=\mathrm{Tr}(A)$가 성립하기 위해 무작위 벡터 $v$에 필요한 조건은?`,
        choices: [R`$\E[vv^T]=I$`, R`$\lVert v\rVert=1$`, R`$v$의 성분이 모두 양수`, R`$v$가 $A$의 고유벡터`], ans: 0,
        sol: R`$\E[v^TAv]=\mathrm{Tr}(A\,\E[vv^T])$이므로 $\E[vv^T]=I$이면 충분합니다. 표준 정규 성분이나 $\pm1$ 무작위 부호가 이 조건을 만족합니다.` },
      { sec: '25.4', type: 'mc', lv: 1, q: R`trace의 순환성으로 옳은 것은?`,
        choices: [R`$\mathrm{Tr}(BCD)=\mathrm{Tr}(DBC)=\mathrm{Tr}(CDB)$`, R`$\mathrm{Tr}(BCD)=\mathrm{Tr}(CBD)$`, R`$\mathrm{Tr}(BCD)=\mathrm{Tr}(DCB)$`, R`$\mathrm{Tr}(BCD)=\mathrm{Tr}(B)\mathrm{Tr}(C)\mathrm{Tr}(D)$`], ans: 0,
        sol: R`trace는 곱의 순서를 돌려도 같지만, 순서를 바꾸면 일반적으로 다릅니다. 판서의 $\mathrm{Tr}(CBD)$는 $\mathrm{Tr}(CDB)$의 잘못입니다. 예로 $B=\begin{pmatrix}0&1\\0&0\end{pmatrix}$, $C=\begin{pmatrix}0&0\\1&0\end{pmatrix}$, $D=\begin{pmatrix}1&0\\0&0\end{pmatrix}$이면 $\mathrm{Tr}(BCD)=1$이지만 $\mathrm{Tr}(CBD)=0$입니다.` },
      { sec: '25.4', type: 'num', lv: 2, q: R`$p_t=\N(0,4)$이고 $s_a(x)=ax$일 때, (A2)의 피적분 함수 $\E[s_a(X)^2+2s_a'(X)]$를 최소로 하는 $a$는?`, ans: '-1/4', ansTex: R`4a^2+2a\ \Rightarrow\ a=-\frac14`,
        sol: R`$\E[a^2X^2]+2a=4a^2+2a$이고 $a=-\frac14$에서 최소입니다. 참 score $-x/4$와 같습니다.` },
      { sec: '25.4', type: 'num', lv: 2, q: R`$s(x)=(x_1x_2,\,x_2^2)$, $x=(2,1)$, $v=(1,1)$일 때 $\frac{d}{dh}v^Ts(x+hv)\big|_{h=0}$은?`, ans: '5', ansTex: R`v^TD_xs\,v=(1,1)\begin{pmatrix}1&2\\0&2\end{pmatrix}\begin{pmatrix}1\\1\end{pmatrix}=5`,
        sol: R`$D_xs=\begin{pmatrix}x_2&x_1\\0&2x_2\end{pmatrix}=\begin{pmatrix}1&2\\0&2\end{pmatrix}$, $D_xs\,v=(3,2)$이므로 $5$입니다. 스칼라로는 $g(h)=(2+h)(1+h)+(1+h)^2$이고 $g'(0)=1+2+2=5$입니다.` },
      { sec: '25.4', type: 'mc', lv: 2, q: R`(A2)가 발산을 Jacobian 전체 대신 $\frac{d}{dh}v^Ts_\theta(x+hv)$로 계산하는 이유로 옳은 것은?`,
        choices: [R`Jacobian은 역전파 $d$번이 필요하지만 JVP는 순전파 한 번 정도로 계산된다`, R`Jacobian은 대칭이 아니라서 trace가 정의되지 않는다`, R`JVP가 Jacobian보다 정확하다`, R`$v$가 Jacobian의 고유벡터라서`], ans: 0,
        sol: R`$d\times d$ Jacobian을 만들려면 출력 성분마다 역전파를 해야 하지만, 방향 $v$ 하나에 대한 변화율은 forward mode 자동 미분으로 한 번에 계산됩니다. 정확도는 같고, $v$에 대한 평균을 내야 trace가 됩니다.` },
      { sec: '25.4', type: 'num', lv: 1, q: R`$64\times64\times3$ 이미지에서 $s_\theta$의 Jacobian $D_xs_\theta$의 원소 수는?`, ans: '12288^2', ansTex: R`12288^2\approx1.51\times10^8`,
        sol: R`$d=64\cdot64\cdot3=12288$이므로 $d^2\approx1.51\times10^8$개입니다.` },
      { sec: '25.4', type: 'open', lv: 3, proof: true, quiz: true, q: R`(A2) sliced score matching을 유도한다. (a) $\E[vv^T]=I$이면 $\E_v[v^TAv]=\mathrm{Tr}(A)$임을 trace의 순환성으로 보이시오. (b) $p_t$가 무한대에서 충분히 빨리 줄어들 때 $-\E_{X_t\sim p_t}\langle s_\theta,\nabla\log p_t\rangle=\E_{X_t\sim p_t}[\nabla_x\cdot s_\theta]$임을 보이시오. (c) $\frac{d}{dh}v^Ts(x+hv)\big|_{h=0}=v^TD_xs(x)\,v$임을 보이고, (a)–(c)를 모아 (A2)가 원래 손실과 상수만큼만 다름을 설명하시오.`,
        sol: R`**(a)** $v^TAv$는 $1\times1$이므로 $\mathrm{Tr}(v^TAv)=\mathrm{Tr}(Avv^T)$입니다. 기댓값과 trace는 선형이라 바꿀 수 있고 $A$는 상수이므로 $\E[v^TAv]=\mathrm{Tr}(A\,\E[vv^T])=\mathrm{Tr}(A)$입니다.
**(b)** $-\int\langle s,\frac{\nabla p_t}{p_t}\rangle p_t\,dx=-\int\langle s,\nabla p_t\rangle\,dx$이고 좌표마다 부분적분하면 $-\int s_i\partial_ip_t\,dx=\int(\partial_is_i)p_t\,dx$입니다(경계항은 $s\,p_t\to0$이라 $0$). 더하면 $\int(\nabla\cdot s)p_t\,dx=\E[\nabla\cdot s]$입니다.
**(c)** 연쇄 법칙으로 $\frac{d}{dh}s(x+hv)=D_xs(x+hv)\,v$이고 $v$는 $h$와 무관하므로 $\frac{d}{dh}v^Ts(x+hv)=v^TD_xs(x+hv)\,v$, $h=0$에서 $v^TD_xs(x)\,v$입니다. 원래 손실을 펴면 $\lVert s\rVert^2-2\langle s,\nabla\log p_t\rangle+\lVert\nabla\log p_t\rVert^2$이고 마지막 항은 $\theta$와 무관하며, (b)로 가운데 항이 $2\nabla\cdot s=2\,\mathrm{Tr}(D_xs)$가 되며, (a)와 (c)로 $2\,\E_v\big[\frac{d}{dh}v^Ts(x+hv)\big|_{h=0}\big]$가 됩니다. 이것이 (A2)입니다.`,
        rubric: R`- (a) 순환성과 선형성 — 3점
- (b) $p_t$가 약분되고 부분적분, 경계항 — 3점
- (c) 연쇄 법칙으로 JVP — 2점
- (c) 세 단계를 모아 (A2) — 2점` },
      // 25.5
      { sec: '25.5', type: 'num', lv: 1, q: R`VE 과정 $dX_t=3\,dW_t$에서 $X_2\mid X_0$의 분산은?`, ans: '18', ansTex: R`t\sigma^2=2\cdot9=18`,
        sol: R`$X_t\mid X_0\sim\N(X_0,t\sigma^2)$이므로 $18$입니다.` },
      { sec: '25.5', type: 'num', lv: 2, q: R`VP 과정 $\beta=0.5$, $\sigma=1$에서 $\Var(X_0)=1$이면 $\Var(X_3)$은?`, ans: '1', ansTex: R`e^{-3}\cdot1+(1-e^{-3})=1`,
        sol: R`$\frac{\sigma^2}{2\beta}=1=\Var(X_0)$이므로 $\Var(X_t)=e^{-2\beta t}\cdot1+1\cdot(1-e^{-2\beta t})=1$로 모든 $t$에서 같습니다. 분산 보존이 정확히 성립하는 경우입니다.` },
      { sec: '25.5', type: 'mc', lv: 1, q: R`VE와 VP에 대한 설명으로 옳은 것은?`,
        choices: [R`VE는 $\gamma_t=1$이고 조건부 분산 $t\sigma^2$이 끝없이 커지며, VP는 분산이 $\frac{\sigma^2}{2\beta}$로 수렴한다`, R`VE는 분산이 $\frac{\sigma^2}{2\beta}$로 수렴한다`, R`VP는 평균이 $X_0$에 머문다`, R`둘 다 $\gamma_t=e^{-\beta t}$이다`], ans: 0,
        sol: R`VE는 drift가 없어 평균이 $X_0$에 머물고 분산이 $t\sigma^2$로 폭발합니다. VP는 평균이 $e^{-\beta t}X_0$로 줄고 분산이 유한한 값으로 갑니다.` },
      { sec: '25.5', type: 'num', lv: 1, q: R`VP, $\beta=1$, $\sigma=\sqrt2$, $t=\ln2$에서 $x_0=4$, $\varepsilon=-1$을 뽑았을 때 한 번에 뽑기로 만든 $x_t$는?`, ans: '2-sqrt(3)/2', ansTex: R`\frac12\cdot4+\frac{\sqrt3}2\cdot(-1)\approx1.134`,
        sol: R`$\gamma_t=\frac12$, $\sigma_t=\sqrt{1-\frac14}=\frac{\sqrt3}2$이므로 $x_t=2-0.866\approx1.134$입니다.` },
      { sec: '25.5', type: 'num', lv: 2, q: R`VP 과정 $\sigma=2$, $t=1$의 조건부 분산 $\frac{\sigma^2}{2\beta}(1-e^{-2\beta t})$에서 $\beta\to0$의 극한은?`, ans: '4', ansTex: R`t\sigma^2=4`,
        sol: R`$\beta$에 대한 로피탈 정리로 $\frac{2t\sigma^2e^{-2\beta t}}{2}\to t\sigma^2=4$입니다. VE의 분산과 같습니다.` },
      { sec: '25.5', type: 'mc', lv: 2, q: R`$X_t\overset{D}{=}\gamma_tX_0+\sigma_t\varepsilon$의 증명에서 꼭 필요한 조건은?`,
        choices: [R`$\varepsilon\sim\N(\mathbf 0,I)$가 $X_0$와 독립이다`, R`$X_0$가 가우시안이다`, R`$\gamma_t=1$이다`, R`$\sigma_t$가 $t$에 대해 단조이다`], ans: 0,
        sol: R`$X_0=x_0$를 고정했을 때 $\gamma_tx_0+\sigma_t\varepsilon\sim\N(\gamma_tx_0,\sigma_t^2I)$가 되려면 $\varepsilon$의 분포가 $X_0$에 따라 바뀌지 않아야 합니다. 데이터 분포는 아무것이어도 됩니다.` },
      { sec: '25.5', type: 'open', lv: 3, proof: true, q: R`(a) VP의 조건부 분포에서 $\beta\to0$으로 보내 VE의 조건부 분포 $\N(X_0,t\sigma^2I)$를 얻으시오(로피탈 정리). (b) $X_t\mid X_0\sim\N(\gamma_tX_0,\sigma_t^2I)$이고 $\varepsilon\sim\N(\mathbf 0,I)$가 $X_0$와 독립이면 $X_t\overset{D}{=}\gamma_tX_0+\sigma_t\varepsilon$임을 보이시오. (c) (b)가 학습에서 왜 유용한지 쓰시오.`,
        sol: R`**(a)** 평균은 $e^{-\beta t}X_0\to X_0$입니다. 분산 $\frac{\sigma^2(1-e^{-2\beta t})}{2\beta}$는 $\beta=0$에서 $\frac00$ 꼴이고, 분자와 분모를 $\beta$로 미분하면 $\frac{2t\sigma^2e^{-2\beta t}}2\to t\sigma^2$입니다.
**(b)** $Y_t=\gamma_tX_0+\sigma_t\varepsilon$에서 $X_0=x_0$를 고정하면 $\varepsilon$이 $X_0$와 독립이므로 $Y_t\mid X_0=x_0\sim\N(\gamma_tx_0,\sigma_t^2I)$로 $X_t\mid X_0=x_0$와 분포가 같습니다. 두 과정은 같은 $X_0\sim p_0$에서 출발하므로 $p_0$로 평균한 주변 분포도 같습니다.
**(c)** 시각 $t$의 표본을 SDE를 한 걸음씩 풀지 않고 데이터 점 하나와 가우시안 하나로 바로 만들 수 있어, 학습 루프에서 $t$를 무작위로 뽑아도 비용이 일정합니다.`,
        rubric: R`- (a) 평균의 극한과 로피탈로 분산 — 4점
- (b) 조건부 분포가 같음과 주변 분포로 — 4점
- (c) 학습에서의 쓰임 — 2점` },
      // 25.6
      { sec: '25.6', type: 'num', lv: 1, q: R`$\sigma_t=0.5$이고 $s_\theta(x_t,t)=1.2$일 때 $\varepsilon_\theta(x_t,t)$는?`, ans: '-0.6', ansTex: R`-0.5\cdot1.2=-0.6`,
        sol: R`$\varepsilon_\theta=-\sigma_ts_\theta=-0.6$입니다.` },
      { sec: '25.6', type: 'num', lv: 2, q: R`$\sigma_t=0.5$, 실제 노이즈 $\varepsilon=-0.5$에서 $\varepsilon_\theta=-0.6$이면 score 손실 $\lVert s_\theta-\nabla\log p_{t|0}\rVert^2$은?`, ans: '0.04', ansTex: R`\frac{(-0.6+0.5)^2}{0.25}=0.04`,
        sol: R`노이즈 손실은 $(-0.6+0.5)^2=0.01$이고 score 손실은 그것을 $\sigma_t^2=0.25$로 나눈 $0.04$입니다. 직접 계산해도 $s_\theta=1.2$, 조건부 score $-\varepsilon/\sigma_t=1$이라 $(0.2)^2=0.04$입니다.` },
      { sec: '25.6', type: 'num', lv: 1, q: R`$t\sim U[0,2]$일 때 $\E[t^3]$는? ($\int_0^2t^3\,dt=T\,\E[t^3]$를 확인해 보라)`, ans: '2', ansTex: R`\frac12\int_0^2t^3\,dt=\frac12\cdot4=2`,
        sol: R`$\E[t^3]=\frac1T\int_0^Tt^3\,dt=\frac12\cdot4=2$이고 $T\cdot2=4=\int_0^2t^3\,dt$입니다.` },
      { sec: '25.6', type: 'mc', lv: 2, q: R`ε-매개변수화가 학습을 쉽게 만드는 이유로 가장 알맞은 것은?`,
        choices: [R`목표 $\varepsilon$의 크기가 모든 $t$에서 약 $1$이라, $t\to0$에서 터지는 score 목표 $-\varepsilon/\sigma_t$보다 다루기 쉽다`, R`신경망의 매개변수 수가 줄어든다`, R`조건부 score가 필요 없어진다`, R`샘플링 단계가 필요 없어진다`], ans: 0,
        sol: R`score 목표의 크기는 $1/\sigma_t$로 $t\to0$에서 터지지만 노이즈 목표는 늘 표준 가우시안입니다. 신경망은 모든 시각에서 같은 종류의 문제를 풉니다. 샘플링은 여전히 reverse Euler–Maruyama로 합니다.` },
      { sec: '25.6', type: 'mc', lv: 1, q: R`학습 루프의 한 번 반복에서 하는 일의 순서로 옳은 것은?`,
        choices: [R`$X_0$, $t$, $\varepsilon$을 뽑고 → $X_t=\gamma_tX_0+\sigma_t\varepsilon$ → $\frac{\lambda(t)}{\sigma_t^2}\lVert\varepsilon_\theta(X_t,t)-\varepsilon\rVert^2$로 한 걸음`, R`$X_T$를 뽑고 → reverse SDE로 $X_0$까지 → 손실 계산`, R`$X_0$를 뽑고 → SDE를 $t$까지 시뮬레이션 → score 손실`, R`$\varepsilon$만 뽑고 → $\lVert\varepsilon_\theta(\varepsilon,t)\rVert^2$로 한 걸음`], ans: 0,
        sol: R`한 번에 뽑기 덕분에 SDE를 시뮬레이션하지 않습니다. 둘째는 학습이 아니라 샘플링입니다.` },
      { sec: '25.6', type: 'open', lv: 3, proof: true, quiz: true, q: R`$X_t\overset{D}{=}\gamma_tX_0+\sigma_t\varepsilon$, $\varepsilon\sim\N(\mathbf 0,I)$인 forward 과정을 다룬다. (a) 조건부 score가 $-\varepsilon/\sigma_t$와 분포가 같음을 보이시오. (b) $\varepsilon_\theta=-\sigma_ts_\theta$로 두고 (A1)을 $\int_0^T\frac{\lambda(t)}{\sigma_t^2}\E_{X_0}\E_\varepsilon\lVert\varepsilon_\theta(\gamma_tX_0+\sigma_t\varepsilon,t)-\varepsilon\rVert^2dt$로 바꾸시오. (c) 시간 적분을 $t\sim U[0,T]$의 기댓값으로 바꾸고, $\lambda(t)=\sigma_t^2$일 때의 손실을 쓰시오. (d) VE, $\sigma_t=2$, $\varepsilon=0.5$, $s_\theta=-0.2$에서 노이즈 손실과 score 손실을 구하시오.`,
        sol: R`**(a)** $\log p_{t|0}(x_t\mid x_0)=-\frac{\lVert x_t-\gamma_tx_0\rVert^2}{2\sigma_t^2}+C$이므로 $\nabla_{x_t}\log p_{t|0}=-\frac{x_t-\gamma_tx_0}{\sigma_t^2}$이고, $x_t=\gamma_tx_0+\sigma_t\varepsilon$를 넣으면 $-\varepsilon/\sigma_t$입니다.
**(b)** $s_\theta-\nabla\log p_{t|0}=-\frac{\varepsilon_\theta}{\sigma_t}+\frac{\varepsilon}{\sigma_t}=-\frac{\varepsilon_\theta-\varepsilon}{\sigma_t}$이고 제곱하면 $\frac1{\sigma_t^2}\lVert\varepsilon_\theta-\varepsilon\rVert^2$입니다. $X_t\mid X_0$에 대한 기댓값은 $\varepsilon$에 대한 기댓값이 되므로 주어진 식이 나옵니다.
**(c)** $\int_0^Tf\,dt=T\,\E_{t\sim U[0,T]}[f(t)]$이므로 $\mathcal L=T\,\E_{t,X_0,\varepsilon}\big[\frac{\lambda(t)}{\sigma_t^2}\lVert\varepsilon_\theta-\varepsilon\rVert^2\big]$이고, $\lambda=\sigma_t^2$이면 $T\,\E\lVert\varepsilon_\theta(\gamma_tX_0+\sigma_t\varepsilon,t)-\varepsilon\rVert^2$입니다.
**(d)** $\varepsilon_\theta=0.4$, 노이즈 손실 $0.01$, score 손실 $(-0.2+0.25)^2=0.0025=0.01/4$입니다.`,
        rubric: R`- (a) 가우시안 로그의 기울기와 대입 — 2점
- (b) 차이를 $\sigma_t$로 묶어 제곱, 가중치 $\lambda/\sigma_t^2$ — 3점
- (c) 균등분포로 바꾸기와 $\lambda=\sigma_t^2$ — 3점
- (d) 두 값 — 2점` },
    ],
  });
})();
