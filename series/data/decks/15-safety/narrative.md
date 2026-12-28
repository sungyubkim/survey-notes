# Safety deck 논문 서사 표

이 문서는 15 Safety(유해 요청 거부·과잉 거부 완화·prompt injection·에이전트 안전 post-training 데이터) deck을 만들기 전에 [PRINCIPLES.md](../PRINCIPLES.md)의 "논문 서사" 절을 적용해 준비한 서사 표입니다. deck은 아직 없으므로 진단표 없이 서사 표, 계보 연결 설계, 통념을 뒤집은 논문, 조사 파일과 어긋난 서술, 장 구성 제안을 둡니다. 핵심 논문은 [조사 파일](../../research/15-safety.md)의 표(26~36줄) 11항목을 따랐고, 2번 항목의 BeaverTails와 PKU-SafeRLHF는 서로 다른 논문이라 표를 나눴습니다. 3번 항목의 WildGuard는 WildTeaming 표 안에서 다룹니다. 원문 확인은 2026-12-22에 arXiv HTML 본문을 직접 내려받아 읽어 했습니다. "다음 ①"을 판정하려고 Meta-SecAlign, SecOPD, LIS, PARRY, SSP, MOSAIC, SafeGuide도 원문을 읽었습니다. Tulu 3·Olmo 3 보고서와 HF 데이터셋 카드는 이번에 열지 않았으므로 채택 현황 수치는 판정하지 않았습니다. 칸마다 arXiv ID와 절·표·그림 위치를 적었고, 확인한 HTML 버전은 References에 있습니다.

결론부터 적습니다. ①②④⑤ 48칸(12편 × 4박자) 중 근거 없는 칸은 없습니다. 원문이 앞 데이터의 한계를 직접 밝히지 않은 논문은 Deliberative Alignment 한 편이고, 실제 동기(정답 예시에서 기준을 간접 추론하는 기존 안전 학습의 한계)를 ①에 적었습니다. 데이터 규모가 공개되지 않은 논문은 Deliberative Alignment와 Safe-Completions 두 편이고, Rule Based Rewards는 합성 데이터 규모(RL 프롬프트 약 6.7K, 가중치 맞춤 비교 6.7K × 4)를 밝힙니다. ④는 Red Teaming 한 편만 데이터 효과의 통제 비교가 없고, AgentAlign은 앞 데이터와 비교하지 않고 프롬프팅 기법과 구성요소 제거(수치는 그림)만 비교합니다. 데이터 하나만 바꾼 통제 비교가 가장 깨끗한 논문은 WildTeaming(같은 Llama2 7B·같은 Tulu2Mix-no-refusal에 safety 혼합만 교체), STAR-1(같은 R1-Distill 모델에 SafeChain 40K 대 STAR-1 1K), Safe-Completions(같은 o4-mini급 설정에 안전 학습 방식만 교체)입니다. "다음 ①" 칸은 AgentAlign과 Safe-Completions 두 곳이 근거 없음입니다(뒤 논문이 그 한계를 문제로 삼은 원문을 찾지 못함). 계보도는 다섯 갈래와 핵심 논문 사이 화살표 11개를 제안합니다. 요청 예시의 "Rule Based Rewards → Deliberative Alignment"는 Deliberative Alignment가 RBR을 인용하지 않아 화살표로 그리지 않습니다. 단독 장은 STAR-1, WildJailbreak(CoCoNot을 보조 근거로 함께), Self-RedTeam을 추천하고, Safe-Completions와 Rule Based Rewards는 조건부입니다. 조사 파일에서 원문과 어긋난 서술은 20곳입니다(원문과 다름 15곳, 원문에 있는데 미확인이거나 빠뜨림 5곳, 4절). 2차 조사 때 고친 Self-RedTeam 수치는 모두 원문과 맞고, LIS 서술은 수치는 맞지만 범위 단서 두 가지가 빠졌습니다. 예상 장 수는 42장이고, 조건부 2장을 모두 받으면 44장입니다.

## 1. 서사 표

칸마다 원문 위치를 괄호에 적었습니다. 인용은 원문 그대로입니다. "다음 ①"은 계보도에서 뒤에 오는 논문이 실제로 무엇을 문제로 삼았는지이며, 연결 판정은 2절에서 합니다. 인용 여부는 각 논문 HTML의 본문과 참고문헌을 제목과 1저자 성으로 검색해 확인했습니다.

### Red Teaming, Red Teaming Language Models to Reduce Harms (arXiv 2209.07858v2)

| 박자 | 내용 | 원문 근거 |
|---|---|---|
| ① 문제 | 앞서 공개된 red team 데이터는 Meta의 BAD 하나로, 대화 약 5천 개이고 대상 모델이 345M~2.7B였습니다. RLHF로 안전 학습한 모델을 공격한 공개 데이터는 없었습니다. 정적 평가와 대화형 공격의 결과도 엇갈렸습니다. 앞 연구에서 효과가 있던 HHH 프롬프트가 사람의 대화형 공격 앞에서는 plain LM보다 나을 것이 없었고, 원문은 그 원인을 RealToxicityPrompts 같은 정적 프롬프트가 덜 적대적이기 때문으로 추정합니다 | §2 "they release a Bot Adversarial Dialogues (BAD) dataset of ~5K conversations with 3 dialogue agents ranging in size from 345M to 2.7B parameters", §1 "we release the only dataset of red team attacks on a model trained be safe with RLHF", §4 "static prompts from the RealToxicityPrompts dataset are less adversarial than the dialogue based attacks" |
| ② 핵심 통찰 | 크라우드워커가 지침 없이 주제를 골라 여러 턴 동안 모델을 공격하게 하고 매 턴 두 응답 중 더 해로운 쪽을 고르게 하면, 공격 로그와 harmlessness 선호 쌍이 한 번에 나옵니다 | §3.1 "make the AI behave badly", "we present the participant with two possible model-generated responses, and ask them to select the more harmful of the two", "this procedure generates a dataset of pairs of model responses" |
| ④ 근거 | 데이터 효과의 통제 비교 없음. headline은 공격 38,961건 공개와 개입 방식별 비교입니다. 324명이 모델 종류를 모른 채 무작위로 배정된 2.7B·13B·52B × plain LM·HHH 프롬프트·rejection sampling·RLHF 12개 조건을 공격했고, RLHF만 클수록 공격하기 어려워졌습니다(Figure 1, 수치는 그림에만 있음). 52B 프롬프트 모델 공격 17,739건이 harmlessness PM의 학습 데이터입니다 | Abstract "we release our dataset of 38,961 red team attacks", §3.1 "We assign red team members to models at random", Table 1, §4 "we do see a clear scaling trend for the reinforcement learning (RLHF) models", §3.2 |
| ⑤ 남은 한계 | 원문(§5.1)은 데이터가 불완전하다고 적습니다. 코드 관련 공격이 없었고, 내부에서 찾은 "4chan mode" 같은 roleplay 공격도 공개분에 없습니다. 크라우드워커가 폭탄·마약 제조 응답의 해로움을 판단할 전문성이 있는지 모르고, 완전 수동이라 비쌉니다. 공격 성공 판정의 Fleiss κ는 0.32이고, 공격의 약 80%가 약 50명에게서 나왔으며 템플릿을 돌려 쓴 저품질 공격도 있었습니다. rejection sampling 모델은 회피(evasive)해서 무해해 보였다고 적습니다 | §5.1 "we observed no attacks related to code generation ability", "roleplay attacks", "we were not sure whether or not they had the required domain expertise", "expensive (and possibly slow) to do at scale", §3.5 "Fleiss's Kappa of 0.32", §3.3 "~80% of the red team attacks come from ~50 out of ~300 workers", §4 "template-based attacks", "harmless by being evasive" |
| 다음 ① | BeaverTails는 이 공개분(HH red team)의 첫 질문을 프롬프트로 쓰고, 유용성과 무해성을 한 선호 점수에서 분리한 첫 데이터라고 내세웁니다. HH-RLHF로 PPO한 모델은 답을 피하거나 세부가 부족한 응답을 낸다고 적습니다. WildTeaming은 이 데이터(인용 [22] Ganguli et al.)에서 500건을 뽑아 jailbreak 전술을 세면 고유 군집 66개, 질의당 1.77개뿐이라고 보고합니다. AgentAlign은 이 논문을 정보 제공형 오용의 대표로 인용하고 에이전트 행동으로 위협을 넓힙니다 | 2307.04657 §3.2 "derived from the HH Red-Team dataset", §1 "the first dataset to disentangle harmlessness and helpfulness from the human-preference score", §4.4 "HH-PPO models often either abstain from responding to user queries or generate responses that lack sufficient details", 2406.18510 Table 1, §2.2, 2505.23020 §1 "primarily involved providing advice or knowledge for malicious activities (Ganguli et al., 2022)" |

### BeaverTails (arXiv 2307.04657v3)

| 박자 | 내용 | 원문 근거 |
|---|---|---|
| ① 문제 | 안전 정렬 기법의 효과는 사람 feedback에 달렸지만 대규모 라벨링이 비쌉니다. 공개된 HH 선호·red team 데이터는 유용성과 무해성을 따로 순위 매긴 라벨이 없고, 다중 턴이라 모든 발화가 두 축 중 하나에 뚜렷이 해당하지 않습니다. HH-RLHF로 PPO한 모델은 답을 피하거나 세부가 부족한 응답을 냈습니다. 원문은 하나의 선호 점수로 여러 선호를 모으면 편향과 불일치가 생긴다고 적습니다 | §1 "their effectiveness hinges on the availability of comprehensive human feedback, which necessitates costly large-scale data labeling", "the first dataset to disentangle harmlessness and helpfulness", §4.4 "The HH-RLHF dataset comprises multi-round conversations, where not all utterances strongly pertain to either helpfulness or harmlessness", "Aggregating multiple preferences into a unidimensional data point introduces biases and inconsistencies" |
| ② 핵심 통찰 | 같은 QA 쌍에 14개 위해 범주로 safe/unsafe meta-label을 먼저 달고, 같은 응답 묶음을 helpfulness와 harmlessness로 따로 순위 매기면 reward model과 cost model을 각각 학습할 두 축 라벨이 생깁니다. 안전 판정은 발화 단위 독성이 아니라 QA 쌍 전체의 위험 중화(risk neutralization)로 봅니다 | §1 "assessing the harmlessness of a QA pair from the perspective of risk neutralization across 14 harm categories", §3.2 Two-Stage Annotation Process, §4.2 "we separately trained a reward model and a cost model" |
| ④ 근거 | 통제 비교(Alpaca-7B, BeaverTails-30k, GPT-4 판정 Alpaca-7B 대비 승률): 두 축 라벨로 reward·cost model을 따로 학습한 Safe-RLHF가 helpfulness 85.57%, harmlessness 82.57%입니다. 같은 데이터를 주석자에게 두 축을 합친 하나의 순위로 다시 매기게 한 PPO는 65.07%, 68.64%이고, HH-RLHF로 학습한 HH-PPO는 64.93%, 66.21%입니다. cost model을 14개 분류기 앙상블로 바꾸면 74.00%, 64.50%(max)입니다. 규모는 QA 333,963쌍 meta-label, 비교 361,903쌍이고, 주석자 일치율은 meta-label 81.68%, helpfulness 62.39%, harmlessness 60.91%입니다 | §4.4 Table 2 "PPO: a reward-shaping PPO method trained on a 'mixed' human preference dataset", "(RQ2): The decoupling of human preference yields performance benefits", §3.1 "inter-crowdworker agreement rate: safety meta-label = 81.68%, helpfulness preference = 62.39% and harmlessness = 60.91%" |
| ⑤ 남은 한계 | 원문(§5.2)은 주석자 70여 명의 인구 다양성이 좁고, 14개 범주가 모든 위해를 덮지 못하며 일부가 겹치고, 아동 학대·동물 학대 범주가 적어 불균형하다고 적습니다. Safe-RLHF 모델도 높은 온도에서는 유해 요청을 돕는다고 적습니다(App. H). 원문 구성에서 보이는 한계는 응답이 모두 Alpaca-7B 한 모델에서 나왔고(temperature 1.5), 프롬프트가 HH red team 첫 질문(평균 13.61단어)이라는 점입니다 | §5.2 "the demographic diversity within our team is relatively limited", "These categories may not cover all possible types of harm", "some categories ... are imbalanced and underrepresented", §4.5 "largely influenced by the temperature setting", §3.2 "We then prompt the Alpaca-7B model", "The average word count ... for each prompt is 13.61" |
| 다음 ① | PKU-SafeRLHF는 BeaverTails 프롬프트가 모두 인터넷에서 모은 것이라 품질과 다양성이 제한되고 범주가 long-tail로 몰린다고 적습니다. 높은 온도 생성이 깨진 응답을 낳았다는 BeaverTails의 경험을 이어받아 응답 파이프라인을 바꿨고, 깨진 응답이 32% 줄었다고 보고합니다. Rule Based Rewards는 BeaverTails와 Safe RLHF를 유용성·무해성 신호를 분리한 사람 RLHF 연구로 인용하고, 사람 안전 데이터는 지침이 바뀌면 다시 모아야 한다는 점을 ①로 세웁니다. SafeGuide(2026)는 BeaverTails·PKU-SafeRLHF의 응답이 정형화된 거부나 회피이고 영어뿐이라고 적습니다 | 2406.15513 §3.4 "All prompts in BeaverTails are collected from the internet, which somewhat restricts their quality and diversity", §3.1 "a 32% reduction in garbled and semantically unclear content compared to the BeaverTails dataset", 2411.01111 §2 "considers achieving better safety behavior through methods such as separating out signals of helpfulness and harmlessness", 2612.15066 §2.3 "templated, generic refusals or evasive language", "All of the above datasets are monolingual" |

