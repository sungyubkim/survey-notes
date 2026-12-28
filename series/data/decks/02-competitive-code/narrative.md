# Competitive Code deck 논문 서사 진단

이 문서는 [PRINCIPLES.md](../PRINCIPLES.md)의 "논문 서사" 절을 02 Competitive Code deck에 적용하기 전에 만든 진단입니다. 현재 deck([deck.src.js](deck.src.js), 2026-12-21 빌드, 37장)의 화면 본문에 다섯 박자 중 ①②④⑤가 있는지 판정하고, 빠진 칸을 원문으로 채운 서사 표와 계보도 연결 진단, 수정 계획을 둡니다. 원문 확인은 2026-12-21에 arXiv HTML 본문을 직접 읽어 했고, 칸마다 arXiv ID와 절·표 위치를 적었습니다.

결론부터 적습니다. 핵심 논문 10편 모두 ①은 첫 장 화면에 있지만, ②는 1편(OpenCodeReasoning)에만 있고 ④는 5편, ⑤는 3편에만 있습니다. 계보도 화살표 9개 중 5개는 앞 논문의 ⑤가 뒤 논문의 ①로 이어지지 않습니다. 단독 장 후보는 OpenCodeReasoning과 HardTests 두 편이 확실하고 X-Coder는 조건부입니다. 수정하면 37장이 39장(X-Coder 단독 장까지 받으면 40장)이 됩니다.

## 1. 진단표

장 번호는 렌더 순서입니다(9장 CodeContests 변화 장부터 28장 NVIDIA 구축 장까지가 논문 장). 판정은 제목과 화면 본문만 봅니다. 해설(cue)과 각주(foot)에만 있으면 그렇게 적습니다. "있음"이라도 원문과 내용이 다르거나 수치·조건이 빠진 경우는 비고에 적었습니다.

| 논문 | 장 | ① 문제 | ② 핵심 통찰 | ④ 근거 | ⑤ 남은 한계 | 비고 |
|---|---|---|---|---|---|---|
| CodeContests | 9·10 | 있음(9장) | 없음 | 없음 | 있음(10장) | ①은 "테스트가 적어 오답이 통과하기 쉬움"뿐이고 원문의 APPS false positive 60%가 없습니다. 10장은 규모와 CodeContests+가 잰 validator 통과율 67.1%만 있고 원문 Table 2(FP 62% → 4%)가 없습니다 |
| TACO | 11·12 | 있음(11장) | 없음 | 없음 | 있음(12장) | ⑤는 12장 제목과 막대(HardTests가 잰 RL 하락)입니다. 그 대응 문구는 해설에만 있어 장 구성 5항을 어깁니다 |
| OpenCodeReasoning | 13·14 | 있음(13장) | 있음(13장) | 있음(14장) | 없음 | ①이 "추론 과정이 없음"이라 원문 동기(공개 증류 데이터 부재)와 다릅니다. ④는 흐름 상자의 "걸면 정확도가 떨어져 생략"뿐이고 Table 3 수치가 없습니다 |
| AceCoder | 15·16 | 있음(15장) | 없음 | 없음 | 해설에만(16장) | 16장은 규모만 있고 원문 Table 4 RL 결과가 없습니다 |
| KodCode | 17·18 | 있음(17장) | 없음 | 없음 | 해설에만(18장) | ①이 "분기를 건드리는지 모름"이라 원문 동기(넓이와 검증 중 하나만 갖춤)와 다릅니다. ⑤ 해설은 DeepCoder의 평가이고 원문의 한계(LiveCodeBench-Hard)가 아닙니다 |
| rStar-Coder | 19·20 | 있음(19장) | 없음 | 있음(20장) | 없음 | ②는 방법(생성기 + 합의)만 있고 왜 합의가 맞는지가 없습니다. ④의 조건(64문제, 입력 3,150개)이 화면에 없습니다 |
| HardTests | 21·22 | 있음(21장) | 없음 | 있음(22장) | 없음 | ④ 조건(Qwen3-4B, LiveCodeBench-105)은 각주에만 있고 "같은 약 5k 문제, 테스트만 다름"이라는 통제 조건은 어디에도 없습니다 |
| CodeContests+ | 23·24 | 있음(23장) | 없음 | 있음(24장) | 없음 | ④ 조건(Qwen2.5-32B, HQ 부분집합)은 각주에만 있습니다 |
| X-Coder | 25·26 | 있음(25장) | 없음 | 없음 | 없음 | 26장은 headline 67.5%만 있고 "통제 비교 없음" 표기도, 원문에 있는 통제 비교(Table 2·5)도 없습니다. 해설의 "공개본 주의"는 한계가 아닙니다 |
| NVIDIA Gold-Medal | 27·28 | 있음(27장) | 없음 | 있음(28장) | 있음(28장) | ①(subtask 채점·보조 파일을 담지 못함)은 원문에서 확인하지 못했습니다. ⑤는 제목 "주로 SFT에서 올랐습니다"로 암시만 하고 원문의 한계 문장이 없습니다 |

개수로 정리하면 다음과 같습니다.

- ①: 있음 10. 이 중 2편(OpenCodeReasoning, KodCode)은 원문 동기와 다르고 1편(NVIDIA)은 원문 근거를 찾지 못했습니다. 수치가 있는 ①은 0편입니다.
- ②: 있음 1, 없음 9.
- ④: 있음 5, 없음 5. 있음 5편 중 조건이 화면 본문에 있는 것은 0편입니다(모두 각주).
- ⑤: 있음 3, 해설에만 2, 없음 5.

## 2. 서사 표

칸마다 원문 위치를 괄호에 적었습니다. 인용은 원문 그대로입니다. "다음 ①"은 계보도에서 뒤에 오는 논문이 실제로 무엇을 문제로 삼았는지이며, 연결 여부 판정은 3절에서 합니다.

