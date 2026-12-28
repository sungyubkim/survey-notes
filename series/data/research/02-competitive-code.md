# Competitive / function-level code post-training 데이터 조사

## 결론

경쟁 프로그래밍 데이터는 "대회 사이트에서 문제와 정답 코드를 긁어 모은 묶음"(CodeContests, TACO)에서 출발해, 2025년에 "정답 trace를 대량 증류한 SFT 묶음"(OpenCodeReasoning)과 "RL 보상으로 쓸 수 있는 테스트를 합성·검증한 묶음"(AceCoder, KodCode, rStar-Coder, HardTests, CodeContests+)으로 갈라졌습니다. 2025년 하반기 이후 경쟁의 중심은 문제 수가 아니라 테스트 스위트의 정확도(정답을 통과시키고 오답을 걸러 내는 비율)로 옮겨 갔고, 그 표준 해법은 LLM이 테스트 입력을 직접 쓰지 않고 입력 생성기(generator)와 제약 검증기(validator)를 프로그램으로 작성하게 한 뒤 정답 코드로 출력을 붙이는 방식입니다. 2026년에는 X-Coder가 과제·해답·테스트를 모두 합성으로 대체해 SFT부터 RL까지 돌렸고, NVIDIA는 22,000개 대회 문제를 실행 가능한 평가 환경으로 표준화한 IOI 금메달 수준 recipe를 발표했습니다(학습 코퍼스는 재배포 제한으로 공개하지 않았습니다). 2026년 12월 현재 공개 recipe의 표준 조합은 "OpenCodeReasoning류 대회 문제 prompt + frontier 교사 trace로 SFT, 그 문제 중 테스트가 검증된 어려운 부분집합으로 실행 보상 RL"입니다.

## 범위

- 넣는 것: 표준 입출력 기반 경쟁 프로그래밍 문제, LeetCode·HumanEval 형식의 함수 단위 문제, 이 문제들에 붙는 테스트 케이스 합성·검증 연구, 문제 자체를 합성하는 연구, 위 데이터로 만든 SFT trace 묶음.
- 빼는 것: 저장소 단위 이슈 해결(SWE-bench류)은 04 SWE agent deck이, 터미널 환경 과제는 05 Terminal deck이 다룹니다. 수학·과학·코드를 섞는 비율 문제는 17 Mixture deck이 다룹니다. 코드 reward model 자체(CodeScaler 등)는 데이터가 아니라 verifier이므로 후보 언급만 합니다. LiveCodeBench·USACO·VeriContest 같은 벤치마크는 선정하지 않습니다.
- 경계: OpenThoughts처럼 수학·코드·과학을 함께 내는 범용 reasoning 데이터는 코드 부분의 출처 선택만 채택 현황에 적습니다.

## 차별점 축

1. **문제 출처와 규모**: 실제 대회 문제를 얼마나 넓게 모았는지, 또는 새 문제를 얼마나 합성했는지입니다. 논문들은 플랫폼 수, 문제 수, 난이도 분포, 합성 문제의 다양성을 놓고 경쟁합니다.
2. **테스트 정확도(TPR/TNR)**: 테스트 스위트가 정답 코드를 통과시키는 비율(TPR)과 오답 코드를 걸러 내는 비율(TNR)입니다. 무효 입력을 만들지 않는 validator와 오답을 잡는 공격 입력(hack input)으로 경쟁합니다.
3. **출력 정답 라벨링**: 테스트 입력에 대한 기대 출력을 어디서 얻는지입니다. 사람 정답 코드 실행, 여러 정답 코드의 합의, 다수 LLM 해답의 출력 벡터 합의 중 무엇을 쓰는지로 갈립니다.
4. **해답 trace 품질**: SFT용 응답을 어떤 교사로 몇 개씩 만들고 실행으로 거르는지입니다. 거르면 정확해지지만 문제 다양성이 줄어드는 trade-off를 두고 경쟁합니다.
5. **RL 적합성**: 실행 시간, 테스트 수 상한, 난이도 필터, 오염 제거처럼 RL 루프에 바로 넣을 수 있게 만드는 처리입니다.

## 핵심 논문 (시간순)

