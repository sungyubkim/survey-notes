# Terminal / CLI agent post-training 데이터 조사

## 결론

Terminal agent 데이터는 2025년 말에 시작해 2026년에 본격화된 분야입니다. 2025년 12월에 첫 공개 terminal 학습 데이터(OpenThoughts-Agent v1 [23])와 공개 recipe(Nemotron 3 Nano [20])가 나왔고, 평가용 Terminal-Bench 2.0(89개 과제 [1])이 기준점이 된 뒤 2026년 1~2월에 LLM이 과제·컨테이너·테스트를 스스로 만드는 완전 자동 파이프라인(Endless Terminals [2]), 건강한 환경을 거꾸로 망가뜨려 과제를 만드는 environment inversion(CLI-Gym [32]), 기존 수학·코드·SWE 데이터를 terminal 과제로 바꾸는 대규모 SFT corpus(Nemotron-Terminal [3])가 출발점을 놓았습니다. 상반기에는 taxonomy 기반 합성에 실행 검증을 엄격하게 붙이는 방식(CLI-Universe [4], Tmax [5], SETA [7])과 "어떤 과제 원천이 좋은가"를 대조 실험으로 고르는 recipe 연구(OpenThoughts-Agent [6])가 경쟁했습니다. 하반기에는 정적 과제 풀에서 벗어나 과제를 재귀적으로 길게 만들거나(RST [8]), 이미 쌓인 궤적에서 환경을 역복원하거나(Terminal-Universe [9]), 학습 중인 solver를 보고 환경을 계속 새로 짓는 방향(AutoEnvScaling [10])으로 옮겨 갔습니다. 2026년 12월 현재 표준은 "Harbor/Terminal-Bench 형식 Docker 과제 + no-op·oracle 실행 검증 + 학습자 pass rate 기반 난이도 보정"이며, 경쟁 초점은 검증기의 강도(약한 verifier 수리 [5], hackable 환경 탐지 [17])와 과제 길이입니다.

## 범위

- 넣는 것: 컨테이너 안 shell에서 명령을 실행해 파일·로그·서비스·데이터 처리·빌드·스크립팅 같은 일반 작업을 끝내는 과제의 학습 데이터와 RL 환경입니다. 과제가 "Docker 환경 + 자연어 지시 + 과제마다 작성된 검증 스크립트(보통 pytest)"로 이루어지는 Terminal-Bench/Harbor 형식을 기준으로 삼습니다.
- 빼는 것: Terminal-Bench 계열 benchmark 자체(동기 근거로만 언급), harness·scaffold 설계가 주 기여인 논문(StateM 등 inference 쪽), reward hacking 측정만 하는 평가 논문입니다.
- 04 SWE deck과의 경계: **기존 저장소의 코드 변경으로 끝나고 그 저장소 테스트로 판정되면 04, 임의 shell 작업이고 과제별 검증 스크립트로 판정되면 05**입니다. SWE 과제를 Terminus 같은 terminal harness로 풀게 해 terminal 궤적으로 바꾼 데이터(Nemotron-Terminal의 SWE adapter, OpenThoughts-Agent의 swe-smith 원천)는 학습 형식이 terminal이므로 05에서 다룹니다. 06 tool use deck과는 도구가 bash 하나인지(05) 구조화된 함수 호출 API인지(06)로 나눕니다.
- 2025년 이전(선사): 다단계 terminal agent 학습 데이터의 전환점은 없었습니다. NL2Bash(1802.08979)는 영어 설명과 Bash 한 줄을 짝지은 semantic parsing 데이터이고 [26], InterCode(2306.14898)는 NL2Bash를 Docker 기반 RL 환경으로 감쌌지만 benchmark·testbed로 나왔습니다 [27]. AgentTuning의 AgentInstruct(2310.12823)에 OS 상호작용 궤적이 있지만 195개뿐이고 [28], CodeActInstruct(2402.01030, 7k)는 Python 실행 행동이 중심입니다 [29]. 2025년 상반기의 변화는 평가였습니다. Terminal-Bench가 2025년 5월(공식 발표 5월 19일)에 공개된 뒤 Kimi K2와 GLM-4.5 보고서가 점수를 냈지만 terminal 전용 학습 데이터 절은 없습니다 [30][31]. 첫 공개 데이터와 recipe는 2025년 12월의 OpenThoughts-Agent v1과 Nemotron 3 Nano이며 [23][20], 이때 NL2Bash가 원천으로 재발견되어 OpenThoughts-Agent v1과 SETA에서 다시 쓰입니다. deck 시간축은 "NL2Bash(2018) → Terminal-Bench 공개(2025-05) → OpenThoughts-Agent v1·Nemotron 3 Nano(2025-12) → 2026년 본격화"로 잡습니다.
- vault 분류 결과: `Data/Agentic/` 110편 중 05에 해당하는 데이터 논문은 Nemotron-Terminal(`On-Data-Engineering-for-Scaling-LLM-Terminal-Capabilities`), Terminal-Universe, AutoEnvScaling, Environment-Evolution-for-Terminal-Agents, TEV입니다. Terminal-Bench, Terminal Wrench, Hack-Verifiable Terminal-Bench는 `Evaluation/` 아래 평가·감사 논문입니다. SWE 계열 분류는 04 파일의 범위 절에 있습니다.

