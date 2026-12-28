# Multilingual / 한국어 post-training 데이터 조사

## 결론

다국어 post-training 데이터는 2023년의 "영어 instruction을 기계 번역한 세트"(KoAlpaca, KULLM-v2 등)에서 출발해, 2024년 Cohere의 Aya 계열이 원어 화자가 직접 쓴 데이터(Aya Dataset)와 여러 teacher에서 언어별로 고르는 합성(Multilingual Arbitrage), 다국어 preference 학습(RLHF Can Speak Many Languages)으로 축을 옮겼습니다 [1][4][5][6]. 2025~2026년에는 질문이 "어떤 언어로 답하는가"에서 "어떤 언어로 사고하는가"로 바뀌어, 번역한 long CoT(Translated-s1k, ReasonXL), 원어 프롬프트에 영어를 앵커로 섞는 Language-Mixed CoT(Yi-Sang), 영어 질의에 한국어 사고 trace를 붙이고 한국어 IF는 언어 신호 토큰으로 한국어 사고를 유도하는 SFT(KORMo), 입력·사고·답 언어 일치를 보상하는 RL(M-Thinker), 소량의 번역 reasoning seed와 값싼 다국어 non-reasoning 데이터를 섞는 혼합 recipe(Tiny Aya L2-Thinker)가 나왔습니다 [7][9][10][11][28][30]. 2026년 12월 현재 표준 recipe는 "영어 reasoning 데이터가 뼈대이고, 목표 언어 데이터는 번역 또는 원어 grounded 합성으로 적게 섞으며, RL 단계에서 language-consistency reward로 응답 언어를 고정한다"로 요약됩니다 [10][12][15][30]. 한국어는 Yi-Sang이 공개 데이터로는 가장 큰 reasoning 세트이고 KORMo도 한국어 reasoning·IF SFT 데이터를 공개했습니다. 국내 기업 기술 보고서(HyperCLOVA X THINK, A.X K1, Solar Open, K-EXAONE, EXAONE 4.0, Mi:dm 2.0)는 한국어 post-training 데이터를 공개하지 않습니다. 구축은 자체 데이터에 공개 데이터(A.X K1 RL의 Llama-Nemotron과 번역본), 제휴사 · 오픈소스 데이터(Mi:dm 2.0), 정부 기관 공공 데이터(K-EXAONE)를 섞습니다 [9][16][17][18][28][32][34].

## 범위

- 넣는 것: 목표 언어(비영어) 또는 다국어 응답·사고를 학습시키는 SFT·Preference·RLVR 데이터, 그리고 "번역 대 원어 생성" 같은 데이터 구성 선택을 실험으로 판정한 연구. 한국어 공개 데이터와 국내 기술 보고서의 한국어 데이터 절.
- 빼는 것: 다국어 benchmark(M-IFEval, Multi-IF, Global-MMLU, KMMLU, KoBALT, m-ArenaHard 등)는 평가라서 선정하지 않고 동기 근거로만 씁니다. 사전학습 코퍼스(FineWeb-2 등)와 tokenizer 설계는 post-training 데이터가 아니므로 뺍니다. 기계 번역 품질 자체를 높이는 MT 데이터(Tower 계열 등)도 뺍니다.
- 인접 deck과의 경계: 언어를 가리지 않는 일반 chat SFT는 09번, 언어 축이 없는 preference·reward 데이터는 14번, 다국어 IF는 benchmark만 있으면 10번 평가 쪽 동기로만 씁니다. 한국 문화 맥락의 safety DPO처럼 safety와 언어가 겹치는 데이터는 여기서는 "2026 최신 후보"로만 언급하고 본격 정리는 15번에 맡깁니다.

## 차별점 축

1. **데이터 출처: 번역 대 원어 작성 대 원어 grounded 합성**: 목표 언어 샘플을 영어에서 번역하는지, 원어 화자가 쓰는지, 원어 자료에 근거해 LLM이 생성하는지를 정합니다. 논문들은 translationese와 문화 지식 누락을 얼마나 줄이면서 규모를 키우는지로 경쟁합니다.
2. **언어 커버리지와 언어당 양**: 몇 개 언어를, 언어당 몇 개 샘플로 덮는지를 정합니다. "적은 언어당 양 + 넓은 커버리지"가 held-out 언어로 일반화되는지를 놓고 경쟁합니다.
3. **teacher 선택**: 합성 데이터를 만들 때 단일 teacher를 쓰는지, 언어·프롬프트별로 teacher pool에서 고르는지를 정합니다. 저자원 언어에서 teacher 편향을 얼마나 피하는지로 경쟁합니다.
4. **사고(CoT) 언어**: reasoning trace를 영어로 둘지, 목표 언어로 둘지, 섞을지를 정합니다. 정확도 손실 없이 목표 언어 사고 비율을 얼마나 높이는지로 경쟁합니다.
5. **신호 종류(SFT → Preference → RLVR)**: 다국어 데이터를 SFT에만 쓰는지, preference 쌍과 검증 가능한 RL 과제로까지 확장하는지를 정합니다. 비영어 언어에서 preference·reward 신호를 어떻게 확보하는지로 경쟁합니다.
6. **문화·지역 grounding**: 데이터가 목표 언어권의 지식·법·규범을 담는지를 정합니다. 번역으로는 생기지 않는 지역 지식을 얼마나 확보하는지로 경쟁합니다.

## 핵심 논문 (11편, 시간순)

