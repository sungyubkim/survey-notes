# Search / Deep research agent post-training 데이터 조사

## 결론

- 이 도메인 데이터는 Search-R1처럼 NQ·HotpotQA 같은 기존 multi-hop QA를 그대로 RLVR 프롬프트로 쓰는 단계에서 출발했습니다 [1]. 2025년 중반 WebSailor·ASearcher·WebExplorer가 엔티티 그래프나 웹 탐색으로 질문을 만들고 단서를 흐리게 바꿔(obfuscation) BrowseComp형 고불확실성 QA를 합성하는 방식으로 옮겨 갔습니다 [4][6][7]. WebShaper는 단서 흐리기가 아니라 집합론 형식화와 층별 확장으로 질문을 어렵게 만듭니다 [5].
- 2025년 말 DR Tulu가 짧은 정답 QA로는 장문 보고서 능력을 가르칠 수 없다고 보고 진화형 rubric 보상(RLER)을 도입했습니다 [8]. 2026년에는 FORT-Searcher·Bathys처럼 검색 shortcut 차단과 답 유일성 검증이 합성의 핵심 과제가 되었습니다 [9][17].
- 2026년 12월 현재 표준 레시피는 근거 사슬을 보존한 검증형 질문 합성, 단서 난독화, 로컬 코퍼스나 시뮬레이션 검색 환경에서의 RL 세 가지를 묶은 형태입니다. 로컬 코퍼스 쪽은 OpenResearcher가 FineWeb 문서 위 오프라인 검색 환경과 궤적을 함께 공개했고, Nemotron 3 Ultra가 이를 SFT search 데이터로 채택했습니다 [27][26]. DR Tulu 2(DR-Anything)는 질문·verifier·검색 코퍼스를 agent 스스로 함께 합성하는 방향을 보여 줍니다 [10].

## 범위

넣는 것:

- multi-hop 검색 QA 합성(엔티티 그래프 random walk, 하이퍼링크 역추적, 질문 확장)
- 질문 난독화(obfuscation, fuzzing, long-to-short evolution)와 답 유일성·shortcut 검증
- 검색 agent 궤적 데이터(rejection sampling, CoT 재구성, 궤적 필터)
- 장문 deep research 보고서용 프롬프트와 rubric 보상 데이터
- 시뮬레이션 검색 환경(LLM 검색 시뮬레이터, 로컬 코퍼스 + BM25)

빼는 것:

- 일반 tool use·function calling·MCP 궤적은 06(tool use)에서 다룹니다. Kimi-Researcher의 tool-centric task처럼 검색 외 도구를 강제하는 데이터도 06 경계에 걸리므로 여기서는 채택 현황으로만 언급합니다.
- 브라우저 화면을 클릭으로 조작하는 웹 GUI 환경(WebAnything 등)은 08(GUI agent)에 둡니다.
- 사무 생산성 과업 합성(Agent-R2)은 06 또는 17에서 다룹니다.
- BrowseComp, BrowseComp-Plus 같은 benchmark는 선정 대상이 아니며, 합성 데이터가 겨냥하는 목표로만 언급합니다.
- Agentic continual pre-training(mid-training) 데이터는 post-training 데이터가 아니므로 탈락 후보에 둡니다.
- RL 알고리즘(GRPO 변형, credit assignment)만 바꾼 논문은 데이터 기여가 없으므로 넣지 않습니다.

## 차별점 축

1. **불확실성 주입 방식**: 질문을 어렵게 만드는 연산입니다. 논문들은 체인 확장(injection, layer-wise expansion)과 단서 흐리기(obfuscation, fuzzing, 단서 삭제) 가운데 무엇을 얼마나 쓰는지로 경쟁합니다.
2. **답 유일성·shortcut 검증**: 합성한 질문이 정확히 하나의 답을 가리키고, 검색 없이 기억이나 단일 검색으로 풀리지 않는지 확인하는 장치입니다. 검증을 몇 단계로, 어떤 solver로 하는지가 경쟁 지점입니다.
3. **합성 주체**: 질문을 만드는 쪽이 정적 템플릿인지, LLM 재작성기인지, 검색 도구를 쓰는 agent인지, 학습 중인 정책 자신인지입니다. 뒤로 갈수록 난이도를 정책 능력에 맞춰 조절합니다.
4. **보상 형태**: 짧은 정답의 EM이나 LLM judge 판정에서 장문 보고서의 rubric 점수로 넓어지는 축입니다. rubric을 고정할지, 정책과 함께 진화시킬지가 경쟁 지점입니다.
5. **검색 환경**: live web API, LLM 검색 시뮬레이터, 로컬 코퍼스 중 무엇으로 RL을 돌리는지입니다. 비용·속도와 sim-to-real gap 사이의 균형을 놓고 경쟁합니다.
6. **궤적 구성**: teacher 궤적을 어떻게 거르고 다듬는지입니다(정답 일치, 길이 상한, 도구 호출 수 하한, CoT 재구성, 검증 단계 삽입).

