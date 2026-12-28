# Writing / Creative deck 논문 서사 표

이 문서는 12 Writing / Creative(창작과 장문 글쓰기 post-training 데이터) deck을 만들기 전에 [PRINCIPLES.md](../PRINCIPLES.md)의 "논문 서사" 절을 적용해 준비한 서사 표입니다. deck은 아직 없으므로 진단표 없이 서사 표, 계보 연결 설계, 통념을 뒤집은 논문, 조사 파일과 어긋난 서술, 장 구성 제안을 둡니다. 핵심 논문 12편은 [조사 파일](../../research/12-writing.md)의 표(24~37줄)를 따랐고, 그중 RaR과 RubricHub는 주 deck이 14 Preference/Reward라서 ①⑤만 채웠습니다. 원문 확인은 2026-12-22에 arXiv HTML 본문을 직접 읽어 했습니다. "다음 ①"과 통념 후보를 판정하려고 2026 후보 7편(DPWriter, COIG-Writer, POLARIS, Multi-Genre, RISE-RL, CreativePreferences, Rubric Curriculum RL), 탈락 후보 Writer-R1·R2-Write·DivPO, 채택 현황의 Kimi K2·GLM-5·DeepSeek-V4도 원문을 읽었습니다. HF 데이터셋 카드는 이번에 열지 않았습니다. 칸마다 arXiv ID와 절·표·그림 위치를 적었고, 확인한 HTML 버전은 References에 있습니다.

결론부터 적습니다. ①②④⑤ 44칸(10편 × 4박자 + 2편 × 2박자) 중 근거 없는 칸은 없습니다. 원문이 앞 데이터의 한계를 밝히지 않은 논문은 Diverse creative writing, VR-CLI, Writing-Zero, Antislop, LongPage 다섯 편이고, 모두 실제 동기(앞 방법의 한계, 보상 모델의 hacking, assistant 정렬의 문체)를 ①에 적었습니다. ④는 LongPage 한 편만 통제 비교가 없고, Writing-Zero는 보상 모델과 RL 알고리즘을 함께 바꾼 비교라 효과를 분리하지 못합니다. 데이터 하나만 바꾼 통제 비교가 가장 깨끗한 논문은 LongWriter(LongWriter-6k 유무)와 Antislop(같은 선호 쌍에서 FTPO 대 DPO)입니다. "다음 ①" 칸은 Diverse creative writing, VR-CLI, REER, Antislop, RubricHub, LongPage 여섯 곳이 근거 없음입니다(인용은 있어도 한계를 문제로 삼은 뒤 논문이 없거나, 인용 자체가 없음). 계보도는 네 갈래(장문 출력 SFT, 정답 없는 글의 RL 보상, 다양성과 slop, 사람 글과 계획 궤적)와 핵심 논문 사이 화살표 7개를 제안합니다. 사람 글과 계획 궤적 갈래의 VR-CLI, REER, LongPage는 서로 인용하지 않아 화살표 없이 병렬 노드로 그립니다. 단독 장은 LongWriter("출력 길이는 SFT 데이터가 정한다")를 추천하고, Antislop, Diverse creative writing, Writing-Zero, LongWriter-Zero는 조건부입니다. 조사 파일에서 원문과 어긋난 서술은 28곳입니다(원문과 다름 23곳, 미확인으로 뒀지만 원문에 있음 5곳, 4절). 예상 장 수는 37장이고, 조건부 4장을 모두 받으면 41장입니다.

## 1. 서사 표

칸마다 원문 위치를 괄호에 적었습니다. 인용은 원문 그대로입니다. "다음 ①"은 계보도에서 뒤에 오는 논문이 실제로 무엇을 문제로 삼았는지이며, 연결 판정은 2절에서 합니다. 인용 여부는 각 논문 HTML의 본문과 참고문헌을 제목과 1저자 성으로 검색해 확인했습니다.

### Suri (arXiv 2406.19371v2)

| 박자 | 내용 | 원문 근거 |
|---|---|---|
| ① 문제 | 기존 instruction 데이터는 지시가 단순하고 응답이 짧습니다(Alpaca 응답 평균 44 tokens). 다중 제약 데이터(Dolomites 343 tokens)는 응답이 짧고, 장문 데이터(LongForm-C 298, LongAlpaca 218 tokens)에는 제약이 없어 두 요소를 함께 갖춘 데이터가 없습니다. 장문은 사람 선호 판단을 받기 어려워 DPO·RLHF도 쓰기 힘듭니다. 기저 Mistral-Instruct는 평균 약 1,100 tokens만 생성합니다. 원문은 앞 데이터의 정답을 LLM이 만들었다는 점을 문제로 삼지 않고, 사람 글을 고른 이유로 비용을 듭니다 | §1 "most existing instruction-following datasets (e.g., Alpaca) contain only simple instructions", §2 "none has integrated these two elements (Table 1)", §1 "difficulties and cost in obtaining preference judgments on long-form texts", §4.1 "Mistral-Instruct generates the shortest outputs, around 1,100 tokens", §2.1 "Obtaining long-form gold responses y through crowdsourcing or hiring experts requires significant cost" |
| ② 핵심 통찰 | 사람이 쓴 장문을 정답 y로 두고 GPT-4-turbo가 역번역한 제약 약 10개짜리 instruction(x_w)과 각 제약을 최소한으로 뒤집은 instruction(x_l)을 붙이면, 같은 y에 대한 P(y\|x_w)와 P(y\|x_l)의 odds를 대비시키는 I-ORPO로 선호 판단 없이 부정 신호를 얻습니다 | §2.2 "constraints from x_w are minimally edited to be partially violated while still faithful to the overall main goal", §3 "we modify ORPO so that the algorithm accepts (x_w, x_l, y)", Eq. 2 |
| ④ 근거 | 통제 비교(같은 Mistral-7B-Instruct-v0.2, LoRA r=16, 2 epoch, 같은 Suri 학습 10K, 학습 목적만 SFT와 I-ORPO로 교체): ranking accuracy는 (1,1) 설정에서 SFT 81.2, I-ORPO 98.4, 기저 62.5입니다(Table 3). 사람이 판정한 제약 충족률은 67% 대 68%로 같고(Table 5), 사람 선호 승률은 I-ORPO가 일관성 72%, 정보성 73%, 가독성 67%입니다(Table 6, 생성 30건, 평가자 2명). 제약 수를 맞춘 SFT-single은 4,007 tokens, 5-gram 반복 32%로 I-ORPO(5,102 tokens, 24%)보다 나쁩니다(Table 18). 데이터 자체(사람 글 대 LLM 출력)를 바꾼 비교는 없습니다 | §3 "We perform I-ORPO fine-tuning with LoRA ... two epochs", "we include a single constraint in each instruction", Table 3, 5, 6, Appendix H Table 18 |
| ⑤ 남은 한계 | 원문이 밝힌 한계는 Mistral-7B 외 모델 미실험, instruction 길이 같은 표면 특징 미분석, 정답을 2,048~5,024 words로 자름(SFT 서사가 결말 없이 끝나는 원인), ranking accuracy를 in-domain test에서만 잼입니다. 원문 구성에서 보이는 한계는 full fine-tuning에서 학습 신호가 보이지 않아 LoRA만 쓴 점, 사람 평가 표본 30건에 Krippendorff's alpha 0~0.2, 5-gram 반복률 24%(GPT-4o-mini 6%)입니다 | Limitations "we have yet to experiment with fine-tuning other models", "we truncate gold responses to lengths between 2,048 and 5,024 words", §3 "We do not observe signs of the model learning with full-model tuning", Appendix F.3.2 "suggesting little to no agreement", Appendix J Table 20 |
| 다음 ① | LongWriter는 Suri식 instruction backtranslation으로 6k 데이터를 재현해 같은 조건에서 비교하고, 길이 점수 S_l 44.8로 일반 SFT만 쓴 48.1보다 낮다며 원인 둘(선택한 긴 글의 낮은 품질, 역번역 instruction과 실제 사용자 instruction의 불일치)을 듭니다. Suri 데이터 자체가 아니라 사전학습 웹 텍스트와 GLM-4-Long으로 재현한 비교입니다. Writing-RL은 Suri를 역번역 SFT의 예로 들고 사람 글의 저작권 문제와 "teacher나 사람 전문가가 정하는 상한"을 ①로 씁니다. LongWriter-Zero는 Suri 출력이 5k tokens 미만이고 MLE가 일관성 같은 전역 속성을 최적화하지 못한다고 적습니다 | 2408.07055 §4.3.2 "Low quality of selected long texts", "Inconsistency between backtranslated instructions and real user instructions", Table 4, 2506.05760 §1 "potential copyright issues (Maini et al., 2024) when incorporating human-written texts", "imposes a capability upper bound determined by teacher models or human experts", 2506.18841 §4 "its outputs are limited to under 5k tokens", §1 "fails to provide explicit signals for optimizing global-level properties" |

### LongWriter (arXiv 2408.07055v1)

| 박자 | 내용 | 원문 근거 |
|---|---|---|
| ① 문제 | 100K tokens 입력을 처리하는 모델도 출력은 약 2,000 words를 넘지 못합니다. LongWrite-Ruler(지시 8개 × 길이 6종)에서 공개·상용 모델 8개 모두 최대 출력이 약 2k words였고, 요구 길이가 10k를 넘으면 거절이 늘어 평균 길이가 오히려 줄었습니다. GLM-4-9B를 GLM-4 chat SFT 180k 중 출력이 500/1,000/2,000 words 이하인 데이터로만 학습하자 최대 출력이 약 600/900/1,800 words로 SFT 데이터의 상한을 따라갔습니다. WildChat 프롬프트의 1% 이상이 이 한계를 넘는 길이를 요구합니다. 장문 정렬 모델의 선행은 Suri-I-ORPO 하나이고 종합 56.6, [4k,20k) S_l 22.6입니다 | Abstract "struggle to generate outputs exceeding even a modest length of 2,000 words", §2 "the maximum output length of all models is around 2k words", Fig. 1, §2 "reaching approximately 600, 900, and 1,800 words, respectively", Fig. 2, §1 "over 1% of user prompts", §4.3.1 "Suri-I-ORPO ... is the only prior model that is also aligned for long-form text generation", Table 3 |
| ② 핵심 통찰 | 모델의 최대 출력 길이는 SFT 데이터의 출력 길이 상한이 정하므로("one can only speak as long as one has read"), 기성 LLM이 문단별 계획(요점과 단어 수)을 세우고 앞 문단을 넣어 가며 순서대로 쓰게 하는 AgentWrite로 초장문 정답을 만들어 SFT에 섞으면 출력 창이 넓어집니다 | §2 "one can only speak as long as one has read", §3.1 "includes the main content and word count requirements for each paragraph", §3.2 "we also input the previously generated n-1 sections" |
| ④ 근거 | 통제 비교(같은 GLM-4-9B, 같은 일반 SFT 180k, LongWriter-6k만 넣고 빼기): S̄/S_l/S_q가 LongWriter-9B 80.5/78.6/82.3, 6k를 뺀 모델 62.6/48.1/77.1이고 [4k,20k) S_l은 80.3 대 0입니다. 같은 조건에서 6k를 역번역 데이터로 바꾸면 60.4/44.8/70.0, 계획을 앞에 붙인 데이터로 바꾸면 81.4/80.9/81.8입니다(Table 4). 6k 데이터는 응답을 더 길게 만드는 편향을 주지 않습니다. 데이터는 GLM-4 SFT 3,000건과 WildChat 3,000건의 장문 요구 instruction에 GPT-4o + AgentWrite로 답을 만들고 약 0.2%를 걸러 낸 것입니다 | §4.3.2 "Ablation on LongWriter-6k dataset", "LongWriter-6k data does not bring a bias towards generating longer response", Table 4, §4.1 "we select 3,000 instructions from GLM-4's SFT data", "Approximately 0.2% data are filtered out" |
| ⑤ 남은 한계 | 한계 절은 없고 향후 과제 셋(더 긴 출력 데이터, AgentWrite 데이터 품질, 긴 출력 추론 효율)을 적습니다. 20k words 이상 데이터가 100건 미만이라 출력이 20k에서 막히고, AgentWrite 출력에 앞 문단 되풀이 같은 가벼운 반복이 있어 Coherence·Clarity가 2% 떨어집니다. 원문 구성에서 보이는 한계는 정답이 GPT-4o 출력이라 품질 상한이 teacher에 묶이고, 출력 품질도 GPT-4o judge로만 잰다는 점입니다(원문도 자기 평가 편향을 각주로 적음) | §6 "For future work, we suggest the following three directions", §4.3.1 "there are less than 100 data points with output lengths of 20k words or greater", §3.3 "outputs generated using AgentWrite occasionally contain minor repetitions", "(-2%)", Table 3 각주 "it may bring unfairness when judging itself" |
| 다음 ① | LongWriter-Zero는 LongWriter를 합성 SFT의 대표로 들고, 합성 데이터는 만들기 어렵고 일관성이 부족하며 인공적이고 구조가 단조롭고, 품질이 기성 모델 수준에 묶인다고 적습니다. 같은 Qwen2.5-32B에서 ShareGPT + LongWriter-6K SFT(Arena-Write 964)와 RL(1221)을 비교합니다. Writing-RL은 LongWriter를 agent 파이프라인 SFT의 예로 들어 모방 학습의 상한과 data saturation을 ①로 쓰고, LongWriter 학습셋을 RL 데이터 원천으로 씁니다. REER는 LongWriter6K를 데이터 원천으로, Multi-Genre는 LongWriter-6k를 2K 표본 비교 대상으로 쓸 뿐 한계를 문제로 삼지 않습니다 | 2506.18841 Abstract "heavily depends on synthetic SFT data, which is difficult and costly to construct, often lacks coherence and consistency, and tends to be overly artificial and structurally monotonous", §1 "inherently caps quality at the level of the off-the-shelf models", §3.3, 2506.05760 §1 "iterative agent pipelines for extended output (Bai et al., 2024b ...)", §4.1 "LongWriter training set", 2509.06160 "LongWriter6K [2]", 2608.13947 Table 2 |

