/* 19 오토인코더와 변분 오토인코더 — Bishop 19.1–19.2, 강의 Ch19 슬라이드 1–21 (2026-12-07 추가) */
window.EM = window.EM || { chapters: [], exams: [] };
EM.proofs = EM.proofs || [];
(function () {
  const R = String.raw;
  EM.chapters.push({
    n: 19, part: 'G', title: '오토인코더와 변분 오토인코더', en: 'Autoencoders & Variational Autoencoders', ref: 'Bishop §19.1–19.2', plot: 'm19plot',
    fig: R`2차원 잠재 공간: 표준 정규 사전분포의 등고선(원) 위에 겹쳐 놓인 인코더 사후분포 $q(\mathbf z\mid\mathbf x)$의 타원들과, 그 중심을 잇는 보간 경로`,
    tagline: R`입력을 좁은 통로로 압축했다가 되살리는 망은 자료의 구조를 배웁니다. 코드를 점이 아니라 분포로 바꾸면, 그 망은 새 자료를 만들어 내는 생성 모델이 됩니다.`,
    summary: R`오토인코더는 입력 자신을 목표 출력으로 삼아 재구성 오차 $E(\mathbf w)=\frac12\sum_n\lVert\mathbf y(\mathbf x_n,\mathbf w)-\mathbf x_n\rVert^2$를 줄이는 망입니다. 19.1절의 **결정론적 오토인코더**에서는 선형 오토인코더가 PCA와 같은 주부분공간을 배울 뿐이라는 사실에서 출발해, 비선형 층으로 휘어진 곡면을 배우는 깊은 오토인코더, 은닉 활성화에 $L_1$ 벌점을 주는 희소 오토인코더, 잡음을 걷어 내며 점수 $\nabla\ln p$를 배우는 디노이징 오토인코더(확산 모델의 전신), 패치의 75%를 가리고 맞히는 마스크 오토인코더를 봅니다. 19.2절에서는 코드가 한 점이라 잠재 공간에 빈 곳이 생기는 한계를 넘어, 인코더가 가우시안 분포를 내는 **변분 오토인코더**(VAE)를 만듭니다. 계산할 수 없는 가능도 $\int p(\mathbf x\mid\mathbf z,\mathbf w)p(\mathbf z)\,d\mathbf z$ 대신 증거 하한 $\mathcal L=\E_q[\ln p(\mathbf x\mid\mathbf z,\mathbf w)]-D_{\mathrm{KL}}(q\Vert p(\mathbf z))$를 최대화하고, 인코더 하나로 모든 표본의 사후분포를 근사하며(분할 상환 추론), $\mathbf z=\boldsymbol\sigma\odot\boldsymbol\epsilon+\boldsymbol\mu$로 표본 추출을 미분 가능하게 바꿉니다(재매개변수화). 끝으로 가우시안 KL의 닫힌 형태로 손실을 계산하고, 사전분포에서 뽑은 $\mathbf z$를 디코딩해 새 자료를 만듭니다.`,
    goals: [
      R`오토인코더의 구조(인코더·병목·디코더)와 재구성 오차를 쓰고, 선형 오토인코더가 PCA와 같은 주부분공간을 배우며 최소 오차가 $\frac N2\sum_{i>M}\lambda_i$임을 계산할 수 있다`,
      R`깊은 오토인코더를 두 사상 $\mathbf F_1,\mathbf F_2$로 보고, 디코더 출력이 이루는 곡면 $\mathcal S$로 비선형 차원 축소를 설명할 수 있다`,
      R`희소 오토인코더의 활성화 $L_1$ 벌점이 가중치 규제와 어떻게 다른지, 연성 임계값으로 활성화가 정확히 0이 되는 이유를 설명할 수 있다`,
      R`디노이징 오토인코더의 오차와 두 잡음 모형을 쓰고, 최적 디노이저가 $\widetilde{\mathbf x}+\sigma^2\nabla\ln p_\sigma(\widetilde{\mathbf x})$임을 유도해 점수 매칭·확산 모델과 연결할 수 있다`,
      R`마스크 오토인코더의 인코더·디코더 역할, 높은 가리기 비율의 이유, 가린 패치에서만 계산하는 손실과 계산 절감을 설명할 수 있다`,
      R`결정론적 오토인코더가 생성 모델이 못 되는 이유와 $p(\mathbf x\mid\mathbf w)=\int p(\mathbf x\mid\mathbf z,\mathbf w)p(\mathbf z)\,d\mathbf z$가 계산 불가능한 이유를 말할 수 있다`,
      R`ELBO 분해 $\ln p=\mathcal L+D_{\mathrm{KL}}(q\Vert p(\mathbf z\mid\mathbf x))$와 재구성−KL 형태를 유도하고, 작은 이산 예에서 수치로 확인할 수 있다`,
      R`분할 상환 추론과 교재 그림 19.8의 교대 최적화를 설명하고, EM 알고리즘과의 차이를 말할 수 있다`,
      R`재매개변수화 기울기가 불편 추정량임을 보이고, 가우시안 KL $\frac12\sum_j(\mu_j^2+\sigma_j^2-\ln\sigma_j^2-1)$로 VAE 손실을 계산할 수 있다`,
    ],
    secTitles: { '19.1': '선형 AE·PCA', '19.1b': '깊은 AE', '19.1c': '희소 AE', '19.1d': '디노이징 AE·점수', '19.1e': '마스크 AE', '19.2': 'AE에서 VAE로', '19.2b': 'ELBO', '19.2c': '분할 상환 추론', '19.2d': '재매개변수화', '19.2e': '가우시안 KL·학습' },
    sections: [
      { k: '19.1', label: '19.1–19.1.1', src: '슬라이드 2–4', title: '오토인코더와 선형 오토인코더: PCA와의 관계', body: R`
:::idea 쉽게 말하면
입력을 그대로 출력으로 베끼는 일은 쉬워 보입니다. 그런데 가운데에 아주 좁은 통로를 두면 이야기가 달라집니다. 784개의 화소를 32개의 숫자만으로 넘겨야 한다면, 망은 무엇이 중요하고 무엇을 버려도 되는지 스스로 알아내야 합니다. 그 32개의 숫자가 자료를 압축한 **표현**입니다.
:::

**오토인코더란.** 오토인코더(autoencoder)는 입력을 출력에서 다시 만들어 내도록(재구성, reconstruction) 학습하는 신경망입니다. 목표 출력이 입력 자신이므로 레이블이 필요 없습니다. 입력을 표현으로 바꾸는 앞부분을 **인코더**(encoder), 표현에서 입력을 되살리는 뒷부분을 **디코더**(decoder)라 합니다[[ch07:6.3b|6장에서 표현 학습의 예로 처음 본 구조입니다.]]. 이 장은 두 갈래입니다. 19.1절의 **결정론적 오토인코더**는 입력 하나를 표현 하나로 보내 차원 축소와 특징 학습에 쓰고, 19.2절의 **변분 오토인코더**는 표현을 확률분포로 바꿔 새 자료를 만드는 생성 모델이 됩니다.

**선형 오토인코더.** 입력 유닛 $D$개, 출력 유닛 $D$개, 그 사이에 은닉 유닛 $M$개짜리 **병목**(bottleneck) 층 하나를 둡니다. $M<D$이므로 망은 입력을 그대로 통과시킬 수 없고 압축된 표현(compressed representation)을 배워야 합니다. 학습은 출력이 입력과 같아지도록 제곱합 오차를 줄이는 것입니다.

:::fig m19LinAE
:::

:::key 오토인코더의 재구성 오차
$$E(\mathbf w)=\frac12\sum_{n=1}^N\big\lVert\mathbf y(\mathbf x_n,\mathbf w)-\mathbf x_n\big\rVert^2$$
$\mathbf y(\mathbf x_n,\mathbf w)$: 망의 출력($D$차원), 목표 출력은 입력 $\mathbf x_n$ 자신. 병목 층의 유닛 수 $M<D$.
:::

은닉층과 출력층이 모두 선형이면(편향 포함) 망 전체는 $\mathbf y=\mathbf W^{(2)}(\mathbf W^{(1)}\mathbf x+\mathbf b^{(1)})+\mathbf b^{(2)}$입니다. $\mathbf W^{(1)}\in\mathbb R^{M\times D}$, $\mathbf W^{(2)}\in\mathbb R^{D\times M}$이므로 곱 $\mathbf A=\mathbf W^{(2)}\mathbf W^{(1)}$의 계수(rank)는 $M$ 이하입니다. 병목이 없으면($M\ge D$) $\mathbf A=\mathbf I$인 항등 사상이 오차 0을 내므로 망은 아무 구조도 배우지 않습니다.

**PCA와의 관계.** 이 망이 배우는 것은 새로운 것이 아닙니다. 제곱 재구성 오차로 학습한 얕은(은닉층 하나) 오토인코더는 **주성분 분석**(PCA, principal component analysis)과 같은 **주부분공간**(principal subspace)을 배웁니다.

:::key 선형 오토인코더와 PCA
자료의 평균을 $\bar{\mathbf x}$, 공분산 $\mathbf S=\frac1N\sum_n(\mathbf x_n-\bar{\mathbf x})(\mathbf x_n-\bar{\mathbf x})^T$의 고윳값을 $\lambda_1\ge\dots\ge\lambda_D$, 단위 고유벡터를 $\mathbf u_1,\dots,\mathbf u_D$, $\mathbf U_M=[\mathbf u_1\cdots\mathbf u_M]$이라 하면 $E$를 최소로 하는 재구성과 최소 오차는
$$\mathbf y(\mathbf x)=\bar{\mathbf x}+\mathbf U_M\mathbf U_M^T(\mathbf x-\bar{\mathbf x}),\qquad E_{\min}=\frac N2\sum_{i=M+1}^D\lambda_i$$
곧 주부분공간 위로의 직교 사영이다. 그러나 $\mathbf W^{(1)}\to\mathbf C\mathbf W^{(1)}$, $\mathbf W^{(2)}\to\mathbf W^{(2)}\mathbf C^{-1}$ ($\mathbf C$: 임의의 가역 $M\times M$ 행렬)로 바꿔도 출력이 같으므로, 은닉 유닛은 그 부분공간을 펼칠 뿐 서로 직교하거나 분산 순으로 정렬되지 않는다.
:::

이유는 두 단계입니다. 재구성이 놓이는 $M$차원 부분공간을 정하면, 각 점에서 그 부분공간까지 가장 가까운 점은 직교 사영이고 이때 남는 오차는 부분공간 밖의 분산입니다. 따라서 분산이 가장 큰 $M$개 방향을 고르는 것이 최적입니다. 교재는 은닉 유닛에 비선형 활성화를 넣은 2층 망이라도 최소 오차 해는 여전히 이 사영임을 덧붙입니다(Bourlard와 Kamp, 1988).

:::fig m19PCA
:::

**그렇다면 왜 PCA를 쓰나.** 같은 부분공간을 배우므로, 차원 축소만이 목적이라면 2층 오토인코더는 표준 PCA보다 **특별히 나은 점이 없습니다**. 이때는 특잇값 분해(SVD)로 구하는 PCA가 낫습니다.
- **보장된 해**: SVD는 최적해를 정확히 줍니다. 오토인코더는 비볼록 목적함수를 경사하강법으로 풀어 수렴과 초기값에 기댑니다.
- **정렬된 고윳값**: 각 주성분이 설명하는 분산 $\lambda_i$를 큰 순서로 주므로 $M$을 고르기 쉽습니다.
- **정규직교 방향**: 주성분 방향들이 서로 직교하는 단위벡터입니다. 오토인코더의 은닉 유닛은 위의 $\mathbf C$만큼 임의로 섞여 있습니다.

:::ex 예제 1 — 네 점의 선형 오토인코더
2차원 자료 $(2,1)$, $(1,2)$, $(-2,-1)$, $(-1,-2)$를 은닉 유닛 $M=1$개의 선형 오토인코더로 학습했다. 최적 재구성과 최소 오차 $E_{\min}$을 구하세요.
---
평균이 $\mathbf 0$이므로 $\mathbf S=\frac14\sum_n\mathbf x_n\mathbf x_n^T=\frac14\begin{pmatrix}10&8\\8&10\end{pmatrix}=\begin{pmatrix}2.5&2\\2&2.5\end{pmatrix}$.
고윳값은 $2.5\pm2$, 곧 $\lambda_1=4.5$ (고유벡터 $\mathbf u_1=(1,1)/\sqrt2$), $\lambda_2=0.5$ ($\mathbf u_2=(1,-1)/\sqrt2$).
최적 재구성은 $\mathbf u_1$ 방향 사영입니다. $(2,1)$이면 $\mathbf u_1^T\mathbf x=3/\sqrt2$이므로 $\mathbf y=\frac3{\sqrt2}\mathbf u_1=(1.5,\ 1.5)$, 오차 벡터 $(0.5,\,-0.5)$, 제곱 길이 $0.5$. 네 점 모두 같으므로
$$E_{\min}=\tfrac12(4\times0.5)=1=\tfrac N2\lambda_2=\tfrac42\times0.5.$$
은닉 유닛 값 $z=c\cdot3/\sqrt2$ ($c\ne0$ 임의)에 디코더 가중치 $\mathbf u_1/c$를 쓰면 같은 출력이 나옵니다. $(2,1)$과 $(1,2)$는 같은 코드로 압축되어 더는 구별되지 않습니다. 버린 $\mathbf u_2$ 방향의 정보입니다.
:::

:::warn 은닉 유닛은 주성분 그 자체가 아니다
오토인코더가 찾는 것은 주부분공간까지입니다. 은닉 유닛 하나하나가 $\mathbf u_1,\mathbf u_2,\dots$에 대응하지도, 분산 순으로 놓이지도 않습니다. 또 편향을 빼면 공분산이 아니라 중심화하지 않은 2차 모멘트 $\frac1N\sum_n\mathbf x_n\mathbf x_n^T$의 고유벡터로 사영하게 되어 PCA와 어긋나므로, 편향을 두거나 자료를 먼저 중심화해야 합니다.
:::
` },
      { k: '19.1b', label: '19.1.2', src: '슬라이드 5–6', title: '깊은 오토인코더와 비선형 차원 축소', body: R`
:::idea 쉽게 말하면
선형 오토인코더는 자료를 평평한 판 위로만 눌러 담을 수 있습니다. 자료가 휘어진 곡면 위에 놓여 있다면 평면으로는 잘 맞지 않습니다. 비선형 층을 쌓은 깊은 오토인코더는 그 판을 구부려 곡면에 맞춥니다.
:::

**구조.** 선형 오토인코더와 달리 깊은 오토인코더(deep autoencoder)는 비선형 층을 여러 개 두어 자료의 **비선형** 저차원 표현을 배웁니다. 전형적으로 다음 셋으로 이뤄집니다.
- **인코더**: 입력을 저차원 잠재 공간(latent space)으로 보낸다.
- **디코더**: 잠재 표현에서 원래 입력을 재구성한다.
- **병목 층**: 유닛 $M<D$개로 압축된 표현을 준다.

:::fig m19Deep
:::

병목 앞과 뒤에 비선형 은닉층이 있어야 합니다. 병목 바로 양옆이 입력·출력층이면 앞 절의 결과대로 은닉 유닛이 비선형이어도 선형 사영에 머뭅니다.

:::key 깊은 오토인코더
$$\mathbf z=\mathbf F_1(\mathbf x),\qquad \mathbf y=\mathbf F_2(\mathbf z)=\mathbf F_2\big(\mathbf F_1(\mathbf x)\big),\qquad E(\mathbf w)=\frac12\sum_{n=1}^N\big\lVert\mathbf F_2(\mathbf F_1(\mathbf x_n))-\mathbf x_n\big\rVert^2$$
인코더 $\mathbf F_1:\mathbb R^D\to\mathbb R^M$, 디코더 $\mathbf F_2:\mathbb R^M\to\mathbb R^D$. 둘 다 비선형 활성화를 가진 신경망이다.
:::

**두 사상으로 보기.** 인코더에 비선형 활성화가 있으므로 잠재 공간으로의 사상은 선형 사영에 갇히지 않고 매우 비선형일 수 있습니다. 디코더도 저차원 표현에서 원래 공간으로 가는 비선형 사상을 배웁니다. 디코더가 내놓을 수 있는 출력 전체 $\mathcal S=\{\mathbf F_2(\mathbf z)\}$는 $D$차원 공간 안의 $M$차원 곡면입니다. $\mathbf F_2$가 비선형이므로 이 곡면은 **평면이 아니어도 됩니다**(선형 오토인코더라면 평면). 재구성은 $\mathbf x$를 $\mathcal S$ 위의 한 점 $\mathbf y$로 보내는 일이고, 재구성 오차는 $\mathbf x$에서 그 점까지의 거리입니다.

:::fig m19Manifold
:::

:::ex 예제 2 — 원 위의 자료
반지름 1인 원 위에 고르게 퍼진 자료 $\mathbf x=(\cos\theta,\sin\theta)$를 $M=1$로 압축한다. (1) 선형 오토인코더의 점당 평균 제곱 오차는? (2) 비선형 오토인코더로는?
---
(1) $\E[\cos^2\theta]=\E[\sin^2\theta]=\tfrac12$, $\E[\cos\theta\sin\theta]=0$이므로 $\mathbf S=\tfrac12\mathbf I$, $\lambda_1=\lambda_2=\tfrac12$. 어느 직선에 사영해도 남는 분산은 $\lambda_2=\tfrac12$로, 전체 분산 $1$의 절반을 잃습니다.
(2) 인코더 $z=\theta$ (각도), 디코더 $\mathbf F_2(z)=(\cos z,\sin z)$이면 오차가 0입니다. 자료가 사실 1차원(원)이기 때문입니다. 다만 각도는 $\theta=\pm\pi$에서 끊어지므로 연속인 인코더로 원 전체에서 정확히 0을 낼 수는 없고, 한 곳을 잘라 내야 합니다. 그 근처만 빼면 오차를 얼마든지 작게 할 수 있습니다.
:::

:::warn 깊다고 늘 낫지는 않다
비선형 오토인코더의 목적함수는 비볼록이라 국소 최솟값에 빠질 수 있고, 표현력이 너무 크면 표본을 외웁니다(극단적으로는 $M=1$로도 표본마다 번호를 매겨 외울 수 있음). 또 잠재 공간의 어느 점이 의미 있는 자료로 디코딩되는지는 보장되지 않으므로, 이 망을 그대로 생성 모델로 쓸 수는 없습니다(19.2절).
:::
` },
      { k: '19.1c', label: '19.1.3', src: '슬라이드 7', title: '희소 오토인코더', body: R`
:::idea 쉽게 말하면
병목은 통로의 **폭**을 줄이는 방법입니다. 다른 방법도 있습니다. 통로는 넓게 두되, 입력마다 **몇 개의 문만** 열리게 하는 것입니다. 입력마다 켜지는 유닛이 소수라면, 그 소수의 조합이 입력의 특징을 압축해 담습니다.
:::

**희소 표현.** 희소 오토인코더(sparse autoencoder)는 은닉 유닛 수를 줄여 병목을 만드는 대신 **희소한 잠재 표현**(sparse latent representation)을 배우도록 유도합니다. 어떤 입력에 대해서든 은닉 유닛 중 작은 일부만 활성화되게 하는 것입니다. 그래서 은닉 유닛 수 $K$는 입력 차원보다 커도 됩니다. 흔한 방법은 은닉층 활성화에 $L_1$ 규제항을 더하는 것입니다.

:::key 희소 오토인코더
$$\widetilde E(\mathbf w)=E(\mathbf w)+\lambda\sum_{k=1}^K\lvert z_k\rvert$$
$E(\mathbf w)$: 재구성 오차, $z_k$: $k$번째 은닉 유닛의 활성화(입력마다 계산되며, 벌점도 표본마다 더한다), $\lambda>0$: 희소성의 세기. 규제가 **가중치가 아니라 활성화**에 걸린다.
:::

**가중치 규제와의 차이.** 보통의 규제(가중치 감쇠, 라쏘)는 망의 **가중치**에 벌점을 줍니다[[ch11:9.2b|라쏘($L_1$)가 가중치를 희소하게 만드는 이유.]]. 희소 오토인코더의 벌점은 **은닉층의 활성화**, 곧 입력마다 달라지는 표현에 직접 걸립니다. 가중치는 조밀해도 되지만, 입력 하나를 나타낼 때 쓰는 유닛은 적어야 합니다.

**왜 $L_1$이 0을 만드나.** 활성화 하나 $z$를 목표값 $a$에 맞추면서 벌점을 주는 가장 단순한 문제 $\min_z\frac12(z-a)^2+\lambda\lvert z\rvert$의 해는 **연성 임계값**(soft thresholding)입니다.
$$z^\star=\operatorname{sign}(a)\max(\lvert a\rvert-\lambda,\ 0)$$
$\lvert a\rvert\le\lambda$이면 정확히 0이 됩니다. $L_1$ 벌점의 기울기는 $z$가 아무리 작아도 크기 $\lambda$로 일정해서, 작은 활성화를 끝까지 0으로 밀어붙이기 때문입니다. 반면 $L_2$ 벌점 $\frac\lambda2z^2$의 해는 $z^\star=a/(1+\lambda)$라 줄어들 뿐 0이 되지 않습니다.

:::fig m19Shrink
:::

:::ex 예제 3 — 연성 임계값
은닉 유닛 다섯 개가 벌점 없이는 $a=(2.0,\ 0.3,\ -0.8,\ 0.1,\ -1.5)$를 내려 한다. 성분마다 $\lambda=0.5$의 $L_1$ 벌점과 $L_2$ 벌점 $\frac\lambda2z^2$ 아래 해를 비교하세요.
---
$L_1$: 각 성분의 크기를 $0.5$씩 깎고, 깎다가 0을 지나면 0으로 둡니다.
$$z^\star=(1.5,\ 0,\ -0.3,\ 0,\ -1.0)$$
다섯 유닛 중 셋만 켜집니다.
$L_2$: $z^\star=a/1.5=(1.333,\ 0.2,\ -0.533,\ 0.067,\ -1.0)$로 모두 0이 아닙니다.
작은 성분($0.3$, $0.1$)은 $L_1$에서 완전히 꺼지고, $L_2$에서는 작게 남습니다.
:::

$L_1$ 벌점은 대부분의 활성화를 0으로 만들어 더 희소하고 간결한 잠재 표현을 줍니다. ReLU 은닉 유닛이면 $z_k\ge0$이라 $\lvert z_k\rvert=z_k$이고, 벌점은 사전 활성화를 음수 쪽으로 밀어 출력을 정확히 0으로 만듭니다.

:::warn 크기를 옮겨 벌점을 피하는 해
디코더의 첫 층은 $\mathbf z$에 대해 선형이므로, 활성화를 $\mathbf z/c$로 줄이고 그 층의 가중치를 $c$배 키워도 출력은 같은데 벌점은 $1/c$배가 됩니다. $c\to\infty$로 보내면 벌점이 사라져 희소성이 생기지 않습니다. 그래서 실제로는 디코더 가중치에도 가중치 감쇠를 주거나 그 열의 노름을 고정합니다.
:::
` },
      { k: '19.1d', label: '19.1.4', src: '슬라이드 8–9', title: '디노이징 오토인코더와 점수 매칭', body: R`
:::idea 쉽게 말하면
긁힌 사진을 복원하려면 사진이 원래 어떻게 생겼는지 알아야 합니다. 잡음 섞인 입력을 받아 깨끗한 원본을 내도록 학습시키면, 망은 입력을 베끼는 대신 자료가 원래 놓여 있는 모양(매니폴드)을 배웁니다. 그리고 "어느 쪽으로 되돌려야 하는가"를 아는 것은 곧 "어느 쪽이 확률이 높은가"를 아는 것입니다.
:::

**디노이징 오토인코더.** 디노이징 오토인코더(denoising autoencoder, DAE)는 일부러 오염시킨 입력 $\widetilde{\mathbf x}_n$을 넣고 출력을 **깨끗한 원본** $\mathbf x_n$과 비교합니다. 이렇게 잡음에 견고한(robust) 특징 표현을 배웁니다.

:::key 디노이징 오토인코더
$$E(\mathbf w)=\sum_{n=1}^N\big\lVert\mathbf y(\widetilde{\mathbf x}_n,\mathbf w)-\mathbf x_n\big\rVert^2$$
$\widetilde{\mathbf x}_n$: 오염된 입력, 목표는 오염 전 $\mathbf x_n$. 잡음 모형은 **마스킹 잡음**(입력 특징 중 비율 $\nu$를 무작위로 골라 0으로) 또는 **가우시안 잡음**($\widetilde{\mathbf x}=\mathbf x+\sigma\boldsymbol\epsilon$, $\boldsymbol\epsilon\sim\N(\mathbf 0,\mathbf I)$, 모든 특징에 독립으로).
:::

:::fig m19Noise
:::

**항등 사상이 막힌다.** 보통의 오토인코더와 달리, 입력에 잡음이 있으므로 항등 사상을 배워서는 오차를 줄일 수 없습니다. 가우시안 잡음이면 항등 사상의 오차가 표본당 $\E\lVert\widetilde{\mathbf x}-\mathbf x\rVert^2=D\sigma^2>0$입니다. 잡음을 지우려면 개별 표본을 외우는 것이 아니라 자료의 내재적 구조를 잡아야 합니다. 예를 들어 영상에서는 이웃 화소끼리 상관이 높다는 것을 배워, 망가진 화소를 주변으로부터 되살립니다.

**점수와의 연결.** 확률밀도의 로그의 기울기를 **점수**(score)라 하고, 점수를 추정하는 일을 점수 매칭(score matching)이라 합니다.

:::key 점수 함수
$$\mathbf s(\mathbf x)=\nabla_{\mathbf x}\ln p(\mathbf x)$$
밀도가 가장 빨리 커지는 방향을 가리키는 벡터장. 정규화 상수와 무관하다($\ln(Cp)$와 $\ln p$의 기울기는 같다).
:::

디노이징은 잡음 섞인 표본을 자료 매니폴드, 곧 자료 밀도가 높은 영역 쪽으로 되돌리는 벡터장을 배웁니다. 이 되돌리는 방향이 점수 함수를 근사합니다. 가우시안 잡음에서는 이 관계가 정확한 식이 됩니다.

:::fig m19Score
:::

:::key 디노이징과 점수
가우시안 잡음 $\widetilde{\mathbf x}=\mathbf x+\sigma\boldsymbol\epsilon$에 대해 제곱 오차를 최소로 하는 디노이저는
$$\mathbf y^\star(\widetilde{\mathbf x})=\E[\mathbf x\mid\widetilde{\mathbf x}]=\widetilde{\mathbf x}+\sigma^2\nabla_{\widetilde{\mathbf x}}\ln p_\sigma(\widetilde{\mathbf x})$$
이다. $p_\sigma(\widetilde{\mathbf x})=\int\N(\widetilde{\mathbf x}\mid\mathbf x,\sigma^2\mathbf I)\,p(\mathbf x)\,d\mathbf x$는 잡음 섞인 자료의 밀도. 곧 $\big(\mathbf y^\star(\widetilde{\mathbf x})-\widetilde{\mathbf x}\big)/\sigma^2$가 $p_\sigma$의 점수다.
:::

이 식을 트위디 공식(Tweedie's formula)이라 하며, 유도는 증명에 있습니다. 이렇게 디노이징 오토인코더는 점수 기반 생성 모델과 이론적으로 이어집니다. 확산 모델은 이 디노이징을 여러 잡음 수준에서 **반복**해 고품질 생성 모델을 만들므로, 디노이징 오토인코더는 확산 모델의 중요한 전신입니다[[ch20|확산 모델 단원.]][[@dnn:ch25|심층 신경망 과목의 점수 기반 확산 모델.]].

:::ex 예제 4 — 1차원 가우시안 자료의 최적 디노이저
자료가 $x\sim\N(0,1)$, 잡음이 $\sigma^2=0.25$이다. 최적 디노이저 $y^\star(\tilde x)$를 구하고 $\tilde x=2$에서 점수와 출력을 계산하세요.
---
$\tilde x=x+\sigma\epsilon$은 독립 가우시안의 합이므로 $p_\sigma=\N(0,\ 1.25)$, 점수는 $\frac{d}{d\tilde x}\ln p_\sigma(\tilde x)=-\tilde x/1.25$.
트위디 공식: $y^\star=\tilde x+0.25\cdot(-\tilde x/1.25)=\tilde x(1-0.2)=0.8\,\tilde x$.
직접 확인: $(x,\tilde x)$는 결합 가우시안이고 $\operatorname{cov}(x,\tilde x)=1$, $\operatorname{var}(\tilde x)=1.25$이므로 $\E[x\mid\tilde x]=\tilde x/1.25=0.8\,\tilde x$. 같습니다.
$\tilde x=2$이면 점수 $-1.6$, 출력 $y^\star=1.6$. 밀도가 높은 원점 쪽으로 $0.4$만큼 당겨집니다.
:::

:::warn 원래 밀도가 아니라 잡음 섞인 밀도의 점수
디노이징 오토인코더가 근사하는 것은 $\nabla\ln p_\sigma$, 곧 잡음으로 흐려진 밀도의 점수입니다. $\sigma$가 작으면 $p_\sigma\approx p$이지만 매니폴드에서 먼 곳의 정보가 거의 없고, $\sigma$가 크면 멀리서도 방향을 알려 주지만 많이 흐려진 밀도의 점수입니다. 확산 모델이 여러 잡음 수준을 함께 쓰는 이유입니다.
:::

**의료 영상에서.** 저선량 CT·PET 영상의 잡음을 지우는 망은 (저선량 영상, 표준 선량 영상) 쌍으로 학습하므로, 인공 잡음 대신 실제 잡음을 쓰는 디노이징 오토인코더와 같은 구조입니다[[ch16|특강의 저선량 영상 복원.]].
` },
      { k: '19.1e', label: '19.1.5', src: '슬라이드 10–12', title: '마스크 오토인코더', body: R`
:::idea 쉽게 말하면
조각의 4분의 3을 숨긴 퍼즐을 맞추려면 "이런 장면에는 보통 무엇이 있는가"를 알아야 합니다. 마스크 오토인코더는 영상의 대부분을 가리고 가려진 부분을 맞히게 하여, 레이블 없이도 영상을 이해하는 인코더를 길러 냅니다.
:::

**구조.** 마스크 오토인코더(masked autoencoder, MAE)는 영상을 패치로 나누고 일부를 가린 뒤, 빠진 패치를 재구성하도록 학습합니다. 사람이 단 레이블 없이 풍부한 시각 표현을 배우는 자기 지도 학습입니다.
- **인코더**: 보이는 패치만 받는다.
- **디코더**: 인코더의 잠재 표현으로부터 빠진 패치를 재구성한다.

학습이 끝나면 디코더는 버리고, 인코더로 영상을 내부 표현으로 바꿔 분류·검출·분할 같은 하위 과제에 씁니다.

:::fig m19MAE
:::

**80%를 가려도.** 슬라이드 11은 패치의 80%를 가린 입력, MAE의 재구성, 원본을 나란히 보여 줍니다(시계, 치타, 버스, 찬장). 재구성은 흐릿하지만 시계의 둥근 테두리와 바늘, 치타의 얼굴 윤곽, 버스의 창 배열처럼 장면의 구조는 제자리에 있습니다. 세부 질감은 놓쳐도 장면이 무엇인지는 이해하고 있다는 뜻입니다.

**가리는 비율.** 영상은 공간적 중복이 커서 이웃 패치로부터 보간만 해도 많이 맞힐 수 있습니다. 그래서 가리는 비율을 크게 해야 과제가 쉬워지지 않습니다.
- BERT(언어): 토큰의 약 15%를 가린다[[ch15:12.3b|BERT의 마스크 언어 모델링.]].
- MAE(영상): 패치의 약 75%를 가린다.

**가린 패치는 인코더에 넣지 않는다.** 가린 자리를 마스크 토큰으로 채워 인코더에 넣는 대신, MAE는 가린 패치를 아예 **빼고** 보이는 패치만 인코더에 넣습니다. 그래서 계산량이 크게 줄고, 특히 비전 트랜스포머(ViT) 인코더에서 효과가 큽니다[[ch15:12.4|ViT는 영상 패치를 토큰으로 씁니다.]].

**재구성 과정.** 보이는 패치를 부호화한 뒤
1. 가린 패치 자리에 **마스크 토큰**을 다시 끼워 넣고 위치 임베딩을 함께 더한다.
2. **가벼운** 트랜스포머 디코더가 원래 영상을 재구성한다.
3. 선형 투영이 디코더 출력을 화솟값으로 바꾼다.
4. 재구성과 원본 화소의 평균 제곱 오차(MSE)를 **가린 패치에서만** 계산해 최소화한다.

:::key 마스크 오토인코더의 손실
$$E=\frac1{\lvert\mathcal M\rvert P}\sum_{i\in\mathcal M}\big\lVert\hat{\mathbf x}_i-\mathbf x_i\big\rVert^2$$
$\mathcal M$: 가린 패치의 집합, $\mathbf x_i,\hat{\mathbf x}_i$: 패치 $i$의 원본과 재구성(각각 $P$개의 화솟값). 패치 $N$개 중 비율 $r$을 가리면 인코더는 보이는 패치 $N(1-r)$개만 처리한다.
:::

:::ex 예제 5 — ViT 인코더의 계산 절감
$224\times224$ 컬러 영상을 $16\times16$ 패치로 나누고 75%를 가린다. 패치 수, 인코더가 처리하는 토큰 수, 셀프 어텐션 점수 행렬 크기의 비, 손실에 들어가는 화솟값 수를 구하세요.
---
패치 수 $N=(224/16)^2=14^2=196$. 보이는 패치는 $196\times0.25=49$개.
어텐션 점수 행렬은 토큰 수의 제곱이므로 $196^2=38{,}416$ 대 $49^2=2{,}401$, 곧 $16$배 작습니다. 토큰별 MLP 계산은 토큰 수에 비례해 $4$배 줄어듭니다.
가린 패치 $147$개 × 패치당 $16\times16\times3=768$값 $=112{,}896$개 화솟값에서 MSE를 계산합니다.
:::

:::warn 보이는 패치까지 손실에 넣지 않는다
보이는 패치는 인코더가 이미 본 것이라 재구성이 베끼기 문제가 됩니다. 손실을 가린 패치에서만 계산해야 망이 보지 못한 것을 추론하는 데 집중합니다. 또 디코더는 학습 뒤 버리므로 가볍게 두고, 표현 학습의 부담은 인코더에 지웁니다.
:::

**의료 영상에서.** 레이블 달린 의료 영상은 적고 레이블 없는 영상은 많습니다. MAE 같은 자기 지도 사전 학습으로 인코더를 만든 뒤 적은 레이블로 분류·분할에 미세 조정하는 방식이 이런 상황에 잘 맞습니다.
` },
      { k: '19.2', label: '19.2', src: '슬라이드 13–16', title: '결정론적 오토인코더에서 변분 오토인코더로', body: R`
:::idea 쉽게 말하면
보통의 오토인코더는 영상 하나를 잠재 공간의 **점** 하나에 찍습니다. 점들 사이의 빈 땅에서 아무 곳이나 골라 디코더에 넣으면 무엇이 나올지 아무도 모릅니다. 변분 오토인코더는 영상 하나를 작은 **구름**(확률분포)으로 찍고, 구름들이 서로 겹치며 공간을 빈틈없이 덮게 만듭니다. 그러면 어디를 골라도 그럴듯한 영상이 나옵니다.
:::

**결정론적 오토인코더의 한계.** 인코더는 입력 영상을 고정된 벡터 하나(공간의 한 점)로 압축합니다. 재구성이나 차원 축소에는 훌륭하지만 잠재 공간이 심하게 **조각나** 있고, 어떤 입력에도 대응하지 않는 큰 빈 곳(void)이 있습니다. 빈 곳에서 뽑은 무작위 벡터를 디코더에 넣으면 겉보기엔 그럴듯하지만 의미 없는 출력(realistic-looking gibberish)이 나옵니다. 그래서 표준 오토인코더는 **생성 모델로 쓸 수 없습니다**.

**변분 오토인코더(VAE).** 인코더가 입력을 한 점이 아니라 평균과 분산으로 정해지는 **연속 확률분포**로 보냅니다. 같은 입력도 그 분포에서 매번 조금씩 다른 $\mathbf z$로 디코딩되므로, 디코더는 각 코드의 **주변**에서도 비슷한 출력을 내도록 배우고 잠재 공간이 연속적이고 빽빽하게 채워집니다. 그래서 분포 안의 아무 좌표에서 뽑아도 새롭고 그럴듯한 자료를 만들 수 있습니다.

:::fig m19Voids
:::

**생성 모델로서의 VAE.** 잠재 변수 $\mathbf z\in\mathbb R^M$에 단순한 사전분포 $p(\mathbf z)=\N(\mathbf z\mid\mathbf 0,\mathbf I)$를 두고, 디코더 신경망이 조건부 분포 $p(\mathbf x\mid\mathbf z,\mathbf w)$를 나타냅니다. 새 자료는 $\mathbf z\sim p(\mathbf z)$를 뽑아 디코더에 넣어 만듭니다. 관측 자료의 가능도는 $\mathbf z$에 대해 적분해야 합니다.

:::key 잠재 변수 모델의 가능도
$$p(\mathbf x\mid\mathbf w)=\int p(\mathbf x\mid\mathbf z,\mathbf w)\,p(\mathbf z)\,d\mathbf z$$
$p(\mathbf x\mid\mathbf w)$: 관측 자료의 가능도(증거, evidence), $p(\mathbf x\mid\mathbf z,\mathbf w)$: 심층 신경망(디코더)이 나타내는 조건부 분포, $p(\mathbf z)$: 사전분포.
:::

**적분을 계산할 수 없다.** 이 적분은 일반적으로 **다루기 불가능**(intractable)해서, 직접 계산하려면 사실상 끝없는 시간이 듭니다. 디코더가 비선형 신경망이라 닫힌 형태가 없고, $M$차원 공간을 격자로 훑는 수치 적분은 차원에 지수적인 계산이 필요합니다. 사후분포 $p(\mathbf z\mid\mathbf x,\mathbf w)=p(\mathbf x\mid\mathbf z,\mathbf w)p(\mathbf z)/p(\mathbf x\mid\mathbf w)$도 분모 때문에 같은 문제를 겪습니다[[ch06:2.6|사후분포 = 가능도 × 사전분포 / 증거.]]. 그래서 VAE는 정확한 가능도 대신 그 **근사**를 최적화합니다. 정규화 흐름은 가역 변환으로 이 적분을 피해 정확한 가능도를 계산하고[[ch18|정규화 흐름 단원.]], GAN은 가능도 없이 학습합니다[[ch17|적대적 생성 신경망 단원.]].

:::ex 예제 6 — 사전분포에서 뽑는 몬테카를로는 왜 안 되나
1차원 $z\sim\N(0,1)$, 디코더 $p(x\mid z)=\N(x\mid z,\ 0.1^2)$에서 $x=2$의 가능도를 $\frac1L\sum_lp(x\mid z_l)$, $z_l\sim p(z)$로 추정한다. 표본 중 몇 %가 추정에 실제로 기여하나?
---
$p(x\mid z)$는 $\lvert z-2\rvert>0.3$ (디코더 표준편차의 3배)이면 사실상 0입니다. $P(1.7<z<2.3)=\Phi(2.3)-\Phi(1.7)\approx0.034$, 곧 약 3.4%만 기여합니다. 참값은 $p(x=2)=\N(2\mid0,\ 1.01)\approx0.0548$입니다.
잠재 차원이 $M$이고 차원마다 독립이면 기여하는 비율은 $0.034^M$ 정도라, $M=10$이면 약 $2\times10^{-15}$입니다. 사전분포가 아니라 "이 $\mathbf x$를 만들었을 법한 $\mathbf z$"에서 뽑아야 하며, 그것을 알려 주는 것이 인코더 $q(\mathbf z\mid\mathbf x)$입니다.
:::

**세 가지 핵심 아이디어.** VAE가 잠재 표현을 배우고 깊은 확률적 생성 모델을 경사 기반 최적화로 효율적으로 학습하게 해 주는 것은 다음 셋입니다.
- **증거 하한**(ELBO, evidence lower bound): 로그 가능도를 근사하는 계산 가능한 목적함수. EM 알고리즘과 밀접하다.
- **분할 상환 추론**(amortized inference): 잠재 변수의 사후분포를 근사하는 인코더 신경망을 도입해, 학습 표본마다 따로 추론하지 않는다.
- **재매개변수화 기법**(reparameterization trick): 잠재 변수의 표본 추출을 무작위 잡음의 결정론적 변환으로 다시 써서, 역전파로 기울기를 효율적으로 계산한다.

심층 신경망 과목에서도 같은 내용을 최대가능도에서 출발해 다룹니다[[@dnn:ch23|생성 모델: 최대가능도, ELBO, VAE.]].
` },
      { k: '19.2b', label: '19.2', src: '슬라이드 17–18', title: '증거 하한(ELBO)', body: R`
:::idea 쉽게 말하면
$\ln p(\mathbf x)$는 직접 계산할 수 없지만, 그 **아래에 바닥**을 하나 깔 수는 있습니다. 바닥(ELBO)은 계산할 수 있고, 바닥을 밀어 올리면 천장(로그 가능도)이 함께 올라가거나 바닥과 천장 사이의 틈이 좁아집니다. 둘 다 우리가 원하는 일입니다.
:::

**유도.** 인코더가 정하는 아무 분포 $q(\mathbf z\mid\mathbf x,\boldsymbol\phi)$나 하나 고릅니다(추론 모델, 변분 모수 $\boldsymbol\phi$). $\ln p(\mathbf x\mid\mathbf w)$는 $\mathbf z$와 무관하므로 $q$에 대한 기댓값을 취해도 그대로입니다. 아래 네 줄이 슬라이드 17의 식 (2.5)–(2.8)입니다.
$$\begin{aligned}\ln p(\mathbf x\mid\mathbf w)&=\E_{q(\mathbf z\mid\mathbf x,\boldsymbol\phi)}\big[\ln p(\mathbf x\mid\mathbf w)\big]\\&=\E_{q(\mathbf z\mid\mathbf x,\boldsymbol\phi)}\Big[\ln\frac{p(\mathbf x,\mathbf z\mid\mathbf w)}{p(\mathbf z\mid\mathbf x,\mathbf w)}\Big]\\&=\E_{q(\mathbf z\mid\mathbf x,\boldsymbol\phi)}\Big[\ln\frac{p(\mathbf x,\mathbf z\mid\mathbf w)\,q(\mathbf z\mid\mathbf x,\boldsymbol\phi)}{q(\mathbf z\mid\mathbf x,\boldsymbol\phi)\,p(\mathbf z\mid\mathbf x,\mathbf w)}\Big]\\&=\underbrace{\E_{q(\mathbf z\mid\mathbf x,\boldsymbol\phi)}\Big[\ln\frac{p(\mathbf x,\mathbf z\mid\mathbf w)}{q(\mathbf z\mid\mathbf x,\boldsymbol\phi)}\Big]}_{=\mathcal L(\mathbf w,\boldsymbol\phi)\ \text{(ELBO)}}+\underbrace{\E_{q(\mathbf z\mid\mathbf x,\boldsymbol\phi)}\Big[\ln\frac{q(\mathbf z\mid\mathbf x,\boldsymbol\phi)}{p(\mathbf z\mid\mathbf x,\mathbf w)}\Big]}_{=D_{\mathrm{KL}}(q(\mathbf z\mid\mathbf x,\boldsymbol\phi)\Vert p(\mathbf z\mid\mathbf x,\mathbf w))}\end{aligned}$$
둘째 줄은 곱의 규칙 $p(\mathbf x,\mathbf z\mid\mathbf w)=p(\mathbf z\mid\mathbf x,\mathbf w)\,p(\mathbf x\mid\mathbf w)$, 셋째 줄은 분자와 분모에 같은 $q$를 곱한 것, 넷째 줄은 로그를 둘로 나눈 것입니다.

:::note 슬라이드 17의 표기
슬라이드 17은 Kingma와 Welling(2019)의 유도를 그대로 옮겨 디코더 모수를 $\boldsymbol\theta$로, 로그를 $\log$로 씁니다: $p_{\boldsymbol\theta}(\mathbf x)$, $p_{\boldsymbol\theta}(\mathbf z\mid\mathbf x)$, $q_{\boldsymbol\phi}(\mathbf z\mid\mathbf x)$, ELBO $\mathcal L_{\boldsymbol\theta,\boldsymbol\phi}(\mathbf x)$. 이 단원은 나머지 슬라이드(15–16, 19–20)와 교재의 표기를 따라 $p_{\boldsymbol\theta}(\mathbf x)\to p(\mathbf x\mid\mathbf w)$, $q_{\boldsymbol\phi}(\mathbf z\mid\mathbf x)\to q(\mathbf z\mid\mathbf x,\boldsymbol\phi)$, $\mathcal L_{\boldsymbol\theta,\boldsymbol\phi}(\mathbf x)\to\mathcal L(\mathbf w,\boldsymbol\phi)$, $\log\to\ln$으로 씁니다. 식의 내용은 같습니다.
:::

:::key ELBO 분해
$$\mathcal L(\mathbf w,\boldsymbol\phi)=\ln p(\mathbf x\mid\mathbf w)-D_{\mathrm{KL}}\big(q(\mathbf z\mid\mathbf x,\boldsymbol\phi)\,\Vert\,p(\mathbf z\mid\mathbf x,\mathbf w)\big)\le\ln p(\mathbf x\mid\mathbf w)$$
$\mathcal L(\mathbf w,\boldsymbol\phi)=\E_{q(\mathbf z\mid\mathbf x,\boldsymbol\phi)}\big[\ln\{p(\mathbf x,\mathbf z\mid\mathbf w)/q(\mathbf z\mid\mathbf x,\boldsymbol\phi)\}\big]$: 증거 하한(ELBO). KL 발산이 0 이상이므로 하한이고, 등호는 $q$가 참 사후분포와 같을 때만 성립한다.
:::

KL 발산이 음이 아니므로 ELBO는 로그 가능도의 하한입니다[[ch05:2.5b|KL 발산의 비음성과 옌센 부등식.]]. 같은 부등식은 옌센 부등식으로 바로 얻을 수도 있습니다. $\ln$이 오목하므로
$$\ln p(\mathbf x)=\ln\int q(\mathbf z\mid\mathbf x)\frac{p(\mathbf x,\mathbf z)}{q(\mathbf z\mid\mathbf x)}\,d\mathbf z\ \ge\ \int q(\mathbf z\mid\mathbf x)\ln\frac{p(\mathbf x,\mathbf z)}{q(\mathbf z\mid\mathbf x)}\,d\mathbf z=\mathcal L.$$
분해식은 여기에 더해 **틈이 정확히 얼마인지**(KL)를 알려 줍니다.

:::fig m19Gap
:::

**ELBO를 최대화하면 두 가지가 함께 좋아진다.** $\mathcal L(\mathbf w,\boldsymbol\phi)=\ln p(\mathbf x\mid\mathbf w)-D_{\mathrm{KL}}(q(\mathbf z\mid\mathbf x,\boldsymbol\phi)\Vert p(\mathbf z\mid\mathbf x,\mathbf w))$를 $\mathbf w$와 $\boldsymbol\phi$에 대해 함께 키우면
1. 주변 가능도 $p(\mathbf x\mid\mathbf w)$를 근사적으로 최대화한다. 생성 모델이 좋아진다.
2. 근사 $q(\mathbf z\mid\mathbf x,\boldsymbol\phi)$와 참 사후분포 $p(\mathbf z\mid\mathbf x,\mathbf w)$의 KL 발산을 줄인다. 인코더가 좋아진다.

슬라이드 17 오른쪽의 그림이 이 구조를 한눈에 보여 줍니다. 자료 집합은 $\mathbf x$ 공간의 복잡한 모양 위에 놓여 있고, 인코더 $q(\mathbf z\mid\mathbf x,\boldsymbol\phi)$는 자료점 하나를 $\mathbf z$ 공간의 작은 분포로, 디코더 $p(\mathbf x\mid\mathbf z,\mathbf w)$는 $\mathbf z$ 공간의 점 하나를 $\mathbf x$ 공간의 작은 분포로 보냅니다. $\mathbf z$ 공간 전체에는 단순한 사전분포 $p(\mathbf z)$가 깔려 있습니다.

:::fig m19Loop
:::

**재구성 항과 KL 항.** 실제로 계산할 때는 $p(\mathbf x,\mathbf z\mid\mathbf w)=p(\mathbf x\mid\mathbf z,\mathbf w)\,p(\mathbf z)$로 나눠 씁니다.

:::key ELBO = 재구성 − KL
$$\mathcal L(\mathbf w,\boldsymbol\phi)=\underbrace{\E_{q(\mathbf z\mid\mathbf x,\boldsymbol\phi)}\big[\ln p(\mathbf x\mid\mathbf z,\mathbf w)\big]}_{\text{재구성 항}}-\underbrace{D_{\mathrm{KL}}\big(q(\mathbf z\mid\mathbf x,\boldsymbol\phi)\,\Vert\,p(\mathbf z)\big)}_{\text{사전분포 쪽으로 당기는 항}}$$
첫 항: 인코딩한 $\mathbf z$에서 $\mathbf x$를 얼마나 잘 되살리나(오토인코더의 재구성 오차에 해당). 둘째 항: 인코더의 분포가 사전분포 $\N(\mathbf 0,\mathbf I)$에서 얼마나 벗어나나.
:::

그래서 ELBO의 최대화는 **재구성 품질을 높이는 동시에 잠재 공간을 규제**합니다. 슬라이드 18의 MNIST(손글씨 숫자 0–9) 예가 두 항의 역할을 보여 줍니다.
- **재구성 손실만**: 숫자별 코드가 서로 떨어진 덩어리를 이루고, 덩어리 사이에 빈 곳이 많습니다. 결정론적 오토인코더와 같습니다.
- **KL 발산만**: 모든 코드가 원점 근처 하나의 구름에 뒤섞여 숫자를 구별하지 못하고, 재구성도 되지 않습니다.
- **둘 다**: 숫자별 덩어리가 유지되면서 서로 맞붙어 사전분포 근처를 빈틈없이 채웁니다. 덩어리 사이를 지나가면 한 숫자에서 다른 숫자로 매끄럽게 바뀝니다.

:::fig m19Latent
:::

:::ex 예제 7 — 이산 잠재 변수로 분해식 확인하기
$z\in\{1,2\}$, $p(z)=(0.5,\ 0.5)$, 관측한 $x$에 대해 $p(x\mid z)=(0.8,\ 0.2)$이다. $q(z)=(0.5,\ 0.5)$일 때 $\mathcal L$, $\ln p(x)$, $D_{\mathrm{KL}}(q\Vert p(z\mid x))$를 계산해 분해식을 확인하고, 재구성−KL 형태로도 구하세요.
---
결합 $p(x,z)=(0.4,\ 0.1)$, 증거 $p(x)=0.5$, 사후 $p(z\mid x)=(0.8,\ 0.2)$.
$\mathcal L=0.5\ln\frac{0.4}{0.5}+0.5\ln\frac{0.1}{0.5}=0.5(-0.2231)+0.5(-1.6094)=-0.9163$.
$D_{\mathrm{KL}}(q\Vert p(z\mid x))=0.5\ln\frac{0.5}{0.8}+0.5\ln\frac{0.5}{0.2}=0.5(-0.4700)+0.5(0.9163)=0.2231$.
합 $-0.9163+0.2231=-0.6931=\ln0.5=\ln p(x)$. 맞습니다.
재구성−KL: $\E_q[\ln p(x\mid z)]=0.5\ln0.8+0.5\ln0.2=-0.9163$, $q$가 사전분포와 같아 $D_{\mathrm{KL}}(q\Vert p(z))=0$이므로 $\mathcal L=-0.9163$. 같은 값입니다.
$q$를 사후분포 $(0.8,\ 0.2)$로 바꾸면 틈이 0이 되어 $\mathcal L=\ln p(x)=-0.6931$입니다.
:::

:::warn KL의 방향과 하한의 뜻
ELBO에 들어가는 것은 $D_{\mathrm{KL}}(q\Vert p)$, 곧 근사 분포 $q$에 대한 기댓값입니다($q$에서는 표본을 뽑을 수 있어 계산이 됨). 또 ELBO는 하한이므로, 두 모델의 ELBO를 비교하는 것은 로그 가능도가 아니라 하한을 비교하는 것입니다. 틈(KL)은 모델마다 다를 수 있습니다.
:::

**의료 영상에서.** 정상 영상만으로 학습한 VAE는 병변이 있는 영상을 잘 재구성하지 못합니다. 그래서 재구성 오차가 크거나 ELBO가 낮은 영상을 이상(anomaly)으로 표시하는 비지도 이상 탐지에 쓰입니다.
` },
      { k: '19.2c', label: '19.2.1', src: '슬라이드 16·19', title: '분할 상환 추론과 ELBO의 최적화', body: R`
:::idea 쉽게 말하면
환자 영상이 들어올 때마다 그 영상의 잠재 분포를 처음부터 최적화해 구한다면 너무 느립니다. 대신 "영상을 보면 바로 그 분포를 답하는" 신경망을 한 번 학습해 두면, 그 학습 비용이 모든 영상에 나뉘어(분할 상환) 영상 하나당 비용은 순전파 한 번이 됩니다.
:::

**분할 상환 추론.** ELBO를 최대화하려면 자료점 $\mathbf x_n$마다 근사 사후분포가 필요합니다. 고전적 변분 추론은 점마다 따로 변분 모수(예: $\boldsymbol\mu_n,\boldsymbol\sigma_n^2$)를 두고 최적화합니다. 그러면 모수가 자료 수에 비례해 늘고, 새 자료가 오면 다시 최적화해야 합니다. VAE는 대신 **인코더 신경망** 하나가 $\mathbf x$를 받아 분포의 모수를 내놓게 합니다.

:::key 가우시안 인코더 (분할 상환 추론)
$$q(\mathbf z\mid\mathbf x,\boldsymbol\phi)=\prod_{j=1}^M\N\big(z_j\mid\mu_j(\mathbf x,\boldsymbol\phi),\ \sigma_j^2(\mathbf x,\boldsymbol\phi)\big)$$
인코더 신경망(모수 $\boldsymbol\phi$)이 입력 $\mathbf x$에서 평균 $\mu_j$와 분산 $\sigma_j^2$ (양수가 되도록 흔히 $\ln\sigma_j^2$)를 출력한다. 모든 자료점이 같은 $\boldsymbol\phi$를 공유한다.
:::

모든 표본이 같은 인코더를 쓰므로 학습 표본마다 따로 추론할 필요가 없고, 새 영상의 근사 사후분포도 순전파 한 번으로 얻습니다. 대가로, 인코더가 모든 $\mathbf x$에 대해 그 분포족 안의 최선의 $q$를 정확히 내놓지는 못해 하한이 조금 더 느슨해집니다.

:::ex 예제 8 — 변분 모수 세기
MNIST 학습 영상 $N=60{,}000$장, 잠재 차원 $M=2$. 점마다 평균과 분산을 따로 두는 고전적 변분 추론의 변분 모수 수는?
---
점마다 $\boldsymbol\mu_n,\boldsymbol\sigma_n^2\in\mathbb R^M$이므로 $2MN=2\times2\times60{,}000=240{,}000$개이고, 자료가 늘면 함께 늡니다. 인코더의 크기는 자료 수와 무관하며, 학습에 없던 새 영상에도 바로 답합니다.
:::

**ELBO 최적화의 그림(교재 그림 19.8).** 디코더 모수 $\mathbf w$와 인코더 모수 $\boldsymbol\phi$를 번갈아 개선한다고 생각하면 이해하기 쉽습니다.
- (a) $\mathbf w=\mathbf w_0$를 고정하고 $\boldsymbol\phi$를 최적화: $\ln p(\mathbf x\mid\mathbf w_0)$는 $\boldsymbol\phi$와 무관하므로 그대로이고, $\mathcal L(\mathbf w_0,\boldsymbol\phi_0)\to\mathcal L(\mathbf w_0,\boldsymbol\phi_1)$로 하한이 올라간 만큼 KL 틈이 줄어듭니다.
- (b) $\boldsymbol\phi=\boldsymbol\phi_1$을 고정하고 $\mathbf w$를 최적화: 하한 곡선 $\mathcal L(\mathbf w,\boldsymbol\phi_1)$을 따라 $\mathbf w_0\to\mathbf w_1$로 올라갑니다.

:::fig m19ELBO
:::

ELBO 곡선은 로그 가능도 곡선보다 늘 조금 아래에 있습니다. 인코더 망이 참 사후분포를 정확히 맞추지 못하기 때문입니다. 실제 VAE는 두 단계를 번갈아 하지 않고 미니배치마다 $\mathbf w$와 $\boldsymbol\phi$를 **함께** 경사 상승으로 갱신합니다.

**EM 알고리즘과의 관계.** EM 알고리즘의 E 단계는 $q$를 참 사후분포 $p(\mathbf z\mid\mathbf x,\mathbf w_{\text{old}})$로 정확히 두어 틈을 0으로 만들고, M 단계는 그 하한을 $\mathbf w$에 대해 최대화합니다. E 단계에서 하한이 로그 가능도에 닿으므로 M 단계는 로그 가능도가 줄지 않음을 보장합니다. VAE는 사후분포를 계산할 수 없어 (a) 단계가 틈을 0으로 만들지 못하고, 그래서 이 보장도 없습니다.

:::ex 예제 9 — 하한이 올라도 가능도는?
어떤 $\mathbf x$에 대해 $\ln p(\mathbf x\mid\mathbf w_0)=-100$, $\mathcal L(\mathbf w_0,\boldsymbol\phi_0)=-112$이다. $\boldsymbol\phi$ 단계 뒤 $\mathcal L(\mathbf w_0,\boldsymbol\phi_1)=-103$, 이어서 $\mathbf w$ 단계 뒤 $\mathcal L(\mathbf w_1,\boldsymbol\phi_1)=-101$이 되었다. 각 단계의 KL 틈과 $\ln p(\mathbf x\mid\mathbf w_1)$에 대해 말할 수 있는 것은?
---
처음 틈은 $-100-(-112)=12$. $\boldsymbol\phi$ 단계 뒤에도 $\ln p$는 $-100$ 그대로이므로 틈은 $3$.
$\mathbf w$ 단계 뒤에는 $\ln p(\mathbf x\mid\mathbf w_1)\ge\mathcal L(\mathbf w_1,\boldsymbol\phi_1)=-101$만 압니다. $-100$보다 커졌다는 보장은 없습니다. 하한이 가능도에 닿아 있지 않았기 때문입니다(틈 3). EM이었다면 E 단계가 틈을 0으로 만들어 $\ln p(\mathbf x\mid\mathbf w_1)\ge\mathcal L(\mathbf w_1)\ge\mathcal L(\mathbf w_0)=\ln p(\mathbf x\mid\mathbf w_0)$가 보장됩니다.
:::
` },
      { k: '19.2d', label: '19.2.2', src: '슬라이드 15·20', title: '재매개변수화 기법', body: R`
:::idea 쉽게 말하면
기계 안에서 주사위를 굴리면 그 기계를 미분할 수 없습니다. 주사위를 기계 **밖**으로 꺼내 "주사위 눈 $\epsilon$을 받아 $\sigma\epsilon+\mu$를 계산하는 기계"로 바꾸면, 기계 자체는 평범한 미분 가능한 함수가 됩니다.
:::

**문제.** 디코더에 잠재 표현 $\mathbf z$를 넣으려면 새로 정의한 분포 $\mathbf z\sim\N(\boldsymbol\mu,\boldsymbol\Sigma)$에서 표본을 뽑아야 합니다. 그런데 표본 추출은 확률적이고 미분 불가능한 연산이라 **역전파를 막습니다**. 기울기가 무작위 노드를 거꾸로 지나갈 수 없습니다. 정확히 말하면, 재구성 항 $\E_{q(\mathbf z\mid\mathbf x,\boldsymbol\phi)}[f(\mathbf z)]$ ($f(\mathbf z)=\ln p(\mathbf x\mid\mathbf z,\mathbf w)$)에서 기댓값을 취하는 **분포 자체가** $\boldsymbol\phi$에 의존하므로, 뽑은 표본에서 $f$를 미분하는 것만으로는 $\boldsymbol\phi$에 대한 기울기가 나오지 않습니다.

**해결.** 무작위성을 따로 떼어 냅니다. 표준 정규분포에서 잡음 벡터 $\boldsymbol\epsilon$을 뽑고, 인코더 출력으로 이를 이동·확대합니다.

:::key 재매개변수화 기법
$$\mathbf z=\boldsymbol\sigma(\mathbf x,\boldsymbol\phi)\odot\boldsymbol\epsilon+\boldsymbol\mu(\mathbf x,\boldsymbol\phi),\qquad\boldsymbol\epsilon\sim\N(\mathbf 0,\mathbf I)$$
$$\nabla_{\boldsymbol\phi}\E_{q(\mathbf z\mid\mathbf x,\boldsymbol\phi)}[f(\mathbf z)]=\E_{\boldsymbol\epsilon}\big[\nabla_{\boldsymbol\phi} f(\boldsymbol\sigma\odot\boldsymbol\epsilon+\boldsymbol\mu)\big]\approx\frac1L\sum_{l=1}^L\nabla_{\boldsymbol\phi} f\big(\boldsymbol\sigma\odot\boldsymbol\epsilon^{(l)}+\boldsymbol\mu\big)$$
$\odot$: 성분별 곱(슬라이드의 $z=\sigma\epsilon+\mu$). 기댓값을 취하는 분포 $\N(\mathbf 0,\mathbf I)$가 $\boldsymbol\phi$와 무관하므로 미분과 기댓값의 순서를 바꿀 수 있고, 표본 평균은 **불편** 추정량이다.
:::

이제 $\boldsymbol\mu$와 $\boldsymbol\sigma$는 결정론적 경로에 있으므로 보통의 경사하강법(역전파)이 그대로 작동합니다. 연쇄 법칙에 새로 필요한 것은
$$\frac{\partial z_j}{\partial\mu_j}=1,\qquad\frac{\partial z_j}{\partial\sigma_j}=\epsilon_j$$
뿐입니다. 잡음 $\boldsymbol\epsilon$ 노드에는 학습할 모수가 없으므로 기울기를 보낼 필요가 없습니다.

:::fig m19VAE
:::

:::ex 예제 10 — 재매개변수화 기울기 한 표본
$q=\N(\mu,\sigma^2)$, $f(z)=z^2$, $\mu=1$, $\sigma=0.5$이다. (1) $\E_q[f]$의 정확한 기울기와 (2) 잡음 표본 $\epsilon=0.4$ 하나로 구한 재매개변수화 기울기를 구하세요.
---
(1) $\E[z^2]=\mu^2+\sigma^2$이므로 $\partial/\partial\mu=2\mu=2$, $\partial/\partial\sigma=2\sigma=1$.
(2) $z=1+0.5\times0.4=1.2$. $f=(\sigma\epsilon+\mu)^2$을 미분하면 $\partial f/\partial\mu=2z=2.4$, $\partial f/\partial\sigma=2z\epsilon=0.96$.
한 표본은 정답과 다르지만, 기댓값을 취하면 $\E[2(\sigma\epsilon+\mu)]=2\mu$, $\E[2(\sigma\epsilon+\mu)\epsilon]=2\mu\E[\epsilon]+2\sigma\E[\epsilon^2]=2\sigma$로 정확히 맞습니다(불편). 표본을 늘리면 평균이 정답으로 갑니다.
:::

:::note 다른 방법: 점수 함수 추정량
$\nabla_{\boldsymbol\phi}\E_q[f]=\E_q\big[f(\mathbf z)\,\nabla_{\boldsymbol\phi}\ln q(\mathbf z\mid\mathbf x,\boldsymbol\phi)\big]$도 불편 추정량이지만(REINFORCE), $f$의 값 자체를 곱하므로 분산이 매우 커서 VAE에는 재매개변수화가 훨씬 효율적입니다. 재매개변수화는 $f$의 **기울기**를 쓰므로 $f$가 $\mathbf z$에 대해 미분 가능해야 합니다.
:::

:::warn 분산은 로그로 출력한다
인코더가 $\sigma^2$를 그대로 내면 음수가 나올 수 있습니다. 보통 $s=\ln\sigma^2$를 출력하고 $\sigma=\exp(s/2)$로 씁니다. 또 이산 잠재 변수에는 이 기법을 그대로 쓸 수 없습니다(표본이 모수의 미분 가능한 함수로 쓰이지 않음).
:::
` },
      { k: '19.2e', label: '19.2.2', src: '보충', title: 'VAE의 학습과 생성: 가우시안 KL', body: R`
:::idea 쉽게 말하면
이제 VAE 손실의 두 조각을 실제 숫자로 바꿀 차례입니다. KL 항은 가우시안끼리라 공식 한 줄로 끝나고, 재구성 항은 재매개변수화한 표본 하나로 어림합니다. 학습이 끝나면 인코더는 치우고, 사전분포에서 뽑은 $\mathbf z$를 디코더에 넣어 새 자료를 만듭니다.
:::

**KL 항은 닫힌 형태.** 인코더 분포와 사전분포가 모두 가우시안이므로 KL 발산을 정확히 계산할 수 있습니다.

:::key 가우시안 KL
$$D_{\mathrm{KL}}\Big(\prod_{j=1}^M\N(z_j\mid\mu_j,\sigma_j^2)\ \Big\Vert\ \N(\mathbf z\mid\mathbf 0,\mathbf I)\Big)=\frac12\sum_{j=1}^M\big(\mu_j^2+\sigma_j^2-\ln\sigma_j^2-1\big)$$
각 항은 $\mu_j=0$, $\sigma_j^2=1$일 때만 0이고 그 밖에서는 양수. $\mu_j^2$는 코드를 원점 쪽으로, $\sigma_j^2-\ln\sigma_j^2-1$은 분산을 1 쪽으로 당긴다($\sigma_j^2\to0$이면 $-\ln\sigma_j^2\to\infty$라 분포가 한 점으로 줄어드는 것을 막는다).
:::

**VAE의 손실.** 자료점 $\mathbf x_n$마다 음의 ELBO를 최소화합니다. 재구성 항은 재매개변수화한 표본 $L$개(흔히 $L=1$)로 어림합니다.
$$-\mathcal L_n\approx-\frac1L\sum_{l=1}^L\ln p\big(\mathbf x_n\mid\mathbf z_n^{(l)},\mathbf w\big)+\frac12\sum_{j=1}^M\big(\mu_{nj}^2+\sigma_{nj}^2-\ln\sigma_{nj}^2-1\big),\qquad\mathbf z_n^{(l)}=\boldsymbol\sigma_n\odot\boldsymbol\epsilon^{(l)}+\boldsymbol\mu_n$$
디코더가 가우시안 $p(\mathbf x\mid\mathbf z,\mathbf w)=\N\big(\mathbf x\mid\mathbf y(\mathbf z,\mathbf w),\ s^2\mathbf I\big)$이면
$$-\ln p(\mathbf x\mid\mathbf z,\mathbf w)=\frac1{2s^2}\big\lVert\mathbf x-\mathbf y(\mathbf z,\mathbf w)\big\rVert^2+\frac D2\ln(2\pi s^2)$$
이라 재구성 항은 오토인코더의 제곱 재구성 오차와 같은 꼴입니다(이진 영상이면 베르누이 디코더로 교차 엔트로피). 결국 VAE의 손실은 **재구성 오차 + 잠재 코드에 대한 KL 규제**입니다.

**학습 절차.** 미니배치의 $\mathbf x_n$마다
1. 인코더로 $\boldsymbol\mu_n$과 $\ln\boldsymbol\sigma_n^2$를 계산한다.
2. $\boldsymbol\epsilon\sim\N(\mathbf 0,\mathbf I)$을 뽑아 $\mathbf z_n=\boldsymbol\sigma_n\odot\boldsymbol\epsilon+\boldsymbol\mu_n$을 만든다.
3. 디코더로 $\mathbf y(\mathbf z_n,\mathbf w)$를 계산하고 위의 $-\mathcal L_n$을 구한다.
4. 역전파로 $\mathbf w$와 $\boldsymbol\phi$의 기울기를 함께 구해 갱신한다.

**생성.** 학습 뒤에는 인코더를 쓰지 않습니다. $\mathbf z\sim\N(\mathbf 0,\mathbf I)$을 뽑아 디코더 출력 $\mathbf y(\mathbf z,\mathbf w)$를 새 표본으로 씁니다. KL 항 덕분에 학습 자료의 코드들이 사전분포 근처를 빈틈없이 채우므로, 사전분포에서 뽑은 $\mathbf z$가 빈 곳에 떨어질 일이 적습니다.

:::ex 예제 11 — KL 항 계산
인코더가 $\boldsymbol\mu=(0.5,\ -1.0)$, $\boldsymbol\sigma^2=(0.25,\ 1.0)$을 냈다. KL 항을 구하세요.
---
1번 차원: $0.25+0.25-\ln0.25-1=-0.5+1.3863=0.8863$.
2번 차원: $1+1-\ln1-1=1$ (분산은 이미 1이고 평균만 벗어남).
$D_{\mathrm{KL}}=\frac12(0.8863+1)=0.9431$ nats.
:::

:::warn 재구성과 KL의 균형
가우시안 디코더의 분산 $s^2$를 작게 잡으면 재구성 항의 비중이 커져 출력은 선명하지만 잠재 공간이 덜 규제되고, 크게 잡으면 KL이 우세해 흐릿한 출력이 나옵니다. 극단적으로 KL만 남으면 앞의 "KL 발산만" 그림처럼 코드가 입력의 정보를 잃습니다. VAE가 만든 영상이 흐릿해지기 쉬운 한 이유입니다.
:::
` },
    ],
    problems: [
      { sec: '19.1', type: 'mc', lv: 1, q: R`오토인코더에서 병목 층의 유닛 수를 $M<D$로 두는 가장 직접적인 이유는?`,
        choices: [R`$M\ge D$이면 항등 사상이 재구성 오차 0을 내어 아무 구조도 배우지 않으므로, 압축된 표현을 강제하려고`, R`학습 속도를 높이려고`, R`출력의 차원을 줄이려고`, R`레이블이 필요하기 때문에`], ans: 0,
        sol: R`$M\ge D$이면 $\mathbf W^{(2)}\mathbf W^{(1)}=\mathbf I$로 오차 0을 낼 수 있습니다. 병목은 입력을 압축하도록 강제합니다. 출력은 여전히 $D$차원이고, 목표가 입력 자신이라 레이블은 필요 없습니다.` },
      { sec: '19.1', type: 'num', lv: 2, q: R`네 점 $(3,1)$, $(1,3)$, $(-3,-1)$, $(-1,-3)$을 은닉 유닛 $M=1$개의 선형 오토인코더로 학습할 때 최소 재구성 오차 $E_{\min}=\frac12\sum_n\lVert\mathbf y_n-\mathbf x_n\rVert^2$는?`, ans: '4', ansTex: R`\tfrac N2\lambda_2=4`,
        sol: R`평균이 $\mathbf 0$이고 $\mathbf S=\frac14\begin{pmatrix}20&12\\12&20\end{pmatrix}=\begin{pmatrix}5&3\\3&5\end{pmatrix}$, 고윳값 $8$ ($\mathbf u_1=(1,1)/\sqrt2$)과 $2$. $E_{\min}=\frac N2\lambda_2=2\times2=4$.
직접: $(3,1)$의 사영은 $(2,2)$, 오차 $(1,-1)$, 제곱 길이 2. 네 점이면 8, 절반이 4.` },
      { sec: '19.1', type: 'mc', lv: 2, q: R`선형 오토인코더와 PCA에 대한 설명으로 옳은 것은?`,
        choices: [R`은닉 유닛 하나하나가 분산 순으로 정렬된 주성분 방향을 준다`, R`최적해의 재구성은 주부분공간 위로의 사영이지만, 은닉 유닛은 그 부분공간의 임의의(직교하지 않을 수 있는) 기저를 준다`, R`선형 오토인코더는 PCA보다 작은 재구성 오차를 낼 수 있다`, R`은닉층에 비선형 활성화를 넣은 2층 망은 PCA보다 재구성 오차가 늘 작다`], ans: 1,
        sol: R`$\mathbf W^{(1)}\to\mathbf C\mathbf W^{(1)}$, $\mathbf W^{(2)}\to\mathbf W^{(2)}\mathbf C^{-1}$로 바꿔도 출력이 같아 은닉 유닛은 주성분 좌표를 임의로 섞은 것입니다. PCA의 사영이 계수 $M$ 이하 선형 재구성 중 최적이고, 은닉 유닛이 비선형인 2층 망도 같은 해를 줍니다(Bourlard–Kamp).` },
      { sec: '19.1b', type: 'num', lv: 1, q: R`층의 폭이 784–256–32–256–784인 완전연결 깊은 오토인코더의 모수 수(가중치와 편향)는?`, ans: '419120', ansTex: R`419{,}120`,
        sol: R`$784\cdot256+256=200{,}960$, $256\cdot32+32=8{,}224$, $32\cdot256+256=8{,}448$, $256\cdot784+784=201{,}488$. 합 $419{,}120$. 모수 대부분이 입력·출력 쪽 두 층에 몰려 있습니다.` },
      { sec: '19.1b', type: 'num', lv: 2, q: R`반지름 2인 원 위에 고르게 퍼진 2차원 자료를 $M=1$인 선형 오토인코더로 압축할 때 점당 평균 제곱 재구성 오차 $\E\lVert\mathbf y-\mathbf x\rVert^2$는?`, ans: '2', ansTex: R`\lambda_2=2`,
        sol: R`$\mathbf x=2(\cos\theta,\sin\theta)$이면 $\E[x_1^2]=4\cdot\frac12=2$, $\E[x_1x_2]=0$이라 $\mathbf S=2\mathbf I$, $\lambda_1=\lambda_2=2$. 어느 직선에 사영해도 남는 분산은 $\lambda_2=2$입니다. 각도를 코드로 쓰는 비선형 오토인코더는 이 오차를 거의 0으로 줄입니다.` },
      { sec: '19.1c', type: 'num', lv: 2, q: R`벌점이 없을 때의 활성화가 $a=(1.2,\ -0.3,\ 0.7,\ -2.0)$이다. 성분마다 $\min_z\frac12(z-a_k)^2+\lambda\lvert z\rvert$, $\lambda=0.5$를 풀 때 해의 $L_1$ 노름 $\sum_k\lvert z_k^\star\rvert$는?`, ans: '2.4', ansTex: R`2.4`,
        sol: R`연성 임계값 $z^\star=\operatorname{sign}(a)\max(\lvert a\rvert-0.5,0)$: $(0.7,\ 0,\ 0.2,\ -1.5)$. $L_1$ 노름 $0.7+0+0.2+1.5=2.4$. 네 유닛 중 셋만 켜집니다.` },
      { sec: '19.1c', type: 'mc', lv: 2, q: R`희소 오토인코더의 벌점 $\lambda\sum_k\lvert z_k\rvert$에 대한 설명으로 옳은 것은?`,
        choices: [R`가중치의 크기를 줄이는 가중치 감쇠와 같은 것이다`, R`입력마다 계산되는 은닉층 활성화에 걸려, 각 입력을 소수의 유닛으로 표현하게 한다`, R`은닉 유닛 수를 입력 차원보다 줄여야만 효과가 있다`, R`$L_2$ 벌점보다 활성화를 덜 0으로 만든다`], ans: 1,
        sol: R`벌점은 가중치가 아니라 활성화 $z_k$에 걸리므로 은닉 유닛이 입력 차원보다 많아도 됩니다. $L_1$의 기울기는 크기가 일정해 작은 활성화를 정확히 0으로 만들고, $L_2$는 줄이기만 합니다.` },
      { sec: '19.1d', type: 'num', lv: 2, q: R`자료가 $x\sim\N(0,4)$이고 가우시안 잡음 $\sigma^2=1$로 오염시킨다. 제곱 오차를 최소로 하는 디노이저의 출력 $y^\star(\tilde x)$를 $\tilde x=2.5$에서 구하세요.`, ans: '2', ansTex: R`2`,
        sol: R`$p_\sigma=\N(0,5)$이므로 점수는 $-\tilde x/5=-0.5$. 트위디 공식 $y^\star=\tilde x+\sigma^2\cdot(-0.5)=2.5-0.5=2$.
확인: $\E[x\mid\tilde x]=\frac{4}{4+1}\tilde x=0.8\times2.5=2$.` },
      { sec: '19.1d', type: 'open', lv: 3, proof: true, q: R`가우시안 잡음 $\widetilde{\mathbf x}=\mathbf x+\sigma\boldsymbol\epsilon$ ($\boldsymbol\epsilon\sim\N(\mathbf 0,\mathbf I)$)을 쓰는 디노이징 오토인코더에 대해 (1) 제곱 오차 $\E\lVert\mathbf y(\widetilde{\mathbf x})-\mathbf x\rVert^2$를 최소로 하는 함수가 $\E[\mathbf x\mid\widetilde{\mathbf x}]$임을 보이고 (2) $\E[\mathbf x\mid\widetilde{\mathbf x}]=\widetilde{\mathbf x}+\sigma^2\nabla\ln p_\sigma(\widetilde{\mathbf x})$를 유도하고 (3) 이 결과가 디노이징 오토인코더와 확산 모델의 관계에 대해 말해 주는 바를 설명하세요.`,
        sol: R`(1) $\mathbf m=\E[\mathbf x\mid\widetilde{\mathbf x}]$를 더하고 빼면 $\E[\lVert\mathbf y-\mathbf x\rVert^2\mid\widetilde{\mathbf x}]=\lVert\mathbf y-\mathbf m\rVert^2+\E[\lVert\mathbf m-\mathbf x\rVert^2\mid\widetilde{\mathbf x}]$ (교차항은 $\E[\mathbf m-\mathbf x\mid\widetilde{\mathbf x}]=\mathbf 0$이라 사라짐). 둘째 항은 $\mathbf y$와 무관하므로 $\widetilde{\mathbf x}$마다 $\mathbf y=\mathbf m$이 최소입니다.
(2) $p_\sigma(\widetilde{\mathbf x})=\int\N(\widetilde{\mathbf x}\mid\mathbf x,\sigma^2\mathbf I)p(\mathbf x)d\mathbf x$이고 $\nabla_{\widetilde{\mathbf x}}\N(\widetilde{\mathbf x}\mid\mathbf x,\sigma^2\mathbf I)=\frac{\mathbf x-\widetilde{\mathbf x}}{\sigma^2}\N(\widetilde{\mathbf x}\mid\mathbf x,\sigma^2\mathbf I)$. 따라서
$$\nabla\ln p_\sigma(\widetilde{\mathbf x})=\frac{\nabla p_\sigma}{p_\sigma}=\frac1{\sigma^2}\int(\mathbf x-\widetilde{\mathbf x})\frac{\N(\widetilde{\mathbf x}\mid\mathbf x,\sigma^2\mathbf I)p(\mathbf x)}{p_\sigma(\widetilde{\mathbf x})}d\mathbf x=\frac{\E[\mathbf x\mid\widetilde{\mathbf x}]-\widetilde{\mathbf x}}{\sigma^2}$$
(베이즈 정리로 분수가 $p(\mathbf x\mid\widetilde{\mathbf x})$). 정리하면 주어진 식입니다.
(3) 충분히 학습한 디노이저의 잔차 $(\mathbf y(\widetilde{\mathbf x})-\widetilde{\mathbf x})/\sigma^2$는 잡음 섞인 밀도의 점수를 근사합니다. 곧 디노이징을 배우는 것은 점수를 배우는 것이고, 확산 모델은 여러 잡음 수준의 디노이저(점수)를 학습해 잡음에서 출발해 디노이징을 반복함으로써 표본을 생성합니다.`,
        rubric: R`- 조건부 평균이 제곱 오차의 최소점임을 교차항 소거로 보임 (3점)\n- 가우시안 밀도의 기울기와 베이즈 정리로 트위디 공식을 유도 (4점)\n- 잔차가 점수를 근사하며 확산 모델은 여러 잡음 수준에서 이를 반복한다는 해석 (3점)` },
      { sec: '19.1e', type: 'num', lv: 1, q: R`$224\times224$ 영상을 $16\times16$ 패치로 나누고 75%를 가리는 마스크 오토인코더에서 인코더가 처리하는 패치(토큰) 수는?`, ans: '49', ansTex: R`49`,
        sol: R`패치 수 $(224/16)^2=196$, 보이는 패치는 $196\times0.25=49$개. 가린 패치는 인코더에 넣지 않으므로 인코더의 어텐션 점수 행렬은 $196^2$ 대신 $49^2$로 16배 작습니다.` },
      { sec: '19.1e', type: 'mc', lv: 2, q: R`마스크 오토인코더(MAE)에 대한 설명으로 옳은 것은?`,
        choices: [R`가린 패치 자리에 마스크 토큰을 채워 인코더에 함께 넣는다`, R`손실은 보이는 패치와 가린 패치 모두에서 계산한다`, R`영상은 공간적 중복이 커서 BERT(약 15%)보다 훨씬 높은 약 75%의 패치를 가린다`, R`학습이 끝나면 인코더를 버리고 디코더를 하위 과제에 쓴다`], ans: 2,
        sol: R`인코더에는 보이는 패치만 넣고, 마스크 토큰은 디코더 앞에서 위치 임베딩과 함께 다시 끼웁니다. 손실은 가린 패치에서만 계산하고, 학습 뒤에는 디코더를 버리고 인코더를 씁니다.` },
      { sec: '19.2', type: 'mc', lv: 1, q: R`결정론적 오토인코더를 생성 모델로 쓰기 어려운 이유로 가장 알맞은 것은?`,
        choices: [R`디코더가 미분 불가능해서`, R`잠재 공간이 조각나 학습 코드가 없는 빈 곳이 많아, 무작위로 뽑은 $\mathbf z$를 디코딩하면 의미 없는 출력이 나오기 쉬워서`, R`인코더가 확률분포를 출력해서`, R`재구성 오차가 항상 0이어서`], ans: 1,
        sol: R`인코더는 입력마다 한 점만 찍으므로 코드 사이의 빈 곳은 학습 중 한 번도 디코딩되지 않습니다. 그곳에서 뽑은 $\mathbf z$의 출력은 보장이 없습니다. VAE는 코드를 분포로 바꾸고 KL 항으로 사전분포 근처를 채워 이를 해결합니다.` },
      { sec: '19.2b', type: 'num', lv: 2, q: R`$z\in\{1,2\}$, $p(z)=(0.5,\ 0.5)$, 관측한 $x$에 대해 $p(x\mid z)=(0.9,\ 0.3)$, 근사 분포 $q(z)=(0.6,\ 0.4)$일 때 틈 $\ln p(x)-\mathcal L$ (nats)은? (소수 넷째 자리)`, ans: '0.6*ln(0.8)+0.4*ln(1.6)', ansTex: R`0.6\ln0.8+0.4\ln1.6\approx0.0541`,
        sol: R`$p(x,z)=(0.45,\ 0.15)$, $p(x)=0.6$, 사후 $p(z\mid x)=(0.75,\ 0.25)$. 틈은 $D_{\mathrm{KL}}(q\Vert p(z\mid x))=0.6\ln\frac{0.6}{0.75}+0.4\ln\frac{0.4}{0.25}=0.6\ln0.8+0.4\ln1.6=-0.1339+0.1880=0.0541$.
확인: $\mathcal L=0.6\ln\frac{0.45}{0.6}+0.4\ln\frac{0.15}{0.4}=-0.5649$, $\ln0.6=-0.5108$, 차 $0.0541$.` },
      { sec: '19.2b', type: 'open', lv: 3, proof: true, q: R`(1) 곱의 규칙만으로 $\ln p(\mathbf x)=\mathcal L+D_{\mathrm{KL}}\big(q(\mathbf z\mid\mathbf x)\Vert p(\mathbf z\mid\mathbf x)\big)$, $\mathcal L=\E_q[\ln\{p(\mathbf x,\mathbf z)/q(\mathbf z\mid\mathbf x)\}]$를 유도하고 (2) 옌센 부등식으로 $\mathcal L\le\ln p(\mathbf x)$를 따로 보이고 (3) $\mathcal L=\E_q[\ln p(\mathbf x\mid\mathbf z)]-D_{\mathrm{KL}}(q\Vert p(\mathbf z))$로 고쳐 쓴 뒤, 두 항 중 하나만 최대화하면 잠재 공간이 어떻게 되는지 설명하세요.`,
        sol: R`(1) $\ln p(\mathbf x)=\E_q[\ln p(\mathbf x)]=\E_q\big[\ln\frac{p(\mathbf x,\mathbf z)}{p(\mathbf z\mid\mathbf x)}\big]=\E_q\big[\ln\frac{p(\mathbf x,\mathbf z)}{q(\mathbf z\mid\mathbf x)}\big]+\E_q\big[\ln\frac{q(\mathbf z\mid\mathbf x)}{p(\mathbf z\mid\mathbf x)}\big]=\mathcal L+D_{\mathrm{KL}}$.
(2) $\ln$이 오목하므로 $\ln p(\mathbf x)=\ln\E_q\big[\frac{p(\mathbf x,\mathbf z)}{q(\mathbf z\mid\mathbf x)}\big]\ge\E_q\big[\ln\frac{p(\mathbf x,\mathbf z)}{q(\mathbf z\mid\mathbf x)}\big]=\mathcal L$. 등호는 비 $p(\mathbf x,\mathbf z)/q$가 $\mathbf z$에 대해 상수, 곧 $q=p(\mathbf z\mid\mathbf x)$일 때.
(3) $\ln p(\mathbf x,\mathbf z)=\ln p(\mathbf x\mid\mathbf z)+\ln p(\mathbf z)$를 넣으면 $\mathcal L=\E_q[\ln p(\mathbf x\mid\mathbf z)]-\E_q\big[\ln\frac{q}{p(\mathbf z)}\big]$. 재구성 항만 키우면 $q$가 한 점으로 좁아져(분산 → 0) 결정론적 오토인코더처럼 덩어리 사이에 빈 곳이 생기고, KL 항만 줄이면 모든 $\mathbf x$에서 $q=p(\mathbf z)$가 되어 코드가 입력 정보를 잃고 한 구름에 뒤섞입니다. 둘을 함께 쓰면 덩어리가 사전분포 근처를 빈틈없이 채웁니다.`,
        rubric: R`- 곱의 규칙과 $q/q$ 곱하기로 분해식을 유도 (4점)\n- 옌센 부등식으로 하한을 보이고 등호 조건을 말함 (3점)\n- 재구성−KL 형태로 바꾸고 한 항만 쓸 때의 잠재 공간(빈 곳 / 뒤섞임)을 설명 (3점)` },
      { sec: '19.2c', type: 'num', lv: 2, q: R`학습 영상 $N=50{,}000$장, 잠재 차원 $M=16$일 때, 점마다 평균 벡터와 분산 벡터를 따로 두는 고전적 변분 추론의 변분 모수 수는?`, ans: '1600000', ansTex: R`2MN=1{,}600{,}000`,
        sol: R`점마다 $\boldsymbol\mu_n,\boldsymbol\sigma_n^2\in\mathbb R^{16}$이므로 $2\times16\times50{,}000=1{,}600{,}000$개. 분할 상환 추론은 이것을 크기가 고정된 인코더 하나로 바꾸고, 새 영상에도 순전파 한 번으로 답합니다.` },
      { sec: '19.2c', type: 'mc', lv: 2, q: R`교재 그림 19.8처럼 디코더 모수 $\mathbf w$를 고정하고 인코더 모수 $\boldsymbol\phi$만 개선했을 때 일어나는 일은?`,
        choices: [R`$\ln p(\mathbf x\mid\mathbf w)$가 커진다`, R`$\ln p(\mathbf x\mid\mathbf w)$는 그대로이고, ELBO가 커진 만큼 $D_{\mathrm{KL}}(q\Vert p(\mathbf z\mid\mathbf x,\mathbf w))$가 줄어든다`, R`ELBO가 $\ln p(\mathbf x\mid\mathbf w)$보다 커질 수 있다`, R`KL 틈은 그대로이고 ELBO와 로그 가능도가 함께 커진다`], ans: 1,
        sol: R`$\ln p(\mathbf x\mid\mathbf w)=\mathcal L(\mathbf w,\boldsymbol\phi)+D_{\mathrm{KL}}$에서 왼쪽은 $\boldsymbol\phi$와 무관합니다. 따라서 $\mathcal L$이 오른 만큼 KL이 줄고, KL $\ge0$이라 $\mathcal L$은 $\ln p$를 넘지 못합니다.` },
      { sec: '19.2d', type: 'num', lv: 2, q: R`$q=\N(\mu,\sigma^2)$, $\mu=1$, $\sigma=0.5$, $f(z)=z^2$이다. 재매개변수화 $z=\sigma\epsilon+\mu$에서 잡음 표본 $\epsilon=-0.6$ 하나로 구한 $\partial f/\partial\sigma$는?`, ans: '-0.84', ansTex: R`2z\epsilon=-0.84`,
        sol: R`$z=1+0.5\times(-0.6)=0.7$, $\partial f/\partial\sigma=\frac{\partial f}{\partial z}\frac{\partial z}{\partial\sigma}=2z\cdot\epsilon=2(0.7)(-0.6)=-0.84$. 정확한 기울기는 $\partial(\mu^2+\sigma^2)/\partial\sigma=2\sigma=1$이고, 한 표본은 틀려도 평균은 이 값으로 갑니다(불편).` },
      { sec: '19.2d', type: 'open', lv: 3, proof: true, q: R`(1) $\mathbf z\sim q(\mathbf z\mid\mathbf x,\boldsymbol\phi)$를 직접 뽑으면 왜 역전파로 $\boldsymbol\phi$에 대한 기울기를 얻을 수 없는지 설명하고 (2) $\mathbf z=\boldsymbol\sigma\odot\boldsymbol\epsilon+\boldsymbol\mu$ ($\boldsymbol\epsilon\sim\N(\mathbf 0,\mathbf I)$, $\boldsymbol\mu=\boldsymbol\mu(\mathbf x,\boldsymbol\phi)$, $\boldsymbol\sigma=\boldsymbol\sigma(\mathbf x,\boldsymbol\phi)$: 인코더 출력)로 쓰면 $\nabla_{\boldsymbol\phi}\E_{q(\mathbf z\mid\mathbf x,\boldsymbol\phi)}[f(\mathbf z)]=\E_{\boldsymbol\epsilon}[\nabla_{\boldsymbol\phi} f(\boldsymbol\sigma\odot\boldsymbol\epsilon+\boldsymbol\mu)]$가 되어 표본 평균이 불편 추정량임을 보이고 (3) $f(z)=z^2$, $q=\N(\mu,\sigma^2)$에서 확인하세요.`,
        sol: R`(1) 뽑은 $\mathbf z$는 역전파에서 상수로 취급되어 $\nabla_{\boldsymbol\phi} f(\mathbf z)=\mathbf 0$입니다. 그러나 참 기울기 $\nabla_{\boldsymbol\phi}\int f(\mathbf z)q(\mathbf z\mid\mathbf x,\boldsymbol\phi)d\mathbf z=\int f(\mathbf z)\nabla_{\boldsymbol\phi} q(\mathbf z\mid\mathbf x,\boldsymbol\phi)d\mathbf z$는 분포가 $\boldsymbol\phi$에 의존해서 생기는 것이라 0이 아닙니다. 표본 추출 노드가 이 의존성을 끊습니다.
(2) $z_j=\sigma_j\epsilon_j+\mu_j\sim\N(\mu_j,\sigma_j^2)$이므로 $\E_{q(\mathbf z\mid\mathbf x,\boldsymbol\phi)}[f(\mathbf z)]=\E_{\boldsymbol\epsilon}[f(\boldsymbol\sigma\odot\boldsymbol\epsilon+\boldsymbol\mu)]$. 이제 기댓값의 분포 $\N(\mathbf 0,\mathbf I)$가 $\boldsymbol\phi$와 무관하므로 미분을 적분 안으로 넣어 $\E_{\boldsymbol\epsilon}[\nabla_{\boldsymbol\phi} f(\cdot)]$. 각 표본의 기울기 $\sum_j\frac{\partial f}{\partial z_j}\big(\frac{\partial\mu_j}{\partial\boldsymbol\phi}+\epsilon_j\frac{\partial\sigma_j}{\partial\boldsymbol\phi}\big)$의 기댓값이 참 기울기이므로, 독립 표본 $L$개의 평균도 기댓값이 같습니다(분산은 $1/L$배).
(3) $\E[z^2]=\mu^2+\sigma^2$, 참 기울기 $(2\mu,\ 2\sigma)$. 표본 기울기 $(2(\sigma\epsilon+\mu),\ 2(\sigma\epsilon+\mu)\epsilon)$의 기댓값은 $\E[\epsilon]=0$, $\E[\epsilon^2]=1$에서 $(2\mu,\ 2\sigma)$. 일치합니다.`,
        rubric: R`- 표본을 상수로 보면 기울기가 0이 되지만 참 기울기는 분포의 $\boldsymbol\phi$ 의존성에서 나온다는 설명 (3점)\n- 변수 변환으로 기댓값을 $\boldsymbol\epsilon$에 대한 것으로 바꾸고 미분과 기댓값을 교환해 불편성을 보임 (4점)\n- $f(z)=z^2$에서 두 기울기의 기댓값이 $(2\mu,2\sigma)$로 일치함을 계산 (3점)` },
      { sec: '19.2e', type: 'num', lv: 2, q: R`인코더가 $\boldsymbol\mu=(1,\ 0)$, $\boldsymbol\sigma^2=(1,\ 0.5)$를 냈을 때 VAE 손실의 KL 항 $D_{\mathrm{KL}}\big(q\Vert\N(\mathbf 0,\mathbf I)\big)$ (nats)은? (소수 셋째 자리)`, ans: '(0.5+ln(2))/2', ansTex: R`\tfrac12(0.5+\ln2)\approx0.597`,
        sol: R`1번 차원: $1+1-\ln1-1=1$. 2번 차원: $0+0.5-\ln0.5-1=-0.5+\ln2=0.1931$. 합의 절반 $\frac12(1.1931)=0.597$.` },
      { sec: '19.2e', type: 'open', lv: 2, q: R`가우시안 인코더와 가우시안 디코더 $p(\mathbf x\mid\mathbf z,\mathbf w)=\N(\mathbf x\mid\mathbf y(\mathbf z,\mathbf w),s^2\mathbf I)$를 쓰는 VAE에서, 자료점 하나에 대한 손실(음의 ELBO)을 재매개변수화 표본 하나로 쓰고, 학습 한 단계와 학습 뒤의 생성 절차를 순서대로 설명하세요.`,
        sol: R`손실: $\mathbf z=\boldsymbol\sigma(\mathbf x)\odot\boldsymbol\epsilon+\boldsymbol\mu(\mathbf x)$, $\boldsymbol\epsilon\sim\N(\mathbf 0,\mathbf I)$로
$$-\mathcal L\approx\frac1{2s^2}\lVert\mathbf x-\mathbf y(\mathbf z,\mathbf w)\rVert^2+\frac D2\ln(2\pi s^2)+\frac12\sum_j(\mu_j^2+\sigma_j^2-\ln\sigma_j^2-1).$$
학습 한 단계: (1) 인코더로 $\boldsymbol\mu$와 $\ln\boldsymbol\sigma^2$ 계산 (2) $\boldsymbol\epsilon$을 뽑아 $\mathbf z$ 구성 (3) 디코더 출력과 손실 계산 (4) 역전파로 $\mathbf w$와 $\boldsymbol\phi$를 함께 갱신. $\boldsymbol\epsilon$ 노드로는 기울기를 보내지 않습니다.
생성: 인코더 없이 $\mathbf z\sim\N(\mathbf 0,\mathbf I)$를 뽑아 $\mathbf y(\mathbf z,\mathbf w)$를 출력합니다. KL 항이 코드들을 사전분포 근처로 모아 두었으므로 사전분포에서 뽑은 $\mathbf z$도 의미 있는 출력으로 디코딩됩니다.` },
    ],
  });

  EM.proofs.push(
  { ch: 'ch19', id: 'm19-linae-pca', title: '선형 오토인코더의 최적해는 주부분공간 사영이다', keys: ['선형 오토인코더와 PCA'],
    tags: 'linear autoencoder PCA principal subspace eigenvalue projection SVD 선형 오토인코더 주성분 분석 주부분공간 고윳값 사영',
    stmt: R`계수가 $M$ 이하인 $D\times D$ 행렬 $\mathbf A$와 벡터 $\mathbf b$에 대해 $E=\frac12\sum_n\lVert\mathbf A\mathbf x_n+\mathbf b-\mathbf x_n\rVert^2$의 최솟값은 $\frac N2\sum_{i>M}\lambda_i$이고, $\mathbf A=\mathbf U_M\mathbf U_M^T$, $\mathbf b=(\mathbf I-\mathbf A)\bar{\mathbf x}$에서 얻는다($\lambda_i$, $\mathbf u_i$: 공분산 $\mathbf S$의 고윳값과 단위 고유벡터, 큰 순서). 선형 오토인코더의 출력 $\mathbf W^{(2)}(\mathbf W^{(1)}\mathbf x+\mathbf b^{(1)})+\mathbf b^{(2)}$은 바로 이 꼴이다.`,
    body: R`
**1단계: 편향.** $\mathbf b$로 미분해 0으로 두면 $\sum_n(\mathbf A\mathbf x_n+\mathbf b-\mathbf x_n)=\mathbf 0$, 곧 $\mathbf b=(\mathbf I-\mathbf A)\bar{\mathbf x}$. 대입하면 $\mathbf c_n=\mathbf x_n-\bar{\mathbf x}$로 $\mathbf A\mathbf x_n+\mathbf b-\mathbf x_n=\mathbf A\mathbf c_n-\mathbf c_n$이므로, 중심화한 자료에서 $\frac12\sum_n\lVert\mathbf c_n-\mathbf A\mathbf c_n\rVert^2$을 최소화하면 됩니다.

**2단계: 부분공간을 정하면 직교 사영이 최선.** $\mathbf A$의 치역은 차원이 $M$ 이하이므로 그것을 포함하는 $M$차원 부분공간의 정규직교 기저 $\mathbf V\in\mathbb R^{D\times M}$ ($\mathbf V^T\mathbf V=\mathbf I$)를 잡습니다. $\mathbf A\mathbf c_n$은 이 부분공간의 점이고, 부분공간의 점 $\mathbf p$에 대해 피타고라스 정리로
$$\lVert\mathbf c-\mathbf p\rVert^2=\lVert\mathbf c-\mathbf V\mathbf V^T\mathbf c\rVert^2+\lVert\mathbf V\mathbf V^T\mathbf c-\mathbf p\rVert^2\ge\lVert\mathbf c-\mathbf V\mathbf V^T\mathbf c\rVert^2$$
(첫 벡터는 부분공간에 수직, 둘째는 부분공간 안). 따라서
$$E\ge\frac12\sum_n\big(\lVert\mathbf c_n\rVert^2-\lVert\mathbf V^T\mathbf c_n\rVert^2\big)=\frac N2\Big(\operatorname{tr}\mathbf S-\operatorname{tr}(\mathbf V^T\mathbf S\mathbf V)\Big),$$
여기서 $\sum_n\lVert\mathbf V^T\mathbf c_n\rVert^2=\operatorname{tr}\big(\mathbf V^T\sum_n\mathbf c_n\mathbf c_n^T\mathbf V\big)=N\operatorname{tr}(\mathbf V^T\mathbf S\mathbf V)$.

**3단계: 분산이 큰 방향 고르기.** $\mathbf S=\sum_i\lambda_i\mathbf u_i\mathbf u_i^T$이므로 $\operatorname{tr}(\mathbf V^T\mathbf S\mathbf V)=\sum_i\lambda_ia_i$, $a_i=\lVert\mathbf V^T\mathbf u_i\rVert^2$. $a_i$는 단위벡터 $\mathbf u_i$를 부분공간에 사영한 길이의 제곱이라 $0\le a_i\le1$이고, $\mathbf U=[\mathbf u_1\cdots\mathbf u_D]$가 직교행렬이므로 $\sum_ia_i=\lVert\mathbf V^T\mathbf U\rVert_F^2=\lVert\mathbf V\rVert_F^2=M$. 그러면
$$\sum_{i\le M}\lambda_i-\sum_i\lambda_ia_i=\sum_{i\le M}\lambda_i(1-a_i)-\sum_{i>M}\lambda_ia_i\ge\lambda_M\sum_{i\le M}(1-a_i)-\lambda_M\sum_{i>M}a_i=\lambda_M\Big(M-\sum_ia_i\Big)=0.$$
곧 $\operatorname{tr}(\mathbf V^T\mathbf S\mathbf V)\le\lambda_1+\dots+\lambda_M$이고, 등호는 $\mathbf V$가 $\mathbf u_1,\dots,\mathbf u_M$을 펼칠 때입니다. 합치면 $E\ge\frac N2\big(\sum_i\lambda_i-\sum_{i\le M}\lambda_i\big)=\frac N2\sum_{i>M}\lambda_i$이고, $\mathbf A=\mathbf U_M\mathbf U_M^T$가 이 값을 냅니다.

**4단계: 망의 모수는 유일하지 않다.** $\mathbf W^{(1)}=\mathbf C\mathbf U_M^T$, $\mathbf W^{(2)}=\mathbf U_M\mathbf C^{-1}$ ($\mathbf C$: 임의의 가역 행렬)이면 $\mathbf W^{(2)}\mathbf W^{(1)}=\mathbf U_M\mathbf U_M^T$로 같은 최적해입니다. 은닉 유닛 $\mathbf z=\mathbf C\mathbf U_M^T\mathbf c$는 주성분 좌표를 $\mathbf C$로 섞은 것이라 직교하지도, 분산 순으로 정렬되지도 않습니다.`,
    note: R`은닉 유닛에 비선형 활성화를 넣은 2층 망도 최소 오차 해는 같은 사영입니다(Bourlard와 Kamp, 1988). 비선형 차원 축소에는 병목 앞뒤에 비선형 은닉층이 더 필요합니다.` },

  { ch: 'ch19', id: 'm19-soft-threshold', title: 'L1 벌점의 해는 연성 임계값이다', keys: ['희소 오토인코더'],
    tags: 'sparse autoencoder L1 penalty soft thresholding proximal sparsity 희소 오토인코더 연성 임계값 희소성 근접 사상',
    stmt: R`$\lambda>0$일 때 $g(z)=\frac12(z-a)^2+\lambda\lvert z\rvert$의 유일한 최소점은 $z^\star=\operatorname{sign}(a)\max(\lvert a\rvert-\lambda,0)$이고, $\lvert a\rvert\le\lambda$이면 $z^\star=0$이다. 반면 $h(z)=\frac12(z-a)^2+\frac\lambda2z^2$의 최소점 $a/(1+\lambda)$는 $a\ne0$이면 0이 아니다.`,
    body: R`
$g$는 강볼록인 이차식과 볼록인 $\lvert z\rvert$의 합이라 강볼록이고 최소점이 하나입니다. 최소점에서는 0이 부분기울기 집합(subdifferential)에 들어가야 합니다: $0\in z-a+\lambda\,\partial\lvert z\rvert$, 여기서 $\partial\lvert z\rvert=\{\operatorname{sign}z\}$ ($z\ne0$), $[-1,1]$ ($z=0$).
- $z>0$: $z-a+\lambda=0$에서 $z=a-\lambda$. $z>0$과 맞으려면 $a>\lambda$.
- $z<0$: $z=a+\lambda$. $z<0$과 맞으려면 $a<-\lambda$.
- $z=0$: $0\in-a+\lambda[-1,1]$, 곧 $\lvert a\rvert\le\lambda$.

세 경우를 합치면 $z^\star=\operatorname{sign}(a)\max(\lvert a\rvert-\lambda,0)$입니다.

$L_2$: $h'(z)=z-a+\lambda z=0$에서 $z=a/(1+\lambda)$.

**차이의 원인.** 0 근처에서 $L_1$ 벌점의 기울기는 $z$가 아무리 작아도 $\pm\lambda$로 일정하므로, 자료항이 끌어당기는 힘 $\lvert a\rvert$가 $\lambda$보다 작으면 $z$가 0에 머뭅니다. $L_2$ 벌점의 기울기 $\lambda z$는 $z\to0$이면 사라지므로 아무리 작은 $a$라도 0이 아닌 해를 줍니다. 희소 오토인코더에서는 이 일정한 힘이 은닉 활성화 $z_k$에 표본마다 걸려, 대부분의 유닛을 정확히 꺼 둡니다.`,
    note: R`이 연산을 $L_1$ 노름의 근접 사상(proximal operator)이라 하며, 라쏘 회귀를 좌표마다 풀 때도 같은 식이 나옵니다.` },

  { ch: 'ch19', id: 'm19-tweedie', title: '최적 디노이저는 점수로 쓸 수 있다 (트위디 공식)', keys: ['디노이징과 점수'],
    tags: 'denoising autoencoder score matching Tweedie conditional mean diffusion 디노이징 오토인코더 점수 매칭 트위디 조건부 평균 확산',
    stmt: R`$\mathbf x\sim p$, $\boldsymbol\epsilon\sim\N(\mathbf 0,\mathbf I)$가 독립이고 $\widetilde{\mathbf x}=\mathbf x+\sigma\boldsymbol\epsilon$일 때, $\E\lVert\mathbf y(\widetilde{\mathbf x})-\mathbf x\rVert^2$를 최소로 하는 함수는 $\mathbf y^\star(\widetilde{\mathbf x})=\E[\mathbf x\mid\widetilde{\mathbf x}]$이고, 이는 $\widetilde{\mathbf x}+\sigma^2\nabla_{\widetilde{\mathbf x}}\ln p_\sigma(\widetilde{\mathbf x})$와 같다. $p_\sigma(\widetilde{\mathbf x})=\int\N(\widetilde{\mathbf x}\mid\mathbf x,\sigma^2\mathbf I)p(\mathbf x)\,d\mathbf x$.`,
    body: R`
**1단계: 제곱 오차의 최소점은 조건부 평균.** $\E\lVert\mathbf y(\widetilde{\mathbf x})-\mathbf x\rVert^2=\E_{\widetilde{\mathbf x}}\big[\E[\lVert\mathbf y(\widetilde{\mathbf x})-\mathbf x\rVert^2\mid\widetilde{\mathbf x}]\big]$이므로 $\widetilde{\mathbf x}$마다 안쪽을 최소화하면 됩니다. $\mathbf m=\E[\mathbf x\mid\widetilde{\mathbf x}]$를 더하고 빼면
$$\E[\lVert\mathbf y-\mathbf x\rVert^2\mid\widetilde{\mathbf x}]=\lVert\mathbf y-\mathbf m\rVert^2+2(\mathbf y-\mathbf m)^T\E[\mathbf m-\mathbf x\mid\widetilde{\mathbf x}]+\E[\lVert\mathbf m-\mathbf x\rVert^2\mid\widetilde{\mathbf x}].$$
가운데 항은 $\E[\mathbf m-\mathbf x\mid\widetilde{\mathbf x}]=\mathbf 0$이라 사라지고, 마지막 항은 $\mathbf y$와 무관합니다. 따라서 $\mathbf y=\mathbf m$이 최소점입니다.

**2단계: 가우시안 밀도의 기울기.** $\N(\widetilde{\mathbf x}\mid\mathbf x,\sigma^2\mathbf I)\propto\exp\big(-\lVert\widetilde{\mathbf x}-\mathbf x\rVert^2/2\sigma^2\big)$이므로
$$\nabla_{\widetilde{\mathbf x}}\N(\widetilde{\mathbf x}\mid\mathbf x,\sigma^2\mathbf I)=\frac{\mathbf x-\widetilde{\mathbf x}}{\sigma^2}\N(\widetilde{\mathbf x}\mid\mathbf x,\sigma^2\mathbf I).$$
적분 안으로 미분을 넣으면
$$\nabla\ln p_\sigma(\widetilde{\mathbf x})=\frac{\nabla p_\sigma(\widetilde{\mathbf x})}{p_\sigma(\widetilde{\mathbf x})}=\frac1{\sigma^2}\int(\mathbf x-\widetilde{\mathbf x})\,\frac{\N(\widetilde{\mathbf x}\mid\mathbf x,\sigma^2\mathbf I)\,p(\mathbf x)}{p_\sigma(\widetilde{\mathbf x})}\,d\mathbf x.$$
베이즈 정리로 분수는 $p(\mathbf x\mid\widetilde{\mathbf x})$이므로 적분은 $\E[\mathbf x\mid\widetilde{\mathbf x}]-\widetilde{\mathbf x}$입니다. 곧
$$\nabla\ln p_\sigma(\widetilde{\mathbf x})=\frac{\E[\mathbf x\mid\widetilde{\mathbf x}]-\widetilde{\mathbf x}}{\sigma^2}\quad\Longleftrightarrow\quad\E[\mathbf x\mid\widetilde{\mathbf x}]=\widetilde{\mathbf x}+\sigma^2\nabla\ln p_\sigma(\widetilde{\mathbf x}).$$

**해석.** 디노이징 오토인코더의 학습 목표 $\sum_n\lVert\mathbf y(\widetilde{\mathbf x}_n)-\mathbf x_n\rVert^2$는 1단계 기댓값의 표본 버전이므로, 충분히 유연한 망은 $\mathbf y^\star$를 근사하고 잔차 $(\mathbf y(\widetilde{\mathbf x})-\widetilde{\mathbf x})/\sigma^2$는 $p_\sigma$의 점수를 근사합니다. 이 방향은 밀도가 높은 곳, 곧 자료 매니폴드 쪽을 가리킵니다. 예: $p=\N(0,1)$, $\sigma^2=0.25$이면 $p_\sigma=\N(0,1.25)$, $\E[x\mid\tilde x]=\tilde x-0.25\,\tilde x/1.25=0.8\,\tilde x$.`,
    note: R`이 관계를 디노이징 점수 매칭(denoising score matching, Vincent 2011)이라 하며, 여러 잡음 수준의 디노이저를 학습하는 확산 모델의 출발점입니다.` },

  { ch: 'ch19', id: 'm19-elbo', title: 'ELBO 분해와 옌센 부등식', keys: ['ELBO 분해'],
    tags: 'ELBO evidence lower bound KL divergence Jensen variational inference posterior EM 증거 하한 KL 발산 옌센 변분 추론 사후분포',
    stmt: R`사후분포가 0이 아닌 곳에서 양수인 아무 분포 $q(\mathbf z\mid\mathbf x,\boldsymbol\phi)$ (아래에서는 줄여 $q(\mathbf z)$)에 대해 $\ln p(\mathbf x\mid\mathbf w)=\mathcal L(\mathbf w,\boldsymbol\phi)+D_{\mathrm{KL}}\big(q\Vert p(\mathbf z\mid\mathbf x,\mathbf w)\big)$, $\mathcal L(\mathbf w,\boldsymbol\phi)=\E_q\big[\ln\{p(\mathbf x,\mathbf z\mid\mathbf w)/q(\mathbf z)\}\big]$이다. 따라서 $\mathcal L\le\ln p(\mathbf x\mid\mathbf w)$이고, 등호는 $q=p(\mathbf z\mid\mathbf x,\mathbf w)$일 때만 성립한다.`,
    body: R`
**분해.** 두 항을 더하면 로그 안의 $q$가 약분됩니다.
$$\mathcal L+D_{\mathrm{KL}}=\E_q\Big[\ln\frac{p(\mathbf x,\mathbf z\mid\mathbf w)}{q(\mathbf z)}+\ln\frac{q(\mathbf z)}{p(\mathbf z\mid\mathbf x,\mathbf w)}\Big]=\E_q\Big[\ln\frac{p(\mathbf x,\mathbf z\mid\mathbf w)}{p(\mathbf z\mid\mathbf x,\mathbf w)}\Big]=\E_q\big[\ln p(\mathbf x\mid\mathbf w)\big]=\ln p(\mathbf x\mid\mathbf w).$$
셋째 등호는 곱의 규칙 $p(\mathbf x,\mathbf z\mid\mathbf w)=p(\mathbf z\mid\mathbf x,\mathbf w)p(\mathbf x\mid\mathbf w)$, 마지막은 $\ln p(\mathbf x\mid\mathbf w)$가 $\mathbf z$와 무관하고 $q$의 합이 1이기 때문입니다. 슬라이드의 유도(식 2.5–2.8)는 이것을 거꾸로 따라간 것입니다.

**하한.** KL 발산은 0 이상이고 두 분포가 같을 때만 0이므로(5단원) $\mathcal L\le\ln p(\mathbf x\mid\mathbf w)$, 등호는 $q=p(\mathbf z\mid\mathbf x,\mathbf w)$일 때만입니다.

**옌센 부등식으로 직접.** $r(\mathbf z)=p(\mathbf x,\mathbf z\mid\mathbf w)/q(\mathbf z)$라 두면 $\E_q[r]=\int p(\mathbf x,\mathbf z\mid\mathbf w)\,d\mathbf z=p(\mathbf x\mid\mathbf w)$. $\ln$이 오목하므로
$$\ln p(\mathbf x\mid\mathbf w)=\ln\E_q[r]\ge\E_q[\ln r]=\mathcal L.$$
옌센 부등식의 등호는 $r$이 $q$ 아래서 상수일 때, 곧 $q(\mathbf z)\propto p(\mathbf x,\mathbf z\mid\mathbf w)\propto p(\mathbf z\mid\mathbf x,\mathbf w)$일 때이므로 분해식의 등호 조건과 같습니다. 분해식은 옌센 부등식의 틈이 정확히 $D_{\mathrm{KL}}(q\Vert p(\mathbf z\mid\mathbf x,\mathbf w))$임을 알려 줍니다.

**최적화에 주는 뜻.** $\mathbf w$를 고정하면 $\ln p(\mathbf x\mid\mathbf w)$는 상수이므로, $q$(인코더 모수 $\boldsymbol\phi$)에 대한 $\mathcal L$의 최대화는 KL의 최소화와 같습니다. EM의 E 단계는 $q$를 사후분포로 두어 틈을 정확히 0으로 만드는 경우입니다.`,
    note: R`$D_{\mathrm{KL}}(q\Vert p)$에서 기댓값은 $q$에 대해 취하므로, $q$에서 표본을 뽑을 수 있으면 몬테카를로로 계산됩니다. 반대 방향 $D_{\mathrm{KL}}(p\Vert q)$는 계산할 수 없는 사후분포에 대한 기댓값이라 쓰지 않습니다.` },

  { ch: 'ch19', id: 'm19-elbo-rk', title: 'ELBO는 재구성 항에서 사전분포와의 KL을 뺀 것', keys: ['ELBO = 재구성 − KL'],
    tags: 'ELBO reconstruction term KL regularizer prior VAE loss Gaussian decoder 재구성 항 KL 규제 사전분포 VAE 손실',
    stmt: R`$\mathcal L(\mathbf w,\boldsymbol\phi)=\E_{q(\mathbf z\mid\mathbf x,\boldsymbol\phi)}\big[\ln p(\mathbf x\mid\mathbf z,\mathbf w)\big]-D_{\mathrm{KL}}\big(q(\mathbf z\mid\mathbf x,\boldsymbol\phi)\Vert p(\mathbf z)\big)$. 디코더가 $\N(\mathbf x\mid\mathbf y(\mathbf z,\mathbf w),s^2\mathbf I)$이면 재구성 항은 $-\frac1{2s^2}\E_q\lVert\mathbf x-\mathbf y(\mathbf z,\mathbf w)\rVert^2$에 상수를 더한 것이다.`,
    body: R`
곱의 규칙 $p(\mathbf x,\mathbf z\mid\mathbf w)=p(\mathbf x\mid\mathbf z,\mathbf w)\,p(\mathbf z)$를 ELBO의 정의에 넣으면
$$\mathcal L=\E_q\Big[\ln p(\mathbf x\mid\mathbf z,\mathbf w)+\ln\frac{p(\mathbf z)}{q(\mathbf z\mid\mathbf x,\boldsymbol\phi)}\Big]=\E_q\big[\ln p(\mathbf x\mid\mathbf z,\mathbf w)\big]-\E_q\Big[\ln\frac{q(\mathbf z\mid\mathbf x,\boldsymbol\phi)}{p(\mathbf z)}\Big],$$
둘째 기댓값이 정의대로 $D_{\mathrm{KL}}(q\Vert p(\mathbf z))$입니다.

**가우시안 디코더.** $\ln\N(\mathbf x\mid\mathbf y,s^2\mathbf I)=-\frac1{2s^2}\lVert\mathbf x-\mathbf y\rVert^2-\frac D2\ln(2\pi s^2)$이므로 재구성 항은 제곱 재구성 오차의 기댓값에 $-\frac1{2s^2}$을 곱하고 상수를 더한 것입니다. $q$가 한 점 $\mathbf z=\mathbf F_1(\mathbf x)$에 몰리면 이것은 19.1절의 오토인코더 오차 그 자체입니다.

**한 항만 남기면.**
- 재구성 항만 최대화: $\E_q[\ln p(\mathbf x\mid\mathbf z)]\le\max_{\mathbf z}\ln p(\mathbf x\mid\mathbf z)$이고, $q$를 그 최대점에 몰수록(분산 → 0) 이 상한에 가까워집니다. 결정론적 오토인코더가 되어 코드 사이에 빈 곳이 남습니다.
- KL 항만 최소화: $D_{\mathrm{KL}}(q\Vert p(\mathbf z))\ge0$은 모든 $\mathbf x$에서 $q(\mathbf z\mid\mathbf x)=p(\mathbf z)$일 때 0이 됩니다. 이때 코드는 $\mathbf x$와 무관해 정보를 전혀 담지 않습니다.

두 항을 함께 최대화하면 코드는 입력을 구별할 만큼 퍼져 있되 사전분포 근처에 모이고, 이것이 슬라이드 18의 세 그림의 차이입니다.`,
    note: R`두 분해 $\ln p(\mathbf x)-D_{\mathrm{KL}}(q\Vert p(\mathbf z\mid\mathbf x))$와 $\E_q[\ln p(\mathbf x\mid\mathbf z)]-D_{\mathrm{KL}}(q\Vert p(\mathbf z))$는 같은 값입니다. 앞의 것은 하한의 뜻을, 뒤의 것은 계산 방법을 보여 줍니다.` },

  { ch: 'ch19', id: 'm19-reparam', title: '재매개변수화 기울기는 불편 추정량이다', keys: ['재매개변수화 기법'],
    tags: 'reparameterization trick unbiased gradient Monte Carlo backpropagation VAE 재매개변수화 불편 기울기 몬테카를로 역전파',
    stmt: R`$\boldsymbol\epsilon\sim\N(\mathbf 0,\mathbf I)$, $\boldsymbol\mu=\boldsymbol\mu(\mathbf x,\boldsymbol\phi)$, $\boldsymbol\sigma=\boldsymbol\sigma(\mathbf x,\boldsymbol\phi)$ (인코더 출력), $\mathbf z=\boldsymbol\sigma\odot\boldsymbol\epsilon+\boldsymbol\mu$이면 $\mathbf z\sim\N(\boldsymbol\mu,\operatorname{diag}\boldsymbol\sigma^2)$이고, $f$가 미분 가능하며 미분과 적분의 순서를 바꿀 수 있으면 $\nabla_{\boldsymbol\phi}\E_{q(\mathbf z\mid\mathbf x,\boldsymbol\phi)}[f(\mathbf z)]=\E_{\boldsymbol\epsilon}\big[\nabla_{\boldsymbol\phi} f(\boldsymbol\sigma\odot\boldsymbol\epsilon+\boldsymbol\mu)\big]$이다. 따라서 $\frac1L\sum_l\nabla_{\boldsymbol\phi} f(\boldsymbol\sigma\odot\boldsymbol\epsilon^{(l)}+\boldsymbol\mu)$는 불편 추정량이다.`,
    body: R`
**1. 분포.** $\epsilon_j$들이 독립인 표준 정규이므로 $z_j=\sigma_j\epsilon_j+\mu_j$는 서로 독립이고 $\E[z_j]=\mu_j$, $\operatorname{var}[z_j]=\sigma_j^2$인 가우시안입니다(가우시안의 일차 변환). 밀도의 변수변환 $q(\mathbf z)=\N(\boldsymbol\epsilon)\prod_j\sigma_j^{-1}$로 확인해도 같습니다.

**2. 기댓값 옮기기.** 같은 분포이므로 $\E_{q(\mathbf z\mid\mathbf x,\boldsymbol\phi)}[f(\mathbf z)]=\E_{\boldsymbol\epsilon}\big[f(\mathbf g(\boldsymbol\epsilon,\boldsymbol\phi))\big]$, $\mathbf g(\boldsymbol\epsilon,\boldsymbol\phi)=\boldsymbol\sigma\odot\boldsymbol\epsilon+\boldsymbol\mu$.

**3. 미분과 기댓값 교환.** 이제 적분의 가중치 $\N(\boldsymbol\epsilon\mid\mathbf 0,\mathbf I)$는 $\boldsymbol\phi$와 무관하므로
$$\nabla_{\boldsymbol\phi}\int f(\mathbf g(\boldsymbol\epsilon,\boldsymbol\phi))\N(\boldsymbol\epsilon)\,d\boldsymbol\epsilon=\int\nabla_{\boldsymbol\phi} f(\mathbf g(\boldsymbol\epsilon,\boldsymbol\phi))\,\N(\boldsymbol\epsilon)\,d\boldsymbol\epsilon=\E_{\boldsymbol\epsilon}\big[\nabla_{\boldsymbol\phi} f(\mathbf g(\boldsymbol\epsilon,\boldsymbol\phi))\big].$$
연쇄 법칙으로 $\nabla_{\boldsymbol\phi} f(\mathbf g(\boldsymbol\epsilon,\boldsymbol\phi))=\sum_j\frac{\partial f}{\partial z_j}\Big(\frac{\partial\mu_j}{\partial\boldsymbol\phi}+\epsilon_j\frac{\partial\sigma_j}{\partial\boldsymbol\phi}\Big)$이고, 이것이 역전파가 계산하는 값입니다.

**4. 불편성.** 표본 하나의 기울기의 기댓값이 참 기울기이므로, 독립 표본 $L$개의 평균도 기댓값이 참 기울기이고(불편) 분산은 $1/L$배입니다.

**5. 직접 뽑으면 안 되는 이유.** $\mathbf z\sim q(\mathbf z\mid\mathbf x,\boldsymbol\phi)$를 뽑아 상수로 두면 $\nabla_{\boldsymbol\phi} f(\mathbf z)=\mathbf 0$입니다. 그러나 참 기울기는 $\nabla_{\boldsymbol\phi}\int f(\mathbf z)q(\mathbf z\mid\mathbf x,\boldsymbol\phi)d\mathbf z=\int f(\mathbf z)\nabla_{\boldsymbol\phi} q(\mathbf z\mid\mathbf x,\boldsymbol\phi)d\mathbf z$로, 분포의 $\boldsymbol\phi$ 의존성에서 나옵니다. 재매개변수화는 그 의존성을 $\mathbf g$ 안으로 옮겨 역전파가 볼 수 있게 합니다.

**확인.** $f(z)=z^2$: 참 기울기 $\nabla_{(\mu,\sigma)}(\mu^2+\sigma^2)=(2\mu,2\sigma)$. 표본 기울기 $(2(\sigma\epsilon+\mu),\ 2(\sigma\epsilon+\mu)\epsilon)$의 기댓값은 $(2\mu,\ 2\mu\E[\epsilon]+2\sigma\E[\epsilon^2])=(2\mu,2\sigma)$.`,
    note: R`점수 함수 추정량 $\E_q[f\,\nabla_{\boldsymbol\phi}\ln q(\mathbf z\mid\mathbf x,\boldsymbol\phi)]$도 불편이지만 분산이 커서, 미분 가능한 연속 잠재 변수에는 재매개변수화가 선호됩니다.` },

  { ch: 'ch19', id: 'm19-gauss-kl', title: '대각 가우시안과 표준 정규분포의 KL 발산', keys: ['가우시안 KL'],
    tags: 'Gaussian KL divergence closed form VAE regularizer standard normal prior 가우시안 KL 발산 닫힌 형태 표준 정규 사전분포',
    stmt: R`$D_{\mathrm{KL}}\big(\N(\mu,\sigma^2)\Vert\N(0,1)\big)=\frac12(\mu^2+\sigma^2-\ln\sigma^2-1)$이고, 성분이 독립인 대각 가우시안이면 성분별 값의 합이다. 각 항은 0 이상이며 $\mu=0$, $\sigma^2=1$일 때만 0이다.`,
    body: R`
**1차원.** $q=\N(\mu,\sigma^2)$, $p=\N(0,1)$이면
$$\ln q(z)=-\tfrac12\ln(2\pi\sigma^2)-\frac{(z-\mu)^2}{2\sigma^2},\qquad\ln p(z)=-\tfrac12\ln(2\pi)-\frac{z^2}2.$$
$q$ 아래에서 $\E[(z-\mu)^2]=\sigma^2$, $\E[z^2]=\mu^2+\sigma^2$이므로
$$D_{\mathrm{KL}}(q\Vert p)=\E_q[\ln q-\ln p]=-\tfrac12\ln\sigma^2-\tfrac12+\tfrac12(\mu^2+\sigma^2)=\tfrac12\big(\mu^2+\sigma^2-\ln\sigma^2-1\big).$$

**대각 가우시안.** $q(\mathbf z)=\prod_jq_j(z_j)$, $p(\mathbf z)=\prod_jp_j(z_j)$이면 $\ln\frac{q}{p}=\sum_j\ln\frac{q_j(z_j)}{p_j(z_j)}$이고 각 항의 기댓값은 $z_j$의 주변분포에만 의존하므로 $D_{\mathrm{KL}}(q\Vert p)=\sum_jD_{\mathrm{KL}}(q_j\Vert p_j)$입니다.

**비음성.** $\ln t\le t-1$ ($t>0$, 등호는 $t=1$)에서 $\sigma^2-\ln\sigma^2-1\ge0$이고 등호는 $\sigma^2=1$일 때. $\mu^2\ge0$은 $\mu=0$일 때만 0. 따라서 각 항은 0 이상이고 $\N(0,1)$과 같을 때만 0입니다.

**예.** $\mu=0.5$, $\sigma^2=0.25$: $\frac12(0.25+0.25+1.3863-1)=0.4431$.`,
    note: R`$\sigma^2\to0$이면 $-\ln\sigma^2\to\infty$이므로 KL 항은 인코더 분포가 한 점으로 줄어드는 것(결정론적 오토인코더로 돌아가는 것)을 막습니다.` },
  );
})();
