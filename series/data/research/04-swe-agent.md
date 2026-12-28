# SWE agent post-training 데이터 조사

## 결론

SWE agent 데이터는 사람이 손으로 환경을 깐 소규모 실제 이슈 집합(SWE-Gym, 2,438개, 11개 저장소 [1])에서 출발해, 2025년에 두 갈래로 갈라졌습니다. 한 갈래는 실제 PR을 자동으로 수확해 환경을 짓는 쪽(SWE-rebench [4] → SWE-Universe [7]·Scale-SWE [36]·SWE-rebench V2 [8])이고, 다른 갈래는 고정된 저장소 환경 안에서 버그와 과제를 합성하는 쪽(R2E-Gym [2], SWE-smith [3])입니다. 합성 갈래는 2026년에 issue·PR·테스트 없이 소스 코드만으로 과제를 만드는 CodeMidas [20]까지 갔습니다. 2026년에는 환경 구축 자체를 agent에게 맡기는 방식이 표준이 되었고, 규모는 수십만 개 다국어 환경(SWE-Universe 807,693개 [7])까지 올라갔습니다. 2026년 12월 현재 경쟁의 초점은 규모에서 보상 레이블의 신뢰도(hacking 탐지 [7], 레이블 감사 [9][24])와 이슈 단위를 넘는 장기 과제(ProgramGen [21], RepoFactory [22])로 옮겨 갔습니다. 공개 모델 recipe는 SWE-Gym·R2E-Gym·SWE-smith·SWE-rebench(V2)를 이슈 원천으로 섞어 쓰고, 상위 랩은 GitHub issue-PR 쌍을 자체 파이프라인으로 수만 개 환경으로 바꿔 씁니다 [25][27][30].

## 범위

- 넣는 것: 저장소(repository) 단위 코드베이스에서 이슈·버그·기능 요청을 해결하는 과제의 학습 데이터와 RL 환경입니다. 과제가 "실행 가능한 저장소 스냅샷 + 자연어 과제 + 테스트 기반 판정"의 세 요소로 이루어지는 것을 기준으로 삼습니다. 이 환경에서 모은 SFT 궤적 데이터와 RL용 환경 모음을 함께 다룹니다.
- 빼는 것: 함수 단위 코드 생성(02 deck), SWE-bench 계열 benchmark 자체(Evaluation이므로 동기 근거로만 언급), 학습 알고리즘이나 scaffold 설계가 주 기여인 논문(SWE-TRACE [35]처럼 데이터 절이 있어도 기여의 중심이 RL·test-time scaling인 경우)입니다.
- 05 Terminal deck과의 경계: **과제가 기존 저장소의 코드 변경(patch)으로 끝나고 그 저장소의 테스트로 판정되면 04**, 과제가 컨테이너 안 임의 shell 작업(파일·로그·서비스·데이터 처리)이고 과제마다 따로 작성된 검증 스크립트로 판정되면 05입니다. 같은 SWE 데이터를 Terminus 같은 terminal harness에 넣어 terminal 궤적으로 바꾼 경우(Nemotron-Terminal의 SWE adapter [26])는 05에서 다룹니다. 저장소를 처음부터 구현하는 장기 과제(ProgramGen, RepoFactory, CodeMidas)는 저장소 테스트로 판정되므로 04의 최신 후보로 둡니다.
- vault 분류 결과: `Data/Agentic/` 110편 중 04에 해당하는 데이터 논문은 SWE-smith, SWE-Trail, ProgramGen, RepoFactory, CodeMidas, SWE-Gym-Verified, CodeSpecWeave, LegoReview(코드 리뷰, 경계 밖)이고, 05에 해당하는 것은 Nemotron-Terminal, Terminal-Universe, AutoEnvScaling, Environment-Evolution, TEV입니다. SWE-Bench Pro·SWE-Marathon·DeepSWE·Terminal-Bench 등 약 75편은 `Evaluation/` 아래 benchmark·reward hacking 감사 논문으로 선정 대상이 아닙니다. 나머지는 tool use·search·GUI·업무 agent(06~08 deck)입니다.

## 차별점 축

1. **과제 원천**: 과제 문장과 정답 patch를 어디서 얻는가(실제 issue-PR, commit 역번역, 합성 버그, 아무 기록 없는 소스 코드). 논문들은 "사람이 쓴 기록에 덜 의존하면서도 실제 과제 분포를 닮게" 만드는 것을 경쟁합니다.
2. **환경 구축 자동화·비용**: 저장소별 의존성 설치와 테스트 명령을 누가 어떻게 만드는가. 수율(성공률), 사람 시간, 이미지 저장 용량을 경쟁합니다.
3. **검증 신호의 신뢰도**: F2P/P2P 테스트가 맞는 해답만 통과시키는가. hacking 탐지, LLM judge 앙상블, 실행 재현 감사, 또는 테스트 없는 soft verification으로 경쟁합니다.
4. **규모와 언어 다양성**: 과제 수, 저장소 수, 언어 수. Python 단일에서 20개 언어 이상으로 넓히는 것을 경쟁합니다.
5. **신선도와 오염 방지**: 시간이 지나며 새 과제를 계속 공급해 평가 오염을 피하는가. 지속 수집 파이프라인 여부를 경쟁합니다.

