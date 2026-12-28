# Terminal Agent deck 논문 서사 진단

이 문서는 [PRINCIPLES.md](../PRINCIPLES.md)의 "논문 서사" 절을 05 Terminal Agent deck에 적용하기 전에 만든 진단입니다. 현재 deck([deck.src.js](deck.src.js), 2026-12-21 빌드, 37장)의 화면 본문에 다섯 박자 중 ①②④⑤가 있는지 판정하고, 빠진 칸을 원문으로 채운 서사 표와 계보도 연결 진단, 수정 계획을 둡니다. 원문 확인은 2026-12-21에 arXiv HTML 본문(표는 HTML의 수식 alttext까지)과 OpenThoughts-Agent v1 블로그 본문을 직접 읽어 했고, 칸마다 arXiv ID와 절·표 위치를 적었습니다.

결론부터 적습니다. 핵심 논문 10편 모두 ①은 변화 장 화면에 있지만 수치가 있는 ①은 없고, 2편(Nemotron-Terminal, OpenThoughts-Agent)은 원문 동기와 다릅니다. ②는 2편(Terminal-Universe, AutoEnvScaling)에만 있고 ④는 7편, ⑤는 1편(Endless Terminals)에만 있으며 그 1편도 원문과 반대 방향으로 서술했습니다. 05 승인 때 해설 3줄 제한으로 지워진 두 가지는 원문에서 근거를 찾았습니다. Terminal-Universe의 "한 teacher가 과제·해답·verifier를 모두 만들어 오류가 상관된다"는 vault 노트가 아니라 원문 Limitations가 직접 밝힌 한계이고, Nemotron-Terminal의 "성공 궤적만 남기면 손해"는 원문이 데이터 양과 오류 복구 신호로 설명하며 "oracle이 없어 테스트가 틀릴 수 있다"는 원문 §4.2.3과 CLI-Universe의 반대 결과에서 읽은 해석입니다. 계보도 화살표 8개 중 5개가 끊겨 있습니다. 단독 장 후보는 Nemotron-Terminal(CLI-Universe 대조 포함)과 OpenThoughts-Agent가 확실하고 Terminal-Universe는 단서를 붙여 추천합니다. 수정하면 37장이 39장이 됩니다.

## 1. 진단표

장 번호는 렌더 순서입니다(10장 Endless Terminals 변화 장부터 30장 AutoEnvScaling 구축 장까지가 논문 장). 판정은 제목과 화면 본문만 봅니다. 해설(cue)과 각주(foot)에만 있으면 그렇게 적습니다. "있음"이라도 원문과 내용이 다르거나 수치·조건이 빠진 경우는 비고에 적었습니다.

| 논문 | 장 | ① 문제 | ② 핵심 통찰 | ④ 근거 | ⑤ 남은 한계 | 비고 |
|---|---|---|---|---|---|---|
| Endless Terminals | 10·11 | 있음(10장) | 없음 | 있음(11장) | 있음(11장) | ④는 headline뿐이고 "통제 비교 없음" 표기가 없으며 조건(Qwen2.5-7B)은 각주에만 있습니다. ⑤는 11장 제목 "이득은 TB 2.0에서 1.2%p"인데, 원문은 같은 수치를 "substantial gains", "Gains transfer"로 보고하고 가장 약한 모델의 수치를 골라 쓴 것입니다. 원문의 한계(o3 필터가 만드는 난이도 상한)는 없습니다 |
| CLI-Gym | 12·13 | 있음(12장) | 없음 | 없음 | 없음 | 13장 막대는 CLI-Gym 원문이 아니라 Tmax 표 2에서 13개 데이터 중 2개만 고른 비교입니다. 원문의 통제 비교(표 4, 궤적 291개)가 없습니다 |
| Nemotron-Terminal | 14·15·16 | 있음(14장) | 없음 | 있음(16장) | 없음 | ①이 "수학 문제는 셸 없는 한 턴 문답"이라 원문 동기(최상위 데이터 전략 비공개)와 다릅니다. 16장의 샘플 수 차이(264,207 대 83,448)는 각주에만 있습니다. 15장 본문의 "oracle 해답은 만들지 않습니다"는 사실로만 있고 한계로 연결되지 않습니다 |
| CLI-Universe | 17·18 | 있음(17장) | 없음 | 없음 | 없음 | 18장은 headline 33.4%만 있고 원문의 통제 비교(같은 6k 궤적에서 Nemotron 28.9, 구성 요소 제거 실험)가 없습니다 |
| Tmax | 19·20 | 있음(19장) | 없음 | 있음(20장) | 없음 | ①에 원문 수치(Endless Terminals pass@1 92%)가 없고, 왼쪽 상자의 "난이도를 생성 모델에 맡김"은 Endless Terminals 원문(complexity level을 샘플링)과 어긋납니다. ④ 조건(Qwen 3.5 9B RL)은 화면에 있습니다 |
| OpenThoughts-Agent | 21·22 | 있음(21장) | 없음 | 있음(22장) | 없음 | ①이 "v1은 원천을 정한 근거가 없음"인데 v1 블로그는 15개 생성 방식을 ablation했다고 밝힙니다. ④는 teacher 비교 한 줄이고 조건(Qwen3-8B, 10K)이 없습니다 |
| SETA | 23·24 | 있음(23장) | 없음 | 있음(24장) | 없음 | ④는 headline이고 "통제 비교 없음" 표기가 없습니다. 학습에 4,567개 중 560개만 쓴 조건이 빠졌습니다 |
| RST | 25·26 | 있음(25장) | 없음 | 없음 | 없음 | 26장은 규모와 headline 49.44%뿐입니다. 각주의 "base 미보고"는 원문 표 6(base 41.20)과 다릅니다 |
| Terminal-Universe | 27·28 | 있음(27장) | 있음(27장) | 있음(28장) | 없음 | 28장 막대가 통제 비교(같은 35.8k, 원본 궤적 40.3 대 재풀이 52.9)와 다른 조건의 headline(전체 혼합 32.0k, 58.1)을 한 그림에 섞습니다. 재풀이에 더 강한 teacher를 쓴 교란이 화면에 없습니다 |
| AutoEnvScaling | 29·30 | 있음(29장) | 있음(29장) | 있음(30장) | 없음 | ②는 가운데 화살표 문구("환경 설계 자체를 terminal 과제로")로만 있습니다. ④는 생성 단계 비교(최대 25배)이고 RL 통제 비교(같은 proposer로 다시 만든 Tmax 풀 대비 +4.3)가 없습니다 |

개수로 정리하면 다음과 같습니다.

- ①: 있음 10. 이 중 2편(Nemotron-Terminal, OpenThoughts-Agent)은 원문 동기와 다르고, 수치가 있는 ①은 0편입니다.
- ②: 있음 2, 없음 8.
- ④: 있음 7, 없음 3. 있음 7편 중 조건이 화면 본문에 있는 것은 2편(Tmax, SETA)이고 나머지는 각주에만 있습니다. 통제 비교가 원문에 없는 2편(Endless Terminals, SETA)도 "통제 비교 없음" 표기가 없습니다.
- ⑤: 있음 1, 없음 9. 해설·각주에만 있는 ⑤는 없습니다. 있음 1편(Endless Terminals)은 원문의 평가와 반대 방향입니다.

## 2. 서사 표

칸마다 원문 위치를 괄호에 적었습니다. 인용은 원문 그대로입니다. "다음 ①"은 계보도에서 뒤에 오는 논문이 실제로 무엇을 문제로 삼았는지이며, 연결 여부 판정은 3절에서 합니다.

