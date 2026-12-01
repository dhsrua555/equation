/* 기초회로이론 09 — 정현파 정상상태 해석: 페이저, 임피던스, 교류 회로의 노드·메시·테브난, 중첩, 완전 응답 (Dorf 10장) */
window.EM = window.EM || { chapters: [], exams: [], proofs: [] };
EM.proofs = EM.proofs || [];
(function () {
  const R = String.raw;
  EM.chapters.push({
    n: 9, part: 'C', title: '정현파 정상상태 해석', en: 'Sinusoidal Steady-State Analysis', ref: 'Dorf 10장', plot: 'ci09',
    fig: R`복소평면에서 도는 페이저(왼쪽 원)와 그 그림자인 정현파 $A_k\cos(\omega t+\theta_k)$의 묶음: 진폭과 위상만 다르고 주파수는 모두 같습니다`,
    tagline: R`정현파를 복소평면에서 도는 화살표 하나로 보면, 미분방정식은 복소수 나눗셈이 되고 인덕터와 커패시터도 저항처럼 옴의 법칙을 따릅니다.`,
    summary: R`정현파 전원이 있는 선형 회로는 자연 응답이 사라진 뒤 입력과 **같은 주파수의 정현파**로 정착하므로, 구할 것은 각 전압·전류의 진폭과 위상 두 개뿐입니다. 이 단원은 정현파 $A\cos(\omega t+\theta)$를 복소수 **페이저** $A\angle\theta$로 바꾸어 미분을 $j\omega$ 곱하기로 만들고, 저항·인덕터·커패시터를 **임피던스** $R$, $j\omega L$, $1/(j\omega C)$로 바꿉니다. 그러면 직렬·병렬 합성, 분압·분류, 노드·메시 방정식, 테브난·노턴 등가 회로, 연산 증폭기의 이득이 저항 회로와 똑같은 모양의 복소수 계산이 됩니다. 주파수가 다른 전원은 중첩으로 따로 풀어 시간 영역에서 더하고, 스위치가 바뀌는 회로는 페이저로 구한 강제 응답에 자연 응답을 더해 완전 응답을 얻습니다. 교류 전력은 다음 단원에서 다룹니다.`,
    goals: [
      R`정현파의 진폭·주파수·위상을 읽고, 두 정현파의 앞섬·뒤짐과 시간 지연을 계산할 수 있다`,
      R`정현파와 페이저를 서로 바꾸고, 극형식과 직교형식으로 페이저를 계산할 수 있다`,
      R`R, L, C와 종속 전원을 주파수 영역 회로로 바꾸고 임피던스의 직병렬 합성과 분압·분류를 쓸 수 있다`,
      R`페이저로 노드·메시 방정식을 세우고 테브난·노턴 등가 회로를 구할 수 있다`,
      R`주파수가 다른 전원이 섞인 회로를 중첩으로 풀고, 연산 증폭기 교류 회로의 이득을 구할 수 있다`,
      R`스위치가 바뀌는 정현파 회로의 완전 응답을 구할 수 있다`,
    ],
    sections: [
      { k: '10.2', src: 'Dorf 10.2 · 강의 슬라이드 6–8 (RL 회로 풀이는 보충)', title: '정현파 전원과 정상상태', body: R`
**교류 회로**(ac circuit)는 정현파 전원으로 구동되는 선형 회로가 **정상상태**(steady state)에 이른 것을 말합니다. 7단원[[ch07|1차 회로의 완전 응답: 자연 응답과 강제 응답의 합.]]과 8단원[[ch08|2차 회로의 완전 응답.]]에서 본 것처럼 완전 응답은 자연 응답과 강제 응답의 합 $v(t)=v_n(t)+v_f(t)$입니다. 저항이 있는 회로에서 자연 응답은 지수적으로 사라지므로 시간이 충분히 지나면 강제 응답만 남습니다. 이것이 정상상태 응답이고, 입력이 정현파이면 **입력과 같은 주파수의 정현파**이며 진폭과 위상만 다릅니다. 이 단원은 그 진폭과 위상을 미분방정식 없이 구하는 방법을 다룹니다.

:::def 정현파
$$v(t)=A\cos(\omega t+\theta)$$
- $A$: **진폭**(amplitude). $v$는 $-A$와 $A$ 사이를 오갑니다.
- $T$: **주기**(period). $v(t+T)=v(t)$를 만족하는 가장 작은 양수입니다.
- $f=1/T$: **주파수**(frequency) [Hz], $\omega=2\pi f=2\pi/T$: **각주파수**(angular frequency) [rad/s].
- $\theta$: **위상각**(phase angle). 파형을 시간축에서 $t_a=\theta/\omega$만큼 앞당긴 것과 같습니다: $A\cos\big(\omega(t+t_a)\big)=A\cos(\omega t+\omega t_a)$.
:::

슬라이드는 $A\sin\omega t$로 시작하지만, 이 단원에서는 정현파를 **항상 코사인으로** 적습니다. 다음 절의 페이저가 코사인을 기준으로 정의되기 때문입니다. $\omega t$는 라디안이고 $\theta$는 관례상 도(°)로 적는 일이 많으므로, $\omega t+\theta$를 계산할 때는 단위를 한쪽으로 맞춰야 합니다.

### 앞섬과 뒤짐
주파수가 같은 두 정현파 $v_1=A_1\cos(\omega t+\theta_1)$, $v_2=A_2\cos(\omega t+\theta_2)$에서 $\theta_2>\theta_1$이면 $v_2$가 $v_1$보다 $\theta_2-\theta_1$만큼 **앞선다**(lead)고 하고, 반대면 **뒤진다**(lag)고 합니다. 앞선 파형이 같은 봉우리에 먼저 도달합니다. 위상차를 시간으로 바꾸면
$$t_d=\frac{\theta_2-\theta_1}{\omega}\qquad(\theta\text{는 라디안})$$
비교하기 전에 두 파형을 **같은 모양**, 곧 진폭이 양수인 코사인으로 고쳐 써야 합니다. 다음 항등식이 자주 쓰입니다.
$$\sin x=\cos(x-90^\circ),\qquad -\cos x=\cos(x\pm180^\circ),\qquad -\sin x=\cos(x+90^\circ)$$

:::fig c09Shift
:::

:::ex 예제 1 (위상차와 시간 지연)
$v_1(t)=10\cos(200t+45^\circ)$ V, $v_2(t)=8\sin(200t+15^\circ)$ V일 때 $v_2$는 $v_1$보다 얼마나 앞서거나 뒤지는가?
---
$v_2$를 코사인으로 고칩니다: $v_2=8\cos(200t+15^\circ-90^\circ)=8\cos(200t-75^\circ)$. 위상차는 $\theta_2-\theta_1=-75^\circ-45^\circ=-120^\circ=-\tfrac{2\pi}{3}$ rad이므로 $v_2$가 $120^\circ$ 뒤집니다. 시간으로는
$$t_d=\frac{2\pi/3}{200}=10.47\ \text{ms}$$
만큼 늦게 같은 봉우리에 도달합니다(위 그림). 위상차에 $360^\circ$를 더해 “$240^\circ$ 앞선다”고 해도 틀리지는 않지만, 관례상 크기가 $180^\circ$ 이하인 쪽으로 말합니다.
:::

:::warn 같은 함수, 같은 주파수, 양의 진폭에서 비교
$\sin$과 $\cos$을 섞은 채 위상각을 빼거나 진폭에 음의 부호가 붙은 채 비교하면 $90^\circ$나 $180^\circ$씩 틀립니다. 주파수가 다른 두 정현파는 위상차가 시간에 따라 변하므로 앞섬·뒤짐을 말할 수 없습니다.
:::

### 정상상태 응답은 왜 같은 주파수의 정현파인가
저항 $R$과 인덕터 $L$이 직렬로 $v_s=V_m\cos\omega t$에 연결된 회로를 미분방정식으로 풀어 봅니다. KVL에서
$$L\frac{di}{dt}+Ri=V_m\cos\omega t$$
강제 응답을 $i_f=A_1\cos\omega t+A_2\sin\omega t$로 놓고 대입한 뒤 $\cos\omega t$와 $\sin\omega t$의 계수를 각각 맞추면
$$RA_1+\omega LA_2=V_m,\qquad RA_2-\omega LA_1=0$$
이 연립방정식을 풀어 진폭-위상 꼴로 합치면 다음을 얻습니다.

:::key RL 회로의 정상상태 응답
$$i_f(t)=\frac{V_m}{\sqrt{R^2+\omega^2L^2}}\cos\!\left(\omega t-\tan^{-1}\frac{\omega L}{R}\right)$$
전류는 입력과 같은 주파수이고, 진폭은 $V_m/\sqrt{R^2+\omega^2L^2}$, 위상은 입력보다 $\tan^{-1}(\omega L/R)$만큼 뒤집니다. 자연 응답 $Ke^{-t/\tau}$($\tau=L/R$)가 사라지면 이것만 남습니다.
:::

:::ex 예제 2 (RL 회로의 정상상태)
$R=4\ \Omega$과 $L=30$ mH가 $v_s=10\cos100t$ V에 직렬로 연결되어 있다. 정상상태 전류는?
---
$\omega L=100\times0.03=3\ \Omega$이므로 진폭은 $10/\sqrt{4^2+3^2}=2$ A, 위상은 $-\tan^{-1}(3/4)=-36.87^\circ$입니다.
$$i_f(t)=2\cos(100t-36.87^\circ)\ \text{A}$$
계수로 확인하면 $A_1=RV_m/(R^2+\omega^2L^2)=1.6$, $A_2=\omega LV_m/(R^2+\omega^2L^2)=1.2$이고 $\sqrt{1.6^2+1.2^2}=2$, $\tan^{-1}(1.2/1.6)=36.87^\circ$로 같습니다. 시정수가 $\tau=L/R=7.5$ ms이므로 전원을 연결하고 약 $5\tau\approx38$ ms가 지나면 이 정상상태만 남습니다.
:::

:::idea 미분방정식은 여기서 한 번만
1차 회로 하나에도 연립방정식과 삼각함수 합성이 필요했습니다. 소자가 늘어나면 이 방법은 금방 감당할 수 없습니다. 다음 절에서는 코사인 대신 복소 지수 $e^{j\omega t}$를 넣어 미분을 $j\omega$ 곱하기로 바꾸고, 같은 답을 나눗셈 한 번으로 얻습니다.
:::
` },
      { k: '10.3', src: 'Dorf 10.3 · 강의 슬라이드 9–14 (복소 지수 풀이는 보충)', title: '페이저', body: R`
### 복소 지수로 풀기
오일러 공식 $e^{j\phi}=\cos\phi+j\sin\phi$에서 $\cos\omega t=\Re\{e^{j\omega t}\}$입니다. 회로의 미분방정식은 계수가 실수인 선형 방정식이므로, 입력 $V_me^{j\omega t}$에 대한 복소 응답을 구한 뒤 실수부를 취하면 입력 $V_m\cos\omega t$에 대한 응답이 됩니다. 앞 절의 RL 회로에 $i=\mathbf Ie^{j\omega t}$를 넣으면 $\frac{d}{dt}e^{j\omega t}=j\omega e^{j\omega t}$이므로
$$(R+j\omega L)\,\mathbf Ie^{j\omega t}=V_me^{j\omega t}\quad\Longrightarrow\quad \mathbf I=\frac{V_m}{R+j\omega L}=\frac{V_m}{\sqrt{R^2+\omega^2L^2}}\angle{-\tan^{-1}\tfrac{\omega L}{R}}$$
미분방정식이 복소수 나눗셈 하나로 바뀌었고, $\Re\{\mathbf Ie^{j\omega t}\}$는 앞 절의 결과와 정확히 같습니다. 정상상태에서는 모든 전압과 전류가 같은 $e^{j\omega t}$를 공유하므로 그 앞의 복소수 계수만 기록하면 됩니다. 그것이 페이저입니다.

:::def 페이저 (phasor)
정현파 $v(t)=A\cos(\omega t+\theta)$의 **페이저**는 진폭과 위상각을 담은 복소수
$$\mathbf V=A\angle\theta=Ae^{j\theta},\qquad v(t)=\Re\{\mathbf Ve^{j\omega t}\}$$
입니다. 페이저의 크기는 진폭, 각은 위상각과 같습니다. 굵은 대문자($\mathbf V$, $\mathbf I$)로 쓰며, $\omega$는 따로 기억해 둡니다.
:::

:::hand 사인이 아니라 코사인
강의는 “정현파를 코사인으로 쓴 다음 페이저로 바꾼다”는 순서를 강조했습니다. $8\sin(200t+15^\circ)$의 페이저는 $8\angle15^\circ$가 아니라 $8\angle{-75^\circ}$입니다.
:::

### 복소평면의 페이저
페이저는 복소평면의 점, 또는 원점에서 그 점으로 가는 화살표입니다. $e^{j\omega t}$를 곱하면 이 화살표가 각속도 $\omega$로 시계 반대 방향으로 돌고, 그 실수축 그림자가 $v(t)$입니다.

| 극형식 | 직교형식 |
|---|---|
| $\mathbf V=A\angle\theta$ | $\mathbf V=a+jb$ |
| $A=\sqrt{a^2+b^2}$ | $a=A\cos\theta=\Re\{\mathbf V\}$ |
| $\theta=\tan^{-1}(b/a)$ ($a>0$), $\ 180^\circ-\tan^{-1}\big(b/(-a)\big)$ ($a<0$) | $b=A\sin\theta=\Im\{\mathbf V\}$ |

덧셈과 뺄셈은 직교형식에서, 곱셈과 나눗셈은 극형식에서 합니다.
$$\mathbf V_1\pm\mathbf V_2=(a\pm c)+j(b\pm d),\qquad (E\angle\theta)(F\angle\phi)=EF\angle(\theta+\phi),\qquad \frac{E\angle\theta}{F\angle\phi}=\frac{E}{F}\angle(\theta-\phi)$$
켤레는 $(a+jb)^*=a-jb=E\angle{-\theta}$입니다. 특히 $j=1\angle90^\circ$이므로 $j$를 곱하면 페이저가 $90^\circ$ 돌고, $1/j=-j$를 곱하면 $-90^\circ$ 돕니다. 직교형식에서 극형식으로 바꿀 때는 사분면을 확인합니다: $-4-j3$은 $\tan^{-1}(3/4)=36.87^\circ$가 아니라 $5\angle{-143.13^\circ}$입니다.

:::key 시간 미분과 페이저
$v(t)\leftrightarrow\mathbf V$이면
$$\frac{dv}{dt}\ \leftrightarrow\ j\omega\mathbf V,\qquad \int v\,dt\ \leftrightarrow\ \frac{\mathbf V}{j\omega}$$
시간 영역의 미분과 적분이 주파수 영역에서는 $j\omega$ 곱하기와 나누기가 됩니다.
:::

:::key 페이저 형태의 키르히호프 법칙
같은 주파수의 정상상태에서
$$\sum_{\text{고리}}\mathbf V_i=0,\qquad \sum_{\text{노드}}\mathbf I_k=0$$
KVL과 KCL은 순시값뿐 아니라 페이저에 대해서도 그대로 성립합니다.
:::

이유는 간단합니다. 고리를 따라 $\sum v_i(t)=\Re\{e^{j\omega t}\sum\mathbf V_i\}=0$이 **모든 시각**에 성립해야 합니다. $t=0$을 넣으면 $\Re\{\sum\mathbf V_i\}=0$이고, $t=\pi/(2\omega)$를 넣으면 $e^{j\omega t}=j$이므로 $\Im\{\sum\mathbf V_i\}=0$입니다. 실수부와 허수부가 모두 0이면 합 자체가 0입니다.

:::ex 예제 1 (교류 회로의 KVL)
$R=300\ \Omega$과 $C=25$ μF가 전원 $v_s=25\cos(100t+15^\circ)$ V에 직렬로 연결되어 있고, 커패시터 전압이 $v_C=20\cos(100t-22^\circ)$ V로 측정되었다. 저항 전압 $v_R(t)$는?
---
KVL $\mathbf V_s=\mathbf V_R+\mathbf V_C$를 페이저로 씁니다. 빼기는 직교형식이 편합니다.
$$\mathbf V_R=25\angle15^\circ-20\angle{-22^\circ}=(24.15+j6.47)-(18.54-j7.49)=5.60+j13.96=15.0\angle68.1^\circ\ \text{V}$$
$$v_R(t)=15.0\cos(100t+68.1^\circ)\ \text{V}$$
진폭끼리 빼면 $25-20=5$ V가 되어 틀립니다. 두 전압의 위상이 다르기 때문입니다. 덧붙여 $\mathbf I=\mathbf V_R/R=0.050\angle68.1^\circ$ A이고 $\mathbf V_C/\mathbf I\approx400\angle{-90^\circ}\ \Omega$인데, 이것이 바로 다음 절의 커패시터 임피던스 $1/(j\omega C)=-j400\ \Omega$입니다.
:::

:::warn 페이저는 같은 주파수끼리만
페이저는 $e^{j\omega t}$를 떼어 낸 것이므로 $\omega$가 같은 양끼리만 더할 수 있습니다. 주파수가 다른 전원이 섞이면 중첩[[ch09:10.8|주파수가 다른 전원은 하나씩 따로 풀어 시간 영역에서 더한다.]]을 씁니다. 또 페이저는 시간 함수가 아니므로 “$v(t)=15\angle68.1^\circ$”처럼 쓰면 안 됩니다. 마지막에는 반드시 코사인으로 되돌립니다.
:::
` },
      { k: '10.4', src: 'Dorf 10.4 · 강의 슬라이드 15–25', title: '임피던스와 어드미턴스', body: R`
전압 페이저와 전류 페이저의 비를 **임피던스**(impedance)라고 합니다. 직류 회로의 저항처럼 쓰이지만 복소수입니다.

:::def 임피던스와 어드미턴스
소자의 단자 전압 $v=V_m\cos(\omega t+\theta)$와 수동 부호 규약의 전류 $i=I_m\cos(\omega t+\phi)$에 대해
$$\mathbf Z(\omega)=\frac{\mathbf V}{\mathbf I}=\frac{V_m}{I_m}\angle(\theta-\phi)\ \ \Omega,\qquad \mathbf V=\mathbf Z\mathbf I\ \ (\text{교류의 옴의 법칙})$$
$\mathbf Z=R+jX$에서 $R$을 **저항**(resistance), $X$를 **리액턴스**(reactance)라고 합니다. 역수 $\mathbf Y=1/\mathbf Z=G+jB$ [S]는 **어드미턴스**(admittance)이고 $G$는 컨덕턴스, $B$는 서셉턴스입니다.
:::

:::key 소자의 임피던스
$$\mathbf Z_R=R,\qquad \mathbf Z_L=j\omega L,\qquad \mathbf Z_C=\frac{1}{j\omega C}=-\frac{j}{\omega C}$$
저항의 전압과 전류는 같은 위상이고, 인덕터의 전압은 전류보다 $90^\circ$ 앞서며, 커패시터의 전류는 전압보다 $90^\circ$ 앞섭니다.
:::

커패시터로 확인해 봅니다. $v_C=A\cos(\omega t+\theta)$이면 $i_C=C\,dv_C/dt=-C\omega A\sin(\omega t+\theta)=C\omega A\cos(\omega t+\theta+90^\circ)$이므로 $\mathbf I_C=C\omega A\angle(\theta+90^\circ)=j\omega C\,\mathbf V_C$입니다. 인덕터는 같은 계산에서 $v$와 $i$의 역할만 바뀌어 $\mathbf V_L=j\omega L\,\mathbf I_L$이 됩니다.

:::fig c09Elem
:::

주파수에 따른 모양도 기억해 둡니다. $\omega\to0$(직류)이면 $\mathbf Z_L\to0$(단락), $\lvert\mathbf Z_C\rvert\to\infty$(개방)이어서 7단원의 직류 정상상태 규칙과 맞고, $\omega\to\infty$이면 반대로 인덕터는 개방, 커패시터는 단락처럼 동작합니다.

**종속 전원**은 제어 관계가 상수배이므로 그대로 옮깁니다. 전류 제어 전압원 $v_b=Ki_a$는 $\mathbf V_b=K\mathbf I_a$가 됩니다.

:::tip 주파수 영역 회로로 바꾸는 순서
1. 모든 독립 전원을 코사인으로 쓰고 페이저로 바꿉니다. 주파수가 하나뿐인지 확인합니다.
2. $R$, $L$, $C$를 그 $\omega$에서의 임피던스로 바꾸고, 종속 전원은 같은 이득으로 둡니다.
3. KVL, KCL, $\mathbf V=\mathbf Z\mathbf I$로 직류 회로처럼 풉니다.
4. 구한 페이저를 $A\cos(\omega t+\theta)$로 되돌립니다.
:::

:::ex 예제 1 (직렬 RLC 회로)
$30\ \Omega$, $65$ mH, $40$ μF가 $v_s=12\cos(1000t+15^\circ)$ V에 직렬로 연결되어 있다. 각 소자의 임피던스와 전류 $i(t)$를 구하라.
---
$\omega=1000$ rad/s에서 $\mathbf Z_R=30\ \Omega$, $\mathbf Z_L=j(1000)(0.065)=j65\ \Omega$, $\mathbf Z_C=1/\big(j(1000)(40\times10^{-6})\big)=-j25\ \Omega$. 직렬이므로 KVL에서 $\mathbf V_s=(\mathbf Z_R+\mathbf Z_L+\mathbf Z_C)\mathbf I$이고
$$\mathbf Z=30+j40=50\angle53.13^\circ\ \Omega,\qquad \mathbf I=\frac{12\angle15^\circ}{50\angle53.13^\circ}=0.24\angle{-38.13^\circ}\ \text{A}$$
$$i(t)=0.24\cos(1000t-38.13^\circ)\ \text{A}$$
소자 전압은 $\mathbf V_R=7.2\angle{-38.13^\circ}$, $\mathbf V_L=j65\,\mathbf I=15.6\angle51.87^\circ$, $\mathbf V_C=-j25\,\mathbf I=6\angle{-128.13^\circ}$ V입니다. 인덕터 전압의 진폭(15.6 V)이 전원의 진폭(12 V)보다 크지만, 커패시터 전압과 위상이 반대여서 KVL은 페이저의 합으로 맞습니다.
:::

### 페이저 그림
페이저를 복소평면에 화살표로 그린 것을 **페이저 그림**(phasor diagram)이라고 합니다. 위상 관계와 KVL·KCL을 한눈에 보여 줍니다. 직렬 회로에서는 공통인 전류 $\mathbf I$를 기준으로 잡고, 소자 전압을 머리-꼬리로 이으면 전원 전압에 닿아야 합니다.

:::fig c09Rlc
:::

그림에서 리액턴스의 합이 $X=65-25=40\ \Omega>0$이므로 전원 전압이 전류보다 $53.13^\circ$ 앞섭니다. 이런 회로를 **유도성**(inductive)이라 하고, $X<0$이어서 전류가 앞서면 **용량성**(capacitive)이라 합니다.

:::ex 예제 2 (종속 전원이 있는 회로)
$v_s=12\cos(1000t+45^\circ)$ V가 $25\ \Omega$ 저항에 걸려 있고 그 전류를 $i_1$이라 하자. 전류 제어 전압원 $v_2=100\,i_1$이 $25\ \Omega$ 저항과 $20$ μF 커패시터의 직렬 회로를 구동한다. 커패시터 전압 $v_o(t)$는?
---
$\mathbf I_1=12\angle45^\circ/25=0.48\angle45^\circ$ A이므로 $\mathbf V_2=100\,\mathbf I_1=48\angle45^\circ$ V입니다. $\mathbf Z_C=1/\big(j(1000)(20\times10^{-6})\big)=-j50\ \Omega$이고 오른쪽 회로는 분압입니다.
$$\mathbf V_o=48\angle45^\circ\cdot\frac{-j50}{25-j50}=48\angle45^\circ\cdot\frac{50\angle{-90^\circ}}{55.90\angle{-63.43^\circ}}=42.93\angle18.43^\circ\ \text{V}$$
$$v_o(t)=42.93\cos(1000t+18.43^\circ)\ \text{V}$$
:::

:::warn 임피던스는 페이저가 아니다
$\mathbf Z$는 두 페이저의 비일 뿐 어떤 정현파도 나타내지 않으므로 시간 함수로 되돌리지 않습니다. 또 $\mathbf Z_L$, $\mathbf Z_C$는 $\omega$에 따라 달라지므로 주파수가 바뀌면 임피던스를 다시 계산해야 합니다.
:::
` },
      { k: '10.5', src: 'Dorf 10.5 · 강의 슬라이드 26–33', title: '임피던스의 직렬·병렬 연결', body: R`
KVL, KCL, 옴의 법칙이 페이저에서도 직류 회로와 같은 모양이므로, 저항 회로에서 얻은 직렬·병렬 합성과 분압·분류 공식도 $R$을 $\mathbf Z$로 바꾸면 그대로 성립합니다.

:::key 직렬·병렬 임피던스
$$\text{직렬: }\mathbf Z_{eq}=\mathbf Z_1+\mathbf Z_2+\cdots+\mathbf Z_n,\qquad \text{병렬: }\frac{1}{\mathbf Z_{eq}}=\frac{1}{\mathbf Z_1}+\cdots+\frac{1}{\mathbf Z_n}\ \ \Big(\mathbf Y_{eq}=\textstyle\sum\mathbf Y_k\Big)$$
두 개가 병렬이면 $\mathbf Z_{eq}=\dfrac{\mathbf Z_1\mathbf Z_2}{\mathbf Z_1+\mathbf Z_2}$입니다.
:::

:::key 페이저 분압·분류
직렬인 두 임피던스에 걸린 전압 $\mathbf V$와 병렬인 두 임피던스로 들어가는 전류 $\mathbf I$는
$$\mathbf V_1=\frac{\mathbf Z_1}{\mathbf Z_1+\mathbf Z_2}\mathbf V,\qquad \mathbf I_1=\frac{\mathbf Z_2}{\mathbf Z_1+\mathbf Z_2}\mathbf I$$
처럼 나뉩니다. 분류에서는 **다른 쪽** 임피던스가 분자에 옵니다.
:::

:::ex 예제 1 (직렬 회로의 전류)
$v_s=100\cos100t$ V에 $9\ \Omega$, $1$ mF, $10$ mH가 직렬로 연결되어 있다. 정상상태 전류 $i(t)$는?
---
$\mathbf Z_C=1/(j\cdot100\cdot10^{-3})=-j10\ \Omega$, $\mathbf Z_L=j\cdot100\cdot0.01=j1\ \Omega$. 직렬 합은 $\mathbf Z=9-j10+j1=9-j9=12.73\angle{-45^\circ}\ \Omega$입니다.
$$\mathbf I=\frac{100\angle0^\circ}{12.73\angle{-45^\circ}}=7.86\angle45^\circ\ \text{A},\qquad i(t)=7.86\cos(100t+45^\circ)\ \text{A}$$
리액턴스가 음수(용량성)이므로 전류가 전압보다 $45^\circ$ 앞섭니다.
:::

:::ex 예제 2 (극성이 뒤집힌 분압)
$v_s=7.28\cos(4t+77^\circ)$ V 전원이 **+ 단자를 아래로** 하여 $3\ \Omega$과 $0.54$ H의 직렬 회로에 연결되어 있다. 인덕터 전압 $v_o$(위가 +)는?
---
$\mathbf Z_L=j\cdot4\cdot0.54=j2.16\ \Omega$. 위쪽을 기준으로 보면 전원 전압은 $-\mathbf V_s$이므로
$$\mathbf V_o=-\mathbf V_s\frac{j2.16}{3+j2.16}=-(7.28\angle77^\circ)(0.584\angle54.25^\circ)=-4.25\angle131.25^\circ=4.25\angle{-48.75^\circ}\ \text{V}$$
$$v_o(t)=4.25\cos(4t-48.75^\circ)\ \text{V}$$
음의 부호는 위상각에서 $180^\circ$를 빼서 흡수합니다.
:::

:::ex 예제 3 (측정값에서 소자 값 찾기)
$C$와 $1\ \Omega$ 저항의 직렬 회로에 $v_s=7.68\cos(2t+47^\circ)$ V를 걸었더니 저항 전압이 $v_o=1.59\cos(2t+125^\circ)$ V였다. $C$는?
---
분압비는 $\dfrac{\mathbf V_o}{\mathbf V_s}=\dfrac{1.59\angle125^\circ}{7.68\angle47^\circ}=0.207\angle78^\circ$입니다. 회로로 쓰면
$$\frac{\mathbf V_o}{\mathbf V_s}=\frac{1}{1+1/(j\omega C)}=\frac{j\omega C}{1+j\omega C},\qquad \angle\frac{\mathbf V_o}{\mathbf V_s}=90^\circ-\tan^{-1}(\omega C)$$
이므로 $\tan^{-1}(\omega C)=12^\circ$, $\omega C=\tan12^\circ=0.2126$, $C=0.2126/2=0.106$ F입니다. 크기로 확인하면 $\omega C/\sqrt{1+(\omega C)^2}=0.208$로 측정값 0.207과 맞습니다.
:::

:::ex 예제 4 (등가 임피던스)
$\omega=1000$ rad/s에서 $2$ μF 커패시터와, $400\ \Omega$과 $300$ mH의 직렬 가지가 병렬이다. 등가 임피던스는?
---
$\mathbf Z_C=-j500\ \Omega$, 다른 가지는 $400+j300\ \Omega$입니다.
$$\mathbf Z_{eq}=\frac{(-j500)(400+j300)}{400+j300-j500}=\frac{150000-j200000}{400-j200}=500-j250\ \Omega=559.0\angle{-26.57^\circ}\ \Omega$$
병렬인데 실수부(500 Ω)가 가지의 저항(400 Ω)보다 커진 것은 두 리액턴스가 부분적으로 상쇄되기 때문입니다. 저항 회로의 “병렬로 묶으면 작아진다”는 직관이 복소수에서는 그대로 통하지 않습니다.
:::

:::warn 크기끼리는 더하지 않는다
$\lvert\mathbf Z_1+\mathbf Z_2\rvert\ne\lvert\mathbf Z_1\rvert+\lvert\mathbf Z_2\rvert$입니다. 예제 1에서 크기를 더하면 $9+10+1=20\ \Omega$이지만 실제 크기는 $12.73\ \Omega$입니다. 합성은 항상 복소수로 하고 마지막에 크기를 잽니다.
:::
` },
      { k: '10.6', src: 'Dorf 10.6 · 강의 슬라이드 34–36', title: '페이저로 세우는 노드·메시 방정식', body: R`
주파수 영역 회로는 저항 회로와 같은 법칙을 따르므로 4단원[[ch04|노드 전압법과 메시 전류법: 노드 전압이나 메시 전류를 미지수로 놓고 KCL·KVL을 세우는 방법.]]의 노드 전압법과 메시 전류법을 그대로 씁니다. 달라지는 것은 계수가 복소수라는 점뿐입니다.

:::note 소자별 규칙 (슬라이드 34)
- 노드 1, 2 사이의 임피던스 $\mathbf Z$에 1에서 2로 흐르는 전류는 $(\mathbf V_1-\mathbf V_2)/\mathbf Z$입니다.
- 두 노드 사이에 전압원 $\mathbf V_s$만 있으면 $\mathbf V_1-\mathbf V_2=\mathbf V_s$이고, 두 노드를 묶은 **초노드**(supernode)에 KCL을 씁니다.
- 두 메시가 공유하는 임피던스에는 $\mathbf I_1-\mathbf I_2$가 흐르고, 공유하는 전류원은 $\mathbf I_1-\mathbf I_2=\mathbf I_s$라는 조건을 줍니다(**초메시**).
:::

:::fig c09Node
:::

:::ex 예제 1 (노드 방정식, 종속 전원 포함)
그림 (a)의 원래 회로는 $20\cos250t$ V 전원, $8\ \Omega$, $36$ mH, $0.25$ mF, 전류원 $1.2\cos(250t+45^\circ)$ A, $80$ mH, 종속 전압원 $4v_a$로 되어 있다. $v_a(t)$를 구하라.
---
$\omega=250$에서 $36$ mH는 $j9\ \Omega$, $0.25$ mF는 $-j16\ \Omega$, $80$ mH는 $j20\ \Omega$입니다(그림 (a)). 노드 a에서 나가는 전류의 합이 0이므로
$$\frac{\mathbf V_a-20}{8+j9}+\frac{\mathbf V_a}{-j16}-1.2\angle45^\circ+\frac{\mathbf V_a-4\mathbf V_a}{j20}=0$$
계수는 $\frac{1}{8+j9}=0.0552-j0.0621$, $\frac{1}{-j16}=j0.0625$, $\frac{-3}{j20}=j0.15$이므로
$$(0.0552+j0.1504)\,\mathbf V_a=\frac{20}{8+j9}+1.2\angle45^\circ=(1.1034-j1.2414)+(0.8485+j0.8485)=1.952-j0.393$$
$$\mathbf V_a=\frac{1.991\angle{-11.38^\circ}}{0.1602\angle69.86^\circ}=12.43\angle{-81.24^\circ}\ \text{V},\qquad v_a(t)=12.43\cos(250t-81.24^\circ)\ \text{V}$$
:::

:::ex 예제 2 (메시 방정식)
그림 (b)는 $45\cos500t$ V 전원, $100\ \Omega$, $80$ mH, $200\ \Omega$, $50$ mH, $25$ μF, $12.5$ μF로 된 회로를 $\omega=500$에서 바꾼 것이다. 메시 전류와 $v_o$를 구하라.
---
임피던스는 $j40$, $j25$, $-j80$, $-j160\ \Omega$입니다. 메시 1(전원, $200\ \Omega$, $-j80$), 메시 2($-j80$, $j25$, $-j160$), 위쪽 메시 3($100\ \Omega$, $j40$, $j25$, $200\ \Omega$)에 KVL을 쓰면, 공유 소자에는 두 메시 전류의 차가 흐르므로
$$\begin{aligned}(200-j80)\mathbf I_1+j80\,\mathbf I_2-200\,\mathbf I_3&=45\\ j80\,\mathbf I_1-j215\,\mathbf I_2-j25\,\mathbf I_3&=0\\ -200\,\mathbf I_1-j25\,\mathbf I_2+(300+j65)\mathbf I_3&=0\end{aligned}$$
풀면
$$\mathbf I_1=0.575\angle25.25^\circ,\quad \mathbf I_2=0.171\angle27.81^\circ,\quad \mathbf I_3=0.374\angle15.16^\circ\ \text{A}$$
$v_o$는 $12.5$ μF의 전압이고 그 소자에는 $\mathbf I_2$만 흐르므로 $\mathbf V_o=-j160\,\mathbf I_2=27.41\angle{-62.19^\circ}$ V, 곧 $v_o(t)=27.41\cos(500t-62.19^\circ)$ V입니다.
:::

:::tip 복소 연립방정식을 다루는 요령
계산기의 복소수 모드나 크라메르 공식을 쓰되, 구한 답을 한 식에 다시 넣어 확인합니다. 미지수가 둘이면 손으로도 충분합니다. 소거는 직교형식으로, 나눗셈은 극형식으로 합니다.
:::

:::warn 제어 변수도 미지수로
종속 전원의 값($4\mathbf V_a$, $5\mathbf I_a$ 등)은 미지수에 의존하므로 상수항으로 넘기지 말고 계수에 넣어야 합니다. 예제 1에서 $4\mathbf V_a$ 때문에 $j20$ 가지의 기여가 $\mathbf V_a/j20$이 아니라 $-3\mathbf V_a/j20$이 되었습니다.
:::
` },
      { k: '10.7', src: 'Dorf 10.7 · 강의 슬라이드 39–43', title: '테브난·노턴 등가 회로', body: R`
4단원[[ch04|테브난·노턴 등가 회로: 선형 회로를 한 단자 쌍에서 전원 하나와 저항 하나로 줄인 것.]]의 등가 회로도 페이저로 그대로 옮겨집니다. 단자 a–b에서 본 선형 회로 A는 전압원 $\mathbf V_{oc}$와 직렬 임피던스 $\mathbf Z_t$(테브난), 또는 전류원 $\mathbf I_{sc}$와 병렬 임피던스 $\mathbf Z_t$(노턴)로 바꿀 수 있습니다.

:::key 교류 테브난·노턴 등가 회로
$$\mathbf V_{oc}=\mathbf Z_t\,\mathbf I_{sc}$$
- $\mathbf V_{oc}$: 단자를 열었을 때의 전압, $\mathbf I_{sc}$: 단자를 단락했을 때 a에서 b로 흐르는 전류.
- $\mathbf Z_t$: 독립 전압원은 단락, 독립 전류원은 개방한 회로 A*에서 단자 쪽으로 본 임피던스. 종속 전원이 있으면 $\mathbf Z_t=\mathbf V_{oc}/\mathbf I_{sc}$나 시험 전원으로 구합니다.
- **전원 변환**: 전압원 $\mathbf V_s$와 직렬 $\mathbf Z$ ⇔ 전류원 $\mathbf V_s/\mathbf Z$와 병렬 $\mathbf Z$.
:::

:::fig c09Thev
:::

:::ex 예제 1 (테브난 등가 회로)
$36\cos160t$ V 전원에 $200\ \Omega$이 직렬로 이어지고, 그 뒤에 $2.25$ H가 병렬로 걸리며, $50$ μF를 지나 단자 a에 이른다. 단자 a–b의 테브난 등가 회로는?
---
$\omega=160$에서 $\mathbf Z_L=j360\ \Omega$, $\mathbf Z_C=-j125\ \Omega$입니다(그림 왼쪽). 단자가 열려 있으면 커패시터에 전류가 없으므로 $\mathbf V_{oc}$는 인덕터 전압이고, 분압으로
$$\mathbf V_{oc}=36\cdot\frac{j360}{200+j360}=31.47\angle29.06^\circ\ \text{V}$$
전원을 단락하면 $200\ \Omega$과 $j360\ \Omega$이 병렬이고 여기에 $-j125\ \Omega$이 직렬입니다.
$$\mathbf Z_t=\frac{200\cdot j360}{200+j360}-j125=(152.83+j84.91)-j125=152.83-j40.09\ \Omega$$
:::

:::ex 예제 2 (전원 변환으로 다시 풀기)
예제 1을 전원 변환만으로 풀어 보라.
---
$36\angle0^\circ$ V와 직렬 $200\ \Omega$을 $36/200=0.18\angle0^\circ$ A와 병렬 $200\ \Omega$으로 바꿉니다. 이제 $200\ \Omega$과 $j360\ \Omega$이 병렬이므로 $174.83\angle29.06^\circ\ \Omega$ 하나로 합칩니다. 이것을 다시 전압원으로 바꾸면 $0.18\times174.83\angle29.06^\circ=31.47\angle29.06^\circ$ V와 직렬 $174.83\angle29.06^\circ=152.83+j84.91\ \Omega$이 되고, 남은 $-j125\ \Omega$을 더하면 예제 1과 같은 $\mathbf Z_t=152.83-j40.09\ \Omega$입니다. 노턴 전류는 $\mathbf I_{sc}=\mathbf V_{oc}/\mathbf Z_t=31.47\angle29.06^\circ/158.0\angle{-14.70^\circ}=0.199\angle43.76^\circ$ A입니다.
:::

:::warn 종속 전원이 있으면 직병렬로 줄이지 않는다
종속 전원은 끄지 않습니다. 이때 $\mathbf Z_t$는 $\mathbf V_{oc}/\mathbf I_{sc}$로 구하거나, 독립 전원만 끈 뒤 단자에 시험 전류 $1\angle0^\circ$ A를 넣어 생기는 단자 전압으로 구합니다. 연습문제에 그런 예가 있습니다.
:::
` },
      { k: '10.8', src: 'Dorf 10.8 · 강의 슬라이드 44–45', title: '주파수가 다른 전원과 중첩', body: R`
주파수가 다른 두 전원이 한 회로에 있으면 전압과 전류는 두 주파수 성분의 합이 되어 **정현파가 아닙니다**. 엄밀히는 교류 회로가 아니며 페이저 하나로 나타낼 수도 없습니다. 하지만 회로가 선형이므로 **중첩의 원리**(superposition)를 쓸 수 있습니다. 여러 입력이 함께 작용할 때의 출력은 입력이 하나씩 작용할 때의 출력의 합입니다.

:::note 중첩으로 푸는 순서
1. 전원 하나만 남기고 나머지 독립 전원을 끕니다: 전압원은 단락(0 V), 전류원은 개방(0 A).
2. 남은 전원의 주파수에서 임피던스를 계산하고 페이저로 풉니다.
3. 결과를 시간 함수 $\lvert\mathbf V_k\rvert\cos(\omega_kt+\angle\mathbf V_k)$로 되돌립니다.
4. 모든 전원에 대해 반복하고 **시간 영역에서** 더합니다.
:::

직류 전원은 $\omega=0$인 정현파로 보면 됩니다. 그때 인덕터는 단락($j\omega L=0$), 커패시터는 개방입니다.

:::fig c09Super
:::

:::ex 예제 1 (두 주파수의 중첩)
위 그림에서 $8\ \Omega$ 저항의 전압 $v_0(t)$를 구하라.
---
**50 rad/s 전원만**: 오른쪽 전원을 단락하면 $150$ mH($j7.5\ \Omega$)가 $8\ \Omega$과 병렬이 됩니다. $2$ mF는 $-j10\ \Omega$입니다.
$$8\parallel j7.5=\frac{j60}{8+j7.5}=3.742+j3.992\ \Omega,\qquad \mathbf V_{01}=20\cdot\frac{3.742+j3.992}{3.742+j3.992-j10}=15.46\angle104.93^\circ\ \text{V}$$
**10 rad/s 전원만**: 왼쪽 전원을 단락하면 $2$ mF($-j50\ \Omega$)가 $8\ \Omega$과 병렬이고, 인덕터는 $j1.5\ \Omega$입니다.
$$8\parallel(-j50)=\frac{-j400}{8-j50}=7.800-j1.248\ \Omega,\qquad \mathbf V_{02}=20\cdot\frac{7.800-j1.248}{7.800-j1.248+j1.5}=20.24\angle{-10.94^\circ}\ \text{V}$$
두 결과를 시간 영역에서 더합니다.
$$v_0(t)=15.46\cos(50t+104.93^\circ)+20.24\cos(10t-10.94^\circ)\ \text{V}$$
같은 커패시터가 50 rad/s에서는 $10\ \Omega$, 10 rad/s에서는 $50\ \Omega$으로 보이듯, 임피던스는 부분 회로마다 다시 계산해야 합니다.
:::

:::warn 다른 주파수의 페이저는 더하지 않는다
$15.46\angle104.93^\circ+20.24\angle{-10.94^\circ}$를 계산하는 것은 의미가 없습니다. 두 화살표가 서로 다른 속도로 돌기 때문에 둘 사이의 각이 계속 변합니다. 반대로 주파수가 같은 전원이 여럿이면 페이저 회로 하나에서 노드·메시 방정식으로 한꺼번에 풀어도 되고, 중첩을 써도 됩니다.
:::
` },
      { k: '10.10', src: 'Dorf 10.10 · 강의 슬라이드 38, 46–47, 52', title: '교류 회로의 연산 증폭기', body: R`
이상적 연산 증폭기의 두 규칙, 곧 입력 단자로 전류가 흐르지 않고($\mathbf I_1=0$) 두 입력 전압이 같다는 조건은 페이저에서도 그대로입니다. 저항 대신 임피던스를 쓰면 반전·비반전 증폭기의 이득이 복소수가 됩니다.

:::key 연산 증폭기의 페이저 이득
$$\text{반전 증폭기: }\frac{\mathbf V_o}{\mathbf V_s}=-\frac{\mathbf Z_2}{\mathbf Z_1},\qquad \text{비반전 증폭기: }\frac{\mathbf V_o}{\mathbf V_s}=\frac{\mathbf Z_1+\mathbf Z_2}{\mathbf Z_1}=1+\frac{\mathbf Z_2}{\mathbf Z_1}$$
$\mathbf Z_1$은 반전 입력과 입력 전원(비반전 증폭기에서는 접지) 사이, $\mathbf Z_2$는 되먹임 경로의 임피던스입니다.
:::

이득이 복소수이므로 크기는 진폭의 증폭률, 각은 출력이 입력보다 앞서는 위상입니다. 저항과 커패시터의 병렬 $\mathbf Z_n=R_n\parallel\frac{1}{j\omega C_n}=\dfrac{R_n}{1+j\omega C_nR_n}$을 입력과 되먹임에 쓰면

:::fig c09OpAmp
:::

$$\frac{\mathbf V_o}{\mathbf V_s}=-\frac{\mathbf Z_2}{\mathbf Z_1}=-\frac{R_2(1+j\omega C_1R_1)}{R_1(1+j\omega C_2R_2)}$$

:::ex 예제 1 (RC 되먹임 반전 증폭기)
반전 증폭기에서 $\mathbf Z_1=R_1=2\ \mathrm{k}\Omega$이고 되먹임은 $R_2=10\ \mathrm{k}\Omega$과 $C_2=0.1$ μF의 병렬이다($C_1$ 없음). $v_s=\cos1000t$ V일 때 $v_o(t)$는?
---
$\omega C_2R_2=1000\times10^{-7}\times10^4=1$이므로 $\mathbf Z_2=\dfrac{10^4}{1+j}=7.071\angle{-45^\circ}\ \mathrm{k}\Omega$입니다.
$$\frac{\mathbf V_o}{\mathbf V_s}=-\frac{7.071\angle{-45^\circ}}{2}=-3.536\angle{-45^\circ}=3.536\angle135^\circ,\qquad v_o(t)=3.54\cos(1000t+135^\circ)\ \text{V}$$
커패시터가 없었다면 이득은 $-5$였습니다. 이 주파수에서는 커패시터가 되먹임 임피던스를 줄여 크기가 $1/\sqrt2$배가 되고 위상이 $45^\circ$ 바뀌었습니다.
:::

:::ex 예제 2 (입력 회로가 있는 비반전 증폭기)
$v_s=125\cos(5000t+15^\circ)$ mV가 $80$ mH를 지나 비반전 입력에 연결되고, 그 단자와 접지 사이에 $300\ \Omega$이 있다. 반전 입력과 접지 사이에는 $4\ \mathrm{k}\Omega$, 되먹임은 $10\ \mathrm{k}\Omega$과 $25$ nF의 병렬이며 출력에 $20\ \mathrm{k}\Omega$ 부하가 있다. $v_o(t)$는?
---
비반전 입력으로는 전류가 흐르지 않으므로 그 전압은 분압입니다. $80$ mH는 $j400\ \Omega$입니다.
$$\mathbf V_+=0.125\angle15^\circ\cdot\frac{300}{300+j400}=0.075\angle{-38.13^\circ}\ \text{V}$$
되먹임의 $25$ nF는 $-j8000\ \Omega$이므로 $\mathbf Z_2=10^4\parallel(-j8000)=3902-j4878\ \Omega$이고
$$\frac{\mathbf V_o}{\mathbf V_+}=1+\frac{3902-j4878}{4000}=1.976-j1.220=2.322\angle{-31.69^\circ}$$
$$\mathbf V_o=0.1741\angle{-69.82^\circ}\ \text{V},\qquad v_o(t)=174.1\cos(5000t-69.82^\circ)\ \text{mV}$$
이상적 연산 증폭기의 출력은 전압원처럼 동작하므로 $20\ \mathrm{k}\Omega$ 부하는 $v_o$에 영향을 주지 않습니다.
:::

:::tip 주파수와 무관한 이득
위 RC 회로에서 $C_1R_1=C_2R_2$이면 분자와 분모의 $(1+j\omega\tau)$가 지워져 이득이 모든 주파수에서 $-R_2/R_1$입니다. 둘이 다르면 이득의 크기와 위상이 주파수에 따라 변하고, 이것이 주파수 응답(11단원)으로 이어집니다.
:::
` },
      { k: '10.11', src: 'Dorf 10.11 · 강의 슬라이드 48–51, 53', title: '정현파 입력의 완전 응답', body: R`
정현파 전원이 있는 회로에서 스위치가 바뀌면 새 정상상태에 이르기 전까지 과도 응답이 섞입니다. 순서는 7단원[[ch07|1차 회로의 완전 응답: 시정수와 초기값으로 정해지는 지수 응답.]]과 같고, 강제 응답을 페이저로 구한다는 점만 다릅니다.

1. 스위칭 뒤 회로를 미분방정식으로 나타냅니다. 1차 회로면 시정수 $\tau$만 알면 충분합니다.
2. 동차방정식의 일반해로, 미지 상수를 가진 **자연 응답**을 씁니다.
3. 스위칭 뒤 회로의 정상상태를 페이저로 풀어 **강제 응답** $x_f(t)$를 얻습니다.
4. 완전 응답은 자연 응답과 강제 응답의 합입니다.
5. 초기 조건으로 상수를 정합니다. $v_C(0^-)$, $i_L(0^-)$는 스위칭 **전** 회로의 정상상태를 페이저로 풀고 $t=0$을 넣어 얻습니다.

:::key 1차 회로의 정현파 완전 응답
스위칭 뒤 회로의 시정수가 $\tau$이고 정상상태 응답이 $x_f(t)=A\cos(\omega t+\theta)$이면
$$x(t)=x_f(t)+\big[x(0^+)-x_f(0^+)\big]e^{-t/\tau},\qquad t\ge0$$
여기서 $x_f(0^+)=A\cos\theta=\Re\{\mathbf X_f\}$입니다.
:::

:::fig c09Complete
:::

:::ex 예제 1 (스위치가 저항 하나를 단락하는 RC 회로)
$12\cos5t$ V 전원, $2\ \Omega$ 두 개, $50$ mF 커패시터가 직렬이고, 첫 번째 $2\ \Omega$에 병렬로 연결된 스위치가 $t=0$에 닫힌다. 스위치가 닫히기 전과 후의 커패시터 전압 $v(t)$는?
---
$\mathbf Z_C=1/(j\cdot5\cdot0.05)=-j4\ \Omega$입니다.

**$t<0$** (저항 $4\ \Omega$): $\mathbf V=12\cdot\dfrac{-j4}{4-j4}=8.485\angle{-45^\circ}$ V, 곧 $v(t)=8.49\cos(5t-45^\circ)$ V. 따라서 $v(0^-)=8.485\cos(-45^\circ)=6$ V이고, 커패시터 전압은 연속이므로 $v(0^+)=6$ V입니다.

**$t>0$** (저항 $2\ \Omega$): 강제 응답은 $\mathbf V_f=12\cdot\dfrac{-j4}{2-j4}=10.73\angle{-26.57^\circ}$ V이고 $v_f(0)=\Re\{\mathbf V_f\}=9.6$ V. 시정수는 $\tau=RC=2\times0.05=0.1$ s입니다.
$$v(t)=10.73\cos(5t-26.57^\circ)+(6-9.6)e^{-10t}=10.73\cos(5t-26.57^\circ)-3.6e^{-10t}\ \text{V}\quad(t\ge0)$$
$5\tau=0.5$ s가 지나면 지수항은 사실상 사라지고 새 정상상태만 남습니다(그림).
:::

:::ex 예제 2 (입력과 스위치에 따른 응답의 모양)
$2$ H 인덕터를 가진 다음 회로들의 인덕터 전류를 구하라. (가) $4+8u(t)$ V가 $6\ \Omega$, $2$ H에 직렬. (나) $12\cos5t$ V가 $6\ \Omega$, $2$ H에 직렬. (다) $12e^{-5t}u(t)$ V가 $6\ \Omega$과 $2$ H의 병렬에 직접 연결. (라) $12$ V, $4\ \Omega$, $2\ \Omega$, $2$ H의 직렬에서 $4\ \Omega$과 $2\ \Omega$ 사이의 노드가 $t=0$에 접지로 단락됨.
---
| 회로 | 입력 | 인덕터 전류 |
|---|---|---|
| (가) | 계단 | $i(0)=4/6$ A, $i(\infty)=12/6$ A, $\tau=2/6$ s이므로 $i=2-\tfrac43e^{-3t}$ A |
| (나) | 정현파(계속 켜져 있음) | $\mathbf I=\dfrac{12}{6+j10}=1.029\angle{-59.04^\circ}$이므로 $i=1.029\cos(5t-59.04^\circ)$ A |
| (다) | 지수 | 인덕터에 $12e^{-5t}$가 직접 걸리므로 $i_L=\tfrac12\int_0^t12e^{-5s}ds=1.2(1-e^{-5t})$ A |
| (라) | 직류와 스위치 | $i(0)=12/6=2$ A, 뒤에는 $2\ \Omega$과 $2$ H만 남아 $\tau=1$ s, $i=2e^{-t}$ A |

(나)처럼 스위칭이 없으면 정상상태만 남고, (라)처럼 스위칭 뒤 전원이 없으면 자연 응답만 남습니다. 강제 응답은 입력과 같은 모양(상수, 정현파, 지수)을 따릅니다.
:::

:::warn 초기값은 진폭이 아니라 실수부
$t=0^-$의 커패시터 전압은 $\lvert\mathbf V\rvert$가 아니라 $\lvert\mathbf V\rvert\cos\theta=\Re\{\mathbf V\}$입니다. 예제 1에서 8.485 V를 초기값으로 쓰면 지수항의 계수가 틀립니다. 또 강제 응답은 반드시 **스위칭 뒤** 회로로 구합니다.
:::
` },
    ],
    problems: [
      { sec: '10.2', type: 'mc', lv: 1, q: R`$v(t)=-5\sin(100t+30^\circ)$ V를 진폭이 양수인 코사인으로 바르게 쓴 것은?`,
        choices: [R`$5\cos(100t+120^\circ)$`, R`$5\cos(100t-60^\circ)$`, R`$5\cos(100t+60^\circ)$`, R`$5\cos(100t-120^\circ)$`], ans: 0,
        sol: R`$-\sin x=\cos(x+90^\circ)$이므로 $-5\sin(100t+30^\circ)=5\cos(100t+120^\circ)$입니다. 확인: $t=0$에서 원래 식은 $-5\sin30^\circ=-2.5$, 답은 $5\cos120^\circ=-2.5$로 같습니다. $5\cos(100t-60^\circ)$는 $+5\sin(100t+30^\circ)$와 같아서 부호가 반대입니다.` },
      { sec: '10.2', type: 'num', lv: 2, q: R`$i_1=4\cos(500t-20^\circ)$ A, $i_2=3\sin(500t+40^\circ)$ A이다. $i_2$는 $i_1$보다 몇 ms 늦는가?`, ans: 'pi/3', ansTex: R`\pi/3\approx1.047`,
        sol: R`$i_2=3\cos(500t+40^\circ-90^\circ)=3\cos(500t-50^\circ)$. 위상차가 $-50^\circ-(-20^\circ)=-30^\circ$이므로 $i_2$가 $30^\circ=\pi/6$ rad 늦습니다. 시간으로는 $t_d=\dfrac{\pi/6}{500}$ s $=\dfrac{\pi}{3}$ ms $\approx1.047$ ms입니다.` },
      { sec: '10.3', type: 'num', lv: 2, q: R`$v_1=10\cos(\omega t+30^\circ)$ V와 $v_2=10\sin\omega t$ V의 합을 $A\cos(\omega t+\phi)$로 쓸 때 $\phi$는 몇 도인가? ($-180^\circ<\phi\le180^\circ$)`, ans: '-30', ansTex: R`-30^\circ`,
        sol: R`$v_2=10\cos(\omega t-90^\circ)$이므로 $\mathbf V_1+\mathbf V_2=10\angle30^\circ+10\angle{-90^\circ}=(8.660+j5)-j10=8.660-j5=10\angle{-30^\circ}$. 따라서 $v_1+v_2=10\cos(\omega t-30^\circ)$ V이고 $\phi=-30^\circ$입니다. 진폭이 10인 두 정현파의 합이지만 위상이 $120^\circ$ 다르므로 진폭은 20이 아니라 10입니다.` },
      { sec: '10.4', type: 'mc', lv: 1, q: R`정현파 정상상태의 커패시터에 대한 설명으로 옳은 것은?`,
        choices: [R`전류가 전압보다 $90^\circ$ 앞서고, 임피던스의 크기는 $1/(\omega C)$이다`, R`전압이 전류보다 $90^\circ$ 앞서고, 임피던스의 크기는 $\omega C$이다`, R`전압과 전류의 위상이 같고, 임피던스는 $1/(\omega C)$이다`, R`전류가 전압보다 $90^\circ$ 앞서고, 주파수가 높을수록 임피던스의 크기가 커진다`], ans: 0,
        sol: R`$\mathbf I_C=j\omega C\,\mathbf V_C$이고 $j=1\angle90^\circ$이므로 전류가 $90^\circ$ 앞섭니다. $\lvert\mathbf Z_C\rvert=1/(\omega C)$는 주파수가 높을수록 작아집니다(고주파에서 단락에 가까움). 둘째 선택지의 위상 관계는 인덕터의 것입니다.` },
      { sec: '10.4', type: 'num', lv: 2, q: R`$40\ \Omega$ 저항과 $30$ mH 인덕터가 $v_s=100\cos1000t$ V에 직렬로 연결되어 있다. 인덕터 전압 $v_L(t)=V_m\cos(1000t+\phi)$에서 $\phi$는 몇 도인가?`, ans: '53.13', ansTex: R`53.13^\circ`,
        sol: R`$\mathbf Z_L=j30\ \Omega$이므로 $\mathbf Z=40+j30=50\angle36.87^\circ\ \Omega$, $\mathbf I=100/(50\angle36.87^\circ)=2\angle{-36.87^\circ}$ A. $\mathbf V_L=j30\,\mathbf I=(30\angle90^\circ)(2\angle{-36.87^\circ})=60\angle53.13^\circ$ V입니다. 인덕터 전압은 전류보다 정확히 $90^\circ$ 앞섭니다.` },
      { sec: '10.5', type: 'num', lv: 3, q: R`커패시터 $C$와 $9\ \Omega$이 병렬이고, 그 묶음에 $4\ \Omega$이 직렬로 연결되어 있다. $v_s=8.93\cos(2t+54^\circ)$ V를 걸었더니 $4\ \Omega$의 전압이 $v_o=3.83\cos(2t+83^\circ)$ V였다. $C$는 몇 F인가?`, ans: '0.06', tol: 0.02, ansTex: R`0.060`,
        sol: R`전류는 $\mathbf I=\mathbf V_o/4=0.9575\angle83^\circ$ A. 병렬 묶음의 전압은 $\mathbf V_s-\mathbf V_o=(5.249+j7.225)-(0.467+j3.801)=4.782+j3.423=5.881\angle35.60^\circ$ V입니다. 병렬 묶음의 어드미턴스는
$$\mathbf Y=\frac{\mathbf I}{\mathbf V_s-\mathbf V_o}=\frac{0.9575\angle83^\circ}{5.881\angle35.60^\circ}=0.1628\angle47.40^\circ=0.110+j0.120\ \text{S}$$
실수부 $0.110\approx1/9$은 $9\ \Omega$의 컨덕턴스와 맞고, 허수부가 $\omega C$이므로 $C=0.120/2=0.060$ F입니다. 참고로 $9\ \Omega$의 전압을 왼쪽이 −가 되도록 $v_a$로 잡으면 $\mathbf V_a=\mathbf V_o-\mathbf V_s=5.88\angle{-144.4^\circ}$ V입니다.` },
      { sec: '10.6', type: 'num', lv: 3, q: R`$v_s=10\cos10t$ V 전원에서 $R_1=10\ \Omega$을 지나 노드 a에 이른다($R_1$을 지나 a로 흐르는 전류가 $i$). 노드 a와 접지 사이에는 $C=10$ mF와 $R_2=10\ \Omega$이 각각 연결되어 있다. 노드 a에서 전류 제어 전압원 $10\,i$(노드 b 쪽이 +)를 지나 노드 b에 이르고, b에서 $L=500$ mH와 $R_3=5\ \Omega$이 직렬로 접지에 연결된다. $i(t)$의 진폭은 몇 A인가?`, ans: '2/sqrt(5)', ansTex: R`2/\sqrt5\approx0.894`,
        sol: R`$\omega=10$에서 $\mathbf Z_C=-j10\ \Omega$, $\mathbf Z_L=j5\ \Omega$. $\mathbf I=(10-\mathbf V_a)/10$이고 종속 전원 때문에 $\mathbf V_b=\mathbf V_a+10\mathbf I=\mathbf V_a+(10-\mathbf V_a)=10$ V로 정해집니다. 노드 a와 b를 묶은 초노드에 KCL을 쓰면
$$\frac{10-\mathbf V_a}{10}=\frac{\mathbf V_a}{-j10}+\frac{\mathbf V_a}{10}+\frac{10}{5+j5}$$
$\frac{10}{5+j5}=1-j$이고 $\frac{1}{-j10}=j0.1$이므로 $1-0.1\mathbf V_a=(0.1+j0.1)\mathbf V_a+1-j$, 곧 $(0.2+j0.1)\mathbf V_a=j$. 따라서 $\mathbf V_a=\dfrac{j}{0.2+j0.1}=2+j4$ V, $\mathbf I=\dfrac{10-2-j4}{10}=0.8-j0.4=0.894\angle{-26.57^\circ}$ A. $i(t)=0.894\cos(10t-26.57^\circ)$ A이고 진폭은 $2/\sqrt5\approx0.894$ A입니다.` },
      { sec: '10.6', type: 'open', lv: 2, q: R`$v_s=48\cos(500t+75^\circ)$ V 전원에서 $100$ mH 인덕터를 지나 노드에 이르고, 그 노드와 접지 사이에 $25$ μF 커패시터와 $80\ \Omega$ 저항이 병렬로 있다. 노드 방정식 하나로 노드 전압 $v(t)$와 인덕터 전류 $i(t)$를 구하라.`,
        sol: R`$\mathbf Z_L=j50\ \Omega$, $\mathbf Z_C=-j80\ \Omega$. 노드에서 KCL을 쓰면
$$\frac{\mathbf V-48\angle75^\circ}{j50}+\frac{\mathbf V}{-j80}+\frac{\mathbf V}{80}=0\ \Longrightarrow\ \mathbf V\,(0.0125-j0.0075)=\frac{48\angle75^\circ}{j50}=0.96\angle{-15^\circ}$$
$0.0125-j0.0075=0.01458\angle{-30.96^\circ}$이므로 $\mathbf V=65.86\angle15.96^\circ$ V입니다. 인덕터 전류는 $\mathbf I=(48\angle75^\circ-\mathbf V)/j50=1.164\angle60.96^\circ$ A.
$$v(t)=65.86\cos(500t+15.96^\circ)\ \text{V},\qquad i(t)=1.164\cos(500t+60.96^\circ)\ \text{A}$$
확인: 병렬 묶음은 $80\parallel(-j80)=40-j40\ \Omega$이고 $\mathbf I(40-j40)=(1.164\angle60.96^\circ)(56.57\angle{-45^\circ})=65.86\angle15.96^\circ$ V로 맞습니다. 노드 전압의 진폭이 전원보다 큰 것은 인덕터와 병렬 묶음의 리액턴스가 부분적으로 상쇄되어(전체 $40+j10\ \Omega$) 전류가 커졌기 때문입니다.` },
      { sec: '10.7', type: 'open', lv: 3, q: R`$10\angle30^\circ$ V 전원(+가 위)에서 $30\ \Omega$과 전류 제어 전압원 $5\mathbf I_a$(오른쪽이 +)를 차례로 지나 노드 b에 이른다. 노드 b와 접지 사이에는 $-j25\ \Omega$ 커패시터가 있고, 그 아래 방향 전류가 $\mathbf I_a$이다. 노드 b에서 $50\ \Omega$을 지나 단자 1에 이르고 단자 2는 접지이다. 단자 1–2의 노턴 등가 회로를 구하라.`,
        sol: R`**개방 전압.** 단자가 열려 있으면 $50\ \Omega$에 전류가 없으므로 전원 고리의 전류가 곧 $\mathbf I_a$입니다. KVL: $10\angle30^\circ-30\mathbf I_a+5\mathbf I_a=-j25\,\mathbf I_a$에서
$$\mathbf I_a=\frac{10\angle30^\circ}{25-j25}=0.2828\angle75^\circ\ \text{A},\qquad \mathbf V_{oc}=-j25\,\mathbf I_a=7.071\angle{-15^\circ}\ \text{V}$$
**단락 전류.** 단자를 단락하면 $\mathbf I_{sc}=\mathbf V_b/50=-j0.5\,\mathbf I_a$이고 전원 전류는 $\mathbf I_a+\mathbf I_{sc}$입니다. KVL: $-j25\,\mathbf I_a=10\angle30^\circ-30(\mathbf I_a-j0.5\mathbf I_a)+5\mathbf I_a$에서 $(25-j40)\mathbf I_a=10\angle30^\circ$, $\mathbf I_a=0.2120\angle87.99^\circ$ A이므로
$$\mathbf I_{sc}=-j0.5\,\mathbf I_a=0.1060\angle{-2.01^\circ}\ \text{A}=106.0\angle{-2.01^\circ}\ \text{mA}$$
**등가 임피던스.** $\mathbf Z_t=\mathbf V_{oc}/\mathbf I_{sc}=66.71\angle{-12.99^\circ}=65-j15\ \Omega$. 시험 전원으로 확인하면, 독립 전원을 끄고 단자 1에 1 A를 넣을 때 $-j25\,\mathbf I_a=30(1-\mathbf I_a)+5\mathbf I_a$에서 $\mathbf I_a=30/(25-j25)$, 단자 전압은 $50+(-j25)\mathbf I_a=50+15-j15$로 같습니다.

노턴 등가 회로는 단자 2에서 1 쪽으로 $106.0\angle{-2.01^\circ}$ mA를 내는 전류원과 병렬 $65-j15\ \Omega$입니다. 종속 전원을 끄고 직병렬로 $\mathbf Z_t$를 구하면 $50+30\parallel(-j25)$가 되어 틀립니다.`,
        rubric: R`
- 개방 회로에서 50 Ω에 전류가 없음을 쓰고 $\mathbf V_{oc}=7.07\angle{-15^\circ}$ V를 구함 — 3점
- 단락 회로의 방정식을 세워 $\mathbf I_{sc}=106\angle{-2.0^\circ}$ mA를 구함 — 3점
- $\mathbf Z_t=65-j15\ \Omega$을 구하고 종속 전원을 끄지 않는 이유를 밝힘 — 3점
- 전류원의 방향과 병렬 임피던스를 갖춘 노턴 등가 회로를 제시 — 1점` },
      { sec: '10.7', type: 'mc', lv: 2, q: R`$10\angle0^\circ$ V 전압원과 직렬 임피던스 $2+j2\ \Omega$을 노턴 형태로 바꾼 것은?`,
        choices: [R`$3.54\angle{-45^\circ}$ A 전류원과 병렬 $2+j2\ \Omega$`, R`$3.54\angle45^\circ$ A 전류원과 병렬 $2+j2\ \Omega$`, R`$5\angle0^\circ$ A 전류원과 병렬 $2+j2\ \Omega$`, R`$3.54\angle{-45^\circ}$ A 전류원과 병렬 $2-j2\ \Omega$`], ans: 0,
        sol: R`$\mathbf I_{sc}=\mathbf V_s/\mathbf Z=10/(2.828\angle45^\circ)=3.54\angle{-45^\circ}$ A이고 병렬 임피던스는 같은 $\mathbf Z=2+j2\ \Omega$입니다. 실수부만 써서 $10/2=5$ A로 하거나, 나눗셈에서 각의 부호를 바꾸지 않는 실수가 흔합니다.` },
      { sec: '10.8', type: 'num', lv: 2, q: R`$v_s=10+10\cos100t$ V가 $10\ \Omega$과 $0.1$ H의 직렬 회로에 걸려 있다. 정상상태 전류 $i(t)$의 최댓값은 몇 A인가?`, ans: '1+1/sqrt(2)', ansTex: R`1+\tfrac{1}{\sqrt2}\approx1.707`,
        sol: R`직류 성분: 인덕터는 단락이므로 $I_0=10/10=1$ A. 교류 성분: $\mathbf Z=10+j10=14.14\angle45^\circ\ \Omega$, $\mathbf I_1=10/(14.14\angle45^\circ)=0.7071\angle{-45^\circ}$ A. 따라서 $i(t)=1+0.7071\cos(100t-45^\circ)$ A이고 최댓값은 $1+0.7071=1.707$ A입니다. 직류와 교류를 한 페이저로 합치지 않고 시간 영역에서 더합니다.` },
      { sec: '10.8', type: 'open', lv: 3, q: R`$v_1=10\cos2t$ V 전원이 $1\ \Omega$을 지나 노드 x에 연결된다. 노드 x와 접지 사이에 $0.5$ F 커패시터가 있고, 노드 x는 $1$ H 인덕터를 지나 $6$ V 직류 전원(+가 인덕터 쪽, −가 접지)에 연결된다. 정상상태의 $v_x(t)$를 구하라.`,
        sol: R`두 전원의 주파수가 0과 2 rad/s로 다르므로 중첩을 씁니다.

**직류(6 V)만**: 교류 전원은 단락합니다. $\omega=0$에서 인덕터는 단락, 커패시터는 개방이므로 노드 x는 6 V 전원에 바로 붙어 $V_{x0}=6$ V입니다(이때 $1\ \Omega$에는 6 A가 흐릅니다).

**교류(2 rad/s)만**: 직류 전원은 단락합니다. $\mathbf Z_C=1/(j\cdot2\cdot0.5)=-j1\ \Omega$, $\mathbf Z_L=j2\ \Omega$이고 둘 다 노드 x와 접지 사이에 있으므로 병렬입니다: $\dfrac{(-j1)(j2)}{-j1+j2}=\dfrac{2}{j}=-j2\ \Omega$. 분압으로
$$\mathbf V_{x1}=10\cdot\frac{-j2}{1-j2}=\frac{20\angle{-90^\circ}}{2.236\angle{-63.43^\circ}}=8.944\angle{-26.57^\circ}\ \text{V}$$
**합**: $v_x(t)=6+8.94\cos(2t-26.57^\circ)$ V.`,
        rubric: R`
- 주파수가 달라 중첩이 필요함을 밝히고 다른 전원을 바르게 끔 — 2점
- 직류에서 인덕터 단락·커패시터 개방으로 $V_{x0}=6$ V — 3점
- 2 rad/s의 임피던스, 병렬 합성 $-j2\ \Omega$, 분압 $8.94\angle{-26.57^\circ}$ V — 4점
- 시간 영역에서 더한 최종 답 — 1점` },
      { sec: '10.10', type: 'mc', lv: 2, q: R`반전 증폭기에서 $\mathbf Z_1=R$, $\mathbf Z_2=1/(j\omega C)$(적분기)일 때 출력 $v_o$와 입력 $v_s$의 관계로 옳은 것은?`,
        choices: [R`진폭비 $1/(\omega RC)$, 출력이 입력보다 $90^\circ$ 앞선다`, R`진폭비 $1/(\omega RC)$, 출력이 입력보다 $90^\circ$ 늦다`, R`진폭비 $\omega RC$, 출력이 입력과 반대 위상이다`, R`진폭비 $\omega RC$, 출력이 입력보다 $90^\circ$ 앞선다`], ans: 0,
        sol: R`$\dfrac{\mathbf V_o}{\mathbf V_s}=-\dfrac{1/(j\omega C)}{R}=-\dfrac{1}{j\omega RC}=\dfrac{j}{\omega RC}=\dfrac{1}{\omega RC}\angle90^\circ$. 반전($-1=1\angle180^\circ$)과 커패시터의 $-90^\circ$가 합쳐져 $+90^\circ$가 됩니다. 시간 영역에서도 $v_o=-\frac{1}{RC}\int v_s\,dt$이고 $v_s=\cos\omega t$이면 $v_o=-\frac{1}{\omega RC}\sin\omega t=\frac{1}{\omega RC}\cos(\omega t+90^\circ)$로 같습니다.` },
      { sec: '10.10', type: 'num', lv: 3, q: R`반전 증폭기의 입력 저항이 $R_1$, 되먹임이 $R_2$와 $C=0.2$ μF의 병렬이다. $v_s=2.5\cos1000t$ V를 넣었더니 $v_o=8\cos(1000t+104^\circ)$ V가 나왔다. $R_2$는 몇 kΩ인가?`, ans: '20.05', tol: 0.01, ansTex: R`20.05`,
        sol: R`$\dfrac{\mathbf V_o}{\mathbf V_s}=3.2\angle104^\circ=-\dfrac{\mathbf Z_2}{R_1}$이므로 $\dfrac{\mathbf Z_2}{R_1}=3.2\angle{-76^\circ}$입니다. $\mathbf Z_2=\dfrac{R_2}{1+j\omega CR_2}$의 각은 $-\tan^{-1}(\omega CR_2)$이므로 $\omega CR_2=\tan76^\circ=4.011$,
$$R_2=\frac{4.011}{1000\times0.2\times10^{-6}}=20.05\ \mathrm{k}\Omega$$
크기에서 $\lvert\mathbf Z_2\rvert=R_2/\sqrt{1+4.011^2}=4.851\ \mathrm{k}\Omega$이고 $R_1=4.851/3.2=1.516\ \mathrm{k}\Omega$입니다.` },
      { sec: '10.11', type: 'num', lv: 2, q: R`$12\cos5t$ V 전원, $4\ \Omega$, $2\ \Omega$, $2$ H 인덕터가 직렬이고, $4\ \Omega$과 $2\ \Omega$ 사이의 노드와 전원의 − 단자 사이에 있는 스위치가 $t=0$에 닫힌다. 스위치는 그 전에 충분히 오래 열려 있었다. $t>0$에서 인덕터 전류가 $i(t)=I_0e^{-t/\tau}$일 때 $I_0$는 몇 A인가?`, ans: '9/17', ansTex: R`9/17\approx0.529`,
        sol: R`$t<0$: $\mathbf I=\dfrac{12}{6+j10}=1.029\angle{-59.04^\circ}$ A이므로 $i(0^-)=\Re\{\mathbf I\}=\dfrac{12\cdot6}{6^2+10^2}=\dfrac{72}{136}=\dfrac{9}{17}=0.529$ A. $t>0$: 스위치가 전원 쪽을 끊어 내므로 $2\ \Omega$과 $2$ H만 남은 무전원 회로이고 강제 응답은 0, $\tau=L/R=1$ s입니다. 인덕터 전류는 연속이므로 $i(t)=0.529e^{-t}$ A. 진폭 1.029 A를 초기값으로 쓰면 틀립니다.` },
      { sec: '10.11', type: 'open', lv: 3, q: R`$v_s=12\cos4000t$ V 전원에서 $100\ \Omega$을 지나 노드 a에 이른다. 노드 a와 접지 사이에 $200\ \Omega$이 있고 그 아래 방향 전류가 $i_a$이다. 노드 a에서 전류 제어 전압원 $150\,i_a$(a 쪽이 +)를 지나 노드 b에 이르고, 노드 b와 접지 사이에 $20$ μF 커패시터가 있다(전압 $v_o$). $t=0$에 스위치가 닫혀 노드 b와 접지 사이에 $25\ \Omega$이 연결된다. 스위치는 그 전에 오래 열려 있었다. $t\ge0$의 $v_o(t)$를 구하라.`,
        sol: R`커패시터에서 본 테브난 등가 회로를 먼저 구합니다. $\mathbf Z_C=1/(j\cdot4000\cdot20\times10^{-6})=-j12.5\ \Omega$.

**개방 전압.** 커패시터를 떼면 종속 전원에 전류가 없으므로 노드 a는 분압 $\mathbf V_a=\tfrac{200}{300}\mathbf V_s$, $\mathbf I_a=\mathbf V_s/300$이고 $\mathbf V_{oc}=\mathbf V_a-150\mathbf I_a=\mathbf V_s\big(\tfrac23-\tfrac12\big)=\mathbf V_s/6=2\angle0^\circ$ V.

**등가 저항.** 전원을 끄고 노드 b에 전류 $I$를 넣으면 그 전류가 종속 전원을 지나 노드 a의 $100\parallel200=66.7\ \Omega$으로 흐르므로 $V_a=66.7I$, $i_a=V_a/200=I/3$, $V_b=V_a-150i_a=66.7I-50I=16.7I$. 따라서 $R_t=50/3=16.7\ \Omega$.

**$t<0$.** $\mathbf V_o=2\cdot\dfrac{-j12.5}{16.67-j12.5}=1.2\angle{-53.13^\circ}$ V이므로 $v_o(0^-)=1.2\cos(-53.13^\circ)=0.72$ V.

**$t>0$.** $25\ \Omega$이 병렬로 붙으면 테브난 등가가 $\mathbf V_{oc}'=2\cdot\dfrac{25}{16.67+25}=1.2$ V, $R_t'=16.67\parallel25=10\ \Omega$으로 바뀝니다. 강제 응답은 $\mathbf V_f=1.2\cdot\dfrac{-j12.5}{10-j12.5}=0.937\angle{-38.66^\circ}$ V, $v_f(0)=0.732$ V이고, 시정수는 $\tau=10\times20\times10^{-6}=0.2$ ms입니다.
$$v_o(t)=0.937\cos(4000t-38.66^\circ)-0.0117e^{-5000t}\ \text{V}\quad(t\ge0)$$
지수항이 아주 작은 것은 스위칭 직전의 전압(0.72 V)과 새 강제 응답의 $t=0$ 값(0.732 V)이 거의 같기 때문입니다.`,
        rubric: R`
- 종속 전원을 살린 채 테브난 등가($2\angle0^\circ$ V, $16.7\ \Omega$)를 구함 — 3점
- 스위칭 전 정상상태로 $v_o(0)=0.72$ V를 구함 — 2점
- 스위칭 뒤 강제 응답 $0.937\angle{-38.66^\circ}$ V와 $\tau=0.2$ ms — 3점
- 초기 조건으로 계수 $-0.0117$을 정해 완전 응답을 씀 — 2점` },
    ],
  });
  EM.proofs.push(
    { ch: 'ch09', id: 'u09-rl', title: 'RL 회로의 정상상태 응답과 1차 회로의 완전 응답', keys: ['RL 회로의 정상상태 응답', '1차 회로의 정현파 완전 응답'],
      tags: 'RL sinusoidal steady state forced response natural response complete response undetermined coefficients 정상상태 강제 응답 자연 응답 완전 응답 미정계수법',
      stmt: R`$L\,di/dt+Ri=V_m\cos\omega t$의 강제 응답은 $\dfrac{V_m}{\sqrt{R^2+\omega^2L^2}}\cos\!\big(\omega t-\tan^{-1}\tfrac{\omega L}{R}\big)$이고, 1차 회로의 완전 응답은 $x(t)=x_f(t)+[x(0^+)-x_f(0^+)]e^{-t/\tau}$이다.`,
      body: R`
**1. 미정계수법.** $i_f=A_1\cos\omega t+A_2\sin\omega t$를 대입하면
$$L(-\omega A_1\sin\omega t+\omega A_2\cos\omega t)+R(A_1\cos\omega t+A_2\sin\omega t)=V_m\cos\omega t$$
$\cos\omega t$와 $\sin\omega t$는 일차독립이므로 계수를 맞추면 $RA_1+\omega LA_2=V_m$, $-\omega LA_1+RA_2=0$입니다. 둘째 식에서 $A_2=\frac{\omega L}{R}A_1$이고 첫째 식에 넣으면
$$A_1=\frac{RV_m}{R^2+\omega^2L^2},\qquad A_2=\frac{\omega LV_m}{R^2+\omega^2L^2}$$

**2. 진폭-위상 꼴.** $A_1\cos\omega t+A_2\sin\omega t=M\cos(\omega t-\beta)$로 쓰면 $M=\sqrt{A_1^2+A_2^2}$, $\tan\beta=A_2/A_1$입니다. 여기서
$$M=\frac{V_m\sqrt{R^2+\omega^2L^2}}{R^2+\omega^2L^2}=\frac{V_m}{\sqrt{R^2+\omega^2L^2}},\qquad \tan\beta=\frac{\omega L}{R}$$
이고 $A_1>0$이므로 $\beta=\tan^{-1}(\omega L/R)$입니다.

**3. 복소 지수로 같은 결과.** $i=\Re\{\mathbf Ie^{j\omega t}\}$를 넣으면 미분이 $j\omega$ 곱하기가 되어 $(R+j\omega L)\mathbf I=V_m$, $\mathbf I=V_m/(R+j\omega L)$입니다. 그 크기와 각이 위의 $M$과 $-\beta$입니다.

**4. 완전 응답.** 1차 회로의 방정식은 $\frac{dx}{dt}+\frac{x}{\tau}=g(t)$ 꼴입니다(RL이면 $\tau=L/R$, RC이면 $\tau=RC$). $x_f$가 한 특수해이면 $y=x-x_f$는 $\frac{dy}{dt}+\frac{y}{\tau}=0$을 만족하므로 $y=Ke^{-t/\tau}$이고, $x=x_f+Ke^{-t/\tau}$입니다. $t=0^+$를 넣으면 $K=x(0^+)-x_f(0^+)$. 정현파 입력이면 $x_f=A\cos(\omega t+\theta)$이고 $x_f(0^+)=A\cos\theta=\Re\{\mathbf X_f\}$입니다. ∎` },
    { ch: 'ch09', id: 'u09-phasor', title: '페이저 변환의 미분 규칙과 키르히호프 법칙', keys: ['시간 미분과 페이저', '페이저 형태의 키르히호프 법칙'],
      tags: 'phasor transform derivative jω KVL KCL uniqueness 페이저 변환 미분 키르히호프 유일성',
      stmt: R`$v=\Re\{\mathbf Ve^{j\omega t}\}$이면 $dv/dt=\Re\{j\omega\mathbf Ve^{j\omega t}\}$이고, 같은 주파수의 정현파들의 합이 항상 0이면 그 페이저의 합도 0이다.`,
      body: R`
**유일성.** 모든 $t$에서 $\Re\{\mathbf Ae^{j\omega t}\}=\Re\{\mathbf Be^{j\omega t}\}$이면 $\mathbf A=\mathbf B$입니다. $\mathbf C=\mathbf A-\mathbf B$라 두면 $\Re\{\mathbf Ce^{j\omega t}\}=0$이 모든 $t$에서 성립합니다. $t=0$에서 $\Re\{\mathbf C\}=0$이고, $t=\pi/(2\omega)$에서 $e^{j\omega t}=j$이므로 $\Re\{j\mathbf C\}=-\Im\{\mathbf C\}=0$입니다. 따라서 $\mathbf C=0$.

**미분.** $\mathbf Ve^{j\omega t}$의 실수부와 허수부는 각각 $t$의 실함수이므로, 실수부를 취하는 것과 $t$로 미분하는 것은 순서를 바꿀 수 있습니다.
$$\frac{dv}{dt}=\Re\Big\{\frac{d}{dt}\mathbf Ve^{j\omega t}\Big\}=\Re\{j\omega\mathbf V\,e^{j\omega t}\}$$
그러므로 $dv/dt$의 페이저는 $j\omega\mathbf V$이고, 유일성 때문에 다른 페이저는 없습니다. 정상상태의 적분(상수항 없음)은 미분의 역이므로 $\mathbf V/(j\omega)$입니다.

**키르히호프 법칙.** 고리의 전압이 $v_i=\Re\{\mathbf V_ie^{j\omega t}\}$이면, $\Re$가 합을 그대로 통과하므로 KVL은
$$0=\sum_iv_i(t)=\Re\Big\{\Big(\sum_i\mathbf V_i\Big)e^{j\omega t}\Big\}\qquad(\text{모든 }t)$$
유일성에 $\mathbf A=\sum\mathbf V_i$, $\mathbf B=0$을 쓰면 $\sum\mathbf V_i=0$입니다. 노드의 전류에 대해 같은 논리를 쓰면 페이저 KCL $\sum\mathbf I_k=0$을 얻습니다. ∎` },
    { ch: 'ch09', id: 'u09-imp', title: '저항·인덕터·커패시터의 임피던스', keys: ['소자의 임피던스'],
      tags: 'impedance resistor inductor capacitor reactance phase lead lag 임피던스 리액턴스 저항 인덕터 커패시터 위상',
      stmt: R`$\mathbf Z_R=R$, $\mathbf Z_L=j\omega L$, $\mathbf Z_C=1/(j\omega C)$이고, 인덕터 전압은 전류보다, 커패시터 전류는 전압보다 $90^\circ$ 앞선다.`,
      body: R`
수동 부호 규약에서 $v=\Re\{\mathbf Ve^{j\omega t}\}$, $i=\Re\{\mathbf Ie^{j\omega t}\}$라 둡니다.
- **저항** $v=Ri$: $\Re\{\mathbf Ve^{j\omega t}\}=\Re\{R\mathbf Ie^{j\omega t}\}$이므로 유일성에서 $\mathbf V=R\mathbf I$, $\mathbf Z_R=R$.
- **인덕터** $v=L\,di/dt$: 미분 규칙[[ch09:10.3|시간 미분은 페이저에 jω를 곱하는 것과 같다.]]으로 $\mathbf V=L(j\omega\mathbf I)$, $\mathbf Z_L=j\omega L$.
- **커패시터** $i=C\,dv/dt$: $\mathbf I=j\omega C\mathbf V$이므로 $\mathbf Z_C=\dfrac{1}{j\omega C}=-\dfrac{j}{\omega C}$.

**위상.** $j=1\angle90^\circ$이므로 인덕터에서는 $\angle\mathbf V=\angle\mathbf I+90^\circ$(전압이 앞섬), 커패시터에서는 $\angle\mathbf I=\angle\mathbf V+90^\circ$(전류가 앞섬)입니다. 직접 계산으로도 $i_L=A\cos(\omega t+\theta)$이면 $v_L=-\omega LA\sin(\omega t+\theta)=\omega LA\cos(\omega t+\theta+90^\circ)$로 같습니다. ∎` },
    { ch: 'ch09', id: 'u09-div', title: '임피던스의 직렬·병렬 합성과 분압·분류', keys: ['직렬·병렬 임피던스', '페이저 분압·분류'],
      tags: 'series parallel impedance admittance voltage divider current divider 직렬 병렬 임피던스 어드미턴스 분압 분류',
      stmt: R`직렬 임피던스는 더하고 병렬은 어드미턴스를 더한다. 분압은 $\mathbf V_1=\frac{\mathbf Z_1}{\mathbf Z_1+\mathbf Z_2}\mathbf V$, 분류는 $\mathbf I_1=\frac{\mathbf Z_2}{\mathbf Z_1+\mathbf Z_2}\mathbf I$이다.`,
      body: R`
**직렬.** 모든 소자에 같은 전류 $\mathbf I$가 흐르고, 페이저 KVL에서 $\mathbf V=\sum\mathbf V_k=\sum\mathbf Z_k\mathbf I=\big(\sum\mathbf Z_k\big)\mathbf I$. 단자에서 보면 $\mathbf V/\mathbf I=\sum\mathbf Z_k$입니다.

**병렬.** 모든 소자에 같은 전압 $\mathbf V$가 걸리고, 페이저 KCL에서 $\mathbf I=\sum\mathbf I_k=\sum\mathbf V/\mathbf Z_k$. 따라서 $\mathbf I/\mathbf V=\sum1/\mathbf Z_k=\sum\mathbf Y_k$입니다. 두 개면 $\frac{1}{\mathbf Z_1}+\frac{1}{\mathbf Z_2}=\frac{\mathbf Z_1+\mathbf Z_2}{\mathbf Z_1\mathbf Z_2}$이므로 $\mathbf Z_{eq}=\frac{\mathbf Z_1\mathbf Z_2}{\mathbf Z_1+\mathbf Z_2}$.

**분압.** 직렬에서 $\mathbf I=\mathbf V/(\mathbf Z_1+\mathbf Z_2)$이므로 $\mathbf V_1=\mathbf Z_1\mathbf I=\frac{\mathbf Z_1}{\mathbf Z_1+\mathbf Z_2}\mathbf V$.

**분류.** 병렬에서 $\mathbf V=\frac{\mathbf Z_1\mathbf Z_2}{\mathbf Z_1+\mathbf Z_2}\mathbf I$이므로 $\mathbf I_1=\mathbf V/\mathbf Z_1=\frac{\mathbf Z_2}{\mathbf Z_1+\mathbf Z_2}\mathbf I$.

모든 단계가 저항 회로의 유도와 같고, 실수 대신 복소수를 쓴다는 것만 다릅니다. 복소수도 교환·결합·분배 법칙을 따르기 때문에 같은 대수가 그대로 성립합니다. ∎` },
    { ch: 'ch09', id: 'u09-thev', title: '교류 회로의 테브난·노턴 등가', keys: ['교류 테브난·노턴 등가 회로'],
      tags: 'Thevenin Norton equivalent open-circuit voltage short-circuit current source transformation 테브난 노턴 개방 전압 단락 전류 전원 변환',
      stmt: R`선형 교류 회로의 단자 관계는 $\mathbf V=\mathbf V_{oc}-\mathbf Z_t\mathbf I$이고, $\mathbf V_{oc}=\mathbf Z_t\mathbf I_{sc}$이다.`,
      body: R`
단자 a–b에서 회로 A 밖으로 나가는 전류를 $\mathbf I$라 하고, 바깥 회로 대신 단자에 전류원 $\mathbf I$를 연결했다고 생각합니다. 회로 A의 페이저 방정식은 복소 계수의 선형 연립방정식이므로 단자 전압은 원인들의 일차 결합입니다(중첩).
1. 회로 A 안의 독립 전원만 켜고 $\mathbf I=0$이면 단자 전압은 정의에 따라 $\mathbf V_{oc}$입니다.
2. 독립 전원을 모두 끄고(회로 A*) 단자 전류 $\mathbf I$만 있으면 단자 전압은 $\mathbf I$에 비례합니다. 그 비례 상수를 $-\mathbf Z_t$라 정의합니다. 종속 전원은 끄지 않으므로 그 효과도 $\mathbf Z_t$에 들어갑니다.
3. 둘을 더하면 $\mathbf V=\mathbf V_{oc}-\mathbf Z_t\mathbf I$이고, 이것은 전압원 $\mathbf V_{oc}$와 직렬 $\mathbf Z_t$의 단자 관계와 같습니다.

단락($\mathbf V=0$)이면 $\mathbf I=\mathbf I_{sc}$이므로 $0=\mathbf V_{oc}-\mathbf Z_t\mathbf I_{sc}$, 곧 $\mathbf V_{oc}=\mathbf Z_t\mathbf I_{sc}$입니다. 같은 식을 $\mathbf I=\mathbf I_{sc}-\mathbf V/\mathbf Z_t$로 쓰면 전류원 $\mathbf I_{sc}$와 병렬 $\mathbf Z_t$, 곧 노턴 등가 회로이고, 두 형태를 오가는 것이 전원 변환입니다. ∎` },
    { ch: 'ch09', id: 'u09-opamp', title: '연산 증폭기 회로의 페이저 이득', keys: ['연산 증폭기의 페이저 이득'],
      tags: 'op amp inverting noninverting amplifier gain phasor virtual ground 연산 증폭기 반전 비반전 이득 가상 접지 RC',
      stmt: R`이상적 연산 증폭기에서 반전 증폭기의 이득은 $-\mathbf Z_2/\mathbf Z_1$, 비반전 증폭기의 이득은 $1+\mathbf Z_2/\mathbf Z_1$이다.`,
      body: R`
이상적 연산 증폭기의 규칙은 순시값에 대해 $i_-=i_+=0$, $v_-=v_+$입니다. 모든 신호가 같은 주파수의 정현파이면 페이저의 유일성[[ch09:10.3|정현파가 모든 시각에 같으면 페이저도 같다.]] 때문에 페이저에서도 $\mathbf I_1=0$, $\mathbf V_-=\mathbf V_+$입니다.

**반전 증폭기.** $+$ 입력이 접지이므로 $\mathbf V_-=0$(가상 접지). 반전 입력 노드에 KCL을 쓰면 입력 전류가 0이므로
$$\frac{\mathbf V_s-0}{\mathbf Z_1}+\frac{\mathbf V_o-0}{\mathbf Z_2}=0\quad\Longrightarrow\quad\frac{\mathbf V_o}{\mathbf V_s}=-\frac{\mathbf Z_2}{\mathbf Z_1}$$

**비반전 증폭기.** $\mathbf V_+=\mathbf V_s$이므로 $\mathbf V_-=\mathbf V_s$. $\mathbf Z_1$이 접지로, $\mathbf Z_2$가 출력으로 이어진 반전 입력 노드에서
$$\frac{0-\mathbf V_s}{\mathbf Z_1}+\frac{\mathbf V_o-\mathbf V_s}{\mathbf Z_2}=0\quad\Longrightarrow\quad\mathbf V_o=\mathbf V_s\Big(1+\frac{\mathbf Z_2}{\mathbf Z_1}\Big)$$

**병렬 RC.** $\mathbf Z_n=\dfrac{R_n\cdot\frac{1}{j\omega C_n}}{R_n+\frac{1}{j\omega C_n}}=\dfrac{R_n}{1+j\omega C_nR_n}$이므로 반전 증폭기의 이득은 $-\dfrac{R_2(1+j\omega C_1R_1)}{R_1(1+j\omega C_2R_2)}$입니다. ∎` },
  );
})();
