# 분산 학습·추론 Parallelism 계보 조사 (2026-12-18 기준)

이 문서는 Parallelism 계보 HTML deck을 만들기 전에 넣어야 할 논문·시스템을 고르고, 논문마다 contribution을 어떤 그림으로 보여야 하는지 정리한 조사 노트입니다. 근거는 두 곳에서 모았습니다. vault의 `Infrastructure/Parallelism/*` 노트와 2026-12-18에 실행한 웹·arXiv 검색입니다.

## 1. 계보 요약

다섯 차원은 나누는 대상과 대가로 치르는 통신이 서로 다릅니다. DP는 batch를 나누고 gradient all-reduce를 치르며, ZeRO·FSDP는 여기서 parameter·gradient·optimizer state까지 나누는 대신 all-reduce를 reduce-scatter와 all-gather로 바꾸고 parameter all-gather를 한 번 더 냅니다. TP는 layer 안의 weight 행렬을 열·행 방향으로 나누고 layer마다 activation all-reduce(SP를 켜면 all-gather와 reduce-scatter 한 쌍)를 치르므로 NVLink 도메인 안에 둡니다. PP는 layer를 stage로 나눠 통신을 stage 경계의 point-to-point 전송으로 줄이는 대신 bubble과 in-flight activation 메모리를 떠안고, 이후 계보는 이 bubble을 1F1B·interleaving·B/W 분리·양방향 schedule로 줄여 왔습니다. CP는 sequence를 나누고 attention의 K/V 교환(ring은 P2P, Ulysses는 head↔sequence all-to-all)을 치르며, EP는 expert를 나누고 token dispatch·combine all-to-all을 치르는데, 2025~2026 연구의 대부분은 이 all-to-all을 연산 뒤에 숨기는 문제와 rank 간 부하 불균형 문제에 몰려 있습니다.

## 2. 계보도

화살표 `→`는 "앞 방법을 직접 고치거나 확장함", `+`는 "두 갈래를 합침"을 뜻합니다.

```text
DP (batch 분할, 메모리 분할 수준이 갈래를 가름)
Parameter server (생략)
└─ PyTorch DDP (v1.1 2019 배포, 논문 2020, bucketing + backward overlap)
   └─ ZeRO 1/2/3 (2019, optimizer state → gradient → parameter 순서로 분할. PyTorch DDP 구현을 baseline으로 삼음)
      ├─ ZeRO-Offload (2021) → ZeRO-Infinity (2021, CPU·NVMe로 내림)
      ├─ MiCS (2022, 노드 그룹 안에서만 sharding: HSDP의 원형)
      ├─ ZeRO++ (2023, 양자화·계층 all-gather로 통신량 절감)
      ├─ Megatron distributed optimizer (ZeRO-1 계열, 논문 없음)
      └─ PyTorch FSDP1 (2023, FlatParameter, Hybrid Sharding = HSDP)
         └─ FSDP2 (DTensor per-parameter sharding, TorchTitan 2024 논문에 기술)
            ├─ SimpleFSDP (2024, torch.compile 기반)
            ├─ Fault-tolerant HSDP on 100K GPUs (2026)
            ├─ veScale-FSDP (2026, RaggedShard + planning + DBuffer)
            └─ Generalized Tensor Parallelism (2026, linear layer에서 X·W 중 무엇을 나누고 되살리나의 선택으로 통합. PP는 틀 밖, EP는 조합 대상)

TP/SP (layer 안의 행렬 분할)
Mesh-TensorFlow (2018) ─┬─ GShard (2020) → GSPMD (2021)   [XLA/JAX 쪽 sharding 표기]
                         └─ Megatron-LM (2019, column/row parallel, f/g 연산자)
                            └─ Sequence Parallel + selective recompute (Korthikanti, 2022)
                               └─ 통신-연산 overlap
                                  ├─ 분해형: TE userbuffers(Megatron tp-comm-overlap), PyTorch async TP(2024), Domino(2024)
                                  ├─ 융합형: T3(2024), Flux(2024), TileLink(2025), Triton-distributed
                                  └─ 신호형: FlashOverlap(2025)
                               └─ TP+PP 동시 bubble 제거: Synergistic TP and PP (2025)

PP (layer를 stage로 분할)
GPipe (2018-11, micro-batch + flush)   PipeDream (2018-06, 1F1B, 비동기 weight stashing. GPipe보다 먼저)
└─ PipeDream-2BW / PipeDream-Flush (2020, 동기 1F1B: Megatron 기본 schedule. GPipe와 PipeDream을 잇음)
      ├─ Interleaved 1F1B (Megatron PTD-P, 2021, virtual stage)
      ├─ Chimera (2021, 양방향 pipeline)
      └─ Zero Bubble PP (2023/2024, backward를 B와 W로 분리)
         ├─ PP with Controllable Memory (2024, V-shape: ZB-V, V-Half, V-Min)
         ├─ DualPipe (DeepSeek-V3, 2024, Chimera식 양방향 + ZB의 B/W 분리 + EP all-to-all overlap)
         │  └─ DualPipeV / Cut-in-half (Sea AI Lab, 2025, 같은 PP stage 수에서 장치 절반. 장치당 parameter 2×는 같음)
         └─ PipeOffload (2025, activation host offload)
   └─ sequence 차원 pipelining: Seq1F1B (2024) → SlimPipe (2025)
   └─ 2026: DisagMoE AF-Pipe, Piper, RoundPipe, 통신 인지 schedule 평가

CP (sequence 분할)
Ring Self-Attention (2021, K와 V를 두 단계 ring으로 순환, 통신·계산 겹침 없음)
├─ DeepSpeed-Ulysses (2023-09, head↔sequence all-to-all, 링크당 4Nh/P)
│  └─ FPDT (2024) → ALST (2025) → Untied Ulysses (2026)   [Ulysses + 메모리 절감]
└─ Ring Attention (2023-10, blockwise + FlashAttention식 online softmax. BPT(2023)를 부품으로 씀)
   ├─ Striped Attention (2023, causal 부하 균형)  / Megatron·TE의 2N chunk 대칭 배치
   ├─ DistFlashAttn (2023)
   ├─ USP (2024, Ring + Ulysses 2D. Ulysses와 Ring Attention이 여기서 모임)
   │  └─ LoongTrain (2024, 2D-attention, double ring)
   ├─ Llama 3 all-gather CP (2024, USP를 인용하지 않음)
   │  └─ WLB-LLM (2025, Llama 3의 2×CP chunk 배치에서 출발한 가변 길이 부하 균형)
   ├─ Meta CP inference (2024, pass-KV·pass-Q ring)
   └─ 정적 CP 전반의 가변 길이 부하 균형 (2024~2026): FlexSP, DCP, ChunkFlow, Skrull, MagiAttention, FCP, FlashCP, Libra, DistCA
   └─ attention 종류별 CP: sparse(MTraining, DSV, SparseBalance), linear(KCP in Kimi K3)

EP (expert 분할)
GShard (2020, top-2 + capacity + all-to-all) → Switch Transformer (2021, top-1)
├─ DeepSpeed-MoE (2022, EP+DP+TP 혼합, 계층 all-to-all) / Tutel (2022, 실행 중 병렬 방식 전환)
├─ MegaBlocks (2022, dropless block-sparse grouped GEMM)
└─ DeepSeek-V3 (2024): node-limited routing, DeepEP(dispatch/combine 커널), EPLB(중복 expert 배치), DualPipe
   ├─ Comet (2025), MegaScale-MoE (2025): 연산-통신 tile 단위 overlap
   ├─ MoE Parallel Folding (2025) → Megatron Core MoE 보고서 (2026)
   ├─ 통신 라이브러리: Hybrid-EP(NVIDIA), UCCL-EP (2025), NCCL GIN (2025), DeepEP V2
   └─ 2026: DeepSeek-V4 wave 단위 EP overlap(MegaMoE), Kimi K3 MoonEP, UltraEP, ISER, LigerMoE, FacetMoE, DySHARP, Mixture-of-Parallelisms

통합·자동화
NVIDIA: Megatron PTD-P (2021, 3D) → Megatron-Core 5D (TP·CP·EP·DP·PP) → MoE Parallel Folding (2025) / Generalized TP (2026)
Meta: Llama 3 4D (2024) ⇢ TorchTitan (2024, 4D 조립, MoE는 Ongoing)   [⇢: 평가 대상, 원문 인용 관계 아님]
MegaScale (2024)은 두 줄 어느 쪽에서도 인용되지 않아 별도로 둡니다.
자동화: GSPMD (2021) → Alpa (2022) → nnScaler (2024) → MIP planner (2025), Tangram·ATTUNE (2026)
종합 자료: Ultrascale Playbook (HF, 2025), How to Scale Your Model (JAX)
```

