/* 17 적대적 생성 신경망 — Bishop 17.1–17.2, 강의 Ch17 슬라이드 1–22 (2026-12-07 추가) */
window.EM = window.EM || { chapters: [], exams: [] };
EM.proofs = EM.proofs || [];
(function () {
  const R = String.raw;
  EM.chapters.push({
    n: 17, part: 'G', title: '적대적 생성 신경망', en: 'Generative Adversarial Networks', ref: 'Bishop §17.1–17.2', plot: 'm17plot',
    fig: R`학습이 진행되며 한 봉우리였던 생성 분포가 두 봉우리의 데이터 밀도(강조선)에 겹쳐 가는 곡선족`,
    tagline: R`위조범(생성기)과 감별사(판별기)를 맞붙여, 밀도를 한 번도 쓰지 않고 자료 분포를 흉내 내는 표본 생성기를 얻습니다.`,
    summary: R`적대적 생성 신경망(GAN)은 간단한 분포에서 뽑은 잠재 변수 $\mathbf z$를 깊은 망 $\mathbf g(\mathbf z,\mathbf w)$로 바꿔 새 표본을 만듭니다. 판별기 $d(\mathbf x,\boldsymbol\phi)$는 진짜와 합성 표본을 가리는 이진 분류기로 교차 엔트로피 $E_{\text{GAN}}$을 **최소화**하고, 생성기는 같은 오차를 **최대화**하며, 두 망을 번갈아 경사 갱신합니다. 판별기가 최적이면 $d^\star=p_{\text{Data}}/(p_{\text{Data}}+p_G)$이고 오차는 $\ln4-2\,\mathrm{JS}(p_{\text{Data}}\Vert p_G)$가 되어, 이를 최대화하는 생성기는 JS 발산을 줄이며 $p_G=p_{\text{Data}}$에서 판별기가 어디서나 $1/2$을 내는 평형에 이릅니다. 조건 $\mathbf c$를 두 망에 함께 주면 조건부 GAN이 됩니다. 실제 학습은 어렵습니다. 생성기가 일부 모드만 만드는 모드 붕괴, 판별기가 너무 강할 때의 기울기 소실이 대표적이고, 판별기 평활화(LSGAN, 인스턴스 잡음), 포화하지 않는 생성기 손실, 흙 옮기는 거리로 바꾼 WGAN과 기울기 벌점(WGAN-GP)이 그 처방입니다. 영상에서는 전치 합성곱 생성기(DCGAN)와 7천만 모수의 BigGAN, 짝 없는 두 영역을 오가는 CycleGAN(순환 일관성, 의료 영상의 MR→CT 변환)을 보고, 끝으로 잠재 공간의 보간과 벡터 산술로 GAN이 배운 표현을 들여다봅니다.`,
    goals: [
      R`생성 모델 $p(\mathbf x\mid\mathbf w)$와 조건부 생성 모델 $p(\mathbf x\mid\mathbf c,\mathbf w)$, GAN의 잠재 변수·생성기·판별기의 역할과 영합 게임의 구조를 설명할 수 있다`,
      R`판별기의 교차 엔트로피에서 $E_{\text{GAN}}$을 유도하고, 교대 갱신 $\Delta\boldsymbol\phi=-\lambda\nabla_{\boldsymbol\phi}E_n(\mathbf w,\boldsymbol\phi)$, $\Delta\mathbf w=\lambda\nabla_{\mathbf w}E_n(\mathbf w,\boldsymbol\phi)$를 작은 예에서 손으로 계산할 수 있다`,
      R`최적 판별기 $d^\star=p_{\text{Data}}/(p_{\text{Data}}+p_G)$와 최적 판별기에서의 오차 $\ln4-2\,\mathrm{JS}$(최댓값 $\ln4$, 평형에서 $d=1/2$)를 증명할 수 있다`,
      R`조건부 GAN의 입력 구조와 오차 함수를 쓰고, 모드 붕괴가 고정된 판별기에 대한 생성기의 최선 응답임을 보일 수 있다`,
      R`판별기가 강할 때 기울기가 사라지는 이유를 로짓으로 계산하고, 판별기 평활화와 비포화 손실이 이를 어떻게 피하는지 설명할 수 있다`,
      R`와서스타인 거리의 정의와 평행이동 예에서 JS 발산과의 차이를 보이고, WGAN의 비평가·가중치 자르기·기울기 벌점을 설명할 수 있다`,
      R`전치 합성곱 생성기의 특징 맵 크기와 모수를 세고, BigGAN의 조건부 배치 정규화와 잔차 블록을 설명할 수 있다`,
      R`CycleGAN의 목적 함수와 순환 일관성 오차를 계산하고, 짝 없는 MR→CT 변환에서의 쓰임과 위험, 잠재 공간의 보간·벡터 산술을 설명할 수 있다`,
    ],
    secTitles: { '17.1': '생성 모델·GAN 구조', '17.1b': '판별기 오차·교대 학습', '17.1c': '최적 판별기·JS 발산', '17.1d': '조건부 GAN', '17.1e': '모드 붕괴·판별기 평활화', '17.1f': '비포화 손실', '17.1g': 'WGAN·WGAN-GP', '17.2': '영상 GAN·BigGAN', '17.2b': 'CycleGAN', '17.2c': '잠재 공간 표현' },
    sections: [
      { k: '17.1', label: '17장 도입·17.1', src: '슬라이드 2–4', title: '생성 모델과 적대적 학습의 구도', body: R`
:::idea 쉽게 말하면
위조지폐범과 감별사를 함께 훈련시킨다고 생각해 보세요. 감별사는 진짜와 가짜를 가려내는 실력을, 위조범은 감별사를 속일 만큼 그럴듯한 지폐를 만드는 실력을 키웁니다. 둘이 번갈아 실력을 키우면 위조범의 지폐는 결국 진짜와 구별되지 않습니다. GAN에서 위조범이 **생성기**, 감별사가 **판별기**이고, 훈련이 끝나면 감별사는 버리고 위조범만 씁니다.
:::

**생성 모델.** 생성 모델(generative model)은 훈련 자료가 따르는 **확률분포**를 배우고, 그 지식으로 **새롭고 그럴듯한 예**를 만듭니다. 동물 사진으로 학습한 모델이 훈련 집합의 어느 사진과도 같지 않지만 진짜 같은 동물 사진을 만드는 식입니다. 수식으로는 모수 $\mathbf w$를 가진 분포 $p(\mathbf x\mid\mathbf w)$를 배웁니다. 원하는 성질을 지정하는 정보 $\mathbf c$(예: “고양이”, “개”)를 함께 주는 **조건부 생성 모델**은 $p(\mathbf x\mid\mathbf c,\mathbf w)$를 배우고, 조건 변수(conditioning variable) $\mathbf c$로 무엇을 만들지 조절합니다.

:::def 생성 모델과 조건부 생성 모델
- 생성 모델: 자료 $\mathbf x$의 분포 $p(\mathbf x\mid\mathbf w)$를 학습하고 그 분포에서 새 표본을 뽑는다. $\mathbf w$: 모델의 모수.
- 조건부 생성 모델: 조건 변수 $\mathbf c$가 주어졌을 때의 분포 $p(\mathbf x\mid\mathbf c,\mathbf w)$를 학습한다.
:::

**GAN의 구성.** 적대적 생성 신경망(GAN, generative adversarial network; Goodfellow 외 2014)은 두 망으로 이루어집니다(슬라이드 4).
- **잠재 변수**(latent variable) $\mathbf z$: 간단한 분포 $p(\mathbf z)$, 보통 가우시안 $\N(\mathbf z\mid\mathbf 0,\mathbf I)$에서 뽑습니다.
- **생성기**(generator) $\mathbf x=\mathbf g(\mathbf z,\mathbf w)$: 깊은 신경망으로 무작위 잠재 변수를 그럴듯한 자료로 바꿉니다. $\mathbf z$가 $p(\mathbf z)$를 따르므로 생성된 $\mathbf x$도 어떤 분포 $p_G(\mathbf x)$를 따릅니다.
- **판별기**(discriminator) $d(\mathbf x,\boldsymbol\phi)\in(0,1)$: 입력이 진짜 훈련 표본일 확률을 내는 이진 분류기입니다. 그림의 $t$는 판별기가 맞혀야 할 이진 목표(진짜 $t=1$, 합성 $t=0$)입니다.

:::fig m17Arch
:::

판별기는 진짜 훈련 표본과 생성기가 만든 합성 표본을 가려내도록, 생성기는 판별기를 속일 만큼 그럴듯한 자료를 만들도록 **동시에** 배웁니다. 판별기는 분류 오차를 줄이고 생성기는 같은 오차를 키우므로, 한쪽의 이득이 곧 다른 쪽의 손실인 **적대적**(영합, zero-sum) 게임입니다.

**밀도를 쓰지 않는 모델.** $p_G$는 $p(\mathbf z)$를 $\mathbf g$로 옮긴 분포인데, 그 식을 쓰려면 변수변환의 야코비안이 필요하고[[ch05:2.4|확률밀도의 변수변환: 가역 변환이면 $p_y(\mathbf y)=p_x(\mathbf x)\lvert\det\mathbf J\rvert^{-1}$.]] $\mathbf g$가 가역이 아니면(보통 $\dim\mathbf z<\dim\mathbf x$) 아예 쓸 수 없습니다. GAN은 이 식이 필요 없습니다. 학습에 쓰는 것은 생성기로 **표본을 뽑는 일**과 판별기의 판정뿐이고, 생성 분포에 대한 기댓값은
$$\E_{\mathbf x\sim p_G}[f(\mathbf x)]=\E_{\mathbf z\sim p(\mathbf z)}\big[f(\mathbf g(\mathbf z,\mathbf w))\big]$$
처럼 $\mathbf z$의 표본 평균으로 계산합니다. 그래서 GAN을 **암묵적**(implicit) 생성 모델이라 부릅니다. 가역 변환으로 밀도를 정확히 계산하는 정규화 흐름[[ch18|정규화 흐름: 가역 변환과 야코비안으로 밀도를 정확히 계산합니다.]], 로그가능도의 하한을 최대화하는 변분 오토인코더[[ch19|오토인코더와 변분 오토인코더.]], 잡음을 조금씩 걷어 내는 확산 모델[[ch20|확산 모델.]]과 대비됩니다. 학습이 끝나면 새 표본은 $\mathbf z$를 하나 뽑아 생성기에 **한 번** 통과시키면 얻습니다.

:::ex 예제 1 — 1차원 생성기
생성기가 $g(z,\mathbf w)=w_1z+w_0$이고 $z\sim\N(0,1)$, $\mathbf w=(w_1,w_0)=(0.5,\ 3)$이다. (1) $z=-1.2,\ 0.4,\ 2.0$에서 생성되는 표본은? (2) $p_G(x)$는?
---
(1) $x=0.5z+3$이므로 $2.4,\ 3.2,\ 4.0$.
(2) 가우시안의 일차변환은 가우시안이고 평균 $w_0=3$, 분산 $w_1^2=0.25$입니다: $p_G(x)=\N(x\mid3,\ 0.25)$. 자료가 $\N(3,\ 0.25)$를 따른다면 이 생성기는 자료 분포를 정확히 흉내 냅니다. 깊은 생성기는 이런 일차변환 대신 고차원 $\mathbf z$를 영상 공간 안의 복잡한 곡면(다양체)으로 보냅니다.
:::

:::warn 판별기 출력은 “입력이 진짜일 확률”
$d(\mathbf x,\boldsymbol\phi)$는 $\mathbf x$가 어떤 물체(고양이/개)인지가 아니라 $\mathbf x$가 **훈련 자료에서 왔을** 확률입니다. 출력층은 로지스틱 시그모이드 유닛 하나입니다. 생성기 쪽에는 정답 영상이 없다는 점도 기억하세요. 생성기를 가르치는 신호는 오직 판별기를 거쳐 들어오는 기울기입니다.
:::

의료 영상에서도 같은 틀이 저선량 영상 복원, 영상 사이의 변환, 합성 자료 생성에 쓰입니다[[ch16|의료 영상 특강: 저선량 영상 복원과 영상 생성.]].
` },
      { k: '17.1b', label: '17.1.1', src: '슬라이드 5–6', title: '판별기의 오차 함수와 교대 학습', body: R`
:::idea 쉽게 말하면
판별기의 공부는 평범한 이진 분류입니다. 진짜에는 1, 가짜에는 0을 맞히도록 교차 엔트로피를 줄입니다. 특이한 점은 생성기가 **같은 오차를 거꾸로 키우려** 한다는 것 하나뿐입니다. 한 걸음은 판별기가 오차를 내려가고, 한 걸음은 생성기가 오차를 올라갑니다.
:::

**목표 변수와 출력.** 판별기의 이진 목표 $t$를 진짜 자료면 $t=1$, 합성 자료면 $t=0$으로 둡니다. 판별기 출력은 진짜일 확률
$$P(t=1)=d(\mathbf x,\boldsymbol\phi),\qquad d_n=d(\mathbf x_n,\boldsymbol\phi)$$
이고, $d_n$은 입력 벡터 $\mathbf x_n$에 대한 출력입니다. 이진 분류의 표준 오차인 교차 엔트로피[[ch07:6.4|이진 분류의 오차함수: 베르누이 분포의 음의 로그가능도가 교차 엔트로피입니다.]]는
$$E(\mathbf w,\boldsymbol\phi)=-\frac1N\sum_{n=1}^N\{t_n\ln d_n+(1-t_n)\ln(1-d_n)\}$$
입니다. 진짜 표본은 $t_n=1$이라 첫 항만, 합성 표본 $\mathbf x_n=\mathbf g(\mathbf z_n,\mathbf w)$는 $t_n=0$이라 둘째 항만 남습니다. 두 집단을 따로 평균하면 GAN의 오차 함수가 됩니다.

:::key GAN 오차 함수
$$E_{\text{GAN}}(\mathbf w,\boldsymbol\phi)=-\frac1{N_{\text{real}}}\sum_{n\in\text{real}}\ln d(\mathbf x_n,\boldsymbol\phi)-\frac1{N_{\text{synth}}}\sum_{n\in\text{synth}}\ln\big(1-d(\mathbf g(\mathbf z_n,\mathbf w),\boldsymbol\phi)\big)$$
$\mathbf x_n$: 진짜 표본, $\mathbf z_n$: 잠재 분포 $p(\mathbf z)$에서 뽑은 표본, $\mathbf g(\mathbf z_n,\mathbf w)$: 생성기 출력. 판별기는 $\boldsymbol\phi$에 대해 이것을 **최소화**하고 생성기는 $\mathbf w$에 대해 **최대화**한다. 표본이 많아지면 평균이 기댓값으로 바뀌어
$$E(p_G,d)=-\E_{\mathbf x\sim p_{\text{Data}}}[\ln d(\mathbf x)]-\E_{\mathbf x\sim p_G}[\ln(1-d(\mathbf x))].$$
:::

$\mathbf w$는 둘째 항에만 들어 있습니다. 생성기는 진짜 표본에 대한 판정을 바꿀 수 없고, 자기 표본에 대한 $d$를 키워 $-\ln(1-d)$를 크게 만드는 방법으로만 $E_{\text{GAN}}$을 키웁니다.

:::warn 부호 관례: 교재의 E와 원 논문의 V
Goodfellow 외(2014)는 값 함수 $V(D,G)=\E_{p_{\text{Data}}}[\ln D(\mathbf x)]+\E_{p(\mathbf z)}[\ln(1-D(G(\mathbf z)))]$를 쓰고 게임을 $\min_G\max_DV$로 적습니다. $V=-E$이므로 교재의 “판별기는 $E$를 최소화, 생성기는 $E$를 최대화”와 같은 말입니다. 논문에서는 최적 판별기에서의 값을 $C(G)=\max_DV(D,G)=-E(p_G,d^\star)$로 쓰지만, 이 단원은 슬라이드를 따라 $d,\ \mathbf g,\ E$만 씁니다. 문제를 풀 때는 어느 쪽 부호인지 먼저 확인하세요.
:::

**교대 학습.** 판별기는 분류 오차를 줄이고, 생성기는 그 오차를 키워 합성 표본을 점점 진짜와 구별하기 어렵게 만듭니다. 두 망을 역전파와 확률적 경사하강법으로 **번갈아** 갱신합니다(슬라이드 6). 미니배치(또는 표본 $n$)의 오차 $E_n(\mathbf w,\boldsymbol\phi)$로

:::key GAN의 교대 학습
$$\Delta\boldsymbol\phi=-\lambda\nabla_{\boldsymbol\phi}E_n(\mathbf w,\boldsymbol\phi),\qquad \Delta\mathbf w=\lambda\nabla_{\mathbf w}E_n(\mathbf w,\boldsymbol\phi)$$
판별기는 경사 **하강**, 생성기는 경사 **상승**. $\lambda$: 학습률. 출력이 $d=\sigma(a)$(로짓 $a$)이면 표본 하나가 로짓에 주는 기울기는 진짜 표본에서 $-(1-d_n)/N_{\text{real}}$, 합성 표본에서 $d_n/N_{\text{synth}}$이고, 생성기의 기울기는
$$\nabla_{\mathbf w}E_{\text{GAN}}=\frac1{N_{\text{synth}}}\sum_{n\in\text{synth}}d_n\,\mathbf J_n^T\nabla_{\mathbf x}a\Big|_{\mathbf x=\mathbf g(\mathbf z_n,\mathbf w)},\qquad \mathbf J_n=\frac{\partial\mathbf g(\mathbf z_n,\mathbf w)}{\partial\mathbf w}.$$
:::

한 번의 반복은 다음과 같습니다.
1. 진짜 표본의 미니배치와 잠재 표본 $\mathbf z_n\sim p(\mathbf z)$를 뽑는다.
2. $\mathbf w$를 고정하고 $\boldsymbol\phi$를 한 걸음(또는 몇 걸음) 내린다.
3. $\boldsymbol\phi$를 고정하고 새 잠재 표본으로 $\mathbf w$를 한 걸음 올린다. 생성기의 기울기는 판별기를 **거쳐** 역전파되지만 판별기의 모수는 바꾸지 않는다.

:::ex 예제 2 — 오차 계산
진짜 표본 두 개에 대한 판별기 출력이 $0.9,\ 0.6$, 합성 표본 두 개에 대한 출력이 $0.2,\ 0.5$이다. $E_{\text{GAN}}$과, 네 표본을 한데 모은 교차 엔트로피 $E$를 구하세요.
---
$$E_{\text{GAN}}=-\tfrac12(\ln0.9+\ln0.6)-\tfrac12(\ln0.8+\ln0.5)=0.308+0.458=0.766.$$
$E$는 네 항을 $N=4$로 한 번에 나누므로 $E=\tfrac14(0.105+0.511+0.223+0.693)=0.383=E_{\text{GAN}}/2$. 두 집단의 크기가 같으면 두 식은 상수배만 다르고 최적점이 같습니다.
:::

:::ex 예제 3 — 한 번의 교대 갱신
진짜 표본 $x\in\{2,\ 3\}$, 잠재 표본 $z\in\{-0.5,\ 0.5\}$, 생성기 $g(z,w)=z+w$ ($w=0$), 판별기 $d(x,\boldsymbol\phi)=\sigma(\phi_1x+\phi_0)$, $\boldsymbol\phi=(1,\ -1)$, $\lambda=0.5$. 판별기를 한 걸음, 이어서 생성기를 한 걸음 갱신하세요.
---
**판별기 출력.** 진짜: $\sigma(1)=0.731$, $\sigma(2)=0.881$. 합성 $x=-0.5,\ 0.5$: $\sigma(-1.5)=0.182$, $\sigma(-0.5)=0.378$. $E_{\text{GAN}}=0.558$.
**판별기 기울기.** 로짓 기울기(진짜 $-(1-d)$, 합성 $d$)에 $\partial a/\partial\phi_1=x$, $\partial a/\partial\phi_0=1$을 곱합니다.
$$\frac{\partial E}{\partial\phi_1}=\tfrac12\{-0.269(2)-0.119(3)\}+\tfrac12\{0.182(-0.5)+0.378(0.5)\}=-0.399,$$
$$\frac{\partial E}{\partial\phi_0}=\tfrac12(-0.269-0.119)+\tfrac12(0.182+0.378)=0.086.$$
$\Delta\boldsymbol\phi=-0.5\nabla_{\boldsymbol\phi}E$이므로 $\boldsymbol\phi=(1.199,\ -1.043)$. 다시 계산하면 $E_{\text{GAN}}=0.488$로 줄었습니다.
**생성기 기울기**(새 $\boldsymbol\phi$에서). 합성 표본의 출력은 $\sigma(1.199(-0.5)-1.043)=0.162$, $\sigma(1.199(0.5)-1.043)=0.391$이고 $\partial a/\partial w=\phi_1$이므로
$$\frac{\partial E}{\partial w}=\tfrac12\,\phi_1(0.162+0.391)=0.332,\qquad \Delta w=+0.5\times0.332=0.166.$$
$w$가 커져 합성 표본 전체가 진짜 자료 쪽(오른쪽)으로 $0.166$만큼 옮겨 갑니다.
:::
` },
      { k: '17.1c', label: '17.1.1', src: '슬라이드 6–7, 교재 보충', title: '최적 판별기와 젠슨–섀넌 발산', body: R`
:::idea 쉽게 말하면
어떤 점 근처에 진짜 표본이 3개, 가짜 표본이 1개 떨어진다면 가장 현명한 감별사는 그 점에서 “진짜일 확률 3/4”라고 말합니다. 최적 판별기가 바로 이 비율 $p_{\text{Data}}/(p_{\text{Data}}+p_G)$입니다. 이런 감별사를 상대하는 위조범의 점수는 두 분포의 겹침을 재는 젠슨–섀넌 발산이 되고, 두 분포가 같아지면 감별사는 모든 곳에서 1/2이라고 말할 수밖에 없습니다.
:::

**고정된 생성기에 대한 최적 판별기.** 판별기가 어떤 함수든 표현할 만큼 유연하고 표본이 충분하다고 하면,
$$E(p_G,d)=-\int\big\{p_{\text{Data}}(\mathbf x)\ln d(\mathbf x)+p_G(\mathbf x)\ln(1-d(\mathbf x))\big\}\,d\mathbf x$$
를 $\mathbf x$마다 따로 최소화하면 됩니다. 점 $\mathbf x$에서 $-a\ln y-b\ln(1-y)$ ($a=p_{\text{Data}}$, $b=p_G$)의 최솟점이 $y=a/(a+b)$입니다.

:::key 최적 판별기
생성기를 고정하면 $E(p_G,d)$를 최소화하는 판별기는
$$d^\star(\mathbf x)=\frac{p_{\text{Data}}(\mathbf x)}{p_{\text{Data}}(\mathbf x)+p_G(\mathbf x)}$$
이다. 로짓으로 쓰면 $d^\star=\sigma(a^\star)$, $a^\star(\mathbf x)=\ln p_{\text{Data}}(\mathbf x)-\ln p_G(\mathbf x)$: 최적 판별기는 두 밀도의 **로그 비**를 배운다.
:::

**젠슨–섀넌 발산.** 두 분포의 중간 $m=\tfrac12(p+q)$에 대한 KL 발산[[ch05:2.5b|KL 발산 $\mathrm{KL}(p\Vert q)=\int p\ln(p/q)\,d\mathbf x\ge0$, 등호는 $p=q$일 때.]]을 평균한 것을 젠슨–섀넌(Jensen–Shannon) 발산이라 합니다.
$$\mathrm{JS}(p\Vert q)=\tfrac12\mathrm{KL}\big(p\,\Vert\,m\big)+\tfrac12\mathrm{KL}\big(q\,\Vert\,m\big),\qquad 0\le\mathrm{JS}(p\Vert q)\le\ln2.$$
KL과 달리 대칭이고, 한쪽 밀도가 0인 곳이 있어도 유한합니다[[@dnn:ch03|엔트로피와 KL 발산(심층 신경망): JS 발산을 “표본 하나로 출처를 맞히는 정보량”으로 읽는 해석.]]. 최적 판별기를 오차에 넣으면 생성기가 실제로 무엇을 하는지 드러납니다.

:::key 젠슨–섀넌 형태의 생성기 목적
최적 판별기를 넣으면
$$E(p_G,d^\star)=\ln4-2\,\mathrm{JS}(p_{\text{Data}}\Vert p_G)\le\ln4.$$
생성기는 $E$를 최대화하므로 JS 발산을 줄인다. 최댓값 $\ln4$는 $p_G=p_{\text{Data}}$에서만 이루어지고, 그때 $d^\star(\mathbf x)=\tfrac12$이다.
:::

**평형.** 이것이 슬라이드 6의 “이상적인 평형”입니다. 생성 표본이 진짜와 구별되지 않으면 판별기는 진짜와 합성 표본 모두에 $p=0.5$를 줄 수밖에 없고, 그때 $E_{\text{GAN}}=-\ln\tfrac12-\ln\tfrac12=\ln4\approx1.386$입니다. 판별기는 동전 던지기보다 잘할 수 없고, 생성기도 더 속일 여지가 없습니다.

:::fig m17Train
:::

:::ex 예제 4 — 가우시안 두 개의 최적 판별기
$p_{\text{Data}}=\N(0,1)$, $p_G=\N(2,1)$일 때 $d^\star(x)$를 구하고 $x=0,1,2$에서 값을 구하세요. 수치 적분으로 $\mathrm{JS}=0.337$일 때 $E(p_G,d^\star)$는?
---
$a^\star=\ln p_{\text{Data}}-\ln p_G=-\tfrac12x^2+\tfrac12(x-2)^2=2-2x$이므로 $d^\star(x)=\sigma(2-2x)$. 분산이 같은 두 가우시안의 로그 비는 $x$의 일차식이라, 최적 판별기는 로지스틱 회귀와 같은 꼴입니다.
$d^\star(0)=\sigma(2)=0.881$, $d^\star(1)=0.5$(두 밀도가 같은 점), $d^\star(2)=\sigma(-2)=0.119$.
$E(p_G,d^\star)=\ln4-2(0.337)=1.386-0.674=0.712$. 생성기가 평균을 0으로 옮기면 $\mathrm{JS}=0$이 되어 $E$가 최댓값 $\ln4$로 올라갑니다.
:::

:::fig m17Dstar
:::

:::ex 예제 5 — 이산 분포에서 확인
세 칸 위의 분포 $p_{\text{Data}}=(\tfrac12,\tfrac12,0)$, $p_G=(0,\tfrac12,\tfrac12)$. 최적 판별기와 $E(p_G,d^\star)$, JS 발산을 구해 상자의 식을 확인하세요.
---
$d^\star=(1,\ \tfrac12,\ 0)$: 자료만 있는 칸은 1, 둘 다 있는 칸은 1/2, 생성 분포만 있는 칸은 0.
$$E(p_G,d^\star)=-\Big\{\tfrac12\ln1+\tfrac12\ln\tfrac12+\tfrac12\ln\big(1-\tfrac12\big)+\tfrac12\ln(1-0)\Big\}=\ln2=0.693.$$
$m=(\tfrac14,\tfrac12,\tfrac14)$이고 $\mathrm{KL}(p_{\text{Data}}\Vert m)=\tfrac12\ln2+\tfrac12\ln1=\tfrac12\ln2$, 대칭으로 $\mathrm{KL}(p_G\Vert m)=\tfrac12\ln2$이므로 $\mathrm{JS}=\tfrac12\ln2=0.347$. $\ln4-2\cdot\tfrac12\ln2=\ln2$로 일치합니다.
:::

**학습이 끝나면.** 판별기는 버리고 생성기만 남겨 무작위 $\mathbf z$를 그럴듯한 표본으로 바꾸는 데 씁니다. 슬라이드 7의 얼굴들(교재 그림 1.3)은 실제로 존재하지 않는 사람들로, 비지도 학습한 심층 생성 모델이 만든 것입니다.

:::warn 이 결과의 전제
$d^\star$와 JS 형태는 (1) 판별기가 모든 함수를 표현하고 (2) 기댓값을 정확히 계산하며 (3) 생성기를 한 번 바꿀 때마다 판별기를 끝까지 최적화한다는 이상화에서 나옵니다. 실제 두 망은 모수 공간 $(\mathbf w,\boldsymbol\phi)$에서 한 걸음씩 번갈아 움직이므로 이 평형에 수렴한다는 보장이 없습니다. 또 두 분포가 겹치지 않으면 JS는 거리와 상관없이 $\ln2$로 일정해 생성기가 갈 방향을 알려 주지 못합니다(17.1e, 17.1g절).
:::
` },
      { k: '17.1d', label: '17.1', src: '슬라이드 8', title: '조건부 GAN', body: R`
:::idea 쉽게 말하면
“아무 숫자나”가 아니라 “7을 그려 달라”고 주문하려면 주문서 $\mathbf c$를 위조범과 감별사 **모두에게** 건네면 됩니다. 감별사는 “진짜 같은가”에 더해 “주문서와 맞는가”까지 따지고, 위조범은 주문서에 맞는 것을 만들도록 배웁니다.
:::

**조건부 GAN(cGAN, Mirza & Osindero 2014).** 표준 GAN을 넓혀 추가 정보 $\mathbf c$에 조건을 건 분포 $p(\mathbf x\mid\mathbf c)$를 모델링합니다.
- 조건 변수 $\mathbf c$는 클래스 레이블 같은 속성이고, 이것으로 **특정 종류**의 영상을 만들게 합니다.
- 생성기와 판별기가 **모두** $\mathbf c$를 추가 입력으로 받습니다: $\mathbf g(\mathbf z,\mathbf c,\mathbf w)$, $d(\mathbf x,\mathbf c,\boldsymbol\phi)$. 학습에는 레이블이 붙은 자료(영상–레이블 쌍)가 필요합니다.
- 학습이 끝나면 원하는 조건 벡터를 넣어 그 클래스의 영상을 만듭니다.

:::fig m17Cond
:::

:::key 조건부 GAN의 오차 함수
$$\begin{aligned}E_{\text{cGAN}}(\mathbf w,\boldsymbol\phi)=&-\frac1{N_{\text{real}}}\sum_{n\in\text{real}}\ln d(\mathbf x_n,\mathbf c_n,\boldsymbol\phi)\\&-\frac1{N_{\text{synth}}}\sum_{n\in\text{synth}}\ln\big(1-d(\mathbf g(\mathbf z_n,\mathbf c_n,\mathbf w),\mathbf c_n,\boldsymbol\phi)\big)\end{aligned}$$
진짜 쌍 $(\mathbf x_n,\mathbf c_n)$은 레이블이 붙은 훈련 자료이고, 합성 쌍의 $\mathbf c_n$은 자료의 레이블 분포에서 뽑는다. 그러면 조건마다 최적 판별기는
$$d^\star(\mathbf x,\mathbf c)=\frac{p_{\text{Data}}(\mathbf x\mid\mathbf c)}{p_{\text{Data}}(\mathbf x\mid\mathbf c)+p_G(\mathbf x\mid\mathbf c)}$$
이고, 평형은 모든 $\mathbf c$에서 $p_G(\mathbf x\mid\mathbf c)=p_{\text{Data}}(\mathbf x\mid\mathbf c)$이다.
:::

**조건을 넣는 방법.** 가장 간단하게는 원-핫 $\mathbf c$를 생성기 입력 $\mathbf z$에 이어 붙이고, 판별기에는 $\mathbf c$를 영상 크기로 펼친 채널로 덧붙이거나 중간 특징에 이어 붙입니다. 17.2절의 BigGAN은 $\mathbf c$의 임베딩으로 층마다 배치 정규화의 척도와 이동을 바꿉니다.

**공유 특징.** 클래스마다 GAN을 따로 학습하는 것보다 cGAN 하나가 낫습니다. 모든 클래스가 획·질감·윤곽 같은 **공통 특징 표현**을 함께 배우므로 각 클래스가 나머지 클래스의 자료 덕을 보고(자료 효율), 모델도 작아집니다.

:::ex 예제 6 — 클래스별 GAN 10개 대 cGAN 하나
17.2절의 DCGAN형 생성기(가중치 $12{,}654{,}592$개, 첫 층은 $\mathbf z\in\mathbb R^{100}$을 $4\times4\times1024=16{,}384$차원으로 보내는 선형층)를 숫자 10종에 쓴다. 클래스마다 따로 학습할 때와, 원-핫 $\mathbf c\in\mathbb R^{10}$을 $\mathbf z$에 이어 붙인 cGAN 하나를 학습할 때의 생성기 가중치 수를 비교하세요.
---
따로: $10\times12{,}654{,}592=126{,}545{,}920$.
cGAN: 첫 층 입력이 $100+10=110$차원이 되어 가중치가 $10\times16{,}384=163{,}840$개 늘 뿐이므로 $12{,}654{,}592+163{,}840=12{,}818{,}432$. 약 $9.9$배 적고, 각 숫자는 다른 숫자의 자료로 배운 공통 특징을 함께 씁니다.
:::

:::warn 판별기에도 조건을 줘야 한다
판별기가 $\mathbf c$를 모르면 “7을 주문받고 3을 그린” 영상도 그럴듯하기만 하면 통과합니다. 생성기가 조건을 무시해도 벌을 받지 않으므로 조건이 지켜지지 않습니다. 판별기가 $(\mathbf x,\mathbf c)$ 쌍을 보고 판정해야 조건과 영상의 **짝**이 학습됩니다.
:::

의료 영상에서는 $\mathbf c$에 병변 종류나 진단 레이블을 넣어 드문 클래스의 영상을 합성하고, 분류기의 학습 자료를 늘리는 데 쓰기도 합니다. 이때 합성 영상이 실제 병변의 다양성을 담는지는 따로 확인해야 합니다(다음 절의 모드 붕괴).
` },
      { k: '17.1e', label: '17.1.2', src: '슬라이드 9–10', title: '모드 붕괴와 판별기 평활화', body: R`
:::idea 쉽게 말하면
감별사의 허점 하나를 찾은 위조범은 그 한 종류의 지폐만 계속 찍어 냅니다(모드 붕괴). 반대로 감별사가 너무 뛰어나 모든 위조지폐를 확신을 갖고 잡아내면, 위조범은 “어디를 고치면 나아지는지” 힌트를 하나도 얻지 못합니다(기울기 소실). 감별사의 판정을 일부러 무디게(매끄럽게) 해 주면 힌트가 살아납니다.
:::

:::hand GAN의 최적화는 훨씬 어렵다
슬라이드는 “GAN optimization is considerably more challenging!”으로 시작합니다. 보통의 학습은 고정된 오차 곡면을 내려가지만, GAN은 두 망이 서로의 곡면을 계속 바꾸는 게임이라 오차가 단조롭게 줄지 않고, 오차 값만 보고는 학습이 잘 되는지 판단하기도 어렵습니다.
:::

**모드 붕괴.** 모드 붕괴(mode collapse)는 생성기가 자료 분포의 다양성 전체가 아니라 **일부 출력만** 만드는 현상입니다. 손글씨 숫자로 학습한 GAN이 숫자 “3”만 그럴듯하게 만들어 판별기를 속이면서 다른 숫자는 전혀 만들지 못하는 식입니다. 왜 이런 일이 생기는지는 판별기를 고정했을 때 생성기의 최선이 무엇인지 보면 알 수 있습니다.

:::key 고정된 판별기에 대한 생성기의 최선 응답
판별기 $d$를 고정하면 $E(p_G,d)$에서 생성기가 바꿀 수 있는 항은 $-\E_{p_G}[\ln(1-d(\mathbf x))]$뿐이고, 이를 최대화하는 생성 분포는 $d$가 가장 큰 점에 확률을 모두 몰아준 것이다:
$$\max_{p_G}\Big\{-\E_{\mathbf x\sim p_G}[\ln(1-d(\mathbf x))]\Big\}=-\ln\big(1-d(\mathbf x^\star)\big),\qquad \mathbf x^\star=\argmax_{\mathbf x}d(\mathbf x).$$
$d$의 증가함수의 기댓값(예: 17.1f절의 $\E_{p_G}[\ln d]$)이면 모두 같다. 판별기를 고정한 채 생성기를 끝까지 학습하면 **한 점으로의 붕괴**가 최선이다.
:::

실제 학습에서는 판별기가 곧 그 점의 판정을 낮추고, 생성기는 다른 한 모드로 옮겨 가는 일이 반복될 수 있습니다. 17.1c절의 JS 형태는 빠진 모드를 벌하지만, 그것은 판별기를 매번 끝까지 최적화한다는 가정 아래의 이야기입니다.

:::ex 예제 7 — 모드 붕괴가 이득인 이유
손글씨 숫자 GAN에서 판별기가 ‘3’, ‘1’, ‘8’ 모양의 생성 영상에 각각 $d=0.6,\ 0.3,\ 0.4$를 준다. 생성기가 세 숫자를 고르게 만들 때와 ‘3’만 만들 때 생성기 쪽 항 $\E_{p_G}[\ln(1-d)]$(생성기는 이것을 줄인다)를 비교하세요.
---
고르게: $\tfrac13\{\ln0.4+\ln0.7+\ln0.6\}=\tfrac13(-0.916-0.357-0.511)=-0.595$.
‘3’만: $\ln0.4=-0.916$. 더 작으므로 생성기에는 ‘3’만 만드는 쪽이 이득입니다. 판별기가 ‘3’의 판정을 낮추면 생성기는 다른 숫자 하나로 옮겨 갈 뿐 다양성을 되찾지 않을 수 있습니다.
:::

**학습 불안정과 기울기 소실.** 판별기가 너무 강해지면 학습이 불안정해집니다. 처음에 자료 분포와 생성 분포가 멀리 떨어져 있으면 판별기는 둘을 쉽게 가르고, 최적 판별기는 두 분포 사이에서 **매우 가파르게** 1에서 0으로 떨어집니다. 그러면 진짜 표본 근처에서도 합성 표본 근처에서도 $d$가 거의 평평해 기울기가 사실상 0이고, 생성기는 출력을 고칠 쓸모 있는 신호를 거의 받지 못해 학습이 느려지거나 멈춥니다. 17.1c절의 언어로 말하면, 두 분포가 겹치지 않을 때 $\mathrm{JS}=\ln2$로 일정해 $E(p_G,d^\star)=0$이고 생성기를 조금 옮겨도 값이 변하지 않습니다.

:::fig m17Smooth
:::

**판별기를 매끄럽게.** 처방은 판별기 함수 $d(\mathbf x)$를 완만하게 바뀌는 $\tilde d(\mathbf x)$로 **평활화**해 기울기 소실을 막고 생성기가 더 많은 정보를 받게 하는 것입니다(슬라이드 10).
- **최소제곱 GAN**(LSGAN, Mao 외 2017): 판별기의 확률 출력과 교차 엔트로피 대신 **실숫값 출력**과 **최소제곱 오차**를 씁니다. 목표를 진짜 1, 합성 0으로 두면
$$E_D=\tfrac12\E_{p_{\text{Data}}}\big[(d(\mathbf x)-1)^2\big]+\tfrac12\E_{p(\mathbf z)}\big[d(\mathbf g(\mathbf z))^2\big],\qquad E_G=\tfrac12\E_{p(\mathbf z)}\big[(d(\mathbf g(\mathbf z))-1)^2\big].$$
시그모이드로 눌리지 않으므로 목표에서 멀리 떨어진 합성 표본일수록 $(d-1)\nabla d$가 커서 오히려 강하게 밀립니다. (점마다 $\tfrac12p_{\text{Data}}(y-1)^2+\tfrac12p_Gy^2$을 최소화하면 $y=p_{\text{Data}}/(p_{\text{Data}}+p_G)$로, 최적점의 비율은 같습니다.)
- **인스턴스 잡음**(instance noise): 진짜와 생성 표본 **모두에** 가우시안 잡음 $\boldsymbol\epsilon\sim\N(\mathbf 0,\sigma^2\mathbf I)$을 더한 뒤 판별기에 넣습니다. 두 밀도가 각각 가우시안과 합성곱되어 넓어지고 서로 겹치므로 판별기가 매끄러워집니다. 보통 $\sigma$를 학습하며 점점 줄입니다.

:::ex 예제 8 — 인스턴스 잡음이 살리는 기울기
$p_{\text{Data}}=\N(-1.5,\ 0.5^2)$, $p_G=\N(1.5,\ 0.5^2)$. (1) 최적 판별기의 로짓과 진짜 표본 $x=-1.5$에서의 기울기 $\lvert d^{\star\prime}(x)\rvert$를 구하세요. (2) 두 표본 모두에 $\N(0,1)$ 잡음을 더하면?
---
분산이 같은 두 가우시안의 로그 비는
$$a^\star(x)=\frac{(x-\mu_G)^2-(x-\mu_D)^2}{2\sigma^2}=\frac{(\mu_D-\mu_G)(2x-\mu_D-\mu_G)}{2\sigma^2}.$$
(1) $\sigma^2=0.25$: $a^\star=-12x$. $x=-1.5$에서 $a=18$, $d^\star=\sigma(18)\approx1-1.5\times10^{-8}$, $\lvert d^{\star\prime}\rvert=12\,\sigma(18)\{1-\sigma(18)\}=1.8\times10^{-7}$. 사실상 0이고, 합성 표본 $x=1.5$에서도 대칭으로 같습니다.
(2) 잡음을 더하면 두 분포의 분산이 $0.25+1=1.25$가 되어 평활화한 판별기 $\tilde d=\sigma(\tilde a)$의 로짓은 $\tilde a=-2.4x$. $x=-1.5$에서 $\tilde a=3.6$, $\lvert\tilde d'\rvert=2.4\,\sigma(3.6)\{1-\sigma(3.6)\}=0.062$. 기울기가 약 34만 배 커졌습니다.
:::

:::warn 평활화의 대가
잡음이 너무 크면 판별기가 아무것도 구별하지 못하고, 생성기는 흐린 영상으로도 판별기를 속입니다. 잡음 세기는 학습 초반에 크게, 두 분포가 겹치기 시작하면 줄여 나갑니다.
:::
` },
      { k: '17.1f', label: '17.1.2', src: '슬라이드 11', title: '생성기 손실의 수정: 비포화 손실', body: R`
:::idea 쉽게 말하면
학습 초기의 생성 표본은 엉망이라 판별기가 $d\approx0$으로 자신 있게 거부합니다. 원래 생성기 목적은 바로 이 영역에서 평평해 “많이 틀렸는데 고칠 힌트는 거의 없는” 상태가 됩니다. 목적을 “가짜로 판정될 확률 줄이기”에서 “진짜로 판정될 확률 키우기”로 바꾸면 가리키는 방향은 같은데 힌트가 강해집니다.
:::

**수정한 생성기 목적.** $E_{\text{GAN}}$의 둘째 항에서 생성기는 $-\frac1{N_{\text{synth}}}\sum\ln(1-d(\mathbf g(\mathbf z_n,\mathbf w),\boldsymbol\phi))$를 키웁니다. 생성 표본이 가짜로 판정될 확률을 줄이는 대신 **진짜로 판정될 확률을 키우도록** 이 항을 바꿉니다(판별기의 오차는 그대로).

:::key 비포화 생성기 손실
생성기는 $-\frac1{N_{\text{synth}}}\sum_n\ln\big(1-d(\mathbf g(\mathbf z_n,\mathbf w),\boldsymbol\phi)\big)$ 대신
$$\frac1{N_{\text{synth}}}\sum_{n\in\text{synth}}\ln d(\mathbf g(\mathbf z_n,\mathbf w),\boldsymbol\phi)$$
를 최대화한다. $d=\sigma(a)$이면 표본 하나의 로짓 기울기는
$$\frac{\partial}{\partial a}\big[-\ln(1-\sigma(a))\big]=\sigma(a)=d,\qquad \frac{\partial}{\partial a}\ln\sigma(a)=1-\sigma(a)=1-d$$
로 부호가 같고 크기 비가 $(1-d)/d$이다. $d\to0$(판별기가 확신을 갖고 거부)에서 원래 목적의 기울기는 0으로 **포화**하지만, 수정 목적의 기울기는 1에 가깝다.
:::

:::fig m17Sat
:::

**그래프 읽기.** 슬라이드의 그림은 $-\ln d$와 $\ln(1-d)$를 $d$의 함수로 그린 것입니다. $d=0$ 근처(동그라미)에서 $\ln(1-d)$의 기울기는 $-1$로 완만하지만 $-\ln d$는 $-1/d$로 가파르게 솟습니다. $d=1$ 근처에서는 반대입니다. 여기에 시그모이드 자체의 기울기 $\partial d/\partial a=d(1-d)$가 곱해지는데, $d\approx0$이면 이 인자가 $d$만큼 작아 원래 목적은 $(-1)\times d\approx0$이 되고, 수정 목적은 $(-1/d)\times d(1-d)=-(1-d)$로 작은 인자가 약분됩니다. 생성 분포가 처음에 자료 분포와 멀리 떨어져 있을 때 훨씬 강한 기울기를 주므로 학습이 빠르고 안정적입니다.

:::ex 예제 9 — 얼마나 차이 나나
판별기가 생성 표본을 $d=0.01$로 판정한다. (1) 로짓 $a$, (2) 원래·수정 목적의 로짓 기울기와 그 비, (3) $d$에 대한 기울기를 각각 구하세요.
---
(1) $a=\ln\frac{0.01}{0.99}=-4.595$.
(2) 원래 $d=0.01$, 수정 $1-d=0.99$. 비는 $99$배.
(3) $\frac{d}{dd}\ln(1-d)=-\frac1{1-d}=-1.010$, $\frac{d}{dd}(-\ln d)=-\frac1d=-100$. 여기에 $d(1-d)=0.0099$를 곱하면 각각 $-0.01$, $-0.99$로 (2)와 같습니다.
:::

:::warn 더는 영합 게임이 아니다
판별기는 $E_{\text{GAN}}$을, 생성기는 다른 목적을 쓰므로 한쪽의 이득이 다른 쪽의 손실과 정확히 같지 않습니다. 평형($p_G=p_{\text{Data}}$, $d=\tfrac12$)은 그대로지만 17.1c절의 JS 해석은 그대로 적용되지 않습니다.
:::

:::note 최적 판별기에서 본 비포화 손실
판별기가 최적일 때 비포화 손실의 기울기는 $\mathrm{KL}(p_G\Vert p_{\text{Data}})-2\,\mathrm{JS}(p_{\text{Data}}\Vert p_G)$의 기울기와 같다는 분석이 있습니다(Arjovsky & Bottou 2017). 역방향 KL $\mathrm{KL}(p_G\Vert p_{\text{Data}})$은 자료가 없는 곳에 표본을 만들면 크게 벌하지만 자료의 모드를 빠뜨리는 것은 약하게 벌하므로, 이 손실이 모드 붕괴 쪽으로 기우는 한 이유로 꼽힙니다.
:::
` },
      { k: '17.1g', label: '17.1.2', src: '슬라이드 12–13', title: '와서스타인 GAN과 기울기 벌점', body: R`
:::idea 쉽게 말하면
흙더미 하나를 다른 모양의 흙더미로 옮겨 쌓는 데 드는 최소한의 일(옮기는 흙의 양 × 옮기는 거리)이 와서스타인 거리입니다. 두 흙더미가 1 m 떨어져 있든 100 m 떨어져 있든 “겹치지 않는다”고만 말하는 JS 발산과 달리, 와서스타인 거리는 얼마나 먼지를 그대로 말해 주므로 생성기가 어느 쪽으로 얼마나 가야 하는지 알 수 있습니다.
:::

**와서스타인 GAN(WGAN, Arjovsky 외 2017).** 원래의 적대적 목적을 **와서스타인 거리**(흙 옮기는 거리, Earth Mover's distance)로 바꿉니다. 이 거리는 생성 분포가 자료 분포와 얼마나 다른지를 직접 재고, 직관적으로는 생성 분포를 자료 분포로 **바꾸는 데 필요한 최소의 노력**이라 비슷함의 척도로 더 의미가 있습니다.

:::key 와서스타인 거리
두 분포 $\mu_x,\nu_x$의 $p$차 와서스타인 거리:
$$W_p(\mu_x,\nu_x)=\Big(\inf_{\gamma\in\Pi(\mu_x,\nu_x)}\E_{(\mathbf x,\mathbf y)\sim\gamma}\lVert\mathbf x-\mathbf y\rVert^p\Big)^{1/p}$$
$\Pi(\mu_x,\nu_x)$: 주변분포가 각각 $\mu_x,\nu_x$인 결합분포(수송 계획) 전체. $\gamma(\mathbf x,\mathbf y)$는 $\mathbf x$에서 $\mathbf y$로 옮기는 질량이다. $\nu_x$가 $\mu_x$를 $\boldsymbol\theta$만큼 평행이동한 분포이면
$$W_1(\mu_x,\nu_x)=\lVert\boldsymbol\theta\rVert$$
이지만, 두 분포의 지지 집합이 겹치지 않으면 거리와 무관하게 $\mathrm{JS}(\mu_x\Vert\nu_x)=\ln2$이다. (슬라이드 12의 그림은 같은 거리를 $W_p(\mu^x,\nu^x)$로 위첨자를 써서 적었습니다.)
:::

:::fig m17Wass
:::

1차원에서 크기가 같은 두 표본 집합의 $W_1$은 두 집합을 각각 **정렬해 순서대로 짝지은** 거리의 평균입니다(교차하는 짝을 풀면 비용이 줄지 않으므로 정렬된 짝이 최적).

:::ex 예제 10 — JS는 그대로, W는 줄어든다
진짜 표본 $\{0,2,4\}$, 생성 표본 $\{1,1,7\}$. (1) 경험 분포 사이의 $W_1$과 JS 발산은? (2) 생성 표본이 $\{0.5,0.5,6.5\}$로 옮겨 가면?
---
(1) 정렬해 짝지으면 $(0,1),(2,1),(4,7)$이므로 $W_1=\tfrac13(1+1+3)=\tfrac53=1.667$. 두 표본 집합은 겹치는 점이 없으므로 $\mathrm{JS}=\ln2=0.693$.
(2) 짝 $(0,0.5),(2,0.5),(4,6.5)$에서 $W_1=\tfrac13(0.5+1.5+2.5)=1.5$로 줄었지만 JS는 여전히 $\ln2$입니다. JS만 보는 생성기는 이 이동이 나아진 것인지 알 수 없습니다.
:::

**비평가와 립시츠 조건.** 와서스타인 거리는 쌍대 형태(칸토로비치–루빈시테인 정리)로 쓸 수 있습니다.
$$W_1(p_{\text{Data}},p_G)=\sup_{\lVert f\rVert_L\le1}\Big\{\E_{\mathbf x\sim p_{\text{Data}}}[f(\mathbf x)]-\E_{\mathbf x\sim p_G}[f(\mathbf x)]\Big\}$$
$\lVert f\rVert_L\le1$은 $\lvert f(\mathbf x)-f(\mathbf y)\rvert\le\lVert\mathbf x-\mathbf y\rVert$ (1-립시츠)라는 뜻입니다. 그래서 WGAN은 확률을 내는 판별기 대신 **실숫값 비평가**(critic) $d(\mathbf x,\boldsymbol\phi)$로 $f$를 근사합니다. 비평가는 $\frac1{N_{\text{real}}}\sum d(\mathbf x_n)-\frac1{N_{\text{synth}}}\sum d(\mathbf g(\mathbf z_n))$를 키우고, 생성기는 자기 표본의 점수 $\frac1{N_{\text{synth}}}\sum d(\mathbf g(\mathbf z_n))$를 키웁니다. 남은 문제는 비평가의 기울기를 제한하는 방법입니다.
- 원래의 WGAN은 **가중치 자르기**(weight clipping): 갱신 때마다 모든 가중치를 $[-c,c]$로 자릅니다. 간단하지만 비평가의 표현력이 줄고, $c$에 따라 기울기가 터지거나 사라집니다.
- **WGAN-GP**(Gulrajani 외 2017)는 자르기 대신 비평가의 기울기 노름을 1 가까이 두는 **기울기 벌점**(gradient penalty)을 오차에 더합니다.

:::key WGAN-GP 오차 함수
슬라이드(교재)의 식(둘째 합의 괄호만 바로잡음, 아래 주의 참고):
$$\begin{aligned}E_{\text{WGAN-GP}}(\mathbf w,\boldsymbol\phi)=&-\frac1{N_{\text{real}}}\sum_{n\in\text{real}}\Big[\ln d(\mathbf x_n,\boldsymbol\phi)-\eta\big(\lVert\nabla_{\mathbf x_n}d(\mathbf x_n,\boldsymbol\phi)\rVert^2-1\big)^2\Big]\\&+\frac1{N_{\text{synth}}}\sum_{n\in\text{synth}}\ln d(\mathbf g(\mathbf z_n,\mathbf w),\boldsymbol\phi)\end{aligned}$$
$\eta>0$: 벌점의 세기. 비평가는 이것을 최소화하며 기울기 노름이 1에서 벗어나면 벌을 받고, 생성기는 최대화한다(합성 표본의 점수를 키운다). 원 논문의 형태는 로그 없이 실숫값 출력을 그대로 쓰고 벌점을 진짜·합성 표본 사이의 점에서 매긴다(비평가가 최소화):
$$\E_{\mathbf z\sim p(\mathbf z)}[d(\mathbf g(\mathbf z,\mathbf w),\boldsymbol\phi)]-\E_{\mathbf x\sim p_{\text{Data}}}[d(\mathbf x,\boldsymbol\phi)]+\eta\,\E_{\hat{\mathbf x}}\big[(\lVert\nabla_{\hat{\mathbf x}}d(\hat{\mathbf x},\boldsymbol\phi)\rVert-1)^2\big],$$
$$\hat{\mathbf x}=\epsilon\mathbf x+(1-\epsilon)\mathbf g(\mathbf z,\mathbf w),\qquad \epsilon\sim U(0,1).$$
:::

기울기 노름을 **1 근처로** 두는 이유는, 1-립시츠 함수는 기울기 노름이 어디서나 1 이하이고 $W_1$의 최적 비평가는 짝지어 옮겨지는 점들을 잇는 선 위에서 기울기 노름이 정확히 1이기 때문입니다. 이 조정으로 학습이 안정되고, 생성기가 받는 기울기가 강해지며, 기울기 소실과 모드 붕괴가 줄어듭니다.

:::warn 교재 식의 표기
슬라이드(교재) 식의 둘째 합은 $\ln d(\mathbf g(\mathbf z_n,\mathbf w,\boldsymbol\phi))$로 적혀 있는데, 생성기는 $\boldsymbol\phi$를 쓰지 않으므로 $\ln d(\mathbf g(\mathbf z_n,\mathbf w),\boldsymbol\phi)$로 읽습니다. 또 교재 식은 앞 절의 로그 형태에 벌점을 붙였고 노름을 제곱했지만, 원 논문은 로그 없는 비평가 점수와 제곱하지 않은 노름 $\lVert\nabla d\rVert$을 씁니다. 두 형태 모두 “기울기 노름을 1 근처로”라는 핵심은 같습니다.
:::

:::ex 예제 11 — 기울기 벌점 계산
일차 비평가 $d(\mathbf x)=\mathbf a^T\mathbf x+b$, $\mathbf a=(1.2,\ 0.9)$, $\eta=10$일 때 표본 하나의 벌점을 교재 형태와 원 논문 형태로 구하세요. 벌점이 0이 되는 $\mathbf a$의 예는?
---
$\nabla_{\mathbf x}d=\mathbf a$로 어디서나 같고 $\lVert\mathbf a\rVert^2=1.44+0.81=2.25$, $\lVert\mathbf a\rVert=1.5$.
교재 형태: $\eta(\lVert\mathbf a\rVert^2-1)^2=10(1.25)^2=15.625$. 원 논문 형태: $\eta(\lVert\mathbf a\rVert-1)^2=10(0.5)^2=2.5$.
두 형태 모두 $\lVert\mathbf a\rVert=1$이면 0입니다. 예: $\mathbf a=(0.6,\ 0.8)$.
:::

슬라이드의 흙더미와 트럭 그림은 강의자 연구실의 의료 영상 논문(Bae & Lee, IEEE TMI 2026)에서 가져온 것입니다. 의료 영상에서도 와서스타인 거리를 쓰는 GAN이 널리 쓰이며, 저선량 CT 영상의 잡음 제거에 WGAN을 쓴 연구(Yang 외, IEEE TMI 2018)가 대표적입니다.
` },
      { k: '17.2', label: '17.2', src: '슬라이드 15–16', title: '영상 GAN: 전치 합성곱 생성기와 BigGAN', body: R`
:::idea 쉽게 말하면
판별기는 이미 배운 영상 분류 CNN 그대로입니다. 새로운 것은 생성기로, 분류 CNN을 거꾸로 세운 모양입니다. 작은 잠재 벡터를 조그만 특징 맵으로 펼친 뒤, 층마다 해상도를 두 배로 키우고 채널을 절반으로 줄여 가며 영상으로 만듭니다.
:::

**판별기와 생성기.** 판별기는 영상을 진짜/가짜로 분류하는 표준 CNN입니다[[ch13|합성곱 신경망: 합성곱·패딩·보폭·풀링과 대표 구조.]]. 생성기는 **전치 합성곱**(transpose convolution)으로 저차원 잠재 벡터를 고해상도 영상으로 단계적으로 바꿉니다[[ch14:10.5b|전치 합성곱: 합성곱 행렬의 전치이며, 패딩이 없으면 출력 한 변이 $(J-1)S+M$입니다.]]. 슬라이드 15의 구조(Radford 외 2015, DCGAN)는 다음과 같습니다.
- $\mathbf z\in\mathbb R^{100}$ → 선형층으로 투영해 $4\times4\times1024$로 모양 바꾸기(project and reshape)
- 전치 합성곱 1–4: $8\times8\times512$ → $16\times16\times256$ → $32\times32\times128$ → $64\times64\times3$ (컬러 영상)

:::fig m17Dcgan
:::

슬라이드 오른쪽의 그림은 $3\times3$ 필터, 출력 보폭 2의 전치 합성곱이 $2\times2$ 입력을 $5\times5$로 키우는 모습입니다: $(2-1)\cdot2+3=5$. 입력 한 칸이 자기 값을 곱한 $3\times3$ 무늬를 출력에 찍고, 입력이 한 칸 갈 때 출력에서는 두 칸 가므로 무늬들이 가운데 행과 열에서 겹칩니다.

:::fig tconv2d
:::

해상도를 정확히 두 배로 맞추려면 출력 양 끝을 잘라 내는 패딩을 함께 씁니다.

:::key 패딩이 있는 전치 합성곱의 출력 크기
한 변 $J$인 입력, $M\times M$ 필터, 출력 쪽 보폭 $S$, 출력 양 끝에서 잘라 내는 패딩 $P$이면
$$\text{출력 한 변}=(J-1)S+M-2P.$$
$M=S+2P$이면 출력 한 변이 정확히 $SJ$이다. 예: $M=4,\ S=2,\ P=1$이면 $4\to8\to16\to32\to64$.
:::

전치 합성곱층의 가중치는 같은 크기의 합성곱층과 같이 $M^2C_{\text{IN}}C_{\text{OUT}}$개입니다[[ch13:10.2d|다채널 합성곱층의 모수 $(M^2C_{\text{IN}}+1)C_{\text{OUT}}$.]].

:::ex 예제 12 — DCGAN형 생성기의 크기
슬라이드 15의 생성기에서 전치 합성곱이 모두 $4\times4$ 필터, 보폭 2, 패딩 1이라 하고 가중치 수를 층별로 세세요(편향·배치 정규화 제외). 출력 영상의 수는 몇 개인가?
---
- 투영: $100\times(4\cdot4\cdot1024)=100\times16{,}384=1{,}638{,}400$
- 전치 합성곱 1: $16\cdot1024\cdot512=8{,}388{,}608$
- 전치 합성곱 2: $16\cdot512\cdot256=2{,}097{,}152$
- 전치 합성곱 3: $16\cdot256\cdot128=524{,}288$
- 전치 합성곱 4: $16\cdot128\cdot3=6{,}144$

합계 $12{,}654{,}592$개(약 1270만). 모수의 대부분이 채널이 많은 앞쪽 두 층에 있습니다. 출력은 $64\cdot64\cdot3=12{,}288$개의 수로, 100차원 잠재 벡터가 약 123배 큰 공간으로 펼쳐집니다.
:::

DCGAN 논문은 안정적인 학습을 위해 풀링 대신 보폭이 있는 (전치) 합성곱, 배치 정규화, 생성기의 ReLU(출력층은 tanh)와 판별기의 LeakyReLU를 권했습니다.

**BigGAN(Brock 외 2018).** 7천만 개가 넘는 모수로 고해상도의 클래스 조건부 영상을 만드는 큰 GAN입니다(슬라이드 16).
- 잠재 벡터 $\mathbf z$를 여러 조각으로 **나누고**(split), 첫 조각은 선형층을 거쳐 작은 특징 맵이 됩니다. 나머지 조각은 각각 클래스 정보 $\mathbf c$와 **이어 붙여**(concat) 해상도가 다른 잔차 블록에 하나씩 들어갑니다.
- 블록 사이에 **비국소**(non-local) 블록, 곧 공간 위치들 사이의 셀프 어텐션을 넣어 멀리 떨어진 부분끼리 일관되게 만듭니다[[ch15:12.1b|셀프 어텐션: 쿼리·키·값.]].
- **잔차 블록**: 주 경로는 배치 정규화 → ReLU → 업샘플 → 합성곱 → 배치 정규화 → ReLU → 합성곱, 지름길은 업샘플 → 합성곱이고 둘을 더합니다[[ch12:9.5|잔차 연결.]]. 두 배치 정규화의 척도와 이동은 조건 입력의 **선형층**이 정합니다.

:::def 조건부 배치 정규화
채널 $i$의 활성 $h_i$를 배치 통계 $\mu_i,\sigma_i^2$로 정규화한 뒤, 척도와 이동을 고정된 모수가 아니라 조건 입력 $\mathbf e=[\mathbf z_k;\ \mathbf c]$의 일차함수로 둔다:
$$\operatorname{CBN}(h_i)=\gamma_i(\mathbf e)\,\frac{h_i-\mu_i}{\sqrt{\sigma_i^2+\epsilon}}+\beta_i(\mathbf e).$$
$\mathbf z_k$: 이 블록에 배정된 잠재 벡터 조각. 보통의 배치 정규화[[ch09:7.4b|배치 정규화: 미니배치 통계로 정규화한 뒤 학습하는 척도 $\gamma$와 이동 $\beta$.]]와 같되, 클래스와 잠재 조각이 층마다 특징의 크기와 위치를 조절한다.
:::

:::fig m17BigGAN
:::

:::warn 판별기와 생성기의 균형
생성기만 크게 만든다고 좋아지지 않습니다. 판별기가 너무 약하면 생성기에 쓸모 있는 신호가 없고, 너무 강하면 17.1e절의 기울기 소실이 생깁니다. 큰 GAN은 보통 판별기와 생성기의 구조를 대칭에 가깝게 맞추고 정규화 기법을 함께 씁니다.
:::
` },
      { k: '17.2b', label: '17.2.1', src: '슬라이드 17–19', title: 'CycleGAN과 순환 일관성', body: R`
:::idea 쉽게 말하면
번역기를 점검하는 고전적인 방법은 한국어 → 영어 → 한국어로 되번역해 원문이 돌아오는지 보는 것입니다. 짝지은 번역문이 없어도 이 검사는 할 수 있습니다. CycleGAN은 사진 → 그림 → 사진으로 돌아왔을 때 원래 사진이 복원되는지를 오차로 둡니다.
:::

**두 영역 사이의 사상.** CycleGAN(Zhu 외 2017)은 두 영상 영역 사이의 변환을 **양방향**으로 배웁니다. 슬라이드의 예는 $X$: 사진, $Y$: 모네풍 그림이고, 목표는 $X\to Y$와 $Y\to X$입니다. 결정적으로 학습 자료가 **짝지어져 있지 않습니다**. 같은 장면의 사진과 그림 쌍이 없어도, 사진 모음과 그림 모음만 있으면 됩니다.
- 생성기 두 개: $\mathbf g_Y$는 사진을 합성 그림으로, $\mathbf g_X$는 그림을 합성 사진으로 바꿉니다.
- 판별기 두 개: $d_Y$는 진짜 그림과 생성된 그림을, $d_X$는 진짜 사진과 생성된 사진을 가립니다.

**GAN 오차만으로는 부족하다.** 적대적 오차는 생성된 영상이 목표 영역의 진짜처럼 **보이게** 할 뿐, 원래 입력의 **내용을 보존**하게 하지는 않습니다. $\mathbf g_Y$가 모든 사진을 똑같은 그럴듯한 그림 하나로 바꿔도 $d_Y$는 속을 수 있습니다. 적대적 오차는 출력들의 분포만 제약하고, 어떤 입력이 어떤 출력과 짝지어지는지는 정하지 않기 때문입니다.

**순환 일관성.** 그래서 정보를 보존하도록 **순환 일관성 오차**(cycle consistency loss)를 더합니다.
$$\mathbf x\to\mathbf g_Y(\mathbf x)\to\mathbf g_X(\mathbf g_Y(\mathbf x))\approx\mathbf x,\qquad \mathbf y\to\mathbf g_X(\mathbf y)\to\mathbf g_Y(\mathbf g_X(\mathbf y))\approx\mathbf y$$
원래 영상과 되돌린 영상의 L1 거리를 씁니다. 순환 일관성은 두 생성기가 근사적으로 서로의 **역함수**가 되도록 이끕니다.

:::fig m17Cycle
:::

:::key CycleGAN 목적 함수
$$E_{\text{GAN}}(\mathbf w_X,\boldsymbol\phi_X)+E_{\text{GAN}}(\mathbf w_Y,\boldsymbol\phi_Y)+\eta E_{\text{cyc}}(\mathbf w_X,\mathbf w_Y)$$
$$E_{\text{cyc}}(\mathbf w_X,\mathbf w_Y)=\frac1{N_X}\sum_{n\in X}\lVert\mathbf g_X(\mathbf g_Y(\mathbf x_n))-\mathbf x_n\rVert_1+\frac1{N_Y}\sum_{n\in Y}\lVert\mathbf g_Y(\mathbf g_X(\mathbf y_n))-\mathbf y_n\rVert_1$$
$\lVert\mathbf v\rVert_1=\sum_i\lvert v_i\rvert$. $E_{\text{GAN}}(\mathbf w_Y,\boldsymbol\phi_Y)$는 $d_Y$가 진짜 그림 $\mathbf y_n$과 $\mathbf g_Y(\mathbf x_n)$을 가리는 오차이고, $E_{\text{GAN}}(\mathbf w_X,\boldsymbol\phi_X)$도 같은 식이다. $\eta$: 두 목적의 균형.
:::

두 질문을 합친 것입니다. **적대적 오차**: 변환한 영상이 목표 영역의 진짜처럼 보이는가? **순환 일관성 오차**: 변환한 영상이 원본을 복원할 만큼 정보를 간직하는가? 부호에 주의하세요. 판별기 두 개는 GAN 항을 최소화하지만, 생성기 두 개는 GAN 항을 키우면서 순환 항은 줄여야 하므로 실제로는 $-E_{\text{GAN}}(\mathbf w_X,\boldsymbol\phi_X)-E_{\text{GAN}}(\mathbf w_Y,\boldsymbol\phi_Y)+\eta E_{\text{cyc}}$를 최소화합니다(17.1f절의 비포화 형태로 바꿔 쓰기도 합니다). 원 논문은 GAN 항에 LSGAN의 제곱 오차를, $\eta=10$을 썼습니다.

:::fig m17CycleNet
:::

:::ex 예제 13 — 순환 일관성 오차
화소 4개짜리 사진 $\mathbf x=(0.2,0.8,0.5,0.1)$이 왕복해 $(0.25,0.7,0.5,0.2)$로, 그림 $\mathbf y=(0.9,0.3,0.4,0.6)$이 왕복해 $(0.8,0.3,0.6,0.6)$으로 돌아왔다. 각 영역에 표본이 하나씩일 때 $E_{\text{cyc}}$와 $\eta=10$일 때의 $\eta E_{\text{cyc}}$를 구하세요. 사진 쪽 오차를 제곱 L2로 재면?
---
사진: $0.05+0.1+0+0.1=0.25$. 그림: $0.1+0+0.2+0=0.3$. $E_{\text{cyc}}=0.55$, $\eta E_{\text{cyc}}=5.5$.
제곱 L2: $0.0025+0.01+0+0.01=0.0225$. 작은 차이를 제곱하면 훨씬 작아져 거의 벌하지 않으므로, L1이 작은 오차에도 꾸준히(선형으로) 벌을 주어 흐릿한 복원을 덜 허용하고 이상치에도 덜 민감합니다.
:::

**의료 영상: 짝 없는 MR→CT 변환.** 같은 환자를 MR과 CT로 모두 찍고 두 영상을 정확히 정합한 짝 자료는 얻기 어렵지만, 서로 다른 환자의 MR 모음과 CT 모음은 쉽게 모입니다. $X$를 MR, $Y$를 CT로 두면 CycleGAN으로 MR에서 합성 CT를 만들 수 있고(Wolterink 외 2017, 짝 없는 뇌 MR·CT), 이는 CT가 없는 PET/MR 장비에서 감쇠 보정용 감쇠계수 지도를 만들거나 MR만으로 방사선 치료를 계획하는 데 필요한 정보입니다.

:::warn 순환 일관성은 해부학적 정확성을 보장하지 않는다
CycleGAN은 출력이 목표 영역의 **분포**에 맞고 되돌릴 수 있기만 하면 됩니다. 목표 영역의 훈련 영상에 종양이 드물면 변환 과정에서 종양을 지우거나 없는 구조를 그려 넣을 수 있다는 보고가 있고(Cohen 외 2018), 생성기가 눈에 보이지 않는 미세한 신호에 원본 정보를 숨겨 순환 오차만 줄일 수도 있습니다. 임상에 쓰려면 짝지은 검증 자료로 정량 오차(예: CT 값, PET 정량값)를 따로 확인해야 합니다.
:::
` },
      { k: '17.2c', label: '17.2', src: '슬라이드 20–21', title: 'GAN의 표현 학습과 잠재 공간', body: R`
:::idea 쉽게 말하면
생성기는 레이블 없이 “어떤 $\mathbf z$가 어떤 영상이 되는가”를 배우는데, 학습이 잘 되면 이 대응이 질서 정연해집니다. 가까운 $\mathbf z$는 비슷한 영상이 되고, 특정 방향으로 움직이면 “안경을 씌운다”, “고개를 돌린다” 같은 한 가지 속성만 바뀝니다. 잠재 공간이 영상의 의미를 좌표로 정리한 지도가 되는 셈입니다.
:::

**레이블 없이 배운 표현.** GAN은 강력한 생성 모델일 뿐 아니라, 레이블 없이(비지도 학습) 자료의 통계적·의미적 구조를 담은 **내부 표현**을 배웁니다[[ch07:6.3b|표현 학습: 좋은 내부 표현을 배우는 것이 딥러닝의 핵심입니다.]]. 학습된 잠재 공간은 아무렇게나 놓인 무작위 벡터의 공간이 아니라 **의미에 따라 정리된** 공간이 됩니다.
- 잠재 공간에서 매끄럽게 움직이면 생성 영상도 매끄럽게 바뀝니다. 슬라이드 20은 침실 영상(Radford 외 2015)의 두 잠재 벡터 사이를 잇는 행들로, 창문이 서서히 생기고 조명이 램프에서 창으로 바뀝니다. 가까운 잠재 벡터가 시각적·의미적으로 비슷한 출력에 대응한다는 뜻이고, 훈련 영상을 외우기만 한 모델이라면 중간에 갑자기 다른 영상으로 건너뛰었을 것입니다.

**분리된 표현.** 잠재 공간의 특정 **방향**이 얼굴 방향, 조명, 미소, 성별과 관련된 외형, 안경 유무 같은 의미 있는 속성이나 변환에 대응하기도 합니다. 이렇게 의미 있고 비교적 서로 독립인 잠재 요인을 **분리된 표현**(disentangled representation)이라 하며, 특정 방향으로 움직여 영상의 의미적 성질 하나를 조절할 수 있습니다. 그래서 GAN의 잠재 공간은 무작위 생성을 넘어 **조절 가능한 영상 합성**을 지원합니다.

:::key 잠재 공간 보간과 벡터 산술
$$\mathbf z(t)=(1-t)\mathbf z_a+t\,\mathbf z_b\quad(0\le t\le1),\qquad \mathbf z_{\text{new}}=\bar{\mathbf z}_A-\bar{\mathbf z}_B+\bar{\mathbf z}_C$$
$\bar{\mathbf z}$: 같은 속성을 가진 몇 개 표본의 잠재 벡터 평균. $\mathbf z\sim\N(\mathbf 0,\mathbf I_D)$이면 $\E\lVert\mathbf z\rVert^2=D$인데, 독립인 두 벡터의 중점은 $\E\lVert\tfrac12(\mathbf z_a+\mathbf z_b)\rVert^2=D/2$이다. 직선 보간의 가운데는 노름이 약 $1/\sqrt2$배로 줄어, 학습 때 거의 뽑히지 않은 영역을 지난다.
:::

**벡터 산술(슬라이드 21).** “안경 쓴 남자” 세 명의 잠재 벡터 평균에서 “안경 없는 남자”의 평균을 빼고 “안경 없는 여자”의 평균을 더해 생성하면 “안경 쓴 여자”가 나옵니다. 평균을 내는 이유는 한 표본에 섞인 개별 특징(머리 모양, 배경)을 줄이고 공통 속성만 남기기 위해서입니다. 같은 산술을 **화소 공간**에서 하면 세 영상이 반투명하게 겹친 유령 같은 영상이 될 뿐입니다. 화소는 의미에 따라 정리된 좌표가 아니기 때문입니다.

:::fig m17Latent
:::

:::ex 예제 14 — 직선 보간의 가운데
$D=100$차원 잠재 공간에서 $\mathbf z_a,\mathbf z_b\sim\N(\mathbf 0,\mathbf I)$가 독립일 때, 표본의 전형적인 노름과 중점 $\tfrac12(\mathbf z_a+\mathbf z_b)$의 전형적인 노름을 비교하세요. ($\lVert\mathbf z\rVert^2$의 분산은 $2D$)
---
$\E\lVert\mathbf z\rVert^2=100$, 표준편차 $\sqrt{200}=14.1$이므로 $\lVert\mathbf z\rVert$는 대개 $\sqrt{100\pm14.1}$, 곧 $9.27$–$10.68$ 사이로 거의 $10$입니다. 중점은 $\N(\mathbf 0,\tfrac12\mathbf I)$를 따라 $\E\lVert\cdot\rVert^2=50$, 노름은 약 $7.07$. 학습 때 생성기가 본 적이 거의 없는 껍질 안쪽입니다. 그래서 노름을 유지하는 **구면 보간**(slerp) $\mathbf z(t)=\frac{\sin((1-t)\Omega)}{\sin\Omega}\mathbf z_a+\frac{\sin(t\Omega)}{\sin\Omega}\mathbf z_b$ ($\cos\Omega=\mathbf z_a^T\mathbf z_b/\lVert\mathbf z_a\rVert\lVert\mathbf z_b\rVert$)를 쓰기도 합니다.
:::

:::warn 분리된 표현은 저절로 보장되지 않는다
GAN의 목적 함수는 생성 분포가 자료 분포와 같기만 요구하고, 잠재 방향이 사람이 이해하는 속성 하나씩에 대응하라고 요구하지 않습니다. 속성 방향은 학습 후에 찾아내는 것이고, 한 방향이 여러 속성을 함께 바꾸는 일(예: 안경과 나이가 같이 변함)이 흔합니다. 이를 줄이려는 변형(InfoGAN, StyleGAN 등)이 따로 연구되었습니다.
:::
` },
    ],
    problems: [
      { sec: '17.1', type: 'mc', lv: 1, q: R`GAN의 학습이 끝난 뒤 새 영상을 만드는 방법은?`,
        choices: [R`판별기에 무작위 영상을 넣어 진짜로 판정될 때까지 고친다`, R`잠재 분포에서 $\mathbf z$를 뽑아 생성기 $\mathbf g(\mathbf z,\mathbf w)$에 한 번 통과시킨다`, R`훈련 영상을 생성기에 넣어 조금 바꾼다`, R`생성 분포 $p_G(\mathbf x)$의 식을 계산해 표본을 뽑는다`], ans: 1,
        sol: R`학습이 끝나면 판별기는 버리고 생성기만 씁니다. $\mathbf z\sim p(\mathbf z)$를 뽑아 한 번 통과시키면 새 표본입니다. GAN은 $p_G$의 식을 갖지 않는 암묵적 모델입니다.` },
      { sec: '17.1b', type: 'num', lv: 1, q: R`진짜 표본 두 개에 대한 판별기 출력이 $0.7,\ 0.9$, 합성 표본 두 개에 대한 출력이 $0.3,\ 0.6$일 때 $E_{\text{GAN}}$은? (소수 셋째 자리)`, ans: '0.8675', ansTex: R`\approx0.868`,
        sol: R`$E_{\text{GAN}}=-\tfrac12(\ln0.7+\ln0.9)-\tfrac12(\ln0.7+\ln0.4)=\tfrac12(0.357+0.105)+\tfrac12(0.357+0.916)=0.231+0.637=0.868$. 합성 표본의 항은 $\ln(1-d)$이므로 $1-0.3=0.7$, $1-0.6=0.4$를 씁니다.` },
      { sec: '17.1b', type: 'mc', lv: 2, q: R`GAN의 교대 갱신에 대한 설명으로 옳은 것은?`,
        choices: [R`판별기와 생성기 모두 $E_{\text{GAN}}$을 경사 하강으로 줄인다`, R`판별기는 $\Delta\boldsymbol\phi=-\lambda\nabla_{\boldsymbol\phi}E_n(\mathbf w,\boldsymbol\phi)$로 오차를 줄이고, 생성기는 $\Delta\mathbf w=\lambda\nabla_{\mathbf w}E_n(\mathbf w,\boldsymbol\phi)$로 같은 오차를 키운다`, R`생성기를 갱신할 때 판별기의 모수도 같은 기울기로 함께 바꾼다`, R`생성기의 기울기는 진짜 표본에 대한 항에서 나온다`], ans: 1,
        sol: R`판별기는 경사 하강, 생성기는 경사 상승입니다. 생성기 갱신 때 기울기는 판별기를 거쳐 역전파되지만 판별기 모수는 고정합니다. $\mathbf w$는 합성 표본 항에만 들어 있어 진짜 표본 항의 기울기는 0입니다.` },
      { sec: '17.1c', type: 'num', lv: 1, q: R`어떤 점 $\mathbf x$에서 $p_{\text{Data}}(\mathbf x)=0.3$, $p_G(\mathbf x)=0.1$이다. 최적 판별기의 출력 $d^\star(\mathbf x)$는?`, ans: '0.75', ansTex: R`\tfrac{0.3}{0.3+0.1}=0.75`,
        sol: R`$d^\star=\dfrac{p_{\text{Data}}}{p_{\text{Data}}+p_G}=\dfrac{0.3}{0.4}=0.75$. 그 근처에 떨어지는 표본 4개 중 3개가 진짜라는 뜻입니다.` },
      { sec: '17.1c', type: 'num', lv: 2, q: R`두 칸 위의 분포 $p_{\text{Data}}=(\tfrac12,\tfrac12)$, $p_G=(1,0)$의 젠슨–섀넌 발산 $\mathrm{JS}(p_{\text{Data}}\Vert p_G)$는? (자연로그, 소수 넷째 자리)`, ans: '0.75*ln(4/3)', ansTex: R`\tfrac34\ln\tfrac43\approx0.2158`,
        sol: R`$m=(\tfrac34,\tfrac14)$. $\mathrm{KL}(p_{\text{Data}}\Vert m)=\tfrac12\ln\frac{1/2}{3/4}+\tfrac12\ln\frac{1/2}{1/4}=\tfrac12\ln\tfrac23+\tfrac12\ln2=\tfrac12\ln\tfrac43$. $\mathrm{KL}(p_G\Vert m)=1\cdot\ln\frac1{3/4}=\ln\tfrac43$. $\mathrm{JS}=\tfrac12\big(\tfrac12\ln\tfrac43+\ln\tfrac43\big)=\tfrac34\ln\tfrac43=0.2158$.` },
      { sec: '17.1c', type: 'num', lv: 2, q: R`$p_{\text{Data}}=\N(0,1)$, $p_G=\N(2,1)$일 때 최적 판별기의 값 $d^\star(0.5)$는? (소수 셋째 자리)`, ans: '1/(1+e^(-1))', ansTex: R`\sigma(1)\approx0.731`,
        sol: R`$a^\star=\ln p_{\text{Data}}-\ln p_G=-\tfrac12x^2+\tfrac12(x-2)^2=2-2x$. $x=0.5$에서 $a^\star=1$, $d^\star=\sigma(1)=\frac1{1+e^{-1}}=0.731$.` },
      { sec: '17.1c', type: 'open', lv: 3, proof: true, q: R`판별기가 임의의 함수를 표현할 수 있다고 하자. (1) 생성기를 고정했을 때 $E(p_G,d)=-\E_{p_{\text{Data}}}[\ln d]-\E_{p_G}[\ln(1-d)]$를 최소화하는 $d^\star$를 구하고, (2) $E(p_G,d^\star)=\ln4-2\,\mathrm{JS}(p_{\text{Data}}\Vert p_G)$임을 보인 뒤, (3) 생성기가 이를 최대화할 때의 최댓값과 그때의 $p_G$, $d^\star$를 구하세요.`,
        sol: R`
(1) 적분을 점마다 최소화합니다. 점 $\mathbf x$에서 $a=p_{\text{Data}}(\mathbf x)$, $b=p_G(\mathbf x)$라 하면 $f(y)=-a\ln y-b\ln(1-y)$, $f'(y)=-\frac ay+\frac b{1-y}=0$에서 $y=\frac a{a+b}$. $f''(y)=\frac a{y^2}+\frac b{(1-y)^2}>0$이라 최솟점입니다. 따라서 $d^\star=\frac{p_{\text{Data}}}{p_{\text{Data}}+p_G}$.
(2) $m=\tfrac12(p_{\text{Data}}+p_G)$로 두면 $d^\star=\frac{p_{\text{Data}}}{2m}$, $1-d^\star=\frac{p_G}{2m}$.
$$E(p_G,d^\star)=-\E_{p_{\text{Data}}}\Big[\ln\frac{p_{\text{Data}}}{m}\Big]+\ln2-\E_{p_G}\Big[\ln\frac{p_G}{m}\Big]+\ln2=\ln4-\mathrm{KL}(p_{\text{Data}}\Vert m)-\mathrm{KL}(p_G\Vert m)=\ln4-2\,\mathrm{JS}.$$
(3) $\mathrm{JS}\ge0$이고 두 KL이 모두 0일 때, 곧 $p_{\text{Data}}=m=p_G$일 때만 0입니다. 최댓값 $E=\ln4$, 그때 $p_G=p_{\text{Data}}$, $d^\star=\tfrac12$ (판별기가 어디서나 반반).`,
        rubric: R`점마다 최소화와 $d^\star$ 유도·이계도함수 확인(3점), $m$을 써서 두 KL과 $-\ln4$로 정리(4점), JS의 비음성과 등호 조건으로 최댓값 $\ln4$, $p_G=p_{\text{Data}}$, $d^\star=1/2$(3점).` },
      { sec: '17.1d', type: 'num', lv: 2, q: R`$\mathbf z\in\mathbb R^{100}$에 5개 클래스의 원-핫 $\mathbf c$를 이어 붙여 $4\times4\times1024$ 특징 맵으로 투영하는 cGAN 생성기 첫 선형층의 가중치 수(편향 제외)는?`, ans: '1720320', ansTex: R`105\times16{,}384=1{,}720{,}320`,
        sol: R`입력 $100+5=105$차원, 출력 $4\cdot4\cdot1024=16{,}384$차원이므로 $105\times16{,}384=1{,}720{,}320$. 조건을 넣느라 늘어난 것은 $5\times16{,}384=81{,}920$개뿐입니다.` },
      { sec: '17.1d', type: 'mc', lv: 2, q: R`조건부 GAN에서 생성기에만 $\mathbf c$를 주고 판별기에는 주지 않으면 어떤 일이 생기는가?`,
        choices: [R`생성기가 조건을 무시해도 판별기가 벌할 수 없어, 주문한 클래스와 다른 영상이 나올 수 있다`, R`학습이 수학적으로 불가능해진다`, R`생성기는 조건을 반드시 정확히 따른다`, R`모드 붕괴가 반드시 사라진다`], ans: 0,
        sol: R`판별기가 $(\mathbf x,\mathbf c)$ 쌍을 보지 않으면 “그럴듯한가”만 판정하므로, 조건과 영상의 짝은 학습 신호를 받지 못합니다. 그래서 cGAN은 두 망 모두에 $\mathbf c$를 줍니다.` },
      { sec: '17.1e', type: 'mc', lv: 2, q: R`모드 붕괴에 대한 설명으로 옳은 것은?`,
        choices: [R`생성기가 자료 분포의 일부 모드만 만들어 다양성을 잃는 현상으로, 고정된 판별기에 대한 생성기의 최선 응답이 $d$가 가장 큰 점에 확률을 몰아주는 것과 관련된다`, R`판별기가 모든 입력에 $0.5$를 주는 평형 상태이다`, R`생성기의 가중치가 모두 0이 되는 현상이다`, R`학습률이 너무 작아서만 생기는 현상이다`], ans: 0,
        sol: R`판별기를 고정하면 $-\E_{p_G}[\ln(1-d)]$는 $p_G$가 $\argmax d$에 몰릴 때 최대입니다. 그래서 생성기는 판별기가 약한 한 모드로 몰리기 쉽고, 판별기가 그 모드를 막으면 다른 모드로 옮겨 가기를 반복할 수 있습니다. 판별기가 어디서나 $0.5$인 것은 붕괴가 아니라 이상적인 평형입니다.` },
      { sec: '17.1e', type: 'num', lv: 2, q: R`$p_{\text{Data}}=\N(-1,\ 0.04)$, $p_G=\N(1,\ 0.04)$ (분산 $0.04$)에 인스턴스 잡음 $\N(0,\ 0.96)$을 두 표본 모두에 더했다. 평활화된 최적 판별기의 로짓을 $\tilde a(x)=kx$로 쓸 때 $k$는? (잡음이 없으면 $k=-50$)`, ans: '-2', ansTex: R`k=-2`,
        sol: R`잡음을 더하면 두 분포의 분산이 $0.04+0.96=1$이 됩니다. $a=\frac{(\mu_D-\mu_G)(2x-\mu_D-\mu_G)}{2\sigma^2}=\frac{(-2)(2x)}{2}=-2x$. 잡음이 없으면 $\frac{(-2)(2x)}{0.08}=-50x$로 25배 가팔라 표본 근처의 기울기가 사실상 0입니다.` },
      { sec: '17.1f', type: 'num', lv: 2, q: R`판별기가 생성 표본을 $d=0.05$로 판정한다. 비포화 목적 $\ln d$의 로짓 기울기는 원래 목적 $-\ln(1-d)$의 로짓 기울기의 몇 배인가?`, ans: '19', ansTex: R`\tfrac{1-d}d=19`,
        sol: R`$d=\sigma(a)$이면 $\frac{\partial}{\partial a}[-\ln(1-\sigma(a))]=d=0.05$, $\frac{\partial}{\partial a}\ln\sigma(a)=1-d=0.95$. 비는 $0.95/0.05=19$배. 둘 다 양수라 방향은 같습니다.` },
      { sec: '17.1f', type: 'mc', lv: 2, q: R`비포화 생성기 손실에 대한 설명으로 옳은 것은?`,
        choices: [R`생성기가 $\ln d(\mathbf g(\mathbf z))$를 최대화하며, $d\approx0$ 근처에서 로짓 기울기가 $1-d\approx1$이라 학습 초기에 강한 신호를 준다`, R`판별기의 오차 함수를 바꾸는 방법이다`, R`학습 초기에 원래 손실보다 기울기가 작다`, R`평형점이 $p_G\ne p_{\text{Data}}$로 바뀐다`], ans: 0,
        sol: R`바뀌는 것은 생성기의 목적뿐입니다. 원래 목적의 로짓 기울기는 $d$라 $d\approx0$에서 포화하고, 수정 목적은 $1-d$라 포화하지 않습니다. 평형($p_G=p_{\text{Data}}$, $d=\tfrac12$)은 같습니다.` },
      { sec: '17.1g', type: 'num', lv: 2, q: R`1차원에서 진짜 표본 $\{0,1,5\}$와 생성 표본 $\{3,2,3\}$의 경험 분포 사이의 와서스타인 거리 $W_1$은?`, ans: '2', ansTex: R`W_1=2`,
        sol: R`정렬해 순서대로 짝지으면 $(0,2),(1,3),(5,3)$이므로 $W_1=\tfrac13(2+2+2)=2$. 두 집합은 겹치는 점이 없으므로 JS 발산은 $\ln2$로, 거리 정보를 주지 못합니다.` },
      { sec: '17.1g', type: 'open', lv: 3, proof: true, q: R`(1) 점질량 $\delta_0$과 $\delta_\theta$ 사이의 JS 발산을 $\theta$의 함수로 구하고, (2) 1차원 분포 $\mu_x$와 그것을 $\theta$만큼 평행이동한 분포 $\nu_x$ 사이의 $W_1(\mu_x,\nu_x)=\lvert\theta\rvert$를 증명하세요. (3) 이 결과로 WGAN이 원래 GAN보다 생성기에 쓸모 있는 기울기를 주는 이유를 설명하세요.`,
        sol: R`
(1) $\theta\ne0$이면 두 질량이 겹치지 않아 $m=\tfrac12(\delta_0+\delta_\theta)$이고 $\mathrm{KL}(\delta_0\Vert m)=\ln\frac1{1/2}=\ln2$, 대칭으로 같으므로 $\mathrm{JS}=\ln2$. $\theta=0$이면 0. 곧 $\theta=0$에서만 불연속으로 떨어지고 그 밖에서는 상수라 $\theta$에 대한 기울기가 0입니다.
(2) 위: $X\sim\mu_x$로 두고 $Y=X+\theta$인 결합 분포를 쓰면 $\E\lvert X-Y\rvert=\lvert\theta\rvert$이므로 $W_1\le\lvert\theta\rvert$. 아래: 주변분포가 $\mu_x,\nu_x$인 어떤 결합 분포든 $\E\lvert X-Y\rvert\ge\lvert\E[X-Y]\rvert=\lvert\E_{\mu_x}X-\E_{\nu_x}Y\rvert=\lvert\theta\rvert$ (옌센 부등식, 절댓값은 볼록). 따라서 $W_1=\lvert\theta\rvert$.
(3) 생성 분포가 자료와 멀리 떨어져 있을 때 JS는 $\ln2$로 일정해 원래 GAN의 목적은 평평하지만, $W_1$은 거리에 비례해 줄어들므로 기울기 $\operatorname{sign}\theta$가 어디서나 생성기를 자료 쪽으로 밉니다. 실제로는 1-립시츠 비평가로 $W_1$을 근사하고, 가중치 자르기나 기울기 벌점으로 립시츠 조건을 지킵니다.`,
        rubric: R`JS가 $\theta\ne0$에서 $\ln2$로 일정함(3점), 평행이동 결합으로 상한과 옌센으로 하한을 보여 $W_1=\lvert\theta\rvert$(4점), 기울기 관점의 비교와 비평가·립시츠 조건 언급(3점).` },
      { sec: '17.2', type: 'num', lv: 2, q: R`DCGAN형 생성기에서 $16\times16\times512$를 $32\times32\times256$으로 바꾸는 전치 합성곱(필터 $4\times4$, 보폭 2, 패딩 1)의 가중치 수(편향 제외)는?`, ans: '2097152', ansTex: R`4\cdot4\cdot512\cdot256=2{,}097{,}152`,
        sol: R`가중치는 $M^2C_{\text{IN}}C_{\text{OUT}}=16\cdot512\cdot256=2{,}097{,}152$개. 출력 크기는 $(16-1)\cdot2+4-2=32$로 맞습니다. 모수 수는 공간 크기와 무관하고 필터 크기와 채널 수로만 정해집니다.` },
      { sec: '17.2b', type: 'num', lv: 2, q: R`CycleGAN에서 사진 $\mathbf x=(1,\ 0,\ 0.5)$가 왕복해 $(0.9,\ 0.2,\ 0.5)$로, 그림 $\mathbf y=(0.3,\ 0.3)$이 왕복해 $(0.5,\ 0.2)$로 돌아왔다. 각 영역의 표본이 하나씩이고 $\eta=10$일 때 $\eta E_{\text{cyc}}$는?`, ans: '6', ansTex: R`10\times(0.3+0.3)=6`,
        sol: R`사진 쪽 L1: $0.1+0.2+0=0.3$. 그림 쪽 L1: $0.2+0.1=0.3$. $E_{\text{cyc}}=0.3+0.3=0.6$, $\eta E_{\text{cyc}}=6$.` },
      { sec: '17.2b', type: 'open', lv: 3, q: R`짝지은 자료 없이 뇌 MR 영상 모음과 CT 영상 모음만으로 MR→CT 변환기를 만들려 한다. (1) CycleGAN의 생성기·판별기 구성과 전체 목적 함수를 쓰고, (2) 적대적 오차만으로는 왜 부족한지, (3) 순환 일관성 오차가 무엇을 보장하고 무엇을 보장하지 못하는지 임상 관점에서 설명하세요.`,
        sol: R`
(1) $X$=MR, $Y$=CT. 생성기 $\mathbf g_Y:X\to Y$(MR→합성 CT), $\mathbf g_X:Y\to X$(CT→합성 MR), 판별기 $d_Y$(진짜 CT 대 합성 CT), $d_X$(진짜 MR 대 합성 MR). 목적은 $E_{\text{GAN}}(\mathbf w_X,\boldsymbol\phi_X)+E_{\text{GAN}}(\mathbf w_Y,\boldsymbol\phi_Y)+\eta E_{\text{cyc}}$, $E_{\text{cyc}}=\frac1{N_X}\sum\lVert\mathbf g_X(\mathbf g_Y(\mathbf x_n))-\mathbf x_n\rVert_1+\frac1{N_Y}\sum\lVert\mathbf g_Y(\mathbf g_X(\mathbf y_n))-\mathbf y_n\rVert_1$. 판별기는 GAN 항을 줄이고, 생성기는 GAN 항을 키우며 순환 항을 줄입니다.
(2) 적대적 오차는 합성 CT가 CT **분포**에 속해 보이게 할 뿐, 입력 MR의 그 환자 해부 구조와 짝지어지게 하지는 않습니다. 모든 MR을 그럴듯한 같은 CT로 보내도 판별기는 속을 수 있습니다.
(3) 순환 일관성은 $\mathbf g_X\circ\mathbf g_Y\approx$ 항등이 되게 해 입력 정보가 출력에 **남아 있도록** 하지만, 그 정보가 **올바른 CT 값**으로 표현된다는 보장은 없습니다. 목표 영역의 분포에 맞추느라 드문 병변(종양)을 지우거나 없는 구조를 그려 넣을 수 있고, 생성기가 미세한 신호에 정보를 숨겨 순환 오차만 낮출 수도 있습니다. 따라서 감쇠 보정이나 치료 계획에 쓰기 전에 짝지은 검증 자료로 CT 값 오차와 그로 인한 PET 정량값·선량 오차를 확인해야 합니다.`,
        rubric: R`네 망의 역할과 목적 함수·L1 순환 오차를 정확히 씀(4점), 적대적 오차가 분포만 맞춘다는 설명(2점), 순환 일관성의 보장·한계(환각, 정보 숨기기)와 정량 검증의 필요(4점).` },
      { sec: '17.2c', type: 'mc', lv: 2, q: R`GAN의 잠재 공간에 대한 설명으로 옳은 것은?`,
        choices: [R`잠재 벡터를 보간하면 생성 영상이 매끄럽게 바뀌고, 속성별 평균 벡터의 덧셈·뺄셈으로 속성을 조절할 수 있다`, R`화소 공간에서 같은 산술을 해도 같은 결과가 나온다`, R`잠재 공간은 학습 뒤에도 의미 없는 무작위 공간이다`, R`분리된 표현은 GAN의 목적 함수가 항상 보장한다`], ans: 0,
        sol: R`학습된 잠재 공간은 의미에 따라 정리되어 보간과 벡터 산술이 의미 있는 변화를 줍니다. 화소 공간의 산술은 영상이 겹칠 뿐이고, 분리된 표현은 목적 함수가 요구하지 않으므로 보장되지 않습니다.` },
      { sec: '17.2c', type: 'num', lv: 2, q: R`$\mathbf z_a,\mathbf z_b\sim\N(\mathbf 0,\mathbf I_{512})$가 독립일 때 직선 보간의 중점 $\tfrac12(\mathbf z_a+\mathbf z_b)$의 $\E\lVert\cdot\rVert^2$은?`, ans: '256', ansTex: R`D/2=256`,
        sol: R`중점의 각 성분은 $\tfrac12(z_{a,i}+z_{b,i})$로 분산이 $\tfrac14(1+1)=\tfrac12$이므로 $\E\lVert\cdot\rVert^2=512\times\tfrac12=256$. 표본 하나의 $\E\lVert\mathbf z\rVert^2=512$에 비해 노름이 약 $1/\sqrt2$배($\approx16$ 대 $22.6$)입니다.` },
    ],
  });

  EM.proofs.push(
  { ch: 'ch17', id: 'm17-egan', title: 'GAN 오차 함수와 교대 갱신의 기울기', keys: ['GAN 오차 함수', 'GAN의 교대 학습'],
    tags: 'GAN loss cross-entropy discriminator generator gradient alternating update 적대적 생성 신경망 교차 엔트로피 판별기 생성기 교대 학습 기울기',
    stmt: R`목표 $t_n\in\{0,1\}$의 교차 엔트로피 $E=-\frac1N\sum_n\{t_n\ln d_n+(1-t_n)\ln(1-d_n)\}$을 진짜($t=1$)와 합성($t=0$) 표본으로 나누어 평균하면 $E_{\text{GAN}}$이 되고, 진짜와 합성 표본이 각각 $N/2$개이면 $E=\tfrac12E_{\text{GAN}}$이다. $d=\sigma(a)$일 때 로짓 기울기는 진짜 표본에서 $-(1-d_n)/N_{\text{real}}$, 합성 표본에서 $d_n/N_{\text{synth}}$이고, $\nabla_{\mathbf w}E_{\text{GAN}}=\frac1{N_{\text{synth}}}\sum_{n\in\text{synth}}d_n\mathbf J_n^T\nabla_{\mathbf x}a$이다.`,
    body: R`
**나누기.** $t_n=1$인 항은 $\ln d_n$만, $t_n=0$인 항은 $\ln(1-d_n)$만 남으므로
$$E=-\frac1N\Big\{\sum_{n\in\text{real}}\ln d_n+\sum_{n\in\text{synth}}\ln(1-d_n)\Big\}.$$
두 합을 각 집단의 크기로 나누어 평균하면 $E_{\text{GAN}}$이고, 합성 표본은 $\mathbf x_n=\mathbf g(\mathbf z_n,\mathbf w)$이므로 둘째 합에 $\mathbf w$가 들어갑니다. $N_{\text{real}}=N_{\text{synth}}=N/2$이면 $\frac1N=\frac12\cdot\frac1{N/2}$이라 $E=\tfrac12E_{\text{GAN}}$입니다.

**로짓 기울기.** $\sigma'(a)=\sigma(a)\{1-\sigma(a)\}$이므로
$$\frac{\partial}{\partial a}\big[-\ln\sigma(a)\big]=-\frac{\sigma(1-\sigma)}{\sigma}=-(1-d),\qquad \frac{\partial}{\partial a}\big[-\ln(1-\sigma(a))\big]=\frac{\sigma(1-\sigma)}{1-\sigma}=d.$$
각 항의 앞에 붙은 $1/N_{\text{real}}$, $1/N_{\text{synth}}$을 곱하면 상자의 식입니다. 판별기 모수의 기울기는 여기에 $\partial a/\partial\boldsymbol\phi$를 곱해 역전파로 얻습니다.

**생성기 기울기.** $\mathbf w$는 합성 표본의 로짓 $a_n=a(\mathbf g(\mathbf z_n,\mathbf w))$에만 들어 있습니다. 연쇄 법칙으로
$$\nabla_{\mathbf w}a_n=\Big(\frac{\partial\mathbf g(\mathbf z_n,\mathbf w)}{\partial\mathbf w}\Big)^T\nabla_{\mathbf x}a\Big|_{\mathbf x=\mathbf g(\mathbf z_n,\mathbf w)}=\mathbf J_n^T\nabla_{\mathbf x}a,$$
따라서 $\nabla_{\mathbf w}E_{\text{GAN}}=\frac1{N_{\text{synth}}}\sum_nd_n\mathbf J_n^T\nabla_{\mathbf x}a$. 오차 신호는 판별기의 입력 기울기 $\nabla_{\mathbf x}a$를 거쳐 생성기로 들어갑니다. 생성기는 이것을 키우는 방향($\Delta\mathbf w=+\lambda\nabla_{\mathbf w}E$)으로, 판별기는 줄이는 방향($\Delta\boldsymbol\phi=-\lambda\nabla_{\boldsymbol\phi}E$)으로 움직입니다.`,
    note: R`생성기 기울기에 붙은 인자 $d_n$이 17.1f절의 포화 문제의 원인입니다. 판별기가 합성 표본을 $d_n\approx0$으로 확신하면 그 표본의 기울기가 통째로 0에 가까워집니다.` },

  { ch: 'ch17', id: 'm17-dstar', title: '최적 판별기는 p_Data/(p_Data+p_G)이다', keys: ['최적 판별기', '조건부 GAN의 오차 함수'],
    tags: 'optimal discriminator density ratio log ratio conditional GAN 최적 판별기 밀도 비 로그 비 조건부',
    stmt: R`생성기를 고정하고 판별기가 임의의 함수 $d:\mathbb R^D\to[0,1]$일 수 있으면, $E(p_G,d)=-\int\{p_{\text{Data}}\ln d+p_G\ln(1-d)\}\,d\mathbf x$를 최소화하는 판별기는 $d^\star=p_{\text{Data}}/(p_{\text{Data}}+p_G)$이고(두 밀도가 모두 0인 곳에서는 임의), $d^\star=\sigma(\ln p_{\text{Data}}-\ln p_G)$이다. 조건부 GAN에서 합성 쌍의 $\mathbf c$를 자료의 레이블 분포 $p(\mathbf c)$에서 뽑으면 $d^\star(\mathbf x,\mathbf c)=p_{\text{Data}}(\mathbf x\mid\mathbf c)/\{p_{\text{Data}}(\mathbf x\mid\mathbf c)+p_G(\mathbf x\mid\mathbf c)\}$이다.`,
    body: R`
**점마다 최소화.** $d$를 함수 전체에서 고를 수 있으므로 피적분 함수를 $\mathbf x$마다 따로 최소화하면 적분도 최소입니다. 점 $\mathbf x$에서 $a=p_{\text{Data}}(\mathbf x)\ge0$, $b=p_G(\mathbf x)\ge0$, $a+b>0$이라 하고
$$f(y)=-a\ln y-b\ln(1-y),\qquad 0<y<1.$$
$$f'(y)=-\frac ay+\frac b{1-y}=0\iff a(1-y)=by\iff y=\frac a{a+b}.$$
$f''(y)=\frac a{y^2}+\frac b{(1-y)^2}>0$이므로 $f$는 볼록이고 이 정류점이 유일한 최솟점입니다. $b=0$이면 $f=-a\ln y$가 $y\to1$로 갈수록 줄어 하한이 $y=1=\frac a{a+b}$이고, $a=0$이면 $y=0$에서 하한이라 식이 그대로 맞습니다.

**로짓 형태.** $\frac a{a+b}=\frac1{1+b/a}=\frac1{1+e^{-(\ln a-\ln b)}}=\sigma(\ln a-\ln b)$.

**조건부.** 진짜 쌍은 결합 분포 $p_{\text{Data}}(\mathbf x\mid\mathbf c)p(\mathbf c)$, 합성 쌍은 $p_G(\mathbf x\mid\mathbf c)p(\mathbf c)$를 따릅니다. 같은 논리를 $(\mathbf x,\mathbf c)$ 공간에서 점마다 적용하면
$$d^\star(\mathbf x,\mathbf c)=\frac{p_{\text{Data}}(\mathbf x\mid\mathbf c)p(\mathbf c)}{p_{\text{Data}}(\mathbf x\mid\mathbf c)p(\mathbf c)+p_G(\mathbf x\mid\mathbf c)p(\mathbf c)}=\frac{p_{\text{Data}}(\mathbf x\mid\mathbf c)}{p_{\text{Data}}(\mathbf x\mid\mathbf c)+p_G(\mathbf x\mid\mathbf c)}.$$
$p(\mathbf c)$가 약분되므로 조건마다 무조건부 결과와 같은 꼴이고, 다음 증명을 조건마다 적용하면 평형은 모든 $\mathbf c$에서 $p_G(\mathbf x\mid\mathbf c)=p_{\text{Data}}(\mathbf x\mid\mathbf c)$입니다.`,
    note: R`분산이 같은 두 가우시안이면 $\ln p_{\text{Data}}-\ln p_G$가 $\mathbf x$의 일차식이라 최적 판별기는 정확히 로지스틱 회귀입니다(예제 4). 판별기가 밀도 비를 배운다는 사실은 GAN 밖에서도 “분류로 밀도 비 추정하기”라는 기법으로 쓰입니다.` },

  { ch: 'ch17', id: 'm17-js', title: '최적 판별기에서 오차는 ln 4 − 2 JS', keys: ['젠슨–섀넌 형태의 생성기 목적'],
    tags: 'Jensen-Shannon divergence GAN global optimum minus log 4 equilibrium 젠슨 섀넌 발산 전역 최적 평형',
    stmt: R`$E(p_G,d^\star)=-\E_{p_{\text{Data}}}[\ln d^\star]-\E_{p_G}[\ln(1-d^\star)]$은 $\ln4-2\,\mathrm{JS}(p_{\text{Data}}\Vert p_G)$와 같다. $0\le\mathrm{JS}\le\ln2$이므로 $0\le E(p_G,d^\star)\le\ln4$이고, 최댓값 $\ln4$는 $p_G=p_{\text{Data}}$일 때만 이루어지며 그때 $d^\star\equiv\tfrac12$이다.`,
    body: R`
**대입.** $m=\tfrac12(p_{\text{Data}}+p_G)$로 두면 $d^\star=\frac{p_{\text{Data}}}{2m}$, $1-d^\star=\frac{p_G}{2m}$입니다.
$$E(p_G,d^\star)=-\int p_{\text{Data}}\ln\frac{p_{\text{Data}}}{2m}\,d\mathbf x-\int p_G\ln\frac{p_G}{2m}\,d\mathbf x.$$
$\ln\frac{p}{2m}=\ln\frac pm-\ln2$이고 $\int p_{\text{Data}}=\int p_G=1$이므로
$$E(p_G,d^\star)=2\ln2-\mathrm{KL}(p_{\text{Data}}\Vert m)-\mathrm{KL}(p_G\Vert m)=\ln4-2\,\mathrm{JS}(p_{\text{Data}}\Vert p_G).$$

**최댓값.** KL 발산은 0 이상이고 두 분포가 같을 때만 0입니다. 따라서 $\mathrm{JS}\ge0$, 등호는 $p_{\text{Data}}=m$이고 $p_G=m$일 때, 곧 $p_G=p_{\text{Data}}$일 때뿐입니다. 이때 $E(p_G,d^\star)=\ln4$, $d^\star=\frac{p_{\text{Data}}}{2p_{\text{Data}}}=\tfrac12$.

**최솟값.** $\frac{p}{m}=\frac{2p}{p+q}\le2$이므로 $\mathrm{KL}(p\Vert m)=\int p\ln\frac pm\le\int p\ln2=\ln2$. 두 KL이 모두 $\ln2$ 이하라 $\mathrm{JS}\le\ln2$, $E(p_G,d^\star)\ge0$. 등호는 두 분포의 지지 집합이 겹치지 않을 때($p_{\text{Data}}p_G=0$이 거의 어디서나)이며, 이때 $d^\star$는 자료 위에서 1, 생성 표본 위에서 0인 완벽한 판별기입니다.

생성기는 이것을 최대화하므로 $p_G=p_{\text{Data}}$에서 $E=\ln4$에 이릅니다.`,
    note: R`최솟값 $0$이 이루어지는 경우가 곧 17.1e절의 기울기 소실입니다. 지지 집합이 겹치지 않는 한 생성기를 조금 움직여도 $E(p_G,d^\star)=0$이 그대로라, JS를 목적으로 쓰는 생성기는 방향을 잃습니다.` },

  { ch: 'ch17', id: 'm17-collapse', title: '고정된 판별기에 대한 최선 응답은 한 점으로의 붕괴', keys: ['고정된 판별기에 대한 생성기의 최선 응답'],
    tags: 'mode collapse best response fixed discriminator point mass 모드 붕괴 최선 응답 점질량',
    stmt: R`$d$를 고정하고 $h$를 증가함수라 하자. $d$가 최댓값을 $\mathbf x^\star$에서 가지면, 모든 확률분포 $p_G$에 대해 $\E_{p_G}[h(d(\mathbf x))]\le h(d(\mathbf x^\star))$이고 등호는 $p_G$가 $d$의 최댓값 집합에만 확률을 줄 때 성립한다. $h(d)=-\ln(1-d)$(원래 목적)와 $h(d)=\ln d$(비포화 목적)가 그 예이다.`,
    body: R`
$h$가 증가하므로 모든 $\mathbf x$에서 $h(d(\mathbf x))\le h(d(\mathbf x^\star))$. 양변을 $p_G$로 평균하면
$$\E_{p_G}[h(d(\mathbf x))]\le\E_{p_G}[h(d(\mathbf x^\star))]=h(d(\mathbf x^\star)).$$
$p_G=\delta(\mathbf x-\mathbf x^\star)$이면 등호입니다. 반대로 $d(\mathbf x)<d(\mathbf x^\star)$인 집합에 양의 확률을 주면 그 위에서 부등호가 엄격하므로 평균도 엄격히 작습니다($h$가 엄격히 증가할 때).

$E(p_G,d)$에서 $p_G$에 의존하는 항은 $-\E_{p_G}[\ln(1-d)]=\E_{p_G}[h(d)]$, $h(d)=-\ln(1-d)$뿐이므로, 판별기를 고정한 생성기의 최선은 $d$가 가장 큰 점(들)에 모든 질량을 두는 것, 곧 모드 붕괴입니다.`,
    note: R`이것은 판별기를 고정했을 때의 이야기입니다. 판별기도 따라 움직이면 그 점의 $d$가 낮아지고 생성기는 다른 점으로 옮겨 가는데, 이 추격이 다양성을 회복하지 못하고 맴도는 것이 실제의 모드 붕괴입니다.` },

  { ch: 'ch17', id: 'm17-sat', title: 'ln(1 − d)는 d → 0에서 포화하고 ln d는 포화하지 않는다', keys: ['비포화 생성기 손실'],
    tags: 'non-saturating generator loss vanishing gradient sigmoid logit 비포화 손실 기울기 소실 포화 시그모이드 로짓',
    stmt: R`$d=\sigma(a)$일 때 $\frac{\partial}{\partial a}[-\ln(1-\sigma(a))]=\sigma(a)$, $\frac{\partial}{\partial a}\ln\sigma(a)=1-\sigma(a)$이다. 따라서 $a\to-\infty$ ($d\to0$)에서 원래 생성기 목적의 기울기는 0으로 가고 비포화 목적의 기울기는 1로 간다. 두 기울기는 부호가 같고 비는 $(1-d)/d=e^{-a}$이다.`,
    body: R`
**시그모이드의 도함수.** $\sigma(a)=\frac1{1+e^{-a}}$이면
$$\sigma'(a)=\frac{e^{-a}}{(1+e^{-a})^2}=\sigma(a)\{1-\sigma(a)\}.$$

**원래 목적.** 생성기는 $-\ln(1-d)$를 키웁니다.
$$\frac{\partial}{\partial a}\big[-\ln(1-\sigma(a))\big]=\frac{\sigma'(a)}{1-\sigma(a)}=\sigma(a)=d.$$
$a\to-\infty$이면 $\sigma(a)\approx e^{a}\to0$입니다. $d$에 대한 기울기 $\frac{1}{1-d}\approx1$은 유한하지만, 여기에 시그모이드의 기울기 $d(1-d)\approx d$가 곱해져 0이 됩니다.

**비포화 목적.** 생성기는 $\ln d$를 키웁니다.
$$\frac{\partial}{\partial a}\ln\sigma(a)=\frac{\sigma'(a)}{\sigma(a)}=1-\sigma(a)=1-d\to1.$$
$d$에 대한 기울기 $\frac1d$가 커지는 만큼 시그모이드의 작은 기울기를 정확히 상쇄합니다.

**방향과 비.** 두 값 모두 양수이므로 로짓 $a$를 키우는, 곧 판별기가 그 표본을 더 진짜로 보게 하는 같은 방향입니다. 생성기 모수에 대한 기울기는 둘 다 같은 벡터 $\mathbf J_n^T\nabla_{\mathbf x}a$에 이 스칼라를 곱한 것이므로, 표본마다 비 $\frac{1-d}d=\frac{1-\sigma(a)}{\sigma(a)}=e^{-a}$만큼 다시 가중한 셈입니다. 판별기가 확신을 갖고 거부한 표본일수록(작은 $a$) 큰 가중치를 받습니다.`,
    note: R`$d\to1$ 쪽에서는 반대로 비포화 목적의 기울기가 $1-d\to0$이 되지만, 그때는 생성 표본이 이미 판별기를 속이고 있으므로 문제가 덜합니다.` },

  { ch: 'ch17', id: 'm17-wjs', title: '평행이동에서 W₁은 거리에 비례하고 JS는 ln 2로 포화한다', keys: ['와서스타인 거리'],
    tags: 'Wasserstein earth mover distance translation Jensen-Shannon disjoint support WGAN 와서스타인 흙 옮기는 거리 평행이동 지지 집합',
    stmt: R`(1) 지지 집합이 겹치지 않는 두 분포 $p,q$에 대해 $\mathrm{JS}(p\Vert q)=\ln2$이다. (2) $X\sim\mu_x$이고 $\nu_x$가 $X+\boldsymbol\theta$의 분포이면 $W_1(\mu_x,\nu_x)=\lVert\boldsymbol\theta\rVert$이다.`,
    body: R`
**(1) JS.** 지지 집합이 겹치지 않으면 $p$의 지지 집합 위에서 $q=0$이라 $m=\tfrac12p$이고
$$\mathrm{KL}(p\Vert m)=\int p\ln\frac{p}{p/2}\,d\mathbf x=\ln2.$$
같은 이유로 $\mathrm{KL}(q\Vert m)=\ln2$이므로 $\mathrm{JS}=\tfrac12(\ln2+\ln2)=\ln2$. 두 분포가 얼마나 떨어져 있는지와 무관합니다. 예: $\delta_0$과 $\delta_\theta$는 $\theta\ne0$이면 $\mathrm{JS}=\ln2$, $\theta=0$이면 0.

**(2) 상한.** $Y=X+\boldsymbol\theta$로 두면 $(X,Y)$의 주변분포는 $\mu_x,\nu_x$이므로 수송 계획의 하나이고, $\E\lVert X-Y\rVert=\lVert\boldsymbol\theta\rVert$. 하한(inf)은 이보다 작거나 같으므로 $W_1\le\lVert\boldsymbol\theta\rVert$.

**(2) 하한.** 주변분포가 $\mu_x,\nu_x$인 어떤 결합분포 $\gamma$에 대해서도, 노름은 볼록함수이므로 옌센 부등식에서
$$\E_\gamma\lVert X-Y\rVert\ge\lVert\E_\gamma[X-Y]\rVert=\lVert\E_{\mu_x}[X]-\E_{\nu_x}[Y]\rVert=\lVert\boldsymbol\theta\rVert.$$
($\E_{\nu_x}[Y]=\E_{\mu_x}[X]+\boldsymbol\theta$.) 모든 $\gamma$에서 성립하므로 하한도 $\lVert\boldsymbol\theta\rVert$ 이상입니다. 두 부등식을 합치면 $W_1=\lVert\boldsymbol\theta\rVert$.

**뜻.** $\boldsymbol\theta$에 대한 기울기는 $\boldsymbol\theta/\lVert\boldsymbol\theta\rVert$로 $\boldsymbol\theta\ne\mathbf 0$인 모든 곳에서 크기가 1인 반면, JS는 $\boldsymbol\theta\ne\mathbf 0$에서 상수라 기울기가 0입니다. 생성 분포가 자료와 멀리 떨어진 학습 초기에 WGAN이 쓸모 있는 신호를 주는 이유입니다.`,
    note: R`하한 논증은 평균의 차이 $\lVert\E_{\mu_x}X-\E_{\nu_x}Y\rVert$가 언제나 $W_1$의 하한이라는 일반적인 사실을 보여 줍니다. 평행이동에서는 이 하한이 정확히 이루어집니다.` },

  { ch: 'ch17', id: 'm17-tsize', title: '패딩이 있는 전치 합성곱의 출력 크기', keys: ['패딩이 있는 전치 합성곱의 출력 크기'],
    tags: 'transpose convolution output size stride padding DCGAN upsampling 전치 합성곱 출력 크기 보폭 패딩 업샘플링',
    stmt: R`한 변 $J$인 입력의 각 칸이 $M\times M$ 필터 무늬를 출력에 찍고 입력에서 한 칸 갈 때 출력에서 $S$칸 가면, 겹친 칸을 더한 전체 출력의 한 변은 $(J-1)S+M$이고, 양 끝에서 $P$칸씩 잘라 내면 $(J-1)S+M-2P$이다. $M=S+2P$이면 이것은 $SJ$이다.`,
    body: R`
한 변 방향만 보면 충분합니다(두 방향이 독립). 입력 칸 $i=0,1,\dots,J-1$의 무늬는 출력의 $iS$번째 칸에서 시작해 $M$칸을 덮으므로 $[iS,\ iS+M-1]$을 차지합니다. 첫 무늬는 0에서 시작하고 마지막 무늬($i=J-1$)는 $(J-1)S+M-1$에서 끝나므로 출력 칸은 $0$부터 $(J-1)S+M-1$까지, 모두 $(J-1)S+M$개입니다. 양 끝에서 $P$칸씩 버리면 $(J-1)S+M-2P$.
$M=S+2P$를 넣으면 $(J-1)S+S+2P-2P=SJ$. 예: $M=4$, $S=2$, $P=1$이면 $2J$이므로 $4\to8\to16\to32\to64$입니다. 같은 $M,S,P$의 보폭 합성곱은 $\lfloor(2J+2P-M)/S\rfloor+1=\lfloor(2J-2)/2\rfloor+1=J$로 크기를 되돌려, 판별기의 다운샘플링과 생성기의 업샘플링이 맞물립니다.`,
    note: R`전치 합성곱이 합성곱 행렬의 전치라는 사실은 14단원에서 보였습니다[[ch14:10.5b|전치 합성곱은 합성곱 행렬의 전치.]]. 여기의 패딩은 입력이 아니라 **출력**에서 잘라 내는 양이라는 점이 보통의 합성곱과 다릅니다.` },

  { ch: 'ch17', id: 'm17-interp', title: '가우시안 잠재 벡터의 직선 보간은 노름을 줄인다', keys: ['잠재 공간 보간과 벡터 산술'],
    tags: 'latent interpolation norm high dimensional gaussian slerp vector arithmetic 잠재 공간 보간 노름 고차원 가우시안 구면 보간',
    stmt: R`$\mathbf z_a,\mathbf z_b\sim\N(\mathbf 0,\mathbf I_D)$가 독립이면 $\E\lVert\mathbf z_a\rVert^2=D$, $\operatorname{var}\lVert\mathbf z_a\rVert^2=2D$이고, $\mathbf z(t)=(1-t)\mathbf z_a+t\mathbf z_b$는 $\N(\mathbf 0,\{(1-t)^2+t^2\}\mathbf I)$를 따른다. 특히 $t=\tfrac12$에서 $\E\lVert\mathbf z(\tfrac12)\rVert^2=D/2$이다.`,
    body: R`
**노름.** $\lVert\mathbf z\rVert^2=\sum_iz_i^2$이고 $z_i^2$의 평균은 1, 분산은 $\E[z_i^4]-1=3-1=2$입니다. 성분이 독립이므로 $\E\lVert\mathbf z\rVert^2=D$, $\operatorname{var}\lVert\mathbf z\rVert^2=2D$. 상대 표준편차 $\sqrt{2D}/D=\sqrt{2/D}$는 $D$가 크면 0으로 가므로, 고차원 가우시안 표본은 거의 모두 반지름 $\sqrt D$인 얇은 껍질 근처에 있습니다.

**보간점.** 독립 가우시안의 일차결합은 가우시안이고 평균은 0, 공분산은 $(1-t)^2\mathbf I+t^2\mathbf I$입니다. 따라서 $\E\lVert\mathbf z(t)\rVert^2=D\{(1-t)^2+t^2\}$. 괄호는 $t=\tfrac12$에서 최소 $\tfrac12$이므로 중점의 $\E\lVert\cdot\rVert^2=D/2$, 노름은 약 $\sqrt{D/2}$로 껍질 반지름의 $1/\sqrt2$배입니다. $D=100$이면 $10$ 대 $7.07$로, 상대 표준편차 $\sqrt{2/100}\approx0.14$를 생각하면 중점은 학습 때 생성기가 거의 본 적 없는 영역입니다.

**벡터 산술.** 같은 이유로 세 벡터를 $\bar{\mathbf z}_A-\bar{\mathbf z}_B+\bar{\mathbf z}_C$로 결합하면 노름이 껍질에서 벗어날 수 있어, 실제로는 결과를 껍질 쪽으로 다시 맞추거나 구면 보간을 쓰기도 합니다.`,
    note: R`구면 보간 $\mathbf z(t)=\frac{\sin((1-t)\Omega)}{\sin\Omega}\mathbf z_a+\frac{\sin(t\Omega)}{\sin\Omega}\mathbf z_b$는 $\lVert\mathbf z_a\rVert=\lVert\mathbf z_b\rVert$일 때 노름을 그대로 유지하며 두 벡터 사이의 대원 호를 따라갑니다.` },
  );
})();
