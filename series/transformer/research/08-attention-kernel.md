# 08 · Attention kernel 계보 조사

조사일: 2026-12-18. 대상 범위는 Original Transformer(2017)부터 2026-12-18까지입니다. speculative decoding은 다른 계보가 맡으므로 넣지 않았습니다. arXiv ID는 대부분 arXiv API로 제목과 최초 게재일을 대조했습니다. 2411.19379, 2411.01783, 2502.13189, 2602.21548, 2604.01621, 2607.25291, 2610.22863, 2611.03344, 2611.25112, 2611.30027, 2612.16196, 2612.29155는 API 호출이 막혀 검색 결과·vault 노트에 적힌 ID를 그대로 옮겼습니다.

## 1. 계보 요약

이 계보는 attention을 수학적으로 바꾸지 않고 GPU에서 계산하는 방식만 바꿔 HBM 읽기·쓰기 바이트, 비matmul 연산(exp, rescale), SM 유휴 시간을 줄입니다. 출발점은 FlashAttention이 정립한 "tiling + online softmax로 N×N 점수 행렬을 HBM에 쓰지 않는다"는 불변식이며, 이후 모든 kernel이 이 불변식을 유지한 채 하드웨어 세대(Ampere → Hopper → Blackwell)에 맞춰 작업 분할과 파이프라인을 다시 짭니다. 여기서 네 갈래가 갈라집니다. 첫째는 decode처럼 query가 짧을 때 KV 축을 쪼개는 split-KV 갈래(Flash-Decoding, FlashInfer, FlashMLA)이고, 둘째는 attention 변형을 프로그래밍 가능하게 만드는 DSL 갈래(FlexAttention, ThunderKittens, TileLang, FA4의 CuTeDSL)입니다. 셋째는 선택된 KV 블록만 읽는 sparse kernel 갈래(NSA, DSA, MSA, DeepSeek-V4 CSA)이고, 넷째는 softmax를 버리고 상태를 chunk 단위로 전달하는 linear attention chunkwise kernel 갈래(GLA의 FlashLinearAttention, DeltaNet, 2026 cuDNN FROST)입니다. 2025~2026년에는 저정밀(FP8·FP4) attention과 Blackwell의 exp·SMEM 병목 해소가 주된 경쟁 축입니다.

## 2. 계보도

```
Attention Is All You Need (2017): N×N 점수 행렬을 HBM에 물화
├─ Online normalizer for softmax (2018): 1-pass softmax 알고리즘
├─ Self-attention Does Not Need O(n²) Memory (2021): chunk 단위 계산(메모리만 절감)
└─ FlashAttention (2022): IO-aware tiling + online softmax, HBM 바이트 절감
   ├─ FlashAttention-2 (2023): 작업 분할 재배치, seq 축 병렬화
   │  ├─ [split-KV / decode 갈래]
   │  │  ├─ Flash-Decoding (2023 blog): KV 축 split + reduce
   │  │  │  ├─ FlashDecoding++ (2023): 고정 max로 동기화 제거
   │  │  │  ├─ Lean Attention (2024): stream-K 식 균등 분할
   │  │  │  └─ FlashInfer (2025): paged/ragged KV, block-sparse 포맷, plan-run 스케줄러
   │  │  │     └─ POD-Attention (2024): prefill·decode 한 kernel에서 겹치기
   │  │  ├─ Hydragen / cascade (2024): 공유 prefix attention을 분해
   │  │  └─ FlashMLA (2025): MLA latent KV decode → DSA sparse(2025) → V4/V4.1 FP8·FP4 KV(2026)
   │  └─ [프로그래밍 모델 갈래]
   │     ├─ ThunderKittens (2024): tile 기본형 DSL
   │     ├─ FlexAttention (2024): score_mod/mask_mod → 자동 생성 kernel
   │     └─ TileLang (2025): tile DSL, DeepSeek V3.2/V4 채택
   └─ FlashAttention-3 (2024): Hopper warp-specialization, ping-pong, FP8
      └─ FlashAttention-4 (2026): Blackwell TMEM·2CTA, exp 근사, CuTeDSL
         ├─ Fixed-Shift Softmax (2026), VFA (2026): rescale 제거
         ├─ MpFA (2026), HW-aware FP4 FA4 (2026), FLAMIA (2026): 저정밀 FA
         └─ BLASST (2025, MLSys'26 best paper): online softmax 통계로 블록 skip
   ├─ [저정밀 갈래] SageAttention (2024) → SageAttention3 FP4 (2025)
   └─ [sparse kernel 갈래]
      ├─ NSA (2025): GQA 그룹 단위 블록 gather kernel
      │  └─ FSA (2025): loop 순서 교환으로 작은 GQA 그룹 대응
      ├─ MoBA (2025): 블록 gating + varlen FA
      ├─ DSA / DeepSeek-V3.2 (2025): lightning indexer + top-k sparse MQA
      │  └─ DeepSeek-V4 CSA/HCA (2026): 압축 + sparse, TileLang fused kernel
      └─ MiniMax Sparse Attention (2026): learned indexer × 블록 선택

[linear attention chunkwise 갈래] (FlashAttention의 tiling 원칙을 상태 전달에 적용)
Linear Transformer (2020)
└─ GLA / FlashLinearAttention (2023): chunkwise 병렬, fla 라이브러리
   ├─ Mamba-2 SSD (2024): semiseparable 블록 분해
   └─ DeltaNet 병렬화 (2024): WY 표현으로 delta rule chunkwise
      └─ Gated DeltaNet / KDA / GDN-2 kernel
         ├─ cuDNN FROST linear attention (2026, Blackwell CuTeDSL)
         └─ Flash-GDN2 (2026-12)
```