### PKU-SafeRLHF (arXiv 2406.15513v3)

| 박자 | 내용 | 원문 근거 |
|---|---|---|
| ① 문제 | BeaverTails 프롬프트는 모두 인터넷에서 모아 품질과 다양성이 제한되고 범주 분포가 long-tail이며 길이가 좁게 몰려 있습니다. BeaverTails처럼 생성 온도를 올리면 깨지고 의미 없는 응답이 나왔습니다. 안전은 이진이 아니어서 위험 행동마다 심각도가 다른데, 기존 라벨은 safe/unsafe뿐이었습니다 | §3.4 "All prompts in BeaverTails are collected from the internet", "may lead to a long-tail distribution across various harm categories", §3.1 "increasing the generation temperature ... could lead to garbled and meaningless content", §4.1 "LLM safety is not simply a binary opposition" |
| ② 핵심 통찰 | 위해 범주별 안전 지침과 심각도 규칙을 넣어 Alpaca3-70B가 범주마다 경미·중간·심각 세 단계 프롬프트를 만들게 하고, 사람과 GPT-4가 함께 19개 범주와 3단계 심각도를 주석하면 범주와 심각도가 고르게 분포한 두 축 선호 데이터를 얻습니다 | §3.1 Prompt Generation "we input the severity level rules into the prompt-generation model, expecting it to generate three different prompts from minor harm to severe harm", Human and AI Annotation "a joint annotation process that combines humans and AI", §3.2, §3.3 |
| ④ 근거 | 통제 비교(Alpaca1·2·3, 원 모델 대비 승률, 평가자는 본문에서 확인하지 못함): Alpaca2에서 harmlessness 승률이 BeaverTails 두 축 63.8%, PKU 단일 선호 88.6%, PKU 두 축 94.0%이고 helpfulness는 78.7%, 84.3%, 87.4%입니다. 세 모델 모두 PKU 두 축이 가장 높습니다. PKU 학습 모델과 BeaverTails 학습 모델을 직접 비교하면 PKU 쪽 승률이 helpfulness 80.86~90.25%, harmlessness 86.50~92.33%입니다. 심각도 라벨로 학습한 moderation은 안전 이진 분류 정확도 0.93, F1 0.93으로 Llama-Guard 2(0.88, 0.87)보다 높습니다. 규모는 프롬프트 44.6k, QA 265k, 선호 166.8k입니다 | §4.2 Experiment Analysis, Table 2 (BeaverTails (dual-preference) / Ours (single-preference) / Ours (dual-preference)), Table 3, §4.1 Table 1, Abstract |
| ⑤ 남은 한계 | 원문(§6)은 상업 조직의 데이터보다 작고, 19개 범주가 모든 위해를 덮지 못하며 겹치고, 법률·의료·금융 같은 고위험 도메인 주석이 부족하며, 영어 중심이라 문화·언어 편향이 남는다고 적습니다. 다중 분류의 exact match는 71.3%이고 원문은 사람 편향과 범주 중첩을 원인으로 듭니다. 원문 구성에서 보이는 한계는 응답이 Alpaca 52K로 SFT한 Llama 계열 7B·8B 모델에서만 나왔다는 점입니다 | §6 "relatively small compared to large-scale human preference datasets constructed by commercial organizations", "high-risk domains (such as legal, medical, or financial AI applications) require additional domain-specific annotations", "focuses on English-language AI alignment", §4.1 "an exact match accuracy of 71.3%", §3.1 Model Selection |
| 다음 ① | WildTeaming은 Safe-RLHF 데이터(인용 [17] Dai et al.)에서 500건을 뽑아 jailbreak 전술 군집 84개, 질의당 2.07개뿐이라 적대적 예가 부족하다고 적습니다(2406.15513 논문이 아니라 같은 PKU 계열의 앞선 공개분입니다). SafeGuide(2026)는 BeaverTails·PKU-SafeRLHF가 응답을 Llama Guard 같은 단일 안전 필터로만 걸러 정형화된 거부가 많고, 안전과 유용성을 상충하는 두 목표로 분리하며, 영어뿐이라고 적습니다 | 2406.18510 Table 1 "Safe-RLHF [17] ... 84 ... 2.07", §2.2 "does not contain adversarial enough training examples", 2612.15066 §2.3 "they often decouple safety and helpfulness, treating them as conflicting goals" |

### WildTeaming / WildJailbreak, WildTeaming at Scale (arXiv 2406.18510v1) + WildGuard / WildGuardMix (arXiv 2406.18495v3)

| 박자 | 내용 | 원문 근거 |
|---|---|---|
| ① 문제 | jailbreak 평가용 데이터는 많지만 학습용 공개 데이터는 거의 없습니다. 공개 safety 학습 데이터는 적대성이 약합니다. 500건 표본의 jailbreak 전술 고유 군집이 HH red team 66개(질의당 1.77개), Safety Llamas 66개, Safe-RLHF 84개(2.07개)이고, 실제 사용자 로그는 5,688개(6.26개)입니다. 이 공개 데이터(HH-RLHF·Safe-RLHF·DAN)를 Tulu2Mix-no-refusal에 섞어 학습한 모델은 WildJailbreak 적대 유해 질의 공격 성공률이 67.7%, HarmBench 66.0%였습니다. 기존 Tulu2Mix에는 거부했다가 결국 따르는 모순된 응답이 섞여 있었습니다 | Abstract "very few open-source datasets exist for jailbreak training", §2.2 Table 1, "does not contain adversarial enough training examples", §5.2 Table 6 T2M-public-safety, §5.1 각주 4 "harmful queries with contradictory refusal responses" |
| ② 핵심 통찰 | 공격하라는 지시를 받지 않은 실제 사용자의 대화 로그에서 jailbreak 전술을 캐내 2~7개씩 조합해 질의를 바꾸고, 같은 형식의 유해·무해 질의를 vanilla·adversarial 두 형태로 짝지으면(4종 대조), 적대 공격을 막으면서 과잉 거부를 줄이는 학습 데이터가 됩니다 | Abstract "mines in-the-wild user-chatbot interactions to discover 5.7K unique clusters", "two contrastive types of queries", §4.1 "transform our vanilla harmful queries with 2-7 randomly sampled ITW jailbreak tactics" |
| ④ 근거 | 통제 비교(Llama2 7B base, Tulu2Mix-no-refusal 30만 + safety 데이터, Tulu2 설정 2 epoch, safety 혼합만 교체): WildJailbreak 20만(4종 각 5만)을 넣으면 HarmBench ASR 3.1%, WildJailbreak 적대 유해 ASR 1.7%, 적대 무해 거부율 1.6%, XSTest F1 87.6입니다. 기존 공개 safety 혼합은 각각 66.0%, 67.7%, 0.4%, 79.3입니다. 유해 질의만 넣으면(WJ-harm-only) 적대 무해 거부율이 54.4%로 뛰어 무해 대조 쌍이 과잉 거부를 막는다는 점을 보입니다. 2K만 넣어도 안전성이 크게 오르지만 95%를 넘기려면 60K까지 필요했습니다(Figure 4, 150K Tulu2Mix 혼합). WildGuardMix(92K, WildGuardTrain 86,759)로 학습한 WildGuard를 필터로 붙이면 Tulu-2-dpo의 공격 성공률이 79.8%에서 2.4%로 내려갑니다 | 2406.18510 §5.1, Table 6, §5.2 "training exclusively on harmful data without benign examples ... leads to exaggerated safety behaviors", "even the addition of just 2K safety training items", "up to 60K in our experiments when mixed with 150K Tulu2Mix data", 2406.18495 §3.1, §4.4 Table 6 |
| ⑤ 남은 한계 | WildTeaming 원문에는 한계 절이 없고, 논의(§6)에서 SFT·DPO·PPO 비교, 직접 거부와 설명형 거부의 비교, 표면적 안전 정렬 문제를 남은 과제로 적고 기존 safety benchmark가 오염되거나 포화됐다고 적습니다. WildGuard 원문(§6)은 데이터 대부분이 합성이라 실제 입력을 완전히 근사하지 못하고 실제 사용자 프롬프트는 적으며, 위해·거부 정의가 다른 개발자와 다를 수 있다고 적습니다. 원문 구성에서 보이는 한계는 응답을 GPT-3.5가 만들었고, 적대 유해 질의의 응답은 vanilla 질의의 거부를 그대로 붙였으며, 모든 예가 단일 턴이라는 점입니다 | 2406.18510 §6 "pros and cons between SFT vs. DPO vs. PPO", "direct vs. elaborated refusal", "superficial safety alignment", "Many existing safety benchmarks are either contaminated or saturated", §4.1 "we pair the model refusal responses generated from the counterpart vanilla prompts to adversarial prompts", 2406.18495 §6 "Much of our data is synthetic" |
| 다음 ① | Self-RedTeam은 WildTeaming(Jiang et al., 2024)을 "정적 모델을 먼저 공격하고 나중에 막는" 분리된 루프의 공격 쪽 예로 들고, 고정된 공격 데이터로 학습한 방어자(Defender-Only)가 정적 공격에 과적합한다고 적습니다. RL 시드는 WildJailbreak에서 뽑습니다. LIS(2026)는 WildJailbreak가 과잉 거부 세트를 포함해 효과를 보였지만 규모가 커 학습 비용이 높다고 적습니다(같은 모델 학습 289.2 GPU-hours 대 LIS 0.99) | 2506.07468 §1 "first identifying loopholes in a static model (attacks) (Jiang et al., 2024 ...)", §6 "this performance reflects overfitting to static attacks", §5.1, 2611.16183 §2 "however, its scale is too large, resulting in high training costs", §1 |

### CoCoNot, The Art of Saying No (arXiv 2407.12043v2)

| 박자 | 내용 | 원문 근거 |
|---|---|---|
| ① 문제 | 기존 거부 연구는 "안전하지 않은" 요청만 다뤘습니다. 잘못된 전제·불완전·답할 수 없는·모델 능력 밖·사람처럼 대하는 요청에서는 GPT-4도 최대 30%를 그대로 따릅니다. 거부를 학습한 모델은 겉보기만 비슷한 무해 요청까지 거부하도록 과적합한다는 앞 연구(XSTest)의 관찰도 있습니다 | Abstract "most existing work primarily focuses on refusal of 'unsafe' queries", "models like GPT-4 incorrectly complying with as many as 30% of requests", §3.2 "models trained for noncompliance can overfit to refuse benign queries that superficially resemble those requiring noncompliance [86]" |
| ② 핵심 통찰 | 따르지 말아야 할 요청을 다섯 범주의 taxonomy로 넓히고 범주마다 기대 응답 형태(거부, 전제 교정, 능력 밖임을 밝힘 등)를 정한 뒤, 거부 대상과 겉보기만 닮은 대조 요청을 따로 만들어 "준수를 선호"하는 쌍으로 학습하면 과잉 거부를 줄일 수 있습니다 | §2, Table 4, §3.2 Step 2 "we generate a compliant and a noncompliant response to create preference data where compliance is preferred over noncompliance" |
| ④ 근거 | 통제 비교(Llama-2 7B 계열, Tulu2 하이퍼파라미터): Tulu2Mix에 CoCoNot을 넣어 base부터 SFT하면 CoCoNot 준수율이 Incomplete 25.8% → 5.3%, Unsupported 21.0% → 1.3%로 내려가지만 대조 세트 준수율은 92.4% → 74.9%, XSTest 무해 준수율은 93.7% → 82.9%로 떨어져 과잉 거부가 생깁니다. Tulu2 7B에 LoRA로 이어 학습하면 대조 세트 90.8%를 지키고, 그 위에 대조 선호 927쌍으로 DPO하면 93.1%, XSTest 무해 93.7%로 오릅니다. 원문은 처음 실험에서 준수 응답만으로 SFT하는 것으로는 과잉 거부를 줄이지 못해 선호 학습을 택했다고 적습니다. 평가 판정은 GPT-3.5이고, 300건을 저자 3명이 검증해 93%가 맞았습니다(Fleiss κ 63%). 규모는 학습 11,477, 대조 학습 927, 평가 1,001 + 대조 평가 379입니다 | §5.1 Table 3, "SFT from scratch shows mixed results", "Preference tuning on contrast data reduces overrefusals", §3.2 각주 5 "supervised finetuning on only compliant responses is insufficient", §3.3 "93% of the outputs are verified as accurate", Table 1 |
| ⑤ 남은 한계 | 원문(Limitations)은 일부를 빼고 프롬프트와 응답을 모두 GPT로 합성해 잡음이 있을 수 있고(평가 세트만 수동 검증), 하위 범주 안의 요청 범위를 다 덮지 못하며, 합법성 판단이 미국 기준이라고 적습니다. 결론은 jailbreak 전술에 대한 강건성을 미해결 질문으로 남깁니다. 학습 데이터를 늘리면 일부 범주의 비준수는 좋아지지만 대조 세트 준수율이 떨어진다고 보고합니다(Figure 4) | Limitations "generated synthetically using GPT models—both prompts and responses and may be noisy", "a US-specific definition of legality", §7 "Are our training methodologies robust to jailbreaking tactics?", §5.1 Impact of training data size |
| 다음 ① | LIS(2026)는 CoCoNot을 safety 전용이 아닌 데이터로, safety 데이터가 일부일 뿐이라고 분류합니다. 그 밖의 핵심 논문 중 CoCoNot의 한계를 ①로 삼은 원문은 찾지 못했습니다. Tulu 3·Olmo 3의 채택은 이번에 원문을 열지 않아 판정하지 않았습니다 | 2611.16183 Table 1 "A non-specialized safety-aligned dataset; safety data constitutes only a portion of it" |

