# Multilingual / 한국어 deck 논문 서사 표

이 문서는 13 Multilingual / 한국어(목표 언어로 답하고 사고하게 만드는 post-training 데이터) deck을 만들기 전에 [PRINCIPLES.md](../PRINCIPLES.md)의 "논문 서사" 절을 적용해 준비한 서사 표입니다. deck은 아직 없으므로 진단표 없이 서사 표, 계보 연결 설계, 통념을 뒤집은 논문, 조사 파일과 어긋난 서술, 장 구성 제안을 둡니다. 핵심 논문 11편은 [조사 파일](../../research/13-multilingual.md)의 표(26~36줄)를 따랐고, 원문 확인은 2026-12-22에 arXiv HTML 본문을 직접 읽어 했습니다. 통념과 "다음 ①"을 판정하려고 탈락 후보 Chen et al.(2406.12822)과 Aya Expanse, Tiny Aya, 2026 후보 다섯 편(DataSmith, Code-Switched Task Synthesis, GRPO Beyond English, Think in English Answer in Korean, Layer Swap)도 원문을 읽었습니다. 국내 기술 보고서(HyperCLOVA X THINK, A.X K1, Solar Open, K-EXAONE, EXAONE 4.0, Mi:dm 2.0)와 Nemotron 3 Ultra도 arXiv HTML로 다시 확인했습니다. Hugging Face는 Aya Dataset, YiSang-3.7M, YiSang-HighQuality, ReasonXL-SFT, Tiny Aya L2-Thinker MR 데이터의 카드와 dataset viewer 행 수만 열었습니다. 칸마다 arXiv ID와 절·표·그림 위치를 적었고, 확인한 HTML 버전은 References에 있습니다.

결론부터 적습니다. ①②④⑤ 44칸(11편 × 4박자) 중 근거 없는 칸은 없습니다. 원문이 앞 데이터의 한계를 밝히지 않은 논문은 Pinch와 KORMo 두 편이고, 둘 다 실제 동기(지시 데이터의 영어 편중, open-weight 모델의 데이터 비공개와 한국어 공개 reasoning 데이터 부재)를 ①에 적었습니다. ④는 Aya Dataset(학습 실험 없음)과 KORMo(post-training 통제 비교 없음) 두 편이 "통제 비교 없음"입니다. "다음 ①" 칸은 Pinch(핵심 논문 중), Multilingual Arbitrage, KORMo, Building Multilingual Bridges 네 곳이 근거 없음입니다. 가장 큰 구조 문제는 사고 언어 갈래의 네 편(Long CoT Across Languages, Yi-Sang, M-Thinker, ReasonXL)과 KORMo가 핵심 논문을 하나도 인용하지 않는다는 점입니다. 그래서 계보도는 네 갈래(번역 대 원어 SFT, 합성 신호, 사고 언어, 혼합 recipe)에 화살표 9개를 두고, 사고 언어 갈래는 서로 잇지 않은 병렬 노드와 외부 출처 라벨로 그리며, 한국어는 별도 갈래 대신 노드 배지로 표시하자고 제안합니다. 단독 장은 Building Multilingual Bridges를 추천하고, Pinch, Long CoT Across Languages의 "번역 trace가 증류 trace보다 낫다", 번역 대 원어(Chen et al. 승격 필요)는 조건부입니다. 사용자가 예로 든 "영어로 생각하고 목표 언어로 답하는 쪽이 낫다"는 Long CoT Across Languages와 Yi-Sang이 뒤집은 통념이 아니라 오히려 지지한 결과입니다(3절). 조사 파일에서 원문과 어긋난 서술은 29곳입니다(4절). 예상 장 수는 41장이고, 조건부를 모두 받으면 46장입니다.

## 1. 서사 표

칸마다 원문 위치를 괄호에 적었습니다. 인용은 원문 그대로입니다. "다음 ①"은 계보도에서 뒤에 오는 논문(핵심 논문과 2026 후보)이 실제로 무엇을 문제로 삼았는지이며, 연결 판정은 2절에서 합니다. 인용 여부는 각 논문 HTML의 본문과 참고문헌을 제목과 저자명(Shaham, Singh, Dang, Odumakinde, Barua, Son 등)으로 검색해 확인했습니다. 같은 성의 다른 논문(예: Son et al. 2025는 Linguistic Generalizability of Test-Time Scaling, Dang et al. 2024는 문맥에 따라 Aya Expanse)은 걸러냈습니다.

### Pinch, Multilingual Instruction Tuning With Just a Pinch of Multilinguality (arXiv 2401.01854v4)

| 박자 | 내용 | 원문 근거 |
|---|---|---|
| ① 문제 | 원문은 앞 데이터 한계를 밝히지 않음. 실제 동기는 지시 데이터가 대부분 영어이고 언어마다 자연스러운 지시·응답을 모으기 어렵다는 점이며, 그래서 다국어 지시 수행(IF)이 언어 사이로 얼마나 전이되고 다국어 데이터가 얼마나 필요한지를 묻습니다. 선행 연구의 관찰(LLaMA는 응답 언어가 지시 언어를 따르지 않음)과 다른 결과를 PaLM 2에서 보고하지만, 앞 데이터의 실패를 수치로 재지는 않습니다 | §1 "most instruction tuning datasets are typically limited to English", "While curating naturally occurring instructions and responses for every language is challenging", §3.1 "in contrast with findings in previous work Touvron et al. (2023a); Chen et al. (2023)" |
| ② 핵심 통찰 | 수백 개 언어로 사전학습한 모델은 지시 학습 효과가 언어를 넘어 전이되므로, 언어당 데이터 양보다 tuning set에 소수 예시라도 여러 언어를 넣는 다양성이 다국어 IF를 결정합니다 | §1 "instruction-tuning of multilingual LLMs transfers across languages better than previously known, and that even minimal language diversity in the tuning set can further unlock instruction-following generalization" |
| ④ 근거 | 통제 비교(같은 PaLM 2-S, LIMA 1,000건 + OpenAssistant 3,640건의 고정 예산, Google Translate로 만든 12개 언어 병렬 데이터, 번역한 AlpacaFarm 617개 지시를 PaLM 2-L 심판이 side-by-side로 채점, 해당 언어 단일 tuning 모델 대비 상대 점수이며 50이 동등): 영어 예시 1%를 다국어로 바꾸면(다국어 40개를 11개 언어에 3~4개씩) 해당 언어 점수가 크게 오르고, 6개 언어로 학습하면 tuning에 없던 6개 언어도 오릅니다(Fig 3·4, 수치는 그림에만 있음). 12개 언어 균등 혼합은 언어당 12배 적은 예시로 12개 언어 중 8개에서 단일 언어 모델과 같거나 낫습니다. 학습 언어를 1개에서 6개로 늘리면 미학습 언어 평균이 3~4개 언어에서 거의 50에 이르고 포화합니다. 심판과 사람의 일치율은 75~79.5%입니다 | §3.2 "the significant multilingual improvement comes from replacing only 1% of the English examples by multilingual ones, which translates to 40 examples evenly distributed across the training languages", "preforms similarly or better than the individual monolingually-tuned models in 8 of 12 languages, despite being trained on 12 times less instruction-response pairs for each language", §3.4 "where the average score gets to almost 50. At that point, there is an indication for saturation", Fig 3~6 |
| ⑤ 남은 한계 | 한계 절은 셋을 적습니다. 데이터가 원어 화자가 쓴 것이 아니라 Google Translate 번역이고, 주 실험 언어가 12개이며, 모델이 PaLM 2 하나입니다. 원문 구성에서 보이는 한계는 IF 점수가 단일 언어 모델 대비 상대 점수라 절대 품질이 아니고, 평가 지시도 번역본이며, 핵심 수치(40개 설정의 점수)가 그림에만 있다는 점입니다 | §7 "our data is translated using the Google Translate API, and not originally sourced by native speakers", "we use 12 languages in our main experiments", "we experiment with PaLM 2, and results may vary with different LLMs" |
| 다음 ① | 핵심 논문 중 Pinch의 한계를 ①로 삼은 논문은 근거 없음. UPDESH는 Pinch를 "reasoning은 언어에 무관하니 번역으로 옮겨도 된다"는 번역 트랙의 근거로 인용합니다(재료). Building Multilingual Bridges는 Pinch를 인용하지 않고 Muennighoff et al. (2023)을 조상으로 듭니다. 탈락 후보 Chen et al.(2406.12822)이 Pinch를 "번역 지시·번역 평가에 기댄 연구"로 묶어 재검토 대상으로 삼습니다 | 2509.21294 §3 "making translation-based approaches suitable for tasks like mathematical problem-solving and logical inference ( Shaham et al., 2024 )", 2609.10445 본문·참고문헌 검색(Shaham, pinch 0회), §2.2 "Muennighoff et al. (2023) ... We build on this observation", 2406.12822 §2.2 "yielded findings based on translated instruction data and/or translated evaluation sets" |

### Aya Dataset / Aya Collection (arXiv 2402.06619v1)

| 박자 | 내용 | 원문 근거 |
|---|---|---|
| ① 문제 | 기존 지시 학습 데이터는 거의 영어이거나 영어를 변환한 것입니다. Table 1의 영어 비율은 Alpaca 100%, Flan 2022(60개 언어) 100%, xP3(46개 언어) 39%, Okapi(26개 언어) 45%, Bactrian-X(52개 언어) 2%입니다. 영어 데이터를 번역하면 번역 편향이 생기고 문화 맥락을 담지 못하며, 템플릿으로 만들면 지시와 응답의 다양성이 낮습니다. 이 한계를 학습 실험으로 재지는 않습니다 | Abstract "existing datasets are almost all in the English language", §1 "Approaches that have tried to translate English instruct-style datasets into other languages often suffer from translation biases ... or fail to reflect cultural context appropriately", "manual templates which often result in low instruction and completion diversity", Table 1 |
| ② 핵심 통찰 | 그 언어에 유창한 화자가 직접 쓰고 서로 고치고 평가해야 자연스럽고 문화를 대표하는 데이터가 되며, 언어 커버리지는 템플릿과 번역으로 만든 Aya Collection으로 따로 넓힙니다 | §2.1 "Inputs from fluent speakers of each language ensure that the dataset is more likely to be organic, fluent, and representative of the speakers' cultures", §1 "a key aspect of our work focused on harder-to-obtain human-curated data from fluent speakers" |
| ④ 근거 | 통제 비교 없음. 학습 실험이 없고 학습 효과는 기대로만 적습니다. headline은 사람 평가입니다. 피드백이 20건 이상인 40개 데이터셋의 평균 approval ratio가 Aya original 약 0.81, xP3 약 0.50이고, 재주석 후 응답 길이가 평균 25%(original은 40%) 늘었습니다. 규모는 Aya Dataset 204,114건·65개 언어(original 138,844건), 참여자 2,997명·119개국이고, Aya Collection은 템플릿 44개와 번역 19개 데이터셋으로 513M건·114개 언어입니다 | §5.2 "Aya original annotations were perceived to be of the highest quality, with an average approval ratio of approximately 0.81, compared to the lowest quality dataset, xP3, which had an average approval ratio of approximately 0.50", §3.1 "The Aya Dataset contains a total of 204,114 instances", §5.1 "44 multilingual and non-English templated datasets and 19 translated datasets, with 513M individual instances", Fig 7, Table 2 |
| ⑤ 남은 한계 | 한계 절(§9)은 언어·방언 커버리지가 좁고 code-switching이 빠졌다는 점, 소수 주석자에 쏠린 편향(12개 언어는 상위 5명이 전량을 기여), 유해 발화 표시 장치가 없다는 점, 언어 라벨을 다시 붙일 수 없어 오분류가 남았을 수 있다는 점을 적습니다. 원문 구성에서 보이는 한계는 데이터의 학습 효과를 검증하지 않았고, Aya Dataset 안에도 NLLB 번역을 사후 편집한 재주석 7,757건이 있다는 점입니다 | §9 "this is still only a tiny fraction of the world's linguistic diversity", "a lack of annotator diversity within some languages dominated by one or two frequent contributors", "did not contain any components that enabled re-labeling the assigned language of annotations", §3.3 "for 12 languages, the 5 most active annotators contributed all examples", Table 2 |
| 다음 ① | UPDESH가 Aya Collection의 문화 특화 내용 부족을 자기 문제로 삼고 학습 기준선(7M으로 줄인 판)으로 씁니다. RLHF Can Speak Many Languages와 Multilingual Arbitrage는 데이터 부족의 근거와 평가 세트(Dolly) 출처로만 인용합니다. Building Multilingual Bridges는 Aya Collection을 다국어 non-reasoning 데이터 출처로 씁니다. Chen et al.은 Aya train split을 "원어 데이터"의 기준으로 씁니다 | 2509.21294 §2 "Despite broad coverage, Aya-Collection contains comparatively little culturally specific content", §5, 2407.02552 §1·§3.2, 2408.14960 §5, 2609.10445 §3.3 "the Aya Collection ( Singh et al., 2024 )", 2406.12822 §3.1 "We use the training split in the Aya dataset" |

### RLHF Can Speak Many Languages (arXiv 2407.02552v1)

