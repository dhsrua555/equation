/* 논리 지도 — 25 점수 기반 확산 모델. reverse SDE가 score를 요구하고, score를 배우는 두 손실((A1) DSM, (A2) SSM)로 갈라진 뒤,
   VE·VP의 한 번에 뽑기와 조건부 score $-\varepsilon/\sigma_t$를 거쳐 ε-매개변수화한 학습 루프로 모이는 길을 그립니다. */
window.EM = window.EM || { chapters: [], exams: [] };
EM.maps = EM.maps || [];
(function () {
  const R = String.raw;
  EM.maps.push({
    n: 25,
    easy: R`
forward OU 과정은 데이터를 가우시안 노이즈로 바꿉니다. **reverse SDE**는 이 과정을 정확히 거꾸로 돌리는데, drift에 **score** $\nabla\log p_t$가 들어갑니다. score만 알면 노이즈에서 출발해 **reverse Euler–Maruyama**로 걸어 데이터를 만들 수 있습니다.

score는 신경망 $s_\theta$로 배웁니다. 이상적인 손실은 모르는 $p_t$를 요구하므로 두 가지로 바꿉니다. **(A1) denoising score matching**은 목표를 닫힌 식이 있는 조건부 score로 바꾸고, **(A2) sliced score matching**은 부분적분과 Hutchinson 추정량으로 목표를 아예 없앱니다. 둘 다 원래 손실과 상수만큼만 다릅니다.

실제 학습은 (A1)로 합니다. **VE**와 **VP** 과정에서 $X_t$는 $\gamma_tX_0+\sigma_t\varepsilon$로 **한 번에 뽑을** 수 있고, 조건부 score는 $-\varepsilon/\sigma_t$입니다. 그래서 신경망이 더해진 노이즈를 맞히게 하는 **ε-매개변수화**가 자연스럽고, $t$를 균등하게 뽑는 **학습 루프**가 됩니다.`,
    easyEn: R`
The forward OU process turns data into Gaussian noise. The **reverse SDE** runs this process exactly backward, but its drift contains the **score** $\nabla\log p_t$. Knowing the score, one can start from noise and walk with **reverse Euler–Maruyama** to make data.

The score is learned by a network $s_\theta$. The ideal loss needs the unknown $p_t$, so it is replaced in two ways. **(A1) denoising score matching** swaps the target for a conditional score with a closed form, and **(A2) sliced score matching** removes the target altogether by integration by parts and the Hutchinson estimator. Both differ from the original loss only by a constant.

Training in practice uses (A1). For the **VE** and **VP** processes, $X_t$ can be **sampled in one shot** as $\gamma_tX_0+\sigma_t\varepsilon$, and the conditional score is $-\varepsilon/\sigma_t$. This makes the **ε-parametrization**, where the network predicts the added noise, natural, and gives a **training loop** that draws $t$ uniformly.`,
    nodes: [
      { id: 'rev', role: 'res', k: '25.1', at: ':::key reverse SDE', t: R`reverse SDE`, en: R`Reverse SDE`,
        d: R`$d\bar X=[f-g^2\nabla\log p_t]dt+g\,d\bar W$를 $T$에서 $0$으로. score가 필요합니다.`,
        dEn: R`$d\bar X=[f-g^2\nabla\log p_t]dt+g\,d\bar W$ from $T$ to $0$. It needs the score.` },
      { id: 'samp', role: 'step', k: '25.2', at: ':::key reverse Euler–Maruyama 샘플링', t: R`reverse Euler–Maruyama`, en: R`Reverse Euler–Maruyama`,
        d: R`$X_{k-1}=X_k-\Delta t[f-g^2s_\theta]+g\sqrt{\Delta t}Z$. 노이즈에서 데이터로.`,
        dEn: R`$X_{k-1}=X_k-\Delta t[f-g^2s_\theta]+g\sqrt{\Delta t}Z$. From noise to data.` },
      { id: 'loss', role: 'q', k: '25.3', at: ':::key score 손실', t: R`모르는 score를 어떻게 배우나`, en: R`How to learn an unknown score`,
        d: R`이상적인 손실 $\int\lambda\,\E\lVert s_\theta-\nabla\log p_t\rVert^2dt$는 계산할 수 없습니다.`,
        dEn: R`The ideal loss $\int\lambda\,\E\lVert s_\theta-\nabla\log p_t\rVert^2dt$ cannot be computed.` },
      { id: 'dsm', role: 'res', k: '25.3', at: ':::key denoising score matching (A1)', t: R`(A1) denoising score matching`, en: R`(A1) Denoising score matching`,
        d: R`목표를 조건부 score로. 진짜 score는 그 사후 평균이라 최소점이 같습니다.`,
        dEn: R`Target the conditional score. The true score is its posterior mean, so the minimizer is the same.` },
      { id: 'cs', role: 'tool', k: '25.3', at: ':::key OU의 조건부 score', t: R`OU의 조건부 score`, en: R`Conditional score of OU`,
        d: R`$-\frac{x-e^{-\beta t}x_0}{\sigma_t^2}=-\varepsilon/\sigma_t$.`,
        dEn: R`$-\frac{x-e^{-\beta t}x_0}{\sigma_t^2}=-\varepsilon/\sigma_t$.` },
      { id: 'hut', role: 'tool', k: '25.4', at: ':::key Hutchinson trace 추정량', t: R`Hutchinson`, en: R`Hutchinson`,
        d: R`$\E[vv^T]=I$이면 $\E[v^TAv]=\mathrm{Tr}A$.`,
        dEn: R`If $\E[vv^T]=I$, then $\E[v^TAv]=\mathrm{Tr}A$.` },
      { id: 'ssm', role: 'alt', k: '25.4', at: ':::key sliced score matching (A2)', t: R`(A2) sliced score matching`, en: R`(A2) Sliced score matching`,
        d: R`부분적분으로 $\lVert s\rVert^2+2\nabla\cdot s$, 발산은 JVP의 평균.`,
        dEn: R`Integration by parts gives $\lVert s\rVert^2+2\nabla\cdot s$; the divergence is an average of JVPs.` },
      { id: 'vevp', role: 'def', k: '25.5', at: ':::key VE와 VP', t: R`VE와 VP`, en: R`VE and VP`,
        d: R`VE $\N(X_0,t\sigma^2)$, VP $\N(e^{-\beta t}X_0,\sigma_t^2)$. VE는 $\beta\to0$의 극한.`,
        dEn: R`VE $\N(X_0,t\sigma^2)$, VP $\N(e^{-\beta t}X_0,\sigma_t^2)$. VE is the limit $\beta\to0$.` },
      { id: 'shot', role: 'tool', k: '25.5', at: ':::key 한 번에 뽑기', t: R`한 번에 뽑기`, en: R`One-shot sampling`,
        d: R`$X_t\overset{D}{=}\gamma_tX_0+\sigma_t\varepsilon$. SDE를 풀지 않습니다.`,
        dEn: R`$X_t\overset{D}{=}\gamma_tX_0+\sigma_t\varepsilon$. No SDE solving.` },
      { id: 'eps', role: 'fix', k: '25.6', at: ':::key ε-매개변수화', t: R`ε-매개변수화`, en: R`ε-parametrization`,
        d: R`$\varepsilon_\theta=-\sigma_ts_\theta$, 손실 $\frac{\lambda}{\sigma_t^2}\lVert\varepsilon_\theta-\varepsilon\rVert^2$.`,
        dEn: R`$\varepsilon_\theta=-\sigma_ts_\theta$, loss $\frac{\lambda}{\sigma_t^2}\lVert\varepsilon_\theta-\varepsilon\rVert^2$.` },
      { id: 'loop', role: 'res', k: '25.6', at: ':::key 학습 루프', t: R`학습 루프`, en: R`Training loop`,
        d: R`$X_0$, $t\sim U$, $\varepsilon$ 뽑기 → $X_t$ → 경사 한 걸음.`,
        dEn: R`Draw $X_0$, $t\sim U$, $\varepsilon$ → $X_t$ → one gradient step.` },
    ],
    rows: [['rev'], ['samp', 'loss'], ['dsm', 'hut'], ['cs', 'ssm'], ['vevp'], ['shot'], ['eps'], ['loop']],
    edges: [
      ['rev', 'samp', R`score 자리에 신경망`, R`a network for the score`],
      ['rev', 'loss', R`score를 배워야`, R`the score must be learned`],
      ['loss', 'dsm', R`조건부 score로`, R`via conditional scores`],
      ['loss', 'hut', R`정답 없이`, R`with no target`],
      ['dsm', 'cs', R`OU에서 닫힌 식`, R`closed form for OU`],
      ['hut', 'ssm', R`발산을 JVP로`, R`divergence by JVP`],
      ['cs', 'vevp', R`일반 γ_t로`, R`general γ_t`],
      ['vevp', 'shot', R`같은 꼴`, R`same form`],
      ['shot', 'eps', R`노이즈를 맞힌다`, R`predict the noise`],
      ['eps', 'loop', R`t를 균등하게`, R`uniform t`],
    ],
  });
})();
