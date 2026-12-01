/* 분야 설정 — Équation 기초회로이론 (기초회로 이론 및 실습, 2025-2) · 교재 Dorf & Svoboda, Introduction to Electric Circuits · 전기·전자 묶음
   단원은 교재 장 순서를 따르고 세 파트로 묶었습니다: A 저항 회로(1–4단원), B 연산 증폭기와 과도 응답(5–8단원), C 교류 회로(9–11단원). */
(function () {
  window.SITE = {
    field: 'circ',
    key: 'equation-circ-v1',
    name: '기초회로이론',
    title: 'Équation 기초회로이론',
    parts: {
      A: { name: '저항 회로', en: 'Resistive Circuits', desc: '전류·전압·전력의 기준 방향, 저항과 독립·종속 전원, 키르히호프 법칙과 분압·분류, 노드 전압법과 메시 전류법, 그리고 테브난·노턴 등가 회로. 교재 1–4장(5장 보충).' },
      B: { name: '연산 증폭기와 과도 응답', en: 'Op Amps & Transient Response', desc: '이상적 연산 증폭기와 증폭기 설계, 커패시터와 인덕터의 에너지, 스위치가 바뀐 뒤 RL·RC 회로의 완전 응답, RLC 회로의 과감쇠·임계감쇠·부족감쇠 응답. 교재 6–9장.' },
      C: { name: '교류 회로', en: 'AC Circuits', desc: '페이저와 임피던스로 푸는 정현파 정상상태, 실효값과 복소 전력·역률, 결합 인덕터와 이상 변압기, 회로 함수와 보드 선도. 교재 10·11·13장.' },
    },
    secSource: (sec) => sec.src || '',
    about: '「기초회로 이론 및 실습」(2025년 2학기)을 교재 Dorf & Svoboda, <em>Introduction to Electric Circuits</em>의 강의 슬라이드(1–4, 6–11, 13장)를 따라 정리한 노트입니다. 강의에 없는 5장(회로 정리)은 뒤 단원이 계속 쓰는 테브난·노턴 등가 회로만 4단원 끝에 보충했습니다. 설명·예제·문제는 슬라이드의 흐름을 따라 새로 썼고, 수치는 모두 다시 계산했습니다.',
    text: {
      refLabel: '교재',
      handChip: '강의 자료',
      secChip: 'Dorf ',
      secFilter: '교재 절',
      howTitle: '세우고, 줄이고, 풀기',
      howLede: '회로 문제는 세 걸음입니다. 기준 방향을 정해 키르히호프 법칙과 소자 식으로 방정식을 세우고, 직병렬·등가 회로로 회로를 줄이고, 연립방정식이나 미분방정식, 페이저 방정식을 풉니다. 저항 회로에서 익힌 노드·메시 방정식이 과도 응답과 교류 회로에서 그대로 다시 쓰입니다.',
      howLearn: '단원은 교재 장 순서를 따릅니다. 공식 상자마다 유도가 연결되어 있고, 유도 {proofs}개는 따로 검색할 수 있습니다. 회로도는 슬라이드의 예제를 다시 그린 것입니다.',
      howPractice: '객관식·단답형은 바로 채점되고, 서술형은 모범 풀이와 채점 기준을 보고 스스로 채점합니다. 단답형은 <code>2.5</code>, <code>-4/3</code>, <code>10*e^(-2)</code>처럼 식으로 입력합니다. 답의 단위는 문제에 적힌 단위(V, mA, kΩ, μF …)를 따릅니다.',
      catLede: '그림은 단원을 대표하는 곡선입니다. 전력의 부호, 소자의 전류-전압 특성, 분압, 노드 방정식, 증폭기의 포화, 충전 곡선, 지수 응답, 감쇠 진동, 페이저의 회전, 순시 전력, 보드 선도를 그렸습니다.',
      examLede: '파트별 범위에 맞춘 시간 제한 시험입니다. 연습문제와 겹치지 않는 문항으로 계산과 개념을 함께 점검합니다.',
      proofLede: '회로의 법칙과 공식 {proofs}개의 유도를 모았습니다. 이름이나 영어 용어로 검색할 수 있습니다. 예: KVL, voltage divider, Thevenin, mesh, op amp, time constant, damping, phasor, impedance, power factor, transformer, Bode.',
      proofPlaceholder: '찾을 공식 (예: 분압, 테브난, 시정수, 임피던스, 역률)',
      inputHelp: '<p>분수 <code>3/2</code>, 원주율 <code>pi</code>, 자연상수 <code>e</code>, 제곱근 <code>sqrt(2)</code>, 지수 <code>e^(-2)</code>, 과학 표기 <code>2.5e-3</code>를 쓸 수 있습니다. 각은 문제에 따라 도 또는 라디안입니다.</p><p>예: <code>12/7</code>, <code>5*sqrt(2)</code>, <code>-53.13</code></p>',
    },
  };
})();