### Endless Terminals (arXiv 2601.16443)

| 박자 | 내용 | 원문 근거 |
|---|---|---|
| ① 문제 | terminal에는 RL에 쓸 규모의 환경이 없습니다. 기존 benchmark는 평가용이라 많아야 수백 과제이고, NL2Bash 기반 OpenThoughts-Agent RL 데이터는 Terminal-Bench 2.0에서 이득을 내지 못했습니다 | Abstract "Current terminal benchmarks were built for evaluation, not training", §1 "existing benchmarks offer at most hundreds of tasks", §2 "doesn't yield gains on benchmarks like Terminal Bench 2.0" |
| ② 핵심 통찰 | 병목은 알고리즘이 아니라 환경이고, 검증 가능한 환경을 늘리면 vanilla PPO와 이진 보상만으로도 학습됩니다 | Abstract "Environments are the bottleneck", §5 "The gains come not from algorithmic sophistication but from scaling the environments" |
| ④ 근거 | 통제 비교 없음. headline: vanilla PPO, 이진 episode 보상, 16턴 학습에서 자체 dev가 Qwen2.5-7B 10.7% → 53.3%, Terminal-Bench 2.0이 Llama-3.2-3B 0.0 → 2.2, Qwen2.5-7B 2.2 → 3.4, Qwen3-8B-openthinker-sft 1.1 → 6.7(5회 평균)입니다. 뒤에 Tmax가 같은 recipe로 Qwen3.5-9B를 RL한 비교에서는 TB 2.1이 20.5 → 28.4였습니다 | Abstract, §5 "Gains transfer to held out human-curated benchmarks", 2606.23321 Table 2 |
| ⑤ 남은 한계 | 과제가 실제 사용자의 모호한 요청보다 경시 문제를 닮았고, o3 pass@16 필터가 난이도 상한을 만들어 frontier 모델이 못 푸는 과제는 만들 수 없습니다. 생성 후보의 약 절반이 이 필터에서 버려집니다 | §6 "tend to resemble competitive programming problems", "Our filter for solvability introduces a capability ceiling", "our pipeline cannot generate tasks beyond the frontier model's capability" |
| 다음 ① | Tmax는 Endless Terminals 과제가 파일 조작 위주라 너무 쉽다고 지적합니다(Gemini-3-Flash-Preview pass@1 92%). SETA는 LLM이 처음부터 합성해 실제 근거가 약하다고 지적합니다 | 2606.23321 Appendix B.1 "too easy for modern models", Table 1, 2607.10891 §2 "rely less on grounding in human-validated sources" |

### CLI-Gym (arXiv 2602.10999)

| 박자 | 내용 | 원문 근거 |
|---|---|---|
| ① 문제 | 의존성·설정·환경 변수 같은 환경 중심 과제는 사람이 쓴 Terminal-Bench 80개(1.0)·89개(2.0)뿐이고, 수천억 파라미터 모델도 Terminal-Bench에서 40% 미만입니다(SWE-bench는 70% 이상). 코드 과제는 PR·commit 이력에서 만들지만 환경에는 그런 이력이 없습니다 | §1 "achieve task resolution rates less than 40%", "pushing the performance on SWE-bench to over 70%", "The fundamental challenge stems from the absence of environment histories", Table 1 |
| ② 핵심 통찰 | Dockerfile은 base 이미지 위의 명령 열이라 agent의 행동 열과 같은 모양이므로, agent가 그 이력을 거꾸로 되돌리면 환경 이력을 만들어 낼 수 있습니다 | §1 "it aligns well with an agentic action sequence", "inverting the action sequence exactly mimics tracing the environment history from a runnable state to a buggy one" |
| ④ 근거 | 통제 비교: Qwen3-32B, OpenHands, Terminal-Bench 1.0 pass@1에서 base 10.3, SWE 궤적 48K만 22.1, CLI-Gym 궤적 291개만 32.4, 둘 다 38.9입니다. 궤적 100개로 고정하고 원천 저장소 수만 늘리면 점수가 단조 증가합니다(수치는 그림에만). headline: LiberCoder-235B TB 1.0 46.1(+21.1), TB 2.0 31.0(+12.9) | §4.3 Table 4, "Environment Diversity via Scaling Repositories", Abstract |
| ⑤ 남은 한계 | 원문에 한계 절은 없습니다. 본문은 gaming·scientific computing 과제를 다루지 못하고, 학습 뒤 탐색이 늘어 128k context를 넘는다고 적습니다. SWE 사전학습 없이 학습하면 거르지 않은 궤적(417개)이 거른 궤적(291개)보다 낫습니다. 뒤 논문들은 과제가 전부 복구 과제이고 SWE 쪽에 치우쳤다고 지적하며(Tmax skill-type 균형 0.061), Tmax의 RL에서는 학습 후반에 붕괴했습니다 | §4.4, §4.3 Table 5, 2609.04148 §1 "every task is a repair task", 2606.23321 Table 1, §4.1 "datasets that collapse later during training in our setup (e.g., CLI-Gym)" |
| 다음 ① | 계보도에서 CLI-Gym 뒤 노드는 없습니다. Terminal-Universe가 CLI-Gym 같은 섭동 방식은 "모든 과제가 복구 과제"라 원천 저장소와 주입 가능한 버그 종류에 묶인다고 지적합니다 | 2609.04148 §1 |

### Nemotron-Terminal (arXiv 2602.21193)

| 박자 | 내용 | 원문 근거 |
|---|---|---|
| ① 문제 | 최상위 terminal agent의 학습 데이터 전략이 공개되지 않았습니다. 기존 adapter는 순차 환경 상호작용용으로 만들지 않은 원천 데이터의 구조 가정을 물려받고, multi-agent 생성은 대규모로 키우기에 계산이 큽니다. base Qwen3-32B의 TB 2.0은 3.4%입니다 | Abstract "remain largely undisclosed", §1 "adapters inherit structural assumptions from source datasets never designed for sequential environment interaction", Table 1 |
| ② 핵심 통찰 | 기존 데이터 변환(adapter)으로 넓게 깔고 skill 기반 합성으로 빈 능력을 겨냥하는 거친→세밀 결합이 품질을 정합니다. 합성 과제에서는 실패 궤적도 오류 복구를 보여 주는 감독 신호입니다 | §1 "coarse-to-fine data generation pipeline", §5.4 "retaining unsuccessful trajectories appears to provide valuable supervision" |
| ④ 근거 | 통제 비교: Qwen3-8B SFT, 합성 과제 궤적에서 필터 없음 12.4%(264,207개), complete-only 6.74%(104,603개), success-only 5.06%(83,448개)입니다. 필터가 샘플 수를 함께 줄이므로 순수한 통제가 아니며, 원문도 "discards over half the available training data"를 원인으로 듭니다. 원천별로는 adapter 합산 9.66%가 개별 원천(5.39~7.02%)보다 높습니다. headline: Nemotron-Terminal-32B TB 2.0 3.4% → 27.4% | §5.4 Table 7, §5.3 Table 5, Abstract |
| ⑤ 남은 한계 | 합성 과제에 oracle 해답이 없어 테스트가 맞는지 확인하지 않습니다. 이 상태에서 성공 궤적만 남기면 맞을 수도 틀릴 수도 있는 테스트로 궤적을 거르게 됩니다. 이 연결은 원문이 직접 쓴 것이 아니라 §4.2.3과, oracle 역할의 참조 해답과 strict F2P를 갖춘 CLI-Universe에서는 success-only가 오히려 낫다는 결과(33.4 대 28.2)에서 읽은 해석입니다. RL은 하지 않았고 seed 기반 과제는 공개하지 않았습니다 | §4.2.3 "we do not generate oracle solutions", §6 "extending this foundation with Reinforcement Learning", 2606.22883 Table 2(a) |
| 다음 ① | CLI-Universe는 Nemotron-Terminal을 taxonomy 생성 계열로 묶고 "과제별 검증 품질 보장이 약하다"고 지적합니다. OpenThoughts-Agent는 benchmark 하나만 겨냥한다고 지적합니다. RST는 같은 토큰 예산에서 skill 기반 부분집합이 TB 2를 1.5점 낮춘다고 보고합니다 | 2606.22883 §2 "offer limited guarantees on per-task verification quality", 2606.24855 Abstract, 2608.05466 §5.6 |

