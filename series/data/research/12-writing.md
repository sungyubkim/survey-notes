# Writing / Creative post-training 데이터 조사

## 결론

Writing 데이터는 2024년 "긴 출력을 쓸 수 있게 하는 SFT 데이터"(LongWriter-6k)에서 출발해, 2025년 중반 "정답이 없는 글에 RL 보상을 주는 데이터"(pairwise GenRM, 기준 답안 비교, 길이·품질·형식 보상)로 넘어갔고, 2025년 하반기부터 2026년까지 "프롬프트마다 다른 rubric을 붙인 보상 데이터"(RaR, RubricHub, Kimi K2의 rubric critic)가 표준 보상 형식으로 자리 잡았습니다 [1][3][4][5][6][9][17].
같은 시기에 품질만 올리면 출력이 균질해진다는 문제가 데이터 설계의 별도 축이 되어, 다양성 가중 선호 학습, slop 억제용 토큰 선호 데이터가 나왔습니다 [2][8]. 사람이 쓴 글을 쓰는 계열은 2024년 Suri가 사람 장문을 SFT 정답으로 쓰면서 시작해, VR-CLI처럼 책의 다음 장을 보상 기준으로 쓰는 RL 데이터와 LongPage 같은 책 단위 정답 prose 데이터로 이어졌습니다 [10][11][23][24].
2026년 12월 현재 공개 recipe의 표준 구성은 "계획·추론 궤적이 붙은 SFT 데이터로 시작하고, 프롬프트별 rubric 또는 pairwise judge 보상으로 GRPO 계열 RL을 돌리는" 형태이며, 이 구성은 Writer-R1(SFT 15K 뒤 rubric 보상 RL 약 4K, 알고리즘은 GSPO)과 DPWriter(cold-start SFT 43K 뒤 GRPO)에서 확인됩니다 [12][26]. REER는 RL 없이 SFT만, Rubric Curriculum RL은 SFT 없이 Qwen3-4B에서 바로 RL을 하므로 이 구성의 근거가 아닙니다. 남은 쟁점은 rubric reward hacking과 rubric으로 표현되지 않는 암묵적 선호입니다 [15][16].

## 범위

- 넣는 것: 창작(소설·시·각본), 장문 비창작 글쓰기(보고서·에세이), 글쓰기 선호와 보상 데이터, 다양성·slop 억제 데이터를 다룹니다.
- 빼는 것: 형식 제약 준수(단어 수·키워드 포함)는 10 Instruction following deck, 일반 helpfulness 선호 데이터와 범용 reward model은 14 Preference/Reward deck이 다룹니다. RaR과 RubricHub는 범용 rubric 데이터이지만 writing RL의 보상 형식을 바꾼 전환점이라 여기 넣습니다. 긴 입력 이해는 11 Long context deck이 맡습니다. 과학 논문 수정(EarlySciRev, ParaRev)과 peer review 생성(ActReview)은 전문 문서 편집에 가까워 뺍니다. WritingBench, LitBench, LongBench-Write 같은 benchmark는 동기 근거로만 씁니다.

## 차별점 축

1. **출력 길이**: 한 번에 얼마나 긴 글을 일관되게 쓰는가입니다. SFT 데이터의 출력 길이 상한을 늘리고, 길이 지시 준수를 보상에 넣는 경쟁입니다.
2. **보상 형식**: 정답이 없는 글의 품질을 어떤 신호로 바꾸는가입니다. scalar RM에서 pairwise GenRM, 기준 답안 비교, 프롬프트별 rubric으로 reward hacking을 줄이는 경쟁입니다.
3. **다양성과 slop**: 같은 프롬프트에 대한 출력이 얼마나 다양하고 상투어가 적은가입니다. 품질을 유지하면서 출력 균질화와 반복 어구를 줄이는 경쟁입니다.
4. **계획·추론 궤적**: 글을 쓰기 전 계획이나 사고 과정을 데이터에 담는가입니다. 사고 궤적을 teacher distillation 없이 얻는 방법(역추출, 분해 생성, RL 유도)을 찾는 경쟁입니다.
5. **사람 글 근거**: 사람이 쓴 글이나 사람의 판단을 데이터의 어디에 쓰는가입니다. 합성 데이터의 문체 편향을 사람 글(공개 도서, 선집, 선호 판단)로 교정하는 경쟁입니다.

## 핵심 논문 (12편, 시간순)