### Diverse creative writing, Modifying LLM Post-Training for Diverse Creative Writing (arXiv 2503.17126v1)

| 박자 | 내용 | 원문 근거 |
|---|---|---|
| ① 문제 | PPO·DPO 같은 post-training은 품질을 올리지만 출력 다양성을 떨어뜨리고, creative writing에서는 같은 서사 요소가 반복됩니다. 이 논문의 측정에서 GPT-4o·o1·Claude-3.5-Sonnet·DeepSeek-R1과 instruct 모델이 "보상은 높고 다양성은 낮은" 한 군집을 이루고, 다양성 유도 프롬프트를 쓴 GPT-4o-iter도 학습 모델보다 다양성이 낮습니다(Figure 2, 그림에만 수치). 앞선 다양화 연구는 이미 학습된 모델에 프롬프트나 temperature를 쓰는 데 그쳤고, 학습으로 다양성을 올린 연구는 아기 이름 생성 같은 단순 과제만 다뤘으며, DivPO는 품질과 다양성의 trade-off를 남겼습니다. 원문은 앞 데이터 한계를 밝히지 않음(앞 방법의 한계만 적음) | §1 "this tuning also seems to decrease output diversity", "has largely focused on how to make the best use of already post-trained models", "they targeted a narrow set of simple tasks (e.g., baby name generation)", §2 "it still showed trade-offs between the quality and diversity of outputs", §5.2 "formed one cluster, where they show high reward but with low diversity" |
| ② 핵심 통찰 | 같은 프롬프트의 다른 응답들과 얼마나 다른지(deviation)를 winning 응답마다 재서 DPO·ORPO의 쌍 손실에 곱하면, 드물지만 품질이 높은 응답에서 더 많이 배워 품질을 크게 잃지 않고 다양성을 올립니다 | §4 "we weighted the pair's training objective with the deviation of the winning instance", Abstract "to facilitate learning from rare high-quality instances" |
| ④ 근거 | 통제 비교(같은 Llama-3.1-8B·Mistral-7B-v0.3, 같은 SFT 시작점, 같은 r/WritingPrompts 응답 421,330개·prompt 95,805개, LoRA r=128, β=0.1, 3 epoch, deviation 가중만 교체): 사람 평가(50 prompt)에서 DDPO-both 대 DPO는 품질 50% 대 34%(p&gt;0.1로 유의하지 않음), 다양성 62% 대 26%(p&lt;0.001)이고, DDPO-both 대 GPT-4o는 품질 68% 대 24%, 다양성 100% 대 0%입니다(Table 2). 자동 지표(reddit-reward와 semantic·style 다양성)는 Figure 2에만 있고, 원문은 Llama DDPO-sem과 Mistral DDPO-sty만 DPO보다 품질이 낮다고 적습니다. 프롬프트당 최대 응답 수가 4보다 크면 DDPO-both의 품질은 DPO·DivPO와 비슷하거나 조금 낮고 다양성은 더 높습니다(Figure 3) | §5.1 "Training Methods", Table 3 "Total R", §6 Table 2, "the difference in ratio was not significant (p&gt;0.1)", §5.2 "Llama-3.1-8B's DDPO-sem and Mistral-7B-v0.3's DDPO-sty showed decreased quality compared to DPO", §7 "except for when the maximum number of responses is four" |
| ⑤ 남은 한계 | 원문이 밝힌 한계는 오프라인 학습만 다룸(온라인 RL은 향후 과제), creative writing 밖 미검증, 프롬프트당 응답이 4개 이하이면 품질 하락(최소 δ나 고품질 응답만 쓰면 품질은 회복되지만 다양성을 일부 잃음)입니다. 원문 구성에서 보이는 한계는 품질 지표 reddit-reward가 Gemma-2-2B 회귀 RM이고 Spearman ρ가 0.51이라는 점, upvote가 noisy하다고 원문이 적는 점, 사람 평가를 저자 5명이 Claude 요약본으로 해 style 다양성을 재지 못한 점, PPO는 pilot에서 실패해 뺀 점입니다 | §8 "whether approaches similar to ours can alleviate such issues in online training settings", "in tasks other than creative writing", §7 "With too few instances per prompt, the quality drops", App. C.3 "Spearman's ρ ... 0.51", fn.5 "Upvote scores are somewhat noisy reward signals", §6 "we could measure only semantic diversity but not style diversity", "Five of this paper's authors served as evaluators", fn.2 "our pilots on PPO did not pan out" |
| 다음 ① | 근거 없음. 목록 안에서 이 논문을 인용하는 곳은 DPWriter 하나이고, 관련 연구에서 "가중 목적으로 다양성과 품질을 함께 올린 방법"으로 소개만 합니다. DPWriter의 ①은 RL 중 다양성 붕괴와 통제되지 않는 rollout이며 이 논문의 ⑤(온라인 RL 미검증)와 방향은 같지만 그것을 근거로 들지 않습니다. DivPO v4는 이 논문을 인용하지 않습니다 | 2601.09609 §2 "Other methods Chung et al. (2025); Nath et al. (2025) promote both output diversity and quality by employing weighted training objectives", §1 "largely leave the rollout process unconstrained" |

### VR-CLI, Learning to Reason for Long-Form Story Generation (arXiv 2503.22828v2)

| 박자 | 내용 | 원문 근거 |
|---|---|---|
| ① 문제 | LLM이 쓴 이야기는 독창성·플롯·인물 전개·속도감이 약합니다. RL에는 선호·보상·검증된 추론으로 라벨링한 데이터나 좋은 reward model이 필요한데, 이야기는 "정답"이 정의되지 않고 라벨링한 이어쓰기 데이터를 모으기 어렵습니다. 그래서 기존 이야기 생성 연구는 RL을 피하고 손으로 설계한 프롬프팅 파이프라인에 의존했습니다. 다음 장 예측에 바로 SFT하면 금방 과적합합니다. 원문은 앞 데이터 한계를 밝히지 않음(RL 신호 부재가 동기) | §1 "RL methods for LLMs have necessitated at least one of the following: (a) high quality datasets labeled ... or (b) high-quality reward models", "story 'correctness' is ill-defined", "Most current work on story generation has therefore avoided RL", "Fine-tuning directly on this task, quickly leads to overfitting" |
| ② 핵심 통찰 | 정책이 story information을 보고 다음 장 계획을 쓰게 한 뒤, 학습하지 않는 생성기(정책의 초기 사본)에서 계획이 있을 때 실제 다음 장의 per-token perplexity가 몇 퍼센트 줄었는지를 구간 보상으로 쓰면, 라벨 없는 책만으로 검증형 보상을 만듭니다 | §5 "We define the improvement I as the percent improvement in per-token perplexity (PPL) when generating y from π^G, conditioned on (x,a), compared to the perplexity of y conditioned only on x", Eq. 4, Eq. 7, Fig. 1 "a copy of the policy model frozen at the start of training" |
| ④ 근거 | 통제 비교(같은 Qwen2.5-7B-Instruct-1M, 같은 학습 1,004건, 같은 고정 생성기, 학습 방식만 교체): 사람 판단의 Bradley-Terry 선호 확률 Overall이 RL 대 Base 76.5%, RL 대 Base-Reasoning 64.7%, RL 대 SFT 90.0%, SFT 대 Base 15.0%입니다(Table 2, 비교마다 20 datapoint). 생성 길이는 Base 1,486.5, RL 1,479.5 words로 비슷해 길이 효과가 아닙니다(Table 4). 개선률과 사람 판단의 상관은 ρ=0.33(p=0.01, N=60)입니다. 3B에서는 효과가 작고 Creativity·Language는 Base-Reasoning이 우세합니다. 데이터는 2024년 이후 출간 책 30권(학습/검증/평가 22/4/4)에서 장 단위 1,004/162/181건입니다 | §7.1, Table 2, §7.2 "We collect one judgment per datapoint (20 datapoints per variant-comparison)", Table 4, §8 "(ρ=0.33, p=0.01, N=60)", "annotators preferred Baseline-Reasoning in 'Creativity' and 'Language'", §4.2, Table 6 |
| ⑤ 남은 한계 | 한계 절은 없습니다. 원문은 구입한 저작권 도서라 데이터와 모델을 공개할 수 없고, 계산 비용으로 큰 모델을 학습하지 못했으며, 추론 trace에 반복이 나타나고, 개선률은 정답이 없는 실제 추론 시점에는 계산할 수 없다고 적습니다. 원문 구성에서 보이는 한계는 책 30권·학습 1,004건으로 규모가 작고, 사람 평가가 비교당 20건에 Fleiss' kappa 0.06~0.22이며, story information을 SuperSummary의 사람 요약과 Llama 3.3 70B로 만들고, 과제가 책 전체가 아니라 다음 장 한 개라는 점입니다 | Ethics "we are unable to publicly release our dataset or models", §7.1 "large-model training is computationally expensive", A.9 "we do find some cases of significant repetitions in our reasoning traces", §8 "this improvement metric cannot be computed at true test time", §4 "sourcing gold-standard chapter summaries from SuperSummary", Table 12 |
| 다음 ① | 근거 없음. 목록 안에서 VR-CLI를 인용하는 논문은 2026 후보 POLARIS 하나이고, 사람이 쓴 책을 쓴다는 점에서 "complementary"로 두며 자신은 다음 장 예측이 아니라 이야기 전체 생성을 다룬다고 차이만 적습니다. 같은 목적(사람 글 y의 perplexity를 낮추는 사고 z)을 쓰는 REER는 VR-CLI를 인용하지 않고, LongPage와 GLM-5도 인용하지 않습니다 | 2606.04095 §3.2 각주 "Our setting is also complementary to Gurung and Lapata (2025), which likewise uses human-written books ... In contrast, we focus on full-story generation rather than next-chapter prediction", 2509.06160·2605.17064·2602.15763 본문·참고문헌 검색 |

### Writing-Zero (arXiv 2506.00103v2)

| 박자 | 내용 | 원문 근거 |
|---|---|---|
| ① 문제 | 정답이 없는 글쓰기의 RL은 사람 선호로 학습한 scalar Bradley-Terry RM에 기대 왔고, 이 RM은 일반화가 약하고 reward hacking에 취약합니다. 창작에서는 요구를 충족했다고 장황하게 해명하는 over-explanation과 길이 편향이 나타납니다. 정답 답안과 비교하는 GenRM은 기준 답안이 있는 QA에만 쓸 수 있고, 고정 기준이나 best-of-n 기준은 정책이 발전하면 낡습니다. 같은 base에서 scalar RM으로 GRPO를 돌리면 평균 응답 길이 1872, 해명 길이 417로 부풉니다(Table 3, 단위 미표기). 원문은 앞 데이터 한계를 밝히지 않음(LongWriter 등 writing 데이터를 다루지 않음) | Abstract "scalar reward models ... suffer from limited generalization and are vulnerable to reward hacking, including issues such as over-explanation and length bias", §1 "append lengthy justifications of how their response perfectly meets user requirements", §6.2 "rely on a pre-defined fixed reference or a best-of-n responses", §5.1 Table 3 |
| ② 핵심 통찰 | 글쓰기 원칙을 스스로 세우고 비평한 뒤 두 응답에 점수를 매기는 pairwise GenRM을 쓰고, 같은 그룹 rollout 중 무작위로 고른 하나를 임시 기준으로 삼아 이기면 +1, 지면 -1을 advantage로 바로 쓰면(BRPO), 정답 없는 글쓰기도 RLVR처럼 이진 보상으로 학습할 수 있습니다 | §1 "transforming subjective assessments into reliable verifiable rewards", §3.2.1 "randomly selecting one response ... as a temporary reference", Eq. 11 |
| ④ 근거 | 비교 조건은 같은 Qwen3-32B-Base와 같은 사내 RL query이지만, 보상 모델과 알고리즘을 함께 바꿨습니다(ScalarRM + GRPO 대 GenRM + BRPO). 사내 Writing Testset(211 query, 사내 Eval RM 채점)에서 Writing-Zero 3.84, ScalarRM-GRPO 2.83, base 1.23입니다. 공개 WritingBench에서는 8.29 대 8.87이고, 원문은 8.87을 hacking으로 부풀려진 값으로 보고 취소선을 그었습니다(Qwen3-32B-Instruct 8.64). hacking 지표는 평균 응답 길이 1292 대 1872, 해명 길이 58 대 417입니다(Table 3). 사람 평가(166건)는 SFT를 거친 Writing-R1에만 했고 ScalarRM-GRPO 대비 G:S:B가 28:120:18입니다. GenRM 학습 데이터는 사내 약 200K 쌍 중 writing 약 30K를 필터해 남긴 약 10K입니다 | Table 2 "Strikethrough results (e.g., 8.87) marks scores potentially inflated by reward hacking", Table 3, §4.3.2 "On a test set of 166 instances ... 28:120:18", §3.1.1 "approximately 10K original writing pairs" |
| ⑤ 남은 한계 | 원문은 계산 자원이 부족해 GenRM의 test-time scaling과 파라미터 영향을 체계적으로 분석하지 못했고, GenRM 학습은 dynamic sampling drop rate가 95%를 넘어 중간에 멈춰 RL에 쓴 GenRM이 sub-optimal일 수 있다고 적습니다. 원문 구성에서 보이는 한계는 보상 모델과 알고리즘이 함께 바뀌어 효과를 분리할 수 없고, 이기는 근거가 사내 benchmark와 사내 Eval RM이며, 공개 WritingBench에서는 Instruct 모델에도 뒤지고, GenRM 정확도가 사내 scalar RM보다 낮으며(Cultural &amp; Creative 57.5 대 64.7), 데이터가 공개되지 않은 중국어 사내 데이터라는 점입니다 | §7 "due to limited computational resources, we were unable to systematically analyze", §4.3.1 "we had to halt the GenRM training process prematurely", "likely sub-optimal", Table 1, §4.1 "we primarily utilize Chinese-based datasets" |
| 다음 ① | REER는 Writing-Zero가 사설 데이터로 RM을 학습하고 데이터를 공개하지 않았다는 점을 짚고 공개 합성 데이터로 대비합니다. 2026 후보 Rubric Curriculum RL은 Writing-Zero가 사람 선호 데이터와 teacher가 필요한 별도 pairwise RM을 학습한다고 대비하고 같은 모델을 judge로 씁니다. POLARIS는 Writing-Zero를 "강한 recipe는 custom-trained RM 등에 기댄다"는 ①의 묶음 인용에 넣습니다 | 2509.06160 §4 "Writing-Zero [13] employed an RL approach ... but its training data remains unreleased", 2611.06244 부록 "(Jia et al., 2025) trains a separate pairwise reward model that requires a dataset of human preferences and a teacher model", 2606.04095 §1 "the strongest recipes rely on some combination of large or specialized base models, continual pretraining, custom-trained reward models" |