| 박자 | 내용 | 원문 근거 |
|---|---|---|
| ① 문제 | 앞선 다국어 RLHF(Okapi, Lai et al.)는 영어 Alpaca를 번역해 preference 데이터를 만들고 언어별로 따로 학습했는데, preference 학습을 하지 않은 다국어 모델(Aya 101, Aya 23 8B)에도 졌습니다. 저자들은 원인을 번역 artifact가 섞인 저품질 데이터로 가정합니다. 얼마나 졌는지 수치는 원문에 없습니다 | §1 "The few existing works on multilingual RLHF (Lai et al., 2023; Lai et al., 2024) exhibit poor results and are outperformed by massively multilingual language models without any preference optimization", §2.1 "We hypothesize that poor performance exhibited by prior works may be due to low quality data containing undesirable artifacts such as those introduced by translation" |
| ② 핵심 통찰 | 다국어 정렬의 병목은 최적화 기법이 아니라 preference 데이터 품질이므로, 강한 모델이 원어로 쓴 답(chosen)과 약한 모델의 영어 답을 번역한 것(rejected)을 대비시키면 모델이 번역투에서 멀어집니다 | §1 "Is this a result of fundamental limitations with standard preference optimization techniques ... or whether we are lacking high quality multilingual data?", §2.1 "The use of translated completions and comparing with high-quality direct multilingual generations allows the model to steer away from translation artifacts" |
| ④ 근거 | 통제 비교(같은 Aya 23 8B, 2 epoch, 총 50K 예산에서 언어 구성만 바꿈, Dolly 23개 언어 200개에서 GPT-4-Turbo가 base 대비 승률 판정): RLOO는 영어만(EN-1) 46.4%, 5개 언어(ML-5) 54.4%, 23개 언어(ML-23) 54.0%이고, DPO는 43.3%, 43.8%, 47.0%입니다. 데이터를 230K로 늘리면 DPO는 50.2%로 오르지만 RLOO는 53.4%로 내립니다(원문은 reward 과최적화로 봄). 영어만 학습해도 미학습 언어 승패 차가 RLOO +7.3이고 ML-5에서 +19.4입니다. 같은 ML-5에서 RLOO와 DPO의 차이는 54.4% 대 43.8%입니다. 번역 대 원어 생성을 학습으로 통제한 비교는 없고, 번역 답이 RM에서 91% rejected가 됐다는 통계만 있습니다 | §4 Table 3, Table 4, Table 5, "For RLOO, however, the same increase does not lead to an improvement", "may be caused by reward model overoptimization", §2.1 "the translated competitions are ranked as "bad completions" by 91%" |
| ⑤ 남은 한계 | 한계 절은 ShareGPT 시드 프롬프트의 Global North 편향, 23개 언어뿐이고 방언을 구분하지 않는다는 점, 연산 제약으로 8B만 실험했다는 점(run 하나가 8×H100에서 5일)을 적습니다. 원문 구성에서 보이는 한계는 rejected가 "번역"이면서 "약한 모델(Command)의 답"이라 두 요인이 섞였고, 프롬프트 자체가 NLLB 번역이며, 라벨링과 RLOO 보상에 같은 Cohere RM을 쓴다는 점입니다 | §7 "The prompts used in ShareGPT to seed the creation of the synthetic data over-index on contributions from the Global North or Western regions", "we don't distinguish between dialects", "can take 5 days to complete on a single 8 x H100 80GB GPU instance", §2.1 "For Command, we generate English completions ... and translate them into the other 22 languages. For Command R+, we generate a completion from the same prompt in-language" |
| 다음 ① | Multilingual Arbitrage가 이 논문을 "단일 teacher" 합성 연구로 묶고 생태계 관점(teacher pool)을 차별점으로 세웁니다. 채택 쪽에서는 Aya Expanse가 방법을 recipe로 가져가되 "offline 후 online이 둘 중 하나만보다 낫다"고 이 논문의 online 우위 결과와 다른 판단을 적습니다 | 2408.14960 §5 "[Dang et al., 2024] applied it for multilingual preference tuning. Our research diverges by concentrating on multilingual synthetic instruction data generation from an ecosystem view rather than a single teacher", 2412.04261 §2.2 "we found that the combination of first preference-training with offline data followed by preference-training with online data to be better than either online or offline training alone" |

### Multilingual Arbitrage (arXiv 2408.14960v1)

| 박자 | 내용 | 원문 근거 |
|---|---|---|
| ① 문제 | 단일 "oracle" teacher로 합성하면 teacher의 강점과 한계가 함께 넘어가 model collapse와 편향 전파가 생긴다는 문헌을 근거로 들고, 다국어에서는 모든 언어에 강한 teacher가 없어 어느 모델을 쓸지조차 불분명하다고 봅니다. 앞선 다국어 합성(RLHF Can Speak Many Languages 포함)을 단일 teacher 패러다임으로 묶지만, 그 한계를 수치로 재지는 않습니다 | Abstract "overly relying on a single oracle teacher model to generate data has been shown to lead to model collapse and invite propagation of biases", §1 "it is often unclear how to determine which model to use to maximize performance for a given language", §5 "rather than a single teacher" |
| ② 핵심 통찰 | 언어마다 잘하는 모델이 다르므로, distillation을 teacher 앙상블에서 분포의 원하는 부분을 골라 뽑는 최적화로 바꾸면(프롬프트마다 teacher pool의 가장 좋은 생성을 고르는 routing) 어떤 단일 teacher보다 나은 데이터를 얻습니다 | §1 "we re-frame the problem within this heterogeneous landscape as learning how to optimize sampling for a desired part of the data distribution from an ensemble of teachers", "can you surpass individual model performance by sampling parts of the distribution strategically from a pool of models?" |
| ④ 근거 | 통제 비교(같은 student Aya 23 8B, 같은 프롬프트 70K = UltraFeedback 10K를 NLLB로 7개 언어에 번역, 응답 고르는 방식만 바꿈, Dolly-200 7개 언어 GPT-4 승률): reward 기반 routing은 단일 teacher 3개 평균 대비 승률 상대 개선 56.5%, 최고 단일 teacher(Gemma 2) 대비 28.1%이고, 학습된 router는 25.6%와 3.2%입니다(Fig 2, 수치는 본문). random routing 대비 평균 승률은 51.8%입니다. 원어 생성 대 번역은 Llama 3가 원어로 답한 student가 Llama 3 영어 답을 번역한 student보다 승률이 48.9% 높습니다(Fig 6). 이득은 중자원(터키어·우크라이나어) 56.1%, 고자원 35.7%입니다 | §4.1 "reward-based routing shows a 56.5% improvement, and learned routing has a 25.6% improvement in average over all single teachers. Notably, Gemma 2 was the best-performing single teacher, yet learned routing still achieved a 3.2% gain over it", §1 "a 28.1% improvement compared to the best single teacher model", §4.1 "average win rate of 51.8%", §4.2 "Direct comparison of Llama 3 translation with Llama 3 single teacher students exhibits a significant 48.9% increase in win rates" |
| ⑤ 남은 한계 | 한계 절은 안전성을 평가하지 않았고 teacher가 모두 8B 안팎이라는 점을 적습니다. 원문 구성에서 보이는 한계는 실험 언어가 7개이고 저자원 언어가 없다는 점, 승률을 상대 %로만 보고한다는 점, routing에 비공개 RM(Cohere May 2024)을 쓴다는 점, arbitrage student의 응답이 76토큰에서 160~242토큰으로 길어졌는데 judge의 길이 편향을 통제하지 않았다는 점, 데이터 공개 언급이 없다는 점입니다 | §7 "we do not evaluate the impact of multilingual arbitrage on safety", "our pool of teachers are all in a similar scale of 8 billion parameters", §4.3 "routing approaches produce substantially longer outputs, ranging from 160 tokens with Fixed Routing to 242 tokens with Learned Routing" |
| 다음 ① | 근거 없음. 핵심 논문과 2026 후보 중 Arbitrage의 한계를 문제로 삼은 논문은 없습니다. 채택 쪽에서는 Aya Expanse가 reward 기반 선택을 "data arbitrage"로 recipe에 넣고, Tiny Aya가 합성 파이프라인 절에서 인용합니다 | 2412.04261 §2.1 "The Arbiter here is an internal Reward Model to score the model generations", 2603.11510 §2.3.1, 2612.04691·2609.10445 참고문헌 검색 |

### Long Chain-of-Thought Reasoning Across Languages (arXiv 2508.14828v3)

| 박자 | 내용 | 원문 근거 |
|---|---|---|
| ① 문제 | 영어 밖에서는 SFT에 쓸 고품질 reasoning trace가 부족하고, RL 보상은 비영어에서 언어 준수를 지키지 못합니다. 앞선 다국어 long CoT 연구(Yong 2025, Son 2025)는 영어로 사고하는 모델만 봤습니다. 이 논문이 잰 실패는 R1-Distill-Qwen-32B에서 사고 언어만 목표 언어로 바꾸면 AIME-Combined 정확도가 평균 28.8% 떨어진다는 것입니다. 앞 데이터셋의 한계를 수치로 밝히지는 않습니다 | §3 "High-quality reasoning traces for SFT are scarce outside of English, and RL-based reward shaping is highly sensitive in non-English contexts, leading to poor language compliance", §2 "they focus primarily on models that perform reasoning in English", §4 "switching from English to target language reasoning at 32B reduces accuracy by 28.8% on average" |
| ② 핵심 통찰 | 비영어 long CoT의 병목은 입력 이해가 아니라 긴 사고를 목표 언어로 이어 가는 능력이므로, 정답이 보장된 영어 gold trace를 번역해 목표 언어 사고를 직접 감독하는 쪽이 목표 언어로 강제 증류한 trace보다 품질을 더 잘 지킵니다 | Abstract "fine-tuning on reasoning traces automatically translated from gold English traces outperforms fine-tuning on target-language traces distilled from large reasoning models", §4 "while scaling effectively addresses input comprehension challenges, it fails to enable sustained, structured reasoning in non-English languages" |
| ④ 근거 | 통제 비교(같은 Qwen3-8B-Base, 언어마다 s1k 1,000건으로 따로 학습, 5 epoch, 목표 언어 사고로 평가하고 언어 준수를 통과해야 정답): 비영어 평균에서 Translated-s1k(Gemini-2.0-Flash 번역) 대 Distilled-s1k(DeepSeek-R1에 language forcing)가 MATH-500 78.3 대 72.8, AIME-Combined 20.8 대 17.5, MMLU-ProX 45.5 대 39.8입니다. Marathi만 증류가 낫고, 중·저자원 언어에서는 차이가 작습니다. 같은 1,000건으로 compute를 맞추면 English-s1k 대비 Translated-s1k의 평균 이득이 MATH +44.9, AIME +12.8, MMLU-ProX +21.2입니다(B.4). Olmo3-7B-Instruct에서는 51.5 대 49.0으로 차이가 작습니다(B.5) | §6.2 Table 2 "translation emerges as the generally stronger and more stable approach over distillation", "with Marathi being the sole exception where Distilled-s1k outperforms its counterpart", B.4 Table 11 "When compute is held constant, target-language synthetic data is optimal across all resource levels", B.5 Table 12 |
| ⑤ 남은 한계 | 한계 절은 없습니다. 본문은 데이터를 늘렸을 때의 거동과, teacher의 다국어 능력이 오르면 증류가 다시 유리해질 가능성을 열린 질문으로 남기고, 번역 품질 검증(FLORES)이 수식이 섞인 trace를 대표하지 못한다고 적습니다. 원문 구성에서 보이는 한계는 언어당 1,000건, SFT만, 언어마다 따로 학습한 모델이라는 점과, Distilled-s1k는 언어 준수만 보고 다시 뽑아 정답 보장 여부도 함께 달라진다는 점입니다 | §6.2 "First, how do these approaches scale with increased data?", "the relative effectiveness of distillation methods may evolve", B.6 "FLORES-200 primarily contains general-domain prose and may not fully reflect the kinds of text we translate in Translated-s1k", §6.1 "We continue re-sampling until all 1,000 distilled traces for each language pass our language compliance check" |
| 다음 ① | Building Multilingual Bridges가 "언어마다 따로 학습해 혼합을 보지 않았다"를 자기 문제로 삼습니다. 2026 후보 Layer Swap은 "AIME 격차 평균 약 19%"가 소량 데이터로 잰 값이라며 같은 토큰 예산에서 다시 잽니다. ReasonXL은 이 논문을 인용하지 않습니다 | 2609.10445 §6.3 "Barua et al. (2026) train separate models per dataset and language and do not examine mixing", 2605.26735 §2 "Barua et al. (2025) find that target-language CoT underperforms English-pivoted reasoning, with AIME 24/25 gaps averaging ∼19% across nine languages", 2604.12378 참고문헌 검색 |

### UPDESH (arXiv 2509.21294v3)