## 핵심 논문 (11편, 시간순)

| # | 논문 | 연도 | arXiv ID | 갈래(SFT/Pref/RLVR/Env) | 깊게 판 축 | 앞 데이터의 한계 → 이 논문이 바꾼 것 | 규모 | vault 노트 |
|---:|---|---|---|---|---|---|---|---|
| 1 | Search-R1: Training LLMs to Reason and Leverage Search Engines with Reinforcement Learning | 2025 | 2503.09516 | RLVR | 보상 형태 | 검색 증강은 프롬프팅·SFT에 머물렀음 → 기존 QA 정답만으로 검색 호출을 RL로 학습하는 출발점을 만듦 | NQ와 HotpotQA 학습셋 병합 [1] | `Training/Methods/RL/Multi-Turn/Search-R1.md` |
| 2 | ZeroSearch: Incentivize the Search Capability of LLMs without Searching | 2025 | 2505.04588 | Env | 검색 환경 | 실제 검색 API는 비용이 크고 문서 품질을 통제할 수 없음 → SFT한 LLM이 유용·잡음 문서를 생성하는 시뮬레이터와 품질 저하 커리큘럼 | RL 데이터는 NQ+HotpotQA, 시뮬레이터 SFT 규모 미확인 [2] | `Training/Applications/Agent/ZeroSearch.md` |
| 3 | WebDancer: Towards Autonomous Information Seeking Agency | 2025 | 2505.22648 | SFT+RLVR | 합성 주체, 궤적 구성 | 기존 QA는 얕은 검색으로 풀림 → 웹 크롤링 QA(crawlQA)와 쉬운 질문을 단계적으로 어렵게 바꾸는 e2hQA | e2hQA 40K, crawlQA 60K, SFT 7,678(Short-CoT)/6,550(Long-CoT), RL 약 5,000 [3] | 없음 |
| 4 | WebSailor: Navigating Super-human Reasoning for Web Agent | 2025 | 2507.02592 | SFT+RLVR | 불확실성 주입, 궤적 구성 | multi-hop QA는 해결 경로가 선형이라 불확실성이 낮음 → 비선형 그래프 subgraph와 정보 난독화로 Level 3 고불확실성 QA(SailorFog-QA) | 총 규모 미보고, RFT cold start 2k 남짓 [4] | 없음 |
| 5 | WebShaper: Agentically Data Synthesizing via Information-Seeking Formalization | 2025 | 2507.15061 | SFT+RLVR | 불확실성 주입, 답 유일성 | 정보를 먼저 모으고 질문을 쓰면 추론 구조와 정보 구조가 어긋남 → 집합론(Knowledge Projection)으로 과제를 먼저 형식화하고 Expander agent가 층별 확장 | seed 18k, 최종 궤적 5,000 [5] | 없음 |
| 6 | Beyond Ten Turns: Unlocking Long-Horizon Agentic Search with Large-Scale Asynchronous RL (ASearcher) | 2025 | 2508.07976 | RLVR | 합성 주체, 답 유일성 | 기존 online RL은 턴 수를 10 이하로 묶어(Search-R1 등) 복잡한 전략을 배우지 못하고, 공개 QA는 낡았거나 단순하거나 작음 → 프롬프트 기반 agent가 injection·fuzzing으로 QA를 합성하고 3단계 품질 검증 | seed 14,107 → 합성 134k 중 도구 필요 25,624, 공개 QA 16k, 학습셋 35k × 2벌 [6] | 없음 |
| 7 | WebExplorer: Explore and Evolve for Training Long-Horizon Web Agents | 2025 | 2509.06501 | SFT+RLVR | 불확실성 주입 | 그래프 기반 합성은 노드 확장·선택 휴리스틱 설계가 복잡하고, 진화 기반 합성(injection)은 질문을 부자연스럽게 길게 만듦 → 모델 기반 탐색으로 정보 공간을 만들고 단서를 지우는 long-to-short evolution | QA 약 40K, SFT 약 13K, RL 약 12K [7] | 없음 |
| 8 | DR Tulu: Reinforcement Learning with Evolving Rubrics for Deep Research | 2025 | 2511.19399 | SFT+RLVR(rubric) | 보상 형태 | 공개 deep research agent는 짧은 정답 QA로만 학습함 → 장문 질문에 검색 기반 초기 rubric과 정책과 함께 진화하는 rubric(RLER) | SFT 16K 궤적, RL 약 5K + RaR 4K 프롬프트 [8] | 없음 |
| 9 | OpenResearcher: A Fully Open Pipeline for Long-Horizon Deep Research Trajectory Synthesis | 2026 | 2603.20278 | SFT(오프라인 검색 환경 + 궤적) | 검색 환경, 궤적 구성 | Search-R1 궤적은 2~5턴으로 짧고, 긴 궤적 합성(WebExplorer·MiroThinker)은 live 검색 API에 기대 비싸고 재현·분석이 어려움 → 1회 corpus bootstrapping과 궤적 합성을 분리해 FineWeb 문서와 gold 문서로 된 오프라인 search·open·find 환경에서 장기 궤적을 만들고 환경까지 공개 | FineWeb 문서 15M + gold 문서 약 10K, 궤적 97K+ [27] | 없음 |
| 10 | FORT-Searcher: Synthesizing Shortcut-Resistant Search Tasks for Training Deep Search Agents | 2026 | 2606.12087 | SFT | 답 유일성·shortcut 검증 | 복잡하게 만든 질문에도 과선택 단서·직접 검색 가능 사실·사전지식 같은 shortcut이 남음 → 엔티티 선택·증거 그래프·질문 작성·적대적 정제 네 단계에서 shortcut 차단 | 성공 궤적 40K [9] | 없음 |
| 11 | DR Tulu 2: Scaling Simulated Environments for Deep Research Agents | 2026 | 2612.02821 | Env+RLVR | 검색 환경, 합성 주체 | live web RL은 API 비용과 대기 시간 때문에 확장이 어려움 → agent가 문서 컬렉션에서 질문·verifier를 만들고 hard-negative를 붙인 로컬 코퍼스를 함께 합성(DR-Anything) | General Web 1,131·Finance 100·Science 100개 과제 [10] | `Data/Agentic/RLVR/DR-Tulu-2-Scaling-Simulated-Environments-for-Deep-Research-Agents.md` |

