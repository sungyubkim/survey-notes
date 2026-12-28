# Math post-training 데이터 조사

## 결론

수학 post-training 데이터는 2024년까지 "공개 문제를 모아 짧은 CoT 풀이를 붙이는" 단계(NuminaMath [1])에 머물렀고, 2025년 DeepSeek-R1 이후 두 갈래로 갈라졌습니다. SFT 갈래는 강한 teacher의 장문 reasoning trace를 증류하는 방향으로 가서, 소량 정선(s1·LIMO [2][3])에서 시작해 대량·다중 sampling(OpenMathReasoning [6], OpenThoughts [7])을 거쳐 teacher의 추론 모드와 도구 사용까지 나눈 다중 모드 trace(Nemotron-Math [9])로 진화했습니다. RLVR 갈래는 "답을 기계적으로 검증할 수 있는 prompt"를 만드는 방향으로 가서, 정답 형식 정리(Big-Math [4], DAPO-Math-17K [5])와 난도·오염 관리(DeepMath-103K [8], 학생 모델 크기별 난도 점수를 붙인 Skywork-OR1 [19])를 지나, 2026년에는 기존 prompt가 현재 policy에 너무 쉽거나 어렵다는 문제(pass rate 0/1)를 합성으로 푸는 단계(PromptCoT 2.0 [10], Composition-RL [11], MagicBeanStalk [14])에 와 있습니다. 2026년 12월 기준 공개 recipe의 표준은 SFT에 AoPS·StackExchange 문제에 최신 오픈 teacher(gpt-oss-120b, DeepSeek-V4-Pro)의 trace를 붙인 NVIDIA 계열 데이터 또는 OpenThoughts3를, RLVR에 DAPO-Math·Skywork-OR1·AceReason-Math 등 여러 공개 prompt 세트를 섞어 쓰는 방식입니다 [12][13][17][18][26]. 다만 공개 RLVR 세트 대부분이 NuminaMath 계열의 소수 원천에서 파생되었고 벤치마크 누출도 넓게 퍼져 있다는 계보 분석이 2026년에 나왔고 [15], 같은 해 semantic 필터 기반 오염 제거가 표본의 88%를 잘못 지운다는 감사 결과도 나와 오염 제거 정책 자체의 비용이 새 쟁점이 되었습니다 [30].

## 범위

- 넣는 것: 자연어 수학 문제에 대한 SFT trace 데이터(정답 풀이·장문 reasoning·TIR), RLVR용 검증 가능 prompt 데이터, 수학 문제 합성 방법 중 공개 데이터셋을 낸 논문.
- 빼는 것:
  - 수학 benchmark(AIME, HMMT, IMO-Bench, MathNet 등). BRIEF 규칙에 따라 동기 근거로만 언급합니다.
  - Lean 등 형식 증명(formal proving) 데이터. 검증기·데이터 형태가 달라 별도 주제로 봅니다. 자연어 증명 RL(DeepSeekMath-V2 [21], An Open Recipe for IMO Gold [29] 등)은 final-answer 규칙 검증 대신 LLM verifier를 reward로 쓰므로 핵심 목록에 넣지 않고 "2026 최신 후보"와 "탈락 후보"에서만 다룹니다. 이 흐름에서도 데이터를 공개한 논문(IMO Gold [29])이 나왔으므로 2026 최신 후보 1순위로 둡니다.
  - 사전학습·mid-training 수학 코퍼스(Nemotron-CC-Math, Lean-Pool 등).
  - 알고리즘이 주 기여인 RLVR 논문(DAPO 알고리즘 부분, QuestA, MathForge의 DGPO). 데이터 부분만 해당 논문에서 따옵니다.
- 인접 deck과의 경계: 수학·코드·과학을 함께 담은 OpenThoughts는 수학 데이터 비중이 가장 커서 이 deck에 넣고, 02 Competitive Code와 03 Science deck은 같은 논문을 자기 도메인 관점으로만 짧게 참조하면 됩니다. 도메인 혼합 비율(수학 RL 후 코드 RL 등)은 17 Mixture deck이 다룹니다.

## 차별점 축

| 축 | 정의 | 논문들이 경쟁하는 지점 |
|---|---|---|
| 문제 출처 (sourcing) | 문제를 어디서 가져오거나 어떻게 만드는가 | 사람이 쓴 경시·포럼 문제(AoPS, StackExchange)를 얼마나 넓게 긁는가 대 LLM으로 새 문제를 얼마나 어렵고 다양하게 합성하는가 |
| 검증 가능성 (verifiability) | 정답을 규칙 기반으로 채점할 수 있는 형태인가 | 객관식·증명·다중 답을 제거하거나 정수·closed-form 답으로 바꾸는 방식, 참조 답의 오류 교정 |
| 난도 보정 (difficulty calibration) | 학습 대상 모델에 맞는 난도인가 | 고정 난도 라벨(level 5~9) 대 target policy의 pass rate로 재는 동적 난도, 너무 쉬운 문제를 버리는가 되살리는가 |
| 오염 관리 (decontamination) | 평가 benchmark와 겹치지 않는가 | n-gram·embedding·LLM judge로 얼마나 철저히 걸러내는가, 원천 추적까지 하는가, 잘못 지우는 비용을 감수하는가 |
| trace 품질과 다양성 | SFT 응답을 누가 몇 개, 어떤 형식으로 쓰는가 | teacher 선택, 질문당 sample 수, 추론 길이·모드, 코드 실행(TIR) 포함 여부, 정답 검증을 할지 말지 |
| 규모 대 정선 (scale vs. curation) | 얼마나 많이 넣는가 | 1K 정선 데이터 대 수백만 trace, 같은 compute에서 어느 쪽이 학생을 더 잘 가르치는가 |

