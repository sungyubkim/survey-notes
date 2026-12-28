# Preference / Reward (helpfulness) post-training 데이터 조사

## 결론

helpfulness 선호 데이터는 사람이 고른 pairwise 비교(HH-RLHF, 2022)에서 출발해, GPT-4 judge가 대량으로 점수를 매기는 AI feedback(UltraFeedback, 2023)과 소량·고품질·상업 허용 라이선스의 사람 주석(HelpSteer2, 2024)으로 갈라졌습니다. 2024년 말 Tulu 3가 정책 모델 자신의 응답을 섞는 on-policy 선호 파이프라인을 공개 recipe의 표준으로 만들었고, 2025년에는 응답 품질보다 chosen과 rejected 사이의 품질 차이(delta)를 설계 대상으로 보는 Delta Learning과, 사람 검증을 시드로 LLM이 수천만 쌍을 정제하는 Skywork-Reward-V2가 나왔습니다. 같은 해 RL 쪽에서는 pairwise 선호 대신 프롬프트마다 채점 기준을 붙이는 rubric 데이터(RaR)와 자연어 feedback을 원칙별 이진 판정으로 바꾸는 principle 데이터(RLBFF)가 등장했고, 2026년에는 RubricHub처럼 rubric 자체를 대규모 데이터셋으로 내는 흐름이 이어졌습니다. 2026년 12월 현재 공개 recipe의 표준은 두 갈래입니다. DPO 단계는 delta를 의도적으로 키운 합성 쌍(OLMo 3)을 쓰고, RLHF 단계는 HelpSteer3와 Arena 사람 선호로 학습한 생성형 reward model(GenRM)이 정책의 rollout을 비교합니다(Nemotron 3 계열). Nemotron 3 Super는 이 GenRM을 RLBFF 방식의 principle-following GenRM으로 학습합니다.

## 범위

- 넣는 것: helpfulness·일반 채팅 품질을 겨냥한 pairwise·점수형 선호 데이터, reward model 학습 데이터, RL 보상으로 쓰는 rubric·principle 데이터.
- 빼는 것:
  - reward model benchmark(RewardBench, RM-Bench, JudgeBench 등)와 judge 평가 논문. 동기 근거로만 언급합니다.
  - 유해 응답·과잉 거부·prompt injection 선호 데이터(HH의 harmless 절반, PKU-SafeRLHF, SecAlign 등)는 15 Safety deck이 다룹니다.
  - 사실성·abstention 보상은 16 Factuality deck이 다룹니다.
  - 제약 검증형 IF 보상(IFEval류 verifier)과 지시별 checklist 보상(RLCF/WildChecklists)은 10 Instruction following deck이 다룹니다.
  - 수학·코드의 PRM/ORM 데이터는 01·02 deck 소관입니다.
  - 선호 최적화 알고리즘(DPO 변형, GRPO 등) 논문은 데이터 기여가 주가 아니면 뺍니다.

## 차별점 축

1. 라벨 출처(사람 / AI judge / 혼합): 누가 선호를 판정하는가. 논문들은 사람 라벨의 신뢰도와 AI 라벨의 규모·비용 사이 어디에 설지 경쟁합니다.
2. 라벨 해상도(이진 쌍 / 다속성 점수 / 강도 / rubric·principle): 선호 하나에 담는 정보량. 단일 승패에서 속성별 점수, 선호 강도, 프롬프트별 채점 기준, 원칙별 이진 판정으로 세분화하는 경쟁입니다.
3. 응답 분포(off-policy / on-policy / 의도적 delta): chosen·rejected를 어느 모델에서 뽑는가. 정책 자신의 오류를 담는지, 대비가 충분히 큰지를 경쟁합니다.
4. 정제 방식(규모 대 품질): 공개 쌍을 모아 어떻게 거르는가. 적은 고품질 쌍이 많은 잡음 쌍을 이기는지를 경쟁합니다.
5. 프롬프트·도메인 coverage: 일반 채팅을 넘어 STEM·코드·다국어·다중 턴까지 덮는가. unique prompt 수와 도메인 다양성을 경쟁합니다.
6. 라이선스·재현성: 상업 이용 제약(독점 모델 출력 증류) 없이 공개되는가.

## 핵심 논문 (6~10편, 시간순)

