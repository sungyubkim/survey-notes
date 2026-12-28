# Factuality / Honesty / Abstention post-training 데이터 조사

## 결론

이 도메인의 데이터는 "정답 텍스트를 더 모으는 일"이 아니라 "모델이 이미 아는 것과 모르는 것의 경계를 라벨로 만드는 일"로 진화했습니다. 2023년에는 자동 사실성 점수로 선호쌍을 만들거나(FactTune) 모델이 맞히는 질문과 틀리는 질문을 나눠 정답 뒤에 "I am sure"·"I am unsure"를 붙인 SFT 데이터(R-Tuning)가 출발점이었고, 2024년에는 자기 생성 응답과 knowledge probing으로 경계를 모델 자신에게 맞추는 방식(FLAME, Llama 3)이 공개 모델 recipe에 들어갔습니다. 2025년부터는 오프라인 데이터 대신 online RL의 보상 설계가 데이터의 역할을 대신합니다. 답 없는 문제를 RL 데이터에 섞고(SUM), 기권을 별도 등급으로 보상하며(TruthRL), 장문은 검색 기반 claim 검증 보상(Learning to Reason for Factuality, Binary RAR)으로 학습합니다. 2026년 12월 현재 표준은 "답할 수 있는 문제와 답할 수 없는 문제를 섞은 RL 프롬프트 풀 + 정답/기권/환각을 구분하는 보상"이며, 장문 쪽은 grounding 보상이 정보량을 줄이는 부작용(덜 답하기)을 질문별 rubric coverage로 상쇄하는 단계(From Refuse to Richness)에 와 있습니다.

## 범위

- 넣는 것: 사실 오류(extrinsic hallucination)를 줄이는 SFT·Preference·RL 데이터, 모르는 질문에 기권하도록 가르치는 데이터, 답 없는(unanswerable) 문제 데이터, verbalized confidence calibration을 학습시키는 데이터와 보상, 장문 응답의 사실성 보상.
- 빼는 것: factuality benchmark(SimpleQA, FActScore, LongFact, AbstentionBench 등)는 선정하지 않고 "동기"로만 언급합니다. vault `Data/Factuality/Evaluation/`의 8편은 모두 여기서 제외했습니다. CoT faithfulness(추론 과정을 정직하게 드러내는지)와 자기 잘못 고백(Confessions)은 사실성이 아니라 정직성 감시 문제라서 뺍니다.
- 인접 deck 경계:
  - 14 Preference / Reward: 일반 helpfulness 선호 데이터와 reward model은 14에서 다룹니다. 여기서는 사실성 축만 분리한 선호쌍(FactTune, FLAME의 사실성 분기)만 다룹니다.
  - 15 Safety: 유해 요청 거부와 과잉 거부는 15에서 다룹니다. 여기서의 "거부"는 지식 부족에 따른 기권(abstention)입니다. CoCoNot처럼 두 영역을 함께 담은 데이터는 15에 두고 여기서는 채택 현황에서만 언급합니다.
  - 07 Search agent: 검색 에이전트의 기권 보상(AWA-RL)은 2026 후보로만 둡니다.

## 차별점 축

1. **지식 경계 라벨링**: 질문마다 "모델이 아는가"를 어떻게 정하는가. 다중 샘플 정답률, 자기 생성 응답, 지식 탐침(knowledge probing) 중 무엇으로 경계를 추정하는지를 두고 경쟁합니다.
2. **사실성 검증 신호**: 응답이 맞는지 누가 판정하는가. 검색 기반 claim 검증(FActScore·VeriScore 계열), 참조 답안 대조 LLM judge, 모델 confidence 중 어느 것을 쓰고 비용과 신뢰도를 어떻게 맞추는지를 경쟁합니다.
3. **기권·불확실성 보상 형태**: 기권을 정답·오답과 어떻게 구분해 보상하는가. 이진, 삼진(ternary), 연속 proper scoring rule, 조건부 분할 보상 중 무엇이 과잉 기권과 과신을 동시에 피하는지를 경쟁합니다.
4. **답 없는 문제 합성**: 답이 존재하지 않는 질문을 어떻게 만들고 어떤 비율로 섞는가. 조건 삭제·모순 주입 같은 변형 규칙과 혼합 비율을 경쟁합니다.
5. **장문 정보량 보존**: 사실성 보상이 "덜 말하기"로 해킹되지 않게 하는 장치. 상세도 항, 이진 보상, 질문별 rubric coverage 중 무엇이 유용성을 지키는지를 경쟁합니다.
6. **일반 능력 보존**: 사실성 학습이 instruction following, 수학, 코드 성능을 깎지 않는지. 데이터 혼합과 보상 설계로 trade-off를 얼마나 줄이는지를 경쟁합니다.

## 핵심 논문 (10편, 시간순)

