# 12. 저정밀도 학습·추론 계보 조사

조사 기준일은 2026-12-18입니다. 이 문서는 계보 deck을 만들기 전에 "꼭 넣을 논문"과 "논문마다 그릴 그림"을 고르는 근거 자료입니다. 표의 "필수"는 아래 세 기준 중 하나 이상을 확인한 논문에만 붙였습니다.

- (1) 계보의 새 갈래를 연 원조
- (2) 프런티어 모델 학습이나 주류 프레임워크(Transformer Engine, Megatron, PyTorch, vLLM, verl 등)가 채택
- (3) 이후 방법들이 공통으로 기반으로 삼는 형식·알고리즘을 정립

자료 출처는 두 갈래입니다. vault 노트와 웹 검색입니다. arXiv ID는 arXiv API로 제목을 대조했습니다(2026년 하반기 일부는 API 호출 한도에 걸려 검색 결과와 vault 노트의 링크로만 확인했고, 해당 행에 표시했습니다).

## 1. 계보 요약

이 계보는 원소당 bit 수를 줄여 tensor core 처리량과 메모리 대역폭을 동시에 얻으면서, 그 대가로 줄어드는 동적 범위와 정밀도를 어떻게 메우는지를 다룹니다. 메우는 도구는 거의 하나로 수렴합니다. scale factor를 얼마나 잘게 붙이느냐(scaling 입도)이며, 입도는 FP16의 전역 loss scale 하나에서 FP8의 per-tensor, DeepSeek-V3의 1×128·128×128 블록, MX의 32원소, NVFP4의 16원소로 계속 잘아졌습니다. 갈래는 넷입니다. 학습 형식 갈래(FP16 → BF16 → FP8 → 블록 FP8 → MXFP8 → NVFP4), FP4 학습을 가능하게 하는 알고리즘 갈래(stochastic rounding, random Hadamard transform, 비편향 gradient 추정), 추론 양자화 갈래(weight-only GPTQ·AWQ, activation outlier 처리, KV cache, 그리고 배포 형식을 학습에 넣는 QAT), 그리고 2025년 하반기부터 커진 RL 저정밀도 갈래입니다. RL 갈래는 rollout 엔진과 learner의 수치 차이(training-inference mismatch)가 정책 비율을 오염시키는 문제를 다루며, FP8 rollout에서 출발해 2026년에는 NVFP4 rollout과 저정밀 형식 그대로의 end-to-end RL로 넘어갔습니다.

## 2. 계보도

```
Mixed Precision Training (FP16 + FP32 master + loss scaling, 2017)
├── BF16 (지수 8bit, loss scaling 불필요, 2019)
│   └── [RL] FP16 vs BF16 mismatch 재검토 (2025.10)
└── FP8 Formats E4M3/E5M2 (2022) + Transformer Engine delayed scaling (per-tensor)
    ├── FP8-LM (FP8 gradient·optimizer state, 2023)
    ├── Scaling FP8 to trillion tokens (Smooth-SwiGLU, 2024) ─ COAT (FP8 optimizer state, 2024)
    ├── DeepSeek-V3 fine-grained FP8 (1×128 / 128×128 블록, CUDA core promotion, 2024.12)
    │   ├── Towards Fully FP8 GEMM Training (2025)
    │   └── DeepSeek-V4 (FP8 기본 + MoE expert·indexer FP4 QAT, 2026.04)
    └── OCP Microscaling MX (32원소 블록 + E8M0 scale, 2023)
        ├── MXFP8 pretraining recipe (E8M0 올림 규칙, 2025.05)
        ├── Training LLMs with MXFP4 (SR + RHT, 2025.02) ─ FP4 All the Way / Quartet (2025.05)
        │   └── Quartet II (NVFP4 비편향 추정, 2026.01)
        ├── gpt-oss (MoE weight MXFP4 후학습, 2025.08) ─ Kimi K3 (MXFP4/MXFP8 QAT, 2026.07)
        └── NVFP4 (16원소 블록 + E4M3 scale + FP32 tensor scale)
            ├── Pretraining LLMs with NVFP4 (RHT, 2D weight 블록, SR, 2025.09)
            │   ├── Nemotron 3 Super / Ultra (NVFP4 사전학습 채택, 2026)
            │   ├── TetraJet-v2, Outlier Dynamics, Full-Stack FP4 (2025.10~2026.07)
            │   └── Thinking Machines End-to-End 4-bit (NVFP4 fwd / MXFP8 bwd, 사전학습~RL, 2026)
            └── [RL] NVFP4 rollout 갈래 (아래)

추론 양자화 (Transformer 이후)
├── LLM.int8() (outlier 분리, 2022) ─ SmoothQuant (activation→weight 난이도 이전, 2022)
│   └── QuaRot / SpinQuant (회전으로 outlier 제거, 2024) ─→ NVFP4 학습의 RHT로 이어짐
├── GPTQ (2차 정보 기반 weight-only, 2022) ─ AWQ (activation 인지 채널 scaling, 2023)
│   └── QaRL (W4A16 rollout, 2026.04)
├── KIVI 등 KV cache 양자화 (2024)
└── 배포 형식 QAT: Kimi K2 Thinking INT4 (2025.11) ─ GLM-5 INT4 QAT ─ DeepSeek-V4 FP4 QAT ─ Kimi K3 MXFP4 QAT

RL 저정밀도 (training-inference mismatch)
├── BF16 학습 + FP8/INT8 rollout + TIS 보정 (FlashRL 계열, 2025; verl rollout correction)
│   ├── FP8-RL (verl FP8 rollout 스택, 2026.01)
│   ├── Jet-RL (학습·rollout 정밀도 흐름 통일, 2026.01)
│   └── Towards Full-Pipeline FP8 RL (Calibrated Clipping, 2026.09)
├── Score Centering (IS 없이 drift 항을 덧셈형으로 상쇄, 2026.09) ─ Mixed-Precision Mixed-Accelerator Samplers (SC + MIS 실전 적용)
├── QeRL (NVFP4 + LoRA, 양자화 잡음 = 탐색, 2025.10)
├── QaRL (learner도 rollout과 같은 저비트 GEMM, 2026.04)
└── NVFP4 RL
    ├── QUADS (activation 오차 정렬, 2026.07) ─ The 4-bitter Lesson (2026)
    ├── TRACE (rollout 유도 QAT, 2026.10) ─ TRIAGE (방향 인지 mismatch 안정화, 2026.10)
    ├── miniTE (실행 명세 차이 진단, 2026.10)
    └── Stochastic Rounding end-to-end low-precision async RL (2026.12)
```