## 차별점 축

1. **과제 원천**: 과제를 어디서 시작하는가(능력 taxonomy 조합, 기존 수학·코드·SWE 데이터 변환, Stack Overflow 같은 실제 질문, 이미 쌓인 agent 궤적). 실제 작업 분포를 닮으면서도 대량으로 만드는 것을 경쟁합니다.
2. **산출물 정합성**: 지시·초기 환경·참조 해답·검증기 네 산출물이 같은 가정에서 나오는가. 컨테이너 안에서 생성과 실행을 한 루프로 묶는 정도를 경쟁합니다.
3. **검증기 강도**: 틀린 해답을 막고 맞는 해답을 통과시키는가. no-op·oracle 테스트, strict fail-to-pass, verifier 종류 다양화, 약한 verifier 수리로 경쟁합니다.
4. **난이도 보정**: 과제가 학습자에게 너무 쉽거나 불가능하지 않은가. 고정 난이도 축, pass rate 기반 진화, 재귀 확장으로 경쟁합니다.
5. **과제 길이(horizon)**: 명령 수와 해답 길이. 수십 명령에서 수백 명령으로 늘리는 것을 경쟁합니다.

## 핵심 논문 (10편, 시간순)

| # | 논문 | 연도 | arXiv ID | 갈래 | 깊게 판 축 | 앞 데이터의 한계 → 이 논문이 바꾼 것 | 규모 | vault 노트 |
|---:|---|---|---|---|---|---|---|---|
| 1 | Endless Terminals [2] | 2026 | 2601.16443 | Env(RL) | 과제 원천(완전 자동), 검증 | terminal benchmark는 평가용이라 학습에 쓸 파이프라인이 없음 → 사람 annotation 없이 과제 설명·컨테이너·완료 테스트·풀이 가능성 필터를 자동 생성 | 3,255개 과제 [2] | 없음 |
| 2 | CLI-Gym [32] | 2026 | 2602.10999 | Env, SFT | 과제 원천(환경 역전) | 코드 과제 변환·합성은 의존성·시스템 문제 같은 환경 중심 과제를 만들지 못함 → 건강한 환경의 이력을 agent가 거꾸로 되돌려 런타임 오류 상태를 만드는 environment inversion | 환경 중심 과제 1,655개 [32] | 없음 |
| 3 | On Data Engineering for Scaling LLM Terminal Capabilities (Nemotron-Terminal) [3] | 2026 | 2602.21193 | SFT | 과제 원천(데이터 변환 + 합성), 필터 정책 | 최상위 terminal agent의 데이터 전략이 비공개 → 수학·코드·SWE 데이터 변환(adapter)과 seed·skill 기반 합성(Terminal-Task-Gen)을 결합한 공개 corpus, 필터·curriculum·scaling 분석 | SFT 샘플 490,520개(adapter 226,313 + 합성 264,207) [3], 공개분 366,154행 [24] | `Data/Agentic/SFT/On-Data-Engineering-for-Scaling-LLM-Terminal-Capabilities.md` |
| 4 | CLI-Universe [4] | 2026 | 2606.22883 | SFT | 산출물 정합성, 검증기 강도 | 표면 산출물을 과제로 개조해 지시가 모호하고 테스트가 약함 → 다차원 taxonomy 조합 + 실제 기술 자료 deep research로 근거화 + rubric 게이트·hint 조건 필터·strict F2P | 6,000개 궤적, 후보의 약 2/3 폐기 [4] | 없음 |
| 5 | Tmax [5] | 2026 | 2606.23321 | Env(RL), SFT | 난이도 보정, 검증기 다양화 | 공개된 terminal RL 데이터와 단순 baseline recipe가 없음 → 난이도 축·persona·verifier 다양화 taxonomy로 싸게 대량 생성하고 약한 verifier를 수리 | Tmax-13k(13,565개 과제), SFT 16.5K 궤적 [5] | 없음 |
| 6 | OpenThoughts-Agent [6] | 2026 | 2606.24855 | SFT | 과제 원천 선택(대조 실험) | 기존 공개 데이터(SWE-smith, SERA, Nemotron-Terminal)는 benchmark 하나만 겨냥 → 100회 이상 통제 ablation으로 과제 원천·teacher·궤적 필터를 고름 | 100K 예제 [6] | 없음 |
| 7 | SETA [7] | 2026 | 2607.10891 | Env(RL) | 과제 원천(실제 질문), 난이도 보정 | 실제 근거가 있는 terminal 감독 데이터가 없음 → Stack Overflow·Unix StackExchange·Ask Ubuntu·Kaggle·NL2Bash를 RL 환경으로 변환(Synth)하고 pass rate로 진화(Evol) | 4,567개 환경(Synth 3,255 + Evol 1,312) [7] | 없음 |
| 8 | Recursive Synthesis for Long-Horizon Terminal Tasks (RST) [8] | 2026 | 2608.05466 | SFT, RL | 과제 길이, 비용 | 직접 생성한 과제는 지시·환경·해답·검증기가 어긋나고 짧음 → 검증된 seed의 해답을 확장하고 검증기·지시를 다시 맞춘 뒤 새 sandbox에서 검증, 15라운드 재귀 | 37,484개 과제, 과제당 약 $0.05 [8] | 없음 |
| 9 | Terminal-Universe [9] | 2026 | 2609.04148 | SFT, Env | 과제 원천(궤적 역복원) | 환경을 처음부터 만들어야 함 → 이미 쌓인 agent 궤적의 파일 연산을 되감아 실행 가능한 workspace를 복원하고 그 위에서 새 과제를 재질의 | 궤적 359,593건에서 환경 37,273개 [9] | `Data/Agentic/SFT/Terminal-Universe-Turning-Agent-Trajectories-into-Scalable-Terminal-Environments.md` |
| 10 | AutoEnvScaling [10] | 2026 | 2610.14163 | Env(RL) | 난이도 보정(학습자 적응), 자동화 | 환경 공급이 연구자 작업 속도에 묶임 → 환경 설계 자체를 terminal 과제로 바꿔 proposer agent가 solver rollout을 보고 Harbor 형식 환경을 빌드·테스트 | 유효 환경 비율 최대 25배, 유효 환경당 비용 최대 75% 절감(둘 다 DeepSeek-V4-Flash 기준) [10] | `Data/Agentic/RLVR/AutoEnvScaling-Automating-the-Data-Flywheel-with-Terminal-Agents.md` |

