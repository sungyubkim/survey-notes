# Long context post-training 데이터 조사

## 결론

Long-context post-training 데이터는 2024년의 "긴 문서에서 LLM이 질문과 답을 뽑아낸 SFT 데이터"(LongAlign-10k)에서 출발해, 2025년 상반기에 "짧은 데이터로 긴 능력을 끌어내는" 합성·선호 데이터(context synthesis, LongPO)를 거쳐, 2025년 5월 DocQA-RL-1.6K(QwenLong-L1)를 시작으로 "정답을 자동 채점할 수 있는 다중 근거 RLVR 데이터"(DocQA-RL-1.6K, KeyChain, QwenLong-L1.5의 KG 경로·SQL 합성)로 무게중심이 옮겨 갔습니다 [4][6][8][9].
2026년에는 보상 설계보다 데이터 구성이 병목이라는 주장이 나오며 검색·다중 근거 종합·추론을 묶은 다과제 혼합(UltraData-RL-2609 long-context subset, 14,069건)과, 외부 말뭉치 없이 모델이 정답 명세를 먼저 쓰고 문서를 나중에 펼치는 역방향 합성(LongZero)이 등장했습니다 [10][11].
2026년 12월 현재 학계 공개 recipe에서 사실상 표준은 "16K~64K 길이에서 다중 hop·방해 문서를 섞은 검증형 QA로 GRPO를 돌리고, 더 긴 입력은 길이 일반화나 memory agent로 처리하는" 구성입니다. 학계 데이터에서는 SFT 단계 long-context 전용 데이터의 비중이 줄었고, 짧은 SFT 데이터만으로도 충분하다는 ProLong의 관찰이 그 배경입니다 [3]. 대형 공개 모델은 다릅니다. Nemotron 3 Ultra는 post-training SFT에 512K long-context SFT 데이터를 섞고 통합 RLVR 환경에 long-context QA를 넣으며, GLM-5도 SFT의 General Chat 범주에 long-context interaction을 포함합니다 [21][22].

## 범위

- 넣는 것: 긴 입력을 다루는 post-training 데이터 전부입니다. 긴 입력 SFT 데이터, long-context preference 데이터, long-context RLVR 데이터, chunk 단위로 읽는 memory agent RL 데이터를 포함합니다.
- 짧게만 다루는 것: long-context continued pre-training 데이터(ProLong, Olmo 3 Longmino Mix 등)는 "SFT 단계에서 long 데이터가 얼마나 필요한가"를 설명하는 계보 맥락으로만 씁니다 [3][14].
- 빼는 것: 긴 출력 생성(LongWriter 계열)은 12 Writing deck에서 다룹니다. 다만 Writing-RL은 긴 출력 RL이 긴 입력 추론으로 전이된다고 보고하므로 경계 사례로 한 줄 언급합니다 [17]. search agent 궤적 자체를 학습하는 데이터는 07 Search agent deck이, 장기 대화 개인화(PersonaMem-v2)는 범위 밖으로 둡니다. LongBench·RULER 같은 benchmark는 동기 근거로만 씁니다.

## 차별점 축

1. **근거 분포**: 답에 필요한 근거가 문서 안에 몇 개, 얼마나 흩어져 있는가입니다. 단일 needle 검색에서 전역에 흩어진 다중 hop 근거 결합으로 난이도를 올리는 경쟁입니다.
2. **검증 가능성**: 정답을 규칙으로 채점할 수 있는가입니다. LLM judge 의존을 줄이고 EM·substring·수치 비교로 바꿀 수 있는 형식의 질문을 만드는 경쟁입니다.
3. **합성 방향**: 문서에서 질문을 뽑는가, 질문과 답을 먼저 정하고 문서를 붙이는가입니다. 정답 오류와 hallucination을 줄이는 생성 순서를 찾는 경쟁입니다.
4. **난이도 조절**: 방해 문서, 간접 참조(UUID 체인), 난이도 필터로 "가끔만 맞히는" 문항을 만드는가입니다. GRPO에서 advantage가 0이 되지 않는 분포를 만드는 경쟁입니다.
5. **학습 길이 대비 일반화**: 학습 입력 길이보다 얼마나 긴 입력에서 성능이 유지되는가입니다. 짧은 rollout(16K~32K)으로 128K 이상, memory agent로 수백만 토큰까지 일반화시키는 경쟁입니다.
6. **과제 다양성**: 검색, 집계, 다중 근거 종합, 긴 문맥 속 수학 같은 과제 유형을 얼마나 넓게 덮는가입니다. 단일 과제 데이터의 편향을 혼합으로 줄이는 경쟁입니다.
7. **근거 인용·faithfulness**: 응답이 긴 문맥의 어느 부분에 근거했는지를 데이터가 표시하는가입니다. 문장 단위 인용이나 인용 기반 추론으로 근거 없는 답을 줄이는 경쟁입니다.