| # | 논문 | 연도 | arXiv ID | 갈래 | 깊게 판 축 | 앞 데이터의 한계 → 이 논문이 바꾼 것 | 규모 | vault 노트 |
|---|---|---|---|---|---|---|---|---|
| 1 | Competition-Level Code Generation with AlphaCode (CodeContests) | 2022 | 2203.07814 | SFT/RLVR 원천 | 1, 2 | APPS 수준의 적은 테스트로는 오답이 통과함 → 문제·정답·오답 제출과 추가 생성 테스트를 함께 묶은 대회 데이터 | 원본 13,610문제 [8] | 없음 |
| 2 | TACO: Topics in Algorithmic COde generation dataset | 2023 | 2312.14852 | SFT/RLVR 원천 | 1 | 문제에 알고리즘·난이도 라벨이 없음 → 알고리즘 주제·기법·난이도 라벨과 다수 정답 코드 | train 25,433 / test 1,000문제, 해답 최대 1.55M [2] | 없음 |
| 3 | ACECODER: Acing Coder RL via Automated Test-Case Synthesis | 2025 | 2502.01718 | RLVR/Pref | 2, 5 | 코드 RL용 신뢰할 보상이 없음 → 기존 코드 데이터에서 LeetCode형 문제와 테스트를 합성하고 proxy 해답으로 거름 | 87,149문제, 테스트 138만 개 [3][v] | `Data/Code/RLVR/ACECODER-87K.md` |
| 4 | KodCode: A Diverse, Challenging, and Verifiable Synthetic Dataset for Coding | 2025 | 2503.02951 | SFT/RLVR | 1, 2 | 함수 단위 합성 데이터가 넓이나 검증 중 하나만 갖춤 → 질문·해답·테스트 triplet을 자기검증하고 어려운 문제에 재시도 예산 배분 | 447K triplet(style 변환 168K 포함) [14] | `Data/Code/RLVR/KODCODE.md` |
| 5 | OpenCodeReasoning: Advancing Data Distillation for Competitive Coding | 2025 | 2504.01943 | SFT | 4, 1 | 공개 reasoning 증류 데이터가 없음 → 대회 문제 28K개에 R1 trace 735K개, 실행 필터를 걸지 않는 쪽이 낫다는 결과 | 735,255 샘플 / 공개 28,319문제(수집 28,904) [4][5] | 없음 |
| 6 | rStar-Coder: Scaling Competitive Code Reasoning with a Large-Scale Verified Dataset | 2025 | 2505.21297 | SFT/RLVR | 1, 3 | 고난도 문제에 검증된 입출력 테스트가 부족함 → 시드 문제에서 새 문제 합성, 입력 생성기와 출력 라벨링을 분리하고 다수 해답 출력 합의로 검증 | 418K문제, 580K 해답 [6] | `Data/Code/RLVR/rStar-Coder.md` |
| 7 | HARDTESTGEN: A High-Quality RL Verifier Generation Pipeline for LLM Algorithmic Coding | 2025 | 2505.24098 | RLVR | 2, 3 | TACO 테스트로 RL을 하면 오히려 성능이 떨어짐 → 네 가지 입력 생성법(직접·랜덤 생성기·출력 층화·hack)과 다수 oracle 합의 | 26.6K문제 [7] | 없음 |
| 8 | CodeContests+: High-Quality Test Case Generation for Competitive Programming | 2025 | 2506.05817 | RLVR | 2 | CodeContests 테스트가 정답을 오답 처리하고 오답을 통과시킴 → Generator-Validator agent가 testlib 기반 생성기를 작성, 실제 제출 172만 건으로 TPR/TNR 측정 | 11,690문제 [8][v] | `Data/Code/RLVR/CodeContests+.md` |
| 9 | X-Coder: Advancing Competitive Programming with Synthetic Tasks, Solutions, and Tests | 2026 | 2601.06953 | SFT/RLVR | 1, 3 | 실제 대회 데이터는 희소하고 벤치마크 근접 중복 위험 → 과제·해답·테스트를 전부 합성하고 이중 검증으로 SFT부터 RL까지 수행 | 논문 실험 SFT 200K, RL 40K(모두 합성), GitHub 공개 SFT 파일 376K [9][10] | 없음 |
| 10 | Post-Training Language Models for Gold-Medal Performance in Coding Competitions | 2026 | 2609.02849 | SFT/RLVR/Env | 1, 5 | 공개 데이터는 IOI식 subtask 채점·보조 파일을 담지 못함 → 22,000문제를 subtask 채점이 되는 실행 환경으로 표준화 | 22,000문제, RL 3,219문제(학습 코퍼스 비공개) [11] | `Training/Applications/Reasoning/Post-Training-Language-Models-for-Gold-Medal-Performance-in-Coding-Competitions.md` |