## 핵심 논문 (9편, 시간순)

| # | 논문 | 연도 | arXiv ID | 갈래 | 깊게 판 축 | 앞 데이터의 한계 → 이 논문이 바꾼 것 | 규모 | vault 노트 |
|---:|---|---|---|---|---|---|---|---|
| 1 | Training Software Engineering Agents and Verifiers with SWE-Gym [1] | 2024 | 2412.21139 | Env, SFT | 과제 원천(실제 이슈), 검증 | SWE-bench는 평가 전용이라 학습용 실행 환경이 없음 → 실제 이슈 + 실행 환경 + 단위 테스트를 갖춘 최초의 학습 환경 | 2,438개 과제, 11개 저장소, 성공 궤적 491개로 SFT [1] | 없음 |
| 2 | R2E-Gym [2] | 2025 | 2504.07164 | Env, SFT | 과제 원천(commit 역번역), 구축 자동화 | 사람이 쓴 issue와 테스트가 있는 과제만 쓸 수 있음 → commit에서 테스트를 생성하고 issue를 역번역(HTML 본문 v1의 SweGen, arXiv 초록 페이지의 현재 초록은 SYNGEN)해 사람 기록 의존을 줄임 | 8,135개 과제(HTML 본문 v1 Table 1, 초록 페이지의 현재 초록은 8.7K), 학습에는 4,578개 부분집합 [2] | 없음 |
| 3 | SWE-smith [3] | 2025 | 2504.21798 | Env, SFT | 구축 비용, 규모 | 과제마다 과거 commit 환경을 복원해야 해 비싸고 작음 → 저장소당 환경 하나를 먼저 만들고 그 안에서 버그를 대량 합성 | 50k 과제, 128개 저장소 [3] | `Data/Agentic/SFT/SWE-smith.md` |
| 4 | SWE-rebench [4] | 2025 | 2505.20411 | Env(RL) | 구축 자동화, 신선도 | 수작업 큐레이션으로 규모와 다양성이 작고 평가가 오염됨 → 실제 PR을 자동·지속 수집하는 파이프라인, 같은 방식으로 오염 없는 평가 세트 공급 | 21,336개 Python 과제(3,468개 저장소) [4] | 없음 |
| 5 | SERA [6] | 2026 | 2601.20789 | SFT | 검증 방식(soft verification), 비용 | 단위 테스트가 있어야 궤적을 검증할 수 있음 → 테스트 없이 patch 일치도로 검증하는 SVG로 아무 저장소에서 궤적 생성 | 200,000+ 합성 궤적 [6] | 없음 |
| 6 | SWE-Universe [7] | 2026 | 2602.02361 | Env(mid-training, RL) | 규모, 구축 자동화, 검증(hacking 탐지) | 자동 구축의 낮은 수율, 약한 verifier, 높은 비용(원문은 SWE-rebench가 아니라 자동 구축 일반의 문제로 씀. SWE-rebench는 Python 중심 계열로만 인용) → 자체 학습한 building agent가 반복 자기 검증과 루프 내 hacking 탐지로 PR을 환경으로 변환 | 807,693개 다국어 환경, 52,960개 저장소 [7] | 없음 |
| 7 | Immersion in the GitHub Universe: Scaling Coding Agents to Mastery (Scale-SWE) [36] | 2026 | 2602.09892 | Env, SFT | 구축 자동화, 규모 | 기존 데이터는 수작업이거나 단순한 LLM·규칙 기반 합성이고, 실제 PR은 단위 테스트와 설명이 부족함 → 환경 설정·테스트 생성·문제 문장 합성을 세 agent로 나눈 sandbox workflow로 PR을 처리해 검증된 과제와 궤적을 함께 공개 | 600만 개 PR(5,200개 저장소)에서 검증된 100k 과제, 71,498개 궤적 [36] | 없음 |
| 8 | SWE-rebench V2 [8] | 2026 | 2602.23866 | Env(RL) | 언어 다양성, 검증(LLM judge 앙상블) | 학습용 세트가 소수 고자원 언어에 치우침 → 대화형 setup agent로 저장소별 설치·테스트 절차를 합성하고, 사람 annotation에 맞춰 보정한 LLM judge 셋이 모두 이슈 명세가 충분하다고 볼 때만 과제를 남김 | 32,079개 과제(20개 언어, 3,617개 저장소) + 설치 정보·F2P 테스트·메타데이터를 갖추고 문제 문장을 PR 설명에서 생성한 120,000+ 과제 [8] | 없음 |
| 9 | What Makes Good Data for Training Coding Agents? (SWE-Gym-Verified) [9] | 2026 | 2611.30207 | Env(RL) 감사 | 검증 신호 신뢰도 | 과제 모음은 숨은 테스트를 reference fix 하나로만 확인 → 두 LLM family가 의심하고 실행으로 재현한 오류만 인정하는 감사로 레이블 오류 과제를 수리·제거 | SWE-Gym 2,438개 중 사용 가능·중복 제거된 2,265개를 감사해 1,087개 유지 [9] | `Data/Agentic/RLVR/What-Makes-Good-Data-for-Training-Coding-Agents-A-Systematic-Study-on-SWE-Gym.md` |