### CLI-Universe (arXiv 2606.22883)

| 박자 | 내용 | 원문 근거 |
|---|---|---|
| ① 문제 | 기존 합성 파이프라인은 저장소·문서·실행 trace 같은 표면 재료를 과제로 개조해 지시가 모호하고 실행 경로가 얕으며 테스트가 약합니다. 과제 수는 늘리지만 과제 품질은 늘리지 않습니다. 결함 비율 수치는 원문에 없습니다 | Abstract "retrofitting surface-level artifacts into tasks", §1 "existing pipelines scale task sources rather than task quality" |
| ② 핵심 통찰 | 학습 신호의 밀도는 과제 수가 아니라 과제마다 실제 기술 자료에 근거를 두고 실행으로 엄격히 검증했는지가 정합니다 | §1 "concentrating supervision on high-signal examples", §4.3.2 "driven by the quality of the underlying tasks and verification rather than trajectory count alone" |
| ④ 근거 | 통제 비교: Qwen3-32B에 원천별 궤적 6k씩을 학습하면 TB 2.0이 TerminalTraj 18.0, Nemotron 28.9, CLI-Universe 33.4입니다(base 3.4). 1k 과제 부분집합에서 구성 요소를 하나씩 빼면 전체 26.7이 asset 전략 제거 20.5, query rubric 제거 23.3, test rubric 제거 22.8로 내려갑니다. 성공 궤적만 6k 33.4, 전부 10k 28.2입니다 | §4.3.2 Fig. 3(c), §4.2.1 Fig. 3(a), §4.2.2 Table 2(a) |
| ⑤ 남은 한계 | 아이디어·환경·해답·테스트를 모두 LLM agent가 만들어 품질 상한이 그 모델에 묶이고, RL과 더 큰 base 모델은 시험하지 않았으며, 데이터가 6k 궤적뿐입니다 | §6 "the quality ceiling of the synthesized data is ultimately bounded by the capability of the underlying models", "contains only 6k trajectories" |
| 다음 ① | RST는 CLI-Universe를 관련 연구로만 인용하고 그 한계를 문제로 삼지 않습니다 | 2608.05466 §2 |

### Tmax (arXiv 2606.23321)

| 박자 | 내용 | 원문 근거 |
|---|---|---|
| ① 문제 | 학계의 terminal RL 연구가 적은 이유는 어려운 benchmark, 데이터 부족, 단순한 baseline recipe 부재입니다. 기존 데이터는 쉬운 과제에 몰려 Endless Terminals는 Gemini-3-Flash-Preview pass@1이 92%이고, 과제가 다 풀리거나 아예 안 풀리는 양극 분포가 됩니다 | Abstract "difficult benchmarks, a lack of data, and a lack of simple baseline recipes", §3.1 "avoiding the bi-modal distribution", Table 1, Appendix B.1 |
| ② 핵심 통찰 | RL 신호는 과제 난이도를 명시적으로 보정하고 verifier 종류를 넓히며 약한 verifier를 고쳐야 생깁니다 | §3.1 "we make an explicit effort to calibrate task difficulty", "a repair pass is much-needed to improve task validity" |
| ④ 근거 | 통제 비교: Qwen3.5-9B를 같은 recipe로 RL하면 TB Lite / TB 2.1이 base 49.4 / 20.5, 수리 전 데이터 59.8 / 27.3, 수리 후 Tmax-13k 65.6 / 29.6입니다. 같은 recipe로 13개 공개 RL 데이터를 비교한 표에서 두 지표 모두 가장 높습니다 | §5 Table 6, §4.2 Table 2 |
| ⑤ 남은 한계 | 완전 합성이라 강한 생성 모델이 있어야 하고, 대형 코드베이스 과제는 만들기 어려우며, 격리 컨테이너 비용이 학계에는 여전히 큽니다. 풀은 학습 전에 한 번 만들어 고정합니다(이 점은 원문이 아니라 AutoEnvScaling이 지적) | Appendix A "relies on the presence of a strong generator model", "likely struggles on tasks involving large-scale codebases", 2610.14163 §1 |
| 다음 ① | AutoEnvScaling은 Tmax 같은 pipeline 합성 풀이 "학습 전에 고정되어 agent가 자라도 적응하지 않는다"고 지적하고 Tmax 풀을 비교 기준으로 씁니다 | 2610.14163 §1 "These pools are fixed before training and do not adapt as the agent improves", §4.2 |

### OpenThoughts-Agent (arXiv 2606.24855, v1 블로그 2025-12-05)

| 박자 | 내용 | 원문 근거 |
|---|---|---|
| ① 문제 | 공개 agent 데이터(SWE-Smith, SERA, Nemotron-Terminal)는 benchmark 하나만 겨냥해 여러 agent 과제로 일반화하는 학습법을 알 수 없고, 공개 모델 보고서도 데이터를 두 문단으로만 설명합니다. 같은 프로젝트의 v1은 15개 생성 방식을 비교했지만 RL은 dev +2%, SWE-bench Verified +1%에 그쳤습니다 | Abstract "typically target a single benchmark", §1 DeepSeekV4 예시, 블로그 "we ablated 15 different approaches", "a small improvement on our development set of around ~2%" |
| ② 핵심 통찰 | SFT 데이터 품질은 지시(과제) 선택이 가장 크게 정하고, benchmark 최강 모델이 최고 teacher는 아닙니다 | §1 "the choice of instructions is among the most important factors", "The strongest model by benchmark performance does not necessarily make the best teacher" |
| ④ 근거 | 통제 비교: Qwen3-8B, 데이터 10K, teacher GLM-4.7-AWQ로 고정하고 과제 생성 전략만 바꾸면 TB 2.0이 0.4%에서 10.9%까지 벌어집니다(10.9%는 2위 stackexchange-superuser, 1위 swe-smith는 세 benchmark z-score 평균 기준이며 TB 2.0 6.37). teacher만 바꾸면 TB 2.0이 GLM-4.7-AWQ 8.61, GPT-5.3-Codex 3.75로 약 5점(4.86점) 낮습니다(PDF Table 6, 캡션 "~5pp"). 5턴 이상 궤적 필터는 토큰 145M으로 맞춰도 평균 +3.5pp(TB 2.0 +3.8pp)입니다. headline: Qwen3-32B 100K로 7개 benchmark 평균 44.8%(Nemotron-Terminal-32B 40.9%) | §3 Training, §3.1, §3.5, Appendix A.3, Abstract |
| ⑤ 남은 한계 | RL은 compute 때문에 8B에서만 했고, base 모델을 바꿔 보지 않았으며, 100K를 넘는 규모는 시험하지 않았습니다. rollout만 늘리면 31.6K에서 100K 사이에 정체해 과제 설명의 다양성이 병목입니다(Tezos는 고유 과제 997개) | §6 Limitations, §4 "task-description diversity is the bottleneck" |
| 다음 ① | Terminal-Universe는 OpenThoughts-Agent를 문제로 삼지 않습니다. ①은 합성 workspace가 작고 깔끔하다는 점과 섭동 과제가 복구 과제뿐이라는 점입니다 | 2609.04148 §1 |

