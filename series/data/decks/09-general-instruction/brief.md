# 인수인계: deck-html, General Instruction / Chat SFT 데이터(Self-Instruct에서 2026년 응답 재생성 mix까지)

## 산출물

- 종류: deck-html
- 저장 경로: 이 brief와 같은 폴더(`series/data/decks/09-general-instruction/`)의 `deck.src.js`, `deck.js`, `deck.html`, 렌더 묶음 `render/`. deck 제목은 "General Instruction Post-Training Data", 날짜는 2026-12-22
- 독자: 사용자 본인(LLM post-training 연구자). 발표 없이 혼자 넘겨 보는 학습용 레퍼런스입니다.
  - 이미 아는 것: 앞 deck들을 봤으므로 서사 표기(①문제 ②통찰 ④근거 ⑤한계), 축 띠, 변화 장, 통제 비교 읽기를 압니다. Alpaca, ShareGPT, AlpacaEval, Arena-Hard도 압니다.
  - 이 deck에서 익힐 것: 일반 SFT 데이터는 "프롬프트를 어디서 얻는가(합성, 실제 사용자, 정선)"와 "응답을 누가 다시 만드는가"를 두고 경쟁했습니다.
- goal:
  1. 계보도의 네 갈래가 어떻게 이어지는지, 각 화살표에서 앞 데이터의 어떤 한계가 다음 데이터의 문제가 됐는지 설명할 수 있다.
     - 합성 프롬프트: Self-Instruct → UltraChat → Magpie, PersonaHub
     - 정선: LIMA
     - 실제 사용자 로그: WildChat
     - 공개 mix·재생성: Tulu 3 → SmolTalk, Infinity Instruct, Olmo 3 Dolci, Nemotron 3 Nano
  2. 핵심 데이터마다 ①②④⑤와, 6개 차별점 축 중 무엇을 깊게 팠는지 말할 수 있다. 축은 프롬프트 출처, 다양성 장치, 응답 품질과 교사, 대화 구조, 오염·안전, 공개 단위다.
  3. 통념을 뒤집은 결과 두 가지를 조건과 함께 말할 수 있다.
     - LIMA: 같은 65B에서 정선 1,000개가 Alpaca 52K보다 선호됐다. 단, 데이터를 늘릴수록 오른다는 반대 수치가 있다.
     - Magpie: template만으로 뽑은 300K가 WildChat 652K를 넘었다. 단, 응답 생성기가 함께 달라졌고 범위는 AlpacaEval 2·Arena-Hard에 한정된다.
  4. 2026년 12월에 일반 SFT 데이터를 고른다면 공개 recipe가 무엇을 쓰는지 답할 수 있다.
- 결론:
  - 초기 일반 SFT 데이터는 프롬프트와 응답을 모두 LLM이 만들었다(Self-Instruct, UltraChat).
  - 이후 두 갈래로 나뉘었다. 실제 사용자 로그를 쓰는 갈래(WildChat)와, 합성 프롬프트의 다양성을 넓히는 갈래(Magpie, PersonaHub)다. 소량 정선(LIMA)은 양보다 다양성과 문체 일관성이 중요하다는 반론을 냈다.
  - 2024년 말 Tulu 3가 두 갈래를 skill별 혼합과 오염 제거로 묶은 공개 mix를 내놓았다.
  - 2025~2026년 recipe(Olmo 3 Dolci, Nemotron 3)는 이 틀을 유지한 채 응답을 최신 교사로 다시 만들고, LLM 사용자 시뮬레이션으로 multi-turn을 늘린다.
- 함께 넘길 대상: 목적은 정보 전달(본인 학습용 레퍼런스)

### 구성 지침

- 시리즈 공통 원칙 `series/data/decks/PRINCIPLES.md`를 모두 따르고, "## 논문 서사" 절을 우선합니다.
  - 논문당 2~3장으로 하고, ①②는 첫 장 본문에, ④⑤는 마지막 장 본문에 둡니다.
  - 제목은 "막힌 점 → 바꾼 것 → 통제 비교 결과"로 씁니다.
  - 통념 단독 장은 각 줄을 합니다체 서술어로 끝냅니다.
  - 계보도 화살표에는 라벨을 붙입니다.