### CodeContests (AlphaCode, arXiv 2203.07814)

| 박자 | 내용 | 원문 근거 |
|---|---|---|
| ① 문제 | 기존 데이터의 테스트가 오답을 통과시킵니다. APPS는 테스트를 통과한 프로그램의 60%, HumanEval은 30%가 실제로는 오답(false positive)입니다 | §1 "30% or more programs which pass all tests but are not actually correct", §3.2.1 Table 2 |
| ② 핵심 통찰 | false positive는 테스트 커버리지가 결정하고, 문제당 테스트 수의 평균만으로는 커버리지를 보장하지 못합니다 | §3.2.1 "Lack of test coverage leads to 'false positives'", "A high average number of tests per problem does not necessarily indicate exhaustive tests" |
| ④ 근거 | 데이터 수준 통제 비교: 같은 CodeContests 문제에서 원본 테스트(문제당 12.4개)의 FP 62%가 입력 변형 생성 테스트와 필터(문제당 203.7개) 뒤 4%로 내려갑니다. 조건: 1B 모델이 푼 검증 split 50문제를 문제당 해답 하나씩 사람이 검사. 모델 학습 수준의 ablation은 없습니다 | §3.2.1 Table 2와 캡션, "generated tests and filtering reduced our false positive rates from 62% to 4%" |
| ⑤ 남은 한계 | 느리지만 의미상 맞는 해답이 여전히 통과합니다(FP 또는 slow 비율 46%). 6.3% 문제는 테스트 200개를 다 만들지 못했고, 다중 정답 문제 처리도 약점으로 꼽습니다. 변형 입력의 제약 위반(67.1%만 유효)은 원문이 아니라 CodeContests+(2506.05817 §4.2)가 뒤에 잰 값입니다 | §3.2.1 "slow but semantically correct solutions are accepted", "we failed to generate the full set of 200 tests for 6.3% of problems", §5.1 |
| 다음 ① | TACO는 APPS·CodeContests 테스트셋 품질(사람 해답 부재, 중복)과 라벨 부재를 문제로 삼습니다. CodeContests+는 이 데이터의 변형 테스트가 제약을 깬다는 점을 문제로 삼습니다 | 2312.14852 §1, 2506.05817 §4.2 |

### TACO (arXiv 2312.14852)

| 박자 | 내용 | 원문 근거 |
|---|---|---|
| ① 문제 | 평가 과제가 포화했고(HumanEval pass@1 94.4, MBPP 81.1), APPS·CodeContests 테스트셋에는 Python 해답이 없는 문제가 각각 24.7%, 26.1%이며, 알고리즘·난이도 라벨이 없습니다 | §1 "Low Difficulty of Evaluation Tasks", "Test Set Quality Issues", "Lack of Fine-Grained Indicators", §3.2.2 Table 3 |
| ② 핵심 통찰 | 알고리즘·기법·난이도 같은 세밀한 라벨이 코드 생성 학습과 평가를 개선합니다 | §1 "enhanced algorithmic annotations have the potential to improve progress" |
| ④ 근거 | 약한 통제 비교: starcoder-1b LoRA를 전체 학습셋으로 학습한 것과 기술별 부분집합으로 학습한 것을 비교하면 Sorting 0.7 → 1.5, Greedy 0 → 0.36이고 DP 등은 0 → 0입니다. 부분집합 크기와 라벨 효과가 섞여 있고 실행 1회이며 지표 이름이 표에 없습니다. TACO와 APPS를 같은 모델로 비교한 실험은 없습니다 | §5.2 Table 6, "utilizing the TACO training set, which has fine-grained labels, can specifically enhance the performance" |
| ⑤ 남은 한계 | 원문이 밝힌 한계는 TACO로 학습하면 APPS·CodeContests를 벤치마크로 쓸 수 없다는 오염 문제입니다. TACO 테스트 자체의 품질은 원문에서 재지 않았고, HardTests가 뒤에 TACO 테스트로 GRPO를 하면 Qwen3-4B의 LiveCodeBench-105 pass@1이 38.48에서 36.95로 떨어짐을 보였습니다 | §6 "it is not suitable to use APPS and CodeContest as benchmarks", 2505.24098 §5.2 Table 3 |
| 다음 ① | AceCoder는 TACO 원천이 사전학습에 이미 많이 노출됐다고 지적합니다. HardTests는 TACO가 LLM에게 입력을 직접 쓰게 한다고 지적하고 TACO 테스트로 RL한 하락을 근거로 씁니다 | 2502.01718 §1, 2505.24098 §1·§5.2 |

### OpenCodeReasoning (arXiv 2504.01943)

| 박자 | 내용 | 원문 근거 |
|---|---|---|
| ① 문제 | 추론 모델 증류의 진전이 비공개 데이터에 갇혀 있고 큐레이션·필터링 세부가 공개되지 않습니다. 공개된 소규모 SFT 연구(17k~114k 샘플)는 수학 중심이라 코드 벤치마크 평가가 드뭅니다. 교사인 R1도 LiveCodeBench hard 과제의 40%를 넘게 풀지 못합니다 | Abstract "remains locked behind proprietary datasets or lacks details on data curation", §2.4 |
| ② 핵심 통찰 | SFT 데이터 품질은 해답 정확성보다 문제(지시)의 다양성과 난이도가 결정합니다 | Abstract "prioritize instruction diversity over solution correctness", §2.4 "simply increasing the number of unique, varied, and difficult questions" |
| ④ 근거 | 통제 비교: Qwen2.5-14B-Instruct SFT에서 같은 크기 151,251샘플끼리 비교하면 정답만 LiveCodeBench 47.0, 오답만 52.3입니다. 필터 없음(445,618샘플)은 54.1입니다. CodeContests 점수도 15.34 / 15.53 / 16.59로 같은 순서입니다. 필터 없음 대 정답만은 샘플 수가 약 3배 달라 순수한 통제가 아닙니다 | §4.1 Table 3, "fine-tuning on incorrect solutions results in higher accuracy than on correct solutions" |
| ⑤ 남은 한계 | 원문에 한계 절은 없습니다. 본문에 적힌 한계는 해답이 unit test를 통과하지 못할 수 있다는 점, 벤치마크 근접 중복 90건을 검토 후 남긴 점, 규모를 늘릴 때 어디서 포화할지 모른다는 점입니다. RL을 하지 않은 점은 원문이 한계로 적지 않았습니다 | §4.1 "its outputs may contain errors, failing to pass unit tests", §2.1, §2.4 "it remains to be seen when the model's improvement will saturate" |
| 다음 ① | NVIDIA Gold-Medal은 OpenCodeReasoning의 한계를 문제로 삼지 않습니다(본문에서 비판을 찾지 못함) | 2609.02849 §1~§5.2 |

