# 계보 A. KV 공유·압축 (2017 ~ 2026-12-18)

조사일: 2026-12-18. 근거는 vault 노트와 웹 검색입니다. 웹 검색 결과 중 1차 출처(논문·공식 model card)를 직접 열지 못한 항목은 "2차 출처"라고 적었습니다.

## 1. 계보 요약

이 계보는 decode 한 스텝마다 HBM에서 다시 읽어야 하는 KV cache의 크기(저장량과 대역폭)를 줄입니다. 토큰당 KV 크기는 `2 × (KV head 수) × (head 차원) × (layer 수) × (원소 바이트)`이고, 시퀀스 길이를 곱하면 전체 cache가 됩니다. 갈래는 이 곱의 어느 항을 줄이는지로 나뉩니다. head 축(MQA·GQA), 채널 축(MLA와 저랭크 변형, K=V), 시퀀스 축(CSA·HCA의 토큰 압축), layer 축(CLA·YOCO·CED·CSA2의 cross-layer 공유)이 있습니다. 2026년에는 layer 축이 KV 본체뿐 아니라 sparse attention의 indexer key와 top-k index까지 공유하는 단계로 넓어졌고, DeepSeek-V4.1-Flash가 세 축(엔트리 크기·시퀀스·layer)을 한 모델에서 동시에 줄였습니다.

## 2. 계보도

```
MHA (2017, Transformer)
├─ [head 축] MQA (2019) ── KV head 1벌
│   └─ GQA (2023) ── KV head g벌, MHA checkpoint mean-pool uptraining
│       ├─ (프런티어 기본값: Llama 3/4, Qwen3, Mistral, gpt-oss, GLM-4.5, MiniMax-M2, Hy3, MiMo)
│       └─ MSA2 (2026-12) ── shared-KV MQA로 회귀 + block sparse  → 02 계보와 공유
├─ [채널 축] MLA (2024, DeepSeek-V2) ── 저랭크 latent c_KV + decoupled RoPE, 흡수 후 MQA mode
│   ├─ MFA / MFA-KR (2024-12, Step-3 채택) ── QK 회로 저랭크 분해, K를 V로 재사용
│   ├─ TPA (2025-01) ── 텐서곱 분해 KV
│   ├─ TransMLA · MHA2MLA (2025-02) ── GQA/MHA checkpoint → MLA 변환
│   ├─ MLRA (2026-03) ── latent를 4개로 쪼개 TP sharding 가능하게
│   ├─ (채택: DeepSeek-V3/V3.2, Kimi K2, Kimi Linear·K3 Gated MLA, GLM-5 MLA-256, LongCat-Flash)
│   ├─ Gemma 4 K=V (2026-07) ── global layer에서 V = norm(K), W_V 제거
│   └─ GVA (2026-09) ── V만 저장하고 K를 V에서 선형 복원
├─ [시퀀스 축] DeepSeek-V4 CSA/HCA (2026-04 공개, arXiv 2606) ── m=4 / m'=128 토큰을 한 엔트리로 압축
└─ [layer 축]
    ├─ CLA (2024-05) ── 인접 layer가 K/V 공유
    │   ├─ Character.AI 블로그 · MixAttention (2024) ── SWA + cross-layer 공유 + MQA
    │   ├─ Gemma 3n (2025) · Gemma 4 E2B/E4B ── 상위 layer가 중간 layer KV 재사용
    │   └─ DepthGraft (2026-11) ── 얕은·중간 layer KV를 채널별 계수로 섞어 깊은 layer KV 재구성
    ├─ YOCO (2024-05) ── self-decoder가 만든 KV 한 벌을 cross-decoder 전체가 공유, prefill 조기 종료
    │   ├─ YOIO/CLSA (2026-06) ── 공유 KV 위에서 routing index도 한 번만 계산
    │   └─ DeepSeek-V4.1-Flash CED (2026-09) ── encoder 경계 hidden에서 layer별 projection으로 global KV 생성
    └─ [index 공유: sparse attention의 선택 결과를 layer 간 재사용]
        ├─ IndexCache (2026-03) → GLM-5.2 IndexShare (4 layer당 indexer 1개)
        ├─ HySparse (2026-02) → HySparse2 (2026-09) ── full layer의 KV와 선택을 sparse layer가 재사용
        ├─ LongCat Sparse Attention의 cross-layer indexing (2026-08)
        ├─ CSA2 (2026-09) ── main KV · indexer K · top-k를 Full/Reindex/Reuse 세 모드로 분리 공유
        └─ LatentIndex · Prism Attention (2026-10), Multi-layer Indexer (2026-11)
```

