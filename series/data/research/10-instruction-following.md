# 제약이 있는 instruction following post-training 데이터 조사

## 결론

제약 instruction following(IF) 데이터는 2024년에 강한 LLM이 복잡한 제약 지시와 응답을 함께 만들던 SFT 데이터(Conifer)에서 출발해, 제약마다 검증 코드를 붙이는 방식(AutoIF)과 이미 있는 응답에서 제약을 거꾸로 뽑는 방식(CRAB)으로 옮겨 갔습니다. Tulu 3가 IFEval 제약을 붙인 프롬프트로 RLVR을 공개 recipe에 넣으면서 "검증 함수가 붙은 프롬프트 집합"이 이 도메인의 기본 단위가 되었고, IFBench의 IF-RLVR 데이터(학습 전용 제약 29종, 프롬프트당 최대 5개 제약)가 2025년 하반기 이후 OLMo 3와 Nemotron 3의 IF RL 데이터 출처가 되었습니다 [3][8][10][13].

2025년 하반기부터 2026년까지 연구의 축은 코드로 검증하지 못하는 soft 제약(VerIF의 LLM 검증, RLCF의 지시별 checklist, AdvancedIF·ComplexConstraints의 전문가 rubric), system 지시와 user 지시의 우선순위(VerIH), 여러 턴에 걸쳐 바뀌는 제약(Nemotron 3 Nano의 multi-turn 환경, StateIF)으로 넓어졌습니다 [6][11][12][14][17][27]. 동시에 제약 충족만 보상하면 응답 품질이 떨어지는 reward hacking이 반복 보고되어, 2026년 12월 기준 표준은 "IFEval·IFBench 계열 hard 제약 verifier 보상 + 품질 보상(reward model, rubric, likelihood 보정)"의 결합입니다 [8][15][18].

## 범위

- 넣는 것: 형식·길이·키워드·구조처럼 출력이 지켜야 할 명시적 제약을 담은 지시를 학습시키는 SFT·Preference·RLVR 데이터와, 그 데이터의 검증 신호(코드 verifier, LLM 검증, rubric). system prompt 우선순위, multi-turn 제약 유지처럼 "제약을 지키는 능력"을 겨냥한 학습 데이터도 포함합니다.
- 빼는 것: 제약이 핵심이 아닌 일반 chat SFT 데이터(MAGPIE, GLAN, AgentInstruct, Instruct-SkillMix 등)는 09번 General instruction이 다룹니다. 다국어 IF 데이터(Multi-IF, M-IFEval 계열 학습 데이터)는 13번 Multilingual이, 일반 helpfulness preference 데이터는 14번 Preference/Reward가 다룹니다. prompt injection 방어처럼 안전 목적이 앞서는 instruction hierarchy 데이터는 15번 Safety와 겹치므로, 여기서는 제약 충족을 목표로 하는 VerIH만 다룹니다. 멀티모달 IF 데이터는 텍스트 LLM post-training 범위 밖이라 뺍니다.
- benchmark(IFEval, IFBench 평가 split, FollowBench, AgentIF, MultiChallenge 등)는 선정 대상이 아니며 동기 근거로만 씁니다.

## 차별점 축

1. **검증 가능성(verifiability)**: 제약 충족을 무엇으로 판정하는가(코드 함수, LLM judge, 전문가 rubric). 논문들은 검증 정밀도를 유지하면서 검증할 수 있는 제약의 범위를 넓히는 데서 경쟁합니다.
2. **제약 분포의 일반화**: IFEval 25종 같은 고정 템플릿 밖의 제약을 얼마나 다양하게 담는가. 학습 제약과 평가 제약을 분리하고 새 제약 유형을 늘리는 데서 경쟁합니다.
3. **제약 밀도와 조합**: 프롬프트당 제약 개수와 제약 사이의 의존·충돌. 한 지시에 제약을 몇 개까지, 어떤 관계로 묶는지를 경쟁합니다.
4. **지시와 응답의 자연스러움(출처)**: 제약을 실제 사용자 프롬프트와 응답에서 끌어내는가, 강한 모델이 새로 만드는가. 노이즈와 비용을 줄이면서 실제 분포에 가까운 데이터를 만드는 데서 경쟁합니다.
5. **보상 해킹 저항성**: 제약만 맞추고 요청에 답하지 않는 응답을 막는 장치. verifier 보상에 품질 신호를 어떻게 결합하는지를 경쟁합니다.
6. **대화 구조**: 단일 턴 user 지시를 넘어 system 지시, 여러 턴, 바뀌는 지시까지 다루는가. 제약이 놓이는 자리를 실제 배포 환경에 가깝게 만드는 데서 경쟁합니다.

## 핵심 논문 (10편, 시간순)

