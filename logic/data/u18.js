/* 논리 설계 18 — 카운터와 시프트 레지스터: 데이터패스 순차 논리, 단순 카운터, 업/다운/로드 카운터, 타이머, ±3 카운터,
   시프트 레지스터, 좌/우/로드 시프트 레지스터와 범용 시프터/카운터, 가변 시프트 (Dally & Harting 데이터패스 순차 논리 발췌) */
window.EM = window.EM || { chapters: [], exams: [], proofs: [] };
EM.proofs = EM.proofs || [];
(function () {
  const R = String.raw;
  EM.chapters.push({
    n: 18, part: 'D', title: '카운터와 시프트 레지스터', en: 'Counters & Shift Registers', ref: 'Dally 16장', plot: 'lg18',
    fig: R`2비트부터 6비트까지 카운터의 값을 $2^n$으로 나눈 계단. 클록마다 한 칸씩 오르다 0으로 떨어지며, 강조한 것은 3비트 카운터입니다`,
    tagline: R`상태가 32개인 FSM을 상태표로 쓰면 32줄이지만, 식으로 쓰면 next = rst ? 0 : count + 1 한 줄입니다. 다음 상태를 표 대신 식으로 주는 순차 회로가 데이터패스입니다.`,
    summary: R`Dally & Harting의 데이터패스 순차 논리 발췌를 따라, 다음 상태를 표가 아니라 **식**으로 주는 순차 회로를 다룹니다. 상태 레지스터 하나와 조합 논리 두 덩어리라는 FSM의 틀은 그대로이고, 다음 상태 논리가 증가기·감소기·시프트와 MUX로 바뀔 뿐입니다. 단순 카운터, 업/다운/로드 카운터, 로드한 값부터 0까지 세는 타이머, ±3 카운터를 거쳐, 직렬 입력 시프트 레지스터, 좌/우/로드 시프트 레지스터, 둘을 합친 범용 시프터/카운터와 가변 시프트까지 Verilog와 회로도로 함께 씁니다.`,
    goals: [
      R`다음 상태를 식으로 쓸 수 있는 FSM을 알아보고, 상태 레지스터·MUX·연산기로 그릴 수 있다`,
      R`리셋·업·다운·로드의 우선순위를 가진 카운터를 casex로 쓰고 클록마다의 값을 따라갈 수 있다`,
      R`2의 보수로 ±1, ±3 같은 상수를 비트 연결로 만들 수 있다`,
      R`타이머의 done이 로드 후 몇 클록 뒤에 켜지는지 계산하고, 원하는 지연에 맞는 로드 값과 비트 수를 정할 수 있다`,
      R`좌·우 시프트를 비트 연결로 쓰고, 직렬 입력이 병렬 출력으로 모이는 과정과 가변 시프트를 따라갈 수 있다`,
    ],
    sections: [
      { k: '18.1', src: 'Dally 16 · 카운터 발췌 슬라이드 3–9, 11', title: '데이터패스 순차 논리: 표 대신 식', body: R`
모든 FSM은 **상태 레지스터** 하나와 조합 논리 두 덩어리, 곧 다음 상태 논리와 출력 논리로 이루어집니다[[ch17|FSM 모델링: 상태 레지스터, 다음 상태 논리, 출력 논리.]]. 17단원의 FSM은 다음 상태 논리를 **상태표**로 주었습니다. 그런데 상태가 0부터 31까지 차례로 하나씩 늘어나는 5비트 카운터를 표로 쓰면 이렇습니다.

| 상태 | 다음 상태 (rst = 0) | 다음 상태 (rst = 1) |
|---|---|---|
| 0 | 1 | 0 |
| 1 | 2 | 0 |
| ⋮ | ⋮ | ⋮ |
| 30 | 31 | 0 |
| 31 | 0 | 0 |

32줄이 모두 같은 규칙입니다. 이것을 **기호 표**(symbolic table)로 한 줄에 쓰면 “상태 $a$의 다음 상태는 rst = 0이면 $a+1$, rst = 1이면 0”이고, 식으로는
$$next = rst\ ?\ 0 : state+1$$
입니다.

:::def 데이터패스 순차 회로
다음 상태 함수가 표가 아니라 현재 상태와 입력에 대한 **식**(덧셈·뺄셈·시프트·선택)으로 주어지는 순차 회로. 상태 레지스터와 그 앞의 연산기·MUX로 그리며, 카운터와 시프트 레지스터가 대표적인 관용구(idiom)이다.
:::

Dally의 코드는 상태 레지스터를 별도의 매개변수 D 플립플롭 모듈로 두고, 다음 상태만 식이나 always @(*) 블록으로 계산합니다. 17단원의 FSM 코딩 형식과 같은 분리입니다.

:::code 매개변수 D 플립플롭 (이 단원의 모든 예가 씀)
module DFF(clk, in, out);
  parameter n = 1;               // 폭
  input  clk;
  input  [n-1:0] in;
  output [n-1:0] out;
  reg    [n-1:0] out;
  always @(posedge clk)
    out <= in;
endmodule
:::

:::code 같은 카운터의 세 가지 기술 (Dally 슬라이드 5, 7, 9)
// 1) 표 그대로: 32개 항목을 casex로 나열
always @(*)
  casex ({rst, out})
    6'b1xxxxx: next = 0;
    6'd0:  next = 1;
    6'd1:  next = 2;
    // … 6'd2부터 6'd30까지 같은 모양
    6'd31: next = 0;
    default: next = 0;
  endcase

// 2) 기호 표: rst만 나누고 나머지는 식
always @(*)
  case (rst)
    1'b1: next = 0;
    1'b0: next = out + 1;
  endcase

// 3) 식 한 줄
wire [4:0] next = rst ? 0 : out + 1;
:::

:::ex 예제 1 (표의 크기)
$n$비트 카운터의 상태표는 몇 줄이고, 리셋 입력까지 넣은 진리표로는 몇 행인가? $n=16$이면?
---
상태가 $2^n$개이므로 상태표는 $2^n$줄이고, 입력 rst까지 넣은 진리표는 $2^{n+1}$행입니다. $n=16$이면 65536줄, 131072행입니다. 식 next = rst ? 0 : out + 1 은 $n$과 상관없이 한 줄이고, 회로도 $n$비트 증가기 하나와 MUX 하나입니다. 데이터패스로 생각하는 이유가 여기 있습니다.
:::
` },
      { k: '18.2', src: 'Dally 16 · 카운터 발췌 슬라이드 4–10', title: '단순 카운터', body: R`
식 next = rst ? 0 : count + 1 을 그대로 회로로 그리면, 상태 레지스터의 출력을 $+1$ 증가기에 넣고, 증가기 출력과 상수 0 가운데 하나를 rst가 고르는 2대1 MUX를 지나 다시 레지스터로 돌아오는 고리가 됩니다.

:::code 매개변수 카운터 (Dally 슬라이드 7)
module Counter(clk, rst, count);
  parameter n = 5;
  input  rst, clk;
  output [n-1:0] count;
  wire   [n-1:0] next = rst ? 0 : count + 1;
  DFF #(n) cnt(clk, next, count);   // 슬라이드의 인스턴스 이름 count는 포트 이름과 겹쳐 cnt로 바꿈
endmodule
:::

:::fig g18Counter
:::

:::key n비트 카운터
$$count^+=rst\ ?\ 0 : (count+1)\bmod 2^n$$
리셋 뒤 $k$번째 클록 에지 뒤의 값은 $k\bmod2^n$이고, 주기는 $2^n$클록이다. 비트 $i$($i=0$이 최하위)는 $2^i$클록마다 뒤집혀, 주기 $2^{i+1}$클록인 구형파가 된다. 곧 최상위 비트의 주파수는 $f_{clk}/2^n$이다.
:::

$+1$ 결과는 $n$비트로 잘리므로 $2^n-1$ 다음은 0입니다. 넘침을 알리는 신호가 따로 없다는 점에 주의합니다. 비트 0은 매 클록 뒤집히고(주기 2클록), 비트 1은 2클록마다(주기 4클록) 뒤집히는 식이라 카운터의 각 비트는 클록을 2, 4, 8, …로 나눈 **분주기**(frequency divider) 출력이기도 합니다.

:::ex 예제 1 (값 따라가기)
3비트 카운터의 처음 값을 모른다. 첫 에지에서 rst = 1이고 이후 열 번의 에지에서 rst = 0이면 값의 열은?
---
첫 에지 뒤 0. 이어서 $1,2,3,4,5,6,7,0,1,2$입니다. 8 다음은 $8\bmod8=0$으로 돌아갑니다. 리셋이 없었다면 처음 값이 x라 x + 1 = x가 되어 시뮬레이션에서 영원히 x로 남습니다. 카운터에 리셋이 필요한 이유입니다.
:::

:::ex 예제 2 (분주기)
100 MHz 클록으로 도는 5비트 카운터에서 최상위 비트의 주파수는?
---
최상위 비트는 비트 4이고 주기가 $2^5=32$클록이므로 $100/32=3.125$ MHz입니다. 비트 0은 50 MHz, 비트 1은 25 MHz입니다.
:::

:::warn 비트 폭과 넘침
count + 1의 계산 폭은 Verilog가 좌변과 피연산자의 폭으로 정합니다. 좌변이 $n$비트이면 자리올림은 버려집니다. 넘침이 필요하면 {carry, next} = count + 1처럼 좌변을 한 비트 넓혀 받습니다.
:::
` },
      { k: '18.3', src: 'Dally 16 · 카운터 발췌 슬라이드 12–17', title: '업/다운/로드 카운터', body: R`
업/다운/로드(UDL) 카운터는 세 가지 일을 합니다. up이면 1 증가, down이면 1 감소, load이면 입력 in을 받고, 아무것도 아니면 유지합니다. up, down, load는 **원-핫**(동시에 하나만 1)이 보장되고, rst는 모든 것에 우선합니다.

| 조건 | 다음 상태 |
|---|---|
| rst | 0 |
| rst′ · up | state + 1 |
| rst′ · down | state − 1 |
| rst′ · load | in |
| 그 밖 | state |

회로는 레지스터 앞의 4대1 MUX가 0, $\pm1$ 결과, in, 현재 상태(유지) 가운데 하나를 고르는 모양이고, 제어 논리(CL)가 rst, up, down, load에서 MUX의 선택 신호를 만듭니다.

:::fig g18Udl
:::

:::code UDL 카운터 (Dally 슬라이드 16)
module UDL_Count1(clk, rst, up, down, load, in, out);
  parameter n = 4;
  input  clk, rst, up, down, load;
  input  [n-1:0] in;
  output [n-1:0] out;
  reg    [n-1:0] next;
  DFF #(n) count(clk, next, out);

  always @(*)
    casex ({rst, up, down, load})
      4'b1xxx: next = {n{1'b0}};
      4'b0100: next = out + 1'b1;
      4'b0010: next = out - 1'b1;
      4'b0001: next = in;
      4'b0000: next = out;
      default: next = {n{1'bx}};      // 원-핫이 깨진 입력은 오지 않음
    endcase
endmodule
:::

이 코드는 증가기와 감소기를 따로 만듭니다. 둘 중 하나만 쓰이므로, 덧셈기 하나에 $+1$이나 $-1$을 더하면 됩니다. $n$비트 2의 보수에서 $-1$은 모든 비트가 1인 수입니다.

:::key ±1을 한 덧셈기로
$$\{\{(n-1)\{down\}\},\,1'b1\}=\begin{cases}0\cdots01_2=+1 & down=0\\ 1\cdots11_2=-1 & down=1\end{cases}$$
따라서 outpm1 = out + {{n-1{down}},1'b1}; 는 덧셈기 하나로 $out\pm1$을 계산한다($n$비트로 잘린 결과).
:::

:::code 덧셈기 하나로 쓴 UDL 카운터 (Dally 슬라이드 17)
wire [n-1:0] outpm1 = out + {{n-1{down}}, 1'b1};   // down ? −1 : +1

always @(*)
  casex ({rst, up, down, load})
    4'b1xxx: next = {n{1'b0}};
    4'b01xx: next = outpm1;
    4'b001x: next = outpm1;
    4'b0001: next = in;
    default: next = out;
  endcase
:::

:::ex 예제 1 (UDL 따라가기)
$n=4$, 처음 값 5. 에지마다 차례로 rst, up, up, load(in = 9), down, down, (없음), up, down이면 값의 열은?
---
$0,1,2,9,8,7,7,8,7$입니다. rst가 처음 값을 지우고, load는 in을 그대로 받으며, 아무 신호도 없는 에지는 값을 유지합니다.
:::

:::warn 원-핫 가정이 깨지면
둘째 코드에서 up = down = 1이 함께 들어오면 casex는 4'b01xx에 맞아 “up” 분기를 택하지만, outpm1은 down = 1을 보고 $-1$을 더합니다. 코드를 읽는 사람이 기대하는 $+1$이 아니라 $-1$이 됩니다. 첫 코드는 같은 입력에서 default의 x를 냅니다. 원-핫이라는 약속이 깨지면 두 구현의 동작이 서로도, 의도와도 달라지므로, 약속을 검사하는 장치가 필요합니다(18.7의 단정문).
:::
` },
      { k: '18.4', src: 'Dally 16 · 카운터 발췌 슬라이드 18–19', title: '타이머', body: R`
타이머는 정해진 클록 수가 지났음을 알리는 카운터입니다. load로 시작 값을 넣고, 매 클록 1씩 줄여 0에 이르면 done을 켜고 거기서 멈춥니다.

- load: count에 in을 넣는다.
- done: count = 0일 때 1.
- load도 done도 아니면 count를 1 줄인다.

:::fig g18Timer
:::

:::code 타이머 (Dally 슬라이드 19를 고쳐 씀)
module Timer(clk, rst, load, in, done);
  parameter n = 4;
  input  clk, rst, load;
  input  [n-1:0] in;
  output done;
  reg    [n-1:0] next_count;
  wire   [n-1:0] count;
  DFF #(n) cnt(clk, next_count, count);

  always @(*)
    casex ({rst, load, done})
      3'b1xx: next_count = 0;            // 리셋
      3'b01x: next_count = in;           // 로드 (done이어도 로드가 우선)
      3'b001: next_count = 0;            // done: 0에 머묾
      default: next_count = count - 1'b1; // 1 감소
    endcase

  assign done = (count == 0);
endmodule
:::

슬라이드의 감도 목록 always@(rst, load, in, out)은 없는 신호 out을 적었고 count와 done을 빠뜨렸으므로 always @(*)로 고쳤습니다. 항목의 순서도 로드가 done보다 앞에 오도록 적어 우선순위가 눈에 보이게 했습니다(겹치지 않으므로 동작은 같습니다).

:::key 타이머의 지연
값 $k\ge1$을 로드한 에지 뒤로 $j$번째 에지에서 $count=k-j$이므로, done은 로드 뒤 **$k$번째 에지**에서 켜져 다음 로드나 리셋까지 1로 남는다. 클록 주기가 $T$이면 로드에서 done까지의 시간은 $kT$이고, $k$를 담으려면 $n\ge\lceil\log_2(k+1)\rceil$비트가 필요하다.
:::

:::ex 예제 1 (5를 로드)
처음 count = 0. 첫 에지에서 load = 1, in = 5이고 이후 load = 0이면 에지마다 count와 done은?
---
첫 에지 뒤 count = 5(done = 0). 이어서 $4,3,2,1,0$이 되고 0이 된 에지(로드 뒤 다섯째)부터 done = 1입니다. 그 뒤로는 3'b001 항목에 걸려 0에 머뭅니다.

| 에지 | 1 | 2 | 3 | 4 | 5 | 6 | 7 |
|---|---|---|---|---|---|---|---|
| count | 5 | 4 | 3 | 2 | 1 | 0 | 0 |
| done | 0 | 0 | 0 | 0 | 0 | 1 | 1 |
:::

:::ex 예제 2 (1 µs 타이머)
100 MHz 클록으로 로드 뒤 정확히 1 µs가 지나 done이 켜지게 하려면 in에 무엇을 넣고, 타이머는 몇 비트여야 하는가?
---
클록 주기 10 ns이므로 $k=1\,\mu\mathrm{s}/10\,\mathrm{ns}=100$입니다. $2^6=64<100\le127=2^7-1$이므로 7비트 이상이면 됩니다.
:::
` },
      { k: '18.5', src: 'Dally 16 · 카운터 발췌 슬라이드 20–21', title: '예제: ±3 카운터', body: R`
Dally의 예제 16.1은 리셋 뒤 inc이면 3 증가, dec이면 3 감소, 둘 다 아니면 유지하는 임의 폭 카운터입니다. 슬라이드는 덧셈기 하나로 $\pm3$을 더하는 상수 outpm3를 빈칸으로 남겼습니다.

$n$비트 2의 보수에서 $+3=0\cdots011_2$이고 $-3=2^n-3=1\cdots101_2$입니다. 두 수는 맨 아래 비트가 둘 다 1이고, 둘째 비트는 $+3$이면 1, $-3$이면 0이며, 나머지 $n-2$비트는 $+3$이면 모두 0, $-3$이면 모두 1입니다.

:::key ±3 상수
$$\{\{(n-2)\{dec\}\},\ \sim dec,\ 1'b1\}=\begin{cases}+3 & dec=0\\ -3 & dec=1\end{cases}\qquad(n\ge3)$$
:::

:::code ±3 카운터 (Dally 예제 16.1의 빈칸을 채움)
module IncDecBy3(clk, rst, inc, dec, out);
  parameter n = 8;
  input  clk, rst, inc, dec;
  output [n-1:0] out;
  reg    [n-1:0] next;
  DFF #(n) sr(clk, next, out);

  wire [n-1:0] outpm3 = out + {{n-2{dec}}, ~dec, 1'b1};   // dec ? −3 : +3

  always @(*)
    casex ({rst, inc, dec})
      3'b1xx: next = 0;          // 리셋
      3'b010: next = outpm3;     // +3
      3'b001: next = outpm3;     // −3
      default: next = out;       // 유지 (inc = dec = 1 포함)
    endcase
endmodule
:::

:::ex 예제 1 (4비트에서 따라가기)
$n=4$, 리셋 뒤 0에서 inc, inc, dec, dec, dec이면 값의 열은?
---
$3,6,3,0$ 다음 $0-3=-3\equiv13\pmod{16}$이므로 $3,6,3,0,13$입니다. 상수로 확인하면 dec = 1일 때 {11, 0, 1} = 1101 = 13이고 $0+13=13$입니다.
:::

:::note 발췌의 정리
Dally 발췌의 정리 슬라이드는 데이터패스 FSM의 두 관용구를 꼽습니다. 현재 상태를 증가·감소시켜 다음 상태를 얻는 **카운터**, 현재 상태를 밀어 다음 상태를 얻는 **시프트 레지스터**. 다음 절부터 둘째 관용구입니다. 정리에 함께 적힌 제어와 데이터의 분할(자판기를 제어 FSM과 금액 데이터패스로 나누기)은 발췌 범위 밖이라 다루지 않습니다.
:::
` },
      { k: '18.6', src: 'Dally 16 · 시프트 레지스터 발췌 슬라이드 3–4', title: '시프트 레지스터', body: R`
시프트 레지스터는 매 클록 모든 비트를 한 칸씩 옮기고 빈자리에 직렬 입력 sin을 넣는 레지스터입니다. 왼쪽 시프트(최상위 쪽으로 이동)라면 다음 상태는 현재 상태의 아래 $n-1$비트 뒤에 sin을 붙인 것입니다.

:::code 시프트 레지스터 (Dally 슬라이드 4)
module Shift_Register1(clk, rst, sin, out);
  parameter n = 4;
  input  clk, rst, sin;
  output [n-1:0] out;
  wire   [n-1:0] next = rst ? {n{1'b0}} : {out[n-2:0], sin};
  DFF #(n) cnt(clk, next, out);
endmodule
:::

비트 단위로 풀어 그리면 D 플립플롭 $n$개를 줄지어 이은 모양입니다. 비트 $i$의 다음 값은 비트 $i-1$의 현재 값이고, 비트 0은 sin을 받습니다. 리셋 MUX를 빼면 플립플롭 사이에 논리가 전혀 없습니다.

:::fig g18Shift
:::

:::key 시프트 레지스터
$$out^+=\{out[n-2:0],\ sin\}\qquad\text{곧}\qquad out_i^+=out_{i-1}\ (i\ge1),\quad out_0^+=sin$$
직렬 입력 $s_1,s_2,\dots$이 차례로 들어오면 $k$번째 에지 뒤 $out_i=s_{k-i}$($i<k$)이다. 특히 $n$번째 에지 뒤 $out=s_1s_2\cdots s_n$(먼저 들어온 비트가 최상위)이고, $out_{n-1}$은 sin을 $n$클록 늦춘 신호이다.
:::

이 성질 덕분에 시프트 레지스터는 두 가지로 쓰입니다. 비트를 하나씩 받아 $n$클록 뒤 한꺼번에 읽는 **직렬-병렬 변환**(serial-in parallel-out, 예: 직렬 통신의 수신부)과, 신호를 정확히 $n$클록 늦추는 **지연선**입니다. 로드 기능을 더해 병렬로 넣고 한 비트씩 내보내면 병렬-직렬 변환(18.7)이 됩니다.

:::ex 예제 1 (직렬 입력 따라가기)
4비트 시프트 레지스터가 0000에서 시작하고 sin이 $1,0,1,1,0,0$이면 에지마다 out은?
---
$0001\to0010\to0101\to1011\to0110\to1100$입니다. 넷째 에지 뒤 1011은 처음 네 입력 1, 0, 1, 1을 먼저 들어온 것부터 왼쪽에 적은 것입니다. 다섯째 에지부터는 맨 처음 비트가 왼쪽으로 밀려 나갑니다.
:::

:::tip 되먹임을 더하면
시프트 레지스터의 출력 몇 비트를 XOR해 sin으로 되돌리면 의사 난수열을 만드는 LFSR이 되고, 최상위 비트를 그대로 되돌리면 1이 하나만 도는 링 카운터가 됩니다. LFSR은 테스트 패턴 생성에 쓰이며 검증 단원에서 봅니다[[ch23|검증과 테스트: LFSR로 만드는 테스트 패턴과 스캔.]].
:::
` },
      { k: '18.7', src: 'Dally 16 · 시프트 레지스터 발췌 슬라이드 5–8', title: '좌/우/로드 시프트 레지스터와 범용 시프터/카운터', body: R`
좌/우/로드(LRL) 시프트 레지스터는 왼쪽 시프트, 오른쪽 시프트, 병렬 로드, 유지를 고를 수 있습니다. 오른쪽 시프트는 sin을 최상위에 넣고 현재 상태의 위 $n-1$비트를 아래로 내리는 것, 곧 {sin, out[n-1:1]}입니다.

:::code 좌/우/로드 시프트 레지스터 (Dally 슬라이드 6)
module LRL_Shift_Register1(clk, rst, left, right, load, sin, in, out);
  parameter n = 4;
  input  clk, rst, left, right, load, sin;
  input  [n-1:0] in;
  output [n-1:0] out;
  reg    [n-1:0] next;
  DFF #(n) cnt(clk, next, out);

  always @(*)
    casex ({rst, left, right, load})
      4'b1xxx: next = 0;                     // 리셋
      4'b01xx: next = {out[n-2:0], sin};     // 왼쪽
      4'b001x: next = {sin, out[n-1:1]};     // 오른쪽
      4'b0001: next = in;                    // 로드
      default: next = out;                   // 유지
    endcase
endmodule
:::

:::fig g18Lrl
:::

casex의 항목 1xxx, 01xx, 001x, 0001은 겹치지 않으면서 **앞 신호가 1이면 뒤 신호는 보지 않는** 우선순위를 표현합니다. 그래서 left와 right가 함께 1이면 왼쪽 시프트가 일어납니다. Dally는 이 생각을 밀고 나가 카운터와 시프트 레지스터를 하나로 합친 **범용 시프터/카운터**를 아비터와 MUX로 만듭니다.

:::code 범용 시프터/카운터 (Dally 슬라이드 7의 빈칸을 채움)
module UnivShCnt(clk, rst, left, right, up, down, load, sin, in, out, done);
  parameter n = 4;
  input  clk, rst, left, right, up, down, load, sin;
  input  [n-1:0] in;
  output [n-1:0] out;
  output done;
  wire   [n-1:0] outpm1, next;
  wire   [6:0]   sel;

  assign outpm1 = out + {{n-1{~up}}, 1'b1};          // up ? +1 : −1
  DFF #(n) cnt(clk, next, out);
  Rarb #(7) arb({rst, left, right, up, down & ~done, load, 1'b1}, sel);
  Mux7 #(n) mux({n{1'b0}}, {out[n-2:0], sin}, {sin, out[n-1:1]},
                outpm1, outpm1, in, out, sel, next);
  assign done = (out == {n{1'b0}});
endmodule
:::

Rarb는 입력 벡터에서 맨 왼쪽부터 처음 만나는 1 하나만 남기는 **아비터**[[ch11|아비터: 요청 가운데 우선순위가 가장 높은 하나만 허가하는 조합 회로.]]이고, 그 원-핫 출력 sel이 7대1 MUX의 입력 하나를 고릅니다. 맨 끝의 1'b1은 “아무 요청도 없으면 유지”를 뜻하는 기본 요청입니다. 감소 요청에는 $done'$을 곱해 0에서 더 내려가지 않게 했으므로(타이머와 같은 동작), outpm1은 up이 아니면 $-1$을 더하면 됩니다.

:::key 우선순위로 고르는 다음 상태
요청 벡터 $(r_6,\dots,r_0)=(rst,\ left,\ right,\ up,\ down\cdot done',\ load,\ 1)$에서 아비터가 처음 1인 $r_k$ 하나만 고르고, MUX가 그에 대응하는 값 $v_k$를 고르면
$$next=r_6\,?\,v_6 : r_5\,?\,v_5 : \cdots : r_1\,?\,v_1 : v_0$$
이다. 이것은 casex 우선순위 코드와 같은 함수이고, 요청이 늘어도 아비터와 MUX의 폭만 늘리면 된다.
:::

아비터는 원-핫 sel을 약속하지만, MUX 쪽에서는 그 약속이 정말 지켜지는지 확인하고 싶습니다. 슬라이드 8은 시뮬레이션에서만 도는 **단정문**(assertion)을 보여 줍니다.

:::code 원-핫 단정문 (Dally 슬라이드 8)
// synthesis translate_off
assign count = in[0] + in[1] + in[2] + in[3] + in[4] + in[5] + in[6];
assign error = (count != 1);     // 1인 비트가 정확히 하나가 아니면 오류
// synthesis translate_on
:::

translate_off와 translate_on 사이는 합성기가 건너뛰므로 하드웨어는 늘지 않고, 시뮬레이션에서는 error가 1이 되는 순간 약속이 깨진 것을 알 수 있습니다. 18.3의 UDL 카운터에서 본 원-핫 위반 같은 버그를 잡는 장치입니다.

:::ex 예제 1 (범용 시프터/카운터 따라가기)
$n=4$, out = 0011에서 down만 다섯 번 1이면 값의 열은? 그 뒤 right(sin = 1), up을 차례로 주면?
---
down·done′이 요청이므로 $2,1,0$까지 내려가고, 0이 되면 done = 1이라 감소 요청이 꺼져 맨 끝의 유지가 선택됩니다. 값의 열은 $2,1,0,0,0$입니다. 이어서 right(sin = 1)이면 {1, 000} = 1000 = 8, up이면 9입니다.
:::
` },
      { k: '18.8', src: 'Dally 16 · 시프트 레지스터 발췌 슬라이드 9–10', title: '예제: 가변 시프트량 시프트 레지스터', body: R`
Dally의 예제 16.2는 2비트 입력 sh_amount에 따라 매 클록 0, 1, 2, 3비트 왼쪽으로 미는 시프트 레지스터입니다. 오른쪽에 생기는 빈자리는 3비트 입력 sin으로 채우되 **최상위 비트부터** 들어갑니다. 1비트를 밀면 sin[2]가, 2비트를 밀면 sin[2], sin[1]이 차례로 들어오므로 아래 두 비트가 {sin[2], sin[1]}이 됩니다.

| sh_amount | 다음 상태 |
|---|---|
| 0 | out |
| 1 | {out[n-2:0], sin[2]} |
| 2 | {out[n-3:0], sin[2:1]} |
| 3 | {out[n-4:0], sin[2:0]} |

네 경우를 case로 적어도 되지만, out과 sin을 이어 붙인 $(n+3)$비트 값을 sh_amount만큼 왼쪽으로 민 뒤 위 $n$비트를 잘라 내면 한 줄로 끝납니다.

:::key 연결 후 잘라 내는 가변 시프트
$t=\{out,\ sin\}\ll k$를 $(n+3)$비트로 계산하면($0\le k\le3$)
$$t[n+2:3]=\{out[n-1-k:0],\ sin[2:3-k]\}$$
이다($k=0$이면 out 그대로). 곧 next = t[n+2:3]은 out을 $k$비트 밀고 sin의 위 $k$비트를 최상위 비트부터 채운 값이다.
:::

:::code 가변 시프트량 시프트 레지스터
module VarShift(clk, rst, sh_amount, sin, out);
  parameter n = 8;
  input  clk, rst;
  input  [1:0] sh_amount;
  input  [2:0] sin;
  output [n-1:0] out;
  wire   [n+2:0] t    = {out, sin} << sh_amount;
  wire   [n-1:0] next = rst ? {n{1'b0}} : t[n+2:3];
  DFF #(n) sr(clk, next, out);
endmodule
:::

:::ex 예제 1
$n=8$, out = 1011_0011, sin = 101일 때 sh_amount가 2, 3이면 다음 상태는?
---
$k=2$: out의 아래 6비트 110011 뒤에 sin[2:1] = 10을 붙여 **1100_1110**입니다. $k=3$: 아래 5비트 10011 뒤에 sin = 101을 붙여 **1001_1101**입니다. 한 비트씩 $k$번 미는 시프트 레지스터에 sin[2], sin[1], sin[0]을 차례로 넣은 결과와 같습니다.
:::

:::warn 시프트 결과의 폭
{out, sin} << sh_amount를 $n$비트 변수에 바로 받으면, $(n+3)$비트로 계산된 결과의 **아래** $n$비트가 남아 sin과 채워진 0이 섞인 엉뚱한 값이 됩니다. 연결한 값 전체의 폭($n+3$)으로 받은 뒤 원하는 위 $n$비트를 잘라 내야 합니다. 시프트량이 클 때는 이 구조가 배럴 시프터가 됩니다[[ch11|배럴 시프터: 1, 2, 4칸 시프트 단을 MUX로 고르는 로그 단 시프터.]].
:::
` },
    ],
    problems: [
      { sec: '18.1', type: 'mc', lv: 1, q: R`데이터패스 순차 회로의 특징으로 옳은 것은?`,
        choices: [R`다음 상태를 상태표 대신 현재 상태와 입력의 식으로 준다`, R`상태 레지스터가 없다`, R`출력이 언제나 상태와 같다`, R`클록 없이 동작한다`], ans: 0,
        sol: R`데이터패스 순차 회로도 상태 레지스터와 두 조합 논리로 된 FSM이지만, 다음 상태를 증가·시프트 같은 식으로 줍니다. 카운터(next = state + 1)와 시프트 레지스터(next = {state[n-2:0], sin})가 대표입니다.` },
      { sec: '18.2', type: 'num', lv: 1, q: R`50 MHz 클록으로 도는 4비트 카운터의 최상위 비트 주파수는 몇 MHz인가?`, ans: '3.125', ansTex: R`3.125\ \mathrm{MHz}`,
        sol: R`최상위 비트(비트 3)는 주기가 $2^4=16$클록인 구형파이므로 $50/16=3.125$ MHz입니다.` },
      { sec: '18.2', type: 'num', lv: 2, q: R`3비트 카운터가 5에서 출발해 rst = 0으로 열 번 클록을 받으면 값은?`, ans: '7', ansTex: R`7`,
        sol: R`$(5+10)\bmod8=15\bmod8=7$입니다.` },
      { sec: '18.3', type: 'mc', lv: 2, q: R`$n=6$일 때 {{n-1{down}}, 1'b1}의 값으로 옳은 것은?`,
        choices: [R`down = 0이면 000001(+1), down = 1이면 111111(−1)`, R`down = 0이면 000001, down = 1이면 100001`, R`down = 0이면 111110, down = 1이면 000001`, R`down과 상관없이 000001`], ans: 0,
        sol: R`{n-1{down}}은 down을 5번 이어 붙인 5비트입니다. 뒤에 1을 붙이면 down = 0일 때 000001 = +1, down = 1일 때 111111이고 6비트 2의 보수로 −1입니다.` },
      { sec: '18.3', type: 'num', lv: 2, q: R`$n=4$인 UDL 카운터가 2에서 출발해 에지마다 down, down, down, load(in = 12), up, up, up을 받으면 마지막 값은?`, ans: '15', ansTex: R`15`,
        sol: R`$2\to1\to0\to15$(0에서 1을 빼면 $-1\equiv15$)$\to12\to13\to14\to15$입니다.` },
      { sec: '18.4', type: 'num', lv: 2, q: R`100 MHz 클록의 타이머로 로드 뒤 2.5 µs에 done이 켜지게 하려면 in에 넣을 값은?`, ans: '250', ansTex: R`250`,
        sol: R`done은 로드 뒤 $k$번째 에지에서 켜지므로 $k\cdot10\,\mathrm{ns}=2.5\,\mu\mathrm{s}$, $k=250$입니다.` },
      { sec: '18.4', type: 'num', lv: 2, q: R`앞 문제의 타이머는 최소 몇 비트여야 하는가?`, ans: '8', ansTex: R`8`,
        sol: R`250을 담아야 하고 $2^7=128\le250<256=2^8$이므로 8비트입니다.` },
      { sec: '18.4', type: 'open', lv: 2, q: R`18.4의 타이머를, done이 켜지는 에지에서 자동으로 in을 다시 로드해 같은 간격으로 done 펄스를 계속 내는 주기 타이머로 고치세요. done이 한 클록짜리 펄스가 되는지도 설명하세요.`,
        sol: R`done일 때 0에 머무는 항목을 “in을 다시 로드”로 바꾸면 됩니다.

:::code 주기 타이머
always @(*)
  casex ({rst, load, done})
    3'b1xx: next_count = 0;
    3'b01x: next_count = in;
    3'b001: next_count = in;          // done이면 다시 로드
    default: next_count = count - 1'b1;
  endcase
assign done = (count == 0);
:::

count가 0인 주기에 done = 1이고, 그 주기 끝 에지에서 in이 다시 로드되어 count가 0이 아니게 되므로 done은 정확히 한 주기짜리 펄스입니다. 0, $k$, $k-1$, …, 1, 0으로 돌므로 펄스 간격은 $k+1$클록입니다. 간격을 $k$클록으로 맞추려면 in에 $k-1$을 넣습니다.` },
      { sec: '18.5', type: 'num', lv: 2, q: R`$n=4$인 ±3 카운터가 리셋 뒤 0에서 inc, inc, dec, dec, dec를 받으면 마지막 값은?`, ans: '13', ansTex: R`13`,
        sol: R`$3,6,3,0$ 다음 $0-3\equiv13\pmod{16}$입니다.` },
      { sec: '18.5', type: 'mc', lv: 2, q: R`$n$비트($n\ge3$) 2의 보수에서 dec ? −3 : +3 과 같은 비트 연결은?`,
        choices: [R`{{n-2{dec}}, ~dec, 1'b1}`, R`{{n-2{dec}}, dec, 1'b1}`, R`{{n-1{dec}}, 1'b1}`, R`{{n-2{~dec}}, dec, 1'b1}`], ans: 0,
        sol: R`$+3=0\cdots011$, $-3=1\cdots101$입니다. 맨 아래는 늘 1, 둘째 비트는 dec = 0이면 1이므로 ~dec, 위 $n-2$비트는 dec와 같습니다. {{n-1{dec}}, 1'b1}은 ±1입니다.` },
      { sec: '18.6', type: 'num', lv: 1, q: R`8비트 시프트 레지스터를 지연선으로 쓴다. sin에 들어간 비트가 out[7]에 나타나는 것은 몇 클록 뒤인가?`, ans: '8', ansTex: R`8`,
        sol: R`비트는 에지마다 한 칸씩 올라가 out[0]에 1클록, out[7]에 8클록 뒤 나타납니다.` },
      { sec: '18.6', type: 'num', lv: 2, q: R`4비트 시프트 레지스터(next = {out[2:0], sin})가 0000에서 시작하고 sin이 $1,1,0,1,0$이면 다섯째 에지 뒤 out을 10진수로 쓰면?`, ans: '10', ansTex: R`10\ (1010_2)`,
        sol: R`$0001\to0011\to0110\to1101\to1010$입니다. $1010_2=10$입니다.` },
      { sec: '18.7', type: 'mc', lv: 2, q: R`18.7의 LRL 시프트 레지스터에서 rst = 0, left = 1, right = 1, load = 1이면 다음 상태는?`,
        choices: [R`{out[n-2:0], sin} (왼쪽 시프트)`, R`{sin, out[n-1:1]} (오른쪽 시프트)`, R`in (로드)`, R`x (알 수 없음)`], ans: 0,
        sol: R`casex 항목 01xx가 맞습니다. left가 1이면 right와 load는 보지 않는 우선순위이므로 왼쪽 시프트입니다.` },
      { sec: '18.7', type: 'num', lv: 2, q: R`$n=4$인 범용 시프터/카운터가 out = 0110에서 에지마다 right(sin = 1), up, down, down을 받으면 마지막 값은?`, ans: '10', ansTex: R`10`,
        sol: R`right: {1, 011} = 1011 = 11. up: 12. down: 11. down: 10. 0이 아니므로 감소 요청이 살아 있습니다.` },
      { sec: '18.7', type: 'open', lv: 3, q: R`Dally 슬라이드 7의 범용 시프터/카운터에서 빈칸(오른쪽 시프트 값, 감소 값, done)을 채우고, (1) 요청 벡터의 맨 끝 1'b1, (2) down에 곱한 ~done, (3) outpm1에 ~up을 쓴 이유를 각각 설명하세요.`,
        sol: R`빈칸: 오른쪽 시프트 {sin, out[n-1:1]}, 감소 outpm1, done = (out == {n{1'b0}}).

(1) 아비터는 요청 가운데 하나를 반드시 고릅니다. 아무 동작 요청이 없을 때 고를 기본 요청으로 1'b1을 두고, 그에 대응하는 MUX 입력을 out으로 두어 “유지”가 됩니다.

(2) 감소 요청을 down·done′으로 바꾸면 0에서는 요청이 꺼져 유지가 선택되므로 카운터가 0 아래로 내려가 $2^n-1$로 넘어가지 않습니다. 타이머처럼 0에서 멈추는 동작입니다.

(3) 증가와 감소가 같은 덧셈기 outpm1을 씁니다. up이면 +1, 아니면 −1이어야 하는데, 감소가 선택되는 경우 up = 0임이 아비터 우선순위로 보장되므로(up이 더 앞) 상수를 {{n-1{~up}}, 1'b1}로 만들면 됩니다.`,
        rubric: R`- 세 빈칸을 바르게 채움 (3점)
- 기본 요청 1'b1이 유지를 만든다는 설명 (2점)
- ~done이 0에서의 감소를 막는다는 설명 (2점)
- 덧셈기 하나를 나눠 쓰는 것과 아비터 우선순위로 up = 0이 보장됨을 설명 (3점)` },
      { sec: '18.8', type: 'open', lv: 3, q: R`Dally 예제 16.2의 가변 시프트량 시프트 레지스터를 case 문으로 쓰고, $n=8$, out = 0101_1100, sin = 011일 때 sh_amount = 0, 1, 2, 3의 다음 상태를 각각 구하세요.`,
        sol: R`:::code case로 쓴 가변 시프트
always @(*)
  if (rst) next = 0;
  else
    case (sh_amount)
      2'd0: next = out;
      2'd1: next = {out[n-2:0], sin[2]};
      2'd2: next = {out[n-3:0], sin[2:1]};
      2'd3: next = {out[n-4:0], sin[2:0]};
    endcase
:::

sin = 011이므로 sin[2] = 0, sin[2:1] = 01, sin[2:0] = 011입니다.
- 0: 0101_1100
- 1: 아래 7비트 101_1100 뒤에 0 → 1011_1000
- 2: 아래 6비트 01_1100 뒤에 01 → 0111_0001
- 3: 아래 5비트 1_1100 뒤에 011 → 1110_0011

{out, sin} << sh_amount의 위 8비트를 잘라 내는 한 줄 코드와 결과가 같습니다.`,
        rubric: R`- 네 경우를 모두 다루는 case 코드(모든 경로에서 next 대입) (4점)
- sin을 최상위 비트부터 채운 비트 연결 (2점)
- 네 다음 상태 값이 모두 맞음 (4점)` },
    ],
  });
  EM.proofs.push(
    { ch: 'ch18', id: 'u18-counter', title: 'n비트 카운터의 주기와 분주', keys: ['n비트 카운터'], tags: 'counter modulo period frequency divider 카운터 주기 분주기',
      stmt: R`리셋 뒤 $k$번째 에지 뒤 $n$비트 카운터의 값은 $k\bmod2^n$이고, 비트 $i$는 주기 $2^{i+1}$클록의 구형파이다.`,
      body: R`리셋 에지 뒤 값은 0이고, 이후 에지마다 $count^+=(count+1)\bmod2^n$입니다. $k$에 대한 귀납법으로 $count_k=k\bmod2^n$: $k=0$이면 0이고, $count_k=k\bmod2^n$이면 $count_{k+1}=(k\bmod2^n+1)\bmod2^n=(k+1)\bmod2^n$입니다. 따라서 값은 $2^n$클록마다 같은 열을 되풀이합니다.

비트 $i$는 $\lfloor k/2^i\rfloor\bmod2$입니다($k<2^n$ 범위에서, 그리고 $2^n$이 $2^{i+1}$의 배수이므로 넘어가도 같습니다). $\lfloor k/2^i\rfloor$는 $k$가 $2^i$ 늘 때마다 1 늘므로 비트 $i$는 $2^i$클록 동안 0, 다음 $2^i$클록 동안 1인 구형파이고 주기는 $2^{i+1}$클록입니다. 최상위 비트 $i=n-1$의 주기는 $2^n$클록, 주파수는 $f_{clk}/2^n$입니다.` },
    { ch: 'ch18', id: 'u18-const', title: '비트 연결로 만드는 ±1과 ±3', keys: ['±1을 한 덧셈기로', '±3 상수'], tags: 'two complement constant replication increment decrement 2의 보수 상수 복제 증가 감소',
      stmt: R`$n$비트 2의 보수에서 {{n-1{d}},1'b1}은 $d$ ? −1 : +1이고, {{n-2{d}},~d,1'b1}은 $d$ ? −3 : +3이다.`,
      body: R`$n$비트 덧셈은 $2^n$을 법으로 계산하므로 $-m$은 $2^n-m$과 같은 비트 패턴입니다.

**±1.** $d=0$이면 $0\cdots01_2=1$입니다. $d=1$이면 모든 비트가 1인 $2^n-1$이고, $2^n-1\equiv-1\pmod{2^n}$입니다.

**±3.** $d=0$이면 위 $n-2$비트가 0, 둘째 비트가 $\sim0=1$, 맨 아래가 1이므로 $011_2=3$입니다. $d=1$이면 위 $n-2$비트가 1, 둘째 비트 0, 맨 아래 1이므로 값은
$$\sum_{j=2}^{n-1}2^j+1=(2^n-1)-(2^1+2^0)+1=2^n-3\equiv-3\pmod{2^n}$$
입니다. ($2^n-1$에서 비트 1과 비트 0을 빼고 비트 0만 다시 더한 것.)

따라서 out + (상수)는 $n$비트로 잘린 $out\pm1$, $out\pm3$이고, 덧셈기 하나가 증가와 감소를 모두 합니다.` },
    { ch: 'ch18', id: 'u18-timer', title: '타이머가 done을 내는 시각', keys: ['타이머의 지연'], tags: 'timer load done countdown delay 타이머 로드 지연',
      stmt: R`$k\ge1$을 로드하면 로드 뒤 $j$번째 에지($0\le j\le k$) 뒤 count $=k-j$이고, done은 $k$번째 에지에서 켜져 다음 로드까지 유지된다.`,
      body: R`로드한 에지 뒤 count $=k$입니다($j=0$). $j<k$이면 count $=k-j\ge1$이라 done = 0이고, load = 0이면 casex의 default가 선택되어 다음 에지 뒤 count $=k-j-1$입니다. 귀납법으로 $j=k$에서 count = 0이 되어 done = 1입니다. 그 뒤로는 rst = load = 0, done = 1인 항목 001이 선택되어 next_count = 0이므로 0과 done = 1이 유지됩니다. 로드에서 done까지 에지가 $k$번이므로 시간은 $kT$입니다.

$k$를 레지스터에 담으려면 $k\le2^n-1$, 곧 $n\ge\log_2(k+1)$이어야 하고 정수로 올림한 $\lceil\log_2(k+1)\rceil$비트가 최소입니다.` },
    { ch: 'ch18', id: 'u18-shift', title: '시프트 레지스터의 내용', keys: ['시프트 레지스터'], tags: 'shift register serial parallel delay line 시프트 레지스터 직렬 병렬 지연선',
      stmt: R`next = {out[n-2:0], sin}에서 직렬 입력 $s_1,s_2,\dots$를 넣으면 $k$번째 에지 뒤 $out_i=s_{k-i}$($0\le i<\min(k,n)$)이다.`,
      body: R`비트별로 쓰면 $out_0^+=sin$, $out_i^+=out_{i-1}$($i\ge1$)입니다. $k$에 대한 귀납법을 씁니다. $k=1$이면 첫 에지에서 $out_0=s_1=s_{1-0}$입니다. $k$번째 에지 뒤 $out_i=s_{k-i}$($i<\min(k,n)$)라 하면, $k+1$번째 에지에서 $out_0=s_{k+1}$이고 $i\ge1$이면 $out_i=out_{i-1}$(이전 값)$=s_{k-(i-1)}=s_{(k+1)-i}$이므로 $k+1$에서도 성립합니다.

$k=n$이면 $out_{n-1}\cdots out_0=s_1\cdots s_n$이라 먼저 들어온 비트가 최상위에 있습니다. 또 $out_{n-1}$은 $k$번째 에지 뒤 $s_{k-n+1}$, 곧 $n$에지 전에 들어온 입력이므로 sin을 $n$클록 늦춘 신호입니다.` },
    { ch: 'ch18', id: 'u18-vshift', title: '연결한 뒤 밀고 잘라 내기', keys: ['연결 후 잘라 내는 가변 시프트'], tags: 'variable shift concatenation barrel 가변 시프트 비트 연결',
      stmt: R`$(n+3)$비트 $t=\{out,sin\}\ll k$($0\le k\le3$)의 위 $n$비트는 $\{out[n-1-k:0],\,sin[2:3-k]\}$이다.`,
      body: R`$u=\{out,sin\}$에서 $u[j]$는 $j\ge3$이면 $out[j-3]$, $j\le2$이면 $sin[j]$입니다. $(n+3)$비트로 계산한 $t=u\ll k$는 $t[j]=u[j-k]$($j\ge k$), $t[j]=0$($j<k$)입니다.

위 $n$비트 $t[n+2:3]$에서 $j$는 3 이상이므로 $j-k\ge0$이라 0으로 채운 비트는 들어오지 않습니다. $j$가 $n+2$에서 3까지 내려갈 때 $j-k$는 $n+2-k$에서 $3-k$까지 내려가고,
- $j-k\ge3$인 부분은 $out[j-k-3]$, 곧 $out[n-1-k]$부터 $out[0]$까지,
- $j-k\le2$인 부분은 $sin[j-k]$, 곧 $sin[2]$부터 $sin[3-k]$까지($k$비트)

입니다. 따라서 $t[n+2:3]=\{out[n-1-k:0],\,sin[2:3-k]\}$이고, $k=0$이면 sin 부분이 비어 out 그대로입니다. 위로 밀려난 $out[n-1:n-k]$는 $(n+3)$비트 밖으로 버려집니다. 이것은 한 비트씩 $k$번 밀면서 $sin[2],sin[1],\dots$을 차례로 넣은 결과(18.6의 시프트 레지스터 성질)와 같습니다.` },
    { ch: 'ch18', id: 'u18-arb', title: '아비터와 MUX로 만든 우선순위 선택', keys: ['우선순위로 고르는 다음 상태'], tags: 'arbiter one-hot mux priority casex 아비터 원-핫 우선순위',
      stmt: R`처음 1인 요청만 남기는 아비터의 원-핫 출력으로 MUX를 고르면 next $=r_6\,?\,v_6:\cdots:r_1\,?\,v_1:v_0$이다($r_0=1$).`,
      body: R`아비터의 출력은 $g_k=r_k\cdot r_6'\cdots r_{k+1}'$입니다(위쪽 요청이 모두 0이고 자신이 1). $r_0=1$이므로 요청이 적어도 하나 있어 $g$는 정확히 하나만 1인 원-핫입니다. 원-핫 선택 MUX의 출력은 $\sum_kg_kv_k$이고, 이것은 15단원 if-else 사슬의 식
$$r_6v_6+r_6'r_5v_5+\cdots+r_6'\cdots r_2'r_1v_1+r_6'\cdots r_1'v_0$$
에서 마지막 항의 $r_0=1$을 쓴 것과 같습니다. 따라서 아비터 + MUX는 casex로 적은 우선순위 선택(1xxxxxx, 01xxxxx, …)과 같은 함수입니다. 요청이 하나 늘면 아비터와 MUX의 입력이 하나씩 늘 뿐 구조는 그대로입니다.` },
  );
})();
