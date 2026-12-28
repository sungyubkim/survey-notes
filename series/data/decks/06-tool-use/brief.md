# 인수인계: deck-html, Tool Use post-training 데이터(ToolBench에서 2026년 실행 근거 기반 환경 합성까지)

## 산출물

- 종류: deck-html
- 저장 경로: 이 brief와 같은 폴더(`series/data/decks/06-tool-use/`)의 `deck.src.js`, `deck.js`, `deck.html`, 렌더 묶음 `render/`. deck 제목은 "Tool Use Post-Training Data", 날짜는 2026-12-21
- 독자: 사용자 본인(LLM post-training 연구자). 발표 없이 혼자 넘겨 보는 학습용 레퍼런스. 앞 deck 다섯(Math, Competitive Code, Science, SWE Agent, Terminal Agent)을 봤으므로 RL 환경, 프로그램 검증기, 환경 구축 비용, 축 띠·변화 장 표기를 안다. function calling, MCP, tau-bench·BFCL을 안다. 이 deck은 "구조화된 함수 호출 도구에서, 데이터가 정적 trajectory에서 실행 가능한 환경으로 바뀌어 온 과정과 각 단계가 무엇을 두고 경쟁했는가"를 익힌다
- goal:
  1. 실제 API를 모아 LLM으로 풀이 경로를 주석한 단일 호출 SFT(ToolBench)에서, 검증 내장 합성(APIGen의 실행 검증, ToolACE의 규칙·모델 검증), 시뮬레이션 사용자를 둔 multi-turn(APIGen-MT), 실제 MCP 실행 trajectory(Kimi K2, TOUCAN)를 거쳐, 실행 가능한 환경 합성(DeepSeek-V3.2, Agent World Model)과 그 반대편의 환경 없는 world-model 합성(Simulate to Generalize), 실제 실행 trace 기반 환경 합성(ToolSpace)까지 온 흐름을 계보도로 설명할 수 있다
  2. 핵심 데이터 10개 각각이 6개 차별점 축(도구 출처, 정답 검증 방식, 상호작용 구조, 환경화, 다양성·조합, 난이도·실패 경로) 중 어느 축을 깊게 팠고, 앞 데이터의 어떤 한계 때문이었는지 말할 수 있다
  3. "실제성 대 규모·안정성"(실제 API·MCP vs 합성 명세 vs 코드 구현 합성 도구)과 "LLM 판단 대 프로그램 검증"(형식 검사·실행·LLM judge·DB 상태 비교) 두 교환을 그림으로 설명할 수 있다
  4. 2026년 12월에 tool use 데이터를 고른다면 공개 recipe(Olmo 3, Nemotron 3 Nano·Ultra, GLM-4.5, Kimi K2, DeepSeek-V3.2, xLAM-2)가 실제로 무엇을 쓰는지 답할 수 있다
- 결론: tool use 데이터는 실제 API를 모아 LLM으로 풀이 경로를 찾던 단일 호출 SFT에서 출발해, 실행 결과로 정답을 거르는 검증 내장 합성과 시뮬레이션 사용자를 둔 multi-turn 합성으로 넘어갔고, 실제 MCP 서버를 실행하는 대규모 trajectory를 거쳐 데이터 대신 실행 가능한 환경을 합성해 RL을 돌리는 방식으로 무게중심이 옮겨 갔다. 2026년 12월 표준은 DB 상태를 가진 코드 기반 합성 환경과 프로그램 검증기(상태 비교·verification function)로 RL하고, 그 앞단에 같은 환경에서 뽑은 SFT trajectory를 두는 구성이다. 하반기 경쟁은 환경을 무엇에서 파생할지(LLM world model, 실제 MCP 실행 trace)와 도구·DB 다양성의 scaling이다
- 함께 넘길 대상: 목적은 정보 전달(본인 학습용 레퍼런스)

### 구성 지침

