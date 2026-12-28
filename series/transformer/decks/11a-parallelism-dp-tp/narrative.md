# Parallelism A deck 논문 서사 표 (2026-12-22)

이 파일은 Parallelism A(DP·TP/SP) deck을 새로 만들기 전에 사용자가 확인할 서사 표와 장 구성안입니다. 기준은 `../PRINCIPLES.md`의 "## 논문 서사" 절이고, 다섯 박자는 ①문제 ②핵심 통찰 ③방법 ④근거 ⑤남은 한계입니다. 2026-12-21에 만들다 멈춘 deck(`deck.src.js` 33장)은 새 원칙 이전 판이라 진단하지 않고 처음부터 다시 만듭니다. 그 deck과 `brief.md`에서 원문과 어긋난 문구는 5절에 정정 후보로 모았습니다.

결론부터 적습니다.

- 핵심 대상은 9개입니다. DP 갈래는 PyTorch DDP, ZeRO, PyTorch FSDP, FSDP2이고, TP 갈래는 Megatron-LM, Sequence Parallel(SP), 분해형 overlap(Wang 2023 + TE userbuffers), Flux이며, 두 갈래가 만나는 자리에 Generalized Tensor Parallelism(GTP)이 있습니다. 9개 모두 원문에서 ①②④⑤를 채울 수 있습니다. ⑤가 원문 limitation 절이 아니라 본문 측정에서 나온 대상은 GTP 하나이고, ④가 공식 수치 없이 비어 있는 대상은 TE userbuffers 하나입니다(Wang 2023 초록의 headline으로 대신하고 "통제 비교 조건 미확인"을 표시합니다).
- 계보도 화살표는 8개를 둡니다. 모두 뒤 논문 원문이 앞 방법을 출발점이나 비교 대상으로 밝힙니다. 주의할 화살표는 둘입니다. DDP → ZeRO는 논문 출간 순서가 거꾸로(ZeRO 2019-10, DDP 논문 2020-06)이므로 "PyTorch DDP 구현(v1.1, 2019)"을 노드로 두고 "baseline으로 고침" 관계로 씁니다. FSDP2 → GTP는 계승이 아니라 대조이므로 라벨에 그렇게 밝힙니다.
- 통념 장 1순위는 SP입니다. 원문이 "activation 메모리 압박의 표준 해법은 recompute"라고 세우고, 530B·1T에서 recompute overhead를 36%에서 2%로 줄여 뒤집습니다. 2순위 Flux는 원문이 통념 표지 없이 "TPU에서는 되지만 GPU에서는 아니다"로 쓰므로 근거 장 제목에만 반영하기를 권합니다.
- 장 구성은 38장인 A안을 추천했고, 사용자는 2026-12-22에 확장안(40장, A안 + 선택 논문 ①② 장 2장)을 골랐습니다(4절).

## 0. 근거 약어

원문은 arXiv HTML·PDF 전문과 공식 문서·코드로 2026-12-22에 읽었습니다. fetch 요약에 기댄 칸은 없습니다. 절·표·그림 번호는 원문 번호입니다.

| 약어 | 원문 |
|---|---|
| [DDP] | PyTorch Distributed: Experiences on Accelerating Data Parallel Training, arXiv:2006.15704 v1 |
| [ZeRO] | ZeRO, arXiv:1910.02054 v3(2020-05). 실험 수치는 모두 v3에 있고, v2(2019-10)는 stage 1만 구현. vault `Infrastructure/Parallelism/Data-Parallelism/ZeRO.md` |
| [FSDP] | PyTorch FSDP, arXiv:2304.11277 v2(VLDB 2023). vault `Infrastructure/Parallelism/Data-Parallelism/FSDP.md` |
| [TT] | TorchTitan, arXiv:2410.06511(§2.1.2, 부록 B.1·B.2). vault `Infrastructure/Parallelism/Hybrid/TorchTitan.md` |
| [F2DOC] | PyTorch `fully_shard` 문서, torchtitan `docs/fsdp.md`(main에서 삭제되어 커밋 `f6b9152e` 판), torchtitan PR #165, RFC pytorch#114299 |
| [MEG] | Megatron-LM, arXiv:1909.08053 v4. vault `Infrastructure/Parallelism/Tensor-Parallelism/Megatron-LM-Training-Multi-Billion-Parameter-Language-Models-Using-Model-Parallelism.md` |
| [SP] | Reducing Activation Recomputation in Large Transformer Models, arXiv:2205.05198 v1. vault `Infrastructure/Parallelism/Data-Parallelism/Reducing-Activation-Recomputation-in-Large-Transformer-Models.md` |
| [WANG] | Wang et al., Overlap Communication with Dependent Computation via Decomposition, ASPLOS'23, DOI 10.1145/3567955.3567959. ACM PDF가 403이라 초록만 읽음 |
| [TE] | TransformerEngine `transformer_engine/pytorch/module/base.py`(`initialize_ub`), `common/comm_gemm_overlap/`, Megatron-LM `arguments.py`·`moe/README.md`, Megatron Bridge Performance Tuning Guide·Communication Overlap 문서 |
| [FLUX] | Flux, arXiv:2406.06858 v5, github bytedance/flux `docs/design.md` |
| [GTP] | Generalized Tensor Parallelism, arXiv:2611.32057 v2 |

## 1. 서사 표

④는 통제 비교를 먼저 적고, 없으면 "통제 비교 없음"과 headline·조건을 적습니다. "미확인"은 원문에서 확인하지 못한 항목입니다.

### PyTorch DDP (Li 2020, arXiv:2006.15704)

