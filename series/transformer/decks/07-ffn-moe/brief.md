# 인수인계: deck-html, FFN / Mixture of Experts(Transformer FFN에서 Kimi K3·Engram까지)

## 산출물

- 종류: deck-html
- 저장 경로: 이 brief와 같은 폴더(`series/transformer/decks/07-ffn-moe/`)의 `deck.src.js`, `deck.js`, `deck.html`, 렌더 묶음 `render/`. deck 제목은 "FFN / Mixture of Experts", 날짜는 2026-12-21
- 독자: 사용자 본인(LLM post-training 연구자). Transformer 블록과 FFN, MoE가 "token마다 일부 expert만 쓴다"는 개념은 안다. FFN 활성화의 변화, router·top-k·aux loss의 정확한 식, fine-grained·shared expert, load balancing의 세대 변화(aux → aux-free → QB), hash routing, LatentMoE, 조건부 메모리(Engram)는 이 deck으로 익힌다. EP·DeepEP 같은 시스템 쪽은 Parallelism deck이 맡는다
- goal:
  1. dense FFN이 파라미터의 대부분을 차지하고 파라미터와 token당 FLOPs가 묶여 있다는 동기에서 출발해, FFN 활성화와 MoE의 갈래(routing, 분할, balancing, latent, 조건부 메모리)를 계보도로 설명할 수 있다
  2. MoE 한 층의 데이터 경로(router 점수 → top-k → dispatch → expert FFN → 가중합 → combine)에서 각 방법이 어느 칸을 바꿨는지 같은 그림으로 말할 수 있다
  3. 2026년 말 프런티어 MoE 구성(DeepSeek-V3/V4, Kimi K3, Qwen, Mixtral 계열)의 E·k·shared·expert 폭과 balancing 방식을 답할 수 있다
- 결론: FFN 계보는 활성화를 ReLU → GELU → SwiGLU로 바꾸는 한편, FFN을 여러 expert로 나눠 token마다 일부만 쓰는 MoE로 파라미터와 연산을 떼어 냈다. MoE는 top-2/top-1 coarse expert(GShard·Switch·Mixtral)에서 잘게 나눈 fine-grained + shared expert(DeepSeekMoE)로 갔고, 균형은 aux loss → aux-free bias → quantile balancing으로, routing은 hash 층 혼용(DeepSeek-V4)으로, 폭은 latent 공간(LatentMoE·Kimi K3)으로 옮겨 갔다. 2026년에는 sparse 파라미터 일부를 n-gram 조회 메모리(Engram)로 돌리는 갈래가 생겼다
- 함께 넘길 대상: 목적은 정보 전달(본인 학습용 레퍼런스)

### 구성 지침

- 공통 원칙은 `series/transformer/decks/PRINCIPLES.md`를 모두 따른다. 구현 헬퍼는 앞 deck 여섯 개(`../01-kv-sharing-compression/` ~ `../06-residual-norm/`)의 `deck.src.js`에서 가져오고(가장 최근 `../06-residual-norm/`부터), deck.html과 render/를 열어 수준을 확인한다.
- 사용자 결정(2026-12-21)에 따른 묶음. 묶음마다 유도 장 + contribution 그림 장:
  1. 동기: dense FFN 파라미터 비중(d_ff = 4d면 encoder · decoder-only 층 파라미터의 2/3, bias 제외. 원 decoder 층은 cross-attention이 더해져 1/2)과, 파라미터를 늘리면 token당 FLOPs도 같이 느는 문제. MoE가 둘을 어떻게 떼어 내는지 예시 구성의 실제 수치와 계산식
  2. FFN 활성화: Transformer FFN(ReLU, d_ff = 4d) → GELU(x·Φ(x)) → SwiGLU(3-행렬 게이트, d_ff를 2/3로)
  3. 초기 MoE: Sparsely-Gated MoE(router + noisy top-k, importance/load loss) → GShard(FFN 자리, top-2, capacity, aux loss) → Switch(top-1, L = α·E·Σ f_i·P_i) → ST-MoE(router z-loss) 한 흐름
  4. coarse → fine: Mixtral(8 expert, top-2) → DeepSeekMoE(fine-grained 분할 m, shared expert) + Fine-grained scaling law(granularity G, compute-optimal G > 1)
  5. load balancing: aux loss → Loss-Free(expert별 bias b를 top-k 선택에만, b ← b + γ·sign(ℓ̄ − ℓ)) → DeepSeek-V3 처방(sigmoid 점수, aux-free bias, 미소 sequence-wise aux, node-limited top-k) → Quantile Balancing(배정 LP의 dual에서 bias를 분위수로 직접)
  6. routing 변형: Hash Layers(token ID 해시로 expert 결정) → DeepSeek-V4(앞 3개 MoE 층 hash routing, Sqrt(Softplus) 점수, node-limited 제거, expert 폭 2048 → 3072, k 8 → 6. 세 변경의 동기는 원문에 없음)
  7. latent MoE: LatentMoE(routed 경로만 H → ℓ로 down-proj 후 dispatch·계산·combine, α = H/ℓ배로 E·k 확대) → Kimi K3(Stable LatentMoE: 가중합 뒤 RMSNorm, SiTU-GLU, QB, 896 expert·k=16·ℓ=3584)
  8. 조건부 메모리: Engram(직전 N-gram 해시 embedding 조회 + 게이트 융합, MoE:Engram 분배 U자) + LongCat n-gram embedding(원문이 "specific regimes"로 한정한 고비율 구간에서 embedding 확장이 같은 총 파라미터 MoE보다 loss가 낮음) 한 묶음