| # | 논문 | 연도 | arXiv ID | 갈래(SFT/Pref/RLVR/Env) | 깊게 판 축 | 앞 데이터의 한계 → 이 논문이 바꾼 것 | 규모 | vault 노트 |
|---:|---|---|---|---|---|---|---|---|
| 1 | Fine-tuning Language Models for Factuality (FactTune) | 2023 | 2311.08401 | Pref | 2 사실성 검증 신호 | 사람 사실성 라벨이 비쌈 → 검색 기반 또는 모델 confidence 기반 자동 사실성 순위로 DPO 선호쌍 생성 | 전기 355명, 의료 QA 200개 질환(선호쌍 총수 미확인) [1] | 없음 |
| 2 | R-Tuning: Instructing LLMs to Say 'I Don't Know' | 2023 | 2311.09677 | SFT | 1 지식 경계 라벨링 | instruction tuning이 모르는 질문에도 답을 강요 → 모델 지식과 학습 데이터의 교집합으로 나눠 정답 라벨은 두고 "I am sure/unsure"를 덧붙인 SFT 데이터 구성 | ParaRel 5,575 · MMLU 2,448 · WiCE 3,470 · HotpotQA 10,000 · FEVER 10,000(다중 과제 합 31,493) [2] | 없음 |
| 3 | FLAME: Factuality-Aware Alignment for LLMs | 2024 | 2405.01525 | SFT + Pref | 1, 2 | 사람이 쓴 응답이 새 지식을 주입해 환각을 늘림, 단일 보상 DPO가 길이·상세함을 선호 → 사실 기반 지시에는 사전학습 모델의 few-shot 자기 응답을 SFT 타깃으로, DPO는 지시 따르기 쌍과 사실성 쌍을 분리 | 지시 따르기 쌍 18,603 + 사실성 쌍 4,211 [3] | `Data/Factuality/Preference/FLAME-Factuality-Aware-Alignment-for-Large-Language-Models.md` |
| 4 | The Llama 3 Herd of Models (4.3.6 Factuality) | 2024 | 2407.21783 | SFT | 1 | 원문은 앞 데이터 한계를 밝히지 않음(동기는 과신과 "know what it knows" 원칙, Gekhman et al. 2024 · Mielke et al. 2020 인용) → 사전학습 스니펫에서 질문 생성, 다중 샘플을 원문 대조로 채점해 일관되게 틀리는 질문에 refusal 생성하는 knowledge probing | 비공개(보고서가 밝히지 않음) [4] | 없음 |
| 5 | The Hallucination Tax of Reinforcement Finetuning (SUM) | 2025 | 2505.13988 | RLVR | 4 답 없는 문제 합성 | 정답 보상 RFT가 거부율을 80% 넘게 떨어뜨림 → DeepScaleR 문제를 o3-mini로 답 없는 변형(SUM)으로 바꿔 RL 데이터에 10% 혼합 | 테스트 246문항(사람 검증), 학습 풀 40,007문항 중 비율로 치환(10% 설정에서 약 4,000문항) [5] | `Data/Factuality/RLVR/The-Hallucination-Tax-of-Reinforcement-Finetuning.md` |
| 6 | Beyond Binary Rewards: Training LMs to Reason About Their Uncertainty (RLCR) | 2025 | 2507.16806 | RLVR | 3 기권·불확실성 보상 | 이진 정답 보상이 calibration을 망가뜨림 → 정답 보상 + Brier score로 verbalized confidence를 함께 학습, 관련 문단 수를 조작한 HotpotQA 변형 데이터 | HotpotQA-Modified 20,000, Big-Math Digits 15,000 [6] | `Data/Factuality/RLVR/Beyond-Binary-Rewards-Training-LMs-to-Reason-About-Their-Uncertainty.md` |
| 7 | Learning to Reason for Factuality | 2025 | 2508.05618 | SFT + RLVR | 2, 5 | FActScore류를 online 보상으로 쓰면 덜 상세하고 덜 관련된 답으로 해킹 → 정밀도·상세도·적합성 복합 보상과 5초 VeriScore, WildChat 스타일 + LongFact 사실성의 합성 프롬프트 | 합성 프롬프트 7k(SFT 3k / RL 4k) [7] | `Data/Factuality/RLVR/Learning-to-Reason-for-Factuality.md` |
| 8 | TruthRL: Incentivizing Truthful LLMs via RL | 2025 | 2509.25760 | RLVR | 3 | 이진 보상이 기권과 환각을 같은 벌점으로 뭉갬, R-Tuning류는 과잉 보수화 → 정답 +1 / 기권 0 / 환각 -1 삼진 보상, 지식 경계 라벨 없이 GRPO | CRAG 단일 학습셋(문항 수 원문에 없음) [8] | `Data/Factuality/RLVR/TruthRL.md` |
| 9 | Train for Truth, Keep the Skills: Binary Retrieval-Augmented Reward (Binary RAR) | 2025 | 2510.17733 | RLVR | 5, 6 | 연속 사실성 보상이 스타일 왜곡으로 유용성 하락 → 검색 문서와 모순이 하나라도 있으면 0인 이진 보상, WildChat에서 검증 가능한 프롬프트만 선별하고 문서를 사전 캐시 | 배치 16 프롬프트, 약 2,000 step, 최대 4 epoch(프롬프트 총수 미확인) [9] | `Data/Factuality/RLVR/Train-for-Truth-Keep-the-Skills-Binary-Retrieval-Augmented-Reward-Mitigates-Hallucinations.md` |
| 10 | From Refuse to Richness: Rubric Rewards for Long-Form Hallucination RL | 2026 (6월 제출, ID 2608) | 2608.12337 | RLVR | 5 | grounding 보상이 "덜 답하기"를 가르침, 길이·claim 수 proxy는 질문과 무관 → 질문별 required/optional key point rubric을 coverage 보상으로 쓰고 grounding과 덧셈으로 결합 | 학습 프롬프트 4,000(grounded 2,000 + WildChat open 2,000) [10] | `Data/Factuality/RLVR/From-Refuse-to-Richness-Rubric-Rewards-for-Long-Form-Hallucination-Reinforcement-Learning.md` |