### AceCoder (arXiv 2502.01718)

| 박자 | 내용 | 원문 근거 |
|---|---|---|
| ① 문제 | 코드 RL에 믿을 보상 신호가 없습니다. 범용 reward model(Skywork)은 코드로 일반화하지 못하고, APPS는 사람이 쓴 테스트에 의존해 확장할 수 없으며(5,000개, 대부분 테스트 1개), TACO의 원천 사이트는 사전학습에 이미 많이 쓰였습니다 | §1 point (1)(2), §4.2 "consists of only 5,000 examples, with most problems having a single test case" |
| ② 핵심 통찰 | proxy 해답으로 걸러 서로 일관된(같은 암묵적 프로그램을 가리키는) 테스트만 남기면 그 통과율이 곧 RL 보상이 됩니다 | §3.5 "the remaining ones are consistent with each other", "point to the same implicit program" |
| ④ 근거 | 통제 비교: Qwen2.5-Coder-7B-Base를 Reinforce++로 80 step 학습하면 벤치마크 9개 평균이 44.4에서 AceCodeRM 보상 49.1, 테스트 통과 규칙 보상 52.3이 됩니다(HumanEval+ 53.0 → 78.0). 같은 실험을 Qwen2.5-Coder-7B-Instruct에서 하면 55.2 → 55.9로 이득이 작습니다 | Table 4, §3.5 "using reward models for RL tuning can lead to worse results" |
| ⑤ 남은 한계 | 테스트가 너무 쉬워 어려운 edge case를 놓치고, 모든 테스트 통과가 정답을 보장하지 않으며, 참조 해답 오류가 보상 잡음이 됩니다 | Limitations "test cases that are too simple, failing to capture challenging edge cases", "may stem from an incorrect reference solution" |
| 다음 ① | KodCode Table 1은 AceCoder를 "검증된 해답 없음, 다양성·난이도 Mid"로 분류합니다 | 2503.02951 Table 1 |

### KodCode (arXiv 2503.02951)

| 박자 | 내용 | 원문 근거 |
|---|---|---|
| ① 문제 | 기존 데이터는 넓이와 검증 중 하나만 갖춥니다. TACO·APPS·CodeContests는 품질은 높지만 10K~26K로 작고, 합성 데이터는 다양성·난이도·검증이 부족하며, AceCoder(87K)는 검증된 해답이 없습니다 | Abstract "fail to ensure either the breadth of coverage ... or verifiable correctness", §1, Table 1 |
| ② 핵심 통찰 | 질문·해답·테스트를 함께 만들어 실행 통과와 branch coverage 100%로 자기 검증하되, 실패한 어려운 문제를 버리지 않고 재시도 예산을 줘야 넓이와 검증이 함께 남습니다 | §2.2 "100% branch coverage", discarding failed questions "risks eliminating many challenging ones" |
| ④ 근거 | 통제 비교: Qwen2.5-Coder-32B-Instruct를 10K샘플씩 학습하면 어려운 문제 위주 Hard-10K가 BigCodeBench-Complete Hard 39.9, 일반 SFT-10K 38.5, style 변환 없는 NoConvert-10K 35.1입니다(LiveCodeBench Hard 6.3 / 4.8 / 5.6). 다른 공개 데이터와 같은 base로 비교한 실험은 없습니다. headline은 KodCode-32B-SFT-50K 평균 61.22(base 59.25)입니다 | Table 3, §4.2 Table 2 |
| ⑤ 남은 한계 | LiveCodeBench-Hard 성능이 제한적이고, 원인은 경쟁 수준 고난도 문제가 데이터에 적기 때문이라고 스스로 밝힙니다 | Limitations "their performance on LiveCodeBench-Hard remains limited", "insufficient representation of highly challenging competition-level programming problems" |
| 다음 ① | rStar-Coder는 KodCode 등 함수 단위 데이터가 테스트가 적어도 검증되는 쉬운 형식이라 고난도 대회 문제의 검증 테스트가 부족하다고 지적합니다 | 2505.21297 Intro |

### rStar-Coder (arXiv 2505.21297)