| # | 논문 | 연도 | arXiv ID | 갈래(SFT/Pref/RLVR/Env) | 깊게 판 축 | 앞 데이터의 한계 → 이 논문이 바꾼 것 | 규모 | vault 노트 |
|---:|---|---|---|---|---|---|---|---|
| 1 | AutoIF: Self-play with Execution Feedback | 2024 | 2406.13542 | SFT, Pref | 검증 가능성 | 강한 LLM 증류는 교사도 실수해 지시를 지켰는지 보장하지 못하고, Conifer처럼 독점 LLM으로 증류·판정하는 방식은 그 모델의 한계와 이용 약관에 묶임(§1, §2) → 지시마다 검증 코드와 단위 테스트를 LLM이 만들고 실행 피드백으로 응답을 거르기 시작 [2] | 품질 관리 후 SFT·DPO: Qwen2-72B 감독 10K·4K, LLaMA3-70B 15K·6K, GPT-4 25K·15K(§4.4 Table 5) [2] | `Data/Instruction-Following/Preference/AutoIF.md` |
| 2 | Constraint Back-translation (CRAB) | 2024 | 2410.24175 | SFT | 지시·응답의 자연스러움 | 강한 LLM도 복잡한 제약 응답을 잘 못 만들어 데이터에 노이즈가 섞임 → 이미 좋은 응답에서 그 응답이 만족하는 제약을 거꾸로 붙여 노이즈와 비용을 줄임 [4] | seed 4,500개에서 13,500개, 지시당 평균 7.1개 제약(§1, §2.1) [4] | `Data/Instruction-Following/SFT/Constraint-Back-translation-Improves-Complex-Instruction-Following-of-Large-Language-Models.md` |
| 3 | Tulu 3 (IF 데이터: persona IF SFT, RLVR-IFeval) | 2024 | 2411.15124 | SFT, RLVR | 검증 가능성 | 공개 post-training recipe가 MATH·IFEval·GSM8K에서 뒤처짐(Tülu 2 8B SFT의 IFEval 42.3, §2, Table 9). AutoIF는 인용하지 않음 → IFEval 제약을 붙인 프롬프트를 deterministic verifier 보상으로 PPO에 투입, 공개 모델 recipe에 IF-RLVR 단계를 정착 [3][19][20] | SFT 29,980건, RLVR 14,973건 [19][20] | `Models/AI2/TULU-3.md` |
| 4 | UltraIF | 2025 | 2502.04153 | SFT, Pref | 지시의 자연스러움, 제약 조합 | 제약 템플릿이 실제 사용자 프롬프트와 동떨어짐 → 실제 프롬프트를 단순 질의, 제약, 평가 질문으로 분해하고 UltraComposer로 복잡한 지시를 다시 조립 [5] | 주 실험 SFT 10k·DPO 8k, 확장 실험 SFT 181k·DPO 20k(§3 Table 1) [5] | 없음 |
| 5 | RECAST | 2025 | 2505.19030 | SFT, RLVR | 제약 밀도 | 기존 데이터는 인스턴스당 제약이 10개를 넘지 않음 → seed 응답(Tülu 3 Persona IF, persona 기반 합성 데이터)에서 rule 기반·model 기반 제약을 추출해 다수 제약 인스턴스를 만들고 각 제약에 validator를 붙임 [7] | RECAST-30K, 제약 유형 19종, 인스턴스당 평균 13.4개 [7] | `Data/Instruction-Following/Preference/RECAST-Expanding-the-Boundaries-of-LLMs-Complex-Instruction-Following-with-Multi-Constraint-Data.md` |
| 6 | VerIF (VerInstruct) | 2025 | 2506.09942 | RLVR | 검증 가능성(soft 제약) | IF-RLVR 보상이 코드로 검증되는 hard 제약에 한정됨 → 규칙 기반 코드 검증과 추론 LLM 검증을 결합해 soft 제약까지 RL 보상으로 씀 [6] | 약 22,000건 [6] | `Data/Instruction-Following/RLVR/VERIF.md` |
| 7 | IFBench / IF-RLVR 학습 데이터 | 2025 | 2507.02833 | RLVR | 제약 분포의 일반화 | IFEval 25종 제약에 맞춘 학습이 새 제약으로 일반화되지 않음 → 학습 전용 손주석 제약 29종과 검증 함수를 공개하고, 프롬프트당 여러 제약을 섞는 IF-RLVR 데이터를 배포 [8][9] | 최대 5개 제약 데이터 95,373건 [9] | `Data/Instruction-Following/RLVR/IFBench.md` |
| 8 | Checklists Are Better Than Reward Models For Aligning Language Models (RLCF, WildChecklists) | 2025 | 2507.18624 | Pref(checklist 판정, DPO) | 검증 가능성(soft 제약), 지시의 자연스러움 | 고정 기준 judge(UltraFeedback의 4개 측면 등)는 지시마다 다른 요구를 놓침 → 실제 사용자 지시(WildChat)마다 checklist를 생성하고 AI judge와 자동 생성 검증 프로그램으로 항목별 채점해, 그 점수로 chosen·rejected를 골라 DPO로 학습(Limitations "we only explored preference-based RL") [27] | instruction-checklist 쌍 13만 [27] | `Verifiers/Rubric/Meta-Rubric/Checklists-Are-Better-Than-Reward-Models-For-Aligning-Language-Models.md` |
| 9 | Reasoning Up the Instruction Ladder (VerIH) | 2025 | 2511.04694 | RLVR | 대화 구조(system·user 우선순위) | 기존 IF 데이터에는 지시 충돌이 없고, 기존 instruction hierarchy 학습은 명시적 추론 없이 입력 → 응답 대응으로 다룸(§1) → RLVR-IFEval의 제약을 system prompt 쪽에 두고 user 지시와 일치하거나 충돌하는 검증 가능한 과제를 만들어 우선순위 판단을 추론 과제로 학습 [11] | RLVR-IFEval 24개 범주에서 뽑은 7,192개, 절반이 충돌 사례(§3) [11] | 없음 |
| 10 | ComplexConstraints and Beyond: Expert Rubrics for RLVR | 2026 | 2606.09118 | RLVR(rubric) | 검증 가능성(rubric 설계), 제약 밀도 | rubric 보상의 품질을 좌우하는 설계 요인이 정리되지 않음 → 원자성, 의도 반영, judge 보정을 설계 기준으로 제시하고 프롬프트당 10~40개 원자 기준이 붙은 학습 세트를 구축 [14] | 학습 1,000 프롬프트, 공개 평가 75 프롬프트(기준 1,559개) [14] | 없음 |