## 3. 차원별 논문 표

필수/선택 판정은 작업 지시의 선정 기준 세 가지(새 갈래의 원조, 주요 프레임워크·프런티어 모델 채택, 이후 방법의 공통 기반) 중 하나 이상을 만족하면 "필수"로 둡니다. 채택 근거 열에는 확인한 출처를 적고, 확인하지 못한 항목은 "미확인"으로 표시합니다. vault 노트 경로는 vault 루트 기준 상대 경로입니다.

### 3.1 DP (DDP → ZeRO → FSDP)

| 순서 | 논문 | contribution | 시각화 아이디어 | 채택 근거 | vault 노트 | 필수/선택 |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | PyTorch Distributed: Experiences on Accelerating Data Parallel Training (2020, arXiv:2006.15704) | gradient를 역순으로 미리 고정한 bucket으로 묶고, bucket이 차는 대로 all-reduce를 시작해 통신을 backward와 겹칩니다. no_sync로 gradient 누적 중 통신을 건너뛰는 것도 세 기법 중 하나입니다. | backward 타임라인 위에 bucket별 all-reduce 막대를 겹쳐 그리고, bucket 없이 마지막에 한 번 all-reduce하는 경우와 나란히 둡니다. | PyTorch DDP 구현 자체입니다. | 없음 | 필수 |
| 2 | ZeRO (2019, arXiv:1910.02054) | DP rank마다 복제하던 optimizer state·gradient·parameter를 단계별(1/2/3)로 나눕니다. N_d배 감소는 stage 3뿐이고 1·2단계는 최대 4배·8배입니다. 표준 all-reduce가 이미 reduce-scatter + all-gather이며, ZeRO는 all-gather 대상을 updated parameter로 바꿉니다. stage 3는 원문이 구현하지 않았습니다. | GPU 4장 × {param, grad, optim} 막대 그림에서 ZeRO-0/1/2/3으로 갈수록 색칠 칸이 1/N로 줄어드는 4단 비교와, 단계별 통신량(2Ψ, 2Ψ, 3Ψ) 표를 둡니다. | DeepSpeed 핵심 기능이며 Megatron distributed optimizer가 ZeRO-1 계열입니다(미확인). DeepSeek-V4도 Muon용 hybrid ZeRO bucket 배정을 씁니다(vault DeepSeek-V4 노트). | `Infrastructure/Parallelism/Data-Parallelism/ZeRO.md` | 필수 |
| 3 | ZeRO-Offload (2021, arXiv:2101.06840) / ZeRO-Infinity (2021, arXiv:2104.07857) | Offload는 gradient·optimizer state·update 연산을 CPU로 내리고, Infinity는 parameter를 포함한 모든 model state를 CPU·NVMe로 내려 GPU 메모리 한계를 넘깁니다. | GPU·CPU·NVMe 3층 메모리 계층도에 각 상태가 어디 놓이는지와 PCIe 전송 화살표를 그립니다. | DeepSpeed 기능입니다. 프런티어 사전학습 채택은 미확인입니다. | 없음 | 선택 |
| 4 | MiCS (2022, arXiv:2205.00119) | sharding을 전체 DP가 아니라 작은 그룹(노드 등) 안에서만 하고 그룹 간에는 복제해, all-gather를 빠른 링크 안에 가둡니다. | 2노드 × 4GPU 격자에서 shard 그룹(노드 안)과 replicate 그룹(노드 간)을 색으로 나누고 통신 링크 굵기를 대비시킵니다. | HSDP의 원형 아이디어입니다. PyTorch FSDP의 HYBRID_SHARD가 이 구조를 따른다는 직접 인용은 미확인입니다. | 없음 | 선택 |
| 5 | ZeRO++ (2023, arXiv:2306.10209) | ZeRO-3의 all-gather를 양자화하고, 노드 안에 parameter 사본을 두며(hpZ), gradient reduce-scatter를 all-to-all 기반 양자화 gradient 평균으로 대체해 통신량을 줄입니다. | ZeRO-3 대비 통신량 막대(4×Ψ 감소 등)와 노드 안·밖 통신 경로 그림을 둡니다. | DeepSpeed 기능입니다. 외부 프레임워크 채택은 미확인입니다. | `Infrastructure/Parallelism/Data-Parallelism/Zero++.md` | 선택 |
| 6 | PyTorch FSDP (2023, arXiv:2304.11277) | ZeRO에서 동기를 얻었지만 "intrinsically different"라고 밝히는 PyTorch 네이티브 구현으로, FlatParameter·prefetch·rate limiter와 Hybrid Sharding(HSDP)을 정립합니다. | FSDP unit 단위 all-gather → forward → free → backward all-gather → reduce-scatter 타임라인과 prefetch 화살표를 그립니다. | PyTorch FSDP1 공식 논문입니다. | `Infrastructure/Parallelism/Data-Parallelism/FSDP.md` | 필수 |
| 7 | FSDP2 (DTensor per-parameter sharding, 논문 없음. TorchTitan arXiv:2410.06511에 기술) | parameter마다 dim-0을 DTensor로 나눠 FlatParameter를 없애고, 다른 DTensor 병렬화(TP)와 조합 가능하게 만듭니다. | FSDP1의 평탄화 buffer와 FSDP2의 parameter별 shard를 위아래로 비교하고, DeviceMesh 2D(dp_shard × dp_replicate)로 HSDP를 표현합니다. | torchtitan PR #165와 TorchTitan B.1이 FSDP1 대비 peak reserved 메모리 7% 절감을 보고합니다(Llama 7B, H100 8장, selective AC 조건. full AC에서는 약 3.5%). `fully_shard` 문서에는 수치가 없습니다. | `Infrastructure/Parallelism/Hybrid/TorchTitan.md` | 필수 |
| 8 | SimpleFSDP (2024, arXiv:2411.00284) | FSDP를 parametrization과 torch.compile 그래프 위 collective로 다시 써서 컴파일러가 bucketing·reordering을 하게 합니다. | eager FSDP와 compile된 그래프에서 collective 노드가 재배치되는 전후 그래프를 비교합니다. | torchtitan experimental 경로로 알려져 있으나 직접 확인은 미확인입니다. | `Infrastructure/Parallelism/Data-Parallelism/Simple-FSDP.md` | 선택 |
| 9 | Training LLMs with Fault-Tolerant HSDP on 100,000 GPUs (2026, arXiv:2602.00277) | 10만 GPU 규모에서 HSDP의 replicate 그룹 단위로 장애를 격리해 학습을 이어 갑니다. | replica 그룹 하나가 빠지고 나머지가 진행하는 타임라인을 그립니다. | Meta 보고로 vault에 정리되어 있습니다. 공개 프레임워크 채택은 미확인입니다. | `Infrastructure/Parallelism/Data-Parallelism/Training-LLMs-with-Fault-Tolerant-HSDP-on-100000-GPUs.md` | 선택 |
| 10 | veScale-FSDP (2026, arXiv:2602.22437) | 원소·행 단위 sharding이 block 구조 연산(블록 양자화, Muon 등)과 어긋나는 문제를 RaggedShard + planning + DBuffer로 고칩니다. | 행렬 위에 행 단위 shard 경계와 block 단위 shard 경계를 겹쳐 어긋나는 칸을 표시합니다. | ByteDance 보고이며 ZeRO·FSDP1·FSDP2·Megatron-FSDP 넷을 baseline으로 비교합니다. 외부 채택은 미확인입니다. | `Infrastructure/Parallelism/Data-Parallelism/veScale-FSDP-Flexible-and-High-Performance-FSDP-at-Scale.md` | 선택 |
| 11 | Generalized Tensor Parallelism (2026-11, arXiv:2611.32057) | linear layer에 한해 DP·TP·SP·CP·FSDP를 "X·W 중 무엇을 나누고 무엇을 all-gather로 되살리나"의 선택 하나로 묶고(PP는 틀 밖, EP는 조합 대상), parameter all-gather를 block이 아니라 matmul 단위로 발행합니다. | 같은 linear layer를 DP·TP·FSDP·GTP 네 방식으로 나눈 격자와, all-gather 발행 시점을 matmul 단위로 당긴 타임라인을 둡니다. | 초록에 따르면 Megatron-LM에 오픈소스로 구현되었고 2T MoE를 GB300 12,288장에서 13.03 model EFLOP/s 처리량으로 측정했습니다(Table 4). | 없음 | 필수 |

