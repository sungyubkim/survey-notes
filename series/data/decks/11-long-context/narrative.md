# Long context deck 논문 서사 표

이 문서는 11 Long context(긴 입력을 다루는 post-training 데이터) deck을 만들기 전에 [PRINCIPLES.md](../PRINCIPLES.md)의 "논문 서사" 절을 적용해 준비한 서사 표입니다. deck은 아직 없으므로 진단표 없이 서사 표, 계보 연결 설계, 통념을 뒤집은 논문, 조사 파일과 어긋난 서술, 장 구성 제안을 둡니다. 핵심 논문 10편은 [조사 파일](../../research/11-long-context.md)의 표(27~38줄)를 따랐고, 원문 확인은 2026-12-22에 arXiv HTML 본문을 직접 읽어 했습니다. 통념 후보와 "다음 ①"을 판정하려고 2026 후보 LongZero, InfMem, LongCrafter, LongForge와 배경 논문 ProLong도 원문을 읽었습니다. 조사 파일의 채택 현황 중 Nemotron 3 Ultra는 NVIDIA 기술 보고서 PDF로, GLM-5는 arXiv HTML로 다시 확인했습니다. HF 데이터셋 카드는 이번에 열지 않았고, 규모 수치는 모두 논문 본문의 표와 절로 확인했습니다. 칸마다 arXiv ID와 절·표·그림 위치를 적었고, 확인한 HTML 버전은 References에 있습니다.

결론부터 적습니다. ①②④⑤ 40칸(10편 × 4박자) 중 근거 없는 칸은 없습니다. 원문이 앞 데이터의 한계를 밝히지 않은 논문은 QwenLong-L1과 MemAgent 두 편이고, 둘 다 실제 동기(짧은 문맥 추론 RL의 성공, 길이 외삽 방식의 성능 저하)를 ①에 적었습니다. ④는 QwenLong-L1.5 한 편만 데이터 통제 비교가 없고(같은 데이터에서 RL 방법만 바꾼 비교는 있음), MemAgent는 RL 유무 통제 비교가 그림에만 있습니다. 데이터 양까지 맞춘 비교는 Context synthesis(1.6k 대 1.6k), LongPO(같은 자기 생성 데이터에서 SFT·DPO·LongPO), LoongRL(KeyChain 대 같은 양의 일반 multi-hop QA)뿐입니다. "다음 ①" 칸은 LongCite, Context synthesis, LongPO, Beyond Reward Engineering 네 곳이 근거 없음입니다. 계보도는 다섯 갈래(긴 입력 SFT, 짧은 것에서 긴 것으로, 선호·보상, 검증 가능한 long-context RL, 메모리 agent)와 화살표 12개를 제안하고, 근거가 약한 화살표 2개는 빼자고 권합니다. SFT·선호 갈래에서 RL 갈래로 넘어가는 인용 화살표는 없습니다(QwenLong-L1은 앞 데이터가 아니라 R1류 짧은 문맥 추론 RL에서 출발). 단독 장은 Context synthesis를 추천하고, MemAgent의 고정 메모리 외삽, LoongRL의 16K 학습 128K 일반화, Beyond Reward Engineering의 "보상 설계 없이 데이터로"는 조건부입니다. 사용자가 예로 든 LongPO와 QwenLong-L1은 "짧은 데이터로 긴 능력" 통념의 근거가 되지 않습니다(3절). 조사 파일에서 원문과 어긋난 서술은 10곳입니다(4절). 예상 장 수는 36장이고, 조건부 3장을 모두 받으면 39장입니다.

## 1. 서사 표

칸마다 원문 위치를 괄호에 적었습니다. 인용은 원문 그대로입니다. "다음 ①"은 계보도에서 뒤에 오는 논문이 실제로 무엇을 문제로 삼았는지이며, 연결 판정은 2절에서 합니다. 인용 여부는 각 논문 HTML의 본문과 참고문헌을 검색해 확인했습니다.

### LongAlign (arXiv 2401.18058v1)

| 박자 | 내용 | 원문 근거 |
|---|---|---|
| ① 문제 | 긴 문맥 연구는 위치 인코딩 확장과 긴 텍스트 continual training에 집중했고, 긴 사용자 지시에 맞춘 SFT 데이터와 그 구축 방법이 없었습니다. 공개된 LongAlpaca-12k는 논문과 책에서만 만든 데이터이고, 데이터와 학습 방법의 영향을 비교 분석하지 않았습니다. 64K로 context를 확장한 ChatGLM3-6B-64k에 짧은 ShareGPT만 SFT하면 LongBench-Chat이 3.73점(10점 만점)에 그쳐, context 확장만으로는 긴 과제를 풀지 못합니다 | §1 "there is an absence of long instruction-following datasets for supervised fine-tuning (SFT), and by extension the lack of methods for constructing such data", §2 "it lacks in-depth discussion and comparative analysis", §4.1 "generated based only on academic papers and books", Table 2 "LongAlign-0k", §4.2 "merely performing context extension on the base model is insufficient" |
| ② 핵심 통찰 | 9개 소스의 긴 문서마다 네 종류 과제 프롬프트(일반·요약·추론·정보 추출)로 Claude 2.1이 질문과 답을 만들게 하면 사람 없이 다양한 긴 지시 데이터를 얻고, 그 데이터의 양과 다양성이 긴 과제 성능을 결정합니다 | §3.2 "we first collect long articles and documents from 9 varied sources", "We then employ Claude 2.1", Appendix A "we employ four types of task prompts", §1 "Both the quantity and the diversity of the long instruction data significantly influence" |
| ④ 근거 | 통제 비교(같은 ChatGLM3-6B-64k, ShareGPT 혼합, packing + loss weighting, 긴 데이터만 교체): LongBench-Chat이 LongAlign 0k·5k·10k에서 3.73·5.97·6.21로 오르고, MT-Bench는 5.34·5.51·5.5로 짧은 지시 능력이 유지됩니다. 출처가 좁은 LongAlpaca-12k는 4.46입니다. 다만 LongBench 문서 QA는 LongAlpaca-12k가 조금 높습니다(Single-Doc 65.8 대 64.0). 데이터는 8k~64k 길이 약 10k건이고 10%가 중국어입니다 | §4.2 Table 2, "LongAlpaca-12k slightly outperforms LongAlign-10k on LongBench", §3.2 "yielding a total of 10k instances of supervised data, of which 10% is in Chinese" |
| ⑤ 남은 한계 | 한계 절은 과제가 QA·요약·추론에 머물고 수백 턴 대화, 장기 role-play, 긴 이력 agent 과제는 현재 LLM이 잘 못해 Self-Instruct로도 만들기 어렵다고 적습니다. 자원 한계로 64K, 10B급 모델까지만 실험했고, long context RLHF를 유망한 방향으로 남깁니다. 원문 구성에서 보이는 한계는 Claude 2.1이 쓴 답을 따로 검증하지 않는다는 점입니다 | Appendix E "it's difficult to automatically construct such data using a Self-Instruct like approach", "we do not conduct massive experiments on longer data or larger models", "exploring RLHF in long context alignment is also a promising direction", Appendix A "request Claude for its answer" |
| 다음 ① | 같은 연구실의 LongReward는 LongAlign처럼 LLM이 합성한 긴 QA는 답이 요구를 어기거나 논리 오류·지어낸 내용·누락을 담을 수 있다며 RL(DPO)로 넘어갑니다. LongCite는 LLM 합성 QA가 답의 faithfulness를 보장하지 못해 환각을 낳는다고 적습니다. Context synthesis는 LongAlign을 "instruction synthesis"의 대표로 들고, LLaMA3.1-8B에서 LongAlign 9.9k를 더하면 LongBench 평균이 19.60으로 일반 데이터만 쓴 23.35보다 낮다고 보고합니다. LongPO는 긴 문맥 정렬이 어렵다는 근거로 LongAlign을 인용합니다. 2026 후보 LongCrafter는 LongAlign식 직접 생성이 "단순하고 국소적으로 답할 수 있는 질문"을 낳는다고 적습니다 | 2410.21252 §1 "most long-context QA pairs are automatically synthesized by LLMs themselves Bai et al. (2024)", "may not fully adhere to query requirements, contain logical errors, include fabricated content, or be incomplete", 2409.02897 §5 "cannot strictly guarantee the faithfulness of the answers", 2502.15592 §4.1, Table 3, 2502.13922 §1 "(Bai et al., 2024)", 2607.06160 §1 "often producing simple and locally answerable questions" |

### LongCite (arXiv 2409.02897v3)

| 박자 | 내용 | 원문 근거 |
|---|---|---|
| ① 문제 | 긴 문맥 LLM의 답에는 근거 인용이 없어 사용자가 검증하기 어렵고, 환각과 unfaithful 생성에 취약합니다. 웹 QA의 인용 방법(RAG, 사후 인용)은 긴 문맥에서 답 품질이 떨어지거나 대기 시간이 길고, 인용 단위도 웹 페이지나 거친 chunk입니다. 긴 QA 데이터 대부분이 LLM 합성(LongAlign)이라 답의 faithfulness를 보장하지 못합니다. LongBench-Cite에서 상용 모델의 인용 F1은 LongBench-Chat·HotpotQA에서 약 0.5이고, GPT-4o의 평균 인용 길이는 220토큰(약 6문장)입니다. 답과 인용을 한 번에 생성하면 일반 QA보다 정답률이 떨어집니다(GPT-4o 정답률 비율 88%) | §1 "current long-context LLMs typically do not provide citations", "RAG often leads to compromised answer quality", §5 "most long-context QA data is automatically synthesized by LLMs themselves (Bai et al., 2024 ...), which cannot strictly guarantee the faithfulness", §2.4 "The citation F1 of proprietary LLMs on LongBench-chat and HotpotQA is only around 0.5", "the citation length of GPT-4o reaches 220", Table 3 GPT-4o 행 |
| ② 핵심 통찰 | 답과 인용을 한 번에 만들면 답 품질이 떨어지므로, 먼저 LongAlign 방식으로 QA를 만든 뒤 답 문장으로 128토큰 chunk를 검색해 chunk 단위 인용을 붙이고(coarse), 인용된 chunk 안에서 문장 범위로 좁히면(fine) 답을 바꾸지 않고 문장 단위 인용 SFT 데이터를 만들 수 있습니다 | §3.1 "Considering that generating the answer and citations in one pass might affect answer correctness, we decide to first construct long-context QA pairs and then add citations", §3 "CoF consists of four steps", Table 4 CoF 정답률 비율 100% |
| ④ 근거 | 통제 비교(같은 GLM-4-9B·Llama-3.1-8B, 같은 LongCite-45k QA 쌍, ShareGPT 76k 혼합, 인용 유무만 교체): 정답률 평균이 LongSFT-9B 65.6 대 LongCite-9B 70.4, LongSFT-8B 67.6 대 LongCite-8B 71.7입니다. 인용 F1 평균은 LongCite-8B 72.0, 9B 69.2로 GPT-4o 65.6보다 높습니다. 인용이 너무 적은 답을 거르는 단계를 빼면 LongBench-Chat 인용 F1이 63.6에서 61.2로 떨어집니다. 서론의 "16%/28% 향상"은 평균이 아니라 GovReport 한 과제의 값입니다(116%, 128%). 데이터는 GLM-4 사전학습 문서 5만 건에서 필터 후 44,600건, 최대 128K입니다 | §4.1 "we additionally train the two base models using the pure long-context QA pairs (without the task instruction and citations)", Table 3 Avg 열, Table 2, §4.2.2 Table 5 "w/o data filtering", §3.3 "resulting in 44,600 high-quality LQAC instances" |
| ⑤ 남은 한계 | 한계 절은 없습니다. 원문에 보이는 한계는 셋입니다. QA 쌍 자체는 GLM-4 Self-Instruct로 만들고 답의 정확성은 따로 검증하지 않습니다. GPT-4o 인용 채점은 인용 문장의 대명사 때문에 사람보다 낮게 나옵니다. GovReport에서는 인용 단위가 거친 상용 모델에 뒤집니다. 학습은 SFT까지입니다 | §3.3 "generate a QA pair with sentence-level citations for each document", §4.3 "GPT-4o scores are generally lower than human scores because the cited snippets often contain unclear pronouns", §4.2.1 "we observe a performance gap between LongCite models and proprietary models on GovReport" |
| 다음 ① | 같은 연구실의 LongReward는 "SFT 모델이 문맥 정보를 다 쓰지 못한다"의 근거로 LongCite를 인용하고 평가 방식도 따르지만, LongCite의 한계를 문제로 삼지는 않습니다. 2026 후보 LongCrafter는 "명시적 faithfulness 감독 부재"를 ①로 세우지만 LongCite를 인용하지 않고 LongFaith를 비교 대상으로 씁니다. LongCite ⑤를 이어받은 뒤 논문은 근거 없음입니다 | 2410.21252 §1 "inability to fully utilize the context information Liu et al. (2024a); Zhang et al. (2024)", §4.3, 2607.06160 Abstract "a lack of explicit faithfulness supervision", 본문·참고문헌 검색 |