| 박자 | 내용 | 원문 근거 |
|---|---|---|
| ① 문제 | 번역 중심 데이터(Bactrian-X, mAlpaca, LIMA-X)는 기본 지시 수행에 치우치고 고급 reasoning과 문화 grounding이 부족하며, Aya Collection은 커버리지는 넓지만 문화 특화 내용이 적고, 대부분이 짧은 단일 턴입니다. 이 한계를 수치로 재지는 않습니다 | §2 "Translation-heavy datasets (e.g., Bactrian-X, mAlpaca, and even curation-focused LIMA-X) tend to emphasize basic instruction following, underrepresent advanced reasoning, and provide limited demographic/cultural grounding", "Despite broad coverage, Aya-Collection contains comparatively little culturally specific content", "Finally, most corpora are short-context and single-turn" |
| ② 핵심 통찰 | reasoning은 언어·문화에 거의 무관해 번역으로 옮겨도 되지만 생성형 능력은 문화 인식과 언어 자연스러움이 품질을 정하므로, reasoning은 영어 데이터를 번역하고 생성형은 목표 언어 Wikipedia에 근거해 원어로 만드는 2트랙으로 나눕니다 | §3 "reasoning capabilities are largely language- and culture-agnostic, making translation-based approaches suitable", "cannot be adequately addressed through translation due to inherent Western-centric biases and lack of cultural specificity in existing datasets" |
| ④ 근거 | 데이터 교체 비교(같은 Llama-3.1-8B와 Phi-4-14B, 기존 데이터는 7M 안팎으로 줄여 규모를 대략 맞춤): NLG 평균(ChrF)이 Llama에서 Updesh 36.41, Bactrian-X 23.81, IndicAlign 15.67, Aya 9.69입니다. NLU 평균은 Llama에서 Updesh 42.89가 Bactrian-X 45.37보다 낮고, Phi-4에서는 Updesh 56.61이 Aya 54.41보다 높습니다(Table 11·12). 구성 ablation(Table 3)에서 Llama의 NLU/NLG는 번역 reasoning + 원어 생성 43.97/32.28, 원어 생성만 48.48/19.73, 번역 reasoning만 41.53/8.18입니다. 번역 대 원어를 같은 과제에서 맞바꾼 비교는 아닙니다(트랙마다 과제 유형과 출처가 함께 다름) | §5 "we uniformly sub-sampled it to 7M samples to create a balanced dataset comparable to Updesh", §5.1 "In NLU tasks, Updesh maintains a competitive edge", Table 3, Table 11, Table 12 |
| ⑤ 남은 한계 | 한계 절은 LLM 심판이 toxicity에서는 사람과 96~98% 일치하지만 fluency·persona에서는 45~60%라는 점, Wikipedia 의존으로 기록이 적은 농촌·소수 공동체 문화가 빠질 수 있다는 점, 실사용 질의 비교를 사람이 아니라 LLM이 평가했다는 점을 적습니다. 원문 구성에서 보이는 한계는 번역과 원어 생성을 같은 과제에서 맞바꾼 비교가 없고, 본문 수치와 표 수치가 몇 곳에서 어긋난다는 점입니다 | §7 "showing strong agreement with human judgments on objective metrics like toxicity detection (96-98%) but significantly lower concordance on nuanced aspects like fluency assessment and persona consistency (45-60%)", "potentially resulting in incomplete cultural representations that might favor well-documented urban practices over rural or minority contexts", "while human evaluation would be a more fine-grained indicator of quality which we leave for future work" |
| 다음 ① | 2026 후보 DataSmith가 UPDESH의 Wikipedia grounding을 "정적"이라고 지목하고, 언어와 주제에 따라 도구를 골라 조사한 뒤 생성하는 방식으로 넘어갑니다 | 2612.04691 §1 "However, these grounding strategies are static: the pipeline designer fixes which resource to consult ahead of time, independent of the target language or topic" |

### Yi-Sang / KO-REAson, Language-Mixed Chain-of-Thought (arXiv 2510.04230v2)

| 박자 | 내용 | 원문 근거 |
|---|---|---|
| ① 문제 | 번역 코퍼스에 기댄 한국어 reasoning 파이프라인(lightblue, DNA-R1)은 번역 artifact로 응답 품질이 떨어지고 구어 표현에 약합니다. 예비 실험(Qwen2.5-1.5B-Instruct)에서 번역한 OpenThoughts-114K로 5 epoch 학습하면 MATH는 25.48에서 74.35로 오르지만 HAE-RAE Bench는 35.24에서 15.34로 떨어집니다. 단일 언어 CoT도 막힙니다. 한국어 프롬프트에 영어로 사고하면 번역 잡음이 쌓이고, 한국어로 사고하면 reasoning이 약해집니다 | §1 "exhibit degraded response quality from translation artifacts", "poor robustness to everyday, colloquial expressions that rarely appear in translated text", Table 1 캡션 "Fine-tuning on translated OpenThoughts-114K for five epochs improves performance on MATH while degrading on HAE-RAE Bench", §4 "Reasoning in English on Korean prompts introduces translation noise", "reasoning in Korean produces notable drops in reasoning capability" |
| ② 핵심 통찰 | 원어 사용자 프롬프트를 그대로 쓰고, 사고는 영어를 앵커로 진행하되 한국어 핵심어와 인용을 보존하면(Language-Mixed CoT) 영어의 reasoning 능력과 한국어 프롬프트의 의미를 함께 지킬 수 있습니다 | Abstract "using English as an anchor to excel in reasoning while minimizing translation artifacts", §4 "performing most logical scaffolding in English while preserving key Korean terms and quotations" |
| ④ 근거 | 통제 비교(같은 Gemma-3-4B·Kanana-1.5-8B, 최소 50,000건, 5 epoch, Qwen3-32B 생성, CoT 언어만 바꿈, HRB/MCLM/KMMLU-R): Gemma에서 영어만 50.3/48.1/52.2, 한국어만 40.6/25.6/42.5, 영어·한국어 혼합 54.9/55.8/53.0입니다. Kanana에서는 영어만 66.2/60.5/64.0, 한국어만 67.2/31.8/53.4, 혼합 74.6/57.4/64.4로, MCLM은 영어만이 혼합보다 높습니다. 중국어·러시아어를 앵커로 쓰면 한국어만과 비슷하거나 낮습니다. 최종 데이터(Yi-Sang-HQ 260k)로 학습한 9개 모델(4B~35B)은 Table 5 기준 9개 벤치마크 평균이 평균 18.6점 오르고, KO-REAson-35B는 평균 64.0으로 QwQ-32B 59.6보다 높습니다 | §4 Table 2 "Most importantly, however, improvements on MCLM (math) emerge only when using English-anchored CoT", "in most cases", §4 "discard samples whose Korean-character ratio lies outside 5% and 20%", Abstract "with an average improvement of +18.6 points", Table 4, Table 5 |
| ⑤ 남은 한계 | 한계 절은 없습니다. 본문은 경시 수학(AIME, KSM)에서 번역 OpenThought가 약 60k뿐이라 GPT-OSS-20B에 뒤진다는 점, held-in 벤치마크로 subset을 골라 held-in 과적합 우려가 있고 실제로 held-in 이득이 더 크다는 점, 3.7M 전체 다회 학습과 RL은 compute 때문에 후속 과제로 남긴다는 점을 적습니다. 원문 구성에서 보이는 한계는 ablation이 4B·8B 두 모델에서 평가 1회뿐이고, 한국어 한 언어만 다루며, 최종 260k의 약 24%(62k)가 Gemini-2.5-Flash로 번역한 OpenThought 프롬프트라는 점입니다 | §6 "which we attribute to the relatively small amount of competition-style reasoning data in our mixture", D.3 "This raises the theoretical concern of gradually overfitting to held-in metrics", §5.3 "multi-epoch training on our full 3.7M instances is impractical due to limited compute budget", §5.2 "to build a strong base model for subsequent RL efforts", §5.1 "We therefore add prompts from OpenThought ( Guha et al., 2025 ) by translations through Gemini-2.5-Flash", §5.3 "composed of 62k from OpenThought" |
| 다음 ① | Building Multilingual Bridges가 혼합 trace는 프롬프트 언어만 아는 사용자가 끝까지 읽을 수 없다며 목표 언어 단일 trace를 목표로 세웁니다. 2026 후보 Code-Switched Task Synthesis는 SFT 단계의 code-switching을 RLVR로 넓히고, Layer Swap은 한국어에서도 비슷한 격차가 보고됐다는 근거로 인용합니다 | 2609.10445 §6.1 "they optimize for a hybrid trace, whereas we target traces that a monolingual user of the prompt language can read end to end", 2610.25399 §2.2 "We extend this line to multilingual RLVR", 2605.26735 §2 "report a similar gap in Korean" |

### M-Thinker, Think Natively (arXiv 2510.07300v3)

| 박자 | 내용 | 원문 근거 |
|---|---|---|
| ① 문제 | 기존 reasoning 모델은 비영어 입력에도 영어나 의도하지 않은 언어로 사고하고 답하며 비영어 정확도가 낮습니다. 프롬프트 방식은 언어 일치를 강제하지 못하고, SFT는 정확도와 언어 일치를 맞바꾸며, GRPO의 soft 언어 보상은 제약이 약합니다. 원문 Table 1 기준으로 DeepSeek-R1-Distill-Qwen-7B의 학습 언어 평균은 언어 일치(LC) 8.32·정확도 58.58이고, 목표 언어 사고를 유도하는 기존 방법은 LC를 올리는 대신 정확도를 잃습니다(Prompt-Control 20.48·53.96, DIT 46.43·41.38). 정확도 보상만 쓴 RL은 LC가 0.00으로 무너집니다 | Abstract "They generally perform poorly with wrong reasoning paths and lower answer accuracy compared to English", §1 "SFT generally entails a trade-off between answer accuracy and language consistency; Soft consistency rewards in GRPO can only impose weak constraints", §4.3 "the improvement on LC and the decrease on Acc also reflect the trade-off", Table 1 |
| ② 핵심 통찰 | 모델 자신의 영어 추론 경로를 teacher로 삼아 목표 언어 사고가 그 경로와 얼마나 맞는지(CTA)를 보상하고 언어 불일치는 -1로 막으면(hard LC gate), 언어 일치와 정확도를 함께 올릴 수 있습니다 | §1 "we regard the English reasoning paths of the model itself as the teacher and design the CTA reward for cross-lingual reasoning alignment", §3.3 Eq.8 |
| ④ 근거 | 통제 비교(1.5B, 같은 cold-start 모델과 데이터, 보상만 바꿈, MMATH 전체 평균 LC/정확도/둘 다 만족): 전체 보상 91.83/39.90/36.88, CTA 제거 95.80/35.78/34.43, LC 제거 17.80/50.52/9.33, 둘 다 제거 15.48/50.04/8.08입니다(Table 3). 7B에서는 hard LC가 soft LC보다 LC 96.94 대 75.12로 높고 정확도는 58.87 대 58.59로 같습니다. 학습한 5개 언어의 LC는 7B·4B·1.5B 모두 99% 이상이고 7B Iter-2의 정확도는 63.66으로 원 모델 58.58보다 높지만, 4B는 71.56으로 원 모델 77.48보다 낮습니다. 데이터는 Light-R1-SFTData 약 76K를 DeepSeek-V3-0324로 일본어·한국어·프랑스어·포르투갈어·태국어로 번역해, cold-start SFT 약 20K와 반복마다 언어당 RL 3K(2회)를 씁니다 | Table 1, Table 3, App. C.3 "For the 1.5B Model, the hard LC constraint ensures higher language consistency but leads to a drop in answer accuracy", §4.1 "which contains about 76K carefully selected data samples", "which comprises approximately 20K samples across all five ID languages", "we randomly select 3K samples per ID language for RL training" |
| ⑤ 남은 한계 | 한계 절은 5개 언어(언어당 3K)와 RL 반복 2회, 1.5B·4B·7B 모델, langdetect만 쓴 언어 판별, CTA 보상의 추가 비용과 judge가 이해하지 못하는 극저자원 언어에서의 신뢰성 문제를 적습니다. 원문 구성에서 보이는 한계는 수학 과제만 다루고, 학습하지 않은 언어의 LC가 80% 안팎이며, 4B는 원 모델보다 정확도가 낮다는 점입니다 | Limitations "we only conduct experiments on five languages (3K samples for each language) and set the RL training iterations to 2", "As for extremely low-resource languages where the Judge model completely fails to comprehend the input, the CTA reward would indeed be unreliable", §4.1 "we focus on the math reasoning task" |
| 다음 ① | Building Multilingual Bridges가 M-Thinker-7B를 baseline으로 두고 수학 RL만 해서 open-ended 생성에서 무너진다(MIST 30, Marco-Bench-MIF 28.2, 자기 모델은 85.8, 50.7)고, 자원 tier가 낮아지면 L2 reasoning rate가 99.6%에서 71.6%로 떨어진다고 적습니다. 영어 trace와 비교하는 보상 대신 목표 언어로 직접 감독한다고도 씁니다. 2026 후보 Code-Switched Task Synthesis는 "RLVR용 혼합 언어 데이터를 어떻게 합성할지는 다루지 않았다"를 문제로 삼고, GRPO Beyond English는 language-consistency 보상 계열로 인용합니다 | 2609.10445 §4.2 "the model collapses on open-ended generation ( 30 on MIST and 28.2 on Marco-Bench-MIF, against 85.8 and 50.7 for our model)", §4.4 "L2 reasoning rate falls from 99.6% to 71.6%", §6.3 "We correspondingly supervise reasoning directly in the target language instead of scoring it against an English counterpart", 2610.25399 §2 "they do not study how mixed-language data should be synthesized for RLVR training", 2608.13698 §2 |

### KORMo (arXiv 2510.09426v1)