## 핵심 논문 (11편, 시간순)

| # | 논문 | 연도 | arXiv ID | 갈래 | 깊게 판 축 | 앞 데이터의 한계 → 이 논문이 바꾼 것 | 규모 | vault 노트 |
|---:|---|---|---|---|---|---|---|---|
| 1 | NuminaMath | 2024 | 없음 (공식 기술 보고서 [1]) | SFT (이후 RLVR 원천) | 문제 출처 | MATH·GSM8K 수천 개 규모, 강한 수학 모델의 데이터 비공개 → K-12·olympiad·AoPS PDF를 OCR·번역·CoT 정렬해 대규모 공개 | 859,608 문제 [1] | `Data/Math/SFT/NuminaMath.md` |
| 2 | s1: Simple test-time scaling / LIMO | 2025 | 2501.19393 / 2502.03387 | SFT | 규모 대 정선 | 대량 SFT가 필요하다는 통념 → 난도·다양성·품질로 고른 약 1K 장문 trace만으로 강한 추론 유도 | s1K 1,000개(후보 59,029개) [2], LIMO 800개(후보 2,125개) [3] | `Data/Math/SFT/s1k.md`, `Data/Math/SFT/LIMO.md` |
| 3 | Big-Math | 2025 | 2502.17387 | RLVR | 검증 가능성 | 공개 데이터는 "작고 품질 좋은 사람 문제" 대 "크고 품질 불확실한 합성 문제" 양자택일 → RL용 세 조건(유일 검증 답·open-ended·closed-form)으로 필터, 객관식을 open-ended로 재구성 | 250K 이상, 재구성 47K [4] | `Data/Math/RLVR/Big-Math.md` |
| 4 | DAPO (DAPO-Math-17K) | 2025 | 2503.14476 | RLVR | 검증 가능성 | 수식 답의 형식이 제각각이라 rule-based 채점이 불안정 → AIME처럼 모든 답을 정수로 바꾸도록 문제 자체를 수정 | 17K prompt [5] | 없음 |
| 5 | DeepMath-103K | 2025 | 2504.11456 | RLVR (+SFT용 R1 풀이) | 난도 보정, 오염 관리 | 기존 RL 세트가 쉽고 benchmark 오염 위험 → 난도 5~9 중심, 다수 benchmark 대비 엄격한 decontamination, 문제당 R1 풀이 3개 동봉 | 103K [8] | `Data/Math/RLVR/DeepMath-103K.md` |
| 6 | OpenMathReasoning (AIMO-2 우승) | 2025 | 2504.16891 | SFT | 문제 출처, trace 형식 | 공개 장문 trace가 적고 코드 실행이 장문 추론과 결합되지 않음 → AoPS 문제 540K에 장문 CoT 3.2M, TIR 1.7M 생성 | 540K 문제, 3.2M CoT, 1.7M TIR [6] | `Data/Math/SFT/OpenMathReasoning.md` |
| 7 | Skywork Open Reasoner 1 (Skywork-OR1-RL-Data) | 2025 | 2505.22312 | RLVR | 난도 보정 | 고정 난도 라벨은 학습할 학생 모델의 실제 정답률과 어긋남 → 문제마다 학생 모델 크기별(1.5B/7B/32B) 난도 점수(0~16)를 붙이고 양 끝 점수 문제를 학생별로 제외 | 수학 약 105K, 코드 14K [19] | 없음 |
| 8 | OpenThoughts | 2025 | 2506.04178 | SFT | trace 품질과 다양성 | 데이터 recipe 선택이 감에 의존 → 1,000회 이상 통제 실험으로 출처·필터·질문당 sample 수·teacher를 단계별 결정 | 1.2M (수학 850K, 코드 250K, 과학 100K) [27] | `Data/Math/SFT/OpenThoughts.md` |
| 9 | PromptCoT 2.0 | 2025 | 2509.19894 | RLVR + SFT | 문제 출처 (합성) | 사람 문제는 비싸고 기존 합성 문제는 쉽고 좁음 → rationale을 잠재변수로 둔 EM loop로 더 어렵고 분포가 다른 문제 합성, self-play RL과 SFT 모두에 사용 | SFT 코퍼스 4,766,890 prompt [10] | `Data/Math/RLVR/PromptCoT-2.0.md` |
| 10 | Nemotron-Math | 2025 | 2512.15489 | SFT | trace 품질과 다양성, 문제 출처 | 단일 모드 teacher trace, 경시 문제 편중 → gpt-oss-120b의 high/medium/low 추론 모드 × TIR 유무로 trace 생성, StackExchange-Math 262K 추가 | 생성 7.5M, 공개 7.09M trace, 문제 347K [9][17] | 없음 |
| 11 | Composition-RL | 2026 | 2602.12036 | RLVR | 난도 보정 | 학습이 진행되면 pass rate 1인 prompt가 늘어 유효 데이터가 줄어듦 → 기존 prompt를 순차 조합해 더 어려운 검증 가능 prompt를 오프라인 생성 | MATH-Composition-199K, Physics-MATH-Composition-141K [11] | `Data/Math/RLVR/Composition-RL-Compose-Your-Verifiable-Prompts-for-Reinforcement-Learning-of-Large-Language-Models.md` |

### 논문별 상세

#### 1. NuminaMath (2024) [1]

