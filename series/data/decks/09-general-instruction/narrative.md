# General instruction / chat SFT deck 논문 서사 표

이 문서는 09 General instruction / chat SFT deck을 만들기 전에 [PRINCIPLES.md](../PRINCIPLES.md)의 "논문 서사" 절을 적용해 준비한 서사 표입니다. deck은 아직 없으므로 진단표 없이 서사 표, 계보 연결 설계, 통념을 뒤집은 논문, 조사 파일과 어긋난 서술, 장 구성 제안을 둡니다. 핵심 논문 11편은 [조사 파일](../../research/09-general-instruction.md)의 표(25~37줄)를 따랐고, 원문 확인은 2026-12-22에 arXiv HTML 본문과 HF 데이터셋 카드를 직접 읽어 했습니다. 칸마다 arXiv ID와 절·표·그림 위치를 적었고, 확인한 HTML 버전은 References에 있습니다. Tulu 3는 주 deck이 17-mixture이므로 계보도 노드 설명에 필요한 ①과 ⑤만 채웠습니다.

결론부터 적습니다. ①②④⑤ 42칸(10편 × 4박자, Tulu 3 2박자) 중 근거 없는 칸은 없습니다. 다만 Olmo 3와 Nemotron 3 Nano는 원문이 앞 데이터의 한계를 밝히지 않아 ①에 실제 동기를 적고 그렇게 표시했습니다. ④는 UltraChat, PersonaHub, Nemotron 3 Nano 세 편이 통제 비교 없음이고, 나머지 일곱 편은 같은 base model 위에서 데이터만 바꾼 비교가 있지만 데이터 양까지 맞춘 경우는 Self-Instruct(50K)와 LIMA(2,000개), Magpie 대 Self-Instruct(100K)뿐입니다. "다음 ①" 칸은 SmolTalk, Infinity Instruct, Olmo 3, Nemotron 3 Nano 네 곳이 근거 없음입니다(핵심 11편 안에 이들의 한계를 문제로 삼은 뒤 논문이 없음). 계보도는 네 갈래(합성 프롬프트, 정선, 실제 사용자 로그, 공개 mix·재생성)와 화살표 16개를 제안합니다. 단독 장은 LIMA와 Magpie를 추천하고, "응답 재생성이 원천보다 중요"와 Infinity Instruct의 규모 곡선은 조건부입니다. 조사 파일에서 원문과 어긋난 서술은 8곳입니다(4절). 예상 장 수는 37장이고, 조건부 2장을 받으면 39장입니다.

## 1. 서사 표

칸마다 원문 위치를 괄호에 적었습니다. 인용은 원문 그대로입니다. "다음 ①"은 계보도에서 뒤에 오는 논문이 실제로 무엇을 문제로 삼았는지이며, 연결 판정은 2절에서 합니다. 원문이 앞 데이터의 한계를 밝히지 않은 경우는 원문의 실제 동기를 적고 그렇게 표시했습니다.

### Self-Instruct (arXiv 2212.10560v2)

| 박자 | 내용 | 원문 근거 |
|---|---|---|
| ① 문제 | instruction-tuned 모델은 사람이 쓴 instruction 데이터(PromptSource, SuperNI)에 기대는데, 이 데이터는 모으기 비싸고 사람이 떠올리는 과제가 대중적인 NLP 과제에 몰려 과제 종류와 표현 방식이 좁습니다. 원 GPT3(davinci)는 SuperNI unseen 과제에서 ROUGE-L 6.8로 지시를 거의 따르지 못하고, 사람 데이터 T0 training으로 학습해도 37.9입니다 | Abstract "they depend heavily on human-written instruction data that is often limited in quantity, diversity, and creativity", §1 "collecting such instruction data is costly and often suffers limited diversity given that most human generations tend to be popular NLP tasks", §4.3 Table 3 |
| ② 핵심 통찰 | 사전학습 LM 자신이 seed 175개에서 출발해 instruction·input·output을 생성하고 저품질·중복을 걸러 풀에 되돌리면, 사람 주석 없이도 사람 데이터보다 넓은 과제 분포를 얻을 수 있습니다 | §1 "an iterative bootstrapping algorithm ... starts off with a limited (e.g., 175 in our study) seed set", §3.2 "These generated tasks deviate from the distribution of typical NLP tasks" |
| ④ 근거 | 통제 비교(같은 GPT3 175B, 같은 50K instance 예산): SuperNI unseen 과제 ROUGE-L이 T0 training 37.9, Self-Instruct 39.9입니다(원 GPT3 6.8, InstructGPT001 40.8). 저자가 쓴 user-oriented 지시 252개 사람 평가에서도 T0·SuperNI 학습보다 크게 앞서고, Rating-B까지 허용하면 InstructGPT001과 5% 차이입니다(그림에만 수치). 같은 instruction의 output을 InstructGPT003으로 다시 생성하면 원 데이터보다 10% 높습니다(Fig. 7 그림) | §4.2 "we sampled 50K instances ... comparable size to the instruction data we generated", §4.3 Table 3, §4.4 Fig. 6, §4.5 "Data quality ... outperforms the counterpart trained with the original data by 10%" |
| ⑤ 남은 한계 | 생성 데이터 200개 점검에서 instruction은 92%가 유효하지만 output은 58%만 정답이고 세 필드가 모두 유효한 것은 54%입니다. 데이터 양 효과는 16K 근처에서 거의 멈춥니다. 한계 절은 LM이 자주 본 과제 쪽으로 이득이 쏠려 드물고 창의적인 지시에 약할 수 있다는 점, 큰 모델에 기댄다는 점, LM의 편향(라벨 불균형 포함)을 증폭할 수 있다는 점을 듭니다 | §3.3 Table 2 "58%", "54%", §4.5 "this improvement almost plateaus after 16K", §8 Limitations "Tail phenomena", "Dependence on large models", "Reinforcing LM biases" |
| 다음 ① | LIMA는 Self-Instruct를 포함한 증류·자동 생성 방법이 "optimizing for quantity over quality"라고 적습니다. Magpie는 같은 Llama-3-8B-Instruct로 Self-Instruct 100K를 만들어 비교하고 "constrained by the patterns defined in the seed instructions"라고 진단합니다. PersonaHub는 Self-Instruct를 instance-driven 패러다임의 대표로 들고 다양성이 seed 말뭉치를 넘지 못한다고 적습니다. WildChat은 Self-Instruct 계열인 Alpaca를 실제 분포와 다른 단일 턴 데이터의 예로 듭니다 | 2305.11206 §2.2 "optimizing for quantity over quality", 2406.08464 Appendix F.2, 2406.20094 §1 "Instance-driven", 2405.01470 §1 "expert-curated collections (Taori et al., 2023; ...)" |

### LIMA (arXiv 2305.11206v1)

| 박자 | 내용 | 원문 근거 |
|---|---|---|
| ① 문제 | 당시 정렬은 수백만 개 규모의 instruction tuning 데이터와 수백만 번의 사람 상호작용으로 모은 RLHF에 기대, ChatGPT 수준에 가려면 큰 계산량과 특수 데이터가 필요하다고 여겨졌습니다. 증류·자동 생성 방법(Self-Instruct, Alpaca 등)은 품질보다 양을 최적화했습니다. 비교 기준은 52,000개로 학습한 Alpaca 65B입니다 | §1 "large multi-million-example datasets", "collected over millions of interactions with human annotators", "Existing alignment methods require significant amounts of compute and specialized data", §2.2 "optimizing for quantity over quality" |
| ② 핵심 통찰 | 지식과 능력은 거의 모두 사전학습에서 생기고 정렬은 사용자와 대화할 형식의 하위 분포를 고르는 일이므로(표면적 정렬 가설), 입력은 다양하고 출력 문체는 일관된 소량의 예시로 충분합니다 | §2 "A model's knowledge and capabilities are learnt almost entirely during pretraining, while alignment teaches it which subdistribution of formats should be used", "the outputs (responses) are stylistically aligned with each other, but the inputs (prompts) are diverse" |
| ④ 근거 | 통제 비교(LLaMA 7B, 소스별 2,000개, 같은 하이퍼파라미터, ChatGPT 1~6점 채점): 품질 필터를 건 Stack Exchange가 필터 없는 Stack Exchange보다 0.5점 높고, 다양한 Stack Exchange가 "how to"만 있는 wikiHow보다 높으며, 데이터를 16배로 늘려도 점수가 평탄합니다(두 결과는 그림에만 수치). 같은 LLaMA 65B base 비교: 정선 1,000개 LIMA가 Alpaca 52,000개보다 사람 선호에서 앞섭니다(Fig. 1 그림). headline: 300개 테스트 프롬프트 사람 평가에서 GPT-4 대비 43%, Bard 대비 58%, DaVinci003 대비 65%가 같거나 더 낫습니다 | §5 "controlling for the same hyperparameters", "a significant 0.5 point difference", Fig. 5, Fig. 6 "Despite an up to 16-fold increase in data size, performance ... plateaus", §4.2, Abstract |
| ⑤ 남은 한계 | 다양한 프롬프트와 일관된 문체의 응답을 사람이 만드는 일은 노력이 커서 늘리기 어렵고, 제품 수준 모델보다 견고하지 않아 운 나쁜 샘플이나 적대적 프롬프트에 약합니다. 단일 턴만 학습하면 10개 대화 중 6개가 3턴 안에 무너지고, 대화 예시 30개를 더해야 실패가 42턴 중 15번에서 46턴 중 1번으로 줄어듭니다. 악의가 암시된 프롬프트에는 안전하지 않은 응답을 냅니다 | §7 "the mental effort in constructing such examples is significant and difficult to scale up", "LIMA is not as robust as product-grade models", §6 "in 6 out of 10 conversations, LIMA fails", "from 15 fails per 42 turns (zero-shot) to 1 fail per 46", §4.3 Safety |
| 다음 ① | UltraChat은 LIMA를 "data-efficient" 방법으로 인용하고, 소량 정선 데이터로는 아직 Vicuna를 넘는 모델이 나오지 않았다며 데이터의 품질과 다양성을 키우는 쪽을 택합니다. WildChat은 한계 절에서 LIMA를 들어 대량 데이터의 필요성을 스스로 묻습니다. Tulu 3는 다양성이 일반화에 결정적이라는 근거로 LIMA를 인용합니다 | 2305.14233 §1 "data-efficient Zhou et al. (2023)", "these approaches have yet to produce models that surpass the performance of Vicuna", 2405.01470 §6 "Usefulness of More Data", 2411.15124 §3.1.1 "Diversity" |