### 논문별 상세

**1. Endless Terminals [2]**
- 차별점: "Current terminal benchmarks were built for evaluation, not training; reinforcement learning requires a scalable pipeline, not just a dataset." 데이터셋이 아니라 파이프라인을 기여로 내세웁니다.
- 파이프라인: 과제 설명 생성 → 컨테이너 환경 빌드·검증 → 완료 테스트 생성 → 풀이 가능성 필터의 네 단계입니다. 파일 연산, 로그 관리, 데이터 처리, 스크립팅, 데이터베이스 작업을 다룹니다.
- 검증: 이진 episode 보상과 vanilla PPO만 썼습니다.
- 영향: vanilla PPO와 이진 보상만으로 자체 dev set이 Qwen2.5-7B 10.7% → 53.3%로 올랐고, Terminal-Bench 2.0도 세 시작 모델 모두 올랐습니다(Llama-3.2-3B 0.0 → 2.2, Qwen2.5-7B 2.2 → 3.4, Qwen3-8B-openthinker-sft 1.1 → 6.7, RL 모델은 5회 평균) [2]. 원문은 이를 "substantial gains", "Gains transfer"로 보고하며, 다른 데이터와의 통제 비교는 없습니다. 뒤에 Tmax가 같은 recipe로 이 데이터를 Qwen3.5-9B에 RL하면 TB 2.1이 20.5 → 28.4로 올라 [5 Table 2] 전이 크기는 학습 recipe와 시작 모델에 달려 있습니다. 원문 §6의 한계는 o3 pass@16 풀이 가능성 필터가 만드는 난이도 상한(생성 후보의 약 절반을 버림)과 경시 문제를 닮은 과제 분포이고, Tmax는 이 과제가 파일 조작 위주라 Gemini-3-Flash pass@1이 92%라고 쟀습니다 [5 Table 1].

**2. CLI-Gym [32]**
- 차별점: 과제 원천 축에 "코드가 아니라 환경 상태를 망가뜨린다"는 지점을 더했습니다. 스스로 환경 중심(env-intensive) 과제를 만드는 "first public pipeline"이라고 주장합니다.
- 파이프라인: 건강한 환경의 이력을 agent가 거꾸로 되돌려 의존성·시스템 문제 같은 런타임 오류 상태를 만들고(environment inversion), 그 상태를 복구하는 과제로 씁니다. 환경 중심 과제 1,655개를 만들었습니다 [32].
- 통제 비교: 원문 §4.3 Table 4에서 Qwen3-32B · OpenHands · Terminal-Bench 1.0 pass@1이 base 10.3, SWE 궤적 48K만 22.1, CLI-Gym 궤적 291개만 32.4, 둘 다 38.9입니다 [32].
- 영향: Tmax가 같은 recipe로 공개 RL 데이터 12개와 Tmax-13k를 비교한 표에서 TB Lite 61.6(13개 중 5위), TB 2.1 24.6(9위)이었고 학습 후반에 무너졌다고 보고됐습니다 [5 Table 2 · §4.1]. 같은 표의 TermiGen은 54.7 · 21.2, OpenThinker-Agent는 59.4 · 22.7입니다.

