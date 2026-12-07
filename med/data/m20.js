/* 20 확산 모델 — Bishop 20.1–20.4, 강의 Ch20 슬라이드 1–17 (2026-12-07 추가). 슬라이드는 20.2절(표본 생성)에서 끝나므로
   ELBO의 다시 쓰기(20.2.1–20.2.3)와 20.3 점수 매칭, 20.4 유도 확산은 교재로 보충했습니다. 증명 7개는 이 파일 끝에 있습니다. */
window.EM = window.EM || { chapters: [], exams: [] };
EM.proofs = EM.proofs || [];
(function () {
  const R = String.raw;
  EM.chapters.push({
    n: 20, part: 'G', title: '확산 모델', en: 'Diffusion Models', ref: 'Bishop §20.1–20.4', plot: 'm20plot',
    fig: R`봉우리 셋인 자료 밀도(맨 아래)가 확산 커널로 흐려져 표준 가우시안(맨 위)이 되는 순방향 확산`,
    tagline: R`영상에 잡음을 조금씩 더해 완전한 잡음으로 만드는 과정은 공식 하나로 정해져 있습니다. 확산 모델은 그 과정을 한 걸음씩 거꾸로 밟는 법, 곧 “섞인 잡음을 맞히는 법”만 배웁니다.`,
    summary: R`확산 모델(DDPM)은 인코더가 고정된 계층적 VAE입니다. **순방향 인코더**는 $\mathbf z_t=\sqrt{1-\beta_t}\,\mathbf z_{t-1}+\sqrt{\beta_t}\,\boldsymbol\epsilon_t$로 가우시안 잡음을 조금씩 더하는 마르코프 사슬이고, 단계를 모두 합치면 **확산 커널** $q(\mathbf z_t|\mathbf x)=\N(\mathbf z_t|\sqrt{\alpha_t}\mathbf x,(1-\alpha_t)\mathbf I)$, $\alpha_t=\prod_\tau(1-\beta_\tau)$가 되어 임의의 $t$로 한 번에 건너뛸 수 있고, $t=T$에서는 표준 가우시안이 됩니다. 역방향 분포 $q(\mathbf z_{t-1}|\mathbf z_t)$는 모르는 자료 분포에 의존해 계산할 수 없지만, 원본 $\mathbf x$로 조건을 건 $q(\mathbf z_{t-1}|\mathbf z_t,\mathbf x)$는 평균과 분산이 닫힌 꼴인 가우시안입니다. **역방향 디코더** $p(\mathbf z_{t-1}|\mathbf z_t,\mathbf w)=\N(\mathbf z_{t-1}|\boldsymbol\mu(\mathbf z_t,\mathbf w,t),\beta_t\mathbf I)$는 노이즈 증분이 작을 때 좋은 근사이고, ELBO를 다시 쓰면 단계마다 이 둘의 KL이 남으며, 평균을 잡음으로 표현하면 학습은 결국 $\lVert\mathbf g(\sqrt{\alpha_t}\mathbf x+\sqrt{1-\alpha_t}\boldsymbol\epsilon,\mathbf w,t)-\boldsymbol\epsilon\rVert^2$을 줄이는 일이 됩니다. 생성은 $\mathbf z_T\sim\N(\mathbf z_T|\mathbf 0,\mathbf I)$에서 출발해 망을 $T$번 통과시키는 반복입니다. 끝으로 잡음 예측이 곧 점수 $\nabla\ln q(\mathbf z_t)$의 학습이라는 점(점수 매칭, SDE)과, 분류기 유도·분류기 없는 유도로 조건부 생성을 하는 방법을 교재로 보충합니다.`,
    goals: [
      R`순방향 한 단계 $\mathbf z_t=\sqrt{1-\beta_t}\mathbf z_{t-1}+\sqrt{\beta_t}\boldsymbol\epsilon_t$와 $q(\mathbf z_t|\mathbf z_{t-1})$을 쓰고, $\sqrt{1-\beta_t}$가 분산을 보존함을 보일 수 있다`,
      R`확산 커널 $q(\mathbf z_t|\mathbf x)=\N(\mathbf z_t|\sqrt{\alpha_t}\mathbf x,(1-\alpha_t)\mathbf I)$를 귀납법으로 유도하고, 주어진 스케줄에서 $\alpha_t$와 신호·잡음 계수를 계산할 수 있다`,
      R`$q(\mathbf z_{t-1}|\mathbf z_t)$가 계산 불가능한 이유를 말하고, $q(\mathbf z_{t-1}|\mathbf z_t,\mathbf x)$의 평균 $\mathbf m_t$와 분산 $\sigma_t^2$을 제곱 완성으로 유도해 계산할 수 있다`,
      R`노이즈 증분이 작아야 역방향 단계가 가우시안으로 근사되는 이유를 설명하고, 역방향 디코더의 결합분포를 쓸 수 있다`,
      R`ELBO를 재구성 항과 일관성(KL) 항으로 다시 쓰고, KL 항이 가중된 잡음 예측 오차가 됨을 유도할 수 있다`,
      R`DDPM의 학습·표본 생성 알고리즘을 단계별로 쓰고, 역방향 한 단계의 $\boldsymbol\mu$와 $\mathbf z_{t-1}$을 손으로 계산할 수 있다`,
      R`점수 함수, 잡음 제거 점수 매칭, 점수와 잡음 예측의 관계 $\mathbf s=-\mathbf g/\sqrt{1-\alpha_t}$를 설명할 수 있다`,
      R`분류기 유도와 분류기 없는 유도의 점수 식을 유도하고, 유도 척도 $\lambda$의 효과를 1차원 예로 계산할 수 있다`,
    ],
    secTitles: { '20.0': '도입', '20.1': '순방향 한 단계', '20.1b': '확산 커널', '20.1c': '조건부 역방향 분포', '20.2': '역방향 디코더', '20.2b': 'ELBO', '20.2c': '잡음 예측·학습', '20.2d': '표본 생성', '20.3': '점수 매칭', '20.4': '유도 확산' },
    sections: [
      { k: '20.0', label: '20 도입', src: '슬라이드 2–4', title: '잠재 변수 생성 모델과 확산 모델', body: R`
:::idea 쉽게 말하면
물에 떨어뜨린 잉크 한 방울은 시간이 지나면 고르게 퍼져 원래 모양을 알아볼 수 없게 됩니다. 확산 모델은 영상에 아주 작은 가우시안 잡음을 수백에서 수천 번 더해 완전한 잡음으로 만드는 과정을 미리 정해 두고, 신경망에게 그 과정을 **한 걸음씩 거꾸로** 되돌리는 법을 가르칩니다. 다 배우고 나면 순수한 잡음에서 출발해 잡음을 한 겹씩 걷어내 새 영상을 만듭니다.
:::

**잠재 변수 생성 모델.** 생성 모델링의 강력한 접근은 간단한 사전분포, 보통 표준 가우시안 $p(\mathbf z)=\N(\mathbf z|\mathbf 0,\mathbf I)$에서 **잠재 변수** $\mathbf z$를 뽑고, 심층 신경망으로 자료 공간의 $\mathbf x$로 옮기는 것입니다. 잠재 분포는 단순해도 신경망이 배우는 **비선형 사상**이 그 분포를 휘고 늘여, 자료 위에 매우 유연하고 표현력 있는 분포를 만듭니다. 단순한 잠재 공간과 강력한 디코더를 결합해 복잡한 자료 분포를 모형화하는 것입니다. 이 틀의 네 모델은 디코더를 학습하는 방법이 다릅니다.

| 모델 | 디코더를 배우는 방법 |
|---|---|
| 적대적 생성 신경망(GAN) | 판별기와의 **적대적 학습**으로 생성기를 배운다 |
| 변분 오토인코더(VAE) | **ELBO**를 최대화해 확률적 잠재 표현을 배운다 |
| 정규화 흐름 | 역변환이 있는 변환을 배워 가능도를 **정확히** 계산한다 |
| 확산 모델(DDPM) | 점진적인 잡음 추가를 **거꾸로 되돌리는 법**을 배운다 |

앞의 세 모델은 17–19단원에서 다룹니다[[ch17|적대적 생성 신경망.]][[ch18|정규화 흐름.]][[ch19|오토인코더와 VAE, ELBO.]].

**확산 모델.** 정식 이름은 잡음 제거 확산 확률 모델(denoising diffusion probabilistic model, DDPM)이고, 흔히 확산 모델(diffusion model)이라 부릅니다. 점진적인 잡음 추가 과정을 거꾸로 되돌리는 법을 배워 새 자료를 만듭니다.
- **학습**: 훈련 영상에 가우시안 잡음을 점점 더해 순수한 잡음으로 망가뜨리고($\mathbf x\to\mathbf z_1\to\mathbf z_2\to\dots\to\mathbf z_T$, 20.1절의 그림), 망은 망가진 영상에서 원래 영상 쪽으로 되돌리는 법을 배웁니다.
- **생성**: 학습이 끝나면 가우시안 잡음에서 출발해 **반복해서** 잡음을 걷어내 사실적인 표본을 만듭니다.

**VAE와의 관계.** 확산 모델은 잠재 변수 $\mathbf z_1,\dots,\mathbf z_T$가 층층이 쌓인 **계층적 VAE**(hierarchical VAE)로 해석할 수 있습니다. 다른 점은 둘입니다.
- **인코더가 고정**되어 있습니다. 순방향 확산(잡음) 과정이 인코더이고, 학습하지 않습니다.
- **디코더(생성 모델)만 학습**합니다.

또 잠재 변수 $\mathbf z_t$는 자료 $\mathbf x$와 **차원이 같습니다**. 저차원 병목을 두는 보통의 VAE와 다른 점입니다.

**장점과 한계.**
- 장점: 학습이 **안정적이고 간단**합니다(제곱오차 하나를 줄일 뿐, 적대적 게임이 없음). GPU 같은 병렬 하드웨어에서 효율적으로 규모를 키울 수 있습니다. GAN의 **불안정성과 모드 붕괴**(mode collapse)가 없습니다. 영상 품질이 최신 GAN과 같거나 더 좋습니다.
- 한계: **생성이 비쌉니다.** 역방향 과정이 잡음 제거 단계를 **차례로** 많이 밟아야 하므로, 신경망을 여러 번 통과시켜야 합니다.

:::ex 예제 1 — 생성 비용
U-Net 한 번 통과에 20 ms가 걸리는 망으로 $T=1000$단계 DDPM 표본 하나를 만드는 데 걸리는 시간은? 같은 크기의 GAN 생성기(한 번 통과)와 비교하세요.
---
단계마다 망을 한 번 통과하므로 $1000\times20\ \text{ms}=20\ \text{s}$입니다. GAN은 $\mathbf z$를 한 번 통과시키면 끝이라 $20\ \text{ms}$이므로, 확산 모델이 약 1000배 느립니다. 각 단계는 앞 단계의 출력이 있어야 시작할 수 있어 단계끼리는 병렬로 돌릴 수 없습니다. (여러 표본을 배치로 한꺼번에 만드는 것은 됩니다.)
:::

:::note 의료 영상에서의 확산 모델
확산 모델은 저선량 CT·PET 영상의 잡음 제거, 빠르게 찍은(언더샘플링한) MRI의 복원, 한 모달리티에서 다른 모달리티로의 영상 변환(MR에서 CT로 등), 드문 질환의 합성 영상으로 학습 자료를 늘리는 일 등에 쓰입니다. 대부분 측정한 영상을 조건으로 주는 **조건부** 확산 모델입니다(20.4절)[[ch16|의료 영상 특강: 저선량 영상 복원과 영상 생성.]].
:::

:::warn 확산 모델의 잠재 변수는 압축이 아니다
VAE의 $\mathbf z$는 보통 $\mathbf x$보다 훨씬 작은 요약이지만, 확산 모델의 $\mathbf z_t$는 $\mathbf x$와 같은 크기의 “잡음 섞인 영상”입니다. 차원을 줄이는 이점이 없어 영상이 클수록 계산이 많아집니다. 이 부담을 줄이려고 오토인코더의 작은 잠재 공간에서 확산을 돌리는 **잠재 확산**이 나왔습니다(20.4절).
:::
` },
      { k: '20.1', label: '20.1', src: '슬라이드 5–7', title: '순방향 인코더: 잡음을 한 단계씩 더하기', body: R`
:::idea 쉽게 말하면
한 단계마다 영상을 원점 쪽으로 아주 조금($\sqrt{1-\beta_t}$배) 줄이고, 줄인 만큼의 잡음을 섞습니다. 줄이기와 섞기의 균형이 맞아 값의 퍼짐(분산)은 그대로이면서, 원래 영상의 몫은 점점 줄고 잡음의 몫은 점점 커집니다.
:::

**순방향 확산.** 순방향 확산 과정은 여러 단계에 걸쳐 가우시안 잡음을 더해 영상을 서서히 망가뜨립니다. $\mathbf z_0\equiv\mathbf x$로 두면, 시점 $t=1,\dots,T$의 잠재 영상은 다음과 같이 만들어집니다.

:::key 순방향 확산의 한 단계
$$\mathbf z_t=\sqrt{1-\beta_t}\,\mathbf z_{t-1}+\sqrt{\beta_t}\,\boldsymbol\epsilon_t,\qquad \boldsymbol\epsilon_t\sim\N(\boldsymbol\epsilon_t|\mathbf 0,\mathbf I)$$
$$q(\mathbf z_t|\mathbf z_{t-1})=\N\big(\mathbf z_t\,\big|\,\sqrt{1-\beta_t}\,\mathbf z_{t-1},\ \beta_t\mathbf I\big)$$
$\beta_t\in(0,1)$는 그 단계의 잡음 분산(잡음 크기를 정함), $\mathbf z_0=\mathbf x$. 잡음 $\boldsymbol\epsilon_t$는 단계마다 새로 독립으로 뽑는다. $\mathbf z_{t-1}$의 공분산이 $\mathbf I$이면 $\mathbf z_t$의 공분산도 $\mathbf I$이다(분산 보존).
:::

**왜 가우시안인가.** $\mathbf z_{t-1}$을 고정하면 $\mathbf z_t$는 상수 벡터 $\sqrt{1-\beta_t}\,\mathbf z_{t-1}$에 평균 $\mathbf 0$, 공분산 $\beta_t\mathbf I$인 가우시안 잡음 $\sqrt{\beta_t}\,\boldsymbol\epsilon_t$를 더한 것이므로, 평균 $\sqrt{1-\beta_t}\,\mathbf z_{t-1}$, 공분산 $\beta_t\mathbf I$인 가우시안입니다. 곧 각 단계는 **조건부 가우시안 분포**를 따릅니다[[ch04:2.3|가우시안 분포.]].

**마르코프 사슬.** $\mathbf z_t$를 만들 때 쓰는 것은 바로 앞의 $\mathbf z_{t-1}$과 새 잡음뿐입니다. 그래서 잡음 섞인 영상의 열 $\mathbf x,\mathbf z_1,\dots,\mathbf z_T$는 각 상태가 **바로 앞 상태에만** 의존하는 마르코프 사슬(Markov chain)을 이룹니다.
$$q(\mathbf z_t|\mathbf z_{t-1},\mathbf z_{t-2},\dots,\mathbf z_1,\mathbf x)=q(\mathbf z_t|\mathbf z_{t-1}).$$

**잡음 스케줄.** $\{\beta_t\}$를 **잡음 스케줄**(noise schedule)이라 하며, 학습하지 않고 미리 정합니다. 보통 $\beta_1<\beta_2<\dots<\beta_T$로 **시간에 따라 커지게** 둡니다. 초반에는 영상에 구조가 많이 남아 있어 작은 잡음도 정보를 많이 지우므로 조심스럽게, 후반에는 이미 거의 잡음이므로 큰 걸음을 써도 됩니다. 대표적인 예가 DDPM 원 논문의 선형 스케줄($\beta_1=10^{-4}$에서 $\beta_T=0.02$까지, $T=1000$)입니다. 이렇게 하면 영상이 점점 표준 가우시안 분포로 수렴합니다(다음 절).

**$\sqrt{1-\beta_t}$를 곱하는 이유: 분산 보존.** 한 성분만 보면 $z_{t-1}$과 $\epsilon_t$가 독립이므로
$$\operatorname{var}[z_t]=(1-\beta_t)\operatorname{var}[z_{t-1}]+\beta_t.$$
$\operatorname{var}[z_{t-1}]=1$이면 $\operatorname{var}[z_t]=1$입니다. 자료를 분산 1 근처로 정규화해 두면(영상은 보통 화소 값을 $[-1,1]$로 맞춤) 모든 $\mathbf z_t$가 같은 크기 범위에 머물러, 한 신경망이 모든 단계를 다루기 쉽습니다. 동시에 평균은 매 단계 $\sqrt{1-\beta_t}<1$배로 줄어 원점으로 끌려가므로, 결국 $\mathbf x$를 잊고 표준 가우시안 $\N(\mathbf z_T|\mathbf 0,\mathbf I)$에 도달합니다.

:::fig m20Chain
:::

**그래프 모형의 세 분포.** 위 그림(슬라이드 7)에는 이 단원에서 다룰 분포 셋이 모두 나옵니다.
- $q(\mathbf z_t|\mathbf z_{t-1})$: **순방향 분포**, 잡음 과정, 곧 **인코더**. 위에서 정의했고 고정되어 있습니다.
- $q(\mathbf z_{t-1}|\mathbf z_t,\mathbf x)$: 깨끗한 영상 $\mathbf x$를 알 때의 **조건부 역방향 분포**. 닫힌 꼴로 계산되고(20.1.2절), **학습 절차를 정하는 데** 핵심입니다.
- $p(\mathbf z_{t-1}|\mathbf z_t,\mathbf w)$: 잡음 과정을 되돌리는 **역방향 분포**, 곧 **디코더**. 모수 $\mathbf w$의 신경망으로 나타내며, **우리가 학습하려는 모델**입니다(20.2절).

:::ex 예제 2 — 한 단계의 잡음 추가
정규화된 화소 값 $x=0.6$에 $\beta_1=0.04$로 첫 단계를 적용한다. 뽑힌 잡음이 $\epsilon_1=1.5$일 때 $z_1$은?
---
$$z_1=\sqrt{0.96}\times0.6+\sqrt{0.04}\times1.5=0.9798\times0.6+0.2\times1.5=0.5879+0.3=0.888.$$
원래 값의 몫은 $0.98$배로 조금 줄고, 더해지는 잡음의 표준편차는 $\sqrt{\beta_1}=0.2$입니다. 잡음에 곱해지는 것은 분산 $\beta_1$이 아니라 표준편차 $\sqrt{\beta_1}$입니다.
:::

:::ex 예제 3 — 줄이지 않고 더하기만 하면
분산 1인 자료에 $\sqrt{1-\beta_t}$를 곱하지 않고 $z_t=z_{t-1}+\sqrt{\beta}\,\epsilon_t$로 $\beta=0.02$의 잡음을 1000번 더하면 $z_{1000}$의 분산은 얼마인가? 분산 보존식을 쓰면 어떻게 되나?
---
독립인 잡음의 분산이 계속 쌓여 $1+1000\times0.02=21$이 됩니다. 단계마다 값의 범위가 넓어지고 평균 $x$도 그대로 남으므로, 마지막 분포가 $\mathbf x$와 무관한 고정된 분포가 되지 않고 망이 다룰 입력의 크기도 단계마다 다릅니다. $\sqrt{1-\beta_t}$를 곱하면 분산은 매 단계 정확히 1로 유지되고 평균은 0으로 줄어듭니다.
:::

:::warn $\beta_t$는 분산이다
$\beta_t$는 잡음의 **분산**이고, 표본을 만드는 식에 곱해지는 것은 표준편차 $\sqrt{\beta_t}$입니다. $q(\mathbf z_t|\mathbf z_{t-1})$의 공분산 자리에는 $\beta_t\mathbf I$를, 표본식에는 $\sqrt{\beta_t}\,\boldsymbol\epsilon_t$를 씁니다. 평균도 $\mathbf z_{t-1}$이 아니라 $\sqrt{1-\beta_t}\,\mathbf z_{t-1}$입니다.
:::
` },
      { k: '20.1b', label: '20.1.1', src: '슬라이드 8', title: '확산 커널: 임의의 시점으로 한 번에 건너뛰기', body: R`
:::idea 쉽게 말하면
가우시안 잡음을 여러 번 나눠 더해도, 알맞은 크기의 가우시안 잡음을 한 번에 더한 것과 분포가 같습니다. 그래서 $\mathbf z_{500}$이 필요하면 500단계를 다 밟지 않고 $\mathbf x$에서 바로 건너뛸 수 있습니다.
:::

**결합분포.** 순방향 확산 과정은 입력 영상에 가우시안 잡음을 차례로 더하는 마르코프 사슬이므로, $\mathbf x$가 주어졌을 때 잠재 변수들의 결합분포는 한 단계 분포들의 곱입니다.
$$q(\mathbf z_1,\dots,\mathbf z_t|\mathbf x)=q(\mathbf z_1|\mathbf x)\prod_{\tau=2}^tq(\mathbf z_\tau|\mathbf z_{\tau-1}).$$

**중간 상태를 적분해 없애기.** 이 결합분포에서 중간 상태 $\mathbf z_1,\dots,\mathbf z_{t-1}$을 모두 적분(주변화)하면 $\mathbf x$에서 $\mathbf z_t$로 바로 가는 분포가 남습니다. 모든 단계가 선형이고 잡음이 가우시안이라 결과도 가우시안이므로, 평균과 분산만 구하면 됩니다.

:::key 확산 커널
$$q(\mathbf z_t|\mathbf x)=\N\big(\mathbf z_t\,\big|\,\sqrt{\alpha_t}\,\mathbf x,\ (1-\alpha_t)\mathbf I\big),\qquad \alpha_t=\prod_{\tau=1}^t(1-\beta_\tau)$$
$$\mathbf z_t=\sqrt{\alpha_t}\,\mathbf x+\sqrt{1-\alpha_t}\,\boldsymbol\epsilon_t,\qquad \boldsymbol\epsilon_t\sim\N(\boldsymbol\epsilon_t|\mathbf 0,\mathbf I)$$
여기의 $\boldsymbol\epsilon_t$는 $\mathbf x$에서 $\mathbf z_t$까지 더해진 **잡음 전체**를 하나로 묶은 것이다. $\alpha_T\to0$이면 $q(\mathbf z_T|\mathbf x)=q(\mathbf z_T)=\N(\mathbf z_T|\mathbf 0,\mathbf I)$로 $\mathbf x$와 무관해진다.
:::

**두 단계로 확인하기.** $\mathbf z_1=\sqrt{1-\beta_1}\,\mathbf x+\sqrt{\beta_1}\,\boldsymbol\epsilon_1$을 다음 단계에 넣으면
$$\mathbf z_2=\sqrt{(1-\beta_2)(1-\beta_1)}\,\mathbf x+\underbrace{\sqrt{(1-\beta_2)\beta_1}\,\boldsymbol\epsilon_1+\sqrt{\beta_2}\,\boldsymbol\epsilon_2}_{\text{독립 가우시안 둘의 합}}.$$
$\mathbf x$의 계수는 $\sqrt{\alpha_2}$이고, 잡음 부분은 평균 0, 공분산 $\big[(1-\beta_2)\beta_1+\beta_2\big]\mathbf I=\big[1-(1-\beta_1)(1-\beta_2)\big]\mathbf I=(1-\alpha_2)\mathbf I$인 가우시안이므로 $\sqrt{1-\alpha_2}\,\boldsymbol\epsilon$ 하나로 쓸 수 있습니다. 같은 계산을 귀납적으로 되풀이하면 일반 $t$의 식이 나옵니다(증명).

**$\mathbf z_T$는 표준 가우시안.** $0<\beta_\tau<1$이면 $\alpha_t$는 $t$와 함께 줄어듭니다. $\ln(1-\beta)\le-\beta$이므로
$$\alpha_T=\exp\Big(\sum_{\tau=1}^T\ln(1-\beta_\tau)\Big)\le\exp\Big(-\sum_{\tau=1}^T\beta_\tau\Big)$$
이고, $\sum_\tau\beta_\tau$가 충분히 크면 $\alpha_T\approx0$입니다. 그러면 $\mathbf z_T\approx\boldsymbol\epsilon_T$라 $q(\mathbf z_T|\mathbf x)\approx\N(\mathbf z_T|\mathbf 0,\mathbf I)$이고, 이것이 $\mathbf x$에 의존하지 않으므로 주변분포 $q(\mathbf z_T)$도 같은 표준 가우시안입니다. 확산 단계가 늘면 영상은 가우시안 분포로 수렴하며, 이 점에서 **VAE의 인코더**와 닮았습니다. 다른 점은 학습되지 않고 **고정**되어 있다는 것입니다.

**학습이 효율적인 이유.** 확산 커널 덕분에 학습 때 임의의 시점 $t$의 $\mathbf z_t$를 $\mathbf x$에서 **바로 뽑을 수** 있습니다. 순방향 과정 전체를 $t$단계 시뮬레이션할 필요가 없으므로, 미니배치의 영상마다 서로 다른 $t$를 골라 한 번에 계산합니다(20.2.4절의 알고리즘).

:::fig m20Kernel
:::

:::fig m20Strip
:::

:::ex 예제 4 — 두 단계를 직접 밟기와 커널 비교
$\beta_1=0.1$, $\beta_2=0.2$, $x=1$, 단계별 잡음 $\epsilon_1=0.5$, $\epsilon_2=-1$일 때 $z_2$를 두 단계로 계산하고, 확산 커널 꼴 $z_2=\sqrt{\alpha_2}\,x+\sqrt{1-\alpha_2}\,\epsilon$으로 쓸 때의 $\epsilon$을 구하세요.
---
$z_1=\sqrt{0.9}\times1+\sqrt{0.1}\times0.5=0.9487+0.1581=1.1068$이고, $z_2=\sqrt{0.8}\times1.1068+\sqrt{0.2}\times(-1)=0.9900-0.4472=0.5427$.
$\alpha_2=0.9\times0.8=0.72$이므로 $\sqrt{\alpha_2}=0.8485$, $\sqrt{1-\alpha_2}=0.5292$이고
$$\epsilon=\frac{z_2-\sqrt{\alpha_2}\,x}{\sqrt{1-\alpha_2}}=\frac{0.5427-0.8485}{0.5292}=-0.578.$$
같은 값이 $\epsilon=\big(\sqrt{(1-\beta_2)\beta_1}\,\epsilon_1+\sqrt{\beta_2}\,\epsilon_2\big)/\sqrt{1-\alpha_2}=(0.1414-0.4472)/0.5292$로도 나옵니다. 묶인 잡음 $\epsilon$은 단계별 잡음의 가중합입니다.
:::

:::ex 예제 5 — DDPM 스케줄의 신호 대 잡음비
선형 스케줄($\beta_1=10^{-4}$에서 $\beta_{1000}=0.02$까지)로 계산하면 $\alpha_{250}=0.524$, $\alpha_{500}=0.0786$, $\alpha_{1000}=4.0\times10^{-5}$입니다. 각 시점의 신호 대 잡음비 $\mathrm{SNR}_t=\alpha_t/(1-\alpha_t)$를 구하고, $\alpha_{1000}$을 $\exp(-\sum_\tau\beta_\tau)$와 비교하세요.
---
$\mathrm{SNR}_{250}=0.524/0.476=1.10$, $\mathrm{SNR}_{500}=0.0786/0.9214=0.085$, $\mathrm{SNR}_{1000}\approx4.0\times10^{-5}$.
$\sum_{\tau=1}^{1000}\beta_\tau=1000\times\frac{10^{-4}+0.02}2=10.05$이므로 $e^{-10.05}=4.3\times10^{-5}$로, 위의 부등식대로 실제 값 $4.0\times10^{-5}$보다 조금 큽니다. $\sqrt{\alpha_{1000}}=0.0064$라 $\mathbf z_{1000}$에 남은 $\mathbf x$의 몫은 0.6 % 정도입니다.
:::

:::warn 슬라이드의 $\alpha_t$는 누적곱이다
슬라이드와 Bishop은 **누적곱** $\prod_{\tau\le t}(1-\beta_\tau)$를 $\alpha_t$라 씁니다. DDPM 원 논문(Ho 등, 2020)과 많은 구현은 한 단계 값 $1-\beta_t$를 $\alpha_t$로, 누적곱을 $\bar\alpha_t$로 씁니다. 같은 식이 슬라이드에서는 $\mathbf z_t=\sqrt{\alpha_t}\mathbf x+\sqrt{1-\alpha_t}\boldsymbol\epsilon$, 논문에서는 $\mathbf z_t=\sqrt{\bar\alpha_t}\mathbf x+\sqrt{1-\bar\alpha_t}\boldsymbol\epsilon$이므로, 다른 자료와 섞어 볼 때 기호를 꼭 맞추세요. 이 단원은 슬라이드 기호를 따릅니다[[@dnn:ch26|심층 신경망 26단원: DDPM의 forward 과정, 학습과 샘플링.]].
:::
` },
      { k: '20.1c', label: '20.1.2', src: '슬라이드 9–10', title: '조건부 분포: 원본을 알 때의 역방향 한 단계', body: R`
:::idea 쉽게 말하면
잡음 섞인 영상 $\mathbf z_t$만 보고 한 단계 덜 망가진 $\mathbf z_{t-1}$을 맞히기는 어렵습니다. 원래 영상이 무엇이었을지 모든 가능성을 따져야 하기 때문입니다. 그런데 정답 영상 $\mathbf x$를 옆에 놓고 보면 문제가 쉬워집니다. $\mathbf z_{t-1}$은 “$\mathbf z_t$와 $\mathbf x$ 사이 어딘가”에 있고, 그 위치와 퍼짐을 공식으로 정확히 구할 수 있습니다.
:::

**목표: 순방향 과정을 거꾸로.** 확산 모델의 목표는 더 잡음 많은 영상에서 덜 잡음 많은 영상을 복원해, 순방향 잡음 과정을 거꾸로 돌리는 것입니다. 곧 역방향 분포 $q(\mathbf z_{t-1}|\mathbf z_t)$가 필요합니다.

**직접 계산은 불가능.** 베이즈 정리로 쓰면[[ch03:2.1b|베이즈 정리.]]
$$q(\mathbf z_{t-1}|\mathbf z_t)=\frac{q(\mathbf z_t|\mathbf z_{t-1})\,q(\mathbf z_{t-1})}{q(\mathbf z_t)},\qquad q(\mathbf z_{t-1})=\int q(\mathbf z_{t-1}|\mathbf x)\,p(\mathbf x)\,\mathrm d\mathbf x.$$
분자의 $q(\mathbf z_t|\mathbf z_{t-1})$은 알지만, 주변분포 $q(\mathbf z_{t-1})$은 **모르는 자료 밀도 $p(\mathbf x)$로 적분**해야 하므로 계산할 수 없습니다. 훈련 자료의 경험분포로 바꾸면 $N$개 가우시안의 혼합이 되지만, $N$이 크면 계산이 무겁고 무엇보다 훈련 영상만 되풀이하는 모델이 됩니다.

**$\mathbf x$로 조건을 걸면 계산된다.** 대신 원래의 깨끗한 영상 $\mathbf x$에 조건을 건 **조건부 역방향 분포** $q(\mathbf z_{t-1}|\mathbf z_t,\mathbf x)$를 생각합니다. 베이즈 정리를 $\mathbf x$가 주어진 상태에서 쓰면
$$q(\mathbf z_{t-1}|\mathbf z_t,\mathbf x)=\frac{q(\mathbf z_t|\mathbf z_{t-1},\mathbf x)\,q(\mathbf z_{t-1}|\mathbf x)}{q(\mathbf z_t|\mathbf x)}$$
이고, 마르코프 성질로 $q(\mathbf z_t|\mathbf z_{t-1},\mathbf x)=q(\mathbf z_t|\mathbf z_{t-1})$입니다(바로 앞 상태를 알면 $\mathbf x$는 더 알려 주는 것이 없음). 오른쪽의 세 분포는 모두 앞에서 구한 가우시안(한 단계 분포와 확산 커널)이므로 왼쪽도 가우시안입니다.

:::key 조건부 역방향 분포
$$q(\mathbf z_{t-1}|\mathbf z_t,\mathbf x)=\N\big(\mathbf z_{t-1}\,\big|\,\mathbf m_t(\mathbf x,\mathbf z_t),\ \sigma_t^2\mathbf I\big)$$
$$\mathbf m_t(\mathbf x,\mathbf z_t)=\frac{(1-\alpha_{t-1})\sqrt{1-\beta_t}\,\mathbf z_t+\sqrt{\alpha_{t-1}}\,\beta_t\,\mathbf x}{1-\alpha_t},\qquad \sigma_t^2=\frac{\beta_t(1-\alpha_{t-1})}{1-\alpha_t}$$
평균은 $\mathbf z_t$와 $\mathbf x$의 가중 결합이고, 분산은 $\mathbf x$, $\mathbf z_t$와 무관하다. $\alpha_0=1$로 둔다.
:::

**유도의 줄기.** 분모 $q(\mathbf z_t|\mathbf x)$는 $\mathbf z_{t-1}$을 포함하지 않으므로, $\mathbf z_{t-1}$의 함수로는 분자만 보면 됩니다. 두 가우시안의 지수를 더해 $\mathbf z_{t-1}$에 대해 정리하면
$$-\frac12\Big[\frac{1-\beta_t}{\beta_t}+\frac1{1-\alpha_{t-1}}\Big]\lVert\mathbf z_{t-1}\rVert^2+\Big[\frac{\sqrt{1-\beta_t}}{\beta_t}\mathbf z_t+\frac{\sqrt{\alpha_{t-1}}}{1-\alpha_{t-1}}\mathbf x\Big]^T\mathbf z_{t-1}+\text{const}$$
입니다. 이차항의 계수가 정밀도 $1/\sigma_t^2$이고, 일차항의 계수에 $\sigma_t^2$을 곱한 것이 평균입니다(제곱 완성). 정밀도는
$$\frac{1-\beta_t}{\beta_t}+\frac1{1-\alpha_{t-1}}=\frac{(1-\beta_t)(1-\alpha_{t-1})+\beta_t}{\beta_t(1-\alpha_{t-1})}=\frac{1-\alpha_t}{\beta_t(1-\alpha_{t-1})}$$
이고(분자에서 $(1-\beta_t)\alpha_{t-1}=\alpha_t$를 씀), 여기서 위의 $\sigma_t^2$과 $\mathbf m_t$가 나옵니다(증명).

**해석.**
- **평균은 $\mathbf z_t$와 $\mathbf x$의 가중 결합**입니다. $\mathbf z_{t-1}$은 지금 보이는 $\mathbf z_t$와 정답 $\mathbf x$ 사이에 놓입니다.
- 분산 $\sigma_t^2=\beta_t\cdot\frac{1-\alpha_{t-1}}{1-\alpha_t}$은 $\frac{1-\alpha_{t-1}}{1-\alpha_t}<1$이므로 순방향 잡음 분산 $\beta_t$보다 작습니다. $\mathbf x$를 알면 불확실성이 줄어듭니다.
- $t=1$이면 $\alpha_0=1$이라 $\sigma_1^2=0$, $\mathbf m_1=\mathbf x$입니다. 정답을 알면 $\mathbf z_0=\mathbf x$는 확정입니다.

:::ex 예제 6 — 조건부 역방향 분포의 계산
$\beta_1=0.1$, $\beta_2=0.2$(예제 4와 같은 스케줄), $x=1$, $z_2=0.5$일 때 $q(z_1|z_2,x)$의 평균과 분산을 구하세요.
---
$\alpha_1=0.9$, $\alpha_2=0.72$. 분산은 $\sigma_2^2=\frac{0.2\times0.1}{0.28}=\frac1{14}=0.0714$(표준편차 0.267)입니다.
평균의 계수는 $z_2$ 쪽 $\frac{0.1\times\sqrt{0.8}}{0.28}=0.3194$, $x$ 쪽 $\frac{\sqrt{0.9}\times0.2}{0.28}=0.6776$이므로
$$m_2=0.3194\times0.5+0.6776\times1=0.837.$$
$z_1$은 $z_2=0.5$와 $\sqrt{\alpha_1}\,x=0.949$ 사이, 정답 쪽에 더 가깝게 놓입니다. 분산은 순방향 분산 $\beta_2=0.2$의 약 3분의 1입니다.
:::

:::warn 이 분포는 학습에만 쓸 수 있다
$q(\mathbf z_{t-1}|\mathbf z_t,\mathbf x)$는 정답 $\mathbf x$가 있어야 계산됩니다. 새 영상을 **생성할 때는 $\mathbf x$가 바로 우리가 모르는 것**이므로 이 분포로는 생성할 수 없습니다. 이 분포는 학습 때 망이 흉내 낼 “정답 역방향 단계”를 정해 주고, 생성에는 학습한 $p(\mathbf z_{t-1}|\mathbf z_t,\mathbf w)$를 씁니다. 이 다루기 쉬운 가우시안 꼴이 역방향 잡음 제거 과정을 학습하는 이론적 토대입니다.
:::
` },
      { k: '20.2', label: '20.2', src: '슬라이드 11–14', title: '역방향 디코더: 학습하는 생성 모델', body: R`
:::idea 쉽게 말하면
조건부 역방향 분포는 정답 $\mathbf x$를 알아야 쓸 수 있었습니다. 디코더는 정답 없이 $\mathbf z_t$만 보고 “한 단계 전은 대략 여기”라고 답하는 신경망입니다. 한 걸음이 충분히 작으면 그 답은 가우시안 하나로 충분하므로, 망은 그 가우시안의 평균만 맞히면 됩니다.
:::

**근사 역방향 과정.** 정확한 역방향 분포 $q(\mathbf z_{t-1}|\mathbf z_t)$는 모르는 자료 분포에 의존해 계산할 수 없습니다. 확산 모델은 대신 심층 신경망으로 **근사 역방향 과정** $p(\mathbf z_{t-1}|\mathbf z_t,\mathbf w)$를 배웁니다. 학습이 끝나면 가우시안 잡음에서 출발해 이 분포로 **반복해서 잡음을 제거**해 자료를 생성합니다.

**왜 노이즈 증분이 작아야 하나.** 역방향 분포는 베이즈 정리로 $q(\mathbf z_{t-1}|\mathbf z_t)\propto q(\mathbf z_t|\mathbf z_{t-1})\,q(\mathbf z_{t-1})$이었습니다. 이것을 $\mathbf z_{t-1}$의 함수로 보면 첫 인수는
$$q(\mathbf z_t|\mathbf z_{t-1})\propto\exp\Big(-\frac{1-\beta_t}{2\beta_t}\Big\lVert\mathbf z_{t-1}-\frac{\mathbf z_t}{\sqrt{1-\beta_t}}\Big\rVert^2\Big)$$
로, 중심 $\mathbf z_t/\sqrt{1-\beta_t}$, 폭(표준편차) $\sqrt{\beta_t/(1-\beta_t)}$인 가우시안 모양의 “창”입니다.
- $\beta_t$가 **크면** 창이 넓어 복잡한 $q(\mathbf z_{t-1})$의 여러 봉우리를 함께 덮습니다. 그 곱인 역방향 분포는 **복잡하고 봉우리가 여럿**(multimodal)이라 가우시안 하나로는 정확히 나타낼 수 없습니다.
- $\beta_t$가 **작으면** 창이 좁아 그 안에서 $q(\mathbf z_{t-1})$이 거의 일정합니다(정확히는 로그가 거의 일차식). 그 곱은 **가우시안으로 잘 근사**되어 잡음 제거 과정을 배우기 쉽습니다.

:::fig m20Small
:::

작은 노이즈 증분은 각 역방향 단계를 가우시안에 가깝게 만들어 학습을 단순하게 하지만, 그 대가로 **많은 잡음 제거 단계**가 필요합니다.

:::key 역방향 디코더
$$p(\mathbf z_{t-1}|\mathbf z_t,\mathbf w)=\N\big(\mathbf z_{t-1}\,\big|\,\boldsymbol\mu(\mathbf z_t,\mathbf w,t),\ \beta_t\mathbf I\big)$$
$$p(\mathbf x,\mathbf z_1,\dots,\mathbf z_T|\mathbf w)=p(\mathbf z_T)\Big\{\prod_{t=2}^Tp(\mathbf z_{t-1}|\mathbf z_t,\mathbf w)\Big\}\,p(\mathbf x|\mathbf z_1,\mathbf w),\qquad p(\mathbf z_T)=\N(\mathbf z_T|\mathbf 0,\mathbf I)$$
평균 $\boldsymbol\mu(\mathbf z_t,\mathbf w,t)$는 심층 신경망이 예측하고, 분산은 순방향의 $\beta_t$로 고정한다. 시점 $t$를 입력으로 넣어 **하나의 망**이 모든 역방향 단계를 맡는다. 마지막 단계 $p(\mathbf x|\mathbf z_1,\mathbf w)$도 같은 꼴이다.
:::

**식 읽기.** 결합분포는 생성 순서 그대로입니다. 표준 가우시안에서 $\mathbf z_T$를 뽑고, 학습한 역방향 과정을 $\mathbf z_{T-1},\dots,\mathbf z_1$로 반복 적용한 뒤, 마지막으로 $p(\mathbf x|\mathbf z_1,\mathbf w)$에서 영상 $\mathbf x$를 얻습니다. 인코더가 $q(\mathbf z_1,\dots,\mathbf z_T|\mathbf x)$로 $\mathbf x$에서 잡음까지 갔다면, 디코더는 같은 사슬을 반대 방향으로 갑니다.
- **분산을 고정하는 이유.** 작은 $\beta_t$에서는 역방향 분포의 분산도 대략 $\beta_t$ 정도이므로, 분산은 학습하지 않고 $\beta_t$로 두고 평균만 배웁니다. (조건부 분포의 $\sigma_t^2$을 쓰는 선택도 있고, 결과는 비슷합니다.)
- **시점 $t$를 입력으로.** 단계마다 다른 망을 두면 망이 $T$개(예: 1000개) 필요합니다. 대신 $t$를 망의 입력으로 넣어(보통 사인파 위치 부호화처럼 벡터로 바꿔 각 층에 더함) 모든 단계가 모수를 공유합니다[[ch15:12.1d|사인파 위치 부호화.]].
- **U-Net.** 입력 $\mathbf z_t$와 출력이 영상과 같은 크기이므로, 영상 생성에는 분할에서 본 **U-Net**을 흔히 씁니다[[ch14:10.5b|U-net: 인코더–디코더와 건너뛰기 연결.]].

:::ex 예제 7 — 창의 폭
$\beta_t=0.6$, $0.05$, $10^{-4}$일 때 $q(\mathbf z_t|\mathbf z_{t-1})$을 $\mathbf z_{t-1}$의 함수로 본 창의 폭 $\sqrt{\beta_t/(1-\beta_t)}$를 구하세요. 자료 분포의 봉우리 사이 거리가 1 정도라면 어느 경우에 역방향 단계를 가우시안 하나로 근사할 수 있나요?
---
$\sqrt{0.6/0.4}=1.22$, $\sqrt{0.05/0.95}=0.229$, $\sqrt{10^{-4}/0.9999}=0.0100$.
폭 1.22는 봉우리 간격보다 넓어 여러 봉우리가 함께 들어오므로 역방향 분포가 다봉이 됩니다(그림의 위 줄). 0.229에서는 대체로 봉우리 하나 안이고(아래 줄), DDPM의 첫 단계($10^{-4}$)처럼 폭이 0.01이면 그 안에서 밀도가 사실상 일정해 가우시안 근사가 매우 좋습니다.
:::

:::warn 역방향 단계가 가우시안이라는 것은 근사다
$p(\mathbf z_{t-1}|\mathbf z_t,\mathbf w)$가 가우시안이라는 것 자체가 “$\beta_t$가 작다”는 가정 위의 근사입니다. $\beta_t$를 키워 단계 수를 확 줄이면 참 역방향 분포가 다봉이 되어 가우시안 디코더로는 표현할 수 없습니다. 단계를 줄이는 빠른 표본 생성법들은 이 문제를 다른 방법으로 우회합니다.
:::
` },
      { k: '20.2b', label: '20.2.1–20.2.3', src: '보충 — 슬라이드 15의 손실을 교재대로 유도', title: '디코더의 학습: ELBO와 그 다시 쓰기', body: R`
:::idea 쉽게 말하면
가능도 $p(\mathbf x|\mathbf w)$는 $T$겹의 고차원 적분이라 직접 최대화할 수 없으므로, VAE처럼 하한(ELBO)을 대신 최대화합니다. 인코더가 고정된 가우시안이라 하한이 “단계마다 학습한 역방향 가우시안이 정답 역방향 가우시안 $q(\mathbf z_{t-1}|\mathbf z_t,\mathbf x)$와 얼마나 가까운가”의 합으로 깔끔하게 정리됩니다.
:::

슬라이드는 학습 알고리즘(다음 절)만 보여 주므로, 그 손실이 어디서 나오는지 교재 20.2.1–20.2.3절을 따라 유도합니다.

**가능도.** 디코더의 결합분포에서 잠재 변수를 모두 적분하면
$$p(\mathbf x|\mathbf w)=\int\!\cdots\!\int p(\mathbf x,\mathbf z_1,\dots,\mathbf z_T|\mathbf w)\,\mathrm d\mathbf z_1\cdots\mathrm d\mathbf z_T$$
인데, 고차원 적분이 $T$겹이고 피적분 함수에 신경망이 들어 있어 계산할 수 없습니다.

**ELBO.** 잠재 변수 $\mathbf z=(\mathbf z_1,\dots,\mathbf z_T)$의 아무 분포 $q(\mathbf z)$에 대해
$$\ln p(\mathbf x|\mathbf w)=\mathcal L(\mathbf w)+\KL\big(q(\mathbf z)\Vert p(\mathbf z|\mathbf x,\mathbf w)\big),\qquad \mathcal L(\mathbf w)=\int q(\mathbf z)\ln\frac{p(\mathbf x,\mathbf z|\mathbf w)}{q(\mathbf z)}\,\mathrm d\mathbf z$$
가 성립하고, KL 발산이 0 이상이므로 $\mathcal L(\mathbf w)\le\ln p(\mathbf x|\mathbf w)$입니다. 이것이 **증거 하한**(evidence lower bound, ELBO)입니다[[ch19|오토인코더 단원: VAE와 ELBO.]][[ch05:2.5b|KL 발산은 0 이상.]]. VAE와 달리 $q$로 **고정된 순방향 과정** $q(\mathbf z_1,\dots,\mathbf z_T|\mathbf x)$를 쓰므로, $q$에는 학습할 모수가 없고 $\mathbf w$에 대해서만 최대화합니다.

**인수분해를 넣기.** 인코더와 디코더의 인수분해를 대입하면
$$\mathcal L(\mathbf w)=\E_q\Big[\ln p(\mathbf z_T)+\sum_{t=2}^T\ln\frac{p(\mathbf z_{t-1}|\mathbf z_t,\mathbf w)}{q(\mathbf z_t|\mathbf z_{t-1},\mathbf x)}-\ln q(\mathbf z_1|\mathbf x)+\ln p(\mathbf x|\mathbf z_1,\mathbf w)\Big]$$
입니다($\E_q$는 $q(\mathbf z_1,\dots,\mathbf z_T|\mathbf x)$에 대한 기댓값, $q(\mathbf z_t|\mathbf z_{t-1},\mathbf x)=q(\mathbf z_t|\mathbf z_{t-1})$). 이 꼴 그대로 몬테카를로로 추정하면 $\mathbf z_{t-1}$과 $\mathbf z_t$를 함께 뽑아야 해 분산이 큽니다. 게다가 분모의 $q(\mathbf z_t|\mathbf z_{t-1},\mathbf x)$는 앞으로 가는 분포라, 분자의 뒤로 가는 $p(\mathbf z_{t-1}|\mathbf z_t,\mathbf w)$와 짝이 맞지 않습니다.

**다시 쓰기.** 베이즈 정리로 순방향 분포를 조건부 역방향 분포로 바꿉니다.
$$q(\mathbf z_t|\mathbf z_{t-1},\mathbf x)=\frac{q(\mathbf z_{t-1}|\mathbf z_t,\mathbf x)\,q(\mathbf z_t|\mathbf x)}{q(\mathbf z_{t-1}|\mathbf x)}.$$
그러면 합 안에 생기는 $\ln\frac{q(\mathbf z_{t-1}|\mathbf x)}{q(\mathbf z_t|\mathbf x)}$가 $t=2,\dots,T$에 걸쳐 연쇄적으로 지워져(망원 합) $\ln q(\mathbf z_1|\mathbf x)-\ln q(\mathbf z_T|\mathbf x)$만 남고, 그 $\ln q(\mathbf z_1|\mathbf x)$는 바깥의 $-\ln q(\mathbf z_1|\mathbf x)$와 상쇄됩니다.

:::key ELBO의 분해
$$\begin{aligned}\mathcal L(\mathbf w)=\;&\underbrace{\int q(\mathbf z_1|\mathbf x)\ln p(\mathbf x|\mathbf z_1,\mathbf w)\,\mathrm d\mathbf z_1}_{\text{재구성 항}}\\&-\underbrace{\sum_{t=2}^T\int\KL\big(q(\mathbf z_{t-1}|\mathbf z_t,\mathbf x)\,\Vert\,p(\mathbf z_{t-1}|\mathbf z_t,\mathbf w)\big)\,q(\mathbf z_t|\mathbf x)\,\mathrm d\mathbf z_t}_{\text{일관성 항}}+\text{const}\end{aligned}$$
상수 $\E_q[\ln p(\mathbf z_T)-\ln q(\mathbf z_T|\mathbf x)]$는 $\mathbf w$와 무관하다. 각 KL은 두 가우시안 사이의 것이라 닫힌 꼴이다.
:::

**두 항의 뜻.**
- **재구성 항**(reconstruction term): $\mathbf z_1$에서 원래 영상 $\mathbf x$를 얼마나 잘 되돌리는지 잽니다. VAE의 재구성 항과 같은 역할입니다.
- **일관성 항**(consistency terms): 단계마다 학습한 역방향 단계 $p(\mathbf z_{t-1}|\mathbf z_t,\mathbf w)$가 정답을 아는 역방향 단계 $q(\mathbf z_{t-1}|\mathbf z_t,\mathbf x)$와 얼마나 가까운지 잽니다. 이제 $\mathbf z_t$ 하나만 확산 커널 $q(\mathbf z_t|\mathbf x)$에서 뽑으면 되고, KL은 해석적으로 계산됩니다.

**가우시안끼리의 KL.** $D$차원 등방 가우시안 $\N(\mathbf z|\mathbf m,\sigma^2\mathbf I)$와 $\N(\mathbf z|\boldsymbol\mu,\beta\mathbf I)$ 사이의 KL은
$$\KL=\frac D2\Big(\frac{\sigma^2}\beta-1-\ln\frac{\sigma^2}\beta\Big)+\frac1{2\beta}\lVert\mathbf m-\boldsymbol\mu\rVert^2$$
입니다. 분산 $\sigma_t^2$과 $\beta_t$는 모두 고정이므로 첫 항은 상수이고, 일관성 항의 KL은
$$\KL\big(q(\mathbf z_{t-1}|\mathbf z_t,\mathbf x)\Vert p(\mathbf z_{t-1}|\mathbf z_t,\mathbf w)\big)=\frac1{2\beta_t}\big\lVert\mathbf m_t(\mathbf x,\mathbf z_t)-\boldsymbol\mu(\mathbf z_t,\mathbf w,t)\big\rVert^2+\text{const}$$
가 됩니다. 곧 **망의 평균 $\boldsymbol\mu$가 조건부 역방향 분포의 평균 $\mathbf m_t$를 맞히도록** 하는 제곱오차 회귀입니다.

:::ex 예제 8 — $T=3$에서 망원 합 확인
$T=3$일 때 ELBO의 합 부분을 풀어 써서 상자의 정리가 성립함을 확인하세요.
---
합은 $t=2,3$의 두 항이고, 다시 쓴 순방향 분포를 넣으면
$$\ln\frac{p(\mathbf z_1|\mathbf z_2,\mathbf w)}{q(\mathbf z_1|\mathbf z_2,\mathbf x)}+\ln\frac{q(\mathbf z_1|\mathbf x)}{q(\mathbf z_2|\mathbf x)}+\ln\frac{p(\mathbf z_2|\mathbf z_3,\mathbf w)}{q(\mathbf z_2|\mathbf z_3,\mathbf x)}+\ln\frac{q(\mathbf z_2|\mathbf x)}{q(\mathbf z_3|\mathbf x)}$$
입니다. $\ln q(\mathbf z_2|\mathbf x)$가 지워져 둘째·넷째 항이 $\ln q(\mathbf z_1|\mathbf x)-\ln q(\mathbf z_3|\mathbf x)$가 되고, 바깥의 $-\ln q(\mathbf z_1|\mathbf x)$와 상쇄됩니다. 남는 것은 $\ln p(\mathbf x|\mathbf z_1,\mathbf w)$, 두 개의 $\ln(p/q)$, 그리고 $\ln p(\mathbf z_3)-\ln q(\mathbf z_3|\mathbf x)$로 상자의 식과 같습니다.
:::

:::warn ELBO 최대화는 가능도 최대화와 같지 않다
$\mathcal L(\mathbf w)$를 키우는 것은 하한을 키우는 것입니다. 간격은 $\KL\big(q(\mathbf z|\mathbf x)\Vert p(\mathbf z|\mathbf x,\mathbf w)\big)$이고, VAE와 달리 $q$가 고정이라 이 간격을 $q$ 쪽에서 줄일 수는 없습니다. 디코더가 순방향 과정의 참 역방향을 잘 배울수록 간격이 작아집니다.
:::
` },
      { k: '20.2c', label: '20.2.4', src: '슬라이드 15 · 유도는 교재 20.2.4로 보충', title: '잡음 예측과 DDPM 학습 알고리즘', body: R`
:::idea 쉽게 말하면
“한 단계 전 영상의 평균”을 맞히는 대신 “이 영상에 섞인 잡음”을 맞히게 합니다. 두 문제는 수학적으로 같지만, 잡음은 어느 시점에서나 평균 0, 분산 1로 크기가 같아 신경망이 배우기 훨씬 쉽습니다.
:::

**평균을 잡음으로 쓰기.** 확산 커널 $\mathbf z_t=\sqrt{\alpha_t}\mathbf x+\sqrt{1-\alpha_t}\,\boldsymbol\epsilon_t$를 $\mathbf x$에 대해 풀면
$$\mathbf x=\frac1{\sqrt{\alpha_t}}\mathbf z_t-\frac{\sqrt{1-\alpha_t}}{\sqrt{\alpha_t}}\boldsymbol\epsilon_t.$$
이것을 $\mathbf m_t(\mathbf x,\mathbf z_t)$에 넣고 정리하면($\sqrt{\alpha_{t-1}}/\sqrt{\alpha_t}=1/\sqrt{1-\beta_t}$와 $(1-\alpha_{t-1})(1-\beta_t)+\beta_t=1-\alpha_t$를 씀)
$$\mathbf m_t(\mathbf x,\mathbf z_t)=\frac1{\sqrt{1-\beta_t}}\Big\{\mathbf z_t-\frac{\beta_t}{\sqrt{1-\alpha_t}}\boldsymbol\epsilon_t\Big\}$$
입니다. $\mathbf z_t$는 망의 입력이므로 모르는 것은 $\boldsymbol\epsilon_t$뿐입니다. 그래서 망 $\mathbf g(\mathbf z_t,\mathbf w,t)$가 **$\mathbf x$에서 $\mathbf z_t$를 만들 때 더해진 잡음 전체**를 예측하게 하고, 평균을 같은 꼴로 둡니다.
$$\boldsymbol\mu(\mathbf z_t,\mathbf w,t)=\frac1{\sqrt{1-\beta_t}}\Big\{\mathbf z_t-\frac{\beta_t}{\sqrt{1-\alpha_t}}\mathbf g(\mathbf z_t,\mathbf w,t)\Big\}.$$

**KL 항이 잡음 오차가 된다.** 두 평균의 차는 $\mathbf m_t-\boldsymbol\mu=\frac{\beta_t}{\sqrt{1-\beta_t}\sqrt{1-\alpha_t}}(\mathbf g-\boldsymbol\epsilon_t)$이므로
$$\frac1{2\beta_t}\lVert\mathbf m_t-\boldsymbol\mu\rVert^2=\frac{\beta_t}{2(1-\alpha_t)(1-\beta_t)}\big\lVert\mathbf g\big(\sqrt{\alpha_t}\mathbf x+\sqrt{1-\alpha_t}\,\boldsymbol\epsilon_t,\mathbf w,t\big)-\boldsymbol\epsilon_t\big\rVert^2$$
입니다. 재구성 항도 $\ln p(\mathbf x|\mathbf z_1,\mathbf w)=-\frac1{2\beta_1}\lVert\mathbf x-\boldsymbol\mu(\mathbf z_1,\mathbf w,1)\rVert^2+\text{const}$에서 $1-\alpha_1=\beta_1$을 쓰면 $-\frac1{2(1-\beta_1)}\lVert\mathbf g(\mathbf z_1,\mathbf w,1)-\boldsymbol\epsilon_1\rVert^2+\text{const}$로, 위 식에 $t=1$을 넣은 것과 같은 꼴입니다. 그래서 $t=1,\dots,T$를 한 합으로 묶을 수 있습니다.

:::key 잡음 예측 손실
$$\mathcal L(\mathbf w)=\sum_{t=1}^T\big\lVert\mathbf g\big(\sqrt{\alpha_t}\,\mathbf x+\sqrt{1-\alpha_t}\,\boldsymbol\epsilon_t,\ \mathbf w,\ t\big)-\boldsymbol\epsilon_t\big\rVert^2$$
ELBO의 단계 $t$ 항은 $-\frac{\beta_t}{2(1-\alpha_t)(1-\beta_t)}\lVert\mathbf g-\boldsymbol\epsilon_t\rVert^2+\text{const}$이고, 그 가중치를 버린 것이 이 손실이다(DDPM). 망 $\mathbf g$는 $\mathbf x$에서 $\mathbf z_t$를 만들 때 더해진 **잡음 전체** $\boldsymbol\epsilon_t$를 예측한다.
:::

슬라이드 15는 이 손실에 ELBO와 같은 기호 $\mathcal L(\mathbf w)$를 씁니다. 20.2.1–20.2.3절의 $\mathcal L(\mathbf w)$는 **최대화할** 하한이고, 여기의 $\mathcal L(\mathbf w)$는 **최소화할** 제곱오차이므로 부호가 반대입니다. 문맥으로 구분하세요.

**가중치를 버리는 이유.** 가중치 $\frac{\beta_t}{2(1-\alpha_t)(1-\beta_t)}$는 $t$에 따라 크게 달라, 잡음이 아주 적은 작은 $t$의 쉬운 항을 지나치게 강조합니다. 가중치를 모두 1로 두면 잡음이 많은 어려운 단계에 상대적으로 더 힘을 주게 되고, 실험적으로 표본 품질이 더 좋았습니다(Ho 등, 2020). 엄밀한 ELBO는 아니지만, 각 항의 최적해(참 잡음의 조건부 기댓값)는 가중치와 무관하므로 망이 충분히 표현력 있으면 같은 답을 향합니다.

**학습 알고리즘(슬라이드 15).** 입력은 훈련 자료 $\mathcal D=\{\mathbf x_n\}$과 잡음 스케줄 $\{\beta_1,\dots,\beta_T\}$, 출력은 망의 모수 $\mathbf w$입니다.
1. $t=1,\dots,T$에 대해 베타로부터 알파를 계산한다: $\alpha_t\leftarrow\prod_{\tau=1}^t(1-\beta_\tau)$.
2. 자료점 하나를 뽑는다: $\mathbf x\sim\mathcal D$.
3. 마르코프 사슬 위의 시점 하나를 고르게 뽑는다: $t\sim\{1,\dots,T\}$.
4. 잡음 벡터를 뽑는다: $\boldsymbol\epsilon\sim\N(\boldsymbol\epsilon|\mathbf 0,\mathbf I)$.
5. 잡음 섞인 잠재 변수를 계산한다: $\mathbf z_t\leftarrow\sqrt{\alpha_t}\,\mathbf x+\sqrt{1-\alpha_t}\,\boldsymbol\epsilon$.
6. 손실 항을 계산한다: $\mathcal L(\mathbf w)\leftarrow\lVert\mathbf g(\mathbf z_t,\mathbf w,t)-\boldsymbol\epsilon\rVert^2$.
7. 옵티마이저로 한 걸음 갱신한다. 수렴할 때까지 2–7을 되풀이하고 $\mathbf w$를 돌려준다.

$t$를 고르게 뽑는 것은 합 $\sum_t$의 몬테카를로 추정이고, 실제로는 미니배치의 영상마다 서로 다른 $t$와 $\boldsymbol\epsilon$을 뽑아 손실을 평균합니다.

:::fig m20Train
:::

:::ex 예제 9 — 단계별 ELBO 가중치
DDPM의 선형 스케줄에서 $t=1$($\beta_1=10^{-4}$, $\alpha_1=0.9999$)과 $t=500$($\beta_{500}=0.01004$, $\alpha_{500}=0.0786$)의 가중치 $\frac{\beta_t}{2(1-\alpha_t)(1-\beta_t)}$를 구하세요.
---
$t=1$: $1-\alpha_1=\beta_1$이므로 $\frac1{2(1-\beta_1)}=\frac1{2\times0.9999}=0.500$.
$t=500$: $\frac{0.01004}{2\times0.9214\times0.98996}=0.00550$.
엄밀한 ELBO는 $t=1$ 항에 $t=500$ 항보다 약 91배 큰 가중치를 줍니다. 단순화한 손실은 이 차이를 없애, 영상의 큰 구조를 정하는 잡음 많은 단계에 학습을 더 씁니다.
:::

:::ex 예제 10 — 예측한 잡음으로 원본 추정하기
$\alpha_t=0.64$인 시점에서 $z_t=0.2$이고 망이 $g=-0.5$를 예측했다. 이 예측이 뜻하는 깨끗한 값 $\hat x$는?
---
확산 커널을 $x$에 대해 풀고 잡음 자리에 $g$를 넣으면
$$\hat x=\frac{z_t-\sqrt{1-\alpha_t}\,g}{\sqrt{\alpha_t}}=\frac{0.2-0.6\times(-0.5)}{0.8}=0.625.$$
잡음 예측과 원본 예측은 이 식으로 서로 바뀝니다. 그래도 잡음을 예측하게 하는 것은, 목표의 크기가 모든 $t$에서 같아(평균 0, 분산 1) 망이 다루기 쉽기 때문입니다.
:::

:::warn $\mathbf g$가 맞히는 것은 그 단계의 잡음이 아니다
$\mathbf g(\mathbf z_t,\mathbf w,t)$의 목표 $\boldsymbol\epsilon_t$는 확산 커널의 잡음, 곧 $\mathbf x$에서 $\mathbf z_t$까지 **누적된 잡음 전체**입니다. 순방향 한 단계식 $\mathbf z_t=\sqrt{1-\beta_t}\,\mathbf z_{t-1}+\sqrt{\beta_t}\,\boldsymbol\epsilon_t$에서 그 단계에 새로 더한 잡음과는 다릅니다. 슬라이드 6과 8(그리고 교재)이 두 식에 같은 기호 $\boldsymbol\epsilon_t$를 써서 헷갈리기 쉽습니다.
:::
` },
      { k: '20.2d', label: '20.2.5', src: '슬라이드 16–17', title: '새 표본 생성하기', body: R`
:::idea 쉽게 말하면
학습한 망은 “지금 영상에 섞인 잡음은 이것”이라고 알려 줍니다. 그 잡음 중 한 단계 몫을 빼서 영상을 조금 깨끗하게 하고, 다음 단계가 너무 확정적이지 않도록 작은 잡음을 새로 섞습니다. 이것을 $T$번 되풀이합니다.
:::

**표본 생성 알고리즘(슬라이드 16).** 입력은 학습한 잡음 제거 망 $\mathbf g(\mathbf z,\mathbf w,t)$와 잡음 스케줄 $\{\beta_1,\dots,\beta_T\}$, 출력은 자료 공간의 표본 벡터 $\mathbf x$입니다.
1. 마지막 잠재 공간에서 뽑는다: $\mathbf z_T\sim\N(\mathbf z|\mathbf 0,\mathbf I)$.
2. $t=T,T-1,\dots,2$에 대해 알파 $\alpha_t\leftarrow\prod_{\tau=1}^t(1-\beta_\tau)$를 계산하고, 망의 출력으로 $\boldsymbol\mu(\mathbf z_t,\mathbf w,t)$를 계산한다.
3. 같은 $t$에서 잡음 벡터 $\boldsymbol\epsilon\sim\N(\boldsymbol\epsilon|\mathbf 0,\mathbf I)$를 뽑아 크기를 맞춰 더한다: $\mathbf z_{t-1}\leftarrow\boldsymbol\mu(\mathbf z_t,\mathbf w,t)+\sqrt{\beta_t}\,\boldsymbol\epsilon$.
4. 마지막 잡음 제거 단계: $\mathbf x=\frac1{\sqrt{1-\beta_1}}\Big\{\mathbf z_1-\frac{\beta_1}{\sqrt{1-\alpha_1}}\mathbf g(\mathbf z_1,\mathbf w,1)\Big\}$를 돌려준다.

:::key DDPM 표본 생성 단계
$$\mathbf z_{t-1}=\boldsymbol\mu(\mathbf z_t,\mathbf w,t)+\sqrt{\beta_t}\,\boldsymbol\epsilon,\qquad \boldsymbol\mu(\mathbf z_t,\mathbf w,t)=\frac1{\sqrt{1-\beta_t}}\Big\{\mathbf z_t-\frac{\beta_t}{\sqrt{1-\alpha_t}}\,\mathbf g(\mathbf z_t,\mathbf w,t)\Big\}$$
$\mathbf z_T\sim\N(\mathbf z_T|\mathbf 0,\mathbf I)$에서 시작해 $t=T,\dots,2$에서 되풀이하고, 마지막 $t=1$에서는 잡음을 더하지 않고 $\mathbf x=\boldsymbol\mu(\mathbf z_1,\mathbf w,1)$을 낸다.
:::

**식 읽기.** 한 단계는 역방향 디코더 $\N(\mathbf z_{t-1}|\boldsymbol\mu,\beta_t\mathbf I)$에서 표본 하나를 뽑는 것일 뿐입니다(조상 표본 추출, ancestral sampling). 평균 $\boldsymbol\mu$는 예측한 잡음의 $\frac{\beta_t}{\sqrt{1-\alpha_t}}$배를 빼고 $\frac1{\sqrt{1-\beta_t}}$배로 키우는데, 키우는 것은 순방향에서 매 단계 $\sqrt{1-\beta_t}$배로 줄였던 것을 되돌리는 것이고, 빼는 양은 누적 잡음 가운데 **이 한 단계 몫**입니다. 마지막 단계에서 잡음을 더하지 않는 것은 잡음 없는 영상을 내놓기 위해서입니다.

:::fig m20Paths
:::

그림에서 보듯 초반 단계에서는 경로가 거의 무작위로 움직이고, $t$가 작아질수록 망의 예측이 경로를 자료의 봉우리 쪽으로 강하게 끌어당깁니다. 매 단계 새로 더하는 잡음 덕분에 같은 출발점에서도 다른 표본이 나오며, 이것이 표본의 **다양성**을 만듭니다.

**비용.** 표본 하나에 망을 $T$번 차례로 통과시켜야 합니다($T=1000$이면 1000번). 학습은 $t$ 하나를 골라 한 번 통과로 끝나지만 생성은 그렇지 않다는 비대칭이 확산 모델의 가장 큰 약점입니다. 이를 줄이려고 같은 망으로 단계를 건너뛰는 결정적 표본 생성(DDIM), 확률 흐름 ODE를 큰 걸음으로 푸는 수치 해법(20.3절), 여러 단계를 한 단계로 줄이는 증류, 작은 잠재 공간에서 확산을 돌리는 잠재 확산(20.4절) 등을 씁니다.

:::ex 예제 11 — 역방향 한 단계
$\beta_t=0.02$, $\alpha_t=0.5$인 시점에서 $z_t=1.2$, 망의 출력 $g=0.8$, 새로 뽑은 잡음 $\epsilon=-0.5$일 때 $\mu$와 $z_{t-1}$을 구하세요.
---
$$\mu=\frac1{\sqrt{0.98}}\Big(1.2-\frac{0.02}{\sqrt{0.5}}\times0.8\Big)=\frac{1.2-0.02263}{0.98995}=1.1893.$$
$z_{t-1}=1.1893+\sqrt{0.02}\times(-0.5)=1.1893-0.0707=1.1186$.
한 단계에서 빼는 잡음은 $0.0226$으로 작고, 새로 더하는 잡음의 표준편차는 $0.141$입니다. 한 단계의 변화는 작고, 많은 단계가 모여 잡음이 영상이 됩니다.
:::

:::warn 마지막 단계의 시점 인수는 1이다
슬라이드 16의 마지막 줄은 $\mathbf g(\mathbf z_1,\mathbf w,t)$로 적혀 있지만, 반복문이 끝난 뒤의 이 단계는 $\mathbf z_1$에서 $\mathbf x$로 가는 $t=1$ 단계이므로 망에 넣는 시점도 1이어야 합니다: $\mathbf x=\frac1{\sqrt{1-\beta_1}}\big\{\mathbf z_1-\frac{\beta_1}{\sqrt{1-\alpha_1}}\mathbf g(\mathbf z_1,\mathbf w,1)\big\}=\boldsymbol\mu(\mathbf z_1,\mathbf w,1)$. 반복문 변수 $t$는 마지막에 2이므로 그대로 넣으면 다른 잡음 수준의 예측을 쓰게 됩니다.
:::

:::warn 학습과 생성의 $\boldsymbol\epsilon$은 다르다
학습 때의 $\boldsymbol\epsilon$은 $\mathbf z_t$를 만든 **정답 잡음**(망이 맞힐 목표)이고, 생성 때의 $\boldsymbol\epsilon$은 역방향 분포에서 표본을 뽑으려고 **새로 더하는 잡음**입니다. 생성 단계에서 망의 출력 $\mathbf g$를 더하거나, 마지막이 아닌 단계에서 새 잡음을 빼먹고 $\boldsymbol\mu$만 이어 가면 분산이 줄어 다양성이 사라지고 흐린 표본이 나오기 쉽습니다.
:::
` },
      { k: '20.3', label: '20.3–20.3.4', src: '보충 — 교재 20.3 (슬라이드에 없음)', title: '점수 매칭: 잡음 예측의 또 다른 얼굴', body: R`
:::idea 쉽게 말하면
어떤 점에서 로그 밀도가 가장 가파르게 커지는 방향을 가리키는 화살표를 **점수**(score)라 합니다. 잡음 섞인 영상에 “섞인 잡음”을 알면 그 반대 방향이 곧 깨끗한 영상 쪽, 밀도가 높은 쪽이므로, 잡음 예측 망은 사실 점수를 배우고 있는 것입니다.
:::

슬라이드는 20.2절에서 끝나지만, 교재의 남은 두 절은 확산 모델을 보는 다른 시각과 실제 응용의 핵심이라 짧게 정리합니다.

**점수 함수.** 밀도 $p(\mathbf x)$의 점수 함수(score function)는 로그 밀도의 $\mathbf x$에 대한 기울기입니다.
$$\mathbf s(\mathbf x)=\nabla_{\mathbf x}\ln p(\mathbf x).$$
$p(\mathbf x)=\tilde p(\mathbf x)/Z$에서 정규화 상수 $Z$는 $\mathbf x$와 무관하므로 $\nabla\ln p=\nabla\ln\tilde p$입니다. **정규화 상수를 몰라도** 점수는 정해집니다. 점수만 알면 랑주뱅 동역학(Langevin dynamics)으로 표본을 만들 수 있습니다.
$$\mathbf z^{(\tau+1)}=\mathbf z^{(\tau)}+\eta\,\nabla_{\mathbf z}\ln p(\mathbf z^{(\tau)})+\sqrt{2\eta}\,\boldsymbol\epsilon^{(\tau)},\qquad \boldsymbol\epsilon^{(\tau)}\sim\N(\boldsymbol\epsilon^{(\tau)}|\mathbf 0,\mathbf I).$$
밀도가 높은 쪽으로 오르면서 잡음으로 흔들리며, 걸음 $\eta$가 작고 반복이 많으면 $p$의 표본이 됩니다.

**점수 손실과 그 수정.** 망 $\mathbf s(\mathbf x,\mathbf w)$로 점수를 배우는 자연스러운 손실은
$$J(\mathbf w)=\frac12\int\lVert\mathbf s(\mathbf x,\mathbf w)-\nabla_{\mathbf x}\ln p(\mathbf x)\rVert^2\,p(\mathbf x)\,\mathrm d\mathbf x$$
이지만, 참 점수 $\nabla\ln p$를 모르므로 그대로는 쓸 수 없습니다. 자료에 잡음을 섞은 $q(\mathbf z|\mathbf x,\sigma)=\N(\mathbf z|\mathbf x,\sigma^2\mathbf I)$와 그 주변분포 $q(\mathbf z)=\int q(\mathbf z|\mathbf x,\sigma)p(\mathbf x)\,\mathrm d\mathbf x$를 두고 $q(\mathbf z)$의 점수를 배우게 하면 다음이 성립합니다.

:::key 잡음 제거 점수 매칭
$$\begin{aligned}&\frac12\!\int\!\lVert\mathbf s(\mathbf z,\mathbf w)-\nabla_{\mathbf z}\ln q(\mathbf z)\rVert^2q(\mathbf z)\,\mathrm d\mathbf z\\&\quad=\frac12\!\iint\!\lVert\mathbf s(\mathbf z,\mathbf w)-\nabla_{\mathbf z}\ln q(\mathbf z|\mathbf x,\sigma)\rVert^2q(\mathbf z|\mathbf x,\sigma)\,p(\mathbf x)\,\mathrm d\mathbf z\,\mathrm d\mathbf x+\text{const}\end{aligned}$$
오른쪽의 목표 $\nabla_{\mathbf z}\ln q(\mathbf z|\mathbf x,\sigma)=-(\mathbf z-\mathbf x)/\sigma^2=-\boldsymbol\epsilon/\sigma$ ($\mathbf z=\mathbf x+\sigma\boldsymbol\epsilon$)는 계산할 수 있다. 상수는 $\mathbf w$와 무관하므로 두 손실의 최소점이 같다.
:::

**확산 모델과의 연결.** 확산 커널 $q(\mathbf z_t|\mathbf x)=\N(\mathbf z_t|\sqrt{\alpha_t}\mathbf x,(1-\alpha_t)\mathbf I)$에 같은 논리를 적용하면 목표는
$$\nabla_{\mathbf z_t}\ln q(\mathbf z_t|\mathbf x)=-\frac{\mathbf z_t-\sqrt{\alpha_t}\mathbf x}{1-\alpha_t}=-\frac{\boldsymbol\epsilon_t}{\sqrt{1-\alpha_t}}$$
입니다. 점수 매칭 손실과 잡음 예측 손실은 척도만 다를 뿐 같은 것입니다.

:::key 점수와 잡음 예측의 관계
$$\mathbf s(\mathbf z_t,\mathbf w,t)=-\frac{\mathbf g(\mathbf z_t,\mathbf w,t)}{\sqrt{1-\alpha_t}},\qquad \big\lVert\mathbf s-\nabla_{\mathbf z_t}\ln q(\mathbf z_t|\mathbf x)\big\rVert^2=\frac{\lVert\mathbf g-\boldsymbol\epsilon_t\rVert^2}{1-\alpha_t}$$
잡음 예측 망에 $-1/\sqrt{1-\alpha_t}$를 곱하면 잡음 섞인 자료 분포 $q(\mathbf z_t)$의 점수가 된다.
:::

**잡음의 크기.** 자료는 고차원 공간의 얇은 영역에 몰려 있어, 그 밖의 **밀도가 낮은 곳에는 훈련 표본이 거의 없어** 점수 추정이 부정확합니다. 그런데 랑주뱅 표본 생성은 바로 그런 곳(무작위 초기점)에서 출발합니다. 잡음 $\sigma$를 크게 하면 섞인 분포가 공간을 넓게 덮어 어디서나 점수를 잘 배우지만 원래 분포에서 멀어집니다. 해결책은 $\sigma_1<\sigma_2<\dots<\sigma_L$의 **여러 크기의 잡음**을 쓰고, $\sigma$를 입력으로 받는 하나의 망 $\mathbf s(\mathbf z,\mathbf w,\sigma)$를 모든 크기에 대해 함께 학습한 뒤, 큰 $\sigma$에서 작은 $\sigma$ 순으로 랑주뱅 단계를 밟는 것입니다. 확산 모델이 $t$를 입력으로 받고 $t=T$에서 $1$로 내려오는 것과 같은 구조입니다.

**확률 미분방정식(SDE).** 단계 수를 무한히 늘리면 순방향 과정은 연속 시간의 SDE가 됩니다. 한 단계 식에서 $\sqrt{1-\beta_t}\approx1-\frac12\beta_t$이므로
$$\mathbf z_t-\mathbf z_{t-1}\approx-\tfrac12\beta_t\,\mathbf z_{t-1}+\sqrt{\beta_t}\,\boldsymbol\epsilon_t\quad\longrightarrow\quad \mathrm d\mathbf z=-\tfrac12\beta(t)\,\mathbf z\,\mathrm dt+\sqrt{\beta(t)}\,\mathrm d\mathbf v$$
($\mathbf v$는 위너 과정, $\beta_t=\beta(t)\Delta t$)입니다. 일반적인 $\mathrm d\mathbf z=\mathbf f(\mathbf z,t)\,\mathrm dt+g(t)\,\mathrm d\mathbf v$에 대해, 시간을 거꾸로 거슬러 같은 주변분포를 지나는 역방향 SDE와 결정적인 확률 흐름(probability flow) ODE는
$$\mathrm d\mathbf z=\big[\mathbf f(\mathbf z,t)-g(t)^2\nabla_{\mathbf z}\ln p_t(\mathbf z)\big]\mathrm dt+g(t)\,\mathrm d\bar{\mathbf v},\qquad \frac{\mathrm d\mathbf z}{\mathrm dt}=\mathbf f(\mathbf z,t)-\tfrac12g(t)^2\nabla_{\mathbf z}\ln p_t(\mathbf z)$$
이고(둘 다 $t$를 $T$에서 0으로 적분), **점수만 알면** 풀 수 있습니다. 학습한 점수(곧 잡음 예측 망)를 넣고 수치 해법으로 풀면 단계 수를 크게 줄일 수 있습니다[[@dnn:ch24|심층 신경망 24단원: SDE, 브라운 운동, Fokker–Planck.]][[@dnn:ch25|심층 신경망 25단원: reverse SDE와 denoising score matching.]].

:::ex 예제 12 — 점수 계산
(1) 1차원 가우시안 $\N(x|\mu,s^2)$의 점수를 구하고 $\mu=0$, $s^2=4$, $x=2$에서 값을 구하세요. (2) $\alpha_t=0.75$인 시점에서 망이 $g=0.6$을 예측했다면 대응하는 점수 추정은?
---
(1) $\ln\N(x|\mu,s^2)=-\frac{(x-\mu)^2}{2s^2}+\text{const}$이므로 점수는 $-\frac{x-\mu}{s^2}$입니다. $x=2$에서 $-2/4=-0.5$로, 평균 쪽(왼쪽)을 가리킵니다.
(2) $s=-g/\sqrt{1-\alpha_t}=-0.6/\sqrt{0.25}=-1.2$.
:::

:::warn 망이 배우는 것은 주변분포의 점수다
손실의 목표 $\nabla\ln q(\mathbf z_t|\mathbf x)$는 $\mathbf x$마다 다르지만, 같은 $\mathbf z_t$가 여러 $\mathbf x$에서 나올 수 있으므로 망이 실제로 배우는 최적해는 그 평균, 곧 주변분포의 점수 $\nabla\ln q(\mathbf z_t)$입니다(증명). 망은 조건부 점수를 정답으로 외우는 것이 아닙니다.
:::
` },
      { k: '20.4', label: '20.4–20.4.2', src: '보충 — 교재 20.4 (슬라이드에 없음)', title: '유도 확산: 조건을 주어 생성하기', body: R`
:::idea 쉽게 말하면
아무 흉부 X선 영상이 아니라 “폐렴이 있는 흉부 X선 영상”을 만들고 싶을 때, 생성 경로를 그 조건 쪽으로 슬쩍 밀어 주는 것이 유도(guidance)입니다. 미는 힘의 세기 $\lambda$를 키우면 조건에 더 충실해지지만 다양성은 줄어듭니다.
:::

**조건부 생성.** 클래스 레이블, 문장, 다른 영상 같은 조건 $\mathbf c$가 주어졌을 때 $p(\mathbf x|\mathbf c)$에서 표본을 만들려면, 가장 단순하게는 잡음 예측 망에 $\mathbf c$를 입력으로 더 넣어 $\mathbf g(\mathbf z_t,\mathbf w,t,\mathbf c)$로 학습합니다. 그런데 이렇게만 하면 망이 조건을 충분히 따르지 않는 경우가 많아, 조건의 영향을 키우는 **유도**를 씁니다.

**분류기 유도.** 베이즈 정리 $p(\mathbf x|\mathbf c)=p(\mathbf c|\mathbf x)p(\mathbf x)/p(\mathbf c)$의 로그를 $\mathbf x$로 미분하면 $p(\mathbf c)$ 항이 사라져
$$\nabla_{\mathbf x}\ln p(\mathbf x|\mathbf c)=\nabla_{\mathbf x}\ln p(\mathbf x)+\nabla_{\mathbf x}\ln p(\mathbf c|\mathbf x)$$
입니다. 무조건 확산 모델의 점수에 **분류기** $p(\mathbf c|\mathbf x)$의 기울기를 더하면 조건부 점수가 됩니다. 둘째 항에 유도 척도 $\lambda$를 곱한 것이 분류기 유도입니다.

:::key 분류기 유도
$$\operatorname{score}(\mathbf x,\mathbf c,\lambda)=\nabla_{\mathbf x}\ln p(\mathbf x)+\lambda\,\nabla_{\mathbf x}\ln p(\mathbf c|\mathbf x)$$
$\lambda=0$이면 무조건 생성, $\lambda=1$이면 조건부 분포 $p(\mathbf x|\mathbf c)$의 점수, $\lambda>1$이면 $p(\mathbf x)\,p(\mathbf c|\mathbf x)^\lambda$에 비례하는 분포의 점수로, 분류기가 확신하는 영역을 더 강조한다.
:::

분류기는 잡음 섞인 $\mathbf z_t$에서도 동작해야 하므로, 시점 $t$를 입력으로 받아 잡음 섞인 영상으로 따로 학습해야 합니다. 이 별도의 분류기가 단점입니다.

:::fig m20Guide
:::

**분류기 없는 유도.** 분류기 유도의 식에 $\nabla\ln p(\mathbf c|\mathbf x)=\nabla\ln p(\mathbf x|\mathbf c)-\nabla\ln p(\mathbf x)$를 넣으면 분류기가 사라집니다.

:::key 분류기 없는 유도
$$\operatorname{score}(\mathbf x,\mathbf c,\lambda)=\lambda\,\nabla_{\mathbf x}\ln p(\mathbf x|\mathbf c)+(1-\lambda)\,\nabla_{\mathbf x}\ln p(\mathbf x)$$
조건부 점수와 무조건 점수를 하나의 망으로 배우고 섞는다. 잡음 예측으로는 $\tilde{\mathbf g}=\lambda\,\mathbf g(\mathbf z_t,\mathbf w,t,\mathbf c)+(1-\lambda)\,\mathbf g(\mathbf z_t,\mathbf w,t,\varnothing)$.
:::

하나의 망이 두 점수를 모두 내도록, 학습 때 일정 비율(예: 10–20 %)로 조건 $\mathbf c$를 “조건 없음” 토큰 $\varnothing$으로 바꿔 넣습니다. 생성 때는 단계마다 망을 두 번(조건 있음·없음) 통과시켜 섞습니다. 점수와 잡음 예측은 $\mathbf s=-\mathbf g/\sqrt{1-\alpha_t}$로 선형 관계라 섞는 식이 그대로 옮겨 갑니다. $\lambda>1$이면 두 예측의 차이, 곧 “조건이 만드는 차이”를 과장하는 셈이라 영상이 조건에 더 충실해지고 다양성은 줄어듭니다.

**여러 가지 조건.**
- **문장**: 트랜스포머 인코더로 문장을 임베딩하고 U-Net의 층에 교차 어텐션으로 넣어, 문장에서 영상을 만듭니다[[ch15|트랜스포머: 교차 어텐션과 인코더–디코더.]].
- **영상**: 초해상도(저해상도 영상을 키워 채널로 이어 붙임), 인페인팅(가린 부분 채우기), 색 입히기 같은 영상 대 영상 변환은 조건 영상을 $\mathbf z_t$와 함께 망에 넣습니다.
- **잠재 확산**: 영상 대신 미리 학습한 오토인코더의 작은 잠재 공간에서 확산을 돌리고, 끝에 디코더로 영상을 복원합니다. 계산이 크게 줄어 큰 영상도 생성할 수 있습니다(Stable Diffusion)[[ch19|오토인코더.]].

:::ex 예제 13 — 1차원 두 클래스에서의 유도
$p(x|c{=}0)=\N(x|-1,1)$, $p(x|c{=}1)=\N(x|1,1)$, $p(c{=}0)=p(c{=}1)=\frac12$일 때 $x=0.5$에서 (1) 무조건 점수 $\partial_x\ln p(x)$, (2) 분류기 기울기 $\partial_x\ln p(c{=}1|x)$, (3) $\lambda=3$의 분류기 유도 점수를 구하고, 분류기 없는 유도의 식으로도 같은 값이 나오는지 확인하세요.
---
로그 오즈가 $\frac{(x+1)^2-(x-1)^2}2=2x$이므로 $p(c{=}1|x)=\sigma(2x)$, $\sigma(1)=0.7311$입니다.
(1) 혼합의 점수는 책임값으로 가중한 성분 점수의 합입니다: $0.7311\times(1-0.5)+0.2689\times(-1-0.5)=0.3655-0.4033=-0.0379$.
(2) $\partial_x\ln\sigma(2x)=2\big(1-\sigma(2x)\big)=0.5379$.
(3) $-0.0379+3\times0.5379=1.576$.
확인: 조건부 점수 $\partial_x\ln p(x|c{=}1)=-(0.5-1)=0.5$로 (1)+(2)와 같고, $3\times0.5+(1-3)\times(-0.0379)=1.5+0.0758=1.576$입니다. 유도는 조건부 점수 0.5의 세 배 넘게 오른쪽(클래스 1 쪽)으로 밉니다.
:::

:::note 의료 영상의 조건부 확산
저선량 PET·CT 영상을 조건 $\mathbf c$로 주고 고선량 영상을 생성하는 복원, MR 영상을 조건으로 CT 영상을 만드는 모달리티 변환, 질환 레이블을 조건으로 한 합성 영상 생성이 모두 이 틀입니다. 의료 영상에서는 그럴듯하지만 환자에게 실제로 없는 구조(환각)를 만들어 낼 위험이 있으므로, 유도 척도를 지나치게 키우지 않고 결과를 정량적으로 검증해야 합니다.
:::

:::warn $\lambda$가 클수록 좋은 것은 아니다
$\lambda$를 키우면 조건에 충실하고 선명한 표본이 나오지만, 분포가 좁아져 다양성을 잃고, 지나치면 채도가 과한 부자연스러운 영상이 나옵니다. $\lambda=1$이 정확한 조건부 분포이고, $\lambda>1$은 품질과 다양성을 맞바꾸는 의도적인 왜곡입니다.
:::
` },
    ],
    problems: [
      { sec: '20.0', type: 'mc', lv: 1, q: R`확산 모델을 계층적 VAE로 볼 때 옳은 설명은?`,
        choices: [R`인코더와 디코더를 함께 학습한다`, R`인코더는 순방향 잡음 과정으로 고정되어 있고 디코더만 학습한다`, R`잠재 변수 $\mathbf z_t$의 차원이 자료 $\mathbf x$보다 훨씬 작다`, R`디코더는 고정되어 있고 인코더만 학습한다`], ans: 1,
        sol: R`인코더 $q(\mathbf z_1,\dots,\mathbf z_T|\mathbf x)$는 잡음 스케줄로 정해진 고정된 과정이고, 학습하는 것은 역방향 디코더 $p(\mathbf z_{t-1}|\mathbf z_t,\mathbf w)$뿐입니다. 잠재 변수는 자료와 차원이 같습니다.` },
      { sec: '20.0', type: 'mc', lv: 1, q: R`확산 모델의 가장 큰 한계로 슬라이드가 든 것은?`,
        choices: [R`학습이 불안정하다`, R`모드 붕괴가 잦다`, R`생성할 때 잡음 제거 단계를 차례로 많이 밟아 망을 여러 번 통과시켜야 하므로 계산이 비싸다`, R`영상 품질이 GAN보다 낮다`], ans: 2,
        sol: R`학습 안정성, 모드 붕괴 없음, GAN 이상의 품질은 장점입니다. 한계는 $T$번(예: 1000번)의 순차적 망 통과가 필요한 느린 생성입니다.` },
      { sec: '20.1', type: 'num', lv: 1, q: R`화소 값 $x=2$에 $\beta_1=0.1$로 순방향 첫 단계를 적용한다. 뽑힌 잡음이 $\epsilon_1=0.5$일 때 $z_1$은? (소수 셋째 자리)`, ans: 'sqrt(0.9)*2+sqrt(0.1)*0.5', ansTex: R`\sqrt{0.9}\cdot2+\sqrt{0.1}\cdot0.5\approx2.055`,
        sol: R`$z_1=\sqrt{1-\beta_1}\,x+\sqrt{\beta_1}\,\epsilon_1=0.9487\times2+0.3162\times0.5=1.8974+0.1581=2.055$.` },
      { sec: '20.1', type: 'mc', lv: 2, q: R`순방향 한 단계에서 $\mathbf z_{t-1}$에 $\sqrt{1-\beta_t}$를 곱하는 이유로 가장 알맞은 것은?`,
        choices: [R`공분산이 $\mathbf I$인 입력의 공분산을 $\mathbf I$로 유지하면서 평균을 0으로 줄여, 결국 $\N(\mathbf z_T|\mathbf 0,\mathbf I)$에 수렴하게 하려고`, R`계산을 빠르게 하려고`, R`잡음의 분산을 키우려고`, R`역방향 분포를 정확히 가우시안으로 만들려고`], ans: 0,
        sol: R`$\operatorname{var}[z_t]=(1-\beta_t)\operatorname{var}[z_{t-1}]+\beta_t$이므로 분산 1이 유지되고(분산 보존), 평균은 매 단계 $\sqrt{1-\beta_t}$배로 줄어듭니다. 곱하지 않으면 분산이 계속 커지고 $\mathbf x$의 흔적(평균)도 남습니다.` },
      { sec: '20.1b', type: 'num', lv: 1, q: R`모든 단계에서 $\beta_t=0.1$인 스케줄로 $t=3$까지 확산했을 때, 확산 커널 $z_3=\sqrt{\alpha_3}\,x+\sqrt{1-\alpha_3}\,\epsilon$의 잡음 계수 $\sqrt{1-\alpha_3}$는? (소수 셋째 자리)`, ans: 'sqrt(1-0.9^3)', ansTex: R`\sqrt{1-0.729}\approx0.521`,
        sol: R`$\alpha_3=(1-0.1)^3=0.729$이므로 $\sqrt{1-\alpha_3}=\sqrt{0.271}=0.521$. 세 번 나눠 더한 잡음(각 표준편차 0.316, 먼저 더한 것일수록 뒤 단계에서 더 줄어듦)이 표준편차 0.521인 잡음 하나와 같습니다.` },
      { sec: '20.1b', type: 'num', lv: 1, q: R`$\alpha_t=0.64$인 시점에서 $x=1$, 커널의 잡음 $\epsilon=-0.5$이면 $z_t$는?`, ans: '0.5', ansTex: R`0.8-0.3=0.5`,
        sol: R`$z_t=\sqrt{0.64}\times1+\sqrt{0.36}\times(-0.5)=0.8-0.3=0.5$. 확산 커널로 중간 단계를 거치지 않고 바로 뽑습니다.` },
      { sec: '20.1b', type: 'open', lv: 2, q: R`확산 커널 $q(\mathbf z_t|\mathbf x)=\N(\mathbf z_t|\sqrt{\alpha_t}\mathbf x,(1-\alpha_t)\mathbf I)$가 (1) 학습과 (2) 생성의 출발점에서 각각 어떤 역할을 하는지 설명하세요.`,
        sol: R`
(1) 학습: 임의의 $t$에 대해 $\mathbf z_t=\sqrt{\alpha_t}\mathbf x+\sqrt{1-\alpha_t}\boldsymbol\epsilon$으로 한 번에 뽑을 수 있어, 순방향 사슬을 $t$단계 시뮬레이션하지 않고 시점을 무작위로 골라 손실 한 항을 계산합니다. 정답 잡음 $\boldsymbol\epsilon$도 함께 얻어 잡음 예측의 목표가 됩니다.
(2) 생성의 출발점: $\alpha_T\le\exp(-\sum_\tau\beta_\tau)\approx0$이면 $q(\mathbf z_T|\mathbf x)\approx\N(\mathbf z_T|\mathbf 0,\mathbf I)$로 $\mathbf x$와 무관하므로 $q(\mathbf z_T)$도 표준 가우시안입니다. 그래서 디코더의 사전분포를 $p(\mathbf z_T)=\N(\mathbf z_T|\mathbf 0,\mathbf I)$로 두고, 생성은 여기서 뽑은 $\mathbf z_T$에서 시작합니다.`,
        rubric: R`
- 임의의 $t$를 직접 뽑아 학습 효율이 좋다는 점과 목표 잡음 (5점)
- $\alpha_T\to0$이라 $q(\mathbf z_T)\approx\N(\mathbf z_T|\mathbf 0,\mathbf I)$이고 이것이 생성의 사전분포가 된다는 점 (5점)` },
      { sec: '20.1c', type: 'mc', lv: 2, q: R`역방향 분포 $q(\mathbf z_{t-1}|\mathbf z_t)$를 직접 계산할 수 없는 이유는?`,
        choices: [R`$q(\mathbf z_t|\mathbf z_{t-1})$이 가우시안이 아니라서`, R`베이즈 정리에 필요한 $q(\mathbf z_{t-1})=\int q(\mathbf z_{t-1}|\mathbf x)p(\mathbf x)\,\mathrm d\mathbf x$가 모르는 자료 밀도 $p(\mathbf x)$의 적분이라서`, R`순방향 과정이 마르코프 사슬이 아니라서`, R`$\beta_t$가 시간에 따라 커져서`], ans: 1,
        sol: R`분자의 $q(\mathbf z_t|\mathbf z_{t-1})$은 알지만 주변분포 $q(\mathbf z_{t-1})$은 $p(\mathbf x)$를 알아야 합니다. 원본 $\mathbf x$로 조건을 걸면 $q(\mathbf z_{t-1}|\mathbf x)$만 필요해 계산됩니다.` },
      { sec: '20.1c', type: 'num', lv: 2, q: R`$\beta_1=0.1$, $\beta_2=0.2$일 때 조건부 역방향 분포 $q(\mathbf z_1|\mathbf z_2,\mathbf x)$의 분산 $\sigma_2^2$은? (분수 또는 소수 넷째 자리)`, ans: '1/14', ansTex: R`\tfrac{0.2\times0.1}{0.28}=\tfrac1{14}\approx0.0714`,
        sol: R`$\alpha_1=0.9$, $\alpha_2=0.72$이므로 $\sigma_2^2=\frac{\beta_2(1-\alpha_1)}{1-\alpha_2}=\frac{0.2\times0.1}{0.28}=\frac1{14}$. 순방향 분산 $\beta_2=0.2$보다 작습니다.` },
      { sec: '20.1c', type: 'num', lv: 3, q: R`$\beta_1=0.1$, $\beta_2=0.2$, $x=0.4$, $z_2=1.0$일 때 $q(z_1|z_2,x)$의 평균 $m_2$는? (소수 셋째 자리)`, ans: '(0.1*sqrt(0.8)*1.0+sqrt(0.9)*0.2*0.4)/0.28', ansTex: R`0.3194+0.2711\approx0.590`,
        sol: R`$m_2=\frac{(1-\alpha_1)\sqrt{1-\beta_2}\,z_2+\sqrt{\alpha_1}\,\beta_2\,x}{1-\alpha_2}=\frac{0.1\times0.8944\times1.0+0.9487\times0.2\times0.4}{0.28}=\frac{0.08944+0.07589}{0.28}=0.590$.
검산(잡음 꼴): $\epsilon=(z_2-\sqrt{0.72}\,x)/\sqrt{0.28}=(1-0.3394)/0.5292=1.2484$, $m_2=\frac1{\sqrt{0.8}}\big(1-\frac{0.2}{0.5292}\times1.2484\big)=\frac{1-0.4718}{0.8944}=0.590$.` },
      { sec: '20.2', type: 'mc', lv: 2, q: R`확산 모델에서 각 단계의 잡음 분산 $\beta_t$를 작게(단계 수를 많게) 두는 주된 이유는?`,
        choices: [R`각 역방향 단계 $q(\mathbf z_{t-1}|\mathbf z_t)$가 가우시안 하나로 잘 근사되어, 가우시안 디코더로 학습할 수 있게 하려고`, R`학습 시간을 줄이려고`, R`표본 생성 단계 수를 줄이려고`, R`ELBO의 KL 항을 정확히 0으로 만들려고`], ans: 0,
        sol: R`$q(\mathbf z_{t-1}|\mathbf z_t)\propto q(\mathbf z_t|\mathbf z_{t-1})q(\mathbf z_{t-1})$에서 첫 인수의 폭이 $\sqrt{\beta_t/(1-\beta_t)}$입니다. 좁으면 그 안에서 $q(\mathbf z_{t-1})$이 거의 일정해 곱이 가우시안에 가깝고, 넓으면 다봉이 됩니다. 대가는 많은 단계(느린 생성)입니다.` },
      { sec: '20.2b', type: 'mc', lv: 2, q: R`ELBO를 다시 쓸 때 $q(\mathbf z_t|\mathbf z_{t-1},\mathbf x)$를 베이즈 정리로 $q(\mathbf z_{t-1}|\mathbf z_t,\mathbf x)q(\mathbf z_t|\mathbf x)/q(\mathbf z_{t-1}|\mathbf x)$로 바꾸는 이유로 옳은 것은?`,
        choices: [R`역방향끼리 짝지어져 단계마다 두 가우시안의 KL로 닫힌 꼴이 되고, $\mathbf z_t$ 하나만 뽑으면 되어 추정의 분산이 줄어서`, R`인코더 $q$를 학습할 수 있게 하려고`, R`가능도 $p(\mathbf x|\mathbf w)$를 정확히 계산하려고`, R`재구성 항을 없애려고`], ans: 0,
        sol: R`다시 쓰면 $\ln q(\mathbf z_{t-1}|\mathbf x)/q(\mathbf z_t|\mathbf x)$가 망원 합으로 지워지고, $\ln p(\mathbf z_{t-1}|\mathbf z_t,\mathbf w)/q(\mathbf z_{t-1}|\mathbf z_t,\mathbf x)$의 기댓값이 $-\KL$이 됩니다. 재구성 항은 남고, $q$는 여전히 고정입니다.` },
      { sec: '20.2c', type: 'num', lv: 2, q: R`$\beta_t=0.02$, $\alpha_t=0.5$인 단계에서 ELBO의 잡음 오차 가중치 $\frac{\beta_t}{2(1-\alpha_t)(1-\beta_t)}$는? (소수 넷째 자리)`, ans: '0.02/(2*0.5*0.98)', ansTex: R`\tfrac{0.02}{0.98}\approx0.0204`,
        sol: R`$\frac{0.02}{2\times0.5\times0.98}=\frac{0.02}{0.98}=0.0204$. DDPM의 단순화한 손실은 이 가중치를 1로 바꿉니다.` },
      { sec: '20.2c', type: 'num', lv: 2, q: R`$\alpha_t=0.81$인 시점에서 $z_t=0.9$이고 망이 잡음 $g=0.5$를 예측했다. 이 예측이 뜻하는 깨끗한 값 $\hat x=(z_t-\sqrt{1-\alpha_t}\,g)/\sqrt{\alpha_t}$는? (소수 셋째 자리)`, ans: '(0.9-sqrt(0.19)*0.5)/0.9', ansTex: R`\tfrac{0.9-0.2179}{0.9}\approx0.758`,
        sol: R`$\sqrt{1-\alpha_t}=\sqrt{0.19}=0.4359$, $\sqrt{\alpha_t}=0.9$이므로 $\hat x=\frac{0.9-0.2179}{0.9}=0.758$.` },
      { sec: '20.2c', type: 'open', lv: 3, proof: true, q: R`(1) 확산 커널을 써서 $\mathbf m_t(\mathbf x,\mathbf z_t)=\frac1{\sqrt{1-\beta_t}}\big\{\mathbf z_t-\frac{\beta_t}{\sqrt{1-\alpha_t}}\boldsymbol\epsilon_t\big\}$임을 보이고, (2) $\boldsymbol\mu$를 같은 꼴로 $\mathbf g$로 둘 때 일관성 항 $\frac1{2\beta_t}\lVert\mathbf m_t-\boldsymbol\mu\rVert^2$이 $\frac{\beta_t}{2(1-\alpha_t)(1-\beta_t)}\lVert\mathbf g-\boldsymbol\epsilon_t\rVert^2$이 됨을 유도하세요.`,
        sol: R`
(1) $\mathbf x=(\mathbf z_t-\sqrt{1-\alpha_t}\boldsymbol\epsilon_t)/\sqrt{\alpha_t}$를 $\mathbf m_t$에 넣습니다. $\sqrt{\alpha_{t-1}}/\sqrt{\alpha_t}=1/\sqrt{1-\beta_t}$이므로
$$\mathbf m_t=\frac{(1-\alpha_{t-1})\sqrt{1-\beta_t}\,\mathbf z_t+\frac{\beta_t}{\sqrt{1-\beta_t}}(\mathbf z_t-\sqrt{1-\alpha_t}\boldsymbol\epsilon_t)}{1-\alpha_t}.$$
$\mathbf z_t$의 계수는 $\frac{(1-\alpha_{t-1})(1-\beta_t)+\beta_t}{\sqrt{1-\beta_t}(1-\alpha_t)}=\frac1{\sqrt{1-\beta_t}}$ (분자 $=1-\alpha_t$), $\boldsymbol\epsilon_t$의 계수는 $-\frac{\beta_t\sqrt{1-\alpha_t}}{\sqrt{1-\beta_t}(1-\alpha_t)}=-\frac{\beta_t}{\sqrt{1-\beta_t}\sqrt{1-\alpha_t}}$.
(2) $\boldsymbol\mu=\frac1{\sqrt{1-\beta_t}}\{\mathbf z_t-\frac{\beta_t}{\sqrt{1-\alpha_t}}\mathbf g\}$이면 $\mathbf z_t$가 지워져 $\mathbf m_t-\boldsymbol\mu=\frac{\beta_t}{\sqrt{1-\beta_t}\sqrt{1-\alpha_t}}(\mathbf g-\boldsymbol\epsilon_t)$. 제곱해 $\frac1{2\beta_t}$를 곱하면 $\frac{\beta_t^2}{2\beta_t(1-\beta_t)(1-\alpha_t)}\lVert\mathbf g-\boldsymbol\epsilon_t\rVert^2=\frac{\beta_t}{2(1-\alpha_t)(1-\beta_t)}\lVert\mathbf g-\boldsymbol\epsilon_t\rVert^2$.`,
        rubric: R`
- $\mathbf x$를 $\mathbf z_t,\boldsymbol\epsilon_t$로 풀어 대입 (2점)
- $\mathbf z_t$ 계수가 $1/\sqrt{1-\beta_t}$로 정리됨($(1-\alpha_{t-1})(1-\beta_t)+\beta_t=1-\alpha_t$) (3점)
- $\boldsymbol\epsilon_t$ 계수 (2점)
- 평균의 차와 가중치 $\frac{\beta_t}{2(1-\alpha_t)(1-\beta_t)}$ (3점)` },
      { sec: '20.2d', type: 'num', lv: 2, q: R`$\beta_t=0.05$, $\alpha_t=0.2$인 시점에서 $z_t=-0.4$, 망의 출력 $g=-1.0$, 새로 뽑은 잡음 $\epsilon=0.3$일 때 DDPM 표본 생성 한 단계의 $z_{t-1}$은? (소수 셋째 자리)`, ans: '(-0.4+0.05/sqrt(0.8))/sqrt(0.95)+sqrt(0.05)*0.3', ansTex: R`-0.3530+0.0671\approx-0.286`,
        sol: R`$\mu=\frac1{\sqrt{0.95}}\Big(-0.4-\frac{0.05}{\sqrt{0.8}}\times(-1.0)\Big)=\frac{-0.4+0.0559}{0.9747}=-0.3530$. $z_{t-1}=\mu+\sqrt{0.05}\times0.3=-0.3530+0.0671=-0.286$.` },
      { sec: '20.3', type: 'num', lv: 2, q: R`$\alpha_t=0.36$인 시점에서 잡음 예측 망이 $g=0.4$를 냈다. 대응하는 점수 추정 $s=-g/\sqrt{1-\alpha_t}$는?`, ans: '-0.5', ansTex: R`-0.4/0.8=-0.5`,
        sol: R`$\sqrt{1-0.36}=0.8$이므로 $s=-0.4/0.8=-0.5$. 섞인 잡음이 양수이면 깨끗한 쪽(밀도가 높은 쪽)은 음의 방향입니다.` },
      { sec: '20.3', type: 'open', lv: 2, q: R`점수 기반 생성에서 한 가지 크기의 잡음 $\sigma$만 쓰면 생기는 문제를 $\sigma$가 작을 때와 클 때로 나누어 설명하고, 여러 크기의 잡음을 쓰는 해결책이 확산 모델의 어떤 구조와 대응하는지 쓰세요.`,
        sol: R`
작은 $\sigma$: 섞인 분포가 자료 분포에 가깝지만, 자료가 없는 저밀도 영역에서는 훈련 표본이 거의 없어 점수 추정이 부정확합니다. 랑주뱅 표본 생성은 무작위 초기점, 곧 그런 영역에서 출발하므로 엉뚱한 방향으로 갑니다.
큰 $\sigma$: 섞인 분포가 공간 전체를 덮어 어디서나 점수를 잘 배우지만, 원래 분포와 많이 달라 그 표본은 흐릿합니다.
해결: $\sigma_1<\dots<\sigma_L$을 모두 쓰고 $\sigma$를 입력으로 받는 한 망을 함께 학습한 뒤, 큰 $\sigma$에서 작은 $\sigma$ 순으로 랑주뱅 단계를 밟습니다. 이는 확산 모델이 시점 $t$를 망의 입력으로 받아 하나의 망으로 모든 잡음 수준을 다루고, 생성 때 $t=T$(큰 잡음)에서 $t=1$(작은 잡음)로 내려오는 구조와 같습니다.`,
        rubric: R`
- 작은 잡음: 저밀도 영역의 부정확한 점수 (3점)
- 큰 잡음: 분포가 원래와 달라짐 (3점)
- 여러 크기, $\sigma$ 조건부 망, 큰 것에서 작은 것으로, 시점 $t$와의 대응 (4점)` },
      { sec: '20.4', type: 'num', lv: 2, q: R`$p(x|c{=}0)=\N(x|-1,1)$, $p(x|c{=}1)=\N(x|1,1)$, 두 클래스의 사전확률이 같을 때 $x=1$에서 유도 척도 $\lambda=2$인 분류기 유도 점수 $\partial_x\ln p(x)+\lambda\,\partial_x\ln p(c{=}1|x)$는? (소수 셋째 자리)`, ans: '2/(1+e^2)', ansTex: R`\tfrac{2}{1+e^2}\approx0.238`,
        sol: R`$p(c{=}1|x)=\sigma(2x)$이고 $\sigma(2)=0.8808$. 무조건 점수는 $0.8808\times(1-1)+0.1192\times(-1-1)=-0.2384$, 분류기 기울기는 $2(1-\sigma(2))=0.2384$. 유도 점수 $-0.2384+2\times0.2384=0.2384=\frac2{1+e^2}$. 조건부 점수는 $x=1$에서 0인데, $\lambda=2$의 유도는 다른 클래스에서 더 멀어지는 오른쪽으로 계속 밉니다.` },
      { sec: '20.4', type: 'open', lv: 3, proof: true, q: R`(1) 분류기 유도의 점수 $\nabla\ln p(\mathbf x)+\lambda\nabla\ln p(\mathbf c|\mathbf x)$가 $p(\mathbf x)\,p(\mathbf c|\mathbf x)^\lambda$에 비례하는 분포의 점수임을 보이고, (2) 이를 분류기 없는 유도의 꼴 $\lambda\nabla\ln p(\mathbf x|\mathbf c)+(1-\lambda)\nabla\ln p(\mathbf x)$로 바꾸세요. (3) 잡음 예측 망으로는 어떻게 쓰나요?`,
        sol: R`
(1) $p_\lambda(\mathbf x|\mathbf c)=p(\mathbf x)p(\mathbf c|\mathbf x)^\lambda/Z_\lambda$, $Z_\lambda=\int p(\mathbf x)p(\mathbf c|\mathbf x)^\lambda\mathrm d\mathbf x$는 $\mathbf x$와 무관하므로 $\nabla\ln p_\lambda=\nabla\ln p(\mathbf x)+\lambda\nabla\ln p(\mathbf c|\mathbf x)$. $\lambda=1$이면 베이즈 정리로 $p(\mathbf x|\mathbf c)$ 자체입니다.
(2) 베이즈 정리의 로그를 미분하면 $\nabla\ln p(\mathbf c|\mathbf x)=\nabla\ln p(\mathbf x|\mathbf c)-\nabla\ln p(\mathbf x)$($p(\mathbf c)$는 상수). 대입하면 $\nabla\ln p(\mathbf x)+\lambda\nabla\ln p(\mathbf x|\mathbf c)-\lambda\nabla\ln p(\mathbf x)=\lambda\nabla\ln p(\mathbf x|\mathbf c)+(1-\lambda)\nabla\ln p(\mathbf x)$.
(3) 점수는 $\mathbf s=-\mathbf g/\sqrt{1-\alpha_t}$로 잡음 예측과 선형 관계이므로 $\tilde{\mathbf g}=\lambda\mathbf g(\mathbf z_t,\mathbf w,t,\mathbf c)+(1-\lambda)\mathbf g(\mathbf z_t,\mathbf w,t,\varnothing)$. 한 망을 조건을 가끔 $\varnothing$으로 바꿔 학습해 두 출력을 얻고, 표본 생성 식의 $\mathbf g$ 자리에 $\tilde{\mathbf g}$를 넣습니다.`,
        rubric: R`
- 정규화 상수가 기울기에서 사라짐을 들어 (1) (3점)
- 베이즈 정리로 분류기 항을 바꿔 (2) (4점)
- 점수–잡음의 선형 관계와 조건 없음 토큰으로 (3) (3점)` },
    ],
  });

  EM.proofs.push(
  { ch: 'ch20', id: 'm20-vp', title: '분산 보존과 표준 가우시안으로의 수렴', keys: ['순방향 확산의 한 단계'],
    tags: 'forward diffusion variance preserving noise schedule markov chain 순방향 확산 분산 보존 잡음 스케줄 마르코프',
    stmt: R`$\mathbf z_t=\sqrt{1-\beta_t}\,\mathbf z_{t-1}+\sqrt{\beta_t}\,\boldsymbol\epsilon_t$에서 $\boldsymbol\epsilon_t\sim\N(\boldsymbol\epsilon_t|\mathbf 0,\mathbf I)$가 $\mathbf z_{t-1}$과 독립이면 $\E[\mathbf z_t]=\sqrt{\alpha_t}\,\E[\mathbf x]$, $\operatorname{cov}[\mathbf z_t]-\mathbf I=\alpha_t\big(\operatorname{cov}[\mathbf x]-\mathbf I\big)$이다. 특히 $\operatorname{cov}[\mathbf z_{t-1}]=\mathbf I$이면 $\operatorname{cov}[\mathbf z_t]=\mathbf I$이고, $\alpha_t\to0$이면 평균은 $\mathbf 0$, 공분산은 $\mathbf I$로 간다.`,
    body: R`
**평균.** 잡음의 평균이 0이므로 $\E[\mathbf z_t]=\sqrt{1-\beta_t}\,\E[\mathbf z_{t-1}]$. 되풀이하면 $\E[\mathbf z_t]=\prod_{\tau=1}^t\sqrt{1-\beta_\tau}\,\E[\mathbf x]=\sqrt{\alpha_t}\,\E[\mathbf x]$.

**공분산.** $\mathbf z_{t-1}$과 $\boldsymbol\epsilon_t$가 독립이라 교차 공분산이 0이므로
$$\operatorname{cov}[\mathbf z_t]=(1-\beta_t)\operatorname{cov}[\mathbf z_{t-1}]+\beta_t\,\operatorname{cov}[\boldsymbol\epsilon_t]=(1-\beta_t)\operatorname{cov}[\mathbf z_{t-1}]+\beta_t\mathbf I.$$
$\operatorname{cov}[\mathbf z_{t-1}]=\mathbf I$이면 오른쪽이 $(1-\beta_t+\beta_t)\mathbf I=\mathbf I$입니다(분산 보존).

**일반 초기값.** $\mathbf C_t=\operatorname{cov}[\mathbf z_t]-\mathbf I$로 두면
$$\mathbf C_t=(1-\beta_t)\operatorname{cov}[\mathbf z_{t-1}]+\beta_t\mathbf I-\mathbf I=(1-\beta_t)\big(\operatorname{cov}[\mathbf z_{t-1}]-\mathbf I\big)=(1-\beta_t)\mathbf C_{t-1}$$
이므로 $\mathbf C_t=\alpha_t\mathbf C_0$입니다. $\alpha_t\le\exp(-\sum_{\tau\le t}\beta_\tau)\to0$이면 평균은 $\mathbf 0$, 공분산은 $\mathbf I$로 수렴하고, 각 $\mathbf z_t|\mathbf x$가 가우시안이므로(다음 증명) $q(\mathbf z_t|\mathbf x)$는 $\N(\mathbf z_t|\mathbf 0,\mathbf I)$로 갑니다.`,
    note: R`$\sqrt{1-\beta_t}$를 곱하지 않으면 $\operatorname{cov}[\mathbf z_t]=\operatorname{cov}[\mathbf z_{t-1}]+\beta_t\mathbf I$로 공분산이 끝없이 커지고 평균 $\E[\mathbf x]$도 남습니다(분산 폭발형). 점수 기반 모델의 VE(variance exploding) 과정이 이런 꼴입니다.` },

  { ch: 'ch20', id: 'm20-kernel', title: '확산 커널의 닫힌 꼴 (귀납법)', keys: ['확산 커널'],
    tags: 'diffusion kernel closed form induction alpha cumulative product 확산 커널 닫힌 꼴 귀납법 누적곱',
    stmt: R`각 단계가 $q(\mathbf z_t|\mathbf z_{t-1})=\N(\mathbf z_t|\sqrt{1-\beta_t}\,\mathbf z_{t-1},\beta_t\mathbf I)$이면 모든 $t\ge1$에 대해 $q(\mathbf z_t|\mathbf x)=\N\big(\mathbf z_t\,\big|\,\sqrt{\alpha_t}\,\mathbf x,(1-\alpha_t)\mathbf I\big)$, $\alpha_t=\prod_{\tau=1}^t(1-\beta_\tau)$이다.`,
    body: R`
$t$에 대한 귀납법으로, $\mathbf x$가 주어졌을 때 $\mathbf z_t=\sqrt{\alpha_t}\,\mathbf x+\sqrt{1-\alpha_t}\,\bar{\boldsymbol\epsilon}_t$, $\bar{\boldsymbol\epsilon}_t\sim\N(\bar{\boldsymbol\epsilon}_t|\mathbf 0,\mathbf I)$이고 $\bar{\boldsymbol\epsilon}_t$가 $\boldsymbol\epsilon_1,\dots,\boldsymbol\epsilon_t$만의 함수임을 보입니다.

**$t=1$.** $\mathbf z_1=\sqrt{1-\beta_1}\,\mathbf x+\sqrt{\beta_1}\,\boldsymbol\epsilon_1$이고 $\alpha_1=1-\beta_1$, $1-\alpha_1=\beta_1$이므로 성립합니다($\bar{\boldsymbol\epsilon}_1=\boldsymbol\epsilon_1$).

**$t-1\Rightarrow t$.** 가정을 한 단계 식에 넣으면
$$\mathbf z_t=\sqrt{1-\beta_t}\big(\sqrt{\alpha_{t-1}}\,\mathbf x+\sqrt{1-\alpha_{t-1}}\,\bar{\boldsymbol\epsilon}_{t-1}\big)+\sqrt{\beta_t}\,\boldsymbol\epsilon_t=\sqrt{\alpha_t}\,\mathbf x+\underbrace{\sqrt{(1-\beta_t)(1-\alpha_{t-1})}\,\bar{\boldsymbol\epsilon}_{t-1}+\sqrt{\beta_t}\,\boldsymbol\epsilon_t}_{\mathbf n}$$
($\sqrt{(1-\beta_t)\alpha_{t-1}}=\sqrt{\alpha_t}$). $\bar{\boldsymbol\epsilon}_{t-1}$은 $\boldsymbol\epsilon_1,\dots,\boldsymbol\epsilon_{t-1}$의 함수라 $\boldsymbol\epsilon_t$와 독립이므로, $\mathbf n$은 독립 가우시안의 일차결합으로 가우시안이고 평균 $\mathbf 0$,
$$\operatorname{cov}[\mathbf n]=\big[(1-\beta_t)(1-\alpha_{t-1})+\beta_t\big]\mathbf I=\big[1-(1-\beta_t)\alpha_{t-1}\big]\mathbf I=(1-\alpha_t)\mathbf I$$
입니다. $\bar{\boldsymbol\epsilon}_t=\mathbf n/\sqrt{1-\alpha_t}$로 두면 $\mathbf z_t=\sqrt{\alpha_t}\,\mathbf x+\sqrt{1-\alpha_t}\,\bar{\boldsymbol\epsilon}_t$, $\bar{\boldsymbol\epsilon}_t\sim\N(\bar{\boldsymbol\epsilon}_t|\mathbf 0,\mathbf I)$. 곧 $q(\mathbf z_t|\mathbf x)=\N(\mathbf z_t|\sqrt{\alpha_t}\,\mathbf x,(1-\alpha_t)\mathbf I)$입니다.

**적분으로 보기.** 같은 결과를 $q(\mathbf z_t|\mathbf x)=\int q(\mathbf z_t|\mathbf z_{t-1})\,q(\mathbf z_{t-1}|\mathbf x)\,\mathrm d\mathbf z_{t-1}$로도 얻습니다. 선형 가우시안 모형의 주변분포 공식(평균 $\mathbf A\boldsymbol\mu$, 공분산 $\mathbf L^{-1}+\mathbf A\boldsymbol\Lambda^{-1}\mathbf A^T$)에 $\mathbf A=\sqrt{1-\beta_t}\,\mathbf I$, $\boldsymbol\mu=\sqrt{\alpha_{t-1}}\,\mathbf x$, $\boldsymbol\Lambda^{-1}=(1-\alpha_{t-1})\mathbf I$, $\mathbf L^{-1}=\beta_t\mathbf I$를 넣으면 평균 $\sqrt{\alpha_t}\,\mathbf x$, 공분산 $\big[\beta_t+(1-\beta_t)(1-\alpha_{t-1})\big]\mathbf I=(1-\alpha_t)\mathbf I$입니다.`,
    note: R`묶인 잡음을 풀어 쓰면 $\sqrt{1-\alpha_t}\,\bar{\boldsymbol\epsilon}_t=\sum_{\tau=1}^t\sqrt{\beta_\tau\prod_{s=\tau+1}^t(1-\beta_s)}\,\boldsymbol\epsilon_\tau$이고, 계수 제곱의 합 $\sum_\tau\beta_\tau\prod_{s>\tau}(1-\beta_s)$는 $\prod_{s>\tau}(1-\beta_s)-\prod_{s\ge\tau}(1-\beta_s)$의 망원 합이라 $1-\alpha_t$입니다.` },

  { ch: 'ch20', id: 'm20-posterior', title: '조건부 역방향 분포의 평균과 분산 (제곱 완성)', keys: ['조건부 역방향 분포'],
    tags: 'posterior reverse conditional q(z_{t-1}|z_t,x) completing the square bayes gaussian 조건부 역방향 분포 제곱 완성 베이즈 가우시안',
    stmt: R`$q(\mathbf z_{t-1}|\mathbf z_t,\mathbf x)=\N(\mathbf z_{t-1}|\mathbf m_t,\sigma_t^2\mathbf I)$, $\mathbf m_t=\frac{(1-\alpha_{t-1})\sqrt{1-\beta_t}\,\mathbf z_t+\sqrt{\alpha_{t-1}}\,\beta_t\,\mathbf x}{1-\alpha_t}$, $\sigma_t^2=\frac{\beta_t(1-\alpha_{t-1})}{1-\alpha_t}$ ($t\ge2$; $\alpha_0=1$로 두면 $t=1$에서도 성립).`,
    body: R`
**베이즈와 마르코프 성질.** $q(\mathbf z_{t-1}|\mathbf z_t,\mathbf x)=q(\mathbf z_t|\mathbf z_{t-1})\,q(\mathbf z_{t-1}|\mathbf x)/q(\mathbf z_t|\mathbf x)$이고, 분모는 $\mathbf z_{t-1}$을 포함하지 않으므로 $\mathbf z_{t-1}$의 함수로는
$$\ln q(\mathbf z_{t-1}|\mathbf z_t,\mathbf x)=-\frac1{2\beta_t}\lVert\mathbf z_t-\sqrt{1-\beta_t}\,\mathbf z_{t-1}\rVert^2-\frac1{2(1-\alpha_{t-1})}\lVert\mathbf z_{t-1}-\sqrt{\alpha_{t-1}}\,\mathbf x\rVert^2+\text{const}.$$

**전개.** $\mathbf z_{t-1}$의 이차항과 일차항만 모으면
$$-\frac a2\lVert\mathbf z_{t-1}\rVert^2+\mathbf b^T\mathbf z_{t-1},\qquad a=\frac{1-\beta_t}{\beta_t}+\frac1{1-\alpha_{t-1}},\quad \mathbf b=\frac{\sqrt{1-\beta_t}}{\beta_t}\mathbf z_t+\frac{\sqrt{\alpha_{t-1}}}{1-\alpha_{t-1}}\mathbf x.$$

**제곱 완성.** $-\frac a2\lVert\mathbf z\rVert^2+\mathbf b^T\mathbf z=-\frac a2\lVert\mathbf z-\mathbf b/a\rVert^2+\frac{\lVert\mathbf b\rVert^2}{2a}$이므로 분포는 $\N(\mathbf z_{t-1}|\mathbf b/a,\ a^{-1}\mathbf I)$입니다. 통분하고 $(1-\beta_t)\alpha_{t-1}=\alpha_t$를 쓰면
$$a=\frac{(1-\beta_t)(1-\alpha_{t-1})+\beta_t}{\beta_t(1-\alpha_{t-1})}=\frac{1-\alpha_t}{\beta_t(1-\alpha_{t-1})},\qquad \sigma_t^2=\frac1a=\frac{\beta_t(1-\alpha_{t-1})}{1-\alpha_t}.$$
평균은
$$\mathbf m_t=\sigma_t^2\,\mathbf b=\frac{\beta_t(1-\alpha_{t-1})}{1-\alpha_t}\Big[\frac{\sqrt{1-\beta_t}}{\beta_t}\mathbf z_t+\frac{\sqrt{\alpha_{t-1}}}{1-\alpha_{t-1}}\mathbf x\Big]=\frac{(1-\alpha_{t-1})\sqrt{1-\beta_t}\,\mathbf z_t+\sqrt{\alpha_{t-1}}\,\beta_t\,\mathbf x}{1-\alpha_t}.$$

**$t=1$.** $\alpha_0=1$이면 $\sigma_1^2=0$, $\mathbf m_1=\frac{\sqrt{1}\,\beta_1\mathbf x}{1-\alpha_1}=\mathbf x$로, $\mathbf z_0=\mathbf x$가 확정이라는 사실과 맞습니다.`,
    note: R`정밀도 $a$는 두 정보원의 정밀도의 합입니다. $\mathbf z_t$에서 온 정보(정밀도 $(1-\beta_t)/\beta_t$)와 $\mathbf x$에서 온 정보(정밀도 $1/(1-\alpha_{t-1})$)를 더하므로, 분산이 어느 한쪽만 쓸 때보다 작아집니다.` },

  { ch: 'ch20', id: 'm20-elbo', title: 'ELBO를 재구성 항과 일관성 항으로 다시 쓰기', keys: ['ELBO의 분해'],
    tags: 'ELBO evidence lower bound telescoping KL consistency reconstruction diffusion 증거 하한 망원 합 일관성 재구성',
    stmt: R`고정된 인코더 $q(\mathbf z_1,\dots,\mathbf z_T|\mathbf x)$와 디코더 $p(\mathbf x,\mathbf z_1,\dots,\mathbf z_T|\mathbf w)$에 대해 $\mathcal L(\mathbf w)=\E_{q(\mathbf z_1|\mathbf x)}[\ln p(\mathbf x|\mathbf z_1,\mathbf w)]-\sum_{t=2}^T\E_{q(\mathbf z_t|\mathbf x)}\big[\KL(q(\mathbf z_{t-1}|\mathbf z_t,\mathbf x)\Vert p(\mathbf z_{t-1}|\mathbf z_t,\mathbf w))\big]-\KL(q(\mathbf z_T|\mathbf x)\Vert p(\mathbf z_T))$이다.`,
    body: R`
**ELBO.** $\ln p(\mathbf x|\mathbf w)=\ln p(\mathbf x,\mathbf z|\mathbf w)-\ln p(\mathbf z|\mathbf x,\mathbf w)$의 양변에 $q(\mathbf z)$를 곱해 적분하고 $\ln q(\mathbf z)$를 더하고 빼면 $\ln p(\mathbf x|\mathbf w)=\mathcal L(\mathbf w)+\KL(q\Vert p(\mathbf z|\mathbf x,\mathbf w))$, $\mathcal L=\E_q[\ln p(\mathbf x,\mathbf z|\mathbf w)-\ln q(\mathbf z)]$입니다(19단원).

**인수분해.** $q(\mathbf z|\mathbf x)=q(\mathbf z_1|\mathbf x)\prod_{t=2}^Tq(\mathbf z_t|\mathbf z_{t-1},\mathbf x)$와 디코더의 인수분해를 넣으면
$$\mathcal L=\E_q\Big[\ln p(\mathbf z_T)+\sum_{t=2}^T\ln\frac{p(\mathbf z_{t-1}|\mathbf z_t,\mathbf w)}{q(\mathbf z_t|\mathbf z_{t-1},\mathbf x)}-\ln q(\mathbf z_1|\mathbf x)+\ln p(\mathbf x|\mathbf z_1,\mathbf w)\Big].$$

**베이즈로 바꾸고 망원 합.** $q(\mathbf z_t|\mathbf z_{t-1},\mathbf x)=q(\mathbf z_{t-1}|\mathbf z_t,\mathbf x)\,q(\mathbf z_t|\mathbf x)/q(\mathbf z_{t-1}|\mathbf x)$를 넣으면 합이
$$\sum_{t=2}^T\ln\frac{p(\mathbf z_{t-1}|\mathbf z_t,\mathbf w)}{q(\mathbf z_{t-1}|\mathbf z_t,\mathbf x)}+\sum_{t=2}^T\big[\ln q(\mathbf z_{t-1}|\mathbf x)-\ln q(\mathbf z_t|\mathbf x)\big]$$
이 되고, 둘째 합은 $\ln q(\mathbf z_1|\mathbf x)-\ln q(\mathbf z_T|\mathbf x)$입니다. $\ln q(\mathbf z_1|\mathbf x)$가 $-\ln q(\mathbf z_1|\mathbf x)$와 지워져
$$\mathcal L=\E_q\Big[\ln p(\mathbf x|\mathbf z_1,\mathbf w)+\sum_{t=2}^T\ln\frac{p(\mathbf z_{t-1}|\mathbf z_t,\mathbf w)}{q(\mathbf z_{t-1}|\mathbf z_t,\mathbf x)}+\ln\frac{p(\mathbf z_T)}{q(\mathbf z_T|\mathbf x)}\Big].$$

**기댓값을 줄이기.** 각 항은 잠재 변수 한두 개에만 의존하므로 나머지는 적분되어 1이 됩니다. 첫 항은 $\int q(\mathbf z_1|\mathbf x)\ln p(\mathbf x|\mathbf z_1,\mathbf w)\,\mathrm d\mathbf z_1$. 합의 $t$번째 항은 $(\mathbf z_{t-1},\mathbf z_t)$에만 의존하고 그 결합분포가 $q(\mathbf z_{t-1}|\mathbf z_t,\mathbf x)\,q(\mathbf z_t|\mathbf x)$이므로
$$\int q(\mathbf z_t|\mathbf x)\int q(\mathbf z_{t-1}|\mathbf z_t,\mathbf x)\ln\frac{p(\mathbf z_{t-1}|\mathbf z_t,\mathbf w)}{q(\mathbf z_{t-1}|\mathbf z_t,\mathbf x)}\,\mathrm d\mathbf z_{t-1}\,\mathrm d\mathbf z_t=-\int\KL\big(q(\mathbf z_{t-1}|\mathbf z_t,\mathbf x)\Vert p(\mathbf z_{t-1}|\mathbf z_t,\mathbf w)\big)\,q(\mathbf z_t|\mathbf x)\,\mathrm d\mathbf z_t.$$
마지막 항은 $-\KL(q(\mathbf z_T|\mathbf x)\Vert p(\mathbf z_T))$로 $\mathbf w$가 없고, $\alpha_T\approx0$이면 거의 0입니다.`,
    note: R`이 분해는 VAE의 “재구성 − KL”과 같은 모양이며, 확산 모델에서는 KL이 시점마다 하나씩 생기고 모두 가우시안끼리의 KL이라 닫힌 꼴이라는 점이 다릅니다.` },

  { ch: 'ch20', id: 'm20-noise', title: 'KL 항이 잡음 예측 오차가 되는 이유', keys: ['잡음 예측 손실', 'DDPM 표본 생성 단계'],
    tags: 'noise prediction epsilon loss KL gaussian DDPM simplified loss sampling 잡음 예측 손실 가우시안 KL 표본 생성',
    stmt: R`$\boldsymbol\mu(\mathbf z_t,\mathbf w,t)=\frac1{\sqrt{1-\beta_t}}\{\mathbf z_t-\frac{\beta_t}{\sqrt{1-\alpha_t}}\mathbf g(\mathbf z_t,\mathbf w,t)\}$로 두면 일관성 항은 $\frac{\beta_t}{2(1-\alpha_t)(1-\beta_t)}\lVert\mathbf g-\boldsymbol\epsilon_t\rVert^2+\text{const}$, 재구성 항은 $\frac1{2(1-\beta_1)}\lVert\mathbf g(\mathbf z_1,\mathbf w,1)-\boldsymbol\epsilon_1\rVert^2+\text{const}$(부호 반대)이다. 표본 생성의 한 단계는 $\N(\mathbf z_{t-1}|\boldsymbol\mu,\beta_t\mathbf I)$에서 뽑는 것이다.`,
    body: R`
**1. 등방 가우시안의 KL.** $q=\N(\mathbf z|\mathbf m,\sigma^2\mathbf I)$, $p=\N(\mathbf z|\boldsymbol\mu,\beta\mathbf I)$ ($D$차원)이면
$$\KL(q\Vert p)=\E_q\Big[-\frac D2\ln(2\pi\sigma^2)-\frac{\lVert\mathbf z-\mathbf m\rVert^2}{2\sigma^2}+\frac D2\ln(2\pi\beta)+\frac{\lVert\mathbf z-\boldsymbol\mu\rVert^2}{2\beta}\Big].$$
$\E_q\lVert\mathbf z-\mathbf m\rVert^2=D\sigma^2$, $\E_q\lVert\mathbf z-\boldsymbol\mu\rVert^2=D\sigma^2+\lVert\mathbf m-\boldsymbol\mu\rVert^2$이므로
$$\KL=\frac D2\Big(\frac{\sigma^2}\beta-1-\ln\frac{\sigma^2}\beta\Big)+\frac1{2\beta}\lVert\mathbf m-\boldsymbol\mu\rVert^2.$$
$\sigma^2=\sigma_t^2$, $\beta=\beta_t$는 고정이라 첫 항은 상수입니다.

**2. 평균을 잡음으로.** $\mathbf x=(\mathbf z_t-\sqrt{1-\alpha_t}\boldsymbol\epsilon_t)/\sqrt{\alpha_t}$를 $\mathbf m_t$에 넣고 $\sqrt{\alpha_{t-1}/\alpha_t}=1/\sqrt{1-\beta_t}$를 쓰면 $\mathbf z_t$의 계수는 $\frac{(1-\alpha_{t-1})(1-\beta_t)+\beta_t}{\sqrt{1-\beta_t}(1-\alpha_t)}=\frac1{\sqrt{1-\beta_t}}$, $\boldsymbol\epsilon_t$의 계수는 $-\frac{\beta_t}{\sqrt{1-\beta_t}\sqrt{1-\alpha_t}}$이므로
$$\mathbf m_t=\frac1{\sqrt{1-\beta_t}}\Big\{\mathbf z_t-\frac{\beta_t}{\sqrt{1-\alpha_t}}\boldsymbol\epsilon_t\Big\}.$$

**3. 일관성 항.** $\boldsymbol\mu$를 같은 꼴로 두면 $\mathbf m_t-\boldsymbol\mu=\frac{\beta_t}{\sqrt{1-\beta_t}\sqrt{1-\alpha_t}}(\mathbf g-\boldsymbol\epsilon_t)$이고
$$\frac1{2\beta_t}\lVert\mathbf m_t-\boldsymbol\mu\rVert^2=\frac{\beta_t}{2(1-\alpha_t)(1-\beta_t)}\lVert\mathbf g-\boldsymbol\epsilon_t\rVert^2.$$

**4. 재구성 항.** $p(\mathbf x|\mathbf z_1,\mathbf w)=\N(\mathbf x|\boldsymbol\mu(\mathbf z_1,\mathbf w,1),\beta_1\mathbf I)$이고 $1-\alpha_1=\beta_1$이므로 $\boldsymbol\mu=\frac1{\sqrt{1-\beta_1}}\{\mathbf z_1-\sqrt{\beta_1}\,\mathbf g\}$. $\mathbf z_1=\sqrt{1-\beta_1}\mathbf x+\sqrt{\beta_1}\boldsymbol\epsilon_1$을 쓰면 $\mathbf x-\boldsymbol\mu=\frac{\sqrt{\beta_1}}{\sqrt{1-\beta_1}}(\mathbf g-\boldsymbol\epsilon_1)$이고
$$\ln p(\mathbf x|\mathbf z_1,\mathbf w)=-\frac1{2\beta_1}\lVert\mathbf x-\boldsymbol\mu\rVert^2+\text{const}=-\frac1{2(1-\beta_1)}\lVert\mathbf g-\boldsymbol\epsilon_1\rVert^2+\text{const}.$$
이는 3의 가중치에 $t=1$을 넣은 값 $\frac{\beta_1}{2\beta_1(1-\beta_1)}$과 같으므로 모든 항을 $t=1,\dots,T$의 한 합으로 쓸 수 있고, 가중치를 1로 바꾼 것이 단순화한 손실입니다.

**5. 최적해와 표본 생성.** 각 항의 기댓값 $\E\lVert\mathbf g(\mathbf z_t,\mathbf w,t)-\boldsymbol\epsilon_t\rVert^2$을 최소화하는 함수는 조건부 기댓값 $\mathbf g^\star(\mathbf z_t,t)=\E[\boldsymbol\epsilon_t|\mathbf z_t]$이고 가중치와 무관합니다. 학습한 $\boldsymbol\mu$로 디코더 $\N(\mathbf z_{t-1}|\boldsymbol\mu,\beta_t\mathbf I)$에서 표본을 뽑으면 $\mathbf z_{t-1}=\boldsymbol\mu+\sqrt{\beta_t}\boldsymbol\epsilon$이고, 마지막 단계에서는 잡음 없는 출력으로 평균 $\boldsymbol\mu(\mathbf z_1,\mathbf w,1)$을 씁니다.`,
    note: R`$\mathbf g^\star=\E[\boldsymbol\epsilon_t|\mathbf z_t]$를 확산 커널로 바꾸면 $\E[\mathbf x|\mathbf z_t]=(\mathbf z_t-\sqrt{1-\alpha_t}\,\mathbf g^\star)/\sqrt{\alpha_t}$, 곧 최적의 잡음 예측은 최적의 원본 추정(사후 평균)과 같은 정보입니다. 이것이 Tweedie 공식과 이어집니다(심층 신경망 26단원).` },

  { ch: 'ch20', id: 'm20-dsm', title: '잡음 제거 점수 매칭의 동치와 잡음 예측', keys: ['잡음 제거 점수 매칭', '점수와 잡음 예측의 관계'],
    tags: 'denoising score matching score function equivalence Vincent noise prediction 잡음 제거 점수 매칭 점수 함수 동치',
    stmt: R`$q(\mathbf z)=\int q(\mathbf z|\mathbf x)p(\mathbf x)\,\mathrm d\mathbf x$일 때 $\frac12\E_{q(\mathbf z)}\lVert\mathbf s-\nabla\ln q(\mathbf z)\rVert^2$과 $\frac12\E_{p(\mathbf x)q(\mathbf z|\mathbf x)}\lVert\mathbf s-\nabla\ln q(\mathbf z|\mathbf x)\rVert^2$은 $\mathbf w$와 무관한 상수만큼 다르다. 확산 커널에서는 $\nabla_{\mathbf z_t}\ln q(\mathbf z_t|\mathbf x)=-\boldsymbol\epsilon_t/\sqrt{1-\alpha_t}$이고 $\mathbf s=-\mathbf g/\sqrt{1-\alpha_t}$로 두면 두 손실은 $\lVert\mathbf g-\boldsymbol\epsilon_t\rVert^2/(1-\alpha_t)$로 같아진다.`,
    body: R`
**왼쪽 전개.**
$$\frac12\E_{q(\mathbf z)}\lVert\mathbf s-\nabla\ln q(\mathbf z)\rVert^2=\frac12\E_{q(\mathbf z)}\lVert\mathbf s\rVert^2-\E_{q(\mathbf z)}\big[\mathbf s^T\nabla\ln q(\mathbf z)\big]+C_1,$$
$C_1=\frac12\E\lVert\nabla\ln q(\mathbf z)\rVert^2$는 $\mathbf w$와 무관합니다.

**교차항.** $q(\mathbf z)\nabla\ln q(\mathbf z)=\nabla q(\mathbf z)$이고, 미분과 $\mathbf x$-적분의 순서를 바꾸면
$$\E_{q(\mathbf z)}[\mathbf s^T\nabla\ln q(\mathbf z)]=\int\mathbf s^T\nabla_{\mathbf z}\!\int q(\mathbf z|\mathbf x)p(\mathbf x)\,\mathrm d\mathbf x\,\mathrm d\mathbf z=\iint\mathbf s^T\nabla_{\mathbf z}\ln q(\mathbf z|\mathbf x)\;q(\mathbf z|\mathbf x)p(\mathbf x)\,\mathrm d\mathbf x\,\mathrm d\mathbf z.$$

**제곱항.** $\E_{q(\mathbf z)}\lVert\mathbf s\rVert^2=\E_{p(\mathbf x)q(\mathbf z|\mathbf x)}\lVert\mathbf s\rVert^2$ ($\mathbf s$는 $\mathbf z$만의 함수).

**오른쪽.** 오른쪽 손실을 전개하면 같은 제곱항과 교차항에 $C_2=\frac12\E\lVert\nabla\ln q(\mathbf z|\mathbf x)\rVert^2$이 붙습니다. 따라서 왼쪽 $=$ 오른쪽 $+C_1-C_2$이고, 최소점이 같습니다.

**가우시안 잡음.** $q(\mathbf z|\mathbf x)=\N(\mathbf z|\mathbf x,\sigma^2\mathbf I)$이면 $\nabla_{\mathbf z}\ln q=-(\mathbf z-\mathbf x)/\sigma^2=-\boldsymbol\epsilon/\sigma$. 확산 커널 $q(\mathbf z_t|\mathbf x)=\N(\mathbf z_t|\sqrt{\alpha_t}\mathbf x,(1-\alpha_t)\mathbf I)$이면 $-(\mathbf z_t-\sqrt{\alpha_t}\mathbf x)/(1-\alpha_t)=-\boldsymbol\epsilon_t/\sqrt{1-\alpha_t}$. $\mathbf s=-\mathbf g/\sqrt{1-\alpha_t}$를 넣으면
$$\Big\lVert-\frac{\mathbf g}{\sqrt{1-\alpha_t}}+\frac{\boldsymbol\epsilon_t}{\sqrt{1-\alpha_t}}\Big\rVert^2=\frac{\lVert\mathbf g-\boldsymbol\epsilon_t\rVert^2}{1-\alpha_t}.$$

**최적해.** 오른쪽 손실의 최소점은 조건부 기댓값 $\mathbf s^\star(\mathbf z)=\E[\nabla\ln q(\mathbf z|\mathbf x)\,|\,\mathbf z]$이고, 왼쪽에 따르면 이것이 $\nabla\ln q(\mathbf z)$입니다. 망은 조건부 점수의 평균, 곧 **주변분포의 점수**를 배웁니다.`,
    note: R`교차항에서 적분과 미분의 순서를 바꾸고 경계항을 무시하는 데에는 밀도가 매끄럽고 무한대에서 충분히 빨리 0이 된다는 가정이 들어갑니다. 가우시안 잡음을 섞으면 $q(\mathbf z)$는 늘 매끄럽습니다.` },

  { ch: 'ch20', id: 'm20-guidance', title: '분류기 유도와 분류기 없는 유도의 점수 분해', keys: ['분류기 유도', '분류기 없는 유도'],
    tags: 'classifier guidance classifier-free guidance guidance scale score bayes conditional diffusion 분류기 유도 분류기 없는 유도 유도 척도 조건부',
    stmt: R`$\nabla\ln p(\mathbf x|\mathbf c)=\nabla\ln p(\mathbf x)+\nabla\ln p(\mathbf c|\mathbf x)$이고, $\nabla\ln p(\mathbf x)+\lambda\nabla\ln p(\mathbf c|\mathbf x)=\lambda\nabla\ln p(\mathbf x|\mathbf c)+(1-\lambda)\nabla\ln p(\mathbf x)$는 $p(\mathbf x)p(\mathbf c|\mathbf x)^\lambda$에 비례하는 분포의 점수이다.`,
    body: R`
**베이즈 정리의 기울기.** $\ln p(\mathbf x|\mathbf c)=\ln p(\mathbf c|\mathbf x)+\ln p(\mathbf x)-\ln p(\mathbf c)$에서 $p(\mathbf c)$는 $\mathbf x$와 무관하므로
$$\nabla_{\mathbf x}\ln p(\mathbf x|\mathbf c)=\nabla_{\mathbf x}\ln p(\mathbf x)+\nabla_{\mathbf x}\ln p(\mathbf c|\mathbf x).$$

**유도 척도.** $p_\lambda(\mathbf x|\mathbf c)=p(\mathbf x)\,p(\mathbf c|\mathbf x)^\lambda/Z_\lambda(\mathbf c)$로 두면 $Z_\lambda$는 $\mathbf x$와 무관해
$$\nabla\ln p_\lambda(\mathbf x|\mathbf c)=\nabla\ln p(\mathbf x)+\lambda\nabla\ln p(\mathbf c|\mathbf x).$$
$\lambda=1$이면 $p_1=p(\mathbf x|\mathbf c)$입니다.

**분류기 없애기.** 첫 식을 $\nabla\ln p(\mathbf c|\mathbf x)=\nabla\ln p(\mathbf x|\mathbf c)-\nabla\ln p(\mathbf x)$로 쓰고 대입하면
$$\nabla\ln p(\mathbf x)+\lambda\big[\nabla\ln p(\mathbf x|\mathbf c)-\nabla\ln p(\mathbf x)\big]=\lambda\nabla\ln p(\mathbf x|\mathbf c)+(1-\lambda)\nabla\ln p(\mathbf x).$$
같은 분포를 $p_\lambda\propto p(\mathbf x)^{1-\lambda}p(\mathbf x|\mathbf c)^\lambda$로도 쓸 수 있습니다.

**잡음 예측으로.** 각 시점에서 점수와 잡음 예측은 $\mathbf s=-\mathbf g/\sqrt{1-\alpha_t}$로 같은 상수배이므로, 점수의 일차결합은 그대로 잡음 예측의 일차결합이 됩니다: $\tilde{\mathbf g}=\lambda\mathbf g(\mathbf z_t,\mathbf w,t,\mathbf c)+(1-\lambda)\mathbf g(\mathbf z_t,\mathbf w,t,\varnothing)$.

**1차원 확인.** $p(x|c{=}k)=\N(x|\pm1,1)$, 사전확률이 같으면 $p(c{=}1|x)=\sigma(2x)$이고, $x=0.5$, $\lambda=3$에서 두 식이 모두 $1.576$을 줍니다(20.4절 예제 13).`,
    note: R`잡음 섞인 시점 $t$에서는 $p(\mathbf x)$ 대신 $q(\mathbf z_t)$, 분류기도 $p(\mathbf c|\mathbf z_t)$를 써야 하므로, 분류기 유도의 분류기는 잡음 섞인 입력으로 학습해야 합니다.` },
  );
})();