| # | 논문 | 연도 | arXiv ID | 갈래(SFT/Pref/RLVR/Env) | 깊게 판 축 | 앞 데이터의 한계 → 이 논문이 바꾼 것 | 규모 | vault 노트 |
|---:|---|---|---|---|---|---|---|---|
| 1 | Multilingual Instruction Tuning With Just a Pinch of Multilinguality [2] | 2024 | 2401.01854 | SFT | 언어 커버리지와 언어당 양 | 지시 데이터가 대부분 영어이고 언어마다 자연 데이터를 모으기 어려움(원문은 앞 데이터 한계를 밝히지 않음) → 영어 세트에 다국어 예시 40개만 섞어도 미학습 언어까지 다국어 IF가 크게 오른다고 보임 | 추가 다국어 예시 40개 실험 [2] | 없음 |
| 2 | Aya Dataset: An Open-Access Collection for Multilingual Instruction Tuning [1] | 2024 | 2402.06619 | SFT | 데이터 출처(원어 작성), 커버리지 | 다국어 instruction이 영어 번역 위주 → 유창한 화자(fluent speakers)가 쓰고 다듬은 65개 언어 데이터(재주석 7,757건은 NLLB 번역을 사후 편집)와, 템플릿·번역으로 114개 언어를 덮는 Aya Collection을 함께 공개 | Aya Dataset 204,114건(논문, 65개 언어; HF 카드는 205,568행), Aya Collection 5.13억 건(114개 언어) [1][19] | 없음 |
| 3 | RLHF Can Speak Many Languages: Unlocking Multilingual Preference Optimization for LLMs [4] | 2024 | 2407.02552 | Pref | 신호 종류(Preference), 커버리지 | 다국어 RLHF 선행 연구가 preference 학습 없는 다국어 모델에도 뒤짐 → 23개 언어 다국어 preference 데이터를 합성하고, 영어만에서 5개 언어로 늘리면 승률이 오르고 online(RLOO)이 DPO보다 높다는 것을 보임(RLOO는 23개 언어 54.0%가 5개 언어 54.4%보다 높지 않음) | 23개 언어, 50K 예산 비교 + 230K(DPO · RLOO 공통) [4] | 없음 |
| 4 | Multilingual Arbitrage: Optimizing Data Pools to Accelerate Multilingual Progress [5] | 2024 | 2408.14960 | SFT (합성) | teacher 선택 | 단일 teacher 합성은 model collapse와 편향 전파 → teacher pool에서 언어·프롬프트별로 가장 좋은 생성을 골라 distillation | 단일 teacher 3개 평균 대비 승률 56.5%, 최고 단일 teacher 대비 28.1% 상대 개선(reward 기반 routing) [5] | 없음 |
| 5 | Long Chain-of-Thought Reasoning Across Languages [7] | 2025 | 2508.14828 | SFT (long CoT) | 사고 언어, 데이터 출처 | 비영어 long CoT 데이터 부재 → 영어 reasoning trace를 자동 번역한 데이터가 대형 reasoning 모델에서 목표 언어로 증류한 trace보다 낫다고 보이고 번역 세트를 공개 | 9개 목표 언어 분석 [7] | 없음 |
| 6 | UPDESH: Synthesizing Grounded Instruction Tuning Data for 13 Indic Languages [8] | 2025 | 2509.21294 | SFT (합성) | 데이터 출처(원어 grounded 합성), 문화 grounding | 영어에서 출발하는 번역 방식은 생성형 과제와 문화 지식에 부적합 → reasoning은 번역, 생성형은 언어별 Wikipedia에 근거한 bottom-up 생성으로 나눈 2트랙 설계 | 약 950만 건, 13개 인도 언어 + 영어 [8] | 없음 |
| 7 | Pushing on Multilingual Reasoning Models with Language-Mixed Chain-of-Thought (Yi-Sang, KO-REAson) [9] | 2025 | 2510.04230 | SFT (long CoT) | 사고 언어, 데이터 출처(원어 프롬프트) | 번역 프롬프트와 단일 언어 CoT의 한계 → 원어 한국어 프롬프트를 대량 수집하고(최종 학습 260k 중 62k는 Gemini-2.5-Flash로 번역한 OpenThought 프롬프트), 영어를 앵커로 한국어와 섞어 사고하는 Language-Mixed CoT로 trace 생성 | 원어 한국어 프롬프트 579만, reasoning trace 370만, 고수율 subset 26만 [9] | 없음 |
| 8 | Think Natively: Unlocking Multilingual Reasoning with Consistency-Enhanced Reinforcement Learning (M-Thinker) [30] | 2025 | 2510.07300 | RLVR | 사고 언어, 신호 종류(RLVR) | 다국어 reasoning 모델이 비영어 입력에도 영어나 섞인 언어로 사고 → 언어가 어긋나면 보상을 -1로 막는 엄격한 LC gate와 자기 영어 추론 경로와 비교하는 cross-lingual thinking alignment(CTA) 보상으로 GRPO | Light-R1-SFTData 약 76K를 5개 언어로 번역, cold-start SFT 약 20K, RL 반복마다 언어당 3K × 2회 [30] | 없음 |
| 9 | KORMo: Korean Open Reasoning Model for Everyone [28] | 2025 | 2510.09426 | SFT (+Pref 데이터 구축) | 데이터 출처(번역 프롬프트), 사고 언어 | open-weight 모델 전반이 데이터·recipe를 공개하지 않고 완전 공개 모델은 영어에 편중, 공개 한국어 reasoning 데이터 부재 → 출처·토큰 수·생성 모델을 표로 공개하고, 영어 질의에 한국어 trace를 붙인 Ko-Reasoning과 번역 질의 + 언어 신호 토큰의 한국어 IF를 함께 공개 | Base SFT 6.49B 토큰(Ko-Reasoning 33.8억 토큰 포함), IF SFT 1.53B 토큰 [28] | 없음 |
| 10 | ReasonXL: A Large-Scale Corpus for Language-Specific Reasoning in LLMs [10] | 2026 | 2604.12378 | SFT + RLVR | 사고 언어, 언어당 양 | 비영어 reasoning 데이터가 작고 영어로 사고 → 언어별로 정렬된 병렬 reasoning trace 코퍼스로 SFT 후 RLVR까지 목표 언어로 사고하도록 적응 | 언어당 2,538,450건, 영어 11.17B · 비영어 10.54~10.77B 토큰, 5개 언어 합계 53.85B 토큰 [10] | 없음 |
| 11 | Building Multilingual Bridges: Data Mixing as the Pillar of Generalization for In-Language Reasoning [11] | 2026 | 2609.10445 | SFT (혼합 recipe) | 언어 커버리지와 언어당 양, 사고 언어 | 언어마다 reasoning 감독을 모아야 한다는 전제 → 영어 reasoning, 번역 다국어 reasoning(희소 seed), 다국어 non-reasoning을 섞는 것만으로 held-out 언어까지 목표 언어 사고가 일반화됨을 보임 | benchmark별 비영어 평균 L2 reasoning rate 최저 93%(학습한 reasoning 언어는 영어 포함 45개); 최종 MR 286,388건 [11] | `Training/Methods/SFT/Instruction-Tuning/Building-Multilingual-Bridges-Data-Mixing-as-the-Pillar-of-Generalization-for-In-Language-Reasoning.md` |

