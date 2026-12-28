# 인수인계: deck-html, Math post-training 데이터(NuminaMath에서 2026년 policy 맞춤 합성까지)

## 산출물

- 종류: deck-html
- 저장 경로: 이 brief와 같은 폴더(`series/data/decks/01-math/`)의 `deck.src.js`, `deck.js`, `deck.html`, 렌더 묶음 `render/`. deck 제목은 "Math Post-Training Data", 날짜는 2026-12-21
- 독자: 사용자 본인(LLM post-training 연구자). 발표 없이 혼자 넘겨 보는 학습용 레퍼런스. SFT·RLVR·GRPO·pass rate·rejection sampling·decontamination 같은 용어는 안다. 이 deck은 "수학 데이터셋들이 각자 무엇을 차별점으로 내세웠고, 그 선택이 어떻게 이어졌는가"를 익힌다
- goal:
  1. 2024년 NuminaMath에서 2025년 SFT(장문 trace 증류) 갈래와 RLVR(검증 가능 prompt) 갈래로 갈라져 2026년 policy 맞춤 합성까지 온 흐름을 계보도로 설명할 수 있다
  2. 핵심 데이터 11개 각각이 6개 차별점 축(문제 출처, 검증 가능성, 난도 보정, 오염 관리, trace 품질과 다양성, 규모 대 정선) 중 어느 축을 깊게 팠고, 앞 데이터의 어떤 한계 때문이었는지 말할 수 있다
  3. 2026년 12월에 수학 SFT·RLVR 데이터를 고른다면 공개 recipe(Olmo 3, Nemotron 3)가 실제로 무엇을 쓰는지 답할 수 있다
  4. 공개 RLVR 수학 데이터의 남은 문제(소수 원천 파생과 benchmark 누출, 오염 제거의 비용, zero-advantage trap)를 말할 수 있다
- 결론: 수학 post-training 데이터는 2024년 "공개 문제를 모아 짧은 CoT를 붙이는" 단계(NuminaMath)에서 2025년 두 갈래로 갈라졌다. SFT 갈래는 소량 정선(s1·LIMO)에서 대량·다중 sampling(OpenMathReasoning, OpenThoughts)을 거쳐 추론 모드 × TIR 다중 모드 trace(Nemotron-Math)로 갔고, RLVR 갈래는 답 형식 정리(Big-Math, DAPO-Math-17K)와 난도·오염 관리(DeepMath-103K, Skywork-OR1)를 거쳐 현재 policy에 맞춘 prompt 합성(PromptCoT 2.0, Composition-RL)으로 왔다. 2026년의 쟁점은 공개 RLVR 세트 대부분이 같은 원천의 변형이라는 점과, 고정 세트가 학습 중인 policy에 금방 너무 쉬워지거나 너무 어려워진다는 점이다
- 함께 넘길 대상: 목적은 정보 전달(본인 학습용 레퍼런스)

### 구성 지침

이 deck은 "도메인별 post-training 데이터" 시리즈(17개 deck)의 파일럿입니다. 여기서 받은 사용자 피드백을 나중에 시리즈 공통 원칙으로 정리하므로, 구성 선택을 일관되게 하고 선택 이유를 cues에 남기지 말고 subagent 보고에 적습니다.