### 논문별 상세

**1. FactTune (2311.08401)**
- 내세우는 차별점: 초록은 "without human labeling"으로 사람 라벨 없이 open-ended 생성의 사실성을 학습한다는 점과, 검색 기반 판정과 새로 제안한 retrieval-free(모델 confidence) 판정 두 가지로 선호 순위를 만든다는 점을 내세웁니다 [1].
- 파이프라인: 프롬프트(전기, 의료 질문)마다 여러 응답 샘플링 → 자동 사실성 점수(외부 지식 기반 일관성 또는 모델 자체 confidence)로 순위 → DPO. 전기는 355명(학습 296, 테스트 59)에 인물당 프롬프트 1개·응답 10개, 의료 QA는 200개 질환(학습 150, 테스트 50)에 질환당 프롬프트 6개·응답 6개입니다. 선호쌍 총수는 표에 없습니다 [1].
- 검증/필터: 점수 차로 선호쌍을 고르는 자동 판정만 씁니다.
- 영향: Llama-2 7B에서 Llama-2-chat 대비 전기 58%, 의료 40% 사실 오류율 감소를 보고했습니다 [1]. 이후 FLAME의 사실성 DPO 분기와 Learning to Reason for Factuality의 offline DPO baseline(3.7k 선호쌍)이 이 방식을 계승하고, 후자는 이 방식을 online 보상으로 바로 옮기면 해킹된다는 것을 보였습니다 [7].

**2. R-Tuning (2311.09677)**
- 내세우는 차별점: 기존 instruction tuning이 "모델이 그 지식을 아는지와 무관하게 문장을 완성하도록 강요한다"는 진단에서, 사전학습 파라미터의 지식과 학습 데이터의 차이를 먼저 식별한 뒤 refusal-aware 데이터를 만든다고 밝힙니다 [2].
- 파이프라인: 학습 질문에 대해 모델 예측과 정답 비교 → 맞히는 질문(지식 교집합 D1)과 틀리는 질문(D0) 분리 → 정답 라벨은 그대로 두고 D1에는 "I am sure", D0에는 "I am unsure"를 덧붙여 SFT 데이터 구성(padding, §2.2). 정답을 불확실성 표현으로 바꾸는 방식은 부록의 변형 R-Tuning-R이고(App. A.3), TruthRL이 재현한 R-Tuning은 이 relabel 방식입니다 [2][8].
- 검증/필터: 정답 대조만 씁니다. 학습 규모는 ParaRel 5,575, MMLU 2,448, WiCE 3,470, HotpotQA 10,000, FEVER 10,000이고 다중 과제 학습은 이 다섯을 섞습니다(합 31,493, App. A.1 Table 6) [2].
- 영향: 기권 능력이 OOD로 일반화되는 meta-skill이라는 관찰을 남겼습니다 [2]. TruthRL은 R-Tuning을 baseline으로 재현해 과잉 보수화 문제를 지적합니다 [8].

**3. FLAME (2405.01525)**
- 내세우는 차별점: 표준 정렬(SFT + DPO)이 사실성을 오히려 해친다는 진단에서 출발해, 사실 기반 지시에는 사람 응답 대신 사전학습 모델이 스스로 생성한 응답을 SFT 타깃으로 쓰고, DPO에서 사실성 보상을 지시 따르기 보상과 분리합니다 [3].
- 파이프라인: SFT 모델로 지시를 "Wikipedia 사실 지식이 필요한가"로 이분 분류 → 사실 기반 지시는 DRAGON+로 유사 예시 5개를 검색해 사전학습 모델에서 5-shot으로 10개 샘플 → FActScore 계열 검색 판정으로 사실성 쌍 구성, 나머지는 지시 따르기 RM으로 쌍 구성. 쌍 수(18,603 + 4,211)는 원문과 일치합니다 [3].
- 검증/필터: 사실성 보상 모델의 사람 판단 상관이 Kendall τ 0.34에 그치고(A.4 Table 8) 2021-12-20 Wikipedia 덤프에 고정되어 있다는(A.2) 한계가 있습니다 [3].
- 영향: "post-training은 새 지식을 넣지 말고 아는 것을 정렬해야 한다"는 원칙을 데이터 구성으로 구체화했고, 같은 해 Llama 3 recipe의 원칙과 맞닿습니다 [4].

