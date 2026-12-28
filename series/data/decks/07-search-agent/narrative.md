# Search / Deep Research deck 논문 서사 표

이 문서는 07 Search / Deep research deck을 만들기 전에 [PRINCIPLES.md](../PRINCIPLES.md)의 "논문 서사" 절을 적용해 준비한 서사 표입니다. deck이 아직 없으므로 진단표는 두지 않고, 조사 파일([research/07-search-agent.md](../../research/07-search-agent.md))의 핵심 논문 11편마다 ①문제 ②핵심 통찰 ④근거 ⑤남은 한계를 원문으로 채운 서사 표, 계보도 연결 설계, 통념을 뒤집은 논문, 조사 파일과 원문이 어긋난 곳, 장 구성 제안을 둡니다. 원문 확인은 2026-12-22에 arXiv HTML 본문을 직접 내려받아 했고, 칸마다 arXiv ID와 절·표 위치를 적었습니다. ③방법은 조사 파일의 "파이프라인" 항목을 그대로 쓰면 되므로 이 문서에서 다루지 않습니다.

결론부터 적습니다. 44칸(11편 × 4박자) 중 근거를 찾지 못한 칸은 5칸이며, 모두 원문에 한계 절이 없는 ⑤입니다(WebShaper, ASearcher, WebExplorer, OpenResearcher, FORT-Searcher). 학습 데이터의 효과를 같은 모델·예산에서 비교한 통제 비교는 7편에 있고, WebDancer·WebSailor·ASearcher·WebExplorer 4편은 학습 데이터 통제 비교가 없습니다(WebDancer는 그림에만 있음). 계보도는 출발점(Search-R1)에서 QA 합성 갈래, 장문 rubric 갈래, 검색 환경 갈래 셋으로 나누고 화살표 13개를 제안합니다. 그중 ZeroSearch로 들어오고 나가는 연결은 원문 인용이 없어 출처 라벨로 처리합니다. 단독 장은 DR Tulu 2(더 약한 retriever로 학습한 agent가 live web에서 더 강함)와 FORT-Searcher(같은 검색 비용에서도 shortcut을 막은 데이터가 더 좋음)를 추천하고, ZeroSearch·DR Tulu·OpenResearcher는 조건부입니다. 조사 파일과 원문이 어긋난 서술은 10곳입니다(4절). 예상 장 수는 41장이고 조건부 단독 장을 모두 받으면 44장입니다.

## 1. 서사 표

칸마다 원문 위치를 괄호에 적었습니다. 인용은 원문 그대로입니다. "다음 ①"은 뒤 논문이 실제로 무엇을 문제로 삼았는지이며, 연결 판정은 2절에서 합니다. ④는 학습 데이터 통제 비교(같은 모델·예산에서 데이터만 바꿈)를 먼저 적고, 없으면 "통제 비교 없음"과 headline 결과·조건을 적습니다. 원문에 근거가 없는 칸은 "근거 없음"이라고 적고, 원문 수치로 보이는 단서가 있으면 함께 둡니다.

### Search-R1 (arXiv 2503.09516)

| 박자 | 내용 | 원문 근거 |
|---|---|---|
| ① 문제 | 검색 엔진을 쓰는 기존 방식은 프롬프팅이거나 주석된 궤적으로 학습하는 방식인데, 프롬프팅은 LLM이 검색 엔진과 상호작용하는 법을 학습하지 않아 최적이 아니고, 학습 기반은 대규모 고품질 궤적 주석에 기대 확장이 어렵습니다. 같은 retriever·데이터에서 RAG의 7B 평균 EM은 0.304입니다. 원문은 앞 데이터의 한계를 밝히지 않음(문제 삼은 대상은 데이터가 아니라 방법입니다) | Abstract "the LLM might not fully possess the capability on how to interact optimally with the search engine", §1 "reliance on large-scale, high-quality annotated trajectories", Table 2 |
| ② 핵심 통찰 | 검색 엔진을 환경의 일부로 두고 검색 결과 토큰을 loss에서 가리면, 최종 답 EM 하나만 보상으로 줘도 주석된 궤적 없이 다회 검색을 RL로 배웁니다 | §1 "We model the search engine as part of the environment", "this minimal reward design is effective in search-and-reasoning scenarios" |
| ④ 근거 | 통제 비교: 같은 retriever(2018 Wikipedia, E5, 상위 3개), 같은 학습 데이터(NQ+HotpotQA), 같은 Qwen2.5-7B-Base에서 7개 QA 평균 EM이 RAG 0.304, 정답 궤적 rejection sampling SFT 0.348, 검색 없는 RL(R1) 0.276, Search-R1 0.431입니다. 원문은 상대 개선을 초록에서 24%, 기여 목록에서 41%로 다르게 적습니다 | §4.2 "same retriever ... same training data and same pre-trained LLMs", §4.3, Table 2, Abstract, §1 |
| ⑤ 남은 한계 | 원문에 한계 절은 없고 결론에 후속 과제(더 넓은 검색 전략, 더 정교한 보상, 다양한 도구)를 적습니다. 설정 자체가 짧습니다. 행동 예산 B=4, 학습 데이터는 NQ·HotpotQA, 검색은 2018 Wikipedia입니다. 7B에서도 MuSiQue EM은 0.196입니다 | §6 "future work can explore expanding Search-R1 to support broader search strategies", Appendix B.2 "The maximum action budget B is set to 4", Table 2 |
| 다음 ① | ASearcher가 Search-R1을 직접 지목해 턴 상한(≤10)이 복잡한 전략 학습을 막는다고 적습니다. OpenResearcher는 Search-R1 궤적이 2~5턴이라고 적습니다. DR Tulu는 Search-R1-7B가 장문 benchmark 평균 14.9라고 보고합니다. DR Tulu 2는 Search-R1의 Wikipedia 인덱스가 웹보다 검색을 쉽게 만든다고 적습니다 | 2508.07976 §1 "Existing works, such as Search-R1 [11], artificially limit the number of search turns", 2603.20278 §1, 2511.19399 Table 1, 2612.02821 §3.3 |

### ZeroSearch (arXiv 2505.04588)

| 박자 | 내용 | 원문 근거 |
|---|---|---|
| ① 문제 | live 검색 엔진으로 RL하는 방식(DeepResearcher, WebThinker)은 반환 문서 품질을 통제할 수 없고 API 비용이 큽니다. 원문 비용표에서 Qwen-2.5-7B 200 step 학습(검색 약 64,000회)의 Google(SerpAPI) 비용은 $586.7입니다. 원문은 앞 데이터의 한계를 밝히지 않음(학습 QA는 Search-R1과 같은 NQ+HotpotQA를 그대로 씁니다) | Abstract "(1) Uncontrolled Document Quality ... (2) Prohibitively High API Costs", §1 "DeepResearcher [47] and WebThinker [22] introduce live interaction", Appendix D Table 8, §4.3 "following the setup in [17]" |
| ② 핵심 통찰 | LLM은 사전학습으로 세계 지식을 갖고 있어 질의에 맞는 문서를 생성할 수 있고 실제 검색 엔진과의 차이는 주로 문체이므로, 가벼운 SFT로 검색 엔진을 흉내 내게 하고 프롬프트 몇 단어로 유용·잡음 문서를 골라 내게 하면 문서 품질을 커리큘럼으로 조절할 수 있습니다 | §1 "Our key insight is that LLMs have acquired extensive world knowledge", "The primary difference between a real search engine and a simulation LLM lies in the textual style", §3.3 |
| ④ 근거 | 통제 비교: Qwen-2.5-3B-Base 정책, 같은 학습 질문, 평가는 모두 Google 검색에서 7개 QA 평균 EM이 Google로 학습 32.81, 프롬프트만 쓴 14B 시뮬레이터 31.50, SFT-7B 33.53, SFT-14B 34.47입니다. 커리큘럼 대 무작위(잡음 확률 0.5 고정)는 같은 정책에서 34.47 대 32.59입니다 | §5.2 Table 4, §5.5 Table 6, Appendix F "During inference, we uniformly use Google Web Search" |
| ⑤ 남은 한계 | 저자가 밝힌 한계는 시뮬레이터를 띄울 GPU 서버 비용이고, 서버 사용률이 rollout과 업데이트 사이에서 들쭉날쭉합니다. 원문 수치로 보이는 단서가 둘 더 있습니다. 시뮬레이터 프롬프트에 질문과 정답이 들어갑니다. 평가는 NQ·HotpotQA류 QA뿐이고 SFT-14B로도 MuSiQue 13.0, Bamboogle 13.89입니다 | §6 "Deploying the simulated search LLM requires access to GPU servers", Appendix D, §3.4 Table 2 "whose answer is [ground truth]", Table 4 |
| 다음 ① | 근거 없음. 이번에 확인한 핵심 논문 10편 본문에서 ZeroSearch를 인용하는 논문은 없습니다. 뒤 검색 환경 논문(OpenResearcher, DR Tulu 2)은 live web API의 비용·rate limit을 문제로 삼고, LLM이 문서를 생성하는 방식은 다루지 않습니다 | 10편 HTML 본문 검색 "ZeroSearch", 2603.20278 §1, 2612.02821 §1 |