## 핵심 논문 (10편, 시간순)

| # | 논문 | 연도 | arXiv ID | 갈래 | 깊게 판 축 | 앞 데이터의 한계 → 이 논문이 바꾼 것 | 규모 | vault 노트 |
|---:|---|---|---|---|---|---|---|---|
| 1 | LongAlign: A Recipe for Long Context Alignment of Large Language Models | 2024 | 2401.18058 | SFT | 과제 다양성, 길이 | LongAlpaca 등 소수 긴 instruction 데이터뿐이던 상황 → 9개 소스 긴 문서에 Self-Instruct로 질문·답을 붙인 8k~64k SFT 데이터와 packing loss weighting을 함께 제시 | 9,888건, 8k~64k [1][2] | `Data/Long-Context/SFT/LongAlign:-A-Recipe-for-Long-Context-Alignment-of-Large-Language-Models.md` |
| 2 | LongCite: Enabling LLMs to Generate Fine-grained Citations in Long-context QA | 2024 | 2409.02897 | SFT | 근거 인용·faithfulness | LongAlign 등 long-context SFT 데이터의 답에는 근거 표시가 없음 → Coarse-to-Fine 파이프라인으로 문장 단위 인용이 붙은 long-context QA SFT 데이터를 생성 | LongCite-45k [25] | 없음 |
| 3 | LongReward: Improving Long-context Large Language Models with AI Feedback | 2024 | 2410.21252 | Pref | 검증 가능성(다차원 AI 평가) | LLM이 합성한 긴 SFT 데이터의 품질 한계 → helpfulness·logicality·faithfulness·completeness 4개 축으로 LLM이 채점한 선호 쌍으로 DPO | SFT 문서 10k건, DPO 쌍 수 미확인 [5] | 없음 |
| 4 | Generalizing From Short to Long: Effective Data Synthesis for Long-Context Instruction Tuning | 2025 | 2502.15592 | SFT | 합성 방향 | 긴 문서에서 질문을 뽑는 instruction synthesis → 고품질 질문·답 쌍을 고정하고 배경 context를 LLM으로 생성하는 context synthesis | 1.6k instruction [6] | `Data/Long-Context/SFT/Generalizing-From-Short-to-Long:-Effective-Data-Synthesis-for-Long-Context-Instruction-Tuning.md` |
| 5 | LongPO: Long Context Self-Evolution of Large Language Models through Short-to-Long Preference Optimization | 2025 | 2502.13922 | Pref | 합성 방향(자기 생성) | 긴 문맥 사람 주석이 불가능 → 같은 문서에서 뽑은 짧은 chunk 입력의 응답(chosen)과 긴 원문 입력의 응답(rejected)을 짝지은 자기 생성 선호 쌍 + short-to-long KL | Mistral-7B 128K·256K·512K에 45K·16K·2.5K, Qwen2.5-7B 128K에 32K [7] | 없음 |
| 6 | QwenLong-L1: Towards Long-Context Large Reasoning Models with Reinforcement Learning | 2025 | 2505.17667 | RLVR | 검증 가능성, 길이 일반화 | 단문맥 RLVR만 있던 상황 → 수치·객관식·다중 hop DocQA로 구성한 검증형 RL 데이터와 길이 단계별 RL | DocQA-RL-1.6K: 1,591건 [8][12] | `Data/Long-Context/RLVR/QwenLong-L1.md` |
| 7 | MemAgent: Reshaping Long-Context LLM with Multi-Conv RL-based Memory Agent | 2025 | 2507.02259 | RLVR(Env) | 길이 일반화 | 전체 문서를 한 context에 넣는 방식의 길이 한계 → chunk를 읽으며 memory를 덮어쓰는 다중 대화 궤적을 RL로 학습, 최대 60K 학습으로 3.5M 토큰 QA까지 외삽 | Stage I HotpotQA 기반 약 32K 토큰 QA 32,768건, Stage II 최대 60K 2,560건 [13] | `Data/Long-Context/RLVR/MemAgent.md` |
| 8 | LoongRL: Reinforcement Learning for Advanced Reasoning over Long Contexts | 2025 | 2510.19363 | RLVR | 난이도 조절, 길이 일반화 | 짧은 multi-hop QA에 방해 문서만 붙이면 쉬움 → 진짜 질문을 UUID 체인 뒤에 숨긴 KeyChain으로 16K 학습, 128K 일반화 | RL 혼합 약 21K(KeyChain 7,500 포함) [9] | `Data/Long-Context/RLVR/LoongRL.md` |
| 9 | QwenLong-L1.5: Post-Training Recipe for Long-Context Reasoning and Memory Management | 2025 | 2512.12967 | RLVR | 근거 분포, 검증 가능성 | 검색 위주 과제의 단순함 → 문서를 atomic fact와 관계로 분해해 전역 분산 근거를 요구하는 검증형 질문을 프로그램으로 조합 | 합성 42.7K에서 필터 후 14.1K건 [4] | 없음 |
| 10 | Beyond Reward Engineering: A Data Recipe for Long-Context Reinforcement Learning | 2026 | 2606.18831 | RLVR | 과제 다양성 | 단일 과제(DocQA, KeyChain) 데이터와 보상 설계 중심 연구 → 검색·다중 근거·추론 8개 데이터셋 혼합으로 단순 outcome GRPO만 써도 이득 | 8개 데이터셋 14,069건 [10] | 없음 |

