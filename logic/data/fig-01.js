/* 논리 설계 01 — 본문 그림 (도구: core/figkit.js) */
(function () {
  const { fig, wire, nd, box, pl, T, L, A, R: rect, C: circ } = window.FK;
  window.SITE_FIGS = Object.assign(window.SITE_FIGS || {}, {
    g01Fabric() {
      let s = T(140, 18, 'ASIC: 표준 셀 행', { c: 'em' }) + T(420, 18, 'FPGA: 정해진 블록과 스위치', { c: 'em' });
      // ASIC: four rows of cells with free widths, wires anywhere
      const rows = [[18, 30, 24, 40, 18, 30, 26, 34], [26, 18, 44, 22, 30, 18, 38], [34, 22, 18, 30, 46, 24, 20], [20, 40, 26, 18, 32, 28, 30]];
      rows.forEach((ws, r) => {
        const y = 36 + r * 40;
        s += L(20, y, 260, y, 'dm') + L(20, y + 26, 260, y + 26, 'dm');
        let x = 22;
        ws.forEach((w) => { if (x + w <= 258) s += rect(x, y + 2, w - 2, 22, 'sp'); x += w; });
      });
      s += pl([[40, 50], [40, 70], [120, 70], [120, 92]], 'ld') + wire(70, 92, 70, 110, 200, 110, 200, 172) + wire(150, 50, 150, 30, 236, 30, 236, 132) + wire(98, 132, 98, 152, 172, 152);
      [[40, 50], [120, 92], [70, 92], [200, 172], [150, 50], [236, 132], [98, 132], [172, 152]].forEach(([x, y]) => { s += circ(x, y, 2.2, 'vlh'); });
      // FPGA: 4x4 logic blocks, switch boxes at channel crossings
      for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) {
        const x = 310 + i * 58, y = 34 + j * 44;
        s += rect(x, y, 34, 26, 'sp') + T(x + 17, y + 17, 'LUT', { s: 10 });
      }
      for (let i = 0; i < 5; i++) s += L(300 + i * 58, 28, 300 + i * 58, 206, 'dm');
      for (let j = 0; j < 5; j++) s += L(300, 28 + j * 44, 532, 28 + j * 44, 'dm');
      for (let i = 0; i < 5; i++) for (let j = 0; j < 5; j++) s += rect(300 + i * 58 - 4, 28 + j * 44 - 4, 8, 8, 'bm');
      s += pl([[344, 47], [358, 47], [358, 116], [474, 116], [474, 129], [484, 129]], 'ld');
      s += circ(344, 47, 2.2, 'vlh') + circ(484, 129, 2.2, 'vlh');
      return fig(560, 224, 'ASIC은 폭이 제각각인 셀을 행에 놓고 배선을 자유롭게 긋는다. FPGA는 같은 모양의 LUT 블록이 격자로 있고 배선은 정해진 채널과 스위치를 따른다',
        s, '왼쪽: ASIC은 높이가 같은 표준 셀을 행에 늘어놓되 폭과 위치, 배선 경로가 자유롭습니다. 오른쪽: FPGA는 같은 논리 블록(LUT)이 격자로 미리 만들어져 있고, 신호는 채널과 스위치 상자(작은 사각형)를 골라 지나갑니다. 굵은 색 선은 한 신호의 경로입니다.');
    },
    g01Route() {
      const g = 24, ox = 40, oy = 196, P = (x, y) => [ox + x * g, oy - y * g];
      let s = '';
      for (let i = 0; i <= 8; i++) s += L(ox + i * g, oy, ox + i * g, oy - 8 * g, 'dm') + L(ox, oy - i * g, ox + 8 * g, oy - i * g, 'dm');
      for (let i = 0; i <= 8; i += 2) s += T(ox + i * g, oy + 14, String(i), { s: 10 }) + T(ox - 8, oy - i * g + 4, String(i), { a: 'end', s: 10 });
      // bounding box of the pins
      const [bx1, by1] = P(1, 7), [bx2, by2] = P(6, 2);
      s += rect(bx1, by1, bx2 - bx1, by2 - by1, 'fl') + `<rect class="rx ds" x="${bx1}" y="${by1}" width="${bx2 - bx1}" height="${by2 - by1}" fill="none"/>`;
      // rectilinear route: trunk at x=4
      const w = (...pts) => pl(pts.map((p) => P(...p)), 'ld');
      s += w([4, 2], [4, 7]) + w([1, 2], [4, 2]) + w([4, 3], [6, 3]);
      [[1, 2], [4, 7], [6, 3]].forEach(([x, y]) => { const [px, py] = P(x, y); s += circ(px, py, 4.5, 'sp') + circ(px, py, 2, 'vlh'); });
      s += nd(...P(4, 2)) + nd(...P(4, 3));
      s += T(P(1, 2)[0] - 8, P(1, 2)[1] + 16, '(1,2)', { a: 'start', s: 11 }) + T(P(4, 7)[0] + 8, P(4, 7)[1] - 6, '(4,7)', { a: 'start', s: 11 }) + T(P(6, 3)[0] + 8, P(6, 3)[1] + 4, '(6,3)', { a: 'start', s: 11 });
      const tx = 290;
      s += T(tx, 50, '핀을 감싸는 가장 작은 직사각형 (점선)', { a: 'start' });
      s += T(tx, 72, '가로 6 − 1 = 5,  세로 7 − 2 = 5', { a: 'start' });
      s += T(tx, 94, 'HPWL = 5 + 5 = 10', { a: 'start', c: 'rl' });
      s += T(tx, 130, '굵은 배선: 세로 줄기 x = 4', { a: 'start' });
      s += T(tx, 152, '길이 5 + 3 + 2 = 10', { a: 'start', c: 'lb' });
      s += T(tx, 186, '핀이 3개 이하이면 HPWL 길이로 이을 수 있음', { a: 'start', s: 11 });
      return fig(560, 220, '세 핀 (1,2), (4,7), (6,3)을 감싸는 직사각형의 반둘레는 10이고, x=4에 세로 줄기를 둔 직각 배선의 길이도 10이다',
        s, '세 핀을 잇는 넷. 핀을 감싸는 직사각형의 반둘레(HPWL)가 10이고, 가운데 핀의 $x$ 좌표에 세로 줄기를 둔 배선이 정확히 그 길이를 이룹니다.');
    },
    g01Flow() {
      const steps = ['명세 (HDL)', '시스템 설계', '아키텍처 설계', 'RTL · 논리 설계', '물리 설계', '마스크 · 제조', '패키징'];
      const side = ['', 'HW/SW 분할', '상위 수준 합성', 'RTL 합성 · 논리 합성', '배치 · 배선', '', ''];
      const x = 190, w = 150, h = 24, y0 = 14, dy = 36;
      let s = '';
      steps.forEach((t, i) => {
        const y = y0 + i * dy;
        s += i === 3 ? rect(x, y, w, h, 'fl') + `<rect class="ld" x="${x}" y="${y}" width="${w}" height="${h}" fill="none"/>` + T(x + w / 2, y + 16, t, { c: 'em' }) : box(x, y, w, h, t);
        if (i < steps.length - 1) s += A(x + w / 2, y + h, x + w / 2, y + dy, 'vl', 7);
        if (side[i]) s += T(x - 12, y + 16, side[i], { a: 'end' }) + L(x - 8, y + h / 2, x, y + h / 2, 'dm');
      });
      // verification bracket (steps 1–4) and testing bracket (steps 5–6)
      const bx = 362, yv1 = y0 + dy + 4, yv2 = y0 + 4 * dy + h - 4, yt1 = y0 + 5 * dy + 4, yt2 = y0 + 6 * dy + h - 4;
      s += L(bx, yv1, bx, yv2, 'rx') + L(bx - 6, yv1, bx, yv1, 'rx') + L(bx - 6, yv2, bx, yv2, 'rx');
      s += T(bx + 10, (yv1 + yv2) / 2 - 4, '검증: 각 단계의 결과가', { a: 'start', c: 'rl' }) + T(bx + 10, (yv1 + yv2) / 2 + 12, '명세와 같은 동작인가', { a: 'start', c: 'rl' });
      s += L(bx, yt1, bx, yt2, 'ld') + L(bx - 6, yt1, bx, yt1, 'ld') + L(bx - 6, yt2, bx, yt2, 'ld');
      s += T(bx + 10, (yt1 + yt2) / 2 - 4, '테스트: 제조 결함이 없는가', { a: 'start', c: 'lb' }) + T(bx + 10, (yt1 + yt2) / 2 + 12, '(스캔, BIST)', { a: 'start', c: 'lb' });
      // abstraction arrow on the far left
      s += A(26, y0 + 8, 26, y0 + 6 * dy + h - 6, 'dm', 7) + T(34, y0 + 18, '추상적', { a: 'start', s: 11 }) + T(34, y0 + 6 * dy + h - 6, '구체적', { a: 'start', s: 11 });
      return fig(560, 270, '명세에서 시스템 설계, 아키텍처 설계, RTL과 논리 설계, 물리 설계, 마스크와 제조, 패키징으로 내려가는 하향식 설계 흐름과 각 단계의 합성 작업, 검증과 테스트의 범위',
        s, '하향식 설계 흐름. 왼쪽은 각 단계에서 하는 합성 작업, 오른쪽은 검증(설계가 명세대로인가)과 테스트(만든 칩에 결함이 없는가)가 맡는 범위입니다. 이 과목의 중심은 강조한 **RTL·논리 설계** 단계입니다.');
    },
  });
})();
