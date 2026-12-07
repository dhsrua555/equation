/* 실전 모의고사 IV — 교재 6장(07단원)과 10장(13–14단원). 2026-09-29 추가, 2026-10-23 풀이를 자세히 고침. 연습문제와 겹치지 않는 문항입니다. */
window.EM = window.EM || { chapters: [], exams: [] };
(function () {
  const R = String.raw;
  EM.exams.push(
  {
    id: 'x4', group: '중간고사 범위', roman: 'IV', kind: '교재 6·10장 범위', title: '심층 신경망과 합성곱 신경망', scopeText: '07, 13–14 단원',
    desc: '다층 신경망의 모수·활성화·오차함수와 대조 학습, 합성곱의 계산·크기·모수, 수용 영역, IoU·FGSM·전치 합성곱·스타일 행렬. 계산과 유도를 섞었습니다.',
    minutes: 90, plot: 'gabor',
    problems: [
      { ch: 'ch07', type: 'num', lv: 1, pts: 6, q: R`How many parameters (including biases) does a two-layer network with 20 inputs, 50 hidden units and 5 outputs have?`, ans: '1305', ansTex: R`21\cdot50+51\cdot5=1305`,
        sol: R`
**핵심.** 2층 신경망의 모수는 층마다 (들어오는 유닛 수 + 편향 1) × (그 층의 유닛 수)입니다.
$$(D+1)M+(M+1)K$$

1. 첫 층(입력 → 은닉): 은닉 유닛 $j$마다 가중치 $w_{ji}^{(1)}$가 $D=20$개, 편향 $w_{j0}^{(1)}$이 1개이므로 $(D+1)M=21\cdot50=1050$개입니다.
2. 둘째 층(은닉 → 출력): 출력 유닛 $k$마다 은닉 유닛에서 오는 가중치 $M=50$개와 편향 1개가 있으므로 $(M+1)K=51\cdot5=255$개입니다.
3. 합: $1050+255=1305$개.

**답.** $1305$

**자주 하는 실수.** 편향을 빼먹으면 $20\cdot50+50\cdot5=1250$이 됩니다. $x_0=1$, $z_0=1$을 덧붙여 편향을 가중치에 흡수한다고 생각하면 $\mathbf W^{(1)}$은 $50\times21$, $\mathbf W^{(2)}$는 $5\times51$ 행렬이라 빠뜨리지 않습니다. 입력층까지 세어 “3층”이라 불러도 모수 개수는 같습니다.

**검산.** 행렬 크기로 다시 세면 $50\cdot21+5\cdot51=1050+255=1305$로 같습니다. 모수의 약 $80\%$($1050/1305\approx0.8046$)가 첫 층에 있어, 입력이 커질수록 첫 층이 모수를 지배합니다.

관련: [[ch07:6.2|2층 신경망과 파라미터 행렬]]` },
      { ch: 'ch07', type: 'num', lv: 2, pts: 5, q: R`A two-layer network ($D=10$, $M=3$, $K=10$) uses the identity as its hidden-unit activation function. What is the maximum possible rank of the linear map $\mathbf W^{(2)}\mathbf W^{(1)}$ that it represents?`, ans: '3', ansTex: R`3`,
        sol: R`
**핵심.** $h$가 항등함수이면 망 전체가 선형사상 $\mathbf y=\mathbf W^{(2)}\mathbf W^{(1)}\mathbf x$입니다(편향은 상수항만 더할 뿐 선형 부분의 계수와 무관). 행렬곱의 계수는 각 인자의 계수를 넘지 못합니다.
$$\operatorname{rank}(\mathbf A\mathbf B)\le\min\{\operatorname{rank}\mathbf A,\ \operatorname{rank}\mathbf B\}$$

1. 크기: 편향을 뺀 가중치 행렬은 $\mathbf W^{(1)}\in\mathbb R^{M\times D}=\mathbb R^{3\times10}$, $\mathbf W^{(2)}\in\mathbb R^{K\times M}=\mathbb R^{10\times3}$이고, 곱은 $10\times10$ 행렬입니다.
2. 각 인자의 계수: 행렬의 계수는 행 수와 열 수를 넘지 못하므로 $\operatorname{rank}\mathbf W^{(1)}\le\min(3,10)=3$, $\operatorname{rank}\mathbf W^{(2)}\le\min(10,3)=3$.
3. 따라서 $\operatorname{rank}(\mathbf W^{(2)}\mathbf W^{(1)})\le3=\min(D,M,K)$입니다.
4. 상한 3은 실제로 이룰 수 있습니다: $\mathbf W^{(1)}$을 $\mathbf I_{10}$의 첫 세 행, $\mathbf W^{(2)}$를 그 전치로 두면 곱은 대각선의 첫 세 칸만 1인 행렬이라 계수가 3입니다.

**답.** $3$

**자주 하는 실수.** 곱이 $10\times10$이라 계수 10이라고 답하는 것. 은닉 유닛 3개가 정보가 지나가는 **병목**이라, 출력은 3차원 부분공간 안에만 놓입니다.

**검산.** 단원의 설명대로 선형 병목망은 주성분분석처럼 10차원 입력을 3개 방향으로 압축했다가 되살리므로 계수 3과 맞습니다.

관련: [[ch07:6.2|선형 은닉 유닛과 병목]]` },
      { ch: 'ch07', type: 'num', lv: 2, pts: 6, q: R`The similarity between the anchor and the positive example is $0.9$, and its similarity to each of four negative examples is $0.1$. Find the InfoNCE loss. (4 decimal places)`, ans: '-ln(exp(0.9)/(exp(0.9)+4*exp(0.1)))', ansTex: R`\approx1.0287`,
        sol: R`
**핵심.** InfoNCE 손실은 기준–양성 유사도를 정답 클래스의 로짓, 기준–음성 유사도를 오답 클래스의 로짓으로 둔 소프트맥스 교차 엔트로피입니다.
$$E=-\ln\frac{e^{s^+}}{e^{s^+}+\sum_{n=1}^Ne^{s_n^-}}$$

1. 양성 항: $e^{0.9}\approx2.4596$.
2. 음성 항: 네 개 모두 $e^{0.1}\approx1.1052$이므로 합은 $4\times1.1052\approx4.4207$.
3. 분모: 양성 항도 분모에 들어가므로 $2.4596+4.4207=6.8803$.
4. 비: $2.4596/6.8803\approx0.3575$. 다섯 후보 중 양성 예를 “정답”으로 고를 소프트맥스 확률입니다.
5. 손실: $E=-\ln0.3575\approx1.0287$.

**답.** $E\approx1.0287$

**자주 하는 실수.** 분모에서 양성 항을 빼면 $-\ln(2.4596/4.4207)\approx0.5863$, 상용로그를 쓰면 $0.4467$이 나옵니다. 둘 다 정의와 다릅니다. 손실의 로그는 자연로그입니다.

**검산.** 분자·분모를 $e^{0.9}$로 나누면 $E=\ln(1+4e^{-0.8})=\ln(1+1.7973)=\ln2.7973\approx1.0287$로 같습니다. 양성·음성 유사도가 모두 같다면 $E=\ln5\approx1.609$이므로, 양성 쌍이 더 가까운 지금은 그보다 작아야 맞습니다.

관련: [[ch07:6.3c|대조 학습과 InfoNCE 손실]]` },
      { ch: 'ch07', type: 'num', lv: 2, pts: 6, q: R`A softmax is applied to the logits $\mathbf a=(1,0,-1)$, and the correct class is the first one. Find $\partial E/\partial a_1$ ($E=-\sum_kt_k\ln y_k$). (4 decimal places)`, ans: 'exp(1)/(exp(1)+1+exp(-1))-1', ansTex: R`y_1-1\approx-0.3348`,
        sol: R`
**핵심.** 소프트맥스 출력과 다중 클래스 교차 엔트로피의 짝(정준 연결)에서는 한 표본의 오차에 대해 $\dfrac{\partial E}{\partial a_k}=y_k-t_k$입니다.

1. 지수: $e^1\approx2.7183$, $e^0=1$, $e^{-1}\approx0.3679$, 합 $4.0862$.
2. 소프트맥스: $y_1=2.7183/4.0862\approx0.6652$ (참고로 $y_2\approx0.2447$, $y_3\approx0.0900$, 합 1).
3. 목표: 정답이 첫째 클래스이므로 1-of-$K$ 부호화로 $\mathbf t=(1,0,0)$, $t_1=1$.
4. 기울기: $\partial E/\partial a_1=y_1-t_1=0.6652-1\approx-0.3348$.

**답.** $\partial E/\partial a_1=y_1-1\approx-0.3348$

**자주 하는 실수.** 부호를 거꾸로 $t_1-y_1=+0.3348$로 쓰는 것. 기울기가 음수여야 경사하강법 $a_1\leftarrow a_1-\eta\,\partial E/\partial a_1$이 정답 로짓 $a_1$을 키웁니다. $y_1$ 자체($0.6652$)를 답하는 실수도 흔합니다.

**검산.** 직접 미분해도 같습니다: $E=-\ln y_1=-a_1+\ln\sum_je^{a_j}$이므로 $\partial E/\partial a_1=-1+\frac{e^{a_1}}{\sum_je^{a_j}}=y_1-1$. 세 성분 $\mathbf y-\mathbf t=(-0.3348,\,0.2447,\,0.0900)$의 합이 0인 것도 $\sum_ky_k=\sum_kt_k=1$과 맞습니다.

관련: [[ch07:6.4|다중 클래스 교차 엔트로피]]` },
      { ch: 'ch07', type: 'mc', lv: 1, pts: 5, q: R`A network must decide, for a single chest X-ray, whether a “nodule”, a “pneumothorax” and “cardiomegaly” are **each** present. Which output layer and error function are appropriate?`,
        choices: [R`3 softmax outputs + multiclass cross-entropy`, R`3 linear outputs + sum-of-squares error`, R`3 sigmoid outputs + sum of binary cross-entropies`, R`3 tanh outputs + sum-of-squares error`], ans: 2,
        sol: R`
**핵심.** 목표값의 분포가 출력 활성화와 오차함수를 정합니다. 세 소견은 한 영상에 **동시에** 있을 수 있어 서로 배타적이지 않으므로, 소견마다 따로인 베르누이 분포, 곧 $K=3$개의 독립 이진 분류로 봅니다.
$$E=-\sum_{k=1}^3\{t_k\ln y_k+(1-t_k)\ln(1-y_k)\},\qquad y_k=\sigma(a_k)$$

1. 레이블은 $t_k\in\{0,1\}$ 세 개이고 $(1,1,0)$처럼 여러 개가 동시에 1일 수 있습니다.
2. 각 $y_k=\sigma(a_k)$를 $p(t_k=1\mid\mathbf x)$로 해석하고 조건부 독립을 가정하면 $p(\mathbf t\mid\mathbf x)=\prod_ky_k^{t_k}(1-y_k)^{1-t_k}$.
3. 그 음의 로그가 위의 이진 교차 엔트로피의 합입니다.

**답.** ③ 시그모이드 3개 + 이진 교차 엔트로피의 합

**보기 검토.** ① 소프트맥스는 $\sum_ky_k=1$이라 “셋 중 정확히 하나”인 배타적 클래스에 씁니다. 결절과 기흉이 함께 있는 영상을 나타낼 수 없습니다. ② 선형 출력 + 제곱오차는 실수 목표(가우시안)의 회귀 짝이라 출력이 확률로 해석되지 않습니다. ③ 정답. ④ tanh 출력은 $(-1,1)$ 범위라 확률이 아니고, 제곱오차는 크게 틀린 예측에서 기울기가 작아 학습이 느립니다.

관련: [[ch07:6.4|출력 활성화와 오차함수의 짝]]` },
      { ch: 'ch07', type: 'num', lv: 2, pts: 5, q: R`In a regression with two targets ($K=2$), the residual vectors of three samples are $(0.2,-0.1)$, $(0.3,0)$, $(-0.2,0.4)$. Find the maximum likelihood estimate of the noise variance. (4 decimal places)`, ans: '0.34/6', ansTex: R`\tfrac{0.34}{6}\approx0.0567`,
        sol: R`
**핵심.** 목표가 $K$개이고 공통 잡음 분산 $\sigma^2\mathbf I$인 가우시안 모델 $\N(\mathbf t\mid\mathbf y(\mathbf x,\mathbf w),\sigma^2\mathbf I)$에서, 잡음 분산의 최대가능도 해는 모든 표본·모든 성분에 걸친 잔차 제곱의 평균입니다.
$$\sigma^{2\star}=\frac1{NK}\sum_{n=1}^N\lVert\mathbf y(\mathbf x_n,\mathbf w^\star)-\mathbf t_n\rVert^2$$

1. 잔차 노름 제곱: $\lVert(0.2,-0.1)\rVert^2=0.04+0.01=0.05$, $\lVert(0.3,0)\rVert^2=0.09$, $\lVert(-0.2,0.4)\rVert^2=0.04+0.16=0.20$.
2. 합: $0.05+0.09+0.20=0.34$.
3. 나눌 수: 표본 $N=3$개 × 목표 $K=2$개, 곧 독립인 가우시안 성분 $6$개.
4. $\sigma^{2\star}=0.34/6\approx0.0567$.

**답.** $\sigma^{2\star}=\tfrac{0.34}6\approx0.0567$

**자주 하는 실수.** $N$으로만 나눠 $0.34/3\approx0.1133$을 답하는 것. 이 값은 잔차 벡터(성분 두 개)의 평균 제곱 길이이지 성분 하나의 분산이 아닙니다.

**검산.** 음의 로그가능도 중 $\sigma^2$에 의존하는 부분 $\frac{S}{2\sigma^2}+\frac{NK}2\ln\sigma^2$ ($S=0.34$)를 $\sigma^2$로 미분해 0으로 두면 $-\frac{S}{2\sigma^4}+\frac{NK}{2\sigma^2}=0$, 곧 $\sigma^2=S/(NK)$로 같은 식입니다. $K=1$이면 단원의 $\sigma^{2\star}=\frac1N\sum_n(y_n-t_n)^2$로 돌아갑니다.

관련: [[ch07:6.4|회귀의 오차함수와 잡음 분산]]` },
      { ch: 'ch13', type: 'num', lv: 1, pts: 6, q: R`A $7\times7$ filter is applied to a $128\times128$ image with padding 3 and stride 2. What is the side length of the output?`, ans: '64', ansTex: R`\lfloor127/2\rfloor+1=64`,
        sol: R`
**핵심.** 한 변 $J$, 필터 $M$, 패딩 $P$, 보폭 $S$일 때 특징 맵의 한 변은
$$\Big\lfloor\frac{J+2P-M}S\Big\rfloor+1$$
입니다.

1. 패딩 후 길이: 양쪽에 3씩 붙으므로 $J+2P=128+6=134$.
2. 필터가 움직일 여유: $134-7=127$.
3. 보폭으로 나눔: $127/2=63.5$, 내림하면 $63$. 남는 반 칸은 마지막 창이 영상을 벗어나므로 버립니다.
4. 첫 위치를 더함: $63+1=64$.

**답.** $64$

**자주 하는 실수.** 패딩을 한쪽에만 더하면 $\lfloor(128+3-7)/2\rfloor+1=63$, 패딩을 빼먹으면 $\lfloor121/2\rfloor+1=61$, 내림 대신 반올림하면 $65$가 됩니다.

**검산.** $P=3=(7-1)/2$는 $7\times7$ 필터의 같은(same) 패딩이라 보폭 1이면 출력이 $128$이고, 보폭 2는 이를 대략 절반으로 줄이므로 $64$와 맞습니다. 창의 시작 위치로 세어도 $t$번째 창은 $2t$에서 시작해 $2t+6$에서 끝나고 $2t+6\le133$이어야 하므로 $t=0,1,\dots,63$의 64개입니다.

관련: [[ch13:10.2c|패딩과 보폭]]` },
      { ch: 'ch13', type: 'num', lv: 1, pts: 6, q: R`How many parameters (including biases) does a convolutional layer with 512 filters of size $3\times3$ applied to a 256-channel input have?`, ans: '(9*256+1)*512', ansTex: R`1{,}180{,}160`,
        sol: R`
**핵심.** 다채널 합성곱층의 필터 하나는 $M\times M\times C_{\text{IN}}$ 크기로 모든 입력 채널에 걸치고, 필터(출력 채널)마다 편향이 하나라 모수는
$$(M^2C_{\text{IN}}+1)\,C_{\text{OUT}}$$
입니다. 가중치를 모든 위치에서 공유하므로 영상 크기와 무관합니다.

1. 필터 하나의 가중치: $3\times3\times256=2304$개.
2. 편향을 더함: $2304+1=2305$개.
3. 필터 수 $C_{\text{OUT}}=512$를 곱함: $2305\times512=1{,}180{,}160$.

**답.** $1{,}180{,}160$

**자주 하는 실수.** 편향을 빼면 $2304\cdot512=1{,}179{,}648$, 편향을 입력 채널마다 하나씩 붙이면 $(9+1)\cdot256\cdot512=1{,}310{,}720$입니다. 편향은 출력 채널마다 하나뿐입니다. 특징 맵의 화소 수를 곱하는 것도 틀립니다. 가중치 공유 때문에 위치마다 새 모수가 생기지 않습니다.

**검산.** 필터 텐서 $3\times3\times256\times512$의 원소 $1{,}179{,}648$개에 편향 $512$개를 더하면 $1{,}180{,}160$으로 같습니다. 입력 채널을 두 배(512)로 늘리면 $(9\cdot512+1)\cdot512=2{,}359{,}808$로 거의 정확히 두 배가 되는 것도 공식과 맞습니다.

관련: [[ch13:10.2d|다채널 합성곱층의 모수]]` },
      { ch: 'ch13', type: 'num', lv: 2, pts: 6, q: R`For $I=\begin{pmatrix}1&2&0\\0&1&3\\2&1&1\end{pmatrix}$, $K=\begin{pmatrix}1&-1\\0&2\end{pmatrix}$, find $C(0,1)$ (first row, second column) of $C=I*K$ (deep-learning definition).`, ans: '8', ansTex: R`2-0+0+6=8`,
        sol: R`
**핵심.** 딥러닝의 합성곱(엄밀히는 교차상관)은 커널을 뒤집지 않고 패치에 겹쳐 원소별 곱을 더합니다. 첨자는 0부터 셉니다.
$$C(j,k)=\sum_l\sum_mI(j+l,\,k+m)\,K(l,m)$$

1. 패치 고르기: $C(0,1)$은 $j=0$, $k=1$이므로 $I$의 행 0–1, 열 1–2로 된 $2\times2$ 패치 $\begin{pmatrix}2&0\\1&3\end{pmatrix}$를 씁니다.
2. 원소별 곱: $I(0,1)K(0,0)=2\cdot1=2$, $I(0,2)K(0,1)=0\cdot(-1)=0$, $I(1,1)K(1,0)=1\cdot0=0$, $I(1,2)K(1,1)=3\cdot2=6$.
3. 합: $2+0+0+6=8$.

**답.** $C(0,1)=8$

**자주 하는 실수.** 수학적 합성곱처럼 커널을 $180^\circ$ 뒤집어 $\begin{pmatrix}2&0\\-1&1\end{pmatrix}$을 쓰면 $4+0-1+3=6$이 나옵니다. 첨자를 1부터 세어 다른 패치를 고르는 실수도 흔합니다.

**검산.** 출력 크기는 $(3-2+1)\times(3-2+1)=2\times2$이고, 네 원소를 모두 구하면 $C(0,0)=1-2+0+2=1$, $C(1,0)=0-1+0+2=1$, $C(1,1)=1-3+0+2=0$이라
$$C=\begin{pmatrix}1&8\\1&0\end{pmatrix}.$$
첫 행 둘째 열이 8로 맞습니다.

관련: [[ch13:10.2b|합성곱 연산]]` },
      { ch: 'ch13', type: 'num', lv: 1, pts: 5, q: R`Five $3\times3$ convolutional layers with stride 1 are stacked. What is the side length of the receptive field of a unit in the top layer?`, ans: '11', ansTex: R`5\cdot2+1=11`,
        sol: R`
**핵심.** 보폭 1, 크기 $M$인 합성곱층을 $L$개 쌓으면 맨 위 유닛의 입력 쪽 유효 수용 영역은 한 변이
$$L(M-1)+1$$
입니다.

1. 한 층: $3\times3$ 필터이므로 입력의 $3\times3$을 봅니다.
2. 층을 하나 더할 때: 위층 유닛이 보는 아래층 3칸 각각이 다시 이웃 3칸을 보므로, 한 변이 양쪽으로 1씩, 곧 $M-1=2$만큼 넓어집니다.
3. 따라서 한 변은 층마다 $3,5,7,9,11$로 늘고, $L=5$에서 $5\cdot2+1=11$입니다.

**답.** $11$ (수용 영역 $11\times11$)

**자주 하는 실수.** 층마다 3배로 곱해 $3^5=243$이라 하거나, 필터 크기를 층 수만큼 더해 $3\cdot5=15$라 하는 것. 보폭이 1이면 이웃 유닛의 수용 영역이 대부분 겹치므로 한 층에 $M-1$씩만 자랍니다(보폭이나 풀링이 있으면 더 빨리 커집니다).

**검산.** $L=1$이면 $3$으로 필터 자신, $L=2$이면 $5$로 단원의 “$3\times3$ 두 층 → $5\times5$”와 같습니다. 같은 $11\times11$ 수용 영역을 한 층으로 얻으면 가중치가 $121C^2$이지만 다섯 층은 $5\cdot9C^2=45C^2$이라 작은 필터를 쌓는 편이 모수가 적습니다.

관련: [[ch13:10.2f|다층 합성곱과 유효 수용 영역]]` },
      { ch: 'ch13', type: 'mc', lv: 1, pts: 5, q: R`What is the main use of a 1×1 convolution?`,
        choices: [R`Halving the spatial resolution`, R`Edge detection`, R`Creating translation invariance`, R`Changing (reducing) the number of channels while keeping the spatial size`], ans: 3,
        sol: R`
**핵심.** 1×1 합성곱은 공간적으로 한 화소만 덮고 모든 입력 채널에 걸치는 필터입니다. 화소마다 채널 벡터 $\mathbf a\in\mathbb R^C$에 같은 완전연결층을 적용하는 것과 같습니다.
$$\mathbf a\mapsto\mathbf W\mathbf a+\mathbf b,\qquad\mathbf W\in\mathbb R^{C_{\text{OUT}}\times C}$$

1. 창이 한 화소이고 보폭이 1이므로 출력의 공간 크기는 입력과 같습니다($J-1+1=J$).
2. 출력 채널 수는 필터 수 $C_{\text{OUT}}$로 정해지므로 $C_{\text{OUT}}\lt C$로 두면 채널이 줄어 뒤따르는 $3\times3$ 층의 계산이 줄어듭니다(병목). 예: 512채널을 128채널로 줄이는 데 모수 $(512+1)\cdot128=65{,}664$개.

**답.** ④ 공간 크기는 유지한 채 채널 수를 바꾸기(줄이기)

**보기 검토.** ① 공간 해상도를 줄이는 것은 보폭 합성곱과 풀링의 역할입니다. 보폭 1인 1×1은 크기를 그대로 둡니다. ② 모서리는 이웃 화소 사이의 세기 변화라 $K_{\text{세로}}$ 같은 넓은 커널이 필요합니다. 한 화소만 보는 1×1은 공간 패턴을 잡지 못합니다. ③ 작은 이동에 대한 불변성은 풀링이 줍니다. 1×1 합성곱도 다른 합성곱처럼 평행이동 등변일 뿐입니다. ④ 정답 — 공간은 그대로 두고 깊이(채널 수)만 바꿉니다.

관련: [[ch13:10.2d|1×1 합성곱]]` },
      { ch: 'ch14', type: 'num', lv: 2, pts: 6, q: R`Find the IoU of the ground-truth bounding box $[0,3]\times[0,3]$ and the predicted box $[1,4]\times[1,4]$. (4 decimal places)`, ans: '4/14', ansTex: R`\tfrac4{14}\approx0.2857`,
        sol: R`
**핵심.** IoU는 두 상자의 교집합 넓이를 합집합 넓이로 나눈 값입니다.
$$\text{IoU}=\frac{\lvert A\cap B\rvert}{\lvert A\rvert+\lvert B\rvert-\lvert A\cap B\rvert}$$

1. 각 상자의 넓이: $\lvert A\rvert=3\cdot3=9$, $\lvert B\rvert=3\cdot3=9$.
2. 교집합: 가로 $[0,3]\cap[1,4]=[1,3]$ (길이 2), 세로도 $[1,3]$ (길이 2)이므로 $\lvert A\cap B\rvert=2\cdot2=4$.
3. 합집합: 두 넓이를 더하면 교집합이 두 번 세어지므로 한 번 빼서 $9+9-4=14$.
4. $\text{IoU}=4/14\approx0.2857$.

**답.** $\tfrac4{14}\approx0.2857$

**자주 하는 실수.** 합집합 대신 한 상자의 넓이로 나눠 $4/9\approx0.4444$를 얻거나, 교집합을 빼지 않고 $4/18\approx0.2222$로 계산하는 것.

**검산.** 값이 $[0,1]$ 안이고, 보통 쓰는 문턱 0.5보다 작으므로 이 예측은 맞은 검출로 치지 않습니다. 한 변 3인 상자가 대각선으로 1씩만 비켜도 IoU가 0.29로 떨어진다는 뜻입니다. 겹친 정사각형의 한 변을 $s$라 하면 $\text{IoU}=\frac{s^2}{18-s^2}$이고, $s=2$를 넣어도 $4/14$입니다.

관련: [[ch14:10.4|경계 상자와 IoU]]` },
      { ch: 'ch14', type: 'num', lv: 2, pts: 5, q: R`FGSM with $\epsilon=0.05$ is applied to the logistic regression model $\sigma(\mathbf w^T\mathbf x)$, $\mathbf w=(3,-2,1,0.5)$ (true label 1). By how much does the pre-activation $\mathbf w^T\mathbf x$ decrease? (give the decrease as a positive number)`, ans: '0.325', ansTex: R`\epsilon\lVert\mathbf w\rVert_1=0.325`,
        sol: R`
**핵심.** FGSM은 $\mathbf x'=\mathbf x+\epsilon\operatorname{sign}\big(\nabla_{\mathbf x}E(\mathbf x,t)\big)$로 영상을 바꿔 오차를 키웁니다. 선형 모델에서는 기울기 방향이 $\mathbf w$로 정해져 사전활성의 변화가 $\epsilon\lVert\mathbf w\rVert_1$이 됩니다.

1. 오차: 참 레이블 $t=1$이므로 $E=-\ln\sigma(a)$, $a=\mathbf w^T\mathbf x$.
2. 입력 기울기: $\partial E/\partial a=\sigma(a)-1$이므로 $\nabla_{\mathbf x}E=-(1-\sigma(a))\mathbf w$. $1-\sigma(a)\gt0$이라 부호만 남기면 $\operatorname{sign}(\nabla_{\mathbf x}E)=-\operatorname{sign}(\mathbf w)=(-1,\,1,\,-1,\,-1)$입니다.
3. 섭동: $\mathbf x'-\mathbf x=0.05\cdot(-1,1,-1,-1)=(-0.05,\,0.05,\,-0.05,\,-0.05)$.
4. 사전활성 변화: $\mathbf w^T(\mathbf x'-\mathbf x)=-\epsilon\sum_i\lvert w_i\rvert=-0.05\,(3+2+1+0.5)=-0.05\cdot6.5=-0.325$.

**답.** $\epsilon\lVert\mathbf w\rVert_1=0.325$만큼 줄어듭니다.

**자주 하는 실수.** 절댓값 없이 $\epsilon\sum_iw_i=0.05\cdot2.5=0.125$로 계산하는 것. 부호 섭동은 음수 가중치 $w_2=-2$의 입력 $x_2$를 **키우므로** 그 항도 사전활성을 줄여, 모든 항이 같은 방향으로 쌓입니다.

**검산.** 성분별로 $-0.15-0.10-0.05-0.025=-0.325$. 부호만 쓰므로 결과는 $\mathbf x$와 $\sigma(a)$의 값에 무관합니다.

관련: [[ch14:10.3b|FGSM 적대적 공격]]` },
      { ch: 'ch14', type: 'num', lv: 2, pts: 6, q: R`Find the third element of the result $\mathbf A^T\mathbf z$ of a one-dimensional transpose convolution with filter $(2,1,-1)$, input $(z_1,z_2)=(1,3)$ and output stride 2 (overlapping contributions are added).`, ans: '5', ansTex: R`w_3z_1+w_1z_2=-1+6=5`,
        sol: R`
**핵심.** 전치 합성곱(출력 보폭 2)은 입력 한 칸 $z_i$를 출력의 패치에 $z_i(w_1,w_2,w_3)$ 모양으로 뿌리고 겹치는 칸은 더합니다. 행렬로는 보폭 2 합성곱 행렬 $\mathbf A$의 전치입니다.
$$\mathbf A=\begin{pmatrix}w_1&w_2&w_3&0&0&0\\0&0&w_1&w_2&w_3&0\end{pmatrix},\qquad\mathbf A^T\mathbf z=(w_1z_1,\ w_2z_1,\ w_3z_1+w_1z_2,\ w_2z_2,\ w_3z_2,\ 0)^T$$

1. $z_1=1$의 무늬: 출력 1–3번 칸에 $1\cdot(2,1,-1)=(2,1,-1)$.
2. $z_2=3$의 무늬: 입력에서 한 칸 가면 출력에서 두 칸 가므로 3–5번 칸에 $3\cdot(2,1,-1)=(6,3,-3)$.
3. 셋째 칸은 두 무늬가 겹치므로 더합니다: $w_3z_1+w_1z_2=-1+6=5$.
4. 전체 결과: $\mathbf A^T\mathbf z=(2,\,1,\,5,\,3,\,-3,\,0)$.

**답.** $5$

**자주 하는 실수.** 겹치는 칸에서 한쪽 기여만 쓰면 $-1$이나 $6$이 나옵니다. 필터를 뒤집어 $(-1,1,2)$로 뿌리면 셋째 칸이 $2-3=-1$이 되는데, $\mathbf A^T$의 행을 그대로 읽으면 필터는 뒤집히지 않습니다.

**검산.** $\mathbf A^T$의 셋째 행은 $\mathbf A$의 셋째 열 $(w_3,\,w_1)=(-1,\,2)$이므로 $(-1)\cdot1+2\cdot3=5$. 각 $z_i$가 필터 전체를 한 번씩 뿌리므로 출력의 합 $2+1+5+3-3+0=8$은 $(w_1+w_2+w_3)(z_1+z_2)=2\cdot4=8$과 같습니다.

관련: [[ch14:10.5b|전치 합성곱]]` },
      { ch: 'ch14', type: 'num', lv: 1, pts: 5, q: R`A layer has 3 positions; the values of channel 1 are $(1,2,0)$ and those of channel 2 are $(0,1,1)$. Find the element $F_{12}$ of the style matrix.`, ans: '2', ansTex: R`0+2+0=2`,
        sol: R`
**핵심.** 스타일 행렬의 원소는 두 채널의 활성을 **같은 위치끼리** 곱해 모든 위치에 걸쳐 더한 값입니다.
$$F_{kk'}=\sum_{i=1}^I\sum_{j=1}^Ja_{ijk}\,a_{ijk'}$$

1. 위치마다 (채널 1, 채널 2) 값을 짝짓습니다: 위치 1 $(1,0)$, 위치 2 $(2,1)$, 위치 3 $(0,1)$.
2. 위치별 곱: $1\cdot0=0$, $2\cdot1=2$, $0\cdot1=0$.
3. 합: $F_{12}=0+2+0=2$.

**답.** $F_{12}=2$

**자주 하는 실수.** 채널 합끼리 곱해 $(1+2+0)(0+1+1)=6$으로 계산하는 것. 이렇게 하면 서로 다른 위치의 활성까지 짝지어집니다. 위치 수로 나눠 평균 내는 것도 정의와 다릅니다. 크기 보정은 $E_{\text{style}}$의 $\frac1{(2IJK)^2}$에서만 합니다.

**검산.** 행렬 전체는 $F_{11}=1+4+0=5$, $F_{22}=0+1+1=2$, $F_{12}=F_{21}=2$로 대칭이고, 코시-슈바르츠 부등식 $F_{12}^2=4\le F_{11}F_{22}=10$도 만족합니다. 세 위치의 순서를 바꿔도 값이 그대로이므로, 특징이 **어디서** 나타나는지가 아니라 **함께** 나타나는지를 잰다는 성질과 맞습니다.

관련: [[ch14:10.6|스타일 행렬과 스타일 오차]]` },
      { ch: 'ch07', type: 'open', lv: 3, pts: 9, q: R`For the softmax $y_k=e^{a_k}/\sum_je^{a_j}$ and a 1-of-$K$ target $\mathbf t$: (1) show that the negative log-likelihood of the categorical distribution is $E=-\sum_kt_k\ln y_k$; (2) derive $\partial E/\partial a_k=y_k-t_k$; (3) show that adding the same constant to every $a_k$ leaves $E$ unchanged.`,
        rubric: R`
- (1) 범주 분포 $p(\mathbf t\mid\mathbf x)=\prod_ky_k^{t_k}$의 음의 로그로 $E=-\sum_kt_k\ln y_k$ — 2점
- (2) $\ln y_j=a_j-\ln\sum_le^{a_l}$에서 $\partial\ln y_j/\partial a_k=\delta_{jk}-y_k$ — 3점
- (2) 연쇄법칙과 $\sum_jt_j=1$로 $\partial E/\partial a_k=y_k-t_k$ — 2점
- (3) $a_k\to a_k+c$에서 $e^c$가 약분되어 $y_k$, 따라서 $E$가 그대로임 — 2점`,
        sol: R`
**핵심.** 1-of-$K$ 목표는 범주 분포를 따르고, 그 음의 로그가능도가 다중 클래스 교차 엔트로피입니다. 소프트맥스는 이 분포의 정준 연결이라 기울기가 $y_k-t_k$로 단순해집니다.

**(1) 오차함수.** 출력을 $y_k=p(t_k=1\mid\mathbf x)$로 해석합니다. 정답 클래스만 $t_k=1$이므로 한 표본의 가능도는
$$p(\mathbf t\mid\mathbf x,\mathbf w)=\prod_{k=1}^Ky_k^{t_k}$$
입니다(정답 클래스의 확률만 남고 나머지 인자는 $y_k^0=1$). 음의 로그를 취하면 곱이 합이 되어
$$E=-\ln p(\mathbf t\mid\mathbf x,\mathbf w)=-\sum_{k=1}^Kt_k\ln y_k.$$
자료가 i.i.d.이면 표본마다 더해 $-\sum_n\sum_kt_{kn}\ln y_k(\mathbf x_n,\mathbf w)$가 됩니다.

**(2) 기울기.**
1. 로그 소프트맥스: $\ln y_j=a_j-\ln\sum_le^{a_l}$.
2. $a_k$로 미분: $\dfrac{\partial\ln y_j}{\partial a_k}=\delta_{jk}-\dfrac{e^{a_k}}{\sum_le^{a_l}}=\delta_{jk}-y_k$. 양변에 $y_j$를 곱하면 단원의 $\partial y_j/\partial a_k=y_j(\delta_{jk}-y_k)$와 같습니다.
3. 연쇄법칙: $\dfrac{\partial E}{\partial a_k}=-\sum_jt_j\dfrac{\partial\ln y_j}{\partial a_k}=-\sum_jt_j(\delta_{jk}-y_k)=-t_k+y_k\sum_jt_j$.
4. 1-of-$K$ 부호화라 $\sum_jt_j=1$이므로 $\dfrac{\partial E}{\partial a_k}=y_k-t_k$.

**(3) 상수 이동 불변.** 모든 $a_k$에 같은 $c$를 더하면
$$\frac{e^{a_k+c}}{\sum_je^{a_j+c}}=\frac{e^c\,e^{a_k}}{e^c\sum_je^{a_j}}=\frac{e^{a_k}}{\sum_je^{a_j}}=y_k$$
로 모든 출력이 그대로이고, $E$는 $y_k$와 $t_k$만의 함수라 변하지 않습니다. (2)로도 확인됩니다: 방향 $(1,\dots,1)$으로의 방향 미분은 $\sum_k(y_k-t_k)=1-1=0$입니다. 그래서 로짓은 상수만큼의 자유가 남는 퇴화가 있고, 규제를 더하면 사라집니다.

**검산.** $\mathbf a=(1,0,-1)$, 정답이 첫째 클래스이면 $\mathbf y\approx(0.6652,0.2447,0.0900)$, $\mathbf y-\mathbf t\approx(-0.3348,\,0.2447,\,0.0900)$로 합이 0이고, $E=-\ln0.6652\approx0.4076$은 $\mathbf a$에 5를 더해도 같습니다.

**자주 하는 실수.** $\partial y_j/\partial a_k$에서 $j\ne k$인 항 $-y_jy_k$를 빼먹고 $\partial E/\partial a_k=-t_k(1-y_k)$로 끝내는 것. 그러면 정답이 아닌 클래스의 로짓에 대한 기울기가 0이 되어 버립니다.

관련: [[ch07:6.4|다중 클래스 교차 엔트로피]]` },
      { ch: 'ch14', type: 'open', lv: 3, pts: 8, q: R`The last convolutional layer (channels $k$, $M$ units per channel) is followed only by global average pooling and a linear layer, so that $a^{(c)}=\sum_kw_k^c\frac1M\sum_{i,j}a_{ij}^{(k)}+b^c$. Find the Grad-CAM quantities $\alpha_k$ and $\mathbf L$, and explain what $\sum_{i,j}L_{ij}$ equals.`,
        rubric: R`
- 점수가 $a_{ij}^{(k)}$에 대해 선형이라 $\partial a^{(c)}/\partial a_{ij}^{(k)}=w_k^c/M$ (위치와 무관) — 3점
- $\alpha_k=w_k^c/M$, $\mathbf L=\frac1M\sum_kw_k^c\mathbf A^{(k)}$ — 3점
- $\sum_{i,j}L_{ij}=a^{(c)}-b^c$와 그 해석(점수를 위치별 기여로 나눔) — 2점`,
        sol: R`
**핵심.** Grad-CAM은 클래스 점수(소프트맥스 이전 사전활성) $a^{(c)}$를 마지막 합성곱층 사전활성으로 미분해 채널마다 평균낸 $\alpha_k$로 특징 맵을 더해 열지도를 만듭니다. 여기서는 모든 채널의 유닛 수가 $M_k=M$입니다.
$$\alpha_k=\frac1{M}\sum_i\sum_j\frac{\partial a^{(c)}}{\partial a_{ij}^{(k)}},\qquad\mathbf L=\sum_k\alpha_k\mathbf A^{(k)}$$

1. **기울기.** $a^{(c)}=\sum_kw_k^c\frac1M\sum_{i,j}a_{ij}^{(k)}+b^c$에서 $a_{ij}^{(k)}$는 채널 $k$의 합 안에 계수 $w_k^c/M$로 한 번만 나타나고, 나머지 항은 그것과 무관합니다. 따라서
$$\frac{\partial a^{(c)}}{\partial a_{ij}^{(k)}}=\frac{w_k^c}M$$
이고, 점수가 특징 맵에 대해 선형이라 위치 $(i,j)$와 상관없이 같은 값입니다.
2. **$\alpha_k$.** 같은 값 $M$개를 평균내므로 $\alpha_k=\frac1M\cdot M\cdot\frac{w_k^c}M=\frac{w_k^c}M$.
3. **열지도.** $\mathbf L=\sum_k\alpha_k\mathbf A^{(k)}=\frac1M\sum_kw_k^c\mathbf A^{(k)}$, 곧 $L_{ij}=\frac1M\sum_kw_k^ca_{ij}^{(k)}$. 클래스 $c$의 선형층 가중치로 특징 맵을 섞은 것이라, $w_k^c\gt0$인 채널(점수를 높이는 특징)이 강하게 켜진 곳이 뜨겁습니다.
4. **합.** 합의 순서를 바꾸면
$$\sum_{i,j}L_{ij}=\sum_kw_k^c\,\frac1M\sum_{i,j}a_{ij}^{(k)}=a^{(c)}-b^c.$$
5. **해석.** 열지도의 모든 칸을 더하면 편향을 뺀 클래스 점수가 정확히 나옵니다. $L_{ij}$는 점수 $a^{(c)}-b^c$를 위치마다의 기여로 **나눠 준 것**이고, 각 위치가 판단에 얼마나 보탰는지(음수면 깎았는지)를 보여 줍니다. 전역 평균 풀링 뒤에는 위치 정보가 사라지지만, 마지막 합성곱층에서 분석하기 때문에 이 분해로 근거의 위치를 되찾습니다.

**검산.** 단원 예제 1의 특징 맵 $\mathbf A^{(1)}=\begin{pmatrix}1&0\\2&1\end{pmatrix}$, $\mathbf A^{(2)}=\begin{pmatrix}0&3\\1&0\end{pmatrix}$ ($M=4$, 두 채널의 평균 모두 1)에 $w^c=(2,-1)$, $b^c=0.5$를 두면 $a^{(c)}=2\cdot1-1\cdot1+0.5=1.5$이고 $\mathbf L=\frac14(2\mathbf A^{(1)}-\mathbf A^{(2)})=\frac14\begin{pmatrix}2&-3\\3&2\end{pmatrix}$, 칸의 합은 $\frac44=1=a^{(c)}-b^c$로 맞습니다.

**자주 하는 실수.** $1/M$을 빠뜨려 $\alpha_k=w_k^c$로 두면 $\sum L_{ij}=M(a^{(c)}-b^c)$가 되어 점수 분해가 어긋납니다. 원 논문처럼 $\ReLU(\mathbf L)$을 쓰면 음수 칸이 지워지므로 그때는 합이 점수와 같지 않을 수 있습니다.

관련: [[ch14:10.3b|돌출 맵과 Grad-CAM]]` },
    ],
  },
  );
})();