### 논문별 상세

**1. LongAlign (2401.18058)**
- 차별점: 긴 문맥으로 확장된 모델을 "실제 긴 사용자 질의"에 정렬하는 데이터·학습·평가를 한 recipe로 묶었습니다. 평가는 10k~100k 길이 질의로 구성한 LongBench-Chat입니다 [1].
- 파이프라인: Arxiv, Books3, C4, GitHub, Wikipedia 등 9개 소스에서 긴 문서를 모으고 Claude 2.1로 과제와 답을 생성합니다(논문 본문이 "9 varied sources"와 "Claude 2.1"을 명시합니다). 학습은 ShareGPT 같은 짧은 데이터와 섞고, packing 시 sequence별 손실 기여를 보정하는 loss weighting과 sorted batching을 씁니다.
- 검증/필터: 생성 데이터에 대한 별도 정답 검증은 없습니다. LLM 생성 답의 품질이 그대로 상한이 되며, 이 한계가 LongReward의 출발점이 됩니다 [5].
- 영향: LongAlign-10k가 HF에 공개되어 이후 long-context SFT 비교의 기본 baseline이 되었습니다 [2].

**2. LongCite (2409.02897)**
- 차별점: 긴 문맥 QA 응답에 문장 단위의 세밀한 인용을 붙이는 데이터를 만듭니다 [25].
- 파이프라인: Coarse-to-Fine(CoF) 네 단계로 인용이 붙은 long-context QA SFT 데이터 LongCite-45k를 생성합니다. LongAlign 방법(Self-Instruct)으로 QA를 만들고, 답 문장마다 128토큰 chunk를 검색해 chunk 단위 인용을 붙이고, 인용 chunk 안에서 문장 범위 인용을 뽑습니다(§3.1) [25].
- 검증/필터: 답 문장의 20% 미만만 인용된 사례를 버립니다(§3.1). GLM-4 사전학습 문서 5만 건에서 44,600건이 남습니다(§3.3) [25].
- 영향: 2026년 LongCrafter가 기존 데이터의 한계로 "faithfulness supervision 부재"를 진단합니다. LongCite와 같은 축이지만 LongCrafter는 LongCite를 인용하지 않고 faithfulness 비교 대상으로 LongFaith를 씁니다(2607.06160 Table 1·2) [15][25]. 같은 축의 LongFaith(2502.12583)는 정답과 인용 기반 추론 prompt로 LongFaith-SFT·LongFaith-PO를 합성해 공개했습니다 [27].

**3. LongReward (2410.21252)**
- 차별점: 논문은 LLM이 합성한 long-context SFT 데이터의 낮은 품질이 성능을 깎는다고 진단하고, off-the-shelf LLM이 "four human-valued dimensions"(helpfulness, logicality, faithfulness, completeness)로 응답을 채점하게 했습니다 [5].
- 파이프라인: SFT 데이터는 GLM-4 pre-training 말뭉치 문서 10k건에서 GLM-4가 QA 한 쌍씩 생성하고 ShareGPT 76k건과 섞습니다. DPO는 prompt마다 응답 10개를 샘플링해 judge(GLM-4)가 4개 축으로 채점하고, 최고·최저 점수 응답을 선호 쌍으로 씁니다 [5].
- 검증/필터: faithfulness 축이 긴 문맥 근거와의 일치를 따로 봅니다. DPO 쌍 총수는 원문에 없고 400~800 step, batch 16만 적혀 있습니다 [5].
- 영향: long-context DPO와 short-context DPO를 섞어도 서로 해치지 않는다고 보고해, long-context 선호 데이터를 일반 선호 데이터에 합칠 근거를 제공했습니다 [5].

