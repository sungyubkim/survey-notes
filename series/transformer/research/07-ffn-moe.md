# 07 · FFN·MoE 계보 조사

조사일: 2026-12-18. 범위는 Original Transformer(2017)의 FFN부터 2026년 12월까지 FFN 활성화, MoE 라우팅·균형, expert 입도, 조건부 메모리입니다. MoE 시스템(EP, DeepEP, grouped GEMM)은 Parallelism 계보가 맡으며, 이 문서에서는 연결 지점만 적습니다.

## 1. 계보 요약

Transformer의 FFN은 token마다 독립적으로 계산하는 2층 MLP이고, 파라미터의 약 2/3를 차지합니다. 이 계보는 두 질문에 답해 왔습니다. 첫째 질문은 "FFN 한 층의 비선형을 어떻게 만들 것인가"이며, ReLU에서 GELU를 거쳐 GLU 계열(SwiGLU)로 정착한 뒤 2026년에는 학습 안정성을 위한 clamp·soft-cap 변형(Kimi K3의 SiTU-GLU)까지 이어졌습니다. 둘째 질문은 "token당 연산량은 고정하고 파라미터만 늘릴 수 있는가"이며, Sparsely-Gated MoE가 연 이 갈래는 다시 세 축으로 갈라집니다. 폭 축은 coarse expert(Switch, Mixtral)에서 fine-grained + shared expert(DeepSeekMoE)를 거쳐 latent 폭 expert(LatentMoE)로 갔고, 균형 축은 aux loss(GShard, Switch)와 z-loss(ST-MoE)에서 aux-loss-free bias(DeepSeek-V3), Quantile Balancing(Kimi K3)으로 갔으며, 라우팅 축에서는 학습 router 대신 token ID 해시로 expert를 고르는 Hash routing이 DeepSeek-V4 앞 3층에서 되살아났습니다. 2026년에는 "FFN을 골라 실행"하는 대신 "n-gram으로 embedding 표를 조회"하는 조건부 메모리(Engram, n-gram embedding)가 MoE와 파라미터 예산을 나누는 네 번째 축으로 프런티어 모델(DeepSeek-V4.1-Flash, Qwen3.8-Flash-Next, LongCat-Flash-Lite)에 들어갔습니다.

## 2. 계보도

```
Transformer FFN (2017, ReLU, d_ff = 4d)
├── [활성화 축]
│   ├── GELU (2016) ─ BERT·GPT-2 채택
│   ├── Swish/SiLU (2017)
│   └── GLU Variants / SwiGLU (2020) ─ PaLM·LLaMA 이후 사실상 표준
│        ├── Squared ReLU (Primer 2021) ─ 선택
│        └── 안정화 변형: clamped SwiGLU (gpt-oss, DeepSeek-V4.1), SiTU-GLU (Kimi K3, 2026)
│
└── [희소 축] Sparsely-Gated MoE (Shazeer 2017, LSTM 사이, noisy top-k + 균형 loss)
     ├── GShard (2020): Transformer FFN 자리에 top-2, capacity, aux loss
     │    └── Switch (2021): top-1, aux loss 표준식 α·E·Σ f·P
     │         └── ST-MoE (2022): router z-loss, 안정화·fine-tuning 처방
     ├── [라우팅 대안]
     │    ├── BASE Layers (2021): 선형 할당 문제로 균형 강제 ──┐
     │    ├── Hash Layers (2021): token ID 해시, 학습 router 없음 ─┼─► DeepSeek-V4 앞 3층 Hash routing (2026)
     │    └── Expert Choice (2022): expert가 token 선택 (causal 위반으로 LLM 주류에서 배제)
     ├── [폭 축]
     │    ├── Mixtral (2024): coarse, 8 expert top-2 (오픈 모델 기준점)
     │    ├── DeepSeekMoE (2024): fine-grained 분할 + shared expert 분리
     │    │    ├── DeepSeek-V2/V3, Qwen3/3.5/3.8, Kimi K2, GLM-4.5/5, MiMo, gpt-oss(무 shared) ...
     │    │    └── LongCat-Flash (2025): zero-computation expert (가변 연산) ─ 선택
     │    └── LatentMoE (2026, NVIDIA): routed 경로를 ℓ < H 폭으로 압축
     │         └── Kimi K3 Stable LatentMoE (2026): RMSNorm + SiTU-GLU + QB, 896 expert top-16
     ├── [균형 축]
     │    aux loss (GShard/Switch) ─► z-loss (ST-MoE)
     │    ├── Global-batch balancing (Qwen 2025) ─ 선택
     │    └── Loss-Free Balancing (2024) ─► DeepSeek-V3 (sigmoid gate + bias + 미소 seq-aux)
     │         └── Quantile Balancing (Su 2026, Kimi K3 운영) ─► Exact QB (2026-09) ─ 선택
     ├── [scaling law]
     │    Unified Routed LM (2022) ─► Fine-grained MoE scaling law (2024, granularity G)
     │    └── Ling efficiency leverage (2025), Joint MoE (2025), top-k·sparsity (2025~2026) ─ 선택
     └── [조건부 메모리] (FFN 선택 실행 → embedding 조회)
          Product-Key Memory (2019) ─► PEER (2024) / Memory Layers·UltraMem (2024~25) ─ 선택
          Engram (DeepSeek 2026-01) ─► DeepSeek-V4.1-Flash (196B Engram, 2026-09)
          Scaling Embeddings > Scaling Experts (LongCat 2026-01) ─► Qwen3.8-Flash-Next (51B n-gram embedding, 2026-08)
```

