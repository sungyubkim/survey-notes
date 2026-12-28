# 도메인 혼합 recipe post-training 데이터 조사

## 결론

- 2024년까지 도메인 혼합은 SFT 한 단계에서 skill별 데이터를 손으로 ablation해 섞는 일이었습니다(Tulu 3 [1]). 2025년 상반기 reasoning 모델이 등장하면서 "reasoning RL을 먼저, general을 나중에" 두는 단계 순서가 recipe의 중심이 되었고(DeepSeek-R1 [2], Qwen3 [3]), RL 안에서도 "수학 RL 먼저, 코드 RL 나중"이라는 도메인 순차 학습이 처음 체계적으로 측정되었습니다(AceReason-Nemotron [7]).
- 2025년 하반기에는 multi-domain RLVR에서 도메인을 한 번에 섞을지(DeepSeek-V3.2 [8], Nemotron 3 Nano [13]), 도메인별로 차례로 학습할지(Nemotron-Cascade [9], Omni-Thinker [6])가 갈렸고, 같은 시기 GURU [5]는 도메인 간 전이가 비대칭이고 균등 혼합이 단일 도메인 학습과 같거나 높다고 측정했습니다. 다만 mixed 대 순차 논쟁의 당사자(DeepSeek-V3.2, Nemotron-Cascade, Nemotron-Cascade 2, To Mix or To Merge)는 GURU를 인용하지 않고, GURU를 근거로 쓴 원문은 Olmo 3 [14]과 TAC [19]입니다.
- 2026년 12월 현재 대형 공개 모델의 표준은 "도메인별 specialist(또는 cascade 중간 체크포인트)를 만든 뒤 multi-teacher on-policy distillation(MOPD)으로 한 모델에 통합"하는 방식입니다(Nemotron-Cascade 2 [11], DeepSeek-V4 [16], Kimi K3 [17]). GLM-5 [15]는 도메인 specialist 대신 앞 단계 체크포인트를 teacher로 쓰는 변형입니다. 통제 비교 연구는 mix RL·merge·MOPD의 평균 차이가 작고(최대 1.4점) 도메인별 차이만 크다고 보고하므로 [20], 선택은 성능보다 비용과 기존 expert 보유 여부로 정해집니다.
- 혼합 비율은 아직 대부분 수작업 ablation으로 정하며, proxy-run 회귀(ReaDMi [23])와 온라인 bandit(TAC [19])이 자동화를 시도하고, 비동기 RL에서 정한 비율이 실제로 지켜지도록 보정하는 방법(Apriel-Reasoner [26])도 나왔습니다.

## 범위

- 넣는 것: 여러 도메인 데이터를 SFT·Preference·RLVR에서 어떤 비율로 섞는지, 단계를 어떤 순서로 쌓는지, 도메인 간 전이·간섭을 어떻게 측정하고 다루는지를 실험이나 recipe로 보인 논문과 기술 보고서.
- 빼는 것: 개별 도메인 데이터셋 자체(01~16 deck이 다룸), pre-training·mid-training 데이터 mixture 최적화(DoReMi, RegMix, CLIMB 등. 목적 함수와 규모가 달라 별도 주제), 단일 도메인 안의 난이도 curriculum과 소스 선택(각 도메인 deck에서 다룸).
- 경계: GURU와 Webscale-RL은 데이터셋이기도 하지만 GURU는 cross-domain transfer 분석이 핵심 기여라 이 deck에 넣고, Webscale-RL은 데이터 생성 파이프라인이 핵심이라 09(general) 또는 03(science) deck 쪽으로 넘깁니다. on-policy distillation 알고리즘 자체는 Training 주제이고, 이 deck은 "여러 도메인 능력을 합치는 단계"로서만 다룹니다.

## 차별점 축

1. **통합 방식**: 여러 도메인 능력을 한 모델에 넣는 구조입니다. 단일 mixed 학습, 순차 cascade, specialist 학습 후 merge 또는 distillation 중 무엇을 택하고 그 근거를 무엇으로 대는지 경쟁합니다.
2. **단계 순서**: SFT→Preference→RL의 순서와 RL 안에서 도메인을 배치하는 순서입니다. 어떤 순서가 망각(forgetting)을 덜 만들고 뒤 단계가 앞 단계를 덜 지우는지를 경쟁합니다.
3. **혼합 비율 결정 방식**: 도메인·소스별 샘플 비율을 정하는 절차입니다. 수작업 ablation, proxy 학습 회귀, 학습 중 온라인 조정 중 어느 것이 더 싸고 일반화되는지를 경쟁합니다.
4. **전이·간섭 측정**: 한 도메인 학습이 다른 도메인 성능에 주는 영향을 재는 방법입니다. benchmark 교차 행렬, backward transfer(BWT), gradient cosine, task vector 기하 중 무엇이 실제 간섭을 잘 예측하는지 경쟁합니다.
5. **소스 품질 대 다양성**: 같은 도메인 안에서 소스를 몇 개 섞을지입니다. 소스를 늘려 다양성을 얻는 것과 상위 소스에 집중하는 것 중 어느 쪽이 나은지 경쟁합니다. OpenThoughts [4]의 상위 소스 수 sweep이 대표 근거이며, 상세는 01 deck에서 다룹니다.
6. **모드·형식 혼합**: thinking과 non-thinking, 검증 가능 보상과 judge 보상처럼 형식이 다른 데이터를 한 단계에 섞는 방식입니다. 모드 간 간섭 없이 한 모델이 두 모드를 갖게 하는 데이터 구성을 경쟁합니다.

