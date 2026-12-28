# Math deck 논문 서사 진단

이 문서는 [PRINCIPLES.md](../PRINCIPLES.md)의 "논문 서사" 절을 01 Math deck에 적용하기 전에 만든 진단입니다. 현재 deck([deck.src.js](deck.src.js), 2026-12-21 빌드, 38장)의 화면 본문에 다섯 박자 중 ①②④⑤가 있는지 판정합니다. 이어서 빠진 칸을 원문으로 채운 서사 표, 계보도 연결 진단, 통념을 뒤집은 논문 후보, 수정 계획을 둡니다. 원문 확인은 2026-12-21에 arXiv HTML 본문(NuminaMath는 기술 보고서 PDF와 HF 카드)을 직접 읽어 했고, 칸마다 절·표 위치를 적었습니다.

결론부터 적습니다. 핵심 논문 11행(s1과 LIMO는 한 행) 가운데 ①은 9행의 화면에 있지만 수치가 있는 ①은 0행입니다. ②는 3행, ④는 1행(그것도 통제 비교가 아닌 headline)에만 있고, ⑤는 원문의 한계를 화면에 둔 행이 없습니다. 계보도 화살표 11개 중 앞 논문의 ⑤가 뒤 논문의 ①로 이어지는 것은 2개, 부분 연결 1개, 끊김 7개, 판정 불가 1개입니다. 단독 장 후보는 s1·LIMO와 OpenThoughts 두 편이 확실하고, What Should We Remove?와 Composition-RL은 조건부입니다. 수정하면 38장이 40장(What Should We Remove? 단독 장까지 받으면 41장)이 됩니다.

## 1. 진단표

장 번호는 렌더 순서입니다(9장 NuminaMath 변화 장부터 30장 Composition-RL 구축 장까지가 논문 장). 판정은 제목과 화면 본문만 봅니다. 해설(cue)과 각주(foot)에만 있으면 그렇게 적습니다. "있음"이라도 원문과 내용이 다르거나 수치·조건이 빠진 경우는 비고에 적었습니다.

| 논문 | 장 | ① 문제 | ② 핵심 통찰 | ④ 근거 | ⑤ 남은 한계 | 비고 |
|---|---|---|---|---|---|---|
| NuminaMath | 9·10 | 있음(10장) | 없음 | 없음 | 없음 | ①은 첫 장이 아니라 10장 제목의 "MATH·GSM8K의 약 58배"로만 드러나고, 원문 동기(공개 경시 데이터가 2만 개 미만, 상위 모델은 데이터 비공개)가 없습니다. 10장 각주 "오염 제거 여부는 미확인"은 원문과 다릅니다(보고서 §3.4에 10-gram과 embedding 거리 0.15 기준 제거가 있음) |
| s1 · LIMO | 11·12 | 있음(11장) | 없음 | 없음 | 없음 | ①은 제목의 "문제를 늘리는 대신"으로 통념을 암시할 뿐 수치가 없습니다. 11장의 "난도·다양성·품질로 골라"는 방법이지 통찰이 아닙니다. 12장은 개수만 있고 s1 Table 2·LIMO Table 1이 없습니다. 12장 해설의 "2026 recipe에 쓰이지 않음"은 채택 현황이지 한계가 아닙니다 |
| OpenMathReasoning | 13·14 | 있음(13장) | 없음 | 없음 | 없음 | ①(장문 trace가 계산을 손으로 함)은 원문 동기(공개 추론 모델이 TIR을 만들지 못함)와 방향은 같지만 왼쪽 샘플을 s1K로 둔 근거가 원문에 없습니다. 14장 흐름 상자 "TIR은 코드가 계산 이득을 준 풀이만"은 stage-0 15K에만 맞습니다 |
| OpenThoughts | 15·16 | 없음 | 없음 | 해설에만(16장) | 없음 | 15장 제목 "질문당 응답을 16개로 늘렸습니다"는 수학에서 원문과 어긋납니다(Table 42에서 수학은 1×가 41.7로 최고, 16×는 40.1. 16×는 확장성 때문에 고름). 왼쪽 "앞 세대: 질문 1개 · 응답 1개"도 계보상 앞 노드인 OMR(문제당 최대 32개)과 맞지 않습니다. 16장 해설의 답 필터 결과에 수치가 없습니다 |
| Nemotron-Math | 17·18 | 있음(17장) | 없음 | 해설에만(18장) | 없음 | ①(단일 모드 trace)은 원문 §1과 같지만 왼쪽을 OpenThoughts3로 둔 근거가 없습니다(원문은 OpenThoughts를 언급하지 않고 OMR과 비교). 18장 해설 "HLE-Math 일반화가 크게 올랐다"는 실제 +0.08~+2.13점입니다(Table 4) |
| Big-Math | 19·20 | 있음(19장) | 있음(20장) | 없음 | 없음 | ②(RL용 세 조건)가 첫 장이 아니라 20장에 있습니다. 원문에 학습 실험이 없는데 "통제 비교 없음" 표기가 없습니다. 20장 해설의 "처음 명시"는 원문에 없는 주장입니다 |
| DAPO-Math-17K | 21·22 | 없음 | 있음(21장) | 없음 | 있음(22장) | ①은 4장(동기 ②)에 일반론으로만 있고 DAPO 장에는 없습니다. ②는 21장 셋째 줄 "(정수 일치만 보면 됨)"입니다. ⑤는 22장 제목의 HF 공개본 중복(1,791,700행)이라 원문의 한계가 아니고 다음 ①로도 이어지지 않습니다 |
| DeepMath-103K | 23·24 | 있음(23장) | 있음(24장) | 없음 | 없음 | ①(쉬운 문제, 오염 위험)에 수치가 없습니다. ②는 24장 제목의 "어렵고 오염 없는 문제를 품질 기준으로"이고 첫 장이 아닙니다. 원문에 통제 비교가 없는데 표기가 없습니다 |
| Skywork-OR1 | 25·26 | 있음(25장) | 없음 | 없음 | 없음 | ①(고정 난도 라벨이 학생 크기를 무시)과 왼쪽 DeepMath-103K 샘플은 원문에 근거가 없습니다. 원문의 ①은 DeepScaleR 혼합이 32B에서 무너진 관측과 NuminaMath-1.5의 불완전 문제입니다 |
| PromptCoT 2.0 | 27·28 | 있음(27장) | 없음 | 있음(28장) | 없음 | ①의 "원천이 몇 곳에 몰림"은 원문에 없고, 원문의 "기존 합성 문제는 쉽고 좁음"이 빠졌습니다. ④(+4.4 / +4.8)는 학습 전 모델 대비 headline이고 데이터를 바꾼 비교가 아닙니다. 28장 해설 "사람·혼합 데이터 학습 모델을 넘었다"는 AIME24에서 OMR(73.3)이 더 높아 원문 표와 어긋납니다 |
| Composition-RL | 29·30 | 있음(29장) | 없음 | 없음 | 없음 | ①(pass rate 1)에 원문 Fig. 2 수치(solve_all 약 75%)가 없습니다. 30장은 규모만 있고 Table 1 통제 비교가 없습니다. 30장 해설 "MagicBeanStalk로 이어집니다"는 MagicBeanStalk 원문이 Composition-RL을 인용하지 않아 근거가 없습니다 |

개수로 정리하면 다음과 같습니다.

- ①: 있음 9, 없음 2. 있음 9행 중 원문 동기와 다른 것이 2행(Skywork-OR1, PromptCoT 2.0), 첫 장이 아닌 것이 1행(NuminaMath)입니다. 수치가 있는 ①은 0행입니다.
- ②: 있음 3, 없음 8. 있음 3행 중 2행(Big-Math, DeepMath)은 첫 장이 아니라 구축 장에 있습니다.
- ④: 있음 1, 해설에만 2, 없음 8. 있음 1행(PromptCoT 2.0)도 통제 비교가 아닙니다. 원문에 통제 비교가 없는 4행(NuminaMath, Big-Math, DAPO, DeepMath) 어디에도 "통제 비교 없음" 표기가 없습니다.
- ⑤: 있음 1, 없음 10. 있음 1행(DAPO)은 공개본 중복이라 원문의 한계가 아닙니다.

