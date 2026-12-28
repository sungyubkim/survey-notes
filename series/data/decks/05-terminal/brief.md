# 인수인계: deck-html, Terminal Agent post-training 데이터(NL2Bash에서 2026년 학습자 적응형 환경까지)

## 산출물

- 종류: deck-html
- 저장 경로: 이 brief와 같은 폴더(`series/data/decks/05-terminal/`)의 `deck.src.js`, `deck.js`, `deck.html`, 렌더 묶음 `render/`. deck 제목은 "Terminal Agent Post-Training Data", 날짜는 2026-12-21
- 독자: 사용자 본인(LLM post-training 연구자). 발표 없이 혼자 넘겨 보는 학습용 레퍼런스. 앞 deck 넷(Math, Competitive Code, Science, SWE Agent)을 봤으므로 RL 환경, F2P 판정, 환경 구축 비용, 레이블 감사, 축 띠·변화 장 표기를 안다. 이 deck은 "저장소 patch가 아닌 임의 shell 작업에서, 과제·환경·해답·검증기 네 산출물을 어떻게 맞물리게 대량 생산하는가"를 익힌다
- goal:
  1. 2025년 12월 첫 공개 데이터(OpenThoughts-Agent v1, Nemotron 3 Nano)에서 2026년 상반기 출발점(Endless Terminals 완전 자동, CLI-Gym 환경 역전, Nemotron-Terminal 데이터 변환)과 엄격 검증·원천 선택(CLI-Universe, Tmax, OpenThoughts-Agent, SETA)을 거쳐 하반기 재귀 확장·궤적 역복원·학습자 적응형 환경(RST, Terminal-Universe, AutoEnvScaling)까지 온 흐름을 계보도로 설명할 수 있다
  2. 핵심 데이터 10개 각각이 5개 차별점 축(과제 원천, 산출물 정합성, 검증기 강도, 난이도 보정, 과제 길이) 중 어느 축을 깊게 팠고, 앞 데이터의 어떤 한계 때문이었는지 말할 수 있다
  3. terminal 과제 하나가 "Docker 환경 + 자연어 지시 + 과제별 검증 스크립트"이고, no-op·oracle 검증이 무엇을 막는지 그림으로 설명할 수 있으며, 04 SWE deck과의 경계(저장소 patch + 저장소 테스트 vs 임의 shell + 과제별 검증)를 말할 수 있다
  4. 2026년 12월에 terminal 데이터를 고른다면 공개 recipe(Nemotron 3 Nano·Ultra, GLM-5, MiniMax-M2, OpenThoughts-Agent)가 실제로 무엇을 쓰는지 답할 수 있다
- 결론: terminal agent 데이터는 2025년 말에 시작해 2026년에 본격화된 분야다. 2025년 12월 첫 공개 데이터와 recipe가 나온 뒤 2026년 초 LLM이 과제·컨테이너·테스트를 스스로 만드는 완전 자동 파이프라인, 건강한 환경을 거꾸로 망가뜨리는 environment inversion, 기존 수학·코드·SWE 데이터를 terminal 과제로 바꾸는 대규모 SFT corpus가 출발점을 놓았다. 상반기에는 엄격한 실행 검증과 과제 원천 선택을, 하반기에는 과제를 길게 키우거나 궤적에서 환경을 복원하거나 학습자에 맞춰 환경을 계속 새로 짓는 쪽을 두고 경쟁했다. 2026년 12월 표준은 Harbor/Terminal-Bench 형식 Docker 과제, no-op·oracle 실행 검증, 학습자 pass rate 기반 난이도 보정이며, 경쟁 초점은 검증기 강도와 과제 길이다
- 함께 넘길 대상: 목적은 정보 전달(본인 학습용 레퍼런스)

### 구성 지침