| # | 논문 | 연도 | arXiv ID | 갈래 | 깊게 판 축 | 앞 데이터의 한계 → 이 논문이 바꾼 것 | 규모 | vault 노트 |
|---:|---|---|---|---|---|---|---|---|
| 1 | Training a Helpful and Harmless Assistant with Reinforcement Learning from Human Feedback (HH-RLHF) | 2022 | 2204.05862 | Pref | 1 라벨 출처, 5 coverage | 원문은 앞 데이터의 한계를 문제로 세우지 않음. 데이터 쪽 문제는 자기 base 데이터로 학습한 PM이 높은 점수 구간에서 약하다는 점(그 구간 데이터 부족, §4.5) → 다중 턴 대화에서 사람이 두 응답 중 하나를 고르게 하고 최신 RLHF 정책으로 매주 다시 수집(iterated online) | train 160,800, test 8,552 행(HF 카드) [1][2][3] | `Models/Anthropic/HH-RLHF.md` |
| 2 | UltraFeedback: Boosting Language Models with Scaled AI Feedback | 2023 | 2310.01377 | Pref | 1 라벨 출처, 2 해상도 | 사람 라벨은 비싸고 규모가 작음 → 여러 모델 응답을 GPT-4가 측면별로 채점해 AI feedback을 대량 생성 | 25만 대화에 GPT-4 feedback 100만 건 이상 [4] | 없음 |
| 3 | HelpSteer2: Open-source dataset for training top-performing reward models | 2024 | 2406.08673 | Pref | 2 해상도, 6 라이선스, 4 품질 | 상업 허용 사람 데이터(HH-RLHF, Open Assistant, HelpSteer)는 모델이 강해지며 낡았고, GPT-4 증류 데이터는 상업 이용 제약 → 사람이 속성별 점수를 매긴 1만 쌍, CC-BY-4.0 | 약 1만 응답 쌍 [5] | 없음 |
| 4 | Tulu 3: Pushing Frontiers in Open Language Model Post-Training | 2024 | 2411.15124 | Pref | 3 응답 분포, 5 coverage | UltraFeedback은 off-policy 응답만 비교 → 22개 모델 pool에 정책(SFT) 응답을 섞고 GPT-4o가 채점하는 on-policy 파이프라인 | DPO 프롬프트 합계 425,145(Table 7), 8B 선호 mix는 약 271k [6][7] | `Models/AI2/TULU-3.md` |
| 5 | HelpSteer3-Preference: Open Human-Annotated Preference Data across Diverse Tasks and Languages | 2025 | 2505.11475 | Pref | 5 coverage, 2 해상도 | HelpSteer2-Preference는 일반 영어 채팅 중심(코드·다국어 프롬프트 제외) → 3~5명 주석·합의 필터·-3~3 선호 강도는 HelpSteer2-Preference를 그대로 따르고, 전문 주석자 pool로 STEM·코드·다국어까지 확장 | 40,476 샘플 [8][9] | 없음 |
| 6 | Skywork-Reward-V2: Scaling Preference Data Curation via Human-AI Synergy | 2025 | 2507.01352 | Pref | 4 정제, 1 혼합 라벨 | 공개 쌍을 그대로 합치면 잡음이 쌓여 규모가 성능으로 이어지지 않음 → 사람 검증 gold로 RM과 LLM judge를 이끌어 수천만 쌍을 정제 | SynPref-40M, 학습용 정제분 26M [10] | 없음 |
| 7 | The Delta Learning Hypothesis: Preference Tuning on Weak Data can Yield Strong Gains | 2025 | 2507.06187 | Pref | 3 응답 분포(delta) | Tulu 3 recipe는 GPT-4o 판정(약 1만 달러)과 70B급 생성기처럼 학습 모델보다 강한 감독을 전제함(§4.1) → 약한 응답끼리라도 품질 차이가 크면 학습 신호가 된다는 가설과 강·약 모델 쌍 heuristic | Tulu 3의 271k 프롬프트 [7] | 없음 |
| 8 | Rubrics as Rewards: Reinforcement Learning Beyond Verifiable Domains (RaR) | 2025 | 2507.17746 | RLVR(rubric) | 2 해상도(rubric) | Likert judge나 불투명한 RM 점수는 무엇을 보상하는지 모름 → 프롬프트마다 가중치·중요도가 붙은 rubric을 생성해 on-policy RL 보상으로 사용 | RaR-Medicine 20,166, RaR-Science 20,625 프롬프트 [11] | `Verifiers/Rubric/Meta-Rubric/RaR.md` |
| 9 | RLBFF: Binary Flexible Feedback to bridge between Human Feedback & Verifiable Rewards | 2025 | 2509.21319 | Pref(principle 이진 라벨) | 2 해상도(principle) | RLHF의 사람 판단은 명시적 기준이 없어 해석이 어렵고 reward hacking에 약하며, RLVR은 정답 검증기에 묶여 범위가 좁음(RaR·rubric 점수는 문제로 삼지 않고 인용도 없음) → 자연어 feedback을 원칙별 이진 판정으로 바꾼 라벨로 principle-following GenRM을 학습 | HelpSteer3-Principle 33,905 샘플 [9] | 없음 |
| 10 | RubricHub: A Comprehensive and Highly Discriminative Rubric Dataset via Automated Coarse-to-Fine Generation | 2026 | 2601.08430 | RLVR(rubric) | 2 해상도, 5 coverage | 기존 rubric은 규모가 작고 기준이 거칠어 보상 변별력에 천장이 있음 → 원칙 기반 합성, 다중 모델 집계, 난이도 진화로 변별력 높은 다도메인 rubric 공개 | 약 110k [12] | `Verifiers/Rubric/Meta-Rubric/RubricHub-A-Comprehensive-and-Highly-Discriminative-Rubric-Dataset-via-Automated-Coarse-to-Fine-Generation.md` |