[v]는 vault 노트의 수치를 그대로 옮겼다는 표시입니다. vault 노트는 해당 arXiv 논문을 요약한 것입니다.

### 논문별 상세

**1. CodeContests (AlphaCode, 2022)**
- 차별점: 대회 문제와 정답·오답 제출, 테스트를 한 묶음으로 공개한 첫 대규모 경쟁 프로그래밍 학습 데이터입니다 [1]. 추가 테스트는 기존 입력을 변형(mutation)해 만들었습니다 [8][v].
- 이후 영향: CodeContests+ [8], HardTests [7], OpenCodeReasoning [5]이 모두 이 데이터를 문제 원천으로 씁니다. 반대로 CodeContests+는 mutation 테스트가 DAG·단순 다각형 같은 구조 제약을 깨 무효 입력을 만들고, 원본 테스트 약 118만 개 중 약 79만 개만 validator를 통과한다고 보고합니다 [8][v].

**2. TACO (2023)**
- 차별점: 25,433개 학습 문제와 1,000개 테스트 문제에 최대 1.55M개 해답을 붙이고, 문제마다 주제·알고리즘·프로그래밍 기법·난이도 라벨을 달았습니다 [2].
- 이후 영향: DeepCoder는 정답 코드가 테스트를 모두 통과하는 문제만 남긴 TACO-Verified 7.5K개를 RL에 썼습니다 [12]. HardTests는 TACO 테스트로 GRPO를 하면 Qwen3-4B의 LiveCodeBench pass@1이 38.48에서 36.95로 떨어진다고 보고해, TACO 테스트의 품질 한계를 수치로 보였습니다 [7].

**3. AceCoder (2025-02)**
- 차별점: "lack of reliable reward data/model in the code domain"을 문제로 삼고 대규모 테스트 합성으로 해결한다고 내세웁니다 [3].
- 파이프라인: Magicoder·StackPyFunction의 seed 124,006개 → GPT-4o-mini가 LeetCode형 문제와 테스트 재작성 → Qwen2.5-Coder-32B-Instruct가 만든 proxy 해답에 실행해 통과한 테스트만 남기고 5개 미만이면 문제 폐기 → 87,149문제 [v].
- 검증: proxy 해답 하나에 의존하므로 proxy가 틀리면 올바른 테스트까지 지워집니다. 통과율 차이로 preference pair를 만들어 reward model도 학습합니다 [3].
- 이후 영향: Olmo 3 Think RL 7B의 코드 RLVR 혼합 21,385개 중 10,107개가 AceCoder입니다 [13].

**4. KodCode (2025-03)**
- 차별점: 기존 코드 데이터가 넓이(쉬운 함수부터 알고리즘까지)와 검증 가능성(unit test)을 동시에 갖추지 못한다고 지적합니다 [14].
- 파이프라인: 12개 subset과 5종 생성 전략으로 문제 합성 → GPT-4o가 해답과 pytest를 함께 생성 → 실행 통과와 100% branch coverage를 요구하고 실패하면 최대 10회 재시도 → style converter로 completion 형식 168K개 추가 [v]. 논문 기준 전체 447K에 이 168K가 포함되며, HF `KodCode-V1` 카드는 487,432행으로 논문 수치와 다릅니다 [14][26].
- 이후 영향: DeepCoder는 KodCode를 "too easy"한 사례로 들어 RL 데이터에서 뺐습니다 [12]. 함수 단위 SFT·RL 데이터로는 여전히 쓰이지만 경쟁 프로그래밍 RL의 주력은 아닙니다.