| # | 논문 | 연도 | arXiv ID | 갈래 | 깊게 판 축 | 앞 데이터의 한계 → 이 논문이 바꾼 것 | 규모 | vault 노트 |
|---:|---|---|---|---|---|---|---|---|
| 1 | Suri: Multi-constraint Instruction Following for Long-form Text Generation | 2024 | 2406.19371 | SFT, Pref | 사람 글 근거, 출력 길이 | 기존 데이터는 지시가 단순하고 응답이 짧거나(Alpaca 응답 평균 44 tokens), 다중 제약과 장문을 함께 갖추지 못했고, 장문은 선호 판단 비용이 큼(사람 글을 고른 이유는 비용) → 사람이 쓴 장문 20K건(학습 10K)에 LLM이 다중 제약 instruction을 역번역해 붙이고, 제약을 일부러 망가뜨린 instruction으로 부정 신호를 만드는 I-ORPO | 사람 장문 20K건 [23] | 없음 |
| 2 | LongWriter: Unleashing 10,000+ Word Generation from Long Context LLMs | 2024 | 2408.07055 | SFT | 출력 길이 | SFT 데이터 출력이 짧아 모델이 약 2,000 words에서 멈춤 → plan-then-write(AgentWrite)로 만든 초장문 SFT 데이터 | 6,000건, 출력 2k~32k words [1] | `Data/Writing/SFT/LongWriter:-Unleashing-10,000+-Word-Generation-from-Long-Context-LLMs.md` |
| 3 | Modifying Large Language Model Post-Training for Diverse Creative Writing | 2025 | 2503.17126 | Pref | 다양성 | 품질 위주 post-training이 출력 다양성을 무시 → 같은 프롬프트의 다른 샘플과 얼마나 다른지(deviation)를 DPO·ORPO 목적에 가중 | 학습 응답 421,330개(prompt 95,805개, 쌍 수는 원문에 없음) [2] | 없음 |
| 4 | Learning to Reason for Long-Form Story Generation (VR-CLI) | 2025 | 2503.22828 | RL | 사람 글 근거, 계획·추론 궤적 | 이야기에는 RL에 필요한 라벨 데이터나 reward model이 없어 기존 연구가 RL을 피하고 프롬프팅 파이프라인을 씀 → 다음 장 예측 과제에서 생성한 계획이 있을 때 고정 생성기의 실제 다음 장 per-token perplexity가 몇 퍼센트 줄었는지를 구간화해 검증형 보상으로 쓰는 VR-CLI | 책 30권(22/4/4), 장 단위 1,004/162/181건 [24] | 없음 |
| 5 | Writing-Zero: Bridge the Gap Between Non-verifiable Tasks and Verifiable Rewards | 2025 | 2506.00103 | RL(Pref 기반 GenRM) | 보상 형식 | scalar RM의 길이·과잉 설명 hacking → 글쓰기 원칙 기반 pairwise GenRM과 그룹 내 임시 기준 답안(BRPO) | GenRM 학습용 writing pair 약 10K(writing 약 30K를 필터한 뒤) [3] | `Data/Writing/RL/Writing-Zero.md` |
| 6 | Writing-RL: Advancing Long-form Writing via Adaptive Curriculum Reinforcement Learning | 2025 | 2506.05760 | RL | 보상 형식, 데이터 선택 | SFT의 데이터 포화 → 강한 모델 대비 열세가 큰 샘플을 고르는 margin-aware 선택과 기준 답안 pairwise 보상, 기준 답안 난이도 스케줄 | 약 3k건 [4] | `Data/Writing/RL/Writing-RL:-Advancing-Long-form-Writing-via-Adaptive-Curriculum-Reinforcement-Learning.md` |
| 7 | LongWriter-Zero: Mastering Ultra-Long Text Generation via Reinforcement Learning | 2025 | 2506.18841 | RL | 출력 길이, 계획 | 합성 초장문 SFT 데이터 의존 → Qwen2.5-32B에 30B 토큰 continual pretraining 뒤 길이·품질·형식 보상 RL(150 step)로 초장문 생성과 사전 계획 유도(SFT 데이터는 쓰지 않음) | 최대 출력 14,000 토큰, 공개 RL 데이터 8,605건(데이터셋 카드 기준) [5][20] | 없음 |
| 8 | Rubrics as Rewards: Reinforcement Learning Beyond Verifiable Domains | 2025 | 2507.17746 | RL | 보상 형식 | Likert 점수형 LLM judge 보상 → 프롬프트마다 만든 rubric 항목을 집계한 보상 | RaR-Medicine 약 20,166, RaR-Science 약 20,625(writing 과제 없음) [6] | 없음 |
| 9 | Reverse-Engineered Reasoning for Open-Ended Generation | 2025 | 2509.06160 | SFT | 계획·추론 궤적 | 열린 생성에서 RL 보상 부재와 teacher distillation 비용 → 좋은 글에서 거꾸로 사고 과정을 탐색해 붙인 궤적 데이터 | DeepWriting-20K: 20,000 궤적 [7] | 없음 |
| 10 | Antislop: A Comprehensive Framework for Identifying and Eliminating Repetitive Patterns in Language Models | 2025 | 2510.15061 | Pref | slop | 토큰 금지나 DPO로는 slop 억제와 품질 유지가 동시에 안 됨 → 사람 글 대비 과다 출현 패턴을 자동 측정해 단일 토큰 선호 데이터(FTPO)로 학습 | Antislop Sampler banlist 8,000개 이상(FTPO 학습 예시 상한은 설정 파일 기준 12,000) [8] | `Data/Writing/Preference/Antislop-A-Comprehensive-Framework-for-Identifying-and-Eliminating-Repetitive-Patterns-in-Language-Models.md` |
| 11 | RubricHub: A Comprehensive and Highly Discriminative Rubric Dataset via Automated Coarse-to-Fine Generation | 2026 | 2601.08430 | RL(RFT 포함) | 보상 형식 | 수작업 rubric의 규모 한계와 거친 기준 → 원칙 기반 합성·다중 모델 집계·난이도 진화로 만든 대규모 rubric | rubric 약 110k [9] | 없음 |
| 12 | Towards Human-Level Book-Writing Capability | 2026 | 2605.17064 | SFT | 사람 글 근거, 계획·추론 궤적 | assistant 정렬 모델은 기만·모호성·신뢰할 수 없는 화자를 피하도록 학습되어 장편 기법을 못 씀 → 공개 도서에서 scene·chapter·book 계획을 역추출하고 원문 prose를 정답으로 쓰는 prompt-to-book 데이터 | LongPage: 6,067권 [10][11] | `Data/Writing/SFT/Towards-Human-Level-Book-Writing-Capability.md` |

