# Domain Mixture Recipe deck 논문 서사 표

이 문서는 17 도메인 혼합 recipe deck을 만들기 전에 [PRINCIPLES.md](../PRINCIPLES.md)의 "논문 서사" 절을 적용해 준비한 서사 표입니다. 이 deck은 데이터셋 하나가 아니라 여러 도메인 데이터를 어떤 비율·순서·통합 방식으로 섞는지를 다룹니다. deck은 아직 없으므로 진단표 없이 서사 표, 계보 연결 설계, 통념을 뒤집은 논문, 조사 파일과 어긋난 서술, 장 구성 제안을 둡니다. 핵심 논문은 [조사 파일](../../research/17-mixture.md)의 표(27~38줄) 10편을 따랐습니다. DeepSeek-V3.2는 주 deck이 06-tool-use라서 ①⑤만 채웠고, Tulu 3는 이 deck이 주 deck이라 다섯 박자를 모두 채웠습니다. OpenThoughts는 주 deck이 01-math이고 이 deck의 핵심 논문이 아니므로 표를 두지 않습니다. 원문 확인은 2026-12-22에 arXiv HTML 본문을 직접 내려받아 읽어 했습니다. "다음 ①"을 판정하려고 2026 후보 중 MOPD, TAC, Consolidating RLVR(이하 Fusion Paradigms), Apriel-Reasoner, OSOL과 채택 현황의 Olmo 3, Nemotron 3 Nano, DeepSeek-V4, GLM-5 본문도 열었습니다. Maco-RL, ReaDMi, Kimi K3, Can One Domain Help Others는 이번에 서술을 대조하지 않았습니다. 칸마다 arXiv ID와 절·표·그림 위치를 적었고, 확인한 HTML 버전은 References에 있습니다.

결론부터 적습니다. ①②④⑤ 38칸(8편 × 4박자 + Tulu 3 4박자 + DeepSeek-V3.2 2박자) 중 근거 없는 칸은 없습니다. 원문이 앞 recipe의 한계를 직접 밝히지 않은 논문은 Qwen3, Omni-Thinker, DeepSeek-V3.2, To Mix or To Merge 네 편이고, 각 ①에 실제 동기를 적었습니다. 데이터 비율을 공개하지 않은 논문은 Qwen3(thinking·non-thinking 혼합 비율, General RL 20여 task 비율)와 DeepSeek-V3.2(specialist 증류 샘플 수) 두 편입니다. DeepSeek-R1은 v1에서 "약 60만 + 약 20만"만 밝혔지만 v2(2026-01-04) Table 4·5에서 도메인별 RL 프롬프트 수와 SFT 샘플 수를 공개했으므로 "비율 비공개"가 아닙니다. Nemotron-Cascade와 Nemotron-Cascade 2도 도메인별 수치를 공개합니다. ④는 DeepSeek-R1, Qwen3, Nemotron-Cascade 세 편이 혼합·순서 효과의 통제 비교가 없고 단계별 중간 체크포인트 비교만 있습니다. 혼합 방식 하나만 바꾼 통제 비교가 가장 깨끗한 논문은 To Mix or To Merge(같은 Qwen3-4B SFT 시작점·같은 RL 데이터로 mixed RL, weight merge, MT-OPD 비교), Omni-Thinker(같은 Qwen2.5-7B-Instruct·같은 데이터로 joint, merge, curriculum과 순서 4종 비교), Tulu 3(같은 Llama 3.1 8B SFT mix에서 소스 하나씩 제거)입니다. "다음 ①" 칸은 Tulu 3과 Nemotron-Cascade 2 두 곳이 근거 없음입니다. 계보도는 네 갈래와 핵심 논문 사이 화살표 9개(연결 3, 부분 연결 3, 점선 3)를 제안하고, 2026 후보로 나가는 화살표 6개를 "남은 문제" 장에 둡니다. 요청 예시의 "DeepSeek-R1 → Qwen3 → Nemotron-Cascade"는 Qwen3 → Nemotron-Cascade만 원문 인용과 ⑤ → ①이 모두 맞고, R1 → Qwen3은 Qwen3가 R1의 한계를 동기로 들지 않아 부분 연결입니다. 단독 장은 To Mix or To Merge와 AceReason-Nemotron을 추천하고, GURU와 Nemotron-Cascade는 조건부입니다. 조사 파일에서 원문과 어긋난 서술은 13곳입니다(원문과 다름 7곳, 원문에 있는데 미확인이거나 빠뜨림 5곳, 원문 근거를 찾지 못함 1곳, 4절). 2차 조사 때 고친 항목 중 DeepSeek-V4 arXiv ID와 R1 "four stages"는 원문과 맞고, To Mix or To Merge v4 수치는 9개 benchmark 점수는 맞지만 GPU 시간 비율(63.7%)이 원문(58.3%)과 다르며 "v4가 MT-OPD를 추가"했다는 서술은 v1과 어긋납니다. TAC 서술은 맞습니다. 예상 장 수는 38장이고, 조건부 2장을 모두 받으면 40장입니다.

## 1. 서사 표

칸마다 원문 위치를 괄호에 적었습니다. 인용은 원문 그대로입니다. "다음 ①"은 계보도에서 뒤에 오는 논문이 실제로 무엇을 문제로 삼았는지이며, 연결 판정은 2절에서 합니다. 인용 여부는 각 논문 HTML의 본문과 참고문헌을 제목과 1저자 성으로 검색해 확인했습니다.

### Tulu 3, Pushing Frontiers in Open Language Model Post-Training (arXiv 2411.15124v5)

| 박자 | 내용 | 원문 근거 |
|---|---|---|
| ① 문제 | 공개 post-training recipe(Tulu 2, Zephyr-β)는 단순하고 싼 파이프라인에 기대 MATH·IFEval·GSM8K 같은 핵심 능력에서 뒤처졌습니다. 같은 Llama 3 8B에서 Tulu 2 SFT mix로 학습하면 평균 48.3, MATH 14.0, IFEval 42.3, GSM8K 60.4입니다. 상위 모델은 post-training 데이터를 공개하지 않았습니다(ChatBotArena 상위 50개 중 0개) | §1 "often rely on simpler-to-implement and cheaper pipelines and have become outdated on many metrics", §2 "still lag behind in core capabilities such as MATH, IFEval and GSM8K", 각주 2 "no model in the top 50 ... has released its post-training data", Table 9 Tülu 2 8B SFT |
| ② 핵심 통찰 | 핵심 skill마다 평가를 먼저 정하고, skill별 mix로 각 평가의 상한을 잡은 뒤 합쳐서 소스 단위로 더하고 빼며 다듬으면, 여러 skill을 한 SFT mix에서 고르게 올릴 수 있습니다. 그 위에 DPO와 검증 가능한 보상 RL(RLVR)을 차례로 쌓습니다 | §4.1.2 "we first built skill-specific data mixtures and models, keeping the mixtures that led to the best performance on individual skills", "We then combined these mixtures ... adding or removing datasets to improve lagging skills", §2.3 |
| ④ 근거 | 통제 비교(Llama 3.1 8B, 최종 SFT mix에서 소스 하나만 제거, Table 10): 수학 데이터를 빼면 GSM8K 76.2 → 64.1, MATH 31.5 → 23.5입니다. Persona 데이터를 빼면 IFEval 72.8 → 53.6입니다. Safety를 빼면 safety 평균만 93.1 → 74.7로 떨어지고 다른 skill은 거의 그대로라 원문은 "Safety is Orthogonal"이라고 적습니다. WildChat을 빼면 AlpacaEval 2가 12.4 → 7.5입니다. mix 전체로는 Tulu 2 mix 대비 평균 48.3 → 60.1(8B)입니다. 최종 RLVR 프롬프트는 GSM8K 7,473, MATH 7,500, IF 14,973(총 29,946)이고, RLVR은 8B DPO 대비 GSM8K 84.3 → 87.6, MATH 42.0 → 43.7, IFEval 81.1 → 82.4를 올립니다 | §4.2 Table 10, "Safety is Orthogonal", Table 9, §6.1 Table 22, §6.4 Table 23 |
| ⑤ 남은 한계 | 원문(§7.4.1)은 데이터 선택이 개발 평가에 과적합했다고 적습니다. Persona IF 데이터는 IFEval을 72.8로 올렸지만 보지 않은 IFEval-OOD는 빼도 18.0으로 오히려 높습니다(포함 시 17.6). RLVR은 수학과 IF 두 도메인뿐이고, 과최적화가 생기며 8B에서 GSM8K 89.4까지 오른 run은 다른 지표가 떨어져 고르지 않았습니다. 70B에서는 GSM8K 개선이 없습니다. mix는 평균 2.4턴, 대부분 2,048 tokens 미만이고 영어 중심이며 tool use가 없습니다(§8.3). mix는 중간 mix 1~5를 손으로 반복해 정했고, seed 다른 SFT의 model soup은 최선 단일 run을 넘지 못했습니다 | §7.4.1 "our choices overfit to the development evaluations in Precise Instruction Following", Table 32, §6.2.1 "Overoptimization Happens", §6.4 "up to 89.4% ... tended to perform worse in other metrics", "no improvement in GSM8k", §8.3, Figure 3, §4.3.1 Table 14 |
| 다음 ① | 핵심 논문 중 Tulu 3의 혼합 한계를 ①로 삼은 원문은 찾지 못했습니다(근거 없음). DeepSeek-R1·Qwen3·AceReason·GURU·Nemotron-Cascade 2는 Tulu 3을 인용하지 않고, Omni-Thinker·Nemotron-Cascade·To Mix or To Merge는 RLVR 용어나 데이터·평가 출처로만 인용합니다. 후계인 Olmo 3은 Tulu 3 프롬프트와 decontamination 절차를 재사용하고, IFEval 단독 RL이 AlpacaEval을 떨어뜨리니 RL 데이터를 섞으면 과최적화를 막는다고 보고하지만 그 근거로 Tulu 3이 아니라 GURU를 인용합니다 | 2512.13961 §4.2.1 "We source chat prompts from both the Tülu 3", §4.5 "Mixing RL data from varied domains can prevent over-optimization", "can outperform domain-specific mixtures (Cheng et al., 2025)" |

### DeepSeek-R1 (arXiv 2501.12948, v1과 v2)