## 3. 논문 표

필수/선택 판정은 과제의 선정 기준 (1) 새 갈래의 원조, (2) 프런티어 오픈 모델·주류 프레임워크 채택, (3) 이후 방법의 공통 표기·알고리즘 정립을 따랐습니다. 채택 근거 열의 "vault"는 이 vault의 해당 노트를 뜻합니다.

### 3.1 FFN 활성화

| 순서 | 논문 | contribution (앞 방법 대비 변경) | 시각화 아이디어 | 채택 근거 | vault 노트 | 필수/선택 |
|---|---|---|---|---|---|---|
| F0 | Attention Is All You Need (2017, arXiv:1706.03762) | 출발점. FFN(x) = ReLU(xW₁)W₂, d_ff = 4d를 token별 독립 MLP로 정의 | `[T, d] → [T, 4d] → [T, d]` shape 다이어그램, 블록 파라미터 중 FFN 비중(8d² vs attention 4d²) 막대 | 모든 후속 모델의 기준 | `Models/Google/Attention-Is-All-You-Need.md` | 필수 |
| F1 | GELU (2016, arXiv:1606.08415) | ReLU의 하드 0 절단을 x·Φ(x)의 확률적 게이팅으로 바꿈 | ReLU·GELU·SiLU 곡선과 도함수를 한 축에 겹쳐 그림 | BERT, GPT-2/3 채택(각 논문 기재, 본 조사에서 원문 재확인 안 함) | `Architectures/FFN/GELU.md` | 필수 |
| F2 | Swish / SiLU (2017, arXiv:1710.05941) | 탐색으로 x·σ(βx)를 찾음. SwiGLU의 게이트 함수 | F1 그림에 곡선 하나 추가(별도 슬라이드 불필요) | SwiGLU를 통해 간접 채택 | `Architectures/FFN/Swish.md` | 선택 |
| F3 | GLU Variants Improve Transformer (2020, arXiv:2002.05202) | 2-행렬 FFN을 3-행렬 게이트 FFN (SiLU(xW_g) ⊙ xW_u)W_d로 바꿈. 파라미터를 맞추려 d_ff를 2/3로 줄임 | 2-행렬 vs 3-행렬 블록도, d_ff = 4d vs 8d/3의 파라미터 등식 | PaLM, LLaMA 1~3, DeepSeek, Qwen, Kimi, Mixtral expert 모두 SwiGLU(vault 각 모델 노트) | `Architectures/FFN/GLU-Variants-Improve-Transformer.md` | 필수 |
| F4 | Primer (2021, arXiv:2109.08668) | ReLU²(squared ReLU) 활성화를 탐색으로 찾음 | F1 곡선 그림에 ReLU² 추가 | Nemotron-H 계열 채택으로 기억함(미확인) | 없음 | 선택 |
| F5 | 안정화 변형: SiTU-GLU (Kimi K3, 2026, arXiv:2607.24653) 및 clamped SwiGLU | SwiGLU 두 갈래에 tanh soft-cap(β₁=4, β₂=25)을 걸어 출력 ‖·‖∞ ≤ 100으로 묶음 | SwiGLU vs SiTU-GLU 출력 곡면(2D heatmap)과 상한선 표시 | Kimi K3(vault). DeepSeek-V4.1-Flash는 SwiGLU를 임계 10으로 clamp(vault `DeepSeek-V4.1-Flash.md`). gpt-oss의 clamp는 미확인 | `Models/Moonshot/Kimi-K3-Open-Frontier-Intelligence.md` | 필수(K3 행과 한 슬라이드로 합침) |

