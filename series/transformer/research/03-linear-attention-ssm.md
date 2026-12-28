# 계보 A. Linear attention과 SSM: 논문 조사

조사일: 2026-12-18. 참고 자료는 vault 노트와 웹 검색입니다. 표의 vault 노트 경로는 vault 루트 기준 상대 경로입니다.

## 1. 계보 요약

이 계보는 softmax attention이 길이 $N$에 대해 치르는 $O(N^2)$ 연산과 $O(N)$ KV cache를 고정 크기 상태 $S \in \mathbb{R}^{d_k \times d_v}$ 하나로 바꿔, 학습은 $O(N)$, decode는 토큰당 $O(1)$ 메모리로 줄이려 합니다. 출발점은 두 갈래입니다. 커널 linear attention 갈래(Linear Transformer → RetNet)는 softmax를 분해 가능한 커널로 바꿔 결합법칙으로 순서를 뒤집었고, 연속시간 SSM 갈래(HiPPO → S4 → Mamba)는 신호처리의 상태공간 모델에서 왔습니다. 두 갈래는 Mamba-2(SSD)와 GLA에서 "입력 의존 감쇠를 가진 행렬 상태 순환"이라는 한 식 $S_t = A_t S_{t-1} + W_t$로 합류했고, 이후 발전은 전이 $A_t$(스칼라 → 채널 벡터 → 대각+rank-1 → 회전), 쓰기 $W_t$(더하기 → delta rule → erase·write 분리), 상태 크기(MIMO) 세 손잡이를 하나씩 돌리는 방식으로 진행됩니다. 2025~2026년에는 Gated DeltaNet과 KDA가 Qwen3.5/3.8, Kimi K3 같은 프런티어 모델에 들어갔고, 논문 쪽에서는 Mamba-3와 Gated DeltaNet-2 이후 erase·write 분리 변형이 쏟아지고 있습니다.

## 2. 계보도

```
[커널 linear attention 갈래]                    [연속시간 SSM 갈래]
Linear Transformer (2020, 전이=I, 쓰기=더하기)    HiPPO (2020) → LSSL (2021)
 ├─ Fast Weight Programmers / delta rule (2021)    └─ S4 (2021, NPLR 구조 행렬)
 │                                                     ├─ DSS / S4D (2022, 대각화)
 ├─ RetNet (2023, 고정 스칼라 감쇠 γ)                   ├─ S5 (2022, MIMO scan)
 │   └─ Lightning Attention-2 (2024) → MiniMax-01      └─ H3 (2022) → Hyena (2023)
 │                                                     
 └─ GLA (2023, 입력 의존 채널 감쇠, chunkwise FLA) ←──┐ 
     ├─ HGRN2, RWKV-6 (2024, 같은 칸)                 │
     │                                                Mamba (2023, 입력 의존 선택 SSM)
     │                                                 └─ Mamba-2 / SSD (2024, 스칼라 감쇠, 쌍대성)
     │                                                      └─ Mamba-3 (2026, 사다리꼴 이산화·복소 회전·MIMO)
DeltaNet 병렬화 (2024, 쓰기=delta rule, WY 표현) ─┐
     └──────────── + Mamba-2 스칼라 감쇠 ─────────→ Gated DeltaNet (2024)
                                                     ├─ RWKV-7 (2025, 일반화 delta, 음의 고유값)
     GLA 채널 감쇠 ────────────────────────────────→ KDA / Kimi Linear (2025, 채널 감쇠 + delta, a=b=k)
                                                     │   ├─ Kimi K3 (2026, 감쇠 하한 g_min, full-rank 출력 게이트)
                                                     │   └─ Complex-KDA (2026, 회전)
                                                     └─ Gated DeltaNet-2 (2026, erase·write 채널별 분리)
                                                          ├─ Erase-then-Delta, QED (2026, 지우는 방향 추가·분리)
                                                          ├─ KDA+ / Stable GDN-2 (2026, 상태 안정화)
                                                          └─ Dual DeltaNet (2026, value 쪽 delta)
[통일 관점]  Test-time regression (2025): 쓰기 규칙 = 회귀 손실의 SGD 한 걸음
[서빙]       ReplaySSM (2026): 상태 대신 최근 입력을 캐시
```

## 3. 논문 표

