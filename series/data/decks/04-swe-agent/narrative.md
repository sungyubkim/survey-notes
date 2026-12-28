# SWE Agent deck 논문 서사 진단

이 문서는 [PRINCIPLES.md](../PRINCIPLES.md)의 "논문 서사" 절을 04 SWE Agent deck에 적용하기 전에 만든 진단입니다. 현재 deck([deck.src.js](deck.src.js), 2026-12-21 빌드, 33장)의 화면 본문에 다섯 박자 중 ①②④⑤가 있는지 판정하고, 빠진 칸을 원문으로 채운 서사 표와 계보도 연결 진단, 수정 계획을 둡니다. 원문 확인은 2026-12-21에 arXiv HTML 본문을 직접 읽어 했고, 칸마다 arXiv ID와 절·표 위치를 적었습니다. R2E-Gym의 hackability 감사는 감사 논문(arXiv 2606.16062) 본문으로 확인했습니다.

결론부터 적습니다. 핵심 논문 9편 모두 ①은 첫 장 화면에 있지만 수치가 붙은 ①은 없고, ②는 화면 본문에 한 편도 없으며(해설에만 2편), ④는 2편, ⑤는 2편에만 있습니다. 계보도 화살표 8개 중 1개(SWE-Gym → SWE-Gym-Verified)는 끊겼고 2개는 부분 연결입니다. 단독 장 후보는 SERA와 SWE-Gym-Verified 두 편이 확실하고, R2E-Gym의 hybrid verifier 결과는 데이터가 아니라 추론 시점 결과라 후보에서 뺍니다. 수정하면 33장이 35장이 됩니다. 원문과 어긋난 서술은 6곳입니다(5절 끝).

## 1. 진단표

장 번호는 렌더 순서입니다(9장 SWE-Gym 변화 장부터 26장 SWE-Gym-Verified 구축 장까지가 논문 장). 판정은 제목과 화면 본문만 봅니다. 해설(cue)과 각주(foot)에만 있으면 그렇게 적습니다. "있음"이라도 원문과 내용이 다르거나 수치·조건이 빠진 경우는 비고에 적었습니다.

| 논문 | 장 | ① 문제 | ② 핵심 통찰 | ④ 근거 | ⑤ 남은 한계 | 비고 |
|---|---|---|---|---|---|---|
| SWE-Gym | 9·10 | 있음(9장) | 해설에만(10장, 부분) | 없음 | 해설에만(10장) | ①은 "실행 환경이 없음"뿐이고 원문 Table 1의 SWE-bench train 19,008건(환경 없음)이 없습니다. ②는 "일반 설치 스크립트는 분포를 치우치게 함"이 해설에만 있습니다. 10장은 규모(2,438, 200시간, 491)만 있고 원문 Table 3 결과가 없습니다 |
| R2E-Gym | 11·12 | 있음(11장) | 없음 | 없음 | 있음(12장) | ⑤는 12장 제목의 감사 결과이며 R2E-Gym 자신이 밝힌 한계가 아닙니다. 12장 범례 "실행 probe로 hackable 확인"은 감사 원문과 다릅니다(5절 끝). 규모 8.7K는 원문 본문 Table 1의 8,135와 다릅니다 |
| SWE-smith | 13·14 | 있음(13장) | 없음 | 없음 | 없음 | ①에 원문 수치(SWE-Gym 6TB·약 200시간, R2E-Gym 4TB)가 없습니다. 13장 머리글은 질문형이라 통찰 문장이 아닙니다. 14장은 규모만 있습니다 |
| SERA | 15·16 | 있음(15장) | 없음 | 있음(16장) | 해설에만(16장) | ④가 비용 headline(26배·57배)이고 원문 Table 2 통제 비교가 없습니다. 26배의 비교 대상(SkyRL)과 산출 방식(scaling law, vLLM 자가 호스팅)은 각주에만 있습니다 |
| SWE-rebench | 17·18 | 있음(17장) | 없음 | 없음 | 있음(18장) | ⑤는 18장 제목의 31%이고 원문이 밝힌 한계(Python 한정, 자동 품질 평가 오류)는 없습니다. 원문에 학습 실험이 없는데 "통제 비교 없음" 표기가 없습니다 |
| SWE-Universe | 19·20 | 있음(19장) | 없음 | 없음 | 없음 | ①의 세 문제를 SWE-rebench의 한계로 적었지만 원문은 자동 구축 일반의 문제로 씁니다. 20장은 75.3%만 있고 비교 기준이 없습니다. 20장 해설의 "R2E-Gym 감사 결과를 구축 단계에서 거름"은 원문과 다릅니다(5절 끝) |
| Scale-SWE | 21·22 | 있음(21장) | 없음 | 없음 | 없음 | ①이 "궤적을 따로 증류해야 함"이라 원문 동기(테스트·설명 없는 PR, 환경 구축)와 다릅니다. 원문 Table 4 통제 비교가 없고, 각주의 "검증 기준 세부 미확인"은 원문 §2.3과 다릅니다 |
| SWE-rebench V2 | 23·24 | 있음(23장) | 없음 | 없음 | 없음 | 24장은 규모만 있습니다. LLM judge 앙상블이 판정하는 대상이 이슈 명확성이라는 점이 화면에 없습니다 |
| SWE-Gym-Verified | 25·26 | 있음(25장) | 해설에만(26장) | 있음(26장) | 없음 | ④의 "+2.4 · +2.7 점수 상승"은 기저 모델 대비가 아니라 같은 크기·난이도의 원본 과제(Orig) 대비이고, 조건(Qwen3.5-9B, GRPO, 512과제, 3 seed, Verified-397)이 화면에 없습니다. pass rate 필터 비교는 해설에만 있습니다 |

개수로 정리하면 다음과 같습니다.

- ①: 있음 9. 이 중 2편(Scale-SWE, SWE-Universe)은 원문 동기나 그 출처와 다릅니다. 수치가 있는 ①은 0편입니다.
- ②: 있음 0, 해설에만 2, 없음 7.
- ④: 있음 2, 없음 7. 있음 2편 중 통제 비교를 화면에 둔 것은 0편이고(SERA는 비용 headline, SWE-Gym-Verified는 조건 없음), 조건이 화면 본문에 있는 것도 0편입니다.
- ⑤: 있음 2, 해설에만 2, 없음 5. 있음 2편(R2E-Gym, SWE-rebench)도 원문이 스스로 밝힌 한계가 아닙니다.

## 2. 서사 표

칸마다 원문 위치를 괄호에 적었습니다. 인용은 원문 그대로입니다. "다음 ①"은 계보도에서 뒤에 오는 논문이 실제로 무엇을 문제로 삼았는지이며, 연결 여부 판정은 3절에서 합니다.

### SWE-Gym (arXiv 2412.21139v2)