**주 deck이 다른 논문** (사용자 결정 2026-12-21: 논문 장은 주 deck 한 곳에만 두고, 이 deck에서는 계보도와 요약표에 이름만 둡니다)

- Tulu 3: 논문 장은 `17-mixture` deck에 둡니다. 이 deck의 상세 절은 deck 제작 시 계보도 노드 설명으로만 씁니다.

### 논문별 상세

**1. HH-RLHF (2022)**
- 차별점: 사람이 다중 턴 대화에서 더 나은 응답을 고르는 pairwise 선호를 대규모로 공개한 첫 데이터입니다. 논문은 base 모델, rejection sampling, online RLHF 정책으로 데이터 수집을 여러 차례 반복해 데이터와 모델을 함께 개선했다고 씁니다 [1]. HF 카드는 helpfulness 데이터를 세 tranche(base, rejection sampling, online)로 설명합니다 [2].
- 파이프라인: 크라우드워커가 모델과 대화하며 매 턴 두 응답 중 하나를 선택합니다. 후반 tranche는 앞 단계 RLHF 정책의 응답을 비교하므로 on-policy 수집의 원형입니다.
- 검증/필터: 별도 자동 필터는 없고 사람 선택이 곧 라벨입니다. HF 카드는 이 데이터를 대화 에이전트의 SFT에 쓰지 말라고 명시합니다 [2].
- 이후 영향: pairwise 형식(prompt, chosen, rejected)이 이후 거의 모든 선호 데이터의 표준 스키마가 되었습니다. harmless 절반은 15 Safety deck에서 다룹니다.

**2. UltraFeedback (2023)**
- 차별점: 논문 제목대로 "scaled AI feedback"이 핵심입니다. 25만 대화에 GPT-4 feedback 100만 건 이상을 붙였습니다 [4]. 사람 대신 GPT-4가 여러 측면을 따로 점수 매기는 세분 라벨을 씁니다.
- 파이프라인: 다양한 출처의 지시를 모으고, 여러 모델 pool에서 응답을 샘플링한 뒤 GPT-4가 측면별 점수와 설명을 생성합니다. GPT-4가 채점하는 네 측면은 instruction-following, truthfulness, honesty, helpfulness입니다(§2.4). 학습에는 평균 점수로 chosen·rejected를 고른 binarized 형태가 주로 쓰입니다. binarized 변형은 UltraFeedback 원문에는 없고, Tulu 3가 이진화 방법으로 Argilla의 ultrafeedback-binarized-preferences를 각주로 인용합니다(2411.15124 §5.2.1 각주 13).
- 검증/필터: 평가셋 오염 검출(§2.2, Appendix B), 문체와 품질의 허위 상관을 막는 모델 pool 설계(§2.3), 네 응답을 한 번에 채점하는 기준 맞춤과 근거 생성(§2.4의 Decomposition·Standard·Reference·Rationale)이 있습니다.
- 이후 영향: Tulu 3와 OLMo 2의 선호 파이프라인이 "UltraFeedback 방식"을 확장했다고 명시하고 [6][13], OLMo 3도 UltraFeedback 부분집합을 DPO 프롬프트 pool에 넣습니다 [13].

**3. HelpSteer2 (2024)**
- 차별점: 초록이 직접 "only ten thousand response pairs"로 기존 선호 데이터(HH-RLHF 등)보다 한 자릿수 적은 규모를 내세우고, 독점 LLM 증류 데이터의 상업 이용 제약을 피한 CC-BY-4.0 라이선스를 강조합니다. 이 데이터로 학습한 RM이 2024년 6월 기준 RewardBench 92.0%를 기록했다고 보고합니다 [5].
- 파이프라인: 사람 주석자가 응답마다 helpfulness, correctness, coherence, complexity, verbosity 다섯 속성을 Likert-5 척도로 매깁니다. 논문은 RM이 예측한 다속성 점수를 쓰는 SteerLM 2.0 정렬을 함께 제안합니다 [5].
- 검증/필터: 응답마다 최소 3명이 주석합니다 [5].
- 이후 영향: "적은 양의 고품질 사람 데이터"와 "상업 허용 라이선스"라는 두 축을 HelpSteer3와 Nemotron 계열 RM이 그대로 잇습니다.

