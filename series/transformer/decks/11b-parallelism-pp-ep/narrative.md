# Parallelism B deck 논문 서사 표 (2026-12-22)

이 파일은 Parallelism B(PP·EP) deck을 만들기 전에 사용자가 확인할 서사 표와 장 구성안입니다. 기준은 `../PRINCIPLES.md`의 "## 논문 서사" 절이고, 다섯 박자는 ①문제 ②핵심 통찰 ③방법 ④근거 ⑤남은 한계입니다. 형식은 Parallelism A의 `../11a-parallelism-dp-tp/narrative.md`를 따릅니다. 조사 파일 `../../research/11-parallelism.md`의 3.3·3.5절에서 원문과 어긋난 문구는 5절에 정정 후보로 모았습니다.

결론부터 적습니다.

- 핵심 대상은 10개입니다. PP 갈래는 GPipe, 1F1B(PipeDream → PipeDream-Flush), Interleaved 1F1B(Megatron PTD-P), Zero Bubble PP이고, 두 갈래가 만나는 자리에 DualPipe가 있습니다. EP 갈래는 GShard, DeepSeek-V3 EP 통신(node-limited routing + DeepEP), Megatron-Core 1F1B all-to-all overlap, Comet, DeepSeek-V4 MegaMoE입니다. 10개 모두 원문에서 ①②④⑤를 채울 수 있습니다. ④에 통제 비교가 없는 대상은 GShard, DualPipe, DeepSeek-V3 EP 통신 셋이고, 화면에 "통제 비교 없음"과 headline을 조건과 함께 둡니다. ⑤가 원문 한계 절이 아니라 다른 문서(후속 논문·공식 저장소)에서 나온 대상은 DualPipe와 Comet입니다.
- deck 질문은 조사 파일 5절대로 "통신을 어떻게 숨기는가"입니다. PP 갈래는 stage 의존이 만드는 빈 시간(bubble)을, EP 갈래는 token all-to-all이 만드는 통신 시간을 계산 뒤로 숨겨 왔고, DualPipe가 두 문제를 한 schedule에서 다룹니다.
- 계보도 화살표는 10개를 둡니다. 연결 판정 대상은 8개이고, 2개는 "부품" 라벨로 판정에서 뺍니다. 주의할 화살표는 셋입니다. GPipe → 1F1B는 노드 안의 PipeDream(2018-06)이 GPipe(2018-11)보다 먼저 나왔으므로 화살표 끝을 PipeDream-Flush(2020)에 둡니다. DualPipe의 ①은 PP 갈래가 아니라 EP 설정(cross-node EP의 통신 : 계산 ≈ 1:1)에서 오므로 Zero Bubble → DualPipe는 "부품(B/W 분리)·대조" 라벨로 둡니다. GShard → DeepSeek-V3 EP와 GShard → Comet은 뒤 논문이 GShard를 EP의 원류로만 인용하고 ①은 자기 측정에서 가져오므로 출처 표기 조건부 PASS입니다.
- 통념 장 1순위는 Zero Bubble입니다. 원문 초록이 "pipeline bubbles which were deemed inevitable"이라고 통념을 세우고, 같은 GPU·같은 모델에서 1F1B 대비 처리량 +23%(비슷한 메모리)·+31%(메모리 완화)로 뒤집습니다. 2순위 MegaMoE는 원문이 통념 표지 없이 "대역폭만이 아니라 계산·통신 비율이 overlap을 정한다"고 쓰므로 근거 장 제목에만 반영하기를 권합니다.
- 장 구성은 39장인 A안을 추천합니다. 대안은 최소안 33장과, Parallel Folding을 핵심으로 올리는 확장안 41장입니다(4절).
- 정정 후보는 16건입니다(5절).

## 0. 근거 약어

원문은 arXiv PDF 전문(PyMuPDF로 텍스트 추출)과 공식 저장소 README·코드로 2026-12-22에 읽었습니다. fetch 요약에 기댄 칸은 없습니다. 절·표·그림 번호는 원문 번호입니다.

| 약어 | 원문 |
|---|---|
| [GPIPE] | GPipe, arXiv:1811.06965 v5. vault `Infrastructure/Parallelism/Pipeline-Parallelism/GPipe-Easy-Scaling-with-Micro-Batch-Pipeline-Parallelism.md` |
| [PD] | PipeDream, arXiv:1806.03377 v1(2018-06-08). SOSP 2019 판은 읽지 않음. vault `Infrastructure/Parallelism/Pipeline-Parallelism/PipeDream-Fast-and-Efficient-Pipeline-Parallel-DNN-Training.md` |
| [2BW] | Memory-Efficient Pipeline-Parallel DNN Training(PipeDream-2BW, PipeDream-Flush), arXiv:2006.09503 v3(ICML 2021) |
| [PTDP] | Efficient Large-Scale Language Model Training on GPU Clusters Using Megatron-LM, arXiv:2104.04473 v5 |
| [ZB] | Zero Bubble Pipeline Parallelism, arXiv:2401.10241 v1(2023-11-30) |
| [V3] | DeepSeek-V3 Technical Report, arXiv:2412.19437 |
| [DPR] | github deepseek-ai/DualPipe README(main), github deepseek-ai/profile-data README |
| [CUT] | Sea AI Lab, "DualPipe could be better without the Dual", hackmd.io/@ufotalent/r1lVXsa9Jg(2025-02-27). DualPipe README가 DualPipeV의 출처로 인용 |
| [GS] | GShard, arXiv:2006.16668 v1. vault `Infrastructure/Parallelism/Tensor-Parallelism/GShard.md` |
| [DEP] | github deepseek-ai/DeepEP README. V1은 커밋 `567632dd59`(2026-02-03) 판, V2는 커밋 `b306af06af`(2026-04-29, "Introducing EPv2") 판, 현재는 `091d508330`(V2.6) 판 |
| [MCM] | Scalable Training of Mixture-of-Experts Models with Megatron Core, arXiv:2603.07685 v2. vault `Infrastructure/Parallelism/MoE/Scalable-Training-of-Mixture-of-Experts-Models-with-Megatron-Core.md` |
| [COMET] | Comet, arXiv:2502.19811 v3 |
| [V4] | DeepSeek-V4, arXiv:2606.19348 v1(2026-04-26) §3.1 |
| [GTP] | Generalized Tensor Parallelism, arXiv:2611.32057 v2(A deck과의 연결에만 사용) |
| 선택 논문 | Chimera 2107.06925, PP with Controllable Memory 2405.15362, PipeOffload 2503.01328, DeepSpeed-MoE 2201.05596, Tutel 2206.03382, MegaBlocks 2211.15841, MoE Parallel Folding 2504.14960 v3, MegaScale-MoE 2505.11432, UCCL-EP 2512.19849, NCCL GIN 2511.15076, github deepseek-ai/EPLB README·`eplb.py` |

## 1. 서사 표

④는 통제 비교를 먼저 적고, 없으면 "통제 비교 없음"과 headline·조건을 적습니다. "미확인"은 원문에서 확인하지 못한 항목입니다.

### 핵심 대상 선정 근거

조사 파일에서 "필수"인 PP 6편·EP 10편을 후보로 두고 세 기준으로 나눴습니다. 첫째, deck 질문("통신을 어떻게 숨기는가")에 직접 답하는가. 둘째, 계보도에서 앞뒤 노드와 원문 근거로 이어지는가. 셋째, 논문당 2~3장 안에 다섯 박자가 들어가는가.

| 후보(조사 판정) | 처리 | 근거 |
|---|---|---|
| GPipe, Megatron PTD-P, Zero Bubble, DualPipe(필수) | 핵심 | PP 갈래의 bubble 문제를 차례로 이어받고, 뒤 논문 원문이 앞 방법을 출발점으로 밝힙니다 |
| PipeDream, PipeDream-2BW/Flush(필수 둘) | 핵심 한 노드 "1F1B" | 1F1B를 처음 낸 쪽은 PipeDream(비동기)이고 동기 학습에 맞춘 쪽은 PipeDream-Flush입니다. Megatron이 쓰는 것은 PipeDream-Flush이고([PTDP] §2.2.1), ①(GPipe와 PipeDream의 한계)을 한 원문([2BW] §1)이 함께 세우므로 A deck의 "분해형 overlap" 묶음처럼 한 노드로 둡니다 |
| GShard(필수) | 핵심 | EP와 all-to-all dispatch·combine의 원류입니다. FFN·MoE deck(`../07-ffn-moe/`)이 gate·aux loss를 다루므로 이 deck은 expert 분할과 all-to-all 비용만 다룹니다 |
| DeepSeek-V3 EP 설계, DeepEP(필수 둘) | 핵심 한 노드 "DeepSeek-V3 EP 통신" | node-limited routing과 IB → NVLink 2단 dispatch kernel은 [V3] §2.1.2·§3.2.2에 있고, 그 공개 구현이 DeepEP입니다. 논문이 없는 DeepEP는 README의 성능 표로 ④를 채웁니다 |
| Megatron Core MoE 보고서(필수) | 핵심 "Megatron-Core 1F1B all-to-all overlap" | [MCM] §4.2.3이 DeepEP 뒤에도 남은 all-to-all 30~40%를 1F1B 안 FWD-BWD 병합으로 5% 미만으로 줄이고, DualPipe를 직접 비교 대상으로 씁니다. 보고서 전체(세 벽, FP8 등)는 다루지 않습니다 |
| Comet(선택) | 핵심으로 올림 | [V4] §3.1 Fig. 5가 MegaMoE의 직전 방법으로 Comet을 지목합니다. 같은 Megatron-LM 위에서 MoE 층만 바꾼 통제 비교가 있습니다 |
| DeepSeek-V4 MegaMoE(필수) | 핵심 | EP 통신을 한 kernel 안 wave pipeline으로 숨기는 2026년 방법입니다 |
| MoE Parallel Folding(필수) | 선택(확장안에서 핵심) | 기여가 통신을 숨기는 것이 아니라 통신 그룹을 NVLink 안으로 접는 mapping이고, 계보 안에서 앞뒤 핵심 노드와 원문 화살표가 없습니다. 통제 비교(Table 1, Fig. 6)가 좋아 확장안에서 핵심 2장으로 올릴 수 있습니다 |
| EPLB(필수) | 선택 | 추론 배치의 부하 균형 도구이고 README에 수치가 없습니다. [V3] §3.4의 redundant expert 서술이 원문입니다 |
| Switch Transformer, MegaBlocks, DeepSpeed-MoE(필수) | 선택 | Switch는 FFN·MoE deck이 다룹니다. MegaBlocks는 expert 계산(dropless) 쪽이고 실험이 단일 노드 8 GPU입니다. DeepSpeed-MoE의 hierarchical all-to-all은 추론 시스템 절(§5.3)의 기여이고 [V3]가 인용하지 않습니다 |
| Chimera, Controllable Memory, DualPipeV, PipeOffload, Tutel, MegaScale-MoE, Hybrid-EP, UCCL-EP, NCCL GIN(선택) | 선택 | ①② 한 줄로 갈래 묶음에 둡니다. DualPipeV는 DualPipe의 ⑤에서도 다룹니다 |
| Seq1F1B·SlimPipe, FasterMoE, FlashMoE(선택·인용만) | 제외 | 원문을 읽지 않아 ①②를 쓸 수 없습니다(6절 아래 "검증 불가 칸") |