## 2. 서사 표

칸마다 원문 위치를 괄호에 적었습니다. 인용은 원문 그대로입니다. "다음 ①"은 계보도에서 뒤에 오는 논문이 실제로 무엇을 문제로 삼았는지이며, 연결 여부 판정은 3절에서 합니다. s1과 LIMO는 진단표에서는 한 행이지만 근거가 달라 표를 나눴습니다.

### NuminaMath (기술 보고서, 2024)

| 박자 | 내용 | 원문 근거 |
|---|---|---|
| ① 문제 | 공개 경시 수학 데이터가 거의 없습니다. MATH·GSM8K 학습셋은 합쳐도 2만 개 미만이고, DeepSeekMath 같은 상위 모델은 데이터를 공개하지 않습니다. 앞 데이터의 실패를 잰 수치는 없습니다 | §1 "there are very few publicly available datasets", "without publishing their datasets", §3 "their scale is limited, with less than 20k samples combined" |
| ② 핵심 통찰 | 병목은 규모와 일관된 CoT 형식을 갖춘 고품질 데이터의 부족입니다 | §3 "the lack of substantial high-quality data" |
| ④ 근거 | 통제 비교 없음. headline: DeepSeekMath-Base 7B를 CoT 데이터로 SFT하면 MATH 0-shot 55.8%, 이어서 TIR 데이터로 SFT하면 68.1%입니다(AIME 2024 maj@64 1/30 → 10/30). 단계를 더한 비교이지 데이터를 바꾼 비교가 아니고, 비교 모델(Qwen2·Llama3 Instruct 등)은 base와 학습이 모두 다릅니다 | §4.3 Table 3 |
| ⑤ 남은 한계 | 합성 데이터의 정답을 검증하지 못했고, 아주 어려운 문제의 CoT는 세부가 부족하며, 데이터의 약 40%인 증명 문제를 활용하지 못했습니다 | §5 "challenging to validate their correctness", "may lack sufficient detail", "Approximately 40% of the dataset consists of proof-based" |
| 다음 ① | Big-Math는 NuminaMath의 중복·불완전 풀이를 지적하고 합성 하위셋을 "never evaluated independently"라며 뺍니다. LIMO는 NuminaMath-100k로 SFT하면 성능이 떨어진다고 측정합니다 | 2502.17387 §1·§2.1, 2502.03387 §6.2 Table 1 |

### s1 (arXiv 2501.19393)

| 박자 | 내용 | 원문 근거 |
|---|---|---|
| ① 문제 | o1은 방법을 공개하지 않았고, 재현 시도는 대규모 RL과 수백만 샘플에 기대는데도 test-time scaling을 공개적으로 재현한 사례가 없습니다. 출발 모델 Qwen2.5-32B-Instruct는 AIME24 26.7입니다. 앞 데이터(NuminaMath)를 비판하지 않고 후보 원천(59K 중 30,660개)으로만 씁니다 | §1 "none have openly replicated a clear test-time scaling behavior", Table 1, Table 7 |
| ② 핵심 통찰 | 품질·난도·다양성 세 기준을 함께 적용한 선별이 적은 샘플로 추론을 학습하는 열쇠입니다 | §5.1 "combining all three criteria – Quality, Difficulty, Diversity – ... is key for sample-efficient reasoning training" |
| ④ 근거 | 통제 비교: Qwen2.5-32B-Instruct SFT, 약 30K 토큰 budget forcing에서 AIME24가 s1K 50.0, 1K-random 36.7, 1K-diverse 26.7, 1K-longest 33.3, 59K-full 53.3입니다. 59K-full은 394 H100 시간, s1K는 7 H100 시간입니다. 59K와 s1K의 차이는 95% CI [-13%, 20%]로 유의하지 않고, AIME는 30문제 단일 실행입니다 | §5.1 Table 2, "we use 394 H100 GPU hours while s1-32B only required 7" |
| ⑤ 남은 한계 | budget forcing의 향상은 결국 평탄해지고 context window에 묶입니다. 학습 trace 중 정답은 53.6%뿐입니다 | §6.2 "it eventually flattens out", §2.2 |
| 다음 ① | OpenMathReasoning은 s1을 "1000개로 충분하다"는 근거로만 인용하고 그 한계를 문제로 삼지 않습니다 | 2504.16891 §3.1 |

### LIMO (arXiv 2502.03387)

| 박자 | 내용 | 원문 근거 |
|---|---|---|
| ① 문제 | 추론 학습에는 수만~수십만 개 예제가 필요하다는 통념입니다. 같은 Qwen2.5-32B-Instruct를 NuminaMath-100k로 SFT하면 10개 벤치마크 평균이 base 49.9에서 32.3으로 떨어지고, OpenThoughts-114k는 58.3에 그칩니다 | §1 "widely believed to require vastly more training examples", §6.2 Table 1, "significant degradation ... due to uncurated reasoning chains" |
| ② 핵심 통찰 | 추론 능력을 끌어내는 문턱은 사전학습 지식의 완결성과 "cognitive template" 역할을 하는 풀이 예제의 질이 정합니다 | Abstract "(1) the completeness of the model's pre-trained knowledge base and (2) the effectiveness of post-training examples" |
| ④ 근거 | 통제 비교: 같은 Qwen2.5-32B-Instruct backbone에서 LIMO 800개는 AIME24 63.3, MATH500 95.6, 평균 78.1이고 OpenThoughts-114k는 50.2 / 80.6 / 58.3, NuminaMath-100k는 6.5 / 59.2 / 32.3입니다. 하이퍼파라미터가 같은지는 원문에 없고, NuminaMath는 짧은 CoT라 trace 형식 효과가 섞여 있습니다. 차선: 같은 문제 500개에 풀이 등급만 바꾼 RQ1과 문제 난도만 바꾼 RQ2(AIME24 51.5%)가 있으나 RQ1 수치는 그림에만 있습니다 | §6.2 Table 1, "all experiments use the same LLM backbone", §6.3 Fig. 3·4 |
| ⑤ 남은 한계 | 필요한 최소 개수는 열린 문제입니다. 결과는 base의 사전학습 지식에 의존해, 같은 데이터로 Qwen1.5-32B-Chat은 AIME24 9.2, 3B 모델은 2.5입니다 | §6.3.5 "the lower bound ... remains an open question", RQ3·RQ4 |
| 다음 ① | OpenMathReasoning은 LIMO-Qwen-32B를 TIR 생성의 출발 모델로 쓸 뿐 LIMO의 한계를 문제로 삼지 않습니다 | 2504.16891 §3.1 |

### OpenMathReasoning (AIMO-2, arXiv 2504.16891)

