# Preference / Reward (helpfulness) deck 논문 서사 표

이 문서는 14 Preference / Reward(helpfulness 선호·보상 데이터) deck을 만들기 전에 [PRINCIPLES.md](../PRINCIPLES.md)의 "논문 서사" 절을 적용해 준비한 서사 표입니다. deck은 아직 없으므로 진단표 없이 서사 표, 계보 연결 설계, 통념을 뒤집은 논문, 조사 파일과 어긋난 서술, 장 구성 제안을 둡니다. 핵심 논문 10편은 [조사 파일](../../research/14-preference-reward.md)의 표(29~40줄)를 따랐습니다. 이 deck이 주 deck인 RaR과 RubricHub는 다섯 박자를 모두 채웠고, 논문 장이 17 Mixture deck에 있는 Tulu 3는 ①⑤만 채웠습니다. RLCF는 10 deck으로 옮겼으므로 표에 넣지 않았습니다. 원문 확인은 2026-12-22에 arXiv HTML 본문을 직접 내려받아 읽어 했습니다. "다음 ①"을 판정하려고 Olmo 3, 2026 후보 ReVeR와 ARES도 원문을 읽었습니다. Nemotron 3 Super 보고서(PDF)와 HF 데이터셋 카드는 이번에 열지 않았습니다. 칸마다 arXiv ID와 절·표·그림 위치를 적었고, 확인한 HTML 버전은 References에 있습니다.

결론부터 적습니다. ①②④⑤ 38칸(9편 × 4박자 + Tulu 3 × 2박자) 중 근거 없는 칸은 없습니다. 원문이 앞 데이터의 한계를 밝히지 않은 논문은 HH-RLHF 한 편이고, 실제 동기(HH 조수 학습, 자체 base 데이터의 높은 점수 구간 부족)를 ①에 적었습니다. RaR과 RLBFF는 앞 데이터보다 앞 방법(선호 RM, RLVR)의 한계를 ①으로 세웁니다. ④는 9편 모두 통제 비교가 있지만, HH-RLHF와 Skywork-Reward-V2의 핵심 통제 비교는 수치가 그림에만 있습니다. 데이터 하나만 바꾼 통제 비교가 가장 깨끗한 논문은 HelpSteer2(같은 Llama 3 70B에 데이터만 교체), Delta Learning(같은 Tulu-3-8B-SFT·같은 271k 프롬프트에 응답 쌍만 교체), RLBFF(같은 프롬프트·응답에 라벨 형식만 교체)입니다. "다음 ①" 칸은 RLBFF 한 곳이 근거 없음입니다(채택은 있으나 한계를 문제로 삼은 뒤 논문 없음). 계보도는 네 갈래(사람 라벨 쌍, AI 라벨과 정제, on-policy·delta, 속성·원칙·rubric 보상)와 핵심 논문 사이 화살표 10개를 제안합니다. 요청 예시의 "RLBFF → RaR"는 시간이 거꾸로이고(RaR 2025-07, RLBFF 2025-09) 서로 인용하지 않아 화살표로 그리지 않습니다. 단독 장은 Delta Learning과 Skywork-Reward-V2를 추천하고, HelpSteer2·UltraFeedback·RLBFF는 조건부입니다. HelpSteer2의 "1만 쌍 사람 라벨이 대규모 AI 라벨을 이김"은 원문에 같은 조건의 비교가 없고, 뒤 논문의 같은 조건 비교(Skywork-Reward-V2 H.1)에서는 반대로 나와 그대로는 쓸 수 없습니다. 조사 파일에서 원문과 어긋난 서술은 13곳입니다(원문과 다름 9곳, 미확인으로 뒀지만 원문에 있음 4곳, 4절). 예상 장 수는 35장이고, 조건부 3장을 모두 받으면 38장입니다.

## 1. 서사 표

칸마다 원문 위치를 괄호에 적었습니다. 인용은 원문 그대로입니다. "다음 ①"은 계보도에서 뒤에 오는 논문이 실제로 무엇을 문제로 삼았는지이며, 연결 판정은 2절에서 합니다. 인용 여부는 각 논문 HTML의 본문과 참고문헌을 제목과 1저자 성으로 검색해 확인했습니다.

### HH-RLHF, Training a Helpful and Harmless Assistant with RLHF (arXiv 2204.05862v1)

| 박자 | 내용 | 원문 근거 |
|---|---|---|
| ① 문제 | 원문은 앞 데이터 한계를 밝히지 않음. 실제 동기는 helpful·harmless 조수를 사람 선호와 RLHF로 학습할 수 있는지 보이는 것이고, 앞 작업(Askell et al. 2021, 프롬프팅과 context distillation)을 "step zero"로 둡니다. InstructGPT와 달리 harmlessness와 online 수집을 다룬다고 차별점을 적습니다. 데이터 쪽 문제는 자기 데이터 안에서 나옵니다. base 데이터로 학습한 PM은 높은 점수 구간에서 calibration과 robustness가 떨어지고, 원문은 그 원인을 그 구간의 데이터 부족으로 봅니다(§4.5) | §1 "collecting human preference data and applying the techniques of preference modeling (PMing) and reinforcement learning from human feedback", §7.1 "our work [Askell et al., 2021] was step zero, and this is step one", §1.3 "we explore 'online' training", §4.5 "We believe this is caused by a lack of data in this high score regime" |
| ② 핵심 통찰 | 크라우드워커가 모델과 자유 대화하며 매 턴 두 응답 중 더 도움이 되는 쪽을 고르게 하고, 최신 RLHF 정책으로 매주 다시 수집하면(iterated online) PM이 약한 상위 점수 구간의 비교 데이터가 채워집니다 | §1 "At each stage of their conversations with the AI assistant, crowdworkers are presented with two possible responses", §4.5 "the 'online' RLHF policy helps us collect data on the upper end of the PM score distribution" |
| ④ 근거 | 통제 비교(52B, helpfulness만, 같은 하이퍼파라미터, 데이터 크기 맞춤): base 데이터 약 44k 비교로 학습한 RLHF와 base·RS·online을 각각 약 15k씩 섞은 RLHF를 비교해 online 혼합 쪽을 크라우드워커가 분명히 더 선호합니다(Figure 16, Elo 수치는 그림에만 있음). 최종 online PM의 test 정확도는 base 74%, RS 70%, online 67%로 높은 품질 응답끼리 가르기가 어려워집니다. 데이터 규모는 helpfulness 비교 44k(base) + 52k(RS) + 22k(online)입니다 | §4.5 "one trained with our base dataset (about 44k PM comparisons), and another trained on an even mixture ... (about 15k PM comparisons from each)", "Apart from the data difference, both runs used the same settings", Figure 16, "74%, 70%, and 67%", §2.3 |
| ⑤ 남은 한계 | 원문(§7.1)은 honesty를 겉만 건드렸고, 최악 경우 robustness를 다루지 않았으며, 정렬이 "표면적"일 수 있고, RL 안정성 경험이 부족하다고 적습니다. 데이터 품질 쪽은 주석자를 합의도로 거르지 않았고, Anthropic 연구자와 크라우드워커의 평균 일치율이 약 63%로 Stiennon·Ouyang보다 낮았으며(§2.1), 대화가 정교해질수록 응답 비교가 어려워져 품질 지표가 noisy했다고 적습니다(App. D.3). 원문 구성에서 보이는 한계는 응답이 거의 52B 자체 모델 세 종류에서만 나오고, 데이터가 영어 일반 대화 하나의 이진 선택이라는 점입니다 | §7.1 "we have essentially focused on the average-case behavior", "our techniques only render models aligned 'on the surface'", "We have encountered some stability issues with RL", §2.1 "found poor average agreement (about 63%) between Anthropic researchers and our crowdworkers", App. D.3 "resulting in noisy data quality metrics", §2.3 "we predominantly used 52B language models" |
| 다음 ① | HelpSteer3-Preference는 HH-RLHF·Open Assistant를 1세대로 묶고 "relatively weak models"의 응답과 "limited quality controls"의 크라우드 주석 때문에 품질이 낮고 프롬프트가 단순하며 영어뿐이라고 적어 ⑤를 그대로 받습니다. HelpSteer2는 HH-RLHF가 최신 모델 정렬에 "less relevant"해졌다고 쓰고, 같은 Llama 3 70B에서 HH-RLHF로 학습한 RM이 RewardBench 73.9라고 보고합니다. UltraFeedback은 사람 선호 데이터가 비용 때문에 작거나 특정 과제에 묶였다고 일반론으로 쓰고, Table 1에서 Anthropic Helpful을 세분 라벨 없는 "Ranking" 데이터로 분류합니다 | 2505.11475 §1 "HH-RLHF/Open Assistant suffer from low-quality data", "use model responses from a limited selection of relatively weak models", 2406.08673 §1 "these datasets have become less relevant", Table 3 "Llama 3 70B (w. HH-RLHF)* 73.9", 2310.01377 §1 "existing preference datasets are either small in scale ... or limited on specific tasks", Table 1 |

### UltraFeedback (arXiv 2310.01377v2)

| 박자 | 내용 | 원문 근거 |
|---|---|---|
| ① 문제 | 사람 선호 데이터는 돈·시간·지식에 묶여 규모가 작거나(Wu et al. 2023) 요약·검색 QA 같은 특정 과제에 묶여 있고(Stiennon, Nakano), 공개 커뮤니티 투표 데이터는 거친 선호뿐입니다. 앞선 AI feedback(Constitutional AI, RLAIF)은 특정 도메인이나 형식에 한정돼 다양성이 부족합니다. 그래서 오픈소스 모델은 feedback learning의 혜택을 거의 받지 못했습니다 | Abstract "resulting in small sizes or limited topics of current datasets", §1 "the first and primary issue is data", §2.1 "existing AI feedback approaches ... are limited to specific domains ... or forms ... and hence lack the necessary diversity", §6 "provide only community votes as coarse-grained preferences" |
| ② 핵심 통찰 | 규모와 다양성이 선호 데이터의 효과를 정하므로, 지시 6만여 개와 모델 17개 pool에서 응답 4개를 뽑고 GPT-4가 네 측면(instruction-following, truthfulness, honesty, helpfulness)별 문서화된 1~5점 기준으로 네 응답을 한 번에 근거와 함께 채점하게 하면 사람 대신 대규모 세분 선호 라벨을 만들 수 있습니다 | Abstract "we identify scale and diversity as the key factors", §2.3 "we set up a pool of 17 models", §2.4 "(1) Decomposition ... (2) Standard ... (3) Reference ... (4) Rationale" |
| ④ 근거 | 통제 비교(같은 LLaMA2-13B, 같은 공개 데이터 혼합 SHP·Summarization·Anthropic Helpful, 같은 학습 설정, UltraFeedback 라벨 형식만 교체): 세분 점수 평균으로 학습한 UltraRM은 4개 사람 선호 test 평균 71.0, 전체 점수로 바꾸면 69.9이고, 학습 분할이 없는 WebGPT에서 65.2 대 62.0입니다. UltraFeedback만으로 학습해도 평균 66.8로 다른 공개 RM(최고 60.1, backbone 다름)보다 높습니다. 사람 대 AI 라벨을 같은 backbone에서 비교한 실험은 없습니다. 사람 일치도는 400쌍에서 GPT-4와 학생 주석자의 평균 59.7%로 주석자끼리(56.4~58.1%)와 비슷합니다 | §2.6 "we replace the fine-grained scores in UltraRM with the assessment ratings in critique generation, while remaining the open-source datasets", Table 2, §4.1 Table 4 "GPT-4 judge exhibits 59.7% agreement rate with human labelers" |
| ⑤ 남은 한계 | 원문(Impact Statement)은 LLM judge가 답 위치·응답 길이·특정 문체에 치우칠 수 있고, 안전 대화를 의도적으로 넣지 않았다고 적습니다. 수학·코드에서는 gpt-3.5-turbo에 뒤지며 원인으로 UltraFeedback에 관련 데이터가 부족함을 듭니다. 추론 과제에서는 GPT-4 판정이 사람과 갈립니다. 향후 과제로 다중 턴, 복잡한 추론, 코딩, 안전을 적습니다. 원문 구성에서 보이는 한계는 라벨이 GPT-4 출력이라 상업 이용 약관에 묶이고, 응답 pool이 2023년 13B~70B급 모델 위주라는 점입니다 | Impact Statement "LLMs could be biased towards certain features, such as answer positions ..., response lengths, and certain styles", "We did not add safety-oriented conversations intentionally", §5.1 "the lack of relevant data in UltraFeedback", §4.2 "On reasoning tasks ... human and GPT-4 judgments diverge", §7 "expanding AI feedback in multi-turn dialogues, complex reasoning, coding, and safety scenarios" |
| 다음 ① | HelpSteer2는 UltraFeedback 같은 GPT-4 증류 선호 데이터가 상업 이용 약관에 묶인다고 ①로 씁니다. HelpSteer3-Preference는 UltraFeedback 품질이 GPT-4 판정 정확도(RewardBench 86.0%)에 묶이고 GPT-4가 자기 응답을 선호하는 self-enhancement bias가 있다고 적습니다. Tulu 3는 UltraFeedback 파이프라인을 확장하면서 그 응답이 학습할 70B보다 약한 모델에서 나왔다고 보고, 70B에서 UltraFeedback 대비 개선이 +3.3으로 8B(+1.8)보다 크다고 씁니다. Skywork-Reward-V2는 공개 선호 데이터가 "synthetically labeled"라는 점을 ①로 들며 UltraFeedback을 예로 인용하고, LLM만으로 정제하면 RM 점수가 0.1만 오른다고 보고합니다 | 2406.08673 §1 "their use is often restricted to academic or non-commercial settings", 2505.11475 §1 "bottle-necked by GPT-4's accuracy as an LLM-annotator, which is only 86.0% on RewardBench", "self-enhancement bias", 2411.15124 §5.3 "UltraFeedback's completions are mainly sourced from models that are less capable than the 70B model", 2507.01352 Abstract "synthetically labeled", §4.4.1 "simple LLM curation increases the final RM score by only 0.1" |