**4. Llama 3 knowledge probing (2407.21783)**
- 내세우는 차별점: 보고서는 "post-training should align the model to 'know what it knows' rather than add knowledge"라는 원칙을 명시하고 hallucination-first 접근을 택했다고 밝힙니다 [4].
- 파이프라인(보고서 원문 6단계): 사전학습 데이터 스니펫 추출 → Llama 3로 사실 질문 생성 → 응답 샘플링 → 원문 맥락을 참조로 Llama 3 judge가 정답성 채점 → informativeness 채점 → 일관되게 informative하면서 틀린 응답에 대해 refusal 생성 [4]. 데이터 규모는 보고서가 밝히지 않습니다.
- 검증/필터: 사전학습 데이터 자체의 오류에 대비해 민감한 주제에 한정한 사람 라벨 사실성 데이터를 소량 추가합니다 [4].
- 영향: 공개 모델 기술 보고서가 factuality 데이터 생성 절차를 단계별로 공개한 대표 사례이며, Phi-4의 "usually correct면 정답, usually wrong이면 refusal" SFT/DPO 데이터도 같은 구조입니다 [11].

**5. Hallucination Tax / SUM (2505.13988)**
- 내세우는 차별점: RFT의 부작용을 "hallucination tax"로 명명하고, 표준 RFT가 거부율을 80% 넘게 떨어뜨리며 SUM을 10%만 섞어도 거부 행동이 회복된다고 밝힙니다 [5].
- 파이프라인: DeepScaleR(40,307문항) → o3-mini에 다섯 유형(핵심 정보 삭제, 모호한 핵심 정보, 비현실적 조건, 무관한 대상, 질문 삭제)으로 답 없는 변형 생성 → RFT 학습 풀(40,007문항)의 일부를 1/10/30/50% 비율로 SUM으로 치환. 논문은 학습용 SUM의 절대 수를 따로 쓰지 않으며, 10% 설정이면 약 4,000문항입니다 [5].
- 검증/필터: 저자 2인이 300개 샘플을 수동 검토했고 o3-mini 변형의 정확도를 86.93%로 보고했습니다. 테스트셋 246문항은 사람이 검증했습니다 [5].
- 영향: "RLVR 데이터에 답 없는 문제를 섞는다"는 recipe를 정착시켰고, Abstain-R1은 SUM 학습 split을 RL 데이터로 쓰며(§3.3) [12], Enhancing Reliability(2512.08944)는 SUM 학습 세트를 단문 학습 데이터에 섞어 수학 문제의 25%를 답 없는 문제로 두고(§3.1) SUM 거절률을 평가에도 씁니다 [25].

**6. RLCR (2507.16806)**
- 내세우는 차별점: 이진 정답 보상만 쓰는 RLVR이 calibration을 망가뜨린다는 문제를, 정답 보상과 유계(bounded) proper scoring rule(Brier)을 더한 보상으로 해결하며, 이 결합이 정확도와 보정을 동시에 최대화한다는 정리를 제시합니다 [6].
- 파이프라인: 프롬프트에 `<analysis>`, `<confidence>` 태그 추가 → HotpotQA distractor 세팅에서 관련 문단을 0/1/2개만 남기는 세 조건으로 균등 분할해 "정보가 부족한 문제"를 데이터로 만듦 → GRPO(Big-Math는 데이터셋이 제공하는 LLaMA-8B 정답률 0~70% 구간과 수치 답 문제로 필터, App. B.1) [6].
- 검증/필터: 참조 답안 대조, 수학 쪽은 선택적 SFT warmup.
- 영향: 기권을 이산 행동으로 두지 않고 confidence 보고를 항상 학습시키는 계열의 기준점입니다. 2026년 Abstention collapse 논문(2608.00301)은 이산 기권 행동이 붕괴하는 이유를 증명하고 같은 방향(strictly proper score + 배포 시 임계값)을 처방합니다 [13].