### 논문별 상세

**1. Just a Pinch of Multilinguality [2]**
- 차별점: abstract는 영어 tuning set에 다국어 예시 40개만 넣어도 tuning에서 보지 못한 언어까지 다국어 IF가 크게 오르고, 2~4개 언어로만 다양화해도 cross-lingual 일반화가 크게 좋아진다고 씁니다.
- 파이프라인: 단일 언어 tuning과 다국어 혼합 tuning을 같은 예산에서 비교하고, 다국어 예시 수와 언어 수를 바꿔 가며 측정합니다.
- 검증: 본문(§3.2)은 12개 언어 균등 혼합이 언어당 12배 적은 예시로 12개 언어 중 8개에서 단일 언어 tuning과 같거나 낫다고 보고합니다(abstract는 "약 10배"로 표현).
- 영향: UPDESH가 "reasoning은 언어에 무관해 번역으로 옮겨도 된다"는 근거로 인용합니다. 11번 논문(Bridges)은 Pinch를 인용하지 않고 Muennighoff et al. (2023)을 조상으로 듭니다. 분석 성격의 논문이지만 "소량 다국어" 결과를 처음 보인 전환점이라 남깁니다.

**2. Aya Dataset / Aya Collection [1]**
- 차별점: 기존 instruction 데이터가 거의 영어라는 점을 공백으로 잡고, 119개국 2,997명의 유창한 화자(fluent speakers)가 쓴 human-curated 데이터를 공개했습니다. 재주석 7,757건은 NLLB 번역을 사후 편집한 것입니다 [1].
- 파이프라인: 원어 화자가 annotation 플랫폼에서 프롬프트·응답을 작성·편집해 Aya Dataset을 만들고, 기존 데이터셋을 템플릿화하고 번역해 Aya Collection을 만듭니다. 평가 suite도 함께 냅니다.
- 검증: 재주석은 원본과 편집본의 문자 단위 Levenshtein 거리 합이 5 이상일 때만 넣고, 기여 50건 이상인 언어만 넣으며, 동료 평가(1~5점, 엄지 위·아래)와 Aya Score로 가중합니다(§2.3, App B).
- 영향: Hugging Face에서 Apache 2.0으로 배포되며 카드 기준 205,568행, 지난달 다운로드 34,287회를 기록합니다 [19]. 번역 대 원어를 비교한 Chen et al.(2406.12822)이 "원어 데이터"의 기준으로 Aya train split을 쓰는 등, 이후 번역 대 원어 비교 연구의 기준 데이터가 됐습니다 [3].

**3. RLHF Can Speak Many Languages [4]**
- 차별점: 다국어 preference 최적화의 선행 결과가 preference 학습 없는 다국어 모델에도 뒤졌다는 점을 공백으로 잡습니다.
- 파이프라인: 23개 언어 preference 데이터를 합성해 Aya 23 8B를 DPO와 RLOO로 학습합니다. 같은 50K 예산에서 영어만 · 5개 · 23개 언어를 비교하고, 23개 언어 230K(DPO · RLOO 공통)도 학습합니다 [4].
- 검증: 영어 preference만으로도 미학습 언어 승패 차가 RLOO +7.3이고, 같은 50K에서 RLOO 승률은 영어만 46.4%, 5개 언어 54.4%, 23개 언어 54.0%입니다(23개로 더 늘려도 RLOO는 오르지 않음). 230K로 늘리면 RLOO는 53.4%로 내리고 DPO는 50.2%로 오릅니다(Table 3) [4].
- 영향: Aya Expanse가 이 다국어 preference 학습을 recipe 구성 요소로 명시합니다 [6].

**4. Multilingual Arbitrage [5]**
- 차별점: 단일 teacher 합성이 model collapse와 편향을 퍼뜨린다고 보고, distillation을 "teacher ensemble에서 분포의 원하는 부분을 샘플링하는 최적화"로 재정의합니다.
- 파이프라인: 언어·프롬프트별로 teacher pool의 생성 중 가장 좋은 것을 routing 또는 reward 기반 선택으로 고릅니다. 세부 routing 방식은 abstract 수준으로만 확인했습니다.
- 검증: reward 기반 routing이 단일 teacher 3개 평균 대비 승률 56.5%, 최고 단일 teacher(Gemma 2) 대비 28.1% 상대 개선을 보고합니다(§4.1). 실험 7개 언어에 저자원 언어는 없고, 이득은 중자원(터키어·우크라이나어) 56.1%, 고자원 35.7%입니다 [5].
- 영향: Aya Expanse가 "data arbitrage"라는 이름으로 이 기법을 채택합니다 [6]. ACL 2025 long paper(2025.acl-long.939)판 제목은 "Multilingual Arbitration: Optimizing Data Pools to Accelerate Multilingual Progress"입니다 [5].

**5. Long CoT Across Languages [7]**
- 차별점: long CoT를 확장·사전학습·post-training·추론 네 단계에서 비영어 9개 언어로 비교하고, 영어 사고(En-CoT)와 목표 언어 사고(Target-CoT)를 나눠 봅니다.
- 파이프라인: s1k를 Gemini-2.0-Flash로 목표 언어에 번역한 "Translated-s1k"와, 대형 reasoning 모델에서 목표 언어로 증류한 "Distilled-s1k"를 비교합니다 [7]. 검색 결과에 나온 M-s1k, M-BS17k라는 이름은 본문에 없고 BS17k 번역도 본문에서 찾지 못했습니다(GitHub 저장소에서만 쓰는 이름일 수 있으며 미확인).
- 검증: 같은 Qwen3-8B-Base · 언어당 1,000건에서 번역 trace가 목표 언어 증류 trace보다 낫다고 보고합니다(비영어 평균 MATH-500 78.3 대 72.8, Marathi 예외). 증류 trace는 정답 보장 여부도 다릅니다.
- 영향: ICLR 2026 채택으로 표기돼 있습니다 [37]. 11번 Bridges가 "언어마다 따로 학습해 혼합을 보지 않았다"는 한계로 인용합니다. 10번 ReasonXL은 이 논문을 인용하지 않습니다.

