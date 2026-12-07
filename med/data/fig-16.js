/* 16 CNN으로 시작하는 의료 인공지능 — 본문 그림 (2026-11-10 특강 슬라이드의 도식과 그래프를 다시 그림) */
(function () {
  const R = String.raw;
  const FK = window.FK, MF = window.MF;
  const T = FK.T, f1 = FK.f1;
  const up = (x1, y1, x2, y2, c = 'ax') => FK.A(x1, y1, x2, y2, c, 7);
  const bx = (x, y, w, h, label, cls = 'bm', s) => FK.R(x, y, w, h, cls) + T(x + w / 2, y + h / 2 + 4, label, { c: 'em', s });
  const tri = (x, y) => FK.P(`M${f1(x)},${f1(y - 4)}L${f1(x + 4)},${f1(y + 3)}L${f1(x - 4)},${f1(y + 3)}Z`, 'vl');

  window.SITE_FIGS = Object.assign(window.SITE_FIGS || {}, {
    // slides 6–8: PET ring, annihilation photons and the line of response; the chain from tracer to image
    m16Pet() {
      const cx = 150, cy = 140, r0 = 92, r1 = 112, n = 32, hw = Math.PI / n * 0.78;
      const sx = 128, sy = 122, phi = -0.62; // annihilation point and photon direction
      // where the photon line meets the inner ring, both ways
      const hit = (sgn) => {
        const dx = sgn * Math.cos(phi), dy = sgn * Math.sin(phi), bq = (sx - cx) * dx + (sy - cy) * dy, cq = (sx - cx) ** 2 + (sy - cy) ** 2 - r0 * r0;
        const t = -bq + Math.sqrt(bq * bq - cq);
        return [sx + t * dx, sy + t * dy];
      };
      const h1 = hit(1), h2 = hit(-1);
      const ang = (p) => Math.atan2(p[1] - cy, p[0] - cx);
      const near = (a) => Math.round(((a + 2 * Math.PI) % (2 * Math.PI)) / (2 * Math.PI / n)) % n;
      const k1 = near(ang(h1)), k2 = near(ang(h2));
      let s = FK.P(`M${cx - 58},${cy} a58,40 0 1,0 116,0 a58,40 0 1,0 -116,0Z`, 'fl2') + FK.P(`M${cx - 58},${cy} a58,40 0 1,0 116,0 a58,40 0 1,0 -116,0Z`, 'dm');
      for (let k = 0; k < n; k++) {
        const a = (2 * Math.PI * k) / n, p = (rr, aa) => `${f1(cx + rr * Math.cos(aa))},${f1(cy + rr * Math.sin(aa))}`;
        s += FK.P(`M${p(r0, a - hw)}L${p(r1, a - hw)}L${p(r1, a + hw)}L${p(r0, a + hw)}Z`, k === k1 || k === k2 ? 'bm2' : 'bm');
      }
      const e1 = [cx + 132 * Math.cos(ang(h1)), cy + 132 * Math.sin(ang(h1))], e2 = [cx + 132 * Math.cos(ang(h2)), cy + 132 * Math.sin(ang(h2))];
      s += FK.L(h2[0], h2[1], h1[0], h1[1], 'dm ds');
      s += FK.A(sx, sy, h1[0], h1[1], 'ld', 8) + FK.A(sx, sy, h2[0], h2[1], 'ld', 8) + FK.C(sx, sy, 4, 'jt');
      s += T(e1[0] + 2, e1[1] - 6, 'γ 511 keV', { a: 'start', s: 11, c: 'lb' }) + T(e2[0] - 2, e2[1] + 14, 'γ', { a: 'end', s: 11, c: 'lb' });
      s += T(sx + 8, sy + 18, '쌍소멸', { a: 'start', s: 11 }) + T(cx, cy + 58, '추적자가 모인 몸', { s: 10 });
      s += FK.L(e1[0], e1[1], e2[0], e2[1], 'ht') + T(cx, 268, '두 검출기가 동시에 잡으면 → 응답선(LOR) 하나', { s: 11 });
      // the chain on the right
      const steps = ['방사성 추적자 주입 (예: ¹⁸F-FDG)', 'β⁺ 붕괴: 핵이 양전자 β⁺를 냄', '쌍소멸: β⁺ + β⁻ → γ 2개', '동시 계수: 응답선 기록', '응답선 수백만 개 → 단층 영상'];
      steps.forEach((t, i) => {
        const y = 22 + i * 50;
        s += bx(322, y, 226, 30, t, i === 2 ? 'bm2' : 'bm', 11);
        if (i < steps.length - 1) s += up(435, y + 30, 435, y + 50);
      });
      return FK.fig(560, 280, 'PET 검출기 고리와 쌍소멸 광자', s,
        R`(왼쪽) PET(양전자방출단층촬영) 스캐너의 검출기 고리(슬라이드 8). 추적자 분자의 β⁺ 붕괴로 나온 양전자 $\beta^+$가 전자 $\beta^-$와 만나 사라지면 에너지가 $511\ \mathrm{keV}$인 광자 두 개가 거의 정반대로 날아갑니다. 칠한 두 검출기가 짧은 시간 창 안에 동시에 신호를 잡으면, 소멸은 둘을 잇는 점선(응답선) 위 어딘가에서 일어난 것입니다. (오른쪽) 추적자에서 영상까지의 단계(슬라이드 6의 그림을 단계로 풀어 씀).`);
    },
    // slide 17: hypothetical time course of Alzheimer's biomarkers along the clinical stage
    m16Cascade() {
      const L = (m, s = 0.75) => (x) => 1 / (1 + Math.exp(-(x - m) / s));
      const cs = [[2.4, 'ld', 'Aβ'], [3.9, 'rx', '타우 매개 신경 손상'], [5.2, 'vl', '뇌 구조'], [6.3, 'dm', '기억'], [7.4, 'ld ds', '임상 기능']];
      return FK.G({ w: 560, h: 260, x: [0, 10], y: [-0.02, 1.1], m: [14, 16, 34, 52], label: '알츠하이머 생체표지자의 가설적 시간 경과',
        xt: [], yt: [[0, '정상'], [1, '비정상']], vg: [4.6, 7.2], yl: '생체표지자 크기', xl: '임상 단계 →',
        c: cs.map(([m, c]) => ({ f: L(m), c })),
        t: [[2.3, -0.12, '인지 정상', {}], [5.9, -0.12, 'MCI', {}], [8.6, -0.12, '치매', {}]],
        extra: (X, Y) => FK.legend(X(0.25), Y(0.95), cs.map(([, c, lab]) => [c, lab])),
        cap: R`알츠하이머병의 생체표지자들이 비정상으로 바뀌는 순서를 나타낸 가설적 모델(슬라이드 17의 그림을 다시 그림). 가로축은 임상 단계(인지 정상 → MCI → 치매), 세로축은 생체표지자의 크기(정상 → 비정상)입니다. 아밀로이드-β(Aβ)가 가장 먼저, 이어 타우 매개 신경 손상과 기능 이상, 뇌 구조(MRI로 보는 위축), 기억, 임상 기능 순으로 나빠집니다. 증상이 나타나기 전에 PET으로 Aβ·타우를 보면 더 일찍 분류할 수 있는 이유입니다. 곡선의 모양과 간격은 설명용입니다.` });
    },
    // slide 25: the original U-Net with its feature-map sizes
    m16Unet() {
      const ch = [64, 128, 256, 512], encS = [568, 280, 136, 64], decS = [388, 196, 100, 52], w = 40, h = 28;
      const xe = (i) => 60 + 55 * i, xd = (i) => 460 - 55 * i, y = (i) => 30 + 52 * i;
      let s = T(xe(0) + w / 2, 18, '입력 572²×1', { s: 10 });
      for (let i = 0; i < 4; i++) {
        s += bx(xe(i), y(i), w, h, String(ch[i]), 'bm', 11) + T(xe(i) + w / 2, y(i) + h + 12, encS[i] + '²', { s: 10 });
        s += bx(xd(i), y(i), w, h, String(ch[i]), 'bm2', 11) + T(xd(i) + w / 2, y(i) + h + 12, decS[i] + '²', { s: 10 });
        s += FK.A(xe(i) + w + 4, y(i) + h / 2, xd(i) - 4, y(i) + h / 2, 'dm', 7);
        const nx = i < 3 ? xe(i + 1) + w / 2 : 270, ny = i < 3 ? y(i + 1) : y(4);
        s += FK.A(xe(i) + w / 2, y(i) + h + 16, nx - 6, ny - 2, 'rx', 7);
        const ox = i < 3 ? xd(i + 1) + w / 2 : 290, oy = i < 3 ? y(i + 1) : y(4);
        s += FK.A(ox + 6, oy - 2, xd(i) + w / 2, y(i) + h + 16, 'ld', 7);
      }
      s += bx(250, y(4), w, h, '1024', 'bm', 11) + T(270, y(4) + h + 12, '28²', { s: 10 });
      s += FK.A(xd(0) + w + 2, y(0) + h / 2, xd(0) + w + 30, y(0) + h / 2, 'ax', 7) + T(xd(0) + w + 32, y(0) + h / 2 - 10, '출력', { a: 'end', s: 10 });
      s += T(xd(0) + w / 2, 18, '388²×2', { s: 10 });
      s += T(280, y(0) + h / 2 - 5, '복사·자르기 568² → 392²', { s: 10 });
      s += FK.legend(22, 248, [['rx', '2×2 최대 풀링 (크기 ½)'], ['ld', '2×2 업 합성곱 (크기 ×2)'], ['dm', '복사·자르기 후 채널로 이어 붙임']]);
      s += T(400, 302, '칸 안의 수: 채널 수, 아래: 두 번의 3×3 합성곱 뒤 한 변', { s: 10 });
      return FK.fig(560, 312, '원래 U-Net의 구조와 특징 맵 크기', s,
        R`원래 U-Net(Ronneberger 외 2015, 슬라이드 25)을 크기와 함께 다시 그렸습니다. 왼쪽 인코더는 층마다 패딩 없는 $3\times3$ 합성곱 두 번(한 변 $-4$)과 $2\times2$ 최대 풀링(절반)으로 내려가고, 오른쪽 디코더는 $2\times2$ 업 합성곱(두 배)으로 올라오며, 같은 층의 인코더 특징 맵을 가운데만 잘라 채널로 이어 붙입니다. 마지막 $1\times1$ 합성곱이 화소마다 2개 클래스의 점수를 냅니다. 입력 $572^2$에서 출력 $388^2$이 나옵니다.`);
    },
    // slide 29: target A and prediction B as overlapping sets, with the worked example's counts
    m16Overlap() {
      let s = FK.C(190, 100, 72, 'fl') + FK.C(278, 100, 64, 'fl2') + FK.C(190, 100, 72, 'sv') + FK.C(278, 100, 64, 'sv');
      s += T(150, 104, 'FN = 20', { s: 12 }) + T(238, 104, 'TP = 80', { c: 'em' }) + T(312, 104, 'FP = 10', { s: 12 });
      s += T(150, 20, 'A: 정답 (100화소)', { c: 'lb', s: 11 }) + T(300, 20, 'B: 예측 (90화소)', { c: 'lb', s: 11 });
      s += T(370, 70, 'Dice = 2·80 / (100 + 90) = 0.842', { a: 'start', s: 11 }) + T(370, 96, 'IoU = 80 / (80 + 10 + 20) = 0.727', { a: 'start', s: 11 })
        + T(370, 122, '2·IoU / (1 + IoU) = 0.842', { a: 'start', s: 11 }) + T(370, 148, 'TN: 두 원 밖 (식에 없음)', { a: 'start', s: 11 });
      return FK.fig(560, 190, '정답과 예측 영역의 겹침', s,
        R`정답 영역 $A$와 예측 영역 $B$(슬라이드 29의 벤 다이어그램). 겹친 부분이 참양성 TP, $A$에만 있는 부분이 놓친 화소 FN, $B$에만 있는 부분이 잘못 칠한 화소 FP입니다. 수는 16.6절 예제 1의 값입니다. Dice와 IoU 모두 넓은 배경(TN)을 식에 넣지 않으므로, 작은 병변에서도 배경 화소 수에 휘둘리지 않습니다.`);
    },
    // slide 30: focal loss for several γ
    m16Focal() {
      const gs = [[0, 'vl', 'γ = 0 (교차 엔트로피)'], [0.5, 'dm', 'γ = 0.5'], [1, 'rx', 'γ = 1'], [2, 'ld', 'γ = 2'], [5, 'dm ds', 'γ = 5']];
      return FK.G({ w: 560, h: 250, x: [0, 1], y: [0, 4.6], m: [14, 18, 30, 34], label: '초점 손실 곡선',
        xt: [[0, '0'], [0.2, '0.2'], [0.4, '0.4'], [0.6, '0.6'], [0.8, '0.8'], [1, '1']], yt: [[1, '1'], [2, '2'], [3, '3'], [4, '4']], xl: 'p_t', yl: '손실',
        vg: [0.6], c: gs.map(([g, c]) => ({ f: (p) => -((1 - p) ** g) * Math.log(p), a: 0.02, b: 1, c })),
        extra: (X, Y) => FK.legend(X(0.66), Y(4.2), gs.map(([, c, t]) => [c, t])) + T(X(0.8), Y(0.6), '잘 맞힌 화소', { s: 11 }),
        cap: R`초점 손실 $-(1-p_t)^\gamma\log p_t$ (슬라이드 30, $\alpha_t=1$). $p_t$는 정답 클래스에 준 확률입니다. $\gamma=0$이면 보통의 교차 엔트로피이고, $\gamma$가 클수록 이미 잘 맞힌 화소($p_t>0.6$, 점선 오른쪽)의 손실이 0으로 눌려, 학습이 어려운 화소에 집중합니다.` });
    },
    // slide 31: Hausdorff distance on the worked example's two point sets
    m16Hausdorff() {
      const Xs = [[0, 0], [1, 0], [2, 0]], Ys = [[0, 1], [1, 1], [4, 1]];
      return FK.G({ w: 560, h: 220, x: [-0.6, 4.8], y: [-0.55, 1.55], m: [12, 12, 12, 12], label: '하우스도르프 거리의 예', axes: false, xt: [], yt: [],
        extra: (X, Y) => {
          let s = '';
          s += FK.L(X(0), Y(0), X(0), Y(1), 'dm') + FK.L(X(1), Y(0), X(1), Y(1), 'dm');
          s += FK.L(X(2), Y(0), X(1), Y(1), 'ld') + FK.L(X(4), Y(1), X(2), Y(0), 'rx');
          s += Xs.map(([x, y]) => FK.dot(X, Y, x, y)).join('') + Ys.map(([x, y]) => FK.dot(X, Y, x, y, true)).join('');
          s += T(X(-0.15), Y(0) + 4, 'X', { a: 'end', c: 'it' }) + T(X(-0.15), Y(1) + 4, 'Y', { a: 'end', c: 'it' });
          s += T(X(1.62), Y(0.5) + 4, '√2', { a: 'start', c: 'lb' }) + T(X(3.1), Y(0.5) + 16, '√5', { a: 'start', c: 'rl' });
          s += T(X(1.2), Y(1.4), 'sup_x d(x, Y) = √2 ≈ 1.41', { s: 11, c: 'lb' }) + T(X(3.6), Y(1.4), 'sup_y d(X, y) = √5 ≈ 2.24', { s: 11, c: 'rl' });
          s += T(X(2.6), Y(-0.42), 'd_{H}(X, Y) = max(1.41, 2.24) = 2.24', { s: 11, c: 'em' });
          return s;
        },
        cap: R`점 집합 $X=\{(0,0),(1,0),(2,0)\}$(채운 점)와 $Y=\{(0,1),(1,1),(4,1)\}$(빈 점). 가는 선은 각 점에서 상대 집합의 가장 가까운 점까지입니다. $X$ 쪽에서 가장 먼 거리는 $\sqrt2$(파랑), $Y$ 쪽에서는 동떨어진 점 $(4,1)$의 $\sqrt5$(주황)이고, 하우스도르프 거리는 둘 중 큰 $\sqrt5$입니다. 슬라이드 31은 같은 생각을 두 윤곽선으로 그렸습니다.` });
    },
    // slides 32–33: the deep learning pipeline as imagined and as it really is
    m16Pipeline() {
      const lab = ['질문 정의', '데이터 수집', '데이터 정리', '학습 설정', '실제 학습'];
      const chev = (x, yc, w, h, t) => {
        const d = Math.min(16, h / 2);
        return FK.P(`M${f1(x)},${f1(yc - h / 2)}L${f1(x + w - d)},${f1(yc - h / 2)}L${f1(x + w)},${f1(yc)}L${f1(x + w - d)},${f1(yc + h / 2)}L${f1(x)},${f1(yc + h / 2)}L${f1(x + d)},${f1(yc)}Z`, 'bm2')
          + T(x + w / 2 + d / 4, yc + 4, t, { c: 'em', s: h < 40 && w < 95 ? 10 : 11 });
      };
      let s = T(20, 24, '겉으로 보이는 딥러닝', { a: 'start', c: 'em' });
      lab.forEach((t, i) => { s += chev(20 + i * 104, 56, 100, 34, t); });
      s += T(20, 108, '실제 딥러닝 (일의 양)', { a: 'start', c: 'em' });
      const ws = [106, 114, 126, 82, 82], hs = [70, 76, 84, 34, 34];
      let x = 20;
      lab.forEach((t, i) => { s += chev(x, 160, ws[i], hs[i], t); x += ws[i] + 4; });
      return FK.fig(560, 210, '딥러닝 작업의 실제 비중', s,
        R`(위) 흔히 떠올리는 딥러닝: 다섯 단계가 비슷한 무게. (아래) 실제 딥러닝(슬라이드 33): 무엇을 물을지 정하고, 자료를 모으고, 정리하는 앞의 세 단계가 대부분이고 학습 설정과 학습 자체는 작은 부분입니다. 크기는 강의 그림의 인상을 옮긴 것이며 측정값이 아닙니다.`);
    },
    // slides 39–44: one 1-D signal through four observation operators A
    m16Degrade() {
      const r = MF.rng(16);
      const x = (t) => 0.25 + (t > 0.32 && t < 0.58 ? 0.45 : 0) + 0.45 * Math.exp(-((t - 0.8) ** 2) / 0.0015);
      const N = 120, ts = Array.from({ length: N + 1 }, (_, k) => k / N);
      const noisy = ts.map((t) => [t, x(t) + 0.07 * MF.normal(r)]);
      const blur = (t) => { let s = 0, w = 0; for (let k = -40; k <= 40; k++) { const u = t + k * 0.002, g = Math.exp(-((k * 0.002) ** 2) / (2 * 0.035 ** 2)); s += g * x(Math.min(1, Math.max(0, u))); w += g; } return s / w; };
      const lo = []; for (let k = 0; k < 10; k++) { const v = x((k + 0.5) / 10); lo.push([k / 10, v], [(k + 1) / 10, v]); }
      const keep = (t) => !((t > 0.18 && t < 0.3) || (t > 0.62 && t < 0.74));
      const mask = []; ts.forEach((t) => { mask.push(keep(t) ? [t, x(t)] : null); });
      const P = (title, ox, oy, c) => ({ w: 280, h: 150, ox, oy, x: [0, 1], y: [0, 1.05], title, m: [20, 8, 10, 8], xt: [], yt: [], axes: false,
        c: [{ f: x, c: 'dm ds', n: 400 }, ...c] });
      return FK.G2(560, 300, '네 가지 관측 연산자', [
        P('(a) 잡음: A = I', 0, 0, [{ pts: noisy, c: 'ld' }]),
        P('(b) 흐림: A = 블러', 280, 0, [{ f: blur, c: 'ld', n: 240 }]),
        P('(c) 저해상도: A = 평균 후 솎기', 0, 150, [{ pts: lo, c: 'ld' }]),
        P('(d) 결손: A = 마스크', 280, 150, [{ pts: mask, c: 'ld' }]),
      ], R`같은 원 신호 $x$(점선)를 네 가지 관측 모델 $y=Ax+\varepsilon$으로 본 결과(실선). (a) 잡음 제거는 $A=I$, (b) 흐림 제거는 $A$가 흐림 커널과의 합성곱, (c) 초해상도는 $A$가 구간 평균 뒤 솎아내기, (d) 인페인팅·MRI 가속은 $A$가 일부 표본만 남기는 마스크입니다(슬라이드 39–43). (c)와 (d)는 미지수보다 관측이 적어 $A^TA$의 역행렬이 없습니다.`);
    },
    // slide 47: Noise2Clean vs Noise2Noise as gradient pictures
    m16N2N() {
      let s = '';
      // left: Noise2Clean
      s += T(140, 20, 'Noise2Clean (N2C)', { c: 'em' });
      s += FK.C(130, 150, 7, 'jt') + T(130, 176, '깨끗한 표적 x', { s: 11 }) + FK.C(196, 70, 5, 'bm2') + T(204, 66, '잡음 입력', { a: 'start', s: 11 });
      s += FK.A(192, 76, 136, 144, 'ld', 9) + T(176, 120, '기울기', { a: 'start', s: 11, c: 'lb' });
      // right: Noise2Noise
      s += T(420, 20, 'Noise2Noise (N2N)', { c: 'em' });
      const cx = 410, cy = 150, ox = 476, oy = 70;
      const pts = [[-34, -10], [26, -22], [38, 18], [-18, 30], [8, -38], [-40, 20], [30, 40], [-8, 4]];
      pts.forEach(([dx, dy]) => { s += FK.L(ox, oy, cx + dx, cy + dy, 'ht') + FK.C(cx + dx, cy + dy, 3.2, 'sp'); });
      s += FK.C(cx, cy, 7, 'sv') + FK.C(ox, oy, 5, 'bm2') + FK.A(ox - 4, oy + 6, cx + 6, cy - 6, 'ld', 9);
      s += T(cx, cy + 66, '보이지 않는 깨끗한 표적 (잡음 표적들의 평균)', { s: 11 }) + T(ox + 8, oy - 6, '잡음 입력', { a: 'start', s: 11 });
      s += T(ox + 2, 128, '평균 기울기', { a: 'start', s: 11, c: 'lb' }) + T(cx - 52, cy - 46, '잡음 표적들', { a: 'end', s: 11 });
      s += FK.P(`M${cx - 46},${cy}a46,46 0 1,0 92,0a46,46 0 1,0 -92,0Z`, 'dm ds');
      // bottom: the two training set-ups as encoder–decoder bow-ties (slide 47)
      const bow = (x, yc, tgt) => FK.P(`M${x},${yc - 24}L${x + 70},${yc + 24}L${x + 70},${yc - 24}L${x},${yc + 24}Z`, 'gd')
        + T(x - 6, yc + 4, '잡음 영상', { a: 'end', s: 11 }) + T(x + 78, yc + 4, '출력', { a: 'start', s: 11 })
        + FK.A2(x + 108, yc, x + 136, yc, 'ld', 6) + T(x + 142, yc + 4, tgt, { a: 'start', s: 11, c: 'lb' });
      s += bow(60, 268, '깨끗한 영상') + bow(350, 268, '잡음 영상');
      return FK.fig(560, 306, 'Noise2Clean과 Noise2Noise의 기울기', s,
        R`(위 왼쪽) 깨끗한 표적이 있으면 잡음 입력에서 출발한 L2 손실의 기울기가 출력을 곧장 그쪽으로 끕니다. (위 오른쪽) 표적도 잡음이 낀 영상이면 표본마다 기울기 방향이 흩어지지만(가는 선), 잡음의 평균이 0이므로 **평균 기울기**는 보이지 않는 깨끗한 표적을 향합니다. (아래) 같은 인코더–디코더 망에 잡음 영상을 넣고, 출력을 N2C는 깨끗한 영상과, N2N은 또 다른 잡음 영상과 비교합니다(슬라이드 47). 자료가 충분하면 두 학습의 해가 같아지는 이유입니다.`);
    },
    // slides 54, 57–58: list-mode events binned into K = 4 frames; inputs and targets of N2N and N2F
    m16ListMode() {
      const x0 = 40, x1 = 520, tx = (m) => x0 + ((x1 - x0) * m) / 20;
      const hash = (k) => { const v = Math.sin(k * 91.17 + 3.3) * 43758.5453; return v - Math.floor(v); };
      let s = FK.L(x0, 70, x1, 70, 'ax');
      for (let k = 0; k < 120; k++) { const m = 20 * hash(k), hgt = 8 + 10 * hash(k + 500); s += FK.L(tx(m), 70, tx(m), 70 - hgt, m < 5 ? 'ld' : m < 10 ? 'rx' : 'dm'); }
      [0, 5, 10, 15, 20].forEach((m) => { s += FK.L(tx(m), 30, tx(m), 78, m % 20 ? 'dm ds' : 'ax') + T(tx(m), 92, m + '분', { s: 10 }); });
      s += T(x0, 24, '리스트 모드: 검출된 사건 하나하나의 시각·위치·에너지', { a: 'start', s: 11 });
      ['y_1', 'y_2', 'y_3', 'y_4'].forEach((t, i) => { s += bx(tx(5 * i) + 14, 106, tx(5) - tx(0) - 28, 26, t, i === 0 ? 'bm2' : 'bm', 12); });
      s += FK.P(`M${tx(0) + 6},146 L${tx(0) + 6},154 L${tx(20) - 6},154 L${tx(20) - 6},146`, 'gd') + T(tx(10), 172, 'ȳ = y_1 + y_2 + y_3 + y_4 : 전체 스캔 (20분)', { s: 11 });
      s += T(tx(2.5), 196, '입력 (짧은 스캔)', { s: 10, c: 'lb' }) + T(tx(7.5), 196, 'N2N 표적', { s: 10, c: 'rl' }) + T(tx(15), 196, 'N2F 표적: ȳ 전체', { s: 10 });
      s += T(280, 222, 'pred(ȳ | y_1) = α·y_1 + (1 − α)·f_{θ*}(y_1),   α ≈ 1/K = 1/4', { c: 'em', s: 11 });
      return FK.fig(560, 232, '리스트 모드 자료와 시간 구간 나누기', s,
        R`리스트 모드 자료는 사건마다 기록되므로(슬라이드 54), 20분 촬영을 $K=4$개의 5분 구간으로 나누어 $y_1,\dots,y_4$를 뒤늦게 만들 수 있습니다. $y_1$(파랑)이 짧은 스캔 입력, $y_2$(주황)가 Noise2Noise의 표적, 합 $\bar y$가 전체 스캔입니다. 전체 스캔에는 입력 $y_1$이 **그대로 들어 있으므로**, 전체 스캔을 흉내 내려면 출력과 입력을 $\alpha\approx1/K$로 섞습니다(슬라이드 57–58).`);
    },
    // slide 63 (A): PSNR vs test count, graph readings of every method against the Poisson limits
    m16Psnr() {
      const base = 26.2, ideal = base + 10 * Math.log10(19), ps = [5, 10, 15, 20, 25, 30, 35, 40, 45, 50];
      const z = (v) => ps.map((m, k) => [m, v[k]]);
      const rin = z([26.2, 29.4, 31.4, 33.0, 34.2, 35.3, 36.3, 37.2, 38.1, 38.9]);
      const ri = z([37.9, 38.6, 39.0, 39.4, 39.8, 40.1, 40.5, 40.9, 41.3, 41.7]);
      const rf = z([37.6, 38.4, 38.8, 39.25, 39.7, 40.1, 40.45, 40.9, 41.3, 41.7]);
      const rn = z([37.8, 38.2, 38.5, 38.6, 38.7, 38.75, 38.8, 38.85, 38.85, 38.9]);
      const rg = z([35.5, 36.1, 36.6, 36.9, 37.05, 37.2, 37.3, 38.0, 38.75, 39.5]);
      const rb = z([34.3, 35.75, 36.4, 36.8, 37.0, 37.25, 37.4, 37.5, 37.6, 38.15]);
      return FK.G({ w: 560, h: 300, x: [2, 52], y: [25, 43], m: [14, 18, 30, 40], ax0: 25, ay0: 2, label: 'PSNR과 시험 계수 비율',
        xt: [5, 10, 20, 30, 40, 50].map((v) => [v, String(v)]), yt: [26, 30, 34, 38, 42].map((v) => [v, String(v)]), xl: 'Test Count p (%)', yl: 'PSNR (dB)',
        c: [{ f: (m) => base + 10 * Math.log10((19 * m / 100) / (1 - m / 100)), a: 4, b: 51, c: 'vl' },
          { f: () => ideal, a: 4, b: 51, c: 'dm ds' },
          { f: (m) => ideal + 10 * Math.log10(1 / (1 - m / 100)), a: 4, b: 51, c: 'ld' }],
        extra: (X, Y) => {
          let s = rin.map(([m, v]) => FK.dot(X, Y, m, v)).join('') + ri.map(([m, v]) => FK.dot(X, Y, m, v, true)).join('');
          s += rn.map(([m, v]) => FK.L(X(m) - 3, Y(v) - 3, X(m) + 3, Y(v) + 3, 'vl') + FK.L(X(m) - 3, Y(v) + 3, X(m) + 3, Y(v) - 3, 'vl')).join('');
          s += rf.map(([m, v]) => FK.L(X(m) - 4, Y(v), X(m) + 4, Y(v), 'rx') + FK.L(X(m), Y(v) - 4, X(m), Y(v) + 4, 'rx')).join('');
          s += rg.map(([m, v]) => tri(X(m), Y(v))).join('') + rb.map(([m, v]) => FK.R(X(m) - 3, Y(v) - 3, 6, 6, 'sv')).join('');
          s += FK.legend(X(22), Y(31.6), [['vl', '이론: 입력 26.2 + 10log₁₀(19p/(1−p))'], ['dm ds', '이론: 이상적 N2N (깨끗한 영상)'], ['ld', '이론: 이상적 iN2N']]);
          s += T(X(22), Y(27.9), '● 입력  ○ iN2N  + N2F  × N2N', { a: 'start', s: 11 }) + T(X(22), Y(26.7), '△ 가우시안  □ VST-BM3D (그래프에서 읽은 값)', { a: 'start', s: 11 });
          return s;
        },
        cap: R`슬라이드 63(A)의 PSNR 그래프에서 읽은 값(기호)과 포아송 통계로 계산한 곡선(16.11절 예제 4). 범례의 N2N, iN2N, N2F는 슬라이드의 N2N POI, iN2N POI, N2F POI(포아송 손실로 학습)입니다. 입력의 곡선은 5%의 읽은 값 하나에만 맞추었는데도 나머지 아홉 점을 0.1 dB 안팎으로 지나갑니다. 깨끗한 영상을 내는 N2N은 전체 스캔 자체의 잡음 때문에 약 $39$ dB에서 멈추고, 입력을 $\alpha=p$만큼 섞는 iN2N은 $10\log_{10}\frac1{1-p}$만큼 더 올라갑니다. N2F는 iN2N과 거의 겹치고, 고전적 방법인 가우시안 필터와 VST-BM3D는 그보다 2–4 dB 아래에 있습니다. 실제 망은 이상적 한계보다 조금 아래에 있습니다.` });
    },
    // slide 63 (B): SSIM vs test count, graph readings
    m16Ssim() {
      const ps = [5, 10, 15, 20, 25, 30, 35, 40, 45, 50], z = (v) => ps.map((m, k) => [m, v[k]]);
      const S = [
        ['vl', '입력 (짧은 스캔)', z([0.65, 0.735, 0.79, 0.828, 0.856, 0.879, 0.897, 0.913, 0.926, 0.936]), 'dot'],
        ['ld', 'iN2N ≈ N2F', z([0.899, 0.910, 0.918, 0.925, 0.931, 0.936, 0.942, 0.947, 0.952, 0.957]), 'open'],
        ['dm ds', 'N2N', z([0.894, 0.898, 0.900, 0.902, 0.903, 0.903, 0.904, 0.905, 0.905, 0.905]), 'x'],
        ['rx', '가우시안 필터', z([0.859, 0.867, 0.877, 0.881, 0.885, 0.896, 0.910, 0.923, 0.934, 0.943]), 'tri'],
        ['dm', 'VST-BM3D', z([0.848, 0.862, 0.869, 0.873, 0.876, 0.879, 0.893, 0.906, 0.920, 0.930]), 'sq'],
      ];
      return FK.G({ w: 560, h: 270, x: [2, 52], y: [0.63, 0.97], m: [14, 18, 30, 44], ax0: 0.63, ay0: 2, label: 'SSIM과 시험 계수 비율',
        xt: [5, 10, 20, 30, 40, 50].map((v) => [v, String(v)]), yt: [0.65, 0.7, 0.75, 0.8, 0.85, 0.9, 0.95].map((v) => [v, v.toFixed(2)]), xl: 'Test Count p (%)', yl: 'SSIM',
        c: S.map(([c, , pts]) => ({ pts, c })),
        extra: (X, Y) => {
          let s = '';
          S.forEach(([, , pts, mk]) => pts.forEach(([m, v]) => {
            const x = X(m), y = Y(v);
            s += mk === 'dot' ? FK.dot(X, Y, m, v) : mk === 'open' ? FK.dot(X, Y, m, v, true) : mk === 'tri' ? tri(x, y)
              : mk === 'sq' ? FK.R(x - 3, y - 3, 6, 6, 'sv') : FK.L(x - 3, y - 3, x + 3, y + 3, 'vl') + FK.L(x - 3, y + 3, x + 3, y - 3, 'vl');
          }));
          return s + FK.legend(X(30), Y(0.775), S.map(([c, t]) => [c, t]));
        },
        cap: R`슬라이드 63(B)의 SSIM 그래프에서 읽은 값(전체 스캔 기준). 입력은 5%에서 $0.65$로 가장 낮고 계수가 늘수록 빠르게 오르며, N2N은 약 $0.90$에서 평평합니다(PSNR과 같은 이유로, 깨끗한 영상이 잡음 낀 기준과 닮을 수 있는 정도에 한계가 있습니다). 입력을 섞는 iN2N(과 거의 겹치는 N2F)이 모든 비율에서 가장 높고, 고전적 방법은 그 아래에 있습니다.` });
    },
    // slide 15: the residual building block, and plain vs residual stacks
    m16ResBlock() {
      let s = T(200, 20, 'x', { c: 'em', s: 13 }) + up(200, 26, 200, 42);
      s += bx(140, 42, 120, 26, '가중치 층', 'bm', 11) + up(200, 68, 200, 90) + T(208, 84, 'ReLU', { a: 'start', s: 10 });
      s += bx(140, 90, 120, 26, '가중치 층', 'bm', 11) + up(200, 116, 200, 137);
      s += FK.C(200, 146, 9, 'jt') + T(200, 150.5, '+', { c: 'em', s: 13 }) + up(200, 155, 200, 178) + T(200, 192, 'ReLU', { s: 10 });
      s += FK.P('M200,32 L310,32 L310,146 L214,146', 'ld') + FK.A(222, 146, 210, 146, 'ld', 8);
      s += T(318, 84, 'x', { a: 'start', c: 'em', s: 13 }) + T(318, 102, '항등 (identity)', { a: 'start', s: 11, c: 'lb' });
      s += T(130, 84, 'F(x)', { a: 'end', c: 'it' }) + T(186, 166, 'F(x) + x', { a: 'end', c: 'it' });
      // right: plain and residual stacks
      const col = (x, title, res) => {
        let t = T(x + 25, 20, title, { s: 10.5, c: 'em' });
        for (let k = 0; k < 8; k++) t += FK.R(x, 30 + k * 20, 50, 12, 'bm2') + (k < 7 ? FK.L(x + 25, 42 + k * 20, x + 25, 50 + k * 20, 'gd') : '');
        if (res) for (let k = 0; k < 8; k += 2) t += FK.P(`M${x + 50},${36 + k * 20} C${x + 68},${40 + k * 20} ${x + 68},${72 + k * 20} ${x + 52},${76 + k * 20}`, 'ld');
        return t;
      };
      s += col(430, '일반망', false) + col(488, '잔차망', true);
      return FK.fig(560, 200, '잔차 학습의 기본 블록', s,
        R`(왼쪽) ResNet의 기본 블록(슬라이드 15, “Residual learning: a building block”). 입력 $\mathbf x$가 가중치 층 두 개(사이에 ReLU)를 지나 $\mathcal F(\mathbf x)$가 되고, 지름길로 온 $\mathbf x$가 더해져 $\mathcal F(\mathbf x)+\mathbf x$가 된 뒤 ReLU를 거칩니다. (오른쪽) 슬라이드의 34층 일반망과 34층 잔차망을 줄여 그린 것: 잔차망에만 층 두 개마다 지름길(곡선)이 있습니다.`);
    },
    // slide 28: channel-wise probabilities of a segmentation output sum to 1 at every pixel
    m16PixelSoftmax() {
      const cell = 22, x0 = 60, y0 = 84, pr = [0.7, 0.2, 0.1];
      let s = '';
      for (let c = 2; c >= 0; c--) {
        const ox = x0 + c * 20, oy = y0 - c * 16;
        for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) s += FK.R(ox + j * cell, oy + i * cell, cell, cell, i === 1 && j === 2 ? 'bm2' : 'bm');
        s += T(ox - 6, oy - 2 + (c ? 0 : 16), `c = ${c + 1}`, { a: 'end', s: 10.5 });
      }
      s += FK.A2(x0 + 2 * cell + 11, y0 + cell + 11, x0 + 40 + 2 * cell + 11, y0 - 32 + cell + 11, 'ld', 6);
      s += T(x0 + 44, y0 + 4 * cell + 22, '채널 c: 클래스, 칸: 화소', { s: 10.5 });
      const tx = 300;
      s += T(tx, 40, '칠한 화소 n 하나의 채널 방향 값', { a: 'start', c: 'em', s: 11 });
      pr.forEach((v, k) => { s += T(tx, 66 + k * 22, `p_{θ}${'¹²³'[k]}(x_{n}) = ${v}`, { a: 'start', s: 11.5 }); });
      s += FK.L(tx, 126, tx + 150, 126, 'gd') + T(tx, 144, '합 = 1 (화소마다 소프트맥스)', { a: 'start', s: 11.5, c: 'lb' });
      s += T(tx, 172, '정답 y_{n} = (1, 0, 0) → 이 화소의 손실', { a: 'start', s: 11 }) + T(tx, 192, '−log 0.7 = 0.357', { a: 'start', s: 11.5, c: 'em' });
      return FK.fig(560, 210, '분할 출력의 채널 방향 확률', s,
        R`분할 망의 출력은 영상 크기의 채널 $C$개(그림은 $C=3$)이고, 화소마다 채널 방향으로 소프트맥스를 취해 확률의 합이 1이 됩니다(슬라이드 28의 “Channel-wise pixel sum = 1”). 칠한 화소의 세 채널 값 $(0.7,0.2,0.1)$과 정답 클래스 1로 그 화소의 교차 엔트로피 $-\log0.7=0.357$을 얻고, 이를 모든 화소에 대해 평균한 것이 화소별 교차 엔트로피입니다.`);
    },
    // slide 34: the nnU-Net blueprint
    m16NnUnet() {
      let s = '';
      const head = (x, w, t) => T(x + w / 2, 18, t, { c: 'em', s: 11 });
      const col = (x, w, items, cls, y0 = 28, h = 26, gap = 6) => items.map((t, k) => bx(x, y0 + k * (h + gap), w, h, t, cls, 10)).join('');
      s += head(8, 104, '자료 지문') + col(8, 104, ['크기의 중앙값', '복셀 간격 분포', '강도 분포', '영상 종류'], 'bm');
      s += head(132, 170, '규칙 기반 설정') + col(132, 170, ['목표 간격, 영상·주석 재표본화', '강도 정규화', '패치·배치 크기, 망 구조', '저해상도 설정, 3D 단계적 여부'], 'bm2');
      s += bx(150, 162, 134, 22, 'GPU 메모리 한도', 'bm', 10) + up(217, 162, 217, 152);
      s += head(322, 96, '교차 검증 학습') + col(322, 96, ['2D U-Net', '3D U-Net', '3D 단계적'], 'bm');
      s += head(438, 114, '경험적 설정') + col(438, 114, ['앙상블 선택', '후처리 설정'], 'bm2') + bx(438, 124, 114, 26, '시험 자료 → 예측', 'bm', 10);
      s += up(112, 80, 130, 80) + up(302, 80, 320, 80) + up(418, 60, 436, 60) + up(495, 86, 495, 122);
      s += FK.R(8, 200, 544, 52, 'sv') + T(16, 218, '고정 설정 (자료와 무관)', { a: 'start', c: 'em', s: 11 })
        + T(16, 240, '구조 틀(U-Net) · 옵티마이저 · 학습률 · 학습 절차 · 자료 증강 · 추론 절차 · 손실 함수', { a: 'start', s: 10.5 });
      s += up(370, 200, 370, 126);
      return FK.fig(560, 262, 'nnU-Net의 자기 설정 방식', s,
        R`nnU-Net(Isensee 외 2021, 슬라이드 34의 그림)을 다시 그렸습니다. 학습 자료에서 읽은 **자료 지문**과 GPU 메모리 한도로 **규칙 기반 설정**을 정하고, 자료와 무관한 **고정 설정**과 함께 2D, 3D, 3D 단계적 U-Net을 교차 검증으로 학습합니다. 마지막으로 **경험적 설정**(어느 조합을 앙상블할지, 어떤 후처리를 할지)을 교차 검증 성적으로 고른 뒤 시험 자료를 예측합니다.`);
    },
    // slide 60: the modified U-Net of the bone-scan study
    m16BoneNet() {
      const W = 36, H = 22, row = (r) => 34 + r * 50;
      const box = (x, r, t, cls) => bx(x, row(r), W, H, t, cls, 10.5);
      const ar = (x1, r) => up(x1 + W, row(r) + H / 2, x1 + W + 8, row(r) + H / 2);
      let s = '';
      // encoder
      s += box(20, 0, '64', 'bm') + ar(20, 0) + box(64, 0, '64', 'bm') + ar(64, 0) + box(108, 0, 'MP', 'sp');
      s += up(126, row(0) + H, 126, row(1)) + box(108, 1, '128', 'bm') + ar(108, 1) + box(152, 1, '128', 'bm') + ar(152, 1) + box(196, 1, 'MP', 'sp');
      s += up(214, row(1) + H, 214, row(2)) + box(196, 2, '128', 'bm') + ar(196, 2) + box(240, 2, '128', 'bm') + ar(240, 2) + box(284, 2, 'UP', 'sp');
      // decoder
      s += up(302, row(2), 302, row(1) + H) + box(284, 1, '64', 'bm2') + ar(284, 1) + box(328, 1, '64', 'bm') + ar(328, 1) + box(372, 1, 'UP', 'sp');
      s += up(390, row(1), 390, row(0) + H) + box(372, 0, '64', 'bm2') + ar(372, 0) + box(416, 0, '64', 'bm') + ar(416, 0) + box(460, 0, '1', 'jt');
      // skip connections (dashed)
      s += up(144, row(0) + H / 2, 370, row(0) + H / 2, 'dm ds') + T(258, row(0) + H / 2 - 6, '건너뛰는 연결', { s: 10.5 });
      s += up(232, row(1) + H / 2, 282, row(1) + H / 2, 'dm ds');
      s += T(330, 158, 'N: 3×3 합성곱 (출력 N채널)', { a: 'start', s: 10.5 }) + T(330, 174, '옅은 칸: 이어 붙인 뒤 3×3 합성곱', { a: 'start', s: 10.5 })
        + T(330, 190, 'MP: 최대 풀링, UP: 업샘플링(쌍선형)', { a: 'start', s: 10.5 }) + T(330, 206, '1: 1×1 합성곱 (1채널 출력)', { a: 'start', s: 10.5 });
      return FK.fig(560, 216, '뼈 스캔 잡음 제거에 쓴 U-Net', s,
        R`뼈 스캔 연구의 망(슬라이드 60): U-Net을 고쳐 64–128–128채널의 세 단으로 줄였습니다. 인코더는 $3\times3$ 합성곱 두 번 뒤 최대 풀링(MP)으로 내려가고, 디코더는 쌍선형 보간 업샘플링(UP) 뒤 같은 단의 인코더 특징을 이어 붙여(점선) $3\times3$ 합성곱을 하며, 마지막 $1\times1$ 합성곱이 1채널 영상(예측 계수)을 냅니다. 활성화는 ReLU이고 정규화 층은 없습니다.`);
    },
    // slide 65 (C, D): grade distributions of two evaluators, read from the bars
    m16Grades() {
      const G = {
        C: [[[0, 25, 25, 0], [0, 0, 0, 50], [0, 2, 8, 40], [0, 0, 0, 50], [0, 2, 27, 21]], [[13, 37, 0, 0], [0, 0, 1, 49], [0, 2, 47, 1], [0, 0, 46, 4], [0, 16, 34, 0]]],
        D: [[[0, 0, 3, 47], [1, 7, 32, 10], [0, 0, 9, 41], [0, 3, 13, 34], [0, 0, 2, 48]], [[0, 0, 0, 50], [8, 37, 5, 0], [0, 2, 32, 16], [0, 0, 40, 10], [0, 0, 4, 46]]],
      };
      const fillc = [['rxh', 0.85], ['rxh', 0.32], ['ldh', 0.32], ['ldh', 0.85]], names = ['QS', 'N2N', 'N2F', 'iN2N', 'FS'];
      const hb = 1.8, bw = 22, pitch = 38;
      const rect = (x, y, w, h, [c, o]) => `<rect class="${c}" x="${f1(x)}" y="${f1(y)}" width="${f1(w)}" height="${f1(h)}" style="fill-opacity:${o}"/>`;
      let s = '';
      [['C', '(C) 잡음 수준', 0], ['D', '(D) 흐림', 142]].forEach(([key, title, py]) => {
        const yb = py + 112;
        s += T(280, py + 14, title, { c: 'em', s: 11 });
        s += FK.L(40, yb, 540, yb, 'ax') + FK.L(40, yb, 40, yb - 50 * hb, 'ax');
        [0, 25, 50].forEach((v) => { s += T(35, yb - v * hb + 4, String(v), { a: 'end', s: 9 }); });
        G[key].forEach((ev, e) => {
          const gx = 62 + e * 250;
          ev.forEach((cnt, k) => {
            let y = yb;
            const x = gx + k * pitch;
            cnt.forEach((n, g) => { if (n) { s += rect(x, y - n * hb, bw, n * hb, fillc[g]); y -= n * hb; } });
            s += FK.R(x, yb - 50 * hb, bw, 50 * hb, 'sv') + T(x + bw / 2, yb + 12, names[k], { s: 9.5 });
          });
          s += T(gx + 2 * pitch + bw / 2, yb + 26, `평가자 ${e + 1}`, { s: 10 });
        });
      });
      ['1 나쁨', '2 보통', '3 좋음', '4 우수'].forEach((t, g) => { s += rect(110 + g * 90, 297, 14, 12, fillc[g]) + FK.R(110 + g * 90, 297, 14, 12, 'sv') + T(130 + g * 90, 307, t, { a: 'start', s: 10.5 }); });
      return FK.fig(560, 318, '의사의 판정 등급 분포', s,
        R`슬라이드 65의 (C) 잡음 수준과 (D) 흐림 판정을 막대에서 읽어 다시 그렸습니다(환자 50명, 근삿값). QS는 짧은(4분의 1 시간) 스캔, FS는 전체 스캔입니다. 잡음 수준에서는 N2N이 두 평가자 모두에게 거의 전부 ‘우수’를 받았지만, 흐림에서는 평가자 2가 N2N의 대부분을 ‘나쁨’·‘보통’으로 매겼습니다. iN2N은 두 항목 모두에서 고르게 ‘좋음’ 이상입니다(16.11절 예제 5).`);
    },
  });
})();
