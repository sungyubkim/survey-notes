# Tool use / Function calling (MCP 포함) post-training 데이터 조사

## 결론

Tool use 데이터는 실제 API를 모아 LLM으로 풀이 경로를 찾던 단일 호출 SFT(ToolBench, 2023)에서 출발했습니다. 이후 실행 결과로 정답을 거르는 검증 내장 합성(APIGen, ToolACE, 2024)과 시뮬레이션 사용자를 둔 multi-turn 대화 합성(APIGen-MT, 2025)으로 넘어갔고, 실제 MCP 서버를 실행하는 대규모 trajectory(Kimi K2, TOUCAN, 2025)를 거쳐 데이터 대신 **실행 가능한 환경**을 합성해 RL을 돌리는 방식(DeepSeek-V3.2, Agent World Model, 2025~2026)으로 무게중심이 옮겨 갔습니다.
2026년 12월 현재 표준은 "DB 상태를 가진 코드 기반 합성 환경 + 프로그램 검증기(상태 비교·verification function)로 RL, 그 앞단에 같은 환경에서 뽑은 SFT trajectory"입니다. 2026년 하반기에는 환경을 무엇에서 파생할지(LLM world model, 실제 MCP 실행 trace)와 환경 구성 비율(도구·DB 다양성)의 scaling을 두고 경쟁하고 있습니다.

## 범위

- 넣는 것: function calling(단일·병렬 호출, irrelevance 판단), API/도구 사용 trajectory, MCP 기반 데이터, tau-bench 류 multi-turn 사용자·정책·DB 상태가 있는 tool-agent 데이터, 이를 위한 합성 tool 환경(RL 환경 포함), tool-calling preference 데이터.
- 빼는 것: repo 단위 이슈 해결(04 SWE agent), shell·terminal 과제(05 Terminal), 검색·deep research(07), GUI·computer use(08). 생산성 문서 작업처럼 terminal·파일 workspace가 중심인 환경(WorkFactory, Agent-R2, TEV)은 05 쪽과 경계에 있어 탈락 후보로만 적었습니다.
- 경계 규칙: 같은 논문이 search·code·general agent를 함께 합성하면(DeepSeek-V3.2) 이 파일은 "general agent(합성 tool 환경)" 갈래만 다룹니다.
- Evaluation 논문(BFCL, tau-bench/tau2-bench, MCP-Universe, MCPEval)은 선정하지 않고 데이터가 겨냥한 동기로만 언급합니다.

## 차별점 축

1. **도구 출처(realism)**: 도구가 실제 API·MCP 서버인지, LLM이 합성한 명세인지, 코드로 구현한 합성 도구인지를 정합니다. 논문들은 "실제성"과 "규모·안정성" 사이의 교환을 놓고 경쟁합니다.
2. **정답 검증 방식**: 형식 검사, 실제 실행, LLM judge, DB 상태 비교·검증 함수 중 무엇으로 거르는지를 정합니다. 경쟁 지점은 LLM 판단을 얼마나 프로그램 검증으로 대체하는지입니다.
3. **상호작용 구조(multi-turn·상태)**: 단일 호출, 다단계 호출, 사용자 시뮬레이터가 있는 multi-turn, DB 상태 변화가 있는 stateful 과제 중 어디까지 다루는지입니다. 경쟁 지점은 tau-bench 류 정책 준수·상태 변화 과제를 얼마나 재현하는지입니다.
4. **환경화(SFT 데이터 vs RL 환경)**: 정적 trajectory를 내놓는지, 재설정 가능한 실행 환경과 보상까지 내놓는지입니다. 경쟁 지점은 환경 수와 환경당 신뢰도(버그율)입니다.
5. **다양성·조합 커버리지**: API 풀 크기, 도구 조합 그래프, 도메인·DB 다양성을 정합니다. 경쟁 지점은 "과제 수"보다 "도구·DB 다양성"을 늘리는 쪽이 낫다는 근거를 누가 먼저 보이는지입니다.
6. **난이도·실패 경로(edge case)**: happy path만 담는지, 규칙 위반·무관 질의·오류 복구까지 담는지입니다.

## 핵심 논문 (10편, 시간순)