### SETA (arXiv 2607.10891)

| 박자 | 내용 | 원문 근거 |
|---|---|---|
| ① 문제 | terminal 과제에는 SWE-bench의 PR·issue 같은 자연 근거가 없어 환경·지시·검증을 한꺼번에 합성해야 하고, 기존 합성(TermiGen, TerminalTraj, Endless Terminals)은 SFT 궤적 수집에 치우치거나 사람이 검증한 원천에 근거를 덜 둡니다. 기존 RL 합성은 난이도 제어가 없어 원천의 분포에 끌려갑니다. 비교 기준: Endless Terminals-8B 6.7%, OpenThoughts-Agent-v1-RL 4.9% | §1 "Terminal tasks lack natural grounding signals", "do not naturally come with difficulty control", §2, Table 3 |
| ② 핵심 통찰 | GRPO는 그룹 안 보상 분산이 있어야 배우므로, 사람이 검증한 실제 원천에 근거를 둔 환경을 학습 모델의 pass rate에 맞춰 계속 옮겨야 합니다 | §3.2 "useful learning requires within-group reward variance", "calibrate task difficulty to the model's capability boundary" |
| ④ 근거 | 통제 비교 없음(Synth와 Evol을 나눠 학습한 실험이 없음). headline: 4,567개 중 base에게 너무 어려운 환경을 빼고 560개를 균등 추출해 Qwen3-8B를 GRPO로 학습하면 TB 2.0이 3.1±0.6에서 10.7±1.3(8회 평균, 최고 run 12%)이 됩니다. DeepSeek-V4-Flash는 CAMEL harness에서 pass@1 40.0 → 43.0, pass@5 54 → 58입니다 | §4.1 "uniformly subsample 560 environments", §4.2 Table 3 |
| ⑤ 남은 한계 | 두 모델군에서만 확인했고 terminal 밖으로 넓히지 못했습니다. oracle 해답과 테스트를 같은 agent가 만들어 지시에 없는 관례를 함께 가정하면 no-op·oracle 검증이 잡지 못하며, 모든 rollout이 실패한 과제를 judge가 따로 감사해 약 2%(94개)를 설계 결함으로 버렸습니다 | §5 "do not yet establish behavior across a broader sweep", §3.1 "the oracle solution and the test suite are generated by the same agent and can therefore silently share the same unstated assumptions" |
| 다음 ① | 계보도에서 SETA 뒤 노드는 없습니다. 같은 작성자 오류는 Terminal-Universe 한계 절과 2026 후보 Recursive Task Evolution(verifier 작성자 분리, 조사 파일 근거)이 이어받습니다 | 2609.04148 §7, research/05-terminal.md "2026 최신 후보" |

### RST (arXiv 2608.05466)

| 박자 | 내용 | 원문 근거 |
|---|---|---|
| ① 문제 | 장기 terminal 과제는 사람이 쓰면 과제당 수백~수천 달러가 들고, LLM이 직접 생성하면 지시·환경·해답·verifier가 서로 어긋납니다. 지시를 먼저 만드는 방식의 검증 통과율은 41.8%입니다 | Abstract "direct LLM generation often produces inconsistent instructions, environments, solutions, and verifiers", §1 "ranging from hundreds to thousands of dollars per task", §5.1 Table 3 |
| ② 핵심 통찰 | 실행되는 참조 해답과 환경을 먼저 만들고 verifier·지시를 그 동작에 맞추는 solution-first와, 검증된 과제를 다음 seed로 쓰는 재귀를 합치면 정합성을 유지한 채 과제가 길어집니다 | §5.1 "produces tasks whose verifiers, instructions, and solutions remain internally consistent" |
| ④ 근거 | 통제 비교: 같은 생성 모델·연산자·검증 예산에서 3라운드 검증 통과율이 instruction-first 비재귀 41.8%, solution-first 재귀 74.1%입니다. Qwen3.5-27B를 assistant-loss 토큰 36,363,275개로 맞춰 SFT하면 TB 2가 base 41.20, RST 46.82, 가장 좋은 공개 데이터 LiteCoder 42.70이고 Nemotron-Terminal skill 부분집합은 base보다 1.5점 낮습니다. headline: agentic PPO로 TB 2 49.44%(base 41.20, 상대 +20.0%) | §5.1 Table 3, §5.6 Table 5, §5.7 Table 6 |
| ⑤ 남은 한계 | 원문에 한계 절은 없습니다. 결론은 유사도가 높은 꼬리가 있어 규모를 더 키울 때 중복 제거가 필요하다고 적고, DeepSeek-V4-Pro가 세 benchmark 모두에서 여전히 앞선다고 적습니다. RL 중 평균 verifier 보상은 약 0.11에서 0.14로 낮게 오릅니다. 상대 이득을 초록은 20.0%, 결론은 11.82%로 다르게 적습니다 | §6 "the high-similarity tail motivates targeted deduplication", §5.7 "substantial performance headroom remains", Fig. 24, Abstract와 §6 |
| 다음 ① | 계보도에서 RST 뒤 노드는 없습니다 | |

### Terminal-Universe (arXiv 2609.04148)

| 박자 | 내용 | 원문 근거 |
|---|---|---|
| ① 문제 | agent 궤적은 대량으로 쌓였지만 실행 가능한 환경은 부족합니다. 기존 환경 확장은 저장소 이력(SWE-Gym), 섭동(CLI-Gym, 모든 과제가 복구 과제), 과제 조건 합성(Endless Terminals, Tmax, CLI-Universe, 작고 깔끔한 workspace)에 머뭅니다. 결함 수치는 원문에 없습니다 | Abstract, §1 "every task is a repair task", "tends to produce small and tidy workspaces rather than real code" |
| ② 핵심 통찰 | 궤적은 한 번 고정된 시연이지만 환경은 여러 검증 가능한 과제로 재질의되므로, 확장할 대상은 환경이고 궤적의 도구 호출 기록이 그 환경을 복원할 정보를 이미 담고 있습니다 | Abstract "whereas a trajectory is a single frozen demonstration", §1 "For post-training, the environment is therefore the resource worth scaling" |
| ④ 근거 | 통제 비교: Qwen3.5-27B를 같은 35.8k 과제로 SFT하면 TB 2.1(Terminus2-XML)이 base 46.2, 원본 궤적 40.3, 복원 환경에서 teacher가 다시 푼 Intent Recovery 52.9입니다(Claude Code harness 47.8 / 33.0 / 51.3). 다시 푼 쪽은 원래 agent가 아니라 Qwen3.7-Max teacher를 써서 teacher 차이가 섞여 있습니다. verifier 필터는 Cross-WS에서 53.2 → 55.4입니다. headline: 전체 혼합 32.0k로 TB 2.1 58.1(+11.9) | §6.1 Table 4, §3.3 각주 1, §6.3 Table 6, Table 3 |
| ⑤ 남은 한계 | 모든 workspace에 범용 Ubuntu 24.04 컨테이너를 써서 특수 의존성 과제의 충실도가 낮고, 복원 분포는 원천 궤적의 분포에 묶입니다. 한 teacher가 과제·해답·verifier를 모두 만들어 해답의 오류를 같은 teacher의 테스트가 놓칠 수 있다고 원문이 직접 밝힙니다 | §7 Limitations "a single teacher generates tasks, solutions, and verifiers", "errors it makes in solutions may also be missed by its tests" |
| 다음 ① | 계보도에서 Terminal-Universe 뒤 노드는 없습니다. 2026 후보 Recursive Task Evolution이 환경 빌더와 verifier 작성자를 분리합니다(조사 파일 근거, 원문 대조는 이번 범위 밖) | research/05-terminal.md "2026 최신 후보" |