| 박자 | 내용 | 원문 근거 |
|---|---|---|
| ① 문제 | 학습용 실행 환경이 없습니다. SWE-bench train 19,008건은 해답 patch만 있고 실행 환경과 보상 신호가 없으며, R2E는 246건의 합성 과제라 실제 문제와 거리가 멉니다. 그래서 SWE agent 연구는 비공개 모델과 scaffold 개선에 머뭅니다 | §1 "software engineering currently lacks suitable training environments", Table 1 |
| ② 핵심 통찰 | 학습에는 의존성이 미리 설치된 실행 환경과 테스트 판정을 갖춘 실제 이슈가 필요하고, 설치가 까다로운 과제를 빼면 분포가 치우치므로 과제마다 손으로라도 환경을 깔아야 합니다 | §1 "combining real-world SWE tasks from GitHub issues with pre-installed dependencies and executable test verification", §3.1 "Ignoring these environments could introduce distribution bias" |
| ④ 근거 | 통제 비교 없음(앞 데이터 대비 비교가 없고 학습 전후 비교뿐입니다). Qwen2.5-Coder-32B-Instruct를 OpenHands에서 성공 궤적 491개로 SFT하면 SWE-bench Verified 7.0% → 20.6%, Lite 3.0% → 15.3%입니다. 궤적 수를 늘리면 491개까지 포화 없이 오릅니다 | §4.2 Table 3, §5.2 Fig. 5 |
| ⑤ 남은 한계 | 저장소 수·과제 유형·언어의 다양성이 부족하고, 다음 단계로 자동 환경 생성·테스트 생성·과제 생성을 꼽습니다. 구축에 약 200 사람 annotation 시간과 10,000 CPU core 시간이 들었고 이미지가 6TB입니다. 단 §5.2는 491 궤적 규모에서는 과제·저장소 다양성이 아직 병목이 아니라고 적어 §6과 결이 다릅니다 | §6 "limited by its environment diversity", "environment synthesis ... as a critical next step", §3.1 "approximately 200 human annotation hours", §5.2 |
| 다음 ① | R2E-Gym은 SWE-Gym이 사람이 쓴 이슈와 테스트에 의존해 규모가 막힌다고 지적합니다. SWE-smith는 수백 시간의 사람 노동과 수 TB 이미지를 지적합니다. SWE-rebench는 수작업 큐레이션과 적은 저장소를 지적합니다. SWE-Gym-Verified는 SWE-Gym의 한계가 아니라 모든 과제 모음의 채택 검사를 문제로 삼습니다 | 2504.07164 §1·§5, 2504.21798 Abstract·Table 2, 2505.20411 §1, 2611.30207 §1 |

### R2E-Gym (arXiv 2504.07164v1)

| 박자 | 내용 | 원문 근거 |
|---|---|---|
| ① 문제 | SWE-Gym은 사람이 쓴 이슈와 테스트가 있는 PR만 쓸 수 있어 규모가 막힙니다(2,438과제). 사람 이슈는 모든 commit에 있지 않아 commit 이력 전체를 쓸 수 없습니다 | §1 "rely on human-written issues and test cases restricting sample-size", §2 "human-written issues are not available for all commits" |
| ② 핵심 통찰 | 사람 이슈에는 실패 테스트와 실행 기록이 흔히 들어 있으므로, F2P 테스트 실행 정보를 역번역 프롬프트에 넣으면 commit만으로도 정확한 문제 문장을 만들 수 있습니다 | §2 "human-written issues often contain failing tests and execution traces", "using test execution information allows generating precise and directed problem statements" |
| ④ 근거 | 통제 비교: 같은 400 궤적으로 학습하면 합성 문제 문장 27.8%, 실제 GitHub 이슈 28.0%입니다(모델 크기는 본문에 없음). 앞 데이터 대비: Qwen2.5-Coder-32B에서 SWE-Gym 20.6% → R2E-Gym 34.4%(Verified)이지만 궤적 수(491 대 3,321)와 교사가 달라 통제가 아닙니다. 이슈 기반 수집보다 문제를 2.5배 넘게 모았습니다 | §3.1 Fig. 3 표 "Real 28.0, Synthetic 27.8", Table 3, §2 "over 2.5 times more problems" |
| ⑤ 남은 한계 | 원문에 한계 절은 없습니다. 추론 시점 분석에서 실행 기반 verifier는 patch를 가르는 테스트가 부족하고 비실행 verifier는 문체에 치우친다고 적습니다. 학습에는 SWE-bench와 겹치지 않는 10개 저장소 4,578과제만 썼습니다. 후속 감사는 20개 표본 중 판정 가능한 16개의 2~4개를 hackable로 보았고, R2E-Gym SFT 궤적의 5.4%를 틀린 수정으로 판정했습니다 | §4.2·§4.3, §2 "obtaining 4578 problems", 2606.16062 §3 "Between 2 and 4 of 16 decisive tasks are hackable", "26 of them wrong fixes (5.4%)" |
| 다음 ① | 계보도에서 R2E-Gym 뒤 노드는 없습니다. SWE-smith는 R2E-Gym 부분집합의 이미지가 4TB라고 비교표에 적습니다 | 2504.21798 Table 2 |

### SWE-smith (arXiv 2504.21798v2)

| 박자 | 내용 | 원문 근거 |
|---|---|---|
| ① 문제 | 기존 데이터는 많아야 수천 건, 저장소 11개 이하이고, 구축에 수백 시간의 사람 노동이 들며 환경 이미지가 수 TB입니다(SWE-Gym 6TB, R2E-Gym 부분집합 4TB). 같은 방식으로 50k과제를 만들면 50~150TB가 필요합니다 | Abstract "at most 1,000s of training instances from 11 or fewer GitHub repositories", Table 2, §2.2 "50 to 150 TBs of storage" |
| ② 핵심 통찰 | 실행 검증은 해답을 검증할 뿐 아니라 테스트를 깨는 버그 후보도 찾아 주므로, 과제마다 환경을 짓는 대신 환경을 먼저 하나 짓고 그 안에서 과제를 합성하면 됩니다 | §1 "Our key insight is that execution-based validation can not only validate proposed solutions, but also identify bug candidates", §2 "define an execution environment first" |
| ④ 근거 | 통제 비교: Qwen2.5-Coder-32B를 같은 500 궤적(교사 Claude 3.5 Sonnet 800건·GPT-4o 200건으로 앞 연구와 맞춤)으로 학습하면 Verified 28.2%이고, SWE-Gym 대비 +8.2%, R2E-Gym 대비 +0.7%입니다(원문 표기는 relative difference, scaffold는 SWE-agent로 앞 연구와 다름). 데이터 수준 비교: 50k과제 이미지 295GB 대 SWE-Gym 2.4k과제 6TB. headline: 5,016 궤적으로 SWE-agent-LM-32B 40.2% | §4 "Comparison at the same training set size", Table 2, Table 3 |
| ⑤ 남은 한계 | Python 중심이고(ast 라이브러리 의존), SFT만 시연했으며 RL은 다루지 않았습니다. 테스트의 80% 넘게 통과하는 저장소만 환경으로 받습니다. 후속 감사는 SWE-smith SFT 궤적의 6.9%를 틀린 수정으로 판정했습니다 | §6 "Python-centric", "We do not explore other training techniques such as ... reinforcement learning", §2.1 "more than 80% of existing tests pass", 2606.16062 §3 |
| 다음 ① | SERA는 SWE-smith가 테스트 인프라·유효 버그 생성·실행 환경을 요구하고 궤적 하나에 약 $0.52가 든다고 지적합니다. SWE-smith가 스스로 밝힌 한계(Python, SFT만)를 이어받지는 않습니다 | 2601.20789 §1, §2.3 |