- 형식 규칙: 자매 시리즈의 공통 원칙 `series/transformer/decks/PRINCIPLES.md` 중 "독자와 형식", "시각화", "각주·해설·안내", "색", "사실" 절을 그대로 따릅니다. 수식이 들어가는 자리(DAPO의 답 변환, pass rate 정의 등)는 그 파일의 "수식과 유도 장" 절의 TeX 규칙을 따르고, 빌드는 repo 루트에서 `tools/build-deck.sh series/data/decks/01-math --render`입니다. 구현 헬퍼는 `../../../transformer/decks/03-linear-attention-ssm/deck.src.js`와 `04-hybrid/deck.src.js`에서 가져오고, 두 deck의 deck.html과 render/를 열어 수준을 확인합니다.
- 그 파일의 "장 구성"·"비용" 절은 아키텍처용이라 이 deck에서는 아래 구성으로 바꿉니다.
  1. 표지 → 결론 → 동기 → 계보도 → 차별점 축 → 논문 장(갈래별, 시간순) → 요약표 → 2026년 12월 채택 현황 → 남은 문제 → 마무리
  2. 동기: 수학 데이터를 만들 때 무엇이 어려운가를 구체 예시로 보입니다. 사람이 쓴 문제의 고갈, 같은 답의 형식이 제각각이라 규칙 채점이 흔들리는 문제(예: 같은 값을 다르게 쓴 답), benchmark 오염, RL에서 pass rate 0·1 prompt가 gradient를 못 주는 문제(GRPO의 group 내 advantage가 0이 되는 이유를 작은 숫자 예시로)입니다.
  3. 차별점 축: 6개 축을 장마다 하나씩 또는 묶어서, 장난감 예시로 정의합니다. 이후 모든 논문 장에 같은 "축 띠"(6칸, 그 논문이 깊게 판 칸만 강조색)를 붙여 통일 표기로 씁니다.
  4. 논문 장(transformer 시리즈의 유도 장을 대신함): 데이터마다 "변화 장"으로 시작합니다. 앞 데이터의 샘플 하나(또는 파이프라인)가 이 데이터에서 무엇 하나가 바뀌어 새 샘플이 되는지를 같은 자리에서 steps로 보입니다(예: DAPO는 답 (a+√b)/c를 a+b+c를 묻는 문제로 바꿈, Skywork-OR1은 고정 난도 라벨을 학생 크기별 점수로 바꿈, Composition-RL은 두 문제를 답→변수로 연결). 이어서 그 데이터의 구축 파이프라인 그림과 규모·출처 카드를 둡니다. 논문 표기는 "논문 이름, 연도, arXiv ID" 한 줄이며, NuminaMath는 arXiv가 없으므로 "기술 보고서"로 적습니다.
  5. 갈래 순서: 출발점(NuminaMath) → SFT 갈래(s1/LIMO → OpenMathReasoning → OpenThoughts → Nemotron-Math) → RLVR 갈래(Big-Math → DAPO-Math-17K → DeepMath-103K → Skywork-OR1 → PromptCoT 2.0 → Composition-RL). PromptCoT 2.0은 RLVR과 SFT 둘 다에 쓰이지만 RLVR 갈래의 "합성" 전환점으로 둡니다.
  6. 요약표: 데이터 이름, 연도, 갈래, 깊게 판 축, 문제 출처, 규모. 한 장에 6행 안팎이 넘으면 갈래별로 나눕니다.
  7. 채택 현황: Olmo 3 Think의 SFT·RL 구성, Nemotron 3 Nano·Ultra의 SFT·RLVR 구성을 막대나 비율 그림으로 보입니다. 비공개 모델(Qwen3 이후, DeepSeek, Kimi, GLM, MiniMax)은 "수학 데이터 구성 비공개" 한 줄입니다.
  8. 남은 문제: ATLAS(소수 원천 파생과 누출), What Should We Remove?(오염 제거가 잘못 지우는 비용), MagicBeanStalk(zero-advantage trap과 policy 맞춤 합성), 다음 원천 후보(An Open Recipe for IMO Gold의 자연어 증명 데이터, ResearchMath-14K)입니다. 이들은 핵심 데이터가 아니라 2026 후보이므로 장을 길게 쓰지 않고 한 장에 둘 안팎으로 묶습니다.
- 사용자 결정(2026-12-21): 여러 deck에 걸치는 논문은 주 deck 한 곳에만 논문 장을 둡니다. OpenThoughts는 이 deck이 주 deck입니다(17 Mixture deck은 이름만). 도메인 혼합 비율은 17 deck 몫이라 한 줄 안내로 넘깁니다.
- 탈락 후보(MetaMath, WizardMath, rStar-Math, OpenR1-Math, AceReason, Polaris-53K 등)는 계보도에 흐린 노드로 이름만 둘 수 있고 장은 만들지 않습니다.
- 형식 증명(Lean) 데이터는 범위 밖이므로 다루지 않습니다.