### 논문별 상세

**1. Search-R1 [1]**

- 차별점: 검색 엔진 호출을 추론 중간에 끼워 넣고 최종 답 정답 여부만으로 RL을 돌립니다. 데이터 측면에서는 새 데이터를 만들지 않았고, 논문은 "we merge the training sets of NQ and HotpotQA to form a unified dataset"이라고 적습니다.
- 파이프라인: 기존 QA 학습셋 병합 → 검색 토큰을 포함한 rollout → 정답 보상.
- 검증: gold answer와의 일치입니다.
- 이후 영향: ZeroSearch를 비롯한 2025년 상반기 검색 RL 논문 다수가 같은 NQ+HotpotQA 설정을 따랐습니다 [2]. 동시에 이 QA가 BrowseComp류 과제에 비해 너무 쉽다는 문제의식이 이후 합성 계열의 출발점이 되었습니다 [6].

**2. ZeroSearch [2]**

- 차별점: 실제 검색 엔진 대신 LLM을 검색 모듈로 SFT해, 프롬프트 몇 단어만 바꿔 유용한 문서와 잡음 문서를 골라 생성하게 합니다.
- 파이프라인: 실제 검색 엔진과 다회 상호작용한 궤적 수집 → query-document 쌍 추출 → LLM judge가 문서의 유용·잡음 라벨 부여 → 시뮬레이터 경량 SFT → RL에서 문서 품질을 점점 낮추는 커리큘럼 rollout.
- 검증: 학습 질문은 Search-R1과 같은 NQ+HotpotQA이지만, 보상은 EM이 긴 답에 정답을 끼워 넣는 reward hacking을 일으켜 F1을 씁니다(§3.5). 저자들은 7B 시뮬레이터가 실제 검색 엔진과 비슷하고 14B 시뮬레이터는 이를 넘는다고 보고합니다.
- 이후 영향: 검색 환경 자체를 데이터 자산으로 보는 관점을 열었습니다. 같은 방향의 사례로 Tongyi DeepResearch의 오프라인 Wikipedia 환경[11], OpenResearcher의 FineWeb 오프라인 환경[27], DR Tulu 2의 로컬 코퍼스[10]가 있지만, OpenResearcher와 DR Tulu 2는 ZeroSearch를 인용하지 않고 LLM 시뮬레이터와 비교하지도 않습니다. DR Tulu 2가 출발점으로 인용하는 것은 Search-R1의 Wikipedia 인덱스, OpenResearcher, DR Tulu의 rate limit입니다. Tongyi와의 인용 관계는 확인하지 않았습니다.
- 선정 판단: 2차 조사는 LLM이 문서를 생성하는 시뮬레이터가 2026년 recipe에서 실제 문서 기반 로컬 코퍼스로 대체되었다며 탈락을 제안했습니다. live web을 통제 가능한 학습 환경으로 바꾼 첫 지점이라 이후 오프라인 환경 계열이 따라간 전환점이므로 핵심에 남깁니다. 2026년 recipe의 대표는 OpenResearcher와 DR Tulu 2입니다.

**3. WebDancer [3]**

