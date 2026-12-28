# Looped Transformer deck 논문 서사 (2026-12-23)

이 파일은 새 deck을 만들기 전에 사용자에게 보이는 서사 표와 장 구성안입니다. 기준은 `../PRINCIPLES.md`의 "## 논문 서사" 절이고, 다섯 박자는 ①문제 ②핵심 통찰 ③방법 ④근거 ⑤남은 한계입니다. 조사 파일(`../../research/14-looped-transformer.md`)에는 장 구성에 대한 사용자 결정이 없어서, 조사 파일의 "필수" 10편(출발점 Transformer 제외)에 조사 파일이 "둘 중 하나는 본편 권장"으로 둔 Retrofitted Recurrence를 더한 11편을 핵심 논문으로 두고 구성안을 제안했습니다. 사용자는 2026-12-23에 5절의 B안(41장)을 승인했고, 6절의 정정은 같은 날 조사 파일에 반영했습니다.

결론부터 적습니다.

- 핵심 논문 11편은 세 갈래입니다. halting · 공유 원조 4편(ACT, Universal Transformer, ALBERT, PonderNet), 사전학습 LM의 재귀 2편(Relaxed Recursive, Mixture-of-Recursions), test-time 깊이 확장 5편(Huginn, Retrofitted Recurrence, Ouro, Parallel Loop Transformer, GLM-5.4)입니다.
- 앞 논문의 ⑤를 이어받는 화살표는 6개입니다. 동기를 다른 곳에서 가져오는 논문이 많습니다. ACT(RNN의 고정 연산량), ALBERT(BERT 확장의 메모리 한계), Huginn(CoT는 말로 풀어야 함), PLT(vanilla loop의 지연 · KV가 loop 수에 비례, Ouro는 인용하지 않음), GLM-5.4(이름 없는 선행 연구: from-scratch looped은 같은 compute의 unshared보다 뒤처짐)는 점선 출처 상자로 둡니다.
- 통념 단독 장은 PLT 하나입니다("같은 파라미터에서 loop는 이득" → 같은 지연 예산에서는 vanilla loop가 이득이 없고, PLT-2는 지연 1.02~1.06배로 loop-2 정확도를 냄). Relaxed Recursive("파라미터 공유는 현대 LLM에서 성과가 제한적")와 Ouro("반복하면 더 많이 안다" → 용량은 약 2 bit/파라미터 그대로, 조작 능력이 는다)는 근거 장 제목을 통념 형식으로 씁니다. GLM-5.4와 Nanbeige4.2는 from-scratch 대 사전학습 개조에서 반대 결론을 내므로 GLM-5.4 근거 장에 나란히 둡니다.
- 장 구성은 41장인 B안을 추천합니다(5절). 최소안 A는 35장입니다.
- 조사 파일의 사실 12건을 원문과 다르게 적었거나 단서를 빠뜨렸습니다(6절). GLM-5.4의 "damp gate"와 "128 token window"는 블로그 본문이 아니라 구조도 그림에만 있고, Nanbeige4.2의 "22층"은 원문에서 찾지 못했습니다.

## 0. 근거

원문은 arXiv PDF 전문을 PyMuPDF로 추출해 읽었습니다. 대상은 ACT(1603.08983 v6), Universal Transformer(1807.03819 v3), ALBERT(1909.11942 v6, v1 대조), PonderNet(2107.05407 v2), Relaxed Recursive(2410.20672 v3), Mixture-of-Recursions(2507.10524 v3), Huginn(2502.05171 v2), Retrofitted Recurrence(2511.07384 v1), Ouro(2510.25741 v6), Parallel Loop Transformer(2510.24824 v1), Nanbeige4.2-3B(2607.22083, 후보), LoopCoder-v2(2606.18023, 후보)입니다. GLM-5.4는 Z.ai 블로그(z.ai/blog/glm-5.4, 2026-11-23)의 본문을 JS 번들에서 꺼내 읽고 구조도와 30B 비교표 이미지를 직접 열었습니다. 쪽 · 절 · 표 · 그림 번호는 원문 번호입니다. "그림에만"은 수치가 그림에만 있어 값을 읽지 않았다는 뜻입니다.

## 1. 핵심 논문과 후보

| 갈래 | 핵심 논문(다섯 박자) | 후보(①② 한 줄, 요약표 · 채택 장) |
|---|---|---|
| halting · 공유 원조 | ACT, Universal Transformer, ALBERT, PonderNet | Subformer · Takase & Kiyono, Sparse UT · MoEUT, Think-at-Hard, AdaPonderLM |
| 사전학습 LM의 재귀 | Relaxed Recursive, Mixture-of-Recursions | Mixture-of-Depths(routing 출처) |
| test-time 깊이 확장 | Huginn, Retrofitted Recurrence, Ouro, PLT, GLM-5.4 | ETD, Parcae, LoopFormer, Hyperloop, Nanbeige4.2-3B, LoopCoder-v2, looped MoE 비교군(Loopie · SMELT · HySparse2 · LoopTitan), KV · 서빙 군(TALA · LoopVQ · LoopSpec · MixLoop · LoopServe) |

## 2. 서사 표

### Transformer (Vaswani 2017, arXiv:1706.03762) · 출발점

