/* Équation 네트워크: 분야 목록. 허브(index.html)와 모든 분야 페이지가 읽습니다.
   분야 사이의 제목·링크 색인(NET.index, NET.links)은 tools/netindex.sh가 core/net-index.js로 만듭니다.
   분야는 모두 같은 Équation의 한 부분이라 따로 이름(브랜드)을 두지 않습니다. 저장 키(key)는 예전 값을 그대로 둡니다. 바꾸면 풀이 기록이 사라집니다. */
(function () {
  const NET = window.NET = window.NET || {};
  NET.mark = 'ÉQUATION';
  NET.name = 'Équation';
  NET.groups = [
    { id: 'base', name: '기초', en: 'Foundations', fr: 'Fondements', desc: '모든 분야가 말없이 가져다 쓰는 미적분과 해석학의 도구.' },
    { id: 'eng', name: '공학', en: 'Engineering', fr: 'Ingénierie', desc: '미분방정식, 선형대수, 벡터 미적분, 푸리에 해석, 복소해석.' },
    { id: 'mech', name: '역학', en: 'Mechanics', fr: 'Mécanique', desc: '힘과 운동, 변형과 흐름을 방정식으로: 고체·동역학·유체, 그리고 로봇.' },
    { id: 'ee', name: '전기·전자', en: 'Electrical & Electronic', fr: 'Électronique', desc: '회로의 법칙에서 반도체 소자와 증폭기, 0과 1의 논리 회로까지.' },
    { id: 'ai', name: '인공지능', en: 'Artificial Intelligence', fr: 'Intelligence artificielle', desc: '확률과 최적화로 읽는 머신러닝과 신경망.' },
  ];
  NET.fields = [
    {
      id: 'base', group: 'base', short: '기초 수학', tiny: '기초', name: '기초 수학', en: 'Foundations of Calculus & Analysis',
      path: 'base/', key: 'equation-base-v1', plot: 'taylor', live: true,
      desc: '테일러 정리, 평균값 정리, 급수의 수렴, 다변수 연쇄법칙, 립시츠 조건처럼 다른 분야가 전제로 깔고 쓰는 개념을 한곳에 모았습니다.',
    },
    {
      id: 'em', group: 'eng', short: '공학수학', tiny: '공학수학', name: '공학수학', en: 'Engineering Mathematics',
      path: 'em/', key: 'equation-em-v1', plot: 'slope', live: true,
      desc: 'Kreyszig 10판 1–18장과 공학수학2 강의 PPT(선형대수학): 상미분방정식, 선형대수·벡터 미적분, 푸리에 해석·편미분방정식, 복소해석과 등각사상, 과제 풀이.',
    },
    {
      id: 'solid', group: 'mech', short: '고체역학', tiny: '고체', name: '고체역학', en: 'Mechanics of Materials',
      path: 'solid/', key: 'equation-solid-v1', plot: 'ssCurve', live: true,
      desc: 'Beer & Johnston 재료역학 1–10장: 응력과 변형률, 축하중과 열응력, 비틀림, 굽힘과 전단, 보의 처짐, 모어 원, 압력 용기, 파손 이론, 좌굴.',
    },
    {
      id: 'dyn', group: 'mech', short: '동역학', tiny: '동역학', name: '동역학', en: 'Dynamics',
      path: 'dyn/', key: 'equation-dyn-v1', plot: 'dyCycloid', live: true,
      desc: 'Beer & Johnston 벡터 역학 11–18장과 라그랑주 역학: 질점의 운동, 에너지와 운동량, 충돌, 변분법, 강체의 평면 운동, 코리올리 가속도, 관성 텐서.',
    },
    {
      id: 'fluid', group: 'mech', short: '유체역학', tiny: '유체', name: '유체역학', en: 'Fluid Mechanics',
      path: 'fluid/', key: 'equation-fluid-v1', plot: 'flCylinder', live: true,
      desc: 'White 유체역학 1–8장: 정수압과 부력, 레이놀즈 수송 정리, 베르누이, 나비에-스토크스, 차원 해석, 관 유동, 경계층, 항력, 퍼텐셜 유동.',
    },
    {
      id: 'robot', group: 'mech', short: '로봇공학', tiny: '로봇', name: '로봇공학입문', en: 'Introduction to Robotics',
      path: 'robot/', key: 'equation-robot-v1', plot: 'rbWorkspace', live: true,
      desc: 'Lynch & Park, Modern Robotics를 시험 범위로 묶음: 자유도·파지·회전·오일러 각·D-H(중간 1), 지수곱·야코비안·역기구학(중간 2), 동역학·운동 계획·제어·강화 학습(기말). 과제·기출 풀이.',
    },
    {
      id: 'circ', group: 'ee', short: '회로이론', tiny: '회로', name: '기초회로이론', en: 'Introduction to Electric Circuits',
      path: 'circ/', key: 'equation-circ-v1', plot: 'ci07', live: true,
      desc: 'Dorf & Svoboda 1–4·6–11·13장: 키르히호프 법칙, 노드 전압법과 메시 전류법, 테브난·노턴, 연산 증폭기, 커패시터와 인덕터, RL·RC·RLC 회로의 완전 응답, 페이저와 임피던스, 교류 전력과 변압기, 보드 선도.',
    },
    {
      id: 'elec', group: 'ee', short: '전자회로', tiny: '전자', name: '기초전자회로', en: 'Fundamentals of Microelectronics',
      path: 'elec/', key: 'equation-elec-v1', plot: 'el05', live: true,
      desc: 'Razavi 1–8·16장: 반도체와 PN 접합, 다이오드 모델과 정류기, BJT의 물리와 CE·CB·이미터 폴로어, MOSFET과 CS·CG·소스 폴로어, 블랙박스 연산 증폭기, CMOS 인버터와 NAND·NOR. 중간·기말 대비 문제 풀이.',
    },
    {
      id: 'logic', group: 'ee', short: '논리 설계', tiny: '논리', name: '논리 설계', en: 'Logic Design',
      path: 'logic/', key: 'equation-logic-v1', plot: 'lg05', live: true,
      desc: '불 대수와 2단 논리, 카르노 맵과 퀸-매클러스키, 셀·LUT·템플릿 기반 설계, 래치와 플립플롭, 타이밍 제약, Verilog와 FSM, 카운터, 수 체계와 덧셈기·곱셈기, 검증, 메타안정성과 동기화(Dally).',
    },
    {
      id: 'ml', group: 'ai', short: '기계 학습', tiny: '기계학습', name: '데이터 마이닝과 기계 학습', en: 'Machine Learning: Theory & Algorithms',
      path: 'ml/', key: 'equation-ml-v1', plot: 'vcgrowth', live: true,
      desc: 'Shalev-Shwartz & Ben-David 교재 2–23장: PAC 학습과 VC 차원, SRM, 부스팅, 볼록 학습과 SGD, 규제와 안정성, SVM과 커널, 결정 트리, 온라인 학습, 군집화, 차원 축소.',
    },
    {
      id: 'dnn', group: 'ai', short: '심층 신경망', tiny: '신경망', name: '심층 신경망의 수학적 기초', en: 'Mathematics of Deep Neural Networks',
      path: 'dnn/', key: 'reseau-dnn-v1', plot: 'descent', live: true,
      desc: '1–14주차: 회귀·확률·정보이론(JS 발산), MAP과 편향-분산, 로지스틱·소프트맥스·SVM과 쌍대성, 역전파·초기화·배치 정규화, 하강 보조정리와 SGD 수렴, 모멘텀·Adam, CNN과 PyTorch 실습, 보편 근사 정리·바론 정리·라데마허 복잡도, RNN·시간 역전파·LSTM, 어텐션·트랜스포머, 선형 어텐션·ViT, 생성 모델·VAE, 확률 미분방정식·점수 기반 확산 모델.',
    },
    {
      id: 'med', group: 'ai', short: '의료 인공지능', tiny: '의료 AI', name: '의료 인공지능 및 소프트웨어 시스템', en: 'Medical AI & Software Systems',
      path: 'med/', key: 'diagnostic-medai-v1', plot: 'roc', live: true,
      desc: 'Bishop 딥러닝 교재 1·2·6–10·12·17–20장: 확률과 베이즈 정리, 정보이론, 다층 신경망과 오차함수, 경사하강법, 정규화, 역전파, 규제, 합성곱 신경망·검출·분할, 트랜스포머, 의료 영상 CNN 특강, GAN·정규화 흐름·VAE·확산 모델.',
    },
  ];
})();
