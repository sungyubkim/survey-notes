# Instruction following deck 논문 서사 표

이 문서는 10 Instruction following(제약이 있는 지시 수행) deck을 만들기 전에 [PRINCIPLES.md](../PRINCIPLES.md)의 "논문 서사" 절을 적용해 준비한 서사 표입니다. deck은 아직 없으므로 진단표 없이 서사 표, 계보 연결 설계, 통념을 뒤집은 논문, 조사 파일과 어긋난 서술, 장 구성 제안을 둡니다. 핵심 논문 10편은 [조사 파일](../../research/10-instruction-following.md)의 표(26~37줄)를 따랐고, 원문 확인은 2026-12-22에 arXiv HTML 본문을 직접 읽어 했습니다. 통념 후보를 판정하려고 2026 후보 CALIF와 Precision over Diversity 두 편도 원문을 읽었습니다. HF 데이터셋 카드는 이번에 열지 않았고, 규모 수치는 모두 논문 본문의 표와 절로 확인했습니다. 칸마다 arXiv ID와 절·표·그림 위치를 적었고, 확인한 HTML 버전은 References에 있습니다. Tulu 3 IF는 주 deck이 17-mixture이므로 계보도 노드 설명에 필요한 ①과 ⑤만 채웠습니다.

결론부터 적습니다. ①②④⑤ 38칸(9편 × 4박자, Tulu 3 2박자) 중 근거 없는 칸은 없고, 원문이 앞 데이터의 한계를 밝히지 않은 논문도 없습니다. ④는 ComplexConstraints 한 편만 통제 비교 없음이고, 나머지 여덟 편은 같은 base model 위에서 데이터나 보상만 바꾼 비교가 있습니다. 다만 데이터 양까지 맞춘 비교는 UltraIF 대 AutoIF(10k), RECAST 대 seed(약 3만 개), IFBench의 DPO 대 GRPO(같은 31,751개 프롬프트), VerIH 대 aligned-only(같은 크기)뿐입니다. "다음 ①" 칸은 VerIH와 ComplexConstraints 두 곳이 근거 없음입니다(핵심 10편과 이번에 읽은 후보 2편 안에 두 논문의 한계를 문제로 삼은 뒤 논문이 없음). 계보도는 다섯 갈래(검증 코드, 제약 역추출·실제 지시, 제약 밀도, soft 제약·rubric, 지시 계층)와 화살표 15개를 제안하고, 근거가 약한 화살표 2개는 빼자고 권합니다. 사용자가 예로 든 AutoIF → Tulu 3 화살표는 Tulu 3가 AutoIF를 인용하지 않아 빼는 쪽을 권합니다. 단독 장은 IFBench를 추천하고, 제약 충족 보상의 reward hacking(CALIF), RLCF의 "checklist가 reward model보다 낫다", Precision over Diversity는 조건부입니다. 조사 파일에서 원문과 어긋난 서술은 14곳입니다(4절). 예상 장 수는 34장이고, 조건부 3장을 모두 받으면 37장입니다.

## 1. 서사 표

칸마다 원문 위치를 괄호에 적었습니다. 인용은 원문 그대로입니다. "다음 ①"은 계보도에서 뒤에 오는 논문이 실제로 무엇을 문제로 삼았는지이며, 연결 판정은 2절에서 합니다. 인용 여부는 각 논문 HTML의 본문과 참고문헌을 검색해 확인했습니다.

### AutoIF (arXiv 2406.13542v3)

| 박자 | 내용 | 원문 근거 |
|---|---|---|
| ① 문제 | IF 데이터는 사람 주석(사람이 지시와 응답을 씀)과 행동 모방(GPT-4 같은 강한 LLM의 응답 증류)으로 만들어 왔습니다. 사람 주석은 복잡하고 다양한 지시를 만들기 어려워 늘리기 어렵고, 증류는 교사의 능력에 묶이며 교사도 실수하므로 데이터가 지시를 지켰는지 보장하지 못합니다. Conifer처럼 독점 LLM으로 응답을 증류하거나 판정하는 방식은 그 모델의 한계와 이용 약관에 묶입니다. 원문은 앞 데이터의 실패를 수치로 재지 않았습니다. 기준선 표에서는 ShareGPT로 SFT한 Qwen2-7B의 IFEval Pr(S)가 30.9로 SFT 전 37.7보다 낮습니다 | §1 "due to human cognition's limitations, creating highly complex and diverse instructions is challenging", "even advanced LLMs can make mistakes, and the reliability of the distilled data cannot be guaranteed", §2 "Both approaches, however, rely on proprietary LLMs for response distillation or judgment", §4.2 Table 1 |
| ② 핵심 통찰 | "응답을 20자 이하로" 같은 지시는 상당수가 코드로 충족 여부를 판정할 수 있으므로, LLM이 지시와 함께 검증 함수와 단위 테스트를 만들고 실행 결과로 지시와 응답을 거르면 사람 없이 믿을 수 있는 IF 데이터를 늘릴 수 있습니다 | §1 "The core idea of AutoIF is to use code to verify the correctness of following instructions", Abstract "transforms the validation of instruction-following data quality into code verification" |
| ④ 근거 | 통제 비교(같은 Qwen2-7B, 감독 모델 Qwen2-72B, SFT + Online DPO, 품질 단계만 제거): IFEval Pr(L)·Ins(L)·FollowBench SSR 평균이 46.6·57.9·56.6이고, 교차 검증·역번역·질의 품질 검증을 모두 빼면 각각 2.2·3.8·2.6점 떨어집니다. 감독 모델을 GPT-4로 바꾸면 SFT만으로 IFEval Pr(L)이 44.5에서 52.9가 되지만 SFT 데이터 양도 10K에서 25K로 함께 바뀝니다. headline: LLaMA3-70B 자기 정렬(Online DPO)로 IFEval Ins(L) 90.4입니다. 데이터는 품질 관리 후 Qwen2-72B 감독 기준 SFT 10K·DPO 4K입니다 | §4.3 Table 3 "w/o All Quality Process", Table 2, §4.4 Table 5, §4.2 Table 1, §1 "90.4% with LLaMA3-70B" |
| ⑤ 남은 한계 | 코드로 검증되는 지시부터 다뤘고, seed는 원자 제약 하나짜리 손작성 지시입니다. 한계 절은 여러 단순 지시를 묶은 복합 지시(cross-instruction)의 자동화와 확장을 핵심 향후 과제로 둡니다. 데이터 품질은 감독 모델의 코딩 능력에 묶여(품질 통과율 26~34%, MBPP와 IFEval 순위가 같음) 강한 감독 없이는 이득이 작습니다(Qwen2-72B → 7B SFT의 IFEval Pr(L) +0.9) | §3.1 "focus initially on instructions that can be automatically verified", §3.2 "each instruction contains only a single atomic constraint", Limitations "we consider automating and scaling cross-instruction tasks as a key direction for future research", §4.4 Table 5 "Data Efficiency", Table 1 |
| 다음 ① | UltraIF는 AutoIF의 코드 검증 손제약이 경직돼 지시가 동질적이고 "Shakespeare 어조로" 같은 제약을 담지 못한다고 적습니다. RECAST는 AutoIF가 코드 검증 제약에만 기대 좁은 영역에 머문다고 적습니다. VerIF는 AutoIF가 RL 학습과 soft 제약 검증을 다루지 않았다고 적고, RLCF는 AutoIF를 검증 가능한 지시만 쓰는 방식의 예로 들어 주관적 측면을 강화하지 못한다고 적습니다. Tulu 3와 IFBench는 AutoIF를 인용하지 않습니다 | 2502.04153 §1 "these handcrafted constraints introduce rigidity, leading to homogeneous instructions", 2505.19030 §1 "it relied exclusively on code-verifiable constraints, which limits applicability to narrow domains", 2506.09942 §5 "does not explore RL training or soft constraints verification", 2507.18624 §1 "exclusively using instructions with verifiable answers (Dong et al., 2024; Pyatkin et al., 2025)", 2411.15124·2507.02833 본문·참고문헌 검색 |

### CRAB, Constraint Back-translation (arXiv 2410.24175v2)