**6. UPDESH [8]**
- 차별점: 영어에서 출발하는 번역 방식 대신 언어별 Wikipedia에 근거해 235B 이상 오픈 모델로 bottom-up 생성한다고 내세웁니다.
- 파이프라인: reasoning 부분은 영어 데이터를 선택적으로 번역하고, 생성형 부분은 언어별 Wikipedia와 인도 문화 artifact를 근거로 원어 생성합니다.
- 검증: 자동 지표와 2K 문항에 대한 평점 1만 개로 데이터 품질을 확인합니다. NLG에서는 개선을 보고하지만 Llama-3.1-8B의 NLU 평균은 Updesh 42.89로 Bactrian-X 45.37보다 낮습니다(Table 11).
- 영향: 번역과 원어 grounded 합성을 과제 유형별로 나누는 설계를 대규모(약 950만 건)로 실증한 사례입니다. UPDESH는 Chen et al.(2406.12822)을 인용하지 않습니다(참고문헌의 Chen et al. 2024는 mAlpaca 논문). ACL 2026 long paper(2026.acl-long.1763)로 실렸습니다 [8].

**7. Yi-Sang / KO-REAson [9]**
- 차별점: 영어를 앵커로 쓰고 한국어와 번갈아 사고하는 Language-Mixed CoT로 번역 artifact를 줄인다고 씁니다.
- 파이프라인: 웹 Q&A·시험·STEM·코드에서 원어 한국어 프롬프트 579만 개를 모으고, Qwen3-32B로 long reasoning trace 370만 개를 생성한 뒤, 고수율 subset 26만 개를 학습에 씁니다. 26만 중 62k(약 24%)는 Gemini-2.5-Flash로 번역한 OpenThought 프롬프트이고, 원문이 밝힌 구성의 합은 251k입니다.
- 검증: 6개 모델 계열 4B~35B 9개 모델을 학습해, 최고 모델 KO-REAson-35B가 9개 benchmark 평균 1위이고 평균 18.6점 오른다고 보고합니다(Table 5로 계산하면 35B를 포함한 9개 모델 평균). ablation에서 Language-Mixed CoT는 대부분("in most cases") 단일 언어 CoT를 이기지만, Kanana-1.5-8B의 MCLM은 영어만 60.5가 혼합 57.4보다 높습니다.
- 영향: Hugging Face `KOREAson` 조직에 YiSang-3.7M, YiSang-HighQuality, YiSang-STEM_Code-Unfiltered 등 데이터가 공개되어 있습니다. 조직 페이지 viewer는 YiSang-3.7M을 6.31M행, YiSang-HighQuality를 284k행으로 표시해 논문의 370만 trace, 26만 subset과 수치가 다릅니다 [20]. 2026년 12월 기준 공개 한국어 reasoning SFT 데이터 중 출처가 논문으로 확인되는 가장 큰 세트입니다. ICLR 2026 포스터로 등재돼 있습니다 [21].

**8. M-Thinker, Think Natively [30]**
- 차별점: soft 언어 보상(Park 2025)과 Hwang et al. (2025)의 language-consistency reward를 선행으로 두고, 언어가 어긋나면 보상을 -1로 막는 엄격한 LC 보상(gate)과 CTA 보상을 자기 기여로 밝힙니다.
- 파이프라인: Light-R1-SFTData 약 76K를 DeepSeek-V3로 5개 언어에 번역해 cold-start SFT 약 20K를 하고, LC gate(Eq.8, 더하는 항이 아니라 불일치 시 -1)와 자기 영어 추론 경로와 비교하는 CTA 보상으로 반복마다 언어당 3K씩 2회 GRPO를 돌립니다 [30].
- 검증: 학습 언어의 언어 일치는 98~99% 이상입니다(7B Iter-2 98.29). 7B Iter-2 정확도는 63.66으로 원 모델 58.58보다 높고 4B는 71.56으로 원 모델 77.48보다 낮습니다 [30].
- 영향: language-consistency 보상은 LuckyStar 111B와 HyperCLOVA X 32B Think의 RL 보상 구성에도 나타납니다 [15][36]. ACL 2026 long paper로 실렸다는 검색 결과가 있으나 ACL판은 확인하지 못했습니다.

**9. KORMo [28]**
- 차별점: 동기는 open-weight 모델 전반의 데이터 비공개와 완전 공개 모델의 영어 편중입니다(§1). SFT 데이터 구성을 출처·토큰 수·생성 모델까지 표로 공개하고 데이터 자체도 공개했습니다(본문 §6, Table 19) [28].
- 파이프라인: Base SFT는 6.49B 토큰으로 SmolTalk2, Nemotron-Post-Training v1, Qwen3-235B-A22B가 생성한 한국어 reasoning 데이터 Ko-Reasoning(약 33.8억 토큰) 등으로 구성하고, IF SFT는 1.53B 토큰입니다. Ko-Reasoning은 영어 질의(Nemotron-Post)에 한국어 trace와 답을 붙인 데이터입니다(§4.1). 한국어 IF는 영어 질의를 주로 Qwen3-Next-80B-A3B로 번역하고 같은 모델로 응답을 만들며, 한국어로만 사고하도록 언어 신호 토큰을 넣습니다 [28].
- 검증: 필터 세 단계(uuid 중복 제거, Qwen3-30B-A3B 정오 1:1, 16,384토큰 초과 제거, §6.1)와 SFT 모델 평가(Table 22, GPT-4o 채점 평균 8.61)가 있습니다. 데이터 자체의 사람 검증이나 번역 검증은 없습니다.
- 영향: Hugging Face 컬렉션 `kormo-lm/kormo-sft-datasets`에 `KORMo-Team/IF-bilingual-sft`와 `KORMo-Team/NemoPost-ko-synth-sft`가 카드로 올라 있습니다. 컬렉션 설명은 `reasoning_ko_filter_0710`(한국어 3.37B 토큰)을 적지만 이 데이터의 카드는 목록에 없습니다 [29]. Yi-Sang(원어 프롬프트 + 혼합 CoT)과 대비되는 "영어 · 번역 질의 + 한국어 사고" 노선의 대표입니다.

