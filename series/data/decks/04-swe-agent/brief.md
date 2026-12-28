# 인수인계: deck-html, SWE Agent post-training 데이터(SWE-Gym에서 2026년 수십만 환경과 레이블 감사까지)

## 산출물

- 종류: deck-html
- 저장 경로: 이 brief와 같은 폴더(`series/data/decks/04-swe-agent/`)의 `deck.src.js`, `deck.js`, `deck.html`, 렌더 묶음 `render/`. deck 제목은 "SWE Agent Post-Training Data", 날짜는 2026-12-21
- 독자: 사용자 본인(LLM post-training 연구자)으로, 발표 없이 혼자 넘겨 보는 학습용 레퍼런스입니다.
  - 이미 아는 것: 앞 deck 셋(Math, Competitive Code, Science)을 봤으므로 RLVR, 테스트 기반 보상, TPR/TNR, 축 띠·변화 장 표기를 압니다. SWE-bench(Verified, Pro)도 압니다.
  - 이 deck에서 익힐 것: 저장소 단위 과제에서는 데이터가 "문제와 정답"이 아니라 "실행 가능한 환경"이라는 점, 그리고 그 환경을 누가 어떻게 싸고 믿을 만하게 짓는지를 두고 논문들이 경쟁했다는 점입니다.
- goal:
  1. 계보도로 다음 흐름을 설명할 수 있다.
     - 출발점: 사람이 손으로 환경을 깐 SWE-Gym
     - 2025년에 두 갈래로 갈라짐
       - 합성 갈래: 고정 환경 안에서 과제를 만듦(R2E-Gym의 commit 역번역, SWE-smith의 버그 합성, SERA의 테스트 없는 soft verification)
       - 자동 수확 갈래: 실제 PR을 환경으로 바꿈(SWE-rebench → SWE-Universe·Scale-SWE·SWE-rebench V2)
     - 2026년 하반기: 레이블 감사(SWE-Gym-Verified)로 이어짐
  2. 핵심 데이터 9개 각각에 대해, 5개 차별점 축(과제 원천, 환경 구축 자동화·비용, 검증 신호 신뢰도, 규모와 언어 다양성, 신선도와 오염 방지) 중 어느 축을 깊게 팠고 앞 데이터의 어떤 한계 때문이었는지 말할 수 있다
  3. SWE 과제 하나가 "실행 가능한 저장소 스냅샷 + 자연어 과제 + F2P/P2P 테스트 판정"으로 이루어진다는 점과, 테스트 레이블이 틀리면 학습이 어떻게 망가지는지(거짓 음성·거짓 양성, hackable 과제) 그림으로 설명할 수 있다
  4. 2026년 12월에 SWE 데이터를 고른다면 무엇을 쓰는지 답할 수 있다
     - 공개 모델: Nemotron 3 Nano·Ultra, INTELLECT-3
     - frontier 랩: DeepSeek-V3.2, GLM-5, MiniMax-M2, Kimi K2, Qwen
- 결론:
  - SWE agent 데이터는 사람이 손으로 환경을 깐 2,438개 실제 이슈(SWE-Gym)에서 출발했다.
  - 2025년에 두 갈래로 갈라졌다. 하나는 고정 저장소 환경 안에서 과제를 합성하는 갈래(R2E-Gym, SWE-smith)이고, 다른 하나는 실제 PR을 자동으로 수확해 환경을 짓는 갈래(SWE-rebench)다.
  - 2026년에는 환경 구축을 agent에게 맡기는 방식이 표준이 됐다. 규모는 수십만 개 다국어 환경(SWE-Universe 807,693개)까지 올라갔다.
  - 2026년 12월 경쟁의 초점은 규모가 아니라 보상 레이블의 신뢰도(hacking 탐지, 레이블 감사)와 이슈 단위를 넘는 장기 과제다.
  - 공개 recipe는 SWE-Gym·R2E-Gym·SWE-smith·SWE-rebench(V2)를 이슈 원천으로 섞어 쓴다. frontier 랩은 issue-PR 쌍, 환경 설정 agent, F2P/P2P 판정을 자체 규모로 돌린다.