### 3.2 MoE 원조·라우팅·균형

| 순서 | 논문 | contribution (앞 방법 대비 변경) | 시각화 아이디어 | 채택 근거 | vault 노트 | 필수/선택 |
|---|---|---|---|---|---|---|
| M1 | Outrageously Large NNs: Sparsely-Gated MoE (Shazeer 2017, arXiv:1701.06538) | dense 층을 "router + noisy top-k + 수천 expert"로 바꿔 파라미터와 token당 FLOPs를 분리. importance/load loss 도입 | 총 파라미터(E에 선형) vs token당 FLOPs(k에만 비례) 두 곡선. router softmax → top-k → 가중합 데이터 경로 | 계보 원조 | `Architectures/MoE/MoE.md` | 필수 |
| M2 | GShard (2020, arXiv:2006.16668) | MoE를 Transformer FFN 자리로 옮기고 top-2, expert capacity, 미분 가능한 aux loss(c_e/S · m_e) 정립 | capacity factor로 token이 drop되는 그림(expert별 막대 + capacity 선), 격층 MoE 배치 | Megatron aux loss의 원형(미확인) | `Infrastructure/Parallelism/Tensor-Parallelism/GShard.md` | 필수 |
| M3 | Switch Transformers (2021, arXiv:2101.03961) | top-1로 단순화하고 aux loss를 L = α·E·Σ f_i·P_i 표준식으로 정리 | f(실제 비율)와 P(평균 확률) 두 벡터의 내적이 균등에서 최소가 됨을 막대 그림으로 | Megatron `switch_load_balancing_loss_func`(미확인), α=0.01 관행 | `Architectures/MoE/Switch-Transformers.md` | 필수 |
| M4 | BASE Layers (2021, arXiv:2103.16716) | aux loss 대신 선형 할당 문제를 풀어 균형을 강제 | token×expert 할당 행렬에 행합=1, 열합=q 제약 표시(QB 슬라이드의 복선) | 프런티어 채택 미확인. QB의 LP 관점과 같은 문제 정식화 | 없음 | 선택 |
| M5 | Hash Layers (Roller 2021, arXiv:2106.04426) | 학습 router를 token ID 해시 함수로 대체. 균형은 해시가 보장 | `tid2eid[vocab, k]` 조회 표 → expert 화살표. 학습 router와 나란히 | DeepSeek-V4가 앞 3개 MoE 층에 Hash routing을 쓰며 이 논문을 인용(arXiv:2606.19348, HF Transformers `deepseek_v4` 문서의 `num_hash_layers` 기본값 3) | 없음 | 필수 |
| M6 | ST-MoE (2022, arXiv:2202.08906) | router z-loss β·mean(logsumexp(logits)²)로 logit 폭주를 막고 안정·fine-tuning 처방 정리 | logit 크기 분포의 시간 변화(z-loss 유무 비교), softmax 포화 그림 | Megatron `moe_z_loss`(미확인), OLMoE 사용(vault `Models/AI2/OLMoE.md`, 본 조사에서 원문 재확인 안 함) | 없음 | 필수 |
| M7 | Expert Choice Routing (2022, arXiv:2202.09368) | token이 expert를 고르는 대신 expert가 정원만큼 token을 고름 | token-choice vs expert-choice 행렬의 행/열 top-k 비교 | DeepSeek이 causal 누설로 배제(미확인). 디코더 LLM 채택 없음 | 없음 | 선택(반례로 한 장) |
| M8 | Mixtral of Experts (2024, arXiv:2401.04088) | 오픈 가중치 coarse MoE 기준점: 8 expert, top-2, SwiGLU expert | 47B 총 / 13B 활성 막대, top-2 경로 그림 | Mistral 공개 모델 자체 | `Models/Mistral/Mixtral-of-Experts.md` | 필수 |
| M9 | DeepSeekMoE (2024, arXiv:2401.06066) | expert를 중간 차원으로 m개 분할(fine-grained)해 조합 수를 늘리고, 공통 지식을 담는 shared expert를 분리 | 같은 FLOPs에서 N=16 top-2 vs 64 top-8의 조합 수 C(N,k) 비교, shared 경로를 병렬로 그린 블록도 | DeepSeek-V2/V3/V4, Kimi K2(384 routed + 1 shared), Qwen3.5/3.8(512, k=10 + 1 shared), GLM-4.5(160 + 1) (미확인) | 없음(관련: `Models/DeepSeek/DeepSeek-V2.md`) | 필수 |
| M10 | Loss-Free Balancing (2024, arXiv:2408.15664) | aux loss gradient를 없애고 expert별 bias b를 top-k 선택에만 더함. b ← b + γ·sign(ℓ̄ − ℓ) | bias가 정렬만 바꾸고 가중치에는 안 들어가는 두 갈래 그림, step별 MaxVio 곡선 | DeepSeek-V3/V4, GLM-4.5(sigmoid + loss-free bias) (미확인) | `Architectures/MoE/Loss-Free-Balancing.md` | 필수 |
| M11 | DeepSeek-V3 (2024, arXiv:2412.19437) | DeepSeekMoE에 sigmoid 점수, aux-free bias, 미소 sequence-wise aux, node-limited(group) top-k를 묶어 프런티어 표준 처방을 만듦 | 256 routed + 1 shared, k=8 블록도. group_topk=4로 node를 먼저 고르는 2단 선택 그림 | V3 계열 이후 Kimi K2, GLM-4.5가 같은 형태(미확인) | `Models/DeepSeek/DeepSeek-V3.md` | 필수 |
| M12 | Quantile Balancing (Su Jianlin 2026, 블로그. URL 미확인) | aux-free의 고정 step γ를 없애고, 배정 LP의 dual에서 각 expert bias를 margin s − α의 (1 − k/n) 분위수로 직접 구함 | token×expert score 행렬, 행마다 (k+1)번째 값 α_i, 열마다 분위수 문턱 β_j를 그은 그림. γ 고정 bias의 진동 vs QB의 수렴 곡선 | Kimi K3가 896 expert에서 운영(vault Kimi K3 노트) | 없음(설명은 Kimi K3 노트 §2.3) | 필수(K3 행과 함께) |
| M13 | DeepSeek-V4 (2026, arXiv:2606.19348) | 앞 3개 MoE 층을 Hash routing으로 바꾸고, 점수 함수를 Sqrt(Softplus)로 바꾸며, node-limited routing을 제거. expert 폭 2048 → 3072, k 8 → 6 | V3 vs V4 MoE 설정 나란히 비교 표, 층 깊이별로 "Hash / learned" 색칠한 띠 | DeepSeek-V4-Pro(384 routed, k=6), V4-Flash(256, k=6) (vault) | `Models/DeepSeek/DeepSeek-V4.md` | 필수 |