### UltraChat (arXiv 2305.14233v1)

| 박자 | 내용 | 원문 근거 |
|---|---|---|
| ① 문제 | 공개 chat 모델은 "0에서 60"은 쉽지만 "60에서 100"이 어렵고, 소량 정선(LIMA) 같은 방법은 당시 최고 공개 모델 Vicuna를 넘지 못했습니다. 기존 데이터는 질의응답·요약 같은 특정 과제로 구성되며, ChatGPT에게 multi-turn 대화를 통째로 쓰게 하면 그럴듯하지만 정보가 적습니다. 비교 표에서 Self-Instruct와 Alpaca는 단일 턴에 평균 대화 길이 69.8, 91.1 토큰입니다 | §1 "the journey from 0 to 60 is easy, whereas progressing from 60 to 100 becomes exceedingly challenging", "yet to produce models that surpass the performance of Vicuna", §3 "can be satisfactory but not informative", §4.5 Table 5 |
| ② 핵심 통찰 | 대화의 주제는 첫 발화(opening line)가, 전개는 사용자가 정하므로, 세 영역(세계 질문, 창작, 기존 자료 변환)으로 첫 발화를 넓게 만들고 사용자 역할을 맡은 별도 ChatGPT가 대화를 이어 가게 해야 품질과 다양성이 함께 오릅니다 | §3 "(1) An opening line directly determines the topic of the dialogue", "(2) A user determines the plot of the dialogue", §1 "two separate ChatGPT Turbo APIs are adopted ... one plays the role of the user" |
| ④ 근거 | 통제 비교 없음. 같은 LLaMA-13B 위에서 데이터만 다른 Vicuna(ShareGPT)와 비교하지만 학습 설정을 맞추지 않았습니다. headline: UltraLLaMA-13B가 GPT-4가 만든 300여 질문에서 ChatGPT 독립 채점 9.02, Vicuna-13B 8.96이고, 쌍 비교 승률이 Vicuna보다 13% 높습니다. 데이터 통계로는 1,468,352개 대화, 평균 3.8턴, 평균 1,467.4 토큰입니다 | §5.3 Table 7, §5.2 "outperforms Vicuna with 13% higher winning rate", §4.5 Table 5 |
| ⑤ 남은 한계 | 평가를 GPT-4가 아니라 ChatGPT로 해 신뢰도가 낮고, 추론과 multi-turn 대화의 완전한 평가가 남았으며, 데이터는 영어뿐입니다. 사용자 모델은 대화 이력만 주면 assistant 역할로 바뀌는 "role exchange"가 생겨 별도 프롬프트로 막아야 했습니다. 주제 다양성(임베딩 거리)은 GPT4ALL보다 약간 낮습니다(0.702 대 0.692, 낮을수록 좋음) | Limitations "We use ChatGPT instead of GPT-4", "exclusive support for the English language", §4.4 "This 'role exchange' situation", §4.5 "UltraChat falls slightly short compared to GPT4ALL" |
| 다음 ① | Magpie는 UltraChat을 prompt engineering과 seed 선택에 기대는 합성 방법의 예로 인용하고, 같은 Llama-3-8B base에서 UltraChat 208K(AlpacaEval 2 LC 8.29)를 기준선으로 둡니다. Infinity Instruct도 같은 Llama3.1-8B base에서 UltraChat(AlpacaEval 7.6)을 기준선으로 둡니다. 두 논문 모두 UltraChat의 특정 결함을 지목하지는 않습니다 | 2406.08464 §1 "its success heavily depends on prompt engineering and the careful selection of initial seed questions (Ding et al., 2023; ...)", Table 1, 2506.11116 Table 5 |

### WildChat (arXiv 2405.01470v1)

| 박자 | 내용 | 원문 근거 |
|---|---|---|
| ① 문제 | ChatGPT·GPT-4가 수백만 사용자를 상대하는데 실제 사용 방식을 보여 주는 공개 데이터가 없습니다. 실제 사용자 대화는 동시기 LMSYS-Chat-1M을 빼면 대부분 비공개라, 연구자는 Alpaca(모델 생성)·SuperNI 같은 전문가 정선 데이터에 기대는데 이 데이터는 실제 분포와 다르고 대개 단일 턴입니다(Table 1: Alpaca·Dolly 평균 1.00턴). ShareGPT와 LMSYS-Chat-1M은 비영어 턴이 7.65%, 22.00%뿐입니다 | Abstract "there remains a lack of public datasets showcasing how these tools are used", §1 "natural use cases involving actual user interactions are mostly proprietary", "usually differ in distribution from real-world interactions and are often limited to single-turn conversations", Table 1, §3 "Language Diversity" |
| ② 핵심 통찰 | 무료 ChatGPT·GPT-4 접근을 주는 대가로 명시적 opt-in 동의를 받아 대화를 모으면, 실제 사용 분포(multi-turn, 다국어, 독성 포함)에 가장 가까운 프롬프트를 공개할 수 있고, 이 원시 로그만으로도 강한 chat 모델이 학습됩니다 | Abstract "in exchange for their affirmative, consensual opt-in", §1 "offers a closer approximation than existing datasets to real-world, multi-turn, and multi-lingual user-chatbot interactions", "simply fine-tuning a language model on the raw dataset results in a strong chatbot" |
| ④ 근거 | 통제 비교(같은 Llama-2 7B, Vicuna와 같은 FastChat 구현·하이퍼파라미터, 데이터 양은 맞추지 않음): MT-bench가 WildLlama 6.35, Vicuna(ShareGPT) 6.13, Llama-2 Chat(RLHF 포함) 6.26입니다. WildLlama 대 Vicuna 쌍 비교는 승 30.94%, 무 49.06%, 패 20.00%입니다. 커버리지 비교: Llama-2 7B를 각 데이터로 학습해 다른 데이터의 NLL을 재면 WildChat 모델이 Open Assistant와 ShareGPT에서 자기 데이터 모델 다음으로 가장 낮습니다(그림에만 수치) | §5 "we adopted the same implementation and hyperparameters as those used for the Vicuna model", Table 9, Table 10, §3 Fig. 3 |
| ⑤ 남은 한계 | Hugging Face Spaces 사용자는 IT 커뮤니티에 쏠려 코딩 질문이 많고, 익명성 때문에 독성 대화로 선택 편향이 생깁니다(사용자 턴 10.46% 독성, 그중 88.51%가 성적 내용). 저자 스스로 LIMA를 들어 대량 데이터가 늘 필요한지 묻습니다. 응답은 GPT-3.5-Turbo(76%)와 GPT-4(24%)가 만든 것입니다. WildLlama는 GPT-3.5(7.94)·GPT-4(8.99)에 크게 못 미칩니다 | §6 "User Demographics", "Toxicity Selection Bias", "Usefulness of More Data", §4 "10.46% of user turns", "88.51%", §3 "Approximately 24% ... GPT-4-based API", Table 9 |
| 다음 ① | Magpie는 WildChat을 사람 노력으로 만든 데이터의 예로 들며 수집이 시간과 노동을 많이 든다고 적고, 같은 Llama-3-8B base에서 WildChat 652K(LC 14.62)를 가장 강한 기준선으로 둡니다. Tulu 3는 ShareGPT가 학습 사용 동의 없이 공유된 "questionable legal provenance" 데이터라 빼고 WildChat으로 대신하며, WildChat·LMSYS 같은 실제 로그는 벤치마크와 겹치기 쉽다고 경고합니다. PersonaHub는 WildChat 지시를 persona 강화 few-shot의 시연으로 씁니다 | 2406.08464 §1 "(Databricks, 2023; ...; Zhao et al., 2024; ...) which is both time-consuming and labor-intensive", Table 1, 2411.15124 §3.1.1 "Data Provenance and Licenses", Appendix Table 37 문단, 2406.20094 §4.3 |

### Magpie (arXiv 2406.08464v2)

