/* 기초회로이론 10 — 교류 정상상태 전력: 평균 전력, 실효값, 복소 전력, 역률, 전력의 중첩, 최대 전력 전달, 결합 인덕터, 이상 변압기 (Dorf 11장) */
window.EM = window.EM || { chapters: [], exams: [], proofs: [] };
EM.proofs = EM.proofs || [];
(function () {
  const R = String.raw;
  EM.chapters.push({
    n: 10, part: 'C', title: '교류 정상상태 전력', en: 'AC Steady-State Power', ref: 'Dorf 11장', plot: 'ci10',
    fig: R`전압과 전류의 위상차 $\theta$를 $0^\circ$에서 $90^\circ$까지 바꿀 때의 순시 전력 $p(t)=\cos\theta+\cos(2\omega t-\theta)$: 모두 주파수 $2\omega$로 진동하고, 위상차가 커질수록 곡선 전체가 내려가 평균 $\cos\theta$가 0에 가까워집니다`,
    tagline: R`교류 회로의 전력은 출렁입니다. 그 출렁임에서 실제로 일을 하는 몫과 오가기만 하는 몫을 가르는 것이 이 단원의 일입니다.`,
    summary: R`정현파 정상상태에서 소자가 받는 **순시 전력**은 주파수 $2\omega$로 진동하고, 그 평균인 **평균 전력**은 $\tfrac12V_mI_m\cos(\theta_V-\theta_I)$입니다. 같은 평균 전력을 내는 직류 값이 **실효값**이고, 페이저 곱 $\mathbf S=\tfrac12\mathbf V\mathbf I^*$ 하나로 평균 전력 $P$와 **무효 전력** $Q$를 함께 적는 것이 **복소 전력**입니다. $P$와 $Q$는 회로 전체에서 보존되므로 부하별로 더할 수 있고, $P/\lvert\mathbf S\rvert$인 **역률**이 낮으면 같은 일을 하는 데 더 큰 전류가 필요해 송전선 손실이 커집니다. 병렬 커패시터로 역률을 고치는 법, 주파수가 다른 전원의 전력이 더해지는 조건, 부하에 최대 전력을 보내는 **켤레 정합**(공액 정합)을 차례로 다룬 뒤, 자속을 함께 쓰는 **결합 인덕터**와 그 극한인 **이상 변압기**로 전압·전류·임피던스를 바꾸는 법을 정리합니다.`,
    goals: [
      R`정현파 전압·전류에서 순시 전력과 평균 전력을 구하고, 저항·인덕터·커패시터의 평균 전력을 비교할 수 있다`,
      R`주기 파형의 실효값을 정의대로 계산하고 정현파에서 $V_m/\sqrt2$가 되는 이유를 설명할 수 있다`,
      R`복소 전력 $\mathbf S=P+jQ$, 피상 전력, 역률을 계산하고 복소 전력 보존으로 여러 부하의 전력을 더할 수 있다`,
      R`목표 역률에 필요한 병렬 커패시터를 구할 수 있다`,
      R`주파수가 다른 전원이 있을 때 평균 전력을 중첩으로 구하고, 같은 주파수일 때는 그럴 수 없는 이유를 말할 수 있다`,
      R`최대 전력 전달 조건 $\mathbf Z_L=\mathbf Z_t^*$를 유도하고 최대 전력을 계산할 수 있다`,
      R`점 규약으로 결합 인덕터의 전압 식을 세우고, 이상 변압기의 전압·전류 관계와 임피던스 변환을 쓸 수 있다`,
    ],
    sections: [
      { k: '11.3', src: 'Dorf 11.3 · 강의 슬라이드 6–11', title: '순시 전력과 평균 전력', body: R`
교류 회로에서 전력은 시간에 따라 출렁입니다. 그래서 매 순간의 값인 **순시 전력**(instantaneous power)과 한 주기 동안의 평균인 **평균 전력**(average power)을 나눠 다룹니다. 전기 요금, 저항의 발열, 모터가 하는 일을 정하는 것은 평균 전력입니다. 이 단원의 전압·전류는 모두 정현파 정상상태에 있고, 페이저는 9단원[[ch09|페이저: 정현파의 진폭과 위상을 한 복소수로 나타낸 것. 이 과목은 진폭을 페이저의 크기로 씁니다.]]대로 **진폭**을 크기로 씁니다.

:::def 순시 전력과 평균 전력
소자의 전압 $v(t)$와 전류 $i(t)$를 수동 부호 규약(전류가 + 단자로 들어감)으로 잡으면 소자가 받는 순시 전력은
$$p(t)=v(t)\,i(t)\quad[\mathrm W]$$
$v, i$가 주기 $T$로 반복되면 평균 전력은 한 주기 동안의 평균입니다.
$$P=\frac1T\int_{t_0}^{t_0+T}p(t)\,dt\quad[\mathrm W]$$
:::

### 정현파의 순시 전력
$v(t)=V_m\cos(\omega t+\theta_V)$, $i(t)=I_m\cos(\omega t+\theta_I)$를 곱하고 $\cos\alpha\cos\beta=\tfrac12[\cos(\alpha-\beta)+\cos(\alpha+\beta)]$를 쓰면
$$p(t)=\underbrace{\frac{V_mI_m}{2}\cos(\theta_V-\theta_I)}_{\text{일정한 항}}+\underbrace{\frac{V_mI_m}{2}\cos(2\omega t+\theta_V+\theta_I)}_{\text{주파수 }2\omega\text{로 진동}}$$
둘째 항은 한 주기 동안 평균이 0이므로 평균에는 첫째 항만 남습니다.

:::key 평균 전력
$$P=\frac{V_mI_m}{2}\cos(\theta_V-\theta_I)$$
$V_m, I_m$은 진폭(최댓값)이고 $\theta_V-\theta_I$는 전압이 전류보다 앞선 각입니다.
:::

:::fig c10Pt
:::

| 소자 | $\theta_V-\theta_I$ | 평균 전력 $P$ |
|---|---|---|
| 저항 $R$ | $0^\circ$ | $\tfrac12V_mI_m=\tfrac12I_m^2R=\dfrac{V_m^2}{2R}$ |
| 인덕터 $L$ | $+90^\circ$ | $0$ |
| 커패시터 $C$ | $-90^\circ$ | $0$ |

저항의 $p(t)$는 $0$과 $V_mI_m$ 사이를 오가며 늘 0 이상입니다. 인덕터와 커패시터의 $p(t)$는 평균이 0인 순수한 진동이어서, 4분의 1 주기 동안 받은 에너지를 다음 4분의 1 주기에 그대로 돌려줍니다. 이 “오가기만 하는” 전력의 크기가 뒤의 무효 전력[[ch10:11.5|무효 전력 Q: 인덕터와 커패시터가 주고받는 전력의 크기.]]입니다.

:::ex 예제 1 (톱니파 전류, 강의 예제 11.3-1)
$R=5\,\Omega$ 저항에 $0\le t<T$에서 $i(t)=I_m\,t/T$이고 주기 $T$로 반복되는 톱니파 전류가 흐른다. $I_m=3$ A일 때 저항이 받는 평균 전력은?
---
$p=Ri^2$이므로 정의대로 적분합니다.
$$P=\frac1T\int_0^T R\Big(\frac{I_mt}{T}\Big)^2dt=\frac{RI_m^2}{T^3}\cdot\frac{T^3}{3}=\frac{RI_m^2}{3}=\frac{5\times9}{3}=15\ \mathrm W$$
$\tfrac12V_mI_m\cos\theta$는 **정현파에서만** 성립하는 공식이므로, 톱니파 같은 다른 주기 파형은 정의대로 적분해야 합니다.
:::

:::ex 예제 2 (RL 직렬 회로의 전력 분배)
$v_s(t)=100\cos100t$ V가 $R=30\,\Omega$과 $L=0.4$ H의 직렬 연결에 걸려 있다. 전원이 내는 평균 전력과 저항, 인덕터가 받는 평균 전력을 각각 구하라.
---
$\omega L=40\,\Omega$이므로 $\mathbf Z=30+j40=50\angle53.13^\circ\,\Omega$, $\mathbf I=\dfrac{100\angle0^\circ}{50\angle53.13^\circ}=2\angle-53.13^\circ$ A입니다.
- 전원: $P_s=\tfrac12(100)(2)\cos\big(0^\circ-(-53.13^\circ)\big)=100\times0.6=60$ W
- 저항: $\mathbf V_R=30\mathbf I=60\angle-53.13^\circ$ V는 전류와 같은 위상이므로 $P_R=\tfrac12(60)(2)=60$ W
- 인덕터: $\mathbf V_L=j40\,\mathbf I=80\angle36.87^\circ$ V는 전류보다 $90^\circ$ 앞서므로 $P_L=0$

전원이 내는 60 W를 저항이 모두 받습니다. 평균 전력을 소비하는 것은 저항뿐입니다.
:::

:::warn 평균 전력은 평균 전압 × 평균 전류가 아니다
정현파 전압과 전류는 각각 평균이 0이지만 그 곱의 평균은 0이 아닙니다. 또 $\tfrac12$은 진폭 $V_m, I_m$을 쓸 때 붙는 인수입니다. 다음 절의 실효값을 쓰면 $P=V_{\text{rms}}I_{\text{rms}}\cos(\theta_V-\theta_I)$로 $\tfrac12$이 사라지므로, 문제에 주어진 값이 진폭인지 실효값인지 먼저 확인합니다.
:::
` },
      { k: '11.4', src: 'Dorf 11.4 · 강의 슬라이드 12–14, 20', title: '주기 파형의 실효값', body: R`
“220 V 콘센트”의 220 V는 진폭이 아닙니다. 같은 저항에 걸었을 때 **같은 평균 전력**을 내는 직류 전압의 값, 곧 **실효값**(effective value)입니다. 정의에 제곱의 평균의 제곱근이 나오므로 **rms**(root-mean-square) 값이라고도 부릅니다.

:::def 실효값
주기 $T$인 전류 $i(t)$가 저항 $R$에 내는 평균 전력 $\dfrac1T\int_0^Ti^2R\,dt$를 직류 전류 $I_{\text{eff}}$가 내는 전력 $I_{\text{eff}}^2R$과 같게 놓으면
$$I_{\text{eff}}=I_{\text{rms}}=\sqrt{\frac1T\int_0^Ti(t)^2\,dt}$$
전압도 같습니다. $R$이 양변에서 지워지므로 실효값은 파형만의 성질입니다.
:::

:::key 실효값
정현파 $i(t)=I_m\cos(\omega t+\theta)$의 실효값은
$$I_{\text{rms}}=\frac{I_m}{\sqrt2},\qquad V_{\text{rms}}=\frac{V_m}{\sqrt2}$$
이고, 평균 전력은 실효값으로 $P=V_{\text{rms}}I_{\text{rms}}\cos(\theta_V-\theta_I)$입니다.
:::

$\cos^2$의 한 주기 평균이 $\tfrac12$이기 때문입니다. 그래서 220 V 전원의 진폭은 $220\sqrt2\approx311$ V입니다. **$1/\sqrt2$는 정현파에만** 해당하고, 다른 파형은 정의대로 계산해야 합니다.

:::ex 예제 1 (톱니파의 실효값, 강의 예제 11.4-1)
$0\le t<T$에서 $i(t)=I_m t/T$인 톱니파의 실효값을 구하라. $I_m=6$ A이면 몇 A인가?
---
$$I_{\text{rms}}^2=\frac1T\int_0^T\frac{I_m^2t^2}{T^2}\,dt=\frac{I_m^2}{3}\ \Rightarrow\ I_{\text{rms}}=\frac{I_m}{\sqrt3}=\frac{6}{\sqrt3}=2\sqrt3\approx3.46\ \mathrm A$$
같은 진폭의 정현파($6/\sqrt2\approx4.24$ A)보다 작습니다. 톱니파는 큰 값에 머무는 시간이 짧기 때문입니다. 11.3절 예제 1의 $P=RI_m^2/3$은 바로 $RI_{\text{rms}}^2$입니다.
:::

:::ex 예제 2 (직류와 교류의 같은 전력, 강의 예제 11.4-2)
12 V 직류 전원과 $A\cos(125t+45^\circ)$ V 교류 전원이 각각 $8\,\Omega$ 저항에 같은 평균 전력을 낸다. 그 전력과 $A$는?
---
직류 쪽: $P=\dfrac{12^2}{8}=18$ W. 교류 쪽은 $P=\dfrac{A^2}{2\cdot8}$이므로 $A^2=2\times8\times18=288$, $A=12\sqrt2\approx16.97$ V. 곧 교류의 실효값 $A/\sqrt2$가 직류 값 12 V와 같습니다. 주파수 125 rad/s와 위상 $45^\circ$는 저항의 전력과 무관합니다.
:::

:::tip 직류 성분이 섞인 파형
$i=I_0+I_1\cos(\omega t+\phi)$처럼 직류와 정현파가 더해진 파형은 $i^2$을 전개하면 교차항 $2I_0I_1\cos(\cdot)$의 평균이 0이므로 $I_{\text{rms}}=\sqrt{I_0^2+I_1^2/2}$입니다. 주파수가 다른 성분이 여럿이면 각 성분의 rms 제곱을 더합니다. 이유는 11.7절의 전력 중첩[[ch10:11.7|전력의 중첩: 주파수가 다른 전류의 평균 전력은 따로 구해 더한다.]]과 같습니다.
:::
` },
      { k: '11.5', src: 'Dorf 11.5 · 강의 슬라이드 15–17, 19, 21', title: '복소 전력: 평균 전력, 무효 전력, 피상 전력', body: R`
평균 전력 식의 $\cos(\theta_V-\theta_I)$를 보면 두 페이저 $\mathbf V=V_m\angle\theta_V$, $\mathbf I=I_m\angle\theta_I$의 **각의 차**가 들어 있습니다. 한 페이저에 다른 페이저의 **켤레**를 곱하면 각이 빼지므로, 평균 전력과 오가는 전력을 한 복소수로 묶을 수 있습니다. 이것이 **복소 전력**(complex power)입니다.

:::key 복소 전력
$$\mathbf S=\frac{\mathbf V\mathbf I^*}{2}=\frac{V_mI_m}{2}\angle(\theta_V-\theta_I)=P+jQ\quad[\mathrm{VA}]$$
- 평균 전력(유효 전력) $P=\dfrac{V_mI_m}{2}\cos(\theta_V-\theta_I)$ [W]
- 무효 전력(reactive power) $Q=\dfrac{V_mI_m}{2}\sin(\theta_V-\theta_I)$ [VAR]
- 피상 전력(apparent power) $\lvert\mathbf S\rvert=\dfrac{V_mI_m}{2}=\sqrt{P^2+Q^2}$ [VA]

임피던스 $\mathbf Z=R+jX$에서는 $\mathbf S=\dfrac{I_m^2}{2}\mathbf Z=\dfrac{\lvert\mathbf V\rvert^2}{2\mathbf Z^*}$, 곧 $P=\dfrac{I_m^2}{2}R$, $Q=\dfrac{I_m^2}{2}X$.
:::

실효값 페이저로 쓰면 $\tfrac12$이 사라져 $\mathbf S=\mathbf V_{\text{rms}}\mathbf I_{\text{rms}}^*$입니다. 세 양은 단위로 구분합니다. 같은 볼트·암페어 곱이지만 $P$는 W, $Q$는 VAR(volt-ampere reactive), $\lvert\mathbf S\rvert$는 VA로 적습니다.

$Q$는 인덕터와 커패시터가 반 주기마다 주고받는 전력의 크기입니다. 인덕터는 $X>0$이라 $Q>0$(무효 전력을 “받는다”), 커패시터는 $X<0$이라 $Q<0$(무효 전력을 “낸다”)입니다. $\mathbf S=\tfrac12I_m^2\mathbf Z$이므로 **전력 삼각형은 임피던스 삼각형을 $I_m^2/2$배 한 것**이고, 각 $\theta=\theta_V-\theta_I$는 부하 임피던스의 각과 같습니다.

:::fig c10Tri
:::

:::idea 왜 켤레인가
$\mathbf V\mathbf I$를 그대로 곱하면 각이 $\theta_V+\theta_I$로 더해집니다. 이것은 순시 전력의 $2\omega$ 진동 항에 들어 있던 각입니다. 평균 전력에 필요한 것은 각의 **차**이므로 전류 쪽 각의 부호를 뒤집는 켤레를 곱합니다.
:::

:::ex 예제 1 (병렬 RL 부하, 강의 예제 11.5-1)
전류원 $i_s(t)=2\cos(10t+20^\circ)$ A가 병렬로 연결된 $R$과 $L$에 전류를 보낸다. (a) $R=10\,\Omega$, $L=1$ H일 때 전원이 내는 복소 전력은? (b) 전원이 $16+j8$ VA를 낼 때 $R$과 $L$은?
---
(a) $\omega L=10\,\Omega$이므로 $\mathbf Z=\dfrac{10\cdot j10}{10+j10}=5+j5\,\Omega$. 전류의 진폭이 2 A이므로
$$\mathbf S=\frac{I_m^2}{2}\mathbf Z=\frac{4}{2}(5+j5)=10+j10\ \mathrm{VA}$$
$P=10$ W, $Q=10$ VAR, $\lvert\mathbf S\rvert=14.14$ VA. 확인: $\mathbf V=\mathbf Z\mathbf I=7.071\angle45^\circ\times2\angle20^\circ=14.14\angle65^\circ$ V, $\tfrac12\mathbf V\mathbf I^*=\tfrac12(14.14)(2)\angle45^\circ=14.14\angle45^\circ$ VA로 같습니다.

(b) $\mathbf Z=\dfrac{2\mathbf S}{I_m^2}=\dfrac{2(16+j8)}{4}=8+j4\,\Omega$. 병렬 회로는 어드미턴스로 보는 편이 쉽습니다.
$$\mathbf Y=\frac1{8+j4}=\frac{8-j4}{80}=0.1-j0.05\ \mathrm S=\frac1R+\frac1{j\omega L}$$
$1/R=0.1$에서 $R=10\,\Omega$, $1/(\omega L)=0.05$에서 $\omega L=20\,\Omega$, $L=2$ H입니다.
:::

:::warn 피상 전력은 W가 아니다
$\lvert\mathbf S\rvert$는 전압과 전류 진폭만으로 정해지는 “겉보기” 전력이라, 순수한 인덕터처럼 평균 전력이 0인 부하도 피상 전력은 큽니다. 발전기와 변압기의 정격이 kW가 아니라 kVA로 적히는 이유가 이것입니다. 전류가 실제로 흐르는 만큼 기기가 데워지기 때문입니다.
:::
` },
      { k: '11.5b', src: 'Dorf 11.5 · 강의 슬라이드 18, 22–24', title: '복소 전력의 보존', body: R`
저항 회로에서 “전원이 내는 전력 = 나머지 소자가 받는 전력”이었던 것처럼 교류 회로에서도 같은 장부 정리가 성립합니다. 다만 장부의 단위가 복소 전력입니다.

:::key 복소 전력의 보존
회로의 모든 소자 $k$에 대해 (수동 부호 규약으로) 받는 복소 전력의 합은 0입니다.
$$\sum_{\text{모든 소자}}\frac{\mathbf V_k\mathbf I_k^*}{2}=0\quad\Longleftrightarrow\quad\sum_{\text{전원}}\mathbf S_{\text{공급}}=\sum_{\text{나머지}}\mathbf S_{\text{받음}}$$
실수부와 허수부를 따로 보면 $\sum P_k=0$, $\sum Q_k=0$: **평균 전력과 무효 전력이 각각 보존**됩니다.
:::

KVL과 KCL만으로 나오는 결과라서 소자의 종류와 무관합니다. 그래서 여러 부하가 연결된 회로는 부하별 $\mathbf S$를 구해 **그냥 더하면** 전원의 $\mathbf S$가 됩니다.

:::fig c10Rlc
:::

:::ex 예제 1 (직렬 RLC, 강의 예제 11.5-3·11.5-4)
위 회로에서 각 소자의 복소 전력을 구하고 보존을 확인하라.
---
$\omega L=20\,\Omega$, $1/(\omega C)=10\,\Omega$이므로 $\mathbf Z=10+j20-j10=10+j10=14.14\angle45^\circ\,\Omega$, $\mathbf I=\dfrac{100\angle0^\circ}{14.14\angle45^\circ}=7.071\angle-45^\circ$ A, $\tfrac12I_m^2=25$입니다.

| 소자 | $\mathbf S$ [VA] | $\lvert\mathbf S\rvert$ [VA] |
|---|---|---|
| 전원 (공급) | $\tfrac12(100)(7.071)\angle45^\circ=250+j250$ | $353.6$ |
| $R$ | $25\times10=250$ | $250$ |
| $L$ | $25\times j20=j500$ | $500$ |
| $C$ | $25\times(-j10)=-j250$ | $250$ |
| 받는 쪽 합 | $250+j250$ | $1000$ |

받는 쪽의 $\mathbf S$를 더하면 $250+j250$ VA로 전원이 내는 값과 같습니다. 평균 전력 250 W는 모두 저항이 받고, 인덕터가 받는 무효 전력 500 VAR 가운데 250 VAR를 커패시터가 대 줍니다.
:::

:::ex 예제 2 (병렬 부하, 강의 예제 11.5-2)
$v_s(t)=24\cos(5t+30^\circ)$ V 전원에 부하 A와 B가 병렬로 연결되어 있다. 부하 A가 받는 복소 전력은 $\mathbf S_A=9.216+j6.912$ VA, 부하 B의 임피던스는 $\mathbf Z_B=30+j30\,\Omega$($=42.43\angle45^\circ$)이다. (a) 전원이 내는 복소 전력 (b) 병렬 부하 전체의 등가 임피던스를 구하라.
---
(a) 두 부하에 같은 전압 $\lvert\mathbf V\rvert=24$ V가 걸리므로 $\mathbf S_B=\dfrac{\lvert\mathbf V\rvert^2}{2\mathbf Z_B^*}=\dfrac{576}{2(30-j30)}=4.8+j4.8$ VA. 보존에 의해
$$\mathbf S=\mathbf S_A+\mathbf S_B=14.016+j11.712\ \mathrm{VA}=18.27\angle39.88^\circ\ \mathrm{VA}$$
(b) $\mathbf Z_{eq}=\dfrac{\lvert\mathbf V\rvert^2}{2\mathbf S^*}=\dfrac{576}{2(14.016-j11.712)}=12.10+j10.11\,\Omega=15.77\angle39.88^\circ\,\Omega$. 검산: $\mathbf Z_A=\dfrac{576}{2\mathbf S_A^*}=20+j15\,\Omega$이고 $\mathbf Z_A\parallel\mathbf Z_B$도 $12.10+j10.11\,\Omega$입니다.
:::

:::warn 피상 전력은 보존되지 않는다
위 표에서 받는 쪽 피상 전력의 합은 1000 VA이지만 전원의 피상 전력은 353.6 VA입니다. $\lvert a+b\rvert\ne\lvert a\rvert+\lvert b\rvert$이기 때문입니다. 더해도 되는 것은 $\mathbf S$(곧 $P$와 $Q$)이고, 피상 전력과 역률은 합을 구한 뒤에 계산합니다.
:::
` },
      { k: '11.6', src: 'Dorf 11.6 · 강의 슬라이드 25–30', title: '역률과 역률 개선', body: R`
같은 평균 전력을 쓰더라도 전압과 전류의 위상이 어긋나 있으면 더 큰 전류가 필요합니다. 그 어긋남의 정도를 나타내는 수가 **역률**(power factor, pf)입니다.

:::def 역률
$$\text{pf}=\frac{P}{\lvert\mathbf S\rvert}=\cos(\theta_V-\theta_I)$$
$\theta_V-\theta_I$를 역률각이라 합니다. 부하가 유도성이어서 전류가 전압보다 늦으면($\theta_V-\theta_I>0$, $Q>0$) **지연 역률**(lagging), 용량성이어서 전류가 앞서면($\theta_V-\theta_I<0$, $Q<0$) **진상 역률**(leading)이라 부릅니다.
:::

$\cos$는 짝함수라 역률 값만으로는 지연인지 진상인지 알 수 없으므로 “0.8 지연”처럼 반드시 함께 적습니다. 역률은 설치한 용량(피상 전력) 가운데 실제로 일에 쓰인 몫이라고 볼 수 있습니다.

### 왜 역률을 높이는가
발전소에서 고객까지 왕복 송전선의 저항을 $R_1$이라 하면 선로에서 잃는 전력은 $P_{\text{line}}=\tfrac12I_m^2R_1$입니다. 부하가 전압 진폭 $V_m$에서 평균 전력 $P$를 쓰려면 $P=\tfrac12V_mI_m\,\text{pf}$에서 $I_m=\dfrac{2P}{V_m\,\text{pf}}$가 필요하므로
$$P_{\text{line}}=\frac12\Big(\frac{2P}{V_m\,\text{pf}}\Big)^2R_1=\frac{2P^2R_1}{V_m^2\,\text{pf}^2}=\frac{P^2R_1}{V_{\text{rms}}^2\,\text{pf}^2}$$
같은 $P$, 같은 전압이면 **선로 손실은 역률의 제곱에 반비례**합니다. 역률을 0.7에서 0.95로 올리면 손실이 $(0.7/0.95)^2\approx0.54$배로 줄어듭니다.

### 병렬 커패시터로 역률 고치기
:::fig c10Pfc
:::

부하와 **병렬로** 커패시터를 달면 부하에 걸리는 전압이 그대로이므로 부하의 $P$와 $Q$는 변하지 않고, 커패시터가 음의 무효 전력 $Q_C=-\omega CV_{\text{rms}}^2$을 더합니다. 평균 전력은 그대로이고 무효 전력만 줄어 역률각이 작아집니다.

:::key 역률 개선
평균 전력 $P$, 역률각 $\theta$인 부하의 역률을 $\cos\theta_c$로 높이는 병렬 커패시터는
$$\omega CV_{\text{rms}}^2=P(\tan\theta-\tan\theta_c),\qquad C=\frac{P(\tan\theta-\tan\theta_c)}{\omega V_{\text{rms}}^2}$$
부하가 $\mathbf Z=R+jX$로 주어지면 $\omega C=\dfrac{R}{R^2+X^2}(\tan\theta-\tan\theta_c)$입니다.
:::

:::ex 예제 1 (두 부하의 역률, 강의 예제 11.6-1)
$V_{\text{rms}}=10$ kV인 배전선에 50 kW 저항성 부하와 100 kVA, 역률 0.86 지연인 부하가 병렬로 연결되어 있다. 전원 전류의 실효값과 전체 역률은?
---
둘째 부하는 $P_2=100\times0.86=86$ kW, $Q_2=100\sin(\cos^{-1}0.86)=100\times0.5103=51.03$ kVAR. 보존으로 더하면
$$\mathbf S=(50+86)+j51.03=136+j51.03\ \mathrm{kVA},\qquad\lvert\mathbf S\rvert=145.26\ \mathrm{kVA}$$
$I_{\text{rms}}=\dfrac{\lvert\mathbf S\rvert}{V_{\text{rms}}}=\dfrac{145.26\times10^3}{10^4}=14.53$ A, 전체 역률 $=\dfrac{136}{145.26}=0.936$ 지연. 저항성 부하가 섞여 둘째 부하 혼자일 때(0.86)보다 역률이 좋아졌습니다.
:::

:::ex 예제 2 (역률 개선, 강의 예제 11.6-2)
부하 $\mathbf Z=100+j100\,\Omega$, $\omega=377$ rad/s. 역률을 (a) 0.95 지연 (b) 1로 고치는 병렬 커패시터와 그 임피던스를 구하라.
---
현재 $\tan\theta=X/R=1$(역률 0.707 지연), $\dfrac{R}{R^2+X^2}=\dfrac{100}{20000}=0.005$ S입니다.

(a) $\tan\theta_c=\tan(\cos^{-1}0.95)=0.3287$. $\omega C=0.005(1-0.3287)=3.357\times10^{-3}$ S, $C=\dfrac{3.357\times10^{-3}}{377}=8.90\ \mu\mathrm F$, $\mathbf Z_C=-j\dfrac{1}{\omega C}=-j297.9\,\Omega$.

(b) $\tan\theta_c=0$. $\omega C=0.005$ S, $C=13.26\ \mu\mathrm F$, $\mathbf Z_C=-j200\,\Omega$.

0.95에서 1로 마지막 5 %를 올리는 데 커패시터가 50 % 가까이 더 필요합니다. 그래서 실제로는 0.95 안팎에서 멈추는 경우가 많습니다.
:::

:::warn 커패시터는 직렬이 아니라 병렬로
직렬로 넣으면 부하에 걸리는 전압 자체가 바뀌어 부하의 동작이 달라집니다. 또 커패시터를 너무 크게 달면 $Q$가 음으로 넘어가 **진상** 역률이 되고, 역률이 다시 떨어집니다. 목표 역률을 정할 때 “지연”인지 확인합니다.
:::
` },
      { k: '11.7', src: 'Dorf 11.7 · 강의 슬라이드 31–32, 35', title: '전력의 중첩', body: R`
선형 회로에서 응답(전압, 전류)은 중첩이 됩니다. 독립 전원이 여럿이면 하나씩만 남겨 구한 응답을 더하면 됩니다. 그러나 전력은 전류의 **제곱**이라 일반적으로 중첩이 되지 않습니다. 예외가 있습니다. 두 전원의 **주파수가 다르면** 평균 전력은 더해집니다.

저항 $R$에 $i=i_1+i_2$가 흐르면
$$p=R(i_1+i_2)^2=R\big(i_1^2+i_2^2+2i_1i_2\big),\qquad P=P_1+P_2+\frac{2R}{T}\int_0^Ti_1i_2\,dt$$
$i_1=I_1\cos(m\omega t+\phi)$, $i_2=I_2\cos(n\omega t+\theta)$이면 마지막 적분은
$$\frac{2R}{T}\int_0^Ti_1i_2\,dt=\begin{cases}0 & m\ne n\\ RI_1I_2\cos(\phi-\theta) & m=n\end{cases}$$

:::key 전력의 중첩
서로 다른 주파수의 전원(직류 포함)이 함께 있는 선형 회로에서, 한 소자가 받는 평균 전력은 전원을 하나씩 남겨 구한 평균 전력의 합입니다.
$$P=P_1+P_2+\cdots\qquad(\text{각 성분의 주파수가 모두 다를 때만})$$
같은 주파수의 전원이 둘 이상이면 먼저 전류(페이저)를 더한 뒤 전력을 구해야 합니다.
:::

:::fig c10Super
:::

:::ex 예제 1 (강의 예제 11.7-1)
위 회로에서 $6\,\Omega$ 저항이 받는 평균 전력을 (a) $\omega_1=3$, $\omega_2=4$ rad/s (b) $\omega_1=\omega_2=4$ rad/s일 때 구하라.
---
(a) 주파수가 다르므로 전원을 하나씩 남깁니다. $v_A$만 있을 때 $\mathbf Z_1=6+j2(3)=6+j6=8.485\angle45^\circ\,\Omega$, $\lvert\mathbf I_1\rvert=12/8.485=1.414$ A, $P_1=\tfrac12(1.414)^2(6)=6$ W. $v_B$만 있을 때 $\mathbf Z_2=6+j8=10\angle53.13^\circ\,\Omega$, $\lvert\mathbf I_2\rvert=4/10=0.4$ A, $P_2=\tfrac12(0.4)^2(6)=0.48$ W. 따라서
$$P=P_1+P_2=6.48\ \mathrm W$$
(b) 주파수가 같으면 페이저를 먼저 더합니다. KVL $v_A=6i+2\,\dfrac{di}{dt}+v_B$에서
$$\mathbf I=\frac{\mathbf V_A-\mathbf V_B}{6+j8}=\frac{12-4}{10\angle53.13^\circ}=0.8\angle-53.13^\circ\ \mathrm A,\qquad P=\tfrac12(0.8)^2(6)=1.92\ \mathrm W$$
같은 주파수인데 따로 구해 더하면 $4.32+0.48=4.8$ W가 나와 틀립니다. 두 전원이 서로 거스르는 방향이라 전류가 상쇄되기 때문입니다.
:::

:::tip 여러 주파수의 실효값
같은 이유로 $i=I_0+\sum_kI_k\cos(\omega_kt+\phi_k)$(모든 $\omega_k$가 다름)의 실효값은 $I_{\text{rms}}=\sqrt{I_0^2+\sum_kI_k^2/2}$이고, $P=RI_{\text{rms}}^2$입니다.
:::
` },
      { k: '11.8', src: 'Dorf 11.8 · 강의 슬라이드 33–34, 36', title: '최대 전력 전달 정리', body: R`
저항 회로에서는 부하 저항이 테브난 저항과 같을 때 부하가 받는 전력이 최대였습니다[[ch04|테브난 등가 회로: 두 단자에서 본 회로를 전압원 하나와 저항 하나로 줄인 것.]]. 교류에서는 테브난 등가 회로가 임피던스 $\mathbf Z_t=R_t+jX_t$를 가지므로, 부하 $\mathbf Z_L=R_L+jX_L$의 저항과 리액턴스를 둘 다 고를 수 있습니다.

$\mathbf I=\dfrac{\mathbf V_t}{\mathbf Z_t+\mathbf Z_L}$이므로 부하가 받는 평균 전력은
$$P=\frac{I_m^2R_L}{2}=\frac{\lvert\mathbf V_t\rvert^2R_L/2}{(R_t+R_L)^2+(X_t+X_L)^2}$$
분모의 $(X_t+X_L)^2$은 $X_L=-X_t$로 0을 만들 수 있고, 그다음은 저항 회로와 같은 문제라 $R_L=R_t$에서 최대가 됩니다.

:::key 최대 전력 전달 정리
부하가 받는 평균 전력은 부하 임피던스가 테브난 임피던스의 **켤레**일 때 최대입니다.
$$\mathbf Z_L=\mathbf Z_t^*=R_t-jX_t,\qquad P_{\max}=\frac{\lvert\mathbf V_t\rvert^2}{8R_t}=\frac{V_{t,\text{rms}}^2}{4R_t}$$
($\lvert\mathbf V_t\rvert$는 진폭). 부하가 순수한 저항 $R_L$만 고를 수 있으면 $R_L=\lvert\mathbf Z_t\rvert$에서 최대입니다.
:::

켤레 정합이 되면 $\mathbf Z_t+\mathbf Z_L=2R_t$로 실수가 되어 리액턴스가 서로 공진하듯 상쇄됩니다. 이때 전원이 내는 평균 전력의 절반이 $R_t$에서, 나머지 절반이 부하에서 쓰이므로 효율은 50 %입니다.

:::ex 예제 1 (강의 예제 11.8-1)
테브난 전압 $\mathbf V_t=10\angle0^\circ$ V, 테브난 임피던스 $\mathbf Z_t=5-j6\,\Omega$인 전원에 최대 전력을 받는 부하와 그 전력은?
---
$\mathbf Z_L=\mathbf Z_t^*=5+j6\,\Omega$. 이때 $\mathbf I=\dfrac{10}{10}=1\angle0^\circ$ A이므로 $P_{\max}=\tfrac12(1)^2(5)=2.5$ W $=\dfrac{10^2}{8\times5}$.
:::

:::ex 예제 2 (병렬 커패시터로 정합하기, 강의 문제 P 11.8-3)
$5\cos(5000t+45^\circ)$ V 전원이 $800\,\Omega$과 $0.32$ H의 직렬 연결을 거쳐 부하에 연결된다. 부하는 $4000\,\Omega$ 저항에 커패시터 $C$를 병렬로 단 것이다. $4000\,\Omega$ 저항이 받는 전력이 최대가 되는 $C$는?
---
$\omega L=5000\times0.32=1600\,\Omega$이므로 $\mathbf Z_t=800+j1600\,\Omega$, 원하는 부하는 $\mathbf Z_L=800-j1600\,\Omega$입니다. 병렬 부하는 어드미턴스로 비교합니다.
$$\mathbf Y_L=\frac1{800-j1600}=\frac{800+j1600}{800^2+1600^2}=2.5\times10^{-4}+j5\times10^{-4}\ \mathrm S$$
실수부 $1/4000=2.5\times10^{-4}$ S는 주어진 저항과 정확히 맞고, 허수부 $\omega C=5\times10^{-4}$에서 $C=\dfrac{5\times10^{-4}}{5000}=0.1\ \mu\mathrm F$. 이때 $P_{\max}=\dfrac{5^2}{8\times800}=3.91$ mW입니다.
:::

:::warn 정합은 부하 쪽을 고르는 문제
$\mathbf Z_L=\mathbf Z_t^*$는 $\mathbf Z_t$가 정해져 있을 때 $\mathbf Z_L$을 고르는 규칙입니다. 반대로 부하가 정해져 있고 전원 저항을 고를 수 있다면 $R_t=0$이 가장 좋습니다. 또 켤레 정합은 **한 주파수**에서만 성립합니다.
:::
` },
      { k: '11.9', src: 'Dorf 11.9 · 강의 슬라이드 37–42, 47', title: '결합 인덕터와 점 규약', body: R`
두 코일을 같은 철심에 감으면 한 코일의 전류가 만든 자속이 다른 코일도 지나갑니다. 그래서 한 코일의 전류가 변하면 다른 코일에 전압이 생깁니다. 이렇게 자속으로 이어진 한 쌍을 **결합 인덕터**(coupled inductors)라 합니다.

### 자기 인덕턴스와 상호 인덕턴스
권수 $N_1$인 코일 1에 $i_1$이 흐르면 철심의 자속은 $\Phi=\mathcal PN_1i_1$입니다. $\mathcal P=\mu A/l$은 철심의 퍼미언스(permeance)입니다. 패러데이 법칙으로
$$v_1=N_1\frac{d\Phi}{dt}=\mathcal PN_1^2\frac{di_1}{dt}=L_1\frac{di_1}{dt},\qquad v_2=N_2\frac{d\Phi}{dt}=\mathcal PN_1N_2\frac{di_1}{dt}=M\frac{di_1}{dt}$$
$L_1=\mathcal PN_1^2$은 코일 1의 **자기 인덕턴스**, $M=\mathcal PN_1N_2$는 **상호 인덕턴스**(mutual inductance)입니다. 코일 2에서 시작해도 같은 $M$이 나옵니다.

### 점 규약
코일이 감긴 방향을 그림에 그리는 대신 각 코일의 한 끝에 점을 찍습니다.

:::def 점 규약
한 코일에서 **점이 찍힌 단자로 들어가는 전류**가 늘면, 다른 코일의 **점이 찍힌 단자**에 + 전압이 유도됩니다. 따라서 두 전류가 모두 점 단자로 들어가거나 모두 나오면 상호 항이 $+M$, 하나만 들어가면 $-M$입니다.
:::

:::fig c10Dots
:::

:::key 결합 인덕터의 전압
두 전류가 모두 점 단자로 들어갈 때 (수동 부호 규약)
$$v_1=L_1\frac{di_1}{dt}+M\frac{di_2}{dt},\qquad v_2=L_2\frac{di_2}{dt}+M\frac{di_1}{dt}$$
정현파 정상상태에서는 $\mathbf V_1=j\omega L_1\mathbf I_1+j\omega M\mathbf I_2$, $\mathbf V_2=j\omega L_2\mathbf I_2+j\omega M\mathbf I_1$입니다. 한 전류만 점 단자로 들어가면 $M$ 항의 부호가 바뀝니다.
:::

이 식은 결합이 없는 인덕터 $L_1$, $L_2$에 각각 종속 전압원 $M\,di_2/dt$, $M\,di_1/dt$를 직렬로 단 회로와 같습니다. 그래서 결합 인덕터가 있는 회로도 메시 전류법[[ch04|메시 전류법: 메시마다 KVL을 세워 메시 전류를 구하는 방법.]]으로 그대로 풀 수 있습니다.

### 결합 계수와 저장 에너지
:::key 결합 계수
$$M=k\sqrt{L_1L_2},\qquad0\le k\le1$$
두 코일에 저장된 에너지는 $w=\tfrac12L_1i_1^2+\tfrac12L_2i_2^2\pm Mi_1i_2$입니다. $k=1$이면 한 코일의 자속이 모두 다른 코일을 지나고(완전 결합), $k=0$이면 결합이 없습니다.
:::

$L_1L_2=\mathcal P^2N_1^2N_2^2=M^2$이므로 모든 자속이 두 코일을 함께 지나면 $k=1$입니다. 실제로는 한 코일만 지나는 **누설 자속**(leakage flux)이 있어 $k<1$입니다.

:::fig c10Ex119
:::

:::ex 예제 1 (강의 예제 11.9-1)
$v_s=5\cos(4t+45^\circ)$ V, $L_1=4$ H, $L_2=3$ H, $M=2$ H인 위 회로에서 2차 전압 $v_2(t)$를 구하라.
---
$\omega=4$에서 $j\omega L_1=j16$, $j\omega L_2=j12$, $j\omega M=j8\,\Omega$. 두 전류 모두 점 단자로 들어가므로 상호 항은 $+$입니다. $\mathbf I_2$는 $12\,\Omega$ 저항을 아래에서 위로 지나므로 $\mathbf V_2=-12\mathbf I_2$입니다.
$$\text{1차: }5\angle45^\circ=8\mathbf I_1+j16\mathbf I_1+j8\mathbf I_2,\qquad\text{2차: }j8\mathbf I_1+j12\mathbf I_2=-12\mathbf I_2$$
2차 식에서 $\mathbf I_2=\dfrac{-j8}{12+j12}\mathbf I_1$. 1차 식에 넣으면 1차 쪽에서 본 임피던스가
$$\mathbf Z_{in}=8+j16+\frac{(\omega M)^2}{12+j12}=8+j16+(2.667-j2.667)=10.667+j13.333\,\Omega$$
가 되어 $\mathbf I_1=\dfrac{5\angle45^\circ}{17.08\angle51.34^\circ}=0.2928\angle-6.34^\circ$ A, $\mathbf I_2=0.1380\angle-141.34^\circ$ A, $\mathbf V_2=-12\mathbf I_2=1.656\angle38.66^\circ$ V. 따라서
$$v_2(t)=1.656\cos(4t+38.66^\circ)\ \mathrm V$$
결합 계수는 $k=2/\sqrt{12}=0.577$입니다.
:::

:::warn 상호 항의 부호는 전류 방향과 점이 정한다
$+M$인지 $-M$인지는 코일의 위치가 아니라 **각 전류가 점 단자로 들어가는지**로 정합니다. 전압의 기준 극성(+가 점 쪽인지)도 함께 확인해야 합니다. 식을 세우기 전에 그림에 두 전류의 방향과 점을 표시하는 습관을 들입니다.
:::
` },
      { k: '11.10', src: 'Dorf 11.10 · 강의 슬라이드 41, 43–46, 48', title: '이상 변압기', body: R`
**변압기**(transformer)는 교류 전압과 전류를 높이거나 낮추는 장치입니다. 1차와 2차는 자기적으로만 이어져 있어 **전기적으로 절연**되고, 전력 계통과 전자 회로에서 두루 쓰입니다. 결합 계수가 1이고 손실이 없는 극한을 **이상 변압기**(ideal transformer)라 합니다.

결합 인덕터에서 2차에 부하 $\mathbf Z_2$를 달고 메시 식을 풀면 $\mathbf I_2=\dfrac{j\omega M\,\mathbf V_1}{(j\omega)^2(L_1L_2-M^2)+j\omega L_1\mathbf Z_2}$입니다. 완전 결합($M^2=L_1L_2$)이면 첫 항이 사라져
$$\mathbf V_2=\mathbf Z_2\mathbf I_2=\frac{M}{L_1}\mathbf V_1=\sqrt{\frac{L_2}{L_1}}\mathbf V_1=\frac{N_2}{N_1}\mathbf V_1$$
가 되어 부하와 무관하게 전압비가 권수비로 정해집니다.

:::key 이상 변압기
권수비 $n=N_2/N_1$, 두 전류가 모두 점 단자로 들어가도록 잡으면
$$\mathbf V_2=\frac{N_2}{N_1}\mathbf V_1=n\mathbf V_1,\qquad\mathbf I_1=-\frac{N_2}{N_1}\mathbf I_2=-n\mathbf I_2$$
순시 전력 $v_1i_1+v_2i_2=0$이므로 1차로 들어간 전력이 모두 2차로 나갑니다. 2차에 $\mathbf Z$를 달면 1차에서 보는 임피던스는
$$\mathbf Z_{eq}=\Big(\frac{N_1}{N_2}\Big)^2\mathbf Z=\frac{\mathbf Z}{n^2}$$
:::

전압을 $n$배로 올리면 전류는 $1/n$배로 줄어 전력이 그대로입니다. 그래서 송전할 때는 전압을 높여 전류를 줄이고(선로 손실 $\propto I^2$), 가정에 들어오기 전에 다시 낮춥니다. 이상 변압기는 1차에 종속 전류원 $-n\,i_2$, 2차에 종속 전압원 $n\,v_1$을 둔 회로로도 나타낼 수 있습니다.

:::fig c10Xfmr
:::

:::ex 예제 1 (스피커 정합, 강의 예제 11.10-1)
출력 저항 $R_s=48\,\Omega$인 앰프를 $1:n$ 이상 변압기로 $R_L=8\,\Omega$ 스피커에 연결한다. 스피커에 최대 전력을 보내는 $n$은?
---
앰프 쪽에서 본 부하는 $R_L/n^2$입니다. 최대 전력 전달 조건[[ch10:11.8|최대 전력 전달: 부하가 테브난 임피던스의 켤레일 때 전력 최대.]]은 이것이 $R_s$와 같을 때이므로
$$\frac{8}{n^2}=48\ \Rightarrow\ n^2=\frac16,\quad n=\frac{1}{\sqrt6}=0.408$$
권수비 $N_1:N_2\approx2.45:1$의 강압 변압기입니다. 변압기에서는 전력 손실이 없으므로 앰프 쪽 $R_s$에 맞춰진 전력이 그대로 스피커로 갑니다.
:::

:::ex 예제 2 (등가 임피던스, 강의 문제 P 11.10-12)
1차에 $-j300\,\Omega$ 커패시터가 직렬로 있고, $6:1$ 이상 변압기의 2차에 $5+j10\,\Omega$이 연결되어 있다. 1차 단자에서 본 $\mathbf Z_{eq}=R+jX$는?
---
$N_1/N_2=6$이므로 2차 임피던스는 $36$배로 보입니다.
$$\mathbf Z_{eq}=-j300+36(5+j10)=-j300+180+j360=180+j60\,\Omega$$
$R=180\,\Omega$, $X=60\,\Omega$.
:::

:::note 이상 변압기는 직류를 통과시키지 않는다
전압비는 자속의 **변화**에서 나오므로 직류에서는 성립하지 않습니다. 실제 변압기는 $L_1, L_2$가 유한하고 $k<1$이며 권선 저항과 철손이 있어, 이상 변압기는 이 모두를 무시한 근사입니다. 전류 관계 $\mathbf I_1=-n\mathbf I_2$는 $L_1$이 매우 커서 부하가 없을 때의 여자 전류를 무시할 수 있다는 가정까지 포함합니다.
:::
` },
    ],
    problems: [
      { sec: '11.3', type: 'mc', lv: 1, q: R`정현파 정상상태에서 이상적인 커패시터가 받는 순시 전력 $p(t)$에 대한 설명으로 옳은 것은?`,
        choices: [R`항상 0이다`, R`평균이 0이고 주파수 $2\omega$로 진동한다`, R`항상 0 이상이다`, R`평균이 $\tfrac12V_mI_m$이다`], ans: 1,
        sol: R`커패시터는 $\theta_V-\theta_I=-90^\circ$이므로 $p(t)=\tfrac12V_mI_m\cos(2\omega t+\theta_V+\theta_I)$만 남습니다. 평균은 0이지만 순간 값은 양과 음을 오가며, 에너지를 받았다 돌려주기를 반복합니다.` },
      { sec: '11.3', type: 'num', lv: 1, q: R`소자에 $v(t)=120\cos(377t+10^\circ)$ V가 걸리고 $i(t)=5\cos(377t-50^\circ)$ A가 흐른다(수동 부호 규약). 소자가 받는 평균 전력은 몇 W인가?`, ans: '150', ansTex: R`150`,
        sol: R`$P=\tfrac12(120)(5)\cos(10^\circ-(-50^\circ))=300\cos60^\circ=150$ W.` },
      { sec: '11.4', type: 'num', lv: 2, q: R`$R=2\,\Omega$ 저항에 세 전류원 $8\cos\omega t$ A, $6$ A(직류), $6\sin\omega t$ A가 병렬로 연결되어 세 전류가 모두 저항으로 흐른다. 저항 전압의 실효값은 몇 V인가?`, ans: '2*sqrt(86)', ansTex: R`2\sqrt{86}\approx18.55`,
        sol: R`저항 전류는 $i=6+8\cos\omega t+6\sin\omega t$입니다. 같은 주파수인 두 정현파는 $8\cos\omega t+6\sin\omega t=10\cos(\omega t-36.87^\circ)$로 합쳐지고, 직류와 정현파의 교차항은 평균이 0이므로
$$I_{\text{rms}}^2=6^2+\frac{10^2}{2}=86,\qquad V_{\text{rms}}=2\sqrt{86}=18.55\ \mathrm V$$
($\cos$와 $\sin$은 같은 주파수라도 곱의 평균이 0이라 $36+32+18=86$으로 따로 더해도 같습니다.)` },
      { sec: '11.5', type: 'mc', lv: 1, q: R`어떤 부하의 전압 페이저가 전류 페이저보다 $30^\circ$ 앞선다. 이 부하에 대한 설명으로 옳은 것은?`,
        choices: [R`유도성이고 $Q>0$이다`, R`용량성이고 $Q>0$이다`, R`유도성이고 $Q<0$이다`, R`순수한 저항성이다`], ans: 0,
        sol: R`$\theta_V-\theta_I=30^\circ>0$이므로 $Q=\lvert\mathbf S\rvert\sin30^\circ>0$이고 임피던스의 각도 $+30^\circ$($X>0$)라 유도성입니다. 역률은 $\cos30^\circ=0.866$ 지연입니다.` },
      { sec: '11.5', type: 'num', lv: 2, q: R`전압원 $20\cos5t$ V에 저항 $R$과 인덕터 $L$이 병렬로 연결되어 있고, 전원이 내는 복소 전력이 $25+j10$ VA이다. $L$은 몇 H인가?`, ans: '4', ansTex: R`4`,
        sol: R`두 소자 모두 전압 진폭 20 V를 받습니다. 저항: $P=\dfrac{V_m^2}{2R}=25$에서 $R=\dfrac{400}{50}=8\,\Omega$. 인덕터: $Q=\dfrac{V_m^2}{2\omega L}=10$에서 $\omega L=\dfrac{400}{20}=20\,\Omega$, $L=20/5=4$ H.` },
      { sec: '11.5b', type: 'mc', lv: 1, q: R`여러 소자가 연결된 교류 회로에서 “전원이 내는 값 = 나머지 소자가 받는 값의 합”이 성립하지 **않는** 것은?`,
        choices: [R`평균 전력 $P$`, R`무효 전력 $Q$`, R`복소 전력 $\mathbf S$`, R`피상 전력 $\lvert\mathbf S\rvert$`], ans: 3,
        sol: R`보존되는 것은 복소 전력이고, 그 실수부와 허수부인 $P$와 $Q$도 각각 보존됩니다. 피상 전력은 복소수의 크기라 $\lvert\mathbf S_1+\mathbf S_2\rvert\le\lvert\mathbf S_1\rvert+\lvert\mathbf S_2\rvert$로 일반적으로 더해지지 않습니다.` },
      { sec: '11.5b', type: 'num', lv: 2, q: R`$V_{\text{rms}}=240$ V 전원에 세 부하가 병렬로 연결되어 있다: 3 kW 저항성 부하, 4 kVA 역률 0.8 지연 부하, 그리고 무효 전력 $-1$ kVAR를 받는 커패시터. 전원 전류의 실효값은 몇 A인가?`, ans: '26.48', ansTex: R`26.48`, tol: 0.01,
        sol: R`부하별 $\mathbf S$를 더합니다. $3000+(3200+j2400)+(-j1000)=6200+j1400$ VA, $\lvert\mathbf S\rvert=6356$ VA. $I_{\text{rms}}=6356/240=26.48$ A. (전체 역률 $6200/6356=0.975$ 지연)` },
      { sec: '11.6', type: 'num', lv: 2, q: R`$V_{\text{rms}}=220$ V, $\omega=377$ rad/s에서 10 kW, 역률 0.6 지연으로 동작하는 부하가 있다. 역률을 0.9 지연으로 올리는 병렬 커패시터는 몇 $\mu$F인가?`, ans: '465.3', ansTex: R`465.3`, tol: 0.01,
        sol: R`$\tan\theta=\tan(\cos^{-1}0.6)=4/3$, $\tan\theta_c=\tan(\cos^{-1}0.9)=0.4843$. 줄여야 할 무효 전력은 $P(\tan\theta-\tan\theta_c)=10^4(1.3333-0.4843)=8490$ VAR이므로
$$C=\frac{8490}{377\times220^2}=4.653\times10^{-4}\ \mathrm F=465.3\ \mu\mathrm F$$` },
      { sec: '11.6', type: 'open', lv: 2, q: R`$v_s(t)=7.28\cos(4t+77^\circ)$ V 전원에 $3\,\Omega$ 저항과 $0.54$ H 인덕터가 직렬로 연결되어 있다(강의 예제 11.6-3). (1) 전원이 내는 평균 전력 (2) 저항이 받는 평균 전력 (3) 인덕터가 받는 평균 전력 (4) 직렬 임피던스의 역률을 구하라.`,
        sol: R`$\omega L=4\times0.54=2.16\,\Omega$, $\mathbf Z=3+j2.16=3.697\angle35.75^\circ\,\Omega$, $\mathbf I=\dfrac{7.28\angle77^\circ}{3.697\angle35.75^\circ}=1.969\angle41.25^\circ$ A.
(1) $P_s=\tfrac12(7.28)(1.969)\cos35.75^\circ=5.82$ W.
(2) $P_R=\tfrac12(1.969)^2(3)=5.82$ W.
(3) 인덕터 전압 $\mathbf V_L=j2.16\,\mathbf I=4.254\angle131.25^\circ$ V는 전류보다 $90^\circ$ 앞서므로 $P_L=0$. (인덕터의 무효 전력은 $\tfrac12(1.969)^2(2.16)=4.19$ VAR)
(4) 역률 $\cos35.75^\circ=0.812$ 지연.
전원의 평균 전력이 저항의 평균 전력과 같은 것이 보존의 확인입니다.` },
      { sec: '11.7', type: 'num', lv: 2, q: R`$5\,\Omega$ 저항에 $i(t)=4+6\cos10t+3\cos30t$ A가 흐른다. 저항이 받는 평균 전력은 몇 W인가?`, ans: '192.5', ansTex: R`192.5`,
        sol: R`세 성분의 주파수(0, 10, 30 rad/s)가 모두 다르므로 전력을 따로 구해 더합니다.
$$P=5\Big(4^2+\frac{6^2}{2}+\frac{3^2}{2}\Big)=5(16+18+4.5)=192.5\ \mathrm W$$` },
      { sec: '11.7', type: 'mc', lv: 2, q: R`같은 주파수 $\omega$의 두 전원이 있는 선형 회로에서, 각 전원만 남겼을 때 저항이 받는 평균 전력이 $P_1$, $P_2$이다. 두 전원이 함께 있을 때 저항의 평균 전력 $P$에 대해 옳은 것은?`,
        choices: [R`항상 $P=P_1+P_2$이다`, R`두 전원 전류의 위상차에 따라 $P_1+P_2$보다 클 수도 작을 수도 있다`, R`항상 $P\ge P_1+P_2$이다`, R`항상 $P\le\max(P_1,P_2)$이다`], ans: 1,
        sol: R`같은 주파수이면 교차항 $RI_1I_2\cos(\phi-\theta)$가 남아 $P=P_1+P_2+RI_1I_2\cos(\phi-\theta)$입니다. 두 전류가 같은 위상이면 커지고, 반대 위상이면 작아집니다. 강의 예제 11.7-1(b)에서는 $1.92<4.8$ W였습니다.` },
      { sec: '11.8', type: 'num', lv: 2, q: R`테브난 등가 회로가 $\mathbf V_t=20\angle0^\circ$ V(진폭), $\mathbf Z_t=4+j3\,\Omega$이다. 부하 임피던스를 자유롭게 고를 수 있을 때 부하가 받을 수 있는 최대 평균 전력은 몇 W인가?`, ans: '12.5', ansTex: R`12.5`,
        sol: R`$\mathbf Z_L=\mathbf Z_t^*=4-j3\,\Omega$일 때 $P_{\max}=\dfrac{\lvert\mathbf V_t\rvert^2}{8R_t}=\dfrac{400}{32}=12.5$ W.` },
      { sec: '11.8', type: 'open', lv: 3, q: R`앞 문제의 전원($\mathbf V_t=20\angle0^\circ$ V, $\mathbf Z_t=4+j3\,\Omega$)에 순수한 저항 부하 $R_L$만 달 수 있다고 하자. 부하 전력을 $R_L$의 함수로 쓰고, 최대가 되는 $R_L$과 그때의 전력을 구하라. 켤레 정합의 경우와 비교하라.`,
        sol: R`$X_L=0$이므로 $P(R_L)=\dfrac{400R_L/2}{(4+R_L)^2+9}=\dfrac{200R_L}{(4+R_L)^2+9}$.
분자·분모를 미분하면 $\dfrac{dP}{dR_L}\propto(4+R_L)^2+9-2R_L(4+R_L)=25-R_L^2$이므로 $R_L=\sqrt{4^2+3^2}=\lvert\mathbf Z_t\rvert=5\,\Omega$에서 최대입니다($R_L<5$에서 증가, $R_L>5$에서 감소).
$P=\dfrac{200\times5}{81+9}=\dfrac{1000}{90}=11.11$ W. 켤레 정합의 12.5 W보다 작은데, 리액턴스 $X_t=3\,\Omega$을 상쇄하지 못해 전류가 줄기 때문입니다.`,
        rubric: R`- 부하 전력 식 $P(R_L)$을 바르게 세움 (3점)
- 미분해 $R_L=\lvert\mathbf Z_t\rvert=5\,\Omega$을 얻고 최대임을 보임 (4점)
- $P=11.11$ W 계산 (2점)
- 켤레 정합(12.5 W)과 비교하고 이유 설명 (1점)` },
      { sec: '11.9', type: 'num', lv: 2, q: R`$L_1=8$ mH, $L_2=2$ mH, 결합 계수 $k=0.75$인 결합 인덕터에 두 전류가 모두 점 단자로 들어가며 $i_1=2$ A, $i_2=1$ A가 흐르고 있다. 저장된 에너지는 몇 mJ인가?`, ans: '23', ansTex: R`23`,
        sol: R`$M=k\sqrt{L_1L_2}=0.75\sqrt{16}=3$ mH. 두 전류가 모두 점으로 들어가므로 상호 항은 $+$입니다.
$$w=\tfrac12(8)(2^2)+\tfrac12(2)(1^2)+(3)(2)(1)=16+1+6=23\ \mathrm{mJ}$$` },
      { sec: '11.9', type: 'open', lv: 3, q: R`주파수 영역 회로에서 1차 회로는 전압원 $\mathbf V=60\angle0^\circ$ V, 직렬 커패시터 $-j20\,\Omega$, 1차 코일 $j40\,\Omega$으로 된 폐회로이고, 2차 회로는 2차 코일 $j30\,\Omega$과 커패시터 $-j70\,\Omega$으로 된 폐회로이다. 상호 임피던스는 $j20\,\Omega$이고 두 메시 전류 $\mathbf I_1$, $\mathbf I_2$는 모두 점 단자로 들어간다. $\mathbf I_1$과 $\mathbf I_2$를 구하라. (강의 문제 P 11.9-13의 변형)`,
        sol: R`두 전류가 모두 점으로 들어가므로 상호 항은 $+j20$입니다.
1차 KVL: $60=(-j20+j40)\mathbf I_1+j20\mathbf I_2=j20\mathbf I_1+j20\mathbf I_2$
2차 KVL: $0=(j30-j70)\mathbf I_2+j20\mathbf I_1=-j40\mathbf I_2+j20\mathbf I_1$
2차 식에서 $\mathbf I_2=\tfrac12\mathbf I_1$. 1차 식에 넣으면 $60=j30\,\mathbf I_1$, $\mathbf I_1=-j2=2\angle-90^\circ$ A, $\mathbf I_2=1\angle-90^\circ$ A.`,
        rubric: R`- 점 규약으로 상호 항의 부호를 바르게 정함 (3점)
- 두 메시의 KVL을 바르게 세움 (4점)
- $\mathbf I_1=2\angle-90^\circ$ A, $\mathbf I_2=1\angle-90^\circ$ A (3점)` },
      { sec: '11.10', type: 'num', lv: 2, q: R`1차에 $-j200\,\Omega$ 커패시터가 직렬로 있고, $4:1$ 이상 변압기($N_1:N_2$)의 2차에 $6+j8\,\Omega$이 연결되어 있다. 1차 단자에서 본 등가 임피던스 $\mathbf Z_{eq}=R+jX$의 $X$는 몇 $\Omega$인가?`, ans: '-72', ansTex: R`-72`,
        sol: R`$(N_1/N_2)^2=16$이므로 $\mathbf Z_{eq}=-j200+16(6+j8)=96+j128-j200=96-j72\,\Omega$. $X=-72\,\Omega$(용량성).` },
      { sec: '11.10', type: 'open', lv: 3, q: R`출력 저항 $R_s=50\,\Omega$이고 내부 전압이 $10\cos\omega t$ V인 앰프를 $8\,\Omega$ 스피커에 연결한다. (a) $1:n$ 이상 변압기로 최대 전력을 보내려면 $n$은? 그때 스피커 전력은? (b) 변압기 없이 직접 연결하면 스피커 전력은? (c) 두 결과를 비교하라.`,
        sol: R`(a) 앰프에서 본 부하 $8/n^2=50$에서 $n^2=0.16$, $n=0.4$. 정합되면 $P=\dfrac{10^2}{8\times50}=0.25$ W이고, 이상 변압기는 손실이 없으므로 이 전력이 모두 스피커로 갑니다.
(b) 직접 연결하면 전류 진폭 $10/58=0.1724$ A, $P=\tfrac12(0.1724)^2(8)=0.119$ W.
(c) 변압기를 쓰면 약 $0.25/0.119=2.1$배의 전력이 스피커에 갑니다. 직접 연결하면 전압 대부분이 큰 $R_s$에 걸리기 때문입니다.`,
        rubric: R`- 반사 임피던스 $R_L/n^2$로 정합 조건을 세워 $n=0.4$ (3점)
- 정합 전력 0.25 W (2점)
- 직접 연결 전력 0.119 W (3점)
- 비교와 이유 (2점)` },
    ],
  });
  EM.proofs.push(
    { ch: 'ch10', id: 'u10-avgp', title: '정현파의 평균 전력과 실효값', keys: ['평균 전력', '실효값'],
      tags: 'average power rms effective value sinusoid 평균 전력 실효값 정현파 적분',
      stmt: R`$v=V_m\cos(\omega t+\theta_V)$, $i=I_m\cos(\omega t+\theta_I)$이면 $P=\tfrac12V_mI_m\cos(\theta_V-\theta_I)$이고, 정현파의 실효값은 진폭의 $1/\sqrt2$이다.`,
      body: R`
**평균 전력.** 곱을 합으로 바꾸면
$$p(t)=\frac{V_mI_m}{2}\cos(\theta_V-\theta_I)+\frac{V_mI_m}{2}\cos(2\omega t+\theta_V+\theta_I).$$
주기 $T=2\pi/\omega$ 동안 둘째 항을 적분하면
$$\int_0^T\cos(2\omega t+\phi)\,dt=\frac{\sin(2\omega T+\phi)-\sin\phi}{2\omega}=\frac{\sin(4\pi+\phi)-\sin\phi}{2\omega}=0$$
이므로 $P=\dfrac1T\int_0^Tp\,dt=\dfrac{V_mI_m}{2}\cos(\theta_V-\theta_I)$입니다.

**실효값.** 정의에 넣고 $\cos^2x=\tfrac12(1+\cos2x)$를 쓰면 같은 이유로 $\cos2x$ 항의 평균이 0이 되어
$$I_{\text{rms}}^2=\frac1T\int_0^TI_m^2\cos^2(\omega t+\theta_I)\,dt=\frac{I_m^2}{2},\qquad I_{\text{rms}}=\frac{I_m}{\sqrt2}.$$
전압도 같으므로 $\tfrac12V_mI_m=\dfrac{V_m}{\sqrt2}\dfrac{I_m}{\sqrt2}=V_{\text{rms}}I_{\text{rms}}$이고, $P=V_{\text{rms}}I_{\text{rms}}\cos(\theta_V-\theta_I)$입니다.`,
      note: R`저항이면 $\theta_V=\theta_I$라 $P=RI_{\text{rms}}^2$로, 실효값의 정의(같은 평균 전력을 내는 직류)와 맞아떨어집니다.` },
    { ch: 'ch10', id: 'u10-cpx', title: '복소 전력의 분해와 보존', keys: ['복소 전력', '복소 전력의 보존'],
      tags: 'complex power reactive power conservation Tellegen 복소 전력 무효 전력 보존 텔레겐',
      stmt: R`$\mathbf S=\tfrac12\mathbf V\mathbf I^*$의 실수부는 평균 전력, 허수부는 무효 전력이고 $\mathbf S=\tfrac12I_m^2\mathbf Z$이다. 회로의 모든 소자가 받는 복소 전력의 합은 0이다.`,
      body: R`
**분해.** $\mathbf V\mathbf I^*=V_me^{j\theta_V}\,I_me^{-j\theta_I}=V_mI_me^{j(\theta_V-\theta_I)}$이므로
$$\mathbf S=\frac{V_mI_m}{2}\cos(\theta_V-\theta_I)+j\frac{V_mI_m}{2}\sin(\theta_V-\theta_I)=P+jQ.$$
$\mathbf V=\mathbf Z\mathbf I$를 넣으면 $\mathbf S=\tfrac12\mathbf Z\,\mathbf I\mathbf I^*=\tfrac12\lvert\mathbf I\rvert^2\mathbf Z$, 같은 방식으로 $\mathbf I=\mathbf V/\mathbf Z$를 넣으면 $\mathbf S=\lvert\mathbf V\rvert^2/(2\mathbf Z^*)$입니다.

**보존.** 회로의 노드 전압을 $\mathbf V_a$라 하고, 소자 $k$가 노드 $a(k)$에서 $b(k)$로 전류 $\mathbf I_k$를 흘린다고 하면 (수동 부호 규약) 소자 전압은 $\mathbf V_k=\mathbf V_{a(k)}-\mathbf V_{b(k)}$입니다. 합을 노드별로 다시 묶으면
$$\sum_k\mathbf V_k\mathbf I_k^*=\sum_k\big(\mathbf V_{a(k)}-\mathbf V_{b(k)}\big)\mathbf I_k^*=\sum_{\text{노드 }a}\mathbf V_a\Big(\sum_{\text{노드 }a\text{에서 나가는 }k}\mathbf I_k-\sum_{\text{노드 }a\text{로 들어오는 }k}\mathbf I_k\Big)^*.$$
괄호 안은 KCL에 의해 0입니다(켤레를 취해도 0). 따라서 $\sum_k\mathbf S_k=0$이고, 실수부와 허수부에서 $\sum P_k=0$, $\sum Q_k=0$이 나옵니다.`,
      note: R`증명에 쓴 것은 KVL(소자 전압 = 노드 전압의 차)과 KCL뿐이라 소자의 종류와 선형성에 무관합니다. 이것을 텔레겐 정리라 부릅니다.` },
    { ch: 'ch10', id: 'u10-pfc', title: '역률 개선에 필요한 병렬 커패시터', keys: ['역률 개선'],
      tags: 'power factor correction capacitor 역률 개선 커패시터 무효 전력 보상',
      stmt: R`평균 전력 $P$, 역률각 $\theta$인 부하에 병렬 커패시터 $C$를 달아 역률각을 $\theta_c$로 줄이려면 $\omega CV_{\text{rms}}^2=P(\tan\theta-\tan\theta_c)$이다. 부하가 $R+jX$이면 $\omega C=\dfrac{R}{R^2+X^2}(\tan\theta-\tan\theta_c)$.`,
      body: R`
커패시터는 부하와 병렬이라 같은 전압 $\mathbf V$를 받으므로 부하의 $P$, $Q=P\tan\theta$는 그대로입니다. 커패시터의 복소 전력은 $\mathbf Z_C=-j/(\omega C)$에서
$$\mathbf S_C=\frac{\lvert\mathbf V\rvert^2}{2\mathbf Z_C^*}=\frac{\lvert\mathbf V\rvert^2}{2}\cdot\frac{\omega C}{j}=-j\omega CV_{\text{rms}}^2.$$
보존에 의해 전원 쪽에서 본 전체는 $P+j(P\tan\theta-\omega CV_{\text{rms}}^2)$이고, 그 각이 $\theta_c$가 되려면
$$\frac{P\tan\theta-\omega CV_{\text{rms}}^2}{P}=\tan\theta_c\ \Longrightarrow\ \omega CV_{\text{rms}}^2=P(\tan\theta-\tan\theta_c).$$
부하가 $\mathbf Z=R+jX$이면 $P=V_{\text{rms}}^2\dfrac{R}{R^2+X^2}$(어드미턴스의 실수부)이므로 양변을 $V_{\text{rms}}^2$으로 나누어 $\omega C=\dfrac{R}{R^2+X^2}(\tan\theta-\tan\theta_c)$를 얻습니다.

**어드미턴스로 본 같은 결과.** $\mathbf Y_p=\dfrac{R-jX}{R^2+X^2}+j\omega C$의 각이 $-\theta_c$가 되는 조건 $\dfrac{X/(R^2+X^2)-\omega C}{R/(R^2+X^2)}=\tan\theta_c$를 정리해도 같은 식이 나옵니다.`,
      note: R`$\theta_c=0$(역률 1)이면 $\omega C=X/(R^2+X^2)$로, 커패시터의 서셉턴스가 부하 어드미턴스의 허수부를 정확히 지웁니다.` },
    { ch: 'ch10', id: 'u10-psup', title: '주파수가 다른 전류의 평균 전력은 더해진다', keys: ['전력의 중첩'],
      tags: 'power superposition different frequencies orthogonality 전력 중첩 주파수 직교',
      stmt: R`$i_1=I_1\cos(m\omega t+\phi)$, $i_2=I_2\cos(n\omega t+\theta)$($m\ne n$인 음이 아닌 정수)가 저항 $R$에 함께 흐르면 $P=\tfrac12RI_1^2+\tfrac12RI_2^2$이다. $m=n$이면 $RI_1I_2\cos(\phi-\theta)$가 더해진다.`,
      body: R`
$P=\dfrac1T\int_0^TR(i_1+i_2)^2dt=P_1+P_2+\dfrac{2R}{T}\int_0^Ti_1i_2\,dt$이고, $T=2\pi/\omega$는 두 전류의 공통 주기입니다. 곱을 합으로 바꾸면
$$i_1i_2=\frac{I_1I_2}{2}\Big[\cos\big((m-n)\omega t+\phi-\theta\big)+\cos\big((m+n)\omega t+\phi+\theta\big)\Big].$$
정수 $q\ne0$에 대해 $\int_0^T\cos(q\omega t+c)\,dt=\dfrac{\sin(2\pi q+c)-\sin c}{q\omega}=0$입니다.
- $m+n\ge1$이므로 둘째 항의 적분은 항상 0입니다.
- $m\ne n$이면 첫째 항도 0이라 $P=P_1+P_2$.
- $m=n$이면 첫째 항이 상수 $\cos(\phi-\theta)$라 $\dfrac{2R}{T}\cdot\dfrac{I_1I_2}{2}\cos(\phi-\theta)\,T=RI_1I_2\cos(\phi-\theta)$가 남습니다.

$m=0$으로 두면 직류 성분($\phi=0$이면 $i_1=I_1$)도 같은 논리로 포함됩니다. 다만 직류의 평균 전력은 $\tfrac12$이 없는 $RI_1^2$입니다.`,
      note: R`서로 다른 주파수의 코사인은 한 주기에서 “직교”한다는 것이 핵심입니다. 두 주파수의 비가 유리수가 아니어서 공통 주기가 없어도, 긴 시간 평균을 취하면 교차항은 0으로 갑니다.` },
    { ch: 'ch10', id: 'u10-mpt', title: '켤레 정합에서 부하 전력이 최대가 된다', keys: ['최대 전력 전달 정리'],
      tags: 'maximum power transfer conjugate match Thevenin 최대 전력 전달 켤레 정합 테브난',
      stmt: R`테브난 등가 $\mathbf V_t$, $\mathbf Z_t=R_t+jX_t$에 연결된 부하 $\mathbf Z_L=R_L+jX_L$의 평균 전력은 $\mathbf Z_L=\mathbf Z_t^*$일 때 최대이고 그 값은 $\lvert\mathbf V_t\rvert^2/(8R_t)$이다. $X_L=0$으로 제한되면 $R_L=\lvert\mathbf Z_t\rvert$에서 최대이다.`,
      body: R`
$\mathbf I=\mathbf V_t/(\mathbf Z_t+\mathbf Z_L)$이므로
$$P(R_L,X_L)=\frac{\lvert\mathbf V_t\rvert^2}{2}\cdot\frac{R_L}{(R_t+R_L)^2+(X_t+X_L)^2}.$$
**1단계 ($X_L$).** $R_L>0$을 고정하면 분모의 $(X_t+X_L)^2\ge0$이 0일 때 $P$가 가장 크므로 $X_L=-X_t$.

**2단계 ($R_L$).** 그러면 $f(R_L)=\dfrac{R_L}{(R_t+R_L)^2}$을 최대로 하면 됩니다.
$$f'(R_L)=\frac{(R_t+R_L)^2-2R_L(R_t+R_L)}{(R_t+R_L)^4}=\frac{R_t-R_L}{(R_t+R_L)^3}$$
이 $R_L<R_t$에서 양, $R_L>R_t$에서 음이므로 $R_L=R_t$에서 최대입니다. 이때 $P_{\max}=\dfrac{\lvert\mathbf V_t\rvert^2}{2}\cdot\dfrac{R_t}{4R_t^2}=\dfrac{\lvert\mathbf V_t\rvert^2}{8R_t}$.

**저항만 고를 때.** $X_L=0$이면 $g(R_L)=\dfrac{R_L}{(R_t+R_L)^2+X_t^2}$의 도함수 분자는 $(R_t+R_L)^2+X_t^2-2R_L(R_t+R_L)=R_t^2+X_t^2-R_L^2$이므로 $R_L=\sqrt{R_t^2+X_t^2}=\lvert\mathbf Z_t\rvert$에서 최대입니다.`,
      note: R`$X_t=0$이면 두 결과 모두 저항 회로의 $R_L=R_t$로 돌아갑니다.` },
    { ch: 'ch10', id: 'u10-xfmr', title: '결합 인덕터의 전압, 결합 계수의 상한, 이상 변압기', keys: ['결합 인덕터의 전압', '결합 계수', '이상 변압기'],
      tags: 'mutual inductance dot convention coupling coefficient energy ideal transformer turns ratio impedance reflection 결합 계수 에너지 이상 변압기 권수비 임피던스 변환',
      stmt: R`두 코일의 자속을 더하면 $v_1=L_1i_1'\pm Mi_2'$, $v_2=L_2i_2'\pm Mi_1'$이다. 저장 에너지가 음이 될 수 없으므로 $M\le\sqrt{L_1L_2}$, 곧 $k\le1$이다. $k=1$이고 $L_1,L_2\to\infty$인 극한에서 $v_2=(N_2/N_1)v_1$, $i_1=-(N_2/N_1)i_2$, $p=0$, $\mathbf Z_{eq}=(N_1/N_2)^2\mathbf Z$가 성립한다.`,
      body: R`
**전압 식.** 같은 철심에서 두 코일의 전류가 만든 자속은 더해집니다(선형 자기 회로). 먼저 누설 자속이 없다고 보면, 두 전류가 모두 점 단자로 들어갈 때 두 자속의 방향이 같아 $\Phi=\mathcal P(N_1i_1+N_2i_2)$이고, 패러데이 법칙으로
$$v_1=N_1\frac{d\Phi}{dt}=\mathcal PN_1^2\frac{di_1}{dt}+\mathcal PN_1N_2\frac{di_2}{dt}=L_1\frac{di_1}{dt}+M\frac{di_2}{dt},$$
$v_2=N_2\,d\Phi/dt=L_2\,di_2/dt+M\,di_1/dt$입니다. $M=\mathcal PN_1N_2$가 두 식에서 같다는 것도 여기서 나옵니다. 한 전류가 점이 없는 단자로 들어가면 그 자속이 반대 방향이라 $M$ 항의 부호가 바뀝니다. 이것이 점 규약의 내용입니다. 누설 자속이 있으면 각 코일만 지나는 자속이 자기 인덕턴스에만 더해지므로 식의 모양은 그대로이고 $M$이 $\sqrt{L_1L_2}$보다 작아질 뿐입니다.

**에너지와 $k\le1$.** 두 전류가 점으로 들어갈 때 순시 전력은 $p=v_1i_1+v_2i_2=L_1i_1i_1'+L_2i_2i_2'+M(i_1i_2)'$이므로, 전류가 0에서 시작했다면
$$w=\tfrac12L_1i_1^2+\tfrac12L_2i_2^2+Mi_1i_2$$
($-M$이면 마지막 항의 부호만 바뀜). 수동 소자에 저장된 에너지는 어떤 $i_1,i_2$에서도 0 이상이어야 합니다. $i_2\ne0$으로 나누고 $x=i_1/i_2$로 두면 $w=\tfrac12i_2^2(L_1x^2\pm2Mx+L_2)$이고, 이차식이 모든 $x$에서 0 이상이려면 판별식이 $4M^2-4L_1L_2\le0$, 곧 $M\le\sqrt{L_1L_2}$입니다.

**전압비.** $k=1$이면 두 코일이 같은 자속 $\Phi$를 공유하므로 $v_1=N_1\,d\Phi/dt$, $v_2=N_2\,d\Phi/dt$이고 $v_2/v_1=N_2/N_1$입니다.

**전류비.** $v_1=L_1i_1'+Mi_2'$를 $L_1$로 나누면 $v_1/L_1=i_1'+\dfrac{M}{L_1}i_2'$. 이상 변압기는 $L_1\to\infty$(철심의 퍼미언스가 무한)로 보므로 좌변이 0이 되고, $M/L_1=\sqrt{L_2/L_1}=N_2/N_1$이므로 $i_1'=-\dfrac{N_2}{N_1}i_2'$, 직류 성분이 없으면 $i_1=-\dfrac{N_2}{N_1}i_2$.

**전력과 임피던스.** $p=v_1i_1+v_2i_2=v_1\Big(-\dfrac{N_2}{N_1}i_2\Big)+\dfrac{N_2}{N_1}v_1i_2=0$. 2차에 $\mathbf Z$를 달면 $\mathbf V_2=-\mathbf Z\mathbf I_2$(전류가 점으로 들어가므로)이고
$$\mathbf Z_{eq}=\frac{\mathbf V_1}{\mathbf I_1}=\frac{(N_1/N_2)\mathbf V_2}{-(N_2/N_1)\mathbf I_2}=\Big(\frac{N_1}{N_2}\Big)^2\Big(-\frac{\mathbf V_2}{\mathbf I_2}\Big)=\Big(\frac{N_1}{N_2}\Big)^2\mathbf Z.$$`,
      note: R`$k=1$만으로는 전압비만 나오고, 전류비에는 인덕턴스가 무한히 크다는 가정이 더 필요합니다. 유한한 $L_1$이면 2차가 열려 있어도 1차에 여자 전류 $\mathbf V_1/(j\omega L_1)$이 흐릅니다.` },
  );
})();