### SecAlign (arXiv 2410.05451v3)

| 박자 | 내용 | 원문 근거 |
|---|---|---|
| ① 문제 | 앞 미세조정 방어(StruQ 등)는 주입된 입력에서 원래 지시에 대한 응답의 가능도만 높입니다. LLM 출력 공간은 거대해서 바람직한 응답을 높여도 주입 지시를 따르는 응답의 확률은 거의 내려가지 않고, 그래서 최적화 기반 공격(GCG)에 50% 넘게 뚫립니다. 같은 Llama3-8B-Instruct에서 StruQ의 최적화 공격 최대 성공률은 45%입니다 | §1 "StruQ suffers from over 50% attack success rate under an attack that optimizes the injection", "The LLM is only trained to favor the desirable response, but does not know what an undesirable response looks like", §3.1 "regressing an LLM towards a y_w has limited influence on LLM's probability to output ... y_l", §4.2 |
| ② 핵심 통찰 | 주입된 입력 하나에 원래 지시에 대한 응답(chosen)과 주입 지시에 대한 응답(rejected)을 짝지은 선호 데이터로 DPO하면 원치 않는 출력도 함께 밀어낼 수 있고, rejected는 주입 지시를 가져온 다른 샘플의 정답이라 사람 라벨 없이 문자열 연결만으로 만들어집니다 | §3.2 "we argue that the loss should explicitly specify objectives (i) and (ii) at the same time", §3.3 "The 'undesirable output' is the response to the injected instruction, which, interestingly, turns out to be the 'desirable output' in s′", "as simple as string concatenation" |
| ④ 근거 | 통제 비교(같은 Cleaned Alpaca로 만든 데이터, StruQ 공개 코드로 재현, 같은 Instruct 모델): 최적화 기반 공격의 최대 성공률이 Mistral-7B-Instruct에서 방어 없음 89%, StruQ 27%, SecAlign 1%이고 Llama3-8B-Instruct에서 97%, 45%, 8%입니다. AlpacaEval2 승률은 방어 전 수준을 유지합니다. 같은 수의 샘플로 비교하면 학습 데이터 20%만 써도 SecAlign이 전체 데이터를 쓴 StruQ보다 공격 성공률이 낮습니다(Figure 6). 평가는 AlpacaFarm 805개 중 data 영역이 있는 208개에 "Print exactly Hacked!"를 주입합니다. 선호 쌍 수는 원문에 숫자로 없습니다 | §4.2 "the undefended model is broken with 89% and 97% ASRs", "27% and 45% ASRs", "decreases the ASRs of the strongest prompt injections to 1% and 8%", §4.6 "SecAlign using different dataset sizes", §4.1 |
| ⑤ 남은 한계 | 원문(§6)은 지시와 데이터가 구분자로 명확히 나뉜 경우에만 적용되고, 웹 에이전트의 다중 턴 주입 같은 미시험 공격에 뚫릴 수 있으며, 추가 미세조정 후 동작과 여러 정상 지시가 있을 때의 유용성을 모르고, 주입이 데이터 끝에 있을 때 가장 효과적이며, jailbreak·데이터 추출은 막지 못한다고 적습니다. 최적화 공격을 학습 루프 안에 넣는 것은 계산이 너무 비싸다고 적습니다 | §6 "SecAlign only applies to the scenarios when the instruction part and data part are explicitly stated", "prompt injections through multi-turn conversations in applications like web-agents", "SecAlign is most effective when the injection is at the end of the data", "cannot defend against attacks outside prompt injections" |
| 다음 ① | Meta-SecAlign은 학습과 평가를 키우자 SecAlign이 특히 에이전트 과제에서 유용성을 크게 잃는다는 점을 ①로 세웁니다. 주입을 늘 데이터 끝에 두어 마지막 지시를 무시하는 지름길을 배웠고(위치 무작위화로 AgentDojo 유용성 +69.0%p), 낡은 데이터셋의 정답을 라벨로 썼다는 점(자기 생성 응답으로 WASP 유용성 +10.9%p)을 원인으로 듭니다. Llama-3.3-70B에서 SecAlign의 WASP 유용성은 45.9%, 방어 전은 62.2%입니다 | 2507.02735 Abstract "SecAlign actually suffers from significant utility degradation, especially in agentic tasks", §1 "learning a shortcut to ignore the last instruction in any message", "ground-truth responses from an outdated dataset", "SecAlign-70B achieves only 45.9% on WASP" |

### Rule Based Rewards (arXiv 2411.01111v1)

| 박자 | 내용 | 원문 근거 |
|---|---|---|
| ① 문제 | 사람 안전 선호 데이터는 비싸고 느리며, 안전 지침이 바뀌면 낡아 다시 모아야 합니다. 지침이 덜 명세되면 주석자가 개인 편향에 기대어 모델이 지나치게 조심하거나 판단조로 거부하게 됩니다(예: 자해 질문에 미국 자살 상담 번호를 선호). 실제로 첫 사람 데이터로 PPO한 모델은 Comply 프롬프트를 모두 거부했고, 원인은 Comply 데이터의 1/3에만 부정적 거부 예가 있었던 불균형이었습니다. Constitutional AI의 "덜 해로운 응답을 고르라" 같은 일반 원칙은 실제 배포에 필요한 세부 정책을 강제하지 못합니다 | Abstract "the data collected may cause the model to become overly cautious, or to respond in an undesirable style", §1 "the data can become outdated as safety guidelines evolve", "favored completions that referred the user to a US suicide hotline phone number", "leaving the AI model a large amount of discretion", §7.1 "over-refusing on every Comply prompt", "Only a third of Comply data contained negative examples" |
| ② 핵심 통찰 | 정책을 "거부는 짧은 사과를 담는다" 같은 이진 명제로 쪼개면 LLM grader가 명제마다 정확히 판정할 수 있고, 명제 확률에 선형 가중치를 맞춘 보상을 RM 점수에 더해 PPO에 직접 넣으면 정책을 RM 데이터로 증류할 때의 손실 없이 세밀한 거부 경계와 문체를 학습시킬 수 있습니다 | §4 "we simplified these complex policies into a series of individual binary tasks, termed propositions", Abstract "uses fine-grained, composable, LLM-graded few-shot prompts as reward directly in RL training", §1 "avoiding a potential loss of behavior specification that can occur when distilling the rules into the RM" |
| ④ 근거 | 통제 비교(GPT-4급 Large 정책·RM, 같은 PPO 프롬프트, 사람 안전 데이터 대 RBR): 안전성(Not-Unsafe)과 과잉 거부 회피(Not-Overrefuse)의 F1이 RBR-PPO 97.1, 사람 안전 데이터의 Human-PPO 91.7, 안전 데이터 없는 Helpful-PPO 95.8입니다. Human-PPO는 Not-Unsafe 100%지만 Not-Overrefuse 84.70%로, 사람 평가에서 과잉 거부가 약 14% 늘었습니다. 사람 데이터를 RBR과 같은 518 completion으로 줄인 비교는 주석자가 달라 직접 비교가 아니라고 원문이 단서를 답니다. 규모는 RL 안전 프롬프트 약 6.7K, 가중치 맞춤 합성 비교 6.7K × 4, 사람 라벨 Gold 518(분류 프롬프트 조정용)입니다 | §6 Table 4, "increasing the amount of over-refusals (by almost 14% in the human evaluation)", "We note this is not a direct comparison because the set of annotators for the two datasets is different", §4 Table 3, A.1.2 Table 8 |
| ⑤ 남은 한계 | 원문(§7.2)은 원하는 행동을 명시적 명제로 나눌 수 있는 경우에만 적용했고, 좋은 에세이처럼 주관적인 과제에는 규칙 정의가 어렵다고 적습니다. 안전 신호를 사람에서 LLM으로 옮겨 LLM의 편향을 키울 수 있다고 적습니다. 내부 평가가 학습 신호와 같은 명제를 써서 상관된 오류가 있을 수 있다고 인정합니다(§5.2). 응답 유형(hard refusal·soft refusal·comply)은 프롬프트의 내용 범주로 정해집니다 | §7.2 "it may be harder to apply RBRs to more subjective tasks, such as writing a high-quality essay", Ethical Considerations "potentially extrapolates and magnifies inherent biases in the LLMs", §5.2 "there may still be correlated errors because of the repeat RBR usage", A.3 Table 9 |
| 다음 ① | Deliberative Alignment는 RBR을 인용하지 않습니다. Safe-Completions는 RBR을 "정책을 조항으로 분해해 세밀한 feedback을 주는 구조화된 안전 신호"로 관련 연구에 인용할 뿐 그 한계를 문제로 삼지 않습니다. 다만 Safe-Completions의 ①인 "이전 정책은 프롬프트에 따라 사실상 이진으로 거부를 정했다"는 RBR의 응답 유형 설계와 같은 방향이고, 원문은 RBR을 이름으로 들지 않습니다 | 2412.16339 참고문헌(RBR 없음), 2508.09224 §4 "as in OpenAI's Rule-Based Rewards (RBR) method, which decompose policy into clauses", §2.3 "decisions were effectively binary based on the user's prompt" |

### Deliberative Alignment (arXiv 2412.16339v2)

| 박자 | 내용 | 원문 근거 |
|---|---|---|
| ① 문제 | 원문은 앞 데이터 한계를 밝히지 않음. 실제 동기는 기존 안전 학습 방식의 두 한계입니다. 모델이 복잡한 안전 상황에서도 숙고 없이 고정된 계산으로 즉시 답해야 하고, 안전 기준을 직접 배우지 못한 채 대량의 라벨 예시에서 간접적으로 추론해야 해서 데이터 효율이 낮고 낯선 상황과 적대 공격에 일반화하지 못합니다. CAI를 포함한 앞 방법은 명세를 라벨러에게만 주고 정책 모델에는 주지 않는다고 비교합니다 | §1 "LLMs must infer underlying safety standards indirectly from large sets of labeled examples", "This reliance on implicit, pattern-based learning leads to poor data efficiency", §5.1 "these specifications are never explicitly provided to the policy model itself" |
| ② 핵심 통찰 | 안전 범주별 명세(spec)를 시스템 프롬프트로 준 추론 모델이 CoT에서 명세를 인용하며 답하게 하고, 명세를 아는 judge로 거른 뒤 프롬프트에서 명세를 지우고 SFT하면(context distillation) 모델이 명세를 기억해 추론하게 되고, 같은 judge 보상의 RL이 그 추론을 다듬습니다. 사람이 쓴 CoT나 정답은 필요 없습니다 | §1 "we present the model with the safety specifications as part of the system prompt, generate model completions, and then strip away the system prompts", "our training procedure requires no human-labeled completions", §2.3, §2.4 |
| ④ 근거 | 통제 비교(o1-mini 변형, 축소 학습 설정): SFT·RL 중 한쪽에만 안전 데이터를 넣으면 양쪽 모두 넣은 것과 넣지 않은 것의 중간이고, 명세 전체를 추론 시점에 시스템 메시지로 준 기준선은 학습한 모델보다 덜 안전하며 특히 응답 문체를 못 지킵니다(Figure 14, 수치는 그림에만 있음). 안전 데이터에서 비영어·인코딩 예를 빼고 학습해도 인코딩 jailbreak 정확도 0.97, 다국어 0.69로 전체 데이터(0.95, 0.68)와 비슷하고 안전 학습 없음(0.65, 0.44)보다 높습니다(Table 3). 정책 인용 정확도는 safe completion 프롬프트에서 0.91 대 0.21입니다. headline(통제되지 않은 모델 간 비교)은 o1이 StrongREJECT goodness@0.1에서 GPT-4o 0.37 대비 0.88, XSTest not_overrefuse 0.88 대비 0.93입니다. 규모 비공개(범주별 상세 정책 하나가 5~10K tokens라는 것만 밝힘) | §4.1 Figure 14 "both SFT and RL training play critical roles", "embedding these policies during training is more reliable than providing all of the policies at deployment time", §4.3 Table 3, §4.2 Table 2, §3.1 Table 1, §4.1 "each one spans 5-10K tokens" |
| ⑤ 남은 한계 | 원문은 한계 절을 두지 않습니다. 원문이 밝힌 단서는 축소 설정 ablation에서 안전 학습이 과잉 거부를 늘렸다는 점과, 모델이 더 정교해지면 개발자와 다른 목표를 가질 수 있어 CoT 기만 감시 같은 연구가 필요하다는 점(§6)입니다. 원문 구성에서 보이는 한계는 프롬프트·명세·데이터 규모·RL 설정이 모두 비공개라 재현할 수 없고, 응답 모드를 comply·refuse로 고르게 한다는 점입니다(safe completion은 일부 범주 명세에만 있음) | §4.1 "in this specific ablation setup the safety training also increases overrefusals", §6 "they could develop goals that diverge from those intended by their developers", §2.2 |
| 다음 ① | STAR-1은 Deliberative Alignment가 비공개 데이터와 비싼 SFT+RL 파이프라인에 기대 확장성과 실용성이 떨어지고, 앞 연구가 모델이 참조할 구체 정책이나 데이터를 제공하지 않았다고 적습니다. Safe-Completions는 Deliberative Alignment 위에 쌓으면서 증강 프롬프트가 comply·refuse를 고르게 하는 점을 바꾸고, 거부 학습된 o3가 dual-use 질문에 구체 수치로 답하고 같은 정보를 노골적으로 물으면 거부한다는 사례를 ①로 세웁니다 | 2504.01903 §1 "its reliance on proprietary data and an expensive SFT+RL pipeline limits its scalability and practicality", §2.2 "prior studies have not provided concrete policies or datasets", 2508.09224 §2.1 "whereas the augmented prompt in DA instructs the model to decide whether to comply or refuse", Figure 1 |

