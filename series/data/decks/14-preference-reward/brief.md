# 인수인계: deck-html, Preference / Reward post-training 데이터(HH-RLHF에서 2026년 rubric 보상까지)

## 산출물

- 종류: deck-html
- 저장 경로: 이 brief와 같은 폴더(`series/data/decks/14-preference-reward/`)에 `deck.src.js`, `deck.js`, `deck.html`, 렌더 묶음 `render/`를 둡니다. deck 제목은 "Preference and Reward Post-Training Data", 날짜는 2026-12-22입니다.
- 독자: 사용자 본인(LLM post-training 연구자)입니다. 발표 없이 혼자 넘겨 보는 학습용 레퍼런스로 씁니다.
  - 이미 아는 것: 앞 deck들에서 익힌 서사 표기, 축 띠, 변화 장, 통제 비교 읽기. RewardBench, Bradley-Terry RM, DPO, GenRM.
  - 이 deck에서 익힐 것: helpfulness 선호 데이터가 무엇을 두고 경쟁했는가. 누가 라벨을 붙이는가, 선호 하나에 얼마나 많은 정보를 담는가, chosen·rejected를 어디서 뽑는가, 규모와 정제 중 무엇이 중요한가.
- goal:
  1. 계보도의 네 갈래를 설명하고, 각 화살표에서 앞 데이터의 어떤 한계가 다음 데이터의 문제가 됐는지 말할 수 있다.
     - 사람 라벨 쌍: HH-RLHF → HelpSteer2 → HelpSteer3-Preference
     - AI 라벨과 정제: UltraFeedback → Skywork-Reward-V2
     - on-policy·delta: Tulu 3 → Delta Learning. Tulu 3는 17 deck 노드입니다.
     - 속성·원칙·rubric 보상: HelpSteer2 속성 ⇢ RLBFF, RaR → RubricHub
  2. 핵심 데이터마다 ①②④⑤를 말하고, 6개 차별점 축(라벨 출처, 라벨 해상도, 응답 분포, 정제 방식, coverage, 라이선스) 중 무엇을 팠는지 말할 수 있다.
  3. 통념을 뒤집은 결과 둘을 조건과 함께 말할 수 있다.
     - Delta Learning: 같은 Tulu-3-8B-SFT에서 학습 모델 수준의 Qwen 2.5 3B 대 1.5B 쌍이 63.4로, Tulu 3 데이터 63.0과 같은 수준입니다.
     - Skywork-Reward-V2: 정제하지 않은 1,200만 쌍을 더해도 시드 RM을 넘지 못했습니다. 반면 정제한 1.8%(약 29만 쌍)로는 이전 70B 공개 RM 최고치를 넘었습니다.
  4. "사람 라벨 1만 쌍이 대규모 AI 라벨을 이긴다"는 주장이 원문에서 성립하지 않는다는 점을 말할 수 있다. Skywork-V2 H.1의 같은 조건 비교에서 HelpSteer2는 63.6, UltraFeedback은 68.8입니다.
  5. 2026년 12월에 선호·보상 데이터를 고른다면 공개 recipe(Nemotron 3, Olmo 3)가 무엇을 쓰는지 답할 수 있다.
- 결론:
  - 선호 데이터는 사람이 고른 쌍(HH-RLHF)에서 출발해 두 갈래로 갈라졌다. 하나는 GPT-4가 대량으로 채점하는 쪽(UltraFeedback), 다른 하나는 양은 적어도 품질이 높고 상업 이용이 가능한 사람 주석 쪽(HelpSteer2/3)이다.
  - Tulu 3 이후에는 정책 자신의 응답을 섞는 on-policy 쌍이 공개 recipe의 기본이 됐다.
  - 이어서 두 흐름이 나왔다. 하나는 강한 감독 없이 품질 차이만 키운 쌍(Delta Learning)이고, 다른 하나는 사람 gold가 이끄는 대규모 정제(Skywork-Reward-V2)다.
  - RL 보상은 쌍 비교에서 원칙별 이진 판정(RLBFF)과 프롬프트별 rubric(RaR, RubricHub)으로 옮겨 가는 중이다.
- 함께 넘길 대상: 목적은 정보 전달(본인 학습용 레퍼런스)

### 구성 지침

