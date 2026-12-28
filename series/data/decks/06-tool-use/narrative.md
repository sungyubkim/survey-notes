# Tool Use deck 논문 서사 진단

이 문서는 [PRINCIPLES.md](../PRINCIPLES.md)의 "논문 서사" 절을 06 Tool Use deck에 적용하기 전에 만든 진단입니다. 현재 초안([deck.src.js](deck.src.js), 2026-12-21 빌드, 36장, 채점 전)의 화면 본문에 다섯 박자 중 ①②④⑤가 있는지 판정하고, 빠진 칸을 원문으로 채운 서사 표와 계보도 연결 진단, 수정 계획을 둡니다. 원문 확인은 2026-12-22에 arXiv HTML 본문을 직접 읽어 했고, 칸마다 arXiv ID와 절·표 위치를 적었습니다. [narrative-seed.md](narrative-seed.md)의 ①②는 출발점으로만 쓰고 원문 위치를 붙여 다시 확인했습니다. seed와 원문이 다른 칸은 서사 표에 원문 쪽을 썼고 5절 끝에 따로 모았습니다.

결론부터 적습니다. 핵심 논문 10편 모두 ①은 첫 장 화면에 있지만 수치가 붙은 ①은 없고, 3편(Kimi K2, TOUCAN, DeepSeek-V3.2)은 원문 동기와 다릅니다. ②는 2편, ④는 1편(ToolSpace, 수치와 조건 없음), ⑤는 5편에만 있습니다. 계보도 화살표 10개 중 3개(ToolACE → Kimi K2, TOUCAN → DeepSeek-V3.2, Agent World Model ⇢ Simulate to Generalize)는 끊겼고 4개는 부분 연결입니다. 단독 장 후보는 ToolSpace(실행으로 확인한 간선)와 Scaling Laws(예산이 크면 과제 수보다 도구·DB 다양성)를 추천하고, Simulate to Generalize(환경 없이도 됨)는 조건부입니다. 수정하면 36장이 39장(Simulate to Generalize 단독 장까지 받으면 40장)이 됩니다. 원문과 어긋난 서술은 7곳입니다(5절 끝).

## 1. 진단표

장 번호는 렌더 순서입니다(9장 ToolBench 변화 장부터 28장 ToolSpace 구축 장까지가 논문 장). 판정은 제목과 화면 본문만 봅니다. 해설(cue)과 각주(foot)에만 있으면 그렇게 적습니다. 변화 장의 머리글 질문과 왼쪽 샘플의 주황 줄은 ①로, 구축 장의 "한계" 줄은 ⑤로 셉니다. 방법을 요약한 문장(무엇을 했다)은 ②로 세지 않고, "왜 그 방법이 되는가"가 화면에 있을 때만 ②로 셉니다. "있음"이라도 원문과 내용이 다르거나 수치·조건이 빠진 경우는 비고에 적었습니다.

| 논문 | 장 | ① 문제 | ② 핵심 통찰 | ④ 근거 | ⑤ 남은 한계 | 비고 |
|---|---|---|---|---|---|---|
| ToolBench | 9·10 | 있음(9장) | 없음 | 없음 | 있음(10장) | ①의 "계산기·검색 같은 몇 개, 사람이 쓴 호출 몇 건"은 원문 Table 1의 비교(앞 데이터는 실제 API가 아니거나 API 53~1,645개, 실제 호출 0~3,926회, 단일 도구)와 결이 다르고 수치가 없습니다. ④에 쓸 DFSDT 대 ReACT@N 통제 비교(Table 3)와 ToolLLaMA 결과(Table 4)가 없습니다. ⑤의 "통과 여부는 ChatGPT가 판정"은 원문이 주석 단계의 통과 기준을 명시하지 않아 단정할 수 없습니다(5절 끝) |
| APIGen | 11·12 | 있음(11장) | 없음 | 없음 | 있음(12장) | ②의 근거 문장("function-calling answers can be directly executed", §3.2)이 없습니다. 12장은 규모만 있고 Fig. 5 ablation(거른 데이터를 되돌려 넣으면 BFCL 하락)이 없습니다 |
| ToolACE | 13·14 | 있음(13장) | 없음 | 없음 | 있음(14장) | ④에 쓸 같은 25,000샘플 통제 비교(Appendix E.1 Table 6)가 없습니다. ⑤ "실행하지 않고 판정"은 원문이 의도한 설계(§2.3 "without the need for actual execution")이고 저자가 밝힌 한계(Appendix H: 복잡도 평가의 확장성, 일반 능력)는 화면에 없습니다. 제목의 "26,507개를 합성"은 원문과 다릅니다(5절 끝) |
| APIGen-MT | 15·16 | 있음(15장) | 해설에만(16장) | 없음 | 없음 | ②("정답 action을 먼저 검증한 뒤 대화로 펼침")가 16장 해설에만 있습니다. 16장은 규모(5K)와 겨냥 benchmark만 있고, 구축 단계 통제 비교(70% 대 28%)와 학습 결과(τ-bench 38.2 → 56.2)가 없습니다. 원문 Limitations 절의 네 한계가 없습니다 |
| Kimi K2 | 17·18 | 있음(17장) | 없음 | 없음 | 있음(18장) | ①을 "ToolACE의 합성 명세에 실제 서버 명세가 빠짐"으로 적었지만 원문 동기는 실제 환경의 구축 비용·복잡도·개인정보·접근성입니다(§3.1.1). 원문에 통제 비교가 없는데 "통제 비교 없음" 표기가 없습니다. ⑤(시뮬레이션 충실도 한계)는 원문과 맞습니다 |
| TOUCAN | 19·20 | 있음(19장) | 없음 | 없음 | 없음 | ①을 "Kimi K2의 시뮬레이션 응답"으로 좁혔지만 원문 동기는 허용 라이선스 데이터 부족과 앞 데이터의 도구 다양성·실제 응답·multi-turn·규모 부족입니다. 확장 ablation(Fig. 9)과 Conclusion의 한계(인증 서버 제외, 2025-06 수집, 실제 실행 비용)가 없습니다 |
| DeepSeek-V3.2 | 21·22 | 있음(21장) | 없음 | 없음 | 없음 | ①의 "TOUCAN 고정 궤적에는 RL 보상이 없음"은 원문 동기가 아닙니다. 원문은 TOUCAN을 인용하지 않고, 오픈 모델의 agent 일반화·지시 준수 격차를 동기로 듭니다(§1). §4.3의 합성 과제만으로 한 RL 비교가 없습니다 |
| Agent World Model | 23·24 | 있음(23장) | 있음(23장) | 없음 | 있음(24장) | ②는 오른쪽 샘플의 "같은 호출이면 같은 상태 전이"로 셉니다. ④에 쓸 Simulator 통제 비교(Table 4)와 검증 방식 비교(Table 9)가 없습니다. ⑤의 버그 74~83%는 EnvScaler 비교(88%·83%, 막힌 과제 57.1%·46.8%) 없이 AWM만 보여 원문 맥락과 다르게 읽힙니다(5절 끝) |
| Simulate to Generalize | 25·26 | 있음(25장) | 있음(25장) | 없음 | 해설에만(26장) | ②는 제목과 가운데 라벨("환경 없이 API 명세만으로, LLM이 상태를 추적")로 셉니다. 원문 §4.4 stateless 통제 비교가 없습니다. ⑤는 26장 해설의 수율(입력 과제의 절반가량)뿐이고 원문에는 한계 절이 없습니다. 25장 "상태 일관성은 LLM judge가 매 응답 확인"은 원문과 다릅니다(5절 끝) |
| ToolSpace | 27·28 | 있음(27장) | 없음 | 있음(28장) | 없음 | ④는 28장의 "실행 확인 간선이 LLM 판단 간선보다 확실히 낫다" 한 줄이고 수치와 조건(Qwen3.6-35B-A3B SFT, Table 3 다섯 benchmark)이 없습니다. ②(도구가 능력의 원자 단위이므로 조합은 실제 실행에서 캐야 함)가 없습니다 |

개수로 정리하면 다음과 같습니다.

- ①: 있음 10. 이 중 3편(Kimi K2, TOUCAN, DeepSeek-V3.2)은 원문 동기와 다릅니다. 수치가 있는 ①은 0편입니다.
- ②: 있음 2, 해설에만 1, 없음 7.
- ④: 있음 1, 없음 9. 있음 1편(ToolSpace)도 수치와 조건이 화면에 없습니다. "통제 비교 없음"을 밝힌 장은 0장입니다.
- ⑤: 있음 5, 해설에만 1, 없음 4. 있음 5편 중 원문이 스스로 밝힌 한계와 맞는 것은 3편(APIGen, Kimi K2, AWM)입니다.