**4. Context synthesis (2502.15592)**
- 차별점: 통제 실험으로 "짧은 context로 instruction tuning한 모델도 긴 context로 일반화한다"를 보이고, 데이터 요인으로 instruction 난이도와 context 구성을 지목했습니다 [6].
- 파이프라인: 고품질 instruction-answer 쌍을 먼저 고르고, 그 쌍을 뒷받침하는 긴 배경 context를 LLM(gpt-4o-mini-2024-07-18)이 생성합니다. subtask당 200개, 총 1.6k instruction입니다. 문서에서 질문을 뽑는 기존 방향을 뒤집었습니다 [6].
- 검증/필터: 답이 먼저 고정되므로 답 품질은 seed 쌍의 품질을 따릅니다. LongBench에서 기존 instruction synthesis를 넘고 사람 주석 데이터에 근접했다고 보고합니다 [6].
- 영향: "정답을 먼저, 문서는 나중에"라는 합성 방향은 2026년 LongZero의 명세 우선 합성과 같은 발상이지만, LongZero 본문과 참고문헌에 이 논문이 없어 인용 관계가 아닌 병행 연구입니다(LongZero는 2026 최신 후보에서 다룹니다) [11].

**5. LongPO (2502.13922)**
- 차별점: 긴 문맥 사람 주석 없이 짧은 문맥 정렬 능력을 긴 문맥으로 옮기는 self-evolution을 내세웁니다 [7].
- 파이프라인: 문서를 최대 32K chunk로 나누고 문서당 최대 4개 chunk를 남깁니다. 같은 instruction에 대해 무작위로 뽑은 짧은 chunk를 입력으로 낸 응답을 chosen, 긴 원문 입력에서 낸 응답을 rejected로 짝짓고(입력을 압축하지 않습니다), short-to-long KL 제약으로 짧은 문맥 성능 하락을 막습니다. Mistral-7B-Instruct-v0.2를 128K에서 512K로 확장했습니다 [7].
- 검증/필터: 규모는 Mistral-7B 기준 128K·256K·512K에 각각 다중 턴 샘플 45K·16K·2.5K, Qwen2.5-7B 128K에 32K입니다 [7].
- 영향: long-context preference 갈래의 대표 사례입니다. 2025년 하반기부터 연구 관심이 RLVR로 넘어가며 후속 데이터는 많지 않습니다.

**6. QwenLong-L1 (2505.17667)**
- 차별점: 단문맥 reasoning 모델을 "progressive context scaling"으로 장문맥에 옮기는 첫 RL recipe를 표방합니다 [8].
- 파이프라인: DeepSeek-R1 distillation 데모 5,305건으로 warm-up SFT를 하고, 입력 길이를 20K에서 60K로 늘리는 2단계 RL을 돌립니다 [8]. RL 데이터 DocQA-RL-1.6K는 DocMath 수치 문제 600건, DeepSeek-R1로 법률·금융·보험 문서에서 합성한 객관식 논리 문제 600건, MultiHopRAG 200건과 MuSiQue 200건으로 구성됩니다 [12].
- 검증/필터: exact match와 Qwen2.5-1.5B-Instruct judge 점수 중 최댓값을 쓰는 hybrid reward입니다 [8]. phase I에서 정답률 0인 어려운 문항을 phase II로 넘기는 difficulty-aware retrospective sampling이 난이도 필터 역할을 합니다.
- 영향: DocQA-RL-1.6K는 이후 long-context RL 논문의 표준 baseline 데이터가 되었습니다(2606.18831이 직접 비교) [10].

**7. MemAgent (2507.02259)**
- 차별점: 긴 문서를 한 context에 넣지 않고 segment 단위로 읽으며 "overwrite strategy"로 memory를 갱신하는 agent를 RL로 학습합니다 [13].
- 파이프라인: 8K context에서 DAPO를 다중 독립 대화 생성으로 확장한 Multi-conv RL을 두 단계로 돌립니다. Stage I은 RULER 방식으로 HotpotQA에서 만든 약 32K 토큰 synthetic QA 32,768건(HotpotQA 80,000건에서 절반가량을 거른 뒤 앞에서부터 사용), Stage II는 DocQA-RL-1.6K를 섞은 최대 60K 토큰 2,560건이고, 본문은 "60K 길이로 학습"이라고 적습니다(Appendix A.3, §1) [13].
- 검증/필터: 최종 답에 규칙 기반 verifier를 씁니다. 초록은 3.5M 토큰 QA에서 성능 손실 10% 미만, 512K NIAH에서 95% 이상을 보고합니다. "5% 미만"은 512K NIAH에 대한 본문 서술이고, Table 1 RULER-HQA에서 RL-MemAgent-14B는 7K 80.47, 3.5M 71.09입니다 [13].
- 영향: ICLR 2026 Oral로 채택되었습니다 [13]. QwenLong-L1.5가 single-pass 추론과 iterative memory 갱신을 결합한 memory agent 구조를 채택했습니다 [4].

