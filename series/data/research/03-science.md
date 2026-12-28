# Science / STEM 추론 post-training 데이터 조사

## 결론

과학 데이터는 수학·코드보다 정답 검증이 어려워, "질문과 정답을 어디서 얻는가"를 두고 계보가 갈렸습니다. 2024년 MAmmoTH2가 웹 문서에 이미 있는 문답을 회수하는 방식을 열었고, 2025년 상반기에는 교재·시험 자료에서 문제를 추출하는 쪽(SCP-116K)과 사전학습 문서를 역번역해 질문과 참조 답을 만드는 쪽(NaturalReasoning), GPQA형 객관식을 합성하는 쪽(Nemotron-Science)이 나란히 나왔습니다. 2025년 중반에는 RL용으로 짧은 정답만 남기고 모델 기반 verifier로 채점하는 WebInstruct-verified와, 교과서 원문을 근거로 답을 정제하는 MegaScience가 SFT·RL의 공용 원천이 됐습니다. 2026년에는 검증 가능한 문제와 서술형 문제를 나눠 서술형에 rubric을 붙이는 Dr. SCI, 검증 불가능한 서술형 문답(MegaScience 교과서 문답 등)을 9지선다 빈칸으로 바꾸는 Golden Goose, 모델의 오답 영역에 맞춰 문서를 검색해 문제를 합성하는 Logics-STEM이 나왔습니다. 2026년 하반기에는 논문 코퍼스에서 claim-evidence-derivation skeleton을 거쳐 과제를 합성하는 SPARK [27]와, 과학 문제를 프로그램 verifier가 붙은 sandbox 과제로 바꾸는 K2-Horizon [28]이 나와 질문 원천은 교과서에서 논문으로, 형식은 단일 턴 QA에서 agentic 환경으로 넓어지고 있습니다. 2026년 12월 현재 공개 recipe의 표준은 "GPQA형 합성 객관식(Nemotron-Science-v1)과 교과서·웹 추출 문답(MegaScience 계열)으로 SFT, 객관식 또는 짧은 정답 문항으로 RLVR"이며, 서술형 과학 문제의 RL은 rubric 보상으로 옮겨 가는 중입니다.

## 범위

- 넣는 것: 물리·화학·생물·공학 등 대학·올림피아드 수준 과학 추론의 SFT·RLVR 데이터, 문서·교재·논문에서 문제를 추출하거나 합성하는 연구, 과학 문항의 정답 검증·난이도 표시를 데이터 구축의 일부로 다루는 연구.
- 빼는 것: 수학 전용 데이터는 01 Math deck이, 과학 코딩(SciCode류)은 02 코드 deck이 다룹니다. 여러 도메인 혼합 비율과 순서(GURU, Webscale-RL의 도메인 혼합 측면)는 17 Mixture deck이 다룹니다. 과학 답변 verifier 모델(SCI-Verifier)과 rubric 일반론(RaR)은 14 Preference/Reward deck과 겹치므로 언급만 합니다. 생물 서열·분자 같은 비텍스트 modality와 멀티모달 과학 데이터는 뺍니다. GPQA·HLE·SuperGPQA 같은 벤치마크는 선정하지 않습니다.
- 경계: NaturalReasoning, WebInstruct-verified, Golden Goose는 과학 외 도메인도 포함하지만, 과학 데이터 recipe(MegaScience, Dr. SCI)가 직접 원천으로 쓰므로 이 deck에 둡니다.

## 차별점 축

1. **질문 원천**: 웹 문서, 교과서·시험 PDF, 논문, LLM 합성 중 어디서 질문을 얻는지입니다. 논문들은 원천의 난이도·전문성·저작권·규모를 놓고 경쟁합니다.
2. **정답 근거(grounding)**: 참조 답을 원문에서 추출하는지, 교사 모델이 새로 생성하는지입니다. 원문 근거를 남길수록 답의 신뢰도가 오르고 규모 확장은 어려워집니다.
3. **검증 가능성과 답 형식**: 객관식, 짧은 정답(수치·식), 서술형 중 무엇으로 만드는지와 그 채점기입니다. 규칙 매칭, 모델 기반 verifier, rubric 중 무엇으로 보상을 줄지 경쟁합니다.
4. **난이도 선별**: 모델 rollout 성공률이나 응답 길이로 쉬운 문제를 거르는 방식입니다. "모두 맞히는 문제를 버린다"가 공통이고 기준 모델과 임계가 다릅니다.
5. **오염 제거와 중복 제거**: GPQA·MMLU-Pro 같은 평가 문항과의 의미적 중복을 어떻게 지우는지입니다. n-gram에서 임베딩 검색과 LLM 판정으로 강화되는 흐름입니다.

## 핵심 논문 (시간순)