| 박자 | 내용 | 원문 근거 |
|---|---|---|
| ① 문제 | 가장 강한 공개 추론 모델(DeepSeek-R1, QwQ-32B)도 코드 실행을 섞은 TIR 풀이를 직접 만들지 못하고, 처음 얻은 TIR의 코드는 무관하거나 검산에만 쓰였습니다. majority voting은 pass@k에 크게 못 미칩니다. 앞 데이터의 실패 수치는 없습니다. LIMO-Qwen-32B로 TIR을 유도했을 때 약 절반의 문제만 코드를 포함했습니다 | §3 "are not able to directly produce such Tool-Integrated Reasoning (TIR) solutions", "often irrelevant or was merely used to verify calculations", §1, §3.1 "For roughly half of the problems" |
| ② 핵심 통찰 | 코드 실행이 실질적 이득을 주는 TIR 예제만 골라 장문 CoT 증류에 더하면 CoT만 쓴 모델보다 정확도가 오릅니다 | §3 "retaining only high-quality examples where code execution provides substantial reasoning benefits" |
| ④ 근거 | 통제 비교(불완전): Qwen2.5-14B-Base를 CoT 2.2M으로 SFT한 모델이 Comp-Math-24-25 maj@16 62.9, 여기에 stage-0 TIR 15K로 400 step 더 학습하면 66.8, 두 체크포인트를 0.3 : 0.7로 병합하면 69.1입니다. TIR 쪽이 추가 학습을 더 받았고 출력이 더 깁니다(15,834 대 11,203 토큰). 외부 공개 SFT 데이터와 같은 base로 비교한 실험은 없습니다 | §6.2 Table 10 |
| ⑤ 남은 한계 | 작은 모델은 도구를 일관되게 쓰지 못해 1.5B의 TIR 미완료 비율이 40.31%(CoT 12.23%)입니다. 어려운 문제로 2차 SFT를 하면 TIR은 정체하고 32B는 떨어졌습니다. 최종 제출 모델은 토큰을 약 10% 더 써서 Kaggle 점수를 재현하지 못했습니다 | §5.2 Table 8 "smaller models are less consistent in using tools effectively", §5.1, §6.4 "produced around 10% more tokens" |
| 다음 ① | OpenThoughts는 OMR을 관련 연구로만 언급하고, 데이터 설계가 감과 R1 단일 teacher에 의존한다는 관행을 문제로 삼습니다. Nemotron-Math는 단일 모드 trace를 비판하며 OMR을 같은 AoPS 문제의 비교 대상으로 씁니다 | 2506.04178 §1·§2, 2512.15489 §1·§4 Table 3 |

### OpenThoughts (arXiv 2506.04178)

| 박자 | 내용 | 원문 근거 |
|---|---|---|
| ① 문제 | 최고 성능 모델의 데이터는 비공개이고, 공개 프로젝트는 사람이 쓴 질문만 쓰거나 R1을 유일한 teacher로 쓰는 등 설계 선택의 일부만 탐색하며 기존 휴리스틱과 직관에 기댑니다. 실패를 잰 수치는 없습니다 | Abstract "rely on proprietary datasets with little to no public information", §1 "explore only a limited fraction of possible design choices", "rely on existing heuristics and intuitions" |
| ② 핵심 통찰 | 가장 큰 이득은 질문 원천, 질문 필터, teacher 선택에서 나오고, 원천은 다양성보다 품질이 중요합니다 | Fig. 3 캡션 "The largest gains come from the selection of question sources, question filtering strategies, and teacher model selection", §4.2 |
| ④ 근거 | 통제 비교: Qwen2.5-7B-Instruct, 31.6K SFT에서 teacher만 바꾸면 수학 데이터의 8개 벤치마크 평균이 QwQ-32B 44.2(Math Avg 71.6), DeepSeek-R1 41.6(64.8)입니다. 같은 조건의 답 필터 실험에서 Random Filtering 41.6(64.8)이 GPT Verification 40.0(61.4)과 Majority Consensus 41.0(62.3)보다 높습니다. headline: OpenThinker3-7B가 DeepSeek-R1-Distill-Qwen-7B보다 12개 과제 평균 12.4점 높습니다 | §4.6 Table 8, §4.5 Table 7, Table 1 |
| ⑤ 남은 한계 | RL용 데이터와 단계적 SFT·curriculum은 탐색하지 않았고, 도메인을 섞은 뒤에도 도메인 간 전이가 유지되는지 불명확합니다. 증류 모델은 쉬운 문제에서도 zero-shot 일반화가 약합니다 | §6 "We did not explore datasets for reinforcement learning", "did not explore the use of staged SFT or curriculum learning", Fig. 13 |
| 다음 ① | Nemotron-Math는 OpenThoughts를 언급하지 않습니다(본문 검색). OT ⑤의 "단계적 SFT 미탐색"과 Nemotron-Math의 길이 버킷 학습은 겹쳐 보이지만 원문이 연결하지 않습니다 | 2512.15489 전체 검색 |

### Nemotron-Math (arXiv 2512.15489)

| 박자 | 내용 | 원문 근거 |
|---|---|---|
| ① 문제 | 기존 수학 추론 데이터는 단일 모드 추론 모델이 만들어 풀이 스타일이 균일하고 추론 깊이·도구 사용의 변화가 적으며, 경시형 문제에 몰려 수학 영역이 좁습니다. 실패를 잰 수치는 없습니다 | §1 "generated by single mode reasoning models, which produce relatively uniform solution styles", "cover a relatively narrow range of mathematical domains" |
| ② 핵심 통찰 | 한 teacher의 추론 모드와 TIR 유무를 나눈 다중 모드 trace의 다양성, 그리고 문제 분포의 폭이 품질을 정합니다 | §5.2 "multi-mode supervision ... yielding a level of behavioral and tool-integration diversity ... not present in prior" |
| ④ 근거 | 통제 비교: 두 데이터가 공유하는 AoPS 문제 50K에서 양쪽 264K로 개수를 맞춰 Qwen3-30B-A3B를 SFT(high 모드, TIR 없음)하면 AIME25 pass@1이 Nemotron-Math 77.08, OMR 59.38입니다(AIME24 81.04 대 71.04). OMR 쪽은 원본이 아니라 DeepSeek-R1-0528로 다시 만든 판본입니다. 차선: 예시 수를 고정하고 AoPS 절반을 StackExchange-Math로 바꾸면 HLE-Math가 0.08~2.13점 오르고 일부 경시 점수는 떨어집니다 | §4 Table 3, §4.1 Table 4 |
| ⑤ 남은 한계 | 별도 한계 절은 없습니다. 길이 버킷 학습에서 마지막 단계에 high 모드만 쓰면 모델이 일률적으로 긴 추론으로 무너져 medium·low를 섞어야 하고, 버킷 학습은 약간의 정확도 손실을 낳습니다 | §4.2 "can cause the model's behavior to collapse toward uniformly long ... reasoning", §1 "may introduce minor accuracy trade-offs" |
| 다음 ① | 계보도의 다음 노드는 Nemotron-SFT-Math-v4(데이터셋 카드)이고, 카드가 Nemotron-Math의 한계를 동기로 적는지는 근거 없음(이번 확인 범위에서 찾지 못함) | research/01-math.md 157줄 |

### Big-Math (arXiv 2502.17387)

| 박자 | 내용 | 원문 근거 |
|---|---|---|
| ① 문제 | 공개 데이터는 "사람이 썼지만 적거나, 크지만 품질을 모르는" 양자택일이고, 객관식은 찍어서 맞힐 수 있어(25~50%) RL 신호를 오염시킵니다. 원본 643,374개에서 객관식 117,018개, 다중 소문항 87,984개, 증명 40,509개가 걸렸고 amc_aime는 72.7%가 객관식입니다. NuminaMath는 중복 문제와 불완전 풀이가 많습니다 | §1 "either (1) human written, but limited in quantity, or (2) machine generated and large, but of unknown quality", "exhibit quality issues, including many duplicate problems and incomplete solutions", §2.2.2, Table 2, §2.3.2 |
| ② 핵심 통찰 | RL용 문제는 유일하게 검증되는 답, open-ended, closed-form 답이라는 세 조건을 만족해야 합니다 | Abstract "(1) problems with uniquely verifiable solutions, (2) problems that are open-ended, (3) and problems with a closed-form solution" |
| ④ 근거 | 통제 비교 없음(모델 학습 실험이 없음). headline: Llama-3.1-8B로 문제당 64회 rollout한 난도 분석에서 가장 어려운 두 분위만 남겨도 12만 개가 넘어 다음으로 큰 RL용 데이터의 10배입니다 | §3.1 Fig. 3·4 "10 times more problems than the next closest RL-suitable dataset" |
| ⑤ 남은 한계 | 필터가 지나치게 엄격하고, 단순 문자열 일치로 답을 뽑을 수 있는 데이터만 남겼습니다. 풀이율 필터는 답이 맞음을 보장하지 않고, 오염 제거는 MATH·Omni-MATH 테스트셋 대상 문자열 일치뿐입니다 | §4 "our filters are overly strict", "only retained data that can be extracted based on simple string matching", §2.2.2 |
| 다음 ① | DAPO는 Big-Math를 인용하지 않고(데이터셋 이름을 하나도 적지 않음), 답 형식이 제각각이라 규칙 파서가 어렵다는 일반 문제를 ①로 씁니다 | 2503.14476 §3.5 |