| 박자 | 내용 | 근거 |
|---|---|---|
| ① | 출발점은 자기 DDP의 naive 구현입니다. backward가 끝난 뒤 parameter마다 all-reduce하면 두 가지가 막힙니다. 작은 tensor의 collective는 느리고(60M fp32 parameter를 보낼 때 tensor가 클수록 총 시간이 줄고, NCCL은 20M에서도 포화하지 않음), 계산이 끝난 뒤에야 통신을 시작하므로 겹칠 기회가 없습니다. 같은 그림에서 ResNet152 backward는 약 250 ms로 통신과 같은 자릿수입니다 | §3.2.1 "Collective communication performs poorly on small tensors", "Separating gradient computation and synchronization forfeits the opportunity to overlap", Fig. 2(Quadro GP100 2장, NVLink) |
| ② | collective는 큰 tensor에서 효율적이고 backward 시간이 통신과 같은 자릿수이므로, gradient를 적당한 크기의 bucket으로 묶으면 통신 효율과 backward와의 겹침을 함께 얻습니다 | §3.2.2 끝 |
| ③ | parameter를 `model.parameters()` 역순으로 bucket(기본 25 MB)에 배정하고, autograd hook이 bucket의 gradient가 모두 준비되면 비동기 all-reduce를 냅니다. bucket 순서는 고정이고 모든 rank가 같은 순서를 지킵니다. `no_sync`로 gradient accumulation 중 동기화를 건너뜁니다 | Algorithm 1, §3.2.3·3.2.4, §4.2 |
| ④ | 통제 비교: overlap을 끄고 켠 비교에서 NCCL 기준 ResNet50 38.0%, BERT 35.2% 빨라집니다(V100 32장 = 4서버 × 8장, 합성 입력, batch 미확인). bucket 크기 비교(V100 16장, ResNet50 0~50 MB · BERT 0~200 MB)에서 최적값이 모델·backend마다 다릅니다(ResNet50+NCCL 10~25 MB, BERT+NCCL 50 MB, Gloo 5 MB) | §5.1 Fig. 6, §5.2 Fig. 7·8 |
| ⑤ | 역순 배정은 근사이고("not a perfect solution"), 모든 경우에 맞는 설정이 없습니다. 256 GPU에서 iteration 지연이 2배가 되어 실효 scaling은 128입니다. 모델이 한 장치에 들어가야 하며, 원문은 그 경우를 model parallelism·ZeRO로 넘깁니다(§4.1 "too large to fit into a single device", §7). ZeRO §1(1.4B OOM)과 FSDP §2.1도 이 복제 한계를 지적합니다 | §3.2.3, §4.1, §5.3 Fig. 9a, §6.1, §7 |

### ZeRO (Rajbhandari 2019, arXiv:1910.02054)

| 박자 | 내용 | 근거 |
|---|---|---|
| ① | 기본 DP(PyTorch DDP)는 rank마다 model states를 복제해 32 GB V100에서 1.4B를 넘으면 OOM이 납니다. 1.5B GPT-2는 fp16 weight가 3 GB인데 model states가 24 GB 이상입니다. 대안인 MP는 40B를 DGX-2 두 노드에 걸치면 V100당 약 5 TFlops로 peak의 5% 미만입니다 | §1 "Basic data parallelism (DP) does not reduce memory per device, and runs out of memory for models with more than 1.4B parameters", "about 5 Tflops per V100 GPU", §3 |
| ② | DP는 model states를 모든 rank에 중복 저장하는데 각 상태가 항상 필요하지는 않으므로, 상태를 나누고 필요할 때만 통신하면 DP의 계산 단위와 통신량을 유지한 채 메모리를 줄입니다 | §4.1 b)·c) |
| ③ | model states 2Ψ + 2Ψ + KΨ = 16Ψ(K = 12). 단계별 rank당 메모리는 Pos 4Ψ + KΨ/N_d, Pos+g 2Ψ + 14Ψ/N_d, Pos+g+p 16Ψ/N_d입니다. 7.5B·N_d = 64 예시에서 120 → 31.4 → 16.6 → 1.9 GB입니다. 통신량은 표준 DP 2Ψ(reduce-scatter + all-gather), Pos+g 2Ψ(gradient reduce-scatter 후 updated parameter all-gather), Pos+g+p 3Ψ(1.5배)입니다 | §3.1, §5.1~5.3, Fig. 1 캡션, §7.1·7.2 |
| ④ | 통제 비교: 같은 batch·MP 16에서 켜는 최적화만 바꾸면 학습 가능한 최대 모델이 C1(Pos) 40B → C2(+Pa) 60B → C4(Pos+g) 140B → C5(+cpu) 150B로 커집니다(batch 16, MP 16, GPU 장수 미확인). DDP 대비 비교는 128 GPU에서 ZeRO가 13B까지 GPU당 평균 40 TFlops를 넘고 DDP는 1.4B에서 20 TFlops 미만입니다(모델 크기가 달라 완전한 통제 비교는 아님) | §10.5 Fig. 6·Table 3, §10.4 Fig. 4 |
| ⑤ | Pos+g+p(stage 3)는 구현하지 않고 분석만 했으며, 통신량이 1.5배가 됩니다. 1T 모델 학습에는 exa-flop급 계산이 필요하다고 적습니다 | §1 끝, §5.3, §9 |

### PyTorch FSDP (Zhao 2023, arXiv:2304.11277)

| 박자 | 내용 | 근거 |
|---|---|---|
| ① | 출발점은 둘입니다. DDP는 parameter·gradient·optimizer state가 한 GPU에 다 들어가야 해서 40 GB GPU에서 1B를 넘으면 OOM 가능성이 높습니다. ZeRO는 FSDP의 영감이지만 parameter별 분할에 broadcast·gather를 써 rank 사이 부하가 고르지 않고, 프레임워크 내부를 고쳐 PyTorch가 바뀌면 깨질 수 있습니다 | §2.1, §1 "motivated by the ZeroRedundancyOptimizer … but with a revised design", §6 |
| ② | 연산 직전에 unit 하나의 parameter만 all-gather로 되살리고 쓰고 나면 버리면 peak 메모리가 "분할된 모델 + 가장 큰 unit 하나"가 되고, 같은 통신량이면 크고 고른 collective가 빠르므로 unit의 parameter를 평탄 버퍼 하나로 묶습니다 | §3 "proportional to the size of the sharded model plus the size of the largest fully-materialized FSDP unit", §3.2.1 Fig. 2 |
| ③ | FlatParameter(unit 안 parameter를 1D로 이어 균등 분할), unit = wrap 경계, 별도 stream all-gather, backward prefetch(다음 all-gather를 현재 reduce-scatter보다 먼저), forward prefetch, rate limiter(진행 중 all-gather 최대 2개), Hybrid Sharding(그룹 안 reduce-scatter + 그룹 사이 all-reduce. 원문에 "HYBRID_SHARD"·"HSDP"라는 단어는 없음) | §3.2.1·3.2.2, §3.3, §3.4.2 Fig. 3~5 |
| ④ | 통제 비교: backward prefetch를 켜면 GPT-175B에서 약 18% 빨라집니다. rate limiter는 T5-11B에서 최대 5배지만 DeepViT-8B에서 5% 느립니다. 앞 방법 대비로는 T5-611M·2.28B에서 DDP와 TFLOPS가 비슷하고, 2.28B를 넘으면 DDP가 OOM입니다(A100 80 GB, GPU 장수·batch 미확인). headline은 minGPT-175B를 A100 128~512장에서 batch 1·2일 때 각각 GPU당 173·186 TFLOPS 이상입니다 | §5.2 Fig. 6(a)(b), §5.3 Fig. 6(c), §5.4 Fig. 7(b) |
| ⑤ | FlatParameter 분할이 parameter 경계를 무시해, parameter 단위 norm이나 2차 optimizer는 local 학습과 수학적으로 같지 않습니다("open research question"). 공유 parameter는 공통 상위 unit에 넣어야 합니다. full sharding은 DDP보다 통신량이 1.5배입니다. TP와의 조합은 원문이 오히려 가능하다고 씁니다(§7.1.2) | §7.2.1, §7.2.2, §3.2.1 |

