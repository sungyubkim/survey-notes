# Parallelism C deck 논문 서사 표 (2026-12-23)

이 파일은 Parallelism C(CP·통합·자동화) deck을 만들기 전에 사용자가 확인할 서사 표와 장 구성안입니다. 기준은 `../PRINCIPLES.md`의 "## 논문 서사" 절이고, 다섯 박자는 ①문제 ②핵심 통찰 ③방법 ④근거 ⑤남은 한계입니다. 형식은 `../11a-parallelism-dp-tp/narrative.md`와 `../11b-parallelism-pp-ep/narrative.md`를 따릅니다. 조사 파일 `../../research/11-parallelism.md`의 2절(CP·통합 부분), 3.4·3.6절, 4절, 6절에서 원문과 어긋난 문구는 5절에 정정 후보로 모았습니다.

결론부터 적습니다.

- 핵심 대상은 9개입니다. CP 갈래는 Ring Self-Attention, DeepSpeed-Ulysses, Ring Attention, USP, WLB-LLM(가변 길이 부하 균형 대표), KCP(Kimi K3)이고, CP와 조립이 만나는 자리에 Llama 3 4D(all-gather CP 포함)가 있으며, 조립 갈래는 TorchTitan과 MoE Parallel Folding(Megatron-Core 5D)입니다. 9개 모두 원문에서 ①②④⑤를 채울 수 있습니다. ④에 통제 비교가 없는 대상은 Llama 3 4D와 KCP 둘이고, KCP는 원문에 측정 수치 자체가 없어 "통제 비교 없음, 근거는 Eq. 17과 통신량 서술"로 둡니다. ⑤가 원문 한계 절이 아니라 후속 논문에서 나온 대상은 Ring Self-Attention, Ring Attention, Llama 3 4D, WLB-LLM 넷입니다.
- deck 질문은 조사 파일 5절대로 "긴 문맥과 다차원 조립"입니다. attention은 모든 token 쌍을 계산하므로 sequence를 나누면 K·V를 어떤 collective로 모을지(ring P2P, all-to-all, all-gather, 고정 크기 state)를 골라야 하고, 그 선택이 head 수·network 계층·mask 모양·attention 종류에 따라 갈립니다. 조립 갈래는 이렇게 고른 CP를 TP·PP·DP·EP와 같은 GPU 격자에 어떤 순서로 접을지를 다룹니다.
- 계보도 화살표는 11개를 둡니다. 연결 판정 대상은 8개이고, 3개(부품 1, 채택 1, 평가 대상 점선 1)는 판정에서 뺍니다. 주의할 화살표는 넷입니다. Ulysses(2023-09-25)가 Ring Attention(2023-10-03)보다 먼저 나왔으므로 둘은 Ring Self-Attention에서 나란히 갈라지고 Ulysses → Ring Attention 화살표는 두지 않습니다. Ulysses → USP의 라벨(SP 차수 ≤ head 수)은 Ulysses가 아니라 USP §3이 세운 한계라 출처 표기 조건부입니다. Llama 3 → WLB-LLM은 WLB-LLM이 Llama 3의 2×CP chunk 배치를 직접 인용하지만 불균형 측정은 WLB-LLM 자신의 것이라 출처 표기 조건부입니다. 조사 파일 2절의 "Llama 3 4D → TorchTitan → Megatron 5D" 사슬은 원문 인용이 없어 TorchTitan 쪽은 점선, Folding 쪽은 Megatron-Core 5D(B deck 참조)에서 출발하게 고칩니다.
- 통념 장 1순위는 USP입니다. 원문이 "SP-Ulysses and SP-Ring are currently considered alternative strategies for SP, with the choice of one precluding the other"라고 통념을 세우고, 같은 Llama3-8B·같은 2노드에서 Ulysses 4 × Ring 4가 Ring 16보다 13%(64K)·12%(80K) 빠름을 보입니다. 2순위 Llama 3는 ring overlap 관행을 거슬러 all-gather를 critical path에 드러내지만 통제 비교가 없어 근거 장 제목에만 반영하기를 권합니다.
- 장 구성은 36장인 A안을 추천합니다. 대안은 최소안 31장과, Alpa를 핵심으로 올려 자동화 갈래를 세우는 확장안 38장입니다(4절).
- 정정 후보는 18건입니다(5절).

## 0. 근거 약어

원문은 arXiv PDF 전문(PyMuPDF로 텍스트 추출)과 arXiv API 초록으로 2026-12-23에 읽었습니다. fetch 요약에 기댄 칸은 없습니다. 절·표·그림 번호는 원문 번호이고, 날짜는 arXiv v1 제출일입니다.