- 시리즈 공통 원칙 `series/data/decks/PRINCIPLES.md`를 모두 따릅니다. 특히 장 구성 5번("그래서 무엇": 원인 → 대응을 그 장에, 최소화에서도 유지), 구축 장 제목 규칙, "색" 절(파란색은 사용자 승인 예외이며 `채점 대상`에 적음)을 지킵니다. 구현은 `../04-swe-agent/deck.src.js`(가장 최신, 파란 갈래·감사 테두리·공통 틀 그림 포함)와 `../02-competitive-code/deck.src.js`를 가져다 쓰고, 두 deck의 deck.html과 render/를 열어 수준을 확인합니다.
- 축 띠 칸 이름(5칸): 원천·정합·검증·난도·길이. 조사 파일 R의 축 번호 1~5에 대응합니다.
- 동기 장(독립 장으로 나눔): ① terminal 과제의 네 산출물(지시, 초기 환경, 참조 해답, 검증기)과 04 SWE 과제와의 차이를 작은 예시(로그 파일에서 오류 줄 수를 세어 결과 파일에 쓰는 과제)로 보입니다. ② 네 산출물이 어긋나면 생기는 결함(초기 상태에 답이 새어 있음, verifier가 약해 아무 행동 없이 통과, 지시와 검증기가 다른 것을 요구)을 같은 예시로 보이고, no-op 테스트와 oracle 테스트가 각각 무엇을 막는지 보입니다. ③ 2025년 이전에는 다단계 학습 데이터가 없었다는 시간축(NL2Bash 2018 → InterCode 2023 → Terminal-Bench 2025-05 → 첫 공개 데이터 2025-12)을 보입니다.
- 갈래 순서: 2025-12 선행 공개(OpenThoughts-Agent v1, Nemotron 3 Nano는 계보도 노드와 채택 장에서 다룸) → 2026 초 출발점(Endless Terminals → CLI-Gym → Nemotron-Terminal) → 상반기 검증·원천 갈래(CLI-Universe → Tmax → OpenThoughts-Agent → SETA) → 하반기 동적 환경 갈래(RST → Terminal-Universe → AutoEnvScaling). 동적 환경 갈래를 파란색으로 둡니다.
- 변화 장 예: CLI-Gym은 "코드 과제를 terminal로 변환"이 "건강한 환경을 거꾸로 망가뜨려 복구 과제로"로, Nemotron-Terminal은 수학 문제 하나가 adapter를 거쳐 terminal 과제(파일 입력·출력 + pytest)로, Terminal-Universe는 "궤적은 고정된 시연"이 "궤적의 파일 연산을 되감아 복원한 workspace에 새 과제를 재질의"로, AutoEnvScaling은 "사람이 설계한 정적 풀(Tmax)"이 "proposer agent가 solver rollout을 보고 짓는 환경"으로 바뀝니다. OpenThoughts-Agent 변화 장 왼쪽은 v1(NL2Bash 기반)입니다.
- 결과 수치 장의 "그래서 무엇" 예: Endless Terminals의 dev set 10.7% → 53.3%와 Terminal-Bench 2.0 세 모델 상승(가장 큰 것은 Qwen3-8B-openthinker-sft 1.1% → 6.7%, 원문은 "substantial gains"로 보고) → 자동 생성 과제를 늘리기 전에 사람이 만든 held-out으로 전이를 확인합니다(2026-12-22 정정: 이전 문구 "전이를 보장하지 않음"은 가장 약한 모델의 수치만 고른 원문 오독). Tmax 감사의 76.4% 약한 verifier·10.9% 답 누출과 수리 후 59.8 → 65.6 → 합성 과제는 학습 전에 verifier 감사·수리를 거칩니다. Nemotron-Terminal의 success-only 필터가 무필터보다 나쁨(5.06% 대 12.4%) → 합성 과제에서 성공 궤적만 남기면 손해일 수 있으니 필터를 대조 실험으로 정합니다. OpenThoughts-Agent와 Terminal-Lego의 "Terminal-Bench 최고 모델이 최고 teacher가 아님" → teacher는 benchmark 점수가 아니라 학생 성능으로 고릅니다. Terminal-Universe의 원본 궤적 모방 SFT가 base보다 낮음 → 궤적을 그대로 쓰지 말고 환경으로 되돌려 다시 뽑습니다.
- 채택 현황: Nemotron 3 Nano(Terminal Bench 형식 변환 + SWE-smith, Terminus-1/2), Nemotron 3 Ultra(약 370K 다회 대화, DeepSeek-V3.2, Terminus-2), GLM-5(Harbor 형식 수천 개, Docker 구축 정확도 90% 이상), MiniMax-M2(Terminal-Gym, Stack Overflow 기반)를 표로 두고, "Harbor 형식 + Terminus-2 + 변환·실제 Q&A·합성 혼합"이라는 공통 틀을 그림 하나로 요약합니다.
- 남은 문제 장: 두 묶음입니다. 학습자에 맞춘 환경 진화(Environment Evolution, Recursive Task Evolution), 산출물 정합성과 dense 보상(FACET, Meta-Task, TEV). TermiGen(오류 수정 궤적)과 Terminal-Lego(teacher 선택)는 한 줄씩입니다.
- 범위 밖: 저장소 patch 과제는 04 deck, 구조화된 함수 호출 도구는 06 deck, 도메인 혼합은 17 deck 몫이라 한 줄 안내로 넘깁니다. Terminal Wrench(hackable 환경 331개)는 학습 데이터가 아니라 검증기 강도 축의 근거로만 씁니다.

## 사실