### WebDancer (arXiv 2505.22648)

| 박자 | 내용 | 원문 근거 |
|---|---|---|
| ① 문제 | SFT·RL로 검색을 가르친 기존 연구는 학습·평가 데이터가 단순해 2Wiki 성능이 이미 80%를 넘습니다. 널리 쓰는 QA는 검색 한두 번으로 풀리고, 어려운 웹 QA는 평가셋만 있고 작습니다(GAIA 466, WebWalkerQA 680, BrowseComp 1,266) | §1 "performance on the 2Wiki dataset has already reached over 80%", "Widely used QA datasets are often shallow", "GAIA ... only has 466" |
| ② 핵심 통찰 | SimpleQA류 질문의 엔티티를 검색 결과로 다시 서술해 하위 문제로 바꾸면 답은 그대로 두고 재작성 횟수로 풀이 단계 수를 조절할 수 있으므로, 쉬운 질문에서 어려운 질문을 대량으로 만들 수 있습니다(e2hQA). 웹 하이퍼링크를 따라 모은 내용으로 만든 crawlQA가 클릭 행동을 보탭니다 | §2.1 "it ensures that the answer does not change during the question refinement", "the number of steps needed to solve the problem can be controlled by adjusting the number of rephrasing times" |
| ④ 근거 | 학습 데이터 통제 비교는 그림에만 있습니다. QwQ로 공개 QA만(Open-only) 쓴 경우와 crawlQA·e2hQA를 비교한 GAIA 결과(Fig. 3)이며 본문에는 "Final performs better than all under low-data regimes"라는 방향만 있습니다. headline: QwQ-32B에서 같은 ReAct 틀의 vanilla 대비 GAIA 37.8 → 51.5, WebWalkerQA 24.1 → 47.9이고, BrowseComp-en은 3.8(Pass@1)입니다. SFT 없이 RL만 하면 GAIA Pass@3이 5%에 그칩니다 | §5 Fig. 3, §4.2 Table 1·Table 2, §5 "achieving only 5% on the GAIA" |
| ⑤ 남은 한계 | 저자가 밝힌 한계는 다섯입니다. 도구는 search·click 둘뿐이고, 과제는 짧은 정답 QA 둘뿐이라 장문 작성의 보상 설계가 남았으며, 모은 QA 중 RL에는 약 5,000쌍만 쓸 수 있었고, rollout 비용이 크며, 없는 도구를 부르는 hallucination과 과잉 행동이 남습니다 | Appendix A "Our current experiments focus on two short-answer information-seeking tasks", "poses significant challenges in reward modeling", "only a small subset (e.g., 5,000 pairs) can be utilized" |
| 다음 ① | WebSailor가 WebDancer 학습셋을 직접 재서 궤적 50% 이상이 도구 호출 2회이고 10회를 넘는 것은 거의 없으며, o4-mini Pass@1이 90.2%라고 보고합니다. WebShaper는 WebDancer식 순차 확장을 Sequential 구조로 분류하고 reasoning shortcut이 생긴다고 지적합니다 | 2507.02592 §5.3 Fig. 3·Table 2, 2507.15061 §3.2.2 |

### WebSailor (arXiv 2507.02592)

| 박자 | 내용 | 원문 근거 |
|---|---|---|
| ① 문제 | 오픈소스 agent는 BrowseComp-en에서 거의 0점입니다(WebDancer-32B 2.5, WebThinker-RL 2.8). 기존 학습 데이터가 불확실성이 낮거나(Level 1) 해결 경로가 정해진(Level 2, multi-hop QA) 과제뿐이라 경로가 정해지지 않은 Level 3를 겪지 못하기 때문입니다. WebDancer 학습셋은 궤적 절반 이상이 도구 호출 2회입니다 | §1 "existing open-source LLMs and web agents exhibit near-zero accuracy on BrowseComp-en", "current training paradigms focus on what we classify as Level 1 and 2 tasks", Table 1, §5.3 Fig. 3 |
| ② 핵심 통찰 | 선형 사슬이 아니라 random walk로 촘촘히 얽힌 그래프에서 subgraph를 뽑고 날짜·이름·수량을 흐리면, 불확실성이 높으면서 줄이기도 어려운 과제가 되어 BrowseComp가 요구하는 불확실성 축소 추론을 학습시킬 수 있습니다 | Abstract "the ability to systematically reduce extreme uncertainty", §3.1 "This stochastic process discourages simple linear chains", "This obfuscation directly increases the initial uncertainty" |
| ④ 근거 | 학습 데이터 통제 비교 없음(같은 모델을 다른 데이터로 학습한 비교가 없음). 데이터 난도 비교: 필터 전 Pass@1이 o4-mini 기준 SailorFog-QA 47.3, WebDancer-QA 90.2, BrowseComp-en 26.3입니다. headline: WebSailor-7B가 BrowseComp-en 6.7로 WebDancer-32B(2.5)보다 높고, 72B는 BrowseComp-en 12.0, BrowseComp-zh 30.1입니다. cold start 비교(Qwen-2.5-32B, RFT 뒤 RL 대 바로 RL)는 그림에만 있습니다 | §5.3 Table 2, §5.2 Table 1, §5.3 Fig. 6 |
| ⑤ 남은 한계 | 저자가 밝힌 한계는 셋입니다. 학습 궤적을 32k 토큰 이하로 거른 것이 더 어려운 문제를 막고, 단순한 질문에도 도구를 여러 번 부르는 과잉 사고가 있으며, 동기식 RL이 느려 RL을 50 step만 돌렸습니다. 저자는 비동기 학습으로 옮기겠다고 적습니다. 이와 별도로 SailorFog-QA는 답이 하나로 정해지지 않을 수 있다고 인정합니다 | §5.4 "our RL process is limited to 50 steps", "migrating to an asynchronous training framework", §5.3 "there may not always be a unique answer" |
| 다음 ① | WebShaper는 SailorFog-QA를 정보 주도 합성으로 묶고, 그 방식이 질문과 답의 불일치를 낳는다고 지적합니다. ASearcher는 비동기 RL을 들고 나오지만 턴 상한 문제는 Search-R1을 인용하고, WebSailor는 지식 그래프 기반 합성 사례로만 인용합니다. WebExplorer는 WebSailor의 그래프 구축이 노드 확장·선택 휴리스틱 때문에 복잡하다고 지적합니다 | 2507.15061 Abstract·§5.1, 2508.07976 §1·§5, 2509.06501 §1 |

### WebShaper (arXiv 2507.15061)

| 박자 | 내용 | 원문 근거 |
|---|---|---|
| ① 문제 | 기존 합성(WebDancer, WebWalkerQA, SailorFog-QA)은 웹 정보를 먼저 모으고 그 구조에서 질문을 만드는 정보 주도 방식이라, LLM이 정보 구조를 다 이해하지 못해 추론 구조가 어긋나거나 답이 틀리고, 무질서한 수집이 비슷한 구조를 반복해 다양성을 줄입니다. 원문은 이 불일치를 비율로 재지 않았습니다 | Abstract "inconsistency between information structure and reasoning structure, as well as between the question and the corresponding answer", §1 두 한계, §5.1 |
| ② 핵심 통찰 | 정보 탐색 과제를 집합론의 Knowledge Projection 조합으로 먼저 형식화하고 그에 맞춰 정보를 모으면 추론 구조를 통제할 수 있고, leaf 상수를 층별로 하위 질문으로 바꾸면 상수끼리 붙는 중복과 상수가 답에 바로 닿는 reasoning shortcut이 생기지 않습니다 | §1 "we first formalize information-seeking tasks and then systematically guide data synthesis", §3.2.2 "The resulting structure would not have the Redundant and Reasoning Shortcut problems" |
| ④ 근거 | 통제 비교: 데이터셋마다 5,000개를 뽑아 같은 설정으로 SFT하면 QwQ-32B GAIA 평균이 WebWalkerQA 45.6, E2HQA 45.6, MHQA 41.7, WebShaper 53.3이고, Qwen-2.5-32B는 32.0·39.8·35.9·43.6입니다. Qwen-2.5-72B에서는 E2HQA 44.6 대 WebShaper 45.6으로 차이가 작습니다. 형식화 대 자연어 확장, 층별 대 순차 확장 ablation은 그림에만 있습니다(Fig. 7). headline: 72B GAIA 60.1, WebWalkerQA 52.2입니다 | §4.3.2 Table 2 "We sample 5,000 data from each dataset", §4.3.4·§4.3.5 Fig. 7, §4.2 Table 1 |
| ⑤ 남은 한계 | 근거 없음(원문에 한계 절이 없음). 원문 수치로 보이는 단서는 셋입니다. Validate 도구의 일관성 검사는 상수가 하위 질문의 정답인지가 아니라 타입만 맞는지 봅니다. seed는 QwQ 5회 rollout 중 1회 이상 맞힌 질문만 남겨 난도가 QwQ에 묶입니다. 72B에서 E2HQA 대비 이득은 1.0점입니다 | §3.2.3 "we don't check whether C is strictly the answer to the sub-question", §3.1, Table 2 |
| 다음 ① | WebExplorer는 WebShaper를 규칙 기반 그래프 합성으로 묶어 확장·선택 휴리스틱이 복잡하다고 지적합니다. FORT-Searcher는 hop 수·그래프 모양으로 난도를 높이는 방식(WebShaper 인용)이 실제 검색에서는 싼 식별 경로를 남긴다고 지적합니다 | 2509.06501 §1·§2.2, 2606.12087 §1 "hop count and graph shape [27, 35, 29, 32]" |

