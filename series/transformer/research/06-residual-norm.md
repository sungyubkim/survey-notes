# 06. Residual·Normalization 계보 조사

조사 기준일은 2026-12-18입니다. "vault 노트 경로"는 Papers vault 루트 기준 상대 경로입니다. 채택 근거 열의 "Raschka gallery"는 Sebastian Raschka의 LLM Architecture Gallery[1]를 가리킵니다.

## 1. 계보 요약

이 계보는 "깊이 방향으로 정보와 gradient를 어떻게 흘릴 것인가"를 다룹니다. 한 층의 갱신을 `h_{l+1} = A(h_≤l, f_l(·))`로 쓰면, 2017~2024년의 연구는 대부분 단일 stream 등가중 덧셈을 유지한 채 Norm의 위치(Post-LN → Pre-LN → Peri-LN·OLMo 2식 post-norm-inside)와 residual branch의 크기(DeepNorm, ReZero, LayerScale)를 바꿨습니다. Norm 연산 자체는 LayerNorm → RMSNorm으로 단순해졌고, 2024~2025년에는 nGPT·DyT처럼 Norm을 없애거나 대체하는 갈래가 생겼습니다. 2025~2026년에는 집계 연산자 A 자체를 바꾸는 두 축이 프런티어에 들어갔습니다. 첫째 축은 stream을 n개로 넓히고 혼합을 제약하는 쪽(Hyper-Connections → mHC → DeepSeek-V4, Qwen3.8-Next의 Gated Residuals)이고, 둘째 축은 이전 층 출력들을 골라 읽는 쪽(DenseFormer·Value Residual → Attention Residuals → Kimi K3)입니다. 2026년 하반기 연구는 두 축의 결합(DAR, MSAR)과 HC의 비용·확장성 개선(xHC, TPHC, SimpleHC, GHC)에 몰려 있습니다.

## 2. 계보도

```
ResNet/Highway (2015) identity skip
  └── Transformer (2017) Post-LN: LN(x + F(x))
        ├── Pre-LN: x + F(LN(x))  [Wang et al. 2019, GPT-2; 이론 Xiong et al. 2020]
        │     ├── Norm 연산 단순화: RMSNorm (2019) → Llama·Qwen·DeepSeek 기본값
        │     ├── Norm 추가 배치
        │     │     ├── Sandwich-LN (CogView 2021), NormFormer (2021)
        │     │     │     └── Gemma 2/3 pre+post RMSNorm → Peri-LN (2025) 명명·분석
        │     │     ├── OLMo 2 (2025) post-norm-inside + QK-Norm
        │     │     └── 깊이별 혼합: Mix-LN (2024), HybridNorm (2025), LayerNorm Scaling/Curse of Depth (2025),
        │     │           SiameseNorm (2026), KEEL (2026)
        │     ├── Parallel residual: GPT-J (2021), PaLM (2022)
        │     └── Norm 제거·대체: nGPT (2024) 초구면, DyT (2025) tanh, Derf (2025) erf, BHyT (2026)
        ├── Post-LN 살리기
        │     ├── Admin (2020) 초기화로 증폭 억제
        │     ├── DeepNorm/DeepNet (2022) skip 확대 + branch 초기화 축소 → GLM-130B
        │     └── ResiDual (2023) Pre/Post 두 경로 병행
        └── branch 스케일 초기화 (Norm 없이 또는 Norm과 함께)
              Fixup (2019) → SkipInit (2020) → ReZero (2020) → LayerScale (CaiT 2021)

집계 연산자 A 바꾸기 (2024~2026)
  축 1: stream을 넓히고 혼합을 제약
    Hyper-Connections (2024) n-stream + pre/post/res 행렬
      ├── Frac-Connections (2025) n<1 분할판
      ├── mHC (2025) H^res를 doubly stochastic으로(Sinkhorn) → DeepSeek-V4 (2026) 프로덕션
      │     └── KromHC (2026), Spectral-Sphere HC (2026), cmHC (2026), Hyperloop (2026)
      ├── Virtual Width Networks (2025) GHC로 embedding 폭 분리
      ├── Gated Residuals: Qwen3.8-Next (2026) 혼합 행렬 없는 4-stream 게이트 → Qwen4
      │     └── GatedNorm / residual sink (2026)
      └── 비용·확장성: xHC N=16 (2026), TPHC (2026), SimpleHC (2026), GHC (2026), HiRes (2026)
  축 2: 이전 층 출력을 골라 읽기 (depth 방향 attention)
    DenseNet (2016) → DenseFormer (2024) 정적 가중 평균
      ├── Value Residual / ResFormer (2024) 첫 층 V를 모든 층에
      ├── LAuReL (2024), DeepCrossAttention (2025), MUDDFormer (2025) 입력 의존 가중
      └── Attention Residuals (2026) depth softmax, Block AttnRes → Kimi K3 (2026) 프로덕션
            ├── MoDA (2026) 시퀀스 KV와 depth KV를 한 softmax로
            ├── MSAR (2026) depth 방향 multi-head
            └── 두 축 결합: Dual Attention Residuals (2026), Loom attention (2026)
```

