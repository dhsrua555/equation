/* 18 정규화 흐름 — Bishop 18장(18.1–18.3), 강의 Ch18 슬라이드 1–24 (2026-12-07 추가) */
window.EM = window.EM || { chapters: [], exams: [] };
(function () {
  const R = String.raw;
  EM.chapters.push({
    n: 18, part: 'G', title: '정규화 흐름', en: 'Normalizing Flows', ref: 'Bishop §18.1–18.3', plot: 'm18plot',
    fig: R`맨 아래 가우시안이 가역 변환을 한 번 거칠 때마다 조금씩 휘어, 봉우리 셋인 데이터 밀도(맨 위, 굵은 선)가 되어 가는 과정을 층층이 쌓은 곡선`,
    tagline: R`단순한 가우시안을 되돌릴 수 있는 변환으로 조금씩 비틀어 복잡한 분포를 만들고, 야코비안 행렬식 하나로 그 가능도를 정확히 계산합니다.`,
    summary: R`정규화 흐름은 기저 분포 $p_{\mathbf z}(\mathbf z)$(보통 가우시안)를 가역 신경망 $\mathbf x=\mathbf f(\mathbf z,\mathbf w)$로 데이터 분포로 보내는 생성 모델입니다. 역변환 $\mathbf z=\mathbf g(\mathbf x,\mathbf w)$가 있으므로 변수변환 공식 $p_{\mathbf x}(\mathbf x)=p_{\mathbf z}(\mathbf g(\mathbf x))\lvert\det\mathbf J(\mathbf x)\rvert$로 **가능도를 정확히** 계산하고, GAN처럼 적대적으로 겨루거나 VAE처럼 하한(ELBO)에 기대지 않고 최대가능도로 바로 학습합니다. 조건은 두 가지입니다: 변환이 가역일 것, 그리고 야코비안 행렬식을 싸게 구할 수 있을 것. 선형 층만 쌓으면 결과가 늘 가우시안이므로, RealNVP 같은 **결합 흐름**은 변수를 둘로 나눠 한쪽을 그대로 두고 그 값으로 다른 쪽을 늘이고 옮겨 야코비안을 하삼각으로 만듭니다($\ln\lvert\det\mathbf J\rvert=-\sum_is_i$). **자기회귀 흐름**은 변수 하나하나를 앞 변수들에 조건부로 만들며, 밀도 평가가 빠른 MAF와 표본 생성이 빠른 IAF로 갈립니다. 끝으로 층을 무한히 잘게 쪼갠 **신경 ODE** $d\mathbf z/dt=\mathbf f(\mathbf z,\mathbf w)$와 그 역전파인 수반 방법, 로그 밀도가 $-\operatorname{Tr}(\partial\mathbf f/\partial\mathbf z)$의 속도로 변하는 연속 정규화 흐름, 그리고 ODE를 풀지 않고 속도장을 회귀로 배우는 흐름 정합까지 다룹니다.`,
    goals: [
      R`정규화 흐름의 기저 분포·생성 방향·역변환을 정의하고, GAN·VAE와 가능도·학습 방식·잠재 차원을 비교할 수 있다`,
      R`1차원 단조 사상과 $D$차원 가역 사상의 변수변환 공식을 유도하고, 흐름의 로그 가능도를 계산할 수 있다`,
      R`합성 흐름의 야코비안이 층별 야코비안의 곱이고 로그 행렬식이 합임을 보이고, 작은 예에서 계산할 수 있다`,
      R`선형 흐름의 한계를 설명하고, RealNVP 결합층의 순변환·역변환과 하삼각 야코비안의 행렬식 $\exp(-\sum_is_i)$를 유도할 수 있다`,
      R`겹층 구조와 일반 결합 흐름 $\mathbf x_B=\mathbf h(\mathbf z_B,\mathbf g(\mathbf z_A,\mathbf w))$에서 결합 함수와 조건자의 역할을 말할 수 있다`,
      R`자기회귀 흐름의 밀도가 연쇄 법칙의 조건부 곱과 같음을 보이고, MAF와 IAF의 생성·밀도 평가가 각각 병렬인지 순차인지 판단할 수 있다`,
      R`잔차 신경망에서 신경 ODE를 유도하고, 수반 방정식과 매개변수 기울기를 스칼라 예에서 검증할 수 있다`,
      R`순간 변수변환 공식 $d\ln p/dt=-\operatorname{Tr}(\partial\mathbf f/\partial\mathbf z)$을 유도하고, 흐름 정합의 회귀 손실을 설명할 수 있다`,
    ],
    secTitles: { '18.0': '정규화 흐름이란', '18.0b': '변수변환·합성', '18.1': 'RealNVP 결합층', '18.1b': '삼각 야코비안', '18.1c': '겹층·결합 흐름', '18.2': '자기회귀 흐름', '18.2b': 'MAF·IAF', '18.3': '신경 ODE', '18.3b': '수반 방법', '18.3c': '연속 흐름·흐름 정합' },
    sections: [
      { k: '18.0', label: '18 도입', src: '슬라이드 2–4', title: '정규화 흐름이란: 정확한 가능도와 두 가지 조건', body: R`
:::idea 쉽게 말하면
고른 반죽 한 덩이(가우시안)를 손으로 늘이고 비틀어 원하는 모양(데이터 분포)을 빚는다고 생각해 보세요. 찢거나 덧붙이지 않고 늘이고 비틀기만 하면, 어느 부분이 어디로 갔는지 언제든 되짚을 수 있고(가역), 늘어난 곳은 얇아지고 눌린 곳은 두꺼워진 정도를 정확히 잴 수 있습니다(야코비안). 정규화 흐름은 이 두 가지를 지키는 변환만으로 생성 모델을 만듭니다.
:::

**정규화 흐름**(normalizing flow)은 복잡한 데이터 분포를 **명시적으로**, 곧 밀도 함수를 직접 계산할 수 있는 꼴로 모델링하는 생성 모델 틀입니다. 다루기 쉬운 **기저 분포**(base distribution) $p_{\mathbf z}(\mathbf z)$에서 출발해, 가역이고 미분 가능한 함수를 차례로 적용해 표현력이 큰 **목표 분포**(데이터 분포)로 바꿉니다.

:::def 정규화 흐름
- **기저 분포** $p_{\mathbf z}(\mathbf z)$: 잠재 변수 $\mathbf z$의 단순한 분포. 보통 표준 가우시안 $\N(\mathbf z\mid\mathbf 0,\mathbf I)$.
- **생성 방향** $\mathbf x=\mathbf f(\mathbf z,\mathbf w)$: 신경망 $\mathbf f$가 $\mathbf z$를 실제 데이터처럼 복잡한 구조의 표본으로 보낸다.
- **역변환** $\mathbf z=\mathbf g(\mathbf x,\mathbf w)=\mathbf g(\mathbf f(\mathbf z,\mathbf w),\mathbf w)$, 곧 $\mathbf g=\mathbf f^{-1}$.
- **흐름**: 가역이고 미분 가능한 함수들의 사슬 $\mathbf f=\mathbf f_K\circ\cdots\circ\mathbf f_2\circ\mathbf f_1$. 함수 하나하나가 확률 공간을 조금씩 더 늘이고 비튼다.
:::

이름에서 “정규화”는 역변환 $\mathbf g$가 복잡한 데이터 분포를 정규(가우시안) 분포 꼴로 되돌린다는 뜻이고, “흐름”은 변환을 거듭하며 분포가 연속적으로 모양을 바꾸는 모습이 유체의 흐름 같다는 뜻입니다(다음 절 그림).

### 정규화 흐름의 장점
1. **정확한 가능도.** 어떤 데이터 점이든 로그 가능도 $\ln p(\mathbf x)$를 **정확히** 계산합니다(슬라이드 3은 같은 양을 $\log p(x)$로 적었고, 이 단원은 슬라이드 5 이후의 수식처럼 자연로그 $\ln$으로 씁니다). 그래서 밀도 추정과 이상 탐지(anomaly detection)에 특히 강합니다. 변분 오토인코더(VAE)는 ELBO라는 하한으로만 근사하고[[ch19|오토인코더와 VAE는 19단원에서 다룹니다.]], GAN은 가능도를 아예 계산하지 못합니다[[ch17|GAN은 17단원에서 다룹니다.]].
2. **안정적인 학습.** 불안정한 적대적 학습에 기대는 GAN과 달리 표준 **최대가능도 추정**(MLE)으로 학습하므로, 생성기가 데이터의 일부 모드만 만들어 내는 **모드 붕괴**(mode collapse)의 위험이 없습니다.
3. **완전한 전단사.** 모든 변환이 엄밀히 가역이므로 깨끗한 영상 $\mathbf x$를 잠재 벡터 $\mathbf z$로 부호화했다가 **정보 손실 없이** 다시 $\mathbf x$로 복원할 수 있습니다.

| | GAN | VAE | 정규화 흐름 |
|---|---|---|---|
| 가능도 $p(\mathbf x)$ | 계산 불가 | 하한(ELBO)만 | 정확히 계산 |
| 학습 | 적대적 최소최대 | ELBO 최대화 | 최대가능도 |
| $\mathbf x\to\mathbf z$ | 없음 | 근사 인코더 | 정확한 역변환 |
| 잠재 차원 | 자유 | 보통 데이터보다 작음 | 데이터와 같음($D$) |

### 수학적 조건 두 가지
1. **가역성.** 데이터를 만드는 순방향 사상이 있으면, 데이터를 잠재 공간으로 되돌리는 **정확한 역사상**도 있어야 합니다.
2. **다루기 쉬운 야코비안 행렬식.** 변수변환 정리에 따르면 확률 공간이 일그러질 때 **부피 변화**를 셈에 넣어야 하고, 그 비율이 야코비안 행렬의 행렬식입니다(다음 절).

일반적인 $D\times D$ 행렬의 행렬식은 LU 분해 등으로 약 $D^3$에 비례하는 연산이 듭니다. 그래서 정규화 흐름의 구조는 야코비안이 **삼각 행렬**이 되도록 영리하게 설계합니다. 삼각 행렬의 행렬식은 **대각 원소의 곱**이므로 $D$번의 곱셈으로 끝납니다.

:::ex 예제 1 — 행렬식의 비용과 삼각 행렬
(1) $256\times256$ 흑백 영상($D=65{,}536$)에서 일반 행렬식과 삼각 행렬식의 연산 규모를 비교하세요. (2) $\mathbf L=\begin{pmatrix}2&0&0\\5&3&0\\-1&4&0.5\end{pmatrix}$의 행렬식을 구하세요.
---
(1) 일반 행렬식은 대략 $D^3=65{,}536^3\approx2.8\times10^{14}$번, 삼각 행렬은 대각 원소 $65{,}536$개의 곱입니다. 학습 단계마다 미니배치의 모든 영상에서 계산해야 하므로 일반 행렬식은 현실적으로 쓸 수 없습니다.
(2) 하삼각이므로 $\det\mathbf L=2\cdot3\cdot0.5=3$. 대각선 아래의 $5,-1,4$는 결과에 아무 영향이 없습니다.
:::

:::warn 잠재 차원은 데이터 차원과 같아야 한다
전단사가 되려면 $\mathbf z$와 $\mathbf x$의 차원이 같아야 합니다($D$). VAE처럼 낮은 차원의 잠재 공간으로 압축하는 효과는 없고, $256\times256$ 영상이면 잠재 벡터도 $65{,}536$차원입니다.
:::

:::warn 정확한 가능도가 곧 좋은 이상 탐지기는 아니다 (보충)
정상 흉부 X선 영상만으로 흐름을 학습하고 $\ln p(\mathbf x)$가 낮은 영상을 이상으로 표시하는 방식은 자연스러워 보입니다. 그러나 흐름 모델은 학습에 쓰지 않은 **다른 종류의** 영상에 오히려 더 높은 가능도를 주기도 합니다(예: CIFAR-10으로 학습한 흐름이 더 단순한 SVHN 숫자 영상에 더 높은 가능도를 줌, Nalisnick 등 2019). 가능도가 배경의 매끄러움 같은 저수준 통계에 크게 좌우되기 때문이므로, 이상 탐지에 쓸 때는 가능도 비 같은 보정과 함께 검증해야 합니다.
:::
` },
      { k: '18.0b', label: '18 도입', src: '슬라이드 5–6', title: '변수변환 공식, 로그 가능도, 변환의 합성', body: R`
:::idea 쉽게 말하면
확률은 물감의 양과 같습니다. 변환이 어떤 구간을 두 배로 늘리면 그 안의 물감 양은 그대로이니 색(밀도)은 절반으로 옅어집니다. 그래서 밀도를 옮길 때는 늘어난 비율, 곧 야코비안 행렬식만큼 나눠(데이터에서 잠재 공간으로 되짚는 방향에서는 곱해) 줘야 합니다.
:::

**변수변환 공식.** 05단원에서 1차원 밀도를 $p_y(y)=p_x(x)\lvert dx/dy\rvert$로 바꾸었습니다[[ch05:2.4|확률밀도의 변수변환: 대응하는 구간의 확률이 같아야 하므로 야코비안을 곱합니다.]]. 정규화 흐름의 기호로 쓰면, 1차원에서 작은 구간의 확률이 보존되어야 하므로 $p_x(x)\lvert\delta x\rvert=p_z(z)\lvert\delta z\rvert$이고 $p_x(x)=p_z(g(x))\lvert g'(x)\rvert$입니다. $D$차원에서는 $\mathbf x$ 근처의 작은 상자가 $\mathbf g$에 의해 부피가 $\lvert\det\mathbf J\rvert$배인 평행육면체로 옮겨지므로 같은 논리가 성립합니다.

:::key 정규화 흐름의 변수변환 공식
$$p_{\mathbf x}(\mathbf x\mid\mathbf w)=p_{\mathbf z}(\mathbf g(\mathbf x,\mathbf w))\,\lvert\det\mathbf J(\mathbf x)\rvert,\qquad J_{ij}(\mathbf x)=\frac{\partial g_i(\mathbf x,\mathbf w)}{\partial x_j}$$
$\mathbf J$는 역변환 $\mathbf g$의 $D\times D$ 야코비안(편미분의 행렬). 생성 방향의 야코비안으로 쓰면 $\mathbf z=\mathbf g(\mathbf x)$에서 $p_{\mathbf x}(\mathbf x)=p_{\mathbf z}(\mathbf z)\,\big\lvert\det(\partial\mathbf f/\partial\mathbf z)\big\rvert^{-1}$.
:::

:::ex 예제 2 — 로그정규분포
$z\sim\N(0,1)$이고 $x=f(z)=e^z$일 때 $p_x(x)$를 구하고, $x=1$과 $x=e$에서 값을 계산하세요.
---
역변환 $g(x)=\ln x$ ($x>0$), $g'(x)=1/x$. 따라서
$$p_x(x)=\N(\ln x\mid0,1)\cdot\frac1x=\frac1{x\sqrt{2\pi}}\exp\Big(-\frac{(\ln x)^2}2\Big).$$
$x=1$: $\N(0\mid0,1)=0.3989$. $x=e$: $\N(1\mid0,1)/e=0.2420/2.7183=0.0890$.
야코비안 $1/x$를 빼고 $p_z(\ln x)$만 쓰면 $\int_0^\infty p_z(\ln x)\,dx=\int p_z(z)e^z\,dz=e^{1/2}\approx1.65$가 되어 밀도가 될 수 없습니다.
:::

**로그 가능도.** 학습 자료 $\mathcal D=\{\mathbf x_1,\dots,\mathbf x_N\}$이 독립이면 가능도는 곱, 로그 가능도는 합입니다.

:::key 흐름의 로그 가능도
$$\ln p(\mathcal D\mid\mathbf w)=\sum_{n=1}^N\ln p_{\mathbf x}(\mathbf x_n\mid\mathbf w)=\sum_{n=1}^N\Big\{\ln p_{\mathbf z}(\mathbf g(\mathbf x_n,\mathbf w))+\ln\lvert\det\mathbf J(\mathbf x_n)\rvert\Big\}$$
기저가 표준 가우시안이면 $\ln p_{\mathbf z}(\mathbf z)=-\frac D2\ln(2\pi)-\frac12\lVert\mathbf z\rVert^2$.
:::

두 항은 서로 당깁니다. 첫 항은 데이터 점의 상 $\mathbf g(\mathbf x_n)$을 가우시안이 진한 원점 쪽으로 끌어당기고, 둘째 항(로그 행렬식)은 데이터 주변의 공간을 잠재 공간에서 **넓게** 펼치도록 보상합니다. 둘째 항이 없으면 모든 점을 원점 하나로 눌러 버리는 쓸모없는 해가 첫 항을 최대로 만듭니다. 이 로그 가능도를 $\mathbf w$에 대해 경사 상승(음수를 경사하강)으로 최대화합니다[[ch08|경사하강법과 옵티마이저는 08단원에서 다룹니다.]]. 최대가능도는 데이터 분포와 모델의 KL 발산을 최소화하는 것과 같습니다[[ch05:2.5b|최대가능도 = KL 최소화.]].

### 변환의 합성
변환 하나로는 표현력이 부족하므로 여러 개를 이어 붙입니다. 세 층이면
$$\mathbf x=\mathbf f^A(\mathbf f^B(\mathbf f^C(\mathbf z))),\qquad \mathbf z=\mathbf g^C(\mathbf g^B(\mathbf g^A(\mathbf x)))$$
이고 역변환은 **순서가 거꾸로**입니다($\mathbf g^A$가 먼저). 야코비안은 미분의 연쇄 법칙으로
$$J_{ij}=\frac{\partial z_i}{\partial x_j}=\sum_k\sum_l\frac{\partial g_i^C}{\partial g_k^B}\frac{\partial g_k^B}{\partial g_l^A}\frac{\partial g_l^A}{\partial x_j}$$
입니다. 오른쪽은 세 행렬의 곱의 $(i,j)$ 원소입니다.

:::key 합성 흐름의 야코비안
$$\mathbf J=\mathbf J^C\mathbf J^B\mathbf J^A,\qquad \ln\lvert\det\mathbf J\rvert=\ln\lvert\det\mathbf J^A\rvert+\ln\lvert\det\mathbf J^B\rvert+\ln\lvert\det\mathbf J^C\rvert$$
$\mathbf J^A=\partial\mathbf g^A/\partial\mathbf x$, $\mathbf J^B=\partial\mathbf g^B/\partial\mathbf g^A$, $\mathbf J^C=\partial\mathbf g^C/\partial\mathbf g^B$. 층마다 로그 행렬식을 따로 계산해 더하면 되므로, 층이 $K$개이고 층마다 $O(D)$이면 전체도 $O(KD)$.
:::

확률분포가 일련의 사상을 거쳐 변하는 모습은 유체가 흐르는 것처럼 보입니다. 거꾸로 역사상을 따라가면 복잡한 데이터 분포가 정규화된 꼴, 보통 가우시안으로 바뀝니다.

:::fig m18Fluid
:::

:::ex 예제 3 — 두 층짜리 1차원 흐름
$z\sim\N(0,1)$, $f^B(z)=2z+1$, $f^A(u)=\sinh u$, $x=f^A(f^B(z))$일 때 $x=\sinh1\approx1.1752$에서 $\ln p_x(x)$를 구하세요.
---
역변환을 $g^A$부터 적용합니다. $g^A(x)=\operatorname{arsinh}x$이므로 $u=1$, $g^B(u)=(u-1)/2$이므로 $z=0$.
층별 미분: $\dfrac{dg^A}{dx}=\dfrac1{\sqrt{1+x^2}}=\dfrac1{\cosh1}=0.6481$, $\dfrac{dg^B}{du}=\dfrac12$.
$$\ln p_x=\ln\N(0\mid0,1)+\ln\tfrac12+\ln\tfrac1{\cosh1}=-0.9189-0.6931-0.4338=-2.0459,$$
곧 $p_x\approx0.1293$. 로그 행렬식이 층별로 더해지는 것을 확인할 수 있습니다.
:::

:::warn 어느 방향의 야코비안인가
공식의 $\mathbf J$는 **역변환** $\mathbf g$(데이터 → 잠재)의 야코비안이고 행렬식을 **곱합니다**. 생성 방향 $\mathbf f$의 야코비안 $\partial\mathbf f/\partial\mathbf z$를 쓴다면 행렬식으로 **나눠야** 합니다. 둘은 $\det(\partial\mathbf g/\partial\mathbf x)=1/\det(\partial\mathbf f/\partial\mathbf z)$로 이어집니다. 방향을 바꿔 쓰는 실수가 가장 흔합니다.
:::
` },
      { k: '18.1', label: '18.1', src: '슬라이드 7–9', title: '선형 흐름의 한계와 RealNVP 결합층', body: R`
:::idea 쉽게 말하면
변수를 두 묶음으로 나누고, 한 묶음은 그대로 둔 채 그 값을 보고 다른 묶음을 늘이고 옮깁니다. 그대로 둔 묶음이 “열쇠”라서, 되돌릴 때 그 열쇠로 같은 배율과 이동을 다시 계산해 정확히 풀 수 있습니다. 열쇠를 해석하는 신경망은 아무리 복잡해도 상관없습니다.
:::

**선형 변환의 한계.** 가장 단순한 가역 변환은 선형(아핀) 변환입니다.
$$\mathbf x=a\mathbf z+\mathbf b,\qquad \mathbf z=\frac1a(\mathbf x-\mathbf b)$$
그러나 선형 층만 쌓아서는 실제 데이터의 복잡한 비가우시안 분포를 만들 수 없습니다.
- 선형 변환을 몇 번 거듭해도 **하나의 선형 변환**과 같습니다: $\mathbf A_2(\mathbf A_1\mathbf z+\mathbf b_1)+\mathbf b_2=(\mathbf A_2\mathbf A_1)\mathbf z+(\mathbf A_2\mathbf b_1+\mathbf b_2)$.
- 가우시안을 선형 변환하면 **다시 가우시안**입니다.

:::key 선형 흐름의 한계
$$\mathbf z\sim\N(\mathbf 0,\mathbf I),\quad \mathbf x=\mathbf A\mathbf z+\mathbf b\ (\det\mathbf A\ne0)\quad\Longrightarrow\quad \mathbf x\sim\N(\mathbf b,\ \mathbf A\mathbf A^T)$$
선형 층을 몇 개 쌓아도 하나의 아핀 변환이므로 결과는 늘 가우시안이다. 봉우리가 여럿이거나 휜 분포를 만들려면 **가역성을 유지하는 비선형 변환**이 필요하다.
:::

:::ex 예제 4 — 1차원 선형 흐름
$z\sim\N(0,1)$, $x=3z+1$일 때 $p_x(1)$을 구하세요.
---
$z=(x-1)/3$, $\lvert dz/dx\rvert=\tfrac13$. $x=1$이면 $z=0$이므로 $p_x(1)=\N(0\mid0,1)\cdot\tfrac13=0.3989/3=0.1330$. 실제로 $x\sim\N(1,9)$이고 그 최댓값 $\frac1{3\sqrt{2\pi}}=0.1330$과 같습니다.
:::

### RealNVP
**RealNVP**(real-valued non-volume-preserving, Dinh 등 2017)는 표현력이 크면서도 역변환과 야코비안 행렬식을 쉽게 구하는 비선형 가역 변환입니다. 잠재 벡터를 $\mathbf z=(\mathbf z_A,\mathbf z_B)$로 나눕니다. $\mathbf z_A$는 앞의 $d$개 성분, $\mathbf z_B$는 나머지 $D-d$개입니다. 출력도 $\mathbf x=(\mathbf x_A,\mathbf x_B)$로 나눠
- 첫 부분은 입력을 **그대로 복사**합니다: $\mathbf x_A=\mathbf z_A$.
- 둘째 부분은 **선형 변환**하되, 그 배율과 이동을 $\mathbf z_A$를 입력으로 받는 신경망이 정합니다.

:::key RealNVP 결합층
$$\mathbf x_A=\mathbf z_A,\qquad \mathbf x_B=\exp(\mathbf s(\mathbf z_A,\mathbf w))\odot\mathbf z_B+\mathbf b(\mathbf z_A,\mathbf w)$$
$$\mathbf z_A=\mathbf x_A,\qquad \mathbf z_B=\exp(-\mathbf s(\mathbf z_A,\mathbf w))\odot\big(\mathbf x_B-\mathbf b(\mathbf z_A,\mathbf w)\big)$$
$\odot$는 아다마르 곱(성분별 곱). $\mathbf s,\mathbf b:\mathbb R^d\to\mathbb R^{D-d}$는 임의의 신경망이며 **가역일 필요가 없다**. 역변환할 때 $\mathbf z_A=\mathbf x_A$를 이미 알므로 같은 $\mathbf s,\mathbf b$를 다시 계산할 수 있다.
:::

:::fig m18Realnvp
:::

$\mathbf x_B$는 $\mathbf z_B$에 대해 선형이지만 그 계수가 $\mathbf z_A$의 **비선형** 함수이므로 변환 전체는 비선형입니다. 배율을 $\exp(\mathbf s)$로 둔 덕분에 늘 양수라 0이 되는 일이 없고, 따라서 언제나 역변환이 됩니다. 역변환의 비용도 순변환과 같습니다(신경망을 한 번씩만 계산). $\mathbf s=\mathbf 0$으로 두면 덧셈만 남는 결합층이 되어 행렬식이 늘 1인 **부피 보존** 변환(NICE, Dinh 등 2014)이 되고, 배율 $\exp(\mathbf s)$를 허용해 부피가 변할 수 있다는 것이 이름의 “non-volume-preserving”입니다. 영상에서는 화소를 체커보드 무늬로 나누거나 채널을 절반으로 나눠 $\mathbf z_A,\mathbf z_B$를 정합니다.

:::ex 예제 5 — 결합층 한 번 계산하고 되돌리기
$D=2$, $d=1$, $s(z_A)=z_A/2$, $b(z_A)=z_A^2$인 결합층에 $\mathbf z=(1,2)$를 넣어 $\mathbf x$를 구하고, 역변환으로 $\mathbf z$를 되찾으세요.
---
순변환: $x_A=1$, $x_B=e^{0.5}\cdot2+1^2=3.2974+1=4.2974$.
역변환: $z_A=x_A=1$에서 $s=0.5$, $b=1$을 다시 계산하고 $z_B=e^{-0.5}(4.2974-1)=0.6065\times3.2974=2.0000$. $\mathbf z=(1,2)$가 정확히 돌아옵니다. $s$와 $b$를 “거꾸로 푸는” 일은 한 번도 없었습니다.
:::

:::warn 신경망 NN1·NN2를 뒤집을 필요는 없다
“역변환하려면 $\mathbf s$와 $\mathbf b$도 가역이어야 한다”는 오해가 흔합니다. 두 신경망은 순변환에서도 역변환에서도 **같은 입력 $\mathbf z_A=\mathbf x_A$에서 앞으로 한 번 계산될 뿐**입니다. 그래서 합성곱망이나 잔차망처럼 가역이 아닌 어떤 구조든 쓸 수 있습니다.
:::
` },
      { k: '18.1b', label: '18.1', src: '슬라이드 10', title: 'RealNVP의 야코비안: 삼각 행렬의 행렬식', body: R`
:::idea 쉽게 말하면
$\mathbf z_A$는 $\mathbf x_A$를 그대로 복사한 것이니 $\mathbf x_B$를 아무리 흔들어도 꿈쩍하지 않습니다. 그래서 야코비안의 오른쪽 위 블록이 통째로 0이 되어 행렬이 아래 삼각 모양이 되고, 행렬식은 대각선만 곱하면 끝납니다. 복잡한 신경망의 미분이 모인 왼쪽 아래 블록은 아예 계산할 필요가 없습니다.
:::

역변환 $\mathbf z_A=\mathbf x_A$, $\mathbf z_B=\exp(-\mathbf s(\mathbf z_A,\mathbf w))\odot(\mathbf x_B-\mathbf b(\mathbf z_A,\mathbf w))$의 야코비안을 네 블록으로 나눠 씁니다.
$$\mathbf J=\begin{bmatrix}\dfrac{\partial\mathbf z_A}{\partial\mathbf x_A}&\dfrac{\partial\mathbf z_A}{\partial\mathbf x_B}\\[3mm]\dfrac{\partial\mathbf z_B}{\partial\mathbf x_A}&\dfrac{\partial\mathbf z_B}{\partial\mathbf x_B}\end{bmatrix}=\begin{bmatrix}\mathbf I_d&\mathbf 0\\[2mm]\dfrac{\partial\mathbf z_B}{\partial\mathbf x_A}&\diag\big(\exp(-\mathbf s)\big)\end{bmatrix}$$
- 왼쪽 위($\mathbf z_A$를 $\mathbf x_A$로): 복사이므로 단위 행렬 $\mathbf I_d$.
- 오른쪽 위($\mathbf z_A$를 $\mathbf x_B$로): $\mathbf z_A$는 $\mathbf x_B$와 무관하므로 $\mathbf 0$.
- 오른쪽 아래($\mathbf z_B$를 $\mathbf x_B$로): $z_{B,i}$는 $x_{B,i}$에만 $e^{-s_i}$배로 의존하므로 대각 행렬 $\diag(\exp(-\mathbf s))$.
- 왼쪽 아래($\mathbf z_B$를 $\mathbf x_A$로): $\mathbf s,\mathbf b$를 거치는 복잡한 식.

$2\times2$ 행렬 $A=\begin{pmatrix}a&b\\c&d\end{pmatrix}$의 행렬식은 $\lvert A\rvert=\begin{vmatrix}a&b\\c&d\end{vmatrix}=ad-bc$이고, $b=0$이면 $ad$입니다. $c$가 무엇이든 상관없습니다. 일반적으로 **하삼각 행렬**(lower triangular matrix)의 행렬식은 주대각선 원소의 곱이며, 왼쪽 아래의 복잡한 식에 의존하지 않습니다.

:::key RealNVP의 야코비안 행렬식
$$\det\mathbf J=\prod_{i=1}^{D-d}\exp\big(-s_i(\mathbf z_A,\mathbf w)\big)=\exp\Big(-\sum_{i=1}^{D-d}s_i(\mathbf z_A,\mathbf w)\Big),\qquad \ln\lvert\det\mathbf J\rvert=-\sum_{i=1}^{D-d}s_i(\mathbf z_A,\mathbf w)$$
야코비안이 하삼각이라 행렬식은 대각 원소($1$이 $d$개, $e^{-s_i}$가 $D-d$개)의 곱이고, 왼쪽 아래 블록 $\partial\mathbf z_B/\partial\mathbf x_A$는 결과에 영향을 주지 않는다. 계산량은 $O(D)$.
:::

:::fig m18Jacpat
:::

기저가 표준 가우시안이면 데이터 점 하나의 로그 가능도는
$$\ln p_{\mathbf x}(\mathbf x)=\ln\N(\mathbf z_A\mid\mathbf 0,\mathbf I)+\ln\N(\mathbf z_B\mid\mathbf 0,\mathbf I)-\sum_is_i(\mathbf z_A,\mathbf w)$$
입니다($\mathbf z_A=\mathbf x_A$이므로 $\mathbf s$는 데이터에서 바로 계산됩니다). 신경망 출력 $\mathbf s$를 그대로 더하기만 하면 되므로 역전파도 간단합니다.

:::ex 예제 6 — 야코비안을 통째로 써서 확인하기
예제 5의 결합층($s=z_A/2$, $b=z_A^2$)에서 $\mathbf x=(1,\ 4.2974)$의 야코비안 $\mathbf J=\partial\mathbf z/\partial\mathbf x$를 모두 구하고, 행렬식과 $\ln p_{\mathbf x}(\mathbf x)$를 계산하세요(기저 $\N(\mathbf 0,\mathbf I)$).
---
$z_B=e^{-x_A/2}(x_B-x_A^2)$이므로
$$\frac{\partial z_B}{\partial x_B}=e^{-x_A/2}=e^{-0.5}=0.6065,\qquad \frac{\partial z_B}{\partial x_A}=-\tfrac12e^{-x_A/2}(x_B-x_A^2)-2x_Ae^{-x_A/2}=-1.0000-1.2131=-2.2131.$$
$\mathbf J=\begin{pmatrix}1&0\\-2.2131&0.6065\end{pmatrix}$, $\det\mathbf J=1\cdot0.6065-0\cdot(-2.2131)=0.6065=e^{-0.5}$. 왼쪽 아래의 $-2.2131$은 행렬식에 쓰이지 않았습니다.
$\mathbf z=(1,2)$이므로 $\ln p_{\mathbf x}=\ln\N(1\mid0,1)+\ln\N(2\mid0,1)-0.5=-1.4189-2.9189-0.5=-4.8379$, 곧 $p_{\mathbf x}\approx0.00792$.
:::

:::warn 배율을 exp로 두는 이유
배율을 신경망 출력 $c(\mathbf z_A)$로 바로 쓰면 0이나 음수가 될 수 있어 역변환이 깨지거나 $\ln\lvert c\rvert$가 정의되지 않습니다. $\exp(\mathbf s)$는 늘 양수이고, 로그 행렬식이 신경망 출력의 단순한 합 $-\sum_is_i$가 되어 기울기도 안정적입니다. 실제 구현에서는 배율이 폭주하지 않게 $\mathbf s$의 크기를 $\tanh$ 등으로 제한하기도 합니다.
:::
` },
      { k: '18.1c', label: '18.1', src: '슬라이드 11–12', title: '겹층 구조와 일반 결합 흐름', body: R`
:::idea 쉽게 말하면
한 번은 왼손으로 오른쪽 반죽을 빚고, 다음에는 오른손으로 왼쪽 반죽을 빚습니다. 번갈아 하면 모든 부분이 빚어지고, 몇 번만 되풀이해도 꽤 복잡한 모양이 나옵니다.
:::

**겹층 구조.** 결합층 하나의 한계는 $\mathbf z_A$가 변환 뒤에도 **그대로**라는 점입니다. 이것은 두 부분의 역할을 바꾼 층을 하나 더 붙이면 쉽게 해결됩니다. 둘째 층에서는 첫 층이 바꾼 $\mathbf z_B$ 쪽이 열쇠가 되어 $\mathbf z_A$를 바꿉니다. 이 두 층짜리 묶음을 여러 번 되풀이하면 매우 유연한 생성 모델이 됩니다.

:::fig m18Double
:::

층마다 야코비안이 삼각이므로 합성 흐름의 공식(18장 도입)에 따라 전체 로그 행렬식은 층별 값의 합입니다:
$$\ln\lvert\det\mathbf J\rvert=-\sum_{k=1}^K\sum_is_{k,i}.$$
층 사이에 고정된 순열(성분 순서를 바꾸기)을 끼워 넣어도 되는데, 순열 행렬은 $\lvert\det\rvert=1$이라 로그 가능도에 아무것도 더하지 않습니다(보충: Glow는 이 순열을 학습 가능한 $1\times1$ 합성곱으로 바꿨습니다).

아래 그림은 계수를 손으로 정한 아핀 결합층 네 개로 2차원 가우시안을 휘는 모습입니다. 등고선은 위의 공식으로 정확히 계산한 밀도입니다.

:::fig m18Warp
:::

### 결합 흐름
RealNVP는 **결합 흐름**(coupling flow)이라는 넓은 부류의 한 예입니다. RealNVP의 둘째 부분을 일반화하면 다음과 같습니다.

:::key 결합 흐름
$$\mathbf x_A=\mathbf z_A,\qquad \mathbf x_B=\mathbf h\big(\mathbf z_B,\ \mathbf g(\mathbf z_A,\mathbf w)\big)$$
- $\mathbf h$: **결합 함수**(coupling function). $\mathbf g$의 값이 무엇이든 $\mathbf z_B$에 대해 효율적으로 역변환할 수 있어야 한다.
- $\mathbf g$: **조건자**(conditioner). 보통 신경망으로 나타내며 가역일 필요가 없다.

RealNVP는 $\mathbf h(\mathbf z_B,\mathbf g)=\exp(\mathbf s)\odot\mathbf z_B+\mathbf b$, $\mathbf g=(\mathbf s,\mathbf b)$인 경우다. 역변환은 $\mathbf z_A=\mathbf x_A$, $\mathbf z_B=\mathbf h^{-1}(\mathbf x_B,\mathbf g(\mathbf z_A,\mathbf w))$, 행렬식은 오른쪽 아래 블록 $\partial\mathbf h^{-1}/\partial\mathbf x_B$의 행렬식이다. $\mathbf h$가 성분별로 작용하면 이 블록이 대각이라 다시 대각 원소의 곱이 된다.
:::

결합 함수로는 아핀 변환 외에도 성분마다 단조 증가인 함수라면 무엇이든 쓸 수 있습니다(보충: 단조 스플라인을 쓰는 neural spline flow 등). 단조이면 역함수가 있고, 그 미분이 대각 원소가 됩니다.

:::ex 예제 7 — 두 층의 로그 행렬식
$D=4$, $d=2$인 겹층 RealNVP에서 어떤 데이터 점에 대해 1층의 $\mathbf s$ 출력이 $(0.3,\ -0.1)$, 역할을 바꾼 2층의 출력이 $(0.2,\ 0.4)$였습니다. 역변환 $\mathbf g$의 $\ln\lvert\det\mathbf J\rvert$와, 생성 방향에서 이 점 근처의 부피가 몇 배로 변하는지 구하세요.
---
$\ln\lvert\det\mathbf J\rvert=-(0.3-0.1)-(0.2+0.4)=-0.2-0.6=-0.8$, $\lvert\det\mathbf J\rvert=e^{-0.8}=0.4493$.
생성 방향의 행렬식은 그 역수 $e^{0.8}=2.2255$이므로, 잠재 공간의 작은 부피가 데이터 공간에서 약 $2.23$배로 늘어나고 밀도는 그만큼 낮아집니다: $p_{\mathbf x}(\mathbf x)=p_{\mathbf z}(\mathbf z)\times0.4493$.
:::

:::warn 기호 g의 두 가지 뜻, 그리고 “container”
슬라이드 12의 $\mathbf g(\mathbf z_A,\mathbf w)$는 **조건자**이고, 앞 절의 역변환 $\mathbf g=\mathbf f^{-1}$과는 다른 함수입니다. 슬라이드와 교재가 같은 글자를 쓰므로 문맥으로 구별해야 합니다.

용어도 주의하세요. 슬라이드 12·16은 $\mathbf g$를 “container”라고 적었지만 교재(Bishop 18.1)의 용어는 **conditioner**(조건자), 곧 $\mathbf h$의 매개변수를 $\mathbf z_A$에 **조건부로** 정해 주는 함수라는 뜻입니다. 이 단원은 조건자로 씁니다.
:::
` },
      { k: '18.2', label: '18.2', src: '슬라이드 13–15', title: '자기회귀 흐름: 연쇄 법칙과 삼각 야코비안', body: R`
:::idea 쉽게 말하면
문장을 한 단어씩 써 내려가듯 변수를 하나씩 만듭니다. $i$번째 변수를 만들 때는 이미 만든 앞 변수들을 모두 참고해 평균과 폭을 정하고, 그 범위에서 잡음 하나를 늘이고 옮깁니다. 두 덩어리로 거칠게 나누던 결합층과 달리 변수 하나하나를 세밀하게 다룹니다.
:::

**자기회귀 흐름**(autoregressive flow)은 고차원 분포를 차원 하나씩 **차례로**(조건부로) 만들어 모델링하는 정규화 흐름입니다. 흐름 계열에서 가장 표현력이 크고 대표적인 틀로, 확률의 **연쇄 법칙**으로 결합밀도를 조건부 밀도의 곱으로 분해합니다.
$$p(x_1,\dots,x_D)=\prod_{i=1}^Dp(x_i\mid\mathbf x_{1:i-1}),\qquad \mathbf x_{1:i-1}=(x_1,\dots,x_{i-1})$$
같은 분해를 15단원의 자기회귀 언어 모델에서도 보았습니다[[ch15:12.2b|단어 주머니와 자기회귀 모델: 다음 토큰을 앞 토큰들에 조건부로 예측합니다.]][[@dnn:ch23|자기회귀 생성 모델과 최대가능도.]].

조건부 밀도를 가우시안으로 두면 이것이 곧 흐름입니다. 기저 잡음 $z_i\sim\N(0,1)$을
$$x_1=z_1\cdot\sigma_1+\mu_1,\qquad x_2=z_2\cdot\sigma_2(x_1)+\mu_2(x_1),\qquad x_3=z_3\cdot\sigma_3(x_1,x_2)+\mu_3(x_1,x_2),\ \dots$$
로 변환합니다. 각 목표 차원 $x_i$는 기저 잠재 변수 $z_i$로부터 만들어지고, 그 매개변수 $\mu_i,\sigma_i$는 **앞선 차원들만으로** 정해집니다. 그러면 $p(x_i\mid\mathbf x_{1:i-1})=\N(x_i\mid\mu_i,\sigma_i^2)$이고, 역변환은 $z_i=(x_i-\mu_i)/\sigma_i$입니다.

### 자기회귀 흐름의 장점
- **세밀함.** RealNVP 같은 결합 흐름이 데이터를 절반씩 거칠게 나누는 데 비해, 자기회귀 흐름은 변수 하나 단위로 다룹니다. 결합층은 블록이 둘인 자기회귀 흐름으로 볼 수 있습니다.
- **뛰어난 표현력.** 모든 차원이 앞선 모든 변수에 조건부이므로, 음성 파형이나 촘촘한 질감처럼 복잡하고 비선형적인 의존성을 잡아냅니다.
- **삼각 야코비안의 보장.** $x_i$가 $\mathbf x_{1:i-1}$에만 의존하므로 야코비안은 **구조적으로 하삼각**이고, 행렬식은 대각 원소의 곱이라 정확한 가능도 학습이 가능합니다.

:::key 자기회귀 흐름의 야코비안
$x_i=z_i\,\sigma_i(\mathbf x_{1:i-1})+\mu_i(\mathbf x_{1:i-1})$ ($\sigma_i>0$)이면 $z_i=(x_i-\mu_i)/\sigma_i$는 $x_1,\dots,x_i$에만 의존해 $\partial z_i/\partial x_j=0\ (j>i)$이고 $\partial z_i/\partial x_i=1/\sigma_i$이다. 따라서
$$\ln\lvert\det\mathbf J\rvert=-\sum_{i=1}^D\ln\sigma_i(\mathbf x_{1:i-1}),\qquad \ln p(\mathbf x)=\sum_{i=1}^D\Big\{\ln\N(z_i\mid0,1)-\ln\sigma_i\Big\}=\sum_{i=1}^D\ln\N(x_i\mid\mu_i,\sigma_i^2)$$
변수변환 공식으로 구한 밀도가 연쇄 법칙의 조건부 곱과 정확히 같다.
:::

:::ex 예제 8 — 2차원 자기회귀 흐름
$\mu_1=0$, $\sigma_1=1$, $\mu_2(x_1)=2x_1$, $\sigma_2(x_1)=0.5$일 때 $\mathbf x=(1,\ 2.5)$의 $\ln p(\mathbf x)$를 흐름 공식과 연쇄 법칙 두 가지로 구하세요.
---
흐름: $z_1=1$, $z_2=(2.5-2)/0.5=1$. $\ln\lvert\det\mathbf J\rvert=-\ln1-\ln0.5=0.6931$.
$$\ln p=2\ln\N(1\mid0,1)+0.6931=2(-1.4189)+0.6931=-2.1447.$$
연쇄 법칙: $p(x_1)=\N(1\mid0,1)=0.2420$, $p(x_2\mid x_1)=\N(2.5\mid2,\ 0.5^2)=0.4839$, 곱 $0.1171$, 로그 $-2.1447$. 두 값이 같습니다.
:::

:::warn 조건이 어긋나면 삼각 구조가 깨진다
$\mu_i,\sigma_i$가 $x_i$ 자신이나 뒤의 변수($x_{i+1},\dots$)에 조금이라도 의존하면 야코비안에 대각선 위의 원소가 생겨 행렬식을 대각 곱으로 구할 수 없고, 역변환도 차례로 풀리지 않습니다. 또 $\sigma_i$는 반드시 양수여야 하므로 보통 $\sigma_i=\exp(\alpha_i)$로 둡니다.
:::
` },
      { k: '18.2b', label: '18.2', src: '슬라이드 16–17', title: 'MAF와 IAF: 빠른 밀도 평가와 빠른 생성', body: R`
:::idea 쉽게 말하면
자기회귀 흐름에서 “앞의 것”을 무엇으로 보느냐가 둘을 가릅니다. 이미 만든 **출력** $x$를 보면(MAF) 주어진 데이터를 채점하기는 쉽지만 만들 때는 한 줄씩 써야 하고, 미리 뽑아 둔 **잡음** $z$를 보면(IAF) 한 번에 만들 수 있지만 남이 준 데이터를 채점할 때는 한 줄씩 거꾸로 풀어야 합니다.
:::

### 가면 자기회귀 흐름(MAF)
**MAF**(masked autoregressive flow)는 $x_i$의 변환 매개변수를 앞서 만든 **데이터 변수** $\mathbf x_{1:i-1}$로 정합니다.
$$x_i=h\big(z_i,\ \mathbf g_i(\mathbf x_{1:i-1},\mathbf w_i)\big),\qquad z_i=h^{-1}\big(x_i,\ \mathbf g_i(\mathbf x_{1:i-1},\mathbf w_i)\big)$$
$h$는 결합 함수, $\mathbf g_i$는 조건자(슬라이드의 “container”)입니다. 조건자는 하나의 심층 신경망에 **이진 가면**(binary mask)을 씌워 일부 가중치를 강제로 0으로 만들어, 출력 $i$가 입력 $x_1,\dots,x_{i-1}$에만 연결되게 합니다(자기회귀 제약).
- **생성(표본 추출): 순차적이고 느림.** $x_i$를 계산하려면 $x_1,\dots,x_{i-1}$이 먼저 있어야 하므로 신경망을 $D$번 차례로 계산합니다.
- **학습의 가능도 평가(역계산): 병렬이고 빠름.** 데이터 $\mathbf x$는 통째로 주어져 있으므로 모든 $\mathbf g_i(\mathbf x_{1:i-1})$를 신경망 한 번으로 계산하고 모든 $z_i$를 동시에 구합니다.

예를 들어 $D=3$에서 입력 $\mathbf x$를 조건자 출력으로 보내는 한 층짜리 선형 사상이라면 가면은
$$\mathbf M=\begin{pmatrix}0&0&0\\1&0&0\\1&1&0\end{pmatrix},\qquad \text{출력}=(\mathbf W\odot\mathbf M)\mathbf x$$
입니다. 출력 1은 아무 입력도 보지 않고(상수 $\mu_1,\sigma_1$), 출력 2는 $x_1$만, 출력 3은 $x_1,x_2$만 봅니다. 은닉층이 있으면 은닉 유닛마다 번호를 매겨 같은 규칙으로 가면을 만듭니다(MADE).

### 역자기회귀 흐름(IAF)
**IAF**(inverse autoregressive flow)는 조건을 앞선 **잡음 변수** $\mathbf z_{1:i-1}$로 정합니다.
$$x_i=h\big(z_i,\ \widetilde{\mathbf g}_i(\mathbf z_{1:i-1},\mathbf w_i)\big),\qquad z_i=h^{-1}\big(x_i,\ \widetilde{\mathbf g}_i(\mathbf z_{1:i-1},\mathbf w_i)\big)$$
- **생성: 병렬이고 빠름.** $\mathbf z$를 한꺼번에 뽑으면 모든 조건자를 한 번에 계산해 모든 $x_i$를 동시에 만듭니다.
- **학습의 가능도 평가: 순차적이고 느림.** 주어진 $\mathbf x$에서 $z_i$를 구하려면 $z_1,\dots,z_{i-1}$이 먼저 필요하므로 $z_1,z_2,\dots$를 차례로 풀어야 합니다.

:::fig m18Arflow
:::

:::key MAF와 IAF
MAF: $x_i=h(z_i,\mathbf g_i(\mathbf x_{1:i-1},\mathbf w_i))$ — 밀도 평가 병렬(빠름), 생성 순차(느림).
IAF: $x_i=h(z_i,\widetilde{\mathbf g}_i(\mathbf z_{1:i-1},\mathbf w_i))$ — 생성 병렬(빠름), 주어진 $\mathbf x$의 밀도 평가 순차(느림).
두 경우 모두 $\mathbf J=\partial\mathbf z/\partial\mathbf x$는 하삼각이고 $\ln\lvert\det\mathbf J\rvert=\sum_i\ln\lvert\partial h^{-1}/\partial x_i\rvert$.
:::

| | MAF | IAF |
|---|---|---|
| $x_i$의 조건 | 앞의 출력 $\mathbf x_{1:i-1}$ | 앞의 잡음 $\mathbf z_{1:i-1}$ |
| 표본 생성 | 순차, 신경망 $D$번 | 병렬, 1번 |
| 주어진 $\mathbf x$의 밀도 | 병렬, 1번 | 순차, $D$번 |
| 잘 맞는 용도 | 밀도 추정, 최대가능도 학습 | 빠른 생성, 자기 표본의 밀도 |

:::ex 예제 9 — 순차 계산 횟수
16 kHz로 녹음한 1초짜리 음성($D=16{,}000$)을 다룹니다. MAF와 IAF에서 (1) 표본 하나를 만들 때 (2) 외부에서 주어진 음성의 가능도를 평가할 때, 신경망을 몇 번 차례로 계산해야 하나요?
---
MAF: (1) $x_i$마다 앞 출력이 필요하므로 $16{,}000$번 차례로, (2) 모든 $x$가 주어져 있으므로 1번.
IAF: (1) $\mathbf z$를 한 번에 뽑으므로 1번, (2) $z_i$마다 앞의 $z$가 필요하므로 $16{,}000$번 차례로.
같은 구조의 두 방향 비용이 정확히 뒤바뀌어 있습니다.
:::

**Parallel WaveNet.** 두 모델의 비대칭 장점만 합치는 방법이 **확률 밀도 증류**(probability density distillation)입니다. 학습이 빠른 자기회귀 WaveNet(밀도 평가가 병렬인 MAF 쪽 구조)을 **교사**로, 생성이 빠른 IAF를 **학생**으로 둡니다. 학생이 자기 표본 $\mathbf x$를 만들고, $\KL(p_S\Vert p_T)=\E_{\mathbf x\sim p_S}[\ln p_S(\mathbf x)-\ln p_T(\mathbf x)]$를 줄이도록 학습합니다. 학생은 자기 표본의 $\mathbf z$를 알고 있으니 $\ln p_S$를 한 번에, 교사는 주어진 $\mathbf x$의 $\ln p_T$를 병렬로 계산하므로 두 항이 모두 빠릅니다.

:::warn IAF도 자기가 만든 표본의 밀도는 빠르다
IAF가 느린 것은 **외부에서 주어진** $\mathbf x$의 밀도입니다. 자기가 $\mathbf z$에서 만든 표본이라면 $\mathbf z$와 조건자 출력을 이미 알고 있어 $\ln p(\mathbf x)=\ln p_{\mathbf z}(\mathbf z)-\sum_i\ln\lvert\partial h/\partial z_i\rvert$를 한 번에 계산합니다. 그래서 IAF는 VAE의 사후분포 근사나 증류의 학생처럼 “자기 표본만 채점하면 되는” 자리에 쓰입니다.
:::
` },
      { k: '18.3', label: '18.3–18.3.1', src: '슬라이드 18–20', title: '신경 상미분방정식: 무한히 깊은 잔차 신경망', body: R`
:::idea 쉽게 말하면
잔차 신경망은 “현재 상태에 조금씩 고칠 양을 더하는” 일을 층마다 반복합니다. 층을 무한히 잘게 쪼개면 이 덧셈은 상태가 시간에 따라 연속적으로 흘러가는 미분방정식이 됩니다. 그러면 층의 개수 대신 “얼마나 정밀하게 적분할지”가 깊이 노릇을 합니다.
:::

**신경 ODE**(neural ordinary differential equation)는 특징 변환을 연속적인 동역학계로 모델링하는 **연속 깊이** 신경망입니다. 층이 무한히 많은 잔차 신경망(ResNet)의 극한으로 볼 수 있습니다. 잔차 블록은 은닉 상태를
$$\mathbf z^{(t+1)}=\mathbf z^{(t)}+\mathbf f(\mathbf z^{(t)},\mathbf w),\qquad t=1,\dots,T\ (\text{망의 층})$$
로 갱신합니다[[ch12:9.5|잔차 연결: 층이 입력에 더할 나머지만 배웁니다.]]. 한 블록이 시간 간격 $h$ 동안의 변화라고 보면 $\mathbf z(t+h)=\mathbf z(t)+h\,\mathbf f(\mathbf z(t),\mathbf w)$이고, 이것은 ODE를 푸는 **오일러 방법**의 한 걸음입니다[[@dnn:ch24|ODE, 벡터장, 흐름과 오일러 방법.]]. 잔차 블록은 $h=1$인 경우입니다. $h\to0$의 극한이 신경 ODE입니다.

:::key 신경 ODE
$$\frac{d\mathbf z(t)}{dt}=\mathbf f(\mathbf z(t),\mathbf w),\qquad \mathbf z(T)=\mathbf z(0)+\int_0^T\mathbf f(\mathbf z(t),\mathbf w)\,dt$$
입력이 초기값 $\mathbf z(0)$, 망의 출력이 $\mathbf z(T)$이다. $t$는 흔히 “시간”이라 부르며 잔차망의 층 번호에 해당한다. 잔차 블록 $\mathbf z^{(t+1)}=\mathbf z^{(t)}+\mathbf f(\mathbf z^{(t)},\mathbf w)$는 보폭 1인 오일러 방법이다.
:::

망의 출력은 이 ODE를 적분해 얻습니다. 신경 ODE는 오일러 방법이나 룽게–쿠타 방법 같은 **적응형 수치 ODE 풀이기**로 적분하고, 이때 **함수 평가 횟수**(NFE)가 보통 신경망의 깊이를 대신합니다. 모든 시각에 같은 $\mathbf w$를 쓰므로 무한히 많은 “층”이 가중치를 공유하는 셈이고, 필요하면 $t$를 입력에 넣어 $\mathbf f(\mathbf z,t,\mathbf w)$로 시각마다 다른 변환을 하게 합니다.

:::warn 슬라이드의 출력 식에는 초기값이 생략되어 있다
슬라이드는 $\mathbf z(T)=\int_0^T\mathbf f(\mathbf z(t),\mathbf w)\,dt$로 적었지만, 적분은 변화량이므로 출력은 입력 $\mathbf z(0)$에 그것을 더한 $\mathbf z(0)+\int_0^T\mathbf f\,dt$입니다. 잔차 블록에서 $\mathbf z^{(t)}$를 더하는 항이 바로 이 초기값에 해당합니다.
:::

### 층으로 된 신경망과 신경 ODE
잔차 신경망은 정수 깊이에서만 $\mathbf f$를 계산하고 그 사이를 직선으로 건너뜁니다. 연속 신경 ODE에서는 함수를 **균일한 시간 간격으로 계산하지 않습니다.** 계산 지점은 수치 풀이기가 오차를 재며 **적응적으로** 고르고, 따라서 **입력값에 따라 달라집니다.** 벡터장이 급하게 변하는 곳에서는 촘촘히, 완만한 곳에서는 성기게 계산합니다.

:::fig m18Odenet
:::

:::ex 예제 10 — 보폭과 정확도
$dz/dt=-z$, $z(0)=1$을 $t=0$에서 $1$까지 적분합니다. 정확한 값과, 보폭 $h=1,\ 0.5,\ 0.25,\ 0.1$인 오일러 방법의 결과를 비교하세요.
---
정확한 해는 $z(1)=e^{-1}=0.3679$. 오일러 한 걸음은 $z\leftarrow z+h(-z)=(1-h)z$이므로 $1/h$걸음 뒤 $(1-h)^{1/h}$입니다.

| $h$ | 함수 평가(“층”) 수 | $z(1)$ |
|---|---|---|
| 1 | 1 | 0 |
| 0.5 | 2 | 0.25 |
| 0.25 | 4 | 0.3164 |
| 0.1 | 10 | 0.3487 |

평가 횟수를 늘릴수록 정확해집니다. 잔차 블록 하나($h=1$)는 이 ODE를 아주 거칠게 푼 것이고, 적응형 풀이기는 원하는 정확도에 맞춰 평가 횟수, 곧 “깊이”를 스스로 정합니다.
:::
` },
      { k: '18.3b', label: '18.3.2', src: '슬라이드 21', title: '수반 방법: 연속 시간의 역전파', body: R`
:::idea 쉽게 말하면
보통의 역전파는 앞으로 가며 지나온 모든 층의 값을 적어 두었다가 거꾸로 되짚습니다. 수반 방법은 중간값을 적어 두지 않고, 끝 상태에서 출발해 ODE를 **시간을 거꾸로** 다시 풀며 기울기를 함께 실어 나릅니다. 그래서 메모리가 깊이(함수 평가 횟수)와 무관해집니다.
:::

ODE 풀이기가 수행한 연산 하나하나를 미분하며 역전파하면, 풀이기의 모든 중간 단계를 저장해야 해 메모리가 함수 평가 횟수에 비례하고, 적응형 보폭 때문에 계산 그래프도 입력마다 달라집니다. 그래서 신경 ODE는 역전파의 연속 버전인 **수반 민감도 방법**(adjoint sensitivity method)으로 학습합니다.

**수반 변수.** 손실의 은닉 상태에 대한 기울기를 수반 변수로 정의합니다.
$$\mathbf a(t)=\frac{dL}{d\mathbf z(t)}$$
이 수반 상태도 연속 동역학계로, 미분의 연쇄 법칙을 연속 시간으로 쓴 다음 식을 만족합니다. 수반 방정식은 마지막 상태 $\mathbf z(T)$에서의 손실 기울기에서 출발해 **시간을 거꾸로** 풉니다.

:::key 수반 방법
$$\mathbf a(t)=\frac{dL}{d\mathbf z(t)},\qquad \frac{d\mathbf a(t)}{dt}=-\mathbf a(t)^T\nabla_{\mathbf z}\mathbf f(\mathbf z(t),\mathbf w),\qquad \mathbf a(T)=\frac{\partial L}{\partial\mathbf z(T)}$$
$$\nabla_{\mathbf w}L=\int_0^T\mathbf a(t)^T\nabla_{\mathbf w}\mathbf f(\mathbf z(t),\mathbf w)\,dt=-\int_T^0\mathbf a(t)^T\nabla_{\mathbf w}\mathbf f(\mathbf z(t),\mathbf w)\,dt$$
$\nabla_{\mathbf z}\mathbf f$, $\nabla_{\mathbf w}\mathbf f$는 야코비안 행렬이고 $\mathbf a(t)^T\nabla\mathbf f$는 벡터–야코비안 곱이다. 수반 방정식은 $t=T$에서 $0$으로 거꾸로 적분한다.
:::

**층으로 된 망과의 대응.** 오일러 걸음 $\mathbf z_{k+1}=\mathbf z_k+h\mathbf f(\mathbf z_k)$에 보통의 역전파를 쓰면 $\mathbf a_k=\mathbf a_{k+1}(\mathbf I+h\,\partial\mathbf f/\partial\mathbf z)$이고, 정리하면 $(\mathbf a_{k+1}-\mathbf a_k)/h=-\mathbf a_{k+1}\partial\mathbf f/\partial\mathbf z$입니다. $h\to0$이 위의 수반 방정식입니다[[ch10:8.1b|역전파: 뒤층의 오차에 야코비안을 곱해 앞층으로 보냅니다.]]. 매개변수 기울기를 시간에 대해 적분하는 것은, 보통의 망에서 **여러 층이 공유하는 매개변수**의 기울기를 층마다 더하는 것과 같습니다[[ch12:9.4|파라미터 공유.]].

**계산 절차.**
1. 순방향: ODE를 $0\to T$로 풀어 $\mathbf z(T)$와 손실 $L$만 저장합니다.
2. 역방향: 확장 상태 $\big(\mathbf z(t),\ \mathbf a(t),\ \mathbf G(t)\big)$를 $T\to0$으로 함께 적분합니다. $d\mathbf z/dt=\mathbf f$로 $\mathbf z(t)$를 거꾸로 재구성하고, $d\mathbf a/dt=-\mathbf a^T\nabla_{\mathbf z}\mathbf f$, $d\mathbf G/dt=-\mathbf a^T\nabla_{\mathbf w}\mathbf f$, $\mathbf G(T)=\mathbf 0$으로 두면 $\mathbf G(0)=\nabla_{\mathbf w}L$입니다.
3. 벡터–야코비안 곱은 자동 미분으로 야코비안을 만들지 않고 계산합니다[[ch10:8.2|자동 미분의 역방향 모드.]].

메모리는 깊이와 무관한 $O(1)$이지만, 역방향에서 $\mathbf z(t)$를 다시 적분하므로 수치 오차로 순방향 궤적을 정확히 되짚지 못할 수 있다는 단점이 있습니다.

:::warn 슬라이드 식의 부호 읽기
슬라이드(교재)는 $\nabla_{\mathbf w}L=-\int_0^T\mathbf a(t)^T\nabla_{\mathbf w}f\,dt$로 적었습니다. $0$에서 $T$로 적분하면 부호는 $+$이고, $-$는 원 논문(Chen 등 2018)처럼 적분을 $T$에서 $0$으로 **거꾸로** 쓸 때의 부호입니다: $-\int_T^0=\int_0^T$. 수반 방정식을 거꾸로 풀며 기울기를 누적한다는 뜻으로 읽으면 됩니다. 아래 예제에서 부호를 확인할 수 있습니다.
:::

:::ex 예제 11 — 스칼라 ODE에서 수반 방법 확인
$dz/dt=wz$, $z(0)=1$, $w=0.5$, $T=2$, 손실 $L=z(T)$입니다. $dL/dw$를 직접 미분과 수반 방법으로 구하세요.
---
**직접.** $z(T)=e^{wT}=e^1=2.7183$이므로 $dL/dw=Te^{wT}=2e=5.4366$.
**수반.** $\mathbf a(T)=\partial L/\partial z(T)=1$, $\partial f/\partial z=w$이므로 $da/dt=-wa$, 거꾸로 풀면 $a(t)=e^{w(T-t)}$. 확인: $a(0)=e^{wT}=dz(T)/dz(0)$로 맞습니다. $\partial f/\partial w=z(t)=e^{wt}$이므로
$$\frac{dL}{dw}=\int_0^2a(t)\,z(t)\,dt=\int_0^2e^{w(T-t)}e^{wt}\,dt=\int_0^2e^{1}\,dt=2e=5.4366.$$
두 값이 같고, $0\to T$ 적분의 부호는 $+$입니다.
:::
` },
      { k: '18.3c', label: '18.3.3', src: '슬라이드 22–23', title: '신경 ODE 흐름과 흐름 정합', body: R`
:::idea 쉽게 말하면
이산 흐름이 반죽을 몇 번 “접는” 것이라면, 연속 흐름은 반죽을 천천히 “흘려” 모양을 바꿉니다. 지점마다 속도만 정해 주면 되고, 흐름이 한곳으로 모이면 그곳의 밀도가 짙어지고 퍼지면 옅어집니다. 그 짙어지는 빠르기가 바로 속도장의 발산, 곧 야코비안의 대각합입니다.
:::

**연속 정규화 흐름.** 신경 ODE는 이산 변환을 이어 붙이는 대신 **연속 변환**으로 정규화 흐름을 만드는 다른 길을 줍니다. 잠재 변수가 시간에 따라
$$\frac{d\mathbf z(t)}{dt}=\mathbf f(\mathbf z(t),\mathbf w)$$
로 움직이게 하면, 단순한 기저 분포 $p(\mathbf z(0))$에서 출발한 신경 ODE가 이를 점점 더 복잡한 분포 $p(\mathbf z(t))$로 연속적으로 바꿉니다. 확률밀도의 변화는 다음 식으로 연속적으로 추적합니다.

:::key 순간 변수변환 공식
$$\frac{d\ln p(\mathbf z(t))}{dt}=-\operatorname{Tr}\Big(\frac{\partial\mathbf f}{\partial\mathbf z(t)}\Big),\qquad \ln p(\mathbf z(T))=\ln p(\mathbf z(0))-\int_0^T\operatorname{Tr}\Big(\frac{\partial\mathbf f}{\partial\mathbf z(t)}\Big)dt$$
궤적 $\mathbf z(t)$를 따라 로그 밀도가 변하는 빠르기는 야코비안의 대각합(trace), 곧 속도장의 발산 $\nabla\cdot\mathbf f$에 마이너스를 붙인 것이다. 변환이 잠재 공간을 넓히면($\operatorname{Tr}>0$) 밀도가 줄고, 좁히면 늘어난다.
:::

**왜 대각합인가.** 짧은 시간 $\varepsilon$ 동안의 변환 $\mathbf z\mapsto\mathbf z+\varepsilon\mathbf f(\mathbf z)$는 야코비안이 $\mathbf I+\varepsilon\,\partial\mathbf f/\partial\mathbf z$이고, $\det(\mathbf I+\varepsilon\mathbf A)=1+\varepsilon\operatorname{Tr}\mathbf A+O(\varepsilon^2)$입니다. 행렬식의 1차 변화에는 대각 원소만 기여하므로, 이산 흐름의 $\ln\lvert\det\rvert$가 연속 극한에서 대각합의 적분이 됩니다.

:::fig m18Cnf
:::

**연속 흐름의 장점과 비용.**
- $\mathbf f$에 삼각 구조 같은 제약이 **필요 없습니다.** 행렬식 대신 대각합만 있으면 되고, 대각합은 어떤 야코비안이든 정의됩니다.
- 가역성이 저절로 보장됩니다. $\mathbf f$가 매끄러우면 ODE의 해가 유일해 궤적이 서로 교차하지 않고, 역변환은 같은 ODE를 거꾸로 적분하는 것입니다.
- 데이터 $\mathbf x=\mathbf z(T)$의 가능도는 ODE를 $T\to0$으로 거꾸로 풀며 대각합을 누적해 구합니다. 그래서 최대가능도 학습은 단계마다 ODE를 풀어야 해 비쌉니다. 정확한 대각합에는 벡터–야코비안 곱이 $D$번 들므로, 실제로는 $\operatorname{Tr}\mathbf A=\E_{\boldsymbol\epsilon}[\boldsymbol\epsilon^T\mathbf A\boldsymbol\epsilon]$ ($\E[\boldsymbol\epsilon\boldsymbol\epsilon^T]=\mathbf I$)로 어림하기도 합니다(보충: 허친슨 추정량, FFJORD).

:::ex 예제 12 — 선형 속도장
(1) 1차원 $f(z)=az$, $z(0)\sim\N(0,1)$에서 순간 변수변환 공식으로 $\ln p(z(T))$를 구하고 직접 계산과 비교하세요. $a=0.5$, $T=1$, $z(0)=1$일 때의 값은? (2) 2차원 $\mathbf f(\mathbf z)=\mathbf A\mathbf z$에서 $\mathbf A=\begin{pmatrix}0.5&1\\0&-0.2\end{pmatrix}$와 회전 $\mathbf A=\begin{pmatrix}0&-1\\1&0\end{pmatrix}$의 경우 로그 밀도가 어떻게 변하나요?
---
(1) $\operatorname{Tr}=a$가 상수이므로 $\ln p(z(T))=\ln p(z(0))-aT$. 직접: $z(T)=z(0)e^{aT}\sim\N(0,e^{2aT})$이므로
$$\ln p(z(T))=-\tfrac12\ln(2\pi)-aT-\frac{z(T)^2}{2e^{2aT}}=-\tfrac12\ln(2\pi)-\frac{z(0)^2}2-aT,$$
같은 식입니다. 값은 $-0.9189-0.5-0.5=-1.9189$.
(2) 첫 행렬은 $\operatorname{Tr}\mathbf A=0.3$이라 어느 궤적을 따라서든 로그 밀도가 초당 $0.3$씩 줄어듭니다($T=2$이면 $-0.6$). 회전은 $\operatorname{Tr}=0$이라 넓이를 보존하고 밀도도 그대로입니다. 실제로 $\det e^{\mathbf AT}=e^{T\operatorname{Tr}\mathbf A}$입니다.
:::

### 흐름 정합
연속 정규화 흐름의 학습 효율은 **흐름 정합**(flow matching)이라는 기법으로 크게 높일 수 있습니다. 흐름 정합은 정규화 흐름을 확산 모델[[ch20|확산 모델은 20단원에서 다룹니다.]][[@dnn:ch25|점수 기반 확산 모델.]]에 가깝게 만들고, 적분기를 통과하는 역전파가 필요 없어 메모리를 크게 줄이며, 추론이 빠르고 학습이 안정적입니다.

슬라이드에는 이름과 그림만 있으므로 대표적인 형태를 보충합니다. 기저 표본 $\mathbf z$와 데이터 $\mathbf x$를 짝지어 직선 경로 $\mathbf x_t=(1-t)\mathbf z+t\mathbf x$로 잇고, 그 경로의 속도 $d\mathbf x_t/dt=\mathbf x-\mathbf z$를 신경망 속도장이 맞히도록 **회귀**합니다.

:::def 흐름 정합 (보충)
$$L(\mathbf w)=\E_{t\sim U(0,1),\ \mathbf z\sim p_{\mathbf z},\ \mathbf x\sim p_{\text{data}}}\Big[\big\lVert\mathbf f(\mathbf x_t,t,\mathbf w)-(\mathbf x-\mathbf z)\big\rVert^2\Big],\qquad \mathbf x_t=(1-t)\mathbf z+t\mathbf x$$
학습에 ODE 풀이가 전혀 없다(시뮬레이션 없는 학습). 학습 뒤에는 $\mathbf z\sim p_{\mathbf z}$에서 출발해 $d\mathbf z/dt=\mathbf f(\mathbf z,t,\mathbf w)$를 $t=0$에서 $1$까지 적분해 표본을 만든다.
:::

제곱 오차를 최소화하는 함수는 조건부 평균이므로, 최적의 속도장은 점 $\mathbf x_t$를 지나는 모든 직선의 속도를 평균한 $\E[\mathbf x-\mathbf z\mid\mathbf x_t]$입니다. 짝을 무작위로 지으면 개별 직선은 서로 교차하지만, 평균한 속도장이 만드는 ODE 궤적은 교차하지 않습니다.

:::fig m18Match
:::

:::ex 예제 13 — 흐름 정합의 손실과 최적 속도
1차원에서 짝 $(z,x)=(-1,\ 3)$을 $t=0.25$에서 봅니다. (1) $x_t$와 목표 속도는? 신경망이 $f(x_t,0.25)=3$을 내면 이 항의 손실은? (2) 다른 짝 $(0.5,\ -1.5)$도 같은 점을 같은 시각에 지나고 두 짝이 같은 확률이면, 그 점에서 최적의 $f$는?
---
(1) $x_t=0.75\cdot(-1)+0.25\cdot3=0$, 목표 속도 $x-z=4$. 손실 $(3-4)^2=1$.
(2) 둘째 짝: $x_t=0.75\cdot0.5+0.25\cdot(-1.5)=0$, 목표 속도 $-2$. $(f-4)^2+(f+2)^2$을 최소화하면 $f=\frac{4+(-2)}2=1$, 곧 두 속도의 평균입니다.
:::

:::warn 흐름 정합은 가능도를 직접 최대화하지 않는다
흐름 정합은 최대가능도가 아닌 회귀로 학습합니다. 그래도 결과는 연속 정규화 흐름이므로, 학습이 끝난 뒤 순간 변수변환 공식으로 정확한 가능도를 계산할 수 있습니다(ODE를 한 번 풀어야 합니다).
:::
` },
    ],
    problems: [
      { sec: '18.0', type: 'mc', lv: 1, q: R`생성 모델의 가능도에 대한 설명으로 옳은 것은?`,
        choices: [R`GAN은 판별자 출력으로 $\ln p(\mathbf x)$를 정확히 계산한다`, R`VAE는 ELBO로 $\ln p(\mathbf x)$의 하한만 계산하고, 정규화 흐름은 변수변환 공식으로 $\ln p(\mathbf x)$를 정확히 계산한다`, R`정규화 흐름은 잠재 차원을 데이터 차원보다 작게 잡아 압축한다`, R`정규화 흐름은 생성기와 판별자의 적대적 학습으로 학습한다`], ans: 1,
        sol: R`정규화 흐름은 가역 변환이라 $p_{\mathbf x}(\mathbf x)=p_{\mathbf z}(\mathbf g(\mathbf x))\lvert\det\mathbf J\rvert$로 가능도를 정확히 계산하고 최대가능도로 학습합니다. 전단사이므로 잠재 차원은 데이터 차원과 같습니다. GAN은 가능도를 계산하지 못합니다.` },
      { sec: '18.0b', type: 'num', lv: 1, q: R`$z\sim\N(0,1)$이고 $x=e^z$일 때 $x=e$에서의 밀도 $p_x(e)$는? (소수 넷째 자리)`, ans: 'exp(-1.5)/sqrt(2*pi)', ansTex: R`\tfrac{e^{-3/2}}{\sqrt{2\pi}}\approx0.0890`,
        sol: R`$g(x)=\ln x$, $g'(x)=1/x$. $p_x(e)=\N(1\mid0,1)\cdot\frac1e=\frac{e^{-1/2}}{\sqrt{2\pi}}\cdot e^{-1}=\frac{e^{-3/2}}{\sqrt{2\pi}}=0.0890$.` },
      { sec: '18.0b', type: 'num', lv: 2, q: R`$z\sim\N(0,1)$, $u=2z+1$, $x=\sinh u$인 두 층 흐름에서 $x=\sinh1$의 로그 밀도 $\ln p_x(x)$는? (소수 넷째 자리)`, ans: '-0.5*ln(2*pi)-ln(2)-ln(cosh(1))', ansTex: R`-\tfrac12\ln2\pi-\ln2-\ln\cosh1\approx-2.0459`,
        sol: R`역변환을 $g^A$부터: $u=\operatorname{arsinh}(\sinh1)=1$, $z=(u-1)/2=0$. 층별 미분 $\frac{du}{dx}=\frac1{\sqrt{1+x^2}}=\frac1{\cosh1}$, $\frac{dz}{du}=\frac12$.
$$\ln p_x=\ln\N(0\mid0,1)+\ln\tfrac12+\ln\tfrac1{\cosh1}=-0.9189-0.6931-0.4338=-2.0459.$$` },
      { sec: '18.0b', type: 'mc', lv: 2, q: R`$\mathbf z=\mathbf g^C(\mathbf g^B(\mathbf g^A(\mathbf x)))$의 야코비안 $\mathbf J=\partial\mathbf z/\partial\mathbf x$에 대해 옳은 것은? ($\mathbf J^A=\partial\mathbf g^A/\partial\mathbf x$, $\mathbf J^B=\partial\mathbf g^B/\partial\mathbf g^A$, $\mathbf J^C=\partial\mathbf g^C/\partial\mathbf g^B$)`,
        choices: [R`$\mathbf J=\mathbf J^A\mathbf J^B\mathbf J^C$`, R`$\det\mathbf J=\det\mathbf J^A+\det\mathbf J^B+\det\mathbf J^C$`, R`$\mathbf J=\mathbf J^C\mathbf J^B\mathbf J^A$이고 $\ln\lvert\det\mathbf J\rvert$는 층별 로그 행렬식의 합이다`, R`층이 하나라도 비선형이면 $\det\mathbf J$를 층별로 나눠 계산할 수 없다`], ans: 2,
        sol: R`연쇄 법칙 $\frac{\partial z_i}{\partial x_j}=\sum_k\sum_l\frac{\partial g^C_i}{\partial g^B_k}\frac{\partial g^B_k}{\partial g^A_l}\frac{\partial g^A_l}{\partial x_j}$은 행렬곱 $\mathbf J^C\mathbf J^B\mathbf J^A$의 원소이고(마지막에 적용한 층이 왼쪽), $\det(\mathbf A\mathbf B)=\det\mathbf A\det\mathbf B$이므로 로그 행렬식은 더해집니다. 층이 비선형이어도 각 점에서 성립합니다.` },
      { sec: '18.1', type: 'num', lv: 1, q: R`$z\sim\N(0,1)$, $x=3z+1$일 때 $p_x(1)$은? (소수 넷째 자리)`, ans: '1/(3*sqrt(2*pi))', ansTex: R`\tfrac1{3\sqrt{2\pi}}\approx0.1330`,
        sol: R`$z=(x-1)/3$, $\lvert dz/dx\rvert=\frac13$. $p_x(1)=\N(0\mid0,1)\cdot\frac13=\frac{0.3989}3=0.1330$. 결과는 $\N(1,9)$의 최댓값으로, 선형 흐름은 가우시안을 벗어나지 못합니다.` },
      { sec: '18.1', type: 'num', lv: 2, q: R`$D=2$, $d=1$인 RealNVP 결합층에서 $s(z_A)=z_A/2$, $b(z_A)=z_A^2$이다. $\mathbf x=(2,\ 5)$를 역변환한 $z_B$는? (소수 넷째 자리)`, ans: 'exp(-1)', ansTex: R`e^{-1}\approx0.3679`,
        sol: R`$z_A=x_A=2$이므로 $s=1$, $b=4$를 다시 계산합니다. $z_B=e^{-s}(x_B-b)=e^{-1}(5-4)=e^{-1}=0.3679$. 신경망 $s,b$는 앞으로 계산했을 뿐 뒤집지 않았습니다.` },
      { sec: '18.1b', type: 'num', lv: 2, q: R`$D=2$, $d=1$인 결합층 $x_A=z_A$, $x_B=2z_B+z_A$ (곧 $e^{s}=2$, $b(z_A)=z_A$)와 기저 $\N(\mathbf 0,\mathbf I)$에서 $\mathbf x=(1,\ 3)$의 로그 밀도 $\ln p_{\mathbf x}(\mathbf x)$는? (소수 넷째 자리)`, ans: '-ln(2*pi)-1-ln(2)', ansTex: R`-\ln2\pi-1-\ln2\approx-3.5310`,
        sol: R`역변환: $z_A=1$, $z_B=(3-1)/2=1$. $\ln\lvert\det\mathbf J\rvert=-s=-\ln2$.
$$\ln p_{\mathbf x}=\ln\N(1\mid0,1)+\ln\N(1\mid0,1)-\ln2=2\big(-\tfrac12\ln2\pi-\tfrac12\big)-\ln2=-\ln2\pi-1-\ln2=-3.5310.$$` },
      { sec: '18.1b', type: 'open', lv: 3, proof: true, q: R`RealNVP의 역변환 $\mathbf z_A=\mathbf x_A$, $\mathbf z_B=\exp(-\mathbf s(\mathbf z_A,\mathbf w))\odot(\mathbf x_B-\mathbf b(\mathbf z_A,\mathbf w))$에 대해 (1) 야코비안 $\mathbf J=\partial\mathbf z/\partial\mathbf x$의 네 블록을 구하고 (2) 하삼각 행렬의 행렬식이 대각 원소의 곱임을 귀납법으로 보인 뒤 (3) $\ln\lvert\det\mathbf J\rvert=-\sum_is_i$를 유도하세요. 왼쪽 아래 블록이 결과에 영향을 주지 않는 이유도 쓰세요.`,
        sol: R`
(1) $\partial\mathbf z_A/\partial\mathbf x_A=\mathbf I_d$ (복사), $\partial\mathbf z_A/\partial\mathbf x_B=\mathbf 0$ ($\mathbf z_A$는 $\mathbf x_B$와 무관), $\partial\mathbf z_B/\partial\mathbf x_B=\diag(e^{-s_1},\dots,e^{-s_{D-d}})$ ($z_{B,i}$는 $x_{B,i}$에만 $e^{-s_i}$배로 의존하고 $\mathbf s,\mathbf b$는 $\mathbf x_B$와 무관), $\partial\mathbf z_B/\partial\mathbf x_A$는 $\mathbf s,\mathbf b$의 미분이 들어간 복잡한 블록.
(2) $\mathbf L$이 $n\times n$ 하삼각($j>i$이면 $L_{ij}=0$)일 때, 첫 행을 따라 여인수 전개하면 첫 행에서 0이 아닌 원소는 $L_{11}$뿐이므로 $\det\mathbf L=L_{11}\det\mathbf L'$이고, $\mathbf L'$(첫 행·열 삭제)은 $(n-1)\times(n-1)$ 하삼각입니다. $n=1$이면 자명하므로 귀납법으로 $\det\mathbf L=\prod_iL_{ii}$.
(3) (1)의 $\mathbf J$는 오른쪽 위가 0이고 두 대각 블록이 대각 행렬이므로 전체가 하삼각입니다. 대각 원소는 $1$이 $d$개, $e^{-s_i}$가 $D-d$개라 $\det\mathbf J=\prod_ie^{-s_i}=\exp(-\sum_is_i)>0$, $\ln\lvert\det\mathbf J\rvert=-\sum_is_i$.
왼쪽 아래 원소는 대각선 아래에 있어, 여인수 전개의 어느 단계에서도 곱해지지 않습니다(첫 행에서 고르는 원소가 늘 대각 원소뿐).`,
        rubric: R`- 네 블록을 정확히 구하고 오른쪽 위가 0인 이유를 씀 (3점)
- 하삼각 행렬식의 귀납 증명(여인수 전개) (3점)
- 대각 원소 $1$과 $e^{-s_i}$를 곱해 $\ln\lvert\det\mathbf J\rvert=-\sum_is_i$ 유도 (3점)
- 왼쪽 아래 블록이 무관한 이유 설명 (1점)` },
      { sec: '18.1c', type: 'mc', lv: 2, q: R`RealNVP에서 두 부분의 역할을 바꾼 층을 번갈아 쌓는 이유로 가장 알맞은 것은?`,
        choices: [R`결합층 하나는 $\mathbf z_A$를 그대로 복사하므로, 역할을 바꾸지 않으면 $\mathbf z_A$ 쪽 성분이 끝내 변환되지 않기 때문이다`, R`역할을 바꾸면 야코비안이 상삼각이 되어 행렬식이 0이 되기 때문이다`, R`역할을 바꿔야 신경망 $\mathbf s,\mathbf b$가 가역이 되기 때문이다`, R`역할을 바꾸면 로그 행렬식이 층마다 곱해져 계산이 빨라지기 때문이다`], ans: 0,
        sol: R`한 층에서는 $\mathbf x_A=\mathbf z_A$라 그 부분이 그대로입니다. 다음 층에서 $\mathbf z_B$ 쪽을 열쇠로 $\mathbf z_A$를 바꾸면 모든 성분이 변환되고, 이 묶음을 되풀이해 유연한 모델을 만듭니다. 로그 행렬식은 층마다 **더해집니다**.` },
      { sec: '18.1c', type: 'open', lv: 2, q: R`덧셈 결합층 $\mathbf x_A=\mathbf z_A$, $\mathbf x_B=\mathbf z_B+\mathbf b(\mathbf z_A,\mathbf w)$ (RealNVP에서 $\mathbf s=\mathbf 0$)의 (1) 역변환과 (2) 야코비안 행렬식을 구하고, (3) 이런 층만 쌓은 흐름이 표준 가우시안 기저로 표현할 수 없는 분포의 예를 들어 그 이유를 설명하세요.`,
        sol: R`
(1) $\mathbf z_A=\mathbf x_A$, $\mathbf z_B=\mathbf x_B-\mathbf b(\mathbf z_A,\mathbf w)$.
(2) 야코비안은 하삼각이고 대각 원소가 모두 1이라 $\det\mathbf J=1$. 몇 층을 쌓아도 $\lvert\det\mathbf J\rvert=1$인 **부피 보존** 변환입니다(NICE).
(3) 그러면 $p_{\mathbf x}(\mathbf x)=p_{\mathbf z}(\mathbf g(\mathbf x))$이라 밀도 값은 기저 밀도가 가진 값들만 될 수 있고 최댓값이 $(2\pi)^{-D/2}$를 넘지 못합니다. 예를 들어 $\N(\mathbf 0,\ 0.01\mathbf I)$처럼 좁게 모인 분포(최댓값 $(2\pi\cdot0.01)^{-D/2}$)는 만들 수 없습니다. 그래서 NICE는 마지막에 대각 배율 층을 덧붙이고, RealNVP는 배율 $\exp(\mathbf s)$를 허용했습니다.` },
      { sec: '18.2', type: 'num', lv: 2, q: R`자기회귀 흐름 $x_1=z_1$, $x_2=0.5z_2+2x_1$ ($z_i\sim\N(0,1)$ 독립)에서 $\mathbf x=(1,\ 2.5)$의 $\ln p(\mathbf x)$는? (소수 넷째 자리)`, ans: '-ln(2*pi)-1+ln(2)', ansTex: R`-\ln2\pi-1+\ln2\approx-2.1447`,
        sol: R`$z_1=1$, $z_2=(2.5-2)/0.5=1$. $\ln\lvert\det\mathbf J\rvert=-\ln\sigma_1-\ln\sigma_2=-\ln0.5=\ln2$.
$$\ln p=2\ln\N(1\mid0,1)+\ln2=-\ln2\pi-1+\ln2=-2.1447.$$
연쇄 법칙 $\ln\N(1\mid0,1)+\ln\N(2.5\mid2,0.25)$로 구해도 같습니다.` },
      { sec: '18.2b', type: 'mc', lv: 1, q: R`MAF와 IAF에 대한 설명으로 옳은 것은?`,
        choices: [R`MAF는 생성이 병렬이고 밀도 평가가 순차적이다`, R`MAF는 주어진 데이터의 밀도 평가가 병렬이라 최대가능도 학습에 유리하고, IAF는 표본 생성이 병렬이라 빠른 생성에 유리하다`, R`IAF는 $x_i$를 앞의 출력 $\mathbf x_{1:i-1}$에 조건부로 만든다`, R`둘 다 야코비안이 꽉 찬 행렬이라 행렬식이 $O(D^3)$이다`], ans: 1,
        sol: R`MAF는 $\mathbf x_{1:i-1}$에 조건부라 $\mathbf x$가 주어지면 모든 $z_i$를 한 번에 구하지만 생성은 차례로 해야 합니다. IAF는 $\mathbf z_{1:i-1}$에 조건부라 그 반대입니다. 둘 다 야코비안은 삼각입니다.` },
      { sec: '18.3', type: 'num', lv: 2, q: R`$dz/dt=-z$, $z(0)=1$을 보폭 $h=0.25$인 오일러 방법으로 $t=1$까지 적분한 값은? (잔차 블록 4개를 쌓은 것과 같습니다)`, ans: '0.75^4', ansTex: R`0.75^4=0.31640625`,
        sol: R`한 걸음은 $z\leftarrow z+h(-z)=0.75z$이므로 네 걸음 뒤 $0.75^4=0.3164$. 정확한 값 $e^{-1}=0.3679$보다 작고, 보폭을 줄일수록(평가 횟수, 곧 “깊이”를 늘릴수록) 가까워집니다.` },
      { sec: '18.3b', type: 'num', lv: 2, q: R`$dz/dt=wz$, $z(0)=2$, $w=0.25$, $T=4$이고 손실이 $L=z(T)$이다. 수반 방법 $\frac{dL}{dw}=\int_0^Ta(t)\frac{\partial f}{\partial w}dt$로 $dL/dw$를 구하세요. (소수 둘째 자리)`, ans: '8*e', ansTex: R`8e\approx21.75`,
        sol: R`$a(T)=1$, $da/dt=-wa$에서 $a(t)=e^{w(T-t)}$. $\partial f/\partial w=z(t)=2e^{wt}$.
$$\frac{dL}{dw}=\int_0^4e^{w(4-t)}\cdot2e^{wt}\,dt=\int_0^42e^{4w}\,dt=8e^{1}=21.75.$$
직접 미분 $z(T)=2e^{wT}$, $dL/dw=2Te^{wT}=8e$와 같습니다.` },
      { sec: '18.3c', type: 'num', lv: 2, q: R`연속 흐름 $d\mathbf z/dt=\mathbf A\mathbf z$, $\mathbf A=\begin{pmatrix}0.4&2\\-1&-0.1\end{pmatrix}$에서 $t=0$부터 $t=3$까지 한 궤적을 따라 로그 밀도의 변화 $\ln p(\mathbf z(3))-\ln p(\mathbf z(0))$은?`, ans: '-0.9', ansTex: R`-0.9`,
        sol: R`$\partial\mathbf f/\partial\mathbf z=\mathbf A$, $\operatorname{Tr}\mathbf A=0.4-0.1=0.3$은 상수입니다. 순간 변수변환 공식으로 $\Delta\ln p=-\int_0^30.3\,dt=-0.9$. 비대각 원소(2, −1)는 회전·전단만 만들 뿐 부피 변화에 기여하지 않습니다.` },
      { sec: '18.3c', type: 'mc', lv: 2, q: R`흐름 정합(flow matching)에 대한 설명으로 옳은 것은?`,
        choices: [R`학습 단계마다 ODE를 풀어 가능도를 최대화한다`, R`짝지은 $(\mathbf z,\mathbf x)$의 경로 위 점에서 신경망 속도장이 목표 속도를 맞히도록 회귀하므로, 학습에 ODE 풀이와 적분기를 통과하는 역전파가 필요 없다`, R`학습이 끝나도 ODE를 풀지 않고 한 번에 표본을 만든다`, R`직선 경로들이 교차하므로 학습된 ODE의 궤적도 교차한다`], ans: 1,
        sol: R`손실 $\E\lVert\mathbf f(\mathbf x_t,t)-(\mathbf x-\mathbf z)\rVert^2$는 표본을 뽑아 바로 계산되는 회귀입니다. 생성할 때는 학습한 속도장으로 ODE를 적분해야 합니다. 최적 속도장은 지나가는 직선 속도의 평균이라 궤적은 교차하지 않습니다.` },
      { sec: '18.3c', type: 'open', lv: 3, proof: true, q: R`$d\mathbf z/dt=\mathbf f(\mathbf z(t),t)$를 따라 움직이는 점의 밀도에 대해 순간 변수변환 공식 $\frac{d\ln p(\mathbf z(t))}{dt}=-\operatorname{Tr}\big(\frac{\partial\mathbf f}{\partial\mathbf z}\big)$을 유도하세요. 짧은 시간 $\varepsilon$의 변환에 이산 변수변환 공식을 적용하고, $\det(\mathbf I+\varepsilon\mathbf A)=1+\varepsilon\operatorname{Tr}\mathbf A+O(\varepsilon^2)$도 보이세요.`,
        sol: R`
**짧은 시간의 변환.** $\mathbf z(t+\varepsilon)=\mathbf z(t)+\varepsilon\mathbf f(\mathbf z(t),t)+O(\varepsilon^2)$. 이 사상의 야코비안은 $\mathbf I+\varepsilon\mathbf A+O(\varepsilon^2)$, $\mathbf A=\partial\mathbf f/\partial\mathbf z$이고, 작은 $\varepsilon$에서 가역입니다.
**변수변환.** 생성 방향의 공식에서 $p(\mathbf z(t+\varepsilon))=p(\mathbf z(t))\,\lvert\det(\mathbf I+\varepsilon\mathbf A)\rvert^{-1}+O(\varepsilon^2)$.
**행렬식 전개.** 라이프니츠 공식 $\det\mathbf M=\sum_\sigma\operatorname{sgn}\sigma\prod_iM_{i\sigma(i)}$에서 항등 순열이 아닌 항은 비대각 원소($\varepsilon$ 차수)를 적어도 두 개 곱하므로 $O(\varepsilon^2)$. 항등 순열의 항은 $\prod_i(1+\varepsilon A_{ii})=1+\varepsilon\sum_iA_{ii}+O(\varepsilon^2)$. 따라서 $\det(\mathbf I+\varepsilon\mathbf A)=1+\varepsilon\operatorname{Tr}\mathbf A+O(\varepsilon^2)$.
**극한.** $\ln(1+u)=u+O(u^2)$로
$$\ln p(\mathbf z(t+\varepsilon))-\ln p(\mathbf z(t))=-\varepsilon\operatorname{Tr}\mathbf A+O(\varepsilon^2).$$
$\varepsilon$로 나누고 $\varepsilon\to0$이면 $\frac{d\ln p(\mathbf z(t))}{dt}=-\operatorname{Tr}\big(\frac{\partial\mathbf f}{\partial\mathbf z}\big)$.`,
        rubric: R`- 짧은 시간 변환과 그 야코비안 $\mathbf I+\varepsilon\mathbf A$ (2점)
- 이산 변수변환 공식을 옳은 방향(행렬식으로 나눔)으로 적용 (2점)
- $\det(\mathbf I+\varepsilon\mathbf A)=1+\varepsilon\operatorname{Tr}\mathbf A+O(\varepsilon^2)$의 근거(라이프니츠 공식 또는 고윳값) (3점)
- 로그 전개와 극한으로 결론 (3점)` },
      { sec: '18.2b', type: 'open', lv: 3, q: R`(1) MAF $x_i=h(z_i,\mathbf g_i(\mathbf x_{1:i-1}))$와 IAF $x_i=h(z_i,\widetilde{\mathbf g}_i(\mathbf z_{1:i-1}))$에서 표본 생성과 주어진 $\mathbf x$의 밀도 평가가 각각 병렬인지 순차인지 식을 근거로 설명하세요. (2) 두 경우 모두 $\mathbf J=\partial\mathbf z/\partial\mathbf x$가 하삼각임을 보이세요. (3) Parallel WaveNet의 확률 밀도 증류에서 교사와 학생을 어떻게 고르며, $\KL(p_S\Vert p_T)$의 두 항이 왜 모두 빠르게 계산되는지 설명하세요.`,
        sol: R`
(1) MAF 생성: $x_i$에 $\mathbf x_{1:i-1}$이 필요하므로 $x_1,x_2,\dots$를 차례로($D$번). MAF 밀도: $\mathbf x$가 통째로 주어져 모든 $\mathbf g_i(\mathbf x_{1:i-1})$를 가면 씌운 신경망 한 번으로 계산하고 $z_i=h^{-1}(x_i,\mathbf g_i)$를 동시에 구함(병렬). IAF 생성: $\mathbf z$를 먼저 뽑으면 모든 $\widetilde{\mathbf g}_i(\mathbf z_{1:i-1})$가 한 번에 나와 병렬. IAF 밀도: $z_i=h^{-1}(x_i,\widetilde{\mathbf g}_i(\mathbf z_{1:i-1}))$에 앞의 $z$가 필요해 차례로($D$번).
(2) MAF: $z_i$는 $x_i$와 $\mathbf x_{1:i-1}$의 함수라 $j>i$이면 $\partial z_i/\partial x_j=0$. IAF: $z_i$는 $x_i$와 $\mathbf z_{1:i-1}$의 함수이고, 귀납적으로 $\mathbf z_{1:i-1}$은 $\mathbf x_{1:i-1}$만의 함수이므로 역시 $\partial z_i/\partial x_j=0\ (j>i)$. 대각 원소는 $\partial h^{-1}/\partial x_i$라 $\ln\lvert\det\mathbf J\rvert=\sum_i\ln\lvert\partial h^{-1}/\partial x_i\rvert$.
(3) 교사는 밀도 평가(학습)가 빠른 자기회귀 WaveNet(MAF 쪽), 학생은 생성이 빠른 IAF. 학생이 $\mathbf z$에서 표본 $\mathbf x$를 만들고 $\KL(p_S\Vert p_T)=\E_{\mathbf x\sim p_S}[\ln p_S(\mathbf x)-\ln p_T(\mathbf x)]$를 줄입니다. $\ln p_S$는 학생이 자기 표본의 $\mathbf z$를 알아 한 번에, $\ln p_T$는 교사가 주어진 $\mathbf x$를 병렬로 평가하므로 둘 다 빠릅니다.`,
        rubric: R`- MAF·IAF 각각의 생성/밀도 방향을 식의 의존성으로 바르게 설명 (4점)
- 두 경우 하삼각 야코비안(IAF는 $\mathbf z_{1:i-1}$이 $\mathbf x_{1:i-1}$의 함수임을 언급) (3점)
- 교사·학생의 선택과 KL의 두 항이 빠른 이유 (3점)` },
    ],
  });
})();
/* 증명 — 18 정규화 흐름(교재 18장). 2026-12-07 추가. */
window.EM = window.EM || { chapters: [], exams: [] };
EM.proofs = EM.proofs || [];
(function () {
  const R = String.raw;
  EM.proofs.push(
  { ch: 'ch18', id: 'm18-cov-1d', title: '단조 사상의 변수변환 공식 (1차원)', keys: ['정규화 흐름의 변수변환 공식'],
    tags: 'change of variables monotone CDF density flow 변수변환 단조 누적분포 밀도 흐름',
    stmt: R`$z\sim p_z$이고 $x=f(z)$가 순단조이며 미분 가능하고, 역함수 $g=f^{-1}$도 미분 가능하면 $p_x(x)=p_z(g(x))\,\lvert g'(x)\rvert=p_z(z)/\lvert f'(z)\rvert$이다.`,
    body: R`
누적분포 $P_x(x)=\Pr(X\le x)$에서 출발합니다.

**$f$가 증가.** $g$도 증가하므로 $X\le x\iff f(Z)\le x\iff Z\le g(x)$. 따라서 $P_x(x)=P_z(g(x))$이고, 미분하면 $p_x(x)=p_z(g(x))\,g'(x)$. 이때 $g'\ge0$이므로 $g'=\lvert g'\rvert$.

**$f$가 감소.** $X\le x\iff Z\ge g(x)$이므로 $P_x(x)=1-P_z(g(x))$, 미분하면 $p_x(x)=-p_z(g(x))\,g'(x)$. 이때 $g'\le0$이므로 $-g'=\lvert g'\rvert$.

두 경우를 합치면 $p_x(x)=p_z(g(x))\lvert g'(x)\rvert$. 역함수의 미분 $g'(x)=1/f'(g(x))$을 쓰면 생성 방향의 꼴 $p_x(x)=p_z(z)/\lvert f'(z)\rvert$ ($z=g(x)$)가 됩니다.

**정규화 확인.** 치환 $z=g(x)$로 $\int p_z(g(x))\lvert g'(x)\rvert\,dx=\int p_z(z)\,dz=1$. 야코비안 인수가 빠지면 이 등식이 깨집니다(예: $x=e^z$이면 $\int p_z(\ln x)\,dx=\E[e^z]=e^{1/2}$).`,
    note: R`단조성이 필요한 이유: $x=z^2$처럼 단조가 아니면 한 $x$에 여러 $z$가 대응해 밀도가 원상들의 합이 되고, 무엇보다 역변환이 없어 흐름이 될 수 없습니다. 05단원의 같은 공식(변수 이름만 다름)을 정규화 흐름의 방향으로 다시 쓴 것입니다.` },

  { ch: 'ch18', id: 'm18-cov-nd', title: 'D차원 변수변환 공식과 흐름의 로그 가능도', keys: ['정규화 흐름의 변수변환 공식', '흐름의 로그 가능도'],
    tags: 'change of variables Jacobian determinant volume log-likelihood 변수변환 야코비안 행렬식 부피 로그 가능도',
    stmt: R`$\mathbf f:\mathbb R^D\to\mathbb R^D$가 미분 가능한 전단사이고 역함수 $\mathbf g$도 미분 가능하면 $p_{\mathbf x}(\mathbf x)=p_{\mathbf z}(\mathbf g(\mathbf x))\,\lvert\det\mathbf J(\mathbf x)\rvert$ ($J_{ij}=\partial g_i/\partial x_j$)이고, $\det\mathbf J(\mathbf x)=1/\det\big(\partial\mathbf f/\partial\mathbf z\big)$이다. 독립 자료의 로그 가능도는 $\sum_n\{\ln p_{\mathbf z}(\mathbf g(\mathbf x_n))+\ln\lvert\det\mathbf J(\mathbf x_n)\rvert\}$이다.`,
    body: R`
**적분으로.** 임의의 영역 $A\subset\mathbb R^D$에 대해 $\mathbf x\in A\iff\mathbf z\in\mathbf g(A)$이므로
$$\Pr(\mathbf x\in A)=\int_{\mathbf g(A)}p_{\mathbf z}(\mathbf z)\,d\mathbf z=\int_Ap_{\mathbf z}(\mathbf g(\mathbf x))\,\lvert\det\mathbf J(\mathbf x)\rvert\,d\mathbf x.$$
둘째 등호는 다변수 치환 적분 $\mathbf z=\mathbf g(\mathbf x)$, $d\mathbf z=\lvert\det\mathbf J\rvert\,d\mathbf x$입니다. 이것이 모든 $A$에서 성립하므로 적분 안의 함수가 $\mathbf x$의 밀도입니다.

**부피로.** 한 변이 $\epsilon$인 작은 정육면체를 $\mathbf x$에 놓으면, 선형 근사 $\mathbf g(\mathbf x+\boldsymbol\delta)\approx\mathbf g(\mathbf x)+\mathbf J\boldsymbol\delta$에 의해 $\epsilon\mathbf J$의 열벡터들이 만드는 평행육면체로 옮겨지고 그 부피는 $\lvert\det\mathbf J\rvert\epsilon^D$입니다. 두 영역의 확률이 같아야 하므로 $p_{\mathbf x}(\mathbf x)\epsilon^D=p_{\mathbf z}(\mathbf z)\lvert\det\mathbf J\rvert\epsilon^D$.

**역변환과의 관계.** $\mathbf g(\mathbf f(\mathbf z))=\mathbf z$를 미분하면 $\mathbf J(\mathbf x)\,\frac{\partial\mathbf f}{\partial\mathbf z}=\mathbf I$이므로 $\det\mathbf J=1/\det(\partial\mathbf f/\partial\mathbf z)$.

**로그 가능도.** 자료가 독립이면 $p(\mathcal D\mid\mathbf w)=\prod_np_{\mathbf x}(\mathbf x_n\mid\mathbf w)$이고 로그를 취하면
$$\ln p(\mathcal D\mid\mathbf w)=\sum_{n=1}^N\Big\{\ln p_{\mathbf z}(\mathbf g(\mathbf x_n,\mathbf w))+\ln\lvert\det\mathbf J(\mathbf x_n)\rvert\Big\}.$$
기저가 $\N(\mathbf 0,\mathbf I)$이면 $\ln p_{\mathbf z}(\mathbf z)=-\frac D2\ln(2\pi)-\frac12\lVert\mathbf z\rVert^2$.`,
    note: R`$\mathbf g$가 전단사라는 조건 때문에 $\mathbf z$와 $\mathbf x$의 차원이 같아야 합니다. 차원이 다르면 $\mathbf J$가 정사각 행렬이 아니라 행렬식이 정의되지 않습니다.` },

  { ch: 'ch18', id: 'm18-compose', title: '합성 흐름의 야코비안은 층별 야코비안의 곱', keys: ['합성 흐름의 야코비안'],
    tags: 'composition chain rule Jacobian determinant product sum log 합성 연쇄 법칙 야코비안 행렬식 곱 합',
    stmt: R`$\mathbf x=\mathbf f^A(\mathbf f^B(\mathbf f^C(\mathbf z)))$의 역변환은 $\mathbf z=\mathbf g^C(\mathbf g^B(\mathbf g^A(\mathbf x)))$이고, 그 야코비안은 $\mathbf J=\mathbf J^C\mathbf J^B\mathbf J^A$, $\ln\lvert\det\mathbf J\rvert=\sum_{L\in\{A,B,C\}}\ln\lvert\det\mathbf J^L\rvert$이다.`,
    body: R`
**역변환의 순서.** $\mathbf g^L=(\mathbf f^L)^{-1}$이면
$$\mathbf g^C\big(\mathbf g^B\big(\mathbf g^A(\mathbf f^A(\mathbf f^B(\mathbf f^C(\mathbf z))))\big)\big)=\mathbf g^C(\mathbf g^B(\mathbf f^B(\mathbf f^C(\mathbf z))))=\mathbf g^C(\mathbf f^C(\mathbf z))=\mathbf z.$$
마지막에 적용한 $\mathbf f^A$를 가장 먼저 되돌립니다.

**연쇄 법칙.** $\mathbf u=\mathbf g^A(\mathbf x)$, $\mathbf v=\mathbf g^B(\mathbf u)$, $\mathbf z=\mathbf g^C(\mathbf v)$로 두면
$$\frac{\partial z_i}{\partial x_j}=\sum_k\sum_l\frac{\partial z_i}{\partial v_k}\frac{\partial v_k}{\partial u_l}\frac{\partial u_l}{\partial x_j}=\sum_k\sum_lJ^C_{ik}J^B_{kl}J^A_{lj}=\big(\mathbf J^C\mathbf J^B\mathbf J^A\big)_{ij}.$$
슬라이드의 식 $\sum_k\sum_l\frac{\partial g_i^C}{\partial g_k^B}\frac{\partial g_k^B}{\partial g_l^A}\frac{\partial g_l^A}{\partial x_j}$이 바로 이것입니다.

**행렬식.** $\det(\mathbf P\mathbf Q)=\det\mathbf P\det\mathbf Q$를 두 번 쓰면 $\det\mathbf J=\det\mathbf J^C\det\mathbf J^B\det\mathbf J^A$. 절댓값의 로그를 취하면 곱이 합이 됩니다. 각 $\mathbf J^L$은 그 층의 입력(앞 층의 출력)에서 계산합니다.`,
    note: R`층이 $K$개로 늘어도 같은 논리로 $\ln\lvert\det\mathbf J\rvert=\sum_{k=1}^K\ln\lvert\det\mathbf J^{(k)}\rvert$입니다. 층마다 $O(D)$에 계산되면 전체도 $O(KD)$입니다.` },

  { ch: 'ch18', id: 'm18-linear', title: '선형 흐름은 가우시안을 벗어나지 못한다', keys: ['선형 흐름의 한계'],
    tags: 'linear flow affine Gaussian covariance composition 선형 흐름 아핀 가우시안 공분산 합성',
    stmt: R`아핀 변환의 합성은 아핀 변환이고, $\mathbf z\sim\N(\mathbf 0,\mathbf I)$, $\mathbf x=\mathbf A\mathbf z+\mathbf b$ ($\det\mathbf A\ne0$)이면 $\mathbf x\sim\N(\mathbf b,\mathbf A\mathbf A^T)$이다.`,
    body: R`
**합성.** $\mathbf A_2(\mathbf A_1\mathbf z+\mathbf b_1)+\mathbf b_2=(\mathbf A_2\mathbf A_1)\mathbf z+(\mathbf A_2\mathbf b_1+\mathbf b_2)$. 귀납적으로 몇 층을 쌓아도 하나의 아핀 변환 $\mathbf A\mathbf z+\mathbf b$입니다.

**밀도.** 역변환 $\mathbf g(\mathbf x)=\mathbf A^{-1}(\mathbf x-\mathbf b)$, 야코비안 $\mathbf J=\mathbf A^{-1}$, $\lvert\det\mathbf J\rvert=1/\lvert\det\mathbf A\rvert$. 변수변환 공식으로
$$p_{\mathbf x}(\mathbf x)=\frac{1}{(2\pi)^{D/2}\lvert\det\mathbf A\rvert}\exp\Big(-\tfrac12(\mathbf x-\mathbf b)^T\mathbf A^{-T}\mathbf A^{-1}(\mathbf x-\mathbf b)\Big).$$
$\boldsymbol\Sigma=\mathbf A\mathbf A^T$로 두면 $\boldsymbol\Sigma^{-1}=\mathbf A^{-T}\mathbf A^{-1}$이고 $\det\boldsymbol\Sigma=(\det\mathbf A)^2$이라 $\lvert\det\mathbf A\rvert=\lvert\boldsymbol\Sigma\rvert^{1/2}$. 따라서 $p_{\mathbf x}(\mathbf x)=\N(\mathbf x\mid\mathbf b,\boldsymbol\Sigma)$입니다.`,
    note: R`선형 흐름은 평균과 공분산만 바꿀 수 있습니다. 봉우리가 여럿인 분포, 휜 분포, 꼬리가 두꺼운 분포는 비선형 가역 변환이 있어야 만들 수 있고, 결합층·자기회귀층이 그 역할을 합니다.` },

  { ch: 'ch18', id: 'm18-coupling', title: '결합층의 역변환과 삼각 야코비안의 행렬식', keys: ['RealNVP 결합층', 'RealNVP의 야코비안 행렬식', '결합 흐름'],
    tags: 'coupling layer RealNVP inverse triangular Jacobian determinant 결합층 역변환 삼각 행렬 야코비안 행렬식',
    stmt: R`RealNVP 결합층 $\mathbf x_A=\mathbf z_A$, $\mathbf x_B=\exp(\mathbf s(\mathbf z_A))\odot\mathbf z_B+\mathbf b(\mathbf z_A)$는 어떤 $\mathbf s,\mathbf b$에 대해서도 가역이고, 역변환의 야코비안은 하삼각이며 $\ln\lvert\det\mathbf J\rvert=-\sum_is_i(\mathbf z_A)$이다. 일반 결합층 $\mathbf x_B=\mathbf h(\mathbf z_B,\mathbf g(\mathbf z_A))$에서는 $\det\mathbf J=\det\big(\partial\mathbf h^{-1}/\partial\mathbf x_B\big)$이다.`,
    body: R`
**(1) 역변환.** $\mathbf x$가 주어지면 $\mathbf z_A=\mathbf x_A$이고, 이로부터 $\mathbf s(\mathbf z_A)$, $\mathbf b(\mathbf z_A)$를 계산할 수 있습니다. 성분마다 $x_{B,i}=e^{s_i}z_{B,i}+b_i$이고 $e^{s_i}>0$이므로 $z_{B,i}=e^{-s_i}(x_{B,i}-b_i)$가 유일한 해입니다. 따라서 전단사이며, $\mathbf s,\mathbf b$를 뒤집을 일이 없으므로 그 신경망은 가역일 필요가 없습니다. 일반 결합층도 같은 논리로 $\mathbf z_B=\mathbf h^{-1}(\mathbf x_B,\mathbf g(\mathbf z_A))$입니다.

**(2) 보조정리: 하삼각 행렬의 행렬식은 대각 원소의 곱.** $n\times n$ 하삼각 $\mathbf L$ ($j>i$이면 $L_{ij}=0$)을 첫 행으로 여인수 전개하면 첫 행에서 0이 아닌 원소는 $L_{11}$뿐이라 $\det\mathbf L=L_{11}\det\mathbf L'$이고, $\mathbf L'$은 $(n-1)\times(n-1)$ 하삼각입니다. 귀납법으로 $\det\mathbf L=\prod_iL_{ii}$. 블록 꼴로는
$$\begin{bmatrix}\mathbf I&\mathbf 0\\\mathbf C&\mathbf B\end{bmatrix}=\begin{bmatrix}\mathbf I&\mathbf 0\\\mathbf C&\mathbf I\end{bmatrix}\begin{bmatrix}\mathbf I&\mathbf 0\\\mathbf 0&\mathbf B\end{bmatrix}$$
이고 첫 인수는 대각이 모두 1인 하삼각이라 행렬식이 1이므로, 전체 행렬식은 $\det\mathbf B$입니다.

**(3) 블록 계산.** $\partial\mathbf z_A/\partial\mathbf x_A=\mathbf I_d$, $\partial\mathbf z_A/\partial\mathbf x_B=\mathbf 0$. $z_{B,i}=e^{-s_i(\mathbf z_A)}(x_{B,i}-b_i(\mathbf z_A))$는 ($\mathbf z_A=\mathbf x_A$이므로) $\mathbf x_B$ 중 $x_{B,i}$에만 의존하므로 $\partial\mathbf z_B/\partial\mathbf x_B=\diag(e^{-s_1},\dots,e^{-s_{D-d}})$. 왼쪽 아래 $\partial\mathbf z_B/\partial\mathbf x_A$는 무엇이든 상관없습니다. 보조정리로
$$\det\mathbf J=1^d\cdot\prod_{i=1}^{D-d}e^{-s_i}=\exp\Big(-\sum_is_i\Big),\qquad \ln\lvert\det\mathbf J\rvert=-\sum_is_i(\mathbf z_A).$$
일반 결합층에서는 오른쪽 아래 블록이 $\mathbf B=\partial\mathbf h^{-1}/\partial\mathbf x_B$이므로 $\det\mathbf J=\det\mathbf B$이고, $\mathbf h$가 성분별이면 $\mathbf B$가 대각이라 다시 대각 원소의 곱입니다.`,
    note: R`행렬식이 $\mathbf s$의 합으로만 정해지므로 계산량은 $O(D)$이고, 신경망 $\mathbf s,\mathbf b$의 야코비안(왼쪽 아래 블록)은 한 번도 계산하지 않습니다.` },

  { ch: 'ch18', id: 'm18-ar', title: '자기회귀 흐름의 밀도는 연쇄 법칙의 조건부 곱과 같다', keys: ['자기회귀 흐름의 야코비안', 'MAF와 IAF'],
    tags: 'autoregressive flow MAF IAF triangular Jacobian chain rule 자기회귀 흐름 삼각 야코비안 연쇄 법칙',
    stmt: R`$x_i=z_i\sigma_i(\mathbf x_{1:i-1})+\mu_i(\mathbf x_{1:i-1})$ ($\sigma_i>0$), $\mathbf z\sim\N(\mathbf 0,\mathbf I)$이면 $\mathbf J=\partial\mathbf z/\partial\mathbf x$는 하삼각이고 $\ln\lvert\det\mathbf J\rvert=-\sum_i\ln\sigma_i$이며, $p(\mathbf x)=\prod_i\N(x_i\mid\mu_i,\sigma_i^2)$이다. 조건을 $\mathbf z_{1:i-1}$로 바꾼 IAF도 야코비안이 하삼각이다.`,
    body: R`
**야코비안.** 역변환 $z_i=(x_i-\mu_i(\mathbf x_{1:i-1}))/\sigma_i(\mathbf x_{1:i-1})$는 $x_1,\dots,x_i$에만 의존하므로 $j>i$이면 $\partial z_i/\partial x_j=0$, 곧 하삼각입니다. $\mu_i,\sigma_i$가 $x_i$에 의존하지 않으므로 대각 원소는 $\partial z_i/\partial x_i=1/\sigma_i$. 하삼각 행렬의 행렬식은 대각 원소의 곱이므로 $\ln\lvert\det\mathbf J\rvert=-\sum_i\ln\sigma_i$.

**밀도.** 변수변환 공식으로
$$p(\mathbf x)=\prod_{i=1}^D\N(z_i\mid0,1)\cdot\prod_{i=1}^D\frac1{\sigma_i}=\prod_{i=1}^D\frac1{\sigma_i\sqrt{2\pi}}\exp\Big(-\frac{(x_i-\mu_i)^2}{2\sigma_i^2}\Big)=\prod_{i=1}^D\N(x_i\mid\mu_i,\sigma_i^2).$$
이것은 연쇄 법칙 $p(\mathbf x)=\prod_ip(x_i\mid\mathbf x_{1:i-1})$에서 조건부 밀도를 $\N(x_i\mid\mu_i,\sigma_i^2)$로 둔 것과 정확히 같습니다.

**MAF와 IAF의 계산 방향.** MAF에서 $z_i$는 $\mathbf x$만으로 정해지므로 주어진 $\mathbf x$에서 모든 $z_i$를 동시에 구하지만, $x_i$를 만들려면 $\mathbf x_{1:i-1}$이 먼저 있어야 해 생성은 순차입니다. IAF $x_i=z_i\widetilde\sigma_i(\mathbf z_{1:i-1})+\widetilde\mu_i(\mathbf z_{1:i-1})$는 $\mathbf z$만으로 모든 $x_i$를 동시에 만들지만, $z_i=(x_i-\widetilde\mu_i)/\widetilde\sigma_i$에 $\mathbf z_{1:i-1}$이 필요해 밀도 평가는 순차입니다. IAF에서도 $z_1=(x_1-\widetilde\mu_1)/\widetilde\sigma_1$은 $x_1$만의 함수이고, 귀납적으로 $\mathbf z_{1:i-1}$이 $\mathbf x_{1:i-1}$만의 함수이므로 $z_i$는 $x_1,\dots,x_i$에만 의존합니다. 따라서 야코비안이 하삼각이고 대각 원소는 $1/\widetilde\sigma_i$입니다.`,
    note: R`결합층은 변수를 두 블록으로 나눈 자기회귀 흐름($\mathbf x_A$에 조건부인 $\mathbf x_B$)으로 볼 수 있습니다. 블록이 $D$개(변수 하나씩)가 되면 표현력이 커지는 대신, 한쪽 방향의 계산이 $D$번의 순차 계산이 됩니다.` },

  { ch: 'ch18', id: 'm18-adjoint', title: '잔차 신경망의 극한과 수반 방정식', keys: ['신경 ODE', '수반 방법'],
    tags: 'neural ODE ResNet Euler adjoint sensitivity backpropagation 신경 ODE 잔차 오일러 수반 역전파',
    stmt: R`잔차 블록 $\mathbf z^{(t+1)}=\mathbf z^{(t)}+\mathbf f(\mathbf z^{(t)},\mathbf w)$은 $d\mathbf z/dt=\mathbf f$의 보폭 1 오일러 걸음이다. $[0,T]$에서 이 ODE를 따르고 손실이 $L(\mathbf z(T))$이면 $\mathbf a(t)=dL/d\mathbf z(t)$는 $\frac{d\mathbf a}{dt}=-\mathbf a^T\nabla_{\mathbf z}\mathbf f$, $\mathbf a(T)=\partial L/\partial\mathbf z(T)$를 만족하고 $\nabla_{\mathbf w}L=\int_0^T\mathbf a^T\nabla_{\mathbf w}\mathbf f\,dt$이다.`,
    body: R`
**잔차 신경망과 오일러 방법.** ODE $d\mathbf z/dt=\mathbf f(\mathbf z,\mathbf w)$의 오일러 방법은 $\mathbf z_{k+1}=\mathbf z_k+h\,\mathbf f(\mathbf z_k,\mathbf w)$, $t_k=kh$입니다. $h=1$이면 잔차 블록과 똑같고, 블록 수 $K$를 늘리며 $h=T/K\to0$으로 보내면 해가 ODE의 해로 수렴합니다(오일러 방법의 수렴). 이 극한이 신경 ODE이고 출력은 $\mathbf z(T)=\mathbf z(0)+\int_0^T\mathbf f\,dt$입니다.

**수반 방정식(연속 연쇄 법칙).** $L$은 $\mathbf z(t+\varepsilon)$을 거쳐서만 $\mathbf z(t)$에 의존하므로 $\mathbf a(t)=\mathbf a(t+\varepsilon)\,\dfrac{\partial\mathbf z(t+\varepsilon)}{\partial\mathbf z(t)}$. 그런데 $\mathbf z(t+\varepsilon)=\mathbf z(t)+\varepsilon\mathbf f(\mathbf z(t))+O(\varepsilon^2)$이므로
$$\mathbf a(t)=\mathbf a(t+\varepsilon)\big(\mathbf I+\varepsilon\nabla_{\mathbf z}\mathbf f\big)+O(\varepsilon^2)\quad\Longrightarrow\quad\frac{\mathbf a(t+\varepsilon)-\mathbf a(t)}{\varepsilon}=-\mathbf a(t+\varepsilon)\nabla_{\mathbf z}\mathbf f+O(\varepsilon).$$
$\varepsilon\to0$이면 $d\mathbf a/dt=-\mathbf a^T\nabla_{\mathbf z}\mathbf f$. 끝 조건은 정의에서 $\mathbf a(T)=\partial L/\partial\mathbf z(T)$입니다. 이산 버전 $\mathbf a_k=\mathbf a_{k+1}(\mathbf I+h\nabla_{\mathbf z}\mathbf f(\mathbf z_k))$가 바로 잔차망의 역전파입니다.

**매개변수 기울기.** 오일러 망에서 $\mathbf w$는 모든 블록이 공유하므로, 전체 기울기는 블록마다 $\mathbf w$가 직접 기여하는 몫의 합입니다. 블록 $k$에서 $\mathbf z_{k+1}$이 $\mathbf w$에 직접 의존하는 몫은 $h\nabla_{\mathbf w}\mathbf f(\mathbf z_k)$이고 그 뒤로 $\mathbf a_{k+1}$을 곱해 $L$까지 전해지므로
$$\nabla_{\mathbf w}L=\sum_{k=0}^{K-1}\mathbf a_{k+1}\,h\,\nabla_{\mathbf w}\mathbf f(\mathbf z_k,\mathbf w)\ \xrightarrow{\ h\to0\ }\ \int_0^T\mathbf a(t)^T\nabla_{\mathbf w}\mathbf f(\mathbf z(t),\mathbf w)\,dt.$$
리만 합이 $0\to T$ 방향의 적분이 되므로 부호는 $+$이고, 적분 구간을 $T\to0$으로 쓰면 $-\int_T^0$입니다(슬라이드의 마이너스 부호).

**검산.** $f=wz$, $L=z(T)$이면 $a(t)=e^{w(T-t)}$, $\partial f/\partial w=z(0)e^{wt}$이고 $\int_0^Ta\,\partial f/\partial w\,dt=Tz(0)e^{wT}=\frac{d}{dw}\big(z(0)e^{wT}\big)$로 맞습니다.`,
    note: R`역방향 적분은 확장 상태 $(\mathbf z,\mathbf a,\mathbf G)$에 대해 $d\mathbf G/dt=-\mathbf a^T\nabla_{\mathbf w}\mathbf f$, $\mathbf G(T)=\mathbf 0$으로 두면 $\mathbf G(0)=\nabla_{\mathbf w}L$을 줍니다. 중간 상태를 저장하지 않으므로 메모리가 깊이와 무관합니다.` },

  { ch: 'ch18', id: 'm18-inst', title: '순간 변수변환 공식', keys: ['순간 변수변환 공식'],
    tags: 'instantaneous change of variables trace divergence continuous normalizing flow Jacobi formula 순간 변수변환 대각합 발산 연속 정규화 흐름',
    stmt: R`$d\mathbf z/dt=\mathbf f(\mathbf z(t),t)$의 궤적을 따라 $\dfrac{d\ln p(\mathbf z(t))}{dt}=-\operatorname{Tr}\Big(\dfrac{\partial\mathbf f}{\partial\mathbf z(t)}\Big)$이고, 따라서 $\ln p(\mathbf z(T))=\ln p(\mathbf z(0))-\int_0^T\operatorname{Tr}(\partial\mathbf f/\partial\mathbf z)\,dt$이다.`,
    body: R`
**방법 1: 짧은 시간의 이산 흐름.** $\mathbf z(t+\varepsilon)=\mathbf z(t)+\varepsilon\mathbf f(\mathbf z(t),t)+O(\varepsilon^2)$의 야코비안은 $\mathbf I+\varepsilon\mathbf A+O(\varepsilon^2)$, $\mathbf A=\partial\mathbf f/\partial\mathbf z$이고 작은 $\varepsilon$에서 가역입니다. 생성 방향의 변수변환 공식으로
$$\ln p(\mathbf z(t+\varepsilon))=\ln p(\mathbf z(t))-\ln\lvert\det(\mathbf I+\varepsilon\mathbf A)\rvert+O(\varepsilon^2).$$
라이프니츠 공식 $\det\mathbf M=\sum_\sigma\operatorname{sgn}\sigma\prod_iM_{i\sigma(i)}$에서 항등 순열이 아닌 항은 비대각 원소($O(\varepsilon)$)를 적어도 두 개 곱하므로 $O(\varepsilon^2)$이고, 항등 순열의 항은 $\prod_i(1+\varepsilon A_{ii})=1+\varepsilon\operatorname{Tr}\mathbf A+O(\varepsilon^2)$. 따라서 $\ln\det(\mathbf I+\varepsilon\mathbf A)=\varepsilon\operatorname{Tr}\mathbf A+O(\varepsilon^2)$이고, $\varepsilon$로 나눠 극한을 취하면 결론을 얻습니다.

**방법 2: 야코비 공식.** 흐름 사상의 야코비안 $\mathbf M(t)=\partial\mathbf z(t)/\partial\mathbf z(0)$은 $\frac{d\mathbf M}{dt}=\mathbf A\mathbf M$, $\mathbf M(0)=\mathbf I$를 만족합니다(ODE를 $\mathbf z(0)$로 미분). 야코비 공식 $\frac{d}{dt}\det\mathbf M=\det\mathbf M\operatorname{Tr}\big(\mathbf M^{-1}\frac{d\mathbf M}{dt}\big)$에 넣으면 $\frac{d}{dt}\ln\det\mathbf M=\operatorname{Tr}\mathbf A$이고 $\det\mathbf M(t)=\exp\int_0^t\operatorname{Tr}\mathbf A\,ds>0$입니다. 변수변환 공식 $\ln p(\mathbf z(t))=\ln p(\mathbf z(0))-\ln\det\mathbf M(t)$를 미분하면 같은 결론이 나옵니다. 행렬식이 0이 되지 않으므로 흐름 사상은 언제나 가역입니다.`,
    note: R`편미분방정식으로 보면 밀도는 연속 방정식 $\partial_tp=-\nabla\cdot(p\mathbf f)$를 따르고, 궤적을 따라가는 전미분 $\frac{dp}{dt}=\partial_tp+\mathbf f\cdot\nabla p=-p\,\nabla\cdot\mathbf f$를 $p$로 나누면 같은 식입니다. 확산항이 없는 Fokker–Planck 방정식에 해당합니다[[@dnn:ch24|Fokker–Planck 방정식에서 확산항을 뺀 것이 연속 방정식입니다.]].` },
  );
})();