### ASearcher (Beyond Ten Turns, arXiv 2508.07976)

| 박자 | 내용 | 원문 근거 |
|---|---|---|
| ① 문제 | 기존 online RL은 턴 수를 10 이하로 묶어(Search-R1 등) 복잡한 전략을 배우지 못하고, 공개 검색 데이터는 낡았거나(HotpotQA) 지나치게 단순하거나 작습니다. 공개 QA(HotpotQA, 2WikiMultiHopQA) 304k 중 풀 수 있으면서 어려운 질문은 16k만 남습니다 | Abstract "small turn limits in existing online RL methods, e.g. ≤10", §1 "outdated (e.g. HotpotQA), oversimplified, or too small", §3.2.1 "from a total of 304k QA pairs, we retain 16k" |
| ② 핵심 통찰 | 질문을 만드는 쪽도 검색하는 LLM agent로 두고 supporting fact를 추적하면서 사실 주입(injection)과 세부 흐리기(fuzz)를 반복하면, 사람이 설계한 지식 그래프 없이 고불확실성 QA를 대량으로 만들고 근거 사실로 검증할 수 있습니다. 긴 궤적을 학습하려면 rollout과 학습을 분리한 비동기 RL이 필요합니다 | Abstract "A prompt-based LLM agent that autonomously synthesizes high-quality and challenging QAs", §3.2.2, §5 "without relying on complex knowledge graphs", §3.3 |
| ④ 근거 | 학습 데이터 통제 비교 없음(합성 QA 유무 ablation이 없음). headline: QwQ-32B agent를 RL하면 GAIA +15.0, xBench-DeepSearch +22.4, Frames +14.6(Avg@4)이고, 최종 GAIA 58.7, xBench 51.1입니다. 합성 규모: seed 14,107개에 평균 injection 6.3회·fuzz 3.2회, seed당 최대 3개를 골라 25,624개입니다. 학습셋 35k를 7B/14B용과 QwQ용 두 벌로 공개합니다 | §4.2 Fig. 8·Table 5, §3.2.2, §4.1 "These two datasets are both of 35k sizes and open-sourced" |
| ⑤ 남은 한계 | 근거 없음(원문에 한계 절이 없음). 원문 수치로 보이는 단서는 셋입니다. QwQ 학습에 H800 약 16k GPU 시간이 듭니다. 답 유일성 검사는 QwQ가 도구 없이 낸 불일치 답만 대상으로 합니다. QwQ 학습의 보상은 LLM judge입니다 | §4.1 "approximated 16k H800 GPU hours", §3.2.2 Step 3, §3.4 Reward Function |
| 다음 ① | WebExplorer는 ASearcher를 진화 기반(injection) 합성으로 묶어 매 단계 정보를 넣으면 질문이 부자연스럽게 길어진다고 지적합니다. DR Tulu는 ASearcher를 짧은 정답 RLVR로 학습한 agent로 들고, ASearcher-Web-7B의 장문 benchmark 평균이 10.3이라고 보고합니다 | 2509.06501 §1·§2, 2511.19399 §1·Table 1 |

### WebExplorer (arXiv 2509.06501)

| 박자 | 내용 | 원문 근거 |
|---|---|---|
| ① 문제 | 그래프 기반 합성(WebSailor, WebShaper)은 노드 확장·선택 휴리스틱 설계가 복잡하고, 진화 기반 합성(WebDancer, ASearcher)은 매 단계 정보를 넣어 질문이 부자연스럽게 길어집니다. 탐색으로 만든 초기 QA도 Claude-4-Sonnet이 86.6%를 풀어(BrowseComp-en은 12.2%) 쉽습니다. 같은 모델의 정답률은 WebDancer 62.0, ASearcher 62.0, WebShaper 67.4, SailorFog 35.0입니다 | §1 "Previous graph construction introduces complexity in node expansion and selection heuristics", "potentially resulting in unnatural query formulations", §2.3, §2.4 Table 1 |
| ② 핵심 통찰 | 초기 질문이 쉬운 이유는 날짜·장소·이름 같은 두드러진 단서가 검색 진입점이 되기 때문이므로, 정보를 더하지 않고 단서를 지우고 흐리는 long-to-short 진화가 BrowseComp형 질문을 만듭니다 | §2.3 "the initial queries contain excessive explicit information and salient clues", "our evolution primarily reduces excessive information" |
| ④ 근거 | 학습 데이터 통제 비교 없음(초기 QA 대 진화 QA로 같은 모델을 학습한 비교가 없음). 데이터 난도 비교: 진화 전후 Claude-4-Sonnet 정답률 86.6% → 67.1%, 평균 턴 7.9 → 9.9입니다. headline: Qwen3-8B에 SFT 약 13K, RL 약 12K로 학습한 WebExplorer-8B가 BrowseComp-en 15.7, BrowseComp-zh 32.0으로 WebSailor-72B(12.0, 30.1)보다 높습니다. BrowseComp-en은 SFT 뒤 7.9에서 RL 뒤 15.7이 됩니다 | §2.4 Table 1, §4.1 Training Details, §4.2 |
| ⑤ 남은 한계 | 근거 없음(원문에 한계 절이 없음). 원문 수치로 보이는 단서는 셋입니다. 진화 QA의 도구 호출 분포가 BrowseComp-en과 여전히 차이 납니다. Claude-4-Sonnet 정답률로는 진화 QA(67.1%)가 SailorFog(35.0%)보다 쉽습니다. 궤적 수집과 RL rollout은 live Google 검색과 Jina·Gemini 2.5 Flash 브라우징에 기댑니다 | §2.4 Fig. 4 "a gap remains between our Evolved QA and BrowseComp-en", Table 1, §4.1 Scaffold Details |
| 다음 ① | OpenResearcher가 WebExplorer와 MiroThinker를 들어 긴 궤적 합성이 live web 검색 API에 기대 비싸고 재현이 어렵다고 지적합니다. DR Tulu는 WebExplorer를 짧은 정답 RLVR agent로 묶습니다 | 2603.20278 §1 "they typically rely on live web search APIs", 2511.19399 §1 "(Jin et al., 2025; Nguyen et al., 2025; Liu et al., 2025)" |

### DR Tulu (arXiv 2511.19399)

| 박자 | 내용 | 원문 근거 |
|---|---|---|
| ① 문제 | 공개 deep research agent 대부분은 검증하기 쉬운 짧은 정답 QA로 RLVR을 해 장문 과제로 넘어가지 못합니다. 장문 benchmark 4개 평균에서 Search-R1-7B 14.9, ASearcher-Web-7B 10.3으로, 한 번 검색해 붙이는 Qwen3-8B naive RAG(36.5)보다 낮습니다. 장문 rubric은 사람이 쓰거나 참조 답을 전제하고, 닫힌 책으로 만든 고정 rubric은 증거를 놓치고 reward hacking에 약합니다 | Abstract "most open deep research agents are trained on easily verifiable short-form QA tasks", Table 1, §3 "closed-book static LM-generated rubrics risk missing evidence" |
| ② 핵심 통찰 | rubric 생성기에 정책이 생성 시점에 보지 못하는 특권 정보(여러 검색 결과와 여러 rollout 응답)를 주면 생성과 검증 사이에 격차가 생기므로, 검색으로 만든 초기 rubric에 정책 rollout을 대조해 만든 긍정·부정 rubric을 더해 가면 보상이 사실 확인과 판별력을 유지합니다 | §3.1 "providing the rubric generator with privileged information that is unavailable to the policy during generation, thereby creating a generation–verification gap" |
| ④ 근거 | 통제 비교 1(rubric 종류): 같은 SFT 중간 checkpoint에서 RL 500 step, 장문 4개 평균이 일반 rubric 54.8, 닫힌 책 rubric 55.6, 검색 기반 초기 rubric 56.7입니다. 통제 비교 2(진화): 검색 기반 초기 rubric만 쓰면 RLER보다 최대 2점 낮고 학습이 길수록 격차가 벌어집니다(수치는 Fig. 6 그림에만 있음). SFT 데이터 ablation: 장문 데이터를 빼면 장문 benchmark가 모두 크게 떨어집니다(Fig. 4). headline: Qwen3-8B 기반 DR Tulu-8B가 SFT 53.9에서 RL 뒤 65.6이 되고, Tongyi DR-30B(50.0)보다 15.6점 높습니다 | §6.2 Table 3, Fig. 6, Fig. 4 "short-form supervision alone does not reliably transfer", Table 1 |
| ⑤ 남은 한계 | 저자가 밝힌 한계는 셋입니다. 학습 보상이 가장 높은 모델이 downstream 평가에서 가장 좋지 않은 train-test 불일치가 있고, 학습 judge가 평가 judge와 달라 학습 judge 선호로 reward hacking할 수 있으며, 구조화된 과학 도구로 넓히는 일이 남았습니다. 학습 기록에는 live 검색 API의 rate limit 때문에 계산을 늘려도 RL이 빨라지지 않았다고 적습니다. rubric 생성은 GPT-4.1이고 Qwen3-8B로 바꾸면 약 1점 낮습니다 | Appendix A "The train-test mismatch challenge", Appendix G.2 "increasing compute did not improve RL training speed, due to being limited by API rate-limits", §6.2 Open rubric judge |
| 다음 ① | DR Tulu 2가 DR Tulu(Shao et al., 2026)를 인용해 API rate limit 때문에 계산을 늘려도 RL이 빨라지지 않는다고 적고, 이를 첫 문제로 삼습니다 | 2612.02821 §1, §4.3 "Shao et al. (2026) report the same bottleneck in practice" |