### HelpSteer2 (arXiv 2406.08673v1)

| 박자 | 내용 | 원문 근거 |
|---|---|---|
| ① 문제 | 상업 이용이 가능한 공개 선호 데이터(HH-RLHF, Open Assistant, HelpSteer)는 모델이 강해지면서 최신 모델 정렬에 쓸모가 줄었고, 효과가 좋은 GPT-4 증류 데이터(UltraFeedback, Nectar)는 약관 때문에 상업 이용이 막힙니다. 같은 Llama 3 70B에 학습하면 RewardBench가 HH-RLHF 73.9, Open Assistant 79.1, HelpSteer 66.1입니다. 앞 세대 HelpSteer는 Nemotron-2 43B 한 모델의 응답에 응답당 주석자 1명이었습니다 | Abstract "need to be updated to remain effective for reward modeling", "have restrictions on commercial usage", §1 "these datasets have become less relevant", Table 3, §2.1 "relied on a single Nemotron-2 43B model", "compared to only one annotator in HelpSteer" |
| ② 핵심 통찰 | 여러 세대·크기의 상업 허용 모델이 쓴 응답 두 개에 주석자 3~5명이 다섯 속성(helpfulness, correctness, coherence, complexity, verbosity)을 Likert-5로 매기고 가장 일치하는 3개만 남기면, 1만 쌍만으로도 상업 이용이 가능한 최고 수준 RM을 학습할 수 있습니다 | Abstract "consists of only ten thousand response pairs", §2.1 "we required at least three annotators", "only retained annotations from the three most in agreement", §3 "converts the final layer representation ... into five scalar values" |
| ④ 근거 | 통제 비교(같은 Llama 3 70B base, 같은 하이퍼파라미터, 데이터만 교체, 크기 차이는 epoch로 대략 맞춤): RewardBench 종합 HelpSteer2 88.8, Open Assistant 79.1, HH-RLHF 73.9, HelpSteer 66.1이고 Chat-Hard는 80.3 대 HH-RLHF 54.6입니다. 같은 데이터로 사내 Nemotron-4 340B base를 쓰면 92.0으로 당시 1위입니다. 주석 개선으로 helpfulness의 Cohen's κ가 0.465에서 0.791로 올랐고, 전체 주석의 약 50%를 버렸습니다. GPT-4 생성 데이터로 학습한 RM과 같은 base에서 비교한 실험은 없습니다 | §3 "we also trained a Llama 3 70B base model separately using 1 epoch of HH-RLHF; 1 epoch of Open Assistant or 2 epochs of HelpSteer", Table 3, "outperforms all other models trained with data allowing permissive use by >9.7%", Table 1, §2.1 "approximately 50% of all annotations ultimately excluded" |
| ⑤ 남은 한계 | 원문(App. A)은 영어만 있고, 주석자가 모두 미국 거주자이며, 속성 조합이 고르게 들어 있지 않고, 결론이 큰 모델에서만 확인됐다고 적습니다. 주석자가 코드 전문성이 없어 코드 프롬프트를 걸렀고 비영어 프롬프트도 지웠습니다(§2.1). PPO에서는 TruthfulQA가 크게 떨어지고, 원인으로 MCQ 프롬프트 부족을 추정합니다. 원문 구성에서 보이는 한계는 같은 공개 base(Llama 3 70B)의 HelpSteer2 RM 88.8이 GPT-4 데이터로 학습한 ArmoRM-Llama 3 8B 90.8보다 낮고, 92.0은 비공개 340B base에서만 나온다는 점입니다 | App. A "Our dataset contains annotations for prompts and responses in English only", "exclusively US-based", "potential imbalance in the dataset", §2.1 "since our annotators lacked expertise in the coding domain, we employed simple heuristics to filter out prompts", §4.6 "we observe a severe degradation in TruthfulQA with PPO", Table 3 |
| 다음 ① | HelpSteer3-Preference는 HelpSteer2-Preference가 코드·다국어 프롬프트를 빼고 영어만 담았다는 점과 데이터 다양성 개선이 제한적이었다는 점을 ①로 세우고, 같은 Llama-3.3-70B-Instruct에서 HelpSteer2-Preference RM이 RM-Bench 77.3, JudgeBench 68.6이라고 보고합니다. Tulu 3는 HelpSteer2로 DPO하면 8B에서 자기 최고 혼합보다 낮다고 적습니다. Skywork-Reward-V2의 같은 방식 비교(H.1)에서 HelpSteer2 단독은 평균 63.6으로 UltraFeedback 68.8보다 낮습니다. RLBFF는 주석자 합의 필터를 "Inspired by HelpSteer2"로 가져옵니다 | 2505.11475 §2.1 "as inspired by HelpSteer2-Preference, which previously excluded code and multilingual prompts", §1 "improvements in data diversity have been more limited", Table 4, 2411.15124 §5.3 "Helpsteer2 ... also performs lower than our best mix on the 8B model", 2507.01352 Table 15, 2509.21319 §3 "Inspired by HelpSteer2" |

### Tulu 3 (arXiv 2411.15124v5): ①⑤만, 논문 장은 17-mixture deck

| 박자 | 내용 | 원문 근거 |
|---|---|---|
| ① 문제 | 공개 선호 데이터 중 UltraFeedback이 대체로 가장 낫지만(Ivison et al. 2023), 그 응답은 학습을 시작할 70B보다 약한 모델들에서 나와 70B에서 이득이 줄어든다고 봅니다(Figure 12, 70B +3.3 대 8B +1.8). UltraFeedback의 응답 4개로 쌍을 늘려 같은 프롬프트를 반복해도 64k와 383k의 평균 성능이 비슷해 규모가 성능으로 이어지지 않습니다(Figure 9). 원래 pool의 WizardLM 같은 모델은 더 쓸 수 없습니다 | §5.3 "the UltraFeedback preference dataset generally outperforms other preference datasets", "we hypothesize that this is because UltraFeedback's completions are mainly sourced from models that are less capable than the 70B model", "the 383k-size preference dataset performs similarly to the 64k preference dataset", §5.2.1 "replacing currently inaccessible models such as WizardLM" |
| ⑤ 남은 한계 | 원문(§8.2, §8.3)은 online DPO가 GSM8K에서 개선이 거의 없고 MATH를 떨어뜨렸으며, rejection sampling은 계산량 대비 이득이 작았고, 강한 judge가 필수이며 공개 모델은 최선 응답 고르기에 약하다고 적습니다. 데이터는 평균 2.4턴이고 대부분 2,048 tokens 미만이라 장문맥·다중 턴을 덮지 않습니다. Persona Math·Code 선호 데이터는 해당 평가를 올리지 못했습니다. 원문 구성에서 보이는 한계는 chosen 응답 생성(70B급 모델 pool)과 판정(GPT-4o) 모두 학습 모델보다 강한 감독을 전제한다는 점입니다 | §8.2 "resulted in no or little improvement on GSM8K and degradation on MATH", "the performance gains were minimal for the amount of compute required", "we found that strong judges are vital", §8.3 "the average number of turns in our mixture is 2.4 turns and majority of samples are under 2,048 tokens", §5.3 "Neither Tülu 3 Persona Math nor Tülu 3 Persona Code improve their respective targeted evaluations", Table 38 |
| 다음 ① | Delta Learning은 Tulu 3 recipe가 GPT-4o 판정(약 1만 달러)과 70B급 생성기라는 "학습 모델보다 강한 감독"을 전제한다는 점을 ①로 세우고, 같은 Tulu-3-8B-SFT와 같은 271k 프롬프트에서 이 전제를 없앱니다. Olmo 3는 Tulu 3·OLMo 2의 UltraFeedback식 파이프라인을 judge(GPT-4o → GPT-4.1)와 생성기만 최신으로 바꾸자 성능이 오히려 떨어졌고, 원인을 chosen과 rejected 사이 대비 부족으로 추정합니다. Skywork-Reward-V2는 Tulu 3를 합성 라벨 데이터의 예로 인용합니다 | 2507.06187 §4.1 "Besides the substantial cost of GPT-4o annotation (∼$10,000 USD), the Tülu 3 preference tuning recipe fundamentally assumes access to supervision sources stronger than the model being trained", 2512.13961 §5.3.1 "do not yield gains and even hurt model performance", "minimal meaningful contrast between the resulting chosen and rejected pairs", 2507.01352 §4.4.1 |

### HelpSteer3-Preference (arXiv 2505.11475v2)