## 2. 서사 표

칸마다 원문 위치를 괄호에 적었습니다. 인용은 원문 그대로입니다. "다음 ①"은 계보도에서 뒤에 오는 논문이 실제로 무엇을 문제로 삼았는지이며, 연결 여부 판정은 3절에서 합니다. 원문에 근거가 없는 칸은 "근거 없음"이라고 적었습니다.

### ToolBench (ToolLLM, arXiv 2307.16789)

| 박자 | 내용 | 원문 근거 |
|---|---|---|
| ① 문제 | 오픈 모델은 instruction tuning이 tool-use 영역을 다루지 않아 도구를 쓰지 못합니다. Vicuna·Alpaca는 프롬프트를 다듬어도 pass rate 0입니다. 앞 데이터는 실제 API가 아니거나(APIBench 1,645개, ToolAlpaca 400개는 실제 호출 0회) 범위가 작고(API-Bank 53개), 단일 도구에 묶이며, 실제 응답을 받지 않는 경우가 있습니다 | Abstract "current instruction tuning largely focuses on basic language tasks but ignores the tool-use domain", §1 Table 1, §3.2 Table 4 |
| ② 핵심 통찰 | 실제 API 응답을 보며 여러 경로를 펼쳐야 풀이 경로를 얻을 수 있습니다. ReACT는 한 방향만 탐색해 GPT-4도 유효 경로를 자주 찾지 못하므로, 되돌아갈 수 있는 DFS 결정 트리로 탐색 공간을 넓힙니다 | §2.3 "even GPT-4 often fails to find a valid solution path", "expand the search space and increase the possibility of finding a valid path" |
| ④ 근거 | 통제 비교(주석 방법): ChatGPT에서 같은 비용으로 맞춘 ReACT@N 평균 pass rate 44.5% 대 DFSDT 63.8%입니다. 데이터 자체는 통제 비교 없음(앞 데이터로 같은 모델을 학습한 비교가 없음). headline: LLaMA-2 7B를 126,486 instance로 학습한 ToolLLaMA(DFSDT)가 평균 pass 66.7%, win 60.0%로 teacher ChatGPT-DFSDT(64.8%, 64.3%)와 비슷합니다 | §3.1 Table 3, §3.2 Table 4 |
| ⑤ 남은 한계 | 원문에 한계 절은 없습니다. RapidAPI API가 시간에 따라 바뀌어 고정 정답 경로를 둘 수 없으므로 평가는 ChatGPT 기반 ToolEval(사람과 pass rate 일치 87.1%)로 합니다. 주석 단계에서 "passed" 경로만 남긴다고 적지만 통과 기준을 따로 밝히지 않으며, 실행 결과로 정답을 확인하는 단계는 없습니다 | §3.1 "Considering the API's temporal variability on RapidAPI", "agreement of 87.1%", §2.3 "only retain those passed solution paths" |
| 다음 ① | APIGen은 ToolBench를 포함한 앞 agent 데이터가 "not rigorously verified"이고 noisy하다고 지적합니다 | 2406.18518 §2 |

### APIGen (arXiv 2406.18518)

| 박자 | 내용 | 원문 근거 |
|---|---|---|
| ① 문제 | 기존 function-calling 데이터는 대부분 정적이고 충분히 검증되지 않아 잡음이 섞여 있고, 새 API를 만나면 성능이 떨어집니다. 원문은 이 잡음을 비율로 재지 않았습니다. 대신 자기 파이프라인에서 생성 모델별 통과율이 34.42%~84.15%라 검증하지 않으면 상당수가 틀린 데이터임을 보입니다 | §1 "Current datasets are largely static and lack comprehensive verification", §2 "most of these datasets were not rigorously verified, and usually contain noisy data", §4.2 Table 1 |
| ② 핵심 통찰 | 채팅 데이터와 달리 function-calling 답은 해당 API로 직접 실행할 수 있으므로, 형식·실행·의미를 차례로 확인해 정답을 거를 수 있습니다 | §3.2 "unlike synthetic chat data which can be difficult to evaluate, function-calling answers can be directly executed via their corresponding APIs" |
| ④ 근거 | 통제 비교: 2단계(실행)와 3단계(의미)에서 걸러진 데이터를 학습 세트에 되돌려 넣으면 BFCL 성능이 떨어지고, 1B 모델에서 더 크게 떨어집니다(수치는 Fig. 5 그림에만 있음). headline: DeepSeek-Coder-7B-instruct-v1.5를 학습한 xLAM-7B(FC)가 BFCL overall 85.65%로 2024-06-15 기준 6위입니다 | §5.2 Fig. 5 "using these filtered datasets for training harms the final performance", Table 2 |
| ⑤ 남은 한계 | REST API와 Python 함수만 다루고, 생성 절차는 단일 turn function calling만 구현했습니다. 저자는 multi-turn과 agent·도구 사이의 복잡한 상호작용으로 넓히겠다고 적습니다 | §6 "it currently only implements the generation procedure for single-turn function calling", "extend the framework to handle multi-turn" |
| 다음 ① | ToolACE는 공개 API에 기대는 기존 방식이 단일 turn과 제한된 zero-shot에 머문다고 지적합니다. APIGen-MT는 APIGen이 단일 turn에 집중한다고 직접 적습니다 | 2409.00920 §1, 2504.03601 §1 "APIGen [26] introduced techniques for generating single-turn function calling data" |

### ToolACE (arXiv 2409.00920)

| 박자 | 내용 | 원문 근거 |
|---|---|---|
| ① 문제 | 실제 function-calling 데이터는 모으기 어렵고, 기존 합성 파이프라인은 커버리지와 정확성이 부족합니다. 기존 방식은 공개 API에 기대 zero-shot 능력과 단일 turn에 묶이고, 의존 호출·multi-turn을 다루지 못합니다 | Abstract "synthetic data from existing pipelines often lack coverage and accuracy", §1 "They mainly rely on existing public APIs for task construction, which restricts their zero-shot capabilities and applicability to single-turn queries" |
| ② 핵심 통찰 | 사전학습 코퍼스의 API 문서에 API 도메인과 기능이 다양하게 들어 있으므로 LLM이 API 명세 자체를 진화시켜 커버리지를 넓힐 수 있고, function call은 API 정의의 형식과 엄격히 맞아야 하므로 실행 없이도 규칙으로 상당 부분 검증할 수 있습니다 | §2.1 "the pretraining data for LLMs encompasses one of the most diverse sources of human corpus", §2.3 "function-calling data is more verifiable ... a successful function call must strictly match the format" |
| ④ 근거 | 통제 비교: LLaMA-3.1-8B-Instruct에 같은 25,000샘플을 학습하면 BFCL overall이 ToolLLM 데이터 24.90, xLAM(APIGen) 데이터 40.51, ToolACE 58.19이고, 무관 질의 거절(Irrel)은 4.41, 11.87, 86.42입니다. 검증 ablation: 검증 없음·규칙만·이중 검증 순으로 좋아집니다(수치는 Fig. 3 그림에만 있음). 다양성 ablation: 약 30,000샘플을 고정하고 API 군집 6·14·30개로 넓히면 overall이 오릅니다(Fig. 5) | Appendix E.1 Table 6, §3.3.1 Fig. 3, §3.3.3 |
| ⑤ 남은 한계 | 저자가 밝힌 한계는 둘입니다. 복잡도 평가는 학습할 모델 크기에 따라 계산량이 커져 확장성이 떨어지고, 일반 능력은 여전히 GPT-4에 못 미칩니다. 원문은 실제 실행을 하지 않는 것을 한계가 아니라 효율의 장점으로 적습니다. 도구 응답도 LLM이 시뮬레이션합니다(모델 검증 층의 "Tool Response Check") | Appendix H Limitations, §2.3 "without the need for actual execution, which enhances efficiency", "simulated tool responses" |
| 다음 ① | Kimi K2는 ToolACE를 인용하지 않습니다. K2의 ①은 실제 환경 구축 비용이며 ACEBench의 합성 틀에서 영감을 받았다고 적습니다. Simulate to Generalize는 ToolACE를 읽기 전용 API 위주 데이터로 분류하고 AppWorld에서 3/7 모델의 성능을 zero-shot 아래로 떨어뜨린다고 보고합니다 | 2507.20534 §3.1.1, 2607.16900 §4.2 |