- 시리즈 공통 원칙 `series/data/decks/PRINCIPLES.md`를 모두 따릅니다. 특히 장 구성 5번("그래서 무엇"), 구축 장 제목 규칙, "색" 절(파란색은 사용자 승인 예외, `채점 대상`에 적음), "해설 3줄 제한" 절(한계·원인은 처음부터 화면 안 주석 줄로)을 지킵니다. 구현은 `../05-terminal/deck.src.js`(가장 최신)와 `../04-swe-agent/deck.src.js`를 가져다 쓰고, 두 deck의 deck.html과 render/를 열어 수준을 확인합니다.
- 축 띠 칸 이름(6칸): 출처·검증·구조·환경·다양성·실패. 조사 파일 R의 축 번호 1~6에 대응합니다.
- 동기 장(독립 장으로 나눔): ① tool use 과제의 단위가 커져 온 모습을 같은 예시(항공권 변경 요청)로 보입니다: 단일 호출 → 다단계 호출 → 사용자와 여러 turn → DB 상태 변화와 정책 준수. ② 정답을 어떻게 아는가: 같은 호출을 형식 검사, 실제 실행, LLM judge, DB 상태 비교로 판정할 때 각각 무엇을 놓치는지. ③ 도구를 어디서 얻는가: 실제 API·MCP(불안정·인증·상태 위험), 합성 명세(실행 불가), 코드 구현 합성 도구(버그)의 교환.
- 갈래 순서: 출발점(ToolBench) → SFT 데이터 갈래(APIGen → ToolACE → APIGen-MT → Kimi K2 → TOUCAN) → 환경 갈래(DeepSeek-V3.2 → Agent World Model → Simulate to Generalize → ToolSpace). 환경 갈래를 파란색으로 둡니다. Simulate to Generalize는 "실행 환경을 만들지 않는" 반대 방향 선택지라 환경 갈래 안에서 점선 화살표 등으로 구분합니다.
- 변화 장 예: APIGen은 "ChatGPT 주석 그대로"가 "형식 → 실행 → 의미 3단계 필터"로, ToolACE는 "공개 API 수집"이 "실제 API + self-evolution 합성 API를 섞은 풀"로, APIGen-MT는 "단일 turn query-answer"가 "검증된 task blueprint를 시뮬레이션 사용자와 펼친 multi-turn"으로, DeepSeek-V3.2는 "trajectory"가 "DB + 도구 함수 + solution 함수 + verification 함수"로, ToolSpace는 "DB 먼저 짓고 도구 파생"이 "실제 MCP 실행 trace에서 도구 의존성을 캐서 환경 구성"으로 바뀝니다.
- 결과 수치 장의 "그래서 무엇" 예: Agent World Model 100개 환경 표본의 74%(GPT-5.1 판정)·83%(Claude-4.5 판정)에 코드 버그가 있지만 같은 판정에서 EnvScaler는 88%·83%이고, 버그로 막힌 과제는 AWM 14.0% 대 EnvScaler 57.1%(GPT-5.1 판정) → 합성 환경은 학습 전에 버그로 막힌 과제 비율을 감사합니다(화면 주석에 판정 모델 차이를 적음). DeepSeek-V3.2가 pass@100이 0인 과제를 제거 → 풀 수 없는 환경은 보상 신호를 주지 못하니 강한 모델 rollout으로 거릅니다. ToolSpace의 "실행으로 확인한 의존성이 LLM 판단 의존성보다 낫다" → 도구 조합은 LLM 상상보다 실제 실행 trace에서 캡니다. Scaling Laws(2026 후보)의 "과제 수보다 도구·DB 다양성" → 예산이 크면 과제를 늘리기보다 도구·DB를 늘립니다.
- 채택 현황: Olmo 3 Instruct(Dolci Tool Use 227,579 prompt, Science QA 22.6K·Web Search QA 6.6K·SimFC 200K 궤적)를 막대로, Nemotron 3 Nano(완전 시뮬레이션 SFT, Workplace Assistant DB 5·도구 26·과제 690, banking 약 1K), Nemotron 3 Ultra(6단계 완전 합성), GLM-4.5(4단계), Kimi K2, DeepSeek-V3.2, xLAM-2(APIGen-MT)를 표로 둡니다. Qwen3.5는 "기술 보고서 미공개" 한 줄. "프론티어는 자체 합성 환경, 공개 데이터는 소형·학술 모델과 2차 가공 원천"이라는 종합은 R이 정량 근거 없는 추론이라고 밝혔으므로 "경향(추론)"으로 표시합니다.
- 남은 문제 장: 두 묶음입니다. 환경 설계 원리(Scaling Laws via SynthAPI, EdgeGen의 실패 경로), 학습 단위와 적응(Trajectory2Gym, EnvOpt). TOUMAII(tool-calling preference)는 한 줄.
- 범위 밖: 저장소 patch는 04 deck, shell은 05 deck, 검색은 07 deck, GUI는 08 deck, 도메인 혼합은 17 deck 몫이라 한 줄 안내로 넘깁니다. DeepSeek-V3.2는 이 deck이 주 deck입니다(17 deck은 이름만).