필수 15편, 선택은 그 아래에 이어 둡니다.

| 순서 | 논문 (연도, ID) | contribution (앞 방법 대비 무엇을 바꿨나) | 시각화 아이디어 | 채택 근거 | vault 노트 | 필수/선택 |
|---|---|---|---|---|---|---|
| 1 | Transformers are RNNs / Linear Transformer (2020, arXiv:2006.16236) | softmax의 $\exp$를 특징 사상 $\phi(q)^\top\phi(k)$로 바꾸고 결합법칙으로 $(\phi(Q)\phi(K)^\top)V$를 $\phi(Q)(\phi(K)^\top V)$로 뒤집어 $O(N^2)$를 $O(N)$으로, causal 형태를 RNN으로 만들었습니다. | 같은 행렬곱 두 순서를 나란히: 왼쪽은 $[N,N]$ 중간 텐서, 오른쪽은 $[d_k,d_v]$ 상태. $N$을 늘리는 슬라이더로 두 쪽의 메모리 막대가 갈라지는 모습. 아래에 "상태 $S_t = S_{t-1}+k_tv_t^\top$ 누적" 애니메이션 | 계보 원조(기준 1) | `Architectures/Attention/Subquadratic-Linear/Transformers-are-RNNs-Fast-Autoregressive-Transformers-with-Linear-Attention.md` | 필수 |
| 2 | S4: Efficiently Modeling Long Sequences with Structured State Spaces (2021, arXiv:2111.00396) | HiPPO 행렬로 초기화한 연속시간 SSM을 NPLR(정규+저랭크) 분해로 계산 가능하게 만들어, 같은 층을 합성곱(학습)과 순환(추론) 두 방식으로 돌렸습니다. | 연속시간 $x'(t)=Ax+Bu$ → 이산화 → 두 계산 경로(커널 $\bar K$로 FFT 합성곱 / 순환 scan)가 같은 출력으로 모이는 흐름도. 상태는 채널당 $N$개 벡터 $[D,N]$ | SSM 갈래 원조(기준 1) | `Architectures/SSM-Recurrent/Efficiently-Modeling-Long-Sequences-with-Structured-State-Spaces.md` | 필수 |
| 3 | RetNet (2023, arXiv:2307.08621) | linear attention에 head별 고정 스칼라 감쇠 $\gamma$를 넣어 망각을 도입하고, parallel·recurrent·chunkwise 세 계산 형태를 정식화했습니다. | 감쇠 마스크 $D_{ij}=\gamma^{i-j}$ 히트맵(head마다 다른 $\gamma$)을 causal mask 옆에 놓기. 세 계산 형태를 chunk 크기 $C=N$, $C=1$, $1<C<N$으로 보이는 블록 그림 | 고정 감쇠 갈래 원조(기준 1). Lightning Attention(MiniMax-01)이 같은 고정 감쇠 계열(미확인) | `Architectures/SSM-Recurrent/Retentive-Network-A-Successor-to-Transformer-for-Large-Language-Models.md` | 필수 |
| 4 | Mamba (2023, arXiv:2312.00752) | SSM의 $B,C,\Delta$를 입력 의존으로 바꿔(선택 메커니즘) 내용에 따라 기억·망각하게 하고, 합성곱 대신 하드웨어 인식 병렬 scan으로 계산했습니다. | 토큰마다 $\Delta_t$가 달라지는 막대 그래프와 그에 따른 상태 갱신 강도. SRAM 안에서 상태 $[B,D,N]$을 펼쳐 계산하고 HBM에는 입출력만 쓰는 메모리 계층 그림 | 선택 SSM 원조(기준 1). Jamba가 Mamba-1 층 채택(미확인) | `Architectures/SSM-Recurrent/Mamba.md` | 필수 |
| 5 | GLA: Gated Linear Attention Transformers with Hardware-Efficient Training (2023, arXiv:2312.06635) | 입력 의존 key 채널별 감쇠 $\alpha_t\in(0,1)^{d_k}$를 넣고, chunkwise 학습 알고리즘과 FlashLinearAttention 커널로 tensor core를 쓰게 만들었습니다. | chunkwise 3행 공식 $O=QS+((QK^\top)\odot M)V$를 블록 그림으로: chunk 간은 상태 전달, chunk 내는 작은 이차 attention. 스칼라 감쇠(한 색)와 채널 감쇠(행마다 다른 색) 상태 히트맵 비교 | chunkwise·FLA 표기의 기준(기준 3). 이후 GDN·KDA 구현이 이 틀을 따름(미확인) | `Architectures/SSM-Recurrent/Gated-Linear-Attention-Transformers-with-Hardware-Efficient-Training.md` | 필수 |
| 6 | Mamba-2 / SSD: Transformers are SSMs (2024, arXiv:2405.21060) | 감쇠를 head당 스칼라로 단순화해 SSM과 masked linear attention이 같은 semiseparable 행렬임을 보이고(쌍대성), 블록 분해 알고리즘으로 행렬곱 위주 계산을 만들었습니다. | semiseparable 행렬을 대각 블록(이차, attention식)과 비대각 저랭크 블록(상태 전달)으로 칠한 그림. 같은 출력을 "SSM 순환"과 "attention 행렬" 두 관점에서 계산하는 화살표 | Nemotron-H, Nemotron 3 Nano/Super/Ultra, Falcon-H1, IBM Granite 4.0-H, Hunyuan-TurboS의 순환 층(vault Nemotron 노트, arXiv:2505.15431) | `Architectures/SSM-Recurrent/Transformers-are-SSMs-Generalized-Models-and-Efficient-Algorithms-Through-Structured-State-Space-Duality.md` | 필수 |
| 7 | DeltaNet 병렬화: Parallelizing Linear Transformers with the Delta Rule over Sequence Length (2024, arXiv:2406.06484) | 쓰기를 더하기에서 delta rule $S_t=(I-\beta_tk_tk_t^\top)S_{t-1}+\beta_tk_tv_t^\top$로 바꾼 DeltaNet을 WY 표현과 UT transform으로 chunkwise 병렬화했습니다. 원래 delta rule은 Schlag et al. 2021(arXiv:2102.11174). | 전화번호부 비유: 더하기는 옛 값 옆에 새 값을 쌓아 읽을 때 섞이고, delta는 $k_t$ 방향 성분을 지우고 새로 씀. 상태 행렬을 $k_t$ 방향과 직교 방향으로 분해한 2D 벡터 그림. chunk 안 rank-1 곱 누적을 WY 형태 $I-WK^\top$로 압축하는 그림 | delta 갈래의 학습 가능한 알고리즘 정립(기준 3). GDN·KDA·GDN-2가 모두 이 WY chunkwise를 계승(미확인) | `Architectures/Attention/Subquadratic-Linear/Parallelizing-Linear-Transformers-with-the-Delta-Rule-over-Sequence-Length.md` | 필수 |
| 8 | Gated DeltaNet (2024, arXiv:2412.06464) | Mamba-2식 스칼라 감쇠 $\alpha_t$와 delta rule을 합쳐, 전체를 바래게 하는 망각과 특정 key를 고치는 갱신을 한 식에 넣었습니다. | 두 망각을 2D 상태 그림에 겹치기: $\alpha_t$는 전체를 균일하게 축소, $(I-\beta kk^\top)$는 한 방향만 축소. MQAR·S-NIAH 정확도를 Mamba-2, DeltaNet, GDN 막대로 비교 | Qwen3-Next, Qwen3.5-397B-A17B, Qwen3.8-2.4T-A95B, Qwen3.8-Flash-Next의 linear 층(HF model card), Olmo Hybrid 7B(arXiv:2604.03444) | `Architectures/Attention/Subquadratic-Linear/Gated-DeltaNet.md` | 필수 |
| 9 | RWKV-7 "Goose" (2025, arXiv:2503.14456) | 전이를 대각+rank-1(DPLR)로 일반화하면서 지우는 key와 쓰는 key를 분리하고 음의 고유값을 허용해 상태 추적 표현력을 넓혔습니다. | DPLR 전이 $\mathrm{Diag}(w)+ab^\top$ 블록 그림에서 $a$, $b$, $k$가 각각 다른 벡터임을 색으로 구분. 고유값을 복소평면에 찍어 $[0,1]$ 구간과 음수 구간 비교 | DPLR 통일 표기(기준 3). RWKV-7 자체 모델(0.1B~2.9B) 외 프런티어 채택은 미확인 | `Architectures/SSM-Recurrent/RWKV-7-Goose-with-Expressive-Dynamic-State-Evolution.md` | 필수 |
| 10 | KDA / Kimi Linear (2025, arXiv:2510.26692) | Gated DeltaNet의 스칼라 감쇠를 GLA식 채널 벡터 감쇠로 바꾸고, DPLR의 $a=b=k$ 결속으로 연산자를 약 2배 줄였습니다. 감쇠가 위치 정보를 맡아 MLA 층을 NoPE로 둡니다. | GDN 식과 KDA 식을 위아래로 놓고 바뀐 부분($\alpha_t$ 스칼라 → $\mathrm{Diag}(\alpha_t)$)만 강조. 상태 $[128,128]$의 행별 감쇠 히트맵. DPLR 대비 결속으로 사라지는 행렬곱 개수 표 | Kimi K3(69 KDA + 24 Gated MLA, arXiv:2607.24653). Raon-1 mini의 RDA가 KDA 기반이라고 모델 카드가 서술 | `Architectures/Attention/Subquadratic-Linear/Kimi-Linear-An-Expressive-Efficient-Attention-Architecture.md` | 필수 |
| 11 | Mamba-3 (2026, arXiv:2603.15569, ICLR 2026) | SSM 원리로 돌아가 사다리꼴 이산화, 복소수 상태(데이터 의존 회전), MIMO 상태 공유를 넣어 Mamba-2와 비슷한 perplexity를 절반 상태 크기로 냈습니다. | 오일러 vs 사다리꼴 이산화를 시간축 적분 면적 그림으로. 복소 고유값이 복소평면에서 회전하는 궤적(패리티 같은 상태 추적 과제와 연결). SISO와 MIMO의 상태 shape $[D,N]$ vs 공유 상태, decode 시 연산 강도(FLOPs/byte) 막대 | SSM 갈래 최신 기준(기준 1). 저자 공개 체크포인트(state-spaces/mamba3-*) 외 프런티어 모델 채택은 미확인 | `Architectures/SSM-Recurrent/Mamba-3-Improved-Sequence-Modeling-using-State-Space-Principles.md` | 필수 |
| 12 | Gated DeltaNet-2 (2026, arXiv:2605.22791, NeurIPS 2026) | delta rule에서 스칼라 $\beta_t$ 하나가 맡던 두 일(key 쪽 지우기 양, value 쪽 쓰기 양)을 채널별 erase 게이트 $b_t$와 write 게이트 $w_t$로 분리했습니다. 두 게이트를 묶으면 KDA, 감쇠까지 스칼라로 두면 GDN으로 돌아갑니다. | GDN → KDA → GDN-2를 "손잡이 표"로: 감쇠(스칼라/채널), erase(스칼라/채널), write(스칼라/채널). 상태 행렬에서 erase는 행(key 채널), write는 열(value 채널)에 작용하는 그림. ablation(S-NIAH-3 @2K: full 89.8 / b-only 84.6 / w-only 71.4) 막대 | 1.3B에서 Mamba-2·GDN·KDA·Mamba-3 대비 최고 평균(논문 보고). 후속 변형 다수의 기반(기준 3). 프런티어 모델 채택은 미확인 | `Architectures/Attention/Subquadratic-Linear/Gated-DeltaNet-2-Decoupling-Erase-and-Write-in-Linear-Attention.md` | 필수 |
| 13 | Kimi K3 기술 보고서의 KDA 개선 (2026, arXiv:2607.24653) | KDA의 log-decay에 하한 $g_{\min}=-5$를 둬 chunk 안 스케일 계수가 BF16 범위에 들어오게 하고(대각 블록도 tensor core 사용), 저랭크 출력 게이트를 full-rank로 바꿨습니다. | Kimi Linear(하한 없음)와 K3(하한)에서 chunk 내 누적 감쇠 $1/\Gamma$ 값 분포를 로그 축 히스토그램으로 비교, BF16 표현 범위 띠를 겹쳐 그림 | Kimi K3 2.8T-A104B 자체(미확인) | `Models/Moonshot/Kimi-K3-Open-Frontier-Intelligence.md` | 필수 |
| 14 | Test-time Regression (2025, arXiv:2501.12352) | 상태를 $(k,v)$ 선형 최소제곱 회귀 모델로 보고, 쓰기 규칙을 가중치와 최적화 방법의 선택으로 통일했습니다. 균일 가중 + 원점 GD 한 걸음은 더하기, 지수 감쇠 가중은 GLA·SSM, 온라인 SGD 한 걸음은 delta, SGD + L2(Leaky LMS)는 Gated DeltaNet에 대응합니다. | 표 하나로 "손실 함수 → 쓰기 규칙 → 대표 모델" 대응. 2D 손실 지형에서 더하기 한 걸음과 delta 한 걸음 화살표 비교 | 이후 delta 변형 논문들이 이 해석을 기준으로 씀(기준 3). vault 분류 노트가 6.2절 근거로 사용 | `Architectures/Test-Time-Training/Test-time-Regression-A-Unifying-Framework-for-Designing-Sequence-Models-with-Associative-Memory.md` | 필수 |
| 15 | Zoology (2023, arXiv:2312.04927) | gated convolution·linear 계열이 attention에 뒤지는 perplexity 격차 대부분이 연상 회상(MQAR)에서 나온다는 것을 보였습니다. 이 계보의 한계와 hybrid의 동기를 정량화합니다. | MQAR 과제 도식(문맥의 key-value 쌍, 나중 질의). 상태 크기(x축) 대비 MQAR 정확도(y축) 곡선에 attention 수평선 | recall–throughput 논의의 공통 기준(기준 3). vault 분류 노트 §8 근거 | 없음 | 필수 |
| 16 | HiPPO (2020, arXiv:2008.07669) | 과거 입력을 직교 다항식 계수로 온라인 압축하는 행렬 $A$를 유도해 S4 초기화의 근거를 줬습니다. | 입력 신호와 Legendre 다항식 근사를 겹친 그래프, 시간이 지날수록 근사 구간이 늘어나는 애니메이션 | S4 초기화 원천 | `Architectures/SSM-Recurrent/HiPPO-Recurrent-Memory-with-Optimal-Polynomial-Projections.md` | 선택 |
| 17 | DSS (2022, arXiv:2203.14343) / S4D (2022, arXiv:2206.11893) | S4의 NPLR 구조를 대각 행렬로 단순화해도 성능이 유지됨을 보였습니다. Mamba의 대각 전이로 가는 다리입니다. | S4 NPLR 행렬과 대각 행렬의 모양 비교, Cauchy 커널 대신 Vandermonde 곱 | Mamba 대각 전이의 전신 | `Architectures/SSM-Recurrent/Diagonal-State-Spaces-are-as-Effective-as-Structured-State-Spaces.md`, `Architectures/SSM-Recurrent/On-the-Parameterization-and-Initialization-of-Diagonal-State-Space-Models.md` | 선택 |
| 18 | H3 (2022, arXiv:2212.14052) | shift SSM과 diagonal SSM을 곱셈 게이트로 엮어 언어 모델 recall을 개선하고, attention 2층을 섞은 초기 hybrid를 보였습니다. | shift SSM(최근 토큰 복사)과 diag SSM(누적)의 두 경로 데이터 흐름 | 계보 B hybrid의 초기 사례 | `Architectures/SSM-Recurrent/Hungry-Hungry-Hippos-Towards-Language-Modeling-with-State-Space-Models.md` | 선택 |
| 19 | Lightning Attention-2 (2024, arXiv:2401.04658) | 고정 감쇠 linear attention을 블록 내/블록 간으로 나눈 tiling 커널로 causal 누적합 병목을 없앴습니다. | intra-block(이차) / inter-block(상태) 타일 그림 | MiniMax-Text-01·M1(7:1), Ring-linear 2.0(arXiv:2510.19338)의 linear 층 | 없음 | 선택 |
| 20 | RWKV-6 Eagle·Finch (2024, arXiv:2404.05892) / HGRN2 (2024, arXiv:2404.07904) | 행렬 상태와 입력 의존 채널 감쇠를 RNN 쪽에서 도입했습니다. GLA와 같은 칸입니다. | GLA와 나란히 놓은 좌표 표 | RWKV 자체 모델 외 미확인 | `Architectures/SSM-Recurrent/Eagle-and-Finch-RWKV-with-Matrix-Valued-States-and-Dynamic-Recurrence.md`, `Architectures/SSM-Recurrent/HGRN2-Gated-Linear-RNNs-with-State-Expansion.md` | 선택 |
| 21 | xLSTM (2024, arXiv:2405.04517) | mLSTM에 지수 입력 게이트와 행렬 메모리를 넣었습니다. | mLSTM 상태 갱신 흐름도 | 미확인 | `Architectures/SSM-Recurrent/xLSTM-Extended-Long-Short-Term-Memory.md` | 선택 |
| 22 | TTT: Learning to (Learn at Test Time) (2024, arXiv:2407.04620) / Titans (2025, arXiv:2501.00663) | 상태를 작은 신경망으로 바꾸고 test-time에 경사로 학습합니다. 선형 상태를 넘는 갈래입니다. | 선형 상태 vs MLP 상태의 "쓰기 = 내부 학습" 루프 그림 | 프런티어 채택 미확인 | `Architectures/Test-Time-Training/Learning-to-Learn-at-Test-Time-RNNs-with-Expressive-Hidden-States.md`, `Models/Others/Titans.md` | 선택 |
| 23 | Log-Linear Attention (2025, arXiv:2506.04761) | 고정 상태 하나 대신 Fenwick 트리식 $\log T$개 상태를 두어 linear와 softmax 사이 칸을 만들었습니다. | 시퀀스를 2의 거듭제곱 버킷으로 나눈 트리와 버킷별 상태 | 미확인 | `Architectures/Attention/Subquadratic-Linear/Log-Linear-Attention.md` | 선택 |
| 24 | MesaNet (2025, arXiv:2506.05233) | 각 시점에서 회귀를 한 걸음이 아니라 최적해로 푸는 쓰기 규칙을 제시했습니다. | 경사 한 걸음 vs 최적해(켤레 경사)의 수렴 그림 | 미확인 | `Models/Others/MesaNet.md` | 선택 |
| 25 | Complex-KDA (2026, arXiv:2609.24797) | KDA의 게이트를 $[-1,1]$, $\beta$를 $[0,2]$로 넓혀 반사 두 번을 합성한 회전을 만들었습니다. | 반사 두 번 = 회전 기하 그림 | 미확인 | `Architectures/Attention/Subquadratic-Linear/Complex-KDA-Understanding-and-Enhancing-the-Expressivity-of-Kimi-Delta-Attention.md` | 선택 |
| 26 | ReplaySSM (2026, arXiv:2610.13778) | 매 decode 단계에서 순환 상태를 HBM에 다시 쓰지 않고, 주기적 checkpoint와 최근 입력 $L$개 버퍼로 상태를 재구성합니다. 새 순환식이 아니라 서빙 기법입니다. | decode 한 단계의 HBM 읽기/쓰기 바이트를 기존(상태 읽기+쓰기)과 ReplaySSM(checkpoint 읽기+버퍼 append) 막대로 비교. batch 크기별 speedup 곡선(batch 1에서는 느려짐) | 대상: Mamba-2·GDN·KDA 계열 모델 서빙. 제품 채택은 미확인 | `Infrastructure/Inference-Systems/Memory-Management/ReplaySSM-Cache-SSM-Inputs-Not-State.md` | 선택 |