**5. OpenCodeReasoning (2025-04)**
- 차별점: "distilling reasoning models remains locked behind proprietary datasets"를 문제로 삼아, SFT만으로 LiveCodeBench 61.8%를 낸 공개 증류 데이터를 내놓았습니다 [4].
- 파이프라인: TACO, APPS, CodeContests, open-r1/codeforces에서 문제 28,904개 수집(벤치마크 split 수준 제외) → R1로 Python 해답 생성 → 공개 카드 기준 28,319문제, 735,255샘플. Codeforces가 10,069문제·386,948샘플로 가장 큽니다 [4][5]. 논문은 벤치마크와 근접 중복인 약 90건을 검토했지만 의역이 아니라고 보고 제거하지 않았습니다 [4].
- 검증: 실행으로 해답을 거르면 벤치마크 정확도가 떨어져, 해답 정확성보다 문제 다양성을 우선했습니다 [4]. 이 결과는 SFT 단계에서는 "정답만 남기기"가 최선이 아님을 보인 전환점입니다.
- 이후 영향: 후속 OpenCodeReasoning-II(2.5M question-solution-critique triple, 약 35K문제)가 C++와 critique로 확장했습니다 [15]. Nemotron 3 Nano는 SFT prompt와 RL 과제를 모두 이 데이터에서 가져왔고 [16], OpenThoughts3는 코드 질문 출처로 CodeGolf와 함께 OpenCodeReasoning을 골랐습니다 [17].

**6. rStar-Coder (2025-05)**
- 차별점: 고난도 문제와 검증된 입출력 테스트의 부족을 병목으로 지목하고, 418K 문제·580K long-reasoning 해답을 만들었습니다 [6].
- 파이프라인: 대회 문제와 oracle 해답을 시드로 새 문제 합성 → 문제마다 `generate_test_input`과 `validate_test_input`을 합성하고 규모 파라미터를 바꿔 입력 생성 → oracle이 없는 합성 문제는 QwQ-32B 해답 16개의 출력 벡터가 다수 일치할 때 그 출력을 정답으로 채택(mutual verification) [v].
- 검증: GPT-4o가 입출력 쌍을 직접 생성한 baseline의 출력 라벨 정확도는 12.7%이고, 다수 해답 합의(mutual verification)의 출력 라벨 정확도는 96.8%입니다(Table 5 Left) [6]. 입력·출력 분리 전후의 비교가 아니라 LLM 직접 생성 대 다수 해답 합의의 비교입니다.
- 이후 영향: "입력은 생성기 프로그램, 출력은 합의"라는 분리가 이후 HardTests, X-Coder의 기본 구조가 됐습니다.

**7. HardTests / HardTestGen (2025-05)**
- 차별점: "A well-disguised wrong solution program may only be detected by carefully human-written edge cases"라는 문제의식에서 출발합니다 [7].
- 파이프라인: Codeforces, AtCoder, Luogu, CodeContests, TACO에서 26.6K문제 수집 → 입력을 LLM 직접 생성 10개, 랜덤 생성기 20회, 출력 범주별 층화 생성, 오답 패턴을 노린 HackGen으로 생성 → `validate_input`으로 무효 입력 제거 → 사람이 쓴 oracle 최대 8개 중 두 개가 90% 넘게 일치할 때 출력 채택. 25.4%의 문제에는 special judge가 필요합니다 [7].
- 검증: 기존 테스트 대비 precision이 평균 11.22pp(초록 기준. 서론 기여 목록은 11.23pp) 오르고 어려운 문제에서는 최대 40pp 차이가 납니다. RL 비교에서 TACO 테스트는 pass@1을 낮추고 HardTests는 38.48에서 39.42로 올립니다 [7].
- 이후 영향: "테스트 품질이 RL 결과를 좌우한다"를 RL 통제 실험으로 처음 보인 논문 중 하나입니다.