### AutoEnvScaling (arXiv 2610.14163)

| 박자 | 내용 | 원문 근거 |
|---|---|---|
| ① 문제 | RL 환경은 대부분 연구자가 설계해 공급 속도가 연구자 작업 속도에 묶이고, 에이전트가 배우고 나면 가치를 잃습니다. pipeline 합성 풀(Tmax 등)은 학습 전에 고정되어 적응하지 않고, 피드백 방식(RST 등)은 피드백 쓰는 법을 사람이 정합니다. prompt만으로 생성하면 유효 환경 비율이 DeepSeek-V4-Flash 3.5%에 그칩니다 | Abstract "their supply grows only as fast as researchers can work", §1 "These pools are fixed before training", Table 2 |
| ② 핵심 통찰 | 환경을 짓는 일도 코드 작성·디버깅이라 terminal 과제이므로, agent가 sandbox 안에서 solver rollout을 읽고 빌드·테스트하게 하면 유효 환경이 늘고 학습자에 맞는 curriculum이 됩니다 | §1 "building an environment means writing and debugging code, the same work terminal agents are trained to do" |
| ④ 근거 | 통제 비교: 같은 proposer로 Tmax 풀을 다시 만들어 같은 학습 step으로 비교하면 TB 2.1이 Qwen3.5-9B 27.2 → 33.5(GPT-5.6-sol), 29.2 → 36.6(Claude Opus 5), Qwen3.5-35B-A3B 34.6 → 38.9, 35.5 → 39.3입니다. proposer에서 solver 궤적을 빼면 35.3 / 32.6으로 떨어집니다. 생성 단계에서는 유효 환경 비율이 8개 모델 모두 prompt보다 높고(DeepSeek-V4-Flash 3.5% → 89.0%), 유효 환경당 비용은 6개 모델에서 내려가지만 Claude Opus 5(1.6배)와 GPT-6-astra(1.5배)에서는 오릅니다 | §4.2 Table 3, §4.1 Table 2 |
| ⑤ 남은 한계 | 검증을 통과해도 환경이 맞다는 보장이 없습니다. reference·no-op 검사는 agent 행동의 일부만 덮어 생성된 테스트가 틀린 해답을 통과시키거나 맞는 해답을 거부할 수 있습니다. TB 4.0은 1.6 → 3.2로 여전히 낮고, 다른 도메인의 학습 이득과 더 긴 학습에서의 지속 여부는 보이지 않았습니다 | Appendix A.1 "Passing validation does not guarantee that an environment is correct", "generated tests can still miss incorrect solutions or reject valid ones" |
| 다음 ① | 계보도에서 AutoEnvScaling 뒤 노드는 없습니다. 2026 후보 Environment Evolution이 on-policy rollout 의존을 겨냥합니다(조사 파일 근거) | research/05-terminal.md "2026 최신 후보" |

## 3. 연결 진단

현재 계보도(7장, `deck.src.js` 208~210줄)의 화살표는 8개입니다. 이 중 3개는 출발 노드가 핵심 논문이 아닌 선행 공개(OpenThoughts-Agent v1, Nemotron 3 Nano)입니다. 판정은 뒤 논문의 원문 ①이 앞 노드의 ⑤를 이어받는지로 했습니다. 연결 3개, 끊김 5개입니다. CLI-Gym에서 나가는 화살표는 없지만 원문으로는 하나가 필요합니다.

| # | 화살표 | 판정 | 뒤 논문 ①의 실제 출처 | 제안 라벨(남은 한계) |
|---|---|---|---|---|
| 1 | OpenThoughts-Agent v1 → OpenThoughts-Agent | 끊김 | 다른 데이터: OpenThoughts-Agent ①은 SWE-Smith·SERA·Nemotron-Terminal이 benchmark 하나만 겨냥한다는 점입니다. v1과는 같은 프로젝트의 후속이라는 관계뿐입니다 | 화살표를 Nemotron-Terminal → OpenThoughts-Agent로 옮기고 "benchmark 하나만 겨냥(TB 2.0)". v1과의 관계는 OpenThoughts-Agent 변화 장 왼쪽 상자에 둡니다 |
| 2 | OpenThoughts-Agent v1 → SETA | 끊김 | 다른 갈래: SETA는 v1을 표 3의 비교 기준(4.9%)으로만 씁니다. ①은 Endless Terminals 등 LLM 합성이 실제 근거가 약하고 난이도 제어가 없다는 점입니다. NL2Bash는 원천 중 하나로 다시 쓸 뿐입니다 | 화살표를 Endless Terminals → SETA로 옮기고 "처음부터 LLM 합성 · 실제 근거 약함" |
| 3 | Nemotron 3 Nano → Nemotron-Terminal | 끊김 | 외부 사건: 최상위 terminal agent의 데이터 전략이 비공개라는 상황입니다. Nemotron-Terminal 원문은 Nemotron 3 Nano를 인용하지 않습니다 | 화살표는 같은 NVIDIA 계열이라 남기되 "①은 외부: 최상위 데이터 전략 비공개 · Nano를 인용하지 않음" |
| 4 | Endless Terminals → Tmax | 연결 | Tmax가 Endless Terminals를 직접 지목합니다("too easy for modern models", pass@1 92%). Endless Terminals ⑤(o3 필터가 만든 난이도 상한, 경시형 과제)와 같은 방향입니다 | "과제가 쉬움: Gemini-3-Flash pass@1 92%" |
| 5 | Nemotron-Terminal → CLI-Universe | 연결 | CLI-Universe가 Nemotron-Terminal을 taxonomy 생성 계열로 묶고 과제별 검증 품질 보장이 약하다고 지적합니다. Nemotron-Terminal ⑤(oracle 해답 없는 합성 테스트)와 이어집니다 | "oracle 없는 합성 테스트 · 과제별 검증 보장 약함" |
| 6 | Tmax → AutoEnvScaling | 연결 | AutoEnvScaling이 Tmax를 인용해 pipeline 풀이 학습 전에 고정된다고 지적하고 Tmax 풀을 기준선으로 다시 만듭니다 | "풀이 학습 전에 고정돼 학습자를 따라가지 못함" |
| 7 | OpenThoughts-Agent → Terminal-Universe | 끊김 | 다른 갈래: Terminal-Universe ①은 섭동 방식(CLI-Gym)은 복구 과제뿐이고 과제 조건 합성(Endless Terminals, Tmax, CLI-Universe)은 workspace가 작고 깔끔하다는 점입니다. OpenThoughts-Agent는 ①에 등장하지 않습니다 | 화살표를 CLI-Gym → Terminal-Universe로 옮기고 "모든 과제가 복구 과제 · 원천 저장소에 묶임". 합성 갈래 쪽 출처는 라벨에 "합성 workspace는 작고 깔끔함"으로 덧붙입니다 |
| 8 | CLI-Universe → RST | 끊김 | 통념: LLM이 직접 생성하면 네 산출물이 어긋나고 사람이 쓴 장기 과제는 비싸다는 일반 관찰입니다. RST는 CLI-Universe를 관련 연구로만 인용합니다 | "①은 통념: 직접 생성은 네 산출물이 어긋남 · 사람 장기 과제는 과제당 수백~수천 달러" |