| 박자 | 내용 | 원문 근거 |
|---|---|---|
| ① 문제 | Llama-3-Instruct처럼 가중치가 공개된 모델도 정렬 데이터는 비공개입니다(SFT+DPO 1,000만 개 이상). 사람이 만드는 데이터는 시간과 노동이 많이 들고, LLM 합성 방법은 prompt engineering과 seed 선택에 기대며 데이터가 커질수록 다양성이 줄어듭니다. 같은 Llama-3-8B-Instruct로 Self-Instruct 100K를 만들면 AlpacaEval 2 LC 7.21에 그치고, 형식이 seed 패턴에 묶입니다 | Abstract "their alignment data remain private", §1 "its success heavily depends on prompt engineering and the careful selection of initial seed questions. The diversity of synthetic data tends to decrease as the dataset size grows", Appendix F.2 Table 11 "predominantly constrained by the patterns defined in the seed instructions" |
| ② 핵심 통찰 | 정렬된 모델은 정렬 과정에서 사용자 질의 분포를 익혔으므로, user 차례 직전까지의 chat template만 넣으면 자기회귀 생성으로 고품질·다양한 사용자 질의를 스스로 만들어 내고, seed나 prompt engineering 없이 그 분포를 꺼낼 수 있습니다 | Abstract "aligned LLMs like Llama-3-Instruct can generate a user query when we input only the pre-query templates", §2.1 "without using any seed question, ensuring the diversity", Remark "LLMs retain an implicit memorization of instruction distributions" |
| ④ 근거 | 통제 비교(같은 Llama-3-8B base, 같은 SFT 설정, 데이터만 교체): AlpacaEval 2 LC가 Magpie-Pro-300K-Filtered 25.08, Magpie-Air-300K-Filtered 22.66, WildChat 652K 14.62, OpenHermes 2.5 1M 12.89, ShareGPT 112K 9.73, UltraChat 208K 8.29입니다(Arena-Hard 18.9 대 WildChat 8.7). 같은 생성 모델·같은 100K에서 Magpie-Air 20.17 대 Self-Instruct 7.21입니다. 공식 Llama-3-8B-Instruct(SFT+DPO, 1,000만 개 이상)는 LC 22.92입니다. 응답 생성기를 Qwen2-7B-Instruct로 바꾸면 LC 22.66 → 15.01로 떨어집니다 | §4.2 Table 1, Appendix F.2 Table 11, Appendix F.5 Table 14 |
| ⑤ 남은 한계 | 정렬 벤치마크는 공식 모델과 맞먹지만 수학·추론에서 떨어집니다(GSM8K: Magpie-Pro-300K-Filtered 47.92, Llama-3-8B-Instruct 71.72). 수학·코드·추론 booster 150K를 더해도 공식 모델과 격차가 남습니다. Open LLM 벤치마크 평균은 다른 공개 데이터와 비슷합니다(Magpie-Air 62.25, WildChat 62.34). 생성 데이터의 1% 미만에 해로운 지시·응답이 섞입니다 | §6 "we observe a performance degradation on math and reasoning benchmarks", "there is still a performance gap", §4.2 Table 3, §3.3 |
| 다음 ① | SmolLM2는 SmolLM2 base를 MagPie-Pro나 OpenHermes2.5로 학습하면 다른 1~2B 모델의 post-trained 판보다 낮다고 적고, MagPie가 70B 교사로 system prompt 없이 생성했다고 지적합니다. 자기 비교 표에서 MagPie-Pro의 GSM8K는 14.56입니다. Infinity Instruct는 MAGPIE-Pro를 기존 공개 데이터 중 대화 능력 향상에 가장 효과적인 데이터로 두고 그 위를 목표로 합니다 | 2502.02737 §5.1 "the base model's performance after fine-tuning on public datasets like MagPie-Pro ... was lower", §5.1.1 "Unlike MagPie, which used Llama-3-70B-Instruct without specific system prompts", Table 10, 2506.11116 §3.2 "MAGPIE-Pro is by far the most effective dataset" |

### PersonaHub (arXiv 2406.20094v3)

| 박자 | 내용 | 원문 근거 |
|---|---|---|
| ① 문제 | 합성 데이터의 양은 쉽게 늘지만 다양성은 따라 늘지 않습니다. 샘플링을 빼면 합성 프롬프트 하나는 사실상 instance 하나만 내므로 다양한 프롬프트가 많이 필요합니다. seed 말뭉치에서 새 instance를 만드는 방식(Self-Instruct 등)은 다양성이 seed를 넘지 못하고, 주제·개념 목록을 쓰는 방식은 수학 같은 좁은 영역이 아니면 목록을 다 만들 수 없습니다. 원문은 실패를 수치로 재지 않았습니다 | §1 "it is difficult to ensure its diversity scales up as well", "Instance-driven: ... difficult to truly extend beyond the seed corpus", "Key-point-driven: ... practically prohibitive to curate a comprehensive list" |
| ② 핵심 통찰 | 합성 프롬프트에 persona 하나를 붙이면 LLM이 그 관점으로 데이터를 만들고, 거의 모든 사용 사례는 어떤 persona와 연결되므로, 웹 텍스트에서 뽑은 10억 개 persona(세계 지식의 분산 carrier)가 seed 크기에 묶이지 않는 다양성을 줍니다 | §1 "simply adding a persona to a data synthesis prompt can steer the LLM towards the corresponding perspective", "almost any LLM use case can be associated with a specific persona", Abstract "acting as distributed carriers of world knowledge" |
| ④ 근거 | 통제 비교 없음(persona 유무를 같은 조건에서 비교하지 않음). headline: GPT-4가 persona 1.09M개로 0-shot 생성한 수학 문제 1.07M(풀이는 gpt-4o)으로 Qwen2-7B를 학습하면 MATH 64.9%로, Qwen2-7B-Instruct 49.6%보다 높고 gpt-4-turbo-preview 수준입니다. 전문가 2명이 어려운 문제 200개를 검토해 96.5%가 유효합니다. 유사도 0.4·0.6·0.8인 persona 쌍으로 만든 문제는 persona보다 서로 덜 비슷합니다(그림). 지시(user prompt) 합성은 예시 50,000개 공개뿐이고 정량 평가가 없습니다 | §4.1.2 Table 2, "a reliable validity rate of 96.5%", Fig. 10, §4.3 |
| ⑤ 남은 한계 | 첫 판의 persona 설명은 주요 측면만 담고 세부(선호, 가족 배경, 경험)가 없어 저자는 Wikipedia 인물 문서 수준으로 다듬겠다고 적습니다. LLM이 기억을 손실 없이 데이터로 바꾸지 못하고 hallucination이 있어 합성 데이터의 폭과 품질이 아직 제한됩니다. 정량 검증은 수학 합성 하나이고, 수학의 in-distribution 테스트 정답도 완전히 믿을 수 없다고 적습니다 | §6 "lack fine-grained details", §5.1.3 "today's LLMs are not yet capable of losslessly converting their memory into synthetic data due to inevitable hallucination", §4.1.2 "this ID evaluation results should be taken as a reference only" |
| 다음 ① | Tulu 3는 LM이 합성에서 반복 패턴에 빠지는 "mode collapse"를 문제로 들고, 그 해법으로 PersonaHub persona 약 25만 개를 조건으로 지시 따르기·수학·코드 프롬프트를 만듭니다. PersonaHub의 한계를 지목하지는 않습니다. SmolLM2는 PersonaHub·FinePersonas로 요약·재작성용 원문을 만듭니다 | 2411.15124 §3.1.2 "LMs are susceptible to falling into repetitive modes or patterns, referred to as 'mode collapse'", "we condition on ∼250K personas from Persona Hub", 2502.02737 §5.1.2 |

### Tulu 3 (arXiv 2411.15124v5): ①⑤만, 논문 장은 17-mixture deck

| 박자 | 내용 | 원문 근거 |
|---|---|---|
| ① 문제 | 완전 공개 post-training recipe(Tulu 2, Zephyr-β)는 구현이 싸고 단순한 pipeline이라 여러 지표에서 뒤처졌고, ChatBotArena 상위 50개 모델 중 post-training 데이터를 공개한 모델이 없습니다. 공개 데이터를 모을 때는 ShareGPT처럼 사용 동의 없이 공유된 데이터의 법적 출처가 불분명하고, 실제 사용 로그는 평가 세트와 겹칩니다(LMSYS-Chat-1M 프롬프트가 AlpacaEval의 46.5%와 겹침). 합성은 mode collapse에 빠집니다. Tulu 2 SFT mix로 학습한 Llama 3.1 8B의 평균은 48.3입니다 | §1 "often rely on simpler-to-implement and cheaper pipelines and have become outdated", §9.1 "no open-recipe models exist in the top 50 of LMSYS's ChatBotArena", §3.1.1 "questionable legal provenance", Appendix Table 37 "AlpacaEval 46.5", §3.1.2, §4.1.2 Table 9 |
| ⑤ 남은 한계 | 데이터가 짧고 긴 multi-turn이 없습니다(평균 2.4턴, 대부분 2,048 토큰 미만). 영어 중심이고 tool use·agent는 다루지 않았습니다. 기존 응답은 사람이나 GPT-4o 같은 frontier 모델이 쓴 경우 그대로 두고, 응답이 없거나 약한 모델 것일 때만 GPT-4o로 다시 만듭니다. rejection sampling은 계산 대비 이득이 작았고, 공개 모델 judge는 후보 중 최선 응답을 잘 고르지 못했습니다 | §8.3 "the average number of turns in our mixture is 2.4 turns", "Multilinguality", "Tool Use and Agents", §4.1.1 "we generally keep the original response if it was written by a human or a frontier model", §8.2 "Rejection Sampling ... publicly available models can struggle to choose the best response" |
| 다음 ① | Olmo 3는 OLMo 2 Instruct mix(Tulu 3 mix의 OLMo 2 변형)를 기반으로 GPT-3.5·GPT-4 시절 응답을 GPT-4.1로 교체하고, 사용자 상호작용에는 multi-turn이 흔하다며 DPO에 합성 multi-turn 선호쌍을 넣습니다. Nemotron 3 Nano는 Tulu 3를 instruction following 방법론으로 인용하고, General Chat은 사용자 시뮬레이션으로 multi-turn을 늘리지만 Tulu 3의 multi-turn 부족을 지목하지는 않습니다 | 2512.13961 §5.2 "building upon our OLMo 2 Instruct mixture", §5.2.2 Step 1, §5.3 "user interaction with LMs commonly requires multi-turn conversational capabilities", 2512.20848 §3.1.2 "Instruction Following ... the methodology used in Tülu 3", "General Chat" |