| # | 논문 | 연도 | arXiv ID | 갈래 | 깊게 판 축 | 앞 데이터의 한계 → 이 논문이 바꾼 것 | 규모 | vault 노트 |
|---|---|---|---|---|---|---|---|---|
| 1 | MAmmoTH2: Scaling Instructions from the Web (WebInstruct) | 2024 | 2405.03548 | SFT | 1, 2 | 지시 데이터가 사람 작성이나 GPT-4 증류에 묶임 → 사전학습 웹 코퍼스에서 자연 발생 문답을 회수·추출·정제 | 10M [1] | 없음 |
| 2 | SCP-116K | 2025 | 2501.15587 | SFT | 1, 2 | 대학 수준 과학 문제 데이터가 수학에 비해 희소 → 이질적인 교육 자료에서 문제-풀이 쌍을 자동 추출하는 일반 파이프라인 | 문제 116,756 (검증된 쌍 43,000) [2] | 없음 |
| 3 | NaturalReasoning: Reasoning in the Wild with 2.8M Challenging Questions | 2025 | 2502.13124 | SFT/RLVR | 1, 2 | 기존 추론 데이터가 수학 벤치마크 변형에 치우침 → 사전학습 문서의 추론 흔적에서 자립형 질문과 참조 답을 역번역 | 2.8M (공개 1.15M) [3][4] | `Data/Science/SFT/NaturalReasoning.md` |
| 4 | Llama-Nemotron: Efficient Reasoning Models (Nemotron-Science) | 2025 | 2505.00949 | SFT/RLVR | 1, 3 | 원문은 앞 과학 데이터의 한계를 밝히지 않음(초기 실험에서 화학 정확도가 낮았다는 동기만 있음) → 주제·하위 주제·난도를 지정해 Qwen2.5로 과학 객관식을 합성하고 DeepSeek-R1 trace를 붙여 공개, 2025-12 Nemotron-Science-v1은 GPQA 주제를 본뜬 문항에 GPT-OSS-120B trace | 708,920 (v1: 226,334) [6][29] | `Models/Nemotron/Llama-Nemotron.md` |
| 5 | General-Reasoner: Advancing LLM Reasoning Across All Domains (WebInstruct-verified) | 2025 | 2505.14652 | RLVR | 3, 4 | 과학 정답은 표현이 다양해 규칙 매칭이 실패 → 짧은 검증 가능 답만 남긴 웹 문항과 생성형 모델 verifier | 약 230K [7][8] | 없음 |
| 6 | MegaScience: Pushing the Frontiers of Post-Training Datasets for Science Reasoning (TextbookReasoning) | 2025 | 2507.16812 | SFT | 2, 5 | 공개 과학 데이터가 작고 검증 가능한 참조 답이 부족 → 교과서 12k권에서 원문 근거 문답 추출, 데이터별 선별법 비교, LLM 판정 오염 제거 | TextbookReasoning 651,840 / MegaScience 1,261.5k [9] | `Data/Science/SFT/MegaScience.md` |
| 7 | Logics-STEM: Empowering LLM Reasoning via Failure-Driven Post-Training and Document Knowledge Enhancement | 2026 | 2601.01562 | SFT/RLVR | 1, 4 | 정적 데이터는 현재 모델의 약점을 겨냥하지 못함 → 1단계 모델의 오답에 맞춰 문서를 검색하고 고난도 QA를 합성 | SFT 10M 규모 [10] | `Data/Science/SFT/Logics-STEM-Empowering-LLM-Reasoning-via-Failure-Driven-Post-Training-and-Document-Knowledge-Enhancement.md` |
| 8 | Golden Goose: A Simple Trick to Synthesize Unlimited RLVR Tasks from Unverifiable Internet Text | 2026 | 2601.22975 | RLVR | 1, 3 | 검증 가능한 데이터가 바닥나 RL 성능이 포화 → 검증 불가능한 서술형 문답(MegaScience 교과서 문답, AoPS 증명 등)과 보안 웹 텍스트를 핵심 추론 단계 9지선다 빈칸으로 변환 | GooseReason 0.7M+ [11] | 없음 |
| 9 | Improving Data and Reward Design for Scientific Reasoning in Large Language Models (Dr. SCI) | 2026 | 2602.08321 | RLVR/SFT | 3, 4 | 기존 과학 데이터에 쉬운 문제, 빠진 참조 답, 서술형 채점 불가 문제가 섞임 → 검증형/서술형 분리, rollout 기반 난이도 표시, 서술형에 rubric 부착 | 1,006,701 (413K 제거 뒤, 검증형 461K, 서술형 545K) [12] | 없음 |

[v]는 vault 노트의 수치를 옮겼다는 표시입니다.

### 논문별 상세