**8. CodeContests+ (2025-06)**
- 차별점: 공개 문제·정답은 많지만 테스트를 구하기 어렵고, 테스트 품질이 평가 정확도를 직접 결정한다고 말합니다 [8].
- 파이프라인: 원본 13,610문제에서 interactive·이미지 의존·정답 부재 문제를 빼 11,690문제 → Generator agent가 testlib 기반 C++ 생성기와 명령(최소·최대·랜덤·코너 케이스) 작성 → Validator agent가 범위·형식·그래프 성질을 검사하고 실패 메시지를 agent에 돌려 수정 → 정답 코드로 출력 부착 [v].
- 검증: 10,166문제의 실제 제출 172만 건으로 TPR·TNR을 측정하는 평가법을 도입했습니다. TPR·TNR이 0.9 이상인 문제로 만든 HQ 부분집합으로 Qwen2.5-32B를 RL하면 LiveCodeBench avg@15가 0.622에서 0.637로 오릅니다 [v].
- 이후 영향: 2026-08 RobustTests는 CodeContests+를 오답 코드 기반 테스트로 보강해 `sid6/RobustTests`로 공개했습니다 [18]. Generator-Validator 구조는 Klear-CodeTest [19]와 NVIDIA gold-medal 파이프라인의 test-time 생성기·검증기에도 나타납니다 [11].

**9. X-Coder (2026-01)**
- 차별점: "no real-world tasks, solutions, or test cases are directly used for post-training" 조건에서 SFT부터 RL까지 돌릴 수 있는지를 묻습니다 [9].
- 규모: 논문 Table 1의 X-Coder 학습 데이터는 SFT 200K, RL 40K이고 모두 합성입니다 [9]. GitHub의 `hybrid_376k.jsonl`(376K)은 공개 파일 규모이며 논문 주 실험 규모가 아닙니다. 공개 RL 다운로드에는 비교용 실제 데이터 parquet(codeforces, taco, leetcode, klear_code)도 함께 들어 있습니다 [10].
- 파이프라인: 소규모 코드 지시 데이터에서 feature를 뽑아 진화시키고 트리로 묶음 → 부분 트리를 샘플링해 시나리오와 과제 생성 → 추론 모델이 해답과 테스트 생성 → 이중 검증으로 해답과 테스트 출력의 잡음 감소 [10].
- 결과: X-Coder-14B가 LiveCodeBench v5 avg@8 67.5%, v6 63.4%로 base 대비 40점 넘게 올랐다고 보고합니다 [9].
- 의미: 실제 대회 문제의 희소성과 오염 위험을 합성으로 우회하는 갈래의 2026년 대표입니다.

**10. NVIDIA Gold-Medal 파이프라인 (2026-09)**
- 차별점: 22,000개 대회 문제를 큐레이션해 Nemotron-3-Nano-CC를 SFT와 RL로, Nemotron-3-Ultra-CC를 SFT로 학습했습니다 [11].
- 공개 범위: 제3자 재배포 제한으로 학습 코퍼스 전체를 공개하지 않는다고 명시합니다 [11]. deck에서는 재현 가능한 데이터가 아니라 recipe 근거로 표시합니다.
- 파이프라인: 20년간 16개 대회 계열과 온라인 플랫폼 문제를 문제·제약·테스트·보조 파일·참조 해답을 갖춘 실행 환경으로 표준화 → 알려진 정답과 오답이 기대 점수를 받는지 확인하고 gpt-oss-120b 후보 해답으로 서술 결함·누락 파일 검출 → 약 4,000개 중 순차 평가가 300초를 넘는 문제를 빼 3,219개(train 2,847, validation 372)를 RL 코퍼스로 사용 → DeepSeek-V4-Flash trace 1.2M(Nano)으로 SFT [11]. vault 노트는 생성 예산을 Hard 문제(56.3%)와 self-improvement trace(17.3%)에 집중했다고 적지만 본문 텍스트에서는 이 비율을 확인하지 못했습니다 [v].
- 결과: IOI 2025 Score@1 기준 SFT가 21.7에서 46.7로 올렸고, RL은 46.7에서 48.5로 1.8pp에 그칩니다 [11]. 2026년 경쟁 프로그래밍에서 데이터의 핵심이 "어려운 문제에 몰아준 교사 trace"와 "subtask 채점이 되는 환경"임을 보여 줍니다.

## 2026 최신 후보