## 사실

경로 약어: R = `series/data/research/01-math.md`(조사 파일, 2026-12-21 2차 웹 조사로 원문 대조 완료). 모든 수치는 R의 해당 줄과 R이 인용한 원문(arXiv abs, HF 데이터셋 카드)으로 대조합니다. 원문 대조가 불가능한 것은 R의 "미확인 항목"에 있으며, 그런 주장은 deck에 넣지 않거나 "미확인"으로 짧게 표시합니다.

| 사실 | 값과 조건 | 얻은 방법 |
|---|---|---|
| 결론·계보 요약 | 두 갈래 분기와 2026 쟁점 | R 3~5줄 |
| 차별점 축 6개 | 정의와 경쟁 지점 | R 17~26줄 |
| NuminaMath (2024, 기술 보고서) | 859,608 문제. 원천 cn_k12 276,591, olympiads 150,581, orca_math 153,334, synthetic_math 167,895, synthetic_amc 62,111, aops_forum 30,201, MATH 7,478, GSM8K 7,345, amc_aime 4,072. OCR·분할·번역·CoT 재정렬·답 표준화. 오염 제거 여부는 미확인 | R 32·46~51줄, HF NuminaMath-CoT 카드 |
| s1 (2025, 2501.19393) | 후보 59,029개에서 품질·난도·다양성으로 1,000개 | R 33·53~59줄, arXiv |
| LIMO (2025, 2502.03387) | 후보 2,125개에서 800개 | R 33·56줄, arXiv |
| Big-Math (2025, 2502.17387) | RL용 세 조건(uniquely verifiable, open-ended, closed-form), 250K 이상, 객관식 47K를 open-ended로 재구성 | R 34·61~66줄, arXiv |
| DAPO-Math-17K (2025, 2503.14476) | 모든 답을 정수로 바꾸도록 문제 수정, 17K prompt. HF 공개본 1,791,700행(반복 저장), 175개 모델 사용 | R 35·68~74줄, arXiv, HF 카드 |
| DeepMath-103K (2025, 2504.11456) | 난도 5~9 중심, 다수 benchmark 대비 오염 제거, 문제당 R1 풀이 3개, 103K | R 36·76~81줄, arXiv |
| OpenMathReasoning (2025, 2504.16891) | AoPS 540K 문제, 장문 CoT 3.2M, TIR 1.7M, GenSelect | R 37·83~88줄, arXiv |
| Skywork-OR1 (2025, 2505.22312) | 수학 약 105K·코드 14K, 문제마다 1.5B/7B/32B 학생별 난도 점수 0~16, 양 끝(0·16) 제외 | R 38·90~95줄, arXiv, HF 카드 |
| OpenThoughts (2025, 2506.04178) | 1,000회 이상 통제 실험, 6단계 파이프라인, teacher QwQ-32B, OpenThoughts3-1.2M(수학 850K, 코드 250K, 과학 100K), 질문당 16개 응답 | R 39·97~102줄, arXiv, HF 카드 |
| PromptCoT 2.0 (2025, 2509.19894) | rationale EM loop로 문제 합성, SFT 코퍼스 4,766,890 prompt, Qwen3-30B-A3B-Thinking-2507 self-play로 AIME 24/25 +4.4/+4.8 | R 40·104~109줄, arXiv |
| Nemotron-Math (2025, 2512.15489) | gpt-oss-120b high/medium/low × TIR 유무, 생성 7.5M(필터 전), 공개 7,085,839(low 1,718,159, medium 2,502,305, high 2,865,375), 문제 347K = AoPS 85K + StackExchange-Math 262K, 설정마다 8개 풀이, 포럼 답 교정 | R 41·111~116줄, arXiv, HF Nemotron-Math-v2 카드 |
| Composition-RL (2026, 2602.12036) | pass rate 1 prompt 증가가 병목, 순차 조합, MATH 약 12K에서 MATH-Composition-199K, Physics-MATH-Composition-141K | R 42·118~123줄, arXiv |
| Olmo 3 Think 채택 | SFT 최대 원천 OpenThoughts 3 941,166 prompt. Math RLVR 30,180 = OMEGA 15,000 + AceReason-Math 6,598 + ORZ 2,999 + KlearReasoner MathSub 2,999 + DAPO-Math 2,584 | R 155줄, HF Dolci 카드 |
| Nemotron 3 Nano 채택 | SFT에 Nemotron-Math-v2 일부, RLVR 수학 = DAPO 17K + Skywork-OR1 수학 104K | R 156줄, Nano 기술 보고서, HF 카드 |
| Nemotron 3 Ultra / 3.5 Lightning 채택 | Nemotron-SFT-Math-v4: 545,431 샘플(CoT 285,516, TIR 259,915), DeepSeek-V4-Pro teacher | R 157줄, HF 카드 |
| ATLAS (2026, 2605.26971) | 공개 RLVR 1.45M 인스턴스(1,450,827)의 99.7% 이상을 20개 원천으로 추적. 14개 benchmark 대비 세트 전체에서 누출 36,148개 발견. DAPO++는 원래 DAPO의 누출 인스턴스를 StackExchange 원천 인스턴스로 교체(교체 수 미확인) | R 130·51줄, arXiv |
| What Should We Remove? (2026, 2610.21229) | 16개 코퍼스 1,673,514 항목 감사, cosine 0.80 semantic 필터의 제거 표본 59건 중 52건(88%)이 잘못된 제거 | R 131줄, arXiv |
| MagicBeanStalk (2026, 2610.12659) | 공개 RLVR 수학 코퍼스의 약 88%가 zero-advantage trap, gpt-oss-120b 61.2 → 69.8(원천 78K 전체 학습은 +1.1), 데이터 공개 여부 미확인 | R 128줄, arXiv |
| An Open Recipe for IMO Gold (2026, 2609.10712) | AoPS 증명 15,818문제, trace 합 414,890, RL 9,597문제, CC BY 4.0, IMO 2026 금메달선(30/42) | R 127줄, arXiv |
| ResearchMath-14K (2026, 2605.28003) | 연구 수준 문제 14,056개, 같은 시작 checkpoint 대비 +2.1(Nemotron-SFT-Math-v4는 -0.5) | R 129줄, arXiv |