- 함께 넘길 대상: 목적은 정보 전달(본인 학습용 레퍼런스)

### 구성 지침

- 시리즈 공통 원칙 `series/data/decks/PRINCIPLES.md`를 모두 따릅니다. 특히 지킬 것은 셋입니다.
  - 장 구성 5번: 결과 수치를 보인 장에는 "그래서 무엇을 하라는가"를 원인과 대응까지 그 장 안에 둡니다. 최소화 단계에서도 지우지 않습니다.
  - 구축 장 제목은 규모와 핵심 결과를 함께 담습니다.
  - "색" 절: 계보도의 두 번째 갈래에 파란색을 쓰고, protocol-conformance의 `채점 대상`에 "파란색 `--blue`·`--bs`·`.bl`은 사용자 승인 예외(2026-12-21)"라고 적습니다.
- 구현: `../02-competitive-code/deck.src.js`(파란색 정의, `ns()` 포함)와 `../03-science/deck.src.js`를 가져다 씁니다. 두 deck의 deck.html과 render/를 열어 수준을 확인합니다.
- 축 띠 칸 이름(5칸): 원천·구축·검증·규모·신선도. 조사 파일 R의 축 번호 1~5에 대응합니다.
- 동기 장은 아래 셋을 각각 독립 장으로 둡니다.
  - ① SWE 과제의 세 요소: 저장소 스냅샷, 이슈 문장, F2P/P2P 테스트. 작은 저장소 예시 하나로 F2P(고치기 전 실패, 고친 뒤 통과)와 P2P(원래 통과하던 것은 계속 통과)를 보입니다.
  - ② 환경 구축이 비쌉니다. 과제마다 과거 commit의 의존성을 복원해야 합니다. SWE-Gym의 약 200 사람 시간과 10,000 CPU core 시간은 구축 장에 둡니다.
  - ③ 테스트 레이블이 틀리면 보상이 틀립니다. 올바른 다른 수정을 거부하는 테스트(거짓 음성)와 회귀를 놓치는 테스트(거짓 양성)를 보입니다.
- 갈래 순서: 출발점(SWE-Gym) → 합성 갈래(R2E-Gym → SWE-smith → SERA) → 자동 수확 갈래(SWE-rebench → SWE-Universe → Scale-SWE → SWE-rebench V2) → 레이블 감사(SWE-Gym-Verified).
- 변화 장 예:
  - SWE-smith: "과제마다 환경 하나"가 "저장소당 환경 하나 + 버그 네 전략 합성"으로 바뀝니다.
  - SERA: "단위 테스트 실행 판정"이 "판정 없음"으로 바뀝니다. patch 줄 단위 recall은 선택적 필터이고, 주력 모델은 r=0 궤적을 썼다는 점을 함께 보입니다.
  - SWE-Universe: "고정 규칙 설치 스크립트"가 "학습된 building agent의 반복 자기 검증 + 루프 내 hacking 탐지"로 바뀝니다.
  - SWE-Gym-Verified: "reference fix 하나로 테스트 확인"이 "LLM 의심 + 실행 재현"으로 바뀝니다. 거짓 음성과 거짓 양성의 인정 조건이 다릅니다.
- 결과 수치 장에서 "그래서 무엇"을 쓰는 예:
  - R2E-Gym 감사 결과(판정 가능한 16개 중 2~4개가 hackable): 공개 SWE 환경은 학습 전에 표본을 뽑아 hackability를 감사합니다.
  - SWE-Gym-Verified 결과(못 푼 과제의 74%가 올바른 수정을 거부하는 테스트를 가짐, 못 푼 과제만 버리는 필터로는 이득 없음): pass rate 필터는 레이블 품질 필터가 아니므로 실행 재현으로 레이블을 감사합니다.
  - SERA의 26배·57배 비용 절감: 테스트가 없는 비공개 저장소에서도 SFT 궤적은 실행 판정 없이 만들 수 있습니다. 이 결과는 SFT 궤적에 대한 것이고, RL 보상의 근거는 아닙니다.
  - SWE-rebench 설치 성공률 31%: 자동 구축은 수율이 낮습니다. 그래서 agent 기반 구축(SWE-Universe, V2)으로 넘어갔습니다.