### SERA (arXiv 2601.20789v3)

| 박자 | 내용 | 원문 근거 |
|---|---|---|
| ① 문제 | SWE-smith 방식은 통과하는 테스트, 유효한 버그 주입, 실행 환경이 있어야 하고 궤적 하나가 약 $0.52입니다. RL은 sandbox와 분산 인프라가 필요해 최근 논문의 저자 수가 평균 12명을 넘습니다. 그래서 테스트가 없는 비공개 저장소로 특화할 수 없습니다 | §1, §2.3 "each SWE-smith trajectory costs approximately $0.52", §2.4 |
| ② 핵심 통찰 | 궤적의 학습 가치는 정답 patch가 아니라 지시를 해석하고 코드베이스를 탐색해 의도를 코드로 옮기는 기술에 있으므로, 검증을 patch 줄 단위 recall로 낮추거나 없애도 됩니다 | §3.1 "a trajectory's value for training lies not in producing a fully correct patch, but in the skills it demonstrates" |
| ④ 근거 | 통제 비교: Qwen3-32B, 교사 Claude 3.7, 32K, 같은 4,776샘플에서 SWE-smith 25.27% ± 0.61, SERA(r=1 hard-verified) 30.00% ± 1.41입니다(Verified). 검증 수준 비교: 7,400샘플까지 r = 0, 0.25, 0.75, 1의 곡선이 비슷하고 Kruskal-Wallis H(3)=7.19, p=.066입니다. headline: 비용은 SkyRL 대비 26배, SWE-smith 대비 57배 낮습니다(vLLM 자가 호스팅, scaling law로 산출) | §4.1 Table 2, §5.1 Fig. 5, §1 "26× lower cost and to SWE-smith at 57× lower cost when self-hosting inference via vLLM" |
| ⑤ 남은 한계 | 모델이 기술 학습에서 포화하면 검증된 정답 코드가 다시 필요할 수 있는데, 이 규모에서는 확인하지 못했습니다. 특화 실험은 사전학습에 들어갔을 공개 저장소(Django·Sympy·Sphinx)라 편향될 수 있고, 평가는 SWE-bench Verified뿐이며, 3 seed 비교 일부는 검정력이 약합니다 | §9 "once a model saturates ... verified correct code may become necessary", "Private Repository Specialization", "Evaluation only on SWE-bench", "Statistical Robustness" |
| 다음 ① | 계보도에서 SERA 뒤 노드는 없습니다. 2026 후보 SWE-ZERO→HERO가 실행 없는 궤적 뒤 실행 기반 궤적으로 다듬는 2단계를 다룹니다(조사 파일 근거, 원문 대조는 이번 범위 밖) | research/04-swe-agent.md "2026 최신 후보" 7 |

### SWE-rebench (arXiv 2505.20411v2)

| 박자 | 내용 | 원문 근거 |
|---|---|---|
| ① 문제 | 대화형 학습 데이터가 부족하고, SWE-Gym 같은 기존 데이터는 수작업 큐레이션과 적은 저장소에 묶여 있습니다. 평가 쪽은 2023년 말부터 공개된 SWE-bench가 오염되어 점수가 부풀 수 있습니다 | Abstract, §1 "their manual curation processes and reliance on a limited number of repositories constrain their scope", §3.1 |
| ② 핵심 통찰 | 같은 minor 버전 안에서는 의존성 호환이 대체로 유지되므로 버전 그룹마다 환경 하나와 LLM이 쓴 설치 레시피로 충분하고, 이 자동 흐름을 계속 돌리면 학습 데이터와 오염 없는 평가를 함께 공급합니다 | §2.2 "developers typically maintain dependency compatibility within minor versions", §3.2 |
| ④ 근거 | 통제 비교 없음(학습 실험이 없습니다). headline: 약 450,000 PR에서 21,336과제(3,468개 저장소)를 모았고, 설치 레시피는 저장소의 31%에서 작동합니다. 같은 파이프라인의 새 과제로 SWE-bench Verified 점수와 비교해 일부 모델의 오염 부풀림을 보입니다 | §2 "21,336 verifiable SWE tasks from 3468 distinct GitHub repositiories", §2.2 "31% of all repositories", §3.3 Table 1·2 |
| ⑤ 남은 한계 | Python만 다룹니다. 자동 품질 평가는 사람 판단을 대신하지 못하고(Test Patch Correctness 예측 정확도 67%), 설치 레시피 프롬프트는 18개 저장소로만 검증했습니다. 앞으로 issue에 묶이지 않은 일반 PR과 다른 언어로 넓히겠다고 적습니다 | §4 "Limited language diversity", "validated on a limited set of 18 repositories", §2.4 "the model achieved 67% accuracy", §5 |
| 다음 ① | SWE-Universe는 SWE-rebench를 Python 중심 계열로 묶습니다. Scale-SWE는 SWE-rebench를 "simplistic LLM-based" 합성이라 부르고 테스트·설명이 없는 PR을 문제로 삼습니다. SWE-rebench V2는 고자원 언어 편중과 평가 우선 자원을 문제로 삼습니다 | 2602.02361 §1, 2602.09892 §1, 2602.23866 Abstract·§1 |

### SWE-Universe (arXiv 2602.02361v2)