### Writing-RL (arXiv 2506.05760v2)

| 박자 | 내용 | 원문 근거 |
|---|---|---|
| ① 문제 | 장문 writing은 agent 파이프라인(LongWriter)이나 역번역(Suri)으로 만든 SFT 데이터에 기대 왔습니다. 이 방식은 데이터 구축 부담과 저작권 문제가 있고, teacher나 사람이 정한 상한을 넘지 못해 data saturation을 겪습니다. Qwen2.5-7B-WritingBench-SFT의 평균은 12k에서 82.17, 24k에서 82.00으로 데이터를 두 배로 늘려도 조금 떨어지고, RL 데이터의 기준 답안으로 SFT를 이어 해도 82.00입니다. v2는 LongWriter-Zero가 정적 RM으로 채점해 정책 발전에 적응하지 못한다는 비판을 더합니다(v1에는 이 인용이 없음) | §1 "imposes a capability upper bound determined by teacher models or human experts, which may cause data saturation", "Wu et al. (2025a) utilize static reward models for grading, failing to dynamically adapt to evolving model capability", 참고문헌 "Longwriter-zero ... abs/2506.18841", Table 1, §4.4 "SFT Encounters Data Saturation" |
| ② 핵심 통찰 | 정책 응답과 가장 강한 competitor 응답의 점수 차(학습 잠재력)가 큰 샘플을 고르고, 기준 답안과 직접 비교해 이기면 1, 비기면 0.5, 지면 0을 주며, 정책이 기준 답안을 이길 때마다 샘플별로 한 단계 강한 기준 답안으로 바꾸면 정답 없는 장문에서도 SFT 이후 RL로 계속 개선됩니다 | §3.1 "the quality gap between the best competitor and the policy model", §3.2 reward 식, §3.3 "introduces a more competitive reference when the policy model beats the current one" |
| ④ 근거 | 통제 비교(같은 Qwen2.5-7B-WritingBench-SFT, 같은 RL 데이터, Qwen-Plus judge, 구성 요소 하나만 교체): 보상은 pointwise 84.50, pairwise 86.98(WritingBench, Table 4), 데이터 선택은 전체 85.91, 난이도 우선 86.29, margin-aware 86.98(Table 3), 커리큘럼은 없음 83.41, 정적 83.83, 동적 84.49(3개 benchmark 평균, Table 5)입니다. 기준 답안 품질은 자기 응답 86.80, Qwen-Plus 86.98, 최고 답안 82.51로 너무 강한 기준은 오히려 해롭습니다(Table 8). 같은 base·같은 데이터에서 SFT 대 RL은 Qwen 82.00 대 84.49, Llama 84.07 대 87.29입니다(Table 1). 긴 입력 전이는 LongBench v2 Overall이 SFT 27.6, RL 31.8입니다(Table 2). 데이터는 LongWriter와 WritingBench 학습셋에서 각 1.5k건입니다 | Table 1, 2, 3, 4, 5, 8, §6.3 "overly high-quality references ... create sparse positive rewards early in training", §4.1 "we obtain 1.5k chosen samples from each dataset" |
| ⑤ 남은 한계 | 원문은 7B·14B를 넘는 규모와, SFT 없이 base에 바로 RL을 거는 zero 설정을 탐색하지 않았다고 적고, 부록 C.5에서 32k context 제약으로 긴 입력의 세부를 놓치는 실패를 적습니다. 원문 구성에서 보이는 한계는 보상이 Qwen-Plus judge와 상용 모델 4종의 기준 답안에 묶여 있고, 정책 응답을 항상 두 번째 위치에 두어 위치를 바꿔 평가하지 않는다는 점입니다 | Limitations "To scale up model size", "To explore the zero phenomenon of RL", C.5 "context limit (32k)", §3.2 "we deliberately place the model-generated response in the second position" |
| 다음 ① | 2026 후보 POLARIS가 Writing-RL을 "특화된 base 모델과 적응형 기준 답안을 쓴다"고 소개하고, "강한 recipe는 large or specialized base models ... 에 기댄다"는 ①의 묶음 인용에 넣습니다(부분). R2-Write는 Writing-RL을 Qwen3로 재구현한 기준선으로만 씁니다 | 2606.04095 §2 "Writing-RL (Lei et al., 2026) uses a specialized base model and adaptive references", §1 "(Wu et al., 2026; ... Lei et al., 2026; Jia et al., 2025 ...) but the strongest recipes rely on", 2604.03004 §4.1 |

### LongWriter-Zero (arXiv 2506.18841v3)

| 박자 | 내용 | 원문 근거 |
|---|---|---|
| ① 문제 | LongWriter로 대표되는 초장문 SFT는 합성 데이터에 기대고, 그 데이터는 만들기 어렵고 비싸며 일관성이 부족하고 인위적이며 구조가 단조롭습니다. 기존 LLM이 데이터를 만들어 품질 상한이 그 모델에 묶이고, MLE는 일관성·형식 같은 전역 속성을 직접 최적화하지 못합니다. Suri는 출력이 5k tokens 미만이고 역번역에 의존한다고 적습니다. 앞 데이터의 실패를 서론에서 수치로 재지는 않았고, 비교 수치는 Table 1의 LongWriter-8B(WritingBench 7.91, Arena-Write 457)입니다 | Abstract "heavily depends on synthetic SFT data, which is difficult and costly to construct, often lacks coherence and consistency, and tends to be overly artificial and structurally monotonous", §1 "inherently caps quality at the level of the off-the-shelf models", §4 "its outputs are limited to under 5k tokens", Table 1 |
| ② 핵심 통찰 | R1-Zero처럼 SFT 데이터 없이 base 모델에 GRPO를 걸고, 길이·글 품질·형식 세 보상의 advantage를 정규화해 평균하며, 쓰기 전에 think 단계를 두게 하면 계획을 세우는 초장문 생성이 RL만으로 나타나고, 글쓰기 위주 continual pretraining은 RL의 상한을 올립니다 | Abstract "starting entirely from scratch and without relying on any annotated or synthetic data", Eq. 5, §5 "Three key insights" |
| ④ 근거 | 통제 비교(같은 Qwen2.5-32B base, 같은 보상과 GRPO, 한 요소만 교체): think 유무는 Arena-Write 1221 대 668, WritingBench 8.12 대 8.04입니다. CPT 유무(think 조건)는 WritingBench 8.69 대 8.12, Elo 1447 대 1221입니다(Table 1 ablation 행). SFT 대 RL은 같은 base에서 SFT(ShareGPT writing + LongWriter-6K) Elo 964, RL 1221이고, CPT 모델에서는 971 대 1447입니다. 같은 base의 WritingBench는 SFT 8.08, RL 8.12로 거의 같습니다(§3.3, 부록 Table 4). 두 쪽의 prompt 데이터는 다릅니다. headline은 WritingBench 8.69(Qwen3-235B-A22B 8.68, DeepSeek-R1 8.55)와 Arena-Write Elo 1447(2위 1343)입니다. 최대 출력 14,000 tokens, 150 RL step입니다 | Table 1, §2.3, §3.3 "from 964 (base) to 971", "(1221 ↗ 1447)", 부록 A.8 Table 4, §2.1 "maximum output length to 14,000 tokens", §3.1 "150 steps of RL" |
| ⑤ 남은 한계 | 원문(A.6)은 reward hacking 세 가지를 적습니다. Writing RM이 좋아하는 상투적 첫 문장, 길이 보상을 채우려는 살짝 바꾼 반복 문단, 그럴듯한 어휘를 끼워 넣는 keyword 부풀리기이고, 완화책으로도 완전히 없애지 못했다고 적습니다. Writing RM은 세부 사실성을 다루지 않습니다. 원문 구성에서 보이는 한계는 "annotated나 synthetic 데이터 없이"라는 주장과 달리 Writing RM은 사람 라벨 선호 데이터로 학습했고 CPT 말뭉치의 1%가 자기 RL 모델의 long CoT라는 점, Arena-Write가 자체 100문항이고 judge(Qwen2.5-72B)가 Writing RM과 같은 backbone이라는 점입니다 | A.6 "Stereotypical or templated stylistic openings", "Pattern-level and near-duplicate repetition", "Keyword-driven reward inflation", "these measures do not eliminate the issue entirely", 각주 3 "fine-grained factuality", §2.2 "trained on manually-labeled preference data", A.4 "1% Long CoT samples generated by Base-think model", §2.1 "We use Qwen2.5-72B as the automatic judge" |
| 다음 ① | Writing-RL v2는 LongWriter-Zero의 정적 RM이 정책 발전에 적응하지 못한다는 점을 ①로 씁니다. 2026 후보 POLARIS는 ①의 묶음 인용(custom-trained RM, continual pretraining)에 넣고, 부록 G.1에서 실패를 수치로 진단합니다. Story Quality가 -27.1, 비어 있지 않은 줄의 58%가 앞 줄의 그대로 반복이고, 2~3k 요청에도 중앙값 10,990단어를 씁니다. Rubric Curriculum RL은 LongWriter-Zero를 "학습된 RM" 계열에 묶고 이 계열이 더 강한 모델이나 추가 데이터가 필요하거나 불안정한 신호를 준다고 적습니다 | 2506.05760 §1 "Wu et al. (2025a) utilize static reward models", 2606.04095 §1, G.1 "58% of non-empty lines ... are verbatim duplicates", "On 2–3k prompts, the median output is 10990 words", 2611.06244 §1 "trained reward models (... Wu et al., 2026) ... either require stronger models, additional training data, or produce unreliable signal" |

### RaR, Rubrics as Rewards (arXiv 2507.17746v2): ①⑤만, 논문 장은 14-preference-reward deck

| 박자 | 내용 | 원문 근거 |
|---|---|---|
| ① 문제 | RLVR은 정답 검증이 되는 수학·코드에서만 통하고, 실세계 과제는 여러 기준을 함께 판단해야 합니다. 그 대안인 선호 기반 보상 모델은 길이·형식·주석자 편향 같은 겉 특징에 과적합하고 대량의 쌍 비교를 요구합니다. 기준선 Direct-Likert(1~10 점수 judge)는 RaR보다 HealthBench에서 상대 최대 31%, GPQA-Diamond에서 7% 낮습니다. writing 데이터는 다루지 않고 ①도 writing 앞 논문에서 오지 않습니다 | §1 "preference-based reward models ... tend to overfit superficial artifacts (e.g. response length, formatting quirks, annotator biases) ... and require large volumes of pairwise comparisons", Abstract "relative improvements of up to 31% on HealthBench and 7% on GPQA-Diamond" |
| ⑤ 남은 한계 | 원문(§9)은 의학과 과학만 다뤘고, 집계 방식은 implicit와 explicit 두 가지만 비교했으며, judge는 기성 LLM이라고 적습니다. §5는 explicit 가중합이 깨지기 쉽고 rubric 품질이 reference 답에 묶인다고 적습니다. 원문 구성에서 보이는 한계는 writing 과제가 데이터와 평가 어디에도 없고, 학습 중 reward hacking이나 정체를 보는 분석이 없다는 점입니다 | §9 "Our work focuses on medicine and science", "We evaluate only two reward aggregation strategies", "we use off-the-shelf LLMs as judges", §5 "can be brittle", "rubric quality is impacted by reference quality" |
| 다음 ① | RubricHub는 RaR 데이터가 전문 도메인에 갇혀 있다는 점을 ①로 세우고, RaR rubric을 자기 파이프라인으로 다시 만들면 HealthBench가 47.7에서 62.1로 오른다고 보고합니다. 2026 후보 Rubric Curriculum RL은 RaR이 creative writing에서 reward hacking에 취약하다고 적습니다(학습 보상은 오르는데 평가 승률은 수백 step 뒤 55~65%에서 포화, n-gram 반복). 2026 후보 RISE-RL은 RaR식 Rubric-RL이 criterion 점수를 scalar 하나로 모아 진단 정보를 버린다는 점을 ①로 삼습니다 | 2601.08430 §1 "(ii) Narrow Domain Breadth: Current datasets (Gunjal et al., 2025) are confined to specialized domains", §5, 2611.06244 §3.2 "While RaR provides a clear training signal, it is prone to reward hacking in qualitative domains like creative writing", 2608.09123 §1 "this aggregation can discard part of the diagnostic information provided by the judge" |