### LongReward (arXiv 2410.21252v1)

| 박자 | 내용 | 원문 근거 |
|---|---|---|
| ① 문제 | 긴 QA SFT 데이터는 사람 주석이 어려워 대부분 LLM이 합성하고(LongAlign 등), 생성된 답은 요구를 어기거나 논리 오류·지어낸 내용·누락을 담습니다. 그래서 SFT 모델은 환각을 보이고 문맥을 다 쓰지 못합니다(LongCite 관찰). RL은 이런 행동을 줄여 왔지만 긴 문맥에서는 사람 라벨을 늘릴 수 없고 믿을 만한 긴 문맥 reward model이 없습니다. 원문은 앞 데이터의 실패를 수치로 재지 않았습니다. 문맥을 무시하는 짧은 문맥 RM의 사람 선호 일치율은 58.3%입니다 | §1 "making it challenging to guarantee the quality of data", "the generated answers may not fully adhere to query requirements, contain logical errors, include fabricated content, or be incomplete", "the unscalability of human labeling and the lack of reliable long-context reward models", §4.7 Table 7 "SRM 0.583" |
| ② 핵심 통찰 | 기성 LLM이 응답을 helpfulness·logicality·faithfulness·completeness 네 축으로 0~10점 매기되, faithfulness는 응답을 사실 문장으로 쪼개 검색한 문맥 chunk와 대조하고 completeness는 문맥 구간마다 질문 관련 정보를 먼저 뽑게 하면, 긴 문맥에서도 DPO에 쓸 믿을 만한 선호 쌍을 만들 수 있습니다 | §1 "utilizes an off-the-shelf LLM as judge to provide rewards for long-context-based model responses from four human-valued dimensions", "break the response into a list of factual statements", "extract question-relevant information from each segment of the context" |
| ④ 근거 | 통제 비교(같은 SFT checkpoint, 같은 긴 프롬프트, 프롬프트당 응답 10개, DPO 선호 신호만 교체): Llama-3.1-8B의 긴 과제 평균이 SFT 55.0, 짧은 RM 56.2, 큰 모델 대비(Contrast) 56.2, LongReward 59.9이고, GLM-4-9B는 56.6·59.9·60.5·62.1입니다. 사람이 판정한 464쌍에서 선호 일치율은 LongReward 66.2%, 짧은 RM 58.3%, LLM 쌍 비교 57.1%이고, 축 하나를 빼면 57.8~63.1%로 떨어집니다. 긴 DPO 데이터와 짧은 DPO 데이터를 섞어도 양쪽 성능이 유지됩니다 | §4.4 Table 2, §4.7 Table 7, §4.6 Table 6, §4.1 "For each prompt, we sample 10 candidate responses" |
| ⑤ 남은 한계 | 한계 절은 셋을 적습니다. GLM-4 같은 잘 정렬된 LLM이 QA 하나에 수십 번 API 호출로 채점해야 하므로 작은 긴 문맥 RM을 따로 학습하는 것을 향후 과제로 둡니다. 64K, 10B급까지만 실험했습니다. 문서 QA·요약에 집중해 평생 대화나 긴 이력 agent 과제로의 확장이 남았습니다. 사람 일치율도 66.2%에 머뭅니다. DPO 쌍 총수는 원문에 없습니다 | §6 "(1) LongReward relies on a well-aligned LLM such as GLM-4 ... and costs tens of API calls for each QA instance", "(2) ... maximum training length of 64k", "(3) ... life-long dialogues and long-history agent tasks", Table 7, §4.1 |
| 다음 ① | 핵심 10편 안에는 LongReward를 인용한 뒤 논문이 없습니다. 2026 후보 LongForge는 "LongReward는 LongAlign 파이프라인을 따른다"고 적고, LongReward처럼 합성 파이프라인 안에서 0~10점으로 품질을 판정하면 스칼라만 남아 어디가 문제인지 추적하거나 혼합에 쓸 수 없다고 지적합니다 | 2610.23167 §2 "LongReward (Zhang et al., 2025) follows the LongAlign pipeline", "All of these yield a scalar or a pass/fail decision that cannot be traced back or used for mixing" |

### LongPO (arXiv 2502.13922v3)

| 박자 | 내용 | 원문 근거 |
|---|---|---|
| ① 문제 | 긴 문맥 정렬은 두 가지로 막힙니다. 사람 주석은 길이가 늘수록 비현실적이고 덜 믿을 만하며, 강한 LLM으로 합성하면 확장성이 없고 비용이 크고, 짧은 데이터를 이어 붙이면 성능이 나쁩니다. 짧은 능력과 긴 능력의 균형도 어려워, LLaMA-3.1은 정렬 데이터의 0.1%만 긴 데이터로 씁니다. 그 결과 짧은 과제에 강한 GPT-4-128K도 ∞Bench 34.81로 훨씬 작은 LLaMA3.1-8B보다 낮고, Mistral-7B-Instruct-v0.2는 ∞Bench 13.82입니다 | §1 "Human annotation becomes impractical and less-reliable as context length increases", "synthetic data generation using advanced LLMs lacks scalability", "simply concatenating existing short-context datasets has been shown to yield unsatisfactory", "incorporate merely 0.1% long-context data", Fig. 1, Table 1 Mistral-7B(32K) 행 |
| ② 핵심 통찰 | 같은 모델도 관련 짧은 chunk만 보고 낸 응답이 긴 전체 문서를 보고 낸 응답보다 낫기 때문에, 이 둘을 chosen·rejected로 짝지은 자기 생성 선호 쌍으로 학습하고 긴 입력의 출력 분포가 짧은 입력의 출력 분포에서 멀어지지 않게 KL로 묶으면, 외부 주석 없이 짧은 문맥 정렬 능력을 긴 문맥으로 옮기면서 짧은 능력도 지킵니다 | §1 "We then designate the responses to short and long inputs as chosen and rejected responses", "we incorporate a short-to-long constraint in LongPO by applying Kullback-Leibler (KL) divergence", §3.1 "Due to the limitations of π_S in handling long contexts, y_L is likely to be of lower quality" |
| ④ 근거 | 통제 비교(같은 Mistral-7B-Instruct-v0.2, 같은 128K 자기 생성 데이터, SFT는 chosen만 사용): ∞Bench 평균이 SFT 30.03, DPO 25.56, LongPO 39.27(학습 전 13.82)이고, RULER 평균은 73.15·65.62·86.06(학습 전 66.4)입니다. MMLU는 LongPO 후 59.99로 학습 전 59.15를 유지하고, SFT·DPO는 짧은 과제에서 크게 떨어집니다(그림에만 수치, 수치표는 Table 3). headline: 512K까지 반복하면 ∞Bench 41.21입니다. 데이터는 Mistral-7B 128K·256K·512K에 다중 턴 45K·16K·2.5K, Qwen2.5-7B 128K에 32K입니다 | §5.1 Table 1, "59.99 vs 59.15 on MMLU", Fig. 3, §4.1 "we collect 45K, 16K, 2.5K multi-turn instruction-response samples" |
| ⑤ 남은 한계 | 한계 절은 없고 결론도 강점만 적습니다. 원문에 보이는 한계는 셋입니다. "짧은" 입력은 최대 32K chunk이고 지시도 그 chunk 하나에서 만들어지므로, 여러 chunk에 걸친 근거를 묶는 질문은 데이터 구성상 겨냥하지 않습니다. 정책은 128K~512K 전체 길이 입력으로 학습하므로 학습 비용은 그대로 깁니다(256K·512K는 A800 16장). Qwen2.5-7B에서는 LongBench-Chat이 5.80에서 5.75로 오르지 않습니다 | §3.3 "we randomly sample a shortened chunk C_S and prompt the π_S to generate an instruction", §4.1 "segmented into chunks of up to 32K tokens", Appendix B.3, Table 1 Qwen2.5-7B 행 |
| 다음 ① | 근거 없음. 핵심 10편과 이번에 읽은 후보(LongZero, InfMem, LongCrafter, LongForge) 중 LongPO를 인용한 논문이 없습니다 | 각 논문 본문·참고문헌 검색 |

### Context synthesis, Generalizing From Short to Long (arXiv 2502.15592v1)