| 박자 | 내용 | 원문 근거 |
|---|---|---|
| ① 문제 | SFT 없이 base 모델에 규칙 보상 RL만 한 R1-Zero는 추론은 강하지만 가독성이 나쁘고 한 CoT 안에서 영어와 중국어를 섞었습니다. v2는 R1-Zero의 규칙 기반 RL이 추론 과제에만 집중해 writing·open-domain QA 같은 넓은 영역의 성능이 제한됐다고 덧붙입니다. R1-Zero의 IF-Eval은 46.6, AlpacaEval 2.0은 24.7입니다 | v1 §1 "DeepSeek-R1-Zero encounters challenges such as poor readability, and language mixing", v2 §1 "the rule-based RL training stage of DeepSeek-R1-Zero is narrowly focused on reasoning tasks, resulting in limited performance in broader areas such as writing and open-domain question answering", v2 Table 3 |
| ② 핵심 통찰 | 추론 능력은 소량 cold start 뒤 추론 RL로 먼저 키우고, 그 체크포인트에서 rejection sampling한 추론 데이터에 일반 데이터를 섞어 base에서 SFT를 다시 한 뒤, 규칙 보상과 reward model을 함께 쓰는 전 시나리오 RL로 마무리하면 추론과 일반 능력을 한 모델에 함께 얻습니다 | v1 §2.3 "The pipeline consists of four stages", §2.3.3 "this stage incorporates data from other domains", §2.3.4 "a combination of reward signals and diverse prompt distributions", v2 Figure 2 "The multi-stage pipeline of DeepSeek-R1" |
| ④ 근거 | 통제 비교 없음. 단계별 중간 체크포인트 비교만 있습니다(v2 Table 3). cold start만 한 Dev1은 IF-Eval이 46.6 → 71.7로 오르지만 AIME 2024가 77.9 → 59.0으로 떨어집니다. 추론 RL 뒤 Dev2는 AIME 74.0으로 회복하고 AlpacaEval은 55.8로 소폭입니다. 추론·비추론 데이터를 섞은 SFT 뒤 Dev3는 AlpacaEval 62.1, Aider-Polyglot 25.6 → 44.8이고, 마지막 혼합 RL 뒤 R1은 AlpacaEval 87.6, ArenaHard 92.3, AIME 79.8입니다. 혼합 비율은 v2에서 공개합니다. SFT 804,745건 중 Math 395,285, Code 211,129, STEM 10,124, Logic 10,395, General 177,812이고, RL 프롬프트는 Math 26K, Code 17K, STEM 22K, Logic 15K, General 66K입니다. 두 번째 RL 1,700 step 중 일반 데이터와 선호 보상은 마지막 400 step에만 넣었습니다 | v2 Table 3, §4 "Dev1 exhibits a partial degradation in reasoning performance", "AlpacaEval 2.0 improving by 25% and ArenaHard by 17%", v2 B.3.3 Table 5, B.3.1 Table 4, §3.2.2 "general instruction data and preference-based rewards are incorporated exclusively in the final 400 steps" |
| ⑤ 남은 한계 | 원문(v1 §5)은 function calling, multi-turn, 복잡한 role-play, JSON 출력에서 DeepSeek-V3보다 약하고, 중국어·영어 외 질의에서 언어를 섞으며, few-shot에 민감하고, 평가 시간이 길어 SWE에 대규모 RL을 적용하지 못했다고 적습니다. v2(§6)는 구조화 출력과 tool use 부족, 쉬운 질문의 과잉 사고, model 기반 보상의 reward hacking을 더합니다. SFT 데이터가 대부분 단일 턴이라 다중 턴 능력이 제한될 수 있다고도 적습니다 | v1 §5 "fall short of DeepSeek-V3 in tasks such as function calling, multi-turn, complex role-playing, and JSON output", "large-scale RL has not been applied extensively in software engineering tasks", v2 §6 "Structure Output and Tool Use", "Reward Hacking", v2 B.3.3 "the majority of the data consists of single-turn interactions" |
| 다음 ① | Qwen3은 R1을 추론 모델의 예로 인용하지만 자기 ①은 Qwen2.5와 QwQ를 오가야 하는 모델 분리입니다. AceReason-Nemotron은 R1 보고서가 데이터 curation과 RL recipe를 생략했고, R1과 Llama-Nemotron이 작은 모델에는 RL보다 증류가 낫다고 권했다는 점을 ①로 삼습니다. Nemotron-Cascade는 R1과 Qwen3이 모든 추론 도메인 프롬프트를 섞어 joint RL을 한다고 대비합니다. To Mix or To Merge는 R1·Qwen3을 mixed RL의 대표로 들고 비교 분석이 없다고 적습니다 | 2505.09388 §1 "switching from Qwen2.5 to QwQ", 2505.16400 §1 "key technical details ... were omitted from the original DeepSeek-R1 report", "report that distillation outperforms RL for small and mid-sized models", 2512.13607 §1 "which blend diverse prompt distributions from all (reasoning) domains for joint RL training", 2602.12566 §2.1 |

### Qwen3 Technical Report (arXiv 2505.09388v1)

| 박자 | 내용 | 원문 근거 |
|---|---|---|
| ① 문제 | 원문은 앞 recipe 한계를 밝히지 않음. 실제 동기는 자기 모델의 분리입니다. 사용자가 일반 모델 Qwen2.5와 추론 모델 QwQ를 바꿔 가며 써야 했고, 두 모델을 따로 배포하는 비용과 복잡성을 줄이려 했습니다. R1은 추론 모델의 예로만 인용합니다 | §1 "switch between these modes without alternating between different models, e.g., switching from Qwen2.5 to QwQ", §4.3 "reducing the cost and complexity of deploying separate models for thinking and non-thinking tasks" |
| ② 핵심 통찰 | 추론 RL까지 마친 thinking 모델 위에서 thinking 데이터(그 모델 자신이 Stage 1 질의로 rejection sampling)와 non-thinking 데이터를 한 SFT set에 섞고 /think·/no_think 플래그로 구분하면, 추론 능력을 크게 잃지 않고 두 모드를 한 모델에 넣을 수 있습니다. 이어 20개 넘는 task를 규칙·참조 답 기반 모델·참조 답 없는 RM 세 보상으로 함께 학습합니다 | §4.3 "The SFT dataset combines both the 'thinking' and 'non-thinking' data", "the 'thinking' data is generated via rejection sampling on Stage 1 queries using the Stage 2 model itself", Chat Template Design, §4.4 "covering over 20 distinct tasks", "three distinct types of rewards" |
| ④ 근거 | 혼합 효과의 통제 비교 없음. Qwen3-32B 단계별 비교(Table 22): Thinking Mode Fusion 뒤 ThinkFollow 88.7, General RL 뒤 98.9이고, thinking 모드 IFEval 73.0 → 78.4 → 85.0, ToolUse 63.3 → 70.4 → 85.5입니다. 같은 off-policy 증류 8B 체크포인트에서 시작한 통제 비교는 혼합이 아니라 소형 모델 학습법에 관한 것으로, on-policy distillation이 RL보다 AIME'24 74.4 대 67.6, GPU 시간 1,800 대 17,920입니다. 비율 비공개: Reasoning RL 3,995 query-verifier 쌍만 밝히고, thinking·non-thinking SFT 혼합 비율과 General RL task별 비율은 적지 않았습니다 | §4.7 Table 22, Table 21 "both starting from the same off-policy distilled 8B checkpoint", §4.2 "3,995 query-verifier pairs", §4.3 "we particularly increase the proportion of translation tasks"(비율 수치 없음) |
| ⑤ 남은 한계 | 원문(§4.7)은 Thinking Mode Fusion과 General RL 뒤 어려운 과제의 thinking 모드 점수가 떨어진다고 적습니다. Qwen3-32B AIME'24 83.8 → 81.9 → 81.4, LiveCodeBench v5 68.4 → 67.2 → 65.7이고, 원인을 더 넓은 일반 과제 학습으로 추정하며 이 trade-off를 받아들였다고 적습니다. Stage 3 뒤 ThinkFollow 88.7은 모드 전환 오류가 남았다는 뜻입니다 | §4.7 "the performance in thinking mode actually decreases after these two training stages", "We conjecture this degradation is due to the model being trained on a broader range of general tasks", "we choose to accept this performance trade-off", "it still occasionally makes errors" |
| 다음 ① | Nemotron-Cascade는 Qwen3이 통합 추론 모델로 나왔다가 thinking과 instruct 변형으로 다시 나뉘었고 전용 thinking 모델이 통합 모델의 thinking 모드보다 크게 높았다는 점을 ①로 듭니다. 또 R1·Qwen3의 joint RL과 자기 순차 RL을 대비합니다. To Mix or To Merge는 Qwen3을 mixed RL 대표로 듭니다. MOPD는 Mix-RL의 출처로 Qwen3을 인용하고 도메인 신호 간섭으로 see-saw가 생겨 각 teacher보다 낮다고 적습니다 | 2512.13607 §1 "it was later reverted to separate thinking and instruct variants, with the dedicated thinking models ... significantly outperforming the unified models in thinking mode", 2606.30406 §1 "(1) Mix-RL (Yang et al., 2025) ... producing the see-saw effect" |

### AceReason-Nemotron (arXiv 2505.16400v3)

| 박자 | 내용 | 원문 근거 |
|---|---|---|
| ① 문제 | DeepSeek-R1 보고서는 데이터 curation과 RL recipe를 생략했고, 이후 연구는 모델 크기·시작점·도메인이 제각각이라 일관된 recipe가 없었습니다. R1과 Llama-Nemotron은 작은·중간 모델에는 RL보다 증류가 낫다고 권했고 Qwen3도 같은 전략을 택했습니다. 수학과 코드를 어떤 순서로 둘지는 원문이 앞 recipe의 한계로 밝히지 않았고, 수학 먼저는 코드 검증이 수학보다 훨씬 오래 걸린다는 학습 효율 때문에 정했습니다 | §1 "key technical details ... were omitted from the original DeepSeek-R1 report", "lacks a conclusive or consistent training recipe", "report that distillation outperforms RL for small and mid-sized models", "initially motivated by training efficiency considerations, as the average verification time for code is significantly longer than that for math" |
| ② 핵심 통찰 | 증류된 SFT 모델에 수학 전용 RL을 먼저 하고 코드 전용 RL을 이어 하면, 수학 RL이 코드 점수까지 올리고 뒤의 코드 RL은 수학을 거의 떨어뜨리지 않습니다. 원문은 도메인 SFT가 다른 도메인을 망각시키는 것과 대비합니다 | Abstract "first training on math-only prompts, then on code-only prompts", §1 "These observations contrast with domain-specific supervised fine-tuning (SFT), which can lead to catastrophic forgetting" |
| ④ 근거 | 통제 비교(같은 DeepSeek-R1-Distill-Qwen-7B/14B 시작점, Table 4): 수학 RL(8K→24K)만 해도 7B LiveCodeBench v5 37.6 → 44.4, v6 34.1 → 37.6이고, 14B v5 53.1 → 58.6입니다. 이어 코드 RL(24K→32K)을 하면 7B LCB v5 51.8, v6 44.1로 오르고 AIME24 65.9 → 66.9, AIME25 52.5 → 51.7로 수학은 ±1점 안입니다. 비교로 수학 전용 SFT 모델 OpenMath-Nemotron-14B는 LCB v5 19.3입니다(Table 1, 시작 모델이 달라 통제 비교는 아님). 코드 RL을 수학 RL 체크포인트에서 시작하면 출발점과 최종 LCB가 모두 높습니다(Figure 2 오른쪽, 수치는 그림에만 있음). mixed joint RL과 코드 먼저 순서는 비교하지 않았습니다. RL 데이터는 수학 약 49,000, 코드 8,520입니다 | §4.3.4 Table 4 "initial Math-RL training not only significantly improves accuracy on math benchmarks, but also improves model performance on coding benchmarks", Table 1, §3.2.1 "Our final, rigorously verified dataset contains approximately" 49,000 문제, §3.3.1 "problems remained, forming our final training set" 8,520 |
| ⑤ 남은 한계 | 원문에 한계 절이 없습니다. 원문 구성에서 보이는 한계는 수학·코드 두 도메인뿐이고, 같은 데이터를 섞은 joint RL이나 순서를 뒤집은 비교가 없으며, 이미 코드 추론을 증류받은 R1-Distill에서 시작했다는 점입니다. 7B에서는 증류 모델 OpenMath-7B가 수학에서 더 낫다고 적습니다. 뒤 논문 Nemotron-Cascade는 시작 모델이 이미 강하면 수학 RL의 코드 상승이 AceReason만큼 크지 않았다고 보고합니다 | §4.2 "OpenMath-7B appears to have bigger advantage than RL-trained AceReason-Nemotron-7B on math reasoning", 2512.13607 §4.5.3 "the gains are not as pronounced as those reported in AceReason-Nemotron ... because our starting models already exhibit strong general reasoning capabilities" |
| 다음 ① | Nemotron-Cascade는 이 논문을 "our previous study"로 인용하고, 수학 검증이 코드보다 수십~수백 배 빠르다는 점과 수학 RL이 코드도 올린다는 점을 이어받아 이 순차 방식을 RLHF·IF·SWE까지 넓힙니다. 넓히는 이유로 도메인마다 응답 길이와 보상 계산이 이질적이라는 점을 듭니다. GURU는 이 논문을 인용하지 않고, RL 연구 대부분이 수학과 코드에만 머문다는 점을 ①로 삼습니다 | 2512.13607 §1 "In our previous study (Chen et al., 2025b), we proposed performing RL across the math and code domains in a cascaded manner", "orders of magnitude faster than code verification", "we scale up the cascaded cross-domain RL paradigm to a much broader range of domains", 2506.14965 §1 "the vast majority of RL works for LLM reasoning train and evaluate RL models exclusively on math and code domains" |

