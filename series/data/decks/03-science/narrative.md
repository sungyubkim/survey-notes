# Science deck 논문 서사 진단

이 문서는 [PRINCIPLES.md](../PRINCIPLES.md)의 "논문 서사" 절을 03 Science deck에 적용하기 전에 만든 진단입니다. 현재 deck([deck.src.js](deck.src.js), 2026-12-21 빌드, 35장)의 화면 본문에 다섯 박자 중 ①②④⑤가 있는지 판정하고, 빠진 칸을 원문으로 채운 서사 표와 계보도 연결 진단, 수정 계획을 둡니다. 원문 확인은 2026-12-21에 arXiv HTML 본문과 HF 데이터셋 카드를 직접 읽어 했고, 칸마다 arXiv ID와 절·표 위치를 적었습니다.

결론부터 적습니다. 핵심 논문 9편 모두 ①은 첫 장 화면에 있지만 6편은 원문 동기와 다르거나 원문 근거가 없고, 수치가 있는 ①은 한 편도 없습니다. ②는 3편, ④는 2편, ⑤는 3편에만 화면 본문에 있습니다. 계보도 화살표 8개 중 1개(MegaScience → Logics-STEM)는 원문 근거가 없어 끊겼고 2개는 부분 연결이며, 원문에 있는 연결 2개(MegaScience → Golden Goose, NaturalReasoning → Dr. SCI)가 빠져 있습니다. 단독 장 후보는 Golden Goose와 Dr. SCI(보상 설계 쪽) 두 편이 확실하고 MegaScience는 조건부입니다. Dr. SCI의 "쉬운 문제 413K 제거"는 통념을 뒤집지 않습니다. 수정하면 35장이 37장(MegaScience 단독 장까지 받으면 38장)이 됩니다.

## 1. 진단표

장 번호는 렌더 순서입니다(9장 MAmmoTH2 변화 장부터 26장 Dr. SCI 구축 장까지가 논문 장). 판정은 제목과 화면 본문만 봅니다. 해설(cue)과 각주(foot)에만 있으면 그렇게 적습니다. "있음"이라도 원문과 내용이 다르거나 수치·조건이 빠진 경우는 비고에 적었습니다.

| 논문 | 장 | ① 문제 | ② 핵심 통찰 | ④ 근거 | ⑤ 남은 한계 | 비고 |
|---|---|---|---|---|---|---|
| MAmmoTH2 | 9·10 | 있음(9장) | 있음(9장) | 없음 | 없음 | ①은 "규모가 작성 비용과 API 비용에 묶임"이라 원문 동기(GPT-4 합성은 편향되고 다양하지 않으며 환각이 많음)와 일부만 겹칩니다. ②는 "사람이 이미 써 둔 답을 근거로 씀"으로 있지만 원문이 핵심이라 한 정제 단계는 빠졌습니다. 10장은 규모 10M뿐이고 성과는 해설에 숫자 없이 "MATH · GSM8K"로만 나옵니다 |
| SCP-116K | 11·12 | 있음(11장) | 없음 | 없음 | 있음(12장) | ①은 "문제와 풀이가 흩어져 있음"이라는 추출 기술 문제이고 원문 동기(대학 수준 과학 데이터가 수학보다 부족)는 5장 해설에만 있습니다. ⑤는 MegaScience가 잰 유출 19K이고 원문 Table 1(GPQA-D 54.04 → 58.08)은 없습니다 |
| NaturalReasoning | 13·14 | 있음(13장) | 없음 | 없음 | 있음(14장) | ①은 원천 문서가 질문 형태가 아니라는 서술이라 원문 동기(기존 추론 데이터가 수학 벤치마크 변형에 치우침)와 다릅니다. ⑤는 Dr. SCI가 지적한 210K이고 원문 자체 수치(참조 답 보유 81.68%)는 없습니다 |
| Nemotron-Science | 15·16 | 있음(15장) | 없음 | 없음 | 있음(16장) | ①("평가와 형식 · 난도가 다름")은 원문(2505.00949)에서 확인하지 못했습니다. ⑤(의역 164K)는 제목에 있지만 원인과 대응은 해설에만 있습니다. 16장은 v1(226,334)과 MegaScience가 검사한 이전 판(708.9K)을 한 카드에 섞습니다 |
| WebInstruct-verified | 17·18 | 있음(17장) | 없음 | 없음 | 없음 | ①에 원문 수치(규칙 verifier 일치율 22.2%)가 없습니다. 18장은 규모와 라벨만 있고 원문 Table 5(모델 verifier 대 규칙 verifier)가 없습니다. 해설은 "이후 영향"뿐입니다 |
| MegaScience | 19·20 | 있음(19장) | 있음(19장) | 없음 | 해설에만(20장) | ①은 추출 답의 형식 문제라 원문 동기(객관식 편향, n-gram 오염 제거의 한계, 웹·LLM 참조 답의 불신)와 다릅니다. ②는 "참조 답이 교과서 원문에 근거함"으로 있습니다. 20장은 945,683 → 651,840 막대뿐이고 원문 Table 6·8이 없습니다 |
| Logics-STEM | 21·22 | 있음(21장) | 없음 | 없음 | 해설에만(22장) | ①은 변화 장 머리글의 질문("정적 수집 대신 모델의 약점에 맞춰")으로만 있고 수치가 없습니다. 평가 세트 사용 위험은 21장 왼쪽 상자 한 줄과 22장 해설에 있어 마지막 장 본문에는 없습니다 |
| Golden Goose | 23·24 | 있음(23장) | 있음(23장) | 있음(24장) | 해설에만(24장) | ①은 "최종 답이 없어 보상을 줄 수 없음"이고 원문의 주된 동기(기존 RLVR 데이터 포화, ProRL 데이터의 25%만 유효)는 24장 제목에 "포화"로만 비칩니다. ②는 "가린 원문이 곧 정답"으로 있습니다. ④는 제목 "포화한 모델도 계속 올렸습니다"뿐이고 수치와 조건이 없으며, 카드의 "SOTA를 낸 벤치마크 수 15개"는 원문과 어긋납니다(6절) |
| Dr. SCI | 25·26 | 있음(25장) | 없음 | 있음(26장) | 없음 | ①에 수치(210K, 413K)가 없습니다. ②(서술형도 rubric에 최종 답 정답성을 함께 걸어야 보상이 안정됨)가 없습니다. ④는 headline(GPQA-D 63.2 대 o1-mini 60.0)이고 조건(Qwen3-4B-Base)은 각주에만 있으며, 원문의 통제 비교(Table 3·4)가 없습니다 |

개수로 정리하면 다음과 같습니다.

- ①: 있음 9. 이 중 5편(MAmmoTH2, SCP-116K, NaturalReasoning, MegaScience, Golden Goose)은 원문 동기와 다르거나 일부만 겹치고, 1편(Nemotron-Science)은 원문 근거를 찾지 못했습니다. 수치가 있는 ①은 0편입니다.
- ②: 있음 3, 없음 6.
- ④: 있음 2, 없음 7. 있음 2편 중 수치와 조건이 화면 본문에 함께 있는 것은 0편입니다.
- ⑤: 있음 3, 해설에만 3, 없음 3. 있음 3편(SCP-116K, NaturalReasoning, Nemotron-Science)은 모두 뒤 논문이 잰 한계이고 원 논문이 밝힌 한계가 아닙니다.

## 2. 서사 표