### FSDP2 (PyTorch `fully_shard`, TorchTitan 2024 arXiv:2410.06511에 기술)

| 박자 | 내용 | 근거 |
|---|---|---|
| ① | 출발점은 FSDP1의 FlatParameter입니다. 여러 parameter를 하나로 묶어 parameter마다 다른 처리(freeze, cast, fp8 all-gather)가 어렵고, state dict 코드가 수천 줄로 불어나 추가 통신이 필요하며, 다른 병렬화로 다시 나누기 복잡합니다. 구체 사례는 FSDP1 + SP에서 `clip_grad_norm_`이 TP mesh 방향으로 all-reduce하지 않아 결과가 틀린 것입니다 | [F2DOC] `docs/fsdp.md` "Why FSDP2?", `fully_shard` 문서, RFC Motivation, PR #165. [TT] §2.1.2 |
| ② | 분할 단위를 parameter로 되돌려 DTensor로 표현하면 학습 상태와 저장 상태가 같은 표현이 되어 state dict에 통신이 필요 없고 다른 DTensor 병렬화와 같은 틀에서 조합되며, 늘어나는 collective 전후 복사는 전용 커널로 상쇄합니다 | RFC "extra copies before/after collectives … mitigate this with custom copy kernels", [TT] B.1 |
| ③ | parameter마다 `DTensor` `Shard(0)`(dim-0 chunk), `fully_shard` 한 번이 통신 그룹 하나, HSDP는 2D mesh(replicate × shard), `reshard_after_forward`로 ZeRO-3/ZeRO-2 동작 선택, recordStream 없는 메모리 관리로 rate limiter 제거 | `fully_shard` 문서, [TT] B.1, `docs/fsdp.md` 대응표 |
| ④ | 통제 비교(FSDP1 대비, 같은 하드웨어): Llama-7B, H100 8장, local batch 8, seq 2048, bf16에서 selective AC peak reserved 67.23% → 62.51%(상대 약 7% 감소), full AC에서는 33.82% → 32.64%(약 3.5%)이고 loss curve가 일치합니다. 처리량 +1.5%의 원인은 reduce-scatter 나눗셈 커널 통합과 마지막 block을 reshard하지 않는 기본값이며 per-parameter 분할의 효과가 아닙니다 | PR #165, [TT] B.1 "average of 7% lower GPU memory … 1.5% faster throughput" |
| ⑤ | collective 전후 복사가 생기고 dim-0이 아닌 축은 복사가 더 붙습니다. 자동 bucketing이 없어 통신 그룹을 사용자가 정합니다. FSDP 일반으로는 약 512장을 넘으면 collective 지연이 world size에 비례해 늘어납니다 | RFC Major Updates, `fully_shard` 문서 "There is no automatic bucketing", [TT] §3.3.1 |

### Megatron-LM (Shoeybi 2019, arXiv:1909.08053)

| 박자 | 내용 | 근거 |
|---|---|---|
| ① | DP와 activation checkpointing은 모델 전체가 한 GPU에 들어가야 합니다. GPipe·Mesh-TensorFlow는 모델을 다시 쓰고 개발 중인 전용 컴파일러에 기대며, GPipe는 pipeline bubble이 있습니다. 1.2B 모델을 V100 32 GB 한 장에서 돌린 기준점이 39 TFLOPs(peak 30%)입니다 | §1 "rewriting the model, and rely on custom compilers", §2.3 "the model must fit entirely on one worker", §5.1 |
| ② | GeLU가 비선형이라 첫 GEMM을 row로 자르면 GeLU 앞에서 동기화가 필요하지만 column으로 자르면 조각마다 따로 적용되므로, 첫 GEMM은 column·둘째는 row로 자르면 두 GEMM 사이 통신이 사라집니다 | §3 식 (2)(3) "Since GeLU is a nonlinear function … will require a synchronization point", "removes a synchronization point" |
| ③ | MLP·attention 블록마다 f(forward identity, backward all-reduce)와 g(그 반대)를 하나씩 둡니다. 블록당 forward 1회·backward 1회, transformer layer당 forward 2회·backward 2회입니다. attention은 Q·K·V를 head 단위 column으로, 출력 projection을 row로 나눕니다. LayerNorm·dropout·residual은 GPU마다 중복 계산합니다. Mesh-TF와 통찰은 같고, 컴파일러 대신 PyTorch에 몇 군데만 고칩니다 | §3 Fig. 3a·3b·4 "4 total communication operations", Code 1, §2.3 |
| ④ | weak scaling(GPU당 약 1B parameter): model parallel만 8-way에서 77%, 8-way MP × 64-way DP = 512장에서 74%(초록은 76%, 15.1 PFLOPs, 원문 내부 불일치). 통제 비교: 8.3B·8-way에서 head 수만 16 → 24 → 32로 바꾸면 효율 82 → 80 → 77%, 1.2B strong scaling 1/2/4/8장에서 1.0/1.64/2.34/2.98배. column → row 배치를 다른 분할과 비교한 ablation은 원문에 없습니다 | §5.1 Fig. 5, Table 1, App. D.1 Table 7, D.2 Table 8 |
| ⑤ | 16B를 넘으면 DGX-2H 한 대(16장) 메모리를 넘으므로 layer 간 병렬(pipeline)과 노드 간 MP를 섞는 편이 맞다고 씁니다("would be more suitable"). strong scaling은 2장에서 64% 빨라지고 그보다 많으면 수확이 줄어듭니다 | §6 "more than 16 billion parameters will demand more memory than is available within 16 GPUs", App. D.2 "diminishing returns" |