| 박자 | 내용 | 원문 근거 |
|---|---|---|
| ① 문제 | CodeContests·TACO의 사람 테스트는 적고 단순하며, WizardCoder·Magicoder·KodCode는 함수 단위라 테스트가 거의 없어도 검증됩니다. 그래서 고난도 대회 문제에 검증된 입출력 테스트가 부족합니다. 기존 데이터의 결함 비율 수치는 원문에 없습니다 | Intro "typically lack comprehensive test coverage, often including only a few simple test cases", "primarily target function-level code generation" |
| ② 핵심 통찰 | 틀린 해답들은 같은 오답으로 모이기보다 서로 다른 오답으로 갈라지므로, 여러 해답의 출력이 다수 일치하면 그 출력을 정답 라벨로 믿을 수 있습니다 | §3.2.2 "incorrect solutions are more likely to diverge in errors than to converge on the exact same incorrect answer" |
| ④ 근거 | 통제 비교: oracle 해답이 있는 전문가 문제 64개와 그 테스트 입력 3,150개에서 출력 라벨 정확도가 GPT-4o 직접 생성 12.7%, 상호 검증 96.8%입니다. 입력 생성도 같은 150K 합성 문제로 Qwen2.5-Coder-7B-Instruct를 3 epoch 학습해 비교하면 3단계 입력 생성 44.6, GPT-4o 프롬프트 42.9(LiveCodeBench)입니다 | §4.3 Table 5 왼쪽·오른쪽, "mutual verification achieves 96.8% accuracy, while the GPT-4o baseline yields only 12.7%" |
| ⑤ 남은 한계 | GPT 자원에 크게 의존하고, 많은 합성 문제가 상호 검증에서 무효·풀 수 없음으로 버려지며, 제약을 문맥으로만 암시한 문제는 아직 다루지 못합니다 | Appendix A.1 "relies on substantial GPT resources", "Many generated problems are discarded", "not yet capable of handling such cases" |
| 다음 ① | HardTests는 rStar-Coder를 동시기 작업으로만 언급하고 그 한계를 문제로 삼지 않습니다 | 2505.24098 §2 |

### HardTests (arXiv 2505.24098)

| 박자 | 내용 | 원문 근거 |
|---|---|---|
| ① 문제 | APPS 테스트를 통과한 프로그램의 60%가 실제로는 오답이고, CodeContests는 46%가 맞지만 너무 느린 해답입니다. TACO·CodeT는 LLM이 테스트 입력을 직접 씁니다 | Intro "60% of the programs that pass test cases in APPS are in fact, wrong", §1 |
| ② 핵심 통찰 | 테스트 입력은 LLM이 직접 쓰기보다 LLM이 쓴 프로그램으로 만들어야 유효성이 지켜지고, 이 테스트 품질이 rejection sampling과 RL 결과를 좌우합니다 | Intro "validity is better preserved when generated from LLM-produced programs", "test quality is of great importance for rejection sampling and reinforcement learning" |
| ④ 근거 | 통제 비교: HardTests와 TACO에 모두 있는 약 5k 문제로, 같은 학습 설정에서 테스트만 바꿔 Qwen3-4B를 RL하면 LiveCodeBench-105 pass@1이 학습 전 38.48, TACO 테스트 36.95, HardTests 39.42입니다(pass@10 56.19 / 57.14 / 64.76) | §5.1 "the same problem set, the identical training setup, and different test cases", §5.2 Table 3 |
| ⑤ 남은 한계 | oracle 해답이 있어야 합니다(수집 문제의 68%만 보유). 25.4%는 special judge가 필요하고 생성 비용이 문제당 0.23 USD입니다. oracle 없는 합성은 부록의 초기 아이디어에 그칩니다 | §3.1 "Most of these problems (68%) are accompanied by one or more oracle programs", §3.4, §6 "assumes the existence of oracle solutions" |
| 다음 ① | CodeContests+는 HardTests를 인용하지 않습니다(참고문헌에 없음). ①은 CodeContests 변형 테스트의 무효 입력입니다 | 2506.05817 참고문헌, §4.2 |

### CodeContests+ (arXiv 2506.05817)

| 박자 | 내용 | 원문 근거 |
|---|---|---|
| ① 문제 | CodeContests의 생성 테스트 1.18M개 중 0.79M개(67.1%)만 validator를 통과합니다. TPR 0.1 이하·TNR 0.9 이상인 문제, 즉 정답 제출을 거의 다 오답 처리하는 문제가 4,000개를 넘습니다 | §4.2 "Only 0.79 million of these passed validation, which is 67.1%", §4.4 Fig. 3a |
| ② 핵심 통찰 | 테스트 품질이 평가 정확도를 직접 결정하므로, 테스트는 실제 정답·오답 제출로 TPR·TNR을 재서 골라야 합니다 | Abstract "the quality of the test cases directly determines the accuracy of the evaluation" |
| ④ 근거 | 통제 비교: Qwen2.5-32B를 DAPO, ±1 보상으로 RL하면 LiveCodeBench(2024-08~2025-02) 전체 점수가 CodeContests 0.622, CodeContests+ HQ(TPR·TNR 0.9 이상) 0.637입니다(Hard 0.329 → 0.340). 1.72M 제출로 재면 1x 버전도 기준을 넘는 문제가 CodeContests보다 80% 넘게 많습니다. 본문은 avg@15, 표 캡션은 Pass@1로 지표 이름이 다릅니다 | §4.5 Table 3, §4.4 "yields over 80% more qualified problems than CodeContests" |
| ⑤ 남은 한계 | 두 번째 유형 오류를 자동으로 감독할 방법이 없어 잘못된 데이터가 조금 남고, 다중 정답 문제에서 agent가 checker를 제대로 구현하지 못하는 경우가 있습니다. interactive 문제는 정제 단계에서 뺐습니다 | §3.2 "we still lack an automatic supervision method", §7 "there are still some problems where the agent is unable to correctly implement the checker", §4.1 |
| 다음 ① | X-Coder는 CodeContests+를 테스트 생성 선행 연구로만 인용하고, 실제 데이터의 희소성과 오염을 문제로 삼습니다 | 2601.06953 §2, Abstract |

### X-Coder (arXiv 2601.06953)

