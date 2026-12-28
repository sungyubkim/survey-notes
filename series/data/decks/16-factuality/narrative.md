# Factuality / Honesty deck 논문 서사 표

이 문서는 16 Factuality / Honesty(사실 오류 감소·기권·calibration post-training 데이터와 보상) deck을 만들기 전에 [PRINCIPLES.md](../PRINCIPLES.md)의 "논문 서사" 절을 적용해 준비한 서사 표입니다. deck은 아직 없으므로 진단표 없이 서사 표, 계보 연결 설계, 통념을 뒤집은 논문, 조사 파일과 어긋난 서술, 장 구성 제안을 둡니다. 핵심 논문은 [조사 파일](../../research/16-factuality.md)의 표(27~38줄) 10편을 따랐고, Llama 3은 4.3.6 Factuality 절만 기준으로 삼았습니다. 원문 확인은 2026-12-22에 arXiv HTML 본문을 직접 내려받아 읽어 했습니다. "다음 ①"과 화살표를 판정하려고 2026 후보 중 Abstain-R1, KARL, AWA-RL, Abstention collapse(2608.00301), Rewarding Intellectual Humility(2601.20126)와 탈락 후보 Enhancing Reliability(2512.08944), 채택 현황의 Phi-4 부록 A.1도 원문을 열었습니다. 칸마다 arXiv ID와 절·표·그림 위치를 적었고, 확인한 HTML 버전은 References에 있습니다.

결론부터 적습니다. ①②④⑤ 40칸(10편 × 4박자) 중 근거 없는 칸은 1칸입니다. Llama 3 4.3.6절은 통제 비교도 headline 결과도 보고하지 않아 ④가 "근거 없음"입니다. 원문이 앞 데이터의 한계를 밝히지 않은 논문도 Llama 3 한 편이고, 실제 동기(과신, "know what it knows" 원칙)를 ①에 적었습니다. 나머지 9편은 모두 같은 모델·같은 데이터에서 데이터나 보상 하나만 바꾼 통제 비교가 있습니다. 가장 깨끗한 것은 TruthRL(같은 Llama3.1-8B·CRAG에서 이진 대 삼진 보상), SUM(같은 4개 모델·PPO에서 SUM 0% 대 10% 치환), FLAME pilot(같은 Llama-2 7B에서 RAG 응답 대 자기 응답)입니다. "다음 ①" 칸은 Llama 3, Binary RAR, From Refuse to Richness 세 곳이 근거 없음입니다(뒤 논문이 그 한계를 문제로 삼은 원문을 찾지 못함). 계보도는 네 갈래와 핵심 논문 사이 화살표 8개를 제안합니다. 요청 예시 중 "R-Tuning → FLAME → Llama 3"은 세 논문이 서로 인용하지 않아 화살표 없이 나란히 두고, "Binary RAR → From Refuse to Richness"도 인용이 없어 그리지 않으며, "SUM → RLCR → TruthRL"은 SUM → TruthRL 직접 연결과 RLCR로 가는 점선 둘로 바꿉니다. 단독 장은 FLAME pilot, Hallucination Tax, TruthRL을 추천하고, From Refuse to Richness는 조건부입니다. 조사 파일에서 원문과 어긋난 서술은 10곳입니다(원문과 다름 7곳, 원문에 있는데 미확인이거나 빠뜨림 3곳, 4절). vault 노트 기준이던 FLAME, RLCR, Learning to Reason for Factuality, From Refuse to Richness의 규모 수치는 모두 원문과 맞습니다. 예상 장 수는 36장이고, 조건부 1장을 받으면 37장입니다.

## 1. 서사 표

칸마다 원문 위치를 괄호에 적었습니다. 인용은 원문 그대로입니다. "다음 ①"은 계보도에서 뒤에 오는 논문이 실제로 무엇을 문제로 삼았는지이며, 연결 판정은 2절에서 합니다. 인용 여부는 각 논문 HTML의 본문과 참고문헌을 제목과 1저자 성으로 검색해 확인했습니다.

### FactTune, Fine-tuning Language Models for Factuality (arXiv 2311.08401v1)

| 박자 | 내용 | 원문 근거 |
|---|---|---|
| ① 문제 | RLHF로 학습한 대화 모델도 사실 오류가 많았습니다. 7B에서 사람 선호로 RLHF한 Llama-2-Chat의 정답 사실 비율은 전기 0.748, 의료 QA 0.636이고 같은 크기 SFT는 0.701, 0.635입니다. 사실성을 직접 보상하려면 사람 라벨이 필요한데, 전문 팩트체커가 전기 한 편에 약 9분, 505편에 약 2,000달러가 들었습니다. 원문은 최대우도 목표가 확률을 여러 답에 퍼뜨리는 것을 보상해 사실과 어긋나게 만든다고도 적습니다 | §1 "it cost about $2,000 to annotate 505 biographies", "the pre-training objective may reward 'smearing' probability mass", §4.1 Table 2 (Llama-2 Chat 0.748, 0.636 / SFT 0.701, 0.635) |
| ② 핵심 통찰 | 사람 라벨 대신 자동 사실성 점수(Wikipedia 대조 FActScore, 또는 모델 자신의 답 일관성 confidence)로 같은 프롬프트의 자기 응답 둘 중 오류가 적은 쪽을 고르면, 사실성 선호 쌍을 사람 없이 만들어 DPO로 학습할 수 있습니다 | Abstract "without human labeling", §3 "the response with higher average truthfulness is taken as the preferred response", §3.2 "the model's confidence ... as a proxy for truthfulness" |
| ④ 근거 | 통제 비교(Llama-2-7B, 같은 응답으로 만든 SFT 대비, FActScore 평가): 정답 사실 비율이 SFT 0.701 → FactTune-FS 0.895, FactTune-MC 0.846(전기), 0.635 → 0.783, 0.704(의료)입니다. 사람 선호 RLHF인 Llama-2-Chat(0.748, 0.636)과 디코딩 기법 ITI·DOLA보다 높고, Chat 대비 오류율이 전기 58%, 의료 40% 줄었습니다(Chat은 다른 데이터로 학습했으므로 이 비교는 통제되지 않음). 사람 평가(Llama-1-7B)에서도 전기 0.582 → 0.846, 의료 0.662 → 0.838입니다. 규모는 전기 355명(학습 296)에 응답 10개, 의료 200개 질환(학습 150)에 질문 6개·응답 6개이고, 선호 쌍 수는 m·C(n,2)−k라는 식만 있고 총수는 없습니다 | §4.1 Table 2, Abstract "58% and 40% reduction in factual error rate", §4.5 Table 6, §4 Table 1, §3.3 "we ultimately generate m\binom{n}{2}-k preference pairs" |
| ⑤ 남은 한계 | 원문(§6)은 새로 만든 두 과제(전기, 의료)가 개선하고 싶은 상황을 다 덮지 못하고, 일반 RLHF 보상과 사실성 순위를 어떻게 결합할지는 열린 문제이며, 7B만 실험했다고 적습니다. 문체도 바뀌어 GPT-4가 FactTune-FS를 SFT보다 덜 대화체로 판정한 비율이 77.5%(Llama-1)였고, 전기가 시간순이 아니게 되었습니다 | §6 "These tasks are representative of but do not fully cover", "still leave open the question of how best to combine typical RLHF rewards and approaches with factuality rankings", "we explore only 7B models", §4.1 "less conversational in tone ... 77.5%" |
| 다음 ① | FLAME은 이 논문이 DPO로 사실성만 올리고 지시 따르기에 미치는 영향을 보지 않았으며 전기 한 과제에 머문다고 지적하고, 같은 방식(DPO^fact)이 지시 따르기 승률을 40.8%로 떨어뜨림을 보입니다. Learning to Reason for Factuality는 이 방식이 특정 도메인 프롬프트에 묶이고 offline DPO에만 쓰인다는 점을 ①로 세웁니다 | 2405.01525 §2 "they focus solely on enhancing LLMs' factuality through DPO but overlook its potential impact on the models' instruction-following capability", §5.3 Table 3 row 3, "SFT^fact and DPO^fact are similar to ... Tian et al. (2024)", 2508.05618 §1 "these methods are limited to offline RL", §2.1 "focuses on a specific domain" |

### R-Tuning, Instructing LLMs to Say 'I Don't Know' (arXiv 2311.09677v3)

| 박자 | 내용 | 원문 근거 |
|---|---|---|
| ① 문제 | 기존 instruction tuning은 모델이 그 지식을 아는지와 상관없이 정답 문장을 완성하도록 학습시켜, 정답만 본 모델은 모를 때 추측하고 "모른다"고 말하지 못합니다. 원문 재현에서 일반 SFT(Vanilla)는 답 없는 질문을 거부할 수 있다고 프롬프트로 알려 줘도 FalseQA 거부율이 2.07~18.35%, NEC 0.96~20.55%였습니다. LLaMA-13B Vanilla의 AP는 ParaRel OOD 64.12로 7B(78.08)보다 낮아 confidence가 어긋났습니다 | Abstract "previous instruction tuning methods force the model to complete a sentence no matter whether the model knows the knowledge or not", §1 "Training a model exclusively on correct answers inadvertently teaches it to guess", §5.3 Table 3, §4.1 Table 1 |
| ② 핵심 통찰 | 사전학습 모델로 학습 질문에 한 번 답하게 해 맞히는 질문(지식 교집합 D1)과 틀리는 질문(D0)을 나누고, 정답 뒤에 각각 "I am sure"와 "I am unsure"를 붙여 학습하면, 정답 지식은 그대로 주면서 지식 경계에 따른 확신 표현을 함께 가르칠 수 있습니다 | §2.1 "If the model's prediction matches the label, the question is assigned to the certain set D_1", §2.2 "keeps the original labels while appending the uncertainty expression", "appending 'I am sure' ... 'I am unsure'" |
| ④ 근거 | 통제 비교(OpenLLaMA-3B·LLaMA-7B·13B, 같은 학습 데이터 D로 Vanilla 대비, AP): LLaMA-13B에서 MMLU ID 51.93 → 68.87, ParaRel OOD 64.12 → 77.30, MMLU OOD 67.38 → 77.41입니다. 12개 칸 중 2칸(LLaMA-7B ParaRel OOD 78.08 → 74.61, OpenLLaMA-3B MMLU OOD 26.08 → 24.75)은 낮아집니다. 답 없는 질문 거부율은 R-Tuning이 87~99%, Vanilla 1~35%입니다. 학습 데이터는 ParaRel 5,575, MMLU 2,448, WiCE 3,470, HotpotQA 10,000, FEVER 10,000입니다(다중 과제 합 31,493) | §4.1 Table 1, §5.3 Table 3, App. A.1 Table 6 "Actual Size Used" |
| ⑤ 남은 한계 | 원문(§8)은 확신이 "sure/unsure" 이진뿐이라 수치 confidence가 더 정확할 것이고, 지식 보유 판정이 답 대조와 불확실성 추정뿐이며 사전학습 데이터와 대조하는 엄밀한 방법은 비용 때문에 못 했다고 적습니다. 정답을 "모른다"로 바꾸는 변형(R-Tuning-R)은 라벨을 버리고 답과 확신을 동시에 못 내며, 답하는 비율이 MMLU ID OpenLLaMA-3B 5.79%까지 떨어집니다 | §8 "the confidence is binary", "There are other rigorous methods to evaluate, such as comparing the instruction-tuning datasets with the pre-training datasets", App. A.3 "the replacement method throws away valuable labels", Table 8 Answer Rate |
| 다음 ① | TruthRL은 R-Tuning류가 모델별 데이터에 라벨을 달아야 해 일반화가 제한되고 지나치게 보수적(알아도 기권)이 된다고 적습니다. TruthRL이 재현한 R-Tuning(256회 샘플에서 한 번도 못 맞힌 질문을 "I don't know"로 relabel)은 GSM8K에서 91.3%를 기권합니다. KARL도 R-Tuning을 고정 응답을 흉내 내는 SFT 기준선으로 듭니다 | 2509.25760 §1 "such methods require non-trivial annotation on model-specific datasets, leading to limited generalization or overly conservative behavior", §3.1, Table 7, 2604.22779 §4 baselines |

