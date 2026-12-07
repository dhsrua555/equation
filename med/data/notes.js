/* 요약 노트 — 의료 인공지능 전 범위(01–20단원)를 단원마다 한 쪽으로 줄인 시험 직전 노트.
   core/app.js의 요약 노트 페이지(#notes)가 그립니다. 세트 = 파트, 항목 = 단원. */
window.EM = window.EM || { chapters: [], exams: [] };
EM.notes = EM.notes || [];
(function () {
  const R = String.raw;
  EM.notes.push(
    { id: 'all', mark: '0', title: '전 범위의 큰 그림', short: '큰 그림', meta: '교재 1·2·6·7·8·9·10·12·17–20장과 특강 · 20단원을 잇는 줄기',
      intro: R`
:::tip 이 노트를 쓰는 법
1. 단원마다 **한 문단 요약 → 핵심 공식 표 → 꼭 알아둘 것 → 자주 틀리는 것** 순서입니다. 공식은 표로만 보고, 유도가 기억나지 않으면 제목 아래 “개념 정리로” 링크를 따라가세요.
2. 표의 공식을 가리고 왼쪽 칸(개념)만 보고 식을 써 보는 것이 가장 빠른 점검입니다.
3. 단원 사이를 잇는 관계는 바로 아래 “일곱 파트를 잇는 한 줄기”와 “기말 범위의 큰 그림”에 모았습니다. 서술형은 대개 이 연결에서 나옵니다.
4. 기말고사(15–20단원)를 준비한다면 “기말 범위의 큰 그림”을 먼저 보고 E·F·G 파트로 내려가세요.
:::
`,
      problems: [
        { id: 'flow', label: '0', title: '일곱 파트를 잇는 한 줄기', where: '01–20단원', secs: [],
          body: R`
:::idea 한 문단 요약
의료 자료(01)를 모델 $y(\mathbf x,\mathbf w)$로 맞추면 오차함수와 과적합 문제가 생깁니다(02). 확률은 그 오차함수가 어디서 오는지 알려 줍니다. 가능도를 최대화하면 제곱오차·교차 엔트로피가, 사전분포를 더하면 규제가 나옵니다(03–06). 신경망은 이 확률 모델을 유연한 함수로 만든 것이고(07), 경사하강법·정규화·역전파로 학습하며(08–10), 규제·잔차·드롭아웃으로 일반화합니다(11–12). 마지막으로 자료의 구조를 모델에 넣습니다. 격자 자료에는 국소성과 이동 등변성을 넣은 CNN(13–14), 집합·서열 자료에는 입력마다 가중치를 계산하는 트랜스포머(15)입니다. 특강(16)은 이 CNN 하나로 의료 영상의 분류·분할·복원을 풀어 보입니다. 생성 모델 파트(17–20)는 확률 모델을 거꾸로 써서, 단순한 잠재 변수 $\mathbf z$를 신경망으로 자료 공간에 보내는 생성 모델을 배웁니다. GAN은 판별기와의 게임으로, 정규화 흐름은 정확한 가능도로, VAE는 하한(ELBO)으로, 확산 모델은 잡음 추가를 거꾸로 밟아 학습합니다.
:::

### 단원을 가로지르는 관계

| 관계 | 핵심 | 단원 |
|---|---|---|
| 최소제곱 = 가우시안 최대가능도 | $-\ln p(\mathbf t\mid\mathbf w)=\frac1{2\sigma^2}\sum_n\{y(\mathbf x_n,\mathbf w)-t_n\}^2+$상수 | 02·04·07 |
| 최대가능도 = KL 최소화 | $\KL(p\Vert q_{\boldsymbol\theta})\simeq-\frac1N\sum_n\ln q(\mathbf x_n\mid\boldsymbol\theta)+$상수 | 05 |
| MAP = L2 규제 = 가중치 감쇠 | 사전 $\N(0,s^2)$ → $\frac\lambda2\lVert\mathbf w\rVert^2$, $\lambda=\sigma^2/s^2$ | 06·02·11 |
| 출력 활성화와 오차함수의 짝 | 선형+제곱, 시그모이드+BCE, 소프트맥스+CE → $\partial E_n/\partial a_k=y_k-t_k$ | 07·10 |
| 소프트맥스 | 다중 분류의 출력, 어텐션 가중치, 온도 표본 추출 | 07·15 |
| 정규화(normalization) | 입력·배치·층 정규화, 트랜스포머는 층 정규화 | 09·15 |
| 지름길 | 잔차 연결(9.5), U-net의 건너뛰는 연결, 트랜스포머의 add & norm | 12·14·15 |
| 귀납적 편향 | CNN: 국소성·등변성·풀링의 불변성 / ViT: 약함 → 자료가 더 필요 | 11·13·15 |
| 입력에 대한 미분 | 역전파를 가중치 대신 **입력**까지: Grad-CAM, FGSM, DeepDream, 스타일 전이 | 10·14 |
| 이산 vs 연속 출력 | 회귀는 평균을 내 흐려짐 → 분류·이산 토큰(VQ) | 07·15 |

### 숫자로 기억할 것

| 값 | 뜻 |
|---|---|
| $\sigma'(a)\le\frac14$ | 시그모이드를 많이 쌓으면 기울기 소실 |
| $2/n_{\text{in}}$, $2/(n_{\text{in}}+n_{\text{out}})$ | He, Xavier 초기화의 분산 |
| $\eta<2/\lambda_{\max}$ | 경사하강법이 발산하지 않을 조건 |
| $\eta/(1-\mu)$ | 모멘텀의 유효 학습률($\mu=0.9$면 10배) |
| $E_{\text{COM}}=\frac1ME_{\text{AV}}$ | 오차가 무상관인 위원회 |
| $(M^2C+1)C_{\text{OUT}}$ | 합성곱층의 모수(영상 크기와 무관) |
| $L(M-1)+1$ | $M\times M$ 합성곱 $L$층의 수용 영역 |
| IoU $>0.5$ | 맞은 검출의 흔한 기준 |
| $\sqrt{D_k}$, $4D^2$, $2DR$ | 어텐션 스케일, 멀티헤드 모수, LoRA 모수 |
` },
        { id: 'final', label: '15–20', title: '기말 범위의 큰 그림', where: '15–20단원', secs: ['ch18:18.0', 'ch20:20.0'],
          body: R`
:::idea 한 문단 요약
기말 범위는 세 줄기입니다. 첫째, **트랜스포머**(15)는 입력마다 다시 계산되는 가중 평균(어텐션)을 쌓은 범용 백본이고, 생성 모델 안에서도 비국소 블록(BigGAN), 시점 $t$의 사인파 부호화와 문장 조건의 교차 어텐션(확산), ViT 인코더(MAE)로 다시 나옵니다. 둘째, **CNN**(16)은 같은 부품으로 의료 영상의 분류·분할·복원을 풀며 과제마다 손실이 다릅니다. 자료가 적은 의료에서는 귀납적 편향 덕분에 트랜스포머보다 강합니다. 셋째, **생성 모델**(17–20)은 모두 단순한 $\mathbf z$를 신경망으로 자료 공간에 보내는 같은 틀이고, 디코더를 배우는 방법만 다릅니다. GAN은 적대적 게임, 정규화 흐름은 정확한 가능도, VAE는 하한(ELBO), 확산은 잡음 추가를 거꾸로 밟는 법을 배웁니다. 복원(16)은 측정 영상을 조건으로 한 조건부 생성(17·20)의 한 경우이고, “잡음 제거 = 점수 추정”(19·20)이 오토인코더와 확산을 한 줄로 잇습니다.
:::

### 15–16: 백본과 의료 영상 과제

| 과제 | 입력 → 출력 | 손실 | 대표 구조 |
|---|---|---|---|
| 분류 | 영상 → 클래스 확률 | CE $-\sum_cy^c\log p_\theta^c$, 가중 CE $w_c=\frac{N}{C\,N_c}$, 다중 레이블이면 레이블마다 BCE | AlexNet, ResNet, ViT(15) |
| 분할 | 영상 → 화소마다 클래스 확률 | 화소별 CE, Dice $\frac{2TP}{2TP+FP+FN}$, 초점, Tversky, 하우스도르프 | U-Net, nnU-Net |
| 복원 | 저품질 영상 → 같은 크기의 고품질 영상 | L2(가우시안 잡음), $f(x)-y\log f(x)$(포아송), Noise2Noise | DnCNN, SRCNN, U-Net |
| 변환·생성 | 영상(또는 잡음) → 다른 종류의 영상 | 적대적 손실 + 순환 일관성, 잡음 예측 | CycleGAN(17), 조건부 확산(20) |

- 합성곱은 고정된 가중치로 국소 창을 보고, 어텐션은 입력마다 다시 계산한 가중치로 모든 위치를 봅니다. CNN의 국소성·가중치 공유는 작은 자료에서 강점입니다. nnU-Net 표에서 가장 작은 BTCV(30증례)는 nnU-Net 83.08 대 SwinUNETR 78.89, 가장 큰 BraTS(1251증례)는 91.24 대 90.68입니다.
- 같은 SwinUNETR도 학습 틀에 따라 평균 7.81점 차이가 납니다. 구조보다 학습·추론 절차와 자료가 더 중요해졌다는 것이 특강의 메시지입니다.

### 네 생성 모델 비교

| | GAN (17) | 정규화 흐름 (18) | VAE (19) | 확산 (20) |
|---|---|---|---|---|
| 디코더를 배우는 법 | 판별기와의 적대적 게임 | 가역 변환을 최대가능도로 | ELBO 최대화 | 잡음 추가를 거꾸로 되돌리기 |
| 가능도 $p(\mathbf x)$ | 없음(계산 불가) | **정확**: $p_{\mathbf z}(\mathbf g(\mathbf x,\mathbf w))\lvert\det\mathbf J(\mathbf x)\rvert$ | 하한(ELBO)만 | 하한(ELBO)만 |
| 학습 목적 | $E_{\text{GAN}}$: 판별기 최소화, 생성기 최대화 | $\sum_n\{\ln p_{\mathbf z}(\mathbf g(\mathbf x_n,\mathbf w))+\ln\lvert\det\mathbf J(\mathbf x_n)\rvert\}$ | $\mathcal L(\mathbf w,\boldsymbol\phi)=$ 재구성 항 − $D_{\mathrm{KL}}(q\Vert p(\mathbf z))$ | $\mathcal L(\mathbf w)=\sum_t\lVert\mathbf g(\mathbf z_t,\mathbf w,t)-\boldsymbol\epsilon_t\rVert^2$ 최소화 |
| 표본 생성 속도 | 빠름: 생성기 한 번 | 빠름: $\mathbf f$ 한 번(결합층, IAF). MAF는 순차, 연속 흐름은 ODE 풀이 | 빠름: 디코더 한 번 | 느림: 망을 $T$번(예: 1000번) 차례로 |
| 잠재 공간 | 저차원 $\mathbf z$(DCGAN은 100차원), $\mathbf x\to\mathbf z$ 인코더 없음 | $\mathbf x$와 같은 $D$차원, 정확한 역변환 $\mathbf z=\mathbf g(\mathbf x,\mathbf w)$ | 저차원 $M$, 근사 인코더 $q(\mathbf z\mid\mathbf x,\boldsymbol\phi)$ | $\mathbf x$와 같은 크기의 $\mathbf z_1,\dots,\mathbf z_T$, 인코더(잡음 과정)는 고정 |
| 학습 안정성 | 불안정: 모드 붕괴, 기울기 소실 → 비포화 손실, 평활화, WGAN-GP | 안정(최대가능도), 모드 붕괴 없음. 대신 구조 제약(삼각 야코비안) | 안정. 재구성과 KL의 균형, 흐린 출력 | 안정: 제곱오차 하나, 적대적 게임과 모드 붕괴 없음 |
| 의료 쓰임 | 저선량 CT 잡음 제거(WGAN), 짝 없는 MR→CT(CycleGAN), 드문 병변 합성(조건부 GAN) | 정상 영상의 밀도로 이상 탐지(가능도의 함정 주의) | 재구성 오차·낮은 ELBO로 비지도 이상 탐지, 잠재 확산의 오토인코더 | 저선량 CT·PET 복원, 언더샘플링 MRI 복원, MR→CT, 드문 질환 합성(대부분 조건부) |

- 표본의 모양: GAN은 선명하지만 다양성을 잃기 쉽고, VAE는 흐릿하기 쉬우며, 확산은 최신 GAN과 같거나 더 좋은 품질을 내는 대신 느립니다.
- 확산 모델은 “인코더가 고정된 계층적 VAE”, 흐름 정합은 “확산에 가까워진 연속 흐름”입니다. 네 모델의 경계는 생각보다 가깝습니다.

### 단원을 가로지르는 관계 (15–20)

| 관계 | 핵심 | 단원 |
|---|---|---|
| 변수변환 → 정규화 흐름 | $p_y(y)=p_x(g(y))\lvert g'(y)\rvert$ → $p_{\mathbf x}(\mathbf x\mid\mathbf w)=p_{\mathbf z}(\mathbf g(\mathbf x,\mathbf w))\lvert\det\mathbf J(\mathbf x)\rvert$ | 05·18 |
| KL ≥ 0 → 하한 | $\mathcal L(\mathbf w,\boldsymbol\phi)=\ln p(\mathbf x\mid\mathbf w)-D_{\mathrm{KL}}(q(\mathbf z\mid\mathbf x,\boldsymbol\phi)\Vert p(\mathbf z\mid\mathbf x,\mathbf w))$; 확산의 ELBO $\mathcal L(\mathbf w)$도 같은 꼴(인코더만 고정) | 05·19·20 |
| 판별기 = 밀도비 | $a^\star=\ln p_{\text{Data}}-\ln p_G$, 최적 판별기에서 생성기 목적은 JS 발산 | 05·17 |
| 자기회귀 분해 | $p(\mathbf x_{1:N})=\prod_np(\mathbf x_n\mid\mathbf x_{1:n-1})$ → 자기회귀 흐름의 삼각 야코비안, $\ln p(\mathbf x)=\sum_i\ln\N(x_i\mid\mu_i,\sigma_i^2)$ | 15·18 |
| 잔차 연결 → 신경 ODE | $\mathbf z_l=F_l(\mathbf z_{l-1})+\mathbf z_{l-1}$ = 보폭 1인 오일러 방법 → $d\mathbf z/dt=\mathbf f(\mathbf z(t),\mathbf w)$ | 12·16·18 |
| 영상 대신 잡음을 예측 | DnCNN $\hat x=y-\hat\varepsilon$, DDPM $\lVert\mathbf g-\boldsymbol\epsilon_t\rVert^2$ | 16·20 |
| 잡음 제거 = 점수 | $\E[\mathbf x\mid\widetilde{\mathbf x}]=\widetilde{\mathbf x}+\sigma^2\nabla_{\widetilde{\mathbf x}}\ln p_\sigma(\widetilde{\mathbf x})$, $\mathbf s=-\mathbf g/\sqrt{1-\alpha_t}$ | 19·20 |
| 목표가 흔들려도 최소점은 같다 | N2N: 기대 손실이 표적 잡음 분산만큼 차이; 잡음 제거 점수 매칭: 조건부 점수를 목표로 주변분포의 점수를 배움 | 16·20 |
| 재매개변수화 | $\mathbf z=\boldsymbol\sigma\odot\boldsymbol\epsilon+\boldsymbol\mu$ ↔ $\mathbf z_t=\sqrt{\alpha_t}\,\mathbf x+\sqrt{1-\alpha_t}\,\boldsymbol\epsilon_t$ | 19·20 |
| 잡음 모형 = 손실 | 가우시안 → L2(조건부 평균), 포아송 → $f-y\log f$, L1 → 조건부 중앙값(CycleGAN의 순환 오차는 L1) | 04·16·17 |
| U-Net | 분할(14·16), 뼈 스캔 잡음 제거(16), 확산의 잡음 예측 망(20) | 14·16·20 |
| 전치 합성곱 | $(J-1)S+M$ → 패딩 $P$를 잘라 $(J-1)S+M-2P$ (DCGAN 생성기) | 14·17 |
| 어텐션의 재사용 | BigGAN의 비국소 블록, 확산의 시점 부호화와 교차 어텐션, MAE의 ViT 인코더 | 15·17·19·20 |
| 가리는 비율 | BERT 15% / MAE 75%(영상은 공간적 중복이 큼) | 15·19 |
| 조건 넣기 | 조건부 GAN $d(\mathbf x,\mathbf c,\boldsymbol\phi)$, 조건부 배치 정규화, 분류기 유도·분류기 없는 유도 | 17·20 |
| 짝 없는 영상 변환 | MRI → CT 변환 과제 = CycleGAN의 순환 일관성 | 16·17 |
| 역문제 = 조건부 생성 | $y=Ax+\varepsilon$의 복원을 측정 영상 $\mathbf c$를 조건으로 한 확산으로 | 16·20 |
| 귀납적 편향 | 작은 의료 자료에서 CNN이 트랜스포머보다 강함(nnU-Net 표) | 11·15·16 |
| 이상 탐지 | 정상 영상만으로 학습한 흐름의 $\ln p(\mathbf x)$, VAE의 재구성 오차·ELBO | 18·19 |
| 이산 토큰 vs 연속 잠재 | VQ 코드북 $\arg\min_{\mathbf c_k}\lVert\mathbf x_n-\mathbf c_k\rVert^2$ vs VAE·확산의 가우시안 잠재 | 15·19·20 |

### 숫자로 기억할 것 (15–20)

| 값 | 뜻 |
|---|---|
| $511\ \mathrm{keV}$ | PET 쌍소멸 광자 하나의 에너지 |
| $572\to388$ | 원래 U-Net(valid 합성곱)의 입력·출력 한 변 |
| $w_c=N/(C\,N_c)$ | 각 클래스가 손실에 같은 몫($w_cN_c=N/C$) |
| $\mathrm{DICE}=\frac{2\,\mathrm{IoU}}{1+\mathrm{IoU}}$ | IoU와 Dice의 관계 |
| $10^{-\Delta/10}$ | PSNR $\Delta$ dB 차의 MSE 비(0.7 dB ≈ 오차 15%) |
| $\alpha\approx1/K$, $10\log_{10}\frac1{1-p}$ dB | 보간 N2N의 섞는 비율, 이상적 iN2N이 이상적 N2N보다 높은 만큼 |
| $\ln4$, $\frac12$, $\ln2$ | GAN 평형의 $E$와 $d^\star$, 지지 집합이 겹치지 않을 때의 JS |
| $M=S+2P$ | 전치 합성곱 출력이 정확히 $SJ$ ($M=4$, $S=2$, $P=1$) |
| $D/2$ | 독립인 두 잠재 벡터 중점의 $\E\lVert\cdot\rVert^2$ (노름 약 $1/\sqrt2$배) |
| $D^3$ 대 $D$ | 일반 행렬식과 삼각 행렬식의 연산 규모 |
| 75% / 15% | MAE / BERT가 가리는 비율 ($196\to49$토큰이면 어텐션 16배 절감) |
| $\frac12\sum_j(\mu_j^2+\sigma_j^2-\ln\sigma_j^2-1)$ | VAE의 KL 항 |
| $T=1000$ | DDPM 표본 하나 = 망 1000번 통과(GAN의 약 1000배) |
| $-1/\sqrt{1-\alpha_t}$ | 잡음 예측 → 점수 |
| $\lambda=1$ | 정확한 조건부 분포, $\lambda>1$은 품질과 다양성을 맞바꿈 |

:::warn 범위를 가로지르는 혼동
- 가능도가 **정확**한 것은 흐름뿐입니다. VAE·확산은 하한(ELBO), GAN은 아예 없습니다. 두 모델의 ELBO 비교는 하한의 비교입니다.
- “잠재 공간이 작다”는 GAN·VAE 이야기입니다. 흐름과 확산의 잠재는 $\mathbf x$와 같은 크기라 압축 효과가 없고, 그래서 오토인코더의 작은 잠재 공간에서 확산을 돌리는 잠재 확산이 나왔습니다.
- “인코더”도 다릅니다. VAE는 학습하는 근사 인코더, 확산은 학습하지 않는 고정된 잡음 과정, 흐름은 정확한 역변환, GAN에는 없습니다.
- 잡음 예측 망의 목표($\mathbf x$에서 $\mathbf z_t$까지 누적된 잡음 전체), DnCNN의 출력(영상의 잡음), N2N의 표적(같은 장면의 다른 잡음 영상)은 서로 다른 양입니다.
- 어텐션이 늘 낫지는 않습니다. 작은 의료 자료에서는 CNN이, 같은 구조라도 학습 틀이 성능을 크게 가릅니다.
:::
` },
      ] },

    { id: 'A', mark: 'A', title: '도입', short: 'A', meta: '의료 데이터와 곡선 적합(교재 1장)',
      problems: [
        { id: 'u01', label: '01', title: '의료 데이터와 의료 인공지능', where: '도입 강의', secs: ['ch01:0.1'],
          body: R`
:::idea 한 문단 요약
의학은 자료 과학입니다. 생체신호는 시계열, 영상은 2D·3D 격자, 검사·EMR은 표와 텍스트이고, 자료의 모양이 쓸 모델을 정합니다. PACS로 쌓인 디지털 영상이 의료 AI의 재료이며, AI는 진단 보조·저선량 영상 복원 등으로 의사를 돕되 규제(EU AI법의 고위험 등급)와 환각 같은 한계가 있습니다.
:::

| 개념 | 식·내용 |
|---|---|
| 자료의 모양 | 생체신호 $\mathbb R^T$, 영상 $\mathbb R^{H\times W}$ 또는 $\mathbb R^{D\times H\times W}$, 4D $\mathbb R^{T\times D\times H\times W}$ |
| 연평균 성장률 | $V_n=V_0(1+r)^n$ (시장 2023년 약 158억 → 2030년 약 1,817억 달러, 약 42%) |
| 저선량과 잡음 | 포아송 계수 $\lambda$의 $\text{SNR}=\sqrt\lambda$; 선량 $1/10$ → SNR $\times1/\sqrt{10}\approx0.32$ |
| PACS | 영상의 획득 → 저장 → 조회, 원격판독 |
| EU AI법 | 수용 불가(금지) / 고위험(사람의 감독 의무, 의료 포함) |

- 저선량·저조영 영상을 AI로 복원하면 방사선량과 조영제를 줄여 환자의 위험을 낮춥니다.
- 파운데이션 모델·LLM의 과제는 환각, 도입의 기준은 비용 대비 효과입니다.
- 수면 뇌파: 1단계 세타파(4–7 Hz), 2단계 수면방추(11–15 Hz)와 K-복합파, 3단계 서파(0.5–2 Hz).
- 의료 AI 시장을 응용 분야별로 나누면 9개 분야 합이 2023년 158억 → 2030년 1,818억 달러이고, 가장 큰 분야는 환자 데이터·위험 분석(29억 → 305억)입니다.
- EU AI법은 2024년 5월 21일 최종 승인되었습니다. 금지 조항은 발효 6개월 뒤, 범용 AI 모델 규정은 1년 뒤 적용됩니다. 금지 등급에는 행동 조작과 취약성 악용이 있고, 의료·교육은 사람의 감독이 필요한 고위험 등급입니다.
- 마이 헬스웨이(건강정보 고속도로): 본인 동의로 모으고, 중계 플랫폼으로 잇고, 본인이 고른 곳에서 씁니다.
` },
        { id: 'u02', label: '02', title: '곡선 적합으로 보는 머신러닝', where: 'Bishop §1.2', secs: ['ch02:1.2a'],
          body: R`
:::idea 한 문단 요약
다항식 $y(x,\mathbf w)$를 자료에 맞추는 장난감 문제 하나에 머신러닝의 기본이 다 들어 있습니다: 모델, 오차함수, 최소화, 과적합, 규제, 검증 자료로 고르는 모델 선택.
:::

| 개념 | 식 |
|---|---|
| 다항식 모델 | $y(x,\mathbf w)=\sum_{j=0}^Mw_jx^j$ (모수에 대해 선형) |
| 제곱오차합 | $E(\mathbf w)=\frac12\sum_{n=1}^N\{y(x_n,\mathbf w)-t_n\}^2$ |
| RMS 오차 | $E_{\text{RMS}}=\sqrt{\frac1N\sum_n\{y(x_n,\mathbf w^\star)-t_n\}^2}$ |
| L2 규제 | $\tilde E(\mathbf w)=E(\mathbf w)+\frac\lambda2\lVert\mathbf w\rVert^2$ |

- 차수 $M$이 크면 훈련오차는 0에 가까워져도 시험오차가 커집니다(과적합, 계수가 매우 커짐).
- 자료를 늘리거나 규제 $\lambda$를 키우면 과적합이 줄어듭니다. $\lambda$·$M$은 **검증 자료**로 고르고, 자료가 적으면 교차검증을 씁니다.
- $N$으로 나누는 RMS는 크기가 다른 자료를 비교하게 하고, 제곱근은 목표값과 단위를 맞춥니다.
- 다항식은 우리가 고른 가정입니다. 기계 학습의 기본 목표는 조건부 분포 $p(t\mid x)$를 배우는 것이고, 곡선 적합은 그 중심만 맞춥니다.
` },
      ] },

    { id: 'B', mark: 'B', title: '확률', short: 'B', meta: '교재 2장 · 03–06단원',
      problems: [
        { id: 'u03', label: '03', title: '확률의 규칙과 베이즈 정리', where: 'Bishop §2.1', secs: ['ch03:2.0'],
          body: R`
:::idea 한 문단 요약
확률의 모든 계산은 합의 규칙과 곱의 규칙 두 개로 됩니다. 둘을 합치면 베이즈 정리이고, 의료 선별검사에서는 유병률(사전확률)이 낮으면 양성이어도 실제 환자일 확률이 낮다는 결론이 나옵니다.
:::

| 개념 | 식 |
|---|---|
| 합의 규칙 | $p(X)=\sum_Yp(X,Y)$ |
| 곱의 규칙 | $p(X,Y)=p(Y\mid X)p(X)$, 독립이면 $p(X,Y)=p(X)p(Y)$ |
| 베이즈 정리 | $p(Y\mid X)=\dfrac{p(X\mid Y)p(Y)}{p(X)}$, $p(X)=\sum_Yp(X\mid Y)p(Y)$ |

- 사후확률 $p(Y\mid X)$, 가능도 $p(X\mid Y)$, 사전확률 $p(Y)$, 증거 $p(X)$(정규화 항).
- 선별검사 예(유병률 1%, 민감도 90%, 위양성 3%): $p(\text{암}\mid\text{양성})=\frac{90}{90+297}\approx0.23$.
- 불확실성은 인식적(자료 부족, 자료로 줄어듦)과 우연적(본질적 잡음, 더 나은 관측이 필요)으로 나뉩니다. 빈도주의는 장기 상대빈도, 베이지안은 믿음의 정도.
- $X$는 값 $L$개($i=1,\dots,L$), $Y$는 값 $M$개($j=1,\dots,M$)이므로 합의 규칙은 $p(x_i)=\sum_{j=1}^{M}p(x_i,y_j)$입니다.

:::warn 자주 틀리는 것
$p(\text{양성}\mid\text{암})$(민감도)과 $p(\text{암}\mid\text{양성})$를 혼동하는 것. 둘을 잇는 것이 사전확률입니다.
:::
` },
        { id: 'u04', label: '04', title: '확률밀도와 가우시안 분포', where: 'Bishop §2.2–2.3', secs: ['ch04:2.2'],
          body: R`
:::idea 한 문단 요약
연속 변수는 밀도로 다루고, 가장 중요한 밀도는 가우시안입니다. 가우시안 자료의 최대가능도 해는 표본평균과 표본분산이며, 분산은 $N$으로 나눠 작게 추정하는 편향이 있습니다. 회귀에 가우시안 잡음을 두면 최대가능도가 곧 최소제곱입니다.
:::

| 개념 | 식 |
|---|---|
| 밀도와 CDF | $p(x\in(a,b))=\int_a^bp(x)dx$, $P'(x)=p(x)$ |
| 기댓값·분산 | $\Var[x]=\E[x^2]-\E[x]^2$, $\Cov[x,y]=\E[xy]-\E[x]\E[y]$ |
| 가우시안 | $\N(x\mid\mu,\sigma^2)=\frac1{(2\pi\sigma^2)^{1/2}}\exp\{-\frac1{2\sigma^2}(x-\mu)^2\}$, $\E[x^2]=\mu^2+\sigma^2$ |
| 최대가능도 | $\mu_{\text{ML}}=\frac1N\sum x_n$, $\sigma^2_{\text{ML}}=\frac1N\sum(x_n-\mu_{\text{ML}})^2$ |
| 편향 | $\E[\sigma^2_{\text{ML}}]=\frac{N-1}N\sigma^2$ → 불편 $\tilde\sigma^2=\frac1{N-1}\sum(x_n-\mu_{\text{ML}})^2$ |
| 선형회귀 | $\ln p(\mathbf t\mid\mathbf w,\sigma^2)=-\frac1{2\sigma^2}\sum\{y(x_n,\mathbf w)-t_n\}^2-\frac N2\ln\sigma^2-\frac N2\ln2\pi$ |

- 밀도의 값은 1을 넘을 수 있습니다(확률은 넓이).
- 편향은 평균을 자료로 추정해 자유도 하나를 쓰기 때문입니다. 참 평균을 알면 $N$으로 나눠도 불편입니다.
- 회귀에서 $\mathbf w$의 MLE ⇔ 제곱오차 최소화, 잡음 분산의 MLE = 평균제곱잔차.
- i.i.d.(독립 동일 분포)이면 자료 전체의 가능도는 점마다의 밀도의 곱입니다. 회귀에서는 $\prod_n\N(t_n\mid y(x_n,\mathbf w),\sigma^2)$이고, 로그를 취하면 제곱오차합이 나옵니다.
- 편향 $\E[\hat\theta]-\theta$와, 표본마다 추정값이 흩어지는 정도(분산)는 다른 개념입니다. $\mu_{\text{ML}}$은 편향이 없고 $\sigma^2_{\text{ML}}$은 작게 치우칩니다.
- CDF는 cumulative **distribution** function입니다(슬라이드의 'density'는 잘못 쓴 이름). $P'(x)=p(x)$.
` },
        { id: 'u05', label: '05', title: '밀도의 변환과 정보이론', where: 'Bishop §2.4–2.5', secs: ['ch05:2.4'],
          body: R`
:::idea 한 문단 요약
변수를 바꾸면 밀도는 야코비안만큼 늘거나 줄어듭니다. 정보량은 놀라움 $-\log p$, 엔트로피는 그 평균, KL 발산은 다른 분포를 썼을 때의 손해입니다. 최대가능도는 자료 분포와 모델의 KL을 줄이는 것과 같습니다.
:::

| 개념 | 식 |
|---|---|
| 밀도의 변환 | $p_y(y)=p_x(g(y))\lvert g'(y)\rvert$, 다변수는 $\lvert\det J\rvert$ |
| 엔트로피 | $\mathrm H[x]=-\sum_xp(x)\log_2p(x)$ (비트), 미분 엔트로피 $-\int p\ln p\,dx$ |
| 가우시안의 엔트로피 | $\frac12\{1+\ln(2\pi\sigma^2)\}$ |
| KL 발산 | $\KL(p\Vert q)=-\int p\ln\frac qp\,d\mathbf x\ge0$ (등호는 $p=q$), 비대칭 |
| MLE = KL 최소화 | $\KL(p\Vert q)\simeq\frac1N\sum_n\{-\ln q(\mathbf x_n\mid\boldsymbol\theta)+\ln p(\mathbf x_n)\}$ |
| 결합·조건부·상호정보 | $\mathrm H[\mathbf x,\mathbf y]=\mathrm H[\mathbf y\mid\mathbf x]+\mathrm H[\mathbf x]$, $\mathrm I[\mathbf x,\mathbf y]=\KL(p(\mathbf x,\mathbf y)\Vert p(\mathbf x)p(\mathbf y))$ |

- 밀도의 최빈값은 비선형 변환에서 옮겨집니다(확률 질량과 달리).
- 이산 분포의 엔트로피는 균등분포에서 최대 $\log K$, 연속에서 분산이 정해지면 가우시안이 최대.
- $\mathrm I[\mathbf x,\mathbf y]=\mathrm H[\mathbf x]-\mathrm H[\mathbf x\mid\mathbf y]\ge0$, 독립일 때만 0.
- 교재 그림 2.14(슬라이드)의 엔트로피 값 1.77, 3.09는 자연로그로 잰 내트 단위입니다. $K$칸 균등분포가 최대 $\ln K$(30칸이면 3.40)입니다.

:::warn 자주 틀리는 것
변수변환에서 $\lvert dx/dy\rvert$를 빠뜨리는 것, KL을 거리처럼 대칭으로 쓰는 것.
:::
` },
        { id: 'u06', label: '06', title: '베이지안 확률과 규제', where: 'Bishop §2.6', secs: ['ch06:2.6'],
          body: R`
:::idea 한 문단 요약
모수도 확률변수로 보면, 자료를 보기 전의 믿음(사전분포)을 자료로 갱신해 사후분포를 얻습니다. 사후분포의 최댓값(MAP)은 “자료 적합 + 규제”의 최소화이고, 가우시안 사전분포는 L2 규제입니다. 완전 베이지안은 하나의 값 대신 모든 모수로 평균해 예측합니다.
:::

| 개념 | 식 |
|---|---|
| 사후분포 | $p(\mathbf w\mid\mathcal D)=\dfrac{p(\mathcal D\mid\mathbf w)p(\mathbf w)}{p(\mathcal D)}\propto$ 가능도 × 사전 |
| MAP | $-\ln p(\mathbf w\mid\mathcal D)=-\ln p(\mathcal D\mid\mathbf w)-\ln p(\mathbf w)+\ln p(\mathcal D)$ |
| 가우시안 사전 → L2 | $p(\mathbf w\mid s)=\prod_i\N(w_i\mid0,s^2)$ → $\frac\lambda2\lVert\mathbf w\rVert^2$, $\lambda=\sigma^2/s^2$ |
| 예측분포 | $p(t\mid x,\mathcal D)=\int p(t\mid x,\mathbf w)p(\mathbf w\mid\mathcal D)\,d\mathbf w$ |

- MLE는 추정값 하나를 내고, 다른 훈련 자료면 다른 값이 나온다는 불확실성을 담지 못합니다.
- 자료가 많아지면 사후분포가 좁아지고 사전분포의 영향이 줄어듭니다.
- 사전분포가 넓을수록($s$가 클수록) 규제 $\lambda$가 작아집니다.
` },
      ] },

    { id: 'C', mark: 'C', title: '신경망과 학습', short: 'C', meta: '교재 6–9장 · 07–12단원',
      problems: [
        { id: 'u07', label: '07', title: '심층 신경망', where: 'Bishop §6.2–6.4', secs: ['ch07:6.2'],
          body: R`
:::idea 한 문단 요약
신경망은 선형변환과 비선형 활성화를 번갈아 쌓은 함수이고, 은닉 유닛이 충분하면 어떤 연속함수든 근사합니다. 깊게 쌓으면 계층적·분산 표현을 배우고, 그 표현을 다른 과제로 옮겨 쓸 수 있습니다(전이 학습). 과제에 맞는 출력 활성화와 오차함수의 짝을 고르면 출력의 기울기가 항상 $y-t$입니다.
:::

| 개념 | 식 |
|---|---|
| 2층 신경망 | $a_j=\sum_iw_{ji}^{(1)}x_i+w_{j0}^{(1)}$, $z_j=h(a_j)$, $y_k=f\big(\sum_jw_{kj}^{(2)}z_j+w_{k0}^{(2)}\big)$ |
| 활성화 | $\sigma(a)=\frac1{1+e^{-a}}$, $\tanh$, ReLU $\max(0,a)$, softplus $\ln(1+e^a)$, leaky ReLU $\max(0,a)+\alpha\min(0,a)$ |
| 깊은 망 | $\mathbf z^{(l)}=h^{(l)}(\mathbf W^{(l)}\mathbf z^{(l-1)})$ |
| 오토인코더 | $\hat{\mathbf x}=g(f(\mathbf x))$, $E=\lVert\mathbf x-\hat{\mathbf x}\rVert^2$ (병목) |
| InfoNCE·CLIP | 양성 쌍의 유사도를 키우고 음성 쌍을 밀어내는 소프트맥스 꼴 손실 |
| 회귀 | 선형 출력 + 제곱오차 (가우시안 가능도) |
| 이진 분류 | 시그모이드 + $E=-\sum\{t_n\ln y_n+(1-t_n)\ln(1-y_n)\}$ |
| 다중 분류 | 소프트맥스 $y_k=\frac{e^{a_k}}{\sum_je^{a_j}}$ + $E=-\sum_n\sum_kt_{kn}\ln y_k$ |
| 공통 기울기 | $\partial E_n/\partial a_k=y_k-t_k$ |

- 활성화가 선형이면 층을 쌓아도 선형 모델 하나입니다.
- 보편 근사 정리는 **존재**만 말하고, 학습 가능성이나 필요한 유닛 수는 말하지 않습니다.
- 전이 학습: 대상 자료가 적으면 마지막 층만, 많으면 여러 층을 작은 학습률로 다시 학습.
- 로짓은 시그모이드의 역함수입니다: $a=\ln\frac{\sigma}{1-\sigma}$(로그 오즈).
- 대조 학습의 세 가지: 인스턴스 판별(같은 영상의 증강본이 양성, 레이블 불필요), 지도 대조 학습(같은 클래스가 양성), CLIP(영상과 그 설명문의 쌍, 약한 지도).
- CLIP 손실의 첫 항은 설명문을 고정하고 분모에서 영상을 바꾸고, 둘째 항은 영상을 고정하고 설명문을 바꿉니다. 슬라이드는 두 항을 Image→Text, Text→Image라고 부릅니다.
` },
        { id: 'u08', label: '08', title: '경사하강법과 옵티마이저', where: 'Bishop §7.1–7.3', secs: ['ch08:7.1'],
          body: R`
:::idea 한 문단 요약
오차 곡면을 $-\nabla E$ 방향으로 내려갑니다. 미니배치로 기울기를 싸게 추정하고, 초기화로 신호 크기를 맞추며, 학습률은 곡률이 정한 한계 안에서 고르고, 모멘텀으로 관성을, AdaGrad·RMSProp·Adam으로 모수마다 다른 학습률을 줍니다.
:::

| 개념 | 식 |
|---|---|
| 최소점 근처 | $E(\mathbf w)\simeq E(\mathbf w^\star)+\frac12(\mathbf w-\mathbf w^\star)^T\mathbf H(\mathbf w-\mathbf w^\star)$ |
| 배치·SGD | $\mathbf w\leftarrow\mathbf w-\eta\nabla E$, $\mathbf w\leftarrow\mathbf w-\eta\nabla E_n$ (미니배치는 $B$개 평균) |
| 초기화 | He $2/n_{\text{in}}$ (ReLU), Xavier $2/(n_{\text{in}}+n_{\text{out}})$ (tanh·시그모이드) |
| 학습률 | 고유방향마다 $(1-\eta\lambda_i)$배 → $\eta<2/\lambda_{\max}$; 속도는 $\lambda_{\min}$, 조건수 $\lambda_{\max}/\lambda_{\min}$ |
| 모멘텀 | $\Delta\mathbf w^{(\tau-1)}=-\eta\nabla E+\mu\Delta\mathbf w^{(\tau-2)}$, 유효 학습률 $\eta/(1-\mu)$ |
| 스케줄 | 선형, 거듭제곱 $\eta^{(0)}(1+\tau/s)^c$, 지수 $\eta^{(0)}c^{\tau/s}$ |
| AdaGrad | $r_i\leftarrow r_i+g_i^2$, $w_i\leftarrow w_i-\frac\eta{\sqrt{r_i}+\delta}g_i$ |
| RMSProp | $r_i\leftarrow\beta r_i+(1-\beta)g_i^2$ |
| Adam | $s_i\leftarrow\beta_1s_i+(1-\beta_1)g_i$, $r_i\leftarrow\beta_2r_i+(1-\beta_2)g_i^2$, $\hat s_i=\frac{s_i}{1-\beta_1^\tau}$, $\hat r_i=\frac{r_i}{1-\beta_2^\tau}$, $w_i\leftarrow w_i-\eta\frac{\hat s_i}{\sqrt{\hat r_i}+\delta}$ |

- 가중치를 모두 같은 값으로 초기화하면 대칭이 깨지지 않아 은닉 유닛이 같은 것만 배웁니다.
- SGD의 잡음은 계산을 아끼고 나쁜 정류점에서 빠져나오게 돕습니다.
- AdaGrad는 $r_i$가 계속 커져 학습이 멈출 수 있어 RMSProp이 이동평균으로 바꿉니다. Adam의 편향 보정은 0에서 시작한 이동평균을 초기에 키워 줍니다.
- 학습 곡선으로 학습률을 진단합니다: $\eta$가 작으면 곡선이 평평하고 느리게, 크면 진동하거나 튑니다. 훈련 오차와 검증 오차를 함께 봅니다.
- 배치 방법은 갱신마다 훈련 자료 전체를 씁니다(배치 경사하강법 = 최급강하법).
` },
        { id: 'u09', label: '09', title: '정규화(Normalization)', where: 'Bishop §7.4', secs: ['ch09:7.4'],
          body: R`
:::idea 한 문단 요약
입력이나 은닉 활성의 척도가 제각각이면 오차 곡면이 길쭉해져 학습이 느립니다. 평균 0, 분산 1로 맞추되, 입력 정규화는 훈련 전에 한 번, 배치 정규화는 미니배치의 유닛마다, 층 정규화는 예제마다 층 전체로 계산합니다.
:::

| 방법 | 평균·분산을 내는 범위 | 추론 시 |
|---|---|---|
| 입력 정규화 | 훈련 자료 전체, 입력 $i$마다 | 훈련 자료의 $\mu_i,\sigma_i$ 그대로 |
| 배치 정규화 | 미니배치 $K$개, 유닛 $i$마다 | 학습 중 이동평균 $\bar\mu_i,\bar\sigma_i$ |
| 층 정규화 | 예제 $n$마다, 층의 유닛 $M$개 | 학습과 같은 함수 |

$$\hat a_{ni}=\frac{a_{ni}-\mu}{\sqrt{\sigma^2+\delta}},\qquad \tilde a_{ni}=\gamma_i\hat a_{ni}+\beta_i\quad(\gamma_i,\beta_i\text{는 학습})$$

- $\gamma,\beta$가 있어 정규화가 표현력을 빼앗지 않습니다(원래 분포를 되찾을 수 있음).
- 배치 정규화는 배치가 작거나 서열 길이가 제각각이면 불안정해, 트랜스포머는 층 정규화를 씁니다.
- 배치 정규화는 유닛마다 예제들에 걸쳐 평균을 내고(유닛마다 $\mu_i,\sigma_i$), 층 정규화는 예제마다 유닛들에 걸쳐 평균을 냅니다(예제마다 $\mu_n,\sigma_n$). 배치 크기 1에서는 층 정규화만 쓸 수 있습니다.
- 층 정규화의 분산은 $\sigma_n^2=\frac1M\sum_i(a_{ni}-\mu_n)^2$입니다. 교재 (7.59)와 슬라이드의 $\mu_i$는 오타입니다.

:::warn 자주 틀리는 것
검증·시험 자료에 그 자료의 평균·분산을 새로 쓰는 것. 항상 **훈련** 통계량(배치 정규화는 이동평균)을 씁니다.
:::
` },
        { id: 'u10', label: '10', title: '역전파', where: 'Bishop §8.1–8.2', secs: ['ch10:8.1'],
          body: R`
:::idea 한 문단 요약
가중치 기울기 = (출력 쪽에서 온 오차 신호 $\delta$) × (입력 쪽 활성 $z$). 출력에서 $\delta$를 시작해 연쇄법칙으로 거꾸로 전하면, 순전파 한 번 정도의 비용으로 모든 기울기를 얻습니다. 같은 생각을 일반화한 것이 후진 모드 자동 미분입니다.
:::

| 개념 | 식 |
|---|---|
| 기울기 | $\dfrac{\partial E_n}{\partial w_{ji}}=\delta_jz_i$, $\delta_j\equiv\dfrac{\partial E_n}{\partial a_j}$ |
| 출력 유닛 | $\delta_k=y_k-t_k$ (짝을 맞춘 출력과 오차) |
| 은닉 유닛 | $\delta_j=h'(a_j)\sum_kw_{kj}\delta_k$ |
| tanh 2층망 | $\delta_j=(1-z_j^2)\sum_kw_{kj}^{(2)}\delta_k$ |
| 야코비안 | $J_{ki}=\partial y_k/\partial x_i=\sum_jw_{ji}\,\partial y_k/\partial a_j$ |
| 헤시안 외적 근사 | $\mathbf H\simeq\sum_n\nabla a_n\nabla a_n^T$ (잔차가 작을 때) |
| 자동 미분 | 전진 모드: 입력 하나당 한 패스 / 후진 모드: 출력 하나당 한 패스 |

- 수치 미분(중앙 차분 $O(\epsilon^2)$)은 역전파 구현을 검증하는 데 씁니다.
- 출력은 하나(손실)이고 입력(모수)은 많으므로 학습에는 후진 모드가 유리합니다.
` },
        { id: 'u11', label: '11', title: '규제 I: 귀납적 편향, 가중치 감쇠, 학습 곡선', where: 'Bishop §9.1–9.3', secs: ['ch11:9.1'],
          body: R`
:::idea 한 문단 요약
보지 못한 입력에 답하려면 가정(귀납적 편향)이 필요합니다. 대칭을 아는 경우에는 불변성·등변성을 넣고, 모르면 가중치를 작게 두는 가중치 감쇠를 씁니다. 조기 종료도 가중치 감쇠와 비슷하게 작동하며, 아주 큰 모델에서는 이중 하강이 나타납니다.
:::

| 개념 | 식 |
|---|---|
| 편향-분산 | $\E[(y-\hat y)^2]=\text{편향}^2+\text{분산}+\text{잡음}$ |
| 등변성·불변성 | $S(T(I))=T(S(I))$, $C(T(I))=C(I)$ |
| 가중치 감쇠 | $\widetilde E=E+\frac\lambda2\mathbf w^T\mathbf w$ → $\mathbf w\leftarrow(1-\eta\lambda)\mathbf w-\eta\nabla E$ |
| 일반화된 감쇠 | $\Omega=\frac\lambda2\sum_j\lvert w_j\rvert^q$ ($q=2$ 감쇠, $q=1$ 라쏘: 희소) |
| 조기 종료 | $w_j^{(\tau)}=\{1-(1-\rho\eta_j)^\tau\}w_j^\star$, $(\rho\tau)^{-1}\sim\lambda$ |

- 공짜 점심은 없다 정리: 모든 문제에 좋은 학습자는 없으므로 문제에 맞는 편향이 필요합니다.
- 대칭을 넣는 네 방법: 전처리, 규제, 자료 증강, 구조(CNN).
- 일관된 규제는 층마다 따로, **편향은 빼고** 규제합니다.
- 이중 하강: 모델 크기(또는 학습 시간)가 보간 한계를 넘으면 시험오차가 다시 내려갑니다.
- 에폭 방향 이중 하강: 오래 학습할수록 유효 복잡도가 커집니다. 작은 모델은 계속 좋아지고, 중간 모델은 과적합하며(조기 종료가 가장 효과적), 큰 모델은 오차가 올랐다가 다시 내려갑니다.
- 교재 그림 9.3의 표기 $\lambda(w_1^2+w_2^2)$를 그대로 쓰면 축소 비율이 $\lambda_j/(\lambda_j+2\lambda)$가 되고, 본문의 $\frac\lambda2\mathbf w^T\mathbf w$로는 $\lambda_j/(\lambda_j+\lambda)$입니다. 결론은 같습니다.
` },
        { id: 'u12', label: '12', title: '규제 II: 파라미터 공유, 잔차 연결, 모델 평균', where: 'Bishop §9.4–9.6', secs: ['ch12:9.4'],
          body: R`
:::idea 한 문단 요약
모수를 묶으면(공유) 자유도가 줄고, 블록마다 입력을 다시 더하면(잔차) 아주 깊은 망도 학습되며, 여러 모델을 평균하면(앙상블·드롭아웃) 오차가 줄어듭니다.
:::

| 개념 | 식 |
|---|---|
| 소프트 가중치 공유 | $\Omega(\mathbf w)=-\sum_i\ln\sum_j\pi_j\N(w_i\mid\mu_j,\sigma_j^2)$ |
| 잔차 연결 | $\mathbf z_l=F_l(\mathbf z_{l-1})+\mathbf z_{l-1}$ (차원이 다르면 $\mathbf W\mathbf z_{l-1}$) |
| 위원회 | $E_{\text{COM}}=\frac1ME_{\text{AV}}$ (무상관), 항상 $E_{\text{COM}}\le E_{\text{AV}}$ |
| 드롭아웃(학습) | 노드마다 마스크 $R_i\in\{0,1\}$, 확률 $\rho$로 유지 (은닉 0.5, 입력 0.8) |
| 드롭아웃(추론) | 몬테카를로 평균, 또는 전체 망에서 나가는 가중치에 $\rho$를 곱함 |

- 잔차 블록은 항등 사상에서 필요한 **변화량**만 배우고, 기울기가 지름길로 흘러 소실이 줄어듭니다.
- 배깅은 부트스트랩 자료로 따로 학습해 평균, 부스팅은 앞 모델이 틀린 예에 가중치를 주며 순차 학습.
- 드롭아웃은 모수를 공유하는 $2^M$개 부분망의 앙상블로 볼 수 있습니다.
- 가중치 공유: $6\times6$ 입력에 $3\times3$ 필터를 쓰면 $4\times4$ 특징 맵이 나오고, 모수는 공유하면 10개, 공유하지 않으면 160개입니다.
- 잔차 블록 $L$개를 펼치면 블록마다 거침/건너뜀을 고르는 경로가 $2^L$개입니다. 깊은 경로는 표현력을, 짧은 경로는 기울기 전달을 맡습니다.
` },
      ] },

    { id: 'D', mark: 'D', title: '합성곱 신경망', short: 'D', meta: '교재 10장 · 13–14단원',
      problems: [
        { id: 'u13', label: '13', title: '합성곱 신경망', where: 'Bishop §10.1–10.2', secs: ['ch13:10.1'],
          body: R`
:::idea 한 문단 요약
영상은 가까운 화소끼리 관련이 깊고, 같은 특징이 어디에나 나타납니다. 이 두 사전 지식을 희소 연결과 가중치 공유로 구조에 넣은 것이 합성곱이고, 풀링으로 작은 이동에 불변이 되며, 층을 쌓아 단순한 특징에서 복잡한 특징으로 올라갑니다.
:::

| 개념 | 식 |
|---|---|
| 특징 검출기 | $z=\ReLU(\mathbf w^T\mathbf x+w_0)$ |
| 합성곱(딥러닝) | $C(j,k)=\sum_l\sum_mI(j+l,k+m)K(l,m)$ (엄밀히는 교차상관) |
| 출력 크기 | $\big\lfloor\frac{J+2P-M}S\big\rfloor+1$; 같은 크기는 $P=(M-1)/2$ |
| 합성곱층 모수 | $(M^2C+1)C_{\text{OUT}}$ (영상 크기와 무관) |
| 수용 영역 | $L(M-1)+1$ ($3\times3$ 두 층 = $5\times5$) |
| 풀링 | 최대·평균, 학습할 모수 없음, 채널마다 따로 |

- CNN의 네 원리: 계층, 국소성, 등변성(합성곱), 불변성(풀링).
- $1\times1$ 합성곱은 공간은 그대로 두고 채널 수만 바꿉니다(병목).
- 대표 구조: LeNet(손글씨) → AlexNet(ReLU, 드롭아웃, GPU) → VGG-16(작은 $3\times3$을 깊게, 모수 약 1억 3,800만).
- 합성곱은 순서를 바꿔도 같지만($f*g=g*f$), 상호상관은 순서를 바꾸면 좌우가 뒤집힙니다($(g\star f)(x)=(f\star g)(-x)$). 자기상관은 대칭이고 0에서 가장 큽니다.

:::warn 자주 틀리는 것
다채널 필터의 깊이를 빠뜨리는 것($M\times M$이 아니라 $M\times M\times C$), 편향(채널마다 1개)을 빠뜨리는 것.
:::
` },
        { id: 'u14', label: '14', title: 'CNN의 해석과 활용: 검출, 분할, 스타일 전이', where: 'Bishop §10.3–10.6', secs: ['ch14:10.3'],
          body: R`
:::idea 한 문단 요약
학습된 CNN의 첫 층은 가보르 필터를 닮고, 깊은 층은 물체의 부분을 봅니다. 출력이나 오차를 **입력 영상 쪽으로** 미분하면 어디를 보는지(Grad-CAM), 어떻게 속일지(FGSM), 무엇을 그리는지(DeepDream, 스타일 전이)를 알 수 있습니다. 분류를 넘어 검출은 상자 좌표를 회귀하고, 분할은 화소마다 분류합니다.
:::

| 개념 | 식 |
|---|---|
| 가보르 필터 | $G=A\exp(-\alpha\tilde x^2-\beta\tilde y^2)\sin(\omega\tilde x+\phi)$ |
| Grad-CAM | $\alpha_k=\frac1{M_k}\sum_{i,j}\frac{\partial a^{(c)}}{\partial a_{ij}^{(k)}}$, $\mathbf L=\sum_k\alpha_k\mathbf A^{(k)}$ |
| FGSM | $\mathbf x'=\mathbf x+\epsilon\operatorname{sign}(\nabla_{\mathbf x}E(\mathbf x,t))$ |
| DeepDream | $F(\mathbf I)=\sum_{i,j,k}a_{ijk}(\mathbf I)^2$ 를 영상에 대해 키움 |
| 경계 상자 | $\mathbf b=(b_x,b_y,b_W,b_H)$; 소프트맥스 $C$개 + 선형 4개 |
| IoU | $\frac{\lvert A\cap B\rvert}{\lvert A\rvert+\lvert B\rvert-\lvert A\cap B\rvert}$, 보통 $>0.5$면 맞음 |
| 비최대 억제 | 문턱 아래 버림 → 최고 상자 확정 → IoU 큰 상자 버림 → 반복 |
| 의미 분할 | 출력 $H\times W\times C$, $E=-\sum_{i,j}\log p_{ij,c_{ij}}$ |
| 전치 합성곱 | 다운샘플 행렬 $\mathbf A$의 전치 $\mathbf A^T$ (역행렬 아님) |
| 스타일 전이 | $E=E_{\text{content}}+E_{\text{style}}$, 스타일 행렬 $F_{kk'}=\sum_{i,j}a_{ijk}a_{ijk'}$ |
| 전치 합성곱의 출력 크기 | 한 변 $(J-1)S+M$ ($2\times2$ 입력, $3\times3$ 필터, $S=2$ → $5\times5$) |

- 학습은 모수를 바꿔 오차를 줄이고, FGSM은 모수를 고정한 채 **영상**을 바꿔 오차를 키웁니다.
- 슬라이딩 윈도는 합성곱으로 한 번에 계산하면 겹치는 계산을 공유합니다. Faster R-CNN은 영역 제안까지 망이 배웁니다.
- U-net은 인코더의 고해상도 특징을 디코더에 **이어 붙여**(건너뛰는 연결) 세부를 되살립니다.
- IoU는 교집합 넓이 ÷ **합집합** 넓이입니다(슬라이드 식의 분모는 오기). 보통 0.5 이상이면 맞은 검출로 칩니다.
- FGSM의 섭동 $\epsilon\,\sign(\nabla_{\mathbf x}E)$는 무작위가 아니라 기울기로 정해집니다. 그래서 활성이 $\epsilon\lVert\mathbf w\rVert_1$만큼 움직여, 무작위 부호일 때의 약 $\epsilon\lVert\mathbf w\rVert_2$보다 훨씬 큽니다.
- 돌출 맵과 Grad-CAM은 클래스마다 따로 계산합니다(같은 사진에서 '개' 지도와 '고양이' 지도가 다릅니다).
` },
      ] },

    { id: 'E', mark: 'E', title: '트랜스포머', short: 'E', meta: '교재 12장 · 15단원',
      problems: [
        { id: 'u15', label: '15', title: '트랜스포머', where: 'Bishop §12.1–12.4', secs: ['ch15:12.1'],
          body: R`
:::idea 한 문단 요약
트랜스포머는 토큰 행렬 $\mathbf X\in\mathbb R^{N\times D}$를 같은 크기로 바꾸는 층을 쌓은 것이고, 그 핵심은 **입력마다 다시 계산되는 가중 평균**(어텐션)입니다. 셀프 어텐션은 순서를 모르므로 위치 부호화를 더하고, 학습 시에는 인과 마스크로 미래를 가립니다. 토큰화만 바꾸면 언어(GPT·BERT), 영상(ViT·VQ), 음성(VALL-E), 멀티모달에 같은 구조를 씁니다.
:::

| 개념 | 식 | 기억할 점 |
|---|---|---|
| 어텐션 계수 | $\mathbf y_n=\sum_ma_{nm}\mathbf x_m$, $a_{nm}\ge0$, $\sum_ma_{nm}=1$ | 가중 평균, 입력마다 계산 |
| 셀프 어텐션 | $\mathbf Y=\operatorname{Softmax}[\mathbf X\mathbf X^T]\mathbf X$ | 모수 없음, 소프트맥스는 **행마다** |
| Q·K·V | $\mathbf Q=\mathbf X\mathbf W^{(q)}$, $\mathbf K=\mathbf X\mathbf W^{(k)}$, $\mathbf V=\mathbf X\mathbf W^{(v)}$ | 따로 투영해야 비대칭 관계 |
| 스케일드 어텐션 | $\operatorname{Softmax}[\mathbf Q\mathbf K^T/\sqrt{D_k}]\mathbf V$ | $\operatorname{var}[\mathbf q^T\mathbf k]=D_k$ → 포화 방지 |
| 멀티헤드 | $\operatorname{Concat}[\mathbf H_1,\dots,\mathbf H_H]\mathbf W^{(o)}$ | 모수 $4D^2$, $H$와 무관 |
| 머리별 합 | $\mathbf Y=\sum_h\mathbf A_h\mathbf X\mathbf W_h^{(v)}\mathbf W_h^{(o)}$, $\mathbf A_h=\operatorname{Softmax}[\mathbf Q_h\mathbf K_h^T/\sqrt{D_k}]$ | $\mathbf W_h^{(v)}\mathbf W_h^{(o)}$의 계수 $\le D_v$ |
| 트랜스포머 층 | $\mathbf Z=\operatorname{LN}[\mathbf Y(\mathbf X)+\mathbf X]$, $\widetilde{\mathbf X}=\operatorname{LN}[\operatorname{MLP}[\mathbf Z]+\mathbf Z]$ | 잔차 + 층 정규화 + 위치별 MLP |
| 층당 모수 | 어텐션 $4D^2$ + MLP($4D$ 은닉) $8D^2=12D^2$ | BERT-Large $\approx12\cdot24\cdot1024^2+$임베딩 $\approx3.4$억 |
| 계산량 | 어텐션 $O(N^2D)$, MLP $O(ND^2)$, 모수 $O(D^2)$ | 비율 $N/D$ |
| 위치 부호화 | $\widetilde{\mathbf x}_n=\mathbf x_n+\mathbf r_n$, $r_{ni}=\sin(n/L^{i/D})$ (짝수 $i$), $\cos(n/L^{(i-1)/D})$ (홀수 $i$) | 더한다, $\mathbf r_{n+k}=\mathbf M_k\mathbf r_n$ |
| 학습된 위치 부호화 | 위치마다 벡터를 학습 | 긴 서열로 일반화 못 함 → 길이 고정(ViT)에 적합 |
| 임베딩 | $\mathbf v_n=\mathbf E\mathbf x_n$, $\mathbf E\in\mathbb R^{D\times K}$ | 원-핫과의 곱 = 열 하나 |
| 나이브 베이즈 | $p(\mathcal C_k\mid\mathbf x_{1:N})\propto p(\mathcal C_k)\prod_np(\mathbf x_n\mid\mathcal C_k)$ | 영확률 → 평활화 |
| 단어 주머니 MLE | $\mu_k=n_k/N$ | 단어의 비율(KL ≥ 0으로 증명) |
| 자기회귀 | $p(\mathbf x_{1:N})=\prod_np(\mathbf x_n\mid\mathbf x_{1:n-1})$ | 정확한 분해, $n$-그램은 근사($K^{L+1}$칸) |
| $n$-그램 계산 | $p(\mathbf w\mid\mathbf u)=p_L(\mathbf u,\mathbf w)/p_{L-1}(\mathbf u)$ | 분모는 서열의 마지막 묶음을 빼고 센다 |
| RNN·BPTT | $\mathbf z_n=f(\mathbf x_n,\mathbf z_{n-1};\mathbf w)$, $\frac{\partial\mathbf z_N}{\partial\mathbf z_0}=\prod_n\frac{\partial\mathbf z_n}{\partial\mathbf z_{n-1}}$ | 소실·폭발, 병목 |
| GPT 출력 | $\mathbf Y=\operatorname{Softmax}(\widetilde{\mathbf X}\mathbf W^{(p)})$, $\mathbf W^{(p)}\in\mathbb R^{D\times K}$ | 다음 토큰 교차 엔트로피 |
| 인과 마스크 | $a_{nm}=0$ ($m>n$), 점수에 $-\infty$ | 행의 합은 여전히 1 |
| 온도 | $y_i=\exp(a_i/T)/\sum_j\exp(a_j/T)$ | $T\to0$ 탐욕, $T\to\infty$ 균등 |
| 탐욕·빔 | 탐욕 $O(KN)$, 빔은 가설 $B$개 → 후보 $B^2$ → $B$개, $O(BKN)$ | 탐욕 ≠ 최적 서열($K^N$개), 빔은 길이로 정규화 |
| top-$K$·top-$p$ | 상위 $K$개 / 누적확률 $p$까지 남겨 재정규화 | 그대로 뽑기는 긴 꼬리 때문에 엉뚱함 |
| 교차 어텐션 | $\mathbf Q$는 디코더, $\mathbf K,\mathbf V$는 인코더 $\mathbf Z$ | 행렬 $N'\times N$ |
| BERT 미세 조정 | ⟨class⟩ 출력에 $D\times K$ + 소프트맥스 ($K=2$면 $D\times1$ + 시그모이드) | 모든 모수를 함께 학습, 토큰 분류는 나머지 출력에 공유 LSM |
| LoRA | $\widehat{\mathbf W}=\mathbf W_0+\mathbf A\mathbf B$, $\mathbf A\in\mathbb R^{D\times R}$, $\mathbf B\in\mathbb R^{R\times D}$ | 모수 $2DR$ (전체 $D^2$) |
| ViT | $N=HW/P^2$, 패치 길이 $P^2C$ | $224^2$, $P=16$ → 196토큰 |
| 벡터 양자화 | $\mathbf x_n\to\arg\min_{\mathbf c_k}\lVert\mathbf x_n-\mathbf c_k\rVert^2$ | 토큰당 $\log_2K$비트 |
| 직통 기울기 | 순전파 $\mathbf q=\mathbf c_{k^*}$, 역전파 $\partial E/\partial\mathbf x\approx\partial E/\partial\mathbf q$ | VQ의 $\arg\min$은 미분 불가 |

| 구조 | 대표 | 마스크 | 학습 |
|---|---|---|---|
| 인코더 | BERT | 없음(양방향) | 마스크 언어 모델링(15%) |
| 디코더 | GPT | 인과 마스크 | 다음 토큰 예측 |
| 인코더–디코더 | 번역기 | 디코더 셀프 어텐션만 인과 | 짝지은 서열 |

- RNN은 정보가 은닉 상태를 차례로 거치고(경로 $N$, 병렬화 불가), 트랜스포머는 어텐션 한 번으로 잇습니다(경로 1, 대신 $O(N^2)$).
- ViT는 CNN보다 귀납적 편향이 약해 자료가 더 필요하지만, 자료가 아주 많으면 더 유연합니다.
- 생성 전략: 탐욕(결정적), 빔(유망한 서열 유지), top-$p$(누적확률 $p$까지), 온도. 탐욕·빔은 다양성이 낮습니다.
- LLM: 자기 지도 사전 학습 → 미세 조정(파운데이션 모델), LoRA, 프롬프트·문맥 내 학습, RLHF.
- 어텐션 출력은 값 벡터들의 일차결합이라 (투영된) 입력이 펼치는 부분공간을 못 벗어납니다 → 층마다 위치별 MLP가 필요합니다.
- GPT 생성 때는 인과 마스크 덕분에 앞 토큰의 표현이 바뀌지 않아 계산(키·값)을 재사용합니다. 학습은 사람이 쓴 서열, 생성은 자기 서열이라 길어질수록 분포가 어긋날 수 있습니다.
- BERT는 가려진 위치만 오차에 들어가 디코더보다 학습 효율이 낮고 생성을 못 합니다(15% 중 80% ⟨mask⟩, 10% 무작위, 10% 그대로).
- LoRA는 보통 어텐션 가중치에만 붙이고 MLP는 얼려 둡니다(내재 차원이 낮다는 관찰). 학습 모수를 많게는 약 1만분의 1로 줄입니다.
- ViT의 2차원 편향은 패치 자르기뿐. CNN으로 토큰화하면(ResNet18) 화소보다 64배 적은 토큰. 음성은 멜 스펙트로그램을 패치로 잘라 같은 인코더에 넣습니다.
- 텍스트 → 영상은 출력이 영상 토큰인 번역(인코더–디코더, Parti), 양방향 멀티모달은 언어 사전 + 영상 코드북을 이은 사전 하나(CM3Leon).
- 벡터 양자화의 코드북은 자료보다 훨씬 작습니다($K\ll N$). 슬라이드 70의 'N≪K'는 거꾸로 쓴 것입니다.
- 서열 모델의 그래프: 단어 주머니는 간선이 없고, 완전 자기회귀는 앞의 모든 토큰에서 간선이 옵니다(정확하지만 표가 지수적으로 커짐). 트라이그램은 앞의 두 토큰만 보고, HMM은 잠재 사슬로 과거를 요약합니다.
- 사람이 쓴 글은 확률 낮은 토큰도 자주 씁니다. 탐욕·빔 탐색은 반복에 빠지기 쉬워 top-K, top-p, 온도 표본 추출을 씁니다.
- 문맥 임베딩: 셀프 어텐션을 거치면 같은 'bank'라도 문장에 따라 강·물 쪽이나 돈 쪽으로 옮겨 갑니다.

:::warn 자주 틀리는 것
- 나누는 값은 $D_k$가 아니라 $\sqrt{D_k}$. 마스크는 가중치에 0을 곱하는 것이 아니라 소프트맥스 **전** 점수에 $-\infty$를 더하는 것.
- 위치 부호화는 이어 붙이지 않고 **더한다**. BERT에는 인과 마스크가 없다. 교차 어텐션의 쿼리는 디코더에서 온다.
- 연속 회귀는 여러 답의 평균을 내서 흐려진다 → 영상·음성 생성은 VQ로 이산 토큰을 만든다.
- 교재의 “직교 입력이면 $\mathbf y_n=\mathbf x_n$”은 근사다: $a_{nn}=\frac{e^{\lVert\mathbf x_n\rVert^2}}{e^{\lVert\mathbf x_n\rVert^2}+N-1}<1$. 교재 연습문제 12.15의 표도 합이 0.75인 인쇄 오류가 있다(단원 예제 12의 고친 표로 연습).
- 사인만 쓰는 위치 부호화로는 상대 위치의 선형 관계가 안 된다($\mathbf r_0=\mathbf 0$). 코사인이 함께 있어야 회전 행렬이 나온다.
:::
` },
      ] },

    { id: 'F', mark: 'F', title: '의료 영상 특강', short: 'F', meta: '특강 「CNN as a First Step to Medical AI」 · 16단원',
      problems: [
        { id: 'u16', label: '16', title: 'CNN으로 시작하는 의료 인공지능', where: '특강 · 2026-11-10', secs: ['ch16:16.1'],
          body: R`
:::idea 한 문단 요약
CNN 하나로 의료 영상의 세 과제를 풉니다. **분류**(영상 → 클래스 확률, 교차 엔트로피)는 흉부 X선의 다중 레이블 소견과 알츠하이머병 단계(CN → MCI → AD), **분할**(화소마다 분류)은 U-Net과 Dice·초점·Tversky 손실, **복원**(저품질 → 고품질, $y=Ax+\varepsilon$)은 잡음 제거·초해상도·흐림 제거·인페인팅·영상 변환입니다. 깨끗한 정답이 없으면 잡음 낀 영상 쌍으로 학습하는 Noise2Noise를 쓰고, 광자를 세는 뼈 스캔은 포아송 손실로 학습한 뒤 입력을 약 $1/K$만큼 섞어 전체 스캔을 예측합니다(보간 Noise2Noise). 특강의 결론은 모델보다 “진짜 질문”이 먼저라는 것입니다.
:::

| 개념 | 식 |
|---|---|
| PET | $\beta^++\beta^-\longrightarrow\gamma+\gamma$ ($\beta^+$: 양전자, $\beta^-$: 전자), $E_\gamma=m_ec^2\approx511\ \mathrm{keV}$; 두 검출기의 동시 계수 → 응답선 |
| 분류의 교차 엔트로피 | 이진 $p_\theta=\frac1{1+\exp[-f_\theta^{c=1}]}$, 다중 $p_\theta^c=\frac{\exp[f_\theta^c]}{\sum_{c'}\exp[f_\theta^{c'}]}$, $\mathcal L_{CE}=-\sum_{c=1}^Cy^c\log p_\theta^c(x)$, $\partial\mathcal L_{CE}/\partial f_\theta^c=p_\theta^c-y^c$ ($x$: 입력 영상, $\log$: 자연로그) |
| 클래스 가중 CE | $\mathcal L_{wCE}=-\sum_cw_c\,y^c\log p_\theta^c(x)$, $w_c=\frac{N}{C\,N_c}$ |
| 다중 레이블 | $p_\theta^c=\sigma(f_\theta^c)$, $\mathcal L_{BCE}=-\sum_{c=1}^C\big[y^c\log p_\theta^c(x)+(1-y^c)\log[1-p_\theta^c(x)]\big]$ |
| U-Net의 크기 | valid $3\times3$ 합성곱 $n\to n-2$, $2\times2$ 풀링 $n\to\frac n2$, 업 합성곱 $n\to2n$; $572^2\times1\to388^2\times2$ |
| 화소별 CE | $\mathcal L_{CE}=-\frac1N\sum_{n=1}^N\sum_{c=1}^Cy_n^c\log p_\theta^c(x_n)$ ($n$: 화소) |
| Dice·IoU | $\mathrm{DICE}=\frac{2TP}{2TP+FP+FN}$, $\mathrm{IoU}=\frac{TP}{TP+FP+FN}$, $\mathrm{DICE}=\frac{2\,\mathrm{IoU}}{1+\mathrm{IoU}}$ |
| 소프트 Dice 손실 | $\mathcal L_{DICE}=\frac1N\sum_n\Big[1-\frac{2\sum_iy_{n,i}\,p_\theta(x_{n,i})}{\sum_iy_{n,i}+\sum_ip_\theta(x_{n,i})}\Big]$ |
| 초점 손실 | $\mathcal L_{Focal}=-\alpha_t(1-p_t)^\gamma\log p_t$ ($p_t$: 정답 클래스의 확률; $\gamma=0$, $\alpha_t=1$이면 CE) |
| Tversky | $\frac{TP}{TP+\alpha FP+\beta FN}$; $\alpha=\beta=\frac12$이면 Dice, $\alpha=\beta=1$이면 IoU |
| 하우스도르프 거리 | $d_H(X,Y)=\max\big[\sup_{x\in X}d(x,Y),\ \sup_{y\in Y}d(X,y)\big]$, $d(x,Y)=\inf_{y\in Y}d(x,y)$ |
| 최소제곱 복원 | $\hat x=\arg\min_x\lVert y-Ax\rVert_2^2=(A^TA)^{-1}A^Ty=A^+y$ |
| Noise2Noise | $\E\lVert y-x-n_2\rVert^2=\E\lVert y-x\rVert^2+\E\lVert n_2\rVert^2$ → $\Theta_{N2C}=\Theta_{N2N}$ |
| 포아송 손실 | $\mathcal L_{PNLL}=f(x)-y\log f(x)$, 최적 $f^*(x)=\E[y\mid x]$ |
| 보간 N2N | $\operatorname{pred}(\bar y\mid y_1)=\alpha\,y_1+(1-\alpha)\,f_{\theta^*_{N2N}}(y_1)$, $\alpha\approx\frac1K$ |
| PSNR·SSIM | $\mathrm{PSNR}=10\log_{10}\frac{\mathrm{MAX}^2}{\mathrm{MSE}}$ ($\Delta$ dB ↔ MSE 비 $10^{-\Delta/10}$), $\mathrm{SSIM}=\frac{(2\mu_x\mu_y+c_1)(2\sigma_{xy}+c_2)}{(\mu_x^2+\mu_y^2+c_1)(\sigma_x^2+\sigma_y^2+c_2)}$ |
| 짧은 스캔의 MSE | 전체 스캔 $\bar y$ 기준($\bar\lambda=\E[\bar y]=K\lambda$, $p=1/K$): 입력 $\frac{y_1}{p}$은 $\frac{1-p}{p}\bar\lambda$, 이상적 N2N은 $\bar\lambda$, 이상적 iN2N $y_1+(1-p)\bar\lambda$는 $(1-p)\bar\lambda$ |

- CT는 구조(조직의 밀도), PET은 기능(추적자가 모인 곳: 대사·수용체·단백질 침착), MRI는 둘 다에 걸칩니다. FDG는 포도당 유사체라 암 조직과 활발한 뇌 영역에 모입니다.
- 클래스가 서로 배타적이면 이진 모델 N개 대신 소프트맥스 하나, 한 영상에 함께 있을 수 있으면(흉부 X선 14개 소견) 레이블마다 시그모이드입니다.
- “이상 있음”만 알려 주는 모델은 판독 자체에는 도움이 적지만, 위급한 사진을 대기열 앞으로 올리는 판독 우선순위에는 쓸모가 있습니다. 이때 핵심 지표는 민감도입니다.
- 지름길 학습: 정답을 맞혀도 근거가 틀릴 수 있습니다(흉관을 보고 기흉, 좌우 표지를 보고 COVID-19). Grad-CAM으로 확인하고, 해법은 모델보다 자료와 문제 설정에서 찾습니다.
- ResNet의 지름길은 **더하고**, U-Net의 건너뛰는 연결은 **이어 붙입니다**. 잔차 블록의 야코비안 $\mathbf I+\partial\mathcal F/\partial\mathbf x$ 덕분에 기울기가 1 근처에서 곱해집니다.
- Dice에는 참음성(TN)이 없어 넓은 배경에 휘둘리지 않습니다. 초점 손실은 확신하고 맞힌 쉬운 화소의 무게를 $(1-p_t)^\gamma$로 줄이고, Tversky는 $\beta>\alpha$로 놓친 화소를 더 벌해 민감도를 높입니다.
- nnU-Net은 새 구조가 아니라 자료 지문(영상 크기, 복셀 간격, 강도 분포)과 GPU 메모리로 설정을 스스로 정하는 U-Net 파이프라인입니다. 비교표에서 CNN 계열이 트랜스포머 계열보다 평균 Dice가 3–5점 높습니다.
- 복원의 다섯 과제: 잡음 제거($A=I$, DnCNN은 잡음 $\varepsilon$을 예측해 $\hat x=y-\hat\varepsilon$), 초해상도(SRCNN), 흐림 제거(다중 스케일 CNN), 인페인팅(MRI 촬영 가속), 영상 변환(CycleGAN, MRI → CT).
- 관측이 미지수보다 적으면($m<n$) 해가 무수히 많아 사전 지식이 필요하고, $A$가 매번 다르거나 모르면 최소제곱을 못 씁니다. 그래서 $(y,x)$ 쌍으로 CNN을 직접 학습합니다.
- Noise2Noise의 조건은 표적 잡음의 평균이 0이고 입력과 독립인 것입니다. 손실 값은 표적 잡음 분산만큼 높지만 최소가 되는 곳은 같습니다. L2는 조건부 평균, L1은 조건부 중앙값을 배웁니다.
- 리스트 모드는 사건마다 시각을 기록하므로 20분 촬영에서 짧은 스캔을 추가 촬영 없이 만듭니다. 전체 스캔은 짧은 스캔을 그대로 포함하므로, 입력을 섞는 iN2N이 전체 스캔의 최선 예측입니다.
- PSNR이 같아도 SSIM은 다를 수 있습니다(전체가 조금 밝아진 영상은 SSIM이 거의 1, 대비가 줄어든 영상은 더 낮음).

:::warn 자주 틀리는 것
- 다중 레이블에 소프트맥스를 쓰는 것. 클래스 가중치를 주면 출력 확률이 소수 클래스 쪽으로 부풀어, 위험도로 읽으려면 보정을 다시 확인해야 합니다.
- PET의 밝은 곳을 구조로 읽는 것. 추적자가 모인 곳이며, 방광처럼 병과 무관하게 밝은 곳도 있습니다. CN → MCI → AD에는 순서가 있어 혼동 행렬을 함께 봅니다.
- Dice와 IoU를 같은 값으로 쓰는 것($\mathrm{DICE}\ge\mathrm{IoU}$). 비교표의 83.08은 Dice 0.8308입니다. 하우스도르프 거리는 두 방향의 최대를 모두 보아야 대칭이고, 그대로는 기울기가 거의 0이라 손실로 쓰기 어렵습니다.
- N2N 출력은 깨끗한 기댓값이지 전체 스캔이 아닙니다. 전체 스캔 기준 PSNR은 전체 스캔 자체의 잡음 때문에 일정 이상 오르지 않습니다. 두 영상의 잡음이 상관되어 있으면 N2N은 잡음까지 배웁니다.
- dB는 로그 척도입니다. 0.7 dB 차도 오차로는 15%이고, 자료·기준이 다른 PSNR은 비교하지 않습니다.
:::
` },
      ] },

    { id: 'G', mark: 'G', title: '생성 모델', short: 'G', meta: '교재 17–20장 · 17–20단원',
      problems: [
        { id: 'u17', label: '17', title: '적대적 생성 신경망', where: 'Bishop §17.1–17.2', secs: ['ch17:17.1'],
          body: R`
:::idea 한 문단 요약
GAN은 잠재 변수 $\mathbf z\sim p(\mathbf z)$를 생성기 $\mathbf g(\mathbf z,\mathbf w)$로 표본으로 바꾸고, 진짜와 합성을 가리는 판별기 $d(\mathbf x,\boldsymbol\phi)$와 같은 오차 $E_{\text{GAN}}$을 두고 겨룹니다(판별기는 최소화, 생성기는 최대화). 이상적인 판별기는 두 밀도의 비를 배우고, 그때 생성기의 목적은 JS 발산이 되어 평형은 $p_G=p_{\text{Data}}$입니다. 밀도를 한 번도 계산하지 않는 대신 학습이 불안정해(모드 붕괴, 기울기 소실) 비포화 손실·판별기 평활화·WGAN-GP로 다스립니다. 영상에서는 전치 합성곱 생성기(DCGAN, BigGAN), 짝 없는 영역 변환(CycleGAN, MR → CT), 의미가 정리된 잠재 공간(보간, 벡터 산술)으로 이어집니다.
:::

| 개념 | 식 |
|---|---|
| GAN 오차 | $E_{\text{GAN}}=-\frac1{N_{\text{real}}}\sum_{n\in\text{real}}\ln d(\mathbf x_n,\boldsymbol\phi)-\frac1{N_{\text{synth}}}\sum_{n\in\text{synth}}\ln\big(1-d(\mathbf g(\mathbf z_n,\mathbf w),\boldsymbol\phi)\big)$ |
| 교대 학습 | $\Delta\boldsymbol\phi=-\lambda\nabla_{\boldsymbol\phi}E_n(\mathbf w,\boldsymbol\phi)$ (하강), $\Delta\mathbf w=\lambda\nabla_{\mathbf w}E_n(\mathbf w,\boldsymbol\phi)$ (상승) |
| 생성기의 기울기 | $\nabla_{\mathbf w}E_{\text{GAN}}=\frac1{N_{\text{synth}}}\sum_{n\in\text{synth}}d_n\,\mathbf J_n^T\nabla_{\mathbf x}a$, $\mathbf J_n=\partial\mathbf g(\mathbf z_n,\mathbf w)/\partial\mathbf w$ |
| 최적 판별기 | $d^\star(\mathbf x)=\frac{p_{\text{Data}}(\mathbf x)}{p_{\text{Data}}(\mathbf x)+p_G(\mathbf x)}$, 로짓 $a^\star=\ln p_{\text{Data}}(\mathbf x)-\ln p_G(\mathbf x)$ |
| JS 형태 | $E(p_G,d^\star)=\ln4-2\,\mathrm{JS}(p_{\text{Data}}\Vert p_G)\le\ln4$; 생성기가 이것을 최대화하며, 최댓값 $\ln4$는 $p_G=p_{\text{Data}}$($d^\star=\tfrac12$)에서만 |
| 조건부 GAN | $d(\mathbf x_n,\mathbf c_n,\boldsymbol\phi)$와 $\mathbf g(\mathbf z_n,\mathbf c_n,\mathbf w)$; 평형은 모든 $\mathbf c$에서 $p_G(\mathbf x\mid\mathbf c)=p_{\text{Data}}(\mathbf x\mid\mathbf c)$ |
| 고정 판별기의 최선 응답 | $\max_{p_G}\{-\E_{p_G}[\ln(1-d(\mathbf x))]\}=-\ln(1-d(\mathbf x^\star))$, $\mathbf x^\star=\argmax_{\mathbf x}d(\mathbf x)$ → 한 점으로 붕괴 |
| LSGAN | $E_D=\tfrac12\E_{p_{\text{Data}}}[(d(\mathbf x)-1)^2]+\tfrac12\E_{p(\mathbf z)}[d(\mathbf g(\mathbf z))^2]$, $E_G=\tfrac12\E_{p(\mathbf z)}[(d(\mathbf g(\mathbf z))-1)^2]$ |
| 비포화 손실 | 생성기가 $\frac1{N_{\text{synth}}}\sum_{n\in\text{synth}}\ln d(\mathbf g(\mathbf z_n,\mathbf w),\boldsymbol\phi)$를 최대화; 로짓 기울기 $d$ 대신 $1-d$ |
| 와서스타인 거리 | $W_p(\mu_x,\nu_x)=\big(\inf_{\gamma\in\Pi(\mu_x,\nu_x)}\E_{(\mathbf x,\mathbf y)\sim\gamma}\lVert\mathbf x-\mathbf y\rVert^p\big)^{1/p}$; $\nu_x$가 $\mu_x$를 $\boldsymbol\theta$만큼 평행이동한 분포이면 $W_1(\mu_x,\nu_x)=\lVert\boldsymbol\theta\rVert$, 지지 집합이 겹치지 않을 때 JS는 $\ln2$ |
| WGAN-GP(슬라이드) | $E_{\text{WGAN-GP}}(\mathbf w,\boldsymbol\phi)=-\frac1{N_{\text{real}}}\sum_{n\in\text{real}}\big[\ln d(\mathbf x_n,\boldsymbol\phi)-\eta(\lVert\nabla_{\mathbf x_n}d(\mathbf x_n,\boldsymbol\phi)\rVert^2-1)^2\big]+\frac1{N_{\text{synth}}}\sum_{n\in\text{synth}}\ln d(\mathbf g(\mathbf z_n,\mathbf w),\boldsymbol\phi)$ |
| WGAN-GP(원 논문) | $\E_{p(\mathbf z)}[d(\mathbf g(\mathbf z,\mathbf w),\boldsymbol\phi)]-\E_{p_{\text{Data}}}[d(\mathbf x,\boldsymbol\phi)]+\eta\,\E_{\hat{\mathbf x}}[(\lVert\nabla_{\hat{\mathbf x}}d(\hat{\mathbf x},\boldsymbol\phi)\rVert-1)^2]$ (비평가가 최소화), $\hat{\mathbf x}=\epsilon\mathbf x+(1-\epsilon)\mathbf g(\mathbf z,\mathbf w)$ |
| 전치 합성곱 | 출력 한 변 $(J-1)S+M-2P$; $M=S+2P$이면 $SJ$ ($4\to8\to16\to32\to64$) |
| 조건부 배치 정규화 | $\operatorname{CBN}(h_i)=\gamma_i(\mathbf e)\frac{h_i-\mu_i}{\sqrt{\sigma_i^2+\epsilon}}+\beta_i(\mathbf e)$, $\mathbf e=[\mathbf z_k;\ \mathbf c]$ |
| CycleGAN | $E_{\text{GAN}}(\mathbf w_X,\boldsymbol\phi_X)+E_{\text{GAN}}(\mathbf w_Y,\boldsymbol\phi_Y)+\eta E_{\text{cyc}}(\mathbf w_X,\mathbf w_Y)$ |
| 순환 일관성 | $E_{\text{cyc}}=\frac1{N_X}\sum_{n\in X}\lVert\mathbf g_X(\mathbf g_Y(\mathbf x_n))-\mathbf x_n\rVert_1+\frac1{N_Y}\sum_{n\in Y}\lVert\mathbf g_Y(\mathbf g_X(\mathbf y_n))-\mathbf y_n\rVert_1$ |
| 잠재 공간 | $\mathbf z(t)=(1-t)\mathbf z_a+t\,\mathbf z_b$, $\mathbf z_{\text{new}}=\bar{\mathbf z}_A-\bar{\mathbf z}_B+\bar{\mathbf z}_C$; 중점의 $\E\lVert\tfrac12(\mathbf z_a+\mathbf z_b)\rVert^2=D/2$ |

- 판별기 출력은 “입력이 **훈련 자료에서 왔을** 확률”입니다(시그모이드 유닛 하나). 생성기에는 정답 영상이 없고, 가르치는 신호는 판별기를 거쳐 들어오는 기울기뿐입니다.
- 슬라이드(교재)는 $E$(판별기 최소화, 생성기 최대화), 원 논문은 값 함수 $V=-E$로 $\min_G\max_DV$라 쓰고 최적 판별기에서의 값을 $C(G)=\max_DV(D,G)=-E(p_G,d^\star)$로 적습니다. 같은 게임이며, 이 노트는 슬라이드의 $d,\ \mathbf g,\ E$만 씁니다.
- 조건부 GAN은 판별기에도 $\mathbf c$를 줘야 조건과 영상의 **짝**이 학습됩니다. 드문 병변 영상을 합성해 분류기의 학습 자료를 늘릴 때는 다양성을 따로 확인합니다.
- 모드 붕괴: 판별기를 고정하면 $d$가 가장 큰 한 점에 몰아주는 것이 생성기의 최선입니다(숫자 ‘3’만 만드는 GAN). 판별기가 그 점을 낮추면 다른 한 모드로 옮겨 갈 뿐입니다.
- 기울기 소실: 두 분포가 떨어져 있으면 최적 판별기가 사이에서 가파르게 1 → 0으로 떨어져 표본 근처의 $d$가 평평합니다. 처방은 판별기 $d(\mathbf x)$를 완만한 $\tilde d(\mathbf x)$로 바꾸는 평활화(LSGAN의 실숫값 출력과 제곱오차, 두 표본 모두에 가우시안을 더하는 인스턴스 잡음), 비포화 손실, 와서스타인 거리입니다.
- 비포화 손실: $d\to0$(판별기가 확신을 갖고 거부)에서 원래 목적의 기울기는 0으로 포화하지만 수정 목적의 기울기는 1에 가깝습니다. 크기 비는 $(1-d)/d$입니다.
- WGAN: 지지 집합이 겹치지 않아도 와서스타인 거리는 떨어진 거리에 비례해 생성기가 갈 방향을 알려 줍니다. 비평가의 기울기 노름을 1 근처로 묶는 것이 기울기 벌점입니다.
- DCGAN 생성기: $\mathbf z\in\mathbb R^{100}$ → $4\times4\times1024$ → … → $64\times64\times3$, 판별기는 표준 CNN. BigGAN: 잠재 벡터를 나눠 클래스와 함께 블록마다 넣고(조건부 배치 정규화), 비국소(셀프 어텐션) 블록과 잔차 블록을 씁니다.
- CycleGAN은 짝 없는 두 영상 모음(MR 모음, CT 모음)만으로 $X\to Y$, $Y\to X$ 변환을 배웁니다. 순환 오차는 L1이라 작은 오차에도 꾸준히 벌을 줍니다.
- 잠재 공간에서 매끄럽게 움직이면 영상도 매끄럽게 바뀌고(외우지 않았다는 증거), 특정 방향이 속성 하나에 대응하기도 합니다(분리된 표현).
- 의료: 저선량 CT 잡음 제거에 WGAN(Yang 외 2018), 짝 없는 MR → CT 변환, 조건부 GAN의 드문 병변 합성.

:::warn 자주 틀리는 것
- 부호 관례($E$와 $V=-E$)를 섞는 것. 교재 기호로 생성기는 $E$를 **최대화**합니다.
- $d^\star$와 JS 형태를 실제 학습의 보장으로 읽는 것. 판별기가 모든 함수를 표현하고 매번 끝까지 최적화된다는 이상화이며, 실제로는 수렴 보장이 없습니다. 분포가 겹치지 않으면 JS는 거리와 무관하게 $\ln2$입니다.
- 비포화 손실을 쓰면 더는 영합 게임이 아닙니다. 평형은 같지만 JS 해석은 그대로 적용되지 않습니다.
- 교재 WGAN-GP 식의 $\ln d(\mathbf g(\mathbf z_n,\mathbf w,\boldsymbol\phi))$는 $\ln d(\mathbf g(\mathbf z_n,\mathbf w),\boldsymbol\phi)$로 읽습니다. 원 논문은 로그 없는 비평가 점수와 제곱하지 않은 노름을 쓰고, 진짜·합성 사이의 보간점에서 벌점을 매깁니다.
- 순환 일관성은 해부학적 정확성을 보장하지 않습니다. 목표 영역에 드문 종양을 지우거나 없는 구조를 그려 넣을 수 있어, 짝지은 검증 자료로 정량값을 따로 확인합니다.
- 직선 보간의 가운데는 노름이 약 $1/\sqrt2$배로 줄어 학습 때 거의 뽑히지 않은 영역을 지납니다. 분리된 표현도 저절로 보장되지 않습니다.
:::
` },
        { id: 'u18', label: '18', title: '정규화 흐름', where: 'Bishop §18.1–18.3', secs: ['ch18:18.0'],
          body: R`
:::idea 한 문단 요약
정규화 흐름은 단순한 기저 분포 $p_{\mathbf z}$(표준 가우시안)를 가역 신경망 $\mathbf x=\mathbf f(\mathbf z,\mathbf w)$로 자료 분포로 보내고, 역변환 $\mathbf z=\mathbf g(\mathbf x,\mathbf w)$와 야코비안 행렬식으로 가능도를 **정확히** 계산해 최대가능도로 학습합니다. 조건은 둘, 가역성과 다루기 쉬운 행렬식입니다. 그래서 야코비안이 삼각 행렬이 되게 설계합니다(결합층 RealNVP, 자기회귀 흐름 MAF·IAF). 층을 무한히 잘게 나누면 신경 ODE가 되어, 행렬식 대신 대각합으로 밀도를 추적하고(연속 흐름), 수반 방법으로 기울기를 구하며, 흐름 정합으로 ODE를 풀지 않고 학습합니다.
:::

| 개념 | 식 |
|---|---|
| 변수변환 공식 | $p_{\mathbf x}(\mathbf x\mid\mathbf w)=p_{\mathbf z}(\mathbf g(\mathbf x,\mathbf w))\,\lvert\det\mathbf J(\mathbf x)\rvert$, $J_{ij}=\frac{\partial g_i(\mathbf x,\mathbf w)}{\partial x_j}$ |
| 로그 가능도 | $\ln p(\mathcal D\mid\mathbf w)=\sum_n\{\ln p_{\mathbf z}(\mathbf g(\mathbf x_n,\mathbf w))+\ln\lvert\det\mathbf J(\mathbf x_n)\rvert\}$, $\ln p_{\mathbf z}(\mathbf z)=-\frac D2\ln(2\pi)-\frac12\lVert\mathbf z\rVert^2$ |
| 합성 흐름 | $\mathbf J=\mathbf J^C\mathbf J^B\mathbf J^A$, $\ln\lvert\det\mathbf J\rvert=\ln\lvert\det\mathbf J^A\rvert+\ln\lvert\det\mathbf J^B\rvert+\ln\lvert\det\mathbf J^C\rvert$ |
| 선형 흐름의 한계 | $\mathbf x=\mathbf A\mathbf z+\mathbf b$ → $\mathbf x\sim\N(\mathbf b,\ \mathbf A\mathbf A^T)$ (늘 가우시안) |
| RealNVP 결합층 | $\mathbf x_A=\mathbf z_A$, $\mathbf x_B=\exp(\mathbf s(\mathbf z_A,\mathbf w))\odot\mathbf z_B+\mathbf b(\mathbf z_A,\mathbf w)$ |
| RealNVP 역변환 | $\mathbf z_A=\mathbf x_A$, $\mathbf z_B=\exp(-\mathbf s(\mathbf z_A,\mathbf w))\odot(\mathbf x_B-\mathbf b(\mathbf z_A,\mathbf w))$ |
| RealNVP 행렬식 | $\ln\lvert\det\mathbf J\rvert=-\sum_{i=1}^{D-d}s_i(\mathbf z_A,\mathbf w)$ (하삼각, $O(D)$) |
| 결합 흐름 | $\mathbf x_A=\mathbf z_A$, $\mathbf x_B=\mathbf h(\mathbf z_B,\ \mathbf g(\mathbf z_A,\mathbf w))$ ($\mathbf h$: 결합 함수, $\mathbf g$: 조건자) |
| 자기회귀 흐름 | $x_i=z_i\,\sigma_i(\mathbf x_{1:i-1})+\mu_i(\mathbf x_{1:i-1})$, $\ln\lvert\det\mathbf J\rvert=-\sum_i\ln\sigma_i$, $\ln p(\mathbf x)=\sum_i\ln\N(x_i\mid\mu_i,\sigma_i^2)$ |
| MAF | $x_i=h(z_i,\mathbf g_i(\mathbf x_{1:i-1},\mathbf w_i))$: 밀도 평가 병렬(빠름), 생성 순차(느림) |
| IAF | $x_i=h(z_i,\widetilde{\mathbf g}_i(\mathbf z_{1:i-1},\mathbf w_i))$: 생성 병렬(빠름), 주어진 $\mathbf x$의 밀도 평가 순차(느림) |
| 신경 ODE | $\frac{d\mathbf z(t)}{dt}=\mathbf f(\mathbf z(t),\mathbf w)$, $\mathbf z(T)=\mathbf z(0)+\int_0^T\mathbf f(\mathbf z(t),\mathbf w)\,dt$ |
| 수반 방법 | $\mathbf a(t)=\frac{dL}{d\mathbf z(t)}$, $\frac{d\mathbf a(t)}{dt}=-\mathbf a(t)^T\nabla_{\mathbf z}\mathbf f$, $\nabla_{\mathbf w}L=\int_0^T\mathbf a(t)^T\nabla_{\mathbf w}\mathbf f\,dt$ |
| 순간 변수변환 | $\frac{d\ln p(\mathbf z(t))}{dt}=-\operatorname{Tr}\Big(\frac{\partial\mathbf f}{\partial\mathbf z(t)}\Big)$ |
| 흐름 정합 | $L(\mathbf w)=\E\big[\lVert\mathbf f(\mathbf x_t,t,\mathbf w)-(\mathbf x-\mathbf z)\rVert^2\big]$, $\mathbf x_t=(1-t)\mathbf z+t\mathbf x$ |

- 세 모델의 가능도: GAN은 계산 불가, VAE는 하한(ELBO)만, 흐름은 정확합니다. 최대가능도로 학습하므로 모드 붕괴의 위험이 없고, 전단사라 $\mathbf x\leftrightarrow\mathbf z$를 정보 손실 없이 오갑니다.
- 전단사가 되려면 잠재 차원이 자료 차원 $D$와 같아야 합니다($256\times256$ 영상이면 65,536차원). VAE 같은 압축 효과는 없습니다.
- 일반 행렬식은 약 $D^3$($D=65{,}536$이면 약 $2.8\times10^{14}$), 삼각 행렬은 대각 원소의 곱으로 $D$번이면 됩니다. 대각선 아래 원소는 결과에 영향이 없습니다.
- RealNVP의 $\mathbf s,\mathbf b$는 가역일 필요가 없습니다. 순변환에서도 역변환에서도 같은 입력 $\mathbf z_A=\mathbf x_A$에서 앞으로 한 번 계산될 뿐입니다. 배율을 $\exp(\mathbf s)$로 두면 늘 양수이고 로그 행렬식이 $-\sum_is_i$로 단순해집니다.
- 결합층 하나는 $\mathbf z_A$를 그대로 복사하므로, 두 부분의 역할을 바꾼 층을 번갈아 쌓아야 모든 성분이 변환됩니다.
- 자기회귀 흐름으로 구한 밀도는 연쇄 법칙의 조건부 곱과 정확히 같습니다(15단원의 자기회귀 분해).
- IAF가 느린 것은 **외부에서 주어진** $\mathbf x$의 밀도입니다. 자기가 만든 표본의 밀도는 빠르므로 VAE의 사후분포 근사나 증류의 학생에 씁니다.
- 잔차 블록 $\mathbf z^{(t+1)}=\mathbf z^{(t)}+\mathbf f(\mathbf z^{(t)},\mathbf w)$는 보폭 1인 오일러 방법이고, 신경 ODE는 그 연속 극한입니다. 수반 방정식은 $t=T$에서 0으로 거꾸로 풉니다.
- 연속 흐름은 삼각 구조 같은 제약이 필요 없고(대각합은 어떤 야코비안이든 정의) 가역성도 저절로 보장되지만, 최대가능도 학습에는 단계마다 ODE를 풀어야 해 비쌉니다. 대각합은 $\E_{\boldsymbol\epsilon}[\boldsymbol\epsilon^T\mathbf A\boldsymbol\epsilon]$로 어림하기도 합니다.
- 흐름 정합은 직선 경로의 속도를 회귀로 맞혀 ODE 풀이 없이 학습합니다. 최적 속도장은 $\E[\mathbf x-\mathbf z\mid\mathbf x_t]$이고, 정규화 흐름을 확산 모델에 가깝게 만듭니다.
- 의료: 정상 영상만으로 밀도를 학습하고 $\ln p(\mathbf x)$가 낮은 영상을 이상으로 표시하는 이상 탐지(아래 함정 주의).

:::warn 자주 틀리는 것
- 야코비안의 방향. 공식의 $\mathbf J$는 **역변환** $\mathbf g$(자료 → 잠재)의 것이고 행렬식을 곱합니다. 생성 방향 $\partial\mathbf f/\partial\mathbf z$를 쓰면 나눠야 합니다: $\det(\partial\mathbf g/\partial\mathbf x)=1/\det(\partial\mathbf f/\partial\mathbf z)$.
- 기호 $\mathbf g$의 두 뜻. 결합 흐름의 $\mathbf g(\mathbf z_A,\mathbf w)$는 조건자이고, 역변환 $\mathbf g=\mathbf f^{-1}$과 다른 함수입니다.
- $\mu_i,\sigma_i$가 $x_i$ 자신이나 뒤의 변수에 조금이라도 의존하면 삼각 구조가 깨집니다. $\sigma_i$는 양수여야 하므로 $\sigma_i=\exp(\alpha_i)$로 둡니다.
- 슬라이드의 $\mathbf z(T)=\int_0^T\mathbf f\,dt$에는 초기값 $\mathbf z(0)$이 빠져 있습니다. 수반 기울기 식의 마이너스는 적분을 $T$에서 0으로 거꾸로 쓸 때의 부호입니다($-\int_T^0=\int_0^T$).
- 정확한 가능도가 곧 좋은 이상 탐지기는 아닙니다. CIFAR-10으로 학습한 흐름이 더 단순한 SVHN 영상에 더 높은 가능도를 주기도 합니다(Nalisnick 등 2019).
- 흐름 정합은 가능도를 직접 최대화하지 않습니다. 그래도 학습 뒤에는 순간 변수변환 공식으로 정확한 가능도를 계산할 수 있습니다.
:::
` },
        { id: 'u19', label: '19', title: '오토인코더와 변분 오토인코더', where: 'Bishop §19.1–19.2', secs: ['ch19:19.1'],
          body: R`
:::idea 한 문단 요약
오토인코더는 입력 자신을 목표로 재구성 오차를 줄이는 망입니다. 선형이면 PCA의 주부분공간을, 깊으면 휘어진 저차원 구조를, 활성에 L1 벌점을 주면 희소 코드를, 오염된 입력에서 원본을 되살리게 하면 잡음 섞인 밀도의 **점수**를, 패치를 크게 가리고 맞히게 하면 좋은 표현(MAE)을 배웁니다. 그러나 점으로 찍은 잠재 공간에는 빈 곳이 있어 그대로는 생성 모델이 못 됩니다. VAE는 인코더가 분포 $q(\mathbf z\mid\mathbf x,\boldsymbol\phi)$를 내게 하고, 계산할 수 없는 가능도 대신 ELBO(= 재구성 − KL)를 최대화하며, 분할 상환 추론과 재매개변수화로 역전파 학습합니다. 생성은 $\mathbf z\sim\N(\mathbf 0,\mathbf I)$를 디코더에 넣는 것입니다.
:::

| 개념 | 식 |
|---|---|
| 재구성 오차 | $E(\mathbf w)=\frac12\sum_{n=1}^N\lVert\mathbf y(\mathbf x_n,\mathbf w)-\mathbf x_n\rVert^2$ (병목 $M<D$) |
| 선형 AE = PCA | $\mathbf y(\mathbf x)=\bar{\mathbf x}+\mathbf U_M\mathbf U_M^T(\mathbf x-\bar{\mathbf x})$, $E_{\min}=\frac N2\sum_{i=M+1}^D\lambda_i$ |
| 깊은 AE | $\mathbf z=\mathbf F_1(\mathbf x)$, $\mathbf y=\mathbf F_2(\mathbf F_1(\mathbf x))$, $\mathbf F_1:\mathbb R^D\to\mathbb R^M$, $\mathbf F_2:\mathbb R^M\to\mathbb R^D$ |
| 희소 AE | $\widetilde E(\mathbf w)=E(\mathbf w)+\lambda\sum_{k=1}^K\lvert z_k\rvert$ (가중치가 아니라 **활성**에 벌점) |
| 디노이징 AE | $E(\mathbf w)=\sum_n\lVert\mathbf y(\widetilde{\mathbf x}_n,\mathbf w)-\mathbf x_n\rVert^2$; 마스킹 잡음(비율 $\nu$를 0으로) 또는 $\widetilde{\mathbf x}=\mathbf x+\sigma\boldsymbol\epsilon$ |
| 점수 함수 | $\mathbf s(\mathbf x)=\nabla_{\mathbf x}\ln p(\mathbf x)$ (정규화 상수와 무관) |
| 디노이징과 점수 | $\mathbf y^\star(\widetilde{\mathbf x})=\E[\mathbf x\mid\widetilde{\mathbf x}]=\widetilde{\mathbf x}+\sigma^2\nabla_{\widetilde{\mathbf x}}\ln p_\sigma(\widetilde{\mathbf x})$ (트위디 공식) |
| MAE 손실 | $E=\frac1{\lvert\mathcal M\rvert P}\sum_{i\in\mathcal M}\lVert\hat{\mathbf x}_i-\mathbf x_i\rVert^2$ (가린 패치만) |
| 잠재 변수 모델 | $p(\mathbf x\mid\mathbf w)=\int p(\mathbf x\mid\mathbf z,\mathbf w)\,p(\mathbf z)\,d\mathbf z$ (다룰 수 없음) |
| ELBO | $\mathcal L(\mathbf w,\boldsymbol\phi)=\ln p(\mathbf x\mid\mathbf w)-D_{\mathrm{KL}}\big(q(\mathbf z\mid\mathbf x,\boldsymbol\phi)\Vert p(\mathbf z\mid\mathbf x,\mathbf w)\big)\le\ln p(\mathbf x\mid\mathbf w)$ |
| 재구성 − KL | $\mathcal L(\mathbf w,\boldsymbol\phi)=\E_{q(\mathbf z\mid\mathbf x,\boldsymbol\phi)}[\ln p(\mathbf x\mid\mathbf z,\mathbf w)]-D_{\mathrm{KL}}\big(q(\mathbf z\mid\mathbf x,\boldsymbol\phi)\Vert p(\mathbf z)\big)$ |
| 가우시안 인코더 | $q(\mathbf z\mid\mathbf x,\boldsymbol\phi)=\prod_{j=1}^M\N\big(z_j\mid\mu_j(\mathbf x,\boldsymbol\phi),\ \sigma_j^2(\mathbf x,\boldsymbol\phi)\big)$ |
| 재매개변수화 | $\mathbf z=\boldsymbol\sigma(\mathbf x,\boldsymbol\phi)\odot\boldsymbol\epsilon+\boldsymbol\mu(\mathbf x,\boldsymbol\phi)$, $\boldsymbol\epsilon\sim\N(\mathbf 0,\mathbf I)$; $\nabla_{\boldsymbol\phi}\E_q[f(\mathbf z)]\approx\frac1L\sum_l\nabla_{\boldsymbol\phi}f(\boldsymbol\sigma\odot\boldsymbol\epsilon^{(l)}+\boldsymbol\mu)$ |
| 가우시안 KL | $D_{\mathrm{KL}}\big(\prod_j\N(z_j\mid\mu_j,\sigma_j^2)\Vert\N(\mathbf z\mid\mathbf 0,\mathbf I)\big)=\frac12\sum_{j=1}^M(\mu_j^2+\sigma_j^2-\ln\sigma_j^2-1)$ |
| 가우시안 디코더 | $-\ln p(\mathbf x\mid\mathbf z,\mathbf w)=\frac1{2s^2}\lVert\mathbf x-\mathbf y(\mathbf z,\mathbf w)\rVert^2+\frac D2\ln(2\pi s^2)$ → VAE 손실 = 재구성 오차 + KL 규제 |

- 선형 오토인코더는 주부분공간까지만 찾습니다. $\mathbf W^{(1)}\to\mathbf C\mathbf W^{(1)}$, $\mathbf W^{(2)}\to\mathbf W^{(2)}\mathbf C^{-1}$로 바꿔도 출력이 같아, 은닉 유닛은 서로 직교하거나 분산 순으로 놓이지 않습니다.
- 깊은 오토인코더는 비볼록이라 국소 최솟값과 외우기의 위험이 있고, 잠재 공간의 어느 점이 의미 있는 자료로 디코딩되는지 보장하지 않습니다.
- 디노이징 오토인코더는 잡음 섞인 밀도 $p_\sigma$의 점수를 근사합니다. $\sigma$가 작으면 $p$에 가깝지만 먼 곳의 정보가 없고, 크면 멀리서도 방향을 알려 주지만 흐려진 밀도입니다. 확산 모델이 여러 잡음 수준을 함께 쓰는 이유입니다.
- MAE는 영상의 공간적 중복이 커서 패치의 약 75%를 가립니다(BERT는 15%). 가린 패치는 인코더에 넣지 않아 ViT 인코더의 계산이 크게 줍니다($196\to49$토큰이면 어텐션 점수 행렬이 16배 작음). 디코더는 가볍게 두고 학습 뒤 버립니다.
- VAE의 세 아이디어: ELBO(계산 가능한 목적), 분할 상환 추론(인코더 하나가 모든 자료점의 사후분포를 근사), 재매개변수화(표본 추출을 결정론적 변환 + 잡음으로).
- 사전분포에서 뽑는 몬테카를로로 가능도를 추정하면 거의 모든 표본이 기여하지 못합니다(1차원 예에서 약 3.4%, 차원마다 곱해짐). 그래서 “이 $\mathbf x$를 만들었을 법한 $\mathbf z$”를 알려 주는 인코더가 필요합니다.
- 분할 상환: 점마다 따로 두면 변분 모수가 $2MN$개로 자료와 함께 늘지만, 인코더의 크기는 자료 수와 무관합니다. 대가로 하한이 조금 더 느슨합니다.
- ELBO 최적화는 $\boldsymbol\phi$로 KL 틈을 줄이고 $\mathbf w$로 하한을 올리는 것입니다. EM과 달리 틈이 0이 되지 않아, 하한이 올라도 로그 가능도가 올랐다는 보장은 없습니다.
- 생성할 때는 인코더를 쓰지 않습니다. KL 항 덕분에 코드들이 사전분포 근처를 빈틈없이 채우므로 $\mathbf z\sim\N(\mathbf 0,\mathbf I)$이 빈 곳에 떨어질 일이 적습니다.
- 의료: 정상 영상만으로 학습한 VAE의 재구성 오차나 ELBO로 이상을 찾는 비지도 이상 탐지, 레이블 없는 영상으로 MAE 사전 학습 후 적은 레이블로 미세 조정, (저선량, 표준 선량) 쌍의 복원망은 실제 잡음을 쓰는 디노이징 오토인코더입니다.

:::warn 자주 틀리는 것
- 편향 없이 선형 오토인코더를 쓰면 공분산이 아니라 중심화하지 않은 2차 모멘트의 고유벡터로 사영되어 PCA와 어긋납니다.
- 희소 오토인코더에서 활성을 $1/c$로 줄이고 디코더 가중치를 $c$배 키우면 출력은 같고 벌점만 줄어듭니다. 디코더 가중치에 감쇠를 주거나 노름을 고정합니다.
- MAE의 손실에 보이는 패치까지 넣는 것(베끼기 문제가 됨).
- ELBO의 KL은 $D_{\mathrm{KL}}(q\Vert p)$, 곧 근사 분포 $q$에 대한 기댓값입니다. 두 모델의 ELBO 비교는 하한의 비교이고, 틈은 모델마다 다를 수 있습니다.
- 인코더가 $\sigma^2$를 그대로 내면 음수가 될 수 있어 $s=\ln\sigma^2$를 내고 $\sigma=\exp(s/2)$로 씁니다. 이산 잠재 변수에는 재매개변수화를 그대로 쓸 수 없습니다.
- 디코더 분산 $s^2$가 크면 KL이 우세해 흐릿한 출력, 작으면 선명하지만 잠재 공간이 덜 규제됩니다. VAE 영상이 흐릿해지기 쉬운 한 이유입니다.
:::
` },
        { id: 'u20', label: '20', title: '확산 모델', where: 'Bishop §20.1–20.4', secs: ['ch20:20.0'],
          body: R`
:::idea 한 문단 요약
확산 모델(DDPM)은 인코더가 고정된 계층적 VAE입니다. 순방향 인코더가 가우시안 잡음을 조금씩 더해 영상을 순수한 잡음으로 만들고(확산 커널로 어느 시점이든 한 번에 건너뜀), 디코더는 그 과정을 한 걸음씩 거꾸로 밟는 법을 배웁니다. ELBO를 정리하면 손실은 “$\mathbf z_t$에 섞인 잡음 전체를 맞히는” 제곱오차 하나이고, 생성은 $\mathbf z_T\sim\N(\mathbf z_T\mid\mathbf 0,\mathbf I)$에서 $T$번 잡음을 걷어 내는 것입니다. 잡음 예측은 곧 점수(로그 밀도의 기울기)의 추정이며, 점수에 분류기의 기울기를 더하거나 조건부·무조건 예측을 섞으면 조건에 맞는 영상을 만듭니다(유도 확산). 학습은 안정적이고 품질은 GAN 이상이지만 생성이 느립니다.
:::

| 개념 | 식 |
|---|---|
| 순방향 한 단계 | $\mathbf z_t=\sqrt{1-\beta_t}\,\mathbf z_{t-1}+\sqrt{\beta_t}\,\boldsymbol\epsilon_t$, $q(\mathbf z_t\mid\mathbf z_{t-1})=\N\big(\mathbf z_t\mid\sqrt{1-\beta_t}\,\mathbf z_{t-1},\ \beta_t\mathbf I\big)$ |
| 확산 커널 | $q(\mathbf z_t\mid\mathbf x)=\N\big(\mathbf z_t\mid\sqrt{\alpha_t}\,\mathbf x,\ (1-\alpha_t)\mathbf I\big)$, $\alpha_t=\prod_{\tau=1}^t(1-\beta_\tau)$; $\mathbf z_t=\sqrt{\alpha_t}\,\mathbf x+\sqrt{1-\alpha_t}\,\boldsymbol\epsilon_t$ |
| 조건부 역방향 분포 | $q(\mathbf z_{t-1}\mid\mathbf z_t,\mathbf x)=\N\big(\mathbf z_{t-1}\mid\mathbf m_t(\mathbf x,\mathbf z_t),\ \sigma_t^2\mathbf I\big)$ |
| 그 평균과 분산 | $\mathbf m_t=\frac{(1-\alpha_{t-1})\sqrt{1-\beta_t}\,\mathbf z_t+\sqrt{\alpha_{t-1}}\,\beta_t\,\mathbf x}{1-\alpha_t}$, $\sigma_t^2=\frac{\beta_t(1-\alpha_{t-1})}{1-\alpha_t}$ ($\alpha_0=1$) |
| 역방향 디코더 | $p(\mathbf z_{t-1}\mid\mathbf z_t,\mathbf w)=\N\big(\mathbf z_{t-1}\mid\boldsymbol\mu(\mathbf z_t,\mathbf w,t),\ \beta_t\mathbf I\big)$, $p(\mathbf z_T)=\N(\mathbf z_T\mid\mathbf 0,\mathbf I)$ |
| ELBO의 분해 | $\mathcal L(\mathbf w)=$ 재구성 항 $\int q(\mathbf z_1\mid\mathbf x)\ln p(\mathbf x\mid\mathbf z_1,\mathbf w)\,\mathrm d\mathbf z_1$ − 일관성 항 $\sum_{t=2}^T\int\KL\big(q(\mathbf z_{t-1}\mid\mathbf z_t,\mathbf x)\Vert p(\mathbf z_{t-1}\mid\mathbf z_t,\mathbf w)\big)q(\mathbf z_t\mid\mathbf x)\,\mathrm d\mathbf z_t$ + 상수 |
| 잡음 예측 손실 | $\mathcal L(\mathbf w)=\sum_{t=1}^T\big\lVert\mathbf g\big(\sqrt{\alpha_t}\,\mathbf x+\sqrt{1-\alpha_t}\,\boldsymbol\epsilon_t,\ \mathbf w,\ t\big)-\boldsymbol\epsilon_t\big\rVert^2$ (최소화할 제곱오차; ELBO의 단계 $t$ 항에서 가중치 $\frac{\beta_t}{2(1-\alpha_t)(1-\beta_t)}$를 버림) |
| 원본 추정 | $\hat{\mathbf x}=\frac{\mathbf z_t-\sqrt{1-\alpha_t}\,\mathbf g}{\sqrt{\alpha_t}}$ (잡음 예측 ↔ 원본 예측) |
| 표본 생성 한 단계 | $\mathbf z_{t-1}=\boldsymbol\mu+\sqrt{\beta_t}\,\boldsymbol\epsilon$, $\boldsymbol\mu(\mathbf z_t,\mathbf w,t)=\frac1{\sqrt{1-\beta_t}}\Big\{\mathbf z_t-\frac{\beta_t}{\sqrt{1-\alpha_t}}\,\mathbf g(\mathbf z_t,\mathbf w,t)\Big\}$; $t=1$에서는 잡음 없이 $\mathbf x=\boldsymbol\mu(\mathbf z_1,\mathbf w,1)$ |
| 랑주뱅 동역학 | $\mathbf z^{(\tau+1)}=\mathbf z^{(\tau)}+\eta\,\nabla_{\mathbf z}\ln p(\mathbf z^{(\tau)})+\sqrt{2\eta}\,\boldsymbol\epsilon^{(\tau)}$ |
| 점수와 잡음 예측 | $\mathbf s(\mathbf z_t,\mathbf w,t)=-\frac{\mathbf g(\mathbf z_t,\mathbf w,t)}{\sqrt{1-\alpha_t}}$, 목표 $\nabla_{\mathbf z_t}\ln q(\mathbf z_t\mid\mathbf x)=-\frac{\boldsymbol\epsilon_t}{\sqrt{1-\alpha_t}}$ |
| SDE | $\mathrm d\mathbf z=-\tfrac12\beta(t)\,\mathbf z\,\mathrm dt+\sqrt{\beta(t)}\,\mathrm d\mathbf v$; 역방향 SDE와 확률 흐름 ODE는 점수만 알면 풂 |
| 분류기 유도 | $\operatorname{score}(\mathbf x,\mathbf c,\lambda)=\nabla_{\mathbf x}\ln p(\mathbf x)+\lambda\,\nabla_{\mathbf x}\ln p(\mathbf c\mid\mathbf x)$ |
| 분류기 없는 유도 | $\lambda\,\nabla_{\mathbf x}\ln p(\mathbf x\mid\mathbf c)+(1-\lambda)\,\nabla_{\mathbf x}\ln p(\mathbf x)$, $\tilde{\mathbf g}=\lambda\,\mathbf g(\mathbf z_t,\mathbf w,t,\mathbf c)+(1-\lambda)\,\mathbf g(\mathbf z_t,\mathbf w,t,\varnothing)$ |

- 네 생성 모델은 디코더를 배우는 방법이 다릅니다: 적대적 학습(GAN), ELBO(VAE), 정확한 가능도(흐름), 점진적 잡음 추가를 거꾸로(확산).
- 확산 모델의 인코더(순방향 과정)는 **고정**되어 학습하지 않고, 잠재 변수 $\mathbf z_t$는 $\mathbf x$와 **같은 차원**입니다.
- $\mathbf z_{t-1}$의 공분산이 $\mathbf I$이면 $\mathbf z_t$도 $\mathbf I$입니다(분산 보존). $\alpha_T\to0$이면 $q(\mathbf z_T\mid\mathbf x)=\N(\mathbf z_T\mid\mathbf 0,\mathbf I)$로 $\mathbf x$와 무관해집니다.
- 확산 커널 덕분에 학습 때 아무 시점의 $\mathbf z_t$를 $\mathbf x$에서 바로 뽑습니다. 학습 알고리즘: $\mathbf x$를 뽑고, $t\sim\{1,\dots,T\}$를 고르게, $\boldsymbol\epsilon\sim\N(\boldsymbol\epsilon\mid\mathbf 0,\mathbf I)$을 뽑아 $\mathbf z_t$를 만들고 $\lVert\mathbf g(\mathbf z_t,\mathbf w,t)-\boldsymbol\epsilon\rVert^2$로 한 걸음.
- $q(\mathbf z_{t-1}\mid\mathbf z_t,\mathbf x)$는 정답 $\mathbf x$가 있어야 계산되므로 학습 때 “정답 역방향 단계”를 정할 뿐이고, 생성에는 학습한 $p(\mathbf z_{t-1}\mid\mathbf z_t,\mathbf w)$를 씁니다.
- 망 하나가 시점 $t$를 입력(사인파 부호화)으로 받아 모든 단계를 맡고, 영상 생성에는 U-Net을 흔히 씁니다.
- 단순화한 손실은 ELBO 가중치를 버려 잡음 많은 단계(영상의 큰 구조)에 학습을 더 씁니다. 잡음을 맞히게 하는 이유는 목표의 크기가 모든 $t$에서 같아(평균 0, 분산 1) 다루기 쉽기 때문입니다.
- 생성 비용: 한 번 통과에 20 ms인 망으로 $T=1000$이면 20 s, GAN의 약 1000배입니다. 단계끼리는 병렬로 돌릴 수 없습니다.
- 점수는 정규화 상수를 몰라도 정해집니다. 잡음 제거 점수 매칭은 계산 가능한 조건부 점수를 목표로 쓰지만, 망이 배우는 최적해는 주변분포의 점수 $\nabla\ln q(\mathbf z_t)$입니다.
- 잡음이 작으면 밀도가 낮은 곳의 점수가 부정확하고, 크면 원래 분포에서 멀어집니다. 그래서 여러 잡음 수준을 씁니다.
- 유도: $\lambda=0$은 무조건, $\lambda=1$은 정확한 조건부 분포, $\lambda>1$은 조건을 강조합니다. 분류기 없는 유도는 학습 때 10–20%의 조건을 $\varnothing$으로 바꿔 넣고, 생성 때 단계마다 망을 두 번 통과시킵니다.
- 조건의 종류: 문장(트랜스포머 인코더 + 교차 어텐션), 영상(초해상도·인페인팅), 잠재 확산(오토인코더의 작은 잠재 공간에서 확산, Stable Diffusion).
- 의료: 저선량 CT·PET 잡음 제거, 언더샘플링 MRI 복원, MR → CT 변환, 드문 질환 합성. 대부분 측정한 영상을 조건으로 준 조건부 확산이며, 없는 구조를 만드는 환각을 정량적으로 검증해야 합니다.

:::warn 자주 틀리는 것
- $\beta_t$는 **분산**입니다. 공분산 자리에는 $\beta_t\mathbf I$, 표본식에는 $\sqrt{\beta_t}\,\boldsymbol\epsilon_t$, 평균은 $\mathbf z_{t-1}$이 아니라 $\sqrt{1-\beta_t}\,\mathbf z_{t-1}$입니다.
- 교재의 $\alpha_t$는 **누적곱**입니다. DDPM 원 논문과 많은 구현은 이것을 $\bar\alpha_t$로, 한 단계 값 $1-\beta_t$를 $\alpha_t$로 씁니다.
- $\mathbf g$가 맞히는 것은 그 단계에 새로 더한 잡음이 아니라 $\mathbf x$에서 $\mathbf z_t$까지 **누적된 잡음 전체**입니다(교재가 같은 기호 $\boldsymbol\epsilon_t$를 씀).
- 학습의 $\boldsymbol\epsilon$(정답 잡음)과 생성의 $\boldsymbol\epsilon$(새로 더하는 잡음)은 다릅니다. 마지막이 아닌 단계에서 새 잡음을 빼먹으면 다양성이 사라지고 흐린 표본이 나옵니다.
- 역방향 단계가 가우시안이라는 것은 $\beta_t$가 작을 때의 근사입니다. 단계를 확 줄이면 참 역방향 분포가 다봉이 됩니다.
- 기호 $\mathcal L(\mathbf w)$의 두 뜻. ELBO의 $\mathcal L(\mathbf w)$는 **최대화할** 하한이고, 슬라이드 15가 같은 기호로 쓴 잡음 예측 손실 $\mathcal L(\mathbf w)$는 **최소화할** 제곱오차라 부호가 반대입니다.
- ELBO 최대화는 가능도 최대화와 같지 않습니다. $q$가 고정이라 틈을 $q$ 쪽에서 줄일 수 없습니다. 유도 척도 $\lambda$도 클수록 좋은 것이 아닙니다(다양성 상실, 과포화).
:::
` },
      ] },
  );
})();