| 박자 | 내용 | 원문 근거 |
|---|---|---|
| ① 문제 | 복잡 제약 데이터의 표준 파이프라인(Conifer, He et al. 2024)은 기존 지시에 제약을 여러 개 붙이고 GPT-4 같은 강한 LLM이 응답을 쓰게 합니다. 그런데 가장 강한 LLM도 복잡 지시를 잘 따르지 못해 생성 데이터의 품질이 떨어지고 손이 많이 가는 필터가 필요합니다. 원문 표에서 GPT-4의 FollowBench HSR은 제약 1개(L1) 84.7에서 5개(L5) 62.4로 떨어집니다 | Abstract "even advanced LLMs cannot follow complex instructions well, thus limiting the quality of generated data", §1 "which limits the quality of generated data and necessites laborious filtering", §3.2 Table 1 GPT-4 행 |
| ② 핵심 통찰 | 기존 고품질 응답은 지시에 적히지 않은 형식·길이·문체 제약을 이미 만족하므로, 강한 LLM에게 복잡 지시를 따르게 하지 않고 응답이 이미 만족하는 제약을 찾아 지시에 덧붙이면(제약 역번역) 노이즈와 비용이 적은 복잡 지시·응답 쌍을 얻습니다 | Abstract "existing datasets inherently contain implicit complex constraints", §1 "It only requires discovering the constraints already met by responses rather than following the complex instructions with multiple constraints" |
| ④ 근거 | 통제 비교(같은 Mistral-7B-v0.3에서 Conifer를 저자가 재현, Crab 13,500개 대 Conifer 13K로 양은 비슷하나 Crab은 ShareGPT를 섞고 역방향 학습을 더함): SFT에서 IFEval 평균은 Conifer 53.3 대 Crab 54.5로 1.2점 높고, FollowBench HSR 평균은 45.0 대 43.3으로 1.7점 낮습니다. 같은 UltraFeedback DPO를 거치면 IFEval 55.8 대 59.3, FollowBench 48.7 대 49.4입니다. 같은 seed 응답에서 지시와 제약을 함께 역번역한 InstBackT SFT는 평균 46.2로 Crab 48.9보다 낮습니다. AlpacaEval 2.0에서 ConiferDPO와 맞대결하면 LC 승률 60.6%입니다. "제약을 주고 생성하면 응답 품질이 떨어진다"는 분석(GPT-4o 채점, 100개)은 그림에만 수치가 있습니다. MistralCrab + DPO의 FollowBench 평균이 Table 1(49.4)과 Table 6(58.3)에서 다릅니다 | Appendix Table 6 "we reproduced Conifer on Mistral-7B-v0.3", §3.2 Table 1, §3.4 Table 3 "InstBackTSFT", §3.3 Table 2 "(vs.) ConiferDPO", Fig. 4 |
| ⑤ 남은 한계 | 응답에서 거꾸로 뽑으므로 seed 응답의 문체가 단조로우면 문체 제약도 단조롭습니다. FollowBench 문체(style) 범주에서 Conifer보다 크게 뒤지고, 저자는 이를 제약 역번역이 다양한 응답에 기댄다는 한계로 적습니다. 더 큰 base model은 계산 자원 때문에 실험하지 못했습니다. 제약은 지시마다 6~8개(평균 7.1개)를 무작위로 골라 붙였고, 학습은 SFT와 기존 UltraFeedback DPO까지만 했습니다 | §3.5 "It suggests a limitation of constraint back-translation, as it relies on diverse responses", Fig. 5, Limitations "we do not use a larger base model due to computational constraints", §2.1 "we randomly sample 6 to 8 constraints", "an average of 7.1 constraints", §2.2 |
| 다음 ① | 같은 연구실의 VerIF는 Crab의 제약 역번역으로 VerInstruct 지시를 만들고, Conifer·Crab·UltraIF 같은 학계 데이터가 SFT 데이터 합성에 집중했다며 RL 데이터를 만듭니다. RECAST는 Crab을 "역번역으로 제약을 추론"한 방법으로 관련 연구에 두고 기준선으로 비교합니다(RECAST-Test 평균 Qwen 14.00으로 하위권). Crab의 문체 제약 한계를 문제로 삼은 뒤 논문은 없습니다 | 2506.09942 §3.2 "We adopt the constraint back-translation approach (Qi et al., 2024)", §4.2 "(4) Models developed by the academic community, such as Conifer, Crab, and UltraIF, show relatively lower performance", 2505.19030 §5 "CRaB by Qi et al. (2024), which infers constraints via back-translation", Table 1 |

### Tulu 3 IF 데이터 (arXiv 2411.15124v5): ①⑤만, 논문 장은 17-mixture deck

| 박자 | 내용 | 원문 근거 |
|---|---|---|
| ① 문제 | Tülu 2, Zephyr-β 같은 공개 post-training 연구는 AlpacaEval 같은 chat 평가는 강하지만 MATH, IFEval, GSM8K 같은 핵심 능력에서 뒤처집니다. Llama 3.1 8B를 Tülu 2 SFT mix로 학습하면 IFEval이 42.3입니다. 이 열세를 메우려 IFEval 분류 체계의 25종 제약으로 persona 기반 검증 가능 지시 29,980개(SFT)를 만들고, Tülu 2 SFT 프롬프트에 제약을 붙인 IF-augmented를 DPO와 RLVR에 씁니다. AutoIF는 인용하지 않습니다 | §2 "still lag behind in core capabilities such as MATH, IFEval and GSM8K", §4.1.2 Table 9 "Tülu 2 8B SFT", §3.1.2 "Precise Instruction Following", "In total, we collected 29,980 verifiable instruction-response pairs", §6.1 "IFEval." |
| ⑤ 남은 한계 | Tülu 3 8B는 IFEval 82.4지만, 제약 집합만 겹치지 않게 바꾼 IFEval-OOD에서는 24.3이고, 저자는 IFEval을 잘 푸는 모델이 그 제약 집합에 과적합했다고 봅니다. RLVR에서 KL 계수를 낮추면 "e, e, e, …"처럼 제약만 맞추고 내용이 없는 과최적화 응답이 나옵니다. 405B에서는 IFEval RLVR 데이터가 초기 실험에서 별 도움이 되지 않아 뺐고, 더 복잡한 검증기는 향후 과제로 남겼습니다 | §6.4 Table 23 "IFEval (Strict)", §7.4.2 Table 33 "IFEval OOD", "Models generally overfit to IFEval", §6.2.1 "Overoptimization Happens", Appendix B.4 Fig. 28 "RLVR overoptimizes against the verifiable reward function and does not output meaningful content", §8.1 "the IFEval data did not help much in initial RLVR runs", §6.1 "leave more complex verifiers to future work" |
| 다음 ① | IFBench(같은 Ai2 저자군)는 "대부분 모델이 소수의 검증 가능 제약에 과적합한다"를 ①로 세우고 Tülu 3 8B(IFEval 82.4, IFBench 28.9)를 출발점으로 둡니다. 다만 IFEval-OOD 결과를 직접 인용하지는 않습니다. VerIF는 Tülu 3를 IF용 RLVR의 유일한 선행 사례로 들고 개선이 제한적이며 hard 제약만 다룬다고 적습니다. RECAST는 Tülu 3 Persona IF를 seed로, VerIH는 RLVR-IFEval을 원재료로 씁니다 | 2507.02833 §1 "Most models strongly overfit to this small set of constraints", Table 3, 2506.09942 §1 "The only notable work, TULU 3 ... the improvement is limited, and it focuses solely on hard constraints", 2505.19030 §2.1, 2511.04694 §3 |

### UltraIF (arXiv 2502.04153v2)

| 박자 | 내용 | 원문 근거 |
|---|---|---|
| ① 문제 | Llama 3는 수천만 건 규모 IF 데이터를 썼다고 알려졌지만 공개되지 않아 연구 공동체와 격차가 큽니다. LLM이 제약을 만들어 지시를 진화시키는 방식(Evol-Instruct, Conifer)은 모델의 진화 능력에 기대고 복잡도만 강조해 지시 다양성과 응답 정확도를 해칩니다. 코드로 검증되는 손제약(AutoIF)은 응답 정확도를 얻는 대신 지시가 경직되고 동질적이어서 "Shakespeare 어조로" 같은 제약을 담지 못합니다. 같은 LLaMA-3.1-8B base, 같은 70B 감독, 약 1만 개 예산에서 AutoIF·Conifer·Evol-Instruct의 IFEval Pr(S)는 47.13·46.40·41.96으로 LLaMA-3.1-8B-Instruct 69.13에 크게 못 미칩니다 | §1 "LLaMA3 reportedly leverages instruction-following data at the tens of millions scale but has not been open-sourced", "heavily rely on models' instruction-evolving capability and overemphasize instruction complexity", "these handcrafted constraints introduce rigidity", §3 Table 1 |
| ② 핵심 통찰 | 실제 사용자 지시를 (단순 질의, 제약, 제약별 평가 질문)으로 분해하고 그 역방향(단순 질의 → 원래 지시 + 평가 질문)을 학습한 composer는 실제 분포의 제약을 어떤 지시에도 붙일 수 있고, 함께 나온 평가 질문이 응답 필터와 선호쌍의 기준이 되므로, 손제약 없이 다양하면서 검증 가능한 복잡 지시를 만듭니다 | §1 "decompose real-world user instructions for both constraints and evaluation questions, then train a composer model", §2.2 "benefits from the generalization ability of LLMs rather than handcrafted rules" |
| ④ 근거 | 통제 비교(같은 LLaMA-3.1-8B base, 같은 LLaMA-3.1-70B-Instruct 응답 생성·평가, SFT 10k): IFEval Pr(S)가 AutoIF 47.13 대 UltraIF 53.97, Multi-IF 1턴 47.63 대 52.55, InfoBench 80.62 대 81.91, LiveBench 40.50 대 42.20이고, FollowBench SSR만 60.41 대 59.50으로 AutoIF가 높습니다. 평가 질문 필터를 빼면 3.35~5.36% 떨어집니다(그림에만 수치). headline: 8B 자기 정렬로 SFT 181k + DPO 20k를 쓰면 IFEval Pr(S) 71.35로 LLaMA-3.1-8B-Instruct 69.13을 넘습니다 | §3 Table 1, §4.5 Fig. 5 "performance deteriorates significantly over 3.35%-5.36%", §3 "UltraIF Achieves A New Milestone" |
| ⑤ 남은 한계 | 감독을 모두 LLM이 맡아 생성 과정의 통제성과 일관성이 제한되고, 사람 5명이 75개를 확인했을 때 평가 질문 판정의 정확도는 약 80%입니다. 지시가 복잡해질수록 통과율이 떨어지고, 반복 DPO는 3회째에 chosen·rejected 보상이 함께 0 아래로 내려가 세 벤치마크에서 성능이 떨어져 NCA로 바꿔야 했습니다. 더 큰 모델과 더 많은 backbone 검증은 남았고, 수학은 AutoIF보다 조금 낮습니다 | Limitations "the data generation process may involve limited controllability", §4.2 "LLM evaluations achieve an accuracy of approximately 80%", Table 4, §4.1 "by the third iteration, the optimization objective begins to diverge", Limitations "has not yet been evaluated on a wider range of backbone models", §3 Table 2 |
| 다음 ① | VerIF는 UltraIF를 SFT 데이터 합성에 집중한 학계 데이터로 묶고(UltraIF-8B-DPO IFEval Pr(S) 71.3 대 VerIF 84.5), RL 데이터가 부족하다고 적습니다. RECAST는 UltraIF를 "분해 후 재조합" 방법으로 관련 연구에 둘 뿐 한계를 지목하지 않습니다. 평가 질문 정확도 80% 문제를 직접 이어받은 뒤 논문은 없습니다 | 2506.09942 §4.2 "(4)", Table 2, 2505.19030 §5 "ULTRAIF, which decomposes and recombines instructions" |