- 스스로 내세우는 차별점: 고등학교 연습 문제부터 olympiad까지 약 860K 문제를 CoT 형식으로 통일해 공개했다는 점입니다. 데이터셋 카드는 처리 단계를 "OCR from the original PDFs, segmentation into problem-solution pairs, translation into English, realignment to produce a CoT reasoning format, and final answer formatting"으로 적습니다 [1].
- 파이프라인: 원천은 cn_k12 276,591, olympiads 150,581, orca_math 153,334, synthetic_math 167,895, synthetic_amc 62,111, aops_forum 30,201, MATH 7,478, GSM8K 7,345, amc_aime 4,072이고 합계 859,608입니다 [1]. PDF OCR, 문제·풀이 분할, 번역, CoT 재정렬, 정답 표준화 순서로 진행합니다.
- 검증·필터: 기술 보고서 §3.4가 오염 제거를 적습니다. MATH·GSM8K·AIME 2024·AMC12 2023을 기준으로 10-gram 정확 일치를 지우고(합성 데이터와 MATH 학습셋 제외), Mistral embedding 거리 0.15 미만인 문제를 지웠습니다 [1]. 데이터셋 카드에는 이 서술이 없습니다. 보고서 §5는 합성 데이터의 정답을 검증하지 못했다고 적습니다 [1].
- 이후 영향: 2026년 ATLAS 계보 분석은 공개 RLVR 수학 데이터 1.45M 인스턴스의 99.7% 이상을 20개 원천으로 추적했고, 최상위 수집체로 Lila, NuminaMath-CoT, NuminaMath-1.5를 지목했습니다 [15]. 원천 크기 상위가 cn_k12 342,217, olympiads 296,998, synthetic_math 149,520, orca_math 125,311, aops_forum 107,244로 NuminaMath의 분류명과 그대로 일치합니다 [15]. Big-Math, DeepScaleR, OpenR1-Math, DAPO 이후 세트 대부분이 이 데이터의 재가공입니다.

#### 2. s1 / LIMO (2025) [2][3]

- 차별점: s1은 "difficulty, diversity, and quality" 세 기준으로 고른 1,000개 질문과 reasoning trace(s1K)를 만들었습니다 [2]. LIMO는 "sophisticated reasoning can emerge through minimal but strategically designed demonstrations"라는 LIMO 가설을 내세웁니다 [3].
- 파이프라인: s1은 16개 원천의 후보 59,029개에서 품질 필터, 기준 모델이 못 푸는 문제를 남기는 난도 필터, 주제 분류 기반 다양성 표본화를 거칩니다 [2]. LIMO는 후보 풀(LIMO-Pool) 2,125개에서 강한 모델의 낮은 정답률로 문제 난도를, 길이·자기 검증·탐색성 같은 규칙 점수로 풀이 품질을 따로 골라 최종 800개를 씁니다 [3].
- 검증·필터: 정답 일치보다 "teacher trace가 얼마나 좋은 인지 템플릿인가"를 기준으로 고릅니다.
- 이후 영향: "적은 정선 데이터로 장문 추론을 깨운다"는 관점을 확립했고, 이후 데이터 논문이 난도 필터와 응답 길이 필터를 기본 단계로 넣게 만들었습니다(OpenThoughts가 이를 대규모로 재검증 [7]). 다만 규모를 키운 OpenThoughts·Nemotron 계열이 실제 recipe에서는 이겼으므로, 2026년에는 "SFT 데이터 선택 원리"의 근거로만 쓰입니다.
- 선정 판단: 2025~2026년 공개 recipe(Olmo 3, Nemotron 3 Nano·Ultra)에서 s1K·LIMO 데이터를 쓴 사례는 찾지 못했지만, 소량 정선이라는 방식을 처음 도입한 계보의 전환점이므로 핵심 목록에 남깁니다.

#### 3. Big-Math (2025) [4]

- 차별점: 초록이 기존 공개 데이터를 "a small collection of high-quality, human-written problems or a large corpus of machine-generated problems of uncertain quality"의 양자택일로 규정하고, RL용 세 조건(uniquely verifiable, open-ended, closed-form)을 내세웁니다 [4].
- 파이프라인: HARP · Omni-MATH · NuminaMath 3개 데이터셋의 9개 출처(NuminaMath 하위셋 7개 포함) 643,374문제에서 시작해(원문 Table 1) 필터마다 수작업 검증을 하고, 객관식 47K를 open-ended로 재구성한 Big-Math-Reformulated를 추가합니다 [4].
- 검증·필터: 필터 단위 사람 검증, 다중 답·증명·객관식 제거.
- 이후 영향: "RL 데이터는 SFT 데이터와 다른 조건(검증 가능 답)을 만족해야 한다"는 기준을 처음 명시적으로 정리했습니다. ATLAS는 big_math를 20개 원자 원천 중 하나로 분류합니다 [15].

#### 4. DAPO-Math-17K (2025) [5]

