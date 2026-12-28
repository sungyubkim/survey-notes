# 인수인계: deck-html, Multilingual / 한국어 post-training 데이터(번역 SFT에서 2026년 사고 언어와 혼합 recipe까지)

## 산출물

- 종류: deck-html
- 저장 경로: 이 brief와 같은 폴더(`series/data/decks/13-multilingual/`)에 `deck.src.js`, `deck.js`, `deck.html`, 렌더 묶음 `render/`를 둡니다. deck 제목은 "Multilingual Post-Training Data", 날짜는 2026-12-22입니다.
- 독자: 사용자 본인. LLM post-training 연구자이고 한국어 모델 recipe에 관심이 큽니다. 발표 없이 혼자 넘겨 보는 학습용 레퍼런스입니다.
  - 이미 아는 것: 앞 deck들의 서사 표기, 축 띠, 변화 장, 통제 비교를 읽는 법을 압니다. MGSM과 language consistency도 압니다.
  - 이 deck에서 익힐 것: 다국어 post-training 데이터가 무엇을 두고 경쟁했는지입니다. 경쟁 지점은 세 가지입니다. 목표 언어 데이터를 번역할지, 원어로 쓸지, 원어 grounded로 합성할지. 언어당 얼마나 넣을지. reasoning을 어느 언어로 생각하게 할지.
- goal:
  1. 계보도를 따라 흐름을 설명할 수 있다. 출발점(번역 SFT, Pinch, Aya Dataset)에서 teacher·합성과 다국어 preference 갈래(Multilingual Arbitrage, RLHF Can Speak Many Languages)를 거쳐, 원어 grounded 합성(UPDESH), 사고 언어 노드들, 혼합 recipe(Multilingual Bridges)까지 이어진다. 각 화살표마다 무엇이 막혀 다음으로 넘어갔는지 말할 수 있다. 사고 언어 노드(Long CoT Across Languages, Yi-Sang, M-Thinker, KORMo, ReasonXL)는 서로 인용하지 않으므로 병렬 노드로 둔다.
  2. 핵심 데이터마다 ①②④⑤를 말하고, 6개 차별점 축 중 어느 것을 팠는지 말할 수 있다. 축은 데이터 출처(번역·원어·원어 grounded 합성), 언어 커버리지와 언어당 양, teacher 선택, 사고 언어, 신호 종류, 문화·지역 grounding이다.
  3. 통념을 뒤집은 결과를 조건과 함께 말할 수 있다. 통념은 "언어마다 reasoning 데이터가 있어야 그 언어로 생각한다"는 것이다. Bridges에서는 reasoning 데이터가 없는 언어도 MGSM 목표 언어 사고 비율이 46%에서 89%로 올랐다. "영어로 생각하고 목표 언어로 답하는 쪽이 낫다"는 통념은 Long CoT와 Yi-Sang 원문이 뒤집지 않고 오히려 지지한다는 점도 말할 수 있다.
  4. 한국어 post-training 데이터의 현황을 답할 수 있다. 공개 데이터는 Yi-Sang과 KORMo다. 국내 기술 보고서 가운데 HyperCLOVA X THINK, A.X K1, K-EXAONE·EXAONE 4.0, Mi:dm 2.0, Solar Open이 한국어 데이터를 어떻게 만들었는지 정리할 수 있다.
- 결론:
  - 출발점은 영어 instruction을 기계 번역한 세트였다(KoAlpaca 등).
  - 2024년 Aya 계열이 방향을 바꿨다. 원어 화자가 쓴 데이터, 여러 teacher 중 언어별로 고르는 합성(Arbitrage), 다국어 preference가 이 시기에 나왔다. 이어 원어 문서에 grounded한 합성(UPDESH)이 번역의 대안으로 나왔다.
  - 2025~2026년 표준 recipe는 영어 reasoning 데이터를 뼈대로 두고 목표 언어 데이터를 적게 섞은 뒤, RL 단계에서 language-consistency reward로 응답 언어를 고정한다.
  - 한국어 공개 reasoning 데이터는 Yi-Sang과 KORMo가 대표다. 국내 대형 모델은 한국어 데이터를 자체 구축하고 공개하지 않는다.
- 함께 넘길 대상: 목적은 정보 전달(본인 학습용 레퍼런스)

### 구성 지침