1. **Robust Code RL via Faulty-Code-Driven Test case Synthesis and Dense Reward Shaping** (2608.24135, 2026-08): 정답에 가까운 오답 코드(near-correct faulty code)에서 출발해 테스트를 만들고 행동 특징 클러스터링으로 중복 테스트를 거릅니다. 통과율 기반 단계형 보상으로 false negative를 줄입니다 [18]. CodeContests+ 보강판을 `sid6/RobustTests`로 공개했고 Qwen3-32B RL로 LiveCodeBench +3%p를 보고합니다 [18]. CodeContests+ 이후 "오답을 잡는 테스트"를 정면으로 겨냥한 최신 작업입니다.
2. **EvolveCoder: Evolving Test Cases via Adversarial Verification for Code Reinforcement Learning** (2603.12698, 2026-03): 후보 해답의 실행 행동에 맞춰 테스트를 여러 라운드 적대적으로 진화시킨 EvolveCoder-22k를 공개했습니다. 진화 후 pass@1이 43.80에서 31.22로 떨어질 만큼 테스트의 판별력이 오르고, Qwen3-4B RL에서 평균 4.2점 향상을 보고합니다 [27]. RobustTests와 함께 축 2(테스트 정확도)의 2026년 공개 데이터 대표입니다.
3. **Scaling Data Difficulty: Improving Coding Models via RL on Fresh and Challenging Problems (MicroCoder)** (2603.07779, 2026-03): 합성 없이 최신·고난도 실제 대회 문제만 다차원 난이도 필터로 고른 수만 개 규모 데이터입니다. 같은 크기의 기존 데이터 대비 300 step 안에 3배 큰 향상을 보고합니다 [28]. "적은 수의 어려운 문제로 RL"하는 추세를 공개 데이터로 뒷받침합니다.
4. **Nemotron-Cascade 2** (2603.19220, 2026-03): Code RL 단계에서 "Nemotron-Cascade coding corpus"로 만든 어려운 prompt 3.5K개와 엄격한 이진 실행 보상만으로 IOI·ICPC 금메달 수준을 보고했습니다 [22]. MicroCoder와 함께 적은 수의 고난도 문제로 RL하는 추세의 근거입니다.
5. **DRIVE: Data Curation Best Practices for RLVR in Competitive Code Generation** (2511.06307, 2025-11): 경쟁 코드 RL prompt를 어떻게 고를지 직접 다룬 데이터 큐레이션 연구입니다. 균일 분포의 대규모 단계 뒤에 고난도 소수 집합에 큰 rollout 예산을 쓰는 방식을 제안합니다 [29]. 축 5(RL 적합성)를 정면으로 다룬 논문입니다.
6. **CodeScaler** (2602.17684, 2026-02): 테스트 가용성의 한계를 reward model로 넘으려는 시도입니다 [23]. 데이터가 아닌 verifier라 핵심 목록에서는 뺐습니다.

## 탈락 후보

- APPS (2105.09938): 고전 벤치마크이자 원천이지만 TACO·OpenCodeReasoning이 문제를 흡수했습니다 [24].
- OpenCodeReasoning-II (2507.09075): OpenCodeReasoning의 규모·C++·critique 확장이라 1편 상세에 합쳤습니다 [15].
- Klear-CodeTest (2508.05710): Generator-Validation 구조가 CodeContests+와 겹치고 규모를 확인하지 못했습니다. Olmo 3는 KlearReasoner Code 6,272개를 RL에 씁니다 [13][19].
- DeepCoder (Agentica, 2025-04): arXiv 논문이 없는 블로그 recipe라 채택 현황에만 적었습니다 [12].
- AutoCode (2510.12803): 문제와 테스트를 대회 수준으로 출제하는 연구지만 공개 학습 데이터로 쓰인 근거를 찾지 못했습니다 [25].
- Genetic-Instruct (2407.21077): 750만 쌍 합성 지시 데이터지만 실행 테스트 검증이 없는 SFT 데이터라 이 deck의 검증 축에 맞지 않습니다. vault: `Data/Code/SFT/Genetic-Instruct.md`.
- Competitive Programming with Large Reasoning Models (OpenAI, 2502.06807): 모델·추론 전략 보고서이고 데이터를 공개하지 않았습니다.
- VeriContest (2605.08553): Verus 증명까지 갖춘 벤치마크이며 학습 데이터가 아닙니다.
- SYNTHETIC-1/2 (PrimeIntellect): 널리 쓰이지만 arXiv 논문이 없어 근거 확인이 어려워 채택 현황에만 남겼습니다.
- Beyond the Verdict / ARBITER (2610.18760): USACO 2026 대회로 USACO-JUDGE를 만들고 반례를 증거로 내는 35B MoE verifier를 RL로 학습해 반례 성공률을 40.61%에서 62.67%로, verdict 정확도를 71.41%에서 87.41%로 올렸습니다 [20]. 새 학습 데이터가 아니라 verifier 모델이 기여이고 범위 규칙(verifier는 언급만)에 따라 2026 최신 후보에서 내렸습니다.
- RefineRL (2604.00790): 공개 테스트로 자기 해답을 검증하며 반복 수정하는 Skeptical-Agent와 그 RL을 제안하지만, 초록에서 "only standard RLVR data"를 쓴다고 밝혀 새 데이터를 기여하지 않습니다 [21]. 2026 최신 후보에서 내렸습니다.