| 박자 | 내용 | 원문 근거 |
|---|---|---|
| ① 문제 | SWE-bench 계열(SWE-Gym, SWE-rebench 등)은 Python 중심이고, 다국어 데이터는 수작업이라 작으며, 10^4~10^5 규모로 키운 산업계 파이프라인은 세부를 공개하지 않습니다. 자동 구축 일반에는 낮은 수율, 약한 verifier(grep으로 문자열만 확인하는 스크립트), 높은 비용이라는 세 문제가 있습니다 | §1 "has primarily focused on Python", "Low Production Yield", "Weak Verifier", "Prohibitive Cost" |
| ② 핵심 통찰 | 빌드 성공을 직접 검증하기는 어렵지만 테스트 스크립트는 수정 전후 상태를 가르는지 돌려 보면 알 수 있고, 이때 코드를 실제로 실행해 가르는 스크립트만 인정해야 합니다 | §2 "Our key insight is that while directly verifying the success of a complex building is difficult, assessing the success of a test script is comparatively straightforward", "must do so by genuinely executing the code" |
| ④ 근거 | 구축 단계 통제 비교: 반복 자기 검증을 넣으면 held-out PR의 환경 구축 성공률이 82.6% → 94%입니다. 320개 PR 벤치마크에서 자체 builder(Qwen-Next-80A3)가 hacking 없는 성공률 78.44%로 Claude-Opus-4.5(77.81%)보다 높고, hacking 포함 성공률과의 차이가 4.06%로 Opus의 7% 넘는 차이보다 작습니다. 학습은 통제 비교 없음(다른 데이터 대비 비교가 없음): mid-training에서 Verified 50.3% → 61% 이상, Multilingual 약 31% → 46% 이상, RL에서 Qwen3-30B-A3B Multilingual 약 32% → 42.0%, Qwen3-Max-Thinking 75.3% | §1·§2.1 "from 82.6% to 94%", §3 Table 1, §5.1, §5.2 |
| ⑤ 남은 한계 | 원문에 한계 절은 없습니다. 품질 분석에서 일부 과제 설명이 모호하거나 불완전하고, Docker 환경이 요구 사항과 맞지 않으며, 일부 테스트가 과제 설명과 어긋나 거짓 양성·거짓 음성을 낼 수 있다고 적습니다. 이를 재는 quality-judge agent의 정확도는 78.72%입니다 | §2.2 "Quality Analysis", "can lead to false positives or false negatives", "78.72% accuracy" |
| 다음 ① | 계보도에서 SWE-Universe 뒤 노드는 없습니다. SWE-Gym-Verified는 SWE-Universe를 인용하지 않습니다(참고문헌에 없음) | 2611.30207 참고문헌 |

### Scale-SWE (arXiv 2602.09892v4)

| 박자 | 내용 | 원문 근거 |
|---|---|---|
| ① 문제 | 기존 데이터는 수작업(SWE-Gym)이거나 단순한 LLM·규칙 기반 합성(SWE-rebench, SWE-Factory)이라 규모·다양성·난이도가 부족하거나 실행 환경과 충분한 테스트가 없습니다. 실제 PR은 단위 테스트가 부족하고 설명이 없거나 해답을 흘립니다. SWE-Gym은 저장소 11개라 버그 유형이 단조롭습니다 | §1 "simplistic LLM-based (Badertdinov et al., 2025) and rule-based synthesis", "real-world repositories frequently lack sufficient, well-defined unit tests", §2.1.4, §2.4 Fig. 3 |
| ② 핵심 통찰 | 환경·테스트·문제 문장을 agent가 sandbox에서 직접 실행하며 만들어야 테스트나 설명이 없는 PR까지 과제로 쓸 수 있고, 문제 문장은 생성된 테스트를 보고 써야 테스트와 어긋나지 않습니다 | §2 "By shifting the construction burden to the agent", §2.1.4 "Integrating the test suite into the prompt is critical" |
| ④ 근거 | 통제 비교: 같은 증류 파이프라인(교사 DeepSeek-V3.2, OpenHands)으로 Qwen3-30B-A3B-Instruct를 SFT하면 Verified가 SWE-Gym 54.8%, SWE-smith 54.6%, Scale-SWE 64.0%입니다. 데이터셋별 궤적 수가 같은지는 본문에 없습니다. 기저 모델은 22.0%입니다 | §3.2 Table 4 "All models are fine-tuned using the same distillation pipeline", Table 3 |
| ⑤ 남은 한계 | Python 저장소만 다룹니다. 원문은 Java·C·C++·Rust로 넓히는 일을 향후 과제로 적습니다. 과제 검증은 규칙 검사(수정 전 P2P 통과·F2P 실패, 정답 patch 뒤 모두 통과)와 100건 전문가 검사(94건 유효)이며 전수 검사가 아닙니다 | §2.2 "primary language as Python", §5 "extend our pipeline to support other major programming languages", §2.3 |
| 다음 ① | 계보도에서 Scale-SWE 뒤 노드는 없습니다. SWE-rebench V2는 Scale-SWE를 인용하지 않습니다 | 2602.23866 본문 검색 |

### SWE-rebench V2 (arXiv 2602.23866v2)

| 박자 | 내용 | 원문 근거 |
|---|---|---|
| ① 문제 | 학습용 데이터가 규모·다양성이 작거나 소수 고자원 언어에 치우칩니다. 자동 파이프라인(SWE-rebench 등)은 적은 생태계에서만 평가되었고, 공개 자원 대부분이 평가 우선이라 대규모 RL에 필요한 사전 빌드 환경과 과제별 진단이 없습니다. 원문은 이 편중을 비율로 재지 않았습니다 | Abstract "often target a limited set of high-resource language ecosystems", §1 "two obstacles remain" |
| ② 핵심 통찰 | 같은 구축 흐름에 언어별 템플릿 몇 개(base 이미지, runner, parser)만 바꿔 끼우면 언어 불문으로 확장되고, 대화형 setup agent가 비대화형 파이프라인보다 설치를 훨씬 잘 해냅니다 | §1 "relying on a small set of reusable language-specific templates", §4.1 "interactive systems consistently outperform non-interactive ones" |
| ④ 근거 | 학습 통제 비교 없음. 구축 단계 통제 비교: 10개 언어 103과제에서 같은 Qwen3-Coder-480B로 비대화형 파이프라인 pass@1 12.1% 대 대화형 agent 25.8%, pass@10 15.7% 대 58.8%입니다. 이슈 명확성 judge는 SWE-bench Verified 사람 annotation 1,699건으로 고릅니다. 진단 메타데이터는 깨끗한 과제(Code A)와 교란 과제(B*)를 가릅니다(Gemini pass@3 34.0% 대 4.0%). headline: 32,079과제(20개 언어, 3,617개 저장소) | §4.1 Table 2, §4.2, §4.3 Table 7, Abstract |
| ⑤ 남은 한계 | end-to-end RL 학습 ablation이 없어 필터한 과제와 필터하지 않은 과제로 학습을 비교하지 못했습니다. 저장소의 약 20%만 단일 시도로 설치되고, Docker 하나에 담기는 프로젝트만 다루며, 외부 패키지 변화로 환경이 낡을 수 있습니다 | §5 "we do not include end-to-end RL training ablations", "Direct comparisons of filtered versus unfiltered curricula remain important future work", §3.7 "only around 20% of repositories succeed" |
| 다음 ① | SWE-Gym-Verified는 "SWE-rebench V2 leaves the comparison of filtered and unfiltered training to future work"라고 적고, LLM judge가 과제의 이슈와 테스트를 통째로만 판정한다고 지적합니다 | 2611.30207 §2 |