**4. Tulu 3 (2024)**
- 차별점: 선호 데이터에 정책 모델 자신의 응답을 섞어 on-policy 오류 분포를 담는 것을 공개 recipe의 기본으로 만들었습니다. vault 노트는 unique prompt 수를 늘리는 편이 같은 프롬프트 반복보다 낫고 on-policy 응답을 포함하는 편이 낫다는 Figure 8-11, Table 16-17의 결과를 정리합니다 [6].
- 파이프라인: 프롬프트 선택 → 22개 모델 pool과 Tulu 3 SFT 모델에서 응답 생성 → GPT-4o-2024-08-06이 네 측면을 1~5점으로 채점 → 최고 평균 점수 응답을 chosen, 더 낮은 것 중 하나를 rejected로 이진화합니다(vault 노트 2.3절).
- 규모 표기: 425,145는 Table 7의 "# Prompts used in DPO" 열 합계입니다. Delta Learning 논문은 Tulu 3 8B 선호 데이터를 "271k diverse prompts"로 적으므로 두 수치를 구분해 씁니다 [6][7].
- 검증/필터: 프롬프트 오염 제거, judge 비교 ablation(Table 17). 학습은 길이 정규화 DPO입니다.
- 이후 영향: OLMo 2가 같은 파이프라인을 쓰고, OLMo 3는 이 파이프라인이 강한 모델 pool에서 대비를 잃는다는 점을 지적하며 delta 개입을 추가합니다 [13].

**5. HelpSteer3-Preference (2025)**
- 차별점: HelpSteer 계열을 STEM, 코드, 다국어로 넓히고 전문 주석자 pool을 쓴 사람 선호 데이터입니다. 이 데이터로 학습한 RM이 RM-Bench 82.4%, JudgeBench 73.7%로 기존 최고 대비 약 10점 높다고 보고합니다 [8].
- 파이프라인: 데이터 카드 기준 General, STEM, Code, Multilingual 네 도메인이며 앞 셋은 Scale AI, Multilingual은 Translated가 주석했습니다. 샘플마다 3~5명이 주석하고 가장 일치하는 3개만 공개하며, 선호는 -3~3 정수 강도로 표시합니다 [9].
- 검증/필터: 주석자 간 일치도로 상위 3개 주석만 남깁니다 [9].
- 이후 영향: 같은 저장소에 Feedback, Edit, Edit-Quality, Principle 부분집합이 함께 있어 생성형 RM과 feedback-edit 추론 확장에 쓰입니다 [9]. Nemotron 3 Nano, Nemotron-Cascade 2, Nemotron 3 Super의 GenRM 학습 데이터에 들어갑니다 [14][15][16].

**6. Skywork-Reward-V2 / SynPref-40M (2025)**
- 차별점: 논문 문구로 "humans provide verified annotations, while Large Language Models (LLMs) perform automatic curation based on human guidance"입니다 [10]. 16M 쌍 혼합에서 정제한 1.8%(약 29만 쌍)만으로 8B RM이 이전 70B 공개 RM 최고치를 넘었고, 정제하지 않은 12M 쌍을 더하면 시드 모델도 넘지 못했다고 보고합니다 [10].
- 파이프라인: 40개 이상 공개 HF 출처에서 쌍을 모읍니다. 1단계는 Skywork-Reward-Preference-80K-v0.2를 시드로, LLM이 쌍마다 과제 범주·객관성·논쟁성·요구 속성·주석 지침을 생성하고 사람이 검증합니다. 이어 RM을 학습하고, RM이 틀린 쌍과 비슷한 미검증 쌍을 검색해 사람 예시를 few-shot으로 준 LLM이 라벨을 붙이는 과정을 8회 반복하며, 1단계 누적 규모는 약 1M 쌍입니다. 2단계는 사람 없이 RM 일관성과 gold RM 일관성으로 걸러 약 5M 쌍을 통과시킵니다. 버린 쌍의 chosen·rejected를 뒤집어 쓰는 것은 실험("we also experiment with")이고, V2 시리즈 8개는 정제한 2,600만 쌍만으로 학습하며 뒤집은 쌍은 실험 공개 모델 Skywork-Reward-V2-Llama-3.1-8B-40M에만 넣었습니다(§3.3, §4.1) [10].
- 검증/필터: 사람 검증 gold set, gold RM과 LLM judge의 합의 조건 [10].
- 이후 영향: 2024년 v1의 80K 정제 데이터(Skywork-Reward-Preference-80K)는 이후 RM 연구의 표준 학습 세트로 쓰였습니다(예: 2026년 RM 논문들이 이 80K와 UltraFeedback binarized로 학습 세트를 구성 [17]). V2는 ICLR 2026 poster로 실렸습니다 [10].