**주 deck이 다른 논문** (사용자 결정 2026-12-21: 논문 장은 주 deck 한 곳에만 두고, 이 deck에서는 계보도와 요약표에 이름만 둡니다)

- Rubrics as Rewards (RaR): 논문 장은 `14-preference-reward` deck에 둡니다. 이 deck의 상세 절은 deck 제작 시 계보도 노드 설명으로만 씁니다.
- RubricHub: 논문 장은 `14-preference-reward` deck에 둡니다. 이 deck의 상세 절은 deck 제작 시 계보도 노드 설명으로만 씁니다.

### 논문별 상세

**1. Suri (2406.19371)**
- 차별점: 합성 출력 대신 사람이 쓴 장문 20K건(10K/5K/5K 분할)을 정답으로 두고, 다중 제약 instruction을 LLM이 역번역해 붙입니다 [23]. EMNLP 2024 Findings 논문입니다.
- 파이프라인: 사람 장문마다 LLM이 그 글이 만족하는 다중 제약 instruction을 만들고, 제약을 일부러 망가뜨린 instruction을 부정 신호로 쓰는 I-ORPO로 학습합니다 [23].
- 검증/필터: RedPajama 품질 신호 필터와 뉴스·종교 문서 다운샘플링(Appendix A, Table 7·8), Books3 메타데이터 정규식 제거(§2.1), 망가뜨린 제약 50개 수동 검토(§2.2 각주 6), 역번역 지시 사람 검증 30쌍(제약 87% 완전 충족, §2.3)이 있습니다 [23].
- 영향: "사람 글 근거" 축에서 LongPage보다 2년 앞선 출발점이고, 같은 해 LongWriter가 합성 출력을 쓴 것과 대조되는 사례입니다.

**2. LongWriter (2408.07055)**
- 차별점: 긴 입력은 처리하면서 출력은 짧은 원인을 SFT 데이터의 출력 길이 상한에서 찾았습니다. 논문은 LongWriter-6k를 "6,000 SFT data with output lengths ranging from 2k to 32k words"로 소개합니다 [1].
- 파이프라인: AgentWrite가 초장문 지시를 문단 단위 계획으로 나누고, 이전 문단을 context로 넣어 문단을 순서대로 생성합니다(vault 노트 기준).
- 검증/필터: GLM-4 SFT 3,000건과 WildChat 3,000건에서 GPT-4o로 장문 요구 지시를 고르고, 규칙으로 유해·스크래핑 지시를 거르고, 사람이 95% 이상이 수천 단어를 요구함을 확인했으며, 너무 짧거나 깨진 출력 약 0.2%를 지웠습니다(§4.1). 결과는 LongBench-Write(120개 지시)와 LongWrite-Ruler로 평가합니다. 이후 DPO를 붙인 LongWriter-9B-DPO도 보고합니다.
- 영향: "출력 길이 능력은 SFT 데이터가 정한다"는 관찰이 이후 writing 데이터의 출발점이 되었고, 2026년 논문들도 LongWriter-glm4-9B를 baseline으로 씁니다(vault의 2608.13947 노트).

**3. Diverse creative writing (2503.17126)**
- 차별점: 논문은 "LLM post-training often focuses on improving generation quality but neglects to facilitate output diversity"라고 문제를 정의합니다 [2].
- 파이프라인: 같은 프롬프트에 대한 여러 응답 중 한 응답이 다른 응답과 얼마나 다른지를 deviation으로 계산해 DPO·ORPO 학습 목적에 가중치로 넣습니다. r/WritingPrompts(HF `euclaise/WritingPrompts_preferences`)의 학습 응답 421,330개(prompt 95,805개)를 쓰고(쌍은 각 응답이 한 번씩만 나오도록 묶었고 쌍 수는 원문에 없음), 기저는 Llama-3.1-8B와 Mistral-7B-v0.3입니다 [2].
- 검증/필터: 사람 평가와 ablation, DivPO와의 비교로 다양성과 품질을 함께 봅니다. 가장 좋은 8B 모델이 사람 데이터 수준 다양성과 GPT-4o 근접 품질을 보였다고 보고합니다.
- 영향: 이 논문을 인용하는 2026 후보는 DPWriter 하나이고, 관련 연구에서 "가중 목적으로 다양성과 품질을 함께 올린 방법"으로 소개합니다 [26]. RISE-RL은 이 논문을 인용하지 않습니다.