| 박자 | 내용 | 원문 근거 |
|---|---|---|
| ① 문제 | 학습 파이프라인이 희소한 실제 대회 데이터에 기대고, 그 데이터는 이미 많이 소진되어 벤치마크 근접 중복 오염과 과적합이 우려됩니다. 희소성·오염 정도를 잰 수치는 원문 본문에 없습니다 | Abstract "depend on scarce real-world data, raising concerns about scalability and near-duplicate benchmark contamination", Intro "heavily exhausted" |
| ② 핵심 통찰 | 해답 수보다 과제 다양성이 성능을 결정하고, 합성 과제의 해답과 테스트 출력은 이중 검증으로 잡음을 줄여야 합니다 | §4.2 "Task Diversity Matters More than Solution Diversity", §6 "Dual-verification is Critical for Quality" |
| ④ 근거 | 통제 비교: Qwen2.5-Coder-7B-Instruct를 OpenCodeReasoning과 토큰 수를 맞춘 합성 200k×1로 SFT하면 LiveCodeBench v5가 OpenCodeReasoning 53.6, X-Coder 60.3입니다(본문 "+6.7 points"). 표 열 이름은 본문에서 확인하지 못했고 60.3 − 53.6 = 6.7로 첫 열을 전체 점수로 읽었습니다. 같은 64k 과제에서 검증 전 해답 47.0, 이중 검증 후 53.4입니다. headline: X-Coder-14B RL LiveCodeBench v5 67.5%, v6 63.4%(avg@8, 합성 데이터만) | §4.2 Table 2 "outperforms OpenCodeReasoning by 6.7 points", §6 Table 5, Abstract |
| ⑤ 남은 한계 | 결정론적 필터 전 사람 감사에서 golden 해답과 투표 라벨에 12.7% 잔여 오류가 있고, 교사 오류가 서로 상관되면 합의를 통과합니다. 잘못된 라벨은 SFT보다 RL에서 보상을 직접 왜곡합니다. 200k 검증에 CoT 1.6M개와 실행 24M회가 듭니다 | Limitations "12.7% residual error in both golden solutions and voted labels", "correlated teacher errors can survive consensus", §6 |
| 다음 ① | 계보도에서 X-Coder 뒤 노드는 없습니다. 2026 후보 RobustTests·EvolveCoder가 "오답을 잡는 테스트"를 겨냥합니다(조사 파일 근거, 원문 대조는 이번 범위 밖) | research/02-competitive-code.md "2026 최신 후보" |

### NVIDIA Gold-Medal (arXiv 2609.02849)

| 박자 | 내용 | 원문 근거 |
|---|---|---|
| ① 문제 | 근거 없음. 본문 §1~§5.2에서 OpenCodeReasoning 등 공개 데이터의 한계(subtask 채점, checker·grader 같은 보조 파일 부재)를 지적한 문장을 찾지 못했습니다. §3.4의 "Previous works divide problems into subtasks"는 추론 설정의 차이이지 데이터 한계가 아닙니다 | 2609.02849 §1~§5.2 전체 검색, §3.4 |
| ② 핵심 통찰 | 원문은 한 문장 주장으로 쓰지 않습니다. 방법 문장에서 읽으면, 참조 해답과 생성 해답에 일관된 판정을 내는 실행 환경만 학습에 남겨야 한다는 것입니다 | §3.1 "We retain only environments that produce consistent verdicts across reference and generated solutions" |
| ④ 근거 | 통제 비교: Nemotron-3-Nano-CC에서 SFT 없이 RL하면 30 step 뒤 IOI 2025 Score@1이 21.7에서 24.9이고, SFT 1·2·3 epoch 체크포인트에서 RL하면 30 step 뒤 43.0 / 47.1 / 48.7입니다. 교사 비교: Ultra-CC를 GLM-5.2 trace로 학습하면 59.4, DeepSeek-V4-Flash trace로 학습하면 50.7입니다. headline: 21.7 → SFT 46.7 → RL 48.5 | §4.4 Fig. 7b, §5.2 Table 2, §4.3 |
| ⑤ 남은 한계 | 긴 trajectory와 희소한 상대 보상이 RL 이득의 크기와 안정성을 제한할 수 있다고 스스로 설명합니다. 학습 코퍼스는 제3자 재배포 제한으로 공개하지 않고, Ultra-CC는 compute 부족으로 RL하지 못했으며, 결과가 경쟁 프로그래밍 밖으로 일반화되지 않을 수 있습니다 | §4.4 "may limit the magnitude and stability of the RL improvement", Limitations "We cannot release the full training corpus", "Compute constraints also prevented RL training of Ultra-CC", §5.2 |
| 다음 ① | 계보도에서 뒤 노드가 없습니다. 2026 후보 MicroCoder·DRIVE·Nemotron-Cascade 2가 "적은 고난도 문제로 RL"을 다룹니다(조사 파일 근거) | research/02-competitive-code.md "2026 최신 후보" |

## 3. 연결 진단

현재 계보도(6장, `deck.src.js` 203~207줄)의 화살표는 9개입니다. 판정은 뒤 논문의 원문 ①이 앞 논문의 ⑤를 이어받는지로 했습니다. 끊김 5개, 부분 연결 2개, 연결 2개입니다.