### GPipe (Huang 2018, arXiv:1811.06965)

| 박자 | 내용 | 근거 |
|---|---|---|
| ① | 한 가속기 메모리를 넘는 모델을 나누는 효율적인 model parallelism은 architecture마다 따로 만들어야 했습니다. layer를 장치에 나누기만 하는 naive model parallelism은 층 사이 순차 의존 때문에 한 번에 장치 하나만 일합니다. 비동기 PipeDream은 weight staleness를 막으려 장치마다 weight 사본을 여러 벌 둬야 해 큰 모델로 키우기 어렵습니다 | §1 "most efficient model-parallel algorithms are architecture and task-specific", Fig. 2(b) "severe under-utilization due to the sequential dependency", §6 "PipeDream requires maintaining multiple versioned copies" |
| ② | mini-batch를 micro-batch로 쪼개면 서로 다른 장치가 서로 다른 micro-batch를 동시에 처리하고, gradient를 mini-batch 끝에 모아 한 번 적용하면 partition 수와 관계없이 동기 학습과 같은 update가 됩니다 | §1 "gradient updates using GPipe are consistent regardless of the number of partitions", Fig. 2(c) |
| ③ | layer를 K개 cell로 나눠 cell마다 장치 하나, mini-batch N을 M개 micro-batch로 나눠 모든 forward 뒤 모든 backward(flush). bubble은 O((K−1)/(M+K−1)). re-materialization으로 장치는 경계 activation만 저장하고 backward에서 다시 계산해 peak activation이 O(N + L/K · N/M)가 됩니다. 통신은 cell 경계 activation뿐입니다 | §2.2, §2.3 |
| ④ | 통제 비교(같은 모델에서 M·K만 바꿈, TPU): Transformer-48은 K = 8일 때 M = 1에서 1.3, M = 4에서 4.8, M = 32에서 6.3(K = 2·M = 1 기준 정규화 처리량). M ≥ 4K이면 bubble이 거의 무시됩니다. NVLink 없는 P100(M = 32)에서도 K = 2 → 8에 Transformer 3.3배, AmoebaNet 2.7배입니다. 최대 모델은 TPUv3 128장에서 Transformer 83.9B(한 장의 298배)입니다 | §3 Table 2, Table 3, Table 1 |
| ⑤ | bubble을 무시하려면 M ≥ 4K가 필요하고 M이 작으면 bubble이 커집니다. re-materialization을 해도 경계 activation O(N) 항이 남고 backward마다 forward를 다시 계산합니다. layer 하나는 한 장치에 들어가야 하고, BatchNorm처럼 batch 전체 통계를 쓰는 층은 micro-batch 분할이 복잡하며, layer 비용이 고르지 않으면 load imbalance가 생깁니다 | §2.3 "negligible when M ≥ 4 × K", "O(N + L/K × N/M)", §6 "assumes that a single layer fits", "BatchNorm" |

### 1F1B: PipeDream (Harlap 2018, arXiv:1806.03377) → PipeDream-Flush (Narayanan 2020, arXiv:2006.09503)

1F1B를 처음 낸 PipeDream(비동기, weight stashing)과 그것을 동기 학습으로 바꾼 PipeDream-Flush를 한 노드로 묶습니다. Megatron 비-interleaved schedule이 PipeDream-Flush입니다([PTDP] §2.2.1). PipeDream arXiv v1(2018-06)은 GPipe(2018-11)보다 앞서므로 GPipe에서 오는 화살표는 PipeDream-Flush에 닿습니다.

| 박자 | 내용 | 근거 |
|---|---|---|
| ① | GPipe는 weight를 한 벌만 두지만 batch마다 pipeline을 비워(flush) 자원이 놀고, flush 비용을 줄이려고 micro-batch 수 m을 키우면 m에 비례하는 activation을 보관해야 합니다. 그래서 GPipe는 늘 recompute를 써야 하고 recompute는 처리량을 약 33% 낮춥니다. PipeDream은 flush 없이 처리량이 높지만 weight를 최악 d벌(pipeline 깊이) 보관해 큰 모델이 메모리에 들어가지 않습니다 | [2BW] §1 "these flushes limit overall throughput", "stores multiple weight versions … making the training of large models infeasible", §2 "GPipe needs to maintain activation stashes proportional to the batch size", §3.1 "reduces throughput by about 33%" |
| ② | steady state에서 forward 하나와 backward 하나를 번갈아 하면 backward가 일찍 시작되어 activation이 빨리 풀리므로 보관하는 micro-batch가 pipeline 깊이 이하로 묶이고, batch 끝 flush를 유지하면 weight 한 벌로 동기 학습 update(W(t+1) = W(t) − ν∇f(W(t)))가 됩니다 | [2BW] §3.2 "reuses the 1F1B schedule from PipeDream … but maintains a single weight version", [PD] §3.3 "1F1B ensures that no GPU is idle in steady state" |
| ③ | warm-up(stage마다 다른 수의 forward) → steady 1F1B → cool-down(남은 backward). 보관하는 input activation은 GPipe m개 대 PipeDream-Flush d개 이하입니다. recompute를 켠 GPipe의 메모리는 \|W\|/d + \|A_total(b)\|/d + m\|A_input(b)\|입니다. PipeDream 원형은 같은 1F1B에 weight stashing(micro-batch마다 forward에 쓴 weight를 보관)을 더한 비동기 방식입니다 | [2BW] §3.1, §3.2 Fig. 3, [PTDP] §2.2.1 Fig. 4(위), [PD] §3.3 Fig. 8, §3.4 |
| ④ | 통제 비교(같은 batch, GPT 2.2B·3.8B, V100 16 GB 8장·64장, recompute 켬): GPipe는 activation 보관이 많아 받을 수 있는 micro-batch가 적고 bubble이 커져 PipeDream-Flush보다 낮은 batch에서 2.1배, 높은 batch에서 3배 느립니다. GPT 2.2B·V100 8장에서 GPipe는 batch 64에서 OOM이고 PipeDream-Flush는 들어갑니다. PipeDream(비동기)의 headline은 DP 대비 time-to-accuracy 최대 5배입니다 | [2BW] §5.2 Fig. 6, §5.3 Fig. 7, [PD] 초록 |
| ⑤ | bubble 시간은 GPipe와 같습니다((p−1)/m). 줄이려면 m ≫ p가 필요해 batch가 커지고, worker가 많으면 g = 1이어도 batch가 b·w·d로 커져 gradient accumulation을 더할 여유가 없습니다. 아주 작은 batch만 허용하는 모델에는 맞지 않습니다 | [PTDP] §2.2.1 "The time spent in the bubble is the same for this new schedule", [2BW] §5.2 "For a large number of workers (≫64), the batch size is high even with g = 1", 관련 연구 절 "may not be viable" |

### Interleaved 1F1B (Narayanan 2021, Megatron PTD-P, arXiv:2104.04473)