**4. VR-CLI, Learning to Reason for Long-Form Story Generation (2503.22828)**
- 차별점: 선호·정답 라벨 없이 책의 실제 다음 장으로 검증형 보상을 만듭니다. 다만 story information은 SuperSummary의 사람이 쓴 장 요약을 Llama 3.3 70B로 다시 요약해 만들고, 인물 카드도 Llama가 생성한 뒤 entailment로 거릅니다(§4, §4.1) [24].
- 파이프라인: 다음 장 예측 과제를 만들고, 정책이 쓴 계획이 있을 때 고정 생성기(정책의 초기 사본)에서 실제 다음 장의 per-token perplexity가 몇 퍼센트 줄었는지를 구간화해 보상(VR-CLI)으로 씁니다(Eq. 4, Eq. 7) [24].
- 검증/필터: 2024년 이후 출간 책 30권(학습/검증/평가 22/4/4)에서 장 단위 1,004/162/181건이고, 장 길이 200~5,000 words 필터와 처음·마지막 두 장 제외(A.4), 장르·속편 제외 기준(A.1), 인물 카드 entailment 필터(A.3)를 씁니다(§4.2, Table 6) [24].
- 영향: 사람 글을 보상 기준으로 쓰는 발상은 POLARIS의 human-reference injection, GLM-5의 전문가 응답 anchor와 같지만 계보로 이어지지는 않습니다. POLARIS는 VR-CLI를 "complementary"로만 인용하고(§3.2 각주), GLM-5는 인용하지 않습니다 [14][21].

**5. Writing-Zero (2506.00103)**
- 차별점: scalar RM이 over-explaining과 길이 선호로 hacking된다고 보고, 주관적 판단을 "self-principled critique"를 거친 pairwise 비교로 바꿨습니다 [3].
- 파이프라인: 내부 약 200K 선호 쌍 중 writing 관련 약 30K 쌍을 필터해 남은 원본 writing 쌍 약 10K로 pairwise Writing GenRM을 학습합니다. cold-start는 1,000쌍(500쌍을 chosen/rejected 교환으로 두 배)입니다. GenRM과 policy 모두 Qwen3-32B-Base입니다. RL에서는 같은 그룹 rollout 하나를 임시 기준 답안으로 삼아 나머지와 비교하는 BRPO를 씁니다 [3].
- 검증/필터: 200K 전체로 학습한 scalar RM 점수로 chosen 보상이 높고 chosen-rejected 차이가 큰 쌍을 남깁니다(§3.1.1). SFT 없이 Qwen3-32B-Base에서 시작해도 개선되고 hacking에 강하다고 보고하지만, 이는 사내 Writing Testset 기준이고 공개 WritingBench에서는 8.29로 Qwen3-32B-Instruct 8.64보다 낮습니다(Table 2).
- 영향: 기준 답안이 없는 writing RL에서 pairwise 보상을 쓰는 구성의 대표 사례가 되었고, Rubric Curriculum RL은 Writing-Zero를 "사람 선호 데이터와 teacher가 필요한 별도 pairwise RM"으로 대비하고 같은 모델을 judge로 씁니다(부록 A.5) [16].

**6. Writing-RL (2506.05760)**
- 차별점: 장문 writing에서 SFT가 데이터 포화로 정체한다고 보고, 데이터 선택 기준을 난이도에서 "학습 잠재력"으로 바꿨습니다 [4].
- 파이프라인: LongWriter 학습셋과 WritingBench 학습셋에서 각 1.5k건, 총 약 3k건을 고릅니다. 500건 표본의 도메인은 Literary & Creative 33.75%, Academic & Scientific 17.00%, Business & Financial 14.50%, Legal & Policy 13.75% 순입니다. policy 응답이 competitor 모델 응답보다 크게 밀리는 샘플을 우선 선택하고, 기준 답안(초기 정책 응답과 Qwen-Plus, GPT-4o, Claude 3.7 Sonnet, DeepSeek-R1 생성)과 직접 비교하는 pairwise 보상(judge Qwen-Plus)을 주며(선택 단계의 pointwise 채점은 WritingBench fine-tuned critic), 샘플마다 기준 답안 수준을 점진적으로 올립니다 [4].
- 검증/필터: LLM judge와 기준 답안 품질에 의존합니다. 긴 출력 RL로 학습한 모델이 긴 입력 추론 과제로도 전이된다고 보고합니다 [4].
- 영향: 코드가 Tongyi-Zhiwen/Writing-RL로 공개되었습니다 [4]. 긴 출력과 긴 입력 데이터의 경계를 흐리는 근거로 11 Long context deck과 연결됩니다.