**8. LoongRL (2510.19363)**
- 차별점: 짧은 multi-hop QA를 "KeyChain"으로 변환해, 진짜 질문을 UUID 체인 뒤에 숨기고 방해 문서 사이에 흩어 놓습니다 [9].
- 파이프라인: HotpotQA, MuSiQue, 2WikiMultiHopQA에서 seed QA 277K개를 모아 pass rate 필터로 72K까지 줄이고, 다른 QA의 문서로 16K 내외까지 방해 문맥을 채운 뒤 UUID 체인을 삽입합니다. 논문 본문의 RL 혼합은 KeyChain 7,500, 일반 multi-hop QA 7,500, RULER형 needle 1,024, 수학 5,000으로 약 21K건입니다 [9]. 2606.18831은 이 데이터를 KeyChain-15K(약 15K건)로 기술하지만 공개 위치는 확인하지 못했습니다 [10].
- 검증/필터: `\boxed{}` 안의 답을 양방향 substring exact match로 채점합니다 [9]. 16K로 학습한 모델이 128K에서 동작하고 plan-retrieve-reason-recheck 패턴이 나타난다고 보고합니다 [9].
- 영향: ICLR 2026 Oral로 채택되었습니다 [23]. 2606.18831은 LoongRL 파이프라인을 따르되 MultiQuery와 같은 사전학습 말뭉치에서 QA를 새로 만들어 KeyChain 654건을 다시 구성해 8개 데이터셋 중 하나로 넣었습니다(§3.1.2, Table 1). LongZero는 KeyChain 자체가 아니라 LoongRL 파이프라인으로 방해 문서를 붙이고 UUID 체인은 뺀 HotpotQA 5,120문항을 기준선으로 씁니다 [10][11].

**9. QwenLong-L1.5 (2512.12967)**
- 차별점: "multi-hop grounding over globally distributed evidence"를 요구하는 질문을 대규모로 만드는 합성 파이프라인을 내세웁니다 [4].
- 파이프라인: 초록은 "문서를 atomic fact와 관계로 분해"한다고 쓰지만, 본문의 합성 방법은 셋입니다. KG 삼중항 경로를 여러 문서에 흩어지게 샘플링해 LLM이 multi-hop 질문을 만드는 방법, 통계표를 모아 SQL 실행으로 corpus 수준 수치 질문의 정답을 계산하는 방법, proposer·solver·verifier agent가 질문을 진화시키는 MASE입니다(§3.2). RL은 task-balanced sampling과 task별 advantage 추정, AEPO로 안정화하고, 256K 밖은 memory agent로 처리합니다.
- 검증/필터: 정답이 구성 단계에서 확정되는 것은 SQL 방법뿐이고, MASE는 verifier agent의 의미 동치 판정에 기댑니다. 보상도 규칙(포함 여부)이 실패하면 gpt-oss-120b judge를 씁니다(§5.1). 원천 말뭉치는 82,175개 문서, 약 9.2B 토큰이고, 합성 42.7K건에서 난이도 필터·중복 제거·오염 제거 후 14.1K건이 남았습니다. 최대 입력 119,932, 평균 34,231 토큰이며 학습 단계 입력 길이는 20K·60K·120K입니다. batch마다 5개 과제 유형(객관식, 문서 multi-hop, 일반 독해, 대화 기억, corpus 수준 수치 계산)을 같은 수로 뽑습니다 [4].
- 영향: Qwen3-30B-A3B-Thinking 기반 모델과 RL 코드가 공개되었습니다 [4]. 2026년 long-context RL 논문 다수가 Qwen3-4B/8B/30B-A3B-Thinking을 공통 기저로 씁니다 [10].