| # | 논문 | 연도 | arXiv ID | 갈래 | 깊게 판 축 | 앞 데이터의 한계 → 이 논문이 바꾼 것 | 규모 | vault 노트 |
|---|---|---|---|---|---|---|---|---|
| 1 | ToolLLM (ToolBench) [1] | 2023 | 2307.16789 | SFT | 도구 출처, 다양성 | 앞 데이터는 실제 API가 아니거나(APIBench·ToolAlpaca 실제 호출 0회) 범위가 작고(API-Bank 53개) 단일 도구에 묶임 → RapidAPI 실제 REST API를 대량 수집하고 DFS 결정 트리로 풀이 경로를 자동 주석 | RESTful API 16,464개, 49개 카테고리, instance 126,486개 [1] | 없음 |
| 2 | APIGen [2] | 2024 | 2406.18518 | SFT | 정답 검증 방식 | ChatGPT 주석을 검증 없이 사용 → 형식 검사·실제 실행·의미 검증의 3단계 필터를 생성 과정에 내장 | 실행 가능 API 3,673개, 공개 데이터 60,000개 [2] | `Data/Agentic/SFT/APIGen.md` |
| 3 | ToolACE [3] | 2024 | 2409.00920 | SFT | 다양성, 정답 검증 방식 | 공개 API 의존으로 커버리지가 좁고 zero-shot·단일 turn에 묶임 → 수집한 실제 API에 self-evolution으로 합성한 API 명세를 더한 풀을 만들고 multi-agent 대화 + 규칙·모델 이중 검증(실행 없음) | API 풀 26,507개(실제 + 합성), 공개 부분집합 11,300행 [3][39] | `Training/Applications/Agent/ToolACE.md` |
| 4 | APIGen-MT [4] | 2025 | 2504.03601 | SFT | 상호작용 구조 | 단일 turn 위주 → 정답 action이 있는 task blueprint를 먼저 검증하고, 시뮬레이션 사용자와의 상호작용으로 multi-turn trajectory로 펼침(tau-bench 겨냥) | 공개 trajectory 5K [4] | 없음 |
| 5 | Kimi K2 [5] | 2025 | 2507.20534 | SFT + RL | 도구 출처, 다양성 | 실제 환경은 비용·복잡도·개인정보·접근성 때문에 대규모 구축이 어려움 → GitHub의 실제 MCP 도구 명세와 진화 합성 도구, 도구 실행 시뮬레이터로 수천 개 agent를 만들고 rubric 기반 LLM judge로 trajectory 선별, 실제 실행 sandbox 병행 | 실제 MCP 도구 3000+, 합성 도구 20,000+ [5] | `Models/Moonshot/Kimi-k-2.md` |
| 6 | TOUCAN [6] | 2025 | 2510.01179 | SFT | 도구 출처, 상호작용 구조 | 공개 tool-agent 데이터의 다양성·현실성·multi-turn 부족 → 실제 MCP 환경을 실행해 대규모 trajectory를 만들고 규칙·모델 검증과 세 가지 확장(무관 질의, persona, multi-turn) 적용 | trajectory 1.5M, MCP 서버 약 500개 [6] | `Data/Agentic/SFT/TOUCAN-Synthesizing-1.5M-Tool-Agentic-Data-from-Real-World-MCP-Environments.md` |
| 7 | DeepSeek-V3.2 [7] | 2025 | 2512.02556 | Env (RLVR) | 환경화, 정답 검증 방식 | 오픈 모델의 agent 일반화·지시 준수 격차(원문은 앞 tool 데이터의 한계를 동기로 들지 않음) → agent가 DB·도구·과제·solution 함수·verification 함수를 함께 합성하고, RL로 pass@100이 0인 과제를 제거 | general agent 환경 1,827개, 과제 4,417개 [7] | `Models/DeepSeek/DeepSeek-V3.2.md` |
| 8 | Agent World Model [8] | 2026 | 2602.10090 | Env (RLVR) | 환경화, 상호작용 구조 | LLM 시뮬레이터의 상태 불일치 → SQL DB 기반 코드 환경을 MCP 인터페이스로 노출하고 DB 상태 차이로 보상, 오픈소스 공개 | 환경 1,000개 [8] | `Data/Agentic/RLVR/Agent-World-Model-Infinity-Synthetic-Environments-for-Agentic-Reinforcement-Learning.md` |
| 9 | Simulate to Generalize (vault 명 ESAT) [9] | 2026 | 2607.16900 | SFT | 도구 출처, 상호작용 구조 | 실행 환경 구축 비용이 stateful 데이터 확장의 병목 → LLM을 상태 추적 world model로 써서 환경 없이 명세만으로 stateful trajectory 합성 | SimSAT trajectory 13,506개(v3 기준) [9] | `Data/Agentic/SFT/Environment-free-Synthetic-Data-Generation-for-API-Calling-Agents.md` |
| 10 | ToolSpace [10] | 2026 | 2611.05036 | SFT + RL | 다양성(조합), 정답 검증 방식 | DB를 먼저 짓고 도구를 파생하던 data-centric 순서 → 실제 MCP 실행 trace에서 결정론적 규칙으로 도구 의존성을 캐서 환경을 묶고, 초기 상태 재실행으로 과제 검증 | SFT 34,376개, RL 653개 [10] | `Data/Agentic/Both/ToolSpace-Scaling-Tool-Centric-Environment-Synthesis-for-Long-Horizon-Agents.md` |