| 박자 | 내용 | 원문 근거 |
|---|---|---|
| ① 문제 | 일반 도메인 선호 데이터는 품질은 세대마다 올랐지만 다양성 개선은 제한적이었습니다. 1세대(HH-RLHF, Open Assistant)는 약한 모델 응답과 품질 관리가 약한 크라우드 주석이고, 2세대(UltraFeedback, Nectar)는 GPT-4 판정 정확도(RewardBench 86.0%)와 self-enhancement bias에 묶이며, 3세대(Skywork-Preference, HelpSteer2-Preference, INF-ORM)는 모두 영어 프롬프트뿐입니다. HelpSteer2-Preference는 코드·다국어 프롬프트를 뺐습니다. 일반 도메인 선호 데이터 중 다국어는 Open Assistant 하나입니다 | §1 "suffer from low-quality data", "bottle-necked by GPT-4's accuracy as an LLM-annotator, which is only 86.0% on RewardBench", "All three datasets also contain English prompts only", "While there has been substantial progress made in terms of data quality, improvements in data diversity have been more limited", Table 1, §2.1 "which previously excluded code and multilingual prompts" |
| ② 핵심 통찰 | HelpSteer2-Preference의 다수 주석·합의 필터·-3~3 선호 강도는 그대로 두고, 학위(STEM)·개발 경력(Code)·언어 능력(Multilingual)을 요구하는 전문 주석자 pool로 WildChat·ShareGPT의 어려운 실제 과제까지 넓히면, 어려운 과제를 가르는 RM을 학습할 수 있습니다 | §1 "we need specialist annotators that have deep expertise in various topics and languages", §2.1 "Following HelpSteer2-Preference, we required 3-5 independent annotators per sample", "Subsets other than General have higher bars for annotator inclusion" |
| ④ 근거 | 통제 비교(같은 Llama-3.3-70B-Instruct, 같은 Scaled Bradley-Terry 손실, 데이터만 교체): English RM(General + STEM + Code)이 RM-Bench 79.9, JudgeBench 73.7이고 HelpSteer2-Preference 77.3/68.6, INF-ORM-Preference 76.3/66.9, Skywork-Preference 73.6/64.9입니다. 데이터 크기는 맞추지 않았습니다(HelpSteer3 40,476 대 HelpSteer2-Preference 9,125). 같은 조건의 General 단독은 77.1/69.7로 HelpSteer2-Preference와 비슷해, 이득은 STEM·Code 하위 집합에서 옵니다. 초록의 82.4%(RM-Bench)와 73.7%(JudgeBench)는 서로 다른 모델(Multilingual RM, English RM)의 값입니다. RLOO 정렬에서는 English RM으로 Llama-3.3-70B-Instruct의 Arena Hard가 62.4에서 87.0으로 오릅니다 | §3.2 "We also train reward models with strong baseline datasets", Table 2, Table 4 "General only 71.9 ... 77.1 ... 69.7", §3.3 "The first model is trained on the multilingual subset only", "The second model is an English Reward Model", §4.3 "Arena Hard (62.4 to 87.0)" |
| ⑤ 남은 한계 | 원문(App. A)은 영역의 교차(예: 영어 외 언어로 쓴 코드 프롬프트)가 없고, 프로그래밍 14개·자연어 13개 언어만 덮으며, 이미지 같은 다른 modality가 없고, 다중 턴 문맥을 모델로 채워 대화가 가끔 부자연스럽다고 적습니다. 본문은 GenRM이 단일 추론에 100배 넘는 계산을 써 RLHF에 비실용적이라고 적습니다. 원문 구성에서 보이는 한계는 English RM이 응답 길이에 크게 흔들리고(간결한 chosen 대 장황한 rejected에서 승률 84.6% → 59.8%), 모든 하위 집합을 합치면 오히려 78.5/68.9로 떨어지며, Code 단독 RM이 코드 benchmark에서 약하다는 점입니다 | App. A "it does not contain samples at the intersection of these areas", "only contains 14 programming languages and 13 natural languages", "can occasionally lead to unnatural conversations", §3.3 "(e.g. >100x as much compute for a single inference ...)", "drops drastically by 24.8% to 59.8%", Table 4 "All HelpSteer3-Preference subsets ... 78.5 ... 68.9", "Training only on the Code subset leads to poor performance" |
| 다음 ① | RLBFF는 사람 선호가 "A가 B보다 낫다" 형식이라 Bradley-Terry 점수가 프롬프트 사이에 보정되지 않고 이유를 말하지 않으며 길이 같은 특징에 reward hacking된다는 점을 ①로 들고, HelpSteer3-Feedback의 자연어 feedback을 재료로, 같은 프롬프트·응답의 HelpSteer3 Bradley-Terry RM(RM-Bench 78.5, JudgeBench 68.9)을 기준선으로 씁니다. 길이 hacking의 근거는 HelpSteer3의 길이 분석이 아니라 Dubois et al.을 인용합니다 | 2509.21319 §1 "a trained Bradley-Terry model produces scores that are not globally calibrated across prompts", "it provides no explanation as to why a response received a given score", "higher response length (Dubois et al., 2025)", §3 "Downloading HelpSteer3-Feedback", §4.2 "We use a Bradley-Terry Reward Model trained with similar preference data", Table 2 |

### Skywork-Reward-V2 / SynPref-40M (arXiv 2507.01352v3)

| 박자 | 내용 | 원문 근거 |
|---|---|---|
| ① 문제 | 최고 공개 RM들이 RewardBench 밖의 benchmark에서 약하고, 손실 함수나 구조를 바꿔도 개선이 없습니다. RewardBench 상위 20개 중 16개가 같은 base나 매우 비슷한 학습 데이터를 써 2024년 9월 이후 공개 선호 데이터와 RM의 진전이 멈췄다고 봅니다. 원인을 선호 데이터가 좁거나, 합성 라벨이거나(UltraFeedback, Tulu 3 등 인용), 품질 관리가 약하다는 데서 찾습니다. 같은 방식으로 학습하면 공개 선호 데이터 30여 개를 모두 합친 혼합(평균 68.9)이 단일 최고(olmo-2-0425-1b-preference-mix 69.4)보다 낮습니다 | Abstract "We hypothesize that this brittleness stems primarily from limitations in preference datasets, which are often narrowly scoped, synthetically labeled, or lack rigorous quality control", §2 "16 directly or indirectly use the same base model", "stagnant progress in both open preference datasets and reward models since September 2024", App. H.1 "combining all datasets yields only 68.9, a decrease of 0.5 points" |
| ② 핵심 통찰 | 공개 선호 쌍의 병목은 양이 아니라 잘못 붙은 라벨이므로, 엄격한 사람 검증으로 만든 소량의 gold를 기준으로 LLM 판정(비슷한 gold 예시를 few-shot으로 넣음)과 RM 일관성 검사를 이끌면 수천만 쌍을 사람 손 없이 정제할 수 있습니다 | Abstract "humans provide verified annotations, while Large Language Models (LLMs) perform automatic curation based on human guidance", §3.1 "Stage 2 ... jointly guide consistency-based data selection at scale, requiring no further human supervision" |
| ④ 근거 | 통제 비교(초기 16M 혼합, 같은 학습 설정): 정제 없이 1,200만 쌍을 더하면 시드 RM도 넘지 못하고, 정제한 데이터는 더할수록 꾸준히 오릅니다(Figure 5, 수치는 그림에만 있음). 정제 혼합의 1.8%(약 29만 쌍)만으로 8B RM이 이전 공개 최고(70B)를 넘습니다. 1단계 1회차 ablation에서 LLM만으로 정제하면 +0.1, 사람 정제는 시드 대비 +2.3, gold 예시 검색을 넣은 LLM 정제는 +0.9입니다(Figure 6). 같은 주석자·비슷한 분포의 세 부분집합으로 통제한 사람 주석 ablation은 시드 71.0에서 원시 판정 71.4, 속성 제공 72.1, 전체 검증 절차 74.2입니다(Table 6). headline은 Llama-3.1-8B 기반 RM의 7개 benchmark 평균 85.8로, 이전 최고 공개 RM INF-ORM-Llama3.1-70B 73.8보다 높습니다 | §4.3 "training on an additional 12 million preference pairs fails to surpass the performance of the initial seed model", "Using only 1.8% (roughly 290K samples) of the full training set surpasses the previous SOTA", §4.4.1 "simple LLM curation increases the final RM score by only 0.1", "a relative gain of 2.3 points", "a 0.9-point gain", Table 6, Table 1 |
| ⑤ 남은 한계 | 원문(App. B)은 사람 선호가 다양하고 충돌해 RM 하나로 다 담지 못하고, 버린 쌍을 뒤집어 쓴 효과는 검증하지 않은 경험적 관찰이며, 주석자가 미리 정한 속성과 지침을 따르게 해 소수 선호를 놓칠 수 있고, 사람 주석 없이 완전 자동 정제로는 만족스러운 결과를 얻지 못했으며, 최신 추론 모델로 자동 정제를 키우지 못했다고 적습니다. 원문 구성에서 보이는 한계는 데이터 ablation이 최종 40M이 아니라 초기 16M 혼합 기준이고, H.1의 비교 RM backbone이 명시되지 않았으며, SynPref-40M 데이터 공개 여부가 본문에 없다는 점입니다 | App. B "A single reward model may not fully capture this complexity", "Our observation regarding performance improvements from re-annotated discarded data is purely empirical", "may not fully capture minority preferences", "we did not observe satisfactory results from fully automatic curation alone", §4.3 "based on an early version of SynPref-40M with only 16 million preference pairs" |
| 다음 ① | 2026 후보 ReVeR는 전체 점수 하나를 주는 기존 RM이 정답 없는 과제에서 믿기 어렵다고 쓰며 Skywork-Reward-V2를 그 예로 인용하고, ReVeR-Traces를 만들 때 Skywork-Reward(v1) 선호 데이터를 재료로 씁니다. V2의 ⑤(소수 선호, 완전 자동 정제의 실패)를 직접 문제로 삼은 뒤 논문은 찾지 못했습니다 | 2610.18766 §1 "traditional RMs that assign holistic scalar scores (... Liu et al., 2026c) can be unreliable", §3.5 "Skywork-Reward (Liu et al., 2024a)" |

### Delta Learning, The Delta Learning Hypothesis (arXiv 2507.06187v1)

| 박자 | 내용 | 원문 근거 |
|---|---|---|
| ① 문제 | "강한 데이터가 강한 모델을 만든다"는 통념대로라면 모델 능력은 쓸 수 있는 감독의 강도에 묶입니다. 실제로 공개 recipe(Tulu 3)는 GPT-4o 판정(약 1만 달러)과 70B급 생성기 같은 학습 모델보다 강한 감독을 전제합니다. 약한 응답에 SFT하면 성능이 떨어집니다. UltraFeedback에서 Llama 3보다 약한 모델 응답만 남긴 UltraFeedback-Weak로 Llama-3.1-8B-Instruct를 SFT하면 평균이 63.9에서 56.1로 내려갑니다 | §1 "Common wisdom in machine learning holds that strong data builds strong models", "model capability may be upper-bounded by the strength of supervision available", §4.1 "fundamentally assumes access to supervision sources stronger than the model being trained", §2 Table 1 |
| ② 핵심 통찰 | chosen과 rejected가 모두 학습 모델보다 약해도 둘 사이의 품질 차(delta)가 개선 방향을 알려 주므로, 큰 모델과 같은 계열의 더 작은 모델 응답을 짝지은 쌍만으로 judge 없이 선호 학습이 됩니다 | Abstract "the relative quality delta between points suffices to drive learning via preference tuning", §4.2 "we simply use model size as a proxy for quality" |
| ④ 근거 | 통제 비교(같은 Tulu-3-8B-SFT 시작점, 같은 Tulu 3 프롬프트 271k, DPO 하이퍼파라미터는 Tulu 3를 따름, 응답 쌍만 교체): Qwen 2.5 3B 대 1.5B 쌍이 11개 benchmark 평균 63.4로 Tulu 3 선호 데이터 63.0과 같은 수준이고 SFT 시작점은 57.2입니다. 시작점보다 평균 11.4점 낮은 Qwen 1.5B를 chosen으로 써도 +2.1입니다(Table 4). 자기 응답 대 3B 응답 통제 실험(Llama-3.1-8B-Instruct)에서 자기 응답 SFT는 63.9 → 62.7, 자기 응답을 선호하는 DPO는 64.3, 순서를 뒤집으면 63.2입니다(Table 3). 크기 heuristic 라벨은 GPT-4o 판정과 80.5% 일치하고, GPT-4o로 다시 라벨해도 62.9로 비슷합니다(Table 5) | §4.2 "keeping the starting model checkpoint (Tülu-3-8B-SFT) and initial prompts fixed to isolate our changes", Table 4, §4.3 "still yields a +2.1 point gain", Table 3, §5.3 "with an 80.5% agreement rate", Table 5 |
| ⑤ 남은 한계 | 원문(App. A)은 주로 DPO 하나와 몇 개 base(Llama 3, Tulu 3, OLMo 2)에서만 분석했고, 다국어나 과학 글쓰기 같은 영역을 평가하지 않았다고 적습니다. 분석에서 delta는 약 0.55에서 포화하고, 72B 대 32B·14B처럼 둘 다 학습 모델보다 훨씬 강한 쌍은 성능을 떨어뜨리며, delta의 크기 외에 어떤 성질이 필요한지는 열린 문제로 남깁니다. 안전 평가에서는 Qwen 3B 대 1.5B 쌍이 jailbreak에 더 약해집니다. 원문 구성에서 보이는 한계는 큰 모델일수록 응답이 길어 크기 heuristic 쌍에 길이 차이가 섞인다는 점이고, 원문은 GPT-4o 라벨 쪽의 길이 편향만 다룹니다(App. D.3) | App. A "our results are largely based on in-depth analysis over a single preference tuning algorithm (DPO) and a few base models", §5.1 "up until approximately Δ≈0.55, after which performance peaks and plateaus", "Tuning on preference datasets generated by pairing the 72B Qwen model with 32B or 14B-sized models hurts performance", "It remains an open question", App. C "it is easier to jailbreak" |
| 다음 ① | Olmo 3는 Delta Learning을 주 DPO 파이프라인으로 채택하면서, 크기 heuristic 쌍도 큰 모델이 더 길게 답해 길이 편향을 갖는다는 점을 관찰하고 chat·다중 턴 부분집합의 chosen·rejected 길이 차를 100 tokens 이내로 제한합니다. 또 Tulu 3식 GPT 판정 쌍에도 약한 모델 응답을 반드시 넣고 최악 응답을 rejected로 고르는 "delta-aware" 개입을 더합니다 | 2512.13961 §5.3.1 "we empirically observe that preference pairs made with the delta-learning heuristic also exhibit length bias; larger models generate longer responses", "limit the length difference between the chosen and rejected responses to 100 tokens", "we explicitly introduce delta-aware interventions designed to lower the quality of the rejected response" |