| 박자 | 내용 | 근거 |
|---|---|---|
| ③ | N개 층이 각자 가중치를 갖고 모든 token이 N층을 똑같이 지납니다(base N = 6) | §3.1 |
| ⑤ | 원문에 이 구조의 한계 서술은 없습니다. 후속 UT가 "the Transformer with its fixed stack of distinct layers foregoes RNNs' inductive bias towards learning iterative or recursive transformations"와 길이 일반화 실패(copy, reverse)를 ①로 씁니다 | arXiv:1807.03819 Abstract · §1 |

### Adaptive Computation Time (Graves 2016, arXiv:1603.08983)

| 박자 | 내용 | 근거 |
|---|---|---|
| ① | RNN은 "it remains necessary for the experimenter to decide a priori on the amount of computation allocated to a particular input vector or sequence"입니다. Self-Delimiting NN은 "no gradient with respect to halting time is propagated"이고, 확률적 halting은 "sampling noise will rapidly accumulate"라 배제합니다 | §1 |
| ② | 각 단계의 halting 확률로 상태와 출력을 평균(mean-field)하면 sampling 없이 미분 가능한 "생각 횟수"를 학습할 수 있습니다("using a smooth function … with no need for stochastic gradient estimates") | §1 |
| ③ | h = σ(W_h s + b_h), N(t) = min{n′: Σh ≥ 1 − ε}, ε = 0.01, R(t) = 1 − Σ_{n<N} h, s_t = Σ p s, ponder cost ρ_t = N(t) + R(t), L̂ = L + τP, 상한 M = 100 | §2 식 (5)~(13) |
| ④ | 통제 비교(ACT 유무, τ 격자마다 망 20개): parity 64비트에서 ACT 없이 평균 오류 약 40%, τ ≤ 0.03에서 5% 미만. logic은 약 0.2 → 거의 0, sort는 약 12% → 약 6%(연산 약 9배). Wikipedia 문자 예측은 이득이 거의 없습니다 | §3.1 Fig.4, §3.2 Fig.8, §3.4 Fig.17·18, §3.5 |
| ⑤ | "the behaviour of the network is quite sensitive to its value [τ], and it is not obvious how to choose a good value", "The ponder costs ρt are discontinuous … In practice we simply ignore the discontinuities". PonderNet이 "notably unstable and sensitive to the choice of a hyper-parameter"로 ①에 받습니다 | §2.1, §2.2, §4, arXiv:2107.05407 §1 |

### Universal Transformer (Dehghani 2018, arXiv:1807.03819)

| 박자 | 내용 | 근거 |
|---|---|---|
| ① | "popular feed-forward sequence models like the Transformer fail to generalize in many simple tasks … e.g. copying strings … when the string or formula lengths exceed those observed at training time". 고정 층 스택은 RNN의 반복 귀납편향을 버리고, 유한 정밀도에서 표준 Transformer는 "cannot be computationally universal"입니다. 길이 40 학습 → 400 평가에서 Transformer copy seq-acc 0.03 | Abstract, §1, 부록 B, Table 4 |
| ② | 층을 쌓지 않고 공유한 블록 하나를 깊이 방향으로 반복하면 병렬성과 전역 수용영역을 지키면서 반복 귀납편향을 얻고("recur … over consecutive revisions of the vector representations of each position"), 위치마다 ACT로 반복 횟수를 다르게 둘 수 있습니다 | §2.1, §2.2 |
| ③ | A^t = LN((H^{t−1} + P^t) + MHSA(H^{t−1} + P^t)), H^t = LN(A^t + Transition(A^t)), P^t에 위치와 단계 t의 사인 embedding을 더함, self-attention과 transition 가중치 공유, 위치별 ACT | §2.1 식 (4)~(7), 각주 5, §2.2 |
| ④ | 통제 비교: WMT14 En-De, 같은 파라미터 수에서 UT base 28.9 대 Transformer base 28.0 BLEU. ACT ablation: bAbI 10K joint 오류 0.47 → 0.29, LAMBADA test ppl 고정 6단계 319 · 8단계 202 · 동적 halting 142. 길이 일반화 copy 0.03 → 0.35, reverse 0.06 → 0.46 | Table 7, Table 1, Table 3, Table 4 |
| ⑤ | 한계 절은 없습니다. ACT는 기계번역에서 "marginally degraded results", addition seq-acc는 0.02에 그칩니다. 후속 Relaxed Recursive가 UT · ALBERT식 공유를 "its application to modern LLMs has yielded limited reported success"로 ①에 받습니다 | §1, Table 4, arXiv:2410.20672 §1 |

### ALBERT (Lan 2019, arXiv:1909.11942)

| 박자 | 내용 | 근거 |
|---|---|---|
| ① | BERT를 더 키우는 것은 "harder due to GPU/TPU memory limitations and longer training times"이고 "communication overhead is directly proportional to the number of parameters"입니다. UT의 한계를 동기로 들지 않고 UT를 결과가 다른 선행 연구로 인용합니다. BERT-xlarge(1270M)가 RACE 54.3%로 BERT-large(73.9%)보다 낮다는 퇴화 표는 v1에만 있고 최종판(v6)에서 빠졌습니다 | Abstract, §1, §3.1, v1 Table 1 |
| ② | 파라미터 수를 hidden 크기와 깊이에서 떼어 내면 같은 메모리로 더 넓은 모델을 키울 수 있습니다("prevents the parameter from growing with the depth of the network") | §1, §3.1 |
| ③ | embedding 분해 O(V×H) → O(V×E + E×H), E = 128. 층 사이 공유 기본값 all-shared. ALBERT-large 18M 대 BERT-large 334M | §3.1, Table 1 |
| ④ | 통제 비교(Table 4, ALBERT-base, 평균 점수): E = 768에서 all-shared 79.8(31M), shared-attention 81.6(83M), shared-FFN 79.5(57M), not-shared 82.3(108M). E = 128에서 80.1(12M), 81.7, 80.2, 81.6(89M). all-shared는 −1.5(E = 128) · −2.5(E = 768) | §4.5 Table 4 |
| ⑤ | "While ALBERT-xxlarge has less parameters than BERT-large … it is computationally more expensive due to its larger structure"(약 3배 느림). 공유는 파라미터만 줄이고 연산은 줄이지 않으며, 반복 횟수는 고정입니다. Ouro가 "reducing parameters without changing the computation"으로 인용합니다 | §5, §4.3, arXiv:2510.25741 §2 |