### REER / DeepWriting-20K, Reverse-Engineered Reasoning for Open-Ended Generation (arXiv 2509.06160v1)

| 박자 | 내용 | 원문 근거 |
|---|---|---|
| ① 문제 | 열린 생성에서 깊은 추론을 가르치는 두 방법이 모두 막힙니다. RL은 주관적 품질을 근사할 보상 모델을 만들기 어렵고, teacher distillation은 비용이 크고 teacher 능력을 넘지 못합니다. 열린 생성용 고품질 query와 깊은 추론 궤적도 부족합니다. 앞 데이터 중 Writing-Zero는 학습 데이터가 공개되지 않았다는 점만 짚고, LongWriter는 데이터 원천과 기준선으로 쓸 뿐 실패를 적지 않습니다. 앞 데이터의 한계를 수치로 재지는 않았습니다 | Abstract "RL struggles with the absence of clear reward signals and high-quality reward models, while distillation is prohibitively expensive and capped by the teacher model's capabilities", §1 "exacerbated by the scarcity of high-quality queries and deep reasoning trajectories", §4 "Writing-Zero [13] ... its training data remains unreleased" |
| ② 핵심 통찰 | 좋은 글 y를 고정하고 PPL(y\|x,z)를 가장 낮추는 사고 궤적 z를 gradient 없이 segment 단위 local search로 찾으면, RL이나 distillation 없이 열린 생성용 추론 궤적을 대량으로 만듭니다 | §2.1 "z^{*}=\arg\min_{z}\text{PPL}(y\|x,z)", "a good thinking process z is one that makes a high-quality answer y seem maximally probable", §2.2 "gradient-free local search" |
| ④ 근거 | 통제 비교(같은 Qwen3-8B-Base, OpenThoughts 혼합 학습에서 한 요소만 제거, Table 2): Full은 LongBench-Write 91.28, HelloBench-B 87.48, WritingBench-A 72.20, WritingBench-D 70.57입니다. 탐색 전 초기 궤적 z^(0)을 쓰면 83.20, 84.48, 66.72, 65.66으로 떨어져 탐색 자체의 효과가 보입니다. 합성 데이터를 빼고 공개 thinking 데이터만 쓰면 82.93, 73.73, 63.44, 57.72입니다. 반성 토큰을 빼면 WritingBench-D만 70.57에서 62.04로 크게 떨어집니다. 같은 (x,y)로 궤적 없이 학습한 비교는 없어 사람 글의 효과와 궤적의 효과가 분리되지 않습니다. Table 1의 LongWriter-8B 대비 비교는 base가 달라 통제 비교가 아닙니다 | Table 2 "- Remove Synthesis Data", "- Remove Iterative Search", "- Remove Reflection Tokens", §3.4 "Using the initial, unrefined thinking trajectories", Table 1 "Base Model" 열 |
| ⑤ 남은 한계 | Limitations 절은 없습니다. 본문은 instruction tuning 중 반복·퇴화 사고가 나타나 휴리스틱 필터 두 개로 걸렀고, LLM judge(Claude-3.7, GPT-4o)에 편향이 있을 수 있으며, Llama-3.1-8B-Base는 사고 과정을 잘 내재화하지 못했다고 적습니다. 원문 구성에서 보이는 한계는 PPL을 생성 모델(Qwen2.5-32B-Instruct) 하나로 계산해 품질 대리 지표가 사람 판단과 맞는지 검증하지 않았고, 평가가 모두 LLM judge이며, 고유 query 16,000·query-solution 쌍 20,000·궤적 20,000이라는 서술이 서로 맞지 않는다는 점입니다 | §2.3.2 "we witness the challenge of repetitive and degenerate thinking", §3.2 "we acknowledge the potential for inherent biases", §3.1 "Llama-3.1-8B-Base, struggled to effectively internalize the deep thinking process", §1 "encompassing 16,000 samples", §2.3.2 "we selected 20,000 high-quality query-solution pairs", §3.1 "20,000 deep thinking trajectories, which we synthesized for 16,000 unique queries" |
| 다음 ① | 근거 없음(한계를 문제로 삼은 뒤 논문 없음). 인용 논문은 모두 기준선이나 재료로 씁니다. 2026 후보 DPWriter는 DeepWriting을 cold-start SFT 데이터와 "thinking만 있고 planning은 없는" 기준선으로 쓰고, Multi-Genre는 2K 표본 비교에서 DeepWriting(WritingBench 55.5)이 자기 데이터(59.1)보다 낮다고 보고하며, RubricHub는 DeepWriting-20K를 Writing query 원천으로 씁니다. LongPage와 COIG-Writer는 REER를 인용하지 않습니다 | 2601.09609 §4 "DeepWriter ... synthesizes reasoning trajectories by working 'backwards'", 2608.13947 Table 2, 2601.08430 §3.2 "DeepWriting-20K (Wang et al., 2025a)", 2605.17064·2510.14763 참고문헌 검색 |

### Antislop (arXiv 2510.15061v2)

| 박자 | 내용 | 원문 근거 |
|---|---|---|
| ① 문제 | LLM 글에는 사람 글보다 훨씬 자주 나오는 slop 패턴이 있습니다. gemma-3-12b 기준으로 "elara"는 85,513배, "heart hammered ribs"는 1,192배이고, "It's not X, it's Y" 구문은 일부 모델에서 6.3배입니다. 기존 억제 방법은 둘 다 막힙니다. 토큰 금지는 첫 토큰을 공유하는 다른 단어까지 막고, 금지어 목록을 지시하면 pink elephant 역효과가 나며, DPO는 chosen likelihood 하락과 다양성 붕괴라는 알려진 실패 양상이 있습니다. 원문은 앞 데이터 한계를 밝히지 않음(억제 방법의 한계만 적음) | Table 1, §3.2 "6.3× more prevalent", §1 "Token banning creates collateral damage", "'Pink elephant problem'", §2 "DPO has known failure modes, including lowering the likelihood of preferred responses, inducing diversity collapse" |
| ② 핵심 통찰 | 사람 글 대비 과다 출현 비율로 모델별 slop 목록을 자동으로 만들고, backtracking sampler가 금지 패턴이 시작되는 위치의 거부 토큰과 대안 토큰을 단일 토큰 선호 쌍으로 잡은 뒤, 나머지 vocab logit을 reference에 묶은 채 그 위치의 logit만 움직이면(FTPO) 모델을 손상하지 않고 slop을 가중치에서 지웁니다 | §5.4 "we capture a preference pair at the exact position where a banned sequence would begin", §5 "FTPO trains on just a single continuation token", §5.3 "localizing updates to just the logits we care about" |
| ④ 근거 | 통제 비교(같은 gemma-3-12b, 같은 final-token 선호 쌍, 마지막 5층과 lm_head만 LoRA r=256, 1 epoch, DPO β=0.1, 학습 방법만 교체, Table 2): 2k·4k·8k banlist에서 억제율은 FTPO 92.39·90.15·83.40%, DPO 82.00·80.64·81.44%입니다. writing quality(baseline 67.80)는 FTPO 68.93·67.31·67.49, DPO 62.98·58.24·54.61이고, 어휘 다양성은 FTPO 101.05·97.68·95.09, DPO 91.03·81.92·73.92입니다. MMLU(baseline 0.590)는 FTPO 0.559·0.565·0.592, GSM8K(0.888)는 0.876·0.880·0.889입니다. 토큰 금지는 8k에서 writing quality가 28/100으로 무너집니다(Figure 3, 그림에만 수치). DPO는 β=1.0이면 품질 손실이 1% 미만이지만 억제율이 74.7%입니다(App. E) | §6.1 "DPO fine-tuning on identical preference pairs", "freeze all layers except the last 5 and lm_head", Table 2, §6.2 "quality falling to 28 (out of 100) at 8k patterns", App. E Figure 8 "significantly impaired banlist suppression (74.7%)" |
| ⑤ 남은 한계 | 원문은 sampler가 처리량을 69~96% 떨어뜨리고, slop 목록이 도메인마다 다르며, Llama-3.3-70B는 열화에 민감해 lm_head만 학습했고 억제율이 66%에 그쳤고, 방언이나 소수 문체까지 억제될 위험이 있다고 적습니다. 향후 과제로 creative writing 밖 도메인과 사람 평가자의 품질 지표 재현을 남깁니다. 원문 구성에서 보이는 한계는 품질을 LLM judge(GPT-5, Sonnet-4)로만 쟀고, "not x, but y" 같은 문장 단위 slop은 사후 학습으로 지우기 어렵다고 원문이 적어 sampler로만 다루며, DPO 비교가 gemma-3-12b 하나뿐이라는 점입니다 | §7 "reduces throughput by 69-96%", "human-rater replication of quality metrics", App. K "this method of identifying slop is domain-specific", §6.3 "a weaker suppression rate of 66%", Ethics "unintended suppression of legitimate dialects, or minority styles", App. C "difficult to unlearn post hoc" |
| 다음 ① | 근거 없음. 목록의 어떤 원문도 Antislop 논문을 인용하지 않습니다. 2026 후보 Rubric Curriculum RL은 같은 저자의 slop-score 도구로 n-gram 반복률을 재 reward hacking 점검에 쓰지만(Table 5), 이는 도구를 재료로 쓴 것입니다 | 2611.06244 "Table 5 reports the n-gram repetition score from (Paech, 2025b)", 참고문헌 "Slop-score" |

### RubricHub (arXiv 2601.08430v2): ①⑤만, 논문 장은 14-preference-reward deck

| 박자 | 내용 | 원문 근거 |
|---|---|---|
| ① 문제 | 기존 rubric에는 세 병목이 있습니다. 수작업 전문가에 의존해 규모를 키우기 어렵고, 기존 데이터(RaR)는 전문 도메인에 갇혀 있으며, 기준이 거칠어 그럴듯한 답과 정말 좋은 답을 가르지 못하고 점수가 천장에 붙습니다. RaR 원본 rubric으로 학습하면 HealthBench 47.7입니다(Figure 5) | §1 "(i) Reliance on Manual Expertise", "(ii) Narrow Domain Breadth: Current datasets (Gunjal et al., 2025) are confined to specialized domains", "(iii) Low Discriminability ... creating ceiling effects in supervision signals" |
| ⑤ 남은 한계 | 원문(§7)은 순수 검증형 과제와 장기 agent 과제를 다루지 않고, 감점 기준(Pitfall)이 노이즈를 만들며 작은 grader는 신뢰도가 낮아 비싼 대형 grader에 기대야 하고, RuRL의 계산 비용과 지연이 크다고 적습니다. writing 관점에서 원문 구성에 보이는 한계는 Qwen3-14B-Base에 RuRL만 하면 CreateWritingV3가 62.9로 RuFT만 한 66.9보다 낮다는 점이고, 원문은 이를 따로 다루지 않습니다 | §7 "Domain Scope", "Incorporating Pitfalls introduces significant noise that degrades RL performance", "Efficiency", Table 1 Qwen3-14B-Base "+ RuFT" 66.9, "+ RuRL" 62.9 |
| 다음 ① | 근거 없음(한계를 문제로 삼은 뒤 논문 없음). 2026 후보 RISE-RL이 RubricHub를 학습 재료로 씁니다. RL에는 prompt-rubric 86,355쌍(Science 29,418, Health 29,681, Writing 17,444, Chat 9,812), SFT 기준선에는 공식 SFT 데이터 26,194쌍을 쓰고, grader gpt-oss-120b의 근거로 RubricHub를 인용합니다 | 2608.09123 §4 "we construct the training corpus from RubricHub (Li et al., 2026a)", Appendix "The complete reinforcement learning corpus contains 86,355 prompts", "We use gpt-oss-120b as the rubric grader" |

### LongPage, Towards Human-Level Book-Writing Capability (arXiv 2605.17064v2)