| 박자 | 내용 | 원문 근거 |
|---|---|---|
| ① 문제 | 기존 긴 지시 데이터는 LLM이 긴 문서에서 질문과 답을 뽑는 "instruction synthesis"(LongAlign)입니다. 길이만 챙기고 품질·난이도·다양성을 놓치며, 합성 품질이 바로 그 긴 문서를 이해하는 LLM 능력에 묶이는 역설이 있습니다. 원 문서에 복잡하거나 모순된 방해 정보가 적어 잡음에 약합니다. LLaMA3.1-8B에 UltraChat과 함께 LongAlign 9.9k를 넣으면 LongBench 8과제 평균이 23.35에서 19.60으로 떨어지고, LongAlpaca 12k도 23.99로 거의 오르지 않습니다 | §1 "the synthesized data quality relies on an LLM that can understand the lengthy input text", "which is the problem it is tackling in the first place", §4.1 "The automatically generated instructions often lack quality guarantees", "the source passages may lack complex or contradictory information", §5.2 Table 3 LLaMA3.1-8B 행 |
| ② 핵심 통찰 | 사람이 만든 고품질 질문·답을 고정하고 LLM에게 그 질문과 답을 뒷받침하는 배경 문맥(방해 정보 포함, 약 2,000단어)을 쓰게 하면, 합성물이 입력 일부에 그쳐 질문·답 품질이 보존되고 긴 문서를 이해하는 강한 LLM 없이도 문맥과 지시가 단단히 묶인 데이터를 얻습니다 | §1 "our synthetic data only forms part of the input to the model rather like back-translation", §4.2 "this design enables control over the context", "our synthesis process avoids the paradox of relying on a strong long-context LLM", Fig. 3 |
| ④ 근거 | 통제 비교(같은 base, 같은 1.6k 지시, 같은 표본·도메인, 문맥 생성 방향만 교체): LongBench 8과제 평균이 instruction synthesis 대 context synthesis로 LLaMA3.1-8B 25.39 대 38.57, LLaMA2-7B-64k 24.66 대 33.42입니다. 문맥 없이 지시만 학습해 비교하면 instruction synthesis는 긴 문맥을 붙여도 이득이 없고, context synthesis는 이득이 있습니다(그림에만 수치). 사전 실험(NIAH)에서 1k 방해 문맥으로 학습한 모델이 32K까지 90% 이상을 유지합니다(그림에만 수치) | §5.2 Table 3 "controlled comparison", §5.1 "To ensure a fair comparison, we use the corresponding contexts from these selected samples for instruction synthesis (identical sample size and domain)", §6 Fig. 4, §3.3 "SFT3 maintains performance above 90% across all NIAH tasks, even when test lengths reach 32k" |
| ⑤ 남은 한계 | 한계 절은 평가가 문서 QA·요약에 머물고, 출발점으로 문맥 의존 지시가 필요해 큰 지시 풀에서 이를 자동으로 고르는 검증 틀이 향후 과제라고 적습니다. 다중 문서 QA에서는 사람 주석 데이터와의 격차가 남습니다. 원문 구성에서 보이는 단서는 둘입니다. 질문·답 쌍은 평가에 쓴 LongBench 8개 하위 과제의 사람 주석 학습 세트에서 뽑아 학습과 평가 과제가 같습니다. 본 실험은 합성 문맥 10개를 이어 붙인 길이로 학습했고, 사전 실험도 64K 방해 문맥 학습이 가장 좋았습니다 | Limitations "an automated verification framework would be beneficial to filter such instructions from large instruction pools", §5.2 "a performance gap persists in multi-document question-answering tasks", §4.2 "we source our instruction-answer pairs from human-annotated context-aware datasets", §5.1 footnote 11 "We set the number of concatenated contexts to ten", §3.3 "Training with Long Contexts Remains Optimal" |
| 다음 ① | 근거 없음. 핵심 10편과 이번에 읽은 후보 중 이 논문을 인용한 논문이 없습니다. 같은 "정답 먼저, 문서는 나중에" 방향의 2026 후보 LongZero도 참고문헌에 이 논문이 없습니다 | 2610.30132 본문·참고문헌 검색, 2607.06160 "Zhu et al. 2025"는 다른 논문(Chain-of-thought matters) |

### QwenLong-L1 (arXiv 2505.17667v2)

| 박자 | 내용 | 원문 근거 |
|---|---|---|
| ① 문제 | RL로 추론 능력을 키운 LRM(o1, R1, QwQ)은 짧은 입력(약 4K)에서만 이득이 확인됐고, 긴 입력(약 120K)에서 근거를 찾아 추론하는 RL은 미개척입니다. 예비 실험에서 긴 입력 RL은 짧은 입력 RL보다 보상 수렴이 늦고 출력 entropy가 크게 줄며 KL이 간헐적으로 튑니다(그림에만 수치). 원문은 앞 데이터 한계를 밝히지 않음. 동기는 짧은 문맥 추론 RL의 성공과 긴 문맥 RL의 불안정성입니다 | Abstract "These improvements have primarily been observed within the short-context reasoning tasks", §1 "its scalability to long-context scenarios (e.g., 120K tokens) ... remains unexplored", Fig. 2 "suboptimal training efficiency ... and unstable optimization process" |
| ② 핵심 통찰 | 긴 입력 RL이 불안정하므로, 짧은 길이(20K)의 R1 증류 데이터로 warm-up SFT를 하고, 입력 길이를 20K에서 60K로 단계적으로 늘리며, 앞 단계에서 정답률 0이던 어려운 문항을 다음 단계로 넘기면, 검증 가능한 DocQA 1.6K로 짧은 문맥 LRM을 긴 문맥으로 옮길 수 있습니다 | Abstract "adapts short-context LRMs to long-context scenarios via progressive context scaling", §3.2 "with 20K input length L_1 in phase I, and 60K input length L_2 in phase II", "maintain the most difficult samples with an average accuracy of zero from phase I to II" |
| ④ 근거 | 통제 비교(같은 R1-Distill-Qwen-32B, 같은 데이터 분포): 7개 DocQA 평균이 학습 전 65.6, SFT만 68.7(+3.2), SFT + DAPO 70.7(+5.1), SFT + GRPO 70.3입니다. 14B에서는 64.2 → SFT 65.0 → GRPO 68.2입니다. 같은 14B에서 긴 문맥 SFT(10K 쌍)로 시작한 RL은 67.4(+0.3)로, 짧은 SFT(5.3K)로 시작한 RL 68.2(+3.2)보다 낮습니다. 단계별 RL과 어려운 문항 재표집의 ablation은 그림에만 수치가 있습니다. RL 데이터는 1,591건(평균 11,437, 최대 59,559토큰)입니다 | §4.1 Table 4, §4.3 "further RL applied to the long-context SFT model yields marginal improvements, with only 0.3 points gains and a 67.4 final score", §4.2 Fig. 5, §3.2 Table 3 |
| ⑤ 남은 한계 | 결론의 향후 과제는 셋입니다. 자동 과학 연구·긴 영상 분석 같은 실제 과제로 환경을 넓히고, linear·sparse attention과 비동기 rollout 같은 구조·인프라를 개발하며, token 단위가 아닌 turn 단위 MDP로 긴 문맥을 순차 상호작용으로 쪼개 "무한 문맥 RL"로 가는 것입니다. 원문 수치로 보이는 한계는 데이터 규모(1.6K)와 학습 길이(60K)가 평가 최대 입력(120K)보다 짧다는 점입니다 | §5 "First, scaling real-world tasks", "Third, rethinking long-context RL paradigms, such as transitioning from token-level to turn-level markov decision process (MDP)", §3.2 Table 3, §3.3 "maximum input length of 120K" |
| 다음 ① | LoongRL은 QwenLong-L1이 "고품질 RL 데이터를 어떻게 설계하느냐"는 질문을 남겼다고 적고, 목표 길이 근처로 rollout하는 비용을 ①로 둡니다. MemAgent는 QwenLong-L1을 기준선으로 두고 "학습 길이 안에서는 괜찮지만 그 뒤로 크게 떨어진다"고 적습니다(RULER-HQA 7K 72.66 → 896K 11.72). QwenLong-L1.5는 같은 팀 후속으로 1.6K에서 14.1K로 데이터를 넓힙니다. Beyond Reward Engineering은 DocQA-RL이 규모와 다양성에서 제한적이라고 적습니다 | 2510.19363 §2 "it leaves open key questions about how to design high-quality RL training data", 2507.02259 §3.2 "QwenLong-L1 maintains reasonable performance within its training length but experiences substantial degradation afterward", Table 1, 2512.12967 §3 Table 1, 2606.18831 §2 "limited in scale and diversity" |

### MemAgent (arXiv 2507.02259v2)

| 박자 | 내용 | 원문 근거 |
|---|---|---|
| ① 문제 | 무한히 긴 문서를 성능 저하 없이 처리하는 일이 남은 과제입니다. 위치 임베딩 외삽과 continued pre-training은 아주 긴 입력에서 성능이 떨어지고 O(n²) 비용이 들며, sparse·linear attention은 처음부터 학습해야 하고, 문맥 압축은 외삽에 약하고 별도 모듈이 필요합니다. RULER-HQA에서 Qwen2.5-Instruct-14B-1M은 7K 60.16에서 896K 0.00으로, QwenLong-L1-32B는 72.66에서 11.72로 떨어집니다. 원문은 앞 데이터 한계를 밝히지 않음. 동기는 길이 외삽·효율 attention·압축 방식의 한계입니다 | Abstract "handling infinitely long documents without performance degradation during extrapolation remains the ultimate challenge", §1 "these methods often suffer from performance degradation and slow processing speed due to O(n²)", Table 1 |
| ② 핵심 통찰 | 문서를 5,000토큰 chunk로 차례로 읽으며 1,024토큰 메모리를 매번 덮어쓰게 하고, 최종 답의 정답 여부 하나로 한 문항에서 나온 모든 대화를 함께 RL(Multi-Conv DAPO)하면, 8K context로도 학습 길이 밖의 입력을 선형 비용으로 처리합니다 | §2.1 "After reading a new chunk, the model overwrites the previous memory with an updated one", §2.2 "The advantage value is derived from the conversation that contains the final answer, then uniformly applied to all conversations", §3.1 "1024 tokens for the query, 5000 tokens for the context chunk, 1024 tokens for the memory" |
| ④ 근거 | RL 유무 통제 비교(같은 backbone, 같은 workflow)는 그림에만 수치가 있습니다(RL 없는 MemAgent는 길이가 늘면 크게 떨어지고 LongBench-QA 이득이 미미하거나 음수). 표 수치(같은 Qwen2.5-14B-Instruct, 전체 입력 대 MemAgent + RL, workflow와 학습이 함께 바뀜): RULER-HQA가 전체 입력 7K 75.00 → 896K 2.34, RL-MemAgent-14B 7K 80.47 → 896K 75.78 → 3.5M 71.09입니다. 학습은 Stage I HotpotQA 기반 약 32K 토큰 합성 QA 32,768건, Stage II 최대 60K 2,560건(DocQA-RL-1.6K 혼합)입니다 | §3.3.1 Fig. 6·7 "MemAgent without reinforcement learning training ... still exhibits a substantial decline", §3.2 Table 1, Appendix A.3 "Stage I We use 32,768 synthetic QA data instances", "Stage II We use 2,560 training instances with a maximum length of 60K tokens" |
| ⑤ 남은 한계 | 한계 절은 없습니다. 원문에 보이는 한계는 둘입니다. 외삽 평가 RULER-HQA는 Stage I 학습 데이터와 같은 합성 방식이라 분포가 같습니다. 메모리가 1,024토큰으로 고정이라 담을 정보량과 중복 관리 사이에 trade-off가 있습니다 | §3.1 "RULER-HQA. This benchmark is created using the same synthetic method as in the first-stage training data", §3.3.2 "A larger memory size allows the model to store more useful information, but it also introduces challenges in memory management" |
| 다음 ① | QwenLong-L1.5는 MemAgent의 memory agent 틀을 그대로 쓰고 다음 chunk를 위한 계획(plan)을 더합니다. 다른 분포의 초장문 과제에서 MemAgent-14B는 MRCR 128K~512K 6.78, CorpusQA 1M 9.70입니다. 2026 후보 InfMem은 "수동적 메모리 갱신이 눈에 덜 띄는 연결 근거를 보존하지 못한다"를 ①로 세우고, 1M MuSiQue에서 MemAgent 35.91 대 InfMem 56.86을 보고합니다 | 2512.12967 §2.3 "we adopt the Memory Agent paradigm proposed by Yu et al. (2025a)", "incorporating an explicit planning mechanism", §5.4 Table 9, 2602.02704 Abstract "their passive memory update strategy often fails to preserve low-salience bridging evidence", §5 |