- 채택 현황: 두 장으로 나눕니다.
  - 공개 모델: Nemotron 3 Nano·Ultra, INTELLECT-3
  - frontier 랩: DeepSeek-V3.2의 24,667개, GLM-5의 10k 이상, MiniMax-M2, Kimi K2, Qwen. 과제 수가 공개되지 않은 곳은 "비공개"로 표시합니다.
  - 공통 틀(issue-PR 쌍, 설정 agent, F2P/P2P)은 그림 하나로 요약합니다.
- 남은 문제 장: 두 묶음으로 둡니다.
  - 사람 기록 없는 과제 원천: CodeMidas, SWE-Stream
  - 이슈 단위를 넘는 장기 과제: ProgramGen, RepoFactory, CodeSpecWeave
  - daVinci-Env의 비용 공개($891K 구축, $576K 궤적)와 SWE-ZERO→HERO는 한 줄씩 언급합니다.
- 범위 밖 항목은 한 줄 안내로 넘깁니다.
  - 함수 단위 코드: 02 deck
  - terminal harness로 바꾼 SWE 데이터와 OpenThoughts-Agent: 05 deck
  - 도메인 혼합: 17 deck
  - Self-play SWE-RL: 학습 방식이 기여라 탈락 후보이며, 계보도에 회색 이름만 둡니다.

## 사실

경로 약어: R = `series/data/research/04-swe-agent.md`(조사 파일, 2026-12-21 2차 웹 조사로 원문 대조 완료).