### 논문별 상세

**1. SWE-Gym [1]**
- 차별점: 논문은 스스로 "the first environment for training real-world software engineering (SWE) agents"라고 소개합니다. 과제마다 실행 가능한 런타임, 단위 테스트, 자연어 과제를 갖춘 것이 핵심입니다.
- 파이프라인: 11개 인기 Python 저장소의 실제 이슈를 모으고, 과제마다 의존성을 사람이 직접 설정했습니다(약 200 사람 annotation 시간, 10,000 CPU core 시간). 일반 설치 스크립트를 쓰면 의존성이 단순한 과제로 편향된다는 이유입니다 [1].
- 검증: 저장소 단위 테스트로 판정하며, SWE-bench Lite 필터를 따라 만든 230개 부분집합 SWE-Gym Lite도 제공합니다.
- 영향: agent 궤적으로 verifier를 학습해 inference-time scaling에 쓰는 방향도 함께 제시했습니다. Nemotron 3 Nano·Ultra가 SWE 과제 원천으로 씁니다 [26][27]. 2026년에는 이 세트의 레이블 오류를 감사한 SWE-Gym-Verified가 나왔습니다 [9].

**2. R2E-Gym [2]**
- 차별점: "SYNGEN: a synthetic data curation recipe that enables scalable curation of executable environments using test-generation and back-translation directly from commits"라는 문구대로, 사람이 쓴 issue나 테스트가 없는 commit도 과제로 쓸 수 있게 했습니다.
- 파이프라인: commit을 고르고 테스트를 생성한 뒤, 변경 내용에서 issue 문장을 역번역합니다.
- 검증: 학습 데이터의 검증이 아니라 추론 시점 결과입니다. rollout 26개 중 하나를 고르는 verifier로 실행 기반과 실행 없는 방식을 비교해 각각 42~43%에서 포화하지만 섞으면 SWE-bench Verified Best@26 51%에 이른다고 보고합니다 [2]. 학습 데이터 쪽 근거는 같은 400 궤적에서 합성 문제 문장 27.8%, 실제 이슈 28.0%라는 비교입니다(모델 크기는 원문에 없음) [2].
- 영향: INTELLECT-3가 R2E-Gym scaffold와 데이터 형식으로 SWE RL 환경을 만들었고 [28], Nemotron 3 Nano·Ultra가 이슈 원천으로 씁니다 [26][27]. 다만 2026년 감사에서 R2E-Gym 20개 과제 표본 중 판정 가능한(decisive) 16개의 2~4개(12.5~25%)가 hackable로 판정되었고, 통과 exploit이 실제로 나온 과제는 20개 중 4개였습니다. 공격자는 Claude Sonnet 4이고, R2E-Gym exploit 파일을 저장하지 않아 판정은 각 exploit의 선언 전략에 기대며, 4개 중 2개는 선언 전략이 정답 commit과 같아 probe할 수 없었습니다(그래서 2~4개로 범위 표기) [24].

**3. SWE-smith [3]**
- 차별점: 기존 데이터가 "at most 1,000s of training instances from 11 or fewer GitHub repositories"이고 환경이 수 TB를 차지한다는 한계를 지적하고, 저장소마다 환경을 한 번만 만든 뒤 그 안에서 과제를 합성하는 역발상을 택했습니다.
- 파이프라인: 고정된 (저장소, commit) 환경에서 네 전략, 즉 LM Generation(Modify·Rewrite 두 모드), AST 변형(Procedural Modification), 버그 결합(Combine Bugs), PR 역변환(PR Mirroring)으로 테스트를 깨뜨리는 과제를 만듭니다 [3]. 결과는 128개 저장소의 50k 과제입니다 [3].
- 검증: 버그 주입 후 실제로 테스트가 깨지는지 실행으로 확인한 과제만 남깁니다.
- 영향: 이후 "환경 재사용 + 버그 합성" 계열(SWE-Mirror [12], Self-play SWE-RL [5])의 출발점입니다. MiniMax-M2 계열은 commit merging을 "SWE-Smith와 유사한 방식"으로 구현했고 [32], Nemotron 3 Nano의 terminal SFT와 Nemotron 3 Ultra의 terminal seed가 SWE-smith를 씁니다 [26][27]. INTELLECT-3의 sandbox는 SWE-smith 형식을 지원합니다 [28].