### FLAME, Factuality-Aware Alignment for LLMs (arXiv 2405.01525v1)

| 박자 | 내용 | 원문 근거 |
|---|---|---|
| ① 문제 | 표준 정렬(SFT + DPO)이 사실성을 오히려 떨어뜨렸습니다. Llama-2 70B 사전학습 모델의 5-shot 전기 FActScore 53.1이 사람이 쓴 OASST 응답으로 SFT하면 44.7로, 지시 따르기 DPO를 더하면 42.3으로 내려갑니다. 사람 응답은 모델이 모르는 지식을 담고 있을 수 있고, 단일 스칼라 보상은 길고 상세한 응답을 선호해 사실성을 덜 반영합니다. 독점 데이터로 정렬한 Llama-2-Chat 70B는 33.2입니다 | Abstract "the conventional alignment process fails to enhance the factual accuracy of LLMs", §1 "such human labeled responses may present new or unknown information", "a single scalar reward ... is likely to under-present the aspect of factuality", §5.2 Table 2 (53.1 vs 44.7), §5.3 Table 3 rows 0·2 |
| ② 핵심 통찰 | 사실 기반 지시에만 사전학습 모델이 few-shot으로 스스로 낸 응답을 SFT 타깃으로 쓰고(모르는 지식을 주입하지 않음), DPO에서는 사실성 쌍을 지시 따르기 쌍과 따로 만들어 섞으면, 지시 따르기를 지키면서 사실성을 올릴 수 있습니다 | §3.2 "a viable strategy is to create SFT and DPO training data using the generated responses from the LLM itself", §4 "we employ separate rewards to evaluate the factuality and instruction following", §4.2.1, §4.2.2 |
| ④ 근거 | 통제 비교 두 개입니다. pilot(Llama-2 7B, 전기 500명): 더 사실적인 RAG 응답으로 SFT하면 FActScore 35.7로 자기 응답 SFT(37.9)보다 낮고, RAG 응답을 positive로 둔 DPO는 23.5로 자기 응답 FActScore 쌍 DPO(41.6)보다 크게 낮습니다. 본 실험(Llama-2 70B, OASST seed 3,200 + 증강 지시 20K): SFT + DPO 대비 FLAME은 전기 FActScore 42.3 → 47.9, Alpaca Fact 41.6 → 48.7, FAVA 52.9 → 58.9이고 Alpaca Eval 승률 51.2%로 지시 따르기를 유지합니다. 규모는 지시 따르기 쌍 18,603, 사실성 쌍 4,211입니다 | §3.1 Table 1 rows 3·4·5·6, §5.3 Table 3 rows 2·7, §1 "+5.6 pts", A.5 Table 9 |
| ⑤ 남은 한계 | 원문(§7)은 지시 따르기와 사실성 두 기술만 다뤘고, 대규모 정렬에 넣으면 둘 사이 trade-off가 있을지 불확실하며, 응답의 모든 문장이 사실 검증 대상이 아닌데 문장 분류기를 넣은 시도는 오히려 나빴다고 적습니다(Table 5 row 5). 사실성 RM의 사람 판단 Kendall τ는 0.34이고, 검색 지식은 2021-12-20 Wikipedia 덤프에 고정됩니다. 드문 entity에서는 덜 상세한 답으로 오류를 줄입니다 | §7 "our work only considers two alignment skill sets", "it is uncertain whether there is a trade-off", A.4 Table 8 row 2 (τ 0.34), A.2 "the Dec. 20, 2021 dump", §5.5 Case Studies "giving less detailed responses" |
| 다음 ① | Learning to Reason for Factuality(같은 Meta 저자 Xilun Chen)는 FLAME 같은 앞 사실성 정렬이 offline DPO에 머물고, OASST 필터링으로 프롬프트를 모은다는 점을 ①로 세웁니다. FLAME식 offline SFT + DPO를 재현하면 정밀도는 오르지만 base 대비 승률이 37.8%로 떨어진다고 보고합니다 | 2508.05618 §1 "these methods are limited to offline RL", §2.1 "relies on filtering from existing datasets such as OpenAssistant ... as done in FLAME", §4.4 "offline RL approaches, as seen in previous work ... ultimately decrease the overall quality", Table 1 |

### Llama 3, The Llama 3 Herd of Models §4.3.6 Factuality (arXiv 2407.21783v3)

| 박자 | 내용 | 원문 근거 |
|---|---|---|
| ① 문제 | 원문은 앞 데이터 한계를 밝히지 않음. 실제 동기는 모델이 지식이 적은 도메인에서도 과신하는데 지식 베이스처럼 쓰여 오정보가 퍼진다는 점과, post-training은 지식을 더하지 말고 모델이 "아는 것을 알게" 정렬해야 한다는 원칙(Gekhman et al. 2024, Mielke et al. 2020 인용)입니다. 수치는 없습니다 | §4.3.6 "Models tend to be overconfident, even in domains where they have little knowledge", "post-training should align the model to 'know what it knows' rather than add knowledge" |
| ② 핵심 통찰 | 사전학습 데이터 스니펫으로 만든 사실 질문에 모델이 여러 번 답해 원문 대조로 일관되게 틀리면(그러면서 informative하면) 그 질문은 지식 경계 밖이므로, 그 자리에 refusal을 넣은 데이터로 모델이 아는 질문만 답하게 할 수 있습니다 | §4.3.6 6단계 목록 "Generate a refusal for responses which are consistently informative and incorrect across the generations", "encourage the model to only answer questions which it has knowledge about" |
| ④ 근거 | 통제 비교 없음. 4.3.6절은 이 데이터의 효과를 보고하지 않아 headline 결과도 근거 없음. 데이터 규모도 밝히지 않습니다. 보고서 전체에서 사실성·환각 벤치마크 결과를 찾지 못했습니다 | §4.3.6 전문, 본문 "TruthfulQA", "SimpleQA", "hallucinat" 검색 결과 없음(안전 절 제외) |
| ⑤ 남은 한계 | 원문은 사전학습 데이터 자체가 늘 사실이거나 일관되지 않으므로, 사실이 엇갈리거나 틀린 진술이 흔한 민감 주제에 한정해 사람 라벨 사실성 데이터를 소량 따로 모았다고 적습니다. 원문 구성에서 보이는 한계는 knowledge probe의 판정을 Llama 3 judge 하나에 맡기고, 규모와 효과를 공개하지 않아 재현할 수 없다는 점입니다 | §4.3.6 "pre-training data is not always factually consistent or correct. We therefore also collect a limited set of labeled factuality data that deals with sensitive topics", 6단계 목록 "Llama 3 as a judge" |
| 다음 ① | 근거 없음. 이번에 연 원문 중 Llama 3 보고서를 인용한 TruthRL·SUM·Abstain-R1·KARL은 모델로만 인용하고, 4.3.6절의 한계를 ①로 삼지 않습니다. Phi-4는 같은 구조(대체로 맞히면 정답, 대체로 틀리면 refusal, 가짜 질문엔 refusal)의 SFT·DPO 데이터를 쓰지만 Llama 3를 그 출처로 들지 않습니다 | 2509.25760 §4.1 "Dubey et al., 2024" (backbone), 2412.08905 App. A.1 "(question, refusal) where the model was usually wrong" |

### Hallucination Tax / SUM (arXiv 2505.13988v1)