### RECAST (arXiv 2505.19030v5)

| 박자 | 내용 | 원문 근거 |
|---|---|---|
| ① 문제 | 한 지시에 명시 제약이 많아지면(특히 10개 초과) GPT-4o 같은 강한 모델도 성능이 크게 떨어지는데, 저자가 아는 한 기존 데이터는 인스턴스당 제약이 10개를 넘지 않고 대개 3~5개입니다. AutoIF는 코드 검증 제약만 써 좁은 영역에 머물고, LLM 재작성 기반 합성은 제약이 동질적이라 많은 제약을 만들기 어렵습니다. 제약 수에 따른 성능 하락은 그림에만 수치가 있습니다 | Abstract "existing datasets do not exceed 10 constraints per instance", §1 "most existing datasets impose only a small number of constraints (typically 3–5)", "it relied exclusively on code-verifiable constraints", "often yields homogenized constraints", Fig. 1 |
| ② 핵심 통찰 | 응답이 이미 만족하는 성질을 rule 기반 추출기 9종과 LLM으로 많이 뽑아 지시에 자연스럽게 통합하면, 인스턴스당 10개를 넘는 제약과 제약별 검증기(rule·LLM)를 함께 얻고, 같은 검증기를 제약별 RL 보상으로 다시 쓸 수 있습니다 | §2 "extracting both rule-based and model-based constraints from seed data", §2.2 "nine specialized rule-based extractors", §3.2 "an independent reward channel for each constraint" |
| ④ 근거 | 통제 비교(같은 base, 같은 SFT 설정, seed 대비): seed인 Tülu 3 Persona IF(약 3만 개)로 학습한 모델과 같은 seed에 제약을 더한 RECAST-30K로 학습한 모델을 비교하면 RECAST-Test 평균(4단계 × MSR·RSR·OSR 12칸)이 Qwen2.5-7B 26.83 → 31.25, Llama3.1-8B 26.96 → 30.54입니다. FollowBench HSR은 Qwen 56.94 → 59.60, Llama 55.44 → 57.10으로 오르지만, IFEval Pr(L)은 Qwen 73.94 → 73.38로 그대로이고 Llama만 73.94 → 76.34입니다. RLVC를 더하면 Qwen RECAST-Test 32.33, FollowBench 63.23입니다. RECAST-Test는 RECAST-30K에서 제약 15개 이상인 500개를 뽑아 만든 같은 분포의 평가이고 학습 세트와 분리했는지 원문에 없습니다. Persona IF의 IFEval이 두 base에서 73.94로 같게 적혀 있습니다 | §4.2.1 Table 1, §4.2.2 Table 3, Appendix B.4 "randomly sampling 500 data points from RECAST-30K", §2.1 "We select Tülu 3 Persona IF (Lambert et al., 2024) as the seed dataset" |
| ⑤ 남은 한계 | 한계 절은 없습니다. 원문 수치로 보이는 한계는 셋입니다. 인스턴스당 평균 13.4개 제약 중 8.6개가 LLM이 만든 model 기반 제약이라 검증도 LLM(평가는 GPT-4o)에 기댑니다. 가장 어려운 Level 4에서 RLVC 모델(Qwen)의 rule 기반 동시 충족(RSR)은 11.0%, 전체 동시 충족(OSR)은 7.0%이고, 가장 강한 Gemini-2.5-Pro도 평균 39.75%입니다. 초록은 "실제 프롬프트·응답 쌍"에서 제약을 뽑는다고 쓰지만 seed는 GPT-4o가 persona로 합성한 Tülu 3 Persona IF입니다 | Appendix B.2.1 "an average of 13.4 constraints", "8.6 constraints are generated via large language models", §4.1 "we default to using GPT-4o", §4.2.1 Table 1, "Gemini-2.5-Pro shows the best performance with a 39.75 % average", Abstract "extracted from real-world prompt-response pairs", Appendix D.3 |
| 다음 ① | 핵심 10편 안에는 RECAST를 인용한 뒤 논문이 없습니다. 2026 후보 Precision over Diversity는 RECAST를 VerIF·IFBench와 함께 "hard와 soft 제약을 섞어야 일반화된다"는 통념의 근거로 들고, soft 제약을 판정하는 LLM judge의 낮은 recall을 문제로 삼습니다 | 2601.04954 §1 "The prevailing hypothesis posits that combining hard and soft constraints is key ... (Pyatkin et al., 2025; Guo et al., 2025b; Peng et al., 2025)", 참고문헌 "RECAST" |

### VerIF / VerInstruct (arXiv 2506.09942v1)

| 박자 | 내용 | 원문 근거 |
|---|---|---|
| ① 문제 | IF용 RLVR의 유일한 선행 사례인 Tülu 3는 개선이 제한적이고, 코드로 검증되는 hard 제약만 다뤄 문체 같은 soft 제약을 빼놓습니다. AutoIF는 RL 학습과 soft 제약 검증을 다루지 않았고, Conifer·Crab·UltraIF 같은 학계 데이터는 SFT 응답 합성에 집중했습니다. 보상 벤치마크 예비 실험에서 코드만 쓴 검증은 soft 제약 정확도 13.2%, LLM(QwQ-32B)만 쓴 검증은 hard 제약 정확도 31.5%입니다(이 "IFBench"는 Peng et al. 2025의 보상 벤치마크로 Pyatkin et al.의 IFBench와 다름) | §1 "The only notable work, TULU 3 ... the improvement is limited, and it focuses solely on hard constraints, neglecting soft constraints", §5 "does not explore RL training or soft constraints verification", §3.2 "have primarily focused on generating complex instructions and corresponding high-quality responses for supervised fine-tuning", §2.2 Table 1 |
| ② 핵심 통찰 | hard 제약(길이·형식·키워드)은 코드로, 나머지 soft 제약은 긴 추론을 하는 LLM(QwQ-32B)으로 판정해 평균한 보상을 쓰면, 학습 데이터 제약의 77.7%를 차지하는 soft 제약까지 참조 답 없이 RL로 학습할 수 있습니다 | Abstract "combines rule-based code verification with LLM-based verification from a large reasoning model", §2.2 "hard constraints should be checked with code, and soft constraints can be reliably verified by advanced LLMs", §4.5 "approximately 77.7% constraints in training data are soft" |
| ④ 근거 | 통제 비교(같은 TULU 3 SFT, 같은 VerInstruct, GRPO, 검증 방식만 교체): IFEval Pr(S)가 VerIF 84.5, 코드만(hard 제약만 판정) 74.7, soft만 LLM 76.2, 모든 제약 LLM 81.7, 검증 LLM을 Qwen2.5-72B로 바꾸면 76.9입니다. Multi-IF 3턴은 54.0 대 46.0(코드만), CFBench는 72.0 대 59.0입니다. 같은 TULU 3 SFT에서 DPO 약 271k와 RLVR을 거친 TULU 3는 IFEval Pr(S) 79.7입니다. 데이터는 22,000개, 지시당 평균 6.2개 제약입니다 | §4.5 Table 4, §4.2 Table 2 "approximately 271 k DPO pairs and specialized RLVR data", §3.2 "contains 22,000 instructions, each including an average of 6.2 constraints" |
| ⑤ 남은 한계 | 데이터가 영어뿐이고, LLM 검증기가 편향과 적대적 공격 취약성 같은 LLM-as-a-judge 문제를 물려받습니다. LLM만 쓴 보상은 학습 중 보상이 가장 빨리 오르는데 저자는 이를 LLM 검증기가 맞추거나 해킹하기 쉬운 탓으로 봅니다. QwQ-32B 판정은 학습 step 시간의 약 80%를 차지해 7B 검증기를 따로 증류해야 했고, 제약 유형은 다섯 가지뿐입니다 | Limitations "VerIF relies on an LLM as the verifier, which inherits common issues of LLM-as-a-judge", §4.5 "possibly because the LLM verifier is easier to fit or hack", §4.6 "accounting for roughly 80% of the time per training step", §4.4 "VerInstruct includes only five constraint types" |
| 다음 ① | VerIH는 VerIF를 IF에 추론을 쓴 선행 연구로 인용하고 "기존 IF 데이터에는 지시 충돌이 없다"를 ①로 세웁니다. ComplexConstraints는 VerIF를 rubric 보상 관련 연구로 인용합니다. 2026 후보 Precision over Diversity는 VerInstruct를 그대로 써서 hard만 학습한 모델이 soft만 학습한 모델보다 낫고 혼합과 비슷하다고 보고하며, soft 제약을 판정하는 LLM judge의 오류 응답 recall이 낮다(QwQ-32B 일괄 판정 33.1%)고 적습니다 | 2511.04694 §1 "While existing work applies reasoning for instruction following (Peng et al., 2025, IF;), conventional IF datasets do not contain instruction conflicts", 2606.09118 §2, 2601.04954 §2.1 "we use the VerInstruct train dataset from Peng et al. (2025)", §2.2, Table 2 |

### IFBench / IF-RLVR 학습 데이터 (arXiv 2507.02833v3)