**7. Delta Learning Hypothesis (2025)**
- 차별점: 초록 문구로 "the relative quality delta between points suffices to drive learning via preference tuning"입니다. 약한 응답에 대한 SFT가 성능을 떨어뜨릴 때도 그 약한 응답들로 만든 쌍의 DPO는 성능을 올리고, 규모를 키우면 더 약한 감독으로 Tulu 3 수준에 도달했다고 보고합니다 [7]. COLM 2025에 실렸습니다 [7].
- 파이프라인: Tulu 3의 271k 프롬프트와 Tulu-3-8B-SFT 시작점을 고정하고, 같은 프롬프트에 Qwen-2.5-3B-Instruct 응답을 chosen, Qwen-2.5-1.5B-Instruct 응답을 rejected로 둡니다. 변형으로 1.5B 대 0.5B, Llama-3.2-3B 대 1B 쌍도 씁니다 [7].
- 검증/필터: judge 없이 모델 능력 차이로 라벨을 정합니다.
- 이후 영향: OLMo 3가 이를 주 DPO 파이프라인으로 채택했습니다. Think DPO는 Qwen 3 32B(thinking)를 chosen, Qwen 3 0.6B(thinking)를 rejected로 두고, Instruct DPO는 같은 쌍의 no-thinking 버전에 "delta-aware GPT-judged pairs"(약한 모델 응답을 반드시 후보에 넣고 최악 응답을 rejected로 선택)와 다중 턴 선호를 더합니다. GPT-4o 대 GPT-3.5 쌍은 다중 턴 선호의 마지막 턴을 만들 때만 씁니다(Qwen 3 32B 대 0.6B와 함께, §5.3.1). OLMo 3는 judge를 GPT-4.1로, 생성기를 최신 모델로 바꾼 UltraFeedback 파이프라인이 오히려 성능을 낮췄고 그 원인을 chosen·rejected 사이의 대비 부족으로 추정합니다. 길이 편향 때문에 chat·다중 턴 부분집합은 chosen과 rejected의 길이 차이를 100 token 이내로 제한합니다 [13].

**8. Rubrics as Rewards (2025)**
- 차별점: 선호 순위나 불투명한 RM 대신 rubric을 보상 신호로 쓰는 on-policy RL입니다. 최고 변형이 Likert 기반 LLM judge 대비 HealthBench에서 최대 31%, GPQA-Diamond에서 7% 상대 개선을 보고하고, 작은 judge에서 rubric이 정렬을 개선하고 judge 규모 간 분산을 줄인다고 씁니다 [11].
- 파이프라인(vault 노트): 프롬프트마다 GPT-4o 또는 o3-mini가 참조 답안을 조건으로 7~20개 rubric 항목을 생성하고, 각 항목에 가중치와 Essential, Important, Optional, Pitfall 범주를 붙입니다. RaR-Medicine은 GPT-4o, RaR-Science는 o3-mini로 생성했습니다. 두 데이터의 프롬프트 수는 원문 표와 일치합니다 [11].
- 검증/필터: 전문가 지침 근거, 포괄성, 중요도 차등, 독립 평가 가능성의 네 설계 원칙(vault 노트).
- 이후 영향: rubric을 "pairwise 선호의 대체 보상"으로 쓰는 흐름의 기준점이 되었고, OpenRubrics, RubricHub, ARES 등 rubric 데이터 논문이 이어졌습니다.

