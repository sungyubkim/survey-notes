# 09 · 추론 serving 계보 조사

조사일: 2026-12-18. 대상 범위는 Original Transformer(2017)부터 2026-12-18까지입니다. speculative decoding은 다른 계보가 맡으므로 넣지 않았고, attention kernel 자체(FlashInfer, FlashMLA 등)는 `08-attention-kernel.md`에서 다룹니다. arXiv ID는 대부분 arXiv API로 제목과 최초 게재일을 대조했습니다. 2411.19379, 2411.01783, 2502.13189, 2602.21548, 2604.01621, 2607.25291, 2610.22863, 2611.03344, 2611.25112, 2611.30027, 2612.16196, 2612.29155는 API 호출이 막혀 검색 결과·vault 노트에 적힌 ID를 그대로 옮겼습니다.

## 1. 계보 요약

이 계보는 같은 GPU로 SLO(TTFT, TPOT)를 지키며 처리하는 요청 수, 즉 goodput을 늘리려고 KV cache 메모리 낭비, 재계산, 단계 간 간섭, 통신 대기를 줄입니다. 뿌리는 autoregressive decode가 매 step 과거 KV를 다시 읽어야 한다는 사실이며, 여기서 네 갈래가 나옵니다. 스케줄링 갈래는 batch 구성 단위를 요청에서 iteration으로 바꾼 Orca를 시작으로 chunked prefill(Sarathi)과 PD 분리(Splitwise, DistServe)로 이어지고, 메모리 갈래는 PagedAttention의 block 단위 KV 관리에서 prefix 재사용(RadixAttention)과 계층형 저장(Mooncake, LMCache, Strata)으로 확장됩니다. 세 번째 갈래인 MoE 병렬 갈래는 DeepSeek-V3 배포가 정립한 Attention DP + Wide EP를 SGLang·vLLM이 재현했고, 이것이 Attention–FFN 분리(MegaScale-Infer, Step-3)로 갈라졌습니다. 2026년의 중심은 agentic 다회차 워크로드로, 도구 호출 사이에 쉬는 KV를 어느 계층에 두고 언제 불러올지가 주요 문제가 됐습니다.

## 2. 계보도

```
Attention Is All You Need (2017): autoregressive decode, 과거 K/V 캐시
└─ MQA "Fast Transformer Decoding" (2019): decode는 KV 읽기 대역폭에 묶임을 정량화
   └─ Efficiently Scaling Transformer Inference (2022): prefill/decode 비용 모델, 추론 분할 전략
      │
      ├─ [스케줄링 갈래]
      │  Orca (2022): iteration-level scheduling(continuous batching)
      │  ├─ Sarathi (2023) → Sarathi-Serve (2024): chunked prefill + decode piggyback, stall-free
      │  │  └─ POD-Attention (2024, kernel 쪽): 혼합 batch를 한 kernel로
      │  ├─ Splitwise (2023) / DistServe (2024) / TetriInfer (2024): PD 분리
      │  │  └─ PD 분리 2026 재검토: PPD (2026), prefill deflection (2026), "Should You Split Decode?" (2026)
      │  ├─ Llumnix (2024): 인스턴스 간 요청 live migration
      │  └─ NanoFlow (2024): 한 device 안 nano-batch로 연산·메모리·통신 겹치기
      │
      ├─ [메모리 갈래]
      │  vLLM PagedAttention (2023): KV를 고정 크기 block + block table로 관리
      │  ├─ SGLang RadixAttention (2023): radix tree로 prefix KV 자동 재사용
      │  │  └─ Marconi (2024): hybrid(SSM+attention) 모델 prefix caching
      │  ├─ CacheGen (2023) / CacheBlend (2024): KV 압축 전송, 비prefix KV 재사용
      │  │  └─ LMCache (2025): 엔진 밖 KV 계층(CPU/디스크/원격), PD 전송 겸용
      │  ├─ Mooncake (2024): KVCache 중심 분리 아키텍처, 전 클러스터 KV pool
      │  │  ├─ Strata (2025, OSDI'26): GPU 보조 I/O + cache-aware scheduler
      │  │  ├─ DualPath (2026): decode 쪽 스토리지 NIC로 KV 이중 경로 로딩
      │  │  └─ agentic KV 계층 관리 (2026): TripleKV, BraidKV 등
      │  └─ vLLM DeepSeek V4 KV 관리 (2026): 압축률별 page bucket
      │
      └─ [MoE 병렬 갈래]
         DeepSeek-V3 배포 (2024~2025): Attention DP + 대규모 EP + PD 분리 + two-batch overlap
         ├─ SGLang large-scale EP (2025): 96×H100 오픈 재현, NVL72 확장
         ├─ NVIDIA Dynamo + NIXL (2025) / llm-d (2025): PD 분리·KV 라우팅 오케스트레이션
         ├─ MegaScale-Infer (2025) → Step-3 AFD (2025): attention·FFN을 서로 다른 GPU에
         │  └─ AFD 재검토 (2026), AFD-Ledger (2026)
         ├─ CloudMatrix384 (2025): 슈퍼노드 peer-to-peer serving
         ├─ DWDP (2026): EP 동기화 대신 peer expert 가중치 비동기 fetch
         └─ DeepInfer (2026): E/P/D 분리 + prefill 소규모 EP / decode Wide EP(64~128) + EPLB
            └─ EvoDP (2026-12): DP attention decode rank 선택을 prefix·용량 인지로
```