| 사실 | 값과 조건 | 얻은 방법 |
|---|---|---|
| 결론·계보 요약 | 두 갈래 분기, agent 구축 표준화, 레이블 신뢰도로 초점 이동 | R 5줄 |
| 범위와 05 deck 경계 | patch + 저장소 테스트면 04, 임의 shell + 과제별 검증 스크립트면 05 | R 9~11줄 |
| 차별점 축 5개 | 정의와 경쟁 지점 | R 14~20줄 |
| SWE-Gym (2024, 2412.21139) | 2,438 과제, 11개 Python 저장소, 사람이 의존성 설정(약 200 annotation 시간, 10,000 CPU core 시간), 성공 궤적 491개로 SFT, SWE-Gym Lite 230 | R 26·38~42줄, arXiv |
| R2E-Gym (2025, 2504.07164) | SweGen(HTML 본문 v1, 초록 페이지의 현재 초록은 SYNGEN. commit에서 테스트 생성 + issue 역번역), 8,135 과제(초록 페이지 8.7K), 학습 부분집합 4,578, 같은 400 궤적에서 합성 문제 문장 27.8% 대 실제 이슈 28.0%. 실행·비실행 verifier 각각 42~43% 포화·혼합 시 Verified Best@26 51%는 추론 시점 결과라 데이터 검증이 아님. 2026 감사(공격자 Claude Sonnet 4, 판정은 exploit의 선언 전략 기준): 20개 표본 중 판정 가능 16개의 2~4개(12.5~25%) hackable, exploit 실제 성공 20개 중 4개 | R 27·44~48줄, arXiv 2504.07164, 2606.16062 |
| SWE-smith (2025, 2504.21798) | 저장소당 환경 하나, 버그 합성 네 전략(LM Generation의 Modify·Rewrite 두 모드, Procedural Modification, Combine Bugs, PR Mirroring), 50k 과제, 128개 저장소, 실행으로 테스트 깨짐 확인 | R 28·50~54줄, arXiv |
| SWE-rebench (2025, 2505.20411) | 약 450,000 PR(30,000+ 저장소) → 필터 후 약 153,400 후보, Qwen2.5-72B-Instruct 설치 레시피 최대 3개, 저장소 31% 성공, 21,336 Python 과제(3,468 저장소), LLM 메타데이터(Issue Clarity, Task Complexity, Test Patch Correctness), 같은 방식으로 오염 없는 평가 세트 | R 29·56~60줄, arXiv |
| SERA (2026, 2601.20789) | 단위 테스트 실행 판정 없이 궤적 생성(Soft Verified Generation). line-level recall r은 선택적 필터이고, 주력 SERA-32B는 r=0(검증 없음) 궤적을 씀. r ≥ 0.5는 저장소 특화 실험에서만, r=1은 SWE-smith·BugPilot 통제 비교에서 씀. 200,000+ 궤적. SkyRL 대비 26배·SWE-smith 대비 57배 저렴(vLLM 자가 호스팅 전제, 원문 scaling law로 산출). 같은 4,776샘플 통제 비교에서 SWE-smith 25.27% 대 SERA 30.00% | R 30·62~66줄, arXiv |
| SWE-Universe (2026, 2602.02361) | 세 문제(low yield, weak verifiers, prohibitive cost. 원문은 자동 구축 일반의 문제로 씀), 자체 학습 building agent, 반복 자기 검증, 루프 내 hacking 탐지, 807,693 환경, 52,960 저장소, Qwen3-Max-Thinking SWE-Bench Verified 75.3% | R 31·68~72줄, arXiv |
| Scale-SWE (2026, 2602.09892) | 세 agent(환경 설정, 테스트 생성, 문제 문장 합성), PR 600만(5,200 저장소) → 검증된 100k 과제, 궤적 71,498, 검증 기준은 F2P·P2P 규칙 검사와 100건 전문가 검사(94건 유효) | R 32·74~78줄, arXiv |
| SWE-rebench V2 (2026, 2602.23866) | 20개 언어, 3,617 저장소, 32,079 과제 + 설치 정보·F2P 테스트·메타데이터를 갖추고 문제 문장을 PR 설명에서 생성한 120,000+, 대화형 setup agent, 사람 annotation 1,699건에 맞춘 LLM judge 셋의 이슈 명확성 판정(셋 모두 적절할 때만 남김), 교란 요인 메타데이터 | R 33·80~84줄, arXiv |
| SWE-Gym-Verified (2026, 2611.30207) | 실행으로 재현된 오류만 인정. 거짓 음성은 두 family 중 하나라도 지적하면 후보, 거짓 양성은 두 LLM이 모두 지적하고 반례가 실행으로 확인돼야 인정. SWE-Gym 2,438 중 사용 가능·중복 제거된 2,265를 감사해 1,087 유지, 9B가 한 번도 못 푼 과제의 74%가 올바른 수정 거부(가끔 푼 과제 20%), 감사된 과제(Clean)가 같은 512과제의 원본(Orig)보다 Verified-397 +2.4·Pro +2.7(기저 대비 상승은 Clean +3.9), 못 푼 과제 제거 필터로는 이득 없음 | R 34·86~90줄, arXiv |
| DeepSeek-V3.2 채택 | 수백만 issue-PR 쌍, 환경 설정 agent, F2P 하나 이상·P2F 0일 때 채택, code agent 과제 24,667 | R 120줄, arXiv 2512.02556 |
| Nemotron 3 Nano 채택 | SWE-Gym·R2E-Gym issue와 컨테이너, OpenHands·SWE-Agent·Mini-SWE-Agent, Qwen3-Coder-480B 궤적 | R 121줄, arXiv 2512.20848 |
| Nemotron 3 Ultra 채택 | 이슈 원천 SWE-Gym·R2E-Gym·SWE-rebench·SWE-rebench-V2, MiniMax-M2.5·Qwen3-Coder-480B 궤적, 4개 harness, 바람직하지 않은 행동 필터, 숨은 테스트 이진 보상 GRPO | R 122줄, arXiv 2606.15007 |
| INTELLECT-3 채택 | R2E-Gym scaffold 변형, 20,000+ 이미지 sandbox(R2E-Gym·SWE-smith·Multi-SWE-bench 형식), SWE-Swiss 10.3K SFT | R 123줄, arXiv 2512.16144 |
| GLM-4.5 / GLM-5 채택 | GLM-4.5 과제 수 미공개, GLM-5는 RepoLaunch 기반 9개 언어 10k+ 환경 | R 124줄, arXiv 2508.06471, 2602.15763 |
| Kimi K2 채택 | PR·issue 대량 수집, Kubernetes sandbox 동시 10,000+, 과제 수 미공개 | R 125줄, arXiv 2507.20534 |
| MiniMax-M2 채택 | 10개 이상 언어, 버그 수정 F2P/P2P, 기능 추가 새 테스트, 성능 최적화 P2P, 버그 주입과 SWE-smith식 commit merging | R 126줄, arXiv 2605.26494 |
| Qwen 채택 | Qwen3-Coder 20,000 독립 환경 병렬, Qwen3-Max-Thinking에 SWE-Universe | R 127줄, Qwen 블로그, arXiv 2602.02361 |
| CodeMidas (2026, 2609.22068) | 소스 코드만으로 과제, 3,185 저장소, 23개 언어, RL 과제 5,545 공개 | R 94줄, arXiv |
| SWE-Stream (2026, 2610.20193) | 처리량 1.45배, 6개 언어 10,728 저장소, 80,874 과제, 성공 궤적 118,688 | R 95줄, arXiv |
| ProgramGen / RepoFactory / CodeSpecWeave (2026) | ProgramGen forward·reverse mode, RepoFactory 10,159 환경과 Environment Evolution Loop, CodeSpecWeave 4,670 과제 | R 96~98줄, arXiv 2612.03336, 2611.21152, 2610.40256 |
| daVinci-Env (2026, 2603.13023) | 45,320 Docker 환경(12.8k 저장소), 구축 $891K, 궤적 샘플링 $576K | R 99줄, arXiv |
| SWE-ZERO→HERO (2026, 2604.01496) | 실행 없는 궤적 300k + 실행 기반 13k, SWE-bench Verified 62.2% | R 100줄, arXiv |