**10. Beyond Reward Engineering (2606.18831)**
- 차별점: 기존 연구가 보상 설계에 집중했고 다양한 학습 데이터가 부족하다고 진단하며, 단순한 데이터 recipe와 최소한의 outcome GRPO만으로 충분하다고 주장합니다 [10].
- 파이프라인: 검색(FuzzyNeedle 1,500, MultiNeedle 1,500), 다중 근거(CrossEntity 3,521, WebSearch 684, MultiQuery 226, KeyChain 654, LongDocQA 3,422), 추론(LongMath 2,562)의 8개 데이터셋, 총 14,069건을 0~64K 길이로 만듭니다. Wikidata 관계, 형제 엔티티 방해, MRCR 형식, DeepMath 문제를 긴 문서에 흩어 놓는 방식 등을 씁니다 [10].
- 검증/필터: 대부분의 과제는 단어 단위 recall 보상을 쓰지만, CrossEntity와 LongMath는 recall 보상이 해킹되거나 동치 수치를 인정하지 못해 DeepSeek-V3.2 judge를 씁니다(§3.2 Reward design). LongMath 문항도 LLM이 재작성하고 다른 LLM이 검증합니다(§3.1.3). Qwen3-4B/8B/30B-A3B에서 7개 benchmark 평균 +7.2/+3.2/+6.4, agent 모델에 이어 학습 시 GAIA +4.8, BrowseComp +7.0을 보고합니다 [10].
- 영향: 원문은 openbmb/UltraData-RL-2609의 Long-Context Subset으로 공개했다고 적습니다 [10]. 데이터셋 카드는 Long-Context 18,046건(전체의 21%)을 MiniCPM5-2B RL에 썼다고 적어 원문의 14,069건과 수가 다르고, 두 구성의 관계는 확인하지 못했습니다. long-context RL 데이터가 agentic 과제로 전이된다는 근거로 쓰입니다.

## 2026 최신 후보

- **LongZero (2610.30132, 2026-10)** [11]: 외부 말뭉치, 사람 주석, teacher 모델 없이 학습 대상 모델이 가상 세계의 엔티티·사실·방해 사실·다중 hop 질문과 정답을 담은 JSON 명세를 먼저 쓰고, 사실들을 여러 긴 문서로 확장합니다. 자기 응답을 모아 MRCR 형식 검색 과제도 만들고, GRPO 그룹에서 가끔만 맞히는 문항만 남기는 자기 난이도 필터를 씁니다. 데이터는 추론 2,304건과 MRCR형 검색 대화 1,152건을 2:1로 섞은 3,456건이고 필터 통과율은 4B 17.7%, 8B 13.1%입니다. 향상 폭은 Qwen3-4B-Thinking-2507 54.68→57.42(+2.74), Qwen3-8B 44.63→45.66(+1.03)으로 작고, 명세 단계 모순은 필터로 걸러지지 않는다는 한계가 vault 노트(`Data/Long-Context/RLVR/LongZero-Enhancing-Long-Context-Reasoning-in-LLMs-from-Zero-Data.md`)에 기록되어 있습니다. 핵심 목록에서 뺀 이유: "정답 우선 합성"은 context synthesis(2502.15592)가 먼저 도입했고, 2026년 10월 논문이라 채택 사례가 없습니다.
- **InfMem: Learning System-2 Memory Control for Long-Context Agent (2602.02704, 2026-02)** [26]: MemAgent의 수동적 memory 덮어쓰기를 PreThink-Retrieve-Write 제어로 바꾸고 SFT→RL recipe로 학습해, 1M 토큰까지의 QA에서 기존 최고 대비 10점 넘게 앞선다고 보고합니다(1M MuSiQue에서 MemAgent 35.91 대 InfMem 56.86). memory agent 갈래의 2026년 후속입니다. 학회 채택 여부는 원문에서 확인하지 못했습니다.
- **LongCrafter (2607.06160, 2026-07)**: 32개 세부 과제 유형의 계층 taxonomy와 문단 간 의존성을 모델링한 evidence graph로 근거 span에 묶인 SFT 데이터를 만듭니다 [15]. long-context SFT 데이터가 2026년에도 과제 다양성과 faithfulness 축으로 갱신되고 있음을 보여 줍니다.
- **LongForge (2610.23167, 2026-10)**: SFT 데이터를 evidence-assertion reasoning graph로 바꿔 breadth·depth·correctness·completeness를 측정하고, 기존 7개 데이터셋의 breadth가 문서 길이에 따라 거의 늘지 않는다고 보고합니다 [16]. 데이터 품질 측정 도구라 deck에서 "기존 데이터의 한계" 근거로 쓸 수 있습니다.
- **LongTraceRL (2605.31584, 2026-05)**: knowledge graph random walk로 multi-hop 질문을 만들고 search agent 궤적으로 더 어려운 방해 문서를 만들며, 정답 응답에만 gold entity 기반 rubric 보상을 줍니다 [18]. 2026년 하반기 논문은 아니지만 search agent deck과의 경계 사례입니다.
- **LongR: Unleashing Long-Context Reasoning via Reinforcement Learning with Dense Utility Rewards (2602.05758, 2026-02)** [24]: Think-and-Read 방식과 상대 정보 이득 기반 contextual density reward를 쓰는 long-context RL로, LongBench v2에서 9% 이상 향상을 보고합니다.