| 박자 | 내용 | 근거 |
|---|---|---|
| ① | TP는 DGX A100 한 대(8장) 안 20B까지는 잘 되지만, 그보다 크면 all-reduce가 느린 노드 간 링크를 지나고 GEMM이 작아집니다. 노드 간은 PP로 나눠야 하는데 동기 학습을 위한 flush 때문에 시간의 최대 50%가 bubble이고, 이를 줄이려면 batch를 키워야 합니다. PipeDream-Flush의 bubble 비율은 (p−1)/m 그대로입니다 | §1 "works well for models of sizes up to 20 billion parameters", "As much as 50% of time can be spent flushing the pipeline", §2.2.1 |
| ② | 장치 하나가 연속 layer 한 덩어리 대신 떨어진 layer 덩어리(model chunk) v개를 맡으면 chunk 하나의 forward·backward가 t_f/v·t_b/v로 짧아지므로, 같은 1F1B 흐름에서 flush가 일찍 끝나 bubble이 1/v가 됩니다 | §2.2.2 "each device can perform computation for multiple subsets of layers", "reduces the bubble time by v" |
| ③ | 예: 장치 1이 layer 1·2·9·10, 장치 2가 3·4·11·12. bubble t_pb = (p−1)(t_f + t_b)/v, 비율 (1/v)·(p−1)/m. m은 p의 배수여야 합니다. 통신량이 v배가 되므로 scatter/gather 최적화(노드 간에는 1/t 조각만 보내고 노드 안에서 all-gather)로 IB 카드 8장을 나눠 씁니다. 배치 규칙은 TP를 노드 안 g장까지, 그 위는 PP입니다 | §2.2.2 Fig. 4(아래), §4.1 Fig. 9, §3.2 Takeaway #1 |
| ④ | 통제 비교(GPT-3 175B, A100 96장, batch만 바꿈): interleaved + scatter/gather가 비-interleaved보다 GPU당 처리량이 높고, batch가 커지면 차이가 줄어듭니다(초록 "10+%", 그림 값은 미확인). scatter/gather만 켜고 끈 비교에서 통신이 많은 설정(큰 batch + interleaving) 처리량이 최대 11% 오릅니다. headline은 1T GPT, A100 3,072장에서 502 PFLOP/s(GPU당 163 TFLOP/s, peak의 52%)입니다 | 초록, §5.3.2 Fig. 12, §5.7 Fig. 18, §1 |
| ⑤ | 통신량이 v배이고, batch가 커지면 비-interleaved가 따라잡으며 scatter/gather 없이는 큰 batch에서 오히려 느립니다. bubble은 (1/v)·(p−1)/m로 남고, flush를 없애는 비동기 방식은 future work로 미룹니다. 원문은 메모리를 "comparable"이라 쓰지만 [ZB] Table 4 측정에서 1F1B-I는 1F1B보다 메모리가 큽니다(1.5B·8 GPU에서 40 GB 대 30 GB) | §2.2.2 "the amount of communication also increases by v", §5.3.2, §2.2 "We defer consideration of such schemes to future work", [ZB] §1 "at the cost of more communication and higher peak memory", Table 4 |

### Zero Bubble PP (Qi 2023, arXiv:2401.10241)

| 박자 | 내용 | 근거 |
|---|---|---|
| ① | 층 사이 의존 때문에 bubble은 피할 수 없다고 여겨졌습니다. GPipe식으로 micro-batch를 늘리면 메모리가 늘고 recompute는 약 20% overhead, 비동기 PP는 정확한 최적화 semantics를 잃고, 1F1B-I는 bubble을 줄이는 대신 통신과 peak memory가 늡니다. 동기 학습에서 남은 bubble이 여전히 PP의 가장 큰 문제입니다 | 초록 "pipeline bubbles which were deemed inevitable", §1 "computation overhead of around 20%", "at the cost of more communication and higher peak memory", "the remaining bubbles still pose the largest issue" |
| ② | backward는 입력 gradient(B)와 weight gradient(W) 두 계산인데 stage를 건너 의존하는 것은 B뿐이므로, W를 같은 stage에서 B 뒤 아무 때나 두어 bubble 자리를 채울 수 있습니다 | §1 "B at the layer i − 1 depends on W at the layer i", §2 "W can be flexibly scheduled anywhere after the corresponding B of the same stage" |
| ③ | layer당 FLOPs는 F sbh(24h + 4s), B sbh(24h + 8s), W sbh(24h)로 T_W < T_F < T_B, T_B + T_W = 2T_F입니다. bubble은 1F1B (p−1)(T_F + T_B + T_W), ZB-H1 (p−1)(T_F + T_B − T_W)(peak pM_B, 1F1B와 같음), ZB-H2 (p−1)(T_F + T_B − 2T_W)(peak (2p−1)M_B)입니다. 실제 T와 T_comm·메모리 한도로 schedule을 찾는 heuristic(ZB-1p는 pM_B, ZB-2p는 2pM_B 한도)과, optimizer step 앞 all-reduce(grad norm·NaN 검사)를 사후 검증 + rollback으로 바꾸는 장치를 둡니다. ZB-V는 chunk 2개를 V자로 배치해 1F1B 메모리로 zero bubble(T_F = T_B = T_W 가정)을 냅니다 | §2.3 Table 1·2, §3.1, §4 Fig. 4, §6 Fig. 8 |
| ④ | 통제 비교(A100 80G 최대 32장, Megatron-LM, 같은 모델·m): 28.3B·32장·m = 96에서 GPU당 samples/s가 1F1B 0.76, 1F1B-I 0.82, ZB-1p 0.87(메모리 44 GB 대 1F1B 43 GB), ZB-2p 0.99(74 GB)입니다. 같은 설정의 bubble rate(측정한 T로 계산)는 1F1B 0.2646, 1F1B-I 0.1493, ZB-2p 0.0038입니다. 초록 headline은 비슷한 메모리에서 1F1B 대비 최대 23%, 메모리를 풀면 31%입니다 | §5.2 Fig. 5·Table 4, §5.3 Table 5, 초록 |
| ⑤ | 거의 zero bubble인 ZB-2p는 activation 한도가 2pM_B로 1F1B의 2배이고(측정 메모리는 74/43 = 1.7배), 1F1B 메모리의 ZB-V는 T_F = T_B = T_W일 때만 zero bubble입니다. optimizer 동기화를 건너뛰는 장치는 NaN·clipping이 드물다는 가정에 기대고 드물게 rollback합니다. schedule이 다루는 통신은 stage 사이 P2P(T_comm)뿐이고, 원문은 PP를 DP·TP·ZeRO와 직교하는 부분으로만 다룹니다 | §2·§3 ZB-2p 정의(한도 2pM_B), Table 4, §7 "achieves zero bubble when T_F = T_B = T_W", §4, §3, §1 "orthogonal to DP, TP and ZeRO" |

### DualPipe (DeepSeek-V3 2024, arXiv:2412.19437 §3.2.1, github deepseek-ai/DualPipe)

| 박자 | 내용 | 근거 |
|---|---|---|
| ① | DeepSeek-V3는 PP 16, 8노드에 걸친 EP 64, ZeRO-1 DP로 TP 없이 학습합니다. 노드를 건너는 EP 통신 때문에 계산 대 통신 비율이 약 1:1입니다. 출처는 앞 PP 방법이 아니라 이 EP 설정입니다 | [V3] §3.2 "16-way Pipeline Parallelism … 64-way Expert Parallelism … spanning 8 nodes", §3.2.1 "an inefficient computation-to-communication ratio of approximately 1:1" |
| ② | forward chunk 하나와 backward chunk 하나를 한 쌍으로 묶어 그 안의 계산과 통신 부품을 재배열하고 SM을 통신과 계산에 나눠 주면, all-to-all과 PP 통신이 다른 쪽 계산 뒤에 완전히 숨습니다 | [V3] §3.2.1 "overlap the computation and communication within a pair of individual forward and backward chunks", Fig. 4 "Both all-to-all and PP communication can be fully hidden" |
| ③ | chunk를 attention, all-to-all dispatch, MLP, all-to-all combine으로 나누고, backward의 attention·MLP는 Zero Bubble처럼 B(입력)·W(weight)로 다시 나눕니다. 양 끝에서 micro-batch를 동시에 넣는 양방향 schedule(8 PP rank, 20 micro-batch 예)이고, bubble은 (PP/2 − 1)(F&B + B − 3W)로 1F1B (PP−1)(F+B), ZB1P (PP−1)(F+B−2W)보다 작습니다. parameter는 2벌, activation은 PP+1입니다. Chimera와 달리 stage 수와 micro-batch 수가 2로 나뉘기만 하면 됩니다 | [V3] §3.2.1 Fig. 4·5·Table 2, [DPR] 표 |
| ④ | 통제 비교 없음. 근거는 Table 2의 분석식과 Fig. 4의 배치입니다. 공개 profile(EP64, TP1, 4K seq)은 chunk 한 쌍의 overlap을 보이지만 완전히 균형 잡힌 routing을 모사하고 PP 통신을 뺐습니다. 원문은 계산 대 통신 비율을 유지하면 노드를 건너는 fine-grained expert에서도 all-to-all overhead가 거의 0이라고 주장합니다 | [V3] §3.2.1 Table 2, [DPR] profile-data README "we simulate an absolutely balanced MoE routing strategy", "the PP communication is not included" |
| ⑤ | parameter를 2벌 보관합니다(원문은 EP가 커서 부담이 작다고 씀). 통신 SM 비율을 손으로 맞추고, 통신 kernel이 SM을 덜 쓰도록 전용 kernel을 따로 만들어야 합니다([V3] §3.2.2 첫 문장). Sea AI Lab은 Dual이 parameter 중복만 낳는다며 반으로 잘라 V자로 접은 Cut-in-half를 냈고 DualPipe 저장소가 DualPipeV로 받았습니다(같은 장치 수 기준 parameter 1×, PP 통신 2×). Megatron-Core는 DualPipe의 schedule이 복잡하다며 1F1B 위에서 같은 효과를 냅니다 | [V3] §3.2.1 "requires keeping two copies of the model parameters", §3.2.2, [CUT] Table 1, [DPR] "DualPipeV", [MCM] §4.2.3 "Matches DualPipe's design but avoids complex scheduling" |

### GShard (Lepikhin 2020, arXiv:2006.16668)

FFN·MoE deck이 gate·aux loss를 다루므로 이 deck은 expert 분할, all-to-all, 규모별 비용만 씁니다.