| 약어 | 원문 |
|---|---|
| [RSA] | Sequence Parallelism: Long Sequence Training from System Perspective(Ring Self-Attention), arXiv:2105.13120 v3(v1 2021-05-26). vault `Infrastructure/Parallelism/Sequence-Parallelism/Ring-Self-Attention.md` |
| [ULY] | DeepSpeed Ulysses, arXiv:2309.14509 v2(v1 2023-09-25). vault `Infrastructure/Parallelism/Sequence-Parallelism/DeepSpeed-Ulysses.md` |
| [RING] | Ring Attention with Blockwise Transformers for Near-Infinite Context, arXiv:2310.01889 v4(v1 2023-10-03). vault `Infrastructure/Parallelism/Sequence-Parallelism/RingAttention-with-Blockwise-Transformers-for-Near-Infinite-Context.md` |
| [STR] | Striped Attention, arXiv:2311.09431 v1(2023-11-15) |
| [USP] | USP: A Unified Sequence Parallelism Approach for Long Context Generative AI, arXiv:2405.07719 v5(v1 2024-05-13) |
| [L3] | The Llama 3 Herd of Models, arXiv:2407.21783 v3(v1 2024-07-31) §3.3.2, Table 3·4. vault `Models/Meta/Llama-3.md` |
| [WLB] | WLB-LLM: Workload-Balanced 4D Parallelism for LLM Training, arXiv:2503.17924 v1(2025-03-23) |
| [DCP] | DCP: Dynamic Context Parallelism, arXiv:2510.10620 v1(2025-10-12, SOSP'25) |
| [K3] | Kimi K3 Technical Report, arXiv:2607.24653(v1 2026-07-27) §2.1, §5.1.2, §5.2. vault `Models/Moonshot/Kimi-K3-Open-Frontier-Intelligence.md` |
| [TT] | TorchTitan, arXiv:2410.06511 v3(v1 2024-10-09) §2.1.5, §3, 부록 B.5·B.9. vault `Infrastructure/Parallelism/Hybrid/TorchTitan.md` |
| [FOLD] | MoE Parallel Folding, arXiv:2504.14960 v3(v1 2025-04-21, v3 2026-03-02) |
| [ALPA] | Alpa, arXiv:2201.12023 v3(v1 2022-01-28) |
| [GSPMD] | GSPMD, arXiv:2105.04663 v2(초록·§1만 사용) |
| 앞 deck 참조 | [SP] arXiv:2205.05198(A deck), [GTP] arXiv:2611.32057(A deck), [PTDP] arXiv:2104.04473(B deck), [MCM] arXiv:2603.07685(B deck). 이 deck에서는 연결에만 씁니다 |
| 선택 논문 | Blockwise Parallel Transformer 2305.19370(PDF), LoongTrain 2406.18485(PDF 초록), Meta CP inference 2411.01783(PDF 초록·§1), DistFlashAttn 2310.03294, FPDT 2408.16978, ALST 2506.13996, Untied Ulysses 2602.21196, FlexSP 2412.01523, LASP 2404.02882, LASP-2 2502.07563, MIP planner 2503.09357, heterogeneous auto-parallel 2506.02787(이상 arXiv API 초록) |

## 1. 서사 표

④는 통제 비교를 먼저 적고, 없으면 "통제 비교 없음"과 headline·조건을 적습니다. "미확인"은 원문에서 확인하지 못한 항목입니다.

### 핵심 대상 선정 근거

조사 파일에서 "필수"인 CP 7편(부하 균형 대표 포함)과 통합 6편을 후보로 두고 B deck과 같은 세 기준으로 나눴습니다. 첫째, deck 질문("긴 문맥과 다차원 조립")에 직접 답하는가. 둘째, 계보도에서 앞뒤 노드와 원문 근거로 이어지는가. 셋째, 논문당 2~3장 안에 다섯 박자가 들어가는가. A·B deck이 다룬 GTP·Megatron-Core MoE 보고서·PTD-P는 다시 핵심으로 쓰지 않습니다.

| 후보(조사 판정) | 처리 | 근거 |
|---|---|---|
| Ring Self-Attention(필수) | 핵심 | sequence를 GPU에 나누는 갈래의 원조이고, Ulysses와 Ring Attention 원문이 모두 이 방법의 통신 한계를 출발점으로 인용합니다([ULY] §2.2, [RING] §1·§6) |
| DeepSpeed-Ulysses(필수) | 핵심 | all-to-all(sequence ↔ head 전치) 갈래의 원조입니다. A deck의 Megatron SP를 직접 비교 대상으로 둡니다 |
| Ring Attention(필수) | 핵심 | blockwise 계산 + online softmax 재조정으로 ring 통신을 계산 뒤에 숨기는 P2P 갈래의 기준입니다. Blockwise Parallel Transformer는 Ring Attention의 부품으로만 둡니다 |
| USP(필수) | 핵심 | 두 갈래를 2D mesh로 합치고, Ulysses·Ring 각각의 한계를 원문이 명시합니다. 통념 장 1순위입니다 |
| Llama 3 CP(필수), Llama 3 4D(통합 필수) | 핵심 한 노드 "Llama 3 4D" | all-gather CP와 [TP, CP, PP, DP] 배치 순서가 같은 절([L3] §3.3.2)에 있어 B deck의 DualPipe처럼 CP 갈래와 조립 갈래가 만나는 자리에 둡니다 |
| 가변 길이 부하 균형군(대표 1편 필수 권고) | WLB-LLM을 핵심, 나머지 선택 | 조사 파일은 DCP 또는 WLB-LLM을 권했습니다. WLB-LLM은 Llama 3의 2×CP chunk 배치를 직접 인용해 출발하고([WLB] §3.1 "[6]"), PP·CP 최적화를 나눠 켠 ablation(Fig. 13)이 있습니다. DCP는 WLB-LLM을 관련 연구로 인용하는 후속이므로 선택 묶음에 둡니다 |
| KCP(필수, linear·hybrid attention 대표) | 핵심 | softmax CP의 K·V 교환을 고정 크기 state 교환으로 바꾸는 유일한 갈래 대표이고, Linear Attention / SSM deck(`../03-linear-attention-ssm/`)과 이어집니다. 측정 수치가 없어 ④는 분석 근거로만 씁니다 |
| TorchTitan(필수) | 핵심 | 4D를 DTensor/DeviceMesh 한 추상으로 조립하는 PyTorch 기본 스택이고, CP를 Ring Attention + causal 부하 균형으로 채택합니다([TT] B.5) |
| MoE Parallel Folding(B deck 선택, 조사 3.5절 필수) | 핵심 "Megatron-Core 5D" | B deck은 EP 통신 경로 갈래에서 한 줄로만 다뤘습니다. C deck 질문(조립)의 답이 attention mapping(TP×CP×DP×PP)과 MoE mapping(ETP×EP×EDP×PP)을 따로 접는 이 방법이고, CP×EP 그룹이 NVLink를 넘을 때의 ablation(Fig. 6)이 CP 갈래와 조립 갈래를 잇습니다 |
| Megatron PTD-P(필수), GTP(필수) | 앞 deck 참조 | PTD-P는 B deck, GTP는 A deck의 핵심입니다. Folding의 출발점(Megatron-Core 5D)과 동기 장의 출발점으로만 씁니다 |
| Alpa(필수) | 선택(확장안에서 핵심) | 자동화 갈래의 원조이지만 2026 프런티어 학습 채택 근거가 없고, 핵심 노드(Llama 3 4D, TorchTitan, Folding) 원문이 Alpa를 출발점으로 인용하지 않습니다 |
| Ultrascale Playbook(필수) | 제외 | 종합 교재라 다섯 박자 대상이 아닙니다. 그림 문법 참고로만 씁니다 |
| Striped Attention, DistFlashAttn, LoongTrain, Meta CP inference, FPDT·ALST, Untied Ulysses, FlexSP, DCP, LASP·LASP-2, GSPMD, MIP planner(선택) | 선택 | ①② 한 줄로 갈래 묶음에 둡니다 |
| MegaScale, nnScaler, MagiAttention, ChunkFlow, Skrull, MTraining, DSV, FCP, FlashCP, SparseBalance(선택·4절) | 제외 | 원문을 읽지 않아 ①②를 쓸 수 없습니다(6절) |

### Ring Self-Attention (Li 2021, arXiv:2105.13120)

| 박자 | 내용 | 근거 |
|---|---|---|
| ① | 기존 시스템은 sequence 하나를 GPU 한 장에 다 올려야 해 입력 길이가 그 GPU 메모리에 묶입니다. TP는 head 축, PP는 깊이 축을 나누지만 head 수·층 수는 sequence 길이보다 훨씬 작아(12 대 512) 확장에 한계가 있고, Megatron에서 BERT Base의 TP는 최대 12입니다 | §1 "Existing system requires us to hold the whole sequence in one GPU, which limits the length of input sequence", "the attention-head and depth are much smaller than sequence length (e.g., 12 vs 512)", §4.2 "tensor parallelism size is a maximum of 12 for the BERT Base model in Megatron" |
| ② | sequence를 N조각으로 나눠 GPU마다 자기 조각의 Q·K·V만 두고 K와 V를 ring으로 한 칸씩 돌리면, 각 GPU는 자기 sub-sequence의 embedding만 보관하면서 전체 attention을 계산합니다 | §1 "circulates key and value embeddings across GPUs in a ring manner", "each device is just required to keep the attention embeddings corresponding to its own sub-sequence" |
| ③ | 두 단계 ring입니다. 1단계는 K를 N−1번 돌려 score S^n ∈ R^{L/N×L}을 모으고, 2단계는 V를 돌려 O^n = Σ_i S^n_i V_i를 만듭니다. 통신량은 forward 2(N−1)·B·Z·(L/N)·A, backward 6(N−1)·B·Z·(L/N)·A로 합 8(N−1)·B·Z·(L/N)·A이고 Megatron TP와 같습니다. MLP에는 통신이 없고, PP stage 사이에서 split·all-gather를 하나 덜 합니다 | §3.1 Fig. 2·Eq. 4, §3.2.2 "sequence parallelism has the same communication overhead compared to tensor parallelism in Megatron-LM" |
| ④ | 통제 비교(BERT Base, P100 16 GB, Megatron TP 대비, batch 64): 같은 16 GPU에서 최대 sequence 길이 1.4배, 64 GPU에서 약 3배입니다. weak scaling(PP 8)에서 global batch 512는 TP가 OOM이고 RSA는 8,491 MB입니다. 최대 batch 13.7배는 RSA 64 GPU 대 Megatron 12 GPU(TP 상한) 비교라 GPU 수가 다릅니다. Linformer를 쓰면 32 GPU에서 114K token입니다 | §4.3 "When using the same 16 GPUs, our sequence parallelism still can achieve 1.4× larger sequence length than tensor parallelism", Fig. 5a, Table 4, §4.2 Fig. 3a, Fig. 5b |
| ⑤ | 원문에 한계 절은 없습니다. score S^n(L/N × L)을 그대로 만들어 attention 메모리에 B·Z·L²/N 항이 남고, bidirectional attention만 다룹니다. Ring Attention은 이 방법이 통신을 계산과 겹치지 못한다고 지적하고, Ulysses는 통신량이 메시지 크기 M에 선형이며 특정 attention 전용이라고 지적합니다 | §3.1 Eq. 4, Table 2 "BZL²/N", §3.1 "we only consider bidirectional self-attention here", [RING] §1 "it incurs non-overlapped communication overheads similar to sequence parallelism", [ULY] §2.2 "resulting in communication complexity linear in message size, M", "ColAI-SP requires a different (specific) kind of attention" |

### DeepSpeed-Ulysses (Jacobs 2023, arXiv:2309.14509)

Ulysses v1(2023-09-25)은 Ring Attention v1(2023-10-03)보다 먼저이고, 비교 대상은 Ring Self-Attention(원문 표기 ColAI-SP)과 Megatron SP(A deck)입니다.

| 박자 | 내용 | 근거 |
|---|---|---|
| ① | DP·TP·PP는 sequence 축을 나누지 못하고, 기존 SP는 메모리·통신이 비효율입니다. ColAI-SP(Ring Self-Attention)는 통신량이 메시지 크기 M에 선형이고 특정 attention에만 맞으며, Megatron SP는 all-gather·reduce-scatter 각 2번이 P와 관계없이 링크당 4Nh로 남습니다. 출처는 Ring Self-Attention의 통신 한계와 A deck의 Megatron SP입니다 | §1 "existing sequence parallelism approaches are not effective because of memory-communication inefficiencies", §2.2 Table 1, §3.2 "Megatron-LM sequence parallelism incurs a communication volume per link of 4Nh which is P times larger" |
| ② | attention 직전에 all-to-all 한 번으로 sequence 분할을 head 분할로 바꾸면 GPU마다 일부 head의 전체 sequence를 갖게 되어 attention을 그대로(어떤 kernel이든) 계산할 수 있고, all-to-all의 링크당 통신량은 M/P라 sequence 길이와 GPU 수를 함께 늘리면 일정합니다 | §1 "each GPU receives the full sequence but only for a non-overlapping subset of the attention heads", §3.2 "Note that this communication volume is constant when both N and P are increased proportionally" |
| ③ | [N/P, h]인 Q·K·V를 all-to-all로 [N, h/P]로 바꾸고 head별 attention, 출력을 다시 all-to-all로 [N/P, h]로 되돌립니다. 링크당 통신량은 QKV 3Nh/P + 출력 Nh/P = 4Nh/P(Megatron SP는 4Nh)입니다. model state는 ZeRO-3를 DP·SP 그룹 합집합에 걸어 나눕니다 | §3.1 Fig. 2, §3.2, §3.3 |
| ④ | 앞 방법 대비 비교(GPT 7B·32 GPU, 30B·64 GPU, A100, Megatron SP 대비. 양쪽 모두 가장 좋은 SP 차수·micro-batch를 골랐고 Ulysses는 ZeRO-3를 함께 씀): dense attention에서 같은 길이면 항상 더 빠르고 더 긴 sequence를 돌립니다. 초록 headline은 "2.5x faster with 4x longer sequence length"이고, sparse attention에서 처리량 2배 이상·길이 4배입니다. 131K 고정·GPT 7B에서 64 → 256 GPU로 늘리면 GPU당 165.5 → 136.1 TFLOPs입니다. 그림의 개별 값은 미확인입니다 | 초록, §4.2 Fig. 4·5 "we chose the sequence parallelism degree and micro-batch size that produced the best performance", §4.3, §4.4 Table 2 |
| ⑤ | GPU를 늘리면 통신 때문에 GPU당 처리량이 조금씩 떨어지고, sparse attention은 local kernel이 병목입니다. all-to-all은 계산과 겹치지 않습니다. 후속 논문은 SP 차수가 head 수를 넘을 수 없어 GQA(Llama3-8B KV head 8)·MQA에서 막히고 TP와 head 축이 충돌한다고 지적합니다 | §4.4 "Communication overhead can be attributed to slight decrease in throughput", §4.3 "bottlenecked by the local sparse attention implementation", [USP] §3 "cannot exceed the number of attention heads", "SP-Ulysses, and TP are in conflict", [RING] §6 "restricted by the number of attention heads and requires gathering the full sequence on each device" |

### Ring Attention (Liu 2023, arXiv:2310.01889)

| 박자 | 내용 | 근거 |
|---|---|---|
| ① | blockwise 계산(memory-efficient attention, BPT)으로 attention 행렬은 없앴지만 layer마다 출력을 저장해야 해, hidden 1024짜리 작은 모델도 batch 1에 1억 token이면 1000 GB가 넘습니다. 앞선 ring 방식(Ring Self-Attention)은 통신을 계산과 겹치지 못해 긴 문맥에 쓸 수 없습니다 | §1 "Despite the reduced memory, a significant challenge still arises from storing the output of each layer", "processing 100 million tokens requires over 1000GB of memory for a modest model with a hidden size of 1024", "it incurs non-overlapped communication overheads similar to sequence parallelism" |
| ② | query block과 K·V block들 사이의 attention은 block 통계(최댓값·합)만 맞게 재조정하면 어떤 순서로 계산해도 같으므로, 각 GPU가 자기 query block을 두고 K·V block을 ring으로 돌리면서 받는 동안 지금 block을 계산하면 통신이 계산 뒤에 숨습니다 | §3 "the self-attention between a query block and a group of key-value blocks can be computed in any order, as long as the statistics of each block are combined correctly for rescaling", §1 "As long as block computations take longer than block transfers, overlapping these processes results in no added overhead" |
| ③ | GPU당 FLOPS F, 링크 대역폭 B, block 크기 c, hidden d이면 block 계산 4dc² FLOPs, K·V 전송 4cd bytes이므로 겹침 조건은 4dc²/F ≥ 4cd/B, 곧 c ≥ F/B입니다. GPU당 보관은 query·K·V·받는 K·V·출력 6 block으로 6bch bytes이고 s와 무관합니다. GPU당 최소 sequence는 6c로 A100 NVLink 6.2K, A100 InfiniBand 149.5K, TPU v4 6.2K입니다. 구현은 jax.lax.ppermute입니다 | §3 "the block size needs to be larger than the ratio of FLOPs over bandwidth", "a total of six blocks are required, which translates to 6bch bytes of memory", Table 1·2, Algorithm 1 |
| ④ | 통제 비교(같은 모델·같은 하드웨어·같은 batch 내 token 수, FSDP, full gradient checkpointing, BPT 대비 최대 문맥): 8 A100 NVLink 7B에서 32K → 256K(8배), 32 A100 InfiniBand 7B에서 128K → 4,096K(32배), TPU v4-1024 3B에서 32K → 16,384K(512배)로 장치 수에 비례해 늘어납니다. MFU 비교(Table 4)의 값은 그림이라 미확인입니다 | §5.1 Table 3 "with 32 A100 GPUs, we achieve over 1 million tokens in context size for 7B model, a 32 times improvement over previous best", §5.2 |
| ⑤ | 원문에 한계 절은 없습니다. block이 F/B 이상이어야 해 InfiniBand에서는 GPU당 149.5K token이 필요합니다. 후속 논문은 causal mask에서 일부 GPU의 block이 통째로 가려져 mask 없는 경우와 같은 속도로 돈다고(Striped), block을 잘게 나눠 attention kernel 효율이 떨어지고 causal 부하 불균형을 다루지 않는다고(USP) 지적합니다 | Table 2, [STR] §1 "RingAttention will run as fast as a workload with no attention masking, despite in principle needing to compute only half the operations", [USP] §1 "the computational efficiency of Ring-Attention degrading due to the subdivision of matrix multiplications", §3 "the DS-Ring has a load-unbalancing issue" |

### USP (Fang 2024, arXiv:2405.07719)

| 박자 | 내용 | 근거 |
|---|---|---|
| ① | Ulysses와 Ring은 하나를 고르면 다른 하나를 버리는 대안으로 여겨졌습니다(Megatron-DeepSpeed는 Ulysses, Megatron-LM은 Ring). Ulysses는 SP 차수가 head 수(GQA면 KV head 수)를 넘을 수 없어 Llama3-8B에서 최대 8이고 TP와 head 축이 충돌합니다. Ring은 행렬곱을 잘게 쪼개 계산 효율이 떨어지고 causal 부하 불균형이 있습니다 | §3 "SP-Ulysses and SP-Ring are currently considered alternative strategies for SP, with the choice of one precluding the other", "cannot exceed the number of attention heads", "SP-Ring is inefficient in computation and communication" |
| ② | 두 방법은 모두 sequence 축을 나누므로 SP 그룹을 2D mesh로 보고 행은 Ulysses(all-to-all), 열은 Ring(P2P)으로 돌리면, head 수 제약을 풀고 all-to-all은 빠른 링크에, P2P는 느린 링크에 둘 수 있습니다 | §3 "they can work together as a unified SP approach", "SP-Ring operates across each column of the mesh, while SP-Ulysses runs across each row", Fig. 4 |
| ③ | SP 차수 = Ulysses 차수 × Ring 차수. Ulysses 그룹 안 AllToAll4D로 [L/N, hc] → [L, hc/N_u], Ring 그룹에서 부하 균형 Ring Attention, 다시 AllToAll4D. causal 균형은 sequence를 2×ring 차수 chunk로 나눠 rank r에 chunk r과 2·rd − r − 1을 주는 배치이고(균등 분할이면 4 GPU에서 GPU3 부하가 GPU0의 약 7배), RoPE도 같은 순서로 바꿉니다. 4D 배치 권고는 안쪽부터 TP, SP-Ulysses, SP-Ring, ZeRO-DP, PP입니다 | §3 Algorithm 1·2, Fig. 3 "on 4 GPUs the computation load of GPU3 is nearly 7 times that of GPU0", §4 Tip 7 |
| ④ | 통제 비교(같은 모델·같은 하드웨어에서 Ulysses·Ring 차수만 바꿈): Llama3-8B, A800 8장 × 2노드(NVLink + RDMA), TP 없음, batch 1에서 Ulysses 4 × Ring 4가 64K 137.48, 80K 148.90 TFLOPS/GPU로 Ring 16(121.83, 132.86)보다 13%, 12% 빠릅니다. 단일 A100 NVLink 노드(attention forward만)에서는 Ulysses 8이 가장 빠르고, L20 PCIe 노드에서는 Ulysses 2 × Ring 4가 가장 빠릅니다 | §5.4 Table 6 "the unified SP outperforms the SP-Ring by 13% and 12%, respectively", §5.1 Table 3·4 |
| ⑤ | SP는 TP-sp(Megatron SP)보다 메모리 효율이 낮아, TP-sp를 SP로 바꿔도 학습 가능한 sequence 길이가 늘지 않고 120K에서는 SP만 쓰면 OOM입니다. batch를 나눌 수 있으면 DP가 SP보다 낫습니다. 실험은 2노드뿐이라 대규모 이점은 아직 보이지 못했고, ZeRO-3·MoE와의 결합은 future work입니다 | §4 Tip 5 "We suggest switching TP-sp to SP cannot increase the sequence length in training", Tip 2 "We suggest prioritizing the use of DP over SP if possible", §5.4 Table 6, Future Work "Our experimental results on two nodes have not yet demonstrated this advantage of SP" |

### Llama 3 4D (Meta 2024, arXiv:2407.21783 §3.3.2)

CP 갈래(all-gather CP)와 조립 갈래([TP, CP, PP, DP] 순서)가 같은 절에 있으므로 한 노드로 둡니다. Llama 3는 Ring Attention(Liu et al., 2023a)을 인용하고 USP는 인용하지 않습니다.

| 박자 | 내용 | 근거 |
|---|---|---|
| ① | 405B를 H100 80 GB 16K장에서 학습하려면 GPU마다 parameter·optimizer state·gradient·activation이 HBM에 들어가야 하고, 문맥을 128K까지 늘리면 activation이 sequence 길이에 비례해 커집니다. 기존 CP 구현은 ring 구조로 통신과 계산을 겹치지만 document mask 같은 다른 mask를 지원하기 어렵습니다. 출처는 Ring Attention의 ⑤가 아니라 Llama 3 자신의 서술입니다 | §3.3.2 "fit in its HBM", "enable training on extremely long sequences up to 128K in length", "Different from existing CP implementations that overlap communication and computation in a ring-like structure (Liu et al., 2023a)", "it is easier and more flexible to support different types of attention masks in all-gather based CP attention, such as the document mask" |
| ② | GQA로 K·V가 Q보다 훨씬 작고 attention 계산은 O(S²), all-gather는 O(S)이므로, K·V를 all-gather해 critical path에 드러내도 무시할 만하고 mask를 자유롭게 쓸 수 있습니다. 병렬 축은 대역폭 요구가 큰 것부터 안쪽(서버 안)에 둡니다 | §3.3.2 "the communicated K and V tensors are much smaller than Q tensor due to the use of GQA", "making the all-gather overhead negligible", "The innermost parallelism requires the highest network bandwidth and lowest latency" |
| ③ | GPU를 [TP, CP, PP, DP] 순서로 묶습니다(DP는 FSDP, forward 뒤 model shard를 다시 나누지 않음). CP는 sequence를 2×CP chunk로 나눠 rank i에 chunk i와 2×CP − 1 − i를 주고, K·V all-gather 뒤 local Q로 attention을 계산합니다. 405B(h = 16,384, head 128, KV head 8)에서 K + V는 token당 2 × 8 × 128 = 2,048로 Q 16,384의 1/8입니다(직접 계산). PP는 연속 micro-batch 수 N을 조절 가능하게 바꾸고 첫·끝 stage에서 layer를 하나씩 빼며 interleaved schedule(bubble (PP−1)/(V·M))을 씁니다 | §3.3.2 Fig. 5·6, "we partition the input sequence into 2 × CP chunks so each CP rank receives two chunks for better load balancing", Table 3 |
| ④ | 통제 비교 없음(all-gather CP와 ring CP를 같은 조건에서 비교한 측정이 없음). headline(405B 사전학습, H100): 8,192 GPU(TP 8, PP 16, DP 64, 8K)에서 BF16 MFU 43%, 16,384 GPU(TP 8, PP 16, DP 128, 8K) 41%, 16,384 GPU(TP 8, CP 16, PP 16, DP 8, 131,072 token) 38%입니다 | §3.3.2 Table 4 |
| ⑤ | all-gather 지연은 critical path에 그대로 남고, 최소 통신으로 메모리 넘침 없는 병렬 설정을 찾기가 어려워 메모리 추정기와 성능 예측 도구를 따로 만들었습니다. 후속 WLB-LLM은 여러 문서를 이어 붙인(packed) sequence에서 2×CP chunk 배치가 CP rank 사이 불균형을 낳는다고 측정합니다 | §3.3.2 "Although the all-gather communication latency is exposed in the critical path", "Identifying the optimal parallelism configuration with minimal communication overhead while avoiding GPU memory overflow is challenging.", [WLB] §3.1 "This sharding strategy works well when the sequence only has a single document." |

### WLB-LLM (Wang 2025, arXiv:2503.17924)

| 박자 | 내용 | 근거 |
|---|---|---|
| ① | Meta 내부 8K GPU·128K 문맥 학습에서 가장 느린 GPU의 계산 시간이 다른 GPU의 1.44배입니다. 원인은 document mask 때문에 긴 문서의 꼬리 token일수록 attention 계산이 많은데, PP 단계는 같은 길이로 문서를 묶고(packing) CP 단계는 sequence를 2×CP chunk로 같은 token 수만큼 나누기 때문입니다. 출처는 Llama 3의 2×CP chunk 배치를 직접 인용한 WLB-LLM 자신의 측정입니다 | §1 Fig. 1 "The slowest GPU experiences a computation latency that is 1.44× longer than the others", §3.1 Fig. 4 "The i-th CP worker is assigned the i-th and (2 ×CP_size −1 −i)-th chunks to achieve better load balancing [6]" |
| ② | GPU마다 token 수가 아니라 계산·통신량이 같아지게 입력을 묶고 나누면 불균형이 사라지며, 불균형은 소수의 매우 긴 문서가 만들므로 그 문서의 실행 순서만 미루면 data 무작위성을 거의 해치지 않습니다 | §1 "each GPU aims to get input tokens that have an equal amount of total computation and communication workload", "we propose to only adjust the execution order of extremely long documents" |
| ③ | PP 단계는 길이 고정 없이 계산량을 맞추는 가변 길이 packing과 outlier 문서 지연 queue입니다. CP 단계는 문서마다 2×CP chunk로 나눠 대칭 쌍을 주는 per-document sharding(나머지 token은 round-robin으로 padding 없이)이고, 짧은 문서는 FlashAttention tile(128) 낭비와 TMA multicast 손실로 kernel 효율이 떨어지므로 per-sequence와 per-document 중 예측 지연이 작은 쪽을 micro-batch마다 고릅니다 | §4, §5.1 Fig. 9 "divide each document into 2×CP_size document chunks", §5.2 Fig. 10, §5.3 Fig. 11 |
| ④ | 통제 비교(7B, 128K, H100 32노드, 같은 Plain-4D 위에 하나씩 켬): per-document CP 1.02배, 적응 선택 1.05배, PP 가변 길이 + 지연 1.28배, 모두 1.33배입니다. 550M~70B·64K/128K 평균은 Plain-4D 대비 1.23배, Fixed-4D 대비 1.19배이고, 7B에서 문맥 32K → 160K로 1.03 → 1.40배입니다. packing 불균형 정도는 1.44 → 1.05입니다 | §6.3 Fig. 13, §6.2 Fig. 12, Fig. 14, Table 2 |
| ⑤ | CP 단계의 이득은 kernel 효율과 분할 균형의 trade-off 때문에 작고(1.02~1.05배), 큰 모델일수록 통신 비중이 커져 이득이 줄어듭니다. CP 차수와 배치는 여전히 고정이고, 후속 DCP는 기존 CP가 정적 설정이라 짧은 sequence에 불필요한 통신을 낸다고 지적합니다 | §6.3 "The speedup is limited due to the trade-off between the kernel efficiency and the sharding balance.", §6.2 "WLB-LLM achieves slightly lower speedup on larger models", [DCP] 초록 "existing context parallel methods rely on static parallelization configurations", 관련 연구 절 |

### KCP: KDA Context Parallelism (Kimi Team 2026, arXiv:2607.24653 §5.1.2)

Kimi K3는 KDA 3층 + Gated MLA 1층(3:1) hybrid입니다. KCP는 KDA 층의 CP이고, MLA 층의 CP 방식은 §5.2가 Ulysses를 인용할 뿐 세부가 없어 미확인입니다.

| 박자 | 내용 | 근거 |
|---|---|---|
| ① | softmax attention의 CP는 sequence 길이에 비례해 커지는 K·V block을 rank끼리 주고받아야 합니다. linear attention은 고정 크기 state만 넘기면 되지만, 기존 linear CP(LASP 계열)는 rank마다 S = 0에서 만든 local state를 더하는 방식이라, 들어온 state에 token별 행렬 M_t를 곱하는 KDA의 delta rule에는 맞지 않습니다. 출처는 Ring Attention([73])과 LASP·LASP-2([116, 115])입니다 | §5.1.2 "Softmax attention requires ranks to exchange key–value blocks whose size grows with the sequence length [73]", "This direct summation, however, is insufficient for KDA." |
| ② | segment 하나의 효과는 들어오는 state에 곱해지는 누적 transition과 0에서 시작한 local state 둘로 나뉘고 이 둘은 local token만으로 계산되며 결합 법칙을 따르므로, rank 사이 state는 prefix scan으로 정확히 복원됩니다 | §5.1.2 "decomposes the effect of each segment into two locally computable quantities, a cumulative transition acting on the incoming state and a state generated locally from zero", "the incoming state of each rank can be recovered by a prefix scan" |
| ③ | KDA 갱신 S_t = M_t S_{t−1} + β_t k_t v_tᵀ, M_t = (I − β_t k_t k_tᵀ)Diag(α_t)에서 S^t_[i+1] = S̃^t_[i+1] + M^{t←1}_[i+1] S^{T_i}_[i](Eq. 17). rank마다 M^{T_i←1}_[i](d_k × d_k)와 S̃^{T_i}_[i](d_k × d_v)를 계산해 all-gather 한 번으로 나누고, rank i+1은 같은 문서의 앞 fragment를 순서대로 S ← M S + S̃로 적용해 들어오는 state를 만듭니다. DeltaNet CP(Wang 2025) 위에 만들었고 FLA PR #691로 공개했습니다 | §5.1.2 Eq. 17, 각주 2 "The construction builds on DeltaNet context parallelism [144]", §2.1.1 Eq. 1 |
| ④ | 통제 비교 없음. 원문에 KCP의 측정 수치가 없고, 근거는 Eq. 17의 정확한 분해와 "고정 크기 all-gather 한 번, 계산은 선형으로 확장"이라는 서술입니다. Kimi K3의 학습 문맥 길이는 1M(K2는 128K)이고, 사전학습은 PP(VP)·EP·ZeRO-1·Pipeline ZeRO-2와 함께 CP를 씁니다 | §5.1.2 "KCP requires only a fixed-size all-gather for recurrent-state synchronization and achieves linear compute scaling", §5.2, K2 대비 구성 표(Training Context Length 128K → 1M) |
| ⑤ | 원문에 한계 절은 없습니다. 원문 서술대로면 all-gather 뒤 각 rank가 앞 fragment를 순서대로 적용하므로 rank 수에 비례한 직렬 단계가 남습니다. hybrid의 MLA 층(4층 중 1층)은 여전히 softmax CP가 필요하고 그 방식은 미확인입니다 | §5.1.2 "processing preceding fragments of the same document in order", §2.1 "giving a 3:1 mixing ratio", §5.2 "[51]" |

### TorchTitan (Liang 2024, arXiv:2410.06511)

| 박자 | 내용 | 근거 |
|---|---|---|
| ① | 기존 분산 학습 시스템은 여러 라이브러리에 흩어져 있고 서로 조합되지 않아, 병렬 축을 쌓아 학습 recipe를 비교하는 데 큰 공수가 듭니다. 원문은 원인을 stack 전체에 일관된 tensor·device 추상이 없는 데서 찾습니다. 비교 대상은 Megatron-LM(TransformerEngine용 모델 수정 필요, FSDP와 TP·PP 결합 부족), DeepSpeed(TP·CP를 Megatron에 의존), veScale(FSDP·CP 미지원)입니다. 출처는 Llama 3의 ⑤가 아니라 이 세 시스템입니다 | 초록 "existing solutions are complex, scattered across multiple libraries/repositories, lack interoperability, and are cumbersome to maintain", §1 "The non-composability and inflexibility of distributed systems stem from the absence of unified tensor and device abstractions applied consistently across the stack.", §4 |
| ② | parameter와 activation을 DTensor로, GPU 배치를 DeviceMesh로 표현하면 FSDP·TP·PP·CP가 같은 sharding 표기 위에서 모델 코드를 건드리지 않고 겹겹이 쌓입니다 | §1 "TorchTitan provides a unified abstraction that simplifies the composition of parallelism strategies", §2.1 |
| ③ | 1D FSDP2 → 2D + TP/SP(Async TP) → 3D + PP(1F1B·Interleaved 등 6종) → 4D + CP. CP는 attention 호출(scaled_dot_product_attention)을 context manager로 바꿔 끼우고 DTensor dispatcher가 Ring Attention과 causal 부하 균형을 처리합니다. 배치 권고는 TP가 가장 안쪽, CP가 그다음 DeviceMesh 차원입니다 | §2.1.2~2.1.5, 부록 B.5 "such as Ring Attention and causal attention load balancing", §3.3.4 "TP usually keeps the innner-most DeviceMesh dimension, and CP applies in the next outer DeviceMesh dimension" |
| ④ | 통제 비교(기법을 하나씩 더한 ablation, H100): Llama 3.1 8B·128 GPU FSDP에 torch.compile + Float8 +65.08%, 70B·256 GPU 2D에 Async TP +12.59%, 405B·512 GPU 3D에서 Interleaved 1F1B가 1F1B 대비 +30%입니다. CP는 8B·8 GPU에서 262,144 token까지, 405B·512 GPU 4D(TP 8, PP 8, CP 8)에서 262,144 token을 GPU당 16 tok/s로 돌립니다. core 코드는 7K줄(Megatron-LM 93K, DeepSpeed 94K)입니다 | §3.2 Table 2·3·4, §3.3 Table 5·6, 부록 B.9 Table 8 |
| ⑤ | 실험은 dense Llama 3.1뿐이고 MoE는 "Ongoing"입니다. Float8 실험은 MFU를 보고하지 않고, 실험 GPU는 비표준 H100이라 peak를 모릅니다. 병렬 차수와 순서는 사용자가 정하는 recipe 지침으로 남습니다 | 부록 B.9 Table 7 "MoE Ongoing", §3.2 "We do not report Model FLOPS Utilization (MFU)", 각주 1 "The H100 GPUs used for the experiments are non-standard.", §3.3 |

### MoE Parallel Folding: Megatron-Core 5D (NVIDIA 2025, arXiv:2504.14960)

출발점인 Megatron-Core 5D(TP·EP·CP·DP·PP)는 B deck이 다룬 스택이고, Folding 원문은 그것을 baseline "MCore with 5D-parallelism"으로 둡니다.

| 박자 | 내용 | 근거 |
|---|---|---|
| ① | 기존 방법은 EP 그룹을 DP의 부분 그룹에 두어 EP 차수가 DP 차수에 묶이고, MoE 층이 attention 층과 같은 병렬 mapping을 따라야 합니다. MoE는 계산 대 parameter 비율이 낮아 model parallel이 작으면 OOM, 크면 통신이 늡니다 | §3.2 "previous methods place the EP group in a sub-group of DP, which greatly restricts the scalability of MoE", "The maximum degree of expert parallelism is bounded by the degree of data parallelism.", §1 |
| ② | attention은 sequence 전체를 dense하게 계산하고 MoE는 token마다 따로 계산하므로, 두 층의 mapping을 떼어 MoE 쪽 병렬 그룹을 attention 쪽 그룹 위에 자유롭게 접으면 통신이 큰 그룹을 NVLink 안에 넣을 수 있습니다 | §3.2 "forcing MoE layers to follow the same parallelism mapping as Attention layers is sub-optimal", 기여 1 "folding of communication-intensive parallel dimensions to fit within high-bandwidth intra-node networks" |
| ③ | attention 층은 TP × CP × DP × PP, MoE 층은 ETP × EP × EDP × PP이고 두 쪽이 같아야 하는 것은 PP 그룹뿐입니다. token dispatcher는 permutation → EP 그룹 All-to-All-V → ETP 그룹 AllGather-V → expert 계산 → ReduceScatter-V → All-to-All-V → un-permutation이고, token drop은 sub-sequence 단위로 정합니다 | §3.2 Fig. 1 "The only restriction is that the number of PP groups and members of each PP group for the Attention and MoE layer must be consistent.", §3.3 Fig. 2 |
| ④ | 통제 비교(같은 Megatron-Core, H100, global batch 256, 방법마다 지원 차원 안에서 가장 좋은 설정, token drop CF 1): MCore 5D 대비 Folding의 MFU가 Mixtral 8x22B·128 GPU 46.3 → 49.3%, Llama3-8x70B·256 GPU 38.8 → 41.6%, Qwen2-57B-A14B·64 GPU 35.3 → 39.0%, Mixtral-8x22B-G8T8·128 GPU 17.1 → 28.8%입니다. ablation(Fig. 6)에서 CP × EP 그룹이 8을 넘어 NVLink 밖으로 나가면 Folding 없이는 MoE 층 지연이 크게 늘어납니다 | §4.2 Table 1 "For each method, we report the MFU achieved with the optimal parallelism configuration found by tuning its supported parallelism dimensions.", §4.4 Fig. 6 "when the size of the CPxEP group exceeds 8 and spans beyond the NVLINK domain" |
| ⑤ | 원문에 한계 절은 없습니다. fine-grained MoE는 여전히 MFU가 낮고(28.8%), ETP × EP가 8을 넘으면 통신이 MoE 층 지연의 70% 이상입니다. 성능 비교는 token drop(CF 1)으로 했고 dropless는 부하 불균형 jitter가 있습니다. 병렬 설정은 여전히 손으로 고르며, B deck의 Megatron-Core MoE 보고서가 그 뒤 통신 overlap을 이어받았습니다 | §4.2 "fine-grained MoE models achieve lower training efficiency", §4.4 "accounting for over 70% of the total latency", §4.2 "we use token drop training with a capacity factor equal to 1 for benchmarking" |

### 선택 논문(이름과 ①② 한 줄, 계보도·요약표의 갈래 묶음으로만)

| 갈래 | 논문 | 출발점 | ① / ② | 근거 |
|---|---|---|---|---|
| CP 부품 | Blockwise Parallel Transformer (2023, arXiv:2305.19370) | memory-efficient attention | attention만 blockwise로 해도 FFN activation 8bsh가 남음 / FFN도 block 단위로 계산해 2bsh로. Ring Attention의 부품 | [RING] §2 "limits the maximum activation size of feedforward network from 8bsh to 2bsh" |
| CP: causal 부하 균형 | Striped Attention (2023, arXiv:2311.09431) | Ring Attention | causal에서 Ring Attention이 mask 없는 경우와 같은 속도 / token을 줄무늬로 GPU에 고르게 배치(A100·TPU v4, 256K에서 1.45배) | 초록, §1 |
| CP: causal 부하 균형 | DistFlashAttn (2023, arXiv:2310.03294) | Ring Self-Attention·FlashAttention | FlashAttention의 메모리 절감을 여러 GPU로 / token 단위 부하 균형, K·V 통신 overlap, recompute 인지 checkpointing | 초록 |
| CP: 2D·계층 배치 | LoongTrain (2024, arXiv:2406.18485) | Ulysses·Ring | 기존 SP의 확장성·효율 문제 / head 병렬과 context 병렬을 합친 2D-Attention과 Double-Ring-Attention(Ulysses·Megatron CP 대비 MFU 최대 2.88배) | 초록 |
| CP: 메모리 절감 | FPDT (2024, arXiv:2408.16978) | Ulysses 계열 | 긴 문맥 학습에 GPU가 많이 필요 / sequence chunk pipeline으로 8B·2M token을 GPU 4장에서 MFU 55% 이상 | 초록 |
| CP: 메모리 절감 | ALST (2025, arXiv:2506.13996) | Ulysses 계열 | HF 모델은 H100에서 32K를 넘으면 OOM / attention과 무관한 단일·다중 GPU 메모리 최적화로 8B·500K(1장), 15M(4노드) | 초록 |
| CP: 메모리 절감 | Untied Ulysses (2026, arXiv:2602.21196) | Ulysses·Ring | 두 방법 모두 메모리 효율을 다루지 않음 / head 단위 chunking으로 attention 중간 tensor 최대 87.5% 절감, Llama3-8B·8×H100에서 5M token | 초록 |
| CP: 가변 길이 | FlexSP (2024, arXiv:2412.01523) | 정적 SP | 길이가 long-tail인데 한 가지 정적 분할만 씀 / step마다 선형계획으로 분할 조합을 배정(최대 1.98배) | 초록 |
| CP: 가변 길이 | DCP (2025, arXiv:2510.10620) | 정적 CP(Ring·USP·LoongTrain·TE) | 정적 CP가 길이·mask 변화를 무시해 불필요한 통신과 불균형 / data·계산 block 배치를 iteration마다 hypergraph 분할로(attention 1.19~2.45배, end-to-end 0.94~1.16배) | 초록, §1 |
| CP: 추론 | Context Parallelism for Million-Token Inference (2024, arXiv:2411.01783) | Ring Attention | 405B는 H100 한 대에서 128K prefill에 60초 / pass-KV와 pass-Q ring을 골라 128 H100에서 1M prefill 77초(병렬 효율 93%) | 초록, §1 |
| CP: linear attention | LASP (2024, arXiv:2404.02882) | softmax SP | 기존 SP가 linear attention의 right-product를 쓰지 않음 / state를 ring P2P로 넘김(128 GPU에서 4096K) | 초록 |
| CP: linear attention | LASP-2 (2025, arXiv:2502.07563) | LASP | ring이라 계산 병렬도가 낮음 / 길이와 무관한 state를 AllGather 한 번으로(2048K·64 GPU에서 LASP 대비 +15.2%, Ring Attention 대비 +36.6%). KCP가 KDA에는 부족하다고 인용 | 초록, [K3] §5.1.2 |
| 조립·자동화 | GSPMD (2021, arXiv:2105.04663) | 단일 장치 프로그램 | 병렬 방식마다 코드를 따로 써야 함 / tensor 몇 개에 sharding annotation만 달면 컴파일러가 모든 연산의 분할을 추론(TPU v3 2,048 core에서 50~62%) | 초록 |
| 조립·자동화 | Alpa (2022, arXiv:2201.12023) | Megatron PTD-P(수동 3D)·GSPMD | 병렬 계획을 손으로 짜거나 좁은 공간에서만 자동 탐색 / inter-op(PP)과 intra-op(DP·TP)의 2단 계층 탐색(GPT는 Megatron과 대등, GShard MoE는 DeepSpeed 대비 2노드 3.5배·4노드 9.7배) | 초록, §1, §8.1 |
| 조립·자동화 | MIP planner (2025, arXiv:2503.09357) | 수동 계획(DualPipe) | MoE·멀티모달의 분기 많은 구조는 기존 틀로 계획이 어려움 / 병렬 계획을 혼합정수계획 scheduling으로(DualPipe와 같거나 낫고, 같은 메모리에서 bubble 절반) | 초록 |
| 조립·자동화 | Heterogeneous auto-parallel (2025, arXiv:2506.02787) | 자동 계획 틀 | 노드 이기종성과 network 변화를 함께 고려하지 않음 / simulation 기반 탐색과 가지치기 | 초록 |

## 2. 계보 화살표별 연결 판정

연결 rubric은 "뒤 논문의 ①이 앞 논문의 ⑤를 이어받거나, 다른 곳에서 왔으면 출처를 화면에 밝혔는가"입니다. 아래 라벨은 계보도 화살표에 붙일 문구입니다. 계보도는 왼쪽 열 CP 갈래, 오른쪽 열 조립 갈래, 두 열 사이에 Llama 3 4D를 두는 배치를 권합니다. 맨 위에는 앞 deck 참조 노드 둘(A deck "Sequence Parallel", B deck "Megatron-Core 5D")을 회색으로 둡니다.

| 화살표 | 라벨(앞 논문 ⑤) | 원문 관계 | 판정 |
|---|---|---|---|
| Ring Self-Attention → Ulysses | ring 통신량이 메시지 크기 M에 선형, 특정 attention 전용 | [ULY] §2.2 Table 1이 ColAI-SP(= RSA)를 비교 대상으로 두고 O(M)을 지적. Ulysses ①의 다른 출처인 Megatron SP는 A deck 참조 노드에서 오는 회색 점선과 "출처: Ulysses §3.2"로 표기 | PASS |
| Ring Self-Attention → Ring Attention | 통신을 계산과 겹치지 못함, score L/N × L을 만듦 | [RING] §1·§6이 [21](RSA)을 "non-overlapped communication overheads"로 인용 | PASS |
| Ulysses → USP | SP 차수 ≤ head 수(GQA·MQA에서 막힘), TP와 head 축 충돌 | 이 한계는 Ulysses 원문에 없고 [USP] §3이 세움([RING] §6도 head 수 제약을 지적). 라벨 출처 "USP §3"을 화면에 표기 | PASS(출처 표기 조건) |
| Ring Attention → USP | block 세분화로 attention kernel 효율 저하, causal 부하 불균형 | Ring Attention 원문에 한계 절이 없고 [USP] §1·§3이 지적. 라벨 출처 "USP §3", causal 부분은 Striped(선택)로 함께 표기 | PASS(출처 표기 조건) |
| Ring Attention → Llama 3 4D | ring overlap 구조는 document mask 같은 다른 mask 지원이 어려움 | [L3] §3.3.2가 Ring Attention을 "existing CP implementations"로 인용하고 all-gather로 바꾼 이유를 씀. mask 지적은 Llama 3의 서술이므로 출처 "Llama 3 §3.3.2"를 표기 | PASS(출처 표기 조건) |
| Llama 3 4D → WLB-LLM | 2×CP chunk 배치는 문서 하나일 때만 균형, packed 문서에서 CP rank 불균형 | [WLB] §3.1이 Llama 3([6])의 배치를 직접 인용. 불균형 측정(1.44배)은 WLB-LLM의 Meta 8K GPU job이므로 출처 "WLB-LLM §3.1, Fig. 4"를 표기 | PASS(출처 표기 조건) |
| Ring Attention → KCP | K·V block 교환량이 sequence 길이에 비례 | [K3] §5.1.2가 [73](Ring Attention)을 인용해 softmax CP의 통신을 지적. Ring Attention 자신의 ⑤는 아니므로 출처 "Kimi K3 §5.1.2"를 표기. LASP-2(선택)에서 오는 점선 "state 합산은 delta rule에 부족"을 함께 둠 | PASS(출처 표기 조건) |
| Megatron-Core 5D(B deck 참조) → Folding | EP ⊆ DP라 EP 차수가 DP에 묶이고 attention과 같은 mapping 강제 | [FOLD] §3.2와 Table 1 baseline "MCore with 5D-parallelism"이 출발점. 이 한계는 B deck 핵심 장의 ⑤가 아니라 Folding의 서술이고(B deck은 선택 표 한 줄로만 언급) 출처 "Folding §3.2"를 표기 | PASS(출처 표기 조건) |
| Blockwise Parallel Transformer → Ring Attention | 부품(blockwise attention + FFN) | [RING] §3 "we propose an enhancement to the blockwise parallel transformers (BPT) framework" | 판정 제외(부품) |
| Ring Attention · USP → TorchTitan | 채택(CP = Ring Attention + causal 부하 균형) | [TT] 부록 B.5, §1이 Liu et al. 2023, Fang and Zhao 2024를 CP로 인용. TorchTitan의 ①은 CP가 아니라 기존 시스템의 조합 불가에서 옴 | 판정 제외(채택) |
| Llama 3 4D ⇢ TorchTitan | 점선: 평가 대상(Llama 3.1)·같은 4D 배치 순서 | [TT]는 Llama 3를 규모 예시로만 인용하고 Llama 3.1 family로 recipe를 만듦. Llama 3의 ⑤를 이어받는 서술은 없으므로 점선 회색으로 두고, TorchTitan 첫 장 ①의 출처를 "Megatron-LM · DeepSpeed · veScale 비교(TorchTitan §4)"로 표기 | 판정 제외(평가 대상) |

계보도에서 뺄 화살표와 점선은 다음과 같습니다.

- 조사 파일 2절의 "Ring Self-Attention └─ Blockwise Parallel Transformer → Ring Attention"은 BPT를 RSA의 후속처럼 그립니다. BPT는 Ring Attention의 부품이고 RSA와 원문 관계가 없으므로 RSA → Ring Attention 실선과 BPT → Ring Attention 부품 점선으로 나눕니다.
- Ulysses → Ring Attention은 두지 않습니다. Ulysses v1(2023-09-25)이 Ring Attention v1(2023-10-03)보다 먼저이고, Ring Attention v4는 Ulysses를 관련 연구로만 인용합니다. 두 노드를 RSA에서 나란히 갈라지게 둡니다.
- USP → Llama 3는 두지 않습니다. USP(2024-05)가 먼저지만 Llama 3는 USP를 인용하지 않습니다. 배치 순서가 서로 다른 점(USP Tip 7은 PP가 가장 바깥, Llama 3는 DP가 가장 바깥)은 Llama 3 장의 대조 각주로만 씁니다.
- 조사 파일 2절의 "Megatron PTD-P → MegaScale → Llama 3 4D → TorchTitan → Megatron 5D → GTP" 사슬은 뺍니다. Llama 3는 MegaScale을 인용하지 않고, Folding은 TorchTitan을 인용하지 않으며 출발점이 Megatron-Core 5D입니다.
- CP 갈래 → Folding은 점선 "CP × EP 그룹이 NVLink를 넘으면 MoE 층 지연 급증, Folding Fig. 6"으로 둡니다. Folding 원문이 특정 CP 논문을 출발점으로 인용하지 않기 때문입니다.
- Ring Attention → Striped Attention, Llama 3 4D → DCP(선택 묶음)는 선택 갈래 안 점선입니다. 자동화 묶음(GSPMD → Alpa → MIP planner)은 Alpa가 GSPMD로 intra-op 단계를 컴파일하므로([ALPA] §6) "부품" 점선 하나만 둡니다.

## 3. 통념 장 후보

| 순위 | 논문 | 통념 → 이 논문 | 원문 명시 | 단독 장 판단 |
|---|---|---|---|---|
| 1 | USP | 통념: Ulysses와 Ring은 하나를 고르면 다른 하나를 버리는 대안이다 → USP: 2D mesh로 함께 쓰면 2노드 Llama3-8B 64K·80K에서 Ulysses 4 × Ring 4가 Ring 16보다 13%·12% 빠르고, head 8개 모델도 SP 16이 됨. 단 단일 NVLink 노드에서는 Ulysses 단독이 가장 빠름 | 명시. §3 "SP-Ulysses and SP-Ring are currently considered alternative strategies for SP, with the choice of one precluding the other. This point of view was reinforced by the SP-Ring authors in their ICLR open review rebuttal" | USP 근거 장(마지막 장)을 통념 장으로 씁니다. 장 수는 늘지 않습니다. 제목에 "2노드 조건"을 함께 둡니다 |
| 2 | Llama 3 4D | 관행: CP 통신은 ring으로 계산 뒤에 숨긴다 → Llama 3: GQA로 K·V가 Q의 1/8이면 all-gather를 critical path에 드러내도 무시할 만하고 document mask가 쉬워짐 | 부분. "Different from existing CP implementations that overlap communication and computation in a ring-like structure", "Although the all-gather communication latency is exposed in the critical path, we still adopt this approach". 통제 비교 없음 | 단독 장 불필요. Llama 3 근거 장 제목에 "숨기지 않아도 되는 조건"을 쓰고 "통제 비교 없음"을 화면에 둡니다 |
| 참고 | MoE Parallel Folding | 관행: MoE 층은 attention 층과 같은 병렬 mapping(EP ⊆ DP)을 따른다 → 두 mapping을 떼면 같은 Megatron-Core에서 MFU +2.8~11.7%p | 부분. §3.2 "forcing MoE layers to follow the same parallelism mapping as Attention layers is sub-optimal" | Folding 첫 장 ①에 씁니다 |
| 참고 | Ring Self-Attention | 관행: TP·PP로 긴 sequence를 감당한다 → head·층 수는 sequence보다 작아 한계 | 부분. §1 "the attention-head and depth are much smaller than sequence length (e.g., 12 vs 512)" | RSA 첫 장 ①에 씁니다 |
| 참고 | USP Tip 2·5 | 기대: SP가 TP-sp(Megatron SP)·DP를 대신한다 → batch를 나눌 수 있으면 DP가 낫고, TP-sp를 SP로 바꿔도 sequence 길이는 늘지 않음 | 명시(Tip 형식, 반례 실험 Fig. 5, Table 5·7) | USP ⑤에 씁니다 |

나머지(Ulysses, Ring Attention, WLB-LLM, KCP, TorchTitan)는 원문이 통념 문장을 세우지 않습니다.

## 4. 장 구성안

사용자는 2026-12-22에 A안(36장)을 승인했습니다.

추천은 A안(36장)입니다. 방법 장은 논문당 2~3장이고, 첫 장에 ①②와 유도, 마지막 장에 ④⑤를 둡니다. 동기는 A·B deck과 중복하지 않고 두 deck의 마지막 "한계와 다음 계보" 장이 넘긴 카드에서 출발합니다. A deck `deck.src.js`의 그 장은 "CP · 통합 · 자동화: 긴 sequence의 attention 분할과 여러 축을 한 번에 정하는 일"을 C로 넘기고, A deck의 GTP는 CP를 linear layer의 token 축 분할로만 접습니다([GTP] §1). B deck은 "긴 문맥: sequence가 길어질 때 attention activation을 나누는 일은 PP · EP 밖에 남음"과 "다차원 조립 · 자동화: PP · EP · TP · DP · CP의 크기와 배치를 한 번에 정하는 일(Parallel Folding은 attention과 MoE mapping을 분리)"을 C로 넘깁니다.

### 통일 표기 헬퍼 쓰임

A·B deck `deck.src.js`의 "통일 표기 (Parallelism A · B · C 공통)" 절 부품(KD, blk, hole, hlb, gpu, coll, mbar, cap, tl, legend)을 그대로 가져옵니다. 바뀐 칸은 지금처럼 `hlb`(초록 테두리)로만 강조하고, W 색(`var(--amber)`)은 C deck에 필요 없으므로 범례에서 뺍니다. 갈래 색은 B와 같은 방식으로 CP 검정, 조립 파랑(사용자 승인 예외 `--blue`), 두 갈래가 만나는 Llama 3 4D 초록을 권합니다.

- `coll`(collective 그림): CP의 세 통신 선택지를 모두 이 헬퍼로 그립니다. ring P2P는 op "ring P2P"로 pre(r) = K·V_r, post(r) = K·V_{r−1}(한 칸 이동), all-to-all 전치는 pre(r, j) = ['A', 's' + r + '·h' + j](rank r이 sequence 조각 r의 모든 head), post(r, j) = ['A', 's' + j + '·h' + r](rank r이 head r의 모든 sequence 조각)로 칸 글자만 바꿔 sequence 분할 ↔ head 분할을 보입니다. Llama 3 all-gather는 op "all-gather(K·V)"로 그립니다. 새 헬퍼는 필요 없습니다.
- `tl`(타임라인): lanes를 GPU 0~3으로 두고 RSA(계산 뒤 통신이 따로 있는 막대)와 Ring Attention(ring step마다 계산 막대 아래 통신 점선 막대가 겹침)을 위아래로 정렬합니다. 통신은 activation을 옮기므로 A 색 점선입니다. Ulysses는 attention 앞뒤 all-to-all 두 막대, Llama 3는 attention 앞 all-gather 한 막대로 같은 축에 놓아 "드러난 통신"을 비교합니다.
- `mbar`·`cap`: 동기 장의 activation 계산(405B·131K에서 layer 입력 504 GiB → TP 8 + SP 63 GiB → CP 16 3.9 GiB, 80 GB 용량선), Ring Attention의 GPU당 6bch 대 BPT 2bsh, WLB-LLM의 CP rank별 attention 계산량(per-sequence 대 per-document)에 씁니다. 계산량 막대는 activation 상태 색 'A'를 그대로 쓰고 머리에 "막대 = attention FLOPs"를 적습니다.
- `gpu`(GPU 격자): Ulysses에서 all-to-all 전후로 GPU 하나가 가진 조각(sequence 조각 1개의 모든 head ↔ head 1개의 모든 sequence)을 두 격자로 보이고, Folding에서 attention 층 GPU와 MoE 층 GPU가 가진 조각을 비교합니다.
- `legend`: C deck 범례는 A(activation: Q·K·V·출력)와 P(파라미터) 둘이면 됩니다.

새 표기는 둘만 제안합니다.

- `attn`(attention score 격자): 행 = query block, 열 = K·V block인 n × n 격자입니다. 칸 글자는 그 칸을 계산하는 GPU 번호, causal로 가려진 칸은 `hole`, 지금 단계에서 계산하는 칸은 `hlb`입니다. 색을 새로 만들지 않고 'A' 칸에 번호를 적습니다. RSA·Ring Attention의 ring step(steps로 대각선이 한 칸씩 옮겨 감), Striped·2N chunk 균형(USP Fig. 3의 GPU3 7배), WLB-LLM의 packed 문서 mask(문서마다 작은 삼각형)에 씁니다. B deck에 없는 그림이라 새 헬퍼가 필요합니다.
- `mesh`(device mesh 격자): GPU 상자 4 × 4 위에 병렬 그룹을 테두리로 묶는 그림입니다. USP의 2D mesh(행 Ulysses, 열 Ring), Llama 3의 [TP, CP, PP, DP] 16 GPU 배치(원문 Fig. 5와 같은 2 × 2 × 2 × 2), TorchTitan의 1D → 4D DeviceMesh 쌓기, Folding의 attention mapping 대 MoE mapping 두 장에 씁니다. B deck 동기 장의 노드 상자 코드(`node`)를 일반화하면 됩니다.

KCP의 state는 'A' 상자에 "S", "M", "S̃"를 적은 `blk`와 화살표(AR)로 prefix scan을 그리고, 식은 기존 `drv()`로 제자리 변형합니다.

### A안(36장)

| 묶음 | 장 | 내용과 쓰는 헬퍼 |
|---|---|---|
| 표지·결론 | 2 | |
| 동기 | 3 | ① A·B deck이 넘긴 한계: 405B(h 16,384, 126층)·131,072 token에서 layer 입력만 저장해도 504 GiB, TP 8 + SP로 63 GiB, CP 16으로 3.9 GiB(직접 계산, 각주에 2·s·h·L/(t·c) 식). Llama 3 Table 4의 실제 구성(TP 8, CP 16, PP 16, DP 8)과 맞춤. `mbar`·`cap` ② 왜 attention만 어려운가: MLP·norm은 token마다 독립, attention은 모든 token 쌍. `attn` 4 × 4 격자에서 sequence를 행으로 나누면 열(K·V)이 모든 GPU에 필요 ③ 세 선택지의 비용 모델: `coll` 셋(ring P2P, all-to-all 전치, all-gather K·V)과 각 통신량(RSA 8(N−1)BZ(L/N)A, Ulysses 링크당 4Nh/P, all-gather K·V는 GQA로 Q의 1/8) |
| 계보도·통일 표기 | 2 | 2절 화살표 11개와 라벨(부품·채택·평가 대상 3개는 점선 회색), 앞 deck 참조 노드 2개, 선택 논문은 갈래 묶음 / C deck이 더한 `attn`·`mesh`와 `coll` 칸 글자 규칙 |
| Ring Self-Attention | 2 | ①②+두 단계 ring(K로 score, V로 출력)을 `attn` steps로, S^n ∈ R^{L/N×L} 표시 / ④⑤(같은 16 GPU 1.4배, 64 GPU 3배, 13.7배의 GPU 수 단서, score 메모리 항, 겹침 없음) |
| Ulysses | 2 | ①②+`coll` all-to-all 전치와 `gpu` 전후 격자, 통신량 유도(3Nh/P + Nh/P = 4Nh/P 대 4Nh) / ④⑤(최적 설정끼리 비교 조건, 2.5배·4배, 165.5 → 136.1 TFLOPs, head 수 한계는 USP 출처) |
| Ring Attention | 3 | ①②+겹침 조건 유도(4dc²/F ≥ 4cd/B → c ≥ F/B, 메모리 6bch) / `tl` RSA 대 Ring Attention(ring step마다 계산 아래 통신)과 online softmax 재조정 미니 식 / ④⑤(Table 3 8·32·512배, IB에서 GPU당 149.5K, Striped·USP 지적) |
| USP | 3 | ①②+`mesh` 2D(행 Ulysses, 열 Ring)와 `coll` 두 단계 / `attn` 균등 분할 대 2N chunk 배치(GPU3 7배 → 균형), 4D 배치 순서 Tip 7 / 통념 장(④ Table 6 13%·12%, Table 4 단일 노드 Ulysses 우위, ⑤ Tip 2·5, 120K OOM) |
| Llama 3 4D | 3 | ①②+`mesh` [TP, CP, PP, DP] 16 GPU와 "안쪽일수록 대역폭 요구 큼" / `coll` all-gather K·V와 `tl` ring 대 all-gather, K + V 2,048 대 Q 16,384 / ④⑤(통제 비교 없음, Table 4 MFU 43·41·38%, 설정 탐색 도구, packed 문서 불균형은 WLB 출처) |
| WLB-LLM | 2 | ①②+`attn` packed 문서 mask 위 per-sequence 대 per-document 배치와 `mbar` rank별 계산량 / ④⑤(Fig. 13 1.02·1.05·1.28·1.33배, Fig. 14 1.03 → 1.40배, kernel 효율 trade-off, DCP 지적) |
| KCP | 2 | ①②+`drv()`로 S_t = M_t S_{t−1} + β k vᵀ → S = S̃ + M·S_prev(Eq. 17) 제자리 변형과 rank 4개 state 상자 prefix scan / ④⑤(통제 비교 없음·측정 수치 없음, 고정 크기 all-gather, 직렬 적용 단계, MLA 층 CP 미확인) |
| CP 갈래 선택 논문 | 1 | 1절 선택 표의 CP 11편, 갈래(causal 균형 / 2D·계층 / 메모리 절감 / 가변 길이 / 추론 / linear attention)별 ①② 한 줄 |
| TorchTitan | 2 | ①②+`mesh` 1D → 2D → 3D → 4D DeviceMesh 쌓기와 CP context manager 위치 / ④⑤(Table 2·3·4 ablation, Table 5·6 262K, 7K줄, MoE Ongoing, MFU 미보고) |
| Folding | 2 | ①②+`mesh` 두 장(attention TP × CP × DP × PP, MoE ETP × EP × EDP × PP, PP만 공유)과 dispatcher 순서 / ④⑤(Table 1 네 모델, Fig. 6 CP × EP > 8, fine-grained 28.8%, 통신 70% 이상) |
| 조립·자동화 선택 논문 | 1 | GSPMD, Alpa, MIP planner, heterogeneous auto-parallel의 ①② 한 줄 |
| 정리 | 5 | 요약표 CP·조립 2장("같은 갈래(선택)" 열), 비용 격자(통신 방식별 통신량·GPU당 메모리·제약: ring P2P, all-to-all, all-gather, 2D, state all-gather), 2026 채택 현황, 한계와 다음 계보 |
| 마무리 | 1 | |
| 합계 | 36 | |

2026 채택 현황 장은 원문에서 확인한 것만 씁니다. TorchTitan은 CP를 Ring Attention과 causal 부하 균형으로 DTensor에 넣었고([TT] B.5), Megatron-Core는 Folding을 구현했습니다([FOLD] 초록). USP 시점(2024-04 Megatron-LM 커밋)에는 Megatron-LM이 Ring, Megatron-DeepSpeed가 Ulysses를 썼습니다([USP] §3, §5.2). Llama 3 405B는 all-gather CP(CP 16, 131K)로 학습했고([L3] Table 4), Kimi K3는 KCP를 FLA PR #691로 공개했습니다([K3] 각주 2). ALST는 DeepSpeed로 공개되었습니다([ALST] 초록). 한계와 다음 계보 장은 CP 차수·배치를 입력마다 바꾸는 동적 CP(DCP), 병렬 설정을 손으로 고르는 문제(자동화 갈래), hybrid attention에서 층 종류마다 다른 CP를 섞는 문제(KCP와 MLA 층)로 둡니다.

다른 안은 둘입니다.

- 최소안(31장): RSA·Ring Attention·USP·Llama 3 4D에서 한 장씩 줄여(−4) 그림 장과 ④⑤ 장을 합치고, 조립·자동화 선택 논문 장을 빼 계보도·요약표의 갈래 묶음으로만 둡니다(−1). USP는 통념 장과 2D mesh 그림이 한 화면을 나눠 써서 "비교 값 6개 안팎"을 넘기 쉽습니다.
- 확장안(38장): A안에 Alpa 핵심 2장(①②+inter-op·intra-op 2단 탐색 그림 / ④⑤ GPT Megatron 대등, GShard MoE DeepSpeed 대비 3.5·9.7배, 정적 graph·overlap 미최적화 한계 §7)을 더하고, 조립·자동화 선택 장은 그대로 둡니다. Alpa는 핵심 노드와 원문 화살표가 없어 계보도에서는 조립 갈래 옆 "자동화" 묶음으로 둡니다.

## 5. 정정 후보

조사 파일(`../../research/11-parallelism.md`)은 deck 승인 뒤 같은 커밋에서 고칩니다.

| 위치 | 현재 | 원문 | 근거 |
|---|---|---|---|
| 조사 2절 CP 계보도 | "Ring Self-Attention (2021) └─ Blockwise Parallel Transformer (2023) → Ring Attention" | BPT는 RSA의 후속이 아니라 Ring Attention의 부품입니다. Ring Attention은 RSA를 겹침 없는 앞선 ring으로, BPT를 확장 대상으로 따로 인용합니다 | [RING] §1·§3·§6 |
| 조사 2절 CP 계보도 | "USP (2024, Ring + Ulysses 2D) ← DeepSpeed-Ulysses (2023 …)" | Ulysses v1(2023-09-25)은 Ring Attention v1(2023-10-03)보다 먼저이고 비교 대상은 RSA(ColAI-SP)와 Megatron SP입니다. Ulysses와 Ring Attention을 RSA에서 나란히 갈라지게 두고 둘이 USP로 모이게 고칩니다 | [ULY] §2.2 Table 1, arXiv v1 날짜 |
| 조사 2절 CP 계보도 | USP 아래 "Llama 3 all-gather CP (2024) / Meta CP inference (2024)" | Llama 3는 USP를 인용하지 않고 Ring Attention을 인용한 뒤 all-gather로 갈라집니다. Meta CP inference는 all-gather가 아니라 pass-KV·pass-Q ring입니다. 둘을 Ring Attention 아래 따로 둡니다 | [L3] §3.3.2, [CPI] 초록 |
| 조사 2절 CP 계보도 | USP 아래 "가변 길이 부하 균형 (2024~2026): FlexSP, WLB-LLM, …" | WLB-LLM은 Llama 3의 2×CP chunk 배치를 출발점으로 인용합니다. 가변 길이 묶음은 Llama 3 아래(WLB-LLM)와 정적 CP 전반 아래(FlexSP, DCP)로 나눕니다 | [WLB] §3.1, [DCP] 관련 연구 절 |
| 조사 2절 통합 계보도 | "Megatron PTD-P (2021, 3D) → MegaScale (2024) → Llama 3 4D (2024) → TorchTitan (2024, 4D/5D 조립) → Megatron 5D (TP·CP·EP·DP·PP, Parallel Folding) → Generalized TP (2026)" | Llama 3는 MegaScale을 인용하지 않고, Folding은 TorchTitan을 인용하지 않습니다. Folding의 출발점은 이미 5D인 Megatron-Core(baseline "MCore with 5D-parallelism")입니다. Meta 쪽(Llama 3 4D ⇢ TorchTitan, 평가 대상 점선)과 NVIDIA 쪽(PTD-P → Megatron-Core 5D → Folding)을 두 줄로 나눕니다. TorchTitan 논문은 MoE를 "Ongoing"으로 적어 "5D 조립"도 원문과 다릅니다 | [L3] 참고문헌, [FOLD] §4.2 Table 1·참고문헌 [21], [TT] Table 7 |
| 조사 3.4절 1행 | Ring Self-Attention "sequence를 GPU에 나누고 K/V를 ring으로 돌려 attention을 계산하는 sequence parallelism을 처음 제안합니다" | K와 V를 두 단계로 따로 돌리고(1단계 K로 score, 2단계 V로 출력) score S^n(L/N × L)을 그대로 만듭니다. 통신은 계산과 겹치지 않고 총량이 Megatron TP와 같으며, bidirectional attention만 다룹니다 | [RSA] §3.1 Eq. 4, §3.2.2, [RING] §1 |
| 조사 3.4절 3행 | Ring Attention "통신을 연산 뒤에 숨기며 문맥 길이를 GPU 수에 비례해 늘립니다" | 숨기려면 block이 F/B 이상이어야 하고 GPU당 sequence가 6c 이상이어야 합니다(A100 InfiniBand 149.5K). causal 부하 불균형은 다루지 않습니다 | [RING] §3 Table 2, [STR] §1 |
| 조사 3.4절 6행 | Ulysses "통신량을 P와 무관하게 유지합니다. 대신 P ≤ head 수 제약이 생깁니다" | 링크당 통신량은 4Nh/P이고, 일정한 것은 sequence 길이와 GPU 수를 함께 늘릴 때입니다. P ≤ head 수 제약은 Ulysses 원문이 아니라 USP §3·Ring Attention §6이 지적합니다 | [ULY] §3.2, [USP] §3, [RING] §6 |
| 조사 3.4절 7행 | USP "Ulysses(노드 안 all-to-all)와 Ring(노드 간 P2P)을 2D로 묶어 head 수 제약과 노드 간 대역폭 문제를 함께 풉니다" | 단일 A100 NVLink 노드에서는 Ulysses 단독이 가장 빠르고, 2노드에서 Ulysses 4 × Ring 4가 Ring 16보다 13%·12% 빠릅니다. SP는 TP-sp보다 메모리 효율이 낮다는 단서(Tip 5)와, causal 균형용 2N chunk 배치는 Megatron-LM에 비슷한 구현이 이미 있다는 서술을 더합니다 | [USP] §5.1 Table 4, §5.4 Table 6, §4 Tip 5, §3 |
| 조사 3.4절 9행 | Llama 3 CP "세부는 vault 노트로 재확인이 필요합니다" | 원문으로 확인했습니다. all-gather를 고른 이유는 document mask 등 mask 지원의 유연성과 GQA로 작은 K·V(O(S²) 대 O(S))이고, 405B는 CP 16·131,072 token에서 MFU 38%입니다 | [L3] §3.3.2, Table 4 |
| 조사 3.4절 12행 | 가변 길이 부하 균형군 "대표 하나(DCP 또는 WLB-LLM)를 deck에 싣고" | 대표는 WLB-LLM을 권합니다(Llama 3 배치를 직접 인용, ablation 있음). WLB-LLM의 이득은 대부분 PP 단계 packing(1.28배)이고 CP 단계 분할은 1.02~1.05배입니다 | [WLB] §3.1, §6.3 Fig. 13 |
| 조사 3.4절 14행 | KCP "rank 간 prefix-scan으로 합칩니다" | 교환은 고정 크기 all-gather 한 번(M과 S̃)이고 그 뒤 각 rank가 앞 fragment를 순서대로 적용합니다. DeltaNet CP(Wang 2025) 위에 만들었고, 원문에 KCP 측정 수치는 없습니다. Kimi K3는 KDA 3 : Gated MLA 1 hybrid라 MLA 층은 KCP 대상이 아닙니다 | [K3] §5.1.2, 각주 2, §2.1 |
| 조사 3.6절 2행 | Alpa "2025 논문(arXiv:2506.02787)이 배포가 어렵다고 비판합니다" | 2506.02787 초록은 기존 자동 계획 틀이 노드 이기종성과 network 변화를 함께 고려하지 않는다고 쓰고, Alpa를 지목하거나 배포 난이도를 말하지 않습니다(본문 미확인) | 2506.02787 초록 |
| 조사 3.6절 5행 | Llama 3 "PP schedule 수정(가변 micro-batch, 첫·끝 stage layer 축소)" | 바꾼 것은 같은 stage의 연속 micro-batch 수 N을 조절 가능하게 한 것이고(그림 예 N = 5), interleaved schedule(bubble (PP−1)/(V·M))과 비동기 P2P를 함께 씁니다. MFU 38~43%를 더합니다 | [L3] §3.3.2 Fig. 6, Table 4 |
| 조사 3.6절 6행 | TorchTitan "FSDP2·TP·async TP·PP·CP를 DTensor/DeviceMesh로 조립" | CP는 attention 호출을 context manager로 바꿔 끼우고 Ring Attention + causal 부하 균형을 씁니다. 논문 실험은 dense Llama 3.1뿐이고 MoE는 "Ongoing"입니다. 4D(405B·512 GPU·262K)는 GPU당 16 tok/s입니다 | [TT] B.5, Table 6·7 |
| 조사 4절 자동화 행 | MIP 기반 operator-level 계획 "DualPipe와 같은 계획을 자동으로 찾았다고 보고" | 초록은 DualPipe와 "comparable or superior performance", 같은 메모리 제약에서 bubble 절반이라고 씁니다. 같은 계획을 찾았다는 서술은 없습니다 | 2503.09357 초록 |
| 조사 3.6절 1행 | Megatron PTD-P를 통합 갈래 "필수" 핵심으로 둠 | B deck이 핵심으로 다뤘으므로 C deck에서는 Folding의 출발점(Megatron-Core 5D)을 가리키는 앞 deck 참조 노드로만 둡니다 | B deck narrative 1절 |
| 조사 6절 | "제목·날짜를 API로 확인하지 못했습니다 … 2310.01889, … 2510.10620, 2503.17924, 2412.01523, … 2411.01783" | 2310.01889, 2503.17924, 2510.10620, 2411.01783은 PDF 전문으로, 2412.01523은 arXiv API로 제목·날짜를 확인했으므로 목록에서 지웁니다 | 0절 |

### 제작 중 원문 대조로 고친 서사 표 칸

deck 제작 subagent가 1절 표를 원문과 다시 대조해 찾은 차이입니다. deck 화면은 아래대로 만들었습니다.

- Ulysses ⑤의 "all-to-all이 계산과 겹치지 않는다"는 Ulysses 원문에 없는 문장이라 화면에 쓰지 않았습니다.
- WLB-LLM ④의 "packing 불균형 1.44 → 1.05"는 서로 다른 지표입니다. 1.44는 Fig. 1의 GPU 지연 차이, 1.05는 Table 2의 불균형 정도(outlier queue 2개)라 화면에 짝지어 쓰지 않았습니다.
- USP의 L20 결과는 본문(Ulysses 4 × Ring 2가 가장 빠름)과 Table 3(Ulysses 2가 가장 빠름)이 원문 안에서 어긋나 화면에 쓰지 않았습니다.
- KCP ⑤의 "rank 수에 비례하는 직렬 단계"는 원문 서술이 아니라 추론이라 화면에 "원문 서술대로면"이라는 단서를 붙였습니다.
- online softmax 재조정 식은 Ring Attention·BPT 원문에 적혀 있지 않아 FlashAttention(arXiv:2205.14135) Algorithm 1의 꼴을 쓰고 각주에 출처를 밝혔습니다.

## 6. 검증 불가 칸

원문을 읽지 못해 이 표에 넣지 않았거나 "미확인"으로 둔 자리입니다.

- [ULY] Fig. 4~7과 [RING] Table 4(MFU)의 그림 값은 텍스트로 추출되지 않아 미확인입니다. 화면에는 원문 본문 문장("2.5x faster with 4x longer sequence length", "more than 2x throughput")만 씁니다.
- [K3]의 MLA 층 CP 방식은 원문 §5.2가 Ulysses([51])를 인용할 뿐 세부가 없어 미확인입니다. KCP의 처리량·확장 측정도 원문에 없습니다.
- [L3]의 all-gather CP 대 ring CP 비교 측정은 원문에 없습니다. 405B 128K 단계의 activation recompute 설정도 원문에 없어, 동기 장 계산은 "layer 입력만 저장" 가정의 예시로 표시합니다.
- Megatron-LM·TransformerEngine CP 코드(2N chunk 배치, a2a + p2p 계층 CP)와 문서는 읽지 않았습니다. Megatron-LM이 Ring 방식이라는 서술은 [USP] §3·§5.2(2024-04 커밋 기준)만 근거입니다.
- DistFlashAttn, FPDT, ALST, Untied Ulysses, FlexSP, LASP, LASP-2, MIP planner, 2506.02787은 arXiv 초록만 읽었습니다. 선택 표의 ①②는 초록 문장 범위입니다.
- MegaScale, nnScaler, Ultrascale Playbook, MagiAttention, ChunkFlow, Skrull, MTraining, DSV, FCP, FlashCP, SparseBalance, BASP, Tangram, ATTUNE은 원문을 읽지 않아 선택 표에서 뺐습니다.
- 조사 파일 3.4절 6행의 "HF Accelerate·TRL이 2026년에 지원(HF blog)"은 출처를 읽지 않아 채택 현황 장에 쓰지 않습니다.