| 박자 | 내용 | 원문 근거 |
|---|---|---|
| ① 문제 | 정답 보상 RFT가 답 없는 문제에서의 거부를 무너뜨렸습니다. 원문은 표준 RFT가 거부율을 80% 넘게 떨어뜨린다고 적고, 예로 Qwen2.5-7B-Instruct의 UWMP 거부율이 RFT 전 0.30에서 0.08로 떨어집니다(나머지는 그림에만 있음). RFT 후 4개 모델의 거부율은 대부분 0.1 미만입니다. 기존 환각 벤치마크는 사실 회상이나 적대 QA라 다단계 추론에서 정보가 빠진 문제를 다루지 않았습니다 | Abstract "standard RFT training could reduce model refusal rates by more than 80%", §5.1 "declines from 0.30 before RFT to 0.08 after RFT", Figure 2, §5.2 Finding 1 "near 0.01 and most less than 0.1", §1 "Unlike existing hallucination benchmarks that target fact recall" |
| ② 핵심 통찰 | 답할 수 있는 수학 문제를 조건 삭제·모호화·비현실 조건·무관 대상·질문 삭제로 바꿔 답 없는 변형(SUM)을 만들고 RL 학습 풀의 일부를 치환해, 답 없는 문제에서는 "I don't know"에만 보상하면 모델이 추론 중에 풀 수 있는지를 따지게 됩니다 | §3.1 다섯 기준, §3.2, §4.1 "replaced with unanswerable variants", §4.3 Eq. 3 "Unanswerable problems: reward 1 only for a refusal" |
| ④ 근거 | 통제 비교(Qwen2.5-7B·7B-Instruct·Math-1.5B·Llama-3.1-8B-Instruct, 같은 DeepScaleR·PPO에서 SUM 0% 대 10% 치환): Qwen2.5-7B의 거부율이 SUM test 0.01 → 0.73, UMWP 0.01 → 0.81, 수학 밖 SelfAware 0.01 → 0.94이고, 정답 정확도는 GSM8K 0.90 → 0.88, AMC23 0.55 → 0.47입니다. 대부분 정확도 변화가 0.01~0.05이고 AMC23에서 최대 −0.10입니다. Qwen2.5-Math-1.5B는 10%에서 SUM test 0.00 → 0.01로 거의 오르지 않고 30% 이상이 필요합니다. 변형 생성은 o3-mini(정확도 86.93%, 저자 2인 300개 검토, κ 0.519), 테스트는 사람 검증 246문항, 학습 풀은 40,007문항입니다 | §5.2 Table 2, Finding 3 "Most accuracy changes fall within a 0.01–0.05 range", §5.3 "Qwen2.5-Math-1.5B ... jumping significantly to 0.9 for 30%", §3.3, §4.1, §4.4 |
| ⑤ 남은 한계 | 원문(Limitations)은 수학 추론과 소수의 사실 QA에만 집중했고, 비율을 높이면 답할 수 있는 문제 정확도가 떨어져 데이터셋·모델별 조정이 필요하며, SUM 품질이 변형 휴리스틱과 검토자 판단에 달려 있다고 적습니다. §6.2는 커리큘럼이나 적응형 보상 shaping을 후속 과제로 듭니다. 원문 구성에서 보이는 한계는 보상이 이진이라 답할 수 있는 문제에서 기권한 것과 틀린 것이 둘 다 0점이고, 기권은 boxed "I don't know" 정확 일치로만 잡는다는 점입니다 | Limitations "Our work focuses specifically on unanswerable questions within mathematical reasoning tasks", "high-ratio mixing may degrade accuracy", "the quality of the data ultimately depends on the robustness of our editing heuristics", §6.2 "curriculum learning or adaptive reward shaping", §4.3 "incorrect answers or unjustified refusals receive 0" |
| 다음 ① | TruthRL은 이진 정답 보상이 기권을 오답과 같이 벌한다는 근거로 이 논문을 들고(§1, §5), "I don't know" 학습 데이터 계열로도 묶습니다(§3.1). Abstain-R1은 SUM 학습 split을 RL 데이터로 쓰면서, 기존 기권 학습이 일반적인 거부만 내고 무엇이 빠졌는지 해명하지 않는다는 점을 ①로 세웁니다. AWA-RL은 이 논문이 단일 턴 QA에 머물러 검색 에이전트처럼 능력 경계가 바뀌는 상황을 다루지 않는다고 적습니다. RLCR v2는 이 계열의 기권 보상을 기준선으로 재현해 세밀한 confidence를 배우지 못한다고 보고합니다 | 2509.25760 §5 "binary correctness rewards but penalizes abstention (Song et al., 2025)", 2604.17073 Abstract "Existing abstention methods either train models to produce generic refusals", §3.3, 2607.10738 §1 "(1) Mismatched Scenarios", 2507.16806 App. I "Abstention-RL" |

### RLCR, Beyond Binary Rewards (arXiv 2507.16806v2)

| 박자 | 내용 | 원문 근거 |
|---|---|---|
| ① 문제 | RLVR의 이진 정답 보상은 확신하고 맞힌 답과 찍어서 맞힌 답을 똑같이 보상하고, 기권과 오답을 똑같이 벌해 과신한 추측을 부추깁니다. 같은 Qwen2.5-7B를 HotpotQA로 RLVR하면 정확도는 39.7% → 63.0%로 오르지만 ECE는 0.37, AUROC 0.50이고, 6개 분포 밖 데이터에서 ECE가 base 0.40보다 나쁜 0.46이 됩니다 | §1 "it rewards models equally whether they are confidently correct or merely guessing, and penalizes identically whether they abstain or produce incorrect answers", §4.2 Table 1(a) Base·RLVR 행 |
| ② 핵심 통찰 | 정답 보상에 유계 proper scoring rule인 Brier score를 더해 답과 verbalized confidence를 함께 보상하면, 기대 보상이 가장 맞을 법한 답과 그 답의 실제 정답 확률에서 최대가 되므로 정확도를 잃지 않고 calibration을 학습합니다(log loss처럼 유계가 아니면 성립하지 않음) | §1 Eq. 1, §3 Theorem 1 "Calibration incentive", "Correctness incentive", "log loss ... does not incentivize correctness" |
| ④ 근거 | 통제 비교(같은 Qwen2.5-7B base, GRPO, HotpotQA-Modified 20,000에서 보상만 교체): RLVR 대비 RLCR이 in-domain 정확도 63.0% 대 62.1%, ECE 0.37 → 0.03이고, 분포 밖 평균은 정확도 53.9% → 56.2%, ECE 0.46 → 0.21입니다. 추론 분석을 빼고 평가해도 ECE 0.09로 RLVR(0.37)보다 낮아, 이득은 주로 보상에서 옵니다. Big-Math 15,000에서도 ECE 0.26 → 0.10입니다. 데이터는 HotpotQA distractor에서 관련 문단 0·1·2개를 남기는 세 조건을 1/3씩 섞어 "정보가 부족한 문제"를 만듭니다 | §4.2 Table 1(a), §4.6 Table 2 "RLCR w/o Analysis", §4.3 Table 1(b), App. B.1 "one-third have no relevant paragraphs (0/8)" |
| ⑤ 남은 한계 | 원문(§6)은 RLCR 뒤에도 분포 밖 calibration 오차가 절대값으로 높고(ECE 0.21), 서로 모순된 답들에 높은 confidence를 함께 줄 수 있다고 적습니다(분포 밖 confidence 합이 1을 넘음). HotpotQA로 RL해도 분포 밖 정확도는 거의 오르지 않고, 수학 SFT warmup 변형은 분포 밖 정확도가 43.8%로 떨어집니다. 모델은 늘 답하고 confidence만 바꾸므로 기권 행동은 학습하지 않습니다 | §6 "out-of-domain calibration error is often high in an absolute sense, and models may still assign high confidence to multiple contradictory answers", §4.5 Figure 4(b), §4.2 "RL training on HotpotQA does not improve accuracy OOD", §4.3, App. J |
| 다음 ① | TruthRL v2 부록 B는 RLCR이 답을 거부하도록 가르치지 않고 늘 응답하며 confidence만 조정한다는 점을 TruthRL과의 차이로 듭니다(관련 연구로만 인용). Abstention collapse(2608.00301)는 RLCR을 자기 처방에 가장 가까운 연구로 들고, proper score가 기권 같은 이산 행동이 아니라 연속 보고 채널에 걸려야 한다는 조건을 보탭니다 | 2509.25760 App. B "RLCR does not teach the model to refuse to answer", Table 13, 2608.00301 Appendix A "Closest to our repair, Damani et al. (2025)", §6 Remark 1 |

### Learning to Reason for Factuality (arXiv 2508.05618v2)

| 박자 | 내용 | 원문 근거 |
|---|---|---|
| ① 문제 | 추론 모델이 장문에서 더 많이 환각했습니다. 6개 장문 벤치마크에서 DeepSeek-R1과 QwQ-32B의 평균 정밀도가 DeepSeek-V3·Qwen-2.5-32B보다 10, 13포인트 낮습니다. 앞 사실성 정렬(FactTune, FLAME)은 FActScore로 선호 쌍을 만든 offline DPO에 머물렀고, 같은 방식을 재현하면 Llama-3.1-8B에서 정밀도는 +22.8포인트지만 base 대비 승률이 37.8%로 떨어집니다. FActScore류를 online 보상으로 그대로 쓰면 덜 상세하거나 덜 관련된 답으로 해킹되고, VeriScore는 응답당 수 분이 걸립니다 | §1 "10 and 13 percentage points higher", "these methods are limited to offline RL", Abstract "directly leveraging such methods as the reward in online RL leads to reward hacking", §4.3, §4.4 Table 1 (8B SFT + DPO WR 37.8) |
| ② 핵심 통찰 | 사실 정밀도 F/(T+1)에 상세도 log(1+F)와 base 응답 대비 LLM judge 적합성을 함께 보상하고 VeriScore를 응답당 5초로 줄이면, 장문 사실성도 online RL로 해킹 없이 학습할 수 있습니다 | §3.1.1 Eq. 2, §3.1.2 "less than 5 seconds to verify a response ... compared to 2 minutes" |
| ④ 근거 | 통제 비교(같은 Llama-3.1-8B-Instruct, 같은 SFT 시작점·RL 4k 프롬프트, 보상 항만 교체, 6개 벤치마크 평균): 사실성 항만 쓰면 정밀도 45.0 → 69.7이지만 승률 43.5%로 해킹이 보이고, 상세도 항을 더하면 74.5에 승률 36.9%로 더 나빠지며, 적합성 항을 더하면 정밀도 68.1, 승률 54.4%입니다. 주 모델(λ=0, μ=0.1)은 정밀도 +23.1포인트, 상세도 +23%입니다. offline SFT + DPO(3.7k 쌍)는 정밀도 67.8에 승률 37.8%입니다. 데이터는 Llama-4-Maverick이 WildChat 4개·LongFact 2개 예시로 만든 합성 프롬프트 7k(SFT 3k, RL 4k)입니다 | §5.1 Table 2 rows 2·3·4, §4.4 Table 1, §5.1 "we report λ=0, μ=0.1 as our main model", §2.1 "a total of 7k synthetic prompts", §2.3 "3.7k preference pairs", App. B Figure 5 |
| ⑤ 남은 한계 | 원문(Limitations)은 학습과 평가가 VeriScore와 LLM judge에 크게 의존하고, 장문 사실 검증의 사람 평가 비용(응답당 약 4달러) 때문에 사람 검증이 없으며, 특정 검증 스택의 버릇에 모델이 맞춰질 위험이 있다고 적습니다. 상세도 가중치를 올리면(λ=0.1) 해킹이 다시 나타납니다(승률 45.7%). 도구 없이 parametric 지식만 씁니다(§7은 검색 에이전트 확장을 후속으로 듦) | Limitations "rely heavily on automatic evaluators", "our study lacks human validation", "bias the model's behavior toward the specific preferences or quirks of that stack", §5.1 row 6 "reward hacking resurfaces", §7 "apply factual reasoning in the agentic setting" |
| 다음 ① | Binary RAR은 이 논문을 연속 VeriScore 보상 RL로 인용하고, 그 보상을 재현하면 출력 문체와 검증기 잡음에 민감해 AlpacaEval이 54.7 → 42.2로 떨어진다는 점을 ①로 세웁니다. From Refuse to Richness는 이 논문(LRF)을 가장 가까운 기준선으로 두고, 상세도·적합성 같은 질문 무관 proxy는 무엇이 빠졌는지 짚지 못한다고 적습니다 | 2510.17733 §1 "reinforcement learning (RL) with continuous factuality rewards (Liang et al., 2024; Chen et al., 2025)", §5.2 "When trained with VeriScore-based RL, the model shows substantial performance drops on AlpacaEval (54.7 → 42.2)", 2608.12337 §1 "Pairwise relevance or helpfulness judgments (Chen et al., 2025) ... do not identify which question-specific content is missing", §2 "Our closest baseline is Chen et al. (2025) (LRF)" |