### 3.3 폭 축 후속: LatentMoE

| 순서 | 논문 | contribution (앞 방법 대비 변경) | 시각화 아이디어 | 채택 근거 | vault 노트 | 필수/선택 |
|---|---|---|---|---|---|---|
| L1 | LatentMoE (Elango et al. 2026, arXiv:2601.18089) | routed 경로만 hidden H를 ℓ < H로 down-proj한 뒤 dispatch·계산·combine하고 up-proj로 복귀. 절감한 통신·가중치 바이트를 E, k를 α = H/ℓ 배 키우는 데 씀 | 통신량 ∝ T·k·H가 M_e와 무관함을 보이는 식 그림, full-width vs latent 블록도(shared는 full width 유지), 같은 바이트에서 조합 공간 비교 | NVIDIA Nemotron 3 계열, Kimi K3(미확인) | `Architectures/MoE/LatentMoE-Toward-Optimal-Accuracy-per-FLOP-and-Parameter-in-Mixture-of-Experts.md` | 필수 |
| L2 | Kimi K3 Tech Report (2026, arXiv:2607.24653) | Stable LatentMoE: 가중합 뒤 RMSNorm, SiTU-GLU, QB를 묶어 2.8T·896 expert·k=16·ℓ=3584에서 안정 학습 | K2(384, k=8, 전폭) → K3(896, k=16, ℓ=H/2) 변화 표, routed 경로에 Norm 위치 표시 | Kimi K3 자체(vault) | `Models/Moonshot/Kimi-K3-Open-Frontier-Intelligence.md` | 필수 |
| L3 | LongCat-Flash (2025, arXiv:2509.01322) | zero-computation(항등) expert를 섞어 token마다 활성 연산량을 가변으로 만듦 | token별 활성 파라미터 히스토그램(평균 27B, 범위 표시) | LongCat-Flash 계열(vault `Models/LongCat/Introducing-LongCat-Flash-Thinking-A-Technical-Report.md`가 언급). 타 모델 채택 미확인 | 없음(LongCat-Flash 본 보고서 노트 없음) | 선택 |

