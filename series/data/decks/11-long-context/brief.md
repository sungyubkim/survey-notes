# 인수인계: deck-html, Long Context post-training 데이터(LongAlign에서 2026년 long-context RL 데이터 recipe까지)

## 산출물

- 종류: deck-html
- 저장 경로: 이 brief와 같은 폴더(`series/data/decks/11-long-context/`)에 `deck.src.js`, `deck.js`, `deck.html`, 렌더 묶음 `render/`를 둡니다. deck 제목은 "Long Context Post-Training Data", 날짜는 2026-12-22입니다.
- 독자: 사용자 본인(LLM post-training 연구자)입니다. 발표 없이 혼자 넘겨 보는 학습용 레퍼런스로 씁니다.
  - 이미 아는 것: 앞 deck들의 서사 표기, 축 띠, 변화 장, 통제 비교 읽기. RULER, LongBench, multi-hop QA도 압니다.
  - 이 deck에서 익힐 것: long-context post-training 데이터가 두 가지를 놓고 경쟁했다는 점입니다. 하나는 "긴 입력에서 실제로 근거를 찾아 합쳐야만 풀리는 문항을 어떻게 만드는가"이고, 다른 하나는 "학습 길이보다 긴 입력으로 어떻게 일반화하는가"입니다.
- goal:
  1. 계보도의 다섯 갈래가 어떻게 이어지는지 설명할 수 있다. 각 화살표에서 앞 데이터의 어떤 한계가 다음 데이터의 문제가 됐는지도 말할 수 있다.
     - 긴 입력 SFT: LongAlign → LongCite
     - 짧은 것에서 긴 것으로: LongPO, Context synthesis
     - 선호·보상: LongReward
     - 검증 가능한 RL: QwenLong-L1 → LoongRL → QwenLong-L1.5 → Beyond Reward Engineering
     - 메모리 agent: MemAgent
  2. 핵심 데이터마다 ①②④⑤를 말하고, 7개 차별점 축 중 어느 것을 팠는지 말할 수 있다. 축은 근거 분포, 검증 가능성, 합성 방향, 난이도 조절, 학습 길이 대비 일반화, 과제 다양성, 근거 인용이다.
  3. 통념을 뒤집은 결과를 조건과 함께 말할 수 있다. 같은 1.6k 데이터에서 문서에서 질문을 뽑으면 25.39, 질문에서 문서를 만들면 38.57이다(Context synthesis).
  4. "짧은 데이터로 긴 능력"이라는 통념이 어디까지 맞는지 원문 기준으로 말할 수 있다. LongPO는 정책을 전체 길이로 학습하고, QwenLong-L1은 학습 길이를 넘으면 무너진다.
  5. 2026년 12월에 long-context post-training 데이터를 고른다면 공개 recipe가 무엇을 쓰는지 답할 수 있다. Nemotron 3 Ultra는 post-training에도 long-context 데이터를 넣는다.
- 결론:
  - 데이터는 긴 입력 SFT(LongAlign)에서 출발했다.
  - 이어서 두 방향이 나왔다. 하나는 짧은 데이터나 짧은 능력에서 긴 데이터를 합성하는 방향(Context synthesis, LongPO), 다른 하나는 다차원 AI 평가로 선호 쌍을 만드는 방향(LongReward)이다.
  - 2025년에는 자동 채점이 되는 long-context RL 데이터로 옮겨 갔다(QwenLong-L1, LoongRL, QwenLong-L1.5).
  - 2026년에는 보상 설계보다 데이터 recipe(과제 유형 혼합)가 중요하다는 주장과, 고정 메모리로 학습 길이를 넘는 방향(MemAgent)이 이어진다.
  - 공통 구성은 방해 문서가 섞인 16K~64K multi-hop 질문에 GRPO를 쓰는 것이다.
- 함께 넘길 대상: 목적은 정보 전달(본인 학습용 레퍼런스)

### 구성 지침