## 비교

없음

## 결정과 남은 일

- 대화에서 정한 것(2026-12-21):
  - 도메인별 deck 17개 분류를 확정했고, 이 deck이 파일럿이다. 파일럿 피드백을 시리즈 공통 원칙 파일로 정리한 뒤 나머지를 만든다.
  - 각 논문 장은 "그 데이터가 스스로 내세우는 차별점(어떤 aspect를 깊게 고려했는가)"이 드러나야 한다(사용자 요청).
  - deck은 구축 방법의 계보를 본문으로 두고 끝에 데이터셋 요약표를 붙인다(사용자 선택 "둘 다").
  - 선정 기준: 계보의 전환점이거나 2026년 12월에 실제로 쓰이는 데이터. s1/LIMO는 2026 recipe 채택은 없지만 전환점이라 남긴다.
  - 여러 deck에 걸치는 논문은 주 deck 한 곳에만 장을 둔다.
- 미확인(화면에 그 주장이 있을 때만 각주에 짧게): NuminaMath 오염 제거(보고서 §3.4로 확인됨, 2026-12-21), Olmo 3 SFT 중 수학 비중, Nemotron 3 Ultra RL 수학 prompt 구성, DAPO++ 최종 규모, MagicBeanStalk 데이터 공개 여부, 비공개 모델의 수학 데이터 구성(R 161~171줄).

## 참고

- 조사 파일: R
- 시리즈 조사 지침과 사용자 결정: `../../research/BRIEF.md`
- 자매 시리즈 공통 원칙과 구현 예: `series/transformer/decks/PRINCIPLES.md`, 같은 폴더의 `03-linear-attention-ssm/`, `04-hybrid/`