| 박자 | 내용 | 원문 근거 |
|---|---|---|
| ① 문제 | 원문은 앞 데이터 한계를 밝히지 않음. 실제 동기는 open-weight 모델이 데이터·전처리·코드·학습 로그를 공개하지 않는다는 점과 완전 공개 모델(FOM) 개발이 영어에 편중됐다는 점이고, post-training 쪽에서는 공개된 대규모 한국어 reasoning 데이터가 없다는 점입니다 | §1 "while critical components of the training recipe, such as data, preprocessing methods, code, hyperparameters, and training logs, often remain undisclosed", "Despite these advancements, FOM development remains predominantly focused on English", §5 "as there are no publicly available large-scale reasoning datasets for Korean" |
| ② 핵심 통찰 | SFT 데이터를 새로 만들지 않고 앞 단계에서 합성한 한국어 reasoning(영어 질의에 한국어 trace를 붙인 Ko-Reasoning)과 공개 데이터를 섞어 필터로 고르고, 한국어 IF는 영어 질의를 번역해 같은 모델로 응답을 만들며 사고 구간 앞에 언어 신호 토큰을 넣어 한국어로만 사고하게 합니다 | §6.1 "Instead of constructing a new SFT dataset from scratch, we assembled the training data by upsampling data generated in previous stages and incorporating publicly available open-source datasets", "a language-specific signal token was inserted at the beginning of the reasoning span, which guided the model to generate reasoning paths entirely in Korean", §4.1 "Constructed by pairing each English query from Nemotron-Post with a corresponding Korean reasoning trace and answer" |
| ④ 근거 | 통제 비교 없음(post-training에서 한국어 사고 대 영어 사고, 번역 데이터 유무, 신호 토큰 유무 비교가 없음). headline은 SFT만 마친 KORMo-10B를 GPT-4o로 채점한 결과로 MT-Bench 8.32, KO-MT-Bench 8.54, LogicKor 8.96, 평균 8.61이고 Qwen3-8B 8.50, Gemma3-12B 8.56과 비슷합니다(Table 22, non-reasoning mode). 데이터는 Base SFT 6.49B 토큰(Ko-Reasoning 3,377.7M 토큰, Qwen3-235B-A22B 생성), IF SFT 1.53B 토큰(Qwen3-Next-80B-A3B 생성)으로 합계 8.02B 토큰입니다(Table 19). 필터는 uuid 중복 제거, Qwen3-30B-A3B가 맞힌 것과 틀린 것 1:1, 16,384토큰 초과 제거입니다 | §7 Table 22 "We infer that this is because KORMo was trained on a more substantial amount of Korean instruction data", §6.1 Table 19 "Together, these datasets comprise a total of 8.02B tokens", §7.1 "We performed the evaluation in the non-reasoning mode" |
| ⑤ 남은 한계 | 별도 한계 절은 없고, 본문이 preference 데이터(APO·ORPO)는 GPU 제약으로 만들기만 하고 학습하지 않았다는 점, reasoning mode는 평가하지 않았다는 점, KoBALT·KMMLU에서 약해 추가 post-training이 필요하다는 점을 적습니다. 원문 구성에서 보이는 한계는 한국어 사고 데이터의 번역 충실도나 사고 품질을 따로 검증하지 않았다는 점입니다 | §6.2 "Due to GPU constraints, we constructed the dataset without proceeding to model training", §7.1 "non-reasoning mode", §7 "This suggests that additional post-training may be necessary to better capture subtle linguistic distinctions" |
| 다음 ① | 근거 없음. 핵심 논문과 2026 후보 중 KORMo를 인용한 논문이 없습니다 | 2609.10445, 2612.04691, 2610.25399, 2608.13698, 2606.31648, 2605.26735 본문·참고문헌 검색 |

### ReasonXL (arXiv 2604.12378v2)

| 박자 | 내용 | 원문 근거 |
|---|---|---|
| ① 문제 | 모델은 비영어 문제에서도 영어로 사고하고, 프롬프트로 사고 언어를 강제하면 정확도를 잃으며, post-training 방식도 영어와의 격차가 남습니다. 기존 코퍼스는 영어 위주이거나 작거나 중간 trace가 없습니다. 원문은 선행 관측(Qi et al. 2025 등)을 인용할 뿐 실패를 직접 수치로 재지 않지만, 두 backbone 모두 4개 목표 언어에서 목표 언어 사고 비율 0%라는 기준선을 보입니다 | Abstract "even for non-English problems, they predominantly reason in English", §2 "but trade accuracy for compliance", "existing corpora are English-prevalent, limited in scale, or lack intermediate reasoning traces", §4.2 "Across all four target languages, both base models reason exclusively in English" |
| ② 핵심 통찰 | 충분히 크고 언어 사이에 위치 정렬된 병렬 reasoning 코퍼스로 SFT하면 사고 언어를 옮길 수 있고, 이어서 RLVR로 잃은 정확도를 되찾으면 고품질 추론에 영어가 꼭 필요하지 않습니다 | §5 "a sufficiently large, well-structured corpus allows an LLM's reasoning language to be shifted entirely to a target language via straightforward post-training while largely preserving performance" |
| ④ 근거 | 비교(같은 backbone과 언어에서 원 모델(영어 사고) → +SFT → +SFT+Dr.GRPO, 6개 벤치마크 평균): SmolLM3-3B는 독일어 63.5 → 55.8 → 63.7, 이탈리아어 64.9 → 64.6 → 70.2, 스페인어 66.0 → 62.5 → 63.0, 프랑스어 64.5 → 60.9 → 61.8이고, OpenThinker3-7B는 59.9 → 42.6 → 60.7, 63.3 → 44.2 → 64.7, 69.9 → 51.7 → 57.6, 67.9 → 45.4 → 58.7입니다. GRPO 뒤 목표 언어 사고 비율은 모두 100%입니다. 같은 데이터로 영어 사고를 학습한 조건이 없어, 목표 언어 사고와 영어 사고의 통제 비교는 없습니다. 데이터는 언어당 2,538,450건이고 토큰은 영어 11.17B, 비영어 10.54~10.77B, 5개 언어 합계 53.85B입니다(Qwen3-32B 번역) | §4.2 Table 2 "in German and Italian, the final models match or outperform the base model overall for both backbones, and in Spanish and French they recover most of the SFT degradation", Table 1 "Total 53.85", §3 "We translate with Qwen3-32B" |
| ⑤ 남은 한계 | 한계 절은 3B·7B 두 모델과 유형론적으로 가까운 유럽 5개 언어에 한정되고, 번역을 사람이 검증하지 않아 translationese가 남을 수 있으며, 스페인어·프랑스어는 격차가 남아 언어별 튜닝이 필요할 수 있다고 적습니다. 원문 구성에서 보이는 한계는 번역본이 필터를 76.6~77.2%만 통과하고(영어 원본 97.2%), Qwen3-32B를 고른 근거인 예비 실험 수치가 없다는 점입니다 | Limitations "Our experiments are restricted to two models of 3B and 7B parameters and five typologically related European languages", "The translations ... were not validated by human annotators, and subtle translationese artifacts could influence training dynamics", §5 "an initial feasibility demonstration, not a fully optimized pipeline", Table 6 |
| 다음 ① | 2026 후보 Layer Swap이 ReasonXL은 학습한 목표 언어 specialist를 원 모델과 비교해 목표 언어 사고의 효과를 분리하기 어렵다고 지적하고, 같은 질문·답과 토큰 예산에서 CoT 언어만 바꾼 비교를 세웁니다. Building Multilingual Bridges는 translate-train 전제를 공유하는 선행으로 인용합니다 | 2605.26735 §2 "evaluates trained native specialists against the original base model, which can make it challenging to isolate the effect of native reasoning", 2609.10445 §6.3 "We share the translate-train premise of this line" |

### Building Multilingual Bridges, Tiny Aya L2-Thinker (arXiv 2609.10445v1)

| 박자 | 내용 | 원문 근거 |
|---|---|---|
| ① 문제 | 공개 reasoning 데이터는 거의 영어이고 원어 long reasoning이 담긴 세트는 M-Thinker SFT 세트(5개 언어)와 Lightblue 정도뿐이라, 언어마다 reasoning 시스템을 따로 학습하는 것은 비현실적입니다. 기존 방법도 막힙니다. 영어 reasoning만 학습한 Qwen3.5-4B는 비영어 L2 reasoning rate가 MGSM 31.0, PolyMath 0.2이고, thinking prefix로 사고 언어를 강제하면 PolyMath와 MIST-OEG 정확도가 약 12점씩 떨어집니다. M-Thinker-7B는 open-ended 생성에서 무너지고(MIST 30) 낮은 자원 tier에서 L2 rate가 99.6%에서 71.6%로 떨어집니다. Long CoT Across Languages는 언어마다 따로 학습해 혼합을 보지 않았습니다 | §1 "The large majority of open-source reasoning datasets for fine-tuning are English-only", §2.1 "makes it impractical to train a separate reasoning system for every target language", §4.1 "thinking prefix LF lowers other-language accuracy on four of six benchmarks, by roughly 12 points on both PolyMath and MIST-OEG", §4.2, §4.4 "L2 reasoning rate falls from 99.6% to 71.6%", §6.3 "do not examine mixing", Table 1 |
| ② 핵심 통찰 | 사고 능력은 많은 영어 reasoning(ER)에서, 사고 언어는 적은 번역 reasoning seed(MR)와 값싼 다국어 non-reasoning 데이터(NR)에서 배우므로, 세 가지를 배치 단위로 섞으면 reasoning 감독이 없는 언어까지 목표 언어 사고가 일반화됩니다 | Abstract "the path to generalizing L2 reasoning to held-out languages goes through broader language coverage, readily available multilingual non-reasoning data, and a sufficient English reasoning backbone", §7 "Reasoning capability and reasoning language are related but separable", Abstract "without requiring reasoning supervision in every target language" |
| ④ 근거 | 통제 비교(같은 Tiny Aya Base 3.35B를 32K로 확장, ER 약 1.7M, MR 10개 언어 언어당 5K 상한): 학습 언어를 1개 → 지역 2개 → 10개로 넓히면 reasoning 감독이 없는 언어의 MGSM L2 rate가 14 → 35 → 60입니다(Fig 6). MR을 10%로 고정하고 NR을 0%에서 10%로 늘리면 MGSM 미학습 언어 L2 rate가 46%에서 89%로, 정확도가 49%에서 67%로 함께 오르고 20~30%가 최적입니다. ER만 학습하면 정확도 36.7%, L2 12.8%이고 MR을 더하면 L2가 86.1%가 됩니다(Fig 9). 같은 base와 데이터에 영어 trace만 쓴 En-Thinker 대비 비영어 정확도는 다섯 과제에서 2~3점 이내로 떨어지고 PolyMath만 18.6에서 11.1로 떨어집니다(Table 1). 혼합 대신 병합하면 학습 언어 L2 rate가 59/17/49로 혼합 99/95/100보다 낮습니다 | §5.1 Fig 6 "14→35→60 on MGSM", §5.2 "moving from 0% to 10% raises the rate of in-language reasoning from 46% to 89% and, strikingly, lifts task accuracy from 49% to 67%", "with a sweet spot around 20–30%", §5.5 "the model reaches only 36.7% task accuracy and reasons in the target language just 12.8% of the time", §4.2 "it drops by at most 2–3% on five of the six tasks and gives ground only on PolyMath (11.1% vs. 18.6%)", App. G.1 |
| ⑤ 남은 한계 | 한계 절은 번역 trace에 기대므로 사고 스타일과 문제 분해가 영어 틀에 묶이고 저자원 언어에서는 번역 품질이 떨어진다는 점, 사람 평가 없이 언어 준수 지표만 쟀다는 점, "Think in the same language as the prompt" 트리거가 없으면 영어로 돌아갈 수 있다는 점을 적습니다. 본문은 RL 단계가 없어 PolyMath가 약하다고 인정합니다. 원문 구성에서 보이는 한계는 MR 양 자체를 바꾸는 ablation이 없고, 미학습 언어도 NR 데이터로는 학습됐으며, NR 데이터 공개 표기가 없다는 점입니다 | §8 "this pipeline inevitably anchors reasoning style, cultural framing, and problem decomposition to English templates", "our metrics capture linguistic compliance rather than the depth, coherence, or usefulness of the reasoning itself", "without this trigger the model may revert to English", §4.2 "This reflects the absence of an RL stage for our models", §3.4 "unseen ones (absent from MR but present in NR data)" |
| 다음 ① | 근거 없음. Bridges보다 뒤에 나온 2026 후보 DataSmith(2612)와 Code-Switched Task Synthesis(2610)는 Bridges를 인용하지 않습니다 | 2612.04691, 2610.25399 본문·참고문헌 검색 |

## 2. 계보 연결 설계

### 갈래

| 갈래 | 논문(시간순) | 이 갈래가 경쟁한 것 |
|---|---|---|
| 번역 대 원어 SFT | Pinch → Aya Dataset → UPDESH | 목표 언어 지시 데이터를 번역·원어 작성·원어 grounded 합성 중 무엇으로, 얼마나 만들어야 하는가 |
| 합성 신호(preference·teacher) | RLHF Can Speak Many Languages → Multilingual Arbitrage | 사람 주석 없이 비영어 preference 쌍과 SFT 응답을 누가 만들고 어떻게 고르는가 |
| 사고 언어 | Long CoT Across Languages, Yi-Sang[한국어], M-Thinker, KORMo[한국어], ReasonXL | 정확도를 잃지 않고 목표 언어(또는 혼합)로 사고하게 하는 trace를 번역·증류·원어 프롬프트·RL 보상 중 무엇으로 얻는가 |
| 혼합 recipe | Building Multilingual Bridges | 언어마다 reasoning 데이터를 만들지 않고 혼합 비율로 목표 언어 사고를 일반화하는가 |

사용자가 예로 든 여섯 갈래 중 "teacher·합성"과 "다국어 preference"는 한 갈래로 합치자고 제안합니다. 두 논문 모두 Cohere의 2024년 합성 데이터 작업이고 Arbitrage가 RLHF Can Speak Many Languages를 인용하므로, 따로 두면 화살표 하나가 갈래를 건너는 대신 노드 하나짜리 갈래 둘이 생깁니다. "한국어 공개 데이터"도 갈래 대신 노드 배지로 두자고 제안합니다. Yi-Sang과 KORMo는 서로 인용하지 않고, 둘 다 ①과 ②가 "어떤 언어로 사고하는가"라서 사고 언어 갈래에 속합니다. 한국어 갈래를 따로 두면 화살표 없는 노드 둘이 모인 상자가 되어 계보도가 계보를 보여 주지 못합니다. 대신 두 노드에 [한국어] 배지를 달고, 한국어 축은 국내 보고서 채택 장에서 모아 보입니다.