### SmolLM2 / SmolTalk (arXiv 2502.02737v1)

| 박자 | 내용 | 원문 근거 |
|---|---|---|
| ① 문제 | SmolLM2-1.7B base는 같은 크기 base 중 가장 강했지만, MagPie-Pro나 OpenHermes2.5 같은 공개 데이터로 SFT하면 다른 1~2B 모델의 post-trained 판보다 낮았습니다. 같은 base 1 epoch 비교에서 MagPie-Pro는 IFEval 30.45, MT-Bench 4.31, GSM8K 14.56입니다. 저자는 기존 공개 데이터가 이 단계에 쓰기에 너무 작거나 품질이 낮다고 판단했습니다 | §5.1 "the base model's performance after fine-tuning on public datasets like MagPie-Pro (Xu et al., 2024) or OpenHermes2.5 ... was lower than the post-trained versions of these other models", Appendix F Table 10, Abstract "existing datasets to be problematically small or low-quality" |
| ② 핵심 통찰 | Magpie 방식은 유지하되 교사를 Llama-3.1-405B로 키우고 system prompt와 3턴 대화를 넣으면 대화 품질이 오르고, 약한 능력(제약 따르기, 요약, 재작성, 수학)은 그 능력만 겨냥한 데이터를 따로 만들어 채워야 합니다 | §5.1.1 "leverages the larger, more powerful model Llama-3.1-405B-Instruct-FP8", "We also incorporate system prompts", "three-turn conversations", §5.1.2, §5.1.3 |
| ④ 근거 | 통제 비교(같은 SmolLM2-1.7B base, 데이터마다 1 epoch, 데이터 양은 맞추지 않음): IFEval·MT-Bench가 MagPie-Pro 30.45·4.31, MagPie-Pro-MT 31.66·5.40, MagPie-Ultra 35.49·5.22, MagPie-Ultra+Smol 3종 48.16·5.28입니다. 80% 일반 + 20% 수학 혼합에서 MetaMathQA는 GSM8K 47.08, NuminaMath-CoT는 MATH 18.00으로 서로 보완합니다. headline: 최종 SmolLM2-1.7B-Instruct가 IFEval 56.7로 Qwen2.5-1.5B-Instruct 47.4, Llama3.2-1B 53.5보다 높습니다 | Appendix F Table 10 "All comparisons were performed by fine-tuning the SmolLM2 base model on each dataset for 1 epoch", §5.4 Table 5 |
| ⑤ 남은 한계 | 한계 절은 없습니다. 원문 수치로 보이는 격차는 셋입니다. MagPie-Ultra 단독은 GSM8K 24.34로 OpenHermes 42.91보다 낮아 수학 데이터를 따로 섞어야 했습니다. 최종 모델은 MT-Bench 6.13, GSM8K 48.8, MMLU-Pro 19.3으로 Qwen2.5-1.5B-Instruct(6.52, 63.3, 24.2)보다 낮습니다. 135M·360M 모델에는 MagPie-Ultra의 어려운 예시와 function calling을 빼야 했습니다 | Table 10, Table 5, §6 "removing complex instruction-following tasks (e.g., function calling) and hard examples from MagPie-Ultra" |
| 다음 ① | 근거 없음. 핵심 11편 안에 SmolTalk를 문제로 삼은 뒤 논문이 없습니다. 2026 후보 TuluTalk가 SmolTalk를 분석 대상으로 삼지만 이번에 원문을 읽지 않았습니다 | 조사 파일 118줄 |

### Infinity Instruct (arXiv 2506.11116v1)

| 박자 | 내용 | 원문 근거 |
|---|---|---|
| ① 문제 | 공개 instruction 데이터는 수학·코드 같은 좁은 영역에 몰려 일반화가 약하고, 여러 공개 데이터를 무작위로 섞으면 성능이 떨어지기도 하며 혼합 비율 조정에 전문 지식과 시간이 듭니다. Mistral-7B를 가장 나은 공개 데이터 OpenHermes로 학습해도 GPT-3.5와 격차가 남습니다(MATH 18.2 대 28.0, MBPP 41.8 대 68.2, C-EVAL 43.0 대 54.4). 지시에만 맞추면 기초 능력을 잊는 catastrophic forgetting도 듭니다 | Abstract "existing open-source instruction datasets often concentrate on narrow domains, such as mathematics or coding", §1 "random combinations may degrade performance", "catastrophic forgetting", §2.1, §2.2 Table 2 |
| ② 핵심 통찰 | 1억 개 이상의 후보 풀에 능력 라벨을 붙여 고르고(기초 지시 7.4M), 드문 라벨·여러 능력이 얽힌·loss가 높은 지시를 seed로 evolution과 약점 진단으로 늘린 대화 지시(1.5M)를 기초 → 대화 두 단계로 학습해야 기초 능력과 대화 능력이 함께 오릅니다 | Abstract "a two-phase pipeline", §2.4 "Long-tail data", "Multidimensional capabilities", "High language modeling loss", "Diagnosis", §4 "two-stage training leads to the highest conversational ability" |
| ④ 근거 | 통제 비교(같은 Llama3.1-8B base, 데이터 양은 맞추지 않음): AlpacaEval·Arena-Hard가 Infinity-Instruct 34.0·38.9, MAGPIE-Pro 28.0·22.6, OpenHermes-2.5 13.1·14.2, WildChat 11.4·6.7, UltraChat 7.6·3.5입니다. 단계 ablation(Mistral-7B, 초기판 F-3M·G-300K): AlpacaEval 2.0이 G-300K만 23.8, F-3M만 16.0, 섞어서 한 단계 22.3, 두 단계 25.5입니다. headline: InfInstruct-Llama3.1-70B의 대화 종합 67.0으로 GPT-4-0314 58.4보다 8.6점 높습니다. 같은 Llama3.1-8B 결과가 Table 3(33.9·33.7)과 Table 5(34.0·38.9)에서 다릅니다 | §3.2 Table 5, §4 Table 8, §3.1 Table 3 |
| ⑤ 남은 한계 | 라벨링과 선별이 공개 모델(Qwen1.5-72B·7B)에 기대 편향이 들어가거나 원래 풀에 드문 지시 유형을 놓칠 수 있고, 군집·합성·학습에 계산 자원이 많이 들며, 평가가 벤치마크에 치우쳐 실제 견고성·안전성은 남았습니다. 대화 데이터 G-1.5M의 97.7%가 단일 턴입니다. evolution된 지시의 응답을 어느 모델이 만들었는지 본문에 없습니다 | Appendix E Limitations, Appendix D Table 6 "97.7%", §2.4 |
| 다음 ① | 근거 없음. 핵심 11편 안에 Infinity Instruct를 인용하거나 문제로 삼은 뒤 논문이 없습니다(Olmo 3와 Nemotron 3 Nano 본문에 인용 없음) | 2512.13961, 2512.20848 본문 검색 |

### Olmo 3 / Dolci SFT (arXiv 2512.13961v2)

| 박자 | 내용 | 원문 근거 |
|---|---|---|
| ① 문제 | 원문은 앞 데이터 한계를 밝히지 않음. 실제 동기는 OLMo 2 Instruct mix를 기반으로 일반 chat, 추론, function calling을 끌어올리는 것이고, 그 과정에서 GPT-3.5·GPT-4 같은 옛 모델의 응답을 GPT-4.1 응답으로 교체합니다. 더 넓게는 최종 가중치만이 아니라 모든 단계의 데이터와 체크포인트를 공개하는 "model flow"를 내세웁니다 | §5.2 "building upon our OLMo 2 Instruct mixture, making significant improvements to advance general chat, reasoning, and function-calling", §5.2.2 "We also update completions from older models such as GPT-3.5 and GPT-4 with completions from GPT-4.1", §1 "model flow" |
| ② 핵심 통찰 | 실제 사용자 프롬프트(WildChat)를 늘리고 응답은 최신 교사로 바꾸되, 일반 chat 모델도 reasoning SFT를 먼저 거친 체크포인트에서 출발하면 응답 길이를 늘리지 않고 성능이 오릅니다 | §5.2.2 "more chat prompts from WildChat", Table 28, §5.5 "Starting from the Olmo 3 Think SFT is helpful", "average model response length is minimally affected" |
| ④ 근거 | 통제 비교(OLMo 2 위, 100K base mix에 subset 하나씩 추가): WildChat을 더하면 AlpacaEval이 5.8 → 19.2, 평균이 29.0 → 30.9로 오르고, 다른 subset은 AlpacaEval을 올리지 못합니다(최대 6.8). Olmo 3 Instruct 7B 중간 체크포인트에서 Think SFT를 먼저 거치면 평균 44.5 → 47.8입니다(AlpacaEval은 27.0 → 27.1로 거의 같음). GPT-4.1 응답 교체 자체의 ablation은 없습니다. 규모: Instruct SFT 2,152,112개 중 WildChat 302,406개 | §5.2.2 Table 28, Table 29, Table 30, Dolci-Instruct-SFT 카드 "WildChat with upgraded responses from GPT-4.1 ... 302,406" |
| ⑤ 남은 한계 | 한계 절은 없습니다. 원문이 적은 것은 셋입니다. WildChat 필터의 효과는 내부 "vibe test"로 정성 판단했고(이미지 생성 요청·인사 다운샘플), WildChat에는 role-play가 많아 RL에서 캐릭터당 10개로 줄였으며 DPO에서는 프롬프트의 35% 이하로 묶었습니다. multi-turn은 SFT가 아니라 DPO의 합성 대화(self-talk, synthetic context)로만 보탭니다. DPO에서 응답 생성 모델을 최신으로 바꾸는 시도는 chosen·rejected 대비가 사라져 이득이 없었습니다 | §4.2.1 "Topic filtering ... qualitatively improves model behavior", §4.4.2 "WildChat in particular has a high prevalence of role-playing", §5.3.2 각주 55, §5.3.1 "Multi-turn preferences", §5.5 "failed to yield any improvements beyond the OLMo 2 data baseline" |
| 다음 ① | 근거 없음. Nemotron 3 Nano 본문은 Olmo 3를 인용하지 않습니다 | 2512.20848 본문 검색 |