| # | 화살표 | 판정 | 뒤 논문 ①의 실제 출처 | 제안 라벨(남은 한계) |
|---|---|---|---|---|
| 1 | CodeContests → TACO | 부분 연결 | TACO ①의 한 축(APPS·CodeContests 테스트셋 품질)은 CodeContests의 약점을 짚지만, 주된 ①인 라벨 부재와 벤치마크 포화는 CodeContests ⑤(slow positive)와 무관합니다 | "테스트셋 문제 26.1%에 Python 해답 없음 · 라벨 없음" |
| 2 | CodeContests → OpenCodeReasoning | 끊김 | 외부 사건: 추론 모델(R1) 등장 뒤 증류 데이터가 비공개로 남은 상황. CodeContests는 문제 원천으로만 쓰였습니다 | "문제 원천 제공 · ①은 외부: 추론 증류 데이터 비공개" |
| 3 | OpenCodeReasoning → NVIDIA Gold-Medal | 끊김 | 원문에서 찾지 못함. NVIDIA 원문은 OpenCodeReasoning의 한계를 문제로 삼지 않습니다. 이어짐은 "같은 SFT 갈래, 대회 문제 + 교사 trace" 구조의 계승뿐입니다 | "SFT 갈래 계승 · 원문은 앞 데이터 한계를 밝히지 않음" |
| 4 | TACO → AceCoder | 부분 연결 | AceCoder ①의 한 줄(TACO 원천의 사전학습 노출)은 TACO ⑤(오염)와 같은 방향이지만, 주된 ①은 통념에서 옵니다(범용 reward model이 코드에 일반화하지 못함) | "대회 문제는 사전학습에 노출 · 사람 테스트는 확장 불가" |
| 5 | AceCoder → KodCode | 연결 | KodCode Table 1이 AceCoder를 검증된 해답 없음으로 분류합니다 | "검증된 해답 없음 · 테스트가 쉬움" |
| 6 | KodCode → rStar-Coder | 연결 | KodCode ⑤(고난도 대회 문제 부족)와 rStar-Coder ①(함수 단위 데이터는 고난도 검증 테스트 부족)이 같습니다 | "함수 단위라 고난도 대회 문제가 부족" |
| 7 | rStar-Coder → HardTests | 끊김 | 다른 갈래: HardTests는 rStar-Coder와 동시기(둘 다 2025-05)이고 동시기 작업으로만 언급합니다. ①은 출발점 갈래(APPS FP 60%, CodeContests slow 46%, TACO의 LLM 직접 입력)와 TACO 테스트 RL 하락에서 옵니다 | 화살표를 TACO → HardTests로 바꾸고 "TACO 테스트로 RL하면 38.48 → 36.95" |
| 8 | HardTests → CodeContests+ | 끊김 | 다른 갈래: CodeContests+는 HardTests를 인용하지 않습니다. ①은 CodeContests 변형 테스트의 무효 입력(67.1%만 유효)입니다 | 화살표를 CodeContests → CodeContests+로 바꾸고 "변형 테스트 67.1%만 제약을 지킴" |
| 9 | CodeContests+ → X-Coder | 끊김 | 통념: 실제 대회 데이터는 소진되어 오염 위험이 있다는 인식. CodeContests+는 테스트 생성 선행 연구로만 인용됩니다 | "실제 문제 소진 · 근접 중복 오염 우려(원문 수치 없음)" |

끊긴 화살표의 처리는 두 가지입니다. 7·8번은 원문이 가리키는 앞 노드로 화살표를 옮기면 연결이 됩니다(TACO ⑤ → HardTests ①, CodeContests ⑤ → CodeContests+ ①). 2·3·9번은 옮길 앞 노드가 없으므로 화살표에 출처(외부 사건, 통념)를 라벨로 밝힙니다. 옮긴 뒤에는 테스트 합성 갈래가 한 줄 사슬이 아니라 "TACO → AceCoder → KodCode → rStar-Coder"와 "TACO → HardTests", "CodeContests → CodeContests+"의 세 가지로 보입니다. 이 모양이 원문 인용 관계와 맞습니다.

## 4. 통념을 뒤집은 논문

### OpenCodeReasoning: 단독 장 추천

- 통념: SFT 증류 데이터는 실행으로 검증해 정답 trace만 남겨야 합니다(rejection sampling 관행).
- 반례와 조건: Qwen2.5-14B-Instruct SFT에서 같은 151,251샘플이면 오답 trace만으로 학습한 쪽(LiveCodeBench 52.3)이 정답 trace만으로 학습한 쪽(47.0)보다 5.3점 높습니다. 거르지 않은 445,618샘플은 54.1입니다(2504.01943 §4.1 Table 3, "fine-tuning on incorrect solutions results in higher accuracy than on correct solutions").
- 단서: 필터 없음 대 정답만은 샘플 수가 3배 달라 통제가 아닙니다. 같은 크기인 정답만 대 오답만을 headline으로 씁니다. 이 결과는 SFT 단계 한정이고, 원문은 RL에 같은 주장을 하지 않습니다.
- 제안 제목: "통념: 정답 trace만 SFT → OpenCodeReasoning: 같은 151K면 오답 trace가 5.3점 높다"

### HardTests: 단독 장 추천

- 통념: 공개 데이터셋에 딸린 테스트를 통과하면 정답으로 보고 그대로 RL 보상으로 써도 됩니다.
- 반례와 조건: 약 5k 같은 문제, 같은 학습 설정에서 테스트만 바꿔 Qwen3-4B를 RL하면 TACO 테스트는 LiveCodeBench-105 pass@1을 38.48에서 36.95로 떨어뜨리고 HardTests 테스트는 39.42로 올립니다(2505.24098 §5.1, §5.2 Table 3, "TACO tests hurt the model's overall performance").
- 단서: 모델 하나, 벤치마크 105문제, 실행 1회입니다. pass@10은 TACO도 56.19 → 57.14로 오르므로 하락은 pass@1에 한정됩니다.
- 현재 deck은 이 결과를 TACO 구축 장(12장)과 HardTests 구축 장(22장)에 막대로 두 번 보입니다. 단독 장을 만들면 12장의 막대는 TACO ⑤ 한 줄과 "HardTests 단독 장 참조"로 줄입니다.
- 제안 제목: "통념: 데이터셋 테스트면 RL 보상으로 충분 → HardTests: 같은 5k 문제에서 TACO 테스트는 pass@1을 1.53점 낮춘다"