- 참고할 예시는 `../06-tool-use/`, `../05-terminal/`입니다(deck.src.js, narrative.md, render/).
- 축 띠는 6칸이고 칸 이름은 출처·다양성·응답·대화·오염·공개입니다.
- 동기 장은 독립 장으로 나눕니다.
  - ① 합성 프롬프트는 한쪽으로 몰립니다(mode collapse). 같은 seed에서 비슷한 지시가 반복되는 예를 보입니다.
  - ② 실제 사용자 프롬프트는 분포가 맞지만 동의·독성·개인정보 문제가 있습니다.
  - ③ 프롬프트가 같아도 응답을 누가 쓰느냐에 따라 학생이 달라집니다.
- 갈래와 화살표는 narrative.md 2절의 16개 판정과 라벨을 따릅니다. 공개 mix·재생성 갈래는 파란색으로 칠합니다.
- Tulu 3는 17 deck이 주 deck이므로 논문 장을 두지 않고 계보도 노드와 요약표에만 둡니다(①⑤ 한 줄).
- 단독 장은 LIMA와 Magpie 두 개입니다(사용자 방침: 추천만). 단서는 같은 장 본문에 둡니다. 조건부인 "응답 재생성"과 Infinity Instruct 규모 곡선은 해당 논문 장에 단서와 함께 넣습니다.
- 장 구성은 narrative.md 장 구성 제안을 기본으로 합니다(37장 안팎).
- 채택 현황은 R의 해당 절에서, 남은 문제는 R의 2026 후보 6편에서 가져옵니다. 2026 후보는 ①② 한 줄씩이며 원문으로 확인한 뒤 넣습니다.
- 범위 밖 항목은 한 줄 안내로 넘깁니다. 제약 IF는 10, 다국어는 13, preference는 14, 혼합 비율은 17 deck입니다.

## 사실

경로 약어: R = `../../research/09-general-instruction.md`(조사 파일), N = `./narrative.md`(서사 표, 2026-12-22 원문 대조)

| 사실 | 값과 조건 | 얻은 방법 |
|---|---|---|
| 결론·범위·차별점 축 | R 결론·범위·축 절 | R |
| 핵심 논문의 ①②④⑤ | N 1절, 근거 없는 칸 0. Olmo 3·Nemotron 3 Nano는 "원문은 앞 데이터 한계를 밝히지 않음". UltraChat·PersonaHub·Nemotron 3 Nano ④는 "통제 비교 없음" | N, arXiv HTML, HF 카드 |
| 계보 연결 16개 | N 2절 | N |
| LIMA 단독 장 | 같은 LLaMA 65B에서 정선 1,000개가 Alpaca 52K보다 선호됨. 반대 수치(Tulu 3, Infinity Instruct의 규모 증가 효과)를 단서로 같은 장에 둠 | N 3절 |
| Magpie 단독 장 | 같은 Llama-3-8B base에서 template으로 뽑은 300K가 WildChat 652K를 넘음(AlpacaEval 2 LC 14.62 → 25.08). 응답 생성기도 달라 범위를 AlpacaEval 2·Arena-Hard로 한정 | N 3절 |
| 핵심 논문 규모·파이프라인 | R 핵심 표와 상세. 단, N이 지적한 R 오류 8곳은 N을 따름(WildChat의 ShareGPT 지적은 Tulu 3에 있음, Nemotron "단일 턴" 동기는 원문에 없음, Tulu 3 Persona IF는 Dolci SFT에 없음 등) | R, N |
| 채택 현황·2026 후보 | R의 해당 절. 사실 검증에서 원문 대조 | R, 각 원문 |

## 비교

없음

## 결정과 남은 일

- 대화에서 정한 것은 07 brief의 "결정과 남은 일"과 같습니다.
  - 논문 서사 원칙을 따른다.
  - 보호 문장은 최소화에서 지우지 않는다.
  - 단독 장은 추천만 둔다.
  - 파란색은 승인된 예외다.
  - R 오류는 deck 작업 중 R에서도 고친다.
- Tulu 3는 17 deck이 주 deck이다(사용자 결정 2026-12-21).
- 미확인: 2026 후보 6편의 ①②와 채택 수치.

## 참고

- 조사 파일 R, 서사 표 N
- 시리즈 공통 원칙과 앞 deck: `../PRINCIPLES.md`, `../01-math/`~`../08-gui-agent/`