### DAPO-Math-17K (arXiv 2503.14476)

| 박자 | 내용 | 원문 근거 |
|---|---|---|
| ① 문제 | 수학 데이터의 답은 식·공식·숫자 등 형식이 제각각이라 이를 모두 파싱하는 규칙을 만들기 어렵습니다. 실패를 잰 수치는 없습니다 | §3.5 "come in a variety of formats, such as expression, formula and number, which makes it challenging to design comprehensive rules to parse them" |
| ② 핵심 통찰 | 답을 정수로 바꾸면 규칙만으로 정확한 보상을 주고 파서 오류를 줄일 수 있습니다 | §3.5 "To provide accurate reward signals using rules and minimize errors introduced by formula parsers ... we select and transform the answers into integers" |
| ④ 근거 | 통제 비교 없음(Table 1 ablation은 알고리즘 기법만 바꿈). headline: Qwen2.5-32B base로 AIME 2024 avg@32 50점, DeepSeek-R1-Zero-Qwen-32B(47점)의 절반 step입니다 | §4.2 Table 1, Fig. 1 "using 50% training steps" |
| ⑤ 남은 한계 | 한계 절은 없습니다. 학습셋 보상이 검증 정확도와 거의 상관없어 학습셋 과적합을 보이고, LLM 문장 변환은 "대부분" 만족스럽다고만 하고 실패율·검증을 보고하지 않습니다. HF 공개본이 17K를 반복 저장한 1,791,700행이라는 점은 원문이 아니라 공개본의 문제입니다 | §4.3 "little correlation with the accuracy on the validation set", Appendix A "in most cases", research/01-math.md 74줄 |
| 다음 ① | DeepMath-103K는 DAPO-17K를 포함한 기존 RL 세트의 난도 부족, MATH500 오염, 원천 중복을 그림으로 지적합니다 | 2504.11456 §1, Fig. 1a·6·10 |

### DeepMath-103K (arXiv 2504.11456)

| 박자 | 내용 | 원문 근거 |
|---|---|---|
| ① 문제 | 기존 데이터는 난도가 부족하고, 표준 벤치마크와 겹치며, 검증 가능한 답이 없거나 이 조건을 대규모로 함께 갖추지 못합니다. 여러 데이터가 같은 원천(AIME 등)을 다시 섞어 서로 겹칩니다. 텍스트 수치는 원재료 풀의 오염률(AIME24·AMC23 90%, MATH500 76.6%)이고, 기존 RL 세트의 난도·오염 수치는 그림에만 있습니다 | §1 "(1) insufficient difficulty ... (2) contamination ... (3) a lack of verifiable answers", "re-collect existing ones, which leads to significant overlaps", §2 Fig. 3, Fig. 1a·10 |
| ② 핵심 통찰 | 높은 난도, 엄격한 오염 제거, 검증 가능한 답을 대규모로 함께 갖추고 Math StackExchange 같은 새 원천으로 다양성을 넣어야 일반화가 생깁니다 | §4.3 "We attribute this generalization to the data diversity and rigorous curation of DeepMath-103K" |
| ④ 근거 | 통제 비교 없음(다른 공개 RL 세트로 바꿔 학습한 실험이 없음). headline: 같은 Qwen2.5-7B base에서 각 원 논문의 레시피로 학습한 모델을 같은 평가 설정으로 비교하면 AIME24가 DeepMath-Zero-7B 20.4, Open-Reasoner-Zero-7B 15.6, SimpleRL-Zoo 15.6입니다. 알고리즘·step이 모두 다릅니다 | §4.1 Table 3 |
| ⑤ 남은 한계 | 난도 평가가 LLM에 의존해 편향될 수 있고, 주제 분포가 완전히 균형 잡히지 않았으며, 찍어서 맞힐 수 있는 판단형·객관식 문제가 남아 있습니다. 구축에 GPT-4o API 13만 8천 달러와 H20 127,000 GPU 시간이 들었습니다 | Appendix E "difficulty assessment relies on LLM evaluations, potentially introducing bias", "whose answers might be matched successfully via random guess", §3 |
| 다음 ① | Skywork-OR1은 DeepMath를 언급하지 않습니다. ①은 DeepScaleR 혼합이 32B에서 무너진 관측과 NuminaMath-1.5의 불완전 문제입니다 | 2505.22312 §3.2.1·§6.1 |

### Skywork-OR1 (arXiv 2505.22312)

| 박자 | 내용 | 원문 근거 |
|---|---|---|
| ① 문제 | 일관된 품질 평가 없이 쓰던 "성공한" 데이터가 큰 모델에서 무너집니다. DeepScaleR 혼합으로 32B를 학습하면 300 step 뒤 급락해 학습 전 정확도로 돌아갑니다(수치는 그림에만). NuminaMath-1.5 수학 부분에는 불완전하거나 형식이 깨진 문제가 많습니다 | §1 "previously successful datasets exhibit several failure modes with larger models", §3.2.1 "eventually returning to the same accuracy as before training", §6.3 |
| ② 핵심 통찰 | 학습할 모델 기준의 난도 추정과 엄격한 품질 필터가 학습을 크게 가속합니다 | §1 "Rigorous filtering and quality control of training data significantly accelerate learning", §6.2 "relative to the models being trained" |
| ④ 근거 | 통제 비교: 초기 32B(수학만)를 같은 하이퍼파라미터·비슷한 step으로 RL하면 DeepScaleR 혼합은 300 step 뒤 원위치, Skywork 혼합은 계속 오릅니다(AIME24). 원천·크기·필터가 한꺼번에 달라 요인이 분리되지 않고, 수치 근거 없음(Fig. 4 왼쪽 그림에만 있어 텍스트로 확인하지 못함). 보조: 7B 기준 난도 필터로 수학 문제의 0/16 21.4%, 16/16 32.4%를 빼 46.2%가 남습니다 | §3.2.1 Fig. 4 left, §6.2 표 |
| ⑤ 남은 한계 | 불완전·무효 문제가 난도 추정을 통과하고(학습 중 비슷한 예를 봤거나 답을 찍기 쉬움), Math-Verify는 다중 답 문제에서 틀린 판정을 낼 수 있습니다 | §6.3 "these problems passed the difficulty estimation procedure", §7.1 "may still yield incorrect results" |
| 다음 ① | PromptCoT 2.0은 Skywork-OR1을 언급하지 않습니다. ①은 사람 데이터의 비용과 기존 합성 데이터(PromptCoT 1.0 포함)의 쉬움·좁음입니다 | 2509.19894 Abstract·§1 |

### PromptCoT 2.0 (arXiv 2509.19894)

| 박자 | 내용 | 원문 근거 |
|---|---|---|
| ① 문제 | 사람이 큐레이션한 데이터는 비싸고 제한적이며, 기존 합성 코퍼스는 너무 쉽거나 좁습니다. PromptCoT 1.0은 손으로 짠 prompt에 의존하고 수학에 한정됩니다. 1,000개 표본에 Qwen2.5-72B-Instruct 정답률(낮을수록 어려움)을 재면 OMR 28.9, OpenThoughts3 21.3, PromptCoT 1.0 24.7입니다 | Abstract "human-curated datasets are costly and limited, while existing synthetic corpora are often too easy or narrow", §1, §5.9 Table 5 |
| ② 핵심 통찰 | EM으로 반복 개선한 rationale이 문제 구성을 이끌면 기존 코퍼스보다 어렵고 다양한 문제가 나옵니다 | Abstract "rationales are iteratively refined to guide prompt construction. This produces problems that are both harder and more diverse" |
| ④ 근거 | 통제 비교: 7B SFT에서 EM을 빼면 AIME24 73.1 → 69.8, AIME25 65.6 → 59.0입니다(ablation 데이터 크기는 원문에 없음). 데이터 교체 비교: Qwen3-30B-A3B-Thinking-2507에 "comparable data sizes"로 self-play하면 AIME24·25가 OMR 87.9 / 86.1, OpenThoughts3 85.7 / 84.7, PromptCoT 2.0 92.1 / 89.8입니다. PromptCoT 2.0 코퍼스에는 DeepScaleR 사람 문제가 섞여 있습니다 | §5.6 Table 4, §5.5 Table 2, §5.4.2 |
| ⑤ 남은 한계 | 한계 절은 없습니다. 응답이 짧은 원인을 teacher로 돌리고, 사람 데이터가 효과 없는 이유를 이미 학습됐기 때문으로 추정하며, 다중 모달·검증 신호 확장을 과제로 둡니다. self-play 수학 라벨은 8개 생성의 다수결입니다 | §5.5 "may largely stem from the teacher model", "may have already been incorporated", §6, §3 |
| 다음 ① | Composition-RL은 PromptCoT를 언급하지 않습니다. ①은 자체 측정한 MATH12K의 solve_all 포화입니다 | 2602.12036 §4.2 |