### APIGen-MT (arXiv 2504.03601)

| 박자 | 내용 | 원문 근거 |
|---|---|---|
| ① 문제 | 실제 사람과 agent의 multi-turn 상호작용 데이터는 드물고 손으로 모으기 비쌉니다. APIGen 같은 접근은 단일 turn에 집중하고, multi-turn을 다룬 다른 데이터는 사람과 agent의 주고받음이 없습니다. 원문은 이 부족을 비율로 재지 않았습니다 | Abstract "such data is scarce and expensive to collect manually", §1 "these approaches primarily focus on single-turn interactions", "lack human-agent interplay" |
| ② 핵심 통찰 | 정답 action과 기대 출력을 가진 task blueprint를 먼저 검증하고 그 뒤에 대화를 시뮬레이션하면, 대화의 자연스러움과 정답의 검증 가능성을 분리해 둘 다 얻을 수 있습니다 | §3.2.2 "it provides verifiability by grounding interaction data in pre-validated task configurations", "isolates issues in task design from those in conversational modeling" |
| ④ 근거 | 구축 단계 통제 비교: 같은 Phase 1에서 reflection 피드백을 넣으면 task 구성 성공률이 28%에서 70%가 됩니다. 학습은 통제 비교 없음(다른 데이터 대비 비교가 없음): xLAM-2-70b-fc-r이 τ-bench 평균 56.2%로 Llama 3.1 70B Instruct 38.2%보다 높고, BFCL v3 overall 78.19%로 1위입니다. 학습에는 APIGen-MT 궤적과 함께 APIGen function-calling 데이터와 다른 agent 데이터를 섞었고, 과제는 τ-bench의 API(읽기 15, 쓰기 13)와 정책으로 만들었습니다 | §4.3 Figure 4 표 "Task Config. S.R. w/o Agentic Feedback 28%", §5.2 Table 2·Table 1, §5.1 "we also jointly train ... with function-calling data from [26]", §4.3 |
| ⑤ 남은 한계 | 시뮬레이션 사용자의 무작위성이 남고, Phase 2에서 실패한 궤적을 버리며, 다단계 검증의 계산 비용이 크고, 다른 도메인과 RL로의 확장이 남았습니다. 환경은 τ-bench의 Retail·Airline 두 도메인뿐입니다 | §6 "Limitations and future directions", §4.3 |
| 다음 ① | 계보도에서 APIGen-MT 뒤 노드는 없습니다. AWM은 APIGen-MT를 benchmark 전용 환경에 맞춘 학습의 예로 들어 대비합니다 | 2602.10090 §1 "trains agents using benchmark-specific environments ... (Prabhakar et al., 2025)" |

### Kimi K2 (arXiv 2507.20534)

| 박자 | 내용 | 원문 근거 |
|---|---|---|
| ① 문제 | 실제 환경은 풍부한 상호작용 신호를 주지만 비용, 복잡도, 개인정보, 접근성 때문에 대규모로 구축하기 어렵습니다. 원문은 앞 tool 데이터의 도구 수 부족을 동기로 들지 않습니다 | §3.1.1 "while real-world environments provide rich and authentic interaction signals, they are often difficult to construct at scale due to cost, complexity, privacy and accessibility constraints" |
| ② 핵심 통찰 | 상태를 유지하는 도구 시뮬레이터를 world model처럼 쓰면 실제 환경 없이 수천 agent 규모로 궤적을 늘릴 수 있고, 진정성이 중요한 코딩·SWE만 실제 sandbox로 보완하면 커버리지와 진정성을 함께 얻습니다 | §3.1.1 "A sophisticated tool simulator (functionally equivalent to a world model)", "Hybrid Approach with Real Execution Environments" |
| ④ 근거 | 통제 비교 없음(데이터 ablation이 없음). headline: Kimi-K2-Instruct가 τ²-Bench 66.1, ACEBench(En) 76.5입니다. 이 값은 사전학습·SFT·RL 전체를 거친 모델의 결과이고 tool 데이터만의 효과가 아닙니다. tool 데이터 규모는 "tens of thousands"라는 표현뿐입니다 | Abstract, §4 Table, §3.1.1 |
| ⑤ 남은 한계 | 저자가 시뮬레이션 충실도의 한계를 인정하고 코딩·SWE에만 실제 실행 sandbox를 씁니다. 실제 MCP 도구 3000+는 명세만 가져오고 도구 실행은 시뮬레이터가 맡습니다. 데이터는 공개되지 않았습니다 | §3.1.1 "we acknowledge the inherent limitation of simulation fidelity", "we directly fetch 3000+ real MCP ... tool specs" |
| 다음 ① | TOUCAN은 앞 데이터가 실제 도구 응답이 없다고 지적하고, Kimi-K2·GLM-4.5 보고서가 보인 대규모 궤적의 가치를 공개 데이터로 대신하겠다고 적습니다 | 2510.01179 §1 "lack of authentic tool responses", "Toucan provides an open-source alternative" |

### TOUCAN (arXiv 2510.01179)

| 박자 | 내용 | 원문 근거 |
|---|---|---|
| ① 문제 | 오픈 커뮤니티에는 허용 라이선스의 고품질 tool-agent 학습 데이터가 없습니다. 앞 데이터(ToolLLM, APIGen, ToolACE, APIGen-MT)는 도구 다양성이 제한되거나, 실제 도구 응답이 없거나, 단일 turn이거나, 규모가 작습니다. 원문은 이 부족을 비율로 재지 않았습니다 | Abstract "constrained by the lack of high quality permissively licensed tool-agentic training data", §1 "restricted tool diversity, lack of authentic tool responses, focus on single-turn conversations ... or insufficient scale" |
| ② 핵심 통찰 | MCP가 도구 인터페이스를 표준화했으므로, 공개 MCP 서버를 그대로 실행 환경으로 붙이면 실제 도구 응답이 담긴 궤적을 서버 수만큼 넓힐 수 있습니다 | §1 "MCP ... simplifying the process for LLM agents to discover, invoke, and execute external tools", "can be seamlessly extended to new tools via the MCP standard" |
| ④ 근거 | 통제 비교(확장 ablation): Qwen2.5-14B-Instruct에 확장을 차례로 더하면 BFCL v3 57.69 → 단일 turn 60.16 → 무관 질의 64.74 → persona 64.56 → multi-turn 65.09이고, τ-bench Retail은 44.46 → 36.95 → 41.63 → 43.70 → 48.48입니다. 실제 실행한 단일 turn 궤적만으로는 τ-bench Retail이 기저보다 7.5점 떨어지고 multi-turn 확장 뒤에야 기저를 넘습니다. 앞 데이터와의 통제 비교는 없습니다 | §4.3 Figure 9 표 |
| ⑤ 남은 한계 | 2025년 6월에 수집했고, API 키나 계정 설정이 필요한 서버(Notion, GitHub 등)를 뺐습니다. 실제 도구 실행은 느리고 비싸 모두가 쓸 수 없으므로, 저자는 도구 실행을 시뮬레이션하는 전문 LLM을 다음 과제로 꼽습니다. 궤적은 정답 대신 LLM judge(완결성·간결성)로 거르므로 RL 보상으로 쓸 정답 판정기가 없습니다 | §5 "We excluded MCP servers requiring special configurations", "real tool execution ... is often slow and costly", §3.1 Stage 5 |
| 다음 ① | DeepSeek-V3.2는 TOUCAN을 인용하지 않습니다. ToolSpace는 Toucan-1.5M의 실제 실행 trace를 원천 재료로 쓰고, 문제는 data-centric 환경 합성에서 가져옵니다 | 2512.02556 본문 검색, 2611.05036 §4.1.1 "Toucan-1.5M ... synthetic instructions but real executions" |

### DeepSeek-V3.2 (arXiv 2512.02556)

