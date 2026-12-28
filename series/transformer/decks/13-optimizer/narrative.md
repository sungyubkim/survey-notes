# Optimizer deck 논문 서사 (2026-12-22)

이 파일은 새 deck을 만들기 전에 사용자에게 보이는 서사 표와 장 구성안입니다. 기준은 `../PRINCIPLES.md`의 "## 논문 서사" 절이고, 다섯 박자는 ①문제 ②핵심 통찰 ③방법 ④근거 ⑤남은 한계입니다. 조사 파일(`../../research/13-optimizer.md`)의 사용자 결정은 6절 하나(2026-12-21, Kimi K2 MuonClip을 05 위치 인코딩 계보에서 이 계보로 옮김)이고 장 구성 결정은 없어서, 조사 파일의 "필수" 12편에 통념 논문 Fantastic Pretraining Optimizers를 더한 13편을 핵심 논문으로 두고 구성안을 제안했습니다. 사용자는 2026-12-22에 5절의 B안(46장)을 승인했고, 6절의 정정은 같은 날 조사 파일에 반영했습니다.

결론부터 적습니다.

- 핵심 논문 13편은 네 갈래입니다. 원소별 적응 3편(Adam, AdamW, Adafactor), 행렬 전처리 2편(Shampoo, SOAP), 직교화 5편(Old Optimizer New Norm, Muon, Moonlight, Kimi K2 MuonClip, DeepSeek-V4), 학습률 스케일링 2편(μP, WSD)과 재평가 1편(Fantastic Pretraining Optimizers)입니다.
- 앞 논문의 ⑤를 이어받는 화살표는 8개입니다. Kimi K2의 ①(attention logit 폭발)은 Moonlight의 한계가 아니라 규모를 키우며 새로 관찰한 현상이고, DeepSeek-V4는 Muon 채택 동기를 "faster convergence and improved training stability"로만 씁니다(원문에 동기 없음). 둘 다 점선 출처나 "채택"으로 둡니다.
- 통념 단독 장은 둘입니다. AdamW("L2 정규화와 weight decay는 같다" → Adam에서는 다르고 test error 상대 15% 개선), Fantastic("대안 optimizer가 AdamW보다 1.4~2배 빠르다" → 같은 튜닝이면 상한 1.4배, 1.2B에서 약 1.1배)입니다. μP와 Old Optimizer New Norm은 근거 장 제목을 통념 형식으로 씁니다.
- 장 구성은 46장인 B안을 추천합니다(5절). 최소안 A는 40장입니다.
- 조사 파일의 사실 13건을 원문과 다르게 적었거나 단서를 빠뜨렸습니다(6절). 대표적으로 Muon 블로그 게시일은 2024-12-08(NanoGPT 기록은 2024-10-15)이고, DeepSeek-V4는 QK-Clip을 Kimi K2가 아니라 "Liu et al., 2025"(Moonlight)로 잘못 인용합니다.

## 0. 근거

원문은 arXiv PDF 전문을 PyMuPDF로 추출해 읽었습니다. 대상은 Adam(1412.6980 v9), AdamW(1711.05101 v3), Adafactor(1804.04235 v1), Lion(2302.06675 v4, 후보), Shampoo(1802.09568 v2), SOAP(2409.11321 v2), Old Optimizer New Norm(2409.20325 v2), Moonlight(2502.16982), Kimi K2(2507.20534), DeepSeek-V4(2606.19348 §2.4·§3.4.1·§4.2), Tensor Programs V(2203.03466), MiniCPM(2404.06395), Fantastic Pretraining Optimizers(2509.02046 v3), Beyond Fixed Durations(2405.18392, 후보)입니다. Muon은 Keller Jordan 블로그(kellerjordan.github.io/posts/muon, 2024-12-08 게시, 현재본에 2025-07-12 추가 절 포함), Kimi K3는 GitHub의 `k3_tech_report.pdf`를 읽었습니다. 쪽·절·표·그림 번호는 원문 번호입니다. "그림에만"은 수치가 그림에만 있어 값을 읽지 않았다는 뜻입니다.

## 1. 핵심 논문과 후보

| 갈래 | 핵심 논문(다섯 박자) | 후보(①② 한 줄, 요약표·채택 장) |
|---|---|---|
| 원소별 적응 | Adam, AdamW, Adafactor | LAMB, 8-bit Optimizers, Lion, Sophia, AdEMAMix·MARS |
| 행렬 전처리 | Shampoo, SOAP | Distributed Shampoo, KL-SOAP |
| 직교화 | Old Optimizer New Norm, Muon, Moonlight, Kimi K2 MuonClip, DeepSeek-V4 | Modular Duality, Scion, Dion·Dion3, Polar Express, Gram NS, PolarGrad, NorMuon, Kimi K3 Per-Head Muon, GLM-4.5·GLM-5 Muon Split |
| 학습률 스케일링 · 재평가 | μP, WSD, Fantastic Pretraining Optimizers | u-μP·CompleteP·Completed HP Transfer, Beyond Fixed Durations, Schedule-Free, Pretraining Data Scale Reverses the Muon-AdamW Gap |

## 2. 서사 표

### Adam (Kingma & Ba 2014, arXiv:1412.6980)