| 박자 | 내용 | 근거 |
|---|---|---|
| ① | 모델을 깊이·폭으로 그냥 키우면 step 시간이 적어도 선형으로 늘고, layer weight를 장치에 나누는 model parallelism은 통신과 장치 유휴를 낳아 장치를 늘려도 초선형 비용을 해결하지 못합니다. dense 2.3B Transformer는 GPipe로 TPU v3 2,048장에서 6주(235.5 core-year)가 걸렸습니다 | §1.1 "Super-linear scaling of computation cost vs model size", Fig. 1 캡션 |
| ② | token마다 일부 expert만 계산하는 MoE에서 expert 수 E를 장치 수 D에 비례시켜 장치마다 expert를 나눠 두면, 장치당 계산은 O(1)로 고정되고 남는 비용은 token을 expert가 있는 장치로 보내고 돌려받는 all-to-all뿐이며 그 비용은 O(√D)로 완만히 늡니다 | §3.1 "FLOPS/D could be considered O(1)", "it grows at a modest rate O(√D)" |
| ③ | top-2 gating, expert capacity O(N/E)(넘친 token은 residual로 통과), batch를 G개 group으로 나눠 group마다 expert당 2N/(G·E)까지, aux loss, 둘째 expert random routing. dispatch는 einsum "GSEC,GSM → EGCM" 뒤 G축 분할을 E축 분할로 바꾸는 AllToAll, combine은 반대입니다. MoE가 아닌 층은 복제합니다 | §2.2, §3.1 Algorithm 2, §3.2, §5.3 "AllToAll is used in resharding" |
| ④ | 통제 비교 없음. headline: MoE를 37.5B → 600B(16배)로 키울 때 학습 비용은 6 → 22 TPU v3 core-year(3.6배)이고, 600B는 2,048장에서 4일입니다. 128 → 2,048 expert(16배)에서 장치 시간은 1.7배 늘고 roofline 대비 70% 이상 → 48%입니다. 장치당 메모리는 expert 수와 관계없이 거의 일정합니다 | Fig. 1 캡션, §5 첫 문단, §5.2 Fig. 8, §5.1 Fig. 7 |
| ⑤ | all-to-all이 gating에서 가장 큰 몫이고, expert 128 → 2,048에서 실행 시간이 약 3.75배, MoE·Transformer 층 시간 중 비중이 16% → 36%로 커집니다. group당 capacity C = O(1/D)가 1 이상이어야 해 무한히 키울 수 없고, capacity를 넘은 token은 expert 계산을 건너뜁니다. 실험은 TPU 위 XLA SPMD입니다 | §5.2 "their proportion of execution time … increases from 16% to 36%", "This setup cannot scale indefinitely, since C needs to be at least 1", §2.2 |

### DeepSeek-V3 EP 통신: node-limited routing + DeepEP (arXiv:2412.19437 §2.1.2·§3.2.2, github deepseek-ai/DeepEP)

학술 서술([V3])과 공개 구현(DeepEP README)을 한 노드로 묶습니다. DeepEP README는 "구현이 논문과 조금 다를 수 있다"고 적습니다([DEP] V1 "Notice").

| 박자 | 내용 | 근거 |
|---|---|---|
| ① | 노드를 건너는 EP에서 노드 안 NVLink는 160 GB/s, 노드 간 IB는 50 GB/s로 약 3.2배 차이 나고, 통신 kernel이 계산과 SM을 나눠 써야 합니다. EP 통신 때문에 계산 대 통신이 약 1:1입니다. 출처는 GShard의 한계가 아니라 이 클러스터 설정이며, 원문은 GShard를 EP의 원류로만 인용합니다 | [V3] §3.2.2 "NVLink offers a bandwidth of 160 GB/s, roughly 3.2 times that of IB (50 GB/s)", "conserve the number of SMs dedicated to communication", §3.2.1, §3.2 "(Lepikhin et al., 2021)" |
| ② | token이 가는 노드 수를 최대 M = 4로 묶고, IB로는 대상 노드의 같은 index GPU에 한 번만 보낸 뒤 노드 안에서 NVLink로 expert GPU에 넘기면 IB 트래픽이 줄고 IB와 NVLink 전송이 겹쳐, SM 20개로 두 대역폭을 다 씁니다 | [V3] §3.2.2 "we limit each token to be dispatched to at most 4 nodes", "communications via IB and NVLink are fully overlapped", "only 20 SMs are sufficient" |
| ③ | node-limited routing은 노드마다 그 노드 expert의 상위 K_r/M affinity 합으로 노드 M개를 먼저 고릅니다. SM 20개를 통신 채널 10개로 나누고 warp specialization으로 dispatch(IB 송신, IB → NVLink 전달, NVLink 수신)와 combine(반대 + 누적)을 warp에 나눕니다. 노드당 평균 3.2 expert를 추가 비용 없이 고르므로 같은 통신 비용에 expert를 8개에서 13개까지 늘릴 수 있다고 씁니다. DeepEP는 이를 normal kernel(NVLink + RDMA 전달, FP8 dispatch · BF16 combine)로, 추론 decode용으로는 순수 RDMA low-latency kernel과 SM을 쓰지 않는 수신 hook(V1)으로 공개했습니다 | [V3] §2.1.2 "Node-Limited Routing", §3.2.2, §4.2 "M = 4", [DEP] V1 README 첫 문단·"two-micro-batch overlapping" |
| ④ | 통제 비교 없음. headline(DeepEP V1, H800 · CX7 400 Gb/s, 4,096 token, hidden 7,168, top-8, FP8 dispatch · BF16 combine): 노드 안 EP8 dispatch 153 GB/s · combine 158 GB/s(NVLink 최대 약 160), 노드 간 EP16~64 43~58 GB/s(RDMA 최대 약 50). low-latency(128 token)는 EP8 dispatch 77 µs, EP256 194 µs입니다. V2는 V1 대비 peak 최대 1.3배, SM 최대 4배 절감(V3식 학습에서 SM 24 → 4~6)이라고 씁니다. 같은 token 기반 원리의 Hybrid-EP가 all-to-all(원문 표기)과 같은 조건에서 비교한 값은 [MCM] Table 7에 있습니다(H100 EP64 dispatch 4,626 대 9,164 µs) | [DEP] V1 README "Performance" 두 표, V2 README "Comparing with V1, V2 achieves up to 1.3x peak performance, while saving up to 4x SM count", [MCM] §4.2.2 Table 7 |
| ⑤ | 통신에 H800 SM 132개 중 20개를 써 계산 처리량을 깎고, 그동안 tensor core는 놀아 원문은 통신을 SM에서 떼는 하드웨어를 요청합니다. 대역폭을 다 써도 all-to-all은 critical path에 남습니다. Megatron-Core 측정에서 DeepEP를 써도 DeepSeek-V3 EP64에서 all-to-all이 iteration의 30~40%이고, DeepEP의 SM 20개가 GEMM 효율을 약 20% 깎습니다 | [V3] §3.5.1 "we allocate 20 out of the 132 SMs … which will limit the computational throughput", "tensor cores remain entirely under-utilized", [MCM] §4.2.3 "can still account for 30–40% of iteration time", "introduces roughly 20% GEMM-efficiency overhead" |

### Megatron-Core 1F1B all-to-all overlap (NVIDIA 2026, arXiv:2603.07685 §4.2.3)

| 박자 | 내용 | 근거 |
|---|---|---|
| ① | DeepEP·HybridEP로 대역폭을 다 써도 all-to-all은 critical path에 남아, DeepSeek-V3 EP64에서 iteration의 30~40%를 차지합니다. cross-node EP 통신이 layer 시간의 약 절반인데 옆 GEMM은 짧아 숨길 곳이 없습니다. DeepSeek-V3는 forward에만 MoE 층 58개 × 2 = 116번의 dispatch·combine을 냅니다. DualPipe는 같은 문제를 풀지만 schedule이 복잡합니다 | §4.2.1 "116 dispatch/combine operations per forward pass", §4.2.3 "all-to-all still lies on the end-to-end critical path … 30–40% of iteration time", "cross-node EP communication can consume about half of layer time", "avoids complex scheduling" |
| ② | 독립된 일이 overlap 창에 충분하면 all-to-all을 숨길 수 있으므로, 표준 1F1B에서 이웃한 두 micro-batch의 forward와 backward를 한 단위로 합치면 한 쪽의 all-to-all이 다른 쪽의 attention·MLP 뒤에 숨고, forward activation을 backward가 그대로 쓰므로 메모리가 늘지 않습니다 | §4.2.3 "all-to-all latency can be hidden behind computation when enough independent work exists in the overlap window", "Merged FWD-BWD … No additional memory overhead", "DualPipe-like … bidirectional schedule built on top of standard 1F1B" |
| ③ | 계산 stream과 통신 stream을 나누고, backward MLP를 weight gradient(W/mlp)와 data gradient(D/mlp)로 나눠 B/dispatch의 의존을 끊어 W/mlp가 F/mlp와 함께 B/dispatch를 숨기게 합니다. interleaved PP와 합칠 때는 warm-up 끝에 micro-batch 하나를 더 돌려 이웃 FWD/BWD가 같은 micro-batch가 되지 않게 합니다. 대안 FWD-FWD 병합은 peak activation이 2배입니다 | §4.2.3 Fig. 16·17·18·19 |
| ④ | 통제 비교(DeepSeek-V3, H100, 같은 학습에서 baseline 대 1F1B FWD-BWD + W/D split): EP 통신이 DeepEP 적용 후 iteration의 30~40%에서 5% 미만으로 줄고, expert 통신 지연의 93%를 겹칩니다. dispatcher·overlap·interleaved PP·flexible VPP를 합쳐 all-to-all 몫이 10% 미만입니다. DualPipeV와의 비교는 정성적입니다(VPP가 크면 1F1B가 빠르고, PP·micro-batch가 크면 차이가 줄어듦) | §4.2.3 "reduce EP communication overhead from 30–40% (after DeepEP) to under 5%", "93% overlap ratio", §4.2.4 "under 10%" |
| ⑤ | 첫 FWD와 마지막 BWD의 all-to-all은 숨지 못합니다. all-to-all용으로 SM을 떼면 GEMM 효율이 떨어지고(DeepEP SM 20개에 약 20%), 이득은 micro-batch 수와 all-to-all 비중에 달려 있습니다. 통신을 숨기고 나면 작은 expert GEMM과 host overhead라는 계산 효율의 벽이 드러납니다 | §4.2.3 "The first FWD and last BWD remain on the end-to-end critical path", "SM Carve-out Overhead", §4.2.4 "Compute Efficiency Wall" |