- 차별점: 웹과 대회 공식 페이지에서 모은 문제의 답을 "inspired by AIME" 방식으로 정수로 바꿨습니다. 예를 들어 $(a+\sqrt{b})/c$ 형태 답은 $a+b+c$를 묻도록 LLM이 문제를 고칩니다 [5].
- 파이프라인: 웹 스크래핑과 수작업 주석, LLM으로 문제 문장 수정, 17K prompt와 정수 답 쌍으로 정리 [5].
- 검증·필터: 정수 일치만 보면 되므로 math-verify류 파서의 형식 오류를 없앱니다.
- 이후 영향: verl 등 공개 RL 프레임워크의 기본 예제 데이터가 되었고 HF 페이지 기준 월 다운로드 103,719건, 175개 모델이 사용합니다 [16]. Olmo 3 Think RL은 DAPO-Math를 2,584개 섞었고 [18], Nemotron 3 Nano는 RLVR 수학 환경에 DAPO 17K를 씁니다 [26]. 2026년 ATLAS는 DAPO-Math-17k의 누출 인스턴스를 StackExchange 원천 인스턴스로 바꾼 DAPO++를 냈습니다 [15]. 오염 제거 ablation(Table 5)에서 평균 점수는 떨어지지 않았고 원문은 AIME에서 가장 크게 오른다고 적지만, 표로 보면 4개 비교 중 3개에서만 AIME가 가장 크게 올랐습니다(1.7B DAPO는 AMC23 +2.4가 최대). DAPO++는 Table 1에서 오염 제거한 DAPO-Math-17k보다 평균이 높지만(1.7B 15.0 → 15.7, 8B 29.3 → 29.6) 1.7B AIME25는 5.9에서 3.3으로 떨어집니다 [15].
- 주의 사항: HF 공개본은 1,791,700행으로 약 17K prompt가 반복 저장되어 있습니다. 그대로 쓰면 중복 학습이 되므로 중복을 제거한 뒤 씁니다 [16].

#### 5. DeepMath-103K (2025) [8]

- 차별점: 초록이 "high difficulty (primarily levels 5-9), rigorous decontamination against numerous benchmarks, and verifiable answers"를 세 축으로 내세웁니다 [8].
- 파이프라인: 원천 수집, embedding과 LLM judge를 쓴 benchmark 오염 제거, 난도 라벨링으로 고난도만 남기기, 답 검증(vault 노트 기준 4단계). 문제마다 DeepSeek-R1 풀이 3개를 붙여 SFT에도 쓰게 했습니다 [8].
- 검증·필터: 정답이 일관되게 재현되는 문제만 남깁니다.
- 이후 영향: "어렵고 오염 없는 RL prompt"를 데이터 품질 기준으로 굳혔고, 같은 시기의 Skywork-OR1 [19], AceReason [20], Polaris [22]가 난도 필터를 핵심 단계로 넣는 흐름과 함께 갑니다.

#### 6. OpenMathReasoning (2025) [6]

- 차별점: 초록이 세 기둥으로 "540K unique high-quality math problems, including olympiad-level problems, and their 3.2M long-reasoning solutions", 장문 추론과 코드 실행을 결합한 "1.7M high-quality Tool-Integrated Reasoning solutions", 후보 중 최선을 고르는 GenSelect를 제시합니다 [6].
- 파이프라인: AoPS 포럼에서 문제 추출·정제, DeepSeek-R1·QwQ로 장문 풀이 생성, TIR은 instruction 모델에서 출발해 코드가 실제 계산 이득을 주는 풀이만 반복 증류(vault 노트).
- 검증·필터: 참조 답과 비교, 코드 사용의 효용 판정으로 TIR 필터링.
- 이후 영향: AoPS를 대규모 장문 trace 원천으로 정착시켰고, NVIDIA의 후속 Nemotron-Math [9]와 Nemotron-SFT-Math-v4 [12]가 이 AoPS 문제 85K를 그대로 이어받습니다.

#### 7. Skywork Open Reasoner 1 / Skywork-OR1-RL-Data (2025) [19]

- 차별점: 수학 약 105K·코드 14K 문제마다 학생 모델 크기별(1.5B/7B/32B) 난도 점수(0~16)를 붙여, 난도를 문제 고유 라벨이 아니라 "어느 크기의 학생에게 어려운가"로 기록한 RL prompt 세트입니다 [19].
- 파이프라인: 문제마다 1.5B/7B/32B 학생 기준 난도 점수를 따로 기록하고, 학습할 학생에 맞춰 점수가 0이나 16인 문제를 제외합니다 [19].
- 검증·필터: 학생별로 양 끝 점수(0·16) 문제를 빼므로 같은 세트에서도 학생 크기마다 다른 부분집합을 씁니다 [19].
- 이후 영향: 모델별 난도 보정을 데이터 형식 자체에 넣은 세트입니다. Nemotron 3 Nano의 RLVR 수학 환경은 DAPO 17K와 Skywork-OR1 수학 104K 두 원천으로 구성되며, Skywork-OR1이 더 큰 쪽입니다 [26]. ATLAS가 추적한 공개 RLVR 세트에도 포함됩니다 [15]. 논문의 주 기여는 RL recipe이지만 데이터 자체가 2025~2026년 공개 recipe에 실제로 쓰이므로 핵심 목록에 넣습니다.

#### 8. OpenThoughts (2025) [7]

- 차별점: "systematically investigating each step of our data generation pipeline with 1,000+ controlled experiments"를 내세웁니다 [7].
- 파이프라인: question sourcing, source mixing, question filtering, dedup과 다중 응답 sampling, answer filtering, teacher selection의 6단계를 31.6K 규모 통제 실험으로 하나씩 정하고 1.2M으로 확장했습니다(vault 노트). teacher는 QwQ-32B입니다 [7]. 공개본 OpenThoughts3-1.2M은 수학 850K, 코드 250K, 과학 100K로 구성됩니다 [27].
- 검증·필터: 정답 검증과 다수결 필터가 전체 응답을 그대로 쓰는 baseline을 일관되게 이기지 못했고, 수학은 상위 한 출처만 쓰는 쪽이 여러 출처를 섞는 쪽보다 좋았으며, 질문당 16개 응답을 뽑는 answer diversity가 확장 축으로 작동했다고 보고합니다(vault 노트).
- 이후 영향: "질문 수보다 질문당 trace 수", "teacher 벤치마크 점수가 teaching utility를 대표하지 않는다"는 결론이 이후 데이터 논문의 기본 가정이 되었습니다. Olmo 3 Think SFT가 OpenThoughts 3를 941,166 prompt 규모로 가장 큰 원천으로 씁니다 [13].