## 탈락 후보

- LongAlpaca (LongLoRA, 2309.12307): 초기 긴 instruction 데이터지만 abstract에 규모가 없고 LongAlign 이후 baseline으로만 쓰여 계보 전환점이 아닙니다 [19].
- ProLong (2410.02660): continued pre-training 논문이라 핵심 목록에서 뺐습니다. "SFT에는 짧은 instruction 데이터만으로도 long-context 성능이 강하다"는 결론만 결론 절에서 인용합니다 [3].
- Data Engineering for Scaling Language Models to 128K Context, In-Context Pretraining, Structured Packing 등 vault `Pre-Training/` 노트: pre-training 데이터라 범위 밖입니다.
- WildLong (2502.16684), LongMagpie (2505.17134): 실제 사용자 질의 분포를 흉내 낸 long SFT 합성이지만 context synthesis와 LongCrafter가 같은 축을 더 명확히 다룹니다 [20].
- ChatQA 2 (2407.14482), From 128K to 4M (2504.06214): 모델 학습 recipe의 일부로 데이터가 부수적입니다.
- LongFaith (2502.12583): 정답과 인용 기반 추론 prompt로 LongFaith-SFT·LongFaith-PO를 합성했지만, 같은 faithfulness 축을 먼저 연 LongCite를 대표로 세워 LongCite 상세에서 한 줄로 다룹니다 [27].
- PersonaMem-v2 (2512.06688): 장기 대화 개인화가 주제라 long context 데이터 계보와 축이 다릅니다.
- DocMath-Eval, Michelangelo, LongPPL 등 vault `Evaluation/` 노트: benchmark라 선정 대상이 아닙니다.

## 2026년 12월 채택 현황

- DocQA-RL-1.6K는 QwenLong-L1의 RL 데이터이고, MemAgent Stage II가 섞어 쓰며, 2606.18831이 기준선으로 씁니다 [8][10][13]. 데이터셋 카드는 구성(DocMath 600, 합성 객관식 600, MultiHopRAG 200, MuSiQue 200)만 적고 학습한 모델 목록은 적지 않습니다 [12].
- LoongRL의 KeyChain 데이터는 2606.18831이 KeyChain-15K로 기술하지만 공개 위치는 확인하지 못했습니다. OpenBMB의 UltraData-RL-2609 long-context subset이 KeyChain 합성을 8개 구성요소 중 하나로 다시 만들어 포함했습니다 [10].
- QwenLong-L1.5는 Qwen3-30B-A3B-Thinking 위에 KG 경로·SQL·MASE 합성 데이터와 memory agent RL을 결합한 모델과 코드를 Qwen-Doc 저장소로 공개했습니다(라이선스는 원문에서 확인하지 못함) [4].
- Nemotron 3 Ultra는 pre-training LC-Phase에서 1M 길이 92%, 4K 길이 8%로 33B 토큰 CPT를 하며 long-context 데이터 46%에 "long-context SFT-style data"를 섞고 RULER형 데이터는 쓰지 않습니다. post-training에서는 SFT 2단계의 packed sequence를 515K 토큰으로 늘리고 512K long-context SFT 데이터(multi-document reasoning, sequential scanning, synthetic table 질의)를 섞으며, 통합 RLVR 환경에 long-context QA를 포함합니다. 데이터 건수는 보고서에 없습니다 [21].
- GLM-5는 SFT의 General Chat 범주에 long-context interaction을 넣습니다 [22].
- Olmo 3는 long-context 능력을 pre-training 3단계인 Dolma 3 Longmino Mix로 확보했고, post-training 단계의 long-context 전용 데이터는 확인하지 못했습니다 [14].
- 종합하면 대형 공개 모델(Nemotron 3 Ultra, GLM-5)은 pre-training 확장 뒤에도 post-training SFT·RL에 long-context 데이터를 넣지만 데이터 자체는 공개하지 않습니다. 공개된 long-context post-training 데이터는 Qwen-Doc(Tongyi) 계열과 학계 RL 데이터(KeyChain, UltraData-RL)가 중심입니다.

## 미확인 항목

1. KeyChain-15K의 공개 위치: Hugging Face 논문 페이지에 연결된 데이터셋이 없고, LoongRL ICLR 발표 자료는 학습 데이터를 약 17K로 적습니다. 15K라는 수치는 2606.18831의 기술에만 근거합니다 [10][23].
2. LongReward의 DPO 쌍 총수 [5].
3. Nemotron 3 Ultra long-context SFT 데이터와 RL 환경의 건수 [21].