## 핵심 논문 (10편, 시간순)

| # | 논문 | 연도 | arXiv ID | 갈래 | 깊게 판 축 | 앞 데이터의 한계 → 이 논문이 바꾼 것 | 규모 | vault 노트 |
|---:|---|---|---|---|---|---|---|---|
| 1 | Tulu 3: Pushing Frontiers in Open Language Model Post-Training [1] | 2024 | 2411.15124 | SFT·Pref·RLVR | 혼합 비율, 단계 순서 | 공개 recipe(Tulu 2, Zephyr-β)는 단순하고 싼 파이프라인에 기대 MATH·IFEval·GSM8K에서 뒤처졌음(같은 8B에서 Tulu 2 SFT mix 평균 48.3) → skill별 목표 평가를 먼저 정하고 소스 단위 제거 실험으로 mix를 정한 뒤 SFT→DPO→RLVR로 쌓음 | SFT 939,344건 [1][12] | `Models/AI2/TULU-3.md` |
| 2 | DeepSeek-R1 [2] | 2025 | 2501.12948 | SFT·RLVR | 단계 순서 | SFT 없이 규칙 보상 RL만 한 R1-Zero는 가독성이 나쁘고 언어를 섞었으며(v1), 추론 과제에 치우쳐 writing·open-domain QA가 약했음(v2) → cold start, reasoning RL, rejection sampling SFT(reasoning 약 60만 + non-reasoning 약 20만), 전 시나리오 RL의 다단계 파이프라인 | 약 80만 SFT 샘플 [2] | `Models/DeepSeek/DeepSeek-R1.md` |
| 3 | Qwen3 Technical Report [3] | 2025 | 2505.09388 | SFT·RLVR | 단계 순서, 모드 혼합 | 사용자가 일반 모델 Qwen2.5와 추론 모델 QwQ를 바꿔 가며 써야 했음(자기 모델 분리, R1을 지목하지 않음) → Thinking Mode Fusion 단계에서 thinking·non-thinking 데이터를 한 SFT set에 섞고, General RL에서 20개 넘는 task를 함께 학습 | Reasoning RL 3,995 query-verifier 쌍 [3] | `Models/Alibaba/Qwen-3.md` |
| 4 | AceReason-Nemotron: Advancing Math and Code Reasoning through Reinforcement Learning [7] | 2025 | 2505.16400 | RLVR | 단계 순서, 전이·간섭 측정 | 수학·코드 RL을 어떤 순서로 둘지 근거가 없었음 → 수학 전용 RL 후 코드 전용 RL의 순차 학습에서 수학 RL이 코드 점수를 올리고 코드 RL이 수학을 거의 떨어뜨리지 않음을 측정, 순서를 verifier 비용으로 정함 | RL 수학 약 49,000문제, 코드 8,520문제 [7] | `Models/Nemotron/AceReason-Nemotron.md` |
| 5 | Revisiting RL for LLM Reasoning from a Cross-Domain Perspective (GURU) [5] | 2025 | 2506.14965 | RLVR | 전이·간섭 측정 | RLVR 연구가 수학·코드에 편중 → 6개 도메인을 같은 조건에서 학습해 Math·Code·Science는 cross-domain 전이로 이득을 보지만 Logic·Simulation·Tabular는 in-domain 데이터가 필요하고, 균등 혼합(18K)은 단일 도메인 학습과 같거나 높음을 보임 | 92K, 6 도메인 [5] | `Data/Domain-Agnostic/RL/GURU.md` |
| 6 | Omni-Thinker: Scaling Multi-Task RL in LLMs with Hybrid Reward and Task Scheduling [6] | 2025 | 2507.14783 | RLVR(+judge) | 단계 순서, 전이·간섭 측정, 모드 혼합 | RL이 검증 가능한 과제에 맞춰져 general QA·creative writing 같은 open-ended 과제와 한 정책에서 함께 학습하기 어려움 → BWT로 잊히기 쉬운 정도를 재서 구조적 task에서 open-ended task 순서로 배치 | 4 도메인(코드·수학·QA·작문) [6] | `Training/Methods/RL/Curriculum/Omni-Thinker-Scaling-Multi-Task-RL-in-LLMs-with-Hybrid-Reward-and-Task-Scheduling.md` |
| 7 | DeepSeek-V3.2 [8] | 2025 | 2512.02556 | SFT·RLVR | 통합 방식 | 다단계 RL은 앞 단계 능력을 침식 → 6개 전문 도메인(과 writing·general QA) specialist에서 증류한 SFT 데이터 위에 reasoning·agent·alignment 보상을 한 단계 mixed RL로 학습 | agent RL 1,800개 넘는 환경, 85,000개 넘는 prompt(specialist 증류 샘플 수는 원문에 없음) [8] | `Models/DeepSeek/DeepSeek-V3.2.md` |
| 8 | Nemotron-Cascade [9] | 2025 | 2512.13607 | SFT·RLHF·RLVR | 통합 방식, 단계 순서 | 도메인마다 응답 길이·verifier 지연·보상 구조가 달라 한 번에 섞기 어려움 → RLHF 후 IF, Math, Code, SWE 순으로 도메인별 RL을 차례로 적용 | SFT general 2.8M, math 2.77M + 1.88M, code 1.42M + 1.39M 등 [9] | `Models/Nemotron/Nemotron-Cascade-Scaling-Cascaded-Reinforcement-Learning-for-General-Purpose-Reasoning-Models.md` |
| 9 | To Mix or To Merge: Toward Multi-Domain RL for LLMs [10] | 2026 | 2602.12566 | RLVR | 통합 방식, 전이·간섭 측정 | mixed RLVR과 "도메인별 RL 후 merge"가 직접 비교된 적 없음 → 5개 도메인에서 두 방식의 성능이 거의 같고 mixed가 GPU 시간 58.3%(단일 RL 다섯 + MT-OPD 대비)만 쓰며, reasoning 도메인끼리는 상승 효과가 있음을 보임 | 5 도메인 RL 데이터 약 8.8만 [10] | `Analysis/Post-Training-Comparison/Distillation-vs-SFT-RL/To-Mix-or-To-Merge:-Toward-Multi-Domain-Reinforcement-Learning-for-Large-Language-Models.md` |
| 10 | Nemotron-Cascade 2 [11] | 2026 | 2603.19220 | SFT·RLVR·OPD | 통합 방식, 단계 순서 | cascade는 뒤 단계가 앞 도메인을 퇴화시킴 → 여러 도메인을 묶은 Multi-domain RL 단계와 도메인별 최강 중간 체크포인트를 teacher로 하는 multi-domain on-policy distillation을 cascade 안에 넣음 | SFT 총합은 원문에 없음(도메인별 수치만 있음) [11] | `Models/Nemotron/Nemotron-Cascade-2.md` |