### Comet (Zhang 2025, arXiv:2502.19811)

| 박자 | 내용 | 근거 |
|---|---|---|
| ① | Mixtral-8x7B·Qwen2-MoE·Phi3.5-MoE를 H800 8장, Megatron-LM으로 돌리면 forward에서 장치 간 통신이 평균 47%입니다. 기존 방법(Tutel·FasterMoE 등)은 입력을 chunk로 나눠 통신과 expert 계산을 pipeline하지만 chunk가 작을수록 expert GEMM 효율이 떨어지고(t1 + t2 > t), 첫 수신과 마지막 송신은 겹치지 못하며, stream을 나눈 kernel은 실행 시점이 어긋납니다. 원문은 GShard를 EP의 원류로만 인용하고 이 수치는 자기 측정입니다 | 초록 "can occupy 47% time", §1 Fig. 1(a)(b), "the total compute time of experts after partitioning t1 + t2 exceeds the original time t", §1 "[13]" |
| ② | MoE 층은 통신 → 계산, 계산 → 통신 두 producer-consumer pipeline이 공유 tensor로 이어진 구조이므로, 공유 tensor를 특정 차원으로 쪼개고 계산 순서를 바꾸면 GEMM 효율을 잃지 않고 한 융합 kernel 안에서 통신을 잘게 겹칠 수 있습니다 | §3 "two distinct producer-consumer pipelines … linked through a shared buffer", "Decomposing the shared tensors along specific dimensions … rescheduling the computations" |
| ③ | 공유 tensor 기반 의존 해소(분해 + 재배열)와 적응형 thread block 배정(융합 kernel의 block n개를 통신 producer n_p와 계산 consumer n_c로 나누고 입력 shape·모델에 따라 분할점 조정). 통신 버퍼는 NVSHMEM 2MN(BF16)입니다. Megatron-LM에 통합했습니다 | §3.1, §3.2.2, §5.5 Table 3 |
| ④ | 통제 비교(같은 Megatron-LM에서 MoE 층만 교체, H800 8장 NVLink): end-to-end 지연이 Megatron-Cutlass 대비 34.1%, Megatron-TE 42.6%, FasterMoE 44.4%, Tutel 31.8% 줄고, 통신 지연을 평균 86.5% 숨깁니다(FasterMoE 29.2%, Tutel 68.6%). headline은 MoE 층 하나 1.96배, end-to-end 평균 1.71배이고, PCIe L20 8장에서도 1.19~1.46배입니다 | §5.2 Fig. 9, §5.3 Fig. 11, 초록, §5.4 Fig. 14 |
| ⑤ | 원문에 한계 절은 없습니다. 실험은 모두 단일 노드 8 GPU이고 노드 간 EP는 측정하지 않았습니다. 부하 불균형이 커지면 지연이 늘고, block 분할점을 shape마다 맞춰야 합니다. DeepSeek-V4는 Comet이 Dispatch와 Linear-1, Linear-2와 Combine을 따로 겹쳐 이론 가속이 1.42배에 그친다고 지적합니다 | §5.1 "a server equipped with 8 Nvidia H800 GPUs", §5.4 Fig. 14 왼쪽, §3.2.2, [V4] §3.1 Fig. 5 |

### DeepSeek-V4 MegaMoE (DeepSeek-AI 2026, arXiv:2606.19348 §3.1)

| 박자 | 내용 | 근거 |
|---|---|---|
| ① | EP는 복잡한 노드 간 통신으로 대역폭과 지연에 큰 요구를 둡니다. 직전 방법 Comet은 Dispatch와 Linear-1, Linear-2와 Combine을 따로 겹쳐 DeepSeek-V4-Flash 설정에서 이론 가속이 1.42배입니다 | §3.1 "EP requires complex inter-node communication and imposes substantial demands on interconnect bandwidth and latency", Fig. 5 "Comet … overlaps Dispatch with Linear-1, and Linear-2 with Combine, separately" |
| ② | 한 MoE 층 안에서 통신 시간의 합이 계산보다 짧으므로, 통신과 계산을 한 pipeline kernel로 합치면 계산이 병목으로 남아 더 낮은 대역폭에서도 end-to-end 성능이 유지됩니다. expert를 wave로 나누면 한 wave의 token이 도착하는 즉시 계산을 시작할 수 있습니다 | §3.1 "the total time of communication is less than that of the computation", "the system can tolerate lower interconnect bandwidth", "As soon as all experts within the wave have completed their communication, computation can commence immediately" |
| ③ | MoE 층 = Dispatch(all-to-all) → Linear-1 → SwiGLU + FP8 cast → Linear-2 → Combine(all-to-all). steady state에서 현재 wave 계산, 다음 wave token 전송, 끝난 expert 결과 송신이 동시에 돕니다. dispatch는 원격 GPU activation을 읽어 오는 pull 방식입니다. 완전 overlap 조건은 C/B ≤ V_comp/V_comm이고 V4-Pro는 token-expert 쌍당 6hd FLOPs 대 3h bytes라 C/B ≤ 2d = 6,144 FLOPs/Byte(1 GB/s가 6.1 TFLOP/s를 숨김)입니다. DeepGEMM 안 mega-kernel "MegaMoE"로 공개했습니다 | §3.1 Fig. 5, "Computation-Communication Ratio", "Communication Primitives", 각주 2 |
| ④ | 통제 비교(non-fused baseline 대비, baseline 구성은 미확인): NVIDIA GPU와 Ascend NPU에서 일반 추론 1.50~1.73배, RL rollout·고속 agent serving 같은 지연 민감 경우 최대 1.96배입니다. 이론 가속(V4-Flash)은 naive 대비 Comet 1.42배, 이 방법 1.92배입니다. 학습에서의 측정은 §3.1에 없습니다 | §3.1 "Performance and Open-Sourced Mega-Kernel", Fig. 5 |
| ⑤ | 완전 overlap은 C/B ≤ 2d일 때만 성립하고, 계산·메모리·네트워크를 동시에 최대로 쓰면 전력 throttling이 성능을 깎습니다. GPU 간 신호 지연이 커 push 대신 pull을 썼고, SwiGLU의 지수·나눗셈이 GEMM pipeline을 멈추게 해 저비용 activation을 제안합니다. 근거가 추론 작업에 한정됩니다 | §3.1 "Observations and Proposals" 네 항목 |

### 선택 논문(이름과 ①② 한 줄, 계보도·요약표의 갈래 묶음으로만)