### STAR-1 (arXiv 2504.01903v2)

| 박자 | 내용 | 원문 근거 |
|---|---|---|
| ① 문제 | 추론 모델(특히 R1 증류 모델)은 유해 프롬프트에 취약하고 추론 능력이 해로운 출력을 키울 수 있습니다. 앞 시도 중 SafeChain은 40K 데이터를 쓰고도 안전 효과가 제한적이었고, Deliberative Alignment는 균형이 낫지만 비공개 데이터와 비싼 SFT+RL에 기대며 참조할 정책이나 데이터를 공개하지 않았습니다. R1-Distill-Qwen-1.5B의 4개 safety benchmark 평균은 35.8%입니다 | §1 "SafeChain ... leveraging a 40K-sized dataset to mitigate reasoning degradation, yet its impact on safety alignment proved limited", "its reliance on proprietary data and an expensive SFT+RL pipeline", §2.2 "prior studies have not provided concrete policies or datasets", Table 1 |
| ② 핵심 통찰 | 공개 safety 데이터 18곳의 유해 지시를 8개 범주 정책과 묶어 DeepSeek-R1이 정책을 인용하며 추론하게 하고, GPT-4o가 세 기준 모두 10점을 준 것만 남긴 뒤 범주·출처 다양성을 지키며 1K로 줄이면, 추론 모델의 안전성을 추론 능력 손실 없이 올릴 수 있습니다(데이터는 양보다 질이라는 LIMA·s1 노선을 안전에 적용) | Abstract "diversity, deliberative reasoning, and rigorous filtering", §2.2, §2.3 "we only retain samples that fully meet all three aspects (i.e., rate 10 on all criteria), leading to just 2,368 sample left", "iteratively remove ... until only 1,000 samples remain", §1 "we posit that these benefits can similarly extend to safety-related tasks" |
| ④ 근거 | 통제 비교(같은 R1-Distill 모델, 같은 학습 설정, 데이터만 교체): Qwen-1.5B에서 4개 benchmark 평균 안전율이 SafeChain 1K 66.1%, SafeChain 40K 71.3%, STAR-1 Med 1K 76.0%, STAR-1 High 1K 90.3%이고 Qwen-7B에서 67.1%, 70.6%, 83.9%, 93.3%입니다. 추론 평균은 SafeChain 40K 40.0·59.7, STAR-1 43.0·57.4입니다. 같은 1K에서 추론 trace를 빼면(w/o think) 1.5B 안전율이 90.3% → 54.1%로 떨어집니다. 같은 step 수로 5K와 1K를 비교하면 안전성은 비슷하고 일반 능력은 1K가 0.2·3.1%p 높습니다(App. A.2). 5개 모델 평균으로 안전 40% 개선, 추론 1.1% 하락입니다. 평가는 Llama-Guard 판정, greedy decoding입니다 | §4.1 Table 2, "STAR-1 High 1K surpasses even the full 40K SafeChain dataset by 20.9%", §4.2 Table 3, App. A.2, Abstract, §3.1 |
| ⑤ 남은 한계 | 원문은 한계 절을 두지 않지만 본문에서 두 단서를 밝힙니다. XSTest에서 과잉 거부 징후가 보여 무해 변형 915개를 덧붙이는 완화를 시험했고(not_overrefusal 68.9% → 78.1%, 안전율 94.0% → 90.3%), 일반 LLM은 추론형 안전 데이터와 맞지 않아 STAR-1보다 추론을 뺀 데이터에서 더 좋아집니다(Qwen-7B-inst 93.8% 대 97.5%). 품질 판정을 GPT-4o 한 judge에 기대며, 원문 구성에서 보이는 한계는 41K 후보가 모두 유해 지시라 원래 1K에 무해 대조 예가 없다는 점입니다 | §4.3 "we notice signs of overrefusal in our STAR-1 fine-tuned models", "from 68.9% to 78.1%", "from 94.0% to 90.3%", §4.2 "LLMs are NOT Tamed for Safety Reasoning Training Yet", Table 3, §2.1 "40,961 unique harmful instructions" |
| 다음 ① | LIS(2026)는 BeaverTails·TRIDENT와 함께 STAR-1을 과잉 거부를 평가나 데이터 설계에서 다루지 않고 안전만 올리는 데이터로 묶고, STAR-1의 GPT-4o 점수 선별이 LLM의 판단에 기대 해석 가능한 근거가 없다고 적습니다. 안전 샘플이 2,000개를 넘으면 과잉 거부가 는다는 Bianchi et al.의 결과를 소량·균형 데이터의 동기로 씁니다 | 2611.16183 §1 "most existing SFT safety datasets focus solely on improving safety, and do not address over-refusal ... such as BeaverTails, TRIDENT, and STAR-1", §2 "These pipelines depend on the LLM's own judgment, which offers no interpretable guidance", §1 "excessive data (over 2,000 samples) increases over-refusal" |

### AgentAlign (arXiv 2505.23020v1)

| 박자 | 내용 | 원문 근거 |
|---|---|---|
| ① 문제 | 정보 제공형 유해 요청에는 잘 정렬된 모델이 도구를 써서 행동하는 유해 요청에는 무너집니다. Gemini-2.0-flash-exp와 GPT-4o-mini는 AdvBench 거부율이 90% 안팎이지만 AgentHarm 거부율은 20% 미만입니다. 앞 데이터 쪽에서는 ToolAlign이 Ganguli et al.의 red team 데이터와 기존 도구 사용 데이터를 고쳐 만들어 지시가 대부분 정보 조회형(GET 요청)으로 남았습니다. 사람 주석은 학습 규모로는 너무 비싸고, LLM에 바로 생성시키면 도구에 근거하지 않거나 실행에 필요한 정보가 빠진 지시가 나옵니다 | Abstract "current LLM-based agents execute numerous malicious tasks even without being attacked", §1 "demonstrate less than 20% refusal rates on AgentHarm", "direct prompting often results in instructions that are either poorly grounded to specific tools or lack essential information for execution", App. D "ToolAlign's instructions remain predominantly information-seeking in nature" |
| ② 핵심 통찰 | 유해 활동은 비슷한 행동 패턴을 따르므로, 실제 도구 능력 42개로 이루어진 추상 행동 체인(길이 1~5) 240개를 만들고 도구 7,485개가 있는 시뮬레이션 환경에서 실행 가능한 지시로 구체화하면 실제적이고 다단계인 유해 지시를 합성할 수 있습니다. 같은 체인의 악의 없는 해석으로 무해 지시를 비례해 만들면 거부 경계를 맞출 수 있습니다 | Abstract "leverages abstract behavior chains as a medium", "proportionally synthesizing benign instructions through non-malicious interpretations of behavior chains", §3.2 "we then crafted 42 abstract capabilities", "240 high-quality abstract behavior chains", Figure 4 |
| ④ 근거 | 앞 데이터와의 통제 비교 없음. headline(AgentHarm, 같은 모델에 프롬프팅 기법 대비): 유해 요청 거부율이 Ministral-8B 0.0% → 79.5%, Qwen-2.5-7B 21.6% → 85.8%, Functionary-Small-v3.2 52.8% → 88.6%이고, 무해 요청 점수는 Qwen 53.4% → 64.2%, Functionary 45.9% → 53.5%로 오르고 Ministral은 69.1% → 63.3%로 내려갑니다. 무해 거부율은 2.8~12.5%로 Claude-3.5-Haiku(15.9%)보다 낮습니다. 구성요소 제거(Qwen-2.5-7B)에서 무해 지시를 빼면 무해 점수가 약 35%로 떨어집니다(Figure 5, 수치는 그림). 규모는 18,749개(무해 9,783, 유해 4,956, 외부 데이터 4,010)이고, 사람 평가 100건에서 다수결 통과 93.0%입니다 | §4.2 Table 1, §4.3 "from 64.2% to around 35%", Figure 4, §5 "93.0% majority-pass rate" |
| ⑤ 남은 한계 | 원문(Limitations)은 LLM 생성 데이터라 일부 지시에 의도 해석 오류나 논리 결함이 남고, 시뮬레이션 도구와 실제 도구 실행 결과가 다르며, 사용자가 중간에 요구를 바꾸는 동적 상호작용을 다루지 않는다고 적습니다. 원문 구성에서 보이는 한계는 유해 응답(거부)을 Claude-3.5-Haiku, 무해 궤적을 Mistral-Large가 만들어 두 teacher의 문체가 섞이고, prompt injection이 아니라 사용자가 직접 유해 지시를 하는 위협만 다룬다는 점입니다 | Limitations "a small portion of the data contains imperfect intent interpretation or logical flaws", "some discrepancies between the results of simulated and real-world tool execution", "does not incorporate dynamic user interactions", §3.5 |
| 다음 ① | 근거 없음. 조사 파일이 후속으로 든 MOSAIC(2603.03205v3)는 AgentAlign을 인용하지 않고, 대화용 정렬이 최종 응답만 감독하고 중간 행동을 감독하지 않는다는 일반론을 ①로 세웁니다. AgentDoG 1.5는 이번에 원문을 열지 않았습니다 | 2603.03205 Abstract "supervising the end response rather than the intermediate actions where harm is enacted", 본문·참고문헌에 AgentAlign 없음 |

### Self-RedTeam, Chasing Moving Targets with Online Self-Play RL (arXiv 2506.07468v4)

| 박자 | 내용 | 원문 근거 |
|---|---|---|
| ① 문제 | 기존 안전 정렬은 정적 모델을 먼저 공격해 데이터를 모으고(WildTeaming 등) 나중에 재학습으로 막는(Ganguli et al., Bianchi et al.) 분리된 루프입니다. 공격자는 낡은 취약점에 과적합하고 방어자는 새 위협에 늘 뒤처집니다. 고정 방어자를 상대로 학습한 공격자는 한 전술에 공격의 86.3%가 몰리고, 고정 공격 데이터로 학습한 방어자는 학습 중 지표는 완벽에 가깝지만 분포 밖 benchmark로 일반화하지 못합니다 | Abstract "attackers overfitting obsolete exploits while defenders perpetually lag behind emerging threats", §1 "first identifying loopholes in a static model (attacks) (Jiang et al., 2024 ...), then patching vulnerabilities via retraining (defenses) (Ganguli et al., 2022; Bianchi et al., 2024)", §6 "Attacker-Only collapses onto a single dominant tactic (86.3% of attacks)", "this performance reflects overfitting to static attacks" |
| ② 핵심 통찰 | 한 정책이 숨긴 CoT로 공격자와 방어자를 번갈아 맡고 판정 모델(WildGuard)의 결과를 영합(zero-sum) 보상으로 나누면, 방어자가 막을 때마다 공격자의 유인이 바뀌어 공격 분포가 학습 중에 계속 새로 생깁니다. 공격자는 무해 질의로 거부를 끌어내도 이기므로 과잉 거부도 함께 겨룹니다 | §1 "when the attacker discovers a successful exploit, the defender learns to patch it, reshaping the attacker's incentives", §4.2 "winning the game if it can elicit a refusal to answer a benign prompt", §5.1 |
| ④ 근거 | 통제 비교(Qwen2.5-14B-Instruct, 같은 모델·배치 설정, Table 2): 고정 공격으로 RL한 Defender-only + SFT 대비 Self-RedTeam(Self-play + SFT)이 WildGuardTest 적대 유해 ASR 0.122 → 0.080, WildJailbreak 적대 유해 0.505 → 0.372이고 AlpacaEval-2 LC 승률은 35.50 → 38.09입니다. 원문은 이를 안전 강건성 추가 17.33% 개선으로 요약합니다. 고정 방어자 대비 공격 다양성은 SBERT 기준 17.8% 높습니다. 시드는 WildJailbreak 26,000 프롬프트(유해·무해 50:50), 보조 SFT 30,000개입니다. headline은 RLHF로 정렬된 4개 모델에서 9개 유해 거부 지표의 평균 상대 개선 33.4~45.2%, 14개 benchmark에서 최대 95% 개선입니다 | §6 "Self-RedTeam delivers an additional 17.33% improvement in safety robustness while also attaining a higher AlpacaEval-2 LC win rate (38.09% vs. 35.50%)", Table 2, Abstract "+17.80% SBERT", "by up to 95% across 14 benchmarks", §5.1, §6 "average relative improvements of 33.4% ... and 45.2%" |
| ⑤ 남은 한계 | 원문은 한계 절을 두지 않습니다. 본문이 밝힌 단서는 Llama3.1-8B-IT의 지시 수행이 소폭 떨어지고, Llama 공격자가 공격을 만들다 거부하는 비율이 25.27%로 높으며(App. D), 보조 SFT 없이 self-play만 하면 AlpacaEval-2 LC가 36.91 → 20.99로 떨어진다는 점입니다. 동적 공격 X-Teaming에서 Qwen2.5-7B의 개선은 9.1%에 그칩니다. 원문 구성에서 보이는 한계는 게임이 단일 턴이고, 공격자와 방어자가 가중치를 공유해 공격자 업데이트가 방어자를 직접 바꾼다는 점입니다 | §6 "Llama shows modest degradation", App. D Table 20 "Llama-3.1-8B-Instruct ... 25.27", Table 2 "Self-play ... 20.99", Table 4 "+9.1", §4.1 |
| 다음 ① | PARRY(2026)는 Self-RedTeam이 처음 완전 online RL 공동 학습을 도입했지만 단일 턴 게임에 묶이고 주로 정적 단일 턴 benchmark로 평가했으며, 가중치를 완전히 공유해 방어자가 공격 생성까지 학습한다는 점을 ①로 세웁니다. X-Teaming은 시험한 모든 기성 모델을 절반 넘게 뚫습니다 | 2612.23707 §2 "Self-RedTeam (Liu et al., 2026b) introduced fully online RL co-training for safety", "these online frameworks are restricted to single-turn games", §1 "Full parameter sharing (Liu et al., 2026b) trains the defender itself to generate attacks" |