**주 deck이 다른 논문** (사용자 결정 2026-12-21: 논문 장은 주 deck 한 곳에만 두고, 이 deck에서는 계보도와 요약표에 이름만 둡니다)

- DeepSeek-V3.2: 논문 장은 `06-tool-use` deck에 둡니다. 이 deck의 상세 절은 deck 제작 시 계보도 노드 설명으로만 씁니다.

### 논문별 상세

**1. Tulu 3 [1]**
- 차별점: 평가 suite(Tulu 3 Eval)를 먼저 정의하고, 데이터 mix를 그 skill별 점수로 결정합니다. Table 10(Llama 3.1 8B)은 WildChat·safety·persona·math 데이터를 하나씩 빼는 ablation입니다. 수학을 빼면 GSM8K 76.2 → 64.1, MATH 31.5 → 23.5, Persona를 빼면 IFEval 72.8 → 53.6, Safety를 빼면 safety 평균만 93.1 → 74.7, WildChat을 빼면 AlpacaEval 2가 12.4 → 7.5입니다. 표에서는 Persona를 빼면 GSM8K가 76.8로 오히려 높아, 본문의 "GSM8K ... drop after removing our Persona datasets"와 어긋납니다 [1].
- 파이프라인: 공개 데이터셋과 Persona Hub 합성 프롬프트를 모으고, 8-gram decontamination 후 SFT mix를 만들고, on-policy preference 쌍(GPT-4o judge)으로 DPO, 검증 가능한 수학·IFEval 프롬프트로 RLVR을 합니다.
- mix 구성(HF 카드 [12]): 수학(Persona MATH 149,960, NuminaMath-TIR 64,312 등), 코드(Evol CodeAlpaca 107,276 등), 안전(WildGuardMix·WildJailbreak 각 50,000, CoCoNot), 다국어(Aya 100,000), 일반 대화(WildChat 100,000) 등입니다. 카드 목록에는 `tulu_v3.9_open_math_2_gsm8k_50k`(OpenMathInstruct-2 GSM8K 50K)가 빠져 있어 나열된 소스 합(889,344)이 표기 총합(939,344)보다 50,000 적습니다. datasets-server 통계로 source 열을 세면 19개 source, 939,343행이며, 표기와의 1행 차이는 OASST1(카드 7,132, 실제 7,131)에서 납니다 [12].
- 영향: skill별 ablation으로 mix를 정하는 절차는 OLMo 3의 Dolci mix [14]로 이어졌습니다.