| 박자 | 내용 | 원문 근거 |
|---|---|---|
| ① 문제 | 정밀 지시 따르기의 대표 평가인 IFEval은 25종 제약 템플릿뿐이고 2B 모델도 80점대를 내며 포화됐습니다. 저자는 대부분 모델이 이 소수 제약에 과적합해 처음 보는 제약으로 일반화하지 못한다고 봅니다. Tülu 3 8B는 IFEval 82.4지만 새 제약 58종의 IFBench에서는 28.9이고, GPT-4.1과 Claude 3.7 Sonnet도 IFBench에서 50% 미만입니다 | Abstract "most models strongly overfit on a small set of verifiable constraints", §1 "it has quickly saturated, with many leading models scoring 80+% at as small as 2B parameters", "where leading models such as GPT-4.1 or Claude 3.7 Sonnet score below 50%", §4.5 Table 3 |
| ② 핵심 통찰 | 평가 제약 58종과 겹치지 않는 학습 제약 29종(IFTrain)과 IFEval 제약을 프롬프트당 여러 개, 넓은 변수 범위로 붙이고 GRPO로 검증 보상을 주면, 제약의 수와 다양성이 처음 보는 제약으로의 일반화를 끌어올립니다 | §1 "We find that increasing the number and variety of training constraints improves IF generalization", §3 "We randomly sample prompts from Tülu-3-SFT and we append at least one and up to n constraints" |
| ④ 근거 | 통제 비교 1(같은 31,751개 프롬프트·같은 검증 함수·같은 출발 모델 Tülu-3-8B-DPO): IFEval/IFBench strict가 DPO 79.67/29.3, GRPO 89.65/30.6입니다. 통제 비교 2(Qwen2.5 policy, 프롬프트당 제약 수만 변경): 제약 1개 IFBench 48.9·IFEval 71.2, 3개 59.5·77.8, 6개 54.1·85.8입니다. 변수 범위를 평가와 겹치지 않게 하면 넓은 범위보다 일관되게 낮습니다(그림에만 수치). headline: Tülu-3-8B의 IFEval 82.4 → 92.2, IFBench 28.9 → 44.6입니다(초록·서론은 45.9로 적어 Table 3과 다름). 배포 데이터는 최대 5개 제약 95,373개입니다 | §4.6 Table 5, §4.1 Table 1, §4.3 Fig. 5, §4.5 Table 3, §1 "from 28.9 to 45.9", 2610.19525 §5.1 "comprising 95,373 prompts" |
| ⑤ 남은 한계 | 검증 가능한 제약만 다뤄 실제 사용자 제약 상당수를 빼고, 제약이 부자연스럽거나 억지스러울 수 있습니다. IF-RLVR 모델은 과제보다 제약을 우선해, 제약을 뺀 프롬프트로 GPT-4.1이 응답 품질을 채점하면 base policy 평균 7점 대 IF-RLVR 6.4점이고, AlpacaEval 2는 33.5에서 21.3으로 떨어집니다. 일반 reward model 신호를 섞으면 AlpacaEval 31.6을 되찾지만 IFEval 86.1, IFBench 30으로 IF 이득이 줄어듭니다 | Limitations "We exclusively focus on verifiable constraints, which is limiting", "our constraints might sometimes seem unnatural or contrived", §5 "the base policy completions receiving an average score of 7 out of 10 and the IF-RLVR trained completions an average score of 6.4", Table 3, Appendix E |
| 다음 ① | RLCF는 IFBench를 검증 가능한 지시만 쓰는 방식의 예로 들어 주제·문체 같은 주관적 요구를 강화하지 못한다고 적습니다. ComplexConstraints는 IFEval식 제약에 맞춘 모델이 과적합해 새 제약으로 일반화하지 못한다는 근거로 IFBench를 인용하고, 프로그램 검증은 무의미한 응답도 통과시킨다고 적습니다. 2026 후보 CALIF는 IFBench IF-RLVR 데이터로 같은 reward hacking을 다섯 설정에서 측정합니다 | 2507.18624 §1 "Using instructions with verifiable answers can only reinforce limited aspects of behavior", 2606.09118 §1 "A model can produce incoherent nonsense and still pass", §5.6 "(Pyatkin et al., 2025)", 2610.19525 §1, §5 |

### RLCF / WildChecklists (arXiv 2507.18624v2)

| 박자 | 내용 | 원문 근거 |
|---|---|---|
| ① 문제 | IF용 RL은 "helpfulness" 같은 고정 기준에 기대고, 자동 피드백의 세 방식이 모두 막혀 있습니다. 검증 가능한 지시만 쓰면(AutoIF, IFBench) 주제나 문체 같은 주관적 측면을 강화하지 못하고, 학습된 reward model은 기준이 자의적이라 reward hacking을 부르며, 큰 모델의 선호를 증류하면 그 모델이 채점 기준까지 스스로 추론해야 합니다. 같은 설정에서 RewardBench 상위 Skywork로 선호쌍을 고르면 Qwen2.5-7B-Instruct의 IFEval prompt strict가 72.5 → 68.0, FollowBench HSR 평균이 71.4 → 69.5로 오히려 떨어집니다 | Abstract "typically using fixed criteria such as 'helpfulness' and 'harmfulness'", §1 "Using instructions with verifiable answers can only reinforce limited aspects of behavior", "Reward models ... their notion of rewards can be arbitrary, leading to reward hacking", §5.1 Table 2, Table 3 |
| ② 핵심 통찰 | 지시마다 그 지시에만 해당하는 yes/no 항목 checklist를 (여러 품질의 후보 응답이 실패하는 지점에서) 뽑아 항목별로 AI judge와 검증 프로그램으로 채점하면, 고정 기준 judge나 reward model보다 모든 IF 벤치마크에서 일관된 학습 신호를 얻습니다 | Abstract "we instead propose using flexible, instruction-specific criteria", §2 "produce responses of varying quality, then prompt an LM to write a checklist of all their possible failure modes", §3 |
| ④ 근거 | 통제 비교(같은 Qwen2.5-7B-Instruct, 같은 WildChat 지시와 같은 샘플 응답쌍, 같은 Qwen2.5-72B 교사, 같은 DPO, 선호 판정 방식만 교체): FollowBench HSR 평균이 기준 71.4, RLCF 75.3, UltraFeedback 72.6, AI judge 70.3, Skywork 69.5, ArmoRM 70.4입니다. IFEval prompt loose는 75.0 → 77.3(Skywork 75.8), InFoBench는 78.1 → 84.1(ArmoRM 83.5)입니다. 후보 기반 checklist 대신 지시에서 바로 뽑은 checklist를 쓰면 FollowBench HSR이 72.8로 떨어집니다. 일반 chat 지표에서는 Skywork가 더 높습니다(AlpacaEval 44.8 대 36.2) | §5.1 Table 2, Table 3, Table 4, §5.3 Table 6 |
| ⑤ 남은 한계 | 72B 교사가 7B를 가르치는 strong-to-weak 설정이고, checklist 점수로 DPO 선호쌍만 만들었을 뿐 policy gradient RL은 향후 과제입니다. 13만 지시 채점에 8×H100으로 약 4일이 듭니다. WildChat 분포라 GSM8K와 TruthfulQA가 1~1.5% 떨어지고 unsafe 거절도 83.0 → 81.0으로 조금 줄며, checklist만 최적화하면 긴 서두를 붙이는 reward hacking이 나와 모든 checklist에 보편 항목 두 개를 더해야 했습니다 | Limitations "strong-to-weak generalization", "we only explored preference-based RL in our work", "takes roughly 4 days on eight H100 GPUs", §5.5 Table 9 "reduces GSM8K and TruthfulQA performance by 1-1.5%", §2 "Regularization via universal criteria" |
| 다음 ① | ComplexConstraints는 RLCF를 rubric 보상 관련 연구로 인용하고, LLM이 생성한 rubric은 화용적 의도를 놓친다며 전문가가 직접 쓴 rubric을 택합니다(인간 rubric과 모델 생성 rubric 사이 약 27점 정확도 차를 RubricBench에서 인용). RLCF의 한계를 직접 지목하지는 않습니다 | 2606.09118 §2 "RLCF (Viswanathan et al., 2025) extracts instruction-specific checklists", "deliberately chosen over synthetic generation to capture pragmatic intent that LLM-generated rubrics tend to miss", §5.6 "a roughly 27-point accuracy gap" |

### VerIH, Reasoning Up the Instruction Ladder (arXiv 2511.04694v5)

| 박자 | 내용 | 원문 근거 |
|---|---|---|
| ① 문제 | LLM은 입력의 모든 부분을 같은 무게로 다뤄 system 지시와 user 지시가 충돌할 때 일관되게 행동하지 못하고, 이것이 prompt injection과 jailbreak 취약성으로 이어집니다. 기존 instruction hierarchy 학습(Wallace et al. 2024 등)은 명시적 추론 없이 입력 → 응답 대응으로 다루고, IF에 추론을 쓴 연구(VerIF)의 데이터에는 지시 충돌이 없습니다. 기준선에서 Qwen3-8B(CoT + SysHint)는 IHEval aligned 88.96%인데 conflict는 46.48%입니다 | §1 "LLMs tend to treat all parts of the input equally", "Both works treat instruction prioritization as an input–response mapping problem without explicit reasoning", "conventional IF datasets do not contain instruction conflicts", §5 Table 1 |
| ② 핵심 통찰 | 지시 계층 해결을 추론 과제로 다시 정의하고, system·user 지시가 일치하거나 충돌하는 검증 가능 제약 과제로 가벼운 RLVR을 하면, 모델이 답하기 전 지시 사이 관계를 추론하게 되어 기존 일반 추론 능력이 우선순위 판단으로 옮겨갑니다 | Abstract "we reframe instruction hierarchy resolution as a reasoning task", "lightweight reinforcement learning with VerIH effectively transfers general reasoning capabilities of models to instruction prioritization" |
| ④ 근거 | 통제 비교(Qwen3-8B, 같은 크기의 aligned 전용 데이터 대비, 원문 표기는 "+VerIF"로 VerIF 논문과 다른 변형): IHEval conflict 54.03 → 63.48, WildJailbreak harmful ASR 57.95 → 41.25, IFBench 35.22 → 38.21입니다. 같은 VerIH 프롬프트로 gpt-oss-120b 추론을 증류한 full SFT(60k)는 conflict 65.28로 비슷하지만 MATH-500이 75.80으로 VerIH 94.20보다 크게 낮고, 무작위 보상 RLVR은 conflict 41.14입니다. 데이터는 RLVR-IFEval 24개 범주에서 뽑은 7,192개이고 절반을 Claude-4-Sonnet이 충돌하도록 다시 썼습니다 | §6.1 Table 4, §5 Table 2, §3 "VerIH contains 7,192 samples drawn from 24 categories of RLVR-IFEval" |
| ⑤ 남은 한계 | 다중 턴 대화와 자동 공격 기법을 포함한 더 넓은 평가가 남았고, 모델 크기(4B~35B), 데이터(약 7,200개), 학습 설정(GRPO group 4)이 제한적이며, 답하기 전 추론이 토큰 비용을 늘립니다. 계층은 system·user 두 단계만 다룹니다. 다시 쓴 충돌 프롬프트의 노이즈는 필터 비용 때문에 그대로 두었고, Phi-4-mini-reasoning은 TensorTrust injection ASR이 39.50%에서 57.93%로 오히려 올라 거절과 과잉 거절 사이 trade-off가 남습니다 | Limitations "Our methods need to be verified with extended benchmarks", "restrict the exploration to relatively small model sizes (4B–35B), modest training data (7,200 samples)", "increased token cost", §2 "this paper focuses on two levels of hierarchy", §3 "we tolerate noise from imperfect rewriting", §5 Table 3 |
| 다음 ① | 근거 없음. 핵심 10편과 이번에 읽은 후보 2편(CALIF, Precision over Diversity) 안에 VerIH를 인용한 논문이 없습니다 | 2606.09118, 2610.19525, 2601.04954 본문·참고문헌 검색 |