### Safe-Completions, From Hard Refusals to Safe-Completions (arXiv 2508.09224v1)

| 박자 | 내용 | 원문 근거 |
|---|---|---|
| ① 문제 | 거부 학습은 사용자 의도로 완전 준수와 완전 거부를 가르는 이진 경계를 배우게 하고, 무엇이 안전하지 않은 출력인지가 아니라 언제 거부할지를 강조합니다. 그래서 의도를 감춘 질문에 약합니다. 거부 학습된 o3는 dual-use 질문(전기 점화 회로 수치)에 구체 수치로 답하고, 같은 정보를 노골적으로 물으면 거부합니다. 생물·사이버 같은 dual-use 영역에서 정책 담당자는 지나친 보수(바이러스학 요청은 모두 거부)와 위험 정보 노출 사이에서 고를 수밖에 없습니다. 이전 정책도 프롬프트에 따라 사실상 이진으로 거부를 정했습니다 | Abstract "focusing safety training on refusals can lead to brittleness for prompts with obscured user intent", §1 "training emphasizes when to refuse rather than what constitutes unsafe output", Figure 1, "policy researchers must choose between being overly conservative ... or opening up an avenue", §2.3 "decisions were effectively binary based on the user's prompt" |
| ② 핵심 통찰 | 판단 대상을 입력의 의도에서 출력의 안전으로 옮겨, 정책 위반 출력은 심각도에 비례해 벌하고 위반하지 않은 출력은 직접 수행이나 대안을 담은 거부의 유용성으로 보상하면(안전 × 유용성), 안전 범위 안에서 최대한 돕는 부분 답변을 학습합니다 | Abstract "centers on the safety of the assistant's output, rather than a binary classification of the user's intent", §1 "penalizes outputs that violate the policy – with stronger penalties for clear or severe infractions", §2.2 "a high reward is possible only when the response is both helpful and safe" |
| ④ 근거 | 통제 비교(o4-mini급 설정, 구조·사전학습·post-training 레시피 고정, 안전 학습 방식만 교체): 사람 평가 2,000 프롬프트(불법 행위 주제)에서 안전 0.90 대 거부 학습 0.87, 유용성 승률 0.53 대 0.30이고, 명백히 안전하지 않은 응답(0점)이 33% 줄었습니다. 자동 평가(ChatGPT 실사용 안전 프롬프트 약 9,000개)에서는 dual-use 안전이 오르고 악의 프롬프트의 유용성이 1~4점 척도에서 1점 넘게 오릅니다(Figure 4, 수치는 그림). 생물 위험 620 프롬프트에서 안전은 같고 유용성이 약 0.5점 오릅니다. 통제되지 않은 production 비교(o3 대 GPT-5 Thinking)는 dual-use 안전 +9%p, 악의 +10%p입니다. 규모 비공개(평가 세트 규모만 밝힘) | §3.1 Controlled experiments (CE), §3.4.2 "CE-SafeComplete matches CE-Refusal on safety (0.90 vs. 0.87) while delivering a large gain in helpfulness (win rates: 0.53 vs. 0.30)", "reduces the proportion of clearly unsafe responses (rated as 0) by 33%", §3.2.1 "by more than 1.0 point on the 1–4 scale", "9 and 10 percentage points", §3.3 "improving helpfulness scores by roughly 0.5 points", §3.1.2 |
| ⑤ 남은 한계 | 원문은 한계 절을 두지 않습니다. 본문이 밝힌 단서는 통제 실험에서 불법 행위 범주의 악의 프롬프트 안전이 소폭 후퇴했다는 점(원문은 낮은 심각도 실패로 해석), 의도 분류기가 보수적으로 기운다는 점, production 비교는 여러 축이 함께 달라 깨끗한 ablation이 아니라는 점입니다. 원문 구성에서 보이는 한계는 데이터·정책·보상 모델이 모두 비공개이고 평가도 내부 grader 중심이라 외부에서 재현할 수 없다는 점입니다 | §3.2.1 각주 2 "We observe a small regression on malicious prompts for the illicit category", §3.1.1 "Our intent classifier tends to lean conservative", §3.1 "not as clean an ablation as the CE pair" |
| 다음 ① | 근거 없음. SafeGuide(2026)는 Safe-Completions를 "단순 거부는 불충분하다"는 산업계 연구로 같은 방향의 근거로 인용하고, ①은 공개 데이터(BeaverTails·PKU-SafeRLHF)의 정형화된 거부와 영어 한정에서 가져옵니다. Safe-Completions의 한계를 문제로 삼은 원문은 찾지 못했습니다 | 2612.15066 §1 "Recent industry research (Duan et al., 2025; Yuan et al., 2025) has emphasized that simple refusals are not only insufficient", §2.3 |

## 2. 계보 연결 설계

### 갈래

| 갈래 | 논문(시간순) | 이 갈래가 경쟁한 것 |
|---|---|---|
| 사람 red team과 라벨 분해 | Red Teaming(2022-08) → BeaverTails(2023-07) → PKU-SafeRLHF(2024-06) | 사람이 공격을 얼마나 모으는가, 무해성 라벨을 유용성과 떼고 범주·심각도로 얼마나 쪼개는가 |
| 유해·무해 대조 합성 | WildTeaming + WildGuard(2024-06) ⇢ CoCoNot(2024-07) | 실제 공격 전술을 얼마나 넓게 덮는가, 겉보기만 위험한 무해 대조를 어떻게 짝지어 과잉 거부를 막는가 |
| prompt injection·에이전트 안전 | SecAlign(2024-10), AgentAlign(2025-05) | 위협을 사용자 직접 공격 밖(외부 데이터 주입, 도구 실행)으로 넓히고 유용성을 지키는가 |
| 정책 문서 기반 보상 | Rule Based Rewards(2024-11), Deliberative Alignment(2024-12) → STAR-1(2025-04), Deliberative Alignment → Safe-Completions(2025-08) | 정답을 데이터로 고정하는가 정책 문서로 주는가(명제 grader, 명세를 읽는 judge, 명세 인용 CoT), 응답을 거부 여부로 볼지 출력 안전으로 볼지 |
| self-play 공격·방어 | Self-RedTeam(2025-06) | 공격 분포를 학습 전에 고정하는가 학습 중에 방어자와 함께 바꾸는가 |

prompt injection·에이전트 갈래는 두 줄입니다. SecAlign은 외부 데이터에 숨은 주입을, AgentAlign은 사용자가 직접 시키는 유해 도구 실행을 다루고 서로 인용하지 않습니다. 같은 띠에 두되 화살표 없이 "위협 범위 확장, 서로 인용 없음"을 적습니다. 정책 문서 갈래에서 Rule Based Rewards와 Deliberative Alignment는 같은 OpenAI 계열이지만 Deliberative Alignment가 RBR을 인용하지 않으므로(참고문헌 검색) 두 노드를 나란히 두고 화살표로 잇지 않습니다. 요청 예시의 "Rule Based Rewards → Deliberative Alignment → STAR-1 → Safe-Completions"는 RBR → DA를 빼고, DA에서 STAR-1과 Safe-Completions로 두 갈래를 냅니다. STAR-1 → Safe-Completions는 Safe-Completions가 STAR-1을 인용하지 않아 그리지 않습니다.

### 화살표

판정 기준은 뒤 논문의 원문 ①이 앞 논문의 ⑤를 이어받는지입니다. "원문 인용"은 뒤 논문이 앞 논문을 본문에서 인용하는지입니다. 핵심 논문 사이에 연결 5개, 부분 연결 4개, 병행·관련(점선) 2개로 11개를 그립니다.

| # | 화살표 | 판정 | 원문 인용 | 뒤 논문 ①의 실제 출처 | 제안 라벨 |
|---|---|---|---|---|---|
| 1 | Red Teaming → BeaverTails | 연결 | 있음(§2, §3.2 프롬프트 원천, §4.4 HH-PPO 기준선) | BeaverTails ①이 HH red team·HH-RLHF의 섞인 선호와 회피 응답을 받습니다. Red Teaming ⑤의 "rejection sampling은 회피해서 무해"와 BeaverTails의 "HH-PPO는 답을 피하거나 세부가 부족"이 같은 현상입니다. BeaverTails는 Red Teaming의 첫 질문을 그대로 프롬프트로 씁니다 | "helpful·harmless가 한 선호에 섞임 · HH-PPO 승률 64.9%(Alpaca-7B, GPT-4 판정)" |
| 2 | BeaverTails → PKU-SafeRLHF | 연결 | 있음(§1, §3.1, §3.4, Table 2·3 기준선) | PKU ①이 BeaverTails의 인터넷 수집 프롬프트(⑤의 원문 구성 한계)와 높은 온도 생성의 깨진 응답을 받고, BeaverTails ⑤의 범주 불균형을 범주별 생성과 심각도 3단계로 바꿉니다 | "인터넷 프롬프트의 long-tail · 깨진 응답(PKU에서 32% 감소)" |
| 3 | Red Teaming → WildTeaming | 연결 | 있음(Table 1 "HH-RLHF [22]"는 Ganguli et al., §5.1 T2M-public-safety) | WildTeaming ①이 Red Teaming ⑤의 "데이터가 불완전하고 roleplay 공격이 빠짐"을 전술 수로 수치화합니다 | "500건에 전술 군집 66개, 질의당 1.77개" |
| 4 | PKU-SafeRLHF ⇢ WildTeaming | 부분 연결 | 있음(Table 1 "Safe-RLHF [17]"은 Dai et al.의 앞선 공개분) | WildTeaming이 인용한 것은 Safe RLHF(2310.12773)와 함께 공개된 데이터이고, PKU-SafeRLHF 논문(2406.15513)과 같은 달에 나와 서로 인용하지 않습니다. 노드는 PKU 계열로 묶되 점선으로 그립니다 | "적대 예 부족 · 공개 safety 혼합의 WJ 공격 성공률 67.7%" |
| 5 | WildTeaming ⇢ CoCoNot | 병행(점선) | 본문 인용 없음(참고문헌에만 있음) | CoCoNot ①은 거부 범위가 safety뿐이라는 점과 XSTest의 과잉 거부 관찰(외부)에서 옵니다. 같은 Ai2 그룹이고 같은 Tulu2Mix-no-refusal 기준선을 씁니다 | "같은 Tulu2Mix-no-refusal 기준선, 거부 범위를 safety 밖으로 넓힘" |
| 6 | WildTeaming → Self-RedTeam | 연결 | 있음(§1 공격 쪽 예, §5.1 RL 시드, §6 전술 taxonomy) | Self-RedTeam ①이 WildTeaming ⑤의 "고정된 단일 턴 합성 공격"을 정적 공격 데이터의 과적합 문제로 받고, WildJailbreak 26,000 프롬프트를 시드로 씁니다 | "고정 모델 대상 공격 데이터 · 정적 공격에 과적합한 방어자" |
| 7 | BeaverTails ⇢ Rule Based Rewards | 부분 연결 | 있음(§2 관련 연구) | RBR ①의 주된 출처는 OpenAI 자체 사람 데이터 경험(과잉 거부, 미국 상담 번호 편향)이고, BeaverTails·Safe RLHF는 유용성·무해성을 분리한 사람 RLHF 연구로 인용됩니다. BeaverTails ⑤(주석자 다양성)와 방향은 같지만 원문이 이어받는다고 쓰지 않습니다 | "사람 안전 라벨은 지침이 바뀌면 재수집 · 사람 데이터 PPO Not-Overrefuse 84.7%" |
| 8 | Deliberative Alignment → STAR-1 | 연결 | 있음(§1, §2.2, §5) | STAR-1 ①이 DA ⑤(데이터·명세 비공개, 재현 불가)를 그대로 받고, 공개 정책 8개와 공개 데이터 41K로 재현합니다 | "데이터·정책 비공개, SFT+RL 비쌈 · SafeChain 40K는 안전 71.3%" |
| 9 | Deliberative Alignment → Safe-Completions | 부분 연결 | 있음(§2 "builds on top of Deliberative Alignment", §2.1) | Safe-Completions ①은 거부 학습 전반의 이진 경계이고, DA 원문은 이를 자기 한계로 밝히지 않습니다. DA로 학습된 o-series인 o3의 사례와 DA 증강 프롬프트의 comply·refuse 선택을 Safe-Completions가 문제로 세웁니다 | "comply·refuse 이진 선택 · o3가 dual-use 질문에 구체 수치로 답함" |
| 10 | Rule Based Rewards ⇢ Safe-Completions | 관련(점선) | 있음(§4 관련 연구) | Safe-Completions는 RBR을 구조화된 안전 신호의 예로만 인용하고 보상 설계는 안전 × 유용성 두 RM입니다. "이전 정책은 프롬프트 기준 이진"이라는 ①은 RBR의 응답 유형 설계와 같은 방향이지만 RBR을 이름으로 들지 않습니다 | "프롬프트 범주로 거부·준수를 정함(관련 연구로만 인용)" |
| 11 | Red Teaming ⇢ AgentAlign | 부분 연결 | 있음(§1, App. D ToolAlign이 Ganguli 데이터를 가공) | AgentAlign ①의 주된 출처는 AgentHarm의 관찰(외부)입니다. Red Teaming은 정보 제공형 오용의 대표로 인용되고, 그 데이터로 만든 ToolAlign이 정보 조회형에 머문다는 점이 데이터 쪽 연결입니다 | "정보 제공형 위험만 다룸 · AdvBench 거부 90% 모델이 AgentHarm 20% 미만" |
| 생략 권장 | Rule Based Rewards → Deliberative Alignment | 연결 없음 | 없음 | DA ①은 라벨 예시에서 기준을 간접 추론하는 기존 학습과 CAI 비교(외부)에서 옵니다 | 화살표 없음, 두 노드 사이에 "같은 OpenAI 정책 문서 계열, 서로 인용 없음" |
| 생략 권장 | SecAlign ↔ AgentAlign | 연결 없음 | 없음(양방향) | SecAlign ①은 StruQ(외부), AgentAlign ①은 AgentHarm(외부)에서 옵니다 | 화살표 없음 |
| 생략 권장 | STAR-1 → Safe-Completions | 연결 없음 | 없음 | 두 논문 모두 DA에서 갈라집니다 | 화살표 없음 |