- 차별점: 데이터 중심 4단계(browsing 데이터 구축, 궤적 샘플링, SFT cold start, RL)로 agent 구축을 정리했습니다.
- 파이프라인: crawlQA는 arxiv·github·wiki 같은 사이트의 root URL에서 하이퍼링크를 재귀적으로 따라가며 모은 내용으로 GPT-4o가 COUNT·MULTI-HOP·INTERSECTION 유형 QA를 만듭니다. e2hQA는 SimpleQA류 질문의 엔티티를 검색 결과로 다시 서술해 하위 문제로 바꾸며, 답은 바꾸지 않은 채 재작성 횟수로 추론 단계 수를 조절합니다.
- 검증·필터: GPT-4o(Short-CoT)와 QwQ-Plus(Long-CoT)로 궤적을 만들고 rejection sampling 뒤 유효성·정답·품질 3단계 필터를 거칩니다.
- 이후 영향: WebShaper는 e2h식 순차 확장을 Sequential 구조로 분류해 상수가 답에 바로 닿는 reasoning shortcut이 생긴다고 비판하고, 층별 확장을 대안으로 제시했습니다(2507.15061 §3.2.2). 계승보다 반박 관계입니다. MiroVerse는 WebDancer 데이터를 재사용합니다 [12].

**4. WebSailor [4]**

- 차별점: 불확실성 수준을 세 단계로 나누고, 불확실성이 높으면서 줄이기도 어려운 Level 3 과제를 겨냥합니다. 초록은 "generating novel, high-uncertainty tasks through structured sampling and information obfuscation"이라고 적습니다.
- 파이프라인: Wikidata SPARQL로 희귀 엔티티를 seed로 삼아 random walk로 그래프를 넓힘(선형 체인을 피함) → 다양한 위상의 subgraph 샘플링 → 정확한 날짜를 기간으로 바꾸거나 이름 일부를 가리는 난독화로 QA 생성.
- 검증·필터: 오픈소스 LRM 궤적에서 장황한 원래 사고를 버리고 행동마다 짧은 CoT를 재구성합니다. 정답 일치, 32k 토큰 이하, 도구 호출 5회 초과("we retain only trajectories with more than five tool calls")로 거릅니다 [4]. cold start 데이터는 "just over 2k"이며 SailorFog-QA 총 규모는 보고하지 않습니다 [4].
- 이후 영향: 단서 난독화는 GLM-4.5의 selective obfuscation[14], Tongyi DeepResearch의 불확실성 증대 단계[11], WebExplorer의 long-to-short evolution[7]에서 반복되며 이 도메인의 기본 연산이 되었습니다.

**5. WebShaper [5]**

- 차별점: 정보를 먼저 모으고 질문을 쓰는 방식은 추론 구조와 정보 구조가 어긋난다고 보고, 과제를 먼저 집합론으로 형식화합니다("systematically formalizes IS tasks through set theory").
- 파이프라인: 오프라인 Wikipedia에서 random walk로 seed QA 생성 → WebDancer 프레임워크와 QwQ로 5회 rollout 중 1회 이상 맞힌 질문만 남겨 seed 18k 확보 → Search·Summarize·Validate 도구를 쓰는 ReAct Expander가 KP 그래프의 leaf 상수를 하위 질문으로 바꾸며 층별 확장(답은 유지).
- 검증: Validate 도구의 일관성 검사는 상수가 하위 질문의 정답인지가 아니라 타입만 맞는지 확인합니다(§3.2.3 "we don't check whether C is strictly the answer to the sub-question"). 층별 확장으로 중복과 추론 shortcut을 구조적으로 줄입니다.
- 이후 영향: Hugging Face `Alibaba-NLP/WebShaper`로 공개되었고, MiroVerse에 일부가 섞여 쓰입니다 [12]. Tongyi DeepResearch 보고서의 형식화 기반 QA 검증으로 이어집니다 [11].

**6. ASearcher [6]**

- 차별점: 사람이 설계한 규칙 대신 프롬프트 기반 LLM agent가 직접 검색하며 QA를 합성합니다("autonomously synthesizes high-quality and challenging QAs").
- 파이프라인: seed 질문의 엔티티에 Wikipedia 등에서 찾은 사실을 넣는 injection과 세부를 흐리는 fuzzing을 반복합니다. 논문은 seed 14,107개에 평균 6.3회 injection, 3.2회 fuzzing을 적용했다고 적습니다. 과정 내내 supporting fact를 추적합니다.
- 검증: 기본 품질(명확성, supporting fact 대비 정확성) → 난이도 측정(QwQ-32B 무도구 풀이) → 답 유일성(불일치 답이 또 다른 정답인지 확인)의 3단계이며, 검색 없이 풀리는 질문은 버립니다.
- 규모: 서론은 "From 14k seed QAs, we generate 134k high-quality samples, with 25.6k requiring external tools for resolution"이라고 적습니다. 134k는 합성 전체, 25,624는 그중 도구가 필요한 최종 선별분입니다 [6].
- 이후 영향: 공개 QA(HotpotQA, 2WikiMultiHopQA 304k에서 16k로 필터)와 합성 QA를 섞은 35k 학습셋을 7B/14B용과 QwQ-32B용 두 벌로 공개해 오픈 검색 RL의 기준 데이터 중 하나가 되었습니다 [6].

**7. WebExplorer [7]**