### LoongRL / KeyChain (arXiv 2510.19363v2)

| 박자 | 내용 | 원문 근거 |
|---|---|---|
| ① 문제 | 긴 문맥 추론 RL에는 검색만으로 풀리지 않을 만큼 어렵고 답을 검증할 수 있는 문항이 필요한데, 이런 데이터가 매우 드물고 답 형식이 다양해 검증도 어렵습니다. 강한 긴 문맥 성능은 보통 목표 길이 근처에서 학습해야 얻는데 128K rollout은 비용이 너무 큽니다. 긴 데이터만 학습하면 짧은 능력이 떨어집니다. QwenLong-L1은 RL 데이터를 어떻게 설계할지 열어 두었고, 기존 합성은 무관한 문서로 길이만 늘립니다. 60K까지 RL한 QwenLong-L1-32B도 LongBench v1 QA에서 R1-Distill-Qwen-32B보다 +4.6만 오릅니다 | §1 "such data is extremely scarce, and answers often take multiple valid forms", "strong long-context performance typically requires training at near-target lengths", "scaling RL rollouts ... to 128K contexts incurs prohibitive compute", §2 "leaves open key questions about how to design high-quality RL training data", "they are limited in generating high-quality, challenging training data", §4.2 "improves by just +4.6% on average" |
| ② 핵심 통찰 | 짧은 multi-hop QA를 다른 문항의 문서로 16K까지 늘리고, 진짜 질문을 UUID key-value 체인 끝에 숨기며 가짜 질문으로 가는 체인을 섞으면, 실제 QA의 정답을 유지한 채 검색만으로는 풀리지 않는 어려운 문항이 되고, 이 문항의 RL이 plan-retrieve-reason-recheck 패턴을 유도해 16K 학습이 128K로 일반화됩니다 | Abstract "transforms short multi-hop QA into high-difficulty long-context tasks by inserting UUID chains that hide the true question", §3.1 "We design two types of chains", "the plan–retrieve–reason–recheck behavior learned on short contexts (16K tokens) generalizes to much longer contexts" |
| ④ 근거 | 통제 비교(같은 Qwen2.5-7B-Instruct, 같은 RL 설정, KeyChain만 같은 양의 일반 multi-hop QA로 교체): LongBench v1 QA 5과제 평균이 학습 전 48.9, 일반 QA 66.2, KeyChain 72.4입니다. 같은 조건에서 보상 검증기만 바꾸면 F1 65.1, LLM judge 65.2, exact match 69.2, 양방향 substring exact match 72.4입니다. headline: 16K 학습으로 RULER 128K가 69.4 → 76.8(7B), NarrativeQA 32K~64K가 42.4 → 57.2입니다. 학습 길이를 바꾼 통제 비교는 없습니다 | §4.3 Table 4 "we replace it with an equal amount of regular long-context multi-hop QA data", Table 5, §4.2 Table 3 |
| ⑤ 남은 한계 | 한계 절은 없습니다. 원문에 보이는 한계는 셋입니다. seed는 HotpotQA·MuSiQue·2WikiMultiHopQA 세 Wikipedia multi-hop QA뿐이고 문항 형식이 하나(체인 추적 후 QA)입니다. 학습 길이 16K를 넘는 일반화는 다른 모델과의 비교로만 보였습니다. 재현 자료는 KeyChain 합성 코드와 "대표 표본 몇 개"만 공개한다고 적습니다. Table 3에서 Qwen2.5-7B-Instruct와 R1-Distill-Qwen-7B의 NarrativeQA 세 칸 값이 똑같아 표기 오류로 보입니다 | §3.1 "We curate a high-quality seed dataset from three real-world multi-hop QA datasets", Reproducibility statement "several representative samples of the synthesized KeyChain data", Table 3 |
| 다음 ① | Beyond Reward Engineering은 LoongRL 데이터가 "하나의 합성 과제 형식에 갇혀 있다"고 적고 KeyChain-15K를 기준선으로 씁니다. 2026 후보 LongZero는 "짧은 multi-hop QA에 방해 문서를 붙이는" 방식(LoongRL)을 외부 데이터에 기대는 예로 들고, UUID 체인을 뺀 LoongRL 파이프라인 HotpotQA를 기준선으로 씁니다 | 2606.18831 §2 "or confined to a single synthetic task format", §4.1, 2610.30132 §1 "they extend short multi-hop QA datasets with distractor documents (Wang et al., 2025a)", Appendix "without the UUID key chains of its KeyChain variant" |

### QwenLong-L1.5 (arXiv 2512.12967v1)

| 박자 | 내용 | 원문 근거 |
|---|---|---|
| ① 문제 | 긴 문맥 확장 연구는 pre-/mid-training과 구조 혁신에 집중했고, post-training에는 어려운 긴 추론 데이터를 늘리는 파이프라인, 긴 문맥에 맞춘 RL, window를 넘는 입력용 agent 구조를 갖춘 recipe가 없습니다. 32K를 넘으면 사람 주석자도 어려운 질문을 만들고 답을 다 검증하기 어렵습니다. 기존 데이터는 NIAH 검색이나 single-hop RAG에 머뭅니다. 앞선 QwenLong-L1 데이터는 1.6K건, 평균 11,441토큰, 최대 59,563토큰입니다 | §1 "A critical gap remains in the post-training stage", "our approach moves beyond generating simple 'needle-in-a-haystack' retrieval ... or single-hop RAG", §3 "human annotators struggle to both formulate challenging questions ... within contexts exceeding 32k tokens", Table 1 |
| ② 핵심 통찰 | 문서에서 지식 그래프 삼중항과 통계표를 뽑아, 여러 문서에 흩어지게 샘플링한 추론 경로로 multi-hop 질문을 만들고 SQL 실행으로 corpus 수준 수치 질문의 정답을 계산하면, 검색 위주 데이터가 주지 못하는 전역 다중 근거 추론 문항을 대량으로 만들 수 있습니다 | Abstract "deconstructing documents into atomic facts and their underlying relationships, and then programmatically composing verifiable reasoning questions", §3.2 "path nodes are deliberately distributed sparsely across multiple documents", "By executing the SQL against the aggregated tables ... deriving the Ground Truth Answers" |
| ④ 근거 | 데이터 통제 비교 없음(QwenLong-L1 데이터와 바꿔 학습한 비교가 없음). RL 방법 통제 비교(같은 Qwen3-30B-A3B-Thinking-2507, 같은 데이터): 6개 벤치 평균이 naive GRPO 67.24, 최종 71.82(학습 전 61.92)이고, 합성 데이터의 첫 단계(20K)만으로 69.59가 됩니다. 단계가 길어질수록(20K → 60K → 120K) MRCR이 76.35 → 81.53 → 82.69로 오릅니다. memory agent 틀에서는 MRCR 512K~1M 22.53, CorpusQA 4M 14.29입니다. 데이터는 82,175개 문서(약 9.2B 토큰)에서 합성 42.7K, 필터 후 14.1K입니다 | §5.5 Table 10 "outperforms the baseline trained with a naive GRPO approach (67.24)", §5.4 Table 9, §3 "we curated a final set of 14.1k high-quality training samples from an initial pool of 42.7k", §3.1 |
| ⑤ 남은 한계 | 한계 절은 넷을 적습니다. 긴 입력·긴 출력 과제(장 단위 수정, 보고서 생성)와 멀티모달은 합성 파이프라인이 다루지 않습니다. 합성 규모가 독점 모델 API 할당량과 큰 모델 서빙 비용에 묶여, 학습된 모델이 다시 데이터를 만드는 flywheel을 제안합니다. AEPO는 안정화 장치일 뿐 thinking 궤적의 token 단위 credit assignment는 풀지 못했습니다. rule + LLM judge 보상은 열린 과제에서 효과가 떨어져 rubric RM이 필요합니다. memory RL 단계는 전체 입력 성능을 71.59에서 68.53으로 떨어뜨려 모델 병합이 필요했습니다 | §7.1 "Our current data synthesis pipeline is not yet optimized for these scenarios", "constrained by practical bottlenecks, namely the API quotas of proprietary models", §7.2 "rather than a fundamental solution to the credit assignment problem", "its efficacy diminishes for more open-ended and subjective tasks", Table 10 Memory-RL 행 |
| 다음 ① | Beyond Reward Engineering은 QwenLong-L1.5를 포함한 합성 파이프라인 셋이 "과제 범위가 좁거나 비공개"라고 묶어 적지만, 어느 쪽인지 나눠 말하지 않습니다. 2026 후보 LongZero는 "실제 문서 위에 모델이 질문을 쓰는" 방식(QwenLong-L1.5)을 외부 말뭉치·강한 모델에 기대는 예로 듭니다 | 2606.18831 §1 "(Shen et al., 2025; Wang et al., 2026; Xiao et al., 2026), the resulting datasets are either narrow in task coverage or kept closed-source", 2610.30132 §1 "ask a model to write questions over real documents (Yang et al., 2025b; Shen et al., 2025; ...)" |

### Beyond Reward Engineering / UltraData-RL long-context subset (arXiv 2606.18831v2)

