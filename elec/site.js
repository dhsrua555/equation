/* 분야 설정 — Équation 기초전자회로 (기초전자회로 이론 및 실습, 2026-1) · 교재 Razavi, Fundamentals of Microelectronics · 전기·전자 묶음
   단원은 교재 장 순서를 따르고 세 파트로 묶었습니다: A 반도체와 다이오드(1–4단원), B 바이폴라 트랜지스터(5–7단원), C MOS·연산 증폭기·디지털 CMOS(8–11단원). */
(function () {
  window.SITE = {
    field: 'elec',
    key: 'equation-elec-v1',
    name: '기초전자회로',
    title: 'Équation 기초전자회로',
    parts: {
      A: { name: '반도체와 다이오드', en: 'Semiconductors & Diodes', desc: '전자공학과 마이크로전자공학, 진성·외인성 반도체와 드리프트·확산, PN 접합과 다이오드 방정식, 항복, 이상·지수·정전압 다이오드 모델, 대신호와 소신호, 정류기·리미터·전압 체배기. 교재 1–3장.' },
      B: { name: '바이폴라 트랜지스터', en: 'Bipolar Transistors', desc: '활성 모드의 BJT, 대신호·소신호 모델과 초기 효과, 포화 모드와 PNP, 동작점 해석과 바이어스 설계, 공통 이미터·공통 베이스·이미터 폴로어 증폭기. 교재 4–5장.' },
      C: { name: 'MOS·연산 증폭기·디지털 CMOS', en: 'MOSFETs, Op Amps & Digital CMOS', desc: 'MOSFET의 구조와 동작, 제곱 법칙과 소신호 모델, 공통 소스·공통 게이트·소스 폴로어, 블랙박스 연산 증폭기와 비선형 회로, 연산 증폭기의 비이상성, CMOS 인버터와 NAND·NOR 게이트. 교재 6–8, 16장.' },
    },
    secSource: (sec) => sec.src || '',
    about: '「기초전자회로 이론 및 실습」(2026년 1학기)을 교재 Razavi, <em>Fundamentals of Microelectronics</em>의 강의 슬라이드(1–8, 16장)를 따라 정리한 노트입니다. 설명·예제·문제는 슬라이드의 흐름을 따라 새로 썼고, 바이어스점과 이득은 모두 다시 계산했습니다. 시험 대비 문제 탭에는 수업에서 받은 중간·기말고사 대비 문제(교재 연습문제)의 풀이가 있습니다.',
    text: {
      refLabel: '교재',
      handChip: '강의 자료',
      secChip: 'Razavi ',
      secFilter: '교재 절',
      quizNav: '시험 대비 문제',
      quizMore: '시험 대비형 연습문제',
      quizLede: '수업에서 받은 **중간고사 대비 문제**와 **기말고사 대비 문제**(교재 연습문제)를 풀이와 함께 정리했습니다. 문제마다 **핵심 포인트**를 먼저 읽고 직접 풀어 본 뒤 풀이를 펼쳐 비교하세요. 받은 자료에는 풀이가 없어 모두 새로 풀었고, 바이어스점과 이득은 컴퓨터로 검산했습니다.',
      howTitle: '바이어스하고, 선형화하고, 읽어 내기',
      howLede: '전자회로 문제는 세 걸음입니다. 먼저 직류 바이어스점을 구하고(대신호 해석), 그 점에서 소자를 소신호 모델로 바꾸고(선형화), 그 선형 회로에서 이득과 입출력 임피던스를 읽어 냅니다. 다이오드에서 익힌 이 순서가 BJT와 MOSFET 증폭기에서 그대로 되풀이됩니다.',
      howLearn: '단원은 교재 장 순서를 따릅니다. 공식 상자마다 유도가 연결되어 있고, 유도 {proofs}개는 따로 검색할 수 있습니다. 회로도는 슬라이드의 예제를 다시 그린 것입니다.',
      howPractice: '객관식·단답형은 바로 채점되고, 서술형은 모범 풀이와 채점 기준을 보고 스스로 채점합니다. 단답형은 <code>0.7</code>, <code>-20</code>, <code>26/1.5</code>처럼 식으로 입력합니다. 답의 단위는 문제에 적힌 단위(V, mA, kΩ, mS …)를 따르고, 따로 말이 없으면 열전압은 V<sub>T</sub> = 26 mV입니다.',
      catLede: '그림은 단원을 대표하는 곡선입니다. 아날로그와 디지털 신호, 다이오드의 지수 특성, 정류 파형, BJT와 MOSFET의 출력 특성, 부하선, 증폭기의 전달 특성, CMOS 인버터의 전압 전달 곡선을 그렸습니다.',
      examLede: '중간고사와 기말고사 범위에 맞춘 시간 제한 시험입니다. 연습문제·시험 대비 문제와 겹치지 않는 문항으로 바이어스와 소신호 해석을 함께 점검합니다.',
      proofLede: '소자 방정식과 증폭기 공식 {proofs}개의 유도를 모았습니다. 이름이나 영어 용어로 검색할 수 있습니다. 예: diffusion, Einstein, junction, diode equation, small-signal, transconductance, Early effect, degeneration, square law, body effect, inverter.',
      proofPlaceholder: '찾을 공식 (예: 다이오드 방정식, gm, 이미터 축퇴, 제곱 법칙, 인버터)',
      inputHelp: '<p>분수 <code>3/2</code>, 자연상수 <code>e</code>, 로그 <code>ln(10)</code>, 제곱근 <code>sqrt(2)</code>, 과학 표기 <code>1e-15</code>를 쓸 수 있습니다.</p><p>예: <code>0.026*ln(1e3)</code>, <code>-100*2/3</code>, <code>1/(0.04)</code></p>',
    },
  };
})();
