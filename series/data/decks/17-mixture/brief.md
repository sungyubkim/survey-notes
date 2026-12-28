# 인수인계: deck-html, 도메인 혼합 recipe(Tulu 3에서 2026년 도메인별 specialist와 on-policy distillation까지)

## 산출물

- 종류: deck-html
- 저장 경로: 이 brief와 같은 폴더(`series/data/decks/17-mixture/`)의 `deck.src.js`, `deck.js`, `deck.html`, 렌더 묶음 `render/`. deck 제목은 "Post-Training Data Mixture", 날짜는 2026-12-22
- 독자: 사용자 본인(LLM post-training 연구자)이 발표 없이 혼자 넘겨 보는 학습용 레퍼런스입니다.
  - 이미 아는 것: 앞 deck 16개를 봤으므로 도메인별 데이터와 서사 표기를 압니다. SFT·DPO·RLVR·on-policy distillation·model merge도 압니다.
  - 이 deck에서 익힐 것: 여러 도메인 데이터를 한 모델에 넣을 때 recipe가 무엇을 두고 경쟁했는지입니다. 경쟁한 지점은 네 가지입니다. 비율을 어떻게 정하는가, 어떤 순서로 학습하는가, 한 번에 섞을지·차례로 할지·specialist를 합칠지, 도메인 간 전이와 간섭을 어떻게 재는가.
- goal:
  1. 계보도의 갈래를 설명하고, 각 화살표에서 앞 recipe의 어떤 한계가 다음 recipe의 문제가 됐는지 말할 수 있다. 갈래는 narrative.md 계보 절을 따른다.
     - SFT skill별 혼합: Tulu 3
     - 단계 순서: DeepSeek-R1 → Qwen3 → Nemotron-Cascade
     - multi-domain RL 혼합과 전이 측정: GURU, AceReason-Nemotron, Omni-Thinker
     - 통합 방식: DeepSeek-V3.2(06 deck 노드), To Mix or To Merge, Nemotron-Cascade 2
  2. 핵심 recipe마다 ①②④⑤를 말하고, 6개 차별점 축 중 무엇을 팠는지 말할 수 있다. 축은 통합 방식, 단계 순서, 혼합 비율 결정, 전이·간섭 측정, 소스 품질 대 다양성, 모드·형식 혼합이다.
  3. 통념을 뒤집은 결과 둘을 조건과 함께 말할 수 있다.
     - To Mix or To Merge: mixed RL 61.18, Ties merge 61.00, MT-OPD 61.57로 차이가 거의 없다. GPU 시간은 58.3%다.
     - AceReason-Nemotron: 수학 RL만 해도 7B에서 LCB v5가 +6.8 오른다.
  4. 2026년 12월 대형 공개 모델이 도메인 혼합을 어떻게 하는지 답할 수 있다. 도메인별 specialist나 중간 체크포인트를 on-policy distillation으로 합치는 방식이다(Nemotron-Cascade 2, GLM-5, DeepSeek-V4, Kimi K3).
- 결론:
  - 도메인 혼합은 SFT에서 skill별로 ablation해 섞던 방식(Tulu 3)에서 시작했다.
  - 2025년에는 "reasoning RL을 먼저, general을 나중에" 두는 단계 순서로 넘어갔다(DeepSeek-R1, Qwen3).
  - 이어 multi-domain RL을 한 번에 섞을지, 도메인 순서대로 학습할지로 갈렸다(Nemotron-Cascade).
  - 2026년 12월에는 도메인별 specialist를 on-policy distillation으로 합치는 방식으로 모였다. 통제 비교에서는 mix RL, merge, 증류의 평균 차이가 작아서, 어느 방식을 고를지는 비용과 이미 가진 expert로 정해진다.
  - 혼합 비율은 아직 대부분 사람이 ablation으로 정한다. 도메인 간 전이는 비대칭이라는 측정이 쌓이고 있다.
- 함께 넘길 대상: 목적은 정보 전달(본인 학습용 레퍼런스)

### 구성 지침

- 시리즈 공통 원칙 `series/data/decks/PRINCIPLES.md`를 모두 따르고, "## 논문 서사" 절을 우선합니다.
- 이 deck은 데이터셋이 아니라 recipe를 다룹니다. 그래서 변화 장은 샘플 대신 "혼합 도식 장"으로 바꿉니다(narrative.md 제안). 도식은 네 종류입니다.
  - 비율 막대
  - 단계 띠
  - 통합 구조도
  - 전이 행렬
  
  앞 recipe의 도식이 이 recipe의 도식으로 바뀌는 모습을 같은 자리에서 steps로 보입니다. 이 시리즈 원칙의 변화 장 규칙을 혼합 도식에 적용한 예외입니다.