- 시리즈 공통 원칙 `series/data/decks/PRINCIPLES.md`를 모두 따릅니다. 그중 "## 논문 서사" 절을 우선합니다.
- 구성 예시는 `../11-long-context/`와 `../10-instruction-following/`에 있습니다. `flowC`는 07에서 고친 판을 씁니다.
- 축 띠는 6칸입니다. 칸 이름은 출처·해상도·분포·정제·coverage·라이선스입니다.
- 동기 장은 독립 장으로 나눕니다. 셋 다 장난감 프롬프트 하나와 응답 두 개로 보입니다.
  - ① 이진 선호는 "왜 더 나은가"를 버립니다.
  - ② 사람 라벨은 일치도가 낮고 비쌉니다.
  - ③ chosen과 rejected를 어느 모델에서 뽑느냐에 따라 학습 신호가 달라집니다.
- 갈래와 화살표는 narrative.md 계보 절을 따릅니다. 원문 출간 순서와 인용 근거가 없으므로 RLBFF → RaR 화살표는 그리지 않습니다. 속성·원칙·rubric 보상 갈래는 파란색으로 칠합니다.
- 주 deck 처리(사용자 결정 2026-12-21)
  - 이 deck이 주 deck인 논문: RaR, RubricHub
  - 노드와 요약표에만 두는 논문: Tulu 3(17 deck, ①⑤ 한 줄)
  - 10 deck으로 옮긴 논문: RLCF(한 줄 안내만 둠)
- 단독 장은 추천 후보인 Delta Learning과 Skywork-Reward-V2 둘입니다(사용자 방침: 추천만).
- 조건부 후보는 단독 장을 만들지 않고 해당 논문 장 안에 둡니다.
  - HelpSteer2: goal 4의 반례와 함께, 비교 범위를 사람 라벨끼리로 좁혀 둡니다(같은 Llama 3 70B에서 HelpSteer2 88.8, HH-RLHF 73.9).
  - UltraFeedback, RLBFF: 단서를 붙여 둡니다.
- 장 구성은 narrative.md 장 구성 제안을 기본으로 합니다(35장 안팎).
- 채택 현황과 2026 후보는 R의 해당 절을 씁니다. Nemotron 3 Super 보고서와 HF 카드는 서사 표 단계에서 열지 않았으므로, 사실 검증 단계에서 원문으로 대조합니다.
- 범위 밖은 한 줄 안내로 넘깁니다. 제약 IF·checklist는 10 deck, 안전 선호는 15 deck, 사실성 보상은 16 deck, 글쓰기 보상은 12 deck, 혼합은 17 deck입니다.

## 사실

경로 약어: R = `../../research/14-preference-reward.md`(조사 파일), N = `./narrative.md`(서사 표, 2026-12-22 원문 대조)

| 사실 | 값과 조건 | 얻은 방법 |
|---|---|---|
| 결론·범위·차별점 축 | R의 결론·범위·축 절 | R |
| 핵심 논문 ①②④⑤ | N 1절. 근거 없는 칸 0 | N, arXiv HTML |
| 계보 연결 | N 계보 절. RLBFF → RaR 화살표는 없음 | N |
| Delta Learning 단독 장 | 같은 Tulu-3-8B-SFT에서 Qwen 2.5 3B 대 1.5B 쌍 63.4 대 Tulu 3 데이터 63.0 | N 3절 |
| Skywork-Reward-V2 단독 장 | 미정제 1,200만 쌍을 더해도 시드 RM 미달, 정제 1.8%(약 29만 쌍)로 이전 70B 공개 RM 최고치를 넘음 | N 3절 |
| 사람 라벨 대 AI 라벨 | Skywork-V2 H.1 같은 조건에서 HelpSteer2 63.6, UltraFeedback 68.8. 같은 Llama 3 70B에서 HelpSteer2 88.8, HH-RLHF 73.9 | N 3절 |
| 핵심 논문 규모·파이프라인 | R 핵심 표와 상세. 단, N이 지적한 R 오류 13곳은 N을 따릅니다. 예: 37줄의 문제 진단은 Olmo 3의 것, 39줄의 RLBFF 출발점, 89·131줄의 Olmo 3 GPT-4o 대 GPT-3.5 쌍은 다중 턴 마지막 턴에만 씀 | R, N |
| 채택 현황·2026 후보 | R의 해당 절. 사실 검증 단계에서 원문 대조(Nemotron 3 Super PDF, HF 카드 포함) | R, 각 원문 |

## 비교

없음

## 결정과 남은 일

- 대화에서 정한 것은 07 brief와 같습니다. 논문 서사 원칙, 보호 문장 유지, 단독 장은 추천 후보만, 파란색 예외, R 오류는 deck 작업 중 R에서도 고치기입니다.
- 미확인: Nemotron 3 Super와 HF 카드 기반 서술, 2026 후보의 ①②.

## 참고

- 조사 파일 R, 서사 표 N
- 시리즈 공통 원칙과 앞 deck: `../PRINCIPLES.md`, `../01-math/`~`../13-multilingual/`