| 박자 | 내용 | 원문 근거 |
|---|---|---|
| ① 문제 | 앞 방법(Re3, DOC, 동적 계층 outline 같은 memory·retrieval·planning)은 장거리 일관성을 겨냥하지만, 일관성만으로는 사람다운 문학 품질이 나오지 않습니다. assistant 정렬을 거친 모델은 동기를 과하게 설명하고 갈등을 너무 직접 풀며, 소설에 필요한 기만·모호성·신뢰할 수 없는 화자를 피하도록 학습되었습니다. 원문은 앞 데이터 한계를 밝히지 않음(문제 대상은 합성 소설 데이터가 아니라 assistant 정렬). 수치로 잰 앞 실패도 없습니다 | §1 "Existing work on long-context generation largely approaches this problem through improved memory, retrieval, or planning", "consistency alone does not guarantee human-like creative writing quality", "frequently over-explain character motivations, resolve conflict too directly", Abstract "behaviors that assistant-tuned models are explicitly trained to avoid, particularly deception, moral ambiguity, and unreliable narration" |
| ② 핵심 통찰 | 공개 도서를 scene·chapter·book 단계로 점점 굵게 요약해 Planning Scaffold를 만들고 학습 때 이 방향을 뒤집으면, 정답은 사람이 쓴 원문 prose로 둔 채 책 한 권 규모의 생성을 학습할 수 있습니다 | Abstract "We then invert this hierarchy during training", "This formulation preserves human prose as the final supervised target while using intermediate summaries to make book-scale generation learnable" |
| ④ 근거 | 통제 비교 없음(scaffold 유무, 원문 prose 대 합성 prose, base 대비 비교가 모두 없음). headline: Ministral 3 14B Base를 약 6,000권 scaffold로 SFT한 모델(최대 길이 262,144)을 360개 prompt(original 240, fanfiction 120)의 첫 장으로 평가했고, Gemma4 31B 추출과 결정적 규칙으로 판정하는 7개 진단에서 GPT-5.5보다 모두 높습니다. Claude Opus 4.8은 3개 진단에서 더 높습니다. 격차가 가장 큰 진단은 Mystery remains unresolved(32.3% 대 GPT-5.5 7.2%, Opus 4.8 6.4%)와 Blocked goal(74.0% 대 25.3%, 51.4%)입니다. 부록 Table 2에서는 DeepSeek V4 Pro가 4개 진단에서 이 모델보다 높습니다 | §3.1 "We initialize from Ministral 3 14B Base", §4.1 "240 ask for original fiction and 120 ask for fanfiction", Appendix C "uses the Gemma4 31B model to extract structured, text-grounded features", §4.2 "our model outperforms GPT-5.5 on all seven benchmarks", Appendix B Table 2 |
| ⑤ 남은 한계 | 원문은 뒤 단계로 갈수록 prompt와 scaffold 준수가 약해진다고 적습니다(Prompt→Preview 93.7%, Preview→Plan 54.2%, Plan→첫 장 39.2%, Table 1. chapter 계획 준수는 1장 73.1%에서 마지막 평가 장 50.8%, Figure 5). 충분히 긴 생성은 복구되지 않는 반복 나선에 빠져 학습 길이까지 완결된 책을 쓰지 못하고, fanfiction 전이가 약하며, base에 남은 instruction 성향 때문에 실존 역사 인물을 불필요하게 넣습니다. 원문 구성에서 보이는 한계는 품질 평가가 첫 장뿐이고 사람 평가가 없으며 ablation이 없어 scaffold와 사람 prose 각각의 기여를 알 수 없다는 점입니다 | §6 "sufficiently long generations eventually enter an unrecoverable repetition spiral", "adherence to both the original prompt and the intermediate Planning Scaffold gradually weakened", §4.4 "ending at 50.8% for the final evaluated chapter", §6 "Transfer to fanfiction was noticeably weaker", §3.1 "inserts real historical figures", Appendix D.1 "Repetition-Failure Routing Dynamics" |
| 다음 ① | 근거 없음. 목록의 원문 가운데 LongPage를 인용하는 논문이 없습니다(LongPage가 가장 늦은 핵심 논문이고, 2026 후보 중 그 뒤에 나온 Multi-Genre, RISE-RL, CreativePreferences, Rubric Curriculum RL도 인용하지 않음) | "Book-Writing", "LongPage", "Pageshift" 검색 |

## 2. 계보 연결 설계

### 갈래

| 갈래 | 논문(시간순) | 이 갈래가 경쟁한 것 |
|---|---|---|
| 장문 출력 SFT | Suri → LongWriter | 긴 정답 출력을 어디서 얻는가(사람 장문에 역번역 지시 대 LLM 계획 기반 합성), 그 데이터로 출력 길이 상한을 얼마나 올리는가 |
| 정답 없는 글의 RL 보상 | Writing-Zero, Writing-RL, LongWriter-Zero (→ RaR → RubricHub, 14 deck 노드) | 기준 답안이 없는 글을 어떤 신호로 채점하는가(pairwise GenRM, 기준 답안 비교와 커리큘럼, 길이·품질·형식 RM, 프롬프트별 rubric) |
| 다양성과 slop | Diverse creative writing, Antislop | 품질을 유지하면서 출력 균질화와 상투어를 줄이는가(deviation 가중 선호, 단일 토큰 선호) |
| 사람 글과 계획 궤적 | VR-CLI, REER, LongPage | 사람이 쓴 글 y를 고정하고 그 글을 낳을 계획·사고를 무엇으로 얻는가(perplexity 개선 보상, perplexity 최소화 탐색, 계층 요약 역추출) |

Suri는 사람 장문을 정답으로 쓰므로 장문 출력 SFT 갈래에 두고 노드에 "사람 글" 표시를 붙입니다. 사람 글과 계획 궤적 갈래의 세 논문은 서로 인용하지 않습니다. VR-CLI의 보상(계획이 있을 때 실제 다음 장의 perplexity 감소율)과 REER의 탐색 목적(PPL(y\|x,z) 최소화)은 같은 식이지만 REER는 VR-CLI를 인용하지 않고, LongPage는 셋 중 누구도 인용하지 않습니다. 그래서 이 갈래는 화살표 없이 병렬 노드로 그리고, 갈래 이름 아래에 "같은 발상(사람 글의 likelihood로 계획을 평가), 서로 인용 없음"을 적습니다. RaR과 RubricHub는 writing 논문을 인용하지 않고 ①이 RLVR의 영역 한계에서 오므로, RL 보상 갈래 안에서 따로 시작하는 줄로 그리고 출발 노드에 외부 출처 라벨을 답니다. 다양성과 slop 갈래의 두 논문도 서로 인용하지 않습니다.

### 화살표

판정 기준은 뒤 논문의 원문 ①이 앞 논문의 ⑤를 이어받는지입니다. "원문 인용"은 뒤 논문이 앞 논문을 본문에서 인용하는지입니다. 핵심 논문 사이에 연결 4개, 부분 연결 2개, 재료(점선) 1개로 7개를 그리고, 판정이 약한 2개는 빼자고 권합니다.

| # | 화살표 | 판정 | 원문 인용 | 뒤 논문 ①의 실제 출처 | 제안 라벨 |
|---|---|---|---|---|---|
| 1 | Suri → LongWriter | 부분 연결 | 있음(§4.3.1 기준선, §4.3.2 역번역 비교) | LongWriter ①의 주된 출처는 기존 모델 8개를 잰 probing과 SFT 데이터 길이 통제 실험(외부)입니다. Suri는 "장문 정렬의 유일한 선행"이자 같은 조건에서 실패한 대안(역번역 S_l 44.8)으로 쓰이고, 실패 원인으로 Suri ⑤에 없는 "역번역 지시와 실제 요청의 불일치"를 듭니다 | "역번역 지시가 실제 요청과 어긋남 · S_l 44.8(LongWriter 재현)" |
| 2 | LongWriter → LongWriter-Zero | 연결 | 있음(Abstract, §1, §3.3 SFT 비교) | 같은 연구 그룹 후속으로, ①이 LongWriter ⑤(정답이 GPT-4o 출력이라 teacher 상한, AgentWrite 반복)를 "합성 SFT는 품질이 기성 모델에 묶이고 구조가 단조롭다"로 받고, 같은 base에서 LongWriter-6K SFT와 RL을 비교합니다 | "합성 SFT의 teacher 상한 · 단조로운 구조" |
| 3 | LongWriter → Writing-RL | 연결 | 있음(§1, §4.1 데이터 원천) | Writing-RL ①의 "모방 학습은 teacher가 정한 상한을 넘지 못해 data saturation"이 LongWriter ⑤(teacher 상한)를 받고, SFT 12k → 24k에서 82.17 → 82.00으로 수치화합니다 | "SFT 모방의 상한 · 12k→24k에서 82.17→82.00" |
| 4 | Suri → Writing-RL | 연결 | 있음(§1) | Writing-RL ①이 Suri식 사람 글 사용의 저작권 문제와 "사람 전문가가 정하는 상한"을 지목합니다. 3번과 합류로 그립니다 | "사람 글의 저작권 · 모방 상한" |
| 5 | LongWriter-Zero → Writing-RL | 부분 연결 | 있음(v2 §1, §2. v1에는 없음) | Writing-RL v2가 "정적 RM이 정책 발전에 적응 못함"을 ①에 더했지만, v1(2025-06-06)이 LongWriter-Zero(2025-06-23)보다 먼저 나와 v1의 ①은 SFT 포화에서만 옵니다. 시간 역방향이라 실선 대신 점선으로 그리고 "v2 추가 인용"을 적습니다 | "정적 RM이 정책 발전에 적응 못함(v2에서 추가)" |
| 6 | RaR → RubricHub | 연결 | 있음(§1, §5) | RubricHub ①의 "기존 rubric 데이터는 전문 도메인에 갇힘"이 RaR ⑤(의학·과학만)를 받고, Writing 15.9%를 포함한 rubric으로 넓힙니다. 14 deck 노드이므로 이 deck에서는 이름만 둡니다 | "의학·과학 rubric뿐 · writing 없음" |
| 7 | LongWriter ⇢ REER | 재료(점선) | 있음(데이터 원천 LongWriter6K, 기준선 LongWriter-8B) | REER ①은 RL 보상 부재와 distillation 비용(외부)에서 오고, LongWriter의 한계를 문제로 삼지 않습니다 | "LongWriter6K를 query 원천으로" |
| 생략 권장 | Writing-Zero → REER | 연결 약함 | 있음(§4 관련 연구 한 줄) | REER는 Writing-Zero의 "데이터 비공개"만 짚고, 자기 ①(RL 보상 모델을 만들기 어려움)의 근거로 Writing-Zero의 실험 결과를 쓰지 않습니다 | 화살표 대신 REER 변화 장 해설에 "Writing-Zero는 RM 데이터 비공개" 한 줄 |
| 생략 권장 | Diverse creative writing → Antislop | 연결 없음 | 없음 | Antislop ①은 토큰 금지와 DPO의 실패 양상(외부)에서 오고, 두 논문은 서로 인용하지 않습니다. 같은 갈래에 병렬 노드로 둡니다 | 화살표 없음 |

화살표가 들어오지 않는 출발 노드에는 ①의 출처 라벨을 붙입니다. Suri는 "다중 제약 + 장문 데이터 부재, 장문 선호 판단의 비용(외부: Alpaca, Dolomites, LongForm)"입니다. Writing-Zero는 "scalar RM의 over-explanation·길이 hacking(외부: RLHF RM)"입니다. RaR은 "RLVR은 수학·코드만, 선호 RM은 겉 특징 과적합(외부)"입니다. Diverse creative writing은 "post-training이 다양성을 낮춤, DivPO의 품질·다양성 trade-off(외부)"이고, Antislop은 "토큰 금지의 부수 피해, DPO의 다양성 붕괴(외부)"입니다. VR-CLI는 "이야기에는 RL 보상 신호가 없음(외부)", REER는 "열린 생성의 RL 보상 부재와 distillation 비용(외부)", LongPage는 "assistant 정렬 문체, 일관성 위주 계획 연구(외부: Re3, DOC)"입니다.

2026 후보로 이어지는 화살표는 "남은 문제" 장에서만 씁니다. LongWriter-Zero → POLARIS는 연결입니다(POLARIS ①의 묶음 인용과 부록 G.1 진단, 라벨은 "길이 보상의 반복 병리 · 줄 58%가 그대로 반복"). RaR → Rubric Curriculum RL은 연결입니다(라벨은 "creative writing에서 rubric 보상 hacking · 승률 55~65%에서 포화"). RaR → RISE-RL은 연결입니다(라벨은 "criterion 점수를 scalar로 합쳐 진단 정보 손실"). RubricHub ⇢ RISE-RL은 재료 점선입니다(86,355쌍). Writing-Zero·Writing-RL → POLARIS는 부분 연결입니다(묶음 인용, 라벨은 "custom RM·특화 base 의존"). Writing-Zero → Rubric Curriculum RL은 부분 연결입니다(대비 대상, 라벨은 "별도 pairwise RM에 사람 선호 데이터와 teacher 필요"). REER ⇢ DPWriter는 재료 점선입니다(cold-start 데이터, 기준선). Diverse creative writing → DPWriter는 화살표 없이 남은 문제 장에서 "같은 다양성 축, 관련 연구 한 줄 인용"으로 적습니다. COIG-Writer는 핵심 12편을 하나도 인용하지 않으므로 REER 옆에 "같은 역추출 발상, 인용 없음"으로 둡니다. CreativePreferences는 RaR을 LLM-judge 보상의 한 예로 묶어 인용할 뿐이라 화살표 없이 "rubric으로 표현되지 않는 암묵적 선호(외부 출처)"를 답니다.