| 박자 | 내용 | 원문 근거 |
|---|---|---|
| ① 문제 | agent 문맥에서 오픈 모델은 독점 모델보다 일반화와 지시 준수가 뒤처지고, post-training 계산 투자가 부족해 어려운 과제에서 약합니다. 원문은 앞 tool 데이터의 한계(고정 궤적, RL 보상 부재)를 동기로 들지 않습니다 | §1 "in the context of AI agents, open-source models demonstrate a marked lag in generalization and instruction-following capabilities", "insufficient computational investment during the post-training phase" |
| ② 핵심 통찰 | 풀기는 어렵지만 검증은 쉬운 과제를 만들면 RL 보상을 자동으로 줄 수 있습니다. 그래서 환경·도구·과제와 함께 solution 함수와 verification 함수를 합성하고, solution은 도구 인터페이스로만 풀게 제한합니다 | §3 General Agent "These tasks are hard to solve but easy to verify", "ensuring the task can only be solved through the tool interface" |
| ④ 근거 | 통제 비교: DeepSeek-V3.2-SFT에서 non-thinking 모드로 합성 general agent 과제만 써서 RL하면 τ²-Bench, MCP-Mark, MCP-Universe가 크게 오르고, code·search 환경에서만 RL한 DeepSeek-V3.2-Exp는 이 benchmark에서 오르지 않습니다(수치는 Fig. 5 그림에만 있음). 난이도: 합성 과제 50개 표본에서 pass@1은 DeepSeek-V3.2-Exp 12%, GPT-5-Thinking 62%입니다 | §4.3 Fig. 5 "large-scale RL on synthetic data yields substantial improvements", Table 5 |
| ⑤ 남은 한계 | 근거 없음. 원문 한계 절은 모델 전반(세계 지식, token 효율, 복잡한 과제)만 다루고 합성 파이프라인의 한계는 적지 않습니다. 합성 파이프라인과 환경을 공개하지 않았다는 점은 AWM이 지적합니다 | §5 Limitation, 2602.10090 §1 "neither of them releases the generation pipeline nor open-sources their environments" |
| 다음 ① | AWM이 DeepSeek-V3.2의 code 기반 환경 합성을 유망하다고 보면서, 파이프라인과 환경이 공개되지 않았다고 지적합니다 | 2602.10090 §1 |

### Agent World Model (arXiv 2602.10090)

| 박자 | 내용 | 원문 근거 |
|---|---|---|
| ① 문제 | 실제 환경은 공개 API가 없고 수천 번 상호작용하기 비쌉니다. 사람이 만든 환경은 τ²-bench 3개, TheMCPCompany 5개뿐입니다. LLM이 상태 전이를 생성하는 시뮬레이션 환경은 hallucination 때문에 믿기 어렵고 추론 비용이 큽니다. DeepSeek-V3.2는 code 기반 합성 환경을 만들었지만 파이프라인과 환경을 공개하지 않았습니다 | §1 "τ²-bench ... and TheMCPCompany ... only contain three and five environments", "this approach is not reliable or efficient due to the hallucination issue", "neither of them releases the generation pipeline" |
| ② 핵심 통찰 | 환경을 code로 구현하고 DB에 상태를 두면 상태 전이를 통제해 일관성을 보장할 수 있고, DB 상태에 접근할 수 있으니 보상도 신뢰할 수 있게 설계할 수 있습니다 | Abstract "code-driven and backed by databases, providing more reliable and consistent state transitions than environments simulated by LLMs", §1 "it can control the state transition and ensure the consistency" |
| ④ 근거 | 통제 비교 1(환경): 같은 과제·도구 집합에서 GPT-5가 상태 전이를 생성하는 Simulator 환경과 비교하면, Qwen3-8B RL 뒤 BFCLv3 overall이 Simulator 52.53 대 AWM 65.94(기저 53.83), τ²-bench Pass@1이 31.30 대 33.45입니다. 통제 비교 2(보상): 4B에서 LLM만 판정 51.92, code만 판정 55.66, code-augmented judge 64.50(BFCLv3)입니다. 학습은 526개 환경, 3,315과제의 부분집합입니다 | §5.1 Baselines "using the same tasks and toolsets as AWM", §5.2 Table 4, §6.2 Table 9, §5.1 Implementation |
| ⑤ 남은 한계 | 표본 100개 환경의 74%(GPT-5.1 판정)·83%(Claude-4.5 판정)에 버그가 하나 이상 있고, 같은 조건에서 EnvScaler는 88%·83%입니다. 버그로 막힌 과제는 AWM 14.0%·11.5%, EnvScaler 57.1%·46.8%이고, RL 중 환경 오류는 약 4%입니다. 생성 과정이 고정되어 스스로 진화하지 못하고, self-correction은 실행 오류만 고치며, 여러 환경에 걸친 과제를 합성하지 않습니다. 대화형 사용자와 거절 상황도 다루지 않습니다 | §6.1 Table 6, Limitations "Opportunities for Self-Evolving", "synthesizing tasks that span multiple scenarios or environments represents another promising area", §5.2 "AWM does not target conversational interaction ... omits refusal scenarios" |
| 다음 ① | ToolSpace는 AWM을 data-centric 환경 합성으로 묶고, 그 순서 때문에 도구 인터페이스가 실제와 어긋나고 조합이 실행으로 확인되지 않으며 과제가 한 환경에 갇힌다고 지적합니다. Simulate to Generalize는 AWM을 인용하지 않습니다 | 2611.05036 §1, 2607.16900 본문 검색 |

### Simulate to Generalize (SimSAT, arXiv 2607.16900 v3)

| 박자 | 내용 | 원문 근거 |
|---|---|---|
| ① 문제 | 기존 합성 데이터는 대부분 읽기 전용 API에 머물고, stateful 데이터를 만드는 접근은 실제 상태로 채운 완전한 실행 환경을 전제합니다. 환경을 넓힐수록 엔지니어링 부담과 다양한 상태 구성을 채우는 부담이 커져 확장이 막힙니다. 원문이 인용한 전제 사례는 CoEvolve와 Trajectory2Task이며 AWM·DeepSeek-V3.2는 인용하지 않습니다 | Abstract "bottlenecked by the immense effort required to implement and populate fully-executable environments", §1 "primarily focus on read-only APIs", "they typically assume access to fully implemented environments", 참고문헌 |
| ② 핵심 통찰 | 사전학습으로 세계 지식을 익힌 LLM은 API 명세·인자·과제·이전 기록이 주어지면 상태 변화를 반영한 응답을 만드는 world model로 쓸 수 있으므로, 환경 범위를 넓히는 일이 API 명세를 정의하는 일로 가벼워집니다 | §1 "Our key conjecture is that modern LLMs ... can function as dynamic digital world models", "turns the formidable challenge of expanding environment coverage into the lightweight task of defining API specifications" |
| ④ 근거 | 통제 비교: 같은 파이프라인에서 이전 호출 기록을 보지 않는 stateless simulator로 만든 궤적과 비교하면 28개 모델·split 조합 모두에서 SimSAT가 높습니다. Qwen3.5-9B AppWorld Test-N TGC는 zero-shot 25.2, stateless 58.7, SimSAT 74.5입니다. 폭 통제: 궤적 3,524개로 고정하고 도메인을 3개에서 12개로 넓히면 Qwen3.5-9B 종합이 62.5%에서 67.7%로 오릅니다. 다른 공개 데이터 대비(데이터 양은 맞추지 않음): 같은 모델에서 ToolACE 18.6, Nemotron 31.9입니다. 실행 환경 기반 데이터와 같은 예산으로 비교한 실험은 없습니다 | §4.1 "Stateless simulator", §4.4, Table 1, §4.5 Figure 3 |
| ⑤ 남은 한계 | 근거 없음(원문에 한계 절이 없음). 원문 수치로 보이는 단서는 셋입니다. 입력 과제 중 궤적으로 남는 비율이 Python 59.62%, JSON 47.58%입니다. 의미 검사 judge는 읽기 API 응답에만 붙고 쓰기 API는 schema만 확인합니다. 쓰기 뒤 읽기 469개 호출에서 상태와 맞는 응답은 88.7%입니다 | Appendix A.1 Table 6, Appendix E.5 "only for read-only (HTTP GET) APIs", §4.7 |
| 다음 ① | ToolSpace는 Simia·GenEnv 같은 LLM world model 방식을 "feedback is prone to hallucination and state consistency is difficult to guarantee"라고 지적합니다(SimSAT 자체는 인용하지 않음). AWM의 Simulator 통제 비교도 RL에서는 LLM 시뮬레이션 환경이 code 환경보다 낮다고 보입니다 | 2611.05036 §1, 2602.10090 Table 4 |

### ToolSpace (arXiv 2611.05036)