**1. MAmmoTH2 / WebInstruct (2024-05)**
- 차별점: "harvest 10 million naturally existing instruction data from the pre-training web corpus"를 내세웁니다 [1].
- 파이프라인: 관련 문서 회수 → 문서에서 지시-응답 쌍 추출 → 공개 LLM으로 정제 [1].
- 이후 영향: 같은 팀(TIGER-Lab)의 WebInstruct-verified(5번)가 이 웹 문항을 원본 페이지로 되짚어 검증 가능한 부분만 남기며 RL용으로 바꿨습니다 [8]. "사람이 이미 써 둔 문답을 회수한다"는 생각은 NaturalReasoning과 MegaScience까지 이어집니다.
- 선정 판단: 초록이 보고하는 성과가 MATH·GSM8K이고 과학 전용 데이터가 아니지만, 웹에 이미 있는 문답을 회수하는 방식을 처음 도입해 WebInstruct-verified·NaturalReasoning·MegaScience가 이를 따랐으므로 계보의 전환점으로 핵심 목록에 남깁니다.

**2. SCP-116K (2025-01)**
- 차별점: 수학에 비해 고등교육 수준 과학 문제 데이터가 부족하다는 점을 지적하고, 추출 파이프라인과 데이터를 함께 공개했습니다 [2]. 116,756은 품질 필터 뒤 문제 수이고(§3.5 "116,756 problems and 70,000 solutions"), GPT-4o 검증을 거친 문제-풀이 쌍은 43,000개입니다(§3.6). 초록은 116,756을 "pairs"로 적어 본문과 다릅니다.
- 원천과 필터: 학술 문서 6.69M에서 후보 4,270개를 거쳐 고품질 원천 문서 467개를 골랐고(§3.1), 불완전 추출과 외부 참조가 있는 문항을 지운 뒤 번호와 의미 유사도로 문제와 풀이를 짝지었습니다(§3.5~3.6) [2].
- 통제 비교: Qwen2.5-32B-Instruct를 STILL-2 증류 데이터로 학습할 때 CAMEL 과학 QA를 SCP-116K 1,000개로 바꾸면 GPQA-Diamond가 54.04에서 58.08이 됩니다(§4.2 Table 1) [2].
- 이후 영향: "문서에서 문제를 추출한다"는 갈래의 출발점입니다. MegaScience는 SCP-116K를 비교 기준으로 쓰면서 벤치마크 중복 약 19K건을 찾아냈고, 성능이 낮아 최종 혼합에서는 뺐습니다 [9].
- 선정 판단: 2025년 이후 recipe에 채택된 근거는 없지만, 교육 자료에서 문제를 추출하는 갈래를 처음 연 전환점이므로 핵심 목록에 남깁니다.

**3. NaturalReasoning (2025-02)**
- 차별점: 기존 벤치마크를 변형하지 않고 실제 웹 문서의 지식과 논증을 질문으로 재구성했다고 내세웁니다. STEM, 경제, 사회과학을 포함한 2.8M 질문입니다 [3].
- 파이프라인: DCLM-baseline과 FineMath 문서에서 고난도 추론 흔적 탐지 → Llama-3.3-70B-Instruct로 자립형 질문과 참조 답 역번역 → 증류, RFT, DPO, RLVR에 모두 사용 [v].
- 검증 한계: Dr. SCI는 공개된 1.15M개 중 210K개에 참조 답이 없다고 지적합니다 [12].
- 이후 영향: MegaScience 최종 혼합의 436.4K개 [9], Dr. SCI의 원천 [12]으로 쓰입니다.

**4. Nemotron-Science (Llama-Nemotron, 2025-05 → v1, 2025-12)**
- 차별점: Llama-Nemotron [5]이 공개한 Post-Training Dataset 33,011,757개 중 science가 708,920개(2.1%)입니다. 원문 §3.1.3의 과학 데이터는 Nemotron-4-340B-Instruct가 정한 분야·하위 주제로 Qwen2.5가 난도별 객관식을 만들고 변형을 불린 뒤 DeepSeek-R1이 trace를 붙였고, StackOverflow 문답도 포함하며, GPQA·MMLU·MMLU-Pro 기준 의역 오염 제거(Yang et al. 2023)를 거쳤습니다 [5]. 원문은 앞 과학 데이터의 한계를 밝히지 않습니다. 이 수치는 HF 카드 v1.1(2025-04-08) 표 기준입니다 [29]. 2025-12 공개된 Nemotron-Science-v1은 GPQA 주제·하위 주제를 본뜬 객관식 MCQA 174,155개와 화학 합성 문항 RQA 52,179개로 구성됩니다 [6].
- 파이프라인: v1 MCQA는 Nemotron-Post-Training-Dataset-v1의 STEM 부분을 시드로 GPT-OSS-120B가 GPQA형 질문과 추론 trace를 생성합니다 [6]. Nemotron 3 Nano 보고서는 과학 SFT 데이터를 시드 질문과 과학 문서에서 만들고 GPT-OSS-120B의 Python 도구 사용 추론 trace를 붙였다고 적습니다 [13].
- 검증 한계: MegaScience의 오염 제거에서 Nemotron-Science는 약 164K개가 벤치마크 의역으로 판정돼 제거됐습니다 [9]. MegaScience가 검사한 것은 708.9K 판(중복 제거 뒤 612K → 오염 제거 뒤 447.4K, Table 4)이고 v1이 아니며, 13개 벤치마크 기준이라 Llama-Nemotron 자체의 검사(GPQA·MMLU·MMLU-Pro)보다 범위가 넓습니다. GPQA형 합성은 평가 분포와 가까워 오염 관리가 핵심 위험입니다.
- 이후 영향: NVIDIA 모델 계열의 과학 데이터 표준이며, MegaScience 혼합에도 173.3K개가 들어갑니다 [9].