**7. LongWriter-Zero (2506.18841)**
- 차별점: 합성 초장문 SFT 데이터 없이 R1-Zero처럼 RL로 초장문 생성을 끌어냅니다. 최종 모델은 30B 토큰 continual pretraining 뒤 RL이고, WritingBench 향상의 큰 부분이 CPT에서 옵니다(Table 1 8.12 → 8.69). Writing RM은 사람 라벨 선호 데이터로 학습했습니다 [5].
- 파이프라인: Qwen2.5-32B에 writing 중심 데이터 30B 토큰으로 continual pre-training을 하고, 길이 제어·글 품질·형식 세 가지 보상 모델로 GRPO를 돌립니다. RL prompt는 WildChat-1M(영어)과 LMSYS-Chat-1M(중국어)에서 뽑아 QwQ-32B로 긴 출력이 필요한 요청만 남겼고, 최대 출력 길이는 14,000 토큰입니다 [5]. 공개 RL 데이터(LongWriter-Zero-RLData) 8,605건과 query 길이 최대 45.1k자는 원문에 없고 데이터셋 카드에만 근거합니다 [20].
- 검증/필터: 보상 설계를 세분화하고, 명시적 사고 단계가 계획과 일관성을 돕는다고 보고합니다. WritingBench와 Arena-Write에서 100B 이상 모델을 앞섰다고 주장합니다.
- 영향: ICLR 2026에 채택되었고 THU-KEG/LongWriter-Zero-32B가 공개되었습니다 [5]. 같은 그룹(LongWriter)이 SFT 데이터에서 RL 보상으로 옮겨 간 계보상 전환점입니다.

**8. RaR (2507.17746)**
- 차별점: 프롬프트마다 다른 rubric을 보상 신호로 써서 RLVR을 다기준 판단이 필요한 과제로 넓혔습니다. 직접 Likert 점수를 주는 judge보다 HealthBench에서 최대 31%, GPQA-Diamond에서 7% 개선을 보고합니다 [6].
- 파이프라인: 의학·과학 도메인 프롬프트에 instance-specific rubric을 만들고, rubric 피드백 집계 방식을 비교합니다. 데이터는 RaR-Medicine 약 20,166건, RaR-Science 약 20,625건이며 writing 과제는 들어 있지 않습니다 [6].
- 검증/필터: 작은 judge에서도 rubric 보상이 정렬을 개선하고 judge 크기에 따른 분산을 줄인다고 보고합니다.
- 영향: writing 데이터가 아니지만 "프롬프트별 rubric을 보상 데이터로 저장한다"는 형식을 정착시킨 전환점이라 핵심 목록에 남깁니다. writing 과제가 없다는 이유로 빼고 RubricHub로 대표하는 안도 검토했지만, 전환점은 남긴다는 선정 기준에 따라 유지합니다. 2026년 writing RL 논문 중 Writer-R1과 RISE-RL이 이 형식을 씁니다 [12][13]. POLARIS는 모든 prompt에 같은 Story Quality rubric(16 core + 2 catch-all 차원)을 쓰고 RaR을 인용하지 않습니다 [14].

**9. REER / DeepWriting-20K (2509.06160)**
- 차별점: 열린 생성에서는 RL 보상이 불분명하고 teacher distillation은 비싸고 teacher가 상한이라는 두 문제를, 좋은 결과물에서 거꾸로 추론 과정을 찾는 방식으로 우회합니다 [7].
- 파이프라인: 알려진 좋은 글을 정답으로 두고 그 글을 낳았을 법한 단계별 사고 과정을 탐색해 궤적을 만듭니다. 결과물로 "20,000 deep reasoning trajectories"를 담은 DeepWriting-20K를 공개하고 DeepWriter-8B를 학습했습니다 [7].
- 검증/필터: 기준 글 y의 perplexity PPL(y|x,z)를 낮추는 방향으로 사고 궤적 z의 segment를 하나씩 바꾸는 gradient-free local search입니다. 사고 패턴이 마지막 10%까지 남는 샘플과 top-3 n-gram 반복이 많은 샘플을 거릅니다. 원천은 r/WritingPrompts, Project Gutenberg(GPT-4o로 query 생성), WildChat, LongWriter-6k이고 생성 모델은 Qwen2.5-32B-Instruct입니다. 학습은 OpenThoughts와 섞은 37,000건으로 Qwen3-8B-Base에서 DeepWriter-8B를 만들었습니다. 논문 안에 고유 query 수가 16,000으로도 적혀 있어 20,000은 궤적 수입니다 [7].
- 영향: 사람 글에서 계획을 역추출하는 발상은 LongPage의 scaffold 역추출과 같지만, LongPage는 REER를 인용하지 않고 계보로 Re3·DOC·Plan-and-Write를 듭니다(병행 연구) [10]. 같은 역추출 발상의 중국어 사례로 COIG-Writer가 있지만 역시 REER를 인용하지 않습니다(2026 최신 후보 참고) [25].

**10. Antislop (2510.15061)**
- 차별점: 일부 slop 패턴이 사람 글보다 1,000배 이상 자주 나온다는 측정에서 출발해, 탐지·추론 시 억제·학습 시 제거를 한 framework로 묶었습니다 [8].
- 파이프라인: 사람 글 기준선 대비 모델별 slop을 자동 프로파일링하고, backtracking sampler로 대체 토큰을 찾아 학습 데이터를 만든 뒤, 단일 토큰 logit만 조정하는 FTPO로 학습합니다.
- 검증/필터: FTPO는 slop을 약 90% 줄이면서 GSM8K·MMLU·creative writing 점수를 유지하고, DPO는 억제가 약하고 글 품질과 어휘 다양성을 떨어뜨렸다고 보고합니다 [8].
- 영향: 코드가 MIT 라이선스로 공개되었습니다 [8]. slop은 2026년 writing 데이터에서 품질과 별개로 관리하는 축이 되었습니다.

