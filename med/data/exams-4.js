/* 실전 모의고사 VI — 교재 12.2–12.4절(15단원 12.2–12.4b). 2026-10-23 추가. 연습문제와 겹치지 않는 문항입니다. */
window.EM = window.EM || { chapters: [], exams: [] };
(function () {
  const R = String.raw;
  EM.exams.push(
  {
    id: 'x6', group: '기말고사 범위', roman: 'VI', kind: '교재 12장 범위 II', title: '언어 모델, 디코딩, 멀티모달 트랜스포머', scopeText: '15단원 12.2–12.4b',
    desc: '토큰화와 단어 주머니·n-그램, RNN의 시간 역전파, GPT의 마스크·온도·top-p·KV 캐시·빔 탐색, BERT와 인코더–디코더·LoRA의 모수, ViT 패치와 벡터 양자화·직통 기울기. 최대가능도 증명 하나와 여러 단계 계산 서술형 셋이 들어 있습니다.',
    minutes: 100, plot: 'attn',
    problems: [
      { ch: 'ch15', type: 'mc', lv: 1, pts: 4, q: R`Which statement about word embeddings and tokenization is correct? (vocabulary size $K$, embedding matrix $\mathbf E\in\mathbb R^{D\times K}$, $\mathbf x_n$ a one-hot vector)`,
        choices: [R`The Euclidean distance between the one-hot vectors of two different words depends on which pair of words is chosen`, R`$\mathbf E\mathbf x_n$ picks out the single column of $\mathbf E$ corresponding to the position of the 1 in $\mathbf x_n$, so implementations use a table lookup instead of a multiplication`, R`When byte pair encoding (BPE) merges the most frequent adjacent pair, it also merges pairs that cross word boundaries`, R`In BPE, each successive merge reduces the number of tokens in the vocabulary, so if merging is continued to the end the vocabulary becomes the set of single characters`], ans: 1,
        sol: R`
**핵심.** 원-핫 부호화, 임베딩 $\mathbf v_n=\mathbf E\mathbf x_n$, 바이트 쌍 부호화의 규칙을 정확히 아는지 묻습니다.

1. 원-핫 벡터 $\mathbf x_n$은 $k$번째 성분만 1입니다. $\mathbf E\mathbf x_n=\sum_jx_{nj}\mathbf e_j$ ($\mathbf e_j$: $\mathbf E$의 $j$번째 열)에서 남는 항은 $j=k$ 하나뿐이라 $\mathbf E\mathbf x_n=\mathbf e_k$입니다. $D\times K$ 곱셈 없이 $k$번 열을 읽으면 됩니다.
2. 서로 다른 두 단어의 원-핫 벡터는 두 자리에서만 다르므로 거리는 늘 $\sqrt{1^2+1^2}=\sqrt2$이고 내적은 0입니다. 그래서 의미 관계를 담지 못합니다.
3. BPE는 낱글자 사전에서 시작해 병합할 때마다 새 토큰을 사전에 **더하므로** 토큰 수가 늘고, 끝까지 가면 텍스트의 단어 집합이 됩니다. 병합은 단어 안에서만 일어납니다.

**답.** ② $\mathbf E\mathbf x_n$은 $\mathbf E$의 열 하나를 꺼낸 것

**보기 검토.** ① 거리는 모든 쌍에서 $\sqrt2$로 같습니다. ② 정답 — 원-핫과의 곱은 열 선택입니다. ③ BPE는 단어 경계를 넘어 합치지 않습니다. ④ 방향이 반대입니다. 병합할수록 사전이 커지고, 끝까지 하면 단어 집합이 됩니다.

관련: [[ch15:12.2|단어 임베딩과 토큰화]]
` },
      { ch: 'ch15', type: 'num', lv: 1, pts: 4, q: R`Byte pair encoding (BPE) is applied to a corpus with word frequencies cat 3, cats 2, at 4. Starting from a vocabulary of single characters, perform **two** merges, each of which combines into one token the most frequent pair of adjacent tokens within a word (counted with the word frequencies). After that, how many tokens in total are used to represent the whole corpus (including frequencies)? (integer)`, ans: '11', ansTex: R`3\cdot1+2\cdot2+4\cdot1=11`,
        sol: R`
**핵심.** BPE는 매 단계 단어 **안**의 인접 쌍 빈도를 단어 빈도로 가중해 세고, 가장 잦은 쌍을 새 토큰으로 합칩니다. 쌍 하나를 합치면 그 쌍이 나온 횟수만큼 전체 토큰 수가 줄어듭니다.

1. 처음 상태 — 사전 $\{c,a,t,s\}$. 토큰 수는 글자 수와 같아 $3\cdot3+2\cdot4+4\cdot2=9+8+8=25$개입니다.
2. 첫 병합 — 쌍의 빈도: ca는 cat(3)+cats(2)$=5$, at는 cat(3)+cats(2)+at(4)$=9$, ts는 cats(2)$=2$. 가장 잦은 at를 합칩니다. 토큰 수 $25-9=16$: c|at (×3), c|at|s (×2), at (×4).
3. 둘째 병합 — 새 쌍의 빈도: (c, at)는 $3+2=5$, (at, s)는 $2$. (c, at)를 합쳐 cat을 만듭니다. 토큰 수 $16-5=11$.
4. 최종 분할 — cat (1토큰 ×3), cat|s (2토큰 ×2), at (1토큰 ×4): $3+4+4=11$. 사전은 $\{c,a,t,s,\text{at},\text{cat}\}$의 6개입니다.

**답.** $11$

**자주 하는 실수.** 첫 병합을 ca로 고르는 것(단어 at 안의 at 4번을 빠뜨림), 또는 단어 빈도를 곱하지 않고 단어 종류만 세는 것입니다.

**검산.** 병합마다 줄어든 수의 합 $9+5=14$를 처음 25에서 빼도 11입니다. cats는 흔한 단어 cat과 조각 s로 나뉘어 cat과 표현을 공유합니다.

관련: [[ch15:12.2|단어 임베딩과 토큰화]]
` },
      { ch: 'ch15', type: 'num', lv: 2, pts: 5, q: R`A naive Bayes classifier that assigns chest CT radiology reports to two classes, “abnormal” and “normal”, is built on a bag-of-words model. The vocabulary is {nodule, opacity, finding, clear} ($K=4$). The training data are 2 abnormal reports (10 words: nodule 4, opacity 3, finding 3, clear 0) and 3 normal reports (10 words: nodule 0, opacity 1, finding 4, clear 5). The prior probabilities are estimated as the fractions of reports, and the word probabilities for each class by Laplace smoothing $\frac{n+1}{N+K}$. Find the posterior probability that the new report “nodule clear finding” belongs to the abnormal class. (4 decimal places)`, ans: '0.4*20/(0.4*20+0.6*30)', ansTex: R`\tfrac{0.4\cdot20}{0.4\cdot20+0.6\cdot30}=\tfrac4{13}\approx0.3077`,
        sol: R`
**핵심.** 클래스가 주어졌을 때 단어들이 조건부 독립이라 가정하면 $p(\mathcal C_k\mid\mathbf x_{1:N})\propto p(\mathcal C_k)\prod_np(\mathbf x_n\mid\mathcal C_k)$이고, 단어 확률은 클래스 안의 빈도를 평활화해 셉니다.
$$p(w\mid\mathcal C_k)=\frac{n_{kw}+1}{N_k+K}$$

1. 사전확률 — 최대가능도 추정은 건수의 비율: $p(\text{이상})=\frac25=0.4$, $p(\text{정상})=\frac35=0.6$.
2. 평활화한 단어 확률 — 두 클래스 모두 분모가 $N_k+K=10+4=14$입니다. 이상: 결절 $\frac5{14}$, 깨끗 $\frac1{14}$, 소견 $\frac4{14}$. 정상: 결절 $\frac1{14}$, 깨끗 $\frac6{14}$, 소견 $\frac5{14}$.
3. 클래스별 점수(사전확률 × 가능도) — 이상: $0.4\cdot\frac{5\cdot1\cdot4}{14^3}=\frac8{2744}=0.002915$. 정상: $0.6\cdot\frac{1\cdot6\cdot5}{14^3}=\frac{18}{2744}=0.006560$.
4. 정규화 — $p(\text{이상}\mid\text{판독문})=\frac{8}{8+18}=\frac4{13}\approx0.3077$.

**답.** $\tfrac4{13}\approx0.3077$

**자주 하는 실수.** 평활화 없이 세면 이상 클래스의 $p(\text{깨끗})=0$, 정상 클래스의 $p(\text{결절})=0$이라 두 점수가 모두 0이 되어 사후확률이 $0/0$으로 정해지지 않습니다(영확률 문제). 분모에서 $K$를 빼고 $\frac{n+1}{N}$로 쓰면 단어 확률의 합이 1이 되지 않습니다.

**검산.** 공통 인수 $\frac1{14^3}$은 정규화에서 지워지므로 분자 $0.4\cdot20=8$과 $0.6\cdot30=18$만 비교해도 됩니다. “결절”(이상 쪽 5:1)과 “깨끗”(정상 쪽 6:1)의 증거가 엇갈리고, 사전확률(0.4:0.6)과 “소견”(4:5)이 정상 쪽을 조금 더 밀어 줍니다.

관련: [[ch15:12.2b|단어 주머니와 자기회귀 모델]] · [[ch03:2.1b|베이즈 정리]]
` },
      { ch: 'ch15', type: 'num', lv: 2, pts: 4, q: R`For a corpus consisting of the two sequences “a b c a b d” and “a b c”, count the joint frequencies $p_3$ of 3-token tuples and $p_2$ of 2-token tuples (relative frequencies: the count of each tuple divided by the total number of tuples of that size), and find the trigram conditional probability $p(\text{c}\mid\text{a},\text{b})=p_3(\text{a},\text{b},\text{c})/p_2(\text{a},\text{b})$. The counting must be done so that the conditional probabilities sum to 1. (fraction or decimal)`, ans: '2/3', ansTex: R`\tfrac{2/5}{3/5}=\tfrac23`,
        sol: R`
**핵심.** $n$-그램 조건부 확률은 결합 빈도의 비 $p_L/p_{L-1}$로 계산하고, 분모의 $(L-1)$-묶음을 셀 때 각 서열의 **마지막 토큰으로 끝나는 묶음은 뺍니다**. 그래야 $L$-묶음과 $(L-1)$-묶음의 전체 수가 같아져 조건부 확률의 합이 1이 됩니다.

1. 3-묶음 — 서열 1: abc, bca, cab, abd (4개), 서열 2: abc (1개). 전체 5개 중 abc가 2개이므로 $p_3(\text{a},\text{b},\text{c})=\frac25$.
2. 2-묶음 — 서열 1의 ab, bc, ca, ab, bd 중 마지막 토큰으로 끝나는 bd를 빼면 4개, 서열 2의 ab, bc 중 bc를 빼면 1개. 전체 5개(3-묶음 수와 같음) 중 ab가 3개이므로 $p_2(\text{a},\text{b})=\frac35$.
3. 비 — $p(\text{c}\mid\text{a},\text{b})=\frac{2/5}{3/5}=\frac23\approx0.6667$.

**답.** $\tfrac23$

**자주 하는 실수.** 마지막 묶음까지 세면 2-묶음이 7개라 $p_2(\text{a},\text{b})=\frac37$이고 비가 $\frac{2/5}{3/7}=\frac{14}{15}$가 됩니다. 같은 방식으로 $p(\text{d}\mid\text{a},\text{b})=\frac{1/5}{3/7}=\frac7{15}$이라 합이 $\frac{21}{15}=1.4$로 확률이 될 수 없습니다. ab 자체는 서열 끝에 오지 않았지만 전체 수(정규화 상수)가 달라져 틀립니다.

**검산.** 직접 세기: “a b” 뒤에 토큰이 온 경우는 3번(c, d, c)이고 그중 c가 2번이므로 $\frac23$, d는 $\frac13$으로 합이 1입니다.

관련: [[ch15:12.2b|단어 주머니와 자기회귀 모델]]
` },
      { ch: 'ch15', type: 'open', lv: 3, pts: 10, q: R`A corpus of radiology reports is modelled with a bag-of-words model. The vocabulary is $\{1,\dots,K\}$ and every position uses the same table $p(\mathbf x=k)=\mu_k$ ($\mu_k\ge0$, $\sum_k\mu_k=1$). Among the $N$ words of the training data, word $k$ occurs $n_k$ times.
(1) Show that the log likelihood is $\ell(\boldsymbol\mu)=\sum_kn_k\ln\mu_k$.
(2) Using a Lagrange multiplier, derive that the stationary point under the constraint is $\hat\mu_k=n_k/N$.
(3) Using the Kullback–Leibler divergence, show that $\ell(\boldsymbol\mu)\le\ell(\hat{\boldsymbol\mu})$ for every $\boldsymbol\mu$, with equality only when $\boldsymbol\mu=\hat{\boldsymbol\mu}$ (for convenience you may assume that all $n_k>0$).
(4) Show that Laplace smoothing $\tilde\mu_k=\frac{n_k+1}{N+K}$ is a convex combination of $\hat\mu_k$ and the uniform distribution $\frac1K$. For $K=4$, $(n_1,\dots,n_4)=(6,3,1,0)$, compute $\hat{\boldsymbol\mu}$ and $\tilde{\boldsymbol\mu}$, then explain why this difference matters in naive Bayes classification.`,
        rubric: R`
- (1) 독립 가정으로 $p(\mathcal D)=\prod_k\mu_k^{n_k}$, 로그 — 2점
- (2) 라그랑지안 미분 $n_k/\mu_k=\lambda$, 합 조건으로 $\lambda=N$ — 3점
- (3) $\ell(\boldsymbol\mu)-\ell(\hat{\boldsymbol\mu})=-N\KL(\hat{\boldsymbol\mu}\Vert\boldsymbol\mu)\le0$과 등호 조건 — 3점
- (4) 볼록 결합 계수 $\frac N{N+K}$, 두 표의 값, 영확률 문제와의 연결 — 2점`,
        sol: R`
**핵심.** 단어 주머니는 단어들이 같은 범주 분포에서 독립으로 뽑혔다고 보므로 가능도가 횟수 $n_k$만의 함수가 되고, 확률의 합이 1이라는 제약 아래의 최대화 문제가 됩니다.

1. **가능도.** 단어 $N$개가 독립이므로 $p(\mathcal D\mid\boldsymbol\mu)=\prod_{i=1}^N\mu_{k_i}$ ($k_i$: $i$번째 단어의 번호). 같은 번호끼리 모으면 $\mu_k$가 $n_k$번 곱해지므로 $\prod_k\mu_k^{n_k}$이고, 로그를 취하면 $\ell(\boldsymbol\mu)=\sum_kn_k\ln\mu_k$입니다. 단어 순서는 가능도에 들어가지 않습니다.
2. **라그랑주 승수.** $L=\sum_kn_k\ln\mu_k+\lambda\big(1-\sum_k\mu_k\big)$를 $\mu_k$로 미분해 0으로 두면 $\frac{n_k}{\mu_k}-\lambda=0$, 곧 $\mu_k=\frac{n_k}\lambda$. 제약 $\sum_k\mu_k=\frac1\lambda\sum_kn_k=\frac N\lambda=1$에서 $\lambda=N$이므로 $\hat\mu_k=\frac{n_k}N$, 각 단어가 나온 **비율**입니다.
3. **전역 최대.** $n_k=N\hat\mu_k$를 대입하면
$$\ell(\boldsymbol\mu)-\ell(\hat{\boldsymbol\mu})=\sum_kN\hat\mu_k\ln\frac{\mu_k}{\hat\mu_k}=-N\sum_k\hat\mu_k\ln\frac{\hat\mu_k}{\mu_k}=-N\,\KL(\hat{\boldsymbol\mu}\Vert\boldsymbol\mu)\le0.$$
KL 발산은 음이 아니고 두 분포가 같을 때만 0이므로, 최대점은 $\hat{\boldsymbol\mu}$ 하나뿐입니다. 어떤 $\mu_k=0$이면 $\ell(\boldsymbol\mu)=-\infty$라 따로 비교할 필요가 없습니다.
4. **평활화.** $\lambda=\frac N{N+K}$로 두면
$$\lambda\hat\mu_k+(1-\lambda)\frac1K=\frac N{N+K}\cdot\frac{n_k}N+\frac K{N+K}\cdot\frac1K=\frac{n_k+1}{N+K}=\tilde\mu_k.$$
$0<\lambda<1$이므로 볼록 결합이고, 합은 $\lambda\cdot1+(1-\lambda)\cdot1=1$입니다. 수치($N=10$, $\lambda=\frac{10}{14}$): $\hat{\boldsymbol\mu}=(0.6,\ 0.3,\ 0.1,\ 0)$, $\tilde{\boldsymbol\mu}=\big(\frac7{14},\frac4{14},\frac2{14},\frac1{14}\big)=(0.5,\ 0.2857,\ 0.1429,\ 0.0714)$. 최대가능도 표는 4번 단어에 확률 0을 주므로, 나이브 베이즈에서 그 단어가 든 판독문은 다른 단어의 증거와 무관하게 그 클래스의 곱이 0이 됩니다(영확률 문제). 평활화한 표는 모든 단어에 양의 확률을 주어 이를 막고, 자료가 많아질수록($N\to\infty$) $\lambda\to1$이라 그 영향은 사라집니다.

관련: [[ch15:12.2b|단어 주머니와 자기회귀 모델]] · [[ch05:2.5b|KL 발산]]
` },
      { ch: 'ch15', type: 'mc', lv: 2, pts: 4, q: R`Which statement about a recurrent neural network (RNN), which carries a summary of the preceding sequence forward in its hidden state $\mathbf z_n$, is correct?`,
        choices: [R`It uses different parameters $\mathbf w_n$ at each time step, so it learns a different pattern at each position of the sequence`, R`The error function of backpropagation through time (BPTT) is only the error of the output at the last time step, so the gradient starts only from the last hidden state`, R`LSTM and GRU improve gradient flow through gates and additional information pathways, but they do not fully solve the long-range dependency problem, and their cell computations are more expensive`, R`Because the hidden state summarizes the preceding sequence, all time steps within a sequence can be computed simultaneously on a GPU`], ans: 2,
        sol: R`
**핵심.** RNN은 모든 시점에서 **같은 모수** $\mathbf w$를 쓰고, $\mathbf z_n$이 $\mathbf z_{n-1}$에 의존하므로 계산이 순차적입니다. 학습은 모든 출력의 오차 합을 시간 역전파로 미분합니다.

1. 모수 공유 — $(\mathbf y_n,\mathbf z_n)=f(\mathbf x_n,\mathbf z_{n-1};\mathbf w)$의 $\mathbf w$는 $n$과 무관합니다. 그래서 가변 길이 서열을 처리하고 모수 수가 서열 길이와 무관합니다.
2. BPTT — 오차는 출력마다의 소프트맥스 + 교차 엔트로피를 **모두 더한 것**이고, 오차 신호는 순전파 경로를 거꾸로 따라가며 야코비안 $\partial\mathbf z_n/\partial\mathbf z_{n-1}$을 거듭 곱합니다. 긴 서열에서 기울기 소실·폭발이 생기는 이유입니다.
3. LSTM·GRU — 게이트로 정보를 더 오래 보존해 문제를 **덜어 줄** 뿐 완전히 해결하지 못하고, 셀이 복잡해 계산이 더 비쌉니다.

**답.** ③

**보기 검토.** ① 모든 시점에서 같은 $\mathbf w$를 다시 쓰는 것이 RNN의 정의입니다. ② 오차는 모든 출력의 오차의 합이라 기울기는 모든 시점의 출력에서 들어옵니다. ③ 정답 — 교재의 평가 그대로입니다. ④ 은닉 상태가 요약이라는 것은 맞지만, 바로 그 의존성 때문에 $\mathbf z_n$은 $\mathbf z_{n-1}$을 기다려야 해 병렬로 계산할 수 없습니다. 위치를 동시에 계산하는 것은 트랜스포머의 장점입니다.

관련: [[ch15:12.2c|순환 신경망과 그 한계]]
` },
      { ch: 'ch15', type: 'open', lv: 3, pts: 10, q: R`In the scalar RNN $z_n=\tanh(wz_{n-1}+x_n)$, let $w=1.5$ and $z_0=0$.
(1) For the inputs $x_1=x_2=x_3=1$, compute $z_1,z_2,z_3$ (4 decimal places).
(2) Show that $\frac{\partial z_n}{\partial z_{n-1}}=w(1-z_n^2)$, and compute $\frac{\partial z_3}{\partial z_0}$ for the case in (1).
(3) When all inputs are $0$ ($x_n=0$), find $\frac{\partial z_N}{\partial z_0}$ and compare it with (2). Explain what the upper bound $\big\lvert\frac{\partial z_N}{\partial z_0}\big\rvert\le\lvert w\rvert^N$ tells us and what it does not.
(4) Explain how the transformer avoids this gradient problem and the bottleneck of the encoder–decoder RNN.`,
        rubric: R`
- (1) $z_1=0.7616$, $z_2=0.9728$, $z_3=0.9855$ — 2점
- (2) 연쇄법칙과 $\tanh'=1-\tanh^2$, 세 인수의 곱 $\approx0.00219$ — 3점
- (3) $z_n\equiv0$이라 $1.5^N$(폭발), 상계는 $\lvert w\rvert<1$일 때만 소실을 보장하고 실제 크기는 포화 정도에 달림 — 3점
- (4) 경로 길이 1과 병렬 계산, 교차 어텐션이 인코더의 모든 위치를 직접 참조 — 2점`,
        sol: R`
**핵심.** BPTT의 기울기는 한 걸음 야코비안의 곱 $\frac{\partial z_N}{\partial z_0}=\prod_{n=1}^N\frac{\partial z_n}{\partial z_{n-1}}$이고, tanh RNN에서는 각 인수가 $w(1-z_n^2)$이라 **가중치와 상태(포화 정도)**가 함께 크기를 정합니다.

1. **순전파.** $z_1=\tanh(1.5\cdot0+1)=\tanh1=0.7616$. $z_2=\tanh(1.5\cdot0.7616+1)=\tanh(2.1424)=0.9728$. $z_3=\tanh(1.5\cdot0.9728+1)=\tanh(2.4592)=0.9855$. 상태가 1 근처로 포화해 갑니다.
2. **한 걸음 야코비안.** $a_n=wz_{n-1}+x_n$이라 하면 $z_n=\tanh a_n$이고, 연쇄법칙과 $\tanh'(a)=1-\tanh^2a$로 $\frac{\partial z_n}{\partial z_{n-1}}=(1-\tanh^2a_n)\cdot\frac{\partial a_n}{\partial z_{n-1}}=w(1-z_n^2)$. 값: $1.5(1-0.7616^2)=0.6300$, $1.5(1-0.9728^2)=0.08043$, $1.5(1-0.9855^2)=0.04323$. 곱하면 $\frac{\partial z_3}{\partial z_0}=0.6300\cdot0.08043\cdot0.04323\approx0.00219$로, $w>1$인데도 세 걸음 만에 약 460분의 1로 **소실**합니다.
3. **입력이 0일 때.** $z_0=0$이면 $z_n=\tanh0=0$이 계속되어 모든 인수가 $w(1-0)=1.5$이고 $\frac{\partial z_N}{\partial z_0}=1.5^N$ ($N=3$이면 $3.375$, $N=50$이면 약 $6.4\times10^8$)으로 **폭발**합니다. $0\le1-z^2\le1$이므로 $\big\lvert\frac{\partial z_N}{\partial z_0}\big\rvert\le\lvert w\rvert^N$은 늘 성립하고, $\lvert w\rvert<1$이면 소실을 **보장**합니다. 그러나 $\lvert w\rvert>1$이면 상계일 뿐이라 실제 크기는 상태가 포화하는지에 달려, (2)처럼 소실하기도 하고 (3)처럼 상계 그대로 폭발하기도 합니다. 어느 쪽이든 인수를 $N$번 곱하므로 크기가 지수적으로 변해 먼 과거의 정보를 학습하기 어렵습니다.
4. **트랜스포머.** 셀프 어텐션에서는 어떤 두 위치도 어텐션 한 번으로 바로 이어져(경로 길이 1) 이런 $N$겹의 곱이 생기지 않고, 모든 위치를 동시에 계산합니다. 인코더–디코더 RNN은 원문 전체를 고정 차원 벡터 $\mathbf z^*$ 하나로 압축해야 해 서열이 길수록 병목이 심해지지만, 교차 어텐션에서는 디코더의 쿼리가 인코더의 **모든 위치** 표현 $\mathbf Z$를 키·값으로 직접 참조하므로 그런 압축이 필요 없습니다.

관련: [[ch15:12.2c|순환 신경망과 그 한계]] · [[ch15:12.3b|인코더–디코더와 교차 어텐션]]
` },
      { ch: 'ch15', type: 'num', lv: 2, pts: 5, q: R`The logits for the next token are $\mathbf a=(2,\ 1,\ 0.5,\ 0,\ -1)$. Temperature $T=0.5$ is applied first, and top-$p$ (nucleus) sampling with threshold $p=0.9$ is then performed on the resulting distribution. Find the probability that the second token (logit 1) is sampled. (4 decimal places)`, ans: '1/(1+exp(2))', ansTex: R`\tfrac{e^2}{e^4+e^2}=\tfrac1{1+e^2}\approx0.1192`,
        sol: R`
**핵심.** 온도 표본 추출은 로짓을 $T$로 나눈 뒤 소프트맥스를 취하고, top-$p$는 확률이 큰 토큰부터 누적확률이 $p$ 이상이 될 때까지 모은 집합 안에서 재정규화해 뽑습니다.
$$y_i=\frac{\exp(a_i/T)}{\sum_j\exp(a_j/T)}$$

1. 온도 적용 — $\mathbf a/T=(4,\ 2,\ 1,\ 0,\ -2)$. 지수: $e^4=54.60$, $e^2=7.389$, $e^1=2.718$, $e^0=1$, $e^{-2}=0.1353$, 합 $65.84$. 분포 $\mathbf y=(0.8292,\ 0.1122,\ 0.0413,\ 0.0152,\ 0.0021)$.
2. top-$p$ 집합 — 큰 순서로 누적: $0.8292<0.9$, $0.8292+0.1122=0.9415\ge0.9$에서 멈춥니다. 집합은 토큰 1, 2입니다.
3. 재정규화 — $\frac{0.1122}{0.9415}=\frac{e^2}{e^4+e^2}=\frac1{1+e^2}\approx0.1192$. 토큰 3–5는 뽑히지 않습니다.

**답.** $\tfrac1{1+e^2}\approx0.1192$

**자주 하는 실수.** 재정규화를 빼고 $0.1122$로 답하는 것, 또는 온도를 빼고($T=1$) 계산하는 것입니다. $T=1$이면 $\mathbf y=(0.5630,\ 0.2071,\ 0.1256,\ 0.0762,\ 0.0280)$이고 누적이 $0.5630$, $0.7702$, $0.8958$ ($<0.9$), $0.9720$이라 집합이 토큰 4개가 되어 답이 $\frac{e}{e^2+e+e^{0.5}+1}\approx0.2131$로 달라집니다.

**검산.** 낮은 온도가 분포를 뾰족하게 해 top-$p$ 집합이 4개에서 2개로 줄었습니다. 온도는 로짓의 순위를 바꾸지 않으므로 집합은 늘 위에서부터 잘립니다.

관련: [[ch15:12.3|디코더 트랜스포머(GPT)와 표본 추출]]
` },
      { ch: 'ch15', type: 'mc', lv: 2, pts: 4, q: R`Which statement correctly describes how GPT is trained with minibatches?`,
        choices: [R`If the target sequence is shifted one position ahead of the input, ⟨start⟩ is placed at the front of the input, and a causal mask lets each position see only itself and earlier positions, then the next-token predictions at all positions can be trained together in a single forward pass`, R`During training, just as during generation, the tokens produced by the model itself are fed in as the input at the next position`, R`The causal mask is implemented by setting the scores for future positions to 0 before the softmax, which makes those weights 0`, R`Like the causal mask, the padding mask has the same shape for every sequence, so a single mask suffices for the whole minibatch`], ans: 0,
        sol: R`
**핵심.** 학습 때는 사람이 쓴 서열을 그대로 입력으로 넣고, 입력과 목표를 한 칸 어긋나게 둔 뒤 인과 마스크로 미래 정보의 누출을 막습니다. 마스크는 점수에 $-\infty$를 더해 구현합니다.

1. 각 토큰은 앞 토큰들의 **목표**이자 뒤 토큰을 예측하는 **입력**입니다. 입력 $(\langle\text{start}\rangle,x_1,\dots,x_{N-1})$, 목표 $(x_1,\dots,x_N)$로 두면 위치 $n$의 출력이 $x_n$을 맞혀야 합니다.
2. 인과 마스크 $a_{nm}=0$ ($m>n$)이면 위치 $n$의 출력은 ⟨start⟩와 $x_1,\dots,x_{n-1}$에만 의존하므로 정답을 베낄 수 없고, 모든 위치의 예측을 한 번에 계산해 교차 엔트로피를 더합니다.
3. 마스크는 점수에 $-\infty$를 더하는 것입니다. $e^{-\infty}=0$이라 그 가중치가 0이 되고 남은 원소끼리 정규화되어 행의 합은 1로 유지됩니다.

**답.** ①

**보기 검토.** ① 정답 — 한 칸 어긋난 입력·목표와 인과 마스크로 병렬 학습합니다. ② 학습 때 입력은 사람이 쓴 서열이고, 자기 출력을 되먹이는 것은 생성 때뿐입니다. 그래서 학습과 생성의 입력 분포가 어긋날 수 있습니다. ③ 점수를 0으로 바꾸면 $e^0=1$이라 오히려 양의 가중치를 받습니다. $-\infty$(구현에서는 아주 큰 음수)를 더해야 합니다. ④ 인과 마스크는 길이만 정해지면 모양이 같지만, 패딩 마스크는 ⟨pad⟩의 위치가 서열마다 달라 모양도 서열마다 다릅니다.

관련: [[ch15:12.3|디코더 트랜스포머(GPT)와 표본 추출]]
` },
      { ch: 'ch15', type: 'num', lv: 2, pts: 4, q: R`Consider one head of a masked self-attention layer. The 64th token has just been appended to the sequence being generated. If the whole sequence is fed into the model again, all unmasked scores $\mathbf q_n^T\mathbf k_m$ ($m\le n$) must be recomputed; if the keys and values of the earlier tokens are stored (KV cache), only the part belonging to the new token needs to be computed. How many times as many scores are computed in the former case as in the latter? (fraction or decimal)`, ans: '65/2', ansTex: R`\tfrac{64\cdot65/2}{64}=32.5`,
        sol: R`
**핵심.** 인과 마스크 때문에 위치 $n$의 표현은 $\mathbf x_1,\dots,\mathbf x_n$에만 의존해 뒤에 토큰이 붙어도 바뀌지 않습니다. 그래서 앞 위치들의 점수·키·값은 다시 계산할 필요가 없고, 새 토큰의 쿼리와 모든 키의 점수만 새로 구하면 됩니다.

1. 다시 넣는 경우 — 길이 $N=64$에서 가려지지 않은 점수는 대각선을 포함한 아래 삼각 원소로, 행 $n$마다 $n$개라 $\sum_{n=1}^{64}n=\frac{64\cdot65}2=2080$개입니다.
2. KV 캐시 — 새 토큰(위치 64)의 쿼리 $\mathbf q_{64}$와 저장된 키 $\mathbf k_1,\dots,\mathbf k_{63}$ 및 새 키 $\mathbf k_{64}$의 점수 64개만 계산합니다. 앞 위치들의 행은 이전 단계와 똑같습니다.
3. 비 — $\frac{2080}{64}=\frac{65}2=32.5$.

**답.** $32.5$

**자주 하는 실수.** 마스크를 무시하고 $64^2=4096$개를 세면 비가 64가 됩니다(필요한 점수만 세면 2080개). 반대로 캐시를 쓰면 점수가 1개라고 생각하는 것도 틀립니다. 새 쿼리는 자기 자신을 포함한 모든 키와 비교해야 합니다.

**검산.** 일반식은 $\frac{N(N+1)/2}{N}=\frac{N+1}2$로, 서열이 길수록 이득이 선형으로 커집니다. 키·값 투영도 캐시 없이는 64개 토큰 모두, 캐시가 있으면 새 토큰 하나만 계산합니다.

관련: [[ch15:12.3|디코더 트랜스포머(GPT)와 표본 추출]]
` },
      { ch: 'ch15', type: 'open', lv: 3, pts: 10, q: R`A language model with vocabulary $\{A,B\}$ generates three tokens $y_1y_2y_3$. In the table below, the first row gives $p(y_1)$, the next two rows $p(y_2\mid y_1)$, and the last four rows $p(y_3\mid y_1,y_2)$.

| Condition | Next is $A$ | Next is $B$ |
|---|---|---|
| (start) | 0.6 | 0.4 |
| $y_1=A$ | 0.55 | 0.45 |
| $y_1=B$ | 0.3 | 0.7 |
| $y_1y_2=AA$ | 0.52 | 0.48 |
| $y_1y_2=AB$ | 0.98 | 0.02 |
| $y_1y_2=BA$ | 0.6 | 0.4 |
| $y_1y_2=BB$ | 0.9 | 0.1 |

(1) Find the sequence chosen by greedy search and its joint probability.
(2) Trace beam search with beam width $B=2$ step by step (the hypotheses kept at each step and their probabilities), and find the final sequence and its probability.
(3) Find the most probable sequence, and explain why beam search missed it.
(4) For vocabulary size $K=30{,}000$ and length $N=20$, compare the costs of greedy search, beam search ($B=2$), and comparing all sequences.`,
        rubric: R`
- (1) 단계마다 최댓값 $A,A,A$ → $AAA$, $0.6\cdot0.55\cdot0.52=0.1716$ — 2점
- (2) 2단계 후보 4개 중 $AA$(0.33)와 $BB$(0.28)를 남기고, 3단계에서 $BBA$(0.252) — 3점
- (3) 여덟 서열 중 최대 $ABA=0.2646$, 2단계에서 $AB$(0.27)가 $BB$(0.28)에 밀려 잘림 — 3점
- (4) $O(KN)=6\times10^5$, $O(BKN)=1.2\times10^6$, $K^N\approx3.5\times10^{89}$ — 2점`,
        sol: R`
**핵심.** 가장 그럴듯한 서열은 결합확률 $p(y_1,y_2,y_3)=p(y_1)p(y_2\mid y_1)p(y_3\mid y_1,y_2)$을 최대로 하는 서열입니다. 탐욕 탐색은 매 단계 조건부 확률만 보고, 빔 탐색은 서열 확률 상위 $B$개의 가설을 유지하며, 둘 다 근사입니다.

1. **탐욕.** $p(y_1)$에서 $A$(0.6), $p(y_2\mid A)$에서 $A$(0.55), $p(y_3\mid AA)$에서 $A$(0.52). 서열 $AAA$, 확률 $0.6\cdot0.55\cdot0.52=0.1716$.
2. **빔 탐색 ($B=2$).** 1단계: 가설 $A$(0.6), $B$(0.4). 2단계: 가설마다 상위 2개 토큰(여기서는 전부)을 붙인 후보 $B^2=4$개 — $AA=0.6\cdot0.55=0.33$, $AB=0.6\cdot0.45=0.27$, $BA=0.4\cdot0.3=0.12$, $BB=0.4\cdot0.7=0.28$. 상위 2개인 $AA$(0.33), $BB$(0.28)를 남깁니다. 3단계: $AAA=0.33\cdot0.52=0.1716$, $AAB=0.33\cdot0.48=0.1584$, $BBA=0.28\cdot0.9=0.252$, $BBB=0.28\cdot0.1=0.028$. 최종 서열 $BBA$, 확률 $0.252$. 모든 후보의 길이가 같으므로 길이 정규화는 순위를 바꾸지 않습니다.
3. **전수 비교.** 남은 서열은 $ABA=0.27\cdot0.98=0.2646$, $ABB=0.27\cdot0.02=0.0054$, $BAA=0.12\cdot0.6=0.072$, $BAB=0.12\cdot0.4=0.048$. 여덟 값의 합은 1이고 최대는 $ABA=0.2646$입니다. 결과는 탐욕 $0.1716<$ 빔 $0.252<$ 최적 $0.2646$입니다. 빔 탐색은 2단계에서 접두사 $AB$(0.27)를 $BB$(0.28)보다 근소하게 낮다는 이유로 버렸는데, $AB$ 뒤에는 확률이 $A$에 0.98로 몰려 있어 최종 확률이 가장 컸습니다. 지금까지의 확률로만 가설을 자르므로 뒤에서 확률이 한쪽에 몰리는 접두사를 놓칠 수 있습니다. 탐욕은 $AA$ 뒤에서 확률이 두 갈래(0.52, 0.48)로 나뉘어 손해를 봤습니다.
4. **비용.** 탐욕: 단계마다 $K$개 확률을 보므로 $O(KN)=3\times10^4\cdot20=6\times10^5$. 빔: 그 $B$배인 $O(BKN)=1.2\times10^6$으로 여전히 길이에 선형입니다. 전수 비교: 후보 $K^N=30{,}000^{20}\approx3.5\times10^{89}$개로 불가능합니다. 그래서 실제로는 근사 탐색이나 표본 추출을 씁니다.

관련: [[ch15:12.3|디코더 트랜스포머(GPT)와 표본 추출]]
` },
      { ch: 'ch15', type: 'mc', lv: 2, pts: 4, q: R`Which statement about the pre-training and fine-tuning of BERT is correct?`,
        choices: [R`The pre-training error function includes the outputs at all positions, including the ⟨class⟩ position, so its training efficiency is the same as that of a decoder`, R`A causal mask is used as well, so that the model cannot copy the answer when predicting the masked tokens`, R`During fine-tuning, all pre-trained parameters are frozen and only the newly added output layer is trained`, R`Replacing some of the selected 15% with random tokens or leaving them unchanged serves to reduce the mismatch caused by ⟨mask⟩ never appearing during fine-tuning, and the positions left unchanged must also predict the original word`], ans: 3,
        sol: R`
**핵심.** BERT는 마스크 언어 모델링으로 사전 학습하는 양방향 인코더입니다. 오차에는 **고른 위치의 출력만** 들어가고, 미세 조정은 새 출력층을 붙여 **모든 모수**를 학습합니다.

1. 고른 15%의 처리 — 80%는 ⟨mask⟩, 10%는 무작위 토큰, 10%는 그대로 둡니다. 미세 조정 입력에는 ⟨mask⟩가 없으므로 그 차이를 줄이려는 장치이고, 세 경우 모두 출력에서 원래 토큰을 맞혀야 합니다. 512토큰이면 기댓값으로 약 77개 위치(⟨mask⟩ 약 61개, 무작위 약 8개, 그대로 약 8개)가 오차에 들어갑니다.
2. 오차에 들어가지 않는 위치 — 고르지 않은 85%와 ⟨class⟩ 위치. 그래서 모든 위치가 목표인 디코더보다 학습 효율이 낮고, 서열을 생성할 수도 없습니다.
3. 정답이 입력에서 가려져 있으므로 미래 토큰을 보아도 베낄 수 없어, 인과 마스크 없이 앞뒤 문맥을 모두 씁니다.

**답.** ④

**보기 검토.** ① ⟨class⟩ 출력은 사전 학습에서 쓰지 않고 고른 위치만 오차에 들어가므로 효율은 디코더보다 **낮습니다**. ② 정답이 가려져 있어 인과 마스크가 필요 없고, 양방향 문맥이 BERT의 핵심입니다. ③ 미세 조정은 새 출력 행렬을 포함한 모든 모수를 정답 레이블의 로그확률로 학습합니다. 모수를 얼리고 작은 갱신만 배우는 것은 LoRA 같은 다른 방식입니다. ④ 정답.

관련: [[ch15:12.3b|인코더 트랜스포머(BERT)와 인코더–디코더]]
` },
      { ch: 'ch15', type: 'num', lv: 3, pts: 5, q: R`An encoder–decoder transformer has 6 encoder layers and 6 decoder layers. $D=512$, every multi-head attention uses $H$ heads with $D_k=D_v=D/H$ and an output projection, and the position-wise MLP is a two-layer network with $4D$ hidden units. Each decoder layer consists of masked self-attention, cross-attention, and an MLP. Excluding biases, layer normalization, and embeddings, how many weights are there in total? (integer)`, ans: '168*512^2', ansTex: R`6\cdot12D^2+6\cdot16D^2=168D^2=44{,}040{,}192`,
        sol: R`
**핵심.** 멀티헤드 어텐션 하나의 가중치는 머리 수와 무관하게 $4D^2$이고(쿼리·키·값 투영 $3D^2$ + 출력 투영 $D^2$), 은닉 $4D$의 MLP는 $8D^2$입니다. 교차 어텐션은 쿼리를 디코더에서, 키·값을 인코더 표현 $\mathbf Z$($D$차원)에서 투영할 뿐 행렬 크기는 같습니다.

1. 멀티헤드 어텐션 — 머리마다 $\mathbf W_h^{(q)},\mathbf W_h^{(k)},\mathbf W_h^{(v)}$가 $D\times\frac DH$이므로 $H$개를 합하면 $3D^2$, $\mathbf W^{(o)}$가 $D\times D$. 합 $4D^2$.
2. MLP — $D\to4D\to D$: $D\cdot4D+4D\cdot D=8D^2$.
3. 인코더 층 — 셀프 어텐션 $4D^2$ + MLP $8D^2=12D^2$.
4. 디코더 층 — 마스크된 셀프 어텐션 $4D^2$ + 교차 어텐션 $4D^2$ + MLP $8D^2=16D^2$. 마스크는 모수가 아니라 점수에 더하는 상수입니다.
5. 합 — $6\cdot12D^2+6\cdot16D^2=168D^2=168\cdot262{,}144=44{,}040{,}192$ (약 4,400만).

**답.** $168D^2=44{,}040{,}192$

**자주 하는 실수.** 디코더 층도 $12D^2$로 보고 교차 어텐션을 빠뜨리면 $144D^2=37{,}748{,}736$이 됩니다. 머리 수를 곱해 $4HD^2$로 세는 것도 흔한 실수입니다. 머리마다 차원이 $D/H$로 줄어 $H$가 상쇄됩니다.

**검산.** 디코더 층 하나는 인코더 층의 $\frac{16}{12}=\frac43$배입니다. 실제 모델에는 여기에 어휘 × $D$의 토큰 임베딩이 더해집니다.

관련: [[ch15:12.3b|인코더 트랜스포머(BERT)와 인코더–디코더]]
` },
      { ch: 'ch15', type: 'num', lv: 3, pts: 5, q: R`A language model with $D=4096$ and 32 transformer layers is adapted to a new task. (a) Full fine-tuning trains all the weights of every layer (multi-head attention, $4D^2$, and the MLP with $4D$ hidden units, $8D^2$); (b) LoRA attaches rank-$R=8$ updates $\mathbf A\mathbf B$ only to the two matrices $\mathbf W^{(q)}$ and $\mathbf W^{(v)}$ in each layer and trains those. Excluding embeddings and biases, how many times as many trainable parameters does (a) have as (b)? (integer)`, ans: '1536', ansTex: R`\tfrac{12LD^2}{L\cdot2\cdot2DR}=\tfrac{3D}R=1536`,
        sol: R`
**핵심.** LoRA는 $D\times D$ 행렬 $\mathbf W_0$를 얼리고 $\widehat{\mathbf W}=\mathbf W_0+\mathbf A\mathbf B$ ($\mathbf A\in\mathbb R^{D\times R}$, $\mathbf B\in\mathbb R^{R\times D}$)의 $\mathbf A,\mathbf B$만 학습하므로 행렬 하나에 $2DR$개입니다. 트랜스포머 층 하나의 가중치는 $12D^2$입니다.

1. 전체 미세 조정 — 층마다 $12D^2$, 32층이면 $12\cdot32\cdot4096^2=6{,}442{,}450{,}944$ (약 64억).
2. LoRA — 행렬 하나에 $2DR=2\cdot4096\cdot8=65{,}536$, 층마다 두 행렬이라 $131{,}072$, 32층이면 $4{,}194{,}304$ (약 420만).
3. 비 — $\frac{12LD^2}{L\cdot2\cdot2DR}=\frac{3D}R=\frac{3\cdot4096}8=1536$.

**답.** $1536$배

**자주 하는 실수.** 행렬 하나의 비 $\frac{D^2}{2DR}=\frac D{2R}=256$을 답하는 것입니다. 이 문제의 전체 미세 조정은 어텐션의 네 행렬과 MLP까지 층의 모든 가중치($12D^2$)를 바꾸므로, LoRA를 붙인 두 행렬($2D^2$)만 비교할 때보다 6배 큽니다: $256\cdot6=1536$.

**검산.** 과제가 100개라면 전체 미세 조정은 수십억 모수의 모델 사본을 과제마다 저장해야 하지만, LoRA는 과제마다 약 420만 개의 $(\mathbf A,\mathbf B)$만 저장하면 됩니다. 학습 뒤 $\mathbf A\mathbf B$를 $\mathbf W_0$에 더해 두면 추론 비용도 늘지 않습니다.

관련: [[ch15:12.3c|LoRA와 파운데이션 모델]]
` },
      { ch: 'ch15', type: 'mc', lv: 1, pts: 4, q: R`Which of the following is the correct reason why the pre-training of large language models is called “self-supervised learning”?`,
        choices: [R`Because it trains on large datasets in which people have labelled the next word of every sentence`, R`Because each token in a sequence serves as a target and the tokens before it serve as the input context, so unlabelled text provides its own labels`, R`Because scores from human evaluations of the model's outputs are used as the training signal`, R`Because the model updates its own parameters from the examples placed in the prompt`], ans: 1,
        sol: R`
**핵심.** 자기 지도 학습은 사람이 레이블을 달지 않고 자료 자체에서 입력–목표 쌍을 만드는 학습입니다. 자기회귀 언어 모델링에서는 텍스트의 다음 토큰이 곧 정답입니다.

1. 문장 하나에서 (첫 단어 → 둘째 단어), (첫 두 단어 → 셋째 단어), … 처럼 위치마다 표본이 저절로 생깁니다. 그래서 인터넷 텍스트와 컴퓨터 코드처럼 레이블 없는 거대한 자료를 쓸 수 있고, 그만큼 큰 모델을 학습할 수 있습니다.
2. 이렇게 사전 학습한 범용 모델이 파운데이션 모델이고, 이후 작은 레이블 자료로 미세 조정하거나 프롬프트로 과제를 지정합니다.

**답.** ②

**보기 검토.** ① 사람이 단 레이블이 필요한 것은 지도 학습이고, 그런 자료는 아주 큰 규모로 얻기 어렵고 비쌉니다. ② 정답. ③ 사람의 평가를 학습 신호로 쓰는 것은 사람 피드백 강화학습(RLHF)으로, 사전 학습 뒤에 행동을 맞추는 사후 학습입니다. ④ 문맥 내 학습은 프롬프트의 예시로 새 과제를 수행하되 **모수를 바꾸지 않습니다**.

관련: [[ch15:12.3c|대규모 언어 모델과 자기 지도 학습]]
` },
      { ch: 'ch15', type: 'num', lv: 2, pts: 4, q: R`A vision transformer splits a $512\times512$ single-channel CT slice ($C=1$) into $16\times16$ patches and turns them into $D=768$-dimensional tokens. What is the total number of parameters in the linear projection $\mathbf E$ (excluding bias) that maps each flattened patch vector to $D$ dimensions together with the $D$-dimensional learned positional embeddings, one for every input token including ⟨class⟩? (integer)`, ans: '768*256+1025*768', ansTex: R`768\cdot256+1025\cdot768=983{,}808`,
        sol: R`
**핵심.** $H\times W\times C$ 영상을 $P\times P$ 패치로 나누면 토큰은 $N=HW/P^2$개, 편 패치의 길이는 $P^2C$이고, 각 토큰은 $\mathbf x_n=\mathbf E\operatorname{vec}(\text{패치}_n)+\mathbf r_n$입니다. 여기에 ⟨class⟩ 토큰이 하나 더해집니다.

1. 토큰 수 — $N=\frac{512\cdot512}{16\cdot16}=32\cdot32=1024$, ⟨class⟩까지 1025개.
2. 패치 길이 — $P^2C=16\cdot16\cdot1=256$.
3. 선형 투영 — $\mathbf E\in\mathbb R^{D\times P^2C}$: $768\cdot256=196{,}608$. 모든 패치가 같은 $\mathbf E$를 공유하므로 패치 수와 무관합니다.
4. 위치 임베딩 — 토큰마다 $D$차원: $1025\cdot768=787{,}200$.
5. 합 — $196{,}608+787{,}200=983{,}808$.

**답.** $983{,}808$

**자주 하는 실수.** RGB처럼 $C=3$으로 두어 패치 길이를 768로 쓰는 것($\mathbf E$가 $589{,}824$), 위치 임베딩에서 ⟨class⟩를 빠뜨려 $1024\cdot768$로 쓰는 것, $\mathbf E$를 패치마다 따로 세는 것입니다.

**검산.** 어텐션 행렬은 $1025^2\approx1.05\times10^6$칸입니다. 화소를 토큰으로 쓰면 $N=262{,}144$, $N^2\approx6.9\times10^{10}$칸이라 패치로 묶어야 합니다. ViT는 입력 토큰 수가 고정이라 학습된 위치 임베딩이 다른 길이로 일반화해야 하는 문제가 생기지 않습니다.

관련: [[ch15:12.4|멀티모달 트랜스포머와 비전 트랜스포머]]
` },
      { ch: 'ch15', type: 'num', lv: 1, pts: 4, q: R`A $256\times256$ 8-bit RGB image is split into $16\times16$ patches, and each patch is vector-quantized to a single index into a codebook of size $K=1024$. How many times the number of bits in the token sequence is the number of bits in the original image? (1 decimal place)`, ans: '256*256*3*8/(256*10)', ansTex: R`\tfrac{1{,}572{,}864}{2{,}560}=614.4`,
        sol: R`
**핵심.** 벡터 양자화는 각 패치를 가장 가까운 코드북 벡터의 **번호**로 바꾸므로, 토큰 하나의 정보량은 $\log_2K$비트입니다.

1. 원래 영상 — 화소 $256\cdot256=65{,}536$개 × 채널 3 × 8비트 $=1{,}572{,}864$비트.
2. 토큰 수 — $\frac{256\cdot256}{16\cdot16}=16\cdot16=256$개.
3. 토큰 비트 — $K=1024=2^{10}$이므로 토큰 하나에 10비트, 서열 전체 $256\cdot10=2{,}560$비트.
4. 비 — $\frac{1{,}572{,}864}{2{,}560}=614.4$.

**답.** $614.4$배

**자주 하는 실수.** 번호를 원-핫으로 착각해 토큰 하나를 1024비트로 세는 것, 채널 3을 빠뜨려 $204.8$배로 답하는 것입니다. 코드북 벡터 자체는 모든 영상이 함께 쓰는 모수라 영상마다의 비트에 들어가지 않습니다.

**검산.** 이진 $16\times16$ 패치만 해도 $2^{256}$가지라 가능한 패치마다 토큰을 둘 수는 없습니다. 코드북은 그중 다룰 만한 1024개의 대표만 학습해 이 문제를 풀고, 대신 세부가 사라집니다. $K$를 키우면 충실도가 늘고 압축률은 줄어듭니다.

관련: [[ch15:12.4b|생성 영상 트랜스포머와 벡터 양자화]]
` },
      { ch: 'ch15', type: 'open', lv: 2, pts: 10, q: R`The output $\mathbf x=(0.7,\ 0.2)$ of an image encoder is vector-quantized with the codebook $\mathbf c_1=(0,0)$, $\mathbf c_2=(1,0)$, $\mathbf c_3=(1,1)$ to give $\mathbf q$, and the encoder is to be trained to reduce the error $E=\lVert\mathbf q-\mathbf t\rVert^2$ ($\mathbf t=(0.8,\ 0.6)$, with the decoder simplified to the identity function).
(1) Find $\mathbf q$ and the token index.
(2) Explain why $\partial\mathbf q/\partial\mathbf x$ is zero almost everywhere, and what exact backpropagation therefore passes to the encoder.
(3) Using the straight-through gradient estimator, compute $\partial E/\partial\mathbf x$, update $\mathbf x$ once with learning rate $0.1$, and quantize again. Also state what happens when the same update is repeated.
(4) When the target $t$ is $0$ or $1$ with probability $\tfrac12$ each, find the constant $y$ that minimizes $\E[(y-t)^2]$ and its minimum value, and explain how this relates to the reason why image generation and speech synthesis (TTS) use discrete tokens instead of continuous regression.`,
        rubric: R`
- (1) 거리 제곱 $0.53,\ 0.13,\ 0.73$ → $\mathbf q=\mathbf c_2$, 토큰 2 — 2점
- (2) $\arg\min$이 조각마다 상수라 기울기 0, 부호기에 학습 신호가 가지 않음 — 2점
- (3) $\partial E/\partial\mathbf q=(0.4,\ -1.2)$를 복사, $\mathbf x\to(0.66,\ 0.32)$로 여전히 토큰 2, 세 번째 갱신에서 $\mathbf c_3$로 바뀜 — 3점
- (4) $y=\tfrac12$, 최솟값 $\tfrac14$, 평균화로 인한 흐림과 이산 분포의 다봉 표현, 음성 토큰 — 3점`,
        sol: R`
**핵심.** 벡터 양자화 $\mathbf q=\mathbf c_{k^*}$, $k^*=\arg\min_k\lVert\mathbf x-\mathbf c_k\rVert^2$는 번호가 계단처럼 바뀌는 연산이라 미분할 수 없고, 직통 기울기 추정(straight-through estimator)은 역전파 때 이를 항등함수처럼 보아 $\frac{\partial E}{\partial\mathbf x}\approx\frac{\partial E}{\partial\mathbf q}$로 둡니다.

1. **양자화.** 거리 제곱: $\mathbf c_1$: $0.49+0.04=0.53$, $\mathbf c_2$: $0.09+0.04=0.13$, $\mathbf c_3$: $0.09+0.64=0.73$. 가장 가까운 $\mathbf c_2$이므로 $\mathbf q=(1,0)$, 토큰 번호 2. 오차 $E=0.2^2+0.6^2=0.40$.
2. **정확한 기울기.** $\mathbf x$를 조금 움직여도 가장 가까운 코드북 벡터가 바뀌지 않는 한 $\mathbf q$는 그대로이므로, 경계(두 코드북 벡터와 거리가 같은 곳)를 뺀 거의 모든 곳에서 $\partial\mathbf q/\partial\mathbf x=\mathbf 0$이고 경계에서는 정의되지 않습니다. 연쇄법칙 $\frac{\partial E}{\partial\mathbf x}=\big(\frac{\partial\mathbf q}{\partial\mathbf x}\big)^T\frac{\partial E}{\partial\mathbf q}$가 0이 되어, 양자화 앞의 부호기에는 학습 신호가 전혀 가지 않습니다.
3. **직통 추정.** $\frac{\partial E}{\partial\mathbf q}=2(\mathbf q-\mathbf t)=2(0.2,\ -0.6)=(0.4,\ -1.2)$를 그대로 $\frac{\partial E}{\partial\mathbf x}$로 씁니다. 갱신: $\mathbf x\leftarrow\mathbf x-0.1\cdot(0.4,\ -1.2)=(0.66,\ 0.32)$. 다시 양자화하면 거리 제곱이 $0.538$, $0.218$, $0.578$이라 여전히 토큰 2이고 $E$도 그대로입니다. $\mathbf q$가 바뀌지 않는 동안 기울기도 같으므로 같은 갱신이 쌓여 $(0.62,\ 0.44)$를 거쳐 세 번째 갱신 뒤 $(0.58,\ 0.56)$에 이르면, 거리 제곱이 $0.65$, $0.49$, $0.37$로 $\mathbf c_3$이 가장 가까워져 오차가 $0.40$에서 $\lVert(1,1)-\mathbf t\rVert^2=0.20$으로 줄어듭니다. 근사 기울기지만 “출력이 어느 방향으로 바뀌어야 하는지”를 부호기에 전해 줍니다.
4. **평균이 최적인 이유.** $\E[(y-t)^2]=y^2-2y\E[t]+\E[t^2]=y^2-y+\tfrac12$. 미분 $2y-1=0$에서 $y=\tfrac12$이고 최솟값은 $\tfrac14-\tfrac12+\tfrac12=\tfrac14$ ($=\operatorname{var}[t]$)입니다. $y=0$이나 $1$이면 $\tfrac12$이므로 제곱오차는 어느 참값도 아닌 회색 $\tfrac12$을 고릅니다. 연속 회귀(가우시안 가능도)는 이렇게 그럴듯한 여러 출력을 평균해 흐린 영상을 만들고, 같은 문장을 여러 방식으로 말할 수 있는 음성에서도 가능한 발화를 평균한 부자연스러운 결과를 냅니다. 이산 분포는 $p(0)=p(1)=\tfrac12$처럼 여러 봉우리를 그대로 유지하고 뽑으면 늘 하나의 참값이 나오므로, 영상은 VQ 코드북 토큰으로, 음성은 VQ로 학습한 이산 음성 토큰(VALL-E)으로 바꿔 언어 모델처럼 생성합니다.

관련: [[ch15:12.4b|생성 영상 트랜스포머, 벡터 양자화, 음성과 멀티모달]]
` },
    ],
  },
  );
})();