- 시리즈 공통 원칙 `series/data/decks/PRINCIPLES.md`를 모두 따르고, "## 논문 서사" 절을 우선합니다.
- 예시는 `../08-gui-agent/`, `../07-search-agent/`입니다. `flowC`는 07에서 고친 판을 씁니다.
- 축 띠는 7칸이고 칸 이름은 분포·검증·방향·난도·일반화·과제·인용입니다.
- 동기 장은 독립 장으로 나눕니다.
  - ① 긴 문서 질문인데 앞부분만 읽어도 풀리는 문항입니다. 장난감 문서 하나로 보입니다.
  - ② 근거가 여러 곳에 흩어진 문항과 방해 문서입니다.
  - ③ 학습 길이(예: 32K)를 넘는 입력에서 성능이 무너지는 모습을 개념도로 보입니다.
- 갈래와 화살표는 narrative.md 2절을 따릅니다. 생략을 권한 화살표 두 개(Context synthesis → LongZero, LoongRL → QwenLong-L1.5)는 두지 않습니다. 검증 가능한 RL 갈래는 파란색으로 그립니다.
- 단독 장은 추천 후보인 Context synthesis 하나만 둡니다(사용자 방침: 추천만). 조건부 후보는 각 논문 장 안에 단서와 함께 둡니다.
  - MemAgent: 평가가 학습과 같은 분포입니다.
  - LoongRL: 학습 길이만 바꾼 비교가 없습니다.
  - Beyond Reward Engineering: 비교한 보상이 근거 주석 없는 judge 보상입니다.
- 장 구성은 narrative.md의 장 구성 제안을 기본으로 합니다(36장 안팎).
- 채택 현황과 2026 후보(LongZero, InfMem 등)는 R의 해당 절에서 가져옵니다. 후보는 원문으로 확인한 ①②를 한 줄로 씁니다.
- 범위 밖은 한 줄 안내로 넘깁니다. 장문 생성(긴 출력)은 12 Writing, 검색 agent는 07, 혼합은 17 deck입니다. 사전학습 단계의 long-context 확장(ProLong 등)은 계보 배경으로만 한 줄 씁니다.

## 사실

경로 약어: R = `../../research/11-long-context.md`(조사 파일), N = `./narrative.md`(서사 표, 2026-12-22 원문 대조)

| 사실 | 값과 조건 | 얻은 방법 |
|---|---|---|
| 결론·범위·차별점 축 | R 결론·범위·축 절 | R |
| 핵심 논문 ①②④⑤ | N 1절. 근거 없는 칸은 0입니다. QwenLong-L1과 MemAgent는 "원문은 앞 데이터 한계를 밝히지 않음"으로 표시합니다 | N, arXiv HTML |
| 계보 연결 | N 2절의 다섯 갈래, 화살표, 생략 권장 | N |
| Context synthesis 단독 장 | 같은 1.6k에서 문서→질문 25.39 대 질문→문서 38.57 | N 3절, arXiv 2502.15592 |
| "짧은 → 긴" 통념의 범위 | LongPO는 정책을 128K~512K 전체 길이로 학습합니다. QwenLong-L1은 입력 길이를 점차 늘려 학습하고, 학습 길이를 넘으면 무너집니다 | N 3절 |
| 핵심 논문 규모·파이프라인 | R의 핵심 표와 상세를 씁니다. 단, N이 지적한 R 오류 10곳은 N을 따릅니다. 예: MemAgent v2는 두 단계로 최대 60K를 학습하고 3.5M에서 손실이 10% 미만입니다. KeyChain을 "그대로 편입"했다는 서술은 틀렸고, Context synthesis는 LongZero로 이어지지 않습니다 | R, N |
| 채택 현황·2026 후보 | R의 해당 절. 사실 검증 단계에서 원문과 대조합니다 | R, 각 원문 |

## 비교

없음

## 결정과 남은 일

- 대화에서 정한 것은 07 brief와 같습니다.
  - 논문 서사 원칙을 따릅니다.
  - 보호 문장을 지킵니다.
  - 단독 장은 추천 후보만 둡니다.
  - 파란색은 승인된 예외입니다.
  - R의 오류는 deck 작업 중에 R에서도 고칩니다.
- 미확인: 2026 후보의 ①②와 채택 수치입니다.

## 참고

- 조사 파일 R, 서사 표 N
- 시리즈 공통 원칙과 앞 deck: `../PRINCIPLES.md`, `../01-math/`~`../10-instruction-following/`