### PonderNet (Banino 2021, arXiv:2107.05407)

| 박자 | 내용 | 근거 |
|---|---|---|
| ① | "ACT is notably unstable and sensitive to the choice of a hyper-parameter that trades-off accuracy and computation cost. Additionally, the gradient for the cost of computation can only back-propagate through the last computational step, leading to a biased estimation of the gradient." REINFORCE 방식은 분산이 큽니다. 수치는 없습니다. 이 기울기 서술은 ACT 원문 식 (14)(n < N인 모든 halting unit에 −1)와 어긋날 수 있습니다 | §1, arXiv:1603.08983 식 (14) |
| ② | halting을 조건부 Bernoulli의 확률 모델로 두면 "n에서 멈출 확률"을 정확히 계산할 수 있어 편향 없는 기울기를 얻고("It has unbiased gradient estimates (unlike ACT)"), 계산량은 직접 벌하지 않고 기하분포 사전과의 KL로 탐색을 유도합니다 | §1, §2 |
| ③ | P(Λ_n = 1 \| Λ_{n−1} = 0) = λ_n, p_n = λ_n ∏_{j<n}(1 − λ_j), L = Σ p_n L(y, ŷ_n) + β KL(p_n ‖ p_G(λ_p)), 학습 때 Σp > 1 − ε(ε = 0.05)에서 자름, 평가 때 단계마다 Bernoulli sampling | §2 식 (1)~(3), §2.3, §2.5 |
| ④ | 통제 비교: ACT와 같은 parity 설정에서 보간 · 외삽 모두 앞서고, 외삽(1~48 학습, 49~96 평가)에서 "almost perfect accuracy … whereas ACT remained at chance level"(정확도는 그림에만). bAbI 10k joint 오류 UT 0.29 대 Transformer + PonderNet 0.15 | §3.1 Fig.1·2, Table 1 |
| ⑤ | 원문에 한계 서술이 없습니다. 후속 Ouro는 "A geometric prior … softly favor earlier halting, while a uniform prior is depth-unbiased"라며 균등 사전(entropy 정규화)으로 바꿉니다 | §4, arXiv:2510.25741 §3.3 |

### Relaxed Recursive Transformers (Bae 2024, arXiv:2410.20672)

| 박자 | 내용 | 근거 |
|---|---|---|
| ① | "Parameter sharing offers a possible path … but its effectiveness in modern LLMs remains fairly limited", "its application to modern LLMs has yielded limited reported success". UT 계열은 "relatively small Transformer models, trained from scratch without leveraging pretrained model weights"였습니다. 수치는 없습니다 | Abstract, §1, §4 |
| ② | 사전학습 모델의 층을 묶어 공유 블록으로 초기화하면 처음부터 학습하는 손실을 피하고, 반복마다 붙인 LoRA가 "the sum of the tied weights (Φ′) and LoRA weights (ΔΦ′) to approximately recover the full-size model's weights (Φ)"가 되도록 공유 제약을 풉니다 | §2, §2.3 |
| ③ | CYCLE 공유 Φ′_{((ℓ−1) mod L/B)+1}, 기본 B = 2. 초기화 Stepwise · Average · Lower. LoRA는 TruncSVD(W_ℓ − W′; r)로 초기화. 전체 파라미터를 SlimPajama 15B · 60B token + KD로 uptraining | §2 식 (2)~(5), Fig.2 |
| ④ | 통제 비교(같은 파라미터 · token · KD): Recursive Gemma 1B(Stepwise, 15B token)가 처음부터 학습한 축소 모델보다 few-shot 정확도 51.7% 대 38.2%. Relaxed Gemma rank 512는 원본(3T token)과 58.4% 대 58.6%. 처리량 최대 2.66배는 oracle-exit 시뮬레이션입니다 | §3, Fig.5c, §3.8 |
| ⑤ | "Our oracle-exiting approach assumes any intermediate prediction matching the final output can be exited … practical deployment needs to address … key-value cache computation for exited tokens", "Relaxed models require the computation of distinct LoRA modules during batched inference", 7B 이상 확장은 과제. MoR이 깊이별 KV와 고정 깊이를 ①로 받습니다 | §6, arXiv:2507.10524 §1 |

### Mixture-of-Recursions (Bae 2025, arXiv:2507.10524)