## 4. 2025~2026 추가 후보

vault에 노트가 없던 논문입니다. 모두 "선택"이며 프런티어 채택은 확인하지 못했습니다.

| 논문 (ID) | 한 줄 요약 | 시각화 아이디어 |
|---|---|---|
| DeltaProduct (arXiv:2502.10297) | 토큰마다 Householder 갱신을 여러 번 적용해 전이를 rank-$n$으로 넓힙니다. | rank-1 반사 여러 개의 곱으로 회전을 만드는 기하 그림 |
| Forgetting Transformer, FoX (arXiv:2503.02130) | softmax attention에 데이터 의존 망각 게이트를 넣어 linear 쪽 감쇠를 softmax로 가져왔습니다. | 감쇠 bias 행렬을 softmax logit에 더하는 히트맵 |
| PaTH Attention (arXiv:2505.16381) | RoPE 대신 데이터 의존 Householder 누적곱을 위치 인코딩으로 씁니다. delta 전이를 softmax에 옮긴 형태입니다. | RoPE 회전 vs Householder 누적 변환 비교 |
| Erase-then-Delta Attention (arXiv:2606.26560) | erase 주소와 write 주소를 분리한 delta rule로, 채널별 gated delta 층의 drop-in 대체를 표방합니다. | GDN-2와 나란히 놓은 주소 분리 그림 |
| Dual DeltaNet (arXiv:2610.38578) | KDA에 value 쪽 delta를 더한 양방향 delta rule로, KDA·GDN-2·Mamba-3보다 낫다고 보고합니다. | 상태 행렬의 행(key)·열(value) 양쪽 갱신 그림 |
| KDA+ (arXiv:2611.34051) | GDN-2의 순환 상태 불안정을 분석하고 대칭 갱신으로 완화합니다. vault 노트 제목은 "Stable Gated DeltaNet-2"라서 같은 ID의 제목이 다릅니다(5절). | 학습 스텝별 상태 노름 곡선 |
| FG²-GDN (arXiv:2604.19021), Kaczmarz Linear Attention (arXiv:2605.08587), MDN (arXiv:2605.05838) | delta rule의 학습률·쓰기 계수·모멘텀을 바꾼 변형입니다. | 손잡이 표에 한 행씩 추가 |
| SpectralShift (arXiv:2609.14320) | GDN의 스펙트럼 재매개변수화로 문맥 창 확장을 다룹니다. | 감쇠 스펙트럼 분포 이동 그림 |
| DeltaLog (arXiv:2608.15533) | linear attention decode에서 상태 물질화를 미룹니다. ReplaySSM과 같은 문제의식입니다. | ReplaySSM과 같은 HBM 바이트 막대 |