- 예시는 `../14-preference-reward/`, `../01-math/`입니다. `flowC`는 07에서 고친 판을 씁니다.
- 축 띠는 6칸입니다. 칸 이름은 통합·순서·비율·전이·소스·모드입니다.
- 동기 장은 독립 장으로 나눕니다.
  - ① 도메인 하나를 더 학습하면 다른 도메인이 떨어진다(간섭). 장난감 막대로 보입니다.
  - ② 같은 데이터라도 순서에 따라 결과가 다르다.
  - ③ 한 번에 섞을지, 차례로 할지, specialist를 합칠지 세 통합 방식의 개념도를 보입니다.
- 갈래와 화살표는 narrative.md 계보 절을 따릅니다. 통합 방식 갈래는 파란색으로 그립니다.
- 주 deck 처리(사용자 결정 2026-12-21)
  - Tulu 3는 이 deck이 주 deck입니다. 09·10·14 deck에서는 이름만 씁니다.
  - DeepSeek-V3.2는 06 deck이 주 deck이라 이 deck에서는 노드로만 두고 ①⑤를 한 줄로 씁니다.
  - OpenThoughts는 01 deck이 주 deck이라 탈락 안내 한 줄만 둡니다.
- 단독 장은 추천 둘만 만듭니다(사용자 방침: 추천만): To Mix or To Merge, AceReason-Nemotron.
- 조건부 후보는 각 논문 장 안에 단서와 함께 둡니다.
  - GURU: 칸별 수치가 정규화 그림에만 있습니다.
  - Nemotron-Cascade: 통제 비교가 없고, MOPD가 Math headroom 57%로 반박합니다.
- 비율을 공개하지 않은 Qwen3와 DeepSeek-V3.2는 화면에 "비율 비공개"로 씁니다. DeepSeek-R1은 v2 Table 4·5에 도메인별 수치가 있으니 그 값을 씁니다.
- 장 구성은 narrative.md 장 구성 제안을 기본으로 합니다(38장 안팎).
- 채택 현황(GLM-5, DeepSeek-V4, Kimi K3, Nemotron 3 계열)과 2026 후보(TAC, ReaDMi, MOPD, Apriel-Reasoner 등)는 R의 해당 절을 씁니다. 후보는 ①②를 한 줄로 적습니다.
- 마무리 장에서 시리즈 전체를 한 줄로 잇습니다. 앞 16개 deck의 도메인 데이터가 이 recipe로 합쳐진다는 내용이며, 한 줄 안내를 넘지 않습니다.

## 사실

경로 약어: R = `../../research/17-mixture.md`(조사 파일), N = `./narrative.md`(서사 표, 2026-12-22 원문 대조)

| 사실 | 값과 조건 | 얻은 방법 |
|---|---|---|
| 결론·범위·차별점 축 | R 결론·범위·축 절 | R |
| 핵심 recipe ①②④⑤ | N 1절. 근거 없는 칸 0. 비율 비공개는 Qwen3와 DeepSeek-V3.2 | N, arXiv HTML |
| 계보 연결 | N 계보 절 | N |
| To Mix or To Merge 단독 장 | mixed RL 61.18, Ties 61.00, MT-OPD 61.57, GPU 시간 58.3%(원문 값). 63.7%는 원문에 없는 계산값이므로 쓰지 않습니다. MT-OPD는 v1에 이미 있습니다 | N 3절, arXiv |
| AceReason-Nemotron 단독 장 | 수학 RL만으로 7B LCB v5 +6.8 | N 3절, arXiv 2505.16400 |
| 핵심 논문 규모·구성 | R 핵심 표와 상세. 단, N이 지적한 R 오류 13곳은 N을 따릅니다 | R, N |
| 채택 현황·2026 후보 | R의 해당 절. 사실 검증에서 원문 대조 | R, 각 원문 |

## 비교

없음

## 결정과 남은 일

- 대화에서 정한 것은 07 brief와 같습니다.
  - 논문 서사 원칙을 따릅니다.
  - 보호 문장은 최소화에서 지우지 않습니다.
  - 단독 장은 추천 후보만 만듭니다.
  - 파란색은 승인된 예외로 씁니다.
  - R 오류는 deck 작업 중 R에서도 고칩니다.
- 이 deck이 시리즈의 마지막입니다.
- 미확인 항목: 채택 수치, 2026 후보 ①②

## 참고

- 조사 파일 R, 서사 표 N
- 시리즈 공통 원칙과 앞 deck: `../PRINCIPLES.md`, `../01-math/`~`../16-factuality/`