| 박자 | 내용 | 근거 |
|---|---|---|
| ① | "Although model parameters are tied, the distinct KV caches are typically used for each depth. This design fails to reduce the cache sizes … Moreover, most existing recursive models simply apply a fixed recursion depth to all tokens." early-exit은 "require separate training phases that can degrade performance"(Relaxed Recursive를 첫 인용). 수치는 없습니다 | §1 "Limitations in prior works" |
| ② | 재귀 깊이를 사전학습 중에 token마다 router로 배우면 쉬운 token은 일찍 빠지고, 깊이마다 활성 token의 KV만 저장하면 되므로 KV와 attention FLOPs가 함께 줄어듭니다 | §1, §2.2 |
| ③ | expert-choice: H^{r+1} = g·f(H, Φ′) + H if g > P_β(G_r), 단계별 걸러내기(N_r = 3이면 3/3 · 2/3 · 1/3). token-choice: 처음에 top-1로 깊이 고정. KV: recursion-wise caching(메모리 (N_r + 1)/2N_r), recursive sharing(메모리 1/N_r). Middle-Cycle 공유. 처음부터 학습(FineWeb-Edu) | §2 식 (2.1)·(2.2), Table 2 |
| ④ | 통제 비교(Table 3, 같은 16.5e18 FLOPs): Vanilla 315M NLL 2.7824 · 정확도 42.3, Recursive N_r = 2(167M) 2.8079 · 42.6, MoR N_r = 2(167M) 2.7511 · 43.1. 학습 시간 −19%, 최대 메모리 −25%. 처리량 최대 2.06배는 실측(그림에만) | Table 3, Fig.3·4a |
| ⑤ | "our experiments have been limited to models of up to 1.7 billion parameters", "router outputs for selected and unselected tokens are almost perfectly separated. This makes it challenging to adjust top-k values after training", 사전학습 모델에서 시작하는 uptraining은 과제 | §7.1 |

### Huginn / Recurrent Depth (Geiping 2025, arXiv:2502.05171)

| 박자 | 내용 | 근거 |
|---|---|---|
| ① | "the constraint that expensive internal reasoning must always be projected down to a single verbalized next token appears wasteful". CoT는 맞춤 데이터와 긴 context가 필요합니다. UT는 related work에서만 언급하고 그 한계를 동기로 삼지 않습니다. 수치는 없습니다 | §1, §2, §8 |
| ② | 매 반복에 입력 embedding e를 다시 넣고 상태를 무작위로 시작하면 반복이 안정되고 경로에 무관하게 수렴하므로("If e was provided only at the start … the iterative process would not be stable"), 학습 때 반복 수를 무작위로 뽑으면 추론 때 반복을 늘려 계산을 키울 수 있습니다 | §3 |
| ③ | e = P(x), s₀ ~ N(0, σ²), s_i = R(e, s_{i−1}), p = C(s_r). 층 (2, 4, 2), h = 5280. r ~ log-normal Poisson(평균 r̄ = 32), truncated backprop k = 8. 비순환 1.5B + core 1.5B + embedding 0.5B, 800B token | §3 식 (1)·(2), §4 |
| ④ | 통제 비교(같은 파라미터, FLOPs는 맞추지 않음): core 1회만 통과하는 fixed-depth baseline을 같은 설정으로 180B token 학습. 180B 시점 baseline 대 recurrent r = 32: ARC-C 26.96 → 29.18, HellaSwag 37.34 → 48.80, GSM8K CoT 1.82 → 9.02. 800B 모델 r = 32 GSM8K CoT 34.80, 같은 모델 r = 1은 0.00 | §4, Table 4, Table 2 |
| ⑤ | "The models described in this paper are ultimately still a proof-of-concept", "trained for only 47000 steps on a broadly untested mixture, and the learning rate is never cooled down", 데이터 혼합은 "not able to ablate". Retrofitted가 "pretrain a depth-recurrent transformer from scratch on 800 billion tokens at substantial cost"를 ①로, Ouro가 소규모 검증을 ①로 받습니다 | §10, §5, arXiv:2511.07384 §1, arXiv:2510.25741 §1 |

### Retrofitted Recurrence (2025, arXiv:2511.07384)

| 박자 | 내용 | 근거 |
|---|---|---|
| ① | Huginn은 "pretrain a depth-recurrent transformer from scratch on 800 billion tokens at substantial cost … uses a large number of recurrent iterations during training, which significantly slows down training compared to a fixed depth model with the same parameter count"입니다 | §1 |
| ② | residual 연결 덕분에 Transformer 층들은 같은 표현 공간에서 작동하므로("transformer layers operate in a shared representation space") 사전학습 모델의 층 묶음을 그대로 고리로 감아 반복시킬 수 있습니다 | §1 |
| ③ | Huginn의 P · R · C, concat adapter, Poisson-lognormal 샘플링, backprop 8회를 이어받음. 앞 층을 prelude, 뒤 층을 core · coda로 쓰고 가운데 층을 버림(TinyLlama (4, 8, 4), 약 700M). 평균 반복 수는 curriculum으로 늘림, Muon 사용. 학습 FLOPs (6N₁ + 2N₂)D | §3, §4 |
| ④ | 통제 비교(같은 학습 FLOPs · 데이터 · 순서): recurrent 개조가 원래 모델을 그대로 이어 학습한 것보다 GSM8K(TinyLlama) · MATH(OLMo)에서 높습니다(그림에만). 표(2단계, test r = 32 대 static TinyLlama): GSM8K 51.2 대 45.2, MATH 14.2 대 12.8, 같은 모델 r = 1은 GSM8K 26.5 | §5 Fig.5·6, Table 1 |
| ⑤ | "investing more FLOPs per parameter makes the training process … more expensive", "our experiments are at the 1B parameter and 50B token scales", 학습 때보다 깊이 반복해 더 어려운 문제를 푸는 방법은 열린 질문입니다 | §6, §7 |