칸마다 원문 위치를 괄호에 적었습니다. 인용은 원문 그대로입니다. "다음 ①"은 계보도에서 뒤에 오는 논문이 실제로 무엇을 문제로 삼았는지이며, 연결 여부 판정은 3절에서 합니다.

### MAmmoTH2 / WebInstruct (arXiv 2405.03548)

| 박자 | 내용 | 원문 근거 |
|---|---|---|
| ① 문제 | 사람이 쓴 지시 데이터는 규모가 작고, GPT-4로 시드를 불린 합성 데이터는 편향되고 다양하지 않으며 환각이 많습니다. 공개 학습 데이터는 대부분 수학에 한정됩니다. 앞 데이터의 실패를 잰 수치는 원문에 없습니다 | §1 "the synthesized instruction data becomes highly biased, not diverse, and prone to a high degree of hallucination", §2.1 "publicly available training datasets are mostly limited to mathematics" |
| ② 핵심 통찰 | 사전학습 코퍼스에 이미 고품질 지시 데이터(교육 사이트의 문답)가 대량으로 흩어져 있고, 이를 회수한 뒤 LLM으로 정제하는 단계가 품질을 결정합니다 | §1 "the pre-training corpus (e.g., Common Crawl) already contains a vast amount of high-quality instruction data", "This refinement operation is pivotal to maintaining the quality" |
| ④ 근거 | 약한 통제 비교: Mistral-7B를 WebInstruct의 분야별 부분집합으로 학습하면 Science 부분집합이 MMLU-STEM 58.9, ARC-C 83.6이고 Math 부분집합은 51.6, 74.1, base는 51.4, 77.6입니다. 부분집합 크기는 원문에 없습니다. headline: Mistral-7B를 WebInstruct로 학습하면 GPQA 24.7 → 32.4, MATH 11.2 → 36.7입니다(few-shot CoT) | §5.3 Table 5, §4.1 Table 2 |
| ⑤ 남은 한계 | 정제 후에도 잡음이 남습니다. 사람 검사 50건 중 78%가 개선됐지만 10%는 정제 과정에서 환각이 생겼고, LLM이 원래 내용의 의도를 바꾸기도 합니다. 추출·정제가 LLM 성능에 묶여 편향과 오류가 들어오고, 일부 하위 분야는 덜 덮입니다 | §5.4 Figure 6 "only 10% examples introduce hallucinations after refinement", "LLMs can sometimes modify the intention", Appendix H |
| 다음 ① | NaturalReasoning은 WebInstruct가 문서에 이미 있는 질문만 추출하고 주제가 수학에 치우쳤으며, 1.5M로 늘리면 GPQA가 오히려 떨어진다고 봅니다. WebInstruct-verified는 WebInstruct 대부분에 검증할 수 있는 명시적 답이 없다고 봅니다 | 2502.13124 §2.2, §3.3, Table 2(a); 2505.14652 §3.1 |

### SCP-116K (arXiv 2501.15587)

| 박자 | 내용 | 원문 근거 |
|---|---|---|
| ① 문제 | 수학에는 정제된 데이터가 늘었지만 대학 이상 수준의 과학 문제-풀이 데이터는 부족합니다. 기존 과학 데이터는 GPT-4 합성(CAMEL 물리 20,000)이거나 초·중등 수준(ScienceQA 21,208)입니다 | Abstract "the scientific domain at the higher education level has long suffered from a scarcity", §2 "they either rely on synthetic data generation or focus on lower educational levels" |
| ② 핵심 통찰 | 원문은 한 문장 주장으로 쓰지 않습니다. 방법 문장에서 읽으면, 실제 교육 자료에서 문제와 풀이를 번호와 의미 유사도로 짝지어 꺼내야 품질과 난도가 확보된다는 것입니다 | §2 "extracted from authentic educational materials, ensuring higher quality, greater diversity, and more challenging content", §3.6 |
| ④ 근거 | 통제 비교: Qwen2.5-32B-Instruct를 STILL-2 증류 데이터로 학습할 때 CAMEL 과학 QA를 SCP-116K 1,000개로 바꾸면 GPQA-Diamond가 54.04에서 58.08이 됩니다. GPQA-Diamond와 유사도로 고른 1,000개를 섞은 distill-mix는 58.59입니다. 평가 198문항, 실행 1회입니다 | §4.2, §4.3 Table 1 |
| ⑤ 남은 한계 | 원문에 한계 절은 없습니다. 본문 수치로 보면 문제 116,756개 중 GPT-4o 검증을 통과한 문제-풀이 쌍은 43,000개이고, 원천은 물리·화학·생물 문서 467개입니다. distill-mix는 평가 세트(GPQA-Diamond)와의 유사도로 학습 샘플을 골랐습니다. MegaScience가 뒤에 LLM 판정으로 벤치마크 유출 19K를 찾았고, 오염을 지운 SCP-116K로 Qwen2.5-7B를 SFT하면 평균 53.68로 Qwen2.5-7B-Instruct(58.80)보다 낮았습니다 | §3.1, §3.5 "116,756 problems and 70,000 solutions", §3.6 "yields 43,000 high-quality, verified problem-solution pairs", §4.2; 2507.16812 §5.1, Table 6 |
| 다음 ① | MegaScience는 기존 데이터의 n-gram 오염 제거가 의역을 놓친다는 점을 SCP-116K 19K로 보이고, 성능이 낮다는 이유로 혼합에서 뺍니다 | 2507.16812 §3.1 "We exclude SCP-116K ... due to its inferior performance", §5.1 |

### NaturalReasoning (arXiv 2502.13124)

| 박자 | 내용 | 원문 근거 |
|---|---|---|
| ① 문제 | 기존 추론 데이터는 답이 짧고 검증하기 쉬운 좁은 도메인(수학)에 갇혀 있고, MetaMathQA·OpenMathInstruct-2처럼 벤치마크에서 파생됩니다. 수치: OpenMathInstruct-2로 2.8M까지 늘려도 GPQA가 26~27 근처에 머물고, WebInstruct는 500K에서 GPQA 29.02였다가 1.5M에서 25.37로 떨어집니다(Llama3.1-8B-Base SFT) | §1 "Existing reasoning datasets are often limited to narrow domains", §5.1, Table 2(a) |
| ② 핵심 통찰 | 어렵고 다양한 질문이 사후학습에서 샘플 효율이 높으므로, 문서에 있는 질문을 꺼내기보다 문서에 근거해 새 질문을 합성해야 합니다 | §5 "challenging and diverse questions which require thinking and reasoning are more sample efficient", §2.2 "allows us to synthesize more novel questions not directly contained in pretraining corpora" |
| ④ 근거 | 통제 비교: 같은 교사 DeepSeek-R1, 같은 학생 Llama3.1-8B-Instruct, 길이 필터 뒤 질문 100K씩으로 증류하면 GPQA-Diamond가 NaturalReasoning 43.1, OpenThoughts-114k 37.8입니다. MATH-500은 69.0 대 82.2로 NaturalReasoning이 낮습니다. 본문 Table 2(a)는 같은 학습 설정이지만 데이터별 응답 모델이 달라(Table 1) 질문만의 비교가 아닙니다 | Appendix G Table 8, §5 |
| ⑤ 남은 한계 | RL은 GRPO 50 step 예비 실험뿐이고 체계적 탐색은 미래 과제로 남깁니다. 질문 2.8M 중 참조 답이 있는 것은 81.68%이고, 참조 답의 50.9%는 10단어 이상의 긴 답이라 규칙 검증이 어렵습니다. 원문도 참조 답에 잡음이 있다고 인정합니다. 13-gram 오염 제거는 0.026%만 지웠고, MegaScience가 뒤에 LLM 판정으로 66K를 더 찾았습니다 | Limitation & Impact Statement, §3.4 "81.68% have reference answers", "reference answers may contain some noise", §2.3; 2507.16812 §5.1 |
| 다음 ① | MegaScience는 웹에서 긁은 참조 답(NaturalReasoning)을 신뢰할 수 없다고 봅니다. Dr. SCI는 공개본 1.15M 중 210K에 참조 답이 없고 긴 자연어 답이 많아 검증이 어렵다고 봅니다 | 2507.16812 §1 (3); 2602.08321 Appendix A.1 |