## 3. 통념을 뒤집은 논문

### LongWriter, 출력 길이는 SFT 데이터가 정한다: 단독 장 추천

- 통념: 긴 입력을 처리하는 long context 모델이면 긴 출력도 쓸 수 있고, 출력이 짧은 것은 모델 능력이나 생성 설정의 문제입니다. LongWriter는 100K 입력을 다루는 모델 8개가 모두 약 2k words에서 멈춘다는 관찰로 이 통념을 세웁니다(2408.07055 Abstract, §2 Fig. 1).
- 반례와 조건: 같은 GLM-4-9B를 출력 500/1,000/2,000 words 이하로 거른 SFT 데이터로 학습하면 최대 출력이 약 600/900/1,800 words로 데이터 상한을 따라갑니다(§2 Fig. 2). 같은 base, 같은 일반 SFT 180k에서 LongWriter-6k만 빼면 [4k,20k) 요구에서 S_l이 80.3에서 0이 됩니다(Table 4). 6k를 넣어도 응답을 더 길게 만드는 편향은 생기지 않습니다(§4.3.2).
- 단서: 통제 실험은 GLM-4-9B 하나이고, 품질 S_q는 GPT-4o judge입니다. 출력 상한은 20k words에서 다시 막히는데 원문은 그 원인을 20k 이상 데이터 부족(100건 미만)으로 돌려, 같은 통찰의 연장선입니다. 이 장은 "데이터를 늘리면 된다"가 아니라 "출력 길이 상한은 SFT 데이터 길이 분포가 정한다"로 씁니다.
- 제안 제목: "통념: long context 모델이면 긴 글도 쓴다 → LongWriter: 같은 GLM-4-9B에서 SFT 출력 상한 500/1,000/2,000 words가 최대 출력 600/900/1,800 words를 정함"

### Antislop, slop 억제와 품질 유지: 조건부

- 통념: slop(상투어)을 억제하면 글 품질이나 어휘 다양성이 떨어집니다. 원문은 토큰 금지의 부수 피해와 DPO의 다양성 붕괴를 근거로 듭니다(2510.15061 §1, §2).
- 원문 확인: 같은 gemma-3-12b, 같은 선호 쌍에서 FTPO는 2k banlist 억제율 92.39%에 writing quality 68.93(baseline 67.80), 어휘 다양성 101.05이고, DPO는 82.00%, 62.98, 91.03입니다(Table 2). 같은 데이터로 학습 방법만 바꾼 통제 비교라 "억제 자체가 품질을 해친다"가 아니라 "억제 방법이 품질을 해친다"는 반례가 됩니다.
- 조건부로 둔 이유: 품질은 LLM judge로만 쟀고 사람 평가는 향후 과제입니다. FTPO도 2k에서 MMLU가 0.590에서 0.559로, longform이 51.3에서 47.5로 떨어지고, 8k에서는 억제율 83.40%, 다양성 95.09입니다. logit MSE 정규화를 끄면 품질이 71% 떨어지고(App. D), Llama-3.3-70B는 억제율을 66%로 낮춰야 품질을 지켰습니다(§6.3). 문장 단위 slop은 학습으로 지우지 못합니다.
- 받는 조건: 단독 장을 둔다면 제목 범위를 "단어·n-gram slop, banlist 4k 이하, LLM judge 기준"으로 한정하고 DPO 열을 같은 화면에 둡니다. 받지 않으면 Antislop 구축 장 ④에 Table 2의 2k 열만 둡니다.
- 제안 제목: "통념: slop을 억제하면 품질이 떨어진다 → Antislop: 같은 선호 쌍에서 DPO는 품질 67.80→62.98, FTPO는 68.93 (gemma-3-12b, 2k banlist, LLM judge)"

### Diverse creative writing, 다양성 가중 선호 학습이 품질을 해치지 않음: 조건부

- 통념: 출력 다양성과 품질은 trade-off이고, post-training으로 품질을 올리면 다양성이 떨어집니다. 원문은 DivPO도 이 trade-off를 남겼다고 적습니다(2503.17126 §2).
- 원문 확인: 같은 기저·같은 데이터에서 deviation 가중만 바꾼 사람 평가에서 DDPO-both 대 DPO는 다양성 62% 대 26%(p&lt;0.001), 품질 50% 대 34%(p&gt;0.1)입니다(Table 2). 품질이 떨어지지 않았다는 근거는 되지만 품질 우위는 유의하지 않습니다.
- 조건부로 둔 이유: 원문 안에 반례 설정이 셋 있습니다. Llama DDPO-sem과 Mistral DDPO-sty는 DPO보다 품질이 낮고(§5.2), 프롬프트당 응답이 4개 이하이면 DDPO-both의 품질이 떨어지며(§7), 품질을 회복하는 보정은 다양성 상승폭을 줄입니다. 품질 지표 reddit-reward는 ρ=0.51인 RM이고, 사람 평가는 저자 5명이 요약본으로 한 50건입니다. 자동 지표 수치는 그림에만 있습니다.
- 받는 조건: 단독 장을 둔다면 제목에 "프롬프트당 사람 응답이 여러 개일 때, semantic과 style deviation을 함께 쓸 때"를 명시합니다. 받지 않으면 구축 장 ④에 Table 2 한 줄과 응답 수 단서를 둡니다.
- 제안 제목: "통념: 다양성을 올리면 품질을 잃는다 → Diverse creative writing: 같은 Llama-3.1-8B·같은 데이터에서 다양성 62% 대 26%, 품질 50% 대 34%(유의하지 않음, 프롬프트당 응답 5개 이상)"

### Writing-Zero, 정답 없는 글쓰기도 검증 가능 보상처럼: 조건부

- 통념: 정답이 없는 글쓰기는 RLVR처럼 이진 검증 보상을 줄 수 없고, scalar 선호 점수로 보상하면 길이·해명 hacking을 피하기 어렵습니다(2506.00103 Abstract, §1).
- 원문 확인: 같은 Qwen3-32B-Base에서 GenRM + BRPO는 ScalarRM + GRPO 대비 해명 길이 417 → 58, 응답 길이 1872 → 1292이고(Table 3), 사내 Writing Testset이 2.83 → 3.84입니다(Table 2).
- 조건부로 둔 이유: 보상 모델과 알고리즘을 함께 바꿔 효과를 분리할 수 없습니다. 이기는 근거가 사내 211문항과 사내 Eval RM이고, 공개 WritingBench에서는 8.29로 Qwen3-32B-Instruct 8.64보다 낮습니다(scalar 쪽 8.87은 원문이 hacking으로 보고 취소선). 사람 평가는 SFT를 거친 Writing-R1에만 했고, GenRM 정확도는 사내 scalar RM보다 낮으며(Table 1), 데이터는 비공개 중국어 사내 데이터입니다.
- 받는 조건: 단독 장을 둔다면 제목에 "hacking 지표 기준"을 명시하고 WritingBench 열을 함께 둡니다. 받지 않으면 Writing-Zero 구축 장 ④에 Table 3 한 줄을 둡니다.
- 제안 제목: "통념: 정답 없는 글은 scalar 점수로만 보상할 수 있고 hacking을 못 피한다 → Writing-Zero: pairwise 승패 ±1 보상으로 해명 길이 417→58 (Qwen3-32B-Base, 사내 test set, 공개 WritingBench에서는 뒤짐)"

### LongWriter-Zero, SFT 데이터 없이 RL만으로 초장문: 조건부

- 통념: 초장문 글쓰기는 초장문 SFT 데이터로 가르쳐야 합니다. LongWriter가 이 통념의 근거이고, LongWriter-Zero 원문이 이를 직접 반박 대상으로 세웁니다(2506.18841 Abstract).
- 원문 확인: 같은 Qwen2.5-32B base에서 ShareGPT + LongWriter-6K SFT는 Arena-Write Elo 964, SFT 없는 RL(think)은 1221입니다(§3.3, 부록 Table 4). think를 빼면 668로 떨어집니다(Table 1).
- 조건부로 둔 이유: 같은 base의 WritingBench는 SFT 8.08, RL 8.12로 거의 같고, 큰 차이는 30B 토큰 continual pretraining에서 나옵니다(8.12 → 8.69). SFT와 RL의 prompt 데이터가 다르고 RL 쪽만 think prompt를 씁니다. Arena-Write는 자체 100문항이고 judge가 Writing RM과 같은 Qwen2.5-72B backbone입니다. Writing RM은 사람 라벨 선호 데이터로 학습했습니다. 뒤 논문 POLARIS는 이 모델의 출력에서 줄 58% 반복을 보고합니다(2606.04095 G.1).
- 받는 조건: 단독 장을 둔다면 Elo와 WritingBench를 나란히 두고 CPT 행을 함께 둡니다. 받지 않으면 LongWriter-Zero 구축 장 ④에 SFT 964 대 RL 1221과 WritingBench 8.08 대 8.12를 함께 둡니다.
- 제안 제목: "통념: 초장문은 초장문 SFT 데이터로 → LongWriter-Zero: 같은 Qwen2.5-32B에서 RL만으로 Arena-Write 964→1221 (WritingBench는 8.08 대 8.12로 비슷, 자체 benchmark)"

### 후보에서 뺀 것

- Writing-RL의 "너무 강한 기준 답안은 해롭다"(Qwen-Plus 86.98 대 최고 답안 82.51, 2506.05760 Table 8)는 "강한 teacher가 낫다"는 통념의 반례로 읽을 수 있지만, 원문은 이를 커리큘럼의 근거로 쓰고 통념으로 세우지 않습니다. 단일 모델 결과라 Writing-RL 구축 장 ④에 한 줄 둡니다.
- REER의 "RL·distillation 없이 사고 궤적"은 궤적 없는 SFT 대조군이 없어 통념을 뒤집는 근거가 되지 않습니다(2509.06160 Table 2). 탐색 유무 통제(z^(0) 대 탐색 후)는 REER 구축 장 ④에 둡니다.
- VR-CLI의 "SFT보다 RL"(선호 90.0%)은 학습 1,004건의 low-resource 조건이고 원문 스스로 SFT 약세를 데이터 크기로 돌립니다(2503.22828 §8). VR-CLI 구축 장 ④에 둡니다.
- LongPage의 "14B가 GPT-5.5보다 높다"는 통제 비교가 없고 자체 진단 7개의 첫 장 결과입니다. 구축 장 ④에 "통제 비교 없음"과 함께 둡니다.

## 4. 조사 파일과 어긋난 서술

[조사 파일](../../research/12-writing.md)의 줄 번호 기준입니다. 원문과 다른 서술 23곳, 원문 본문에 있는데 미확인으로 둔 서술 5곳으로 모두 28곳입니다. 2차 조사 때 고친 LongWriter-Zero 서술은 32줄과 145줄에서 어긋나고, GLM-5 서술은 144줄 한 곳이 원문보다 강하며, DeepSeek-V4 서술은 원문과 맞습니다(이 절 끝 문단).

원문과 다른 서술:

