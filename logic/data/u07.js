/* 논리 설계 07 — 논리 변환: NAND·NOR의 완전성, NAND-NAND와 NOR-NOR, 다단 변환, 거품 밀기, 트랜지스터 수, 팬인 분해와 AOI (강의 7) */
window.EM = window.EM || { chapters: [], exams: [], proofs: [] };
EM.proofs = EM.proofs || [];
(function () {
  const R = String.raw;
  EM.chapters.push({
    n: 7, part: 'A', title: '논리 변환', en: 'Logic Conversion', ref: '강의 7', plot: 'lg07',
    fig: R`첫 단의 NAND 세 개와, 입력마다 거품을 단 OR로 그린 둘째 단 NAND. 강조한 선은 양 끝의 거품이 짝을 이뤄 상쇄되는 한 경로입니다`,
    tagline: R`간략화가 끝난 식을 실제 셀에 맞추는 일은 거품을 한 쌍씩 넣고 지우는 일입니다. 드모르간 법칙 하나로 AND와 OR가 NAND와 NOR로 바뀝니다.`,
    summary: R`SOP·POS 간략화는 어떤 게이트로 만들지와 무관한 **기술 독립** 최적화입니다. CMOS에서 기본이 되는 게이트는 반전 게이트(NAND, NOR, 인버터)이므로, 간략화한 식을 그 게이트로 옮기는 **기술 종속** 단계가 필요합니다. 드모르간 법칙을 게이트 그림으로 읽으면 **AND-OR는 NAND-NAND**, **OR-AND는 NOR-NOR**가 되고, 다단 회로와 섞인 회로는 **거품 보존**(conserving bubbles) 규칙으로 게이트마다 거품을 짝지어 바꿉니다. 마지막으로 트랜지스터 수를 세어 변환의 이득을 확인하고, 큰 팬인 게이트를 나눌 때 지연까지 따지는 방법과 AOI 게이트를 봅니다.`,
    goals: [
      R`드모르간 법칙을 게이트 등가(거품 단 OR = NAND, 거품 단 AND = NOR)로 쓰고, NAND·NOR가 각각 완전함을 보일 수 있다`,
      R`SOP를 NAND-NAND로, POS를 NOR-NOR로 바꾸고, 반대 조합에 필요한 인버터를 찾을 수 있다`,
      R`다단 회로와 갈래가 있는 회로를 거품 보존 규칙으로 NAND만 또는 NOR만의 회로로 바꿀 수 있다`,
      R`CMOS 트랜지스터 수로 변환 전후의 비용을 비교할 수 있다`,
      R`3입력 NOR를 2입력 NOR로 바르게, 지연이 가장 짧게 나누고 AOI 게이트의 논리를 쓸 수 있다`,
    ],
    sections: [
      { k: '7.1', src: '강의 7 · 슬라이드 2, 12', title: '기술 독립 최적화와 NAND·NOR', body: R`
논리 합성은 두 단계로 나뉩니다. 앞 단원들의 SOP·POS 간략화처럼 **어떤 게이트로 만들지와 상관없이** 식을 줄이는 단계가 **기술 독립**(technology-independent) 최적화이고, 줄인 식을 실제로 쓸 수 있는 게이트(셀 라이브러리)에 맞춰 옮기는 단계가 **기술 종속**(technology-dependent) 최적화, 곧 기술 매핑입니다. 이 단원은 그 둘째 단계의 가장 기본적인 경우, NAND·NOR로의 변환을 다룹니다.

왜 NAND와 NOR인가는 CMOS 게이트의 구조에서 나옵니다[[ch02|기본 소자: CMOS 인버터, NAND, NOR의 트랜지스터 구성.]]. CMOS의 한 단은 언제나 출력을 반전시키므로, AND와 OR는 NAND·NOR 뒤에 인버터를 붙여야 만들어집니다.

| 게이트 | 트랜지스터 수 | | 게이트 | 트랜지스터 수 |
|---|---|---|---|---|
| 인버터 | 2 | | AND2 (NAND2+INV) | 6 |
| NAND2, NOR2 | 4 | | OR2 (NOR2+INV) | 6 |
| NAND3, NOR3 | 6 | | AND3 (NAND3+INV) | 8 |

같은 논리를 NAND·NOR로 바로 만들면 인버터 몫만큼 트랜지스터와 지연이 줄어듭니다.

:::def 거품 표기
게이트 그림의 입력이나 출력에 붙은 작은 원(**거품**, bubble)은 인버터를 뜻합니다. NAND는 AND 출력에 거품을 단 것이고, 거품은 선의 어느 끝에 그려도 같은 뜻입니다.
:::

:::key 드모르간 법칙과 게이트 등가
$$\overline{AB}=\overline A+\overline B,\qquad \overline{A+B}=\overline A\,\overline B$$
게이트로 읽으면 **NAND = 입력마다 거품을 단 OR**, **NOR = 입력마다 거품을 단 AND**이다. 거꾸로 AND = 입력에 거품을 단 NOR, OR = 입력에 거품을 단 NAND이다.
:::

:::fig g07Equiv
:::

:::thm NAND와 NOR의 완전성
NAND 하나만으로(또는 NOR 하나만으로) 모든 불 함수를 만들 수 있다.
:::

NAND의 경우 $\overline A=\text{NAND}(A,A)$, $AB=\overline{\text{NAND}(A,B)}$, $A+B=\text{NAND}(\overline A,\overline B)$입니다. NOT, AND, OR로 모든 SOP를 쓸 수 있으므로 NAND만으로 충분합니다.

:::ex 예제 1 (NAND로 만든 XOR)
2입력 NAND만으로 $A\oplus B$를 만드세요.
---
$N_1=\overline{AB}$를 먼저 만들고 $N_2=\overline{AN_1}$, $N_3=\overline{BN_1}$, $F=\overline{N_2N_3}$으로 잇습니다. 확인하면 $N_2=\overline{A\,\overline{AB}}=\overline{A\overline B}$, $N_3=\overline{\overline AB}$이므로 $F=A\overline B+\overline AB=A\oplus B$입니다. 게이트 4개이고, 가능한 연결을 모두 따져 보면 3개로는 만들 수 없습니다.
:::

:::hand 강의의 정리
POS·SOP는 기술 **독립** 최적화, NAND·NOR로의 변환은 기술 **종속** 최적화에 해당합니다. 변환에 가장 널리 쓰이는 정리는 드모르간 법칙이고, 거품 삽입의 목적은 NAND·NOR로 바꾸면서 추가되는 거품(인버터)을 최소로 하는 것입니다.
:::
` },
      { k: '7.2', src: '강의 7 · 슬라이드 3', title: 'AND-OR에서 NAND-NAND로', body: R`
SOP는 첫 단이 AND, 둘째 단이 OR인 2단 회로(AND-OR)입니다. 이것을 NAND만으로 바꾸는 절차는 거품을 **한 쌍씩** 넣는 것입니다.
1. 첫 단 AND의 출력에 거품을 달아 NAND로 만듭니다.
2. 그 선이 들어가는 OR의 입력에도 거품을 달아 짝을 맞춥니다. 한 선의 두 거품은 서로 상쇄되므로 논리는 그대로입니다.
3. 입력마다 거품을 단 OR는 드모르간 법칙으로 NAND입니다.

:::fig g07NandNand
:::

:::key SOP와 NAND-NAND
$$F=P_1+P_2+\cdots+P_m\quad\Longrightarrow\quad F=\overline{\overline{P_1}\;\overline{P_2}\cdots\overline{P_m}}$$
곱항 $P_i$마다 그 리터럴을 받는 NAND를 두고, 그 출력들을 NAND 하나로 모으면 $F$이다. 리터럴 하나뿐인 항 $\ell$은 첫 단 게이트 없이 $\overline{\ell}$을 둘째 단 NAND에 바로 넣는다.
:::

:::ex 예제 1 (강의의 회로)
$F=AB'C'+A'B+BC$를 NAND-NAND로 구현하세요.
---
첫 단: $N_1=\overline{AB'C'}$, $N_2=\overline{A'B}$, $N_3=\overline{BC}$(3입력 NAND 하나, 2입력 NAND 둘). 둘째 단: $F=\overline{N_1N_2N_3}$. 드모르간 법칙으로 $\overline{N_1N_2N_3}=\overline{N_1}+\overline{N_2}+\overline{N_3}=AB'C'+A'B+BC$입니다. 그림의 (a)→(b)→(c)와 같습니다. 보수 입력 $A'$, $B'$, $C'$는 그대로 씁니다.
:::

:::ex 예제 2 (리터럴 하나뿐인 항)
$F=AB+C$를 NAND-NAND로 구현하세요.
---
$AB$는 $N_1=\overline{AB}$로, 리터럴 하나인 항 $C$는 둘째 단에 $\overline C$로 넣습니다. $F=\overline{N_1\cdot\overline C}=AB+C$. 보수 입력이 없으면 $\overline C=\text{NAND}(C,C)$로 만들어 2입력 NAND 3개가 됩니다.
:::

:::warn 한 리터럴 항을 그대로 넣으면 틀린다
$F=AB+C$에서 $C$를 그대로 둘째 단 NAND에 넣으면 $\overline{\overline{AB}\,C}=AB+\overline C$가 됩니다. 둘째 단 NAND의 입력은 모두 “거품을 단 OR”의 입력이라 반전되어 들어가므로, 첫 단 NAND를 거치지 않는 신호는 미리 보수로 바꿔야 합니다.
:::
` },
      { k: '7.3', src: '강의 7 · 슬라이드 4–6', title: 'NOR-NOR와 OR-AND 변환', body: R`
같은 AND-OR 회로를 NOR로 바꾸려면 거품이 맞지 않는 곳이 생깁니다. AND를 NOR로 바꾸려면 **입력**에 거품이 필요한데, 그 거품과 짝이 될 거품이 회로 안에 없기 때문입니다. 강의는 이때의 원칙을 **거품 보존**(conserving bubbles)이라 부릅니다. 새 반전을 하나 넣으면 반드시 그것을 되돌리는 반전을 하나 같이 넣는다는 뜻입니다.

$Z=AB+CD$로 따라가면(그림)
1. 두 AND의 입력에 거품을 달고, 짝으로 입력 쪽에 인버터를 둡니다. 보수 입력 $A',B',C',D'$를 쓸 수 있으면 인버터 대신 그것을 넣습니다. 입력에 거품을 단 AND는 NOR입니다: $AB=\overline{A'+B'}$.
2. OR의 출력에 거품을 달아 NOR로 만들고, 짝으로 출력에 인버터를 붙입니다.

$$Z=\overline{\text{NOR}\big(\text{NOR}(A',B'),\ \text{NOR}(C',D')\big)}$$

:::fig g07NorNor
:::

POS(OR-AND)는 거꾸로입니다. 첫 단이 OR이므로 출력 거품으로 바로 NOR가 되고, 둘째 단 AND는 입력에 거품을 받아 NOR가 됩니다. SOP와 NAND-NAND의 관계를 쌍대로 뒤집은 것입니다.

:::key POS와 NOR-NOR
$$F=S_1S_2\cdots S_m\quad\Longrightarrow\quad F=\overline{\overline{S_1}+\overline{S_2}+\cdots+\overline{S_m}}$$
합항 $S_i$마다 그 리터럴을 받는 NOR를 두고, 그 출력들을 NOR 하나로 모으면 $F$이다. 리터럴 하나뿐인 합항은 보수로 둘째 단에 바로 넣는다.
:::

네 가지 조합을 정리하면 다음과 같습니다.

| 원래 형태 | 목표 | 추가로 필요한 것 |
|---|---|---|
| AND-OR (SOP) | NAND-NAND | 없음 (한 리터럴 항만 보수로) |
| AND-OR (SOP) | NOR-NOR | 모든 입력의 보수, 출력 인버터 |
| OR-AND (POS) | NOR-NOR | 없음 (한 리터럴 항만 보수로) |
| OR-AND (POS) | NAND-NAND | 모든 입력의 보수, 출력 인버터 |

:::ex 예제 1 (강의의 POS 회로)
$G=(A+B)(B+C')(A'+B'+C)$를 NOR-NOR로 구현하세요.
---
첫 단: $R_1=\overline{A+B}$, $R_2=\overline{B+C'}$, $R_3=\overline{A'+B'+C}$. 둘째 단: $G=\overline{R_1+R_2+R_3}=\overline{R_1}\,\overline{R_2}\,\overline{R_3}=(A+B)(B+C')(A'+B'+C)$. 인버터는 필요 없습니다.
:::

:::ex 예제 2 (POS를 NAND로)
$G=(A+B)(C+D)$를 NAND 게이트로 구현하세요.
---
$A+B=\overline{A'B'}=\text{NAND}(A',B')$, $C+D=\text{NAND}(C',D')$. 이 둘의 AND는 NAND 뒤에 인버터입니다. $G=\overline{\text{NAND}\big(\text{NAND}(A',B'),\text{NAND}(C',D')\big)}$. 입력의 보수 네 개와 출력 인버터 하나가 더 듭니다.
:::

:::tip 라이브러리에 맞춰 SOP와 POS를 고르기
NAND가 싼 라이브러리라면 SOP를, NOR가 싼 라이브러리라면 POS를 간략화의 목표로 잡으면 인버터가 덜 듭니다. 카르노 맵에서 1을 묶을지 0을 묶을지[[ch05:5.7|0을 묶으면 보수의 SOP가 나오고, 드모르간 법칙으로 POS가 됩니다.]]를 이 기준으로 정할 수 있습니다.
:::
` },
      { k: '7.4', src: '강의 7 · 슬라이드 7–8', title: '다단 회로의 변환', body: R`
실제 회로는 2단보다 깊은 **다단**(multilevel) 회로가 많습니다. 강의의 예 $F=A(B+CD)+BC'$은 입력에서 출력까지 AND($CD$) → OR($B+CD$) → AND($A\cdot$) → OR($+BC'$)의 네 단입니다. 게이트 이름을 $G_1=CD$, $G_2=BC'$, $G_3=B+G_1$, $G_4=AG_3$, $G_5=G_4+G_2$라 합시다.

:::fig g07Multi
:::

**NAND로.** AND와 OR가 단마다 번갈아 있고 출력 게이트가 OR이면, 2단의 경우를 그대로 되풀이할 수 있습니다. 각 AND의 출력과 다음 OR의 입력에 거품을 한 쌍씩 넣으면 모든 게이트가 NAND가 됩니다. 짝이 없는 거품은 **OR 게이트에 직접 들어가는 입력**에만 남습니다. 여기서는 $G_3$에 바로 들어가는 $B$이므로 그 입력을 $B'$로 바꿉니다.
$$G_3=\overline{\overline{CD}\cdot B'}=CD+B,\qquad F=\overline{\overline{AG_3}\cdot\overline{BC'}}=A(B+CD)+BC'$$

**NOR로.** 이번에는 AND 게이트가 입력에 거품을 받아 NOR가 되고, OR 게이트는 출력에 거품을 달아 NOR가 됩니다. 그러면
- **AND 게이트에 직접 들어가는 입력** $C,D$($G_1$), $A$($G_4$), $B,C'$($G_2$)는 보수로 바뀌어 $C',D',A',B',C$가 되고,
- OR인 $G_3$에 들어가는 $B$는 그대로이며,
- 출력 게이트 $G_5$가 OR이므로 마지막에 $\overline F$가 나와 인버터 하나가 붙습니다.

:::tip 거품은 선마다 센다
게이트를 모두 NAND(또는 NOR)로 다시 그린 뒤, 선마다 양 끝의 거품 수를 셉니다. 짝수면 그대로, 홀수면 인버터(입력선이면 보수 입력)입니다. NAND 변환에서는 OR 게이트에 직접 들어가는 입력이, NOR 변환에서는 AND 게이트에 직접 들어가는 입력이 보수가 된다는 규칙도 이렇게 세어 보면 바로 나옵니다.
:::

:::ex 예제 1
그림 (b)의 NAND 회로에서 $A=1,B=0,C=1,D=1$일 때 각 게이트의 출력을 따라가 $F$를 구하고, 원래 식과 비교하세요.
---
$G_1=\overline{CD}=0$, $G_3=\overline{G_1\cdot B'}=\overline{0\cdot1}=1$, $G_4=\overline{A\cdot G_3}=\overline{1}=0$, $G_2=\overline{B\cdot C'}=\overline{0}=1$, $F=\overline{G_4G_2}=\overline{0\cdot1}=1$. 원래 식 $A(B+CD)+BC'=1\cdot(0+1)+0=1$과 같습니다. 중간 신호는 원래 회로의 보수($G_1$은 $\overline{CD}$, $G_4$는 $\overline{A(B+CD)}$)이거나 그대로($G_3=B+CD$)입니다.
:::
` },
      { k: '7.5', src: '강의 7 · 슬라이드 9', title: '거품 밀기: 단이 섞인 회로', body: R`
AND와 OR가 번갈아 놓이지 않았거나, 한 신호가 여러 게이트로 갈라지는(fanout) 회로에서는 거품이 저절로 짝지어지지 않습니다. 그래도 같은 규칙을 선 하나하나에 적용하면 됩니다.

:::key 거품 보존 규칙
1. 게이트를 원하는 종류로 바꾸려고 거품을 하나 넣으면, 같은 선의 반대쪽 끝에도 거품을 하나 넣어 짝을 맞춘다.
2. 한 선의 두 끝에 거품이 하나씩 있으면 둘을 지운다($\overline{\overline X}=X$).
3. 짝이 맞지 않는 거품이 남은 선에는 인버터를 넣는다. 입력선이라면 입력을 보수로 바꾸면 된다.
4. 갈래가 있는 선은 가지마다 따로 센다. 가지마다 필요한 극성이 다르면 그 가지에만 인버터를 넣는다.
:::

강의의 예는 $F=AX+X'+D$, $X=BC$입니다. OR 게이트의 가운데 입력에는 원래부터 거품($X'$)이 있고, $X$는 위쪽 AND와 OR 두 곳으로 갈라집니다.
1. OR의 **세 입력 모두에** 거품을 둡니다(입력에 거품을 단 OR = NAND). 원래 거품이 있던 가운데 입력은 거품이 둘이 되어 상쇄되므로 $X$가 그대로 들어갑니다. 다른 두 입력의 새 거품은 짝이 필요합니다.
2. 위쪽 AND의 출력에 거품을 달아 NAND로 만들면 OR 윗입력의 거품과 짝이 맞습니다. 입력 $D$의 거품은 입력을 $D'$로 바꿔 해결합니다.
3. $X=BC$의 AND도 NAND로 바꾸려면 출력에 거품이 생기는데, $X$의 두 가지(위쪽 NAND, OR 가운데)는 모두 $X$를 그대로 원합니다. 그래서 거품 하나가 짝 없이 남고, 그 자리에 인버터를 넣습니다.

:::fig g07Mixed
:::

결과는 $X'=\text{NAND}(B,C)$, $X=\overline{X'}$(인버터), $\text{NAND}(A,X)=\overline{AX}$, $F=\text{NAND}(\overline{AX},X,D')$입니다. 마지막 식을 드모르간 법칙으로 풀면 $\overline{\overline{AX}}+\overline X+\overline{D'}=AX+X'+D$로 원래와 같습니다.

:::note 변환은 구조를 바꾸지 않는다
$AX+X'=A+X'$이므로 이 함수는 사실 $F=A+B'+C'+D$입니다. 하지만 거품 밀기는 주어진 구조를 같은 모양의 NAND·NOR 회로로 옮기는 기술 매핑일 뿐, 식을 줄이는 일은 앞 단계(기술 독립 최적화)의 몫입니다. 두 단계를 섞지 않는 것이 큰 설계를 다루는 방식입니다.
:::

:::warn 갈래 선의 거품
$X$처럼 갈라지는 선에서 한 가지에만 거품을 넣어 상쇄했다고 다른 가지도 바뀐 것은 아닙니다. 게이트 출력에 넣은 거품은 **모든 가지**에 영향을 주므로, 가지마다 받는 쪽 끝의 거품을 세어 짝을 확인해야 합니다.
:::
` },
      { k: '7.6', src: '강의 7 · 슬라이드 10', title: 'NOR 망으로 바꾸고 트랜지스터 세기', body: R`
변환의 이득은 트랜지스터 수로 확인합니다. 강의의 회로는 $P=a+b$, $Q=c+P$, $Z=Q\,P'\,d$입니다. OR 두 개, 인버터 하나, 3입력 AND 하나로 되어 있고 CMOS 트랜지스터 수는
$$6\times2+2\times1+8\times1=22$$
입니다(OR2 6개, 인버터 2개, AND3 8개).

:::fig g07NorBox
:::

**NOR 망으로 바꾸기.**
1. AND3의 세 입력에 거품을 둡니다. 입력에 거품을 단 AND는 NOR3입니다. 이 묶음(강의의 box-A)에 드모르간 법칙을 쓰는 단계입니다.
2. 윗입력의 거품은 $Q$를 만드는 OR2의 출력 거품과 짝지어 그 OR2를 NOR2로 만듭니다.
3. 가운데 입력의 거품은 원래 있던 인버터와 만나 **둘 다 사라집니다**. $P$가 NOR3에 그대로 들어갑니다.
4. 아랫입력 $d$의 거품은 짝이 없으므로 인버터가 됩니다.
5. $P$를 만드는 OR2도 NOR2로 바꾸면 출력이 $P'$이 되는데, $P$의 두 가지(NOR2, NOR3)는 모두 $P$를 원하므로 인버터 하나로 되돌립니다.

$$Z=\text{NOR3}\big(\text{NOR2}(c,P),\ P,\ d'\big),\qquad P=\overline{\text{NOR2}(a,b)}$$
트랜지스터 수는 $4\times2+6\times1+2\times2=18$개로 22개보다 4개 적습니다.

:::ex 예제 1
NOR3 식을 드모르간 법칙으로 풀어 원래 회로와 같은지 확인하세요.
---
$\text{NOR3}(\overline Q,P,d')=\overline{\overline Q+P+d'}=Q\,\overline P\,d$이고, $\text{NOR2}(c,P)=\overline{c+P}=\overline Q$이므로 $Z=Q\,P'\,d$로 원래와 같습니다. $P$는 NOR2 뒤의 인버터가 $\overline{\overline{a+b}}=a+b$로 되돌립니다.
:::

:::warn 인버터를 없애는 것이 목표다
변환 중에 인버터가 생기는 것은 피할 수 없지만, 원래 있던 인버터를 거품과 짝지어 **지우는** 것이 이득의 핵심입니다. 위에서 원래의 인버터(2개)와 AND3·OR2 속의 인버터들이 사라지고, 새 인버터 두 개만 남았습니다.
:::
` },
      { k: '7.7', src: '강의 7 · 슬라이드 11, 13', title: '팬인 분해와 AOI 게이트', body: R`
라이브러리에 2입력 게이트만 있거나 3입력 게이트가 너무 느리면, 큰 팬인(fan-in) 게이트를 작은 게이트로 나눠야 합니다. NAND·NOR는 AND·OR와 달리 **결합 법칙이 성립하지 않으므로** 그냥 두 개를 이으면 안 됩니다.

:::key NOR3의 분해
$$\overline{x+y+z}=\overline{\big(\overline{\overline{x+y}}\big)+z}=\text{NOR}\big(\text{INV}(\text{NOR}(x,y)),\,z\big)$$
첫 NOR의 출력 거품을 인버터로 지워야 하고, **가장 늦게 도착하는 신호**를 마지막 NOR에 바로 넣으면 출력이 가장 빨리 정해진다. NAND도 같다: $\overline{xyz}=\text{NAND}\big(\text{INV}(\text{NAND}(x,y)),\,z\big)$.
:::

:::fig g07Decomp
:::

강의는 앞 절의 NOR3을 2입력 NOR로 나누는 세 가지를 비교합니다.
- **틀린 분해** $\text{NOR}(\text{NOR}(x,y),z)=\overline{\overline{x+y}+z}=(x+y)\,\overline z$: 논리가 바뀝니다.
- **맞지만 느린 분해**: 인버터를 넣었지만, 늦게 오는 신호(앞 절의 $\overline Q$는 NOR2 → 인버터 → NOR2를 지나 가장 늦습니다)를 첫 NOR에 넣었습니다.
- **가장 좋은 분해**: 일찍 오는 두 신호를 첫 NOR와 인버터에 넣고, 늦은 신호는 마지막 NOR에 바로 넣습니다.

:::ex 예제 1 (도착 시각)
$x,y$는 시각 0, $z$는 시각 3에 도착하고, NOR와 인버터의 지연은 각각 1이다. 그림 (c)와 (d)의 출력 시각을 구하세요.
---
(c) $\text{NOR}(x,z)$는 $\max(0,3)+1=4$, 인버터 5, 마지막 NOR는 $\max(5,0)+1=6$. (d) $\text{NOR}(x,y)$는 1, 인버터 2, 마지막 NOR는 $\max(2,3)+1=4$. 같은 게이트 세 개로 2만큼 빨라졌습니다.
:::

**AOI 게이트.** CMOS에서는 AND와 OR와 NOT을 한 단으로 합친 **복합 게이트**를 만들 수 있습니다. 강의 문제의 **2×2 AOI**(AND-OR-Invert)는 두 개의 2입력 AND를 OR하고 반전한 $\overline{AB+CD}$이고, **3×2 AOI**는 두 개의 3입력 AND를 쓴 $\overline{ABC+DEF}$입니다. 2×2 AOI는 트랜지스터 8개로 만들어집니다(보충). 그래서 $AB+CD$는 2×2 AOI 뒤에 인버터를 붙여 10개로 만들 수 있어, NAND-NAND(NAND2 셋, 12개)보다 쌉니다.

:::warn NAND·NOR는 결합 법칙이 없다
$\text{NAND}(\text{NAND}(x,y),z)$는 $\overline{xyz}$가 아니라 $xy+\overline z$입니다. 게이트를 나누거나 합칠 때는 언제나 거품을 세어 확인하세요.
:::
` },
    ],
    problems: [
      { sec: '7.1', type: 'mc', lv: 1, q: R`NAND 게이트만으로 모든 불 함수를 만들 수 있는 이유로 옳은 것은?`,
        choices: [R`NAND로 NOT과 AND(따라서 OR)를 만들 수 있고, 이것들로 모든 SOP를 쓸 수 있기 때문`, R`NAND가 CMOS에서 가장 빠른 게이트이기 때문`, R`NAND와 AND는 같은 함수이기 때문`, R`NAND는 결합 법칙이 성립하기 때문`], ans: 0,
        sol: R`$\overline A=\text{NAND}(A,A)$, $AB=\overline{\text{NAND}(A,B)}$, $A+B=\text{NAND}(\overline A,\overline B)$이므로 NOT·AND·OR를 모두 만들 수 있고, 모든 함수는 SOP로 쓸 수 있습니다. NAND에는 결합 법칙이 성립하지 않습니다.` },
      { sec: '7.1', type: 'num', lv: 1, q: R`CMOS로 3입력 AND 게이트를 만들 때(3입력 NAND 뒤에 인버터) 트랜지스터는 몇 개인가?`, ans: '8', ansTex: R`8`,
        sol: R`NAND3은 직렬 nMOS 3개와 병렬 pMOS 3개로 6개, 인버터가 2개이므로 8개입니다.` },
      { sec: '7.1', type: 'num', lv: 2, q: R`2입력 NAND 게이트만으로 $A\oplus B$를 만들려면 게이트가 최소 몇 개 필요한가?`, ans: '4', ansTex: R`4`,
        sol: R`$N_1=\overline{AB}$, $N_2=\overline{AN_1}$, $N_3=\overline{BN_1}$, $F=\overline{N_2N_3}=A\oplus B$로 4개입니다. 세 개 이하로 이을 수 있는 모든 연결을 따져 보면 XOR가 나오지 않으므로 4가 최소입니다.` },
      { sec: '7.2', type: 'mc', lv: 2, q: R`$F=AB+C'D$를 NAND-NAND로 바르게 구현한 것은?`,
        choices: [R`$\overline{\overline{AB}\cdot\overline{C'D}}$`, R`$\overline{\overline{A'B'}\cdot\overline{CD'}}$`, R`$\overline{\overline{A+B}+\overline{C'+D}}$`, R`$\overline{AB\cdot C'D}$`], ans: 0,
        sol: R`첫 단 NAND가 곱항마다 $\overline{AB}$, $\overline{C'D}$를 만들고 둘째 단 NAND가 $\overline{\overline{AB}\cdot\overline{C'D}}=AB+C'D$를 만듭니다. 셋째는 NOR-NOR로 $(A+B)(C'+D)$, 넷째는 $\overline{ABC'D}$입니다.` },
      { sec: '7.2', type: 'num', lv: 2, q: R`$F=AB+C$를 2입력 NAND 게이트만으로 만든다. 입력의 보수는 주어지지 않아 인버터도 NAND로 만들어야 한다. NAND 게이트는 몇 개 필요한가?`, ans: '3', ansTex: R`3`,
        sol: R`$N_1=\overline{AB}$, $N_2=\text{NAND}(C,C)=\overline C$, $F=\overline{N_1N_2}=AB+C$로 3개입니다. 한 리터럴 항 $C$는 둘째 단에 보수로 들어가야 하기 때문에 인버터 몫의 NAND가 하나 필요합니다.` },
      { sec: '7.3', type: 'mc', lv: 2, q: R`$G=(A+B)(C+D)$를 인버터 없이 게이트 두 단으로 구현할 수 있는 것은?`,
        choices: [R`NOR-NOR: $\text{NOR}(\text{NOR}(A,B),\text{NOR}(C,D))$`, R`NAND-NAND: $\text{NAND}(\text{NAND}(A,B),\text{NAND}(C,D))$`, R`NOR-NAND: $\text{NAND}(\text{NOR}(A,B),\text{NOR}(C,D))$`, R`NAND-NOR: $\text{NOR}(\text{NAND}(A,B),\text{NAND}(C,D))$`], ans: 0,
        sol: R`POS는 NOR-NOR와 짝입니다. $\text{NOR}(\overline{A+B},\overline{C+D})=(A+B)(C+D)$. 둘째는 $AB+CD$, 셋째는 $A+B+C+D$, 넷째는 $ABCD$입니다.` },
      { sec: '7.3', type: 'num', lv: 2, q: R`$Z=AB+CD$를 2입력 NOR 게이트만으로 만든다. 입력의 보수는 주어지지 않아 인버터도 NOR로 만든다. 7.3의 절차(첫 단 NOR에 보수 입력, 출력 인버터)를 따르면 NOR 게이트는 몇 개인가?`, ans: '8', ansTex: R`8`,
        sol: R`입력 보수 $A',B',C',D'$에 4개, 첫 단 $\text{NOR}(A',B')$, $\text{NOR}(C',D')$에 2개, 둘째 단 NOR 1개, 출력 인버터 1개로 8개입니다. NAND-NAND로는 3개면 되므로, SOP는 NAND 라이브러리와 잘 맞습니다.` },
      { sec: '7.4', type: 'num', lv: 2, q: R`7.4 그림 (c)의 NOR 회로에서 입력 $C'$이 출력 $F$까지 지나는 게이트(인버터 포함)는 몇 개인가?`, ans: '5', ansTex: R`5`,
        sol: R`$C'\to G_1\to G_3\to G_4\to G_5\to$ 출력 인버터로 5개입니다. 원래 회로(4단)보다 인버터 하나만큼 깊어졌습니다.` },
      { sec: '7.4', type: 'open', lv: 3, q: R`다단 회로 $F=(AB+C)D+E$(게이트 순서: AND $AB$ → OR $+C$ → AND $\cdot D$ → OR $+E$)를 2입력 NAND 게이트만의 회로로 바꾸세요. 보수로 바꿔야 하는 입력을 밝히고, 결과 회로가 원래 식과 같음을 보이세요.`,
        sol: R`AND와 OR가 번갈아 있고 출력 게이트가 OR이므로 모든 게이트를 NAND로 바꿀 수 있습니다. OR 게이트에 직접 들어가는 입력 $C$와 $E$만 보수로 바꿉니다.
$$N_1=\overline{AB},\quad N_2=\overline{N_1\,C'},\quad N_3=\overline{N_2\,D},\quad F=\overline{N_3\,E'}$$
확인: $N_2=\overline{N_1}+C=AB+C$, $N_3=\overline{(AB+C)D}$, $F=\overline{N_3}+E=(AB+C)D+E$. NAND 4개와 보수 입력 $C'$, $E'$로 끝납니다.`,
        rubric: R`- 모든 게이트를 NAND로 바꿀 수 있는 이유(번갈아 놓인 단, 출력이 OR)를 말함 (3점)
- 보수 입력 $C'$, $E'$를 바르게 찾음 (3점)
- 드모르간 법칙으로 결과가 원래 식과 같음을 단계별로 보임 (4점)` },
      { sec: '7.5', type: 'mc', lv: 2, q: R`거품 밀기에서 한 선의 양 끝에 거품이 하나씩 있다. 어떻게 하는가?`,
        choices: [R`두 거품을 지운다`, R`인버터 두 개로 바꾼다`, R`그 선을 끊는다`, R`양 끝 게이트를 AND로 바꾼다`], ans: 0,
        sol: R`한 선의 두 반전은 $\overline{\overline X}=X$로 상쇄되므로 둘 다 지웁니다. 거품 보존 규칙의 둘째 항목입니다.` },
      { sec: '7.5', type: 'num', lv: 2, q: R`7.5의 결과 회로에서, 입력 $D'$을 만드는 인버터까지 포함하면 인버터는 몇 개 필요한가? (입력의 보수는 주어지지 않는다고 하자)`, ans: '2', ansTex: R`2`,
        sol: R`$X'=\text{NAND}(B,C)$를 $X$로 되돌리는 인버터 1개와 $D$를 $D'$로 바꾸는 인버터 1개로 2개입니다.` },
      { sec: '7.6', type: 'num', lv: 2, q: R`$Z=(A+B)\,C$를 OR2와 AND2로 만들면 CMOS 트랜지스터가 12개다. NOR 게이트와 인버터로 바꾸면 몇 개가 되는가? (입력의 보수는 인버터로 만든다)`, ans: '10', ansTex: R`10`,
        sol: R`$Z=\text{NOR}\big(\text{NOR}(A,B),\ C'\big)=\overline{\overline{A+B}+C'}=(A+B)C$입니다. NOR2 두 개(8개)와 $C'$를 만드는 인버터 하나(2개)로 10개입니다.` },
      { sec: '7.6', type: 'open', lv: 3, q: R`$X=A+B$, $Y=CD$이고 출력이 $F=XY+E$, $G=E'X$, $H=EY$인 회로(OR 1개, AND 4개, OR 1개)가 있다. 거품을 짝지어 모든 게이트를 2입력 NOR로 바꾸고, 필요한 인버터를 모두 찾으세요. 입력의 보수는 주어지지 않는다. (강의 문제 2)`,
        sol: R`게이트마다 바꾸고 선마다 거품을 셉니다.
- $X$의 OR → NOR: 출력이 $X'$. $X$를 받는 두 AND($XY$, $G$)는 NOR로 바뀌며 입력에 거품을 받으므로 $X'$을 그대로 받으면 됩니다. 인버터 없음.
- $Y$의 AND → NOR: 입력에 거품이 생기므로 $C'$, $D'$ 인버터 2개. 출력은 $Y$인데, $Y$를 받는 두 AND($XY$, $H$)도 NOR가 되어 $Y'$을 원하므로 인버터 1개.
- $XY$의 AND → $\text{NOR}(X',Y')=XY$.
- $F$의 OR → NOR 뒤에 인버터 1개: $F=\overline{\text{NOR}(XY,E)}$.
- $G=E'X$ → $\text{NOR}(E,X')$: 원래의 $E'$ 거품과 새 거품이 상쇄되어 $E$를 그대로 받습니다.
- $H=EY$ → $\text{NOR}(E',Y')$: $E'$ 인버터 1개.

결과는 2입력 NOR 6개와 인버터 5개($C'$, $D'$, $Y'$, $E'$, $F$ 출력)입니다. 확인: $\text{NOR}(E,X')=\overline E\,X$, $\text{NOR}(E',Y')=EY$, $\overline{\text{NOR}(\text{NOR}(X',Y'),E)}=XY+E$.`,
        rubric: R`- 각 게이트를 NOR로 바꾸고 선마다 거품 짝을 확인함 (4점)
- $X'$은 인버터 없이 쓰이고 $G$의 $E'$ 거품이 상쇄됨을 지적함 (2점)
- 인버터 다섯 개의 위치를 모두 찾음 (2점)
- 세 출력이 원래 식과 같음을 확인함 (2점)` },
      { sec: '7.7', type: 'mc', lv: 2, q: R`3입력 NOR $\overline{x+y+z}$를 2입력 NOR로 바르게 나눈 것은?`,
        choices: [R`$\text{NOR}\big(\text{INV}(\text{NOR}(x,y)),\,z\big)$`, R`$\text{NOR}\big(\text{NOR}(x,y),\,z\big)$`, R`$\text{INV}\big(\text{NOR}(\text{NOR}(x,y),\,z)\big)$`, R`$\text{NOR}\big(\text{NOR}(x,y),\,\text{NOR}(y,z)\big)$`], ans: 0,
        sol: R`$\text{INV}(\text{NOR}(x,y))=x+y$이므로 첫째는 $\overline{x+y+z}$입니다. 둘째는 $(x+y)\overline z$, 셋째는 그 보수 $\overline{x+y}+z$, 넷째는 $(x+y)(y+z)=y+xz$입니다.` },
      { sec: '7.7', type: 'num', lv: 2, q: R`$x$는 시각 0, $y$는 시각 2, $z$는 시각 5에 도착한다. NOR와 인버터의 지연이 모두 1일 때, $\overline{x+y+z}$를 NOR–인버터–NOR로 나눈 회로의 출력이 가장 빨리 정해지는 시각은?`, ans: '6', ansTex: R`6`,
        sol: R`가장 늦은 $z$를 마지막 NOR에 넣습니다. $\text{NOR}(x,y)$는 $\max(0,2)+1=3$, 인버터 4, 마지막 NOR는 $\max(4,5)+1=6$입니다. $z$를 첫 NOR에 넣으면 $6\to7\to8$로 8이 됩니다.` },
      { sec: '7.7', type: 'open', lv: 2, q: R`(a) 2×2 AOI 게이트와 3×2 AOI 게이트의 출력을 불 식으로 쓰세요. (b) 2×2 AOI 하나와 인버터 하나로 $F=AB+CD$를 만들고, CMOS 트랜지스터 수를 NAND-NAND 구현과 비교하세요(2×2 AOI는 8개). (강의 문제 1)`,
        sol: R`(a) 2×2 AOI는 2입력 AND 두 개를 OR하고 반전: $\overline{AB+CD}$. 3×2 AOI는 3입력 AND 두 개: $\overline{ABC+DEF}$.
(b) $F=\overline{\text{AOI22}(A,B,C,D)}$이므로 AOI22 뒤에 인버터를 붙입니다. 트랜지스터는 $8+2=10$개입니다. NAND-NAND는 $\text{NAND}(\text{NAND}(A,B),\text{NAND}(C,D))$로 NAND2 세 개, $4\times3=12$개입니다. 반전된 출력 $\overline F$를 그대로 쓸 수 있는 곳이라면 AOI22 하나(8개)로 끝납니다.` },
    ],
  });
  EM.proofs.push(
    { ch: 'ch07', id: 'u07-demorgan', title: '드모르간 법칙과 게이트 등가', keys: ['드모르간 법칙과 게이트 등가'], tags: "De Morgan bubble NAND NOR equivalence 드모르간 거품 게이트 등가",
      stmt: R`$\overline{AB}=\overline A+\overline B$, $\overline{A+B}=\overline A\,\overline B$. 따라서 NAND는 입력에 거품을 단 OR, NOR는 입력에 거품을 단 AND와 같다.`,
      body: R`두 변수의 네 경우를 모두 확인합니다.

| $A$ | $B$ | $\overline{AB}$ | $\overline A+\overline B$ | $\overline{A+B}$ | $\overline A\,\overline B$ |
|---|---|---|---|---|---|
| 0 | 0 | 1 | 1 | 1 | 1 |
| 0 | 1 | 1 | 1 | 0 | 0 |
| 1 | 0 | 1 | 1 | 0 | 0 |
| 1 | 1 | 0 | 0 | 0 | 0 |

첫 등식의 좌변은 NAND의 출력이고, 우변은 입력 $A$, $B$를 각각 반전(거품)한 뒤 OR한 것입니다. 둘째 등식의 좌변은 NOR, 우변은 입력을 반전한 뒤 AND한 것입니다.

$n$입력으로는 귀납법을 씁니다. $\overline{A_1\cdots A_n}=\overline{(A_1\cdots A_{n-1})A_n}=\overline{A_1\cdots A_{n-1}}+\overline{A_n}=\overline{A_1}+\cdots+\overline{A_n}$이고 NOR도 같습니다. 양변의 보수를 취하면 AND = 입력에 거품을 단 NOR, OR = 입력에 거품을 단 NAND도 나옵니다.` },
    { ch: 'ch07', id: 'u07-universal', title: 'NAND와 NOR의 완전성', keys: ['NAND와 NOR의 완전성'], tags: 'functional completeness universal gate NAND NOR 완전성 범용 게이트',
      stmt: R`모든 불 함수는 NAND 게이트만으로, 또 NOR 게이트만으로 만들 수 있다.`,
      body: R`모든 불 함수는 정규 SOP(민텀의 합)로 쓸 수 있으므로 NOT, AND, OR 세 가지로 만들 수 있습니다[[ch04|2단 논리: 모든 함수는 민텀의 합으로 쓸 수 있습니다.]]. 따라서 이 셋을 NAND만으로 만들면 충분합니다.
- NOT: $\text{NAND}(A,A)=\overline{AA}=\overline A$.
- AND: $\text{NAND}(\text{NAND}(A,B),\text{NAND}(A,B))=\overline{\overline{AB}}=AB$.
- OR: $\text{NAND}(\text{NAND}(A,A),\text{NAND}(B,B))=\overline{\overline A\,\overline B}=A+B$(드모르간 법칙).

NOR는 쌍대로 $\text{NOR}(A,A)=\overline A$, $\text{NOR}(\overline A,\overline B)=AB$, $\overline{\text{NOR}(A,B)}=A+B$입니다. 여러 입력의 AND·OR는 2입력 게이트를 이어 만들면 됩니다.

반대로 AND와 OR만으로는 완전하지 않습니다. AND와 OR로 만든 회로는 입력이 0에서 1로 바뀔 때 출력이 1에서 0으로 바뀔 수 없는 단조 함수만 만들기 때문에 NOT을 만들 수 없습니다.` },
    { ch: 'ch07', id: 'u07-sop-nand', title: 'SOP와 NAND-NAND의 등가', keys: ['SOP와 NAND-NAND'], tags: 'two-level NAND-NAND SOP sum of products 2단 NAND 변환',
      stmt: R`$P_1+\cdots+P_m=\overline{\overline{P_1}\cdots\overline{P_m}}$이므로 모든 SOP는 첫 단 NAND(곱항마다), 둘째 단 NAND 하나로 구현된다.`,
      body: R`$X=P_1+\cdots+P_m$의 이중 부정 $X=\overline{\overline X}$에 드모르간 법칙 $\overline{P_1+\cdots+P_m}=\overline{P_1}\cdots\overline{P_m}$을 쓰면
$$X=\overline{\overline{P_1}\;\overline{P_2}\cdots\overline{P_m}}$$
입니다. 곱항 $P_i=\ell_1\cdots\ell_r$의 보수 $\overline{P_i}$는 리터럴 $\ell_1,\dots,\ell_r$을 받는 NAND의 출력이고, 바깥의 $\overline{(\cdots)}$는 그 출력들을 받는 NAND입니다.

곱항이 리터럴 하나 $\ell$뿐이면 $\overline{P_i}=\overline\ell$이므로 첫 단 게이트 없이 $\overline\ell$을 둘째 단에 넣습니다. 그림으로 보면 첫 단 출력의 거품과 둘째 단 입력의 거품(NAND = 입력에 거품을 단 OR)이 한 선 위에서 짝을 이루어 상쇄되므로, AND-OR와 같은 함수가 됩니다.` },
    { ch: 'ch07', id: 'u07-pos-nor', title: 'POS와 NOR-NOR의 등가', keys: ['POS와 NOR-NOR'], tags: 'two-level NOR-NOR POS product of sums duality 쌍대 NOR 변환',
      stmt: R`$S_1\cdots S_m=\overline{\overline{S_1}+\cdots+\overline{S_m}}$이므로 모든 POS는 첫 단 NOR(합항마다), 둘째 단 NOR 하나로 구현된다.`,
      body: R`SOP와 NAND-NAND의 등가[[ch07:7.2|SOP와 NAND-NAND: 곱항마다 NAND, 그 출력을 NAND 하나로 모읍니다.]]의 쌍대입니다. $Y=S_1\cdots S_m$에서 $Y=\overline{\overline Y}$이고 드모르간 법칙으로 $\overline{S_1\cdots S_m}=\overline{S_1}+\cdots+\overline{S_m}$이므로
$$Y=\overline{\overline{S_1}+\cdots+\overline{S_m}}$$
합항 $S_i=\ell_1+\cdots+\ell_r$의 보수 $\overline{S_i}$는 그 리터럴을 받는 NOR의 출력이고, 바깥은 NOR입니다. 리터럴 하나뿐인 합항은 $\overline\ell$을 둘째 단에 바로 넣습니다.

반대로 SOP를 NOR로 만들면 곱항 $P_i=\ell_1\cdots\ell_r=\overline{\overline{\ell_1}+\cdots+\overline{\ell_r}}$이라 모든 리터럴이 보수로 필요하고, 둘째 단 NOR는 $\overline{P_1+\cdots+P_m}$을 내므로 출력 인버터가 필요합니다. 7.3의 표에서 “추가로 필요한 것”이 나오는 이유입니다.` },
    { ch: 'ch07', id: 'u07-bubble', title: '거품 보존 규칙이 논리를 바꾸지 않는 이유', keys: ['거품 보존 규칙'], tags: 'bubble pushing conserving bubbles inverter pair 거품 밀기 거품 보존 인버터',
      stmt: R`선의 양 끝에 넣은 거품 한 쌍, 그리고 게이트를 드모르간 등가로 다시 그리는 일은 회로의 함수를 바꾸지 않는다. 짝이 없는 거품을 인버터로 실현하면 원래 회로와 같은 함수가 된다.`,
      body: R`회로를 게이트와 선의 그래프로 보고, 각 선이 나르는 함수를 생각합니다.

**거품 한 쌍.** 선의 보내는 끝에 거품을 넣으면 그 선은 $\overline s$를 나르고, 받는 끝의 거품이 다시 반전해 게이트는 $\overline{\overline s}=s$를 받습니다. 받는 게이트가 보는 값이 그대로이므로 회로 전체의 함수도 그대로입니다. 선이 여러 가지로 갈라지면 보내는 끝의 거품은 모든 가지에 영향을 주므로, 가지마다 받는 끝에 거품이 하나씩 있을 때만 이 논증이 성립합니다(규칙 4).

**게이트 다시 그리기.** 드모르간 등가[[ch07:7.1|NAND = 입력에 거품을 단 OR, NOR = 입력에 거품을 단 AND.]]는 같은 함수를 두 가지로 그린 것이므로, “AND + 출력 거품”을 NAND로, “OR + 입력 거품”을 NAND로 바꾸어 불러도 함수는 같습니다.

**남은 거품.** 짝을 맞출 수 없어 선에 거품이 하나만 남으면 그 선은 반전을 하나 더 나르게 됩니다. 그 자리에 인버터를 넣으면 그 반전이 실제로 일어나고, 회로는 거품을 넣기 전과 같은 함수입니다. 입력선이면 인버터 대신 보수 입력을 쓰는 것과 같습니다.

세 가지 조작이 모두 함수를 보존하므로, 이들을 몇 번 섞어 써도 결과 회로는 원래 회로와 같은 함수입니다.` },
    { ch: 'ch07', id: 'u07-nor3', title: '3입력 NOR의 분해', keys: ['NOR3의 분해'], tags: 'fan-in decomposition NOR3 NOR2 arrival time critical path 팬인 분해 도착 시각',
      stmt: R`$\overline{x+y+z}=\text{NOR}(\text{INV}(\text{NOR}(x,y)),z)$이고, 가장 늦게 오는 신호를 마지막 NOR에 넣을 때 출력 시각이 가장 이르다.`,
      body: R`$\text{INV}(\text{NOR}(x,y))=\overline{\overline{x+y}}=x+y$이고 OR는 결합 법칙이 성립하므로
$$\text{NOR}(x+y,\,z)=\overline{(x+y)+z}=\overline{x+y+z}$$
입니다. 인버터를 빼면 $\text{NOR}(\overline{x+y},z)=\overline{\overline{x+y}+z}=(x+y)\,\overline z$로 다른 함수가 됩니다.

**지연.** 게이트 지연을 $d_N$(NOR), $d_I$(인버터), 세 신호의 도착 시각을 $t_1\le t_2\le t_3$이라 합시다. 첫 NOR에 들어가는 두 신호를 $\{a,b\}$, 마지막 NOR에 바로 들어가는 신호를 $c$라 하면 출력 시각은
$$T=\max\big(\max(t_a,t_b)+d_N+d_I,\ t_c\big)+d_N$$
입니다. $c$가 가장 늦은 신호($t_c=t_3$)이면 $\max(t_a,t_b)=t_2$이고, 다른 선택이면 $\max(t_a,t_b)=t_3$입니다. $\max(t_2+d_N+d_I,\,t_3)\le t_3+d_N+d_I$이므로 늦은 신호를 마지막에 넣는 선택의 $T$가 가장 작습니다(같을 수는 있어도 더 크지 않습니다). NAND의 분해도 같은 논증입니다.` },
  );
})();