### Nemotron-Science (Llama-Nemotron, arXiv 2505.00949 · HF Nemotron-Science-v1)

| 박자 | 내용 | 원문 근거 |
|---|---|---|
| ① 문제 | 근거 없음. 원문은 앞 과학 데이터의 실패를 수치로 밝히지 않습니다. 가장 가까운 서술은 LN-Nano 초기 실험에서 GPQA-D의 주요 영역인 화학 문항 정확도가 특히 낮아 화학 데이터를 upsampling했다는 것이고, 수치는 없습니다. deck 15장의 "평가와 형식 · 난도가 다름"은 원문에서 찾지 못했습니다 | 2505.00949 §3.1.3, §7.2 "our early experiments showed worse accuracies especially in chemistry related questions" |
| ② 핵심 통찰 | 원문은 한 문장 주장으로 쓰지 않습니다. 방법 문장에서 읽으면, 분야·하위 주제·난도를 지정해 객관식을 합성하고 변형을 불리면 다양하고 확장 가능한 과학 문항을 만들 수 있다는 것입니다. v1 카드는 GPQA의 주제·하위 주제를 본뜬 문항이라고 적습니다 | 2505.00949 §3.1.3 "We specify multiple difficulty levels to ensure a diverse and scalable dataset"; HF Nemotron-Science-v1 카드 "designed to mimic GPQA-style topics and subtopics" |
| ④ 근거 | 통제 비교 없음. headline: LN-Ultra의 GPQA-Diamond가 SFT 뒤 66.4, GRPO 뒤 76.0으로 교사 DeepSeek-R1(71.5)을 넘습니다. RL 전에 LN-Super 응답 8개의 통과율 0.75 이상 문항을 버렸습니다. 과학 데이터만 바꾼 비교는 없습니다 | 2505.00949 §5.1, §7.4 Table 5 |
| ⑤ 남은 한계 | 원문은 과학 데이터의 한계를 적지 않습니다. 뒤 논문이 잰 한계는 셋입니다. Llama-Nemotron은 의역까지 잡는 방식(Yang et al. 2023)으로 GPQA·MMLU·MMLU-Pro 오염을 지웠지만, MegaScience는 13개 벤치마크 기준 LLM 판정으로 중복 제거 뒤 612k 중 164K를 의역으로 지웠습니다. 객관식만 담아 Qwen2.5-7B SFT에서 MMLU-Pro는 62.87로 가장 높지만 SciBench는 23.44(Instruct 42.97)입니다. R1 trace가 쉬운 문제에도 지나치게 깁니다 | 2505.00949 §3.1.3, 참고문헌 Yang et al. (2023); 2507.16812 §1 (1)(4), Table 4, Table 6 |
| 다음 ① | MegaScience는 객관식 형식 편향, 오염 제거의 취약성, LLM 생성 참조 답, R1 과잉 사고를 모두 Nemotron-Science를 예로 들어 문제로 삼습니다. Logics-STEM은 Llama-Nemotron 데이터를 원천으로만 씁니다 | 2507.16812 §1; 2601.01562 Appendix A.1 |

### WebInstruct-verified (General-Reasoner, arXiv 2505.14652)

| 박자 | 내용 | 원문 근거 |
|---|---|---|
| ① 문제 | 수학·코드 밖 도메인은 답 표현이 다양해 규칙 verifier가 맞는 답을 놓칩니다. Gemini-2.0-Flash가 정답으로 본 50k 쌍에서 규칙 verifier의 일치율은 22.2%입니다. WebInstruct 대부분은 검증할 명시적 답이 없어 추론 과제로 바로 쓰지 못합니다. 수학만으로 학습한 S1/S1.1은 MMLU-Pro를 4~6% 떨어뜨립니다 | §1, §3.1 "the majority of documents are not directly usable as reasoning tasks", §5.3 "the rule-based verifier achieved only 22.2% agreement" |
| ② 핵심 통찰 | 원 페이지의 사람 답으로 되짚어 짧고 검증 가능한 답만 남기고, 답 동치는 문맥을 보는 생성형 verifier가 판정해야 표현 다양성을 흡수한 보상이 됩니다 | §3.1, §3.2 "rule-based verifiers ... failing to recognize semantically equivalent answers" |
| ④ 근거 | 통제 비교: Qwen3-4B-Base를 같은 조건에서 120 step Zero RL하면 모델 verifier 대 규칙 verifier가 MMLU-Pro 60.1 대 58.1, GPQA 39.4 대 37.9입니다. 규칙 verifier는 약 60 step에서 정체합니다. 데이터 쪽 통제 비교: Qwen2.5-14B-Base에서 전체 데이터 대 수학만은 GPQA 43.4 대 38.9입니다 | §5.2 Table 5, Figure 4, §5.1 Table 4 |
| ⑤ 남은 한계 | 실험은 Zero RL 설정에 한정되고 코드·올림피아드 수학은 다루지 않습니다. 데이터는 짧은 정답 문항만 남겨(중간 약 1M → 약 230K) 서술형을 제외하고, verifier도 짧은 답 검증용으로 학습했습니다. 후보 8개가 모두 맞힌 문항 제거는 목표 모델이 아니라 Gemini-2.0-Flash 기준입니다 | Appendix A.1, §3.1, §3.2 "trained to verify short answers" |
| 다음 ① | Dr. SCI는 WebInstruct-verified가 규칙으로 검증되는 감독에 집중하고, 모델 기반 보상은 reward hacking에 약하다고 봅니다 | 2602.08321 Appendix A.1 "model-based rewards are natively vulnerable to reward hacking" |

### MegaScience / TextbookReasoning (arXiv 2507.16812)