**3. Nemotron-Terminal [3]**
- 차별점: "the training data strategies behind state-of-the-art terminal agents remain largely undisclosed"라는 문제의식으로, 데이터 공학 선택지(필터, curriculum, 긴 context, scaling)를 체계적으로 실험하고 corpus를 공개했습니다.
- 파이프라인: (a) dataset adapter가 기존 수학 162,692, 코드 31,960, SWE 31,661개 샘플을 terminal 과제로 변환하고, (b) Terminal-Task-Gen이 seed 기반 124,366개, skill 기반 139,841개 과제를 합성합니다. 합성 과제는 LLM이 pytest 테스트를 함께 만들며 oracle 해답은 만들지 않습니다 [3].
- 공개분: HF 데이터셋 카드 기준 366,154행입니다(dataset_adapters 약 226k, skill_based_easy·medium·mixed 합 약 140k). 논문의 seed 기반 124,366개는 공개분에 없습니다 [24].
- 필터: Terminal-Bench 2.0과 14-gram이 겹치는 prompt를 제거합니다. 성공 궤적만 남기는 필터는 오히려 나빴습니다(합성 과제에서 무필터 12.4% vs success-only 5.06%) [3].
- 영향: Qwen3-32B 기반 모델이 Terminal-Bench 2.0 3.4% → 27.4%를 기록했고, OpenThoughts-Agent가 "strongest existing open data agentic model"로 비교 기준으로 삼았습니다 [6]. Nemotron 3 Ultra의 terminal SFT도 기존 수학·코드 데이터 변환과 합성을 섞는 같은 구조입니다 [12].

**4. CLI-Universe [4]**
- 차별점: 기존 파이프라인이 "retrofitting surface-level artifacts into tasks"로 모호한 지시, 얕은 실행 경로, 약한 테스트를 만든다고 비판하고, 후보를 실제 기술 자료에 근거시키는 단계를 넣었습니다.
- 파이프라인: 도메인·skill 유형·능력·engineering pillar의 taxonomy 조합으로 후보 생성 → evidence-guided deep research로 근거화 → Docker 환경 생성 → 다단계 실행 검증입니다.
- 검증: rubric 게이트 테스트 구성, hint 조건 필터, strict fail-to-pass 확인. 후보의 약 3분의 2를 버립니다.
- 영향: 6,000개 궤적으로 Qwen3-32B가 Terminal-Bench 2.0 33.4%를 기록해, 32B 이하 공개 데이터 학습 모델 최고치라고 주장합니다 [4].

**5. Tmax [5]**
- 차별점: 학계에 terminal RL 연구가 적은 이유를 "difficult benchmarks, a lack of data, and a lack of simple baseline recipes"로 진단하고 단순하고 공개된 baseline을 냅니다.
- 파이프라인: 과제 복잡도(4단계, 최대 30~60 명령)와 명령 복잡도(bash만 ~ bash + 코드 + 시스템 서비스) 두 축, 도메인별 6~18개 persona, 다섯 종류 verifier(exact_text, metric_threshold, adversarial_corpus, fuzz_equivalence, multi_protocol)와 일곱 종류 fixture로 과제를 샘플링합니다 [5].
- 검증: LM judge 감사가 초기 과제의 76.4%를 "정답을 강제하기에 verifier가 약함", 10.9%를 "초기 상태에 답이 새어 있음"으로 표시했고, 수리 후 TB Lite 점수가 59.8에서 65.6으로 올랐습니다 [5].
- SFT 데이터: 부록 G.1에 따르면 같은 파이프라인으로 2.2k 환경을 추가로 만들고 Qwen 3.6 27B로 환경당 8개 궤적을 뽑아 16.5K 궤적(성공 8K)을 만들었습니다. RL warm-start용이며 Qwen 3.5 계열에는 쓰지 않았습니다 [5].
- 영향: 9B 모델이 Terminal-Bench 2.0 33%를 기록했고, 데이터·모델·코드를 공개했습니다. AutoEnvScaling이 비교 기준으로 쓰는 "정적 Tmax 풀"이 바로 이 데이터입니다 [10].