### 3.4 scaling law (expert 수·top-k·granularity)

포함 판단: 포함합니다. DeepSeekMoE 이후 "expert를 몇 개로 쪼개고 몇 개를 켜는가"가 모든 프런티어 설정 표의 핵심 열이고, 이를 고르는 근거가 scaling law이기 때문입니다. 다만 deck에서는 대표 1편(필수)과 나머지 요약 1장으로 압축하기를 권합니다.

| 순서 | 논문 | contribution | 시각화 아이디어 | 채택 근거 | vault 노트 | 필수/선택 |
|---|---|---|---|---|---|---|
| S1 | Unified Scaling Laws for Routed LMs (2022, arXiv:2202.01169) | expert 수 E를 scaling law 변수로 처음 넣음 | loss vs E 로그 곡선 | 직접 채택 미확인 | 없음 | 선택 |
| S2 | Scaling Laws for Fine-Grained MoE (Krajewski 2024, arXiv:2402.07871) | granularity G를 정의하고 compute-optimal G가 1보다 큼을 보임. 이후 논문의 공통 표기 | G=1/4/16에서 FLOPs 대비 loss 곡선, expert 자르기 그림 | DeepSeekMoE 이후 fine-grained 설정의 이론 근거로 널리 인용(특정 모델 보고서의 직접 인용은 미확인) | `Analysis/Scaling-Laws/Scaling-Laws-for-Fine-Grained-Mixture-of-Experts.md` | 필수 |
| S3 | Ling: Scaling Laws for Efficient MoE (2025, arXiv:2507.17702) | efficiency leverage(EL)가 활성 비율과 compute의 거듭제곱 법칙을 따르고 granularity는 최적 구간을 가짐 | 활성 비율(k/E) vs EL 곡선, granularity 최적 구간 음영 | Ling 2.0(Ant) 설계 근거로 제시(본 조사에서 원문 재확인 안 함) | `Analysis/Scaling-Laws/Scaling-Laws-for-Efficient-Mixture-of-Experts-Language-Models.md` | 선택 |
| S4 | Joint MoE Scaling Laws (2025, arXiv:2502.05172) | 메모리 제약까지 넣어 MoE가 dense보다 메모리 효율적일 수 있음을 보임 | 고정 메모리에서 E별 loss | 채택 미확인 | `Analysis/Scaling-Laws/Joint-MoE-Scaling-Laws-Mixture-of-Experts-Can-Be-Memory-Efficient.md` | 선택 |
| S5 | Optimal Sparsity of MoE for Reasoning (2025, arXiv:2508.18672) | 활성 파라미터 고정 시 k 변화의 loss 영향은 작지만 같은 loss에서 큰 k가 downstream에 유리 | 같은 loss의 k별 downstream 막대 | ICLR 2026(검색 결과 기재). 채택 미확인 | `Analysis/Scaling-Laws/Optimal-Sparsity-of-Mixture-of-Experts-Language-Models-for-Reasoning-Tasks.md` | 선택 |
| S6 | Towards a Comprehensive Scaling Law of MoE (2025, arXiv:2509.23678) | 여러 MoE 변수를 한 법칙으로 묶음 | 변수별 민감도 막대 | 채택 미확인 | `Analysis/Scaling-Laws/Towards-a-Comprehensive-Scaling-Law-of-Mixture-of-Experts.md` | 선택 |