**7. Learning to Reason for Factuality (2508.05618)**
- 내세우는 차별점: 초록은 FActScore 같은 자동 평가를 online RL 보상으로 그대로 쓰면 "less detailed or relevant responses"로 해킹된다고 지적하고, factual precision·detail level·answer relevance를 동시에 보는 보상을 제안합니다 [7].
- 파이프라인: Llama-4-Maverick에 WildChat 프롬프트 4개와 LongFact 프롬프트 2개를 예시로 주고 "현실적이면서 사실 지식을 요구하는" 프롬프트 7k 생성 → 3k로 seed SFT(VeriScore 최고 정밀도 응답을 타깃) → 4k로 GRPO, 보상은 F/(T+1) + λlog(1+F) + μ·적합성 지표이고, 주 모델은 상세도 항을 뺀 λ=0, μ=0.1입니다(§5.1) [7].
- 검증/필터: VeriScore를 배치화·비동기 검색으로 응답당 2분에서 5초로 줄였습니다 [7]. 인간 검증은 없습니다.
- 영향: 6개 장문 factuality 벤치마크에서 환각률 23.1포인트 감소, 상세도 23% 증가를 보고했습니다. 이 headline은 λ=0, μ=0.1 주 모델의 결과이고, 상세도 항을 더하면 승률이 36.9%(μ=0) 또는 45.7%(λ=0.1)로 떨어집니다(Table 2) [7]. 장문 사실성 RL의 첫 recipe로 Binary RAR와 Rubric Rewards의 직접 비교 대상입니다.

**8. TruthRL (2509.25760)**
- 내세우는 차별점: 초록은 정확도만 최적화하면 환각이, 기권만 장려하면 과잉 보수화가 생긴다고 보고, 정답·환각·기권을 구분하는 "simple yet effective ternary reward"를 제안합니다 [8].
- 파이프라인: CRAG 질문 → GRPO 롤아웃 → Llama3.3-70B judge가 참조 답안과 대조해 3분류 → 삼진 보상. 지식 경계 탐침(256회 샘플 중 정답 0이면 OOK)은 baseline(R-Tuning, RFT) 재현과 TruthRL의 knowledge-enhanced 변형 보상에 함께 쓰고, 그 변형은 정적 탐침 때문에 이득이 없었습니다(§3.1, §3.2, §4.4 Table 2) [8]. 평가는 Llama3.3-70B 등 세 judge로 합니다(Table 4) [8].
- 검증/필터: 부록 A Table 8이 rule-based verifier 학습을 비교하며, LLM judge를 rule-based로 바꾸면 과잉 기권으로 붕괴하므로 judge 품질이 전제입니다 [8].
- 영향: 환각률 43.5% → 19.4%, truthfulness 5.3% → 37.2%를 보고했고 ICML 2026에 실렸습니다. 이 headline은 Llama3.1-8B-Instruct, CRAG, 검색 설정에서 프롬프팅 대비이고, 보상 설계의 통제 비교는 이진 대 삼진(환각 39.5% → 19.4%)입니다(Table 1, Table 2). 검색 없는 설정의 Qwen2.5-7B 평균 환각은 61.4% → 12.9%로 조건에 따라 크게 다릅니다 [8]. TruthRL을 인용해 정적 삼진 보상의 기권 붕괴를 다룬 2026 후속은 KARL(2604.22779 §2)과 2608.00301(§7)입니다 [21][13]. Rewarding Intellectual Humility(2601.20126)는 TruthRL을 인용하지 않고 삼진 보상을 Godin et al. 2019에서 가져오며, AWA-RL(2607.10738)은 SUM을 인용하고 질의별로 기권 보상을 동적으로 정합니다 [14][15].

**9. Binary RAR (2510.17733)**
- 내세우는 차별점: 초록은 연속 보상과 달리 "entirely factually correct"일 때만 1을 주는 이진 보상이 open-ended 생성과 다운스트림 성능 저하 없이 환각을 줄인다고 밝힙니다 [9].
- 파이프라인: WildChat 프롬프트 중 gpt-4.1 분류로 검증 가능한 사실 내용이 있는 것만 선별 → 프롬프트당 Google Search로 최대 10개 웹페이지를 사전 크롤·캐시(문서 3개 미만 폐기) → 롤아웃 전체를 한 번에 모순 판정 → online RL. 선별·크롤 절차는 원문 부록 C와 일치하며, 학습 설정은 배치 16 프롬프트, 약 2,000 step, 최대 4 epoch입니다 [9].
- 검증/필터: "모순 없음"을 1로 주므로 캐시 밖 주장은 검증되지 않을 수 있습니다(§3.3) [9].
- 영향: 장문 환각률 39.3% 감소, PopQA와 GPQA 오답 각각 44.4%, 21.7% 감소, instruction following·수학·코드 성능 유지를 보고했고 기권이 학습 중 자연히 나타났습니다 [9].