#### 9. PromptCoT 2.0 (2025) [10]

- 차별점: "replaces hand-crafted heuristics with an expectation-maximization (EM) loop"로 rationale을 반복 개선해 문제를 합성하고, 결과 문제가 "fundamentally harder and distributionally distinct"하다고 주장합니다 [10]. 초록은 이를 "prompt synthesis as a new axis for scaling reasoning"이라 부릅니다 [10].
- 파이프라인: 개념 추출, rationale 생성 모델과 문제 생성 모델을 EM으로 교대 학습, 결합 로그우도로 rationale 선별(vault 노트). 합성 문제는 강한 모델의 self-play RL과 약한 모델의 SFT 두 체제에 쓰고, SFT 코퍼스는 4,766,890 prompt입니다 [10].
- 검증·필터: self-play에서는 verifiable feedback, SFT에서는 teacher 증류 trace를 씁니다.
- 이후 영향: Qwen3-30B-A3B-Thinking-2507에 self-play를 적용해 AIME 24/25에서 +4.4/+4.8을 보고했고, Qwen2.5-7B-Instruct를 합성 prompt만으로 SFT해 사람·혼합 데이터 학습 모델을 넘었다고 보고합니다 [10]. "사람 문제 고갈"을 합성으로 넘는 계보의 기준점입니다. 전신 PromptCoT 1.0은 `Data/Math/SFT/PromptCoT-Synthesizing-Olympiad-level-Problems-for-Mathematical-Reasoning-in-Large-Language-Models.md`에 있습니다.

#### 10. Nemotron-Math (2025) [9]

- 차별점: 초록이 "diverse reasoning styles, long-form traces, and effective tool integration"을 기존 데이터가 제한적으로만 제공한다고 지적하고, gpt-oss-120b의 다중 모드 생성으로 "7.5M solution traces across high, medium, and low reasoning modes, each available both with and without Python tool-integrated reasoning"을 만들었다고 내세웁니다 [9]. 7.5M은 필터 전 생성량이고, 공개 데이터셋 카드의 필터 후 규모는 7,085,839개(low 1,718,159, medium 2,502,305, high 2,865,375)입니다 [17].
- 파이프라인: AoPS 85K(OpenMathReasoning에서 유래)와 StackExchange-Math 262K(Math StackExchange와 MathOverflow 포함)를 합친 문제 347K, 6개 설정마다 8개 풀이 생성 [9][17]. 데이터셋 카드는 low 모드 pass rate 0.8 초과 문제 제거, 증명·객관식·yes/no 제거, benchmark 오염 제거, 포럼 답이 high 모드 16개 출력(TIR 8개와 TIR 없는 8개)과 모두 불일치하면 다수결 답으로 교체, LLM judge로 오답 제거를 적습니다 [17].
- 검증·필터: 참조 답 교정까지 하는 점이 이전 세대와 다릅니다.
- 이후 영향: 같은 AoPS 문제에서 원래 OpenMathReasoning보다 낫고, StackExchange-Math 추가가 HLE-Math 일반화를 크게 높였다고 보고합니다 [9]. 카드에 따르면 Nemotron 3 Nano 학습에 일부가 쓰였고 [17], Nano 기술 보고서는 Nemotron Nano 2와 같은 전략에 응답을 GPT-OSS 120B로 갱신하고 TIR trace를 추가했다고 적습니다 [26]. 후속 Nemotron-SFT-Math-v4(2026-05)는 같은 문제에 DeepSeek-V4-Pro trace를 붙여 Nemotron 3 Ultra와 Nemotron 3.5 Lightning 학습에 썼습니다 [12].

#### 11. Composition-RL (2026) [11]

- 차별점: 초록이 기존 연구가 pass rate 0인 어려운 prompt에만 집중했다고 지적하고, "easy prompts with a pass rate of 1 also become increasingly prevalent as training progresses"를 병목으로 내세웁니다 [11].
- 파이프라인: Sequential Prompt Composition으로 한 문제의 답에서 수치를 뽑아 다음 문제의 변수로 넣어 연결하고, 조합 prompt를 고정 원천에서 한 번 생성·검증해 RL에 씁니다. MATH 학습셋 약 12K(MATH500 제외)에서 MATH-Composition-199K를, 교차 도메인용으로 Physics-MATH-Composition-141K를 만듭니다. 조합 깊이를 점점 키우는 curriculum 변형이 있습니다 [11].
- 검증·필터: 중간 값이 검증 가능하므로 조합 문제의 정답도 자동으로 정해집니다(vault 노트).
- 이후 영향: optimizer를 바꾸지 않고 데이터만 바꿔 Qwen3-4B/8B/14B/30B-A3B Base에서 일관된 향상을 보고했고 코드·데이터·모델을 공개했습니다 [11]. 다른 도메인 prompt를 조합하는 교차 도메인 RL로도 확장됩니다 [11]. 같은 문제의식을 policy·rollout budget 보정 합성으로 밀어붙인 MagicBeanStalk [14]가 2026년 10월에 나왔습니다.