- 차별점: 정보를 더하는 대신 단서를 지우고 흐려서 어렵게 만듭니다. evolution 프롬프트는 "Remove some descriptions, especially when there are multiple descriptions"라고 지시합니다.
- 파이프라인: Wikipedia seed 엔티티와 BrowseComp-en 예시 3개를 주고 모델이 검색·브라우징으로 정보 공간을 만든 뒤 QA 작성 → 최대 5회 long-to-short evolution.
- 검증·필터: 상용 모델 궤적을 rejection sampling으로 정답 궤적만 남깁니다. RL 보상은 0.2·R_format + R_correct이며 DeepSeek-V3가 판정합니다.
- 이후 영향: Qwen3-8B에서 문맥과 턴 상한을 64K·50턴에서 128K·100턴까지 단계적으로 늘리는 장기 RL 설정을 공개 데이터와 함께 보여 주었습니다.

**8. DR Tulu [8]**

- 차별점: 초록은 "most open deep research agents are trained on easily verifiable short-form QA tasks"라고 지적하고, 장문 과제에 맞는 보상을 rubric으로 만듭니다. rubric은 정책과 함께 진화합니다("rubrics are constructed and maintained to co-evolve with the policy model").
- 파이프라인: SFT 프롬프트는 SearchArena(일반)와 OpenScholar(과학)의 장문 질문, HotpotQA·TaskCraft·WebWalker-Silver·MegaScience의 단문 질문, PopQA를 본뜬 합성 질문입니다. GPT-5가 궤적을 생성합니다. RL은 장문 질문만 써서 SearchArena·OpenScholar 약 5K에 RaR 4K를 더합니다.
- 검증·보상: 질문마다 웹 검색 결과로 초기 rubric을 만들어 고정해 두고, 매 스텝 rubric LM이 rollout 응답들을 보고 긍정 rubric(새로 찾은 지식)과 부정 rubric(검색 문서 그대로 복사 같은 reward hacking)을 추가합니다. 보상 분산이 0인 rubric은 지우고 표준편차 상위 K_max개만 남깁니다(K_s, K_max 값은 미확인).
- 이후 영향: 장문 deep research 보고서 데이터에 rubric 보상을 붙이는 방식의 기준점이 되었고, vault의 RubricEM 같은 후속 rubric RL이 DR Tulu를 기반으로 삼습니다.

**9. OpenResearcher [27]**

- 차별점: 1회 corpus bootstrapping과 궤적 합성을 분리해, live web 없이 재현 가능한 오프라인 검색 환경에서 장기 deep research 궤적을 만듭니다.
- 파이프라인: FineWeb 문서 15M에, 질문과 정답을 이어 붙인 질의로 Serper에서 가져온 gold 문서 약 10K를 더해 오프라인 search·open·find 환경을 구성 → GPT-OSS-120B가 궤적 97K+를 생성합니다. 도구 호출 100회 이상인 긴 꼬리를 포함하며, 궤적과 함께 환경도 공개합니다 [27].
- 이후 영향: Nemotron 3 Ultra가 상업 이용 가능 부분집합을 SFT search 데이터로 직접 채택했습니다 [26]. "로컬 코퍼스 검색 환경" 축에서 ZeroSearch의 LLM 시뮬레이터보다 2026년 recipe에 가까운 대표입니다.

**10. FORT-Searcher [9]**

- 차별점: 의도한 구성 복잡도와 검색으로 실제 쓸 수 있는 shortcut을 분리한 난이도 틀을 제시합니다. 지나치게 선택적인 단서, 겹치는 증거, 직접 검색되는 사실, 사전지식으로 추론되는 답을 shortcut으로 정의합니다.
- 파이프라인: 엔티티 선택 → 증거 그래프 구성 → 질문 작성 → 적대적 정제의 네 단계에서 각 shortcut 위험을 막습니다.
- 검증: 그래프 복잡도나 검색 길이 대신 solver 궤적 진단(답이 얼마나 늦게 드러나는지, 검색 노력, 증거 분산)으로 데이터 품질을 잽니다. 저자들은 기존 공개 deep-search 데이터보다 답 노출이 늦고 증거가 더 흩어져 있다고 보고합니다.
- 규모: 최종 학습셋은 성공 궤적 40K개이며, 그래프 깊이 상한 4, 노드 추가 예산 20, 정제 1회 이하로 설정했습니다(Table 10) [9]. 데이터셋 난이도 비교 대상은 InfoSeek, DeepResearch-9K, MiroVerse-Voyager, DeepDive, OpenSeeker, REDSearcher 6종이고 가장 강한 기준선은 REDSearcher입니다(§4.3.1).
- 이후 영향: SFT만으로 같은 규모 agent 중 최고 성능을 냈다고 보고해, 2026년 합성 경쟁이 질문 복잡도에서 shortcut 저항성으로 옮겨 갔음을 보여 줍니다.

**11. DR Tulu 2 [10]**