**10. From Refuse to Richness (2608.12337)**
- 내세우는 차별점: 초록은 unsupported claim 벌점이 grounding을 올리지만 "teach models to answer less"라고 지적하고, 질문마다 required/optional 정보를 명시한 key-point rubric을 평가와 보상에 동시에 쓴다고 밝힙니다 [10].
- 파이프라인: 두 생성기(GPT-5.4, Gemini 3 Flash)로 질문별 rubric을 생성하고 GPT-OSS-120B가 병합 → 학습 프롬프트 4,000개(Wang et al. (2025), 즉 Enhancing Reliability의 grounded pool 2,000 + WildChat open 2,000) → grounding·rubric coverage·relevance를 덧셈 결합한 다섯 보상 변형을 GRPO로 비교 [10].
- 검증/필터: 75문항 pilot으로 rubric 합집합이 다양한 모델 답변 내용을 포괄하는지 확인했습니다 [10]. 재현 분산 보고가 없습니다.
- 게재 시점: abs 페이지의 submission history는 v1(2026-06-03) 하나뿐이어서 버전 갱신이 아니라 v1 자체가 6월에 제출되고 8월 ID를 받았습니다. arXiv 식별자 안내는 YYMM이 연·월이라고만 적으므로 공고 지연으로 추정할 뿐 원인은 확정하지 못했습니다 [10][23].
- 영향: 14 Preference deck의 rubric 보상 흐름이 장문 사실성으로 들어온 사례이며, grounding만 보상하면 rubric coverage가 0.459 → 0.334, claim 수가 16.0 → 11.7로 줄어 "덜 답하게" 된다는 trade-off를 정량화했습니다. 원문은 기권률을 재지 않았고 "refusal-like mode"는 DeepSeek 결과에 대한 추측입니다(Abstract, §7) [10].

## 2026 최신 후보

1. **Abstain-R1** (2604.17073, 2026-04): 답할 수 없는 질의에서 기권뿐 아니라 "무엇이 빠졌는지" 해명까지 검증 가능한 보상으로 학습합니다. 기권 0.3 + 해명 일치 0.7의 조건부 분할 보상으로 3B 모델이 DeepSeek-R1과 경쟁한다고 보고했습니다. RL 데이터 절의 "SUM Preprocessing"에서 SUM 분포를 학습에 쓰며, ACL 2026에 실렸습니다 [12].
2. **Reinforcement Learning with Metacognitive Feedback (RLMF)** (2606.32032, 2026-06): 표현된 불확실성과 내부 확신을 일치시키는 faithful calibration을 목표로, PopQA 한 데이터셋과 자기 채점 기반 데이터 선택으로 학습합니다(vault 노트 기준). calibration 계열이 "정확한 숫자"에서 "언어 표현의 충실성"으로 넘어가는 사례입니다.
3. **To Answer or to Abstain (AWA-RL)** (2607.10738, 2026-07): 검색 에이전트 RL이 검색 실패 시 지어낸 답을 벌하지 않는 문제를 짚고, 질의별 사전 능력과 on-policy 관측으로 기권 보상을 동적으로 조정합니다 [15]. arXiv comment와 검색에서 학회 채택 근거를 찾지 못해 학회 표기는 하지 않습니다 [22][24]. 07 Search agent deck과 경계에 있습니다.
4. **Abstention as an Action Can Kill Both the Reward Gradient and the KL Anchor** (2608.00301, 2026-07): +1/-λ/0 오답 벌점 규칙에서 이산 기권 행동이 전면 거부로 붕괴하는 조건을 증명하고, GRPO 그룹 정규화가 설계한 벌점을 1로 바꿔 버린다는 점을 보입니다. 처방은 confidence 보고를 strictly proper score로 학습하고 배포 시 임계값으로 기권하는 것입니다 [13]. TruthRL류 삼진 보상의 이론적 한계를 정면으로 다룹니다.
5. **HARPO** (2610.03063, 2026-10): 환각 판정 생성형 RM이 hallucination-free로 판정한 출력에만 writing 보상을 켜고, creative writing에서 환각 중심 과제로 커리큘럼을 옮겨 사실성과 창작성을 함께 학습합니다 [16]. 12 Writing deck과 경계에 있습니다.
6. **KARL: Mitigating Hallucinations in LLMs via Knowledge-Boundary-Aware Reinforcement Learning** (2604.22779, 2026-04): GRPO 그룹 내 응답 통계로 지식 경계를 online 추정해 정답과 기권 보상을 동적으로 바꾸고, 2단계 학습으로 "abstention trap"을 피한다고 보고합니다. 차별점 축 1(지식 경계 라벨링)을 오프라인 탐침에서 online 추정으로 옮긴 사례이고, 같은 문제를 이론으로 다룬 2608.00301과 짝을 이룹니다 [21].

## 탈락 후보