**5. General-Reasoner / WebInstruct-verified (2025-05)**
- 차별점: 수학·코드 밖의 도메인은 답 표현이 다양하고 데이터가 적다는 문제를 들어, 웹 크롤링으로 검증 가능한 답을 가진 질문을 모으고 규칙 기반 대신 생성형 모델 verifier를 쓴다고 내세웁니다 [7].
- 파이프라인(논문 §3.1과 데이터 카드가 같음): 질문을 원래 웹 페이지로 되짚어 사람이 쓴 답이 없는 항목 제거 → Gemini-1.5-Pro가 명확한 짧은 답을 가진 질문 선별 → Gemini-2.0-Flash로 후보 답 8개를 생성해 모두 틀린 질문과 모두 맞힌 질문 제거, 대학 미만 수학 제거 [7][8].
- 답 형식: Expression, Float, Integer, Multiple Choice, Matrix 등 11종 답 유형과 16개 분야 라벨이 붙습니다 [8].
- 이후 영향: Dr. SCI의 원천이며 [12], 과학 RLVR에서 "짧은 정답 + 모델 verifier" 구성을 대표합니다.

**6. MegaScience / TextbookReasoning (2025-07)**
- 차별점: 공개 커뮤니티가 수학·코드에 치우쳐 과학용 "open, large-scale, high-quality, verifiable" 데이터가 없다고 지적하고, 대학 교과서 12k권에서 진실한 참조 답을 추출한 650k 문항을 공개했습니다 [9].
- 파이프라인: 교과서 약 12.8k권 디지털화 → 4,096-token chunk마다 Llama3.3-70B-Instruct로 엄격 추론 문항과 일반 문항을 따로 추출(raw 945,683개) → MinHash 0.6으로 중복 제거 → DeepSeek-V3가 원문 문맥을 보며 문답 정제 → BGE 임베딩 top-5 검색과 LLM 의역 판정으로 오염 제거 [9].
- 선별: 원천마다 선별법을 달리합니다. NaturalReasoning은 무작위, Nemotron-Science는 난이도 선별(Qwen2.5-7B 응답 16개를 32B가 채점해 평균 9 초과·1 미만 제거), TextbookReasoning은 전부 유지 [9].
- 검증 한계: Dr. SCI는 MegaScience에 지나치게 쉬운 문제와 형식이 깨진 참조 답이 섞여 있다고 지적합니다 [12].
- 이후 영향: 2025년 하반기 이후 과학 SFT·RL 연구의 기본 원천이 됐고 Dr. SCI가 원천으로 흡수했습니다 [12].

**7. Logics-STEM (2026-01)**
- 차별점: 10M 규모 long CoT SFT 데이터와 실패 주도(failure-driven) 2단계 post-training을 함께 설계했다고 내세웁니다 [10].
- 파이프라인(vault 노트 기준): 공개 수학·과학 데이터와 교육 문서 합성 데이터를 모아 Qwen3-235B로 분야·교육 수준·답 유형 annotation → MinHash 중복 제거와 13-gram 오염 제거 → Qwen3-235B-Thinking 응답 증류. 2단계에서는 1단계 모델의 오답 질문을 임베딩해 내부 PDF 지식 베이스에서 관련 문서 30개를 검색하고, DeepSeek-R1이 문서마다 고난도 QA 2개를 합성합니다. 질문과 함께 만든 답과 질문만 보고 독립적으로 만든 답이 일치하면 고신뢰 샘플로 남기고, 어긋나면 응답을 더 모아 다수결로 답을 정해 hard example로 넣습니다. 최종 규모는 약 30K QA입니다(원문 §4.2.3) [10].
- 검증 한계: 오답 수집에 AIME2025·MATH500·MMLU 같은 평가 집합을 쓰므로, 평가 문항 자체가 다음 데이터의 검색 질의가 됩니다 [v]. 재현 시 평가 세트와 분리한 진단 세트가 필요합니다.
- 의미: 문서 기반 문제 추출을 "정적 수집"에서 "모델 약점에 맞춘 반복 합성"으로 바꾼 사례입니다.