사고 언어 갈래의 다섯 편은 서로 인용하지 않습니다(각 논문 본문과 참고문헌 검색). 그래서 이 갈래는 시간순 병렬 노드로 그리고 노드 사이에 화살표를 두지 않으며, 노드마다 아래 출발 노드 라벨을 붙입니다. 번역 대 원어 SFT 갈래와 합성 신호 갈래에서 사고 언어 갈래로 넘어가는 인용 화살표도 없습니다. 2025년에 질문이 "어떤 언어로 답하는가"에서 "어떤 언어로 사고하는가"로 바뀐 것은 계보가 아니라 R1류 reasoning 모델의 등장(외부)에서 왔습니다.

### 화살표

판정 기준은 뒤 논문의 원문 ①이 앞 논문의 ⑤를 이어받는지입니다. "원문 인용"은 뒤 논문이 앞 논문을 본문에서 인용하는지입니다. 연결 3개, 부분 연결 4개, 재료(점선) 2개로 9개를 그리고, 판정이 "연결 없음"인 5개는 빼자고 권합니다.

| # | 화살표 | 판정 | 원문 인용 | 뒤 논문 ①의 실제 출처 | 제안 라벨 |
|---|---|---|---|---|---|
| 1 | Aya Dataset → UPDESH | 연결 | 있음(§2 한계, §5 기준선) | UPDESH ①이 Aya Collection의 문화 특화 내용 부족을 지목하고, Aya ⑤(커버리지·대표성)와 이어집니다. 같은 문장에서 Bactrian-X 등 번역 데이터(외부)도 함께 지목합니다 | "넓지만 문화 특화 내용이 적음(Aya Collection)" |
| 2 | Pinch ⇢ UPDESH | 재료(점선) | 있음(§3, App B.1) | UPDESH는 Pinch의 한계가 아니라 결과("reasoning은 언어 무관")를 번역 트랙의 근거로 가져옵니다 | "reasoning은 번역으로 옮겨도 된다는 근거" |
| 3 | RLHF Can Speak → Arbitrage | 부분 연결 | 있음(§5) | Arbitrage ①의 주된 출처는 단일 teacher 합성의 model collapse 문헌(외부)이고, RLHF Can Speak는 단일 teacher 합성 연구 목록에 묶여 대비됩니다 | "단일 teacher 합성 · 언어마다 강한 teacher가 다름" |
| 4 | Long CoT Across Languages → Bridges | 연결 | 있음(§6.3) | Bridges ①이 "언어마다 따로 학습해 혼합을 보지 않았다"를 지목하고, Long CoT ⑤(언어당 1,000건, 언어별 모델)와 맞습니다. 번역 trace 사용은 그대로 이어받습니다 | "언어마다 따로 학습 · 혼합 미검토" |
| 5 | M-Thinker → Bridges | 연결 | 있음(§1, §4.2, §4.4, §6.3, baseline) | Bridges ①이 M-Thinker를 원어 데이터 희소성의 예이자 실패 baseline으로 들고, M-Thinker ⑤(수학만, 5개 언어, 저자원 신뢰성)와 맞습니다 | "수학 RL만 · open-ended MIST 30 · 저자원 tier L2 99.6% → 71.6%" |
| 6 | Yi-Sang → Bridges | 부분 연결 | 있음(§6.1) | Bridges는 Yi-Sang의 혼합 trace를 실패가 아니라 다른 목표로 대비합니다. Yi-Sang ⑤에는 없는 "단일 언어 사용자의 가독성"을 Bridges가 새로 세운 기준입니다 | "혼합 trace는 단일 언어 사용자가 끝까지 못 읽음" |
| 7 | ReasonXL → Bridges | 부분 연결 | 있음(§6.3) | Bridges는 ReasonXL을 translate-train 전제를 공유하는 선행으로 인용하고, 바로 뒤 대비 문장("short-form mathematical CoT")에 ReasonXL이 포함되는지는 원문이 분명히 하지 않습니다 | "translate-train 전제 공유 · 유럽 5개 언어" |
| 8 | Aya Dataset ⇢ Bridges | 재료(점선) | 있음(§3.3) | Bridges는 Aya Collection을 NR 데이터 출처로만 씁니다 | "NR 데이터 출처(Aya Collection)" |
| 9 | Aya Dataset ⇢ RLHF Can Speak | 부분 연결 | 있음(§1, §3.2) | RLHF ①의 출처는 Okapi(외부)이고, Aya Dataset은 "데이터 부족과 품질 문제"의 근거와 평가 세트 출처로 인용됩니다. 갈래를 건너는 유일한 인용이라 얇은 선으로 남깁니다 | "다국어 데이터의 부족과 품질 문제" |
| 생략 권장 | Pinch → Bridges | 연결 없음 | 없음 | 조사 파일 44·104줄은 Bridges가 Pinch의 "소량 다국어"를 reasoning으로 확장했다고 쓰지만 Bridges 본문·참고문헌에 Shaham, pinch가 없습니다. Bridges가 조상으로 드는 것은 Muennighoff et al. (2023)입니다 | 화살표 대신 Bridges 출발 라벨에 "외부: Muennighoff 2023 다국어 multitask의 cross-lingual 일반화" |
| 생략 권장 | Long CoT Across Languages → ReasonXL | 연결 없음 | 없음 | 조사 파일 68줄은 Long CoT 결과가 ReasonXL의 번역 데이터 사용을 뒷받침한다고 쓰지만 ReasonXL은 이 논문을 인용하지 않습니다 | 화살표 없음 |
| 생략 권장 | Chen et al. → UPDESH | 연결 없음 | 없음 | 조사 파일 74·117줄은 UPDESH가 Chen et al.의 분석을 데이터 설계로 옮겼다고 쓰지만 UPDESH 참고문헌의 Chen et al.(2024)은 mAlpaca 논문입니다 | 화살표 없음 |
| 생략 권장 | Aya Dataset → Arbitrage | 연결 없음 | 있음(§1, §5 배경) | Arbitrage는 Aya Dataset을 데이터 부족 문제를 다룬 선행으로 소개할 뿐 그 한계를 문제로 삼지 않습니다 | 화살표 없음 |
| 생략 권장 | 사고 언어 갈래 안의 화살표 | 연결 없음 | 없음 | Long CoT, Yi-Sang, M-Thinker, KORMo, ReasonXL 사이에 인용이 없습니다 | 병렬 노드 + 출발 라벨 |

화살표가 들어오지 않는 출발 노드에는 ①의 출처 라벨을 붙입니다.

- Pinch: "외부: 지시 데이터의 영어 편중, 언어마다 자연 데이터 수집 어려움 (원문은 앞 데이터 한계를 밝히지 않음)"
- Aya Dataset: "외부: 기존 지시 데이터 영어 비율 Alpaca·Flan 100%, Okapi 45%"
- RLHF Can Speak Many Languages: 9번 부분 연결과 함께 "외부: Okapi 번역 preference 모델이 preference 없는 Aya 23에 짐"
- Long CoT Across Languages: "외부: 선행 다국어 long CoT는 영어 사고만 봄 · 32B에서 목표 언어 사고 시 28.8% 하락"
- Yi-Sang: "외부: 번역 코퍼스 파이프라인(lightblue, DNA-R1) · 번역 OpenThoughts로 HAE-RAE 35.24 → 15.34"
- M-Thinker: "외부: SFT의 정확도·언어 일치 맞교환, soft 언어 보상(Park 2025 등)"
- KORMo: "외부: open-weight 모델의 데이터 비공개, 한국어 공개 reasoning 데이터 부재 (원문은 앞 데이터 한계를 밝히지 않음)"
- ReasonXL: "외부: 사고 언어 강제는 정확도를 잃음(Qi et al. 2025)"
- Bridges에는 4~8번 화살표가 들어오므로 출발 라벨이 필요 없지만, 1번 생략 권장에 따라 "외부: Muennighoff 2023"을 보조 라벨로 둡니다.

2026 후보로 이어지는 화살표는 "남은 문제" 장에서만 씁니다. UPDESH → DataSmith는 연결입니다(DataSmith ①이 Wikipedia grounding을 정적이라고 지목, 라벨은 "고정된 grounding 자원 · 저자원 언어에서 품질 저하"). Long CoT Across Languages → Layer Swap은 연결입니다(소량 데이터로 잰 격차를 지목, 라벨은 "소량 데이터로 잰 AIME 격차 약 19%"). ReasonXL → Layer Swap도 연결입니다(라벨은 "원 모델과만 비교해 사고 언어 효과를 분리 못함"). Yi-Sang·M-Thinker → Code-Switched Task Synthesis는 부분 연결입니다(SFT code-switching을 RLVR로 넓히고 M-Thinker는 RLVR 데이터 합성을 다루지 않았다고 지목, 라벨은 "비영어 RLVR 과제 부족"). M-Thinker → GRPO Beyond English는 부분 연결입니다(language-consistency 보상 계열로 인용하고, ①은 Qi·Huang·Park 등 외부에서 옴). Think in English, Answer in Korean은 핵심 논문을 인용하지 않으므로 출발 라벨 "외부: 한국어 프롬프트에서도 영어 사고가 AIME 69.3 대 50.9"를 답니다.

## 3. 통념을 뒤집은 논문

### Building Multilingual Bridges: 단독 장 추천

- 통념: 모델이 목표 언어로 사고하게 하려면 그 언어의 reasoning 감독 데이터가 있어야 합니다. 원문은 원어 reasoning trace가 드물어 언어마다 reasoning 시스템을 따로 학습하는 것이 비현실적이라는 상황을 출발점으로 적습니다(2609.10445 §2.1 "makes it impractical to train a separate reasoning system for every target language").
- 반례와 조건: 같은 Tiny Aya Base 3.35B에서 학습 언어 커버리지를 1개 → 2개 → 10개로 넓히면 reasoning 감독이 없는 언어의 MGSM L2 reasoning rate가 14 → 35 → 60이고(Fig 6), 값싼 다국어 non-reasoning 데이터를 0%에서 10%로 늘리면 같은 언어의 L2 rate가 46% → 89%, 정확도가 49% → 67%로 함께 오릅니다(§5.2). 결론은 "without requiring reasoning supervision in every target language"입니다(Abstract).
- 단서: 미학습 언어도 NR 데이터로는 학습했으므로 "언어 자체를 안 본 것"이 아니라 "reasoning 감독만 없는 것"입니다(§3.4). 영어 reasoning만으로는 L2 rate가 12.8%라 번역 MR seed가 반드시 필요하고(§5.5), MR 양 자체를 바꾼 ablation은 없습니다. 평가 프롬프트에 사고 언어 트리거를 붙였습니다(§8).
- 제안 제목: "통념: 언어마다 reasoning 데이터가 있어야 한다 → Bridges: 10개 언어 seed + 다국어 non-reasoning 10%로 미학습 언어 MGSM L2 46% → 89% (Tiny Aya 3.35B, NR은 미학습 언어 포함)"

### Pinch, 다국어 예시를 조금만 섞어도 된다: 조건부

- 통념: 다국어 IF를 얻으려면 언어마다 지시 데이터를 많이 넣어야 하고, 영어 지시 학습의 효과는 다른 언어로 잘 넘어가지 않습니다. 원문은 이 결과를 "previously known"보다 낫다고 적어 통념을 직접 겨냥합니다(2401.01854 §1 "transfers across languages better than previously known").
- 원문 확인: 같은 PaLM 2-S와 4,640건 예산에서 영어 1%를 다국어 40개로 바꾸면 해당 언어 점수가 크게 오르고, 12개 언어 균등 혼합은 언어당 12배 적은 예시로 12개 언어 중 8개에서 단일 언어 모델과 같거나 낫습니다(§3.2). 학습 언어 3~4개에서 미학습 언어 평균이 포화합니다(§3.4).
- 조건부로 둔 이유: 40개 설정의 점수와 미학습 언어 결과는 그림에만 있어 화면에 수치를 적을 수 없습니다. 데이터와 평가 지시가 모두 번역이고 점수는 단일 언어 모델 대비 상대 점수이며, 모델은 비공개 PaLM 2 하나입니다(§7). 메시지가 Bridges 단독 장과 겹치고, Bridges는 Pinch를 인용하지 않습니다.
- 받는 조건: 단독 장을 둔다면 Bridges 단독 장과 한 쌍으로 "2024 지시 수행 → 2026 reasoning"을 나란히 두고, 인용 관계가 없음을 화면에 밝힙니다. 받지 않으면 Pinch 구축 장 ④에 "12개 중 8개 언어, 언어당 12배 적은 예시"를 둡니다.
- 제안 제목: "통념: 언어마다 지시 데이터를 많이 → Pinch: 12개 언어 균등 혼합이 언어당 12배 적은 예시로 8개 언어에서 단일 언어 모델과 같거나 나음 (PaLM 2-S, 번역 데이터)"

### Long CoT Across Languages, 번역한 gold trace가 목표 언어 증류보다 낫다: 조건부