| 박자 | 내용 | 원문 근거 |
|---|---|---|
| ① 문제 | 기존 MCP 환경 합성은 DB와 시나리오를 먼저 만들고 도구·과제를 파생하는 data-centric 순서라 세 가지가 막힙니다. 합성한 도구 인터페이스가 실제 도구와 어긋나고, 도구 조합을 무작위 연결이나 얕은 LLM 판단으로 정해 실행 근거가 없으며, 과제가 한 환경에 갇힙니다. 원문은 이 문제를 비율로 재지 않았습니다 | Abstract "tool interfaces may not match real ones, tool compositions are not grounded in execution, and tasks rarely span more than one environment", §1 세 항목 |
| ② 핵심 통찰 | agent 실행에서 능력의 원자 단위는 환경 데이터가 아니라 도구이므로, 실제 실행 trace에서 도구 사이의 연결과 상태 전달을 모델링하면 과제의 복잡도가 한 환경의 데이터 규모가 아니라 실제 도구 조합 공간에서 나옵니다 | §1 "tools are the atomic units of capability growth, not static environment data", "The complexity of synthesized tasks then arises from expanding the real tool-composition space" |
| ④ 근거 | 통제 비교: Qwen3.6-35B-A3B SFT에서 실행으로 확인한 간선을 LLM이 판단한 간선으로 바꾸면 AutomationBench 45.8 → 37.8, SkillsBench 42.4 → 36.4, BFCL V4 74.3 → 66.9, τ³-Bench Banking 34.0 → 26.7, OfficeQA Pro 48.9 → 43.5입니다(세 번 평균). 같은 backbone(Qwen3-8B)의 다른 환경 합성 모델과 비교하면 일곱 benchmark 평균이 Qwen3-8B 7.2, EnvScaler 8.4, AWM 7.8, Simulator 4.0, ToolSpace 19.6이지만 teacher·데이터 양·학습 방식이 달라 통제가 아닙니다 | §6.4 Table 3, §6.1 "all ToolSpace results are averaged over three independent runs", §6.2 Table 1 |
| ⑤ 남은 한계 | 근거 없음(원문에 한계 절이 없음). 원문 수치로 보이는 단서는 셋입니다. teacher 궤적과 과제 역변환을 Kimi K3 하나가 만듭니다. 데이터를 절반에서 전체로 늘려도 모든 benchmark가 계속 올라 규모의 천장을 확인하지 못했습니다. 환경 합성 비용은 파일 수(55.3% 감소)로만 추정했고 token·시간·계산 비용은 재지 않았습니다 | §6.1 "We use Kimi K3 (K3) for both teacher-trajectory generation", §6.4 "no plateau", "exact token, time, and compute savings are not measured" |
| 다음 ① | 계보도에서 ToolSpace 뒤 노드는 없습니다. 2026 후보 Scaling Laws(SynthAPI)는 기존 code 환경 합성이 데이터 양만 늘려 어떤 속성이 성능을 좌우하는지 모른다고 지적합니다 | 2610.37648 §1 "these efforts primarily emphasize increasing data quantity" |

## 3. 연결 진단

현재 계보도(6장, `deck.src.js` 181~195줄)의 화살표는 10개입니다. 판정은 뒤 논문의 원문 ①이 앞 논문의 ⑤를 이어받는지로 했습니다. 연결 3개, 부분 연결 4개, 끊김 3개입니다.

| # | 화살표 | 판정 | 뒤 논문 ①의 실제 출처 | 제안 라벨(남은 한계) |
|---|---|---|---|---|
| 1 | ToolBench → APIGen | 부분 연결 | APIGen ①은 ToolBench를 포함한 앞 데이터 일반의 검증 부족입니다. ToolBench는 한계 절이 없어 ⑤가 원문에 직접 있지 않고, 주석 단계에 실행 결과로 정답을 확인하는 단계가 없다는 점을 이어받습니다 | "통과 기준이 실행 확인이 아님 · 앞 데이터 대부분 검증 없음" |
| 2 | APIGen → ToolACE | 부분 연결 | ToolACE ①의 "공개 API 의존, 단일 turn"은 APIGen ⑤(REST·Python만, 단일 turn)와 겹칩니다. 다만 ToolACE는 APIGen을 공개 API 기반 방법의 하나로 묶어 말할 뿐 APIGen의 한계를 직접 인용하지 않습니다 | "수집한 API 3,673개(21개 카테고리) · 단일 turn" |
| 3 | APIGen → APIGen-MT | 연결 | APIGen-MT ①이 APIGen의 단일 turn 한계를 직접 듭니다 | "단일 turn query-answer만 · multi-turn은 향후 과제" |
| 4 | ToolACE → Kimi K2 | 끊김 | Kimi K2는 ToolACE를 인용하지 않고, ①은 외부(실제 환경 구축의 비용·개인정보·접근성)에서 옵니다. 합성 도구 진화는 같은 방향의 방법일 뿐 한계를 이어받은 관계가 아닙니다 | 화살표를 "같은 방향(합성 명세 진화)" 점선으로 바꾸고, Kimi K2 노드에 출처 라벨 "실제 환경은 대규모 구축이 어려움(외부)"을 붙입니다 |
| 5 | Kimi K2 → TOUCAN | 부분 연결 | TOUCAN ①의 "실제 도구 응답 없음"과 "공개 대안"은 Kimi K2 ⑤(시뮬레이션 충실도, 비공개)와 맞지만, TOUCAN은 K2를 시뮬레이션 데이터로 지목하지 않고 앞 데이터 일반(ToolLLM, APIGen, ToolACE, APIGen-MT)을 듭니다 | "도구 실행을 시뮬레이션 · 데이터 비공개" |
| 6 | TOUCAN → DeepSeek-V3.2 | 끊김 | DeepSeek-V3.2는 TOUCAN을 인용하지 않습니다. ①은 외부(오픈 모델의 agent 일반화·지시 준수 격차, post-training 계산 부족)입니다. TOUCAN ⑤(LLM judge로 거른 궤적이라 정답 판정기가 없음)와 DeepSeek-V3.2 ②(검증은 쉬운 과제)는 내용상 이어지지만 원문 근거가 없습니다 | 화살표를 지우고 DeepSeek-V3.2를 환경 갈래의 출발 노드로 두며, 출처 라벨 "오픈 모델의 agent 일반화 격차(외부)"를 붙입니다. 내용상 대비를 남기려면 해설 한 줄로 "TOUCAN 궤적에는 정답 판정기가 없음"을 적습니다 |
| 7 | DeepSeek-V3.2 → AWM | 연결 | AWM ①이 DeepSeek-V3.2를 직접 인용해 "파이프라인과 환경 비공개"를 문제로 삼습니다. DeepSeek-V3.2 원문에는 이 ⑤가 없으므로 라벨은 AWM이 지적한 한계로 씁니다 | "합성 환경 1,827개 · 파이프라인과 환경 비공개(AWM 지적)" |
| 8 | AWM → ToolSpace | 연결 | AWM ⑤(여러 환경에 걸친 과제 합성 없음)가 ToolSpace ①(과제가 한 환경에 갇힘)이 되고, ToolSpace는 AWM을 data-centric 합성으로 묶어 직접 비교합니다 | "시나리오 → DB → 도구 순서 · 과제는 한 환경 안" |
| 9 | TOUCAN → ToolSpace | 부분 연결 | ToolSpace는 Toucan-1.5M의 실제 실행 trace를 원천 재료로 씁니다. 관계는 "원천"이고 TOUCAN ⑤를 문제로 삼지는 않습니다 | 화살표 라벨을 "원천: 실제 MCP 실행 trace 1.5M"으로 바꾸고 점선으로 구분합니다. ToolBench(16,464 API, 약 469K 호출)도 같은 원천이라 ToolBench → ToolSpace 원천 점선을 더할 수 있습니다 |
| 10 | AWM ⇢ Simulate to Generalize | 끊김 | Simulate to Generalize는 AWM을 인용하지 않습니다. ①은 완전한 실행 환경을 전제하는 stateful 합성 일반(CoEvolve, Trajectory2Task)의 구축·상태 채우기 비용입니다 | 점선을 "대조" 관계로 유지하되 라벨을 "대조: code 환경은 앱마다 구축 · 상태 채우기 비용"으로 쓰고, 화면에 "원문은 AWM을 인용하지 않음"을 밝힙니다 |