vault에 있는 2026년 delta 변형(QED arXiv:2608.13668, Kronecker Delta arXiv:2610.26834, Kalman Delta arXiv:2609.07816, MHLA arXiv:2601.07832, DAMI arXiv:2610.41994, SWGDN arXiv:2611.33257)도 같은 "쓰기·전이 손잡이" 표에 한 행씩 넣으면 됩니다. 노트는 `Architectures/Attention/Subquadratic-Linear/`에 있습니다.

## 5. 확인하지 못한 점

- Mamba-3와 Gated DeltaNet-2를 채택한 프런티어 오픈 모델은 찾지 못했습니다. Nemotron 3 Ultra(arXiv:2606.15007)도 Mamba-2를 쓴다고 vault 노트와 검색 결과가 말합니다. 그래서 두 논문은 채택이 아니라 기준 1(새 갈래)로 필수에 넣었습니다.
- Raon-1 mini의 RDA가 KDA + GDN-2식 erase·write 분리라는 서술은 모델 카드 한 문장에 근거한 추정이며 기술 보고서는 확인하지 못했습니다.
- arXiv:2611.34051의 제목이 검색 결과("KDA+: Understanding and Mitigating Recurrent State Instability")와 vault 노트("Stable Gated DeltaNet-2...")에서 다릅니다. 버전에 따라 제목이 바뀌었는지 원문을 확인하지 못했습니다.
- Kimi K3 arXiv:2607.24653은 서드파티 저장소가 인용한 ID이며, arxiv.org 페이지는 직접 열지 않았습니다. 공식 보고서는 MoonshotAI/Kimi-K3 GitHub PDF입니다.
- Qwen3.5와 Qwen3.8의 공식 기술 보고서(arXiv)는 찾지 못했습니다. GDN 채택 근거는 HF model card입니다.
- 2026년 11~12월에 나온 새 순환식 중 GDN-2·KDA를 확실히 넘는다고 확인된 논문은 검색으로 찾지 못했습니다. 이 기간은 arXiv 목록을 직접 훑어야 빠짐없이 확인할 수 있습니다.
- 4절 추가 후보 중 DeltaProduct, FoX, PaTH의 ID는 기억에 근거하며 이번 조사에서 arXiv 페이지로 다시 확인하지 않았습니다.

## 6. 사용자 결정(2026-12-20)

- RWKV-7: 필수에서 뺀다(프런티어 채택 없음, DPLR 설명은 KDA로).
- Kimi K3의 KDA 개선: 독립 항목에서 KDA 항목으로 합친다.
- Zoology: Hybrid 계보(04)로 옮긴다.
- 필수는 12편.