### GURU, Revisiting RL for LLM Reasoning from A Cross-Domain Perspective (arXiv 2506.14965v1)

| 박자 | 내용 | 원문 근거 |
|---|---|---|
| ① 문제 | RL 추론 연구 대부분이 수학과 코드로만 학습하고 평가합니다. 그래서 RL이 새 능력을 가르치는지 기존 지식을 끌어내는지에 관한 결론이 다른 도메인에도 맞는지 모르고, 모델은 학습한 도메인에서만 강합니다. 수학·코드 밖 도메인은 믿을 만한 보상과 정제된 데이터가 부족합니다. 원문은 특정 앞 recipe의 수치 실패를 들지 않고 분야 전체의 편중을 ①로 삼습니다 | §1 "the vast majority of RL works for LLM reasoning train and evaluate RL models exclusively on math and code domains", "two critical limitations", "A key bottleneck ... is the scarcity of reliable reward signals and curated training data" |
| ② 핵심 통찰 | 여섯 도메인에 같은 크기(각 3K)와 같은 RL 조건을 주고 단일 도메인 학습과 균등 혼합(18K)을 교차 평가하면, 전이는 base 모델의 사전학습 노출에 따라 비대칭이라는 점이 드러납니다. 노출이 많은 Math·Code·Science는 다른 도메인 학습으로도 오르고, 적은 Logic·Simulation·Tabular는 in-domain 데이터가 있어야 오릅니다 | §3 "randomly sampling a subset of 3K training samples from each of the six domains", §3.1 "Domain identity matters", "domains less represented in pretraining, such as Logic, Simulation, and Tabular, show limited improvement under cross-domain training" |
| ④ 근거 | 통제 비교(Qwen2.5-7B/32B base, 도메인별 3K와 균등 혼합 18K, 같은 하이퍼파라미터, Figure 3·8): 교차 행렬은 열마다 min-max 정규화한 그림이라 칸별 수치는 그림에만 있습니다. 균등 혼합은 대부분의 benchmark에서 그 도메인 전용 학습과 같거나 높습니다. 같은 7B·200 step에서 수학 데이터만 어렵게 거르면 AMC +6.3, AIME24 +5.9이지만 HumanEval −9.2, HiTab −3.0입니다(Table 2). 전체 92K로 학습한 Guru-7B는 17개 benchmark 평균 43.29로 같은 Qwen2.5 base RL baseline 최고(ORZ 35.42)를 넘고, 32B는 54.24 대 47.53입니다 | §3 Figure 3 "naive mixed-domain by combining data from all domains performs on par or better than single-domain RL", §3.1 "Mixed-domain training matches or exceeds single-domain performance", §3.3 Table 2, §4.2 Table 3 |
| ⑤ 남은 한계 | 원문(§7)은 계산 자원 때문에 7B 3 epoch, 32B 2 epoch만 학습했고, SFT 없이 base에서 바로 RL해 SFT→RL 파이프라인의 효과는 보지 않았다고 적습니다. §3.1은 도메인 수와 다양성이 늘어도 간섭이 작게 유지되는지 확인해야 하고 더 정교한 도메인 균형 전략이 필요할 수 있다고 적습니다. AIME24·LiveCodeBench·ARC-AGI 같은 어려운 과제는 교차 도메인 이득이 거의 없어 교차 도메인 RL만으로는 부족하다고 적습니다. 혼합은 균등 비율 하나만 썼고 고급 혼합 전략은 후속 과제로 남깁니다. 초록의 "7.9%"와 §4.2의 "9.0%"가 서로 다릅니다(표로 계산하면 7.87점) | §7 "our current training only lasts three and two epochs", "bypassing an initial SFT phase", §3.1 "future research should investigate whether interference remains negligible as the number and diversity of included domains is increased", "cross-domain RL alone is not sufficient", §4 "we further study advanced data mixing and RL training strategies for future work" |
| 다음 ① | TAC(2026 후보)는 GURU suite에서 학습하며, 도메인을 얼마나 자주 뽑을지가 고정되거나 손으로 정해지고 기존 curriculum은 한 도메인 학습이 다른 도메인에 이득인지를 보지 않는다는 점을 ①로 삼습니다. 그대로 두면 수학과 stem이 두 자릿수 배 많아 학습을 지배하므로 도메인마다 1,000개로 자릅니다. Olmo 3은 GURU를 근거로 넓은 혼합이 도메인 전용 혼합보다 낫다고 적습니다 | 2606.25178 Abstract "the training curriculum (how often each domain is sampled) is typically fixed or hand-tuned", §4.1 "without this cap, math and stem dominate training by two orders of magnitude", 2512.13961 §4.5 "(Cheng et al., 2025)" |

### Omni-Thinker (arXiv 2507.14783v3)

| 박자 | 내용 | 원문 근거 |
|---|---|---|
| ① 문제 | 원문은 앞 recipe 한계를 수치로 밝히지 않음. 실제 동기는 RL이 정답을 검증할 수 있는 과제에 맞춰져 있어 general QA·creative writing 같은 open-ended 과제에 쓰기 어렵고, 이진 정답 신호와 주관적 선호 신호를 한 정책에서 함께 최적화하기 어렵다는 점입니다. 관련 연구로는 Qwen3의 4단계 순차와 Command-A의 expert soup을 듭니다 | §1 "most RL methods remain tailored to deterministically verifiable tasks, limiting their utility in open-ended domains", "training LLMs across multiple tasks remains challenging because it requires optimizing for diverse forms of feedback signals", §6 "The Qwen3 model series ... employs a four-stage post-training pipeline" |
| ② 핵심 통찰 | 학습 전에 task 하나씩 학습해 backward transfer(BWT) 행렬을 한 번 재고, 다른 task를 덜 망가뜨리는 task부터 순서를 정하면(구조적 과제 → open-ended 과제) 섞어 학습하거나 merge하는 것보다 망각이 줄어듭니다. 검증 보상 과제는 출력 entropy를 낮추고 writing은 높인다는 관찰이 이 순서를 설명합니다 | §3.2 "ordering tasks by decreasing F_k prioritizes those that exert the least destructive interference on others", §1 "fine-tuning on creative writing tends to increase the model's output entropy, whereas training on verifier-supervised, structured tasks tends to decrease it", §5.3 Figure 2 |
| ④ 근거 | 통제 비교(Qwen2.5-7B-Instruct, 수학 12,000·코드 code-r1-12k·QA 5,500·writing 6,650, Table 1): curriculum 대 joint 대 TIES merge가 수학 평균 60.4 대 54.8 대 54.8, QA 52.2 대 48.8 대 49.8, 코드 35.4 대 32.1 대 34.4, writing 84.2 대 83.0 대 67.5입니다. 초록 기준 joint 대비 6.2%, merge 대비 12.4%입니다. 순서만 바꾼 비교(Table 3)에서 예측 최선 Code→Math→QA→Writing은 QA 52.2, 역순에 가까운 Writing→QA→Math→Code는 QA 22.6입니다 | §5.1 Table 1, Abstract "gains of 6.2% over joint training and 12.4% over model merging", §5.1 "The predicted best curriculum ... is Code → Math → QA → Writing while the worst is Writing → QA → Math → Coding", §5.2 Table 3 |
| ⑤ 남은 한계 | 원문(Limitations)은 더 넓은 task와 도메인에서 시험해야 하고, entropy 논의가 정성적이며, BWT를 순차 curriculum에만 쓰고 섞인 batch의 동적 joint 학습에는 쓰지 못했다고 적습니다. 상수 BWT 가정은 toy 근사라고 밝힙니다(§3.1). 원문 표에서 보이는 한계는 curriculum의 코드 평균 35.4가 코드 단일 RL 36.1보다 낮고, AIME24가 base 18.0보다 낮은 15.3이라는 점입니다. 본문 §5.1은 curriculum 수학 평균을 59.6%로 적지만 Table 1은 60.4입니다 | Limitations "Further work is needed to test this approach across a broader range of tasks", "our discussion on entropy is mostly qualitative", "we fully leverage BWT only for curriculum learning", §3.1 "a toy yet useful approximation", Table 1 |
| 다음 ① | TAC(2026 후보)는 Omni-Thinker가 held-out 평가 probe로 잰 BWT 신호로 분포를 바꾼다고 소개하고, 자기는 추가 rollout이나 probe 없이 학습 gradient에서 전이 신호를 잰다고 대비합니다. To Mix or To Merge는 Omni-Thinker를 인용하지 않고 "mixed와 merge 비교가 없다"고 적습니다(Omni-Thinker가 이미 joint와 TIES merge를 비교함) | 2606.25178 §5 "Omni-Thinker [26] updates its sampling distribution using an accuracy-based backward-transfer signal computed on held-out evaluation probes", "estimated directly from training gradients without additional rollouts or held-out probes" |

### DeepSeek-V3.2 (arXiv 2512.02556v1): ①⑤만, 논문 장은 06-tool-use deck