### OpenResearcher (arXiv 2603.20278)

| 박자 | 내용 | 원문 근거 |
|---|---|---|
| ① 문제 | 긴 deep research 궤적이 부족합니다. Search-R1 궤적은 2~5턴이고, 더 긴 궤적을 만드는 WebExplorer·MiroThinker는 live 검색 API에 기대 실패한 경로도 비용을 내고, live web이 바뀌어 재현이 어렵고, gold 문서가 없어 증거를 언제 찾았는지 분석할 수 없습니다. 이 논문의 97K 궤적(검색 576만 회)을 API로 만들면 Serper $5,760, SerpAPI $28,800입니다 | Abstract "existing data collection pipelines typically rely on proprietary web APIs, making large-scale trajectory synthesis costly, unstable, and difficult to reproduce", §1 세 한계, §4.4 Table 3 |
| ② 핵심 통찰 | 말뭉치 구축(질문마다 정답 근거 문서를 한 번만 온라인으로 확보)과 궤적 합성(오프라인 반복)을 분리하면, FineWeb 1,500만 문서를 방해 문서로 둔 로컬 검색 환경에서 비용 없이 재현 가능한 장기 궤적을 만들고 내부 검색 사건까지 분석할 수 있습니다 | §1 "The first is to decouple corpus construction from trajectory generation", §3.2 "FineWeb documents act as distractors and gold documents provide answer-supporting evidence" |
| ④ 근거 | 통제 비교: 같은 Nemotron-3-Nano-30B-A3B SFT 설정에서 gold 문서를 뺀 말뭉치로 합성하면 gold 문서 hit 29.54% → 1.73%, 궤적 정답률 56.86% → 43.81%, BrowseComp-Plus 54.81 → 6.35입니다. 정답 필터 ablation: 정답 궤적만 54.81, 오답 궤적만 55.06, 전체 54.46으로 0.6점 안에 있습니다. headline: 정답 궤적 약 55K로 SFT한 30B-A3B가 BrowseComp-Plus 54.8로 base(20.8)보다 34.0점 높고, live web BrowseComp 26.3입니다 | §4.5 Table 4 RQ1·RQ2, §4.1 "resulting in around 55K trajectories", §4.2 |
| ⑤ 남은 한계 | 근거 없음(원문에 한계 절이 없음). 원문 수치로 보이는 단서는 넷입니다. gold 문서는 질문과 정답을 이어 붙인 질의로 찾아 말뭉치가 정답을 알고 만들어집니다. gold 문서가 없으면 성능이 무너지므로 새 질문마다 온라인 구축이 필요합니다. 질문은 MiroVerse-v0.1에서 10%(약 6K)를 뽑은 것이고 그중 20% 넘는 질문은 teacher 통과율이 0에 가깝습니다. RL 없이 SFT만 합니다 | §3.2 "construct the search query by concatenating the question and reference answer", Table 4 RQ2, §3.1, §4.3 Pass@k |
| 다음 ① | DR Tulu 2가 OpenResearcher(Li et al., 2026c)를 수백만 웹 문서를 로컬에 둔 사례로 인용하고, 그런 말뭉치는 환경마다 만들고 서빙하기 비싸며 로컬 학습 agent가 live 학습보다 못한 경우가 많다고 적습니다 | 2612.02821 §1, §3.3 "this is expensive to create and serve as a local environment" |

### FORT-Searcher (arXiv 2606.12087)

| 박자 | 내용 | 원문 근거 |
|---|---|---|
| ① 문제 | 최근 합성은 hop 수·그래프 모양(WebShaper 등), 계층 제약(InfoSeek), 증거 분산(REDSearcher)으로 의도한 난도를 높이지만, 단서가 지나치게 선택적이거나, 한 증거가 여러 단서를 함께 덮거나, 질문에 검색 가능한 상수가 드러나거나, solver가 사전지식으로 답을 알면 실제 검색에서는 싼 식별 경로가 남습니다. 원문은 공개 데이터셋의 shortcut 비율을 그림(Fig. 3a)으로만 비교합니다 | Abstract "structurally complex tasks may still admit cheap identifying routes", §1 "the underlying structural priors ... do not necessarily translate into the realized search process", §2.3 Table 1 |
| ② 핵심 통찰 | 질문 난도는 의도한 구조 복잡도가 아니라 검색 환경에서 실제로 쓸 수 있는 가장 싼 식별 경로가 결정하므로, 합성의 네 단계(엔티티 선택, 증거 그래프, 질문 작성, 적대적 정제)마다 네 가지 shortcut을 막고 solver 궤적(검색 비용, 답 노출 시점, 증거 전 답 비율)으로 품질을 재야 합니다 | Abstract "distinguishes intended construction complexity from identifying routes available through retrieval", §1 "Data synthesis should therefore assess whether questions with complex structures admit cheap bypasses" |
| ④ 근거 | 통제 비교 1(검색 비용을 맞춤): teacher·검색 환경·궤적 3K·backbone·SFT 설정을 고정하면, 공개 데이터 6종에서 평균 검색 비용 30·65·100인 세트가 BrowseComp 55.7·59.7·60.7이고, 같은 비용 100의 FORT 세트는 63.9입니다(backbone 이름은 본문에서 찾지 못함). 통제 비교 2(shortcut 통제 제거): Qwen3.5-4B에서 전체 61.9, 순환 초기화·long-tail·파생 사실 제거 58.1, 여섯 통제 모두 제거 54.9이고, 같은 제거로 teacher 정답률은 64.2% → 92.0%, 증거 전 답 비율은 12.7% → 26.1%가 됩니다. headline: 성공 궤적 40K로 SFT만 한 FORT-Searcher-35B-A3B가 BrowseComp 83.3으로 backbone Qwen3.6-35B-A3B(62.9)보다 20.4점 높습니다 | §4.3.1 Table 3 "keeping the teacher, search environment, trajectory count, distillation pipeline, backbone, and SFT recipe fixed", Appendix D.6 Table 17·Table 18, §4.3.3, §4.2 Table 2, Appendix D.1 Table 10 |
| ⑤ 남은 한계 | 근거 없음(원문에 한계 절이 없음). 원문 수치로 보이는 단서는 셋입니다. 진단은 특정 solver(DeepSeek-V4-Pro-0813)와 검색 인터페이스에 조건부이며 oracle 최소 비용이 아닙니다. 150문항 수동 감사에서 정답 정확도는 94% 이상이지만 정제를 거친 질문의 답 유일성은 90%입니다. 대부분의 기준선이 학습 데이터를 공개하지 않아 시스템 수준 통제 비교는 할 수 없다고 저자가 적습니다 | §4.3.1 "rather than the oracle minimum identifying-route cost", §4.3.2 "improves these rates from 72% to 90%", §4.2 "a fully controlled system-level comparison is not feasible" |
| 다음 ① | 계보도에서 FORT-Searcher 뒤 핵심 노드는 없습니다. 2026 후보(Iris, GRADS, Bathys, Training at the Capability Frontier)의 원문은 이번에 확인하지 않았습니다 | 조사 파일 "2026 최신 후보" |

### DR Tulu 2 (arXiv 2612.02821)