## 3. 논문 표

vault 노트 경로는 vault 루트 기준입니다.

| 순서 | 논문(연도, ID/URL) | contribution(앞 방법 대비 바꾼 것) | 시각화 아이디어 | 채택 근거 | vault 노트 | 필수/선택 |
|---:|---|---|---|---|---|---|
| 0 | Attention Is All You Need (2017, arXiv:1706.03762) | autoregressive decoder가 이전 토큰의 K/V를 다시 계산하지 않도록 캐시하는 구조의 출발점입니다. | step t마다 새 토큰 1개의 K/V가 캐시 끝에 붙고 Q 1개가 캐시 전체를 읽는 애니메이션입니다. | 모든 serving 시스템의 전제 | `Models/Google/Attention-Is-All-You-Need.md`, `Infrastructure/Inference-Systems/Memory-Management/KV-Caching-Explained.md` | 필수 |
| 1 | Fast Transformer Decoding: One Write-Head is All You Need (2019, arXiv:1911.02150) | incremental decode의 산술 강도가 KV 읽기에 묶임을 분석하고 KV head를 1개로 줄였습니다(MQA). | 토큰당 KV 바이트 vs FLOPs roofline 위에 MHA/MQA decode 점을 찍습니다. | GQA·MLA로 이어지는 KV 축소의 원조 | 없음 | 필수 |
| 2 | Efficiently Scaling Transformer Inference (2022, arXiv:2211.05102) | prefill(연산 위주)과 decode(메모리 위주)의 비용 모델과 TPU 추론용 분할 전략(2D weight-stationary 등)을 정리했습니다. | prefill·decode의 latency–MFU 곡선 두 개와 batch 크기별 위치입니다. | 이후 serving 논문의 비용 모델 기준(미확인: 특정 프레임워크 채택은 확인하지 않음) | `Infrastructure/Inference-Systems/System-Optimization/Efficiently-Scaling-Transformer-Inference.md` | 필수 |
| 3 | Orca (2022, OSDI, https://www.usenix.org/conference/osdi22/presentation/yu) | batch 구성을 요청 단위에서 iteration 단위로 바꿔, 끝난 요청이 빠지고 새 요청이 매 step 들어오게 했습니다(selective batching). | 요청 4개의 Gantt 차트를 static batching(빈칸 많음)과 continuous batching(빈칸 메움)으로 비교합니다. | vLLM·SGLang·TRT-LLM(in-flight batching) 모두 continuous batching 사용 | 없음 | 필수 |
| 4 | vLLM PagedAttention (2023, arXiv:2309.06180) | KV를 연속 메모리 대신 고정 크기 block으로 나누고 block table로 논리→물리 매핑해 단편화를 없애고 copy-on-write 공유를 가능하게 했습니다. | 요청별 논리 block → 물리 block 배치 그림(OS 가상 메모리 비유)과, 사전 할당 방식의 내부·외부 단편화 비교 막대입니다. | vLLM 자체, TRT-LLM paged KV | `Infrastructure/Inference-Systems/Memory-Management/PagedAttention.md` | 필수 |
| 5 | SGLang / RadixAttention (2023, arXiv:2312.07104) | 요청이 끝나도 KV를 버리지 않고 radix tree에 남겨 공통 prefix를 자동 재사용하며, cache-aware 스케줄링(최장 prefix 우선)과 LRU eviction을 더했습니다. | few-shot·multi-turn 요청이 radix tree 노드를 공유하는 그림과, 요청이 들어올 때마다 트리가 분기·축출되는 단계 그림입니다. | SGLang 자체, vLLM automatic prefix caching(hash 방식) | `Infrastructure/Inference-Systems/Memory-Management/SGLang.md` | 필수 |
| 6 | Sarathi (2023, arXiv:2308.16369) | 긴 prefill을 chunk로 잘라 decode와 같은 batch에 넣어(piggyback) decode의 낮은 연산 활용도를 채웁니다. | 한 iteration의 토큰 예산 막대 안에 prefill chunk와 decode 토큰이 섞이는 그림입니다. | chunked prefill의 원조 | `Infrastructure/Inference-Systems/System-Optimization/SARATHI.md` | 필수 |
| 7 | Sarathi-Serve (2024, arXiv:2403.02310) | 토큰 예산 기반 stall-free scheduling으로 prefill이 진행 중인 decode를 멈추지 않게 해 throughput–TBT 상충을 완화했습니다. | 기존 스케줄러의 decode stall(TBT 스파이크)과 Sarathi-Serve의 평탄한 TBT 타임라인 비교입니다. | vLLM이 chunked prefill을 기본 활성화(미확인), SGLang mixed chunk | 없음 | 필수 |
| 8 | Splitwise (2023, arXiv:2311.18677) | prefill과 decode를 서로 다른 머신 풀로 나누고 KV를 전송하며, 풀마다 다른 하드웨어(H100/A100)를 쓰게 했습니다. | prompt 풀·token 풀·혼합 풀 세 박스와 그 사이 KV 전송 화살표, 하드웨어별 비용 비교입니다. | PD 분리의 원조 중 하나 | 없음 | 필수 |
| 9 | DistServe (2024, arXiv:2401.09670) | goodput(SLO를 지킨 요청률)을 목표로 prefill·decode를 분리하고 각 단계의 병렬 전략과 배치를 따로 최적화합니다. | colocate일 때 prefill이 decode를 방해하는 TTFT·TPOT 분포와, 분리 후 GPU 수 대비 goodput 곡선입니다. | vLLM·SGLang·Dynamo PD 분리의 근거 논문 | 없음 | 필수 |
| 10 | TetriInfer (2024, arXiv:2401.11181) | prefill 분리 + 고정 크기 chunk + decode 길이 예측 기반 스케줄링으로 혼합 워크로드 간섭을 줄입니다. | 워크로드 유형별 간섭 heatmap입니다. | 미확인 | 없음 | 선택 |
| 11 | CacheGen (2023, arXiv:2310.07240) / CacheBlend (2024, arXiv:2405.16444) | CacheGen은 KV를 압축·스트리밍해 네트워크로 가져오고, CacheBlend는 prefix가 아닌 위치의 캐시된 청크 KV를 일부 토큰만 재계산해 합칩니다. | RAG 문서 청크 3개의 KV를 이어 붙일 때 재계산하는 토큰(소수)만 강조한 그림입니다. | LMCache의 구성 요소(미확인) | 없음 | 선택 |
| 12 | Mooncake (2024, arXiv:2407.00079) | KV cache를 중심 자원으로 두고 클러스터의 CPU·DRAM·SSD로 분산 KV pool을 만들며, prefill/decode 분리와 KV 재사용·SLO 기반 조기 거절을 함께 설계했습니다. | Kimi 서빙 구조도(prefill 풀, decode 풀, 분산 KV pool, Conductor 스케줄러)와 KV 흐름 화살표입니다. | Kimi(Moonshot) 운영, Mooncake transfer engine을 SGLang PD 분리가 사용(LMSYS 2025-07 Kimi K2 블로그) | `Infrastructure/Inference-Systems/Memory-Management/Mooncake-A-KVCache-centric-Disaggregated-Architecture-for-LLM-Serving.md` | 필수 |
| 13 | Llumnix (2024, arXiv:2406.03243) | 인스턴스 간 요청을 KV째 live migration해 부하 균형, 단편화 해소, 우선순위 격리를 합니다. | 두 인스턴스 사이에서 KV block이 단계적으로 복사되고 마지막에 짧게 멈추는 타임라인입니다. | 저자 측 Alibaba 운영 주장(미확인) | 없음 | 선택 |
| 14 | NanoFlow (2024, arXiv:2408.12757) | 한 GPU 안에서 batch를 nano-batch로 쪼개 연산·메모리·통신 연산을 서로 다른 SM 묶음에서 겹칩니다. | nano-batch 2~3개의 GEMM/attention/all-reduce가 엇갈려 겹치는 타임라인입니다. | 프레임워크 채택 미확인 | 없음 | 선택 |
| 15 | DeepSeek-V3 (2024, arXiv:2412.19437) + DeepSeek 추론 시스템 개요(2025-02, https://github.com/deepseek-ai/open-infra-index) | prefill과 decode 배포 단위를 분리하고, attention은 DP(TP 대신 요청 분할), MoE는 대규모 EP, redundant expert(EPLB), two-batch overlap으로 통신을 숨겼습니다. | 같은 GPU 그룹 위에 attention DP 분할(요청별)과 expert 분할(EP)을 겹쳐 그린 그림, micro-batch 2개의 compute/dispatch/combine 타임라인입니다. | DeepSeek 운영, SGLang `--enable-dp-attention`(NVIDIA Dynamo 문서) | `Models/DeepSeek/DeepSeek-V3.md`, `Models/DeepSeek/DeepSeek-V3-Insights.md` | 필수 |
| 16 | SGLang large-scale EP + PD (2025-05, https://lmsys.org/blog/2025-05-05-large-scale-ep/) | DeepSeek 구성을 96×H100에서 오픈소스로 재현하고(DeepEP, DP attention, PD 분리, EPLB), 이후 GB200 NVL72로 확장했습니다. | 12노드 prefill/decode 배치도와 노드당 처리량 막대(H100 vs GB200)입니다. | SGLang 정식 기능, Kimi K2 128×H200 배포 블로그(2025-07) | 없음 | 필수 |
| 17 | NVIDIA Dynamo + NIXL (2025, https://docs.nvidia.com/dynamo/latest/) | 엔진(vLLM/SGLang/TRT-LLM)에 무관한 PD 분리 오케스트레이션, KV-aware 라우팅, KV block 관리자(KVBM), NIXL KV 전송 계층을 제공합니다. | router → prefill worker → NIXL → decode worker → KVBM(CPU/SSD) 흐름도입니다. | NVIDIA 공식 프레임워크, llm-d가 NIXL 사용(NVIDIA 블로그) | `Infrastructure/RL-Training-Systems/Reducing-Rollout-Bottlenecks-in-Reinforcement-Learning-with-NVIDIA-Dynamo.md`(관련) | 필수 |
| 18 | MegaScale-Infer (2025, arXiv:2504.02263) | attention(DP)과 FFN/expert(EP)를 서로 다른 GPU에 두고 ping-pong micro-batch로 오가게 하며, All2All 대신 M2N 통신을 씁니다(AFD). | attention 노드 M개와 expert 노드 N개 사이를 micro-batch가 왕복하는 ping-pong 타임라인입니다. | ByteDance 운영 주장(미확인), AFD 갈래의 원조 | 없음 | 필수 |
| 19 | Step-3 AFD (2025, arXiv:2507.19427) | 모델 구조(MFA attention)와 AFD 배포를 함께 설계해 decode 비용을 낮췄습니다. | attention·FFN 하드웨어를 따로 고른 비용 표입니다. | StepFun Step-3 배포 | `Models/StepFun/Step-3-is-Large-yet-Affordable:-Model-system-Co-design-for-Cost-effective-Decoding.md` | 선택 |
| 20 | Serving LLMs on Huawei CloudMatrix384 (2025, arXiv:2506.12708) | 384 NPU 슈퍼노드의 peer-to-peer 대역폭을 써서 PD 분리와 대규모 EP, 캐시 분리를 한 시스템으로 구성했습니다. | 슈퍼노드 토폴로지 위 prefill/decode/cache 풀 배치도입니다. | Huawei Cloud 운영 주장(미확인) | 없음 | 선택 |
| 21 | Marconi (2024, arXiv:2411.19379) | hybrid 모델의 recurrent 상태는 부분 일치로 되돌릴 수 없으므로, 재사용 가능성과 절약 FLOPs를 보는 admission/eviction으로 prefix caching을 설계했습니다. | radix tree 노드에 KV block(되감기 가능)과 SSM 상태 체크포인트(정확 일치만)를 다른 색으로 표시합니다. | MLSys 2025, vLLM·SGLang 채택 미확인 | 없음 | 선택 |
| 22 | LMCache (2025, arXiv:2510.09665) | 엔진 밖 KV 계층으로 KV를 CPU·로컬 디스크·원격 저장소로 내리고 다시 올리며, prefix 재사용과 PD 간 KV 전송을 같은 인터페이스로 처리합니다. | 엔진(vLLM) ↔ LMCache ↔ CPU/디스크/Redis 계층 그림과 chunk 단위 KV 주소 지정입니다. | vLLM KV connector, 저자 측 기업 채택 주장 | 없음 | 필수 |
| 23 | Strata (2025, arXiv:2508.18572, OSDI'26) | GPU와 host의 KV layout을 분리해 큰 단위로 전송하고, 지연 적중(delay hit)을 고려하는 스케줄러로 로딩 정지를 숨깁니다. | 조각난 page 전송 vs 묶음 전송의 PCIe 사용률 비교, 로딩 중 요청을 뒤로 미루는 batch 그림입니다. | SGLang에 구현, 저자 측 운영 배포 주장 | 없음 | 선택 |
| 24 | DeepInfer (2026, https://github.com/deepseek-ai/DeepInfer) | DeepSeek-V4.1-Flash용 오픈 추론 엔진입니다. vision·prefill·decode를 분리 배포하고, prefill은 작은 EP/DP(2~8), decode는 Wide EP(64~128)로 두며, EPLB와 연산량 기반 prefill chunk를 씁니다. | 요청 경로 위에 E/P/D 풀, attention DP rank, Wide EP 그룹, 독립 KV 저장소를 겹친 그림과, EP 크기별 rank당 expert 가중치 막대입니다. | DeepSeek 공식 배포 Q&A(`doc/inference_deployment_qa.md`) | 없음 | 필수 |

## 4. 2025~2026 추가 후보

vault에 없던 항목은 ★로 표시했습니다. 대부분 채택 근거를 확인하지 못했으므로 "선택"입니다.

| 논문(연도, ID/URL) | contribution | 시각화 아이디어 | 채택 근거 | vault 노트 | 필수/선택 |
|---|---|---|---|---|---|
| ★ llm-d (2025, https://llm-d.ai) | vLLM과 Inference Gateway 위에 Kubernetes 네이티브 PD 분리·KV 라우팅을 얹었습니다. DeepSeek-V4-Pro를 NVL72에서 16~56 GPU Wide EP로 배포하는 가이드가 있습니다. | Kubernetes 리소스(gateway, prefill/decode pod)와 NIXL 경로 그림입니다. | llm-d 공식 가이드, NVIDIA 협업 발표 | 없음 | 선택 |
| ★ vLLM DeepSeek V4 KV 관리 (2026-04, https://vllm.ai/blog/2026-04-24-deepseek-v4) | 압축률이 다른 KV 종류를 256 토큰 논리 block으로 통일하고, page 크기별 3개 bucket pool로 단편화를 막으며, compressor 상태를 sliding window KV로 등록해 prefix caching·PD 전송을 재사용합니다. | 층 종류별로 크기가 다른 page가 3개 pool에 배치되는 KV block 그림입니다. | vLLM 정식 지원 | 없음 | 선택(PagedAttention이 2026 모델에서 어떻게 변형됐는지 보이는 사례로 권장) |
| DeepSeek-V4.1-Flash (2026-09, arXiv:2609.19969) | cross-layer KV 재사용과 FP4 KV로 토큰당 전역 KV를 890바이트로 줄이고, "SWA Bounded Replay"로 SSD·host에 두는 영속 KV를 V4-Flash의 약 1/8로 줄입니다. | 토큰당 KV 바이트 막대(V3 → V3.2 → V4 → V4.1)입니다. | DeepSeek 배포 | `Models/DeepSeek/DeepSeek-V4.1-Flash.md` | 선택 |
| DualPath (2026-02, arXiv:2602.21548) | agentic 다회차 추론에서 prefill 쪽 스토리지 NIC만 포화되는 문제를 decode 쪽 NIC로 KV를 읽어 RDMA로 넘기는 이중 경로로 풉니다. | prefill/decode 노드의 스토리지 NIC 사용률 막대(전/후)와 이중 경로 화살표입니다. | 미확인 | `Infrastructure/Inference-Systems/System-Optimization/DualPath-Breaking-the-Storage-Bandwidth-Bottleneck-in-Agentic-LLM-Inference.md` | 선택 |
| DWDP (2026-04, arXiv:2604.01621) | NVL72에서 EP의 레이어별 동기화를 없애고 peer GPU의 expert 가중치를 비동기로 가져옵니다. TRT-LLM에 구현했습니다. | EP all-to-all 타임라인 vs 가중치 fetch 타임라인입니다. | TRT-LLM 구현(노트 기준) | `Infrastructure/Inference-Systems/System-Optimization/DWDP-Distributed-Weight-Data-Parallelism-for-High-Performance-LLM-Inference-on-NVL72.md` | 선택 |
| ★ Revealing the Challenges of AFD (2026-02, arXiv:2602.09721) | 최신 MoE 모델과 하드웨어에서 AFD가 어디서 이득을 잃는지 분석합니다. | 모델·하드웨어 조합별 AFD 이득 heatmap입니다. | 분석 논문 | 없음 | 선택 |
| ★ PPD disaggregation (2026-03, arXiv:2603.13358) | multi-turn에서 append-prefill은 decode 노드가 직접 처리해 캐시된 KV 재전송을 피합니다. | 턴 2의 경로를 P→D 전송 vs D 로컬 처리로 비교합니다. | 미확인 | 없음 | 선택 |
| ★ Load-Aware Prefill Deflection (2026-07, arXiv:2607.02043) | P95 TTFT 중 prefill 연산은 2~23%뿐이고 나머지는 대기·전송임을 보이고, 일부 prefill을 decode 노드로 돌립니다. | TTFT 구성 막대(대기/전송/연산)입니다. | 미확인 | 없음 | 선택 |
| ★ Should You Split Decode? (2026-11, arXiv:2611.08299) | 미래 모델·가속기 조합에서 decode 분리가 이득인지 분석합니다. | 설계 공간 지도입니다. | 분석 논문 | 없음 | 선택 |
| ★ EvoDP (2026-12-16, arXiv:2612.26085) | PD 분리 + DP attention에서 decode rank를 용량과 prefix를 보고 골라, 40×H200 실트레이스에서 논리 KV 트래픽 45.6%, p99 TTFT 44.6% 감소를 보고합니다. | decode rank별 KV 상주 지도와 라우팅 화살표입니다. | 미확인 | 없음 | 선택 |
| ★ agentic KV 계층 관리 묶음 (2026): TripleKV (arXiv:2611.25112), BraidKV (arXiv:2612.16196), KV Residency 특성화 (arXiv:2610.22863), Case for Storage (arXiv:2612.29155) | 도구 호출 대기 동안 쉬는 KV를 HBM·DRAM·SSD 중 어디에 두고 언제 prefetch할지 정합니다. 공통 축은 도구 지연 예측입니다. | agent 한 세션의 타임라인(LLM 턴, 도구 대기, 다음 턴) 아래 KV 위치가 계층 사이를 오가는 띠 그림입니다. | 미확인(대부분 2026 하반기 preprint) | 없음 | 선택(2026 마지막 장에서 대표 1편으로 소개 권장) |
| ★ vLLM Elastic EP (2026, https://openweightllm.substack.com/p/the-short-commit-a-field-guide-to-elastic-expert-parallelism) | EP 토폴로지를 백그라운드에서 바꾸고 commit 순간에만 멈춥니다. | 재시작 방식(197초 중단) vs elastic 방식 타임라인입니다. | 2차 자료(블로그)만 확인 | 없음 | 선택 |
| Context Parallelism for Million-Token Inference (2024, arXiv:2411.01783) | 장문맥 prefill을 CP(ring attention)로 여러 노드에 나눕니다. | ring 위 KV 회전 그림입니다. | 미확인 | `Infrastructure/Inference-Systems/System-Optimization/Context-Parallelism-for-Scalable-Million-Token-Inference.md` | 선택 |
| ★ Infinite-LLM / DistAttention (2024, arXiv:2401.02669) | attention과 KV를 클러스터 전체로 분산해 긴 context 요청을 처리합니다. | 여러 인스턴스에 KV 조각이 흩어진 그림입니다. | 미확인 | 없음 | 선택 |

## 5. 확인하지 못한 점

- Orca는 arXiv 판이 없어 OSDI'22 페이지로 표기했습니다.
- DeepSeek 추론 시스템 개요(Open Source Week day 6, 2025-02)의 정확한 파일 경로는 `open-infra-index` 저장소 아래라는 것만 기억하며 이번 조사에서 열어 확인하지 않았습니다.
- DeepInfer의 "prefill EP 2~8, decode EP 64~128" 수치는 2차 자료에서 확인했고, 원 Q&A 문서 본문은 직접 읽지 않았습니다.
- MegaScale-Infer(ByteDance), Llumnix(Alibaba), CloudMatrix384(Huawei)의 운영 배포는 저자 측 주장만 확인했습니다.
- vLLM automatic prefix caching이 RadixAttention과 같은 효과를 hash block 방식으로 낸다는 설명은 미확인입니다. 두 방식의 차이는 이번 조사에서 코드로 확인하지 않았습니다.
- Marconi 이후 hybrid prefix caching(Tail-Replay arXiv:2608.30310 등)과 vLLM hybrid KV cache manager의 현재 상태는 확인하지 못했습니다.
- 2026년 하반기 serving 논문은 수가 많아 검색 상위 결과만 확인했습니다. OSDI'26(Strata, ECHO 등)과 MLSys'26 프로그램 전체를 체계적으로 훑지 않았으므로 빠진 항목이 있을 수 있습니다.

## 6. 사용자 결정(2026-12-21)

- 묶음: 동기와 비용 모델(KV cache 출발점, MQA decoding 분석 한 줄, Efficiently Scaling Transformer Inference) / batching과 메모리(Orca → PagedAttention) / prefix 재사용(RadixAttention) / prefill·decode 섞기(Sarathi → Sarathi-Serve) / PD 분리(Splitwise + DistServe → Dynamo·NIXL) / KV 계층(Mooncake + LMCache) / 대규모 EP serving(DeepSeek-V3 배포 → SGLang large-scale EP → MegaScale-Infer → DeepInfer).
- 이 deck은 prefill·decode 구분이 본론이므로 단계 구분을 다룬다(Linear deck의 단계 비교 제거 결정과 별개).
- 원문 대조로 바로잡은 사실(deck 09 작성 중): Dynamo의 KVBM은 2025년에 도입돼 v1.8.0에서 제거됐고 엔진 자체 offload·KVCR로 대체됐다(3절 17행 정정). DeepInfer의 prefill chunk는 연산량이 아니라 예측 시간 예산(compute_quota_limit, 2차 비용식)으로 정하며, E/P/D 분리는 DeepSeek 운영 구성이고 오픈 릴리스는 offline 추론이다(3절 24행 정정).