### Ouro / LoopLM (ByteDance 2025, arXiv:2510.25741)

| 박자 | 내용 | 근거 |
|---|---|---|
| ① | 수천억 파라미터 배포는 인프라가 크게 들어 파라미터 효율이 중요하고, CoT는 "defers reasoning to post-training and under-leverages pre-training data"입니다. 앞선 연구는 "explored LoopLM at modest scales … from the seminal Universal Transformer"이고 "whether Looped Language Models translate into frontier-level gains at practically meaningful scales is unproven"입니다(UT, Geiping 2025 인용) | Abstract, §1 |
| ② | 공유 층을 반복하면 깊이가 파라미터 수에서 떨어지고, 그 이득은 "not from increased knowledge capacity, but from superior knowledge manipulation capabilities"입니다. 사전학습부터 반복을 넣어야 사전학습 데이터로 추론을 배웁니다 | Abstract, §6.1 |
| ③ | 최대 T_max = 4, 7.7T token. 종료 분포 p̃_t = λ_t S_{t−1}. 1단계 목적함수 E[Σ_t p_φ(t \| x) ℓ^{(t)} − βH(p_φ)](균등 사전 KL과 같음), 2단계는 LM을 얼리고 gate만 학습(I = max(0, L^{(t−1)} − L^{(t)})). 추론 Q-exit t_exit = min{m: CDF(m) ≥ q}. decode KV는 마지막 단계 것만 유지 | §3.2~§3.4 식 (3)~(6) |
| ④ | 대규모에서 같은 파라미터의 non-loop baseline은 따로 학습하지 않았습니다. 통제 비교는 합성 실험(1M~40M)뿐입니다: Capo 지식 저장량은 loop 유무와 무관하게 약 2 bit/파라미터, Mano 조작 과제는 같은 파라미터 non-loop보다 항상 앞섬(그림에만). 같은 모델의 반복 수별 결과(1.4B): MMLU 41.21(T = 1) → 67.45(T = 4). KV 공유: GSM8K Full 78.92, Last-step 78.85(KV 4배 → 1배), First-step 18.73. headline: 1.4B · 2.6B가 4B · 8B dense와 맞먹음 | §6.1 Fig.6, Table 10, Table 14, §5.3 |
| ⑤ | RL은 "did not yield significant performance gains over the final SFT checkpoint … vLLM/SGLang provide fast rollouts via a fixed execution path, which breaks under LoopLM's variable-depth computation". 학습 깊이 4를 넘기는 외삽(T = 5~8)에서 성능이 떨어집니다. Nanbeige4.2가 Ouro를 upcycling 사례로 인용하며 from-scratch가 "significantly better"라고 반박합니다 | §4.5, §5.3, §8, arXiv:2607.22083 §2.1 |

### Parallel Loop Transformer (ByteDance Seed 2025, arXiv:2510.24824)

| 박자 | 내용 | 근거 |
|---|---|---|
| ① | vanilla loop transformer는 "per-token compute, wall-clock latency, and KV-cache size all scale linearly, O(L), with the number of loops"이고, "it mainly helps under equal-parameter comparisons; under equal-latency budgets … the vanilla loop transformer offers no inherent advantage and can be worse"입니다. 비교 대상은 일반명사 "vanilla loop"이고 Ouro(이틀 차이 공개)는 인용하지 않습니다 | Abstract, §1, §2.1 |
| ② | decode는 memory-bound이므로 서로 다른 token의 서로 다른 loop를 한 forward에 겹쳐 계산하면 FLOPs는 같아도 지연이 거의 늘지 않고("the extra decoding latency is negligible"), 2회차부터는 1회차 KV를 공유하고 작은 window만 새로 두면 KV도 늘지 않습니다 | §2.2.1, §2.2.2 |
| ③ | cross-loop parallelism: B = E + shift(H^{(l−1)}), decode 때 token i의 1회차와 i−1의 2회차를 한 micro-batch로. 1회차 KV 공유 + gated sliding-window attention ỹ = g ⊙ y_local + (1 − g) ⊙ y_global, w = 64. 비용: vanilla loop KV O(Lnd) · 지연 Lt, PLT KV O(nd + (L − 1)wd) · 지연 약 t, compute는 둘 다 LC | §2.2 Alg.1·2 식 (2), Table 1 |
| ④ | 통제 ablation(Table 2, Seed-MoE 680M/13B, 150B token, batch 4, 평균 점수 / 지연 ms / KV): base 34.7 / 4.8 / 280M, loop-2 39.7 / 9.4 / 560M, +CLP 39.6 / 5.9 / 560M, PLT-2 39.7 / 4.9 / 284M, PLT-3 40.8 / 5.0 / 287M. 배치별 지연(Table 3): PLT-2 1.02~1.06배, loop-2 1.96~1.99배 | Table 2, Table 3 |
| ⑤ | 한계 절은 없습니다. compute는 LC 그대로라 FLOPs는 줄지 않고, KV 공유만 하면 "lowers average accuracy benefit by 3.4 points"이며, memory-bound 가정이 깨지면(batch 64) +CLP는 1.50배입니다. 후속 LoopCoder-v2가 CLP의 "positional mismatch at each loop boundary"를 지적하고 3회 이상 loop가 SWE-bench Verified 27.6%로 떨어진다고 보고합니다 | Table 1, §3.1.2, Table 3, arXiv:2606.18023 Abstract · §1 |

