/* 증명 — 25단원: 13주차 수요일 판서(시간 뒤집기, reverse Euler–Maruyama, 조건부 score, denoising score matching),
   14주차 월요일 녹화 강의 판서(Hutchinson, 부분적분, JVP로 만든 sliced score matching, VE의 극한, 한 번에 뽑기, ε-매개변수화).
   판서에서 유도한 것은 src를 달았고, reverse 걸음이 분산을 올바르게 줄인다는 계산은 ‘판서에 없는 증명’(src 없음)입니다. */
window.EM = window.EM || { chapters: [], exams: [] };
EM.proofs = EM.proofs || [];
(function () {
  const R = String.raw;
  EM.proofs.push(
  // ───── 25
  { ch: 'ch25', id: 'revtime', title: '시간을 뒤집어 reverse Euler–Maruyama 걸음을 얻는다', keys: ['reverse Euler–Maruyama 샘플링'], src: '강의 필기 · W13 수',
    tags: 'time reversal reverse SDE reverse Euler-Maruyama sampling score drift sign stationary OU Anderson 시간 뒤집기 역방향 확률 미분방정식 샘플링 점수 부호 정상 OU',
    stmt: R`reverse SDE $d\bar X_t=\big[f-g^2\nabla\log p_t\big](\bar X_t,t)\,dt+g(t)\,d\bar W_t$, $\bar X_T\sim p_T$에서 $Y_t=\bar X_{T-t}$는 $dY_t=-\big[f-g^2\nabla\log p_{T-t}\big](Y_t,T-t)\,dt+g(T-t)\,dW_t$, $Y_0\sim p_T$를 따른다. 여기에 Euler–Maruyama를 쓰면 $X_{k-1}=X_k-\Delta t\big[f(X_k,t_k)-g^2(t_k)\nabla\log p_{t_k}(X_k)\big]+g(t_k)\sqrt{\Delta t}\,Z_k$이다.`,
    body: R`
**새 시계.** $s=T-t$로 두면 $t$가 $T$에서 $0$으로 줄 때 $s$는 $0$에서 $T$로 늘고 $ds=-dt$입니다. $Y_s=\bar X_{T-s}$의 drift는 $\bar X$의 drift에 $\frac{dt}{ds}=-1$을 곱한 것이므로 $-\big[f-g^2\nabla\log p_{T-s}\big](Y_s,T-s)$이고, 출발 분포는 $Y_0=\bar X_T\sim p_T$입니다.

**노이즈의 부호.** 노이즈 항도 $-g\,d\bar W$로 부호가 바뀌는 것처럼 보이지만 분포는 같습니다. 거꾸로 센 증분 $\bar W_s=W_T-W_{T-s}$는 $\N(0,s)$이고 겹치지 않는 구간끼리 독립이라 그 자체가 브라운 운동이며, $\N(0,h)$는 $-1$배를 해도 같은 분포이기 때문입니다. 그래서 $+g(T-s)\,dW_s$로 써도 됩니다.

**Euler–Maruyama.** $Y$의 시각 $s=T-t_k$에서 $s+\Delta t=T-t_{k-1}$로 가는 한 걸음은
$$Y_{s+\Delta t}=Y_s-\Delta t\big[f-g^2\nabla\log p_{t_k}\big](Y_s,t_k)+g(t_k)\sqrt{\Delta t}\,Z_k$$
입니다. $Y_s=X_k$, $Y_{s+\Delta t}=X_{k-1}$로 이름을 바꾸면 주장한 식이고, 괄호를 풀면 score 항이 $+\Delta t\,g^2\nabla\log p_{t_k}$가 되어 표본을 밀도가 높은 쪽으로 밉니다.

**정상 OU의 검산.** $p_0=\N(0,1)$, $\beta=1$, $\sigma=\sqrt2$이면 모든 $t$에서 $p_t=\N(0,1)$이라 score는 $-x$이고 $f-g^2\nabla\log p=-x+2x=x$입니다. $Y$의 drift는 $-x$로 원래 OU 과정과 같으므로, 정상 OU는 거꾸로 돌려도 같은 과정입니다. $\bar X_k=2$, $\Delta t=0.5$, $Z_k=0.5$이면 한 걸음은 $2-0.5\cdot2+\sqrt2\sqrt{0.5}\cdot0.5=1.5$입니다.`,
    note: R`reverse SDE 자체(Anderson, 1982)는 수업에서 증명하지 않았습니다. 판서는 부호를 빨간 동그라미로 강조했는데, 실수하기 가장 쉬운 곳이 score 항의 부호입니다.` },
  { ch: 'ch25', id: 'revvar', title: 'score 항이 reverse 걸음의 분산을 올바르게 줄인다', keys: ['reverse Euler–Maruyama 샘플링'],
    tags: 'reverse step variance score term shrink naive reversal Gaussian VE example consistency 역방향 걸음 분산 점수 항 줄이기 가우시안 예',
    stmt: R`forward $dX_t=\sigma\,dW_t$, $p_0=\N(0,a)$이면 $p_t=\N(0,v_t)$, $v_t=a+\sigma^2t$이다. $X\sim p_t$에서 reverse Euler–Maruyama 한 걸음 $X'$을 가면 $\Var(X')=v_{t-\Delta t}+\frac{\sigma^4\Delta t^2}{v_t}$이고, score 항 없이 노이즈만 더하면 $v_t+\sigma^2\Delta t$이다.`,
    body: R`
**한 걸음.** $f=0$, $g=\sigma$이고 $p_t$의 score는 $-x/v_t$이므로
$$X'=X-\Delta t\Big(0-\sigma^2\cdot\big(-\tfrac X{v_t}\big)\Big)+\sigma\sqrt{\Delta t}\,Z=\Big(1-\frac{\sigma^2\Delta t}{v_t}\Big)X+\sigma\sqrt{\Delta t}\,Z$$
입니다.

**분산.** $Z$는 $X$와 독립이므로
$$\Var(X')=\Big(1-\frac{\sigma^2\Delta t}{v_t}\Big)^2v_t+\sigma^2\Delta t=v_t-2\sigma^2\Delta t+\frac{\sigma^4\Delta t^2}{v_t}+\sigma^2\Delta t=v_t-\sigma^2\Delta t+\frac{\sigma^4\Delta t^2}{v_t}$$
이고 $v_t-\sigma^2\Delta t=v_{t-\Delta t}$입니다. 한 걸음의 오차가 $\Delta t^2$ 차수이므로, $T/\Delta t$걸음을 쌓아도 오차는 $\Delta t$ 차수로 줄어듭니다.

**노이즈만 더하면.** score 항을 빼면 $X'=X+\sigma\sqrt{\Delta t}\,Z$이고 분산은 $v_t+\sigma^2\Delta t$로 늘어납니다. 참값 $v_{t-\Delta t}$와의 차이가 $2\sigma^2\Delta t$로 걸음마다 쌓이므로 데이터의 분산 $a$로 돌아가지 못합니다. score 항은 $X$를 줄여 분산을 $2\sigma^2\Delta t$만큼 빼고, 노이즈가 $\sigma^2\Delta t$를 다시 더해 알짜로 $\sigma^2\Delta t$만큼 줄어듭니다.`,
    note: R`$a=1$, $\sigma=1$, $t=1$, $\Delta t=0.5$이면 $v_t=2$에서 한 걸음 뒤 분산이 $1.625$로 참값 $1.5$에 가깝고, 노이즈만 더하면 $2.5$입니다(25.2절 예제 3). ‘노이즈를 거꾸로 더하면 안 되는 이유’를 숫자로 보인 것입니다.` },
  { ch: 'ch25', id: 'condscore', title: R`가우시안 조건부 score는 $-\varepsilon/\sigma_t$이다`, keys: ['OU의 조건부 score'], src: '강의 필기 · W13 수',
    tags: 'conditional score Gaussian transition kernel noise epsilon denoising direction OU VP VE 조건부 점수 가우시안 노이즈 되돌리기',
    stmt: R`$X_t\mid X_0\sim\N(\gamma_tX_0,\sigma_t^2I)$이면 $\nabla_{x}\log p_{t|0}(x\mid x_0)=-\frac{x-\gamma_tx_0}{\sigma_t^2}$이고, $x=\gamma_tx_0+\sigma_t\varepsilon$이면 이 값은 $-\varepsilon/\sigma_t$이다. OU 과정에서는 $\gamma_t=e^{-\beta t}$이다.`,
    body: R`
**가우시안의 로그.** $d$차원 가우시안 $\N(\mathbf m,s^2I)$의 밀도는 $(2\pi s^2)^{-d/2}\exp\big(-\frac{\lVert x-\mathbf m\rVert^2}{2s^2}\big)$이므로 $\log p_{t|0}(x\mid x_0)=-\frac{\lVert x-\gamma_tx_0\rVert^2}{2\sigma_t^2}+C$이고, $C$는 $x$와 상관없습니다.

**기울기.** $\nabla_x\lVert x-\mathbf m\rVert^2=2(x-\mathbf m)$이므로 $\nabla_x\log p_{t|0}(x\mid x_0)=-\frac{x-\gamma_tx_0}{\sigma_t^2}$입니다.

**노이즈로 쓰기.** $x=\gamma_tx_0+\sigma_t\varepsilon$이면 $x-\gamma_tx_0=\sigma_t\varepsilon$이므로 $-\frac{\sigma_t\varepsilon}{\sigma_t^2}=-\frac{\varepsilon}{\sigma_t}$입니다. 25.5절의 한 번에 뽑기로 $X_t\overset{D}{=}\gamma_tX_0+\sigma_t\varepsilon$이므로, 확률변수로서도 조건부 score는 $-\varepsilon/\sigma_t$와 분포가 같습니다.`,
    note: R`조건부 score는 더해진 노이즈의 반대 방향을 가리키고 길이는 $1/\sigma_t$배입니다. 노이즈를 지우는 방향이라서 denoising이라는 이름이 붙었습니다. 11/25 판서는 OU 과정에서, 11/30 판서는 일반적인 $\gamma_t$에서 같은 계산을 했습니다.` },
  { ch: 'ch25', id: 'dsm', title: 'denoising score matching은 score 손실과 상수만큼만 다르다', keys: ['denoising score matching (A1)'], src: '강의 필기 · W13 수',
    tags: 'denoising score matching DSM score matching equivalence posterior mean Bayes tower property least squares noisy label Vincent 디노이징 점수 맞추기 동치 사후 평균 베이즈 반복 기댓값 최소제곱',
    stmt: R`$\tilde u_t=\nabla_x\log p_{t|0}(X_t\mid X_0)$라 하면 $\nabla_x\log p_t(x)=\E[\tilde u_t\mid X_t=x]$이고, 모든 $\theta$에서
$$\int_0^T\lambda\,\E_{X_t}\lVert s_\theta-\nabla\log p_t\rVert^2dt=\int_0^T\lambda\,\E_{X_0}\E_{X_t\mid X_0}\lVert s_\theta-\tilde u_t\rVert^2dt+C$$
이며 $C$는 $\theta$와 상관없다.`,
    body: R`
**네 가지 사실.** $\nabla\log p=\nabla p/p$, $p_t(x)=\int p_{t|0}(x\mid x_0)p_0(x_0)\,dx_0$, $\nabla p_{t|0}=p_{t|0}\nabla\log p_{t|0}$, 베이즈 정리 $p_{0|t}(x_0\mid x)=\frac{p_{t|0}(x\mid x_0)p_0(x_0)}{p_t(x)}$를 씁니다. 미분과 적분의 순서는 바꿀 수 있다고 둡니다(판서도 증명하지 않았습니다).

**사후 평균.** $u_t(x)=\nabla\log p_t(x)$라 하면
$$u_t(x)=\frac{1}{p_t(x)}\int\nabla_xp_{t|0}(x\mid x_0)\,p_0(x_0)\,dx_0=\int\frac{p_{t|0}(x\mid x_0)\,p_0(x_0)}{p_t(x)}\nabla\log p_{t|0}(x\mid x_0)\,dx_0=\E[\tilde u_t\mid X_t=x]$$
입니다. 진짜 score는 가능한 출발점들에 대한 조건부 score의 사후 평균입니다.

**제곱 전개.** $\lVert s-u\rVert^2=\lVert s\rVert^2-2\langle s,u\rangle+\lVert u\rVert^2$이고 마지막 항은 $\theta$가 없어 상수 $C_1$로 보냅니다. $s=s_\theta(X_t,t)$는 $X_t$에만 의존하므로 사후 평균 안으로 들어갈 수 있어 $\E_{X_t}\langle s,u\rangle=\E_{X_t}\E_{X_0\mid X_t}\langle s,\tilde u_t\rangle$입니다. 또 $\int p_{0|t}\,dx_0=1$이므로 $\E_{X_t}\lVert s\rVert^2=\E_{X_t}\E_{X_0\mid X_t}\lVert s\rVert^2$입니다.

**반복 기댓값.** 두 식 모두 $(X_0,X_t)$의 결합분포에 대한 기댓값이므로 $\E_{X_t}\E_{X_0\mid X_t}=\E_{X_0}\E_{X_t\mid X_0}$로 바꿔 쓸 수 있습니다. $\theta$가 없는 $\lVert\tilde u_t\rVert^2$를 더하고 빼서 제곱을 다시 묶으면
$$\E_{X_t}\lVert s-u\rVert^2=\E_{X_0}\E_{X_t\mid X_0}\lVert s-\tilde u_t\rVert^2+C_2$$
이고, $\lambda(t)$를 곱해 $t$로 적분하면 주장이 나옵니다.`,
    note: R`최소제곱으로 보면 간단합니다. $\E\lVert s(X)-Y\rVert^2=\E\lVert s(X)-\E[Y\mid X]\rVert^2+c$이므로 라벨 $Y=\tilde u_t$에 잡음이 끼어 있어도 평균이 정답 $u_t$이면 최소점은 같습니다. 데이터가 $\pm1$ 두 점인 예(25.3절 예제 5)에서 라벨은 $0.5$나 $-1.5$뿐이지만 최적값은 그 사후 평균 $-0.038$입니다.` },
  { ch: 'ch25', id: 'hutch', title: 'Hutchinson trace 추정량', keys: ['Hutchinson trace 추정량'], src: '강의 필기 · W14 월',
    tags: 'Hutchinson trace estimator random vector identity covariance cyclic trace Rademacher Gaussian unbiased 허친슨 대각합 추정량 무작위 벡터 순환성',
    stmt: R`무작위 벡터 $v\in\R^n$이 $\E[vv^T]=I_n$을 만족하면 모든 $A\in\R^{n\times n}$에 대해 $\E_v[v^TAv]=\mathrm{Tr}(A)$이다.`,
    body: R`
**스칼라는 자기 trace.** $v^TAv$는 $1\times1$ 행렬이므로 $v^TAv=\mathrm{Tr}(v^TAv)$입니다.

**순환성.** trace는 곱의 순서를 돌려도 같습니다: $\mathrm{Tr}(BCD)=\mathrm{Tr}(DBC)=\mathrm{Tr}(CDB)$. $B=v^T$, $C=A$, $D=v$로 두면 $\mathrm{Tr}(v^TAv)=\mathrm{Tr}(Avv^T)$입니다.

**선형성.** 기댓값과 trace는 모두 선형이라 순서를 바꿀 수 있고, $A$는 무작위가 아니므로 $\E[\mathrm{Tr}(Avv^T)]=\mathrm{Tr}(\E[Avv^T])=\mathrm{Tr}(A\,\E[vv^T])=\mathrm{Tr}(AI)=\mathrm{Tr}(A)$입니다.`,
    note: R`성분으로 쓰면 $v^TAv=\sum_{i,j}a_{ij}v_iv_j$이고 $\E[v_iv_j]=\delta_{ij}$라 대각 원소만 남습니다. 판서는 순환성의 마지막을 $\mathrm{Tr}(CBD)$로 적었는데, 순서를 바꾸면 일반적으로 값이 달라지므로 $\mathrm{Tr}(CDB)$가 맞습니다. 증명에 쓰인 단계는 올바른 순환이라 결론은 그대로입니다.` },
  { ch: 'ch25', id: 'ibpdiv', title: '부분적분으로 score 내적을 발산으로 바꾼다', keys: ['sliced score matching (A2)'], src: '강의 필기 · W14 월',
    tags: 'integration by parts Gauss-Green divergence implicit score matching Hyvarinen boundary term decay 부분적분 가우스 그린 발산 암묵적 점수 맞추기 경계항',
    stmt: R`$s_\theta(\cdot,t)$와 $p_t$가 매끄럽고 $\lVert x\rVert\to\infty$에서 $s_\theta p_t\to\mathbf 0$이 충분히 빠르면 $-\E_{X_t\sim p_t}\langle s_\theta(X_t,t),\nabla_x\log p_t(X_t)\rangle=\E_{X_t\sim p_t}\big[\nabla_x\cdot s_\theta(X_t,t)\big]$이고, 따라서 score 손실은 $\int_0^T\lambda\,\E_{X_t}\big[\lVert s_\theta\rVert^2+2\nabla_x\cdot s_\theta\big]dt+C$이다.`,
    body: R`
**적분으로 쓰기.** $X_t\sim p_t$이므로 $-\E_{X_t}\langle s_\theta,\nabla\log p_t\rangle=-\int\big\langle s_\theta(x,t),\frac{\nabla_xp_t(x)}{p_t(x)}\big\rangle p_t(x)\,dx=-\int\langle s_\theta(x,t),\nabla_xp_t(x)\rangle\,dx$입니다. 판서는 이 줄을 $dt$로 끝냈지만 공간에 대한 적분이므로 $dx$입니다.

**좌표마다 부분적분.** $\langle s,\nabla p\rangle=\sum_is_i\,\partial_ip$이고, $x_i$에 대해 부분적분하면 $\int s_i\,\partial_ip\,dx=-\int(\partial_is_i)\,p\,dx$입니다. 경계항 $[s_ip]$는 $s_ip\to0$이라 사라집니다. 더하면 $-\int\langle s,\nabla p_t\rangle\,dx=\int(\nabla\cdot s)\,p_t\,dx=\E_{X_t}[\nabla\cdot s_\theta]$입니다.

**손실에 넣기.** score 손실의 피적분 함수는 $\lVert s\rVert^2-2\langle s,\nabla\log p_t\rangle+\lVert\nabla\log p_t\rVert^2$이고 마지막 항은 $\theta$가 없는 상수입니다. 가운데 항에 위의 결과를 쓰면 $\E_{X_t}\big[\lVert s_\theta\rVert^2+2\nabla\cdot s_\theta\big]+C$가 됩니다.`,
    note: R`강의는 경계항이 사라지는 이유를 ‘compact support’라고 했지만 가우시안 같은 밀도는 지지집합이 유계가 아닙니다. 필요한 것은 무한대에서 충분히 빨리 줄어드는 것입니다. 이 형태는 Hyvärinen(2005)의 implicit score matching이고, 강의는 이름을 말하지 않았습니다.` },
  { ch: 'ch25', id: 'jvp', title: 'Jacobian–벡터 곱은 한 방향의 스칼라 미분이고 (A2)를 완성한다', keys: ['sliced score matching (A2)'], src: '강의 필기 · W14 월',
    tags: 'Jacobian vector product JVP directional derivative chain rule forward mode autodiff sliced score matching divergence trace 야코비안 벡터 곱 방향 미분 연쇄 법칙 자동 미분 슬라이스 점수 맞추기',
    stmt: R`$s:\R^d\to\R^d$가 매끄러우면 $\frac{d}{dh}v^Ts(x+hv)\big|_{h=0}=v^TD_xs(x)\,v$이다. 따라서 $\E[vv^T]=I$인 $v$에 대해 $\nabla_x\cdot s=\E_v\big[\frac{d}{dh}v^Ts(x+hv)\big|_{h=0}\big]$이고, score 손실은 (A2)와 상수만큼 다르다.`,
    body: R`
**연쇄 법칙.** $h\mapsto x+hv$의 도함수는 $v$이므로 $\frac{d}{dh}s(x+hv)=D_xs(x+hv)\,v$입니다. $h=0$에서 $D_xs(x)\,v$이고, 이것이 $s$의 $v$ 방향 미분, 곧 Jacobian–벡터 곱입니다.

**스칼라 함수.** $g(h)=v^Ts(x+hv)$는 $\R\to\R$ 함수이고 $v$는 $h$와 상관없어 미분 밖으로 나오므로 $g'(h)=v^TD_xs(x+hv)\,v$, $g'(0)=v^TD_xs(x)\,v$입니다.

**(A2)의 완성.** 발산은 Jacobian의 trace, $\nabla\cdot s=\sum_i\partial_is_i=\mathrm{Tr}(D_xs)$입니다. Hutchinson을 $A=D_xs_\theta(X_t,t)$에 쓰고 위의 결과를 넣으면 $\E_{X_t}[\nabla\cdot s_\theta]=\E_{X_t}\E_v\big[\frac{d}{dh}v^Ts_\theta(X_t+hv,t)\big|_{h=0}\big]$입니다. 부분적분으로 얻은 $\int\lambda\,\E_{X_t}[\lVert s_\theta\rVert^2+2\nabla\cdot s_\theta]\,dt+C$에 넣으면 (A2)가 됩니다.`,
    note: R`판서의 첫 쪽은 (A2)의 미분을 $\frac{d}{dt}$처럼 적었지만 $h$에 대한 미분입니다. Jacobian 전체는 역전파 $d$번이 필요하지만 JVP는 forward mode 자동 미분으로 순전파 한 번 정도에 계산되고, 이것이 무작위 방향으로 ‘자른다’는 sliced라는 이름의 뜻입니다.` },
  { ch: 'ch25', id: 've', title: R`VE 과정은 VP 과정에서 $\beta\to0$인 극한이다`, keys: ['VE와 VP'], src: '강의 필기 · W14 월',
    tags: 'variance exploding variance preserving VE VP limit L Hopital Brownian motion OU 분산 폭발 분산 보존 극한 로피탈',
    stmt: R`$dX_t=-\beta X_t\,dt+\sigma\,dW_t$의 조건부 분포 $\N\big(e^{-\beta t}X_0,\frac{\sigma^2}{2\beta}(1-e^{-2\beta t})I\big)$는 $\beta\to0$에서 $\N(X_0,t\sigma^2I)$로 가고, 이것은 $dX_t=\sigma\,dW_t$의 조건부 분포와 같다.`,
    body: R`
**평균.** $\beta\to0$이면 $e^{-\beta t}\to1$이므로 평균은 $X_0$로 갑니다.

**로피탈.** 분산 $\frac{\sigma^2(1-e^{-2\beta t})}{2\beta}$는 $\beta=0$에서 $\frac00$ 꼴입니다. 분자와 분모를 $\beta$로 미분하면 분자는 $2t\sigma^2e^{-2\beta t}$, 분모는 $2$이므로 비는 $t\sigma^2e^{-2\beta t}\to t\sigma^2$입니다.

**직접 확인.** $dX_t=\sigma\,dW_t$는 $X_t=X_0+\sigma W_t$이고 $W_t\sim\N(\mathbf 0,tI)$가 $X_0$와 독립이므로 $X_t\mid X_0\sim\N(X_0,t\sigma^2I)$입니다. 극한과 같습니다.`,
    note: R`VE의 분산 $t\sigma^2$은 $t\to\infty$에서 무한대로 커지고, VP의 분산은 $\frac{\sigma^2}{2\beta}$로 수렴합니다. $\sigma=2$, $t=3$이면 VE의 $12$에 VP의 값이 $\beta=1,\,0.1,\,0.01$에서 $1.995$, $9.024$, $11.647$로 다가갑니다.` },
  { ch: 'ch25', id: 'oneshot', title: R`시각 $t$의 표본은 $\gamma_tX_0+\sigma_t\varepsilon$로 한 번에 뽑는다`, keys: ['한 번에 뽑기'], src: '강의 필기 · W14 월',
    tags: 'one-shot sampling equality in distribution reparameterization marginal conditional VE VP gamma sigma 한 번에 뽑기 분포의 같음 재매개변수화 주변 분포 조건부 분포',
    stmt: R`$X_t\mid X_0\sim\N(\gamma_tX_0,\sigma_t^2I)$이고 $\varepsilon\sim\N(\mathbf 0,I)$가 $X_0$와 독립이면 $Y_t=\gamma_tX_0+\sigma_t\varepsilon$에 대해 $X_t\overset{D}{=}Y_t$이고, 쌍으로도 $(X_0,X_t)\overset{D}{=}(X_0,Y_t)$이다.`,
    body: R`
**조건부 분포.** $X_0=x_0$를 고정합니다. $\varepsilon$이 $X_0$와 독립이므로 고정한 뒤에도 $\varepsilon\sim\N(\mathbf 0,I)$이고, $Y_t=\gamma_tx_0+\sigma_t\varepsilon$는 옮기고 늘인 가우시안 $\N(\gamma_tx_0,\sigma_t^2I)$입니다. 이것은 $X_t\mid X_0=x_0$와 같은 분포입니다.

**주변 분포.** 두 쌍은 같은 $X_0\sim p_0$에서 출발하고 조건부 분포가 모든 $x_0$에서 같으므로, 결합분포 $p_0(x_0)\,p(x\mid x_0)$가 같습니다. $x_0$로 적분하면 주변 분포도 같아 $X_t\overset{D}{=}Y_t$입니다.`,
    note: R`판서는 $\varepsilon\sim\N(0,1)$로 적었지만 $d$차원에서는 $\N(\mathbf 0,I)$입니다. 학습에서는 SDE를 $t$까지 풀지 않고 데이터 점 하나와 가우시안 하나로 $X_t$를 만들며, VAE의 재매개변수화 $\mathbf z=\mu+\sigma\odot\varepsilon$와 같은 꼴입니다.` },
  { ch: 'ch25', id: 'epsparam', title: 'ε-매개변수화한 손실과 균등한 시각 뽑기', keys: ['ε-매개변수화'], src: '강의 필기 · W14 월',
    tags: 'epsilon parametrization noise prediction scaled score network weight lambda over sigma squared uniform time sampling training loop DDPM simple loss 엡실론 매개변수화 노이즈 예측 가중치 균등 시각 학습 루프',
    stmt: R`$\varepsilon_\theta=-\sigma_ts_\theta$로 두면 (A1)은
$$\mathcal L(\theta)=T\,\E_{t\sim U[0,T],\,X_0\sim p_0,\,\varepsilon\sim\N(\mathbf 0,I)}\Big[\frac{\lambda(t)}{\sigma_t^2}\big\lVert\varepsilon_\theta(\gamma_tX_0+\sigma_t\varepsilon,t)-\varepsilon\big\rVert^2\Big]$$
이고, $\lambda(t)=\sigma_t^2$이면 가중치가 $1$이다.`,
    body: R`
**차이를 노이즈로.** 정의에서 $s_\theta=-\varepsilon_\theta/\sigma_t$이고 조건부 score는 $-\varepsilon/\sigma_t$이므로 $s_\theta-\nabla\log p_{t|0}=-\frac{\varepsilon_\theta}{\sigma_t}+\frac{\varepsilon}{\sigma_t}=-\frac{\varepsilon_\theta-\varepsilon}{\sigma_t}$입니다.

**제곱.** 제곱하면 부호가 사라지고 $\sigma_t$가 제곱되어 $\lVert s_\theta-\nabla\log p_{t|0}\rVert^2=\frac1{\sigma_t^2}\lVert\varepsilon_\theta(X_t,t)-\varepsilon\rVert^2$입니다. 한 번에 뽑기로 $X_t\overset{D}{=}\gamma_tX_0+\sigma_t\varepsilon$이므로 $X_t\mid X_0$에 대한 기댓값은 $\varepsilon\sim\N(\mathbf 0,I)$에 대한 기댓값이 되고, (A1)은 $\int_0^T\frac{\lambda(t)}{\sigma_t^2}\E_{X_0}\E_\varepsilon\lVert\varepsilon_\theta(\gamma_tX_0+\sigma_t\varepsilon,t)-\varepsilon\rVert^2dt$입니다.

**시각을 뽑기.** $t\sim U[0,T]$이면 $\E_t[f(t)]=\frac1T\int_0^Tf(t)\,dt$이므로 $\int_0^Tf(t)\,dt=T\,\E_t[f(t)]$입니다. 위의 피적분 함수를 $f$로 두면 주장한 식이 됩니다. $\lambda=\sigma_t^2$이면 가중치가 $1$이라 손실은 $T\,\E\lVert\varepsilon_\theta-\varepsilon\rVert^2$이고, 이것은 25.3절의 $\lVert\sigma_ts_\theta+\varepsilon\rVert^2$와 같은 식입니다.`,
    note: R`녹화 음성은 가중치를 곱처럼 들리게 읽었지만 판서와 위 계산대로 나눗셈 $\lambda(t)/\sigma_t^2$가 맞습니다. 이제 $(t,X_0,\varepsilon)$ 한 번의 뽑기가 손실의 불편 추정량을 주므로 확률적 경사 하강법을 그대로 쓰고, 앞의 $T$는 최소점을 바꾸지 않습니다. 가중치 $1$인 손실은 다음 수업의 DDPM에서 쓰는 손실과 같은 꼴입니다.` },
  );
})();