**6. OpenThoughts-Agent [6]**
- 차별점: 기존 공개 데이터가 "typically target a single benchmark"라는 점을 지적하고, SWE와 terminal을 함께 일반화하는 agent 데이터를 대조 실험으로 고릅니다.
- 선행 공개: 2025-12-05 블로그로 공개한 OpenThoughts-Agent v1이 최초의 공개 terminal SFT·RL 데이터입니다. NL2Bash·InferredBugs 기반 SFT 궤적 약 15,000개(블로그의 약 10,000개는 원천별 ablation 데이터 크기)와 NL2Bash 변형 RL 과제 약 700개를 냈습니다. RL 과제는 GPT-5 Mini로 NL2Bash 지시와 명령을 변형하고 GPT-5-Codex가 0점인 과제를 지운 것입니다 [23].
- 파이프라인: 95개 과제 생성 전략을 SWE-Bench Verified-100, OT-TBLite, Terminal-Bench 2.0 평균 z-score로 순위화했습니다. 1위는 swe-smith, 2·3위는 StackExchange superuser·tezos, 4위는 issue-tasks였고, 최종 100K 세트는 이 Top-4를 섞었습니다. teacher는 GLM-4.7-AWQ, harness는 terminus-2입니다 [6].
- 필터: LLM 기반 과제 필터가 약 +3pp로 가장 컸고, 5턴 이상 궤적만 남기는 필터는 토큰을 145M으로 맞춘 대조에서도 무작위 대비 평균 +3.5pp(TB 2.0 +3.8pp)였습니다(부록 A.3). Terminal-Bench 점수가 가장 높은 모델(GPT-5.3-Codex)이 가장 좋은 teacher가 아니었습니다. 같은 10K 과제 혼합에서 TB 2.0은 GLM 4.7 AWQ 8.61, GPT-5.3-Codex 3.75로 약 5점(4.86점) 낮습니다(Table 6, PDF로 확인) [6].
- 영향: 과제 원천 축을 "무엇을 합성하나"에서 "어떤 원천을 고르고 섞나"로 바꾼 대조 실험 기준점입니다. 32B 모델이 7개 benchmark 평균 44.8%로 Nemotron-Terminal-32B(40.9%)를 앞섰다고 보고합니다.

**7. SETA [7]**
- 차별점: terminal 학습에 "naturally grounded supervision data"가 없다는 점을 겨냥해, 실제 사람 질문을 RL 환경으로 바꾸는 Synth와 기존 환경을 확장하는 Evol을 공통 검증 장치 아래 둡니다.
- 파이프라인: SETA-Synth는 Stack Overflow, Unix & Linux StackExchange, Ask Ubuntu, Kaggle notebook, NL2Bash를 환경으로 변환합니다. SETA-Evol은 학습 모델의 pass rate에 따라 쉬우면 난이도 상승, 중간이면 도메인·도구 전환, 못 풀면 난이도 하강 연산자를 고릅니다 [7].
- 검증: no-op 테스트(아무 행동 없이 통과 0개)와 oracle 테스트(정답 해답이 모두 통과)를 모두 요구하고, 모든 rollout이 실패한 과제는 별도 judge agent가 "너무 어려움"과 "설계 결함"으로 나눕니다 [7].
- 영향: 검증된 4,567개 환경(Synth 3,255 + Evol 1,312)을 "the largest open-source verifiable terminal RL dataset to date"로 공개했고, Qwen3-8B GRPO로 Terminal-Bench 2.0 12%, DeepSeek-V4-Flash pass@1 40% → 43%를 보고합니다 [7].

**8. RST [8]**
- 차별점: 직접 LLM 생성은 "inconsistent instructions, environments, solutions, and verifiers"를 낳는다고 보고, 검증된 seed에서 출발해 한 라운드씩 늘려 나가는 재귀 합성으로 정합성과 길이를 함께 잡습니다.
- 파이프라인: 참조 해답 확장 → 검증기·지시 재정렬 → 새 sandbox에서 검증 → 채택 과제를 다음 seed로 재사용합니다.
- 검증·난이도: 15라운드 동안 참조 해답 중앙값 67 → 374줄, 실행 명령 중앙값 40 → 244개로 늘었고, DeepSeek-V4-Pro pass@4는 90%에서 2.5%로 떨어졌습니다. 합성 수율과 검증 통과율은 라운드 내내 안정적이었다고 보고합니다 [8].
- 영향: Qwen3.5-27B를 agentic PPO로 학습해 Terminal-Bench 2가 base 41.20%에서 49.44%가 됐습니다(Table 6). 통제 비교로는 assistant-loss 토큰 36,363,275개로 맞춘 SFT에서 RST 46.82, 가장 좋은 공개 데이터 LiteCoder 42.70(Table 5)이고, 같은 예산의 생성 순서 비교에서 3라운드 검증 통과율이 instruction-first 비재귀 41.8%, solution-first 재귀 74.1%입니다(Table 3). 과제 길이 축의 대표 데이터입니다.