**2. DeepSeek-R1 [2]**
- 차별점: v1은 파이프라인이 "four stages"로 구성된다고 밝혔고, 현재판 v2(2026-01-04)는 Dev1·Dev2·Dev3를 거치는 "multi-stage pipeline"으로 다시 서술합니다. 두 판 모두 reasoning RL로 만든 모델에서 rejection sampling한 "about 600k reasoning related training samples"와 "approximately 200k training samples that are unrelated to reasoning"을 섞어 SFT를 다시 합니다 [2]. v2는 도메인별 수치도 공개합니다. SFT는 Math 395,285, Code 211,129, STEM 10,124, Logic 10,395, General 177,812(합 804,745, Table 5)이고, RL 프롬프트는 Math 26K, Code 17K, STEM 22K, Logic 15K, General 66K(Table 4)입니다. 비추론 데이터에는 SWE 데이터도 더했고, 두 번째 RL 1,700 step 중 일반 데이터와 선호 보상은 마지막 400 step에만 넣었습니다(v2 §3.2.2, B.3).
- 의의: "reasoning 능력을 먼저 RL로 만들고, 그 모델의 출력을 일반 데이터와 섞어 SFT로 굳힌 뒤, 전 시나리오 RL로 마무리"하는 순서가 이후 Qwen3·GLM 계열의 기본 골격이 되었습니다.

**3. Qwen3 [3]**
- 차별점: flagship 모델이 Long-CoT Cold Start, Reasoning RL, Thinking Mode Fusion, General RL의 4단계를 거칩니다. Thinking Mode Fusion에서 "The SFT dataset combines both the 'thinking' and 'non-thinking' data"이며, non-thinking 데이터는 코딩·수학·IF·다국어·창작·QA·role-play를 포함합니다. General RL은 "over 20 distinct tasks"의 보상 체계를 씁니다 [3].
- 검증: Reasoning RL 데이터는 3,995개 query-verifier 쌍으로 작게 유지하고, General RL은 rule 기반·참조 답 기반 모델·참조 답 없는 모델 보상을 혼합합니다 [3].
- 한계: 원문은 Thinking Mode Fusion과 General RL이 일부 고난도 수학·코딩 점수를 낮추는 trade-off를 보고합니다 [3]. 이 trade-off가 이후 "단계 순서 vs 망각" 논쟁의 출발점입니다.

**4. AceReason-Nemotron [7]**
- 차별점: "수학 RL 먼저, 코드 RL 나중"이라는 도메인 순차 RL을 처음 체계적으로 보였습니다. 수학 전용 RL이 코드 점수까지 올리고(LiveCodeBench 7B +6.8%, 14B +5.8%), 이후 코드 전용 RL이 수학 점수를 거의 떨어뜨리지 않음을 측정했습니다 [7].
- 순서 근거: 수학 검증이 코드 검증보다 훨씬 빠르다는 verifier 비용으로 순서를 정했습니다 [7].
- 영향: verifier 비용으로 순서를 정하는 근거가 Nemotron-Cascade [9]의 도메인별 cascade로 그대로 이어집니다. 01 Math deck이 "수학 RL 후 코드 RL" 같은 혼합 순서를 이 deck으로 넘겼습니다.

**5. GURU [5]**
- 차별점: Math, Code, Science, Logic, Simulation, Tabular 6개 도메인에 도메인별 rule·실행·model 기반 verifier를 붙이고, 같은 RL 조건에서 단일 도메인 학습과 혼합 학습을 교차 평가합니다.
- 필터: 중복 제거와 두 모델의 반복 성공률을 이용한 난이도 필터링을 결합합니다.
- 발견: pre-training 노출이 많은 Math·Code·Science는 다른 도메인 학습만으로도 이득을 보지만, 노출이 적은 Logic·Simulation·Tabular는 in-domain 데이터가 필요합니다. 도메인별 3K를 균등하게 섞은 18K 혼합은 단일 도메인 학습과 같거나 높습니다(§3.1 "Mixed-domain training matches or exceeds single-domain performance"). 어려운 데이터로 학습하면 in-domain은 오르지만 쉬운 cross-domain task가 떨어집니다 [5].
- 영향: TAC [19]가 GURU suite로 실험합니다. 다만 stem 소스를 WebInstruct에서 OpenScienceReasoning-2로 바꾸고 도메인마다 1,000개로 잘라 씁니다(TAC §4.1, App. B.1).

**6. Omni-Thinker [6]**
- 차별점: rule 기반 검증 보상과 LLM-as-a-Judge 선호 보상을 한 multi-task GRPO에 섞고, 도메인별 backward transfer(BWT)로 학습 순서를 정합니다. 예측된 최선 순서는 Code→Math→QA→Writing, 최악은 그 역순입니다 [6].
- 결과: v3 기준 curriculum이 joint 학습보다 6.2%, model merging보다 12.4% 높습니다(v2는 5.2%, 9.1%로 버전마다 수치가 다름) [6].
- 의의: 순서를 감이 아니라 측정된 망각 정도로 정하자는 첫 제안입니다.