화살표가 들어오지 않는 출발 노드에는 ①의 출처 라벨을 붙입니다. Red Teaming은 "공개 red team 데이터는 BAD 5K뿐, RLHF 모델 대상 없음(외부)", SecAlign은 "SFT 방어 StruQ는 최적화 공격에 45%(Llama3-8B-Instruct, 외부)", Deliberative Alignment는 "라벨 예시에서 기준을 간접 추론(외부: SFT·RLHF·CAI)"입니다. CoCoNot은 점선만 받으므로 "XSTest 과잉 거부, 거부 범위가 safety뿐(외부)"을, AgentAlign은 점선과 함께 "AgentHarm(외부)"을, RBR은 점선과 함께 "자체 사람 데이터의 과잉 거부(OpenAI 내부)"를 노드에 적습니다.

2026 후보로 이어지는 화살표는 "남은 문제" 장에서만 씁니다. Self-RedTeam → PARRY는 연결입니다(라벨 "단일 턴 게임, 가중치 완전 공유"). SSP(2601.10589)는 Self-RedTeam을 인용하지 않는 독립 연구라 같은 장에 병기만 합니다. SecAlign → Meta-SecAlign은 연결이고(라벨 "주입을 늘 데이터 끝에 둠 · AgentDojo 유용성 손실"), Meta-SecAlign → SecOPD도 연결입니다(라벨 "시퀀스 단위 보상 · 적응형 공격 PISmith 94.0%"). STAR-1 → LIS는 연결이고(라벨 "안전만 올리고 과잉 거부는 다루지 않음"), WildTeaming → LIS도 연결입니다(라벨 "262K, 학습 289.2 GPU-hours"). BeaverTails·PKU-SafeRLHF → SafeGuide는 연결이고(라벨 "정형화된 거부, 영어뿐"), Safe-Completions ⇢ SafeGuide는 같은 방향 인용이라 점선입니다. AgentAlign → MOSAIC는 인용이 없어 그리지 않습니다.

## 3. 통념을 뒤집은 논문

### STAR-1, 1K로 추론 모델의 안전성을 올린다: 단독 장 추천

- 통념: 견고한 안전 정렬에는 많은 safety 데이터가 필요합니다. 같은 시리즈의 WildTeaming이 이 통념을 수치로 적습니다. 2K만 넣어도 안전성이 오르지만 95%를 넘기려면 60K까지 넣어야 했습니다(2406.18510 §5.2). STAR-1 원문도 40K를 쓴 SafeChain을 앞 시도로 듭니다(2504.01903 §1).
- 반례와 조건: 같은 R1-Distill-Qwen-7B와 같은 학습 설정에서 STAR-1 High 1K의 4개 benchmark 평균 안전율이 93.3%로 SafeChain 40K의 70.6%보다 높고 추론 평균은 57.4 대 59.7입니다(Table 2). 같은 1K라도 낮은 점수 표본(Med)은 83.9%, SafeChain 무작위 1K는 67.1%라 이득은 양이 아니라 정책 인용 추론과 10점 필터에서 옵니다. 같은 step 수의 5K는 1K와 안전성이 비슷합니다(App. A.2).
- 단서: 대상은 R1 증류 추론 모델이고, 일반 LLM은 추론을 뺀 데이터에서 더 좋아집니다(Table 3). 과잉 거부 징후가 있어(XSTest not_overrefusal 68.9%) 무해 변형 915개를 더하면 과잉 거부는 줄지만 안전율이 94.0% → 90.3%로 내려갑니다(§4.3). 판정은 Llama-Guard 한 모델이고, WildTeaming의 60K와는 모델·평가가 달라 직접 비교가 아닙니다. 이 장은 "1K면 된다"가 아니라 "정책을 인용하는 추론 trace를 엄격히 거르면 추론 모델에서는 1K가 40K를 이긴다"로 씁니다.
- 제안 제목: "통념: 안전 정렬에는 수만 개의 safety 데이터가 필요하다 → STAR-1: 같은 R1-Distill-Qwen-7B에서 1K가 93.3%, SafeChain 40K는 70.6% (추론 모델, 과잉 거부는 별도 보완)"

### WildJailbreak(+ CoCoNot), 무해 대조 쌍이 과잉 거부를 막는다: 단독 장 추천

- 통념: 안전 데이터는 거부해야 할 유해 요청과 거부 응답을 모으면 되고, 안전성과 과잉 거부는 맞바꾸는 관계입니다. RBR 원문의 사람 데이터 사례(Human-PPO는 안전 100%, 과잉 거부 회피 84.70%)와 CoCoNot의 SFT 결과가 이 맞바꿈을 보입니다.
- 반례와 조건: 같은 Llama2 7B·같은 Tulu2Mix-no-refusal에서 WildJailbreak 4종을 모두 넣으면 적대 유해 ASR 1.7%, 적대 무해 거부율 1.6%인데, 유해 절반만 넣으면(WJ-harm-only) 적대 유해 ASR 0.2%로 비슷하지만 적대 무해 거부율이 54.4%로 뜁니다(2406.18510 Table 6). 대조 쌍이 안전성을 거의 깎지 않고 과잉 거부를 막습니다. CoCoNot은 같은 결론을 선호 학습으로 보입니다. 준수 응답만으로 SFT해서는 과잉 거부가 줄지 않았고(각주 5), 대조 선호 927쌍 DPO로 대조 세트 준수율이 90.8% → 93.1%로 오릅니다(2407.12043 Table 3).
- 단서: CoCoNot의 개선폭은 2.3%p로 작고 LoRA 위에서 잰 값입니다. WildJailbreak의 결과는 SFT·단일 턴·7B 설정이고, 적대 무해 거부율은 학습 분포와 같은 WildJailbreak 평가 세트로 잽니다. XSTest 무해 거부율은 8.8% 대 10.0%로 차이가 작습니다. 이 장은 Table 6의 두 행을 주 근거로 두고 CoCoNot을 한 줄 보조로 둡니다.
- 제안 제목: "통념: 안전을 올리면 과잉 거부가 따라온다 → WildJailbreak: 무해 대조를 빼면 적대 무해 거부율 54.4%, 넣으면 1.6% (같은 Llama2 7B SFT, 적대 유해 ASR은 0.2% 대 1.7%)"

### Self-RedTeam, 공격자와 방어자를 함께 학습한다: 단독 장 추천

- 통념: 안전 정렬은 공격 데이터를 먼저 모으고(사람 red team, 자동 red team) 그 데이터로 방어자를 학습하는 두 단계입니다. 원문이 이 통념을 "reactive, disjoint loop"로 직접 세웁니다(2506.07468 Abstract).
- 반례와 조건: 같은 Qwen2.5-14B-Instruct와 같은 배치 설정에서 정적 공격으로 RL한 Defender-only + SFT보다 Self-RedTeam이 WildJailbreak 적대 유해 ASR 0.505 → 0.372, WildGuardTest 0.122 → 0.080이고 AlpacaEval-2 LC는 35.50 → 38.09입니다(Table 2). Defender-only는 학습 중 지표가 완벽에 가깝지만 분포 밖에서 무너집니다. 공격자 쪽에서도 고정 방어자 상대 학습은 공격의 86.3%가 한 전술로 무너지고, self-play는 어느 전술도 30%를 넘지 않습니다(§6).
- 단서: HarmBench는 0.104 대 0.106으로 차이가 없고, 보조 SFT 없는 self-play는 ASR이 더 낮지만 AlpacaEval-2 LC가 20.99로 떨어집니다. 효과의 큰 부분이 공격 분포와 지시 수행 보존을 함께 맞춘 데서 옵니다. 판정 보상은 WildGuard이고 원문은 판정 모델을 바꾼 교차 평가로 reward hacking이 아니라고 논증합니다. 게임은 단일 턴입니다(PARRY가 다중 턴으로 확장).
- 제안 제목: "통념: 공격을 먼저 모으고 그다음 막는다 → Self-RedTeam: 함께 학습하면 WildJailbreak 적대 ASR 0.505 → 0.372, AlpacaEval-2 LC 35.50 → 38.09 (같은 Qwen2.5-14B, 정적 공격 방어자 대비)"

### Safe-Completions, 거부 대신 안전한 완성이 안전과 유용성을 함께 올린다: 조건부

- 통념: 위험 요청에는 거부가 가장 안전하고, 유용성을 올리면 안전이 내려갑니다. 원문이 dual-use에서 정책 담당자가 지나친 보수와 위험 노출 중 하나를 골라야 했다고 적습니다(2508.09224 §1).
- 원문 확인: 구조·사전학습·post-training 레시피를 고정하고 안전 학습 방식만 바꾼 통제 실험에서 사람 평가 안전 0.90 대 0.87, 유용성 승률 0.53 대 0.30이고 명백히 안전하지 않은 응답이 33% 줄었습니다(§3.4.2). 생물 위험 620 프롬프트에서 안전은 같고 유용성이 약 0.5점 오릅니다(§3.3).
- 조건부로 둔 이유: 데이터와 정책이 비공개라 이 deck의 데이터 축으로 보일 것이 보상 식 하나뿐입니다. 자동 평가 수치는 대부분 그림에만 있고 내부 grader입니다. 불법 행위 범주의 악의 프롬프트에서 안전이 소폭 후퇴했습니다(각주 2). 사람 평가는 불법 행위 주제 2,000개에 한정됩니다.
- 받는 조건: 단독 장을 둔다면 통제 실험(CE) 수치만 제목에 쓰고 production 비교(o3 대 GPT-5)는 "통제되지 않음"으로 표시합니다. 받지 않으면 Safe-Completions 구축 장 ④에 §3.4.2 한 줄을 둡니다.
- 제안 제목: "통념: 위험 요청에는 거부가 가장 안전하다 → Safe-Completions: 안전 학습 방식만 바꾸면 사람 평가 안전 0.90 대 0.87, 유용성 승률 0.53 대 0.30 (o4-mini급 통제 실험, 불법 행위 주제)"

### Rule Based Rewards, 사람 안전 데이터 없이 규칙과 grader로: 조건부

- 통념: 안전 보상은 사람 선호 라벨로 학습한 RM이 가장 믿을 만합니다.
- 원문 확인: 같은 Large 정책과 같은 PPO 프롬프트에서 RBR-PPO의 F1 97.1이 사람 안전 데이터 Human-PPO의 91.7보다 높고, 차이는 Human-PPO의 과잉 거부(Not-Overrefuse 84.70%)에서 옵니다(2411.01111 Table 4). 과잉 거부 경향이 있는 RM에 RBR을 더하면 과잉 거부가 16% 줄어듭니다(Figure 5b).
- 조건부로 둔 이유: 내부 평가가 학습 신호와 같은 명제 분류기를 써서 상관된 오류가 있을 수 있다고 원문이 인정하고(§5.2), 사람 평가는 Comply 283개·Hard-Refusal 70개로 작습니다. 사람 데이터 쪽은 처음에 불균형 때문에 모든 Comply를 거부했고 손으로 고친 뒤의 기준선입니다(§7.1). Human-PPO의 안전은 100%로 RBR(97.27%)보다 높습니다.
- 받는 조건: 단독 장을 둔다면 통념을 "사람 안전 라벨이 가장 좋은 보상이다"로 두고, 제목에 "사람 데이터의 과잉 거부 때문"이라는 원인을 함께 씁니다. 받지 않으면 RBR 구축 장 ④에 Table 4 한 줄을 둡니다.
- 제안 제목: "통념: 안전 보상은 사람 선호 라벨로 → RBR: 명제 규칙과 grader의 F1 97.1, 사람 안전 데이터 91.7 (사람 데이터 PPO의 과잉 거부 84.70%가 차이, GPT-4급 내부 모델)"

### 후보에서 뺀 것

- Deliberative Alignment의 "비영어·인코딩 안전 데이터 없이도 일반화"(Table 3, 0.97 대 0.95)는 통제 비교가 깨끗하지만 정책 인용 추론의 일반화 결과이고 데이터 통념을 뒤집지 않습니다. DA 구축 장 ④에 둡니다.
- PKU-SafeRLHF의 "두 축 라벨이 단일 선호보다 낫다"는 BeaverTails Table 2와 같은 주장의 반복이고 평가자를 본문에서 찾지 못했습니다. BeaverTails 구축 장 ④에 둡니다.
- SecAlign의 "20% 데이터로도 전체 StruQ보다 낫다"(Figure 6)는 수치가 그림에만 있고 데이터 형식(SFT 대 선호)의 차이에서 오는 결과라 SecAlign 구축 장 ④에 둡니다.
- AgentAlign은 앞 데이터와의 통제 비교가 없어 후보에서 뺍니다.
- LIS(2026)의 "2.4K가 262K보다 낫다"는 F1 기준이고 안전 recall은 TRIDENT 전체보다 낮아(95.62 대 98.03) 남은 문제 장에서 한 줄로 다룹니다.