**9. RLBFF (2025)**
- 차별점: 사람의 자연어 feedback을 원칙별 이진 판정(binary flexible feedback)으로 바꿔, 사람 선호의 유연함과 verifiable reward의 명확함을 잇습니다 [18]. rubric·principle형 보상 데이터 중 프런티어 공개 모델의 채택이 원문으로 확인된 사례입니다. Nemotron 3 Super 보고서가 RLHF용 GenRM을 이 방식의 principle-following GenRM으로 학습했다고 밝힙니다 [16].
- 파이프라인: 데이터는 HelpSteer3 저장소의 Principle 부분집합(33,905 샘플)입니다 [9]. DeepSeek V3-0324가 자연어 feedback에서 원칙과 예/아니오/부분을 근거 구간과 함께 JSON으로 뽑습니다(§3).
- 검증/필터: RapidFuzz partial_ratio 60 이하로 근거가 feedback에 없는 원칙(2.2%)을 버리고, 전체 품질 평가인 helpfulness 원칙(4.5%)과 "부분 충족"(13.8%)을 빼며, Qwen3-8B Embedding 코사인 유사도 0.8 이상으로 세 주석자 모두에게 있는 원칙만 남겨 120만 개에서 약 10만 개(고유 의미 약 3.3만)가 됩니다. 사람 검증은 3명이 126건을 봐 다수결 일치 88.9%(Fleiss' κ 0.447)입니다(§3).
- 이후 영향: Nemotron 3 Super의 GenRM(Qwen3-Nemotron-235B-A22B-GenRM-2603)이 Qwen3-235B-A22B-Thinking-2507에서 초기화해 HelpSteer3, lmarena-140k 상업 가능 부분집합, 새로 수집한 사람 선호 데이터로 이 방식을 따릅니다 [16].

**10. RubricHub (2026)**
- 차별점: 기존 rubric 방법이 확장성과 기준의 거칠기 때문에 "supervision ceiling"에 묶인다고 보고, "comprehensive and highly discriminative criteria"를 내세웁니다 [12]. RubricHub로 후학습한 Qwen3-14B가 HealthBench 69.3으로 GPT-5를 넘었다고 보고합니다 [12].
- 파이프라인: principle-guided 합성, 다중 모델 집계, 난이도 진화의 coarse-to-fine 생성 [12].
- 검증/필터: 다중 모델 집계로 포괄성을 넓히고 단일 모델 편향을 지우며(§3.1 "To ensure comprehensiveness and objectivity"), 변별력은 난이도 진화 단계가 맡습니다. 길이·형식 이상치를 제거한 뒤 약 110k를 샘플링합니다 [12].
- 이후 영향: rubric을 방법이 아니라 재사용 가능한 데이터셋으로 공개하는 흐름의 2026년 대표 사례입니다. 원문 7절 Limitations는 수학·경쟁 코드 같은 검증형 과제와 장기 agent 과제를 덮지 않고, Pitfall 기준이 RL에 잡음을 넣는다고 적습니다 [12].

## 2026 최신 후보

- **Rubrics from the Task, Verdicts from Evidence (ReVeR, arXiv 2610.18766, 2026-10)**: 관측된 응답에서 기준을 뽑으면 편향이 생긴다고 보고 지시만으로 hard rule과 principle을 도출하는 pointwise rubric RM과 ReVeR-Traces 데이터를 냅니다. 선호 정확도, rubric 충실도, 하류 정책 성능이 서로 다른 속성이라는 관찰이 데이터 설계에 직접 쓸모 있습니다 [19].
- **ARES (arXiv 2605.23454, 2026-05)**: 사전학습 문서에서 질문·답·rubric을 자동 합성한 10개 도메인 100K rubric 데이터입니다. 전문가 rubric 의존을 없애려는 방향이라 rubric 데이터 규모 경쟁의 다음 단계로 볼 수 있습니다 [20]. 하반기 논문은 아닙니다.
- **RRC (arXiv 2608.06310, 2026-08)**: 생성형 RM의 비교 판단을 스칼라 점수 대신 순위 기반 보상으로 바꾸는 방법입니다. 데이터 논문은 아니지만 GenRM 기반 RLHF가 표준이 된 상황에서 "선호 라벨을 어떤 형태로 보상에 넣는가"의 최신 답입니다 [21].
- **Expert-Guided Rubrics as Dense Reward Signals (arXiv 2610.26932, 2026-10)**: 금융 검색 질의 재작성처럼 전문가 판단이 필요한 도메인에서 소량의 전문가 판단을 dense reward로 바꿉니다. 일반 helpfulness보다는 도메인 특화 사례입니다 [22].
- **Nemotron 3 Super의 GenRM (Qwen3-Nemotron-235B-A22B-GenRM-2603, 2026)**: Nemotron 3 Super 보고서가 RLHF용 GenRM 체크포인트를 공개했습니다. 학습 데이터 구성은 RLBFF 상세에 적었습니다 [16].

## 탈락 후보

- Skywork-Reward (2410.18451, 2024): 80K 정제 쌍이 "작은 정제 데이터" 흐름의 전환점이지만 V2가 이를 시드로 포함하므로 V2 상세에서 다룹니다 [23].
- HelpSteer2-Preference: Complementing Ratings with Preferences (2410.01257, 2024): HelpSteer2에 선호 강도를 붙인 중간 단계로, HelpSteer3-Preference가 같은 형식을 확장했으므로 뺍니다 [24].
- RLCF / WildChecklists (2507.18624, 2025): 10 deck으로 이동.
- arena-human-preference-140k (lmarena, 2025): 135,634행, CC-BY-4.0의 사람 투표 데이터로 Nemotron GenRM 학습에 쓰이지만 논문이 아니라 데이터셋 공개입니다 [25][3]. 채택 현황에서 다룹니다.
- OpenRubrics (2510.07743, 2025): 선호 쌍을 대조해 hard rule과 principle을 뽑는 rubric 합성으로 의미가 있으나, RaR와 RubricHub 사이에서 대표성이 낮아 뺍니다 [26]. vault: `Verifiers/Rubric/Meta-Rubric/OpenRubrics-Towards-Scalable-Synthetic-Rubric-Generation-for-Reward-Modeling-and-LLM-Alignment.md`.
- MUSIC (vault `Data/Alignment/Preference/`): 다중 턴 RM용 대조 데이터지만 채택 근거를 확인하지 못했습니다.
- vault `Data/Alignment/Preference/`의 SecAlign, SecOPD, 과잉 거부·self-play safety 논문: 15 Safety deck 소관입니다.
- vault `Data/Alignment/Evaluation/` 전체(AlpacaFarm, EQ-Bench, SycEval 등): benchmark·시뮬레이터라 선정 대상이 아닙니다.
- Self-Rewarding Language Models(vault `Training/Objectives/Self-Improvement/`): 데이터보다 학습 루프가 기여이므로 뺍니다.

## 2026년 12월 채택 현황

- **AI2 OLMo 3 (2025-12, v2 2026-04)**: Think DPO와 Instruct DPO 모두 Delta Learning 쌍(Qwen 3 32B 대 Qwen 3 0.6B)을 주로 쓰고, Instruct는 delta-aware GPT-judged 쌍과 다중 턴 선호를 더합니다. GPT-4o 대 GPT-3.5 쌍은 다중 턴 선호의 마지막 턴에만 씁니다. 프롬프트 pool은 Dolci Instruct SFT와 OLMo 2 선호 데이터의 DaringAnteater·UltraFeedback 부분집합이며, 프롬프트 수는 Think DPO 200,000(Table 19), Instruct DPO 259,922(Table 30)입니다 [13].
- **AI2 Tulu 3 (2024)**: UltraFeedback 방식을 확장한 on-policy 합성 선호 파이프라인을 씁니다 [6].
- **NVIDIA Nemotron 3 Nano (2025-12)**: Qwen3-235B-A22B-Thinking-2507을 GRPO로 학습해 RLHF용 GenRM을 만들고, 학습 데이터로 HelpSteer3, arena-human-preference-140k의 상업 이용 가능 부분집합, 합성 safety blend를 씁니다. GenRM을 공개했습니다 [14][25].
- **NVIDIA Nemotron-Cascade 2 (2026-03)**: RLHF 단계 데이터로 HelpSteer3, arena-human-preference 부분집합, safety blend와 GenRM을 씁니다(vault 노트) [15].
- **NVIDIA Nemotron 3 Super (2026)**: 보고서 3.2.3절 기준으로 Qwen3-235B-A22B-Thinking-2507에서 초기화하고 HelpSteer3, lmarena-140k 상업 가능 부분집합, 새로 수집한 사람 선호 데이터로 학습한 principle-following GenRM(RLBFF 방식)으로 RLHF를 합니다 [16].
- **Moonshot Kimi K2 (2025)**: 본문 3.2.2절 "Beyond Verification: Self-Critique Rubric Reward"와 부록 F(Core·Prescriptive Rubrics)에서 rubric 기반 self-critique 보상을 씁니다. 초록에는 이 내용이 없습니다 [27].
- **HelpSteer3 데이터 카드**: HF에서 이 데이터로 학습한 모델이 167개로 표시됩니다(HF UI 값이라 재확인하지 못함) [9].
- **Skywork-Reward-V2**: RM 가중치와 코드는 공개됐지만 SynPref-40M 데이터 자체의 공개 여부는 확인하지 못했습니다 [10].
- Qwen3, DeepSeek, GLM, MiniMax의 helpfulness 선호·RM 데이터 구성은 이 조사에서 원문으로 확인하지 못했습니다(미확인 항목 참조).

## 미확인 항목

1. (해결 2026-12-22) UltraFeedback의 네 측면 이름은 원문 §2.4에 있고, binarized 변형은 Tulu 3 §5.2.1 각주 13이 Argilla 판을 인용합니다.
2. OLMo 3 Dolci Think DPO·Instruct DPO의 최종 쌍 수. 프롬프트 수만 원문 표에서 확인했고, 2차 출처의 "Think DPO 7B 약 150K, 32B 약 200K"는 원문에서 찾지 못했습니다.
3. OpenRubrics 데이터 규모. vault 노트에 35,700개 합성 쌍 언급이 있으나 원문에서 확인하지 못했습니다.
4. Qwen3, DeepSeek-V3.x, GLM, MiniMax의 RLHF·RM 데이터 구성.
5. SynPref-40M 데이터 공개 여부. 1단계 사람 검증 규모의 상한은 원문에 있습니다("fewer than 500K pairs pass through full human verification in Stage 1", App. F.1).
6. (해결 2026-12-22) Tulu 3 응답 모델 pool은 Table 38에 외부 모델 22개가 나열돼 있고(Yi 2, Tulu 2 2, Gemma 2 2, InternLM2.5 3, GPT-4o, MPT 2, Llama 3.x 3, Mistral 2, Qwen2.5 4, Falcon 7B), 여기에 정책(Tulu 3 SFT) 응답이 더해집니다.
7. HelpSteer3 카드의 "학습 모델 167개" 표시(HF UI 값).
8. (해결 2026-12-22) RLBFF의 원칙 추출·필터는 원문 §3에 있습니다(상세 9 참고).

## References

[1] Training a Helpful and Harmless Assistant with Reinforcement Learning from Human Feedback, https://arxiv.org/abs/2204.05862
[2] Anthropic/hh-rlhf dataset card, https://huggingface.co/datasets/Anthropic/hh-rlhf
[3] Hugging Face datasets-server size API (Anthropic/hh-rlhf, lmarena-ai/arena-human-preference-140k), https://datasets-server.huggingface.co/size?dataset=Anthropic/hh-rlhf
[4] UltraFeedback: Boosting Language Models with Scaled AI Feedback, https://arxiv.org/abs/2310.01377
[5] HelpSteer2: Open-source dataset for training top-performing reward models, https://arxiv.org/abs/2406.08673 (속성·주석자 수는 https://arxiv.org/html/2406.08673)
[6] Tulu 3: Pushing Frontiers in Open Language Model Post-Training, https://arxiv.org/abs/2411.15124 (Table 7은 https://arxiv.org/html/2411.15124, 세부 수치는 vault `Models/AI2/TULU-3.md`)
[7] The Delta Learning Hypothesis: Preference Tuning on Weak Data can Yield Strong Gains, https://arxiv.org/abs/2507.06187
[8] HelpSteer3-Preference: Open Human-Annotated Preference Data across Diverse Tasks and Languages, https://arxiv.org/abs/2505.11475
[9] nvidia/HelpSteer3 dataset card, https://huggingface.co/datasets/nvidia/HelpSteer3
[10] Skywork-Reward-V2: Scaling Preference Data Curation via Human-AI Synergy, https://arxiv.org/abs/2507.01352
[11] Rubrics as Rewards: Reinforcement Learning Beyond Verifiable Domains, https://arxiv.org/abs/2507.17746
[12] RubricHub: A Comprehensive and Highly Discriminative Rubric Dataset via Automated Coarse-to-Fine Generation, https://arxiv.org/abs/2601.08430 (7절 Limitations는 https://arxiv.org/html/2601.08430)
[13] Olmo 3, https://arxiv.org/abs/2512.13961 (4.3절 Preference Tuning with Delta Learning, 5.3절 Preference Signals, Table 19, Table 30)
[14] Nemotron 3 Nano: Open, Efficient Mixture-of-Experts Hybrid Mamba-Transformer Model for Agentic Reasoning, https://arxiv.org/abs/2512.20848
[15] Nemotron-Cascade 2: Post-Training LLMs with Cascade RL and Multi-Domain On-Policy Distillation, https://arxiv.org/abs/2603.19220
[16] NVIDIA Nemotron 3 Super Technical Report (3.2.3절), https://research.nvidia.com/labs/nemotron/files/NVIDIA-Nemotron-3-Super-Technical-Report.pdf
[17] Learning Ordinal Probabilistic Reward from Preferences, https://arxiv.org/abs/2602.12660
[18] RLBFF: Binary Flexible Feedback to bridge between Human Feedback & Verifiable Rewards, https://arxiv.org/abs/2509.21319
[19] Rubrics from the Task, Verdicts from Evidence: Pointwise Rubric Rewards with Tool-Augmented Judges, https://arxiv.org/abs/2610.18766
[20] ARES: Automated Rubric Synthesis for Scalable LLM Reinforcement Learning, https://arxiv.org/abs/2605.23454
[21] RRC: Unlocking Generative Reward Models in LLM Reinforcement Learning via Ranking-Based Reward Construction, https://arxiv.org/abs/2608.06310
[22] Expert-Guided Rubrics as Dense Reward Signals for Reinforcement Learning in Non-Verifiable Domains, https://arxiv.org/abs/2610.26932
[23] Skywork-Reward: Bag of Tricks for Reward Modeling in LLMs, https://arxiv.org/abs/2410.18451
[24] HelpSteer2-Preference: Complementing Ratings with Preferences, https://arxiv.org/abs/2410.01257
[25] lmarena-ai/arena-human-preference-140k dataset card, https://huggingface.co/datasets/lmarena-ai/arena-human-preference-140k
[26] OpenRubrics: Towards Scalable Synthetic Rubric Generation for Reward Modeling and LLM Alignment, https://arxiv.org/abs/2510.07743
[27] Kimi K2: Open Agentic Intelligence (3.2.2절, 부록 F), https://arxiv.org/html/2507.20534

검증: 2026-12-21 2차 웹 조사(누락 탐색·원문 대조) 반영. 2026-12-22 14 deck 서사 표(`decks/14-preference-reward/narrative.md` 4절)가 지적한 13곳을 원문대로 고쳤습니다.