### Sequence Parallel + selective recompute (Korthikanti 2022, arXiv:2205.05198)

| 박자 | 내용 | 근거 |
|---|---|---|
| ① | Megatron TP는 LayerNorm·dropout 구간의 activation을 나누지 않고 rank마다 복제합니다(식 (2)의 10sbh 항). 22B~1T 네 모델 모두 A100 80 GB를 넘고, 표준 대응인 full recompute는 실행 시간이 30~40% 늡니다. TP는 통신이 많아 NVLink 노드 안에 갇히고, PP는 여러 microbatch activation을 보관해 activation 메모리를 줄이지 못합니다. SP 개념 자체는 Li et al.이 앞서 제안했으나 parameter 복제가 필요합니다 | §1 "30−40% execution time overhead", §2 "there are parts of the transformer where activations are not split", §4.2.2 "the 10sbh part of Equation 2 is due to these replicated operations", Fig. 1 |
| ② | TP가 나누지 못한 LayerNorm·dropout은 sequence 축으로 서로 독립이고, ring all-reduce는 원래 reduce-scatter + all-gather이므로 그 경계에 두 collective를 두면 통신량이 늘지 않습니다. selective recompute는 메모리가 크고 원소당 FLOPs가 낮은 5as/h 항(softmax·dropout 등)만 다시 계산합니다 | §4.2.2 "independent along the sequence dimension", "does not introduce any communication overhead", §5 |
| ③ | layer당 activation(bytes): 병렬 없음 sbh(34 + 5as/h), TP만 sbh(10 + 24/t + 5as/(ht)), TP+SP sbh/t·(34 + 5as/h), TP+SP+selective 34sbh/t. 연산자 g(forward all-gather, backward reduce-scatter)와 ḡ(그 반대)를 둡니다. Megatron의 f·g와 기호가 겹치므로 deck에서는 표기를 다르게 씁니다 | §4.1 식 (1), §4.2.1 식 (2), §4.2.2 식 (3)(4) Fig. 5·6, §5 식 (6), Table 2 |
| ④ | 통제 비교(22B layer 1개, Table 4): recompute 없음 19.6 ms, full recompute 27.2 ms(+39%), selective 20.9 ms(+7%), selective+SP 20.3 ms(+4%). 530B·1T에서는 overhead 2% 대 full recompute 36%(Fig. 8). 메모리는 TP baseline 대비 SP·selective 각각 절반 가까이, 둘을 합쳐 약 5배 감소(Fig. 7). end-to-end는 530B(280 GPU, t = 8, p = 35)에서 49.05 → 37.83 s로 +29.7%, MFU 56.0%(Table 5) | §6.1 Fig. 7, §6.2 Table 4·Fig. 8, §6.3 Table 5 |
| ⑤ | 통신량이 같아도 reduce-scatter와 all-gather를 이어 실행하면 all-reduce 한 번보다 실제로 느립니다. backward에서 첫 linear 입력을 다시 all-gather해야 합니다. future work는 메모리 단편화, PP의 불균등 메모리, 첫 stage 메모리 압박입니다 | §6.2 "the execution of reduce-scatter and all-gather combined is slower than an all-reduce alone", §4.2.2, §7 |

### 분해형 overlap: Wang 2023 + TE userbuffers / Megatron `--tp-comm-overlap`

학술 원조(Wang 2023)와 GPU 구현(TE userbuffers)을 한 노드로 묶습니다. Flux가 둘을 CoCoNet과 함께 "chunk로 분해하는 무리"로 묶어 출발점으로 삼기 때문입니다([FLUX] §1). TE는 Wang 2023을 인용하지 않습니다.

| 박자 | 내용 | 근거 |
|---|---|---|
| ① | TP 안의 통신이 전체 실행 시간의 큰 몫을 차지합니다(Wang 초록, 본문 수치 미확인). Megatron에서는 SP를 켜면 activation all-gather·reduce-scatter가 GEMM 앞뒤에 드러납니다. TE 쪽 문서에는 드러난 정도의 수치가 없습니다(원문에 동기 수치 없음) | [WANG] 초록 "can contribute to a significant proportion of the overall execution time", [TE] Megatron `moe/README.md`, `arguments.py`(SP 없으면 tp-comm-overlap 금지) |
| ② | 통신 collective를 그것에 의존하는 GEMM과 함께 더 작은 연산 열로 쪼개면, 한 조각의 통신을 다른 조각의 계산 뒤에 둘 수 있습니다. 의존이 없는 통신은 다른 GEMM과 통째로(bulk) 겹칩니다 | [WANG] 초록 "decomposed along with the dependent computation operation into a sequence of finer-grained operations", Megatron `moe/README.md` "bulk (no dependency) or pipelined (with dependency)" |
| ③ | TE: qkv/fc1 forward의 all-gather는 ring exchange(단계 수 = TP 크기), proj/fc2 forward의 reduce-scatter는 GEMM을 4조각으로 쪼개 조각마다 reduce-scatter(통신에 SM 16개), qkv·fc1의 dgrad·wgrad 통신은 bulk, proj·fc2 dgrad는 ring exchange, proj·fc2 wgrad는 external. 조건은 단일 노드 NVLink와 SP 필수 | [TE] `initialize_ub` 기본 설정표, `comm_gemm_overlap.cpp` |
| ④ | 통제 비교 없음. Wang 2023 headline은 TPU v4 Pod, 10B~1T 모델에서 처리량 1.14~1.38배입니다(baseline 조건은 초록만 읽어 미확인). TE와 Megatron 공식 문서에는 TP overlap 성능 수치가 없고, 튜닝 문서는 "num_splits = 4가 대체로 가장 좋다"고만 씁니다 | [WANG] 초록, [TE] Megatron Bridge Tuning Guide·Communication Overlap 문서 |
| ⑤ | 조각 하나의 reduce-scatter는 끝까지 드러나고, 조각을 작게 하면 통신이 더 드러나며 크게 하면 GEMM wave 양자화로 느려집니다. 통신에 SM을 많이 주면 GEMM이 느려집니다. 정적 버퍼라 shape가 바뀌는 activation을 지원하지 않습니다 | [TE] Tuning Guide "a 1× ReduceScatter chunk remains exposed …", "Allocating too many SMs to communication may degrade GEMM performance", "static userbuffer" |