### Nemotron 3 Nano (arXiv 2512.20848v1)

| 박자 | 내용 | 원문 근거 |
|---|---|---|
| ① 문제 | 원문은 앞 데이터 한계를 밝히지 않음. 실제 동기는 Nemotron Nano 2 이후 SFT 전략을 바꿔 데이터 품질과 다양성을 높이고, multi-step·multi-turn agentic 과제를 강조하는 것입니다. General Chat 절에는 동기 서술 없이 구축 방법만 있습니다 | §3.1 "We increased dataset quality and diversity, adding a wide variety of new data with an emphasis on multi-step and multi-turn agentic tasks", §3.1.2 "General Chat" |
| ② 핵심 통찰 | 실제 사용자 프롬프트(LMSYS, WildChat)에 여러 최신 교사(GPT-OSS-120B, Qwen3-235B Thinking·Instruct)의 응답을 붙이고, 같은 모델이 사용자를 흉내 내 대화를 이어 multi-turn으로 늘리면 chat SFT 데이터가 됩니다. 이 설계가 왜 품질을 정하는지는 원문에 없고, 원문이 내세운 기준은 "quality and diversity"와 multi-turn입니다 | §3.1.2 "We create SFT data by generating responses to the LMSYS ... and WildChat datasets ... The data is extended to multi-turn by having the same language model simulate the user", §3.1 |
| ④ 근거 | 통제 비교 없음(chat 데이터를 빼거나 바꾼 ablation 없음). headline: SFT+RLVR+RLHF를 마친 Nemotron 3 Nano 30B-A3B의 Arena-Hard-V2 평균이 67.65로 Qwen3-30B-A3B-Thinking-2507 57.80, GPT-OSS-20B 48.55보다 높습니다(judge GPT-4.1, 경쟁 모델은 공식 보고값이나 ArtificialAnalysis 값). SFT 전체는 1,800만 샘플 이상입니다 | §3.4 Table 3, §3.4.1 "use GPT-4.1 as judge", "we use the officially reported numbers whenever available", §3.1.4 "We train over 18M total samples" |
| ⑤ 남은 한계 | 한계 절은 없습니다. General Chat 절에는 필터, 샘플 수, 교사별 비중이 없고(공통 필터는 반복·정치 편향 키워드 제거), chat 성능 기여를 분리한 실험이 없습니다. 저자는 오래 학습한 SFT 체크포인트보다 짧은 RLVR이 모든 영역에서 같거나 낫다고 보고해, chat 품질의 마무리를 SFT가 아니라 GenRM 기반 RLHF에 맡깁니다. 참고문헌의 WildChat 저자명이 잘못 적혀 있습니다(Li et al., 2024d) | §3.1.2, §3.1.3, §3.2.3 "RLVR consistently exceeds or matches the accuracy of the heavily fine-tuned SFT model", §3.3, References "Li et al. (2024d) ... WildChat" |
| 다음 ① | 근거 없음. 핵심 11편 중 마지막입니다. 2026 후보 Nemotron-SFT-Instruction-Following-Chat-v3 카드는 v1 chat을 대체한다고만 적고(GLM-5 다중 샘플 + GenRM 선별 + 무작위 응답 문맥의 사용자 시뮬레이션), v1의 한계를 밝히지 않습니다 | Nemotron-SFT-Instruction-Following-Chat-v3 카드 "The chat split is intended to replace the chat data released in Nemotron-Instruction-Following-Chat-v1" |

## 2. 계보 연결 설계

### 갈래

| 갈래 | 논문(시간순) | 이 갈래가 경쟁한 것 |
|---|---|---|
| 합성 프롬프트 | Self-Instruct → UltraChat → Magpie, PersonaHub | 사람 없이 프롬프트 분포를 얼마나 넓히는가(seed 부트스트랩, 첫 발화 영역 설계 + 사용자 모델, template만 주기, persona 조건) |
| 정선 | LIMA | 양 대신 입력 다양성과 응답 문체 일관성 |
| 실제 사용자 로그 | WildChat | 실제 사용 분포와 공개 가능성(동의, 익명화, 메타데이터) |
| 공개 mix·재생성 | Tulu 3 → SmolTalk, Infinity Instruct, Olmo 3, Nemotron 3 Nano | 여러 원천을 어떻게 고르고 섞고(skill별, 라벨별) 응답을 누가 다시 만드는가 |

UltraChat은 사용자 시뮬레이션 multi-turn이라는 별도 축이 있지만, 프롬프트(첫 발화)를 ChatGPT가 합성하므로 합성 갈래에 둡니다. SmolTalk는 Magpie 방식의 확장이 중심이지만 공개 출처표와 subset 구성으로 공개되므로 mix 갈래에 두고 Magpie에서 화살표를 받습니다. Tulu 3 노드는 17 deck이 주 deck이므로 ①⑤ 한 줄씩만 둡니다.

### 화살표

판정 기준은 뒤 논문의 원문 ①이 앞 논문의 ⑤를 이어받는지입니다. "원문 인용"은 뒤 논문이 앞 논문을 본문에서 인용하는지입니다. 연결 5개, 부분 연결 7개, 출처 라벨 2개, 재료(점선) 2개입니다.