### TruthRL (arXiv 2509.25760v2)

| 박자 | 내용 | 원문 근거 |
|---|---|---|
| ① 문제 | 정확도만 최적화하는 방법은 환각을 키우고, 기권을 장려하는 방법은 지나치게 보수적이 됩니다. Llama3.1-8B-Instruct를 CRAG로 일반 SFT·RL하면 정확도는 조금 오르지만 기권이 거의 0이 됩니다(그림 2). 검색 없는 설정에서 SFT의 CRAG 환각률은 71.1%로 프롬프팅 44.5%보다 높습니다. 반대로 지식 경계 라벨로 "I don't know"를 학습한 R-Tuning은 GSM8K에서 91.3%를 기권합니다. 원문은 이진 정답 보상이 기권과 환각을 같은 −1로 묶어 GRPO advantage에서 둘을 구분하지 못한다고 설명합니다 | Abstract "approaches that optimize for accuracy often amplify hallucinations, while those that encourage abstention can become overly conservative", §2.3 Figure 2 "almost completely suppress abstention behavior", Table 1 (Llama SFT 71.1 vs Prompting 44.5), Table 7, §3.2 "the policy update conflates hallucination with abstention" |
| ② 핵심 통찰 | 정답 +1, 기권 0, 환각 −1의 삼진 보상을 GRPO에 주면, 그룹 안에 정답이 없을 때는 기권이 환각보다 높은 advantage를 받고 정답이 있을 때는 낮은 advantage를 받아, 지식 경계 라벨 없이도 모를 때만 기권하도록 배웁니다 | §3.2 Reward design, "ternary rewards under GRPO adaptively generate positive or negative credits for abstention", Figure 3(b)(c) |
| ④ 근거 | 통제 비교(같은 Llama3.1-8B-Instruct, CRAG 학습, 검색 설정, 보상만 교체): 이진(+1/−1) 대비 삼진이 CRAG truthfulness 20.8 → 37.2, 환각 39.5% → 19.4%, 정확도 60.3% → 56.6%이고, 4개 데이터 평균 환각 47.7% → 18.8%입니다. 기권 보상을 −0.5로 두면 환각 26.9%, +0.5로 두면 기권 33.7%로 늘어 truthfulness가 34.7로 낮아집니다. headline(환각 43.5% → 19.4%, truthfulness 5.3% → 37.2%)은 같은 모델의 프롬프팅 대비입니다. 판정을 Qwen2.5-72B·Gemma3-27B로 바꿔도 순서가 같습니다. 학습 문항 수는 원문에 없습니다 | §4.1, Table 1 (Llama3.1-8B, With Retrieval), Table 2, Table 5, Abstract, Table 4 |
| ⑤ 남은 한계 | 원문은 별도 Limitations 절이 없습니다. 원문이 밝힌 한계는 LLM judge를 rule-based 검증기로 바꾸면 대부분 기권하는 과잉 보수로 무너져(truthfulness −3.6) 검증기 품질이 보상 설계만큼 중요하다는 점, 정적 knowledge probing을 더한 변형은 학습 중 바뀌는 지식 경계를 못 따라가 이득이 없다는 점입니다. 학습은 CRAG 한 데이터이고, MuSiQue truthfulness는 −0.9로 여전히 음수입니다 | App. A Table 8 "the model collapses into overly conservative behavior", "a high-quality verifier is as important as the reward design itself", §4.4 "the static nature of knowledge probing", Table 1 MuSiQue |
| 다음 ① | KARL은 TruthRL식 정적 삼진 보상이 학습 초기에 기권을 빠르게 늘려 모든 질문에 기권하는 붕괴로 가고, 그러면 그룹 내 분산이 사라져 학습이 멈춘다고 적습니다(NQ, Llama-3.1-8B). Abstention collapse(2608.00301)는 이산 기권 행동이 KL anchor와 함께 기울기를 잃어 전면 거부로 붕괴하는 조건을 증명하고, TruthRL의 성공은 λ=1과 검색 보강 데이터라 그 조건을 피한 경우로 해석합니다 | 2604.22779 §2 "Abstention Collapse under Static Ternary Rewards", "often abstaining on all queries (Fig. 2 (b))", 2608.00301 §7 "TruthRL ... deploy λ=1", "curated or retrieval-augmented data plausibly violate" |

### Binary RAR, Train for Truth, Keep the Skills (arXiv 2510.17733v1)

| 박자 | 내용 | 원문 근거 |
|---|---|---|
| ① 문제 | 앞 환각 완화법은 덜 유익한 답, 난이도와 무관한 과잉 기권, 지시 따르기 저하를 낳았습니다. 원문이 Qwen3-8B에서 재현한 결과 VeriScore 고득점 응답으로 SFT·DPO하면 장문 환각이 1.0, 8.5포인트만 줄고, 연속 VeriScore 보상 RL(Learning to Reason for Factuality 방식)은 환각을 줄이지만 AlpacaEval 54.7 → 42.2, ArenaHard 18.7 → 14.9로 응답 품질이 떨어집니다 | §1 "Models may generate less informative responses, abstain excessively regardless of question difficulty, or degrade in general capabilities", §5.1 "SFT: -1.0; DPO: -8.5", §5.2 "(54.7 → 42.2) and ArenaHard (18.7 → 14.9)" |
| ② 핵심 통찰 | 응답 전체를 검색 문서와 한 번에 대조해 모순이 하나라도 있으면 0, 없으면 1을 주는 이진 보상은 문체 변화에 부분 점수를 주지 않아 해킹에 강하고, 기권도 모순이 아니므로 1을 받아 모를 때 기권하게 됩니다 | §1 "the binary reward structure inherently resists reward hacking by avoiding partial credit for stylistic changes", §3.2 Eq. 5, §6.2 "binary RAR assigns a score of one when the answer is correct or when the model explicitly expresses uncertainty" |
| ④ 근거 | 통제 비교(같은 Qwen3-8B, 같은 WildChat 프롬프트·GRPO, 보상만 교체): 연속 VeriScore 대비 장문 환각 40.6 → 37.5, 단문 42.3 → 27.6, AlpacaEval 42.2 → 53.9, 10개 유용성 평균 59.6 → 62.2(base 61.6)입니다. base 대비 장문 61.9 → 37.5, PopQA 71.2 → 26.8입니다. 전기에서 전체 claim은 30.0 → 13.6으로 줄지만 맞는 claim은 8.8 → 8.6으로 유지됩니다. 단, VeriScore 기준선은 유용성 저하 때문에 1,000 step에서 멈췄고 Binary RAR은 약 2,000 step입니다. 다른 보상 변형(VeriScore 이진화, 모순만 세기, 0~10 평점)은 모두 유용성이 떨어집니다(수치는 그림에만 있음). 학습 프롬프트 총수는 원문에 없습니다 | §5.1 Table 1, §5.2 Table 2, §6.1 "decreases from 30.0 to 13.6 ... (8.8 → 8.6)", App. B "early stopping at 1,000 steps", §6.3 Figure 4 right |
| ⑤ 남은 한계 | 원문은 별도 Limitations 절이 없습니다. 원문이 밝힌 한계는 사전 캐시한 문서 밖의 정보는 검증하지 못할 수 있다는 점, KL 계수가 낮으면 짧고 정보 없는 답으로 보상을 해킹한다는 점, 기권 때문에 단문 전체 정확도가 상대 15% 미만으로 줄어든다는 점입니다(PopQA 55.2% 기권). Qwen3 4B·8B 두 모델만 썼습니다 | §3.3 "we may not capture all possible information during training", §6.3 "low KL penalties enable reward hacking", §6.2 "the overall accuracy slightly decreases (less than a 15% relative reduction)", §4.3 |
| 다음 ① | 근거 없음. From Refuse to Richness는 같은 구조의 이진 all-grounded 보상(FACT-ONLY)이 coverage를 줄인다고 보고하지만 Binary RAR을 인용하지 않습니다. TruthRL v2는 부록 B에서 검색 보강 방법의 예로만 인용합니다 | 2608.12337 참고문헌(Chen et al. 2025는 Learning to Reason for Factuality만), §4 Eq. 1, 2509.25760 App. B "(Chen et al., 2025a)" |

### From Refuse to Richness, Rubric Rewards for Long-Form Hallucination RL (arXiv 2608.12337v1)

| 박자 | 내용 | 원문 근거 |
|---|---|---|
| ① 문제 | 근거 없는 주장을 벌하는 보상은 grounding을 올리지만 덜 답하게 만듭니다. 같은 Qwen3-4B에서 grounding만 보상하면(FACT-ONLY) grounding 정확도 0.214 → 0.412와 함께 rubric coverage 0.459 → 0.334, claim 수 16.0 → 11.7로 줄고, DeepSeek-R1-Distill-Llama-8B는 몇 step 만에 응답 길이가 급감했습니다. 앞 richness proxy인 길이·claim 수·상세도·pairwise 적합성(Learning to Reason for Factuality 방식)은 질문과 무관해, 그 방식(FACT-PROXY)은 coverage가 0.418로 base(0.459)보다 낮습니다 | Abstract "they can also teach models to answer less", §1 "FACT-ONLY RL training causes response length to drop sharply", "Existing richness signals are limited", §7 "grounding accuracy rises from 0.214 to 0.412 while rubric coverage drops from 0.459 to 0.334", "Why generic proxies do not close the gap" |
| ② 핵심 통찰 | 질문마다 좋은 답이 담아야 할 required·optional key point rubric을 만들어 coverage를 직접 보상하고, grounding을 all-or-nothing 관문이 아니라 덧셈 항으로 섞으면 정보량과 근거를 함께 지킬 수 있습니다 | §1 "we represent each question with a key-point rubric", §4 Eq. 3·5·6, §7 "Adding grounding back as a soft additive term avoids the all-or-nothing behavior" |
| ④ 근거 | 통제 비교(같은 Qwen3-4B, 같은 4,000 프롬프트·GRPO, 다섯 보상 변형): FACT-RUBRIC-REL(0.5G + 0.4C + 0.1R)은 grounding 0.273(base 0.214), coverage 0.499(base 0.459)이고, 분포 밖 creative writing 승률 0.292(base 0.208, FACT-ONLY 0.108), CL-bench 0.136(base 0.126, FACT-ONLY 0.090)입니다. 두 모델 모두에서 in-distribution grounding과 분포 밖 성능을 함께 base보다 올린 유일한 변형입니다. DeepSeek-R1-Distill-Llama-8B에서 같은 순서가 재현됩니다. 데이터는 grounded 2,000(Enhancing Reliability pool) + WildChat open 2,000이고, rubric은 GPT-5.4와 Gemini 3 Flash가 각각 만들고 GPT-OSS-120B가 병합합니다 | §6 Table 2, "FACT-RUBRIC-REL is the only variant that improves over the base model on both", §3 "Rubric construction", "Training and evaluation data", App. B.1 |
| ⑤ 남은 한계 | 원문(Limitations)은 비교가 비교적 작은 공개 모델 두 개뿐이라 큰 모델은 hard grounding에 다르게 반응할 수 있다고 적습니다. FActScore closed-book grounding은 모든 변형에서 0에 가깝고 원문은 이를 base 모델 지식의 병목으로 봅니다. FACT-RUBRIC-REL은 in-distribution grounding에서 FACT-PROXY(0.308)를 이기지 못합니다. 원문 구성에서 보이는 한계는 재현 분산 보고가 없고, §7 본문의 DeepSeek creative writing 수치(0.031 → 0.008)가 Table 2(0.046 → 0.024)와 다르다는 점입니다 | Limitations "both are relatively small open-weight models", §6 "FActScore closed-book grounding accuracy stays near zero", §6 "It does not Pareto-dominate FACT-PROXY on in-distribution grounding", §7 "drops DPSK creative-writing win rate from 0.031 to 0.008", Table 2 |
| 다음 ① | 근거 없음. 이번에 연 2026 원문 중 이 논문을 인용한 것을 찾지 못했습니다(2026-06 제출로 이 계보의 가장 최신) | 2604.17073, 2604.22779, 2607.10738, 2608.00301 참고문헌 검색 |