끊긴 3개 중 4번과 6번은 뒤 논문의 ①이 외부 사건(실제 환경 구축의 어려움, 오픈 모델의 agent 격차)에서 왔으므로, 화살표를 억지로 잇기보다 노드에 출처 라벨을 붙이는 쪽이 원문과 맞습니다. 그러면 계보도는 "SFT 갈래 안의 연결(1~3, 5)"과 "환경 갈래 안의 연결(7, 8)"이 이어지고, 두 갈래 사이에는 원천 관계(9)와 외부에서 온 출발점(6)이 놓입니다. 10번은 방향이 반대인 선택지라는 deck의 의도를 살리되, 라벨에 대조 대상과 출처를 함께 적습니다. 부분 연결 1·2·5번은 라벨에 실제로 이어받은 부분만 씁니다.

## 4. 통념을 뒤집은 논문

### ToolSpace: 단독 장 추천

- 통념: 도구를 어떤 순서로 이어 쓰는지는 LLM이 그럴듯하게 정해도 됩니다. data-centric 환경 합성(EnvScaler, AWM 등)은 도구 연결 그래프를 무작위 연결이나 얕은 LLM 판단으로 만듭니다(2611.05036 §1 "Inauthentic tool orchestration").
- 반례와 조건: Qwen3.6-35B-A3B SFT, 같은 ToolSpace 파이프라인에서 간선만 LLM 판단으로 바꾸면 다섯 benchmark가 모두 떨어집니다. AutomationBench 45.8 → 37.8, SkillsBench 42.4 → 36.4, BFCL V4 74.3 → 66.9, τ³-Bench Banking 34.0 → 26.7, OfficeQA Pro 48.9 → 43.5입니다. 하락 폭은 state 간선을 아예 뺀 경우와 비슷합니다(§6.4 Table 3 "LLM-judged edges degrade every benchmark almost as much as removing state edges, so edges must be witnessed by execution rather than merely plausible").
- 단서: 모델 하나(35B), SFT 한 가지 설정입니다. LLM-judged 간선을 만든 모델과 프롬프트는 이번 확인에서 본문에서 찾지 못했습니다. 다른 환경 합성 방법과의 8B 비교(평균 19.6 대 EnvScaler 8.4, AWM 7.8)는 teacher와 데이터 양이 달라 통제가 아닙니다.
- 현재 deck은 이 결과를 28장 한 줄 인용으로만 둡니다. 단독 장을 만들면 28장은 파이프라인·규모와 ⑤ 중심으로 바꿉니다.
- 제안 제목: "통념: 도구 조합은 LLM이 그럴듯하게 정하면 된다 → ToolSpace: 같은 35B SFT에서 LLM 판단 간선은 다섯 benchmark 모두 실행 확인 간선보다 낮다"

### Scaling Laws (SynthAPI, 2026 후보): 단독 장 추천

- 통념: 환경 합성 데이터는 과제 수를 늘리면 좋아집니다. 원문은 기존 code 환경 합성(AWM, EnvScaler 등)이 "primarily emphasize increasing data quantity"라고 지적합니다(2610.37648 §1).
- 반례와 조건: Qwen3.5 계열 네 크기를 SFT한 849개 모델에서, 9B 기준 과제 예산을 고정하고 앱 수(A)와 앱당 과제 수(T)를 나누면 64~512과제에서는 앱 8개가 가장 좋지만 4,096과제부터는 앱 64개가 분명히 좋고 성능 상한도 앱 수와 함께 오릅니다. 과제당 DB 상태 수도 32~512에서는 1개, 512~4,096에서는 2개, 그 위에서는 4개가 가장 좋습니다(§4.2 Fig. 2). 앱·DB 구성을 넣은 scaling law는 상위 25% FLOPs 구간을 외삽할 때 MAE 0.0285로, 과제 수만 쓴 law의 0.1706보다 훨씬 작습니다(§4.3).
- 단서: 반례는 "예산이 클 때"만 성립하고 작은 예산에서는 통념대로 적은 앱에 집중하는 편이 낫습니다. 진단 세트는 AppWorld와 SynthAPI-Holdout(같은 파이프라인의 held-out)이고, 저자도 law가 한 파이프라인에서만 검증되었고 사용자 시뮬레이션이 없다고 밝힙니다(§5). Simulate to Generalize의 도메인 폭 실험(같은 3,524궤적에서 3 → 12도메인, 62.5% → 67.7%, 2607.16900 §4.5)이 같은 방향의 독립 근거입니다.
- 현재 deck은 34장 카드 한 장에 결론 문장과 규모(458,752, 849)만 둡니다. 단독 장을 만들면 34장의 Scaling Laws 카드는 ①②한 줄로 줄입니다.
- 제안 제목: "통념: 과제를 늘리면 된다 → Scaling Laws: 과제 4,096개를 넘으면 같은 예산을 앱 64개에 나눈 쪽이 앱 8개보다 높다"

### Simulate to Generalize: 조건부

- 통념: stateful agent 데이터에는 상태를 실제로 바꾸는 실행 환경이 필요합니다(2607.16900 §1 "they typically assume access to fully implemented environments").
- 반례와 조건: 실행 환경 없이 LLM simulator가 상태를 추적한 궤적 13,506개로 SFT하면, 학습에 없던 AppWorld·OfficeBench에서 Qwen3.5-9B AppWorld Test-N TGC가 25.2에서 74.5로 오릅니다. 같은 파이프라인의 stateless simulator(58.7)보다 28개 조합 모두에서 높습니다(§4.2 Table 1, §4.4).
- 조건부로 둔 이유: "환경 없이도 된다"를 뒷받침하는 통제 비교는 "상태 추적 시뮬레이션 대 상태 없는 시뮬레이션"이지 "시뮬레이션 대 실행 환경"이 아닙니다. 실행 환경과 같은 예산으로 비교한 실험이 원문에 없습니다. 반대 방향의 통제 비교는 있습니다. AWM은 같은 과제·도구에서 GPT-5 시뮬레이션 환경으로 RL한 Simulator가 code 환경보다 낮다고 보고합니다(Qwen3-8B BFCLv3 52.53 대 65.94, 2602.10090 Table 4). Scaling Laws의 code 환경 SFT(SynthAPI-Big)는 AppWorld Test-C에서 SimSAT보다 4B 7.6점, 9B 11.6점 높지만 데이터 양과 학습 방식이 달라 통제가 아니라고 저자가 밝힙니다(2610.37648 §4.4).
- 받는 조건: 단독 장을 둔다면 제목을 "SFT 데이터에 한해"로 한정하고, 같은 장에 AWM의 RL 반대 결과를 나란히 둡니다. 받지 않으면 25·26장의 ④⑤에 stateless 비교와 AWM 반대 결과를 한 줄씩 둡니다.
- 제안 제목: "통념: stateful 데이터에는 실행 환경이 필요 → Simulate to Generalize: SFT에서는 상태를 추적하는 LLM simulator 궤적으로 AppWorld 25.2가 74.5로(RL에서는 반대 결과, AWM)"

### 후보에서 뺀 것

- ToolACE의 "같은 25,000샘플에서 ToolLLM 데이터 24.90, ToolACE 58.19"(2409.00920 Appendix E.1 Table 6)는 "실제 API 실행 데이터가 합성 명세 데이터보다 낫다"는 통념의 반례로 읽힐 수 있습니다. 원문은 이 차이를 ToolLLM 데이터가 multi-step·의존 호출에 집중해 BFCL로 일반화하지 못한 탓으로 돌리고, 평가가 BFCL 하나라 출처 효과와 형식 효과를 나눌 수 없습니다. ToolACE 구축 장의 ④로만 씁니다.
- TOUCAN의 "실제 실행 단일 turn 궤적만 넣으면 τ-bench Retail이 44.46에서 36.95로 떨어짐"(2510.01179 Figure 9)은 "실제 실행 궤적이면 좋아진다"의 반례 성격이 있지만, 원문은 확장을 차례로 더하는 ablation으로만 쓰고 원인을 분석하지 않습니다. TOUCAN 구축 장의 ④로 두고 "multi-turn 확장 뒤에야 기저를 넘음"을 함께 적습니다.
- AWM의 Simulator 비교는 AWM 자신의 ②를 입증하는 ④이고 통념을 뒤집는 결과가 아닙니다. AWM 구축 장의 ④와 Simulate to Generalize의 반대 근거로 씁니다.

## 5. 수정 계획

