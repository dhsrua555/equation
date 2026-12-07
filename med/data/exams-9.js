/* 실전 모의고사 XI–XIII — 기말고사 범위(15–20단원): XI는 16–17단원(의료 영상 CNN 특강, GAN), XII는 18–20단원(정규화 흐름, 오토인코더·VAE, 확산 모델), XIII는 15–20단원 종합. 2026-12-07 추가. 연습문제·다른 모의고사와 겹치지 않는 문항입니다. */
window.EM = window.EM || { chapters: [], exams: [] };
(function () {
  const R = String.raw;
  EM.exams.push(
  {
    id: 'x11', group: '기말고사 범위', roman: 'XI', kind: '특강·교재 17장 범위', title: '의료 영상 CNN과 적대적 생성 신경망', scopeText: '16–17단원',
    desc: '16단원 특강(의료 영상의 분류·분할·복원)과 17단원 GAN을 다룹니다. PSNR의 MAX, 클래스 가중 교차 엔트로피의 기울기, 증례 평균과 합친 Dice, 소프트 Dice의 기울기와 빈 슬라이스, 최적 축소 잡음 제거기의 SSIM, 표적 잡음이 상관된 Noise2Noise를 거쳐, 분산이 다른 생성기의 최적 판별기, 젠슨–섀넌 값, WGAN-GP의 보간점 벌점, CycleGAN의 순환 일관성, 레이블 분포를 바꾼 조건부 GAN의 평형까지 계산과 유도로 묻습니다.',
    minutes: 100, plot: 'm17plot',
    problems: [
      { ch: 'ch16', type: 'mc', lv: 1, pts: 6, q: R`Two papers on low-dose CT denoising evaluate reconstructions with the same mean squared error (in HU$^2$), but paper A computes PSNR with $\mathrm{MAX}=4095$ (the full 12-bit range) and paper B with $\mathrm{MAX}=400$ (the width of a soft-tissue window). Which statement is correct?`,
        choices: [R`PSNR is a dimensionless ratio, so its value does not depend on the choice of MAX`, R`Halving the MSE raises the PSNR by about 6 dB`, R`For the same MSE, paper A's PSNR is higher by $20\log_{10}(4095/400)\approx20.2$ dB, so PSNR values from the two papers cannot be compared directly, although the ranking of methods evaluated with one fixed MAX is not affected`, R`Of two reconstructions, the one with the higher PSNR always has the higher SSIM`], ans: 2,
        sol: R`
**핵심.** $\mathrm{PSNR}=10\log_{10}\frac{\mathrm{MAX}^2}{\mathrm{MSE}}=20\log_{10}\mathrm{MAX}-10\log_{10}\mathrm{MSE}$입니다. MAX는 MSE와 따로 더해지는 상수 항입니다.

1. 같은 MSE에서 두 PSNR의 차는 $20\log_{10}\frac{4095}{400}=20\log_{10}10.24=20.2$ dB입니다.
2. 한 논문 안에서는 모든 방법에 같은 MAX를 쓰므로, 방법 사이의 PSNR 차(곧 MSE의 비)와 순위는 MAX와 무관합니다. 그러나 다른 MAX로 잰 절댓값을 나란히 놓으면 20 dB가 넘는 착시가 생깁니다.
3. MSE를 절반으로 줄이면 $10\log_{10}2=3.01$ dB 오릅니다. $6.02$ dB는 RMS 오차를 절반으로(MSE를 4분의 1로) 줄일 때입니다.

**답.** ③

**보기 검토.** ① 비는 무차원이지만 분자의 MAX를 무엇으로 정하느냐에 따라 값이 달라집니다. ② $3.01$ dB입니다. ③ 정답. ④ PSNR은 오차의 크기만 보고 SSIM은 밝기·대비·구조를 따로 보므로, PSNR이 같아도 SSIM이 다를 수 있고 순서가 뒤바뀔 수도 있습니다.

관련: [[ch16:16.11|PSNR과 SSIM]], [[ch16:16.8|복원 결과의 dB 비교]]
` },
      { ch: 'ch16', type: 'num', lv: 2, pts: 8, q: R`A three-class CT segmentation network (background, liver, tumor) is trained with the class-weighted cross-entropy $\mathcal L_{wCE}=-\sum_cw_c\,y^c\log p_\theta^c$, $w_c=N/(C\,N_c)$. The training set contains $N_{\text{bg}}=1{,}500{,}000$ background, $N_{\text{liver}}=450{,}000$ liver and $N_{\text{tumor}}=50{,}000$ tumor pixels. At one tumor pixel the logits are $(f^{\text{bg}},f^{\text{liver}},f^{\text{tumor}})=(2,\ 1,\ 0)$. Find $\partial\mathcal L_{wCE}/\partial f^{\text{tumor}}$ at this pixel. (4 significant figures)`, ans: '(2000000/150000)*(1/(exp(2)+exp(1)+1)-1)', ansTex: R`w_{\text{tumor}}(p^{\text{tumor}}-1)\approx-12.13`,
        sol: R`
**핵심.** 정답이 $t$인 화소에서 가중 손실은 $-w_t\log p_\theta^t$ 한 항뿐이므로 $w_t$는 상수 배율입니다. 소프트맥스 + 교차 엔트로피의 기울기 $p^c-y^c$에 $w_t$를 곱하면
$$\frac{\partial\mathcal L_{wCE}}{\partial f^c}=w_t\,(p_\theta^c-y^c).$$

1. 가중치: $N=2{,}000{,}000$, $C=3$이므로 $w_{\text{bg}}=\frac{2\times10^6}{3\times1.5\times10^6}=0.444$, $w_{\text{liver}}=1.481$, $w_{\text{tumor}}=\frac{2\times10^6}{3\times5\times10^4}=13.33$.
2. 확률: $e^2=7.389$, $e^1=2.718$, $e^0=1$, 합 $11.107$이므로 $\mathbf p=(0.6652,\ 0.2447,\ 0.0900)$.
3. 기울기: $\partial\mathcal L_{wCE}/\partial f^{\text{tumor}}=13.33\times(0.0900-1)=-12.13$.

**답.** $\approx-12.13$

**검산.** 나머지 로짓의 기울기는 $13.33\times0.6652=8.870$, $13.33\times0.2447=3.263$이고 세 기울기의 합은 $0$입니다(소프트맥스 기울기의 합은 늘 0). 가중치가 없으면 같은 기울기가 $-0.910$입니다. 종양 화소 하나는 같은 정도로 틀린 배경 화소보다 $13.33/0.444=30$배 큰 기울기를 내고, 이 30은 화소 수의 비 $N_{\text{bg}}/N_{\text{tumor}}$입니다.

**자주 하는 실수.** 기울기의 성분마다 그 클래스 자신의 가중치를 곱하는 것(예: 배경 로짓에 $w_{\text{bg}}$). 손실에 남는 가중치는 정답 클래스의 $w_t$ 하나뿐입니다.

관련: [[ch16:16.3|클래스 가중 교차 엔트로피]]
` },
      { ch: 'ch16', type: 'mc', lv: 2, pts: 6, q: R`A liver-metastasis segmentation model is evaluated on two CT scans. Scan A (one large lesion): $TP=900$, $FP=60$, $FN=40$ voxels. Scan B (one small lesion): $TP=2$, $FP=3$, $FN=6$. Which statement is correct?`,
        choices: [R`Since the Dice coefficient contains no true negatives, the mean of the per-scan Dice coefficients and the Dice computed from the pooled counts are always equal`, R`The mean of the per-scan Dice coefficients is about $0.628$, while the Dice computed from the pooled counts of both scans is about $0.943$; the pooled value is dominated by the large lesion and hides the failure on the small one`, R`The pooled Dice is never smaller than the mean of the per-scan Dice coefficients`, R`For scan B the IoU is about $0.444$, which is larger than its Dice coefficient`], ans: 1,
        sol: R`
**핵심.** $\mathrm{DICE}=\frac{2TP}{2TP+FP+FN}$. 증례마다 Dice를 구해 평균하면 증례 하나하나가 같은 무게를 갖고, 복셀 수를 모두 더해 한 번 구하면 큰 병변의 복셀이 결과를 지배합니다.

1. 증례 A: $\frac{1800}{1800+100}=0.9474$. 증례 B: $\frac4{4+9}=0.3077$. 평균 $0.6275$.
2. 합친 수: $TP=902$, $FP=63$, $FN=46$이므로 $\frac{1804}{1804+109}=0.9430$.
3. 합친 값은 A의 값에 거의 붙어 있어, 작은 전이 병변을 놓치다시피 한 B의 실패가 드러나지 않습니다. 작은 병변을 찾는 것이 목적이면 증례별 Dice의 평균과 분포를 보고해야 합니다.

**답.** ②

**보기 검토.** ① 참음성이 없다는 것은 배경의 넓이에 휘둘리지 않는다는 뜻이지, 두 평균 방식이 같다는 뜻이 아닙니다. ② 정답. ③ 큰 병변에서 실패하고 작은 병변에서 성공하면 반대가 됩니다. 예: 큰 병변 $TP=500$, $FP=400$, $FN=500$ (Dice $0.526$), 작은 병변 $TP=10$, $FP=FN=0$ (Dice $1$)이면 평균 $0.763$, 합친 값 $\frac{1020}{1920}=0.531$입니다. ④ IoU $=\frac2{2+3+6}=0.182$로 Dice보다 작습니다. 늘 $\mathrm{IoU}=\frac{\mathrm{DICE}}{2-\mathrm{DICE}}\le\mathrm{DICE}$입니다.

관련: [[ch16:16.6|Dice 계수와 IoU]]
` },
      { ch: 'ch16', type: 'open', lv: 3, pts: 12, q: R`For one image with pixel labels $y_i\in\{0,1\}$ and predicted foreground probabilities $p_i=p_\theta(x_i)$, the soft Dice loss is $\mathcal L=1-\dfrac{2I}{G+P}$ with $I=\sum_iy_ip_i$, $G=\sum_iy_i$, $P=\sum_ip_i$. (1) Derive $\partial\mathcal L/\partial p_j$ for a foreground pixel ($y_j=1$) and for a background pixel ($y_j=0$). (2) For six pixels with $\mathbf y=(1,1,1,0,0,0)$ and $\mathbf p=(0.9,\ 0.6,\ 0.3,\ 0.4,\ 0.1,\ 0.1)$, compute $\mathcal L$ and the six gradients, and compare them with the gradients $\partial/\partial p_j$ of the pixel-wise binary cross-entropy $-\{y_j\log p_j+(1-y_j)\log(1-p_j)\}$ ($\log$: natural logarithm). (3) Show that a slice without any lesion ($G=0$) gives no gradient, and compute the loss and the gradient for a background pixel when the smoothed loss $1-\frac{2I+\varepsilon}{G+P+\varepsilon}$ with $\varepsilon=1$ is used and $P=0.5$. (4) Explain why the Dice loss and the cross-entropy are often combined in practice.`,
        rubric: R`
- (1) 몫의 미분으로 $\partial\mathcal L/\partial p_j=-2\{y_j(G+P)-I\}/(G+P)^2$, 전경 $-2(G+P-I)/(G+P)^2$, 배경 $2I/(G+P)^2$ — 4점
- (2) $\mathcal L=\frac13$, 전경 $-0.2469$, 배경 $0.1235$와 BCE 기울기의 비교(확신의 정도에 무관한 기울기 대 틀린 화소에 큰 기울기) — 4점
- (3) $G=0$이면 $I=0$이라 손실이 상수 1, 기울기 0; 평활화하면 $\mathcal L=\frac13$, 기울기 $0.4444$ — 3점
- (4) 두 손실의 장단점을 들어 결합하는 이유 — 1점`,
        sol: R`
**핵심.** 소프트 Dice는 영상 전체의 합 $I$, $P$를 통해 모든 화소가 얽힌 함수입니다. 몫의 미분을 하면 기울기가 화소 하나의 확률이 아니라 **전체 합**으로 정해진다는 것이 드러납니다.

(1) $\frac{\partial I}{\partial p_j}=y_j$, $\frac{\partial P}{\partial p_j}=1$이므로
$$\frac{\partial\mathcal L}{\partial p_j}=-2\,\frac{y_j(G+P)-I}{(G+P)^2}=\begin{cases}-\dfrac{2(G+P-I)}{(G+P)^2}<0&y_j=1\\[2mm]\dfrac{2I}{(G+P)^2}\ge0&y_j=0\end{cases}$$
전경 화소는 확률을 올리라는, 배경 화소는 내리라는 기울기를 받고, 같은 종류의 화소는 **모두 같은 값**을 받습니다. ($G+P-I=\sum_iy_i(1-p_i)+P>0$.)

(2) $I=0.9+0.6+0.3=1.8$, $G=3$, $P=2.4$, $G+P=5.4$.
- $\mathcal L=1-\frac{3.6}{5.4}=\frac13\approx0.3333$.
- 전경: $-\frac{2(5.4-1.8)}{5.4^2}=-\frac{7.2}{29.16}=-0.2469$ (세 화소 모두).
- 배경: $\frac{2(1.8)}{29.16}=0.1235$ (세 화소 모두).

BCE의 기울기는 전경 $-1/p_j=(-1.111,\ -1.667,\ -3.333)$, 배경 $1/(1-p_j)=(1.667,\ 1.111,\ 1.111)$로, 가장 틀린 화소($p=0.3$인 전경, $p=0.4$인 배경)에 가장 큰 기울기가 갑니다. Dice는 확률 공간에서 화소의 난이도를 구별하지 않고 **전체 겹침**에만 반응합니다. 로짓으로 넘어가면 시그모이드의 $p(1-p)$가 곱해져 확신이 큰 화소의 기울기가 작아질 뿐입니다.

(3) $G=0$이면 모든 $y_i=0$이라 $I=0$이고, $P>0$인 한 $\mathcal L=1$이 **예측과 무관한 상수**입니다. (1)의 식에서도 배경 기울기 $2I/(G+P)^2=0$입니다. 병변 없는 슬라이스에 아무리 거짓양성을 칠해도 벌이 없고, $P\to0$이면 $\frac00$이라 정의조차 되지 않습니다. 평활화하면
$$\mathcal L_\varepsilon=1-\frac{\varepsilon}{P+\varepsilon}=1-\frac1{1.5}=\frac13,\qquad \frac{\partial\mathcal L_\varepsilon}{\partial p_j}=\frac{\varepsilon}{(P+\varepsilon)^2}=\frac1{2.25}=0.4444>0$$
으로 배경 확률을 낮추라는 기울기가 생기고, $P\to0$이면 손실이 0으로 갑니다.

(4) Dice는 참음성이 식에 없어 클래스 불균형에 강하지만, 위처럼 빈 슬라이스나 아주 작은 구조에서 불안정하고 화소별 난이도를 보지 않습니다. 교차 엔트로피는 화소마다 매끄럽고 확률이 잘 보정되는 기울기를 주지만 넓은 배경에 압도됩니다. 그래서 두 손실을 더해 서로의 약점을 메우는 경우가 많습니다(nnU-Net의 기본 손실도 Dice와 교차 엔트로피의 합).

**검산.** $p_1$을 $10^{-6}$ 바꾼 차분은 $-0.24691$, $p_4$는 $0.12346$으로 (2)와 같습니다.

관련: [[ch16:16.6|소프트 Dice 손실]], [[ch16:16.7|nnU-Net]]
` },
      { ch: 'ch16', type: 'num', lv: 2, pts: 8, q: R`In a PET phantom patch, model the clean pixel values $x$ as a random variable with mean $0.5$ and variance $0.04$ (pixel range $L=1$). The noisy image is $u=x+\varepsilon$, where the noise $\varepsilon$ is independent of $x$ with mean $0$ and variance $0.01$. A denoiser outputs $y=0.5+k(u-0.5)$ with the $k$ that minimizes $\E[(y-x)^2]$. Using these population statistics as a single SSIM window ($c_1=(0.01L)^2$, $c_2=(0.03L)^2$), find $\mathrm{SSIM}(x,y)$. (4 decimal places)`, ans: '0.0649/0.0729', tol: 0.0002, ansTex: R`\tfrac{0.0649}{0.0729}\approx0.8903`,
        sol: R`
**핵심.** 선형 축소기 $y=\mu+k(u-\mu)$의 평균제곱오차를 $k$로 최소화한 뒤, 평균·분산·공분산을 SSIM 식에 넣습니다.

1. $y-x=(k-1)(x-\mu)+k\varepsilon$이므로 $\E[(y-x)^2]=(1-k)^2\sigma_x^2+k^2\sigma_\varepsilon^2$. $k$로 미분해 0으로 두면 $k=\frac{\sigma_x^2}{\sigma_x^2+\sigma_\varepsilon^2}=\frac{0.04}{0.05}=0.8$.
2. 통계: $\mu_y=0.5$, $\sigma_y^2=k^2(\sigma_x^2+\sigma_\varepsilon^2)=0.64\times0.05=0.032$, $\sigma_{xy}=k\,\sigma_x^2=0.032$.
3. $c_1=10^{-4}$, $c_2=9\times10^{-4}$. 밝기 항은 $\frac{2(0.25)+c_1}{0.25+0.25+c_1}=1$이므로
$$\mathrm{SSIM}(x,y)=\frac{2(0.032)+0.0009}{0.04+0.032+0.0009}=\frac{0.0649}{0.0729}=0.8903.$$

**답.** $\approx0.8903$

**검산.** 잡음 영상은 $\sigma_u^2=0.05$, $\sigma_{xu}=0.04$이므로 $\mathrm{SSIM}(x,u)=\frac{0.0809}{0.0909}=0.8900$입니다. MSE는 $0.01\to0.008$로 줄어 PSNR이 $20.00\to20.97$ dB로 $0.97$ dB 오르지만 SSIM은 사실상 그대로입니다. $c_1,c_2$를 빼면 두 값이 모두 정확히 $\frac{2\sigma_x^2}{2\sigma_x^2+\sigma_\varepsilon^2}=0.8889$입니다. 선형 축소는 상관계수(구조 항, $0.8944$)를 바꾸지 못하고, 잡음 영상의 대비가 $\sigma_u/\sigma_x$배 크던 것이 그 역수배로 작아져 대칭인 대비 항 $\frac{2\sigma_x\sigma_y}{\sigma_x^2+\sigma_y^2}$이 같은 값($0.9938$)으로 남기 때문입니다. MSE로 최적인 잡음 제거가 곧 SSIM의 개선은 아닙니다.

**자주 하는 실수.** 공분산을 $k(\sigma_x^2+\sigma_\varepsilon^2)$로 쓰는 것. $\varepsilon$은 $x$와 독립이라 $\sigma_{xy}=k\,\sigma_x^2$입니다.

관련: [[ch16:16.11|PSNR과 SSIM]]
` },
      { ch: 'ch16', type: 'open', lv: 3, pts: 12, q: R`A PET denoiser $f$ is trained with Noise2Noise: input $u=x+n_1$, target $x+n_2$ ($x$: clean image; $n_1,n_2$: noise). (1) For any function $f$, show that $\E\lVert f(u)-(x+n_2)\rVert^2=\E\lVert f(u)-x\rVert^2-2\,\E[(f(u)-x)^Tn_2]+\E\lVert n_2\rVert^2$, and state a condition on $n_2$ under which the middle term vanishes for every $f$. (2) Scalar model: $x\sim\N(\mu,s^2)$, and $n_1,n_2\sim\N(0,\sigma^2)$ with correlation coefficient $\rho$, both independent of $x$. With infinitely many training pairs, a linear denoiser $f(u)=au+b$ is fitted by least squares. Find $a$ for Noise2Clean (target $x$) and for Noise2Noise, and evaluate them and the error $\E[(f(u)-x)^2]$ for $s^2=4$, $\sigma^2=1$, $\rho=0$ and $\rho=0.5$. (3) If instead $n_2$ has a nonzero mean $\delta$ (and is independent of $x,n_1$), how does the learned denoiser change? (4) Give one way of making training pairs from a PET acquisition for which $n_1,n_2$ are independent, and one for which they would be correlated.`,
        rubric: R`
- (1) 전개와 가운데 항이 사라질 조건 $\E[n_2\mid x,n_1]=\mathbf 0$ (평균 0이고 입력과 독립이면 충분) — 3점
- (2) 최소제곱 해 $a=\Cov(u,\text{표적})/\Var(u)$, N2C $0.8$, N2N $\frac{s^2+\rho\sigma^2}{s^2+\sigma^2}$로 $\rho=0.5$에서 $0.9$ — 3점
- (2) 깨끗한 영상 기준 오차 $0.8$과 $0.85$, 잡음 영상 $1$과의 비교 — 2점
- (3) 기울기는 그대로, 절편이 $\delta$만큼 밀려 출력 전체가 치우침 — 2점
- (4) 독립인 짝(리스트 모드 사건을 나눠 따로 재구성)과 상관된 짝의 예 — 2점`,
        sol: R`
**핵심.** Noise2Noise가 Noise2Clean과 같은 답을 주는 근거는 교차항 $\E[(f(u)-x)^Tn_2]$이 사라진다는 것 하나입니다. 표적 잡음이 입력과 얽혀 있거나 평균이 0이 아니면 이 항이 남아, 망이 잡음의 일부를 정답으로 배웁니다.

(1) $f(u)-(x+n_2)=(f(u)-x)-n_2$를 제곱해 기댓값을 취하면 주어진 식입니다. 가운데 항은 반복 기댓값으로 $\E\big[(f(u)-x)^T\E[n_2\mid x,n_1]\big]$이고, $f(u)-x$는 $(x,n_1)$만의 함수이므로 $\E[n_2\mid x,n_1]=\mathbf 0$이면 모든 $f$에서 0입니다. $n_2$가 평균 0이고 $(x,n_1)$과 독립이면 충분하고, 그때 두 손실은 $f$와 무관한 상수 $\E\lVert n_2\rVert^2$만 달라 최소점이 같습니다.

(2) 표적을 $t$라 하면 $\E[(au+b-t)^2]$의 최소점은 $a=\Cov(u,t)/\Var(u)$, $b=\E[t]-a\E[u]$이고 $\Var(u)=s^2+\sigma^2=5$입니다.
- N2C ($t=x$): $\Cov(u,x)=s^2$이므로 $a=\frac45=0.8$.
- N2N ($t=x+n_2$): $\Cov(u,t)=s^2+\Cov(n_1,n_2)=s^2+\rho\sigma^2$이므로 $a=\frac{s^2+\rho\sigma^2}{s^2+\sigma^2}$. $\rho=0$이면 $0.8$로 N2C와 같고, $\rho=0.5$이면 $\frac{4.5}5=0.9$.
- 두 경우 모두 $b=\mu(1-a)$이고, 깨끗한 영상 기준 오차는 $\E[\{(a-1)(x-\mu)+an_1\}^2]=(1-a)^2s^2+a^2\sigma^2$입니다. $a=0.8$이면 $0.16+0.64=0.8$, $a=0.9$이면 $0.04+0.81=0.85$. 잡음 영상 그대로($a=1$)는 $1$입니다.

상관이 있으면 표적 잡음의 일부를 입력에서 예측할 수 있어($\E[n_2\mid u]=\frac{\rho\sigma^2}{s^2+\sigma^2}(u-\mu)$), 망은 그만큼 입력의 잡음을 남기는 쪽(항등에 가까운 $a$)으로 학습되고 잡음 제거가 약해집니다. 함수 전체로는 $f^\star_{N2N}(u)=\E[x\mid u]+\E[n_2\mid u]$입니다.

(3) $\E[x+n_2]=\mu+\delta$이므로 $a$는 그대로이고 $b=\mu(1-a)+\delta$로 밀려, 출력 전체가 $\delta$만큼 치우칩니다. 일반적으로도 $\E[n_2\mid x,n_1]=\delta$이면 교차항이 $-2\delta^T\E[f(u)-x]$로 남아 $f^\star=\E[x\mid u]+\delta$가 됩니다. PET에서는 정량값(SUV)이 그대로 틀어지므로 위험합니다.

(4) 독립인 예: 리스트 모드로 받은 한 촬영의 사건을 시간 구간이나 짝·홀 사건으로 나누어 따로 재구성한 두 영상. 서로 다른 사건으로 만들었으므로 포아송 잡음이 독립입니다(16.10절의 구간 영상). 상관된 예: 같은 사이노그램(같은 사건)을 필터나 반복 횟수만 달리해 두 번 재구성한 영상, 또는 한 영상과 그것을 평활화한 영상. 같은 계수 잡음을 공유해 $\rho>0$입니다.

관련: [[ch16:16.9|Noise2Noise]], [[ch16:16.10|리스트 모드와 구간 영상]]
` },
      { ch: 'ch17', type: 'num', lv: 2, pts: 8, q: R`A GAN that generates a one-dimensional lesion-intensity feature currently has $p_G=\N(0,\ 2^2)$, while the data follow $p_{\text{Data}}=\N(0,\ 1)$ (the generator is too spread out). For the optimal discriminator $d^\star(x)$ of this generator, find the positive value of $x$ at which $d^\star(x)=\tfrac12$. (4 decimal places)`, ans: 'sqrt(8*ln(2)/3)', ansTex: R`\sqrt{\tfrac{8\ln2}3}\approx1.3596`,
        sol: R`
**핵심.** 최적 판별기는 $d^\star=\sigma(a^\star)$, $a^\star(x)=\ln p_{\text{Data}}(x)-\ln p_G(x)$입니다. $d^\star=\frac12$은 로짓이 0, 곧 두 밀도가 같은 점입니다.

1. $\ln\N(x\mid0,s^2)=-\ln s-\frac12\ln(2\pi)-\frac{x^2}{2s^2}$이므로
$$a^\star(x)=\Big(-\frac{x^2}2\Big)-\Big(-\ln2-\frac{x^2}8\Big)=\ln2-\frac38x^2.$$
2. $a^\star=0\iff x^2=\frac{8\ln2}3=1.8484$, $x=1.3596$.

**답.** $x\approx1.3596$

**해석.** $\lvert x\rvert<1.36$에서는 $d^\star>\frac12$(가운데 $d^\star(0)=\sigma(\ln2)=\frac23$), 바깥에서는 $d^\star<\frac12$(예: $d^\star(2)=\sigma(\ln2-1.5)=0.309$)입니다. 판별기는 꼬리 쪽 표본을 가짜로 판정하고, 생성기는 그 신호로 분포를 안쪽으로 좁힙니다. 평균이 같아도 분산이 다르면 로짓이 $x$의 이차식이 되어 판별 경계가 두 개 생깁니다.

**자주 하는 실수.** 정규화 상수의 비 $\ln2$를 빠뜨려 경계가 $x=0$뿐이라고 하는 것, 분산 대신 표준편차를 넣어 $\frac{x^2}4$로 쓰는 것.

관련: [[ch17:17.1c|최적 판별기]]
` },
      { ch: 'ch17', type: 'num', lv: 1, pts: 8, q: R`Lesions in a training set fall into three size categories with $p_{\text{Data}}=(0.6,\ 0.3,\ 0.1)$, while the current generator produces them with $p_G=(0.3,\ 0.3,\ 0.4)$. Find the value of the discriminator's error function at the optimal discriminator, $E(p_G,d^\star)=-\E_{p_{\text{Data}}}[\ln d^\star]-\E_{p_G}[\ln(1-d^\star)]$, in nats. (4 decimal places)`, ans: '-(0.6*ln(2/3)+0.3*ln(0.5)+0.1*ln(0.2))-(0.3*ln(1/3)+0.3*ln(0.5)+0.4*ln(0.8))', ansTex: R`\ln4-2\,\mathrm{JS}\approx1.2390`,
        sol: R`
**핵심.** 칸마다 $d^\star=\frac{p_{\text{Data}}}{p_{\text{Data}}+p_G}$를 구해 두 기댓값에 넣고, $E(p_G,d^\star)=\ln4-2\,\mathrm{JS}(p_{\text{Data}}\Vert p_G)$로 검산합니다.

1. $d^\star=\big(\frac{0.6}{0.9},\ \frac{0.3}{0.6},\ \frac{0.1}{0.5}\big)=(0.6667,\ 0.5,\ 0.2)$.
2. 진짜 항: $-[0.6\ln\frac23+0.3\ln0.5+0.1\ln0.2]=0.2433+0.2079+0.1609=0.6122$.
3. 합성 항: $1-d^\star=(\frac13,\ 0.5,\ 0.8)$이므로 $-[0.3\ln\frac13+0.3\ln0.5+0.4\ln0.8]=0.3296+0.2079+0.0893=0.6268$.
4. $E=0.6122+0.6268=1.2390$.

**답.** $\approx1.2390$ 내트

**검산.** 중간 분포 $m=(0.45,\ 0.3,\ 0.25)$에서 $\mathrm{KL}(p_{\text{Data}}\Vert m)=0.0810$, $\mathrm{KL}(p_G\Vert m)=0.0664$, $\mathrm{JS}=0.0737$이고 $\ln4-2(0.0737)=1.3863-0.1473=1.2390$으로 같습니다. 생성기가 완벽하면 $E$는 최댓값 $\ln4=1.3863$이고, 이 생성기는 아직 $0.147$ 모자랍니다(생성기는 $E$를 키우는 쪽).

**자주 하는 실수.** 둘째 칸처럼 $d^\star=\frac12$인 곳을 기여가 없다고 빼는 것. $-\ln\frac12=0.693$은 두 항 모두에 들어갑니다.

관련: [[ch17:17.1c|최적 판별기와 젠슨–섀넌 발산]]
` },
      { ch: 'ch17', type: 'mc', lv: 2, pts: 6, q: R`Which statement about the Wasserstein GAN with gradient penalty (WGAN-GP), in the form of the original paper, is correct?`,
        choices: [R`The critic's output is passed through a logistic sigmoid and interpreted as the probability that the input is a real image`, R`If the supports of $p_{\text{Data}}$ and $p_G$ do not overlap, $W_1(p_{\text{Data}},p_G)=\ln2$ no matter how far apart they are, so the generator gets no useful gradient`, R`The penalty $\eta(\lVert\nabla_{\hat{\mathbf x}}d(\hat{\mathbf x},\boldsymbol\phi)\rVert-1)^2$ is evaluated at random points $\hat{\mathbf x}=\epsilon\mathbf x+(1-\epsilon)\mathbf g(\mathbf z,\mathbf w)$, $\epsilon\sim U(0,1)$, on the segments between real samples $\mathbf x$ and synthetic samples $\mathbf g(\mathbf z,\mathbf w)$, pushing the critic toward unit gradient norm there instead of clipping its weights`, R`A constant critic minimizes the critic loss, so the larger $\eta$ is, the better the generator becomes`], ans: 2,
        sol: R`
**핵심.** WGAN의 비평가(critic)는 확률이 아니라 실숫값 점수를 내고, $W_1$을 근사하는 데 필요한 1-립시츠 조건(기울기 크기 1 이하)을 가중치 자르기 대신 기울기 벌점으로 근사합니다. 벌점은 진짜와 합성 표본을 잇는 선분 위의 점에서 매깁니다.

1. 원 논문의 손실(비평가가 최소화): $\E_{\mathbf z\sim p(\mathbf z)}[d(\mathbf g(\mathbf z,\mathbf w),\boldsymbol\phi)]-\E_{\mathbf x\sim p_{\text{Data}}}[d(\mathbf x,\boldsymbol\phi)]+\eta\,\E_{\hat{\mathbf x}}\big[(\lVert\nabla_{\hat{\mathbf x}}d(\hat{\mathbf x},\boldsymbol\phi)\rVert-1)^2\big]$.
2. 비평가는 진짜 점수를 올리고 합성 점수를 내리되, 그 사이에서 기울기가 1에서 벗어나면 벌을 받습니다.

**답.** ③

**보기 검토.** ① 시그모이드를 씌워 확률로 읽는 것은 원래 GAN의 판별기입니다. WGAN 비평가는 로그·시그모이드 없이 점수를 그대로 씁니다. ② $\ln2$로 포화하는 것은 JS 발산입니다. $W_1$은 평행이동 거리 $\lVert\boldsymbol\theta\rVert$에 비례해, 멀리 떨어진 분포에서도 기울기를 줍니다. ③ 정답. ④ 상수 비평가는 기울기 노름이 0이라 벌점이 $\eta$이고, 진짜와 합성을 전혀 구별하지 못해 생성기에 신호도 주지 못합니다. $\eta$가 너무 크면 비평가가 구별보다 벌점 맞추기에 묶입니다.

관련: [[ch17:17.1g|와서스타인 GAN과 기울기 벌점]]
` },
      { ch: 'ch17', type: 'num', lv: 2, pts: 8, q: R`A toy critic on two image features is $d(\mathbf x)=x_1^2+0.5\,x_2$. For one real sample $\mathbf x=(1,\ 2)$, one synthetic sample $\mathbf g(\mathbf z,\mathbf w)=(0,\ 0)$ and one interpolation coefficient $\epsilon=0.25$, compute the single-sample value of the original WGAN-GP critic loss $L=d(\mathbf g(\mathbf z,\mathbf w))-d(\mathbf x)+\eta(\lVert\nabla_{\hat{\mathbf x}}d(\hat{\mathbf x})\rVert-1)^2$, where $\hat{\mathbf x}=\epsilon\mathbf x+(1-\epsilon)\mathbf g(\mathbf z,\mathbf w)$ and $\eta=10$. (4 decimal places)`, ans: '-2+10*(sqrt(0.5)-1)^2', ansTex: R`-2+10\big(\tfrac1{\sqrt2}-1\big)^2\approx-1.1421`,
        sol: R`
**핵심.** 벌점은 진짜 표본이 아니라 보간점 $\hat{\mathbf x}$에서, 모수가 아니라 **입력에 대한** 기울기로 매깁니다.

1. 점수: $d(\mathbf g(\mathbf z,\mathbf w))=0$, $d(\mathbf x)=1+1=2$.
2. 보간점: $\hat{\mathbf x}=0.25(1,2)+0.75(0,0)=(0.25,\ 0.5)$.
3. 기울기: $\nabla_{\mathbf x}d=(2x_1,\ 0.5)$이므로 $\hat{\mathbf x}$에서 $(0.5,\ 0.5)$, 노름 $\frac1{\sqrt2}=0.7071$.
4. 벌점: $10(0.7071-1)^2=10\times0.08579=0.8579$.
5. $L=0-2+0.8579=-1.1421$.

**답.** $\approx-1.1421$

**해석.** 비평가는 $L$을 줄이려고 진짜·합성 점수 차(지금 2)를 키우면서, 보간점의 기울기 노름을 1로 맞추려 합니다. 이 비평가는 $\hat{\mathbf x}$에서 너무 완만해(노름 $0.71$) 벌을 받고 있습니다. 진짜 표본 $\mathbf x$에서는 기울기가 $(2,\ 0.5)$, 노름 $2.06$으로 오히려 가팔라, 같은 꼴의 벌점을 거기서 매겼다면 $10(1.06)^2=11.3$으로 전혀 다른 값이 나옵니다. 어디서 벌점을 매기느냐가 손실을 바꿉니다.

**자주 하는 실수.** 노름 대신 제곱 노름 $\lVert\nabla d\rVert^2=0.5$를 1과 비교해 $10(0.5)^2=2.5$로 계산하는 것(교재 형태의 $\lVert\nabla d\rVert^2-1$과 섞임).

관련: [[ch17:17.1g|WGAN-GP 오차 함수]]
` },
      { ch: 'ch17', type: 'mc', lv: 2, pts: 6, q: R`An unpaired MR-to-CT translator is trained with CycleGAN: $\mathbf g_Y$ maps MR images (domain $X$) to CT images (domain $Y$), $\mathbf g_X$ maps CT to MR, and the objective is $E_{\text{GAN}}(\mathbf w_X,\boldsymbol\phi_X)+E_{\text{GAN}}(\mathbf w_Y,\boldsymbol\phi_Y)+\eta E_{\text{cyc}}$. Which statement is correct?`,
        choices: [R`If $E_{\text{cyc}}=0$ on the training set, then $\mathbf g_Y(\mathbf x)$ is guaranteed to be the true CT image of the same patient`, R`Computing $E_{\text{cyc}}$ requires paired MR and CT scans of the same patients`, R`If $\mathbf g_Y$ sent every MR image to one and the same realistic-looking CT image, the cycle-consistency term would penalize it heavily, because $\mathbf g_X$ cannot map one CT image back to many different MR images`, R`With $\eta=0$, the only optimum of the two adversarial terms is the anatomically correct mapping`], ans: 2,
        sol: R`
**핵심.** 적대적 오차는 **분포** 수준의 조건(만든 CT들이 CT 모음과 같은 분포)만 걸고, 순환 일관성은 **왕복하면 제자리**라는 조건($\mathbf g_X\circ\mathbf g_Y\approx$ 항등)을 겁니다. 어느 쪽도 이 환자의 진짜 CT와 비교하지는 않습니다.

1. 모든 MR을 같은 CT 하나로 보내면 $\mathbf g_X$는 그 CT 하나에서 서로 다른 MR들을 되살릴 수 없으므로 $E_{\text{cyc}}=\frac1{N_X}\sum_n\lVert\mathbf g_X(\mathbf g_Y(\mathbf x_n))-\mathbf x_n\rVert_1$이 커집니다. 순환 항은 입력의 정보를 버리는 사상을 막습니다.
2. 반대로 왕복이 완벽해도, 예컨대 $\mathbf g_Y$가 종양을 지우고 그 정보를 눈에 띄지 않는 무늬로 숨겼다가 $\mathbf g_X$가 되살리면 $E_{\text{cyc}}=0$이면서 CT는 틀립니다.

**답.** ③

**보기 검토.** ① 순환 일관성은 가역성을 보장할 뿐 해부학적 정확성을 보장하지 않습니다(2의 예). 임상에 쓰기 전에는 짝지은 자료로 따로 검증해야 합니다. ② $E_{\text{cyc}}$는 MR 하나를 보냈다 되돌린 것을 **그 MR 자신**과 비교하므로 짝이 필요 없습니다. 짝 없이 학습한다는 것이 CycleGAN의 요점입니다. ③ 정답. ④ $\eta=0$이면 MR 분포를 CT 분포로 옮기기만 하면 되므로, 환자끼리 뒤섞는 사상도 똑같이 최적입니다.

관련: [[ch17:17.2b|CycleGAN과 순환 일관성]]
` },
      { ch: 'ch17', type: 'open', lv: 3, pts: 12, q: R`A conditional GAN generates chest CT patches of two classes, $\mathbf c\in\{\text{normal},\ \text{nodule}\}$. Real pairs come from the data, whose label distribution is $p(\mathbf c)=(0.9,\ 0.1)$, but to show the generator more nodules, the labels of the synthetic pairs are drawn from $r(\mathbf c)=(0.5,\ 0.5)$, so that
$$E=-\sum_{\mathbf c}p(\mathbf c)\,\E_{p_{\text{Data}}(\mathbf x\mid\mathbf c)}[\ln d(\mathbf x,\mathbf c)]-\sum_{\mathbf c}r(\mathbf c)\,\E_{p_G(\mathbf x\mid\mathbf c)}[\ln(1-d(\mathbf x,\mathbf c))].$$
(1) Find the optimal discriminator $d^\star(\mathbf x,\mathbf c)$ for a fixed generator. (2) With $\pi_{\mathbf c}=p(\mathbf c)/\{p(\mathbf c)+r(\mathbf c)\}$ and $m_{\mathbf c}=\pi_{\mathbf c}\,p_{\text{Data}}(\cdot\mid\mathbf c)+(1-\pi_{\mathbf c})\,p_G(\cdot\mid\mathbf c)$, show that
$$E(p_G,d^\star)=\sum_{\mathbf c}\{p(\mathbf c)+r(\mathbf c)\}\Big[H(\pi_{\mathbf c})-\pi_{\mathbf c}\mathrm{KL}\big(p_{\text{Data}}(\cdot\mid\mathbf c)\Vert m_{\mathbf c}\big)-(1-\pi_{\mathbf c})\mathrm{KL}\big(p_G(\cdot\mid\mathbf c)\Vert m_{\mathbf c}\big)\Big],$$
where $H(\pi)=-\pi\ln\pi-(1-\pi)\ln(1-\pi)$, and conclude where the generator's optimum lies. (3) At that optimum, find $d^\star$ for each class and the value of $E$. (4) Is "$d^\star\approx\tfrac12$ everywhere" still a sign of convergence? What does this sampling scheme gain, and what does it not fix?`,
        rubric: R`
- (1) 점과 조건마다 $-A\ln d-B\ln(1-d)$를 최소화해 $d^\star=\frac{p(\mathbf c)p_{\text{Data}}}{p(\mathbf c)p_{\text{Data}}+r(\mathbf c)p_G}$ — 3점
- (2) $p\,p_{\text{Data}}+r\,p_G=(p+r)m_{\mathbf c}$로 정리해 식을 유도 — 3점
- (2) KL 항이 0 이상이고 함께 0인 것은 $p_G(\cdot\mid\mathbf c)=p_{\text{Data}}(\cdot\mid\mathbf c)$뿐이라 평형이 그대로임 — 1점
- (3) $d^\star=(0.6429,\ 0.1667)$, $E=1.1828<\ln4$ — 3점
- (4) $d^\star=\frac12$은 수렴 신호가 아님, 결절 쪽 기울기가 늘어나는 이득과 진짜 결절 자료가 적다는 한계 — 2점`,
        sol: R`
**핵심.** 진짜 쌍과 합성 쌍의 레이블 분포가 다르면 판별기는 밀도의 비뿐 아니라 **레이블 비율의 비**까지 배웁니다. 그래도 생성기의 최적점이 그대로인지는, 최적 판별기를 넣은 목적을 발산으로 다시 써서 확인합니다.

(1) $E=-\sum_{\mathbf c}\int\{p(\mathbf c)p_{\text{Data}}(\mathbf x\mid\mathbf c)\ln d+r(\mathbf c)p_G(\mathbf x\mid\mathbf c)\ln(1-d)\}\,d\mathbf x$이므로 점 $(\mathbf x,\mathbf c)$마다 $-A\ln d-B\ln(1-d)$ ($A=p(\mathbf c)p_{\text{Data}}$, $B=r(\mathbf c)p_G$)를 최소화하면 됩니다. $-\frac Ad+\frac B{1-d}=0$에서
$$d^\star(\mathbf x,\mathbf c)=\frac{p(\mathbf c)\,p_{\text{Data}}(\mathbf x\mid\mathbf c)}{p(\mathbf c)\,p_{\text{Data}}(\mathbf x\mid\mathbf c)+r(\mathbf c)\,p_G(\mathbf x\mid\mathbf c)}.$$
$r=p$이면 단원의 조건부 최적 판별기로 돌아갑니다.

(2) $p\,p_{\text{Data}}+r\,p_G=(p+r)\,m_{\mathbf c}$이므로 $d^\star=\pi_{\mathbf c}p_{\text{Data}}/m_{\mathbf c}$, $1-d^\star=(1-\pi_{\mathbf c})p_G/m_{\mathbf c}$입니다. 넣으면
$$-p\!\int\!p_{\text{Data}}\ln\frac{\pi_{\mathbf c}p_{\text{Data}}}{m_{\mathbf c}}=-p\ln\pi_{\mathbf c}-p\,\mathrm{KL}(p_{\text{Data}}\Vert m_{\mathbf c}),\qquad -r\!\int\!p_G\ln\frac{(1-\pi_{\mathbf c})p_G}{m_{\mathbf c}}=-r\ln(1-\pi_{\mathbf c})-r\,\mathrm{KL}(p_G\Vert m_{\mathbf c})$$
이고, $p=(p+r)\pi_{\mathbf c}$, $r=(p+r)(1-\pi_{\mathbf c})$로 묶으면 주어진 식입니다. 첫 항 $H(\pi_{\mathbf c})$는 생성기와 무관하고, 두 KL은 0 이상이며 함께 0인 것은 $p_{\text{Data}}(\cdot\mid\mathbf c)=m_{\mathbf c}=p_G(\cdot\mid\mathbf c)$일 때뿐입니다. 생성기는 $E$를 최대화하므로 최적점은 여전히 **모든 $\mathbf c$에서 $p_G(\mathbf x\mid\mathbf c)=p_{\text{Data}}(\mathbf x\mid\mathbf c)$**입니다. $r=p$이면 $\pi_{\mathbf c}=\frac12$이고 식이 $\ln4-2\,\mathrm{JS}$로 돌아옵니다.

(3) 평형에서는 $p_G=p_{\text{Data}}$라 $m_{\mathbf c}=p_{\text{Data}}$, $d^\star=\pi_{\mathbf c}$입니다.
- 정상: $\pi=\frac{0.9}{1.4}=0.6429$. 결절: $\pi=\frac{0.1}{0.6}=0.1667$.
- $H(0.6429)=0.6518$, $H(0.1667)=0.4506$이므로 $E=1.4(0.6518)+0.6(0.4506)=0.9125+0.2703=1.1828$. 레이블 분포가 같을 때의 $\ln4=1.3863$보다 작습니다($\sum_{\mathbf c}(p+r)=2$이고 $H\le\ln2$).

(4) 평형에서도 $d^\star$가 클래스마다 $0.64$, $0.17$이므로 “판별기 출력이 $\frac12$ 근처”는 더 이상 수렴의 신호가 아닙니다. 판별기는 영상을 보지 않고 레이블만으로도 “결절이면 합성일 가능성이 크다”를 압니다. 이득은 합성 결절이 정상만큼 많이 나와 생성기가 결절 클래스에서 기울기를 자주 받는다는 것입니다. 그러나 진짜 결절은 여전히 전체의 10%뿐이라, 판별기가 결절의 진짜 분포를 배울 자료가 적고 과적합하기 쉽다는 문제는 그대로입니다. 진짜 쪽 결절을 과표본 추출하거나 증강해야 합니다.

관련: [[ch17:17.1d|조건부 GAN]], [[ch17:17.1c|최적 판별기와 젠슨–섀넌 발산]], [[ch16:16.3|클래스 불균형과 가중 손실]]
` },
    ],
  },
  {
    id: 'x12', group: '기말고사 범위', roman: 'XII', kind: '교재 18–20장 범위', title: '정규화 흐름, VAE, 확산 모델', scopeText: '18–20단원',
    desc: '18–20단원(교재 18–20장)을 다룹니다. 결합층 두 개의 역변환과 로그 밀도, 비선형 신경 ODE의 순간 변수변환, 가우시안 자료에서 흐름 정합의 최적 속도장, PCA로 보는 선형 오토인코더, VAE 손실의 한 표본 계산과 디코더 분산의 역할, 선형 가우시안 모델의 ELBO 최적화, 세 단계 스케줄의 조건부 역방향 평균, 분류기 없는 유도의 한 단계, DDPM 학습 단계, 가우시안 자료에서의 최적 잡음 예측과 점수까지 계산과 유도로 묻습니다.',
    minutes: 100, plot: 'm20plot',
    problems: [
      { ch: 'ch18', type: 'mc', lv: 1, pts: 6, q: R`Which of the following maps from $\mathbf z\in\mathbb R^2$ to $\mathbf x\in\mathbb R^2$ can be used as one layer of a normalizing flow that is trained by maximum likelihood with the change-of-variables formula? ($s$, $b$, $\mathbf b$: arbitrary neural networks)`,
        choices: [R`$\mathbf x=\ReLU(\mathbf z)$, applied componentwise`, R`$\mathbf x=\begin{pmatrix}1&2\\2&4\end{pmatrix}\mathbf z$`, R`$\mathbf x=\mathbf z+\mathbf b(\mathbf z)$, a residual block with an unconstrained network $\mathbf b$`, R`$x_1=z_1$, $x_2=z_2\exp(s(z_1))+b(z_1)$`], ans: 3,
        sol: R`
**핵심.** 흐름의 층은 (가) 가역이고 (나) 역변환과 야코비안 행렬식을 효율적으로 계산할 수 있어야 합니다. 그래야 $p_{\mathbf x}(\mathbf x\mid\mathbf w)=p_{\mathbf z}(\mathbf g(\mathbf x,\mathbf w))\lvert\det\mathbf J(\mathbf x)\rvert$를 쓸 수 있습니다.

1. ④는 RealNVP 결합층입니다. $z_1=x_1$을 먼저 되찾고 같은 $s,b$를 $z_1$에서 다시 계산해 $z_2=(x_2-b(z_1))e^{-s(z_1)}$. 야코비안은 삼각이고 $\ln\lvert\det\mathbf J\rvert=-s(z_1)$입니다. $s,b$는 가역일 필요가 없습니다.

**답.** ④

**보기 검토.** ① 음수 성분이 모두 0으로 뭉개져 가역이 아니고, 그 부분에서 야코비안 행렬식이 0이라 밀도가 정의되지 않습니다. ② $\det=4-4=0$인 특이 행렬이라 평면 전체를 직선 하나로 보냅니다. 선형 흐름도 $\det\mathbf A\ne0$이어야 합니다. ③ 제약 없는 $\mathbf b$로는 가역성이 보장되지 않고(예: $\mathbf b(\mathbf z)=-\mathbf z$이면 모든 점이 원점으로), 가역이더라도 일반적인 $D\times D$ 행렬식에 $O(D^3)$이 듭니다. 잔차 블록을 연속 시간으로 바꾼 신경 ODE가 이 문제를 푸는 한 가지 길입니다.

관련: [[ch18:18.0|정규화 흐름의 두 조건]], [[ch18:18.1|RealNVP 결합층]]
` },
      { ch: 'ch18', type: 'num', lv: 2, pts: 8, q: R`A two-layer coupling flow with base density $\N(\mathbf z\mid\mathbf 0,\mathbf I)$ generates $\mathbf x\in\mathbb R^2$ as follows. Layer 1: $u_1=z_1$, $u_2=z_2\exp(z_1/2)+z_1$. Layer 2 (roles swapped): $x_2=u_2$, $x_1=u_1\exp(-u_2/4)+1$. Find $\ln p_{\mathbf x}(\mathbf x)$ at $\mathbf x=(2,\ 2)$. (4 decimal places)`, ans: '-ln(2*pi)-0.5*(exp(1)+((2-exp(0.5))*exp(-exp(0.5)/2))^2)+0.5-exp(0.5)/2', ansTex: R`\approx-3.5332`,
        sol: R`
**핵심.** 역변환은 층을 거꾸로(2층 → 1층) 풀고, 로그 행렬식은 층마다 $-s$를 더합니다.
$$\ln p_{\mathbf x}(\mathbf x)=\ln\N(\mathbf z\mid\mathbf 0,\mathbf I)+\ln\lvert\det\mathbf J^{(2)}\rvert+\ln\lvert\det\mathbf J^{(1)}\rvert$$

1. 2층의 역변환: $u_2=x_2=2$, $s^{(2)}=-u_2/4=-0.5$이므로 $u_1=(x_1-1)e^{0.5}=1.6487$. 이 층의 $\ln\lvert\det\rvert=-s^{(2)}=+0.5$.
2. 1층의 역변환: $z_1=u_1=1.6487$, $s^{(1)}=z_1/2=0.8244$이므로 $z_2=(u_2-z_1)e^{-0.8244}=0.3513\times0.4385=0.1540$. 이 층의 $\ln\lvert\det\rvert=-0.8244$.
3. 기저: $z_1^2=e=2.7183$, $z_2^2=0.0237$이므로 $\ln\N=-\ln(2\pi)-\frac12(2.7420)=-1.8379-1.3710=-3.2089$.
4. 합: $-3.2089+0.5-0.8244=-3.5332$.

**답.** $\approx-3.5332$

**검산.** $\mathbf z=(1.6487,\ 0.1540)$을 정방향으로 넣으면 $u_2=0.1540e^{0.8244}+1.6487=2$, $x_1=1.6487e^{-0.5}+1=2$로 $\mathbf x$가 돌아옵니다. 역변환 전체의 야코비안을 수치로 구하면 $\begin{pmatrix}1.6487&0.4122\\-0.8500&0.2260\end{pmatrix}$, $\ln\lvert\det\rvert=-0.3244$로 두 층의 합 $0.5-0.8244$와 같습니다. 이 야코비안은 삼각이 아니지만(두 층의 삼각 방향이 서로 반대), 층마다 삼각이라 행렬식을 곱으로 쉽게 얻습니다.

**자주 하는 실수.** 생성 방향의 $+s$를 더하는 것($\ln p$는 역변환 $\mathbf g$의 야코비안으로 계산하므로 $-s$), 2층의 $s$를 $x_1$로 계산하는 것(2층에서 그대로 복사되는 쪽은 $u_2=x_2$).

관련: [[ch18:18.1b|RealNVP의 야코비안]], [[ch18:18.1c|겹층 구조]], [[ch18:18.0b|합성 흐름의 야코비안]]
` },
      { ch: 'ch18', type: 'num', lv: 3, pts: 8, q: R`A one-dimensional neural-ODE flow transports $z(0)\sim\N(0,1)$ by $\dfrac{dz}{dt}=-z^3$ from $t=0$ to $T=1.5$. For the trajectory that starts at $z(0)=1$, find $\ln p(z(T))$. (4 decimal places)`, ans: '-0.5*ln(2*pi)-0.5+1.5*ln(4)', ansTex: R`-\tfrac12\ln2\pi-\tfrac12+\ln8\approx0.6605`,
        sol: R`
**핵심.** 순간 변수변환 공식 $\frac{d\ln p(z(t))}{dt}=-\frac{\partial f}{\partial z}$를 궤적을 따라 적분합니다. 1차원에서는 대각합이 도함수 하나입니다.

1. 궤적: $\frac{dz}{z^3}=-dt$를 적분하면 $\frac1{2z^2}=\frac1{2z_0^2}+t$, 곧 $z(t)=\frac{z_0}{\sqrt{1+2tz_0^2}}$. $z_0=1$이면 $z(t)=(1+2t)^{-1/2}$이고 $z(1.5)=0.5$.
2. 밀도의 변화율: $f=-z^3$, $\partial f/\partial z=-3z^2$이므로 $\frac{d\ln p}{dt}=3z(t)^2=\frac3{1+2t}$.
3. 적분: $\int_0^{1.5}\frac3{1+2t}\,dt=\frac32\ln(1+2t)\Big|_0^{1.5}=\frac32\ln4=\ln8=2.0794$.
4. $\ln p(z(0))=-\frac12\ln(2\pi)-\frac12=-1.4189$이므로 $\ln p(z(T))=-1.4189+2.0794=0.6605$.

**답.** $\approx0.6605$

**검산.** 정방향 사상 $z_T=z_0/\sqrt{1+2Tz_0^2}$을 직접 미분하면 $\frac{dz_T}{dz_0}=(1+2Tz_0^2)^{-3/2}=4^{-3/2}=\frac18$이므로, 1차원 변수변환 공식으로 $p(z_T)=p(z_0)/\frac18=8\,p(z_0)$, 곧 $\ln p$가 $\ln8$ 늘어 같습니다. 이 흐름은 모든 점을 원점 쪽으로 모으므로(발산 $-3z^2<0$) 밀도가 커지고, 원점에서 먼 점일수록 더 세게 압축됩니다.

**자주 하는 실수.** 부호를 거꾸로 해 $\ln p$를 $\ln8$ 줄이는 것. 속도장이 공간을 좁히면($\operatorname{Tr}<0$) 확률이 좁은 곳에 몰려 밀도가 커집니다.

관련: [[ch18:18.3c|순간 변수변환 공식]], [[ch18:18.3|신경 ODE]]
` },
      { ch: 'ch18', type: 'open', lv: 3, pts: 12, q: R`Flow matching in one dimension: the base sample $z\sim\N(0,1)$ and the data sample $x\sim\N(m,s^2)$ are drawn independently, $x_t=(1-t)z+tx$, and the network is regressed on the target velocity $x-z$. (1) Show that the optimal velocity field is $f^\star(y,t)=\E[x-z\mid x_t=y]=m+\dfrac{ts^2-(1-t)}{v(t)}(y-tm)$ with $v(t)=(1-t)^2+t^2s^2$. (2) Show that $y(t)=tm+\sqrt{v(t)}\,z_0$ solves $dy/dt=f^\star(y,t)$ with $y(0)=z_0$, and conclude that the learned ODE maps $\N(0,1)$ exactly onto the data distribution. (3) For $m=1$, $s=0.5$, compute $f^\star(1,\ 0.5)$, and use the instantaneous change-of-variables formula to find $\ln p(y(1))-\ln p(y(0))$ along a trajectory; check it directly. (4) The straight paths of individual pairs $(z,x)$ cross one another. Explain why the trajectories of the learned ODE do not cross.`,
        rubric: R`
- (1) $x-z$와 $x_t$의 결합 가우시안, 공분산 $ts^2-(1-t)$와 분산 $v(t)$로 조건부 기댓값 — 4점
- (2) $\dot y=m+\frac{v'}{2\sqrt v}z_0$와 $\frac{v'}{2v}=\frac{ts^2-(1-t)}{v}$로 확인, $y(1)=m+sz_0\sim\N(m,s^2)$ — 3점
- (3) $f^\star(1,0.5)=0.4$, 로그 밀도 변화 $-\ln s=\ln2$와 직접 확인 — 3점
- (4) 속도장이 점과 시각만의 함수라 해가 유일함 — 2점`,
        sol: R`
**핵심.** 흐름 정합의 손실은 제곱오차 회귀라 최적해는 조건부 기댓값 $\E[x-z\mid x_t]$이고, 가우시안끼리는 이것이 일차식으로 닫힌 꼴이 됩니다. 그러면 ODE도 손으로 풀립니다.

(1) $u=x-z$와 $x_t=(1-t)z+tx$는 독립인 가우시안 $z,x$의 일차결합이라 결합 가우시안입니다.
- 평균: $\E[u]=m$, $\E[x_t]=tm$.
- $\Var(x_t)=(1-t)^2+t^2s^2=v(t)$, $\Cov(u,x_t)=\Cov(x,tx)+\Cov(-z,(1-t)z)=ts^2-(1-t)$.

결합 가우시안의 조건부 평균 $\E[u\mid x_t=y]=\E[u]+\frac{\Cov(u,x_t)}{\Var(x_t)}(y-\E[x_t])$에 넣으면 주어진 식입니다. 확인: $t=0$이면 $f^\star=m-y$ ($=\E[x]-z$), $t=1$이면 $f^\star=y$ ($=x-\E[z]$).

(2) $v'(t)=-2(1-t)+2ts^2$이므로 $\frac{v'}{2v}=\frac{ts^2-(1-t)}{v}$. $y(t)=tm+\sqrt v\,z_0$를 미분하면
$$\dot y=m+\frac{v'}{2\sqrt v}z_0=m+\frac{v'}{2v}(y-tm)=f^\star(y,t).$$
$v(0)=1$이라 $y(0)=z_0$이고, $v(1)=s^2$이라 $y(1)=m+sz_0$입니다. $z_0\sim\N(0,1)$이면 $y(1)\sim\N(m,s^2)$으로 자료 분포와 정확히 같습니다.

(3) $v(0.5)=0.25+0.0625=0.3125$, 계수 $\frac{0.125-0.5}{0.3125}=-1.2$이므로 $f^\star(1,0.5)=1-1.2(1-0.5)=0.4$.
순간 변수변환: $\frac{d\ln p}{dt}=-\frac{\partial f^\star}{\partial y}=-\frac{v'}{2v}$를 적분하면 $-\frac12\ln\frac{v(1)}{v(0)}=-\ln s=\ln2=0.6931$로, 출발점과 무관합니다. 직접: $y(1)=m+sz_0$이므로 $p(y(1))=\N(z_0\mid0,1)/s$, 곧 $\ln p$가 $-\ln s$만큼 늘어 같습니다. 폭이 절반인 분포로 모이니 밀도가 두 배가 됩니다.

(4) 짝마다의 직선은 서로 교차하지만, 학습된 속도장 $f^\star(y,t)$는 점 $y$와 시각 $t$만의 함수라 한 점에서 갈 방향이 하나뿐입니다. 매끄러운 속도장의 ODE는 해가 유일하므로 같은 $(y,t)$를 지나는 두 궤적은 같은 궤적이고, 서로 다른 궤적은 만나지 않습니다. 직선들이 교차하는 점에서는 여러 짝의 속도가 평균되어 하나로 정해집니다. 이 예에서도 궤적 $y=tm+\sqrt v\,z_0$가 $z_0$의 순서를 그대로 지킵니다.

관련: [[ch18:18.3c|흐름 정합과 순간 변수변환 공식]]
` },
      { ch: 'ch19', type: 'mc', lv: 2, pts: 6, q: R`A linear autoencoder with $M=1$ hidden unit is trained on centered three-dimensional data with covariance $\mathbf S=\begin{pmatrix}3&1&0\\1&3&0\\0&0&1\end{pmatrix}$. Which statement is correct? ("Error per point" means $\frac1N\cdot\frac12\sum_n\lVert\mathbf y_n-\mathbf x_n\rVert^2$ at the minimum.)`,
        choices: [R`The minimum error per point is $\frac12\cdot1=0.5$, because only the smallest eigenvalue is discarded`, R`The minimum error per point is $\frac12(2+1)=1.5$, and the optimal reconstruction is the orthogonal projection onto the line spanned by $(1,1,0)/\sqrt2$`, R`At the minimum, the encoder weight vector must be exactly $(1,1,0)/\sqrt2$`, R`With $M=2$ hidden units, the minimum error per point becomes $\frac12\cdot2=1$`], ans: 1,
        sol: R`
**핵심.** 선형 오토인코더의 최적 재구성은 주부분공간 위로의 직교 사영이고 $E_{\min}=\frac N2\sum_{i>M}\lambda_i$입니다. 고윳값만 구하면 됩니다.

1. 왼쪽 위 $2\times2$ 블록 $\begin{pmatrix}3&1\\1&3\end{pmatrix}$의 고윳값은 $4$ (방향 $(1,1)/\sqrt2$)와 $2$ (방향 $(1,-1)/\sqrt2$), 셋째 축은 $1$. 곧 $\lambda=(4,\ 2,\ 1)$.
2. $M=1$이면 $\lambda_1=4$만 남기고 $2+1$을 버리므로 점당 $\frac12(3)=1.5$. 재구성은 $\mathbf u_1\mathbf u_1^T\mathbf x$, $\mathbf u_1=(1,1,0)/\sqrt2$.

**답.** ②

**보기 검토.** ① 버리는 것은 가장 작은 하나가 아니라 남기는 $M$개를 뺀 나머지 전부입니다. ② 정답. ③ $\mathbf W^{(1)}\to c\,\mathbf W^{(1)}$, $\mathbf W^{(2)}\to\mathbf W^{(2)}/c$ ($c\ne0$)로 바꿔도 출력이 같으므로, 인코더 가중치는 $\mathbf u_1$ 방향이기만 하면 크기와 부호가 정해지지 않습니다. ④ $M=2$이면 $\lambda_3=1$만 버려 $\frac12(1)=0.5$입니다.

관련: [[ch19:19.1|선형 오토인코더와 PCA]]
` },
      { ch: 'ch19', type: 'num', lv: 2, pts: 8, q: R`A VAE with a two-dimensional latent space and Gaussian decoder $p(\mathbf x\mid\mathbf z,\mathbf w)=\N(\mathbf x\mid\mathbf y(\mathbf z,\mathbf w),s^2\mathbf I)$, $s^2=0.5$, receives $\mathbf x=(1,\ 0.5)$. The encoder outputs $\boldsymbol\mu=(0.5,\ 0)$ and $\ln\boldsymbol\sigma^2=(0,\ \ln0.25)$, the reparameterization uses the noise sample $\boldsymbol\epsilon=(0.2,\ -0.4)$, and the decoder is $\mathbf y(\mathbf z)=(z_1+z_2,\ z_1-z_2)$. Find the single-sample estimate of the loss $-\mathcal L(\mathbf w,\boldsymbol\phi)$ (the negative ELBO, including the constant of the Gaussian log density). (4 decimal places)`, ans: '0.41+0.5*(0.25+0.25-ln(0.25)-1)+ln(pi)', ansTex: R`0.41+0.4431+\ln\pi\approx1.9979`,
        sol: R`
**핵심.** 자료점 하나의 손실은 재구성 항(디코더의 음의 로그가능도를 재매개변수화 표본 하나로 추정)과 KL 항(닫힌 꼴)의 합입니다.
$$-\mathcal L\approx\frac1{2s^2}\lVert\mathbf x-\mathbf y(\mathbf z)\rVert^2+\frac D2\ln(2\pi s^2)+\frac12\sum_j(\mu_j^2+\sigma_j^2-\ln\sigma_j^2-1),\qquad\mathbf z=\boldsymbol\sigma\odot\boldsymbol\epsilon+\boldsymbol\mu$$

1. $\boldsymbol\sigma^2=(1,\ 0.25)$, $\boldsymbol\sigma=(1,\ 0.5)$이므로 $\mathbf z=(1\times0.2+0.5,\ 0.5\times(-0.4)+0)=(0.7,\ -0.2)$.
2. 디코더: $\mathbf y=(0.5,\ 0.9)$, $\mathbf x-\mathbf y=(0.5,\ -0.4)$, 제곱 노름 $0.41$. 재구성 항 $\frac{0.41}{2(0.5)}=0.41$.
3. 상수: $\frac22\ln(2\pi\cdot0.5)=\ln\pi=1.1447$.
4. KL: 첫 성분 $\frac12(0.25+1-0-1)=0.125$, 둘째 성분 $\frac12(0+0.25-\ln0.25-1)=\frac12(0.6363)=0.3181$, 합 $0.4431$.
5. $-\mathcal L\approx0.41+1.1447+0.4431=1.9979$.

**답.** $\approx1.9979$ 내트

**자주 하는 실수.** 인코더 출력 $\ln\sigma^2$를 그대로 표준편차로 읽는 것, $\mathbf z=\boldsymbol\sigma^2\odot\boldsymbol\epsilon+\boldsymbol\mu$처럼 분산을 곱하는 것(그러면 $z_2=-0.1$).

**검산.** 이 값은 $\boldsymbol\epsilon$ 하나에 대한 추정이라 표본마다 다르고, 평균하면 참 $-\mathcal L$이 됩니다. KL 항은 표본과 무관한 정확한 값이라 따로 뽑지 않습니다.

관련: [[ch19:19.2e|VAE의 학습과 가우시안 KL]], [[ch19:19.2d|재매개변수화 기법]]
` },
      { ch: 'ch19', type: 'mc', lv: 2, pts: 6, q: R`For a VAE with Gaussian decoder $\N(\mathbf x\mid\mathbf y(\mathbf z,\mathbf w),s^2\mathbf I)$ and a fixed $s^2$, the loss for one image is $\frac1{2s^2}\E_q\lVert\mathbf x-\mathbf y(\mathbf z,\mathbf w)\rVert^2+D_{\mathrm{KL}}\big(q(\mathbf z\mid\mathbf x,\boldsymbol\phi)\Vert p(\mathbf z)\big)+\text{const}$. Which statement is correct?`,
        choices: [R`$s^2$ only adds a constant to the loss, so its value does not affect training`, R`Increasing $s^2$ makes the KL term relatively less important, so the latent codes move farther away from $\N(\mathbf 0,\mathbf I)$`, R`Multiplying the loss by $2s^2$ gives $\E_q\lVert\mathbf x-\mathbf y\rVert^2+2s^2\,D_{\mathrm{KL}}$, so a smaller $s^2$ weakens the pull toward the prior: reconstructions become sharper, but the codes drift away from $\N(\mathbf 0,\mathbf I)$ and images decoded from prior samples can be poor`, R`As $s^2\to0$, the VAE becomes exactly PCA`], ans: 2,
        sol: R`
**핵심.** 양수를 곱해도 최소점은 그대로이므로, 손실에 $2s^2$를 곱해 두 항의 상대적 무게를 봅니다. 고정된 $s^2$는 재구성과 KL 사이의 저울입니다.

1. $2s^2\times$손실 $=\E_q\lVert\mathbf x-\mathbf y\rVert^2+2s^2\,D_{\mathrm{KL}}+\text{const}$.
2. $s^2$가 작으면 KL의 무게가 작아, 인코더가 코드를 사전분포에서 멀리 두고 분산을 작게 써서 재구성을 정확히 합니다(결정론적 오토인코더 쪽). 그 대가로 $\N(\mathbf 0,\mathbf I)$에서 뽑은 $\mathbf z$가 학습된 코드가 없는 곳에 떨어지기 쉬워 생성 품질이 나빠집니다.
3. $s^2$가 크면 반대로 KL이 강해져 코드가 사전분포에 붙고 재구성은 흐려집니다.

**답.** ③

**보기 검토.** ① 상수는 $\frac D2\ln(2\pi s^2)$ 쪽이고, $\frac1{2s^2}$은 재구성 항의 배율이라 학습에 영향을 줍니다. ② 방향이 반대입니다. $s^2$가 크면 KL의 상대적 무게가 커져 코드가 사전분포에 더 붙습니다. ③ 정답. ④ $s^2\to0$이면 KL이 무시되어 재구성만 남는 결정론적 오토인코더에 가까워질 뿐이고, PCA와 같아지려면 인코더와 디코더가 선형이어야 합니다.

관련: [[ch19:19.2b|ELBO = 재구성 − KL]], [[ch19:19.2|결정론적 오토인코더의 한계]]
` },
      { ch: 'ch19', type: 'open', lv: 3, pts: 12, q: R`Consider the latent-variable model $p(z)=\N(z\mid0,1)$, $p(x\mid z,w)=\N(x\mid wz,\ s^2)$ and the variational distribution $q(z\mid x,\boldsymbol\phi)=\N(z\mid\mu,\sigma^2)$ with $\boldsymbol\phi=(\mu,\sigma^2)$. (1) Show that the ELBO is $\mathcal L(w,\boldsymbol\phi)=-\frac12\ln(2\pi s^2)-\dfrac{(x-w\mu)^2+w^2\sigma^2}{2s^2}-\frac12(\mu^2+\sigma^2-\ln\sigma^2-1)$. (2) Maximize over $\mu$ and $\sigma^2$; show that the maximizer is the exact posterior $p(z\mid x,w)$ and that the maximum equals $\ln p(x\mid w)=\ln\N(x\mid0,\ w^2+s^2)$. (3) For $w=2$, $s^2=1$, $x=1$, give $\mu^\star$, $\sigma^{2\star}$, $\ln p(x\mid w)$, and $\mathcal L$ at $q=\N(z\mid0.5,\ 0.25)$, and interpret the difference. (4) With a single reparameterized sample $z=\sigma\epsilon+\mu$, $\epsilon=0.2$, at $\mu=0.5$, $\sigma=0.5$, compute the stochastic estimate of $\partial\mathcal L/\partial\mu$ and compare it with the exact value.`,
        rubric: R`
- (1) 재구성 항 $\E_q[(x-wz)^2]=(x-w\mu)^2+w^2\sigma^2$와 가우시안 KL로 식 — 3점
- (2) $\mu^\star=\frac{wx}{w^2+s^2}$, $\sigma^{2\star}=\frac{s^2}{w^2+s^2}$가 참 사후분포와 같고 최댓값이 $\ln p(x\mid w)$ — 4점
- (3) $0.4$, $0.2$, $-1.8237$, $-1.8621$, 차 $0.0384=D_{\mathrm{KL}}(q\Vert p(z\mid x,w))$ — 3점
- (4) 표본 추정 $-0.9$, 정확한 값 $-0.5$, 불편성 — 2점`,
        sol: R`
**핵심.** 선형 가우시안 모델은 사후분포와 증거를 정확히 구할 수 있어, ELBO를 최대화하면 정말로 사후분포에 닿고 틈(KL)이 0이 되는 것을 확인할 수 있는 시험대입니다.

(1) 재구성 항: $\ln p(x\mid z,w)=-\frac12\ln(2\pi s^2)-\frac{(x-wz)^2}{2s^2}$이고 $z=\sigma\epsilon+\mu$에서 $\E_q[(x-wz)^2]=(x-w\mu)^2+w^2\sigma^2$입니다(교차항은 $\E[\epsilon]=0$으로 사라짐). KL 항은 가우시안 KL $\frac12(\mu^2+\sigma^2-\ln\sigma^2-1)$. ELBO $=$ 재구성 $-$ KL이므로 주어진 식입니다.

(2) $\frac{\partial\mathcal L}{\partial\mu}=\frac{w(x-w\mu)}{s^2}-\mu=0\Rightarrow\mu^\star=\frac{wx}{w^2+s^2}$, $\frac{\partial\mathcal L}{\partial\sigma^2}=-\frac{w^2}{2s^2}-\frac12+\frac1{2\sigma^2}=0\Rightarrow\sigma^{2\star}=\frac{s^2}{w^2+s^2}$. $\mathcal L$은 $\mu$에 대해 오목한 이차식이고 $\sigma^2$에 대해 $-a\sigma^2+\frac12\ln\sigma^2$ 꼴로 오목하므로 최대입니다.
참 사후분포: $\ln p(z\mid x,w)=-\frac{(x-wz)^2}{2s^2}-\frac{z^2}2+\text{const}$에서 $z^2$의 계수로 정밀도 $\frac{w^2}{s^2}+1$, $z$의 계수로 평균 $\frac{wx/s^2}{w^2/s^2+1}=\frac{wx}{w^2+s^2}$를 얻어 같습니다. 따라서 $D_{\mathrm{KL}}(q^\star\Vert p(z\mid x,w))=0$이고, 분해 $\ln p(x\mid w)=\mathcal L+D_{\mathrm{KL}}$에서 최댓값은 $\ln p(x\mid w)$입니다. 증거는 $x=wz+\text{잡음}$이므로 $\N(x\mid0,\ w^2+s^2)$입니다.

(3) $\mu^\star=\frac25=0.4$, $\sigma^{2\star}=\frac15=0.2$, $\ln p(x\mid w)=-\frac12\ln(10\pi)-\frac1{10}=-1.7237-0.1=-1.8237$.
$q=\N(z\mid0.5,\ 0.25)$: 재구성 $-0.9189-\frac{0+4(0.25)}2=-1.4189$, KL $\frac12(0.25+0.25+1.3863-1)=0.4431$, $\mathcal L=-1.8621$.
차 $-1.8237-(-1.8621)=0.0384$는 $D_{\mathrm{KL}}(q\Vert p(z\mid x,w))=\frac12\ln\frac{0.2}{0.25}+\frac{0.25+(0.5-0.4)^2}{2(0.2)}-\frac12=-0.1116+0.65-0.5=0.0384$와 같습니다. 근사 사후분포가 조금 넓고(0.25 대 0.2) 조금 치우친(0.5 대 0.4) 만큼 하한이 느슨합니다.

(4) $z=0.5(0.2)+0.5=0.6$. 재구성 항의 표본 기울기 $\frac{\partial}{\partial\mu}\Big[-\frac{(x-wz)^2}{2s^2}\Big]=\frac{w(x-wz)}{s^2}=2(1-1.2)=-0.4$, KL 항의 기울기 $-\mu=-0.5$, 합 $-0.9$. 정확한 값은 $\frac{w(x-w\mu)}{s^2}-\mu=0-0.5=-0.5$입니다. 표본 하나의 추정은 빗나가지만 $\E_\epsilon\Big[\frac{w(x-w\mu-w\sigma\epsilon)}{s^2}\Big]=\frac{w(x-w\mu)}{s^2}$이므로 평균하면 정확한 값과 같습니다(불편 추정). 어느 쪽이든 음수라 $\mu$를 $\mu^\star=0.4$ 쪽으로 줄이라는 방향은 맞습니다.

관련: [[ch19:19.2b|ELBO 분해]], [[ch19:19.2e|가우시안 KL]], [[ch19:19.2d|재매개변수화 기법]]
` },
      { ch: 'ch20', type: 'num', lv: 2, pts: 8, q: R`A diffusion model uses the three-step schedule $\beta_1=0.1$, $\beta_2=0.2$, $\beta_3=0.3$. For a pixel with clean value $x=1$ and noisy value $z_3=0.5$, find the mean $m_3(x,z_3)$ of $q(z_2\mid z_3,x)$. (4 decimal places)`, ans: '((1-0.72)*sqrt(0.7)*0.5+sqrt(0.72)*0.3*1)/(1-0.504)', ansTex: R`\approx0.7494`,
        sol: R`
**핵심.** 교재의 $\alpha_t$는 누적곱 $\prod_{\tau\le t}(1-\beta_\tau)$입니다. 조건부 역방향 분포의 평균은
$$m_t=\frac{(1-\alpha_{t-1})\sqrt{1-\beta_t}\,z_t+\sqrt{\alpha_{t-1}}\,\beta_t\,x}{1-\alpha_t}.$$

1. 누적곱: $\alpha_1=0.9$, $\alpha_2=0.9\times0.8=0.72$, $\alpha_3=0.72\times0.7=0.504$.
2. $z_3$의 계수: $\frac{(1-0.72)\sqrt{0.7}}{0.496}=\frac{0.28\times0.8367}{0.496}=0.4723$.
3. $x$의 계수: $\frac{\sqrt{0.72}\times0.3}{0.496}=\frac{0.8485\times0.3}{0.496}=0.5132$.
4. $m_3=0.4723(0.5)+0.5132(1)=0.2362+0.5132=0.7494$.

**답.** $\approx0.7494$

**검산.** 잡음 꼴로도 구할 수 있습니다. 커널의 잡음은 $\epsilon_3=\frac{z_3-\sqrt{\alpha_3}\,x}{\sqrt{1-\alpha_3}}=\frac{0.5-0.7099}{0.7043}=-0.2981$이고 $m_3=\frac1{\sqrt{1-\beta_3}}\Big(z_3-\frac{\beta_3}{\sqrt{1-\alpha_3}}\epsilon_3\Big)=\frac{0.5+0.1270}{0.8367}=0.7494$로 같습니다. 분산은 $\sigma_3^2=\frac{0.3\times0.28}{0.496}=0.1694$입니다.

**자주 하는 실수.** $\alpha_t$를 그 단계의 $1-\beta_t$로 읽어 $\alpha_2=0.8$, $\alpha_3=0.7$을 쓰는 것. Ho 등(2020)의 $\bar\alpha_t$가 이 교재의 $\alpha_t$입니다.

관련: [[ch20:20.1c|조건부 역방향 분포]], [[ch20:20.1b|확산 커널]]
` },
      { ch: 'ch20', type: 'num', lv: 2, pts: 8, q: R`In classifier-free guidance with scale $\lambda=3$, at a step with $\beta_t=0.01$ and $\alpha_t=0.3$ (Bishop's cumulative product), the current latent is $z_t=0.5$, the conditional noise prediction is $g(z_t,\mathbf w,t,\mathbf c)=0.6$ and the unconditional one is $g(z_t,\mathbf w,t,\varnothing)=0.2$. With the newly drawn noise $\epsilon=-1$, find $z_{t-1}$ from one DDPM sampling step that uses the guided noise prediction. (4 decimal places)`, ans: '(0.5-0.01/sqrt(0.7)*1.4)/sqrt(0.99)-0.1', ansTex: R`\approx0.3857`,
        sol: R`
**핵심.** 분류기 없는 유도는 두 잡음 예측을 $\tilde g=\lambda\,g(\cdot,\mathbf c)+(1-\lambda)\,g(\cdot,\varnothing)$로 섞어, 그 $\tilde g$를 DDPM 한 단계의 $\mathbf g$ 자리에 넣습니다.

1. 섞기: $\tilde g=3(0.6)+(1-3)(0.2)=1.8-0.4=1.4$. 조건이 만드는 차이 $0.6-0.2=0.4$를 과장해 조건부 예측에 두 번 더 더한 값($0.6+2\times0.4$)입니다.
2. 평균: $\mu=\frac1{\sqrt{0.99}}\Big(0.5-\frac{0.01}{\sqrt{0.7}}\times1.4\Big)=\frac{0.5-0.01673}{0.99499}=0.4857$.
3. 새 잡음: $z_{t-1}=0.4857+\sqrt{0.01}\times(-1)=0.4857-0.1=0.3857$.

**답.** $\approx0.3857$

**검산.** 유도 없이 조건부 예측만 쓰면 $\mu=\frac{0.5-0.01(0.6)/0.8367}{0.99499}=0.4953$입니다. 유도는 이 한 단계에서 평균을 $0.0096$ 더 옮겼을 뿐이지만, 같은 방향의 밀기가 수백 단계 쌓입니다.

**자주 하는 실수.** 가중치를 뒤집어 $\lambda\,g(\cdot,\varnothing)+(1-\lambda)\,g(\cdot,\mathbf c)=-0.6$을 쓰는 것, 새 잡음의 표준편차로 $\sqrt{\beta_t}$ 대신 $\beta_t$를 쓰는 것.

관련: [[ch20:20.4|분류기 없는 유도]], [[ch20:20.2d|DDPM 표본 생성 단계]]
` },
      { ch: 'ch20', type: 'mc', lv: 2, pts: 6, q: R`Which statement correctly describes one training step of a DDPM with the simplified noise-prediction loss?`,
        choices: [R`To obtain $\mathbf z_t$ for a randomly chosen $t$, the forward chain has to be simulated step by step from $\mathbf z_0=\mathbf x$, so the cost of one training step grows with $t$`, R`Draw $\mathbf x$ from the data, $t$ uniformly from $\{1,\dots,T\}$ and $\boldsymbol\epsilon\sim\N(\boldsymbol\epsilon\mid\mathbf 0,\mathbf I)$; form $\mathbf z_t=\sqrt{\alpha_t}\,\mathbf x+\sqrt{1-\alpha_t}\,\boldsymbol\epsilon$ in one shot; and take a gradient step on $\lVert\mathbf g(\mathbf z_t,\mathbf w,t)-\boldsymbol\epsilon\rVert^2$`, R`The loss keeps the ELBO weights $\frac{\beta_t}{2(1-\alpha_t)(1-\beta_t)}$, which are largest at large $t$, so training concentrates on very noisy images`, R`The network's target is the noise added in the single forward step from $\mathbf z_{t-1}$ to $\mathbf z_t$`], ans: 1,
        sol: R`
**핵심.** 확산 커널 $q(\mathbf z_t\mid\mathbf x)=\N(\mathbf z_t\mid\sqrt{\alpha_t}\,\mathbf x,(1-\alpha_t)\mathbf I)$ 덕분에 임의의 시점으로 한 번에 건너뛸 수 있고, 손실은 그 시점의 **누적 잡음 전체**를 맞히는 회귀입니다.

1. 한 단계: $\mathbf x\sim\mathcal D$, $t\sim\{1,\dots,T\}$, $\boldsymbol\epsilon\sim\N(\boldsymbol\epsilon\mid\mathbf 0,\mathbf I)$, 커널로 $\mathbf z_t$ 계산, $\lVert\mathbf g(\mathbf z_t,\mathbf w,t)-\boldsymbol\epsilon\rVert^2$의 기울기로 갱신. 망은 한 번만 통과합니다.
2. $t$를 고르게 뽑는 것은 합 $\sum_t$의 몬테카를로 추정입니다.

**답.** ②

**보기 검토.** ① 커널이 닫힌 꼴이라 사슬을 밟을 필요가 없습니다. 비용이 $T$에 비례하는 것은 생성 쪽입니다. ② 정답. ③ DDPM은 그 가중치를 버리고 모두 1로 둡니다. 또 선형 스케줄에서 그 가중치는 $t=1$에서 $\frac1{2(1-\beta_1)}\approx0.5$로 가장 크고, 잡음이 많은 단계에서는 $0.01$ 정도로 작습니다. ④ 목표는 $\mathbf x$에서 $\mathbf z_t$까지 더해진 잡음 전체(커널의 잡음)이지, 마지막 한 단계에서 새로 더한 잡음이 아닙니다.

관련: [[ch20:20.2c|잡음 예측과 DDPM 학습 알고리즘]], [[ch20:20.1b|확산 커널]]
` },
      { ch: 'ch20', type: 'open', lv: 3, pts: 12, q: R`Let the data be one-dimensional, $x\sim\N(x\mid0,s^2)$, and use the diffusion kernel $z_t=\sqrt{\alpha_t}\,x+\sqrt{1-\alpha_t}\,\epsilon_t$ with $\epsilon_t\sim\N(\epsilon_t\mid0,1)$ independent of $x$. (1) Find the marginal $q(z_t)$ and its score $\partial_z\ln q(z_t)$. (2) Find the noise predictor $g^\star(z_t)$ that minimizes $\E\big[(g(z_t)-\epsilon_t)^2\big]$, and verify that $-g^\star/\sqrt{1-\alpha_t}$ equals the score in (1). (3) For $s^2=0.25$, $\alpha_t=0.5$, $z_t=1$, compute $g^\star$ and the implied clean estimate $\hat x=(z_t-\sqrt{1-\alpha_t}\,g^\star)/\sqrt{\alpha_t}$, and compare $\hat x$ with $\E[x\mid z_t]$. (4) Find the minimum value of the loss $\E[(g^\star-\epsilon_t)^2]$ in terms of $\alpha_t$ and $s^2$, evaluate it for (3), and discuss the limits $\alpha_t\to0$ and $\alpha_t\to1$.`,
        rubric: R`
- (1) $q(z_t)=\N(z_t\mid0,\ \alpha_ts^2+1-\alpha_t)$, 점수 $-z_t/(\alpha_ts^2+1-\alpha_t)$ — 3점
- (2) 최적해가 조건부 기댓값, $g^\star=\frac{\sqrt{1-\alpha_t}}{\alpha_ts^2+1-\alpha_t}z_t$, 점수와 일치 — 4점
- (3) $g^\star=1.1314$, $\hat x=0.2828=\E[x\mid z_t]$ — 3점
- (4) 최소 손실 $\frac{\alpha_ts^2}{\alpha_ts^2+1-\alpha_t}=0.2$와 두 극한의 해석 — 2점`,
        sol: R`
**핵심.** 자료가 가우시안이면 $x$, $\epsilon_t$, $z_t$가 모두 결합 가우시안이라, 제곱오차를 최소로 하는 잡음 예측(조건부 기댓값)과 점수가 닫힌 꼴로 나옵니다. 20.3절의 관계 $\mathbf s=-\mathbf g/\sqrt{1-\alpha_t}$를 정확히 확인할 수 있는 예입니다.

(1) 독립인 가우시안의 일차결합이므로 $z_t\sim\N(z_t\mid0,\ v_t)$, $v_t=\alpha_ts^2+1-\alpha_t$. 점수는 $\partial_z\ln q(z)=-z/v_t$.

(2) 제곱오차의 최소점은 $g^\star(z_t)=\E[\epsilon_t\mid z_t]$입니다(19.1d절의 최적 디노이저와 같은 논리). $\Cov(\epsilon_t,z_t)=\sqrt{1-\alpha_t}$이므로
$$g^\star(z_t)=\frac{\sqrt{1-\alpha_t}}{v_t}\,z_t,\qquad -\frac{g^\star}{\sqrt{1-\alpha_t}}=-\frac{z_t}{v_t}=\partial_z\ln q(z_t).$$
최적 잡음 예측에 $-1/\sqrt{1-\alpha_t}$를 곱한 것이 정확히 잡음 섞인 주변분포의 점수입니다.

(3) $v_t=0.125+0.5=0.625$. $g^\star=\frac{0.7071}{0.625}=1.1314$ (점수 $-1.6$). $\hat x=\frac{1-0.7071\times1.1314}{0.7071}=\frac{1-0.8}{0.7071}=0.2828$. 한편 $\E[x\mid z_t]=\frac{\Cov(x,z_t)}{v_t}z_t=\frac{\sqrt{\alpha_t}\,s^2}{v_t}z_t=\frac{0.7071\times0.25}{0.625}=0.2828$로 같습니다. 최적 잡음 예측에서 되돌린 $\hat x$는 사후 평균(트위디 공식)이지, 어느 한 자료점이 아닙니다.

(4) $\E[(\epsilon_t-\E[\epsilon_t\mid z_t])^2]=\Var(\epsilon_t)-\frac{\Cov(\epsilon_t,z_t)^2}{v_t}=1-\frac{1-\alpha_t}{v_t}=\frac{\alpha_ts^2}{\alpha_ts^2+1-\alpha_t}$. (3)에서는 $\frac{0.125}{0.625}=0.2$로, 완벽한 망도 손실을 0까지 내리지 못합니다.
- $\alpha_t\to0$ (잡음이 거의 전부): 최소 손실 $\to0$. $z_t\approx\epsilon_t$라 잡음 맞히기는 쉽지만, $\hat x$로 되돌릴 정보는 거의 없습니다.
- $\alpha_t\to1$ (잡음이 아주 적음): 최소 손실 $\to1$. 아주 작은 잡음을 맞히려면 $x$를 정확히 알아야 하는데 $x$의 불확실성($s^2$)이 잡음보다 훨씬 커서, 예측이 0에 가깝고 오차가 $\epsilon_t$의 분산 1 그대로 남습니다. 그래도 $\hat x$의 오차는 잡음 오차의 $\frac{1-\alpha_t}{\alpha_t}$배라 작습니다.

시점별 훈련 손실을 해석할 때는 이 바닥값을 기준으로 삼아야 합니다.

관련: [[ch20:20.3|점수와 잡음 예측의 관계]], [[ch19:19.1d|디노이징과 점수]], [[ch20:20.2c|잡음 예측 손실]]
` },
    ],
  },
  {
    id: 'x13', group: '기말고사 범위', roman: 'XIII', kind: '기말 종합', title: '기말 범위 종합 모의고사', scopeText: '15–20단원',
    desc: '15–20단원을 두 단원 이상이 함께 필요한 문제로 엮었습니다. 생성 모델의 잠재 차원, 확산 잡음 제거기 속의 교차 어텐션, 마스크 오토인코더의 계산 절감, 분할 U-Net과 잡음 예측 U-Net, 잡음 예측 오차의 PSNR, 확산 사전분포로 하는 영상 복원, 판별기 로짓과 점수, 정방향·역방향 KL과 모드 누락, 척도 변환과 로그 밀도, 역방향 분산 불일치의 KL, 유도와 온도, 그리고 훈련 영상 몇 장 위의 최적 잡음 제거기가 어텐션이 되어 영상을 외우는 현상까지 다룹니다.',
    minutes: 120, plot: 'posenc',
    problems: [
      { ch: 'ch18', type: 'mc', lv: 1, pts: 6, q: R`Which statement about the latent variables of the generative models in units 17–20 is correct?`,
        choices: [R`A normalizing flow can use a latent space of lower dimension than $\mathbf x$ to compress images, because the change-of-variables formula holds for any differentiable $\mathbf f$`, R`In a normalizing flow and in a diffusion model the latent variables have the same dimension as $\mathbf x$, whereas a VAE and a GAN usually use a latent space of lower dimension`, R`The final latent $\mathbf z_T$ of a diffusion model is low-dimensional, which is why its sampling is slow`, R`A GAN generator must be invertible so that the discriminator can compute $p_G(\mathbf x)$`], ans: 1,
        sol: R`
**핵심.** 변수변환으로 정확한 가능도를 구하려면 사상이 전단사여야 하므로 차원이 같아야 합니다. 확산 모델은 잡음을 같은 공간에 더해 가므로 모든 $\mathbf z_t$가 $\mathbf x$와 같은 크기입니다. VAE의 디코더와 GAN의 생성기는 저차원 $\mathbf z$에서 영상으로 가는 일방향 사상이어도 됩니다.

1. 흐름: $\mathbf f:\mathbb R^D\to\mathbb R^D$ 전단사, $D\times D$ 야코비안의 행렬식이 필요합니다.
2. 확산: $\mathbf z_t=\sqrt{\alpha_t}\,\mathbf x+\sqrt{1-\alpha_t}\,\boldsymbol\epsilon$은 $\mathbf x$와 같은 차원입니다.
3. VAE·GAN: 예컨대 $\mathbf z\in\mathbb R^{100}$에서 $64\times64$ 영상을 만듭니다. 대신 VAE는 가능도의 하한만, GAN은 가능도 자체를 주지 못합니다.

**답.** ②

**보기 검토.** ① 차원이 다르면 야코비안이 정사각 행렬이 아니라 행렬식이 정의되지 않고, 전단사도 불가능합니다. ② 정답. ③ $\mathbf z_T$는 $\mathbf x$와 같은 차원이고, 느린 이유는 망을 $T$번 차례로 통과해야 하기 때문입니다. ④ GAN은 $p_G$를 계산하지 않습니다. 판별기는 표본만 보고 진짜와 합성을 가립니다.

관련: [[ch18:18.0|정규화 흐름의 두 조건]], [[ch19:19.2|잠재 변수 모델]], [[ch20:20.0|확산 모델]], [[ch17:17.1|GAN의 구도]]
` },
      { ch: 'ch15', type: 'mc', lv: 2, pts: 6, q: R`A report-conditioned chest X-ray diffusion model has a U-Net denoiser $\mathbf g(\mathbf z_t,\mathbf w,t,\mathbf c)$. At one resolution the feature map has $32\times32$ positions; the 16 tokens of the report are injected by cross-attention, and the time step $t$ enters through a sinusoidal embedding. Which statement is correct?`,
        choices: [R`Queries come from the 16 report tokens and keys and values from the 1024 image positions, so the output of this layer has 16 rows`, R`Queries come from the 1024 image positions and keys and values from the 16 report tokens, so each head's attention matrix is $1024\times16$ and the output at every image position is a convex combination of the projected report-token values`, R`Because $t$ is given as a sinusoidal embedding, a separate network has to be trained for each $t$`, R`A causal mask is needed in this cross-attention so that an image position cannot attend to later report tokens`], ans: 1,
        sol: R`
**핵심.** 교차 어텐션에서 쿼리는 정보를 받을 쪽, 키·값은 정보를 줄 쪽입니다. 영상 특징 맵의 위치마다 보고서의 어느 토큰을 참고할지 정해야 하므로 쿼리는 영상, 키·값은 보고서입니다.

1. $\mathbf Q=\mathbf X_{\text{img}}\mathbf W^{(q)}$ ($1024\times D_k$), $\mathbf K=\mathbf X_{\text{txt}}\mathbf W^{(k)}$ ($16\times D_k$), $\mathbf V=\mathbf X_{\text{txt}}\mathbf W^{(v)}$. 점수 $\mathbf Q\mathbf K^T$는 $1024\times16$이고 행마다 소프트맥스를 씌웁니다.
2. 출력은 1024행이라 특징 맵 모양 그대로 다음 층으로 이어지고(잔차 덧셈 가능), 각 행은 계수가 음이 아니고 합이 1인 값 벡터들의 볼록 결합입니다.
3. 시점 $t$는 사인파 위치 부호화처럼 벡터로 바꿔 층에 더하므로 하나의 망이 모든 $t$를 맡습니다.

**답.** ②

**보기 검토.** ① 쿼리와 키를 바꾸면 출력이 보고서 토큰 수(16행)가 되어 영상 특징 맵으로 돌아갈 수 없습니다. ② 정답. ③ 사인파 임베딩은 바로 $t$마다 망을 따로 두지 않으려는 장치입니다. ④ 인과 마스크는 다음 토큰을 생성하는 디코더가 미래 토큰을 보지 못하게 하는 것입니다. 여기서 보고서는 이미 다 주어진 조건이라 가릴 이유가 없습니다.

관련: [[ch15:12.3b|교차 어텐션]], [[ch15:12.1d|사인파 위치 부호화]], [[ch20:20.4|문장 조건과 교차 어텐션]], [[ch20:20.2|시점을 입력으로 받는 디코더]]
` },
      { ch: 'ch19', type: 'num', lv: 2, pts: 8, q: R`A masked autoencoder pre-trains a ViT encoder on $512\times512$ CT slices split into $16\times16$ patches, masking 75% of the patches. Each encoder layer has $D=768$, multi-head attention with $D_k=D_v=D/H$ and an output projection, and a position-wise MLP with hidden width $4D$. Counting only multiplications (a matrix product $(a\times b)(b\times c)$ counts as $abc$; ignore the class token, softmax, layer normalization and biases), how many times more multiplications does one encoder layer need for all patches than for the visible patches only? (4 decimal places)`, ans: '4*11264/9728', ansTex: R`\tfrac{12ND^2+2N^2D}{12N'D^2+2N'^2D}\approx4.6316`,
        sol: R`
**핵심.** 트랜스포머 층의 곱셈은 토큰마다의 계산(Q·K·V·출력 투영 $4ND^2$, MLP $8ND^2$)과 토큰 쌍마다의 계산(점수와 가중합 $2N^2D$)으로 나뉩니다. 토큰을 4분의 1로 줄이면 앞쪽은 4분의 1, 뒤쪽은 16분의 1이 됩니다.

1. 패치 수: $(512/16)^2=32^2=1024=N$, 보이는 패치 $N'=256$.
2. 전체: $12ND^2+2N^2D=ND(12D+2N)=1024\cdot768\cdot(9216+2048)=8.858\times10^9$.
3. 보이는 패치만: $256\cdot768\cdot(9216+512)=1.913\times10^9$.
4. 비: $\frac{1024\times11264}{256\times9728}=\frac{4\times11264}{9728}=4.6316$.

**답.** $\approx4.6316$배

**검산.** 토큰 수의 비 4보다 큰 것은 $N^2$ 항 때문입니다. 전체 패치에서는 어텐션 몫이 $\frac{2048}{11264}=18.2\%$, 보이는 패치만이면 $\frac{512}{9728}=5.3\%$입니다. 해상도를 키워 $N$이 커질수록 마스킹의 절감 효과는 16배 쪽으로 다가갑니다.

**자주 하는 실수.** 점수 행렬 크기의 비 16을 답으로 쓰는 것(층 전체로는 토큰마다의 계산이 더 큼), 가중합 $\mathbf A\mathbf V$를 빠뜨려 $N^2D$ 하나만 세는 것.

관련: [[ch19:19.1e|마스크 오토인코더]], [[ch15:12.1c|트랜스포머 층의 계산량]], [[ch15:12.4|비전 트랜스포머]]
` },
      { ch: 'ch16', type: 'mc', lv: 2, pts: 6, q: R`The same U-Net architecture is used (a) for liver segmentation and (b) as the noise-prediction network $\mathbf g(\mathbf z_t,\mathbf w,t)$ of a DDPM for CT. Which statement is correct?`,
        choices: [R`In (b) the network outputs the clean image $\mathbf x$ directly and is trained with the soft Dice loss`, R`In (b) the skip connections must be removed, because they would copy the noise of $\mathbf z_t$ straight to the output`, R`In both uses the output has the spatial size of the input; (a) outputs per-pixel class probabilities trained with pixel-wise cross-entropy and/or Dice, while (b) outputs a noise map trained with a squared error and additionally receives $t$`, R`Since (a) and (b) share the architecture, a trained segmentation U-Net can generate new CT images by repeated denoising`], ans: 2,
        sol: R`
**핵심.** U-Net은 입력과 같은 크기의 지도를 내는 구조일 뿐이고, 출력층·손실·입력이 과제를 정합니다.

1. 분할: 화소마다 소프트맥스(또는 시그모이드) 확률, 화소별 교차 엔트로피와 Dice 손실.
2. DDPM: 화소마다 실수인 잡음 예측, $\lVert\mathbf g-\boldsymbol\epsilon\rVert^2$, 시점 $t$를 임베딩으로 추가 입력.

**답.** ③

**보기 검토.** ① DDPM의 망은 잡음 $\boldsymbol\epsilon_t$를 예측하고(필요하면 $\hat{\mathbf x}=(\mathbf z_t-\sqrt{1-\alpha_t}\,\mathbf g)/\sqrt{\alpha_t}$로 바꿈) 제곱오차로 학습합니다. Dice는 겹침을 재는 분할의 지표입니다. ② 건너뛰는 연결은 고해상도 세부를 출력에 전하는 통로로, 잡음 예측에서도 그대로 씁니다. 잡음 자체가 화소 단위의 세부라 오히려 쓸모가 큽니다. ③ 정답. ④ 분할 망은 $p(\mathbf x)$나 그 점수를 배운 적이 없어 생성 모델이 아닙니다. 구조가 같아도 무엇을 학습했느냐가 다릅니다.

관련: [[ch16:16.5|U-Net]], [[ch16:16.6|분할의 손실]], [[ch20:20.2|역방향 디코더와 U-Net]], [[ch20:20.2c|잡음 예측 손실]]
` },
      { ch: 'ch16', type: 'num', lv: 2, pts: 8, q: R`CT images are scaled to $[-1,1]$, so $\mathrm{MAX}=2$. At a step with $\alpha_t=0.8$, a DDPM's noise predictor has per-pixel mean squared error $\E[(g-\epsilon_t)^2]=0.01$. What is the PSNR, in dB, of the implied clean-image estimate $\hat{\mathbf x}=(\mathbf z_t-\sqrt{1-\alpha_t}\,\mathbf g)/\sqrt{\alpha_t}$ with respect to $\mathbf x$? (2 decimal places)`, ans: '10*log10(4/(0.25*0.01))', ansTex: R`10\log_{10}\tfrac4{0.0025}\approx32.04`,
        sol: R`
**핵심.** 확산 커널 $\mathbf z_t=\sqrt{\alpha_t}\,\mathbf x+\sqrt{1-\alpha_t}\,\boldsymbol\epsilon_t$를 넣으면 원본 추정의 오차는 잡음 예측 오차의 일정한 배수입니다.
$$\hat{\mathbf x}-\mathbf x=\frac{\sqrt{1-\alpha_t}\,(\boldsymbol\epsilon_t-\mathbf g)}{\sqrt{\alpha_t}}\quad\Rightarrow\quad\mathrm{MSE}_{\mathbf x}=\frac{1-\alpha_t}{\alpha_t}\,\E[(g-\epsilon_t)^2]$$

1. $\frac{1-\alpha_t}{\alpha_t}=\frac{0.2}{0.8}=0.25$이므로 $\mathrm{MSE}_{\mathbf x}=0.25\times0.01=0.0025$.
2. $\mathrm{PSNR}=10\log_{10}\frac{2^2}{0.0025}=10\log_{10}1600=32.04$ dB.

**답.** $\approx32.04$ dB

**검산.** 같은 잡음 예측 오차가 잡음이 많은 $\alpha_t=0.1$에서는 $\mathrm{MSE}_{\mathbf x}=9\times0.01=0.09$, PSNR $16.48$ dB가 됩니다. 신호 대 잡음비 $\alpha_t/(1-\alpha_t)$가 작을수록 잡음 예측의 작은 오차가 원본 추정에서는 크게 불어나므로, 잡음 예측 손실의 크기만으로 시점마다의 복원 품질을 비교하면 안 됩니다.

**자주 하는 실수.** $\mathrm{MAX}=1$을 써서 $26.02$ dB를 얻는 것($[-1,1]$의 범위는 2), 배율 $\sqrt{(1-\alpha_t)/\alpha_t}$를 제곱하지 않고 MSE에 곱하는 것.

관련: [[ch20:20.2c|예측한 잡음으로 원본 추정하기]], [[ch16:16.11|PSNR]]
` },
      { ch: 'ch16', type: 'open', lv: 3, pts: 12, q: R`A pre-trained unconditional diffusion model supplies the prior score $\nabla_{\mathbf x}\ln p(\mathbf x)$ of CT images, and we want to restore $\mathbf x$ from a measurement $\mathbf y=\mathbf A\mathbf x+\boldsymbol\varepsilon$, $\boldsymbol\varepsilon\sim\N(\boldsymbol\varepsilon\mid\mathbf 0,\sigma^2\mathbf I)$, without retraining. (1) Show that $\nabla_{\mathbf x}\ln p(\mathbf x\mid\mathbf y)=\nabla_{\mathbf x}\ln p(\mathbf x)+\mathbf A^T(\mathbf y-\mathbf A\mathbf x)/\sigma^2$, and relate this to classifier guidance with $\mathbf c=\mathbf y$. (2) Toy case: two pixels, a single ray measures their sum, $\mathbf A=(1\ \ 1)$, $y=2$, $\sigma^2=0.5$, and the prior is $p(\mathbf x)=\N(\mathbf x\mid\mathbf 0,\mathbf I)$. Compute the posterior score at $\mathbf x=(1,\ 0)$, and find the posterior mean and covariance. (3) Compare the posterior mean with the minimum-norm least-squares solution $\mathbf A^+\mathbf y$, and explain which features of a posterior sample are decided by the data and which by the prior; relate this to the risk of hallucination. (4) What happens if the likelihood term is multiplied by a guidance scale $\lambda>1$?`,
        rubric: R`
- (1) 베이즈 정리의 로그를 미분해 $p(\mathbf y)$ 소거, 가우시안 가능도의 기울기, $\lambda=1$인 분류기 유도와 같은 꼴 — 4점
- (2) 점수 $(1,\ 2)$, 사후 정밀도 $\begin{pmatrix}3&2\\2&3\end{pmatrix}$, 평균 $(0.8,\ 0.8)$, 공분산 — 4점
- (3) $\mathbf A^+y=(1,1)$과 비교, 영공간 방향 $(1,-1)$은 사전분포가 정함, 환각 위험 — 3점
- (4) 측정 잡음까지 맞춤(사후분산 과소평가) — 1점`,
        sol: R`
**핵심.** 사후분포의 점수는 사전 점수와 가능도 점수의 합입니다($p(\mathbf y)$는 $\mathbf x$와 무관해 미분에서 사라짐). 확산 모델이 앞의 것을, 관측 모델(16.8절)이 뒤의 것을 줍니다.

(1) $\ln p(\mathbf x\mid\mathbf y)=\ln p(\mathbf y\mid\mathbf x)+\ln p(\mathbf x)-\ln p(\mathbf y)$를 $\mathbf x$로 미분하면 마지막 항이 사라집니다. $\ln p(\mathbf y\mid\mathbf x)=-\frac1{2\sigma^2}\lVert\mathbf y-\mathbf A\mathbf x\rVert^2+\text{const}$의 기울기는 $\frac1{\sigma^2}\mathbf A^T(\mathbf y-\mathbf A\mathbf x)$입니다. 이는 20.4절의 분류기 유도 $\nabla\ln p(\mathbf x)+\lambda\nabla\ln p(\mathbf c\mid\mathbf x)$에서 분류기를 관측 모델 $p(\mathbf y\mid\mathbf x)$로, $\lambda=1$로 둔 것과 같습니다. 분류기를 따로 학습하지 않고 물리 모델이 그 역할을 합니다. (실제 표본 추출에서는 잡음 섞인 $\mathbf z_t$에서의 가능도가 필요해 근사를 씁니다.)

(2) 사전 점수 $-\mathbf x=(-1,\ 0)$, 가능도 점수 $\mathbf A^T(y-\mathbf A\mathbf x)/\sigma^2=(1,1)^T(2-1)/0.5=(2,\ 2)$, 합 $(1,\ 2)$.
사후분포는 가우시안이고 정밀도는 $\mathbf A^T\mathbf A/\sigma^2+\mathbf I=\begin{pmatrix}3&2\\2&3\end{pmatrix}$, 평균은 $\begin{pmatrix}3&2\\2&3\end{pmatrix}^{-1}\binom44=(0.8,\ 0.8)$, 공분산은 $\frac15\begin{pmatrix}3&-2\\-2&3\end{pmatrix}=\begin{pmatrix}0.6&-0.4\\-0.4&0.6\end{pmatrix}$입니다.
확인: $-\boldsymbol\Lambda(\mathbf x-\mathbf m)=-\begin{pmatrix}3&2\\2&3\end{pmatrix}\binom{0.2}{-0.8}=(1,\ 2)$로 같습니다.

(3) $\mathbf A^+y=\mathbf A^T(\mathbf A\mathbf A^T)^{-1}y=(1,\ 1)$은 측정을 정확히 맞추는 해 가운데 노름이 가장 작은 것입니다. 사후 평균 $(0.8,\ 0.8)$은 잡음($\sigma^2=0.5$)을 감안해 사전분포 쪽으로 조금 줄인 것입니다. 공분산의 고유방향을 보면 $(1,1)/\sqrt2$ 방향(측정이 보는 합)의 분산은 $0.2$로 줄었지만, $(1,-1)/\sqrt2$ 방향(두 화소의 차)의 분산은 $1$로 사전분포 그대로입니다. 측정은 합만 정하고 **어느 화소에 얼마를 둘지는 전적으로 사전분포가 정합니다**. 표본마다 이 영공간 방향이 다르게 채워지므로, 확산 사전분포가 강하면 측정과 모순되지 않으면서 실제로는 없는 구조(환각)가 그럴듯하게 그려질 수 있습니다. 표본 여러 개의 분산으로 측정이 정하지 못한 부분을 표시하는 것이 안전합니다. 대신 이 방법은 깨끗한 짝 자료(N2C)나 잡음 짝(N2N) 없이, 물리 모델만 바꿔 여러 측정 조건에 같은 사전분포를 쓸 수 있습니다.

(4) 가능도 항에 $\lambda>1$을 곱하면 $\sigma^2$를 $\sigma^2/\lambda$로 줄인 것과 같아, 측정 잡음까지 정답으로 맞추려 해 잡음이 영상에 들어가고 사후분산이 과소평가됩니다.

관련: [[ch16:16.8|관측 모델과 최소제곱]], [[ch20:20.4|분류기 유도]], [[ch20:20.3|점수]]
` },
      { ch: 'ch17', type: 'mc', lv: 2, pts: 6, q: R`Let $a^\star(\mathbf x)=\ln p_{\text{Data}}(\mathbf x)-\ln p_G(\mathbf x)$ be the logit of the optimal GAN discriminator. Which statement is correct?`,
        choices: [R`$a^\star$ equals $\ln p_{\text{Data}}(\mathbf x)$ up to an additive constant, so a trained discriminator can be used as a likelihood model for anomaly detection`, R`$\nabla_{\mathbf x}a^\star(\mathbf x)=\nabla_{\mathbf x}\ln p_{\text{Data}}(\mathbf x)-\nabla_{\mathbf x}\ln p_G(\mathbf x)$: the gradient that reaches the generator through the discriminator is the difference between the data score and the generator's own score`, R`Multiplying $p_{\text{Data}}$ by a constant changes its score $\nabla_{\mathbf x}\ln p_{\text{Data}}$, so scores can only be used for normalized densities`, R`A diffusion network trained by noise prediction outputs $\ln q(\mathbf z_t)$, from which the likelihood of an image can be read off directly`], ans: 1,
        sol: R`
**핵심.** 최적 판별기는 두 밀도의 로그 비를 배우고, 로그 비의 기울기는 두 점수의 차입니다. 점수는 정규화 상수와 무관하므로 GAN의 판별기와 확산 모델은 모두 정규화 상수 없이 밀도의 모양을 다룹니다.

1. $\nabla a^\star=\nabla\ln p_{\text{Data}}-\nabla\ln p_G$. 생성기는 합성 표본을 $\nabla a$ 방향(판별기가 더 진짜라고 보는 쪽)으로 옮기는 기울기를 받습니다(17.1b절의 $\mathbf J_n^T\nabla_{\mathbf x}a$).
2. 확산 모델의 점수 $\nabla\ln q(\mathbf z_t)$는 자료 쪽 항에 해당합니다. GAN은 거기서 생성기 자신의 점수를 뺀 차이를 따라갑니다.

**답.** ②

**보기 검토.** ① $a^\star$에는 $-\ln p_G(\mathbf x)$가 들어 있어 $\mathbf x$마다 다른 양이고 상수가 아닙니다. 게다가 실제 판별기는 최적에서 멀어 밀도 비조차 정확하지 않습니다. ② 정답. ③ $\nabla\ln(Cp)=\nabla\ln p$로 점수는 정규화 상수와 무관합니다. 그래서 정규화 상수를 모르는 모델도 점수로 학습할 수 있습니다. ④ 잡음 예측 망은 $\mathbf g\approx-\sqrt{1-\alpha_t}\,\nabla\ln q(\mathbf z_t)$, 곧 점수를 내지 로그 밀도 자체를 내지 않습니다. 가능도는 ELBO 같은 별도 계산이 필요합니다.

관련: [[ch17:17.1c|최적 판별기의 로그 비]], [[ch17:17.1b|생성기의 기울기]], [[ch20:20.3|점수 매칭]], [[ch19:19.1d|점수 함수]]
` },
      { ch: 'ch17', type: 'open', lv: 3, pts: 12, q: R`Likelihood-based models (flows exactly; VAEs and diffusion models through the ELBO) and GANs trained with the non-saturating loss penalize missing modes differently. (1) Show that maximizing $\E_{p_{\text{Data}}}[\ln p_{\text{model}}(\mathbf x)]$ is equivalent to minimizing $\mathrm{KL}(p_{\text{Data}}\Vert p_{\text{model}})$. (2) With the optimal discriminator $d^\star$, show that the non-saturating generator loss satisfies $-\E_{p_G}[\ln d^\star]=\mathrm{KL}(p_G\Vert p_{\text{Data}})-\E_{p_G}[\ln(1-d^\star)]$. (3) Lesions fall into three types with $p_{\text{Data}}=(0.6,\ 0.3,\ 0.1)$. Generator A drops the rare type, $p_A=(\tfrac23,\ \tfrac13,\ 0)$; generator B covers all types but is too spread out, $p_B=(0.4,\ 0.3,\ 0.3)$. Compute $\mathrm{KL}(p_{\text{Data}}\Vert p)$ and $\mathrm{KL}(p\Vert p_{\text{Data}})$ for both generators, and say which generator each divergence prefers. (4) What does this imply for using GAN-generated images to augment training data for rare findings?`,
        rubric: R`
- (1) $\E_{p_{\text{Data}}}[\ln p_{\text{model}}]=-\mathrm H[p_{\text{Data}}]-\mathrm{KL}(p_{\text{Data}}\Vert p_{\text{model}})$ — 3점
- (2) $\ln\frac{d^\star}{1-d^\star}=\ln p_{\text{Data}}-\ln p_G$를 $p_G$로 평균해 식 유도 — 3점
- (3) 정방향 KL: A $\infty$, B $0.1334$ / 역방향 KL: A $0.1054$, B $0.1674$, 두 방향의 선호가 반대 — 4점
- (4) 드문 소견이 빠질 위험과 점검·대책 — 2점`,
        sol: R`
**핵심.** 모드를 빠뜨렸을 때의 벌은 KL의 방향이 정합니다. $\mathrm{KL}(p_{\text{Data}}\Vert p)$는 자료가 있는 곳에서 $p=0$이면 무한대이고, $\mathrm{KL}(p\Vert p_{\text{Data}})$는 모델이 확률을 두는 곳만 보므로 자료의 일부를 빠뜨려도 벌이 작습니다.

(1) $\mathrm{KL}(p_{\text{Data}}\Vert p_{\text{model}})=\E_{p_{\text{Data}}}[\ln p_{\text{Data}}]-\E_{p_{\text{Data}}}[\ln p_{\text{model}}]$이므로 $\E_{p_{\text{Data}}}[\ln p_{\text{model}}]=-\mathrm H[p_{\text{Data}}]-\mathrm{KL}(p_{\text{Data}}\Vert p_{\text{model}})$입니다. 엔트로피는 모델과 무관하므로 평균 로그가능도의 최대화는 정방향 KL의 최소화입니다. ELBO는 $\ln p$의 하한이라, 이를 최대화하는 VAE와 확산 모델도 같은 방향의 목적을 근사합니다.

(2) $d^\star=\sigma(a^\star)$, $a^\star=\ln p_{\text{Data}}-\ln p_G$이므로 $\ln d^\star-\ln(1-d^\star)=\ln p_{\text{Data}}-\ln p_G$. 양변을 $p_G$로 평균하면 $\E_{p_G}[\ln d^\star]-\E_{p_G}[\ln(1-d^\star)]=-\mathrm{KL}(p_G\Vert p_{\text{Data}})$이고, 정리하면 주어진 식입니다. 비포화 손실에는 **역방향** KL이 들어 있습니다.

(3)

| | $\mathrm{KL}(p_{\text{Data}}\Vert p)$ (정방향) | $\mathrm{KL}(p\Vert p_{\text{Data}})$ (역방향) |
|---|---|---|
| A $(\frac23,\frac13,0)$ | $\infty$ (셋째 칸 $0.1\ln\frac{0.1}0$) | $\frac23\ln\frac{10}9+\frac13\ln\frac{10}9=\ln\frac{10}9=0.1054$ |
| B $(0.4,0.3,0.3)$ | $0.6\ln1.5+0.1\ln\frac13=0.2433-0.1099=0.1334$ | $0.4\ln\frac23+0.3\ln3=-0.1622+0.3296=0.1674$ |

정방향 KL(가능도 기반)은 B를, 역방향 KL(비포화 GAN)은 A를 고릅니다. A는 자료의 10%를 차지하는 유형을 통째로 버렸는데도 역방향 KL로는 B보다 나은 생성기입니다. A가 만드는 표본은 모두 진짜처럼 보이고, B는 드문 유형을 지나치게 많이 만들어 그만큼 가짜 같은 표본이 섞이기 때문입니다. 원래 목적의 JS도 A $0.0360$, B $0.0362$로 근소하게 A를 고릅니다. 판별기 쪽 항 $-\E_{p_G}[\ln(1-d^\star)]$도 함께 움직이지만, 역방향 KL이 모드 누락을 싸게 만든다는 경향은 그대로입니다.

(4) GAN으로 만든 증강 자료는 흔한 소견에서는 선명하고 그럴듯하지만, 드문 병변 유형이 빠지거나 줄어든 채 나올 수 있습니다. 정작 증강이 필요한 드문 소견을 보강하지 못하고, 학습 분포를 흔한 소견 쪽으로 더 치우치게 할 수 있습니다. 클래스별 표본 비율과 다양성을 따로 점검하고, 클래스를 지정하는 조건부 생성이나 정방향 KL에 가까운 가능도 기반 모델(확산 모델 등)을 함께 고려해야 합니다.

관련: [[ch17:17.1f|비포화 생성기 손실]], [[ch17:17.1e|모드 붕괴]], [[ch18:18.0b|흐름의 로그 가능도]], [[ch19:19.2b|ELBO]]
` },
      { ch: 'ch18', type: 'num', lv: 2, pts: 8, q: R`A normalizing flow trained on $128\times128$ single-channel MR slices with intensities in $[0,255]$ assigns $\ln p(\mathbf x)=-40{,}000$ nats to a slice. If the intensities are rescaled as $\mathbf x'=\mathbf x/255$ and the same flow is composed with this scaling, what is $\ln p_{\mathbf x'}(\mathbf x')$ for the same slice? (nats, 1 decimal place)`, ans: '-40000+16384*ln(255)', ansTex: R`-40000+16384\ln255\approx50{,}788.1`,
        sol: R`
**핵심.** $\mathbf x'=\mathbf x/255$도 하나의 선형 흐름 층입니다. 변수변환 공식에서 $\mathbf x=255\,\mathbf x'$의 야코비안은 $255\,\mathbf I$이고 행렬식은 $255^D$입니다.
$$p_{\mathbf x'}(\mathbf x')=p_{\mathbf x}(255\,\mathbf x')\,\lvert\det(255\,\mathbf I)\rvert=255^D\,p_{\mathbf x}(\mathbf x)$$

1. $D=128\times128=16{,}384$.
2. $D\ln255=16{,}384\times5.5413=90{,}788.1$.
3. $\ln p_{\mathbf x'}(\mathbf x')=-40{,}000+90{,}788.1=50{,}788.1$.

**답.** $\approx50{,}788.1$ 내트

**해석.** 밀도는 단위에 따라 바뀌는 양이라, 같은 영상의 로그 밀도가 척도만 바꿔도 9만 내트 넘게 달라지고 양수가 되기도 합니다(공간을 좁히면 밀도가 커짐). 그래서 전처리가 다른 두 모델의 $\ln p$를 비교하거나, $\ln p>0$이라고 이상하게 여기면 안 됩니다. 비교는 같은 척도에서, 흔히 차원당 비트 $-\ln p/(D\ln2)$로 합니다. 원래 척도에서는 $\frac{40{,}000}{16{,}384\times0.6931}=3.52$비트/화소이고, 척도를 바꾸면 정확히 $\log_2255=7.99$비트만큼 줄어듭니다.

**자주 하는 실수.** 행렬식을 $255$ 하나로 보아 $\ln255$만 더하는 것. 화소마다 한 번씩, $D$번 곱해집니다.

관련: [[ch18:18.0b|변수변환 공식]], [[ch18:18.1|선형 흐름]]
` },
      { ch: 'ch20', type: 'num', lv: 3, pts: 8, q: R`In Bishop's DDPM the decoder uses $p(\mathbf z_{t-1}\mid\mathbf z_t,\mathbf w)=\N(\mathbf z_{t-1}\mid\boldsymbol\mu(\mathbf z_t,\mathbf w,t),\ \beta_t\mathbf I)$, whereas the true conditional $q(\mathbf z_{t-1}\mid\mathbf z_t,\mathbf x)$ has variance $\sigma_t^2$. Take the aggressive schedule $\beta_1=0.05$, $\beta_2=0.1$ and $64\times64$ images ($D=4096$). Even if the network predicted the mean perfectly ($\boldsymbol\mu=\mathbf m_2$), what would $\KL\big(q(\mathbf z_1\mid\mathbf z_2,\mathbf x)\,\Vert\,p(\mathbf z_1\mid\mathbf z_2,\mathbf w)\big)$ be? (nats, 1 decimal place)`, ans: '2048*(0.05/0.145-1-ln(0.05/0.145))', ansTex: R`\tfrac D2(r-1-\ln r),\ r=\tfrac{\sigma_2^2}{\beta_2}\ \Rightarrow\ \approx838.7`,
        sol: R`
**핵심.** 두 등방 가우시안 $\N(\mathbf z\mid\mathbf m,\sigma^2\mathbf I)$와 $\N(\mathbf z\mid\boldsymbol\mu,\beta\mathbf I)$ 사이의 KL은 19단원의 가우시안 KL을 일반화해
$$\KL=\frac D2\Big(\frac{\sigma^2}\beta-1-\ln\frac{\sigma^2}\beta\Big)+\frac{\lVert\mathbf m-\boldsymbol\mu\rVert^2}{2\beta}$$
입니다(성분마다 $\E_q[\ln q-\ln p]=-\frac12\ln\sigma^2-\frac12+\frac12\ln\beta+\frac{\sigma^2+(m-\mu)^2}{2\beta}$). 평균이 완벽해도 첫 항이 남습니다.

1. $\alpha_1=0.95$, $\alpha_2=0.95\times0.9=0.855$.
2. $\sigma_2^2=\frac{\beta_2(1-\alpha_1)}{1-\alpha_2}=\frac{0.1\times0.05}{0.145}=0.03448$, $r=\sigma_2^2/\beta_2=\frac{0.05}{0.145}=0.3448$.
3. 성분당 $\frac12(0.3448-1+1.0647)=0.2048$.
4. $D=4096$이면 $4096\times0.2048=838.7$ 내트.

**답.** $\approx838.7$ 내트

**해석.** 이 KL은 $\mathbf w$로 줄일 수 없는 상수라 잡음 예측 학습에는 영향이 없지만, ELBO(가능도의 하한)를 그만큼 느슨하게 합니다. DDPM처럼 $\beta_t$가 작고 단계가 많으면 $\sigma_t^2\approx\beta_t$가 되어 거의 사라집니다. 예컨대 $\beta_t=0.02$, $\alpha_{t-1}=0.0786$이면 $r=0.9983$, 성분당 $7\times10^{-7}$입니다. 문제가 되는 것은 $1-\alpha_{t-1}$이 $\beta_t$에 비해 작은 처음 몇 단계입니다.

**자주 하는 실수.** 표준 정규분포와의 KL 식 $\frac12(\mu^2+\sigma^2-\ln\sigma^2-1)$을 그대로 써서 $\frac12(\sigma_2^2-\ln\sigma_2^2-1)$을 계산하는 것. 기준 분포의 분산이 1이 아니라 $\beta_2$입니다.

관련: [[ch20:20.2b|ELBO의 일관성 항]], [[ch20:20.1c|조건부 역방향 분포]], [[ch19:19.2e|가우시안 KL]]
` },
      { ch: 'ch20', type: 'num', lv: 2, pts: 8, q: R`Classifier guidance with scale $\lambda$ samples, in the ideal case, from the distribution proportional to $p(\mathbf x)\,p(\mathbf c\mid\mathbf x)^\lambda$. Suppose $\mathbf x$ can take only three lesion appearances with prior $p(\mathbf x)=(0.5,\ 0.3,\ 0.2)$, and a classifier for the finding $\mathbf c$ = "malignant" gives $p(\mathbf c\mid\mathbf x)=(0.2,\ 0.5,\ 0.8)$. With $\lambda=3$, what is the probability of the third appearance under the guided distribution? (4 decimal places)`, ans: '0.2*0.8^3/(0.5*0.2^3+0.3*0.5^3+0.2*0.8^3)', ansTex: R`\tfrac{0.1024}{0.1439}\approx0.7116`,
        sol: R`
**핵심.** 유도 점수 $\nabla\ln p(\mathbf x)+\lambda\nabla\ln p(\mathbf c\mid\mathbf x)$는 $\ln\{p(\mathbf x)p(\mathbf c\mid\mathbf x)^\lambda\}$의 기울기이므로, 이상적인 유도 표본은 그 분포를 정규화한 것을 따릅니다. 이산 값에서는 가중치를 곱해 정규화하면 됩니다.

1. 가중치: $0.5\times0.2^3=0.004$, $0.3\times0.5^3=0.0375$, $0.2\times0.8^3=0.1024$, 합 $0.1439$.
2. 셋째: $0.1024/0.1439=0.7116$.

**답.** $\approx0.7116$

**검산.** $\lambda=1$이면 베이즈 정리의 참 사후분포 $p(\mathbf x\mid\mathbf c)\propto(0.1,\ 0.15,\ 0.16)$, 곧 $(0.244,\ 0.366,\ 0.390)$입니다. $\lambda=3$은 셋째 모양을 $0.390$에서 $0.712$로 올리고 첫째를 $0.244$에서 $0.028$로 내립니다. 로그로 쓰면 $\ln p(\mathbf x)+\lambda\ln p(\mathbf c\mid\mathbf x)$이므로, 15단원의 온도 표본 추출에서 로짓을 $1/T$배 하듯 분류기 쪽 로그확률만 $\lambda$배 하는 “분류기 항의 온도 낮추기”입니다. 조건에 충실해지는 대신 애매한 사례의 비중이 줄어 다양성이 사라집니다.

**자주 하는 실수.** 사전분포까지 $\lambda$제곱해 $p(\mathbf x)^\lambda p(\mathbf c\mid\mathbf x)^\lambda$로 쓰는 것, $\lambda=1$의 사후분포 $0.390$을 답으로 쓰는 것.

관련: [[ch20:20.4|분류기 유도]], [[ch15:12.3|온도 표본 추출]]
` },
      { ch: 'ch15', type: 'open', lv: 3, pts: 12, q: R`A diffusion model is trained on only $M$ patient images $\mathbf x_1,\dots,\mathbf x_M$, so the data distribution is the empirical one, $p(\mathbf x)=\frac1M\sum_m\delta(\mathbf x-\mathbf x_m)$, with the kernel $\mathbf z_t=\sqrt{\alpha_t}\,\mathbf x+\sqrt{1-\alpha_t}\,\boldsymbol\epsilon$. (1) Show that the optimal clean-image estimate is $\E[\mathbf x\mid\mathbf z_t]=\sum_ma_m\mathbf x_m$ with $a_m=\operatorname{softmax}_m(\ell_m)$, $\ell_m=\dfrac{\sqrt{\alpha_t}\,\mathbf z_t^T\mathbf x_m-\frac{\alpha_t}2\lVert\mathbf x_m\rVert^2}{1-\alpha_t}$, and identify it as an attention operation: what are the query, the keys and the values, and what plays the role of $\sqrt{D_k}$? (2) For $\mathbf x_1=(1,0)$, $\mathbf x_2=(0,1)$, $\mathbf x_3=(-1,0)$, $\alpha_t=0.5$ and $\mathbf z_t=(0.6,\ 0.4)$, compute $a_m$, $\E[\mathbf x\mid\mathbf z_t]$ and the corresponding optimal noise prediction $\mathbf g^\star=(\mathbf z_t-\sqrt{\alpha_t}\,\E[\mathbf x\mid\mathbf z_t])/\sqrt{1-\alpha_t}$. (3) Recompute the coefficients for $\alpha_t=0.98$ with the same $\mathbf z_t$, and explain what a sampler that uses this exact optimal denoiser produces at the end. (4) Why is this a concern for medical data, and what prevents a real network from reaching this optimum?`,
        rubric: R`
- (1) 베이즈 정리로 $a_m\propto\N(\mathbf z_t\mid\sqrt{\alpha_t}\mathbf x_m,(1-\alpha_t)\mathbf I)$, 전개해 $\ell_m$; 쿼리 $\mathbf z_t$, 키 $\sqrt{\alpha_t}\mathbf x_m$, 값 $\mathbf x_m$, 척도 $1-\alpha_t$ — 4점
- (2) $a=(0.5163,\ 0.3891,\ 0.0946)$, $\E[\mathbf x\mid\mathbf z_t]=(0.4217,\ 0.3891)$, $\mathbf g^\star=(0.4268,\ 0.1766)$ — 4점
- (3) $\alpha_t=0.98$에서 $a_1\approx0.99995$인 하드 어텐션, 표본이 훈련 영상을 복제함 — 3점
- (4) 개인정보 유출 위험과 일반화를 만드는 요인 — 1점`,
        sol: R`
**핵심.** 자료가 점 $M$개뿐이면 $\mathbf z_t$를 본 뒤 어느 훈련 영상에서 왔는지의 사후확률이 소프트맥스로 나오고, 최적 추정은 그 확률로 훈련 영상을 섞은 것입니다. 쿼리–키 유사도의 소프트맥스로 값을 섞는 어텐션과 같은 식입니다.

(1) 베이즈 정리로 $P(\mathbf x=\mathbf x_m\mid\mathbf z_t)\propto\frac1M\N(\mathbf z_t\mid\sqrt{\alpha_t}\mathbf x_m,(1-\alpha_t)\mathbf I)\propto\exp\Big(-\frac{\lVert\mathbf z_t-\sqrt{\alpha_t}\mathbf x_m\rVert^2}{2(1-\alpha_t)}\Big)$. 지수를 전개하면 $\lVert\mathbf z_t\rVert^2$ 항은 $m$과 무관해 소프트맥스에서 지워지고 $\ell_m$이 남습니다. 따라서 $\E[\mathbf x\mid\mathbf z_t]=\sum_ma_m\mathbf x_m$입니다.
어텐션과 대응시키면 쿼리 $\mathbf q=\mathbf z_t$, 키 $\mathbf k_m=\sqrt{\alpha_t}\,\mathbf x_m$, 값 $\mathbf v_m=\mathbf x_m$이고, 점수 $\mathbf q^T\mathbf k_m$을 $\sqrt{D_k}$ 대신 $1-\alpha_t$로 나눕니다(키의 노름에 따른 편향 $-\frac{\alpha_t}2\lVert\mathbf x_m\rVert^2$이 붙음). 잡음이 많을수록(작은 $\alpha_t$) 온도가 높아 부드럽게 섞고, 잡음이 적을수록 뾰족해집니다.

(2) 세 영상의 노름이 모두 1이라 편향 항은 같아서 지워집니다. $\frac{\sqrt{0.5}}{0.5}=1.4142$, $\mathbf z_t^T\mathbf x_m=(0.6,\ 0.4,\ -0.6)$이므로 (편향을 뺀) 로짓은 $(0.8485,\ 0.5657,\ -0.8485)$입니다.
- $a=(0.5163,\ 0.3891,\ 0.0946)$.
- $\E[\mathbf x\mid\mathbf z_t]=0.5163(1,0)+0.3891(0,1)+0.0946(-1,0)=(0.4217,\ 0.3891)$.
- $\mathbf g^\star=\frac{(0.6,\ 0.4)-0.7071(0.4217,\ 0.3891)}{0.7071}=(0.8485-0.4217,\ 0.5657-0.3891)=(0.4268,\ 0.1766)$.

(3) $\alpha_t=0.98$이면 척도가 $\frac{\sqrt{0.98}}{0.02}=49.5$로 커져 로짓 차이가 크게 벌어지고, $a\approx(0.99995,\ 5\times10^{-5},\ 1.6\times10^{-26})$, $\E[\mathbf x\mid\mathbf z_t]\approx\mathbf x_1$입니다. 소프트 어텐션이 가장 가까운 훈련 영상 하나를 고르는 하드 어텐션이 됩니다. 정확한 최적 잡음 제거기로 역방향 과정을 끝까지 돌리면 $t\to0$에서 늘 이렇게 되어, 생성된 표본은 훈련 영상 가운데 하나를 그대로 복제합니다. 학습 손실을 완벽하게 줄인 모델이 새 영상을 만들지 못하는 셈입니다.

(4) 의료 영상에서 생성 영상이 특정 환자의 영상을 거의 그대로 재현하면 개인정보가 새어 나갑니다(합성 자료라 익명이라는 가정이 깨짐). 실제 망이 새 영상을 만드는 것은 유한한 용량, 합성곱과 어텐션의 귀납적 편향, 조기 종료와 규제처럼 경험 분포의 최적해에 이르지 못하게 하는 요인 덕분이고, 자료가 적을수록 외우는 쪽으로 기울기 쉽습니다. 생성 표본마다 가장 가까운 훈련 영상과의 거리를 점검해야 합니다.

관련: [[ch15:12.1b|쿼리·키·값과 스케일링]], [[ch15:12.1|하드 어텐션과 소프트 어텐션]], [[ch20:20.3|점수와 잡음 예측]], [[ch19:19.1d|최적 디노이저]]
` },
    ],
  },
  );
})();