| 박자 | 내용 | 원문 근거 |
|---|---|---|
| ① 문제 | 과학 데이터에 네 가지 결함이 있습니다. 객관식만 담은 데이터(Nemotron-Science)는 객관식 평가를 부풀리고 계산 과제에서 약합니다(Qwen2.5-7B SFT에서 SciBench 23.44, Instruct 42.97). n-gram 오염 제거는 의역을 놓칩니다(유출 SCP-116K 19K, NaturalReasoning 66K, Nemotron-Science 164K). 참조 답은 웹에서 긁거나 LLM이 만들어 믿기 어렵습니다. R1 증류는 과잉 사고를 낳습니다 | §1 (1)~(4), §5.1 "identified 19K instances of benchmark leakage in SCP-116K, 66K instances in NaturalReasoning, and 164K instances in Nemotron-Science", Table 6 |
| ② 핵심 통찰 | 교과서에서 문답을 추출하고 원문 문맥을 보며 정제하면 참조 답이 진실하고, 짧은 CoT로도 긴 R1 증류보다 효율적으로 학습됩니다 | Abstract "truthful reference answers extracted from 12k university-level scientific textbooks", §5.5 "carefully curated short CoT can support both strong performance and training efficiency" |
| ④ 근거 | 통제 비교: 같은 Qwen2.5-7B SFT, 모두 LLM 오염 제거 후 평균이 TextbookReasoning 58.33, NaturalReasoning 57.44, Nemotron-Science 56.15, SCP-116K 53.68입니다. 계산 과제 SciBench는 44.06 대 Nemotron-Science 23.44입니다. 데이터 크기는 맞추지 않았습니다(651.8K, 1,079K, 447.4K). 구성 요소 ablation: 원문 기반 정제를 빼면 평균이 58.33에서 13.15로 떨어집니다 | §5.2 Table 6, §5.4 Table 8 |
| ⑤ 남은 한계 | SFT만 했고 RL은 탐색하지 않았습니다. 원문은 TextbookReasoning의 참조 답을 RL 보상에 쓸 수 있다고 다음 과제로 적습니다. 대리 모델 Qwen2.5-7B에 맞춘 혼합이라 약한 모델은 같은 효과를 내지 못합니다. TextbookReasoning 651,840개 중 424,714개(65%)가 수학입니다 | §8 "we have not yet explored reinforcement learning", "TextbookReasoning provides reliable reference answers that could serve as high-quality supervision signals", §6 "The Proxy Model Pitfall", §2.4 Table 2 |
| 다음 ① | Dr. SCI는 MegaScience에 지나치게 쉬운 문제("Change 1,929 meters to kilometers.")와 형식이 깨진 참조 답이 섞여 바로 사후학습에 쓰기 어렵다고 봅니다. Golden Goose는 MegaScience의 서술형 교과서 문답이 verifier로 검증되지 않아 RLVR에서 버려진다고 보고 원천으로 씁니다 | 2602.08321 Appendix A.1; 2601.22975 §2.2.1 |

### Logics-STEM (arXiv 2601.01562)

| 박자 | 내용 | 원문 근거 |
|---|---|---|
| ① 문제 | 대규모 1단계 SFT 분포는 목표 분포와 어긋나 고난도·교차 도메인 STEM 문제에서 실패가 남습니다. 앞 recipe의 실패 수치: OpenThoughts식 응답 길이만 보는 선별은 Qwen3-8B 200K SFT에서 계층 선별보다 GPQA-D가 49.91 → 46.88, MMLU-Pro-STEM이 79.15 → 75.81로 낮습니다 | §2 "The mismatch between target and training distribution", §4.1.2, §5.2.1 Table 4 |
| ② 핵심 통찰 | 실패 영역은 학습 분포에서 밀도가 낮은 곳이므로, 오답 질문 근처의 외부 문서를 검색해 문항을 합성해야 기존 데이터에 없는 지식까지 그 영역을 채울 수 있습니다 | §4.1.2 "Failure resampling alone does not explicitly provide missing knowledge", eq. 2 density ratio |
| ④ 근거 | 통제 비교(오답 출처만 바꿈): Logics-STEM-8B-SFT에서 GRPO할 때 GPQA 오답에서 합성한 데이터는 GPQA-D 73.93, 수학 벤치마크 오답에서 합성한 데이터는 72.70입니다(시작 73.20). HMMT2025는 74.79 대 70.42입니다. 오답 주도 합성 대 무작위 문서 합성의 비교는 없습니다 | §5.2.2 Table 5 |
| ⑤ 남은 한계 | 관련도 임계를 낮춰 합성 데이터를 늘리면 성능이 오히려 떨어집니다. 오답을 AIME2025·MATH500·MMLU 같은 평가 세트에서 모으므로 평가 문항이 검색 질의가 됩니다. 수치형 답만으로 RLVR하면 보기 글자로 답하는 지시 따르기가 무너져 GPQA-D가 떨어집니다. SFT 데이터 일부는 비공개입니다 | §5.6 "this actually degrades the model's performance", "Numeric-Answer-Only RLVR", §4.2.2, Abstract "excluding the private part" |
| 다음 ① | 계보도에서 Logics-STEM 뒤 노드는 없습니다 | deck.src.js 186~191줄 |

### Golden Goose (arXiv 2601.22975)

| 박자 | 내용 | 원문 근거 |
|---|---|---|
| ① 문제 | 검증 가능한 RLVR 데이터가 바닥나 RL이 포화합니다. ProRL 데이터 136K 중 ProRL-1.5B-v2에 학습 신호를 주는 문항은 약 25%이고, Qwen3-4B-Instruct는 같은 recipe로 300 step 뒤 STEM이 1.52% 떨어집니다. 서술형 답(MegaScience 교과서 문답, AoPS 증명)은 verifier로 검증되지 않아 RLVR 구축에서 버려집니다 | Abstract, §1 "only around 25% of the 136k RLVR samples", §3.1.1, §2.2.1 |
| ② 핵심 통찰 | 원문의 핵심 추론 구간을 가리고 그 원문을 정답으로 삼아 그럴듯한 오답 보기와 함께 객관식으로 내면, 검증할 수 없던 텍스트가 규칙으로 채점되는 과제가 됩니다. 보기를 9개로 늘려야 소거법이 통하지 않아 중간 난도가 됩니다 | §2.1 "treating the removed content as the ground-truth answer", §2.3 "When using 9 options, over 70% of the problems fall into a medium-difficulty regime" |
| ④ 근거 | 통제 비교: 포화한 ProRL-1.5B-v2를 같은 1,100 H100 시간 더 학습하면 STEM이 ProRL 데이터만으로 +0.13%, GooseReason을 더하면 +3.48%입니다(수학 0.63 대 2.71, 코드 0.95 대 2.12). STEM 평가는 GPQA-Diamond 하나입니다. Qwen3-4B-Instruct에서는 GPQA-D가 ProRL만 +156 step 62.87, GooseReason 추가 +270 step 66.79로 step 수가 다릅니다 | §3.1.1 Figure 5, Table 3 |
| ⑤ 남은 한계 | 원문에 한계 절은 없습니다. 보기가 3개면 소거법으로 풀려 너무 쉬워지고, 빈칸을 자유 서술로 내면 83% 이상이 정확도 0이라 객관식이 강제됩니다. 추론 원천에서는 GPT-5가 만든 문항을 후처리 없이 썼고, 쉬운 문항 필터는 웹 원천에만 적용했습니다. 원천 텍스트의 편향을 물려받을 수 있다고 적습니다 | §2.3, §2.1 "require no further post-processing", §6 |
| 다음 ① | 계보도에서 Golden Goose 뒤 노드는 없습니다. Dr. SCI는 Golden Goose를 인용하지 않습니다 | 2602.08321 전체 검색 |

### Dr. SCI (arXiv 2602.08321)