| # | 화살표 | 판정 | 원문 인용 | 뒤 논문 ①의 실제 출처 | 제안 라벨 |
|---|---|---|---|---|---|
| 1 | Self-Instruct → LIMA | 연결 | 있음(§2.2) | LIMA ①의 "양을 최적화한 자동 생성"이 Self-Instruct ⑤의 output 정답률 58%, 16K 이후 정체와 맞고, LIMA는 이 방법들을 직접 인용합니다 | "output 정답 58% · 양 위주 자동 생성" |
| 2 | Self-Instruct → WildChat | 부분 연결 | Alpaca만(§1) | WildChat ①의 "모델·전문가가 만든 데이터는 실제 분포와 다르고 단일 턴"은 Self-Instruct 계열(Alpaca)을 겨냥하지만 Self-Instruct 논문을 직접 인용하지 않습니다. ①의 주된 출처는 외부(실제 사용 데이터가 비공개) 사정입니다 | "모델이 지은 단일 턴 프롬프트(Alpaca 52K)" |
| 3 | LIMA → UltraChat | 연결 | 있음(§1) | UltraChat ①이 소량 정선 방법(LIMA)으로는 Vicuna를 넘지 못했다고 직접 들고, LIMA ⑤의 "사람이 만드는 정선은 늘리기 어렵다"를 자동 생성 대규모화로 받습니다 | "소량 정선은 Vicuna를 못 넘음 · 사람 정선은 확장 불가" |
| 4 | Self-Instruct → UltraChat | 부분 연결 | 있음(관련 연구, Table 5) | UltraChat Table 5가 Self-Instruct·Alpaca를 단일 턴, 사용자 시뮬레이션 없음으로 분류하지만, ①의 주된 서술은 Vicuna와의 격차입니다. 3번과 같은 노드로 들어오는 합류 화살표로 그립니다 | "단일 턴 · 평균 69.8 토큰" |
| 5 | Self-Instruct → Magpie | 연결 | 있음(§1, F.2) | Magpie ①의 "seed와 prompt engineering 의존, 규모가 커질수록 다양성 감소"가 Self-Instruct ⑤의 "자주 본 과제로 쏠림"과 맞고, 같은 생성 모델 100K 비교로 잽니다 | "seed 패턴에 묶인 형식 · 같은 생성기 LC 7.21" |
| 6 | UltraChat → Magpie | 부분 연결 | 있음(§1, Table 1) | Magpie는 UltraChat을 prompt engineering에 기대는 합성 방법으로 묶어 인용하지만 UltraChat ⑤(영어 전용, role exchange)를 지목하지 않습니다. 5번과 합류로 그립니다 | "첫 발화 설계에 기대는 합성 · 같은 base LC 8.29" |
| 7 | WildChat → Magpie | 부분 연결 | 있음(§1, Table 1) | Magpie ①의 "사람 데이터는 시간과 노동이 든다"에 WildChat이 인용되고 WildChat이 가장 강한 기준선입니다. WildChat ⑤(사용자 편향, 독성)를 지목하지는 않습니다 | "사람 로그는 수집 비용 · 기준선 최고 LC 14.62" |
| 8 | Self-Instruct → PersonaHub | 연결 | 있음(§1) | PersonaHub ①의 instance-driven 비판이 Self-Instruct를 대표로 들고, Self-Instruct ⑤의 다양성 한계(드문 지시에 약함)를 seed 밖으로 넓히는 문제로 받습니다 | "다양성이 seed 말뭉치를 못 넘음" |
| 9 | WildChat ⇢ PersonaHub | 재료(점선) | 있음(§4.3) | PersonaHub는 WildChat 지시를 persona 강화 few-shot 시연으로 쓸 뿐 WildChat의 한계를 문제로 삼지 않습니다 | "실제 사용자 지시를 시연으로" |
| 10 | PersonaHub → Tulu 3 | 출처 라벨 | 있음(§3.1.2) | Tulu 3 ①의 "합성은 mode collapse에 빠진다"는 일반 관찰이고, PersonaHub는 그 해법으로 채택됩니다. PersonaHub ⑤(persona 설명이 거침, 수학만 정량 검증)와는 이어지지 않습니다 | "합성의 mode collapse(Tulu 3 §3.1.2) → persona 채택" |
| 11 | WildChat → Tulu 3 | 부분 연결 | 있음(§3.1.1, Table 37) | Tulu 3 ①의 ShareGPT 출처 문제를 WildChat(동의 기반)이 풀고, 다시 Tulu 3는 WildChat·LMSYS 같은 실제 로그가 벤치마크와 겹친다는 새 문제를 냅니다. WildChat ⑤는 오염을 다루지 않습니다 | "동의 받은 로그로 ShareGPT 대체 · 실제 로그는 평가와 겹침" |
| 12 | Magpie → SmolTalk | 연결 | 있음(§5.1) | SmolTalk ①이 MagPie-Pro로 학습한 결과가 낮다고 직접 들고, Magpie ⑤의 수학·추론 약점이 SmolTalk Table 10(GSM8K 14.56)에서 다시 보여 수학 데이터를 따로 섞습니다 | "70B 교사·system prompt 없음 · 수학 약함" |
| 13 | Magpie → Infinity Instruct | 출처 라벨 | 있음(§3.2, Table 5) | Infinity Instruct ①은 좁은 도메인 공개 데이터와 무작위 혼합(외부)에서 왔고, Magpie는 넘어야 할 기준선입니다 | "①은 좁은 도메인 공개 데이터(외부) · 기준 MAGPIE-Pro AE 28.0" |
| 14 | Tulu 3 → Olmo 3 | 부분 연결 | 있음(OLMo 2 mix 기반) | Olmo 3는 Tulu 3 계열 mix 위에서 옛 응답을 교체하고 DPO에 multi-turn을 더해 Tulu 3 ⑤(평균 2.4턴)와 내용상 맞지만, 이를 앞 데이터의 한계로 서술하지 않습니다 | "GPT-3.5·GPT-4 시절 응답 · 평균 2.4턴" |
| 15 | Tulu 3 → Nemotron 3 Nano | 부분 연결 | IF 방법만(§3.1.2) | Nemotron의 사용자 시뮬레이션 multi-turn은 Tulu 3 ⑤와 맞지만 원문은 Tulu 3를 instruction following 방법으로만 인용합니다 | "multi-turn 부족(Tulu 3 §8.3) · 원문 인용은 IF 방법만" |
| 16 | WildChat ⇢ Olmo 3, Nemotron 3 Nano | 재료(점선) | 있음 | 두 논문 모두 WildChat 프롬프트를 원천으로 쓰고 응답을 최신 교사로 새로 만듭니다(Olmo 3 302,406개, Nemotron은 LMSYS와 함께, 수 미공개) | "프롬프트 원천 · 응답은 재생성" |

화살표가 들어오지 않는 출발 노드에는 ①의 출처 라벨을 붙입니다. Self-Instruct는 "사람이 쓴 instruction 데이터의 비용과 좁은 과제(외부: PromptSource, SuperNI)"입니다. WildChat은 2번이 부분 연결이므로 노드에 "실제 사용 데이터는 비공개(외부)"를 함께 적습니다. Infinity Instruct는 13번 라벨이 출처를 밝히고, Olmo 3와 Nemotron 3 Nano는 노드에 "원문은 앞 데이터 한계를 밝히지 않음"을 적습니다. Magpie와 PersonaHub는 같은 달(2024-06)에 나와 서로 인용하지 않으므로 둘 사이에는 화살표를 두지 않습니다. Infinity Instruct는 arXiv가 2025-06이지만 Magpie를 기준선으로 비교하므로 Magpie 뒤에 둡니다.

## 3. 통념을 뒤집은 논문

### LIMA: 단독 장 추천

- 통념: ChatGPT 수준의 정렬에는 수백만 개 instruction tuning 데이터와 수백만 번의 사람 상호작용으로 모은 RLHF가 필요합니다(2305.11206 §1 "Existing alignment methods require significant amounts of compute and specialized data").
- 반례와 조건: LLaMA 65B를 사람이 고른 1,000개(약 75만 토큰)로 SFT만 하면, 같은 base를 52,000개로 학습한 Alpaca 65B와 RLHF를 거친 DaVinci003보다 사람 평가에서 선호됩니다(§4.2, Fig. 1). 7B 통제 실험에서 데이터를 16배로 늘려도 점수가 평탄하고, 품질 필터 유무가 0.5점 차이를 냅니다(§5).
- 단서: 선호 평가는 단일 턴 300개 프롬프트이고 수치는 그림에만 있습니다. 대화는 30개 대화 예시를 더해야 버팁니다(§6). 뒤 논문은 반대 방향의 수치를 냅니다. Self-Instruct는 16K까지 이득이 오르고(2212.10560 §4.5), Tulu 3는 SFT 데이터를 늘릴수록 평균이 오르며 GSM8K가 크게 오른다고 적고(2411.15124 §4.2 "Amount of SFT Data"), Infinity Instruct는 수학·추론이 데이터 양과 함께 계속 오른다고 적습니다(2506.11116 §3.3). 장 본문에 "정렬 형식은 소량으로, 수학·추론 같은 능력은 양으로"라는 조건을 둡니다.
- 제안 제목: "통념: 정렬에는 수백만 예시와 RLHF → LIMA: LLaMA 65B에서는 정선 1,000개 SFT가 Alpaca 65B(52K)·DaVinci003보다 선호됨(단일 턴 사람 평가)"

### Magpie: 단독 장 추천

- 통념: 합성 프롬프트는 seed 예시와 prompt engineering이 있어야 하고(2406.08464 §1), 실제 사용자 프롬프트(WildChat, ShareGPT)가 합성 프롬프트보다 낫습니다(2405.01470 §1 "differ in distribution from real-world interactions").
- 반례와 조건: 같은 Llama-3-8B base와 같은 SFT 설정에서 template만 넣어 뽑고 필터를 건 Magpie 300K가 AlpacaEval 2 LC 22.66(Air)·25.08(Pro)로 WildChat 652K(14.62)와 ShareGPT 112K(9.73)를 넘고, 같은 생성 모델로 만든 Self-Instruct 100K(7.21)의 약 세 배입니다(Table 1, Table 11).
- 단서: WildChat·ShareGPT의 응답은 GPT-3.5·GPT-4가, Magpie 응답은 Llama-3-70B·8B-Instruct가 만들어 프롬프트 출처와 응답 생성기가 같이 바뀝니다. Magpie 응답을 Qwen2-7B-Instruct로 바꾸면 LC 15.01로 WildChat(14.62)과 비슷해집니다(Table 14). Open LLM 벤치마크 평균은 WildChat과 같은 수준이고(62.25 대 62.34) 수학은 떨어집니다(Table 3). 제목의 범위를 AlpacaEval 2·Arena-Hard로 한정합니다.
- 제안 제목: "통념: 합성 프롬프트에는 seed가 필요하고 실제 사용자 프롬프트가 낫다 → Magpie: template만으로 뽑은 300K가 같은 Llama-3-8B에서 WildChat 652K보다 AlpacaEval 2 LC 14.62 → 25.08(응답 생성기도 다름)"

### "응답 재생성이 원천보다 중요"(Olmo 3·Nemotron 3 Nano): 조건부

- 통념: 프롬프트 원천(실제 로그 대 합성)이 chat 데이터 품질을 정합니다. 조사 파일은 2025~2026 recipe가 프롬프트 틀을 유지하고 응답만 최신 교사로 재생성한다고 정리합니다(조사 파일 5줄).
- 원문 확인: Olmo 3와 Nemotron 3 Nano는 응답을 재생성했다고 적을 뿐, 재생성 전후를 비교한 SFT 통제 비교가 없습니다(2512.13961 §5.2.2, 2512.20848 §3.1.2). 오히려 Olmo 3는 DPO 데이터에서 응답 생성 모델을 최신으로 바꾸면 chosen·rejected 대비가 사라져 이득이 없었다고 보고합니다(§5.5). 같은 방향의 통제 근거는 더 이른 논문에 있습니다. Self-Instruct는 같은 instruction의 output만 InstructGPT003으로 다시 만들어 10% 높였고(2212.10560 §4.5, Fig. 7 그림), Magpie는 같은 프롬프트에서 응답 생성기만 바꿔 LC 22.66 → 15.01 차이를 냈습니다(2406.08464 Table 14). Tulu 3는 기존 응답 중 최선을 고르는 rejection sampling의 이득이 작았다고 적습니다(2411.15124 §8.2).
- 조건부로 둔 이유: 주장의 주인공인 Olmo 3·Nemotron에 근거가 없고, 근거는 Self-Instruct(그림 수치)와 Magpie 부록에 흩어져 있습니다.
- 받는 조건: 단독 장을 둔다면 "응답 생성기만 바꾼 통제 비교" 장으로 Self-Instruct §4.5와 Magpie Table 14를 나란히 두고, Olmo 3·Nemotron은 "채택(통제 비교 없음)"으로 표시합니다. 받지 않으면 Olmo 3 변화 장에 "GPT-4.1 교체 ablation 없음"을, Magpie 구축 장 해설에 Table 14를 한 줄씩 둡니다.
- 제안 제목: "통념: 프롬프트 원천이 품질을 정한다 → 같은 프롬프트에서 응답 생성기만 바꾸면 Magpie LC 22.66 대 15.01(Olmo 3·Nemotron의 재생성은 통제 비교 없음)"