| 박자 | 내용 | 원문 근거 |
|---|---|---|
| ① 문제 | rollout 하나가 수백 번 검색하므로 live API는 비용과 rate limit 때문에 계산을 늘려도 RL이 빨라지지 않습니다(DR Tulu의 보고). 캐시를 쓴 live 검색의 95번째 백분위 대기는 207초로 로컬 2.54초의 약 80배이고, 초당 300 요청 상한에서는 rollout GPU 약 64개부터 처리량이 막힙니다. 로컬 대안인 Wikipedia 인덱스(Search-R1)나 수백만 웹 문서(OpenResearcher)는 live 학습보다 못한 경우가 많고, 로컬 환경 과제는 엔티티 중심 짧은 정답뿐입니다 | Abstract "Repeated live web search API calls make long rollouts slow and costly", §1, §4.3 "the 95th-percentile wait is 207 seconds", "begins to constrain throughput at around 64 rollout GPUs", §2 |
| ② 핵심 통찰 | 코딩 agent가 저장소에서 과제와 실행 환경을 함께 만들듯, deep research agent가 문서 모음에서 질문·verifier를 쓰고 그 질문에 agent가 칠 법한 하위 질의로 웹 문서를 한 번만 가져와 hard negative로 붙이면, 가벼운 로컬 말뭉치가 웹의 잡음을 흉내 내 live web 없이 RL을 확장할 수 있습니다 | Abstract "co-designs research tasks and simulated search environments", §3.3 "construct a light-weight approximation of the web through co-designing the environment with hard-negative mining" |
| ④ 근거 | 통제 비교 1(시뮬레이션 대 live): 세 도메인에서 같은 질문으로 live web 학습과 DR-Anything 학습을 짝지어 live web에서 평가하면 세 도메인 모두 시뮬레이션이 동등 이상입니다(수치는 Fig. 4a 그림에만 있음). 통제 비교 2(retriever): Qwen3.5-4B를 General Web 질문으로 400 update 학습할 때 BM25로 학습한 agent는 live BrowseComp 41.9, Qwen3-Embedding-8B로 학습한 agent는 22.7(학습 전 23.9)입니다. 말뭉치 비교(Wikipedia, 근거 문서만, DR-Anything)는 그림에만 있습니다(Fig. 4b). headline: SFT 없이 RL만 한 DR-Tulu2-4B가 10개 benchmark 평균 49.3으로 가장 강한 공개 agent(39.6)보다 높고, 같은 Qwen3.5-4B에서 SFT한 QUEST-4B·ABSeeker-4B는 35.4·35.9입니다. 검색 크레딧은 학습 중 910만 회 상당 $4,548 대신 구축용 35,030회 $17.52로 약 260배 줄었습니다 | §6.1 Fig. 4a, §6.2 Table 2, Fig. 4b, §5.2 Table 1, §6.1 |
| ⑤ 남은 한계 | 원문에 한계 절은 없고 결론에 남은 가정을 적습니다. DR-Anything은 관심 문서 모음과 사용자 의도를 나타내는 seed를 요구하며, 저자는 이 가정을 얼마나 줄일 수 있는지를 다음 과제로 둡니다. 원문 수치로 보이는 단서도 있습니다. Finance·Science 환경은 과제가 100개씩이고, 학습은 4B 모델 하나, 보상은 LLM judge(Qwen3.8-27B)입니다 | §7 "To what extent can we further reduce these assumptions in DR-Anything?", §4.1, §4.2 Reward |
| 다음 ① | 계보도의 마지막 노드입니다. 2026 후보 Training at the Capability Frontier(645M 문서 로컬 코퍼스, 정책 기반 난도 추정)의 원문은 이번에 확인하지 않았습니다 | 조사 파일 "2026 최신 후보" |

## 2. 계보 연결 설계

조사 파일의 시간순 흐름을 출발점 하나와 갈래 셋으로 나눕니다. 판정은 뒤 논문의 원문 ①이 앞 논문의 원문 ⑤를 이어받는지로 했고, 원문 인용 관계가 있으면 그것을 우선했습니다.

- **출발점**: Search-R1. 기존 multi-hop QA(NQ+HotpotQA)와 정답 보상으로 검색 RL을 여는 노드입니다.
- **QA 합성·난독화 갈래**: WebDancer → WebSailor → WebShaper → ASearcher → WebExplorer → FORT-Searcher. "질문을 어떻게 어렵게 만들고, 그 어려움이 진짜인가"를 다룹니다.
- **장문 rubric 갈래**: DR Tulu. "짧은 정답 보상으로는 보고서를 가르칠 수 없다"는 문제에서 시작합니다.
- **검색 환경 갈래**: ZeroSearch, OpenResearcher, DR Tulu 2. "live web 없이 학습 환경을 어떻게 만드는가"를 다룹니다. DR Tulu 2는 장문 rubric 갈래와 검색 환경 갈래가 합쳐지는 노드입니다.

| # | 화살표 | 판정 | 뒤 논문 ①의 실제 출처 | 제안 라벨 |
|---|---|---|---|---|
| 1 | Search-R1 → ZeroSearch | 부분 연결 | ZeroSearch는 Search-R1의 데이터 설정(NQ+HotpotQA)을 그대로 따르고 Search-R1을 실제 검색 학습의 비교 대상으로 둡니다. ①은 Search-R1이 아니라 live 검색 RL(DeepResearcher, WebThinker)의 비용·문서 품질에서 옵니다. Search-R1은 로컬 Wikipedia를 써서 API 비용이 없었습니다 | 실선 라벨 "설정 계승: NQ+HotpotQA". ZeroSearch 노드에 출처 라벨 "다른 갈래: live 검색 RL의 API 비용·문서 품질" |
| 2 | Search-R1 → WebDancer | 부분 연결 | WebDancer ①(공개 QA가 얕고 2Wiki 80% 이상)은 Search-R1을 포함한 SFT·RL 연구 일반을 듭니다. Search-R1 원문은 데이터의 얕음을 한계로 적지 않고, 설정(행동 예산 4, NQ·HotpotQA)만 그렇습니다 | "NQ+HotpotQA · 행동 예산 4 (WebDancer 지적: 얕은 QA)" |
| 3 | Search-R1 → ASearcher | 연결 | ASearcher ①이 Search-R1을 직접 지목해 턴 상한이 복잡한 전략 학습을 막는다고 적고, 사례 분석에서도 Search-R1-32B를 씁니다. Search-R1의 행동 예산 4가 원문에 있습니다 | "행동 예산 4 · 턴 상한(ASearcher 지적)" |
| 4 | WebDancer → WebSailor | 부분 연결 | WebSailor가 WebDancer 학습셋을 직접 재서 쉽다고 보입니다(궤적 50% 이상 도구 호출 2회, o4-mini 90.2%). WebDancer가 스스로 밝힌 ⑤는 이것이 아니라 도구 수·짧은 정답·RL 데이터 활용입니다 | "WebDancer 학습셋 궤적 절반이 도구 호출 2회 (WebSailor 측정)" |
| 5 | WebDancer → WebShaper | 연결(인용) | WebShaper가 WebDancer식 순차 확장을 Sequential 구조로 분류해 reasoning shortcut을 지적하고, E2HQA와 같은 5,000개로 비교합니다 | "순차 확장은 상수가 답에 바로 닿음 (WebShaper 지적)" |
| 6 | WebSailor → WebShaper | 부분 연결 | WebShaper ①(정보 주도 합성은 질문과 답이 어긋남)이 SailorFog-QA를 정보 주도 합성으로 묶습니다. WebSailor 스스로도 SailorFog-QA의 답이 하나로 정해지지 않을 수 있다고 적었습니다. 다만 WebShaper가 이 인정을 직접 인용하지는 않습니다 | "SailorFog-QA 답이 유일하지 않을 수 있음 (WebSailor §5.3)" |
| 7 | WebSailor ⇢ ASearcher | 부분 연결(점선) | WebSailor ⑤의 "동기식 RL이 느려 50 step, 비동기로 옮기겠다"와 ASearcher의 비동기 RL은 내용상 이어지지만, ASearcher는 이 문제를 Search-R1로 들고 WebSailor는 지식 그래프 합성 사례로만 인용합니다 | 점선 "같은 문제: 동기식 RL 50 step (원문은 서로 잇지 않음)" |
| 8 | WebSailor·WebShaper·ASearcher → WebExplorer | 부분 연결 | WebExplorer ①이 세 논문을 직접 인용해 그래프 합성의 휴리스틱 복잡도와 injection 진화의 부자연스러움을 지적합니다. 세 논문 원문의 ⑤가 아니라 WebExplorer의 지적입니다 | "그래프 확장·선택 휴리스틱 · injection으로 길어진 질문 (WebExplorer 지적)" |
| 9 | WebShaper → FORT-Searcher | 연결(인용) | FORT ①이 hop 수·그래프 모양으로 난도를 높인 합성(WebShaper 인용)이 실제 검색에서 싼 식별 경로를 남긴다고 지적합니다. WebShaper는 층별 확장으로 shortcut을 구조적으로 막았다고 주장했으므로, FORT는 그 주장을 실제 검색으로 다시 잰 셈입니다 | "구조로 막은 shortcut이 실제 검색에서는 남음 (FORT 지적)" |
| 10 | WebDancer·ASearcher·WebExplorer → DR Tulu | 연결 | DR Tulu ①이 짧은 정답 RLVR agent(Search-R1, ASearcher, WebExplorer 인용)의 장문 실패를 수치로 보입니다. WebDancer는 원문 한계에 "짧은 정답 과제 둘뿐, 장문 보상 설계가 과제"를 적었으므로 ⑤ → ① 내용이 정확히 맞습니다. 다만 DR Tulu는 WebDancer를 인용하지 않습니다 | QA 합성 갈래 묶음 상자에서 한 화살표로 "짧은 정답 보상만 · 장문 보상 설계 미해결 (WebDancer 한계)" |
| 11 | WebExplorer → OpenResearcher | 부분 연결 | OpenResearcher ①이 WebExplorer를 직접 인용해 live 검색 API 의존(비용, 재현성, 분석 불가)을 지적합니다. WebExplorer 원문은 이를 한계로 적지 않습니다 | "live Google 검색으로 궤적 수집 (OpenResearcher 지적)" |
| 12 | DR Tulu → DR Tulu 2 | 연결 | DR Tulu 학습 기록(Appendix G.2)의 "API rate limit 때문에 계산을 늘려도 RL이 빨라지지 않음"을 DR Tulu 2가 직접 인용해 첫 문제로 삼습니다 | "live API rate limit: GPU를 늘려도 RL이 빨라지지 않음" |
| 13 | OpenResearcher → DR Tulu 2 | 연결(인용) | DR Tulu 2가 OpenResearcher를 수백만 문서 로컬 말뭉치 사례로 인용하고, 환경마다 만들고 서빙하기 비싸다고 지적합니다. OpenResearcher 원문에는 한계 절이 없으므로 라벨은 DR Tulu 2의 지적으로 씁니다 | "말뭉치 1,500만 문서 · 환경마다 구축 비용 (DR Tulu 2 지적)" |