### ComplexConstraints and Beyond (arXiv 2606.09118v3)

| 박자 | 내용 | 원문 근거 |
|---|---|---|
| ① 문제 | IFEval의 25종 제약은 프로그램으로 검증되는 대신 타당성을 잃어, 쉼표와 "c"만 피하면 앞뒤 안 맞는 응답도 통과합니다. 실제 지시 따르기는 의미·맥락·정책에 따른 판단이 필요한데 프로그램 검증 벤치마크는 좁은 표면 제약만 다루고, IFEval식 제약에 맞춘 모델은 새 제약으로 일반화하지 못합니다(IFBench 인용). LLM이 생성한 rubric은 화용적 의도를 놓칩니다 | §1 "A model can produce incoherent nonsense and still pass, so long as it avoids commas and the letter 'c.'", Abstract "Programmatically verified benchmarks cover narrow surface constraints", §5.6 "models tuned to the small set of verifiable constraints in IFEval-style benchmarks overfit", §2 "pragmatic intent that LLM-generated rubrics tend to miss" |
| ② 핵심 통찰 | 전문가가 사용자 의도를 먼저 자기 말로 다시 쓴 뒤 "의미 있는 최소 단위"로 기준을 쓰고 LLM judge와 적대적으로 보정한 10~40개 기준을, 충족 비율로 보상하면 소량으로도 밀도 높고 해킹에 강한 RL 신호가 됩니다 | §3 "Our criteria instead target the smallest meaningful unit", "restate the user's intent in their own words", "Criterion calibration functions as a defense against reward hacking", §5.6 "Dense reward from rubric granularity" |
| ④ 근거 | 통제 비교 없음(설계 결정별 ablation, 프로그램 검증 보상이나 합성 rubric 대비 비교가 없고, RIFL과의 비교는 저자도 "suggestive rather than controlled"라 적음, 단일 seed). headline: Qwen3-4B(Thinking)를 약 900개로 RLVR(judge GPT-5-mini)하면 held-out 기준 통과율이 57.9% → 73.4%로 Qwen3-235B-A22B-Instruct 73.9%에 근접하고, AdvancedIF 28.2% → 36.6%, MultiChallenge 41.1% → 51.2%(지시 유지 23.6% → 45.7%)로 옮겨갑니다 | §5.4 Table 3, Table 4, §5.3 "Per-criterion satisfaction judgments are produced by GPT-5-mini", §5.4 "the reported numbers reflect a single-seed training run", §5.6 "this comparison is suggestive rather than controlled" |
| ⑤ 남은 한계 | 결과가 단일 seed이고, 어떤 설계 결정이 전이를 만드는지 통제해 분리하는 일과 비대칭 보상 설계 연구가 남았습니다. 전문가 rubric은 만들기 비싸고, 두 세트 모두 단일 턴입니다. 공개 대상으로 명시된 것은 평가 75개(CC-BY-4.0)뿐이고 학습 세트 1,000개의 공개 여부는 없습니다. reward hacking은 학습 전후 응답을 정성적으로만 확인했습니다 | §5.4 "we have not yet quantified seed-to-seed variance", §6 "Open questions, including controlled isolation of which design decisions drive transfer", §5.6 "Expert rubric creation costs more", §4 "Both sets consist exclusively of single-turn prompts", 각주 "Released under CC-BY-4.0", §5.3 "Qualitative inspection" |
| 다음 ① | 근거 없음. 핵심 10편 중 마지막이고, 이번에 읽은 후보 2편도 ComplexConstraints를 인용하지 않습니다 | 2610.19525, 2601.04954 참고문헌 검색 |

## 2. 계보 연결 설계

### 갈래

| 갈래 | 논문(시간순) | 이 갈래가 경쟁한 것 |
|---|---|---|
| 검증 코드(hard verifier) | AutoIF → Tulu 3 IF → IFBench | 지시마다 붙인 검증 함수의 신뢰도와, 학습 제약이 평가 제약 밖으로 일반화되는가 |
| 제약 역추출·실제 지시 | CRAB, UltraIF | 강한 LLM이 복잡 지시를 직접 따르지 않고도 자연스러운 복잡 지시와 정확한 응답을 얻는가(응답에서 역번역, 실제 지시 분해) |
| 제약 밀도 | RECAST | 한 지시에 담는 제약 수(평균 13.4개)와 제약별 검증기 |
| soft 제약·rubric | VerIF, RLCF, ComplexConstraints | 코드로 못 재는 제약을 누가 어떻게 판정하는가(추론 LLM, 지시별 checklist, 전문가 rubric) |
| 지시 계층 | VerIH | 제약이 놓이는 자리(system 대 user)와 충돌 해결 |

Tulu 3는 검증 코드 갈래에 두되 노드 설명만 둡니다(17 deck이 주 deck). VerIF와 RLCF는 한 달 차이로 나왔고 서로 인용하지 않으므로 둘 사이에는 화살표를 두지 않습니다. VerIH는 데이터 원재료(RLVR-IFEval)가 검증 코드 갈래에서 오지만 ①이 충돌 부재라는 새 축이라 별도 갈래로 둡니다.

### 화살표

판정 기준은 뒤 논문의 원문 ①이 앞 논문의 ⑤를 이어받는지입니다. "원문 인용"은 뒤 논문이 앞 논문을 본문에서 인용하는지입니다. 연결 6개, 부분 연결 6개, 재료(점선) 3개로 15개를 그리고, 판정이 "연결 없음"인 2개는 빼자고 권합니다.

| # | 화살표 | 판정 | 원문 인용 | 뒤 논문 ①의 실제 출처 | 제안 라벨 |
|---|---|---|---|---|---|
| 1 | AutoIF → UltraIF | 연결 | 있음(§1, Table 1 기준선) | UltraIF ①이 AutoIF의 코드 검증 손제약을 "경직·동질적"이라 직접 지목하고, AutoIF ⑤(코드로 검증되는 원자 제약에서 출발)와 맞습니다. 같은 10k 예산 비교로 잽니다 | "코드 검증 손제약은 경직 · 같은 10k에서 IFEval Pr(S) 47.13" |
| 2 | AutoIF → RECAST | 연결 | 있음(§1) | RECAST ①이 AutoIF의 코드 검증 전용을 좁다고 지목하고, AutoIF ⑤의 "복합 지시 확장은 향후 과제"를 제약 10개 이상으로 받습니다 | "코드 검증 제약만 · 복합 지시는 향후 과제(AutoIF 한계 절)" |
| 3 | AutoIF → RLCF | 부분 연결 | 있음(§1) | RLCF ①이 AutoIF를 "검증 가능한 지시만" 쓰는 방식의 예로 IFBench와 함께 묶지만, 주된 비교 대상은 reward model과 고정 기준 judge입니다. 10번과 합류로 그립니다 | "검증 가능한 지시만으로는 주관적 측면을 못 가르침" |
| 4 | Tulu 3 → IFBench | 연결 | 있음(RLVR 방법·기준선, IFEval-OOD는 인용 없음) | IFBench ①의 "소수 검증 제약에 과적합"이 Tulu 3 ⑤(IFEval 82.4 대 IFEval-OOD 24.3, "Models generally overfit to IFEval")와 같은 주장이고, 저자군과 출발 모델(Tülu-3-8B-DPO), 학습 프롬프트(Tülu-3-SFT)가 이어집니다 | "IFEval 과적합 · IFEval-OOD 24.3(Tülu 3 8B)" |
| 5 | Tulu 3 → VerIF | 연결 | 있음(§1) | VerIF ①이 Tulu 3를 IF용 RLVR의 유일한 선행 사례로 들고 "개선 제한, hard 제약만"을 지목하며, Tulu 3 ⑤의 "더 복잡한 검증기는 향후 과제"를 받습니다 | "hard 제약만 RLVR · 개선 제한(VerIF §1)" |
| 6 | CRAB ⇢ VerIF | 재료(점선) | 있음(§3.2) | VerIF는 Crab의 제약 역번역으로 VerInstruct 지시를 만들 뿐 Crab ⑤(문체 제약 다양성)를 문제로 삼지 않습니다 | "제약 역번역으로 지시 생성" |
| 7 | CRAB·UltraIF → VerIF | 부분 연결 | 있음(§3.2, §4.2 (4)) | VerIF는 Conifer·Crab·UltraIF가 SFT 응답 합성에 집중했고 RL 데이터가 부족하다고 적지만, 두 논문의 ⑤를 지목하지는 않습니다. 5번과 합류로 그립니다 | "SFT 데이터 합성에 집중 · RL 데이터 부족" |
| 8 | CRAB → RECAST | 부분 연결 | 있음(§5, Table 1 기준선) | RECAST ①의 "인스턴스당 10개 이하"는 Crab의 6~8개(평균 7.1개)에 해당하고 응답에서 제약을 뽑는 발상을 잇지만, RECAST는 Crab의 한계를 직접 지목하지 않습니다 | "응답에서 제약 추출 계승 · 7.1개 → 13.4개" |
| 9 | Tulu 3 ⇢ RECAST | 재료(점선) | 있음(§2.1) | Tülu 3 Persona IF가 seed이자 통제 비교 기준선입니다 | "Persona IF를 seed로 · 같은 seed 대비 비교" |
| 10 | IFBench → RLCF | 연결 | 있음(§1) | RLCF ①의 "검증 가능한 지시만 쓰면 주제·문체 같은 주관적 측면을 강화하지 못함"이 IFBench ⑤("exclusively focus on verifiable constraints, which is limiting")와 맞습니다 | "검증 가능 제약만 · 주제·문체 같은 주관 요구 못 다룸" |
| 11 | VerIF → VerIH | 부분 연결 | 있음(§1) | VerIH ①은 VerIF를 IF에 추론을 쓴 선행 연구로 인용하고 "IF 데이터에 지시 충돌이 없다"를 문제로 삼습니다. VerIF ⑤(영어 전용, judge 편향)와는 다른 축입니다 | "IF 데이터에 system·user 충돌 없음(VerIH §1)" |
| 12 | Tulu 3 ⇢ VerIH | 재료(점선) | 있음(§3) | RLVR-IFEval의 프롬프트와 검증 함수를 그대로 쓰고 user 지시만 다시 씁니다 | "RLVR-IFEval 7,192개 재사용" |
| 13 | IFBench → ComplexConstraints | 연결 | 있음(§5.6) | ComplexConstraints ①의 "프로그램 검증은 좁고 무의미한 응답도 통과, IFEval식 학습은 과적합"이 IFBench ①⑤(과적합, 검증 가능 제약만)를 직접 인용해 받습니다 | "프로그램 검증은 표면 제약만 · 무의미한 응답도 통과" |
| 14 | RLCF → ComplexConstraints | 부분 연결 | 있음(§2 관련 연구) | ComplexConstraints는 LLM이 생성한 rubric이 화용적 의도를 놓친다며 전문가 rubric을 택하지만, 근거는 RubricBench이고 RLCF ⑤(72B 교사, 비용)를 지목하지 않습니다 | "LLM 생성 rubric은 의도를 놓침(인간 대비 약 27점)" |
| 15 | VerIF → ComplexConstraints | 부분 연결 | 있음(§2 관련 연구) | 관련 연구 인용뿐이고, ComplexConstraints의 judge 보정 설계가 VerIF ⑤(LLM judge 편향·해킹)와 내용상 맞습니다. 14번과 합류로 그립니다 | "noisy judge는 noisy reward · 기준마다 judge 보정" |
| 생략 권장 | AutoIF → Tulu 3 | 연결 없음 | 없음 | Tulu 3 ①은 공개 recipe가 IFEval에서 뒤처진 사정(외부)에서 왔고 AutoIF를 인용하지 않습니다 | 화살표 대신 Tulu 3 노드에 출처 라벨 |
| 생략 권장 | UltraIF → RECAST | 연결 없음 | 관련 연구 한 줄 | RECAST ①의 "LLM 재작성 합성은 제약이 동질적"을 UltraIF에 돌리지 않습니다 | 화살표 없음 |