### Flux (Chang 2024, arXiv:2406.06858)

| 박자 | 내용 | 근거 |
|---|---|---|
| ① | 출발점은 CoCoNet·Wang 2023·TE의 chunk 분해입니다. GPU에서는 stream으로 실행 시점을 통제할 수 없고, 큰 GEMM을 작은 GEMM 여러 개로 쪼개면 SM이 놀며 TP 크기가 클수록 심해집니다. TE의 overlap 효율은 A100 PCIe −125~36%, A100 NVLink −99~74%, H800 −40~80%이고 평균 −67%, −61%, 20%입니다(음수는 겹치지 않은 경우보다 느림) | §1 "decompose … into a sequence of chunk, point-to-point operations", §2.2 "These methods might work greatly on TPUs, but not on GPUs", §3.3, §5.1, §6, Fig. 4 |
| ② | 통신을 GEMM tile 단위까지 잘게 쪼개 GEMM 커널 하나에 융합하면, warp 전환이 통신 대기를 숨겨 GEMM 효율을 잃지 않습니다 | 초록 "overdecomposes … fuses them into a larger kernel … without compromising kernel efficiency", §3.3 |
| ③ | Ampere에서는 GEMM-reduce-scatter가 epilogue에서 tile 결과를 해당 rank 출력 버퍼에 직접 씁니다. all-gather-GEMM은 대기 로직만 prologue에 넣어 tile마다 자기 데이터의 도착 신호만 기다리고, 전송은 커널 밖 copy로 진행합니다. 통신 tile 크기는 GEMM tile과 따로 auto-tune합니다 | Algorithm 1~3, §3.1·3.2 "fuses only the wait logic of communication", design.md |
| ④ | 통제 비교: 같은 GEMM·NCCL baseline에서 E_overlap = 1 − ECT_overlap/ECT_non-overlap을 정의하고 TE 1.4.0 최적 설정과 비교합니다. GPT-3 175B shape, TP = 8 연산 단위에서 TE 대비 A100 PCIe 1.20~3.25배, A100 NVLink 1.01~1.33배, H800 NVLink 1.10~1.51배. 학습 end-to-end는 Megatron-LM 대비 A100 PCIe 128장 최대 1.24배, A100 NVLink 1.05배, H800 NVLink 1.10배 | §2.3 식 (1)(2), §5.1, §5.2 |
| ⑤ | token 수 m이 아주 작으면 warp가 적어 지연을 숨기지 못해 겹치지 않은 경우보다 느린 경우가 있고, H800에서는 decode 가속이 없습니다. 통신 비중이 낮은 환경(학습 8~11%)에서는 평균 효율 63%로도 1.04~1.05배에 그칩니다. Hopper persistent GEMM의 epilogue에 통신을 넣으면 pipeline bubble이 생깁니다 | §6 "Small m sizes and decoding", "Overlap efficiency and speedups", design.md |

### Generalized Tensor Parallelism (NVIDIA 2026-11, arXiv:2611.32057)

| 박자 | 내용 | 근거 |
|---|---|---|
| ① | DP는 GPU를 늘려도 parameter 메모리가 줄지 않고, TP는 NVLink 도메인 안에서만 빨라 degree에 상한이 있으며, FSDP 구현은 parameter all-gather를 block 앞 단계로 다뤄 block의 첫 GEMM이 block 전체 all-gather를 기다리고 block의 parameter가 한꺼번에 메모리에 올라옵니다. DSV4-Pro proxy 256 GPU에서 Megatron-FSDP는 backward all-gather 시간의 80%가 드러납니다(GTP 20%) | 초록 "FSDP implementations typically treat it as a step before an entire Transformer block", §1 "fast only within an NVLink domain, which bounds the TP degree", §3.1 Fig. 3, §5.4.1 |
| ② | linear layer는 activation X와 parameter W를 받는 GEMM이고, DP·TP·SP·CP·FSDP는 X와 W를 어느 축으로 나누고 어느 쪽을 all-gather로 되살리는지의 선택이므로, parameter all-gather는 SP의 activation all-gather와 같은 "GEMM 한 입력의 전처리"로 GEMM마다 낼 수 있습니다 | 초록 "five commonly used parallelisms … are special cases of one framework", §1 "the counterpart of SP's activation all-gather" |
| ③ | W는 hidden 축 t-way, X는 token 축 c-way(n = t·c). activation을 t-group에서 되살리면 SP, parameter를 weight group r에서 되살리면 r = c일 때 FSDP, r = 1일 때 DP, 그 사이면 HSDP(Table 1). 각 GEMM이 자기 weight view를 요청하고, 다음 weight prefetch(C1), GEMM별 event 대기(C2), grouped GEMM 단위 합치기(C3)로 스케줄합니다 | §2.1 Fig. 1·Eq. 1·Table 1, §3.2·3.3 Fig. 4·5 |
| ④ | 통제 비교(ablation, DSV4-Pro proxy, 256 GPU): C1·C2·C3를 하나씩 빼면 −12.2%, −15.7%, −8.3%, 셋 모두 빼면 −19.8%. 앞 방법 대비로는 Megatron-FSDP보다 256 GPU에서 1.05~1.25배, 1,024 GPU에서 1.05~1.55배(GTP만 expert를 EP 밖으로도 나눠 완전한 동일 조건은 아님), FSDP2보다 1.04배(DSV3 proxy, 256 GPU). headline은 2T MoE(active 130B), GB300 12,288장, 8K seq에서 13.03 model EFLOP/s(GPU당 1,060 TFLOP/s) | §5.7 Fig. 20, §5.4.1 Fig. 15, §5.4.2 Table 5, §5.3 Table 4 |
| ⑤ | 원문에 limitation 절은 없고 본문 측정에서 모았습니다. 3D(PP4 VPP4)보다 메모리를 29~48% 더 쓰고, global batch가 커지면 3D 대비 우위가 26%에서 16%로 줄며, global batch가 크거나 all-gather를 숨기지 못하면 PP를 더하는 편이 낫다고 씁니다. PP는 틀 밖(직교)이고 EP는 조합 대상입니다 | §5.5, Fig. 18, §6.3 "Adding PP helps when …", §2 "PP is orthogonal", §1 "both CP and EP compose" |