**10. ReasonXL [10]**
- 차별점: 영어 중심 모델이 비영어 문제에서도 영어로 사고한다는 점을 공백으로 잡고, 언어별 정렬된 병렬 reasoning 코퍼스를 대규모로 만듭니다.
- 파이프라인: 영어·독일어·프랑스어·이탈리아어·스페인어에서 프롬프트·reasoning trace·최종 출력을 갖춘 병렬 샘플을 만들고, SFT 후 RLVR로 목표 언어 사고에 적응시킵니다. 원천은 Nemotron-Cascade-SFT Stage 1·2, Dolci-Think-SFT-7B, Llama-Nemotron-PTD, Nemotron-Science-v1, Nemotron-IF-Chat-v1이고, 본문이 "We translate with Qwen3-32B"라고 씁니다. Table 1 기준 언어당 2,538,450건이고 토큰은 영어 11.17B, 비영어 10.54~10.77B, 5개 언어 합계 53.85B입니다 [10].
- 검증: 4개 비영어 언어 중 2개에서 영어 사고 성능에 도달하거나 넘고, 나머지 2개에서 대부분을 회복한다고 보고합니다.
- 영향: `toroe/ReasonXL-SFT`로 공개됐습니다 [10]. 목표 언어 사고를 SFT에서 RLVR까지 일관되게 끌고 간 사례입니다. 언어 수가 유럽 5개 언어로 좁습니다.

**11. Building Multilingual Bridges (Tiny Aya L2-Thinker) [11]**
- 차별점: 목표 언어로 사고하게 만드는 문제를 SFT 데이터의 혼합 비율과 결합 순서 문제로 재정의합니다.
- 파이프라인: 영어 reasoning(ER), 번역 다국어 reasoning(MR), 빈 thinking block을 붙인 다국어 non-reasoning(NR)을 배치 단위로 섞고, 통제 실험(§5.1~5.2)은 MR을 10개 언어 · 언어당 5K 상한으로 둡니다. 최종 모델의 MR은 44개 언어 286,388건이고, 고자원 언어(ar, fr, de, ja, ko)와 노르웨이어·러시아어·베트남어 등은 5K를 넘습니다(App. B.2, Table 3) [11].
- 검증: 6개 benchmark에서 benchmark별 비영어 평균 L2 reasoning rate가 최저 93%입니다(Table 1). 학습한 reasoning 언어는 영어 포함 45개입니다. held-out 언어 일반화는 넓은 언어 커버리지, 값싼 다국어 non-reasoning 데이터, 강한 영어 reasoning 기반에 달려 있다고 결론짓습니다.
- 영향: "모든 목표 언어에 reasoning 감독이 필요하지 않다"는 결론이 2026년 다국어 reasoning recipe의 기본값을 바꿉니다. Bridges는 1번 Pinch를 인용하지 않고 Muennighoff et al. (2023)을 조상으로 듭니다. MR 데이터는 `CohereLabs/tiny-aya-l2-thinker-multilingual-reasoning`으로 공개됐고, 원문에 NR 데이터 공개 표기는 없습니다 [11].

## 2026 최신 후보

1. **DataSmith: Synthesizing Multilingual Instruction-Tuning Data with the Help of External Tools** (2612.04691, 2026-12) [31]: 교사가 웹·언어 지식베이스·전문 시스템을 도구로 조사한 뒤 SFT 데이터를 만들고, 11개 언어에서 일반 합성 파이프라인보다 저·중자원 언어에서 +4.0pp를 보고합니다. 차별점 축 1(원어 grounded 합성)의 2026년 12월 최신 사례이며 UPDESH의 Wikipedia grounding을 도구 사용으로 넓혔습니다.
2. **From Unverifiable Domain Text to Cross-Lingual RLVR via Code-Switched Task Synthesis** (2610.25399, 2026-10, EMNLP 2026 채택 표기) [12][37]: 영어 도메인 문단을 자동 검증 가능한 FIM 객관식 과제로 바꾼 뒤 목표 언어·code-switched 변형으로 재구성합니다. 한국어 의료와 4개 언어 사이버보안에서 단일 언어·이중 언어 혼합보다 낫다고 보고합니다. 비영어 RLVR 과제가 부족하다는 문제를 정면으로 다루는 드문 RLVR 데이터 논문이며 저자 소속은 NAVER Cloud와 KAIST AI이고 "Work done during NAVER Cloud residency program" 표기가 있습니다(텍스트 추출본에서 저자와 이메일 짝이 어긋나 개인별 소속은 일부 불확실).
3. **GRPO Beyond English** (2608.13698, 2026-08, EACL 2027 Findings 채택 표기) [13]: 영어 사고 보상이 원어 사고 보상보다 높되 고자원 언어에서는 격차가 작고("English reasoning rewards outperform native ones, but often only slightly for higher-resource languages", seen 언어 1.3~4.1pp), 한 언어 학습이 다른 언어의 out-of-domain 과제를 크게 떨어뜨리는 경우가 있다고 보고합니다. 다국어 RLVR 데이터 설계 시 평가 범위를 넓혀야 한다는 근거입니다.
4. **Think in English, Answer in Korean** (2606.31648, 2026-06) [15]: Cohere와 LG CNS가 Command A를 한국어·영어 enterprise agent(LuckyStar 111B)로 적응시키면서 다국어 SFT, 다단계 tool use RLVR, 한국어 응답을 한국어로 유지하는 language-consistency reward를 함께 씁니다. 데이터는 본문에 있습니다. 한국어 프롬프트 20,000건(영어 사고 + 한국어 답, rejection sampling), NL2SQL 검증 쌍 100,000건, RLVR 프롬프트 NL2SQL 50,000건 이상과 수학 4,000건이며 비공개입니다. 원문은 이를 language-consistency penalty로 적습니다.
5. **Korean Culture into LLM Alignment: Toward Cultural Coherence** (2606.06797, 2026-06, ICML 2026 Culture X AI 워크숍) [22]: 한국 법·사회 규범에 근거한 safe-response policy로 세 frontier 모델의 응답을 생성해 DPO triplet을 만들고, 6개 오픈 모델의 한국 문화 safe rate를 올립니다. 공개 여부와 규모는 미확인이며 safety 성격이 강해 15번과 겹칩니다.
6. **Rethinking the Multilingual Reasoning Gap with Layer Swap** (2605.26735, 2026-05, EMNLP 2026 Findings 채택 표기) [14]: 6개 언어 long reasoning 데이터를 만들어 Qwen3-8B-Base specialist를 학습하고, 목표 언어 사고와 영어 사고의 격차가 언어별 평균 1.9~3.5%(프랑스어 2.7, 독일어 3.1, 스페인어 1.9, 중국어 3.1, 스와힐리어 3.5)로 기존 보고보다 작다고 주장합니다. AIME만 보면 고자원 5~7%, 스와힐리어 12%가 남습니다. 데이터는 공개했다고 씁니다.