끊긴 화살표의 처리는 두 가지입니다. 1·2·7번은 원문이 가리키는 앞 노드로 화살표를 옮기면 연결이 됩니다(Nemotron-Terminal ⑤ → OpenThoughts-Agent ①, Endless Terminals ⑤ → SETA ①, CLI-Gym ⑤ → Terminal-Universe ①). 3·8번은 옮길 앞 노드가 없으므로 라벨에 출처(외부 사건, 통념)를 밝힙니다. RST의 instruction-first 기준선이 Endless Terminals의 생성 순서(설명 → 컨테이너 → 테스트)와 같다는 점은 원문이 아니라 이 진단의 해석이므로 화살표 근거로 쓰지 않습니다.

옮긴 뒤 계보도는 세 출발점이 모두 다음 갈래로 이어지는 모양이 됩니다. Endless Terminals는 Tmax와 SETA로, Nemotron-Terminal은 CLI-Universe와 OpenThoughts-Agent로, CLI-Gym은 Terminal-Universe로 갑니다. 지금은 CLI-Gym이 고립되어 있고 OpenThoughts-Agent v1이 두 화살표를 내보내지만, 원문 인용 관계는 앞의 모양과 맞습니다.

## 4. 통념을 뒤집은 논문

### Nemotron-Terminal: 단독 장 추천(CLI-Universe 대조 포함)

- 통념: SFT 궤적은 테스트를 통과한 성공 궤적만 남겨야 합니다(rejection sampling 관행).
- 반례와 조건: Qwen3-8B를 합성 과제 궤적으로 SFT하면 TB 2.0이 필터 없음 12.4%, success-only 5.06%입니다(2602.21193 §5.4 Table 7, "No filtering yields significantly better performance"). 원문 설명은 두 가지입니다. 엄격한 필터가 데이터의 절반 넘게 버리고, 실패 궤적이 오류 상태와 복구 패턴을 보여 준다는 것입니다.
- 단서: 샘플 수가 264,207개 대 83,448개로 약 3배 달라 통제가 아닙니다. 반대 방향 결과도 있습니다. CLI-Universe는 참조 해답과 strict F2P로 검증한 테스트에서 성공 6k가 전부 10k보다 5.2점 높습니다(2606.22883 Table 2(a), 33.4 대 28.2). CLI-Gym은 SWE 사전학습 여부에 따라 방향이 바뀝니다(2602.10999 Table 5). 그래서 이 장은 "테스트를 믿을 수 있는가"가 필터의 득실을 가른다는 대조로 씁니다. "oracle이 없어 테스트가 틀릴 수 있다"는 원문 문장이 아니라 §4.2.3과 CLI-Universe 대조에서 읽은 해석임을 화면에 밝힙니다.
- 현재 deck은 16장에 막대만 있고, 해설은 "대조 실험으로 고르라"뿐입니다. 16장을 단독 장으로 바꾸고 18장의 CLI-Universe 쪽 숫자를 같은 장에 대조로 둡니다.
- 제안 제목: "통념: 성공 궤적만 SFT → Nemotron-Terminal: oracle 없는 합성 테스트에서는 무필터 12.4%, 성공만 5.06% (단 F2P 검증 테스트의 CLI-Universe는 반대)"

### OpenThoughts-Agent: 단독 장 추천

- 통념: benchmark 점수가 가장 높은 모델을 teacher로 쓰면 가장 좋은 SFT 데이터가 나옵니다.
- 반례와 조건: Qwen3-8B, 같은 과제 혼합 10K에서 teacher만 바꾸면 TB 2.0 최고 모델 GPT-5.3-Codex가 GLM-4.7-AWQ보다 "roughly 5%" 낮고, Kimi K2.5보다 오래되고 TB 점수가 낮은 GLM 4.7이 최고 teacher입니다(2606.24855 §3.5). 같은 프로젝트 v1 블로그(2025-12)도 GPT 계열 teacher는 나아지지 않았고 GLM-4.6이 거의 2배였다고 먼저 보고했습니다.
- 단서: teacher 비교 표(PDF Table 6)에서 "약 5%"는 pp입니다(8.61 대 3.75). 순위는 세 benchmark 정규화 평균 기준이고 원평균은 Kimi K2.5(18.59)가 GLM 4.7(18.16)보다 조금 높습니다. 조사 파일의 Terminal-Lego(2606.03461) 독립 재현은 이번에 원문으로 대조하지 않았으므로 각주에서만 언급합니다.
- 현재 deck은 22장 제목이 이 통념 문장이지만 구축 장 안에 섞여 있습니다. 단독 장으로 옮기고 22장은 과제 원천 선택(TB 2.0 0.4% ~ 10.9%)을 ④로 씁니다.
- 제안 제목: "통념: TB 최고 모델이 최고 teacher → OpenThoughts-Agent: 같은 10K 과제에서 GPT-5.3-Codex는 GLM-4.7-AWQ보다 TB 2.0이 약 5% 낮다"

### Terminal-Universe: 단서를 붙여 단독 장 추천

- 통념: 이미 쌓인 공개 agent 궤적은 그대로 SFT 데이터로 쓰면 도움이 됩니다.
- 반례와 조건: Qwen3.5-27B에 원본 궤적 35.8k를 SFT하면 TB 2.1이 base보다 낮습니다(Terminus2-XML 46.2 → 40.3, Claude Code 47.8 → 33.0). 같은 35.8k 과제를 복원 환경에서 다시 풀린 궤적으로 학습하면 52.9 / 51.3입니다(2609.04148 §6.1 Table 4).
- 단서: 다시 푼 궤적은 Qwen3.7-Max teacher가 만들었으므로 "궤적 대 환경"이 아니라 "원래 agent의 궤적 대 더 강한 teacher의 궤적"이 섞인 비교입니다. 원문 해석도 "regenerating demonstrations under a consistent teacher policy"입니다. 원본 궤적이 base보다 낮다는 사실 자체는 두 harness에서 같은 방향입니다.
- 현재 deck은 28장에서 원본 궤적 40.3과 전체 혼합 58.1을 한 막대 그림에 둡니다. 단독 장은 Table 4 세 막대(46.2 / 40.3 / 52.9)만 쓰고, 58.1은 구축 장의 headline으로 분리합니다.
- 제안 제목: "통념: 쌓인 궤적은 그대로 SFT 재료 → Terminal-Universe: 같은 35.8k 과제에서 원본 궤적 SFT는 base 46.2보다 낮은 40.3"

### 후보에서 뺀 것