## 2026 최신 후보

1. An Open Recipe for IMO Gold (Nemotron-Math-Proofs-v3-SFT/RL, 2609.10712, 2026-09) [29]: 자연어 증명 RL 흐름에서 처음으로 CC BY 4.0으로 데이터를 공개했습니다. SFT는 AoPS 증명 문제 15,818개에 DeepSeek-V4-Pro의 증명 생성 58,543, refinement 67,971, verifier 236,360, meta-verifier 52,016 trace(합 414,890)를 담고, RL은 pass 1~3/4인 9,597문제입니다. reward는 DeepSeekMath-V2 방식을 따르고, 결과 시스템이 IMO 2026 금메달선(30/42)에 도달했습니다 [29]. final-answer 검증 다음 단계로 "검증기 trace까지 학습 데이터로 만드는" 공개 데이터라 1순위로 둡니다. 핵심 목록에 넣지 않은 이유는 범위 절에 적었습니다.
2. MagicBeanStalk (2610.12659, 2026-10) [14]: 널리 쓰는 공개 RLVR 수학 세트를 모은 코퍼스의 약 88%가 고정 policy·rollout budget에서 전부 맞히거나 전부 틀리는 "zero-advantage trap"에 빠진다고 측정했습니다. 어려운 seed를 분해한 뒤 재귀적으로 키워 policy와 budget에 맞춘 문제 가족을 합성하고, gpt-oss-120b를 61.2에서 69.8로 올렸습니다(원천 78K 전체 학습은 +1.1) [14]. 데이터 공개 여부와 채택 사례가 아직 없어 핵심 목록에서 뺐지만, 2026년 RLVR 데이터 문제를 가장 정확히 정리한 논문입니다.
3. ResearchMath-14K (2605.28003, 2026-05) [23]: 학술 문헌의 미해결·연구 수준 문제 14,056개를 multi-agent 파이프라인으로 모았고, 220K teacher trajectory 중 LLM judge가 맞다고 본 비율이 3.7%·4.3%뿐이었습니다. 같은 시작 checkpoint 대비 Nemotron-SFT-Math-v4 학습은 -0.5점이었던 반면 ResearchMath는 +2.1점이었다고 보고합니다(v2 기준) [23]. 경시 수학 포화 이후의 다음 원천 후보입니다.
4. RLVR Datasets and Where to Find Them (ATLAS, 2605.26971, 2026-05) [15]: 공개 RLVR 데이터 1.45M 인스턴스(1,450,827)의 99.7% 이상을 20개 원자 원천으로 추적했고, 14개 benchmark 대비 세트 전체에서 누출 인스턴스 36,148개를 찾았습니다. DAPO++는 원래 DAPO의 누출 인스턴스를 StackExchange 원천 인스턴스로 교체한 세트이며, 교체 수는 원문에 없습니다 [15]. 데이터 논문은 아니지만 "새 데이터처럼 보이는 세트 대부분이 같은 원천의 변형"이라는 계보 근거로 deck의 마지막 장에 쓸 만합니다.
5. What Should We Remove? (2610.21229, 2026-10) [30]: 공개 RLVR 수학 코퍼스 16개(1,673,514 항목)를 6개 benchmark에 대해 감사하고, cosine 0.80 semantic 필터가 표본으로 확인한 제거 59건 중 52건(88%)이 잘못된 제거였다고 보고합니다 [30]. ATLAS의 "오염이 넓게 퍼져 있다"와 짝을 이루어 오염 제거 정책 자체의 비용을 보여 주므로, deck 마지막 장의 오염 관리 축에 ATLAS와 함께 씁니다.
6. Verifier-Backed Hard Problem Generation (VHG, 2605.06660, 2026-05) [24]: setter-solver self-play에 독립 verifier를 추가해 setter의 reward hacking(무효 문제 생성)을 막습니다. 합성 문제의 "유효성" 축을 명시한 시도입니다. 코드는 공개했고(github.com/Miaow-Lab/VHG), 생성 문제의 공개 여부는 확인하지 못했습니다 [24].
7. Autodata / Agentic Self-Instruct (2606.25996, 2026-06) [25]: 에이전트가 데이터 과학자처럼 합성 레시피를 반복 개선하고, 약한 solver는 못 풀고 강한 solver는 푸는 난도 간격으로 문제를 고릅니다. 수학 객체 추론 실험을 포함합니다 [25].

## 탈락 후보

