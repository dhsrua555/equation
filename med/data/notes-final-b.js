/* 요약 노트 — 기말고사 대비 세트(★)의 18·19·20 항목. notes-final-a.js가 만든 세트 fx(0 출제 유형, 15·16·17) 뒤에 이어 붙입니다.
   내용과 기호는 m18–m20을 따릅니다. */
window.EM = window.EM || { chapters: [], exams: [] };
EM.notes = EM.notes || [];
(function () {
  const R = String.raw;
  // notes-final-a.js가 먼저 실렸으면 그 세트에, 그 파일이 빠졌을 때만 같은 세트를 새로 만들어 붙입니다
  let S = EM.notes.find((s) => s.id === 'fx');
  if (!S) {
    S = { id: 'fx', mark: '★', title: '기말고사 대비 요약 노트', short: '기말 대비', meta: '15–20단원 · 중간고사 출제 유형에 맞춘 시험 직전 정리', problems: [] };
    EM.notes.unshift(S);
  }
  S.problems.push(
    { id: 'x18', label: '18', title: '정규화 흐름', where: 'Bishop §18.1–18.3',
      secs: ['ch18:18.0', 'ch18:18.0b', 'ch18:18.1', 'ch18:18.1b', 'ch18:18.1c', 'ch18:18.2', 'ch18:18.2b', 'ch18:18.3', 'ch18:18.3b', 'ch18:18.3c'],
      body: R`
### 써야 할 수식

| 개념 | 수식 |
|---|---|
| 생성 방향·역변환 | $\mathbf x=\mathbf f(\mathbf z,\mathbf w)$, $\mathbf z=\mathbf g(\mathbf x,\mathbf w)=\mathbf g(\mathbf f(\mathbf z,\mathbf w),\mathbf w)$, 기저 $p_{\mathbf z}(\mathbf z)=\N(\mathbf z\mid\mathbf 0,\mathbf I)$ |
| 변수변환 공식 | $p_{\mathbf x}(\mathbf x\mid\mathbf w)=p_{\mathbf z}(\mathbf g(\mathbf x,\mathbf w))\,\lvert\det\mathbf J(\mathbf x)\rvert$, $J_{ij}(\mathbf x)=\dfrac{\partial g_i(\mathbf x,\mathbf w)}{\partial x_j}$ |
| 1차원 꼴 | $p_x(x)=p_z(g(x))\,\lvert g'(x)\rvert=p_z(z)/\lvert f'(z)\rvert$ |
| 로그 가능도 | $\ln p(\mathcal D\mid\mathbf w)=\sum_{n=1}^N\big\{\ln p_{\mathbf z}(\mathbf g(\mathbf x_n,\mathbf w))+\ln\lvert\det\mathbf J(\mathbf x_n)\rvert\big\}$, $\ln p_{\mathbf z}(\mathbf z)=-\frac D2\ln(2\pi)-\frac12\lVert\mathbf z\rVert^2$ |
| 변환의 합성 | $\mathbf x=\mathbf f^A(\mathbf f^B(\mathbf f^C(\mathbf z)))$, $\mathbf z=\mathbf g^C(\mathbf g^B(\mathbf g^A(\mathbf x)))$ (역순) |
| 합성의 야코비안 | $J_{ij}=\sum_k\sum_l\frac{\partial g_i^C}{\partial g_k^B}\frac{\partial g_k^B}{\partial g_l^A}\frac{\partial g_l^A}{\partial x_j}$, $\mathbf J=\mathbf J^C\mathbf J^B\mathbf J^A$, $\ln\lvert\det\mathbf J\rvert=\sum_{L=A,B,C}\ln\lvert\det\mathbf J^L\rvert$ |
| 선형 흐름 | $\mathbf x=a\mathbf z+\mathbf b$, $\mathbf z=\frac1a(\mathbf x-\mathbf b)$; $\mathbf x=\mathbf A\mathbf z+\mathbf b$이면 $\mathbf x\sim\N(\mathbf b,\ \mathbf A\mathbf A^T)$ |
| RealNVP 순변환 | $\mathbf x_A=\mathbf z_A$, $\mathbf x_B=\exp(\mathbf s(\mathbf z_A,\mathbf w))\odot\mathbf z_B+\mathbf b(\mathbf z_A,\mathbf w)$ |
| RealNVP 역변환 | $\mathbf z_A=\mathbf x_A$, $\mathbf z_B=\exp(-\mathbf s(\mathbf z_A,\mathbf w))\odot\big(\mathbf x_B-\mathbf b(\mathbf z_A,\mathbf w)\big)$ |
| RealNVP 행렬식 | $\det\mathbf J=\exp\big(-\sum_{i=1}^{D-d}s_i(\mathbf z_A,\mathbf w)\big)$, $\ln\lvert\det\mathbf J\rvert=-\sum_{i=1}^{D-d}s_i(\mathbf z_A,\mathbf w)$ |
| 결합 흐름 | $\mathbf x_A=\mathbf z_A$, $\mathbf x_B=\mathbf h\big(\mathbf z_B,\ \mathbf g(\mathbf z_A,\mathbf w)\big)$ ($\mathbf h$: 결합 함수, $\mathbf g$: 조건자) |
| 자기회귀 흐름 | $p(x_1,\dots,x_D)=\prod_{i=1}^Dp(x_i\mid\mathbf x_{1:i-1})$; $x_i=z_i\,\sigma_i(\mathbf x_{1:i-1})+\mu_i(\mathbf x_{1:i-1})$ |
| 그 행렬식과 밀도 | $\ln\lvert\det\mathbf J\rvert=-\sum_{i=1}^D\ln\sigma_i$, $\ln p(\mathbf x)=\sum_{i=1}^D\ln\N(x_i\mid\mu_i,\sigma_i^2)$ |
| MAF | $x_i=h\big(z_i,\ \mathbf g_i(\mathbf x_{1:i-1},\mathbf w_i)\big)$ |
| IAF | $x_i=h\big(z_i,\ \widetilde{\mathbf g}_i(\mathbf z_{1:i-1},\mathbf w_i)\big)$ |
| 잔차 블록 → 신경 ODE | $\mathbf z^{(t+1)}=\mathbf z^{(t)}+\mathbf f(\mathbf z^{(t)},\mathbf w)$ → $\frac{d\mathbf z(t)}{dt}=\mathbf f(\mathbf z(t),\mathbf w)$, $\mathbf z(T)=\mathbf z(0)+\int_0^T\mathbf f(\mathbf z(t),\mathbf w)\,dt$ |
| 수반 방정식 | $\mathbf a(t)=\frac{dL}{d\mathbf z(t)}$, $\frac{d\mathbf a(t)}{dt}=-\mathbf a(t)^T\nabla_{\mathbf z}\mathbf f(\mathbf z(t),\mathbf w)$, $\mathbf a(T)=\frac{\partial L}{\partial\mathbf z(T)}$ |
| 매개변수 기울기 | $\nabla_{\mathbf w}L=\int_0^T\mathbf a(t)^T\nabla_{\mathbf w}\mathbf f(\mathbf z(t),\mathbf w)\,dt$ (교재 표기 $-\int_T^0$) |
| 순간 변수변환 | $\frac{d\ln p(\mathbf z(t))}{dt}=-\operatorname{Tr}\Big(\frac{\partial\mathbf f}{\partial\mathbf z(t)}\Big)$ |
| 흐름 정합(보충) | $L(\mathbf w)=\E\big[\lVert\mathbf f(\mathbf x_t,t,\mathbf w)-(\mathbf x-\mathbf z)\rVert^2\big]$, $\mathbf x_t=(1-t)\mathbf z+t\mathbf x$ |

**쓸 때 주의.** $\mathbf J$는 **역변환** $\mathbf g$(자료 → 잠재)의 야코비안이라 행렬식을 곱합니다. 생성 방향 $\partial\mathbf f/\partial\mathbf z$로 쓰면 나눕니다. 결합 흐름의 $\mathbf g(\mathbf z_A,\mathbf w)$는 조건자(강의 자료의 “container”)로 역변환 $\mathbf g=\mathbf f^{-1}$과 다른 함수입니다.

### 그림 문제

:::fig m18Realnvp
:::

**빈칸 → 답.** 윗줄 $\mathbf x_A=\mathbf z_A$(그대로 복사) · NN1의 출력 $\exp(\mathbf s(\mathbf z_A,\mathbf w))$, 그 뒤 $\odot$(아다마르 곱) · NN2의 출력 $\mathbf b(\mathbf z_A,\mathbf w)$, 그 뒤 $+$ · 두 신경망의 입력은 $\mathbf z_A$(역변환 때는 같은 값 $\mathbf x_A$) · 출력 $\mathbf x_B=\exp(\mathbf s)\odot\mathbf z_B+\mathbf b$.

:::fig m18Jacpat
:::

**빈칸 → 답.** 결합층 야코비안 $\mathbf J=\begin{bmatrix}\mathbf I_d&\mathbf 0\\\partial\mathbf z_B/\partial\mathbf x_A&\diag(\exp(-\mathbf s))\end{bmatrix}$: 왼쪽 위 $\mathbf I_d$(복사), 오른쪽 위 $\mathbf 0$($\mathbf z_A$는 $\mathbf x_B$와 무관), 오른쪽 아래 대각, 왼쪽 아래는 복잡하지만 행렬식과 무관. 행렬식 비용은 일반 $O(D^3)$, 결합층·자기회귀 $O(D)$.

:::fig m18Arflow
:::

**빈칸 → 답.** MAF: $x_i$의 조건은 앞의 **출력** $\mathbf x_{1:i-1}$, 생성은 순차(느림), 가능도 평가는 병렬(빠름) · IAF: 조건은 앞의 **잡음** $\mathbf z_{1:i-1}$, 생성은 병렬(빠름), 가능도 평가는 순차(느림) · Parallel WaveNet은 MAF 쪽을 교사, IAF를 학생으로.

:::fig m18Odenet
:::

**빈칸 → 답.** 잔차 신경망은 정수 깊이에서만 $\mathbf f$를 계산. 신경 ODE는 함수를 **균일한 시간 간격으로 계산하지 않고**, 계산 지점은 **수치 풀이기가 적응적으로** 고르며 **입력값에 따라 달라짐**. 함수 평가 횟수가 깊이를 대신합니다.

| 그 밖의 그림 | 빈칸 → 답 |
|---|---|
| 분포가 유체처럼 흐르는 그림 | 가우시안 $p_{\mathbf z}$ → 데이터 $p_{\mathbf x}$ 방향이 $\mathbf f$(생성), 거꾸로가 $\mathbf g$(정규화) |
| 겹층 구조 | 1층은 $\mathbf z_A$가 NN1·NN2로 $\mathbf z_B$를, 2층은 역할을 바꿔 $\mathbf z_B$가 NN3·NN4로 $\mathbf z_A$를 바꿈 |
| 연속 정규화 흐름 | 바닥 $p(\mathbf z(0))$, 맨 위 $p(\mathbf z(T))$; 궤적이 모이면 밀도가 짙어짐($-\operatorname{Tr}>0$) |

### 이유를 쓰는 문제

**왜 변수변환 공식에 $\lvert\det\mathbf J\rvert$를 곱하나?** 변환이 공간을 늘이거나 줄여도 대응하는 작은 영역의 확률은 같아야 합니다. $\mathbf x$ 근처의 작은 상자가 $\mathbf g$에 의해 부피가 $\lvert\det\mathbf J\rvert$배인 평행육면체로 옮겨지므로 밀도도 그만큼 곱해야 하고, 빼면 적분이 1이 되지 않습니다($x=e^z$이면 $\int p_z(\ln x)\,dx=e^{1/2}$).

**왜 선형 층만 쌓으면 안 되나?** 선형 변환을 거듭해도 하나의 선형 변환이고, 가우시안을 선형 변환하면 다시 가우시안($\N(\mathbf b,\mathbf A\mathbf A^T)$)이라 평균과 공분산만 바뀝니다. 봉우리가 여럿이거나 휜 분포를 만들려면 가역성을 유지하는 비선형 변환이 필요합니다.

**왜 결합층의 행렬식은 싸게 계산되나?** $\mathbf z_A=\mathbf x_A$를 복사하므로 오른쪽 위 블록이 $\mathbf 0$이 되어 야코비안이 하삼각입니다. 하삼각 행렬의 행렬식은 대각 원소($1$이 $d$개, $e^{-s_i}$가 $D-d$개)의 곱이라 $\ln\lvert\det\mathbf J\rvert=-\sum_is_i$를 $O(D)$에 얻고, 신경망의 복잡한 미분이 모인 왼쪽 아래 블록은 결과에 영향이 없습니다.

**왜 $\mathbf s,\mathbf b$ 신경망은 가역일 필요가 없나?** 순변환에서도 역변환에서도 같은 입력 $\mathbf z_A=\mathbf x_A$에서 앞으로 한 번 계산될 뿐이기 때문입니다. 되돌릴 것은 성분별 아핀 변환뿐이고 배율 $\exp(\mathbf s)$가 늘 양수라 언제나 가능하므로, 합성곱망·잔차망 등 어떤 구조든 씁니다.

**왜 역할을 바꾼 층을 번갈아 쌓나?** 결합층 하나는 $\mathbf z_A$를 그대로 복사하므로 그 성분은 변환되지 않습니다. 다음 층에서 역할을 바꾸면 모든 성분이 변환되고, 이 묶음을 되풀이하면 유연한 모델이 되며 로그 행렬식은 층별 합입니다.

**왜 MAF는 밀도 평가가 빠르고 생성이 느리며, IAF는 반대인가?** MAF는 $x_i$를 앞의 출력 $\mathbf x_{1:i-1}$에 조건부로 만들므로, $\mathbf x$가 통째로 주어지는 학습에서는 가면 씌운 신경망 한 번으로 모든 $z_i$를 구하지만 생성은 $x_1,x_2,\dots$를 차례로 해야 합니다. IAF는 앞의 잡음 $\mathbf z_{1:i-1}$에 조건부라 $\mathbf z$를 한꺼번에 뽑으면 병렬로 생성하지만, 주어진 $\mathbf x$의 밀도는 $z_1,z_2,\dots$를 차례로 풀어야 합니다.

**왜 배율을 $\exp(\mathbf s)$로 두나?** 늘 양수라 0이 되지 않아 언제나 역변환이 되고, 로그 행렬식이 신경망 출력의 단순한 합 $-\sum_is_i$라 계산과 역전파가 간단합니다. $\mathbf s=\mathbf 0$이면 부피 보존(NICE)이고, 부피가 변할 수 있다는 것이 “non-volume-preserving”입니다.

**왜 신경 ODE는 수반 방법으로 학습하나?** 풀이기의 연산마다 역전파하면 중간 단계를 모두 저장해 메모리가 함수 평가 횟수에 비례하고, 적응형 보폭 때문에 그래프도 입력마다 다릅니다. 수반 방법은 $\mathbf a(t)=dL/d\mathbf z(t)$를 $t=T$에서 0으로 거꾸로 적분하며 $\mathbf z(t)$도 재구성하므로 메모리가 깊이와 무관합니다.

### 목록 문제

1. **정규화 흐름의 장점 3**: 정확한 가능도(어떤 점이든 $\ln p(\mathbf x)$를 정확히 → 밀도 추정·이상 탐지; VAE는 ELBO로 근사, GAN은 계산 불가) · 안정적인 학습(표준 최대가능도, 모드 붕괴 위험 없음) · 완전한 전단사($\mathbf x\to\mathbf z\to\mathbf x$를 정보 손실 없이).
2. **수학적 조건 2**: 가역성(정확한 역사상) · 다루기 쉬운 야코비안 행렬식(부피 변화를 셈에 넣음; 삼각 행렬로 설계해 대각 원소의 곱).
3. **선형 변환의 한계 2**: 선형 변환의 연쇄는 하나의 선형 변환 · 가우시안의 선형 변환은 다시 가우시안 → 가역 비선형 변환 도입.
4. **RealNVP 야코비안의 네 블록**: $\partial\mathbf z_A/\partial\mathbf x_A=\mathbf I_d$ · $\partial\mathbf z_A/\partial\mathbf x_B=\mathbf 0$ · $\partial\mathbf z_B/\partial\mathbf x_A$(복잡, 무관) · $\partial\mathbf z_B/\partial\mathbf x_B=\diag(\exp(-\mathbf s))$.
5. **자기회귀 흐름의 장점 3**: 세밀함(절반씩 나누는 결합 흐름과 달리 변수 하나 단위) · 뛰어난 표현력(앞선 모든 변수에 조건부 → 음성 파형, 촘촘한 질감) · 삼각 야코비안의 보장($x_i$가 $\mathbf x_{1:i-1}$에만 의존 → 정확한 가능도 학습).
6. **층 망과 다른 신경 ODE의 계산 지점 3**: 균일한 시간 간격이 아님 · 수치 풀이기(오일러, 룽게–쿠타)가 적응적으로 고름 · 입력값에 따라 달라짐.
7. **수반 방법의 절차 3**: 순방향 $0\to T$로 풀어 $\mathbf z(T)$와 $L$만 저장 · $(\mathbf z,\mathbf a,\mathbf G)$를 $T\to0$으로 함께 적분($d\mathbf G/dt=-\mathbf a^T\nabla_{\mathbf w}\mathbf f$, $\mathbf G(T)=\mathbf 0$이면 $\mathbf G(0)=\nabla_{\mathbf w}L$) · 벡터–야코비안 곱은 자동 미분으로.
8. **흐름 정합의 이점**: 확산 모델에 가까워짐 · 적분기를 통과하는 역전파 불필요 · 메모리 크게 감소 · 빠른 추론 · 안정적인 학습.

### 짧은 유도

**(1) 1차원 변수변환 공식.** $x=f(z)$가 순단조, $g=f^{-1}$. $f$가 증가하면 $X\le x\iff Z\le g(x)$이므로 $P_x(x)=P_z(g(x))$, 미분하면 $p_x(x)=p_z(g(x))\,g'(x)$ ($g'\ge0$). $f$가 감소하면 $X\le x\iff Z\ge g(x)$이므로 $P_x(x)=1-P_z(g(x))$, $p_x(x)=-p_z(g(x))\,g'(x)$ ($g'\le0$). 합치면
$$p_x(x)=p_z(g(x))\,\lvert g'(x)\rvert=\frac{p_z(z)}{\lvert f'(z)\rvert}.$$
$D$차원에서는 작은 상자의 부피가 $\lvert\det\mathbf J\rvert$배가 되므로 $p_{\mathbf x}(\mathbf x)=p_{\mathbf z}(\mathbf g(\mathbf x))\lvert\det\mathbf J(\mathbf x)\rvert$이고, 독립 자료의 로그를 더하면 로그 가능도입니다.

**(2) RealNVP의 $\ln\lvert\det\mathbf J\rvert=-\sum_is_i$.** 역변환 $z_{B,i}=e^{-s_i(\mathbf z_A)}(x_{B,i}-b_i(\mathbf z_A))$에서 $\mathbf s,\mathbf b$는 $\mathbf x_B$와 무관하므로 $\partial\mathbf z_B/\partial\mathbf x_B=\diag(e^{-s_1},\dots,e^{-s_{D-d}})$, 그리고 $\partial\mathbf z_A/\partial\mathbf x_A=\mathbf I_d$, $\partial\mathbf z_A/\partial\mathbf x_B=\mathbf 0$. 하삼각 행렬은 첫 행으로 여인수 전개하면 $\det\mathbf L=L_{11}\det\mathbf L'$이라 귀납적으로 대각 원소의 곱입니다($2\times2$면 $ad-bc$에서 $b=0$). 따라서 $\det\mathbf J=\prod_ie^{-s_i}=\exp(-\sum_is_i)$.

**(3) 자기회귀 흐름 = 연쇄 법칙.** $z_i=(x_i-\mu_i)/\sigma_i$는 $x_1,\dots,x_i$에만 의존해 하삼각이고 대각 원소는 $1/\sigma_i$이므로
$$p(\mathbf x)=\prod_{i=1}^D\N(z_i\mid0,1)\prod_{i=1}^D\frac1{\sigma_i}=\prod_{i=1}^D\frac1{\sigma_i\sqrt{2\pi}}\exp\Big(-\frac{(x_i-\mu_i)^2}{2\sigma_i^2}\Big)=\prod_{i=1}^D\N(x_i\mid\mu_i,\sigma_i^2),$$
곧 연쇄 법칙의 조건부 밀도를 가우시안으로 둔 것과 같습니다.

**(4) 잔차 블록 → 순간 변수변환.** 잔차 블록을 간격 $h$의 변화로 보면 $\mathbf z(t+h)=\mathbf z(t)+h\mathbf f$(오일러 한 걸음, 잔차 블록은 $h=1$), $h\to0$이면 $d\mathbf z/dt=\mathbf f$. 짧은 시간 $\varepsilon$의 사상은 야코비안이 $\mathbf I+\varepsilon\mathbf A$ ($\mathbf A=\partial\mathbf f/\partial\mathbf z$)이고, 비대각 원소는 둘 이상 곱해져야 하므로 $\det(\mathbf I+\varepsilon\mathbf A)=1+\varepsilon\operatorname{Tr}\mathbf A+O(\varepsilon^2)$. 생성 방향 공식 $\ln p(\mathbf z(t+\varepsilon))=\ln p(\mathbf z(t))-\ln\det(\mathbf I+\varepsilon\mathbf A)$를 $\varepsilon$로 나누고 극한을 취하면 $\frac{d\ln p}{dt}=-\operatorname{Tr}(\partial\mathbf f/\partial\mathbf z)$.

전체 증명은 증명 모음의 「단조 사상의 변수변환 공식 (1차원)」, 「결합층의 역변환과 삼각 야코비안의 행렬식」, 「자기회귀 흐름의 밀도는 연쇄 법칙의 조건부 곱과 같다」, 「순간 변수변환 공식」에 있습니다.

### 빈칸 예상

:::ex 빈칸 1 — 변수변환 공식
$$p_{\mathbf x}(\mathbf x\mid\mathbf w)=p_{\mathbf z}\big(\boxed{\text{(가)}}\big)\,\boxed{\text{(나)}},\qquad J_{ij}(\mathbf x)=\boxed{\text{(다)}}$$
---
(가) $\mathbf g(\mathbf x,\mathbf w)$, (나) $\lvert\det\mathbf J(\mathbf x)\rvert$, (다) $\partial g_i(\mathbf x,\mathbf w)/\partial x_j$.
:::

:::ex 빈칸 2 — RealNVP 역변환과 행렬식
$\mathbf z_A=\boxed{\text{(가)}}$, $\mathbf z_B=\boxed{\text{(나)}}\odot\big(\mathbf x_B-\boxed{\text{(다)}}\big)$. 야코비안은 $\boxed{\text{(라)}}$ 행렬이라 $\ln\lvert\det\mathbf J\rvert=\boxed{\text{(마)}}$.
---
(가) $\mathbf x_A$, (나) $\exp(-\mathbf s(\mathbf z_A,\mathbf w))$, (다) $\mathbf b(\mathbf z_A,\mathbf w)$, (라) 하삼각, (마) $-\sum_{i=1}^{D-d}s_i(\mathbf z_A,\mathbf w)$.
:::

:::ex 빈칸 3 — MAF와 IAF
MAF는 생성이 $\boxed{\text{(가)}}$, 가능도 평가가 $\boxed{\text{(나)}}$; IAF는 생성이 $\boxed{\text{(다)}}$, 가능도 평가가 $\boxed{\text{(라)}}$.
---
(가) 순차(느림), (나) 병렬(빠름), (다) 병렬(빠름), (라) 순차(느림).
:::

:::ex 빈칸 4 — 장점 목록
정규화 흐름의 장점: 1) 정확한 가능도 2) $\boxed{\text{(가)}}$ 3) 완전한 전단사.
---
(가) 안정적인 학습: 적대적 학습 대신 최대가능도로 학습해 모드 붕괴의 위험이 없습니다.
:::

:::ex 빈칸 5 — 자기회귀 흐름
$x_2=z_2\cdot\boxed{\text{(가)}}+\boxed{\text{(나)}}$, $\ln\lvert\det\mathbf J\rvert=\boxed{\text{(다)}}$
---
(가) $\sigma_2(x_1)$, (나) $\mu_2(x_1)$, (다) $-\sum_{i=1}^D\ln\sigma_i(\mathbf x_{1:i-1})$.
:::

:::ex 빈칸 6 — 신경 ODE와 수반 방법
$\frac{d\mathbf z(t)}{dt}=\boxed{\text{(가)}}$, $\mathbf a(t)=\boxed{\text{(나)}}$, $\frac{d\mathbf a(t)}{dt}=\boxed{\text{(다)}}$
---
(가) $\mathbf f(\mathbf z(t),\mathbf w)$, (나) $dL/d\mathbf z(t)$, (다) $-\mathbf a(t)^T\nabla_{\mathbf z}\mathbf f(\mathbf z(t),\mathbf w)$ ($t=T$에서 0으로 거꾸로 풂).
:::

:::ex 빈칸 7 — 연속 정규화 흐름
$\frac{d\ln p(\mathbf z(t))}{dt}=\boxed{\text{(가)}}$. 변환이 잠재 공간을 넓히면 밀도는 $\boxed{\text{(나)}}$.
---
(가) $-\operatorname{Tr}\big(\partial\mathbf f/\partial\mathbf z(t)\big)$, (나) 줄어든다(대각합 $>0$).
:::

**관련 개념 정리** [[ch18:18.0|정규화 흐름이란]] · [[ch18:18.0b|변수변환·합성]] · [[ch18:18.1|RealNVP 결합층]] · [[ch18:18.1b|삼각 야코비안]] · [[ch18:18.1c|겹층·결합 흐름]] · [[ch18:18.2|자기회귀 흐름]] · [[ch18:18.2b|MAF·IAF]] · [[ch18:18.3|신경 ODE]] · [[ch18:18.3b|수반 방법]] · [[ch18:18.3c|연속 흐름·흐름 정합]]
` },

    { id: 'x19', label: '19', title: '오토인코더·VAE', where: 'Bishop §19.1–19.2',
      secs: ['ch19:19.1', 'ch19:19.1b', 'ch19:19.1c', 'ch19:19.1d', 'ch19:19.1e', 'ch19:19.2', 'ch19:19.2b', 'ch19:19.2c', 'ch19:19.2d', 'ch19:19.2e'],
      body: R`
### 써야 할 수식

| 개념 | 수식 |
|---|---|
| 재구성 오차 | $E(\mathbf w)=\frac12\sum_{n=1}^N\lVert\mathbf y(\mathbf x_n,\mathbf w)-\mathbf x_n\rVert^2$ (목표 출력 = 입력, 병목 $M<D$) |
| 선형 AE = PCA | $\mathbf y(\mathbf x)=\bar{\mathbf x}+\mathbf U_M\mathbf U_M^T(\mathbf x-\bar{\mathbf x})$, $E_{\min}=\frac N2\sum_{i=M+1}^D\lambda_i$ |
| 깊은 오토인코더 | $\mathbf z=\mathbf F_1(\mathbf x)$, $\mathbf y=\mathbf F_2(\mathbf F_1(\mathbf x))$, $\mathbf F_1:\mathbb R^D\to\mathbb R^M$, $\mathbf F_2:\mathbb R^M\to\mathbb R^D$ |
| 희소 오토인코더 | $\widetilde E(\mathbf w)=E(\mathbf w)+\lambda\sum_{k=1}^K\lvert z_k\rvert$ (벌점은 **활성** $z_k$에) |
| 연성 임계값 | $z^\star=\operatorname{sign}(a)\max(\lvert a\rvert-\lambda,\ 0)$; $L_2$ 벌점이면 $z^\star=a/(1+\lambda)$ |
| 디노이징 AE | $E(\mathbf w)=\sum_{n=1}^N\lVert\mathbf y(\widetilde{\mathbf x}_n,\mathbf w)-\mathbf x_n\rVert^2$, 가우시안 잡음 $\widetilde{\mathbf x}=\mathbf x+\sigma\boldsymbol\epsilon$ |
| 점수 | $\mathbf s(\mathbf x)=\nabla_{\mathbf x}\ln p(\mathbf x)$ |
| 디노이징과 점수 | $\mathbf y^\star(\widetilde{\mathbf x})=\E[\mathbf x\mid\widetilde{\mathbf x}]=\widetilde{\mathbf x}+\sigma^2\nabla_{\widetilde{\mathbf x}}\ln p_\sigma(\widetilde{\mathbf x})$ |
| MAE 손실 | $E=\frac1{\lvert\mathcal M\rvert P}\sum_{i\in\mathcal M}\lVert\hat{\mathbf x}_i-\mathbf x_i\rVert^2$ ($\mathcal M$: 가린 패치) |
| 잠재 변수 모델 | $p(\mathbf x\mid\mathbf w)=\int p(\mathbf x\mid\mathbf z,\mathbf w)\,p(\mathbf z)\,d\mathbf z$, $p(\mathbf z)=\N(\mathbf z\mid\mathbf 0,\mathbf I)$ |
| ELBO | $\mathcal L(\mathbf w,\boldsymbol\phi)=\E_{q(\mathbf z\mid\mathbf x,\boldsymbol\phi)}\Big[\ln\frac{p(\mathbf x,\mathbf z\mid\mathbf w)}{q(\mathbf z\mid\mathbf x,\boldsymbol\phi)}\Big]$ |
| ELBO 분해 | $\ln p(\mathbf x\mid\mathbf w)=\mathcal L(\mathbf w,\boldsymbol\phi)+D_{\mathrm{KL}}\big(q(\mathbf z\mid\mathbf x,\boldsymbol\phi)\Vert p(\mathbf z\mid\mathbf x,\mathbf w)\big)\ge\mathcal L(\mathbf w,\boldsymbol\phi)$ |
| 재구성 − KL | $\mathcal L(\mathbf w,\boldsymbol\phi)=\E_{q(\mathbf z\mid\mathbf x,\boldsymbol\phi)}\big[\ln p(\mathbf x\mid\mathbf z,\mathbf w)\big]-D_{\mathrm{KL}}\big(q(\mathbf z\mid\mathbf x,\boldsymbol\phi)\Vert p(\mathbf z)\big)$ |
| 가우시안 인코더 | $q(\mathbf z\mid\mathbf x,\boldsymbol\phi)=\prod_{j=1}^M\N\big(z_j\mid\mu_j(\mathbf x,\boldsymbol\phi),\ \sigma_j^2(\mathbf x,\boldsymbol\phi)\big)$ |
| 재매개변수화 | $\mathbf z=\boldsymbol\sigma(\mathbf x,\boldsymbol\phi)\odot\boldsymbol\epsilon+\boldsymbol\mu(\mathbf x,\boldsymbol\phi)$, $\boldsymbol\epsilon\sim\N(\mathbf 0,\mathbf I)$; $\partial z_j/\partial\mu_j=1$, $\partial z_j/\partial\sigma_j=\epsilon_j$ |
| 기울기 추정 | $\nabla_{\boldsymbol\phi}\E_q[f(\mathbf z)]=\E_{\boldsymbol\epsilon}\big[\nabla_{\boldsymbol\phi}f(\boldsymbol\sigma\odot\boldsymbol\epsilon+\boldsymbol\mu)\big]\approx\frac1L\sum_{l=1}^L\nabla_{\boldsymbol\phi}f(\boldsymbol\sigma\odot\boldsymbol\epsilon^{(l)}+\boldsymbol\mu)$ |
| 가우시안 KL | $D_{\mathrm{KL}}\big(\prod_j\N(z_j\mid\mu_j,\sigma_j^2)\Vert\N(\mathbf z\mid\mathbf 0,\mathbf I)\big)=\frac12\sum_{j=1}^M(\mu_j^2+\sigma_j^2-\ln\sigma_j^2-1)$ |
| 가우시안 디코더 | $-\ln p(\mathbf x\mid\mathbf z,\mathbf w)=\frac1{2s^2}\lVert\mathbf x-\mathbf y(\mathbf z,\mathbf w)\rVert^2+\frac D2\ln(2\pi s^2)$ → 손실 = 재구성 오차 + KL 규제 |

**쓸 때 주의.** 분해식의 KL은 **사후분포** $p(\mathbf z\mid\mathbf x,\mathbf w)$와의 것, 재구성−KL 형태의 KL은 **사전분포** $p(\mathbf z)$와의 것이며, 둘 다 $q$에 대한 기댓값 $D_{\mathrm{KL}}(q\Vert\cdot)$입니다. 인코더는 보통 $\ln\sigma^2$를 출력합니다.

### 그림 문제

:::fig m19Gap
:::

**빈칸 → 답.** 중간고사 1번(벤 다이어그램의 교집합)과 같은 꼴. 천장(점선) $\ln p(\mathbf x\mid\mathbf w)$ · 아래 막대 $\mathcal L(\mathbf w,\boldsymbol\phi)$(ELBO) · 틈 $D_{\mathrm{KL}}\big(q(\mathbf z\mid\mathbf x,\boldsymbol\phi)\Vert p(\mathbf z\mid\mathbf x,\mathbf w)\big)\ge0$. 디코더 $\mathbf w$를 고정하고 인코더 $\boldsymbol\phi$를 개선하면 천장은 그대로이고 틈만 줄어듭니다.

:::fig m19Loop
:::

**빈칸 → 답.** $\mathbf x$ 공간 → $\mathbf z$ 공간 화살표는 인코더 $q(\mathbf z\mid\mathbf x,\boldsymbol\phi)$ · $\mathbf z$ → $\mathbf x$ 화살표는 디코더 $p(\mathbf x\mid\mathbf z,\mathbf w)$ · $\mathbf z$ 공간 전체의 분포는 사전분포 $p(\mathbf z)$ · $\mathbf x$ 공간의 띠는 자료 집합.

:::fig m19VAE
:::

**빈칸 → 답.** 인코더의 두 출력 $\boldsymbol\mu$, $\boldsymbol\sigma^2$(흔히 $\ln\boldsymbol\sigma^2$) · 따로 뽑는 잡음 $\boldsymbol\epsilon\sim\N(\mathbf 0,\mathbf I)$ · 디코더 입력 $\mathbf z=\boldsymbol\sigma\odot\boldsymbol\epsilon+\boldsymbol\mu$ · 기울기는 디코더 → $\mathbf z$ → $\boldsymbol\mu,\boldsymbol\sigma$ → 인코더($\boldsymbol\epsilon$ 쪽으로는 안 감).

:::fig m19Latent
:::

**빈칸 → 답.** 재구성 손실만: 숫자별 덩어리가 떨어져 빈 곳이 많음 · KL만: 원점 근처 한 구름에 뒤섞여 구별·재구성 불가 · 둘 다: 덩어리가 유지되면서 사전분포 근처를 빈틈없이 채움.

:::fig m19ELBO
:::

**빈칸 → 답.** 위 곡선 $\ln p(\mathbf x\mid\mathbf w)$, 아래 곡선 ELBO(늘 아래) · (a) $\mathbf w_0$ 고정, $\boldsymbol\phi_0\to\boldsymbol\phi_1$: 하한이 올라 틈이 줄어듦 · (b) $\boldsymbol\phi_1$ 고정, $\mathbf w_0\to\mathbf w_1$: 하한 곡선을 따라 올라감.

:::fig m19Shrink
:::

**그릴 것.** 가로축 $a$, 세로축 $z^\star$. $L_1$: $\lvert a\rvert\le\lambda$에서 정확히 0인 평평한 구간, 밖에서는 기울기 1인 직선을 $\lambda$만큼 원점 쪽으로 옮긴 모양 · $L_2$: 원점을 지나는 기울기 $1/(1+\lambda)$의 직선. 중간고사 7번 $L_1$ 희소성의 짝입니다.

| 그 밖의 그림 | 빈칸 → 답 |
|---|---|
| 선형 오토인코더 | 입력 $D$ → 병목 $M<D$(압축된 표현) → 출력 $D$, 목표 출력 = 원래 입력 |
| 깊은 오토인코더 | 인코더 $\mathbf F_1$ → 병목 → 디코더 $\mathbf F_2$; 출력 전체 $\mathcal S$는 평면이 아니어도 되는 $M$차원 곡면 |
| 마스크 오토인코더 | 보이는 패치만 인코더로 → 마스크 토큰·위치 임베딩 추가 → 가벼운 디코더 → 손실은 가린 패치에서만 |

### 이유를 쓰는 문제

**왜 2층 오토인코더는 차원 축소에서 PCA보다 나을 것이 없나?** 제곱 재구성 오차로 학습한 얕은 오토인코더는 PCA와 같은 주부분공간을 배우기 때문입니다. 같은 답이라면 SVD로 구한 PCA가 해가 보장되고, 고윳값이 정렬되며, 주성분 방향이 정규직교라 낫습니다. 오토인코더의 은닉 유닛은 임의의 가역 행렬 $\mathbf C$만큼 섞여 있습니다.

**왜 희소 오토인코더의 $L_1$ 벌점은 활성을 정확히 0으로 만드나?** $L_1$ 벌점의 기울기는 $z$가 아무리 작아도 크기 $\lambda$로 일정해, 자료항의 힘 $\lvert a\rvert$가 $\lambda$보다 작으면 $z$를 0에 묶어 둡니다(연성 임계값). $L_2$의 해 $a/(1+\lambda)$는 줄어들 뿐 0이 되지 않습니다. 보통의 규제와 달리 이 벌점은 가중치가 아니라 은닉층의 **활성**에 걸려, 입력마다 소수의 유닛만 켜지는 표현이 됩니다.

**왜 디노이징 오토인코더는 항등 사상을 배울 수 없나?** 입력에 잡음이 있어 그대로 내보내면 오차가 줄지 않기 때문입니다(가우시안 잡음이면 표본당 $D\sigma^2$). 깨끗한 $\mathbf x$를 되살리려면 외우는 대신 이웃 화소의 상관 같은 내재적 구조를 배워야 하고, 그 결과 망은 잡음 섞인 점을 밀도가 높은 쪽으로 되돌리는 점수를 근사합니다. 이를 여러 잡음 수준에서 반복한 것이 확산 모델입니다.

**왜 MAE는 패치의 약 75%를 가리고 가린 패치를 인코더에 넣지 않나?** 영상은 공간적 중복이 커서 비율이 작으면 이웃 보간으로 쉽게 맞히기 때문입니다(언어의 BERT는 약 15%). 가린 패치를 빼고 보이는 패치만 인코더에 넣으면 계산량이 크게 줄고, 특히 ViT 인코더에서 효과가 큽니다.

**왜 결정론적 오토인코더는 생성 모델이 못 되나?** 인코더가 입력을 한 점으로 찍어 잠재 공간이 조각나고, 어떤 입력에도 대응하지 않는 빈 곳에서 뽑은 벡터는 그럴듯해 보이지만 의미 없는 출력이 됩니다. VAE는 입력을 평균과 분산으로 정해지는 분포로 보내고 KL 항으로 사전분포 근처에 모아, 잠재 공간이 연속적이고 빽빽하게 채워집니다.

**왜 가능도 대신 ELBO를 최대화하나?** $\int p(\mathbf x\mid\mathbf z,\mathbf w)p(\mathbf z)\,d\mathbf z$는 디코더가 비선형 신경망이라 다룰 수 없기 때문입니다. 계산 가능한 하한을 $\mathbf w$와 $\boldsymbol\phi$에 대해 함께 키우면 주변 가능도를 근사적으로 키우고(생성 모델) 근사·참 사후분포의 KL을 줄입니다(인코더). 재구성 품질을 높이면서 잠재 공간을 규제하는 것입니다.

**왜 재매개변수화가 필요한가?** $\mathbf z\sim\N(\boldsymbol\mu,\boldsymbol\Sigma)$를 그냥 뽑으면 표본 추출이 미분 불가능한 무작위 노드라 기울기가 지나가지 못합니다. 무작위성을 $\boldsymbol\epsilon\sim\N(\mathbf 0,\mathbf I)$로 떼어 $\mathbf z=\boldsymbol\sigma\odot\boldsymbol\epsilon+\boldsymbol\mu$로 쓰면 $\boldsymbol\mu,\boldsymbol\sigma$가 결정론적 경로에 놓여 역전파가 되고, 기댓값의 분포가 $\boldsymbol\phi$와 무관해져 표본 기울기가 불편 추정량이 됩니다.

**왜 분할 상환 추론을 쓰나?** 점마다 변분 모수를 따로 두면 모수가 자료 수에 비례해 늘고($2MN$개) 새 자료마다 다시 최적화해야 합니다. 인코더 하나가 모든 점의 사후분포를 내면 새 영상도 순전파 한 번이면 되고, 대가로 하한이 조금 더 느슨해집니다.

### 목록 문제

1. **PCA(SVD)가 2층 오토인코더보다 나은 이유 3**: 보장된 해 · 정렬된 고윳값 · 정규직교 주성분 방향.
2. **깊은 오토인코더의 구성 3**: 인코더(입력 → 저차원 잠재 공간) · 디코더(잠재 표현 → 입력 재구성) · 병목 층($M<D$, 압축된 표현).
3. **깊은 AE의 두 사상**: 인코더 $\mathbf F_1$($D\to M$, 비선형이라 선형 사영에 갇히지 않음) · 디코더 $\mathbf F_2$($M\to D$, 비선형이라 $\mathcal S$가 평면이 아니어도 됨).
4. **디노이징 잡음 모형 2**: 마스킹 잡음(비율 $\nu$를 무작위로 0으로) · 가우시안 잡음(모든 특징에 독립인 평균 0 잡음).
5. **MAE의 두 부분**: 인코더(보이는 패치만) · 디코더(빠진 패치 재구성). 학습 뒤 디코더는 버리고 인코더를 분류·검출·분할에.
6. **MAE 재구성 과정 4**: 가린 자리에 위치 임베딩과 함께 마스크 토큰 삽입 · 가벼운 트랜스포머 디코더가 재구성 · 선형 투영으로 화솟값 · **가린 패치에서만** MSE 최소화.
7. **VAE의 세 핵심 아이디어**: ELBO(계산 가능한 목적, EM과 밀접) · 분할 상환 추론(인코더 신경망이 사후분포를 근사, 표본마다 따로 추론하지 않음) · 재매개변수화(표본 추출을 잡음의 결정론적 변환으로 → 역전파).
8. **ELBO 최대화의 두 효과**: 주변 가능도의 근사적 최대화 · 근사 사후분포와 참 사후분포의 KL 감소.
9. **VAE 학습 4단계와 생성**: 인코더로 $\boldsymbol\mu_n$, $\ln\boldsymbol\sigma_n^2$ · $\boldsymbol\epsilon$을 뽑아 $\mathbf z_n=\boldsymbol\sigma_n\odot\boldsymbol\epsilon+\boldsymbol\mu_n$ · 디코더로 $-\mathcal L_n$ 계산 · 역전파로 $\mathbf w,\boldsymbol\phi$를 함께 갱신. 생성은 인코더 없이 $\mathbf z\sim\N(\mathbf 0,\mathbf I)$을 디코더에.

### 짧은 유도

**(1) ELBO 분해.** $\E_q$는 $q(\mathbf z\mid\mathbf x,\boldsymbol\phi)$에 대한 기댓값입니다.
$$\begin{aligned}\ln p(\mathbf x\mid\mathbf w)&=\E_q\big[\ln p(\mathbf x\mid\mathbf w)\big]=\E_q\Big[\ln\frac{p(\mathbf x,\mathbf z\mid\mathbf w)}{p(\mathbf z\mid\mathbf x,\mathbf w)}\Big]=\E_q\Big[\ln\frac{p(\mathbf x,\mathbf z\mid\mathbf w)\,q(\mathbf z\mid\mathbf x,\boldsymbol\phi)}{q(\mathbf z\mid\mathbf x,\boldsymbol\phi)\,p(\mathbf z\mid\mathbf x,\mathbf w)}\Big]\\&=\underbrace{\E_q\Big[\ln\frac{p(\mathbf x,\mathbf z\mid\mathbf w)}{q(\mathbf z\mid\mathbf x,\boldsymbol\phi)}\Big]}_{\mathcal L(\mathbf w,\boldsymbol\phi)}+\underbrace{\E_q\Big[\ln\frac{q(\mathbf z\mid\mathbf x,\boldsymbol\phi)}{p(\mathbf z\mid\mathbf x,\mathbf w)}\Big]}_{D_{\mathrm{KL}}(q\Vert p(\mathbf z\mid\mathbf x,\mathbf w))}\end{aligned}$$
($\mathbf z$와 무관 → 곱의 규칙 → 같은 $q$를 곱하고 나눔 → 로그를 둘로.) KL은 0 이상(중간고사 10번의 옌센)이므로 $\mathcal L\le\ln p(\mathbf x\mid\mathbf w)$, 등호는 $q=p(\mathbf z\mid\mathbf x,\mathbf w)$일 때만. 옌센으로 바로: $\ln p(\mathbf x)=\ln\int q\frac{p(\mathbf x,\mathbf z)}{q}d\mathbf z\ge\int q\ln\frac{p(\mathbf x,\mathbf z)}{q}d\mathbf z=\mathcal L$.

**(2) 재구성 − KL과 VAE 손실.** $p(\mathbf x,\mathbf z\mid\mathbf w)=p(\mathbf x\mid\mathbf z,\mathbf w)p(\mathbf z)$를 넣으면 $\mathcal L=\E_q[\ln p(\mathbf x\mid\mathbf z,\mathbf w)]-\E_q\big[\ln\frac{q(\mathbf z\mid\mathbf x,\boldsymbol\phi)}{p(\mathbf z)}\big]$, 둘째 항이 $D_{\mathrm{KL}}(q\Vert p(\mathbf z))$입니다. 디코더가 $\N(\mathbf x\mid\mathbf y(\mathbf z,\mathbf w),s^2\mathbf I)$이면 $-\mathcal L=\frac1{2s^2}\E_q\lVert\mathbf x-\mathbf y\rVert^2+D_{\mathrm{KL}}+$상수, 곧 재구성 오차 + KL 규제입니다(중간고사 11번 (2)처럼 “같은 것임을 보이고 계수를 쓰라”면 $\frac1{2s^2}$).

**(3) 가우시안 KL.** $q=\N(\mu,\sigma^2)$, $p=\N(0,1)$에서 $\ln q=-\frac12\ln(2\pi\sigma^2)-\frac{(z-\mu)^2}{2\sigma^2}$, $\ln p=-\frac12\ln(2\pi)-\frac{z^2}2$, 그리고 $\E_q[(z-\mu)^2]=\sigma^2$, $\E_q[z^2]=\mu^2+\sigma^2$이므로
$$D_{\mathrm{KL}}(q\Vert p)=-\tfrac12\ln\sigma^2-\tfrac12+\tfrac12(\mu^2+\sigma^2)=\tfrac12(\mu^2+\sigma^2-\ln\sigma^2-1).$$
성분이 독립이면 성분별 합. $\ln t\le t-1$이라 각 항은 0 이상이고 $\mu=0$, $\sigma^2=1$일 때만 0입니다.

**(4) 재매개변수화 기울기는 불편.** $z_j=\sigma_j\epsilon_j+\mu_j\sim\N(\mu_j,\sigma_j^2)$이므로 $\E_q[f(\mathbf z)]=\E_{\boldsymbol\epsilon}[f(\boldsymbol\sigma\odot\boldsymbol\epsilon+\boldsymbol\mu)]$. 이제 가중치 $\N(\boldsymbol\epsilon\mid\mathbf 0,\mathbf I)$가 $\boldsymbol\phi$와 무관해 미분을 기댓값 안으로 넣을 수 있고, 표본 하나의 기울기의 기댓값이 참 기울기이므로 $L$개 평균도 불편입니다(분산은 $1/L$배).

전체 증명은 증명 모음의 「ELBO 분해와 옌센 부등식」, 「ELBO는 재구성 항에서 사전분포와의 KL을 뺀 것」, 「대각 가우시안과 표준 정규분포의 KL 발산」, 「재매개변수화 기울기는 불편 추정량이다」에 있고, 확산 모델로 이어지는 「최적 디노이저는 점수로 쓸 수 있다 (트위디 공식)」도 같은 단원에 있습니다.

### 빈칸 예상

:::ex 빈칸 1 — ELBO 분해
$\ln p(\mathbf x\mid\mathbf w)=\boxed{\text{(가)}}+D_{\mathrm{KL}}\big(\boxed{\text{(나)}}\Vert\boxed{\text{(다)}}\big)$
---
(가) $\mathcal L(\mathbf w,\boldsymbol\phi)$, (나) $q(\mathbf z\mid\mathbf x,\boldsymbol\phi)$, (다) $p(\mathbf z\mid\mathbf x,\mathbf w)$(참 사후분포).
:::

:::ex 빈칸 2 — 재구성 − KL
$\mathcal L(\mathbf w,\boldsymbol\phi)=\E_{q(\mathbf z\mid\mathbf x,\boldsymbol\phi)}\big[\boxed{\text{(가)}}\big]-D_{\mathrm{KL}}\big(q(\mathbf z\mid\mathbf x,\boldsymbol\phi)\Vert\boxed{\text{(나)}}\big)$
---
(가) $\ln p(\mathbf x\mid\mathbf z,\mathbf w)$, (나) $p(\mathbf z)=\N(\mathbf z\mid\mathbf 0,\mathbf I)$.
:::

:::ex 빈칸 3 — 재매개변수화
$\mathbf z=\boxed{\text{(가)}}\odot\boldsymbol\epsilon+\boxed{\text{(나)}}$, $\boldsymbol\epsilon\sim\boxed{\text{(다)}}$, $\partial z_j/\partial\sigma_j=\boxed{\text{(라)}}$
---
(가) $\boldsymbol\sigma(\mathbf x,\boldsymbol\phi)$, (나) $\boldsymbol\mu(\mathbf x,\boldsymbol\phi)$, (다) $\N(\mathbf 0,\mathbf I)$, (라) $\epsilon_j$.
:::

:::ex 빈칸 4 — 가우시안 KL
$D_{\mathrm{KL}}\big(\prod_j\N(z_j\mid\mu_j,\sigma_j^2)\Vert\N(\mathbf z\mid\mathbf 0,\mathbf I)\big)=\frac12\sum_{j=1}^M\big(\boxed{\text{(가)}}\big)$
---
(가) $\mu_j^2+\sigma_j^2-\ln\sigma_j^2-1$. 예: $\boldsymbol\mu=(0.5,-1.0)$, $\boldsymbol\sigma^2=(0.25,1.0)$이면 $0.9431$.
:::

:::ex 빈칸 5 — 희소 AE와 디노이징
$\widetilde E(\mathbf w)=E(\mathbf w)+\boxed{\text{(가)}}$. 최적 디노이저는 $\mathbf y^\star(\widetilde{\mathbf x})=\widetilde{\mathbf x}+\boxed{\text{(나)}}$.
---
(가) $\lambda\sum_{k=1}^K\lvert z_k\rvert$(활성에 거는 벌점), (나) $\sigma^2\nabla_{\widetilde{\mathbf x}}\ln p_\sigma(\widetilde{\mathbf x})$.
:::

:::ex 빈칸 6 — VAE의 세 아이디어
1) ELBO 2) $\boxed{\text{(가)}}$ 3) 재매개변수화 기법
---
(가) 분할 상환 추론: 인코더 신경망이 사후분포를 근사해 표본마다 따로 추론하지 않습니다.
:::

:::ex 빈칸 7 — MAE
인코더는 $\boxed{\text{(가)}}$만 받고, MSE는 $\boxed{\text{(나)}}$에서만 계산하며, 가리는 비율은 약 $\boxed{\text{(다)}}$이다.
---
(가) 보이는 패치, (나) 가린 패치, (다) 75%(BERT는 약 15%).
:::

**관련 개념 정리** [[ch19:19.1|선형 AE·PCA]] · [[ch19:19.1b|깊은 AE]] · [[ch19:19.1c|희소 AE]] · [[ch19:19.1d|디노이징 AE·점수]] · [[ch19:19.1e|마스크 AE]] · [[ch19:19.2|AE에서 VAE로]] · [[ch19:19.2b|ELBO]] · [[ch19:19.2c|분할 상환 추론]] · [[ch19:19.2d|재매개변수화]] · [[ch19:19.2e|가우시안 KL·학습]]
` },

    { id: 'x20', label: '20', title: '확산 모델', where: 'Bishop §20.1–20.4',
      secs: ['ch20:20.0', 'ch20:20.1', 'ch20:20.1b', 'ch20:20.1c', 'ch20:20.2', 'ch20:20.2b', 'ch20:20.2c', 'ch20:20.2d', 'ch20:20.3', 'ch20:20.4'],
      body: R`
### 써야 할 수식

강의 자료는 표본 생성까지입니다. ELBO의 다시 쓰기, 점수 매칭, 유도 확산은 교재로 보충한 부분이라 “(보충)”으로 표시했습니다.

| 개념 | 수식 |
|---|---|
| 순방향 한 단계 | $\mathbf z_t=\sqrt{1-\beta_t}\,\mathbf z_{t-1}+\sqrt{\beta_t}\,\boldsymbol\epsilon_t$, $\boldsymbol\epsilon_t\sim\N(\boldsymbol\epsilon_t\mid\mathbf 0,\mathbf I)$, $\mathbf z_0=\mathbf x$ |
| 순방향 분포 | $q(\mathbf z_t\mid\mathbf z_{t-1})=\N\big(\mathbf z_t\mid\sqrt{1-\beta_t}\,\mathbf z_{t-1},\ \beta_t\mathbf I\big)$ |
| 마르코프 성질 | $q(\mathbf z_t\mid\mathbf z_{t-1},\dots,\mathbf z_1,\mathbf x)=q(\mathbf z_t\mid\mathbf z_{t-1})$ |
| 분산 보존 | $\operatorname{var}[z_t]=(1-\beta_t)\operatorname{var}[z_{t-1}]+\beta_t$ (1이면 1) |
| 확산 커널 | $q(\mathbf z_t\mid\mathbf x)=\N\big(\mathbf z_t\mid\sqrt{\alpha_t}\,\mathbf x,\ (1-\alpha_t)\mathbf I\big)$, $\alpha_t=\prod_{\tau=1}^t(1-\beta_\tau)$ |
| 커널의 표본식 | $\mathbf z_t=\sqrt{\alpha_t}\,\mathbf x+\sqrt{1-\alpha_t}\,\boldsymbol\epsilon_t$ ($\boldsymbol\epsilon_t$: $\mathbf x$에서 $\mathbf z_t$까지의 잡음 전체) |
| $\mathbf z_T$의 분포 | $\alpha_T\to0$이면 $q(\mathbf z_T\mid\mathbf x)=q(\mathbf z_T)=\N(\mathbf z_T\mid\mathbf 0,\mathbf I)$ |
| 역방향 분포(계산 불가) | $q(\mathbf z_{t-1}\mid\mathbf z_t)=\frac{q(\mathbf z_t\mid\mathbf z_{t-1})\,q(\mathbf z_{t-1})}{q(\mathbf z_t)}$, $q(\mathbf z_{t-1})=\int q(\mathbf z_{t-1}\mid\mathbf x)\,p(\mathbf x)\,\mathrm d\mathbf x$ |
| 조건부 역방향 분포 | $q(\mathbf z_{t-1}\mid\mathbf z_t,\mathbf x)=\N\big(\mathbf z_{t-1}\mid\mathbf m_t(\mathbf x,\mathbf z_t),\ \sigma_t^2\mathbf I\big)$ |
| 그 평균·분산 | $\mathbf m_t=\frac{(1-\alpha_{t-1})\sqrt{1-\beta_t}\,\mathbf z_t+\sqrt{\alpha_{t-1}}\,\beta_t\,\mathbf x}{1-\alpha_t}$, $\sigma_t^2=\frac{\beta_t(1-\alpha_{t-1})}{1-\alpha_t}$ ($\alpha_0=1$) |
| 역방향 디코더 | $p(\mathbf z_{t-1}\mid\mathbf z_t,\mathbf w)=\N\big(\mathbf z_{t-1}\mid\boldsymbol\mu(\mathbf z_t,\mathbf w,t),\ \beta_t\mathbf I\big)$ |
| 디코더의 결합분포 | $p(\mathbf x,\mathbf z_1,\dots,\mathbf z_T\mid\mathbf w)=p(\mathbf z_T)\Big\{\prod_{t=2}^Tp(\mathbf z_{t-1}\mid\mathbf z_t,\mathbf w)\Big\}p(\mathbf x\mid\mathbf z_1,\mathbf w)$, $p(\mathbf z_T)=\N(\mathbf z_T\mid\mathbf 0,\mathbf I)$ |
| ELBO의 분해(보충) | $\mathcal L(\mathbf w)=\int q(\mathbf z_1\mid\mathbf x)\ln p(\mathbf x\mid\mathbf z_1,\mathbf w)\,\mathrm d\mathbf z_1-\sum_{t=2}^T\int\KL\big(q(\mathbf z_{t-1}\mid\mathbf z_t,\mathbf x)\Vert p(\mathbf z_{t-1}\mid\mathbf z_t,\mathbf w)\big)q(\mathbf z_t\mid\mathbf x)\,\mathrm d\mathbf z_t+\text{const}$ |
| 평균을 잡음으로 | $\boldsymbol\mu(\mathbf z_t,\mathbf w,t)=\frac1{\sqrt{1-\beta_t}}\Big\{\mathbf z_t-\frac{\beta_t}{\sqrt{1-\alpha_t}}\mathbf g(\mathbf z_t,\mathbf w,t)\Big\}$ ($\mathbf m_t$에서 $\boldsymbol\epsilon_t$를 $\mathbf g$로) |
| 잡음 예측 손실 | $\mathcal L(\mathbf w)=\sum_{t=1}^T\big\lVert\mathbf g\big(\sqrt{\alpha_t}\,\mathbf x+\sqrt{1-\alpha_t}\,\boldsymbol\epsilon_t,\ \mathbf w,\ t\big)-\boldsymbol\epsilon_t\big\rVert^2$ (최소화; ELBO 가중치 $\frac{\beta_t}{2(1-\alpha_t)(1-\beta_t)}$를 버림) |
| 원본 추정 | $\hat{\mathbf x}=\frac{\mathbf z_t-\sqrt{1-\alpha_t}\,\mathbf g}{\sqrt{\alpha_t}}$ |
| 표본 생성 한 단계 | $\mathbf z_{t-1}=\boldsymbol\mu(\mathbf z_t,\mathbf w,t)+\sqrt{\beta_t}\,\boldsymbol\epsilon$ ($t=T,\dots,2$); 마지막 $\mathbf x=\boldsymbol\mu(\mathbf z_1,\mathbf w,1)$ (잡음 없음) |
| 점수와 잡음 예측(보충) | $\nabla_{\mathbf z_t}\ln q(\mathbf z_t\mid\mathbf x)=-\frac{\boldsymbol\epsilon_t}{\sqrt{1-\alpha_t}}$, $\mathbf s(\mathbf z_t,\mathbf w,t)=-\frac{\mathbf g(\mathbf z_t,\mathbf w,t)}{\sqrt{1-\alpha_t}}$ |
| 분류기 유도(보충) | $\operatorname{score}(\mathbf x,\mathbf c,\lambda)=\nabla_{\mathbf x}\ln p(\mathbf x)+\lambda\,\nabla_{\mathbf x}\ln p(\mathbf c\mid\mathbf x)$ |
| 분류기 없는 유도(보충) | $\lambda\,\nabla_{\mathbf x}\ln p(\mathbf x\mid\mathbf c)+(1-\lambda)\,\nabla_{\mathbf x}\ln p(\mathbf x)$; $\tilde{\mathbf g}=\lambda\,\mathbf g(\mathbf z_t,\mathbf w,t,\mathbf c)+(1-\lambda)\,\mathbf g(\mathbf z_t,\mathbf w,t,\varnothing)$ |

**쓸 때 주의.** $\beta_t$는 **분산**이라 공분산 자리에 $\beta_t\mathbf I$, 표본식에 $\sqrt{\beta_t}$입니다. $\alpha_t$는 **누적곱**(원 논문의 $\bar\alpha_t$)이고, $\mathbf g$가 맞히는 것은 그 단계의 잡음이 아니라 **누적된 잡음 전체**입니다. 마지막 생성 단계에서 망에 넣는 시점은 1입니다.

### 그림 문제

:::fig m20Chain
:::

**빈칸 → 답.** 실선 $q(\mathbf z_t\mid\mathbf z_{t-1})$: 잡음 과정 = 순방향 분포 = **인코더**(고정) · 위 점선 $q(\mathbf z_{t-1}\mid\mathbf z_t,\mathbf x)$: **조건부 역방향 분포**, 계산 가능하고 학습 절차를 정하는 데 중요 · 아래 $p(\mathbf z_{t-1}\mid\mathbf z_t,\mathbf w)$: 잡음 과정을 되돌리는 역방향 분포 = **디코더** = 학습할 모델 · 양 끝 $\mathbf x$와 $\mathbf z_T\approx\N(\mathbf 0,\mathbf I)$.

:::fig m20Kernel
:::

**그릴 것.** 선형 스케줄($\beta_1=10^{-4}\to\beta_{1000}=0.02$)에서 $\sqrt{\alpha_t}$는 1에서 매끄럽게 줄어 $t=1000$에서 약 $0.006$, $\sqrt{1-\alpha_t}$는 $\sqrt{\beta_1}=0.01$에서 1로 커짐. 두 제곱의 합은 늘 1(분산 보존)이고 $\alpha_t=\tfrac12$인 $t\approx260$에서 $\sqrt{1/2}\approx0.707$로 만남.

:::fig m20Small
:::

**빈칸 → 답.** $\beta_t$가 크면 창(가능도)이 넓어 $q(\mathbf z_{t-1})$의 여러 봉우리를 덮어 역방향 분포가 **다봉** · 작으면 창 안에서 $q(\mathbf z_{t-1})$이 거의 일정해 **가우시안**으로 잘 근사 · 대가는 많은 잡음 제거 단계.

:::fig m20Train
:::

**빈칸 → 답.** $\mathbf x\sim\mathcal D$, $t\sim\{1,\dots,T\}$(고르게), $\boldsymbol\epsilon\sim\N(\boldsymbol\epsilon\mid\mathbf 0,\mathbf I)$ → $\mathbf z_t=\sqrt{\alpha_t}\,\mathbf x+\sqrt{1-\alpha_t}\,\boldsymbol\epsilon$ → 망 $\mathbf g(\mathbf z_t,\mathbf w,t)$(흔히 U-Net, $t$도 입력) → $\lVert\mathbf g-\boldsymbol\epsilon\rVert^2$ → 옵티마이저 한 걸음.

| 그 밖의 그림 | 빈칸 → 답 |
|---|---|
| 팬텀 영상의 잡음 추가 | $t=250$에서 병변이 흐려지고, $t=500$에서 윤곽만, $t=1000$에서 표준 가우시안 잡음과 구별되지 않음 |
| 표본 생성 경로 | $\mathbf z_T$에서 출발해 매 단계 $\boldsymbol\mu$로 옮기고 $\sqrt{\beta_t}\boldsymbol\epsilon$만큼 흔들림, 마지막 단계들에서 봉우리 하나에 정착 |
| 분류기 유도(보충) | 표본 분포 $\propto p(\mathbf x)\,p(\mathbf c\mid\mathbf x)^\lambda$; $\lambda$를 키우면 좁아지고 다른 클래스에서 멀어짐 |

### 이유를 쓰는 문제

**왜 $\mathbf z_{t-1}$에 $\sqrt{1-\beta_t}$를 곱하나?** 분산을 보존하기 위해서입니다. $\operatorname{var}[z_t]=(1-\beta_t)\operatorname{var}[z_{t-1}]+\beta_t$라 분산 1이 유지되어 모든 $\mathbf z_t$가 같은 크기 범위에 머물고, 평균은 매 단계 $\sqrt{1-\beta_t}<1$배로 줄어 결국 $\mathbf x$를 잊고 $\N(\mathbf 0,\mathbf I)$에 도달합니다. 더하기만 하면 분산이 끝없이 쌓이고 $\mathbf x$도 남습니다.

**왜 확산 커널이 학습을 효율적으로 만드나?** 가우시안 잡음을 나눠 더한 것은 알맞은 크기의 잡음을 한 번 더한 것과 같아, 임의의 $t$의 $\mathbf z_t$를 $\mathbf x$에서 **바로** 뽑을 수 있기 때문입니다. $t$단계를 시뮬레이션할 필요가 없어 미니배치의 영상마다 다른 $t$를 골라 한 번에 계산합니다.

**왜 $q(\mathbf z_{t-1}\mid\mathbf z_t)$는 안 되고 $q(\mathbf z_{t-1}\mid\mathbf z_t,\mathbf x)$는 계산되나?** 전자는 베이즈 정리의 $q(\mathbf z_{t-1})$이 모르는 자료 밀도 $p(\mathbf x)$에 대한 적분이라 계산할 수 없습니다. $\mathbf x$로 조건을 걸면 마르코프 성질로 $q(\mathbf z_t\mid\mathbf z_{t-1},\mathbf x)=q(\mathbf z_t\mid\mathbf z_{t-1})$이고 나머지도 확산 커널이라 모두 가우시안이므로 결과도 가우시안입니다. 다만 $\mathbf x$가 필요해 학습 목표를 정하는 데만 씁니다.

**왜 노이즈 증분 $\beta_t$가 작아야 하나?** 역방향 분포 $q(\mathbf z_{t-1}\mid\mathbf z_t)\propto q(\mathbf z_t\mid\mathbf z_{t-1})q(\mathbf z_{t-1})$에서 첫 인수는 폭 $\sqrt{\beta_t/(1-\beta_t)}$의 창입니다. $\beta_t$가 크면 창이 여러 봉우리를 덮어 역방향 분포가 다봉이 되고, 작으면 창 안에서 $q(\mathbf z_{t-1})$이 거의 일정해 가우시안 디코더로 잘 근사됩니다. 대가로 단계가 많이 필요합니다.

**왜 평균 대신 잡음을 예측하고 ELBO 가중치를 버리나?** $\mathbf m_t=\frac1{\sqrt{1-\beta_t}}\{\mathbf z_t-\frac{\beta_t}{\sqrt{1-\alpha_t}}\boldsymbol\epsilon_t\}$이고 $\mathbf z_t$는 입력이라 모르는 것은 $\boldsymbol\epsilon_t$뿐이므로 둘은 같은 문제입니다. 잡음은 어느 $t$에서나 평균 0, 분산 1이라 배우기 쉽습니다. 가중치는 잡음이 적은 작은 $t$를 지나치게 강조하므로 1로 두어 큰 구조를 정하는 단계에 학습을 더 쓰면 품질이 더 좋았습니다.

**왜 시점 $t$를 망의 입력으로 넣나?** 단계마다 망을 따로 두면 $T$개(예: 1000개)가 필요하기 때문입니다. $t$를 사인파 위치 부호화처럼 벡터로 넣으면 **하나의 망**이 모든 역방향 단계를 맡고, 입력·출력이 영상 크기라 U-Net을 흔히 씁니다.

**왜 생성 단계마다 새 잡음을 더하고 마지막에는 더하지 않나?** 한 단계는 $\N(\mathbf z_{t-1}\mid\boldsymbol\mu,\beta_t\mathbf I)$에서 표본을 뽑는 것이라 $\sqrt{\beta_t}\,\boldsymbol\epsilon$이 있어야 하고, 이 잡음이 표본의 다양성을 만듭니다(빼먹으면 흐린 표본). 마지막 $t=1$에서는 잡음 없는 영상을 내려고 평균만 씁니다.

**왜 분류기 없는 유도를 쓰나?(보충)** 분류기 유도는 잡음 섞인 $\mathbf z_t$에서도 동작하는 분류기를 따로 학습해야 합니다. $\nabla\ln p(\mathbf c\mid\mathbf x)=\nabla\ln p(\mathbf x\mid\mathbf c)-\nabla\ln p(\mathbf x)$를 넣으면 분류기가 사라지고, 학습 때 10–20%의 조건을 $\varnothing$으로 바꿔 한 망이 두 예측을 냅니다. $\lambda>1$은 조건에 충실해지는 대신 다양성을 잃습니다.

### 목록 문제

1. **잠재 변수 생성 모델 4가지**: GAN(판별기와의 적대적 학습) · VAE(ELBO 최대화) · 정규화 흐름(가역 변환, 정확한 가능도) · 확산 모델(점진적 잡음 추가를 거꾸로 되돌림).
2. **확산 모델의 학습과 생성**: 학습은 훈련 영상을 점점 가우시안 잡음으로 망가뜨리고 망이 원래 영상으로 되돌리는 법을 배움 · 생성은 가우시안 잡음에서 출발해 반복해서 잡음을 걷어 냄.
3. **VAE와의 관계**: 계층적 VAE · 인코더는 순방향 확산(잡음) 과정으로 **고정** · **디코더만** 학습 (+ $\mathbf z_t$는 $\mathbf x$와 같은 차원).
4. **장점 4와 한계 1**: 안정적이고 간단한 학습 · 병렬 하드웨어(GPU)에서 효율적으로 확장 · GAN의 불안정성·모드 붕괴 없음 · 최신 GAN과 같거나 더 좋은 품질 / 한계: 많은 잡음 제거 단계를 차례로 밟아야 해(망을 여러 번 통과) 생성이 비쌈($T=1000$, 한 번 20 ms면 20 s).
5. **순방향 확산의 성질 3**: 각 단계는 조건부 가우시안 · 바로 앞 상태에만 의존하는 마르코프 사슬 · 잡음 스케줄은 미리 정하고 보통 시간에 따라 증가 → 표준 가우시안으로 수렴.
6. **역방향 디코더의 설계 3**: 평균은 심층 신경망이 예측, 분산은 $\beta_t$로 고정 · $t$를 입력으로 넣어 하나의 망이 모든 단계를 맡음 · 영상에는 U-Net.
7. **DDPM 학습 알고리즘**: $\alpha_t\leftarrow\prod_{\tau=1}^t(1-\beta_\tau)$ · $\mathbf x\sim\mathcal D$ · $t\sim\{1,\dots,T\}$ · $\boldsymbol\epsilon\sim\N(\boldsymbol\epsilon\mid\mathbf 0,\mathbf I)$ · $\mathbf z_t\leftarrow\sqrt{\alpha_t}\,\mathbf x+\sqrt{1-\alpha_t}\,\boldsymbol\epsilon$ · $\mathcal L(\mathbf w)\leftarrow\lVert\mathbf g(\mathbf z_t,\mathbf w,t)-\boldsymbol\epsilon\rVert^2$ · 옵티마이저 한 걸음, 수렴할 때까지 반복.
8. **DDPM 표본 생성 알고리즘**: $\mathbf z_T\sim\N(\mathbf z\mid\mathbf 0,\mathbf I)$ · $t=T,\dots,2$에서 $\boldsymbol\mu(\mathbf z_t,\mathbf w,t)$ 계산 · $\boldsymbol\epsilon$을 뽑아 $\mathbf z_{t-1}\leftarrow\boldsymbol\mu+\sqrt{\beta_t}\,\boldsymbol\epsilon$ · $\mathbf x=\frac1{\sqrt{1-\beta_1}}\Big\{\mathbf z_1-\frac{\beta_1}{\sqrt{1-\alpha_1}}\mathbf g(\mathbf z_1,\mathbf w,1)\Big\}$.
9. **조건의 종류(보충)**: 문장(트랜스포머 인코더 + 교차 어텐션) · 영상(초해상도·인페인팅) · 잠재 확산(오토인코더의 작은 잠재 공간, Stable Diffusion).

### 짧은 유도

**(1) 확산 커널(귀납법).** $t=1$은 $\alpha_1=1-\beta_1$이라 성립합니다. $\mathbf z_{t-1}=\sqrt{\alpha_{t-1}}\,\mathbf x+\sqrt{1-\alpha_{t-1}}\,\bar{\boldsymbol\epsilon}_{t-1}$이라 하면
$$\mathbf z_t=\sqrt{1-\beta_t}\,\mathbf z_{t-1}+\sqrt{\beta_t}\,\boldsymbol\epsilon_t=\sqrt{\alpha_t}\,\mathbf x+\underbrace{\sqrt{(1-\beta_t)(1-\alpha_{t-1})}\,\bar{\boldsymbol\epsilon}_{t-1}+\sqrt{\beta_t}\,\boldsymbol\epsilon_t}_{\mathbf n}.$$
$\mathbf n$은 독립 가우시안의 합이라 평균 $\mathbf 0$, 공분산 $\big[(1-\beta_t)(1-\alpha_{t-1})+\beta_t\big]\mathbf I=\big[1-(1-\beta_t)\alpha_{t-1}\big]\mathbf I=(1-\alpha_t)\mathbf I$입니다. 따라서 $q(\mathbf z_t\mid\mathbf x)=\N(\mathbf z_t\mid\sqrt{\alpha_t}\,\mathbf x,(1-\alpha_t)\mathbf I)$이고, $\alpha_T\le\exp(-\sum_\tau\beta_\tau)\to0$이면 $\N(\mathbf z_T\mid\mathbf 0,\mathbf I)$.

**(2) 조건부 역방향 분포(제곱 완성).** 분모는 $\mathbf z_{t-1}$을 포함하지 않으므로
$$\ln q(\mathbf z_{t-1}\mid\mathbf z_t,\mathbf x)=-\frac1{2\beta_t}\lVert\mathbf z_t-\sqrt{1-\beta_t}\,\mathbf z_{t-1}\rVert^2-\frac1{2(1-\alpha_{t-1})}\lVert\mathbf z_{t-1}-\sqrt{\alpha_{t-1}}\,\mathbf x\rVert^2+\text{const}.$$
이차항 계수(정밀도) $\frac{1-\beta_t}{\beta_t}+\frac1{1-\alpha_{t-1}}=\frac{1-\alpha_t}{\beta_t(1-\alpha_{t-1})}$($(1-\beta_t)\alpha_{t-1}=\alpha_t$ 사용)의 역수가 $\sigma_t^2=\frac{\beta_t(1-\alpha_{t-1})}{1-\alpha_t}$이고, 일차항 계수 $\frac{\sqrt{1-\beta_t}}{\beta_t}\mathbf z_t+\frac{\sqrt{\alpha_{t-1}}}{1-\alpha_{t-1}}\mathbf x$에 $\sigma_t^2$를 곱하면 $\mathbf m_t=\frac{(1-\alpha_{t-1})\sqrt{1-\beta_t}\,\mathbf z_t+\sqrt{\alpha_{t-1}}\,\beta_t\,\mathbf x}{1-\alpha_t}$. $t=1$이면 $\sigma_1^2=0$, $\mathbf m_1=\mathbf x$.

**(3) KL 항 → 잡음 예측 손실, 가중치 구하기(보충).** 분산이 고정된 두 가우시안의 KL은 $\frac1{2\beta_t}\lVert\mathbf m_t-\boldsymbol\mu\rVert^2+$상수입니다. $\mathbf x=(\mathbf z_t-\sqrt{1-\alpha_t}\,\boldsymbol\epsilon_t)/\sqrt{\alpha_t}$를 $\mathbf m_t$에 넣고 $\sqrt{\alpha_{t-1}/\alpha_t}=1/\sqrt{1-\beta_t}$, $(1-\alpha_{t-1})(1-\beta_t)+\beta_t=1-\alpha_t$를 쓰면 $\mathbf m_t=\frac1{\sqrt{1-\beta_t}}\{\mathbf z_t-\frac{\beta_t}{\sqrt{1-\alpha_t}}\boldsymbol\epsilon_t\}$. $\boldsymbol\mu$를 같은 꼴로 두면 $\mathbf m_t-\boldsymbol\mu=\frac{\beta_t}{\sqrt{1-\beta_t}\sqrt{1-\alpha_t}}(\mathbf g-\boldsymbol\epsilon_t)$이므로
$$\frac1{2\beta_t}\lVert\mathbf m_t-\boldsymbol\mu\rVert^2=\frac{\beta_t}{2(1-\alpha_t)(1-\beta_t)}\lVert\mathbf g-\boldsymbol\epsilon_t\rVert^2.$$
중간고사 11번 (2)처럼 “동치를 보이고 상수를 쓰라”의 짝입니다. 이 가중치를 버린 것이 DDPM 손실입니다.

**(4) 분류기 없는 유도(보충).** $\ln p(\mathbf x\mid\mathbf c)=\ln p(\mathbf c\mid\mathbf x)+\ln p(\mathbf x)-\ln p(\mathbf c)$를 미분하면 $p(\mathbf c)$가 사라져 $\nabla\ln p(\mathbf x\mid\mathbf c)=\nabla\ln p(\mathbf x)+\nabla\ln p(\mathbf c\mid\mathbf x)$. 둘째 항에 $\lambda$를 곱한 분류기 유도에 $\nabla\ln p(\mathbf c\mid\mathbf x)=\nabla\ln p(\mathbf x\mid\mathbf c)-\nabla\ln p(\mathbf x)$를 넣으면 $\lambda\nabla\ln p(\mathbf x\mid\mathbf c)+(1-\lambda)\nabla\ln p(\mathbf x)$. $\mathbf s=-\mathbf g/\sqrt{1-\alpha_t}$라 잡음 예측도 같은 비율로 섞습니다.

전체 증명은 증명 모음의 「확산 커널의 닫힌 꼴 (귀납법)」, 「조건부 역방향 분포의 평균과 분산 (제곱 완성)」, 「KL 항이 잡음 예측 오차가 되는 이유」, 「분류기 유도와 분류기 없는 유도의 점수 분해」에 있습니다.

### 빈칸 예상

:::ex 빈칸 1 — DDPM 학습 알고리즘
$\mathbf x\sim\mathcal D$, $t\sim\boxed{\text{(가)}}$, $\boldsymbol\epsilon\sim\N(\boldsymbol\epsilon\mid\mathbf 0,\mathbf I)$, $\mathbf z_t\leftarrow\boxed{\text{(나)}}$, $\mathcal L(\mathbf w)\leftarrow\boxed{\text{(다)}}$, 옵티마이저로 한 걸음.
---
(가) $\{1,\dots,T\}$(고르게), (나) $\sqrt{\alpha_t}\,\mathbf x+\sqrt{1-\alpha_t}\,\boldsymbol\epsilon$, (다) $\lVert\mathbf g(\mathbf z_t,\mathbf w,t)-\boldsymbol\epsilon\rVert^2$.
:::

:::ex 빈칸 2 — DDPM 표본 생성
$t=T,\dots,2$: $\mathbf z_{t-1}\leftarrow\boxed{\text{(가)}}$. 마지막: $\mathbf x=\boxed{\text{(나)}}$.
---
(가) $\boldsymbol\mu(\mathbf z_t,\mathbf w,t)+\sqrt{\beta_t}\,\boldsymbol\epsilon$, (나) $\frac1{\sqrt{1-\beta_1}}\Big\{\mathbf z_1-\frac{\beta_1}{\sqrt{1-\alpha_1}}\mathbf g(\mathbf z_1,\mathbf w,1)\Big\}$(잡음 없음).
:::

:::ex 빈칸 3 — 역방향 평균
$\boldsymbol\mu(\mathbf z_t,\mathbf w,t)=\frac1{\boxed{\text{(가)}}}\Big\{\mathbf z_t-\boxed{\text{(나)}}\,\mathbf g(\mathbf z_t,\mathbf w,t)\Big\}$
---
(가) $\sqrt{1-\beta_t}$, (나) $\beta_t/\sqrt{1-\alpha_t}$.
:::

:::ex 빈칸 4 — 순방향 한 단계와 확산 커널
$q(\mathbf z_t\mid\mathbf z_{t-1})=\N\big(\mathbf z_t\mid\boxed{\text{(가)}},\ \boxed{\text{(나)}}\big)$, $q(\mathbf z_t\mid\mathbf x)=\N\big(\mathbf z_t\mid\boxed{\text{(다)}},\ \boxed{\text{(라)}}\big)$, $\alpha_t=\boxed{\text{(마)}}$
---
(가) $\sqrt{1-\beta_t}\,\mathbf z_{t-1}$, (나) $\beta_t\mathbf I$, (다) $\sqrt{\alpha_t}\,\mathbf x$, (라) $(1-\alpha_t)\mathbf I$, (마) $\prod_{\tau=1}^t(1-\beta_\tau)$.
:::

:::ex 빈칸 5 — 조건부 역방향 분포
$q(\mathbf z_{t-1}\mid\mathbf z_t,\mathbf x)=\N\big(\mathbf z_{t-1}\mid\mathbf m_t,\ \sigma_t^2\mathbf I\big)$, $\sigma_t^2=\boxed{\text{(가)}}$; $\mathbf m_t$는 $\boxed{\text{(나)}}$와 $\boxed{\text{(다)}}$의 가중 결합.
---
(가) $\beta_t(1-\alpha_{t-1})/(1-\alpha_t)$, (나) $\mathbf z_t$, (다) $\mathbf x$.
:::

:::ex 빈칸 6 — VAE와의 관계
확산 모델은 $\boxed{\text{(가)}}$ VAE이다. 인코더는 $\boxed{\text{(나)}}$로 고정되어 있고 $\boxed{\text{(다)}}$만 학습한다.
---
(가) 계층적, (나) 순방향 확산(잡음) 과정, (다) 디코더(생성 모델).
:::

:::ex 빈칸 7 — 장점과 한계
장점: 안정적이고 간단한 학습 · 병렬 하드웨어에서 효율적 확장 · $\boxed{\text{(가)}}$ · 최신 GAN 이상의 품질. 한계: $\boxed{\text{(나)}}$.
---
(가) GAN의 불안정성과 모드 붕괴가 없음, (나) 많은 잡음 제거 단계를 차례로 밟아야 해 생성이 비쌈.
:::

**관련 개념 정리** [[ch20:20.0|도입]] · [[ch20:20.1|순방향 한 단계]] · [[ch20:20.1b|확산 커널]] · [[ch20:20.1c|조건부 역방향 분포]] · [[ch20:20.2|역방향 디코더]] · [[ch20:20.2b|ELBO]] · [[ch20:20.2c|잡음 예측·학습]] · [[ch20:20.2d|표본 생성]] · [[ch20:20.3|점수 매칭]] · [[ch20:20.4|유도 확산]]
` },
  );
})();