| 박자 | 내용 | 원문 근거 |
|---|---|---|
| ① 문제 | 최근 연구는 outcome 보상이 너무 희소하다며 근거 위치·중간 단계를 채점하는 보상 설계에 집중했고, 고품질 학습 데이터는 여전히 부족합니다. 합성 파이프라인 데이터는 과제 범위가 좁거나 비공개이고, DocQA-RL은 규모와 다양성이 작으며, LoongRL은 하나의 합성 과제 형식에 갇혀 있습니다. 같은 Qwen3-4B-Thinking-2507과 같은 GRPO 설정에서 기존 데이터로 학습하면 7개 벤치 평균이 학습 전 53.42에서 DocQA-RL-1.6K 55.08, KeyChain-15K 57.97입니다 | §1 "most existing efforts focus on reward design of long-context RL", "the resulting datasets are either narrow in task coverage or kept closed-source", §2 "Yet their training data is either limited in scale and diversity or confined to a single synthetic task format", §4.2 Table 2 |
| ② 핵심 통찰 | 긴 문맥 추론을 검색·다중 근거 종합·추론 세 능력으로 나누고, 각 능력의 실패(어휘 일치 의존, 근거 누락, 방해 문서 혼동, 긴 입력에서 추론 저하)를 겨냥한 8개 데이터셋을 섞으면, 보상 설계 없이 outcome GRPO만으로 긴 문맥 추론이 오릅니다 | Abstract "a simple yet effective data recipe alone, paired with a minimal outcome-based GRPO setup, suffices", §1 "long-context reasoning decomposes into a small set of complementary core abilities", §3.1.1~3.1.3 |
| ④ 근거 | 통제 비교(같은 base, 같은 GRPO 설정, 데이터만 교체, 데이터 양은 1.6K·약 15K·14,069건으로 다름): 7개 벤치 평균이 Qwen3-4B-Thinking-2507에서 DocQA-RL 55.08, KeyChain-15K 57.97, Beyond 60.63이고, 30B-A3B에서 64.02·64.57·68.23입니다. 같은 4B·50 step에서 세 범주 중 하나만 쓰면 추론 범주가 가장 크게(+3.46) 오르고 셋을 다 쓰면 57.58입니다. 여기에 LLM judge 과정 보상을 더하면 56.29로 떨어집니다. 64K로 학습한 4B가 LongBench v2 512K 초과 구간에서도 +2.1입니다(그림에만 수치) | §4.2 Table 2, §5.1 Table 3, §5.3 Table 4 "the average score drops from 57.58 to 56.29", §4.2 Fig. 2 |
| ⑤ 남은 한계 | 한계 절은 Qwen3 계열 30B-A3B까지만 검증했고, 모든 RL 입력을 64K 미만으로 묶었으며, 데이터 대부분이 합성이라 실제 긴 입력 분포와 다를 수 있고, agent 전이 실험은 모델 하나·벤치 둘의 예비 결과라고 적습니다. 보상도 전부 규칙은 아니어서 CrossEntity와 LongMath는 DeepSeek-V3.2 judge를 씁니다 | Limitations "Our experiments are limited to the Qwen3 family", "We constrain all RL training to inputs under 64 K tokens", "Most datasets in our mixture are synthetic", §3.2 "For CrossEntity and LongMath, we use DeepSeek-V3.2 as a judge" |
| 다음 ① | 근거 없음. 2026 후보 LongZero는 이 논문을 "학습 데이터가 결정적 요인"이라는 근거로만 인용하고 그 한계를 문제로 삼지 않습니다 | 2610.30132 §1 "These studies consistently show that training data are a decisive factor ... (Wang et al., 2025a; Xu et al., 2026; Lv et al., 2026)" |

## 2. 계보 연결 설계

### 갈래

| 갈래 | 논문(시간순) | 이 갈래가 경쟁한 것 |
|---|---|---|
| 긴 입력 SFT | LongAlign → LongCite | LLM이 긴 문서에서 만든 질문·답의 다양성과, 답이 문맥에 근거했는지를 데이터에 표시하는가 |
| 짧은 것에서 긴 것으로 | LongPO, Context synthesis | 긴 문서를 이해하는 강한 모델이나 사람 주석 없이, 짧은 입력에서 잘하는 능력이나 품질 좋은 짧은 질문·답을 긴 입력으로 옮기는가 |
| 선호·보상 | LongReward | 정답이 없는 긴 문맥 응답을 누가 어떤 기준으로 채점하는가(4축 LLM 채점) |
| 검증 가능한 long-context RL | QwenLong-L1 → LoongRL → QwenLong-L1.5 → Beyond Reward Engineering | 규칙으로 채점할 수 있으면서 검색만으로 풀리지 않는 문항을 얼마나 어렵게, 다양하게, 많이 만드는가 |
| 메모리 agent | MemAgent (→ QwenLong-L1.5 memory 단계) | 고정 window로 학습 길이를 훨씬 넘는 입력을 처리하는가 |

LongPO는 데이터 형식이 선호 쌍이지만 ①과 ②가 "짧은 문맥 능력을 긴 문맥으로 옮기기"라서 짧은 것에서 긴 것으로 갈래에 두고, 노드에 "선호 쌍" 표시를 붙입니다. LongPO와 Context synthesis는 같은 달(2025년 2월, arXiv 2502)에 나왔고 서로 인용하지 않으므로 둘 사이에 화살표를 두지 않습니다. QwenLong-L1.5는 RL 갈래에 두되 memory agent 단계가 MemAgent에서 오므로 메모리 갈래와 점선으로 잇습니다. SFT·선호 갈래에서 RL 갈래로 가는 인용 화살표는 없습니다. QwenLong-L1, LoongRL, QwenLong-L1.5 어느 것도 LongAlign·LongCite·LongReward·LongPO·Context synthesis를 인용하지 않으므로, 계보도에서 RL 갈래는 따로 시작하는 줄로 그리고 출발 노드에 외부 출처 라벨을 답니다.

### 화살표

판정 기준은 뒤 논문의 원문 ①이 앞 논문의 ⑤를 이어받는지입니다. "원문 인용"은 뒤 논문이 앞 논문을 본문에서 인용하는지입니다. 연결 7개, 부분 연결 4개, 재료(점선) 1개로 12개를 그리고, 판정이 "연결 없음"인 2개는 빼자고 권합니다.

| # | 화살표 | 판정 | 원문 인용 | 뒤 논문 ①의 실제 출처 | 제안 라벨 |
|---|---|---|---|---|---|
| 1 | LongAlign → LongCite | 연결 | 있음(§3.1 QA 생성 방법, §5) | LongCite ①의 "LLM 합성 긴 QA는 faithfulness를 보장 못함"이 LongAlign ⑤(Claude 답을 검증하지 않음)를 이어받고, QA 생성도 LongAlign 방법을 그대로 씁니다 | "합성 답에 근거 표시 없음 · faithfulness 보장 못함" |
| 2 | LongAlign → LongReward | 연결 | 있음(§1, §4.1) | LongReward ①이 LongAlign식 합성 QA의 품질 문제를 지목하고, LongAlign ⑤의 "long context RLHF는 유망한 방향"을 DPO로 받습니다. SFT 데이터도 LongAlign 방법으로 만듭니다 | "합성 답의 오류·누락 · RLHF는 향후 과제(LongAlign 한계 절)" |
| 3 | LongCite → LongReward | 부분 연결 | 있음(§1, §4.3) | LongReward ①의 "SFT 모델은 문맥을 다 쓰지 못함" 근거로 LongCite를 인용하지만, LongCite ⑤를 문제로 삼지는 않습니다. 2번과 합류로 그립니다 | "SFT 모델은 문맥 앞부분 위주로 씀(LongCite 관찰)" |
| 4 | LongAlign → Context synthesis | 연결 | 있음(§4.1, Table 3 기준선) | Context synthesis ①이 LongAlign을 instruction synthesis의 대표로 들고, 합성 품질이 긴 문서 이해 LLM에 묶이는 역설과 LLaMA3.1-8B에서의 성능 하락을 보입니다 | "문서 → 질문 합성의 역설 · LLaMA3.1-8B에서 23.35 → 19.60" |
| 5 | LongAlign → LongPO | 부분 연결 | 있음(§1) | LongPO ①은 "긴 문맥 정렬이 어렵다"의 근거로 LongAlign을 인용하지만, 주된 출처는 사람 주석 불가능과 LLaMA-3.1의 0.1% 긴 데이터(외부)입니다 | "사람 주석 비현실 · 강한 LLM 합성은 확장성 없음" |
| 6 | QwenLong-L1 → LoongRL | 연결 | 있음(§2, 기준선) | LoongRL ①이 QwenLong-L1을 "RL 데이터 설계를 열어 둔" 선행으로 지목하고, QwenLong-L1 ⑤(1.6K 데이터, 60K 학습)를 어려운 합성 데이터와 16K 학습으로 받습니다 | "RL 데이터 설계가 열린 질문 · 60K rollout 비용" |
| 7 | QwenLong-L1 → MemAgent | 부분 연결 | 있음(기준선, Stage II 데이터) | MemAgent ①은 길이 외삽·sparse attention·압축 방식(외부)에서 오고, QwenLong-L1은 "학습 길이 밖에서 무너지는" 기준선과 Stage II 데이터로 쓰입니다. QwenLong-L1 ⑤의 "turn 단위 MDP로 긴 문맥을 순차 상호작용으로" 제안과 MemAgent 착상이 같지만 MemAgent는 이를 인용하지 않습니다 | "학습 길이 밖에서 붕괴 · 896K에서 11.72(RULER-HQA)" |
| 8 | QwenLong-L1 → QwenLong-L1.5 | 연결 | 있음(§3 Table 1, §4.1) | 같은 팀 후속으로, QwenLong-L1 ⑤(실제 과제 확장)와 데이터 규모·다양성 한계를 1.6K → 14.1K, 평균 11,441 → 34,231토큰으로 받습니다. 단계적 길이 확장과 어려운 문항 재표집은 그대로 씁니다 | "1.6K · 평균 11K토큰 · NIAH·single-hop 위주" |
| 9 | MemAgent ⇢ QwenLong-L1.5 | 재료(점선) | 있음(§2.3, Table 9) | QwenLong-L1.5는 MemAgent의 memory agent 틀을 채택하고 계획을 더할 뿐, MemAgent의 한계를 ①로 세우지 않습니다 | "memory agent 틀 채택 + 다음 chunk 계획" |
| 10 | LoongRL → Beyond | 연결 | 있음(§2, 기준선) | Beyond ①의 "하나의 합성 과제 형식"이 LoongRL ⑤(seed 셋, 문항 형식 하나)와 맞고, 같은 GRPO 설정에서 KeyChain-15K 대비로 잽니다 | "하나의 합성 형식(KeyChain) · 4B 평균 57.97" |
| 11 | QwenLong-L1 → Beyond | 연결 | 있음(§2, 기준선) | Beyond ①이 DocQA-RL을 "규모와 다양성이 제한적"이라고 지목하고, QwenLong-L1 ⑤(1.6K)와 맞습니다. 10번과 합류로 그립니다 | "1.6K · 규모·다양성 제한" |
| 12 | QwenLong-L1.5 → Beyond | 부분 연결 | 있음(§1, §3.2) | Beyond는 QwenLong-L1.5를 "범위가 좁거나 비공개"인 파이프라인 셋에 묶어 들 뿐 어느 쪽인지 밝히지 않고, task-balanced sampling은 재료로 가져옵니다 | "좁거나 비공개(묶음 인용) · task 균형 표집 재사용" |
| 생략 권장 | Context synthesis → LongZero | 연결 없음 | 없음 | 조사 파일 64줄은 "정답 먼저" 방향이 LongZero로 이어진다고 쓰지만 LongZero 참고문헌에 이 논문이 없습니다. LongZero ①은 외부 말뭉치·강한 모델 의존(LoongRL, QwenLong-L1.5 등)에서 옵니다 | 화살표 대신 남은 문제 장에 "같은 발상, 인용 없음" 한 줄 |
| 생략 권장 | LoongRL → QwenLong-L1.5 | 연결 없음 | 없음 | 두 달 차이로 나왔지만 QwenLong-L1.5는 LoongRL을 인용하지 않고, ①은 QwenLong-L1 데이터 한계에서 옵니다 | 화살표 없음 |