### 논문별 상세

**1. ToolLLM / ToolBench (2023)** [1]
- 차별점: 오픈 모델의 tool-use 부족 원인을 "instruction tuning이 tool-use 도메인을 무시한다"는 데서 찾고, 실제 API 규모로 대응했습니다.
- 파이프라인: RapidAPI Hub에서 API 수집 → ChatGPT로 단일·다중 도구 instruction 생성 → ChatGPT로 풀이 경로(API 호출 체인) 탐색. 탐색에는 DFS 기반 decision tree(DFSDT)를 씁니다 [1].
- 규모: instance(instruction, solution path 쌍) 126,486개, 실제 API 호출 469,585회입니다. instruction 생성 단계에서는 I1 87,413, I2 84,815, I3 25,251개를 모았습니다 [1].
- 검증: ToolEval이라는 ChatGPT 기반 자동 평가기를 평가 단계에 둡니다. 주석 단계는 "passed" 경로만 남긴다고 적지만 통과 기준을 밝히지 않고, 실행 결과로 정답을 확인하는 단계는 없습니다 [1].
- 영향: "실제 API 수집 → LLM 주석" 템플릿과 ToolBench 자체가 이후 논문들의 비교 대상이 되었습니다(ToolGrad는 DFS 기반 ToolBench의 낮은 pass rate를 출발점으로 삼습니다, vault `Data/Agentic/SFT/ToolGrad-...md`). 2026년 recipe에서 직접 쓰는 사례는 찾지 못했으므로 전환점으로만 남깁니다.

**2. APIGen (2024)** [2]
- 차별점: 초록이 "verified through three hierarchical stages: format checking, actual function executions, and semantic verification"이라고 밝히듯, 정답 호출을 실제로 실행해 거르는 것이 핵심입니다 [2].
- 파이프라인: 21개 카테고리 실행 가능 API 수집 → 4종 query style로 query–answer 생성 → 3단계 필터.
- 영향: 공개 데이터 `Salesforce/xlam-function-calling-60k`가 BFCL 겨냥 function-calling SFT의 기본 재료가 되었고, 같은 팀의 APIGen-MT로 이어졌습니다. 단일 turn에 한정된다는 한계가 있습니다(vault 노트).

**3. ToolACE (2024)** [3]
- 차별점: 수집한 실제 API에 self-evolution으로 합성한 API 명세를 더해 26,507개 API 풀을 만들었습니다(원문 "incorporating both real and synthesized APIs"). 대화는 여러 agent의 상호작용으로 생성하고 규칙 기반·모델 기반 이중 검증으로 거릅니다 [3]. 공개 부분집합 `Team-ACE/ToolACE`는 11,300행입니다 [39].
- 영향: "도구 명세 합성으로 커버리지를 늘린다"는 방향을 열었고, Kimi K2의 합성 도구 진화와 Simulate to Generalize의 명세 기반 합성이 같은 방향에 있습니다. 실제 실행이 없어 정확성은 규칙·LLM 검증에 의존하고, 도구 응답도 LLM이 시뮬레이션합니다.

**4. APIGen-MT (2025)** [4]
- 차별점: 두 단계 구조입니다. 1단계에서 LLM reviewer 위원회와 반복 피드백으로 ground-truth action이 있는 task blueprint를 만들고, 2단계에서 시뮬레이션된 human-agent 상호작용으로 완전한 trajectory로 펼칩니다 [4]. 논문은 이를 "verified blueprint-to-details approach"라고 부릅니다.
- 겨냥 benchmark: tau-bench, BFCL [4].
- 영향: tau-bench 류 multi-turn·정책·DB 상태 데이터를 공개(APIGen-MT-5k)한 첫 대표 사례이고, xLAM-2-fc-r 모델군 학습에 쓰였습니다 [4].