- 통념: 강한 reasoning 모델에서 목표 언어로 직접 증류한 trace가 영어 trace를 기계 번역한 것보다 자연스럽고 낫습니다. 원문은 이 기대에 반하는 결과로 abstract에 적습니다(2508.14828 Abstract "fine-tuning on reasoning traces automatically translated from gold English traces outperforms fine-tuning on target-language traces distilled from large reasoning models").
- 원문 확인: 같은 Qwen3-8B-Base와 언어당 1,000건에서 Translated-s1k 대 Distilled-s1k가 비영어 평균 MATH-500 78.3 대 72.8, AIME 20.8 대 17.5입니다(Table 2).
- 조건부로 둔 이유: Distilled-s1k는 언어 준수만 보고 다시 뽑아 정답 여부를 거르지 않았다는 서술이 없어, "번역 대 증류"와 "gold 정답 대 미검증"이 함께 바뀝니다(§6.1). Marathi는 증류가 낫고, 중·저자원 언어와 Olmo3-7B에서는 차이가 작습니다(§6.2, B.5). 원문도 teacher의 다국어 능력이 오르면 결과가 바뀔 수 있다고 적습니다.
- 받는 조건: 단독 장을 둔다면 제목에 "정답 보장 여부도 다름"을 명시하고 Olmo3 수치를 같은 화면에 둡니다. 받지 않으면 Long CoT 구축 장 ④에 Table 2를 둡니다.
- 제안 제목: "통념: 목표 언어로 증류한 trace가 번역보다 낫다 → Long CoT: 같은 1,000건에서 번역 78.3 대 증류 72.8 (Qwen3-8B-Base, MATH-500, Marathi 예외)"

### 번역 데이터가 원어 데이터보다 나쁘지 않다: 조건부(Chen et al. 승격 필요)

- 결과는 있지만 조건부입니다. 핵심 논문 11편 중에는 번역과 원어를 같은 과제·같은 예산에서 맞바꾼 통제 비교가 없습니다. UPDESH는 트랙마다 과제 유형과 출처가 함께 바뀌고(Table 3), Yi-Sang의 범주 비교(Table 3)는 번역 OpenThought 프롬프트가 같은 50k 예산에서 MCLM 최고이고 Kanana HRB도 최고지만 도메인이 함께 다릅니다. Arbitrage는 원어 생성이 번역보다 승률 48.9% 높다고 보고해(§4.2) 반대 방향입니다.
- 통제 비교는 탈락 후보 Chen et al.(2406.12822)에 있습니다. 같은 모델과 같은 양(Aya train split 대 Aya English split 번역)에서 MGSM과 기계 번역 MMLU에서는 차이가 없고("There is always no gap on MGSM"), 원어 질문 open-ended QA에서도 원어 데이터가 낫지 않습니다(§4.2 "native data is not better than translated data"). 반면 원어 benchmark(CMMLU, TyDi QA)와 생성형 과제(XQuAD)에서는 원어 데이터가 앞서고, 낮은 학습률이나 다국어 혼합으로 정규화하면 구조화 과제의 격차는 닫히지만 생성형 격차는 남습니다(Table 4~9). round-trip 번역은 CMMLU에서는 모두 낫지만 TyDi QA의 Cohere 번역 조건에서는 성립하지 않습니다(Table 1·2).
- 받는 조건: Chen et al.을 핵심 논문으로 올려 번역 대 원어 SFT 갈래에 Aya Dataset 다음 노드로 두면(Aya를 원어 기준으로 씀, Pinch를 재검토 대상으로 인용) 2장과 단독 장 1장을 더합니다. 올리지 않으면 동기 장 "번역이냐 원어냐"에 한 줄로 두고, 서사 표에는 넣지 않습니다(PRINCIPLES "서사 표에 없는 동기는 화면에 쓰지 않음"과 충돌하지 않도록 동기 장 해설에만 둠).
- 제안 제목: "통념: 원어 데이터가 번역보다 낫다 → Chen et al.: 번역 기반 benchmark와 원어 질문 QA에서는 차이 없음, 원어·생성형 benchmark에서만 원어가 앞섬 (Qwen1.5·Gemma·Llama 2, 0.5B~14B)"

### 후보에서 뺀 것

- Long CoT Across Languages와 Yi-Sang은 "영어로 생각하고 목표 언어로 답하는 쪽이 낫다"는 통념을 뒤집지 않고 지지합니다. Long CoT는 32B에서 목표 언어 사고가 영어 사고보다 AIME 평균 28.8% 낮고(§4), 영어 사고 조건(En-CoT)은 답도 영어로 내게 해서(§3 "we instruct models in the En-CoT setting to output solutions in English") "목표 언어로 답한다"를 재지도 않습니다. 반대 결과는 짧은 CoT 과제(MMLU-ProX, 32B 중국어·프랑스어)에서만 나오고 수치는 그림에만 있습니다(B.2). Yi-Sang은 한국어만 사고하면 MCLM이 Gemma 48.1 → 25.6, Kanana 60.5 → 31.8로 무너지고 수학 이득이 영어 앵커에서만 나오며, 혼합 trace도 한글 비율 5~20%로 사실상 영어 위주 사고 + 한국어 답입니다(§4, Fig 6). 두 논문은 각자 구축 장 ④에서 이 결과를 보이고, 통념 단독 장은 두지 않습니다.
- 같은 통념에 대해 "격차가 작다"는 결과(M-Thinker 7B의 목표 언어 사고 63.66이 원 모델 58.58보다 높음, ReasonXL의 독일어·이탈리아어 회복, Bridges의 2~3점, 2026 후보 Layer Swap의 언어별 1.9~3.5%, GRPO Beyond English의 1.3~4.1pp)도 통념을 뒤집지 못합니다. 통제 비교가 있는 곳(M-Thinker Table 1의 정확도 보상만 쓴 RL 65.93, Bridges의 En-Thinker, Layer Swap, GRPO Beyond English)에서는 모두 영어 사고가 같거나 높고, M-Thinker·ReasonXL의 "원 모델보다 높음"은 추가 학습을 한 모델과 학습하지 않은 원 모델의 비교입니다. 대신 남은 문제 장에서 "격차 크기: 28.8%(소량 데이터) → 몇 pp(대량 목표 언어 감독), 저자원 언어와 경쟁 수학에서는 남음"을 한 장으로 보이자고 제안합니다.
- RLHF Can Speak Many Languages의 "영어 preference만으로도 다른 언어가 좋아진다"(미학습 언어 RLOO +7.3)는 부수 결과이고, 언어를 늘리면 오른다는 주 결과도 RLOO에서는 5개 언어 54.4%가 23개 언어 54.0%보다 높아 단조가 아닙니다(Table 3). 구축 장 ④에 둡니다.
- Aya Dataset은 학습 실험이 없어 통념 장 근거가 되지 않습니다.

## 4. 조사 파일과 어긋난 서술

[조사 파일](../../research/13-multilingual.md)의 줄 번호 기준입니다. 원문과 다른 서술 23곳, 원문 본문에 있는데 미확인이나 "abs에 없음"으로 둔 서술 6곳으로 모두 29곳입니다. 2차 조사 때 고친 서술 중 A.X K1과 Yi-Sang 행 수는 원문·카드와 맞고, ReasonXL 토큰 수는 여전히 틀리며, 국내 보고서는 Solar Open, K-EXAONE, Mi:dm 2.0, 결론 문장에 고칠 곳이 있습니다(아래 끝 문단).

원문과 다른 서술:

1. 5줄: 국내 기업 보고서가 한국어 post-training 데이터를 "자체 구축"한다고 적습니다. A.X K1의 RL은 공개 데이터 Llama-Nemotron과 그 번역본을 쓰고(2601.09200 §4.1 "utilizing the Llama-Nemotron dataset (NVIDIA, 2025), its translated variants, and internal datasets"), Mi:dm 2.0은 제휴사·오픈소스 데이터를 섞고(2601.09066 §4.3 "a mix of proprietary datasets, alliance-contributed data, and various open-source datasets"), K-EXAONE은 과학기술정보통신부 산하 기관이 제공한 공공 데이터를 씁니다(2601.01739 §3.3). "공개하지 않는다"는 맞습니다. 괄호 목록에는 EXAONE 4.0이 빠졌습니다.
2. 26줄: Pinch의 "언어마다 대량 번역 세트를 만들어야 한다는 전제"는 원문에 없습니다. 원문 동기는 지시 데이터의 영어 편중과 언어별 자연 데이터 수집의 어려움입니다(2401.01854 §1).
3. 43줄: "언어당 약 10배 적은 예시로 단일 언어 tuning과 같거나 낫다"는 abstract 표현입니다. 본문 근거는 12개 언어 균등 혼합 설정에서 언어당 12배 적은 예시로 12개 언어 중 8개에서 같거나 낫다는 것입니다(§3.2 "in 8 of 12 languages, despite being trained on 12 times less").
4. 27줄: Aya Dataset을 "205,568건"으로 적고 [1][19]를 함께 답니다. 논문은 204,114건이고(2402.06619 §1, §3.1, Table 2) 205,568건은 HF 카드 수치입니다. 같은 줄과 47줄의 "원어 화자가 직접 쓰고 다듬은"은 원문 표현이 "fluent speakers"이고, Aya Dataset 안에도 NLLB 번역을 사후 편집한 재주석 7,757건이 있습니다(Table 2).
5. 28줄, 54~55줄: RLHF Can Speak Many Languages를 "언어를 늘릴수록 ... 좋아진다", "학습 언어를 늘리면 승률이 46.4%에서 53.4%로"라 적습니다. RLOO는 5개 언어 54.4%가 23개 언어 54.0%보다 높고, 53.4%는 데이터를 50K에서 230K로 함께 늘린 조건입니다(2407.02552 Table 3, §4 "using all 23 languages does not improve performance further for RLOO"). "RLOO 학습 230K"는 DPO와 RLOO가 함께 쓴 데이터 구성입니다(§2.2).
6. 29줄, 61줄: Arbitrage를 "최고 단일 teacher 대비 평균 승률 최대 56.5% 개선", "저자원 언어에서 이득이 가장 큽니다"라 적습니다. 56.5%는 본문에서 단일 teacher 3개 평균 대비 승률 상대 개선이고 최고 단일 teacher 대비는 28.1%입니다(2408.14960 §4.1 "in average over all single teachers"). 실험 언어 7개에 저자원 언어가 없고 비교는 중자원(터키어·우크라이나어) 대 고자원이며, 언어별 최대 이득은 중국어입니다(§4.2, Table 7).
7. 44줄, 104줄: Pinch의 "소량 다국어"가 Building Multilingual Bridges의 출발점이고 Bridges가 이를 reasoning으로 확장했다고 적습니다. Bridges 본문·참고문헌에 Pinch(Shaham)가 없고, Bridges가 조상으로 드는 것은 Muennighoff et al. (2023)입니다(2609.10445 §2.2 "We build on this observation"). 147줄 미확인 1번은 "인용 없음"으로 닫힙니다.
8. 68줄: Long CoT의 결과가 "ReasonXL과 11번 혼합 recipe의 번역 reasoning 데이터 사용을 뒷받침"한다고 적습니다. ReasonXL은 이 논문을 인용하지 않고, Bridges는 "언어마다 따로 학습해 혼합을 보지 않았다"는 한계로 인용합니다(2609.10445 §6.3).
9. 73줄: UPDESH의 "1만 건의 인간 평가"는 2K 문항에 대한 평점 1만 개이고(2509.21294 "yielding 2K items", "Across 10K individual ratings"), "13개 benchmark의 NLU·NLG에서 개선"은 Llama-3.1-8B의 NLU 평균이 Updesh 42.89로 Bactrian-X 45.37보다 낮아 NLU에서는 맞지 않습니다(Table 11).
10. 74줄, 117줄: UPDESH가 Chen et al.(2406.12822)의 분석을 데이터 설계로 옮겼다고 적습니다. UPDESH는 2406.12822를 인용하지 않습니다. 참고문헌의 Chen et al.(2024)은 mAlpaca 논문입니다.
11. 32줄, 78줄: Yi-Sang을 "원어 한국어 프롬프트"로 학습한 데이터로 적습니다. 학습에 쓴 Yi-Sang-HQ 260k 중 62k(약 24%)는 Gemini-2.5-Flash로 번역한 OpenThought 프롬프트입니다(2510.04230 §5.1, §5.3). 원문이 밝힌 구성(62k + 86k + 37k + 66k)의 합은 251k로 260k와 다릅니다.
12. 79줄: "ablation에서 Language-Mixed CoT가 단일 언어 CoT를 이깁니다"는 Kanana-1.5-8B의 MCLM에서 영어만 CoT 60.5가 혼합 57.4보다 높아 원문 표현 "in most cases"로 좁혀야 합니다(Table 2). "중소형 모델은 평균 18.6점"은 Table 5로 계산하면 35B를 포함한 9개 모델 평균이고(35B를 빼면 19.5), abstract의 "Smaller and mid-sized models" 표현을 그대로 옮긴 것입니다.
13. 83~84줄: M-Thinker를 "language-consistency reward로 응답 언어를 고정한다를 직접 제안한 RL 논문"으로 적습니다. 원문은 soft 언어 보상(Park 2025)과 Hwang et al. (2025)의 language-consistency reward를 선행으로 적고, 자기 기여를 엄격한 LC 보상(불일치 시 -1 gate)과 CTA 보상으로 밝힙니다(2510.07300 §2 "Differently, we use the strict LC reward ... and design a novel CTA reward"). 84줄의 "LC 보상과 ... 결합"도 더하는 항이 아니라 gate입니다(Eq.8).
14. 34줄, 88~90줄: KORMo의 동기를 "한국어 모델 보고서들이 SFT 데이터 구성을 공개하지 않음"으로 적지만 원문 동기는 open-weight 모델 전반의 데이터 비공개와 완전 공개 모델의 영어 편중입니다(2510.09426 §1). "번역한 한국어 질의에 한국어로만 사고"는 IF SFT의 한국어 일부에만 맞고, 한국어 SFT의 대부분인 Ko-Reasoning 3,377.7M 토큰은 영어 질의에 한국어 trace를 붙인 데이터입니다(§4.1 "pairing each English query from Nemotron-Post with a corresponding Korean reasoning trace"). 결론 5줄의 KORMo 서술도 같습니다.
15. 35줄, 96줄: ReasonXL을 "5개 언어 합계 약 550억 토큰"으로 적습니다. Table 1의 합계는 53.85B(약 538억)이고, 11B를 넘는 언어는 영어(11.17B)뿐이며 비영어 4개는 10.54~10.77B입니다(2604.12378 Table 1 "Total 53.85").
16. 102~103줄: Bridges의 "MR은 44개 언어에 언어당 5K 미만"은 통제 실험(§5.1~5.2)의 상한이고, 최종 데이터는 고자원 5개 언어 외에도 노르웨이어·러시아어·베트남어 등이 5K를 조금 넘습니다(2609.10445 App. B.2, Table 3). "60개 언어에서 L2 reasoning rate 93% 이상"은 benchmark별 비영어 평균의 최저값이고(Table 1), 학습한 reasoning 언어는 영어 포함 45개입니다.
17. 110줄: GRPO Beyond English를 "목표 언어로 사고하도록 보상하는 GRPO가 영어 사고와 비슷한 성능"이라 적습니다. 원문 소제목은 "English reasoning rewards outperform native ones, but often only slightly for higher-resource languages"이고 seen 언어 격차가 모델별 1.3~4.1pp입니다(2608.13698 §4.1).
18. 113줄: Layer Swap의 "격차가 평균 1.9~3.5%"는 5개 비영어 언어 각각의 평균 격차 범위입니다(프랑스어 2.7, 독일어 3.1, 스페인어 1.9, 중국어 3.1, 스와힐리어 3.5, 2605.26735 Table 1). AIME만 보면 고자원 약 7%, 스와힐리어 약 12%가 남습니다.
19. 117줄: Chen et al.을 "모델 성능이 높을 때만 드러나고", "round-trip 번역이 단방향 번역을 이긴다", "더 해롭다고 판정"이라 적습니다. 원문은 "especially when model performance is high"이고, round-trip 우위는 TyDi QA의 Cohere 번역 조건에서 성립하지 않으며, 결론은 "could be more detrimental"로 완곡합니다(2406.12822 §1, §4.3, Table 1·2).
20. 136줄: HyperCLOVA X THINK에서 language consistency 보상을 후속 32B Think가 더했다고 적습니다. THINK 본 보고서의 RLVR에 이미 Language Reward가 있습니다(2506.22403 §3.2 "Language Reward: This reward is computed based on the ratio of characters generated in the same language as the prompt"). post-training도 SFT + RLVR 뒤에 길이 제어와 RLHF 단계가 있습니다(§3).
21. 138줄: Solar Open의 "20조 토큰 중 4.5조 토큰을 합성 데이터로 생성"은 사전학습 데이터입니다(2601.07022 §1.2 "synthetic data for pre-training"). post-training 데이터로 읽히지 않게 고쳐야 합니다.
22. 139줄: K-EXAONE의 "SFT 생성 파이프라인 대부분이 EXAONE 4.0을 따르고"는 SFT만이 아니라 post-training 데이터 생성 전체에 대한 문장이고, 공공·기관 데이터도 post-training 절에 있습니다(2601.01739 §3.3 "Most of the dataset generation pipelines follow those of EXAONE 4.0").
23. 141줄: Mi:dm 2.0의 "한국어 IF 데이터"는 원문에서 IF 데이터 전체이며 응답 언어(한국어/영어)가 37개 지시 유형 중 하나입니다(2601.09066 §4.3.2 "response language (Korean/English)").