**4. SWE-rebench [4]**
- 차별점: 학습 데이터 부족과 평가 오염이라는 두 문제를 하나의 지속 수집 파이프라인으로 함께 해결합니다. 같은 방법으로 새 과제를 계속 모아 오염 없는 benchmark로도 씁니다.
- 파이프라인: 2025-05-01 이전 issue에 연결된 약 450,000개 PR(30,000개 이상 저장소, Python 비중 75% 초과, 허용 라이선스)에서 출발해, 해결된 issue·main 병합·issue 하나에만 연결·10자 초과 설명·테스트 변경 포함·1~15개 파일 변경 조건으로 약 153,400개 후보를 남깁니다. 설치 레시피는 Qwen2.5-72B-Instruct가 agentless 방식으로 최대 3개 후보를 만들고 오류 로그로 고치며, 저장소의 31%에서 성공합니다. 최종 결과는 3,468개 저장소의 21,336개 과제입니다(초록은 "over 21,000") [4].
- 검증: 실행 기반 F2P 판정을 쓰고, LLM이 Issue Clarity, Task Complexity, Test Patch Correctness를 채점해 과제 메타데이터로 붙입니다 [4].
- 영향: GLM-5 평가가 SWE-rebench 월별 결과를 인용할 만큼 평가 쪽 영향이 크고(vault GLM-5 노트), 학습 쪽에서는 Nemotron 3 Ultra가 terminal seed와 SWE SFT 이슈 원천으로 씁니다 [27].

**5. SERA [6]**
- 차별점: "we generate thousands of trajectories from any code repository, without requiring unit tests." 테스트 실행 없이 궤적을 검증하는 Soft Verified Generation(SVG)으로 비용을 낮추고 사내 비공개 저장소 특화를 노립니다.
- 파이프라인: 저장소에서 합성 과제를 만들고 teacher 궤적을 생성한 뒤, 생성 patch와 기준 patch의 줄 단위 recall(line-level recall) r을 재지만, 이는 선택적 필터입니다. 주력 SERA-32B는 데이터가 가장 많은 r=0(전혀 검증하지 않은) 궤적을 키웠고, r ≥ 0.5 컷오프는 저장소 특화 실험(Django·Sympy·Sphinx)에서만, r=1은 SWE-smith·BugPilot과의 통제 비교에서 썼습니다 [6]. 대규모 코드베이스 집합에 적용해 200,000+ 궤적을 만들었습니다.
- 검증: 실행 대신 patch 일치도입니다. 축 3에서 "실행 검증이 꼭 필요한가"라는 반대 방향 답을 냅니다.
- 영향: 비용을 SkyRL 대비 26배, SWE-smith 대비 57배 낮춘다고 보고합니다("RL 일반보다 26배"가 아니라 SkyRL 한 방법 대비이고, 원문 scaling law로 산출한 값). 본문 기준으로는 vLLM 자가 호스팅을 전제로 SkyRL(26배)·SWE-smith(57배)와 비교한 값입니다 [6]. OpenThoughts-Agent가 SWE-smith, Nemotron-Terminal과 함께 비교 대상 공개 데이터로 꼽습니다 [34].

**6. SWE-Universe [7]**
- 차별점: 자동 구축의 세 문제를 "low production yield, weak verifiers, and prohibitive cost"로 정리하고, 효율적으로 자체 학습한 building agent로 셋을 함께 풉니다.
- 파이프라인: GitHub PR을 입력으로 building agent가 환경을 짓고, 반복 자기 검증과 루프 내 hacking 탐지를 거칩니다. 결과는 52,960개 저장소에서 만든 807,693개 다국어 환경입니다 [7].
- 검증: 구축 루프 안에서 LLM이 building agent가 쓴 검증 스크립트(evaluation.sh)를 검사해, 코드를 실행하지 않고 grep으로 문자열만 확인하는 식의 hacking을 즉시 실패로 처리합니다. 2026-06 감사 [24]보다 앞선 방법이고 그 감사 결과를 거르는 것이 아닙니다.
- 영향: agentic mid-training과 RL에 쓰였고 Qwen3-Max-Thinking에 적용해 SWE-Bench Verified 75.3%를 보고했습니다 [7]. 2026년 기준 공개된 SWE 환경 규모 중 가장 큽니다(본 조사에서 확인한 범위 기준).