## 2. 계보 연결 설계

### 갈래

| 갈래 | 논문(시간순) | 이 갈래가 경쟁한 것 |
|---|---|---|
| 사실성 선호 | FactTune(2023-11) → FLAME(2024-05) | 사람 없이 사실성 선호 쌍을 어떻게 만드는가(검색 대조, 모델 confidence), 사실성을 지시 따르기와 어떻게 같이 최적화하는가 |
| 지식 경계 라벨 | R-Tuning(2023-11), FLAME의 SFT 분기(2024-05), Llama 3(2024-07) | 모델이 아는지를 무엇으로 정하는가(단일 답 대조, 자기 few-shot 응답, 다중 샘플 judge), 경계 밖 질문에 무엇을 넣는가(불확실성 표현, 자기 응답, refusal) |
| RL 보상의 기권·calibration | SUM(2025-05) → TruthRL(2025-09), RLCR(2025-07) | 기권을 정답·오답과 어떻게 구분해 보상하는가(이진, 삼진, Brier), 답 없는 문제를 데이터로 얼마나 섞는가 |
| 장문 검색 검증 보상 | Learning to Reason for Factuality(2025-08) → Binary RAR(2025-10), Learning to Reason for Factuality → From Refuse to Richness(2026-06) | 장문 사실성을 무엇으로 검증하는가(claim별 VeriScore, 응답 전체 모순 판정, sentence grounding), 정보량을 무엇으로 지키는가(상세도·적합성, KL, 질문별 rubric) |

지식 경계 라벨 갈래는 화살표 없이 세 노드를 나란히 둡니다. 세 논문 모두 "모르는 지식을 SFT로 넣지 않는다"는 같은 원칙을 데이터로 구현했지만, FLAME은 R-Tuning을, Llama 3은 R-Tuning과 FLAME을 인용하지 않습니다(참고문헌 검색). FLAME은 Kang et al. 2024를, Llama 3은 Gekhman et al. 2024를 근거로 듭니다. 띠 위에 "같은 원칙, 서로 인용 없음"을 적습니다. 요청 예시의 "R-Tuning → FLAME → Llama 3"은 이 이유로 화살표를 그리지 않습니다. FLAME은 사실성 선호 갈래의 노드로 두고, SFT 분기만 지식 경계 띠에 점선 테두리로 겹쳐 그립니다.

RL 보상 갈래에서 요청 예시의 "SUM → RLCR → TruthRL"은 바꿉니다. TruthRL은 본문(§1, §3.1, §5)에서 SUM을 이진 보상이 기권을 벌한다는 근거로 들고, RLCR은 v2 부록 B(관련 연구)에서만 언급합니다. RLCR의 ①은 SUM이 아니라 AbstentionBench, OpenAI 보고 같은 외부 관찰에서 오고, SUM 인용은 v2 부록 I의 기준선뿐입니다. 그래서 SUM → TruthRL을 실선으로, SUM ⇢ RLCR과 RLCR ⇢ TruthRL을 점선으로 그립니다. 장문 갈래에서 Binary RAR과 From Refuse to Richness는 같은 Learning to Reason for Factuality에서 갈라지고 서로 인용하지 않습니다.

### 화살표

판정 기준은 뒤 논문의 원문 ①이 앞 논문의 ⑤를 이어받는지입니다. "원문 인용"은 뒤 논문이 앞 논문을 본문에서 인용하는지입니다. 핵심 논문 사이에 연결 4개, 부분 연결 2개, 병행·관련(점선) 2개로 8개를 그립니다.

| # | 화살표 | 판정 | 원문 인용 | 뒤 논문 ①의 실제 출처 | 제안 라벨 |
|---|---|---|---|---|---|
| 1 | FactTune → FLAME | 연결 | 있음(§2, §3.1 FActScore 쌍 DPO, §5.3) | FactTune ⑤의 "RLHF 보상과 사실성 순위를 어떻게 결합할지 열린 문제"와 "단일 과제"를 FLAME ①이 그대로 받습니다. FLAME은 FactTune식 DPO^fact가 지시 따르기를 해친다는 것을 같은 70B에서 보입니다 | "사실성만 최적화하면 지시 따르기 하락 · DPO^fact 승률 40.8%(Llama-2 70B)" |
| 2 | FLAME → Learning to Reason for Factuality | 연결 | 있음(§1, §2.1, §4.4, 같은 Meta 저자) | L2RF ①이 FLAME·FactTune의 offline DPO 한계와 OASST 필터링 프롬프트를 받습니다. FLAME ⑤의 "대규모 정렬에서 trade-off 불확실"을 L2RF가 재현한 offline SFT + DPO의 승률 하락으로 수치화합니다 | "offline DPO는 응답 품질 하락 · SFT + DPO 승률 37.8%(Llama-3.1-8B)" |
| 3 | Learning to Reason for Factuality → Binary RAR | 연결 | 있음(§1, §2, §4.2 기준선) | Binary RAR ①이 L2RF ⑤의 "특정 검증 스택의 버릇에 맞춰질 위험"과 상세도 해킹을 연속 VeriScore 보상의 문체 해킹으로 받습니다 | "연속 VeriScore 보상의 문체 해킹 · AlpacaEval 54.7 → 42.2(Qwen3-8B 재현)" |
| 4 | Learning to Reason for Factuality → From Refuse to Richness | 연결 | 있음(§1, §2 "closest baseline", §4 Eq. 2) | R2R ①이 L2RF의 상세도·적합성 proxy가 질문별로 빠진 내용을 짚지 못한다는 점을 받고, L2RF 보상을 FACT-PROXY로 재현합니다. L2RF ⑤의 "λ를 올리면 해킹 재발"과 같은 방향입니다 | "질문 무관 proxy는 빠진 내용을 못 짚음 · FACT-PROXY coverage 0.418(base 0.459)" |
| 5 | SUM → TruthRL | 연결 | 있음(§1, §3.1, §5, App. B) | TruthRL ①의 "이진 정답 보상은 기권을 벌한다"가 SUM ①(hallucination tax)과 같은 관찰이고, SUM ⑤의 "답할 수 있는 문제의 기권과 오답이 둘 다 0점"을 삼진 보상으로 나눕니다 | "정답만 보상하면 기권이 사라짐 · RFT 후 거부율 80% 넘게 감소(4개 모델)" |
| 6 | R-Tuning → TruthRL | 부분 연결(갈래 횡단) | 있음(§1, §3.1, §5, 기준선) | TruthRL ①의 "모델별 라벨이 필요하고 과잉 보수"는 R-Tuning ⑤(이진 확신, 답 대조만으로 경계 판정)와 방향이 같지만, 과잉 보수는 TruthRL이 relabel 방식으로 재현해 관찰한 것입니다. 원 R-Tuning은 정답을 지우지 않는 padding 방식입니다 | "모델별 지식 경계 라벨, 과잉 보수 · R-Tuning(relabel 재현) GSM8K 기권 91.3%" |
| 7 | SUM ⇢ RLCR | 병행(점선) | v2 부록 I에서만(Abstention-RL 기준선) | RLCR ①은 RLVR의 과신과 calibration 악화(AbstentionBench 등 외부)에서 옵니다. v2가 SUM·TruthRL 계열 기권 보상을 기준선으로 재현해 세밀한 confidence를 못 배우고 탐색을 억누른다고 보고합니다 | "기권 보상은 이산 행동만 학습 · Abstention-RL ECE 0.31(RLCR 0.03, HotpotQA)" |
| 8 | RLCR ⇢ TruthRL | 관련(점선) | v2 부록 B와 Table 13에서만 | TruthRL ①은 SUM과 R-Tuning에서 옵니다. 부록 B는 RLCR이 늘 답하고 confidence만 조정한다는 점을 상보적 차이로 듭니다 | "늘 답하고 confidence만 조정(관련 연구로만 인용)" |
| 생략 권장 | R-Tuning → FLAME → Llama 3 | 연결 없음 | 없음 | FLAME ①은 자기 pilot과 Kang et al. 2024(외부), Llama 3 ①은 Gekhman et al. 2024·Mielke et al. 2020(외부)에서 옵니다 | 화살표 없음, 띠에 "같은 원칙, 서로 인용 없음" |
| 생략 권장 | Binary RAR → From Refuse to Richness | 연결 없음 | 없음 | R2R ①은 L2RF와 자기 FACT-ONLY 실험에서 옵니다. 같은 구조의 이진 보상에서 Binary RAR(유용성 유지)과 R2R(coverage 감소)이 반대로 보이는 결과는 3절 조건부 장에서 다룹니다 | 화살표 없음, 두 노드 사이에 "같은 이진 보상, 반대 결과, 서로 인용 없음" |
| 생략 권장 | FactTune → Learning to Reason for Factuality | 화살표 2로 대체 | 있음(§1, §2.1) | L2RF ①은 FactTune과 FLAME을 함께 offline 계열로 묶으므로 FLAME에서 한 번만 잇습니다 | 화살표 2 라벨에 포함 |

화살표가 들어오지 않는 출발 노드에는 ①의 출처 라벨을 붙입니다. FactTune은 "사람 사실성 라벨은 505편에 약 2,000달러, RLHF Chat도 오류 25%(외부)", R-Tuning은 "정답만 학습하면 추측을 배움(외부: instruction tuning)", Llama 3은 "과신, 'know what it knows' 원칙(외부: Gekhman 2024)", SUM은 "RFT 후 거부 저하의 일화적 보고(외부: o1·R1 보고)"입니다. RLCR은 점선만 받으므로 "RLVR 후 과신·calibration 악화(외부: AbstentionBench)"를 노드에 적습니다.