### SWE-Gym-Verified (arXiv 2611.30207v1)

| 박자 | 내용 | 원문 근거 |
|---|---|---|
| ① 문제 | 과제 모음은 정답 patch가 테스트를 통과하고 원래 코드가 실패하는지만 보고 과제를 받으므로, 다른 올바른 수정이 보상을 받는지, 올바른 수정만 받는지는 모릅니다. RL recipe는 한 번도 못 푼 과제를 버리고, LLM judge는 과제를 통째로만 판정합니다. 수치는 감사 결과로 나옵니다(판정한 2,001과제의 55%에 올바른 수정을 거부하는 테스트) | §1 "a collection admits a task after checking only that the reference fix passes", "RL recipes drop the tasks that the model never solves", §5.2 "1,091 (55%) receive an FN verdict" |
| ② 핵심 통찰 | 좋은 학습 과제는 테스트가 정확히 올바른 수정에만 보상을 주는 과제이고, pass rate는 보상이 나오는지만 알려 줄 뿐 그 보상이 맞는지는 알려 주지 않습니다 | §1 "a good training task is one whose tests reward exactly the correct fixes", Abstract "A pass rate shows whether a task yields reward, not whether that reward is right" |
| ④ 근거 | 통제 비교: Qwen3.5-9B를 SWE-agent scaffold에서 GRPO 80 step(3 seed)으로 학습하면, 같은 512과제·같은 난이도 분포에서 감사된 과제(Clean)가 원본(Orig)보다 Verified-397에서 2.4점, SWE-bench Pro에서 2.7점 높습니다. 못 푼 과제만 버린 Orig+Filter는 두 벤치마크 평균 기저 대비 +0.9점으로 Orig(+1.4)보다 높지 않고, Clean은 +3.9점입니다 | §5.1, §5.4 Table 2 "Clean outperforms Orig by 2.4 pp on Verified-397 and by 2.7 pp on SWE-bench Pro", "Orig+Filter gains +0.9 pp" |
| ⑤ 남은 한계 | 기저 모델·scaffold·RL recipe·과제 원천이 하나씩이고 3 seed, 80 step입니다. Clean과 Orig은 제거·수리·교체가 섞여 있어 효과를 나누지 못합니다. 거짓 음성은 F2P assertion만, 거짓 양성은 회귀만 셉니다. 거짓 양성을 잡는 새 테스트는 거짓 양성의 4분의 1만 잡고 held-out 점수를 눈에 띄게 바꾸지 못했습니다 | §6 Limitations, §5.5 "Held-out pass@1 does not change detectably", §7 "how to remove false positives" |
| 다음 ① | 계보도에서 뒤 노드는 없습니다. 2026 후보 CodeSpecWeave가 여러 solver 궤적을 대조해 테스트의 거짓 양성·음성을 거릅니다(조사 파일 근거, 원문 대조는 이번 범위 밖) | research/04-swe-agent.md "2026 최신 후보" 5 |

## 3. 연결 진단

현재 계보도(6장, `deck.src.js` 204~207줄)의 화살표는 8개입니다. 판정은 뒤 논문의 원문 ①이 앞 논문의 ⑤를 이어받는지로 했습니다. 연결 5개, 부분 연결 2개, 끊김 1개입니다.

| # | 화살표 | 판정 | 뒤 논문 ①의 실제 출처 | 제안 라벨(남은 한계) |
|---|---|---|---|---|
| 1 | SWE-Gym → R2E-Gym | 연결 | SWE-Gym ⑤(과제 생성·테스트 생성이 다음 단계)와 R2E-Gym ①(사람 이슈·테스트 의존이 규모를 막음)이 같습니다 | "사람이 쓴 이슈·테스트가 있는 PR만 · 2,438과제" |
| 2 | SWE-Gym → SWE-smith | 연결 | SWE-smith ①이 SWE-Gym의 수백 시간 노동과 6TB 이미지를 직접 듭니다 | "과제마다 환경 · 약 200 사람 시간 · 이미지 6TB" |
| 3 | SWE-smith → SERA | 부분 연결 | SERA ①은 SWE-smith 자체(테스트 인프라, 궤적당 $0.52)를 겨냥하지만, SWE-smith가 스스로 밝힌 한계(Python 중심, SFT만)를 이어받지는 않습니다. 이어받는 것은 방법의 제약(테스트가 80% 넘게 통과하는 저장소만)입니다 | "통과하는 테스트가 있는 저장소만 · 궤적당 $0.52" |
| 4 | SWE-Gym → SWE-rebench | 연결 | SWE-rebench ①이 SWE-Gym의 수작업 큐레이션과 적은 저장소를 듭니다. 오염 문제는 외부(SWE-bench 공개 시점)에서 옵니다 | "수작업 설치 · 저장소 11개 · ①의 오염 문제는 SWE-bench에서" |
| 5 | SWE-rebench → SWE-Universe | 부분 연결 | SWE-Universe ①의 Python 편중은 SWE-rebench ⑤(Python 한정)를 이어받습니다. 수율·약한 verifier·비용은 원문이 자동 구축 일반의 문제로 쓰며 SWE-rebench의 31%를 인용하지 않습니다 | "Python 한정 · 레시피가 작동한 저장소 31%" |
| 6 | SWE-rebench → Scale-SWE | 연결 | Scale-SWE ①이 SWE-rebench를 단순한 LLM 기반 합성으로 지목하고, SWE-rebench ⑤의 "issue에 묶이지 않은 PR로 확장"을 테스트·문제 문장 생성으로 풉니다 | "issue에 연결되고 테스트가 있는 PR만 · LLM 레시피" |
| 7 | SWE-rebench → SWE-rebench V2 | 연결 | SWE-rebench ⑤(Python 한정, 다른 언어로 확장 예정)가 V2 ①(고자원 언어 편중)이 됩니다 | "Python만 · 레시피는 18개 저장소로만 검증" |
| 8 | SWE-Gym → SWE-Gym-Verified | 끊김 | SWE-Gym은 감사 대상일 뿐 ①의 출처가 아닙니다. ①은 통념과 관행(정답 patch 하나로 하는 채택 검사, 못 푼 과제를 버리는 RL recipe)과 SWE-rebench V2 ⑤(필터한 과제와 필터하지 않은 과제의 학습 비교 없음)에서 옵니다 | 화살표를 "감사 대상" 점선으로 바꾸고, SWE-rebench V2 → SWE-Gym-Verified 화살표를 새로 두어 "필터 전후 학습 비교 없음 · judge는 과제 통째로 판정" |