**9. Terminal-Universe [9]**
- 차별점: "a trajectory is a single frozen demonstration"이지만 환경은 여러 과제로 재질의할 수 있다는 관점에서, 이미 대량으로 쌓인 궤적을 환경의 원천으로 씁니다.
- 파이프라인: 궤적의 read/write/edit 연산을 시간 역순으로 되감아 agent가 손대기 전 상태를 복원하고, 빠진 파일과 의존성을 completion agent가 채운 뒤, 원래 의도 복원·신규 과제·workspace 간 의존 과제·다회 사용자 세션 네 갈래로 재질의합니다 [9].
- 검증: 원문 §7 Limitations가 "a single teacher generates tasks, solutions, and verifiers"라 해답의 오류를 같은 teacher의 테스트가 놓칠 수 있다고 직접 밝힙니다.
- 영향: 같은 35.8k 과제로 Qwen3.5-27B를 SFT하면 Terminal-Bench 2.1(Terminus2-XML)이 base 46.2, 원본 궤적 40.3, 복원 환경에서 다시 푼 궤적 52.9입니다(Table 4). 다시 푼 궤적은 더 강한 teacher(Qwen3.7-Max)가 만들어 teacher 차이가 섞인 비교입니다. 58.1(+11.9)은 이와 다른 조건인 전체 혼합 32.0k의 headline입니다(Table 3) [9]. "궤적보다 환경"이라는 2026년 하반기 관점을 대표합니다.

**10. AutoEnvScaling [10]**
- 차별점: 환경이 "mostly designed by human researchers, so their supply grows only as fast as researchers can work"라는 병목을, 환경 설계를 terminal 과제로 바꿔 agent에게 맡기는 방식으로 풉니다.
- 파이프라인: sandbox 안의 proposer agent가 solver의 rollout을 읽고 Harbor 형식 환경을 직접 빌드·테스트하고, solver의 새 rollout이 다음 라운드를 이끕니다. open-weight 모델이면 한 policy가 두 역할을 함께 학습합니다 [10].
- 검증·난이도: reference·no-op 검증과 현재 solver 평균 보상 [0.25, 0.75] 구간 보정을 통과해야 학습 풀에 들어갑니다 [10].
- 영향: prompt만으로 생성할 때보다 유효 환경 비율이 최대 25배, 유효 환경당 비용이 최대 75% 낮다고 보고합니다. 두 최대값은 모두 DeepSeek-V4-Flash(3.5% → 89.0%) 기준이고, Claude Opus 5(1.6배)와 GPT-6-astra(1.5배)는 유효 환경당 비용이 오릅니다(Table 2). RL 통제 비교로는 같은 proposer로 다시 만든 Tmax 풀 대비 같은 학습 step에서 TB 2.1이 +3.8 ~ +7.4점입니다(Table 3) [10]. 정적 과제 풀(Tmax)을 학습자 적응형 환경 공급으로 바꾸는 흐름의 대표입니다.

## 2026 최신 후보

1. **Environment Evolution for Terminal Agents** (2609.04128) [11]: rollout 없이 off-policy로 시나리오 생소함·skill 희소성·실행 길이 세 방향으로 환경 난이도를 세대별로 올리고 순서대로 투입합니다. 공진화 방식이 on-policy rollout에 의존하는 한계를 겨냥합니다.
2. **Recursive Task Evolution** (2612.10994) [13]: 모델이 놓친 연산을 기존 과제에 접붙이는 skill grafting과, 모델이 도달한 중간 상태에서 새 과제를 여는 state grafting으로 다음 과제를 정합니다. 환경 빌더와 별도 verifier 작성자를 분리해 같은 작성자 오류 상관을 줄입니다. 2026년 12월에 나온 가장 최근 지점입니다.
3. **FACET** (2608.18580) [14]: 다단계 합성 과정에서 원천의 목표·의존성·상태 전이가 사라지는 문제와 네 산출물 간 불일치를 함께 다룹니다. 실제 컨테이너 상태를 과제 산출물 생성의 기준으로 삼습니다.
4. **Meta-Task** (2607.27929) [15]: terminal 과제 합성 자체를 Terminal-Bench 형식 과제로 바꿔, agent가 실제 컨테이너 안에서 과제를 생성·실행·검증합니다. 3,221개 궤적으로 Qwen3-32B Terminal-Bench 2.0 평균을 4.1%에서 31.8%로 올렸고, 다른 설정의 22.5%도 함께 보고합니다 [15].
5. **TEV** (2610.18868) [16]: 숨겨진 정답 세계를 먼저 만들고 과제·입력·검증기·진행도 potential을 모두 거기서 파생해 매 turn dense 보상을 줍니다. 1,170개 장기 과제 환경이며 [16], 이진 결과 보상 일색인 terminal RL에 진행도 보상을 넣은 점이 새롭습니다.
6. **TermiGen** (2602.07274) [25]: multi-agent 반복 정제로 과제와 Docker 컨테이너를 만들고, Generator-Critic 방식으로 궤적 수집 중 오류를 일부러 주입해 오류 수정 구간이 많은 궤적을 만듭니다. "오류 수정 궤적"을 의도적으로 만든 축은 다른 논문에 없습니다. TermiGen-Qwen2.5-Coder-32B가 TerminalBench 31.3%를 보고하지만 [25], Tmax의 같은 recipe 비교에서는 CLI-Gym보다 낮아(TB Lite 54.7, TB 2.1 21.2) [5] 핵심이 아니라 후보에 둡니다.
7. **What Makes Interaction Trajectories Effective for Training Terminal Agents? (Terminal-Lego)** (2606.03461) [33]: 실제 issue를 환경 검증 과제로 바꾸고, 15.3k 궤적으로 Terminal-Bench 점수가 더 높은 Claude Opus 4.6보다 DeepSeek-V3.2 궤적이 더 좋은 teacher라는 결과를 보입니다. OpenThoughts-Agent의 "가장 센 모델이 가장 좋은 teacher가 아니다"를 독립적으로 재현한 근거입니다.

