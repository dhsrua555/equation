/* 기초회로이론 11 — 주파수 응답: 이득과 위상 변이, 회로 함수, 1차 저역 통과 필터, 보드 선도 (Dorf 13장) */
window.EM = window.EM || { chapters: [], exams: [], proofs: [] };
EM.proofs = EM.proofs || [];
(function () {
  const R = String.raw;
  EM.chapters.push({
    n: 11, part: 'C', title: '주파수 응답', en: 'Frequency Response', ref: 'Dorf 13장', plot: 'ci11',
    fig: R`로그 주파수 축 위의 보드 크기 선도: 감쇠비를 바꾼 2차 저역 통과 인수의 실제 크기 곡선들과, 모서리 주파수에서 0 dB에서 $-40$ dB/decade로 꺾이는 점근선`,
    tagline: R`회로 하나가 주파수마다 다른 증폭기입니다. 보드 선도는 그 모든 증폭기를 직선 몇 개로 한 장에 그립니다.`,
    summary: R`선형 회로에 정현파를 넣으면 같은 주파수의 정현파가 나오고, 달라지는 것은 진폭의 비(**이득**)와 위상의 차(**위상 변이**)뿐입니다. 출력 페이저를 입력 페이저로 나눈 **회로 함수** $\mathbf H(\omega)$가 이 둘을 한꺼번에 담고, $\omega$에 따라 어떻게 변하는지가 **주파수 응답**입니다. 가장 단순한 예인 **1차 저역 통과 필터** $H_0/(1+j\omega/\omega_0)$에서 직류 이득과 반전력 주파수를 정의하고, 연산 증폭기로 만드는 법을 봅니다. 이득을 **데시벨**로, 주파수를 로그 눈금으로 그리면 곱이 합이 되어 회로 함수를 상수, $j\omega$, **영점**, **극점**, **복소 극점** 인수로 쪼개 각각의 점근선을 더하기만 하면 됩니다. 이것이 **보드 선도**이고, 거꾸로 선도의 꺾이는 점에서 회로 소자 값을 정할 수도 있습니다.`,
    goals: [
      R`이득, 위상 변이, 회로 함수를 정의하고 간단한 회로의 $\mathbf H(\omega)$를 구할 수 있다`,
      R`1차 저역 통과 필터의 직류 이득, 반전력 주파수, 위상 범위를 구하고 연산 증폭기 회로로 설계할 수 있다`,
      R`데시벨과 로그 주파수 축을 쓰고, 1차 인수의 점근선과 모서리 주파수에서의 오차를 말할 수 있다`,
      R`상수, $j\omega$, 영점, 극점 인수의 점근선을 더해 보드 크기·위상 선도를 그릴 수 있다`,
      R`점근 보드 선도의 기울기 변화에서 회로 함수와 소자 값을 거꾸로 정할 수 있다`,
      R`2차 저역 통과 인수의 점근선과 감쇠비에 따른 봉우리를 설명할 수 있다`,
    ],
    sections: [
      { k: '13.2', src: 'Dorf 13.2 · 강의 슬라이드 12–15', title: '이득, 위상 변이, 회로 함수', body: R`
선형 회로에 $v_{\text{in}}(t)=A\cos\omega t$를 넣으면 정상상태 출력은 **같은 주파수**의 정현파 $v_{\text{out}}(t)=B\cos(\omega t+\theta)$입니다. 진폭과 위상만 달라지므로 두 수로 입출력 관계를 다 말할 수 있습니다. 이 두 수가 주파수에 따라 어떻게 바뀌는지가 **주파수 응답**(frequency response)이고, 주파수를 바꾸며 출력의 진폭과 위상을 예측하는 도구를 만드는 것이 이 단원의 목표입니다.

:::def 이득과 위상 변이
- **이득**(gain): 출력 진폭과 입력 진폭의 비 $B/A$
- **위상 변이**(phase shift): 출력 위상 − 입력 위상 $=\theta$. $\theta>0$이면 출력이 입력보다 **앞서고**(phase lead), $\theta<0$이면 **늦습니다**(phase lag).
:::

페이저로 쓰면 이 둘이 한 복소수의 크기와 각이 됩니다.

:::key 회로 함수
입력 페이저 $\mathbf X(\omega)$, 출력 페이저 $\mathbf Y(\omega)$에 대해
$$\mathbf H(\omega)=\frac{\mathbf Y(\omega)}{\mathbf X(\omega)},\qquad\text{이득}=\lvert\mathbf H(\omega)\rvert,\qquad\text{위상 변이}=\angle\mathbf H(\omega)=\angle\mathbf Y-\angle\mathbf X$$
:::

$\mathbf H$는 회로만으로 정해지고 입력의 크기와 무관합니다. 입력이 전압이고 출력이 전압이면 단위가 없고, 출력이 전류이면 어드미턴스 단위가 됩니다. 페이저와 임피던스로 푸는 방법은 9단원[[ch09|페이저 회로 해석: 소자를 임피던스로 바꾸고 KCL, KVL을 복소수로 푸는 방법.]]과 같습니다.

:::fig c11OpLp
:::

:::ex 예제 1 (반전 증폭기형 회로, 강의 슬라이드 13–14)
위 회로에서 $\mathbf H=\mathbf V_{\text{out}}/\mathbf V_{\text{in}}$을 구하고, $R_1=5\,\mathrm k\Omega$, $R_2=50\,\mathrm k\Omega$, $C=2$ nF, $v_{\text{in}}=\cos6283t$ V일 때 출력을 구하라.
---
반전 입력 단자는 가상 접지[[ch05|이상적 연산 증폭기: 두 입력 단자의 전압이 같고 입력 전류가 0.]]이므로 그 노드의 KCL은
$$\frac{\mathbf V_{\text{in}}}{R_1}+\frac{\mathbf V_{\text{out}}}{R_2}+j\omega C\,\mathbf V_{\text{out}}=0\ \Rightarrow\ \mathbf H(\omega)=\frac{-R_2}{R_1+j\omega CR_1R_2}=\frac{-R_2/R_1}{1+j\omega CR_2}$$
$\omega CR_2=6283\times2\times10^{-9}\times5\times10^4=0.6283$이므로
$$\lvert\mathbf H\rvert=\frac{10}{\sqrt{1+0.6283^2}}=8.47,\qquad\angle\mathbf H=180^\circ-\tan^{-1}0.6283=180^\circ-32.1^\circ=147.9^\circ$$
$v_{\text{out}}=8.47\cos(6283t+148^\circ)$ V. 출력이 $148^\circ$ 앞섭니다. 분자의 음수 부호가 $180^\circ$를, 분모가 $-32.1^\circ$를 줍니다.
:::

:::fig c11Div
:::

:::ex 예제 2 (영점과 극점 찾기, 강의 예제 13.2-1)
위 회로의 회로 함수를 $\mathbf H(\omega)=\dfrac{1+j\omega/z}{1+j\omega/p}$ 꼴로 쓸 때 $z$와 $p$는?
---
출력은 $16\,\mathrm k\Omega$과 $C$의 직렬 임피던스에 걸리는 분압이므로
$$\mathbf H=\frac{R_2+\frac1{j\omega C}}{R_1+R_2+\frac1{j\omega C}}=\frac{1+j\omega CR_2}{1+j\omega C(R_1+R_2)}$$
(분자·분모에 $j\omega C$를 곱함). 따라서
$$z=\frac1{CR_2}=\frac1{0.23\times10^{-6}\times16000}=271.7\ \mathrm{rad/s},\qquad p=\frac1{C(R_1+R_2)}=\frac1{0.23\times10^{-6}\times24000}=181.2\ \mathrm{rad/s}$$
검산: $\omega\to0$이면 $C$가 개방이라 $\mathbf H\to1$, $\omega\to\infty$면 $C$가 단락이라 $\mathbf H\to p/z=16/24=2/3$으로 저항 분압과 같습니다.
:::

:::warn 위상 변이는 360°마다 같은 값
$+148^\circ$ 앞섬은 $-212^\circ$ 늦음과 같은 파형입니다. 관례대로 $-180^\circ<\theta\le180^\circ$ 범위로 적되, 보드 위상 선도에서는 곡선이 끊기지 않도록 범위를 넘어 이어 그리기도 합니다.
:::
` },
      { k: '13.2b', src: 'Dorf 13.2 · 강의 슬라이드 16–17', title: '1차 저역 통과 필터', body: R`
예제 1의 회로 함수는 낮은 주파수에서는 이득이 $R_2/R_1$이고, 주파수가 높아지면 커패시터가 귀환 저항을 단락시켜 이득이 0으로 줄어듭니다. 낮은 주파수만 통과시키는 이런 회로가 **저역 통과 필터**(low-pass filter)이고, 분모가 $j\omega$의 1차식이면 1차입니다.

:::key 1차 저역 통과 필터
$$\mathbf H(\omega)=\frac{H_0}{1+j\omega/\omega_0},\qquad\lvert\mathbf H\rvert=\frac{\lvert H_0\rvert}{\sqrt{1+(\omega/\omega_0)^2}},\qquad\angle\mathbf H=\angle H_0-\tan^{-1}\frac{\omega}{\omega_0}$$
- **직류 이득** $\lvert H_0\rvert$ ($\omega\to0$)
- **반전력 주파수** $\omega_0$: 이득이 직류 이득의 $1/\sqrt2$, 곧 출력 전력이 절반이 되는 주파수
- 위상 변이: $H_0>0$이면 $0^\circ$에서 $-90^\circ$까지, $H_0<0$이면 $180^\circ$에서 $90^\circ$까지
:::

$\omega=\omega_0$에서 $\lvert1+j\rvert=\sqrt2$이므로 이득이 $\lvert H_0\rvert/\sqrt2$이고, 전력은 진폭의 제곱에 비례하므로 절반이 됩니다. 이 주파수를 다음 절에서는 보드 선도의 **모서리 주파수**[[ch11:13.3|모서리 주파수: 보드 크기 선도의 두 점근선이 만나는 주파수.]]로 다시 만납니다.

### 연산 증폭기로 만드는 두 가지 회로
| 위상 변이 | 회로 | 설계식 |
|---|---|---|
| $90^\circ$–$180^\circ$ | 반전 증폭기의 귀환 저항 $R_2$에 $C$를 병렬로 | $H_0=-\dfrac{R_2}{R_1}$, $\omega_0=\dfrac1{R_2C}$ |
| $-90^\circ$–$0^\circ$ | $R_1$–($R_2\parallel C$) 분압 뒤에 비반전 증폭기($R_3$, $R_4$) | $H_0=\dfrac{R_2}{R_1+R_2}\Big(1+\dfrac{R_3}{R_4}\Big)$, $\omega_0=\dfrac{R_1+R_2}{R_1R_2C}$ |

둘째 회로는 $R_1$, $R_2$, $C$가 만드는 분압 $\dfrac{R_2}{R_1+R_2+j\omega CR_1R_2}$에 비반전 증폭기 이득 $1+R_3/R_4$[[ch05|비반전 증폭기: 이득 1 + R_f/R_1, 입력과 출력의 위상이 같음.]]를 곱한 것입니다. 증폭기의 입력 전류가 0이라 분압 회로에 부하가 걸리지 않으므로 두 부분을 그냥 곱할 수 있습니다.

:::ex 예제 1 (설계)
$C=0.1\ \mu$F를 써서 $H_0=-5$, $\omega_0=1000$ rad/s인 반전형 1차 저역 통과 필터를 설계하라. $\omega=2000$ rad/s에서 이득과 위상 변이는?
---
$\omega_0=1/(R_2C)$에서 $R_2=\dfrac1{1000\times10^{-7}}=10\,\mathrm k\Omega$, $R_2/R_1=5$에서 $R_1=2\,\mathrm k\Omega$.
$\omega=2\omega_0$에서 $\lvert\mathbf H\rvert=\dfrac5{\sqrt{1+4}}=\sqrt5=2.24$, $\angle\mathbf H=180^\circ-\tan^{-1}2=180^\circ-63.4^\circ=116.6^\circ$.
:::

:::warn 반전력 주파수에서 이득은 절반이 아니다
$\omega_0$에서 **전력**이 절반이고 이득(진폭비)은 $1/\sqrt2\approx0.707$배입니다. 이득이 절반이 되는 곳은 $\sqrt{1+(\omega/\omega_0)^2}=2$, 곧 $\omega=\sqrt3\,\omega_0$입니다.
:::
` },
      { k: '13.3', src: 'Dorf 13.3 · 강의 슬라이드 18–21', title: '데시벨과 보드 선도: 1차 저역 통과 필터', body: R`
이득은 주파수에 따라 몇 자릿수씩 변하고, 관심 있는 주파수도 몇 자릿수에 걸쳐 있습니다. 그래서 **이득은 데시벨로, 주파수는 로그 눈금으로** 그립니다. 이렇게 그린 이득과 위상의 그래프 한 쌍이 **보드 선도**(Bode plot)입니다.

:::def 데시벨
두 전력의 비를 상용로그로 나타낸 $\log_{10}(P_1/P_2)$의 단위가 벨(bel)이고, 그 10배가 데시벨(dB)입니다. 전력은 전압 진폭의 제곱에 비례하므로 회로 함수의 크기 $H=\lvert\mathbf H\rvert$는
$$\text{로그 이득}=20\log_{10}H\ \ [\mathrm{dB}]$$
로 나타냅니다.
:::

| $H$ | 0.01 | 0.1 | 0.5 | $1/\sqrt2$ | 1 | 2 | 10 | 100 |
|---|---|---|---|---|---|---|---|---|
| $20\log_{10}H$ [dB] | $-40$ | $-20$ | $-6.02$ | $-3.01$ | $0$ | $6.02$ | $20$ | $40$ |

곱은 합이 되고($20\log(ab)=20\log a+20\log b$), 10배는 $+20$ dB, 2배는 $+6.02$ dB, 역수는 부호만 바뀝니다. 주파수 축에서 10배 간격을 **디케이드**(decade), 2배 간격을 **옥타브**(octave)라 하고, 기울기는 dB/decade로 적습니다. $20$ dB/decade는 $6.02$ dB/octave와 같습니다.

### 1차 저역 통과 필터의 보드 선도
$\mathbf H=\dfrac1{1+j\omega/\omega_0}$이면 $20\log_{10}H=-10\log_{10}\big(1+(\omega/\omega_0)^2\big)$입니다.
- $\omega\ll\omega_0$: $1+(\omega/\omega_0)^2\approx1$이라 $0$ dB인 수평선
- $\omega\gg\omega_0$: $\approx(\omega/\omega_0)^2$이라 $20\log\omega_0-20\log\omega$. 가로축이 $\log\omega$이므로 **기울기 $-20$ dB/decade인 직선**

두 직선(점근선)은 $\omega=\omega_0$에서 만납니다. 이 주파수가 **모서리 주파수**(corner frequency)입니다.

:::key 1차 인수의 점근선
$\dfrac1{1+j\omega/\omega_0}$의 크기는 $\omega_0$까지 0 dB, 그 뒤 $-20$ dB/decade인 꺾은선으로 근사합니다. 실제 곡선과의 차이는 모서리 주파수에서 가장 커서 $-3.01$ dB이고, 한 옥타브 떨어진 $\omega_0/2$, $2\omega_0$에서는 $-0.97$ dB입니다. 위상은 $\omega_0$에서 $-45^\circ$이고, $0.1\omega_0$ 이하 $0^\circ$, $10\omega_0$ 이상 $-90^\circ$, 그 사이 $-45^\circ$/decade 직선으로 근사합니다(최대 오차 $5.7^\circ$).
:::

:::fig c11LpBode
:::

:::ex 예제 1
$\mathbf H=\dfrac{10}{1+j\omega/200}$의 크기를 $\omega=20$, $200$, $2000$ rad/s에서 점근선과 실제 값으로 비교하라. 위상은?
---
직류 이득 $20\log10=20$ dB, 모서리 200 rad/s.
| $\omega$ [rad/s] | 점근선 [dB] | 실제 [dB] | 위상 |
|---|---|---|---|
| 20 | 20 | $20-10\log1.01=19.96$ | $-5.71^\circ$ |
| 200 | 20 | $20-3.01=16.99$ | $-45^\circ$ |
| 2000 | $20-20=0$ | $20-10\log101=-0.04$ | $-84.29^\circ$ |

모서리에서 한 디케이드만 떨어져도 점근선이 실제 값과 거의 같습니다.
:::

:::tip 로그 축 읽기
가로축의 한 칸이 10배이므로 $\omega_0$와 $10\omega_0$ 사이의 한가운데는 $5\omega_0$가 아니라 $\sqrt{10}\,\omega_0\approx3.16\omega_0$입니다. 그래프에서 값을 읽을 때는 $\log_{10}\omega$의 비율로 위치를 셉니다.
:::
` },
      { k: '13.3b', src: 'Dorf 13.3 · 강의 슬라이드 22–24', title: '영점과 극점: 인수별 점근선을 더해 그리기', body: R`
로그를 쓰면 곱이 합이 된다는 것이 보드 선도의 힘입니다. 회로 함수를 1차 인수의 곱과 몫으로 쓰면, 크기(dB)와 위상이 모두 **인수별 값의 합**이 됩니다.

:::fig c11Rl
:::

:::ex 예제 1 (RL 회로, 강의 슬라이드 22–23)
위 회로에서 $R_s=30\,\Omega$, $R=10\,\Omega$, $L=10$ mH이다. $\mathbf H=\mathbf V_o/\mathbf V_s$를 인수로 쓰고 점근 크기 선도와 최대 위상을 구하라.
---
분압으로
$$\mathbf H=\frac{R+j\omega L}{R_s+R+j\omega L}=\frac{R}{R+R_s}\cdot\frac{1+j\omega L/R}{1+j\omega L/(R+R_s)}=k\,\frac{1+j\omega/\omega_1}{1+j\omega/\omega_2}$$
$k=\lim_{\omega\to0}H=0.25$($-12.04$ dB)는 저주파 이득, $\omega_1=R/L=1000$ rad/s는 분자의 **영점**(zero), $\omega_2=(R+R_s)/L=4000$ rad/s는 분모의 **극점**(pole)입니다.
$$20\log H\approx\begin{cases}20\log k=-12.04\ \mathrm{dB} & \omega<\omega_1\\ 20\log k+20\log(\omega/\omega_1) & \omega_1<\omega<\omega_2\ (+20\ \mathrm{dB/decade})\\ 20\log k+20\log(\omega_2/\omega_1)=0\ \mathrm{dB} & \omega>\omega_2\end{cases}$$
고주파에서 0 dB인 것은 $L$이 개방되어 $v_o=v_s$이기 때문입니다. 위상은 $\phi=\tan^{-1}(\omega/\omega_1)-\tan^{-1}(\omega/\omega_2)$로, 두 모서리의 기하 평균 $\omega_m=\sqrt{\omega_1\omega_2}=2000$ rad/s에서 최대 $\tan^{-1}2-\tan^{-1}0.5=36.87^\circ$입니다.
:::

:::key 인수의 합으로 그리기
$$\mathbf H(j\omega)=K\,\frac{(1+j\omega/z_1)(1+j\omega/z_2)\cdots}{(j\omega)^N(1+j\omega/p_1)(1+j\omega/p_2)\cdots}$$
이면
$$20\log\lvert\mathbf H\rvert=20\log\lvert K\rvert+\sum_i20\log\lvert1+j\omega/z_i\rvert-20N\log\omega-\sum_i20\log\lvert1+j\omega/p_i\rvert$$
이고 위상도 $\angle K+\sum\tan^{-1}(\omega/z_i)-N\cdot90^\circ-\sum\tan^{-1}(\omega/p_i)$로 더해집니다.
:::

| 인수 | 크기의 점근선 | 위상 |
|---|---|---|
| 상수 $K$ | $20\log\lvert K\rvert$ 수평선 | $0^\circ$ ($K>0$) 또는 $180^\circ$ |
| $j\omega$ | $+20$ dB/decade, $\omega=1$에서 0 dB | $+90^\circ$ |
| $1/(j\omega)$ | $-20$ dB/decade, $\omega=1$에서 0 dB | $-90^\circ$ |
| 영점 $1+j\omega/z$ | $z$까지 0 dB, 그 뒤 $+20$ dB/decade | $0^\circ\to+90^\circ$ ($z$에서 $45^\circ$) |
| 극점 $1/(1+j\omega/p)$ | $p$까지 0 dB, 그 뒤 $-20$ dB/decade | $0^\circ\to-90^\circ$ ($p$에서 $-45^\circ$) |

그리는 순서는 이렇습니다. 모서리 주파수를 작은 것부터 늘어놓고, 가장 낮은 주파수의 점근선(상수와 $(j\omega)^{\pm N}$)에서 출발해 영점을 지날 때마다 기울기에 $+20$, 극점을 지날 때마다 $-20$ dB/decade를 더합니다.

:::ex 예제 2 (강의 슬라이드 24)
$\mathbf H(j\omega)=k\dfrac{1+j\omega/0.1}{j\omega\,(1+j\omega/5)}$, $k=\sqrt{10}$의 점근 크기 선도를 그려라.
---
$20\log k=10$ dB. 모서리는 영점 0.1, 극점 5 rad/s입니다.
- $\omega<0.1$: $10-20\log\omega$. $\omega=0.01$에서 50 dB, $\omega=0.1$에서 30 dB, 기울기 $-20$
- $0.1<\omega<5$: 영점이 $+20$을 더해 기울기 0, 30 dB로 평평
- $\omega>5$: 극점이 $-20$을 더해 다시 $-20$ dB/decade. $\omega=50$에서 10 dB, $500$에서 $-10$ dB

실제 크기는 모서리 0.1과 5에서 점근선과 약 3 dB 차이가 나서 각각 33.01 dB, 26.99 dB입니다.
:::

:::fig c11Combo
:::

:::note 고역 통과 필터도 같은 방법으로
$\mathbf H=\dfrac{j\omega/\omega_0}{1+j\omega/\omega_0}$(예: 직렬 $C$ 뒤 $R$ 양단을 출력으로 한 $RC$ 회로, $\omega_0=1/RC$)는 $\omega_0$에서 0 dB를 지나는 $+20$ dB/decade 직선과 $\omega_0$의 극점을 더한 것입니다. 그래서 $\omega_0$ 아래에서는 $+20$ dB/decade로 오르고 위에서는 0 dB로 평평한 **1차 고역 통과** 선도가 되고, 위상은 $+90^\circ$에서 $0^\circ$로 내려옵니다($\omega_0$에서 $-3.01$ dB, $+45^\circ$).
:::

:::warn 인수를 정규화한 뒤 상수를 읽는다
모서리 인수는 반드시 $1+j\omega/\omega_c$ 꼴(상수항 1)로 맞춘 뒤 남는 상수를 $K$로 읽습니다. $(\omega_c+j\omega)$ 꼴로 두면 $\omega_c$가 상수에 섞여 높이가 틀립니다. 또 $j\omega$ 인수의 0 dB 점은 모서리가 아니라 $\omega=1$ rad/s입니다.
:::
` },
      { k: '13.3c', src: 'Dorf 13.3 · 강의 슬라이드 25', title: '보드 선도에서 회로 정하기', body: R`
점근 크기 선도는 기울기가 바뀌는 곳마다 영점이나 극점이 하나 있다는 뜻이므로, 그래프에서 회로 함수를 거꾸로 읽어 낼 수 있습니다. 기울기가 $+20$ dB/decade만큼 바뀌면 영점, $-20$만큼 바뀌면 극점입니다. 가장 낮은 주파수에서의 기울기는 $(j\omega)^{\pm N}$ 인수의 개수를 알려 줍니다.

:::fig c11Ex132
:::

:::ex 예제 1 (강의 예제 13.3-2)
위 회로의 점근 크기 선도는 $\omega<80$ rad/s에서 $-20$ dB/decade, $80<\omega<500$에서 $-40$ dB/decade, $\omega>500$에서 다시 $-20$ dB/decade이고, $\omega=80$에서 15.9 dB이다. $C_1$, $C_2$를 정하라.
---
**1. 그래프에서 회로 함수.** 저주파 기울기 $-20$은 $1/(j\omega)$ 하나, 80에서 $-20$만큼 꺾이므로 극점 80, 500에서 $+20$만큼 꺾이므로 영점 500입니다.
$$\mathbf H(\omega)=\frac{k}{j\omega}\cdot\frac{1+j\omega/500}{1+j\omega/80}$$
$\omega=80$에서 점근선 값은 $20\log(k/80)=15.9$이므로 $k=80\times10^{15.9/20}=499\approx500$. (검산: 500에서 $15.9-40\log_{10}(500/80)=-15.9$ dB로 그래프와 맞음)

**2. 회로에서 회로 함수.** $+$ 입력의 전압은 $125\,\mathrm k\Omega$과 $C_1$의 분압 $\dfrac{\mathbf V_i}{1+j\omega C_1(125\times10^3)}$이고, 비반전 증폭기의 이득은 $1+\dfrac{1/(j\omega C_2)}{10^4}=\dfrac{1+j\omega C_2(10^4)}{j\omega C_2(10^4)}$이므로
$$\mathbf H=\frac1{C_2(10^4)}\cdot\frac{1+j\omega C_2(10^4)}{j\omega\big(1+j\omega C_1(125\times10^3)\big)}$$

**3. 비교.** 영점: $\dfrac1{C_2(10^4)}=500$에서 $C_2=0.2\ \mu$F, 이때 $k=500$도 맞습니다. 극점: $\dfrac1{C_1(125\times10^3)}=80$에서 $C_1=0.1\ \mu$F.
:::

:::tip 기울기 변화로 인수 세기
| 기울기 변화 [dB/decade] | 뜻 |
|---|---|
| $-20$ | 실수 극점 하나 |
| $+20$ | 실수 영점 하나 |
| $-40$ | 겹친 극점 또는 복소 극점 한 쌍(다음 절) |

선도의 높이는 상수 $k$ 하나만 정하므로, 한 점의 값만 알면 됩니다.
:::
` },
      { k: '13.3d', src: 'Dorf 13.3 · 강의 슬라이드 26–29', title: '복소 극점과 여러 인수가 섞인 회로 함수', body: R`
분모에 $(j\omega)^2$이 있는 2차 인수가 실수 1차 인수 둘로 나뉘지 않으면, 곧 극점이 복소수이면 그 인수를 따로 다룹니다. $RLC$ 회로의 부족감쇠 응답[[ch08|부족감쇠 응답: 감쇠비가 1보다 작은 2차 회로의 감쇠 진동.]]과 같은 성질이 주파수 응답에서는 모서리 주파수 근처의 **봉우리**로 나타납니다.

:::key 2차 저역 통과 인수
$$\mathbf H(\omega)=\frac{k\,\omega_0^2}{(j\omega)^2+j2\zeta\omega_0\omega+\omega_0^2}=\frac{k}{1-(\omega/\omega_0)^2+j2\zeta\,\omega/\omega_0}$$
$k$는 직류 이득, $\omega_0$는 모서리 주파수, $\zeta$는 감쇠비입니다. $k=1$이면
- 크기의 점근선: $\omega<\omega_0$에서 0 dB, $\omega>\omega_0$에서 $40\log\omega_0-40\log\omega$, 곧 **$-40$ dB/decade**
- $\omega=\omega_0$에서 실제 크기 $\lvert\mathbf H\rvert=\dfrac1{2\zeta}$, 위상 $-90^\circ$ (위상은 $0^\circ\to-180^\circ$)
- $\zeta<1/\sqrt2$이면 크기가 1보다 큰 봉우리가 생기고, 최댓값은 $\dfrac1{2\zeta\sqrt{1-\zeta^2}}$
:::

$\zeta$가 작을수록 점근선과 실제 곡선의 차이가 커서 $\zeta=0.1$이면 $\omega_0$에서 $20\log5=13.98$ dB나 위에 있습니다. $\zeta=0.5$에서는 $\omega_0$에서 정확히 0 dB, $\zeta=0.707$에서는 1차 인수처럼 $-3.01$ dB입니다. 그래서 복소 극점은 점근선만으로는 부족하고 $\omega_0$ 근처를 $1/(2\zeta)$로 고쳐 그립니다.

:::fig c11Peak
:::

:::ex 예제 1 (강의 예제 13.3-5)
$$\mathbf H(\omega)=\frac{5(1+0.1j\omega)}{j\omega(1+0.5j\omega)\Big[1+0.6\Big(\dfrac{j\omega}{50}\Big)+\Big(\dfrac{j\omega}{50}\Big)^2\Big]}$$
의 점근 크기 선도를 구하라.
---
인수를 정리하면 상수 $5$($13.98$ dB), $1/(j\omega)$, 영점 $1+j\omega/10$, 극점 $1+j\omega/2$, 그리고 $\omega_0=50$인 2차 인수입니다. 2차 인수는 $2\zeta/\omega_0=0.6/50$에서 $\zeta=0.3$이라 복소 극점입니다.

| 구간 [rad/s] | 기울기 [dB/decade] | 끝점의 값 |
|---|---|---|
| $\omega<2$ | $-20$ ($1/j\omega$) | $\omega=1$에서 13.98 dB, $\omega=2$에서 7.96 dB |
| $2<\omega<10$ | $-40$ (극점 2 추가) | $\omega=10$에서 $7.96-40\log5=-20.0$ dB |
| $10<\omega<50$ | $-20$ (영점 10 추가) | $\omega=50$에서 $-20-20\log5=-33.98$ dB |
| $\omega>50$ | $-60$ (2차 인수 추가) | $\omega=500$에서 $-93.98$ dB |

$\omega=50$에서 2차 인수만 보면 $\zeta=0.3$ 때문에 실제 크기가 점근선보다 $20\log\frac1{0.6}=4.4$ dB 높고, 다른 인수의 영향까지 넣어 정확히 계산하면 $-29.38$ dB(점근선보다 4.6 dB 위)입니다.
:::

:::warn 2차 인수의 기울기는 −40, 위상은 −180까지
2차 인수 하나는 1차 극점 두 개 몫입니다. 기울기를 $-20$으로 세거나 위상을 $-90^\circ$에서 멈추면 그 뒤의 선도가 모두 틀립니다. 또 $\zeta$가 작을 때 위상은 $\omega_0$ 근처에서 거의 계단처럼 $180^\circ$ 바뀌므로 $0.1\omega_0$–$10\omega_0$ 직선 근사가 맞지 않습니다.
:::
` },
    ],
    problems: [
      { sec: '13.2', type: 'mc', lv: 1, q: R`어떤 회로에 $v_{\text{in}}=2\cos1000t$ V를 넣었더니 출력이 $v_{\text{out}}=6\cos(1000t-30^\circ)$ V였다. 이 주파수에서 이득과 위상 변이는?`,
        choices: [R`이득 3, 위상 변이 $-30^\circ$ (출력이 늦음)`, R`이득 3, 위상 변이 $+30^\circ$ (출력이 앞섬)`, R`이득 $1/3$, 위상 변이 $-30^\circ$`, R`이득 6, 위상 변이 $-30^\circ$`], ans: 0,
        sol: R`이득은 진폭비 $6/2=3$, 위상 변이는 출력 위상 − 입력 위상 $=-30^\circ-0^\circ=-30^\circ$이므로 출력이 늦습니다.` },
      { sec: '13.2', type: 'num', lv: 2, q: R`전압원 $v_i$에 $10\,\mathrm k\Omega$ 저항이 직렬로 있고, 그 뒤에 $10\,\mathrm k\Omega$ 저항과 $0.1\ \mu$F 커패시터의 직렬 연결이 접지로 이어져 있다. 출력은 이 직렬 연결 양단의 전압이다. $\mathbf H=\dfrac{1+j\omega/z}{1+j\omega/p}$로 쓸 때 $p$는 몇 rad/s인가?`, ans: '500', ansTex: R`500`,
        sol: R`강의 예제 13.2-1과 같은 구조이므로 $\mathbf H=\dfrac{1+j\omega CR_2}{1+j\omega C(R_1+R_2)}$. $p=\dfrac1{C(R_1+R_2)}=\dfrac1{10^{-7}\times2\times10^4}=500$ rad/s. (영점은 $z=1/(CR_2)=1000$ rad/s)` },
      { sec: '13.2b', type: 'num', lv: 2, q: R`반전 증폭기의 귀환 저항 $R_2$에 $C=50$ nF를 병렬로 달아 $H_0=-20$, $\omega_0=2000$ rad/s인 1차 저역 통과 필터를 만든다. 입력 저항 $R_1$은 몇 $\Omega$인가?`, ans: '500', ansTex: R`500`,
        sol: R`$\omega_0=\dfrac1{R_2C}$에서 $R_2=\dfrac1{2000\times50\times10^{-9}}=10\,\mathrm k\Omega$. $\lvert H_0\rvert=R_2/R_1=20$에서 $R_1=500\,\Omega$.` },
      { sec: '13.2b', type: 'num', lv: 1, q: R`$\mathbf H=\dfrac{10}{1+j\omega/\omega_0}$의 이득은 $\omega=2\omega_0$에서 얼마인가?`, ans: '10/sqrt(5)', ansTex: R`2\sqrt5\approx4.47`,
        sol: R`$\lvert\mathbf H\rvert=\dfrac{10}{\sqrt{1+2^2}}=\dfrac{10}{\sqrt5}=2\sqrt5\approx4.47$.` },
      { sec: '13.2b', type: 'mc', lv: 2, q: R`$\mathbf H=\dfrac{-4}{1+j\omega/500}$의 $\omega=500$ rad/s에서 이득과 위상 변이는?`,
        choices: [R`$2\sqrt2$, $135^\circ$`, R`$2$, $-45^\circ$`, R`$2\sqrt2$, $-45^\circ$`, R`$2$, $135^\circ$`], ans: 0,
        sol: R`반전력 주파수이므로 이득은 $4/\sqrt2=2\sqrt2$. 위상은 $\angle(-4)-\tan^{-1}1=180^\circ-45^\circ=135^\circ$. $H_0<0$이면 위상이 $180^\circ$에서 $90^\circ$ 사이에 있습니다.` },
      { sec: '13.3', type: 'mc', lv: 1, q: R`회로 함수의 크기가 $H=0.01$일 때 로그 이득은?`,
        choices: [R`$-20$ dB`, R`$-40$ dB`, R`$-2$ dB`, R`$-100$ dB`], ans: 1,
        sol: R`$20\log_{10}0.01=20\times(-2)=-40$ dB. 전력비였다면 $10\log_{10}$을 써서 $-20$ dB였을 것입니다.` },
      { sec: '13.3', type: 'num', lv: 2, q: R`$\mathbf H=\dfrac1{1+j\omega/\omega_0}$의 $\omega=3\omega_0$에서 **실제** 크기는 몇 dB인가?`, ans: '-10', ansTex: R`-10`,
        sol: R`$20\log\dfrac1{\sqrt{1+9}}=-10\log10=-10$ dB. 점근선 값 $-20\log3=-9.54$ dB와 0.46 dB 차이입니다.` },
      { sec: '13.3', type: 'open', lv: 2, q: R`$\mathbf H=\dfrac{100}{1+j\omega/50}$의 보드 선도에 대해 (a) 점근 크기 선도를 말로 설명하고 (b) $\omega=5$, $50$, $500$ rad/s에서 점근선 값, 실제 크기, 위상을 구하라.`,
        sol: R`(a) 직류 이득 $20\log100=40$ dB. $\omega<50$에서 40 dB 수평선, $\omega>50$에서 $-20$ dB/decade 직선입니다.
(b)
| $\omega$ | 점근선 | 실제 | 위상 |
|---|---|---|---|
| 5 | 40 dB | $40-10\log1.01=39.96$ dB | $-5.71^\circ$ |
| 50 | 40 dB | $40-3.01=36.99$ dB | $-45^\circ$ |
| 500 | 20 dB | $40-10\log101=19.96$ dB | $-84.29^\circ$ |` },
      { sec: '13.3b', type: 'num', lv: 2, q: R`$\mathbf H=\dfrac{20(1+j\omega/2)}{j\omega(1+j\omega/100)}$의 점근 크기 선도에서 $\omega=10$ rad/s의 값은 몇 dB인가?`, ans: '20', ansTex: R`20`,
        sol: R`$\omega<2$에서는 $20/\omega$이므로 $\omega=2$에서 $20\log10=20$ dB. 영점 2를 지나면 $1/j\omega$의 $-20$과 영점의 $+20$이 상쇄되어 $\omega=100$까지 20 dB로 평평합니다. 따라서 $\omega=10$에서 20 dB. (실제 크기는 20.13 dB)` },
      { sec: '13.3b', type: 'mc', lv: 2, q: R`$\mathbf H=\dfrac{100(1+j\omega/10)}{(j\omega)^2(1+j\omega/1000)}$의 점근 크기 선도에서 $\omega>1000$ rad/s의 기울기는?`,
        choices: [R`$-20$ dB/decade`, R`$-40$ dB/decade`, R`$-60$ dB/decade`, R`$0$ dB/decade`], ans: 1,
        sol: R`저주파에서 $(j\omega)^2$로 $-40$, 영점 10에서 $+20$이 더해져 $-20$, 극점 1000에서 $-20$이 더해져 $-40$ dB/decade입니다. 고주파에서 분자는 $\omega^1$, 분모는 $\omega^3$로 자라므로 $-40$과 맞습니다.` },
      { sec: '13.3b', type: 'open', lv: 3, q: R`아래 $RL$ 회로에서 $R_s=90\,\Omega$, $R=10\,\Omega$, $L=5$ mH이다. (a) $\mathbf H=\mathbf V_o/\mathbf V_s$를 $k\dfrac{1+j\omega/\omega_1}{1+j\omega/\omega_2}$ 꼴로 쓰고 $k$, $\omega_1$, $\omega_2$를 구하라. (b) 점근 크기 선도를 설명하라. (c) 위상이 최대가 되는 주파수와 최대 위상을 구하라.

:::fig c11Rl bare
:::`,
        sol: R`(a) $\mathbf H=\dfrac{R+j\omega L}{R+R_s+j\omega L}$에서 $k=\dfrac{R}{R+R_s}=0.1$, $\omega_1=R/L=2000$ rad/s, $\omega_2=(R+R_s)/L=20000$ rad/s.
(b) $\omega<2000$에서 $20\log0.1=-20$ dB, $2000<\omega<20000$에서 $+20$ dB/decade로 올라, $\omega>20000$에서 $-20+20\log10=0$ dB로 평평합니다(고주파에서 $L$이 개방되어 $v_o=v_s$).
(c) $\phi=\tan^{-1}(\omega/2000)-\tan^{-1}(\omega/20000)$을 미분하면 $\omega_m=\sqrt{\omega_1\omega_2}=6325$ rad/s에서 최대이고 $\phi_{\max}=\tan^{-1}\sqrt{10}-\tan^{-1}(1/\sqrt{10})=72.45^\circ-17.55^\circ=54.9^\circ$. 이때 크기는 $-10$ dB로 두 수평선의 한가운데입니다.`,
        rubric: R`- 분압으로 $\mathbf H$를 세우고 정규화해 $k=0.1$, $\omega_1=2000$, $\omega_2=20000$ (4점)
- 세 구간의 점근선과 고주파 0 dB의 이유 (3점)
- $\omega_m=\sqrt{\omega_1\omega_2}\approx6325$ rad/s, $\phi_{\max}\approx54.9^\circ$ (3점)` },
      { sec: '13.3c', type: 'num', lv: 2, q: R`강의 예제 13.3-2 회로에서 $10\,\mathrm k\Omega$을 $20\,\mathrm k\Omega$으로, $125\,\mathrm k\Omega$을 $250\,\mathrm k\Omega$으로 바꾸었다. 점근 크기 선도는 $-20$ dB/decade로 시작해 $\omega=100$ rad/s에서 $-40$으로, $\omega=250$ rad/s에서 다시 $-20$으로 꺾인다. $C_1$은 몇 nF인가?`, ans: '40', ansTex: R`40`,
        sol: R`$\mathbf H=\dfrac1{C_2R_a}\cdot\dfrac{1+j\omega C_2R_a}{j\omega(1+j\omega C_1R_b)}$($R_a=20\,\mathrm k\Omega$, $R_b=250\,\mathrm k\Omega$)입니다. 기울기가 $-20$만큼 꺾이는 100 rad/s가 극점이므로 $C_1=\dfrac1{100\times250\times10^3}=4\times10^{-8}$ F $=40$ nF. (영점 250에서 $C_2=\dfrac1{250\times2\times10^4}=0.2\ \mu$F)` },
      { sec: '13.3d', type: 'num', lv: 2, q: R`$\mathbf H=\dfrac{\omega_0^2}{(j\omega)^2+j2\zeta\omega_0\omega+\omega_0^2}$에서 $\zeta=0.2$일 때 $\omega=\omega_0$에서의 크기는 몇 dB인가?`, ans: '20*log10(2.5)', ansTex: R`20\log_{10}2.5\approx7.96`,
        sol: R`$\lvert\mathbf H(\omega_0)\rvert=\dfrac1{2\zeta}=2.5$이므로 $20\log2.5=7.96$ dB. 점근선(0 dB)보다 7.96 dB 높습니다.` },
      { sec: '13.3d', type: 'mc', lv: 2, q: R`2차 저역 통과 인수 $\dfrac{\omega_0^2}{(j\omega)^2+j2\zeta\omega_0\omega+\omega_0^2}$에 대한 설명으로 옳은 것은?`,
        choices: [R`$\zeta$에 관계없이 $\omega_0$에서 크기는 $-3.01$ dB이다`, R`$\zeta=0.5$이면 $\omega_0$에서 크기가 점근선과 같은 0 dB이다`, R`고주파 점근선의 기울기는 $-20$ dB/decade이다`, R`$\omega_0$에서 위상은 $\zeta$가 작을수록 $-180^\circ$에 가깝다`], ans: 1,
        sol: R`$\omega_0$에서 크기는 $1/(2\zeta)$라 $\zeta=0.5$이면 1, 곧 0 dB입니다. $-3.01$ dB는 $\zeta=0.707$일 때만, 기울기는 $-40$ dB/decade, $\omega_0$의 위상은 $\zeta$와 무관하게 $-90^\circ$입니다.` },
      { sec: '13.3d', type: 'open', lv: 3, q: R`$\mathbf H(\omega)=\dfrac{10(1+j\omega)}{j\omega(1+j0.5\omega)\big(1+j0.6(\omega/50)+(j\omega/50)^2\big)}$의 점근 크기 선도를 그리는 데 필요한 모서리 주파수, 구간별 기울기, $\omega=0.1$, $1$, $2$, $10$, $50$, $100$ rad/s에서의 점근선 값을 구하라. (강의 문제 P 13.3-27)`,
        sol: R`인수: 상수 10(20 dB), $1/j\omega$, 영점 1, 극점 2, $\omega_0=50$, $\zeta=0.3$인 2차 인수.
| 구간 | 기울기 [dB/decade] |
|---|---|
| $\omega<1$ | $-20$ |
| $1<\omega<2$ | $0$ |
| $2<\omega<50$ | $-20$ |
| $\omega>50$ | $-60$ |
값: $\omega=0.1$에서 $20\log(10/0.1)=40$ dB, $\omega=1$에서 20 dB, $\omega=2$에서 20 dB, $\omega=10$에서 $20-20\log5=6.02$ dB, $\omega=50$에서 $20-20\log25=-7.96$ dB, $\omega=100$에서 $-7.96-60\log2=-26.02$ dB. $\omega=50$ 근처의 실제 크기는 $\zeta=0.3$ 때문에 점근선보다 약 4.4 dB 높습니다.`,
        rubric: R`- 인수 분해와 모서리 주파수(1, 2, 50) 및 $\zeta=0.3$ (3점)
- 구간별 기울기 (3점)
- 여섯 주파수의 점근선 값 (3점)
- 복소 극점 근처 봉우리 언급 (1점)` },
    ],
  });
  EM.proofs.push(
    { ch: 'ch11', id: 'u11-lp', title: '1차 저역 통과 필터의 반전력 주파수와 위상', keys: ['1차 저역 통과 필터'],
      tags: 'first-order low-pass filter half-power frequency op amp 저역 통과 필터 반전력 주파수 연산 증폭기',
      stmt: R`$\mathbf H=H_0/(1+j\omega/\omega_0)$이면 $\omega_0$에서 이득이 직류 이득의 $1/\sqrt2$이고 출력 전력은 절반이다. 위상은 $\angle H_0$에서 $\angle H_0-90^\circ$까지 변한다. 반전 증폭기의 귀환 저항에 $C$를 병렬로 달면 $H_0=-R_2/R_1$, $\omega_0=1/(R_2C)$이다.`,
      body: R`
**이득.** $\lvert1+j\omega/\omega_0\rvert=\sqrt{1+(\omega/\omega_0)^2}$이므로 $\lvert\mathbf H\rvert=\lvert H_0\rvert/\sqrt{1+(\omega/\omega_0)^2}$. $\omega=0$에서 $\lvert H_0\rvert$, $\omega=\omega_0$에서 $\lvert H_0\rvert/\sqrt2$입니다. 출력이 저항 $R$에 걸리면 평균 전력은 $\tfrac12\lvert\mathbf V_{\text{out}}\rvert^2/R\propto\lvert\mathbf H\rvert^2$이므로 $\omega_0$에서 직류일 때의 절반입니다.

**위상.** $\angle\mathbf H=\angle H_0-\angle(1+j\omega/\omega_0)=\angle H_0-\tan^{-1}(\omega/\omega_0)$이고 $\tan^{-1}$은 $0$에서 $90^\circ$로 단조 증가합니다. $H_0>0$이면 $0^\circ\to-90^\circ$, $H_0<0$이면 $\angle H_0=180^\circ$라 $180^\circ\to90^\circ$입니다.

**회로.** 반전 입력 단자는 가상 접지($\mathbf V_-=0$)이고 연산 증폭기로 들어가는 전류가 0이므로 그 노드의 KCL은 $\dfrac{\mathbf V_{\text{in}}}{R_1}+\mathbf V_{\text{out}}\Big(\dfrac1{R_2}+j\omega C\Big)=0$. 정리하면
$$\mathbf H=-\frac{1}{R_1}\cdot\frac{R_2}{1+j\omega CR_2}=\frac{-R_2/R_1}{1+j\omega/(1/R_2C)}.$$`,
      note: R`일반적으로 반전 증폭기 이득 $-\mathbf Z_2/\mathbf Z_1$에 $\mathbf Z_2=R_2\parallel\frac1{j\omega C}$를 넣은 것과 같습니다.` },
    { ch: 'ch11', id: 'u11-asym', title: '1차 인수의 점근선과 모서리 주파수에서의 오차', keys: ['1차 인수의 점근선'],
      tags: 'Bode asymptote corner frequency 3 dB error slope 20 dB per decade 보드 점근선 모서리 주파수 오차',
      stmt: R`$20\log\lvert1/(1+j\omega/\omega_0)\rvert$는 $\omega\ll\omega_0$에서 0, $\omega\gg\omega_0$에서 기울기 $-20$ dB/decade의 직선에 다가가고, 두 점근선과의 차이는 $\omega_0$에서 최대 $3.01$ dB이다.`,
      body: R`
$u=\omega/\omega_0$, $x=\log_{10}u$로 두면 $G(x)=-10\log_{10}(1+10^{2x})$입니다.

**점근선.** $x\to-\infty$이면 $10^{2x}\to0$이라 $G\to0$. $x\to+\infty$이면 $G=-10\log_{10}\big(10^{2x}(1+10^{-2x})\big)=-20x-10\log_{10}(1+10^{-2x})\to-20x$이므로 기울기 $-20$ dB/decade, 그리고 $x=0$($\omega=\omega_0$)에서 0 dB를 지나는 직선입니다. 두 직선은 $\omega_0$에서 만납니다.

**오차.** 점근선을 $A(x)=\min(0,-20x)$라 하면 $x\le0$에서 $G-A=-10\log(1+10^{2x})$, $x\ge0$에서 $G-A=-10\log(1+10^{-2x})$로 $x$와 $-x$에서 같은 값입니다. 둘 다 $\lvert x\rvert$가 커질수록 0으로 줄므로 최대는 $x=0$에서 $-10\log2=-3.01$ dB입니다. $u=2$($x=0.301$)이면 $-10\log1.25=-0.97$ dB.

**위상.** $\phi=-\tan^{-1}u$는 $u=1$에서 $-45^\circ$이고 $u=0.1$, $10$에서 $-5.71^\circ$, $-84.29^\circ$이므로 $0.1\omega_0$–$10\omega_0$의 직선 근사 오차는 양 끝에서 $5.71^\circ$입니다.`,
      note: R`영점 $1+j\omega/z$는 같은 식의 부호를 바꾼 것이라 점근선은 $+20$ dB/decade, 오차는 $+3.01$ dB입니다.` },
    { ch: 'ch11', id: 'u11-sum', title: '보드 선도는 인수별 선도의 합이다', keys: ['인수의 합으로 그리기'],
      tags: 'Bode plot sum of factors logarithm product poles zeros 보드 선도 인수 합 로그 극점 영점',
      stmt: R`회로 함수가 인수의 곱과 몫 $\mathbf H=K\prod\mathbf F_i/\prod\mathbf G_j$이면 $20\log\lvert\mathbf H\rvert$와 $\angle\mathbf H$는 각 인수의 dB 값과 각을 더하고 뺀 것이다.`,
      body: R`
복소수의 곱은 크기가 곱해지고 각이 더해집니다. $\mathbf F=\lvert\mathbf F\rvert e^{j\angle\mathbf F}$로 쓰면
$$\mathbf H=K\frac{\prod_i\lvert\mathbf F_i\rvert}{\prod_j\lvert\mathbf G_j\rvert}\exp\Big(j\Big[\angle K+\sum_i\angle\mathbf F_i-\sum_j\angle\mathbf G_j\Big]\Big).$$
크기에 $20\log_{10}$을 취하면 $\log(ab)=\log a+\log b$, $\log(1/b)=-\log b$에 의해
$$20\log\lvert\mathbf H\rvert=20\log\lvert K\rvert+\sum_i20\log\lvert\mathbf F_i\rvert-\sum_j20\log\lvert\mathbf G_j\rvert.$$
$(j\omega)^N$은 $20N\log\omega$로, 가로축 $\log\omega$에 대해 기울기 $20N$ dB/decade인 직선이며 $\omega=1$에서 0 dB입니다. 각 1차 인수의 점근선이 꺾은선이므로 그 합도 꺾은선이고, 꺾이는 점은 인수의 모서리 주파수들이며, 한 모서리를 지날 때 기울기는 그 인수의 몫($\pm20$ dB/decade)만큼만 바뀝니다.`,
      note: R`이득을 데시벨로, 주파수를 로그로 그리는 이유가 바로 이 덧셈 성질입니다. 선형 축에서는 곱을 그래프로 더할 방법이 없습니다.` },
    { ch: 'ch11', id: 'u11-2nd', title: '2차 저역 통과 인수의 모서리 크기와 봉우리', keys: ['2차 저역 통과 인수'],
      tags: 'second order complex poles damping ratio resonant peak 2차 복소 극점 감쇠비 공진 봉우리',
      stmt: R`$\mathbf H=1/(1-u^2+j2\zeta u)$($u=\omega/\omega_0$)의 크기 점근선은 $u<1$에서 0 dB, $u>1$에서 $-40$ dB/decade이고, $u=1$에서 $\lvert\mathbf H\rvert=1/(2\zeta)$, $\angle\mathbf H=-90^\circ$이다. $\zeta<1/\sqrt2$이면 $u=\sqrt{1-2\zeta^2}$에서 최댓값 $1/(2\zeta\sqrt{1-\zeta^2})$를 갖는다.`,
      body: R`
$\lvert\mathbf H\rvert^{-2}=D(u)=(1-u^2)^2+4\zeta^2u^2$입니다.

**점근선.** $u\ll1$이면 $D\to1$이라 0 dB. $u\gg1$이면 $D\approx u^4$이라 $20\log\lvert\mathbf H\rvert\approx-40\log u=40\log\omega_0-40\log\omega$, 기울기 $-40$ dB/decade.

**모서리.** $u=1$이면 실수부 $1-u^2=0$이라 $\mathbf H=1/(j2\zeta)$, 크기 $1/(2\zeta)$, 각 $-90^\circ$입니다.

**봉우리.** $v=u^2$으로 두면 $D=(1-v)^2+4\zeta^2v$, $\dfrac{dD}{dv}=-2(1-v)+4\zeta^2=0$에서 $v=1-2\zeta^2$. 이것이 양수, 곧 $\zeta<1/\sqrt2$일 때만 $u>0$에서 $D$가 최소(크기가 최대)가 됩니다. 그때
$$D_{\min}=(2\zeta^2)^2+4\zeta^2(1-2\zeta^2)=4\zeta^2-4\zeta^4=4\zeta^2(1-\zeta^2),\qquad\lvert\mathbf H\rvert_{\max}=\frac{1}{2\zeta\sqrt{1-\zeta^2}}.$$
$\zeta\ge1/\sqrt2$이면 $D$가 $v>0$에서 증가만 하므로 봉우리가 없고 크기는 1에서 단조 감소합니다.`,
      note: R`$\zeta$가 작으면 $\lvert\mathbf H\rvert_{\max}\approx1/(2\zeta)$이고 봉우리 위치도 $\omega_0$에 가까워, 모서리에서의 값으로 봉우리를 어림해도 됩니다. $\zeta\ge1$이면 분모가 실수 1차 인수 둘로 나뉘어 앞 절의 방법을 씁니다.` },
  );
})();
