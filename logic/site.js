/* 분야 설정 — Équation 논리 설계 (서울대학교 전기정보공학부 논리 설계 강의 1–19와 Dally & Harting, Digital Design: A Systems Approach 발췌) · 전기·전자 묶음
   단원은 강의 순서를 따르고 여섯 파트로 묶었습니다: A 조합 논리의 간략화(1–7), B 구현 방식과 조합 블록(8–11), C 순차 회로와 타이밍(12–14),
   D HDL과 유한 상태 기계(15–18), E 산술 회로(19–22), F 검증과 동기화(23–24). */
(function () {
  window.SITE = {
    field: 'logic',
    key: 'equation-logic-v1',
    name: '논리 설계',
    title: 'Équation 논리 설계',
    parts: {
      A: { name: '조합 논리의 간략화', en: 'Simplifying Combinational Logic', desc: '설계 흐름과 기본 소자, 불 대수, 2단 논리(SOP·POS), 카르노 맵, 퀸-매클러스키, NAND·NOR 변환. 강의 1–7.' },
      B: { name: '구현 방식과 조합 블록', en: 'Implementation Styles & Building Blocks', desc: '표준 셀 기반 설계, FPGA의 LUT 기반 설계, PLA·ROM 같은 템플릿 기반 설계, 아비터·우선순위 인코더·비교기·시프터. 강의 8–10과 Dally 8.3–8.4.' },
      C: { name: '순차 회로와 타이밍', en: 'Sequential Circuits & Timing', desc: '래치와 플립플롭, 순차 회로의 구현 기술, 셋업·홀드 시간과 최대 클록 주파수, 클록 스큐. 강의 11–12, 보강 자료(FSM 설계 사례와 ROM·PLA·PAL 구현), Dally 15장.' },
      D: { name: 'HDL과 유한 상태 기계', en: 'HDL & Finite-State Machines', desc: 'Verilog로 쓰는 조합·순차 논리, FSM의 모델링과 상태 할당·합성, 카운터와 시프트 레지스터. 강의 13–15와 Dally 16장.' },
      E: { name: '산술 회로', en: 'Arithmetic Circuits', desc: '2의 보수와 고정소수점, 전가산기와 리플 캐리 덧셈기, 전파·생성(P&G)과 캐리 룩어헤드·프리픽스 덧셈기, 배열·부스·월리스 트리 곱셈기. 강의 16–19와 Dally 12장.' },
      F: { name: '검증과 동기화', en: 'Verification & Synchronization', desc: '테스트벤치와 검증, 고장 모델과 테스트, 메타안정성과 동기화 실패, 브루트포스 동기화기와 MTBF. Dally 20·28·29장.' },
    },
    secSource: (sec) => sec.src || '',
    about: '서울대학교 전기정보공학부 「논리 설계」 강의(1–19강)와 보강 자료, 그리고 Dally & Harting, <em>Digital Design: A Systems Approach</em>에서 수업이 쓴 장(8, 12, 15, 16, 20, 28, 29장)을 따라 정리한 노트입니다. 설명·예제·문제는 강의의 흐름을 따라 새로 썼고, 진리표·카르노 맵·타이밍 계산은 모두 다시 확인했습니다. Verilog 예시는 모두 합성 가능한 형태로 고쳐 썼습니다.',
    text: {
      refLabel: '강의',
      handChip: '강의 자료',
      secChip: '',
      secFilter: '절',
      howTitle: '표로 적고, 줄이고, 시간을 맞추기',
      howLede: '논리 설계는 세 걸음입니다. 원하는 동작을 진리표·상태도로 정확히 적고, 불 대수·카르노 맵·퀸-매클러스키로 회로를 줄이고, 플립플롭 사이의 지연이 클록 주기와 셋업·홀드 조건을 만족하는지 확인합니다. 덧셈기와 곱셈기는 이 세 걸음을 속도와 면적의 균형으로 다시 푸는 예입니다.',
      howLearn: '단원은 강의 순서를 따르고, 강의가 함께 쓴 Dally 교재의 장은 관련 단원 옆에 넣었습니다. 공식 상자마다 유도가 연결되어 있고, 유도 {proofs}개는 따로 검색할 수 있습니다.',
      howPractice: '객관식·단답형은 바로 채점되고, 서술형(간략화·회로 설계·Verilog)은 모범 풀이와 채점 기준을 보고 스스로 채점합니다. 단답형은 <code>6</code>, <code>2^16</code>, <code>1/(2.5e-9)</code>처럼 식으로 입력합니다. 시간은 문제에 적힌 단위(ns, ps)를 따릅니다.',
      catLede: '그림은 단원을 대표하는 모양입니다. 설계 단계의 층, 게이트의 지연, 불 함수의 큐브, 카르노 맵의 묶음, 셀과 LUT의 배열, 래치의 투명 구간, 타이밍 여유, 상태도, 덧셈기의 캐리 전파, 곱셈기의 부분곱, 메타안정성의 지수 꼬리를 그렸습니다.',
      examLede: '중간·기말 범위에 맞춘 시간 제한 시험입니다. 연습문제와 겹치지 않는 문항으로 간략화·타이밍·설계를 함께 점검합니다.',
      proofLede: '논리 설계의 정리와 공식 {proofs}개의 유도를 모았습니다. 이름이나 영어 용어로 검색할 수 있습니다. 예: De Morgan, consensus, Shannon expansion, prime implicant, setup time, hold time, carry lookahead, two’s complement, Booth, MTBF.',
      proofPlaceholder: '찾을 정리 (예: 드모르간, 합의 정리, 셋업 시간, 캐리 룩어헤드, MTBF)',
      inputHelp: '<p>분수 <code>3/2</code>, 거듭제곱 <code>2^10</code>, 자연상수 <code>e</code>, 로그 <code>ln(2)</code>, 과학 표기 <code>1e-9</code>를 쓸 수 있습니다.</p><p>예: <code>2^8-1</code>, <code>1000/2.5</code>, <code>e^(20)</code></p>',
    },
  };
})();