| 갈래 | 논문 | 출발점 | ① / ② | 근거 |
|---|---|---|---|---|
| PP: 양방향·V자 schedule | Chimera (2021, arXiv:2107.06925) | 동기 1F1B 계열 | 최신 동기 pipeline의 bubble / 방향이 반대인 두 pipeline을 한 장치 묶음에 겹쳐 bubble 최대 50% 감소(model replica 2벌). DualPipe가 비교 대상으로 인용 | 초록, 본문 "maintains two model replicas", [V3] §3.2.1 |
| PP: 양방향·V자 schedule | PP with Controllable Memory (2024, arXiv:2405.15362) | 1F1B·ZB | 기존 schedule 대부분이 메모리 비효율(building block 수명이 peak를 정함) / V자 building block으로 activation을 1F1B의 1/2·1/3로, 같은 메모리로 거의 zero bubble | 초록 |
| PP: 양방향·V자 schedule | DualPipeV / Cut-in-half (2025, Sea AI Lab blog, DualPipe 저장소) | DualPipe | Dual이 parameter 2벌만 낳음 / 반으로 잘라 V자로 접어 같은 장치 수에서 parameter 1×, PP 통신 2× | [CUT] Table 1, [DPR] |
| PP: activation 메모리 | PipeOffload (2025, arXiv:2503.01328) | 1F1B 계열 | in-flight micro-batch가 PP degree와 함께 늘어 activation 메모리가 한계 / 대부분 설정에서 activation 절반 이상을 host로 내려도 overhead가 무시할 만하고, 안 되면 선택적 offload | 초록 |
| EP: 통신 경로·범위 | DeepSpeed-MoE (2022, arXiv:2201.05596) | GShard EP | EP all-to-all 지연이 장치 수에 선형으로 늚(추론, 작은 batch) / 노드 안 → 노드 간 2단 hierarchical all-to-all로 hop O(p) → O(G + p/G)(통신량 2배), TP rank 복제를 이용해 all-to-all 범위 O(p/L) | §5.3 |
| EP: 통신 경로·범위 | MoE Parallel Folding (2025, arXiv:2504.14960) | Megatron-Core(EP ⊆ DP) | EP가 DP의 부분 그룹이라 EP 크기가 DP에 묶이고 attention과 같은 mapping이 강제됨 / attention(TP×CP×DP×PP)과 MoE(ETP×EP×EDP×PP)가 PP만 공유하게 분리해 통신 그룹을 NVLink 안으로 접음(Mixtral 8x22B 128장 MFU 46.3% → 49.3%) | §3.2 Fig. 1, §4.2 Table 1 |
| EP: 통신 경로·범위 | Hybrid-EP (NVIDIA, [MCM] §4.2.2) | DeepEP | permutation이 token을 top-k번 복제해 중복 트래픽 / token 기반 dispatch, TMA·IBGDA, 노드 간 같은 index로 RDMA 후 노드 안 전달, combine에 reduction 융합 | [MCM] §4.2.2 Fig. 14·15 |
| EP: 통신 라이브러리 | UCCL-EP (2025, arXiv:2512.19849) | DeepEP | GPU 주도 RDMA가 GPU·NIC 수직 통합을 요구해 이식성이 낮음 / CPU proxy가 GPU 대신 GPUDirect RDMA를 내는 GPU-CPU 제어 채널 | 초록 |
| EP: 통신 라이브러리 | NCCL GIN (2025, arXiv:2511.15076) | host 주도 NCCL | host 주도 통신은 계산과 촘촘히 엮을 때 CPU 조정 overhead / NCCL 2.28 Device API에서 GPU가 직접 RDMA를 내는 GIN. DeepEP V2의 backend | 초록, [DEP] V2 README |
| EP: overlap·부하 | Tutel (2022, arXiv:2206.03382) | GShard·Fairseq | expert 부하가 학습 중 최대 4.38배 변해 정적 병렬·pipelining이 맞지 않음 / 한 layout으로 병렬 방식과 pipelining degree를 iteration마다 비용 없이 전환 | 초록, §1 |
| EP: overlap·부하 | MegaScale-MoE (2025, arXiv:2505.11432) | Megatron-LM | 규모와 하드웨어가 커질수록 MoE 학습 효율 저하 / 층별 통신 효율 병렬화, operator 사이·안 overlap, 통신 압축(352B, Hopper 1,440장, Megatron-LM 대비 1.88배) | 초록 |
| EP: overlap·부하 | EPLB (2025, github deepseek-ai/EPLB) | DeepSeek-V3 §3.4 | expert 부하가 달라 GPU 부하가 어긋남 / 부하 큰 expert를 복제하고 group-limited routing에 맞춰 같은 group을 같은 노드에 배치(prefill은 계층, decode는 전역 정책) | README, [V3] §3.4.1 |
| EP: expert 계산 | MegaBlocks (2022, arXiv:2211.15841) | GShard·Switch capacity | capacity 때문에 token을 버리거나 padding으로 계산을 낭비 / expert 계산을 block-sparse 연산으로 바꿔 token을 버리지 않음(dropless) | 초록, §1 |

## 2. 계보 화살표별 연결 판정

연결 rubric은 "뒤 논문의 ①이 앞 논문의 ⑤를 이어받거나, 다른 곳에서 왔으면 출처를 화면에 밝혔는가"입니다. 아래 라벨은 계보도 화살표에 붙일 문구입니다. 계보도는 왼쪽 열 PP, 오른쪽 열 EP, 가운데 아래 DualPipe가 두 열을 잇는 배치를 권합니다.

| 화살표 | 라벨(앞 논문 ⑤) | 원문 관계 | 판정 |
|---|---|---|---|
| GPipe → 1F1B(PipeDream-Flush) | m개 micro-batch activation을 flush까지 보관, recompute 필수 | [2BW] §1·§2가 GPipe를 출발점으로 명시하고 activation stash ∝ batch를 지적. GPipe 자신의 ⑤(경계 activation O(N), M ≥ 4K)와 같은 지점. 노드 안 PipeDream(2018-06)은 GPipe보다 앞서므로 화살표는 PipeDream-Flush(2020)에 닿게 그림 | PASS |
| 1F1B → Interleaved 1F1B | bubble (p−1)/m은 GPipe와 같고, 줄이려면 m ≫ p(큰 batch) | [PTDP] §2.2.1이 PipeDream-Flush를 기본 schedule로 두고 §2.2.2에서 고침. §1 "As much as 50% of time can be spent flushing" | PASS |
| Interleaved 1F1B → Zero Bubble | bubble이 1/v로 줄지만 통신 v배·peak 메모리 증가, bubble은 남음 | [ZB] §1 "at the cost of more communication and higher peak memory", Table 4·5가 1F1B-I를 baseline으로 측정 | PASS |
| Zero Bubble → DualPipe | 부품(B/W 분리)·대조(ZB1P bubble) | [V3] §3.2.1 "like in ZeroBubble", Table 2가 ZB1P와 bubble·메모리 대조. DualPipe의 ①은 ZB의 한계가 아니라 EP 설정에서 오므로 라벨에 "부품"을 쓰고, DualPipe 첫 장 ①의 출처를 "DeepSeek-V3 §3.2.1, EP 설정"으로 표기 | 판정 제외(부품) |
| GShard → DeepSeek-V3 EP 통신 | expert 수와 함께 all-to-all 비중이 16% → 36%로 커짐(TPU) | [V3]는 GShard를 EP의 원류로만 인용하고, ①(IB 3.2배 느림, 1:1)은 자기 클러스터 측정. 내용은 이어지지만 원문 인용 관계가 아니므로 라벨 출처를 "GShard §5.2", 뒤 ① 출처를 "DeepSeek-V3 §3.2.2"로 화면에 표기 | PASS(출처 표기 조건) |
| DeepSeek-V3 EP 통신 → DualPipe | 부품(통신 SM을 아끼는 all-to-all kernel) | [V3] §3.2.2 첫 문장 "In order to ensure sufficient computational performance for DualPipe, we customize efficient cross-node all-to-all kernels" | 판정 제외(부품) |
| DeepSeek-V3 EP 통신 → Megatron-Core overlap | 대역폭을 다 써도 all-to-all이 critical path에 남음(DeepEP 후 30~40%) | [MCM] §4.2.3 첫 문단이 DeepEP·HybridEP 뒤에 남은 문제로 overlap을 시작. [V3] §3.5.1의 SM 20개 지적과도 이어짐 | PASS |
| DualPipe → Megatron-Core overlap | 양방향 schedule이 복잡하고 parameter 2벌 | [MCM] §4.2.3 "Conceptually, this is a DualPipe-like … schedule", "Matches DualPipe's design but avoids complex scheduling", DualPipeV와 지연 비교. "복잡함"은 [MCM]의 서술이므로 라벨 출처를 "Megatron-Core §4.2.3"로 표기 | PASS(출처 표기 조건) |
| GShard → Comet | expert 수와 함께 all-to-all 비중이 커짐 | [COMET]은 GShard를 EP 원류([13])로만 인용하고, ①은 자기 측정(47%)과 Tutel·FasterMoE(선택 묶음)의 chunk overlap 한계. 라벨 출처 "GShard §5.2", 뒤 ① 출처 "Comet Fig. 1, Tutel·FasterMoE"를 화면에 표기 | PASS(출처 표기 조건) |
| Comet → MegaMoE | Dispatch–Linear-1, Linear-2–Combine을 따로 겹쳐 이론 1.42배 | [V4] §3.1 Fig. 5가 Comet을 직전 방법으로 그리고 "Inspired by … (Zhang et al., 2025b)". 라벨은 Comet 자신의 ⑤가 아니라 [V4]의 지적이므로 출처 "DeepSeek-V4 Fig. 5"를 표기 | PASS(출처 표기 조건) |

계보도에서 뺄 화살표와 점선은 다음과 같습니다.

- 조사 파일 2절의 "GPipe → PipeDream"은 뺍니다. PipeDream arXiv v1(2018-06-08)이 GPipe(2018-11)보다 먼저이고, GPipe §6이 PipeDream을 앞선 비동기 방식으로 인용합니다. 두 원조는 1F1B 노드 안에서 나란히 둡니다.
- "GShard → Switch Transformer"는 FFN·MoE deck의 화살표이므로 이 deck에 두지 않습니다.
- Chimera → DualPipe는 선택 묶음에서 점선 "양방향 pipeline, DeepSeek-V3가 대조"로 둡니다([V3] §3.2.1).
- Tutel·FasterMoE → Comet은 선택 묶음에서 점선 "chunk 분해 overlap, Comet이 baseline"으로 둡니다([COMET] §1, §5.1).
- DeepSpeed-MoE의 hierarchical all-to-all → DeepSeek-V3 2단 dispatch는 구조가 비슷하지만 [V3]가 인용하지 않으므로 화살표를 두지 않고 같은 "통신 경로" 갈래 묶음에만 둡니다.

## 3. 통념 장 후보