### RaR, Rubrics as Rewards (arXiv 2507.17746v2)

| 박자 | 내용 | 원문 근거 |
|---|---|---|
| ① 문제 | RLVR은 정답 검증이 되는 수학·코드에서만 통하고, 실세계 과제는 여러 기준을 함께 판단해야 합니다. 그 대안인 선호 기반 RM은 길이·형식·주석자 편향 같은 겉 특징에 과적합하고 대량의 쌍 비교를 요구합니다. rubric은 HealthBench처럼 평가에만 쓰였고 on-policy 학습 보상으로는 거의 쓰이지 않았습니다. 원문은 앞 데이터보다 앞 방법(선호 RM, Likert judge)의 한계를 세웁니다. 같은 조건의 Direct-Likert(1~10점 judge) 보상은 HealthBench-1k에서 23.9입니다 | §1 "they tend to overfit superficial artifacts (e.g. response length, formatting quirks, annotator biases) ... and require large volumes of pairwise comparisons", "their application in on-policy training for expert-level reasoning is largely unexplored", Table 1 "Simple-Likert 23.9%" |
| ② 핵심 통찰 | 프롬프트마다 참조 답안을 근거로 강한 LLM이 7~20개의 자족적 기준(Essential, Important, Optional, Pitfall)을 만들어 두면, 정답 검증이 안 되는 과제에도 LLM judge가 그 체크리스트로 매긴 점수를 RLVR처럼 on-policy 보상으로 쓸 수 있습니다 | §3.2 "For each prompt, an LLM generates a rubric of 7–20 self-contained items", "conditioning generation on reference answers from the underlying datasets to approximate expert grounding", §2.3 "Rubrics as Rewards subsumes RLVR" |
| ④ 근거 | 통제 비교(같은 Qwen2.5-7B, GRPO, judge gpt-4o-mini, HealthBench 3.5k 프롬프트로 학습하고 HealthBench-1k로 평가, 보상만 교체): Simple-Likert 23.9%, Reference-Likert 31.7%, 참조 답 없는 합성 rubric 32.0%, 참조 답을 쓴 합성 rubric 35.9%, 의사가 쓴 rubric 34.8%, 전문가 답 SFT 20.4%입니다(Table 1). 주 실험(RaR-Medicine 20,166, RaR-Science 20,625 프롬프트)에서는 RaR-Implicit이 Direct-Likert 대비 HealthBench 상대 최대 31%, GPQA-Diamond 7% 높습니다(Figure 2, 수치는 그림에만 있음). 모든 프롬프트에 같은 일반 rubric을 쓰는 RaR-Predefined는 더 낮습니다 | §6 Table 1, "synthetic rubrics generated with reference-answer guidance consistently outperform those generated without it", Abstract "relative improvements of up to 31% on HealthBench and 7% on GPQA-Diamond", §5 "The RaR-Predefined variant ... underperforms", App. A.1 Table 4, A.2 Table 7 |
| ⑤ 남은 한계 | 원문(§9)은 의학과 과학만 다뤘고(대화, 도구 사용, agent 과제는 미검증), 집계 방식은 implicit와 explicit 두 가지만 비교했으며, judge는 기성 LLM이라고 적습니다. §5는 explicit 가중합이 깨지기 쉽고 rubric 품질이 참조 답 품질에 묶인다고 적고, §6은 합성 Pitfall 기준이 효과가 없었다고 적습니다(포함 37.2% 대 제외 37.2%). 원문 구성에서 보이는 한계는 학습 프롬프트가 기존 추론 데이터(medical-o1, natural_reasoning, SCP-116K 등)에서 골라 온 큐레이션 집합이라 규모를 넓히기 어렵다는 점입니다 | §9 "Our work focuses on medicine and science", "We evaluate only two reward aggregation strategies", "we use off-the-shelf LLMs as judges", §5 "can be brittle", "rubric quality is impacted by reference quality", §6 Table 2, "synthetically generating effective pitfall criteria is inherently difficult", §4.1 |
| 다음 ① | RubricHub는 기존 rubric 데이터(RaR)가 전문 도메인에 갇혀 있다는 점을 ①로 세우고, RaR 질문에 자기 파이프라인 rubric을 다시 붙이면 HealthBench가 47.7에서 62.1로 오른다고 보고합니다. 2026 후보 ARES는 RaR이 과학·의학 큐레이션 질문 집합에 기대 규모와 범위가 제한된다는 점을 ①로 들고 사전학습 문서에서 질문·rubric을 함께 합성합니다. 12 Writing deck 서사 표에서 확인한 2026 후보 Rubric Curriculum RL(creative writing에서 RaR 보상 hacking)과 RISE-RL(criterion 점수를 scalar 하나로 합쳐 진단 정보 손실)도 RaR ⑤를 받습니다 | 2601.08430 §1 "(ii) Narrow Domain Breadth: Current datasets (Gunjal et al., 2025) are confined to specialized domains", §4.2 "(47.7 to 62.1)", 2605.23454 §3.3 "RaR ... relies on curated question sets from science and medicine domains, limiting both scale and coverage", [12-writing 서사 표](../12-writing/narrative.md) RaR 다음 ① |

### RLBFF, Binary Flexible Feedback (arXiv 2509.21319v3)