## 3. 논문 표

vault 노트 경로는 vault 루트 기준입니다.

| 순서 | 논문(연도, ID/URL) | contribution(앞 방법 대비 바꾼 것) | 시각화 아이디어 | 채택 근거 | vault 노트 | 필수/선택 |
|---:|---|---|---|---|---|---|
| 0 | Attention Is All You Need (2017, arXiv:1706.03762) | 기준점입니다. 표준 구현은 QKᵀ(N×N)를 HBM에 쓰고 softmax 후 다시 읽습니다. | HBM·SRAM 2층 메모리 그림 위에 N×N 행렬이 HBM으로 3번 왕복하는 화살표를 그리고, 바이트 수 Θ(N²)를 표시합니다. | 모든 kernel의 비교 기준 | `Models/Google/Attention-Is-All-You-Need.md` | 필수 |
| 1 | Online normalizer calculation for softmax (2018, arXiv:1805.02867) | softmax의 max와 합을 한 번의 순회로 갱신하는 식을 정립했습니다. FA의 online softmax가 이 식을 블록 단위로 씁니다. | 길이 N 벡터를 왼쪽부터 훑으며 (m, ℓ)이 갱신되고 이전 합에 exp(m_old−m_new)가 곱해지는 애니메이션 프레임 3장입니다. | FlashAttention 논문이 인용 | `Architectures/Attention/IO-Aware-Implementation/From-Online-Softmax-to-FlashAttention.md`(해설 노트) | 필수 |
| 2 | Self-attention Does Not Need O(n²) Memory (2021, arXiv:2112.05682) | query·key를 chunk로 잘라 메모리를 O(√n)으로 줄였지만 IO는 줄이지 않았습니다. | 같은 N×N 행렬을 chunk 격자로 나누고 "메모리는 줄었지만 HBM 왕복은 그대로"를 FA 그림과 나란히 둡니다. | xFormers memory-efficient attention의 기반(미확인: 이번 조사에서 코드로 재확인하지 않음) | `Architectures/Attention/IO-Aware-Implementation/Memory-efficient-Attention.md` | 선택 |
| 3 | FlashAttention (2022, arXiv:2205.14135) | Q·K·V를 SRAM 크기 tile로 나눠 N×N을 HBM에 쓰지 않고, backward는 LSE만 저장해 재계산합니다. HBM 접근이 Θ(N²d²/M)로 줄어듭니다. | (a) HBM/SRAM 계층 그림에서 Q 블록 외부 루프, K/V 블록 내부 루프의 tile 이동, (b) HBM 바이트 막대(표준 vs FA)입니다. | PyTorch SDPA, vLLM·SGLang·TRT-LLM 모두 FA 계열 kernel 사용 | `Architectures/Attention/IO-Aware-Implementation/FlashAttention.md` | 필수 |
| 4 | FlashAttention-2 (2023, arXiv:2307.08691) | 루프 순서를 Q 외부로 고정하고 seq 축까지 thread block을 나눠 병렬화했으며, warp 간 split-K를 없애고 비matmul FLOPs를 줄였습니다. | CTA 격자(batch×head×Q블록) 그림과, warp 4개가 K를 나누던 FA1 vs Q를 나누는 FA2의 warp 배치 비교입니다. | FA 패키지 기본 경로 | `Architectures/Attention/IO-Aware-Implementation/FlashAttention-2.md` | 필수 |
| 5 | Flash-Decoding (2023, https://crfm.stanford.edu/2023/10/12/flashdecoding.html) | decode는 query 길이가 1이라 CTA가 부족하므로 KV를 split해 병렬로 부분 attention을 구하고 LSE로 합칩니다. | 타임라인 두 개(FA2: SM 대부분 유휴, split-KV: 모든 SM 사용 + 짧은 reduce 단계)와 LSE 결합식입니다. | FA의 `flash_attn_with_kvcache`(num_splits)와 FlashInfer split-K에 흡수(FlashInfer 강의 노트 §6.2) | 없음 | 필수 |
| 6 | FlashDecoding++ (2023, arXiv:2311.01282) | 부분 softmax마다 max를 동기화하는 대신 고정된 통일 max 값을 써서 동기화를 없애고, flat GEMM 최적화를 더했습니다. | split-KV 결합 단계에서 "동기화 장벽 있음/없음"을 비교하는 타임라인입니다. 2026 Fixed-Shift Softmax와 이어 보입니다. | 미확인 | 없음 | 선택 |
| 7 | Hydragen (2024, arXiv:2402.05099) | 공유 prefix와 고유 suffix의 attention을 분리 계산하고 LSE로 합쳐, 공유 prefix를 batch 전체가 한 번의 matmul로 읽습니다. | 트리 모양 KV(공통 prefix 1개 + 분기 n개)와 두 attention 결과를 합치는 그림입니다. | FlashInfer cascade attention이 같은 분해를 구현(미확인: 직접 계승 관계는 확인하지 않음) | 없음 | 선택 |
| 8 | Lean Attention (2024, arXiv:2405.10480) | decode 작업을 stream-K 방식으로 SM마다 균등한 "LeanTile" 단위로 나눠 긴 context에서 부하 불균형을 없앱니다. | 가변 길이 요청 4개를 SM 격자에 split-KV로 배치할 때와 stream-K로 배치할 때의 꼬리 비교입니다. | 미확인 | 없음 | 선택 |
| 9 | FlashAttention-3 (2024, arXiv:2407.08608) | Hopper의 TMA·WGMMA 비동기성을 써서 producer/consumer warp 분리, warpgroup ping-pong, intra-warpgroup GEMM–softmax overlap을 하고 FP8 경로(블록 양자화, incoherent processing)를 추가했습니다. | warpgroup 2개의 GEMM/softmax 구간이 엇갈리는 ping-pong 타임라인과 producer warp의 TMA 파이프라인 단계입니다. | FA 패키지 Hopper 경로 | `Architectures/Attention/IO-Aware-Implementation/FlashAttention-3.md` | 필수 |
| 10 | POD-Attention (2024, arXiv:2410.18038) | chunked prefill 배치에서 prefill(연산 위주)과 decode(대역폭 위주) attention을 한 kernel의 CTA 안에서 동시에 돌려 자원을 겹칩니다. | SM 하나 안에서 prefill CTA와 decode CTA가 tensor core·HBM을 나눠 쓰는 그림과, 순차 실행 대비 타임라인입니다. | 미확인 | 없음 | 선택 |
| 11 | ThunderKittens (2024, arXiv:2410.20399) | 16×16 register tile을 기본 단위로 하는 소형 DSL로 FA3급 kernel을 짧은 코드로 작성하게 했습니다. | tile 계층(register tile → shared tile → global layout) 그림입니다. | 미확인 | 없음 | 선택 |
| 12 | FlexAttention (2024, arXiv:2412.05496) | score_mod/mask_mod 함수와 block mask만 받아 torch.compile이 FA 형태 kernel을 생성하므로, 변형마다 kernel을 손으로 짜지 않습니다. | 사용자 함수 → block mask(희소 블록 격자) → 생성 kernel로 이어지는 파이프라인 그림입니다. | PyTorch 정식 API, PyTorch 블로그가 FA4 backend 탑재를 발표(https://pytorch.org/blog/flexattention-flashattention-4-fast-and-flexible/) | 없음 | 필수 |
| 13 | FlashInfer (2025, arXiv:2501.01005) | paged·ragged·radix KV를 하나의 block-sparse 포맷으로 통일하고, plan 단계에서 길이 분포를 보고 split-K 작업을 배정하는 persistent kernel을 JIT 생성합니다. | (a) page table → BSR 행렬 변환 그림, (b) plan(CPU)·run(GPU) 단계 흐름, (c) 가변 길이 요청의 작업 배정 격자입니다. | vLLM이 DeepSeek V4 서빙에 FlashInfer를 통합(https://vllm.ai/blog/2026-04-24-deepseek-v4), SGLang attention backend | `Infrastructure/Inference-Systems/Memory-Management/FlashInfer.md` | 필수 |
| 14 | FlashMLA (2025-02, https://github.com/deepseek-ai/FlashMLA) | MLA의 공유 latent KV(512+64차원)를 head들이 함께 읽도록 decode kernel을 짰고, 이후 DSA sparse prefill/decode와 V4·V4.1의 FP8·FP4 KV decode로 확장했습니다. | MHA vs MLA KV 배치(head별 K/V vs 공유 latent 1개)와, 한 CTA가 latent 블록을 읽어 여러 head에 쓰는 그림입니다. | vLLM이 DeepSeek V4 서빙에 통합(vLLM 블로그), DeepSeek V4.1 GPU·Ascend 추론 kernel(FlashMLA README) | 없음 | 필수 |
| 15 | NSA (2025, arXiv:2502.11089) | 압축·선택·슬라이딩 세 분기 중 선택 분기를 GQA 그룹 단위로 같은 KV 블록을 읽게 설계해, 계산 sparsity를 메모리 접근 sparsity로 바꿉니다. | 시간축 Q 블록 대신 head 축(GQA 그룹 G개)으로 Q를 SRAM에 올리고 선택된 KV 블록만 gather하는 tile 그림입니다. | fla `nsa/` 구현(미확인), sparse kernel 갈래의 원조 | `Architectures/Attention/Sparse-Patterns/NSA.md` | 필수 |
| 16 | MoBA (2025, arXiv:2502.13189) | 블록 gating(mean-pool 점수 top-k)을 PyTorch로 계산하고 실제 attention은 varlen FA 한 번으로 처리합니다. | gating(블록 평균 → top-k) → varlen FA 호출로 이어지는 데이터 경로 그림입니다. | 저자가 Kimi 장문맥 서빙 적용을 주장(미확인), fla `moba/` | 없음 | 선택 |
| 17 | FSA (2025, arXiv:2508.18224) | NSA kernel의 루프 순서를 바꿔 KV 블록을 외부 루프에 두어, GQA 그룹이 작을 때 생기는 query head padding 낭비를 없앱니다. | NSA(Q 외부, KV 내부) vs FSA(KV 외부, Q 내부) 루프 비교와 padding된 head 비율 그림입니다. | ICLR 2026 게재, 프레임워크 채택은 미확인 | 없음 | 선택 |
| 18 | DeepSeek-V3.2 / DSA (2025, arXiv:2512.02556) | FP8 lightning indexer가 토큰별 점수를 매겨 top-k만 고르고, 핵심 attention은 MLA의 MQA 모드로 선택된 KV만 gather합니다. kernel은 indexer GEMM과 gather+짧은 FA로 나뉩니다. | indexer(저비용 N×N 점수) → top-k 인덱스 → gather → MQA attention의 2단 흐름도와 각 단계 FLOPs 비교입니다. | DeepSeek V3.2 배포, FlashMLA sparse kernel, TileLang 프로토타입 kernel(HF 모델 카드) | `Models/DeepSeek/DeepSeek-V3.2.md`, `Architectures/Attention/Sparse-Patterns/DeepSeek-Sparse-Attention.md` | 필수 |
| 19 | TileLang (2025, arXiv:2504.17577) | tile 단위 dataflow와 스케줄(파이프라인·layout)을 분리해 Python에서 고성능 kernel을 작성합니다. | 같은 FA 루프를 CUDA, Triton, TileLang으로 쓸 때 개발자가 지정하는 부분과 컴파일러가 정하는 부분을 색으로 나눈 표입니다. | DeepSeek-V4 보고서가 "TileLang으로 fused kernel 개발"이라고 명시(arXiv:2606.19348), V3.2-Exp 모델 카드 | 없음 | 선택 |
| 20 | SageAttention (2024, arXiv:2410.02367) / SageAttention3 (2025, arXiv:2505.11594) | K smoothing을 곁들인 INT8 QKᵀ로 시작해, Blackwell FP4 tensor core에 microscaling FP4(1×16 그룹)를 적용했습니다. | QKᵀ와 PV 각각에 쓰인 정밀도와 스케일 그룹을 색으로 표시한 행렬 그림입니다. | NeurIPS 2025 게재, 프레임워크 채택은 미확인 | 없음 | 선택 |
| 21 | FlashAttention-4 (2026, arXiv:2603.05451) | Blackwell에서 tensor core가 빨라지자 SMEM 트래픽과 exp가 병목(MMA 대비 25~60% 더 걸림)이 되어, 소프트웨어 exp 다항식 근사, 조건부 rescale, TMEM·2-CTA MMA를 쓰는 파이프라인으로 재설계했고 전부 CuTeDSL로 작성했습니다. | (a) 세대별 MMA·exp·SMEM 처리량 막대(Ampere/Hopper/Blackwell), (b) MMA·softmax·correction warp의 파이프라인 타임라인, (c) TMEM 위 accumulator 배치입니다. | MLSys 2026 oral, PyTorch FlexAttention FA4 backend, cuDNN 9.13 대비 최대 1.3× | `Architectures/Attention/IO-Aware-Implementation/FlashAttention-4.md` | 필수 |
| 22 | GLA / FlashLinearAttention (2023, arXiv:2312.06635) | linear attention을 chunk 내부는 병렬 matmul, chunk 사이는 d×d 상태 전달로 나누는 chunkwise kernel을 IO-aware하게 구현했고, 이 kernel 모음이 fla 라이브러리가 됐습니다. | 시퀀스를 chunk로 자르고 대각 블록(병렬)과 상태 S가 오른쪽으로 전달되는 그림, recurrent·parallel·chunkwise 세 형태의 FLOPs/메모리 비교입니다. | fla 라이브러리(https://github.com/fla-org/flash-linear-attention) 원점 | `Architectures/SSM-Recurrent/Gated-Linear-Attention-Transformers-with-Hardware-Efficient-Training.md` | 필수 |
| 23 | Mamba-2 SSD (2024, arXiv:2405.21060) | SSM을 semiseparable 행렬로 보고 대각 블록(이차)과 비대각 블록(저rank 상태)으로 나눠 tensor core로 계산합니다. | semiseparable 행렬의 블록 분해 그림(주황 대각, 녹색 비대각)입니다. | cuDNN FROST가 Mamba-2 chunked prefill 지원(NVIDIA 문서) | 없음(관련: `Architectures/SSM-Recurrent/Accelerating-Mamba-2-with-High-Performance-Forward-Pass-Kernels-in-NVIDIA-CUDA-Tile.md`) | 선택 |
| 24 | DeltaNet 병렬화 (2024, arXiv:2406.06484) | delta rule의 연쇄 Householder 곱을 WY 표현으로 압축해 chunkwise 병렬 학습을 가능하게 했습니다. GDN·KDA·GDN-2 kernel이 이 형식을 씁니다. | chunk 안 Householder 곱 → WY 행렬(W, U) 계산 → 상태 갱신의 3단 그림입니다. | cuDNN FROST가 GDN·KDA·GDN-2 kernel 제공(https://docs.nvidia.com/cudnn/latest/operations/LinearAttention.md), Kimi Linear·Qwen 계열 hybrid 모델 | `Architectures/Attention/Subquadratic-Linear/Parallelizing-Linear-Transformers-with-the-Delta-Rule-over-Sequence-Length.md` | 필수 |
| 25 | DeepSeek-V4 CSA/HCA (2026, arXiv:2606.19348) | m개 토큰을 KV 1개로 압축한 뒤 DSA top-k를 거는 CSA와 압축률이 큰 dense HCA를 섞어, 1M context에서 V3.2 대비 KV를 약 10%로 줄였습니다. kernel은 압축·norm·RoPE·cache 삽입을 fused kernel로 만듭니다. | 원 KV → m:1 압축 → top-k 선택의 3층 그림과, 층 종류별 page 크기가 다른 KV block 배치(vLLM 블로그의 3개 page bucket)입니다. | DeepSeek V4 배포, vLLM 지원(https://vllm.ai/blog/2026-04-24-deepseek-v4), FlashMLA V4 kernel | `Models/DeepSeek/DeepSeek-V4.md` | 필수 |

## 4. 2025~2026 추가 후보

vault `IO-Aware-Implementation`에 없던 항목은 ★로 표시했습니다. 대부분 채택 근거를 확인하지 못했으므로 "선택"입니다.

| 논문(연도, ID/URL) | contribution | 시각화 아이디어 | 채택 근거 | vault 노트 | 필수/선택 |
|---|---|---|---|---|---|
| ★ BLASST (2025-12, arXiv:2512.12087) | FA의 running max와 블록 local max 차이가 임계값 λ보다 크면 그 블록의 exp, V 로드, PV matmul을 건너뜁니다. 학습·사전 계산이 필요 없습니다. | online softmax 루프에서 skip된 KV 블록을 회색으로 칠한 격자와, context 길이별 skip 비율 곡선입니다. | MLSys 2026 Best Paper, Hopper·Blackwell kernel 공개(MLSys 슬라이드). 프레임워크 채택 미확인 | 없음 | 선택(2026 발표에서 강하게 권장) |
| MiniMax Sparse Attention (2026, arXiv:2606.13392) | DSA식 learned indexer로 NSA식 블록을 고릅니다. kernel은 NSA 선택 분기와 같고 block_indices 출처만 다릅니다. | NSA·DSA·MSA를 "선택 단위(토큰/블록) × 점수 출처(압축 softmax/indexer)" 2×2 표로 배치합니다. | MiniMax 모델 적용 여부 미확인 | `Architectures/Attention/Sparse-Patterns/MiniMax-Sparse-Attention.md` | 선택 |
| ★ Fixed-Shift Softmax + Persistent Scheduling (2026-09, arXiv:2610.02229) | 고정 shift softmax와 저장된 역분모로 online softmax의 누적 보정을 없애고, Triton TLX로 FA4식 파이프라인을 짰습니다. B200에서 FA4 대비 기하평균 7.3% 향상을 보고합니다. | FA의 rescale 경로(점선)가 사라진 루프 그림을 FlashDecoding++와 나란히 둡니다. | 미확인(저자에 FA4 공저자 포함) | 없음 | 선택 |
| ★ VFA (2026-04, arXiv:2604.12798) | 전역 max를 미리 계산해 FA의 벡터 연산(rescale)을 줄입니다. | rescale 횟수 비교 막대입니다. | 미확인 | 없음 | 선택 |
| ★ MpFA (2026-09, arXiv:2609.33135) | QK는 4bit, PV는 8bit로 계산하는 학습 불필요 Blackwell kernel이며, 비matmul 유닛 병목을 분석합니다. | 정밀도별 GEMM과 exp 시간 비율 막대입니다. | 미확인 | 없음 | 선택 |
| ★ Hardware-Aware FP4 FlashAttention-4 (2026-09, arXiv:2609.04105) | FP4 tensor core만으로는 빨라지지 않고 softmax 변환이 병목이 됨을 보이고, 점수를 FP4 확률로 바로 변환하는 Direct-P를 제안합니다. | BF16 vs FP4 파이프라인에서 병목 단계가 GEMM에서 변환으로 옮겨 가는 타임라인입니다. | 미확인 | 없음 | 선택 |
| FLAMIA (2026-11, arXiv:2611.03344) | Blackwell microscaling 저정밀 attention 학습 kernel입니다. | 저정밀 학습 경로의 scale 배치 그림입니다. | 미확인 | `Architectures/Attention/IO-Aware-Implementation/FLAMIA-FLAsh-MIcroscaling-Attention-for-Fast-and-Causally-Safe-Training-on-Blackwell.md` | 선택 |
| Fast 4-bit KV Cache Decoding on Hopper (2026-11, arXiv:2611.30027) | FP4 하드웨어 없이 Hopper에서 4bit KV decode를 가속합니다. | KV dequant가 decode 루프 안에 녹아드는 그림입니다. | 미확인 | `Architectures/Attention/IO-Aware-Implementation/Fast-4-bit-KV-Cache-Decoding-on-Hopper-GPUs-Without-FP4-Hardware.md` | 선택 |
| ★ FlashMLA V4.1 / Ascend sparse kernel (2026-09, https://github.com/deepseek-ai/FlashMLA) | V4.1 sparse decode(FP8/FP4 KV, SM100)와 Ascend sparse prefill/decode kernel을 공개했습니다. 문서는 이론 peak의 약 95%(prefill), 83%(decode)를 보고합니다. | GPU·NPU 두 하드웨어에서 같은 sparse 흐름이 어떤 tile로 매핑되는지 비교합니다. | DeepSeek V4.1 추론(README) | 없음 | 선택(FlashMLA 행의 확장으로 다룸) |
| ★ cuDNN FROST linear attention (2026, https://docs.nvidia.com/cudnn/latest/operations/LinearAttention.md) | Mamba-2·GDN·GDP·KDA·GDN-2의 chunked prefill/backward kernel을 CuTeDSL로 제공합니다(Blackwell 전용). | fla(Triton) → FROST(CuTeDSL)로 이어지는 linear attention kernel 이식 그림입니다. | NVIDIA cuDNN 공식 기능 | 없음 | 선택(linear 갈래의 2026 상태로 권장) |
| ★ Flash-GDN2 Part 1 (2026-12-09, arXiv:2612.14177) | GDN-2의 학습 발산을 막는 kkt_frob 사영과 Blackwell kernel 모음을 제안하고, FROST 대비 학습 1.5~2.5×, decode 4.2~6.1×를 보고합니다. | 없음(코드 미공개) | 미확인, 코드는 다음 버전에 공개 예정 | 없음 | 선택 |
| ★ cuLA (2026, https://github.com/inclusionAI/cuLA) | Hopper·Blackwell용 CuTeDSL linear attention 라이브러리이며 README가 초기 단계라고 밝힙니다. | 없음 | 미확인 | 없음 | 선택 |

vault에만 있는 보조 자료로 `Architectures/Attention/IO-Aware-Implementation/` 아래 `How-to-Optimize-NVFP4-Attention-on-NVIDIA-RTX-Blackwell-Through-Register-Recycling.md`, `Tuning-Flash-Attention-for-Peak-Performance-in-NVIDIA-CUDA-Tile.md`, `Fast-and-Exact-Relative-Position-Attention-via-Structure-Aware-Kernels.md`가 있습니다. 블로그·튜토리얼 성격이라 표에는 넣지 않았습니다.

## 5. 확인하지 못한 점

- Flash-Decoding 블로그, FlashMLA 저장소는 arXiv 논문이 없어 URL로 표기했습니다. FlashMLA의 최초 공개일(2025-02, DeepSeek Open Source Week)은 기억에 근거하며 이번 조사에서 저장소 이력으로 재확인하지 않았습니다.
- FlashInfer가 MLSys 2025 best paper를 받았는지는 재확인하지 않았습니다. 채택 근거는 vLLM 블로그의 통합 기술만 썼습니다.
- fla kernel을 vLLM·SGLang이 Qwen 계열 hybrid 모델용으로 vendoring했는지는 코드로 확인하지 않았습니다.
- MoBA의 Kimi 서빙 적용, MSA의 MiniMax 모델 적용, SageAttention3·POD-Attention·Lean Attention·FSA의 프레임워크 채택은 확인하지 못했습니다.
- BLASST가 FA4 코드에 들어갔는지는 확인하지 못했습니다. 후속 논문 CoSA(arXiv:2607.25291)가 "FA4 안에서 softmax skip을 개척"했다고 쓴 문장만 봤습니다.
- 2026년 하반기 kernel 논문은 검색 결과 상위 항목만 확인했습니다. arXiv 전체를 체계적으로 훑지는 않았으므로 빠진 항목이 있을 수 있습니다.

## 6. 사용자 결정(2026-12-21)

- 묶음: 동기(메모리 계층, roofline) / IO-aware tiling(online softmax → FlashAttention) / 병렬화(FA2 → Flash-Decoding) / 하드웨어 세대(FA3 → FA4) / 범용화(FlexAttention + FlashInfer) / 모델 변형 kernel(FlashMLA, NSA, DSA, V4 CSA/HCA를 kernel 관점만 한 파트로) / linear kernel(FlashLinearAttention + DeltaNet WY 요약 한 장).