**주 deck이 다른 논문** (사용자 결정 2026-12-21: 논문 장은 주 deck 한 곳에만 두고, 이 deck에서는 계보도와 요약표에 이름만 둡니다)

- Tulu 3 (IF 데이터): 논문 장은 `17-mixture` deck에 둡니다. 이 deck의 상세 절은 deck 제작 시 계보도 노드 설명으로만 씁니다.

### 논문별 상세

**1. AutoIF (2406.13542)** [2]
- 내세우는 차별점: 저자들은 AutoIF를 instruction following 학습 데이터를 자동 생성하는 "first scalable and reliable method"라 부르고, 핵심을 "transforms the validation of instruction-following data quality into code verification"으로 요약합니다.
- 구축 파이프라인: LLM이 지시를 만들고, 그 지시의 충족 여부를 판정하는 검증 코드와 그 코드를 검사하는 단위 테스트를 함께 만듭니다. 원문 §3.2에 따르면 네 조건의 교차 검증과 NLI 기반 역번역 검증으로 지시·코드 쌍을 거릅니다.
- 검증/필터: 실행 피드백 기반 rejection sampling으로 SFT 데이터와 DPO 쌍(Offline·Online)을 만듭니다.
- 이후 영향: "지시 + 검증 함수"를 한 단위로 묶는 같은 발상이 Tulu 3의 RLVR-IFeval, IFBench의 IF-RLVR에도 있지만, 두 논문 모두 AutoIF를 인용하지 않아 인용 계보가 아니라 병행 계보입니다(2411.15124, 2507.02833 본문·참고문헌 검색). AutoIF를 직접 이어받은 논문은 UltraIF·RECAST·VerIF·RLCF이며 모두 AutoIF의 코드 검증 전용을 한계로 지목합니다. 코드는 QwenLM/AutoIF로 공개되었습니다.

**2. CRAB, Constraint Back-translation (2410.24175)** [4]
- 내세우는 차별점: 기존 데이터에 "implicit complex constraints"가 이미 들어 있다는 관찰에서 출발해, 강한 LLM이 복잡한 지시를 직접 따르게 하지 않고 응답이 이미 만족하는 제약을 덧붙입니다.
- 구축 파이프라인: 고품질 지시·응답 쌍을 고르고, Llama3-70B-Instruct로 그 응답이 충족하는 제약을 지시에 추가해 CRAB을 만듭니다.
- 검증/필터: 응답이 원래 제약을 만족하도록 구성되므로 응답 생성 단계의 실패가 줄어듭니다. 논문은 제약 역번역을 보조 학습 목표로도 씁니다.
- 이후 영향: 응답에서 제약을 거꾸로 뽑는 전략은 RECAST(응답 기반 제약 추출)와 ImpRIF(그래프에서 역방향 합성)가 이어받았습니다.

**3. Tulu 3 IF 데이터 (2411.15124)** [3][19][20]
- 내세우는 차별점: vault 노트 기준으로 Tulu 3는 RLVR을 "학습된 보상 모델 대신 deterministic verifier"로 정의하고, 수학 정답과 IFEval 제약을 검증 가능 과제로 묶었습니다.
- 구축 파이프라인: SFT용으로 persona 기반 합성 프롬프트에 IFEval 분류 체계의 검증 가능 제약 1~3개를 붙였고(29,980건), RLVR용으로 Tulu 2 SFT 혼합에서 프롬프트를 뽑아 IFEval 제약을 무작위로 붙였습니다(14,973건) [19][20].
- 검증/필터: 각 RLVR 행에 ground_truth verifier payload가 들어 있어 open-instruct에서 바로 보상으로 씁니다 [20]. 행마다 constraint_type이 하나라 프롬프트당 제약 1개로 보이지만 카드에 명시되지는 않았습니다 [20].
- 이후 영향: vault 노트가 정리한 것처럼 Tulu 3는 KL penalty가 낮을 때 키워드 반복으로 IFEval 보상을 얻는 overoptimization 사례를 보고했고, 이 문제는 IFBench §5와 CALIF의 reward hacking 논의로 이어집니다. VerIF는 Tulu 3의 과최적화가 아니라 hard 제약 한정과 제한적 개선을 문제로 삼습니다(2506.09942 §1). Nemotron 3 Nano의 IF SFT 데이터도 "Tülu 3 methodology"를 따른다고 밝힙니다 [13].