## 3. 논문 표

vault 경로는 vault 루트 기준 상대 경로입니다.

### 3.1 학습 형식과 scaling 입도 (본류)

| 순서 | 논문 | contribution (앞 방법 대비 바뀐 점) | 시각화 아이디어 | 채택 근거 | vault 노트 | 필수/선택 |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | Mixed Precision Training (2017, [1710.03740](https://arxiv.org/abs/1710.03740)) | FP32 학습을 FP16 연산 + FP32 master weight + 전역 loss scaling으로 바꿔, 작은 gradient가 FP16 표현 하한 아래로 사라지는 문제를 scale 하나로 막았습니다. | (a) FP16 비트 배치(1/5/10)와 표현 가능 구간을 로그 축 수직선에 그리고 gradient 히스토그램이 하한 밖으로 빠지는 모습, loss scale을 곱하면 히스토그램이 오른쪽으로 이동하는 모습. (b) FP32 master → FP16 사본 → forward/backward → unscale → master 갱신 루프 다이어그램 | PyTorch AMP `GradScaler`, Megatron `grad_scaler.py` | 없음 | 필수 |
| 2 | A Study of BFLOAT16 for Deep Learning Training (2019, [1905.12322](https://arxiv.org/abs/1905.12322)) | 지수 비트를 FP32와 같은 8bit로 두고 가수를 7bit로 줄여, loss scaling 없이 FP32와 비슷한 동적 범위를 얻었습니다(최대값 3.38e38, subnormal 없음, Table 1). FP16 대조군 없이 FP32 대비 동등성만 보였고 모든 결과는 에뮬레이션입니다. | FP32/FP16/BF16 비트 배치를 세 줄로 나란히 놓고, 같은 수직선 위에 세 형식의 표현 범위·간격을 겹쳐 그림 | A100 이후 사전학습 기본 정밀도(미확인), Megatron `--bf16` | 없음 | 필수 |
| 3 | FP8 Formats for Deep Learning (2022, [2209.05433](https://arxiv.org/abs/2209.05433)) | 8bit를 E4M3(forward의 weight·activation, 정밀도 우선)와 E5M2(backward의 gradient, 범위 우선) 두 형식으로 나누고 per-tensor scale과 함께 쓰는 규약을 정했습니다. per-tensor scale 권고는 "some networks require"로 조건부이고, 이를 보인 실험(§4.3)은 학습이 아니라 BF16 모델의 추론 PTQ입니다. 학습의 scale 결정 방법은 "beyond the scope"입니다. | E4M3과 E5M2 비트 배치, 그리고 두 형식이 표현하는 값 256개를 로그 축에 점으로 찍어 간격 차이를 보임. GEMM 세 개(fwd, dgrad, wgrad)에 각각 어느 형식이 들어가는지 표시 | H100 tensor core 하드웨어 형식, Transformer Engine 기본 형식 | 없음 | 필수 |
| 4 | Transformer Engine FP8 delayed scaling (NVIDIA 문서, [FP8 primer](https://docs.nvidia.com/deeplearning/transformer-engine/user-guide/examples/fp8_primer.html), [scaling 전략 블로그](https://developer.nvidia.com/blog/per-tensor-and-per-block-scaling-strategies-for-effective-fp8-training/)) | 현재 텐서의 amax를 계산하는 비용을 피하려고, 직전 N step의 amax 이력으로 이번 step의 per-tensor scale을 정합니다. 기본값은 `amax_history_len=1024`, `margin=0`입니다(main 브랜치 `transformer_engine/common/recipe/__init__.py`. docs.nvidia.com primer 주소는 2026-12-22 조회 시 404라 GitHub `docs/examples/fp8_primer.ipynb`로 확인). | 시간 축에 amax 이력 창을 그리고 다음 step scale이 이력 최대값에서 나오는 모습, 갑자기 큰 값이 들어오면 overflow가 나는 순간을 표시. current scaling과 나란히 비교 | Transformer Engine, Megatron FP8 학습 기본 recipe | 없음 | 필수 (논문 아님, 문서로 인용) |
| 5 | FP8-LM (2023, [2310.18313](https://arxiv.org/abs/2310.18313)) | GEMM뿐 아니라 gradient 통신과 optimizer state까지 FP8로 내리는 단계적 프레임워크를 제시했습니다. | 학습 메모리 막대(weight, grad, Adam m·v, master)를 BF16 기준과 FP8-LM 단계별로 나란히 쌓은 그림 | MS-AMP 라이브러리. 프런티어 채택은 미확인 | 없음 | 선택 |
| 6 | Scaling FP8 Training to Trillion-Token LLMs (2024, [2409.12517](https://arxiv.org/abs/2409.12517)) | 긴 학습 후반에 SwiGLU가 weight 정렬로 outlier를 키워 FP8이 발산한다는 원인을 찾고 Smooth-SwiGLU로 막았습니다. | 학습 step에 따른 SwiGLU 출력 amax 곡선과 발산 시점, Smooth-SwiGLU의 채널별 scale 위치 | 미확인 | 없음 | 선택 |
| 7 | COAT (2024, [2410.19313](https://arxiv.org/abs/2410.19313)) | Adam optimizer state와 activation을 FP8로 압축하면서 dynamic range expansion으로 FP8 범위를 꽉 채웁니다. | optimizer state 값 분포를 FP8 표현 범위 위에 겹치고, 범위 확장 전후 사용 구간 비교 | 미확인 | 없음 | 선택 |
| 8 | Microscaling Data Formats for Deep Learning (OCP MX, 2023, [2310.10537](https://arxiv.org/abs/2310.10537)) | scale을 텐서 하나가 아니라 32원소 블록마다 E8M0(2의 거듭제곱) 하나씩 붙이는 형식군(MXFP8/MXFP6/MXFP4/MXINT8)을 표준으로 정했습니다. | 32칸 블록 하나에 원소 비트(E4M3 또는 E2M1)와 공유 E8M0 scale 칸을 붙인 메모리 배치도. 블록 안 최대값이 scale을 정하는 과정 | OCP 표준, Blackwell tensor core의 native block scale 명령 | 없음 | 필수 |
| 9 | DeepSeek-V3 fine-grained FP8 (2024, [2412.19437](https://arxiv.org/abs/2412.19437) §3.3) | per-tensor scale을 activation 1×128 타일, weight 128×128 블록 scale로 바꾸고, H800 tensor core의 FP8 누적 정밀도(약 14bit) 부족을 128원소마다 CUDA core FP32로 승격해 메웠습니다. 누적 오차 "약 2%"는 K = 4096 무작위 행렬 GEMM 예비 시험 값이고, 승격만 끈 학습 ablation은 없습니다. 모든 텐서에 E4M3을 씁니다. | (a) activation 행렬의 1×128 타일과 weight의 128×128 블록을 색으로 칠한 격자. (b) K 축을 따라 WGMMA 4회 누적 후 FP32 레지스터로 옮기는 promotion 타임라인 | DeepSeek-V3/R1 학습, DeepGEMM 커널, verl FP8 rollout의 blockwise 형식(verl `docs/low_precision/fp8.md`) | `Models/DeepSeek/DeepSeek-V3.md` | 필수 |
| 10 | Towards Fully FP8 GEMM LLM Training at Scale (2025, [2505.20524](https://arxiv.org/abs/2505.20524)) | attention 투영까지 포함해 모든 GEMM을 FP8로 돌리도록 outlier를 줄이는 구조 변경을 제안했습니다. | Transformer 블록 도식에서 FP8 GEMM과 고정밀 GEMM을 색으로 나눈 "정밀도 지도" 비교 | 미확인 | 없음 | 선택 |
| 11 | Recipes for Pre-training LLMs with MXFP8 (2025, [2506.08027](https://arxiv.org/abs/2506.08027)) | MX 명세의 E8M0 scale 계산을 내림에서 올림으로 바꾸고 gradient도 E5M2 대신 E4M3을 써서(§3.2.2) MXFP8 사전학습이 BF16을 따라잡게 했습니다. 결과는 MX 하드웨어가 아니라 Hopper 에뮬레이션입니다. | 블록 amax에서 E8M0 지수를 고를 때 floor와 ceil 각각에서 최대 원소가 E4M3 범위를 넘는지(포화) 보여 주는 수직선 | NVIDIA Megatron + Transformer Engine MXFP8 recipe | 없음 | 필수 |
| 12 | Optimizing LLM Training Using FP4 Quantization (2025, [2501.17116](https://arxiv.org/abs/2501.17116)) | FP4 학습에서 양자화 함수의 미분을 근사하는 DGE와 outlier clamp·보상으로 첫 FP4 LLM 학습 결과를 냈습니다. | 계단 함수 양자화기와 그 미분(STE 대 DGE 곡선) 비교 그래프 | 미확인 | 없음 | 선택 |
| 13 | Training LLMs with MXFP4 (2025, [2502.20586](https://arxiv.org/abs/2502.20586)) | backward GEMM을 MXFP4로 돌리면서 stochastic rounding으로 비편향을 맞추고 random Hadamard transform으로 블록 내 분산을 줄였습니다. | (a) 값 하나가 인접 두 격자점으로 확률적으로 반올림되는 그림. (b) RHT 전후 블록 값 분포가 평평해지는 히스토그램 | 이후 NVFP4 사전학습 recipe의 SR·RHT 구성 요소와 같은 기법(채택 관계는 미확인) | 없음 | 선택 |
| 14 | Quartet (2025, [2505.14669](https://arxiv.org/abs/2505.14669)) / FP4 All the Way (2025, [2505.19115](https://arxiv.org/abs/2505.19115)) | 모든 주요 GEMM을 FP4로 돌리는 완전 FP4 학습을 제시하고, 정밀도별 scaling law로 FP4가 연산 최적일 수 있는 구간을 보였습니다. | 정밀도별 loss-연산량 Pareto 곡선, FP4 학습의 forward/backward 각 GEMM 형식 표 | 미확인 | 없음 | 선택 |
| 15 | Pretraining Large Language Models with NVFP4 (2025, [2509.25149](https://arxiv.org/abs/2509.25149)) | NVFP4(16원소 블록, E4M3 블록 scale + FP32 tensor scale)로 12B 모델을 10T 토큰 학습하며, RHT·2D weight 블록 scaling·gradient SR·일부 층 BF16 유지 recipe를 정립했습니다. 12B는 처음 2블록과 마지막 8블록을 BF16으로 둬 linear의 16%입니다(약 15%는 일반 권고). | (a) MXFP4(32원소, E8M0)와 NVFP4(16원소, E4M3 + FP32) 두 단계 scale 배치를 나란히 그린 메모리 그림. (b) 2D 16×16 weight 블록이 전치해도 같은 양자화를 주는 이유. (c) 층 위치별 정밀도 지도 | Nemotron 3 Super·Ultra가 NVFP4로 사전학습(vault 노트, NVIDIA 기술 보고서), Transformer Engine NVFP4 recipe | `Training/Methods/Pre-Training/Training-Efficiency/Pretraining-Large-Language-Models-with-NVFP4.md` | 필수 |
| 16 | Scaling Laws for Precision (2024, [2411.04330](https://arxiv.org/abs/2411.04330)) | 학습·추론 정밀도를 scaling law 변수로 넣어, 과학습된 모델일수록 사후 양자화 손실이 커진다는 것을 보였습니다. | 토큰/파라미터 비율에 따른 PTQ loss 증가 곡선 | 분석 논문, 채택 대상 아님 | `Analysis/Scaling-Laws/Scaling-Laws-for-Precision.md` | 선택 |

### 3.2 추론 양자화와 배포 형식 QAT

포함 여부 판단: 계보 deck의 축이 "비트 배치와 scale 단위"라면 추론 양자화는 같은 축 위에 있으므로 갈래 하나로 넣습니다. 다만 deck 분량을 고려해 원조와 이후 RL rollout 양자화가 직접 기반으로 삼는 두 편(GPTQ, AWQ)만 필수로 두고, outlier·회전·KV cache는 선택으로 둡니다. 배포 형식 QAT는 2025~2026년 프런티어 모델이 공통으로 채택했으므로 사례 하나(DeepSeek-V4)를 필수로 둡니다.

| 순서 | 논문 | contribution | 시각화 아이디어 | 채택 근거 | vault 노트 | 필수/선택 |
| --- | --- | --- | --- | --- | --- | --- |
| 17 | LLM.int8() (2022, [2208.07339](https://arxiv.org/abs/2208.07339)) | 6.7B 이상 모델에서 소수 hidden 채널에 큰 outlier가 생긴다는 것을 찾고, 그 채널만 FP16으로 분리하는 혼합 분해를 제시했습니다. | activation 행렬 히트맵에서 몇 개 열만 밝게 튀는 모습과 그 열을 떼어 FP16 GEMM으로 보내는 분해 그림 | bitsandbytes | 없음 | 선택 |
| 18 | SmoothQuant (2022, [2211.10438](https://arxiv.org/abs/2211.10438)) | 채널별 scale로 activation의 양자화 난이도를 weight 쪽으로 옮겨 W8A8을 가능하게 했습니다. | activation 채널 크기 막대와 weight 채널 크기 막대가 smoothing 전후로 고르게 바뀌는 쌍 그림 | TensorRT-LLM 등 추론 엔진 W8A8 경로(세부 채택 범위 미확인) | `Model-Patch/Quantization/SmoothQuant-Accurate-and-Efficient-Post-Training-Quantization-for-Large-Language-Models.md` | 선택 |
| 19 | GPTQ (2022, [2210.17323](https://arxiv.org/abs/2210.17323)) | 층별 재구성 오차를 Hessian 역행렬로 보정하며 열 단위로 순차 양자화해, 175B 모델을 몇 시간 만에 3~4bit weight-only로 줄였습니다. 기본 격자는 행별 min-max이고 group 128은 선택 옵션입니다(group 128이 기본인 것은 AWQ). | weight 행렬의 열을 왼쪽부터 하나씩 양자화하고 남은 열에 오차를 퍼뜨리는 애니메이션 | vLLM·SGLang의 GPTQ 커널, 이후 W4A16 rollout(QaRL)의 형식 | `Model-Patch/Quantization/GPTQ-Accurate-Post-Training-Quantization-for-Generative-Pre-trained-Transformers.md` | 필수 |
| 20 | AWQ (2023, [2306.00978](https://arxiv.org/abs/2306.00978)) | activation 크기로 중요한 1% weight 채널을 골라 양자화 전에 scale up해 보호합니다. 역전파나 재구성 없이 동작합니다. | 채널별 activation 크기 막대로 salient 채널을 표시하고, scale을 곱해 양자화 격자 대비 상대 오차가 줄어드는 그림 | vLLM·SGLang AWQ 커널(MLSys 2024 best paper로 알려짐, 미확인) | `Model-Patch/Quantization/AWQ-Activation-Aware-Weight-Quantization-for-On-Device-LLM-Compression-and-Acceleration.md` | 필수 |
| 21 | QuaRot (2024, [2404.00456](https://arxiv.org/abs/2404.00456)) / SpinQuant (2024, [2405.16406](https://arxiv.org/abs/2405.16406)) | 직교 회전(Hadamard 또는 학습된 회전)을 weight와 activation에 넣어 outlier를 없애고 W4A4를 가능하게 했습니다. | 2차원 점구름이 축 방향으로 길게 튀어 있다가 회전 후 둥글게 퍼지는 그림, 회전이 다음 층에 흡수되는 계산 그래프 | NVFP4 사전학습의 RHT와 같은 원리(직접 계승 관계는 미확인) | `Model-Patch/Quantization/SpinQuant-LLM-Quantization-with-Learned-Rotations.md` (QuaRot은 없음) | 선택 |
| 22 | KIVI (2024, [2402.02750](https://arxiv.org/abs/2402.02750)) | KV cache에서 key는 채널별, value는 토큰별로 양자화해야 오차가 작다는 관찰로 2bit KV cache를 만들었습니다. | K 행렬과 V 행렬에 각각 scale 그룹 방향(열 대 행)을 화살표로 그린 그림 | 추론 엔진의 FP8 KV cache가 실무 표준이며 KIVI 자체의 채택은 미확인 | 없음 | 선택 |
| 23 | QLoRA (2023, [2305.14314](https://arxiv.org/abs/2305.14314)) | 정규분포 분위수에 맞춘 NF4 형식과 double quantization으로 4bit 기반 모델 위에서 LoRA 미세조정을 가능하게 했습니다. | NF4 16개 격자점을 정규분포 위에 찍고 균등 INT4 격자와 비교 | bitsandbytes, PEFT | `Training/Methods/PEFT/QLoRA.md` | 선택 |
| 24 | gpt-oss model card (2025, [2508.10925](https://arxiv.org/abs/2508.10925)) | MoE weight(전체 파라미터의 90% 이상)를 MXFP4(파라미터당 4.25bit)로 후학습해 120B 모델을 80GB GPU 한 장에 올렸습니다. | 120B 체크포인트 크기를 BF16 대 MXFP4 막대로 비교하고, 4.25bit = 4bit 원소 + 32원소당 8bit scale 계산식을 블록 그림에 붙임 | OpenAI 공개 모델 | `Models/OpenAI/GPT-oss.md` | 선택 |
| 25 | Kimi K2 Thinking INT4 QAT (2025.11, [블로그](https://www.kimi.com/blog/kimi-k2-thinking.html)) | 긴 decode에서 PTQ 손실이 커지는 문제를 post-training 단계 INT4 weight-only QAT(MoE)로 풀고 벤치마크를 INT4로 보고했습니다. | BF16 master → fake quant(STE) → forward, backward는 master로 흐르는 QAT 루프 다이어그램 | Moonshot 공식 모델, SGLang 팀의 INT4 QAT 재현([LMSYS 블로그](https://www.lmsys.org/blog/2026-01-26-int4-qat)) | 없음 | 선택 |
| 26 | DeepSeek-V4 (2026.04, [2606.19348](https://arxiv.org/abs/2606.19348)) | FP8 기본 학습 위에 post-training 단계에서 MoE expert weight와 sparse attention indexer QK 경로를 MXFP4 QAT로 학습했습니다. FP4 → FP8 역양자화가 무손실이라 FP8 학습 프레임워크를 그대로 씁니다(§5.2.1). 원문 동기는 배포 효율뿐이고 QAT 대 BF16·FP8 통제 비교는 없습니다. | 1.6T 모델의 모듈별 정밀도 지도(FP8 본체, FP4 expert, FP4 indexer, BF16 유지 부분) | DeepSeek-V4 Pro/Flash 공식 체크포인트, NVIDIA Megatron-Bridge 지원 | `Models/DeepSeek/DeepSeek-V4.md` | 필수 |
| 27 | GLM-5 (2026.02, [2602.15763](https://arxiv.org/abs/2602.15763)) / Kimi K3 (2026.07, [기술 보고서](https://github.com/MoonshotAI/Kimi-K3/blob/main/k3_tech_report.pdf)) | GLM-5는 SFT 단계 INT4 QAT와 학습·오프라인 양자화의 bitwise 일치를, Kimi K3는 SFT부터 RL까지 MXFP4 expert weight·MXFP8 activation QAT를 적용했습니다. | DeepSeek-V4 정밀도 지도와 같은 틀에 세 모델을 열로 놓고 QAT 적용 단계(사전학습/SFT/RL)를 표시 | 각 사 공식 모델 | `Models/ZAI/GLM-5-from-Vibe-Coding-to-Agentic-Engineering.md`, `Models/Moonshot/Kimi-K3-Open-Frontier-Intelligence.md` | 선택 |

### 3.3 RL 저정밀도 (training-inference mismatch)

| 순서 | 논문 | contribution | 시각화 아이디어 | 채택 근거 | vault 노트 | 필수/선택 |
| --- | --- | --- | --- | --- | --- | --- |
| 28 | "Your Efficient RL Framework Secretly Brings You Off-Policy RL Training"(Yao·Liu 외, [블로그](https://fengyao.notion.site/off-policy-rl), 2025-08-05) + FlashRL(Liu·Yao 외, [블로그](https://fengyao.notion.site/flash-rl), 2025-08-11) | 두 블로그입니다. 앞 글은 rollout 엔진(vLLM)과 learner(FSDP)의 확률 차이가 같은 BF16에서도 생긴다는 것을 보이고 truncated importance sampling(TIS)을 제안했고, FlashRL은 INT8/FP8 rollout에 TIS를 묶었습니다. TIS의 C는 블로그가 값을 정하지 않습니다(C = 2는 FP8-RL §2.1.3과 verl 기본값). | 같은 토큰에 대한 rollout log-prob과 learner log-prob 산점도, 대각선에서 벗어난 점과 TIS 상한 clamp 선 | verl rollout correction(`rollout_is`, TIS·MIS)이 같은 보정을 구현(verl `docs/algo/rollout_corr.md`) | 없음 | 필수 |
| 29 | Defeating the Training-Inference Mismatch via FP16 (2025, [2510.26788](https://arxiv.org/abs/2510.26788)) | BF16의 짧은 가수가 mismatch의 주원인이라며, RL에서는 FP16 + loss scaling으로 돌아가는 것이 알고리즘 보정보다 효과적이라고 주장했습니다. | BF16(7bit 가수)과 FP16(10bit 가수)의 반올림 간격을 확대한 수직선, 학습 step별 mismatch KL 두 곡선 | 프레임워크 채택은 미확인 | `Training/Methods/Optimization/Numerical-Precision/FP16-vs-BF16-RL-Stability.md` | 필수 (정밀도 형식 갈래와 RL 갈래를 잇는 논문) |
| 30 | QeRL (2025, [2510.11696](https://arxiv.org/abs/2510.11696)) | NVFP4 weight + LoRA로 RL을 돌리며, 양자화 잡음이 정책 엔트로피를 올려 탐색을 돕는다고 보고하고 잡음 크기를 조절하는 장치를 넣었습니다. | 학습 step별 엔트로피 곡선(BF16 대 NVFP4)과 잡음 스케줄 | 미확인 | `Training/Methods/RL/Policy-Optimization/Entropy-Stability/Quantization-enhanced-Reinforcement-Learning.md` | 선택 |
| 31 | FP8-RL (2026.01, [2601.18150](https://arxiv.org/abs/2601.18150)) | verl에서 BF16 학습 + blockwise FP8 rollout(KV cache 포함)을 구현하고, 매 step weight 재양자화 동기화와 token-level TIS로 BF16에 가까운 학습 곡선을 유지했습니다. | 학습 엔진 → 재양자화 → rollout 엔진으로 가는 weight sync 파이프라인 그림, 처리량 막대(rollout 처리량 최대 44%: linear W8A8 약 20% + KV FP8 38%. verl 문서 수치는 논문과 다름) | verl FP8 rollout 모드(verl `docs/low_precision/fp8.md`) | `Infrastructure/RL-Training-Systems/FP8-RL-A-Practical-and-Stable-Low-Precision-Stack-for-LLM-Reinforcement-Learning.md` | 필수 |
| 32 | Jet-RL (2026.01, [2601.14243](https://arxiv.org/abs/2601.14243)) | BF16 학습 + FP8 rollout 대신 학습 forward도 rollout과 같은 FP8 흐름으로 통일해 mismatch 원인 자체를 없앴습니다. 원문 안에서 같은 실험의 모델 이름이 Fig.3 캡션(Qwen3-8B-Base)과 §3.3 본문(Qwen2.5-7B)에서 다르고, FP8-RL은 인용하지 않습니다. | "BF16-train-FP8-rollout"과 "unified FP8" 두 데이터 흐름도를 나란히 그리고 정밀도가 갈라지는 지점을 빨간색으로 표시 | 논문이 비교 대상으로 VeRL·SLIME·NeMo-RL·OpenRLHF의 BF16-train-FP8-rollout 패턴을 지목. verl의 FP8 End-to-End 모드가 같은 구성(직접 계승 관계는 미확인) | `Infrastructure/RL-Training-Systems/Jet-RL-Enabling-On-Policy-FP8-Reinforcement-Learning-with-Unified-Training-and-Rollout-Precision-Flow.md` | 필수 |
| 32a | Score Centering Stabilizes Off-Policy RL (2026.09, [2609.20807](https://arxiv.org/abs/2609.20807)) | policy gradient 기대 갱신을 drift(sampler를 교사로 삼는 증류 방향)와 signal로 나눠 mismatch가 RL에서만 누적되는 이유를 설명하고, 각 토큰 score에서 sampler 분포 아래 기대 score를 빼 drift를 prefix마다 0으로 만듭니다. IS 비율·clipping·masking 없이 sampler top-k logprob만으로 근사하며 TIS·MIS 위에 얹을 수 있습니다. | ① 상수 보상 사고실험(§4, 실험 아님): on-policy는 기대 score 0, mismatch 아래에서는 0이 아닌 drift 벡터 ② 기대 갱신 = drift + signal 분해 그림 ③ IS 계열(곱셈형 비율, 자르기·버리기 격자)과 score centering(덧셈형 보정) 비교 ④ INT8 W/A + INT4 KV sampler에서 학습 정확도 SC 30% / TIS 12% / 나머지 5% 미만 막대 | Modal의 NVFP4·FP8·BF16 이종 sampler 256K agentic coding RL이 SC + MIS로 적용(vault `Toward-RL-on-Mixed-Precision-Mixed-Accelerator-Samplers`). 주류 프레임워크 채택은 미확인 | `Training/Methods/RL/Policy-Optimization/Off-Policy/Policy-Correction/Score-Centering-Stabilizes-Off-Policy-Reinforcement-Learning.md` | 필수 (사용자 지정) |
| 33 | QaRL (2026.04, [2604.07853](https://arxiv.org/abs/2604.07853)) | W4A16 등 저비트 rollout과 같은 GEMM으로 learner의 log-prob을 계산하고(STE backward), 저비트 rollout의 깨진 토큰을 TBPO로 걸러냅니다. | Jet-RL 그림과 같은 틀에서 weight-only 4bit 경로, 깨진 토큰 응답을 걸러내는 clipping 영역 그림 | 미확인 | `Training/Methods/Optimization/Numerical-Precision/QaRL-Rollout-Aligned-Quantization-Aware-RL-for-Fast-and-Stable-Training-under-Training-Inference-Mismatch.md` | 선택 |
| 34 | QUADS (2026.07, [2607.15810](https://arxiv.org/abs/2607.15810)) | MoE NVFP4 W4A4 rollout에서 mismatch를 지배하는 것은 weight가 아니라 activation 양자화 오차임을 보이고, 학습기와 엔진 양쪽의 오차를 정렬했습니다. | weight 오차 대 activation 오차 기여 분해 막대, 양쪽 QDQ 경로 정렬도 | 미확인 | `Training/Methods/Optimization/Numerical-Precision/QUADS:-Stabilizing-NVFP4-Reinforcement-Learning-for-MoE-via-QUantization-error-Alignment-across-Dual-Sides.md` | 선택 |

### 3.4 2026년 FP4 학습 후속 (선택)

| 순서 | 논문 | contribution | 시각화 아이디어 | 채택 근거 | vault 노트 | 필수/선택 |
| --- | --- | --- | --- | --- | --- | --- |
| 35 | TetraJet-v2 (2025.10, [2510.27527](https://arxiv.org/abs/2510.27527)) | NVFP4 학습에서 weight가 양자화 경계 근처에서 진동하는 문제와 outlier를 각각 억제했습니다. | 경계 양쪽을 오가는 weight 궤적 그림 | 미확인 | 없음 | 선택 |
| 36 | Quartet II (2026.01, [2601.22813](https://arxiv.org/abs/2601.22813)) | NVFP4용 비편향 양자화 MS-EDEN으로 SR보다 분산이 작은 gradient 추정을 제시했습니다. | SR 대 MS-EDEN의 오차 분산 비교 히스토그램 | 미확인 | 없음 | 선택 |
| 37 | Dissecting Outlier Dynamics in LLM NVFP4 Pretraining (2026.02, [2602.02047](https://arxiv.org/abs/2602.02047)) | NVFP4 학습 중 outlier가 어디서 언제 생기는지 추적하고 Hot-Channel Patch와 CHON recipe를 제안했습니다. | 층×step 히트맵으로 outlier 채널의 생성 시점 | 미확인 | 없음 | 선택 |
| 38 | Nemotron 3 Super (2026, [2604.12374](https://arxiv.org/abs/2604.12374)) / Ultra (2026, [2606.15007](https://arxiv.org/abs/2606.15007)) | NVFP4 사전학습을 120B·550B MoE 규모의 25T·20T 토큰 학습에 적용하고, 중간 BF16 전환 ablation으로 loss gap을 보고했습니다. | 학습 토큰에 따른 NVFP4 대 BF16 loss gap 곡선, 정밀도 분할(routed expert NVFP4, shared expert·Mamba FP8, attention BF16) | NVIDIA 공식 모델 | `Models/Nemotron/Nemotron-3-Super.md`, `Models/Nemotron/Nemotron-3-Ultra-Open-Efficient-Mixture-of-Experts-Hybrid-Mamba-Transformer-Model-for-Agentic-Reasoning.md` | 선택 (NVFP4 행의 채택 근거로 함께 소개) |
| 39 | Full-Stack FP4 (2026.07, [2607.04422](https://arxiv.org/abs/2607.04422)) | projection뿐 아니라 AdamW state, Muon 연산, attention까지 NVFP4로 내리는 모듈별 recipe를 제시했습니다. | 학습 메모리 막대에서 FP4로 내려간 구성 요소를 층층이 색칠 | 미확인 | 없음 | 선택 |
| 40 | End-to-End 4-Bit Training (Thinking Machines, 2026, [블로그](https://thinkingmachines.ai/blog/end-to-end-4-bit-training/)) | MoE expert forward NVFP4·backward MXFP8 recipe 하나를 사전학습부터 RL rollout까지 바꾸지 않고 써서 mismatch를 처음부터 없앴습니다. forward NVFP4 텐서를 MXFP8로 SR 재양자화해 기댓값을 맞춥니다. | 사전학습·SFT·RL 세 단계 가로 띠 위에 같은 정밀도 recipe가 이어지는 그림, NVFP4 → 복원 → 전치 → MXFP8 SR 변환 경로 | Thinking Machines 자사 모델(Inkling 2 Small) 학습. 외부 채택 미확인 | `Training/Methods/Optimization/Numerical-Precision/End-to-End-4-Bit-Training.md` | 선택 |

## 4. 2025~2026 추가 후보 (vault에 없던 논문)

아래는 vault에 노트가 없는 논문입니다. 2026년 하반기 항목은 웹 검색 결과로 존재를 확인했고 본문은 읽지 않았습니다.

| 논문 | 연도 | 위치 | 비고 |
| --- | --- | --- | --- |
| Optimizing LLM Training Using FP4 Quantization ([2501.17116](https://arxiv.org/abs/2501.17116)) | 2025.01 | FP4 학습 초기 | 표 12 |
| Training LLMs with MXFP4 ([2502.20586](https://arxiv.org/abs/2502.20586)) | 2025.02 | SR + RHT | 표 13 |
| Quartet ([2505.14669](https://arxiv.org/abs/2505.14669)), FP4 All the Way ([2505.19115](https://arxiv.org/abs/2505.19115)) | 2025.05 | 완전 FP4 학습 | 표 14, Quartet은 강의 노트만 있음 |
| Towards Fully FP8 GEMM LLM Training at Scale ([2505.20524](https://arxiv.org/abs/2505.20524)) | 2025.05 | 블록 FP8 후속 | 표 10 |
| TetraJet-v2 ([2510.27527](https://arxiv.org/abs/2510.27527)) | 2025.10 | NVFP4 학습 | 표 35 |
| Kimi K2 Thinking INT4 QAT ([블로그](https://www.kimi.com/blog/kimi-k2-thinking.html)) | 2025.11 | 배포 QAT | 표 25 |
| Quartet II ([2601.22813](https://arxiv.org/abs/2601.22813)) | 2026.01 | NVFP4 학습 | 표 36 |
| Dissecting Outlier Dynamics in NVFP4 Pretraining ([2602.02047](https://arxiv.org/abs/2602.02047)) | 2026.02 | NVFP4 학습 | 표 37 |
| AIS: Adaptive Importance Sampling for Quantized RL ([2605.13907](https://arxiv.org/abs/2605.13907)) | 2026.05 | RL, diffusion LLM의 FP8 rollout | 검색 초록만 확인 |
| Rethinking Shrinkage Bias in LLM FP4 Pretraining, UFP4 ([2606.20381](https://arxiv.org/abs/2606.20381)) | 2026.06 | FP4 학습 | 제목만 확인 |
| Full-Stack FP4 ([2607.04422](https://arxiv.org/abs/2607.04422)) | 2026.07 | FP4 학습 | 표 39 |
| Stable FP4 Training via Transposition-Invariant Block Quantization ([2607.24953](https://arxiv.org/abs/2607.24953)) | 2026.07 | FP4 학습, 2D 블록 계열로 보임 | 제목만 확인 |
| Format-Aware Fusion for Fast FP4 Pretraining ([2610.00053](https://arxiv.org/abs/2610.00053)) | 2026.10 | MXFP4/NVFP4 커널 | 검색 초록만 확인 |
| TRACE: Rollout-Guided QAT for FP4 RL of MoE ([2610.07767](https://arxiv.org/abs/2610.07767)) | 2026.10 | NVFP4 RL | arXiv API로 제목 확인 |
| TRIAGE: Direction-Aware Mismatch Stabilization of Native NVFP4 RL ([2610.07043](https://arxiv.org/abs/2610.07043)) | 2026.10 | NVFP4 RL | arXiv API로 제목 확인 |
| Training–Rollout Mismatch in Low-Precision LLM RL: A Survey ([preprints.org](https://www.preprints.org/manuscript/202610.2922)) | 2026.10 | RL 갈래 서베이 | deck의 RL 갈래 목차를 잡을 때 참고 |

vault에는 있지만 Roadmap Low Precision RL 목록(FP8-RL, Jet-RL, QaRL, QUADS)에는 빠진 2026년 RL 저정밀도 노트도 있습니다. 갈래를 완결하려면 이 노트들을 RL 갈래 슬라이드 후보로 함께 검토하면 됩니다.

- `Training/Methods/RL/Policy-Optimization/Entropy-Stability/Towards-Full-Pipeline-FP8-Reinforcement-Learning-for-LLMs.md` ([2609.22870](https://arxiv.org/abs/2609.22870)): FP8 잡음이 importance ratio에서 증폭되어 음의 advantage 토큰의 gradient를 0으로 만드는 현상과 Calibrated Clipping
- `Training/Methods/Optimization/Numerical-Precision/miniTE-Diagnosing-and-Bridging-the-Execution-Gap-in-Native-NVFP4-Reinforcement-Learning.md` ([2610.23928](https://arxiv.org/abs/2610.23928)): 같은 NVFP4라도 scale 도메인·반올림·reduction 순서가 다르면 log-prob 꼬리가 커진다는 진단
- `Training/Methods/Optimization/Numerical-Precision/The-4-bitter-Lesson:-Balancing-Stability-and-Performance-in-NVFP4-RL.md` ([블로그](https://humansand.ai/blog/nvfp4-rl)): 장기 horizon RL의 NVFP4 weight·activation recipe
- `Training/Methods/Optimization/Numerical-Precision/Stochastic-Rounding-Enables-End-to-End-Low-Precision-Asynchronous-RL.md` ([2612.18291](https://arxiv.org/abs/2612.18291)): weight sync의 master → served weight 반올림을 고정 문턱 stochastic rounding으로 바꿔 NVFP4·MXFP8 공개 모델을 그 형식 그대로 RL
- `Training/Methods/RL/Policy-Optimization/Off-Policy/Policy-Correction/Toward-RL-on-Mixed-Precision-Mixed-Accelerator-Samplers.md` (Modal 블로그): 이질 정밀도 sampler에서의 SC + MIS 보정
- `Training/Methods/Optimization/Optimizer-Algorithms/ECO-Quantized-Training-without-Full-Precision-Master-Weights.md` ([2601.22101](https://arxiv.org/abs/2601.22101)): FP32 master weight를 없애고 양자화 오차를 momentum에 더하는 optimizer. optimizer 계보(13번 문서)와 겹치는 경계 논문입니다.

## 5. 확인하지 못한 점

- FlashRL/TIS 블로그(표 28)의 URL·저자·날짜는 2026-12-22 원문으로 확인해 표에 반영했습니다. verl rollout correction 문서가 "Latest Paper"로 인용하는 [2512.23075](https://arxiv.org/abs/2512.23075)는 arXiv에서 제목을 대조한 결과 Trust Region Masking for Long-Horizon LLM RL로, 이 블로그의 논문판이 아닙니다.
- Transformer Engine delayed scaling을 처음 제안한 단일 논문은 찾지 못했습니다. FP8 Formats 논문과 TE 문서를 함께 인용하는 방식으로 두었습니다.
- AWQ의 MLSys best paper 수상, SmoothQuant의 TensorRT-LLM 채택 범위, Training LLMs with MXFP4가 NVFP4 recipe에 직접 영향을 줬는지는 확인하지 않았습니다.
- DeepSeek-V4 FP4 QAT의 구체적 방법(어느 단계부터 QAT를 했는지, scale 형식)은 vault 노트와 검색 발췌로만 확인했습니다.
- 2026년 arXiv ID 중 TRACE·TRIAGE·UFP4(2606.20381)·Transposition-Invariant(2607.24953)는 arXiv API로 제목을 대조했지만, Format-Aware Fusion(2610.00053)과 AIS(2605.13907)는 API 호출 한도 때문에 검색 결과의 제목만 확인했습니다. 4절 표에서 "제목만 확인"으로 적은 항목은 본문을 읽지 않았다는 뜻입니다.
- Qwen 3.5/3.6 계열의 학습 정밀도(FP8 학습 여부)는 공식 기술 보고서를 찾지 못해 표에 넣지 않았습니다. NVIDIA NeMo RL 문서에 Qwen3.5 FP8 rollout·학습 recipe가 있다는 것만 확인했습니다.
- Llama 3([2407.21783](https://arxiv.org/abs/2407.21783))의 FP8 추론 양자화(row-wise FP8)는 배포 형식 사례 후보이지만 vault 노트에서 해당 내용을 확인하지 않아 표에서 뺐습니다.