### Infinity Instruct의 규모 곡선: 조건부

- 통념: LIMA 이후 "SFT는 양보다 품질" 기준이 퍼졌습니다(조사 파일 55줄).
- 반례와 조건: Qwen2.5-1.5B를 reward 점수 순으로 고른 데이터 양을 늘려 학습하면 기초·대화 과제 모두 계속 오르고, 특히 MATH·GSM-8K가 크게 오릅니다. 저자는 "large-scale instruction datasets are necessary"라고 결론 냅니다(2506.11116 §3.3, Fig. 4).
- 조건부로 둔 이유: 수치가 Fig. 4 그림에만 있고, 데이터는 품질 순으로 골라 늘렸으므로 양과 품질이 분리되지 않습니다. LIMA의 반례라기보다 "어떤 능력을 재는가"의 차이입니다.
- 받는 조건: 단독 장을 둔다면 LIMA 단독 장 바로 뒤가 아니라 Infinity Instruct 구축 장 뒤에 "LIMA와 반대 방향" 대비 장으로 둡니다. 받지 않으면 LIMA 단독 장의 단서 한 줄로 충분합니다.

### 후보에서 뺀 것

- WildChat의 "원시 로그만으로 강한 chat 모델"(2405.01470 §1)은 Vicuna(ShareGPT)와 MT-bench 6.35 대 6.13 차이라 통념의 반례가 아니라 ②를 입증하는 ④입니다.
- Olmo 3의 "chat 모델도 reasoning SFT를 먼저"(Table 29, 평균 44.5 → 47.8)는 새로운 순서 제안이지만 AlpacaEval은 27.0 → 27.1로 그대로여서 chat 품질의 반례가 되지 못합니다. Olmo 3 구축 장 ④에 둡니다.
- Nemotron 3 Nano의 "짧은 RLVR이 오래 학습한 SFT를 넘는다"(§3.2.3)는 chat 데이터가 아니라 학습 단계에 관한 주장이라 이 deck의 범위 밖입니다. Nemotron ⑤에 한 줄로 둡니다.
- PersonaHub의 "7B가 MATH 64.9로 gpt-4-turbo-preview 수준"은 persona 유무 통제 비교가 없고 수학 결과라 chat deck의 단독 장 근거가 되지 못합니다.

## 4. 조사 파일과 어긋난 서술

[조사 파일](../../research/09-general-instruction.md)의 줄 번호 기준입니다. 원문과 다른 서술 4곳, 원문 본문에 있는데 미확인으로 둔 서술 4곳으로 모두 8곳입니다.

원문과 다른 서술:

1. 30줄: WildChat ①을 "ShareGPT류 로그는 동의·메타데이터가 불명확했습니다"로 적습니다. WildChat 원문에는 이 지적이 없습니다. ShareGPT가 사용 동의 없이 공유된 "questionable legal provenance" 데이터라는 지적은 Tulu 3의 것입니다(2411.15124 §3.1.1). WildChat 원문의 ①은 실제 사용 데이터가 대부분 비공개라 전문가 정선 데이터에 기대는데 그 데이터는 실제 분포와 다르고 대개 단일 턴이라는 점입니다(2405.01470 §1).
2. 37줄: Nemotron 3 Nano ①을 "실제 프롬프트는 대부분 단일 턴이었습니다"로 적습니다. 원문 General Chat 절에는 동기 서술이 없고 "The data is extended to multi-turn by having the same language model simulate the user"라는 방법만 있습니다(2512.20848 §3.1.2). 원문이 밝힌 동기는 SFT 전체의 "quality and diversity"와 "multi-step and multi-turn agentic tasks" 강조입니다(§3.1).
3. 79줄: Tulu 3 Persona subset이 "Olmo 3 Dolci에도 그대로 들어갑니다"라고 적습니다. Dolci Instruct SFT에는 Persona MATH·GSM·Algebra·Python이 들어가지만 Persona IF는 SFT에 없고(DPO에 6,667개), 대신 Dolci Tülu 3 Precise IF 136,833개가 들어갑니다(2512.13961 Table 30, Dolci-Instruct-SFT 카드). Think SFT에서는 Persona IF 프롬프트를 새 persona(Nemotron-Personas)로 다시 만듭니다(§4.2.1). 개수도 필터 후 조금 다릅니다(Persona MATH 149,960 → 149,958, Algebra 20,000 → 19,999).
4. 5줄, 36줄: Olmo 3를 "Tulu 3 mix의 응답은 GPT-3.5·GPT-4 시절 것이었습니다 → 같은 프롬프트 계보를 유지하고 응답을" 다시 생성한 것으로 적습니다. 원문은 OLMo 2 Instruct mix를 기반이라 적고(§5.2), function calling 신규 데이터, 새 IF·science 프롬프트, WildChat 프롬프트 추가(Tulu 3 100,000 → Dolci 302,406)를 함께 합니다(§5.2.2). 옛 응답을 앞 데이터의 한계로 측정하거나 서술하지도 않으므로 ①은 "원문은 앞 데이터 한계를 밝히지 않음"으로 써야 합니다.

원문 본문에 있는데 미확인으로 둔 서술:

5. 27줄, 150줄: Self-Instruct 규모를 "미확인(abstract에 수치 없음)"으로 둡니다. 본문 §3.1 Table 1이 instruction 52,445개, instance 82,439개를 적고, §1은 "a large synthetic dataset of 52K instructions"를 공개한다고 적습니다(2212.10560).
6. 59~60줄, 151줄: UltraChat의 역할 분담과 필터를 미확인으로 둡니다. 원문은 "two separate ChatGPT Turbo APIs ... one plays the role of the user"로 두 인스턴스를 쓰고(§1), 사용자 모델에 다양한 사용자 성격을 지시해 role exchange를 막고, 생성 후 필터와 지나친 감사 표현 제거를 적용한다고 적습니다(§4.4).
7. 35줄, 95~96줄, 159줄: Infinity Instruct의 "앞 데이터의 한계 서술은 미확인", 단계별 구성 미확인으로 둡니다. 원문 Abstract가 "existing open-source instruction datasets often concentrate on narrow domains, such as mathematics or coding"을 들고, §2.1 Table 2가 OpenHermes 학습 Mistral-7B와 GPT-3.5의 격차를 잽니다. 파이프라인은 §2.3~2.4에 있습니다(Qwen1.5-72B로 1단계 26개·2단계 1만 5천여 개 라벨, Qwen1.5-7B로 9M 중 1.2M seed 선별, Evol-Instruct 4개 전략, GPT-4로 Mistral-7B·Llama3-8B 응답을 진단해 약점 지시를 다음 evolution에 투입, BGE 유사도 0.3으로 오염 제거).
8. 90줄, 156줄: SmolTalk의 3턴 구성과 필터 모델(Llama-3.1-8B-Instruct, Llama-Guard-3-8B, ArmoRM, gte-large)을 "vault 노트 기준"으로 둡니다. SmolLM2 원문 §5.1.1이 모두 적습니다(2502.02737).

원문과 다르지는 않지만 deck에서 보완할 곳도 적습니다. 58줄의 UltraChat "규모, 평균 대화 길이, 다양성, 일관성에서 낫다"는 초록 주장과 같지만, 원문 Table 5에서 주제 다양성은 GPT4ALL보다 약간 낮고(0.702 대 0.692) 일관성은 Baize와 같습니다(9.06). 61줄의 "LLM이 사용자 역할을 맡는 발상이 Nemotron 3 Nano로 이어진다"는 해석이며, Nemotron 원문은 UltraChat을 인용하지 않습니다. 67줄의 WildChat 5.8 → 19.2는 OLMo 2 위 100K base mix 실험이라는 조건을 붙여야 합니다(2512.13961 Table 28). 143줄의 "SFT blend에서 chat 28.6%"는 Nemotron 원문 Fig. 5 그림에만 있어 HTML 본문 텍스트로 확인하지 못했습니다. Infinity Instruct는 같은 Llama3.1-8B 결과가 Table 3(AlpacaEval 33.9, Arena-Hard 33.7)과 Table 5(34.0, 38.9)에서 달라 deck에는 Table 5를 쓰고 불일치를 각주로 둡니다. Nemotron 3 Nano 참고문헌은 WildChat을 "Li et al. (2024d)"로 잘못 적었으므로 deck 각주는 Zhao et al.(2405.01470)로 씁니다.

## 5. 장 구성 제안

논문 장은 시간순이고, 계보도의 갈래 색으로 구분합니다. 각 논문의 첫 장(변화 장)에 ①②, 마지막 장(구축 장)에 ④⑤를 둡니다. 구축 장 제목은 "막힌 점 → 바꾼 것 → 통제 비교 결과"로 씁니다. Tulu 3는 논문 장 없이 계보도 노드와 요약표에만 둡니다.