## 2026년 12월 채택 현황

- **Olmo 3 Think RL 7B**: 코드 RLVR 21,385개 = AceCoder 10,107, KlearReasoner Code 6,272, SYNTHETIC-2 3,000, Llama-Nemotron Post-Training Dataset 2,006 [13].
- **Nemotron 3 Nano**: 경쟁 코딩 RL 과제를 OpenCodeReasoning에서 가져와 unit test를 50개로 제한한 뒤 22K 과제를 사용합니다. SFT는 같은 prompt에 DeepSeek-R1-0528 응답을 씁니다 [16].
- **Nemotron-Cascade 2**: Code RL에 "Nemotron-Cascade coding corpus"에서 만든 어려운 prompt 3.5K개와 엄격한 이진 실행 보상을 씁니다 [22]. 그 corpus의 원천 플랫폼 구성은 확인하지 못했습니다.
- **NVIDIA Nemotron-3-Nano-CC / Ultra-CC**: 자체 큐레이션 22,000문제와 DeepSeek-V4-Flash trace를 씁니다. 학습 코퍼스는 공개하지 않습니다 [11].
- **DeepCoder-14B**: TACO-Verified 약 7.5K, SYNTHETIC-1 16K, LiveCodeBench 600개를 걸러 24K로 RL했고, KodCode와 LeetCode는 "too easy"한 사례로 들어 뺐습니다 [12].
- **OpenThoughts3 (OpenThinker3)**: 코드 질문 출처로 StackExchange-CodeGolf와 OpenCodeReasoning을 고르고 QwQ-32B로 질문당 16개 응답을 만들어 코드 250K를 구성했습니다 [17].

## 미확인 항목

1. AlphaCode 논문 표에서 CodeContests split별 문제 수를 직접 확인하지 못했습니다. 원본 13,610문제는 CodeContests+ 본문의 "from 13,610 to 11,690" 서술로 확인했습니다 [8].
2. Klear-CodeTest의 문제 수와 테스트 수를 확인하지 못했습니다.
3. NVIDIA Gold-Medal 논문의 Hard 문제 56.3%, self-improvement trace 17.3%는 vault 노트 수치이며 본문 텍스트에서 확인하지 못했습니다. 그림에만 있을 수 있습니다.
4. Nemotron-Cascade 2가 Code RL prompt를 만든 "Nemotron-Cascade coding corpus"의 원천 플랫폼 구성을 확인하지 못했습니다.
5. DeepCoder 데이터 구성은 블로그 근거이며 arXiv 논문이 없습니다 [12].
6. AceCoder seed가 Magicoder·StackPyFunction이라는 vault 기재를 확인하지 못했습니다. HF 카드는 source 값 3종만 보여 줍니다.

## References