ZeroSearch는 들어오는 쪽(1번)도 나가는 쪽도 원문 인용으로 이어지지 않습니다. 확인한 10편 중 ZeroSearch를 인용하는 논문이 없으므로 ZeroSearch → OpenResearcher나 ZeroSearch → DR Tulu 2 화살표는 두지 않습니다. 대신 검색 환경 갈래에서 ZeroSearch를 "LLM이 문서를 생성" 노드로, OpenResearcher·DR Tulu 2를 "실제 문서 로컬 말뭉치" 노드로 나란히 두고, 둘 사이에 "대조: 생성 문서 대 실제 문서 (원문은 서로 인용하지 않음)" 점선을 두는 방안을 제안합니다. Search-R1 → DR Tulu 2(DR Tulu 2가 Search-R1의 Wikipedia 인덱스를 "웹보다 검색이 쉬움"으로 인용)는 13번과 라벨이 겹쳐 생략해도 됩니다.

정리하면 연결 3개(3, 10, 12), 인용으로 확인한 연결 3개(5, 9, 13), 부분 연결 6개(1, 2, 4, 6, 8, 11), 점선 1개(7)입니다. 부분 연결은 모두 뒤 논문이 앞 논문을 직접 인용하되 지적한 내용이 앞 논문 스스로 밝힌 ⑤가 아닌 경우이므로, 라벨에 "(뒤 논문 지적)"을 붙여 출처를 밝힙니다.

## 3. 통념을 뒤집은 논문

### DR Tulu 2: 단독 장 추천

- 통념: 로컬(시뮬레이션) 검색 환경에서 학습한 agent는 live web에 배포하면 live web에서 학습한 agent보다 못하고, 학습에도 더 강한 retriever를 쓰는 편이 낫습니다(2612.02821 §2 "training in local environments is widely believed to fall short of training on the live web", §6.2 "Should we instead train with them?").
- 반례와 조건: Qwen3.5-4B를 같은 General Web 질문으로 400 update 학습할 때 retriever만 바꾸면, BM25로 학습한 agent가 live BrowseComp 41.9, Qwen3-Embedding-8B로 학습한 agent가 22.7로 학습 전(23.9)보다도 낮습니다. BM25 agent는 질문당 검색 57.1회에 포기 5.4%, dense agent는 30.3회에 포기 17.4%입니다. BM25로 학습한 agent는 test 때 Qwen3-Embedding-8B를 줘도 63.1로 dense 학습 agent와 같습니다(§6.2 Table 2). 시뮬레이션 대 live 학습은 세 도메인 모두 동등 이상입니다(Fig. 4a).
- 단서: retriever 비교는 4B 모델 하나, General Web 한 환경, 400 update입니다. 시뮬레이션 대 live 비교 수치는 그림에만 있습니다. 저자의 해석은 "검색이 어려운 환경이 끈질긴 정보 탐색을 끌어낸다"이며, 같은 방향의 근거로 DR-Anything 말뭉치가 Wikipedia보다 좋다는 Fig. 4b가 있습니다.
- 제안 제목: "통념: 더 강한 retriever로 학습하면 더 강한 agent → DR Tulu 2: 같은 4B·같은 질문에서 BM25로 학습한 agent가 live BrowseComp 41.9, dense retriever로 학습한 agent는 22.7"

### FORT-Searcher: 단독 장 추천

- 통념: 구조가 복잡한(hop·그래프·증거 분산) 질문일수록, 또는 풀이에 검색이 많이 드는 질문일수록 좋은 학습 데이터입니다(2606.12087 §1 "recent deep search task synthesis methods often increase apparent difficulty by enriching the intended solving structure").
- 반례와 조건: teacher·검색 환경·궤적 3K·backbone·SFT 설정을 고정하고 평균 검색 비용을 100으로 맞춰도, 공개 데이터 세트는 BrowseComp 60.7, shortcut을 막은 FORT 세트는 63.9입니다(§4.3.1 Table 3). shortcut 통제를 차례로 빼면 teacher 정답률이 64.2%에서 92.0%로 오르고(질문이 쉬워짐) 증거 전 답 비율은 12.7%에서 26.1%로 두 배가 되며, 그 데이터로 학습한 Qwen3.5-4B의 BrowseComp는 61.9에서 54.9로 떨어집니다(Appendix D.6 Table 17·18).
- 단서: 공개 데이터 6종이 각각 얼마나 shortcut이 가능한지는 그림(Fig. 3a)에만 있고, 초안 중 shortcut-prone(검색 비용 30 미만)으로 분류된 비율은 본문에서 찾지 못했습니다(정제가 그중 70%를 고친다는 값만 있음). 검색 비용 비교의 backbone 이름은 본문에 없습니다. 진단은 solver(DeepSeek-V4-Pro-0813)에 조건부입니다.
- 제안 제목: "통념: 검색이 많이 드는 질문이 좋은 데이터 → FORT: 같은 검색 비용 100에서도 shortcut을 막은 데이터가 BrowseComp 60.7을 63.9로"

### ZeroSearch: 조건부

- 통념: 검색 능력은 실제 검색 엔진과 상호작용하며 배워야 합니다(2505.04588 §1이 소개하는 DeepResearcher·WebThinker의 live 검색 학습).
- 반례와 조건: Qwen-2.5-3B-Base 정책을 Google 검색으로 학습하면 7개 QA 평균 EM 32.81, SFT한 14B 시뮬레이터로 학습하면 34.47이며, 평가는 둘 다 Google 검색입니다(§5.2 Table 4).
- 조건부로 둔 이유: 평가가 NQ·HotpotQA류 쉬운 QA뿐이고(MuSiQue 13.0), 시뮬레이터 프롬프트에 질문과 정답이 들어가 정책이 받는 문서가 정답 쪽으로 기울 수 있습니다(§3.4 Table 2). 뒤 핵심 논문 중 이 방식을 이어받거나 인용한 논문이 없고, 2026년 recipe는 실제 문서 로컬 말뭉치(OpenResearcher, DR Tulu 2)로 갔습니다.
- 받는 조건: 단독 장을 둔다면 제목을 "쉬운 QA에 한해"로 한정하고, 같은 장에 DR Tulu 2의 "실제 문서 + hard negative" 대조를 둡니다. 받지 않으면 ZeroSearch 구축 장의 ④에 Table 4 막대를 둡니다.
- 제안 제목: "통념: 검색은 실제 검색 엔진으로 배워야 → ZeroSearch: 쉬운 QA에서는 14B 시뮬레이터로 학습해 Google 학습 32.8을 34.5로"

### DR Tulu: 조건부