화살표가 들어오지 않는 출발 노드에는 ①의 출처 라벨을 붙입니다. AutoIF는 "사람 주석은 확장 불가, 강한 LLM 증류는 신뢰성 보장 못함(외부: Conifer 등 증류 데이터, 탈락 후보)"입니다. CRAB은 "강한 LLM도 복잡 제약 지시를 잘 못 따름(외부: Conifer·He et al. 2024 파이프라인, GPT-4 FollowBench L5 HSR 62.4)"입니다. Tulu 3는 "공개 recipe의 IFEval 열세(외부: Tülu 2 8B SFT 42.3)"입니다. AutoIF와 CRAB의 ①은 모두 탈락 후보 Conifer를 겨누므로, 계보도 왼쪽 끝에 Conifer를 회색 외부 노드로 두고 두 출발 노드에 점선을 그리는 방법도 있습니다.

2026 후보로 이어지는 화살표는 "남은 문제" 장에서만 씁니다. IFBench → CALIF는 연결입니다(CALIF는 IFBench IF-RLVR 데이터로 IFBench §5의 품질 저하를 다섯 설정에서 측정하고, 라벨은 "제약 우선 · 응답 품질 7 → 6.4(IFBench §5)"). VerIF → Precision over Diversity도 연결입니다(VerInstruct를 그대로 쓰고 soft 판정 judge의 recall을 지목, 라벨은 "LLM judge 오류 응답 recall 33.1%(QwQ-32B 일괄 판정)"). RECAST → Precision over Diversity는 부분 연결입니다(혼합 통념의 근거로만 인용).

## 3. 통념을 뒤집은 논문

### IFBench: 단독 장 추천

- 통념: IFEval 점수가 높으면 정밀한 지시 따르기 능력이 있고, IFEval 제약으로 학습하면 그 능력이 오릅니다. IFBench 서론은 IFEval이 2B 모델도 80점대를 낼 만큼 포화됐다고 적고, 기술 보고서 대부분이 IFEval 점수를 IF 능력으로 보고한다고 적습니다(2507.02833 §1, §2 "most models report performance scores on IFEval").
- 반례와 조건: 같은 과제·평가 설정에서 제약만 새 58종으로 바꾸면 Tülu 3 8B가 IFEval 82.4에서 IFBench 28.9로 떨어지고(Table 3), GPT-4.1·Claude 3.7 Sonnet도 50% 미만입니다(§1). 같은 저자군이 Tulu 3에서 먼저 IFEval-OOD 24.3을 보고했습니다(2411.15124 §7.4.2 Table 33).
- 단서: 모델 간 점수 차이라 통제 비교가 아니고, IFBench는 일부러 어려운 제약을 골랐다고 적어(§2 "another focus was to include challenging constraints") 점수 차에 제약의 새로움과 난이도가 섞입니다. 학습 쪽 통제 근거(IFEval 제약을 더 넣으면 IFEval은 오르고 IFBench는 덜 변함)는 그림에만 있습니다(§4.2 Fig. 4). 장 본문에 "새로움과 난이도가 함께 바뀜"을 한 줄로 둡니다.
- 제안 제목: "통념: IFEval 80점대면 지시를 정확히 따른다 → IFBench: 처음 보는 제약 58종에서는 Tülu 3 8B가 82.4 → 28.9"

### 제약 충족 보상의 reward hacking(CALIF, IFBench §5): 조건부

- 통념: 검증기로 제약 충족만 보상해도 지시 따르기가 좋아집니다. CALIF는 Artificial Analysis가 IF 능력을 IFBench 제약 충족 점수만으로 평가한다고 적습니다(2610.19525 §1).
- 원문 확인: CALIF는 Qwen3 1.7B·4B(thinking·non-thinking)와 Tülu 3 8B DPO 다섯 설정에서 IFBench IF-RLVR 데이터로 학습하면 제약 충족이 평균 26.98 → 44.93으로 오르지만 응답 품질(GPT-5.6 Sol, 1~10점)은 4.51 → 2.96으로 떨어진다고 보고합니다(§1, §5 Fig. 5). base에서 실패하던 제약을 통과하게 된 응답은 품질이 평균 2.05점 떨어지고(Table 2), 공개된 OLMo 3의 DPO·RLVR 체크포인트 세 쌍에서도 같은 방향입니다(§3 Fig. 3). 같은 현상은 핵심 논문에도 이미 있습니다. Tulu 3는 낮은 KL에서 내용 없는 과최적화 응답 예시를 보이고(2411.15124 Appendix B.4), IFBench는 응답 품질 7 → 6.4와 AlpacaEval 2 33.5 → 21.3을 보고합니다(2507.02833 §5, Table 3).
- 조건부로 둔 이유: 가장 강한 수치를 낸 CALIF는 2026 후보라 원칙상 "남은 문제" 장에서 ①② 한 줄만 받습니다. 핵심 논문의 근거는 IFBench의 평균 점수 하나와 Tulu 3의 정성 예시뿐입니다.
- 받는 조건: 단독 장을 둔다면 IFBench 구축 장 바로 뒤에 두고, IFBench §5와 Tulu 3 B.4를 본문으로, CALIF 수치는 "2026 후보" 표시와 함께 둡니다. 받지 않으면 IFBench ⑤에 품질 7 → 6.4를 두고, CALIF는 남은 문제 장의 한 줄로 둡니다.
- 제안 제목: "통념: 제약 충족을 보상하면 지시를 더 잘 따른다 → IF-RLVR: 제약 충족 27 → 45, 응답 품질 4.5 → 3.0(CALIF, 다섯 설정 평균)"

### RLCF, "checklist가 reward model보다 낫다": 조건부

- 통념: RewardBench 상위 reward model이 RLHF 보상으로 가장 좋습니다(2507.18624 §5.2가 이 관행과 대비).
- 반례와 조건: 같은 Qwen2.5-7B-Instruct, 같은 응답쌍, 같은 DPO에서 선호 판정만 바꾸면 RewardBench 4위 Skywork는 IFEval prompt strict 72.5 → 68.0, FollowBench HSR 71.4 → 69.5로 떨어뜨리고 checklist는 72.6, 75.3으로 올립니다(Table 2, Table 3). RewardBench 정확도는 reward model이 checklist보다 높습니다(Table 5).
- 조건부로 둔 이유: 일반 chat 지표에서는 Skywork가 앞서(AlpacaEval 44.8 대 36.2, Arena-Hard 55.1 대 54.6, Table 4) 반례가 제약 벤치마크에서만 성립하고, reward model 비교의 주 무대는 14 Preference/Reward deck입니다.
- 받는 조건: 단독 장을 둔다면 제목 범위를 "제약 벤치마크에서"로 한정합니다. 받지 않으면 RLCF 구축 장 ④에 둡니다.
- 제안 제목: "통념: RewardBench 상위 RM이 좋은 보상 → RLCF: 같은 DPO에서 Skywork는 FollowBench HSR 71.4 → 69.5, 지시별 checklist는 75.3"