**7. DeepSeek-V3.2 [8]**
- 차별점: 수학, 프로그래밍, 일반 논리 추론, 일반 에이전트, 에이전트 코딩, 에이전트 검색의 6개 도메인 specialist를 각각 학습해 SFT 데이터를 증류하고, writing과 general QA도 specialist 증류 대상에 포함합니다. 모든 도메인이 thinking·non-thinking 모드를 함께 지원합니다. 그 위에서 "we merge reasoning, agent, and human alignment training into one RL stage ... circumventing the catastrophic forgetting issues commonly associated with multi-stage training paradigms"라고 적으며 단일 스테이지 mixed RL을 합니다 [8].
- 규모: agent RL은 1,800개 넘는 환경과 85,000개 넘는 prompt(code agent 24,667, search agent 50,275, general agent 4,417, code interpreter 5,908)입니다. specialist 증류 샘플 수는 원문에 없습니다 [8].
- 의의: "specialist로 데이터를 만들고 mixed RL로 합친다"는 통합 방식이 이후 V4에서 mixed RL 단계를 OPD로 완전히 바꾸는 MOPD [16]로 이어집니다.

**8. Nemotron-Cascade [9]**
- 차별점: 도메인을 섞지 않고 RLHF를 사전 단계로 둔 뒤 domain-wise RLVR을 차례로 적용합니다. 원문 §4.1의 순서는 RLHF, IF-RL, Math RL, Code RL, SWE RL이며 "progressively from more general domains towards more specialized ones"로 배치합니다. 도메인마다 응답 길이·verifier 지연·curriculum을 따로 최적화할 수 있다는 점을 근거로 듭니다 [9].
- 규모: SFT는 general 2.8M, math 2.77M + 1.88M, code 1.42M + 1.39M, science 289K + 345K, tool calling 310K 대화, SWE 250K입니다 [9].
- 결과: 14B 모델이 SFT teacher인 DeepSeek-R1-0528을 LiveCodeBench v5/v6/Pro에서 넘었습니다 [9].
- 한계: 단계 순서 ablation은 본문에서 찾지 못해 순서의 최적성은 입증되지 않았습니다 [9].

**9. To Mix or To Merge [10]**
- 차별점: Qwen3-4B-Base에서 수학(22,056), 코딩(19,169), 과학(19,670), IF(16,575), 에이전트(10,229) RL 데이터로 mixed multi-task RLVR과 "도메인별 RLVR 후 merge"를 직접 비교합니다. 최신판 v4(2026-09-07)는 SFT에 Nemotron 3 Nano 공개 데이터 14M 샘플을 1 epoch 쓴다고 밝힙니다. multi-teacher OPD(MT-OPD)는 v1(2026-02-13)부터 비교군에 있습니다 [10].
- 결과(v4): AIME'24는 최선 merge(Ties) 81.15 대 RL-Multi 81.20입니다. Table 4의 9개 benchmark 평균은 최선 merge(Ties) 61.00, MT-OPD 61.57이고, Table 3의 RL-Multi 9개 점수를 평균하면 61.18입니다(2차 조사의 계산). 세 방식이 거의 같다는 결론은 유지됩니다. mixed RL(10,050.6 GPU 시간)은 단일 도메인 RL 다섯과 MT-OPD를 합한 17,230.4 GPU 시간의 58.3%를 씁니다(원문 수치, v1은 33.2%) [10].
- 메커니즘: reasoning 도메인끼리는 상호 상승 효과가 있고 간섭은 작다고 보고합니다.

**10. Nemotron-Cascade 2 [11]**
- 차별점: Nemotron-3-Nano-30B-A3B-Base 위에서 SFT 후 IF-RL, Multi-domain RL, MOPD, RLHF, Long-context RL, Code RL, SWE RL 순으로 배치합니다. 초록은 Cascade RL을 "a much broader spectrum of reasoning and agentic domains"로 넓히고, 도메인별 최강 중간 teacher로부터 multi-domain on-policy distillation을 한다고 밝힙니다 [11].
- 혼합 구성: Multi-domain RL 단계는 STEM 객관식 QA 약 55%, agentic tool calling 약 30%, structured output IF 약 15%를 약 70 step 학습합니다. MOPD teacher는 주 실험에서 3개(수학은 초기 SFT 체크포인트, RLHF 체크포인트, IF-RL + multi-domain RL 이후 체크포인트)입니다 [11].
- 의의: 순차(cascade)와 혼합(multi-domain RL 단계), 증류(MOPD)를 한 파이프라인에 섞은 2026년형 recipe입니다. 3B 활성 파라미터로 IMO·IOI·ICPC 2025 금메달 수준을 보고합니다 [11].
- 한계: 본문은 순서 근거만 서술하고 단계 제거·순서 교체 ablation이 없습니다 [11].

