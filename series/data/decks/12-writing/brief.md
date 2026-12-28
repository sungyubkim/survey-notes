# 인수인계: deck-html, Writing / Creative post-training 데이터(Suri·LongWriter에서 2026년 rubric 보상과 사람 글 근거까지)

## 산출물

- 종류: deck-html
- 저장 경로: 이 brief가 있는 폴더(`series/data/decks/12-writing/`)에 `deck.src.js`, `deck.js`, `deck.html`, 렌더 묶음 `render/`를 둡니다. deck 제목은 "Writing Post-Training Data", 날짜는 2026-12-22입니다.
- 독자: 사용자 본인(LLM post-training 연구자)이 발표 없이 혼자 넘겨 보는 학습용 레퍼런스입니다.
  - 이미 아는 것: 앞 deck들의 서사 표기, 축 띠, 변화 장, 통제 비교를 읽는 법을 압니다. GRPO, DPO, GenRM, WritingBench도 압니다.
  - 이 deck에서 익힐 것: 정답이 없는 글쓰기에서 데이터는 세 가지를 두고 경쟁했습니다. 긴 출력을 어디서 얻는가, 품질을 무엇으로 채점하는가, 균질화와 상투어(slop)를 어떻게 막는가입니다.
- goal:
  1. 계보도의 네 갈래를 설명하고, 각 화살표에서 앞 데이터의 어떤 한계가 다음 데이터의 문제가 됐는지 말할 수 있다.
     - 장문 출력 SFT: Suri → LongWriter
     - 정답 없는 글의 RL 보상: Writing-Zero, Writing-RL, LongWriter-Zero. 이어지는 RaR와 RubricHub는 14 deck 노드입니다.
     - 다양성과 slop: Diverse creative writing, Antislop
     - 사람 글과 계획 궤적: VR-CLI, REER, LongPage. 서로 인용하지 않으므로 병렬 노드로 둡니다.
  2. 핵심 데이터마다 ①②④⑤를 말하고, 5개 차별점 축(출력 길이, 보상 형식, 다양성과 slop, 계획·추론 궤적, 사람 글 근거) 가운데 무엇을 팠는지 말할 수 있다.
  3. 통념을 뒤집은 결과를 조건과 함께 말할 수 있다. 통념은 "long context 모델이면 긴 글도 쓴다"입니다. 그런데 같은 GLM-4-9B에서 SFT 출력 상한을 500, 1,000, 2,000 words로 두면 최대 출력이 600, 900, 1,800 words로 따라갑니다(LongWriter).
  4. 다양성 학습, GenRM 보상, slop 억제가 각각 어떤 조건에서 품질을 지키고 어떤 조건에서 지키지 못하는지 원문 단서로 말할 수 있다.
  5. 2026년 12월에 글쓰기 데이터를 고른다면 공개 recipe가 무엇을 쓰는지 답할 수 있다.
- 결론:
  - 글쓰기 데이터는 긴 출력 SFT에서 출발했다. 사람 장문에 지시를 역번역한 Suri와, LLM 계획 기반 합성인 LongWriter가 그 예다.
  - 이후 정답이 없는 글의 품질을 RL 보상으로 바꾸는 쪽으로 옮겨 갔다. pairwise GenRM, 기준 답안 비교와 커리큘럼, 길이·품질·형식 보상을 거쳐 프롬프트별 rubric 보상까지 왔다.
  - 이와 나란히 출력 균질화와 상투어를 따로 다루는 데이터가 나왔고, 사람이 쓴 글을 보상의 기준점이나 목표 글 자체로 쓰는 갈래도 나왔다.
  - 2026년 12월 표준은 계획·추론 궤적이 담긴 SFT 뒤에 rubric이나 pairwise judge 보상으로 GRPO를 하는 구성이다.
  - 남은 문제는 rubric reward hacking과, rubric으로 표현하기 어려운 선호다.
- 함께 넘길 대상: 목적은 정보 전달(본인 학습용 레퍼런스)입니다.

### 구성 지침