| 박자 | 내용 | 원문 근거 |
|---|---|---|
| ① 문제 | 혼합 측면에서는 원문이 앞 recipe 한계를 수치나 인용으로 밝히지 않음. "다단계 학습 패러다임에 흔한 catastrophic forgetting"을 피하려고 reasoning·agent·human alignment 학습을 한 RL 단계로 합쳤다고만 적습니다. 서론의 동기는 open-source 모델의 세 결함(vanilla attention의 긴 시퀀스 비효율, post-training 계산 투자 부족, agent 일반화·instruction following 열세)입니다 | §3 Mixed RL Training "circumventing the catastrophic forgetting issues commonly associated with multi-stage training paradigms", §1 "we identify three critical deficiencies" |
| ⑤ 남은 한계 | 원문(§5)은 학습 FLOPs가 적어 세계 지식 폭이 Gemini-3.0-Pro 등에 뒤지고, 같은 품질에 더 긴 생성이 필요해 token 효율이 낮으며, 복잡한 과제 해결이 frontier 모델보다 약하다고 적습니다. 혼합 측면에서는 specialist 증류 데이터로 학습한 모델이 specialist보다 "약간" 낮고 그 차이를 이후 RL이 메운다고만 적고 수치가 없습니다. 비율 비공개: specialist 증류 샘플 수는 적지 않았습니다(agent RL 환경·프롬프트 수만 공개) | §5 "the breadth of world knowledge in DeepSeek-V3.2 still lags behind", "token efficiency remains a challenge", "solving complex tasks is still inferior to frontier models", §3 Specialist Distillation "only marginally below those of domain-specific specialists" |
| 다음 ① | DeepSeek-V4는 V3.2의 파이프라인을 거의 따르되 mixed RL 단계를 on-policy distillation으로 완전히 바꾸고, 10개 넘는 teacher를 쓰며, logits 정렬이 weight merge나 mixed RL에서 흔한 성능 저하를 피한다고 적습니다. MOPD(2026 후보)는 V3.2(Liu et al., 2025)를 Off-Policy Finetune 계열로 인용하고, teacher rollout을 오프라인 SFT하면 exposure bias가 생긴다고 적습니다. 같은 실험에서 Off-Policy Finetune은 SWE headroom의 65%만 메웁니다 | 2606.19348 §5.1 "the mixed Reinforcement Learning (RL) stage was entirely replaced by On-Policy Distillation", §5.1.2 "practically circumventing the performance degradation often encountered in traditional weight-merging or mixed RL techniques", "more than ten teacher models", 2606.30406 §1 "(3) Off-Policy Finetune (Liu et al., 2025) ... induces the canonical exposure bias", §4.2 "closes only 65% on SWE" |

### Nemotron-Cascade (arXiv 2512.13607v2)

| 박자 | 내용 | 원문 근거 |
|---|---|---|
| ① 문제 | 범용 추론 모델의 RL은 도메인마다 응답 길이와 보상 계산이 다릅니다(수학은 빠른 규칙 검증, 코드·SWE는 느린 실행 검증, 정렬·창작은 RM 점수). 이 이질성이 인프라를 복잡하게 하고 학습을 늦추며 curriculum과 하이퍼파라미터 선택을 어렵게 합니다. R1과 Qwen3은 모든 추론 도메인 프롬프트를 섞어 joint RL을 했습니다. 통합 모델은 thinking 모드 성능이 떨어진다는 문제도 있어, Qwen3은 통합 모델로 나왔다가 thinking과 instruct 변형으로 다시 나뉘었습니다 | §1 "involves substantial heterogeneity across different domains, both in response length and reward signal computation", "complicates the RL infrastructure, slows down training", "it was later reverted to separate thinking and instruct variants", "which blend diverse prompt distributions from all (reasoning) domains for joint RL training" |
| ② 핵심 통찰 | RL은 정책이 스스로 경험을 만들어 이전 도메인의 행동도 보상이 있으면 계속 샘플되므로 SFT보다 망각에 강합니다. 그래서 도메인을 섞지 않고 RLHF → IF-RL → Math RL → Code RL → SWE RL로 일반에서 전문 순으로 차례로 학습하면 단계마다 응답 길이·하이퍼파라미터를 맞추면서 앞 단계 성능을 지킬 수 있습니다 | §4.1.1 "In RL, the training data distribution is policy-dependent", "old behaviors are continuously sampled if they remain useful or high-reward", §4.1 "progressively from more general domains towards more specialized ones" |
| ④ 근거 | 통제 비교 없음. 단계 순서를 바꾸거나 같은 데이터를 섞은 joint RL과 비교하지 않았고, 단계마다 체크포인트를 평가한 표(Table 2, 4~8)만 있습니다. Math RL과 Code RL은 다른 도메인 점수를 거의 바꾸지 않았고 SWE RL도 영향이 평가 분산 수준이라고 적습니다. headline은 Nemotron-Cascade-14B-Thinking이 SFT teacher인 DeepSeek-R1-0528보다 LCB v5 77.5 대 74.8, v6 74.6 대 73.3으로 높다는 것입니다(64K 예산). SFT 데이터 수는 공개합니다(general 2.8M, math 2.77M + 1.88M, code 1.42M + 1.39M, science 289K + 345K, tool calling 310K 대화, SWE는 3배 upsample) | §2 "we also perform comprehensive ablations by evaluating the models after each stage", §4.5.3 "Math RL has minimal effect on knowledge reasoning and alignment benchmarks", §4.6.3 "Code RL also has minimal impact on benchmarks from other domains", §4.7.3, Table 1, §3.2 |
| ⑤ 남은 한계 | 원문에 한계 절이 없습니다. 원문 표가 보이는 한계는 단계 간 간섭이 남는다는 점입니다. RLHF 뒤 IFEval이 8B-Thinking 기준 −20.8로 떨어졌고(원문은 RLHF 프롬프트와 IFEval의 의미 중첩, RM 선호와 엄격한 제약의 충돌을 원인으로 듦), 이어진 IF-RL은 IFEval을 +37.8 올리지만 ArenaHard를 −3.6 떨어뜨리며 이 ArenaHard 하락만은 뒤 단계에서 회복되지 않는다고 적습니다. tool calling은 BFCL V3가 8B 64.4, 14B 67.5로 같은 크기 Qwen3(68.1, 70.4)보다 낮습니다 | §4.3.3 "except for IFEval", "the reward model used in RLHF encourages human-preferred response qualities that can conflict with the strict instruction-following constraints", §4.4.3 "most of them (except ArenaHard) are fully recoverable", Table 4, Table 5, Table 1 |
| 다음 ① | Nemotron-Cascade 2는 잘 설계한 Cascade RL도 환경이 늘면 능력 drift를 완전히 없애지 못한다고 적고, IF-RL이 ArenaHard를 떨어뜨린다는 이유로 IF-RL을 첫 단계로 옮깁니다. MOPD(2026 후보)는 Cascade RL(Wang et al., 2026)이 뒤 단계가 진행되며 앞 단계 능력이 줄어든다고 적고, IF → Math → SWE 순서에서 IF는 headroom의 98%, Math는 57%만 메우며 Math가 SWE 단계에서 떨어진다고 보고합니다. Apriel-Reasoner(2026 후보)는 순차 방식이 순서 효과와 망각 관리를 요구한다고 적습니다 | 2603.19220 §4.4 "it does not fully eliminate capability drift as the number of training environments increases", §4.2.2 "IF-RL can negatively impact human alignment capabilities (e.g., ArenaHard)", 2606.30406 §1 "(2) Cascade RL (Wang et al., 2026) ... earlier-stage capabilities may decay", §4.2 "closes 98% of the headroom, but Math (second stage) closes only 57%", 2604.02007 §2 "introduces order effects and requires careful management of catastrophic forgetting" |

### To Mix or To Merge: Toward Multi-Domain RL for LLMs (arXiv 2602.12566v4)

| 박자 | 내용 | 원문 근거 |
|---|---|---|
| ① 문제 | 원문은 앞 recipe 한계를 수치로 밝히지 않음. 실제 동기는 비교의 부재입니다. 최신 모델은 R1·Qwen3처럼 여러 도메인 보상을 동시에 학습하는 mixed RLVR과, GLM-4.5·MiMo-V2-Flash처럼 도메인별 RL 뒤 weight merge나 증류로 합치는 방식으로 갈리는데, 두 방식의 비교와 내부 기제를 공유한 연구가 없었습니다. multi-task RL에서 gradient 간섭이 생길 수 있다는 우려가 배경입니다 | Abstract "most of the works did not provide a detailed comparison and analysis about these paradigms", §1 "multi-task reinforcement learning may encounter gradient interference", §2.1 "DeepSeek-R1 and Qwen3 conduct the mixed multi-task reinforcement learning", "GLM-4.5 and MiMo-V2-Flash conduct the separate domain-specific reinforcement learning and then merge" |
| ② 핵심 통찰 | 같은 SFT 시작점과 같은 도메인 데이터로 mixed RL과 "도메인별 RL 후 merge"를 맞대면 RLVR의 도메인 간 간섭은 작고, 수학·코드·과학 같은 추론 도메인끼리는 서로 돕습니다. 그래서 두 방식의 평균 성능은 비슷하고 선택은 비용과 기존 expert 보유 여부로 정할 수 있습니다 | Abstract "We find the RLVR across domains exhibits small mutual interferences, and reasoning-intensive domains have mutually synergistic effects", §3.6 "we recommend multi-task RLVR training when computational resources are limited", "when existing expert models are available ... separate RLVR training followed by model merging is preferred" |
| ④ 근거 | 통제 비교(Qwen3-4B-Base, Nemotron 3 Nano 공개 데이터 SFT 14,121,873건 1 epoch, RL 수학 22,056·코드 19,169·과학 19,670·IF 16,575·agent 10,229, mixed는 이를 그대로 합침): 9개 benchmark 평균이 RL-Multi 61.18(Table 3 점수로 계산), 최선 weight merge(Ties) 61.00, MT-OPD 61.57입니다(Table 4). RL-Multi(1,000 step)는 10,050.6 GPU 시간으로, 단일 RL 다섯(각 400 step) + MT-OPD 합 17,230.4 GPU 시간의 58.3%입니다. 비슷한 예산(단일 RL 각 200 step 후 merge)에서는 RL-Multi가 평균 61.18 대 57.03으로 4.15점 높습니다(Table 8). AIME'25 문제별로 보면 다른 도메인이 섞여 16문제가 오르고 11문제가 내립니다 | §3.2 Dataset blend, Table 1, Table 2, Table 3, Table 4, §3.2 "with less GPU hours (i.e., 58.3%)", Table 8 "average improvement of 4.15 points", App. C "gains on 16 out of 30 problems", "interference is observed on 11 problems" |
| ⑤ 남은 한계 | 원문에 한계 절이 없습니다. 원문은 RL-Multi가 성능은 비슷해도 과정 기반 자기 검증 능력이 무너진다고 적습니다(과정 검증 평균 RL-Multi 58.1, weight merge 82.3, MT-OPD 81.0). 다른 도메인 단독 학습은 agent(BFCL) 성능을 올리지 못하고, policy neighborhood의 임계값 ε는 후속 탐색이 필요하며, SFT 단계가 상승 효과의 크기에 영향을 줄 수 있다고 적습니다(App. D). 원문 구성에서 보이는 한계는 4B 모델 하나, 다섯 도메인, 균등 혼합 하나만 봤다는 점입니다 | §3.5 Finding 3 "the average process verification score of RL-Multi collapses to 58.1", Table 7, §3.2 "the other four domains can not improve the agent performance", §3.3 "it requires future exploration", App. D "the SFT stage may influence the extent of cross-domain synergy" |
| 다음 ① | Fusion Paradigms(2026 후보)는 이 논문(Wang et al., 2026)을 "focused setting"의 mixed RLVR 대 사후 fusion 비교로 인용하고, 세 패러다임(Merge, Mix RL, MOPD)을 한 틀에서 비교한 연구는 없다고 적습니다. 다만 이 논문은 v1부터 MT-OPD를 비교군에 넣었으므로 그 서술은 원문과 어긋납니다. Fusion Paradigms는 Mix RL이 도메인 혼합 비율에 의존한다는 점을 새로 짚습니다 | 2608.27409 §2 "A closely related study by Wang et al. (2026) compares mixed multi-domain RLVR with post-hoc fusion across multiple domains in a focused setting", §1 "none has evaluated all three under a common framework", Abstract "Mix RL depends on domain mixture proportions", 2602.12566v1 §3.2 "The multi-teacher on-policy distillation is as effective as the direct weight merging methods" |