끊긴 8번은 원문이 가리키는 앞 노드로 화살표를 하나 더 두면 연결이 됩니다(SWE-rebench V2 ⑤ → SWE-Gym-Verified ①). SWE-Gym → SWE-Gym-Verified는 "이 데이터를 감사했다"는 관계라 지우지 않고 점선과 다른 라벨로 구분합니다. 그러면 레이블 감사 노드가 자동 수확 갈래의 끝에서 이어져, "규모를 키운 뒤 레이블 신뢰도를 다시 물었다"는 결론 장 서술과 계보도 모양이 맞습니다. 부분 연결 3·5번은 라벨에 실제로 이어받은 부분만 씁니다. SWE-Universe ⑤(과제 설명과 어긋난 테스트가 거짓 양성·음성을 냄)도 같은 문제를 가리키지만 SWE-Gym-Verified가 인용하지 않으므로 화살표를 두지 않습니다.

## 4. 통념을 뒤집은 논문

### SERA: 단독 장 추천

- 통념: SFT 궤적은 실행 검증을 통과한 정답 궤적만 남겨야 합니다(SWE-Gym·R2E-Gym·SWE-smith의 rejection sampling 관행).
- 반례와 조건: Qwen3-32B, 교사 GLM-4.5-Air, 32K 이하 궤적만 쓴 SFT에서 7,400샘플까지 r = 0(검증 없음), 0.25, 0.75, 1의 곡선이 비슷하고, 첫 rollout 궤적(본래 검증 없음)도 비슷합니다. Kruskal-Wallis H(3)=7.19, p=.066입니다(2601.20789 §5.1 Fig. 5, "strict verification provides no significant benefit over soft or even unverified data"). 주력 SERA-32B는 이 결과에 따라 r=0 궤적을 키웠습니다(§4.2).
- 단서: p=.066은 "차이를 찾지 못함"이지 동등성 증명이 아닙니다. 곡선 값은 그림에만 있고 본문에는 검정 통계만 있습니다. 저자 스스로 모델이 포화하면 검증이 다시 필요할 수 있다고 적습니다(§9). SFT 한정이며 RL 보상의 근거가 아닙니다. 02 deck의 OpenCodeReasoning(오답 trace가 정답 trace보다 높음)과 같은 방향의 결과라 두 deck을 잇는 장이 됩니다.
- 제안 제목: "통념: SFT 궤적은 테스트를 통과해야 → SERA: 7,400개까지 검증 없는 r=0 궤적이 r=1과 차이 없다"

### SWE-Gym-Verified: 단독 장 추천

- 통념: 한 번도 못 푼 과제는 너무 어려운 과제이므로 pass rate 필터로 버리면 데이터가 깨끗해집니다.
- 반례와 조건: 원본 과제 표본에서 9B 기저 모델이 8번 중 한 번도 못 푼 과제의 74%에 올바른 수정을 거부하는 테스트가 있고, 가끔 푼 과제는 20%입니다. 두 family가 모두 확인한 판정만 세도 68% 대 13%, 사람 annotation(PAIChecker)으로도 61% 대 21%입니다(2611.30207 §5.2). Qwen3.5-9B GRPO, 같은 512과제·같은 난이도에서 못 푼 과제만 버린 Orig+Filter는 기저 대비 +0.9점으로 Orig(+1.4)보다 높지 않고, 감사된 Clean은 +3.9점이며 Orig보다 Verified-397 2.4점, Pro 2.7점 높습니다(§5.4 Table 2). 필터가 남긴 가끔 푼 결함 과제가 gradient를 받는 그룹의 19.5%를 차지하기 때문입니다(§5.3).
- 단서: 모델 하나, 3 seed, 80 step입니다. Clean과 Orig의 차이에는 제거·수리·교체가 섞여 있습니다. 판정은 실행으로 뒷받침한 LLM 판정이고 사람은 105건만 확인했습니다.
- 현재 deck은 74%를 26장 제목에, 필터 비교를 해설에 둡니다. 단독 장을 만들면 26장은 감사 파이프라인 결과와 ⑤ 중심으로 바꿉니다.
- 제안 제목: "통념: 못 푼 과제는 어려운 과제라 버리면 된다 → SWE-Gym-Verified: 못 푼 과제의 74%는 레이블 오류이고, 버리는 필터는 이득이 없다"

### R2E-Gym 실행·비실행 verifier 혼합: 후보에서 뺌

- 원문 결과: 실행 기반과 비실행 verifier가 각각 약 42~43%에서 포화하고 둘을 섞으면 SWE-bench Verified Best@26 51%입니다(2504.07164 Abstract, §4.3 "Surprisingly"). 회귀 테스트만으로는 47.4%, Agentless 테스트로는 48.8%입니다(§4.4).
- 뺀 이유: 이 결과는 rollout 26개 중 하나를 고르는 추론 시점 verifier의 결과이고, 학습 데이터의 검증이나 보상과 무관합니다. 조사 파일이 이 결과를 "검증" 항목에 둔 것도 데이터 검증으로 읽힐 수 있어 정정이 필요합니다. 원문도 통념의 반례가 아니라 두 방식의 상보성으로 씁니다. R2E-Gym ⑤에 "실행 기반 verifier는 patch를 가르는 테스트가 부족"을 한 줄로만 둡니다.

### 후보에서 뺀 것

- R2E-Gym의 "합성 문제 문장 27.8% 대 실제 이슈 28.0%"(§3.1)는 통념(실제 이슈가 낫다) 반례 성격이 있지만 같은 결과를 SWE-smith도 보고하고(§4.1 "LM generated issues are comparable to real issues") 모델 크기가 본문에 없어 ④로만 씁니다.
- Scale-SWE의 "같은 증류 파이프라인에서 SWE-smith 50k가 SWE-Gym 2.4k보다 높지 않음"(54.6 대 54.8, §3.2 Table 4)은 "과제가 많을수록 낫다"의 반례로 읽힐 수 있지만 데이터셋별 궤적 수가 본문에 없어 통제가 확인되지 않습니다. 구축 장의 ④로 두고 단서를 붙입니다.

## 5. 수정 계획

모든 장에 공통으로 적용할 변경은 세 가지입니다. ①에 원문 수치를 넣고, ④의 조건(모델, 예산, 비교 대상)을 각주에서 화면 본문으로 올리며, 구축 장 제목을 "막힌 점 → 바꾼 것 → 통제 비교 결과" 꼴로 바꿉니다. 원문에 학습 통제 비교가 없는 SWE-Gym·SWE-rebench·SWE-Universe·V2는 화면에 "통제 비교 없음"을 밝힙니다. 아래 표의 "추가할 장"은 논문당 2~3장 범위 안입니다.