원문 본문에 있는데 미확인이나 "abs에 없음"으로 둔 서술:

24. 49줄, 148줄(미확인 2): Aya Dataset의 필터 기준은 원문 §2.3에 있습니다. 재주석은 원본과 편집본의 문자 단위 Levenshtein 거리 합이 5 이상일 때만 넣고("an acceptance threshold of d≥5"), 기여가 50건 이상인 언어만 넣으며, 동료 평가(1~5점, 엄지 위·아래)와 Aya Score로 가중합니다(App B).
25. 33줄, 85줄, 158줄(미확인 12): M-Thinker의 데이터 규모는 원문 §4.1에 있습니다. Light-R1-SFTData 약 76K를 5개 언어로 번역해 cold-start SFT 약 20K, RL은 반복마다 언어당 3K로 2회입니다.
26. 91줄: KORMo의 "검증: 미확인"은 SFT 모델 평가(Table 22)와 필터 세 단계(§6.1)가 원문에 있습니다. 데이터 자체의 사람 검증이나 번역 검증은 없습니다.
27. 109줄, 151줄(미확인 5): Code-Switched Task Synthesis의 저자 소속은 NAVER Cloud와 KAIST AI이고 "Work done during NAVER Cloud residency program" 표기가 있습니다(2610.25399 저자란). 텍스트 추출본에서 저자와 이메일 짝이 어긋나 개인별 소속은 일부 불확실합니다.
28. 111줄: Think in English, Answer in Korean의 "데이터 이름·규모는 abs에 없습니다"는 본문에 있습니다. 한국어 프롬프트 20,000건(영어 사고 + 한국어 답, rejection sampling), NL2SQL 검증 쌍 100,000건, RLVR 프롬프트 NL2SQL 50,000건 이상과 수학 4,000건이며 비공개입니다(2606.31648 본문).
29. 122줄, 153줄(미확인 7): Tiny Aya의 post-training 데이터 구성은 본문 §2.3에 있습니다. 번역(command-a-translate와 DeepSeek-V3 중 언어별 선택), 프롬프트 변환, teacher 세 모델의 답을 Command A가 합치는 FusioN 합성, 98개 언어 병렬 문서 312k, 지역 클러스터별 언어 비율(App. A)이 있고 이 절은 Multilingual Arbitrage를 인용합니다. 원본 데이터셋 이름과 총 샘플 수는 없습니다.

원문과 다르지는 않지만 deck에서 보완할 곳도 적습니다. 56줄과 131줄의 Aya Expanse는 다국어 preference 학습을 recipe로 명시하지만 실제로는 Arbitrage 단계의 최고·최저 reward 응답을 offline 쌍으로 쓰고 online은 RLOO가 아니라 내부 RM 순위의 iterative DPO 3회입니다(2412.04261 §2.2, §5.1). 140줄의 EXAONE 4.0에는 language consistency 보상(§2.4.3 "language consistency reward")과 번역 질의 병행(§2.4.1 "additionally leveraged translations of selected existing samples as queries")을 더할 수 있습니다. 67줄의 "번역이 증류보다 낫다"에는 Qwen3-8B-Base, 언어당 1,000건, Marathi 예외 조건을 붙입니다. 159줄 미확인 13(L2-Thinker NR 공개)은 원문에 공개 표기가 없다는 것으로 닫힙니다. 62줄의 ACL판 제목, 68줄의 ICLR 2026, 74줄의 ACL 2026, 109·110·113줄의 학회 채택 표기는 arXiv 본문에 없어 이번에 확인하지 못했습니다.

2차 조사 수정분 재확인: A.X K1(137줄)은 §4.2 인용 문장과 Table 3이 맞고, 한국어 행 합산이 Instruct SFT 828k/2.91M, Reasoning SFT 1,900k/4.60M입니다(2601.09200 §4.2, Table 3). Yi-Sang 행 수(80줄, 156줄)는 HF 페이지의 YiSang-3.7M 6,307,590행, YiSang-HighQuality 283,687행으로 맞습니다. 카드는 HighQuality를 "~280K long-CoT reasoning traces"이자 "high-yield subset"으로 적고, 3.7M 카드의 dataset viewer는 앞 450,000행만 변환해 둔 partial 상태입니다. 행 정의가 논문의 trace 수와 왜 다른지는 카드에도 없습니다. ReasonXL 토큰 수(96줄)는 위 15번대로 틀렸습니다. 국내 보고서는 A.X K1(137줄), EXAONE 4.0(140줄), Nemotron 3 Ultra(142줄)가 원문과 맞고, Solar Open(138줄), K-EXAONE(139줄), Mi:dm 2.0(141줄), HyperCLOVA X THINK(136줄)은 위 20~23번을 고쳐야 합니다.

## 5. 장 구성 제안

논문 장은 갈래별, 갈래 안에서는 시간순이고, 계보도의 갈래 색으로 구분합니다. 각 논문의 첫 장(변화 장)에 ①②, 마지막 장(구축 장)에 ④⑤를 둡니다. 구축 장 제목은 "막힌 점 → 바꾼 것 → 통제 비교 결과"로 씁니다. Yi-Sang과 Bridges는 통제 비교가 여러 개라 가운데에 비교 장을 하나씩 더합니다.