### 선택 논문(이름과 ①② 한 줄, 계보도·요약표의 갈래 묶음으로만)

| 갈래 | 논문 | 출발점 | ① / ② |
|---|---|---|---|
| DP: 메모리를 더 내림 | ZeRO-Offload (2021, arXiv:2101.06840) | ZeRO | 10B에도 V100 16장 필요 / gradient·optimizer state·update를 CPU로, parameter와 forward·backward는 GPU에 |
| DP: 메모리를 더 내림 | ZeRO-Infinity (2021, arXiv:2104.07857) | ZeRO-3 | 1T에 V100 800장 / 모든 model state를 CPU·NVMe로, memory-centric tiling |
| DP: 통신 범위 줄임 | MiCS (2022, arXiv:2205.00119) | ZeRO | 클라우드에서 노드 안 대역폭이 노드 간의 약 24배 / partition group 안에서만 나누고 group 사이는 복제 |
| DP: 통신 범위 줄임 | ZeRO++ (2023, arXiv:2306.10209) | ZeRO-3 | 1 IB에서 28 TFLOPs / 양자화 all-gather, 노드 안 사본, all-to-all 양자화 gradient로 통신 4배 감소 |
| DP: 컴파일러·규모·구조 | SimpleFSDP (2024, arXiv:2411.00284) | FSDP2 | hook prefetch를 torch.compile이 추적 못함 / collective를 그래프 노드로 |
| DP: 컴파일러·규모·구조 | Fault-Tolerant HSDP (2026, arXiv:2602.00277) | HSDP | 10만 GPU에서 18분마다 장애, 유효 시간 44% / replica 단위로 장애 격리 |
| DP: 컴파일러·규모·구조 | veScale-FSDP (2026, arXiv:2602.22437) | FSDP2 | 행 단위 경계가 블록 양자화·Muon과 어긋남 / 블록 크기를 정하는 RaggedShard |
| TP overlap: 분해형 | PyTorch Async TP (2024) | CoCoNet | NCCL send/recv가 SM을 차지 / copy engine으로 SM 없이 다음 chunk prefetch |
| TP overlap: 분해형 | Domino (2024, arXiv:2409.15241) | Megatron TP | TP 통신이 학습 시간의 17~43% / batch·weight를 잘라 all-reduce를 다른 연산 뒤로 |
| TP overlap: 융합형·신호형 | T3 (2024, arXiv:2401.16677) | CoCoNet·Wang | TP 통신이 실행 시간의 약 45% / 하드웨어 tracker가 store를 보고 reduce-scatter 시작 |
| TP overlap: 융합형·신호형 | TileLink (2025, arXiv:2503.20313) | 분해형·융합형 | 융합 커널 작성이 어려움 / tile 중심 primitive로 컴파일러가 생성 |
| TP overlap: 융합형·신호형 | FlashOverlap (2025, arXiv:2504.19519) | 분해형·융합형 | 분해형은 한 차원으로만 쪼갬 / GEMM wave group 완료 신호로 NCCL 호출 |

## 2. 계보 화살표별 연결 판정

연결 rubric은 "뒤 논문의 ①이 앞 논문의 ⑤를 이어받거나, 다른 곳에서 왔으면 출처를 화면에 밝혔는가"입니다. 아래 라벨은 계보도 화살표에 붙일 문구입니다.

| 화살표 | 라벨(앞 논문 ⑤) | 원문 관계 | 판정 |
|---|---|---|---|
| DDP 구현 → ZeRO | rank마다 16Ψ 복제, 1.4B에서 OOM | ZeRO §1·§10.1이 PyTorch DDP를 baseline과 문제로 명시. 논문 출간은 ZeRO(2019-10)가 DDP 논문(2020-06)보다 앞서므로 노드를 "PyTorch DDP(v1.1, 2019 배포)"로 두고, DDP §4.1·§7이 "한 장치에 들어가지 않는 모델"을 남은 한계로 적고 model parallelism·ZeRO로 넘기므로 ⑤ → ① 계승 | PASS |
| ZeRO → FSDP | parameter별 broadcast로 부하 불균등, 프레임워크 내부 수정. stage 3 미구현 | FSDP §1 "motivated by the ZeroRedundancyOptimizer", §6 | PASS |
| FSDP → FSDP2 | FlatParameter가 parameter 경계를 무시 | `docs/fsdp.md` "an FSDP rewrite removing the FlatParameter", [TT] B.1 | PASS |
| Megatron-LM → SP | LayerNorm·dropout activation을 rank마다 복제(10sbh) | SP §2·§4.2.1이 Megatron TP를 출발점으로 명시. Megatron 자신의 ⑤(16B 초과는 PP·노드 간)와는 다른 한계이므로 라벨 출처를 "SP §4.2.2"로 표기 | PASS(출처 표기 조건) |
| SP → 분해형 overlap | SP가 만든 all-gather·reduce-scatter가 GEMM 앞뒤에 드러남 | 인용이 아니라 기능 의존(Megatron `arguments.py`가 tp-comm-overlap에 SP를 강제). Wang 2023은 SP를 잇지 않으므로 Wang 쪽 ①은 "TP 통신 비중"으로 출처 표기 | PASS(출처 표기 조건) |
| 분해형 overlap → Flux | chunk가 작아지면 GEMM이 SM을 못 채우고, TE overlap 효율 평균이 음수 | Flux §1·§5가 TE를 앞 방법과 baseline으로 명시 | PASS |
| SP·TP → GTP | TP는 NVLink 도메인에 묶여 degree 상한 | GTP §1 "as in TP", §2.1 "Re-materializing boundary activations across the t-group is SP" | PASS |
| FSDP·FSDP2 → GTP | parameter all-gather를 unit(block) 앞 단계로 다뤄 첫 GEMM이 전체를 기다림 | GTP §2.1이 ZeRO-3·FSDP를 parameter 재구성의 원류로 인용(계승), FSDP2·Megatron-FSDP는 §3.3 C2·§5.4에서 대조. 라벨에 "대조"를 표기 | PASS |