| 박자 | 내용 | 원문 근거 |
|---|---|---|
| ① 문제 | 서술형 과학 문제는 감독과 평가가 불안정합니다. MegaScience에는 쉬운 문제와 깨진 참조 답이, NaturalReasoning 공개본 1.15M 중 210K에는 참조 답이 없습니다. WebInstruct-verified식 모델 보상은 reward hacking에 약하고, RaR-Science(20k)는 작고 rubric이 최종 답의 정확성을 확인하지 못합니다. 난이도 표시가 없어 쉬운 문항이 많습니다 | §1, Appendix A.1 "210k among 1.15 samples", "rubrics often fail to verify the accuracy of final answer" |
| ② 핵심 통찰 | 문항을 검증형과 서술형으로 나눠, 서술형은 항목별 rubric 점수에 최종 답 정답성을 지배적 가중치로 함께 걸어야 부분 점수로 오답을 보상하지 않는 안정적 보상이 됩니다 | §3.3 "This separation ensures that partial rubric satisfaction cannot compensate for an incorrect final answer", §4.1 "final-answer correctness assigned a dominant weight" |
| ④ 근거 | 통제 비교: 같은 50K EESFT 체크포인트(Qwen3-4B-Base)에서 서술형 100K로 RL하면 GPQA-D가 시작 47.5에서 GenRM 42.7, RaR 48.7, SciRubric 50.8이고 GPQA-General은 16.3에서 9.8, 18.7, 23.6입니다. 검증형 100K와 서술형 53K를 함께 쓰면 54.2 / 24.9로 검증형만(52.4 / 20.8)보다 높습니다. headline: Dr.SCI-4B-think GPQA-D 63.2(o1-mini 60.0) | §4.5.3 Table 4, §4.4, Table 1 |
| ⑤ 남은 한계 | 원문은 데이터 한계 절을 두지 않습니다. 사실성 문제는 풀지 않았다고 적고, 데이터와 코드는 "곧 공개"라고만 적습니다. 8회 모두 맞힌 413K 제거 자체의 효과는 따로 재지 않았습니다. rubric은 o3로 문항마다 7~20개를 만들어 비용이 큽니다 | Impact Statement "it does not solve broader challenges related to factuality", §1 "will be publicly available soon", §2.2 |
| 다음 ① | 계보도에서 Dr. SCI 뒤 노드는 없습니다. 2026 후보 K2-Horizon은 과학 문제를 프로그램 verifier가 붙은 sandbox 과제로 바꿉니다(조사 파일 근거, 원문 대조는 이번 범위 밖) | research/03-science.md "2026 최신 후보" |

## 3. 연결 진단

현재 계보도(6장, `deck.src.js` 186~191줄)의 화살표는 8개입니다. 판정은 뒤 논문의 원문 ①이 앞 논문의 ⑤를 이어받는지로 했습니다. 연결 5개, 부분 연결 2개, 끊김 1개입니다.

| # | 화살표 | 판정 | 뒤 논문 ①의 실제 출처 | 제안 라벨(남은 한계) |
|---|---|---|---|---|
| 1 | MAmmoTH2 → NaturalReasoning | 부분 연결 | NaturalReasoning은 WebInstruct가 문서 속 질문만 추출하고 수학에 치우쳤다고 보고, 규모를 늘리면 GPQA가 떨어지는 것을 잽니다. MAmmoTH2 ⑤의 "하위 분야가 덜 덮임"과 방향은 같지만, NaturalReasoning의 주된 ①은 수학 벤치마크 파생 데이터 전반(MetaMathQA, OpenMathInstruct-2)에서 옵니다 | "문서 속 질문만 추출 · 1.5M에서 GPQA 25.37" |
| 2 | MAmmoTH2 → WebInstruct-verified | 연결 | MAmmoTH2 ⑤(LLM 정제가 답을 바꿈, 10% 환각)를 WebInstruct-verified가 원 페이지의 사람 답으로 되짚어 해결합니다. 같은 팀의 후속 작업입니다 | "LLM 정제로 10% 환각 · 짧은 최종 답 없음" |
| 3 | SCP-116K → MegaScience | 부분 연결 | MegaScience는 SCP-116K를 원천으로 쓰지 않고 비교 기준으로만 씁니다. ①의 한 축(n-gram 오염 제거가 놓친 유출)을 SCP-116K 19K로 보였지만, 원 논문이 밝힌 ⑤는 없습니다 | "n-gram이 놓친 유출 19K · 성능이 낮아 혼합에서 제외" |
| 4 | NaturalReasoning → MegaScience | 연결 | NaturalReasoning ⑤(참조 답 잡음, 18%는 참조 답 없음)를 MegaScience ①(3)이 "웹에서 긁은 참조 답은 믿기 어렵다"로 이어받습니다. 무작위 선별 436.4K를 원천으로 씁니다 | "참조 답 18% 없음 · 웹 근거 답에 잡음" |
| 5 | Nemotron-Science → MegaScience | 연결 | 원 논문은 ⑤를 밝히지 않았고, MegaScience가 ⑤를 직접 재서 ①로 씁니다(객관식 편향, 의역 164K, R1 과잉 사고). 난이도 선별 173.3K를 원천으로 씁니다 | "객관식만이라 SciBench 23.44 · 의역 164K" |
| 6 | MegaScience → Logics-STEM | 끊김 | Logics-STEM은 MegaScience를 원천으로도 인용으로도 쓰지 않습니다(Appendix A.1 원천 목록에 없음). 원천 목록에는 Llama-Nemotron-Post-Training-Dataset과 NaturalReasoning이 있습니다. ①은 다른 갈래(OpenThoughts식 길이 선별의 하락)와 통념(1단계 SFT 분포가 목표 분포와 어긋남)에서 옵니다 | 화살표를 NaturalReasoning → Logics-STEM, Nemotron-Science → Logics-STEM으로 옮기고 "원천 제공 · ①은 외부: 정적 SFT가 실패 영역을 덮지 못함" |
| 7 | MegaScience → Dr. SCI | 연결 | MegaScience ⑤(SFT만, 참조 답을 RL 보상에 쓰는 것은 다음 과제)를 Dr. SCI가 RL로 이어받고, 쉬운 문제와 깨진 참조 답을 ①로 씁니다 | "SFT만 검증 · 쉬운 문제와 깨진 참조 답" |
| 8 | WebInstruct-verified → Dr. SCI | 연결 | WebInstruct-verified ⑤(짧은 정답만 남겨 서술형 제외, 모델 verifier)를 Dr. SCI ①(서술형 감독 부재, 모델 보상의 reward hacking)이 이어받습니다 | "짧은 정답만 · 모델 보상은 hacking에 약함" |

원문에는 있는데 계보도에 빠진 연결이 둘입니다.

- MegaScience → Golden Goose: Golden Goose는 MegaScience의 서술형 교과서 문답을 원천으로 씁니다(2601.22975 §2.2.1). 현재 6장 해설의 "들어오는 화살표가 없습니다"는 원문과 어긋납니다. 라벨은 "서술형 참조 답은 verifier로 검증 불가"입니다.
- NaturalReasoning → Dr. SCI: Dr. SCI의 원천 넷 중 하나이고 ①의 수치(210K)가 여기서 옵니다. 현재는 해설에만 있습니다. 라벨은 "공개본 1.15M 중 210K 참조 답 없음"입니다.

끊긴 6번은 원문이 가리키는 원천으로 옮기면 "원천 관계"는 맞지만 ⑤ → ① 연결은 여전히 없습니다. 그래서 옮긴 화살표의 라벨에 ①의 출처(외부: 분포 불일치, OpenThoughts식 선별)를 밝힙니다. 옮기고 더한 뒤에는 MegaScience가 Dr. SCI와 Golden Goose 두 갈래로 갈라지는 허브가 되고, Logics-STEM은 원천 갈래(NaturalReasoning, Nemotron-Science)에서 바로 내려옵니다. 이 모양이 원문 인용 관계와 맞습니다.

## 4. 통념을 뒤집은 논문

### Golden Goose: 단독 장 추천