| 박자 | 내용 | 근거 |
|---|---|---|
| ① | AdaGrad는 sparse gradient에, RMSProp은 non-stationary 목적함수에 강하지만 둘을 함께 갖춘 방법이 없었습니다. RMSProp은 bias correction이 없어 "this matters most in case of a value of β2 close to 1 … not correcting the bias leads to very large stepsizes and often divergence"입니다. AdaGrad 자체의 실패 수치는 원문에 없습니다 | §1, §5 RMSProp 문단 |
| ② | 1차·2차 moment EMA의 비율로 step을 정하면 gradient 크기와 무관하게 step이 대략 α로 묶이고("establishing a trust region"), 0 초기화 bias는 (1 − βᵗ)로 나누어 없앱니다 | §2.1, §3 식 (1)~(4) |
| ③ | m_t = β₁m + (1−β₁)g, v_t = β₂v + (1−β₂)g², m̂ = m/(1−β₁ᵗ), v̂ = v/(1−β₂ᵗ), θ ← θ − α·m̂/(√v̂ + ε). 기본값 α = 0.001, β₁ = 0.9, β₂ = 0.999, ε = 10⁻⁸. 상태는 파라미터당 m, v 두 개 | Algorithm 1 |
| ④ | 통제 비교(bias correction 유무): VAE(hidden 500, latent 50)에서 β₁ ∈ {0, 0.9}, β₂ ∈ {0.99, 0.999, 0.9999}, log₁₀α ∈ [−5, −1] 격자. β₂가 1에 가까울 때 보정이 없으면 불안정합니다(그림에만). 나머지 실험(MNIST·IMDB logistic regression, MLP, CIFAR-10 CNN)도 training cost 곡선만 있습니다 | §6.4 Fig.4, §6.1~§6.3 |
| ⑤ | 한계 절이 없습니다. 수렴 분석은 non-convex에 적용되지 않고(§6.2), v̂는 Fisher 정보 행렬의 대각 근사입니다(§5). 후속 논문이 한계로 받습니다. AdamW는 Adam + L2의 일반화 격차를, Adafactor는 "keeps two additional values for each parameter, tripling the memory requirements"를 ①로 씁니다 | §5, §6.2, arXiv:1711.05101 §1, arXiv:1804.04235 §1 |

### AdamW / Decoupled Weight Decay (Loshchilov & Hutter 2017, arXiv:1711.05101)

| 박자 | 내용 | 근거 |
|---|---|---|
| ① | 적응형 방법은 이미지 분류에서 SGD + momentum보다 일반화가 나쁘고(Wilson 2017), 원문은 그 주된 원인을 "L2 regularization is not nearly as effective for it as for SGD"로 봅니다. L2를 쓴 Adam은 "did not benefit from it at all"(λ = 0과 비슷)입니다 | §1, §4.2 Fig.2 |
| ② | L2 gradient도 √v̂로 나뉘므로 gradient가 큰 weight일수록 덜 정규화됩니다("weights x with large typical gradient magnitude s are regularized by a smaller relative amount"). decay를 적응 단계 밖으로 빼면 모든 weight가 같은 비율로 줄어듭니다 | §2 Prop.2·3 |
| ③ | θ_t ← θ_{t−1} − η_t(α·m̂/(√v̂ + ε) + λθ_{t−1}). λ에는 schedule 배수 η_t만 곱하고 α는 곱하지 않습니다 | Algorithm 2 12행 |
| ④ | 통제 비교: 26 2x64d ResNet + Shake-Shake, CIFAR-10, batch 128, 100 epoch의 (α, λ) 격자에서 Adam·SGD의 최적 영역은 대각선이고 AdamW·SGDW는 축에 정렬됩니다(학습률과 decay가 분리됨, 그림에만). 2x96d 1800 epoch에서 "AdamW achieved 15% relative improvement in test error compared to Adam both on CIFAR-10 … and ImageNet32x32". 절대 test error는 그림에만 있습니다 | §4.1~§4.4 Fig.1·2·3 |
| ⑤ | "Our results obtained on image classification datasets must be verified on a wider range of tasks". λ 정규화 식은 "merely one possibility informed by few experiments". 상태는 Adam과 같이 m, v 두 개라 Adafactor가 받는 메모리 문제는 그대로입니다 | §5, 부록 B.1 |

### Adafactor (Shazeer & Stern 2018, arXiv:1804.04235)