| 순위 | 논문 | 통념 → 이 논문 | 원문 명시 | 단독 장 판단 |
|---|---|---|---|---|
| 1 | Zero Bubble | 통념: pipeline bubble은 층 의존 때문에 피할 수 없다 → ZB: backward를 B·W로 나누면 동기 학습에서도 bubble rate 0.0038(28.3B, p = 32, m = 96, 1F1B 0.2646)이고 처리량은 1F1B 대비 +23%(비슷한 메모리)·+31%(메모리 2배 허용) | 명시. 초록 "pipeline bubbles which were deemed inevitable", §1 "Due to the dependency between layers, bubbles seem inevitable" | ZB 근거 장(마지막 장)을 통념 장으로 씁니다. 장 수는 늘지 않습니다. 제목에 "메모리 2배 조건"을 함께 둡니다 |
| 2 | MegaMoE | 통념에 가까운 전제: EP 통신 병목은 대역폭을 늘려 푼다 → V4: 계산 대 통신 비율이 C/B ≤ 2d를 넘으면 대역폭을 더 늘려도 수확이 줄고, 한 kernel 안 wave pipeline으로 일반 추론 1.50~1.73배 | 부분. "commonly believed" 같은 표지 없이 "hinges on the computation-communication ratio, rather than the bandwidth solely", "rather than scale bandwidth unconditionally"로 씁니다 | 단독 장 불필요. MegaMoE 근거 장 제목에 "대역폭이 아니라 비율"을 씁니다 |
| 참고 | GShard | 관행: 모델을 깊이·폭으로 키우면 계산이 초선형으로 는다 → expert를 장치에 나눠 장치당 계산 O(1) | 부분. §1.1 "Straightforward scaling … at least linear increase of training step time" | GShard 첫 장 ①에 씁니다 |
| 참고 | GPipe | 관행: 효율적인 model parallelism은 architecture 전용 → layer 열이면 무엇이든 | 부분. §1 "most efficient model-parallel algorithms are architecture and task-specific" | GPipe 첫 장 ①에 씁니다 |
| 참고 | Comet | 기존 방법의 권고: MoE 통신은 chunk pipeline으로 겹친다 → chunk가 작아지면 GEMM 효율이 떨어지고 끝 구간이 드러남 | 부분. 초록 "existing methods suggest the communication in a MoE layer to be pipelined" | Comet 첫 장 ①에 씁니다 |

나머지(1F1B, Interleaved 1F1B, DualPipe, DeepSeek-V3 EP 통신, Megatron-Core overlap)는 원문이 통념 문장을 세우지 않습니다.

## 4. 장 구성안

사용자는 2026-12-22에 A안(39장)을 승인했습니다.

추천은 A안(39장)입니다. 방법 장은 논문당 2~3장이고, 첫 장에 ①②와 유도, 마지막 장에 ④⑤를 둡니다. 동기는 A deck과 중복하지 않고 A deck 마지막 "한계와 다음 계보" 장이 넘긴 두 카드에서 출발합니다. A deck `deck.src.js`의 그 장은 PP를 "GTP는 PP를 틀 밖(직교)에 두고, global batch가 크거나 all-gather를 숨기지 못하면 PP를 더하라고 씀"([GTP] §2·§6.3), EP를 "MoE expert 분할은 GTP와 조합되는 축으로 남음"([GTP] §1)으로 B에 넘깁니다.

### 통일 표기 헬퍼 쓰임

A deck `deck.src.js`의 "통일 표기 (Parallelism A · B · C 공통)" 절 부품(KD, blk, hole, hlb, gpu, coll, mbar, cap, tl, legend)을 그대로 가져옵니다. 바뀐 칸은 지금처럼 `hlb`(초록 테두리)로만 강조합니다.

- `tl`(타임라인): lanes를 PP stage(GPU 0~3)로 두고 GPipe·1F1B·Interleaved·ZB·DualPipe의 schedule을 그립니다. 계산 막대는 기존 TC의 F(검정)·B(회색)를 쓰고, Zero Bubble부터 필요한 W(weight gradient 계산)는 TC에 색 하나를 B deck에서 더합니다. 초록은 "달라진 칸" 표시와 겹치므로 W에 쓰지 않습니다. 통신 막대는 기존 규칙대로 옮기는 상태의 색을 씁니다(stage 사이 P2P와 all-to-all 모두 activation A). DualPipe Fig. 4, Megatron-Core FWD-BWD 병합, Comet, MegaMoE wave는 lanes를 "계산 stream / 통신 stream"으로 둔 같은 `tl`로 그립니다. `end` 세로선으로 iteration 끝(flush)을 표시합니다.
- `gpu`(GPU 격자): PP는 P 줄 하나를 layer 조각으로 써서 stage마다 가진 layer(GPipe 연속, Interleaved 1·2·9·10식 비연속)를 보이고, EP는 P 줄을 expert 조각으로 써서 GPU마다 가진 expert를 보입니다. DualPipe의 parameter 2벌은 P 줄 두 칸이 채워진 격자로 보입니다.
- `coll`(collective 그림): 동기 장 ③과 GShard ③의 all-to-all(전: rank r이 expert j에 보낼 token, 후: rank r이 모든 rank에서 받은 expert r의 token)을 op "all-to-all"로 그립니다. DeepSeek-V3의 IB → NVLink 2단 dispatch는 `coll` 두 개를 이어 노드 간 단계와 노드 안 단계로 나눕니다.
- `mbar`·`cap`(메모리 막대·용량선): stage당 activation 보관량(GPipe m, 1F1B p, ZB-H2 2p−1, ZB-2p 2p, DualPipe PP+1과 parameter 2×)을 같은 축으로 비교하고, [ZB] Table 4의 측정 메모리(43·44·74 GB)에 80 GB 용량선을 긋습니다.
- `legend`: B deck 범례는 F·B·W와 A(통신)입니다.

### A안(39장)