- 통념: RLVR은 자동 검증되는 답이 있는 문제로만 할 수 있고, 서술형·증명 텍스트는 버립니다.
- 반례와 조건: 포화한 ProRL-1.5B-v2를 같은 1,100 H100 시간 더 학습하면 STEM이 기존 ProRL 데이터로 +0.13%, 서술형 텍스트를 9지선다 빈칸으로 바꾼 GooseReason을 더하면 +3.48%입니다(2601.22975 §3.1.1 Figure 5, "a notable 3.48% versus 0.13% in STEM").
- 단서: 검증 불가 텍스트로 "그대로" RLVR한 것이 아니라 객관식으로 바꿔 검증 가능하게 만든 것입니다. 자유 서술 빈칸은 83% 이상이 정확도 0이었습니다(§2.3). STEM 평가는 객관식인 GPQA-Diamond 하나뿐이라 객관식 학습이 객관식 평가를 올린 것일 수 있습니다. 이 점은 MegaScience가 지적한 객관식 편향(Table 6)과 맞물리므로 단독 장에 함께 씁니다.
- 제안 제목: "통념: 검증 불가 텍스트는 RLVR에서 버린다 → Golden Goose: 9지선다 빈칸으로 바꾸면 포화한 1.5B의 STEM이 +3.48(기존 데이터 +0.13)"

### Dr. SCI: 단독 장 추천(보상 설계 쪽)

- 확인 결과 "쉬운 문제 413K 제거"는 통념을 뒤집지 않습니다. 모두 맞힌 문항을 버리는 것은 이미 앞 데이터의 관행입니다. WebInstruct-verified는 Gemini 후보 8개가 모두 맞힌 문항을(2505.14652 §3.1), Llama-Nemotron은 통과율 0.75 이상 문항을(2505.00949 §5.1), MegaScience는 평균 점수 9 초과 문항을(2507.16812 §3.3) 버렸습니다. 원문은 413K 제거 자체의 효과도 재지 않았고, 가장 가까운 통제 비교는 이미 걸러진 데이터에서 7/8 난도까지 뺀 "No Easy"가 무작위보다 GPQA-D 52.4 대 50.3으로 높다는 것입니다(§4.5.2 Table 3). 그래서 413K는 구축 장 흐름 상자 한 줄로 둡니다.
- 대신 보상 설계가 통념을 뒤집습니다. 통념: 서술형 답은 LLM judge(GenRM)나 rubric 가중평균으로 보상하면 됩니다.
- 반례와 조건: 같은 50K EESFT 체크포인트(Qwen3-4B-Base)에서 서술형 100K로 RL하면 GenRM은 GPQA-D가 시작 47.5보다 낮은 42.7로 무너지고, RaR식 rubric 평균은 48.7, 최종 답 정답성을 함께 건 SciRubric은 50.8입니다. GPQA-General은 9.8 / 18.7 / 23.6입니다(2602.08321 §4.5.3 Table 4, "GenRM leads to training collapse and underperforms the initial policy").
- 단서: 모델 하나, 실행 1회입니다. GenRM과 rubric 판정 모두 Qwen3-4B verifier를 씁니다.
- 제안 제목: "통념: 서술형은 LLM judge 보상이면 된다 → Dr. SCI: 같은 100K 서술형에서 GenRM은 시작점 47.5보다 낮은 42.7, rubric + 정답 검사는 50.8"

### MegaScience: 조건부 후보

- 통념: 평가(GPQA)와 같은 객관식 형식으로 과학 데이터를 합성하면 과학 추론이 오릅니다.
- 반례와 조건: 같은 Qwen2.5-7B SFT에서 Nemotron-Science(오염 제거 후)는 MMLU-Pro 62.87로 비교 데이터 중 가장 높지만 계산형 SciBench는 23.44로 Qwen2.5-7B-Instruct(42.97)보다 19.5점 낮고, TextbookReasoning은 44.06입니다(2507.16812 §5.2 Table 6, "this advantage stems from its training data consisting entirely of multiple-choice questions").
- 조건부인 이유: 데이터 크기(447.4K 대 651.8K)와 응답 스타일(R1 긴 trace 대 정제된 짧은 답)이 함께 달라 형식만의 효과가 아닙니다. 이 결과를 Nemotron-Science 구축 장의 ⑤로 두는 것으로 충분한지, 단독 장으로 세울지를 사용자가 정할 것을 권합니다. 단독 장으로 세우면 Golden Goose 단독 장의 "객관식 학습, 객관식 평가" 단서와 짝을 이룹니다.

### 후보에서 뺀 것

- MAmmoTH2의 "사람 주석 없이 웹 회수만으로 Llama-3-8B-Instruct를 넘음"(+6점)은 MAmmoTH2-8B-Plus가 공개 지시 데이터를 추가로 학습한 결과라 통제 비교가 아닙니다(2405.03548 §1).
- NaturalReasoning의 "같은 R1·100K에서 OpenThoughts보다 GPQA-D 5.3점 높음"은 통념 반례라기보다 ②의 근거라 구축 장 ④로 둡니다.
- Logics-STEM의 "오답 필터링을 하지 않음"은 OpenThoughts의 결론을 따른 것이고 원문의 새 반례가 아닙니다(2601.01562 §3.1).

## 5. 수정 계획

모든 논문 장에 공통으로 적용할 변경은 세 가지입니다. ④의 조건(모델, 예산, 비교 대상)을 각주에서 화면 본문으로 올리고, 구축 장 제목을 "막힌 점 → 바꾼 것 → 통제 비교 결과" 꼴로 바꾸며, 해설에만 있는 ⑤와 "원인 · 대응"을 마지막 장 본문으로 올립니다. 아래 표의 "추가할 장"은 논문당 2~3장 범위 안입니다.