### Composition-RL (arXiv 2602.12036)

| 박자 | 내용 | 원문 근거 |
|---|---|---|
| ① 문제 | 기존 방법은 pass rate 0(solve_none) 문제만 다루는데, 학습이 진행되면 pass rate 1(solve_all) 문제가 늘어 유효 데이터가 줄어듭니다. Qwen3-4B-Base를 MATH12K로 RL하면 solve_all 비율이 50 step 안에 50%를 넘고 약 75%에서 머물러, 유효 prompt가 약 3K로 줄어듭니다. 새 prompt를 모으는 비용도 큽니다(DeepMath 인용) | Abstract, §4.2 Fig. 2 left "rises rapidly from near zero to over 50% within the first 50 steps and then stabilizes around 75%", "roughly 3K prompts", §1 |
| ② 핵심 통찰 | 이미 쉬워진 문제를 순차 조합하면 solve_all 문제가 다시 정보를 주는 문제가 되고, 그 효과는 prompt 수 증가만으로 설명되지 않습니다 | §1 "composition mitigates the growing number of 'too-easy' prompts", §5.2 "not explained solely by increasing the number of training prompts" |
| ④ 근거 | 통제 비교: Qwen3-4B-Base, GRPO, 같은 gradient update 수에서 전체 Overall이 MATH12K 28.1, 199K에서 뽑은 12K 30.3, 199K 전체 31.4입니다(AIME24 avg@32 23.3 / 27.3 / 30.5). 같은 문제 쌍을 이어 붙이기만 한 Direct Concat 12K는 24.8로 오히려 낮습니다. dynamic sampling의 추가 rollout 비용은 보고하지 않았습니다 | §5.2 Table 1, Table 3 |
| ⑤ 남은 한계 | 근거가 깊이 3까지에 한정되고, 자동 판정에 의존해 사람 감사 없이 무효 prompt가 남을 수 있으며, 앞 문제가 숫자 답을 내야 하고, 텍스트 추론·검증 불가 영역 확장은 열려 있습니다 | Limitation 절 "evidence at higher depths is currently limited to Depth 3", "without a systematic human audit, some invalid prompts may remain" |
| 다음 ① | 계보도에서 뒤 노드는 없습니다. 30장 해설이 잇는 MagicBeanStalk은 Composition-RL을 인용하지 않고, ①로 "코퍼스 크기가 학습 신호를 정하지 않는다"(78K 혼합의 약 88%가 zero-advantage)를 씁니다 | 2610.12659 Abstract·§2·§5 |

## 3. 연결 진단

현재 계보도(6장, `deck.src.js` 183~185줄)의 화살표는 11개입니다. 판정은 뒤 논문의 원문 ①이 앞 논문의 ⑤를 이어받는지로 했고, 앞 논문의 ⑤를 뒤 논문이 측정해 지목한 경우(예: DeepMath가 DAPO-17K의 오염을 잼)도 연결로 봤습니다. 연결 2개, 부분 연결 1개, 끊김 7개, 판정 불가 1개입니다.

| # | 화살표 | 판정 | 뒤 논문 ①의 실제 출처 | 제안 라벨(남은 한계) |
|---|---|---|---|---|
| 1 | NuminaMath → s1 · LIMO | 부분 연결 | LIMO ①은 NuminaMath ⑤(어려운 문제의 CoT 부족)를 측정으로 이어받습니다(NuminaMath-100k SFT 시 평균 49.9 → 32.3). s1 ①은 외부 사건(o1 비공개, test-time scaling 공개 재현 부재)이고 NuminaMath는 후보 원천일 뿐입니다 | "짧고 정선 안 된 CoT · 100k로 SFT하면 평균 49.9 → 32.3(LIMO 측정)" |
| 2 | NuminaMath → Big-Math | 연결 | Big-Math가 NuminaMath의 중복·불완전 풀이를 지적하고 합성 하위셋을 미검증이라 빼며 증명 문제를 거릅니다. NuminaMath ⑤(합성 정답 미검증, 증명 약 40%)와 같습니다 | "합성 정답 미검증 · 중복·불완전 풀이 · 객관식·증명 혼재" |
| 3 | s1 · LIMO → OpenMathReasoning | 끊김 | 외부: 공개 추론 모델이 TIR을 만들지 못한다는 관측과 AIMO-2 대회 조건. s1은 근거 인용, LIMO는 TIR 생성 출발 모델로만 쓰입니다 | "LIMO 모델을 TIR 출발점으로 씀 · ①은 외부: 추론 모델이 TIR을 못 만듦" |
| 4 | OpenMathReasoning → OpenThoughts | 끊김 | 관행: 데이터 설계가 휴리스틱과 R1 단일 teacher에 기댄다는 비판. OMR은 관련 연구로만 언급됩니다 | "①은 관행: 데이터 설계가 감과 R1 단일 teacher에 의존" |
| 5 | OpenThoughts → Nemotron-Math | 끊김 | 다른 노드: Nemotron-Math는 OpenThoughts를 언급하지 않고, 단일 모드 trace를 비판하며 OMR과 같은 AoPS 문제로 비교합니다 | 화살표를 OpenMathReasoning → Nemotron-Math로 옮기고 "단일 모드 R1 trace · 같은 AoPS 50K에서 AIME25 59.38" |
| 6 | Nemotron-Math → Nemotron-SFT-Math-v4(회색 글자) | 판정 불가 | 근거 없음. v4는 논문이 아닌 데이터셋 카드이고 동기 서술을 이번에 확인하지 못했습니다 | 점선으로 바꾸고 "채택: 같은 문제에 teacher만 DeepSeek-V4-Pro" |
| 7 | Big-Math → DAPO-Math-17K | 끊김 | 일반 문제: 답 형식이 제각각이라 규칙 파서가 틀린다는 관측. DAPO는 Big-Math를 인용하지 않고(동시기, 2025-02와 2025-03) 데이터셋 이름을 하나도 적지 않습니다 | "①은 일반 문제: 답 형식이 제각각이라 규칙 채점이 흔들림(4장)" |
| 8 | DAPO-Math-17K → DeepMath-103K | 연결 | DeepMath가 DAPO-17K를 포함한 RL 세트의 난도 부족(Fig. 1a), MATH500 오염(Fig. 10), 원천 중복(Fig. 6)을 지목합니다 | "쉬운 문제 비중 · MATH500 오염 · 원천 중복(DeepMath 측정)" |
| 9 | DeepMath-103K → Skywork-OR1 | 끊김 | 다른 갈래: DeepScaleR 혼합이 32B에서 무너진 관측과 NuminaMath-1.5 불완전 문제. DeepMath ⑤(LLM 기반 난도 평가의 편향)와 Skywork의 모델 기준 난도는 겹쳐 보이지만 원문이 연결하지 않습니다 | 회색 노드 DeepScaleR(2025-02)를 두고 거기서 화살표를 잇고 "작은 모델에서 통한 혼합이 32B에서 300 step 뒤 원위치" |
| 10 | Skywork-OR1 → PromptCoT 2.0 | 끊김 | 다른 노드: PromptCoT 1.0과 기존 합성 코퍼스(쉽고 좁음), 사람 데이터의 비용. Skywork-OR1은 언급되지 않습니다 | 회색 노드 PromptCoT 1.0(2025-03)에서 화살표를 잇고 "손으로 짠 prompt · 수학 한정 · 72B 정답률 24.7로 쉬움" |
| 11 | PromptCoT 2.0 → Composition-RL | 끊김 | 자체 측정: MATH12K로 RL할 때 solve_all 약 75%. PromptCoT는 언급되지 않습니다 | "①은 자체 측정: MATH12K에서 solve_all 75%, 유효 prompt 약 3K" |