| 묶음 | 장 | 내용과 쓰는 헬퍼 |
|---|---|---|
| 표지·결론 | 2 | |
| 동기 | 3 | ① A deck이 넘긴 한계: TP는 NVLink 도메인(DGX A100 8장 안 20B까지, [PTDP] §1, Takeaway #1)에 갇히고 GTP도 PP를 틀 밖에 둠. `gpu` 격자로 노드 안 TP와 노드 간 빈칸 ② PP의 비용 모델: stage 경계 activation만 P2P로 보냄(직접 계산 b·s·h·2 B, 각주에 식) 대 TP layer당 all-reduce 4회, `tl`로 naive 분할의 유휴 ③ EP의 비용 모델: `coll` all-to-all 4 rank 그림, DeepSeek-V3 forward당 dispatch·combine 116번([MCM] §4.2.1), cross-node EP 계산 대 통신 1:1([V3] §3.2.1) |
| 계보도·통일 표기 | 2 | 2절 화살표 10개와 라벨(부품 2개는 점선 회색), 선택 논문은 갈래 묶음 / B deck이 더한 W 색과 계산·통신 stream lanes 범례 |
| GPipe | 3 | ①②+bubble 유도(t_pb = (p−1)(t_f + t_b), 비율 (p−1)/m) / `tl` naive 대 GPipe(4 stage, m = 4)와 `mbar` m개 보관 / ④⑤(Table 2·3, M ≥ 4K) |
| 1F1B | 2 | ①②+`tl` GPipe 대 1F1B 위아래 정렬과 `mbar` m 대 p / ④⑤(Fig. 6·7, bubble 동일) |
| Interleaved 1F1B | 2 | ①②+유도(t_f/v, bubble 1/v, 통신 v배)와 `gpu` 비연속 layer 배치 + `tl` v = 2 / ④⑤(Fig. 12, scatter/gather, 메모리 측정은 ZB Table 4) |
| Zero Bubble | 3 | ①②+B/W 유도(Table 1 FLOPs, T_B + T_W = 2T_F → Table 2 bubble 식) / `tl` 1F1B·ZB-H1·ZB-H2 세 줄, W가 bubble을 메우는 장면 / 통념 장(④ Table 4·5, `mbar` 43·44·74 GB와 `cap` 80 GB, ⑤ 메모리 2배·사후 검증) |
| DualPipe | 3 | ①②+Fig. 4 chunk 한 쌍(`tl` 계산·통신 stream, ATTN·DISPATCH·MLP·COMBINE과 B·W) / 8 rank 양방향 `tl`과 Table 2(bubble 식, `gpu` parameter 2벌, `mbar` activation PP+1) / ④⑤(통제 비교 없음, profile 조건, DualPipeV) |
| PP 갈래 선택 논문 | 1 | 1절 선택 표의 PP 4편, 갈래(양방향·V자 / activation 메모리)별 ①② 한 줄 |
| GShard | 2 | ①②+`coll` all-to-all과 `gpu` expert 배치, capacity / ④⑤(Fig. 1, 1.7배, 16% → 36%) |
| DeepSeek-V3 EP 통신 | 3 | ①②+node-limited routing 식 / 2단 dispatch `coll` 두 단계와 SM 20개 warp 배분 / ④⑤(통제 비교 없음, DeepEP 표, V2, SM 20/132) |
| Megatron-Core overlap | 2 | ①②+`tl` baseline 대 FWD-BWD 병합 + W/D split / ④⑤(30~40% → 5% 미만, 첫 FWD·마지막 BWD, SM carve-out) |
| Comet | 2 | ①②+`tl` chunk 분해형 대 공유 tensor 분해(GEMM 효율 t1 + t2 > t) / ④⑤(86.5% 대 68.6·29.2%, 단일 노드) |
| MegaMoE | 2 | ①②+Fig. 5 세 줄 `tl`(naive·Comet·wave)과 C/B ≤ 2d 유도 / ④⑤(1.50~1.73배, 추론 한정, 전력·pull) |
| EP 갈래 선택 논문 | 1 | 1절 선택 표의 EP 9편, 갈래(통신 경로·범위 / 통신 라이브러리 / overlap·부하 / expert 계산)별 ①② 한 줄 |
| 정리 | 5 | 요약표 PP·EP 2장("같은 갈래(선택)" 열), 비용 격자(bubble 식·activation·parameter·통신을 방법별로), 2026 채택 현황, 한계와 다음 계보 |
| 마무리 | 1 | |
| 합계 | 39 | |

2026 채택 현황 장은 원문에서 확인한 것만 씁니다. Megatron-Core는 PipeDream-Flush를 기본 schedule로 쓰고([PTDP] §2.2.1) interleaved VPP, 1F1B all-to-all overlap, DeepEP·HybridEP dispatcher, Parallel Folding을 둡니다([MCM] §4.2, Folding 초록). DeepSeek은 V4에서도 DualPipe 1F1B overlapping을 mHC에 맞게 고쳐 쓰고([V4] §3.4.2), DualPipe 저장소에 DualPipeV를, DeepGEMM에 MegaMoE를 공개했습니다. DeepEP는 V2.5에서 V1을 완전히 지우고 V2.6이 현재 판입니다([DEP]). 한계와 다음 계보 장은 CP·통합·자동화(Parallelism C)와 MegaMoE·Megatron-Core가 남긴 계산 효율의 벽(작은 expert GEMM, host overhead, 전력)으로 둡니다.

다른 안은 둘입니다.

- 최소안(33장): GPipe·Zero Bubble·DualPipe·DeepSeek-V3 EP 통신을 2장으로 줄여 그림 장과 ④⑤ 장을 합치고(−4), 선택 논문 장 2장을 빼고 계보도·요약표의 갈래 묶음으로만 둡니다(−2). Zero Bubble은 통념 장과 그림 장이 한 화면을 나눠 써서 "비교 값 6개 안팎"을 넘기 쉽습니다.
- 확장안(41장): A안에 MoE Parallel Folding 핵심 2장(①②+attention·MoE mapping `gpu` 격자 두 장 / ④⑤ Table 1, Fig. 6, fine-grained MoE의 통신 70% 이상)을 더합니다. Folding은 앞뒤 핵심 노드와 원문 화살표가 없어 계보도에서는 Megatron-Core overlap 옆 "통신 범위" 갈래로 둡니다.

## 5. 정정 후보

조사 파일(`../../research/11-parallelism.md`)은 deck 승인 뒤 같은 커밋에서 고칩니다.

| 위치 | 현재 | 원문 | 근거 |
|---|---|---|---|
| 조사 2절 계보도 | "GPipe (2018) └─ PipeDream (2018, 1F1B …)" | PipeDream arXiv v1(2018-06-08)이 GPipe(2018-11)보다 먼저이고, GPipe §6이 PipeDream을 앞선 비동기 방식으로 인용합니다. 두 원조를 나란히 두고 PipeDream-Flush가 둘을 잇습니다 | [PD] arXiv v1 날짜, [GPIPE] §6, [2BW] §1 |
| 조사 2절 계보도 | "DualPipeV / Cut-in-half (… 양방향 사본 제거)" | 같은 PP stage 수 기준으로는 장치가 절반이고 장치당 parameter는 2×로 같습니다. 같은 장치 수 기준이면 parameter 1×이고 PP 통신이 2배입니다 | [DPR] 비교 표, [CUT] Table 1 |
| 조사 3.3절 4행 | Interleaved 1F1B "bubble을 1/v로 줄이는" | 통신량도 v배가 되고, m은 p의 배수여야 합니다. 큰 batch에서는 scatter/gather 최적화 없이는 비-interleaved가 더 빠릅니다 | [PTDP] §2.2.2, §5.3.2 |
| 조사 3.3절 5행 | Chimera "DeepSeek-V3가 직접 인용했는지는 미확인" | DeepSeek-V3 §3.2.1이 Chimera(Li and Hoefler 2021)를 대조 대상으로 인용합니다 | [V3] §3.2.1 |
| 조사 3.3절 6행 | Zero Bubble "bubble을 거의 없앱니다(ZB-H1/H2)" | ZB-H1은 1F1B 메모리로 bubble을 약 1/3로 줄이고, zero bubble은 ZB-H2(peak (2p−1)M_B)와 자동 탐색 ZB-2p(메모리 2배)입니다. optimizer 동기화 우회(사후 검증)가 함께 필요합니다 | [ZB] §2.1·2.2·§4, Table 2 |
| 조사 3.3절 7행 | Controllable Memory "Sea AI Lab blog가 DeepSeek의 DualPipeV 구현에 채택되었다고 적습니다" | DualPipe README가 출처로 인용하는 것은 Sea AI Lab blog의 Cut-in-half이고, blog가 Cut-in-half를 V자 schedule 계열([ZB] ZB-V, Controllable Memory)과 연결합니다 | [DPR], [CUT] |
| 조사 3.3절 8행 | DualPipe "EP all-to-all과 PP 통신을 연산 뒤에 완전히 숨깁니다" | 원문의 근거는 Fig. 4 배치와 Table 2 분석식이고 측정 비교는 없습니다. 공개 profile은 완전 균형 routing을 모사하고 PP 통신을 뺐습니다. parameter 2벌, activation PP+1을 함께 적습니다 | [V3] §3.2.1, [DPR] profile-data |
| 조사 3.3절 9행 | DualPipeV "저장소 직접 확인은 미확인" | DualPipe 저장소 README에 DualPipeV 절이 있습니다(확인) | [DPR] |
| 조사 3.5절 1행 | GShard "top-2 gating·capacity factor" | GShard 원문 용어는 expert capacity O(N/E)와 group당 2N/(G·E)입니다. "capacity factor"는 Switch Transformer의 용어입니다 | [GS] §2.2, Switch §2.2 |
| 조사 3.5절 3행 | DeepSpeed-MoE "EP·DP·TP를 섞은 학습·추론 배치와 계층 all-to-all로 MoE 통신을 줄입니다" | hierarchical all-to-all은 추론 시스템 절의 기여이고, 통신량은 2배로 늘리는 대신 hop을 O(p)에서 O(G + p/G)로 줄여 지연이 큰 작은 batch에서 이깁니다 | DeepSpeed-MoE §5.3 |
| 조사 3.5절 6행 | DeepSeek-V3 EP 설계 | SM 20개(H800 132개 중)로 IB·NVLink를 다 쓰는 warp specialization과, 그 SM 사용이 계산을 깎는다는 원문 지적(§3.5.1)을 더합니다 | [V3] §3.2.2, §3.5.1 |
| 조사 3.5절 7행 | DeepEP "low-latency 모드(… hook으로 SM 미점유 overlap)", "V2 수치는 제3자 fork에서만 확인" | SM 미점유 hook은 V1 기능이고, V2는 "0 SM RDMA low-latency EP is no longer supported", V2.5에서 V1을 완전히 지웠습니다. V2 수치(V1 대비 peak 1.3배, SM 최대 4배 절감, V3식 학습 SM 24 → 4~6)는 공식 README(커밋 `b306af06af`)에서 확인했습니다 | [DEP] V1·V2·V2.6 README |
| 조사 3.5절 9행 | Comet "외부 채택은 미확인" | 원문은 1만 GPU 규모 production 배포를 적습니다(외부 채택은 여전히 미확인). 평가는 모두 단일 노드 8 GPU(H800 NVLink, L20 PCIe)라는 단서를 더합니다 | [COMET] 초록, §5.1, §5.4 |
| 조사 3.5절 12행 | Megatron Core MoE 보고서 | 1F1B 안 all-to-all overlap의 수치(DeepSeek-V3·H100에서 DeepEP 후 30~40% → 5% 미만, 93% overlap)와 DualPipe 대비 정성 비교를 더합니다 | [MCM] §4.2.3 |
| 조사 3.5절 13행 | DeepSeek-V4 "MegaMoE라는 이름은 vault 노트 기준이며 원문 대조는 미확인", "학습·RL rollout에 쓰였습니다" | 이름은 원문 §3.1과 각주 2(DeepGEMM 안 mega-kernel)로 확인했습니다. §3.1의 측정은 추론(일반 1.50~1.73배, RL rollout 최대 1.96배)이고 학습 측정은 없습니다. 비교 대상으로 Comet을 그립니다 | [V4] §3.1 Fig. 5 |
| 조사 6절 | "DeepSeek-V4 … MegaMoE 명칭은 원문에서 직접 확인하지 못했습니다", "DeepEP V2의 성능 수치 … 제3자 fork", "DualPipeV … 저장소를 직접 보지 않았습니다" | 세 항목 모두 원문·공식 README로 확인했으므로 6절에서 지웁니다 | [V4] §3.1, [DEP], [DPR] |

## 6. 검증 불가 칸

원문을 읽지 못해 이 표에 넣지 않았거나 "미확인"으로 둔 자리입니다.

- PipeDream SOSP 2019 판은 읽지 않았습니다. 1F1B 노드의 PipeDream 서술은 arXiv v1(2018)만 근거입니다.
- [PTDP] Fig. 12(interleaved 대 비-interleaved)와 [2BW] Fig. 6의 그림 값은 텍스트로 추출되지 않아 미확인입니다. 화면에는 원문 본문 문장(초록 "10+%", "2.1×", "3×")만 씁니다.
- [V4] §3.1의 "strong non-fused baselines" 구성과 하드웨어별 수치 분리는 원문에 없어 미확인입니다.
- [MCM] §4.2.3의 DualPipeV 대비 비교는 정성 서술뿐이라 수치가 없습니다.
- FasterMoE, FlashMoE(Aimuyo 2025), Seq1F1B·SlimPipe는 원문을 읽지 않아 선택 표에서 뺐습니다. Comet ①과 MegaMoE ③에서는 이름만 인용 출처로 씁니다.
- Hybrid-EP NVIDIA blog 원문은 읽지 않았습니다. Hybrid-EP 칸은 [MCM] §4.2.2만 근거입니다.
- DeepEP `docs/legacy.md`는 읽지 않았습니다. V1 수치는 V2 전 README(커밋 `567632dd59`)에서 가져왔습니다.
- 조사 파일 3.3절 6행의 "AMD Primus·Megatron 계열이 ZB schedule을 지원"과 3.5절 8행의 "SGLang·TensorRT-LLM이 EPLB 방식을 구현"은 출처(AMD blog, Dynamo·TRT-LLM 문서)를 읽지 않아 채택 현황 장에 쓰지 않습니다.