| 논문 | 고칠 장 | 추가할 장 | 바꿀 제목(구축 장 또는 단독 장) | 장 수 |
|---|---|---|---|---|
| MAmmoTH2 | 9장: ①을 원문 동기(GPT-4 합성의 편향 · 환각, 공개 데이터의 수학 편중)로 교체, ②에 "정제가 품질을 좌우" 한 줄. 10장: Table 5(Science 부분집합 MMLU-STEM 58.9 대 Math 51.6, 약한 통제)와 headline(GPQA 24.7 → 32.4)을 ④로, ⑤(정제 환각 10%, 50건 사람 검사)를 본문에 | 없음 | "GPT-4 합성은 편향 · 환각이 많아 → 웹 문답 10M을 회수 · 정제했더니 → Mistral-7B GPQA 24.7이 32.4로(통제 비교 아님)" | 2 → 2 |
| SCP-116K | 11장: ①을 원문 동기(대학 과학 데이터 부족, CAMEL 20K 합성 · ScienceQA 초중등)로 교체하고 "흩어진 풀이"는 방법 설명으로 내림. 12장: Table 1(STILL-2 과학 1,000개 교체 54.04 → 58.08)을 ④로, ⑤에 검증 쌍 43,000과 유출 19K, 각주의 "원천 · 필터 미확인"을 원문(문서 6.69M → 467, 2단계 필터)으로 교체 | 없음 | "대학 과학 문제 데이터가 없어 → 교재 467권에서 문제와 풀이를 짝지었더니 → 32B 증류에서 과학 1,000개 교체로 GPQA-D 54.04가 58.08로" | 2 → 2 |
| NaturalReasoning | 13장: ①을 원문(수학 벤치마크 파생, WebInstruct 1.5M에서 GPQA 25.37), ②(어렵고 다양한 질문이 샘플 효율을 결정) 추가. 14장: Appendix G(같은 R1 · 100K, GPQA-D 43.1 대 37.8, MATH-500은 69.0 대 82.2)를 ④로, ⑤에 원문 수치(참조 답 81.68%, 긴 답 50.9%, RL은 50 step 예비 실험) | 없음 | "추론 데이터가 수학에 묶여 → 사전학습 문서에서 새 질문을 합성했더니 → 같은 R1 · 100K에서 GPQA-D 43.1(OpenThoughts 37.8)" | 2 → 2 |
| Nemotron-Science | 15장: 현재 ①("평가와 형식 · 난도가 다름")은 원문 근거가 없으므로 "원문은 앞 데이터의 실패를 밝히지 않음 · LN-Nano 초기 실험에서 화학이 약함"으로 바꾸고, 원래 데이터(Qwen2.5 객관식 + R1 trace)와 v1(GPT-OSS-120B)을 왼쪽 라벨에서 구분. 16장: "통제 비교 없음"을 명시하고 headline(LN-Ultra GPQA-D 66.4 → 76.0), ⑤에 의역 164K와 SciBench 23.44, 원인 · 대응을 해설에서 본문으로. 164K는 v1이 아니라 708.9K 판에서 잰 값임을 카드 머리에 적음 | 없음(MegaScience 조건부 단독 장을 받으면 그 장이 이 논문의 ⑤를 맡음) | "과학 trace가 부족해 → 주제 · 난도를 지정해 객관식을 합성했더니 → 통제 비교 없음, LN-Ultra GPQA-D 76.0 · 의역 164K" | 2 → 2 |
| WebInstruct-verified | 17장: ①에 규칙 verifier 일치율 22.2%, ②(사람 답으로 되짚고 생성형 verifier가 동치 판정) 추가. 18장: Table 5(Qwen3-4B-Base 120 step, GPQA 37.9 → 39.4, MMLU-Pro 58.1 → 60.1)를 ④로, ⑤(짧은 정답만 · Zero RL만 · 난도 필터가 Gemini 기준) 추가, 각주의 "논문 본문과 대조하지 않음"을 §3.1 확인으로 교체 | 없음 | "규칙 채점이 맞는 답의 22.2%만 알아봐 → 짧은 정답과 1.5B verifier로 바꿨더니 → 같은 4B · 120 step에서 GPQA 37.9가 39.4로" | 2 → 2 |
| MegaScience | 19장: ①을 원문 네 결함(객관식 편향, n-gram 오염 제거, 웹 · LLM 참조 답, R1 과잉 사고)으로 교체. 20장: Table 6(같은 7B SFT 평균 58.33 대 57.44 대 56.15 대 53.68, 크기 미통제)과 Table 8(정제 제거 시 13.15)을 ④로, ⑤(SFT만, 대리 모델 편향, 수학 65%)를 해설에서 본문으로 | 조건부 단독 장 1개(객관식 편향, Table 6의 SciBench 23.44) | 구축 장: "웹 · LLM 참조 답을 믿을 수 없어 → 교과서 원문으로 답을 정제했더니 → 같은 7B SFT에서 SciBench 44.06(Nemotron-Science 23.44)" / 단독 장: "통념: 평가와 같은 객관식으로 합성하면 과학이 오른다 → MegaScience: 같은 7B에서 MMLU-Pro는 최고, SciBench는 Instruct보다 19.5점 낮다" | 2 → 2(조건부 3) |
| Logics-STEM | 21장: ①에 길이만 보는 선별의 하락(GPQA-D 49.91 → 46.88), ②(실패 영역은 밀도가 낮아 외부 문서로 채움) 추가, 왼쪽 원천 라벨에 NaturalReasoning · Llama-Nemotron 표기. 22장: Table 5(GPQA 오답 출처 73.93 대 수학 오답 출처 72.70, 시작 73.20)를 ④로, "오답 주도 대 무작위 문서 비교 없음" 명시, ⑤(평가 세트를 오답 수집에 씀, 합성 확대 시 하락)를 해설에서 본문으로. 30K(§4.2.3)와 실험의 34K(Table 9)를 각주에 | 없음 | "정적 SFT가 실패 영역을 덮지 못해 → 오답 근처 문서로 30K를 합성했더니 → GPQA 오답 출처가 수학 오답 출처보다 GPQA-D 1.23점 높다" | 2 → 2 |
| Golden Goose | 23장: 왼쪽 원천을 "검증할 수 없는 교재 단락"에서 "MegaScience 서술형 교과서 문답"으로 바꾸고, 보기 수를 9개로, 합성 모델 GPT-5 표기. ①에 ProRL 데이터 유효 25%. 24장: 막대 · 단독 장으로 옮기고 유효 과제 비율(25% → 70%)과 ⑤(3지선다는 소거법, 자유 서술 빈칸은 83% 무신호, 후처리 없음)로 재구성. "SOTA를 낸 벤치마크 수 15개" 카드 삭제 | 통념 단독 장 1개(같은 1,100 H100 시간, STEM +3.48 대 +0.13) | 단독 장: "통념: 검증 불가 텍스트는 RLVR에서 버린다 → Golden Goose: 9지선다 빈칸으로 바꾸면 포화한 1.5B의 STEM이 +3.48(기존 데이터 +0.13)" / 구축 장: "검증 데이터가 소진돼 RL이 포화해 → 핵심 단계를 가린 9지선다 0.7M을 만들었더니 → 학습 신호를 주는 과제가 25%에서 70%로" | 2 → 3 |
| Dr. SCI | 25장: ①에 210K · 쉬운 문제 · RaR이 최종 답을 확인하지 못함, ②(rubric에 최종 답 정답성을 지배적 가중치로 건다) 추가. 26장: 흐름 상자 순서를 원문대로(통합 · 정제 → 난도 표시 · 413K 제거 → 최종 1,006,701 = 461K + 545K) 고치고 각주 비율 41%를 약 29%(413K / 1,420K)로 정정, ④에 조건(Qwen3-4B-Base, SFT 1M + RL) 본문 표기, ⑤(공개 미정, o3 rubric 비용, 413K 제거 효과 미측정) 추가 | 통념 단독 장 1개(Table 4 보상 설계 비교) | 단독 장: "통념: 서술형은 LLM judge 보상이면 된다 → Dr. SCI: 같은 100K 서술형에서 GenRM은 시작점 47.5보다 낮은 42.7, rubric + 정답 검사는 50.8" / 구축 장: "쉬운 문제와 채점 불가 서술형이 섞여 → 검증형 · 서술형을 나누고 rubric을 붙였더니 → 4B로 GPQA-D 63.2(o1-mini 60.0)" | 2 → 3 |
| 계보도(6장) | 6번 화살표(MegaScience → Logics-STEM)를 NaturalReasoning → Logics-STEM, Nemotron-Science → Logics-STEM으로 옮기고, MegaScience → Golden Goose와 NaturalReasoning → Dr. SCI를 더합니다. 모든 화살표에 3절의 라벨을 붙이고, Golden Goose 해설("들어오는 화살표가 없습니다")을 지웁니다 | 없음 | 그대로 | 1 → 1 |

예상 장 수는 35장에서 37장입니다(Golden Goose · Dr. SCI 단독 장 +2). MegaScience 단독 장까지 받으면 38장입니다. 논문 장은 18장에서 20장(또는 21장)이 됩니다.