## 탈락 후보

- Is It Good Data for Multilingual Instruction Tuning or Just Bad Multilingual Evaluation (2406.12822) [3]: 원어 데이터와 번역 데이터의 차이는 원어·생성형 benchmark에서, 특히 모델 성능이 높을 때("especially when model performance is high") 드러나고, round-trip 번역은 CMMLU에서는 낫지만 TyDi QA의 Cohere 번역 조건에서는 성립하지 않으며, 언어 고유 지식 누락이 "더 해로울 수 있다(could be more detrimental)"고 완곡하게 결론짓는 분석 논문입니다. 데이터를 만들지 않아 전환점이 아니며(UPDESH도 이 논문을 인용하지 않음) 현재 쓰이는 데이터도 아니어서 핵심 목록에서 뺐습니다. 번역 대 원어 축은 Yi-Sang과 KORMo의 대비로 보여 줍니다.
- KoAlpaca (GitHub, 논문 없음): Alpaca instruction을 번역하고 ChatGPT로 응답을 생성한 한국어 SFT의 출발점이지만, 단일 번역·단일 teacher 방식이 2026년 기준으로 outdated입니다. 구성은 2차 출처로만 확인했습니다 [23].
- KULLM-v2 (Hugging Face 데이터셋, 논문 없음): GPT4ALL·Dolly·Vicuna를 DeepL로 번역한 데이터로, 번역 기반 한국어 SFT의 대표지만 같은 이유로 뺍니다 [24].
- Aya Model (2402.07827) [25]: 101개 언어 instruction 모델 보고서로 데이터 혼합·pruning을 다루지만 데이터 자체의 기여는 Aya Dataset 논문에 있어 중복입니다.
- Aya Expanse (2412.04261) [6]: data arbitrage, 다국어 preference, model merging을 묶은 모델 보고서라 데이터 원천은 3·4번에 있습니다. 채택 현황에서 다룹니다.
- Tiny Aya (2603.11510) [26]: region-aware post-training 모델 보고서이며 post-training 데이터 구성은 본문 §2.3에 있습니다(번역은 command-a-translate와 DeepSeek-V3 중 언어별 선택, teacher 세 모델의 답을 Command A가 합치는 FusioN 합성, 98개 언어 병렬 문서 312k, Multilingual Arbitrage 인용). 원본 데이터셋 이름과 총 샘플 수는 없습니다. 데이터 측면은 11번 논문이 대표합니다.
- GLAN-QnA-KR (2607.20443) [27]: 30만여 건 한국어 synthetic instruction QA이지만 단일 모델(Phi-3.5-MoE)로 만든 1인 저자 데이터이며 채택 근거를 찾지 못했습니다. abstract는 데이터 생성·공개 시점을 2024-12로 적고, arXiv v1 게재일(2026-05-12)이 ID 연월(2026-07)보다 앞서므로 인용 전에 abs 페이지를 다시 확인해야 합니다 [37].
- KIT-19: A Comprehensive Korean Instruction Toolkit on 19 Tasks for Fine-Tuning Korean Large Language Models (2403.16444) [37]: 한국어 task 19종 instruction toolkit입니다. 과제 템플릿형이라 2026년 기준 대표성이 낮습니다.
- 다국어 IF·chat benchmark(M-IFEval, Multi-IF, m-ArenaHard, KoBALT 등): 평가라서 선정 대상이 아닙니다.
- mR3 (2510.01146): 다국어 reward reasoning 모델이라 14번(Preference/Reward) 범위입니다.
- Multilingual Verifier Bias in RLVR (2608.20362): 다국어 정답 검증기의 false negative 문제를 다루는 benchmark·진단 논문이라 데이터 선정 대상이 아닙니다. RLVR 데이터 설계 시 주의점으로만 참고합니다. arXiv v1 게재일(2026-06-17)이 ID 연월(2026-08)보다 앞서므로 인용 전에 abs 페이지를 다시 확인해야 합니다 [37].

## 2026년 12월 채택 현황