모든 장에 공통으로 적용할 변경은 네 가지입니다. ①을 원문 동기로 맞추고 원문에 수치가 있으면 넣습니다. ②를 해설에서 화면 본문으로 올립니다. ④의 조건(모델, 예산, 비교 대상)을 화면 본문에 두고 원문에 학습 통제 비교가 없는 Kimi K2·APIGen-MT(학습)·DeepSeek-V3.2(앞 데이터 대비)는 "통제 비교 없음"을 밝힙니다. 구축 장 제목을 "막힌 점 → 바꾼 것 → 통제 비교 결과" 꼴로 바꿉니다. 아래 표의 "추가할 장"은 논문당 2~3장 범위 안입니다.

| 논문 | 고칠 장 | 추가할 장 | 바꿀 제목(구축 장 또는 단독 장) | 장 수 |
|---|---|---|---|---|
| ToolBench | 9장: ① 왼쪽을 "실제 API가 아니거나(APIBench·ToolAlpaca 실제 호출 0회) 단일 도구, Vicuna·Alpaca pass rate 0"으로, ②("ReACT로는 GPT-4도 유효 경로를 자주 못 찾아 DFS로 탐색을 넓힘") 추가. 10장: ④에 DFSDT 63.8% 대 ReACT@N 44.5%(같은 비용, ChatGPT)와 ToolLLaMA 66.7% 대 ChatGPT 64.8%(데이터는 통제 비교 없음), ⑤를 "통과 기준이 실행 확인이 아님, API가 시간에 따라 바뀜"으로 교체 | 없음 | "ReACT로는 실제 API 풀이 경로를 못 찾아 → DFS 결정 트리로 탐색했더니 → 같은 비용에서 pass rate 44.5%가 63.8%로" | 2 → 2 |
| APIGen | 11장: ①에 "앞 데이터 대부분 검증 없음"과 생성 모델별 통과율 34~84%, ②("function call은 실행해 확인할 수 있음") 추가, 왼쪽 라벨을 "앞 데이터 일반"으로. 12장: ④에 Fig. 5 ablation(거른 데이터를 되돌리면 BFCL 하락, 1B에서 더 큼, 수치는 그림에만)과 xLAM-7B 85.65%, ⑤는 유지 | 없음 | "검증 없는 합성 호출이 섞여 → 형식·실행·의미 3단계로 걸렀더니 → 거른 데이터를 되돌리면 BFCL이 떨어짐" | 2 → 2 |
| ToolACE | 13장: ①에 "공개 API 의존이 zero-shot·단일 turn을 묶음", ②(사전학습 API 문서로 명세를 진화, 형식으로 검증 가능) 추가, 오른쪽 "명세만 있고 실행 안 함"은 "실제 API와 합성 API를 섞은 풀"로 고침. 14장: 제목의 "26,507개를 합성"을 "실제·합성 26,507개 풀"로, ④에 같은 25,000샘플 막대(ToolLLM 24.90, xLAM 40.51, ToolACE 58.19), ⑤를 원문 한계(복잡도 평가 확장성)와 "실행 없이 규칙·LLM 검증, 도구 응답도 시뮬레이션"으로 | 없음 | "공개 API만으로는 도메인이 좁아 → API 명세를 진화 합성했더니 → 같은 25,000샘플에서 BFCL 40.5가 58.2로" | 2 → 2 |
| APIGen-MT | 15장: ①에 "multi-turn 사람·agent 데이터는 드물고 APIGen은 단일 turn", ②("blueprint를 먼저 검증하고 대화를 분리")를 해설에서 본문으로. 16장: ④에 구축 통제 비교 28% → 70%와 "학습은 통제 비교 없음, τ-bench 38.2 → 56.2(70B, APIGen 데이터 혼합, τ-bench API·정책으로 생성)", ⑤에 원문 Limitations(사용자 시뮬레이션 무작위성, 실패 궤적 폐기, 두 도메인뿐) | 없음 | "multi-turn 데이터를 대화부터 만들면 정답이 흔들려 → 검증한 blueprint를 대화로 펼쳤더니 → 과제 구성 성공률 28%가 70%로" | 2 → 2 |
| Kimi K2 | 17장: ①을 원문 동기("실제 환경은 비용·개인정보·접근성 때문에 대규모 구축이 어려움")로 교체하고 왼쪽 라벨에서 ToolACE를 빼며, ②("상태를 유지하는 도구 시뮬레이터를 world model로") 추가. 18장: ④에 "통제 비교 없음 · τ²-Bench 66.1은 전체 학습을 거친 모델 값", ⑤ 유지 | 없음 | "실제 환경은 대규모로 지을 수 없어 → 도구 실행을 world model로 시뮬레이션했더니 → 수천 agent 규모 궤적(통제 비교 없음)" | 2 → 2 |
| TOUCAN | 19장: ①을 원문 동기(허용 라이선스 데이터 부족, 실제 응답·multi-turn·규모 부족)로 넓히고 Kimi K2는 "데이터 비공개" 사례로, ②("MCP 표준으로 공개 서버를 그대로 실행 환경으로") 추가. 20장: ④에 확장 ablation 막대(BFCL 57.69 → 65.09, τ-bench Retail 44.46 → 36.95 → 48.48), ⑤에 인증 서버 제외·실제 실행 비용·정답 판정기 없음 | 없음 | "공개 tool 데이터에 실제 응답이 없어 → MCP 서버 약 500개를 실행했더니 → 확장까지 더한 14B에서 BFCL 57.7이 65.1로" | 2 → 2 |
| DeepSeek-V3.2 | 21장: ①을 원문 동기(오픈 모델의 agent 일반화·지시 준수 격차)로 교체하고 왼쪽 라벨을 "비교 대상: 고정 궤적(계보 앞 노드 아님)"으로, ②("풀기는 어렵고 검증은 쉬운 과제")를 본문으로. 22장: ④에 §4.3 통제 비교(합성 과제만 RL vs code·search만 RL, 그림 수치)와 합성 과제 pass@1 12%·62%, ⑤는 "원문에 파이프라인 한계 없음 · 비공개(AWM 지적)" | 없음 | "오픈 모델은 agent 일반화가 뒤처져 → 검증 함수가 딸린 환경 1,827개를 합성해 RL했더니 → 합성 과제만으로 τ²·MCP benchmark가 오름(code·search RL은 그대로)" | 2 → 2 |
| Agent World Model | 23장: ①에 "사람이 만든 환경은 τ²-bench 3개 · DeepSeek-V3.2는 비공개" 추가, ② 유지. 24장: ④ 장으로 바꿔 Table 4 Simulator 대 AWM(Qwen3-8B BFCLv3 52.53 대 65.94, 같은 과제·도구)과 Table 9 검증 비교(4B 51.92 · 55.66 · 64.50)를 둠 | 결함·한계 장 1개(Table 6의 AWM·EnvScaler 버그 비율과 막힌 과제 비율, RL 중 환경 오류 약 4%, 여러 환경에 걸친 과제 없음) | 구축 장: "LLM 시뮬레이션 환경은 상태가 흔들려 → SQL DB 위 code 환경으로 바꿨더니 → 같은 과제에서 BFCLv3 52.5가 65.9로" / 결함 장: "합성 환경 100개 표본의 74%에 버그가 있지만 → 막힌 과제는 14%로 EnvScaler 57%보다 적다" | 2 → 3 |
| Simulate to Generalize | 25장: ①에 "읽기 전용 위주, stateful은 완전한 환경을 전제(CoEvolve 등)"와 원문이 AWM을 인용하지 않는다는 점, 오른쪽 "매 응답 확인"을 "읽기 응답만 의미 검사"로 고침. 26장: ④에 stateless 대 SimSAT(Qwen3.5-9B 58.7 대 74.5)와 도메인 폭 실험, ⑤에 "원문 한계 절 없음 · 수율 59.62%·47.58% · 쓰기 뒤 읽기 일관성 88.7% · RL에서는 반대 결과(AWM)"를 해설에서 본문으로 | 조건부 단독 장 1개(받을 때) | 구축 장: "실행 환경을 짓는 비용이 stateful 데이터를 막아 → LLM simulator가 상태를 추적하게 했더니 → stateless 대비 AppWorld 58.7이 74.5로" | 2 → 2(조건부 3) |
| ToolSpace | 27장: ①에 세 항목(인터페이스 불일치, 실행 근거 없는 조합, 한 환경), ②("도구가 능력의 원자 단위") 추가. 28장: ④ 한 줄을 단독 장으로 옮기고, 8B 비교(평균 19.6 대 7.8~9.2, 통제 아님)와 ⑤(원문 한계 절 없음 · teacher K3 하나 · 데이터 규모 천장 미확인)를 둠 | 통념 단독 장 1개(Table 3 다섯 benchmark 막대, Full 대 LLM-judged) | 단독 장: 4절 제목 / 구축 장: "data-centric 합성은 조합이 실행으로 확인되지 않아 → 실제 trace에서 의존성을 캤더니 → 35B SFT 평균 23.0이 41.0으로" | 2 → 3 |
| Scaling Laws(2026 후보) | 34장: Scaling Laws 카드를 ①②한 줄로 줄이고 EdgeGen 카드를 넓힘 | 통념 단독 장 1개(앱 수 × 과제 예산 곡선, 교차점 4,096) | 단독 장: 4절 제목 | 0 → 1 |
| 계보도(6장) | 4·6번 화살표를 지우거나 점선으로 바꾸고 Kimi K2·DeepSeek-V3.2 노드에 외부 출처 라벨, 9번을 "원천" 점선으로, 10번 라벨에 대조와 출처를 씀. 남은 화살표에 3절 라벨을 붙이고, 해설 "화살표는 앞 데이터의 한계를 이어받은 방향"을 실선·점선 구분으로 고침 | 없음 | 그대로 | 1 → 1 |