수정 전에 확인할 사실은 네 가지입니다.

- MAmmoTH2 Table 5의 분야별 부분집합 크기를 확인합니다. 원문 본문에 없어 "약한 통제"로 적었습니다. 같은 표의 Base 행(GSM 47.4)은 Table 2의 Mistral-7B(36.2)와 달라 평가 설정이 다를 수 있습니다.
- NaturalReasoning Table 2(a)의 비교 데이터가 원래 응답을 썼는지 확인합니다. 확인되지 않으면 ④는 Appendix G만 씁니다.
- Golden Goose Table 3의 Qwen3-4B-Instruct 비교는 step 수(+156 대 +270)가 달라 통제 비교로 쓰지 않고 Figure 5의 같은 시간 비교만 씁니다. Figure 5의 수치는 본문 문장(§3.1.1)에서 가져왔습니다.
- Logics-STEM의 원천 목록에 GPQA-Main이 들어 있습니다(Appendix A.1). GPQA-Diamond는 GPQA-Main의 부분집합이므로, 13-gram · MinHash 오염 제거로 겹치는 문항이 지워졌는지 확인한 뒤 GPQA-D 수치를 화면에 씁니다.

## 6. 원래 deck에서 원문과 어긋난 서술

수정 계획 표에 반영했지만, 사실 오류라서 따로 모읍니다.

| 장 | deck 서술 | 원문 | 근거 |
|---|---|---|---|
| 26 | 흐름 상자가 "원천 넷 통합 · 8과목 1,006,701" 다음에 "8/8 정답 413K 제거"를 두고, 각주가 "413K / 1,006,701 ≈ 41%"라고 적음 | 1,006,701은 413K를 버린 뒤의 최종 규모입니다. 제거 비율은 413K / (1,006,701 + 413K) ≈ 29%입니다 | 2602.08321 §2.2 "413K Questions solved in all attempts (8/8) are discarded as trivial, yielding the final Dr. SCI dataset of 1,006,701 instances" |
| 24 | 카드 "15개: 1.5B · 4B-Instruct가 SOTA를 낸 벤치마크 수" | 15개 벤치마크 전반에서 같은 크기 모델 중 최고라는 뜻이고, 15개 각각에서 SOTA라는 주장이 아닙니다 | 2601.22975 Abstract "achieving new state-of-the-art results for 1.5B and 4B-Instruct models across 15 diverse benchmarks" |
| 23 · 6 | 원천을 "검증할 수 없는 교재 단락"으로 그리고, 계보도 해설에 "들어오는 화살표가 없습니다" | 추론 도메인 원천은 MegaScience · AoPS-Instruct · rStar-Coder의 문답 쌍이고, 과학은 MegaScience 교과서 문답입니다. 원 웹 텍스트를 쓴 것은 사이버보안 도메인뿐입니다 | 2601.22975 §1 각주 "Our source corpora consist of QA pairs for the reasoning domain and raw web scrapes for the cybersecurity domain", §2.2.1 |
| 6 | MegaScience → Logics-STEM 화살표 | Logics-STEM의 원천 목록과 본문 어디에도 MegaScience가 없습니다 | 2601.01562 Appendix A.1 |
| 11 · 12 · 28 | "116,756쌍", 각주 "원천 목록과 필터 세부는 미확인" | 116,756은 품질 필터 뒤 문제 수이고 GPT-4o로 검증된 문제-풀이 쌍은 43,000개입니다(초록은 "pairs"로 적어 원문 안에서도 어긋남). 원천(학술 문서 6.69M → 4,270 → 467)과 필터(불완전 추출 제거, 외부 참조 제거)는 원문에 있습니다 | 2501.15587 §3.1, §3.5, §3.6 |
| 15 · 16 | Llama-Nemotron 데이터를 "GPT-OSS-120B가 GPQA 주제를 본떠" 만든 것처럼 이어 그리고, v1 226,334 옆에 612k → 447.4k 막대를 둠 | Llama-Nemotron 원문의 과학 데이터는 Nemotron-4-340B가 정한 주제로 Qwen2.5가 객관식을 만들고 DeepSeek-R1이 trace를 붙였으며 StackOverflow 문답도 포함합니다. GPT-OSS-120B · GPQA형은 2025-12 v1 카드의 서술입니다. MegaScience가 검사한 것은 708.9K 판이고 v1이 아닙니다 | 2505.00949 §3.1.3; HF Nemotron-Science-v1 카드; 2507.16812 Table 4 |
| 16(해설) | GPQA형 합성 데이터는 "임베딩 검색과 LLM 판정으로 오염을 확인한 뒤" 쓰라는 대응 | Llama-Nemotron은 이미 의역을 잡는 LLM 기반 방식(Yang et al. 2023)으로 GPQA · MMLU · MMLU-Pro 오염을 지웠습니다. MegaScience의 164K는 더 넓은 13개 벤치마크 기준이라 차이가 납니다. 대응 문구에 "검사 대상 벤치마크 범위"를 함께 적어야 원문과 맞습니다 | 2505.00949 §3.1.3, 참고문헌; 2507.16812 §2.5 |
| 18(각주) | "필터 기준은 카드 기준이고 논문 본문과 대조하지 않음" | 논문 §3.1이 같은 필터(Gemini-2.0-Flash 후보 8개가 모두 틀리거나 모두 맞힌 문항 제거)와 대학 미만 수학 제거를 적습니다 | 2505.14652 §3.1 |

## References

- [1] MAmmoTH2: Scaling Instructions from the Web, arXiv:2405.03548, https://arxiv.org/html/2405.03548
- [2] SCP-116K: A High-Quality Problem-Solution Dataset and a Generalized Pipeline for Automated Extraction in the Higher Education Science Domain, arXiv:2501.15587, https://arxiv.org/html/2501.15587
- [3] NaturalReasoning: Reasoning in the Wild with 2.8M Challenging Questions, arXiv:2502.13124, https://arxiv.org/html/2502.13124
- [4] Llama-Nemotron: Efficient Reasoning Models, arXiv:2505.00949, https://arxiv.org/html/2505.00949
- [5] nvidia/Nemotron-Science-v1 dataset card, https://huggingface.co/datasets/nvidia/Nemotron-Science-v1
- [6] General-Reasoner: Advancing LLM Reasoning Across All Domains, arXiv:2505.14652, https://arxiv.org/html/2505.14652
- [7] TIGER-Lab/WebInstruct-verified dataset card, https://huggingface.co/datasets/TIGER-Lab/WebInstruct-verified
- [8] MegaScience: Pushing the Frontiers of Post-Training Datasets for Science Reasoning, arXiv:2507.16812, https://arxiv.org/html/2507.16812
- [9] Logics-STEM: Empowering LLM Reasoning via Failure-Driven Post-Training and Document Knowledge Enhancement, arXiv:2601.01562, https://arxiv.org/html/2601.01562
- [10] Golden Goose: A Simple Trick to Synthesize Unlimited RLVR Tasks from Unverifiable Internet Text, arXiv:2601.22975, https://arxiv.org/html/2601.22975
- [11] Improving Data and Reward Design for Scientific Reasoning in Large Language Models, arXiv:2602.08321, https://arxiv.org/html/2602.08321
- [12] 조사 파일: [research/03-science.md](../../research/03-science.md)
- [13] 시리즈 공통 원칙: [PRINCIPLES.md](../PRINCIPLES.md) "논문 서사" 절