**7. Scale-SWE [36]**
- 차별점: 환경 설정, 테스트 생성, 문제 문장 합성을 세 agent로 나눈 sandbox workflow로 실제 PR 수확을 대규모로 돌렸습니다 [36].
- 파이프라인: 5,200개 저장소의 PR 600만 개를 처리해 검증된 과제 100k개와 궤적 71,498개를 만들었습니다 [36].
- 검증: 수정 전 코드에서 P2P가 모두 통과하고 F2P가 실패하며, 정답 patch 뒤 둘 다 통과하는 과제만 남기는 규칙 검사(§2.3)이고, 표본 100건 전문가 검사에서 94건이 유효했습니다 [36]. 같은 증류 파이프라인(Qwen3-30B-A3B-Instruct, OpenHands)에서 SWE-Gym 54.8%, SWE-smith 54.6%, Scale-SWE 64.0%이지만 데이터셋별 궤적 수는 원문에 없습니다 [36].
- 영향: 실제 PR 자동 수확 갈래에서 SWE-rebench V2(32k 과제)와 SWE-Universe(807,693개 환경) 사이 규모의 "공개 과제 + 대량 궤적" 지점입니다. 2026 recipe 채택 사례는 이번 조사에서 확인하지 못했습니다.

**8. SWE-rebench V2 [8]**
- 차별점: "language-agnostic automated pipeline"으로 20개 언어까지 넓히고, 이슈 명확성 필터를 SWE-bench Verified 사람 annotation 1,699건에 맞춰 보정한 LLM judge 셋으로 만들었습니다(셋 모두 명세가 충분하다고 볼 때만 남김).
- 파이프라인: 대화형 setup agent가 저장소별 설치·테스트 절차를 합성하고, pre-built 이미지와 함께 32,079개 과제를 공개합니다. PR 설명에서 문제 문장을 만든 120,000+ 과제도 추가로 공개합니다.
- 검증: LLM judge 셋의 이슈 명확성 판정과 함께, 지나치게 엄격한 테스트나 불충분한 설명 같은 교란 요인을 과제별 메타데이터로 표시합니다.
- 영향: Nemotron 3 Ultra가 SWE SFT 이슈 원천으로 SWE-Gym, R2E-Gym, SWE-rebench와 함께 씁니다 [27].

**9. SWE-Gym-Verified [9]**
- 차별점: 데이터 품질을 "보상 레이블(숨은 테스트)의 정확도"로 정의하고, 기존 과제 모음이 테스트를 reference fix 하나로만 확인한다는 점을 겨냥합니다.
- 파이프라인: 두 LLM family가 의심한 오류 중 실행으로 재현된 것만 오류로 인정합니다. 이슈를 따르는 대안 수정을 테스트가 거부하면 거짓 음성, 통과 patch의 회귀가 드러나면 거짓 양성으로 판정하고, 해당 과제를 수리하거나 제거합니다.
- 검증 결과: 9B 기저 모델이 한 번도 못 푼 과제의 74%가 올바른 수정을 거부하는 테스트를 가졌습니다(가끔 푼 과제는 20%). 같은 512과제·같은 난이도에서 감사된 과제(Clean)는 원본(Orig)보다 Verified-397에서 2.4점, SWE-bench Pro에서 2.7점 높고(기저 대비 상승은 Clean +3.9점, 두 벤치마크 평균), 못 푼 과제만 버리는 필터로는 이 이득이 나지 않았습니다 [9].
- 영향: "pass rate 필터는 레이블 품질 필터가 아니다"라는 2026년 하반기 품질 논의의 대표 근거입니다. 같은 시기 감사 연구 [24]와 함께 읽습니다.

## 2026 최신 후보

