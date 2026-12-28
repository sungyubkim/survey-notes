# 인수인계: deck-html, Inference Serving(KV cache에서 Wide EP·DeepInfer까지)

## 산출물

- 종류: deck-html
- 저장 경로: 이 brief와 같은 폴더(`series/transformer/decks/09-inference-serving/`)의 `deck.src.js`, `deck.js`, `deck.html`, 렌더 묶음 `render/`. deck 제목은 "Inference Serving", 날짜는 2026-12-21
- 독자: 사용자 본인(LLM post-training 연구자). KV cache 크기와 decode가 memory-bound인 이유(KV deck), attention kernel(Kernel deck), MoE(FFN·MoE deck)는 안다. 서빙 시스템이 요청을 어떻게 묶고(batching), KV 메모리를 어떻게 관리·재사용하고, prefill과 decode를 어떻게 섞거나 나누고, 클러스터 규모에서 KV와 expert를 어떻게 배치하는지는 이 deck으로 익힌다
- goal:
  1. prefill은 연산에, decode는 메모리에 묶인다는 비용 모델에서 출발해, batching·메모리 관리 → prefix 재사용 → prefill/decode 섞기 → PD 분리 → KV 계층 → 대규모 EP serving으로 이어진 계보를 계보도로 설명할 수 있다
  2. 각 방법이 스케줄러·KV 메모리·배치 단위·노드 배치 중 무엇을 바꿨는지, 그리고 throughput·TTFT·TBT(goodput) 중 무엇을 개선했는지 그림으로 말할 수 있다
  3. 2026년 말 프런티어 서빙 구성(DeepSeek 추론 시스템, SGLang large-scale EP, Dynamo, MegaScale-Infer, DeepInfer)이 무엇을 분리·분산하는지 답할 수 있다
- 결론: 서빙 계보는 prefill(연산)과 decode(메모리)의 반대 병목을 한 GPU에서 섞는 답과 GPU를 나누는 답으로 풀어 왔다. iteration 단위 batching(Orca)과 block 단위 KV(PagedAttention)로 메모리 낭비를 없애고, prefix를 재사용(RadixAttention)하고, prefill을 잘라 decode와 섞었다(Sarathi → Sarathi-Serve). 같은 시기에 두 단계를 다른 머신으로 나누는 답(Splitwise · DistServe → Dynamo)이 나왔고 두 쪽은 서로를 한계로 지목한다. 이어서 KV를 클러스터 계층 저장소로 내렸고(Mooncake · LMCache), MoE 시대에는 attention DP와 Wide EP, attention · FFN 분리(DeepSeek, SGLang, MegaScale-Infer, DeepInfer)로 갔다
- 함께 넘길 대상: 목적은 정보 전달(본인 학습용 레퍼런스)

### 구성 지침

- 공통 원칙은 `series/transformer/decks/PRINCIPLES.md`를 모두 따른다(선택 논문은 갈래별로 묶어 표기). 구현 헬퍼는 앞 deck 여덟 개(`../01-kv-sharing-compression/` ~ `../08-attention-kernel/`)의 `deck.src.js`에서 가져오고(가장 최근 `../08-attention-kernel/`부터), deck.html과 render/를 열어 수준을 확인한다.
- 사용자 결정(2026-12-21)에 따른 묶음. 묶음마다 유도 장 + contribution 그림 장. 이 deck은 prefill·decode 구분이 본론이므로 단계 구분을 다룬다:
  1. 동기와 비용 모델: KV cache의 출발점(재계산 대신 저장), MQA decoding 분석은 KV deck 안내 한 줄, Efficiently Scaling Transformer Inference의 prefill(연산 위주)·decode(메모리 위주) 비용 모델. 예시 구성의 실제 수치와 계산식
  2. batching과 메모리: Orca(요청 단위 → iteration 단위 batch, selective batching) → PagedAttention(고정 크기 block, block table, 단편화 제거, copy-on-write 공유)
  3. prefix 재사용: RadixAttention(radix tree에 KV 보존, cache-aware 스케줄링, LRU eviction)
  4. prefill·decode 섞기: Sarathi(prefill chunk를 decode batch에 piggyback) → Sarathi-Serve(토큰 예산 stall-free scheduling, throughput–TBT 상충 완화)
  5. PD 분리: Splitwise(prefill·decode 머신 풀 분리, KV 전송, 풀별 다른 하드웨어) + DistServe(goodput 목표, 단계별 병렬·배치 최적화) → Dynamo·NIXL(엔진 무관 PD 오케스트레이션, KV-aware 라우팅, KV 계층 offload, NIXL KV 전송)
  6. KV 계층: Mooncake(KV 중심, CPU·DRAM·SSD 분산 KV pool, PD 분리, SLO 기반 조기 거절) + LMCache(엔진 밖 KV 계층, CPU·디스크·원격으로 내리고 올림, prefix 재사용과 PD 전송을 한 인터페이스로)
  - 표기 결정: DeepSeek 배포 수치는 최신인 2025-02 개요(prefill 4노드 EP32, decode 18노드 EP144)를 화면에 쓰고 V3 논문 수치(decode 40노드 EP320)는 각주에. MegaScale-Infer는 논문 용어 "disaggregated expert parallelism"을 쓰고 "(AFD 갈래)"를 덧붙인다. 지표는 TBT로 통일하고 처음 나올 때 TPOT·ITL이 같은 지표라고 적는다. Sarathi-Serve의 prefill 우선(Orca·vLLM)/decode 우선(FasterTransformer) 분류를 섞기 묶음의 비교 축으로 쓴다.
  7. 대규모 EP serving: DeepSeek-V3 배포(prefill·decode 배포 단위 분리, attention DP, 대규모 EP, EPLB, two-batch overlap) → SGLang large-scale EP(96×H100 재현, DeepEP·DP attention·PD·EPLB) → MegaScale-Infer(attention DP와 expert EP를 다른 GPU에, ping-pong micro-batch, M2N 통신, AFD) → DeepInfer(V4.1-Flash용, 운영 E/P/D 분리, prefill 작은 EP/DP, decode Wide EP, 시간 예산 기반 prefill chunk)