## 3. 논문 표

필수/선택 판정은 요청한 선정 기준 (1) 갈래의 원조, (2) 프런티어 오픈 모델·주류 프레임워크 채택, (3) 이후 방법의 공통 표기·알고리즘 정립을 따랐습니다. vault 경로는 `Papers/` 기준 상대 경로입니다.

| 순서 | 논문 (연도, ID) | contribution (앞 방법 대비 무엇을 바꿨나) | 시각화 아이디어 | 채택 근거 | vault 노트 | 필수/선택 |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | Attention Is All You Need (2017, [1706.03762](https://arxiv.org/abs/1706.03762)) | head마다 독립 K/V를 두는 MHA를 정의해, 토큰당 layer당 `2·n_h·d_h` 원소를 캐시해야 하는 출발점을 만들었습니다. | Q/K/V를 `[B, n_h, T, d_h]` 텐서 블록으로 그리고, decode 스텝마다 새 q 하나가 누적 K/V 전체를 읽는 흐름을 화살표로 보입니다. Llama-3-70B를 MHA로 가정한 128K cache(약 320 GiB)를 GPU 메모리 막대와 비교합니다. | 모든 후속 모델의 기준선입니다. OLMo-2-13B가 MHA를 그대로 씁니다(미확인). | `Models/Google/Attention-Is-All-You-Need.md` | 필수 |
| 2 | MQA: Fast Transformer Decoding (2019, [1911.02150](https://arxiv.org/abs/1911.02150)) | 모든 query head가 K/V 한 벌을 공유하게 해 cache와 decode 대역폭을 `n_h`배 줄였고, decode 병목이 메모리 접근량/연산량 비의 `n/d` 항이라는 분석을 정립했습니다. | 같은 텐서도에서 K/V의 head 축이 `h → 1`로 접히는 그림과, einsum `bhnk,bhmk` → `bhnk,bmk`를 나란히 둡니다. 산술 강도(FLOPs/byte) 막대를 MHA와 비교하고 TPUv2 decode 시간(46 μs → 3.8 μs)을 붙입니다. | PaLM 등 초기 대형 모델이 썼습니다(미확인: 1차 출처 미열람). 2026년 DSA lightning indexer와 MSA2 core attention이 MQA 구조를 다시 씁니다(02 계보). | `Architectures/Attention/KV-Compression/MQA.md` | 필수 |
| 3 | GQA (2023, [2305.13245](https://arxiv.org/abs/2305.13245)) | query head를 g개 그룹으로 나눠 그룹마다 K/V 한 벌을 두는 MHA–MQA 연속체를 만들고, MHA checkpoint를 mean-pool 변환 후 5% uptraining으로 개조하는 절차를 제시했습니다. | `repeat_interleave`로 `[B, g, T, d]`가 `[B, h, T, d]`로 broadcast되는 그림과, mean-pool로 head 묶음이 하나로 합쳐지는 가중치 그림을 그립니다. TP=8일 때 MQA는 rank마다 KV를 복제하고 GQA-8은 rank마다 한 벌씩 나뉘는 배치도를 함께 보입니다. | Llama-3/4, Mistral-7B, Qwen2.5/3, Qwen3.5/3.8 gated attention layer, Gemma-2/3, gpt-oss, GLM-4.5, MiniMax-M2, Hy3, MiMo-V2.5 (HF config 기준). | `Architectures/Attention/KV-Compression/GQA.md` | 필수 |
| 4 | DeepSeek-V2: MLA (2024, [2405.04434](https://arxiv.org/abs/2405.04434)) | head를 버리지 않고 K와 V를 저랭크 latent `c_KV`(d_c=512) 하나로 공동 압축하고, RoPE용 작은 공유 key `k^R`(64)을 분리했습니다. 행렬 흡수로 decode 때 MQA처럼 동작합니다. | 토큰당 cache 막대 그래프(MHA `2·n_h·d_h` 대 MLA `d_c + d_h^R` = 576)를 그리고, `h → W_DKV → c_KV → W_UK/W_UV → K,V` 데이터 흐름에서 `W_UK`가 query 쪽으로, `W_UV`가 output 쪽으로 흡수되는 애니메이션을 둡니다. RoPE 회전행렬이 두 projection 사이에 끼어 흡수를 막는 식을 한 장에 보입니다. | DeepSeek-V2/V3/V3.2, Kimi K2(61× MLA), Kimi Linear·K3(Gated MLA), GLM-5(MLA-256), LongCat-Flash (2609.39661 survey). | `Models/DeepSeek/DeepSeek-V2.md` | 필수 |
| 5 | Cross-Layer Attention, CLA (2024, [2405.12981](https://arxiv.org/abs/2405.12981)) | 인접 layer 몇 개가 한 producer layer의 K/V를 공유하게 해, head 축과 직교하는 layer 축에서 cache를 추가로 2배 줄였습니다. | layer를 세로로 쌓은 그림에서 producer layer만 KV 상자를 가지고 consumer layer는 Q 화살표만 producer KV로 보내는 그림을 그립니다. cache 식의 `L`이 `L/c`로 바뀌는 것을 표시하고, "저장은 줄지만 읽기 횟수는 그대로"라는 점을 HBM 읽기 카운터로 보입니다. | Character.AI 추론 블로그(2024-06, 1차 출처 미열람)와 MixAttention([2409.15012](https://arxiv.org/abs/2409.15012))이 같은 발상을 씁니다. Gemma 3n은 상위 layer가 중간 layer KV를 재사용하고([Google 개발자 블로그](https://developers.googleblog.com/en/introducing-gemma-3n-developer-guide/)), Gemma 4 E2B/E4B는 20/35, 18/42 layer가 KV를 공유합니다([2607.02770](https://arxiv.org/abs/2607.02770)). | `Architectures/Attention/KV-Compression/Reducing-Transformer-Key-Value-Cache-Size-with-Cross-Layer-Attention.md` | 필수 |
| 6 | YOCO: You Only Cache Once (2024, [2405.05254](https://arxiv.org/abs/2405.05254)) | 모델을 self-decoder(SWA 또는 gated retention)와 cross-decoder로 나눠, 경계에서 만든 global KV 한 벌을 상위 layer 전체가 공유합니다. prompt 위치는 cross-decoder를 건너뛰어 prefill을 조기 종료합니다. | 두 단 구조도(아래 단 = 고정 크기 state 또는 window, 위 단 = 공유 KV 한 벌)를 그리고, prefill 때 마지막 prompt 위치만 위 단을 통과하는 경로를 색으로 강조합니다. 메모리 식 `2bh_kv·d·(N + L_s·min(N,W))`를 일반 decoder의 `2bh_kv·d·N·L`과 막대로 비교합니다. | DeepSeek-V4.1-Flash 보고서가 CED의 착안점으로 YOCO를 명시합니다(vault V4.1 노트). YOIO/CLSA가 YOCO 구조 위에 만들어졌습니다. | 없음 | 필수 |
| 7 | MFA: Multi-matrix Factorization Attention (2024-12, [2412.19255](https://arxiv.org/abs/2412.19255)) | QK 회로를 저랭크 분해해 head 수와 차원을 늘리면서 KV cache를 줄였고, MFA-KR은 key cache를 value로 재사용합니다. | MLA와 MFA의 projection 그래프를 나란히 두고, 저랭크 분해 지점(MLA는 KV latent, MFA는 QK 회로)이 다르다는 것을 색으로 표시합니다. | StepFun Step-3이 MFA를 채택했습니다([2507.19427](https://arxiv.org/abs/2507.19427)). | `Models/StepFun/Step-3-is-Large-yet-Affordable:-Model-system-Co-design-for-Cost-effective-Decoding.md` (Step-3 보고서. MFA 원 논문 노트는 없음) | 선택 |
| 8 | TPA: Tensor Product Attention (2025-01, [2501.06425](https://arxiv.org/abs/2501.06425)) | Q/K/V를 토큰별 텐서곱(외적 합)으로 분해해 cache를 줄이고 RoPE와 호환되게 했습니다. | 외적 몇 개의 합으로 `[n_h, d_h]` 행렬을 만드는 그림. | 프런티어 오픈 모델 채택 미확인. | 없음 | 선택 |
| 9 | TransMLA (2025-02, [2502.07864](https://arxiv.org/abs/2502.07864)) · MHA2MLA ([2502.14837](https://arxiv.org/abs/2502.14837)) | 이미 학습된 GQA/MHA checkpoint를 MLA로 변환하는 방법(가중치 재배열, 부분 RoPE 제거, SVD)을 제시해 GQA→MLA 전환 경로를 열었습니다. | GQA의 `W_K`(g벌)를 MHA 형태로 펼친 뒤 SVD로 latent 차원을 자르는 그림과, 변환 전후 토큰당 cache 바이트 비교. | 프로덕션 채택 미확인. | 없음 | 선택 |
| 10 | Multi-Head Low-Rank Attention, MLRA (2026-03, [2603.02188](https://arxiv.org/abs/2603.02188), ICLR 2026) | MLA latent 하나가 TP로 나뉘지 않아 rank마다 전체 cache를 읽는 문제를, latent를 4개로 나눠 각자 up-project한 뒤 합치는 방식으로 풀었습니다. | TP=4 배치도에서 MLA는 4 rank가 같은 latent를 복제하고 MLRA는 latent 조각을 하나씩 나눠 갖는 그림. | 채택 미확인. | 없음 | 선택 |
| 11 | DeepSeek-V4: CSA/HCA (2026, [2606.19348](https://arxiv.org/abs/2606.19348)) | KV를 시퀀스 방향으로 압축합니다. CSA는 4토큰을 한 엔트리로 합친 뒤 top-k sparse attention을, HCA는 128토큰을 한 엔트리로 합친 뒤 dense attention을 수행하며 두 layer를 교대 배치합니다. MLA를 대체했습니다. | 길이 N의 KV 띠가 N/4(CSA)와 N/128(HCA)로 줄어드는 그림과 그 위에 SWA 분기(128)를 겹친 그림. 1M 문맥에서 V3.2 대비 KV 10%(Pro)·7%(Flash), BF16 GQA-8 대비 약 2%를 막대로 보입니다. sparse 선택 쪽 그림은 02 계보에서 다룹니다. | DeepSeek-V4-Pro/Flash (보고서, HF 블로그). | `Models/DeepSeek/DeepSeek-V4.md` | 필수 (02와 공유) |
| 12 | Gemma 4 Technical Report: K=V global layer (2026-07, [2607.02770](https://arxiv.org/abs/2607.02770)) | global layer에서 `W_V`를 없애고 value를 key의 RMSNorm으로 대체해 K/V 두 스트림을 하나로 줄였습니다. p-RoPE(p=0.25)와 합쳐 global KV를 37.5% 줄였다고 보고합니다. | global layer의 cache 상자를 "K, V" 두 칸에서 "K(=V)" 한 칸으로 바꾸는 그림과 RoPE 회전이 적용되는 차원(256쌍 중 64쌍)을 색칠한 head 차원 막대. | Gemma 4 12B/26B-A4B/31B (보고서). 서빙 쪽 후속 연구 [2611.23035](https://arxiv.org/abs/2611.23035). | `Models/Google/Gemma-4.md` | 필수 |
| 13 | IndexCache (2026-03, [2603.12201](https://arxiv.org/abs/2603.12201)) | DSA의 인접 layer가 고르는 top-k 토큰이 70~100% 겹친다는 측정을 근거로, Full layer만 indexer를 돌리고 Shared layer는 가장 가까운 Full layer의 index를 재사용합니다. indexer 연산을 최대 75% 줄였습니다. | layer×토큰 히트맵에서 인접 layer의 top-k 집합 겹침을 보이고, F-S-S-S 패턴에서 indexer 상자가 4개 중 1개만 남는 그림. KV 저장량은 그대로라는 점을 KV 막대(불변)와 indexer FLOPs 막대(감소)로 구분합니다. | GLM-5.2가 IndexShare라는 이름으로 4 layer당 indexer 1개를 공유하고 1M에서 indexer FLOPs 2.9× 감소를 보고합니다([NVIDIA model card](https://build.nvidia.com/z-ai/glm-5.2/modelcard)). GLM-5.3은 같은 base입니다. | 없음 | 필수 (02와 공유) |
| 14 | DeepSeek-V4.1-Flash: CED + CSA2 (2026-09, [2609.19969](https://arxiv.org/abs/2609.19969)) | 40 layer를 20 encoder + 20 decoder(CED)로 나눠 decoder global KV를 encoder 경계 hidden에서 layer별로 투영합니다. CSA2는 main KV·indexer K·top-k index 공유를 Full/Reindex/Reuse 세 모드로 분리했습니다. FP4 main KV와 SWA bounded replay를 더해 global KV를 토큰당 890 byte로 줄였습니다. | 세 모드 표를 색 격자로 그립니다(행 = layer, 열 = main KV/indexer K/indexer Q/top-k, 칸 = 새로 계산 또는 재사용). 엔트리 크기·시퀀스·layer 세 축을 곱하는 cache 분해 막대(V4-Flash 대비 runtime KV 1/4, persistent KV 1/8)와, prefill 8B·decode 16B 활성 경로를 다르게 칠한 CED 구조도를 둡니다. | DeepSeek-V4.1-Flash, V4.1-Flash-1017, V4.1-Flash-1214 checkpoint (vault). | `Models/DeepSeek/DeepSeek-V4.1-Flash.md` | 필수 (02와 공유) |
| 15 | MiniMax Sparse Attention 2, MSA2 (2026-12, [2612.07395](https://arxiv.org/abs/2612.07395)) | MSA(GQA 위 block sparse)에서 core attention을 rotary 없는 value를 쓰는 shared-KV MQA로 바꿔, M3 대비 토큰당 layer당 KV를 1/4로 줄였습니다. sparse 쪽 내용은 02 계보에 있습니다. | GQA-8 → MQA-1로 KV head 축이 접히는 그림을 MQA(2019) 그림과 같은 틀로 그려 "MQA로의 회귀"를 보입니다. | MiniMax-M4가 모든 attention layer에 MSA2를 씁니다([2612.11484](https://arxiv.org/abs/2612.11484)). layer 수 68은 2차 출처입니다. | `Architectures/Attention/Sparse-Patterns/MiniMax-Sparse-Attention-2-Hardware-Efficient-Long-Context-Modeling-at-Frontier-Scale.md` | 선택 (02에서 필수) |
| 16 | MixAttention (2024-09, [2409.15012](https://arxiv.org/abs/2409.15012)) | Character.AI 방식(대부분 layer를 SWA로, 남은 global layer끼리 KV 공유)의 배치 변형을 체계적으로 실험했습니다. | layer 스택에서 SWA layer와 공유 global layer를 색으로 나눈 배치 변형 4~5개를 나란히 비교. | Character.AI 프로덕션 구조와 같은 계열(2차 출처). | 없음 | 선택 |
| 17 | YOIO / CLSA (2026-06, [2606.06467](https://arxiv.org/abs/2606.06467)) | YOCO의 공유 KV 위에서 routing index도 한 번만 계산해 모든 cross-decoder layer가 같은 top-k를 읽게 했습니다. | YOCO 그림에 indexer 상자 하나를 더해, 위 단 모든 layer가 같은 선택 집합을 읽는 화살표. | 채택 미확인. CSA2 보고서와 survey가 선행 연구로 인용합니다. | 없음 | 선택 |
| 18 | HySparse (2026-02, [2602.03560](https://arxiv.org/abs/2602.03560)) · HySparse2 ([2609.26368](https://arxiv.org/abs/2609.26368)) | full layer 하나 뒤에 sparse layer 여러 개를 두고, sparse layer가 full layer의 KV와 선택 결과를 재사용합니다. 80B MoE에서 49 layer 중 5개만 full이며 KV를 약 10배 줄였다고 보고합니다. | full layer 하나가 KV와 "oracle" 선택을 만들어 아래로 흘려보내는 그림. | Xiaomi 연구. MiMo 프로덕션 모델 채택 미확인(MiMo-V2.6은 SWA+global GQA). | 없음 | 선택 |
| 19 | LatentIndex (2026-10, [2610.04635](https://arxiv.org/abs/2610.04635)) · Prism Attention ([2610.22985](https://arxiv.org/abs/2610.22985)) | index(이산 선택) 대신 indexer key(연속 표현)를 layer 간 공유하고 선택은 layer마다 따로 해, index 재사용보다 attention mass recall을 높입니다. Prism은 공유 제안을 layer마다 정제합니다. | IndexCache 그림과 같은 틀에서 공유 대상을 "top-k 목록"에서 "indexer K 캐시"로 바꿔 보입니다. | 채택 미확인. DeepSeek-V3.2·GLM-5에서 training-free 실험. | 없음 | 선택 |
| 20 | Grouped Value Attention, GVA (2026-09, [2609.13285](https://arxiv.org/abs/2609.13285)) | key 스트림을 저장하지 않고 그룹 value만 저장한 뒤 학습된 선형 사상으로 key를 복원합니다. | K=V(Gemma 4)와 반대 방향의 "V에서 K 복원"을 같은 cache 상자 그림으로 대조. | 채택 미확인. | `Architectures/Attention/KV-Compression/Grouped-Value-Attention-Efficient-KV-Caching-via-On-Demand-Key-Reconstruction.md` | 선택 |
| 21 | DepthGraft (2026-11, [2611.03142](https://arxiv.org/abs/2611.03142)) | 깊은 stage의 KV를 얕은·중간 layer KV의 채널별 가중 혼합으로 재구성합니다. | 세 stage 스택에서 깊은 layer KV 상자가 두 얕은 layer KV의 혼합 화살표로 채워지는 그림. | 채택 미확인. | `Architectures/Attention/KV-Compression/DepthGraft-Structural-Regularization-through-Hierarchical-Cross-Layer-KV-Reconstruction.md` | 선택 |

참고로, KV 정밀도 축(V4의 FP8 KV, V4.1의 FP4 main KV, K3.1 Pro의 NVFP4 latent)은 독립 논문이 아니라 위 모델 보고서 안에 있으므로 별도 행으로 두지 않았습니다. deck에서는 14번 행의 "엔트리 크기 축"에서 함께 다루면 됩니다.

## 4. 2025~2026 추가 후보 (vault에 없던 것)

vault `Architectures/Attention/KV-Compression/`, `Models/*`에 노트나 언급이 없던 항목입니다.

| 논문 | 연도·ID | 이 계보에서의 위치 | 비고 |
| --- | --- | --- | --- |
| IndexCache | 2026-03, [2603.12201](https://arxiv.org/abs/2603.12201) | GLM-5.2 IndexShare의 원 논문 | 필수로 올렸습니다. |
| Gemma 3n KV cache sharing | 2025, [Google 개발자 블로그](https://developers.googleblog.com/en/introducing-gemma-3n-developer-guide/) | CLA류의 프로덕션 채택 사례 | 공유하는 layer 번호는 확인하지 못했습니다. |
| MFA (Step-3 채택) | 2024-12, [2412.19255](https://arxiv.org/abs/2412.19255) | MLA와 다른 저랭크 분해 지점 | vault에는 Step-3 보고서 노트만 있습니다. |
| MLRA | 2026-03, [2603.02188](https://arxiv.org/abs/2603.02188) | MLA의 TP 문제 해결 | |
| YOIO / CLSA | 2026-06, [2606.06467](https://arxiv.org/abs/2606.06467) | YOCO + index 공유 | |
| HySparse · HySparse2 | 2026-02 / 2026-09, [2602.03560](https://arxiv.org/abs/2602.03560), [2609.26368](https://arxiv.org/abs/2609.26368) | full layer KV를 sparse layer가 재사용 | |
| LatentIndex · Prism Attention | 2026-10, [2610.04635](https://arxiv.org/abs/2610.04635), [2610.22985](https://arxiv.org/abs/2610.22985) | indexer key 공유 | |
| MSA2 | 2026-12, [2612.07395](https://arxiv.org/abs/2612.07395) | shared-KV MQA로 회귀 | vault 노트가 있습니다. |
| Storing the Gemma 4 K=V Cache Once | 2026-11, [2611.23035](https://arxiv.org/abs/2611.23035) | K=V를 서빙 엔진에서 한 번만 저장 | 서빙 구현 논문이라 표에는 넣지 않았습니다. |
| The Evolution of Attention in LLMs (survey) | 2026-09, [2609.39661](https://arxiv.org/abs/2609.39661) | 14개 모델 계보 59개 릴리스의 attention 채택 목록 | deck의 "누가 무엇을 채택했나" 표를 만들 때 교차 확인용으로 씁니다. |

## 5. 확인하지 못한 점

- Character.AI 추론 블로그 원문을 열지 못했습니다. MixAttention 논문의 인용(약 20× cache 감소)만 확인했습니다.
- MQA를 PaLM이 채택했다는 점은 기억에 근거하며, 이번 조사에서 1차 출처를 열지 않았습니다.
- Gemma 3n이 KV를 공유하는 정확한 producer/consumer layer 번호를 확인하지 못했습니다.
- TPA, TransMLA·MHA2MLA, MLRA, GVA, DepthGraft, LatentIndex, YOIO의 프로덕션 채택 여부는 미확인입니다.
- MiniMax-M4의 attention layer 수(68)는 2차 출처(뉴스 요약)에서만 확인했습니다.
- Kimi K3 보고서의 arXiv ID(2607.24653)는 검색으로 확인하지 못했고, GitHub PDF만 확인했습니다.
- GLM-5.2의 총 파라미터는 출처마다 다릅니다(NVIDIA 카드 753B, 다른 자료 744B).
- 2026-12-04 이후 공개된 논문은 검색에서 거의 잡히지 않았습니다. deck 작성 직전에 한 번 더 검색해야 합니다.