**4. UltraIF (2502.04153)** [5]
- 내세우는 차별점: 실제(wild) 사용자 프롬프트에서 출발해, 벤치마크 정보를 쓰지 않고 LLaMA-3.1-8B-Base를 instruct 버전 수준으로 끌어올렸다고 주장합니다.
- 구축 파이프라인: 실제 프롬프트를 단순 질의, 제약, 평가 질문으로 분해하고, 이를 학습한 UltraComposer가 제약이 붙은 복잡한 지시를 조립합니다.
- 검증/필터: 분해 단계에서 만든 평가 질문으로 응답을 거릅니다.
- 이후 영향: "실제 프롬프트 분포 + 제약 조립"이라는 노선을 RECAST가 응답 기반 추출로 이어 갔습니다. 공개 모델 recipe 채택은 확인하지 못했습니다.

**5. RECAST (2505.19030)** [7]
- 내세우는 차별점: "existing datasets do not exceed 10 constraints per instance"라는 한계를 지적하고, 그보다 훨씬 많은 제약을 담은 인스턴스를 만듭니다. 원문 부록 B.2.1은 인스턴스당 평균 13.4개 제약 중 8.6개가 model 기반이라고 씁니다.
- 구축 파이프라인: seed 프롬프트·응답 쌍에서 제약을 추출해(초록은 "real-world prompt-response pairs"라 쓰지만 본문 §2.1의 seed는 Tülu 3 Persona IF이고, Tulu 3 §3.1.2에 따르면 persona 기반 합성 데이터입니다) 19종 제약 풀을 만들고(abstract v5 기준. 일부 검색 요약의 "15종"은 옛 판 표현입니다) RECAST-30K를 합성합니다.
- 검증/필터: 정량 제약은 rule 기반 validator로, 정성 제약은 LLM 기반 validator로 검증하고, 같은 validator를 RL 보상으로 재사용합니다.
- 이후 영향: 제약 밀도를 "개수 10개 이상"으로 끌어올린 대표 데이터이며, 2026년 MDP-GRPO 등에서 대규모 검증 가능 다중 제약 데이터로 인용됩니다(검색 결과 기준, 원문 미확인).

**6. VerIF (2506.09942)** [6]
- 내세우는 차별점: IF용 RLVR의 best practice가 부족하다고 보고, "combines rule-based code verification with LLM-based verification from a large reasoning model"을 제안합니다. 본문 ablation 절에 따르면 학습 데이터 제약의 약 77.7%가 soft 제약입니다("approximately 77.7% constraints in training data are soft").
- 구축 파이프라인: 약 22,000개 인스턴스마다 검증 신호를 붙인 VerInstruct를 만듭니다.
- 검증/필터: hard 제약은 코드, soft 제약은 추론 LLM(QwQ-32B)이 검증합니다.
- 이후 영향: soft 제약 검증을 RL 보상에 넣는 노선을 열었지만, 2026년 Precision over Diversity가 LLM judge의 낮은 recall을 근거로, 같은 VerInstruct에서 hard 제약만 쓴 학습이 soft 전용보다 낫고 혼합과 비슷하다는 반론을 냈습니다(§2.2 Table 1. 초록은 "consistently outperform"으로 더 강하게 씀) [15].

**7. IFBench / IF-RLVR (2507.02833)** [8][9]
- 내세우는 차별점: 모델들이 IFEval 25종 제약에 과적합되어 있다고 보고, 평가용 58종과 분리된 "29 additional new hand-annotated training constraints and verification functions"를 학습용으로 공개합니다.
- 구축 파이프라인: IFEval 25종과 IFBench-Train 29종에서 뽑은 제약을 프롬프트당 최대 5개까지 섞은 IF-RLVR 데이터를 배포합니다(95,373건) [9].
- 검증/필터: 제약마다 검증 함수가 있어 GRPO 보상으로 씁니다. 원문 §5는 제약을 뺀 프롬프트의 응답 품질(GPT-4.1 채점)이 base 7점 대 IF-RLVR 6.4점이라고 보고하고, Appendix E는 Tülu-3-8B-RM 신호를 섞으면 AlpacaEval 31.6을 되찾지만 IFEval 86.1·IFBench 30으로 IF 이득이 줄어든다고 적습니다.
- 이후 영향: 2026년 공개 recipe의 IF RL 데이터 출처입니다. OLMo 3 Instruct의 RL 데이터 중 IF 부분은 "Derived from IFBench-Train & IFEval-style prompts"이고 [10], Nemotron 3 Nano의 IF 환경은 "refreshed constraints from the IFBench training set"을 쓰는 46K 과제입니다 [13].