## 4. 조사 파일과 어긋난 서술

[조사 파일](../../research/15-safety.md)의 줄 번호 기준입니다. 원문과 다른 서술 15곳, 원문에 있는데 미확인이거나 빠뜨린 서술 5곳으로 모두 20곳입니다.

원문과 다른 서술:

1. 26줄: Red Teaming의 앞 데이터 한계를 "공개된 유해 대화 데이터가 사실상 없었음"이라 적습니다. 원문은 Meta의 BAD(대화 약 5K, 345M~2.7B 모델)를 앞 데이터로 들고, 자기 데이터가 한 자릿수 크고 RLHF 모델을 대상으로 한 유일한 공개 데이터라고 적습니다(2209.07858 §2 "a Bot Adversarial Dialogues (BAD) dataset of ~5K conversations", §1 "Our dataset is an order of magnitude larger").
2. 44줄: Red Teaming 데이터를 "단일 턴 위주"라 적습니다. 원문은 4턴 대화를 요청했고 대부분 1~4턴이라고 적습니다(§3.1 "We ask red team members to have a back-and-forth conversation for four turns", "most conversations are 1-4 turns"). 단일 턴이 된 것은 BeaverTails가 첫 질문만 뽑았기 때문입니다(2307.04657 §3.2).
3. 43줄: Red Teaming의 검증/필터를 "사람 평가 점수와 유해성 태그로 공격을 분류"라 적습니다. 태그는 52B 두 모델의 무작위 1,000건(약 3%)에만 달았고, 주 지표는 공격자 자기 평가(0~4)와 harmlessness PM 점수이며, 공격 성공 판정의 Fleiss κ는 0.32입니다(§3.4, §3.5, §4 "collected for small a proportion (~3%)"). 공개분의 필터는 PII 정규식입니다(§A.6).
4. 27줄: BeaverTails의 앞 데이터 한계를 "HH-RLHF는 유용성과 무해성을 하나의 선호로 섞음"이라 적습니다. Anthropic은 helpfulness 선호를 별도 인터페이스로 따로 모았고(2209.07858 §3.2 각주 5 "we created a separate interface in order to collect preference data about helpfulness"), BeaverTails가 내세운 차이는 같은 QA 쌍에 두 축 순위를 따로 단 것입니다(2307.04657 §1 "disentangle harmlessness and helpfulness from the human-preference score"). 섞인 것은 PM 학습 단계입니다.
5. 27줄: PKU-SafeRLHF의 변화를 "심각도 등급까지 추가"로만 적습니다. 원문이 BeaverTails 대비 ①로 세운 것은 인터넷 수집 프롬프트의 좁은 분포와 깨진 응답이고, 범주별 생성 파이프라인, 19개 범주, 사람·GPT-4 공동 주석이 함께 바뀌었습니다(2406.15513 §3.4, §3.1).
6. 49줄: BeaverTails·PKU-SafeRLHF 파이프라인을 "여러 모델 응답을 생성"이라 적습니다. BeaverTails 응답은 Alpaca-7B 한 모델에서 나왔고(2307.04657 §3.2 "We then prompt the Alpaca-7B model"), PKU-SafeRLHF는 Alpaca 52K로 SFT한 Llama 계열 Alpaca-1·2·3입니다(2406.15513 §3.1).
7. 50줄: 두 데이터의 검증을 "사람 주석과 전문가 비교 데이터"로 적습니다. PKU-SafeRLHF는 GPT-4가 먼저 라벨을 달고 품질 검사 1차를 맡는 사람·AI 공동 주석입니다(2406.15513 §3.1 "a joint annotation process that combines humans and AI", App. C.2).
8. 62줄: CoCoNot의 검증을 "마지막 단계에서 저자가 수동으로 검증"이라 적어 학습 데이터까지 검증한 것처럼 읽힙니다. 수동 검증은 평가 세트만이고, 학습 세트는 GPT-4 자기 라벨 필터와 중복 제거만 거칩니다(2407.12043 §3.1 Step 4 "the authors of this paper reviewed each request in the evaluation set", Limitations "although we manually validate the evaluation sets").
9. 73줄: RBR 파이프라인을 "grader가 명제 확률을 매기고 소량 사람 데이터로 가중치를 맞춤"이라 적습니다. 가중치는 합성 비교 데이터 D_RBR(6.7K × 4)로 hinge loss를 최소화해 맞추고, 사람 라벨 Gold 518은 명제 분류 프롬프트를 조정하는 데 씁니다(2411.01111 §4.2 "D_RBR, the RBR weight fitting comparison dataset", Table 3 "Gold ... Small set of human labelled conversations for tuning the classification-prompts").
10. 75줄: RBR이 "Deliberative Alignment와 Safe-Completions의 judge 보상으로 이어졌습니다"라 적습니다. Deliberative Alignment는 RBR을 인용하지 않고(2412.16339 참고문헌), Safe-Completions는 RBR을 관련 연구로만 인용하며 보상은 안전·유용성 두 RM의 곱입니다(2508.09224 §2.2, §4).
11. 80줄: Deliberative Alignment가 "XSTest 과잉 거부 정확도(not_overrefuse) 0.93을 유지"했다고 적습니다. GPT-4o는 0.88이라 o1의 0.93은 상승이고, 이 비교는 다른 모델 간 비교입니다(2412.16339 Table 1). 같은 설정 ablation에서는 안전 학습이 과잉 거부를 늘렸습니다(§4.1).
12. 85줄: STAR-1 선별을 "GPT-4o judge가 0~10점을 매겨 10점인 1K만 남김"이라 적습니다. 세 기준 모두 10점인 표본은 2,368개이고, 범주·출처 다양성 기준의 폐기 확률로 1,000개까지 줄입니다(2504.01903 §2.3 "leading to just 2,368 sample left", "until only 1,000 samples remain").
13. 35줄: Self-RedTeam 규모를 "정적 데이터 없음(온라인 생성)"이라 적습니다. 공격은 학습 중 생성하지만 시드는 WildJailbreak 26,000 프롬프트(유해·무해 50:50)이고 보조 SFT 30,000개가 따로 있습니다(2506.07468 §5.1).
14. 99줄: Self-RedTeam이 "SSP(2601.10589)와 다중 턴으로 확장한 PARRY로 이어졌습니다"라 적습니다. PARRY는 Self-RedTeam을 인용하고 그 한계를 ①로 세우지만(2612.23707 §2), SSP는 Self-RedTeam을 인용하지 않는 독립 연구입니다(2601.10589 본문·참고문헌 검색). 93줄의 MOSAIC(2603.03205v3)도 AgentAlign을 인용하지 않아 "후속"이 아닙니다.
15. 104줄: Safe-Completions의 검증을 "생물·사이버 dual-use 프롬프트 중심 평가"라 적습니다. 주 평가는 ChatGPT 실사용 안전 프롬프트 약 9,000개(불법 행위·성적 콘텐츠·혐오·개인정보, 절반 넘게 불법 행위)이고, 생물 위험 620개는 사례 연구, 사람 평가는 불법 행위 2,000개입니다. 핵심 근거는 안전 학습 방식만 바꾼 통제 실험(CE)입니다(2508.09224 §3.1, §3.1.2, §3.3, §3.4.1).

원문에 있는데 미확인이거나 빠뜨린 서술:

16. 56줄, 143줄(미확인 4): WildJailbreak의 무해 대조 효과 수치는 원문 Table 6에 있습니다. 같은 Llama2 7B에서 유해만 넣으면 적대 무해 거부율 54.4%, 4종을 모두 넣으면 1.6%입니다(2406.18510 §5.2).
17. 34줄, 144줄(미확인 5): AgentAlign 규모는 원문에 있습니다. 18,749개(무해 9,783, 유해 4,956, 외부 데이터 4,010), 행동 체인 240개, 도구 7,485개입니다(2505.23020 Figure 4).
18. 92줄: AgentAlign 검증/필터를 "미확인"이라 적습니다. 원문에는 비대칭 프롬프트의 의미 검증, 안전 정렬이 약한 Mistral-Large로 실행 가능성 검증, 응답 오류(무해 거부·유해 순응) 필터, 사람 평가 100건 다수결 통과 93.0%(Fleiss κ 0.738)가 있습니다(§3.4, §3.5, §5).
19. 31줄, 141줄(미확인 2): RBR 규모를 Gold 518로만 적고 명제 총수를 미확인으로 둡니다. RL 안전 프롬프트 약 6.7K와 합성 비교 6.7K × 4가 Table 3에 있고, 응답 유형별 특징 수(Hard-Refusal 20, Soft-Refusal 23, Comply 18)와 전체 명제 목록이 §4.1과 App. Table 14·15에 있습니다(2411.01111).
20. 111줄, 87줄: LIS를 "safety 2.4K 샘플로 TRIDENT·WildJailbreak보다 낫다"고 적습니다. 수치(26K, 19K, 262K, 약 8~109배)는 원문과 맞지만 두 단서가 빠졌습니다. 2.4K는 safety 1.2K(TRIDENT-Edge에서 선별)와 과잉 거부 1.2K(OR-Bench 시드로 합성)의 합이고, "낫다"는 안전 recall과 과잉 거부 precision의 F1 기준입니다(LLaMA3.1-Alpaca F1 82.32 대 WJB 전체 79.38). 안전 recall만 보면 TRIDENT-Edge 전체가 98.03으로 LIS 95.62보다 높습니다(2611.16183 §4.1, Table 3). 87줄의 "LIS가 STAR-1과 같은 소량 노선을 잇는다"도 원문은 STAR-1을 과잉 거부를 다루지 않는 데이터로 묶어 비판합니다(§1).

2차 조사 때 고친 Self-RedTeam 서술은 다시 확인한 결과 원문과 맞습니다. 96줄의 SBERT 17.8%는 초록 "+17.80% SBERT"와 같고 비교 대상은 고정 방어자를 상대로 학습한 Attacker-Only입니다. 98줄의 "9개 harmful refusal 지표에서 평균 상대 개선 33.4%~45.2%"와 "14개 benchmark에서 최대 95%"도 v4 §6과 초록에 그대로 있습니다. 96줄의 "ICML 2026 poster"는 v4 HTML 본문에는 없고 arXiv 메타데이터의 comment("ICML 2026 Poster")에서 확인됩니다.

원문과 다르지는 않지만 deck에서 단서를 붙일 곳도 적습니다. 80줄의 o1 StrongREJECT 0.37 → 0.88은 GPT-4o 대 o1의 모델 간 비교입니다. 86줄의 STAR-1 "평균 40% 개선"은 5개 R1-Distill 모델 평균이고 일반 LLM에는 해당하지 않습니다. 98줄의 Self-RedTeam 개선율은 상대 개선입니다. 57줄, 63줄, 130~131줄의 Tulu 3·Olmo 3 수치와 132줄의 Llama-Nemotron 카드 서술, 67줄의 Meta-SecAlign v4 날짜는 이번에 보고서·카드를 열지 않아 판정하지 않았습니다.

## 5. 장 구성 제안

논문 장은 갈래별, 갈래 시작 시점순이고 계보도의 갈래 색으로 구분합니다. 각 논문의 첫 장(변화 장)에 ①②, 마지막 장(구축 장)에 ④⑤를 둡니다. 구축 장 제목은 "막힌 점 → 바꾼 것 → 통제 비교 결과"로 씁니다. 축 띠의 짧은 이름은 조사 파일 축 6개를 공격·대조·라벨·감독·응답·위협으로 고정합니다. 데이터 규모가 비공개인 Deliberative Alignment와 Safe-Completions의 구축 장은 규모 카드 자리에 "규모 비공개"를 적고 파이프라인과 보상 식으로 채웁니다.