**8. Golden Goose (2026-01)**
- 차별점: 기존 검증 가능 데이터로는 RL이 포화하므로(ProRL 136K 중 ProRL-1.5B-v2에 유효한 문항 약 25%), 이전 RLVR 데이터 구축이 버리던 "unverifiable" 텍스트에서 과제를 만든다고 내세웁니다 [11]. 추론 도메인 원천은 MegaScience(교과서 문답)·AoPS-Instruct·rStar-Coder의 문답 쌍이고, 원 웹 텍스트는 사이버보안 도메인에만 썼습니다(§1 각주, §2.2.1).
- 규모: 초록은 수학·프로그래밍·일반 과학을 합쳐 0.7M 이상의 과제를 만들었다고만 적고 도메인별 수는 밝히지 않습니다 [11].
- 파이프라인: 원문에서 LLM(추론 원천은 GPT-5)이 핵심 추론 단계를 찾아 가림 → 가려진 부분을 정답으로, 그럴듯한 오답 보기 8개 생성 → 9지선다 객관식으로 변환 [11].
- 결과: 포화한 ProRL-1.5B-v2를 같은 1,100 H100 시간 더 학습하면 STEM(GPQA-Diamond)이 ProRL 데이터만으로 +0.13%, GooseReason을 더하면 +3.48%입니다(§3.1.1). 초록은 1.5B와 4B-Instruct가 "15개 벤치마크 전반에서" 같은 크기 모델 중 최고 결과를 냈다고 적으며, 15개 각각에서 SOTA라는 뜻은 아닙니다 [11].
- 의미: 과학 서술 텍스트를 RL 보상으로 바꾸는 가장 값싼 경로입니다. 객관식이라 추측으로 맞힐 여지가 있다는 점은 확인이 필요한 한계입니다.

**9. Dr. SCI (2026-02)**
- 차별점: 서술형 과학 문제는 감독과 평가가 본질적으로 불안정하다는 점을 병목으로 지목하고, 데이터 구축과 보상 설계를 함께 다룹니다 [12].
- 파이프라인: WebInstruct-Verified, NaturalReasoning, MegaScience, RaR-Science를 통합하고 빈 답·깨진 답 제거, 8개 STEM 과목 배정 → 규칙 검증형과 서술형으로 분리, 중복 제거 → Qwen3-32B(non-thinking) rollout 8개의 성공률로 난이도 표시, 8회 모두 맞힌 413K개를 쉬운 문제로 제거해 최종 1,006,701문항(검증형 461K, 서술형 545K, 제거 비율 413K / 1,420K ≈ 29%) → 서술형마다 o3가 7~20개(평균 14.5개) 원자 rubric을 Essential·Important·Optional·Pitfall로 생성 [12].
- 결과: Qwen3-4B-Base로 학습한 Dr.SCI-4B-think가 GPQA-Diamond 63.2로 o1-mini(60.0)를 넘었습니다 [12].
- 공개 여부: 논문은 데이터가 "will be publicly available soon"이라고만 적습니다 [12]. 2026-12 기준 공식 공개 여부는 확인하지 못했습니다.
- 이후 영향: 2026-09 다중 교사 on-policy distillation 연구는 부록 B.1에서 학습 prompt·참조 답·서술형 rubric을 Dr. SCI collection에서 가져왔고, 그 안에 WebInstruct-Verified, NaturalReasoning, MegaScience, RaR-Science가 들어 있다고 적습니다. 공식 공개본이 없어("official release was unavailable") 공개 재현본을 썼습니다 [14]. "검증형은 규칙, 서술형은 rubric"이라는 분리는 2026년 과학 RL 데이터의 기본 설계가 됐습니다.

## 2026 최신 후보