- Endless Terminals의 "dev 점수와 benchmark 전이가 어긋남"은 통념의 반례가 아닙니다. 원문은 같은 수치를 "substantial gains", "Gains transfer"로 보고하고, 가장 강한 시작점(Qwen3-8B-openthinker-sft)은 1.1 → 6.7입니다. Tmax가 같은 recipe로 Endless Terminals 데이터를 RL하면 TB 2.1이 20.5 → 28.4로 올라 전이가 학습 recipe에 달려 있음을 보입니다(2606.23321 Table 2). 단독 장 대신 11장 제목과 해설을 고칩니다.
- Tmax의 "Qwen 3.5에는 기존 SFT 데이터가 최대 10점 손해"(§5)는 통념(SFT warm-start) 반례 성격이 있지만 본문에 표 수치가 없고 부록 G.2를 이번에 대조하지 않았습니다.
- OpenThoughts-Agent의 "과제 설명 보강은 모두 실패"(§3.3)와 "Top-16 원천 혼합은 모든 benchmark에서 손해"(§4 Table 2)는 ⑤ 또는 ④ 보조로만 씁니다.

## 5. 수정 계획

모든 장에 공통으로 적용할 변경은 세 가지입니다. ④의 조건(모델, 데이터 규모, 비교 대상)을 각주에서 화면 본문으로 올리고, 원문에 통제 비교가 없는 Endless Terminals와 SETA는 화면에 "통제 비교 없음"을 씁니다. 구축 장 제목을 "막힌 점 → 바꾼 것 → 통제 비교 결과" 꼴로 바꿉니다. 아래 표의 "추가할 장"은 논문당 2~3장 범위 안입니다.

| 논문 | 고칠 장 | 추가할 장 | 바꿀 제목(구축 장 또는 단독 장) | 장 수 |
|---|---|---|---|---|
| Endless Terminals | 10장: ①에 "benchmark는 많아야 수백 과제 · NL2Bash RL은 TB 2.0 이득 없음"을 넣고 ②(환경이 병목, 환경을 늘리면 vanilla PPO로도 됨) 한 줄 추가. 11장: "통제 비교 없음" 표기, 세 모델 headline(Qwen3-8B-openthinker-sft 1.1 → 6.7 포함)과 조건을 본문으로, ⑤를 원문 한계(o3 pass@16 필터의 난이도 상한, 경시형 과제)와 Tmax가 잰 pass@1 92%로 교체. 해설 "전이 보장 안 됨"은 삭제하고 Tmax 같은 recipe 결과(20.5 → 28.4)를 각주로 | 없음 | "평가용 과제는 수백 개뿐이라 → 과제·컨테이너·테스트를 자동 생성했더니 → PPO만으로 TB 2.0 1.1%가 6.7%로(통제 비교 없음)" | 2 → 2 |
| CLI-Gym | 12장: ①에 "환경 중심 과제는 사람이 쓴 89개뿐, LLM은 TB 40% 미만 대 SWE-bench 70% 이상", ②(Dockerfile = 행동 열, 거꾸로 되돌리면 환경 이력). 13장: Tmax 두 막대를 원문 표 4 막대(10.3 / 22.1 / 32.4 / 38.9, Qwen3-32B, TB 1.0, 궤적 291개)로 교체하고, ⑤(복구 과제뿐 · SWE 편중 · Tmax RL에서 후반 붕괴) 추가. Tmax 비교는 13개 중 순위(TB Lite 5위, TB 2.1 9위)와 함께 각주로 | 없음 | "환경 중심 과제는 사람이 쓴 89개뿐이라 → 건강한 환경을 거꾸로 망가뜨렸더니 → 궤적 291개로 Qwen3-32B TB 1.0이 10.3에서 32.4로" | 2 → 2 |
| Nemotron-Terminal | 14장: ①을 원문 동기(최상위 데이터 전략 비공개, adapter가 원천 구조 가정을 물려받음)로 교체하고 ②(adapter로 넓게, 합성으로 세밀하게) 추가. 15장: ④에 표 5 원천 결합(adapter 합산 9.66 대 개별 5.39~7.02)과 headline 조건, ⑤(oracle 없는 합성 테스트, RL 미적용, seed 기반 미공개) 추가. 16장: 통념 단독 장으로 바꾸고 CLI-Universe Table 2(a)를 대조로 | 없음(16장을 통념 장으로 전환) | 단독 장: "통념: 성공 궤적만 SFT → Nemotron-Terminal: oracle 없는 합성 테스트에서는 무필터 12.4%, 성공만 5.06% (단 F2P 검증 테스트의 CLI-Universe는 반대)" / 구축 장: "최상위 데이터 전략이 비공개라 → 기존 데이터 변환과 skill 합성을 섞었더니 → 원천을 합칠수록 높고 32B TB 2.0 3.4%가 27.4%로" | 3 → 3 |
| CLI-Universe | 17장: ②(과제 수보다 과제별 근거와 검증이 신호 밀도를 정함) 추가. 18장: ④를 Fig. 3(c) 같은 6k 비교(18.0 / 28.9 / 33.4, Qwen3-32B)와 구성 요소 제거(26.7 → 20.5~23.3)로, ⑤(품질 상한이 LLM에 묶임, RL 미시험, 6k뿐) 추가 | 없음 | "표면 산출물 개조로 테스트가 약해 → 근거화와 strict F2P로 후보 2/3를 버렸더니 → 같은 6k 궤적에서 Nemotron 28.9, CLI-Universe 33.4" | 2 → 2 |
| Tmax | 19장: ①에 Endless Terminals pass@1 92%와 양극 분포를 넣고, 왼쪽 상자의 "난이도를 생성 모델에 맡김"을 "complexity를 샘플링하지만 파일 조작 위주라 쉬움"으로 정정, ②(명시적 난이도 보정과 verifier 수리) 추가. 20장: ⑤(강한 생성 모델 필요, 대형 코드베이스 약함, 풀은 고정) 추가, TB 2.1 수치(27.3 → 29.6)를 TB Lite 옆에 | 없음 | "Endless Terminals 과제는 pass@1 92%로 쉬워 → 난이도 축과 verifier를 넓히고 약한 verifier를 고쳤더니 → 같은 9B RL에서 TB Lite 59.8이 65.6으로" | 2 → 2 |
| OpenThoughts-Agent | 21장: ①을 원문(공개 데이터는 benchmark 하나만 겨냥)으로 교체하고, 왼쪽 v1 상자의 "원천을 정한 근거가 없음"을 "15개 방식 ablation · RL은 dev +2%"로, "블로그 다른 곳은 약 10,000개"를 삭제(원천별 ablation 데이터 크기였음). ②(지시 선택이 가장 중요) 추가. 22장: ④를 과제 생성 전략 범위(TB 2.0 0.4% ~ 10.9%, Qwen3-8B 10K)와 5턴 필터의 토큰 맞춤 비교(+3.5pp)로, ⑤(RL 8B뿐, base 미ablate, 과제 설명 다양성 병목) 추가. teacher 문단은 단독 장으로 이동 | 통념 단독 장 1개(teacher) | 단독 장: "통념: TB 최고 모델이 최고 teacher → OpenThoughts-Agent: 같은 10K 과제에서 GPT-5.3-Codex는 GLM-4.7-AWQ보다 TB 2.0이 약 5% 낮다" / 구축 장: "공개 데이터는 benchmark 하나만 겨냥해 → 95개 과제 원천을 같은 조건에서 비교했더니 → 원천만 바꿔도 TB 2.0이 0.4%에서 10.9%까지" | 2 → 3 |
| SETA | 23장: ①을 원문(자연 근거 감독 없음, 기존 합성은 근거 약함, 난이도 제어 없음)으로 보강하고 ②(GRPO는 그룹 안 보상 분산이 필요) 추가. 24장: "통제 비교 없음" 표기, 학습 조건(4,567개 중 560개 추출, 8회 평균 3.1 → 10.7)을 본문으로, ⑤(oracle과 테스트를 같은 agent가 만들어 가정을 공유, judge가 2% 설계 결함 제거, 두 모델군뿐) 추가 | 없음 | "실제 근거 있는 감독이 없어 → Q&A를 환경으로 바꾸고 pass rate로 난이도를 옮겼더니 → 560개 환경 GRPO로 Qwen3-8B TB 2.0 3.1%가 10.7%로(통제 비교 없음)" | 2 → 2 |
| RST | 25장: ①에 instruction-first 검증 통과율 41.8%, ②(solution-first + 재귀) 추가. 26장: ④를 표 3(41.8 → 74.1)과 표 5 토큰 맞춤 SFT(46.82 대 LiteCoder 42.70, base 41.20)로, 각주 "base 미보고"를 "base 41.20"으로 정정, ⑤(중복 꼬리, V4-Pro가 여전히 앞섬) 추가 | 없음 | "직접 생성은 네 산출물이 어긋나 → 해답을 먼저 늘리고 verifier·지시를 맞춰 재귀했더니 → 같은 토큰 SFT에서 TB 2 46.82, 공개 데이터 최고 42.70" | 2 → 2 |
| Terminal-Universe | 27장: ①에 섭동은 복구 과제뿐 · 합성 workspace는 작고 깔끔하다는 원문 비교를 넣습니다(②는 유지). 28장: 막대를 headline(전체 혼합 32.0k, 46.2 → 58.1)만 남기고, ⑤(한 teacher가 과제·해답·verifier를 모두 만들어 해답 오류를 테스트가 놓칠 수 있음, 범용 Ubuntu 컨테이너, 원천 분포에 묶임) 추가 | 통념 단독 장 1개(Table 4 세 막대, teacher 교란 단서 포함) | 단독 장: "통념: 쌓인 궤적은 그대로 SFT 재료 → Terminal-Universe: 같은 35.8k 과제에서 원본 궤적 SFT는 base 46.2보다 낮은 40.3" / 구축 장: "합성 workspace는 작고 깔끔해 → 궤적을 되감아 실제 workspace를 복원하고 새 과제를 냈더니 → Qwen3.5-27B TB 2.1이 46.2에서 58.1로" | 2 → 3 |
| AutoEnvScaling | 29장: ②를 화살표 문구에서 본문 한 문장(환경 설계도 코드 작성·디버깅이라 terminal 과제)으로 올립니다. 30장: ④에 표 3(같은 proposer로 만든 Tmax 풀 대비 +4.3 ~ +7.4, solver 궤적 제거 시 하락)을 넣고, 25배와 75%에는 "DeepSeek-V4-Flash 기준 · 강한 두 모델은 비용 상승" 조건을 붙이며, ⑤(검증 통과가 정답 보장이 아님, TB 4.0 3.2) 추가 | 없음 | "Tmax 풀은 학습 전에 고정돼 → proposer agent가 solver rollout을 보고 환경을 지었더니 → 같은 proposer·step에서 35B TB 2.1이 Tmax 34.6 대비 38.9" | 2 → 2 |
| 계보도(7장) | 화살표 1·2·7번을 Nemotron-Terminal → OpenThoughts-Agent, Endless Terminals → SETA, CLI-Gym → Terminal-Universe로 옮기고, 8개 화살표 모두에 3절의 라벨을 붙입니다. 출처가 외부 사건·통념인 화살표(3·8번)는 라벨에 출처를 씁니다. 해설 "화살표는 앞 데이터의 한계를 이어받은 방향"은 라벨이 생기면 삭제합니다 | 없음 | 그대로 | 1 → 1 |