- 시리즈 공통 원칙 `series/data/decks/PRINCIPLES.md`를 모두 따르고, 그중 "## 논문 서사" 절을 우선합니다.
- 구성 예시는 `../10-instruction-following/`과 `../09-general-instruction/`입니다. `flowC`는 07에서 고친 판을 씁니다.
- 축 띠는 5칸이고 칸 이름은 길이·보상·다양성·궤적·사람글입니다.
- 동기 장은 각각 독립 장으로 나눕니다.
  - ① 긴 글을 요청해도 출력이 2,000 words 근처에서 끊깁니다(장난감 요청 하나).
  - ② 글쓰기에는 정답이 없어서 규칙으로 채점할 수 없습니다. 같은 요청에 대한 두 글을 보이고, 무엇이 더 나은지 말하기 어렵다는 점을 보입니다.
  - ③ 같은 요청에 대한 출력이 균질하고 상투어가 반복됩니다.
- 갈래와 화살표는 narrative.md의 계보 절을 따릅니다. RaR와 RubricHub는 14 deck이 주 deck이므로 계보도 노드와 요약표에만 두고, ①⑤를 한 줄씩 적습니다. 보상 갈래는 파란색으로 칠합니다.
- 단독 장은 추천 후보인 LongWriter 하나만 둡니다(사용자 방침: 추천만). 조건부 후보 넷은 해당 논문 장 안에 단서와 함께 둡니다.
  - Diverse creative writing: 사람 평가의 품질이 50% 대 34%로 유의하지 않고, 응답이 4개 이하이면 품질이 떨어집니다.
  - Writing-Zero: 보상 모델과 알고리즘을 함께 바꿨고, 사내 benchmark에서는 이기지만 공개 WritingBench에서는 Instruct보다 낮습니다.
  - Antislop: 같은 쌍에서 FTPO가 DPO보다 품질을 지키지만, 품질은 LLM judge로만 쟀고 MMLU가 최대 3.1pt 떨어집니다.
  - LongWriter-Zero: RL만이 아니라 30B 토큰 continual pretraining을 함께 했습니다.
- 장 구성은 narrative.md의 장 구성 제안(37장 안팎)을 기본으로 합니다.
- 채택 현황과 2026 후보는 R의 해당 절을 씁니다. 후보 논문은 ①②를 한 줄씩 적되, 원문으로 확인한 뒤에 넣습니다.
- 범위 밖은 한 줄 안내로 넘깁니다. 긴 입력은 11 deck, rubric 일반론은 14 deck, 혼합은 17 deck입니다.

## 사실

경로 약어: R = `../../research/12-writing.md`(조사 파일), N = `./narrative.md`(서사 표, 2026-12-22 원문 대조)

| 사실 | 값과 조건 | 얻은 방법 |
|---|---|---|
| 결론·범위·차별점 축 | R의 결론·범위·축 절 | R |
| 핵심 논문 ①②④⑤ | N 1절. 근거 없는 칸은 0입니다. LongPage의 ④는 "통제 비교 없음"입니다 | N, arXiv HTML |
| 계보 연결 | N의 계보 절. 사람 글·계획 궤적 갈래는 병렬 노드로 둡니다 | N |
| LongWriter 단독 장 | 같은 GLM-4-9B에서 SFT 출력 상한 500/1,000/2,000 words일 때 최대 출력 600/900/1,800 words | N 3절, arXiv 2408.07055 |
| 조건부 후보의 단서 | 위 구성 지침의 네 줄 | N 3절 |
| 핵심 논문 규모·파이프라인 | R의 핵심 표와 상세. 단, N이 지적한 R 오류 28곳은 N을 따릅니다. 예: LongWriter-Zero의 "RL만으로" 서술은 continual pretraining을 빠뜨렸고, GLM-5의 "chat에는 적용하지 않음"은 원문보다 강한 단정입니다 | R, N |
| 채택 현황·2026 후보 | R의 해당 절. 사실 검증 단계에서 원문과 대조합니다 | R, 각 원문 |

## 비교

없음

## 결정과 남은 일

- 대화에서 정한 것은 07 brief와 같습니다. 논문 서사 원칙, 보호 문장, 단독 장은 추천 후보만 두기, 파란색 예외, R 오류를 deck 작업 중에 R에서도 고치기입니다.
- RaR와 RubricHub는 14 deck이 주 deck입니다(사용자 결정 2026-12-21).
- 미확인: 2026 후보의 ①②와 채택 수치입니다.

## 참고

- 조사 파일 R, 서사 표 N
- 시리즈 공통 원칙과 앞 deck: `../PRINCIPLES.md`, `../01-math/`~`../11-long-context/`