**8. RLCF / WildChecklists (2507.18624)** [27]
- 내세우는 차별점: 지시마다 고유한 checklist를 만들어 채점하는 Reinforcement Learning from Checklist Feedback을 제안합니다. Qwen2.5-7B-Instruct에서 FollowBench hard satisfaction 4점, InFoBench 6점, Arena-Hard 승률 3점 향상을 보고합니다. vault 노트는 이를 고정 기준 judge(1개 기준), UltraFeedback(4개), Constitutional AI(16개)와 대비되는 지시별 evaluator 선택으로 정리합니다.
- 구축 파이프라인: 실제 사용자 지시(WildChat)마다 checklist를 만들어 instruction-checklist 쌍 13만 개를 구성합니다(규모는 원문 표와 일치). 원문 §2에 따르면 여러 품질의 후보 응답이 실패하는 지점에서 checklist를 뽑는 candidate-based 방식을 씁니다.
- 검증/필터: 검증 가능한 항목은 자동 생성한 검증 프로그램으로, 나머지는 AI judge로 채점하고, 항목 점수로 응답쌍의 chosen·rejected를 정해 DPO로 학습합니다(§3). 원문 Limitations는 13만 지시 채점에 8×H100 약 4일이 든다고 적고, §5.5 Table 9는 GSM8K와 TruthfulQA가 1~1.5% 떨어진다고 적습니다. 안전은 false refusal이 줄고(XSTest safe 92.0 → 95.6) true refusal이 조금 줄어(unsafe 83.0 → 81.0) 전체가 86.0 → 86.9입니다.
- 이후 영향: IFEval식 고정 제약 템플릿 대신 실제 사용자 지시 분포에서 지시별 채점 기준을 뽑는 IF RL 데이터의 대표 사례입니다. 지시별 채점 기준을 학습 신호로 쓴 것은 RLCF가 처음이 아닙니다. UltraIF(2025-02)가 지시마다 제약별 평가 질문을 만들어 rejection sampling과 DPO 선호쌍에 썼고(2502.04153 §2.3), VerIF(2025-06)가 지시별 soft 제약의 LLM 판정을 GRPO 보상으로 썼습니다(2506.09942 §3.3). RLCF의 차별점은 후보 응답의 실패 양상에서 뽑은 checklist와 항목별 가중치이고, 뒤의 AdvancedIF·ComplexConstraints rubric 보상이 같은 방향입니다. 원래 14번 Preference/Reward deck 후보였으나 평가 benchmark가 FollowBench·InFoBench·Arena-Hard로 IF 중심이라 이 deck으로 옮겼습니다.

**9. VerIH, Reasoning Up the Instruction Ladder (2511.04694)** [11]
- 내세우는 차별점: instruction hierarchy 해결을 "reasoning task"로 다시 정의합니다.
- 구축 파이프라인: system 지시와 user 지시가 일치하거나 충돌하는 제약 준수 과제를 만들고, 각 과제에 검증 가능한 정답을 붙인 VerIH를 구성합니다.
- 검증/필터: 검증 가능한 정답으로 가벼운 RL을 돌립니다. 저자들은 충돌 설정에서 약 20%(절대값) 향상과, 학습 분포 밖 jailbreak·prompt injection 공격 성공률 최대 20% 감소를 보고합니다.
- 이후 영향: 제약이 놓이는 자리를 user 턴에서 system·user 관계로 넓혔습니다. 2026년 multi-turn·system 제약 데이터(StateIF 등)와 같은 방향입니다.

**10. ComplexConstraints and Beyond (2606.09118)** [14]
- 내세우는 차별점: "expert-authored rubrics provide effective evaluation targets and scalable reward signals"라고 주장하고, rubric 보상 품질을 좌우하는 요인으로 원자성, 의도를 반영한 기준 설계, LLM judge 보정을 듭니다.
- 구축 파이프라인: 프롬프트마다 10~40개 원자 기준을 붙인 학습 세트 1,000개와, 겹치지 않는 공개 평가 75개(기준 1,559개)를 만듭니다.
- 검증/필터: 전문가 rubric을 LLM judge가 채점해 보상으로 씁니다. 4B 모델이 held-out 기준 통과율을 15.5%p 올렸고, AdvancedIF(+8.4%p)와 MultiChallenge(+10.1%p)로 전이했다고 보고합니다.
- 이후 영향: 2026년 rubric 보상 IF 데이터의 설계 기준을 명시한 논문이며 ACL 2026 GEM workshop 채택은 arXiv HTML 본문에서 확인하지 못했습니다. 학습 세트 1,000개의 공개 여부는 abstract에 없습니다. 같은 논문이 agentic 환경(CoreCraft)에서도 rubric 보상 RL의 전이를 보고해, IF 데이터와 agent 데이터의 경계를 흐립니다.