### Nemotron-Cascade 2 (arXiv 2603.19220v2)

| 박자 | 내용 | 원문 근거 |
|---|---|---|
| ① 문제 | 잘 설계한 Cascade RL도 학습 환경이 늘면 능력 drift를 완전히 없애지 못했습니다. 단계마다 trade-off가 달라, 어떤 RLVR은 entropy를 낮추고 추론 흔적을 짧게 해 수학을 해치고, RLHF 쪽 최적화는 instruction following과 일부 맞바꿉니다. Nemotron-Cascade 1에서는 IF-RL이 ArenaHard를 떨어뜨렸습니다(8B-Thinking 89.9 → 86.3). SFT 품질과 RL 환경 복잡도가 바뀌어 1의 순서를 그대로 쓸 수도 없었습니다 | §4.4 "it does not fully eliminate capability drift as the number of training environments increases", "certain RLVR training often reduces model entropy and shortens reasoning traces, thus can negatively impact mathematical reasoning performance", §4.2.2 "IF-RL can negatively impact human alignment capabilities (e.g., ArenaHard)", §4.1.1, 2512.13607 Table 5 |
| ② 핵심 통찰 | cascade 중간에 도메인별로 가장 강한 중간 체크포인트를 teacher로 삼아 multi-domain on-policy distillation(MOPD)을 넣으면, 같은 SFT에서 나와 tokenizer가 같은 teacher들의 token 단위 밀집 신호로 앞 단계에서 퇴화한 능력을 빠르게 되찾습니다. 응답 길이와 검증 비용이 비슷하고 서로 충돌하지 않는 도메인은 한 multi-domain RL 단계로 묶습니다 | Abstract "multi-domain on-policy distillation from the strongest intermediate teacher models for each domain throughout the Cascade RL process, allowing us to efficiently recover benchmark regressions", §4.4 "they share the same tokenizer and vocabulary as the student", "a dense token-level training advantage", §4.3 "the response lengths and verification times of these datasets are similar" |
| ④ 근거 | 통제 비교(같은 초기 체크포인트): 수학만 학습할 때 GRPO는 AIME25 89.9 → 91.0(25 step), MOPD는 30 step 안에 92.0으로 teacher 수준을 회복합니다(Figure 3c). ArenaHard v2에서 MOPD 52 step이 Hard Prompt 85.5, Creative Writing 71.0이고 RLHF는 160 step에 80.7, 71.2입니다(Table 3). multi-domain RL 단계는 STEM MCQA 약 55%, agentic tool calling 약 30%, structured output 약 15%를 약 70 step 학습하고, 섞어도 benchmark 하락이 없었다고 적습니다(수치 표 없음). MOPD teacher는 주 실험에서 3개(수학은 초기 SFT, RLHF 체크포인트, IF-RL + multi-domain RL 뒤 체크포인트)입니다. headline은 같은 base인 Nemotron-3-Nano 대비 거의 모든 benchmark 우위(IFBench 82.9 대 71.5, LCB v6 87.2 대 68.3)와 IMO·IOI·ICPC WF 2025 금메달 수준이지만, SFT와 파이프라인이 모두 달라 통제 비교는 아닙니다 | §4.4 Training efficiency advantage, Figure 3(c), Table 3, §4.3 "approximately 55% MCQA, 30% agentic tool calling ... and 15% structured output", "we do not observe performance degradation", §4.4 Hyperparameters "we use three domain teachers", §2 Table 1, Table 2 |
| ⑤ 남은 한계 | 원문에 한계 절이 없습니다. 원문(§2)은 knowledge 집약·agentic benchmark에서 Qwen3.5-35B-A3B에 뒤진다고 적고(MMLU-Pro 79.8 대 85.3, τ²-Bench 58.9 대 81.2, Terminal Bench 2.0 21.1 대 40.5, SWE Verified 50.2 대 69.2), 더 강한 사전학습과 agentic RL을 후속 과제로 듭니다. 순서는 "보편 상수가 아니다"라고 쓰고 경험칙으로만 정하며 단계 제거·순서 교체 실험이 없습니다 | §2 "It underperforms Qwen3.5-35B-A3B on knowledge-intensive and agentic benchmarks", Table 1, §4.1.1 "The optimal ordering of stages within a Cascade RL pipeline is not a universal constant", "Rule of thumb" |
| 다음 ① | 근거 없음. 이번에 연 2026 후보(MOPD, TAC, Fusion Paradigms, Apriel-Reasoner, OSOL) 중 Nemotron-Cascade 2의 한계를 ①로 삼은 원문은 찾지 못했습니다. Apriel-Reasoner가 인용하는 Nemotron-Cascade는 1편(2512.13607)입니다 | 2604.02007 References "Nemotron-cascade: scaling cascaded reinforcement learning ... arXiv:2512.13607" |

## 2. 계보 연결 설계

### 갈래

| 갈래 | 논문(시간순) | 이 갈래가 경쟁한 것 |
|---|---|---|
| SFT skill별 혼합 | Tulu 3(2024-11) | 어떤 소스를 얼마나 넣을지를 skill별 평가와 소스 제거 실험으로 정하는가 |
| 단계 순서 | DeepSeek-R1(2025-01) → Qwen3(2025-05) → Nemotron-Cascade(2025-12) | 추론과 일반 능력, thinking과 non-thinking을 어느 단계에 어떤 순서로 넣는가, 섞는가 도메인별로 차례로 하는가 |
| multi-domain RL 혼합과 전이 측정 | AceReason-Nemotron(2025-05) ⇢ GURU(2025-06), Omni-Thinker(2025-07) | 한 도메인 RL이 다른 도메인에 주는 전이·간섭을 무엇으로 재고, 그 측정으로 순서나 구성을 정하는가 |
| 통합 방식 | DeepSeek-V3.2(2025-12), To Mix or To Merge(2026-02), Nemotron-Cascade 2(2026-03) | 도메인 능력을 한 모델에 넣을 때 mixed RL, specialist 후 merge·증류, cascade 안 MOPD 중 무엇을 택하는가 |

Tulu 3 갈래는 핵심 논문 안에서 이어지는 화살표가 없습니다. R1은 Tulu 3을 인용하지 않고, 출발점이 R1-Zero라는 자기 실험이므로 R1 노드에는 "출처: R1-Zero(외부 사건, 추론 모델 등장)" 라벨을 답니다. Tulu 3은 채택 장의 Olmo 3으로 점선을 냅니다. 전이 측정 갈래의 세 편은 서로 인용하지 않습니다(GURU는 AceReason을, Omni-Thinker는 GURU·AceReason을 인용하지 않음). 같은 띠에 시간순으로 두고 AceReason ⇢ GURU만 점선으로 잇습니다. AceReason은 단계 순서 갈래의 Nemotron-Cascade로 실선을 냅니다. 통합 방식 갈래의 DeepSeek-V3.2와 To Mix or To Merge는 서로 인용하지 않고, Nemotron-Cascade 2는 V3.2를 SFT 데이터 생성기와 금메달 비교 대상으로만 인용합니다. 그래서 통합 방식 갈래 안에는 화살표가 없고, 세 노드가 각각 다른 갈래에서 화살표를 받습니다(R1 ⇢ V3.2, R1·Qwen3 → To Mix or To Merge, Nemotron-Cascade → Nemotron-Cascade 2). 요청 예시의 "단계 순서: DeepSeek-R1 → Qwen3 → Nemotron-Cascade"에서 R1 → Qwen3은 부분 연결입니다.

### 화살표

판정 기준은 뒤 논문의 원문 ①이 앞 논문의 ⑤를 이어받는지입니다. "원문 인용"은 뒤 논문이 앞 논문을 본문에서 인용하는지입니다. 핵심 논문 사이에 연결 3개, 부분 연결 3개, 점선 3개로 9개를 그립니다.

| # | 화살표 | 판정 | 원문 인용 | 뒤 논문 ①의 실제 출처 | 제안 라벨 |
|---|---|---|---|---|---|
| 1 | DeepSeek-R1 → Qwen3 | 부분 연결 | 있음(§1 추론 모델 예, Table 11 비교 대상) | Qwen3 ①은 자기 모델 분리(Qwen2.5 ↔ QwQ 전환)입니다. R1 ⑤의 "추론 모델이 일반 과제(function calling, multi-turn, JSON)에서 V3보다 약함"과 같은 문제(추론 모델과 일반 모델이 따로 있음)이지만 Qwen3은 R1을 그 근거로 들지 않습니다. 화면에 출처를 "Qwen 자체 모델 분리"로 밝힙니다 | "추론 모델과 일반 모델이 따로 · Qwen2.5 ↔ QwQ 전환" |
| 2 | DeepSeek-R1 → AceReason-Nemotron | 부분 연결 | 있음(Abstract, §1) | AceReason ①은 R1의 한계 절이 아니라 R1 보고서의 recipe 생략과 R1의 결론("작은 모델은 RL보다 증류")에서 옵니다. 수학 → 코드 순서 자체는 코드 검증 시간이라는 효율 동기입니다 | "R1: 데이터·RL recipe 비공개, 작은 모델은 증류 권장" |
| 3 | Qwen3 → Nemotron-Cascade | 연결 | 있음(§1) | Nemotron-Cascade ①이 Qwen3 ⑤(Fusion·General RL 뒤 thinking 모드 하락, 통합 모델이 전용 모델보다 약함)를 그대로 받고, Qwen3이 thinking·instruct로 다시 나뉜 사건을 근거로 듭니다 | "통합 모델의 thinking 점수 하락 · Qwen3-32B AIME'24 83.8 → 81.4" |
| 4 | AceReason-Nemotron → Nemotron-Cascade | 연결 | 있음(§1 "our previous study", §4.5~4.6) | Nemotron-Cascade가 AceReason의 수학 → 코드 순차를 이어받아 더 많은 도메인으로 넓히고, AceReason ⑤(두 도메인뿐)를 도메인 이질성 문제로 다시 씁니다 | "수학 → 코드 두 단계뿐 · 도메인마다 응답 길이·검증 시간이 다름" |
| 5 | Nemotron-Cascade → Nemotron-Cascade 2 | 연결 | 있음(§1, §4.1.1, §4.2.2) | Nemotron-Cascade 2 ①이 1의 ⑤(IF-RL 뒤 ArenaHard 하락이 회복되지 않음, 단계 간 drift)를 받아 IF-RL을 맨 앞으로 옮기고 MOPD를 넣습니다 | "IF-RL이 ArenaHard를 깎고 회복 안 됨 · 8B-Thinking 89.9 → 86.3" |
| 6 | DeepSeek-R1·Qwen3 → To Mix or To Merge | 부분 연결 | 있음(§1, §2.1, R1·Qwen3을 mixed RL 대표로) | To Mix or To Merge ①은 R1·Qwen3의 한계가 아니라 mixed와 분리 후 merge(GLM-4.5, MiMo-V2-Flash) 사이 비교가 없다는 공백입니다. 화면에 "출처: 두 패러다임의 비교 부재"를 밝힙니다 | "섞을까 따로 학습 후 합칠까 · 비교 없음" |
| 7 | DeepSeek-R1 ⇢ DeepSeek-V3.2 | 점선(같은 조직) | 있음(DeepSeek-AI 2025를 GRPO 출처로) | V3.2 ①은 "다단계 학습에 흔한 망각"을 수치·인용 없이 적습니다. R1의 4단계 구조가 그 다단계의 예로 읽히지만 원문이 R1을 지목하지 않습니다 | "다단계 학습의 망각 (원문 수치 없음)" |
| 8 | AceReason-Nemotron ⇢ GURU | 점선(병행) | 없음 | GURU ①은 분야 전체가 수학·코드에 편중됐다는 관찰입니다. AceReason은 그 편중의 한 예이지만 GURU가 인용하지 않습니다 | "수학·코드 편중 (인용 없음)" |
| 9 | Omni-Thinker ⇢ To Mix or To Merge | 점선(같은 질문) | 없음 | 두 논문 모두 joint 학습과 merge를 같은 조건에서 비교합니다. To Mix or To Merge는 Omni-Thinker를 인용하지 않고 비교가 없다고 적습니다 | "joint 대 merge, 같은 질문 · 인용 없음" |