1. 26줄: Suri의 앞 데이터 한계를 "장문 지시 데이터의 정답 출력을 LLM이 만듦"이라 적습니다. 원문은 단순 지시와 짧은 응답, 다중 제약과 장문을 함께 갖춘 데이터의 부재, 장문 선호 판단의 비용을 듭니다(2406.19371 §1, §2 Table 1). 사람 글을 고른 이유는 비용입니다(§2.1 "requires significant cost"). 20K 중 학습에 쓴 것은 10K입니다(§2.1 "10K/5K/5K split").
2. 28줄, 60줄: 2503.17126의 "학습 쌍 421,330건"은 응답 수입니다(Table 3 "Total R", §5.1). 쌍은 각 응답이 한 번씩만 나오도록 묶었고 쌍 수는 원문에 없습니다(App. A.2 "make each instance appear once").
3. 29줄: VR-CLI의 앞 한계 중 "장편 생성 보상은 judge 의존"은 원문에 없습니다. 원문은 RL에 필요한 라벨 데이터나 reward model이 이야기에는 없어 기존 연구가 RL을 피하고 프롬프팅 파이프라인을 썼다고 적습니다(2503.22828 §1 "Most current work on story generation has therefore avoided RL"). 보상도 "likelihood를 얼마나 올리는지"보다 정확히는 고정 생성기에서 per-token perplexity 감소율을 구간화한 값입니다(Eq. 4, Eq. 7).
4. 65줄: VR-CLI가 "라벨 없는 책 데이터를 그대로" 보상으로 바꾼다고 적습니다. story information은 SuperSummary의 사람이 쓴 장 요약을 Llama 3.3 70B로 다시 요약해 만들고, 인물 카드도 Llama가 생성한 뒤 entailment로 거릅니다(§4, §4.1).
5. 68줄: VR-CLI를 POLARIS human-reference injection과 GLM-5 전문가 anchor의 "원형"이라 적습니다. POLARIS는 VR-CLI를 "complementary"로만 인용하고(2606.04095 §3.2 각주), GLM-5는 인용하지 않습니다.
6. 30줄: Writing-Zero 규모를 "writing pair 약 30K(vault 노트 기준)"라 적습니다. 30K는 필터 전이고 GenRM 학습에 쓴 것은 약 10K이며, 원문에 있으므로 vault 노트 표기가 필요 없습니다(2506.00103 §3.1.1 "approximately 10K original writing pairs").
7. 32줄, 145줄: LongWriter-Zero를 "base 모델에서 ... RL만으로", "RL 전용 writing recipe"라 적습니다. 최종 모델은 Qwen2.5-32B에 30B 토큰 continual pretraining 뒤 150 step RL이고(2506.18841 §3.1), 큰 차이 일부가 CPT에서 옵니다(Table 1 8.12 → 8.69). 84줄에는 CPT가 적혀 있어 표와 채택 현황만 고치면 됩니다. 8,605건과 query 최대 45.1k자, "입력 길이 제한 없음"은 원문에 없고 [20] 카드에만 근거합니다.
8. 35줄: Antislop 규모 칸의 "억제 패턴 8,000개 이상"은 FTPO 학습 데이터가 아니라 Antislop Sampler의 banlist 크기입니다(2510.15061 Abstract "The Antislop Sampler successfully suppresses 8,000+ patterns"). FTPO는 8k banlist에서 억제율 83.40%입니다(Table 2).
9. 37줄: LongPage의 앞 한계를 "합성 소설 데이터는 ... 못 배움"이라 적습니다. 원문의 문제 대상은 합성 데이터가 아니라 assistant 정렬 모델입니다(2605.17064 Abstract "behaviors that assistant-tuned models are explicitly trained to avoid", §1).
10. 55줄: LongWriter를 "데이터 단계의 자동 품질 검증보다 ... 결과를 평가"라 적습니다. 원문에는 데이터 단계 필터가 있습니다. GPT-4o로 장문 요구 지시를 고르고, 규칙으로 유해·스크래핑 지시를 거르고, 사람이 95% 이상이 수천 단어를 요구함을 확인했으며, 너무 짧거나 깨진 출력 약 0.2%를 지웠습니다(2408.07055 §4.1).
11. 62줄: 다양성 가중 방식이 "RISE-RL 등에서 ... 이어집니다"라 적습니다. RISE-RL은 2503.17126을 인용하지 않습니다(2608.09123 참고문헌 검색). 이 논문을 인용하는 곳은 DPWriter 관련 연구 한 줄뿐입니다.
12. 74줄: "Rubric Curriculum RL도 pairwise 선호를 rubric curriculum과 결합"이라 적어 계승처럼 읽힙니다. Rubric Curriculum RL은 Writing-Zero를 "사람 선호 데이터와 teacher가 필요한 별도 pairwise RM"으로 대비합니다(2611.06244 부록 A.5).
13. 77~78줄: Writing-RL 기준 답안 목록에 초기 정책 응답이 빠졌고(§3.3 "we deliberately include the response from the initial policy model"), 선택 단계의 pointwise 채점은 Qwen-Plus가 아니라 WritingBench fine-tuned critic이 합니다(2506.05760 §4.1).
14. 92줄: "2026년 writing RL 논문(Writer-R1, RISE-RL, POLARIS)이 이 형식(프롬프트별 rubric)을 씁니다"에서 POLARIS가 틀립니다. POLARIS는 모든 prompt에 같은 Story Quality rubric(16 core + 2 catch-all 차원)을 쓰고 RaR을 인용하지 않습니다(2606.04095 §1).
15. 97줄: REER의 역추출 방향이 "LongPage의 scaffold 역추출로 이어집니다"라 적습니다. LongPage는 REER를 인용하지 않고 계보로 Re3, DOC, Plan-and-Write 같은 계층적 이야기 생성을 듭니다(2605.17064 §1, 참고문헌). 같은 발상의 병행 연구로 쓰고 계보도에 인용 화살표를 그리지 않습니다.
16. 7줄: "공개 recipe의 표준 구성은 계획·추론 궤적이 붙은 SFT 데이터로 시작하고 ... GRPO"를 [7][15][16]이 뒷받침하지 않습니다. REER는 RL 없이 SFT만 다루고, CreativePreferences는 선호 측정 논문이며, Rubric Curriculum RL은 SFT 없이 Qwen3-4B에서 바로 RL을 합니다(2611.06244 Abstract "without new data, human annotations, or stronger teacher models"). POLARIS와 RISE-RL도 SFT를 기준선으로만 둡니다. SFT 후 rubric·judge RL 구성은 Writer-R1(SFT 15K, RL 약 4K)과 DPWriter(cold-start 43K 후 GRPO)에서 확인됩니다.
17. 144줄: GLM-5의 role-play 필터 기준을 "chat에는 적용하지 않고"라 적습니다. 원문은 필터 기준을 role-play 문장에만 적었을 뿐 chat에 적용하지 않는다는 문장은 없고, General Chat은 "GLM-4.5 대비" 더 논리적이고 간결하게 최적화한다고 적습니다(2602.15763 §3.1). General RL은 §3.4라서 참고문헌 [21]에 절 번호를 넣습니다.
18. 146줄: "2026년 논문들은 Qwen3.5 계열을 기저 또는 rubric judge로 씁니다"는 POLARIS에만 맞습니다. DPWriter(Qwen3-4B-Base), RISE-RL(Qwen3-4B/14B, grader gpt-oss-120b), Rubric Curriculum RL(Qwen3-4B), Writer-R1(Qwen3-4B/8B), Multi-Genre(Qwen3-8B)는 Qwen3 계열입니다.
19. 147줄: 공통 평가 대상의 예로 Writer-R1을 듭니다. Writer-R1은 WritingBench와 HelloBench를 쓰고 EQ-Bench를 쓰지 않습니다(2603.15061). POLARIS는 WritingBench의 영어 D4 부분집합과 버전 미표기 EQ-Bench Creative를 씁니다. 두 benchmark를 모두 쓰는 예는 RISE-RL과 DPWriter입니다.
20. 121줄: COIG-Writer의 "최소 1:12 비율로 섞어야 안정"에서 1:12는 실험한 비율의 상한입니다(2510.14763 Table 1, 1:1.2~1:12). 원문은 이를 "critical threshold"로 해석하지만 더 높은 비율은 실험하지 않았습니다.
21. 123줄: Multi-Genre의 "사람이 직접 고른 장르 속성"은 GPT-5가 속성 목록을 추출하고 사람이 검토·정제한 것입니다(2608.13947 §2 Step 2 "prompt GPT-5 ... to extract structured attribute lists", "manually reviewed and refined"). "처음 정면으로 다룹니다"는 원문에 없는 주장입니다.
22. 124줄: RISE-RL이 "rubric RL의 정체를 풀고"라 적습니다. 원문의 문제 설정은 criterion 정보를 scalar로 합쳐 잃는 것과 제한된 on-policy 탐색이고(2608.09123 Abstract), plateau는 유도를 떼는 시점을 고를 때만 나옵니다(§3). 6.0점은 Qwen3-14B 결과입니다.
23. 125줄: CreativePreferences의 "7개 창작 도메인"은 수학, 코딩, 법률, 학계, 저널리즘, creative writing, 유머이고(2610.03025 §1 각주 1), writing 도메인은 하나입니다. 3억 1,700만 건 중 개별 기록 판단은 1,600만 건이고 나머지는 투표·engagement 합계입니다(부록).

원문 본문에 있는데 미확인으로 둔 서술:

24. 49줄: Suri의 검증/필터를 미확인으로 둡니다. RedPajama 품질 신호 필터와 뉴스·종교 문서 다운샘플링(2406.19371 Appendix A, Table 7·8), Books3 메타데이터 정규식 제거(§2.1), 망가뜨린 제약 50개 수동 검토(§2.2 각주 6), 역번역 지시 사람 검증 30쌍(제약 87% 완전 충족, §2.3)이 원문에 있습니다.
25. 29줄, 67줄, 154줄(미확인 4): VR-CLI 필터와 규모를 미확인으로 둡니다. 책 30권(22/4/4), 장 단위 1,004/162/181건, 장 길이 200~5,000 words 필터와 처음·마지막 두 장 제외(A.4), 장르·속편 제외 기준(A.1), 인물 카드 entailment 필터(A.3)가 원문에 있습니다(2503.22828 §4.2, Table 6).
26. 73줄: Writing-Zero의 scalar RM 필터를 "vault 노트 기준"으로 둡니다. 원문 §3.1.1이 200K 전체로 학습한 scalar RM으로 chosen 보상이 높고 차이가 큰 쌍을 남긴다고 적습니다("higher chosen response reward and a larger reward gap").
27. 115줄, 152줄(미확인 2): LongPage의 반복 한계를 원문에서 확인하지 못했다고 둡니다. §6 "sufficiently long generations eventually enter an unrecoverable repetition spiral"과 Appendix D.1 "Repetition-Failure Routing Dynamics"에 있습니다.
28. 151줄(미확인 1): Antislop FTPO 학습 데이터 규모를 미확인으로 둡니다. 본문에 주 실험 쌍 수는 없지만, App. M의 gemma-3-12b 2k 설정에 `generation_max_prompts: 2000`, `finetune_max_train_examples: 12000`이 있고 App. D ablation은 "FTPO on 10k samples"입니다. deck에는 "학습 예시 상한 12,000(설정 파일)"으로 씁니다.

원문과 다르지는 않지만 deck에서 단서를 붙일 곳도 적습니다. 73줄의 Writing-Zero "SFT 없이 ... 개선되고 hacking에 강하다"는 사내 Testset 기준이고 공개 WritingBench에서는 8.29로 Instruct 8.64보다 낮습니다(Table 2). 85줄의 LongWriter-Zero "100B 이상 모델을 앞섬"은 WritingBench에서 Qwen3-235B 대비 0.01 차이이고 Literature &amp; Art에서는 뒤지며 Arena-Write는 자체 benchmark입니다. 103줄의 Antislop "유지"는 banlist 4k 이하 기준이고 2k에서 MMLU가 3.1pt 떨어집니다. 115줄의 LongPage는 DeepSeek V4 Pro가 4개 진단에서 더 높다는 점을 함께 씁니다(Appendix B Table 2). 96줄의 "20,000은 궤적 수"는 §3.1과 맞지만 §2.3.2는 "20,000 query-solution pairs"라 적어 원문 안에서 수치가 어긋납니다. 98줄과 121줄의 COIG-Writer "같은 역추출 축"은 분류 판단으로는 맞지만 COIG-Writer는 REER를 인용하지 않습니다. 원문으로 확인할 수 없는 서술은 47줄 Suri "EMNLP 2024 Findings", 86줄 LongWriter-Zero "ICLR 2026 채택"(원문에 문구 없음, Rubric Curriculum RL·POLARIS·Writer-R1 참고문헌이 ICLR로 표기), 126줄 Rubric Curriculum RL "ICML 2026", 110줄 RubricHub GitHub 공개, 114줄 LongPage의 6,067권과 라이선스(카드 [11] 출처라 유지 가능)입니다. 104줄의 "slop은 2026년 ... 별개로 관리하는 축"은 근거가 Rubric Curriculum RL의 slop-score 한 곳뿐이라 약합니다.

LongWriter-Zero 재확인: 84줄의 30B 토큰 CPT, 세 보상 모델, WildChat-1M(영어)·LMSYS-Chat-1M(중국어)와 QwQ-32B 필터, 최대 출력 14,000 토큰은 원문 §2.1, §2.2, §3.1과 맞습니다(QwQ 필터 prompt는 A.2에서 0~300단어도 허용해 본문 서술보다 느슨함). 어긋나는 곳은 위 7번입니다. GLM-5 재확인: 144줄의 role-play 필터 다섯 기준, General RL의 rule·ORM·GRM hybrid reward와 대상 과제(writing, role-play, 번역 등), 전문가 응답을 "stylistic and qualitative anchors"로 넣는 이유("model-like" 패턴)는 2602.15763 §3.1, §3.4와 맞습니다. 어긋나는 곳은 위 17번입니다. DeepSeek-V4 재확인: 143줄의 scalar RM 대신 rubric-guided RL 데이터와 GRM, actor가 GRM 역할을 하도록 GRM에도 RL 적용, writing 특정 데이터 서술 없음, specialist(SFT → GRPO)를 on-policy distillation으로 합침, 중국어 functional writing 승률 62.7%와 creative writing 글 품질 승률 77.5%는 2606.19348 §5.1, §5.1.1, §5.4.1(Table 12·13)과 맞습니다. 보충할 점은 GRM 서술이 §5.1.1 안에 있고, creative writing의 instruction following 승률은 60.0%라는 점입니다. Kimi K2(141줄)도 2507.20534 §3.2.2와 맞고, critic이 pairwise로 순위를 매기며 SFT 단계에서 초기화한다는 점을 보충할 수 있습니다.

## 5. 장 구성 제안

논문 장은 시간순이고, 계보도의 갈래 색으로 구분합니다. 각 논문의 첫 장(변화 장)에 ①②, 마지막 장(구축 장)에 ④⑤를 둡니다. 구축 장 제목은 "막힌 점 → 바꾼 것 → 통제 비교 결과"로 씁니다. RaR과 RubricHub는 논문 장 없이 계보도 노드와 요약표에 이름만 둡니다.