### 3.5 조건부 메모리

| 순서 | 논문 | contribution (앞 방법 대비 변경) | 시각화 아이디어 | 채택 근거 | vault 노트 | 필수/선택 |
|---|---|---|---|---|---|---|
| C0 | Large Memory Layers with Product Keys (2019, arXiv:1907.05242) | FFN 자리에 product-key로 조회하는 거대 key-value 메모리 | √N × √N 두 sub-key 표로 N개 슬롯을 조회하는 그림 | 메모리 층 갈래의 원조. 프런티어 채택 미확인 | 없음 | 선택 |
| C1 | PEER: Mixture of A Million Experts (2024, arXiv:2407.04153) | product-key로 100만 개의 단일 뉴런 expert를 조회 | expert 크기→1, 개수→10⁶의 극한 그림 | 채택 미확인 | `Architectures/MoE/Mixture-of-A-Million-Experts.md` | 선택 |
| C2 | UltraMem / UltraMemV2 (ByteDance 2024~2025, arXiv:2411.12364 / 2508.18756) | 메모리 층을 MoE와 견줄 수준으로 확장 | 같은 활성 파라미터에서 MoE vs 메모리 층 비교 | ByteDance 내부 사용 여부 미확인 | `Infrastructure/Parallelism/Data-Parallelism/UltraMemV2.md`(UltraMemV2. 분류 위치가 Infrastructure임) | 선택 |
| C3 | Engram: Conditional Memory via Scalable Lookup (DeepSeek 2026-01, arXiv:2601.07372) | 직전 N-gram을 해시해 embedding 표를 O(1) 조회한 뒤 hidden과 게이트로 융합. sparse 파라미터를 MoE와 Engram에 나누면 loss가 U자(약 75~80% MoE)임을 보임 | (a) token 2·3-gram → 다중 해시 head → 표 조회 → 게이트 융합 데이터 경로, (b) MoE 비율 ρ vs loss U자 곡선, (c) "FFN 선택 실행 vs 표 조회" FLOPs 비교 | DeepSeek-V4.1-Flash가 196B Engram을 층 1·14에 배치(vault `DeepSeek-V4.1-Flash.md`) | `Models/DeepSeek/Engram.md` | 필수 |
| C4 | Scaling Embeddings Outperforms Scaling Experts (LongCat 2026-01, arXiv:2601.21204) | 해시 n-gram embedding에 파라미터를 주는 편이 expert를 늘리는 것보다 Pareto 우위인 구간을 규명 | 총 파라미터 고정, embedding 비율 vs loss. LongCat-Flash-Lite 68.5B 중 31.4B가 n-gram embedding인 파이 차트 | LongCat-Flash-Lite(vault). Qwen3.8-Flash-Next의 "단일 n-gram embedding 층" 구조와 같은 갈래(직접 인용 관계는 미확인) | `Architectures/MoE/Scaling-Embeddings-Outperforms-Scaling-Experts-in-Language-Models.md` | 필수 |
| C5 | DeepSeek-V4.1-Flash (2026-09, arXiv:2609.19969) | Engram을 프로덕션 규모(196B, 2/3/4-gram, 차수당 해시 head 8개)로 넣고 표를 host 메모리에서 RDMA prefetch | 552B backbone + 196B Engram 파라미터 분할 막대, prefetch와 첫 블록 연산 overlap 타임라인 | DeepSeek 공식 모델(vault) | `Models/DeepSeek/DeepSeek-V4.1-Flash.md` | 선택(C3 슬라이드에 채택 사례로 합침) |
| C6 | On the Design of Qwen3.8-Next Architecture (2026-08, arXiv:2608.30320) | Qwen3.8-Flash-Next(125B/6B)에 51B n-gram embedding 층 1개를 host prefetch로 붙이고, n-gram vocab을 키우면 loss는 단조 감소하나 downstream은 포화함을 보고 | n-gram vocab 크기 vs loss / downstream 두 곡선, 125B + 51B + 4B MTP 파라미터 분할 | Qwen3.8-Flash-Next(HF 모델 카드, NVIDIA NeMo AutoModel 문서: 20M bigram·trigram 엔트리, 층 2 적용) | 없음 | 선택(C4 슬라이드에 채택 사례로 합침) |