- MetaMath (2309.12284): 질문 rephrasing·역방향 증강의 전환점이지만 GSM8K·MATH 수준 짧은 CoT 시대의 방법이라 장문 trace 시대에는 쓰이지 않습니다.
- WizardMath, MathScale, KPDDS, ControlMath: 2023~2024년 짧은 CoT 합성 계보로 outdated입니다.
- rStar-Math, ReST-MCTS*: 탐색 기반 self-training이 주 기여이며 공개 데이터로 재사용되지 않습니다.
- Open-R1 / OpenR1-Math-220k: 재현 프로젝트로 영향은 컸지만 데이터 방식은 OpenMathReasoning·OpenThoughts와 겹칩니다.
- AceReason-Nemotron (2505.16400): 수학 RL prompt 세트를 공개했고 AceReason-Math는 Olmo 3에 채택되었지만 [18], 논문 주 기여는 RL recipe이고 데이터 방식은 DeepMath·Big-Math와 같습니다. 채택 현황에서만 다룹니다.
- Polaris-53K: 모델별 pass rate로 난도를 재보정하는 방식이 중요하지만 [22] arXiv 논문이 아니라 블로그·Notion 보고서입니다. 같은 축은 핵심 목록의 Skywork-OR1이 다룹니다.
- PromptCoT 1.0 (2503.02324): 2.0이 대체합니다.
- QuestA, MathForge, h1: 데이터 증강 요소가 있지만 주 기여가 RL 학습 방법입니다.
- NaturalThoughts, LIMOPro, P-TTS, Learning-to-Reason(gpt-oss vs R1 trace): trace 선택·압축 분석이며 공개 recipe 채택 근거를 찾지 못했습니다.
- CoT-Self-Instruct, FLAMES, SynthLLM, DataFlow: 범용 합성 프레임워크나 분석이라 수학 데이터 계보의 전환점이 아닙니다.
- MathMixup (2601.17006), MathSmith (2508.05592), ScaleDiff (2509.21070), SwS (2506.08989), Agentic Proposing (2602.03279): 난도 제어 합성 방법이지만 PromptCoT 2.0·Composition-RL·MagicBeanStalk와 축이 겹치고 채택 근거가 없습니다.
- DASD (2601.09088): 448K 샘플의 증류 데이터와 모델을 공개했고 ResearchMath-14K가 비교 대상으로 씁니다 [23][28]. 수학·과학 추론·코드를 함께 다루는 데이터라 수학 전용 계보의 전환점이 아니고 채택 근거도 없어 뺍니다 [28].
- DeepSeekMath-V2 (2511.22570), FineProofs-SFT, MaxProof (2606.13473): 자연어 증명 RL·증류로 가는 흐름이지만 범위(final-answer 검증 데이터)를 벗어나고 DeepSeekMath-V2·MaxProof는 학습 데이터를 공개하지 않았습니다. 같은 흐름에서 데이터를 공개한 IMO Gold [29]만 2026 최신 후보로 올립니다.
- OMEGA (2506.18880): arXiv 논문이 benchmark 논문이라 핵심 대상이 아닙니다. 학습 데이터로 재사용된 사례는 채택 현황에 적습니다.
- AlphaGeometry 1/2: 형식 기하 증명 합성으로 범위 밖입니다.

## 2026년 12월 채택 현황

- Olmo 3 Think (AI2, 2025-12): SFT는 OpenThoughts 3 941,166 prompt를 가장 큰 원천으로 쓰고(수학 비중은 카드에 없음) [13], RL의 Math RLVR 혼합 30,180개는 OMEGA Math 15,000, AceReason-Math 6,598, ORZ Math 2,999, KlearReasoner MathSub-30K 2,999, DAPO-Math 2,584로 구성됩니다 [18]. 혼합의 절반을 차지하는 OMEGA는 benchmark 생성기를 학습 데이터로 재사용한 사례입니다 [18].
- Nemotron 3 Nano (NVIDIA, 2025-12): Nemotron-Math-v2의 일부를 SFT에 썼다고 데이터셋 카드가 밝히고 [17], 기술 보고서는 Nemotron Nano 2와 같은 전략에 응답을 GPT-OSS 120B로 갱신하고 TIR trace를 추가했다고 적습니다 [26]. RLVR 수학 환경은 DAPO 17K와 Skywork-OR1 수학 104K입니다 [26].
- Nemotron 3 Ultra, Nemotron 3.5 Lightning (NVIDIA, 2026): Nemotron-SFT-Math-v4(2026-05-01 생성, 545,431 샘플, CoT 285,516·TIR 259,915, DeepSeek-V4-Pro teacher)의 일부를 썼다고 카드가 밝힙니다 [12].
- 공개 RL 연구 일반: DAPO-Math-17k가 HF 기준 175개 모델 학습에 쓰였습니다 [16]. ATLAS가 추적한 공개 RLVR 세트 목록(DeepScaleR, OpenR1-Math-220k, DeepMath-103K, Skywork-OR1, DAPO-Math-17k, Big-Math, AceReason-Math, Polaris-53K, KlearMathSub-30K 등)이 2026년 연구에서 실제 쓰이는 세트의 범위를 보여 줍니다 [15].
- Qwen3, DeepSeek-V3.2/V4, Kimi, GLM, MiniMax: 기술 보고서가 수학 post-training 데이터의 구성이나 공개 데이터 사용을 밝히지 않아 확인하지 못했습니다.

## 미확인 항목

1. NuminaMath는 arXiv ID가 없습니다. 공식 기술 보고서 PDF만 있습니다 [1].
2. (해소, 2026-12-21) NuminaMath의 오염 제거는 데이터셋 카드에는 없지만 기술 보고서 §3.4에서 확인했습니다(10-gram 일치, embedding 거리 0.15 미만 제거) [1].
3. LIMO 공개 데이터셋의 버전별 샘플 수 차이를 확인하지 못했습니다.
4. Dolci-Think-SFT에서 OpenThoughts 3 중 수학이 차지하는 비중을 확인하지 못했습니다. 카드에 도메인 분해가 없고, 코드 prompt를 downsample했다는 문장만 있습니다 [13].
5. Nemotron 3 Ultra의 RL 단계 수학 prompt 구성을 확인하지 못했습니다.
6. DAPO++의 최종 규모를 확인하지 못했습니다. ATLAS 본문은 누출 인스턴스를 StackExchange 원천의 인스턴스로 "교체"한다고 적어 원래 규모가 유지된다고 추정되지만, 수치를 명시하지 않습니다 [15].
7. MagicBeanStalk의 데이터 공개 여부와 VHG 생성 문제의 공개 여부를 확인하지 못했습니다.
8. DASD 데이터의 수학 비중과 teacher를 확인하지 못했습니다.
9. Qwen3 이후·DeepSeek-V3.2 이후·Kimi·GLM·MiniMax의 수학 post-training 데이터 구성을 확인하지 못했습니다. 해당 보고서에서 공개 데이터 이름을 찾지 못했습니다.