- 선택 논문(조사 파일 3절의 "선택" 행)은 계보도와 요약표 본문에 갈래별로 묶어 이름만 넣는다.
- 통일 표기: 모든 방법을 같은 "서빙 타임라인"(GPU별 가로줄, 요청별 색, prefill 블록과 decode step 블록)과 "KV 메모리 지도"(GPU HBM → CPU DRAM → SSD → 원격, block 단위 칸)로 그리고, 방법마다 바뀐 칸만 강조한다. 클러스터 묶음은 "노드 배치도"(prefill 풀·decode 풀·attention GPU·expert GPU, KV 전송 화살표)를 같은 틀로 쓴다. 지표는 throughput·TTFT·TBT·goodput 표기를 통일한다.
- 시각화 방향: 시간축은 서빙 타임라인(요청이 들어오고 나가는 과정을 steps로)이다. 구체 예시(요청 4~6개, 길이, block 크기 16 등 작은 값)로 계산하고 각주에 식을 적는다. 하드웨어 수치는 공식 사양 값만 쓴다.
- EP 통신 kernel(DeepEP 내부)과 병렬화 일반론은 Parallelism deck 한 줄 안내로 넘긴다. speculative decoding은 별도 deck 한 줄 안내.

## 사실

경로 약어: R = `series/transformer/research/09-inference-serving.md`(조사 파일), V = `<vault>/`(vault 루트). 식과 수치는 vault 노트로 대조하고, vault 노트가 없는 것(Orca, Sarathi-Serve, Splitwise, DistServe, SGLang large-scale EP 블로그, Dynamo 문서, MegaScale-Infer, LMCache, DeepInfer README, DeepSeek 추론 시스템 개요)은 원문(논문·공식 블로그·문서·GitHub README)을 읽어 대조한다.