## 3. 논문 표

### 3.1 기준점과 Norm 위치

| 순서 | 논문(연도, ID) | contribution(앞 방법 대비 변화) | 시각화 아이디어 | 채택 근거 | vault 노트 경로 | 필수/선택 |
|---|---|---|---|---|---|---|
| 1 | Attention Is All You Need, Post-LN (2017, [1706.03762](https://arxiv.org/abs/1706.03762)) | sublayer 출력에 residual을 더한 뒤 LayerNorm을 거는 `LN(x + F(x))` 블록을 정의합니다. | 블록도에서 LN이 덧셈 뒤 주 경로 위에 놓여 identity 경로가 매 층 LN을 통과하는 모습, 층 수 L에 따른 gradient norm 곡선(얕은 층에서 소실). | 원본 Transformer, BERT, 초기 T5(미확인). | `Models/Google/Attention-Is-All-You-Need.md` | 필수 |
| 2 | Highway Networks (2015, [1505.00387](https://arxiv.org/abs/1505.00387)) / ResNet identity mapping (2016, [1603.05027](https://arxiv.org/abs/1603.05027)) | gate로 섞던 skip을 identity 덧셈으로 단순화하고, 활성 함수를 branch 안으로 옮긴 pre-activation이 깊은 학습을 쉽게 함을 보입니다. | Highway의 `T·F + (1-T)·x` 게이트와 ResNet의 `x + F` 덧셈을 나란히, 펼친 gradient 식에서 상수 1 항이 남는 부분 강조. | Pre-LN 발상의 선행 연구. | `Architectures/Hyper-Connections/Highway-Networks.md` | 선택 |
| 3 | On Layer Normalization in the Transformer Architecture (2020, [2002.04745](https://arxiv.org/abs/2002.04745)) | Pre-LN `x + F(LN(x))`에서 초기 gradient가 층 수와 무관하게 유계임을 보여 warmup 없이 학습할 근거를 줍니다. Pre-LN 자체는 Wang et al. 2019([1906.01787](https://arxiv.org/abs/1906.01787))와 GPT-2가 먼저 썼습니다. | Post-LN과 Pre-LN 블록도를 좌우로, 층별 gradient norm 막대(Post-LN은 출력 쪽에 몰림, Pre-LN은 고름). | GPT-2/3 이후 decoder 기본값. Llama, Qwen, DeepSeek-V3, Kimi K2의 Pre-RMSNorm(미확인). | `Analysis/General-Theory/On-Layer-Normalization-in-the-Transformer-Architecture.md` | 필수 |
| 4 | Understanding the Difficulty of Training Transformers, Admin (2020, [2004.08249](https://arxiv.org/abs/2004.08249)) | Post-LN 불안정의 원인을 gradient 소실이 아니라 residual branch 의존이 커지며 출력 변화가 증폭되는 현상으로 진단하고 초기화로 억제합니다. | 층별 출력 변화량 `‖ΔF‖` 증폭 곡선. | 현행 LLM 채택 미확인. | 없음 | 선택 |
| 5 | RMSNorm (2019, [1910.07467](https://arxiv.org/abs/1910.07467)) | LayerNorm에서 평균 빼기와 bias를 없애고 RMS로만 나눕니다. | 벡터 하나에 LN(중심 이동 + 스케일)과 RMSNorm(스케일만)을 적용한 2D 산점도 비교. | Llama 1~3, Qwen, DeepSeek, Kimi, Gemma(Raschka gallery). | `Architectures/Normalization/RMSNorm.md` | 필수 |
| 6 | Gemma 2 sandwich norm (2024, [2408.00118](https://arxiv.org/abs/2408.00118)) | sublayer 입력과 출력 양쪽에 RMSNorm을 두는 `x + RMSNorm(F(RMSNorm(x)))`를 대형 LLM에 씁니다. 선행형은 CogView Sandwich-LN([2105.13290](https://arxiv.org/abs/2105.13290))과 NormFormer([2110.09456](https://arxiv.org/abs/2110.09456))입니다. | 한 블록에 LN이 놓일 수 있는 자리 네 곳(Post, Pre, Peri, post-norm-inside)을 번호로 표시한 그림. | Gemma 2, Gemma 3, Gemma 4(vault Gemma-4 노트), Kolibri(vault). | `Models/Google/Gemma-2.md` | 필수 |
| 7 | OLMo 2 (2025, [2501.00656](https://arxiv.org/abs/2501.00656)) | Pre-LN을 sublayer 출력 쪽 RMSNorm `x + RMSNorm(F(x))`로 바꾸고 QK-Norm과 z-loss를 더해 loss spike를 없앱니다. | OLMo-0424와 OLMo 2의 학습 곡선(spike 유무)과 두 블록도 비교. | OLMo 2, OLMo 3(Raschka gallery QK-Norm 페이지). | 없음(OLMo 1은 `Models/AI2/OLMo.md`) | 필수 |
| 8 | Peri-LN (2025, [2502.02732](https://arxiv.org/abs/2502.02732)) | Gemma식 입출구 Norm을 Peri-LN으로 이름 붙이고, Pre-LN의 hidden state 분산 폭증을 출구 Norm이 억제함을 분석합니다. | 층 깊이별 hidden state norm 곡선(Pre-LN은 지수적 증가, Peri-LN은 평탄). | Gemma 2/3이 사실상 같은 구조(미확인). | `Architectures/Normalization/Peri-LN-Revisiting-Normalization-Layer-in-the-Transformer-Architecture.md` | 필수 |
| 9 | Mix-LN (2024, [2412.13795](https://arxiv.org/abs/2412.13795)) | 얕은 층은 Post-LN, 깊은 층은 Pre-LN으로 섞어 Pre-LN에서 깊은 층이 놀던 문제를 완화합니다. | 층 스택을 두 색으로 칠하고 층별 gradient norm·층 제거 시 성능 하락 막대 비교. | 채택 미확인. ICLR 2025. | 없음 | 선택 |
| 10 | The Curse of Depth, LayerNorm Scaling (2025, [2502.05795](https://arxiv.org/abs/2502.05795)) | Pre-LN 출력 분산이 깊이에 따라 커져 깊은 층이 항등에 가까워지는 현상을 규명하고 LN 출력에 `1/√ℓ`을 곱합니다. | 층별 "제거해도 성능이 안 떨어지는 정도" 막대와 분산 곡선. | 채택 미확인. | `Architectures/Hyper-Connections/The-Curse-of-Depth-in-Large-Language-Models.md` | 선택 |
| 11 | HybridNorm (2025, [2503.04598](https://arxiv.org/abs/2503.04598)) | attention 안은 QKV-Norm, FFN은 Post-Norm으로 한 블록 안에서 두 배치를 섞습니다. | 블록 내부 Norm 위치를 색으로 구분한 도식. | 채택 미확인. | `Architectures/Normalization/HybridNorm-Towards-Stable-and-Efficient-Transformer-Training-via-Hybrid-Normalization.md` | 선택 |
| 12 | Transformers Get Stable, 신호 전파 이론 (2024, [2403.09635](https://arxiv.org/abs/2403.09635)) | forward·backward 신호 전파를 end-to-end로 분석해 DeepScaleLM 초기화·스케일을 제시합니다. | 층별 forward 분산과 backward gradient 분산 곡선. | 채택 미확인. | `Architectures/Normalization/Transformers-Get-Stable-An-End-to-End-Signal-Propagation-Theory-for-Language-Models.md` | 선택 |

### 3.2 branch 스케일과 Post-LN 복원

| 순서 | 논문(연도, ID) | contribution | 시각화 아이디어 | 채택 근거 | vault 노트 경로 | 필수/선택 |
|---|---|---|---|---|---|---|
| 13 | ReZero (2020, [2003.04887](https://arxiv.org/abs/2003.04887)) (선행: Fixup [1901.09321](https://arxiv.org/abs/1901.09321), SkipInit [2002.10444](https://arxiv.org/abs/2002.10444)) | residual branch에 0으로 초기화한 스칼라 α를 곱해 학습 초기 네트워크를 항등 함수로 만들고 Norm 없이도 학습합니다. | α가 0에서 자라는 학습 곡선과, 초기 상태 블록도에서 F 경로가 회색으로 꺼진 그림. | 소형 실험 위주(미확인). 프런티어 채택 미확인. | 없음 | 필수 |
| 14 | LayerScale / CaiT (2021, [2103.17239](https://arxiv.org/abs/2103.17239)) | 스칼라 대신 채널별 대각 λ(초기 1e-4 수준)를 branch 출력에 곱합니다. | `diag(λ)` 벡터를 채널 막대로, 학습 전후 λ 분포 히스토그램. | CaiT, DINOv2 등 ViT(미확인). LLM 채택 미확인. | 없음 | 필수 |
| 15 | DeepNet / DeepNorm (2022, [2203.00555](https://arxiv.org/abs/2203.00555)) | Post-LN을 유지하며 skip에 α>1을 곱하고 branch 초기화를 β<1로 줄여 1000층까지 학습합니다. | `LN(α·x + F(x))` 블록도와, 층 수에 따른 모델 업데이트 크기 상계 곡선(Post-LN 발산 vs DeepNorm 유계). | GLM-130B가 DeepNorm 채택(GLM-130B 보고서 [2210.02414](https://arxiv.org/abs/2210.02414), 원문 미대조). | `Architectures/Normalization/DeepNet-Scaling-Transformers-to-1000-Layers.md` | 필수 |
| 16 | Parallel residual: GPT-J (2021), PaLM (2022, [2204.02311](https://arxiv.org/abs/2204.02311)) | attention과 MLP가 같은 `LN(x)`를 읽어 `x + Attn(LN x) + MLP(LN x)`로 병렬 계산합니다. | 직렬 블록과 병렬 블록 데이터 흐름 비교, 커널 fuse 지점 표시. | GPT-J, GPT-NeoX, PaLM(미확인). 최근 프런티어 채택은 드묾. | 없음 | 선택 |
| 17 | ResiDual (2023, [2304.14802](https://arxiv.org/abs/2304.14802)) | Pre-LN 경로와 정규화하지 않는 누적 경로를 함께 유지해 두 방식의 장점을 합칩니다. | 두 줄 residual 경로(`x^ln`, `x^d`)를 서로 다른 색으로, 마지막에 합류하는 그림. | 채택 미확인. | 없음 | 선택 |
| 18 | KEEL: Post-LayerNorm Is Back (2026, [2601.19895](https://arxiv.org/abs/2601.19895)) | Post-LN의 ResNet식 residual을 Highway식 연결로 바꾸고 branch에 α=L 스케일과 추가 LN을 둬 1000층 이상에서 안정 학습합니다. | 층 수 대 학습 안정성(발산 여부) 격자와 블록도. | DepthBench(2026, [2609.32534](https://arxiv.org/abs/2609.32534))가 비교 기준으로 사용. 모델 채택 미확인. | `Architectures/Hyper-Connections/KEEL-Post-LayerNorm-Is-Back.md` | 선택 |
| 19 | SiameseNorm (2026, [2602.08064](https://arxiv.org/abs/2602.08064)) | 파라미터를 공유하는 Pre-Norm stream과 Post-Norm stream 두 개를 병행합니다. | 두 stream이 같은 F를 공유하며 한쪽만 Norm을 거치는 도식. | 채택 미확인. | `Architectures/Normalization/SiameseNorm-Breaking-the-Barrier-to-Reconciling-Pre-Post-Norm.md` | 선택 |

### 3.3 Norm 제거·대체

| 순서 | 논문(연도, ID) | contribution | 시각화 아이디어 | 채택 근거 | vault 노트 경로 | 필수/선택 |
|---|---|---|---|---|---|---|
| 20 | nGPT (2024, [2410.01131](https://arxiv.org/abs/2410.01131)) | 모든 hidden·가중치 벡터를 단위 초구면 위에 두고 residual 갱신을 구면 위 보간으로 바꿉니다. | 구면 위 점이 eigen learning rate만큼 다음 점으로 이동하는 3D 그림. | 채택 미확인. | `Models/Hybrid-Architectures/nGPT-Normalized-Transformer-with-Representation-Learning-on-the-Hypersphere.md` | 선택 |
| 21 | Transformers without Normalization, DyT (2025, [2503.10622](https://arxiv.org/abs/2503.10622)) | Norm 층을 element-wise `γ·tanh(αx) + β`로 바꿔 통계 계산을 없앱니다. | LN 입력-출력 산점도가 tanh 모양 S자임을 보이는 그림과 DyT 곡선 겹치기. | 채택 미확인. Norm-free 갈래의 기준점. | `Architectures/Normalization/Transformers-without-Normalization-Dynamic-Tanh.md` | 필수 |
| 22 | Derf (2025, [2512.10938](https://arxiv.org/abs/2512.10938)) | point-wise 함수 설계 공간을 탐색해 `γ·erf(αx + s) + β`를 제안합니다. | tanh, erf 곡선과 네 가지 속성(영점 중심, 유계, 중심 민감도, 단조) 체크표. | 채택 미확인. | `Architectures/Normalization/Stronger-Normalization-Free-Transformers-Derf.md` | 선택 |

### 3.4 축 1: stream을 넓히고 혼합을 제약

| 순서 | 논문(연도, ID) | contribution | 시각화 아이디어 | 채택 근거 | vault 노트 경로 | 필수/선택 |
|---|---|---|---|---|---|---|
| 23 | Hyper-Connections (2024, [2409.19606](https://arxiv.org/abs/2409.19606)) | hidden을 n개 stream `[n, C]`로 복제하고, 학습되는 `H^pre(1×n)`, `H^post(n×1)`, `H^res(n×n)`로 읽기·쓰기·stream 간 혼합을 합니다. 정적(SHC)과 입력 의존(DHC) 두 형태가 있습니다. | `[n, C]` residual 행렬이 `H^pre`로 `[1, C]`로 줄어 F에 들어가고, 출력이 `H^post`로 n개 stream에 다시 뿌려지는 shape 흐름도. n=1이면 표준 residual이 되는 특수형도 한 칸에. | OLMo·OLMoE DHC×4 실험(미확인). ByteDance 프로덕션 적용은 미확인. | `Architectures/Hyper-Connections/Hyper-Connections.md` | 필수 |
| 24 | Frac-Connections (2025, [2503.14125](https://arxiv.org/abs/2503.14125)) | stream을 늘리는 대신 hidden을 n<1 조각으로 나눠 HC의 메모리 비용을 없앱니다. | `[n, C]` 확장 vs `[1/n 조각 × C/n]` 분할 shape 비교. | 7B MoE 3T token 실험(논문). 채택 미확인. | 없음 | 선택 |
| 25 | mHC (DeepSeek, 2025, [2512.24880](https://arxiv.org/abs/2512.24880)) | `H^res`를 Sinkhorn-Knopp(20회)으로 doubly stochastic 행렬에 투영해, 깊이 방향 합성곱이 identity 성질(행·열 합 1, spectral norm ≤ 1)을 지키게 합니다. | 층을 거칠 때 합성 행렬 `∏H^res`의 Amax gain이 HC에서는 3000까지 치솟고 mHC에서는 1 근처에 머무는 곡선, Birkhoff polytope 안으로 투영하는 기하 그림, HBM I/O 표. | DeepSeek-V4-Flash·Pro(hc_mult=4), DeepSeek-V4.1-Flash, ERNIE 5.5 Flash Base(Raschka gallery). | `Architectures/Hyper-Connections/mHC-Manifold-Constrained-Hyper-Connections.md` | 필수 |
| 26 | DeepSeek-V4 기술 보고서 (2026, [2606.19348](https://arxiv.org/abs/2606.19348)) | mHC를 모든 attention·MoE sublayer에 감싸 1.6T 프로덕션 규모에 처음 적용하고, fused kernel·재계산·DualPipe 연동으로 비용을 낮춥니다. | V3 블록과 V4 블록 비교: residual mixing, pre-block mixing, post-block mixing 세 지점과 최종 HyperHead 합류. | DeepSeek-V4(vault). | `Models/DeepSeek/DeepSeek-V4.md` | 필수 |
| 27 | On the Design of Qwen3.8-Next Architecture, Gated Residuals (2026, [2608.30320](https://arxiv.org/abs/2608.30320)) | 4-stream으로 넓히되 혼합 행렬과 doubly stochastic 제약 없이, element-wise sigmoid read gate(`x = ¼Σ g_i ⊙ RMSNorm(R_i)`)와 stream별 스칼라 write gate(`R_i += s_i·y`, s_i∈(0,2))만 둡니다. | mHC와 GR의 블록도를 좌우로 놓고 `n×n` 혼합 행렬이 사라진 자리, gate 네트워크 shape(10240 → 320 → 10240) 표시. | Qwen3.8-Flash-Next 125B-A6B, Qwen4 35B-A3B(Raschka gallery, Alibaba Cloud 블로그). gallery는 GLM-5.4도 GR로 분류하나 vault GLM-5.4 노트는 loop용 damp gate만 기술해 미확인. | 없음 | 필수 |
| 28 | Virtual Width Networks (2025, [2511.11238](https://arxiv.org/abs/2511.11238)) | GHC로 embedding 폭을 backbone 폭과 분리해, 넓은 residual을 좁은 sublayer에 압축해 넣고 다시 펼칩니다. | 넓은 residual 막대와 좁은 attention/FFN 막대 사이 압축·복원 화살표. | 채택 미확인. | `Architectures/Hyper-Connections/Virtual-Width-Networks.md` | 선택 |
| 29 | xHC (2026, [2607.14530](https://arxiv.org/abs/2607.14530)) | 다중 스케일 depthwise conv로 write 기저를 넓히고 N개 stream 중 k=4개만 혼합·갱신하는 희소 구조로 N=16까지 확장합니다. | N=16 stream 격자에서 갱신되는 k개만 강조, N에 따른 loss와 비용 곡선. | 채택 미확인. | `Architectures/Hyper-Connections/xHC-Expanded-Hyper-Connections.md` | 선택 |
| 30 | TPHC (2026, [2611.23026](https://arxiv.org/abs/2611.23026)) | TP shard와 stream을 짝지어, all-reduce로 합치던 shard별 부분 출력을 stream별 write로 남깁니다. | TP rank별 부분합이 all-reduce 대신 각자 stream으로 들어가는 통신 그림. | 채택 미확인. | `Architectures/Hyper-Connections/TPHC-Improving-Hyper-Connections-with-Tensor-Parallel-Grouped-Updates.md` | 선택 |
| 31 | SimpleHC (2026, [2611.05984](https://arxiv.org/abs/2611.05984)) | HC를 read gate·write gate·residual mixing으로 분해해 혼합 행렬을 없앤 단순 구조를 제안하고 K=4 sublayer 게이트를 한 번에 계산합니다. | 세 요소 ablation 표를 블록으로 켜고 끄는 그림. | 채택 미확인. | `Architectures/Hyper-Connections/On-the-Design-of-Hyper-Connections-Simplification-Stability-and-Scalability.md` | 선택 |
| 32 | cmHC (2026, [2611.27193](https://arxiv.org/abs/2611.27193)) | 순열 기저를 평활화해 Birkhoff polytope 안쪽으로 수축시켜, mHC의 under-mixing을 파라미터 추가 없이 막습니다. | polytope 꼭짓점(순열)에서 내부로 당겨지는 기하 그림. | 채택 미확인. | `Architectures/Hyper-Connections/cmHC-Balancing-Stream-Mixing-in-Hyper-Connections-via-Geometric-Contraction.md` | 선택 |
| 33 | Hierarchical Residuals, HiRes (2026, [2610.41711](https://arxiv.org/abs/2610.41711)) | 블록 안은 d차원 Pre-Norm, 블록 사이는 D>d 차원 Post-Norm 바깥 residual로 두어 residual 폭과 연산 폭을 분리합니다. | 두 겹 residual(안쪽 좁음, 바깥쪽 넓음) 동심 도식. | 채택 미확인. | `Architectures/Hyper-Connections/Hierarchical-Residuals-A-Minimalist-Decoupling-of-Residual-Width-from-Compute-Width.md` | 선택 |

### 3.5 축 2: 이전 층 출력을 골라 읽기

| 순서 | 논문(연도, ID) | contribution | 시각화 아이디어 | 채택 근거 | vault 노트 경로 | 필수/선택 |
|---|---|---|---|---|---|---|
| 34 | DenseNet (2016, [1608.06993](https://arxiv.org/abs/1608.06993)) | 모든 이전 층 출력을 concat해 다음 층 입력으로 씁니다. | 층 사이 모든 쌍을 잇는 dense 연결 그림. | CNN 원조. | `Architectures/Hyper-Connections/Densely-Connected-Convolutional-Networks.md` | 선택 |
| 35 | DenseFormer (2024, [2402.02622](https://arxiv.org/abs/2402.02622)) | 각 블록 뒤에 이전 모든 층 출력의 정적 스칼라 가중 평균(DWA)을 둡니다. | `[L, L]` 하삼각 DWA 가중치 heatmap(학습 후 패턴). | 채택 미확인. | 없음 | 필수 |
| 36 | Value Residual Learning / ResFormer (2024, [2410.17897](https://arxiv.org/abs/2410.17897)) | 첫 층의 V를 모든 층 attention의 V에 섞어 넣어, hidden 전체가 아니라 value 경로에만 skip을 둡니다. | attention 블록 안 V 입력에 첫 층 `V_1`이 λ로 섞이는 화살표, 층별 attention 집중도 비교. | 프런티어 채택 없음(미확인). modded-nanogpt speedrun 채택은 미확인. | 없음 | 필수 |
| 37 | LAuReL (2024, [2411.07501](https://arxiv.org/abs/2411.07501)) | residual을 학습 스칼라·저랭크 변환·이전 층 출력 조합으로 일반화한 drop-in 대체를 제안합니다(ICML 2025). | `x + F(x)`를 `α·F(x) + g(x, x_<l)`로 바꾸는 식 대비와 세 변형(RW, LR, PA) 도식. | Gemma 3n 채택설은 미확인. | 없음 | 선택 |
| 38 | DeepCrossAttention (2025, [2502.06785](https://arxiv.org/abs/2502.06785)) | 이전 층 출력을 입력 의존 가중으로 조합하고 Q·K·V에 서로 다른 조합을 씁니다. | Q, K, V 세 입력이 각기 다른 depth 가중치로 만들어지는 그림. | 채택 미확인. | `Architectures/Hyper-Connections/DeepCrossAttention-Supercharging-Transformer-Residual-Connections.md` | 선택 |
| 39 | MUDDFormer (2025, [2502.12170](https://arxiv.org/abs/2502.12170)) | Q·K·V·R 네 경로마다 token별 동적 dense 연결 가중치를 만듭니다. | 4경로 dense 연결을 색으로 구분한 도식. | 2.8B급 실험(미확인). 채택 미확인. | 없음 | 선택 |
| 40 | Attention Residuals (Kimi, 2026, [2603.15031](https://arxiv.org/abs/2603.15031)) | 이전 층 출력들 위에서 층별 pseudo-query로 depth 방향 softmax를 계산해 `h_l = Σ α_{i→l} v_i`로 읽고, Block AttnRes로 저장을 O(Ld)에서 O(Nd)로 줄입니다. 표준 residual·HC를 depth 방향 linear attention으로 보는 통일 관점을 제시합니다. | 시간 축 attention과 depth 축 attention을 90도 돌려 겹치는 쌍대성 그림, 층별 α heatmap, Block AttnRes에서 블록 경계마다 한 칸씩만 저장하는 메모리 그림. | Kimi Linear 48B 1.4T token 실험, Kimi K3 프로덕션(vault K3). Raschka gallery는 Kimi K3.1 Pro 등도 AttnRes로 분류. | `Architectures/Hyper-Connections/Attention-Residuals.md` | 필수 |
| 41 | Kimi K3 기술 보고서 (2026, [2607.24653](https://arxiv.org/abs/2607.24653)) | Block AttnRes(약 8블록)를 KDA·Stable LatentMoE와 함께 2.8T 모델에 넣습니다. | K3 대형 블록(KDA 3 + Gated MLA 1) 위에 block 경계 α, w가 붙는 구조도. | Kimi K3(vault). | `Models/Moonshot/Kimi-K3-Open-Frontier-Intelligence.md` | 필수 |
| 42 | Mixture-of-Depths Attention, MoDA (2026, [2603.15619](https://arxiv.org/abs/2603.15619)) | attention head가 시퀀스 KV와 이전 층 depth KV를 하나의 softmax로 함께 봅니다. | `[T + L]` 길이로 늘어난 key 축 그림. | 채택 미확인. | `Architectures/Hyper-Connections/Mixture-of-Depths-Attention.md` | 선택 |
| 43 | Dual Attention Residuals (2026, [2607.18730](https://arxiv.org/abs/2607.18730)) | 다중 stream(축 1)과 history 검색(축 2)을 결합해 stream마다 자기 history와 부분합을 갖게 합니다. | stream 0/1이 각자 history H와 부분합 P를 갖고 융합 뒤 β로 다시 쓰는 도식. | 연구 규모(미확인). | 없음 | 선택 |
| 44 | Multi-Stream Attention Residuals, MSAR (2026, [2610.13630](https://arxiv.org/abs/2610.13630)) | AttnRes를 depth 방향 multi-head로 넓히고, head 다양성을 시퀀스 축 depthwise conv(커널 4·8·12)에서 얻습니다. | 한 소스가 conv로 4개 stream이 되는 shape 흐름. | 채택 미확인. | `Architectures/Hyper-Connections/Multi-Stream-Attention-Residuals.md` | 선택 |

## 4. 2025~2026 추가 후보(vault에 없던 논문)

vault에 노트나 언급이 없는 논문만 모았습니다.

| 논문(연도, ID) | 내용 | 넣을 자리 | 판단 |
|---|---|---|---|
| Gated Residuals, Qwen3.8-Next 설계 보고서 (2026, 2608.30320), 표 27 | 혼합 행렬 없는 4-stream gate | §3.4 | 필수 |
| OLMo 2 (2025, 2501.00656), 표 7 | post-norm-inside + QK-Norm. vault 노트 없음 | §3.1 | 필수 |
| Mix-LN (2024, 2412.13795), 표 9 | 층 깊이별 Post/Pre 혼합 | §3.1 | 선택 |
| LAuReL (2024, 2411.07501), 표 37 | 일반화 residual | §3.5 | 선택 |
| A Unified View of Attention and Residual Sinks, GatedNorm (2026, [2601.22966](https://arxiv.org/abs/2601.22966)) | RMSNorm 뒤 가벼운 gate로 residual stream의 outlier(residual sink)를 줄이고 양자화를 돕습니다. Qwen 블로그는 GR이 HC와 GatedNorm의 결합이라고 설명합니다(검색 요약 기준, 원문 미대조). | §3.4 표 27 옆 | 선택 |
| KromHC (2026, [2601.21579](https://arxiv.org/abs/2601.21579)) | Kronecker 곱 residual 행렬로 doubly stochastic을 유지하는 mHC 변형. ICML 2026 | §3.4 | 선택 |
| Spectral-Sphere-Constrained Hyper-Connections (2026, [2603.20896](https://arxiv.org/abs/2603.20896)) | 혼합 행렬 제약을 spectral sphere로 바꾼 HC 변형 | §3.4 | 선택 |
| GHC: Expanding Residual Interfaces in Hyper-Connections (2026, [2611.31350](https://arxiv.org/abs/2611.31350)) | HC의 읽기·쓰기 interface 확장. 430M에서 Pre-Norm 대비 35% 학습 효율 주장 | §3.4 | 선택 |
| Bounded Hyperbolic Tangent, BHyT (2026, [2601.09719](https://arxiv.org/abs/2601.09719)) | Pre-LN을 유계 tanh로 대체, DyT보다 깊이 방향 성장 억제 주장 | §3.3 | 선택 |
| MXNorm (2026, [2603.13180](https://arxiv.org/abs/2603.13180)) | MXFP8 cast의 block scale로 RMS를 추정하는 RMSNorm 대체 | §3.3 | 선택 |
| DepthBench (2026, [2609.32534](https://arxiv.org/abs/2609.32534)) | Pre-LN, DeepNorm, KEEL, HC 등 residual 설계를 계산 깊이 관점에서 비교하는 벤치마크. deck 정리용 참고 | 참고 | 선택 |
| mHC for Parameter-Efficient Finetuning (2026, [2607.18130](https://arxiv.org/abs/2607.18130)) | mHC를 PEFT에 적용 | 범위 밖 참고 | 선택 |

vault에 있는 2025~2026 논문(KEEL, SiameseNorm, HybridNorm, Curse of Depth, DyT, Derf, xHC, TPHC, SimpleHC, cmHC, HiRes, VWN, MoDA, MSAR, Hyperloop, Loom attention)은 위 표에 대부분 넣었습니다. Hyperloop Transformers([2604.21254](https://arxiv.org/abs/2604.21254), loop 단위 mHC)와 Loom attention([2611.30634](https://arxiv.org/abs/2611.30634), head 출력을 depth 방향 matrix memory로 두는 두 번째 residual stream)은 looped transformer·attention 계보와 겹쳐 선택 후보로만 남깁니다.

## 5. 확인하지 못한 점

- GLM-130B의 DeepNorm 채택, CaiT 외 DINOv2의 LayerScale 채택은 기억에 기댄 것이며 원문과 대조하지 않았습니다.
- Value Residual의 modded-nanogpt 채택, LAuReL의 Gemma 3n 채택은 확인하지 못했습니다.
- Gated Residuals의 수식과 shape는 Raschka gallery 페이지 기준입니다. Qwen3.8-Next 보고서 PDF 원문은 읽지 않았습니다. GLM-5.4가 GR을 쓰는지는 gallery와 vault 노트가 어긋나 미확인으로 남깁니다.
- Raschka gallery의 Attention Residuals 페이지는 "공개 모델 중 AttnRes 채택 없음"이라고 적어 vault의 Kimi K3 채택 기술과 어긋납니다. 페이지 갱신 시점 차이로 보이지만 확인하지 못했습니다.
- ByteDance Doubao의 HC 프로덕션 적용 여부는 확인하지 못했습니다.
- Pre-LN의 최초 제안자는 Wang et al. 2019와 tensor2tensor·GPT-2 구현 중 어느 쪽을 원조로 볼지 문헌마다 다릅니다.
- 2026년 11~12월 arXiv 논문은 검색 노출이 적어 누락이 있을 수 있습니다. 특히 GHC, cmHC, TPHC, SimpleHC처럼 2611 번대 논문은 날짜 메타데이터가 검색 결과마다 달랐습니다.
- GPT-J·PaLM parallel residual, Gemma 2 sandwich norm의 선행형(CogView, NormFormer)은 별도 행을 두지 않고 해당 행 안에서만 언급했습니다.

## References

- [1] Sebastian Raschka, LLM Architecture Gallery: https://sebastianraschka.com/llm-architecture-gallery/ (Gated Residuals, Attention Residuals, QK-Norm 페이지 포함)

## 6. 사용자 결정(2026-12-21)

- 묶음: 동기 / Norm 위치(Post-LN → Pre-LN → Gemma 2 sandwich·OLMo 2·Peri-LN) / Norm 종류(LayerNorm → RMSNorm → DyT) / 초기화·스케일(ReZero → LayerScale → DeepNorm) / stream 넓히기(Hyper-Connections → mHC + DeepSeek-V4 → Gated Residuals) / 깊이 방향 검색(DenseFormer → Value Residual → AttnRes + Kimi K3).
- Kimi K3의 AttnRes 채택 여부는 원문으로 확인한다(출처끼리 엇갈림).