- 통념: deep research agent도 짧은 정답 QA의 RLVR로 학습하면 되고, 장문 보상은 미리 만든 고정 rubric이면 됩니다(2511.19399 Abstract, §3).
- 반례와 조건: 짧은 정답으로 RL한 Search-R1-7B·ASearcher-Web-7B는 장문 4개 평균 14.9·10.3으로 naive RAG(36.5)보다 낮습니다(Table 1). 같은 SFT checkpoint에서 500 step RL하면 검색 기반 rubric(56.7)이 닫힌 책 rubric(55.6)과 일반 rubric(54.8)보다 높고, 진화 rubric은 그보다 최대 2점 더 높습니다(Table 3, Fig. 6).
- 조건부로 둔 이유: 장문 실패 비교는 모델·학습 데이터가 다른 시스템 비교라 통제가 아니고, rubric 통제 비교의 차이는 1~2점이며 진화 rubric 효과는 그림에만 있습니다. rubric 갈래의 노드가 DR Tulu 하나라 단독 장으로 떼면 구축 장과 내용이 겹칩니다.
- 받는 조건: 받는다면 DR Tulu를 3장(변화, 구축, 통념)으로 두고 구축 장에서 Table 3을 빼 통념 장으로 옮깁니다.
- 제안 제목: "통념: 짧은 정답 보상으로 deep research를 가르친다 → DR Tulu: 짧은 정답 RL agent는 장문 평균 10~15점으로 RAG(36.5)보다 낮다"

### OpenResearcher의 정답 필터 결과: 조건부

- 통념: SFT 궤적은 최종 답이 맞은 것만 남겨야 합니다. WebDancer·WebSailor·WebShaper·WebExplorer·DR Tulu가 모두 정답 rejection sampling을 씁니다.
- 반례와 조건: Nemotron-3-Nano-30B-A3B를 같은 설정으로 SFT하면 정답 궤적만 54.81, 오답 궤적만 55.06, 전체 54.46으로 BrowseComp-Plus에서 0.6점 안에 있습니다(2603.20278 §4.5 Table 4 RQ1).
- 조건부로 둔 이유: benchmark가 BrowseComp-Plus 하나이고 저자 스스로 "We therefore avoid over-interpreting their exact ranking"이라고 적으며, 본 실험은 정답 궤적만 씁니다. 같은 표의 gold 문서 ablation(54.81 → 6.35)이 OpenResearcher의 ②를 입증하는 ④이고 이쪽이 더 강합니다.
- 받는 조건: 받는다면 OpenResearcher를 3장으로 두고 통념 장에 RQ1과 RQ2를 나란히 둡니다("정답 여부보다 근거 문서 확보가 결정"). 받지 않으면 구축 장의 ④를 RQ2로 쓰고 RQ1은 한 줄로 둡니다.

### 후보에서 뺀 것

- WebSailor의 "어려운 데이터만 학습해도 쉬운 과제(SimpleQA)에서 잘함"(2507.02592 §5.3 Fig. 4)은 통념의 반례로 읽힐 수 있지만, 평가가 SimpleQA 200문항 표본이고 수치가 그림에만 있습니다. WebSailor 구축 장의 보조 줄로 씁니다.
- WebExplorer의 "8B가 72B를 넘음"은 규모 headline이고 통제 비교가 아닙니다.
- DR Tulu 2의 "시뮬레이션 대 live 동등" 자체는 retriever 반례와 같은 단독 장에 넣습니다.

## 4. 조사 파일과 어긋난 서술

줄 번호는 [research/07-search-agent.md](../../research/07-search-agent.md) 기준입니다.

1. 66줄 "학습 QA는 Search-R1과 같은 정답 보상입니다": ZeroSearch는 EM 보상이 긴 답으로 정답을 끼워 넣는 reward hacking을 일으켜 F1 보상을 씁니다(2505.04588 §3.5 "using exact match (EM) as the reward metric often led to reward hacking ... we adopt an F1 score-based reward"). 같은 것은 학습 질문(NQ+HotpotQA)입니다.
2. 46줄 ASearcher의 "공개 QA는 10턴 안에 풀려 장기 탐색을 유도하지 못함": 원문의 10턴은 데이터가 아니라 기존 online RL(Search-R1 등)의 학습 턴 상한이고, 데이터 쪽 문제는 공개 QA가 낡고 단순하고 작다는 별도 항목입니다(2508.07976 Abstract "small turn limits in existing online RL methods, e.g. ≤10", §1 두 장애물).
3. 49줄 OpenResearcher의 "LLM 시뮬레이터는 실제 문서에 근거하지 않고": 원문은 LLM 시뮬레이터나 ZeroSearch를 언급하지 않습니다. 동기는 Search-R1 궤적의 짧음(2~5턴)과 WebExplorer·MiroThinker의 live 검색 API 의존(비용, 불안정, 분석 불가)입니다(2603.20278 §1).
4. 67줄 "이 관점은 ... OpenResearcher의 FineWeb 오프라인 환경[27], DR Tulu 2의 로컬 코퍼스[10]로 이어집니다"와 132줄 "ZeroSearch의 LLM 시뮬레이터보다 실제 문서에 근거한 로컬 환경이 RL 확장의 실용 경로라는 근거를 제시합니다": 두 논문 모두 ZeroSearch를 인용하지 않고 LLM 시뮬레이터와 비교하지도 않습니다. DR Tulu 2가 출발점으로 인용하는 것은 Search-R1의 Wikipedia 인덱스, OpenResearcher, DR Tulu의 rate limit입니다(2612.02821 §1·§2). 계보 서술로 쓰려면 "같은 방향, 인용 관계 없음"으로 고칩니다. Tongyi DeepResearch와의 관계는 이번에 확인하지 않았습니다.
5. 49줄과 116줄 "FineWeb 문서 15M으로 오프라인 search·open·find 환경을 구성": 원문 말뭉치는 FineWeb 1,500만 문서에 질문·정답을 이어 붙인 질의로 Serper에서 가져온 gold 문서 10K를 더한 것이고, gold 문서를 빼면 BrowseComp-Plus가 54.81에서 6.35로 무너집니다(2603.20278 §3.2, Table 4 RQ2). gold 문서가 빠진 서술은 "FineWeb만으로 된다"로 읽힙니다.
6. 47줄 WebExplorer의 "규칙 기반 그래프 합성은 비용이 크고 경직됨": 원문은 비용이 아니라 노드 확장·선택 휴리스틱 설계의 복잡도를 들고, 진화 기반 합성(injection)이 질문을 부자연스럽게 만든다는 점을 함께 듭니다(2509.06501 §1).
7. 75줄 "쉬운 질문을 단계적으로 어렵게 만드는 e2h 방식은 WebShaper의 층별 확장 ... 으로 이어졌습니다": WebShaper는 WebDancer식 확장을 Sequential 구조로 분류해 reasoning shortcut이 생긴다고 비판하고, 층별 확장을 그 대안으로 제시합니다(2507.15061 §3.2.2). 계승보다 반박 관계입니다.
8. 88줄 "Validate 도구가 하위 질문의 일관성과 LLM이 바로 풀 수 없는지를 확인": 일관성 검사는 상수가 하위 질문의 정답인지가 아니라 타입만 맞는지 확인합니다(2507.15061 §3.2.3 "we don't check whether C is strictly the answer to the sub-question. Instead, it checks if the type of C satisfies the sub-question").
9. 124줄 "데이터셋 난이도 비교 대상으로 OpenSeeker를 씁니다"(136줄도 같은 취지): FORT는 InfoSeek, DeepResearch-9K, MiroVerse-Voyager, DeepDive, OpenSeeker, REDSearcher 6종과 비교하고, 가장 강한 기준선으로 REDSearcher를 듭니다(2606.12087 §4.3.1). OpenSeeker만 적으면 비교 범위가 좁게 읽힙니다.
10. 5줄 "WebSailor·WebShaper·ASearcher·WebExplorer가 ... 단서를 흐리게 바꿔(obfuscation)": WebShaper는 단서 흐리기가 아니라 집합론 형식화와 층별 확장으로 질문을 어렵게 만듭니다(2507.15061 §3.2). 넷을 묶으려면 "질문을 합성해 어렵게 만드는 방식"으로 넓히거나 WebShaper를 따로 적습니다.

이 밖에 확인하지 못한 서술이 둘 있습니다. 101줄의 WebExplorer evolution 프롬프트 인용("Remove some descriptions, especially when there are multiple descriptions")은 HTML 본문과 Appendix B에서 찾지 못했습니다(그림 안의 프롬프트일 수 있음). 104줄 "공개 데이터와 함께 보여 주었습니다"는 원문 본문에 데이터 공개 문장이 없고 GitHub 링크만 있습니다. deck에 쓰려면 PDF 그림이나 저장소에서 확인합니다.

## 5. 장 구성 제안