| 박자 | 내용 | 원문 근거 |
|---|---|---|
| ① 문제 | RLHF의 사람 판단은 명시적 기준이 없어 해석이 어렵고 reward hacking에 약하며, RLVR은 정답 검증기에 묶여 범위가 좁습니다. 사람 선호가 "A가 B보다 낫다" 쌍이라 Bradley-Terry 점수는 프롬프트 사이에 보정되지 않고 왜 그 점수인지 말하지 않으며, 길이나 사용자 믿음 맞추기 같은 특징에 높은 보상을 줍니다. Likert 점수는 사람마다 보정이 어렵습니다. 원칙별 이진 판정 형식의 공개 데이터를 찾았지만 없었습니다 | Abstract "RLHF struggles with interpretability and reward hacking because it relies on human judgments that usually lack explicit criteria, whereas RLVR is limited in scope", §1 "not globally calibrated across prompts", "it provides no explanation as to why a response received a given score", "matching user's beliefs ... or higher response length", "we attempt to find such data without success" |
| ② 핵심 통찰 | 사람이 쓴 자연어 feedback에서 "원칙: 예/아니오"(예: accuracy of information: yes)를 근거 구간과 함께 뽑아, 응답 하나와 원칙 하나의 함의 판정으로 RM을 학습하면 사람 선호의 넓은 범위와 검증기의 명확함을 함께 얻고, 추론 때 사용자가 원칙을 바꿔 넣을 수 있습니다 | Abstract "RLBFF extracts principles that can be answered in a binary fashion ... from natural language feedback", "ground Reward Model training as an entailment task", "users can specify principles of interest at inference time" |
| ④ 근거 | 통제 비교(같은 Llama-3.3-70B-Instruct, 같은 HelpSteer3 프롬프트·응답, 라벨 형식만 교체): Flexible Principles ScalarRM이 RM-Bench 83.6, JudgeBench 76.3이고 같은 데이터의 Bradley-Terry RM은 78.5, 68.9입니다. 길이·형식이 rejected 쪽에 유리한 RM-Bench Hard에서 80.5 대 64.2입니다. 원칙을 helpfulness 하나로 고정해 학습하면 79.9, 71.4입니다(Table 4). Qwen3-32B GRPO 정렬에서 RLBFF GenRM 보상은 Arena Hard v2 55.6, 같은 base에 BT RM 보상은 47.5(시작점 44.0)입니다(Table 5) | §4.2 "We use a Bradley-Terry Reward Model trained with similar preference data (i.e. same prompts and responses)", Table 2, Table 4 "Fixed Principle Train Time", §6 "we use Bradley-Terry RM from Tab. 2 as a baseline RM for training the same policy model", Table 5 |
| ⑤ 남은 한계 | 원문에 한계 절은 없습니다. 원문 구성에서 보이는 한계는 데이터 원천이 HelpSteer3-Feedback 하나이고, 합의 필터가 원칙 120만 개 중 약 10만 개(고유 의미 약 3.3만)만 남기는 high-precision·low-recall 설계라 feedback당 원칙이 평균 1.27개라는 점입니다. 원칙 추출은 DeepSeek V3-0324가 하고, 사람 검증은 3명이 126건을 본 규모(다수결 일치 88.9%, Fleiss' κ 0.447)입니다. GenRM은 PrincipleBench에서 모든 ScalarRM보다 낮아(83.8) 정답성 밖의 원칙에 약하고, 추론이 ScalarRM보다 100배 넘게 느립니다 | §3 "we only retained around 100 thousand principles (across 3 annotators, or 33k principles with 'unique' meanings) out of an initial 1.2 million", "retaining only 1.27 principles per feedback on average", "We use DeepSeek V3-0324", "Each annotator independently annotated 126 random samples", "0.447 Fleiss' κ", §4.4 "The highest performing GenRM, Flexible Principles GenRM at 83.8, underperforms every ScalarRM" |
| 다음 ① | 근거 없음(한계를 문제로 삼은 뒤 논문 없음). 채택 쪽으로는 조사 파일이 Nemotron 3 Super가 RLHF GenRM을 RLBFF 방식의 principle-following GenRM으로 학습했다고 적지만, 이번에 보고서 PDF를 열지 않아 원문 확인은 하지 못했습니다. RubricHub, ReVeR, ARES는 RLBFF를 인용하지 않습니다 | 조사 파일 98, 101, 135줄, 2601.08430·2610.18766·2605.23454 본문·참고문헌 검색 |

### RubricHub (arXiv 2601.08430v2)

| 박자 | 내용 | 원문 근거 |
|---|---|---|
| ① 문제 | 기존 rubric에는 세 병목이 있습니다. 고품질 rubric은 비싼 전문가 손을 요구해 규모를 키우기 어렵고, 기존 데이터(RaR)는 전문 도메인에 갇혀 있으며, 기준이 거칠어 그럴듯한 답과 정말 좋은 답을 가르지 못하고 점수가 천장에 붙습니다. RaR 원본 rubric으로 Qwen3-14B-Base를 학습하면 HealthBench 47.7입니다 | §1 "(i) Reliance on Manual Expertise", "(ii) Narrow Domain Breadth: Current datasets (Gunjal et al., 2025) are confined to specialized domains", "(iii) Low Discriminability ... creating ceiling effects in supervision signals", Figure 5 |
| ② 핵심 통찰 | rubric을 참조 응답과 메타 원칙에 묶어 만들고(관련성), 여러 frontier 모델의 후보를 합쳐 한 모델의 편향을 지우고(포괄성), 최상위 응답 둘을 분석해 "excellent와 exceptional을 가르는" 기준을 더하면(난이도 진화), 강한 모델에도 점수 천장이 없는 학습 신호가 남습니다 | §3.1 "response-grounded and principle-guided", "To ensure comprehensiveness and objectivity, it is critical to aggregate heterogeneous viewpoints", "extracting discriminative nuances beyond the scope of R_base that elevate a response from excellent to exceptional" |
| ④ 근거 | 통제 비교(같은 Qwen3-14B-Base, 같은 RaR 질문, rubric만 교체): HealthBench가 RaR 원본 rubric 47.7에서 RubricHub 파이프라인 rubric 62.1로, ResearchQA가 76.7에서 82.5로 오릅니다(Figure 5). 단계별 ablation(Qwen3-14B-Base RuRL, grader gpt-oss-120B)은 HealthBench가 단일 모델 생성 60.9 → 원칙·응답 근거 63.8 → 다중 모델 집계 65.0 → 난이도 진화 66.2, LLMEval-Med가 71.7 → 74.1 → 75.6 → 79.5입니다(Table 3). headline은 RuFT → RuRL을 거친 Qwen3-14B가 HealthBench 69.3으로 GPT-5(67.2)보다 높다는 결과입니다 | §4.2 "We observe a dramatic improvement on HealthBench (47.7 to 62.1) and a steady gain on ResearchQA (76.7 to 82.5)", Table 3, Table 1 |
| ⑤ 남은 한계 | 원문(§7)은 수학·경쟁 코드 같은 순수 검증형 과제와 장기 agent 과제를 다루지 않고, 감점 기준(Pitfall)이 RL에 노이즈를 넣으며(HealthBench 66.2 대 63.2), 작은 grader는 신뢰도 문턱 아래라 비싼 대형 grader에 기대야 하고, RuRL의 계산 비용과 지연이 크다고 적습니다. 원문 구성에서 보이는 한계는 rubric이 참조 응답에서 출발해 그 응답의 모양을 닮을 수 있다는 점과, 사람-LLM 일치도를 940개 기준에서만 쟀다는 점입니다 | §7 "Domain Scope", "Incorporating Pitfalls introduces significant noise that degrades RL performance", "compact models fall below the capability threshold for reliable evaluation", "Efficiency", §4.3 "(66.2 vs. 63.2)", "across 940 criteria", §3.1 "conditioning the generator M on a reference response" |
| 다음 ① | 2026 후보 ReVeR는 기존 rubric 방법이 관측된 응답에서 기준을 뽑아 "response-induced bias"가 생긴다는 점을 ①로 세우고, 관련 연구 표에서 RubricHub를 "rubrics written from a reference response"로 분류합니다. 다만 ①의 대표 예로 든 것은 OpenRubrics 등 chosen·rejected 대조 방식이고 RubricHub는 표에만 나옵니다. 12 Writing deck 서사 표에서 확인한 RISE-RL은 RubricHub를 RL 학습 재료로 씁니다 | 2610.18766 Abstract "existing methods often derive criteria from observed response candidates, introducing response-induced bias", §2 "RubricHub (Li et al., 2026) holds rubrics written from a reference response", [12-writing 서사 표](../12-writing/narrative.md) RubricHub 다음 ① |

## 2. 계보 연결 설계

### 갈래

| 갈래 | 논문(시간순) | 이 갈래가 경쟁한 것 |
|---|---|---|
| 사람 라벨 쌍 | HH-RLHF(2022) → HelpSteer2(2024) → HelpSteer3-Preference(2025) | 사람 라벨을 어떻게 믿을 만하게 만드는가(주석자 수와 합의 필터, 전문 주석자), 응답을 어느 모델에서 받는가, 상업 이용 라이선스 |
| AI 라벨과 정제 | UltraFeedback(2023) → Skywork-Reward-V2(2025) | 사람 대신 누가 라벨을 붙이는가(GPT-4 세분 점수 대 사람 gold가 이끄는 LLM 정제), 규모와 라벨 정확도 |
| on-policy·delta | Tulu 3(2024, 17 deck 노드) → Delta Learning(2025) | chosen·rejected를 어느 모델에서 뽑는가(정책 응답 섞기 대 강·약 모델 쌍), 강한 감독이 필요한가 |
| 속성·원칙·rubric 보상 | HelpSteer2 속성(2024) ⇢ RLBFF(2025-09), RaR(2025-07) → RubricHub(2026-01) | 선호 하나에 무엇을 담는가(속성 점수, 원칙별 이진 판정, 프롬프트별 가중 rubric), 기준을 누가 만들고 얼마나 촘촘한가 |

Tulu 3는 이 deck에서 노드와 요약표 행만 둡니다. UltraFeedback 파이프라인을 확장했으므로 노드는 on-policy·delta 갈래 시작에 두고, UltraFeedback에서 들어오는 갈래 간 화살표를 받습니다. 속성·원칙·rubric 갈래는 두 줄로 그립니다. 사람 feedback 줄(HelpSteer2 속성 ⇢ RLBFF)과 합성 rubric 줄(RaR → RubricHub)은 서로 인용하지 않습니다. RLBFF는 RaR을, RaR과 RubricHub는 RLBFF와 HelpSteer 계열을 인용하지 않습니다(각 HTML 참고문헌 검색). 요청 예시의 "HelpSteer2 속성 → RLBFF → RaR → RubricHub" 중 RLBFF → RaR는 시간이 거꾸로이고(RaR v1 2025-07-23, RLBFF 2025-09-25) 인용도 없어 그리지 않고, 두 줄 사이에 "같은 발상(품질을 기준별 이진 판정으로 쪼갬), 서로 인용 없음"을 적습니다. HelpSteer2 속성 ⇢ RLBFF도 RLBFF가 HelpSteer2의 속성 점수를 이었다고 쓰지 않고 합의 필터만 "Inspired by HelpSteer2"로 가져오므로 점선으로 둡니다.

### 화살표

판정 기준은 뒤 논문의 원문 ①이 앞 논문의 ⑤를 이어받는지입니다. "원문 인용"은 뒤 논문이 앞 논문을 본문에서 인용하는지입니다. 핵심 논문 사이에 연결 5개, 부분 연결 3개, 영감·재료(점선) 2개로 10개를 그립니다.

| # | 화살표 | 판정 | 원문 인용 | 뒤 논문 ①의 실제 출처 | 제안 라벨 |
|---|---|---|---|---|---|
| 1 | HH-RLHF → HelpSteer2 | 연결 | 있음(Abstract, §1, Table 3 기준선) | HelpSteer2 ①이 HH-RLHF를 "need to be updated" 대상으로 지목하고, 같은 Llama 3 70B에서 HH-RLHF RM 73.9를 기준선으로 씁니다. HH ⑤(52B 자체 모델 응답, 합의 필터 없는 라벨)를 강한 다세대 모델 응답과 3~5명 합의 라벨로 바꿉니다. HelpSteer2 원문은 HH의 63% 일치율을 직접 인용하지 않으므로 라벨에는 HelpSteer2가 잰 수치를 씁니다 | "2022년 응답·라벨이 낡음 · 같은 Llama 3 70B에서 RewardBench 73.9" |
| 2 | HelpSteer2 → HelpSteer3-Preference | 연결 | 있음(§1, §2.1, Table 4 기준선) | HelpSteer3 ①이 HelpSteer2-Preference의 영어 한정과 코드·다국어 제외를 받고(HelpSteer2 ⑤ App. A, §2.1), 같은 base에서 HelpSteer2-Preference RM 77.3/68.6을 기준선으로 씁니다. HH-RLHF의 저품질도 1세대 설명으로 함께 받습니다(1번과 같은 출처를 한 번 더 인용) | "영어·일반 채팅만 · 코드·다국어 제외" |
| 3 | HH-RLHF → UltraFeedback | 부분 연결 | 있음(Table 1, §3.1 학습·평가 데이터) | UltraFeedback ①은 사람 선호 데이터 전반이 비용 때문에 작거나 과제가 좁다는 일반론(외부: Wu et al., Stiennon, Nakano)이고, HH-RLHF의 한계를 이름으로 들지 않습니다. Table 1에서 Anthropic Helpful을 세분 라벨 없는 "Ranking"으로 분류한 것이 유일한 직접 대비입니다 | "사람 라벨은 비싸 규모·과제가 좁음(외부 일반론) · 이진 순위뿐" |
| 4 | UltraFeedback → Skywork-Reward-V2 | 부분 연결 | 있음(Abstract의 "synthetically labeled" 근거, §4.4.1, H.1) | V2 ①은 공개 선호 데이터 전체의 좁은 범위·합성 라벨·품질 관리 부족이고 UltraFeedback은 합성 라벨의 예 중 하나입니다. UltraFeedback ⑤(GPT-4 판정의 편향, 사람과 59.7% 일치)를 V2가 "LLM만으로 정제하면 +0.1"로 수치화합니다 | "GPT-4 합성 라벨의 잡음 · LLM만으로 정제하면 +0.1" |
| 5 | UltraFeedback → Tulu 3 | 연결 | 있음(§5.2.1 파이프라인 원형, §5.3 Figure 12) | Tulu 3 ①이 UltraFeedback 응답이 70B보다 약한 모델에서 나왔다는 점(UltraFeedback ⑤의 2023년 모델 pool)과 프롬프트 반복이 이득이 없다는 점을 받고, pool을 최신화하고 정책 응답을 섞습니다. 17 deck 노드이므로 이 deck에서는 화살표와 라벨만 둡니다 | "응답이 학습 모델보다 약함 · 70B에서 UF 대비 +3.3" |
| 6 | Tulu 3 → Delta Learning | 연결 | 있음(§4.1 전체가 Tulu 3 recipe 설명) | Delta Learning ①이 Tulu 3 ⑤(chosen 생성과 판정 모두 학습 모델보다 강한 감독 전제, GPT-4o 판정 비용)를 받아, 같은 SFT 시작점과 프롬프트에서 강한 감독을 모두 뺍니다 | "GPT-4o 판정 약 1만 달러 · 강한 감독 전제" |
| 7 | HelpSteer3-Preference → RLBFF | 부분 연결 | 있음(§3 데이터 원천, §4.2 기준선) | RLBFF ①의 "BT 점수는 이유를 말하지 않고 길이에 hacking됨"은 HelpSteer3 ⑤(English RM 길이 민감, 84.6% → 59.8%)와 방향이 같지만 근거로는 Dubois et al.을 인용합니다. HelpSteer3-Feedback을 재료로, HelpSteer3 BT RM(78.5/68.9)을 기준선으로 씁니다 | "BT 점수는 이유를 말하지 않음 · 같은 데이터 BT RM-Bench 78.5" |
| 8 | RaR → RubricHub | 연결 | 있음(§1, §3.2 RaR-Science 질문 사용, §4.2 Figure 5) | RubricHub ①의 "기존 rubric 데이터는 전문 도메인에 갇힘"이 RaR ⑤(의학·과학만)를 받고, RaR 질문에 rubric만 다시 만들어 HealthBench 47.7 → 62.1로 수치화합니다 | "의학·과학 rubric뿐 · RaR rubric으로 HealthBench 47.7" |
| 9 | HelpSteer2 ⇢ RLBFF | 영감(점선) | 있음(§3 "Inspired by HelpSteer2") | RLBFF는 HelpSteer2에서 주석자 합의 필터 발상만 가져오고, HelpSteer2의 한계를 문제로 삼지 않습니다. 속성 점수에서 원칙 이진 판정으로 가는 연결은 원문 서술이 아니라 분류 판단이므로 화살표 라벨에 쓰지 않습니다 | "주석자 합의 필터를 가져옴" |
| 10 | UltraFeedback ⇢ HelpSteer2 | 갈래 간 연결(점선) | 있음(Abstract, §1) | HelpSteer2 ①의 둘째 축(GPT-4 증류 데이터의 상업 이용 제약)이 UltraFeedback을 이름으로 지목합니다. UltraFeedback ⑤에는 라이선스가 없고 원문 구성의 한계라 점선으로 그립니다 | "GPT-4 출력은 상업 이용 제약" |
| 생략 권장 | RLBFF → RaR | 연결 없음 | 없음(양방향 모두) | RaR이 먼저 나왔고, RaR ①은 RLVR 범위와 선호 RM 과적합(외부)에서 옵니다 | 화살표 없음, 두 줄 사이에 "같은 발상, 서로 인용 없음" |
| 생략 권장 | Skywork-Reward-V2 → Delta Learning | 연결 없음 | 없음 | 두 논문은 1주 간격(2025-07-02, 07-08)이고 서로 인용하지 않습니다 | 화살표 없음 |

화살표가 들어오지 않는 출발 노드에는 ①의 출처 라벨을 붙입니다. HH-RLHF는 "HH 조수를 사람 선호와 RLHF로(외부: Askell 2021 step zero, InstructGPT·LaMDA와 비교)", RaR은 "RLVR은 수학·코드만, 선호 RM은 겉 특징 과적합(외부)"입니다. RLBFF는 HelpSteer3에서 화살표를 받지만 ①의 다른 절반(RLVR의 좁은 범위)이 외부에서 오므로 노드에 "RLHF와 RLVR 사이(외부: Lambert 2025 RLVR)"를 함께 적습니다.

2026 후보로 이어지는 화살표는 "남은 문제" 장에서만 씁니다. RaR → ARES는 연결입니다(라벨은 "과학·의학 큐레이션 질문뿐 · 규모·범위 제한"). RubricHub ⇢ ReVeR는 부분 연결입니다(ReVeR가 RubricHub를 참조 응답 기반 rubric으로 분류하지만 ①의 대표 예는 다른 논문, 라벨은 "응답에서 뽑은 기준의 response-induced bias"). Skywork-Reward-V2 ⇢ ReVeR도 부분 연결입니다(라벨은 "전체 점수 하나인 scalar RM은 믿기 어려움"). Delta Learning → Olmo 3는 채택 현황 장에 둡니다(라벨은 "큰 모델이 더 길게 답함 · 길이 차 100 tokens 이내로 제한"). RaR → Rubric Curriculum RL·RISE-RL은 12 deck 서사 표의 판정을 따라 남은 문제 장에서 한 줄로 이어 붙입니다.

## 3. 통념을 뒤집은 논문

### Delta Learning, 약한 응답끼리의 쌍도 학습된다: 단독 장 추천

- 통념: 강한 데이터가 강한 모델을 만들고, 선호 학습도 학습 모델보다 나은 chosen을 강한 감독으로 만들어야 합니다. 원문이 이 통념을 직접 문장으로 세웁니다(2507.06187 §1 "Common wisdom in machine learning holds that strong data builds strong models").
- 반례와 조건: 같은 Tulu-3-8B-SFT, 같은 271k 프롬프트에서 Qwen 2.5 3B 대 1.5B 쌍의 DPO가 평균 63.4로 GPT-4o 판정·70B급 생성기의 Tulu 3 데이터 63.0과 같은 수준입니다(Table 4). chosen 모델 Qwen 2.5 3B의 평균은 57.5로 시작점 57.2와 비슷하고, 1.5B는 45.8로 11.4점 낮은데도 +2.1입니다. 같은 응답에 SFT하면 성능이 떨어집니다(Table 1의 UF-Weak SFT 56.1 대 DPO 64.5, Table 3의 자기 응답 SFT 62.7 대 DPO 64.3). 순서를 뒤집은 음성 대조군은 63.2로 내려가 이득이 delta에서 온다는 점을 보입니다.
- 단서: 실험 대부분이 DPO 하나와 8B입니다. delta는 약 0.55에서 포화하고, 72B 대 32B·14B처럼 둘 다 학습 모델보다 훨씬 강한 쌍은 오히려 성능을 떨어뜨립니다(§5.1). chosen이 학습 모델보다 크게 약하면 이득이 delta 크기로 예측되는 것보다 작습니다. 이 장은 "약한 데이터면 된다"가 아니라 "chosen이 학습 모델과 비슷한 수준만 넘으면 그 위에서는 delta 크기가 성능을 정한다"로 씁니다.
- 제안 제목: "통념: 강한 감독이 있어야 선호 학습이 된다 → Delta Learning: 학습 모델 수준의 Qwen 2.5 3B 대 1.5B 쌍이 Tulu 3 데이터와 같은 63.4 대 63.0 (Tulu-3-8B-SFT, DPO)"

### Skywork-Reward-V2, 정제가 규모보다 먼저다: 단독 장 추천

- 통념: 선호 쌍은 많이 모을수록 RM이 좋아지고, 공개 데이터를 다 합치면 됩니다. 원문은 RewardBench 상위 RM들이 비슷한 데이터에 몰려 2024년 9월 이후 진전이 멈췄다는 관찰로 이 통념의 한계를 세웁니다(2507.01352 §2).
- 반례와 조건: 같은 학습 설정에서 공개 데이터 30여 개를 모두 합친 혼합(68.9)이 단일 최고 데이터(69.4)보다 낮습니다(App. H.1 Table 15). 초기 16M 혼합에서 정제 없이 1,200만 쌍을 더하면 시드 RM도 넘지 못하고, 정제한 1.8%(약 29만 쌍)로 Llama-3.1-8B RM이 이전 공개 최고(70B)를 넘습니다(§4.3 Figure 5). LLM만으로 정제하면 +0.1, 사람 정제는 +2.3입니다(Figure 6).
- 단서: Figure 5와 Figure 6의 곡선 값은 그림에만 있고, H.1의 RM backbone은 본문에 명시되지 않았습니다. 최종 성능은 정제한 데이터를 2,600만 쌍까지 키운 결과이고 이득이 가장 큰 곳도 데이터가 가장 많이 들어가는 2단계입니다. 이 장은 "규모는 필요 없다"가 아니라 "정제하지 않은 규모는 성능으로 이어지지 않는다"로 씁니다. 사람 검증은 1단계에서 50만 쌍 미만이며(App. F.1), 원문은 완전 자동 정제로는 만족스러운 결과를 얻지 못했다고 적습니다.
- 제안 제목: "통념: 선호 쌍은 많을수록 좋다 → Skywork-Reward-V2: 정제 없는 1,200만 쌍은 시드 RM도 못 넘고, 정제한 29만 쌍(1.8%)이 이전 70B 공개 RM을 넘음 (Llama-3.1-8B)"

### HelpSteer2, 1만 쌍 사람 라벨: 조건부(주장 범위를 줄여야 함)

- 요청의 통념 문장 "1만 쌍 고품질 사람 라벨이 대규모 AI 라벨을 이김"은 원문으로 뒷받침되지 않습니다. HelpSteer2의 통제 비교는 상업 이용이 가능한 사람 라벨 데이터(HH-RLHF, Open Assistant, HelpSteer)끼리만 같은 Llama 3 70B에서 합니다(2406.08673 §3, Table 3). GPT-4 생성 데이터로 학습한 RM과는 base가 달라 비교가 통제되지 않고, 같은 공개 base의 HelpSteer2 RM(88.8)은 GPT-4 데이터로 학습한 ArmoRM-Llama 3 8B(90.8)보다 낮습니다. 92.0은 비공개 Nemotron-4 340B base에서만 나옵니다.
- 뒤 논문의 같은 조건 비교는 반대입니다. Skywork-Reward-V2가 공개 선호 데이터마다 같은 방식으로 RM을 학습한 결과 HelpSteer2는 평균 63.6으로 UltraFeedback 68.8보다 낮습니다(2507.01352 App. H.1 Table 15). Tulu 3에서도 HelpSteer2 DPO는 8B에서 자기 최고 혼합보다 낮습니다(2411.15124 §5.3 Figure 12). HelpSteer3도 RewardBench Chat-Hard의 정답을 GPT-4가 정해 GPT-4 데이터로 학습한 RM에 유리하다고 지적하므로(2505.11475 §3.1), RewardBench 비교 자체에 편향이 있습니다.
- 받는 조건: 단독 장을 둔다면 통념을 "선호 데이터는 클수록 좋다"로 바꾸고, 같은 Llama 3 70B에서 1만 쌍 88.8 대 HH-RLHF 16만여 비교 73.9(데이터 크기 차이는 epoch로 대략 맞춤)로 범위를 사람 라벨끼리로 한정합니다. 같은 화면에 H.1의 63.6 대 68.8을 단서로 둡니다. 받지 않으면 HelpSteer2 구축 장 ④에 Table 3 한 줄과 H.1 단서를 둡니다.
- 제안 제목: "통념: 선호 데이터는 클수록 좋다 → HelpSteer2: 같은 Llama 3 70B에서 1만 쌍이 RewardBench 88.8, HH-RLHF는 73.9 (사람 라벨끼리 비교, 다른 평가에서는 UltraFeedback보다 낮음)"

### UltraFeedback, 사람 대신 GPT-4 라벨: 조건부

- 통념: 선호 라벨은 사람이 매겨야 믿을 수 있습니다. UltraFeedback ①이 사람 feedback을 "the most flexible and accurate supervision signals"로 기본 가정한다고 적습니다(2310.01377 §1).
- 원문 확인: 400쌍에서 GPT-4와 학생 주석자 3명의 평균 일치율 59.7%가 주석자끼리의 일치율(56.4~58.1%)과 비슷하고, 다수결과는 68.6%입니다(§4.1 Table 4). UltraFeedback만으로 학습한 RM이 평균 66.8로 다른 공개 RM보다 높습니다(Table 2).
- 조건부로 둔 이유: 같은 backbone에서 사람 라벨과 AI 라벨을 바꿔 끼운 통제 비교가 없고, 66.8과 비교한 공개 RM들은 backbone이 다릅니다. 추론 과제에서는 GPT-4가 사람과 갈립니다(§4.2). 뒤 논문들이 이 결론을 좁힙니다. HelpSteer3는 GPT-4 판정 정확도(86.0%)와 self-enhancement bias를, Skywork-Reward-V2는 LLM만으로 정제하면 +0.1에 그친다는 점을 보고합니다.
- 받는 조건: 단독 장을 둔다면 제목에 "일치율 기준, 학생 주석자, 추론 과제 제외"를 명시하고 V2의 +0.1을 같은 화면에 둡니다. 받지 않으면 UltraFeedback 구축 장 ④에 Table 4 한 줄을 둡니다.
- 제안 제목: "통념: 선호 라벨은 사람이 매겨야 한다 → UltraFeedback: GPT-4와 사람 일치 59.7%, 사람끼리 56.4~58.1% (400쌍, 학생 주석자 3명, 추론 과제에서는 갈림)"

### RLBFF, 쌍 비교 없이 응답 하나와 원칙 하나로: 조건부

- 통념: 사람 선호는 같은 프롬프트의 두 응답을 비교한 쌍으로 받아 Bradley-Terry RM으로 학습합니다. RLBFF는 쌍 비교가 온라인 리뷰 같은 실제 feedback 형태와 맞지 않고 위치 편향이 있다고 설계 이유를 적습니다(2509.21319 §1 "Why single response instead of response pair?").
- 원문 확인: 같은 Llama-3.3-70B-Instruct, 같은 프롬프트·응답에서 원칙별 이진 판정 RM이 RM-Bench 83.6, JudgeBench 76.3이고 같은 데이터의 BT RM은 78.5, 68.9입니다(Table 2). 정렬에서도 Arena Hard v2 55.6 대 47.5입니다(Table 5).
- 조건부로 둔 이유: 비교 대상 BT RM은 HelpSteer3의 쌍 선호로, RLBFF는 같은 샘플의 자연어 feedback으로 학습해 라벨 정보량이 다릅니다. 원칙을 helpfulness 하나로 고정하면 79.9로 BT와 비슷해지므로 이득은 "쌍 대 단일 응답"보다 "원칙 분해"에서 옵니다(Table 4). 데이터 원천이 하나이고 한계 절이 없습니다.
- 받는 조건: 단독 장을 둔다면 통념을 "선호는 전체 승패 하나로 받는다"로 바꾸고 Table 4의 고정 원칙 행을 같은 화면에 둡니다. 받지 않으면 RLBFF 구축 장 ④에 Table 2와 Table 4 한 줄씩을 둡니다.
- 제안 제목: "통념: 선호는 전체 승패 하나로 받는다 → RLBFF: 같은 HelpSteer3 샘플에서 원칙별 예/아니오 RM이 RM-Bench 83.6, BT는 78.5 (원칙을 하나로 고정하면 79.9)"

### 후보에서 뺀 것

- Skywork-Reward-V2의 "버린 쌍을 뒤집어 쓰면 성능이 오른다"(Figure 5 orange)는 통념의 반례로 읽을 수 있지만, 원문이 검증하지 않은 경험적 관찰이라고 스스로 적고(App. B) 최종 V2 시리즈는 이를 쓰지 않습니다(§4.1, 40M 실험 공개만 사용). V2 구축 장 해설에 한 줄 둡니다.
- RaR의 "합성 rubric이 의사가 쓴 rubric과 비슷하다"(35.9% 대 34.8%, Table 1)는 HealthBench 3.5k 프롬프트 한 설정이고, 참조 답이 없으면 32.0%로 떨어져 "전문가 근거가 필요하다"는 원문 결론과 같은 방향입니다. RaR 구축 장 ④에 둡니다.
- Tulu 3의 "on-policy 응답을 섞으면 낫다"(Figure 11)는 17 deck 소관입니다.
- HelpSteer3-Preference의 "전문 주석자"는 같은 조건에서 일반 주석자와 비교한 실험이 없어(하위 집합마다 프롬프트 출처와 주석 업체가 다름, §2.2) 통념 장 근거가 되지 않습니다.

## 4. 조사 파일과 어긋난 서술

[조사 파일](../../research/14-preference-reward.md)의 줄 번호 기준입니다. 원문과 다른 서술 9곳, 원문에 있는데 미확인으로 둔 서술 4곳으로 모두 13곳입니다.

원문과 다른 서술:

1. 31줄: HH-RLHF의 앞 데이터 한계를 "공개된 대화형 사람 선호가 거의 없음"이라 적습니다. 원문은 앞 데이터의 한계를 문제로 세우지 않습니다. 요약 데이터 같은 공개 정렬 데이터의 혜택을 받았고 공개가 표준 관행이 되길 바란다고만 적고(2204.05862 §1 각주 3 "we hope that the release of such datasets can be a standard practice"), 데이터 쪽 문제는 자기 base 데이터의 높은 점수 구간 부족입니다(§4.5).
2. 33줄: HelpSteer2의 앞 데이터 한계에 "대형 데이터는 잡음"을 넣습니다. 원문은 상업 허용 데이터(HH-RLHF, Open Assistant, HelpSteer)가 모델이 강해지며 낡았다는 점과 GPT-4 증류 데이터의 약관 제약 두 가지를 듭니다(2406.08673 Abstract "need to be updated to remain effective", §1). 대형 데이터의 잡음은 원문에 없습니다.
3. 35줄: HelpSteer3의 변화로 "-3~3 선호 강도"를 적어 새로 도입한 것처럼 읽힙니다. 원문은 이 척도와 3~5명 주석, 합의 필터를 HelpSteer2-Preference에서 그대로 따릅니다(2505.11475 §2.1 "Following HelpSteer2-Preference"). 바뀐 것은 전문 주석자 pool과 STEM·코드·다국어 범위입니다.
4. 37줄: Delta Learning의 앞 데이터 한계를 "강한 생성기·judge로 바꿔도 chosen·rejected가 모두 좋아져 대비가 사라짐"이라 적습니다. 이 진단은 Olmo 3의 것입니다(2512.13961 §5.3.1 "minimal meaningful contrast"). Delta Learning의 ①은 Tulu 3가 GPT-4o 판정과 70B급 생성기 같은 학습 모델보다 강한 감독을 전제한다는 점입니다(2507.06187 §4.1).
5. 39줄: RLBFF의 앞 한계를 "선호 강도나 rubric 점수는 무엇이 좋았는지 원칙 단위로 분리하지 않음"이라 적습니다. 원문은 RLHF(명시적 기준 없는 사람 판단, 해석성과 reward hacking)와 RLVR(정답 검증기의 좁은 범위)을 대비하고(2509.21319 Abstract, Table 1), rubric 점수를 문제로 삼지 않으며 RaR을 인용하지도 않습니다.
6. 57줄: UltraFeedback의 검증/필터를 "GPT-4 judge의 측면별 rubric 프롬프트가 사실상 유일한 품질 장치"라 적습니다. 원문에는 평가셋 오염 검출(2310.01377 §2.2 "We then conduct a data contamination detection (see Appendix B)"), 문체와 품질의 허위 상관을 막는 모델 pool 설계(§2.3), 네 응답을 한 번에 채점하는 기준 맞춤과 근거 생성(§2.4의 네 기법)이 있습니다.
7. 89줄, 131줄: Olmo 3 Instruct DPO에 "GPT-4o 대 GPT-3.5 쌍"을 따로 적습니다. 원문에서 이 쌍은 다중 턴 선호의 마지막 턴을 만들 때만 씁니다(2512.13961 §5.3.1 "Final turns are generated with the delta-learning heuristic; chosen/rejected completion pairs are generated by either GPT-4o and GPT-3.5 or Qwen 3 32B and Qwen 3 0.6B"). 단일 턴 heuristic 쌍은 Qwen3 32B 대 0.6B(no-thinking)뿐입니다.
8. 106줄: RubricHub에서 "다중 모델 집계로 기준의 변별력을 높이고"라 적습니다. 원문에서 다중 모델 집계의 목적은 포괄성과 단일 모델 편향 제거이고(2601.08430 §3.1 "To ensure comprehensiveness and objectivity"), 변별력은 난이도 진화 단계가 맡습니다("To resolve these fine-grained quality gaps, we introduce a difficulty evolution mechanism").
9. 81줄: Skywork-Reward-V2 파이프라인 설명에 "버린 쌍은 chosen·rejected를 뒤집어 재활용합니다"를 넣어 표준 절차처럼 읽힙니다. 원문은 이를 실험("we also experiment with")으로 두고, V2 시리즈 8개는 정제한 2,600만 쌍만으로 학습하며 뒤집은 쌍은 실험 공개 모델 Skywork-Reward-V2-Llama-3.1-8B-40M에만 넣었다고 적습니다(2507.01352 §3.3, §4.1 "We train all models in the Skywork-Reward-V2 series exclusively on the 26 million curated subset").

원문에 있는데 미확인으로 둔 서술:

10. 56줄, 143줄(미확인 1): UltraFeedback의 네 측면 이름은 원문 §2.4에 있습니다(instruction-following, truthfulness, honesty, helpfulness). binarized 변형은 UltraFeedback 원문에는 없지만, Tulu 3가 이진화 방법으로 Argilla의 ultrafeedback-binarized-preferences를 각주로 인용합니다(2411.15124 §5.2.1 각주 13).
11. 147줄(미확인 5): Skywork-Reward-V2 1단계 gold 규모의 상한이 원문에 있습니다. "fewer than 500K pairs pass through full human verification in Stage 1"(2507.01352 App. F.1). SynPref-40M 데이터 공개 여부는 본문에서 찾지 못해 미확인으로 남습니다.
12. 148줄(미확인 6): Tulu 3 응답 모델 pool은 Table 38에 외부 모델 22개가 나열돼 있습니다(Yi 2개, Tulu 2 2개, Gemma 2 2개, InternLM2.5 3개, GPT-4o, MPT 2개, Llama 3.x 3개, Mistral 2개, Qwen2.5 4개, Falcon 7B). 여기에 정책(Tulu 3 SFT) 응답이 더해집니다.
13. 99~100줄, 150줄(미확인 8): RLBFF의 원칙 추출과 필터는 원문 §3에 있습니다. DeepSeek V3-0324가 feedback에서 원칙과 예/아니오/부분을 근거 구간과 함께 JSON으로 뽑고, RapidFuzz partial_ratio 60 이하로 근거가 feedback에 없는 원칙(2.2%)을 버리며, 전체 품질 평가인 helpfulness 원칙(4.5%)과 "부분 충족"(13.8%)을 빼고, Qwen3-8B Embedding 코사인 유사도 0.8 이상으로 세 주석자 모두에게 있는 원칙만 남겨 120만 개에서 약 10만 개(고유 의미 약 3.3만)가 됩니다. 사람 검증은 3명이 126건을 봐 다수결 일치 88.9%입니다.

원문과 다르지는 않지만 deck에서 단서를 붙일 곳도 적습니다. 61줄의 HelpSteer2 "RewardBench 92.0%"는 비공개 Nemotron-4 340B base 결과이고, 공개 Llama 3 70B base는 88.8로 GPT-4 데이터 RM ArmoRM-Llama 3 8B(90.8)보다 낮습니다(Table 3). 74줄의 HelpSteer3 "RM-Bench 82.4%, JudgeBench 73.7%"는 서로 다른 두 모델(Multilingual RM, English RM)의 값입니다(§3.3). 32줄과 55줄의 UltraFeedback "25만 대화"는 초록 표현이고, 실제로는 지시 63,967개에 응답 4개씩인 255,864 응답입니다(§2.4). 36줄과 80줄의 Skywork-Reward-V2 1.8% 결과는 최종 40M이 아니라 초기 16M 혼합 기준입니다(§4.3). 원문으로 확인할 수 없는 서술은 83줄 Skywork-Reward-V2 "ICLR 2026 poster"(V2 원문에 문구 없음, ReVeR 참고문헌이 ICLR 2026으로 표기)와 86줄 Delta Learning "COLM 2025"(원문 v1에 문구 없음)입니다. 98, 101, 133~135줄의 Nemotron 3 계열 서술과 31, 35, 39줄의 HF 카드 수치(HH-RLHF 행 수, HelpSteer3-Principle 33,905)는 이번에 PDF와 카드를 열지 않아 판정하지 않았습니다. RLBFF 원문은 Principle 데이터를 "33,000 samples"로 적어(§5) 카드 수치와 자릿수는 맞습니다.

## 5. 장 구성 제안

논문 장은 갈래별, 시간순이고 계보도의 갈래 색으로 구분합니다. 각 논문의 첫 장(변화 장)에 ①②, 마지막 장(구축 장)에 ④⑤를 둡니다. 구축 장 제목은 "막힌 점 → 바꾼 것 → 통제 비교 결과"로 씁니다. Tulu 3는 논문 장 없이 계보도 노드와 요약표에 이름만 두고, Delta Learning 변화 장의 왼쪽 샘플로 등장합니다.

| 순서 | 장 | 화면에 둘 핵심 |
|---|---|---|
| 1 | 표지 | |
| 2 | 결론 | 2022 사람 쌍(HH-RLHF) → 2023 GPT-4 세분 라벨(UltraFeedback) → 2024 소량·합의 사람 라벨과 상업 라이선스(HelpSteer2), on-policy 합성 파이프라인(Tulu 3) → 2025 전문 주석자(HelpSteer3), 사람 gold가 이끄는 정제(Skywork-Reward-V2), 약한 쌍의 delta(Delta Learning), 프롬프트별 rubric(RaR)과 원칙 이진 판정(RLBFF) → 2026 rubric 데이터셋(RubricHub). 2026년 12월 표준은 DPO의 delta 쌍(Olmo 3)과 사람 선호로 학습한 GenRM의 RLHF |
| 3~5 | 동기 3장 | 어려움마다 한 장: 누가 라벨을 붙이나, 사람은 비싸고 흔들리고 AI는 치우침(→ HH-RLHF, UltraFeedback, HelpSteer2, Skywork-Reward-V2), 선호 하나에 무엇을 담나, 승패 하나로는 이유가 안 보임(→ HelpSteer2 속성, RLBFF, RaR, RubricHub), 두 응답을 어디서 뽑나, 둘 다 좋으면 대비가 사라짐(→ Tulu 3, Delta Learning) |
| 6 | 계보도 | 2절의 네 갈래와 화살표 10개, 출발 노드 출처 라벨, 속성·원칙·rubric 갈래 두 줄 사이의 "같은 발상, 서로 인용 없음", Tulu 3 노드(17 deck) |
| 7~8 | 차별점 축 2장 | 라벨 쪽(출처, 해상도, 라이선스), 응답·데이터 쪽(응답 분포, 정제, coverage). 조사 파일 축 6개를 짧은 이름 출처·해상도·응답·정제·범위·라이선스로 고정 |
| 9 | HH-RLHF 변화 장 | HH 조수를 사람 선호로(외부 출발) → 매 턴 두 응답 중 하나 고르기, 매주 online 재수집. 왼쪽 샘플은 선호 없는 프롬프팅 대화 |
| 10 | HH-RLHF 구축 장 | "높은 점수 구간 데이터 부족 → iterated online 수집 → 같은 크기·설정에서 online 혼합이 base보다 선호됨(52B, 그림)" · 주석자 일치 63%, 52B 자체 모델 응답 |
| 11 | HelpSteer2 변화 장 | 낡은 사람 데이터와 GPT-4 데이터의 약관 → 다세대 상업 허용 모델 응답 두 개, 3~5명 5속성 점수, 합의 3개만. 왼쪽 샘플은 HH-RLHF 쌍 |
| 12 | HelpSteer2 구축 장 | "같은 Llama 3 70B에서 HH-RLHF 73.9 → 1만 쌍 → RewardBench 88.8" · κ 0.465 → 0.791, 주석 50% 폐기, 영어만, 92.0은 비공개 340B |
| 13 | HelpSteer3 변화 장 | 영어·일반 채팅뿐 → STEM·코드·다국어 전문 주석자. 왼쪽 샘플은 HelpSteer2-Preference 쌍 |
| 14 | HelpSteer3 구축 장 | "다양성 부족 → 40,476 샘플 → 같은 Llama-3.3-70B에서 RM-Bench 79.9 대 HelpSteer2-Pref 77.3, JudgeBench 73.7 대 68.6" · General 단독은 77.1로 비슷, 길이 민감 84.6% → 59.8% |
| 15 | UltraFeedback 변화 장 | 사람 라벨은 작고 좁음 → 지시 6만·모델 17개 pool, GPT-4가 네 측면 점수와 근거. 왼쪽 샘플은 HH-RLHF 이진 쌍 |
| 16 | UltraFeedback 구축 장 | "사람 라벨 규모 → GPT-4 세분 라벨 → 같은 LLaMA2-13B에서 세분 점수 71.0 대 전체 점수 69.9" · GPT-4·사람 일치 59.7%, 길이·위치 편향, GPT-4 약관 |
| 17 | Skywork-Reward-V2 변화 장 | 합성 라벨·품질 관리 부족 → 사람 gold가 이끄는 LLM 정제와 RM 일관성 2단계. 왼쪽 샘플은 공개 HF 쌍 하나(UltraFeedback 등)와 그 쌍에 붙은 5속성 |
| 18 | Skywork-Reward-V2 구축 장 | "공개 쌍 합쳐도 68.9 → 사람 검증 + 정제 → LLM만 +0.1, 사람 정제 +2.3, 검증 절차 71.0 → 74.2" · 8B 평균 85.8, 완전 자동 정제 실패, 16M 기준 ablation |
| 19 | Skywork-Reward-V2 단독 장 | 3절 제목. 정제 없는 12M 곡선과 정제 곡선, H.1 합친 혼합 68.9 대 단일 69.4, "정제하지 않은 규모는 성능이 되지 않는다" 한 줄 |
| 20 | Delta Learning 변화 장 | 강한 감독 전제 → 같은 프롬프트에 Qwen 2.5 3B 응답(chosen)과 1.5B 응답(rejected), judge 없음. 왼쪽 샘플은 Tulu 3 선호 쌍(GPT-4o 판정, 70B급 chosen) |
| 21 | Delta Learning 구축 장 | "GPT-4o 판정 약 1만 달러 → 크기 heuristic 쌍 → 같은 Tulu-3-8B-SFT에서 63.4 대 Tulu 3 데이터 63.0" · delta 0.55에서 포화, 72B 대 32B는 해로움, 길이 차(Olmo 3가 100 tokens로 제한) |
| 22 | Delta Learning 단독 장 | 3절 제목. SFT는 떨어지고 DPO는 오르는 막대(UF-Weak, 자기 응답), 순서 뒤집은 음성 대조군 63.2 |
| 23 | RaR 변화 장 | RLVR은 수학·코드만, Likert judge는 겉 특징 → 프롬프트별 7~20개 가중 rubric을 보상으로. 왼쪽 샘플은 같은 프롬프트의 Direct-Likert 점수 하나 |
| 24 | RaR 구축 장 | "Likert 보상 23.9 → 참조 답 근거 rubric → 같은 Qwen2.5-7B·GRPO에서 HealthBench-1k 35.9, 의사 rubric 34.8" · 의학·과학만, Pitfall 효과 없음, 참조 답 품질에 묶임 |
| 25 | RLBFF 변화 장 | BT 점수는 이유를 말하지 않음 → 자연어 feedback에서 원칙별 예/아니오 추출, 응답 하나 × 원칙 하나. 왼쪽 샘플은 HelpSteer3-Feedback 문단 |
| 26 | RLBFF 구축 장 | "BT RM-Bench 78.5 → 원칙 이진 판정 → 같은 Llama-3.3-70B·같은 데이터에서 83.6, Hard 64.2 → 80.5" · 원천 하나, 원칙 120만 → 10만, GenRM은 PrincipleBench 83.8, 한계 절 없음 |
| 27 | RubricHub 변화 장 | 전문가 의존·좁은 도메인·거친 기준 → 응답 근거 생성, 다중 모델 집계, 난이도 진화. 왼쪽 샘플은 RaR-Science rubric |
| 28 | RubricHub 구축 장 | "RaR rubric HealthBench 47.7 → 같은 질문에 RubricHub rubric → 62.1(Qwen3-14B-Base)" · 단계별 60.9 → 66.2, Pitfall 잡음, 대형 grader 의존, 검증형·agent 과제 없음 |
| 29~30 | 요약표 2장 | 갈래별로 나눠 10행(데이터, 연도, 갈래, 라벨 출처, 라벨 형식, 규모, 라이선스). Tulu 3 행은 "논문 장은 17 deck" 표시 |
| 31 | 2026년 12월 채택 현황 | Olmo 3 Think DPO 200,000·Instruct DPO 259,922 프롬프트의 delta 쌍(4절 7번 수정 반영), Delta Learning ⑤ → Olmo 3의 100 tokens 길이 제한, Nemotron 3 계열 GenRM과 HelpSteer3(보고서 원문 재확인 필요), Kimi K2 self-critique rubric |
| 32~34 | 남은 문제 3장 | 2026 후보를 ①② 한 줄씩: rubric을 어디서 뽑나(ReVeR의 response-induced bias, ARES의 사전학습 문서 합성), rubric 보상의 hacking과 정보 손실(12 deck의 Rubric Curriculum RL·RISE-RL), GenRM 판정을 보상으로 바꾸는 방법(RRC), 전문가 판단의 dense reward(Expert-Guided Rubrics). RaR ⑤에서 ARES로, RubricHub·Skywork-Reward-V2 ⑤에서 ReVeR로 이어 붙임 |
| 35 | 마무리 | |

예상 장 수는 35장입니다. 논문 장은 9편 × 2장 = 18장이고, 단독 장 2장(Skywork-Reward-V2, Delta Learning)이 더해집니다. 조건부 단독 장을 받으면 HelpSteer2 장이 12장 뒤에, UltraFeedback 장이 16장 뒤에, RLBFF 장이 26장 뒤에 들어가 38장이 됩니다.

## References

- [1] Training a Helpful and Harmless Assistant with Reinforcement Learning from Human Feedback (HH-RLHF), arXiv:2204.05862 (v1), https://arxiv.org/html/2204.05862
- [2] UltraFeedback: Boosting Language Models with Scaled AI Feedback, arXiv:2310.01377 (v2), https://arxiv.org/html/2310.01377
- [3] HelpSteer2: Open-source dataset for training top-performing reward models, arXiv:2406.08673 (v1), https://arxiv.org/html/2406.08673
- [4] Tulu 3: Pushing Frontiers in Open Language Model Post-Training, arXiv:2411.15124 (v5), https://arxiv.org/html/2411.15124
- [5] HelpSteer3-Preference: Open Human-Annotated Preference Data across Diverse Tasks and Languages, arXiv:2505.11475 (v2), https://arxiv.org/html/2505.11475
- [6] Skywork-Reward-V2: Scaling Preference Data Curation via Human-AI Synergy, arXiv:2507.01352 (v3), https://arxiv.org/html/2507.01352
- [7] The Delta Learning Hypothesis: Preference Tuning on Weak Data can Yield Strong Gains, arXiv:2507.06187 (v1), https://arxiv.org/html/2507.06187
- [8] Rubrics as Rewards: Reinforcement Learning Beyond Verifiable Domains, arXiv:2507.17746 (v2), https://arxiv.org/html/2507.17746
- [9] RLBFF: Binary Flexible Feedback to bridge between Human Feedback & Verifiable Rewards, arXiv:2509.21319 (v3), https://arxiv.org/html/2509.21319
- [10] RubricHub: A Comprehensive and Highly Discriminative Rubric Dataset via Automated Coarse-to-Fine Generation, arXiv:2601.08430 (v2), https://arxiv.org/html/2601.08430
- [11] Olmo 3 (채택 현황), arXiv:2512.13961 (v2), https://arxiv.org/html/2512.13961
- [12] Rubrics from the Task, Verdicts from Evidence: Pointwise Rubric Rewards with Tool-Augmented Judges (ReVeR, 2026 후보), arXiv:2610.18766 (v1), https://arxiv.org/html/2610.18766
- [13] ARES: Automated Rubric Synthesis for Scalable LLM Reinforcement Learning (2026 후보), arXiv:2605.23454 (v2), https://arxiv.org/html/2605.23454
- [14] 조사 파일: [research/14-preference-reward.md](../../research/14-preference-reward.md)
- [15] 12 Writing deck 서사 표(RaR·RubricHub 다음 ①의 Rubric Curriculum RL·RISE-RL 판정): [12-writing/narrative.md](../12-writing/narrative.md)
- [16] 시리즈 공통 원칙: [PRINCIPLES.md](../PRINCIPLES.md) "논문 서사" 절