## 2026 최신 후보

1. **Apriel-Reasoner: RL Post-Training for General-Purpose and Efficient Reasoning** [26], 2604.02007, 2026-04. 공개 데이터 5개 도메인(수학, 코드, IF, 논리 퍼즐, function calling)의 multi-domain RL recipe를 비율까지 공개합니다. 비동기 학습에서 rollout이 빨리 끝나는 도메인이 실효 비율을 왜곡하는 문제를 "completed-rollout 비율을 유지하는 adaptive domain sampling"으로 고칩니다. 혼합 비율 축에서 "정한 비율이 실제로 지켜지는가"를 다루는 유일한 후보입니다.
2. **Transferability for General Reasoning: An Automated Curriculum for Multi-Domain RLVR (TAC)** [19], 2606.25178, 2026-06. 도메인별 advantage(학습 가능성)와 투영 GRPO gradient의 cosine(전이 가능성)으로 매 step 샘플링 도메인을 고르는 bandit입니다. 혼합 비율을 학습 중 자동으로 정하는 가장 직접적인 방법입니다. 원문은 수학이 codegen과 함께 "ranks among the least transferable" 도메인이라고 적어, 수학 위주 RLVR mix에 반론을 제기합니다.
3. **MOPD: Multi-Teacher On-Policy Distillation for Capability Integration in LLM Post-Training** [18], 2606.30406, 2026-06. Mix-RL, Cascade RL, off-policy finetune, param merge를 같은 조건에서 비교한 통제 실험입니다. IF → Math → SWE 순 Cascade RL에서 첫 도메인 IF가 headroom의 98%, 둘째 Math가 57%를 회수하고, Math 정확도가 이후 SWE 단계에서 떨어진다고 정량화합니다. 결론의 "2026 표준(specialist + MOPD)"을 직접 뒷받침하고, 초록에 MiMo-V2-Flash post-training 채택이 명시되어 있습니다. 증류 알고리즘이 주 기여라 핵심 목록이 아니라 이 절에 둡니다.
4. **Consolidating RLVR Capabilities Across Domains: A Deep Dive into Fusion Paradigms** [20], 2608.27409, 2026-08. Merge, Mix RL, MOPD를 같은 조건에서 비교해 평균 차이 최대 1.4점, 단일 benchmark 차이 최대 8.6점을 보고하고, 도메인별 차이가 task vector 기하를 따른다고 정리합니다. 통합 방식 선택 기준을 처음으로 실무 지침 형태로 제시합니다.
5. **One Step, One Lead (OSOL)** [21], 2609.06469, 2026-09. 같은 step의 gradient가 직교해 보여도 연속 update가 서로를 되돌리는 "cross-step" 간섭을 인접 체크포인트의 token log-prob footprint로 측정합니다. 간섭 측정 축에서 gradient cosine 기반 방법(TAC 등)의 한계를 지적합니다. Qwen3-30B-A3B에서 domain-macro 평균 0.4822로 최강 baseline 대비 5.7% 향상을 보고합니다.
6. **Maco-RL: Scaling Agent Capabilities with Mixed-Task RL** [22], 2611.34703, 2026-11. 코드 수정·터미널·사무 자동화 등 이질적 agent 환경을 환경별 쿼터로 한 배치에 섞는 비동기 mixed RL입니다. 혼합 논의를 reasoning에서 agent 환경으로 넓혔습니다. vault 노트는 상승분의 약 63%가 저자 벤치마크 하나에서 나온다는 한계를 기록합니다.
7. **ReaDMi: Task-Aware Optimization of Reasoning Data Mixtures for LLM Post-Training** [23], 2612.14277, 2026-12. OpenThoughts-3를 소스로 도메인·추론 길이 등 여러 속성의 mixture를 200회 넘는 proxy post-training 실험과 회귀로 탐색하고, 7B proxy에서 찾은 mixture가 더 큰 모델로 전이된다고 보고합니다. pre-training의 RegMix식 접근을 SFT reasoning mix에 옮긴 첫 사례에 가깝습니다.

## 탈락 후보