## 2026 최신 후보

1. **When Instructions Change: StateIF (2611.40691, 2026-11)** [17]: 지시가 추가·대체·철회되는 multi-turn 대화를 세 agent로 합성하고 턴마다 지시 상태를 라벨링한 뒤, 현재 상태를 먼저 쓰게 하는 cold-start와 상태 일치 보상 RL로 학습합니다. Qwen3 4B·8B·32B에서 다섯 benchmark 평균 6.4·10.3·12.7점 향상을 보고합니다. 데이터 규모를 확인하지 못했고 나온 지 한 달이라 핵심 목록에서 뺐습니다.
2. **Diagnosing and Correcting Reward Hacking in Verifiable Instruction Following, CALIF (2610.19525, 2026-10)** [18]: IFBench 계열 IF-RLVR이 제약 충족을 올리는 대신 응답 품질을 떨어뜨린다고 진단하고, 고정 참조 정책의 likelihood 구간으로 보너스를 주는 보상을 제안합니다. 데이터가 아니라 보상 보정이지만, 현재 표준 IF RL 데이터를 쓸 때 함께 봐야 할 논문입니다. vault 노트: `Training/Methods/RL/Policy-Optimization/Policy-Gradient/Diagnosing-and-Correcting-Reward-Hacking-in-Verifiable-Instruction-Following.md`.
3. **Precision over Diversity (2601.04954, 2026-01)** [15]: hard 제약만으로 학습한 모델이 soft 전용으로 학습한 모델보다 낫고 혼합 데이터와 비슷하다고 보고하고(§2.2 Table 1. 초록은 "consistently outperform"), 원인을 LLM judge의 낮은 recall에서 찾습니다. VerIF 노선에 대한 데이터 구성 차원의 반론입니다. vault 노트: `Training/Methods/RL/Query-Selection/Precision-over-Diversity-High-Precision-Reward-Generalizes-to-Robust-Instruction-Following.md`.
4. **ImpRIF (2602.21228, 2026-02, ACL 2026)** [16]: 지시 속 암묵적 추론 구조를 검증 가능한 추론 그래프로 형식화하고, 그래프에서 단일·다중 턴 학습 데이터와 검증 코드를 합성합니다. 보상은 단일 턴의 제약 통과율에 다중 턴 rubric 보상, 사고 과정 보상, anchor 모델 대비 초과분 보상을 더합니다(§3.4.2~3.4.4. vault 노트의 "보상이 제약 통과율뿐"은 원문과 다름). 학습 데이터는 19,915개(SFT 8,748 + RL 11,167)입니다. vault 노트: `Data/Instruction-Following/RLVR/ImpRIF-Stronger-Implicit-Reasoning-Leads-to-Better-Complex-Instruction-Following.md`.

5. **LsrIF: Enhancing Logic-Structured Instruction Following of Large Language Models (2601.06431, 2026-01)** [26]: 원자 제약을 병렬·순차·조건·중첩 구조로 묶은 데이터와, 구조 의미에 맞춘 보상 집계(순차 구조에서는 앞 제약이 실패하면 뒤 보상을 감쇠, 조건 구조에서는 활성 분기만 보상)를 제안합니다. 차별점 축 3이 말하는 "제약 사이의 의존·충돌"을 데이터 구조로 직접 다룬 논문입니다. 데이터는 "will release"로 표기돼 있습니다.
6. **MulDimIF: A Multi-Dimensional Constraint Framework for Evaluating and Improving Instruction Following in Large Language Models (2505.07591, ACL 2026)** [25]: 제약 확장, 충돌 검출, 지시 재작성 파이프라인으로 code-verifiable 샘플 9,106개(RL 학습 7,906 + test 1,200, §5 Table 1)를 만들고, 이 데이터로 학습하면 IF가 오른다고 보고합니다. 제약 조합을 패턴 3종, 범주 4종, 난이도 4단계로 통제해 차별점 축 3(제약 밀도와 조합)을 대표합니다. 평가 중심 논문으로 보고 탈락 후보에 두었다가, abstract에서 학습 데이터 기여를 확인해 후보로 옮겼습니다.

3~6번은 2026년 하반기 이전 논문(MulDimIF는 2025년 게재, ACL 2026 채택)이지만 2026년 하반기 후보가 둘뿐이어서 함께 적었습니다.

## 탈락 후보