| 사실 | 값과 조건 | 얻은 방법 |
|---|---|---|
| 계보 요약·계보도 | R 1·2절 | R |
| KV cache 출발점 (2017, arXiv:1706.03762) | autoregressive decoder가 이전 토큰 K/V를 재계산하지 않도록 캐시 | R 3절 0행, V `Infrastructure/Inference-Systems/Memory-Management/KV-Caching-Explained.md` |
| MQA decoding 분석 (2019, arXiv:1911.02150) | incremental decode 산술 강도가 KV 읽기에 묶임, KV head 1개(MQA) | R 3절 1행, V `Architectures/Attention/KV-Compression/MQA.md` |
| Efficiently Scaling Transformer Inference (2022, arXiv:2211.05102) | prefill(연산)과 decode(메모리) 비용 모델, TPU 분할 전략(2D weight-stationary 등) | R 3절 2행, V `Infrastructure/Inference-Systems/System-Optimization/Efficiently-Scaling-Transformer-Inference.md` |
| Orca (2022, OSDI) | batch를 요청 단위에서 iteration 단위로, selective batching | R 3절 3행, OSDI 논문 원문 |
| PagedAttention (2023, arXiv:2309.06180) | 고정 크기 block, block table 논리→물리 매핑, 단편화 제거, copy-on-write 공유 | R 3절 4행, V `Infrastructure/Inference-Systems/Memory-Management/PagedAttention.md` |
| RadixAttention (2023, arXiv:2312.07104) | 요청이 끝나도 KV를 radix tree에 보존, 공통 prefix 자동 재사용, cache-aware 스케줄링(최장 prefix 우선), LRU eviction | R 3절 5행, V `Infrastructure/Inference-Systems/Memory-Management/SGLang.md` |
| Sarathi (2023, arXiv:2308.16369) | 긴 prefill을 chunk로 잘라 decode와 같은 batch에(piggyback) | R 3절 6행, V `Infrastructure/Inference-Systems/System-Optimization/SARATHI.md` |
| Sarathi-Serve (2024, arXiv:2403.02310) | 토큰 예산 기반 stall-free scheduling, throughput–TBT 상충 완화 | R 3절 7행, arXiv 원문 |
| Splitwise (2023, arXiv:2311.18677) | prefill·decode 머신 풀 분리, KV 전송, 풀별 다른 하드웨어(H100/A100) | R 3절 8행, arXiv 원문 |
| DistServe (2024, arXiv:2401.09670) | goodput(SLO 지킨 요청률) 목표, prefill·decode 분리, 단계별 병렬·배치 최적화. §1 예의 3.3 rps/GPU는 이상적 계산, 통제 비교는 §6.4 vLLM++ | R 3절 9행, arXiv 원문 |
| Mooncake (2024, arXiv:2407.00079) | KV 중심, CPU·DRAM·SSD 분산 KV pool, PD 분리, KV 재사용, SLO 기반 조기 거절 | R 3절 12행, V `Infrastructure/Inference-Systems/Memory-Management/Mooncake-A-KVCache-centric-Disaggregated-Architecture-for-LLM-Serving.md` |
| DeepSeek-V3 배포 (2024, arXiv:2412.19437 + open-infra-index 2025-02) | prefill·decode 배포 단위 분리, attention DP, MoE 대규모 EP, redundant expert(EPLB), two-batch overlap | R 3절 15행, V `Models/DeepSeek/DeepSeek-V3.md`, GitHub 원문 |
| SGLang large-scale EP (2025-05, LMSYS 블로그) | DeepSeek 구성을 96×H100에서 오픈소스 재현(DeepEP, DP attention, PD 분리, EPLB), 이후 GB200 NVL72 | R 3절 16행, 블로그 원문 |
| Dynamo + NIXL (2025, NVIDIA 문서) | 엔진 무관(vLLM·SGLang·TRT-LLM) PD 오케스트레이션, KV-aware 라우팅(부하+KV 겹침), KV 계층 offload(2025년 KVBM으로 도입, v1.8.0에서 제거되고 엔진 자체 offload·KVCR로 대체), NIXL KV 전송(NVLink·RDMA·TCP), SLA Planner | R 3절 17행, NVIDIA 문서 원문 |
| MegaScale-Infer (2025, arXiv:2504.02263) | attention(DP)과 FFN/expert(EP)를 다른 GPU에, ping-pong micro-batch, All2All 대신 M2N 통신(AFD). §2.3 A100 · Mixtral 8x22B expert당 39 token, 이론 FFN MFU 25% | R 3절 18행, arXiv 원문 |
| LMCache (2025, arXiv:2510.09665) | 엔진 밖 KV 계층, CPU·로컬 디스크·원격으로 내리고 올림, prefix 재사용과 PD KV 전송을 한 인터페이스로 | R 3절 22행, arXiv 원문 |
| DeepInfer (2026, GitHub deepseek-ai/DeepInfer) | V4.1-Flash용 추론 엔진(오픈 릴리스는 offline 추론). 운영 배포 Q&A 기준 E/P/D 분리, prefill EP/DP 2~8, decode Wide EP 64~128, TP·CP 미사용, EPLB(redundant expert prefill GPU당 4·decode 1), 예측 시간 예산(compute_quota_limit, 2차 비용식) 기반 prefill chunk(최대 32,768 토큰) | GitHub README와 doc/inference_deployment_qa.md 원문 |

## 서사 표

논문마다 다섯 박자와 원문 근거 위치는 `narrative.md` 2절, 고친 뒤의 장 배치와 추가 정정은 같은 파일 6절에 있다. 화면의 ①②④⑤는 그 표의 칸만 쓴다. 정정 사항: DistServe의 3.3 rps는 원문이 단계별 단독 측정에서 계산한 이상적 값이고, "원격 KV를 불러오는 쪽이 prefill보다 빠르다"는 Mooncake가 아니라 LMCache §9의 주장(사용자 보고, 통제 비교 없음)이다. Mooncake는 원격 KV 대기가 TTFT를 늘릴 수 있다고 적는다.

## 비교

없음

## 결정과 남은 일

- 대화에서 정한 것: 계보 deck은 하나씩 순서대로 만든다. 앞 deck 여덟 개가 승인됐고 그 피드백은 PRINCIPLES.md에 있다. 이 deck의 7개 묶음은 사용자가 2026-12-21에 승인했다.
- 미확인(화면에 그 주장이 있을 때만 각주에 짧게): 조사 파일 머리말의 arXiv API로 대조하지 못한 ID.

## 참고

- 조사 파일: R
- 공통 원칙과 앞 deck: `../PRINCIPLES.md`, `../01-kv-sharing-compression/` ~ `../08-attention-kernel/`