- OpenThoughts: Data Recipes for Reasoning Models(2506.04178) [4]: 01 deck에서 다룸.
- How Abilities in LLMs are Affected by SFT Data Composition(2310.05492, DMT) [24]: "데이터 양이 비율보다 중요하다", "순차 학습은 망각을 부른다"는 결론의 원조지만 reasoning 모델 이전 규모라 이후 논문들이 결론을 흡수했습니다. deck 도입부 한 줄 배경으로만 씁니다.
- Can One Domain Help Others?(2507.17512) [25]: 수학·코드·퍼즐 3도메인 혼합 분석이지만 GURU [5]가 더 넓은 도메인으로 같은 질문을 다룹니다.
- Llama-Nemotron(2505.00949): reasoning on/off 혼합 데이터 공개의 의의는 크지만, 모드 혼합 축은 Qwen3 [3]가 더 명시적으로 기술합니다. 채택 현황에서 Nemotron 데이터셋 계보로 언급합니다.
- Advancing General-Purpose Reasoning Models with Modular Gradient Surgery(2602.02301): 순차 RL의 망각과 mixed RL의 gradient 충돌을 모두 지적하지만 최적화 기법이 주 기여입니다.
- CARE-RL(2606.00609): 순차 multi-domain RL에서 이전 단계 능력 방향을 보존하는 사영 기법으로, 최적화 기법이 주 기여라 Modular Gradient Surgery와 같은 기준으로 뺍니다.
- Webscale-RL(2510.06499): 대규모 RL 데이터 생성 파이프라인이 기여의 중심이고 혼합 비율·순서 실험은 부차적입니다.
- DynamixSFT(2508.12116), DomainPilot(2607.22769), FastMix(2606.14971), Data Mixing Optimization for SFT(2508.11953): SFT mixture 자동 최적화 시도지만 공개 모델 recipe 채택 근거를 찾지 못했고 ReaDMi [23]가 같은 축을 대표합니다.
- RLRS(2612.22677), MoDoMoDo(2505.24871): 도메인별 자원 배분과 RLVR mixture surrogate 최적화를 다루지만 vision-language·multimodal 실험이라 범위 밖입니다.
- Nemotron-CrossThink(2504.13941): 다도메인 RL 데이터 혼합 비율 실험이 있지만 이후 Nemotron-Cascade 계열에 흡수되었습니다.

## 2026년 12월 채택 현황

| 모델 | 통합 방식 | 근거 |
|---|---|---|
| OLMo 3 / 3.1 (Ai2) | SFT→DPO→RLVR 순차("three-stage post-training process comprising SFT, DPO, and then RLVR"). SFT는 OpenThoughts 3 기반 100K base mix에 범주별 최대 100K를 더해 개별 학습하고, 모든 데이터가 적어도 한 평가에서 도움이 되어 최종 mix에 각 데이터를 일부씩 넣음(§4.2.1, Table 18). RL은 500~1,000 step의 데이터셋별 실행으로 추세를 보고 도메인별로 대략 같은 양을 넣되 수학과 IF를 약간 더 넣었고, 7B에서 정한 mix를 32B에 그대로 씀(§4.4.2). IFEval 단독 RL이 AlpacaEval을 떨어뜨려 "Mixing RL data from varied domains can prevent over-optimization"이라고 보고(§4.5) | [14] |
| Nemotron 3 Nano (NVIDIA) | SFT 18M+ 샘플 후 "training on all environments simultaneously"인 통합 RLVR. "single environment training often results in un-recoverable degradation"이라고 보고. RLVR을 SFT 뒤와 RLHF 뒤 두 번 수행 | [13] |
| Nemotron-Cascade 2 (NVIDIA) | Cascade RL + multi-domain RL 단계(STEM QA 약 55%, tool calling 약 30%, IF 약 15%) + 3-teacher MOPD | [11] |
| DeepSeek-V3.2 | 6개 도메인과 writing·general QA specialist 증류 SFT + 단일 스테이지 mixed RL | [8] |
| DeepSeek-V4 | 도메인 specialist(SFT+GRPO) 후 "more than ten teacher models"의 OPD로 통합. V3.2의 "mixed RL stage was entirely replaced by On-Policy Distillation"(§5.1) | [16] |
| GLM-5 (Z.ai) | Reasoning RL→Agentic RL→General RL 순차 + 마지막 단계의 on-policy cross-stage distillation. 앞 단계(SFT, Reasoning RL, General RL)의 최종 체크포인트를 teacher로 두고 teacher의 RL prompt set으로 학습하므로, 도메인 specialist가 teacher인 V4·K3의 MOPD와 구분됨 | [15] |
| Kimi K3 (Moonshot) | SFT → RL expert → MOPD의 3단계. expert는 3개 넓은 도메인(general tasks, general agents, coding agents) × 3개 reasoning effort(low, high, max) = 9개(§4.1) | [17] |
| Qwen3 | 4단계 순차(reasoning 먼저, general 나중), General RL에서 20개 넘는 task 혼합 | [3] |
| MiMo-V2-Flash | post-training에 MOPD 사용(MOPD 논문 초록 기준) | [18] |

정리하면 2026년 대형 모델은 "specialist/중간 체크포인트 + on-policy distillation 통합"(V4, K3, GLM-5, Cascade 2)으로 수렴했고, 중소형 공개 recipe는 "통합 mixed RLVR"(Nemotron 3 Nano)과 "순차 SFT→DPO→RLVR"(OLMo 3)이 공존합니다.

## 미확인 항목