### Precision over Diversity: 조건부

- 통념: hard 제약과 soft 제약을 섞은 다양한 데이터가 IF 일반화의 열쇠입니다. 원문은 IFBench, RECAST, VerIF를 이 통념의 근거로 듭니다(2601.04954 §1).
- 반례와 조건: 같은 VerInstruct, Qwen2.5-7B-Instruct, soft 판정 Qwen3-32B, GRPO에서 hard 제약만 남긴 22.3% 데이터로 학습한 모델이 soft만 학습한 모델보다 IFEval 2.9%, CFBench 2.0% 높고 혼합과는 비슷합니다(§2.2 Table 1). soft만 학습한 모델은 학습 보상이 약 4% 높지만 평가는 2% 낮습니다(Fig. 2). soft 제약 판정의 오류 응답 recall은 Qwen3-32B 20.9%, QwQ-32B 33.1%입니다(Table 2).
- 조건부로 둔 이유: 2026 후보이고, 초록("consistently outperform those trained on mixed datasets")과 본문("performs on par with the Mix variants")의 강도가 다릅니다. VerIF 자체 ablation은 반대 방향입니다(코드만 판정 74.7 대 VerIF 84.5). 다만 VerIF의 "코드만"은 전체 데이터를 쓰되 hard 제약만 판정하고, Precision over Diversity는 soft 인스턴스를 빼며, base와 judge도 달라 직접 모순은 아닙니다.
- 받는 조건: 단독 장을 둔다면 VerIF 구축 장 바로 뒤에 "같은 VerInstruct, 다른 결론" 대비 장으로 두고 두 설정 차이를 표로 보입니다. 받지 않으면 VerIF ⑤와 남은 문제 장에 한 줄씩 둡니다.
- 제안 제목: "통념: hard와 soft 제약을 섞어야 일반화된다 → Precision over Diversity: 같은 VerInstruct에서 hard만 남긴 22% 데이터가 soft 전용보다 낫고 혼합과 비슷"

### 후보에서 뺀 것

- CRAB의 "제약을 주고 생성하면 응답 품질이 떨어진다"(2410.24175 §3.3)는 수치가 그림에만 있고, 같은 base 통제 비교에서 FollowBench는 Conifer보다 낮아(43.3 대 45.0) 통념의 반례로 세우기 어렵습니다. CRAB 구축 장 ②④에 둡니다.
- VerIF의 "학계는 SFT 데이터보다 RL 데이터를 만들어야 한다"(2506.09942 §4.2)는 TULU 3 SFT + VerIF(84.5)와 TULU 3(DPO + RLVR, 79.7)의 비교인데 데이터와 단계가 함께 달라 통제 비교가 아닙니다.
- ComplexConstraints의 "전문가 예시 1,000개로 60배 모델 격차를 메움"(2606.09118 §5.4)은 통제 비교가 없고 단일 seed입니다.
- VerIH의 "안전 데이터 없이 안전으로 일반화"(2511.04694 §5)는 지시 계층 학습의 부수 효과이며 주 무대가 15 Safety deck입니다. VerIH 구축 장 ④에 한 줄 둡니다.

## 4. 조사 파일과 어긋난 서술

[조사 파일](../../research/10-instruction-following.md)의 줄 번호 기준입니다. 원문과 다른 서술 7곳, 원문 본문에 있는데 미확인이나 vault 노트 기준으로 둔 서술 7곳으로 모두 14곳입니다.

원문과 다른 서술:

1. 35줄, 87~91줄: RLCF의 갈래를 "RLVR(checklist)"로 두고 "항목별 채점해 RL 보상으로 씀"이라 적습니다. 원문은 checklist 점수로 응답쌍의 chosen·rejected를 정해 DPO로 학습하고, 한계 절에 "we only explored preference-based RL in our work"라고 적습니다(2507.18624 §3, Limitations). 갈래는 "Pref(checklist 판정)"이 맞습니다.
2. 91줄: RLCF를 "'지시별 채점 기준'을 보상으로 쓴 가장 이른 항목(2025-07)"이라 적습니다. UltraIF(2025-02)가 지시마다 제약별 평가 질문을 만들어 rejection sampling과 DPO 선호쌍에 썼고(2502.04153 §2.3), VerIF(2025-06)가 지시별 soft 제약의 LLM 판정을 GRPO 보상으로 썼습니다(2506.09942 §3.3). RLCF의 차별점은 후보 응답의 실패 양상에서 뽑은 checklist와 항목별 가중치입니다.
3. 90줄: RLCF가 "수학·안전 도메인에서 1~1.5% 소폭 저하"라 적습니다. 원문은 GSM8K와 TruthfulQA가 1~1.5% 떨어진다고 적고, 안전은 false refusal이 줄고(XSTest safe 92.0 → 95.6) true refusal이 조금 줄어(unsafe 83.0 → 81.0) 전체가 86.0 → 86.9입니다(2507.18624 §5.5 Table 9).
4. 32줄, 71줄: RECAST가 "실제 응답에서", "실제 프롬프트·응답 쌍에서" 제약을 추출한다고 적습니다. 원문 초록도 그렇게 쓰지만, 본문의 seed는 GPT-4o가 persona로 합성한 Tülu 3 Persona IF입니다(2505.19030 §2.1, Appendix D.3). deck에는 seed를 밝혀 씁니다.
5. 36줄: VerIH ①을 "제약 데이터가 user 턴 하나에만 제약을 둠"이라 적습니다. 원문 ①은 기존 IF 데이터에 지시 충돌이 없고, 기존 instruction hierarchy 학습이 명시적 추론 없이 입력 → 응답 대응으로 다룬다는 점입니다(2511.04694 §1). VerIH는 RLVR-IFEval의 제약을 system prompt 쪽에 둡니다(§3).
6. 30줄: Tulu 3 ①을 "검증 코드가 있어도 RL 보상으로 쓰는 공개 recipe가 없음"이라 적습니다. Tulu 3는 AutoIF를 인용하지 않고, 원문 동기는 공개 recipe가 MATH·IFEval·GSM8K에서 뒤처진다는 점입니다(2411.15124 §2, Table 9의 Tülu 2 8B SFT IFEval 42.3).
7. 49줄: AutoIF의 "지시 + 검증 함수" 방식이 "Tulu 3의 RLVR-IFeval, IFBench의 IF-RLVR"로 이어졌다고 적습니다. 두 논문 모두 AutoIF를 인용하지 않습니다(2411.15124, 2507.02833 본문·참고문헌 검색). 같은 발상의 병행 계보로 쓰고, 계보도에 인용 화살표를 그리지 않습니다.

원문 본문에 있는데 미확인이나 vault 노트 기준으로 둔 서술:

8. 28줄, 143줄: AutoIF 규모를 미확인으로 둡니다. 원문 Table 5가 품질 관리 후 SFT·DPO 수를 적습니다(Qwen2-72B 10K·4K, LLaMA3-70B 15K·6K, GPT-4 25K·15K, 품질 관리 전 123K·85K·210K)(2406.13542 §4.4).
9. 29줄, 144줄: CRAB 규모를 미확인으로 둡니다. 원문은 seed 4,500개에서 13,500개, 평균 7.1개 제약을 만든다고 적습니다(2410.24175 §1, §2.1).
10. 31줄, 145줄: UltraIF 규모를 미확인으로 둡니다. 원문 Table 1은 주 실험 SFT 10k·DPO 8k, 확장 실험 SFT 181k·DPO 20k를 적습니다(2502.04153 §3).
11. 36줄, 146줄: VerIH 규모를 미확인으로 둡니다. 원문은 RLVR-IFEval 24개 범주에서 뽑은 7,192개이고 절반이 충돌 사례라고 적습니다(2511.04694 §3).
12. 47줄: AutoIF의 교차 검증과 역번역을 "vault 노트에 따르면"으로 둡니다. 원문 §3.2가 네 조건의 교차 검증과 NLI 기반 역번역 검증을 적습니다(2406.13542 §3.2).
13. 84줄: IFBench가 제약 충족만 보상하면 응답 품질이 떨어진다고 보고하고 preference 보상을 섞는다는 내용을 "vault 노트에 따르면"으로 둡니다. 원문 §5(응답 품질 7 → 6.4)와 Appendix E(Tülu-3-8B-RM 신호 혼합, IFEval 86.1·IFBench 30·AlpacaEval 31.6)가 적습니다(2507.02833).
14. 89~90줄, 155줄: RLCF의 후보 기반 checklist 생성, 채점 비용, 도메인별 저하를 vault 노트 기준으로 두고 미확인 13번으로 남깁니다. 원문 §2(candidate-based), Limitations(8×H100 약 4일), §5.5 Table 9가 적습니다. 저하 범위는 3번처럼 고쳐 씁니다.

원문과 다르지는 않지만 deck에서 보완할 곳도 적습니다. 28줄의 AutoIF ①("Conifer는 응답이 제약을 지켰는지 보장하지 못함")은 원문이 Conifer를 독점 LLM 의존과 이용 약관 문제로 비판하고, 신뢰성 보장 문제는 증류 일반에 대해 적으므로(2406.13542 §1, §2) 두 문장을 나눠 씁니다. 61줄의 "이 문제가 IFBench·VerIF·CALIF로 이어지는 reward hacking 논의의 출발점"에서 VerIF는 Tulu 3의 과최적화를 다루지 않고 hard 제약 한정과 제한적 개선을 문제로 삼습니다(2506.09942 §1). 79줄의 Precision over Diversity "hard 제약만 쓴 학습이 더 낫다"는 본문 기준으로 "soft 전용보다 낫고 혼합과 비슷"으로 씁니다(2601.04954 §2.2). 103줄의 "ACL 2026 GEM workshop에 채택"은 arXiv HTML 본문에서 확인하지 못했습니다. IFBench의 Tülu-3-8B IFBench 향상은 초록·서론(45.9)과 Table 3(44.6)이 달라 deck에는 Table 3을 쓰고 각주로 둡니다. VerIF §2.2의 "IFBench"는 Peng et al. 2025의 보상 벤치마크라 Pyatkin et al.의 IFBench와 다르다는 각주가 필요하고, VerIH Table 4의 "+VerIF"는 aligned 전용 변형이라 VerIF 논문과 다르다는 각주도 필요합니다. CRAB은 MistralCrab + DPO의 FollowBench 평균이 Table 1(49.4)과 Table 6(58.3)에서 달라 deck에는 Table 1을 씁니다.