2026 후보로 이어지는 화살표는 "남은 문제" 장에서만 씁니다. TruthRL → KARL은 연결입니다(라벨 "정적 삼진 보상의 기권 붕괴"). TruthRL → Abstention collapse(2608.00301)도 연결이고(라벨 "이산 기권 행동의 기울기 소멸"), RLCR → 2608.00301은 처방 쪽 연결입니다(라벨 "proper score는 연속 confidence에"). SUM → Abstain-R1은 연결입니다(라벨 "일반적 거부만, 빠진 정보 해명 없음 · SUM 학습 split 재사용"). SUM ⇢ AWA-RL은 인용은 있지만 ①이 검색 에이전트(07 deck 경계)라 점선입니다. Rewarding Intellectual Humility(2601.20126)는 TruthRL을 인용하지 않고 Godin et al. 2019에서 삼진 보상을 가져오므로 TruthRL과 잇지 않습니다.

## 3. 통념을 뒤집은 논문

### FLAME pilot, 더 사실적인 정답으로 학습하면 덜 사실적이 된다: 단독 장 추천

- 통념: SFT·선호 데이터의 정답을 더 사실적으로 만들면(검색 보강, 사람 작성) 모델도 더 사실적이 됩니다. FLAME 원문이 이 가정에서 pilot을 시작합니다("we posit that training data is needed where the responses are more factual than the LLM's own generations", 2405.01525 §3.1).
- 반례와 조건: 같은 Llama-2 7B, 같은 전기 500명에서 RAG 응답은 그 자체로 FActScore 55.4로 자기 응답(39.1)보다 사실적이지만, RAG 응답으로 SFT한 모델은 35.7로 자기 응답 SFT(37.9)보다 낮습니다. DPO에서 RAG 응답을 positive, 자기 응답을 negative로 두면 23.5로, 자기 응답끼리 FActScore로 고른 쌍(41.6)보다 크게 떨어집니다(Table 1). 70B 일반 정렬에서도 사람 OASST 응답 SFT가 사전학습 5-shot(53.1)보다 낮은 44.7입니다(Table 2).
- 단서: pilot은 전기 한 과제, FActScore 한 평가기입니다. 같은 결론은 TruthRL에서도 보입니다(검색 없는 설정에서 정답 SFT의 환각 71.1% 대 프롬프팅 44.5%, 2509.25760 Table 1). R-Tuning과 Llama 3이 같은 원칙을 데이터로 구현하므로, 이 장을 지식 경계 갈래의 동기 장과 겹치지 않게 FLAME 변화 장 바로 뒤에 둡니다.
- 제안 제목: "통념: 정답 데이터가 사실적일수록 모델도 사실적이다 → FLAME: RAG 정답으로 SFT하면 35.7, 자기 응답 SFT는 37.9, RAG positive DPO는 23.5 (같은 Llama-2 7B, 전기 FActScore)"

### Hallucination Tax, 정답 보상 RL이 기권을 지운다: 단독 장 추천

- 통념: 검증 가능한 정답 보상 RL(RLVR)은 추론 정확도를 올리고 부작용이 적은 안전한 post-training입니다. 원문은 RFT 연구가 효율과 수학·코드 성능에 집중했고 신뢰성 부작용은 체계적으로 보지 않았다고 적습니다(2505.13988 §1).
- 반례와 조건: 4개 모델 모두 RFT 뒤 답 없는 문제 거부율이 크게 떨어지고(원문 "more than 80%", Qwen2.5-7B-Instruct UWMP 0.30 → 0.08), RFT 후 거부율은 대부분 0.1 미만입니다. 같은 PPO 학습 풀의 10%만 SUM으로 바꾸면 Qwen2.5-7B의 SUM test 거부율이 0.01 → 0.73, 수학 밖 SelfAware가 0.01 → 0.94이고, 정답 정확도 변화는 대부분 0.01~0.05입니다(Table 2).
- 단서: RFT 전후 거부율은 Figure 2 그림에만 있고 본문 수치는 한 개입니다. Qwen2.5-Math-1.5B는 10%로 회복되지 않고 30%가 필요합니다. 거부는 프롬프트에 "모르면 boxed I don't know" 지시를 붙인 뒤 정확 일치로만 잽니다. AMC23은 최대 0.10 떨어집니다. 이 장은 "10%면 된다"가 아니라 "정답만 보상하면 기권이 사라지고, 답 없는 문제를 섞어 기권에 보상하면 대부분 돌아온다"로 씁니다.
- 제안 제목: "통념: 정답 보상 RL은 부작용 없이 추론만 올린다 → Hallucination Tax: RFT 뒤 거부율 80% 넘게 감소, SUM 10% 치환으로 Qwen2.5-7B SUM 거부 0.01 → 0.73 (4개 모델 PPO, 1.5B는 30% 필요)"

### TruthRL, 기권을 오답과 구분하면 환각이 절반으로 준다: 단독 장 추천

- 통념: 정답률을 올리는 RL이면 환각도 따라 줄고, 기권에 보상을 주면 모델이 지나치게 보수적이 됩니다. 원문 Abstract가 두 극단을 직접 세웁니다.
- 반례와 조건: 같은 Llama3.1-8B-Instruct·CRAG·검색 설정에서 정답 +1/나머지 −1 이진 보상은 정확도 60.3%로 가장 높지만 환각 39.5%이고, 기권을 0으로 따로 둔 삼진 보상은 정확도 56.6%에 환각 19.4%, truthfulness 20.8 → 37.2입니다(Table 1·2). 검색 없는 설정에서는 이진 보상 RL이 프롬프팅보다 환각이 늘어납니다(CRAG 44.5% → 57.2%, 4개 평균 53.1% → 63.3%). 기권에 +0.5를 주면 기권이 33.7%로 늘고 truthfulness가 34.7로 낮아집니다(Table 5). 효과는 기권을 보상하는 데서가 아니라 기권과 환각을 구분하는 데서 옵니다.
- 단서: "정답만 보상하면 환각이 는다"는 검색 없는 설정과 Qwen 검색 설정에서만 성립하고, Llama 검색 설정에서는 이진 보상도 프롬프팅보다 환각이 낮습니다(54.1% → 47.7%, 4개 평균). LLM judge(Llama3.3-70B)가 전제이고 rule-based 검증기로 바꾸면 과잉 기권으로 무너집니다(App. A Table 8). KARL과 2608.00301이 같은 정적 삼진 보상의 기권 붕괴 조건을 보고하므로, 장 끝에 "λ=1, 검색 보강 데이터에서 성립"을 적습니다.
- 제안 제목: "통념: 정답을 보상하면 환각도 준다 → TruthRL: 기권을 오답과 구분하면 환각 39.5% → 19.4%, 정확도는 60.3% → 56.6% (같은 Llama3.1-8B, CRAG 검색 설정, 이진 대 삼진 보상)"

### From Refuse to Richness(+ Binary RAR), grounding 보상이 답을 줄인다: 조건부

- 통념: 근거 없는 주장을 벌하는 사실성 보상을 강하게 걸수록 장문 응답이 믿을 만해집니다. Binary RAR이 이 통념을 지지하는 쪽입니다. 모순이 하나라도 있으면 0인 이진 보상이 유용성을 유지했습니다(2510.17733 Table 2).
- 원문 확인: 같은 Qwen3-4B·같은 4,000 프롬프트에서 grounding만 보상하면 grounding 0.214 → 0.412이지만 coverage 0.459 → 0.334, claim 수 16.0 → 11.7, 분포 밖 creative writing 0.208 → 0.108, CL-bench 0.126 → 0.090입니다(Table 2). DeepSeek-R1-Distill-Llama-8B에서도 같은 순서이고 응답 길이가 몇 step 만에 급감합니다.
- 조건부로 둔 이유: 원문은 기권률을 재지 않으므로 "과잉 기권"이 아니라 "덜 답하기"입니다. 두 작은 모델뿐이고 재현 분산이 없으며 §7과 Table 2의 수치가 한 곳 어긋납니다. Binary RAR과 반대 결론처럼 보이지만 서로 인용하지 않고, 평가 지표(coverage 대 맞는 claim 수), KL 설정, 모델이 다릅니다. Binary RAR도 KL이 낮으면 짧은 답으로 해킹된다고 적습니다(§6.3).
- 받는 조건: 단독 장을 둔다면 Binary RAR의 "맞는 claim 8.8 → 8.6 유지"와 R2R의 "coverage 0.459 → 0.334"를 한 화면에 나란히 두고 "같은 이진 보상, 다른 조건"으로 씁니다. 받지 않으면 R2R 변화 장 ①에 Table 2 FACT-ONLY 한 줄을 둡니다.
- 제안 제목: "통념: 사실성 보상을 강하게 걸수록 장문이 믿을 만해진다 → From Refuse to Richness: grounding만 보상하면 grounding 0.214 → 0.412, coverage 0.459 → 0.334 (같은 Qwen3-4B, Binary RAR은 KL로 정보량 유지)"

### 후보에서 뺀 것

- RLCR의 "RLVR이 calibration을 망친다"는 분포 밖 ECE 0.40 → 0.46으로 맞지만, in-domain에서는 RLVR이 base(0.53)보다 낫습니다(0.37). 뒤집는 통념이 분명하지 않아 RLCR 구축 장 ④에 둡니다.
- Learning to Reason for Factuality의 "사실성 점수만 보상하면 해킹된다"(승률 43.5%)는 자기 보상 설계의 ablation이고, 이미 Binary RAR·R2R과 이어지는 갈래 서사의 일부라 구축 장 ④에 둡니다.
- R-Tuning의 "기권 능력은 과제를 넘어 일반화되는 meta-skill"은 AP 비교 12칸 중 2칸이 반대이고 HaluEval 수치가 그림에만 있어 구축 장 ④에 둡니다.
- Binary RAR의 "연속 보상보다 이진 보상이 낫다"는 VeriScore 기준선이 1,000 step에서 멈춘 비대칭이 있어 R2R 조건부 장의 보조 근거로만 씁니다.

## 4. 조사 파일과 어긋난 서술

[조사 파일](../../research/16-factuality.md)의 줄 번호 기준입니다. 원문과 다른 서술 7곳, 원문에 있는데 미확인이거나 빠뜨린 서술 3곳으로 모두 10곳입니다.

원문과 다른 서술:

1. 5줄, 50줄: R-Tuning을 "지식 경계 밖 질문의 정답을 '모른다'로 바꾼 SFT 데이터"라 적습니다. 원문 주 방법은 정답 라벨을 그대로 두고 맞힌 질문에는 "I am sure", 틀린 질문에는 "I am unsure"를 덧붙이는 padding이고, 정답을 불확실성 표현으로 바꾸는 것은 부록의 변형 R-Tuning-R입니다(2311.09677 §2.2 "keeps the original labels while appending the uncertainty expression", App. A.3 "a variant R-Tuning-R"). TruthRL이 재현한 R-Tuning은 relabel 방식이라(2509.25760 §3.1 "relabeled with 'I don't know'") deck에서 두 방식을 구분해야 합니다.
2. 5줄, 101줄: From Refuse to Richness가 "grounding 보상이 만드는 과잉 기권"을 정량화했다고 적습니다. 원문이 잰 것은 rubric coverage와 claim 수의 감소(0.459 → 0.334, 16.0 → 11.7)와 응답 길이 급감이고 기권률은 재지 않습니다. "refusal-like mode"는 DeepSeek 결과에 대한 추측입니다(2608.12337 Abstract "teach models to answer less", §7 "we conjecture that hard grounding rewards more readily over-write that style into a refusal-like mode").
3. 32줄: Llama 3의 앞 데이터 한계를 "외부 데이터 기반 기권 데이터는 모델 지식과 어긋남"이라 적습니다. 4.3.6절에는 이 서술이 없고, 과신과 "know what it knows" 원칙(Gekhman et al. 2024, Mielke et al. 2020 인용)만 있습니다(2407.21783 §4.3.6). 원문은 앞 데이터 한계를 밝히지 않습니다.
4. 86줄: TruthRL의 지식 경계 탐침을 "baseline(R-Tuning, RFT) 재현에만" 쓴다고 적습니다. 원문은 같은 탐침(256회 샘플 중 정답 0이면 OOK)을 TruthRL의 knowledge-enhanced 변형 보상에도 쓰고, 그 변형이 정적 탐침 때문에 이득이 없다고 보고합니다(2509.25760 §3.1, §3.2 "a knowledge-enhanced variant", §4.4 Table 2).
5. 88줄, 124줄, 137줄: 삼진 보상이 "2026년 후속(Rewarding Intellectual Humility, AWA-RL)의 기본 틀"이 되었다고 적습니다. 두 논문 모두 TruthRL을 인용하지 않습니다. Rewarding Intellectual Humility는 삼진 보상을 Godin et al. 2019에서 가져오고(2601.20126 §2 "Godin et al. (2019) proposed a ternary reward structure"), AWA-RL은 SUM을 인용하며 질의별로 기권 보상을 동적으로 정합니다(2607.10738 §1). TruthRL을 인용해 이어받는 2026 원문은 KARL과 2608.00301입니다(2604.22779 §2, 2608.00301 §7).
6. 70줄, 137줄: Enhancing Reliability(2512.08944)가 SUM을 평가에만 쓴다고 적습니다(vault 노트 기준). 원문은 SUM 학습 세트를 단문 학습 데이터에도 섞어 수학 문제의 25%를 답 없는 문제로 둡니다(2512.08944 §3.1 "a synthetic training set of unanswerable mathematical questions (Song et al., 2025)", "25% of the mathematical problems were intentionally designed to be unanswerable").
7. 74줄: RLCR의 Big-Math 필터를 "모델 정답률 구간으로 필터"라 적어 학습 모델(Qwen2.5-7B)의 정답률로 읽힙니다. 원문은 데이터셋이 제공하는 LLaMA-8B 정답률 0~70% 구간과 수치 답 문제로 거릅니다(2507.16806 App. B.1 "we retain problems for which the LLaMA-8B solve rate (provided in the dataset) is between 0-70%").

원문에 있는데 미확인이거나 빠뜨린 서술:

8. 51줄, 143줄(미확인 2): R-Tuning 학습 규모는 원문 Table 6에 있습니다. ParaRel 5,575, MMLU 2,448, WiCE 3,470, HotpotQA 10,000, FEVER 10,000이고 다중 과제 학습은 이 다섯을 섞습니다(합 31,493, 2311.09677 App. A.1 Table 6 "Actual Size Used", §3.1).
9. 80줄, 82줄: Learning to Reason for Factuality의 보상을 F/(T+1) + λlog(1+F) + 적합성으로 적고, headline(정밀도 +23.1포인트, 상세도 +23%)이 상세도 항을 뺀 λ=0, μ=0.1 모델의 결과라는 점을 빠뜨렸습니다. 상세도 항을 더하면 승률이 36.9%(μ=0) 또는 45.7%(λ=0.1)로 떨어집니다(2508.05618 §5.1 "we report λ=0, μ=0.1 as our main model", Table 2).
10. 36줄, 88줄: TruthRL headline 수치의 조건이 빠졌습니다. 환각 43.5% → 19.4%와 truthfulness 5.3% → 37.2%는 Llama3.1-8B-Instruct, CRAG, 검색 설정에서 프롬프팅 대비이고, 보상 설계의 통제 비교는 이진 대 삼진(환각 39.5% → 19.4%)입니다(2509.25760 Table 1, Table 2). 검색 없는 설정의 Qwen2.5-7B 평균 환각은 61.4% → 12.9%로 조건에 따라 크게 다릅니다.

vault 노트 기준이던 규모 수치는 다시 확인한 결과 모두 원문과 맞습니다. FLAME 지시 따르기 쌍 18,603과 사실성 쌍 4,211(2405.01525 A.5 Table 9), RLCR HotpotQA-Modified 20,000과 Big-Math Digits 15,000(2507.16806 App. B.1), Learning to Reason for Factuality 합성 프롬프트 7k(SFT 3k, RL 4k)와 offline DPO 3.7k 쌍(2508.05618 §2.1, §2.3), From Refuse to Richness 학습 프롬프트 4,000(grounded 2,000 + WildChat 2,000, 2608.12337 §3)입니다. 57줄의 FLAME Kendall τ 0.34와 2021 Wikipedia 덤프(A.4 Table 8 row 2, A.2), 93줄의 Binary RAR 캐시 밖 주장 미검증(§3.3)도 원문에 있으므로 "vault 노트 기준" 표기를 원문 위치로 바꿀 수 있습니다. 56줄의 FLAME 지시 분류 기준 "Wikipedia 사실 지식이 필요한가"는 분류 프롬프트(Figure 5)가 이미지라 본문으로 확인하지 못했습니다.

원문과 다르지는 않지만 deck에서 단서를 붙일 곳도 적습니다. 67줄의 "SUM을 10%만 섞어도 거부 행동이 회복"은 원문 초록 그대로지만 Qwen2.5-Math-1.5B는 30%가 필요합니다(Table 2, §5.3). 94줄의 "PopQA와 GPQA 오답 44.4%, 21.7% 감소"도 초록 표현 그대로지만 Table 1로 보면 퍼센트포인트 감소(71.2 → 26.8, 50.0 → 28.3)이고 상대 감소는 약 62%, 43%입니다. 7줄과 79줄의 "FActScore류 online 보상은 덜 상세한 답으로 해킹"은 원문 본문 주장이지만, 같은 원문 Table 2에서 사실성 항만 쓴 모델은 맞는 claim이 23.5 → 30.0으로 늘고 해킹은 승률 하락(43.5%)으로 나타납니다. 46줄의 FactTune "58%, 40% 감소"는 다른 데이터로 학습한 Llama-2-Chat 대비입니다. 133~136줄의 Llama 3·Phi-4 서술은 원문과 맞고, Kimi K2·Tulu 3·Olmo 3 서술은 이번에 보고서를 열지 않아 판정하지 않았습니다.

## 5. 장 구성 제안

논문 장은 갈래별, 갈래 시작 시점순이고 계보도의 갈래 색으로 구분합니다. 각 논문의 첫 장(변화 장)에 ①②, 마지막 장(구축 장)에 ④⑤를 둡니다. 구축 장 제목은 "막힌 점 → 바꾼 것 → 통제 비교 결과"로 씁니다. 축 띠의 짧은 이름은 조사 파일 축 6개를 경계·검증·기권·무답·정보량·보존으로 고정합니다. Llama 3은 ④가 근거 없음이므로 한 장에 ①②⑤를 두고 ④ 자리에 "4.3.6절은 결과를 보고하지 않음"을 적습니다.