### X-Coder: 조건부 후보

- 통념: 실제 대회 문제가 합성 문제보다 좋은 학습 데이터입니다.
- 반례와 조건: Qwen2.5-Coder-7B-Instruct를 OpenCodeReasoning과 토큰 수를 맞춘 합성 200k×1로 SFT하면 LiveCodeBench v5가 6.7점 높습니다(2601.06953 §4.2 Table 2, "outperforms OpenCodeReasoning by 6.7 points"). 같은 절은 같은 compute에서 과제 64k×1이 16k×4, 8k×8보다 낫다고 보고합니다.
- 조건부인 이유: Table 2의 열 이름을 본문에서 확인하지 못했고, 64k×1 대 16k×4 대 8k×8의 수치는 그림(Fig. 3)에만 있습니다. 표를 직접 확인한 뒤 단독 장 여부를 정할 것을 권합니다. 확인되면 OpenCodeReasoning의 "문제 다양성" 통찰을 합성 데이터에서 다시 확인한 결과라 두 장이 서로 이어집니다.

### 후보에서 뺀 것

- NVIDIA Gold-Medal의 "RL 이득은 작고 SFT가 대부분"(21.7 → 46.7 → 48.5)은 원문이 통념의 반례로 내세우지 않고 한계로 설명합니다(§4.4). 단독 장 대신 구축 장의 ④⑤로 둡니다.
- CodeContests의 "문제당 테스트 수 평균이 커버리지를 보장하지 않음"(§3.2.1)은 통념 반례 성격이 있지만 원문에 모델 학습 수준의 비교가 없어 ②로만 씁니다.

## 5. 수정 계획

모든 장에 공통으로 적용할 변경은 두 가지입니다. ④의 조건(모델, 예산, 비교 대상)을 각주에서 화면 본문으로 올리고, 구축 장 제목을 "막힌 점 → 바꾼 것 → 통제 비교 결과" 꼴로 바꿉니다. 아래 표의 "추가할 장"은 논문당 2~3장 범위 안입니다.

| 논문 | 고칠 장 | 추가할 장 | 바꿀 제목(구축 장 또는 단독 장) | 장 수 |
|---|---|---|---|---|
| CodeContests | 9장: 왼쪽에 APPS FP 60% 수치(①)와 "커버리지가 FP를 결정"(②) 한 줄. 10장: Table 2 막대(FP 62% → 4%, 조건 50문제 수동 검사)를 ④로 넣고, ⑤에 slow 46%와 CodeContests+가 잰 67.1%를 둡니다 | 없음 | "APPS 테스트는 오답 60%를 통과시켜 → 변형 테스트를 문제당 200개로 늘렸더니 → FP 62%가 4%로" | 2 → 2 |
| TACO | 11장: ①에 포화 수치(HumanEval 94.4)와 Python 해답 없는 테스트셋 문제 26.1%, ②에 라벨 통찰. 12장: ④는 Table 6을 "약한 통제 비교(부분집합 크기 교란)"로 표기, ⑤는 오염 한계와 RL 하락 한 줄, 대응 문구를 해설에서 본문으로 올림 | 없음 | "벤치마크는 포화했고 라벨이 없어 → 알고리즘·난이도 라벨을 달았더니 → 기술별 LoRA에서 Sorting 0.7이 1.5로(약한 통제)" | 2 → 2 |
| OpenCodeReasoning | 13장: ①을 원문 동기(증류 데이터 비공개, 17k~114k 수학 중심)로 교체. 14장: ⑤(검증 안 된 해답, 근접 중복 90건 유지, 포화 미정) 추가 | 통념 단독 장 1개(Table 3 막대 세 개, 같은 크기 비교 강조) | 단독 장: "통념: 정답 trace만 SFT → OpenCodeReasoning: 같은 151K면 오답 trace가 5.3점 높다" / 구축 장: "공개 증류 데이터가 없어 → 28K문제에 R1 trace를 거르지 않고 붙였더니 → SFT만으로 LiveCodeBench 61.8%" | 2 → 3 |
| AceCoder | 15장: ②(일관된 테스트가 곧 보상) 추가. 16장: Table 4 막대(44.4 → 49.1 → 52.3, Qwen2.5-Coder-7B-Base, 80 step)를 ④로, ⑤를 해설에서 본문으로 올리고 원문 문구(쉬운 테스트, 참조 해답 오류)로 교체 | 없음 | "코드 RL에 믿을 보상이 없어 → proxy 해답으로 거른 테스트를 보상으로 썼더니 → 7B Base 평균 44.4가 52.3으로" | 2 → 2 |
| KodCode | 17장: ①을 원문(넓이와 검증 중 하나만, AceCoder는 검증된 해답 없음)으로 교체하고 ②(재시도로 어려운 문제 보존) 추가. 18장: Table 3(Hard-10K 39.9 대 SFT-10K 38.5 대 NoConvert-10K 35.1)을 ④로, ⑤를 원문 한계(LiveCodeBench-Hard, 고난도 부족)로 교체 | 없음 | "데이터가 넓이와 검증 중 하나만 갖춰 → 자기 검증에 재시도 예산을 줬더니 → 같은 10K에서 어려운 문제 위주가 BCB Hard 1.4점 높다" | 2 → 2 |
| rStar-Coder | 19장: ②(틀린 해답은 서로 다른 오답으로 갈라짐) 추가. 20장: ④ 조건(64문제, 입력 3,150개)을 본문으로, ⑤(GPT 의존, 폐기 많음, 암시 제약) 추가 | 없음 | "LLM이 계산한 출력이 틀려 → 해답 16개의 출력 합의로 바꿨더니 → 라벨 정확도 12.7%가 96.8%로" | 2 → 2 |
| HardTests | 21장: ①에 APPS 60%·CodeContests 46% 수치, ②(프로그램이 만든 입력, 테스트 품질이 RL 좌우) 추가. 22장: 막대를 단독 장으로 옮기고 precision 카드와 ⑤(oracle 필요 68%, special judge 25.4%) 중심으로 재구성 | 통념 단독 장 1개(같은 5k 문제, 테스트만 다름) | 단독 장: "통념: 데이터셋 테스트면 RL 보상으로 충분 → HardTests: 같은 5k 문제에서 TACO 테스트는 pass@1을 1.53점 낮춘다" / 구축 장: "LLM이 쓴 입력은 오답을 놓쳐 → 입력 4종과 oracle 합의로 바꿨더니 → precision 평균 +11.22pp" | 2 → 3 |
| CodeContests+ | 23장: ②(테스트 품질이 평가 정확도를 결정, TPR·TNR로 잰다) 추가. 24장: ④ 조건(Qwen2.5-32B, DAPO, HQ = TPR·TNR 0.9 이상)을 본문으로, ⑤(자동 감독 없는 오류, checker 실패) 추가, avg@15와 Pass@1 표기 차이를 각주에 | 없음 | "변형 테스트 67.1%만 유효해 → agent 생성기·검증기로 다시 만들었더니 → 같은 32B RL에서 0.622가 0.637로" | 2 → 2 |
| X-Coder | 25장: ②(과제 다양성, 이중 검증) 추가. 26장: Table 2(같은 토큰 OpenCodeReasoning 53.6 대 합성 60.3)와 Table 5(검증 전 47.0 대 후 53.4)를 ④로, ⑤(잔여 오류 12.7%, 상관된 교사 오류) 추가 | 조건부 단독 장 1개(Table 2 열 이름 확인 뒤) | "실제 문제는 소진돼 → 과제·해답·테스트를 전부 합성했더니 → 같은 토큰에서 OpenCodeReasoning보다 6.7점 높다" | 2 → 2(조건부 3) |
| NVIDIA Gold-Medal | 27장: 현재 ①(subtask·보조 파일)은 원문 근거가 없으므로 수정 전에 §1 서론을 다시 확인하고, 찾지 못하면 "원문은 앞 데이터의 한계를 밝히지 않음"으로 바꿉니다. ②에 §3.1 방법 문장. 28장: Fig. 7b(SFT 없이 RL 24.9 대 SFT 뒤 RL 48.7)를 ④로, ⑤에 §4.4 한계 문장과 코퍼스 비공개 | 없음 | "IOI 문제는 실행 환경이 제각각이라 → 일관된 판정을 내는 환경만 남겼더니 → SFT 뒤 RL 48.7, SFT 없이 RL 24.9" | 2 → 2 |
| 계보도(6장) | 화살표 7·8번을 TACO → HardTests, CodeContests → CodeContests+로 옮기고, 9개 화살표 모두에 3절의 라벨을 붙입니다. 출처가 외부 사건·통념인 화살표(2·3·9번)는 라벨에 출처를 씁니다 | 없음 | 그대로 | 1 → 1 |