**5. Kimi K2 (2025)** [5]
- 차별점: 공개 모델 기술 보고서 가운데 MCP 도구를 대규모로 데이터 합성에 끌어온 대표 사례입니다. 단계는 "Tool spec generation", "Agent and task generation", "Trajectory generation" 세 가지입니다 [5].
- 도구: GitHub에서 실제 MCP 도구 3000+의 명세를 가져오고(실행은 상태를 유지하는 도구 시뮬레이터가 맡음), 계층적 도메인 진화로 합성 도구 20,000+를 만듭니다. 시스템 프롬프트와 도구 조합을 바꿔 "thousands of distinct agents"를 구성합니다 [5].
- 검증: "An LLM-based judge evaluates each trajectory against the task rubrics" 기준으로 성공 trajectory만 남깁니다. 코딩·SWE 쪽은 실제 실행 sandbox로 보완합니다 [5].
- 영향: "실제 MCP + 합성 도구 + rubric judge" 조합이 이후 TOUCAN, GLM-4.5 등에서 비슷한 형태로 나타납니다. 보고서에 trajectory 수는 없고 "tens of thousands of diverse and high-quality training examples"라는 표현만 있습니다 [5].

**6. TOUCAN (2025)** [6]
- 차별점: 초록이 "the largest publicly available tool-agentic dataset to date"라고 내세우며, 실제 MCP 환경에서 실제 도구를 실행한 trajectory라는 점을 강조합니다 [6].
- 파이프라인: 5개 모델로 query 생성 → 모델 기반 품질 필터 → 3개 teacher 모델과 2개 agent framework로 trajectory 생성 → 규칙·모델 기반 검증 → 세 가지 확장 메커니즘으로 과제 다양화와 multi-turn 시뮬레이션 [6].
- 한계: 실제 학습에는 엄선한 부분집합만 썼고, 인증이 필요한 도구와 상태 변화 위험은 충분히 다루지 못합니다(vault 노트).
- 영향: Hugging Face 공개 직후 trending 데이터셋이 되었다고 IBM이 밝혔고 [21], 2026년에는 TOUMAII가 Toucan-1.5M을 원천으로 preference 데이터를 만드는 등 2차 가공 원천이 되었습니다 [14].

**7. DeepSeek-V3.2 (2025)** [7]
- 차별점: 초록이 기여 세 가지 중 하나로 "Large-Scale Agentic Task Synthesis Pipeline"을 듭니다 [7]. 합성 대상이 trajectory가 아니라 RL 과제와 환경입니다.
- 파이프라인(general agent): bash·검색 도구를 쥔 합성 agent가 과제 범주의 데이터를 모아 sandbox DB에 저장 → 과제 전용 도구를 함수로 합성 → Python으로 solution 함수와 verification 함수를 함께 제안하고, 검증에 실패하면 수정 → 난이도와 도구셋 확장 [7].
- 검증·필터: solution 함수는 도구 호출과 논리 연산만 허용하고 verification 함수를 통과해야 합니다. 이후 DeepSeek-V3.2로 RL을 돌려 pass@100이 0이 아닌 과제만 남깁니다 [7].
- 규모: general agent 환경 1,827개·과제 4,417개, 전체 agent 과제는 85,267개입니다(code agent 24,667, search agent 50,275, general agent 4,417, code interpreter 5,908) [7].
- 영향: 프론티어 공개 모델이 "합성 환경 + 프로그램 검증기 RL"을 tool-use 일반화의 주된 수단으로 보고한 사례입니다. vault 노트는 미학습 MCP-Universe·MCP-Mark·tau2-bench로의 전이를 근거로 정리합니다.

**8. Agent World Model (2026)** [8]
- 차별점: "code-driven and backed by databases"라는 점을 LLM 시뮬레이터 대비 장점으로 내세웁니다 [8].
- 파이프라인: 시나리오 → 과제 → DB → MCP 인터페이스 → 검증 순서로 환경을 생성합니다. 보상은 DB 상태 차이와 LLM 추론을 결합한 code-augmented LLM-as-a-Judge입니다 [8].
- 한계: 100개 환경 표본에서 코드 버그가 하나 이상 있는 환경 비율이 GPT-5.1 판정 74%, Claude-4.5 판정 83%였습니다(Table 6) [8]. 같은 판정에서 EnvScaler는 88%·83%이고, 버그로 막힌 과제는 AWM 14.0%·11.5% 대 EnvScaler 57.1%·46.8%라 AWM이 상대적으로 덜 막힙니다. RL 중 환경 오류율은 약 4%입니다 [8].
- 영향: 환경 1,000개 규모의 오픈소스 합성 환경 생성기로, 이후 환경 합성 논문들의 비교 기준이 되었습니다.