1. Nemotron 3 Nano [13]의 SFT 도메인별 비율은 그림(Figure 5)에만 있어 수치를 읽지 못했습니다.
2. DeepSeek-V4 arXiv 2606.19348의 ID 연월(2606)과 v1 게재일(2026-04-26)이 어긋나는 원인을 확인하지 못했습니다.
3. Olmo 3 Dolci-Think-RL의 도메인별 샘플 수와 RL mix의 정확한 도메인별 비율은 본문에서 찾지 못했습니다(01 deck은 데이터셋 카드 기준 Math 30,180개를 기록).
4. To Mix or To Merge [10]의 GPU 시간 비율은 판본마다 다릅니다. v1은 33.2%, v4는 58.3%입니다.

## References

[1] Tulu 3: Pushing Frontiers in Open Language Model Post-Training, https://arxiv.org/abs/2411.15124
[2] DeepSeek-R1: Incentivizing Reasoning Capability in LLMs via Reinforcement Learning, https://arxiv.org/abs/2501.12948 (v1: https://arxiv.org/abs/2501.12948v1, v2: https://arxiv.org/abs/2501.12948v2)
[3] Qwen3 Technical Report, https://arxiv.org/abs/2505.09388 (본문은 https://arxiv.org/html/2505.09388)
[4] OpenThoughts: Data Recipes for Reasoning Models, https://arxiv.org/abs/2506.04178
[5] Revisiting Reinforcement Learning for LLM Reasoning from A Cross-Domain Perspective, https://arxiv.org/abs/2506.14965
[6] Omni-Thinker: Scaling Multi-Task RL in LLMs with Hybrid Reward and Task Scheduling (v3), https://arxiv.org/html/2507.14783v3
[7] AceReason-Nemotron: Advancing Math and Code Reasoning through Reinforcement Learning, https://arxiv.org/abs/2505.16400
[8] DeepSeek-V3.2: Pushing the Frontier of Open Large Language Models, https://arxiv.org/abs/2512.02556 (본문은 https://arxiv.org/html/2512.02556v1)
[9] Nemotron-Cascade: Scaling Cascaded Reinforcement Learning for General-Purpose Reasoning Models (v2), https://arxiv.org/html/2512.13607v2
[10] To Mix or To Merge: Toward Multi-Domain Reinforcement Learning for Large Language Models (v4), https://arxiv.org/abs/2602.12566v4
[11] Nemotron-Cascade 2: Post-Training LLMs with Cascade RL and Multi-Domain On-Policy Distillation (v2), https://arxiv.org/html/2603.19220v2
[12] allenai/tulu-3-sft-mixture dataset card, https://huggingface.co/datasets/allenai/tulu-3-sft-mixture ; datasets-server statistics, https://datasets-server.huggingface.co/statistics?dataset=allenai/tulu-3-sft-mixture&config=default&split=train
[13] Nemotron 3 Nano: Open, Efficient Mixture-of-Experts Hybrid Mamba-Transformer Model for Agentic Reasoning, https://arxiv.org/html/2512.20848v1
[14] Olmo 3 (v2), https://arxiv.org/html/2512.13961v2
[15] GLM-5: from Vibe Coding to Agentic Engineering (v2), https://arxiv.org/html/2602.15763v2
[16] DeepSeek-V4: Towards Highly Efficient Million-Token Context Intelligence, https://arxiv.org/abs/2606.19348 (모델 카드: https://huggingface.co/deepseek-ai/DeepSeek-V4-Pro)
[17] Kimi K3: Open Frontier Intelligence, https://raw.githubusercontent.com/MoonshotAI/Kimi-K3/main/k3_tech_report.pdf
[18] MOPD: Multi-Teacher On-Policy Distillation for Capability Integration in LLM Post-Training, https://arxiv.org/html/2606.30406
[19] Transferability for General Reasoning: An Automated Curriculum for Multi-Domain RLVR, https://arxiv.org/html/2606.25178
[20] Consolidating RLVR Capabilities Across Domains: A Deep Dive into Fusion Paradigms, https://arxiv.org/abs/2608.27409
[21] One Step, One Lead: Mitigating Higher-Order Interference in Multi-Domain Reinforcement Learning via Cross-Step Control, https://arxiv.org/abs/2609.06469
[22] Maco-RL: Scaling Agent Capabilities with Mixed-Task Reinforcement Learning, https://arxiv.org/abs/2611.34703
[23] ReaDMi: Task-Aware Optimization of Reasoning Data Mixtures for Large Language Model Post-Training, https://arxiv.org/abs/2612.14277
[24] How Abilities in Large Language Models are Affected by Supervised Fine-tuning Data Composition, https://arxiv.org/abs/2310.05492
[25] Can One Domain Help Others? A Data-Centric Study on Multi-Domain Reasoning via Reinforcement Learning, https://arxiv.org/abs/2507.17512
[26] Apriel-Reasoner: RL Post-Training for General-Purpose and Efficient Reasoning, https://arxiv.org/abs/2604.02007

검증: 2026-12-21 2차 웹 조사(누락 탐색·원문 대조) 반영.