2026 후보로 나가는 화살표 6개는 계보도 오른쪽 끝의 점선 상자로 모아 "남은 문제" 장에 둡니다.

| # | 화살표 | 판정 | 원문 인용 | 뒤 논문 ①의 실제 출처 | 제안 라벨 |
|---|---|---|---|---|---|
| 10 | Nemotron-Cascade → MOPD | 연결 | 있음(§1 Cascade RL = Wang et al. 2026, 2512.13607) | 앞 단계 능력이 뒤 단계에서 줄어든다는 Cascade ⑤를 같은 Qwen3-30B-A3B 실험으로 수치화합니다 | "앞 단계 능력 감쇠 · IF → Math → SWE에서 Math headroom 57%" |
| 11 | DeepSeek-V3.2 → MOPD | 부분 연결 | 있음(§1 Off-Policy Finetune = Liu et al. 2025) | V3.2 ⑤는 증류 데이터의 격차를 "약간"으로만 적었고, MOPD가 오프라인 증류를 exposure bias로 다시 규정합니다 | "오프라인 증류의 exposure bias · SWE headroom 65%" |
| 12 | DeepSeek-V3.2 → DeepSeek-V4 | 연결(채택 장) | 있음(§5.1) | 같은 파이프라인에서 mixed RL만 OPD로 바꿉니다 | "mixed RL 단계를 OPD로 교체 · teacher 10개 넘음" |
| 13 | GURU → TAC | 연결 | 있음(§1, §4.1, GURU suite 사용) | GURU ⑤(균등 혼합 하나, 정교한 균형 전략 필요)를 받아 학습 중 도메인 샘플링을 정합니다 | "균등 혼합은 고정 · 전이를 보지 않음" |
| 14 | Omni-Thinker → TAC | 부분 연결 | 있음(§5 관련 연구) | TAC는 Omni-Thinker의 held-out probe 의존을 차이로 들 뿐 그 한계를 ①로 세우지 않습니다 | "BWT는 held-out probe가 필요" |
| 15 | To Mix or To Merge → Fusion Paradigms | 부분 연결 | 있음(§1, §2 Wang et al. 2026) | Fusion Paradigms는 "세 패러다임을 한 틀에서 비교한 연구가 없다"를 ①로 들지만 To Mix or To Merge v1부터 MT-OPD가 있어 출처 서술이 부정확합니다. 실제로 새로 짚은 것은 Mix RL의 비율 의존입니다 | "Mix RL은 도메인 비율에 의존 · 평균 차 ≤ 1.4점, 단일 benchmark 8.6점" |

## 3. 통념을 뒤집은 논문

### To Mix or To Merge, 섞어도 merge·증류와 평균이 같다: 단독 장 추천

- 통념: 여러 도메인 RL 데이터를 한 번에 섞으면 gradient 간섭이 생기므로 도메인별로 따로 학습한 뒤 합치는 편이 낫다(원문 §1 "multi-task reinforcement learning may encounter gradient interference").
- 반례(원문): 같은 Qwen3-4B SFT 시작점과 같은 RL 데이터에서 9개 benchmark 평균이 mixed RL 61.18, Ties merge 61.00, MT-OPD 61.57로 최대 0.57점 차이이고, mixed RL은 GPU 시간이 58.3%입니다(Table 3, 4, 2). 같은 예산이면 mixed RL이 4.15점 높습니다(Table 8).
- 보조 근거: Fusion Paradigms(2026 후보)는 4B·8B 두 backbone에서 Merge, Mix RL, MOPD 평균 차이가 최대 1.4점이라고 독립적으로 보고합니다(2608.27409 Abstract, Table 1).
- 조건과 단서: 4B 한 모델, 다섯 도메인, 균등 혼합입니다. mixed RL은 과정 기반 자기 검증이 58.1로 무너집니다(Table 7). Fusion Paradigms에서는 단일 benchmark 차이가 8.6점까지 납니다.
- 제목 제안: "통념: 섞으면 도메인끼리 간섭 → To Mix or To Merge: 같은 SFT·데이터에서 mixed RL·merge·MT-OPD 평균 차 0.6점, GPU 58%"
- 함의 줄: 평균만 보면 선택은 비용과 expert 보유 여부로 정하고, 특정 benchmark나 자기 검증이 중요하면 merge·MOPD를 고릅니다.

### AceReason-Nemotron, 수학 RL만 해도 코드가 오른다: 단독 장 추천

- 통념: 한 도메인만 학습하면 다른 도메인은 그대로이거나 망각된다. 원문은 이 통념을 도메인 SFT의 catastrophic forgetting으로 듭니다(§1).
- 반례(원문): 같은 R1-Distill-Qwen 시작점에서 수학 전용 RL이 LiveCodeBench v5를 7B 37.6 → 44.4(+6.8), 14B 53.1 → 58.6(Table 4, Table 1의 14B 최종 58.9는 +5.8)으로 올립니다. 이어 한 코드 RL은 AIME를 ±1점 안에서 유지합니다(Table 4).
- 조건과 단서: 시작 모델이 이미 코드 추론을 증류받은 R1-Distill입니다. Nemotron-Cascade는 시작 모델이 강하면 수학 RL의 코드 상승이 이만큼 크지 않았다고 적고(2512.13607 §4.5.3), GURU는 LiveCodeBench 같은 어려운 과제는 교차 도메인 이득이 작다고 적습니다(2506.14965 §3.1). joint RL과 역순 비교는 없습니다.
- 제목 제안: "통념: 수학만 학습하면 코드는 그대로 → AceReason: 증류 모델에서 수학 RL만으로 LCB +6.8(7B)"
- 함의 줄: 검증이 빠른 수학 RL을 먼저 두면 코드 RL의 출발점이 좋아지므로 순서를 verifier 비용으로 정할 수 있습니다.

### GURU, 도메인 간 전이는 비대칭이다: 조건부

- 통념: RL은 사전학습에 있던 지식을 끌어낼 뿐이라 어느 도메인으로 학습해도 추론이 비슷하게 오른다(원문 §1이 인용한 앞 연구의 주장).
- 반례(원문): 사전학습 노출이 많은 Math·Code·Science는 다른 도메인 RL로도 오르지만 Logic·Simulation·Tabular는 in-domain 데이터가 있어야 오릅니다(§3.1, Figure 3·8). 균등 혼합은 단일 도메인 학습과 같거나 높습니다.
- 조건부 이유: 교차 행렬이 열마다 min-max 정규화한 그림이라 칸별 수치를 화면에 옮기기 어렵고, 화면에 쓸 수 있는 수치는 난이도 실험(Table 2)뿐입니다. 정규화 그림을 그대로 쓰는 것을 받아들이면 단독 장을 줍니다. 아니면 GURU 구축 장 안에 한 줄로 둡니다.
- 제목 제안: "통념: RL은 어느 도메인으로든 추론을 끌어냄 → GURU: Logic·Simulation·Tabular는 자기 데이터가 있어야 오름"

### Nemotron-Cascade, 도메인별 순차 RL은 망각이 작다: 조건부

- 통념: 도메인을 차례로 학습하면 앞 도메인을 잊는다(원문 §4.1.1이 SFT의 일반적 문제로 서술).
- 반례(원문): Math RL·Code RL·SWE RL 뒤 다른 도메인 점수 변화가 평가 분산 수준입니다(§4.5.3, §4.6.3, §4.7.3).
- 조건부 이유: 통제 비교가 없고(순서 교체·joint 비교 없음), 자기 표에서도 RLHF 뒤 IFEval −20.8, IF-RL 뒤 ArenaHard −3.6이 남습니다. 후속 MOPD는 같은 방식이 Math headroom의 57%만 메운다고 반박하고(2606.30406 §4.2), Nemotron-Cascade 2도 drift가 남는다고 인정합니다. 반례와 재반례를 한 장에 함께 보일 때만 단독 장을 줍니다.
- 제목 제안: "통념: 순차 학습은 앞 도메인을 잊음 → Nemotron-Cascade: RL 순차는 대체로 유지, 단 IF ↔ 정렬은 충돌"

### 후보에서 뺀 것