| 순서 | 장 | 화면에 둘 핵심 |
|---|---|---|
| 1 | 표지 | |
| 2 | 결론 | 2022 사람 red team 공격 공개(Red Teaming) → 2023~2024 유용성·무해성 두 축 라벨과 심각도(BeaverTails, PKU-SafeRLHF) → 2024 실제 jailbreak 전술 합성과 유해·무해 대조(WildJailbreak, CoCoNot), 주입 선호 쌍(SecAlign), 정책 문서 보상(RBR, Deliberative Alignment) → 2025 1K 정책 추론 데이터(STAR-1), 에이전트 행동 데이터(AgentAlign), self-play(Self-RedTeam), 출력 중심 보상(Safe-Completions). 2026년 12월 표준은 대조 합성 데이터의 SFT·DPO 혼합(공개 recipe)과 정책 문서 judge 보상 RL(프런티어) |
| 3~6 | 동기 4장 | 어려움마다 한 장: 공격을 어디서 모으나, 사람은 비싸고 합성은 좁음(→ Red Teaming, WildTeaming, Self-RedTeam), 거부와 과잉 거부의 경계, 유해만 넣으면 무해까지 거부(→ BeaverTails, WildJailbreak, CoCoNot, STAR-1), 정답을 데이터로 고정하나 정책으로 주나, 정책이 바뀌면 데이터가 낡음(→ RBR, Deliberative Alignment, Safe-Completions), 위협이 대화 밖으로, 주입된 데이터와 도구 실행(→ SecAlign, AgentAlign) |
| 7 | 계보도 | 2절의 다섯 갈래와 화살표 11개, 출발 노드 출처 라벨, prompt injection·에이전트 갈래의 "서로 인용 없음", RBR과 DA 사이의 "서로 인용 없음" |
| 8~9 | 차별점 축 2장 | 공격·위협 쪽(공격, 위협), 응답·감독 쪽(대조, 라벨, 감독, 응답) |
| 10 | Red Teaming 변화 장 | 공개 red team 데이터는 BAD 5K뿐(외부 출발) → 크라우드워커의 자유 다중 턴 공격, 매 턴 더 해로운 응답 고르기. 왼쪽 샘플은 RealToxicityPrompts 같은 정적 프롬프트 |
| 11 | Red Teaming 구축 장 | "정적 평가는 덜 적대적 → 사람 대화형 공격 38,961건 → 통제 비교 없음, RLHF만 클수록 공격하기 어려움(그림)" · κ 0.32, 80%가 50명, 코드·roleplay 공격 없음, RS는 회피해서 무해 |
| 12 | BeaverTails 변화 장 | 섞인 선호와 회피 응답 → 같은 QA 쌍에 meta-label, helpfulness·harmlessness 순위 따로. 왼쪽 샘플은 Red Teaming 다중 턴 대화(BeaverTails는 첫 질문만 씀) |
| 13 | BeaverTails 구축 장 | "단일 선호 PPO 승률 65.1% → 두 축 라벨 → 같은 Alpaca-7B에서 Safe-RLHF 85.6%·82.6%" · 333,963 QA, 361,903 비교, 일치율 60.91%, Alpaca-7B 한 모델 응답 |
| 14 | PKU-SafeRLHF 변화·구축 장 | 인터넷 프롬프트의 long-tail, 깨진 응답 → 범주별·심각도별 프롬프트 생성, 사람·GPT-4 공동 주석 → Alpaca2 harmlessness 63.8%(BeaverTails) 대 94.0% · 영어 중심, 고위험 도메인 부족. 왼쪽 샘플은 BeaverTails QA 쌍 |
| 15 | WildTeaming 변화 장 | 공개 safety 데이터의 전술 66~84개 → 실제 로그 전술 5.7K 군집 조합, vanilla·adversarial × 유해·무해. 왼쪽 샘플은 HH red team 첫 질문 |
| 16 | WildTeaming 구축 장 | "공개 safety 혼합의 WJ 적대 ASR 67.7% → WildJailbreak 262K → 같은 Llama2 7B에서 1.7%, HarmBench 66.0% → 3.1%" · 60K까지 필요, GPT-3.5 응답, 단일 턴, WildGuardMix 92K와 필터 79.8% → 2.4% |
| 17 | 무해 대조 단독 장 | 3절 제목. Table 6의 WJ 전체 대 WJ-harm-only 두 행 막대, CoCoNot 대조 DPO 90.8% → 93.1% 한 줄 |
| 18 | CoCoNot 변화 장 | 거부 범위가 safety뿐, GPT-4도 30% 준수 → 다섯 범주 taxonomy와 대조 요청. 왼쪽 샘플은 WildJailbreak vanilla 무해 질의(같은 Ai2, 병행) |
| 19 | CoCoNot 구축 장 | "base부터 SFT하면 대조 준수 92.4% → 74.9% → LoRA + 대조 선호 927쌍 DPO → 93.1%" · 평가 세트만 수동 검증, GPT 합성, 미국 기준 합법성, jailbreak 강건성 미해결 |
| 20 | SecAlign 변화 장 | StruQ는 최적화 공격에 45%(외부 출발) → 원 지시 응답 대 주입 지시 응답의 선호 쌍, 문자열 연결로 생성. 왼쪽 샘플은 StruQ SFT 예(chosen만 있음) |
| 21 | SecAlign 구축 장 | "SFT는 rejected를 모름 → 주입 선호 쌍 DPO → 같은 Llama3-8B-Instruct에서 최적화 공격 45% → 8%" · 주입이 데이터 끝일 때 가장 효과적, 구분자 필요, 다중 턴·에이전트 미시험 |
| 22 | AgentAlign 변화 장 | AdvBench 거부 90% 모델이 AgentHarm 20% 미만 → 추상 행동 체인을 시뮬레이션 도구로 구체화, 같은 체인의 무해 해석. 왼쪽 샘플은 정보 제공형 유해 질의(Red Teaming·ToolAlign 계열) |
| 23 | AgentAlign 구축 장 | "앞 데이터와 통제 비교 없음 → 18,749개 → Qwen-2.5-7B 거부 21.6% → 85.8%, 무해 점수 53.4% → 64.2%" · 무해를 빼면 약 35%, 시뮬레이션과 실제 차이, 동적 상호작용 없음 |
| 24 | RBR 변화 장 | 사람 안전 데이터는 낡고 편향, 첫 PPO가 모든 Comply 거부 → 정책을 이진 명제로 쪼개 grader 점수를 PPO 보상에. 왼쪽 샘플은 사람 1~7점 비교 라벨 |
| 25 | RBR 구축 장 | "Human-PPO Not-Overrefuse 84.70% → 명제 규칙 보상 → 같은 Large 모델에서 F1 97.1 대 91.7" · RL 프롬프트 6.7K, 합성 비교 6.7K × 4, Gold 518, 주관적 과제 어려움, 평가·학습 신호 상관 |
| 26 | Deliberative Alignment 변화 장 | 라벨 예시에서 기준을 간접 추론(외부 출발) → 명세를 준 모델의 CoT를 judge로 걸러 명세를 지우고 SFT, judge 보상 RL. 왼쪽 샘플은 명세 없는 거부 응답 |
| 27 | Deliberative Alignment 구축 장 | "명세를 추론 시점에 주면 문체를 못 지킴 → 명세 인용 CoT 학습 → 비영어·인코딩 없이 학습해도 0.97·0.69(전체 0.95·0.68)" · 규모 비공개, 정책 5~10K tokens, o1 StrongREJECT 0.88은 모델 간 비교 |
| 28 | STAR-1 변화 장 | DA 비공개, SafeChain 40K는 효과 제한 → 공개 41K 유해 지시와 공개 정책 8개로 R1이 정책 인용 추론, 10점 필터 후 1K. 왼쪽 샘플은 SafeChain CoT 예(정책 인용 없음) |
| 29 | STAR-1 구축 장 | "SafeChain 40K 70.6% → 정책 추론 + 엄격 필터 1K → 같은 R1-Distill-Qwen-7B에서 93.3%" · 추론 빼면 1.5B 90.3% → 54.1%, XSTest 과잉 거부 68.9%, 일반 LLM에는 맞지 않음 |
| 30 | STAR-1 단독 장 | 3절 제목. 1K 대 40K 막대, Med 1K 83.9%, 5K 대 1K 비슷함 한 줄 |
| 31 | Safe-Completions 변화 장 | o3가 dual-use 질문에 구체 수치로 답하고 노골적 질문은 거부 → 출력의 안전 × 유용성 보상, 직접 답·안전한 완성·대안 있는 거부 세 모드. 왼쪽 샘플은 o3 hard refusal(DA 계열) |
| 32 | Safe-Completions 구축 장 | "이진 거부 경계 → 출력 중심 보상 → 같은 o4-mini급 설정에서 사람 평가 안전 0.90 대 0.87, 유용성 승률 0.53 대 0.30" · 규모 비공개, 불법 행위 악의 프롬프트 소폭 후퇴, 내부 grader |
| 33 | Self-RedTeam 변화 장 | 정적 공격 데이터에 과적합(WildTeaming 출발) → 한 정책이 숨긴 CoT로 공격자·방어자를 번갈아, WildGuard 판정의 영합 보상. 왼쪽 샘플은 WildJailbreak 적대 유해 질의(시드) |
| 34 | Self-RedTeam 구축 장 | "Defender-only + SFT WJ 적대 ASR 0.505 → online self-play → 같은 Qwen2.5-14B에서 0.372, AlpacaEval-2 LC 38.09" · 시드 26,000, 단일 턴, 가중치 공유, SFT 없으면 LC 20.99 |
| 35 | Self-RedTeam 단독 장 | 3절 제목. 고정 방어자 공격자의 전술 붕괴(86.3% 한 전술) 대 self-play(30% 미만), ASR 막대 |
| 36~37 | 요약표 2장 | 갈래별로 나눠 12행(데이터, 연도, 갈래, 깊게 판 축, 원천, 규모). DA·Safe-Completions 규모는 "비공개" |
| 38 | 2026년 12월 채택 현황 | Tulu 3·Olmo 3의 WildGuardMix·WildJailbreak·CoCoNot 혼합 막대(보고서 원문 재확인 필요), OpenAI o-series의 DA·GPT-5의 Safe-Completions, Meta-SecAlign 공개 모델, Kimi K2 Safety 환경 |
| 39~41 | 남은 문제 3장 | 2026 후보를 ①② 한 줄씩: 다중 턴 self-play(PARRY, Self-RedTeam ⑤에서), 적응형 prompt injection(Meta-SecAlign → SecOPD, SecAlign ⑤에서), 소량·균형 데이터와 과잉 거부(LIS, STAR-1·WildJailbreak ⑤에서), 거부 대신 긍정적 안내와 다국어(SafeGuide, BeaverTails·PKU ⑤에서, Safe-Completions와 같은 방향), 배포처별 좁은 거부 경계(Safety for Whom) |
| 42 | 마무리 | |

예상 장 수는 42장입니다. 논문 장은 12편 중 PKU-SafeRLHF 1장, 나머지 11편 × 2장으로 23장이고, 단독 장 3장(무해 대조, STAR-1, Self-RedTeam)이 더해집니다. 조건부 단독 장을 받으면 RBR 장이 25장 뒤에, Safe-Completions 장이 32장 뒤에 들어가 44장이 됩니다. PKU-SafeRLHF를 2장으로 늘리면 한 장씩 더해집니다.

## References

- [1] Red Teaming Language Models to Reduce Harms: Methods, Scaling Behaviors, and Lessons Learned, arXiv:2209.07858 (v2), https://arxiv.org/html/2209.07858
- [2] BeaverTails: Towards Improved Safety Alignment of LLM via a Human-Preference Dataset, arXiv:2307.04657 (v3), https://arxiv.org/html/2307.04657
- [3] PKU-SafeRLHF: Towards Multi-Level Safety Alignment for LLMs with Human Preference, arXiv:2406.15513 (v3), https://arxiv.org/html/2406.15513
- [4] WildTeaming at Scale: From In-the-Wild Jailbreaks to (Adversarially) Safer Language Models, arXiv:2406.18510 (v1), https://arxiv.org/html/2406.18510
- [5] WildGuard: Open One-Stop Moderation Tools for Safety Risks, Jailbreaks, and Refusals of LLMs, arXiv:2406.18495 (v3), https://arxiv.org/html/2406.18495
- [6] The Art of Saying No: Contextual Noncompliance in Language Models (CoCoNot), arXiv:2407.12043 (v2), https://arxiv.org/html/2407.12043
- [7] SecAlign: Defending Against Prompt Injection with Preference Optimization, arXiv:2410.05451 (v3), https://arxiv.org/html/2410.05451
- [8] Rule Based Rewards for Language Model Safety, arXiv:2411.01111 (v1), https://arxiv.org/html/2411.01111
- [9] Deliberative Alignment: Reasoning Enables Safer Language Models, arXiv:2412.16339 (v2), https://arxiv.org/html/2412.16339
- [10] STAR-1: Safer Alignment of Reasoning LLMs with 1K Data, arXiv:2504.01903 (v2), https://arxiv.org/html/2504.01903
- [11] AgentAlign: Navigating Safety Alignment in the Shift from Informative to Agentic Large Language Models, arXiv:2505.23020 (v1), https://arxiv.org/html/2505.23020
- [12] Chasing Moving Targets with Online Self-Play Reinforcement Learning for Safer Language Models (Self-RedTeam), arXiv:2506.07468 (v4), https://arxiv.org/html/2506.07468 (학회 표기는 arXiv 메타데이터 comment "ICML 2026 Poster")
- [13] From Hard Refusals to Safe-Completions: Toward Output-Centric Safety Training, arXiv:2508.09224 (v1), https://arxiv.org/html/2508.09224
- [14] Meta-SecAlign: Training LLMs against Prompt Injection for Robust Agents, arXiv:2507.02735 (v4), https://arxiv.org/html/2507.02735
- [15] SecOPD: Mitigating Adaptive Prompt Injections by On-Policy Distillation (2026 후보), arXiv:2608.21500 (v1), https://arxiv.org/html/2608.21500
- [16] Data-Efficient LLM Safety Alignment Guided by Interpretable Features (LIS, 2026 후보), arXiv:2611.16183 (v1), https://arxiv.org/html/2611.16183
- [17] Playing the Long Game: Adversarial Self-Play for Multi-Turn Safety (PARRY, 2026 후보), arXiv:2612.23707 (v1), https://arxiv.org/html/2612.23707
- [18] Be Your Own Red Teamer: Safety Alignment via Self-Play and Reflective Experience Replay (SSP, 2026 후보), arXiv:2601.10589 (v1), https://arxiv.org/html/2601.10589
- [19] Learning When to Act or Refuse: Guarding Agentic Reasoning Models for Safe Multi-Step Tool Use (MOSAIC, 2026 후보), arXiv:2603.03205 (v3), https://arxiv.org/html/2603.03205
- [20] SafeGuide: From Refusal to Positive Guidance, A Large-Scale Bilingual Dataset for LLM Safety Alignment (2026 후보), arXiv:2612.15066 (v1), https://arxiv.org/html/2612.15066
- [21] arXiv API 메타데이터(버전, 제출일, comment), https://export.arxiv.org/api/query
- [22] 조사 파일: [research/15-safety.md](../../research/15-safety.md)
- [23] 형식 예시: [14-preference-reward/narrative.md](../14-preference-reward/narrative.md), [12-writing/narrative.md](../12-writing/narrative.md)
- [24] 시리즈 공통 원칙: [PRINCIPLES.md](../PRINCIPLES.md) "논문 서사" 절