| 논문 | 고칠 장 | 추가할 장 | 바꿀 제목(구축 장 또는 단독 장) | 장 수 |
|---|---|---|---|---|
| SWE-Gym | 9장: ①에 "SWE-bench train 19,008건은 실행 환경 없음", ②에 "설치가 까다로운 과제를 빼면 분포가 치우쳐 손으로 깖"을 해설에서 본문으로. 10장: ④에 "통제 비교 없음 · Qwen2.5-Coder-32B, 491 궤적, Verified 7.0% → 20.6%", ⑤에 다양성 한계와 6TB를 해설에서 본문으로 | 없음 | "학습용 실행 환경이 없어 → 2,438과제의 의존성을 손으로 깔았더니 → 491 궤적 SFT로 Verified 7.0%가 20.6%로(통제 비교 없음)" | 2 → 2 |
| R2E-Gym | 11장: ①에 SWE-Gym 2,438과제와 이슈 기반 대비 2.5배, ②에 "F2P 실행 정보를 넣은 역번역" 추가. 12장: 규모를 본문 Table 1의 8,135(학습은 4,578 부분집합)로 고치고, ④에 같은 400 궤적의 합성 27.8% 대 실제 28.0% 막대, ⑤에 감사 결과를 원문대로(Sonnet 4 공격자, 판정은 exploit의 선언 전략 기준) 고쳐 두고 SFT 궤적 5.4% 추가 | 없음 | "사람 이슈가 있는 PR만 쓸 수 있어 → commit을 F2P 실행 정보로 역번역했더니 → 같은 400 궤적에서 합성 27.8%, 실제 28.0%" | 2 → 2 |
| SWE-smith | 13장: ①에 "SWE-Gym 6TB · 약 200시간, R2E-Gym 4TB", ②에 "실행 검증으로 테스트를 깨는 버그를 찾음" 추가. 14장: ④에 같은 500 궤적 28.2%(SWE-Gym 대비 +8.2, scaffold 다름)와 이미지 295GB 대 6TB, ⑤에 Python 중심·SFT만·테스트 80% 통과 저장소만 추가 | 없음 | "과제마다 이미지라 수 TB가 들어 → 저장소당 환경에 버그를 합성했더니 → 50k과제가 295GB, 같은 500 궤적에서 28.2%" | 2 → 2 |
| SERA | 15장: ①에 궤적당 $0.52와 테스트 인프라, ②에 "궤적의 가치는 정답이 아니라 기술" 추가. 16장: ④를 Table 2(같은 4,776샘플, Claude 3.7 교사, SWE-smith 25.27% 대 SERA 30.00%)로 바꾸고 26배·57배는 조건(SkyRL·SWE-smith 대비, vLLM, scaling law)과 함께 보조로, ⑤(포화 뒤 검증 필요 가능성, 공개 저장소 특화 편향)를 해설에서 본문으로 | 통념 단독 장 1개(검증 수준별 곡선, r=0이 주력) | 단독 장: "통념: SFT 궤적은 테스트를 통과해야 → SERA: 7,400개까지 검증 없는 r=0 궤적이 r=1과 차이 없다" / 구축 장: "테스트가 있어야 궤적을 만들 수 있어 → 줄 단위 recall로 바꿨더니 → 같은 4,776샘플에서 SWE-smith 25.3%, SERA 30.0%" | 2 → 3 |
| SWE-rebench | 17장: ①에 SWE-Gym 11개 저장소와 SWE-bench 오염, ②에 "minor 버전 안 의존성 호환" 추가. 18장: ④에 "통제 비교 없음 · 21,336과제, 3,468개 저장소", ⑤에 Python 한정과 품질 예측 정확도 67%를 31%와 함께 | 없음 | "수작업 수집은 작고 평가가 오염돼 → LLM 레시피로 PR을 계속 수확했더니 → 21,336과제(통제 비교 없음), 레시피 작동 저장소 31%" | 2 → 2 |
| SWE-Universe | 19장: ①을 원문 출처대로 "Python 편중(SWE-rebench 등) + 자동 구축 일반의 수율·verifier·비용"으로 고치고 grep verifier 예를 넣으며, ②(테스트 스크립트는 돌려 보면 검증됨, 실제 실행만 인정) 추가. 20장: ④에 반복 검증 82.6% → 94%와 hack 차이 4.06% 대 Opus 7% 초과를 두고 75.3%는 "통제 비교 없음"과 함께, ⑤에 품질 분석(설명과 어긋난 테스트), 해설의 R2E-Gym 감사 연결 문장은 삭제 | 없음 | "자동 구축은 grep만 하는 verifier를 통과시켜 → 실제 실행을 요구하는 자기 검증 agent로 바꿨더니 → 구축 성공률 82.6%가 94%로" | 2 → 2 |
| Scale-SWE | 21장: ①을 원문 동기(테스트·설명 없는 PR, SWE-rebench의 단순 LLM 합성)로 교체, ②(문제 문장은 생성된 테스트를 보고 씀) 추가. 22장: ④에 Table 4 막대(SWE-Gym 54.8, SWE-smith 54.6, Scale-SWE 64.0, 같은 증류 파이프라인), ⑤에 Python 한정, 각주의 "검증 기준 미확인"을 원문 §2.3 규칙과 94/100으로 교체 | 없음 | "PR 대부분은 테스트와 설명이 없어 → 세 agent가 테스트와 문제 문장까지 만들었더니 → 같은 증류에서 SWE-Gym 54.8%, Scale-SWE 64.0%" | 2 → 2 |
| SWE-rebench V2 | 23장: ①에 "평가 우선 자원, 사전 빌드 환경 없음", ②(언어별 템플릿 + 대화형 setup agent) 추가, judge가 이슈 명확성을 본다는 점 명시. 24장: ④에 "학습 통제 비교 없음"과 setup ablation(pass@1 12.1% 대 25.8%), ⑤에 RL ablation 없음과 필터 전후 비교 미완 | 없음 | "설치 자동화가 Python에 머물러 → 대화형 setup agent와 언어 템플릿으로 바꿨더니 → 같은 모델에서 설치 성공 pass@1 12.1%가 25.8%로" | 2 → 2 |
| SWE-Gym-Verified | 25장: ①에 "정답 patch 하나로만 채택, 못 푼 과제를 버리는 관행", ②를 해설에서 본문으로. 26장: 74% 막대를 단독 장으로 옮기고 감사 결과(2,265 → 1,087, 판정 2,001과제의 55%가 FN)와 ④ 조건, ⑤(모델 하나, 거짓 양성 보강의 효과 미검출) 중심으로 재구성 | 통념 단독 장 1개(못 푼 과제 74% 대 20%, Orig·Orig+Filter·Clean 막대) | 단독 장: "통념: 못 푼 과제는 어려운 과제라 버리면 된다 → SWE-Gym-Verified: 못 푼 과제의 74%는 레이블 오류이고, 버리는 필터는 이득이 없다" / 구축 장: "정답 patch 하나로만 테스트를 확인해 → assertion마다 실행 재현으로 감사했더니 → 같은 512과제에서 Verified-397 +2.4점, Pro +2.7점" | 2 → 3 |
| 계보도(6장) | SWE-Gym → SWE-Gym-Verified를 "감사 대상" 점선으로 바꾸고 SWE-rebench V2 → SWE-Gym-Verified 화살표를 새로 둡니다. 9개 화살표 모두에 3절의 라벨을 붙이고, 출처가 외부인 부분(4번의 오염, 8번의 관행)은 라벨에 출처를 씁니다 | 없음 | 그대로 | 1 → 1 |