### Parallelism 계보와의 연결 지점

- LatentMoE는 all-to-all 볼륨 Θ(T·k·H/EP)의 H를 ℓ로 줄이는 아키텍처 쪽 대응이며, dispatch/combine 비용 자체는 EP 장이 다룹니다.
- DeepSeek-V3의 node-limited(group) top-k는 EP 토폴로지 파라미터이고, V4는 이를 제거한 뒤 효율을 병렬 전략으로 메웁니다(미확인).
- aux/aux-free/QB는 "어떤 expert를 고를지"를, EPLB/LPLB는 "고른 expert를 어디 둘지"를 다룹니다.
- Hash routing과 Engram은 주소가 token ID로 결정되므로 expert·표 prefetch가 가능합니다(V4.1-Flash의 RDMA prefetch).

## 4. 2025~2026 추가 후보 (vault에 없던 논문)

아래는 이번 웹 검색에서 새로 찾은 논문입니다. vault에 노트가 없습니다. 모두 채택 근거는 확인하지 못했으므로 deck에서는 선택으로 둡니다.

| 논문 | 무엇을 바꿨나 | 시각화 아이디어 | 권고 |
|---|---|---|---|
| Exact Quantile Balancing and Load-Error Injection (2026-09-23, arXiv:2609.28053) | data-parallel에서 rank마다 국소 분위수만 보이는 QB의 근사 문제를 BF16 전역 정확 분위수로 해결(EQB). 국소 부하 오차를 router gradient에 주입(LEI) | 전역 vs 국소(shard) 분위수 추정 오차 그림 | QB 슬라이드의 후속으로 한 줄 언급 |
| On the Design of Qwen3.8-Next Architecture (2026-08-31, arXiv:2608.30320) | 위 C6 | 위 C6 | C4에 합침 |
| Muon Makes the First MoE Layer Harder to Balance (2026-10, arXiv:2610.37914) | Muon 학습 시 첫 MoE 층의 router 입력이 한 방향으로 쏠려 균형이 어려워짐. 배치 평균을 빼면 해소 | 층 깊이별 bias span 막대(AdamW vs Muon) | 첫 층 Hash routing·first-k-dense가 왜 필요한지의 보조 근거(인과 연결은 저자가 주장하지 않음) |
| Lngram (2026-05, arXiv:2605.24869), FactorEngram (2026-09, arXiv:2609.35578), Tensorizing Engram (arXiv:2606.08347), Memory Grafting (arXiv:2605.20948) | Engram 후속: 잠재 공간 n-gram, 기저 분해 메모리, 오프라인 메모리 등 | 생략 | 조건부 메모리 슬라이드 말미 "후속 연구" 목록 |
| Towards Principled Design of MoE under Memory and Inference Constraints (2026-01, arXiv:2601.08215), Holistic MoE scaling laws (Wan et al. 2026-03, arXiv:2603.21862), EMO (2026-05, arXiv:2605.13247) | 성능은 주로 총 파라미터와 E/k 희소도가 정함, 최적 구간은 compute가 커질수록 넓어짐, 학습 중 expert pool 확장 | 희소도 vs loss 등고선 | scaling law 요약 슬라이드에 한 줄씩 |
| The Evolution of MoE Architectures in LLMs (survey, 2026-08, arXiv:2608.08650) | 입도·토폴로지·라우팅 자유도·균형 범위·실행 구조의 5축 정리 | 이 문서의 계보도 검증용 | deck 참고문헌 |
| How Flexible Is MoE Routing? (2026-12-17, arXiv:2612.28906) | 출력을 크게 바꾸지 않고 재라우팅할 수 있는 여지가 작아 부하 완화 효과가 제한적임 | 생략 | 선택 |