3번과 2번, 11번과 10번은 같은 노드로 합류하는 화살표로 그립니다.

화살표가 들어오지 않는 출발 노드에는 ①의 출처 라벨을 붙입니다. LongAlign은 "긴 지시 SFT 데이터와 구축 방법 부재(외부: LongAlpaca-12k는 논문·책뿐, 탈락 후보)"입니다. QwenLong-L1은 "짧은 문맥 추론 RL(R1)의 성공, 긴 입력 RL은 미개척(외부)"입니다. MemAgent는 7번 부분 연결과 함께 "길이 외삽·sparse attention·압축은 무한 길이에서 성능 저하(외부)"를 답니다. LongPO도 5번 부분 연결과 함께 "LLaMA-3.1은 정렬 데이터의 0.1%만 긴 데이터(외부)"를 답니다.

2026 후보로 이어지는 화살표는 "남은 문제" 장에서만 씁니다. MemAgent → InfMem은 연결입니다(InfMem ①이 MemAgent의 수동적 덮어쓰기를 지목, 라벨은 "수동적 메모리 갱신이 연결 근거를 잃음 · 1M MuSiQue 35.91"). LoongRL·QwenLong-L1.5 → LongZero는 부분 연결입니다(외부 말뭉치·강한 모델 의존의 예로 묶어 인용, 라벨은 "외부 말뭉치·teacher 의존"). LongAlign·LongReward → LongForge는 부분 연결입니다(기존 SFT 데이터의 근거 폭이 문서 길이에 거의 비례하지 않는다는 측정 대상, 라벨은 "문서가 10배 길어져도 근거 사용은 약 40%만 증가").

## 3. 통념을 뒤집은 논문

### Context synthesis: 단독 장 추천

- 통념: 긴 문서에서 LLM이 뽑은 긴 지시 데이터를 많이, 다양하게 넣을수록 긴 문맥 능력이 좋아집니다. LongAlign은 같은 ChatGLM3-6B-64k에서 긴 데이터 0k → 10k로 LongBench-Chat이 3.73 → 6.21이 되는 것을 보이고 "다양한 길이의 긴 데이터를 상당량 넣어야 한다"고 적습니다(2401.18058 §4.2 "It is necessary to incorporate a substantial amount of long data covering various lengths during SFT").
- 반례와 조건: 같은 LLaMA3.1-8B, 같은 1.6k 지시, 같은 표본·도메인에서 문서 → 질문 합성은 LongBench 평균 25.39, 질문 → 문서 합성은 38.57입니다(2502.15592 Table 3). 같은 표에서 LongAlign 9.9k를 더하면 19.60으로 일반 데이터만 쓴 23.35보다 낮습니다. 문맥 없이 지시만 학습한 비교에서 문서 → 질문 합성 데이터는 긴 문맥을 붙여도 이득이 없습니다(§6 Fig. 4, 그림에만 수치). 배경 논문 ProLong도 짧은 UltraChat만으로 SFT하는 쪽이 낫고 합성 긴 데이터를 1%만 섞어도 성능이 떨어진다고 보고합니다(2410.02660 §5 "adding even as little as 1% synthetic data hurts the performance in our setting").
- 단서: LongAlign의 결과는 ChatGLM3-6B-64k, Context synthesis의 결과는 LLaMA3.1-8B라서 두 논문의 숫자를 한 축에 놓으면 안 됩니다. Context synthesis의 질문·답은 평가와 같은 LongBench 8개 하위 과제의 사람 주석 학습 세트에서 왔고, 본 실험은 합성 문맥 10개를 이어 붙인 길이로 학습했습니다(§5.1 footnote 11). 그래서 이 장의 주장은 "짧은 데이터로 충분하다"가 아니라 "길이보다 지시 품질과 문맥 결합이 먼저다"로 씁니다. "짧은 문맥 학습도 길게 일반화"는 사전 실험(NIAH, 그림에만 수치)과 §6 그림의 근거만 있고, 논문 스스로 "긴 문맥 학습이 여전히 최적"이라고 적습니다(§3.3).
- 제안 제목: "통념: 긴 문서에서 뽑은 긴 SFT 데이터가 많을수록 좋다 → Context synthesis: 같은 1.6k에서 문서→질문 25.39, 질문→문서 38.57 (LLaMA3.1-8B)"

### MemAgent, 고정 크기 메모리로 학습 길이 밖 일반화: 조건부

- 통념: 더 긴 입력을 처리하려면 context window를 늘리고 그 길이 근처에서 학습해야 합니다. MemAgent 서론은 길이 외삽과 continued pre-training이 아주 긴 입력에서 성능이 떨어진다고 적습니다(2507.02259 §1).
- 원문 확인: window 8K(메모리 1,024토큰), 학습 입력 최대 60K인 RL-MemAgent-14B가 RULER-HQA에서 7K 80.47, 896K 75.78, 3.5M 71.09입니다. 같은 표에서 1M window인 Qwen2.5-Instruct-14B-1M은 896K에서 0.00, QwenLong-L1-32B는 11.72입니다(Table 1). 512K NIAH는 95% 이상입니다(Abstract).
- 조건부로 둔 이유: 외삽 평가 RULER-HQA는 Stage I 학습 데이터와 같은 합성 방식이라 분포가 같습니다(§3.1). 다른 분포의 초장문 과제에서는 MemAgent-14B가 MRCR 128K~512K 6.78, CorpusQA 1M 9.70으로 약하고(2512.12967 Table 9), 2026 후보 InfMem은 1M multi-hop에서 정보 손실을 보고합니다(2602.02704 §5). RL 유무 통제 비교도 그림에만 있습니다(Fig. 6·7).
- 받는 조건: 단독 장을 둔다면 제목 범위를 "같은 분포 합성 QA에서"로 한정하고, QwenLong-L1.5 Table 9 수치를 같은 화면에 둡니다. 받지 않으면 MemAgent 구축 장 ④에 Table 1을 두고 ⑤에 분포 단서를 둡니다.
- 제안 제목: "통념: 긴 입력은 긴 window로 → MemAgent: 8K window, 60K 학습으로 3.5M RULER-HQA 71.09 (같은 분포 합성 QA)"

### LoongRL, 16K 학습이 128K로 일반화: 조건부

- 통념: 강한 긴 문맥 성능은 목표 길이 근처에서 학습해야 얻습니다. LoongRL 서론이 이 통념을 직접 적습니다(2510.19363 §1 "strong long-context performance typically requires training at near-target lengths (Liu et al., 2024; Li et al., 2025)").
- 원문 확인: 16K로만 RL한 LoongRL-7B가 RULER 128K 69.4 → 76.8, NarrativeQA 32K~64K 42.4 → 57.2이고, 60K로 학습한 QwenLong-L1-32B(RULER 128K 70.2)보다 높습니다(Table 3). KeyChain을 같은 양의 일반 QA로 바꾸면 LongBench v1 QA 평균이 72.4에서 66.2로 떨어져, 일반화의 원인을 데이터 난이도로 돌립니다(Table 4).
- 조건부로 둔 이유: 학습 길이만 바꾼 통제 비교가 없고, base(Qwen2.5-7B/14B-Instruct)가 이미 128K window를 갖습니다(§3.2.2). 같은 RL 갈래의 QwenLong-L1.5는 반대 방향 근거를 냅니다. 입력 길이를 20K → 60K → 120K로 늘린 단계마다 MRCR이 76.35 → 81.53 → 82.69로 올라, 전역 집계 과제에는 더 긴 학습이 필요하다고 적습니다(2512.12967 Table 10, §5.5 "This distinction highlights the necessity of our progressive length extension strategy"). 사용자가 예로 든 QwenLong-L1은 이 통념의 근거가 아닙니다. QwenLong-L1은 20K → 60K로 길이를 늘리는 curriculum을 쓰고, 학습 길이 밖에서는 무너진다는 기준선 결과가 MemAgent에 있습니다(2507.02259 §3.2).
- 받는 조건: 단독 장을 둔다면 LoongRL 구축 장 바로 뒤에 "16K로 충분한 과제(multi-hop QA, 검색)와 더 긴 학습이 필요한 과제(MRCR, CorpusQA)"를 대비하는 장으로 두고 QwenLong-L1.5 Table 10을 함께 둡니다. 받지 않으면 LoongRL ④에 Table 3을 두고 ⑤에 "학습 길이 통제 비교 없음"을 둡니다.
- 제안 제목: "통념: 목표 길이 근처에서 학습해야 한다 → LoongRL: 16K KeyChain RL로 RULER 128K 69.4 → 76.8 (Qwen2.5-7B, 길이 통제 비교 없음)"

### Beyond Reward Engineering, 보상 설계 없이 데이터로: 조건부

- 통념: outcome 보상은 긴 입력에서 너무 희소하므로 근거 위치·중간 단계를 채점하는 보상을 더해야 합니다. 원문은 최근 연구 대부분이 이 방향이라고 적습니다(2606.18831 §1 "most existing efforts focus on reward design of long-context RL").
- 원문 확인: 같은 Qwen3-4B-Thinking-2507, 같은 8개 데이터 혼합, 50 step에서 LLM judge 과정 보상을 더하면 평균이 57.58에서 56.29로 떨어집니다(Table 4). outcome 보상만으로 4B·8B·30B-A3B 평균이 +7.2·+3.2·+6.4 오르고 기존 데이터(DocQA-RL, KeyChain-15K)보다 높습니다(Table 2).
- 조건부로 둔 이유: 비교한 과정 보상은 근거 주석 없는 일반 judge이고, 원문 스스로 근거 주석에 묶인 보상보다 잡음이 많다고 적습니다(§5.3 "yielding a noisier reward signal than evidence-anchored alternatives"). 그래서 통념이 겨냥한 근거 기반 보상을 반박한 것은 아닙니다. 모델 하나, 50 step 결과이고, 기존 데이터와의 비교도 데이터 양이 다릅니다.
- 받는 조건: 단독 장을 둔다면 제목에 "근거 주석 없는 과정 보상"을 명시합니다. 받지 않으면 Beyond 구축 장 ④에 Table 4 한 줄을 둡니다.
- 제안 제목: "통념: 긴 문맥 RL은 보상 설계가 열쇠 → Beyond: 같은 4B에서 judge 과정 보상을 더하면 57.58 → 56.29, 데이터 혼합만으로 +7.2"

### 후보에서 뺀 것