## 사실

경로 약어: R = `series/data/research/06-tool-use.md`(조사 파일, 2026-12-21 2차 웹 조사로 원문 대조 완료). "(vault 노트)"로 표시된 내용은 원문으로 다시 대조하고 찾지 못하면 "검증 불가"로 판정합니다.

| 사실 | 값과 조건 | 얻은 방법 |
|---|---|---|
| 결론·계보 요약 | 단일 호출 SFT → 검증 합성 → multi-turn → 실제 MCP → 환경 합성, 2026 표준과 하반기 경쟁 | R 5~6줄 |
| 범위와 경계 | 04·05·07·08과의 경계, DeepSeek-V3.2는 general agent 갈래만 | R 10~13줄 |
| 차별점 축 6개 | 정의와 경쟁 지점 | R 17~22줄 |
| ToolLLM / ToolBench (2023, 2307.16789) | RapidAPI REST API 16,464, 49개 카테고리, instance 126,486, 실제 API 호출 469,585, I1 87,413·I2 84,815·I3 25,251, DFSDT, ToolEval(평가 단계), 주석 단계 "passed" 기준 미명시·실행으로 정답 확인 없음 | R 28·41~46줄, arXiv |
| APIGen (2024, 2406.18518) | 형식·실행·의미 3단계 검증, 21개 카테고리, 실행 가능 API 3,673, 공개 60,000(xlam-function-calling-60k), 단일 turn 한정 | R 29·48~51줄, arXiv |
| ToolACE (2024, 2409.00920) | 실제 API + self-evolution 합성 API 명세 풀 26,507, multi-agent 대화, 규칙·모델 이중 검증, 공개 부분집합 11,300행, 실제 실행 없음 | R 30·53~55줄, arXiv, HF 카드 |
| APIGen-MT (2025, 2504.03601) | 2단계(LLM reviewer 위원회로 task blueprint → 시뮬레이션 사용자와 trajectory), "verified blueprint-to-details", 공개 5K, tau-bench·BFCL, xLAM-2-fc-r | R 31·57~60줄, arXiv |
| Kimi K2 (2025, 2507.20534) | 실제 MCP 도구 3000+(명세만, 실행은 도구 시뮬레이터), 합성 도구 20,000+, 세 단계, "thousands of distinct agents", rubric 기반 LLM judge, 코딩·SWE는 실행 sandbox, trajectory 수 미공개("tens of thousands") | R 32·62~66줄, arXiv |
| TOUCAN (2025, 2510.01179) | 1.5M trajectory, MCP 서버 약 500, "largest publicly available tool-agentic dataset"(저자 주장), 5개 모델 query, 3 teacher·2 framework, 확장 세 가지(무관 질의, persona, multi-turn) | R 33·68~72줄, arXiv |
| DeepSeek-V3.2 (2025, 2512.02556) | 합성 agent가 DB·도구 함수·solution·verification 함수 생성, pass@100이 0인 과제 제거, general agent 환경 1,827·과제 4,417, 전체 agent 과제 85,267(code 24,667, search 50,275, general 4,417, code interpreter 5,908) | R 34·74~79줄, arXiv |
| Agent World Model (2026, 2602.10090) | SQL DB 기반 코드 환경 + MCP 인터페이스, 시나리오 → 과제 → DB → MCP → 검증, code-augmented LLM-as-a-Judge 보상, 환경 1,000, 100개 표본 버그 비율 GPT-5.1 판정 74%·Claude-4.5 판정 83%(Table 6) | R 35·81~85줄, arXiv |
| Simulate to Generalize (2026, 2607.16900 v3) | LLM을 상태 추적 world model로, SimSAT 13,506(Python 6,265 + JSON 7,241), 12개 도메인·65개 앱·1,062개 API 명세, 3단계 검증(코드 schema → simulator-judge → trajectory judge 3회), v1 수치(ESAT-AW7 9,352)는 쓰지 않음 | R 36·87~91줄, arXiv v3 |
| ToolSpace (2026, 2611.05036) | tool-centric(data-centric 역순), 실제 MCP 환경 804·canonical 도구 2,042, 의존성(data·state·retry) 결정론 규칙 추출, 상태 변경 환경에만 DB 합성, 초기 상태 재실행 성공만 유지, SFT 34,376·RL 653, 실행 확인 의존성이 LLM 판단보다 우수 | R 37·93~97줄, arXiv |
| Olmo 3 Instruct 채택 | Dolci Instruct Tool Use 227,579 prompt, Science QA 22.6K(ASTA MCP, 함수 8), Web Search QA 6.6K(Serper, 함수 3), SimFC 200K(고유 함수 42.6K), OpenAPI 명세·pythonic 호출 | R 129줄, arXiv 2512.13961, HF 카드 |
| Nemotron 3 Nano 채택 | 사용자·agent·도구 모두 LLM 시뮬레이션 SFT, LLM judge 필터, RL Workplace Assistant(DB 5, 도구 26, 과제 690, DB 상태 비교), banking 약 1K 과제, 외부 tool 데이터 언급 없음 | R 130줄, arXiv 2512.20848, HF 블로그 |
| Nemotron 3 Ultra 채택 | 6단계 완전 합성(Super와 같은 방식), 교사는 PivotRL | R 131줄, arXiv 2606.15007 |
| GLM-4.5 채택 | 실제 API·MCP 수집 → 과제 합성 → LLM 사용자 시뮬레이터 → 여러 judge agent, RL에 MCP 합성 과제와 AgentGym | R 126줄, arXiv 2508.06471 |
| 2026 후보 | Scaling Laws(2610.37648, 과제 458,752, 모델 849, 다양성 우선), EdgeGen(2609.24115), Trajectory2Gym(2610.33568), TOUMAII(2611.26722, Toucan 원천 preference), EnvOpt(2611.41901) | R 101~105줄, 각 arXiv |

## 비교

없음

## 결정과 남은 일

- 대화에서 정한 것(2026-12-21): Math~Terminal Agent 다섯 deck이 승인됐고 시리즈 공통 원칙(PRINCIPLES.md)을 따른다. 결과 수치를 보인 장에는 원인과 대응을 둔다. 파란색은 사용자 승인 예외로 채점 대상에 적는다. 해설 3줄 제한 때문에 한계·원인 설명이 지워진 일이 있었으므로(05 deck), 한계·원인은 처음부터 화면 안 주석 줄로 둔다. 원문 대조로 정정한 사실과 단서 문구는 최소화에서 지우지 않는다. deck은 하나씩 차례로 만들고 deck마다 사용자 승인을 받는다.
- 미확인(화면에 그 주장이 있을 때만 각주에 짧게): Qwen3.5 tool 데이터 구성(R 136~138줄).

## 참고

- 조사 파일: R
- 시리즈 공통 원칙과 앞 deck: `../PRINCIPLES.md`, `../01-math/`~`../05-terminal/`
- 시리즈 조사 지침과 사용자 결정: `../../research/BRIEF.md`