- Alignment for Honesty (2312.07000): 정직성 정렬 정의와 프레임은 의미 있지만 이후 데이터 계보에서 R-Tuning과 역할이 겹칩니다.
- Does Fine-Tuning LLMs on New Knowledge Encourage Hallucinations? (2405.05904): "새 지식 SFT가 환각을 늘린다"는 동기 근거로 쓰이는 분석 논문이며 데이터 기여가 아닙니다.
- KnowRL (2506.19807): 사고 과정에 사실성 보상을 넣었지만 채택과 후속 인용에서 Learning to Reason for Factuality에 밀립니다.
- Why Language Models Hallucinate (2509.04664): 평가가 추측을 보상한다는 분석으로 동기 근거에만 씁니다.
- Knowledge-Level Consistency RL (KLCF, 2509.23765): 검색 없는 장문 사실성 보상으로 흥미롭지만 rubric/checklist 계열은 From Refuse to Richness로 대표합니다.
- Enhancing Reliability across Short and Long-Form QA (2512.08944, vault 있음): short/long/unanswerable 세 형식 합성이 SUM, Learning to Reason for Factuality, Binary RAR와 겹칩니다. 학습 pool은 From Refuse to Richness가 재사용합니다.
- Learning the Boundary of Solvability (UnsolvableQA, 2512.01661, vault 있음): 모순 주입(Reverse Construction)은 SUM의 변형 규칙과 같은 갈래이며 학습셋이 637문항이고 퍼즐 도메인 중심입니다.
- Training LLMs for Honesty via Confessions (2512.08093, vault 있음): 사실성이 아니라 자기 잘못 보고에 관한 정직성 감시로, 15 Safety 경계입니다.
- Reducing Hallucinations via Factuality-Aware Preference Learning (F-DPO, 2601.03027, vault `Training/` 아래): 선호쌍 뒤집기와 마진 조정이라 데이터보다 손실 함수 기여입니다.
- ICPO (2601.15330, vault 있음): 조건 불완전 프롬프트 증강으로 명확화 요청을 보상하지만 수학 다중 턴에 한정되어 10 Instruction following 쪽 주제에 가깝습니다.
- Rewarding Intellectual Humility (2601.20126): 삼진 보상을 MedMCQA·Math에 적용했습니다. TruthRL을 인용하지 않고 Godin et al. 2019에서 삼진 보상을 가져옵니다.
- Features as Rewards (2602.10067, vault 있음): 내부 probe를 보상으로 쓰는 interpretability 기법 기여입니다.
- MARGO (2607.05861): thinking/non-thinking 혼합 롤아웃 advantage 정규화로 알고리즘 기여입니다.
- Beyond Outcome Rewards: Post-Rationale Distribution Optimization for Selective Prediction in Reasoning Models (2609.38850, 2026-09-30 v1, 2026-11-01 v2, vault 노트 제목은 "OpenJev-RLCD"): selective prediction 보상 알고리즘 기여이며 vault 노트 제목과 arXiv 제목이 다릅니다 [22].
- Rewarding Efficient Reasoning Improves Abstention (2609.20846), Honesty Is a Race (2611.15779), LLMs Memorize Their Own Hallucinations (2611.26863): 보상 설계 분석·이론 논문이라 데이터 계보에서 뺍니다.
- vault `Data/Factuality/SFT/` 2편(2610.35295 self-attribution, 2506.22777 reward hacking verbalization): CoT faithfulness 주제라 이 도메인 범위 밖입니다.

## 2026년 12월 채택 현황

- **Llama 3**: 사전학습 스니펫 기반 knowledge probing으로 refusal 데이터를 생성하고, 민감한 주제는 사람 라벨 사실성 데이터를 소량 추가합니다 [4].
- **Phi-4**: 기본 모델이 대체로 맞히는 질문은 (질문, 정답), 대체로 틀리는 질문은 (질문, refusal), 가짜 질문은 (bogus question, refusal)로 SFT 데이터와 DPO 쌍을 만들었습니다 [11].
- **Kimi K2**: Verifiable Rewards Gym에 sentence-level faithfulness judge를 학습해 문맥 근거 없는 사실 주장을 잡는 보상 모델로 쓰고, self-critique rubric 보상의 기준에도 factuality를 넣었습니다 [17].
- **Tulu 3 / Olmo 3**: Tulu 3 SFT mixture에 CoCoNot 10,983 프롬프트가 들어가며, CoCoNot은 incomplete·unsupported·indeterminate 요청에 대한 비순응을 포함합니다 [18][19]. Olmo 3 보고서 원문 표에는 Think SFT CoCoNot 10,227, Instruct SFT CoCoNot 10,957, Instruct DPO 2,203이 있습니다 [20]. 두 recipe 모두 사실성 전용 RL 데이터는 확인하지 못했습니다.
- **연구 recipe**: SUM 혼합(2505.13988)은 Abstain-R1이 학습에 [12], Enhancing Reliability가 학습(수학 문제의 25%)과 평가에 [25] 재사용하고, Enhancing Reliability의 grounded pool은 From Refuse to Richness가 재사용합니다 [10]. TruthRL의 정적 삼진 보상은 2026년 KARL과 2608.00301이 기권 붕괴 문제로 이어받았습니다 [21][13].
- DeepSeek-V3.2, Qwen3 계열, GLM, MiniMax, Nemotron의 사실성 전용 post-training 데이터는 이번 조사에서 확인하지 못했습니다.