1. **SPARK: Skeleton-Guided Reasoning Synthesis from Large-Scale Scientific Literature** (2608.30214, 2026-08): 10개 분야 논문 코퍼스를 바로 QA로 바꾸지 않고 claim-evidence-derivation skeleton을 거쳐 기전 추론·가설 반증·정량 유도·경계 보정 네 관점의 과제를 합성하고 일관성 검증으로 거른 Spark-234K를 만들었습니다 [27]. 축 1(질문 원천: 논문)과 축 2(근거)를 WildSci보다 깊게 판 하반기 대표입니다.
2. **K2-Horizon: A Frontier Fleet of Open Source Language Models** (2611.21003, 2026-11, 5.12절 AI for Science) [28]: Stack Exchange·arXiv에서 과학 문제를 "verifier가 있는 sandbox 과제"로 바꾸는 task factory를 공개 문서화했습니다. 9,220개 과제마다 참조 해답 통과, 빈 답·오답·잘린 답 probe가 0점을 받는지, reward hacking 감사, 다른 모델 검토의 세 gate를 거치고 pass@4로 난이도를 붙입니다(hard 65%). Socratic 대화 565,699개(ORD 372,831, MegaScience 192,868)도 함께 문서화했습니다 [28]. 과학 데이터가 단일 턴 QA에서 agentic 환경으로 옮겨 가는 하반기 흐름의 가장 구체적인 근거입니다.
3. **Feynman-0 Flash: First Steps Toward Scalable RL on Science Tasks** (2612.07814, 2026-12): 물리학자가 쓴 물리 연구 과제를 프로그램 테스트 보상만으로 agentic RL 했고, 물리만 학습해도 Terminal-Bench-Science 등 다른 분야로 전이된다고 보고합니다 [30]. K2-Horizon과 함께 "agentic 과학 환경" 갈래에 속합니다. 과제 수와 공개 여부는 초록에 없습니다.
4. **BioAlchemy: Distilling Biological Literature into Reasoning-Ready RL Training Data** (2604.03506, 2026-04): 기존 대규모 추론 데이터의 생물 문항이 현대 연구 주제 분포와 맞지 않음을 보이고, 생물 연구 텍스트에서 검증 가능한 문제 345K개를 뽑아 주제 분포를 맞춘 RL로 생물 벤치마크 9.12% 향상을 보고합니다 [31]. 축 1에 "주제 분포 정렬"이라는 기준을 더합니다.
5. **Who Teaches Which Token? Verifier-Gated Multi-Expert On-Policy Distillation for Scientific Reasoning** (2609.15404, 2026-09): 다중 교사 OPD에서 토큰 단위로 교사를 고릅니다 [14]. 과학 데이터가 RL에서 끝나지 않고 전문가 모델을 거쳐 증류로 소비되는 흐름을 보여 줍니다.
6. **WildSci** (2601.05567, 2026-01): 동료 심사 논문에서 9개 분야 26개 하위 분야 객관식을 합성해 RLVR에 씁니다 [17]. HF 카드는 56,841행(train 단일 split)이고, 질문 생성은 Qwen2.5-32B-Instruct가 맡았으며 Qwen2.5-1.5B/3B-Instruct를 GRPO로 학습했습니다 [32]. 논문을 원천으로 쓰는 갈래에서 SPARK의 선행 작업입니다.
7. **QuantumQA** (2604.18176, 2026-04): 결정적 solver와 의미 감사를 결합한 하이브리드 검증으로 양자역학 문항을 만들고 verification-aware reward model을 제안합니다 [18]. 분야별 solver 검증의 사례입니다.
8. **P1: Mastering Physics Olympiads with Reinforcement Learning** (2511.13612, 2025-11): RL 데이터는 올림피아드 수준 텍스트 물리 문제 5,065개(품질 관리 전 6,516개)로, 물리 올림피아드 4,126개(81%)와 대회 교재 939개(19%)입니다. 학습 보상은 SymPy·math-verify 규칙 verifier만 쓰고 모델 verifier는 검증에만 썼으며 IPhO 2025 금메달 수준을 냈습니다 [21]. "소수 고난도 문제 + 규칙 검증"의 과학 쪽 근거입니다.

## 탈락 후보

- SciInstruct (2401.07950): 자기반성 annotation으로 대학 과학 데이터를 만든 초기 작업이지만 2025년 이후 recipe에서 쓰인 근거를 찾지 못했습니다 [19].
- CHIMERA (2603.00889): 9K 소형 합성 데이터로 8개 과학 분야를 다루지만 규모와 채택 근거가 약합니다. vault: `Data/Science/SFT/CHIMERA-Compact-Synthetic-Data-for-Generalizable-LLM-Reasoning.md`.
- Webscale-RL (2510.06499): 웹 문서를 검증 가능한 QA로 바꾸는 방식이 NaturalReasoning·Golden Goose와 겹치고 도메인 범용이라 17 Mixture deck으로 넘깁니다. vault: `Data/Domain-Agnostic/RL/Webscale-RL.md`.
- GURU (2506.14965): 과학을 포함한 6개 도메인 RL 코퍼스지만 핵심 기여가 교차 도메인 분석이라 17 Mixture deck으로 넘깁니다. vault: `Data/Domain-Agnostic/RL/GURU.md`.
- SUPERNOVA (2604.08477): 자연 지시 데이터에서 RLVR 데이터를 뽑지만 목표가 STEM 밖 일반 추론입니다 [20].
- RaR (2507.17746): Rubrics as Rewards의 RaR-Science는 Dr. SCI의 원천이지만 핵심 기여가 보상 방법이라 14 Preference/Reward deck으로 넘깁니다 [22]. vault: `Verifiers/Rubric/Meta-Rubric/RaR.md`.
- SCI-Verifier (2509.24285): 과학 답 동치 판정 verifier로 데이터가 아닙니다. vault: `Verifiers/Generative-RM/Specialized-Verification/SCI-Verifier.md`.
- Expert-validated STEM QA (2608.28591, arXiv 최초 게재 2026-06-06): 전문가 241명이 만든 398문항 평가 데이터가 중심이고, 학습 효과는 비공개 2,000문항으로만 보였습니다 [16]. 전환점도 아니고 학습 데이터로 쓰이지도 않아 2026 최신 후보에서 내렸습니다.
- Rubrics as Privileged Information for Open-Ended Generation (2608.02948): rubric을 self-distillation의 특권 정보로 쓰는 방법이지만 초록의 주 실험이 HealthBench(의료 서술형)이고 과학 데이터 기여가 없습니다 [15]. 14 Preference/Reward deck으로 이동을 제안합니다.
- Agentic Adversarial QA (2602.18137): 도메인 문서 적응용 적대적 QA 생성이며 과학 일반 데이터가 아닙니다. vault: `Data/Science/SFT/Agentic-Adversarial-QA-for-Improving-Domain-Specific-LLMs.md`.