[PRINCIPLES.md](../PRINCIPLES.md) "장 구성"의 순서(표지 → 결론 → 동기 → 계보도 → 차별점 축 → 논문 장 → 요약표 → 채택 현황 → 남은 문제 → 마무리)를 따릅니다. 논문 장은 갈래별, 시간순으로 출발점 → QA 합성 갈래 → 장문 rubric 갈래 → 검색 환경 갈래 순서이고, DR Tulu 2는 두 갈래가 합쳐지는 노드라 맨 뒤에 둡니다. 장 제목은 "막힌 점 → 바꾼 것 → 통제 비교 결과" 꼴이며, 통제 비교가 없는 논문은 제목 끝에 "(통제 비교 없음)"을 붙입니다.

| 구간 | 장 | 장 수 |
|---|---|---|
| 앞부분 | 표지, 결론, 동기 4장(기존 QA는 얕음: 2Wiki 80% 이상과 304k 중 16k / 어렵게 만들면 답이 흔들리고 shortcut이 남음 / live 검색 RL은 비싸고 느림 / 짧은 정답 보상으로는 보고서를 못 가르침), 계보도, 차별점 축 2장(문제 쪽: 불확실성 주입·답 유일성·합성 주체 / 학습 쪽: 보상 형태·검색 환경·궤적 구성) | 9 |
| Search-R1 | 변화 장: "프롬프팅으로는 검색을 못 배워 → 검색을 환경에 두고 EM만 보상" / 구축 장: "주석 궤적 없이 → NQ+HotpotQA RL → 같은 retriever·데이터에서 RAG 0.304가 0.431로" | 2 |
| WebDancer | 변화 장: "공개 QA는 2Wiki 80%로 얕아 → 답을 고정한 채 엔티티를 재서술(e2hQA)" / 구축 장: "얕은 QA를 → crawlQA·e2hQA로 바꿨더니 → QwQ-32B GAIA 37.8이 51.5로(데이터 통제 비교는 그림만)" | 2 |
| WebSailor | 변화 장: "WebDancer 학습셋 절반이 도구 2회라 → 비선형 그래프 + 난독화(Level 3)" / 구축 장: "선형 multi-hop으로는 BrowseComp 0점 → SailorFog-QA → 7B가 WebDancer-32B 2.5를 6.7로(통제 비교 없음)" | 2 |
| WebShaper | 변화 장: "정보를 먼저 모으면 질문과 답이 어긋나 → 집합론으로 과제를 먼저 형식화" / 구축 장: "정보 주도 합성은 구조가 어긋나 → KP 층별 확장 → 같은 5,000개에서 QwQ GAIA 45.6이 53.3으로" | 2 |
| ASearcher | 변화 장: "공개 QA 304k 중 16k만 어렵고 턴 상한이 10이라 → 검색하는 agent가 injection·fuzz로 합성" / 구축 장: "사람이 짠 그래프 없이 → 25,624개 합성 + 비동기 RL → QwQ GAIA +15.0(통제 비교 없음)" | 2 |
| WebExplorer | 변화 장: "초기 QA는 단서가 많아 86.6%가 풀려 → 단서를 지우는 long-to-short 진화" / 구축 장: "진화로 정답률 86.6%를 67.1%로 → 8B가 BrowseComp-en 15.7로 72B(12.0)를 넘음(통제 비교 없음)" | 2 |
| FORT-Searcher | 변화 장: "구조가 복잡해도 shortcut이 남아 → 네 가지 shortcut을 단계마다 차단" / 구축 장: "shortcut 통제를 빼면 정답률 92% → 네 단계 차단 + 적대적 정제 → 통제를 다 빼면 BrowseComp 61.9가 54.9로" / 통념 단독 장(3절 제목) | 3 |
| DR Tulu | 변화 장: "짧은 정답 RL agent는 장문 평균 10~15점 → 검색 기반 rubric이 정책과 함께 진화" / 구축 장: "고정 rubric은 증거를 놓쳐 → RLER → 같은 500 step에서 닫힌 책 55.6이 검색 기반 56.7로, 진화로 최대 +2" | 2(조건부 3) |
| ZeroSearch | 변화 장: "live 검색은 64,000회에 $587이고 문서 품질을 못 다뤄 → SFT한 LLM이 유용·잡음 문서를 생성" / 구축 장: "실제 검색 없이 → 14B 시뮬레이터 + 품질 저하 커리큘럼 → Google 학습 32.8이 34.5로(쉬운 QA 한정)" | 2(조건부 3) |
| OpenResearcher | 변화 장: "live API 궤적은 비싸고 재현되지 않아 → 말뭉치 구축과 궤적 합성을 분리" / 구축 장: "gold 문서를 빼면 → BrowseComp-Plus 54.8이 6.4로 무너짐 → 근거 문서 확보가 오프라인 합성의 전제" | 2(조건부 3) |
| DR Tulu 2 | 변화 장: "live API rate limit으로 GPU를 늘려도 RL이 안 빨라져 → 문서 모음에서 질문·verifier·말뭉치를 함께 합성" / 구축 장: "로컬 말뭉치는 live보다 못하다던 → hard negative를 붙인 로컬 환경 → 세 도메인에서 live 학습과 동등, 검색 비용 260배 절감" / 통념 단독 장(3절 제목) | 3 |
| 뒷부분 | 요약표 2장(QA 합성 갈래 6행 / 출발점·rubric·환경 갈래 5행), 2026년 12월 채택 현황 2장(MiroVerse 구성 막대, Nemotron 3 Ultra·Olmo 3 search SFT 구성, 비공개 recipe는 해설), 남은 문제 3장(2026 후보 6편을 장당 2편: OpenSeeker·SearchArt / Iris·GRADS / Bathys·Capability Frontier), 마무리 | 8 |

예상 장 수는 41장입니다(앞부분 9, 논문 장 24, 뒷부분 8). 조건부 단독 장(ZeroSearch, DR Tulu, OpenResearcher)을 모두 받으면 논문 장이 27장, 전체 44장이 됩니다.

deck을 만들기 전에 확인할 사실은 넷입니다.

- 그림에만 있는 통제 비교 값을 PDF 그림에서 읽습니다. WebDancer Fig. 3(Open-only 대 합성 데이터), WebShaper Fig. 7(형식화·층별 확장 ablation), DR Tulu Fig. 6(진화 rubric), DR Tulu 2 Fig. 4a·4b(시뮬레이션 대 live, 말뭉치 비교), FORT Fig. 3a(데이터셋별 증거 전 답 비율)입니다.
- FORT Table 3(검색 비용을 맞춘 비교)의 backbone을 부록에서 확인합니다. 본문에는 "backbone ... fixed"만 있습니다.
- 채택 현황 장에 쓸 Nemotron 3 Ultra·Olmo 3·MiroVerse 수치는 조사 파일 값이며 이번에 원문을 다시 열지 않았습니다.
- 남은 문제 장에 쓸 2026 후보 6편의 ①② 한 줄은 이번에 원문을 확인하지 않았습니다.

## References

- [1] Search-R1: Training LLMs to Reason and Leverage Search Engines with Reinforcement Learning, arXiv:2503.09516, https://arxiv.org/html/2503.09516
- [2] ZeroSearch: Incentivize the Search Capability of LLMs without Searching, arXiv:2505.04588, https://arxiv.org/html/2505.04588
- [3] WebDancer: Towards Autonomous Information Seeking Agency, arXiv:2505.22648, https://arxiv.org/html/2505.22648
- [4] WebSailor: Navigating Super-human Reasoning for Web Agent, arXiv:2507.02592, https://arxiv.org/html/2507.02592
- [5] WebShaper: Agentically Data Synthesizing via Information-Seeking Formalization, arXiv:2507.15061, https://arxiv.org/html/2507.15061
- [6] Beyond Ten Turns: Unlocking Long-Horizon Agentic Search with Large-Scale Asynchronous RL (ASearcher), arXiv:2508.07976, https://arxiv.org/html/2508.07976
- [7] WebExplorer: Explore and Evolve for Training Long-Horizon Web Agents, arXiv:2509.06501, https://arxiv.org/html/2509.06501
- [8] DR Tulu: Reinforcement Learning with Evolving Rubrics for Deep Research, arXiv:2511.19399, https://arxiv.org/html/2511.19399
- [9] OpenResearcher: A Fully Open Pipeline for Long-Horizon Deep Research Trajectory Synthesis, arXiv:2603.20278, https://arxiv.org/html/2603.20278
- [10] FORT-Searcher: Synthesizing Shortcut-Resistant Search Tasks for Training Deep Search Agents, arXiv:2606.12087, https://arxiv.org/html/2606.12087
- [11] DR Tulu 2: Scaling Simulated Environments for Deep Research Agents, arXiv:2612.02821, https://arxiv.org/html/2612.02821
- [12] 조사 파일: [research/07-search-agent.md](../../research/07-search-agent.md)
- [13] 시리즈 공통 원칙: [PRINCIPLES.md](../PRINCIPLES.md) "논문 서사" 절