- 차별점: SWE-smith가 코드 저장소를 과제와 실행 환경으로 바꾸듯, deep research agent 자신이 문서 컬렉션과 소수 seed에서 질문·verifier·로컬 검색 환경을 함께 만듭니다.
- 파이프라인: seed마다 문서 컬렉션에서 근거 fact 목록을 모아 질문과 verifier 생성 → 근거 문서 주변에 agent가 검색할 법한 웹 문서(hard-negative)를 한 번 수집해 로컬 코퍼스 확장 → BM25로 서빙하며 RL. 과제는 General Web 1,131개(Wikipedia, 단답 verifier), Finance 100개(SEC filing, 단답 verifier), Science 100개(과학 논문 + Asta Scholar QA 실제 질의 seed, rubric verifier)입니다 [10].
- 검증: 합성 verifier가 최종 답을 채점합니다. 저자들은 로컬 검색이 검색 API 비용을 260배, rollout당 검색 대기를 233배 줄였고, 시뮬레이션 학습 agent가 live search 학습 agent와 같은 성능을 내 sim-to-real gap이 없었다고 보고합니다.
- 이후 영향: 2026년 12월 발표라 후속 채택은 아직 확인되지 않습니다. 실제 문서에 hard negative를 붙인 로컬 환경이 live web RL을 대신할 수 있다는 근거를 제시합니다. ZeroSearch는 인용하지 않으며, 출발점으로 인용하는 것은 Search-R1의 Wikipedia 인덱스, OpenResearcher, DR Tulu의 rate limit입니다(2612.02821 §1·§2).

## 2026 최신 후보

- **OpenSeeker** (2603.15594, 2026-03) [28]: web graph 위상 확장과 엔티티 난독화로 QA를 만들고 회고 요약으로 잡음을 줄인 궤적 11.7k만으로 SFT해 BrowseComp 29.5%(DeepDive 15.3%)를 보고하며 데이터를 전부 공개했습니다. FORT-Searcher가 데이터셋 난이도 비교 대상 6종 중 하나로 씁니다 [9].
- **SearchArt** (2607.24850, 2026-07) [15]: 웹 문서와 자동 구축한 증거 그래프에서 QA와 검색 궤적을 함께 만들고, QA 일관성·궤적 품질·근거 관련성을 검증한 뒤 SFT와 RL에 씁니다. 검증 중심 합성이 대규모로 가능함을 보이지만 규모 수치를 확인하지 못해 핵심에서 뺐습니다.
- **Iris: Climbing to the Search Frontier** (2609.04304, 2026-09) [16]: 웹 코퍼스의 하이퍼링크에서 multi-hop 체인을 역으로 만들고, 답이 아닌 엔티티를 서술형 참조로 바꿔 문자열 매칭을 막습니다. 참조 모델이 기억만으로는 못 풀고 근거가 주어지면 푸는 질문만 남기는 필터가 특징입니다.
- **GRADS** (2610.21167, 2026-10) [18]: 답 뒤의 증거·추론 의존 그래프를 유지하고 관련 subgraph에 조건을 걸어 생성해, 의도한 난이도와 실제 난이도를 맞춥니다. 보안·SWE·과학 문서 도메인으로 검색 데이터를 넓힌 점이 주목할 만합니다.
- **Bathys: Advancing Deep Search Agents** (2611.32660, 2026-11) [17]: 단서마다 별도 검색으로 찾아야 하는 간접 참조로 바꾸고, 증거 사슬을 보존해 단서들이 정확히 하나의 답을 가리키는지 확인합니다. SFT·KTO·RL 다단계 레시피와 함께 나왔습니다.
- **Training at the Capability Frontier** (2612.28290, 2026-12) [19]: 하이퍼링크 Wikipedia 증거 그래프로 단서를 만들고, 645M 문서 로컬 코퍼스에서 현재 정책의 검색 시도로 난이도를 추정해 다음 라운드 질문을 고릅니다. 합성 주체가 정책 자신으로 옮겨 가는 흐름의 최신 사례입니다.

## 탈락 후보

- InfoSeek, Open Data Synthesis For Deep Research (2509.00375) [29]: HCSP 형식화로 50K+ 예제를 공개했지만 형식화 기반 합성은 WebShaper가 대표합니다.
- REDSearcher (2602.14234) [30]: 10K 텍스트 궤적·5K 멀티모달 궤적·1K RL 질의를 공개 예정이라고 밝혔지만 같은 축을 핵심 목록이 대표합니다.