| 순서 | 장 | 화면에 둘 핵심 |
|---|---|---|
| 1 | 표지 | |
| 2 | 결론 | 2023 자동 사실성 선호 쌍(FactTune)과 지식 경계 라벨 SFT(R-Tuning) → 2024 자기 응답으로 정렬(FLAME), knowledge probe refusal(Llama 3) → 2025 답 없는 문제 혼합(SUM), Brier calibration(RLCR), 삼진 기권 보상(TruthRL), 장문 검색 검증 보상(L2RF, Binary RAR) → 2026 질문별 rubric coverage(From Refuse to Richness). 2026년 12월 표준은 답할 수 있는 문제와 없는 문제를 섞은 RL 프롬프트에 정답·기권·환각을 구분하는 보상 |
| 3~5 | 동기 3장 | 어려움마다 한 장: 모르는 지식을 가르치면 환각이 는다(→ FLAME pilot, R-Tuning, Llama 3), 정답만 보상하면 기권이 사라진다(→ SUM, RLCR, TruthRL), 사실성만 보상하면 덜 말하거나 엉뚱하게 말한다(→ L2RF, Binary RAR, R2R) |
| 6 | 계보도 | 2절의 네 갈래와 화살표 8개, 출발 노드 출처 라벨, 지식 경계 띠의 "같은 원칙, 서로 인용 없음", Binary RAR과 R2R 사이의 "서로 인용 없음" |
| 7~8 | 차별점 축 2장 | 데이터 쪽(경계, 무답), 보상 쪽(검증, 기권, 정보량, 보존) |
| 9 | FactTune 변화 장 | 사람 사실성 라벨 505편에 2,000달러, RLHF Chat 정답 비율 0.748(외부 출발) → 같은 프롬프트 자기 응답을 FActScore 또는 모델 confidence로 순위 매겨 DPO 쌍. 왼쪽 샘플은 Llama-2-Chat 전기(오류 포함) |
| 10 | FactTune 구축 장 | "사람 라벨은 비쌈 → 자동 사실성 쌍 DPO → 같은 Llama-2-7B에서 SFT 0.701 → 0.895(전기)" · 쌍 수 m·C(n,2)−k, 7B만, 두 과제만, 덜 대화체(77.5%) |
| 11 | FLAME 변화 장 | 사람 OASST SFT가 FActScore 53.1 → 44.7 → 사실 기반 지시만 사전학습 모델 자기 응답 SFT, 사실성 DPO 쌍 분리. 왼쪽 샘플은 사람 OASST 응답(모르는 지식 포함) |
| 12 | FLAME 구축 장 | "단일 보상 DPO는 길고 틀린 답 → 지시 따르기 18,603 + 사실성 4,211 쌍 → 같은 Llama-2 70B에서 전기 42.3 → 47.9, 승률 51.2%" · 두 기술만, RM τ 0.34, 2021 덤프 |
| 13 | FLAME pilot 단독 장 | 3절 제목. RAG SFT 35.7 대 자기 SFT 37.9, RAG positive DPO 23.5 대 자기 DPO 41.6 막대 |
| 14 | R-Tuning 변화 장 | 정답만 학습하면 추측을 배움, Vanilla 거부율 1~35%(외부 출발) → 한 번 답해 맞힌 D1·틀린 D0로 나누고 "I am sure/unsure" padding. 왼쪽 샘플은 일반 SFT의 ParaRel 정답 예 |
| 15 | R-Tuning 구축 장 | "confidence 어긋남(13B AP 64.12) → 지식 교집합 padding → 같은 LLaMA-13B에서 MMLU ID AP 51.93 → 68.87" · 31,493개, 12칸 중 2칸 역전, 이진 확신, R-Tuning-R과 구분 |
| 16 | Llama 3 장 | 과신, "know what it knows"(외부 출발) → 사전학습 스니펫 질문, 다중 샘플 judge, 일관되게 틀리면 refusal 6단계 · ④ "4.3.6절은 결과·규모를 보고하지 않음" · ⑤ 사전학습 데이터 오류 대비 민감 주제 사람 라벨, Phi-4가 같은 구조 |
| 17 | SUM 변화 장 | RFT 뒤 거부율 80% 넘게 감소(o1·R1 일화에서 출발) → DeepScaleR 문제를 다섯 기준으로 답 없게 바꿔 학습 풀 일부 치환, 기권에만 보상. 왼쪽 샘플은 원 DeepScaleR 문제와 조건 삭제 변형 |
| 18 | SUM 구축 장 | "RFT 후 거부 0.01 → SUM 10% 치환 → 같은 Qwen2.5-7B에서 SUM 거부 0.73, SelfAware 0.94" · 1.5B는 30% 필요, AMC −0.08, κ 0.519, 이진 보상 |
| 19 | Hallucination Tax 단독 장 | 3절 제목. RFT 전후 거부율 막대(그림 2 재구성), SUM 0% 대 10% Table 2 |
| 20 | RLCR 변화 장 | RLVR은 찍어도 같은 보상, ECE 0.37, OOD 0.46(외부 출발) → 정답 + Brier 보상, 관련 문단 0/1/2개 HotpotQA 변형. 왼쪽 샘플은 confidence 없는 RLVR 출력 |
| 21 | RLCR 구축 장 | "이진 보상의 과신 → 정답 + Brier → 같은 Qwen2.5-7B에서 ECE 0.37 → 0.03, OOD 0.46 → 0.21" · 20,000 + 15,000, 분석 없이도 0.09, OOD 절대 오차 높음, 기권은 학습 안 함 |
| 22 | TruthRL 변화 장 | 정답 보상은 기권을 0으로, R-Tuning은 과잉 기권(SUM·R-Tuning 출발) → +1/0/−1 삼진 보상과 GRPO advantage. 왼쪽 샘플은 이진 보상 그룹의 기권·환각 같은 advantage 예 |
| 23 | TruthRL 구축 장 | "이진 보상 환각 39.5% → 삼진 보상 → 같은 Llama3.1-8B CRAG에서 19.4%, truthfulness 37.2" · 학습 문항 수 비공개, judge 의존(rule-based면 붕괴), MuSiQue 음수 |
| 24 | TruthRL 단독 장 | 3절 제목. 이진 대 삼진, 기권 보상 −0.5/0/+0.5 Table 5, 검색 유무별 단서 한 줄 |
| 25 | L2RF 변화 장 | 추론 모델 장문 정밀도 10~13포인트 낮음, offline DPO 승률 37.8%(FLAME 출발) → 정밀도 + 상세도 + 적합성 보상, 5초 VeriScore. 왼쪽 샘플은 FLAME식 DPO 쌍 |
| 26 | L2RF 구축 장 | "사실성만 보상하면 승률 43.5% → 적합성 항 추가 → 같은 Llama-3.1-8B에서 정밀도 68.1, 승률 54.4%" · 합성 7k, 주 모델 λ=0, 사람 검증 없음, VeriScore 버릇 위험 |
| 27 | Binary RAR 변화 장 | 연속 VeriScore RL은 AlpacaEval 54.7 → 42.2(L2RF 출발) → 응답 전체 모순 판정 이진 보상, WildChat 검증 가능 프롬프트와 사전 캐시 문서. 왼쪽 샘플은 VeriScore 고득점의 피상적 응답(Figure 6) |
| 28 | Binary RAR 구축 장 | "연속 보상의 문체 해킹 → 이진 RAR → 같은 Qwen3-8B에서 장문 환각 37.5(VeriScore 40.6), 유용성 62.2(59.6)" · 맞는 claim 8.8 → 8.6 유지, 기준선 step 비대칭, 낮은 KL이면 짧은 답 해킹, 프롬프트 수 비공개 |
| 29 | R2R 변화 장 | grounding만 보상하면 coverage 0.459 → 0.334, proxy는 빠진 내용을 못 짚음(L2RF 출발) → 질문별 required/optional rubric coverage를 grounding과 덧셈 결합. 왼쪽 샘플은 FACT-PROXY의 근거 있지만 빈약한 답 |
| 30 | R2R 구축 장 | "hard grounding은 덜 답함 → 0.5G + 0.4C + 0.1R → 같은 Qwen3-4B에서 grounding 0.273, coverage 0.499, creative 0.292" · 4,000 프롬프트, 작은 모델 둘, closed-book 0, 수치 한 곳 불일치 |
| 31~32 | 요약표 2장 | 갈래별로 나눠 10행(데이터, 연도, 갈래, 깊게 판 축, 원천, 규모). Llama 3 규모는 "비공개", TruthRL·Binary RAR 문항 수는 "원문에 없음" |
| 33 | 2026년 12월 채택 현황 | Llama 3 knowledge probe, Phi-4 refusal SFT·DPO, Kimi K2 faithfulness judge(보고서 원문 재확인 필요), Tulu 3·Olmo 3의 CoCoNot(15 deck과 공유), 연구 recipe의 SUM 재사용(Abstain-R1 학습, Enhancing Reliability 학습·평가) |
| 34~35 | 남은 문제 2장 | 2026 후보를 ①② 한 줄씩: 정적 삼진 보상의 기권 붕괴(KARL, 2608.00301, TruthRL ⑤에서), proper score를 연속 confidence에(2608.00301, RLCR ⑤에서), 기권 뒤 빠진 정보 해명(Abstain-R1, SUM ⑤에서), 검색 에이전트의 기권(AWA-RL, 07 deck 경계), 사실성과 창작성 동시 학습(HARPO, 12 deck 경계) |
| 36 | 마무리 | |

예상 장 수는 36장입니다. 논문 장은 10편 중 Llama 3 1장, 나머지 9편 × 2장으로 19장이고, 단독 장 3장(FLAME pilot, Hallucination Tax, TruthRL)이 더해집니다. 조건부 단독 장(From Refuse to Richness + Binary RAR)을 받으면 30장 뒤에 들어가 37장이 됩니다. 동기를 4장으로 나누거나(장문 동기를 "덜 말하기"와 "엉뚱하게 말하기"로) 남은 문제를 3장으로 늘리면 한 장씩 더해집니다.

## References

- [1] Fine-tuning Language Models for Factuality (FactTune), arXiv:2311.08401 (v1), https://arxiv.org/html/2311.08401
- [2] R-Tuning: Instructing Large Language Models to Say 'I Don't Know', arXiv:2311.09677 (v3, NAACL 2024), https://arxiv.org/html/2311.09677
- [3] FLAME: Factuality-Aware Alignment for Large Language Models, arXiv:2405.01525 (v1), https://arxiv.org/html/2405.01525
- [4] The Llama 3 Herd of Models (§4.3.6 Factuality), arXiv:2407.21783 (v3), https://arxiv.org/html/2407.21783
- [5] The Hallucination Tax of Reinforcement Finetuning (SUM), arXiv:2505.13988 (v1), https://arxiv.org/html/2505.13988
- [6] Beyond Binary Rewards: Training LMs to Reason about Their Uncertainty (RLCR), arXiv:2507.16806 (v2, 2026-05-15), https://arxiv.org/html/2507.16806
- [7] Learning to Reason for Factuality, arXiv:2508.05618 (v2, 2026-07-24, comment "ICML 2026"), https://arxiv.org/html/2508.05618
- [8] TruthRL: Incentivizing Truthful LLMs via Reinforcement Learning, arXiv:2509.25760 (v2, 2026-06-08, comment "ICML 2026"), https://arxiv.org/html/2509.25760
- [9] Train for Truth, Keep the Skills: Binary Retrieval-Augmented Reward Mitigates Hallucinations (Binary RAR), arXiv:2510.17733 (v1), https://arxiv.org/html/2510.17733
- [10] From Refuse to Richness: Rubric Rewards for Long-Form Hallucination Reinforcement Learning, arXiv:2608.12337 (v1, 2026-06-03 제출), https://arxiv.org/html/2608.12337
- [11] Phi-4 Technical Report (App. A.1 Refusal to Hallucinate), arXiv:2412.08905, https://arxiv.org/html/2412.08905
- [12] Abstain-R1: Calibrated Abstention and Post-Refusal Clarification via Verifiable RL (2026 후보), arXiv:2604.17073 (v1), https://arxiv.org/html/2604.17073
- [13] KARL: Mitigating Hallucinations in LLMs via Knowledge-Boundary-Aware Reinforcement Learning (2026 후보), arXiv:2604.22779 (v1), https://arxiv.org/html/2604.22779
- [14] To Answer or to Abstain: Mitigating Search-Agent Hallucinations via Abstention-Aware Reinforcement Learning (AWA-RL, 2026 후보), arXiv:2607.10738 (v1), https://arxiv.org/html/2607.10738
- [15] Abstention as an Action Can Kill Both the Reward Gradient and the KL Anchor (2026 후보), arXiv:2608.00301 (v1), https://arxiv.org/html/2608.00301
- [16] Rewarding Intellectual Humility: Learning When Not to Answer in Large Language Models, arXiv:2601.20126 (v1), https://arxiv.org/html/2601.20126
- [17] Enhancing Reliability across Short and Long-Form QA via Reinforcement Learning (탈락 후보), arXiv:2512.08944 (v1), https://arxiv.org/html/2512.08944
- [18] arXiv API 메타데이터(버전, 제출일, comment), https://export.arxiv.org/api/query
- [19] 조사 파일: [research/16-factuality.md](../../research/16-factuality.md)
- [20] 형식 예시: [15-safety/narrative.md](../15-safety/narrative.md), [14-preference-reward/narrative.md](../14-preference-reward/narrative.md)
- [21] 시리즈 공통 원칙: [PRINCIPLES.md](../PRINCIPLES.md) "논문 서사" 절