## References

[1] NuminaMath-CoT dataset card (기술 보고서 링크 포함), https://huggingface.co/datasets/AI-MO/NuminaMath-CoT ; 기술 보고서 https://github.com/project-numina/aimo-progress-prize/blob/main/report/numina_dataset.pdf
[2] s1: Simple test-time scaling, https://arxiv.org/abs/2501.19393 ; https://arxiv.org/html/2501.19393v3
[3] LIMO: Less is More for Reasoning, https://arxiv.org/abs/2502.03387 ; https://arxiv.org/html/2502.03387v3
[4] Big-Math: A Large-Scale, High-Quality Math Dataset for Reinforcement Learning in Language Models, https://arxiv.org/abs/2502.17387
[5] DAPO: An Open-Source LLM Reinforcement Learning System at Scale, https://arxiv.org/abs/2503.14476
[6] AIMO-2 Winning Solution: Building State-of-the-Art Mathematical Reasoning Models with OpenMathReasoning dataset, https://arxiv.org/abs/2504.16891
[7] OpenThoughts: Data Recipes for Reasoning Models, https://arxiv.org/abs/2506.04178
[8] DeepMath-103K: A Large-Scale, Challenging, Decontaminated, and Verifiable Mathematical Dataset for Advancing Reasoning, https://arxiv.org/abs/2504.11456
[9] Nemotron-Math: Efficient Long-Context Distillation of Mathematical Reasoning from Multi-Mode Supervision, https://arxiv.org/abs/2512.15489
[10] PromptCoT 2.0: Scaling Prompt Synthesis for Large Language Model Reasoning, https://arxiv.org/abs/2509.19894 ; https://arxiv.org/html/2509.19894v1
[11] Composition-RL: Compose Your Verifiable Prompts for Reinforcement Learning of Large Language Models, https://arxiv.org/abs/2602.12036 ; https://arxiv.org/html/2602.12036v3
[12] Nemotron-SFT-Math-v4 dataset card, https://huggingface.co/datasets/nvidia/Nemotron-SFT-Math-v4
[13] Dolci-Think-SFT-7B dataset card (Olmo 3), https://huggingface.co/datasets/allenai/Dolci-Think-SFT-7B ; Olmo 3 기술 보고서 https://arxiv.org/abs/2512.13961
[14] MagicBeanStalk: Escaping the RLVR Zero Advantage Trap with Recursive Data Synthesis, https://arxiv.org/abs/2610.12659
[15] RLVR Datasets and Where to Find Them: Tracing Data Lineage for Better Training Data, https://arxiv.org/abs/2605.26971 ; https://arxiv.org/html/2605.26971v1
[16] DAPO-Math-17k dataset page, https://huggingface.co/datasets/BytedTsinghua-SIA/DAPO-Math-17k
[17] Nemotron-Math-v2 dataset card, https://huggingface.co/datasets/nvidia/Nemotron-Math-v2
[18] Dolci-Think-RL-7B dataset card (Olmo 3), https://huggingface.co/datasets/allenai/Dolci-Think-RL-7B
[19] Skywork Open Reasoner 1 Technical Report, https://arxiv.org/abs/2505.22312 ; Skywork-OR1-RL-Data dataset card https://huggingface.co/datasets/Skywork/Skywork-OR1-RL-Data
[20] AceReason-Nemotron: Advancing Math and Code Reasoning through Reinforcement Learning, https://arxiv.org/abs/2505.16400
[21] DeepSeekMath-V2: Towards Self-Verifiable Mathematical Reasoning, https://arxiv.org/abs/2511.22570
[22] POLARIS: A Post-training Recipe for Scaling Reinforcement Learning on Advanced Reasoning Models (blog), https://hkunlp.github.io/blog/2025/Polaris
[23] ResearchMath-14K: Scaling Research-Level Mathematics via Agents, https://arxiv.org/abs/2605.28003
[24] Verifier-Backed Hard Problem Generation for Mathematical Reasoning, https://arxiv.org/abs/2605.06660
[25] Autodata: An agentic data scientist to create high quality synthetic data, https://arxiv.org/abs/2606.25996
[26] NVIDIA Nemotron 3 Nano Technical Report (3.1.2 Data, 3.2.1 Environments), https://research.nvidia.com/labs/nemotron/files/NVIDIA-Nemotron-3-Nano-Technical-Report.pdf
[27] OpenThoughts3-1.2M dataset card, https://huggingface.co/datasets/open-thoughts/OpenThoughts3-1.2M
[28] Distribution-Aligned Sequence Distillation for Superior Long-CoT Reasoning, https://arxiv.org/abs/2601.09088
[29] An Open Recipe for IMO Gold: Training Nemotron for Olympiad Mathematics, https://arxiv.org/abs/2609.10712 ; https://arxiv.org/html/2609.10712v1
[30] What Should We Remove? Evaluating the Reliability and Costs of RLVR Data Decontamination, https://arxiv.org/abs/2610.21229

검증: 2026-12-21 2차 웹 조사(누락 탐색·원문 대조) 반영.