- DeepDive (2509.10446) [20]: 지식 그래프 random walk와 LLM 난독화로 QA를 만들지만 WebSailor와 방식이 겹쳐 핵심에서 뺐습니다.
- Tongyi DeepResearch Technical Report (2510.24701) [11]: 데이터 파이프라인을 통합 정리한 보고서이며, 핵심 합성 기법은 WebSailor·WebShaper에서 이미 다뤘으므로 채택 현황에만 넣었습니다.
- MiroThinker (2511.11793) [13]: 초록이 학습 데이터를 밝히지 않고, 공개 데이터 MiroVerse는 기존 QA와 합성 데이터를 모은 것이라 채택 현황에만 넣었습니다.
- Kimi-Researcher (Moonshot 블로그, 2025-06) [21]: arXiv 논문이 없고 데이터를 공개하지 않았습니다.
- Step-DeepResearch Technical Report (2512.20491) [22]: atomic capability 기반 계획·보고서 작성 데이터 합성을 제시하지만 모델 보고서이고 데이터 공개 여부를 확인하지 못했습니다.
- Marco DeepResearch (2603.28376) [23]: 검증 단계를 넣은 QA와 궤적을 합성하지만 축이 FORT-Searcher·Bathys와 겹칩니다.
- QUEST (2605.24218) [24]: rubric tree로 8K 합성 과제를 만들었으나 2026년 상반기 논문이고 장문 rubric 축은 DR Tulu가 대표합니다.
- DeepResearcher (vault `Training/Applications/Agent/DeepResearcher.md`): 실제 웹 환경 RL의 학습 방법 논문이며 데이터 기여가 작습니다.
- Scaling Agents via Continual Pre-training (vault `Training/Methods/Pre-Training/DAPT/Scaling-Agents-via-Continual-Pre-training.md`): mid-training 데이터라 post-training 범위 밖입니다.
- WebAnything (vault `Data/Agentic/SFT/WebAnything-From-the-Wild-Web-to-Scalable-Agent-Environments.md`): 웹 GUI 조작 환경이라 08 범위입니다.
- Agent-R2 (vault `Data/Agentic/Both/Agent-R2-...`): 사무 생산성 과업 데이터라 이 도메인 밖입니다.
- What Makes Good Agentic Data (ACE lens, vault `Data/Agentic/Both/What-Makes-Good-Agentic-Data-...`): agent 데이터 생성 서베이이므로 축 정리의 참고로만 씁니다.
- BrowseComp, BrowseComp-Plus, RiskChainBench (vault `Data/Agentic/Evaluation/`): benchmark라 선정 대상이 아닙니다. 합성 데이터 대부분이 BrowseComp형 난독화 질문을 목표로 삼습니다.

## 2026년 12월 채택 현황

- **Tongyi DeepResearch** [11]: 사람 주석 없는 자동 합성 파이프라인을 모든 학습 단계에 씁니다. post-training QA는 random walk 지식 그래프와 웹 표에서 subgraph를 뽑고 불확실성을 높이는 연산과 집합론 형식화 검증을 적용합니다. 2024 Wikipedia 기반 오프라인 환경에서 전략을 검증한 뒤 실제 환경에서 최종 학습한다고 적습니다.
- **DeepSeek-V3.2** [25]: search agent 과제 50,275개를 RL에 썼으며, 환경은 실제이고 프롬프트는 합성입니다. 웹 코퍼스의 롱테일 엔티티에서 질문 구성 agent가 QA를 만들고, 검색 가능한 검증 agent가 정답은 맞고 후보 답은 모두 틀린 쌍만 남깁니다. 검색이 도움이 되는 기존 helpful RL 데이터에 rubric 기반 generative reward model을 붙여 함께 섞습니다.
- **GLM-4.5** [14]: 지식 그래프 multi-hop 자동 파이프라인과 사람이 참여한 웹 내용 추출·선택적 난독화를 섞어 web-search RL용 QA를 만듭니다.
- **MiroThinker** [12][13]: MiroVerse-v0.1(147,985 샘플)로 학습합니다. 구성은 자체 엔진 출력(MiroVerse-Voyager1.0) 59,097, MuSiQue 29,572, HotpotQA 12,942, WebWalkerQA-Silver 10,817, MegaScience 10,615, TaskCraft 8,890, QA-Expert-Multi-Hop 6,187, OneGen-MultiHopQA 3,289, 2WikiMultihopQA 3,001, WikiTables 1,606, WebShaper 1,514, WebDancer 455입니다.
- **DR Tulu / DR Tulu 2** [8][10]: DR Tulu는 GPT-5 SFT 궤적 16K와 장문 RL 프롬프트(SearchArena, OpenScholar, RaR)를 씁니다. DR Tulu 2는 DR-Anything 로컬 환경에서 SFT 없이 RL만 합니다.
- **Kimi-Researcher** [21]: QA 쌍을 생성·검증하는 자동 파이프라인과 Pass@N 필터로 사소한 질문을 걸러 낸 hard search 과제를 씁니다.
- **Nemotron 3 Ultra** [26]: 본문 §3.1.1 "Search Capabilities"에 따르면 SFT에 Nemotron 3 Super의 search 궤적(Wikidata hub 엔티티에서 4~8 hop random walk로 만든 질문을 Tavily 검색 + MiniMax 2.1 교사로 풀이), OpenResearcher[27]의 상업 이용 가능 부분집합(97K 궤적 중), 데이터 vendor의 50~100회 검색 샘플(BrowseComp harness, MiniMax 2.5·GLM 5.1 교사)을 씁니다. §3.3.2 "Search Teacher"에 따르면 MOPD용 search 교사는 context 관리(discard-all reset, 요약 압축) 행동을 넣은 궤적으로 SFT합니다.
- **Olmo 3 Instruct** [31]: DR Tulu 파이프라인의 질의로 만든 Web Search QA 6.6K 궤적(GPT-5 agent + Serper API)을 function-calling SFT에 넣었습니다.