- Omni-Thinker의 "순서가 결과를 바꾼다"(QA 52.2 대 22.6)는 통념(섞으면 된다)을 정면으로 뒤집기보다 순서 효과를 측정한 것이라 논문 장 안에서 다룹니다.
- Qwen3의 "증류가 RL보다 낫다"(AIME'24 74.4 대 67.6, GPU 1/10)는 혼합이 아니라 소형 모델 학습법이라 이 deck의 범위 밖입니다.
- DeepSeek-V3.2의 "한 단계 mixed RL이 망각을 피한다"는 원문에 수치 근거가 없고 주 deck이 06입니다.

## 4. 조사 파일과 어긋난 서술

줄 번호는 [research/17-mixture.md](../../research/17-mixture.md) 기준입니다. 13곳 중 원문과 다름 7곳, 원문에 있는데 미확인이거나 빠뜨림 5곳, 원문 근거를 찾지 못함 1곳입니다.

| # | 줄 | 조사 파일 서술 | 원문 | 분류 |
|---|---|---|---|---|
| 1 | 29 | Tulu 3 "공개 SFT mix는 데이터셋을 무비판적으로 합쳤음" | 원문은 Tulu 2·Zephyr가 단순하고 싼 파이프라인에 기대 MATH·IFEval·GSM8K에서 뒤처졌다고 적습니다. "무비판적으로 합쳤다"는 서술은 없습니다(2411.15124 §1, §2, Table 9) | 원문과 다름 |
| 2 | 30 | DeepSeek-R1 "단일 SFT 후 RL 구조는 reasoning과 일반 능력을 함께 다루지 못했음" | 원문 ①은 SFT 없이 RL만 한 R1-Zero의 가독성·언어 혼합(v1)과 추론 편중으로 writing·open QA가 약함(v2)입니다(2501.12948v1 §1, v2 §1) | 원문과 다름 |
| 3 | 31 | Qwen3 "R1식 파이프라인은 thinking 전용 모델을 만들었음" | Qwen3은 Qwen2.5와 QwQ를 오가야 하는 자기 모델 분리를 동기로 들고 R1을 그렇게 지목하지 않습니다(2505.09388 §1) | 원문과 다름 |
| 4 | 34 | Omni-Thinker "joint 학습과 merge만 비교되던 상황" | 원문 ①은 RL이 검증 가능한 과제에 맞춰져 open-ended 과제에 쓰기 어렵다는 점입니다. "joint와 merge만 비교됐다"는 서술은 없습니다(2507.14783v3 §1) | 원문과 다름 |
| 5 | 37, 90 | To Mix or To Merge "mixed가 GPU 시간 63.7%만 쓰며", "다섯 단일 도메인 RL 합계(15,778.5)의 63.7%" | 원문 수치는 58.3%이고 분모는 단일 RL 다섯 + MT-OPD(17,230.4)입니다. 63.7%는 조사 파일의 계산값이며 원문에 없습니다(2602.12566v4 §1, §3.2, §4, Table 2) | 원문과 다름 |
| 6 | 89 | "최신판 v4는 ... multi-teacher OPD를 비교군에 추가했습니다" | v1(2026-02-13)에 이미 MT-OPD가 있습니다(v1 §3.2 "The multi-teacher on-policy distillation is as effective as the direct weight merging methods") | 원문과 다름 |
| 7 | 70 | "GURU의 6개 도메인 구성이 TAC의 실험 suite로 그대로 쓰입니다" | TAC는 stem 소스를 WebInstruct에서 OpenScienceReasoning-2로 바꾸고 도메인마다 1,000개로 자릅니다(2606.25178 §4.1, App. B.1) | 원문과 다름 |
| 8 | 32, 144 | AceReason-Nemotron 규모 "미확인", 미확인 항목 5 | 원문은 수학 약 49,000문제, 코드 8,520문제를 밝힙니다(2505.16400 §3.2.1, §3.3.1) | 원문에 있는데 미확인 |
| 9 | 47, 141 | Tulu 3 Table 10을 "vault 노트 기준"으로만 기술, 미확인 항목 2 | 원문 Table 10에 수치가 있습니다(수학 제거 GSM8K 76.2 → 64.1, Persona 제거 IFEval 72.8 → 53.6 등). 원문 수치는 Persona 제거 시 GSM8K가 76.8로 오히려 높아, 본문의 "GSM8K ... drop after removing our Persona datasets"와 표가 어긋납니다(2411.15124 §4.2) | 원문에 있는데 미확인 |
| 10 | 145 | "33.2%는 v2·v4 본문 어디에서도 찾지 못해 쓰지 않았습니다" | 33.2%는 v1의 수치입니다(v1 §1 "with only 33.2% GPU hours", §3.2). v4에서 58.3%로 바뀌었으므로 판본 차이로 적어야 합니다 | 원문에 있는데 미확인 |
| 11 | 53 | R1 상세: v1·v2의 "약 60만 + 약 20만"만 기술 | v2는 SFT 도메인별 샘플 수(Table 5: Math 395,285, Code 211,129, STEM 10,124, Logic 10,395, General 177,812, 합 804,745)와 RL 프롬프트 수(Table 4)를 공개하고, 비추론 데이터에 SWE 데이터를 더했다고 적습니다. 일반 데이터를 두 번째 RL의 마지막 400 step에만 넣었다는 순서 정보도 있습니다(v2 B.3, §3.2.2) | 빠뜨림 |
| 12 | 33, 69 | GURU 발견: 전이 비대칭과 난이도만 기술 | 원문은 균등 혼합(18K)이 단일 도메인 학습과 같거나 높다고 적습니다. 혼합 deck의 핵심 근거인데 빠졌습니다(2506.14965 §3.1 "Mixed-domain training matches or exceeds single-domain performance") | 빠뜨림 |
| 13 | 6 | "도메인 간 전이가 비대칭이라는 측정 결과(GURU)가 그 논쟁의 근거가 되었습니다" | mixed 대 순차 논쟁의 당사자인 DeepSeek-V3.2, Nemotron-Cascade, Nemotron-Cascade 2, To Mix or To Merge 본문은 GURU를 인용하지 않습니다. GURU를 근거로 쓴 원문은 Olmo 3과 TAC입니다 | 원문 근거를 찾지 못함 |

2차 조사 때 고친 항목의 재확인 결과입니다.

- DeepSeek-V4 arXiv ID(142줄, 164줄): 2606.19348의 HTML 제목이 "DeepSeek-V4: Towards Highly Efficient Million-Token Context Intelligence"이고 abs 페이지 제출 이력은 v1 하나(26 Apr 2026)입니다. ID와 게재일이 맞고, 연월 불일치의 원인은 여전히 확인하지 못했습니다. 130줄의 "mixed RL stage was entirely replaced by On-Policy Distillation"(§5.1)과 "more than ten teacher models"(§5.1.2)는 원문과 맞습니다.
- To Mix or To Merge v4 수치(89~90줄): v4 제출일 2026-09-07, AIME'24 Ties 81.15 대 RL-Multi 81.20, Table 4 평균 Ties 61.00·MT-OPD 61.57, RL-Multi 9개 평균 61.18, GPU 시간 15,778.5와 10,050.6은 모두 원문과 맞습니다. 63.7%와 "v4가 MT-OPD 추가"는 위 5·6번입니다.
- R1 "four stages"(53줄): v1 §2.3 "The pipeline consists of four stages"가 맞고, v2(2026-01-04)는 Figure 2 "The multi-stage pipeline"과 Dev1·Dev2·Dev3로 다시 서술합니다. v2 본문에는 "four stages"가 없습니다.
- TAC(102줄): "math ... ranks among the least transferable in our suite"(§1)와 "math and codegen as the least transferable domains"(§4.2)가 있어 서술이 맞습니다. advantage(학습 가능성)와 투영 gradient cosine(전이 가능성)을 섞는 bandit이라는 설명도 맞습니다.

함께 확인한 나머지 서술(원문과 맞음): Tulu 3 RLVR 데이터와 8-gram decontamination(48줄), Qwen3 4단계·3,995 쌍·"over 20 distinct tasks"·trade-off(57~59줄), AceReason +6.8%/+5.8%와 verifier 비용 근거(62~63줄), GURU 92K·6도메인·난이도 결과(33, 67~69줄), Omni-Thinker 순서와 v3 6.2%·12.4%, v2 5.2%·9.1%(73~74줄), DeepSeek-V3.2 인용문과 agent 수치(78~79줄), Nemotron-Cascade 순서·인용문·SFT 수치·LCB 결과(83~85줄), Nemotron-Cascade 2 순서·55/30/15·teacher 3개(94~95줄), Apriel-Reasoner completed-rollout 비율(101줄), MOPD 98%·57%·MiMo-V2-Flash(103줄), Fusion Paradigms 1.4점·8.6점(104줄), OSOL 0.4822(105줄), Olmo 3 "three-stage"·IFEval 단독 RL의 AlpacaEval 하락(126줄), Nemotron 3 Nano "simultaneously"·"un-recoverable degradation"(127줄), GLM-5 cross-stage distillation(131줄).

## 5. 장 구성 제안

### 변화 장 대신 "혼합 도식 장"

이 deck의 논문은 데이터 샘플이 아니라 혼합의 모양을 바꿉니다. 그래서 변화 장의 샘플 자리에 혼합 도식을 놓는 "혼합 도식 장"을 씁니다. 배치는 변화 장과 같습니다. 왼쪽에 앞 recipe의 도식, 가운데에 바뀐 것 하나와 라벨, 오른쪽(초록 테두리)에 이 recipe의 도식을 같은 가로선에 두고 steps로 보입니다. 도식은 네 종류로 고정합니다.

- 비율 막대: 한 단계 안에서 도메인별 샘플 비율을 가로 누적 막대로 보입니다(Tulu 3 SFT mix, R1 v2 SFT Table 5, Cascade 2 multi-domain RL 55/30/15, To Mix or To Merge SFT Table 1).
- 단계 띠: 단계를 왼쪽에서 오른쪽으로 칸으로 잇고 칸마다 도메인 색을 칠합니다(R1, Qwen3, AceReason, Nemotron-Cascade, Nemotron-Cascade 2).
- 통합 구조도: specialist와 최종 모델을 상자로, 합치는 방법(mixed RL, merge, OPD)을 화살표로 보입니다(DeepSeek-V3.2 노드 설명, To Mix or To Merge, Nemotron-Cascade 2의 MOPD).
- 전이 행렬: 행은 학습 도메인, 열은 평가 도메인인 격자입니다(GURU, Omni-Thinker의 BWT).

구축 장은 그대로 두고 제목을 "막힌 점 → 바꾼 것 → 통제 비교 결과"로 씁니다. 통제 비교가 없는 논문(R1, Qwen3, Nemotron-Cascade)은 구축 장 제목 끝에 "통제 비교 없음, 단계별 체크포인트"를 넣고 단계별 점수 변화를 작은 선 그래프로 둡니다. 축 띠의 짧은 이름은 조사 파일 축 6개를 통합·순서·비율·전이·소스·모드로 고정합니다.

### 장 목록

| 순서 | 장 | 화면에 둘 핵심 |
|---|---|---|
| 1 | 표지 | |
| 2 | 결론 | 2024 SFT skill별 소스 제거로 mix 결정(Tulu 3) → 2025 상반기 "추론 RL 먼저, 일반 나중" 단계 순서(R1, Qwen3)와 수학 → 코드 순차 RL(AceReason) → 2025 하반기 전이 측정(GURU, Omni-Thinker)과 섞을지 차례로 할지의 갈림(V3.2, Nemotron-Cascade) → 2026 mixed·merge·MOPD 평균 차이는 작고(To Mix or To Merge) specialist + OPD로 수렴(Cascade 2, V4) |
| 3~5 | 동기 3장 | 어려움마다 한 장. 비율: 소스 하나를 넣으면 다른 skill이 흔들림(→ Tulu 3, GURU). 순서: 뒤 단계가 앞 단계를 지움(→ R1, Qwen3, AceReason, Nemotron-Cascade, Omni-Thinker). 통합: 따로 학습하면 합치는 비용, 섞으면 간섭(→ V3.2, To Mix or To Merge, Cascade 2) |
| 6 | 계보도 | 2절의 네 갈래와 화살표 9개, R1 노드 출처 라벨(R1-Zero), Tulu 3 노드 "핵심 논문 내 후속 없음, Olmo 3로", 전이 측정 갈래의 "서로 인용 없음", 오른쪽 끝 후보 점선 상자(MOPD, TAC, Fusion Paradigms, V4) |
| 7~8 | 차별점 축 2장 | 구조 쪽(통합, 순서, 모드), 데이터 쪽(비율, 전이, 소스) |
| 9 | Tulu 3 혼합 도식 장 | Tulu 2 SFT mix 막대 → skill별 mix를 합치고 소스 단위로 더하고 뺌 → Tulu 3 SFT mix 막대(19개 소스). Tulu 2 mix의 소스별 수치는 Tulu 2 원문으로 따로 확인해야 하며 이번에는 판정하지 않았습니다 |
| 10 | Tulu 3 소스 제거 장 | Table 10 막대: 수학 제거 GSM8K 76.2 → 64.1, Persona 제거 IFEval 72.8 → 53.6, Safety 제거 safety만 93.1 → 74.7. 함의 줄 "skill별 데이터는 그 skill만 올리고 safety는 다른 skill과 독립" |
| 11 | Tulu 3 구축 장 | "Tulu 2 mix는 MATH·IFEval 열세 → skill별 평가로 소스 선택 + SFT → DPO → RLVR → 통제 비교: 소스 제거 시 해당 skill만 하락" · 평균 48.3 → 60.1, RLVR 29,946 프롬프트 · ⑤ IFEval-OOD 과적합, RLVR 두 도메인·과최적화 |
| 12 | DeepSeek-R1 혼합 도식 장 | 단계 띠: R1-Zero(RL 한 칸) → 추론 RL 결과를 rejection sampling해 일반 데이터와 섞어 SFT 재시작 → 4단계 띠. 출처 라벨 "R1-Zero: 가독성·언어 혼합, IF-Eval 46.6" |
| 13 | DeepSeek-R1 구축 장 | "추론 편중 → 추론 60만 + 비추론 20만 SFT와 혼합 RL → 통제 비교 없음, 단계별: Dev1 AIME 59.0, 최종 AlpacaEval 87.6" · v2 Table 5 비율 막대 · ⑤ function calling·multi-turn·JSON이 V3 미만 |
| 14 | Qwen3 혼합 도식 장 | 단계 띠: Qwen2.5와 QwQ 두 모델 → thinking 모델 위에 non-thinking 데이터를 섞은 SFT와 /think·/no_think → 4단계 띠 한 모델 |
| 15 | Qwen3 구축 장 | "모델 분리 → Thinking Mode Fusion + 20여 task General RL → 통제 비교 없음, 단계별: ThinkFollow 98.9, thinking AIME'24 83.8 → 81.4" · 비율 비공개 · ⑤ trade-off를 받아들임 |
| 16 | AceReason 혼합 도식 장 | 단계 띠: R1-Distill(SFT만) → 수학 RL → 코드 RL(→ 수학 RL) · 출처 라벨 "R1: 작은 모델은 증류 권장" |
| 17 | AceReason 구축 장 | "순서 근거 없음 → 검증 빠른 수학 먼저 → 통제 비교: 수학 RL만으로 LCB v5 +6.8(7B), 코드 RL 뒤 AIME ±1" · 수학 49K, 코드 8,520 · ⑤ joint·역순 비교 없음 |
| 18 | 단독 장: AceReason | 3절 제목과 함의 줄, Nemotron-Cascade의 "시작 모델이 강하면 상승이 작다"를 조건으로 |
| 19 | GURU 전이 행렬 장 | 수학·코드 단일 RL 코퍼스 → 6도메인 각 3K + 균등 혼합 → 행렬 그림(정규화 표기). 함의 줄 "사전학습 노출이 적은 도메인은 혼합에 반드시 넣음" |
| 20 | GURU 구축 장 | "수학·코드 편중 → 6도메인 92K, 같은 조건 교차 평가 → 통제 비교: 균등 혼합 ≥ 단일, 어려운 수학 필터는 HumanEval −9.2" · Guru-7B 43.29 대 35.42 · ⑤ 균등 혼합 하나, SFT 없음 |
| 21 | Omni-Thinker 전이 행렬 장 | joint(섞인 batch) → BWT 행렬로 순서 결정 → Code → Math → QA → Writing 띠. entropy 방향(검증 과제는 낮춤, writing은 높임) 한 줄 |
| 22 | Omni-Thinker 구축 장 | "open-ended를 함께 학습하기 어려움 → BWT 순서 curriculum → 통제 비교: QA 52.2 대 joint 48.8 대 merge 49.8, 역순 QA 22.6" · ⑤ 순차만, 코드는 단일 RL보다 낮음 |
| 23 | Nemotron-Cascade 혼합 도식 장 | 통합 구조도: R1·Qwen3의 joint RL 한 칸 → 도메인별 차례로 → RLHF → IF → Math → Code → SWE 띠. 출처 라벨 "Qwen3 통합 모델의 thinking 하락" |
| 24 | Nemotron-Cascade 단계별 장 | 단계마다 RLHF IFEval −20.8, IF-RL IFEval +37.8·ArenaHard −3.6, Math·Code·SWE는 다른 도메인 변화 미미. 함의 줄 "충돌하는 두 도메인(IF ↔ 정렬)만 순서에 민감" |
| 25 | Nemotron-Cascade 구축 장 | "도메인 이질성 → 일반에서 전문 순 순차 RL → 통제 비교 없음, 14B LCB v5 77.5로 teacher 74.8 추월" · SFT 수치 · ⑤ ArenaHard 미회복, BFCL 열세 |
| 26 | To Mix or To Merge 통합 구조도 장 | mixed RL 한 갈래와 도메인별 RL → merge·MT-OPD 갈래를 나란히 → 같은 SFT·데이터에서 맞댐. 출처 라벨 "비교 부재" |
| 27 | To Mix or To Merge 구축 장 | "섞을지 따로 할지 비교 없음 → 같은 Qwen3-4B SFT에서 세 방식 → 통제 비교: 평균 61.18·61.00·61.57, GPU 58.3%" · ⑤ mixed는 과정 검증 58.1 |
| 28 | 단독 장: To Mix or To Merge | 3절 제목과 함의 줄, Fusion Paradigms의 1.4점·8.6점을 보조로 |
| 29 | Nemotron-Cascade 2 혼합 도식 장 | 단계 띠: Cascade 1(RLHF → IF → Math → Code → SWE) → IF-RL을 맨 앞으로, multi-domain RL(55/30/15 막대)과 MOPD 칸 삽입 → IF → MD-RL → MOPD → RLHF → LC → Code → SWE 띠 |
| 30 | Nemotron-Cascade 2 MOPD 장 | 통합 구조도: teacher 3개(초기 SFT, RLHF, IF+MD-RL 체크포인트) → student. MOPD 대 GRPO(AIME25 92.0 대 91.0), MOPD 52 step 대 RLHF 160 step |
| 31 | Nemotron-Cascade 2 구축 장 | "cascade에도 drift가 남음 → 도메인별 최강 중간 teacher로 MOPD → 통제 비교: 같은 체크포인트에서 MOPD가 더 적은 step으로 teacher 수준" · 같은 base Nano 대비 우위(통제 아님) · ⑤ knowledge·agentic은 Qwen3.5-35B-A3B 미만, 순서 실험 없음 |
| 32~33 | 요약표 2장 | 갈래별 3~4행씩. 열: recipe, 연도, 갈래, 깊게 판 축, 혼합 단위(소스·도메인·단계), 규모 |
| 34~35 | 2026년 12월 채택 현황 2장 | 통합 방식별 막대 또는 띠: Olmo 3(SFT → DPO → RLVR, RL 도메인 대략 균등), Nemotron 3 Nano(모든 환경 동시 RLVR), Cascade 2, V3.2 → V4(mixed RL을 OPD로), GLM-5(단계 간 증류), Kimi K3(9 expert MOPD, 이번에 원문 미대조). V4 화살표(2절 12번) |
| 36~37 | 남은 문제 2장 | 비율을 누가 정하나: TAC(GURU·Omni-Thinker에서), ReaDMi, Apriel-Reasoner(정한 비율이 지켜지나). 통합의 비용과 상한: MOPD(Cascade·V3.2에서), Fusion Paradigms(To Mix or To Merge에서), OSOL. 각 후보는 ①②만 한 줄 |
| 38 | 마무리 | |
| (39~40) | 조건부 단독 장 | GURU(19장 뒤), Nemotron-Cascade(25장 뒤) |

예상 장 수는 38장이고, 조건부 2장을 모두 받으면 40장입니다. 논문 장은 9편 21장(Tulu 3·Nemotron-Cascade·Nemotron-Cascade 2 각 3장, 나머지 6편 각 2장)입니다. DeepSeek-V3.2는 논문 장 없이 계보도 노드 설명과 채택 장에서 다룹니다.

## References

- [1] Tülu 3: Pushing Frontiers in Open Language Model Post-Training, arXiv:2411.15124 (v5), https://arxiv.org/html/2411.15124
- [2] DeepSeek-R1: Incentivizing Reasoning Capability in LLMs via Reinforcement Learning, arXiv:2501.12948 (v1 2025-01-22, v2 2026-01-04), https://arxiv.org/html/2501.12948v1 , https://arxiv.org/html/2501.12948v2
- [3] Qwen3 Technical Report, arXiv:2505.09388 (v1), https://arxiv.org/html/2505.09388
- [4] AceReason-Nemotron: Advancing Math and Code Reasoning through Reinforcement Learning, arXiv:2505.16400 (v3), https://arxiv.org/html/2505.16400
- [5] Revisiting Reinforcement Learning for LLM Reasoning from A Cross-Domain Perspective (GURU), arXiv:2506.14965 (v1), https://arxiv.org/html/2506.14965
- [6] Omni-Thinker: Scaling Multi-Task RL in LLMs with Hybrid Reward and Task Scheduling, arXiv:2507.14783 (v3, 수치 비교용 v2), https://arxiv.org/html/2507.14783v3 , https://arxiv.org/html/2507.14783v2
- [7] DeepSeek-V3.2: Pushing the Frontier of Open Large Language Models, arXiv:2512.02556 (v1), https://arxiv.org/html/2512.02556v1
- [8] Nemotron-Cascade: Scaling Cascaded Reinforcement Learning for General-Purpose Reasoning Models, arXiv:2512.13607 (v2), https://arxiv.org/html/2512.13607v2
- [9] To Mix or To Merge: Toward Multi-Domain Reinforcement Learning for Large Language Models, arXiv:2602.12566 (v4 2026-09-07, 판본 비교용 v1 2026-02-13), https://arxiv.org/html/2602.12566v4 , https://arxiv.org/html/2602.12566v1
- [10] Nemotron-Cascade 2: Post-Training LLMs with Cascade RL and Multi-Domain On-Policy Distillation, arXiv:2603.19220 (v2), https://arxiv.org/html/2603.19220v2
- [11] MOPD: Multi-Teacher On-Policy Distillation for Capability Integration in LLM Post-Training (2026 후보), arXiv:2606.30406 (v1), https://arxiv.org/html/2606.30406
- [12] Transferability for General Reasoning: An Automated Curriculum for Multi-Domain RLVR (TAC, 2026 후보), arXiv:2606.25178 (v2), https://arxiv.org/html/2606.25178
- [13] Consolidating RLVR Capabilities Across Domains: A Deep Dive into Fusion Paradigms (2026 후보), arXiv:2608.27409 (v2), https://arxiv.org/html/2608.27409
- [14] Apriel-Reasoner: RL Post-Training for General-Purpose and Efficient Reasoning (2026 후보), arXiv:2604.02007 (v3), https://arxiv.org/html/2604.02007
- [15] One Step, One Lead (OSOL, 2026 후보), arXiv:2609.06469 (v1), https://arxiv.org/html/2609.06469
- [16] DeepSeek-V4: Towards Highly Efficient Million-Token Context Intelligence, arXiv:2606.19348 (v1 2026-04-26), https://arxiv.org/html/2606.19348
- [17] Olmo 3, arXiv:2512.13961 (v2), https://arxiv.org/html/2512.13961v2
- [18] Nemotron 3 Nano, arXiv:2512.20848 (v1), https://arxiv.org/html/2512.20848v1
- [19] GLM-5: from Vibe Coding to Agentic Engineering, arXiv:2602.15763 (v2), https://arxiv.org/html/2602.15763v2
- [20] arXiv abs 페이지 제출 이력(2602.12566, 2501.12948, 2606.19348 등), https://arxiv.org/abs/
- [21] 조사 파일: [research/17-mixture.md](../../research/17-mixture.md)
- [22] 형식 예시: [15-safety/narrative.md](../15-safety/narrative.md), [14-preference-reward/narrative.md](../14-preference-reward/narrative.md)
- [23] 시리즈 공통 원칙: [PRINCIPLES.md](../PRINCIPLES.md) "논문 서사" 절