계보도에서 뺄 화살표는 둘입니다. 조사 파일 2절의 "Mesh-TensorFlow → Megatron-LM"은 Megatron §2.3이 "similar insights"로만 쓰므로 점선 "같은 통찰, 구현 방식 다름"으로 둡니다. "MiCS → HSDP"는 FSDP §6이 MiCS를 대조로만 쓰므로 화살표 없이 같은 갈래 묶음에만 둡니다.

## 3. 통념 장 후보

| 순위 | 논문 | 통념 → 이 논문 | 원문 명시 | 단독 장 판단 |
|---|---|---|---|---|
| 1 | SP | 통념: activation 메모리 압박의 표준 해법은 대부분을 저장하지 않고 다시 계산하는 것 → SP: TP+SP+selective면 530B·1T에서 recompute overhead가 36%에서 2%로, end-to-end +29.7% | 명시. §1 "The standard approach to alleviate this memory pressure is to simply not store most of the activations and recompute them", 초록 "most of this redundant compute is unnecessary" | SP 근거 장(마지막 장)을 통념 장으로 씁니다. 장 수는 늘지 않습니다 |
| 2 | Flux | 통념에 가까운 전제: chunk로 분해하면 통신이 GEMM 뒤에 숨는다 → Flux: GPU에서 TE overlap 효율 평균 −67%(A100 PCIe), −61%(A100 NVLink), 20%(H800) | 부분. "commonly believed" 같은 표지 없이 §2.2 "These methods might work greatly on TPUs, but not on GPUs"로 씁니다 | 단독 장 불필요. Flux 첫 장 ①에 쓰고 제목에 "TPU에서 된 분해가 GPU에서는"을 씁니다 |
| 참고 | GTP | 관행: FSDP는 parameter all-gather를 block 앞 단계로 다룬다 → GEMM 한 입력의 전처리 | 부분. 초록 "FSDP implementations typically treat it as …" | GTP ① 제목에 "관행"으로 씁니다 |
| 참고 | ZeRO | "MP가 가장 유망하다" → 노드 간 40B에서 V100당 5 TFlops | 부분. §1 "MP is perhaps the most promising" | ZeRO ①에 씁니다 |
| 참고 | Async TP(선택) | "계산과 통신은 독립 자원" → 경합으로 소모 자원 비율보다 더 느려짐 | 명시. 포럼 글 "while it's commonly believed …" | 선택 논문이라 단독 장 대상이 아닙니다. 분해형 ⑤의 SM 경합 문구 옆에 한 줄로 둘 수 있습니다 |

## 4. 장 구성안

추천은 A안(38장)입니다. 방법 장은 논문당 2~3장이고, 첫 장에 ①②와 유도, 마지막 장에 ④⑤를 둡니다. 통일 표기(GPU 격자, collective 그림, 메모리 막대, 타임라인)는 2026-12-21 사용자 결정대로 이 deck에서 헬퍼로 정해 B·C가 이어 씁니다.

| 묶음 | 장 | 내용 |
|---|---|---|
| 표지·결론 | 2 | |
| 동기 | 3 | ① param당 16 B(BF16 param·grad + FP32 master·m·v)와 7B 112 GB·70B 1,120 GB 대 H100 80 GB, ZeRO §3의 1.5B GPT-2 24 GB 이상 ② 네 collective(all-gather·reduce-scatter·all-reduce·all-to-all) 4 rank 그림 ③ all-reduce = reduce-scatter + all-gather 유도와 ring rank당 2(p−1)/p·M |
| 계보도·통일 표기 | 2 | 화살표 8개에 2절 라벨, 선택 논문은 갈래 묶음 |
| DDP | 3 | ①②+bucket 유도 / backward 타임라인 그림 / ④⑤(Fig. 6, bucket 최적값, 메모리 한계 출처 ZeRO) |
| ZeRO | 3 | ①②+메모리 식 유도 / GPU 격자·메모리 막대·통신 2Ψ/2Ψ/3Ψ 그림 / ④⑤(C1~C5, stage 3 미구현) |
| FSDP | 3 | ①②+unit peak 메모리 식 / unit 타임라인(prefetch, Hybrid Sharding) / ④⑤(prefetch 18%, FlatParameter 경계) |
| FSDP2 | 2 | ①②+flat 대 per-parameter 그림 / ④⑤(7%·3.5% 조건, 1.5% 원인 단서) |
| Megatron-LM | 3 | ①②+GeLU 유도 / f·g 위치와 layer당 4회 그림 / ④⑤(77%·74%, head ablation, 16B 한계) |
| SP | 3 | ①②+activation 식 유도 / shape 띠 [s/t, h] ↔ [s, h/t] 그림 / 통념 장(Table 4, Fig. 8, ⑤ RS+AG가 AR보다 느림) |
| 분해형 overlap | 2 | ①②+chunk 타임라인 / ④⑤(통제 비교 없음, Wang headline, TE 튜닝 문구) |
| Flux | 3 | ①②(TE 효율 음수) / tile 융합 그림(AG prologue 대기, RS epilogue 쓰기) / ④⑤(연산·end-to-end 조건별) |
| GTP | 3 | ①②+Table 1 유도(X·W 분할과 재구성 선택) / GEMM 단위 발행 타임라인 / ④⑤(C1~C3 ablation, 대조 수치 조건, PP·EP는 B deck으로) |
| 정리 | 5 | 요약표 DP·TP 2장(선택 논문은 "같은 갈래(선택)" 열), 비용 격자, 2026 채택 현황, 한계와 다음 계보(PP·EP는 Parallelism B, CP는 C) |
| 마무리 | 1 | |
| 합계 | 38 | |

