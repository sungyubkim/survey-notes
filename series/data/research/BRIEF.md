# 도메인별 post-training 데이터 계보: 조사 brief

이 파일은 도메인별 조사 파일(`research/NN-<domain>.md`)을 쓰는 조사자가 따르는 공통 지침입니다. 조사 결과는 나중에 도메인마다 deck-html 한 개로 만들어집니다.

## 목적

LLM post-training 데이터(SFT·Preference·RLVR 데이터, RL 환경)를 도메인별로 정리합니다. 각 도메인에서 **2026년 12월 기준으로 outdated되지 않은** 핵심 논문 6~10편을 고르고, 논문마다 "자기 데이터의 차별점으로 어떤 aspect를 깊게 고려했는지"를 드러냅니다. 독자는 LLM post-training 연구자 본인입니다.

## 도메인 목록 (확정)

| 번호 | 파일 | 도메인 | vault 대응 폴더 (`Papers/Data/` 아래) |
|---:|---|---|---|
| 01 | `01-math.md` | Math | `Math/` |
| 02 | `02-competitive-code.md` | Competitive / function-level code | `Code/` |
| 03 | `03-science.md` | Science / STEM 추론 | `Science/` |
| 04 | `04-swe-agent.md` | SWE agent (repo 단위 이슈 해결) | `Agentic/` 일부 |
| 05 | `05-terminal.md` | Terminal / CLI agent | `Agentic/` 일부 |
| 06 | `06-tool-use.md` | Tool use / Function calling (MCP 포함) | `Agentic/` 일부 |
| 07 | `07-search-agent.md` | Search / Deep research agent | `Agentic/` 일부 |
| 08 | `08-gui-agent.md` | GUI / Computer use agent | 없음 |
| 09 | `09-general-instruction.md` | General instruction / chat SFT | `Domain-Agnostic/SFT/` |
| 10 | `10-instruction-following.md` | 제약이 있는 instruction following | `Instruction-Following/` |
| 11 | `11-long-context.md` | Long context | `Long-Context/` |
| 12 | `12-writing.md` | Writing / Creative | `Writing/` |
| 13 | `13-multilingual.md` | Multilingual / 한국어 | 없음 |
| 14 | `14-preference-reward.md` | Preference / Reward (helpfulness) | `Alignment/Preference/` 등 |
| 15 | `15-safety.md` | Safety (유해 응답·과잉 거부·prompt injection) | `Alignment/` 일부 |
| 16 | `16-factuality.md` | Factuality / Honesty / Abstention | `Factuality/` |
| 17 | `17-mixture.md` | 도메인 혼합 recipe (여러 도메인 데이터를 섞는 비율·순서) | `Domain-Agnostic/RL/` 등 |

Evaluation(benchmark) 논문은 선정 대상이 아닙니다. 다만 데이터가 겨냥하는 benchmark는 "동기" 근거로 한 줄 적을 수 있습니다.

## 조사 절차

1. **vault 먼저**: 대응 폴더와 `Papers/Training/`·`Papers/Models/`에서 관련 노트를 Grep/Glob으로 찾고 읽습니다(vault 루트: `<vault>`). vault는 최신이 아니므로 출발점으로만 씁니다.
2. **웹 보강**: WebSearch(필요하면 extended)로 2025~2026년 12월 논문, 기술 보고서의 데이터 절(Tulu 3, OLMo 3, Nemotron, Qwen3, DeepSeek, Kimi, GLM, MiniMax 등), Hugging Face 데이터셋 카드를 찾습니다. "이 분야에서 지금 실제로 쓰이는 데이터가 무엇인지"를 기준으로 삼고, 인용·다운로드·공개 모델 recipe 채택을 중요도 근거로 씁니다.
3. **확인**: 최종 목록의 모든 논문은 arXiv abs 페이지나 공식 페이지로 제목·연도·ID를 확인합니다. 확인하지 못한 항목은 "미확인"으로 표시하고 기억으로 채우지 않습니다. 규모(샘플 수 등) 수치도 출처를 확인한 것만 적습니다.
4. 선정 기준: 계보에서 전환점이 된 논문(이후 데이터들이 따라 한 방식 도입) + 2026년 현재 실제로 쓰이는 데이터. 오래된 고전은 전환점일 때만 남깁니다.

## 출력 형식 (`research/NN-<domain>.md`, 한국어 경어체)

```
# <도메인> post-training 데이터 조사

## 결론
(3~5줄: 이 도메인 데이터가 어디서 어디로 진화했고, 2026년 12월 현재 표준은 무엇인가)

## 범위
(넣는 것 / 빼는 것과 이유, 인접 deck과의 경계)

## 차별점 축
(4~6개. 축마다 정의 한 줄, 이 축에서 논문들이 무엇을 경쟁하는지 한 줄)

## 핵심 논문 (6~10편, 시간순)
| # | 논문 | 연도 | arXiv ID | 갈래(SFT/Pref/RLVR/Env) | 깊게 판 축 | 앞 데이터의 한계 → 이 논문이 바꾼 것 | 규모 | vault 노트 |
(vault 노트는 vault 상대 경로, 없으면 "없음")

### 논문별 상세
(논문마다: 논문이 스스로 내세우는 차별점(가능하면 논문 문구 근거), 구축 파이프라인 단계, 검증/필터 방식, 이후 영향)

## 2026 최신 후보
(핵심 목록에는 못 넣었지만 2026년 하반기에 나와 주목할 논문 최대 5편과 이유)

## 탈락 후보
(vault에 있거나 유명하지만 뺀 논문과 이유. 한 줄씩)

## 2026년 12월 채택 현황
(어느 공개 모델 recipe가 어느 데이터를 쓰는지. 출처 번호 필수)

## 미확인 항목

## References
[N] 제목, URL
```

## 금지

- vault 파일과 다른 research 파일을 수정하지 않습니다. 자기 파일 하나만 씁니다.
- 출처 없는 수치·ID를 쓰지 않습니다.
- 대시(—)와 이모지를 쓰지 않습니다.

## 사용자 결정 (2026-12-21)

- 선정 기준: 계보의 전환점이거나 2026년 12월에 실제로 쓰이는 데이터면 핵심 목록에 남깁니다. 2026년 recipe에서 쓰이지 않는다는 이유만으로 전환점을 빼지 않습니다.
- 여러 deck에 걸치는 논문: 주 deck 한 곳에만 논문 장을 두고, 다른 deck에서는 계보도와 요약표에 이름만 남깁니다. 횡단 deck은 만들지 않습니다.