- LongPO는 "짧은 데이터로 긴 능력" 통념의 근거가 아닙니다. 선호 쌍의 chosen만 짧은 chunk(최대 32K)에서 만들고, 정책은 128K~512K 전체 길이 입력으로 학습합니다(2502.13922 §3.3, §4.1, Appendix B.3). LongPO가 뒤집은 것은 "긴 문맥 정렬에는 긴 문맥 주석이 필요하다"이고, 이것은 LongPO 구축 장 ②④에 둡니다. 같은 데이터에서 SFT·DPO·LongPO를 비교한 통제 근거(∞Bench 30.03·25.56·39.27)가 강하므로 장 안에서 충분히 보입니다.
- QwenLong-L1의 "긴 문맥 SFT 뒤 RL보다 짧은 SFT 뒤 RL이 낫다"(67.4 대 68.2, 2505.17667 §4.3)는 14B 한 설정의 0.8점 차이이고 수치가 본문 문장에만 있습니다. QwenLong-L1 구축 장 ④에 한 줄 둡니다.
- LongReward의 "긴 문맥 DPO가 짧은 지시 능력도 올린다"(2410.21252 §4.5)는 부수 결과이고 주 무대가 14 Preference/Reward deck입니다.
- LongCite의 "인용을 붙여 SFT하면 정답률도 오른다"(65.6 → 70.4)는 통제 비교가 있지만 통념으로 세울 만한 반대 주장이 원문에 없습니다(원문은 in-context 인용 생성이 정답률을 떨어뜨린다는 자기 관찰과 대비할 뿐). LongCite 구축 장 ④에 둡니다.

## 4. 조사 파일과 어긋난 서술

[조사 파일](../../research/11-long-context.md)의 줄 번호 기준입니다. 원문과 다른 서술 9곳, 원문 본문에 있는데 미확인으로 둔 서술 1곳으로 모두 10곳입니다. 2차 조사 때 고친 LongPO와 Nemotron 3 Ultra 서술은 원문과 맞습니다(아래 끝 문단).

원문과 다른 서술:

1. 35줄, 80줄: MemAgent를 "32K 학습 문서", "32K 학습으로 3.5M 토큰 QA까지 외삽"으로 적습니다. 조사 파일이 인용한 v2는 두 단계 학습입니다. Stage I은 약 32K 토큰 합성 QA 32,768건, Stage II는 DocQA-RL-1.6K를 섞은 최대 60K 2,560건이고, 본문은 "60K 길이로 학습"이라고 적습니다(2507.02259 Appendix A.3, §1 "trained on 60K length documents", §5). 80줄의 "학습 데이터는 ... 32,768건"은 Stage I만의 수치입니다.
2. 81줄: "3.5M 토큰 QA에서 성능 손실 5% 미만, 512K RULER 95% 이상"이라 적습니다. v2 초록은 3.5M에서 "less than 10%", 512K는 "NIAH"에서 95% 이상이고, "5% 미만"은 512K NIAH에 대한 본문 서술입니다(2507.02259 Abstract, §3.2 "a minimal performance loss of less than 5% at 512K"). Table 1 기준 RL-MemAgent-14B는 7K 80.47에서 3.5M 71.09입니다.
3. 5줄: "2025년 하반기부터 ... (DocQA-RL-1.6K, KeyChain, QwenLong-L1.5)"라 적습니다. DocQA-RL-1.6K를 낸 QwenLong-L1은 arXiv 2505.17667(2025년 5월)로 상반기입니다.
4. 64줄: Context synthesis의 "정답을 먼저, 문서는 나중에" 방향이 "2026년 LongZero의 명세 우선 합성으로 이어집니다"라 적습니다. LongZero 본문과 참고문헌에 이 논문이 없습니다(2610.30132 검색). 같은 발상의 병행 연구로 쓰고 계보도에 인용 화살표를 그리지 않습니다.
5. 88줄: "KeyChain 합성은 2606.18831의 8개 데이터셋 중 하나로 그대로 편입"이라 적습니다. Beyond는 LoongRL 파이프라인을 따르되 HotpotQA 등이 아니라 MultiQuery와 같은 사전학습 말뭉치에서 QA를 새로 만들어 654건을 다시 구성했습니다(2606.18831 §3.1.2 "We generate QA pairs from the same corpus as MultiQuery", Table 1). 125줄의 "다시 만들어 포함"이 맞습니다.
6. 88줄: "LongZero도 비교 대상으로 씁니다"라 적습니다. LongZero의 기준선은 LoongRL 파이프라인으로 방해 문서를 붙인 HotpotQA 5,120문항이고 UUID 체인은 뺐습니다(2610.30132 Appendix "without the UUID key chains of its KeyChain variant"). KeyChain 자체를 비교한 것이 아닙니다.
7. 99줄: Beyond의 "모든 과제가 규칙 채점 가능한 정답을 갖도록 설계"라 적습니다. 원문은 대부분 단어 단위 recall 보상을 쓰고, CrossEntity와 LongMath는 recall 보상이 해킹되거나 동치 수치를 인정하지 못해 DeepSeek-V3.2 judge를 씁니다(2606.18831 §3.2 Reward design). LongMath 문항도 LLM이 재작성하고 다른 LLM이 검증합니다(§3.1.3).
8. 92~93줄: QwenLong-L1.5를 "문서를 atomic fact와 관계로 분해", "질문이 사실 조합으로 만들어지므로 정답이 구성 단계에서 확정"이라 적습니다. "atomic fact"는 초록의 표현이고 본문의 방법은 셋입니다. KG 삼중항 경로로 LLM이 multi-hop 질문을 생성하는 방법, 통계표를 모아 SQL 실행으로 정답을 계산하는 방법, proposer·solver·verifier agent가 질문을 진화시키는 MASE입니다(2512.12967 §3.2). 정답이 구성 단계에서 확정되는 것은 SQL 방법뿐이고, MASE는 verifier agent의 의미 동치 판정에 기댑니다. 보상도 규칙(포함 여부)이 실패하면 gpt-oss-120b judge를 씁니다(§5.1).
9. 52줄: "LongCrafter가 ... 'faithfulness supervision 부재'를 진단하는데, LongCite는 그 축의 직접 선행 데이터"라 적습니다. LongCrafter는 LongCite를 인용하지 않고 faithfulness 비교 대상으로 LongFaith를 씁니다(2607.06160 본문·참고문헌 검색, Table 1·2). 같은 축이라는 서술은 맞지만 "직접 선행"이라는 계보 서술은 인용 근거가 없습니다.

원문 본문에 있는데 미확인으로 둔 서술:

10. 50~51줄, 137줄(미확인 4): LongCite의 파이프라인 세부와 필터를 미확인으로 둡니다. 원문 §3.1이 네 단계를 적습니다. LongAlign 방법으로 QA를 만들고, 답 문장마다 128토큰 chunk를 검색해 chunk 단위 인용을 붙이고, 인용 chunk를 앞뒤로 넓혀 문장 범위 인용을 뽑고, 답 문장의 20% 미만만 인용된 사례를 버립니다(2409.02897 §3.1 "we discard the instance if less than 20% of the statements in the answer have citations"). GLM-4 사전학습 문서 5만 건에서 44,600건이 남습니다(§3.3).

원문과 다르지는 않지만 deck에서 보완할 곳도 적습니다. 68줄의 LongPO "입력을 압축하지 않습니다"는 방법 절(최대 32K chunk 발췌)과 맞지만 초록은 "compressed short-context counterparts"라고 써서, deck에는 "압축이 아니라 chunk 발췌(초록 표현과 다름)"로 각주를 둡니다(2502.13922 Abstract, §3.3). 68줄의 "Mistral-7B-Instruct-v0.2를 128K에서 512K로 확장"은 초록 문구를 따른 것이고, 원 모델 window는 32K입니다(Table 1 "Mistral-7B 32K"). 62~63줄의 Context synthesis는 질문·답 쌍이 평가와 같은 LongBench 하위 과제의 사람 주석 학습 세트에서 왔다는 점과, "사람 주석 데이터에 근접"이 단일 문서 QA·요약에 한하고 다중 문서 QA는 격차가 남는다는 점을 deck에 함께 씁니다(2502.15592 §4.2, §5.2). 7줄의 "ProLong의 관찰이 그 배경"은 조사 파일의 해석이고 인과를 밝힌 원문은 없습니다. 86줄과 134줄의 KeyChain-15K 공개 위치는 Beyond가 "open-sourced LoongRL training data"라고 쓰지만 LoongRL 원문은 합성 코드와 대표 표본 몇 개만 공개한다고 적어, 미확인 상태로 두는 것이 맞습니다(2606.18831 §4.1, 2510.19363 Reproducibility statement). QwenLong-L1 Table 4는 14B SFT 향상을 +0.8로 적고 본문은 0.4로 적어 deck에는 표 값을 씁니다. LongCite 서론의 "16%/28% 향상"은 GovReport 한 과제의 값이라 deck에는 평균(65.6 → 70.4)을 씁니다. LoongRL Table 3의 7B 두 행 NarrativeQA 값이 같아 각주가 필요합니다. MemAgent의 ICLR 2026 Oral은 arXiv 초록 페이지 comments에서 확인했고, LoongRL의 ICLR 2026 Oral과 InfMem의 COLM 2026 채택은 이번에 확인하지 않았습니다.

LongPO 재확인: 33줄과 66~70줄의 규모(Mistral-7B 128K·256K·512K에 45K·16K·2.5K, Qwen2.5-7B 128K에 32K), 최대 32K chunk와 문서당 최대 4개, chosen은 짧은 chunk 응답·rejected는 긴 원문 응답, short-to-long KL은 원문과 맞습니다(2502.13922 §3.3, §4.1). Nemotron 3 Ultra 재확인: 127줄의 LC-Phase(1M 92%·4K 8%, 33B 토큰, 긴 데이터 46%에 "long-context SFT-style data" 추가, RULER형 데이터 미사용), SFT 2단계 515,000토큰 packing과 512K long-context SFT 데이터(multi-document reasoning, sequential scanning, synthetic table 질의), 통합 RLVR 환경의 long-context QA는 기술 보고서 §2.5, §3.1, §3.1.1, §3.2와 맞고, 건수는 보고서에 없습니다. 128줄의 GLM-5 General Chat의 "long-context interactions"도 2602.15763 §3.1과 맞습니다.

## 5. 장 구성 제안

논문 장은 시간순이고, 계보도의 갈래 색으로 구분합니다. 각 논문의 첫 장(변화 장)에 ①②, 마지막 장(구축 장)에 ④⑤를 둡니다. 구축 장 제목은 "막힌 점 → 바꾼 것 → 통제 비교 결과"로 씁니다.