**11. RubricHub (2601.08430)**
- 차별점: 기존 rubric 평가의 확장성 한계와 거친 기준을 지적하고, 자동 coarse-to-fine 생성으로 변별력 높은 rubric 약 110k개를 만들었습니다 [9].
- 파이프라인: 원칙 기반 합성, 여러 모델 집계, 난이도 진화의 세 단계로 rubric을 만들고, rubric 기반 rejection sampling SFT(RuFT)와 RL(RuRL) 두 단계로 검증합니다.
- 검증/필터: Qwen3-14B가 HealthBench 69.3을 기록했다고 보고합니다. 약 110k 중 Writing이 15.9%입니다(Medical 27.1%, Science 27.1%, Instruction Following 20.9%, 나머지 Chat) [9].
- 영향: 코드는 GitHub에 공개되었습니다 [9]. 2026년 rubric RL 논문들이 공용 rubric 데이터로 씁니다. RISE-RL은 RubricHub의 prompt-rubric 86,355쌍(Writing, Science, Health, Chat)을 RL에 쓰고 grader는 gpt-oss-120b입니다 [13]. 프롬프트별 rubric 형식의 선행 연구는 RaR입니다 [6].

**12. Towards Human-Level Book-Writing Capability / LongPage (2605.17064)**
- 차별점: assistant 튜닝된 LLM이 장편 문학의 기만, 모호성, 지연된 해소를 재현하지 못한다는 문제에서 출발해, 공개 도서의 원문 prose를 정답으로 쓰는 prompt-to-book 학습을 제안합니다 [10].
- 파이프라인: Project Gutenberg 도서에서 scene·chapter·book 수준 계획(세계 규칙, story arc, 인물 원형, 장면 요약)을 역추출하고, 학습 시에는 합성 prompt에서 계획을 거쳐 원문을 복원하도록 방향을 뒤집습니다. 데이터셋 LongPage는 카드 기준 6,067권(논문 본문은 "approximately 6,000 books")이며 합성 계획은 CC-BY-4.0, 본문은 public domain입니다 [11].
- 검증/필터: 360개 prompt 첫 장 평가에서 Ministral 3 14B Base로 학습한 모델이 7개 narrative 진단 모두에서 GPT-5.5보다 높았다고 보고합니다(Claude Opus 4.8은 3개 지표에서 더 높음). 긴 생성에서는 chapter 계획 준수가 1장 73.1%에서 마지막 장 50.8%로 떨어집니다 [10]. 충분히 긴 생성은 복구되지 않는 반복 나선("unrecoverable repetition spiral")에 빠진다고 원문이 적습니다(§6, Appendix D.1).
- 영향: 사람 글을 보상 기준이 아닌 SFT 정답으로 쓰는 계열의 대표 사례이며, 재현 가능하고 법적으로 접근 가능한 책 단위 supervision을 공개했습니다 [10][11].

## 2026 최신 후보

- **DPWriter: Reinforcement Learning with Diverse Planning Branching for Creative Writing (2601.09609, 2026-01)** [26]: 계획 단계에서 분기를 만들고 그룹 단위 다양성 보상을 주어, RL 중 다양성 붕괴를 rollout 구조로 막습니다. 다양성 축에서 선호 학습(2503.17126)과 slop(Antislop) 다음으로 RL 단계 대응을 대표합니다.
- **COIG-Writer: A High-Quality Dataset for Chinese Creative Writing with Thought Processes (2510.14763, 2025-10)** [25]: 고품질 중국어 글에서 prompt와 창작 사고 과정을 역추출한 1,665개 triplet(51개 장르)입니다. process supervision은 일반 데이터와 섞어야 안정된다는 혼합 비율 관찰을 냅니다. 원문은 1:12(창작:일반)를 "critical threshold"로 해석하지만 실험한 비율이 1:1.2~1:12라 1:12는 실험 범위의 상한입니다(Table 1). 2025년 논문이지만 REER와 같은 역추출 축의 비영어 사례라 함께 적습니다.
- **POLARIS (2606.04095, v2 2026-08, EMNLP 2026)**: 상업 단편 선집 100권에서 만든 약 1.4K prompt-story 쌍으로, frontier LLM judge의 Story Quality rubric 보상과 사람 글을 GRPO 그룹에 넣는 human-reference injection을 씁니다 [14]. 4k words까지만 학습해도 3배 길이에서 품질을 유지한다고 보고해, 사람 글 근거와 rubric 보상 축을 함께 보여 줍니다.
- **Scaling Creative Writing Beyond Story-Centric Data (2608.13947, 2026-08)**: 사람이 쓴 story prompt로 주제 다양성을, GPT-5가 추출하고 사람이 검토·정제한 장르 속성 목록("manually curated genre attributes")으로 형식을 통제해 13개 장르 약 50K건 Multi-Genre Collection을 만듭니다 [18]. story에 쏠린 공개 데이터의 장르 편향을 다룹니다.
- **RISE-RL (2608.09123, v2 2026-11)**: Rubric-RL이 criterion 점수를 scalar 하나로 합쳐 진단 정보를 버리고 on-policy 탐색이 제한된다는 문제에서 출발해, 자주 놓친 rubric 항목으로 유도한 guided 궤적을 보조 목적으로 학습합니다. Qwen3-14B가 CreativeWriting-V3에서 6.0점 오르고 다양성도 향상됐다고 보고합니다 [13].
- **CreativePreferences / Verifiable, Articulable, and Tacit Components of Preference (2610.03025, 2026-10)**: 7개 도메인(수학, 코딩, 법률, 학계, 저널리즘, creative writing, 유머) 42개 과제, 280만 텍스트에 3억 1,700만 건의 사람 선호 판단(개별 기록 판단 1,600만 건, 나머지는 투표·engagement 합계)을 모아, rubric과 verifier로 표현되지 않는 암묵적 선호의 간극을 측정합니다 [15]. rubric 보상 표준에 대한 반론 근거입니다.
- **Rubric Curriculum RL (2611.06244, 2026-11, ICML 2026)**: RaR식 rubric 보상이 creative writing에서 hacking되어 승률이 55~65%에서 일찍 포화하는 문제에서 출발해, 같은 모델의 pairwise 선호와 rubric 항목 curriculum을 결합하고(새 데이터·사람 주석·더 강한 teacher 없이), creative writing에서 base 대비 사람 평가 승률 70.5%를 보고합니다 [16].