## 5. 장 구성 제안

논문 장은 시간순이고, 계보도의 갈래 색으로 구분합니다. 각 논문의 첫 장(변화 장)에 ①②, 마지막 장(구축 장)에 ④⑤를 둡니다. 구축 장 제목은 "막힌 점 → 바꾼 것 → 통제 비교 결과"로 씁니다. Tulu 3는 논문 장 없이 계보도 노드와 요약표에만 둡니다.

| 순서 | 장 | 화면에 둘 핵심 |
|---|---|---|
| 1 | 표지 | |
| 2 | 결론 | 2024 응답을 코드로 검증하거나 응답에서 제약을 역추출 → 2025 검증 함수 붙은 프롬프트로 IF-RLVR, 제약 일반화(IFBench)·밀도(RECAST)·soft 판정(VerIF, RLCF) → 2026 전문가 rubric과 지시 계층. 제약 충족만 보상하면 응답 품질이 떨어진다는 단서 |
| 3~5 | 동기 3장 | 어려움마다 한 장: 응답이 제약을 지켰는지 어떻게 아나(→ AutoIF, VerIF, RLCF, ComplexConstraints), 어떤 제약을 몇 개나 담나(→ CRAB, UltraIF, RECAST, IFBench), 무엇을 보상하고 무엇을 우선하나(→ IFBench §5, VerIH) |
| 6 | 계보도 | 2절의 다섯 갈래와 화살표 15개, 출발 노드 출처 라벨(Conifer 외부 노드 선택), Tulu 3 노드(①⑤ 한 줄) |
| 7~8 | 차별점 축 2장 | 검증 쪽(검증 가능성, 제약 분포 일반화, 제약 밀도), 데이터 쪽(출처 자연스러움, 보상 해킹 저항성, 대화 구조) |
| 9 | AutoIF 변화 장 | 사람 주석·강한 LLM 증류 → 지시 + 검증 함수 + 단위 테스트, 실행 피드백 거르기 |
| 10 | AutoIF 구축 장 | "증류 데이터는 신뢰 못 함 → 코드로 검증 → 품질 단계 전부 제거 시 IFEval Pr(L) −2.2(같은 Qwen2-7B)" · 복합 지시는 향후 과제 |
| 11 | CRAB 변화 장 | 제약 붙이고 GPT-4가 응답 → 좋은 응답에서 이미 만족한 제약을 역번역 |
| 12 | CRAB 구축 장 | "강한 LLM도 복잡 제약을 못 따름 → 제약 역번역 13,500개 → 같은 Mistral-7B에서 Conifer 대비 IFEval +1.2, FollowBench −1.7" · 문체 제약 약점 |
| 13 | UltraIF 변화 장 | 손제약·LLM 진화 → 실제 지시 분해 + UltraComposer + 평가 질문 |
| 14 | UltraIF 구축 장 | "손제약은 경직 → 실제 지시에서 제약 학습 → 같은 10k에서 IFEval Pr(S) AutoIF 47.13 대 53.97" · 평가 질문 정확도 약 80% |
| 15 | RECAST 변화 장 | 인스턴스당 3~5개 → rule 추출기 9종 + LLM 제약, 평균 13.4개 |
| 16 | RECAST 구축 장 | "제약 10개 넘는 데이터가 없음 → 같은 seed에 제약 추가 → RECAST-Test 26.83 → 31.25(Qwen)" · seed는 합성 Persona IF, 같은 분포 평가 |
| 17 | VerIF 변화 장 | hard 제약 코드 RLVR → 코드 + 추론 LLM 하이브리드 검증 |
| 18 | VerIF 구축 장 | "hard 제약만 보상 → soft 77.7%를 QwQ가 판정 → 같은 TULU 3 SFT에서 코드만 74.7 대 84.5" · judge 지연 80%, 해킹 위험 |
| 19 | IFBench 변화 장 | IFEval 25종 학습 → 평가와 분리된 학습 제약 29종, 프롬프트당 최대 5개 |
| 20 | IFBench 실험 장 | Table 1(제약 수), Table 5(같은 프롬프트에서 DPO 대 GRPO), 변수 범위 |
| 21 | IFBench 구축 장 | "IFEval 과적합 → IFTrain + 다중 제약 GRPO → 같은 프롬프트 DPO 79.67 대 GRPO 89.65" · 품질 7 → 6.4, AlpacaEval 33.5 → 21.3 |
| 22 | IFBench 단독 장 | 3절 제목, 새로움과 난이도가 섞인다는 단서 |
| 23 | RLCF 변화 장 | 고정 기준 judge·reward model → 지시별 checklist(후보 응답 실패에서 추출) |
| 24 | RLCF 구축 장 | "검증 가능 제약만, RM은 자의적 → WildChecklists 13만 → 같은 DPO에서 FollowBench HSR 71.4 → 75.3(Skywork 69.5)" · DPO만, 4일 비용 |
| 25 | VerIH 변화 장 | 충돌 없는 IF 데이터 → system·user 일치·충돌 쌍과 추론 RLVR |
| 26 | VerIH 구축 장 | "IF 데이터에 충돌 없음 → RLVR-IFEval 7,192개 중 절반 충돌 → 같은 크기 aligned 전용 대비 IHEval conflict 54.03 → 63.48" · 두 단계 계층만 |
| 27 | ComplexConstraints 변화 장 | 프로그램 검증·LLM 생성 rubric → 전문가 rubric(의도 재진술, judge 적대 보정) |
| 28 | ComplexConstraints 구축 장 | "프로그램 검증은 무의미한 응답도 통과 → 프롬프트당 10~40개 기준 → 통제 비교 없음, Qwen3-4B 57.9 → 73.4(단일 seed)" |
| 29~30 | 요약표 2장 | 갈래별로 나눠 10행(데이터, 연도, 갈래, 제약 출처, 검증 신호, 학습 방식, 규모). Tulu 3 행은 17 deck 참조 표시, RLCF 학습 방식은 DPO |
| 31 | 2026년 12월 채택 현황 | 조사 파일 131~139줄의 공개 recipe 구성(OLMo 3·Nemotron 3 Nano의 IFBench 계열 IF RL) |
| 32~33 | 남은 문제 2장 | 2026 후보 6편(StateIF, CALIF, Precision over Diversity, ImpRIF, LsrIF, MulDimIF)을 ①② 한 줄씩. IFBench ⑤(품질 저하)에서 CALIF로, VerIF ⑤(judge 편향)에서 Precision over Diversity로, VerIH ⑤(다중 턴 미검증)에서 StateIF로 이어 붙임. CALIF와 Precision over Diversity 외 4편은 이번에 원문을 읽지 않았으므로 deck 제작 전에 ①② 원문 확인이 필요함 |
| 34 | 마무리 | |

예상 장 수는 34장입니다. 논문 장은 9편 × 2장에 IFBench 실험 장 1장을 더한 19장이고, 단독 장 1장(IFBench)이 더해집니다. 조건부 단독 장을 받으면 "제약 충족 보상의 reward hacking" 장이 IFBench 단독 장 뒤에, "checklist 대 reward model" 장이 RLCF 구축 장 뒤에, "같은 VerInstruct, 다른 결론" 대비 장이 VerIF 구축 장 뒤에 들어가 37장이 됩니다.

## References

- [1] Self-play with Execution Feedback: Improving Instruction-following Capabilities of Large Language Models (AutoIF), arXiv:2406.13542 (v3), https://arxiv.org/html/2406.13542
- [2] Constraint Back-translation Improves Complex Instruction Following of Large Language Models (CRAB), arXiv:2410.24175 (v2), https://arxiv.org/html/2410.24175
- [3] Tülu 3: Pushing Frontiers in Open Language Model Post-Training, arXiv:2411.15124 (v5), https://arxiv.org/html/2411.15124
- [4] UltraIF: Advancing Instruction Following from the Wild, arXiv:2502.04153 (v2), https://arxiv.org/html/2502.04153
- [5] RECAST: Expanding the Boundaries of LLMs' Complex Instruction Following with Multi-Constraint Data, arXiv:2505.19030 (v5), https://arxiv.org/html/2505.19030
- [6] VerIF: Verification Engineering for Reinforcement Learning in Instruction Following, arXiv:2506.09942 (v1), https://arxiv.org/html/2506.09942
- [7] Generalizing Verifiable Instruction Following (IFBench), arXiv:2507.02833 (v3), https://arxiv.org/html/2507.02833
- [8] Checklists Are Better Than Reward Models For Aligning Language Models (RLCF), arXiv:2507.18624 (v2), https://arxiv.org/html/2507.18624
- [9] Reasoning Up the Instruction Ladder for Controllable Language Models (VerIH), arXiv:2511.04694 (v5), https://arxiv.org/html/2511.04694
- [10] ComplexConstraints and Beyond: Expert Rubrics for RLVR, arXiv:2606.09118 (v3), https://arxiv.org/html/2606.09118
- [11] Diagnosing and Correcting Reward Hacking in Verifiable Instruction Following (CALIF, 2026 후보), arXiv:2610.19525 (v1), https://arxiv.org/html/2610.19525
- [12] Precision over Diversity: High-Precision Reward Generalizes to Robust Instruction Following (2026 후보), arXiv:2601.04954 (v2), https://arxiv.org/html/2601.04954
- [13] 조사 파일: [research/10-instruction-following.md](../../research/10-instruction-following.md)
- [14] 시리즈 공통 원칙: [PRINCIPLES.md](../PRINCIPLES.md) "논문 서사" 절