경로 약어: R = `series/data/research/05-terminal.md`(조사 파일, 2026-12-21 2차 웹 조사로 원문 대조 완료).

주의: SETA의 Synth 3,255는 Endless Terminals의 과제 수 3,255와 값이 같습니다. 2차 조사 때 "SETA Synth/Evol 분할 수치는 요약 오류가 의심된다"는 메모가 있었으므로 SETA 원문 표로 반드시 다시 대조하세요.

| 사실 | 값과 조건 | 얻은 방법 |
|---|---|---|
| 결론·계보 요약 | 2025-12 시작, 2026 상반기 검증·원천, 하반기 동적 환경, 표준 형식 | R 5줄 |
| 범위·04/06 deck 경계·선사 | 경계 기준, NL2Bash·InterCode·AgentInstruct OS 195개·CodeActInstruct 7k, Terminal-Bench 2025-05 | R 9~12줄, 각 arXiv |
| 차별점 축 5개 | 정의와 경쟁 지점 | R 15~21줄 |
| Endless Terminals (2026, 2601.16443) | 4단계 자동 파이프라인, 3,255 과제, 이진 보상 vanilla PPO, Qwen2.5-7B dev 10.7% → 53.3%, Terminal-Bench 2.0 Llama-3.2-3B 0.0 → 2.2 · Qwen2.5-7B 2.2 → 3.4 · Qwen3-8B-openthinker-sft 1.1 → 6.7(통제 비교 없음) | R 27·40~44줄, arXiv |
| CLI-Gym (2026, 2602.10999) | environment inversion, 환경 중심 과제 1,655. 원문 Table 4 통제 비교: Qwen3-32B TB 1.0 base 10.3 · SWE 48K 22.1 · CLI-Gym 291개 32.4 · 둘 다 38.9. Tmax 비교표 TB Lite 61.6(13개 중 5위)·TB 2.1 24.6(9위) (TermiGen 54.7·21.2, OpenThinker-Agent 59.4·22.7) | R 28·46~49줄, arXiv 2602.10999, 2606.23321 |
| Nemotron-Terminal (2026, 2602.21193) | adapter 수학 162,692·코드 31,960·SWE 31,661, Terminal-Task-Gen seed 124,366·skill 139,841, SFT 490,520(adapter 226,313 + 합성 264,207), HF 공개 366,154행(seed 기반 미포함), 14-gram 오염 제거, 무필터 12.4% 대 success-only 5.06%, Qwen3-32B TB 2.0 3.4% → 27.4% | R 29·51~56줄, arXiv, HF 카드 |
| CLI-Universe (2026, 2606.22883) | taxonomy 조합 + evidence-guided deep research, rubric 게이트·hint 조건 필터·strict F2P, 후보 약 2/3 폐기, 6,000 궤적, Qwen3-32B TB 2.0 33.4% | R 30·58~62줄, arXiv |
| Tmax (2026, 2606.23321) | 두 난이도 축, persona 6~18, verifier 5종·fixture 7종, 감사 76.4% 약한 verifier·10.9% 답 누출, 수리 후 TB Lite 59.8 → 65.6, Tmax-13k(13,565), SFT 16.5K 궤적(성공 8K, 2.2k 환경 × 8), 9B TB 2.0 33% | R 31·64~69줄, arXiv |
| OpenThoughts-Agent (2026, 2606.24855) + v1 블로그 | v1(2025-12-05): NL2Bash·InferredBugs SFT 약 15,000(블로그의 약 10,000은 원천별 ablation 크기), NL2Bash 변형 RL 약 700. 본편: 95개 전략 z-score 순위, Top-4(swe-smith, StackExchange superuser·tezos, issue-tasks), 100K, teacher GLM-4.7-AWQ, terminus-2, LLM 과제 필터 약 +3pp, 최고 benchmark 모델이 최고 teacher 아님, 32B 7개 benchmark 평균 44.8% 대 Nemotron-Terminal-32B 40.9%. 5턴 이상 필터는 토큰 145M 맞춤에서 평균 +3.5pp(부록 A.3, 2026-12-22 확인). teacher 표 TB 2.0 GLM 4.7 AWQ 8.61 · GPT-5.3-Codex 3.75(약 5점) | R 32·71~76·135줄, arXiv, 블로그 |
| SETA (2026, 2607.10891) | Synth 원천(Stack Overflow, Unix & Linux SE, Ask Ubuntu, Kaggle, NL2Bash), Evol 연산자 3종, no-op·oracle 검증, judge agent 분류, 4,567 환경(Synth 3,255 + Evol 1,312 — 위 주의 참고), Qwen3-8B GRPO TB 2.0 12%, DeepSeek-V4-Flash 40% → 43% | R 33·78~82줄, arXiv |
| RST (2026, 2608.05466) | 재귀 합성 15라운드, 해답 중앙값 67 → 374줄, 명령 중앙값 40 → 244, DeepSeek-V4-Pro pass@4 90% → 2.5%, 37,484 과제, 과제당 약 $0.05, Qwen3.5-27B TB 2 base 41.20% → 49.44%(agentic PPO), 같은 토큰 SFT 46.82 대 LiteCoder 42.70 | R 34·84~88줄, arXiv |
| Terminal-Universe (2026, 2609.04148) | 궤적 359,593건 → 환경 37,273, 파일 연산 역재생 + completion agent, 재질의 네 갈래, 같은 35.8k 과제에서 base 46.2 · 원본 궤적 SFT 40.3 · 복원 환경에서 더 강한 teacher가 다시 푼 궤적 52.9(Terminus2-XML), 전체 혼합 32.0k headline 58.1 | R 35·90~94줄, arXiv |
| AutoEnvScaling (2026, 2610.14163) | proposer agent가 solver rollout을 보고 Harbor 환경 빌드, reference·no-op 검증, solver 평균 보상 [0.25, 0.75] 보정, 유효 환경 비율 최대 25배, 유효 환경당 비용 최대 75% 절감(둘 다 DeepSeek-V4-Flash 기준, Claude Opus 5 · GPT-6-astra는 비용 상승), 같은 proposer의 Tmax 풀 대비 TB 2.1 +3.8 ~ +7.4 | R 36·96~100줄, arXiv |
| Nemotron 3 Nano 채택 | Terminal Bench 기반 과제, competitive coding·math·long-context 변환, 합성 데이터 분석·파일 과제, SWE-smith, Terminus-1/2, Qwen3-Coder-480B·Kimi-K2-Instruct-0905 | R 125줄, arXiv 2512.20848 |
| Nemotron 3 Ultra 채택 | seed(OpenCodeReasoning, OpenMathReasoning, SWE-bench, SWE-Fixer-Train-110K, SWE-rebench, SWE-smith), DeepSeek-V3.2 합성, Harbor Terminus-2, 약 370K 다회 대화, 최대 1시간 timeout expert 궤적 | R 126줄, arXiv 2606.15007 |
| GLM-5 채택 | 실제 시나리오 seed → 초안·구현·개선, Harbor 형식 수천 개, Docker 구축 정확도 90% 이상, 웹 코퍼스 두 번째 파이프라인 | R 127줄, arXiv 2602.15763 |
| MiniMax-M2 채택 | Terminal-Gym, Stack Overflow 기반, Dockerfile·테스트 수리 루프, reference solver pass rate와 수리 횟수로 난이도 | R 128줄, arXiv 2605.26494 |
| 2026 후보 | Environment Evolution(2609.04128), Recursive Task Evolution(2612.10994), FACET(2608.18580), Meta-Task(2607.27929, 3,221 궤적, Qwen3-32B TB 2.0 4.1% → 31.8%, 다른 설정 22.5%), TEV(2610.18868, 1,170 환경), TermiGen(2602.07274, 31.3%), Terminal-Lego(2606.03461, 15.3k 궤적, DeepSeek-V3.2가 Claude Opus 4.6보다 좋은 teacher) | R 104~110줄, 각 arXiv |
| Terminal Wrench (2026, 2604.17596) | hackable 환경 331, exploit 궤적 3,632 | R 116줄, arXiv |

## 비교

없음

## 결정과 남은 일

- 대화에서 정한 것(2026-12-21): Math, Competitive Code, Science, SWE Agent deck이 승인됐고 시리즈 공통 원칙(PRINCIPLES.md)을 따른다. 결과 수치를 보인 장에는 원인과 대응을 둔다(02 deck 승인 중 사용자 지적). 파란색은 사용자 승인 예외로 채점 대상에 적는다. 원문과 대조해 정정한 사실이 최소화에서 지워지면 되살린다(04 deck 승인 때 SERA 두 줄을 되살림). deck은 하나씩 차례로 만들고 deck마다 사용자 승인을 받는다.
- 미확인(화면에 그 주장이 있을 때만 각주에 짧게): 없음. OpenThoughts-Agent의 "5턴 이상 필터 +3.5pp"는 2026-12-22 부록 A.3에서 확인해 해소했습니다. SETA 분할(3,255 + 1,312)은 원문 §1로 확인했습니다.

## 참고

- 조사 파일: R
- 시리즈 공통 원칙과 앞 deck: `../PRINCIPLES.md`, `../01-math/`~`../04-swe-agent/`
- 시리즈 조사 지침과 사용자 결정: `../../research/BRIEF.md`
