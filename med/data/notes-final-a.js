/* 요약 노트 — 기말고사 대비 세트(★, 맨 앞): 중간고사 복기본의 출제 유형에 맞춰 15–20단원을 다시 정리합니다.
   이 파일은 세트와 0(출제 유형)·15·16·17 항목을 만들고, notes-final-b.js가 18·19·20 항목을 덧붙입니다. */
window.EM = window.EM || { chapters: [], exams: [] };
EM.notes = EM.notes || [];
(function () {
  const R = String.raw;
  EM.notes.unshift({
    id: 'fx', mark: '★', title: '기말고사 대비 요약 노트', short: '기말 대비', meta: '15–20단원 · 중간고사 출제 유형에 맞춘 시험 직전 정리',
    intro: R`
:::tip 이 세트를 쓰는 법
1. 중간고사는 강의 자료에 **그대로 있는** 그림·수식·목록을 다시 묻고 짧게 답하게 했습니다. 기말(15–20단원)도 같은 방식일 가능성이 높으므로, 이 세트는 단원마다 그 유형대로 나눴습니다: **써야 할 수식 → 그림 문제 → 이유를 쓰는 문제 → 목록 문제 → 짧은 유도 → 빈칸 예상**.
2. 먼저 「0 중간고사 출제 유형과 기말 예상」에서 어떤 유형이 어디서 나올지 보고, 단원 항목(15–20)으로 내려가세요.
3. 수식 표는 오른쪽 칸을 가리고 왼쪽 개념만 보고 써 봅니다. 그림은 라벨을 가리고 빈칸의 답을 말해 봅니다.
4. 빈칸 예상 상자는 문제만 보입니다. 답을 쓴 뒤 “풀이 보기”를 눌러 맞춰 보세요.
5. 기호는 단원 본문의 표기 그대로입니다. 답안에도 같은 기호를 쓰고, 기호의 뜻을 한 줄 덧붙이면 부분 점수를 지킵니다.
6. 개념이 기억나지 않으면 항목 끝 “관련 개념 정리”의 링크로 단원 본문에 갑니다. 단원 전체를 한 쪽으로 줄인 요약은 아래 E·F·G 세트에 있습니다.
:::
`,
    problems: [
      { id: 'pattern', label: '0', title: '중간고사 출제 유형과 기말 예상', where: '중간고사 복기본 · 15–20단원', secs: [],
        body: R`
:::idea 한 문단 요약
중간고사 11문항은 모두 강의 자료의 그림·수식·목록을 **그대로** 다시 물었고, 답은 한 줄에서 열 줄 사이였습니다. 새 문제를 푸는 힘보다 “자료의 그 그림, 그 식, 그 목록을 정확히 재현하는가”를 본 셈입니다. 기말도 같은 틀이라면 단원마다 핵심 그림의 라벨, 상자에 든 식, 번호 매긴 목록, 그리고 5–10줄짜리 유도 몇 개를 정확히 외워 두는 것이 가장 효율적입니다.
:::

### 중간고사 문항과 유형

| 번호 | 물은 것 | 유형 | 출처 단원 |
|---|---|---|---|
| 1 | 엔트로피 벤 다이어그램의 교집합 칸 → $\mathrm I[\mathbf x,\mathbf y]$ | 그림의 빈칸 채우기 | 05 |
| 2 | ReLU, Leaky ReLU, tanh 그리기 | 함수 그래프 그리기 | 07 |
| 3 | 배치 정규화의 $\tilde a_{ni}=\gamma_i\hat a_{ni}+\beta_i$가 정규화를 상쇄하지 않으면서 성능을 높이는 이유 | 이유 한 문단 | 09 |
| 4 | 최대 언풀링: 기록한 최대 위치로 맨 오른쪽 격자 채우기 | 그림에 숫자 채우기 | 14 |
| 5 | 이진 분류의 교차 엔트로피 $E(\mathbf w)=-\sum_{n=1}^N\{t_n\ln y_n+(1-t_n)\ln(1-y_n)\}$ | 수식 쓰기 | 07 |
| 6 | AdaGrad: $r_i^{(\tau)}$의 식을 주고 갱신식 쓰기 | 수식 짝 완성 | 08 |
| 7 | L1·L2 제약 영역과 오차 등고선을 그리고 L1이 희소해를 주는 이유 | 그리기 + 이유 | 11 |
| 8 | CNN의 장점 네 가지 중 하나를 비운 목록(두 번 출제) | 목록 회상 | 13 |
| 9 | 가우시안 로그가능도에서 $\mu_{\text{ML}}$, $\sigma^2_{\text{ML}}$ 구하기 | 짧은 유도 | 04 |
| 10 | $\mathrm{KL}(p\Vert q)\ge0$ 증명($-\ln x$는 볼록, 옌센) | 짧은 증명 | 05 |
| 11 | 보너스: Adam 갱신(10점), 영평균 가우시안 사전 = L2 규제와 $\lambda=\sigma^2/s^2$(20점) | 여러 줄 갱신식, 동치 유도 + 상수 | 08·06 |

### 유형별 기말 예상

| 유형 | 중간 | 기말에서 가장 그럴듯한 짝 |
|---|---|---|
| 그림의 빈칸 채우기 | 1, 4 | 15 어텐션 흐름도($\mathbf Q\mathbf K^T$ → $\div\sqrt{D_k}$ → 행마다 소프트맥스 → $\times\mathbf V$), 트랜스포머 층의 add & norm, 인과 마스크 행렬의 0 칸 · 16 U-Net의 크기($572^2\to388^2$), Dice 벤 다이어그램의 TP·FP·FN, DnCNN의 $\hat x=y-\hat\varepsilon$ · 17 GAN 구조($\mathbf z$, 생성기, 판별기, $t$), DCGAN 크기, CycleGAN의 두 경로 · 18 결합층의 정·역방향 도식 · 19 VAE의 인코더–디코더와 재매개변수화 · 20 순방향·역방향 사슬 |
| 함수 그래프 그리기 | 2, 7 | 17 두 밀도와 $d^\star(x)$, $-\ln d$와 $\ln(1-d)$, 거리 $\theta$에 따른 JS와 $W_1$ · 16 $\gamma$별 초점 손실 곡선 · 15 사인파 위치 부호화, 온도별 소프트맥스 분포 |
| 이유 한 문단 | 3, 7 | 15 $\sqrt{D_k}$로 나누는 이유, 위치 부호화를 더하는 이유, 멀티헤드 · 16 Dice·초점 손실을 쓰는 이유, N2N이 통하는 이유 · 17 비포화 손실, 와서스타인 거리, 순환 일관성 · 18 결합층의 행렬식이 싼 이유, MAF와 IAF의 속도 · 19 재매개변수화 기법 · 20 잡음을 예측하는 이유, 분류기 없는 유도 |
| 수식 쓰기·짝 완성 | 5, 6, 11(1) | 15 스케일드 점곱 어텐션, 멀티헤드, 트랜스포머 층, 위치 부호화 · 16 CE·BCE·Dice·초점·Tversky·PSNR·SSIM, N2N · 17 $E_{\text{GAN}}$과 교대 갱신, $d^\star$, 순환 일관성 오차 · 18 변수변환 공식, 결합층 · 19 ELBO, 재매개변수화, 가우시안 KL · 20 확산 커널, 잡음 예측 손실, 표본 생성 한 단계 |
| 목록 회상 | 8 | 15 좋은 위치 부호화의 네 조건, 트랜스포머의 세 구조 · 16 복원의 다섯 과제, U-Net의 세 부분, nnU-Net의 네 가지 설정 · 17 GAN의 세 구성 요소, 학습 불안정의 처방 · 18 정규화 흐름의 두 조건(가역성, 다루기 쉬운 야코비안 행렬식) · 20 학습·표본 생성 알고리즘의 단계 |
| 짧은 유도·증명 | 9, 10, 11(2) | 17 $d^\star$와 $\ln4-2\,\mathrm{JS}$ · 16 Dice ↔ IoU, N2N = N2C, 포아송 손실과 $\alpha=1/K$ · 15 $\operatorname{var}[\mathbf q^T\mathbf k]=D_k$, 어텐션의 볼록 결합 · 18 1차원 변수변환 · 19 ELBO 분해와 가우시안 KL · 20 확산 커널(귀납법), 사후 평균 |

**중간 11(2)의 짝: “동치를 보이고 상수를 다른 기호로”.** 중간에는 MAP = L2 규제를 보이고 $\lambda$를 $\sigma, s$로 썼습니다. 기말에서 같은 꼴은 보간 Noise2Noise의 $\alpha=1/K$, 클래스 가중치 $w_c=N/(C\,N_c)$, Tversky의 $\alpha=\beta=\tfrac12$(Dice)·$\alpha=\beta=1$(IoU), GAN 평형의 $d^\star=\tfrac12$와 최댓값 $\ln4$, 멀티헤드 모수 $4D^2$와 층당 $12D^2$입니다.

### 유형별로 다시 볼 곳
- **그림의 빈칸** [[ch15:12.1b|어텐션 흐름도]] · [[ch16:16.5|U-Net]] · [[ch17:17.1|GAN 구조]] · [[ch18:18.1|결합층]] · [[ch19:19.2d|재매개변수화]] · [[ch20:20.1|순방향 사슬]]
- **그래프** [[ch17:17.1c|최적 판별기]] · [[ch17:17.1f|비포화 손실]] · [[ch17:17.1g|와서스타인 거리]] · [[ch16:16.6|초점 손실]]
- **이유** [[ch15:12.1d|위치 부호화]] · [[ch16:16.9|Noise2Noise]] · [[ch18:18.2b|MAF와 IAF]] · [[ch20:20.4|유도 확산]]
- **짧은 유도** [[ch19:19.2b|ELBO]] · [[ch20:20.1b|확산 커널]] · [[ch18:18.0b|변수변환 공식]]

:::tip 시험장 전략
- **수식 문제**: 식 옆에 기호의 뜻을 한 줄 적습니다($D_k$: 키 차원, $\mathbf z_n\sim p(\mathbf z)$ 등). 교재의 $E$와 원 논문의 $V=-E$처럼 부호 관례가 다르면 어느 쪽인지 먼저 밝힙니다.
- **이유 문제**: “문제 → 원인 → 해결 → 결과”를 2–4문장으로. 중간 3번이라면 “정규화만 하면 표현력이 제한됨 → 학습하는 $\gamma_i,\beta_i$가 필요하면 원래 분포로 되돌릴 수 있게 함 → 정규화의 이점(안정적 학습)은 유지”입니다.
- **그림 문제**: 축 이름, 특별한 점($0$, $\tfrac12$, $\ln2$), 극한에서의 모양을 꼭 표시합니다.
- **유도 문제**: 출발 식 → 핵심 한 단계(점마다 최소화, 옌센, 독립이라 교차항 0, 덧셈정리) → 결론을 상자로. 등호 조건까지 쓰면 만점에 가깝습니다.
- **보너스(10점·20점)**: 단원마다 여러 줄 알고리즘 하나(Algorithm 12.1, GAN 교대 학습 한 반복, DDPM 학습·표본 생성)와 동치 증명 하나($\ln4-2\,\mathrm{JS}$, N2N = N2C, ELBO 분해)를 끝까지 써 볼 수 있게 준비합니다.
:::
` },

      { id: 'x15', label: '15', title: '트랜스포머', where: 'Bishop §12.1–12.4',
        secs: ['ch15:12.1', 'ch15:12.1b', 'ch15:12.1c', 'ch15:12.1d', 'ch15:12.2c', 'ch15:12.3', 'ch15:12.3b', 'ch15:12.4'],
        body: R`
### 써야 할 수식

| 개념 | 수식 |
|---|---|
| 어텐션 계수 | $\mathbf y_n=\sum_{m=1}^Na_{nm}\mathbf x_m$, $a_{nm}\ge0$, $\sum_{m=1}^Na_{nm}=1$ |
| 셀프 어텐션(모수 없음) | $a_{nm}=\dfrac{\exp(\mathbf x_n^T\mathbf x_m)}{\sum_{m'=1}^N\exp(\mathbf x_n^T\mathbf x_{m'})}$, $\mathbf Y=\operatorname{Softmax}[\mathbf X\mathbf X^T]\mathbf X$ |
| 쿼리·키·값 | $\mathbf Q=\mathbf X\mathbf W^{(q)}$, $\mathbf K=\mathbf X\mathbf W^{(k)}$, $\mathbf V=\mathbf X\mathbf W^{(v)}$; $\mathbf W^{(q)},\mathbf W^{(k)}\in\mathbb R^{D\times D_k}$, $\mathbf W^{(v)}\in\mathbb R^{D\times D_v}$ |
| 스케일드 점곱 어텐션 | $\mathbf Y=\operatorname{Attention}(\mathbf Q,\mathbf K,\mathbf V)\equiv\operatorname{Softmax}\Big[\dfrac{\mathbf Q\mathbf K^T}{\sqrt{D_k}}\Big]\mathbf V$ |
| 멀티헤드 어텐션 | $\mathbf H_h=\operatorname{Attention}(\mathbf Q_h,\mathbf K_h,\mathbf V_h)$, $\mathbf Y(\mathbf X)=\operatorname{Concat}[\mathbf H_1,\dots,\mathbf H_H]\mathbf W^{(o)}$, $\mathbf W^{(o)}$는 $HD_v\times D$; 모수 $4D^2$ |
| 트랜스포머 층 | $\mathbf Z=\operatorname{LayerNorm}[\mathbf Y(\mathbf X)+\mathbf X]$, $\widetilde{\mathbf X}=\operatorname{LayerNorm}[\operatorname{MLP}[\mathbf Z]+\mathbf Z]$ |
| 순열 등변성 | $\operatorname{Attention}(\mathbf P\mathbf X)=\mathbf P\operatorname{Attention}(\mathbf X)$ ($\mathbf P$: 순열 행렬) |
| 위치 부호화 | $\widetilde{\mathbf x}_n=\mathbf x_n+\mathbf r_n$; $r_{ni}=\sin(n/L^{i/D})$ ($i$ 짝수), $r_{ni}=\cos(n/L^{(i-1)/D})$ ($i$ 홀수) |
| 상대 위치 | $\mathbf r_{n+k}=\mathbf M_k\mathbf r_n$, 쌍마다 $\begin{pmatrix}\cos\omega k&\sin\omega k\\-\sin\omega k&\cos\omega k\end{pmatrix}$ |
| 자기회귀 분해 | $p(\mathbf x_1,\dots,\mathbf x_N)=\prod_{n=1}^Np(\mathbf x_n\mid\mathbf x_1,\dots,\mathbf x_{n-1})$ |
| RNN과 BPTT | $(\mathbf y_n,\mathbf z_n)=f(\mathbf x_n,\mathbf z_{n-1};\mathbf w)$, $\dfrac{\partial\mathbf z_N}{\partial\mathbf z_0}=\prod_{n=1}^N\dfrac{\partial\mathbf z_n}{\partial\mathbf z_{n-1}}$ |
| GPT 출력과 손실 | $\mathbf Y=\operatorname{Softmax}(\widetilde{\mathbf X}\mathbf W^{(p)})$, $\mathbf W^{(p)}\in\mathbb R^{D\times K}$; $E=-\sum_n\sum_{k=1}^Kx_{n+1,k}\ln y_{nk}$ |
| 인과 마스크 | $a_{nm}=0$ ($m>n$): 소프트맥스 **전** 점수에 $-\infty$ |
| 온도 | $y_i=\dfrac{\exp(a_i/T)}{\sum_j\exp(a_j/T)}$ ($T\to0$ 탐욕, $T\to\infty$ 균등) |
| 교차 어텐션 | $\mathbf Q=\mathbf X\mathbf W^{(q)}$, $\mathbf K=\mathbf Z\mathbf W^{(k)}$, $\mathbf V=\mathbf Z\mathbf W^{(v)}$ ($\mathbf Z$: 인코더 출력) |
| 층당 모수 | $4D^2+2\cdot D\cdot4D=12D^2$ |
| LoRA | $\widehat{\mathbf W}=\mathbf W_0+\mathbf A\mathbf B$, $\mathbf A\in\mathbb R^{D\times R}$, $\mathbf B\in\mathbb R^{R\times D}$; 모수 $2DR$ |
| ViT | $N=HW/P^2$, 패치 길이 $P^2C$, $\mathbf x_n=\mathbf E\operatorname{vec}(\text{패치}_n)+\mathbf r_n$ |
| 벡터 양자화 | $\mathbf x_n\to\arg\min_{\mathbf c_k\in\mathcal C}\lVert\mathbf x_n-\mathbf c_k\rVert^2$ (토큰당 $\log_2K$비트) |

### 그림 문제

:::fig attnflow
:::

**빈칸 → 답.** 아래 세 상자 $\mathbf W_q,\mathbf W_k,\mathbf W_v$(같은 $\mathbf X$에서 $\mathbf Q,\mathbf K,\mathbf V$) · 첫 연산 $\mathbf Q\mathbf K^T$($N\times N$) · $\div\sqrt{D_k}$ · softmax(**행마다**) · $\times\mathbf V$ → $\mathbf Y$($N\times D_v$). 오른쪽: 출력 한 칸 = 가중치 행렬의 한 행 · $\mathbf V$의 한 열.

:::fig mhalayer
:::

**빈칸 → 답.** 왼쪽 아래부터 멀티헤드 셀프 어텐션 → add & norm(잔차 화살표) → $\mathbf Z$ → MLP(위치별) → add & norm → $\widetilde{\mathbf X}$. 오른쪽: 머리 $H_1,\dots,H_H$ → concat($N\times HD_v$) → $\times\mathbf W_o$($HD_v\times D$) → $\mathbf Y$($N\times D$).

:::fig causalmask
:::

**빈칸 → 답.** 칠한 위쪽 삼각 칸(미래 토큰)의 가중치는 0, 점수로는 $-\infty$. 입력 열은 한 칸 밀려 ⟨start⟩로 시작하고, “across” 행은 ⟨start⟩, I, swam만 봅니다.

:::fig tfarch
:::

**빈칸 → 답.** (a) 인코더(BERT): 임베딩 + 위치 부호화 → 트랜스포머 층 $\times L$ → LSM, 맨 앞 ⟨class⟩ 출력 $\mathbf c$ · (b) 디코더(GPT): **마스크된** 층 $\times L$, 출력 $\mathbf y_1\dots\mathbf y_{N+1}$ · (c) 인코더–디코더: 인코더 출력 $\mathbf Z$가 디코더 교차 어텐션의 **K, V**로, 쿼리는 디코더에서.

:::fig vit
:::

**빈칸 → 답.** 영상 → 겹치지 않는 패치 → 펴기 → $\mathbf E\cdot\operatorname{vec}+\mathbf r_n$(학습된 위치 임베딩) → 맨 앞 ⟨class⟩(emb $+\mathbf r_0$) → 트랜스포머 인코더($L$층) → LSM → 클래스 $\mathbf c$.

| 그리기 문제 | 그릴 것 |
|---|---|
| 사인파 위치 부호화 | 가로축 위치 $n$, 성분마다 사인 곡선. 번호 $i$가 작을수록 빨리, 클수록 천천히 진동(파장 $2\pi L^{i/D}$). 세로로 읽은 값들이 위치 $n$의 벡터 |
| 온도별 소프트맥스 | 로짓 $(2,1,0)$: $T=0.5$ → $(0.867,0.117,0.016)$ 뾰족, $T=1$ → $(0.665,0.245,0.090)$, $T=2$ → $(0.506,0.307,0.186)$ 평평 |

### 이유를 쓰는 문제

**왜 $\sqrt{D_k}$로 나누나?** $\mathbf q,\mathbf k$의 성분이 독립이고 평균 0, 분산 1이면 $\operatorname{var}[\mathbf q^T\mathbf k]=D_k$라, $D_k$가 크면 점수가 커집니다. 큰 점수가 소프트맥스에 들어가면 한 원소만 1에 가깝게 포화해 도함수 $p_i(\delta_{ij}-p_j)$가 0에 가까워지고 학습이 멈춥니다. $\sqrt{D_k}$로 나누면 점수의 분산이 1로 유지되어 포화를 막습니다.

**왜 Q·K·V를 따로 투영하나?** 같은 투영 $\mathbf U$를 쓰면 유사도 행렬 $\mathbf X\mathbf U\mathbf U^T\mathbf X^T$가 대칭이라 “끌 → 도구”처럼 비대칭인 관계를 나타내지 못하고, 주의를 계산하는 일과 내용을 전달하는 일에 같은 모수를 써 유연성이 떨어집니다. 따로 투영하면 $\mathbf X\mathbf W^{(q)}\mathbf W^{(k)T}\mathbf X^T$는 일반적으로 비대칭입니다.

**왜 위치 부호화가 필요하고, 왜 더하나?** 셀프 어텐션은 순열 등변($\operatorname{Attention}(\mathbf P\mathbf X)=\mathbf P\operatorname{Attention}(\mathbf X)$)이라 토큰 순서를 모르므로, 순서만 다른 “The food was bad, not good at all.”과 “… good, not bad …”를 구별하지 못합니다. 이어 붙이면 차원이 늘어 비싸므로 같은 차원의 $\mathbf r_n$을 더합니다. 고차원에서 무관한 두 벡터는 거의 직교해 토큰 정보와 위치 정보가 거의 간섭하지 않고, 잔차 연결이 층을 지나며 위치 정보를 보존합니다.

**왜 사인과 코사인을 함께 쓰나?** 정수 위치는 끝없이 커지고, “위치 ÷ 길이”는 같은 위치라도 길이마다 달라 유일하지 않습니다. 사인파는 $[-1,1]$로 유계이고, 같은 각진동수의 사인·코사인 쌍이 있으면 덧셈정리로 $\mathbf r_{n+k}=\mathbf M_k\mathbf r_n$(오프셋 $k$에만 의존하는 회전)이 되어 상대 위치를 선형 연산으로 배울 수 있습니다. 사인만 쓰면 $\mathbf r_0=\mathbf 0$이라 이 관계가 성립하지 않습니다.

**왜 머리를 여러 개 두나?** 한 문장에도 문법·의미·장거리 관계가 함께 있는데, 머리 하나는 이 무늬들을 평균해 버립니다. 모수가 독립인 머리 $H$개가 각자 다른 관계를 보고, 결과를 이어 붙여 $\mathbf W^{(o)}$로 섞습니다. $D_k=D_v=D/H$이면 모수는 $H$와 무관하게 $4D^2$라, 비용을 늘리지 않고 관계의 종류만 늘어납니다.

**왜 위치별 MLP가 필요하나?** 어텐션 출력은 값 벡터들의 일차결합이고 값은 입력의 선형변환이라, 출력이 (투영된) 입력이 펼치는 부분공간을 벗어나지 못하고 비선형성은 소프트맥스 계수로만 들어옵니다. 그래서 층마다 모든 토큰에 같은 MLP를 따로 적용해 비선형 변환을 더합니다.

**왜 인과 마스크를 쓰나?** 학습 때는 서열 전체를 한 번의 순전파로 처리하므로, 그대로 두면 각 토큰이 뒤의 토큰(정답)을 보고 베낍니다. 소프트맥스 전 점수의 위쪽 삼각에 $-\infty$를 더하면 $a_{nm}=0$ ($m>n$)이 되고 남은 가중치끼리 정규화되어 행의 합은 1로 유지됩니다. 생성 때는 앞 토큰의 표현이 바뀌지 않아 계산(키·값)을 다시 씁니다.

**왜 ViT는 CNN보다 자료가 더 필요하나?** CNN은 국소 연결, 공간 국소성, 이동 등변성이라는 강한 귀납적 편향을 구조에 갖고 있지만, ViT의 2차원 편향은 영상을 패치로 자르는 것 하나뿐이라 영상의 공간 구조를 자료에서 배워야 합니다. 자료가 아주 많으면 약한 편향이 오히려 더 유연한 표현과 높은 정확도로 이어집니다.

### 목록 문제

1. **좋은 위치 부호화의 네 조건**: 위치마다 유일, 유계, 학습 때보다 긴 서열에 일반화, 상대 위치 정보 보존.
2. **언어 트랜스포머의 세 구조**: 인코더(서열 → 표현, BERT, 감성 분류) · 디코더(문맥 → 서열, GPT, 텍스트 생성·영상 캡션) · 인코더–디코더(서열 → 서열, 기계 번역).
3. **스케일드 점곱 셀프 어텐션(Algorithm 12.1)**: ① $\mathbf Q\leftarrow\mathbf X\mathbf W^{(q)}$, $\mathbf K\leftarrow\mathbf X\mathbf W^{(k)}$, $\mathbf V\leftarrow\mathbf X\mathbf W^{(v)}$ ② $\mathbf S\leftarrow\mathbf Q\mathbf K^T/\sqrt{D_k}$ ($N\times N$) ③ 행마다 소프트맥스, $\mathbf Y\leftarrow\operatorname{Softmax}[\mathbf S]\mathbf V$.
4. **트랜스포머 층(Algorithm 12.3)**: ① $\mathbf Z\leftarrow\operatorname{LayerNorm}[\mathbf Y(\mathbf X)+\mathbf X]$ ② $\widetilde{\mathbf X}\leftarrow\operatorname{LayerNorm}[\operatorname{MLP}[\mathbf Z]+\mathbf Z]$ (모든 토큰에 같은 MLP) ③ $\widetilde{\mathbf X}$ 반환.
5. **RNN의 한계**: BPTT의 기울기 소실·폭발 · 장거리 의존성을 잡기 어려움 · 인코더–디코더의 병목(입력 전체를 $\mathbf z^*$ 하나로 압축) · 차례로 처리해 병렬화 불가.
6. **표본 추출 전략**: 탐욕 탐색($O(KN)$, 단계마다 최선 ≠ 가장 그럴듯한 서열) · 빔 탐색(가설 $B$개, 후보 $B^2$개, $O(BKN)$, 길이로 정규화) · top-$K$ · top-$p$(핵) · 온도.
7. **쿼리·키·값의 비유**: 쿼리 = 사용자 취향, 키 = 영화 속성, 값 = 영화 내용. 하드 어텐션은 가장 잘 맞는 하나, 소프트 어텐션은 모든 값의 가중 결합(미분 가능).
8. **BERT의 마스크 언어 모델링**: 입력의 15%를 골라 80% ⟨mask⟩, 10% 무작위 토큰, 10% 그대로; 가려진 위치의 출력만 오차에 들어감, 인과 마스크 없음(양방향).

### 짧은 유도

**(1) 소프트맥스 어텐션은 볼록 결합이다.** $a_{nm}=\exp(s_{nm})/\sum_{m'}\exp(s_{nm'})$에서 분자와 분모가 양수이므로 $a_{nm}>0$이고,
$$\sum_{m=1}^Na_{nm}=\frac{\sum_m\exp(s_{nm})}{\sum_{m'}\exp(s_{nm'})}=1.$$
음이 아닌 수들의 합이 1이므로 $a_{nm}=1-\sum_{m'\ne m}a_{nm'}\le1$, 곧 $0\le a_{nm}\le1$입니다. 따라서 $\mathbf y_n=\sum_ma_{nm}\mathbf x_m$은 입력들의 가중 평균(볼록 결합)이고 입력들의 볼록 껍질 안에 놓입니다. 인과 마스크로 일부 계수가 0이 되어도 남은 계수끼리 정규화되므로 결론은 같습니다.

**(2) $\operatorname{var}[\mathbf q^T\mathbf k]=D_k$.** $q_i,k_i$가 모두 독립이고 평균 0, 분산 1이라 하면 $\mathbf q^T\mathbf k=\sum_{i=1}^{D_k}q_ik_i$의 각 항은
$$\E[q_ik_i]=\E[q_i]\E[k_i]=0,\qquad \operatorname{var}[q_ik_i]=\E[q_i^2k_i^2]=\E[q_i^2]\E[k_i^2]=1.$$
항들이 서로 독립이므로 분산이 더해져 $\operatorname{var}[\mathbf q^T\mathbf k]=D_k$, 표준편차 $\sqrt{D_k}$입니다. $\sqrt{D_k}$로 나눈 점수의 분산은 $D_k/D_k=1$입니다.

**(3) 멀티헤드 어텐션의 모수 $4D^2$.** 머리마다 $\mathbf W_h^{(q)},\mathbf W_h^{(k)}\in\mathbb R^{D\times D_k}$, $\mathbf W_h^{(v)}\in\mathbb R^{D\times D_v}$이고 $D_k=D_v=D/H$이면 머리 하나에 $3\cdot D\cdot\frac DH$, 머리 $H$개에 $3D^2$입니다. 출력 투영 $\mathbf W^{(o)}$는 $HD_v\times D=D\times D$로 $D^2$입니다. 합 $4D^2$로 $H$와 무관합니다(예: $D=512$이면 $1{,}048{,}576$).

**(4) 사인파 부호화의 상대 위치.** 각진동수 $\omega$인 쌍에 덧셈정리를 쓰면
$$\begin{aligned}\sin\omega(n+k)&=\cos\omega k\,\sin\omega n+\sin\omega k\,\cos\omega n\\\cos\omega(n+k)&=-\sin\omega k\,\sin\omega n+\cos\omega k\,\cos\omega n\end{aligned}$$
이므로
$$\begin{pmatrix}\sin\omega(n+k)\\\cos\omega(n+k)\end{pmatrix}=\begin{pmatrix}\cos\omega k&\sin\omega k\\-\sin\omega k&\cos\omega k\end{pmatrix}\begin{pmatrix}\sin\omega n\\\cos\omega n\end{pmatrix}.$$
행렬은 $n$과 무관하고 $k$에만 의존합니다. 이런 $2\times2$ 블록을 대각으로 늘어놓은 $\mathbf M_k$로 $\mathbf r_{n+k}=\mathbf M_k\mathbf r_n$입니다.

전체 증명은 증명 모음의 「소프트맥스 어텐션은 입력의 볼록 결합이다」, 「점곱의 분산은 D_k이고 소프트맥스는 포화한다」, 「멀티헤드 어텐션의 모수는 4D²」, 「사인파 위치 부호화의 상대 위치 성질」에 있고, 해당 상자([[ch15:12.1b|스케일드 점곱 어텐션]] [[ch15:12.1d|사인파 위치 부호화]])의 증명 링크로 갑니다.

### 빈칸 예상

:::ex 빈칸 1 — 스케일드 점곱 어텐션
$$\mathbf Y=\operatorname{Softmax}\Big[\,\boxed{\text{(가)}}\,\Big]\,\boxed{\text{(나)}}$$
---
(가) $\mathbf Q\mathbf K^T/\sqrt{D_k}$, (나) $\mathbf V$. 소프트맥스는 행마다 적용합니다.
:::

:::ex 빈칸 2 — 멀티헤드 어텐션
$\mathbf H_h=\operatorname{Attention}(\mathbf Q_h,\mathbf K_h,\mathbf V_h)$일 때 $\mathbf Y(\mathbf X)=\boxed{\text{(가)}}\,\mathbf W^{(o)}$이고 $\mathbf W^{(o)}$의 크기는 $\boxed{\text{(나)}}$이다.
---
(가) $\operatorname{Concat}[\mathbf H_1,\dots,\mathbf H_H]$ ($N\times HD_v$), (나) $HD_v\times D$.
:::

:::ex 빈칸 3 — 트랜스포머 층
$$\mathbf Z=\operatorname{LayerNorm}\big[\,\boxed{\text{(가)}}\,\big],\qquad \widetilde{\mathbf X}=\operatorname{LayerNorm}\big[\,\boxed{\text{(나)}}\,\big]$$
---
(가) $\mathbf Y(\mathbf X)+\mathbf X$, (나) $\operatorname{MLP}[\mathbf Z]+\mathbf Z$. 잔차 연결 + 층 정규화(add & norm)가 두 번입니다.
:::

:::ex 빈칸 4 — 사인파 위치 부호화
$r_{ni}=\sin\big(\boxed{\text{(가)}}\big)$ ($i$ 짝수), $r_{ni}=\cos\big(\boxed{\text{(나)}}\big)$ ($i$ 홀수)
---
(가) $n/L^{i/D}$, (나) $n/L^{(i-1)/D}$. 짝수 $i$와 그다음 홀수 $i+1$이 같은 각진동수 $L^{-i/D}$를 씁니다.
:::

:::ex 빈칸 5 — 인과 마스크
학습 시 미래 토큰을 가리려면 $a_{nm}=0$ $\big(\boxed{\text{(가)}}\big)$가 되도록, 소프트맥스 $\boxed{\text{(나)}}$에 점수 행렬의 위쪽 삼각 원소에 $\boxed{\text{(다)}}$를 더한다.
---
(가) $m>n$, (나) 전, (다) $-\infty$. 남은 원소끼리 정규화되어 행의 합은 여전히 1입니다.
:::

:::ex 빈칸 6 — 교차 어텐션
인코더–디코더에서 교차 어텐션의 쿼리는 $\boxed{\text{(가)}}$에서, 키와 값은 $\boxed{\text{(나)}}$에서 온다. 디코더 길이 $N'$, 인코더 길이 $N$이면 어텐션 행렬은 $\boxed{\text{(다)}}$이다.
---
(가) 디코더(생성 중인 서열 $\mathbf X$, 바로 아래 마스크된 셀프 어텐션의 출력), (나) 인코더 출력 $\mathbf Z$, (다) $N'\times N$. 교차 어텐션에는 인과 마스크가 없습니다.
:::

:::ex 빈칸 7 — 온도 표본 추출
$y_i=\boxed{\text{(가)}}$. $T\to0$이면 $\boxed{\text{(나)}}$, $T\to\infty$이면 $\boxed{\text{(다)}}$가 된다.
---
(가) $\exp(a_i/T)/\sum_j\exp(a_j/T)$, (나) 탐욕 탐색(가장 큰 로짓만), (다) 균등분포.
:::

:::ex 빈칸 8 — ViT의 토큰 수
$224\times224\times3$ 영상을 $P=16$ 패치로 나누면 토큰 $\boxed{\text{(가)}}$개, 패치 하나를 편 길이는 $\boxed{\text{(나)}}$이다.
---
(가) $N=224^2/16^2=196$ (⟨class⟩까지 197), (나) $16\cdot16\cdot3=768$.
:::

**관련 개념 정리** [[ch15:12.1|어텐션 계수]] · [[ch15:12.1b|셀프 어텐션·QKV]] · [[ch15:12.1c|멀티헤드·트랜스포머 층]] · [[ch15:12.1d|위치 부호화]] · [[ch15:12.3|GPT·표본 추출]] · [[ch15:12.3b|BERT·교차 어텐션]] · [[ch15:12.4|ViT]]
` },

      { id: 'x16', label: '16', title: 'CNN 특강: 분류·분할·복원', where: '특강 · 2026-11-10',
        secs: ['ch16:16.1', 'ch16:16.3', 'ch16:16.4', 'ch16:16.5', 'ch16:16.6', 'ch16:16.7', 'ch16:16.8', 'ch16:16.9', 'ch16:16.10', 'ch16:16.11'],
        body: R`
### 써야 할 수식

| 개념 | 수식 |
|---|---|
| PET 쌍소멸 | $\beta^++\beta^-\longrightarrow\gamma+\gamma$, $E_\gamma=m_ec^2\approx511\ \mathrm{keV}$ (광자 하나) |
| 시그모이드·소프트맥스 | 이진 $p_\theta=\sigma(f_\theta)=\dfrac1{1+\exp[-f_\theta^{c=1}]}$, 다중 $p_\theta^c=\dfrac{\exp[f_\theta^c]}{\sum_{c'}\exp[f_\theta^{c'}]}$ |
| 분류의 교차 엔트로피 | $\mathcal L_{CE}=-\sum_{c=1}^C\big[y^c\log p_\theta^c(x)\big]$, $\partial\mathcal L_{CE}/\partial f_\theta^c=p_\theta^c-y^c$ |
| 클래스 가중 CE | $\mathcal L_{wCE}=-\sum_{c=1}^Cw_c\,y^c\log p_\theta^c(x)$, $w_c=\dfrac{N}{C\,N_c}$ |
| 다중 레이블 BCE | $p_\theta^c=\sigma(f_\theta^c)$, $\mathcal L_{BCE}=-\sum_{c=1}^C\Big[y^c\log p_\theta^c(x)+(1-y^c)\log\big[1-p_\theta^c(x)\big]\Big]$ |
| 잔차 블록 | 출력 $\mathcal F(\mathbf x)+\mathbf x$, 야코비안 $\mathbf I+\partial\mathcal F/\partial\mathbf x$ |
| U-Net의 크기 | $3\times3$ valid 합성곱 $n\to n-2$, $2\times2$ 최대 풀링 $n\to\frac n2$, $2\times2$ 업 합성곱 $n\to2n$; $572^2\times1\to388^2\times2$ |
| 화소별 CE(다중) | $\mathcal L_{CE}=-\dfrac1N\sum_{n=1}^N\sum_{c=1}^Cy_n^c\log p_\theta^c(x_n)$, $\sum_cp_\theta^c(x_n)=1$ |
| Dice·IoU | $\mathrm{DICE}=\dfrac{2\lvert A\cap B\rvert}{\lvert A\rvert+\lvert B\rvert}=\dfrac{2TP}{2TP+FP+FN}$, $\mathrm{IoU}=\dfrac{TP}{TP+FP+FN}$, $\mathrm{DICE}=\dfrac{2\,\mathrm{IoU}}{1+\mathrm{IoU}}$ |
| 소프트 Dice 손실 | $\mathcal L_{DICE}=\dfrac1N\sum_{n=1}^N\Big[1-\dfrac{2\sum_iy_{n,i}\,p_\theta(x_{n,i})}{\sum_iy_{n,i}+\sum_ip_\theta(x_{n,i})}\Big]$ |
| 초점 손실 | $\mathcal L_{Focal}=-\alpha_t(1-p_t)^\gamma\log p_t$, $p_t=p$ ($y=1$), $1-p$ ($y=0$) |
| Tversky | $\mathrm{Tversky}=\dfrac{TP}{TP+\alpha FP+\beta FN}$, $\mathcal L_{Tversky}=\dfrac1N\sum_{n=1}^N\big[1-\mathrm{Tversky}_n\big]$ |
| 하우스도르프 거리 | $d_H(X,Y)=\max\big[\sup_{x\in X}d(x,Y),\ \sup_{y\in Y}d(X,y)\big]$, $d(x,Y)=\inf_{y\in Y}d(x,y)$ |
| 관측 모델·최소제곱 | $y=Ax+\varepsilon$; $\hat x=\arg\min_x\lVert y-Ax\rVert_2^2=(A^TA)^{-1}A^Ty=A^+y$; DnCNN은 $\hat x=y-\hat\varepsilon$ |
| Noise2Noise | $\Theta_{N2C}=\arg\min_\Theta\frac1N\sum_i\lVert y_i-x_i\rVert_2^2$, $\Theta_{N2N}=\arg\min_\Theta\frac1N\sum_i\lVert y_i-(x_i+n_{i2})\rVert_2^2$, $y_i=f(x_i+n_{i1};\Theta)$ |
| 포아송 손실 | $P(X=k\mid\lambda)=\frac1{k!}e^{-\lambda}\lambda^k$, $\mathcal L_{PNLL}=f(x)-y\log f(x)$, 최적 $f^*(x)=\E[y\mid x]$ |
| 보간 N2N | $\theta^*_{N2N}=\arg\max_\theta\E_{y_1,y_2}\big[y_2\log f_\theta(y_1)-f_\theta(y_1)\big]$; $\operatorname{pred}(\bar y\mid y_1)=\alpha\,y_1+(1-\alpha)\,f_{\theta^*_{N2N}}(y_1)$, $\alpha\approx\frac1K$ |
| PSNR·SSIM | $\mathrm{PSNR}=10\log_{10}\dfrac{\mathrm{MAX}^2}{\mathrm{MSE}}$, $\mathrm{SSIM}=\dfrac{(2\mu_x\mu_y+c_1)(2\sigma_{xy}+c_2)}{(\mu_x^2+\mu_y^2+c_1)(\sigma_x^2+\sigma_y^2+c_2)}$ |

### 그림 문제

:::fig m16Pet
:::

**빈칸 → 답.** 쌍소멸 광자 두 개는 각각 $511\ \mathrm{keV}$, **정반대** 방향. 두 검출기가 짧은 시간 창 안에 함께 잡으면 응답선(LOR) 하나. 오른쪽 흐름: 방사성 추적자 주입(예: $^{18}\mathrm F$-FDG) → β⁺ 붕괴 → 쌍소멸 $\beta^++\beta^-\to\gamma$ 2개 → 동시 계수로 응답선 기록 → 응답선 수백만 개 → 단층 영상.

:::fig m16Unet
:::

**빈칸 → 답.** 입력 $572^2\times1$ → 합성곱 두 번 $568^2$ → 풀링 $284$ → $280$ → $140$ → $136$ → $68$ → $64$ → $32$ → 바닥 $28^2$(1024채널). 위로 $56\to52$, $104\to100$, $200\to196$, $392\to388$; 출력 $388^2\times2$. 빨간 화살표 $2\times2$ 최대 풀링(크기 ½), 초록 화살표 $2\times2$ 업 합성곱(×2), 가로 화살표 **복사·자르기 후 채널로 이어 붙임**(맨 위 $568^2\to392^2$). 채널 $64\to128\to256\to512\to1024$.

:::fig m16ResBlock
:::

**빈칸 → 답.** 가중치 층 → ReLU → 가중치 층이 $\mathcal F(\mathbf x)$, 오른쪽 곡선은 항등(identity) $\mathbf x$, 합 $\mathcal F(\mathbf x)+\mathbf x$ 뒤 ReLU. 오른쪽 세 망 중 **34층 잔차망**에만 두 층마다 지름길.

:::fig m16Overlap
:::

**빈칸 → 답.** 겹친 곳 $TP=80$, $A$에만 있는 곳 $FN=20$(놓친 화소), $B$에만 있는 곳 $FP=10$(잘못 칠한 화소), 두 원 밖 TN은 식에 없음. $\mathrm{DICE}=\frac{160}{190}=0.842$, $\mathrm{IoU}=\frac{80}{110}=0.727$.

:::fig m16Focal
:::

**그릴 것.** 가로축 $p_t$, 세로축 손실. $\gamma=0$(교차 엔트로피)이 맨 위, $\gamma$가 클수록 곡선이 아래로. 모든 곡선은 $p_t\to0$에서 발산, $p_t=1$에서 0. 잘 맞힌 화소($p_t>0.6$ 근처)에서 큰 $\gamma$의 손실은 거의 0.

:::fig m16DnCnn
:::

**빈칸 → 답.** 잡음 영상 $y$ → Conv+ReLU → Conv+BN+ReLU(여러 층) → Conv → **잔차 영상** $\hat\varepsilon$(잡음의 추정) → 복원 $\hat x=y-\hat\varepsilon$.

:::fig m16N2N
:::

**빈칸 → 답.** 왼쪽 N2C: 깨끗한 표적 $x$를 향한 기울기 하나. 오른쪽 N2N: 잡음 표적마다 기울기는 흩어지지만 **평균 기울기**는 보이지 않는 깨끗한 표적(잡음 표적들의 평균)을 향함. 아래 줄: N2C는 출력 ↔ 깨끗한 영상, N2N은 출력 ↔ 잡음 영상.

:::fig m16ListMode
:::

**빈칸 → 답.** 20분 리스트 모드를 5분씩 $y_1,\dots,y_4$로 나눔($K=4$), $\bar y=y_1+y_2+y_3+y_4$는 전체 스캔. 입력 = $y_1$(짧은 스캔), N2N 표적 = $y_2$, N2F 표적 = $\bar y$ 전체. $\operatorname{pred}(\bar y\mid y_1)=\alpha y_1+(1-\alpha)f_{\theta^*}(y_1)$, $\alpha\approx1/K=1/4$.

### 이유를 쓰는 문제

**왜 다중 레이블에는 소프트맥스 대신 시그모이드인가?** 흉부 X선의 14개 소견은 한 사진에 함께 있을 수 있어 서로 배타적이지 않습니다. 소프트맥스는 확률의 합이 1이라 한 소견의 확률이 오르면 다른 소견이 내려가므로 맞지 않습니다. 레이블마다 독립인 시그모이드와 BCE를 쓰고 몸통은 공유해 모델 하나로 풉니다. 반대로 배타적인 클래스(음식 N가지)는 소프트맥스 하나로 풀며, 이진 모델 N개는 계산과 레이블링이 N배 드는 낭비입니다.

**왜 분할에 Dice를 쓰나?** 병변이 영상의 1%이면 전부 배경이라 해도 화소 정확도가 99%이고, 평균 교차 엔트로피도 배경 화소가 좌우합니다. $\mathrm{DICE}=\frac{2TP}{2TP+FP+FN}$에는 참음성(TN)이 없어 넓은 배경에 휘둘리지 않고 병변의 겹침만 봅니다. 소프트 Dice는 영상의 모든 화소에 대해 합을 먼저 하고 나눠야 배경 화소의 기울기가 살아납니다.

**왜 초점 손실이 불균형에 도움이 되나?** 이미 잘 맞힌 쉬운 배경 화소가 아주 많으면 하나하나의 손실은 작아도 합이 학습을 지배합니다. 곱하는 수 $(1-p_t)^\gamma$는 확신하고 맞힐수록 0에 가까워져($\gamma=2$, $p_t=0.9$면 $0.01$배) 쉬운 화소의 몫을 깎고 틀리기 쉬운 병변 화소에 학습을 모읍니다. $\gamma=0$, $\alpha_t=1$이면 교차 엔트로피로 돌아갑니다.

**왜 U-Net은 이어 붙이고 ResNet은 더하나?** U-Net의 건너뛰는 연결은 인코더가 해상도를 줄이는 동안 잃은 세밀한 경계(어디에 있는지)를 같은 층의 인코더 특징으로 디코더에 되돌려 주는 것이 목적이라, 채널 방향으로 쌓습니다. ResNet의 지름길은 블록의 야코비안을 $\mathbf I+\partial\mathcal F/\partial\mathbf x$로 만들어 깊은 망에서 기울기가 1 근처에서 곱해지게 하는 것이 목적이라 더합니다.

**왜 자료가 적은 의료 과제에서는 CNN이 유리한가?** 국소성과 가중치 공유라는 CNN의 귀납적 편향이 자료 대신 영상의 구조를 미리 알려 주기 때문입니다. 트랜스포머는 그 구조를 자료에서 배워야 해 최대 성능에 이르려면 더 큰 자료가 필요합니다. nnU-Net 비교표에서 가장 작은 BTCV(30증례)는 nnU-Net 83.08 대 SwinUNETR 78.89, 가장 큰 BraTS(1251증례)는 91.24 대 90.68로 차이가 줄어듭니다.

**왜 복원에서 최소제곱 대신 CNN을 쌍으로 학습하나?** 최소제곱 $(A^TA)^{-1}A^Ty$는 관측이 미지수 이상이고 $A$를 정확히 알 때만 쓸 수 있습니다. 초해상도·인페인팅처럼 관측이 적으면($m<n$) 해가 무수히 많아 사전 지식이 필요하고, 움직임 흐림처럼 $A$가 촬영마다 다르거나 아예 모르는 경우도 많습니다. 쌍 $(y,x)$로 $f_\theta:y\mapsto x$를 학습하면 역연산과 “영상다운 해”를 함께 배웁니다.

**왜 Noise2Noise는 깨끗한 정답 없이 되나?** 표적의 잡음 $n_2$가 평균 0이고 입력과 독립이면 기대 손실이 $\E\lVert y-x-n_2\rVert^2=\E\lVert y-x\rVert^2+\E\lVert n_2\rVert^2$로 N2C보다 상수만큼 클 뿐이라 최소가 되는 곳이 같습니다. 무작위 잡음은 맞힐 수 없으니 망은 두 영상에 공통인 깨끗한 영상을 냅니다. 대가는 기울기의 분산이라 같은 성능에 자료가 더 필요합니다.

**왜 뼈 스캔에서 포아송 손실과 입력 섞기(iN2N)를 쓰나?** 광자를 세는 영상의 잡음은 포아송(분산 = 평균)이라 가우시안 가정의 L2 대신 포아송 음의 로그가능도 $f(x)-y\log f(x)$로 학습하며, 그 최적은 $\E[y\mid x]$입니다. 목표는 깨끗한 영상이 아니라 의사가 익숙한 전체 스캔이고, 전체 스캔은 짧은 스캔을 **그대로 포함**하므로 N2N 출력에 입력을 $1/K$만큼 섞어야 전체 스캔의 최선 예측이 됩니다.

### 목록 문제

1. **세 영상 장비**: CT(X선 감쇠 → 조직 밀도·해부 구조, 구조적 변화) · MRI(자기 공명 신호 → 연부조직 대조, 확산·관류, 구조 + 기능) · PET(추적자의 감마선 쌍 → 대사·수용체·단백질 침착, 기능적·생화학적 변화).
2. **PET의 원리**: ① 방사성 추적자 주입 ② β⁺ 붕괴로 양전자 방출 ③ 전자와 쌍소멸, $511\ \mathrm{keV}$ 광자 두 개가 정반대로 ④ 두 검출기의 동시 계수 → 응답선 ⑤ 응답선을 모아 단층 영상으로 재구성.
3. **영상 과제와 손실**: 분류(영상 → 클래스 확률, CE) · 분할(화소마다 클래스 확률, 화소별 CE·Dice) · 복원(저품질 → 같은 크기의 고품질, L2·포아송) · 변환·생성(다른 종류의 영상, 적대적 손실·순환 일관성).
4. **U-Net의 세 부분**: 인코더(합성곱 + 최대 풀링, 해상도 ↓ 채널 ↑) · 디코더(합성곱 + 업 합성곱, 해상도 ↑) · 건너뛰는 연결(인코더 특징을 디코더에 채널 방향으로 이어 붙임).
5. **분할의 손실과 지표**: 화소별 CE · Dice(소프트 Dice) · 초점 손실 · Tversky · 하우스도르프 거리(윤곽의 모양).
6. **실제 딥러닝의 다섯 단계**: 질문 정의 → 데이터 수집 → 데이터 정리 → 학습 설정 → 실제 학습. 시간은 앞의 세 단계가 대부분.
7. **nnU-Net의 네 가지 설정**: 자료 지문(영상 크기, 복셀 간격, 강도 분포) · 규칙 기반 설정(목표 간격, 정규화, 패치·배치 크기, 망 깊이) · 고정 설정(U-Net 틀, 옵티마이저, 손실, 증강) · 경험적 설정(2D·3D·3D 단계적 비교, 앙상블, 후처리).
8. **복원의 다섯 과제**: 잡음 제거($A=I$, DnCNN) · 초해상도(흐림 + 솎아내기, SRCNN) · 흐림 제거(촬영마다 다른 커널, 다중 스케일 CNN) · 인페인팅(일부만 남기는 마스크, MRI 가속) · 영상 변환(명시적 $A$ 없음, CycleGAN, MRI → CT).
9. **최소제곱이 막히는 세 질문**: 관측이 미지수보다 많은가? $A$가 늘 같은가? $A$를 알기는 하나?
10. **뼈 스캔의 세 방식**: N2F(입력 짧은 스캔, 표적 전체 스캔) · N2N(입력·표적 모두 다른 구간의 짧은 스캔) · iN2N(N2N 출력과 짧은 스캔을 추론 때 섞음).
11. **특강의 결론**: 진짜 과제와 질문이 필요하다 · CNN으로 많은 것을 할 수 있다(빠른 구현, 간단한 배포, 적은 자료) · 의료 영상과 자연 영상에는 비슷한 문제가 많다.

### 짧은 유도

**(1) 소프트맥스 교차 엔트로피의 기울기는 $p_\theta^c-y^c$.** $\log p_\theta^c=f_\theta^c-\log\sum_{c'}\exp[f_\theta^{c'}]$이고 원-핫이라 $\sum_cy^c=1$이므로
$$\mathcal L_{CE}=-\sum_cy^cf_\theta^c+\log\sum_{c'}\exp[f_\theta^{c'}],\qquad \frac{\partial\mathcal L_{CE}}{\partial f_\theta^c}=-y^c+\frac{\exp[f_\theta^c]}{\sum_{c'}\exp[f_\theta^{c'}]}=p_\theta^c-y^c.$$
다중 레이블 BCE도 레이블마다 $\frac{d}{df}\big[-y\log\sigma(f)-(1-y)\log(1-\sigma(f))\big]=\sigma(f)-y$로 같은 꼴입니다.

**(2) $\mathrm{DICE}=\frac{2\,\mathrm{IoU}}{1+\mathrm{IoU}}$.** $U=TP+FP+FN$로 두면 $\mathrm{IoU}=TP/U$이고 $2TP+FP+FN=U+TP$이므로
$$\mathrm{DICE}=\frac{2TP}{U+TP}=\frac{2TP/U}{1+TP/U}=\frac{2\,\mathrm{IoU}}{1+\mathrm{IoU}}.$$
$0\le\mathrm{IoU}\le1$이면 $1+\mathrm{IoU}\le2$라 $\mathrm{DICE}\ge\mathrm{IoU}$이고, 등호는 0 또는 1일 때뿐입니다. Tversky에서 $\alpha=\beta=\frac12$이면 $\frac{TP}{TP+\frac12(FP+FN)}=$ Dice, $\alpha=\beta=1$이면 IoU입니다.

**(3) Noise2Noise의 해 = Noise2Clean의 해.** 망의 출력 $y=f(x+n_1;\Theta)$는 $x$와 $n_1$에만 의존합니다. 전개하면
$$\E\lVert y-x-n_2\rVert^2=\E\lVert y-x\rVert^2-2\,\E\big[(y-x)^Tn_2\big]+\E\lVert n_2\rVert^2.$$
$n_2$가 입력과 독립이고 평균 0이므로 $\E[(y-x)^Tn_2]=\E[y-x]^T\E[n_2]=0$. 남은 $\E\lVert n_2\rVert^2$은 $\Theta$와 무관한 상수이므로 두 손실의 최소점이 같고, 자료가 충분하면 $\Theta_{N2C}=\Theta_{N2N}$입니다.

**(4) 포아송 손실의 최적과 $\alpha=1/K$.** $x$가 주어졌을 때 $\E[\mathcal L_{PNLL}\mid x]=f-\E[y\mid x]\log f$이고 $\frac{d}{df}=1-\E[y\mid x]/f=0$에서 $f^*(x)=\E[y\mid x]$. 전체 스캔 $\bar y=\sum_ky_k$의 조건부 기댓값은
$$\begin{aligned}\E[\bar y\mid y_1]&=y_1+\sum_{k=2}^K\E[y_k\mid y_1]=y_1+(K-1)\,\E[y_2\mid y_1]\\&=y_1+(K-1)f_{\theta^*_{N2N}}(y_1).\end{aligned}$$
구간 하나의 크기로 $K$로 나누면 $\frac1Ky_1+\big(1-\frac1K\big)f(y_1)$, 곧 $\alpha=1/K$입니다($y_1$은 관측했으니 그대로, 나머지 구간은 $y_1$과 독립인 잡음의 같은 장면).

전체 증명은 증명 모음의 「교차 엔트로피의 기울기는 p − y」, 「Dice와 IoU, Tversky 지수의 관계」, 「Noise2Noise의 해는 Noise2Clean의 해와 같다」, 「포아송 손실의 최소점은 조건부 평균이고 보간 비율은 1/K」에 있습니다([[ch16:16.6|Dice 계수]] [[ch16:16.10|보간 Noise2Noise]]).

### 빈칸 예상

:::ex 빈칸 1 — 다중 레이블 BCE
$$\mathcal L_{BCE}=-\sum_{c=1}^C\Big[y^c\log p_\theta^c(x)+\boxed{\text{(가)}}\Big],\qquad p_\theta^c=\boxed{\text{(나)}}$$
---
(가) $(1-y^c)\log\big[1-p_\theta^c(x)\big]$, (나) $\sigma(f_\theta^c)$ (레이블마다 독립인 시그모이드, $\sum_cp_\theta^c=1$일 필요 없음).
:::

:::ex 빈칸 2 — Dice와 IoU
$\mathrm{DICE}=\dfrac{2TP}{\boxed{\text{(가)}}}$, $\mathrm{IoU}=\dfrac{TP}{\boxed{\text{(나)}}}$, $\mathrm{DICE}=\boxed{\text{(다)}}$
---
(가) $2TP+FP+FN$, (나) $TP+FP+FN$, (다) $\frac{2\,\mathrm{IoU}}{1+\mathrm{IoU}}$. 둘 다 TN이 없습니다.
:::

:::ex 빈칸 3 — 초점 손실
$\mathcal L_{Focal}=-\alpha_t\,\boxed{\text{(가)}}\,\log p_t$이고 $y=0$인 화소에서 $p_t=\boxed{\text{(나)}}$. $\gamma=\boxed{\text{(다)}}$, $\alpha_t=1$이면 교차 엔트로피이다.
---
(가) $(1-p_t)^\gamma$, (나) $1-p$, (다) $0$.
:::

:::ex 빈칸 4 — Tversky 지수
$\mathrm{Tversky}=\frac{TP}{TP+\alpha FP+\beta FN}$에서 $\alpha=\beta=\frac12$이면 $\boxed{\text{(가)}}$, $\alpha=\beta=1$이면 $\boxed{\text{(나)}}$. 놓친 화소를 더 벌하려면 $\boxed{\text{(다)}}$로 둔다.
---
(가) Dice, (나) IoU, (다) $\beta>\alpha$ (민감도를 높임).
:::

:::ex 빈칸 5 — 최소제곱 복원
$y=Ax+\varepsilon$, $A\in\mathbb R^{m\times n}$, $m\ge n$, $\operatorname{rank}A=n$일 때 $\hat x=\arg\min_x\lVert y-Ax\rVert_2^2=\boxed{\text{(가)}}$이고, 최적에서 $\boxed{\text{(나)}}=0$(정규방정식)이다.
---
(가) $(A^TA)^{-1}A^Ty=A^+y$, (나) $A^T(y-A\hat x)$: 잔차가 $A$의 모든 열과 직교합니다.
:::

:::ex 빈칸 6 — Noise2Noise
$$\E\lVert y-x-n_2\rVert^2=\E\lVert y-x\rVert^2+\boxed{\text{(가)}}$$
이 성립하려면 $n_2$가 $\boxed{\text{(나)}}$이어야 한다.
---
(가) $\E\lVert n_2\rVert^2$ (상수), (나) 평균 0이고 입력과 독립.
:::

:::ex 빈칸 7 — 포아송 손실
$\mathcal L_{PNLL}=\boxed{\text{(가)}}$이고, 기대 손실을 최소로 하는 출력은 $f^*(x)=\boxed{\text{(나)}}$이다.
---
(가) $f(x)-y\log f(x)$, (나) $\E[y\mid x]$. 강의 자료의 $y\log f(x)-f(x)$는 최대화할 로그가능도(상수 $-\log y!$ 제외)입니다.
:::

:::ex 빈칸 8 — 보간 Noise2Noise
$\operatorname{pred}(\bar y\mid y_1)=\alpha\,y_1+(1-\alpha)\,\boxed{\text{(가)}}$, $\alpha\approx\boxed{\text{(나)}}$. 20분 중 처음 5분이면 $\alpha=\boxed{\text{(다)}}$.
---
(가) $f_{\theta^*_{N2N}}(y_1)$, (나) $1/K$, (다) $1/4$ ($K=4$).
:::

**관련 개념 정리** [[ch16:16.1|의료 영상 장비]] · [[ch16:16.3|분류의 손실]] · [[ch16:16.4|다중 레이블·지름길]] · [[ch16:16.5|U-Net]] · [[ch16:16.6|Dice·초점·Tversky]] · [[ch16:16.8|복원 과제]] · [[ch16:16.9|Noise2Noise]] · [[ch16:16.10|보간 N2N]] · [[ch16:16.11|포아송 손실·PSNR·SSIM]]
` },

      { id: 'x17', label: '17', title: '적대적 생성 신경망', where: 'Bishop §17.1–17.2',
        secs: ['ch17:17.1', 'ch17:17.1b', 'ch17:17.1c', 'ch17:17.1d', 'ch17:17.1e', 'ch17:17.1f', 'ch17:17.1g', 'ch17:17.2', 'ch17:17.2b'],
        body: R`
### 써야 할 수식

| 개념 | 수식 |
|---|---|
| 생성 모델 | $p(\mathbf x\mid\mathbf w)$, 조건부 $p(\mathbf x\mid\mathbf c,\mathbf w)$; $\mathbf z\sim p(\mathbf z)=\N(\mathbf z\mid\mathbf 0,\mathbf I)$, $\mathbf x=\mathbf g(\mathbf z,\mathbf w)$ |
| 판별기의 교차 엔트로피 | $E(\mathbf w,\boldsymbol\phi)=-\dfrac1N\sum_{n=1}^N\{t_n\ln d_n+(1-t_n)\ln(1-d_n)\}$, $d_n=d(\mathbf x_n,\boldsymbol\phi)$, 진짜 $t=1$, 합성 $t=0$ |
| GAN 오차 함수 | $E_{\text{GAN}}(\mathbf w,\boldsymbol\phi)=-\dfrac1{N_{\text{real}}}\sum_{n\in\text{real}}\ln d(\mathbf x_n,\boldsymbol\phi)-\dfrac1{N_{\text{synth}}}\sum_{n\in\text{synth}}\ln\big(1-d(\mathbf g(\mathbf z_n,\mathbf w),\boldsymbol\phi)\big)$ |
| 기댓값 형태 | $E(p_G,d)=-\E_{\mathbf x\sim p_{\text{Data}}}[\ln d(\mathbf x)]-\E_{\mathbf x\sim p_G}[\ln(1-d(\mathbf x))]$ |
| 교대 학습 | $\Delta\boldsymbol\phi=-\lambda\nabla_{\boldsymbol\phi}E_n(\mathbf w,\boldsymbol\phi)$ (하강), $\Delta\mathbf w=\lambda\nabla_{\mathbf w}E_n(\mathbf w,\boldsymbol\phi)$ (상승) |
| 최적 판별기 | $d^\star(\mathbf x)=\dfrac{p_{\text{Data}}(\mathbf x)}{p_{\text{Data}}(\mathbf x)+p_G(\mathbf x)}$, 로짓 $a^\star=\ln p_{\text{Data}}(\mathbf x)-\ln p_G(\mathbf x)$ |
| JS 발산 | $\mathrm{JS}(p\Vert q)=\tfrac12\mathrm{KL}(p\Vert m)+\tfrac12\mathrm{KL}(q\Vert m)$, $m=\tfrac12(p+q)$, $0\le\mathrm{JS}\le\ln2$ |
| JS 형태 | $E(p_G,d^\star)=\ln4-2\,\mathrm{JS}(p_{\text{Data}}\Vert p_G)\le\ln4$; 최대는 $p_G=p_{\text{Data}}$, $d^\star=\tfrac12$ |
| 조건부 GAN | $d(\mathbf x_n,\mathbf c_n,\boldsymbol\phi)$, $\mathbf g(\mathbf z_n,\mathbf c_n,\mathbf w)$; 평형은 모든 $\mathbf c$에서 $p_G(\mathbf x\mid\mathbf c)=p_{\text{Data}}(\mathbf x\mid\mathbf c)$ |
| 고정 판별기의 최선 응답 | $\max_{p_G}\{-\E_{p_G}[\ln(1-d(\mathbf x))]\}=-\ln(1-d(\mathbf x^\star))$, $\mathbf x^\star=\argmax_{\mathbf x}d(\mathbf x)$ |
| LSGAN | $E_D=\tfrac12\E_{p_{\text{Data}}}[(d(\mathbf x)-1)^2]+\tfrac12\E_{p(\mathbf z)}[d(\mathbf g(\mathbf z))^2]$, $E_G=\tfrac12\E_{p(\mathbf z)}[(d(\mathbf g(\mathbf z))-1)^2]$ |
| 비포화 손실 | 생성기가 $\dfrac1{N_{\text{synth}}}\sum_{n\in\text{synth}}\ln d(\mathbf g(\mathbf z_n,\mathbf w),\boldsymbol\phi)$를 최대화; 로짓 기울기 $d$ 대신 $1-d$ |
| 와서스타인 거리 | $W_p(\mu_x,\nu_x)=\Big(\inf_{\gamma\in\Pi(\mu_x,\nu_x)}\E_{(\mathbf x,\mathbf y)\sim\gamma}\lVert\mathbf x-\mathbf y\rVert^p\Big)^{1/p}$; 평행이동이면 $W_1=\lVert\boldsymbol\theta\rVert$ |
| 쌍대 형태 | $W_1(p_{\text{Data}},p_G)=\sup_{\lVert f\rVert_L\le1}\big\{\E_{p_{\text{Data}}}[f(\mathbf x)]-\E_{p_G}[f(\mathbf x)]\big\}$ |
| WGAN-GP(원 논문) | $\E_{p(\mathbf z)}[d(\mathbf g(\mathbf z,\mathbf w),\boldsymbol\phi)]-\E_{p_{\text{Data}}}[d(\mathbf x,\boldsymbol\phi)]+\eta\,\E_{\hat{\mathbf x}}[(\lVert\nabla_{\hat{\mathbf x}}d(\hat{\mathbf x},\boldsymbol\phi)\rVert-1)^2]$, $\hat{\mathbf x}=\epsilon\mathbf x+(1-\epsilon)\mathbf g(\mathbf z,\mathbf w)$ |
| WGAN-GP(교재 벌점) | 진짜 표본 항 안에 $-\eta\big(\lVert\nabla_{\mathbf x_n}d(\mathbf x_n,\boldsymbol\phi)\rVert^2-1\big)^2$ |
| 전치 합성곱 크기 | 출력 한 변 $(J-1)S+M-2P$; $M=S+2P$이면 $SJ$ |
| 조건부 배치 정규화 | $\operatorname{CBN}(h_i)=\gamma_i(\mathbf e)\dfrac{h_i-\mu_i}{\sqrt{\sigma_i^2+\epsilon}}+\beta_i(\mathbf e)$, $\mathbf e=[\mathbf z_k;\ \mathbf c]$ |
| CycleGAN | $E_{\text{GAN}}(\mathbf w_X,\boldsymbol\phi_X)+E_{\text{GAN}}(\mathbf w_Y,\boldsymbol\phi_Y)+\eta E_{\text{cyc}}(\mathbf w_X,\mathbf w_Y)$ |
| 순환 일관성 | $E_{\text{cyc}}=\dfrac1{N_X}\sum_{n\in X}\lVert\mathbf g_X(\mathbf g_Y(\mathbf x_n))-\mathbf x_n\rVert_1+\dfrac1{N_Y}\sum_{n\in Y}\lVert\mathbf g_Y(\mathbf g_X(\mathbf y_n))-\mathbf y_n\rVert_1$ |
| 잠재 공간 | $\mathbf z(t)=(1-t)\mathbf z_a+t\,\mathbf z_b$, $\mathbf z_{\text{new}}=\bar{\mathbf z}_A-\bar{\mathbf z}_B+\bar{\mathbf z}_C$ |

### 그림 문제

:::fig m17Arch
:::

**빈칸 → 답.** 입력 $\mathbf z$(잠재 변수, $p(\mathbf z)$에서) → 생성기 $\mathbf g(\mathbf z,\mathbf w)$ → 합성 영상; 진짜 영상과 합성 영상이 하나씩 → 판별기 $d(\mathbf x,\boldsymbol\phi)$ → $t$(진짜 1, 합성 0). 조건부 GAN이면 $\mathbf c$가 생성기와 판별기 **모두**에 들어갑니다.

:::fig m17Train
:::

**그릴 것.** (a) 학습 초기: 두 밀도가 떨어져 있고 $d^\star$(점선)는 $p_{\text{Data}}$ 쪽 1에서 사이에서 0으로 떨어짐 · (b) $p_G$가 $p_{\text{Data}}$ 쪽으로 다가감 · (c) 평형: $p_G=p_{\text{Data}}$, $d^\star=\tfrac12$인 수평선.

:::fig m17Dstar
:::

**빈칸 → 답.** $p_{\text{Data}}=\N(0,1)$, $p_G=\N(2,1)$이면 $d^\star(x)=\sigma(2-2x)$. $d^\star(0)=0.881$, 두 밀도가 같은 $x=1$에서 $0.5$, $d^\star(2)=0.119$.

:::fig m17Sat
:::

**그릴 것.** 왼쪽(가로축 $d$): $-\ln d$는 $d\to0$에서 솟고, $\ln(1-d)$는 $d=0$에서 기울기 $-1$로 완만. 오른쪽(가로축 로짓 $a$): 원래 목적의 로짓 기울기 $d=\sigma(a)$는 $a\to-\infty$에서 0(포화), 비포화 목적의 $1-d$는 1에 가까움.

:::fig m17Wass
:::

**그릴 것.** 왼쪽: $\mu_x$를 $\theta$만큼 옮긴 $\nu_x$, 흙을 모두 $\theta$씩 옮겨 $W_1=\theta$. 오른쪽(가로축 $\theta$): $W_1=\lvert\theta\rvert$는 V자, JS는 $\theta$가 커지면 $\ln2$에서 평평(기울기 0).

:::fig m17Dcgan
:::

**빈칸 → 답.** $\mathbf z\in\mathbb R^{100}$ → 투영 $4\times4\times1024$ → $8\times8\times512$ → $16\times16\times256$ → $32\times32\times128$ → $64\times64\times3$. 전치 합성곱 1–4가 층마다 공간 크기 ×2, 채널 ½($4\times4$ 필터, 보폭 2, 패딩 1).

:::fig m17CycleNet
:::

**빈칸 → 답.** 위: $\mathbf x_n$ → $\mathbf g_Y$ → $d_Y$(진짜 그림 $\mathbf y_n$과 비교) → $E_{\text{GAN}}$, 같은 출력 → $\mathbf g_X$ → $E_{\text{cyc}}$. 아래: $\mathbf y_n$ → $\mathbf g_X$ → $d_X$(진짜 사진 $\mathbf x_n$과 비교) → $E_{\text{GAN}}$, → $\mathbf g_Y$ → $E_{\text{cyc}}$.

### 이유를 쓰는 문제

**왜 생성기는 $\ln(1-d)$ 대신 $\ln d$를 쓰나(비포화 손실)?** 학습 초기의 합성 표본은 판별기가 $d\approx0$으로 자신 있게 거부합니다. 원래 목적 $-\ln(1-d)$의 로짓 기울기는 $d$라 바로 이 영역에서 0으로 포화해 생성기가 고칠 신호를 거의 받지 못합니다. $\ln d$를 최대화하면 로짓 기울기가 $1-d\approx1$로, 방향은 같고 크기가 $(1-d)/d$배라 학습이 빠르고 안정적입니다. 평형은 같지만 더는 영합 게임이 아닙니다.

**왜 판별기가 너무 강하면 학습이 멈추나?** 두 분포가 멀리 떨어져 있으면 최적 판별기는 그 사이에서 1에서 0으로 매우 가파르게 떨어지고, 진짜·합성 표본 근처에서는 거의 평평해 기울기가 사실상 0입니다. JS로 보면 지지 집합이 겹치지 않을 때 $\mathrm{JS}=\ln2$로 일정해 생성기를 조금 옮겨도 목적이 변하지 않습니다. 처방은 판별기 평활화(LSGAN, 인스턴스 잡음), 비포화 손실, 와서스타인 거리입니다.

**왜 모드 붕괴가 생기나?** 판별기를 고정하면 생성기가 바꿀 수 있는 항은 $-\E_{p_G}[\ln(1-d)]$뿐이고, 이를 최대로 하는 것은 $d$가 가장 큰 한 점 $\mathbf x^\star$에 확률을 모두 몰아주는 것입니다. 판별기가 그 점을 낮추면 생성기는 다른 한 모드로 옮겨 갈 뿐 다양성을 되찾지 않을 수 있습니다. JS 형태가 빠진 모드를 벌하는 것은 판별기를 매번 끝까지 최적화한다는 이상화 아래의 이야기입니다.

**왜 와서스타인 거리가 더 나은 신호를 주나?** 와서스타인 거리는 생성 분포를 자료 분포로 옮기는 데 드는 최소 노력이라, 평행이동이면 $W_1=\lVert\boldsymbol\theta\rVert$로 떨어진 거리에 비례합니다. 지지 집합이 겹치지 않아도 줄어드는 방향을 알려 주므로 생성기가 어느 쪽으로 얼마나 가야 하는지 압니다. JS는 거리와 무관하게 $\ln2$입니다.

**왜 기울기 노름을 1 근처로 묶나(WGAN-GP)?** $W_1$의 쌍대 형태는 1-립시츠 함수 위의 상한이고, 1-립시츠면 기울기 노름이 어디서나 1 이하이며 최적 비평가는 옮겨지는 점들을 잇는 선 위에서 노름이 정확히 1입니다. 가중치 자르기는 비평가의 표현력을 줄이고 $c$에 따라 기울기가 터지거나 사라지므로, 대신 노름이 1에서 벗어나면 벌점을 줍니다.

**왜 조건부 GAN은 판별기에도 $\mathbf c$를 주나?** 판별기가 $\mathbf c$를 모르면 “7을 주문받고 그린 3”도 그럴듯하기만 하면 통과해, 생성기가 조건을 무시해도 벌을 받지 않습니다. 판별기가 $(\mathbf x,\mathbf c)$ 쌍을 보고 판정해야 조건과 영상의 짝이 학습되고, 평형이 모든 $\mathbf c$에서 $p_G(\mathbf x\mid\mathbf c)=p_{\text{Data}}(\mathbf x\mid\mathbf c)$가 됩니다.

**왜 CycleGAN에 순환 일관성이 필요하나?** 적대적 오차는 출력이 목표 영역의 **분포**에 속해 보이게 할 뿐, 어떤 입력이 어떤 출력과 짝인지는 정하지 않습니다. 모든 사진을 똑같은 그럴듯한 그림 하나로 보내도 판별기는 속습니다. 왕복한 영상과 원본의 L1 오차를 더하면 두 생성기가 근사적으로 서로의 역함수가 되어 입력 내용이 보존됩니다. 다만 해부학적 정확성(종양을 지우지 않음)까지 보장하지는 않습니다.

**왜 GAN은 밀도 없이 학습할 수 있나?** $p_G$를 식으로 쓰려면 변수변환의 야코비안이 필요하고, $\dim\mathbf z<\dim\mathbf x$처럼 $\mathbf g$가 가역이 아니면 아예 쓸 수 없습니다. GAN은 $\E_{\mathbf x\sim p_G}[f(\mathbf x)]=\E_{\mathbf z\sim p(\mathbf z)}[f(\mathbf g(\mathbf z,\mathbf w))]$처럼 표본 평균만 쓰고, 생성기를 가르치는 신호는 판별기를 거쳐 오는 기울기뿐인 암묵적 모델입니다. 밀도를 정확히 계산하는 정규화 흐름과 대비됩니다.

### 목록 문제

1. **GAN의 세 구성 요소**: 잠재 변수 $\mathbf z\sim p(\mathbf z)$(보통 $\N(\mathbf z\mid\mathbf 0,\mathbf I)$) · 생성기 $\mathbf x=\mathbf g(\mathbf z,\mathbf w)$ · 판별기 $d(\mathbf x,\boldsymbol\phi)\in(0,1)$(입력이 진짜일 확률, 시그모이드 유닛 하나).
2. **교대 학습의 한 반복**: ① 진짜 미니배치와 $\mathbf z_n\sim p(\mathbf z)$를 뽑는다 ② $\mathbf w$를 고정하고 $\boldsymbol\phi$를 한(몇) 걸음 내린다 ③ $\boldsymbol\phi$를 고정하고 새 $\mathbf z$로 $\mathbf w$를 한 걸음 올린다(기울기는 판별기를 거쳐 역전파, 판별기 모수는 그대로).
3. **$d^\star$·JS 결과의 세 전제**: 판별기가 모든 함수를 표현 · 기댓값을 정확히 계산 · 생성기를 바꿀 때마다 판별기를 끝까지 최적화.
4. **학습의 두 문제와 처방**: 모드 붕괴 · 기울기 소실 → 판별기 평활화(LSGAN의 실숫값 출력과 제곱오차, 인스턴스 잡음) · 비포화 생성기 손실 · WGAN과 WGAN-GP.
5. **립시츠 조건을 지키는 두 방법**: 가중치 자르기(모든 가중치를 $[-c,c]$로) · 기울기 벌점.
6. **DCGAN의 안정화 권고**: 풀링 대신 보폭이 있는 (전치) 합성곱 · 배치 정규화 · 생성기 ReLU(출력층 tanh) · 판별기 LeakyReLU.
7. **BigGAN의 세 요소**: $\mathbf z$를 나눠 클래스 $\mathbf c$와 이어 붙여 블록마다 입력(조건부 배치 정규화) · 비국소(셀프 어텐션) 블록 · 잔차 블록.
8. **CycleGAN의 네 망**: $\mathbf g_Y$(사진 → 그림) · $\mathbf g_X$(그림 → 사진) · $d_Y$(진짜 그림 대 생성 그림) · $d_X$(진짜 사진 대 생성 사진).
9. **잠재 공간의 성질**: 매끄러운 보간(외우지 않았다는 증거) · 분리된 표현(방향 하나 = 속성 하나) · 속성별 평균 벡터의 산술.

### 짧은 유도

**(1) 최적 판별기.** 판별기가 어떤 함수든 표현한다면
$$E(p_G,d)=-\int\big\{p_{\text{Data}}(\mathbf x)\ln d(\mathbf x)+p_G(\mathbf x)\ln(1-d(\mathbf x))\big\}\,d\mathbf x$$
를 점마다 최소화하면 됩니다. $a=p_{\text{Data}}(\mathbf x)$, $b=p_G(\mathbf x)$, $f(y)=-a\ln y-b\ln(1-y)$로 두면
$$f'(y)=-\frac ay+\frac b{1-y}=0\ \Rightarrow\ y=\frac a{a+b},\qquad f''(y)=\frac a{y^2}+\frac b{(1-y)^2}>0.$$
따라서 $d^\star(\mathbf x)=\frac{p_{\text{Data}}(\mathbf x)}{p_{\text{Data}}(\mathbf x)+p_G(\mathbf x)}$입니다.

**(2) $E(p_G,d^\star)=\ln4-2\,\mathrm{JS}$.** $m=\tfrac12(p_{\text{Data}}+p_G)$로 두면 $d^\star=\frac{p_{\text{Data}}}{2m}$, $1-d^\star=\frac{p_G}{2m}$이므로
$$\begin{aligned}E(p_G,d^\star)&=-\E_{p_{\text{Data}}}\Big[\ln\frac{p_{\text{Data}}}{m}\Big]+\ln2-\E_{p_G}\Big[\ln\frac{p_G}{m}\Big]+\ln2\\&=\ln4-\mathrm{KL}(p_{\text{Data}}\Vert m)-\mathrm{KL}(p_G\Vert m)=\ln4-2\,\mathrm{JS}.\end{aligned}$$
$\mathrm{JS}\ge0$이고 두 KL이 모두 0일 때, 곧 $p_{\text{Data}}=m=p_G$일 때만 0이므로 최댓값은 $\ln4\approx1.386$, 그때 $d^\star=\tfrac12$입니다.

**(3) 비포화 손실의 기울기.** $d=\sigma(a)$이면 $-\ln(1-\sigma(a))=\ln(1+e^a)$, $\ln\sigma(a)=-\ln(1+e^{-a})$이므로
$$\frac{\partial}{\partial a}\big[-\ln(1-\sigma(a))\big]=\frac{e^a}{1+e^a}=d,\qquad \frac{\partial}{\partial a}\ln\sigma(a)=\frac{e^{-a}}{1+e^{-a}}=1-d.$$
부호가 같아 방향은 같고 크기 비는 $(1-d)/d$입니다. $d=0.01$이면 $0.99$ 대 $0.01$로 99배입니다.

**(4) 평행이동에서 JS는 $\ln2$, $W_1$은 $\lVert\boldsymbol\theta\rVert$.** 지지 집합이 겹치지 않으면 $p>0$인 곳에서 $q=0$이라 $m=\tfrac12p$, $\mathrm{KL}(p\Vert m)=\E_p[\ln2]=\ln2$이고 $q$ 쪽도 같아 $\mathrm{JS}=\ln2$로 $\boldsymbol\theta$와 무관합니다. $W_1$은 위로 $\mathbf Y=\mathbf X+\boldsymbol\theta$인 결합으로 $\E\lVert\mathbf X-\mathbf Y\rVert=\lVert\boldsymbol\theta\rVert$이므로 $W_1\le\lVert\boldsymbol\theta\rVert$, 아래로 어떤 결합이든 $\E\lVert\mathbf X-\mathbf Y\rVert\ge\lVert\E[\mathbf X-\mathbf Y]\rVert=\lVert\boldsymbol\theta\rVert$(노름은 볼록, 옌센)이므로 $W_1=\lVert\boldsymbol\theta\rVert$입니다.

전체 증명은 증명 모음의 「최적 판별기는 p_Data/(p_Data+p_G)이다」, 「최적 판별기에서 오차는 ln 4 − 2 JS」, 「ln(1 − d)는 d → 0에서 포화하고 ln d는 포화하지 않는다」, 「평행이동에서 W₁은 거리에 비례하고 JS는 ln 2로 포화한다」에 있습니다([[ch17:17.1c|최적 판별기와 JS]] [[ch17:17.1g|와서스타인 거리]]).

### 빈칸 예상

:::ex 빈칸 1 — GAN 오차 함수
$$E_{\text{GAN}}(\mathbf w,\boldsymbol\phi)=-\frac1{N_{\text{real}}}\sum_{n\in\text{real}}\boxed{\text{(가)}}-\frac1{N_{\text{synth}}}\sum_{n\in\text{synth}}\boxed{\text{(나)}}$$
판별기는 이것을 $\boxed{\text{(다)}}$, 생성기는 $\boxed{\text{(라)}}$한다.
---
(가) $\ln d(\mathbf x_n,\boldsymbol\phi)$, (나) $\ln\big(1-d(\mathbf g(\mathbf z_n,\mathbf w),\boldsymbol\phi)\big)$, (다) 최소화, (라) 최대화.
:::

:::ex 빈칸 2 — 교대 갱신
$\Delta\boldsymbol\phi=\boxed{\text{(가)}}\,\lambda\nabla_{\boldsymbol\phi}E_n(\mathbf w,\boldsymbol\phi)$, $\Delta\mathbf w=\boxed{\text{(나)}}\,\lambda\nabla_{\mathbf w}E_n(\mathbf w,\boldsymbol\phi)$
---
(가) $-$ (판별기는 경사 하강), (나) $+$ (생성기는 경사 상승). 생성기 갱신 때 판별기 모수는 고정합니다.
:::

:::ex 빈칸 3 — 최적 판별기와 평형
$d^\star(\mathbf x)=\boxed{\text{(가)}}$, $E(p_G,d^\star)=\boxed{\text{(나)}}-2\,\mathrm{JS}(p_{\text{Data}}\Vert p_G)$. 평형에서 $d^\star=\boxed{\text{(다)}}$.
---
(가) $\frac{p_{\text{Data}}(\mathbf x)}{p_{\text{Data}}(\mathbf x)+p_G(\mathbf x)}$, (나) $\ln4$, (다) $\tfrac12$ ($p_G=p_{\text{Data}}$).
:::

:::ex 빈칸 4 — 비포화 손실
생성기는 $-\frac1{N_{\text{synth}}}\sum_n\ln\big(1-d(\mathbf g(\mathbf z_n,\mathbf w),\boldsymbol\phi)\big)$ 대신 $\boxed{\text{(가)}}$를 최대화한다. 표본 하나의 로짓 기울기는 원래 $\boxed{\text{(나)}}$, 수정 후 $\boxed{\text{(다)}}$이다.
---
(가) $\frac1{N_{\text{synth}}}\sum_{n\in\text{synth}}\ln d(\mathbf g(\mathbf z_n,\mathbf w),\boldsymbol\phi)$, (나) $d$, (다) $1-d$.
:::

:::ex 빈칸 5 — 와서스타인 거리
$W_p(\mu_x,\nu_x)=\Big(\inf_{\gamma\in\boxed{\text{(가)}}}\E_{(\mathbf x,\mathbf y)\sim\gamma}\lVert\mathbf x-\mathbf y\rVert^p\Big)^{1/p}$. $\nu_x$가 $\mu_x$를 $\boldsymbol\theta$만큼 옮긴 분포이면 $W_1=\boxed{\text{(나)}}$, 지지 집합이 겹치지 않을 때 JS는 $\boxed{\text{(다)}}$.
---
(가) $\Pi(\mu_x,\nu_x)$ (주변분포가 $\mu_x,\nu_x$인 결합분포 전체), (나) $\lVert\boldsymbol\theta\rVert$, (다) $\ln2$.
:::

:::ex 빈칸 6 — WGAN-GP의 보간점
원 논문의 기울기 벌점 $\eta\,\E_{\hat{\mathbf x}}\big[(\lVert\nabla_{\hat{\mathbf x}}d(\hat{\mathbf x},\boldsymbol\phi)\rVert-1)^2\big]$에서 $\hat{\mathbf x}=\boxed{\text{(가)}}$, $\epsilon\sim\boxed{\text{(나)}}$.
---
(가) $\epsilon\mathbf x+(1-\epsilon)\mathbf g(\mathbf z,\mathbf w)$ (진짜와 합성 사이의 점), (나) $U(0,1)$.
:::

:::ex 빈칸 7 — 순환 일관성
$$E_{\text{cyc}}=\frac1{N_X}\sum_{n\in X}\boxed{\text{(가)}}+\frac1{N_Y}\sum_{n\in Y}\lVert\mathbf g_Y(\mathbf g_X(\mathbf y_n))-\mathbf y_n\rVert_1$$
전체 목적은 $E_{\text{GAN}}(\mathbf w_X,\boldsymbol\phi_X)+E_{\text{GAN}}(\mathbf w_Y,\boldsymbol\phi_Y)+\boxed{\text{(나)}}$이다.
---
(가) $\lVert\mathbf g_X(\mathbf g_Y(\mathbf x_n))-\mathbf x_n\rVert_1$, (나) $\eta E_{\text{cyc}}(\mathbf w_X,\mathbf w_Y)$. 원 논문은 $\eta=10$입니다.
:::

:::ex 빈칸 8 — 전치 합성곱과 DCGAN
출력 한 변 $=\boxed{\text{(가)}}$. $M=4$, $S=2$, $P=1$이면 $J=8$에서 $\boxed{\text{(나)}}$가 되고, DCGAN 생성기는 $4\times4\times1024\to8\times8\times512\to\boxed{\text{(다)}}\to32\times32\times128\to64\times64\times3$이다.
---
(가) $(J-1)S+M-2P$, (나) $7\cdot2+4-2=16$, (다) $16\times16\times256$.
:::

**관련 개념 정리** [[ch17:17.1|GAN 구조]] · [[ch17:17.1b|판별기 오차·교대 학습]] · [[ch17:17.1c|최적 판별기·JS]] · [[ch17:17.1d|조건부 GAN]] · [[ch17:17.1e|모드 붕괴·평활화]] · [[ch17:17.1f|비포화 손실]] · [[ch17:17.1g|WGAN-GP]] · [[ch17:17.2|DCGAN·BigGAN]] · [[ch17:17.2b|CycleGAN]]
` },
    ],
  });
})();