## 미확인 항목

1. ZeroSearch 시뮬레이터 SFT 데이터의 규모와 궤적 생성 모델.
2. WebSailor SailorFog-QA의 총 규모(논문은 cold start "just over 2k"만 적음).
3. DR Tulu RLER의 K_s, K_max 값.
4. SearchArt 데이터 규모(본문 HTML에서 QA·궤적 수를 찾지 못함).
5. MiroVerse-v0.1의 정확한 공개일. 데이터셋 카드에 날짜가 없고, 카드가 연결한 MiroThinker 논문 v1이 2025-11-14라는 것만 확인했습니다 [12].
6. Step-DeepResearch 합성 데이터의 공개 여부.

## References

[1] Search-R1: Training LLMs to Reason and Leverage Search Engines with Reinforcement Learning, https://arxiv.org/abs/2503.09516
[2] ZeroSearch: Incentivize the Search Capability of LLMs without Searching, https://arxiv.org/abs/2505.04588
[3] WebDancer: Towards Autonomous Information Seeking Agency, https://arxiv.org/abs/2505.22648
[4] WebSailor: Navigating Super-human Reasoning for Web Agent, https://arxiv.org/abs/2507.02592
[5] WebShaper: Agentically Data Synthesizing via Information-Seeking Formalization, https://arxiv.org/abs/2507.15061
[6] Beyond Ten Turns: Unlocking Long-Horizon Agentic Search with Large-Scale Asynchronous RL, https://arxiv.org/abs/2508.07976
[7] WebExplorer: Explore and Evolve for Training Long-Horizon Web Agents, https://arxiv.org/abs/2509.06501
[8] DR Tulu: Reinforcement Learning with Evolving Rubrics for Deep Research, https://arxiv.org/abs/2511.19399
[9] FORT-Searcher: Synthesizing Shortcut-Resistant Search Tasks for Training Deep Search Agents, https://arxiv.org/abs/2606.12087
[10] DR Tulu 2: Scaling Simulated Environments for Deep Research Agents, https://arxiv.org/abs/2612.02821
[11] Tongyi DeepResearch Technical Report, https://arxiv.org/abs/2510.24701
[12] MiroVerse-v0.1 dataset card, https://huggingface.co/datasets/miromind-ai/MiroVerse-v0.1
[13] MiroThinker: Pushing the Performance Boundaries of Open-Source Research Agents via Model, Context, and Interactive Scaling, https://arxiv.org/abs/2511.11793
[14] GLM-4.5: Agentic, Reasoning, and Coding (ARC) Foundation Models, https://arxiv.org/abs/2508.06471
[15] SearchArt: Training Long-Horizon Search Agent with Scalable Synthetic and Verified Task, https://arxiv.org/abs/2607.24850
[16] Iris: Climbing to the Search Frontier, https://arxiv.org/abs/2609.04304
[17] Bathys: Advancing Deep Search Agents, https://arxiv.org/abs/2611.32660
[18] GRADS: Graph-Regulated Agentic Data Synthesis with Controllable Difficulty, https://arxiv.org/abs/2610.21167
[19] Training at the Capability Frontier: Self-Improving Search Agents via Policy-Guided Task Synthesis, https://arxiv.org/abs/2612.28290
[20] DeepDive: Advancing Deep Search Agents with Knowledge Graphs and Multi-Turn RL, https://arxiv.org/abs/2509.10446
[21] Kimi-Researcher (Moonshot AI blog, 2025-06-20), https://moonshotai.github.io/Kimi-Researcher/
[22] Step-DeepResearch Technical Report, https://arxiv.org/abs/2512.20491
[23] Marco DeepResearch: Unlocking Efficient Deep Research Agents via Verification-Centric Design, https://arxiv.org/abs/2603.28376
[24] QUEST: Training Frontier Deep Research Agents with Fully Synthetic Tasks, https://arxiv.org/abs/2605.24218
[25] DeepSeek-V3.2: Pushing the Frontier of Open Large Language Models, https://arxiv.org/abs/2512.02556
[26] Nemotron 3 Ultra: Open, Efficient Mixture-of-Experts Hybrid Mamba-Transformer Model for Agentic Reasoning, https://arxiv.org/abs/2606.15007
[27] OpenResearcher: A Fully Open Pipeline for Long-Horizon Deep Research Trajectory Synthesis, https://arxiv.org/abs/2603.20278
[28] OpenSeeker: Democratizing Frontier Search Agents by Fully Open-Sourcing Training Data, https://arxiv.org/abs/2603.15594
[29] Open Data Synthesis For Deep Research (InfoSeek), https://arxiv.org/abs/2509.00375
[30] REDSearcher: A Scalable and Cost-Efficient Framework for Long-Horizon Search Agents, https://arxiv.org/abs/2602.14234
[31] Olmo 3, https://arxiv.org/abs/2512.13961

검증: 2026-12-21 2차 웹 조사(누락 탐색·원문 대조) 반영.