다른 안은 둘입니다.

- 최소안(33장): DDP·ZeRO·FSDP·Megatron·SP·Flux·GTP를 2장으로 줄여 ③ 그림 장과 ④⑤ 장을 합칩니다. 유도 장과 그림 장이 같은 화면을 나눠 써서 "비교 값 6개 안팎" 원칙을 넘기 쉽습니다.
- 확장안(40장): A안에 선택 논문 ①② 장 2장(DP 갈래, TP overlap 갈래)을 더합니다. PRINCIPLES는 선택 논문을 이름만 두어도 허용하므로 필수가 아닙니다.

## 5. 정정 후보

조사 파일(`../../research/11-parallelism.md`)은 deck 승인 뒤 같은 커밋에서 고칩니다.

| 위치 | 현재 | 원문 | 근거 |
|---|---|---|---|
| 조사 2절 계보도 | DDP(2020) → ZeRO(2019) | 논문 출간 순서가 거꾸로입니다. ZeRO는 PyTorch DDP 구현을 baseline으로 삼고, DDP 논문이 ZeRO를 인용합니다 | [ZeRO] §10.1, [DDP] §7 |
| 조사 3.1절 1행 | "통신을 backward 뒤에 숨깁니다", "끝난 bucket부터" | backward와 겹칩니다. bucket 순서는 역순으로 미리 고정되고, no_sync도 세 기법 중 하나입니다 | [DDP] §3.2.2~3.2.4 |
| 조사 3.1절 2행 | 단계별로 "메모리를 rank 수만큼 줄이고", "all-reduce를 reduce-scatter + all-gather로 바꿉니다" | N_d배 감소는 stage 3뿐입니다(1·2단계는 최대 4배·8배). 표준 all-reduce가 이미 RS + AG이고, ZeRO의 차이는 all-gather 대상을 updated parameter로 바꾼 것입니다. stage 3는 원문이 구현하지 않았습니다 | [ZeRO] §5.4, §7.1·7.2.1, §1 끝 |
| 조사 3.1절 3행 | Offload·Infinity 서술 | Offload는 gradient·optimizer state·update를 CPU로 내립니다. Infinity는 parameter를 포함한 모든 model state를 CPU·NVMe로 내립니다 | [ZeRO-Offload] §1, [ZeRO-Infinity] §1 |
| 조사 3.1절 5행 | "gradient를 양자화 reduce-scatter" | all-to-all 기반 양자화 gradient 평균으로 대체합니다 | ZeRO++ 초록 |
| 조사 3.1절 6행 | "ZeRO-3를 PyTorch 모듈 래퍼로", "HYBRID_SHARD(HSDP)" | ZeRO에서 동기를 얻었지만 "intrinsically different"라고 씁니다. 원문 용어는 Hybrid Sharding입니다 | [FSDP] §1, §6, §3.2.2 |
| 조사 3.1절 7행 | "`fully_shard` 문서와 docs/fsdp.md가 메모리 7% 절감", "TP·EP와 조합" | `fully_shard` 문서에는 수치가 없습니다. 7%는 Llama-7B·H100 8장·selective AC 조건이고 full AC에서는 약 3.5%입니다. EP는 원문에 없습니다. 참고문헌 [5]의 main 링크는 404이므로 커밋 `f6b9152e` blob으로 바꿉니다 | PR #165, [TT] B.1 |
| 조사 3.1절 10행 | "block 단위 sharding", "Megatron-FSDP를 baseline" | RaggedShard + planning + DBuffer이고, baseline은 ZeRO·FSDP1·FSDP2·Megatron-FSDP 넷입니다 | veScale-FSDP 초록, §6 |
| 조사 3.1절 11행·3.6절 9행 | "parameter와 activation을 모두 나누고", "2T MoE를 13.0 EFLOP/s로 학습", "5D 격자가 GTP 한 축으로 접힘" | linear layer에 한해 둘 중 하나를 되살리는 선택입니다. 13.03 model EFLOP/s는 처리량 측정(Table 4)입니다. PP는 틀 밖, EP는 조합 대상입니다 | [GTP] 초록, §2, §5.3 |
| 조사 3.2절 1행 | Mesh-TensorFlow ID "미확인" | arXiv:1811.02084 제목 일치를 확인했습니다 | arXiv |
| 조사 3.2절 3행 | "블록당 forward all-reduce 2회" | 블록당 forward 1회·backward 1회, layer당 forward 2회·backward 2회입니다 | [MEG] §3 Fig. 4 |
| 조사 3.2절 4행 | "34sbh + 5as²b" 비교 막대 | 병렬 없음 기준 식입니다. 구성별 비교는 Table 2 식을 씁니다. 실행 시간에서 RS + AG가 AR보다 느리다는 단서를 붙입니다 | [SP] Table 2, §6.2 |
| 조사 3.2절 5행 | TE contribution | bulk 방식, SP 필수, 단일 노드 NVLink, 공식 성능 수치 없음을 더합니다 | [TE] |
| 조사 3.2절 8행 | "통신과 GEMM을 tile 단위로 한 커널에 융합" | Ampere에서 reduce-scatter만 epilogue 융합이고(Hopper는 warp specialization pull), all-gather는 대기 로직만 prologue에 넣고 전송은 커널 밖입니다 | [FLUX] §3.2 |
| 조사 3.2절 9·11행 | Domino, FlashOverlap 서술 | Domino 대상은 SP 없는 all-reduce TP입니다. FlashOverlap 신호 단위는 wave group입니다 | 각 원문 |
| 옛 brief·deck | "Flux … 학습에서 Megatron-LM보다 최대 1.24배" | A100 PCIe 128장 조건입니다. A100 NVLink 1.05배, H800 1.10배입니다 | [FLUX] §5.2 |
| 옛 deck | "GTP … Megatron-FSDP보다 1.05~1.55배" | 1,024 GPU 범위이고, GTP만 expert를 EP 밖으로 나눈 조건입니다 | [GTP] §5.4.1 |
| 새 deck 주의 | Megatron weak scaling 수치 | 77%는 8장 MP만, 512장은 74%(초록 76%)입니다. 조건을 붙여 구분합니다 | [MEG] §5.1 Fig. 5 |