- **Aya Expanse (Cohere)**: data arbitrage(4번), 다국어 preference 학습(3번), model merging을 recipe 구성 요소로 명시합니다 [6].
- **Tiny Aya / Tiny Aya L2-Thinker (Cohere)**: region-aware post-training으로 전역 instruction 모델과 지역 특화 모델을 냅니다 [26]. L2-Thinker는 영어 reasoning + 번역 다국어 reasoning + 다국어 non-reasoning 혼합을 씁니다 [11].
- **LuckyStar 111B (Cohere·LG CNS)**: 다국어 SFT, tool use RLVR, 한국어 language-consistency reward를 씁니다 [15].
- **KO-REAson (4B~35B)**: Yi-Sang 데이터로 학습했고 데이터와 모델을 공개했습니다 [9][20].
- **KORMo**: SFT 데이터 구성을 출처·토큰 수·생성 모델까지 공개하고, 한국어·영어 IF SFT와 한국어 합성 SFT 데이터를 Hugging Face에 올렸습니다 [28][29].
- **HyperCLOVA X THINK (NAVER Cloud)**: post-training은 SFT, RLVR, 길이 제어, RLHF 단계로 구성되고, "targeted synthetic Korean data"는 사전학습 혼합에 연결돼 있습니다 [16]. SFT는 입력·출력 언어 일치 필터를 쓰고(§3.1), RLVR에 이미 Language Reward(프롬프트와 같은 언어로 생성한 문자 비율)가 있습니다(§3.2). vault 노트에 따르면 교육·법률·역사·문화 감성처럼 한국어 자료가 부족한 영역을 합성으로 보강합니다. 후속 HyperCLOVA X 32B Think(2601.03286)도 vault 노트(`Models/NAVER/HyperCLOVA-X-32B-Think.md`) 기준으로 RLVR 보상에 language consistency 보조 보상을 씁니다 [36].
- **A.X K1 (SKT)**: §4.2에서 Instruct SFT의 한국어 부분은 "constructed entirely in-house, employing data curation and augmentation"이고, Reasoning SFT는 자체 큐레이션, cross-lingual 번역을 거친 합성 reasoning 궤적, 수학 경시·자격시험 같은 수작업 주석 자료를 섞는 hybrid 전략입니다. Table 3 기준 Instruct SFT 291만 개 중 한국어 약 83만 개, Reasoning SFT 460만 개 중 한국어 약 190만 개입니다(한국어 행 합산). RL 단계는 Llama-Nemotron 데이터와 그 번역본, 내부 데이터를 씁니다. 데이터는 공개되지 않았습니다 [17].
- **Solar Open (Upstage)**: 사전학습 20조 토큰 중 4.5조 토큰을 합성 데이터로 생성합니다(post-training 데이터가 아님). RL은 Phase A(추론, 약 20만 프롬프트)와 Phase B(DPO 선호 정렬)로 나뉘고, Phase B 구성에 Korean Cultural Sensitivity가 있습니다. Phase A의 STEM 추론 중 한국어 문제는 데이터 부족으로 전부 합성이며 해당 범주의 약 50%입니다 [18].
- **K-EXAONE (LG AI Research, 2601.01739)**: SFT · RL · preference를 포함한 post-training 데이터 생성 파이프라인 대부분이 EXAONE 4.0을 따르고, 한국어 능력 강화에 과학기술정보통신부가 제공한 공공·기관 데이터(NIA, K-DATA)를 씁니다. 후속 K-EXAONE 2.0(2608.04505)은 abstract에서 지원 언어를 6개에서 10개로 늘리고 한국 사회문화 맥락에 근거한 safety를 post-training 목표로 듭니다 [32][37].
- **EXAONE 4.0 (LG AI Research, 2507.11407)**: 한국어 long-context SFT 데이터를 법률·행정·기술 문서를 정제·재구성해 만들고, 한국어 일반 SFT는 지역 교육과 산업 전문가 주제를 겨냥해 큐레이션합니다 [33].
- **Mi:dm 2.0 (KT, 2601.09066)**: IF 데이터 전체를 IFEval 분류 체계에서 출발한 37개 지시 유형으로 구성하고(응답 언어 한국어/영어가 유형 중 하나), 요청은 LLM이나 크라우드워커가, 응답은 LLM이 만든 뒤 제약 체크리스트로 거릅니다. 비상업 라이선스 데이터는 제외했다고 씁니다 [34].
- **Nemotron 3 Ultra (NVIDIA, 2606.15007)**: 다국어 post-training 데이터는 문장 단위 병렬 코퍼스와 영어 수학·코드·과학 SFT의 합성 번역이며, 번역은 JSON 객체 전체를 DeepSeek-V3-0324로 옮기는 end-to-end 파이프라인을 씁니다. Ultra에서 한국어·힌디어·일본어·브라질 포르투갈어를 이 방식으로 새로 합성했습니다. 해외 공개 모델 중 한국어 SFT 생성 방법을 밝힌 사례입니다 [35].
- 국내 보고서 공통: 한국어 post-training 데이터의 규모·구성은 공개 범위가 좁고 데이터셋으로 배포되지 않습니다(KORMo 제외). 공개 한국어 reasoning 데이터는 Yi-Sang이 가장 크고, KORMo가 그다음 출처입니다(이 판단은 이번 검색 범위 안에서 내린 것입니다).

## 미확인 항목

1. 1번 논문(Pinch of Multilinguality)과 11번 논문(Building Multilingual Bridges) 사이의 직접 인용 관계: 인용 없음으로 닫힘(Bridges 본문·참고문헌에 Shaham 없음).
2. Aya Dataset의 검증·필터 세부 기준: 원문 §2.3 · App B에 있음으로 닫힘.
3. Multilingual Arbitrage의 routing·선택 세부 방식(abs 수준만 확인).
4. Long CoT Across Languages의 M-s1k, M-BS17k라는 이름: 본문은 Translated-s1k, Distilled-s1k만 쓰며 BS17k 번역은 본문에서 찾지 못했습니다 [7].
5. Code-Switched Task Synthesis 저자들의 소속: NAVER Cloud · KAIST AI로 닫힘.
6. Korean Culture into LLM Alignment의 데이터 이름·규모·공개 여부.
7. Tiny Aya의 post-training 데이터 구성: 본문 §2.3에 있음으로 닫힘.
8. KoAlpaca 데이터의 정확한 버전별 구성(2차 출처만 있음).
9. K-EXAONE과 K-EXAONE 2.0, Mi:dm 2.0의 post-training 데이터 규모: 본문에 총량이 없습니다.
10. Yi-Sang 공개 데이터의 행 단위 정의: viewer 행 수(6.31M, 284k)와 논문 수치(370만, 26만)가 다릅니다 [20].
11. KORMo `reasoning_ko_filter_0710`의 공개 상태: 컬렉션 설명에만 있고 카드가 목록에 없습니다 [29].
12. M-Thinker의 학습 데이터 규모: 원문 §4.1로 닫힘. ACL 2026판 게재 여부는 Code-Switched Task Synthesis 참고문헌이 ACL 2026 Long으로 적음 [30].
13. Tiny Aya L2-Thinker의 NR 데이터 공개 여부: 원문에 공개 표기 없음 [11].