| 박자 | 내용 | 근거 |
|---|---|---|
| ① | Adam은 "keeps two additional values for each parameter, tripling the memory requirements"이고 연산 증가가 메모리 증가를 앞질러 "memory usage becoming an important constraint on model size"입니다. momentum을 끄면(β₁ = 0) 불안정해져 warmup 없는 Transformer가 BLEU 0.1로 무너집니다(β₁ = 0.9면 23.1) | Abstract, §1, §3, Table 2 (A)·(B) |
| ② | n×m 행렬 V의 rank-1 최적 근사(I-divergence)는 행 합과 열 합만으로 표현되고, 합은 선형이라 EMA와 바꿔 쓸 수 있습니다("the row sums of the moving average equal the moving average of the row sums"). 그래서 상태가 O(nm)에서 O(n + m)이 됩니다 | §1, §3 Lemma 1 |
| ③ | R_t, C_t는 G²의 행 합·열 합 EMA, V̂ = R_t C_t / 1ᵀR_t. update clipping Û = U / max(1, RMS(U)/d), 상대 step α_t = max(ε₂, RMS(X))·ρ_t, β̂₂t = 1 − t^(−0.8), β₁ = 0, d = 1, ρ_t = min(10⁻², 1/√t) | Alg.4~6, §6~§8 |
| ④ | 통제 비교(Table 2, Transformer WMT'14 En→De, 100k step, newstest2013 dev BLEU, warmup 있음 / 없음): Adam(β₁ = 0.9) 25.4 / 23.1, β₁ = 0 clipping 없음 25.6 / 0.1, factored만 25.4 / 0.2, factored + clipping d = 1 25.6 / 22.4, 1 − t^(−0.8) + d = 1 25.9 / 22.4, 상대 step까지 쓴 Adafactor 25.0 / 25.5. 본문 §4.1의 "23.6 vs. 23.4"는 Table 2(25.6 / 25.4)와 어긋나 표 값을 씁니다 | §9.1 Table 1·2, §4.1 |
| ⑤ | "It is not clear whether relative step size has an affect on stability", 불안정 원인은 "supports our hypothesis … but does not prove it", 실험은 기계번역 한 과제뿐입니다. 원소별 2차 moment만 근사하므로 행·열 상관은 여전히 쓰지 않습니다 | §5, §9.1, §10 |

### Shampoo (Gupta, Koren, Singer 2018, arXiv:1802.09568)

| 박자 | 내용 | 근거 |
|---|---|---|
| ① | full-matrix AdaGrad는 mn×mn 전처리기라 메모리 m²n², 계산 O(m³n³)이어서 "rarely used in practice due to the prohibitive memory and runtime requirements"이고, 대각 근사는 좌표 사이 상관을 버립니다 | §1.1, §1.2 |
| ② | 파라미터의 행렬 구조를 살려 행과 열에 작은 full 전처리기를 따로 두면, 그 갱신이 L^{1/4} ⊗ R^{1/4} Kronecker 전처리와 같아 full-matrix AdaGrad를 m² + n² 메모리로 근사합니다 | §1.1 |
| ③ | L_t = L_{t−1} + G_tG_tᵀ, R_t = R_{t−1} + G_tᵀG_t, W_{t+1} = W_t − η L_t^{−1/4} G_t R_t^{−1/4}, L₀ = εI_m, R₀ = εI_n | Algorithm 1 |
| ④ | 통제 비교 없음(수렴 결과가 그림에만 있음). 기존 코드에서 optimizer만 바꾸고 batch 128, CIFAR는 optimizer마다 LR 10개 탐색, LM1B는 Shampoo만 기본 η = 1.0. 표 수치는 step 속도(K40)뿐입니다: ResNet-32 SGD·Adam 2.184 대 Shampoo 2.151 step/s, LM1B Adam 4.871 대 3.509 | §6, Table 1, Fig.2~4 |
| ⑤ | 역 4제곱근을 "once in every 20–100 steps"만 다시 계산하고, 차원이 약 1200을 넘으면 대각 Shampoo로 바꾸며, 텐서 사이 상관은 무시합니다. 수렴 보장은 convex뿐입니다. SOAP이 "additional hyperparameters and computational overhead"를, Muon 블로그가 "higher wallclock and FLOP overhead due to the usage of inverse-fourth roots"를 ①로 받습니다 | §5, §6, arXiv:2409.11321 Abstract, Muon 블로그 Shampoo 절 |

### SOAP (Vyas 2024, arXiv:2409.11321)

| 박자 | 내용 | 근거 |
|---|---|---|
| ① | Shampoo는 Adam보다 hyper-parameter와 연산이 많고, 비용을 줄이려 고유분해를 덜 자주 하면 "leads to performance degradation that worsens with this frequency"입니다(동기로 AlgoPerf에서 Shampoo가 wall-clock 28%를 줄인 결과를 인용) | Abstract, §1 |
| ② | 지수 1/2 Shampoo는 Shampoo 고유기저에서 돌리는 Adafactor와 같으므로(Claim 1), 비싼 기저는 가끔만 갱신하고 싼 2차 moment는 그 기저 안에서 Adam처럼 매 step 갱신하면 됩니다 | Claim 1, §4 |
| ③ | G′ = Q_LᵀGQ_R로 회전, 회전 공간에서 Adam(M, V), N = Q_L N′ Q_Rᵀ로 역회전. f step마다 power iteration 1회 + QR로 기저 갱신. 1D 층과 큰 차원(embedding·head)은 회전 없음. 추가 hyper-parameter는 f 하나 | Alg.3·4, §4 |
| ④ | 통제 비교: 360m·660m, batch 2m token, Chinchilla 20배 token, f = 10에서 AdamW 대비 반복 40% 이상·wall-clock 35% 이상, Shampoo 대비 둘 다 약 20% 감소(짧은 schedule run에 scaling law 적합으로 산출). batch 256k, f = 80에서는 AdamW 대비 반복 25%·wall-clock 15% 이상 | §5~§6.1, Fig.1~3 |
| ⑤ | "our study focuses on a relatively small scale compared to recent LLMs … this hypothesis remains to be validated". step당 overhead m³ + n³ + 2m²n + 2mn²로 Shampoo보다 크고, 분산 구현 비교는 future work입니다. Fantastic Pretraining Optimizers가 SOAP의 "1.4×" 주장을 ①로 받습니다 | §9, §7.3, arXiv:2509.02046 §2 |

### Old Optimizer, New Norm: An Anthology (Bernstein & Newhouse 2024, arXiv:2409.20325)

| 박자 | 내용 | 근거 |
|---|---|---|
| ① | 수치로 든 문제는 없습니다. "Deep learning optimizers are often motivated through a mix of convex and approximate second-order theory", "past methods do implicitly make decisions about norms, and in a somewhat haphazard manner"라고 설계 근거를 문제로 듭니다(대상 Adam, Shampoo, Prodigy) | Abstract, Prologue |
| ② | EMA를 끄면 Adam은 ∞-norm 아래, Shampoo는 spectral norm 아래의 steepest descent가 되므로, optimizer 설계는 "어느 노름을 고르나"와 "step 크기를 얼마로 하나" 두 문제로 나뉩니다 | Abstract, Prop.1 |
| ③ | Prop.2: argmin gᵀΔw + λ/2‖Δw‖²_∞ = −(‖g‖₁/λ)·sign(g) = β₁ = β₂ = 0인 Adam. Prop.5: max spectral norm 아래 해 ΔW = −η UVᵀ. 누적을 끈 Shampoo (GGᵀ)^{−1/4}G(GᵀG)^{−1/4} = UVᵀ. 부록 A: cubic NS X ← 1.5X − 0.5XXᵀX | Prop.2~5, 식 (15)·(16), 부록 A |
| ④ | 통제 비교 없음. 실험이 없고 명제와 증명(부록 B)만 있습니다 | 전문 |
| ⑤ | "nailing down the precise role of EMA is perhaps still an open problem", 노름 선택을 과학으로 만드는 일은 "beyond the scope". Muon 블로그가 이 논문을 Shampoo–직교화 연결과 NS 반복의 출처로 인용합니다 | Prologue, Muon 블로그 |

### Muon (Keller Jordan 2024, 블로그)

| 박자 | 내용 | 근거 |
|---|---|---|
| ① | SGD-momentum과 Adam이 2D 파라미터에 내는 update는 "typically have very high condition number … almost low-rank"입니다. Shampoo로 이를 펴면 역 4제곱근 때문에 "higher wallclock and FLOP overhead"가 들고 float32가 필요합니다. 이론 동기는 "descending from Bernstein & Newhouse (2024)'s analysis of Shampoo"입니다 | "Why orthogonalize", "Eliminating alternatives", Shampoo 절 |
| ② | momentum 행렬을 UVᵀ로 직교화하면 update를 지배하는 소수 방향에 눌려 있던 "rare directions"의 크기가 커집니다(블로그 스스로 "We speculate"로 표시). 직교화는 역행렬 없이 bf16 Newton-Schulz 몇 번으로 근사됩니다 | "Why orthogonalize", Definition |
| ③ | Nesterov momentum → G/‖G‖_F → NS5, 계수 (3.4445, −4.7750, 2.0315), 5회, bf16. 특이값은 [0.7, 1.3]이면 충분. 2D hidden 층만 Muon, embedding·head·스칼라·벡터는 AdamW. 추가 FLOP ≤ Tm/B로 NanoGPT 0.7%, Llama 405B 0.5% | Definition, Tuning, Runtime |
| ④ | 통제 비교는 그림에만 있습니다(1.5B Muon 대 AdamW "Both optimizers have been tuned"). headline: CIFAR-10 94% 도달 3.3 → 2.6 A100-seconds, NanoGPT speedrun(FineWeb val loss 3.28) 1.35배(2024-10-15 기록), 1.5B GPT-2 XL급 HellaSwag 도달 8xH100 10시간 대 AdamW 13.3시간 | Results |
| ⑤ | "Will Muon scale to larger trainings? (e.g., 20B+ parameters for 1T+ tokens)", NS를 대규모 클러스터에 어떻게 분산하나, 미세조정·RL에서도 되나, "I don't know the answers to these questions." Moonlight가 이 세 질문을 그대로 ①로 받습니다 | "Remaining open questions", arXiv:2502.16982 Abstract·§1 |

### Muon is Scalable / Moonlight (Liu 2025, arXiv:2502.16982)

| 박자 | 내용 | 근거 |
|---|---|---|
| ① | Muon 블로그의 질문 "(1) how to effectively scale … billions of parameters trained with trillions of tokens"을 이어받습니다. weight decay가 없으면 "the performance gains diminish when we scale up … both the weight and the layer output's RMS keep growing to a large scale, exceeding the high-precision range of bf16"이고, [A, B] 행렬의 Muon update RMS는 √(1/max(A, B))라 dense MLP는 update가 너무 작고 KV head 행렬은 너무 큽니다 | §1, §2.2 Lemma 1 |
| ② | update RMS가 행렬 모양에 따라 다르므로 √max(A, B)로 상쇄해 AdamW의 typical RMS(0.2~0.4)에 맞추면 "Muon can directly reuse the learning rate and weight decay tuned for AdamW"입니다 | §2.2 |
| ③ | W_t = W_{t−1} − η_t(0.2·O_t·√max(A, B) + λW_{t−1}), NS 계수 (3.4445, −4.7750, 2.0315), N = 5, momentum 0.95. embedding·LM head·RMSNorm은 AdamW | §2.2 식 (3)·(4) |
| ④ | 통제 비교: (a) 800M, MLP [H, 4H], 4B token 시점 val loss Baseline 2.812, Update Norm 2.789, Adjusted LR 2.789(Table 1). (b) 399M~1.5B dense, AdamW는 grid search: Muon 2.506·C^−0.052, AdamW 2.608·C^−0.054, 같은 loss에 "about 52% training FLOPs"(Table 3, Fig.1a). (c) 같은 데이터 1.2T token에서 Moonlight-A(AdamW) 대 Muon: MMLU 60.2 → 60.4, HumanEval 29.3 → 37.2, MATH 16.1 → 19.8, BBH 45.3 → 43.2(Table 4). weight decay 유무는 800M 100B token에서 그림에만 | Table 1·3·4, Fig.1·2 |
| ⑤ | "the suboptimal performance of models pretrained with AdamW when fine-tuned with Muon, and vice versa"(Muon 사전학습 + Muon SFT GSM8K 68.0, AdamW 사전학습 + Muon SFT 62.1). Muon과 AdamW를 섞어 쓰는 것도 과제로 남깁니다 | §4, Table 6·7, §5 |

### Kimi K2 MuonClip (Moonshot 2025, arXiv:2507.20534)

| 박자 | 내용 | 근거 |
|---|---|---|
| ① | Moonlight의 한계가 아니라 규모를 키우며 새로 관찰한 문제입니다. "training instability due to exploding attention logits, an issue that occurs more frequently with Muon but less with AdamW". 9B 활성 · 53B MoE에서 vanilla Muon의 최대 attention logit이 "quickly exceed a magnitude of 1000"입니다. logit soft-cap은 cap 전 QK 내적 증가를 못 막고, QK-Norm은 MLA에서 Key가 만들어지지 않아 쓸 수 없습니다. Moonlight는 효율 근거로만 인용합니다 | §2.1 |
| ② | logit 크기는 W_qW_kᵀ의 spectral norm이 정하므로, logit을 자르는 대신 update 직후 head별로 W_q, W_k를 다시 스케일해 원인인 weight 성장을 누릅니다. Muon에서 더 잦은 이유는 full-rank update라 특이벡터가 정렬되기 쉽고 "The product W_qW_k⊤ squares the spectral norm"이라는 가설입니다 | §2.1, 부록 E |
| ③ | S^h_max = (1/√d)·max Q^h_i K^h_jᵀ, γ_h = min(1, τ/S^h_max), τ = 100. MLA에서 q_C·k_C에 √γ_h, q_R에 γ_h, 공유 k_R은 그대로. Muon(0.2·√max(n, m), weight decay) 뒤에 적용하며 현재 step의 forward·backward는 바꾸지 않음 | §2.1 Algorithm 1 |
| ④ | 통제 비교(작은 규모): 활성 0.5B · 총 3B MoE에서 vanilla Muon 대 MuonClip(τ = 30)은 "negligible effects on the loss curve"(그림에만), downstream "no statistically significant degradation"(수치 없음). 9B 규모의 QK-Clip 유무 비교는 없습니다. headline: 15.5T token "zero loss spike"(Fig.3), 처음 70k step에 head의 12.7%가 한 번 이상 clip되고 이후 비활성 | 부록 D Fig.12, §2.1 Fig.2·3 |
| ⑤ | optimizer 한계 서술은 없고 부록 E 원인 설명은 "We give our hypothesis below"입니다. clip은 logit이 커진 뒤 weight를 줄이는 사후 처방입니다. 후속 DeepSeek-V4는 query와 KV에 RMSNorm을 두어 QK-Clip 없이 logit 폭발을 막았다고 씁니다 | 부록 E, arXiv:2606.19348 §2.4 |

### DeepSeek-V4 Muon (DeepSeek-AI 2026, arXiv:2606.19348)

| 박자 | 내용 | 근거 |
|---|---|---|
| ① | 원문에 앞 방법의 한계로 든 동기 없음. Muon 채택 이유는 "due to its faster convergence and improved training stability"뿐이고 Jordan 2024와 Liu 2025(Moonlight)를 인용합니다 | §2.4, Abstract |
| ② | NS 계수를 두 단계로 나눠 빠른 계수로 특이값을 1 근처로 모은 뒤("to drive rapid convergence") 정밀 계수로 1에 고정합니다("stabilize the singular values precisely at 1"). logit 폭발은 optimizer 쪽 clip이 아니라 attention 구조(query·KV RMSNorm)로 막습니다 | §2.4 |
| ③ | 10회 NS 중 앞 8회 (3.4445, −4.7750, 2.0315), 뒤 2회 (2, −1.5, 0.5). O = O′·√max(n, m)·γ로 update RMS 0.18, W ← W(1 − ηλ) − ηO, Nesterov, momentum 0.95, weight decay 0.1. AdamW: embedding, prediction head, mHC static bias·gating, 모든 RMSNorm(β = (0.9, 0.95), ε = 1e−20). "we do not employ the QK-Clip technique (Liu et al., 2025)" | §2.4 Algorithm 1, §4.2.2 |
| ④ | 통제 비교 없음. AdamW 대비 ablation, 0.18과 2단계 NS의 ablation이 없습니다. headline: Flash 32T · Pro 33T token 학습 | §4.2 |
| ⑤ | Muon 자체 한계는 적지 않습니다. 학습 중 loss spike가 있었고 "the occurrence of spikes is consistently tied to outliers in the MoE layers", 대응책(Anticipatory Routing, SwiGLU Clamping)은 "their underlying principles remain insufficiently understood"입니다. 0.18을 고른 근거는 원문에 없습니다 | §4.2.3, §6 |

### Tensor Programs V / μTransfer (Yang 2022, arXiv:2203.03466)

| 박자 | 내용 | 근거 |
|---|---|---|
| ① | 표준 파라미터화(SP)에서는 폭이 바뀌면 최적 학습률이 움직여, MLP에서 "the optimal learning rate shifts by roughly an order of magnitude as the width increases from 256 to 8192"입니다. 그런데 "a nontrivial fraction of papers … fixes all HPs when comparing against baselines, which reflects an assumption that the optimal HPs should be stable"입니다(통념). 큰 모델에서 직접 튜닝하면 비용이 큽니다 | §3 Fig.1·3 |
| ② | SP에서는 폭이 커질수록 층마다 update 속도가 어긋나(logit은 폭주, embedding은 거의 안 배움) 최적 HP가 폭에 따라 움직이고, μP는 "all hidden activations update with the same speed in terms of width"이도록 스케일해 무한 폭 극한이 잘 정의되므로 최적 HP가 폭과 무관해집니다 | §5 |
| ③ | Adam 기준(Table 3): init 분산 input·bias 1/fan_in, output 1/fan_in², hidden 1/fan_in. 학습률 input 1, output 1/fan_in, hidden 1/fan_in. attention q·k/d. base width n₀에서 SP와 같아짐. μP로 파라미터화 → 작은 모델에서 튜닝 → HP 복사 | Table 3, 식 (3)·(4), Def.4.1, Alg.1 |
| ④ | 통제 비교(IWSLT14, 총 compute 1x, 25 trial, BLEU 25/50/75/100 백분위): 직접 튜닝 33.62 / 35.00 / 35.35 / 35.45, 0.25x proxy에서 μTransfer 35.27 / 35.33 / 35.45 / 35.53, SP 그대로 옮기면 발산. GPT-3 6.7B: width 256(약 40M) proxy에서 튜닝 비용 7%로 val loss 1.98 대 재실행 2.03, LAMBADA 0-shot 73.5 대 70.8. 단 μP 모델만 FP32로 학습했고 재실행은 실수로 absolute attention을 썼습니다 | Table 4, §7.3 Table 7 |
| ⑤ | "initialization does not transfer well across depth, and depth transfer generally still does not work for post-layernorm Transformers", "the optimal HP still shifts slightly for smaller models", dropout·weight decay 같은 정규화 HP는 "Not µTransferable"입니다. 학습 길이 전이는 Transformer에서 경험적으로만 확인했습니다 | Table 1, §6.1, §11 |

### MiniCPM WSD (Hu 2024, arXiv:2404.06395)

| 박자 | 내용 | 근거 |
|---|---|---|
| ① | cosine은 주기 T가 총 학습 step S와 같아야 최적이라("the lowest loss is always achieved by the Cosine(T) where T = S. Both T < S and T > S are not optimal") 학습 길이를 미리 정해야 하고, 모델 m개 × 데이터 m개 scaling law 측정에 "O(m²)C"가 듭니다(Kaplan·Chinchilla 인용). μP의 한계를 동기로 들지 않습니다 | §4.1 Fig.4, §4.5 |
| ② | cosine이 T = S에서 좋은 이유를 "높은 학습률 구간이 길고 decay가 철저해서"로 보고, 두 구간을 명시적으로 나누면 어느 stable checkpoint에서 decay를 시작해도 cosine 최적에 닿으므로 길이를 미리 정하지 않아도 됩니다 | §4.1~§4.2 |
| ③ | s < W: (s/W)η, W < s < T: η, T < s < S: f(s − T)η(감소 함수). decay는 약 10%, 실제 학습은 exponential annealing. max LR 0.01. 폭 μP + 깊이 스케일링을 함께 씀 | 식 (1), §3.1, §4.3, Table 7 |
| ④ | 통제 비교(0.036B): WSD(40N·60N·80N에서 decay)의 decay 뒤 loss가 "equal to or lower than the Cosine LRS at step T = S"이고, 같은 stable checkpoint에서 decay 길이를 바꾸면 "10% of the total tokens is sufficient … 2.5% … falls short"입니다(그림에만). 부산물로 D_opt/N_opt ≈ 192(Chinchilla 20) | §4.2 Fig.5·6, §4.5 |
| ⑤ | "this paper does not extend to training an LLM to validate the scaling law. The application of WSD LRS on LLMs has not been fully explored", batch와 LR 탐색은 coordinate descent라 "more rigorous methods are welcomed". 후속 Hägele 2024가 constant + cooldown을 cosine과 같은 scaling으로 정리합니다 | §6.3, 부록 A.2, arXiv:2405.18392 |

### Fantastic Pretraining Optimizers (Wen 2025, arXiv:2509.02046)

| 박자 | 내용 | 근거 |
|---|---|---|
| ① | "despite numerous claims that alternative optimizers offer 1.4 to 2× speedup"(Sophia·MARS·Muon 등 2배, SOAP 1.4배, Dion 3배), 원인은 "(i) unequal hyperparameter tuning and (ii) limited or misleading evaluation setups"입니다. 130M에서 GPT-3 recipe의 LR 하나만 바꿔도 약 2배가 나옵니다(그림에만) | Abstract, §2, Fig.1 |
| ② | optimizer마다 최적 HP가 다르므로(예: weight decay Lion 약 0.6, AdamW 약 0.1) optimizer마다 따로 튜닝하고 여러 규모·데이터 비율에서 학습 끝에 비교해야 공정합니다 | Abstract, §1 |
| ③ | Llama 구조 130M/300M/520M/1.2B, Chinchilla 1/2/4/8배 데이터, 11개 optimizer(AdamW 포함). 좌표 하강 튜닝 3단계, 1.2B는 h(N, D) 적합으로 외삽(실제 최적과 3e-3 이내). speedup = D_AdamW / D_opt | §3.1~§3.4, Table 1·2 |
| ④ | 통제 비교: speedup 상한 1.4배(130M, 행렬 계열). 300M·520M에서 약 1.3배, 1.2B에서 NAdamW·Muon·SOAP 모두 약 1.1배이고 하류 성능 개선 없음. scalar 계열은 평균 1.2배 미만이고 Lion·Adam-mini는 최대 5% 느림. 학습 중간 checkpoint에서는 순위가 뒤집힐 수 있습니다(크기별 배수는 그림에만) | §4.1 Fig.3·4·5, Table 5 |
| ⑤ | "we haven't scaled to models larger than 1.2B parameters", 그 위에서도 이득이 줄어드는지 확인하지 못했습니다. Moonlight(1.5B까지 같은 loss에 약 52% FLOPs)와의 차이는 원문이 다루지 않습니다. 본문 안에서 optimizer 수("ten"과 "eleven")와 상한("1.5×"와 "1.4×")이 절마다 다릅니다 | §6, §2, Abstract 대 §1 |

## 3. 계보 화살표와 연결 판정

| 화살표 | 라벨(앞 논문의 ⑤) | 판정 |
|---|---|---|
| (AdaGrad · RMSProp, 선택) ⇢ Adam | RMSProp은 bias correction이 없어 β₂ ≈ 1에서 발산 | 점선 출처 상자 |
| Adam → AdamW | L2가 √v̂로 나뉘어 일반화가 SGD보다 나쁨(Wilson 2017) | PASS. Adam 마지막 장 ⑤에 후속 지적으로 적고 AdamW §1이 받습니다 |
| Adam → Adafactor | 상태 m, v 두 개로 메모리 3배 | PASS. Adafactor §1 |
| (full-matrix AdaGrad · 대각 근사) ⇢ Shampoo | full 전처리기는 m²n² 메모리, 대각은 상관 무시 | 점선 출처 상자. Shampoo §1.1~§1.2 |
| Shampoo → SOAP | hyper-parameter·연산 overhead, 고유분해를 줄이면 성능 저하 | PASS. SOAP Abstract |
| Shampoo · Adam → Old Optimizer New Norm | convex·근사 2차 이론에 기댄 설계, 노름 선택이 암묵적 | PASS(약함). Anthology는 Adam·Shampoo를 대상으로 설계 근거를 문제로 듭니다. Shampoo ⑤의 "수렴 보장은 convex뿐"과 이어집니다 |
| Shampoo → Muon | 역 4제곱근의 wall-clock·FLOP 비용, float32 필요 | PASS. Muon 블로그 Shampoo 절 |
| Old Optimizer New Norm → Muon | 채택(spectral norm steepest descent = UVᵀ, NS 반복) | 판정 제외 |
| Muon → Moonlight | 20B+ · 1T+ token 규모에서 되는지 모름 | PASS. Moonlight Abstract·§1 |
| Moonlight → Kimi K2 | 채택(update RMS 맞춤 + weight decay) | 판정 제외. K2의 ①은 점선 출처 "규모 확대에서 새로 관찰: 9B 활성 MoE에서 max logit > 1000" |
| Moonlight → DeepSeek-V4 | 채택(update RMS 맞춤, 0.18) | 판정 제외. V4 노드에 "원문에 동기 없음" |
| Kimi K2 ⇢ DeepSeek-V4 | 그리지 않음 | V4는 QK-Clip을 쓰지 않는다고만 쓰고 그 출처를 Moonlight로 잘못 인용합니다. V4 장 화면에 적습니다 |
| (관행: 기준선과 같은 HP 고정) ⇢ μP | 통념: 최적 HP는 폭에 무관 | 점선 "통념". TP5 §3 |
| (cosine은 T = S일 때만 최적, 외부) ⇢ WSD | 학습 길이를 미리 정해야 함 | 점선 출처 상자. μP → WSD는 "채택(μP 탐색)" |
| SOAP · Muon → Fantastic | 작은 규모에서만 확인한 1.4~2배 주장 | PASS. Fantastic §2가 두 주장을 듭니다. SOAP ⑤ "small scale", Muon ⑤ "Will Muon scale"과 이어집니다 |

PASS 8개(약한 통과 1개 포함), 점선 출처 5개, 판정 제외 4개입니다.

## 4. 통념 장 후보

| 순위 | 논문 | 통념 → 이 논문 | 원문 명시 | 단독 장 판단 |
|---|---|---|---|---|
| 1 | AdamW | 통념: L2 정규화와 weight decay는 같다 → Adam에서는 다르고, decay를 분리하면 test error 상대 15% 개선(CIFAR-10, ImageNet32) | 명시. Abstract "L2 regularization and weight decay regularization are equivalent for standard stochastic gradient descent … but as we demonstrate this is not the case for adaptive gradient algorithms", §2 "L2 regularization is very frequently referred to as weight decay, including in popular deep learning libraries" | 단독 장. (α, λ) 격자의 대각선 대 축 정렬을 그림으로 |
| 2 | Fantastic | 통념: 대안 optimizer는 AdamW보다 1.4~2배 빠르다 → 같은 튜닝이면 상한 1.4배, 1.2B에서 약 1.1배 | 명시. "Many reported speedups of 2× simply reflect a weak baseline"(§1), "no method achieves 2× step-wise acceleration claimed in previous literature"(§4.1) | 단독 장. 1.2B 위 미확인과 Moonlight의 52% FLOPs와의 긴장을 ⑤로 같은 장에 |
| 3 | μP | 통념: 기준선과 같은 HP로 비교해도 공정하다(최적 HP는 폭에 무관) → SP에서 최적 LR이 폭 256 → 8192에 약 10배 이동 | 명시. §3 "reflects an assumption that the optimal HPs should be stable" | μP 첫 장 제목을 통념 형식으로 |
| 4 | Old Optimizer New Norm | 통념: Adam·Shampoo는 근사 2차 방법이다 → EMA를 끄면 노름별 steepest descent(1차) | 명시. Abstract "argue that each method can instead be understood as a squarely first-order method without convexity assumptions" | 제목을 통념 형식으로. 실험이 없어 "통제 비교 없음" |
| 참고 | SOAP | 고유분해를 덜 자주 하면 된다 → 성능 저하 | 명시(Abstract)지만 Shampoo의 실무 한계 서술 | SOAP 첫 장 ①에 |
| 참고 | Muon 블로그 | "a graveyard of dead optimizers that claimed to beat AdamW … bad baselines" | 명시. 다만 Muon 자신의 주장을 뒷받침하는 문장 | Fantastic 장과 이어 한 줄 |

나머지(Adam, Adafactor, Shampoo, Moonlight, K2, V4, WSD)는 원문이 뒤집는 통념 문장을 세우지 않습니다. Shampoo의 "Surprisingly … runtime per step is comparable to that of simple methods"는 앞 표의 step 속도 근거가 약해 쓰지 않습니다.

## 5. 장 구성안

추천은 B안(46장)입니다. A안은 최소 baseline입니다.

- A안(40장): Adafactor·Shampoo·μP를 2장씩, Old Optimizer New Norm을 Muon 첫 장에 합치고(1장), Fantastic을 1장으로 둡니다. 대가로 Adafactor의 factorization 유도와 Shampoo의 Kronecker 그림이 한 장에 몰리고, Anthology의 단위 구 그림(sign · UVᵀ)이 Muon 장 안으로 들어가 직교화 갈래의 이론 출발점이 독립 노드에서 빠집니다.
- B안(46장): 핵심 13편을 모두 다섯 박자로 씁니다. 통념 단독 장은 AdamW와 Fantastic 두 장이고, μP와 Anthology는 장 제목을 통념 형식으로 씁니다.

| 묶음 | 장 | 내용 |
|---|---|---|
| 표지 · 결론 · 동기 · 계보도 · 통일 표기 | 6 | 동기 1: optimizer가 정하는 것(방향, 크기, 들고 다닐 상태). 동기 2: 상태 메모리와 같은 loss에 드는 FLOPs(예: 파라미터당 byte, AdamW m·v 대 Muon m, Moonlight 52%). 통일 표기: W ∈ ℝ^{m×n}, G, M, ΔW = −η·P(M)에서 P가 원소별 정규화 · Kronecker 전처리 · 직교화 중 무엇인가 |
| Adam | 3 | ①②(RMSProp bias 발산, trust region) → bias correction 유도 → ④⑤(VAE ablation 그림, 통제 비교 조건, 후속 지적 L2 · 메모리) |
| AdamW | 3 | ①②(L2가 √v̂로 나뉨) → 두 갱신식의 decay 경로 → 통념 장(L2 = weight decay → 상대 15%, 격자 대각선 대 축 정렬) + ⑤ |
| Adafactor | 3 | ①②(메모리 3배, β₁ = 0 불안정) → 행·열 합 rank-1 유도 → ④⑤(Table 2 ablation, 상대 step 효과 불명) |
| Shampoo | 3 | ①②(full-matrix m²n²) → Kronecker 인자 유도와 특이값 평탄화 → ④⑤(통제 비교 없음, step 속도, 20~100 step마다 역근) |
| SOAP | 2 | ①②(고유분해 빈도 딜레마, Claim 1) + 회전 → Adam → 역회전 → ④⑤(AdamW 대비 40%·35%, 작은 규모) |
| Old Optimizer New Norm | 2 | 통념 제목(근사 2차 → 노름별 steepest descent) + 단위 구 그림(L2 · ∞ · spectral) → ④⑤(통제 비교 없음, EMA 역할 미해결) |
| Muon | 3 | ①②(update가 거의 low-rank, Shampoo 비용) → NS 다항식과 특이값 수렴 → ④⑤(1.35배 · 10 대 13.3시간, 규모 미확인) |
| Moonlight | 3 | ①②(weight RMS 증가, Lemma 1) → 0.2·√max(A, B) 유도 → ④⑤(Table 1, 52% FLOPs, Table 4, AdamW ↔ Muon SFT 불일치) |
| Kimi K2 MuonClip | 3 | ①②(max logit > 1000, soft-cap · QK-Norm 불가) → head별 γ와 MLA 스케일 위치 → ④⑤(0.5B/3B 통제 비교, 15.5T zero spike, 사후 처방) |
| DeepSeek-V4 | 2 | ①②(원문에 동기 없음, 2단계 NS) + 모듈별 Muon/AdamW 지도 → ④⑤(통제 비교 없음, QK-Clip 대신 RMSNorm, MoE outlier spike) |
| μP | 3 | 통념 제목 ①②(SP 최적 LR 10배 이동) → Table 3 스케일 규칙 → ④⑤(IWSLT 35.33 대 35.00, GPT-3 6.7B 7%, 깊이 전이 불가) |
| WSD | 2 | ①②(cosine T = S) + 두 스케줄 곡선 → ④⑤(decay 10% 충분 · 2.5% 부족, LLM 미검증) |
| Fantastic | 2 | ①②(튜닝 불균등) + 3단계 튜닝 → 통념 장(2배 주장 → 1.4배 상한 · 1.2B 1.1배) + ⑤ |
| 정리 | 6 | 요약표 2장(원소별 · 행렬 / 직교화 · 스케일링), 비용 격자 1장(상태 수, 추가 FLOP, 통신), 2026 채택 현황 1장(DeepSeek-V4, Kimi K2/K3, GLM-4.5/5 Muon, 스케줄 WSD 대 cosine), 한계와 다음 계보 1장, 마무리 1장 |
| 합계 | 46 | |

## 6. 조사 파일 정정 후보

`../../research/13-optimizer.md`에서 원문과 다르거나 단서가 빠진 곳입니다. 승인과 함께 조사 파일을 고칩니다.

1. 계보도·표 11: Muon 블로그 게시일은 2024-12-08입니다(NanoGPT speedrun 기록은 2024-10-15). "1.35배"는 NanoGPT speedrun(FineWeb val loss 3.28) 수치입니다.
2. 표 12: Moonlight의 NS 반복은 N = 5입니다(10회 반복과 계수 교체는 DeepSeek-V4). "약 2배 효율"은 같은 loss에 "about 52% training FLOPs"(399M~1.5B scaling law)입니다.
3. 표 13: QK-Clip은 τ = 100, MLA에서 q_C·k_C에 √γ_h, q_R에 γ_h, 공유 k_R은 그대로 둡니다. 통제 비교는 활성 0.5B · 총 3B에서만(τ = 30) 있고 9B 규모 유무 비교는 없습니다.
4. 표 14: DeepSeek-V4는 query와 KV에 RMSNorm을 두어 QK-Clip이 필요 없다고 쓰고, QK-Clip을 "Liu et al., 2025"(Moonlight)로 인용합니다(K2는 별도 "Bai et al., 2025a"). AdamW 대상에는 mHC static bias·gating도 들어갑니다(§2.4, §4.2.2 목록에는 없음). 0.18 근거와 Muon 채택 ablation은 원문에 없습니다.
5. 표 3: Adafactor 본문 §4.1의 "BLEU 23.6 vs 23.4"는 Table 2(25.6 / 25.4)와 어긋납니다. T5·PaLM 채택은 이번에도 확인하지 않았습니다.
6. 표 28: optimizer 수는 Abstract "ten", 본문·결론 "eleven"(AdamW 포함)입니다. speedup 상한은 1.4배(Phase II 요약은 1.5배)이고, 1.2B에서 NAdamW·Muon·SOAP 모두 약 1.1배입니다(크기별 배수는 그림에만). 5절의 "수치 재확인 필요"를 이 값으로 닫습니다.
7. 표 23: GPT-3 6.7B μTransfer는 width 256(약 40M) proxy, 튜닝 비용 7%이고 μP 모델만 FP32 학습이라는 교란 요인이 있습니다. vault 노트 `Training/Methods/Optimization/Kernel-and-Limit-Regimes/NTK/Tensor-Programs-5.md`의 "IWSLT 비교는 불공정(12배 샘플)" 평가는 원문 Table 4가 총 compute 1x로 맞춘 설계라 원문과 맞지 않습니다(vault 노트는 이 작업 범위 밖이라 고치지 않음).
8. 표 24: MiniCPM은 decay 10%면 충분하고 2.5%는 부족하다고 쓰며 실제 학습은 exponential annealing입니다. μP(폭) + 깊이 스케일링을 함께 씁니다.
9. 표 8: Shampoo 원문에는 수렴 수치 표가 없고(그림에만) 표는 step 속도뿐입니다. 역근은 20~100 step마다 다시 계산합니다. SOAP이 AlgoPerf에서 Shampoo가 wall-clock 28%를 줄였다고 인용합니다.
10. 표 9: SOAP 결과는 360m·660m, AdamW 대비 반복 40% 이상·wall-clock 35% 이상, Shampoo 대비 약 20%입니다.
11. 표 10: Old Optimizer New Norm에는 실험이 없습니다(명제와 증명). Muon 유도 근거는 Prop.5입니다.
12. 표 2: AdamW 원문 식에서 λ에는 schedule 배수 η_t만 곱하고 α는 곱하지 않습니다. 원문 수치 결과는 "15% relative improvement in test error"이고 절대값은 그림에만 있습니다.
13. 4.2절 Kimi K3 Per-Head Muon: Q·K·V projection의 momentum을 head 차원으로 나눠 head별로 NS를 적용합니다. 식과 ablation은 원문에 없고 K2 weight clipping과 함께 씁니다(5절 셋째 항목을 이 내용으로 닫습니다).