## References

[1] LongAlign: A Recipe for Long Context Alignment of Large Language Models, https://arxiv.org/abs/2401.18058 (본문 PDF https://arxiv.org/pdf/2401.18058)
[2] THUDM/LongAlign-10k dataset card, https://huggingface.co/datasets/THUDM/LongAlign-10k
[3] How to Train Long-Context Language Models (Effectively), https://arxiv.org/abs/2410.02660
[4] QwenLong-L1.5: Post-Training Recipe for Long-Context Reasoning and Memory Management, https://arxiv.org/abs/2512.12967 (본문 https://arxiv.org/html/2512.12967v1)
[5] LongReward: Improving Long-context Large Language Models with AI Feedback, https://arxiv.org/abs/2410.21252 (본문 https://arxiv.org/html/2410.21252v1)
[6] Generalizing From Short to Long: Effective Data Synthesis for Long-Context Instruction Tuning, https://arxiv.org/abs/2502.15592 (본문 https://arxiv.org/html/2502.15592v1)
[7] LongPO: Long Context Self-Evolution of Large Language Models through Short-to-Long Preference Optimization, https://arxiv.org/abs/2502.13922 (본문 https://arxiv.org/html/2502.13922v3)
[8] QwenLong-L1: Towards Long-Context Large Reasoning Models with Reinforcement Learning, https://arxiv.org/abs/2505.17667 (본문 https://arxiv.org/html/2505.17667v2)
[9] LoongRL: Reinforcement Learning for Advanced Reasoning over Long Contexts, https://arxiv.org/abs/2510.19363 (본문 https://arxiv.org/html/2510.19363v2)
[10] Beyond Reward Engineering: A Data Recipe for Long-Context Reinforcement Learning, https://arxiv.org/abs/2606.18831 (Table 1, baselines, release: https://arxiv.org/html/2606.18831v2)
[11] LongZero: Enhancing Long-Context Reasoning in LLMs from Zero Data, https://arxiv.org/abs/2610.30132 (본문 https://arxiv.org/html/2610.30132v1)
[12] Tongyi-Zhiwen/DocQA-RL-1.6K dataset card, https://huggingface.co/datasets/Tongyi-Zhiwen/DocQA-RL-1.6K
[13] MemAgent: Reshaping Long-Context LLM with Multi-Conv RL-based Memory Agent, https://arxiv.org/abs/2507.02259 (본문 https://arxiv.org/html/2507.02259v2, Comments: Accepted to ICLR 2026 as an Oral presentation)
[14] Olmo 3 technical report, https://arxiv.org/pdf/2512.13961
[15] LongCrafter: Towards Diverse Long-Context Understanding via Evidence-Graph-Guided Instruction Synthesis, https://arxiv.org/abs/2607.06160
[16] LongForge: Measuring and Improving Long-Context Instruction Data via Evidence-Assertion Reasoning Graphs, https://arxiv.org/abs/2610.23167
[17] Writing-RL: Advancing Long-form Writing via Adaptive Curriculum Reinforcement Learning, https://arxiv.org/abs/2506.05760
[18] LongTraceRL: Learning Long-Context Reasoning from Search Agent Trajectories with Rubric Rewards, https://arxiv.org/abs/2605.31584
[19] LongLoRA: Efficient Fine-tuning of Long-Context Large Language Models, https://arxiv.org/abs/2309.12307
[20] LongMagpie: A Self-synthesis Method for Generating Large-scale Long-context Instructions, https://arxiv.org/abs/2505.17134
[21] NVIDIA Nemotron 3 Ultra Technical Report, https://research.nvidia.com/labs/nemotron/files/NVIDIA-Nemotron-3-Ultra-Technical-Report.pdf
[22] GLM-5: from Vibe Coding to Agentic Engineering, https://arxiv.org/abs/2602.15763
[23] LoongRL ICLR 2026 oral, https://www.iclr.cc/virtual/2026/oral/10007440
[24] LongR: Unleashing Long-Context Reasoning via Reinforcement Learning with Dense Utility Rewards, https://arxiv.org/abs/2602.05758
[25] LongCite: Enabling LLMs to Generate Fine-grained Citations in Long-context QA, https://arxiv.org/abs/2409.02897
[26] InfMem: Learning System-2 Memory Control for Long-Context Agent, https://arxiv.org/abs/2602.02704
[27] LongFaith: Enhancing Long-Context Reasoning in LLMs with Faithful Synthetic Data, https://arxiv.org/abs/2502.12583

검증: 2026-12-21 2차 웹 조사(누락 탐색·원문 대조) 반영.