## 2026년 12월 채택 현황

- **Nemotron 3 Nano**: Nemotron-Science-v1의 선별 예제를 학습에 썼습니다 [6]. 과학 SFT trace는 GPT-OSS-120B가 Python 도구를 쓰며 생성했고, RL에는 STEM 중심 객관식 데이터 135K 과제를 Nemotron-RL-knowledge-mcqa·openqa로 공개해 NeMo Gym MCQ·OpenQA 환경에서 썼습니다 [13].
- **Nemotron-Cascade 2**: HF 카드는 과학 SFT 2,717,163개를 Nemotron-Cascade-1-SFT와 Nemotron-Science-v1의 prompt로 만들고 GPT-OSS-120B를 교사로 쓴다고 적습니다 [23]. 논문 본문은 같은 데이터를 "1.4M science SFT samples from Nemotron-Cascade"와 "1.3M samples from Nemotron-3-Nano"로 적고 Nemotron-Science-v1 이름을 쓰지 않습니다 [24]. Multi-domain RL 단계는 MCQA 55%, tool calling 30%, structured output 15%로 섞고, MCQA는 "NVIDIA Nano-v3 RL training blend"에서 왔습니다 [24].
- **Nemotron 3 Ultra**: Nemotron-RL-Science-v1 카드 미리보기에 151K행 `so_openq` split, `equivalence_llm_judge` verifier, `used_in: ultra_v3`가 보입니다 [33]. 공개일과 생성 방법은 확인하지 못했습니다.
- **OpenThoughts3 (OpenThinker3)**: 과학 질문 출처로 StackExchange-Physics와 OrganicChemistry-PDF를 고르고 QwQ-32B로 질문당 16개 응답을 만들어 과학 100K를 구성했습니다 [25].
- **Olmo 3 Think RL 7B**: 별도 과학 RL 묶음이 없고, 일반 RLVR 혼합 20,636개 안에 Multi-Subject RLVR 7,106개가 들어 있습니다. 카드는 그 원천으로 Crossing the Reward Bridge(2503.23829)를 연결합니다 [26][34].
- **UltraData-RL-2609 (OpenBMB, 2026-09)**: Knowledge 부분 11,872개를 nvidia/OpenScienceReasoning-2에서 짧은 정답형으로 바꿔 넣었습니다 [35]. OpenScienceReasoning-2는 DeepSeek-R1-0528이 생성한 객관식·서술형 문답과 trace 1,600,812개로 구성된 HF 데이터셋이며 arXiv 논문은 없습니다 [36].
- **MegaScience 혼합**: NaturalReasoning 436.4K, Nemotron-Science 173.3K, TextbookReasoning 651.8K를 섞어 1,261.5K입니다 [9].
- **Dr. SCI**: WebInstruct-Verified, NaturalReasoning, MegaScience, RaR-Science를 통합합니다 [12].

## 미확인 항목

1. SCP-116K의 분야 구성을 확인하지 못했습니다. 원천(문서 467개)과 필터는 2026-12-21 원문으로 확인했습니다.
2. (해소) WebInstruct-verified의 필터 기준은 논문 §3.1과 데이터 카드가 같습니다.
3. Nemotron-Science-v1 RQA 52,179개의 시드·생성 모델을 확인하지 못했습니다. Llama-Nemotron 과학 데이터의 합성 방법은 원문 §3.1.3으로 확인했습니다.
4. Golden Goose의 도메인별 과제 수를 확인하지 못했습니다. 초록은 수학·프로그래밍·일반 과학을 합쳐 0.7M 이상이라고만 적습니다 [11].
5. Logics-STEM의 파이프라인 세부는 vault 노트 기준이며 원문 표와 다시 대조하지 않았습니다.
6. Dr. SCI 데이터의 2026-12 기준 공식 공개 여부를 확인하지 못했습니다.
7. Nemotron-RL-Science-v1의 공개일과 생성 방법을 확인하지 못했습니다.
8. Spark-234K의 교사 모델과 SFT/RL 용도를 확인하지 못했습니다. HF 카드 조회에 실패했고 초록에는 서술이 없습니다.
9. Feynman-0 Flash의 과제 수와 공개 여부를 확인하지 못했습니다.

## References