### 3.2 TP/SP (Megatron → Sequence Parallel → overlap)

| 순서 | 논문 | contribution | 시각화 아이디어 | 채택 근거 | vault 노트 | 필수/선택 |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | Mesh-TensorFlow (2018, arXiv:1811.02084) | tensor 차원을 mesh 차원에 매핑하는 sharding 표기를 처음 일반화합니다. | 2D device mesh 위에 행렬 차원이 매핑되는 그림을 둡니다. | GShard·GSPMD의 출발점입니다. arXiv:1811.02084 제목 일치를 확인했습니다. | 없음 | 선택 |
| 2 | GSPMD (2021, arXiv:2105.04663) | 사용자가 일부 tensor에 sharding annotation만 달면 컴파일러가 나머지 sharding과 collective를 전파합니다. | annotation 두 개에서 그래프 전체로 sharding이 퍼지는 전파 그림을 둡니다. | XLA/JAX의 sharding 기반입니다. GPU 학습 프레임워크(Megatron) 채택은 해당하지 않습니다. | 없음 | 선택 |
| 3 | Megatron-LM (2019, arXiv:1909.08053) | MLP의 첫 GEMM은 column, 둘째는 row로 나눠 블록당 forward 1회·backward 1회(layer당 forward 2회·backward 2회) all-reduce만 남기고, attention은 head 단위로 나눕니다. | X·A=[A1 A2] column split과 row split 행렬 그림, f/g 연산자 위치, block당 all-reduce 2회(fwd)·2회(bwd)를 그립니다. | Megatron-LM 핵심 기능이며 vault Roadmap Parallelisms 목록에 들어 있습니다. | `Infrastructure/Parallelism/Tensor-Parallelism/Megatron-LM-Training-Multi-Billion-Parameter-Language-Models-Using-Model-Parallelism.md` | 필수 |
| 4 | Reducing Activation Recomputation in Large Transformer Models (2022, arXiv:2205.05198) | TP가 복제하던 LayerNorm·dropout 구간을 sequence 방향으로 나누고 all-reduce를 all-gather + reduce-scatter로 바꿔, 통신량은 같게 두고 activation을 1/t로 줄입니다. selective recompute도 함께 제안합니다. | block 하나를 따라 activation shape가 [s/t, h] ↔ [s, h/t]로 바뀌는 띠 그림과, 구성별 layer당 activation 메모리 식(Table 2. 34sbh + 5as²b는 병렬 없음 기준) 비교 막대를 둡니다. 실행 시간에서는 RS + AG가 AR 한 번보다 느리다는 단서(§6.2)를 붙입니다. | Megatron `--sequence-parallel` 기능이며 vault Roadmap 목록에 들어 있습니다. | `Infrastructure/Parallelism/Data-Parallelism/Reducing-Activation-Recomputation-in-Large-Transformer-Models.md` | 필수 |
| 5 | TE userbuffers / Megatron tp-comm-overlap (논문 없음, Transformer Engine 구현) | SP의 all-gather·reduce-scatter를 chunk로 쪼개 GEMM과 pipelining하거나 ring 형태로 엮어 숨깁니다. 기본 설정은 qkv·fc1 forward ring exchange, qkv·fc1 dgrad·wgrad bulk, proj·fc2 dgrad ring exchange이며 SP 필수, 단일 노드 NVLink 조건이고 공식 성능 수치는 없습니다. | all-gather → GEMM 직렬 타임라인과 chunk별 겹친 타임라인을 위아래로 둡니다. | Transformer Engine 구현 자체입니다. | 없음 | 필수 |
| 6 | PyTorch Async TP (2024, PyTorch forum 글 "Introducing Async Tensor Parallelism in PyTorch", SymmetricMemory) | all-gather + matmul을 rank별 sub-matmul로 분해하고 SymmetricMemory로 다음 chunk를 미리 가져옵니다. | sub-matmul 4개와 prefetch 스트림을 두 줄 타임라인으로 그립니다. | torchtitan `enable_async_tensor_parallel` 옵션이며 TorchTitan 논문이 SymmetricMemory를 언급합니다. | `Infrastructure/Parallelism/Hybrid/TorchTitan.md` | 선택 |
| 7 | T3 (2024, arXiv:2401.16677) | GEMM 출력 tile이 메모리에 쓰일 때 하드웨어가 이를 추적해 reduce-scatter를 자동으로 시작합니다. | GEMM tile 완료 이벤트가 통신을 트리거하는 화살표 그림을 둡니다. | 하드웨어 제안이라 프레임워크 채택은 없습니다. 융합형 overlap의 초기 사례입니다. | 없음 | 선택 |
| 8 | Flux (2024, arXiv:2406.06858) | Ampere에서는 reduce-scatter를 GEMM epilogue에 융합하고(Hopper는 warp specialization pull), all-gather는 대기 로직만 prologue에 넣어 각 tile이 자기 데이터 도착만 기다리며 전송은 커널 밖 copy로 합니다. | 분해형(chunk + 별도 커널)과 융합형(한 커널 안 tile별 대기) 타임라인을 나란히 두고 SM 점유를 색으로 표시합니다. | ByteDance 오픈소스입니다. | 없음 | 필수 |
| 9 | Domino (2024, arXiv:2409.15241) | batch와 weight를 여러 조각으로 잘라 한 조각의 TP 통신을 다른 조각의 연산 뒤에 숨기는 일반 tensor slicing을 제안합니다. 대상은 SP 없는 all-reduce TP입니다. | 입력 2분할·weight 2분할에서 통신과 연산이 엇갈리는 4칸 타임라인을 둡니다. | DeepSpeed blog(deepspeed-domino)로 공개되었습니다. Megatron 채택은 미확인입니다. | 없음 | 선택 |
| 10 | TileLink (2025, arXiv:2503.20313) / Triton-distributed | tile 중심 통신 primitive로 overlap 커널을 컴파일러가 생성하게 합니다. | tile 의존 그래프에서 통신 tile과 연산 tile이 신호로 연결되는 그림을 둡니다. | ByteDance Seed 오픈소스입니다. | 없음 | 선택 |
| 11 | FlashOverlap (2025, arXiv:2504.19519, EuroSys'26) | GEMM과 collective 커널을 분리한 채 wave group 단위 완료 신호와 출력 재배열로 겹칩니다(분해형과 융합형 사이). | 분해형·융합형·신호형 세 방식을 한 장에 비교합니다. | 후속 T-CCL(arXiv:2610.07098)이 overlap 틀로 사용했습니다. 주요 프레임워크 채택은 미확인입니다. | 없음 | 선택 |
| 12 | Synergistic Tensor and Pipeline Parallelism (2025, arXiv:2510.27257) | PP bubble과 TP 통신 bubble을 따로 다루던 schedule을 하나로 묶어 동시에 줄입니다. | PP 타임라인 안에 TP 통신 구간을 표시하고 둘이 함께 메워지는 그림을 둡니다. | 채택 미확인입니다. | 없음 | 선택 |

### 3.3 PP (GPipe → 1F1B → Zero Bubble → DualPipe)

| 순서 | 논문 | contribution | 시각화 아이디어 | 채택 근거 | vault 노트 | 필수/선택 |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | GPipe (2018, arXiv:1811.06965) | 모델을 stage로 나누고 mini-batch를 micro-batch로 쪼개 pipeline하며, 마지막에 flush해 동기 학습을 유지합니다. | stage × 시간 격자에 F를 모두 칠한 뒤 B를 칠하는 타임라인과 bubble 비율 (p−1)/(m+p−1)을 표시합니다. | vault Roadmap 목록에 들어 있습니다. | `Infrastructure/Parallelism/Pipeline-Parallelism/GPipe-Easy-Scaling-with-Micro-Batch-Pipeline-Parallelism.md` | 필수 |
| 2 | PipeDream (2018, arXiv:1806.03377) | forward 하나와 backward 하나를 번갈아 실행하는 1F1B로 in-flight activation을 stage 수 p개로 묶습니다(비동기, weight stashing). | GPipe와 1F1B 타임라인을 위아래로 두고 stage별 동시 보관 activation 수를 막대로 비교합니다. | 1F1B의 원조입니다. 비동기 버전 자체는 Megatron이 쓰지 않습니다. | `Infrastructure/Parallelism/Pipeline-Parallelism/PipeDream-Fast-and-Efficient-Pipeline-Parallel-DNN-Training.md` | 필수 |
| 3 | PipeDream-2BW / PipeDream-Flush (2020, arXiv:2006.09503) | 1F1B에 flush를 넣어 동기 학습으로 만든 PipeDream-Flush를 정의합니다. | warmup·steady 1F1B·cooldown 세 구간을 색으로 나눈 타임라인을 둡니다. | Megatron 비-interleaved schedule이 PipeDream-Flush입니다(미확인). | 없음 | 필수 |
| 4 | Megatron PTD-P (2021, arXiv:2104.04473) | stage마다 여러 개의 비연속 layer 묶음(virtual stage)을 맡겨 bubble을 1/v로 줄이는 대신 통신량이 v배가 되는 interleaved 1F1B를 제안하고(m은 p의 배수, 큰 batch에서는 scatter/gather 최적화 없이는 비-interleaved가 더 빠름), TP·PP·DP 3D 조합 규칙을 정립합니다. | v=2일 때 GPU별로 두 색의 chunk가 번갈아 놓인 타임라인과 bubble 감소를 표시합니다. | Megatron `--num-layers-per-virtual-pipeline-stage` 기능입니다. | 없음 | 필수 |
| 5 | Chimera (2021, arXiv:2107.06925) | 방향이 반대인 두 pipeline을 같은 GPU 묶음에 겹쳐 bubble을 줄입니다(weight 사본 2개). | 위아래로 흐르는 두 pipeline을 한 격자에 겹쳐 그립니다. | DualPipe의 양방향 아이디어의 선행입니다. DeepSeek-V3 §3.2.1이 Chimera를 대조 대상으로 인용합니다. | 없음 | 선택 |
| 6 | Zero Bubble PP (2023/2024, arXiv:2401.10241) | backward를 입력 gradient(B)와 weight gradient(W)로 나누고 W를 bubble 자리로 미룹니다. ZB-H1은 1F1B 메모리로 bubble을 약 1/3로 줄이고, zero bubble은 ZB-H2(peak (2p−1)M_B)와 자동 탐색 ZB-2p(activation 한도 2배)이며, optimizer 동기화 우회(사후 검증)가 함께 필요합니다. | F·B·W 세 색 블록으로 1F1B와 ZB-H1/H2 타임라인을 비교하고, W가 bubble을 메우는 장면을 강조합니다. | DeepSeek-V3 DualPipe가 B/W 분리를 씁니다. AMD Primus·Megatron 계열이 ZB schedule을 지원한다고 AMD ROCm blog가 적습니다. | 없음 | 필수 |
| 7 | Pipeline Parallelism with Controllable Memory (2024, arXiv:2405.15362) | stage를 V자로 배치하는 building block 틀로 activation 메모리를 1/2·1/3까지 조절하는 V-Half·V-Min과 ZB-V를 만듭니다. | stage 배치를 V자 화살표로 그리고 schedule별 peak 메모리 막대를 둡니다. | DualPipe README가 DualPipeV의 출처로 Sea AI Lab blog(Cut-in-half)를 인용하고, blog가 Cut-in-half를 V자 schedule 계열(ZB-V, Controllable Memory)과 연결합니다. | 없음 | 선택 |
| 8 | DualPipe (DeepSeek-V3, 2024, arXiv:2412.19437, github deepseek-ai/DualPipe) | 양방향 pipeline에 B/W 분리를 더하고, forward chunk와 backward chunk를 짝지어 EP all-to-all과 PP 통신을 연산 뒤에 숨깁니다. 근거는 Fig. 4 배치와 Table 2 분석식이고 측정 비교는 없습니다(공개 profile은 완전 균형 routing 모사, PP 통신 제외). parameter 2벌, activation PP+1입니다. | 8 rank 양방향 타임라인과, 한 쌍의 F/B chunk 안에서 attention·dispatch·MLP·combine이 SM 분할로 겹치는 확대 그림을 둡니다. | DeepSeek-V3 학습에 실제로 쓰였습니다. | `Models/DeepSeek/DeepSeek-V3.md` | 필수 |
| 9 | DualPipeV / Cut-in-half (Sea AI Lab blog, 2025) | DualPipe의 양방향 사본을 없애고 V자 배치로 같은 overlap을 얻습니다. | DualPipe와 DualPipeV의 weight 사본 수와 타임라인을 나란히 둡니다. | DualPipe 저장소 README에 DualPipeV 절이 있습니다(확인). | 없음 | 선택 |
| 10 | Seq1F1B (2024, arXiv:2406.03488) / SlimPipe (2025, arXiv:2504.14519) | micro-batch를 sequence 방향으로 더 쪼개 긴 문맥에서 pipeline 단위를 줄이고 activation을 낮춥니다. | 한 micro-batch를 sequence chunk로 나눈 1F1B 타임라인을 둡니다. | 채택 미확인입니다. SlimPipe는 검색 제목만 확인했습니다. | 없음 | 선택 |
| 11 | PipeOffload (2025, arXiv:2503.01328, ICML'25) | 수명이 긴 stage의 activation을 host로 선택적으로 내려 PP 메모리 한계를 풉니다. | stage별 activation 수명 막대와 offload 구간을 표시합니다. | Sea AI Lab zero-bubble 저장소에 코드가 있습니다. 프레임워크 채택은 미확인입니다. | 없음 | 선택 |

### 3.4 CP (Ring → Ulysses → hybrid → 부하 균형)

| 순서 | 논문 | contribution | 시각화 아이디어 | 채택 근거 | vault 노트 | 필수/선택 |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | Ring Self-Attention (2021, arXiv:2105.13120) | sequence를 GPU에 나누고 K와 V를 두 단계로 따로 돌려(1단계 K로 score, 2단계 V로 출력) attention을 계산하는 sequence parallelism을 처음 제안합니다. score S^n(L/N × L)을 그대로 만들고, 통신은 계산과 겹치지 않으며 총량이 Megatron TP와 같고, bidirectional attention만 다룹니다. | GPU 4장 원형 배치와 K/V 블록이 한 칸씩 도는 단계 애니메이션 프레임을 둡니다. | 갈래의 원조이며 vault Roadmap Parallelisms 목록에 들어 있습니다. | `Infrastructure/Parallelism/Sequence-Parallelism/Ring-Self-Attention.md` | 필수 |
| 2 | Blockwise Parallel Transformer (2023, arXiv:2305.19370) | attention과 FFN을 block 단위로 계산해 activation을 줄입니다. Ring Attention의 전제입니다. | block 단위 계산 순서를 격자로 그립니다. | 미확인 | 없음 | 선택 |
| 3 | Ring Attention (2023, arXiv:2310.01889) | blockwise 계산과 online softmax를 ring K/V 전송과 겹쳐, 통신을 연산 뒤에 숨기며 문맥 길이를 GPU 수에 비례해 늘립니다. 숨기려면 block이 F/B 이상, GPU당 sequence가 6c 이상이어야 합니다(A100 InfiniBand 149.5K). causal 부하 불균형은 다루지 않습니다. | Q·K 격자(attention score 행렬)를 GPU별 색으로 나누고 단계마다 채워지는 칸과 전송 화살표를 겹칩니다. | Megatron/TE CP의 P2P 방식 기반입니다(미확인). | `Infrastructure/Parallelism/Sequence-Parallelism/RingAttention-with-Blockwise-Transformers-for-Near-Infinite-Context.md` | 필수 |
| 4 | Striped Attention (2023, arXiv:2311.09431) | causal mask에서 뒤쪽 rank에 일이 몰리는 문제를 token을 줄무늬로 배치해 고르게 합니다. | causal 삼각형 위에 연속 배치와 줄무늬 배치의 rank별 계산 면적을 비교합니다. | Megatron·TE는 2N chunk 대칭(zigzag) 배치를 쓰며 Striped와는 다른 배치입니다. 둘의 직접 계보 관계는 미확인입니다. | `Infrastructure/Parallelism/Sequence-Parallelism/Striped-Attention.md` | 선택 |
| 5 | DistFlashAttn (2023, arXiv:2310.03294) | ring 방식에 부하 균형 schedule과 recompute 인지 checkpointing을 더합니다. | 부하 균형 전후 rank별 유휴 시간 타임라인을 둡니다. | 채택 미확인입니다. | `Infrastructure/Parallelism/Sequence-Parallelism/DISTFLASHATTN.md` | 선택 |
| 6 | DeepSpeed-Ulysses (2023, arXiv:2309.14509) | attention 직전 all-to-all로 [s/P, h] 분할을 [s, h/P](head 분할)로 바꾸고 직후 되돌려, 링크당 통신량은 4Nh/P이며, 일정하게 유지되는 것은 sequence 길이와 GPU 수를 함께 늘릴 때입니다. P ≤ head 수 제약은 Ulysses 원문이 아니라 USP §3·Ring Attention §6이 지적합니다. | 4×4 격자(sequence × head)에서 all-to-all 전후 색 배치가 행 분할 ↔ 열 분할로 전치되는 그림을 둡니다. | DeepSpeed 기능이며 HF Accelerate·TRL이 2026년에 지원합니다(HF blog "ulysses-sp"). | `Infrastructure/Parallelism/Sequence-Parallelism/DeepSpeed-Ulysses.md` | 필수 |
| 7 | USP (2024, arXiv:2405.07719) | Ulysses(노드 안 all-to-all)와 Ring(노드 간 P2P)을 2D로 묶어 head 수 제약과 노드 간 대역폭 문제를 함께 풉니다. 단일 A100 NVLink 노드에서는 Ulysses 단독이 가장 빠르고, 2노드에서 Ulysses 4 × Ring 4가 Ring 16보다 13%·12% 빠릅니다. SP는 TP-sp보다 메모리 효율이 낮고(Tip 5), causal 균형용 2N chunk 배치는 Megatron-LM에 비슷한 구현이 이미 있다고 씁니다. | 2D mesh에서 행 방향 all-to-all, 열 방향 ring을 다른 색 화살표로 그립니다. | Megatron/TE에 a2a+p2p 계층 CP가 있습니다(미확인). USP를 직접 인용하는지는 미확인입니다. | `Infrastructure/Parallelism/Sequence-Parallelism/USP-A-Unified-Sequence-Parallelism-Approach-for-Long-Context-Generative-AI.md` | 필수 |
| 8 | LoongTrain (2024, arXiv:2406.18485) | head 차원과 context 차원을 함께 쓰는 2D-attention과 double ring으로 USP류 배치를 확장합니다. | double ring 구조(내부·외부 ring)를 그립니다. | 채택 미확인입니다. | `Infrastructure/Parallelism/Sequence-Parallelism/LoongTrain.md` | 선택 |
| 9 | Llama 3 CP (2024, arXiv:2407.21783) | ring 대신 K/V를 all-gather한 뒤 local Q로 계산하는 CP를 쓰고, 2N chunk 대칭 배치로 causal 부하를 맞춥니다. | ring P2P와 all-gather CP의 통신 패턴을 나란히 둡니다. | Llama 3 405B 학습에 쓰였습니다(§3.3.2). all-gather를 고른 이유는 document mask 등 mask 지원의 유연성과 GQA로 작은 K·V(O(S²) 대 O(S))이고, CP 16·131,072 token에서 MFU 38%입니다(Table 4). | `Models/Meta/Llama-3.md` | 필수 |
| 10 | Context Parallelism for Scalable Million-Token Inference (2024, arXiv:2411.01783) | 추론 prefill·decode에서 pass-KV와 pass-Q ring을 상황에 따라 고릅니다. | pass-KV와 pass-Q 중 무엇을 돌리는지 화살표 색으로 비교합니다. | Meta 추론 보고입니다. 공개 추론 엔진 채택은 미확인입니다. | `Infrastructure/Inference-Systems/System-Optimization/Context-Parallelism-for-Scalable-Million-Token-Inference.md` | 선택 |
| 11 | FPDT (2024, arXiv:2408.16978) → ALST (2025, arXiv:2506.13996) | Ulysses 위에 sequence chunk pipelining·CPU offload(FPDT)와 FFN·loss tiling(ALST)을 더해 GPU 몇 장으로 수백만 token을 학습합니다. | 시퀀스 길이 vs GPU 수 그래프에 각 방법의 도달 지점을 찍습니다. | DeepSpeed·Snowflake Arctic 오픈소스입니다. | 없음 | 선택 |
| 12 | 가변 길이 부하 균형군: FlexSP (arXiv:2412.01523), WLB-LLM (arXiv:2503.17924), ChunkFlow (arXiv:2503.02356), Skrull (arXiv:2505.19609), DCP (arXiv:2510.10620, SOSP'25), MagiAttention (SandAI, MAGI-1 arXiv:2505.13211) | packed batch 안의 길이 분포가 제각각일 때 CP 그룹 크기·chunk 배치·mask 단위 통신을 샘플마다 다르게 정합니다. | 길이가 다른 문서 5개를 고정 CP와 가변 CP에 배치한 그림과 rank별 계산량 막대를 둡니다. | 대표로 WLB-LLM을 deck에 싣고(Llama 3 배치를 직접 인용, ablation 있음) 나머지는 표로 묶습니다. WLB-LLM의 이득은 대부분 PP 단계 packing(1.28배)이고 CP 단계 분할은 1.02~1.05배입니다. | 없음 | 선택(대표 1편은 필수로 실을 것을 권함) |
| 13 | Sparse attention CP: MTraining (arXiv:2510.18830), DSV (arXiv:2502.07590) | dynamic sparse attention에서 rank별 실제 계산량이 mask 따라 달라지는 문제를 다룹니다. | sparse mask 격자 위 rank별 유효 칸 수를 색으로 표시합니다. | 미확인 | 없음 | 선택 |
| 14 | KCP (Kimi K3, 2026, arXiv:2607.24653; Kimi Linear arXiv:2510.26692) | linear attention(KDA)의 recurrent state를 segment별 local state와 누적 transition으로 나눠 고정 크기 all-gather 한 번(M과 S̃)으로 교환한 뒤 각 rank가 앞 fragment를 순서대로 적용해 합칩니다. DeltaNet CP 위에 만들었고 원문에 KCP 측정 수치는 없습니다. Kimi K3는 KDA 3 : Gated MLA 1 hybrid라 MLA 층은 KCP 대상이 아닙니다. | rank별 state 상자와 prefix-scan 화살표, softmax CP의 K/V 교환과의 대비를 둡니다. | Kimi K3 학습에 쓰였습니다. | `Models/Moonshot/Kimi-K3-Open-Frontier-Intelligence.md` | 필수(linear·hybrid attention 갈래 대표) |

### 3.5 EP (GShard → DeepEP → 2026)

| 순서 | 논문 | contribution | 시각화 아이디어 | 채택 근거 | vault 노트 | 필수/선택 |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | GShard (2020, arXiv:2006.16668) | expert를 device에 나누고 top-2 gating·expert capacity(O(N/E), group당 2N/(G·E))·all-to-all dispatch/combine을 정립합니다. "capacity factor"는 Switch Transformer의 용어입니다. | token → router → all-to-all → expert → all-to-all → 원래 rank로 돌아오는 흐름도와 capacity 초과 token drop 표시를 둡니다. | EP 갈래의 원조이며 Megatron Core MoE 노트가 비교 기준으로 듭니다. | `Infrastructure/Parallelism/Tensor-Parallelism/GShard.md` | 필수 |
| 2 | Switch Transformer (2021, arXiv:2101.03961) | top-1 routing과 load balancing loss로 MoE를 단순화하고 expert·data·model 병렬 조합 그림을 제시합니다. | 논문 Figure의 weight·token 분할 격자(5종 병렬 조합)를 재구성합니다. | 미확인 | `Architectures/MoE/Switch-Transformers.md` | 필수 |
| 3 | DeepSpeed-MoE (2022, arXiv:2201.05596) | EP·DP·TP를 섞은 학습·추론 배치를 제안합니다. 추론 시스템 절의 hierarchical all-to-all은 통신량을 2배로 늘리는 대신 hop을 O(p)에서 O(G + p/G)로 줄여 지연이 큰 작은 batch에서 이깁니다. | 노드 안 all-to-all 후 노드 간 all-to-all 하는 2단 통신 그림을 둡니다. | DeepSpeed 기능입니다. | `Infrastructure/Parallelism/MoE/DeepSpeed-MoE.md` | 필수 |
| 4 | Tutel (2022, arXiv:2206.03382) | 실행 중 부하에 따라 EP/DP 배치와 all-to-all 알고리즘을 바꿔도 재배치 비용이 없게 설계합니다. | iteration마다 병렬 방식이 바뀌는 타임라인을 둡니다. | Microsoft 오픈소스입니다. | 없음 | 선택 |
| 5 | MegaBlocks (2022, arXiv:2211.15841) | expert 계산을 block-sparse 행렬곱으로 바꿔 capacity와 token drop을 없앱니다(dropless). | capacity padding 격자와 block-sparse 격자를 나란히 두고 낭비 칸을 표시합니다. | dropless + grouped GEMM이 이후 Megatron MoE의 표준이 되었으나, Megatron이 MegaBlocks를 직접 채택했다는 근거는 미확인입니다. | 없음 | 필수 |
| 6 | DeepSeek-V3의 EP 설계 (2024, arXiv:2412.19437) | node-limited routing(token당 최대 M개 노드)으로 IB 트래픽을 제한하고, NVLink 전달과 IB 전송을 겹치는 dispatch를 SM 20개(H800 132개 중)의 warp specialization으로 설계합니다. 원문 §3.5.1은 그 SM 사용이 계산을 깎는다고 지적합니다. | token 하나가 IB로 노드에 한 번 가고 NVLink로 그 노드 안 expert들에 퍼지는 2단 화살표를 그립니다. | Megatron `group_limited_topk`로 구현되어 있습니다(미확인). | `Models/DeepSeek/DeepSeek-V3.md` | 필수 |
| 7 | DeepEP (2025, github deepseek-ai/DeepEP) | dispatch/combine 전용 커널: normal 모드(NVLink+RDMA 고처리량)와 low-latency 모드(IBGDA 기반 순수 RDMA)를 제공합니다. hook으로 SM을 쓰지 않는 overlap은 V1 기능이며 V2는 "0 SM RDMA low-latency EP is no longer supported"이고, V2.5에서 V1을 완전히 지웠습니다. V2는 NCCL GIN 백엔드와 ElasticBuffer로 다시 짰습니다. | normal과 low-latency의 데이터 경로(SM 경유 vs NIC 직접)와 FP8 dispatch·BF16 combine 메시지 크기를 비교합니다. | Megatron Core MoE 보고서가 dispatcher로 씁니다. V2 수치(V1 대비 peak 1.3배, SM 최대 4배 절감, V3식 학습 SM 24 → 4~6)는 공식 README(커밋 `b306af06af`)에서 확인했습니다. | 없음 | 필수 |
| 8 | EPLB (2025, github deepseek-ai/eplb) | 부하가 큰 expert를 복제하고 GPU에 다시 배치하는 계층(prefill)·전역(decode) 두 정책을 제공합니다. | expert 부하 히스토그램과 복제 후 GPU별 부하 막대를 전후로 둡니다. | SGLang·TensorRT-LLM이 같은 방식을 구현했습니다(Dynamo·TRT-LLM 문서). | 없음 | 필수 |
| 9 | Comet (2025, arXiv:2502.19811) | MoE layer의 공유 tensor를 특정 차원으로 쪼개고 실행 순서를 재배열해 tile 단위로 통신과 GEMM을 겹칩니다. | expert GEMM tile과 dispatch tile이 엇갈리는 타임라인을 둡니다. | 원문은 1만 GPU 규모 production 배포를 적습니다(외부 채택은 미확인). 평가는 모두 단일 노드 8 GPU(H800 NVLink, L20 PCIe)입니다. | 없음 | 선택 |
| 10 | MegaScale-MoE (2025, arXiv:2505.11432) | 통신 압축과 연산-통신 세밀 overlap으로 대규모 MoE 학습을 운영합니다. | 통신량 막대(압축 전후)를 둡니다. | ByteDance 프로덕션 보고입니다. | 없음 | 선택 |
| 11 | MoE Parallel Folding (2025, arXiv:2504.14960) | attention 층은 TP×CP×DP×PP, MoE 층은 ETP×EP×EDP×PP로 서로 다른 mapping을 주고 PP만 공유해, EP ⊆ DP 제약을 없앱니다. | 같은 GPU 64장을 attention 층과 MoE 층에서 다른 색 격자로 접는 두 장의 mesh 그림을 둡니다. | Megatron-Core에 구현되어 있습니다(논문 초록). | `Infrastructure/Parallelism/MoE/Scalable-Training-of-Mixture-of-Experts-Models-with-Megatron-Core.md` | 필수 |
| 12 | Scalable Training of MoE Models with Megatron Core (2026, arXiv:2603.07685) | Folding, DeepEP/HybridEP dispatcher, 1F1B 안 EP all-to-all overlap, W/D 분리, FP8/FP4를 한 스택으로 묶고 Memory·Communication·Compute 세 벽으로 정리합니다. | 세 벽 다이어그램과 1F1B 안에서 한 micro-batch의 all-to-all이 다른 micro-batch 연산과 겹치는 타임라인을 둡니다. | NVIDIA Megatron-Core 공식 보고이며 DeepSeek-V3·Qwen3 throughput을 보고합니다. 1F1B 안 all-to-all overlap은 DeepSeek-V3·H100에서 EP 통신을 DeepEP 후 30~40%에서 5% 미만으로 줄이고 93%를 겹칩니다(§4.2.3). DualPipe 대비 비교는 정성 서술입니다. | `Infrastructure/Parallelism/MoE/Scalable-Training-of-Mixture-of-Experts-Models-with-Megatron-Core.md` | 필수 |
| 13 | DeepSeek-V4 MegaMoE (2026, arXiv:2606.19348) | expert를 wave 단위로 나눠 한 wave의 dispatch/combine을 다른 wave의 Linear-1/Act/Linear-2와 겹칩니다. | wave 3개의 Dispatch·L1·Act·L2·Combine을 계단식으로 겹친 타임라인을 둡니다. | 이름은 원문 §3.1과 각주 2(DeepGEMM 안 mega-kernel)로 확인했습니다. §3.1의 측정은 추론(일반 1.50~1.73배, RL rollout 최대 1.96배)이고 학습 측정은 없습니다. 원문 Fig. 5가 Comet을 비교 대상으로 그립니다. | `Models/DeepSeek/DeepSeek-V4.md` | 필수 |
| 14 | Hybrid-EP (NVIDIA blog, 2025~2026) | NVLink 도메인과 RDMA를 계층적으로 쓰는 dispatch/combine을 TMA 기반으로 구현합니다. | DeepEP normal 모드와 데이터 경로를 비교합니다. | Megatron Core MoE 보고서가 dispatcher로 씁니다. | `Infrastructure/Parallelism/Communication/Optimizing-Communication-for-Mixture-of-Experts-Training-with-Hybrid-Expert-Parallel.md` | 선택 |
| 15 | MoE 통신 라이브러리: UCCL-EP (2025, arXiv:2512.19849), GPU-Initiated Networking for NCCL (2025, arXiv:2511.15076) | 벤더 고정 없는 EP 통신(UCCL-EP)과 NCCL 안의 GPU 주도 통신(GIN)을 제공합니다. DeepEP V2가 GIN 위로 옮겨 갔습니다. | host 주도와 GPU 주도 통신의 제어 경로 비교 그림을 둡니다. | UCCL-EP 채택은 미확인입니다. | 없음 | 선택 |

### 3.6 통합·자동화와 종합 자료

| 순서 | 논문 | contribution | 시각화 아이디어 | 채택 근거 | vault 노트 | 필수/선택 |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | Megatron PTD-P (2021, arXiv:2104.04473) | TP는 노드 안, PP는 노드 간, DP는 바깥이라는 3D 배치 규칙과 통신량 분석을 정립합니다. | GPU 격자 하나를 TP·PP·DP 그룹 색으로 칠한 3D 배치도를 둡니다. | Megatron 기본 구조이며 3.3절 4번과 같은 논문입니다. C deck에서는 Folding의 출발점(Megatron-Core 5D)을 가리키는 앞 deck 참조 노드로만 둡니다. | 없음 | 필수 |
| 2 | Alpa (2022, arXiv:2201.12023) | 병렬화를 inter-op(PP)와 intra-op(TP/DP) 두 계층 탐색으로 나눠 자동으로 찾습니다. | 계산 그래프를 stage로 자르고 stage 안을 sharding하는 2단 탐색 그림을 둡니다. | 자동 병렬화 갈래의 원조입니다. 2025 논문(arXiv:2506.02787) 초록은 기존 자동 계획 틀이 노드 이기종성과 network 변화를 함께 고려하지 않는다고 쓰며, Alpa를 지목하지는 않습니다(본문 미확인). 프런티어 학습 채택은 없습니다. | 없음 | 필수 |
| 3 | nnScaler (2024, OSDI'24) | 사용자가 partition·배치·순서 primitive로 병렬화 공간을 제약하면 탐색기가 그 안에서 계획을 찾습니다. | primitive 세 개로 표현한 계획 그림을 둡니다. | Microsoft 오픈소스입니다. URL·채택은 이번 조사에서 확인하지 못했습니다(미확인). | 없음 | 선택 |
| 4 | MegaScale (2024, arXiv:2402.15627) | 1만 GPU 이상에서 3D 병렬과 overlap·장애 대응을 운영한 경험을 정리합니다. | 통신 overlap 타임라인과 장애 복구 흐름도를 둡니다. | ByteDance 프로덕션 보고입니다. | 없음 | 선택 |
| 5 | Llama 3 (2024, arXiv:2407.21783) | TP·CP·PP·FSDP 4D 병렬의 배치 순서([TP, CP, PP, DP] 안쪽부터)와 PP schedule 수정(같은 stage의 연속 micro-batch 수 N 조절, interleaved schedule과 비동기 P2P)을 공개합니다. MFU 38~43%(Table 4)입니다. | 4D 그룹 순서를 중첩 상자로 그린 그림을 둡니다. | Llama 3 405B 학습 구성입니다. | `Models/Meta/Llama-3.md` | 필수 |
| 6 | TorchTitan (2024, arXiv:2410.06511) | FSDP2·TP·async TP·PP·CP를 DTensor/DeviceMesh로 조립하는 PyTorch 기본 학습 스택을 제시합니다. CP는 attention 호출을 context manager로 바꿔 끼우고 Ring Attention + causal 부하 균형을 씁니다. 실험은 dense Llama 3.1뿐이고 MoE는 "Ongoing"이며, 4D(405B·512 GPU·262K)는 GPU당 16 tok/s입니다. | DeviceMesh 4D 상자와 병렬화를 한 겹씩 쌓는 단계 그림을 둡니다. | PyTorch 공식 저장소입니다. | `Infrastructure/Parallelism/Hybrid/TorchTitan.md` | 필수 |
| 7 | Ultrascale Playbook (Hugging Face, 2025) | DP·ZeRO·TP·SP·CP·PP·EP를 같은 그림 언어와 실험치로 설명한 종합 교재입니다. | deck 전체의 그림 문법(GPU 상자, 색 규칙)의 참고로 씁니다. | vault Roadmap Systems/General 목록에 들어 있습니다. | 없음 | 필수 |
| 8 | How to Scale Your Model (JAX scaling book) | TPU/GPU 위 sharding을 roofline과 통신량 식으로 설명합니다. | sharding 표기 A[I_X, J]와 collective 비용 표를 인용합니다. | vault에 4편으로 정리되어 있고 Roadmap Systems/General에 Part 1이 있습니다. | `Infrastructure/Parallelism/Hybrid/How-to-Scale-Your-Model-Part-1-Preliminaries.md` 외 3편 | 선택 |
| 9 | Generalized Tensor Parallelism (2026, arXiv:2611.32057) | 3.1절 11번 참조. 통합 관점에서는 "병렬 차원을 늘리는" 흐름을 "하나의 일반화된 분할로 접는" 흐름으로 바꿉니다. | linear layer의 DP·TP·FSDP 분할이 GTP 선택 하나로 접히는 그림을 둡니다(PP는 틀 밖, EP는 조합 대상). | Megatron-LM 구현(초록). | 없음 | 필수 |

## 4. 2025~2026 추가 후보 (vault에 없던 것)

아래는 vault `Infrastructure/Parallelism/*`에 없던 2025~2026 자료입니다. 표 3에 이미 넣은 것은 "표 3"으로 표시했습니다. 대부분 채택 근거가 아직 없으므로 deck에서는 "최신 동향" 한 장에 묶는 것을 권합니다. 내용은 웹 검색 결과의 초록·요약 수준에서 확인했고 본문 수치는 검증하지 않았습니다.

| 차원 | 논문 | 날짜·ID | 한 줄 요지 | 비고 |
| --- | --- | --- | --- | --- |
| 통합/DP | Generalized Tensor Parallelism | 2026-11, arXiv:2611.32057 | DP·TP·SP·CP·FSDP 통합, matmul 단위 all-gather, Megatron-LM 구현 | 표 3, 필수 |
| EP | MoE Parallel Folding | 2025-04, arXiv:2504.14960 | attention·MoE 층 병렬 mapping 분리 | 표 3. vault에는 후속 보고서(2603.07685) 노트만 있음 |
| EP | DeepSeek-V4 | 2026-04, arXiv:2606.19348 | wave 단위 EP overlap | 표 3. vault 노트는 HF PDF 링크를 씀 |
| EP | Comet | 2025-02, arXiv:2502.19811 | MoE tile 단위 overlap | 표 3 |
| EP | MegaScale-MoE | 2025-05, arXiv:2505.11432 | 통신 압축·overlap | 표 3 |
| EP | UCCL-EP | 2025-12, arXiv:2512.19849 | 이식 가능한 EP 통신 | 표 3 |
| EP | DySHARP (Accelerating MoE with Dynamic In-Switch Computing) | 2026-05, arXiv:2605.05607 | dispatch-연산-combine을 token 단위 pipeline으로 융합 | 채택 미확인 |
| EP | LigerMoE | 2026-08, arXiv:2612.13720 | warp specialization으로 통신-연산 융합, 불규칙 분포에서 CUDA Graph 문제 해결 | 채택 미확인 |
| EP | FacetMoE | 2026-12, arXiv:2612.12992 | fine-grained expert용 학습 재설계, DeepEP v2·HybridEP와 비교 | 채택 미확인 |
| EP | Mixture-of-Parallelisms (Salesforce) | 2026-07, arXiv:2607.01844 | 층·단계별로 다른 병렬화를 섞어 1M 문맥 trillion MoE를 H200 십여 노드에서 학습, FSDP2 대비 4.7~8.2배 | 채택 미확인 |
| EP | MegaScale-Infer | 2025-04, arXiv:2504.02263 | 추론에서 attention과 expert를 분리 배치(disaggregated EP) | 추론 갈래로 선택 |
| PP | DisagMoE (AF-Pipe) | 2026-05, arXiv:2605.11005 | attention·FFN 분리 pipeline으로 all-to-all overlap, DualPipe의 메모리 문제를 지적 | arXiv API 확인 실패, 검색 제목만 확인 |
| PP | Piper | 2026-05, arXiv:2605.05049 | MoE pipelined EP의 메모리·bubble 모델링(Frontier 슈퍼컴퓨터) | 같은 이름의 UW 프로그래머블 학습 시스템 blog(2026-06)와 다른 작업일 수 있음(미확인) |
| PP | Tabular Schedule Abstraction | 2026-05, arXiv:2605.24006 | 통신을 넣으면 schedule 순위가 bubble 분석과 달라짐을 보임 | 평가 틀 |
| PP | PipeOffload, SlimPipe | 2025 | 표 3 | |
| PP | Tessera | OSDI'26 | 이기종 MoE용 pipeline 분할·overlap 공동 최적화 | arXiv 없음, URL 미확인 |
| TP | FlashOverlap, TileLink, Synergistic TP&PP | 2025 | 표 3 | |
| TP | X-Stage | 2026-07, arXiv:2607.23264 | row-parallel GEMM-AllReduce 융합의 backpressure 모델링 | 채택 미확인 |
| TP | T-CCL | 2026-10, arXiv:2610.07098 | TMA 기반 collective 라이브러리 | 채택 미확인 |
| CP | Untied Ulysses (UPipe) | 2026-02, arXiv:2602.21196 | head 단위 chunking으로 Ulysses activation 절감, 8×H100에서 5M token | 채택 미확인 |
| CP | FCP | 2026-05, arXiv:2605.08524 (MLSys'26) | block 단위 sharding·schedule로 가변 길이 CP 균형 | 채택 미확인 |
| CP | FlashCP | 2026-06, arXiv:2606.08476 | 부하 균형·통신 효율 CP | 초록만 확인 |
| CP | SparseBalance | 2026-04, arXiv:2604.13847 | dynamic sparse attention 장문맥 학습의 불균형 해결 | 채택 미확인 |
| CP | BASP | 2026-09, arXiv:2609.03151 | batch 인지 sequence parallelism | 검색 snippet만 확인, 내용 미확인 |
| CP | ALST | 2025-06, arXiv:2506.13996 | 표 3 | |
| 자동화 | MIP 기반 operator-level 계획 | 2025-03, arXiv:2503.09357 | DualPipe와 같거나 나은 성능("comparable or superior"), 같은 메모리 제약에서 bubble 절반을 보고 | 채택 미확인 |
| 자동화 | Tangram | 2026-06, arXiv:2606.16907 | 기존 parallelizer를 이기종 GPU용으로 감쌈 | 채택 미확인 |
| 자동화 | ATTUNE | 2026-10, arXiv:2610.17528 | agent가 학습 throughput 설정을 튜닝 | Sailor·AutoScout·Primus를 관련 작업으로 인용 |
| 통합 | Supercharging Olmo-core for MoE | 2026-11, arXiv:2611.18956 | 공개 학습 스택에서 MoE·PP schedule 튜닝 경험 | 채택 사례 보고 |

vault에 있는 2026 자료도 후보입니다. UltraEP(arXiv:2606.04101), ISER(arXiv:2611.09008), Multi-Head LatentMoE와 Head Parallel(arXiv:2602.04870), Flattening Every Memory Peak in Long-Context MoE(arXiv:2609.14306), DistCA(arXiv:2510.18121), Fault-tolerant HSDP(arXiv:2602.00277), veScale-FSDP(arXiv:2602.22437), RoundPipe(arXiv:2604.27085), Mixture of Kittens(Cursor blog)가 여기에 속합니다. 경로는 모두 `Infrastructure/Parallelism/` 아래에 있습니다.

## 5. deck 나누기 제안

필수 논문만 세어도 DP 5편, TP/SP 4편, PP 6편, CP 7편(부하 균형 대표 1편 포함), EP 10편, 통합 6편(PTD-P·GTP 중복 포함)으로 35편이 넘으므로 deck 하나에 담으면 논문당 그림 한 장도 넣기 어렵습니다. 세 개로 나누는 안을 권합니다.

1. **Deck A: DP와 TP/SP** (메모리를 어떻게 나누는가). ZeRO 단계 그림과 FSDP 타임라인, Megatron column/row 분할과 SP의 shape 전환이 모두 "같은 layer를 어떤 축으로 자르고 어떤 collective로 다시 붙이는가"라는 한 질문에 답합니다. 마지막 장을 Generalized TP로 끝내면 두 차원이 하나로 접히는 결론이 자연스럽게 나옵니다.
2. **Deck B: PP와 EP** (통신을 어떻게 숨기는가). DualPipe가 PP schedule과 EP all-to-all overlap을 한 그림에서 다루기 때문에 둘을 떼면 DualPipe를 두 번 설명해야 합니다. GShard부터 DeepEP·EPLB·Folding·MegaMoE까지 이어 붙입니다.
3. **Deck C: CP와 통합·자동화** (긴 문맥과 다차원 조립). Ring·Ulysses·USP·부하 균형·KCP를 다룬 뒤, Llama 3 4D와 TorchTitan, Megatron 5D로 모든 차원을 조립하는 장으로 마무리합니다.

최소안은 지시 예시대로 두 개(DP·TP·PP / CP·EP)로 나누는 것입니다. 이 경우 통합 장을 어느 쪽에 둘지 정해야 하고, DualPipe가 두 deck에 걸칩니다. 세 개 안은 deck을 하나 더 만드는 비용이 들지만 DualPipe를 한 곳에서 설명할 수 있어 권합니다.

공통 그림 문법은 Ultrascale Playbook을 따르면 일관성을 맞추기 쉽습니다. GPU는 상자, 상태 종류(param·grad·optim·activation)는 고정 색, collective는 화살표 모양(all-reduce 양방향, all-gather 모임, reduce-scatter 흩어짐, all-to-all 교차, P2P 한 방향)으로 구분합니다. 타임라인 그림은 F·B·W와 통신을 같은 색 규칙으로 모든 deck에서 재사용합니다.

## 6. 확인하지 못한 점

- arXiv API가 조회 도중 응답을 끊어 일부 ID는 제목·날짜를 API로 확인하지 못했습니다. 검색 결과 제목으로만 확인한 ID는 2305.19370, 2409.15241, 2503.20313, 2504.19519, 2505.11432, 2511.15076, 2512.19849, 2607.23250, 2605.05049, 2605.11005, 2609.03151, 2607.23264입니다. Mesh-TensorFlow(1811.02084)와 Comet(2502.19811)은 이후 원문으로 확인했습니다.
- FSDP2는 독립 논문이 없습니다. deck에서는 PyTorch 문서와 TorchTitan 논문을 출처로 씁니다.
- DeepSeek-V4 원문(arXiv:2606.19348)의 pipeline parallelism 세부는 원문에서 직접 확인하지 못했습니다.
- Megatron/TE CP가 USP·Striped Attention을 직접 인용하는지, MegaBlocks를 직접 채택했는지는 확인하지 못했습니다. 표에서는 "같은 구조"까지만 적었습니다.
- 2026년 9~12월 PP·DP 갈래에서 DualPipe를 직접 잇는 논문은 검색에 나오지 않았습니다. 해당 기간의 arXiv 목록을 키워드(bidirectional pipeline, zero bubble MoE)로 다시 훑어볼 필요가 있습니다.
- nnScaler(OSDI'24)와 Tessera(OSDI'26)는 URL을 확인하지 못했습니다. FasterMoE(PPoPP'22)·Galvatron·Aceso 같은 자동화·MoE 시스템은 조사 범위에서 뺐고 필요성도 판단하지 않았습니다.
- 추론 쪽 병렬화(vLLM·SGLang의 TP/EP/DP attention, prefill-decode 분리)는 이번 표에 MegaScale-Infer와 Meta CP inference만 넣었습니다. 추론을 별도 deck으로 다룰지는 정하지 않았습니다.

## References

- [1] PyTorch `fully_shard` 문서: https://docs.pytorch.org/docs/main/distributed.fsdp.fully_shard.html
- [2] torchtitan FSDP 문서: https://github.com/pytorch/torchtitan/blob/f6b9152e/docs/fsdp.md
- [3] Introducing Async Tensor Parallelism in PyTorch: https://discuss.pytorch.org/t/distributed-w-torchtitan-introducing-async-tensor-parallelism-in-pytorch/209487
- [4] DualPipe could be better without the Dual (Sea AI Lab): https://huggingface.co/blog/ufotalent/cut-in-half
- [5] AMD Primus-Pipeline: https://rocm.blogs.amd.com/software-tools-optimization/primus-pipeline/README.html
- [6] DeepEP: https://github.com/deepseek-ai/DeepEP
- [7] EPLB: https://github.com/deepseek-ai/eplb
- [8] Megatron Core MoE 문서: https://docs.nvidia.com/megatron/moe
- [9] Megatron-FSDP 문서: https://docs.nvidia.com/megatron/megatron-fsdp
- [10] HF Ulysses SP blog: https://huggingface.co/blog/ulysses-sp
- [11] DeepSpeed Domino blog: https://github.com/deepspeedai/DeepSpeed/blob/master/blogs/deepspeed-domino/README.md
- [12] FLUX design document: https://github.com/bytedance/flux/blob/main/docs/design.md

## 7. 사용자 결정(2026-12-21)

- deck을 A(DP·TP/SP), B(PP·EP), C(CP·통합·자동화) 셋으로 나눈다.
- Parallelism A 묶음: 동기(학습 메모리 param당 16 B + activation, collective 기초) / DP(DDP → ZeRO 1/2/3 → FSDP → FSDP2) / TP(Megatron-LM → Sequence Parallel) / TP 통신 겹치기(TE userbuffers → Flux) / 2026(Generalized Tensor Parallelism).