### GLM-5.4 (Z.ai 2026, 블로그)

| 박자 | 내용 | 근거 |
|---|---|---|
| ① | "reasoning-intensive tasks benefit from more effective compute … Stacking parameters and memorizing data cannot solve this." 이름 없는 선행 연구("recent work on recurrent depth and looped language models")를 근거로 "looped models trained from scratch still lag behind unshared models under the same pre-training compute budget"이라고 씁니다. 이름이 나오는 선행 연구는 "The 2018 Universal Transformer"뿐이고 PLT · Ouro · Retrofitted는 이름으로 인용하지 않습니다 | "The Loop Architecture", "From Pre-Trained Base" 절 |
| ② | 처음부터 학습하지 않고 이미 학습된 base를 continued training으로 loop 모델로 바꾸면 "raise the intelligence ceiling with a relatively small compute overhead"이고, 2회차가 1회차의 sparse KV를 재사용하면 loop 하나가 "only costs one sliding window"입니다 | 같은 절, "Architectural Modifications" |
| ③ | "loops 28 layers of the GLM-5 base model for two iterations", "750B scale"(총 파라미터 수는 따로 적지 않음). 본문 용어는 "independent per-token gates"(Gated Progressive Updates)이고, Prelude L1~26 · Loop L27~54 · Coda L55~78, 식 x₁ = x₀ + β₁(h₁ − x₀)과 이름 Damp Gate, "Pass 2 SWA KV 128-tok window"는 구조도 그림에만 있습니다 | "Architectural Modifications", 구조도 그림 |
| ④ | 통제 비교(30B, 같은 파라미터, 학습 compute 약 10% 추가, 200K long-context SFT, thinking 모드, 표 이미지): Baseline → +Loop AIME25 19.17 → 30.42, GPQA-D 47.58 → 56.26, MMLU-Pro 71.65 → 75.05. 750B 자체의 loop 유무 비교와 index 재사용 ablation 수치는 없습니다. headline: "comparable to 2T-3T parameter models" | "Scaling Correctness", 비교표 이미지 |
| ⑤ | "it tends to get caught in overly long 'marathon thinking' loops", 남은 과제는 "how to achieve adaptive compute so harder tokens dynamically get more iterations, and how the returns of looping behave as both loop count and model size keep growing." 반복 수는 고정 2회입니다. 같은 해 Nanbeige4.2는 반대로 from-scratch 학습이 upcycling보다 "significantly better"라고 씁니다 | 도입부, "Looking Ahead", arXiv:2607.22083 §2.1 |

## 3. 계보 화살표와 연결 판정

| 화살표 | 라벨(앞 논문의 ⑤) | 판정 |
|---|---|---|
| (RNN: step마다 연산량 고정) ⇢ ACT | 연산량을 미리 정해야 함 | 점선 출처 상자 |
| Transformer → UT | 고정 층 스택: 반복 귀납편향 없음, 길이 일반화 실패(UT가 지적) | PASS. 출발점의 ⑤를 UT 원문으로 적습니다 |
| ACT → UT | 채택(위치별 halting) | 판정 제외 |
| UT → ALBERT | 채택(층 사이 가중치 공유) | 판정 제외. ALBERT의 ①은 점선 출처 "BERT 확장의 메모리 한계" |
| ACT → PonderNet | τ에 민감하고 불안정, ponder cost 불연속 | PASS. PonderNet §1 |
| UT · ALBERT → Relaxed Recursive | 전층 공유는 성능 하락(ALBERT −1.5~−2.5), 작은 모델을 처음부터 | PASS. Relaxed Recursive Abstract · §1 · §4 |
| Relaxed Recursive → MoR | 깊이별 KV가 그대로, 모든 token 같은 깊이, oracle exit | PASS. MoR §1 |
| (CoT는 말로 풀어야 함) ⇢ Huginn | 추론을 token 하나로 내려야 함 | 점선 출처 상자. UT → Huginn 실선은 그리지 않습니다(related work에서만 언급) |
| Huginn → Retrofitted | 800B token from-scratch 비용, 반복 학습이 느림 | PASS. Retrofitted §1 |
| Huginn → Ouro | proof-of-concept, 작은 규모 검증 | PASS. Ouro §1 |
| PonderNet → Ouro | 기하 사전은 이른 종료 쪽으로 기움(Ouro가 지적) | PASS(약함). PonderNet 마지막 장 ⑤에 후속 지적으로 적습니다 |
| (vanilla loop: 지연 · KV가 loop 수에 비례) ⇢ PLT | 같은 지연 예산에서는 이득이 없음 | 점선 출처 상자. Ouro → PLT는 그리지 않습니다(인용 없음, 이틀 차이) |
| (이름 없는 선행 연구: from-scratch looped은 같은 compute의 unshared보다 뒤처짐) ⇢ GLM-5.4 | 처음부터 학습하는 비용 | 점선 출처 상자. Retrofitted · PLT와 같은 방향이지만 인용 관계가 없어 실선을 그리지 않고, 계보도 아래 "같은 방향(인용 없음)" 한 줄로 둡니다 |

PASS 7개(약한 통과 1개 포함), 점선 출처 5개, 판정 제외 2개입니다.

## 4. 통념 장 후보