## 비교

없음

## 결정과 남은 일

- 대화에서 정한 것(2026-12-21):
  - Math, Competitive Code, Science deck이 승인됐다. 시리즈 공통 원칙(PRINCIPLES.md)을 따른다.
  - 결과 수치를 보인 장에는 원인과 대응을 둔다(02 deck 승인 중 사용자 지적).
  - 파란색은 시리즈에서 사용자가 승인한 예외이며, 채점 대상에 그 사실을 적는다(03 deck 승인 때 결정).
  - 선정 기준은 계보의 전환점이거나 2026년 12월에 실제로 쓰이는 데이터다. Self-play SWE-RL은 데이터를 공개하지 않았고 기여가 학습 방식이라 탈락 후보로 둔다.
  - deck은 하나씩 차례로 만들고 deck마다 사용자 승인을 받는다.
- 미확인 항목: 화면에 해당 주장이 있을 때만 각주에 짧게 표시한다(R 131~135줄).
  - Devstral이 SWE-Gym을 쓰는지는 넣지 않는다.
  - Scale-SWE 검증 기준 세부(2026-12-22 원문 §2.3으로 해소)
  - GLM-5의 SWE-rebench 인용은 넣지 않는다.

## 참고

- 조사 파일: R
- 시리즈 공통 원칙과 앞 deck: `../PRINCIPLES.md`, `../01-math/`, `../02-competitive-code/`, `../03-science/`
- 시리즈 조사 지침과 사용자 결정: `../../research/BRIEF.md`