끊긴 화살표의 처리는 세 가지입니다. 5번은 원문이 가리키는 앞 노드(OMR)로 옮기면 연결됩니다. 9·10번은 원문의 실제 앞 데이터(DeepScaleR, PromptCoT 1.0)가 deck에 없으므로 회색 노드를 더해 화살표를 옮깁니다. 3·4·7·11번은 옮길 앞 노드가 없으므로 라벨에 출처(외부 사건, 관행, 일반 문제, 자체 측정)를 밝힙니다. 옮기고 나면 RLVR 갈래는 한 줄 사슬이 아니라 "NuminaMath → Big-Math", "DAPO → DeepMath", "DeepScaleR → Skywork-OR1", "PromptCoT 1.0 → PromptCoT 2.0"처럼 짧은 연결 여러 개로 보이고, 이 모양이 원문 인용 관계와 맞습니다. 계보도 해설의 "화살표는 앞 데이터의 한계를 이어받은 방향입니다"는 이 수정 뒤에만 참이므로 함께 고칩니다. 30장 해설의 "MagicBeanStalk로 이어집니다"도 같은 이유로 "같은 문제를 다른 방식(policy 맞춤 합성)으로 다룹니다"로 바꿉니다.

## 4. 통념을 뒤집은 논문

### s1 · LIMO: 단독 장 추천

- 통념: 추론 SFT에는 수만~수십만 개 예제가 필요합니다(LIMO Abstract "We challenge the prevailing assumption").
- 반례와 조건: 같은 Qwen2.5-32B-Instruct backbone에서 LIMO 800개는 AIME24 63.3, 평균 78.1이고 OpenThoughts-114k는 50.2 / 58.3, NuminaMath-100k는 6.5 / 32.3입니다(2502.03387 §6.2 Table 1). s1은 같은 base에서 s1K 1,000개(7 H100 시간)가 AIME24 50.0, 59K 전체(394 H100 시간)가 53.3이고 그 차이가 유의하지 않음을 보입니다(2501.19393 Table 2).
- 단서: LIMO 비교는 하이퍼파라미터 동일 여부가 원문에 없고, NuminaMath-100k는 짧은 CoT라 trace 형식 효과가 섞입니다. 결과는 지식이 충분한 base에 한정됩니다(같은 LIMO로 Qwen1.5-32B-Chat AIME24 9.2, 3B 2.5). s1은 "더 적게 써도 같다"이지 "적을수록 낫다"가 아닙니다.
- 제안 제목: "통념: 추론 SFT엔 수만 개 → LIMO: 같은 32B에서 800개가 114K보다 AIME24 13.1점 높다"

### OpenThoughts: 단독 장 추천

- 통념: SFT 증류 데이터는 정답을 검증한 trace만 남겨야 합니다.
- 반례와 조건: Qwen2.5-7B-Instruct, 수학 31.6K SFT에서 63.2K 응답을 같은 크기로 줄일 때 무작위로 줄인 쪽(8개 벤치마크 평균 41.6, Math Avg 64.8)이 GPT 검증(40.0, 61.4)과 다수결(41.0, 62.3)보다 높습니다. 원문 결론은 "no filtering strategy outperformed the baseline"입니다(2506.04178 §4.5 Table 7).
- 단서: No Filtering(41.9)은 63.2K를 다 써 compute가 맞지 않으므로 같은 크기인 Random 대 GPT 검증을 headline으로 씁니다. 부록 Table 15는 검증이 7B에서는 해롭고(41.9 대 45.0) 32B에서는 이롭다(64.5 대 62.1)고 보고하므로 "7B 규모에서"라는 조건을 제목에 둡니다.
- 함께 확인한 둘째 통념("벤치마크 최고 teacher가 최고 teacher")은 수학 deck에서 쓰지 않을 것을 권합니다. teacher 자신의 평균은 R1 65.3, QwQ-32B 64.2로 1.1점 차이이고, AIME24·25와 MATH500에서는 오히려 QwQ가 높아(78.3 대 76.0 등) 수학에서는 "더 약한 teacher"가 아닙니다(Table 8·29). 학생 점수 차이(44.2 대 41.6)는 구축 장의 ④로만 씁니다.
- 제안 제목: "통념: 정답 검증한 trace만 SFT → OpenThoughts: 7B·31.6K에서 무작위로 고른 쪽이 GPT 검증보다 1.6점 높다"

### What Should We Remove?: 조건부 후보

- 통념: 오염 제거는 엄격할수록 안전합니다.
- 반례와 조건: 16개 코퍼스(1,673,514 항목)에서 코퍼스마다 5개씩 뽑은 80개 표본 중 cosine 0.80 union 정책이 지운 59건을 사람 두 명이 blind로 판정하니 52건(88%)이 잘못된 제거였습니다. 전체 제거량은 판정을 거친 정책(1,314건)의 약 12배(16,067건)입니다(2610.21229 §5.2 Table 2·3, §6 "More aggressive decontamination is not necessarily better").
- 조건부인 이유: 2026 후보라 원칙상 "남은 문제" 장에서 ①②만 한 줄씩 다루는 논문입니다. 또 모델을 학습하지 않아 "엄격한 제거가 RL 성능을 떨어뜨린다"는 주장은 원문에 없고(§7), 88%는 원문이 "not a demonstrated population rate"라고 밝힌 표본 비율입니다. 단독 장을 주지 않는다면 35장 제목을 "통념: 오염 제거는 엄격할수록 안전 → 0.80 필터가 지운 표본 59건 중 52건은 멀쩡한 문제"로 바꾸는 것으로 충분합니다.

### Composition-RL: 조건부 후보

- 통념: RLVR 데이터의 병목은 pass rate 0인 어려운 문제입니다(§4.2 "existing methods primarily target solve_none prompts").
- 반례와 조건: Qwen3-4B-Base를 MATH12K로 RL하면 solve_all이 약 75%까지 늘고, 같은 gradient update 수에서 조합 prompt가 Overall 28.1을 31.4로 올립니다(§4.2 Fig. 2, §5.2 Table 1).
- 조건부인 이유: 이 반례는 구축 장 하나의 ①과 ④로 다 담깁니다. 단독 장 대신 30장 제목을 통념 형식으로 쓰는 것을 권합니다.

### 후보에서 뺀 것

- ATLAS의 "새 공개 세트 대부분이 같은 원천의 변형"(99.7% 이상이 20개 원천)은 이미 동기 3장이 다루고, 오염 제거 효과(Table 5)는 1.7B에서 +0.4~0.6점으로 데이터셋 간 표준편차(0.59) 안이라 반례로 약합니다.
- MagicBeanStalk의 "데이터가 많을수록 낫지 않다"(원천 전체 +1.1, Goldilocks 부분집합 +5.8)는 학습 예산이 같은지 원문에서 확인되지 않습니다. 36장에 조건만 보강합니다.
- Skywork-OR1의 "작은 모델에서 통한 데이터가 32B에서 실패"는 수치가 그림에만 있습니다.
- PromptCoT 2.0의 "합성 prompt만으로 사람 데이터를 넘음"은 self-play 코퍼스에 사람 문제가 섞여 있고, SFT 표(Table 3)에서는 AIME24에서 OMR이 더 높아 원문 표가 주장을 받치지 못합니다.

## 5. 수정 계획