- Conifer (2404.02823) [1]: GPT-4로 다듬은 복잡 제약 SFT 데이터의 출발점이지만 검증 신호가 없고, "검증 가능한 데이터"로의 전환은 AutoIF가 가져갔습니다.
- IFDecorator (2508.04632): 데이터 flywheel과 IntentCheck로 해킹을 막는 RLVR wrapper입니다. vault 노트 기준 학습 샘플이 3,625개로 작고 기여가 학습 절차 쪽에 있어 뺐습니다.
- Instructions are all you need, self-supervised RL (2510.14420): 지시에서 직접 의사 라벨을 만드는 보상 모델 학습 방법이라 데이터 계보보다 보상 설계에 가깝습니다.
- IOPO, MuSC, PiKa, Step-by-Step Mastery: vault의 Preference 폴더 노트들로, preference 쌍 구성 방법의 변형이며 이후 공개 recipe 채택 근거를 찾지 못했습니다.
- AdvancedIF / RIFL (2511.10507) [12]: 핵심 목록에서 뺐습니다. 기여의 중심이 benchmark(1,600여 프롬프트)이고, abstract는 그 benchmark조차 "we will release this benchmark soon"이라고 쓰며 학습 데이터 공개 언급이 없습니다. 지시별 기준으로 IF를 채점하는 방식은 넉 달 앞선 RLCF(2025-07)가 이미 공개해 전환점으로 보기 어렵습니다. RIFL(rubric 생성, 미세조정한 rubric verifier, 해킹 억제 reward shaping)을 Llama 4 Maverick에 적용해 AdvancedIF에서 6.7%(절대값) 향상을 보고한 점은 채택 현황 표와 ComplexConstraints의 전이 평가로 남깁니다.
- EIFBench, AgentIF, IFEval, IFBench 평가 split 등: benchmark라 선정 대상이 아닙니다.
- MAGPIE, GLAN, AgentInstruct, Instruct-SkillMix, Unnatural Instructions, SELF-GUIDE: 제약 IF가 아닌 일반 instruction SFT 데이터라 09번으로 넘깁니다.
- VIF-RAG: RAG 맥락의 IF 데이터로 범위가 좁고 채택 근거를 찾지 못했습니다.
- 멀티모달 IF 데이터(MIFS, VISA): 텍스트 LLM 범위 밖입니다.

## 2026년 12월 채택 현황

| 모델 recipe | IF 데이터 | 출처 |
|---|---|---|
| Tulu 3 | SFT: persona 기반 프롬프트에 IFEval 제약 1~3개를 붙인 29,980건. RLVR: Tulu 2 SFT 프롬프트에 IFEval 제약을 붙인 14,973건 | [3][19][20] |
| OLMo 3 (Olmo-3-7B-Instruct) | RL 데이터 Dolci-Instruct-RL 169,964건(math 63,998, general chat 48,398, IF 37,568, code 20,000) 중 IF 37,568건. IFBench-Train과 IFEval 스타일 프롬프트에서 파생, 최대 5개 제약 | [10][21] |
| Llama-Nemotron | RL subset은 instruction following 56,339행이 전부입니다. Nemotron 3 Nano가 "the IFEval style environment used in NVIDIA (2025a)"로 인용하는 환경의 출처입니다(NVIDIA 2025a = Llama-Nemotron) | [13][24] |
| Nemotron 3 Nano | SFT: Tulu 3 방식, Nemotron-Personas-USA persona와 IFEval·IFBench train 지시를 seed로 한 단일·다중 턴 IF 질의, 모든 턴이 IFEval·IFBench verifier를 통과해야 남기고 LLM judge로 피상적 준수를 제거. RL: IFBench 학습 제약을 쓰는 IFEval 스타일 환경 46K, MultiChallenge에서 착안한 LLM judge 기반 multi-turn 환경 3K | [13] |
| Nemotron-Cascade | RLHF 다음 단계로 IFEval·IFBench 계열 verifier 제약을 쓰는 IF-RL. unified 모델은 non-thinking 모드에만 적용하고, thinking 모델은 verifier 보상과 reward model 점수를 결합(§4.4). 데이터는 Llama-Nemotron IF 56K를 40K로 거른 것, LMSYS 기반 60K, IFBench IF-RLVR이고 IFEval 단계 다음 IFBench-Train 단계로 학습(§4.4.1~4.4.2) | [22] |
| Qwen3 | General RL 단계 보상 시스템이 instruction following·format following(/think 플래그 준수)을 포함하고 rule 기반·참조 답 있는 model 기반·참조 답 없는 model 기반 보상을 씀(§4.4). IF 데이터 구성은 공개되지 않음 | [23] |
| Llama 4 Maverick (연구 실험) | RIFL rubric 보상 RL. 제품 recipe 채택 여부는 미확인 | [12] |

## 미확인 항목