| 순서 | 장 | 화면에 둘 핵심 |
|---|---|---|
| 1 | 표지 | |
| 2 | 결론 | 2022~2023 LLM이 프롬프트·응답을 함께 지음 → 2024 실제 로그와 template·persona 합성으로 프롬프트 분포 확장 → 2025 공개 mix에 실제 프롬프트 + 최신 교사 응답 + 사용자 시뮬레이션 multi-turn. 재생성의 효과는 통제 비교가 이른 논문에만 있다는 단서 |
| 3~5 | 동기 3장 | 어려움마다 한 장: 프롬프트를 어디서 얻나(→ Self-Instruct, WildChat, Magpie), 다양성을 어떻게 넓히나(→ UltraChat, PersonaHub, Infinity), 응답과 대화 구조를 누가 만드나(→ LIMA, SmolTalk, Olmo 3, Nemotron) |
| 6 | 계보도 | 2절의 네 갈래와 화살표 16개, 출발 노드 출처 라벨, Tulu 3 노드(①⑤ 한 줄) |
| 7~8 | 차별점 축 2장 | 프롬프트 쪽(출처, 다양성 장치, 오염), 응답 쪽(교사, 대화 구조, 공개 단위) |
| 9 | Self-Instruct 변화 장 | 사람이 쓴 NLP 과제(SuperNI) → seed 175개 부트스트랩 52,445개 |
| 10 | Self-Instruct 구축 장 | "사람 데이터는 비싸고 좁았다 → 모델이 지시·입력·출력 생성 → 같은 GPT3·50K에서 T0 37.9 대 39.9" · output 정답 58% |
| 11 | LIMA 변화 장 | 수백만 예시 + RLHF → 정선 1,000개(Stack Exchange·wikiHow·저자 작성) |
| 12 | LIMA 구축 장 | "양을 최적화했다 → 입력 다양성 + 문체 일관성 → 7B 통제 실험 품질 필터 +0.5점, 16배 양은 평탄" · 대화 예시 30개 |
| 13 | LIMA 단독 장 | 3절 제목, 뒤 논문의 반대 방향 수치(Tulu 3, Infinity) |
| 14 | UltraChat 변화 장 | 한 번에 생성한 대화 → 세 영역 첫 발화 + 사용자 모델 ChatGPT |
| 15 | UltraChat 구축 장 | "공개 모델이 Vicuna를 못 넘었다 → 147만 대화(평균 3.8턴) → 통제 비교 없음, Vicuna 대비 9.02 대 8.96" |
| 16 | WildChat 변화 장 | 모델·전문가가 지은 단일 턴 프롬프트 → 동의 받은 실제 대화 104만 개(68개 언어, 41% multi-turn) |
| 17 | WildChat 구축 장 | "실제 사용 데이터가 비공개였다 → opt-in 수집·익명화 → Vicuna와 같은 설정 MT-bench 6.13 대 6.35" · IT 사용자 편향, 독성 10.46% |
| 18 | Magpie 변화 장 | seed + prompt engineering → user 차례 직전 template만 입력 |
| 19 | Magpie 비교 장 | Table 1의 같은 base 비교(WildChat, ShareGPT, UltraChat, OpenHermes, 공식 Instruct) |
| 20 | Magpie 구축 장 | "합성이 seed에 묶였다 → template 추출 4M 중 300K → 같은 생성기 100K에서 Self-Instruct 7.21 대 20.17" · 수학 약점 |
| 21 | Magpie 단독 장 | 3절 제목, 응답 생성기 단서(Table 14) |
| 22 | PersonaHub 변화 장 | seed instance 기반 합성 → persona 10억 개(Text-to-Persona, Persona-to-Persona) |
| 23 | PersonaHub 구축 장 | "다양성이 seed를 못 넘었다 → persona 조건 합성 → 통제 비교 없음, Qwen2-7B MATH 64.9" · 채택 근거로 Tulu 3의 Persona 제거 시 IFEval 72.8 → 53.6 한 줄 |
| 24 | SmolTalk 변화 장 | MagPie-Pro(70B, system prompt 없음) → MagPie-Ultra(405B, system prompt, 3턴) + Smol 3종 |
| 25 | SmolTalk 구축 장 | "공개 데이터 SFT가 경쟁 모델보다 낮았다 → MagPie-Ultra 431K 중심 1.1M → 같은 base IFEval 30.45 → 48.16" · 수학은 따로 |
| 26 | Infinity Instruct 변화 장 | 공개 데이터 무작위 혼합 → 라벨 기반 선별 7.4M + evolution·진단 1.5M, 두 단계 학습 |
| 27 | Infinity Instruct 구축 장 | "좁은 도메인 공개 데이터 → 1억 개 풀에서 선별·합성 → 같은 Llama3.1-8B AlpacaEval MAGPIE-Pro 28.0 대 34.0" · 대화 데이터 97.7% 단일 턴 |
| 28 | Olmo 3 변화 장 | OLMo 2(Tulu 3 계열) mix의 GPT-3.5·GPT-4 응답 → GPT-4.1 응답, WildChat 302,406개, Think SFT에서 출발 |
| 29 | Olmo 3 구축 장 | "원문은 앞 데이터 한계를 밝히지 않음 → 실제 프롬프트 확대 + 응답 교체 → WildChat 추가 AlpacaEval 5.8 → 19.2(OLMo 2 위)" · 재생성 ablation 없음 |
| 30 | Nemotron 3 Nano 변화 장 | 실제 프롬프트(LMSYS, WildChat) + 교사 3종 응답 + 같은 모델의 사용자 시뮬레이션 |
| 31 | Nemotron 3 Nano 구축 장 | "원문은 앞 데이터 한계를 밝히지 않음 → 사용자 시뮬레이션 multi-turn → 통제 비교 없음, Arena-Hard-V2 67.65(RLHF 후)" · chat 필터·수 미공개 |
| 32~33 | 요약표 2장 | 갈래별로 나눠 11행(데이터, 연도, 갈래, 프롬프트 출처, 응답 생성기, 규모). Tulu 3 행은 17 deck 참조 표시 |
| 34 | 2026년 12월 채택 현황 | 조사 파일 133~146줄의 공개 recipe 구성 |
| 35~36 | 남은 문제 2장 | 2026 후보 6편(IF-Chat-v3, PersonaFactory, CoDIT, Vela, PersonaForge, TuluTalk)을 ①② 한 줄씩. Tulu 3 ⑤(공개 judge의 최선 응답 선택 한계)에서 IF-Chat-v3의 GenRM 선별로, Infinity·Tulu 3의 단일 턴 편중에서 PersonaForge의 사용자 시뮬레이션으로 이어 붙임. 후보 6편은 이번에 원문을 읽지 않았으므로 deck 제작 전에 ①② 원문 확인이 필요함 |
| 37 | 마무리 | |

예상 장 수는 37장입니다. 논문 장은 10편 × 2장에 Magpie 비교 장 1장을 더한 21장이고, 단독 장 2장(LIMA, Magpie)이 더해집니다. 조건부 단독 장을 받으면 "응답 생성기 통제 비교" 장이 Magpie 단독 장 뒤에, "Infinity 규모 곡선" 장이 Infinity Instruct 구축 장 뒤에 들어가 39장이 됩니다.

## References

- [1] Self-Instruct: Aligning Language Models with Self-Generated Instructions, arXiv:2212.10560 (v2), https://arxiv.org/html/2212.10560
- [2] LIMA: Less Is More for Alignment, arXiv:2305.11206 (v1), https://arxiv.org/html/2305.11206
- [3] Enhancing Chat Language Models by Scaling High-quality Instructional Conversations, arXiv:2305.14233 (v1), https://arxiv.org/html/2305.14233
- [4] WildChat: 1M ChatGPT Interaction Logs in the Wild, arXiv:2405.01470 (v1), https://arxiv.org/html/2405.01470
- [5] Magpie: Alignment Data Synthesis from Scratch by Prompting Aligned LLMs with Nothing, arXiv:2406.08464 (v2), https://arxiv.org/html/2406.08464
- [6] Scaling Synthetic Data Creation with 1,000,000,000 Personas, arXiv:2406.20094 (v3), https://arxiv.org/html/2406.20094
- [7] Tülu 3: Pushing Frontiers in Open Language Model Post-Training, arXiv:2411.15124 (v5), https://arxiv.org/html/2411.15124
- [8] SmolLM2: When Smol Goes Big, Data-Centric Training of a Small Language Model, arXiv:2502.02737 (v1), https://arxiv.org/html/2502.02737
- [9] Infinity Instruct: Scaling Instruction Selection and Synthesis to Enhance Language Models, arXiv:2506.11116 (v1), https://arxiv.org/html/2506.11116
- [10] Olmo 3, arXiv:2512.13961 (v2), https://arxiv.org/html/2512.13961
- [11] Nemotron 3 Nano: Open, Efficient Mixture-of-Experts Hybrid Mamba-Transformer Model for Agentic Reasoning, arXiv:2512.20848 (v1), https://arxiv.org/html/2512.20848
- [12] allenai/tulu-3-sft-mixture 데이터셋 카드, https://huggingface.co/datasets/allenai/tulu-3-sft-mixture
- [13] allenai/Dolci-Instruct-SFT 데이터셋 카드, https://huggingface.co/datasets/allenai/Dolci-Instruct-SFT
- [14] nvidia/Nemotron-SFT-Instruction-Following-Chat-v3 데이터셋 카드, https://huggingface.co/datasets/nvidia/Nemotron-SFT-Instruction-Following-Chat-v3
- [15] 조사 파일: [research/09-general-instruction.md](../../research/09-general-instruction.md)
- [16] 시리즈 공통 원칙: [PRINCIPLES.md](../PRINCIPLES.md) "논문 서사" 절