| 순서 | 장 | 화면에 둘 핵심 |
|---|---|---|
| 1 | 표지 | |
| 2 | 결론 | 2024 장문 출력 SFT(사람 장문 역번역, 계획 기반 합성) → 2025 상반기 다양성 선호와 사람 글 likelihood 보상 → 2025 중반 정답 없는 글의 RL 보상(pairwise GenRM, 기준 답안 커리큘럼, 길이·품질·형식 RM) → 2025 하반기 이후 프롬프트별 rubric(14 deck), 사고 궤적 역추출, slop 억제 → 2026 책 단위 사람 prose. 사람 글과 계획 궤적 갈래는 같은 발상인데 서로 인용하지 않는다는 점 |
| 3~5 | 동기 3장 | 어려움마다 한 장: 긴 글의 정답을 어디서 얻나(→ Suri, LongWriter, LongPage), 정답 없는 글에 어떻게 보상하나(→ VR-CLI, Writing-Zero, Writing-RL, LongWriter-Zero, RaR), 품질만 올리면 왜 균질해지고 상투어가 늘어나나(→ Diverse creative writing, Antislop, LongWriter-Zero hacking) |
| 6 | 계보도 | 2절의 네 갈래와 화살표 7개, 출발 노드 출처 라벨, 사람 글과 계획 궤적 갈래의 "같은 발상, 인용 없음" 표시, RaR·RubricHub 노드(14 deck), Suri 노드 "사람 글" 표시 |
| 7~8 | 차별점 축 2장 | 데이터 쪽(출력 길이, 사람 글 근거, 계획·추론 궤적), 학습 쪽(보상 형식, 다양성과 slop) |
| 9 | Suri 변화 장 | 다중 제약 + 장문 데이터 부재 → 사람 장문 + GPT-4-turbo 역번역 지시 + 제약을 뒤집은 지시(I-ORPO) |
| 10 | Suri 구축 장 | "선호 판단 없는 장문 → 같은 y의 x_w 대 x_l 대비 → 같은 10K에서 ranking accuracy SFT 81.2 대 I-ORPO 98.4(Mistral-7B)" · 제약 충족률은 67% 대 68%로 같음, 5,024 words에서 자름, 사람 글 대 LLM 출력 비교 없음 |
| 11 | LongWriter 변화 장 | 모델 8개 모두 약 2k words에서 멈춤 → AgentWrite 문단 계획 + 순차 생성. 왼쪽 샘플은 GLM-4 chat SFT의 짧은 출력 |
| 12 | LongWriter 구축 장 | "출력 상한 2k words → LongWriter-6k → 같은 GLM-4-9B에서 [4k,20k) S_l 0 대 80.3" · Suri식 역번역 S_l 44.8, GPT-4o teacher 상한, 20k 이상 데이터 100건 미만 |
| 13 | LongWriter 단독 장 | 3절 제목. 500/1,000/2,000 words 필터와 최대 출력 600/900/1,800 words 그림, "길이 편향은 생기지 않음" 한 줄 |
| 14 | Diverse creative writing 변화 장 | post-training의 다양성 하락, DivPO trade-off → winning 응답의 deviation을 DPO·ORPO 손실에 곱함 |
| 15 | Diverse creative writing 구축 장 | "품질 위주 post-training이 균질화 → deviation 가중 → 같은 Llama-3.1-8B에서 다양성 62% 대 26%, 품질 50% 대 34%(유의하지 않음)" · 응답 4개 이하면 품질 하락, reddit-reward ρ=0.51, 오프라인만 |
| 16 | VR-CLI 변화 장 | 이야기에는 RL 보상이 없음 → 다음 장 계획 + 고정 생성기의 perplexity 감소율 보상. 왼쪽 샘플은 책의 앞 장 요약과 실제 다음 장 |
| 17 | VR-CLI 구축 장 | "라벨·RM 없는 이야기 → 책 30권 1,004건 VR-CLI → 같은 Qwen2.5-7B에서 RL 대 SFT 선호 90.0%, 길이는 1,486.5 대 1,479.5 words" · 데이터 비공개, 다음 장 하나, 평가자 일치도 낮음 |
| 18 | Writing-Zero 변화 장 | scalar RM의 해명·길이 hacking → 원칙 기반 pairwise GenRM + 그룹 내 임시 기준(BRPO) |
| 19 | Writing-Zero 구축 장 | "scalar RM hacking → GenRM 약 10K 쌍 + BRPO → 같은 Qwen3-32B-Base에서 해명 길이 417 → 58" · 보상과 알고리즘이 함께 바뀜, 공개 WritingBench 8.29 대 Instruct 8.64, 데이터 비공개 |
| 20 | Writing-RL 변화 장 | SFT 12k → 24k 포화(82.17 → 82.00) → 학습 잠재력 선택 + 기준 답안 pairwise + 기준 답안 커리큘럼. 왼쪽 샘플은 LongWriter 학습셋 |
| 21 | Writing-RL 구축 장 | "SFT 모방 상한 → 약 3k RL 데이터 → 같은 SFT 모델에서 pointwise 84.50 대 pairwise 86.98, SFT 82.00 대 RL 84.49" · 너무 강한 기준은 82.51, Qwen-Plus judge 의존, 7B·14B만 |
| 22 | LongWriter-Zero 변화 장 | 합성 SFT의 teacher 상한 → base에서 길이·품질·형식 RM GRPO + think 단계. 왼쪽 샘플은 LongWriter-6k |
| 23 | LongWriter-Zero 구축 장 | "합성 SFT 의존 → RL만(CPT 30B 토큰 별도) → 같은 Qwen2.5-32B에서 Arena-Write SFT 964 대 RL 1221, WritingBench 8.08 대 8.12" · 반복·상투 첫 문장·keyword hacking, 자체 benchmark |
| 24 | REER 변화 장 | RL 보상 부재와 distillation 비용 → 좋은 글 y의 PPL(y\|x,z)를 낮추는 z 탐색. 왼쪽 샘플은 사고 없는 (x,y) 쌍(WritingPrompts, Gutenberg) |
| 25 | REER 구축 장 | "teacher 없이 사고 궤적이 필요 → DeepWriting-20K → 같은 Qwen3-8B-Base에서 탐색 전 궤적 83.20 대 탐색 후 91.28(LongBench-Write)" · 궤적 없는 대조군 없음, LLM judge만, 16,000·20,000 수치 불일치 |
| 26 | Antislop 변화 장 | 토큰 금지 부수 피해, DPO 다양성 붕괴 → 사람 글 대비 과다 패턴 목록 + 금지 위치의 단일 토큰 선호 쌍 + FTPO |
| 27 | Antislop 구축 장 | "억제하면 품질이 떨어짐 → 같은 선호 쌍에서 FTPO → 2k banlist 억제율 92.39%, writing quality 68.93 대 DPO 62.98(gemma-3-12b)" · LLM judge만, 문장 단위 slop 미해결, 70B 억제율 66% |
| 28 | LongPage 변화 장 | assistant 정렬 문체(기만·모호성 회피) → 공개 도서의 scene·chapter·book scaffold 역추출, 학습 때 방향 뒤집기. 왼쪽 샘플은 Gutenberg 원문 한 장 |
| 29 | LongPage 구축 장 | "assistant 문체 → 약 6,000권 scaffold SFT → 통제 비교 없음, 첫 장 7개 진단에서 GPT-5.5보다 모두 높음(Ministral 3 14B)" · 계획 준수 73.1% → 50.8%, 반복 나선, 사람 평가 없음 |
| 30~31 | 요약표 2장 | 갈래별로 나눠 12행(데이터, 연도, 갈래, 정답 출처, 보상 또는 학습 방식, 규모). RaR·RubricHub 행은 "논문 장은 14 deck" 표시 |
| 32 | 2026년 12월 채택 현황 | Kimi K2 self-critique rubric reward, DeepSeek-V4 rubric-guided RL과 GRM, GLM-5 role-play 필터와 전문가 응답 anchor, LongWriter-Zero 공개 모델, 4절 7·16·17·18번 수정을 반영 |
| 33~36 | 남은 문제 4장 | 2026 후보 7편을 ①② 한 줄씩: 다양성·장르(DPWriter, Multi-Genre), 사람 글·과정 데이터(COIG-Writer, POLARIS), rubric RL의 hacking과 정보 손실(Rubric Curriculum RL, RISE-RL), 암묵적 선호(CreativePreferences). LongWriter-Zero ⑤에서 POLARIS로, RaR ⑤에서 Rubric Curriculum RL·RISE-RL로 이어 붙임. COIG-Writer는 "REER와 같은 발상, 인용 없음" |
| 37 | 마무리 | |

예상 장 수는 37장입니다. 논문 장은 10편 × 2장 = 20장이고, 단독 장 1장(LongWriter)이 더해집니다. 조건부 단독 장을 받으면 Diverse creative writing 장이 15장 뒤에, Writing-Zero 장이 19장 뒤에, LongWriter-Zero 장이 23장 뒤에, Antislop 장이 27장 뒤에 들어가 41장이 됩니다.

## References

- [1] Suri: Multi-constraint Instruction Following for Long-form Text Generation, arXiv:2406.19371 (v2), https://arxiv.org/html/2406.19371
- [2] LongWriter: Unleashing 10,000+ Word Generation from Long Context LLMs, arXiv:2408.07055 (v1), https://arxiv.org/html/2408.07055
- [3] Modifying Large Language Model Post-Training for Diverse Creative Writing, arXiv:2503.17126 (v1), https://arxiv.org/html/2503.17126
- [4] Learning to Reason for Long-Form Story Generation (VR-CLI), arXiv:2503.22828 (v2), https://arxiv.org/html/2503.22828
- [5] Writing-Zero: Bridge the Gap Between Non-verifiable Tasks and Verifiable Rewards, arXiv:2506.00103 (v2), https://arxiv.org/html/2506.00103
- [6] Writing-RL: Advancing Long-form Writing via Adaptive Curriculum Reinforcement Learning, arXiv:2506.05760 (v2, v1과 대조), https://arxiv.org/html/2506.05760
- [7] LongWriter-Zero: Mastering Ultra-Long Text Generation via Reinforcement Learning, arXiv:2506.18841 (v3), https://arxiv.org/html/2506.18841
- [8] Rubrics as Rewards: Reinforcement Learning Beyond Verifiable Domains, arXiv:2507.17746 (v2), https://arxiv.org/html/2507.17746
- [9] Reverse-Engineered Reasoning for Open-Ended Generation, arXiv:2509.06160 (v1), https://arxiv.org/html/2509.06160
- [10] Antislop: A Comprehensive Framework for Identifying and Eliminating Repetitive Patterns in Language Models, arXiv:2510.15061 (v2), https://arxiv.org/html/2510.15061
- [11] RubricHub: A Comprehensive and Highly Discriminative Rubric Dataset via Automated Coarse-to-Fine Generation, arXiv:2601.08430 (v2), https://arxiv.org/html/2601.08430
- [12] Towards Human-Level Book-Writing Capability, arXiv:2605.17064 (v2), https://arxiv.org/html/2605.17064
- [13] DPWriter: Reinforcement Learning with Diverse Planning Branching for Creative Writing (2026 후보), arXiv:2601.09609 (v1), https://arxiv.org/html/2601.09609
- [14] COIG-Writer: A High-Quality Dataset for Chinese Creative Writing with Thought Processes (2026 후보), arXiv:2510.14763 (v1), https://arxiv.org/html/2510.14763
- [15] POLARIS: Guiding Small Models to Write Long Stories (2026 후보), arXiv:2606.04095 (v2), https://arxiv.org/html/2606.04095
- [16] Scaling Creative Writing Beyond Story-Centric Data with Attribute-Guided Genre Expansion (2026 후보), arXiv:2608.13947 (v2), https://arxiv.org/html/2608.13947
- [17] RISE-RL: Rubric-Informed Selective Exploration for Open-Ended Reinforcement Learning (2026 후보), arXiv:2608.09123 (v2), https://arxiv.org/html/2608.09123
- [18] Verifiable, Articulable, and Tacit Components of Preference (2026 후보), arXiv:2610.03025 (v2), https://arxiv.org/html/2610.03025
- [19] Rubric Curriculum RL: Exploiting the Generation-Verification Gap in Non-Verifiable Domains (2026 후보), arXiv:2611.06244 (v1), https://arxiv.org/html/2611.06244
- [20] Writer-R1: Dynamic Rubric Mining for Reinforcement Learning of Open-Ended Writing (탈락 후보), arXiv:2603.15061 (v2), https://arxiv.org/html/2603.15061
- [21] R2-Write: Reflection and Revision for Open-Ended Writing with Deep Reasoning (탈락 후보), arXiv:2604.03004 (v1), https://arxiv.org/html/2604.03004
- [22] Diverse Preference Optimization (DivPO, 탈락 후보), arXiv:2501.18101 (v4), https://arxiv.org/html/2501.18101
- [23] Kimi K2: Open Agentic Intelligence, arXiv:2507.20534 (v2), https://arxiv.org/html/2507.20534
- [24] GLM-5: from Vibe Coding to Agentic Engineering, arXiv:2602.15763 (v2), https://arxiv.org/html/2602.15763
- [25] DeepSeek-V4: Towards Highly Efficient Million-Token Context Intelligence, arXiv:2606.19348 (v1), https://arxiv.org/html/2606.19348
- [26] 조사 파일: [research/12-writing.md](../../research/12-writing.md)
- [27] 시리즈 공통 원칙: [PRINCIPLES.md](../PRINCIPLES.md) "논문 서사" 절