[1] Competition-Level Code Generation with AlphaCode, https://arxiv.org/abs/2203.07814
[2] TACO: Topics in Algorithmic COde generation dataset, https://arxiv.org/abs/2312.14852
[3] ACECODER: Acing Coder RL via Automated Test-Case Synthesis, https://arxiv.org/abs/2502.01718
[4] OpenCodeReasoning: Advancing Data Distillation for Competitive Coding, https://arxiv.org/abs/2504.01943 ; https://arxiv.org/html/2504.01943v2
[5] nvidia/OpenCodeReasoning dataset card, https://huggingface.co/datasets/nvidia/OpenCodeReasoning
[6] rStar-Coder: Scaling Competitive Code Reasoning with a Large-Scale Verified Dataset, https://arxiv.org/abs/2505.21297 ; https://arxiv.org/html/2505.21297v1
[7] HARDTESTGEN: A High-Quality RL Verifier Generation Pipeline for LLM Algorithmic Coding, https://arxiv.org/abs/2505.24098 ; https://arxiv.org/html/2505.24098v2
[8] CodeContests+: High-Quality Test Case Generation for Competitive Programming, https://arxiv.org/abs/2506.05817 ; https://arxiv.org/html/2506.05817v1
[9] X-Coder: Advancing Competitive Programming with Synthetic Tasks, Solutions, and Tests, https://arxiv.org/abs/2601.06953 ; https://arxiv.org/html/2601.06953v3
[10] X-Coder GitHub repository, https://github.com/JieWu02/X-Coder
[11] Post-Training Language Models for Gold-Medal Performance in Coding Competitions, https://arxiv.org/abs/2609.02849 ; https://arxiv.org/html/2609.02849v2
[12] DeepCoder: A Fully Open-Source 14B Coder at O3-mini Level (Together AI blog), https://together.ai/blog/deepcoder
[13] allenai/Dolci-Think-RL-7B dataset card, https://huggingface.co/datasets/allenai/Dolci-Think-RL-7B
[14] KodCode: A Diverse, Challenging, and Verifiable Synthetic Dataset for Coding, https://arxiv.org/abs/2503.02951 ; https://arxiv.org/html/2503.02951v2
[15] OpenCodeReasoning-II: A Simple Test Time Scaling Approach via Self-Critique, https://arxiv.org/abs/2507.09075
[16] Nemotron 3 Nano: Open, Efficient Mixture-of-Experts Hybrid Mamba-Transformer Model for Agentic Reasoning, https://arxiv.org/abs/2512.20848
[17] OpenThoughts: Data Recipes for Reasoning Models, https://arxiv.org/abs/2506.04178
[18] Robust Code RL via Faulty-Code-Driven Test case Synthesis and Dense Reward Shaping, https://arxiv.org/abs/2608.24135
[19] Klear-CodeTest: Scalable Test Case Generation for Code Reinforcement Learning, https://arxiv.org/abs/2508.05710
[20] Beyond the Verdict: Agentic Code Judging with Verifiable Feedback, https://arxiv.org/abs/2610.18760
[21] RefineRL: Advancing Competitive Programming with Self-Refinement Reinforcement Learning, https://arxiv.org/abs/2604.00790
[22] Nemotron-Cascade 2: Post-Training LLMs with Cascade RL and Multi-Domain On-Policy Distillation, https://arxiv.org/abs/2603.19220 ; https://arxiv.org/html/2603.19220v2
[23] CodeScaler: Scaling Code LLM Training and Test-Time Inference via Reward Models, https://arxiv.org/abs/2602.17684
[24] Measuring Coding Challenge Competence With APPS, https://arxiv.org/abs/2105.09938
[25] AutoCode: LLMs as Problem Setters for Competitive Programming, https://arxiv.org/abs/2510.12803
[26] KodCode/KodCode-V1 dataset card, https://huggingface.co/datasets/KodCode/KodCode-V1
[27] EvolveCoder: Evolving Test Cases via Adversarial Verification for Code Reinforcement Learning, https://arxiv.org/abs/2603.12698
[28] Scaling Data Difficulty: Improving Coding Models via RL on Fresh and Challenging Problems, https://arxiv.org/abs/2603.07779
[29] DRIVE: Data Curation Best Practices for RLVR in Competitive Code Generation, https://arxiv.org/abs/2511.06307

검증: 2026-12-21 2차 웹 조사(누락 탐색·원문 대조) 반영.