| 순위 | 논문 | 통념 → 이 논문 | 원문 명시 | 단독 장 판단 |
|---|---|---|---|---|
| 1 | PLT | 통념: 같은 파라미터에서 loop를 늘리면 이득이다 → 같은 지연 예산에서는 vanilla loop가 이득이 없고, PLT-2는 지연 1.02~1.06배로 loop-2 정확도(39.7)를 냄 | 명시. §2.1 "it mainly helps under equal-parameter comparisons; under equal-latency budgets … the vanilla loop transformer offers no inherent advantage and can be worse" | 단독 장. Table 2의 base · loop-2 · PLT-2 세 행(정확도 · 지연 · KV)을 같은 축에 |
| 2 | Ouro | 기대: 반복하면 더 많이 안다 → 지식 저장량은 약 2 bit/파라미터 그대로이고 조작 능력이 는다 | 명시. §6.1 "looping does not increase knowledge capacity nor improve capacity scaling … merely increasing looping does not help enhance knowledge capacity itself". 다만 같은 논문 §1에 "LoopLM can improve capacity per parameter"가 있어 화면에 함께 밝힙니다 | Ouro 근거 장 제목을 통념 형식으로. 수치가 그림에만 있어 단독 장은 만들지 않습니다 |
| 3 | Relaxed Recursive | 통념: 파라미터 공유는 현대 LLM에서 성과가 제한적이다 → 사전학습 모델을 접으면 Gemma 1B 재귀 모델이 같은 크기 축소 모델보다 51.7% 대 38.2% | 명시. §1 "its application to modern LLMs has yielded limited reported success" | 근거 장 제목을 통념 형식으로 |
| 참고 | GLM-5.4 대 Nanbeige4.2 | GLM-5.4 "from-scratch looped은 뒤처진다 → 사전학습 base를 개조" 대 Nanbeige4.2 "from-scratch가 upcycling보다 significantly better" | 둘 다 명시하나 서로 다른 비교(GLM: looped 대 unshared, Nanbeige: from-scratch 대 upcycling) | GLM-5.4 근거 장 ⑤에 두 문장을 조건과 함께 나란히. 원인은 지어내지 않습니다 |
| 참고 | UT | "show for the first time that such a conditional computation mechanism can in fact improve accuracy" | 주장이지 통념 반박이 아님 | 단독 장 불필요 |
| 참고 | MoR | "most approaches … still default to a simpler fixed-depth recursion" | 관행 서술 | MoR 첫 장 ①에 |

나머지(ACT, ALBERT, PonderNet, Huginn, Retrofitted)는 원문이 뒤집는 통념 문장을 세우지 않습니다. ALBERT v1의 "scaling up … is not as easy as simply increasing model size"는 최종판에서 빠졌으므로 쓰지 않습니다.

## 5. 장 구성안

추천은 B안(41장)입니다. A안은 최소 baseline입니다.

- A안(35장): ACT · UT · Huginn · MoR을 2장씩, ALBERT를 UT 마지막 장에 합치고(0장), Retrofitted를 후보로 내립니다. 대가로 공유만 하고 halting이 없는 ALBERT의 공유 ablation(all-shared −2.5)이 독립 근거에서 빠져 Relaxed Recursive로 가는 화살표 라벨의 근거가 UT 장 안으로 들어가고, Huginn → GLM-5.4 사이의 "사전학습 모델 개조" 단계가 비게 됩니다.
- B안(41장): 핵심 11편을 모두 다섯 박자로 씁니다. 통념 단독 장은 PLT 한 장이고, Relaxed Recursive와 Ouro는 근거 장 제목을 통념 형식으로 씁니다.