예상 장 수는 36장에서 39장입니다(ToolSpace·Scaling Laws 단독 장 +2, AWM 결함 장 +1). Simulate to Generalize 단독 장까지 받으면 40장입니다. 논문 장은 20장에서 22장(조건부 23장)이 됩니다.

### 초안에서 원문과 어긋난 서술

1. ToolACE 규모(14장 제목 "API 26,507개를 합성했지만", 13장 왼쪽·오른쪽, 29장 요약표 "self-evolution 합성 API 명세"): 원문의 26,507개 풀은 수집한 실제 API와 합성 API를 함께 담습니다(2409.00920 §2.1 "incorporating both real and synthesized APIs", Table 1). "명세 자체의 합성으로 바꿨다"는 서술은 실제 API 수집을 버린 것처럼 읽힙니다.
2. Kimi K2 변화 장 왼쪽(17장): "ToolACE 방식: 합성 명세 하나의 풀 · 실제 서버의 도구 명세가 빠짐"은 원문 동기가 아니고, ToolACE 풀에는 실제 API가 있습니다. K2는 ToolACE를 인용하지 않으며 동기는 실제 환경 구축의 어려움입니다(2507.20534 §3.1.1).
3. DeepSeek-V3.2 변화 장 왼쪽(21장): "TOUCAN 방식: 고정된 궤적 · RL 보상을 계산할 수 없음"을 DeepSeek-V3.2가 넘은 앞 데이터로 둔 것은 원문과 다릅니다. 원문은 TOUCAN을 인용하지 않고, 오픈 모델의 agent 일반화 격차를 동기로 듭니다(2512.02556 §1). 같은 이유로 seed의 DeepSeek-V3.2 ①도 고쳐야 합니다.
4. AWM 구축 장(24장 제목과 막대): "74~83%에 코드 버그"를 AWM만 보여 줍니다. 원문 Table 6은 같은 판정에서 EnvScaler가 88%·83%이고, 버그로 막힌 과제는 AWM 14.0%·11.5% 대 EnvScaler 57.1%·46.8%라 AWM이 상대적으로 덜 막힌다는 맥락으로 씁니다. RL 중 환경 오류율은 약 4%입니다(2602.10090 §6.1).
5. Simulate to Generalize 변화 장 오른쪽(25장): "상태 일관성은 LLM judge가 매 응답 확인"은 원문과 다릅니다. 의미 검사 judge는 읽기(GET) API 응답에만 붙고 쓰기 API는 schema 검사만 통과하면 받습니다(2607.16900 Appendix E.5 "only for read-only (HTTP GET) APIs"). 26장 흐름 상자의 "응답마다 schema 검사 → 같은 LLM이 judge로 의미 검사"도 "읽기 응답만, 별도 judge 호출"로 고칩니다.
6. ToolBench 한계 줄(10장)과 오른쪽 샘플(9장): "경로의 통과 여부는 ChatGPT가 판정", "통과한 것만 남김"은 원문 주석 단계에 통과 기준이 명시되어 있지 않아 단정할 수 없습니다. 원문은 "only retain those passed solution paths"라고만 적고, ChatGPT 판정(ToolEval)은 평가 단계에서 씁니다(2307.16789 §2.3, §3.1). seed의 "통과 판정은 ChatGPT"도 같은 문제입니다.
7. ToolBench 변화 장 왼쪽(9장)과 APIGen 변화 장 왼쪽(11장): ToolBench의 앞 방식을 "계산기·검색 같은 몇 개, 사람이 쓴 호출 몇 건"으로 적었지만 원문의 비교 대상은 API 53~1,645개 규모의 데이터이고 문제는 실제 API·실제 응답·다중 도구의 부재입니다(Table 1). APIGen 왼쪽의 "ToolBench 방식: 편명이 틀려도 걸러지지 않음"도 ToolBench가 실제 API를 호출한다는 점과 맞지 않으므로, 왼쪽 라벨을 "앞 데이터 일반: 검증 없음"으로 고칩니다.

이 밖에 문구 수준의 차이가 둘 있습니다. Kimi K2 18장 흐름 상자 "Tool spec generation: 실제 MCP 명세 + LLM 합성 도구"는 맞지만, 17장 오른쪽 "GitHub MCP 서버의 명세"가 실제 실행처럼 읽히지 않도록 "명세만, 실행은 시뮬레이터"를 덧붙입니다. APIGen 12장의 "BFCL을 겨냥한 function-calling SFT의 기본 재료가 되었습니다"는 원문이 아니라 조사 파일의 평가이므로 출처를 조사 파일로 적습니다.

수정 전에 확인할 사실은 세 가지입니다.

- ToolSpace Table 3의 "LLM-judged edges"를 만든 모델과 판정 프롬프트를 원문 부록에서 확인합니다. 본문에서는 찾지 못했습니다.
- APIGen Fig. 5, ToolACE Fig. 3, DeepSeek-V3.2 Fig. 5의 ablation 값을 그림에서 읽습니다. 본문에는 방향만 있습니다.
- Simulate to Generalize의 대안 데이터셋 비교(ToolACE, Nemotron 등)에서 데이터 양을 맞췄는지 부록 B에서 확인합니다. 맞추지 않았다면 26장 ④에 "데이터 양 다름"을 붙입니다.

## References

- [1] ToolLLM: Facilitating Large Language Models to Master 16000+ Real-world APIs, arXiv:2307.16789, https://arxiv.org/html/2307.16789
- [2] APIGen: Automated Pipeline for Generating Verifiable and Diverse Function-Calling Datasets, arXiv:2406.18518, https://arxiv.org/html/2406.18518
- [3] ToolACE: Winning the Points of LLM Function Calling, arXiv:2409.00920, https://arxiv.org/html/2409.00920
- [4] APIGen-MT: Agentic Pipeline for Multi-Turn Data Generation via Simulated Agent-Human Interplay, arXiv:2504.03601, https://arxiv.org/html/2504.03601
- [5] Kimi K2: Open Agentic Intelligence, arXiv:2507.20534, https://arxiv.org/html/2507.20534
- [6] TOUCAN: Synthesizing 1.5M Tool-Agentic Data from Real-World MCP Environments, arXiv:2510.01179, https://arxiv.org/html/2510.01179
- [7] DeepSeek-V3.2: Pushing the Frontier of Open Large Language Models, arXiv:2512.02556, https://arxiv.org/html/2512.02556
- [8] Agent World Model: Infinity Synthetic Environments for Agentic Reinforcement Learning, arXiv:2602.10090, https://arxiv.org/html/2602.10090
- [9] Simulate to Generalize: Scaling Stateful Supervision for API-calling Agents using LLM World Models, arXiv:2607.16900 (v3), https://arxiv.org/html/2607.16900
- [10] ToolSpace: Scaling Tool-Centric Environment Synthesis for Long-Horizon Agents, arXiv:2611.05036, https://arxiv.org/html/2611.05036
- [11] Scaling Laws for Tool-Use Agents via Controllable Environment Synthesis, arXiv:2610.37648, https://arxiv.org/html/2610.37648
- [12] 조사 파일: [research/06-tool-use.md](../../research/06-tool-use.md)
- [13] 원칙 개정 전 서사 재료: [narrative-seed.md](narrative-seed.md)
- [14] 시리즈 공통 원칙: [PRINCIPLES.md](../PRINCIPLES.md) "논문 서사" 절