## 탈락 후보

- LitBench, WritingBench, WritingPreferenceBench(2510.14616): benchmark라 선정 대상이 아닙니다.
- LiteraryTaste (2511.09310): 60명 독자의 개인화 선호 데이터로 규모와 채택이 작습니다.
- DivPO (2501.18101): 범용 다양성 선호 학습이며 writing 특화 계보는 2503.17126이 더 직접적입니다.
- Creative Preference Optimization / MuCE (2505.14442): 창의성 지표를 손실에 넣은 방법이지만 이후 채택 사례를 확인하지 못했습니다.
- Writer-R1 (2603.15061), R2-Write (2604.03004): 각각 프롬프트별 rubric 귀납 생성과 writer-judge 반성 궤적을 제안하지만 RaR·RubricHub, REER가 같은 축의 전환점입니다 [12].
- Rewarding Creativity / RLCS (2601.07149), RLMR (2508.18642): storytelling GenRM과 혼합 보상이며 Writing-Zero 이후 같은 축의 변형입니다.
- Kimi K2 (2507.20534): 데이터 논문이 아니라 기술 보고서라 채택 현황에서 다룹니다.
- EarlySciRev, ParaRev, ActReview: 과학 문서 수정과 review 생성이라 범위 밖입니다.

## 2026년 12월 채택 현황

- Kimi K2는 주관적 과제(creative writing, open-ended QA)에 K2 자신을 critic으로 쓰는 self-critique rubric reward를 씁니다. rubric은 core rubric, reward hacking을 막는 prescriptive rubric, 데이터팀이 만든 human-annotated rubric 세 종류이며, critic은 공개·내부 선호 데이터로 초기화하고 RL 중 검증형 보상 rollout으로 계속 갱신합니다 [17].
- 2026년 rubric RL survey가 DeepSeek-V4와 GLM-5의 rubric 활용을 요약하지만 [19], 원문과 대조하면 다음과 같습니다.
- DeepSeek-V4는 hard-to-verify 과제 전반에 scalar RM을 버리고 rubric-guided RL 데이터와 GRM을 쓰며, actor 자신이 GRM 역할을 하도록 GRM에도 RL을 적용합니다. writing에 특정한 데이터 서술은 없고, writing은 중국어 functional·creative writing 평가(Gemini-3.1-Pro 대비 functional 승률 62.7%, creative writing 글 품질 승률 77.5%)에만 나옵니다. post-training은 도메인별 specialist(SFT→GRPO)를 on-policy distillation으로 합치는 구성입니다 [22].
- GLM-5는 role-play SFT 데이터를 instruction following, linguistic expressiveness, creativity, logical coherence, long-dialogue consistency 기준의 자동·사람 필터로 고릅니다. General Chat은 GLM-4.5 대비 "더 논리적이고 간결한" 응답 스타일로 최적화한다고 적습니다(§3.1). General RL은 writing·role-play·번역 등에 rule 보상, ORM, GRM을 섞은 hybrid reward를 쓰고, 모델 응답만으로 최적화하면 장황하고 상투적인 "model-like" 패턴으로 수렴하므로 전문가가 쓴 응답을 "stylistic and qualitative anchors"로 넣습니다 [21].
- LongWriter-Zero-32B(THU-KEG)가 continual pretraining과 RL로 만든 writing 모델로 공개되었고, RL 데이터 8,605건(데이터셋 카드 기준)도 공개되었습니다 [5][20].
- POLARIS는 Qwen3.5-9B에 rubric judge 보상과 사람 글 anchor를 적용했습니다 [14]. 다른 2026년 논문의 기저는 Qwen3 계열입니다(DPWriter Qwen3-4B-Base, RISE-RL Qwen3-4B/14B, Rubric Curriculum RL Qwen3-4B, Writer-R1 Qwen3-4B/8B, Multi-Genre Qwen3-8B) [12][13][16][18][26].
- 2026년 writing RL 논문이 자주 쓰는 평가는 WritingBench와 EQ-Bench Creative Writing v3이고, 둘을 모두 쓰는 예는 RISE-RL과 DPWriter입니다. Writer-R1은 WritingBench와 HelloBench를 쓰고, POLARIS는 WritingBench 영어 D4 부분집합과 버전 미표기 EQ-Bench Creative를 씁니다 [12][13][14][26].