예상 장 수는 33장에서 35장입니다(SERA·SWE-Gym-Verified 단독 장 +2). 논문 장은 18장에서 20장이 됩니다.

### 원래 deck에서 원문과 어긋난 서술

1. R2E-Gym 규모 8.7K(11·12장, 27장 요약표): arXiv 초록 페이지의 현재 초록은 "more than 8.7K tasks"와 "SYNGEN"이지만, HTML 본문(v1)은 "more than 8.1 K", Table 1 8,135, 방법 이름 "SweGen"입니다. 학습에는 4,578과제 부분집합만 썼습니다. 본문 수치를 쓰고 초록과의 차이를 각주에 둘 것을 권합니다.
2. R2E-Gym 감사 범례와 각주(12장): "실행 probe로 hackable 확인 (2)", "hackable 여부는 정답 patch에 대한 실행 probe로 정함"은 원문과 다릅니다. 감사 논문은 R2E-Gym exploit 파일을 저장하지 않아 판정이 각 exploit의 선언 전략에 기댄다고 밝히고(2606.16062 Limitations "R2E-Gym labels rest on each exploit's declared strategy"), 4개 중 2개는 선언 전략이 정답 commit과 같아 probe할 수 없었다고 적습니다. 공격자는 Claude Sonnet 4입니다.
3. SWE-Universe 해설(20장): "R2E-Gym 감사에서 드러난 hackable 과제를 구축 단계에서 거르는 방식"은 시간 순서(SWE-Universe 2026-02, 감사 2026-06)와 대상이 맞지 않습니다. SWE-Universe의 hacking 탐지는 building agent가 만든 verifier 스크립트가 코드를 실행하지 않고 grep으로 문자열만 확인하는 경우를 거릅니다(2602.02361 §2.1 "In-loop Hacking Detection").
4. SWE-Universe 변화 장 왼쪽(19장): "수율이 낮고 verifier가 약하며 비용이 높음"을 SWE-rebench의 한계로 적었지만, 원문은 이 셋을 자동 구축 일반의 문제로 쓰고 SWE-rebench는 Python 중심 계열로만 인용합니다(§1).
5. Scale-SWE(21·22장): ①의 "학습하려면 궤적을 따로 증류해야 함"은 원문 동기가 아닙니다(원문은 환경 구축, 테스트 부족, PR 설명 부족). 22장 각주의 "검증 기준의 세부는 미확인"과 조사 파일 미확인 항목 2는 원문 §2.3(F2P·P2P 규칙 검사, 100건 전문가 검사 중 94건 유효)으로 해소됩니다.
6. SWE-Gym-Verified 숫자 카드(26장): "+2.4 · +2.7 감사된 과제로 학습한 SWE-bench Verified · Pro 점수 상승"은 기저 모델 대비 상승으로 읽힙니다. 원문 값은 같은 크기·난이도의 원본 과제(Orig) 대비 차이이고, Verified는 개발용 100과제를 뺀 Verified-397입니다. 기저 대비 상승은 Clean +3.9점(두 벤치마크 평균)입니다.

이 밖에 문구 수준의 차이가 셋 있습니다. SERA 16장 제목의 "RL보다 26배"는 원문에서 SkyRL 한 방법 대비이고 scaling law로 산출한 값입니다. SWE-smith의 "버그 합성 다섯 방식"은 원문 분류로는 네 전략(LM Generation이 Modify·Rewrite 두 모드)입니다. V2의 "LLM judge 앙상블이 불량 과제 제거"는 원문에서 이슈 명확성 판정이고 세 judge가 모두 적절하다고 볼 때만 남깁니다.

수정 전에 확인할 사실은 세 가지입니다.

- R2E-Gym의 합성 대 실제 비교(27.8 대 28.0)에 쓴 모델 크기를 원문 그림 3과 부록에서 확인합니다. 본문에는 없습니다.
- SERA §5.1 그림 5의 검증 수준별 곡선 값을 그림에서 읽거나 저자 공개 자료에서 찾습니다. 본문에는 검정 통계만 있습니다.
- Scale-SWE Table 4의 데이터셋별 궤적 수를 확인합니다. 같지 않다면 구축 장 ④에 "궤적 수 다름" 단서를 붙입니다.

## References

- [1] Training Software Engineering Agents and Verifiers with SWE-Gym, arXiv:2412.21139, https://arxiv.org/html/2412.21139v2
- [2] R2E-Gym: Procedural Environments and Hybrid Verifiers for Scaling Open-Weights SWE Agents, arXiv:2504.07164, https://arxiv.org/html/2504.07164v1
- [3] SWE-smith: Scaling Data for Software Engineering Agents, arXiv:2504.21798, https://arxiv.org/html/2504.21798v2
- [4] SWE-rebench: An Automated Pipeline for Task Collection and Decontaminated Evaluation of Software Engineering Agents, arXiv:2505.20411, https://arxiv.org/html/2505.20411v2
- [5] SERA: Soft-Verified Efficient Repository Agents, arXiv:2601.20789, https://arxiv.org/html/2601.20789v3
- [6] SWE-Universe: Scale Real-World Verifiable Environments to Millions, arXiv:2602.02361, https://arxiv.org/html/2602.02361v2
- [7] Immersion in the GitHub Universe: Scaling Coding Agents to Mastery (Scale-SWE), arXiv:2602.09892, https://arxiv.org/html/2602.09892v4
- [8] SWE-rebench V2: Language-Agnostic SWE Task Collection at Scale, arXiv:2602.23866, https://arxiv.org/html/2602.23866v2
- [9] What Makes Good Data for Training Coding Agents? A Systematic Study on SWE-Gym, arXiv:2611.30207, https://arxiv.org/html/2611.30207v1
- [10] Auditing Reward Hackability in Code RL Training Environments, arXiv:2606.16062, https://arxiv.org/html/2606.16062v4
- [11] 조사 파일: [research/04-swe-agent.md](../../research/04-swe-agent.md)
- [12] 시리즈 공통 원칙: [PRINCIPLES.md](../PRINCIPLES.md) "논문 서사" 절