## 탈락 후보

- Terminal-Bench (2601.11868) [1]: 평가 benchmark라 선정 대상이 아니며, 모든 논문이 겨냥하는 목표로만 씁니다.
- Toward Scalable Terminal Task Synthesis via Skill Graphs (SkillSynth, 2604.25727) [18]: skill graph로 궤적 다양성을 조절하는 아이디어는 다양성 축에 맞지만, 같은 축을 CLI-Universe·Tmax가 더 강한 결과와 공개 데이터로 대표합니다.
- Terminal Wrench (2604.17596) [17]: reward hackable 환경 331개와 해킹 궤적 데이터지만 학습용 과제가 아니라 감사·모니터링용입니다. 검증기 강도 축의 근거로만 씁니다.
- Hack-Verifiable Terminal-Bench (vault `Evaluation/`): reward hacking 평가 benchmark입니다.
- OpenThoughts-Agent v1의 NL2Bash 기반 RL 데이터: Endless Terminals 논문이 Terminal-Bench 2.0 개선이 없었다고 보고한 선행 시도입니다 [2]. 별도 논문은 없고 원문은 2025-12-05 블로그입니다 [23]. 최초 공개 데이터라는 전환점이므로 빼지 않고 OpenThoughts-Agent 상세의 "선행 공개"로 합쳤습니다.
- Environment Evolution for Terminal Agents [11], Recursive Task Evolution [13]: AutoEnvScaling과 같은 "학습자에 맞춰 환경을 계속 새로 짓는" 축이라 핵심 표에는 AutoEnvScaling 하나만 두고 두 편은 최신 후보에 남깁니다.
- Recursive Environment Scaling (2610.16397) [19]: 기존 benchmark 환경을 변형해 난이도를 올리는 범용 장기 agent 연구라 terminal 데이터 원천으로 보기 어렵습니다.
- StateM (vault `Inference/Context-Engineering/`): harness scaling이 주 기여인 추론 쪽 논문입니다.

## 2026년 12월 채택 현황

- **Nemotron 3 Nano**: Terminal Bench를 바탕으로 검증 가능한 과제를 만들고 competitive coding·math·long-context 데이터를 Terminal Bench 형식으로 변환했으며, 합성 데이터 분석·파일 과제와 SWE-smith 데이터를 더했습니다. Terminus-1/2 agent와 Qwen3-Coder-480B, Kimi-K2-Instruct-0905 teacher로 궤적을 만들었습니다 [20].
- **Nemotron 3 Ultra**: OpenCodeReasoning, OpenMathReasoning, SWE-bench, SWE-Fixer-Train-110K, SWE-rebench, SWE-smith를 seed로 일부는 Nemotron-Cascade 데이터를 변환하고 나머지는 DeepSeek-V3.2로 합성했습니다. Harbor 프레임워크의 Terminus-2에서 DeepSeek-V3.2가 행동한 약 370K 다회 대화입니다. terminal RL teacher는 최대 1시간 timeout 과제의 expert 궤적에서 출발합니다 [12].
- **GLM-5**: 실제 SWE·terminal 사용 시나리오 seed에서 과제 초안 → 구현 → 반복 개선의 agent 합성 파이프라인으로 Harbor 형식 Docker 과제 수천 개를 만들었고(Docker 구축 정확도 90% 이상), 웹 코퍼스에서 terminal 코딩 과제를 만드는 두 번째 파이프라인도 둡니다 [21].
- **MiniMax-M2 계열**: Terminal-Gym이 Stack Overflow 전체를 기반으로 terminal 관련 질문을 고르고, agent가 Dockerfile과 테스트 스크립트를 테스트가 통과할 때까지 수리합니다. 난이도는 reference solver의 과거 pass rate와 수리 횟수로 보정합니다 [22].
- **공개 학계 recipe**: OpenThoughts-Agent는 swe-smith·StackExchange·issue-tasks 원천과 GLM-4.7-AWQ teacher를 씁니다 [6]. AutoEnvScaling은 Harbor 형식과 Tmax 풀을 기준으로 씁니다 [10]. SETA는 DeepSeek-V4-Flash에서 추가 이득을 보고합니다 [7].