**9. Simulate to Generalize (vault 명 ESAT, 2026)** [9]
- 제목·버전 주의: arXiv v3 제목은 "Simulate to Generalize: Scaling Stateful Supervision for API-calling Agents using LLM World Models"입니다. vault 노트 파일명은 v1 제목("Environment-free Synthetic Data Generation for API Calling Agents")을 따릅니다. 이 파일은 v3 수치를 씁니다. v3는 데이터셋 이름을 SimSAT로 바꾸고 총 13,506개(Python 형식 6,265 + JSON 형식 7,241), 12개 도메인·65개 앱·1,062개 API 명세로 보고합니다 [9]. vault 노트의 ESAT-AW7 9,352개, ESAT-S52 6,265개는 v1 수치이며 [44], 9,352는 v3에 없습니다.
- 차별점: 초록은 "decouples data synthesis from environment construction by leveraging LLMs as digital world models"라고 밝힙니다 [9]. 도메인 이름 목록에서 출발해 API와 과제를 합성하고, teacher agent가 과제를 푸는 동안 LLM simulator가 상태를 추적하며 응답합니다.
- 검증: 코드 기반 schema 검사 → simulator-judge의 의미 검사(읽기 GET API 응답에만, 쓰기 API는 schema 검사만 통과하면 받음) → trajectory judge 다수결("Each trajectory is judged three times") [9]. vault 노트에 따르면 filtering judge의 정밀도가 표본 수보다 중요했습니다.
- 영향: AWM과 반대 방향의 선택지입니다. 실행 환경을 만들지 않고도 stateful 감독 데이터를 확장할 수 있다는 근거를 AppWorld·OfficeBench에서 보였습니다 [9].

**10. ToolSpace (2026)** [10]
- 차별점: 초록은 기존 MCP 환경 scaling을 "data-centric"이라 부르고 "a tool-centric framework that reverses this order"를 제안합니다 [10].
- 파이프라인: 실제 MCP 서비스와 공개 agent 코퍼스의 실행 trace에서 인접 호출의 data·state·retry 의존성을 결정론적 규칙으로 추출 → 가중 도구 조합 그래프를 환경으로 군집 → 상태 변경 환경에만 DB 합성, 조회 도구는 기록된 반환값 재생 → 롤백이 있는 상태 인지 random walk → 자연어 과제와 assertion 검사로 역변환 → 초기 상태 재실행에 성공한 샘플만 유지 [10]. 실제 MCP 환경 804개, canonical 도구 2,042개에서 SFT 34,376개와 RL 653개 샘플을 만들었습니다 [10].
- 근거: ablation에서 "execution-witnessed edges clearly outperform LLM-judged ones"라고 보고합니다 [10].
- 영향: 2026년 말 시점에서 "실제 실행 근거"를 환경 합성의 출발점으로 삼는 가장 최근 단계입니다. teacher 궤적 증류 성격이라는 비판은 vault 노트에 있습니다.

## 2026 최신 후보

1. **Scaling Laws for Tool-Use Agents via Controllable Environment Synthesis** (2610.37648) [11]: SynthAPI로 도구·과제·DB 다양성을 독립 제어하며 458,752개 과제와 학습 모델 849개로 scaling law를 도출했습니다. 데이터 예산이 커지면 과제 수보다 도구·DB 다양성을 늘리는 쪽이 효과적이라는 결론은 환경 합성 recipe 설계에 직접 쓰입니다.
2. **EdgeGen** (2609.24115) [12]: 정책 문서에서 규칙을 추출하고 규칙 조합을 열거해 일부러 규칙을 어기게 만드는 edge case 과제를 합성합니다. happy path 중심 데이터의 공백(축 6)을 겨냥합니다.
3. **Trajectory2Gym** (2610.33568) [13]: 각 assistant 결정이 그 시점에 볼 수 있던 정보로 정당화될 때만 감독 대상으로 삼고, 의미 단위 상호작용마다 같은 가중치를 줍니다. SFT 데이터 설계 단위를 "성공 궤적"에서 "결정"으로 옮깁니다.
4. **TOUMAII** (2611.26722) [14]: Toucan-1.5M에서 소형 모델의 실제 오류를 rejected로 쓰는 tool-calling preference 데이터입니다. 공개된 tool-calling 전용 preference 데이터가 드물어 Pref 갈래 대표로 남깁니다.
5. **EnvOpt** (2611.41901) [15]: 데이터 agent가 target 모델 행동을 분석해 환경을 만들고 RL·평가 결과를 다음 라운드에 반영하는 closed-loop 환경 진화입니다. 환경 합성이 정적 생성에서 학습자 상대 적응으로 가는 흐름의 대표 사례입니다.