모든 논문 장에 공통으로 적용할 변경은 세 가지입니다. ④의 조건(모델, 학습 방법, 비교 대상)을 화면 본문에 두고, 원문에 통제 비교가 없는 4편(NuminaMath, Big-Math, DAPO, DeepMath)은 "통제 비교 없음"을 화면에 밝히며, 구축 장 제목을 "막힌 점 → 바꾼 것 → 통제 비교 결과" 꼴로 바꿉니다. 변화 장 왼쪽 샘플은 계보도상 앞 노드가 아니라 원문이 실제로 가공·비교한 원천으로 바꿉니다(장 구성 4항).

| 논문 | 고칠 장 | 추가할 장 | 바꿀 제목(구축 장 또는 단독 장) | 장 수 |
|---|---|---|---|---|
| NuminaMath | 9장: ①(MATH·GSM8K 합쳐 2만 개 미만, 상위 모델 데이터 비공개)과 ②(규모와 통일된 CoT 형식) 추가. 10장: ④ "통제 비교 없음" + NuminaMath-7B CoT 55.8% → TIR 68.1%(DeepSeekMath-Base 7B, MATH 0-shot), ⑤(합성 정답 미검증, 증명 약 40% 미활용), 각주의 "오염 제거 미확인"을 §3.4(10-gram + embedding 거리 0.15)로 정정 | 없음 | "공개 경시 데이터가 2만 개 미만이라 → PDF·포럼 문제 86만 개를 CoT로 통일했더니 → 7B가 MATH 68.1%(통제 비교 없음)" | 2 → 2 |
| s1 · LIMO | 11장: ①을 통념과 LIMO의 측정(NuminaMath-100k로 평균 49.9 → 32.3)으로, ②(세 기준의 결합 / 사전학습 지식 + cognitive template) 추가. 12장: ④ s1 Table 2(s1K 50.0 대 1K-random 36.7 대 59K 53.3, 7 대 394 H100 시간), ⑤(base 지식 의존: Qwen1.5 9.2, 3B 2.5, 하한 미정), 해설의 채택 현황은 해설에 유지 | 통념 단독 장 1개(LIMO Table 1 막대 세 개) | 단독 장: "통념: 추론 SFT엔 수만 개 → LIMO: 같은 32B에서 800개가 114K보다 AIME24 13.1점 높다" / 구축 장: "대량 SFT가 base보다 나빠져 → 세 기준으로 1K만 골랐더니 → 1K-random보다 AIME24 13.3점 높다" | 2 → 3 |
| OpenMathReasoning | 13장: ①을 원문(추론 모델이 TIR을 못 만듦, 초기 TIR 코드는 검산뿐)으로, 왼쪽 샘플을 s1K에서 원천인 AoPS 포럼 글 또는 LIMO-Qwen-32B의 TIR 출력으로 교체, ②(이득을 준 TIR만 골라 더함) 추가. 14장: ④ Table 10(Qwen2.5-14B, maj@16 62.9 → 66.8 → 병합 69.1, 추가 학습 교란 표기), ⑤(1.5B TIR 미완료 40.31%, 2차 SFT에서 TIR 정체), 흐름 상자의 TIR 필터 문구를 "stage-0 15K만"으로 정정 | 없음 | "추론 모델이 TIR을 못 만들어 → 이득을 준 코드 풀이만 골라 증류했더니 → 같은 14B에서 maj@16 62.9가 66.8로" | 2 → 2 |
| OpenThoughts | 15장: 제목을 "16개로 늘렸다"에서 ①(설계가 감과 R1 단일 teacher에 의존)을 담는 제목으로 바꾸고, 16×는 수학 최적이 아니라 확장 축으로 골랐다는 단서(Table 42: 1× 41.7, 16× 40.1) 추가. 왼쪽을 OMR(문제당 여러 풀이)과 맞지 않는 "질문 1개 · 응답 1개"에서 앞 세대 OpenThoughts2-1M 또는 R1 단일 teacher 샘플로 교체. ② 추가. 16장: ④ Table 8(QwQ 44.2 대 R1 41.6, 7B · 31.6K), ⑤(RL·단계적 SFT 미탐색), 해설의 답 필터 결과를 단독 장으로 옮김 | 통념 단독 장 1개(Table 7: 같은 31.6K에서 Random 41.6 대 GPT 검증 40.0 대 다수결 41.0) | 단독 장: "통념: 정답 검증한 trace만 SFT → OpenThoughts: 7B·31.6K에서 무작위로 고른 쪽이 GPT 검증보다 1.6점 높다" / 구축 장: "데이터 설계가 감에 기대 → 6단계를 통제 실험 1,000회로 정했더니 → teacher만 바꿔도 2.6점 차이" | 2 → 3 |
| Nemotron-Math | 17장: 왼쪽을 OpenThoughts3에서 OMR(같은 AoPS 문제의 R1 trace)로 교체, ②(다중 모드 다양성과 문제 폭) 추가. 18장: ④ Table 3(Qwen3-30B-A3B, 공유 AoPS 50K, 양쪽 264K, AIME25 77.08 대 59.38, OMR은 R1-0528 재생성판), ⑤(high만 쓰면 긴 추론으로 무너짐), 해설의 "HLE-Math 크게"를 "+0.08~2.13점"으로 정정 | 없음 | "단일 모드 trace는 풀이가 균일해 → 추론 모드 3개 × TIR로 나눴더니 → 같은 AoPS 50K에서 AIME25 59.38이 77.08로" | 2 → 2 |
| Big-Math | 19장: ①에 수치(643,374개 중 객관식 117,018, 증명 40,509, amc_aime 72.7% 객관식, NuminaMath 중복·불완전 풀이)와 ②(RL용 세 조건)를 올림. 20장: ④ "통제 비교 없음(학습 실험 없음)" + 난도 분석 headline(어려운 두 분위만 12만 개 이상, 다음 RL 세트의 10배), ⑤(필터 과도, 단순 문자열 일치, 오염 제거 범위 좁음), 해설의 "처음 명시" 삭제 | 없음 | "공개 데이터는 작거나 품질을 몰라 → RL용 세 조건으로 걸렀더니 → 어려운 두 분위만 12만 개(통제 비교 없음)" | 2 → 2 |
| DAPO-Math-17K | 21장: ①(답 형식이 제각각이라 규칙 파서가 어려움, 4장 참조) 추가, ②는 유지. 22장: ④ "통제 비교 없음(ablation은 알고리즘만)" + Qwen2.5-32B AIME24 avg@32 50점, ⑤를 원문(학습셋 과적합, 변환 품질 미보고)으로 두고 공개본 중복은 보조 줄로 | 없음 | "답 형식이 제각각이라 파서가 틀려 → 답을 정수로 바꿨더니 → 32B가 AIME24 50점(통제 비교 없음)" | 2 → 2 |
| DeepMath-103K | 23장: ①에 원재료 풀 오염률(AIME24·AMC23 90%, MATH500 76.6%)과 "기존 세트는 같은 원천을 다시 섞음" 추가, ②를 24장 제목에서 23장으로 올림. 24장: ④ "통제 비교 없음" + Table 3(같은 Qwen2.5-7B base, 레시피 다름: 20.4 대 15.6 대 15.6), ⑤(LLM 난도 편향, 찍을 수 있는 문제 잔존, 13만 8천 달러) | 없음 | "기존 RL 세트는 쉽고 오염돼 → 난도 5~9만 남기고 14개 벤치마크로 걸렀더니 → 같은 7B base에서 AIME24 20.4(통제 비교 없음)" | 2 → 2 |
| Skywork-OR1 | 25장: ①을 원문(DeepScaleR 혼합이 32B에서 300 step 뒤 원위치, NuminaMath-1.5 불완전 문제)으로, 왼쪽 샘플을 DeepMath-103K에서 NuminaMath-1.5 또는 DeepScaleR 문제로 교체, ②(학습할 모델 기준 난도와 품질 필터) 추가. 26장: ④ Fig. 4 왼쪽 통제 비교(수치는 그림 확인 후)와 §6.2 필터 비율(7B 수학 46.2% 남음), ⑤(불완전 문제가 난도 추정 통과, 다중 답 오판정) | 없음 | "작은 모델용 혼합이 32B에서 무너져 → 학생별 16회 rollout으로 0/16·16/16을 뺐더니 → 같은 32B RL에서 300 step 뒤에도 하락 없음(수치는 Fig. 4 확인 후)" | 2 → 2 |
| PromptCoT 2.0 | 27장: ①을 원문(사람 데이터 비쌈, 기존 합성은 쉽고 좁음, Table 5의 72B 정답률)으로 교체하고 "원천이 몇 곳에 몰림" 삭제, 왼쪽 샘플을 Skywork-OR1에서 PromptCoT 1.0 문제로 교체, ② 추가. 28장: ④ Table 4(EM 제거 시 AIME24 73.1 → 69.8)와 Table 2(같은 30B에서 OMR 87.9 대 92.1, 사람 문제 혼합 표기), ⑤, 해설의 "사람·혼합 데이터를 넘었다"를 삭제하거나 "AIME24는 OMR이 0.2점 높음"을 붙임 | 없음 | "기존 합성 문제는 쉽고 좁아 → rationale을 EM으로 다듬어 문제를 만들었더니 → EM을 빼면 AIME24 3.3점 하락" | 2 → 2 |
| Composition-RL | 29장: ①에 Fig. 2 수치(solve_all 약 75%, 유효 prompt 약 3K) 추가, ② 추가. 30장: ④ Table 1(Qwen3-4B-Base, 같은 update 수, Overall 28.1 → 31.4, 같은 12K끼리 30.3), ⑤(깊이 3까지, 사람 감사 없음, 숫자 답 필요), 해설의 MagicBeanStalk 연결 문구 수정 | 없음(조건부 후보는 제목으로 처리) | "통념: 병목은 어려운 문제 → Composition-RL: MATH12K의 75%가 너무 쉬워져, 조합하니 같은 update에서 28.1이 31.4로" | 2 → 2 |
| 계보도(6장) | 화살표 5번을 OMR → Nemotron-Math로 옮기고, 회색 노드 DeepScaleR와 PromptCoT 1.0을 더해 9·10번을 옮깁니다. 11개 화살표 모두에 3절의 라벨을 붙이고, 출처가 외부·관행·일반 문제·자체 측정인 화살표(3·4·7·11번)는 라벨에 출처를 씁니다. 6번은 점선 채택 표시로 바꿉니다. 해설 문구를 수정 결과에 맞춥니다 | 없음 | 그대로 | 1 → 1 |
| 남은 문제(35·36장) | 35장: What Should We Remove?에 "표본 80개 중 0.80 정책이 지운 59건, 학습 실험 없음" 단서를 본문으로. 36장: 88%의 조건(78K 혼합 4개 원천, gpt-oss-120b, 8 rollout, 32K)을 본문에 두고 막대의 학습 조건 16K와 다름을 밝힘, "원천 전체와 같은 학습 예산인지 미확인" 각주 | What Should We Remove? 단독 장(조건부) | 35장 또는 단독 장: "통념: 오염 제거는 엄격할수록 안전 → 0.80 필터가 지운 표본 59건 중 52건은 멀쩡한 문제" | 3 → 3(조건부 4) |