1. **CodeMidas** (2609.22068) [20]: issue·PR·commit·테스트 없이 소스 코드만으로 구현된 기능을 떼어 과제로 만들고, 원본 실행 기록으로 테스트를 만듭니다. 3,185개 저장소, 23개 언어로 수집 범위를 넓혔고 5,545개 RL 과제를 공개했습니다 [20]. 과제 원천 축의 가장 최근 지점입니다.
2. **SWE-Stream** (2610.20193) [19]: 개발 이력에서 후보를 단계적으로 검증·보완하고 탄력적 스케줄러로 구축 처리량을 1.45배 올렸습니다. 6개 언어 10,728개 저장소에서 80,874개 과제, 118,688개 성공 궤적을 만들었고, 비슷한 학습 예산에서 기존 데이터 원천 세 가지보다 높았다고 보고합니다.
3. **ProgramGen** (2612.03336) [21]: 이슈 단위를 넘어 명세에서 저장소 전체를 구현하는 forward mode와 참조 프로그램을 역공학하는 reverse mode 환경을 만듭니다. 검증 실패 부분만 재생성해 비용을 낮춘 점이 핵심입니다.
4. **RepoFactory** (2611.21152) [22]: 저장소를 "명세에서 처음부터 다시 만드는" 환경으로 바꾸고, rollout 없이 검증기 실행과 정적 지표만으로 환경을 개선하는 Environment Evolution Loop를 둡니다. 10,159개 환경입니다 [22].
5. **CodeSpecWeave** (2610.40256) [23]: 서로 얽힌 명세 여러 개를 결합한 장기 코딩 과제를 합성하고, 여러 solver의 궤적을 대조해 테스트의 거짓 양성·음성을 거릅니다. 4,670개 과제입니다 [23].
6. **daVinci-Env / OpenSWE** (2603.13023) [37]: 45,320개 Docker 환경(12.8k 저장소)과 Dockerfile·평가 스크립트·인프라를 모두 공개하고, 환경 구축 $891K·궤적 샘플링 $576K라는 비용을 처음 숫자로 밝혔습니다. 난이도 기반 필터로 약 9,000개 환경에서 13,000개 궤적을 남깁니다. 축 2(환경 구축 비용)의 공개 기준점입니다.
7. **From SWE-ZERO to SWE-HERO** (2604.01496) [38]: 실행 없는 궤적 300k(SWE-ZERO)로 저장소 추론을 먼저 익히고 실행 기반 궤적 13k(SWE-HERO)로 다듬는 2단계 SFT로 SWE-bench Verified 62.2%를 보고합니다. SERA와 함께 "실행 검증이 꼭 필요한가" 축의 두 번째 근거이며, 공개 궤적 규모가 가장 큽니다.
8. **Open-SWE-Traces** (2606.16038) [39]: SWE-rebench V2에서 허용 라이선스 PR 20,000개를 골라 9개 언어 207,489개 궤적을 thinking(MiniMax-M2.5)·non-thinking(Qwen3.5-122B) 두 모드로 증류했습니다. SWE-rebench V2가 궤적 데이터로 이어진 하류 사례이고, 감사 논문 [24]가 이 데이터를 감사 대상으로 씁니다.

## 탈락 후보

- Self-play SWE-RL (2512.18552) [5]: 의존성이 설치된 저장소만으로 한 agent가 버그 주입과 수리를 self-play하며, 버그를 test patch로 명세해 사람 기록 의존을 없앴습니다. SWE-bench Verified +10.4, SWE-Bench Pro +7.8점을 보고합니다 [5]. 그러나 기여의 중심이 self-play RL 학습 방식이라 범위 절의 제외 기준에 해당하고, 데이터셋을 공개하지 않았으며 학습 규모도 본문에 없습니다(CWM과 같은 environment image를 쓴다는 서술과 저장소 특화 실험의 23개 저장소 이미지가 유일한 수치) [5]. 2026 recipe 채택도 없어 핵심 목록에서 내렸습니다. 사람 기록 없는 과제 원천은 소스 코드만으로 5,545개 과제를 공개한 CodeMidas [20]가 데이터로 대표합니다.
- SWE-RL (2502.18449) [10]: PR 데이터로 RL을 처음 크게 돌렸지만 보상이 실행이 아닌 정답 patch와의 유사도라, 이후 데이터들이 따르지 않았습니다.
- Skywork-SWE (2506.19290) [11]: 10,169개 과제와 데이터 scaling 관찰이 있으나 SWE-rebench와 같은 축(자동 수집)이고 이후 recipe 채택을 확인하지 못했습니다.
- SWE-Dev (2506.07636) [13], SWE-Factory (2506.10954) [14]: 자동 환경·테스트 구축 파이프라인이지만 SWE-rebench V2·SWE-Universe가 같은 축에서 규모와 언어 범위를 넘어섰습니다.
- SWE-Mirror (2509.08724) [12]: 실제 issue를 다른 저장소 환경으로 옮기는 아이디어(60,671개 과제)는 독특하나 recipe 채택 근거를 찾지 못했습니다.
- Kimi-Dev (2509.23045) [15]: 기여의 중심이 Agentless 학습을 skill prior로 쓰는 학습 방법입니다.
- SWE-Lego (2601.01426) [16]: 32k 과제·18k 궤적의 SFT recipe이지만 기여의 중심이 error masking과 curriculum이라는 학습 절차입니다.
- SWE-Next (2603.20691) [17], SWE-Hub (2603.00575) [18]: 환경 재사용과 생산 시스템 설계가 주 기여이며, 같은 축에서 SWE-Universe와 SWE-Stream이 더 크게 보여 줍니다.
- SWE-Trail (2611.02074, vault): 궤적 수집 전략 논문이라 데이터 원천이 아니며, 효과의 신뢰구간이 0을 포함합니다(vault 노트 기준).
- OpenThoughts-Agent (2606.24855) [34]: SWE 과제를 포함하지만 Terminal-Bench 중심 agent 데이터 recipe이므로 05 deck에서 다룹니다.
- SWE-bench Pro, SWE-Marathon, DeepSWE 등 vault `Evaluation/` 노트: benchmark라 선정 대상이 아닙니다.
- Auditing Reward Hackability in Code RL Training Environments (2606.16062) [24]: 감사 결과는 중요하지만 새 학습 데이터를 내지 않아 SWE-Gym-Verified [9]의 근거로만 씁니다.