## 탈락 후보

- ToolGrad (2508.04086) [31]: 실행 성공 API 체인을 먼저 쌓고 질의를 역으로 붙이는 아이디어는 새롭지만 규모가 500 샘플 수준이고 1k 이상에서 성능이 떨어집니다(vault 노트).
- GEM, Unlocking Implicit Experience (2601.10355) [30]: 웹 문서의 절차를 tool trajectory로 바꾸지만 실행 검증이 없습니다.
- ASTRA (2601.21558) [24]: 도구 호출 그래프 기반 SFT 합성과 규칙 검증 RL 환경을 결합했지만, 같은 방향의 DeepSeek-V3.2·AWM이 더 큰 채택 근거를 갖습니다.
- EnvScaler (2601.05808) [23]: 프로그램 합성 환경 191개·시나리오 약 7K로 AWM 계열과 같은 방향이며 규모가 작습니다.
- AgentSkiller (2602.09372) [25], ScaleEnv (2602.06820) [26], Agent-World (2604.18292) [27], EnvFactory (2605.18703) [28], GAIS (2606.02001) [29]: 모두 2026년 상반기 합성 환경 scaling 논문으로, 핵심 목록의 AWM·ToolSpace가 대표합니다.
- SynthAgent, Mock Worlds Real Skills (2601.22511) [32]: mock 도구·rubric 보상 기반 소형 모델 학습으로, Simulate to Generalize 갈래와 겹칩니다.
- What Makes Good Agentic Data, ACE lens (2608.27260) [33]: 실험이 없는 서베이라 데이터 논문으로 선정하지 않았습니다. 차별점 축 설계의 참고 자료로만 씁니다.
- WorkFactory (2610.37161) [34], Agent-R2 (2611.08219) [35], TEV (2610.18868) [36]: 생산성 문서·workspace 과제 중심이라 05 Terminal 쪽 경계에 둡니다.
- EnvLunch (2610.33817) [37], Verifiable Hidden Dynamics Play (2609.27321) [38]: tool-use보다 일반 상호작용 환경 생성에 가깝습니다.
- Hammer (2410.04587) [40], xLAM(모델 보고서): 모델 학습 보고서이고 데이터 자체는 APIGen 계열이 대표합니다.
- AgentScaler, Towards General Agentic Intelligence via Environment Scaling (2509.13311) [41]: AWM보다 먼저 나온 완전 시뮬레이션 환경 scaling 논문으로 tau-bench·tau2-Bench·ACEBench를 겨냥합니다. 방향이 DeepSeek-V3.2·AWM과 같아 핵심 목록의 두 편이 대표합니다.
- InfTool, Close the Loop (2512.23611) [42]: API 명세만으로 사용자·assistant·MCP 서버 세 agent가 데이터를 만들고 GRPO와 번갈아 도는 self-evolving 루프이며 BFCL을 19.8%에서 70.9%로 올렸다고 보고합니다. EnvOpt와 같은 closed-loop 갈래라 EnvOpt가 대표합니다.
- tau-bench, MCPEval: benchmark라서 선정 대상이 아닙니다.

## 2026년 12월 채택 현황