- 선택 논문(조사 파일 3절의 "선택" 행)은 계보도와 요약표 본문에 이름만 넣는다.
- 통일 표기: 모든 MoE 방법을 같은 "MoE 한 층 데이터 경로" 그림(hidden [T,H] → router logits [T,E] → 점수 → top-k → dispatch → expert FFN → 가중합 → combine + residual, shared expert 병렬 경로)과 "expert 격자"(E칸 중 token이 고른 k칸 색칠, 폭은 칸 너비) 위에 놓고, 방법마다 바뀐 칸만 색으로 강조한다. 구성 비교는 (E, k, shared, expert 폭, 활성 파라미터) 표기를 통일한다.
- 시각화 방향: 시간축 대신 "token이 흘러갈 때"와 "학습 step이 진행될 때"를 축으로 쓴다(예: 작은 예시 token 6개가 expert에 배정되는 모습, step마다 expert 부하와 bias가 움직이는 곡선, QB에서 분위수로 bias가 정해지는 모습). 구체 예시(E = 8, k = 2 등 작은 값, 실제 점수 값)로 계산하고 각주에 식을 적는다.
- EP·DeepEP·grouped GEMM 같은 시스템 구현은 다루지 않고 "Parallelism deck" 한 줄 안내로 넘긴다. 비용(파라미터·활성 파라미터·통신 바이트)은 방법 자체가 바꾸는 경우에만 비용 카드로.

## 사실

경로 약어: R = `series/transformer/research/07-ffn-moe.md`(조사 파일), V = `<vault>/`(vault 루트). 식과 수치는 vault 노트로 대조하고, vault 노트가 없는 것(Hash Layers, ST-MoE, DeepSeekMoE)은 arXiv 원문을 읽어 대조한다.