## References

[1] Aya Dataset: An Open-Access Collection for Multilingual Instruction Tuning, https://arxiv.org/abs/2402.06619
[2] Multilingual Instruction Tuning With Just a Pinch of Multilinguality, https://arxiv.org/abs/2401.01854
[3] Is It Good Data for Multilingual Instruction Tuning or Just Bad Multilingual Evaluation for Large Language Models?, https://arxiv.org/abs/2406.12822
[4] RLHF Can Speak Many Languages: Unlocking Multilingual Preference Optimization for LLMs, https://arxiv.org/abs/2407.02552 (본문 서론, Table 3은 https://arxiv.org/html/2407.02552v1)
[5] Multilingual Arbitrage: Optimizing Data Pools to Accelerate Multilingual Progress, https://arxiv.org/abs/2408.14960 (ACL 2025판 "Multilingual Arbitration"은 https://aclanthology.org/2025.acl-long.939)
[6] Aya Expanse: Combining Research Breakthroughs for a New Multilingual Frontier, https://arxiv.org/abs/2412.04261
[7] Long Chain-of-Thought Reasoning Across Languages, https://arxiv.org/abs/2508.14828 (본문 https://arxiv.org/html/2508.14828v3)
[8] UPDESH: Synthesizing Grounded Instruction Tuning Data for 13 Indic Languages, https://arxiv.org/abs/2509.21294 (ACL 2026판 https://aclanthology.org/2026.acl-long.1763/)
[9] Pushing on Multilingual Reasoning Models with Language-Mixed Chain-of-Thought, https://arxiv.org/abs/2510.04230
[10] ReasonXL: A Large-Scale Corpus for Language-Specific Reasoning in LLMs, https://arxiv.org/abs/2604.12378 (본문 https://arxiv.org/html/2604.12378v2)
[11] Building Multilingual Bridges: Data Mixing as the Pillar of Generalization for In-Language Reasoning, https://arxiv.org/abs/2609.10445 (본문 https://arxiv.org/html/2609.10445v1)
[12] From Unverifiable Domain Text to Cross-Lingual RLVR via Code-Switched Task Synthesis, https://arxiv.org/abs/2610.25399
[13] GRPO Beyond English: A Large-Scale Study of GRPO in Non-English and Multilingual Settings, https://arxiv.org/abs/2608.13698
[14] Rethinking the Multilingual Reasoning Gap with Layer Swap, https://arxiv.org/abs/2605.26735
[15] Think in English, Answer in Korean: Efficient Adaptation of Multilingual Tool-Using Agents, https://arxiv.org/abs/2606.31648
[16] HyperCLOVA X THINK Technical Report, https://arxiv.org/abs/2506.22403
[17] A.X K1 Technical Report, https://arxiv.org/pdf/2601.09200 (v5 본문 §4.1, §4.2, Table 3은 https://arxiv.org/html/2601.09200)
[18] Solar Open Technical Report, https://arxiv.org/abs/2601.07022 (본문 SFT·RL 절은 https://arxiv.org/html/2601.07022v1)
[19] CohereLabs/aya_dataset (Hugging Face 데이터셋 카드), https://huggingface.co/datasets/CohereLabs/aya_dataset
[20] KOREAson (Hugging Face 조직 페이지), https://huggingface.co/KOREAson
[21] Pushing on Multilingual Reasoning Models with Language-Mixed Chain-of-Thought (ICLR 2026 포스터), https://iclr.cc/virtual/2026/poster/10011063
[22] Korean Culture into LLM Alignment: Toward Cultural Coherence, https://arxiv.org/abs/2606.06797
[23] open-korean-instructions (한국어 instruction 데이터 목록), https://github.com/HeegyuKim/open-korean-instructions
[24] nlpai-lab/kullm-v2 (Hugging Face 데이터셋 카드), https://huggingface.co/datasets/nlpai-lab/kullm-v2
[25] Aya Model: An Instruction Finetuned Open-Access Multilingual Language Model, https://arxiv.org/abs/2402.07827
[26] Tiny Aya: Bridging Scale and Multilingual Depth, https://arxiv.org/abs/2603.11510
[27] GLAN-QnA-KR: A Seedless Taxonomy-Driven Korean Instruction Corpus, https://arxiv.org/abs/2607.20443
[28] KORMo: Korean Open Reasoning Model for Everyone (본문 §6, Table 19), https://arxiv.org/html/2510.09426
[29] KORMo SFT datasets (Hugging Face 컬렉션), https://huggingface.co/collections/kormo-lm/kormo-sft-datasets
[30] Think Natively: Unlocking Multilingual Reasoning with Consistency-Enhanced Reinforcement Learning, https://arxiv.org/abs/2510.07300
[31] DataSmith: Synthesizing Multilingual Instruction-Tuning Data with the Help of External Tools, https://arxiv.org/abs/2612.04691
[32] K-EXAONE Technical Report, https://arxiv.org/html/2601.01739v2
[33] EXAONE 4.0: Unified Large Language Models Integrating Non-reasoning and Reasoning Modes, https://arxiv.org/html/2507.11407v2
[34] Mi:dm 2.0 Korea-centric Bilingual Language Models (본문 §4.2, §4.3.2), https://arxiv.org/html/2601.09066
[35] Nemotron 3 Ultra (본문 Multilingual 절), https://arxiv.org/html/2606.15007v1
[36] HyperCLOVA X 32B Think 기술 보고서, https://arxiv.org/abs/2601.03286
[37] arXiv API 조회 결과(2026-12-21), https://export.arxiv.org/api/query?id_list=2608.20362,2607.20443,2601.03286,2403.16444,2508.14828,2610.25399,2608.04505

검증: 2026-12-21 2차 웹 조사(누락 탐색·원문 대조) 반영. 2026-12-22 서사 표(decks/13-multilingual/narrative.md 4절)의 원문 대조로 29곳을 고침.