[1] MAmmoTH2: Scaling Instructions from the Web, https://arxiv.org/abs/2405.03548
[2] SCP-116K: A High-Quality Problem-Solution Dataset and a Generalized Pipeline for Automated Extraction in the Higher Education Science Domain, https://arxiv.org/abs/2501.15587
[3] NaturalReasoning: Reasoning in the Wild with 2.8M Challenging Questions, https://arxiv.org/abs/2502.13124
[4] facebook/natural_reasoning dataset, https://huggingface.co/datasets/facebook/natural_reasoning
[5] Llama-Nemotron: Efficient Reasoning Models, https://arxiv.org/abs/2505.00949
[6] nvidia/Nemotron-Science-v1 dataset card, https://huggingface.co/datasets/nvidia/Nemotron-Science-v1
[7] General-Reasoner: Advancing LLM Reasoning Across All Domains, https://arxiv.org/abs/2505.14652
[8] TIGER-Lab/WebInstruct-verified dataset card, https://huggingface.co/datasets/TIGER-Lab/WebInstruct-verified
[9] MegaScience: Pushing the Frontiers of Post-Training Datasets for Science Reasoning, https://arxiv.org/abs/2507.16812 ; https://arxiv.org/html/2507.16812v2
[10] Logics-STEM: Empowering LLM Reasoning via Failure-Driven Post-Training and Document Knowledge Enhancement, https://arxiv.org/abs/2601.01562
[11] Golden Goose: A Simple Trick to Synthesize Unlimited RLVR Tasks from Unverifiable Internet Text, https://arxiv.org/abs/2601.22975
[12] Improving Data and Reward Design for Scientific Reasoning in Large Language Models, https://arxiv.org/abs/2602.08321 ; https://arxiv.org/html/2602.08321v2
[13] Nemotron 3 Nano: Open, Efficient Mixture-of-Experts Hybrid Mamba-Transformer Model for Agentic Reasoning, https://arxiv.org/abs/2512.20848
[14] Who Teaches Which Token? Verifier-Gated Multi-Expert On-Policy Distillation for Scientific Reasoning, https://arxiv.org/abs/2609.15404 ; https://arxiv.org/html/2609.15404v2 (부록 B.1)
[15] Rubrics as Privileged Information for Open-Ended Generation, https://arxiv.org/abs/2608.02948
[16] Expert-validated STEM QA, https://arxiv.org/abs/2608.28591
[17] WildSci: Advancing Scientific Reasoning from In-the-Wild Literature, https://arxiv.org/abs/2601.05567
[18] QuantumQA: Enhancing Scientific Reasoning via Physics-Consistent Dataset and Verification-Aware Reinforcement Learning, https://arxiv.org/abs/2604.18176
[19] SciInstruct: a Self-Reflective Instruction Annotated Dataset for Training Scientific Language Models, https://arxiv.org/abs/2401.07950
[20] SUPERNOVA: Eliciting General Reasoning in LLMs with Reinforcement Learning on Natural Instructions, https://arxiv.org/abs/2604.08477
[21] P1: Mastering Physics Olympiads with Reinforcement Learning, https://arxiv.org/abs/2511.13612 ; https://arxiv.org/html/2511.13612v1
[22] Rubrics as Rewards: Reinforcement Learning Beyond Verifiable Domains, https://arxiv.org/abs/2507.17746
[23] nvidia/Nemotron-Cascade-2-SFT-Data dataset card, https://huggingface.co/datasets/nvidia/Nemotron-Cascade-2-SFT-Data
[24] Nemotron-Cascade 2: Post-Training LLMs with Cascade RL and Multi-Domain On-Policy Distillation, https://arxiv.org/abs/2603.19220 ; https://arxiv.org/html/2603.19220v2
[25] OpenThoughts: Data Recipes for Reasoning Models, https://arxiv.org/abs/2506.04178
[26] allenai/Dolci-Think-RL-7B dataset card, https://huggingface.co/datasets/allenai/Dolci-Think-RL-7B
[27] SPARK: Skeleton-Guided Reasoning Synthesis from Large-Scale Scientific Literature, https://arxiv.org/abs/2608.30214
[28] K2-Horizon: A Frontier Fleet of Open Source Language Models (5.12절), https://arxiv.org/abs/2611.21003 ; https://arxiv.org/html/2611.21003v1
[29] nvidia/Llama-Nemotron-Post-Training-Dataset dataset card, https://huggingface.co/datasets/nvidia/Llama-Nemotron-Post-Training-Dataset
[30] Feynman-0 Flash: First Steps Toward Scalable RL on Science Tasks, https://arxiv.org/abs/2612.07814
[31] BioAlchemy: Distilling Biological Literature into Reasoning-Ready RL Training Data, https://arxiv.org/abs/2604.03506
[32] JustinTX/WildSci dataset card, https://huggingface.co/datasets/JustinTX/WildSci
[33] nvidia/Nemotron-RL-Science-v1 dataset card, https://huggingface.co/datasets/nvidia/Nemotron-RL-Science-v1
[34] Crossing the Reward Bridge: Expanding RL with Verifiable Rewards Across Diverse Domains, https://arxiv.org/abs/2503.23829
[35] openbmb/UltraData-RL-2609 dataset card, https://huggingface.co/datasets/openbmb/UltraData-RL-2609
[36] nvidia/OpenScienceReasoning-2 dataset card, https://huggingface.co/datasets/nvidia/OpenScienceReasoning-2

검증: 2026-12-21 2차 웹 조사(누락 탐색·원문 대조) 반영.