1. (해소) AutoIF 데이터 규모: 원문 Table 5로 확인해 핵심 표에 적었습니다.
2. (해소) CRAB 데이터 규모: 원문 §2.1로 확인해 핵심 표에 적었습니다.
3. UltraIF 공개 모델 recipe 채택 여부(규모는 원문 Table 1로 해소).
4. (해소) VerIH 데이터 규모: 원문 §3으로 확인해 핵심 표에 적었습니다.
5. AdvancedIF/RIFL 학습 데이터의 구성과 규모: abstract에는 학습 데이터 공개 언급이 없습니다 [12].
6. Conifer 데이터 규모.
7. AutoIF가 Qwen2·Qwen2.5 기술 보고서 recipe에 실제로 쓰였는지 여부.
8. Qwen3 IF RL 데이터의 구성과 출처.
9. Olmo 3.1 Think에서 IFBench가 20점 이상 올랐다는 Ai2 블로그 내용(검색 요약으로만 확인).
10. RECAST가 2026년 MDP-GRPO(2606.06058)에서 인용된다는 내용: MDP-GRPO는 실제로 있는 ACL 2026 Main 채택 논문이지만 RECAST 인용 여부는 확인하지 못했습니다.
11. StateIF 학습 데이터 규모와 공개 여부.
12. LsrIF 데이터의 규모와 실제 공개 여부("will release" 표기) [26].
13. (해소) RLCF 파이프라인 세부: 원문 §2, Limitations, §5.5 Table 9로 확인해 상세 절에 적었습니다 [27].

## References

[1] Conifer: Improving Complex Constrained Instruction-Following Ability of Large Language Models, https://arxiv.org/abs/2404.02823
[2] Self-play with Execution Feedback: Improving Instruction-following Capabilities of Large Language Models (AutoIF), https://arxiv.org/abs/2406.13542
[3] Tulu 3: Pushing Frontiers in Open Language Model Post-Training, https://arxiv.org/abs/2411.15124
[4] Constraint Back-translation Improves Complex Instruction Following of Large Language Models, https://arxiv.org/abs/2410.24175
[5] UltraIF: Advancing Instruction Following from the Wild, https://arxiv.org/abs/2502.04153
[6] VerIF: Verification Engineering for Reinforcement Learning in Instruction Following, https://arxiv.org/abs/2506.09942 (본문 ablation 절은 https://arxiv.org/html/2506.09942v1)
[7] RECAST: Expanding the Boundaries of LLMs' Complex Instruction Following with Multi-Constraint Data, https://arxiv.org/abs/2505.19030 (v5 본문 부록 B.2.1은 https://arxiv.org/html/2505.19030v5)
[8] Generalizing Verifiable Instruction Following (IFBench), https://arxiv.org/abs/2507.02833
[9] allenai/IF_multi_constraints_upto5 (Hugging Face 데이터셋 카드), https://huggingface.co/datasets/allenai/IF_multi_constraints_upto5
[10] allenai/Dolci-Instruct-RL README (Hugging Face 데이터셋 카드), https://huggingface.co/datasets/allenai/Dolci-Instruct-RL/blob/main/README.md
[11] Reasoning Up the Instruction Ladder for Controllable Language Models, https://arxiv.org/abs/2511.04694
[12] AdvancedIF: Rubric-Based Benchmarking and Reinforcement Learning for Advancing LLM Instruction Following, https://arxiv.org/abs/2511.10507
[13] Nemotron 3 Nano: Open, Efficient Mixture-of-Experts Hybrid Mamba-Transformer Model for Agentic Reasoning, https://arxiv.org/html/2512.20848v1 (§3.1, RL 환경 절, References)
[14] ComplexConstraints and Beyond: Expert Rubrics for RLVR, https://arxiv.org/abs/2606.09118
[15] Precision over Diversity: High-Precision Reward Generalizes to Robust Instruction Following, https://arxiv.org/abs/2601.04954
[16] ImpRIF: Stronger Implicit Reasoning Leads to Better Complex Instruction Following, https://arxiv.org/abs/2602.21228
[17] When Instructions Change: Lifecycle-Aware State Tracking for Multi-turn Instruction Following, https://arxiv.org/abs/2611.40691
[18] Diagnosing and Correcting Reward Hacking in Verifiable Instruction Following, https://arxiv.org/abs/2610.19525
[19] allenai/tulu-3-sft-personas-instruction-following (Hugging Face 데이터셋 카드), https://huggingface.co/datasets/allenai/tulu-3-sft-personas-instruction-following
[20] allenai/RLVR-IFeval (Hugging Face 데이터셋 카드), https://huggingface.co/datasets/allenai/RLVR-IFeval
[21] Olmo 3, https://arxiv.org/abs/2512.13961
[22] Nemotron-Cascade: Scaling Cascaded Reinforcement Learning for General-Purpose Reasoning Models, https://arxiv.org/abs/2512.13607
[23] Qwen3 Technical Report, https://arxiv.org/abs/2505.09388
[24] nvidia/Llama-Nemotron-Post-Training-Dataset (Hugging Face 데이터셋 카드), https://huggingface.co/datasets/nvidia/Llama-Nemotron-Post-Training-Dataset
[25] MulDimIF: A Multi-Dimensional Constraint Framework for Evaluating and Improving Instruction Following in Large Language Models, https://arxiv.org/abs/2505.07591
[26] LsrIF: Enhancing Logic-Structured Instruction Following of Large Language Models, https://arxiv.org/abs/2601.06431
[27] Checklists Are Better Than Reward Models For Aligning Language Models, https://arxiv.org/abs/2507.18624 (본문 표는 https://arxiv.org/html/2507.18624)

검증: 2026-12-21 2차 웹 조사(누락 탐색·원문 대조) 반영.
