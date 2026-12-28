# 06 Tool Use: 논문별 "왜 필요했나"와 핵심 통찰 (원문 대조, 2026-12-21)

원칙 개정 전에 초안 subagent가 원문을 대조하며 모은 서사 재료입니다. 새 원칙의 서사 표(①문제 ②통찰)를 채울 때 출발점으로 씁니다. ④근거와 ⑤한계는 아직 채우지 않았습니다.

| 데이터 | ① 앞 데이터의 실패 | ② 핵심 통찰 |
|---|---|---|
| ToolBench | 소수 도구·수작업 예시뿐이라 오픈 모델이 실제 API를 못 씀 | 실제 API 16,464개 + DFS 결정 트리로 실제 응답을 보며 경로 탐색(통과 판정은 ChatGPT) |
| APIGen | LLM 주석을 검증 없이 써서 틀린 호출이 섞임 | 생성 과정 안에 형식 → 실제 실행 → 의미 3단계 필터 |
| ToolACE | 수집한 실제 API 풀이 도메인을 다 덮지 못함 | API 명세 자체를 self-evolution으로 합성(26,507). 실행이 없어 정확성은 규칙·모델 검증에 의존 |
| APIGen-MT | 단일 turn이라 정책·DB 상태 대화가 없음 | 정답 action이 있는 blueprint를 먼저 검증하고 시뮬레이션 사용자로 펼친 뒤, 최종 환경 상태가 정답과 같은 궤적만 남김 |
| Kimi K2 | 공개 데이터의 도구 수·조합 부족 | 실제 MCP 3000+와 진화 합성 도구 20,000+로 수천 agent, rubric LLM judge. 시뮬레이션 충실도 한계를 저자가 인정하고 코딩·SWE만 실제 sandbox |
| TOUCAN | 다양성·현실성·multi-turn 부족, 도구 응답이 시뮬레이션 | 실제 MCP 서버 약 500개를 실행해 1.5M 궤적, 무관 질의·persona·multi-turn 확장 |
| DeepSeek-V3.2 | 고정 궤적에는 RL 보상이 없음 | 궤적 대신 DB·도구 함수·solution·verification 함수를 합성하고 pass@100이 0인 과제를 지움 |
| Agent World Model | LLM 시뮬레이션 환경은 상태 전이가 일관되지 않음 | SQLite DB 위 코드 환경을 MCP로 노출, DB 전후 비교 + LLM judge 보상(표본 버그 환경 74~83%, Table 6) |
| Simulate to Generalize | 실행 환경 구축 비용이 stateful 데이터 확장의 병목 | 반대 방향 선택지: 환경 없이 LLM world model이 상태 추적, schema 검사 + LLM judge. 입력 과제의 48~60%만 궤적으로 남음 |
| ToolSpace | data-centric 순서에서는 도구 조합이 실행으로 확인되지 않고 한 환경에 갇힘 | 실제 MCP 실행 trace에서 data·state·retry 의존성을 규칙으로 추출. 실행 확인 간선이 LLM 판단 간선보다 우수 |

초안 상태: `deck.src.js` 36장, 재빌드 `checks.txt` PASS, 재빌드 뒤 렌더 미점검, protocol-conformance 미실행.