| 사실 | 값과 조건 | 얻은 방법 |
|---|---|---|
| 계보 요약·계보도 | R 1·2절 | R |
| Transformer FFN (2017, arXiv:1706.03762) | FFN(x) = ReLU(xW₁)W₂(bias 생략은 T5 관행, 원문 식 (2)는 bias 포함), d_ff = 4d, token별 독립 MLP. Table 3 (C): d_ff 1024 → 4096이면 dev PPL 5.12 → 4.75, 파라미터 53M → 90M | R 3절 F0, V `Models/Google/Attention-Is-All-You-Need.md` |
| GELU (2016, arXiv:1606.08415) | x·Φ(x) 확률적 게이팅 | R 3절 F1, V `Architectures/FFN/GELU.md` |
| SwiGLU (2020, arXiv:2002.05202) | (SiLU(xW_g) ⊙ xW_u)W_d, 파라미터와 연산량을 맞추려 d_ff를 2/3로 | R 3절 F3, V `Architectures/FFN/GLU-Variants-Improve-Transformer.md` |
| SiTU-GLU (Kimi K3, 2026, arXiv:2607.24653) | SwiGLU 두 갈래에 tanh soft-cap(β₁=4, β₂=25), 출력 ‖·‖∞ ≤ 100 | R 3절 F5, V `Models/Moonshot/Kimi-K3-Open-Frontier-Intelligence.md` |
| Sparsely-Gated MoE (2017, arXiv:1701.06538) | router + noisy top-k + 수천 expert, importance/load loss | R 3절 M1, V `Architectures/MoE/MoE.md` |
| GShard (2020, arXiv:2006.16668) | FFN 자리 MoE, top-2, expert capacity, aux loss c_e/S · m_e. capacity를 넘으면 그 배정만 빠지고 두 expert가 모두 넘쳐야 residual로만 지나감. Algorithm 1은 1순위 배정을 먼저 채운 뒤 2순위를 채움 | R 3절 M2, V `Infrastructure/Parallelism/Tensor-Parallelism/GShard.md` |
| Switch (2021, arXiv:2101.03961) | top-1, aux loss L = α·E·Σ f_i·P_i. aux loss를 하나로 합친 형태는 Shazeer 2018 · GShard를 따르고, Switch는 f를 top-1 배정 비율로 두고 N을 곱함. α = 10⁻²는 sweep으로 고른 값 | R 3절 M3, V `Architectures/MoE/Switch-Transformers.md` |
| Hash Layers (2021, arXiv:2106.04426) | 학습 router 대신 입력 token ID를 미리 만든 해시 표로 expert에 대응(학습 파라미터 없음). 균형은 학습 중이 아니라 표를 만들 때 정해지며, random hash는 Zipf 빈도로 불균형, balanced assignment(빈도 높은 token부터 가장 빈 bucket에 greedy)는 더 고르지만 완전하지 않음. Random은 불균형이어도 PPL이 Balanced와 거의 같음(23.22 대 23.16, Table 3). 비교 대상 Switch는 top-1 | R 3절 M5, arXiv 원문 |
| ST-MoE (2022, arXiv:2202.08906) | router z-loss β·mean(logsumexp(logits)²) | R 3절 M6, arXiv 원문 |
| Mixtral (2024, arXiv:2401.04088) | 8 expert, top-2, SwiGLU expert | R 3절 M8, V `Models/Mistral/Mixtral-of-Experts.md` |
| DeepSeekMoE (2024, arXiv:2401.06066) | expert를 중간 차원으로 m개 분할(fine-grained), shared expert 분리. shared K_s개가 있으면 routed는 mK − K_s개만 켬 | R 3절 M9, arXiv 원문 |
| Loss-Free Balancing (2024, arXiv:2408.15664) | aux loss 없이 expert별 bias b를 top-k 선택에만, b ← b + γ·sign(ℓ̄ − ℓ). 출력 가중치 g는 s 그대로(정규화 없음. 선택된 점수 안 정규화는 V3 식 (13)) | R 3절 M10, V `Architectures/MoE/Loss-Free-Balancing.md` |
| DeepSeek-V3 (2024, arXiv:2412.19437) | sigmoid 점수, aux-free bias, 미소 sequence-wise aux, node-limited(group) top-k(V2의 device-limited routing을 이음). token drop 없음은 학습은 균형 유지로, 추론은 redundant expert 배치로 | R 3절 M11, V `Models/DeepSeek/DeepSeek-V3.md` |
| Quantile Balancing (2026-02, Su Jianlin 블로그 spaces.ac.cn/archives/11619, Kimi K3 [113] 인용) | aux-free의 고정 step γ 없이, 배정 LP의 dual에서 bias를 b̂ = −quantile_{1−k/n}(s − α)로 직접 구함. K3 부록 D는 r = α − s를 cutoff에 올리는 bias로 정의. mean 빼기와 histogram all-reduce는 K3, 소배치 β 평균은 블로그. 원문 근거는 조건이 적히지 않은 블로그 그림 한 장 | K3 원문 식 (14)와 [113], V Kimi K3 노트 §2.3 |
| DeepSeek-V4 (2026, arXiv:2606.19348) | 앞 3층 dense FFN을 Hash routing MoE로 교체, 점수 Sigmoid → Sqrt(Softplus), routing node 수 제약 제거. Pro는 384 routed·k=6·expert 폭 3072, Flash는 256 routed·k=6·폭 2048. 세 변경의 동기와 Hash 층의 expert 수·k는 원문에 없음 | R 3절 M13, V `Models/DeepSeek/DeepSeek-V4.md` |
| LatentMoE (2026, arXiv:2601.18089) | routed 경로만 H → ℓ < H로 down-proj 후 dispatch·계산·combine, up-proj 복귀, α = H/ℓ배로 E·k 확대 | R 3절 L1, V `Architectures/MoE/LatentMoE-Toward-Optimal-Accuracy-per-FLOP-and-Parameter-in-Mixture-of-Experts.md` |
| Kimi K3 Stable LatentMoE (2026, arXiv:2607.24653) | 가중합 뒤 RMSNorm, SiTU-GLU, QB, 2.8T, 896 expert, k=16, ℓ=3584 | R 3절 L2, V `Models/Moonshot/Kimi-K3-Open-Frontier-Intelligence.md` |
| Qwen3 MoE (2025) | Qwen3-235B-A22B·30B-A3B: 128 expert, 8개 활성, shared expert 없음(Qwen2.5-MoE와 달리 제거), global-batch load balancing loss | V `Models/Alibaba/Qwen-3.md` |
| Fine-grained scaling law (2024, arXiv:2402.07871) | granularity G 정의, compute-optimal G > 1 | R 3절 S2, V `Analysis/Scaling-Laws/Scaling-Laws-for-Fine-Grained-Mixture-of-Experts.md` |
| Engram (2026, arXiv:2601.07372) | 직전 N-gram 해시 embedding O(1) 조회 + hidden과 게이트 융합, sparse 파라미터를 MoE와 Engram에 나눌 때 loss U자(약 75~80% MoE) | R 3절 C3, V `Models/DeepSeek/Engram.md` |
| LongCat n-gram embedding (2026, arXiv:2601.21204) | 해시 n-gram embedding 확장이 같은 총 파라미터 MoE보다 loss가 낮은 구간(원문은 "specific regimes"로 한정, NE ≤ 총 파라미터의 50%, 얕은 모델). 식은 OverEncoding(Huang 2025)에서 채택. Flash-Lite의 활성 2.9B~4.5B 변동은 zero-expert 때문 | R 3절 C4, V `Architectures/MoE/Scaling-Embeddings-Outperforms-Scaling-Experts-in-Language-Models.md` |