## 미확인 항목

1. FactTune(2311.08401)의 선호쌍 총수.
2. Llama 3 knowledge probing 데이터의 규모(보고서가 밝히지 않음).
3. TruthRL 학습에 쓴 CRAG 문항 수.
4. Binary RAR 학습 프롬프트 총수.
5. DeepSeek-V3.2, Qwen3, GLM-4.5, MiniMax, Nemotron의 사실성 전용 데이터 채택 여부.
6. 2608.12337, 2512.08944, 2609.20846의 ID 연월과 최초 게재일이 1~2개월 어긋나는 원인(2608.00301은 월말 제출로 보임).
7. vault 노트 `OpenJev-RLCD-A-Working-RLCD-Implementation.md`와 arXiv 2609.38850이 같은 논문인지(vault 노트 본문을 대조하지 않음).

## References

[1] Fine-tuning Language Models for Factuality, https://arxiv.org/abs/2311.08401 (Table 1은 https://arxiv.org/html/2311.08401)
[2] R-Tuning: Instructing Large Language Models to Say 'I Don't Know', https://arxiv.org/abs/2311.09677
[3] FLAME: Factuality-Aware Alignment for Large Language Models, https://arxiv.org/abs/2405.01525
[4] The Llama 3 Herd of Models (4.3.6절), https://arxiv.org/abs/2407.21783
[5] The Hallucination Tax of Reinforcement Finetuning, https://arxiv.org/abs/2505.13988
[6] Beyond Binary Rewards: Training LMs to Reason About Their Uncertainty (부록 B), https://arxiv.org/abs/2507.16806
[7] Learning to Reason for Factuality, https://arxiv.org/abs/2508.05618
[8] TruthRL: Incentivizing Truthful LLMs via Reinforcement Learning (Table 4, 부록 A Table 8), https://arxiv.org/abs/2509.25760
[9] Train for Truth, Keep the Skills: Binary Retrieval-Augmented Reward Mitigates Hallucinations (부록 C), https://arxiv.org/abs/2510.17733
[10] From Refuse to Richness: Rubric Rewards for Long-Form Hallucination Reinforcement Learning, https://arxiv.org/abs/2608.12337 (본문 데이터 절은 https://arxiv.org/html/2608.12337)
[11] Phi-4 Technical Report, https://arxiv.org/abs/2412.08905
[12] Abstain-R1: Calibrated Abstention and Post-Refusal Clarification via Verifiable RL, https://arxiv.org/abs/2604.17073
[13] Abstention as an Action Can Kill Both the Reward Gradient and the KL Anchor: Collapse Law and Repair for Error-Penalized Reinforcement Learning, https://arxiv.org/abs/2608.00301
[14] Rewarding Intellectual Humility: Learning When Not To Answer In Large Language Models, https://arxiv.org/abs/2601.20126
[15] To Answer or to Abstain: Mitigating Search-Agent Hallucinations via Abstention-Aware Reinforcement Learning, https://arxiv.org/abs/2607.10738
[16] HARPO: Hallucination-Aware Reinforcement Learning for Faithful and Creative Language Generation, https://arxiv.org/abs/2610.03063
[17] Kimi K2: Open Agentic Intelligence (3.2.1절 Faithfulness, 3.2.2절), https://arxiv.org/abs/2507.20534
[18] Tulu 3: Pushing Frontiers in Open Language Model Post-Training, https://arxiv.org/abs/2411.15124 ; allenai/tulu-3-sft-mixture dataset card, https://huggingface.co/datasets/allenai/tulu-3-sft-mixture
[19] The Art of Saying No: Contextual Noncompliance in Language Models (CoCoNot), https://arxiv.org/abs/2407.12043
[20] Olmo 3 (Think SFT 표, Table 30), https://arxiv.org/html/2512.13961
[21] KARL: Mitigating Hallucinations in LLMs via Knowledge-Boundary-Aware Reinforcement Learning, https://arxiv.org/abs/2604.22779
[22] arXiv API 일괄 조회(제목·게재일·comment), https://export.arxiv.org/api/query
[23] arXiv identifier 안내, https://info.arxiv.org/help/arxiv_identifier.html
[24] AWA-RL 웹 검색(EMNLP 2026 채택 근거 없음), https://www.alphaxiv.org/abs/2607.10738
[25] Enhancing Reliability across Short and Long-Form QA via Reinforcement Learning, https://arxiv.org/abs/2512.08944

검증: 2026-12-21 2차 웹 조사(누락 탐색·원문 대조) 반영. 2026-12-22 서사 표(decks/16-factuality/narrative.md 4절)가 지적한 원문 불일치 10곳을 원문대로 고쳤습니다.