| 순서 | 장 | 화면에 둘 핵심 |
|---|---|---|
| 1 | 표지 | |
| 2 | 결론 | 2024 원어 작성(Aya)과 소량 다국어(Pinch), 합성 preference와 teacher 선택(Cohere) → 2025 "어떤 언어로 사고하나"(번역 trace, 혼합 CoT, 언어 일치 RL) → 2026 혼합 recipe(Bridges). 사고 언어 갈래 다섯 편이 서로 인용하지 않는다는 점, 모든 통제 비교에서 영어 사고가 같거나 높고 격차만 줄었다는 점 |
| 3~5 | 동기 3장 | 어려움마다 한 장: 목표 언어 데이터를 번역할까 원어로 쓸까(→ Aya, UPDESH, Yi-Sang 번역 OpenThoughts의 HAE-RAE 하락), 어떤 언어로 사고하게 할까(→ Long CoT 28.8%, Yi-Sang, M-Thinker, ReasonXL, Bridges), 비영어 preference·보상 신호를 어디서 얻나(→ RLHF Can Speak, Arbitrage, M-Thinker) |
| 6 | 계보도 | 2절의 네 갈래와 화살표 9개, 출발 노드 출처 라벨 8개, Yi-Sang·KORMo의 [한국어] 배지, 사고 언어 갈래가 병렬 노드라는 표시 |
| 7~8 | 차별점 축 2장 | 데이터 쪽(출처, 커버리지·언어당 양, 문화), 학습 쪽(teacher, 사고 언어, 신호 종류). 조사 파일 15~20줄의 6개 축 |
| 9 | Pinch 변화 장 | 영어만 지시 학습 → 영어 4,640건 중 1%를 다국어 40개로 바꿈 |
| 10 | Pinch 구축 장 | "영어 편중 · 언어별 수집 어려움 → 소량 다국어 혼합 → 12개 언어 균등 혼합이 언어당 12배 적은 예시로 8개 언어에서 단일 언어 모델과 같거나 나음(PaLM 2-S)" · 번역 데이터, 상대 점수, 모델 하나 |
| 11 | Aya Dataset 변화 장 | 영어 번역·템플릿 지시 → 유창한 화자가 쓰고 고치고 평가한 원어 지시 + 템플릿·번역 Collection |
| 12 | Aya Dataset 구축 장 | "영어 편중 · 번역 편향 → 2,997명 원어 작성 204,114건 + Collection 513M건 → 통제 비교 없음, approval 0.81 대 xP3 0.50" · 소수 주석자 편중, 학습 효과 미검증 |
| 13 | RLHF Can Speak 변화 장 | 번역 preference(Okapi) → 원어 생성 chosen 대 번역 rejected |
| 14 | RLHF Can Speak 구축 장 | "번역 preference가 preference 없는 모델에 짐 → 23개 언어 합성 쌍 → 같은 50K에서 RLOO 영어 46.4%, 5개 언어 54.4%, 23개 언어 54.0%(Aya 23 8B)" · 번역과 약한 모델이 섞인 rejected, 8B만 |
| 15 | Arbitrage 변화 장 | 단일 teacher 합성 → teacher pool 9개에서 프롬프트마다 RM 최고 응답 선택 |
| 16 | Arbitrage 구축 장 | "언어마다 강한 teacher가 다름 → routing 합성 70K → 단일 teacher 평균 대비 승률 56.5%, 최고 teacher 대비 28.1% 상대 개선" · 저자원 언어 없음, 길이 편향 미통제 |
| 17 | Long CoT 변화 장 | 목표 언어 사고 시 32B에서 28.8% 하락 → s1k를 번역(Translated) 대 목표 언어 증류(Distilled) |
| 18 | Long CoT 구축 장 | "비영어 trace 부족 → 번역 gold trace 1,000건 → 같은 Qwen3-8B-Base에서 MATH-500 78.3 대 72.8" · Marathi 예외, 정답 보장 여부도 다름, 언어별 모델 |
| 19 | UPDESH 변화 장 | 번역 위주·문화 내용 부족(Aya Collection) → reasoning은 번역, 생성형은 목표 언어 Wikipedia grounded 생성 |
| 20 | UPDESH 구축 장 | "번역 데이터의 문화 grounding 부족 → 2트랙 950만 건 → 같은 Llama-3.1-8B에서 NLG 36.41 대 Bactrian-X 23.81, NLU는 42.89 대 45.37" · 번역 대 원어 통제 비교 아님, LLM 심판 일치 45~60% |
| 21 | Yi-Sang 변화 장 | 번역 코퍼스의 HAE-RAE 하락 → 원어 한국어 프롬프트 579만 + 영어 앵커 혼합 CoT(한글 5~20%) |
| 22 | Yi-Sang CoT 언어 비교 장 | Table 2의 다섯 조건(영어만, 한국어만, 러·한, 중·한, 영·한) × 두 모델. "그래서 무엇": 수학은 영어 앵커에서만 오르고, 영어만 대비 이득은 문화 과제(HRB)에서 나옴. Kanana MCLM에서는 영어만이 높음 |
| 23 | Yi-Sang 구축 장 | "번역 artifact · 단일 언어 CoT 실패 → 370만 trace에서 260k(번역 프롬프트 24% 포함) → 9개 모델 평균 +18.6" · held-in 과적합 우려, RL 없음 |
| 24 | M-Thinker 변화 장 | soft 언어 보상, SFT의 맞교환 → hard LC gate + 자기 영어 경로 대비 CTA 보상 |
| 25 | M-Thinker 구축 장 | "정확도와 언어 일치 맞교환 → cold-start 20K + 언어당 3K GRPO → 같은 1.5B에서 LC 제거 9.33, CTA 제거 34.43, 전체 36.88(LC와 정확도 둘 다)" · 수학만, 4B는 원 모델보다 낮음 |
| 26 | KORMo 변화 장 | 영어 질의 + 한국어 trace(Ko-Reasoning), 번역 질의 + 언어 신호 토큰 |
| 27 | KORMo 구축 장 | "데이터·recipe 비공개 → SFT 8.02B 토큰 구성 공개 → 통제 비교 없음, SFT 모델 평균 8.61(GPT-4o 채점)" · preference는 구축만, reasoning mode 미평가 |
| 28 | ReasonXL 변화 장 | 목표 언어 사고 0% → 5개 언어 위치 정렬 병렬 코퍼스 SFT + 언어 보상 Dr.GRPO |
| 29 | ReasonXL 구축 장 | "영어로 사고, 강제하면 정확도 하락 → 언어당 254만 건, 합계 53.85B 토큰 → SFT 뒤 하락, GRPO 뒤 독일어·이탈리아어는 원 모델 이상" · 영어 사고 통제 조건 없음, 유럽 5개 언어 |
| 30 | Bridges 변화 장 | 언어별 reasoning 데이터 → ER + 희소 MR seed + 빈 thinking NR을 배치 단위로 혼합 |
| 31 | Bridges 혼합 비교 장 | 커버리지(14 → 35 → 60), NR 비율(46% → 89%, 49% → 67%), pillar 누적(ER만 L2 12.8%), 혼합 대 병합(99 대 59). "그래서 무엇": NR 20~30%, 넓은 커버리지, 충분한 영어 backbone |
| 32 | Bridges 구축 장 | "언어마다 reasoning 감독은 비현실적 → MR 286k + NR 약 4.9M 혼합 → 같은 base의 En-Thinker 대비 비영어 정확도 2~3점 이내, PolyMath만 18.6 → 11.1" · 영어 틀에 묶인 사고, RL 없음, NR 비공개 |
| 33 | Bridges 단독 장 | 3절 제목. 미학습 언어 L2 46% → 89% 막대와 "NR은 미학습 언어 포함, MR seed 없으면 12.8%" 단서 |
| 34~35 | 요약표 2장 | 갈래별 11행(데이터, 연도, 갈래, 출처, 사고 언어, 신호, 언어 수, 규모) |
| 36 | 공개 recipe 채택 현황 | Aya Expanse(arbitrage SFT + offline·online preference + merging, m-ArenaHard 48.2% → 60.4%), Tiny Aya L2-Thinker, LuckyStar 111B, Nemotron 3 Ultra(JSON 전체 번역, 한국어 신규) |
| 37~38 | 국내 보고서 채택 현황 2장 | 아래 구성 |
| 39~40 | 남은 문제 2장 | 2026 후보 다섯 편을 ①② 한 줄씩(UPDESH → DataSmith, Long CoT·ReasonXL → Layer Swap, Yi-Sang·M-Thinker → Code-Switched RLVR, M-Thinker → GRPO Beyond English, Think in English Answer in Korean은 외부 출발). "영어 사고와의 격차: 28.8%(소량) → 몇 pp(대량 감독), 저자원·경쟁 수학에서 남음" 한 장 |
| 41 | 마무리 | |

예상 장 수는 41장입니다. 논문 장은 11편 × 2장에 Yi-Sang과 Bridges의 비교 장 2장을 더한 24장이고, 단독 장 1장(Bridges)이 더해집니다. 조건부를 받으면 Pinch 단독 장이 Bridges 단독 장 옆에(+1), Long CoT 단독 장이 Long CoT 구축 장 뒤에(+1), Chen et al.을 핵심 논문으로 올리면 Aya Dataset 뒤에 변화·구축 장과 단독 장이(+3) 들어가 46장이 됩니다.

### 국내 보고서 채택 현황 장

국내 보고서는 한국어 post-training 데이터를 공개하지 않고 규모도 A.X K1만 밝히므로, PRINCIPLES의 "recipe를 공개하지 않은 모델은 해설 한 줄"을 그대로 적용하면 장이 남지 않습니다. 사용자가 이 장을 요청했으므로 두 장으로 제안합니다.

- 37장 "국내 보고서는 무엇을 밝혔나" 표: 행은 HyperCLOVA X THINK, A.X K1, Solar Open, K-EXAONE, EXAONE 4.0, Mi:dm 2.0, KORMo(대조용 공개 사례)이고, 열은 한국어 데이터 출처(번역·원어·합성·공공), 사고 언어 처리, 언어 일치 보상, 데이터 공개, 규모 공개입니다. 원문으로 확인한 값은 다음과 같습니다. 언어 일치 보상은 HyperCLOVA X THINK(§3.2 Language Reward)와 EXAONE 4.0(§2.4.3)에 있고, A.X K1은 정답·형식 보상만 씁니다(§4.4). 사고 언어 처리는 THINK가 입출력 언어 일치 필터(§3.1), EXAONE 4.0이 언어 불일치 필터(§2.4.1), Mi:dm 2.0이 reasoning trace를 빼고 최종 답만 SFT(§4.3.3 "excluding the reasoning trace")이고 나머지는 원문에 없습니다. 출처는 A.X K1이 사내 큐레이션·번역 합성 궤적·수작업 시험 문항과 RL의 Llama-Nemotron 번역본, Solar Open이 한국어 STEM RL 문제 전부 합성(§6.2.1)과 Korean Cultural Sensitivity DPO(§6.3.1), K-EXAONE이 과기정통부·NIA·K-DATA 공공 데이터(§3.3), EXAONE 4.0이 원어 신규 작성과 번역 질의 병행(§2.4.1), Mi:dm 2.0이 사내·제휴사·오픈소스와 일부 번역(§4.2.1, §4.3)입니다. 데이터 공개는 모두 없음(KORMo만 있음)입니다. "그래서 무엇": 국내 보고서가 공통으로 쓰는 것은 번역·합성과 언어 일치 처리이고, 공개 데이터로 재현하려면 Yi-Sang·KORMo밖에 없다는 점을 제목에 둡니다.
- 38장 "규모를 밝힌 곳" 막대: A.X K1 Table 3의 한국어 비중(Instruct SFT 828k/2.91M = 28.5%, Reasoning SFT 1,900k/4.60M = 41.4%)과 Solar Open RL Phase A(약 20만 프롬프트, STEM 범주의 약 50%가 한국어 합성 문제)를 막대로 두고, 공개 데이터 Yi-Sang-HQ 260k와 KORMo Ko-Reasoning 3.38B 토큰을 같은 화면 오른쪽에 둡니다. 단위가 건수와 토큰으로 달라 한 축에 놓지 않고 카드 둘로 나눕니다. Mi:dm 2.0 Fig. 8과 THINK Figure 4의 구성 비율은 이미지라 이번에 수치를 읽지 못했으므로, 넣으려면 deck 제작 전에 그림을 확인해야 합니다.

## References

- [1] Multilingual Instruction Tuning With Just a Pinch of Multilinguality, arXiv:2401.01854 (v4), https://arxiv.org/html/2401.01854
- [2] Aya Dataset: An Open-Access Collection for Multilingual Instruction Tuning, arXiv:2402.06619 (v1), https://arxiv.org/html/2402.06619
- [3] RLHF Can Speak Many Languages: Unlocking Multilingual Preference Optimization for LLMs, arXiv:2407.02552 (v1), https://arxiv.org/html/2407.02552
- [4] Multilingual Arbitrage: Optimizing Data Pools to Accelerate Multilingual Progress, arXiv:2408.14960 (v1), https://arxiv.org/html/2408.14960
- [5] Long Chain-of-Thought Reasoning Across Languages, arXiv:2508.14828 (v3), https://arxiv.org/html/2508.14828
- [6] UPDESH: Synthesizing Grounded Instruction Tuning Data for 13 Indic Languages, arXiv:2509.21294 (v3), https://arxiv.org/html/2509.21294
- [7] Pushing on Multilingual Reasoning Models with Language-Mixed Chain-of-Thought (Yi-Sang, KO-REAson), arXiv:2510.04230 (v2), https://arxiv.org/html/2510.04230
- [8] Think Natively: Unlocking Multilingual Reasoning with Consistency-Enhanced Reinforcement Learning (M-Thinker), arXiv:2510.07300 (v3), https://arxiv.org/html/2510.07300
- [9] KORMo: Korean Open Reasoning Model for Everyone, arXiv:2510.09426 (v1), https://arxiv.org/html/2510.09426
- [10] ReasonXL: A Large-Scale Corpus for Language-Specific Reasoning in LLMs, arXiv:2604.12378 (v2), https://arxiv.org/html/2604.12378
- [11] Building Multilingual Bridges: Data Mixing as the Pillar of Generalization for In-Language Reasoning, arXiv:2609.10445 (v1), https://arxiv.org/html/2609.10445
- [12] Is It Good Data for Multilingual Instruction Tuning or Just Bad Multilingual Evaluation for Large Language Models? (Chen et al., 탈락 후보), arXiv:2406.12822 (v3), https://arxiv.org/html/2406.12822
- [13] Aya Expanse: Combining Research Breakthroughs for a New Multilingual Frontier, arXiv:2412.04261 (v1), https://arxiv.org/html/2412.04261
- [14] Tiny Aya: Bridging Scale and Multilingual Depth, arXiv:2603.11510 (v1), https://arxiv.org/html/2603.11510
- [15] DataSmith: Synthesizing Multilingual Instruction-Tuning Data with the Help of External Tools (2026 후보), arXiv:2612.04691 (v1), https://arxiv.org/html/2612.04691
- [16] From Unverifiable Domain Text to Cross-Lingual RLVR via Code-Switched Task Synthesis (2026 후보), arXiv:2610.25399 (v1), https://arxiv.org/html/2610.25399
- [17] GRPO Beyond English: A Large-Scale Study of GRPO in Non-English and Multilingual Settings (2026 후보), arXiv:2608.13698 (v2), https://arxiv.org/html/2608.13698
- [18] Think in English, Answer in Korean: Efficient Adaptation of Multilingual Tool-Using Agents (2026 후보), arXiv:2606.31648 (v1), https://arxiv.org/html/2606.31648
- [19] Rethinking the Multilingual Reasoning Gap with Layer Swap (2026 후보), arXiv:2605.26735 (v2), https://arxiv.org/html/2605.26735
- [20] HyperCLOVA X THINK Technical Report, arXiv:2506.22403 (v2), https://arxiv.org/html/2506.22403
- [21] A.X K1 Technical Report, arXiv:2601.09200 (v5), https://arxiv.org/html/2601.09200
- [22] Solar Open Technical Report, arXiv:2601.07022 (v1), https://arxiv.org/html/2601.07022
- [23] K-EXAONE Technical Report, arXiv:2601.01739 (v2), https://arxiv.org/html/2601.01739
- [24] EXAONE 4.0: Unified Large Language Models Integrating Non-reasoning and Reasoning Modes, arXiv:2507.11407 (v2), https://arxiv.org/html/2507.11407
- [25] Mi:dm 2.0 Korea-centric Bilingual Language Models, arXiv:2601.09066 (v1), https://arxiv.org/html/2601.09066
- [26] Nemotron 3 Ultra, arXiv:2606.15007 (v1), https://arxiv.org/html/2606.15007
- [27] CohereLabs/aya_dataset (Hugging Face 데이터셋 카드, 205,568행), https://huggingface.co/datasets/CohereLabs/aya_dataset
- [28] KOREAson/YiSang-3.7M (6,307,590행), https://huggingface.co/datasets/KOREAson/YiSang-3.7M ; KOREAson/YiSang-HighQuality (283,687행), https://huggingface.co/datasets/KOREAson/YiSang-HighQuality
- [29] toroe/ReasonXL-SFT (언어당 2,538,450행, 5개 split 합계 12,692,250행), https://huggingface.co/datasets/toroe/ReasonXL-SFT
- [30] CohereLabs/tiny-aya-l2-thinker-multilingual-reasoning (train·test 합계 286,376행), https://huggingface.co/datasets/CohereLabs/tiny-aya-l2-thinker-multilingual-reasoning
- [31] 조사 파일: [research/13-multilingual.md](../../research/13-multilingual.md)
- [32] 시리즈 공통 원칙: [PRINCIPLES.md](../PRINCIPLES.md) "논문 서사" 절