## 미확인 항목

1. Antislop FTPO 학습 데이터 규모: 본문에 주 실험 쌍 수는 없습니다. App. M의 gemma-3-12b 2k 설정에 `finetune_max_train_examples: 12000`이 있고 App. D ablation은 "FTPO on 10k samples"입니다 [8].
2. DeepSeek-V4 rubric-guided RL 데이터 중 writing 비중: 보고서에 수치가 없습니다 [22].

## References

[1] LongWriter: Unleashing 10,000+ Word Generation from Long Context LLMs, https://arxiv.org/abs/2408.07055
[2] Modifying Large Language Model Post-Training for Diverse Creative Writing, https://arxiv.org/abs/2503.17126 (본문 https://arxiv.org/html/2503.17126v1)
[3] Writing-Zero: Bridge the Gap Between Non-verifiable Tasks and Verifiable Rewards, https://arxiv.org/abs/2506.00103 (본문 https://arxiv.org/html/2506.00103v2)
[4] Writing-RL: Advancing Long-form Writing via Adaptive Curriculum Reinforcement Learning, https://arxiv.org/abs/2506.05760 (본문 https://arxiv.org/html/2506.05760v2)
[5] LongWriter-Zero: Mastering Ultra-Long Text Generation via Reinforcement Learning, https://arxiv.org/abs/2506.18841 (본문 https://arxiv.org/html/2506.18841v3, model: https://huggingface.co/THU-KEG/LongWriter-Zero-32B)
[6] Rubrics as Rewards: Reinforcement Learning Beyond Verifiable Domains, https://arxiv.org/abs/2507.17746 (본문 https://arxiv.org/html/2507.17746v2)
[7] Reverse-Engineered Reasoning for Open-Ended Generation, https://arxiv.org/abs/2509.06160 (본문 https://arxiv.org/html/2509.06160v1)
[8] Antislop: A Comprehensive Framework for Identifying and Eliminating Repetitive Patterns in Language Models, https://arxiv.org/abs/2510.15061
[9] RubricHub: A Comprehensive and Highly Discriminative Rubric Dataset via Automated Coarse-to-Fine Generation, https://arxiv.org/abs/2601.08430 (본문 https://arxiv.org/html/2601.08430v2)
[10] Towards Human-Level Book-Writing Capability, https://arxiv.org/abs/2605.17064 (본문 https://arxiv.org/html/2605.17064v2)
[11] Pageshift-Entertainment/LongPage dataset card, https://huggingface.co/datasets/Pageshift-Entertainment/LongPage
[12] Writer-R1: Dynamic Rubric Mining for Reinforcement Learning of Open-Ended Writing, https://arxiv.org/abs/2603.15061
[13] RISE-RL: Rubric-Informed Selective Exploration for Open-Ended Reinforcement Learning, https://arxiv.org/abs/2608.09123 (본문 https://arxiv.org/html/2608.09123v2)
[14] POLARIS: Guiding Small Models to Write Long Stories, https://arxiv.org/abs/2606.04095
[15] Verifiable, Articulable, and Tacit Components of Preference, https://arxiv.org/abs/2610.03025
[16] Rubric Curriculum RL: Exploiting the Generation-Verification Gap in Non-Verifiable Domains, https://arxiv.org/abs/2611.06244
[17] Kimi K2: Open Agentic Intelligence, https://arxiv.org/abs/2507.20534
[18] Scaling Creative Writing Beyond Story-Centric Data with Attribute-Guided Genre Expansion, https://arxiv.org/abs/2608.13947
[19] A Survey on Rubric-Guided Reinforcement Learning for Language Models, https://arxiv.org/abs/2608.27505
[20] THU-KEG/LongWriter-Zero-RLData dataset card, https://huggingface.co/datasets/THU-KEG/LongWriter-Zero-RLData
[21] GLM-5: from Vibe Coding to Agentic Engineering (v2, 3.1 Supervised Fine-Tuning, General RL), https://arxiv.org/abs/2602.15763
[22] DeepSeek-V4: Towards Highly Efficient Million-Token Context Intelligence (5.1 Post-Training Pipeline, Generative Reward Model, 5.4.1 Chinese Writing), https://arxiv.org/abs/2606.19348
[23] Suri: Multi-constraint Instruction Following for Long-form Text Generation, https://arxiv.org/abs/2406.19371
[24] Learning to Reason for Long-Form Story Generation, https://arxiv.org/abs/2503.22828
[25] COIG-Writer: A High-Quality Dataset for Chinese Creative Writing with Thought Processes, https://arxiv.org/abs/2510.14763
[26] DPWriter: Reinforcement Learning with Diverse Planning Branching for Creative Writing, https://arxiv.org/abs/2601.09609

검증: 2026-12-21 2차 웹 조사(누락 탐색·원문 대조) 반영.
검증: 2026-12-22 서사 표(`decks/12-writing/narrative.md` 4절)가 지적한 28곳을 원문대로 고침.