예상 장 수는 37장에서 39장입니다(OpenThoughts-Agent teacher, Terminal-Universe 통념 단독 장 +2). Nemotron-Terminal 통념 장은 기존 16장을 바꾸므로 장 수가 늘지 않습니다. 논문 장은 21장에서 23장이 됩니다.

수정 전에 확인할 사실은 네 가지였고, 2026-12-22에 모두 원문으로 확인했습니다(각 항목 끝의 "확인:").

- OpenThoughts-Agent teacher 표: arXiv HTML 본문에 표 수치가 없습니다. PDF에서 GPT-5.3-Codex와 GLM-4.7-AWQ의 TB 2.0 값을 확인해 "약 5%"가 상대값인지 pp인지 정합니다. 확인: Table 6에서 8.61 대 3.75, pp입니다.
- Tmax 부록 G.1·G.2: 20장 각주의 "SFT 16.5K는 Qwen3-8B에만 사용"과 §5의 "Qwen 3.5에는 기존 SFT가 최대 10점 손해"의 표 수치를 확인합니다. 확인: G.1은 16.5K 궤적(성공 8K)을 Qwen3-8B SFT에 쓴다고 적고, G.2에서 Qwen 3.5 9B TB Lite가 41.9 → TMax SFT 35.5 → large SFT 31.3입니다.
- RST 상대 이득: 초록·표 6은 +20.0%, 결론은 11.82%입니다. 화면에는 절대값(41.20 → 49.44)만 씁니다. 확인: 결론 문장이 11.82%로 적고, 표 값으로는 20.0%입니다.
- 조사 파일 정정 두 건: Terminal-Universe의 단일 teacher 한계는 vault 노트가 아니라 원문 §7 Limitations가 밝힌 것이고, OpenThoughts-Agent의 "5턴 이상 필터 +3.5pp"는 부록 A.3에서 확인했습니다(토큰 145M 맞춤, 평균 +3.5pp, TB 2.0 +3.8pp). SETA의 Synth 3,255는 원문 §1 "3,255 synthesized + 1,312 evolved"로 맞습니다.

## References

- [1] Endless Terminals: Scaling RL Environments for Terminal Agents, arXiv:2601.16443, https://arxiv.org/html/2601.16443v3
- [2] CLI-Gym: Scalable CLI Task Generation via Agentic Environment Inversion, arXiv:2602.10999, https://arxiv.org/html/2602.10999
- [3] On Data Engineering for Scaling LLM Terminal Capabilities, arXiv:2602.21193, https://arxiv.org/html/2602.21193
- [4] CLI-Universe: Towards Verifiable Task Synthesis Engine for Terminal Agents, arXiv:2606.22883, https://arxiv.org/html/2606.22883
- [5] Tmax: A simple recipe for terminal agents, arXiv:2606.23321, https://arxiv.org/html/2606.23321
- [6] OpenThoughts-Agent: Data Recipes for Agentic Models, arXiv:2606.24855, https://arxiv.org/html/2606.24855v1
- [7] OpenThoughts-Agent v1 블로그(2025-12-05), https://www.openthoughts.ai/blog/agent
- [8] SETA: Scaling Environments for Terminal Agents, arXiv:2607.10891, https://arxiv.org/html/2607.10891
- [9] Recursive Synthesis for Long-Horizon Terminal Tasks, arXiv:2608.05466, https://arxiv.org/html/2608.05466
- [10] Terminal-Universe: Turning Agent Trajectories into Scalable Terminal Environments, arXiv:2609.04148, https://arxiv.org/html/2609.04148v1
- [11] AutoEnvScaling: Automating the Data Flywheel with Terminal Agents, arXiv:2610.14163, https://arxiv.org/html/2610.14163
- [12] 조사 파일: [research/05-terminal.md](../../research/05-terminal.md)
- [13] 시리즈 공통 원칙: [PRINCIPLES.md](../PRINCIPLES.md) "논문 서사" 절
