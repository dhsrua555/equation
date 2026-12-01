/* 논리 지도 — 24 확률 미분방정식. 노이즈 없는 ODE와 그 수치 해법, 브라운 운동에서 SDE와 Itô 적분, Euler–Maruyama로 가고,
   두 길이 OU 과정의 조건부 분포에서 만난 뒤, 밀도 전체의 변화인 Fokker–Planck 방정식과 정상 분포로 가는 길을 그립니다. */
window.EM = window.EM || { chapters: [], exams: [] };
EM.maps = EM.maps || [];
(function () {
  const R = String.raw;
  EM.maps.push({
    n: 24,
    easy: R`
확산 모델은 데이터를 노이즈로 바꾸는 과정과 그 반대 과정을 미분방정식으로 씁니다. 먼저 노이즈가 없는 **ODE**에서 벡터장을 따라 흐르는 궤적과 흐름을 정의하고, 식으로 풀리지 않으면 **Euler**나 **Heun** 방법으로 한 걸음씩 따라갑니다.

노이즈는 **브라운 운동**으로 넣습니다. 증분의 분산이 시간에 비례해서 걸음의 크기가 $\sqrt h$입니다. Euler 한 걸음에 이 증분을 더하면 **SDE** $dX_t=f\,dt+g\,dW_t$가 되고, 노이즈 항은 왼쪽 끝 리만 합인 **Itô 적분**으로 뜻을 정합니다. 컴퓨터로는 **Euler–Maruyama** 방법으로 풉니다.

**OU 과정** $dX_t=-\beta X_t\,dt+\sigma\,dW_t$는 원점으로 끌어당기면서 흔들어, 어떤 출발점이든 $\N(0,\frac{\sigma^2}{2\beta})$로 보냅니다. 경로 대신 밀도 전체의 변화를 보면 **Fokker–Planck 방정식**이 나오고, 이것으로 OU의 정상 분포와 모멘트를 다시 확인합니다.`,
    easyEn: R`
A diffusion model writes the process that turns data into noise, and its reverse, as differential equations. First, for a noise-free **ODE**, define trajectories and the flow that follow a vector field; when there is no formula, follow it step by step with the **Euler** or **Heun** method.

Noise enters through **Brownian motion**. The variance of an increment grows in proportion to time, so a step has size $\sqrt h$. Adding this increment to an Euler step gives the **SDE** $dX_t=f\,dt+g\,dW_t$, whose noise term is defined as the **Itô integral**, a left-endpoint Riemann sum. On a computer it is solved by the **Euler–Maruyama** method.

The **OU process** $dX_t=-\beta X_t\,dt+\sigma\,dW_t$ pulls toward the origin while shaking, sending any starting point to $\N(0,\frac{\sigma^2}{2\beta})$. Watching the whole density instead of paths gives the **Fokker–Planck equation**, which confirms the stationary law and moments of OU again.`,
    nodes: [
      { id: 'q', role: 'q', k: '24.1', t: R`시간에 따라 움직이는 분포를 어떻게 쓰나`, en: R`How to write distributions that move in time`,
        d: R`확산 모델의 두 과정(데이터 → 노이즈, 노이즈 → 데이터)은 미분방정식으로 씁니다.`,
        dEn: R`The two processes of a diffusion model (data → noise, noise → data) are written as differential equations.` },
      { id: 'ode', role: 'def', k: '24.1', at: ':::key ODE와 흐름', t: R`ODE와 흐름`, en: R`ODE and flow`,
        d: R`$\frac{d}{dt}X_t=u_t(X_t)$의 해가 궤적, 모든 출발점에 대한 해가 흐름 $\psi_t$. 예: $-\theta x$의 흐름 $e^{-\theta t}x_0$.`,
        dEn: R`The solution of $\frac{d}{dt}X_t=u_t(X_t)$ is a trajectory; solving for all starts gives the flow $\psi_t$. Example: the flow of $-\theta x$ is $e^{-\theta t}x_0$.` },
      { id: 'num', role: 'tool', k: '24.2', at: ':::key Euler 방법과 Heun 방법', t: R`Euler와 Heun`, en: R`Euler and Heun`,
        d: R`$X+hu$와 예측·보정 평균. 전체 오차 $O(h)$와 $O(h^2)$.`,
        dEn: R`$X+hu$ and the predict–correct average. Global error $O(h)$ and $O(h^2)$.` },
      { id: 'bm', role: 'def', k: '24.3', at: ':::key 브라운 운동', t: R`브라운 운동`, en: R`Brownian motion`,
        d: R`독립 증분 $\N(0,t-s)$. 걸음은 $\sqrt h\,\epsilon$, $(\Delta W)^2\approx\Delta t$.`,
        dEn: R`Independent increments $\N(0,t-s)$. Steps are $\sqrt h\,\epsilon$, and $(\Delta W)^2\approx\Delta t$.` },
      { id: 'sde', role: 'step', k: '24.4', at: ':::key SDE', t: R`SDE`, en: R`SDE`,
        d: R`$dX_t=f\,dt+g\,dW_t$. 해는 경로의 분포, 정해지는 것은 $p_t$.`,
        dEn: R`$dX_t=f\,dt+g\,dW_t$. The solution is a distribution of paths; what is determined is $p_t$.` },
      { id: 'ito', role: 'tool', k: '24.4', at: ':::key Itô 적분의 두 성질', t: R`Itô 적분`, en: R`Itô integral`,
        d: R`왼쪽 끝 리만 합. 평균 $0$, $\E(\int H\,dW)^2=\int\E H^2\,ds$.`,
        dEn: R`A left-endpoint Riemann sum. Mean $0$, $\E(\int H\,dW)^2=\int\E H^2\,ds$.` },
      { id: 'em', role: 'tool', k: '24.5', at: ':::key Euler–Maruyama 방법', t: R`Euler–Maruyama`, en: R`Euler–Maruyama`,
        d: R`$X+hu+\sqrt h\,\sigma\epsilon$. 한 걸음은 $\N(X+hu,h\sigma^2)$.`,
        dEn: R`$X+hu+\sqrt h\,\sigma\epsilon$. One step is $\N(X+hu,h\sigma^2)$.` },
      { id: 'ou', role: 'res', k: '24.6', at: ':::key OU 과정의 조건부 분포', t: R`OU 과정의 조건부 분포`, en: R`Conditional law of the OU process`,
        d: R`$\N\big(e^{-\beta t}X_0,\frac{\sigma^2}{2\beta}(1-e^{-2\beta t})\big)\to\N(0,\frac{\sigma^2}{2\beta})$. 데이터를 잊는다.`,
        dEn: R`$\N\big(e^{-\beta t}X_0,\frac{\sigma^2}{2\beta}(1-e^{-2\beta t})\big)\to\N(0,\frac{\sigma^2}{2\beta})$. It forgets the data.` },
      { id: 'fp', role: 'res', k: '24.7', at: ':::key Fokker–Planck 방정식', t: R`Fokker–Planck 방정식`, en: R`Fokker–Planck equation`,
        d: R`$\partial_tp=-\partial_x(fp)+\frac{g^2}2\partial_x^2p$. 수송과 확산.`,
        dEn: R`$\partial_tp=-\partial_x(fp)+\frac{g^2}2\partial_x^2p$. Transport plus diffusion.` },
      { id: 'stat', role: 'check', k: '24.7', at: ':::key OU의 정상 분포', t: R`정상 분포와 모멘트`, en: R`Stationary law and moments`,
        d: R`$\N(0,\frac{\sigma^2}{2\beta})$가 정상해. $m_2'=-2\beta m_2+\sigma^2$.`,
        dEn: R`$\N(0,\frac{\sigma^2}{2\beta})$ is stationary. $m_2'=-2\beta m_2+\sigma^2$.` },
    ],
    rows: [['q'], ['ode', 'bm'], ['num', 'sde'], ['em', 'ito'], ['ou'], ['fp'], ['stat']],
    edges: [
      ['q', 'ode', R`노이즈 없이 먼저`, R`first without noise`],
      ['q', 'bm', R`무작위 흔들림`, R`random shaking`],
      ['ode', 'num', R`식이 없으면`, R`when no formula`],
      ['ode', 'sde', R`Euler에 노이즈`, R`noise on Euler`],
      ['bm', 'sde', R`증분 dW로`, R`via increments dW`],
      ['num', 'em', R`노이즈를 더해`, R`add noise`],
      ['sde', 'em', R`시뮬레이션`, R`simulate`],
      ['sde', 'ito', R`노이즈 항의 뜻`, R`meaning of the noise term`],
      ['em', 'ou', R`점화식으로`, R`by recursion`],
      ['ito', 'ou', R`등거리로 분산`, R`variance by isometry`],
      ['ou', 'fp', R`밀도 전체로`, R`to the whole density`],
      ['fp', 'stat', R`정상해`, R`stationary solution`],
    ],
  });
})();