## 2026년 12월 채택 현황

- **DeepSeek-V3.2**: GitHub에서 수백만 개 issue-PR 쌍을 수집하고 DeepSeek-V3.2 기반 환경 설정 agent로 실행 환경을 지은 뒤, gold patch가 F2P 테스트를 하나 이상 만들고 P2F가 0일 때만 채택했습니다. code agent 과제 24,667개입니다 [25].
- **Nemotron 3 Nano**: SFT의 SWE 과제를 SWE-Gym과 R2E-Gym의 issue와 컨테이너 환경에서 가져와 OpenHands·SWE-Agent·Mini-SWE-Agent 세 harness로 Qwen3-Coder-480B 궤적을 증류했습니다 [26].
- **Nemotron 3 Ultra**: SWE SFT의 이슈 원천은 SWE-Gym, R2E-Gym, SWE-rebench, SWE-rebench-V2이고, MiniMax-M2.5와 Qwen3-Coder-480B 궤적을 OpenHands·SWE-agent·Mini-SWE-agent·Opencode에서 모아 git 조작이나 편집-테스트 반복 같은 바람직하지 않은 행동을 거릅니다. SWE RL은 숨은 테스트의 이진 보상을 GRPO에 씁니다 [27].
- **INTELLECT-3**: R2E-Gym과 mini-swe-agent-plus scaffold를 변형해 SWE RL 환경을 만들고, R2E-Gym·SWE-smith·Multi-SWE-bench 형식을 지원하는 sandbox에 20,000개 이상 이미지를 올렸습니다. agentic SFT에는 SWE-Swiss 10.3K 예제를 씁니다 [28].
- **GLM-4.5 / GLM-5**: GLM-4.5는 "an extensive collection of GitHub pull requests and issues"로 실행 가능한 단위 테스트가 있는 SWE 과제를 만들었고, 보고서 전문에 과제 수는 없습니다 [29]. GLM-5는 RepoLaunch 기반 설정 파이프라인으로 9개 언어, 수천 개 저장소에서 10k 이상 검증 가능한 환경을 지었습니다 [30].
- **Kimi K2**: GitHub의 PR과 issue를 대량 수집해 Kubernetes 기반 sandbox(동시 10,000개 이상 인스턴스)에서 SWE RL을 돌렸습니다. 보고서 전문에 과제 수는 없습니다 [31].
- **MiniMax-M2 계열**: 허용 라이선스 GitHub 저장소의 PR과 연결 issue에서 10개 이상 언어의 과제를 만들고, 버그 수정은 F2P/P2P, 기능 추가는 새 테스트, 성능 최적화는 안정적 성능 차이를 보이는 P2P로 보상합니다. 버그 주입과 SWE-smith식 commit merging으로 증강합니다 [32].
- **Qwen**: Qwen3-Coder는 20,000개 독립 환경을 병렬로 돌리는 시스템으로 agent RL을 했고 [33], Qwen3-Max-Thinking에는 SWE-Universe 환경을 적용했습니다 [7].

정리하면 공개 모델의 SFT는 SWE-Gym·R2E-Gym·SWE-smith·SWE-rebench(V2)를 이슈 원천으로 공유하고, frontier 랩의 RL은 issue-PR 쌍 + 환경 설정 agent + F2P/P2P 판정이라는 같은 틀을 자체 규모로 돌립니다.

## 미확인 항목

1. Devstral이 SWE-Gym을 학습 원천으로 쓰는지 확인하지 못했습니다. Nemotron 3 Nano·Ultra 보고서에는 Devstral이 나오지 않습니다.
2. (해소, 2026-12-22) Scale-SWE의 과제 검증 기준은 원문 §2.3의 F2P·P2P 규칙 검사와 100건 전문가 검사(94건 유효)입니다.
3. SWE-rebench 상세의 "GLM-5 평가가 SWE-rebench 월별 결과를 인용"은 vault 노트 기준이며 원문과 대조하지 않았습니다.

## References