- 시리즈 공통 원칙 `series/data/decks/PRINCIPLES.md`를 모두 따르되, "## 논문 서사" 절을 우선합니다.
- 구성 예시는 `../11-long-context/`와 `../10-instruction-following/`입니다. `flowC`는 07에서 고친 판을 씁니다.
- 축 띠는 6칸이고 칸 이름은 출처·커버리지·teacher·사고언어·신호·문화입니다.
- 동기 장은 독립 장으로 나눕니다. 셋 다 같은 한국어 장난감 문항 하나로 보입니다.
  - ① 번역 데이터의 어색함과 문화 불일치: 영어 문항을 번역하면 한국 맥락이 맞지 않는 예를 보입니다.
  - ② 영어로 생각하고 한국어로 답할지, 한국어로 생각할지: 사고 언어 선택을 보입니다.
  - ③ 언어당 데이터 양과 언어 혼동: 응답이 중간에 영어로 바뀌는 예를 보입니다.
- 계보도는 narrative.md의 제안을 따릅니다.
  - teacher·합성과 다국어 preference는 한 갈래로 묶습니다(Cohere 2024).
  - 사고 언어 노드는 화살표 없는 병렬 노드로 두고, 노드마다 외부 출처 라벨을 붙입니다.
  - 한국어 공개 데이터(Yi-Sang, KORMo)는 갈래가 아니라 노드에 붙이는 "한국어" 배지로 표시합니다.
  - 사고 언어 묶음은 파란색으로 칠합니다.
- 단독 장은 추천 후보인 Building Multilingual Bridges 하나만 둡니다(사용자 방침: 추천만). 조건부 후보는 해당 논문 장에 단서와 함께 둡니다.
  - Pinch: 수치가 그림에만 있습니다.
  - Long CoT의 번역 trace 대 증류 trace: 두 데이터는 정답 보장 여부도 다릅니다.
  - 번역 대 원어 통제 비교: 탈락 후보 Chen et al.에만 있습니다. 동기 ①에 "통제 비교는 탈락 후보 논문에만 있음"이라는 단서와 함께 한 줄로 둡니다.
- 국내 기술 보고서 채택 현황은 narrative.md 제안대로 표 1장과 규모 막대 1장으로 만듭니다. 보고서가 한국어 데이터를 공개하지 않았다면 "비공개"로 표시합니다.
- 장 구성은 narrative.md의 장 구성 제안을 기본으로 합니다(41장 안팎).
- 범위 밖은 한 줄 안내로 넘깁니다. 일반 SFT는 09, preference 일반론은 14, 혼합 비율 일반론은 17 deck입니다.

## 사실

경로 약어: R = `../../research/13-multilingual.md`(조사 파일), N = `./narrative.md`(서사 표, 2026-12-22 원문 대조)

| 사실 | 값과 조건 | 얻은 방법 |
|---|---|---|
| 결론·범위·차별점 축 | R의 결론·범위·축 절 | R |
| 핵심 논문 ①②④⑤ | N 1절. 근거 없는 칸은 0입니다. Pinch와 KORMo는 "원문은 앞 데이터 한계를 밝히지 않음", Aya Dataset과 KORMo의 ④는 "통제 비교 없음"입니다 | N, arXiv HTML |
| 계보 연결 | N 계보 절의 갈래, 병렬 노드, 배지 | N |
| Bridges 단독 장 | reasoning 데이터가 없는 언어의 MGSM 목표 언어 사고 비율이 46%에서 89%로 오름 | N 3절, arXiv |
| 핵심 논문 규모·파이프라인 | R의 핵심 표와 상세. 단 N이 지적한 R 오류 29곳은 N을 따릅니다. 예: ReasonXL 합계는 53.85B입니다. Solar Open의 4.5조 합성 토큰은 사전학습 데이터입니다. K-EXAONE은 post-training 데이터 생성 전체가 EXAONE 4.0을 따릅니다. Mi:dm 2.0의 37개 지시 유형은 IF 데이터 전체에 해당합니다. HyperCLOVA X THINK는 언어 일치 보상을 본 보고서에서 이미 씁니다 | R, N, 각 원문 |
| 국내 보고서 채택 현황 | R의 채택 현황 절에 N의 정정을 반영합니다. 사실 검증 단계에서 각 보고서 원문과 대조합니다 | R, N, 각 원문 |
| 2026 후보 | R의 해당 절. 사실 검증 단계에서 원문과 대조합니다 | R, 각 원문 |

## 비교

없음

## 결정과 남은 일

- 대화에서 정한 것은 07 brief와 같습니다. 논문 서사 원칙, 보호 문장, 단독 장은 추천 후보만, 파란색 예외, R의 오류는 deck 작업 중에 R에서도 고칩니다.
- 미확인: 2026 후보의 ①②, 국내 보고서 수치 가운데 N이 다시 열지 않은 것.

## 참고

- 조사 파일 R, 서사 표 N
- 시리즈 공통 원칙과 앞 deck: `../PRINCIPLES.md`, `../01-math/`~`../12-writing/`