## 비교

없음

## 결정과 남은 일

- 대화에서 정한 것: 계보 deck은 하나씩 순서대로 만든다. 앞 deck 여섯 개가 승인됐고 그 피드백은 PRINCIPLES.md에 있다. 이 deck의 8개 묶음은 사용자가 2026-12-21에 승인했다.
- 2026-12-22 논문 서사 재구성(사용자 승인 B안): 통제 비교가 있는 11편에 근거 장을 1장씩 붙이고, Engram · LongCat · QB는 기존 마지막 장을 근거 장으로 바꿨다(48장 → 59장). Switch와 Fine-grained law는 통념 단독 장, ST-MoE와 Loss-Free는 근거 장 제목을 통념 형식으로 쓴다. Switch의 통념("k > 1 필요")은 Switch가 Shazeer 2017의 추측을 재서술한 것이라고 화면에 밝힌다. 논문마다 다섯 박자의 서사 표와 원문 근거 위치는 같은 폴더의 `narrative.md` 2절에, 반영 결과는 6절에 있다.
- 계보도 화살표(메인 세션 결정, 06 deck과 같음): 원문 관계를 따른다. TF → GELU, GELU → SwiGLU, Mixtral → DeepSeekMoE, ST-MoE → Loss-Free를 원문대로 고치고 Switch · BASE → Hash Layers를 더한다. 채택 화살표와 부품 화살표는 "채택" · "부품" 라벨을 달고 연결 판정에서 빼며, 나머지 화살표 라벨은 앞 논문의 남은 한계다. 원문에 동기가 없는 DeepSeek-V4의 세 변경은 화면에 "원문에 동기 없음"으로 밝힌다.
- deck 안에서 직접 계산한 시뮬레이션(Loss-Free bias 곡선, QB 대 sign 갱신 MaxVio)은 화면에 "예시 시뮬레이션"으로 밝힌다.
- 미확인(화면에 그 주장이 있을 때만 각주에 짧게): Qwen3.8-Flash-Next의 n-gram embedding이 Engram과 LongCat 중 어느 쪽을 이었는지. goal 3의 Qwen 구성은 vault로 확인된 Qwen3 값만 쓴다(Qwen3.5/3.8의 512·k=10은 미확인이라 쓰지 않음).

## 참고

- 조사 파일: R
- 공통 원칙과 앞 deck: `../PRINCIPLES.md`, `../01-kv-sharing-compression/` ~ `../06-residual-norm/`