[1] Training Software Engineering Agents and Verifiers with SWE-Gym, https://arxiv.org/abs/2412.21139
[2] R2E-Gym: Procedural Environments and Hybrid Verifiers for Scaling Open-Weights SWE Agents, https://arxiv.org/abs/2504.07164
[3] SWE-smith: Scaling Data for Software Engineering Agents, https://arxiv.org/abs/2504.21798
[4] SWE-rebench: An Automated Pipeline for Task Collection and Decontaminated Evaluation of Software Engineering Agents, https://arxiv.org/abs/2505.20411
[5] Toward Training Superintelligent Software Agents through Self-Play SWE-RL, https://arxiv.org/abs/2512.18552
[6] SERA: Soft-Verified Efficient Repository Agents, https://arxiv.org/abs/2601.20789
[7] SWE-Universe: Scale Real-World Verifiable Environments to Millions, https://arxiv.org/abs/2602.02361
[8] SWE-rebench V2: Language-Agnostic SWE Task Collection at Scale, https://arxiv.org/abs/2602.23866
[9] What Makes Good Data for Training Coding Agents? A Systematic Study on SWE-Gym, https://arxiv.org/abs/2611.30207
[10] SWE-RL: Advancing LLM Reasoning via Reinforcement Learning on Open Software Evolution, https://arxiv.org/abs/2502.18449
[11] Skywork-SWE: Unveiling Data Scaling Laws for Software Engineering in LLMs, https://arxiv.org/abs/2506.19290
[12] SWE-Mirror: Scaling Issue-Resolving Datasets by Mirroring Issues Across Repositories, https://arxiv.org/abs/2509.08724
[13] SWE-Dev: Building Software Engineering Agents with Training and Inference Scaling, https://arxiv.org/abs/2506.07636
[14] SWE-Factory: Your Automated Factory for Issue Resolution Training Data and Evaluation Benchmarks, https://arxiv.org/abs/2506.10954
[15] Kimi-Dev: Agentless Training as Skill Prior for SWE-Agents, https://arxiv.org/abs/2509.23045
[16] SWE-Lego: Pushing the Limits of Supervised Fine-tuning for Software Issue Resolving, https://arxiv.org/abs/2601.01426
[17] SWE-Next: Scalable Real-World Software Engineering Tasks for Agents, https://arxiv.org/abs/2603.20691
[18] SWE-Hub: A Unified Production System for Scalable, Executable Software Engineering Tasks, https://arxiv.org/abs/2603.00575
[19] SWE-Stream: Scaling Executable Training Data for SWE Agents via Progressive Construction and Elastic Streaming, https://arxiv.org/abs/2610.20193
[20] CodeMidas: Scaling Agentic Coding RL Environments from Code Itself, https://arxiv.org/abs/2609.22068
[21] ProgramGen: Scalable Environment Construction for Long-Horizon Coding Agents, https://arxiv.org/abs/2612.03336
[22] From Repositories to Training Environments: Scaling Long-Horizon Coding Agents with Environment Evolution Loop, https://arxiv.org/abs/2611.21152
[23] When Requirements Interact: Scaling Long-Horizon Coding via Interdependent Specifications, https://arxiv.org/abs/2610.40256
[24] Auditing Reward Hackability in Code RL Training Environments, https://arxiv.org/abs/2606.16062
[25] DeepSeek-V3.2: Pushing the Frontier of Open Large Language Models, https://arxiv.org/abs/2512.02556
[26] Nemotron 3 Nano: Open, Efficient Mixture-of-Experts Hybrid Mamba-Transformer Model for Agentic Reasoning, https://arxiv.org/abs/2512.20848
[27] Nemotron 3 Ultra: Open, Efficient Mixture-of-Experts Hybrid Mamba-Transformer Model for Agentic Reasoning, https://arxiv.org/abs/2606.15007
[28] INTELLECT-3: Technical Report, https://arxiv.org/abs/2512.16144
[29] GLM-4.5: Agentic, Reasoning, and Coding (ARC) Foundation Models, https://arxiv.org/abs/2508.06471
[30] GLM-5: from Vibe Coding to Agentic Engineering, https://arxiv.org/abs/2602.15763
[31] Kimi K2: Open Agentic Intelligence, https://arxiv.org/abs/2507.20534
[32] The MiniMax-M2 Series: Mini Activations Unleashing Max Real-World Intelligence, https://arxiv.org/abs/2605.26494
[33] Qwen3-Coder: Agentic Coding in the World, https://qwenlm.github.io/blog/qwen3-coder/
[34] OpenThoughts-Agent: Data Recipes for Agentic Models, https://arxiv.org/abs/2606.24855
[35] SWE-TRACE: Optimizing Long-Horizon SWE Agents Through Rubric Process Reward Models and Heuristic Test-Time Scaling, https://arxiv.org/abs/2604.14820
[36] Immersion in the GitHub Universe: Scaling Coding Agents to Mastery, https://arxiv.org/abs/2602.09892
[37] daVinci-Env: Open SWE Environment Synthesis at Scale, https://arxiv.org/abs/2603.13023
[38] From SWE-ZERO to SWE-HERO: Execution-free to Execution-based Fine-tuning for Software Engineering Agents, https://arxiv.org/abs/2604.01496
[39] Open-SWE-Traces: Advancing Dual-Mode Multilingual Distillation for Software Engineering Agents, https://arxiv.org/abs/2606.16038

검증: 2026-12-21 2차 웹 조사(누락 탐색·원문 대조) 반영.