- **Kimi K2**: 자체 MCP·합성 도구 파이프라인으로 SFT 데이터를 만들고 실제·합성 환경에서 RL을 돌립니다 [5].
- **GLM-4.5**: agentic SFT 데이터를 "real-world tool APIs and MCP servers" 수집 → 과제 합성 → LLM 사용자 시뮬레이터와 trajectory 생성 → 여러 judge agent로 성공 trajectory만 유지하는 4단계로 만들고, function-calling RL에는 MCP 서버 기반 합성 과제와 AgentGym 같은 공개 데이터를 씁니다 [16].
- **DeepSeek-V3.2**: 자체 합성 환경 1,827개·과제 4,417개로 general agent RL을 돌립니다 [7].
- **xLAM-2-fc-r (Salesforce)**: APIGen-MT 데이터로 학습했습니다 [4].
- **Olmo 3 Instruct**: SFT 혼합에 자체 제작한 Dolci Instruct Tool Use 227,579개 prompt가 들어갑니다 [18]. function-calling 데이터(§5.2.1, Table 27)는 실제 상호작용 두 종류와 시뮬레이션 한 종류입니다. Science QA 22.6K 궤적(GPT-4.1-mini agent + ASTA Scientific Corpus MCP 서버, 함수 8개), Web Search QA 6.6K 궤적(DR Tulu 파이프라인 질의, GPT-5 agent + Serper API, 함수 3개), SimFC 200K 궤적(xLAM·ToolACE·공개 MCP 서버의 도구 풀에서 GPT-4o·GPT-4.1·GPT-5가 사용자·환경·assistant를 모두 시뮬레이션, 고유 함수 42.6K개)입니다. 도구 정의는 OpenAPI 명세로, 호출은 pythonic 코드 블록과 전용 special token으로 통일했습니다 [17].
- **Nemotron 3 Nano**: SFT의 "Conversational Tool Use"는 사용자·agent·도구 실행 환경을 모두 LLM(Qwen3-235B-A22B-Thinking-2507, Qwen3-32B, GPT-OSS-120b 등)으로 시뮬레이션하고 LLM judge로 목표와 어긋난 행동이 있는 궤적을 거른 자체 합성 데이터입니다. RL은 Workplace Assistant(DB 5개, 도구 26개, 과제 690개, DB 상태 비교 검증)와 banking 시나리오 multi-turn conversational agent 환경(약 1K 과제)을 씁니다. 보고서 본문에 Toucan 등 외부 tool 데이터 언급은 없습니다 [19][20].
- **Nemotron 3 Ultra**: conversational tool-use SFT 데이터를 사용자·환경 시뮬레이션을 포함한 6단계 완전 합성 파이프라인으로 만들고(Nemotron 3 Super와 같은 방식), 교사 모델은 PivotRL로 학습합니다 [43].
- **Qwen3.5**: 출시 블로그는 RL 과제·환경의 대규모 scaling을 개선 원인으로 들지만 tool 데이터 구성은 기술 보고서로 미룹니다 [22]. 세부 구성은 미확인입니다.
- **TOUCAN의 2차 활용**: TOUMAII가 Toucan-1.5M을 원천으로 preference 쌍을 만들어 Granite-4.1-3B를 학습했습니다 [14].
- 종합: 2026년 공개 프론티어 모델은 공개 tool 데이터셋을 그대로 쓰기보다 자체 합성 환경과 MCP 기반 과제를 만들고, 공개 데이터(APIGen 계열, TOUCAN)는 소형·학술 모델과 2차 가공의 원천으로 쓰는 경향입니다. 이 경향은 위 사례에서 추론한 것이며 정량 근거는 없습니다.

## 미확인 항목

1. Qwen3.5의 tool 데이터·환경 구성: 2026-12-21 기준 Qwen3.5 기술 보고서를 찾지 못했고, 블로그는 "upcoming technical report"로 미룹니다 [22].

## References