정리하면 공개 모델 recipe는 Terminal-Bench/Harbor 형식과 Terminus-2 harness를 사실상 표준으로 쓰고, 과제 원천은 "기존 수학·코드·SWE 데이터 변환 + 실제 Q&A(Stack Overflow) + LLM 합성"의 혼합으로 수렴했습니다.

## 미확인 항목

없음. 이전의 "OpenThoughts-Agent 5턴 이상 필터 +3.5pp"는 2026-12-22 부록 A.3에서 확인해 해소했습니다(토큰 145M 맞춤, 평균 +3.5pp, TB 2.0 +3.8pp).

## References

[1] Terminal-Bench: Benchmarking Agents on Hard, Realistic Tasks in Command Line Interfaces, https://arxiv.org/abs/2601.11868
[2] Endless Terminals: Scaling RL Environments for Terminal Agents, https://arxiv.org/abs/2601.16443
[3] On Data Engineering for Scaling LLM Terminal Capabilities, https://arxiv.org/abs/2602.21193
[4] CLI-Universe: Towards Verifiable Task Synthesis Engine for Terminal Agents, https://arxiv.org/abs/2606.22883
[5] Tmax: A simple recipe for terminal agents, https://arxiv.org/abs/2606.23321
[6] OpenThoughts-Agent: Data Recipes for Agentic Models, https://arxiv.org/abs/2606.24855
[7] SETA: Scaling Environments for Terminal Agents, https://arxiv.org/abs/2607.10891
[8] Recursive Synthesis for Long-Horizon Terminal Tasks, https://arxiv.org/abs/2608.05466
[9] Terminal-Universe: Turning Agent Trajectories into Scalable Terminal Environments, https://arxiv.org/abs/2609.04148
[10] AutoEnvScaling: Automating the Data Flywheel with Terminal Agents, https://arxiv.org/abs/2610.14163
[11] Environment Evolution for Terminal Agents, https://arxiv.org/abs/2609.04128
[12] Nemotron 3 Ultra: Open, Efficient Mixture-of-Experts Hybrid Mamba-Transformer Model for Agentic Reasoning, https://arxiv.org/abs/2606.15007
[13] Recursive Task Evolution: Learner-Guided Task Construction for Terminal Agents, https://arxiv.org/abs/2612.10994
[14] FACET: Preserving Source Intent and Executable State in Terminal Task Synthesis, https://arxiv.org/abs/2608.18580
[15] Meta-Task: Turning Terminal Task Synthesis into a Terminal Task for Scalable Agent Training, https://arxiv.org/abs/2607.27929
[16] Tev: Scaling Long-Horizon Agentic Environments with Dense Progress Rewards, https://arxiv.org/abs/2610.18868
[17] Terminal Wrench: A Dataset of 331 Reward-Hackable Environments and 3,632 Exploit Trajectories, https://arxiv.org/abs/2604.17596
[18] Toward Scalable Terminal Task Synthesis via Skill Graphs, https://arxiv.org/abs/2604.25727
[19] Recursive Environment Scaling for General Long-Horizon Agents, https://arxiv.org/abs/2610.16397
[20] Nemotron 3 Nano: Open, Efficient Mixture-of-Experts Hybrid Mamba-Transformer Model for Agentic Reasoning, https://arxiv.org/abs/2512.20848
[21] GLM-5: from Vibe Coding to Agentic Engineering, https://arxiv.org/abs/2602.15763
[22] The MiniMax-M2 Series: Mini Activations Unleashing Max Real-World Intelligence, https://arxiv.org/abs/2605.26494
[23] OpenThoughts-Agent v1 블로그(2025-12-05), https://www.openthoughts.ai/blog/agent
[24] Nemotron-Terminal-Corpus 데이터셋 카드, https://huggingface.co/datasets/nvidia/Nemotron-Terminal-Corpus
[25] TermiGen: High-Fidelity Environment and Robust Trajectory Synthesis for Terminal Agents, https://arxiv.org/abs/2602.07274
[26] NL2Bash, https://arxiv.org/abs/1802.08979
[27] InterCode, https://arxiv.org/abs/2306.14898
[28] AgentInstruct 데이터셋 카드(AgentTuning, 2310.12823), https://huggingface.co/datasets/THUDM/AgentInstruct
[29] Executable Code Actions Elicit Better LLM Agents, https://arxiv.org/abs/2402.01030
[30] Kimi K2: Open Agentic Intelligence, https://arxiv.org/abs/2507.20534
[31] GLM-4.5, https://arxiv.org/abs/2508.06471
[32] CLI-Gym: Scalable CLI Task Generation via Agentic Environment Inversion, https://arxiv.org/abs/2602.10999
[33] What Makes Interaction Trajectories Effective for Training Terminal Agents?, https://arxiv.org/abs/2606.03461

검증: 2026-12-21 2차 웹 조사(누락 탐색·원문 대조) 반영.