| 묶음 | 장 | 내용 |
|---|---|---|
| 표지 · 결론 · 동기 · 계보도 · 통일 표기 | 6 | 동기 1: 층마다 가중치가 다르면 깊이와 파라미터가 묶이고 모든 token이 같은 깊이를 지남(예: GLM-5 78층). 동기 2: loop로 무엇을 얻고 무엇을 내나(파라미터 1배, FLOPs · KV · 지연 L배, 예시 계산). 통일 표기: h^{(r)} = f_θ(h^{(r−1)}, e), r = 1..R, prelude · core · coda, halting 확률 p_r |
| ACT | 3 | ①②(연산량을 미리 정함, mean-field) → 누적 halting과 remainder 유도 → ④⑤(parity 40% → 5% 미만, τ 민감, 불연속) |
| Universal Transformer | 3 | ①②(길이 일반화 실패, 반복 귀납편향) → 공유 블록 + 위치별 ACT 그림 → ④⑤(WMT 28.9 대 28.0, LAMBADA 319 → 142, addition 0.02) |
| ALBERT | 2 | ①②(BERT 확장의 메모리, 파라미터를 깊이에서 분리) + 공유 · 분해 그림 → ④⑤(Table 4 all-shared −1.5~−2.5, 연산은 그대로) |
| PonderNet | 2 | ①②(ACT 불안정 · 편향, 확률 모델) + p_n 대 기하 사전 막대 → ④⑤(parity 외삽, bAbI 0.15 대 0.29, 기하 사전의 이른 종료) |
| Relaxed Recursive | 3 | ①②(공유는 현대 LLM에서 제한적, 사전학습 모델 접기) → SVD LoRA 유도와 CYCLE 공유 → 근거 장 통념 제목(51.7% 대 38.2%, 58.4% 대 58.6%) + ⑤(oracle exit, LoRA 배치) |
| MoR | 3 | ①②(깊이별 KV, 고정 깊이) → router 깔때기와 KV 두 전략 → ④⑤(Table 3 같은 FLOPs, 1.7B까지, top-k 조정 불가) |
| Huginn | 3 | ①②(말로 풀어야 하는 CoT, 입력 재주입) → P · R · C와 r 샘플링 → ④⑤(같은 파라미터 baseline 대비, FLOPs 미일치, proof-of-concept) |
| Retrofitted | 2 | ①②(800B from-scratch 비용, 층 묶음을 감기) + 층 선택 그림 → ④⑤(같은 FLOPs 비교, GSM8K 51.2 대 45.2, 1B · 50B 규모) |
| Ouro | 3 | ①②(소규모 검증, 조작 능력) → exit gate 2단계와 Q-exit → 근거 장 통념 제목(용량 약 2 bit/파라미터, MMLU 41.21 → 67.45, KV Last-step) + ⑤(RL 실패, T > 4 외삽) |
| PLT | 3 | ①②(지연 · KV ∝ L, memory-bound 겹치기) → 시간 × loop 격자와 KV 그림 → 통념 장(같은 파라미터 → 같은 지연, Table 2 · 3) + ⑤(FLOPs 그대로, LoopCoder-v2의 3회 이상 하락) |
| GLM-5.4 | 2 | ①②(from-scratch looped 뒤처짐, base 개조) + 78층 중 28층 고리와 2회차 window KV → ④⑤(30B 통제 비교, 750B 비교 없음, marathon thinking, Nanbeige4.2와 반대 결론) |
| 정리 | 6 | 요약표 2장(halting · 공유 / 재귀 · test-time), 비용 격자 1장(파라미터, FLOPs, KV, 지연), 2026 채택 현황 1장(Ouro · Nanbeige4.2 공개 가중치, LoopCoder-v2, GLM-5.4), 한계와 열린 질문 1장(적응 깊이와 서빙, RL rollout, 외삽), 마무리 1장 |
| 합계 | 41 | |

## 6. 조사 파일 정정 후보

`../../research/14-looped-transformer.md`에서 원문과 다르거나 단서가 빠진 곳입니다. 승인과 함께 조사 파일을 고칩니다.

1. 표 15 · 계보도: GLM-5.4 블로그 본문 용어는 "independent per-token gates"(Gated Progressive Updates)이고, "damp gate"라는 이름, 식, "128 token window"는 구조도 그림에만 있습니다. 총 파라미터는 "750B scale"로만 적고, 이름이 나오는 선행 연구는 UT뿐입니다(PLT · Ouro는 이름 없음). 블로그 게시일은 2026-11-23입니다. 30B 통제 비교(AIME25 19.17 → 30.42 등)가 표 이미지에 있습니다.
2. 표 13: Nanbeige4.2의 "22층"은 원문에서 찾지 못했습니다. 2회차는 자기 KV를 따로 저장합니다("sharing configuration reduces the KV-cache by half, its performance gains are consistently lower … We therefore retain the full loop"). from-scratch가 Ouro식 upcycling보다 "significantly better"라고 씁니다.
3. 표 11: Ouro는 1.4B · 2.6B 규모에서 같은 파라미터 non-loop baseline을 따로 학습하지 않았고, 통제 비교는 1M~40M 합성 실험뿐입니다. Abstract는 "up to 12B"와 맞먹는다고도 씁니다. Q-exit 규칙은 PALBERT에서 가져왔고, RL은 이득이 없었다고 밝힙니다.
4. 표 12: PLT는 Ouro를 인용하지 않습니다(이틀 차이 공개). KV 공유만 하면 평균 3.4점을 잃고, gated SWA window는 64입니다.
5. 표 7: Relaxed Recursive의 처리량 2.66배는 oracle-exit 시뮬레이션이고, uptraining은 LoRA만이 아니라 전체 파라미터를 학습합니다(SlimPajama 15B · 60B token + KD).
6. 표 9: MoR은 처음부터 학습합니다(사전학습 모델 uptraining은 과제로 남김). 실험은 1.7B까지이고, Table 3에서 고정 깊이 Recursive N_r = 2(42.6)도 Vanilla(42.3)보다 높습니다.
7. 표 8: Huginn의 baseline은 같은 파라미터 · 180B token이며 FLOPs는 맞추지 않았습니다. r̄ = 32, truncated backprop k = 8입니다.
8. 표 3: BERT-xlarge 퇴화 수치(1270M, RACE 54.3%)는 ALBERT v1에만 있고 최종판에서 빠졌습니다.
9. 표 5: PonderNet 원문에는 한계 서술이 없고 parity 정확도는 그림에만 있습니다. bAbI 10k joint 오류는 UT 0.29 대 PonderNet 0.15입니다.
10. 표 2: UT의 WMT14 비교(28.9 대 28.0)는 같은 파라미터 수입니다. GLM-5.4가 UT를 기원으로 지목한 것은 원문으로 확인했습니다.
11. 4절 LoopCoder-v2: SWE-bench Verified 43.0 → 64.4는 원문과 같고, 3회 loop는 27.6%까지 떨어집니다. 원인으로 CLP의 "positional mismatch at each loop boundary"를 듭니다.
12. 5절: ACT의 arXiv ID 1603.08983(v1 2016-03)은 원문으로 확인했습니다. Retrofitted Recurrence는 Huginn의 학습 비용을 직접 ①로 듭니다.