[1] ToolLLM: Facilitating Large Language Models to Master 16000+ Real-world APIs, https://arxiv.org/abs/2307.16789
[2] APIGen: Automated Pipeline for Generating Verifiable and Diverse Function-Calling Datasets, https://arxiv.org/abs/2406.18518
[3] ToolACE: Winning the Points of LLM Function Calling, https://arxiv.org/abs/2409.00920
[4] APIGen-MT: Agentic Pipeline for Multi-Turn Data Generation via Simulated Agent-Human Interplay, https://arxiv.org/abs/2504.03601
[5] Kimi K2: Open Agentic Intelligence, https://arxiv.org/abs/2507.20534
[6] TOUCAN: Synthesizing 1.5M Tool-Agentic Data from Real-World MCP Environments, https://arxiv.org/abs/2510.01179
[7] DeepSeek-V3.2: Pushing the Frontier of Open Large Language Models, https://arxiv.org/abs/2512.02556
[8] Agent World Model: Infinity Synthetic Environments for Agentic Reinforcement Learning, https://arxiv.org/abs/2602.10090
[9] Simulate to Generalize: Scaling Stateful Supervision for API-calling Agents using LLM World Models, https://arxiv.org/abs/2607.16900
[10] ToolSpace: Scaling Tool-Centric Environment Synthesis for Long-Horizon Agents, https://arxiv.org/abs/2611.05036
[11] Scaling Laws for Tool-Use Agents via Controllable Environment Synthesis, https://arxiv.org/abs/2610.37648
[12] EDGEGEN: Improving Tool-Calling Agents Beyond Happy Paths with Synthetic Edge Case Generation, https://arxiv.org/abs/2609.24115
[13] Trajectory2Gym: Decision-Grounded Compositional Interaction Synthesis for Tool-Use Agents, https://arxiv.org/abs/2610.33568
[14] TOUMAII: A 4.5M-Pair Tool-Calling Preference Dataset and Its Source-Agnostic Generator, https://arxiv.org/abs/2611.26722
[15] EnvOpt: Closed-Loop Environment Optimization for Agent Post-Training, https://arxiv.org/abs/2611.41901
[16] GLM-4.5: Agentic, Reasoning, and Coding (ARC) Foundation Models, https://arxiv.org/abs/2508.06471
[17] Olmo 3, https://arxiv.org/abs/2512.13961
[18] allenai/Dolci-Instruct-SFT-7B dataset card, https://huggingface.co/datasets/allenai/Dolci-Instruct-SFT-7B
[19] Nemotron 3 Nano: Open, Efficient Mixture-of-Experts Hybrid Mamba-Transformer Model for Agentic Reasoning, https://arxiv.org/abs/2512.20848
[20] Nemotron 3 Nano: A new Standard for Efficient, Open, and Intelligent Agentic Models (Hugging Face blog), https://huggingface.co/blog/nvidia/nemotron-3-nano-efficient-open-intelligent-models
[21] Toucan for tool calling (IBM Research blog), https://research.ibm.com/blog/toucan-for-tool-calling
[22] Qwen3.5: Towards Native Multimodal Agents (Alibaba Cloud blog), https://www.alibabacloud.com/blog/qwen3-5-towards-native-multimodal-agents_602894
[23] EnvScaler: Scaling Tool-Interactive Environments for LLM Agent via Programmatic Synthesis, https://arxiv.org/abs/2601.05808
[24] ASTRA: Automated Synthesis of agentic Trajectories and Reinforcement Arenas, https://arxiv.org/abs/2601.21558
[25] AgentSkiller: Scaling Generalist Agent Intelligence through Semantically Integrated Cross-Domain Data Synthesis, https://arxiv.org/abs/2602.09372
[26] ScaleEnv: Scaling Environment Synthesis from Scratch for Generalist Interactive Tool-Use Agent Training, https://arxiv.org/abs/2602.06820
[27] Agent-World: Scaling Real-World Environment Synthesis for Evolving General Agent Intelligence, https://arxiv.org/abs/2604.18292
[28] EnvFactory: Scaling Tool-Use Agents via Executable Environments Synthesis and Robust RL, https://arxiv.org/abs/2605.18703
[29] Scaling Agentic Capabilities via Grounded Interaction Synthesis, https://arxiv.org/abs/2606.02001
[30] Unlocking Implicit Experience: Synthesizing Tool-Use Trajectories from Text, https://arxiv.org/abs/2601.10355
[31] ToolGrad: Efficient Tool-use Dataset Generation with Textual "Gradients", https://arxiv.org/abs/2508.04086
[32] Mock Worlds, Real Skills: Building Small Agentic Language Models with Synthetic Tasks, Simulated Environments, and Rubric-Based Rewards, https://arxiv.org/abs/2601.22511
[33] What Makes Good Agentic Data? An ACE Lens on Data Generation for LLM Agents, https://arxiv.org/abs/2608.27260
[34] WorkFactory: Turning Professional Intents into Executable Work for Scalable Agent Training, https://arxiv.org/abs/2610.37161
[35] Agent-R2: Scaling Agents for Realistic Productivity Work via Real-Source Data Synthesis, https://arxiv.org/abs/2611.08219
[36] Tev: Scaling Long-Horizon Agentic Environments with Dense Progress Rewards, https://arxiv.org/abs/2610.18868
[37] EnvLunch: The Environment as a Free Lunch for Learning to Interact, https://arxiv.org/abs/2610.33817
[38] Verifiable Hidden Dynamics Play: Generating Agentic RL Environments from Solved Mechanisms, https://arxiv.org/abs/2609.27321
[39] Team-ACE/ToolACE dataset card, https://huggingface.co/datasets/Team-ACE/ToolACE
[40] Hammer: Robust Function-Calling for On-Device Language Models via Function Masking, https://arxiv.org/abs/2410.04587
[41] Towards General Agentic Intelligence via Environment Scaling, https://arxiv.org/abs/2509.13311
[42] Close the Loop: Synthesizing Infinite Tool-Use Data via Multi-Agent Role-Playing, https://arxiv.org/abs/2512.23611
[43] Nemotron 3 Ultra: Open, Efficient Mixture-of-Experts Hybrid Mamba-Transformer Model for Agentic Reasoning, https://arxiv.org/abs/2606.15007
[44] Environment-free Synthetic Data Generation for API-Calling Agents (v1), https://arxiv.org/abs/2607.16900v1

검증: 2026-12-21 2차 웹 조사(누락 탐색·원문 대조) 반영.