예상 장 수는 38장에서 40장입니다(s1·LIMO와 OpenThoughts 단독 장 +2). What Should We Remove? 단독 장까지 받으면 41장입니다. 논문 장은 22장에서 24장이 됩니다.

수정 전에 확인할 사실은 네 가지입니다.

- Skywork-OR1 Fig. 4 왼쪽의 AIME24 수치를 그림에서 읽어 확인합니다. 텍스트에는 수치가 없어 이번 서사 표의 ④ 수치 칸은 근거 없음입니다.
- Nemotron-SFT-Math-v4 데이터셋 카드에서 동기 서술(Nemotron-Math의 한계를 이어받는지)을 확인합니다. 이번 확인 범위에 없었습니다.
- OpenThoughts는 같은 실험을 두 표에 다르게 적었습니다(Table 8의 R1 수학 41.6 / 64.8과 Table 48의 40.6 / 62.5). 또 §4.4 본문은 수학에서 4×가 최고라고 쓰지만 Table 42는 1×가 최고입니다. 화면에는 표 값을 쓰고 표 번호를 각주에 답니다.
- Skywork-OR1의 1.5B 학생 점수는 논문 본문에 없고 HF 카드에만 있습니다(카드 72줄 "DeepSeek-R1-Distill-Qwen-{1.5,7,32}B"). 현재 25장 각주가 카드를 출처로 들고 있어 유지해도 되지만, 원문 §6.2는 7B·32B만 보고합니다.

조사 파일([research/01-math.md](../../research/01-math.md))에도 원문과 어긋난 곳이 있어 함께 적습니다. NuminaMath 오염 제거 "미확인"(50·164줄)은 보고서 §3.4로 확인되고, Big-Math "8개 출처 643K"(64줄)는 3개 데이터셋 9개 하위 출처 643,374개이며, ATLAS의 "AIME에서 가장 크게 오른다"(73줄)는 Table 5 기준 4개 중 3개에서만 맞고 DAPO 대 DAPO++(Table 1)에서는 1.7B AIME25가 5.9에서 3.3으로 떨어집니다.

## References

- [1] NuminaMath 기술 보고서, https://github.com/project-numina/aimo-progress-prize/blob/main/report/numina_dataset.pdf ; NuminaMath-CoT 데이터셋 카드, https://huggingface.co/datasets/AI-MO/NuminaMath-CoT
- [2] s1: Simple test-time scaling, arXiv:2501.19393, https://arxiv.org/html/2501.19393
- [3] LIMO: Less is More for Reasoning, arXiv:2502.03387, https://arxiv.org/html/2502.03387
- [4] Big-Math: A Large-Scale, High-Quality Math Dataset for Reinforcement Learning in Language Models, arXiv:2502.17387, https://arxiv.org/html/2502.17387
- [5] DAPO: An Open-Source LLM Reinforcement Learning System at Scale, arXiv:2503.14476, https://arxiv.org/html/2503.14476
- [6] DeepMath-103K, arXiv:2504.11456, https://arxiv.org/html/2504.11456
- [7] AIMO-2 Winning Solution (OpenMathReasoning), arXiv:2504.16891, https://arxiv.org/html/2504.16891
- [8] Skywork Open Reasoner 1 Technical Report, arXiv:2505.22312, https://arxiv.org/html/2505.22312 ; Skywork-OR1-RL-Data 카드, https://huggingface.co/datasets/Skywork/Skywork-OR1-RL-Data
- [9] OpenThoughts: Data Recipes for Reasoning Models, arXiv:2506.04178, https://arxiv.org/html/2506.04178
- [10] PromptCoT 2.0: Scaling Prompt Synthesis for Large Language Model Reasoning, arXiv:2509.19894, https://arxiv.org/html/2509.19894
- [11] Nemotron-Math: Efficient Long-Context Distillation of Mathematical Reasoning from Multi-Mode Supervision, arXiv:2512.15489, https://arxiv.org/html/2512.15489
- [12] Composition-RL: Compose Your Verifiable Prompts for Reinforcement Learning of Large Language Models, arXiv:2602.12036, https://arxiv.org/html/2602.12036
- [13] RLVR Datasets and Where to Find Them (ATLAS), arXiv:2605.26971, https://arxiv.org/html/2605.26971
- [14] What Should We Remove? Evaluating the Reliability and Costs of RLVR Data Decontamination, arXiv:2610.21229, https://arxiv.org/html/2610.21229
- [15] MagicBeanStalk: Escaping the RLVR Zero Advantage Trap with Recursive Data Synthesis, arXiv:2610.12659, https://arxiv.org/html/2610.12659
- [16] 조사 파일: [research/01-math.md](../../research/01-math.md)
- [17] 시리즈 공통 원칙: [PRINCIPLES.md](../PRINCIPLES.md) "논문 서사" 절
- [18] 형식 예시: [02-competitive-code/narrative.md](../02-competitive-code/narrative.md)