참고로 vault에는 이미 있는 2026 MoE 논문이 있습니다. 채택 근거를 찾지 못해 표에는 넣지 않았습니다: `Architectures/MoE/ID-Balancing-Stable-Training-of-Extremely-Sparse-MoE-via-PID-Based-Load-Control.md`(arXiv:2609.39137), `Architectures/MoE/Rethinking-Routing-Exploration-in-Modern-Mixture-of-Experts.md`(arXiv:2610.22353), `Architectures/MoE/Expert-Threshold-Routing-for-Autoregressive-Language-Modeling.md`(arXiv:2603.11535), `Architectures/MoE/Self-Routing-Parameter-Free-Expert-Routing-from-Hidden-States.md`(arXiv:2604.00421), `Architectures/Memory-Augmented/Chorus-Shared-N-gram-Embeddings-with-Layer-wise-Adaptation.md`(arXiv:2611.23386), `Architectures/MoE/On-Implementing-Load-Balancing-Loss-for-Training-Specialized-Mixture-of-Expert-Models.md`(Qwen global-batch balancing, arXiv:2501.11873).

## 5. 확인하지 못한 점

- Quantile Balancing의 1차 출처(Su Jianlin 블로그 글의 정확한 URL과 날짜)를 찾지 못했습니다. kexue.fm/archives/11619는 aux-free의 γ에 대한 논평 글입니다(미확인). EQB 논문(arXiv:2609.28053) 초록도 QB 출처를 밝히지 않습니다.
- Kimi K3 보고서의 arXiv ID(2607.24653)는 미확인입니다. vault 노트는 GitHub PDF 링크만 가지고 있어 ID를 교차 확인하지 못했습니다.
- Qwen3.8-Flash-Next의 n-gram embedding이 Engram과 LongCat(2601.21204) 중 어느 쪽을 직접 계승하는지는 확인하지 못했습니다. arXiv:2608.30320은 초록만 읽었습니다.
- Qwen3가 global-batch load balancing(arXiv:2501.11873)을 쓴다는 점, OLMoE의 z-loss 사용, gpt-oss의 clamped SwiGLU, Nemotron-H의 squared ReLU는 기억에 기댄 내용이며 이번에 원문으로 재확인하지 않았습니다.
- 선택 논문 중 Primer(2109.08668), BASE Layers(2103.16716), Expert Choice(2202.09368), Unified Routed LM(2202.01169), Product-Key Memory(1907.05242), UltraMem(2411.12364), LongCat-Flash(2509.01322)의 arXiv ID는 기억에 기댔으며 이번에 열어 보지 않았습니다.
- LatentMoE의 Nemotron 3 계열 채택은 미확인이고, Nemotron 3 Super/Ultra 보고서 원문은 확인하지 않았습니다.
- DeepSeekMoE(arXiv:2401.06066), Hash Layers, ST-MoE는 vault 노트가 없습니다. deck 작성 전에 `summarize-and-classify`로 정리할 후보입니다.
- 2026년 하반기 검색은 영어 키워드 웹 검색 4~5회에 그쳤습니다. 중국어 기술 블로그(kexue.fm, 知乎)와 모델 카드만 있는 변경(예: MiMo, GLM-5.x의 MoE 세부)은 빠졌을 수 있습니다.

## 6. 사용자 결정(2026-12-21)

- 묶음: 동기 / FFN 활성화(Transformer FFN → GELU → SwiGLU) / 초기 MoE(Sparsely-Gated → GShard → Switch → ST-MoE) / coarse→fine(Mixtral → DeepSeekMoE + Fine-grained scaling law) / load balancing(aux loss → Loss-Free → DeepSeek-V3 → Quantile Balancing) / routing 변형(Hash Layers → DeepSeek-V4) / latent MoE(LatentMoE → Kimi K3, SiTU-GLU 포함) / 조건부 메모리(Engram + LongCat n-gram embedding).
- Quantile Balancing은 Kimi K3 보고서의 설명을 근거로 쓰고 원 블로그 출처는 미확인으로 표시한다.