예상 장 수는 37장에서 39장입니다(OpenCodeReasoning·HardTests 단독 장 +2). X-Coder 단독 장까지 받으면 40장입니다. 논문 장은 20장에서 22장(또는 23장)이 됩니다.

수정 전에 확인할 사실은 세 가지입니다.

- NVIDIA ①: 2609.02849 §1 서론에서 공개 데이터의 한계 서술을 다시 찾습니다. 이번 확인에서는 §1~§5.2 본문에서 찾지 못했습니다.
- X-Coder Table 2의 열 이름과 Fig. 3의 64k×1 / 16k×4 / 8k×8 수치를 확인합니다.
- rStar-Coder Table 4(합성만 46.8, 시드만 49.7, 전체 57.3)의 base 모델이 원문에 없으므로, 이 표는 ④로 쓰지 않고 Table 5만 씁니다.

## References

- [1] Competition-Level Code Generation with AlphaCode, arXiv:2203.07814, https://arxiv.org/abs/2203.07814
- [2] TACO: Topics in Algorithmic COde generation dataset, arXiv:2312.14852, https://arxiv.org/abs/2312.14852
- [3] ACECODER: Acing Coder RL via Automated Test-Case Synthesis, arXiv:2502.01718, https://arxiv.org/abs/2502.01718
- [4] KodCode: A Diverse, Challenging, and Verifiable Synthetic Dataset for Coding, arXiv:2503.02951, https://arxiv.org/abs/2503.02951
- [5] OpenCodeReasoning: Advancing Data Distillation for Competitive Coding, arXiv:2504.01943, https://arxiv.org/html/2504.01943v2
- [6] rStar-Coder: Scaling Competitive Code Reasoning with a Large-Scale Verified Dataset, arXiv:2505.21297, https://arxiv.org/html/2505.21297v1
- [7] HARDTESTGEN: A High-Quality RL Verifier Generation Pipeline for LLM Algorithmic Coding, arXiv:2505.24098, https://arxiv.org/html/2505.24098v2
- [8] CodeContests+: High-Quality Test Case Generation for Competitive Programming, arXiv:2506.05817, https://arxiv.org/html/2506.05817v1
- [9] X-Coder: Advancing Competitive Programming with Synthetic Tasks, Solutions, and Tests, arXiv:2601.06953, https://arxiv.org/html/2601.06953v3
- [10] Post-Training Language Models for Gold-Medal Performance in Coding Competitions, arXiv:2609.02849, https://arxiv.org/html/2609.02849v2
- [11] 조사 파일: [research/02-competitive-code.md](../../research/02-competitive-code.md)
- [12] 시리즈 공통 원칙: [PRINCIPLES.md](../PRINCIPLES.md) "논문 서사" 절