| 순서 | 장 | 화면에 둘 핵심 |
|---|---|---|
| 1 | 표지 | |
| 2 | 결론 | 2024 LLM이 긴 문서에서 뽑은 SFT·인용·4축 채점 DPO → 2025 상반기 짧은 것에서 긴 것으로(질문→문서 합성, 짧은 chunk 선호) → 2025 검증 가능한 긴 입력 RL(DocQA, KeyChain, KG·SQL 합성)과 고정 메모리 agent → 2026 다과제 데이터 혼합. SFT·선호 갈래와 RL 갈래 사이에 인용 화살표가 없다는 점 |
| 3~5 | 동기 3장 | 어려움마다 한 장: 긴 입력 데이터를 누가 만드나(사람 주석 불가 → LongAlign, Context synthesis, LongPO, QwenLong-L1.5), 답이 문맥에 근거했는지 어떻게 아나(→ LongCite, LongReward, LoongRL 검증기), 학습 길이보다 긴 입력을 어떻게 다루나(→ LoongRL, MemAgent, QwenLong-L1.5 memory) |
| 6 | 계보도 | 2절의 다섯 갈래와 화살표, 출발 노드 출처 라벨(LongAlign, QwenLong-L1, MemAgent, LongPO), LongPO 노드 "선호 쌍" 표시 |
| 7~8 | 차별점 축 2장 | 데이터 쪽(근거 분포, 합성 방향, 과제 다양성, 근거 인용), 학습 쪽(검증 가능성, 난이도 조절, 학습 길이 대비 일반화) |
| 9 | LongAlign 변화 장 | 긴 지시 데이터 부재 → 9개 소스 × 4종 과제 프롬프트 × Claude 2.1, packing loss weighting |
| 10 | LongAlign 구축 장 | "긴 지시 데이터가 없음 → Self-Instruct 10k → 0k·5k·10k에서 LongBench-Chat 3.73·5.97·6.21(같은 ChatGLM3-6B-64k)" · 답 검증 없음, RLHF는 향후 과제 |
| 11 | LongCite 변화 장 | 인용 없는 답, 거친 인용 → 답 먼저 생성 후 chunk 인용 → 문장 인용(CoF) |
| 12 | LongCite 구축 장 | "합성 답의 faithfulness 미보장 → 문장 인용 44,600건 → 같은 QA 쌍에서 인용 유무로 정답률 65.6 → 70.4(GLM-4-9B)" · 한계 절 없음, QA 자체는 미검증 |
| 13 | LongReward 변화 장 | 사람 라벨 불가·긴 문맥 RM 없음 → 4축 LLM 채점(사실 분해 대조, 구간별 정보 추출) |
| 14 | LongReward 구축 장 | "합성 SFT 답의 오류·누락 → 4축 채점 선호 쌍 DPO → 같은 SFT에서 평균 55.0 → 59.9(짧은 RM 56.2)" · QA당 수십 번 API 호출, 사람 일치 66.2% |
| 15 | LongPO 변화 장 | 사람 주석·강한 LLM 합성 불가 → 짧은 chunk 응답(chosen) 대 긴 원문 응답(rejected) + short-to-long KL. "짧은 입력 학습이 아님"을 화면에 명시 |
| 16 | LongPO 구축 장 | "긴 문맥 주석 없음 → 자기 생성 선호 쌍 → 같은 데이터에서 ∞Bench SFT 30.03, DPO 25.56, LongPO 39.27" · 지시는 chunk 하나에서, 정책은 전체 길이로 학습 |
| 17 | Context synthesis 변화 장 | 문서 → 질문 합성의 역설 → 사람 질문·답 고정, 질문 → 문서 합성(방해 정보 포함) |
| 18 | Context synthesis 구축 장 | "합성 품질이 긴 문서 이해 LLM에 묶임 → 1.6k 문맥 합성 → 같은 1.6k에서 25.39 대 38.57(LLaMA3.1-8B)" · 같은 과제의 사람 주석 학습 세트, 다중 문서 QA 격차 |
| 19 | Context synthesis 단독 장 | 3절 제목. LongAlign 0k → 10k 결과와 LLaMA3.1-8B 19.60을 나란히, base가 다르다는 단서, ProLong의 "짧은 SFT만으로" 한 줄 |
| 20 | QwenLong-L1 변화 장 | 짧은 입력 추론 RL의 성공, 긴 입력 RL의 entropy 감소·KL 튐 → warm-up SFT + 20K → 60K 단계 RL + 어려운 문항 재표집 |
| 21 | QwenLong-L1 구축 장 | "긴 입력 RL 미개척 → DocQA-RL 1,591건 단계 RL → 같은 32B에서 SFT 68.7, SFT + DAPO 70.7" · 1.6K, 60K 학습, turn 단위 MDP 제안 |
| 22 | MemAgent 변화 장 | 길이 외삽·sparse·압축의 한계 → 5,000토큰 chunk 읽기 + 1,024토큰 메모리 덮어쓰기 + Multi-Conv DAPO |
| 23 | MemAgent 구축 장 | "무한 길이에서 성능 저하 → 8K window 메모리 agent RL → 같은 Qwen2.5-14B에서 896K 2.34 대 75.78(RULER-HQA)" · RL 유무 비교는 그림에만, 평가가 학습과 같은 분포 |
| 24 | LoongRL 변화 장 | 어려운 검증형 데이터 부재, 128K rollout 비용 → 방해 문서 16K + UUID 체인으로 진짜 질문 숨기기 |
| 25 | LoongRL 구축 장 | "RL 데이터 설계가 열린 질문 → KeyChain 7,500건 포함 약 21K 혼합 → 같은 양 일반 QA 66.2 대 72.4(Qwen2.5-7B)" · seed 셋, 형식 하나, 길이 통제 비교 없음 |
| 26 | QwenLong-L1.5 변화 장 | 1.6K·NIAH·single-hop 위주 → KG 경로·SQL 표·MASE 세 합성 방법, 20K → 60K → 120K 단계, memory agent 병합 |
| 27 | QwenLong-L1.5 합성 장 | 세 합성 방법의 정답 출처 차이(SQL 실행은 구성 단계 확정, MASE는 verifier agent), 82,175문서 → 42.7K → 14.1K, task 균형 표집 |
| 28 | QwenLong-L1.5 구축 장 | "검색 위주 데이터 → 전역 다중 근거 합성 14.1K → 데이터 통제 비교 없음, 같은 데이터에서 naive GRPO 67.24 대 71.82" · 긴 출력 미포함, 합성 비용, memory RL의 전체 입력 성능 저하 |
| 29 | Beyond 변화 장 | 보상 설계 집중·단일 과제 데이터 → 검색·다중 근거·추론 세 범주 8개 데이터셋 |
| 30 | Beyond 구축 장 | "데이터가 좁거나 비공개 → 14,069건 혼합 + outcome GRPO → 같은 4B에서 DocQA 55.08, KeyChain-15K 57.97, Beyond 60.63" · Qwen3만, 64K 미만, 데이터 양이 다른 비교 |
| 31~32 | 요약표 2장 | 갈래별로 나눠 10행(데이터, 연도, 갈래, 질문 출처, 정답 검증 방식, 학습 방식, 학습 길이, 규모) |
| 33 | 2026년 12월 채택 현황 | 조사 파일 124~130줄(DocQA-RL-1.6K, UltraData-RL long-context subset, QwenLong-L1.5 공개, Nemotron 3 Ultra의 512K SFT와 long-context QA RLVR, GLM-5 General Chat) |
| 34~35 | 남은 문제 2장 | 2026 후보 6편(LongZero, InfMem, LongCrafter, LongForge, LongTraceRL, LongR)을 ①② 한 줄씩. MemAgent ⑤에서 InfMem으로, LoongRL·QwenLong-L1.5 ⑤(외부 말뭉치 의존)에서 LongZero로, LongAlign·LongReward에서 LongForge로 이어 붙임. Context synthesis와 LongZero는 "같은 발상, 인용 없음". LongTraceRL과 LongR은 이번에 원문을 읽지 않았으므로 deck 제작 전에 ①② 원문 확인이 필요함 |
| 36 | 마무리 | |

예상 장 수는 36장입니다. 논문 장은 10편 × 2장에 QwenLong-L1.5 합성 장 1장을 더한 21장이고, 단독 장 1장(Context synthesis)이 더해집니다. 조건부 단독 장을 받으면 MemAgent 장이 MemAgent 구축 장 뒤에, "16K로 충분한 과제와 아닌 과제" 장이 LoongRL 구축 장 뒤에, "보상 설계 없이 데이터로" 장이 Beyond 구축 장 뒤에 들어가 39장이 됩니다.

## References

- [1] LongAlign: A Recipe for Long Context Alignment of Large Language Models, arXiv:2401.18058 (v1), https://arxiv.org/html/2401.18058
- [2] LongCite: Enabling LLMs to Generate Fine-grained Citations in Long-Context QA, arXiv:2409.02897 (v3), https://arxiv.org/html/2409.02897
- [3] LongReward: Improving Long-context Large Language Models with AI Feedback, arXiv:2410.21252 (v1), https://arxiv.org/html/2410.21252
- [4] LongPO: Long Context Self-Evolution of Large Language Models through Short-to-Long Preference Optimization, arXiv:2502.13922 (v3), https://arxiv.org/html/2502.13922
- [5] Generalizing From Short to Long: Effective Data Synthesis for Long-Context Instruction Tuning, arXiv:2502.15592 (v1), https://arxiv.org/html/2502.15592
- [6] QwenLong-L1: Towards Long-Context Large Reasoning Models with Reinforcement Learning, arXiv:2505.17667 (v2), https://arxiv.org/html/2505.17667
- [7] MemAgent: Reshaping Long-Context LLM with Multi-Conv RL-based Memory Agent, arXiv:2507.02259 (v2), https://arxiv.org/html/2507.02259
- [8] LoongRL: Reinforcement Learning for Advanced Reasoning over Long Contexts, arXiv:2510.19363 (v2), https://arxiv.org/html/2510.19363
- [9] QwenLong-L1.5: Post-Training Recipe for Long-Context Reasoning and Memory Management, arXiv:2512.12967 (v1), https://arxiv.org/html/2512.12967
- [10] Beyond Reward Engineering: A Data Recipe for Long-Context Reinforcement Learning, arXiv:2606.18831 (v2), https://arxiv.org/html/2606.18831
- [11] LongZero: Enhancing Long-Context Reasoning in LLMs from Zero Data (2026 후보), arXiv:2610.30132 (v1), https://arxiv.org/html/2610.30132
- [12] InfMem: Learning System-2 Memory Control for Long-Context Agent (2026 후보), arXiv:2602.02704 (v2), https://arxiv.org/html/2602.02704
- [13] LongCrafter: Towards Diverse Long-Context Understanding via Evidence-Graph-Guided Instruction Synthesis (2026 후보), arXiv:2607.06160 (v2), https://arxiv.org/html/2607.06160
- [14] LongForge: Measuring and Improving Long-Context Instruction Data via Evidence-Assertion Reasoning Graphs (2026 후보), arXiv:2610.23167 (v1), https://arxiv.org/html/2610.23167
- [15] How to Train Long-Context Language Models (Effectively) (ProLong, 배경), arXiv:2410.02660 (v4), https://arxiv.org/html/2410.02660
- [16] NVIDIA Nemotron 3 Ultra Technical Report, https://research.nvidia.com/labs/nemotron/files/NVIDIA-Nemotron-3-Ultra-Technical-Report.pdf
- [17] GLM-5: from Vibe Coding to Agentic Engineering, arXiv:2602.15763 (v2), https://arxiv.org/html/2602.15763
- [18] MemAgent arXiv 초록 페이지(Comments: ICLR 2026 Oral), https://arxiv.org/abs/2507.02259
- [19] 조사 파일: [research/11-long-context.md](../../research/11-long-context.md)
- [20] 시리즈 공통 원칙: [PRINCIPLES.md](../PRINCIPLES.md) "논문 서사" 절
