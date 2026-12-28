# Inference Serving deck 논문 서사 진단 (2026-12-22)

이 파일은 deck을 고치기 전에 사용자가 확인한 진단표와 서사 표입니다. 기준은 `../PRINCIPLES.md`의 "## 논문 서사" 절이고, 다섯 박자는 ①문제 ②핵심 통찰 ③방법 ④근거 ⑤남은 한계입니다. 1~5절은 고치기 전 상태의 진단이고, 사용자가 승인한 B안으로 deck을 고친 결과는 6절에 적었습니다.

결론부터 적습니다.

- 핵심 논문 15편 가운데 화면만 읽고 ①②④를 모두 답할 수 있는 논문은 없습니다. ④를 조건과 함께 온전히 보이는 논문이 0편이고, ⑤는 15편 중 12편이 화면과 해설 어디에도 없습니다. ①은 7편만 화면에 있습니다.
- 계보도 화살표 15개 중 연결 rubric을 통과하는 화살표는 RadixAttention → LMCache 하나입니다(약함). 화살표에 라벨이 없고, 네 화살표는 원문 관계와 어긋납니다. Efficiently Scaling(2022-11) → Orca(OSDI 2022-07)와 SGLang large-scale EP(2025-05-05) → MegaScale-Infer(arXiv 2025-04-03)는 시간이 거꾸로이고, PagedAttention → Mooncake와 MegaScale-Infer → DeepInfer는 원문이 잇는 앞 논문이 다릅니다.
- 통념 단독 장 1순위는 DistServe(Splitwise와 함께)입니다. 원문이 "기존 시스템은 prefill과 decode를 한 GPU에 섞어 batch하며, 이것이 비용 효율적"이라는 관행을 명시하고, SLO 조건에서는 나누는 쪽이 GPU당 goodput이 높다는 반례를 냅니다. 2순위는 LMCache의 "원격 KV를 불러오는 것은 prefill보다 느리다"는 통념입니다. 지금 deck은 이 주장을 Mooncake 장(장 25)에 원문 근거 없이 두고 있습니다.
- 장 구성은 43장에서 46장으로 늘리는 B안을 추천합니다(4절). 최소안은 44장입니다.

## 0. 표기와 근거 약어

상태 값은 Speculative Decoding 진단(`../10-speculative-decoding/narrative.md`)과 같은 넷입니다.

- 있음: 그 논문의 장 화면 본문(그림·카드·각주 포함)에 그 박자가 rubric 조건대로 있습니다.
- 부분: 화면에 있으나 조건이 빠졌습니다. ①은 막힌 지점 대신 방법 질문만 있거나 다른 논문의 문제를 빌린 경우, ②는 방법은 있으나 "왜 되는가"가 빠진 경우, ④는 headline만 있고 조건이 없거나 원문에 있는 통제 비교를 쓰지 않은 경우입니다.
- 해설에만: cue(해설)에만 있습니다.
- 없음: 화면과 해설 어디에도 없습니다.

근거 약어입니다. arXiv는 HTML 판을 2026-12-22에 받아 절·표 번호를 대조했고, vault 노트가 있는 논문은 노트 경로도 함께 적었습니다(vault 루트 `<vault>/` 기준).

| 약어 | 원문 |
|---|---|
| [ES] | Efficiently Scaling Transformer Inference, arXiv:2211.05102 v1. vault `Infrastructure/Inference-Systems/System-Optimization/Efficiently-Scaling-Transformer-Inference.md` |
| [ORCA] | Orca, OSDI'22 논문 PDF https://www.usenix.org/system/files/osdi22-yu.pdf |
| [PA] | PagedAttention, arXiv:2309.06180 v1. vault `Infrastructure/Inference-Systems/Memory-Management/PagedAttention.md` |
| [SGL] | SGLang(RadixAttention), arXiv:2312.07104 v2. vault `Infrastructure/Inference-Systems/Memory-Management/SGLang.md` |
| [SA] | Sarathi, arXiv:2308.16369 v1. vault `Infrastructure/Inference-Systems/System-Optimization/SARATHI.md` |
| [SS] | Sarathi-Serve, arXiv:2403.02310 v3 |
| [SW] | Splitwise, arXiv:2311.18677 v2 |
| [DIST] | DistServe, arXiv:2401.09670 v3 |
| [DYN] | NVIDIA Dynamo GitHub `ai-dynamo/dynamo` main의 README.md, `docs/fern/pages/developer-guide/knowledge-base/concepts/system-architecture/disaggregated-serving.md`, `docs/fern/pages/developer-guide/advanced-customizations/conditional-disaggregation.md` |
| [MC] | Mooncake, arXiv:2407.00079 v5(v1~v4도 대조). vault `Infrastructure/Inference-Systems/Memory-Management/Mooncake-A-KVCache-centric-Disaggregated-Architecture-for-LLM-Serving.md` |
| [LMC] | LMCache, arXiv:2510.09665 v2 |
| [DSV3] | DeepSeek-V3 Technical Report, arXiv:2412.19437 v2 §3.4. vault `Models/DeepSeek/DeepSeek-V3.md` |
| [OII] | DeepSeek-V3/R1 Inference System Overview, GitHub `deepseek-ai/open-infra-index` `202502OpenSourceWeek/day_6_one_more_thing_deepseekV3R1_inference_system_overview.md` |
| [SGEP] | LMSYS 블로그 2025-05-05 "Deploying DeepSeek with PD Disaggregation and Large-Scale Expert Parallelism on 96 H100 GPUs" |
| [MSI] | MegaScale-Infer, arXiv:2504.02263(HTML은 2025-07 개정판) |
| [DI] | DeepInfer GitHub `deepseek-ai/DeepInfer` main의 `doc/inference_deployment_qa.md` |

출발점인 Attention Is All You Need(장 3)와 MQA decoding 분석(장 3 해설)은 동기 장의 재료이므로 다섯 박자 대상에서 뺐습니다.

## 1. 진단표

장 번호는 `render/dark-NN.png` 순서입니다(43장). "들어오는 화살표"는 계보도(장 6)에서 이 논문으로 들어오는 화살표의 연결 rubric 판정이며, 화살표 15개 전체는 표 아래에 따로 적었습니다.

| 논문 | 장 | ① | ② | ④ | ⑤ | 현재 화면 문구 요약 | 들어오는 화살표 판정 |
|---|---|---|---|---|---|---|---|
| Efficiently Scaling Inference (2022) | 4·5 | 없음 | 있음 | 해설에만 | 부분 | ①: 장 4 유도 질문 "한 forward step은 연산과 HBM 읽기 중 무엇에 묶이나?"(방법 질문, 500B 모델 분할·KV 3 TB라는 원문 문제 없음). ②: 제목 "prefill은 n, decode는 b가 산술 강도"(원문의 분할 전략 통찰은 없음). ④: 장 5 cue "prefill MFU 76%, decode MFU 14%"(서로 다른 batch 조건, 5절 정정 1). ⑤: 장 5 "두 병목이 반대라 스케줄링과 배치가 계보의 주제가 됩니다"(deck의 다리 문장이고 원문 한계는 아님) | MQA → ES: FAIL(MQA가 해설에만 있고 ES ①이 없음) |
| Orca (2022) | 8·9 | 있음 | 부분 | 없음 | 없음 | ①: 장 8 식 라벨 "요청 단위를 끝까지: 짧은 요청도 대기", 장 9 칸 사용률 52%(예시). ②: 제목 "attention만 요청별로"와 카드 "prefill n개, decode 1개"(왜 attention을 batch하지 않아도 손해가 작은지 없음). ④: 장 9는 deck 예시(9 step → 6 step)뿐이고 원문 36.9배는 요약표(장 38)에만 있음 | ES → OR: FAIL(시간 역순, Orca ①의 출처는 요청 단위 batching 시스템) |
| PagedAttention (2023) | 10~12 | 있음 | 있음 | 없음 | 없음 | ①: 장 10 "연속 할당 낭비, 외부 단편화", 장 11 사용률 35%(예시). 원문 측정 20.4~38.2%는 장 11 cue에만. ②: 카드 "OS 비유 page table = block table". ④: 원문 수치 없음(장 11·12는 예시) | ES → PA: FAIL(PA ①은 Orca의 연속 예약에서 나오는데 출처를 밝히지 않음) |
| RadixAttention (2023) | 13~15 | 부분 | 있음 | 없음 | 해설에만 | ①: 유도 질문 "끝난 요청의 KV를 다음 요청이 다시 쓰려면?"(기존 엔진이 끝난 요청의 KV를 버린다는 막힌 지점은 카드 "보존"에 암시). ②: 제목 "causal attention에선 prefix가 같으면 KV도 같아". ④: 장 14·15 예시뿐. ⑤: 장 15 cue "기아 문제" | PA → RA: FAIL(PA ⑤ "미리 정한 prefix만 공유, 대화 턴 사이 KV 미보존"이 화면에 없음) |
| Sarathi (2023) | 16·17 | 있음 | 있음 | 없음 | 없음 | ①: 장 16 식 라벨 "연산 유닛은 대부분 놂"(원문 수치 대신 예시, 원문의 pipeline bubble 문제 없음). ②: 제목 "decode iteration은 꺾임점 아래라 chunk를 295 token 가까이 얹어도 시간이 같습니다". ④: 장 17 예시뿐 | OR → SA: FAIL(Orca ⑤ 없음, Sarathi가 Orca를 직접 반박한 근거 미사용) |
| Sarathi-Serve (2024) | 18·19 | 있음 | 있음 | 부분 | 없음 | ①: 장 18 "prefill 우선과 decode 우선 사이의 상충", 장 19 TBT 16.6 ms·TTFT 30.9 ms(예시). ②: 제목 "TBT SLO에서 token 예산 τ". ④: 장 18 카드 "Mistral-7B, A100 한 장, vLLM 대비 capacity 2.6배"(첫 장에 있고 SLO 조건 없음, Table 4 ablation 미사용) | SA → SS: FAIL(Sarathi ⑤ "처리량만 보고 지연은 다루지 않음"이 화면에 없음) |
| Splitwise (2023) | 20·22 | 해설에만 | 해설에만 | 부분 | 없음 | ①②: 장 22 cue "token 생성은 메모리에 묶여 최신 GPU의 연산을 덜 쓰므로 싼 GPU나 전력 상한"에만 있음. 장 20의 공유 문제 "같은 GPU의 prefill이 decode를 막음"은 DistServe의 문제. ④: 제목 "처리량 1.4배를 20% 낮은 비용", 각주 "같은 비용·전력에서 2.35배"(trace·baseline·시뮬레이터 조건 없음) | OR → PD: FAIL(Orca ⑤ 없음, 아래 DistServe 행과 같은 화살표) |
| DistServe (2024) | 20·21 | 있음 | 있음 | 부분 | 없음 | ①: 장 20 식 라벨 "같은 GPU의 prefill이 decode를 막음", 장 21 colocate 1.6 rps. ②: "분리하면 각 GPU가 자기 단계의 한계까지 받습니다". ④: 제목 "1.6 → 3.3 rps"(원문의 이상적 계산, 5절 정정 3), 카드 "최대 7.4배 요청 또는 12.6배 엄격한 SLO"(조건 없음, §6.4 ablation 미사용) | OR → PD: FAIL |
| Dynamo · NIXL (2025) | 23·24 | 부분 | 있음 | 없음 | 없음 | ①: 유도 질문 "여러 prefill worker 중 어디로 보내야 prefill이 가장 짧나?"(방법 질문). ②: 제목 "KV가 남은 worker로", 식 라벨 "KV 겹침과 낮은 부하를 함께 보고 고름". ④: 화면에 수치 없음. 장 24 "KVBM(2025) → v1.8.0에서 제거"는 한계가 아니라 변경 이력 | PD → DY: FAIL(PD ⑤ 없음) |
| Mooncake (2024) | 25·26 | 부분 | 부분 | 없음 | 없음 | ①: 유도 질문 "가져올까, 다시 계산할까?", 카드 "입력이 출력의 약 720배, prefix 재사용 약 50%"(Mooncake의 문제인 과부하·원격 KV 대기의 TTFT 위반은 없음). ②: 제목 "token당 KV 전송이 재계산보다 빠르면 가져오는 쪽이 이깁니다"(원문 v1~v5에 없는 deck 유도, 5절 정정 4). ④: 장 26은 예시 계산(132.5 ms vs 10.7 ms)뿐 | PA → MC: FAIL(Mooncake ①은 PD 분리 논문에서 옴) |
| LMCache (2025) | 27·28 | 있음 | 부분 | 부분 | 없음 | ①: 장 27 식 라벨 "엔진 안에서 축출되면 사라짐, 다음에 다시 계산". ②: 제목 "256-token chunk로"(왜 page 대신 chunk인지, 즉 작은 I/O가 대역폭을 못 채운다는 통찰 없음). ④: 장 28 각주 "vLLM과 함께 최대 15배 처리량(다회차 QA·문서 분석)"(조건 일부, Table 5 미사용) | RA → LM: PASS(약함. RA 장 13 카드 "축출: memory가 차면 LRU"가 LM ① "축출되면 사라짐"으로 이어짐) |
| DeepSeek-V3 배포 (2024~25) | 29~31 | 있음 | 있음 | 부분 | 없음 | ①: 장 29 유도 질문 "decode에서 expert 가중치를 읽은 만큼 쓰려면?"과 식 라벨 "GPU 한 장이면 expert당 token b·k/E". ②: 제목 "rank 144개의 token을 모으면 expert당 2개에서 288개로". ④: 장 30 "H800 노드당 prefill 73.7k, decode 14.8k token/s"(운영 통계, "통제 비교 없음" 표기 없음) | ES → DS: FAIL(ES ⑤ "dense는 FLOP·통신이 한계, MoE가 후보"가 화면에 없음) |
| SGLang large-scale EP (2025) | 32·33 | 없음 | 부분 | 부분 | 해설에만 | ①: 유도 질문 "H100 노드 수에 맞는 EP 크기를 고르려면?"(방법 질문). ②: 장 33 구성 요소 목록에 "DP attention"만(왜 DP attention인지 없음). ④: "decode 9노드 EP72에서 노드당 22.3k", 장 32 카드 "EPLB로 prefill 1.49배·decode 2.54배"(같은 96 GPU에서 TP16 대비 5.2배라는 통제 비교 미사용). ⑤: 장 33 cue "두 단계를 따로 측정" | DS → SG: FAIL(SG ① 없음) |
| MegaScale-Infer (2025) | 34·35 | 없음 | 부분 | 부분 | 없음 | ①: 유도 질문 "attention 노드와 expert 노드가 서로를 기다리지 않으려면?"(분리 뒤의 내부 문제이고, 왜 분리했는지 없음). ②: 카드 "AFD 갈래: attention은 DP 복제, FFN은 EP"(방법). ④: 장 35 각주 "GPU당 decode 처리량 최대 1.90배, 이종 GPU 비용당 1.7배"(조건 없음, §7.4 ablation 미사용) | SG → MS: FAIL(시간 역순) |
| DeepInfer (2026) | 36·37 | 없음 | 부분 | 없음 | 없음 | ①: 유도 질문 "prefill step마다 몇 token을 계산할지 어떻게 정하나?"(장 내부 문제). ②: 장 37 제목 "prefill은 작은 EP, decode는 Wide EP"(왜 그런지 없음). ④: 화면에 근거 없음, 장 37 cue는 규모("하루 155조 token")뿐 | MS → DI: FAIL(DeepInfer는 AFD를 쓰지 않고 DeepSeek-V3 시스템을 잇습니다) |

집계는 다음과 같습니다(15편).

| 박자 | 있음 | 부분 | 해설에만 | 없음 |
|---|---|---|---|---|
| ① | 7 | 3 | 1 | 4 |
| ② | 8 | 6 | 1 | 0 |
| ④ | 0 | 7 | 1 | 7 |
| ⑤ | 0 | 1 | 2 | 12 |

①②④가 모두 "부분" 이상인 논문은 Sarathi-Serve, DistServe, LMCache, DeepSeek-V3 배포 4편이며, 넷 다 ④가 "부분"이라 rubric은 통과하지 못합니다.

계보도 화살표 15개의 판정입니다. 계보도에는 화살표 라벨이 하나도 없습니다.

| 화살표 | 판정 | 이유 |
|---|---|---|
| Attention Is All You Need → MQA | FAIL | MQA가 해설(장 3 cue)에만 있어 ①이 화면에 없음. 장 3의 "다음 step마다 다시 읽힙니다"가 내용상 이어지는 문장이므로 라벨로 쓰면 됨 |
| MQA → Efficiently Scaling | FAIL | ES ① 없음 |
| Efficiently Scaling → Orca | FAIL | 시간 역순(Orca OSDI'22 7월, ES arXiv 2022-11). Orca ①은 Triton + FasterTransformer의 요청 단위 batching에서 옴 [ORCA §1] |
| Efficiently Scaling → PagedAttention | FAIL | PA ①은 Orca·FasterTransformer의 연속 사전 할당에서 옴 [PA §1, §6.1]. Orca → PA 화살표가 맞음 |
| Efficiently Scaling → DeepSeek-V3 배포 | FAIL | ES ⑤(MoE sparsity가 다음 후보, [ES §7])가 화면에 없음 |
| Orca → Sarathi | FAIL | Sarathi는 "iteration-level scheduling이 pipeline bubble을 없앤다"는 Orca의 주장을 반박하고 decode 비효율을 지적하지만 [SA §3.2], 화면에 Orca ⑤가 없음 |
| Sarathi → Sarathi-Serve | FAIL | Sarathi ⑤ "처리량만 최적화, 지연·대기는 다음 과제" [SA §6]가 화면에 없음 |
| Orca → Splitwise · DistServe | FAIL | 화면의 PD ① "같은 GPU의 prefill이 decode를 막음"은 혼합 batch의 한계지만 Orca 장에 ⑤가 없음. DistServe는 Sarathi식 chunked prefill로도 간섭이 남는다고 직접 지목하므로 [DIST §2.3] Sarathi → DistServe 화살표가 원문 관계에 가까움 |
| Splitwise · DistServe → Dynamo | FAIL | Dynamo ① 없음. 원문 문서는 DistServe를 배경으로 밝힘 [DYN disaggregated-serving.md "Background"] |
| PagedAttention → RadixAttention | FAIL | PA ⑤(제공자가 미리 정한 prefix만 공유 [PA §4.4], 대화 턴 사이 KV를 보존하지 않음 [PA §6.5])가 화면에 없음 |
| RadixAttention → LMCache | PASS(약함) | RA 장 13 "축출"이 LM ① "축출되면 사라짐"으로 이어짐. 원문도 RA 한계로 다층 메모리(DRAM·Disk)를 적음 [SGL §8] |
| PagedAttention → Mooncake | FAIL | Mooncake는 prefill·decode 서버 분리 제안 [7,8,9](Splitwise·DistServe·TetriInfer)을 출발점으로 밝힘 [MC §1.1]. PD → Mooncake가 맞음 |
| DeepSeek-V3 배포 → SGLang large-scale EP | FAIL | SG ① 없음 |
| SGLang large-scale EP → MegaScale-Infer | FAIL | 시간 역순(MegaScale-Infer arXiv 2025-04-03, SGLang 블로그 2025-05-05). MSI ①은 MoE sparsity와 Infinite-LLM의 attention 분리에서 옴 [MSI §1] |
| MegaScale-Infer → DeepInfer | FAIL | DeepInfer는 "DeepSeek-V3/R1 추론 시스템처럼 attention DP(#DP = #EP)"라고 밝히며 attention과 FFN을 나누지 않음 [DI "Inference system overview"]. DeepSeek-V3 배포 → DeepInfer가 맞음 |

## 2. 서사 표

칸마다 원문 근거 위치를 적습니다. ④는 통제 비교를 먼저 적고, 없으면 "통제 비교 없음"과 headline을 조건과 함께 적습니다. "미확인"은 원문에서 확인하지 못한 항목입니다.

### Efficiently Scaling Transformer Inference (Pope 2022, arXiv:2211.05102)

| 박자 | 내용 | 근거 |
|---|---|---|
| ① | 500B급 dense 모델은 칩 하나에 들어가지 않고, 생성은 token 하나씩 순차라 학습보다 병렬화가 어렵습니다. batch 512, 문맥 2048이면 KV cache가 3 TB로 파라미터의 3배가 되며, 이를 읽는 동안 연산 코어는 거의 놉니다 | [ES] §1, §2.1 |
| ② | step 시간을 가중치·KV 읽기 시간과 2N FLOP 연산 시간으로 나눈 해석 모델이 있으면, 지연·처리량 목표마다 최적 분할과 batch를 계산으로 고를 수 있습니다. batch가 커지면 activation이 가중치보다 커져 가중치를 옮기는 분할이 유리해집니다 | [ES] §1 "two keys", §2, §3.2.3(Fig. 3) |
| ③ | decode는 2D weight-stationary, prefill은 XYZ weight-gathered, MQA는 head 대신 batch로 분할 | [ES] §3, 장 4 |
| ④ | 통제 비교: PaLM 540B, TPU v4 64개, 메모리의 30%를 KV에 줄 때 MQA를 batch로 나누면 head로 나눌 때보다 최대 문맥이 최대 32배입니다. 같은 64칩에서 분할과 batch를 바꾼 구성표는 prefill batch 512 MFU 76%, decode batch 64 MFU 14%, decode batch 512 MFU 33%입니다 | [ES] Table 1(§4.2), Table 2(§4) |
| ⑤ | dense Transformer는 FLOP 수와 칩 간 통신량이 근본 한계이며, MoE 같은 sparsity와 adaptive computation이 다음 후보라고 적습니다 | [ES] §7 |

### Orca (Yu 2022, OSDI'22)

| 박자 | 내용 | 근거 |
|---|---|---|
| ① | Triton + FasterTransformer처럼 요청 단위로 batch를 엔진에 넘기면, 일찍 끝난 요청은 batch 전체가 끝날 때까지 반환되지 못하고 새 요청은 현재 batch가 끝날 때까지 기다립니다 | [ORCA] Abstract, §1 |
| ② | 엔진을 iteration 하나씩 호출하면 매 step 요청을 넣고 뺄 수 있습니다. 길이가 다른 요청의 attention은 batch할 수 없지만, attention에는 파라미터가 없어 batch해도 가중치 읽기 재사용 이득이 없으므로 attention만 요청별로 나눠도 손실이 작습니다 | [ORCA] §1 끝 두 문단, §3 S2 |
| ③ | iteration-level scheduling, selective batching, 요청별 max_tokens 기반 KV 예약 | [ORCA] §3, §4.2, 장 8 |
| ④ | 통제 비교 없음(FasterTransformer 대비 시스템 비교). GPT-3 175B, Azure A100 40GB VM, 중앙 정규화 지연 190 ms에서 처리량 0.185 → 6.81 req/s(36.9배). 모든 요청 길이가 같아 조기 종료 문제가 없는 trace에서도 max batch 1을 빼면 Orca가 앞섭니다. 175B에 쓴 GPU 수는 미확인 | [ORCA] §6(Fig. 10, Fig. 11) |
| ⑤ | scheduler가 요청마다 max_tokens 칸의 KV를 미리 예약하므로 실제 출력이 짧아도 그만큼 메모리를 잡아 둡니다. 범용 엔진 인터페이스 설계는 과제로 남겼습니다 | [ORCA] §4.2(Algorithm 1), §7. PagedAttention이 이 예약을 낭비로 지목([PA] §1, §6.1) |

### PagedAttention (Kwon 2023, arXiv:2309.06180)

| 박자 | 내용 | 근거 |
|---|---|---|
| ① | 기존 시스템(Orca, FasterTransformer)은 프레임워크가 연속 텐서를 요구해 요청마다 최대 길이(예: 2048 token)만큼 연속 KV를 미리 잡습니다. 그 결과 KV 메모리의 20.4~38.2%만 실제 token 상태를 담고, 같은 요청의 여러 sample도 KV를 공유하지 못합니다 | [PA] §1(Fig. 2), §3 |
| ② | KV를 OS paging처럼 고정 크기 block으로 나누면 물리 위치가 연속일 필요가 없어, 낭비는 마지막 block 안으로 줄고 외부 단편화가 사라지며 block 단위 공유가 가능해집니다 | [PA] §1, §4 첫 문단 |
| ③ | block table, copy-on-write, block 16 token | [PA] §4, 장 10~12 |
| ④ | 통제 비교: 같은 구현 위에 Orca를 KV 예약 방식만 다르게 세 가지(Max: 2048 예약, Pow2, Oracle: 실제 출력 길이를 미리 앎)로 만들어 비교했습니다. ShareGPT에서 같은 지연을 유지하며 요청률이 Oracle 대비 1.7~2.7배, Max 대비 2.7~8배입니다. OPT-13B·Alpaca에서 Oracle 대비 이득은 basic sampling 1.3배, beam width 6에서 2.3배입니다. 모델별 GPU 구성은 미확인 | [PA] §6.1, §6.2, §6.3 |
| ⑤ | 간접 참조로 attention kernel 지연이 FasterTransformer보다 20~26% 늘고, block 크기에 민감합니다. prefix 공유는 제공자가 미리 정한 prefix만 지원하고, 대화 턴 사이의 KV는 다른 요청 자리를 차지하므로 보존하지 않습니다 | [PA] §7.1, §7.2, §4.4 "Shared prefix", §6.5 |

### RadixAttention (Zheng 2023, arXiv:2312.07104)

| 박자 | 내용 | 근거 |
|---|---|---|
| ① | 기존 엔진은 요청이 끝나면 KV를 버려 여러 생성 호출(few-shot, 다회차 대화, tree-of-thought)이 같은 prefix를 반복 계산합니다. vLLM은 기본 prefix 공유만 지원하고, 네 가지 공유 패턴을 모두 자동으로 처리하는 시스템이 없습니다 | [SGL] §1, §3 첫 문단, App. A.1(Fig. 9) |
| ② | KV는 앞 token에만 의존하므로 끝난 요청의 KV를 radix tree에 LRU cache로 남기면 공통 prefix를 자동 재사용할 수 있습니다. cache와 실행 중 요청이 같은 메모리 pool을 쓰고, batch가 공간을 원하면 cache를 비웁니다 | [SGL] §3, App. A.1 |
| ③ | radix tree, 참조 수가 0인 leaf부터 LRU 축출, 최장 prefix 우선 스케줄링 | [SGL] §3, 장 13~15 |
| ④ | 통제 비교: Llama-7B, A10G 한 장에서 No Cache, 표 기반 cache(tree 없음), FCFS, 무작위 순서를 하나씩 끈 ablation에서 모든 구성 요소가 있어야 최고 성능입니다(그림 값만 있고 본문 수치는 미확인). headline은 최대 6.4배 처리량이고, Chatbot Arena 한 달 운영 적중률은 Vicuna-33B 74.1%, LLaVA-Next-34B 52.4%입니다 | [SGL] §6.3(Fig. 8c), App. 실험 설정, Abstract, §6 |
| ⑤ | 탐욕적 cache-aware 스케줄링은 기아를 일으킬 수 있고, DRAM·Disk 같은 다층 메모리로 RadixAttention을 넓히는 일은 과제로 남겼습니다 | [SGL] §3 "starvation", §8 |

### Sarathi (Agrawal 2023, arXiv:2308.16369)

| 박자 | 내용 | 근거 |
|---|---|---|
| ① | prefill은 batch 1에서도 GPU를 채우지만 decode는 token 하나씩이라 연산을 거의 쓰지 못합니다. LLaMA-13B, A6000, batch 1에서 decode의 token당 비용은 prefill의 200배입니다. Orca는 iteration-level scheduling이 pipeline bubble을 없앤다고 했지만, micro-batch마다 prefill·decode 구성이 달라 bubble이 남습니다 | [SA] §1, §3.1(Fig. 3), §3.2 |
| ② | prefill과 decode를 한 batch에 섞으면 연산 사용률이 고르게 높아집니다. prefill을 chunk로 자르면 prefill 하나로 여러 혼합 batch를 만들어 더 많은 decode를 얹을 수 있습니다 | [SA] §1 "key insight", §3.3 |
| ③ | chunked prefill, decode-maximal batching | [SA] §4, 장 16·17 |
| ④ | 통제 비교: LLaMA-13B, A6000, 문맥 1K에서 prefill-only/decode-only baseline 대비 Sarathi(chunk 256)는 처리량 1.27배, 최선 조건의 Orca는 1.11배입니다. chunk 64는 prefill만 보면 크게 느리지만 decode를 더 얹어 baseline과 비슷한 처리량을 냅니다 | [SA] §5.2(Fig. 11), §5.4(Fig. 13) |
| ⑤ | 처리량만 최적화했고 지연·대기·공정성은 스케줄링 정책을 다시 봐야 합니다. chunk 크기를 고르는 방법을 남겼고, 같은 길이 요청과 3K 이하 문맥만 실험했습니다 | [SA] §6 |

### Sarathi-Serve (Agrawal 2024, arXiv:2403.02310)

| 박자 | 내용 | 근거 |
|---|---|---|
| ① | 기존 스케줄러는 decode 우선(FasterTransformer, 처리량 손해)이나 prefill 우선(Orca·vLLM, TBT 손해) 중 하나라 처리량과 지연을 함께 얻지 못합니다. vLLM에서 긴 prefill이 진행 중인 decode를 몇 초씩 멈춥니다(generation stall, Yi-34B, A100 2장, arxiv-summarization) | [SS] §1(Fig. 1, Fig. 2) |
| ② | iteration마다 prefill token 수를 예산으로 제한하면 iteration 지연이 prompt 길이와 거의 무관해지므로, decode를 멈추지 않고 새 요청을 넣을 수 있습니다 | [SS] §1, §4.2 |
| ③ | token 예산 기반 stall-free batching, chunked prefill | [SS] §4, 장 18·19 |
| ④ | 통제 비교: Yi-34B, A100 2장, token 예산 1024에서 구성 요소를 하나씩 쓰면 hybrid batching만은 P99 TBT 0.68 s, chunked prefill만은 P50 TTFT 1.04 s이고 둘을 함께 쓰면 TTFT 0.76 s·TBT 0.14 s입니다(openchat_sharegpt4). headline은 Mistral-7B, A100 한 장에서 vLLM 대비 capacity 2.6배이며, 이 수치의 SLO 설정은 미확인입니다 | [SS] §5.4.2(Table 4), Abstract |
| ⑤ | token 예산을 workload에 맞춰 동적으로 바꾸는 일은 과제입니다. chunked prefill은 통째 prefill보다 약간 느려 TTFT에서 분리 방식에 지고, 분리 방식과의 정량 비교는 남겼습니다 | [SS] §5.1, §6 |

### Splitwise (Patel 2023, arXiv:2311.18677)

| 박자 | 내용 | 근거 |
|---|---|---|
| ① | 최신 batching에도 token 단계는 연산을 덜 씁니다. 혼합 continuous batching은 conversation trace에서 시간의 60~70%를 활성 token 20개 이하로 돌고, 한 머신에서 두 단계를 섞으면 지연이 들쭉날쭉해 SLO를 지키려 GPU를 과잉 배치합니다. A100 → H100에서 연산은 3.43배인데 HBM 대역폭은 1.64배, 용량은 그대로입니다 | [SW] §I(Table I), §III-B(Insight II) |
| ② | token 단계는 최신 GPU의 연산이 필요 없습니다. H100 전력을 700 W에서 350 W로 50% 낮춰도 token 단계 지연은 거의 변하지 않으므로, 단계마다 다른 하드웨어와 전력을 고를 수 있습니다 | [SW] §III-F(Fig. 9, Insight VI·VII) |
| ③ | prompt 풀·token 풀·mixed 풀, 층별 KV 전송(InfiniBand, MSCCL++) | [SW] §IV, 장 22 |
| ④ | 통제 비교: 같은 전력 예산(DGX-H100 40대분), conversation trace, 시뮬레이터에서 Baseline-A100 대비 Splitwise-AA는 같은 전력·비용으로 처리량 2.15배, Splitwise-HA는 10% 낮은 비용으로 1.18배입니다. KV 전송은 E2E의 0.8%, 두 번째 token 지연 +16.5%입니다(직렬 전송은 64%). headline "1.4배를 20% 낮은 비용"의 실험 절은 미확인 | [SW] §VI-B(Fig. 18a), §VI-A(Fig. 15), Abstract |
| ⑤ | H100과 A100 사이 InfiniBand 연결은 흔하지 않고, 이종 GPU로 데이터센터가 조각나며, 다회차 대화에서 KV를 다시 prompt 머신으로 보내야 할 수 있습니다 | [SW] §VII |

### DistServe (Zhong 2024, arXiv:2401.09670)

| 박자 | 내용 | 근거 |
|---|---|---|
| ① | 기존 시스템은 가중치와 KV를 공유하려 두 단계를 한 GPU에 두고 처리량을 최대화합니다. 13B, A100 한 장, 입력 512·출력 64에서 colocate의 goodput은 1.6 rps인데 prefill만 돌리면 5.6, decode만 돌리면 10 rps입니다. Sarathi식 chunked prefill은 간섭을 줄일 뿐 없애지 못하고, chunk마다 앞 KV를 다시 읽어 prefill이 느려집니다 | [DIST] §1(Fig. 1), §2.3 |
| ② | 두 단계를 다른 GPU에 두면 간섭이 사라지고, 단계마다 GPU 수와 병렬 전략을 TTFT·TPOT 목표에 따로 맞출 수 있습니다. 분리로 생기는 KV 통신은 현대 GPU 클러스터에서 작습니다 | [DIST] §1, §2.3 "Opportunities", §3.3 |
| ③ | goodput 목표의 배치 탐색 알고리즘(고·저 노드 친화도), prefill·decode instance 분리 | [DIST] §4, 장 20·21 |
| ④ | 통제 비교: OPT-66B, ShareGPT(시뮬레이터, 실측 대비 오차 2% 미만)에서 colocate에 병렬 전략 탐색을 더한 vLLM++는 vLLM과 같은 goodput이고, 분리한 DistServe만 오릅니다. 실측은 ShareGPT chatbot에서 vLLM 대비 요청률 2.0~4.6배, OPT-66B code completion 5.7배. headline 최대 7.4배 요청(DeepSpeed-MII 대비)·12.6배 엄격한 SLO(vLLM 대비, SLO 달성 90%). 장 21의 2:1 묶음 3.3 rps는 단계별 측정에서 계산한 이상적 값입니다 | [DIST] §6.4(Fig. 11, Table 2), §6.2(Fig. 8·9), §1 |
| ⑤ | 지연이 중요하지 않은 offline 처리량 목표에서는 chunked prefill이 낫고, GPU가 몇 장뿐이면 설계 공간이 좁아 분리하지 않는 편이 낫습니다. 긴 문맥은 한계가 아닙니다. 원문은 전송량이 prompt 길이에 비례해 늘지만 prefill 계산이 더 빨리 늘어 전송 비중은 줄어든다고 적습니다(6절 추가 정정 1) | [DIST] §7 |

### Dynamo · NIXL (NVIDIA 2025)

| 박자 | 내용 | 근거 |
|---|---|---|
| ① | 대부분의 추론 엔진은 GPU 한 장이나 노드 하나만 최적화합니다. 여러 노드에서 PD 분리·라우팅·KV 계층을 엔진마다 따로 짜야 합니다 | [DYN] README "What Dynamo Does" |
| ② | 엔진 위에 orchestration 층을 두고, 요청을 worker 부하와 KV 겹침으로 라우팅하면 중복 prefill을 피할 수 있습니다. 분리의 핵심은 prefill VRAM에서 decode VRAM으로 가는 비동기 KV 전송입니다 | [DYN] README "Capability" 표, disaggregated-serving.md "Efficient KV Transfer" |
| ③ | KV-aware router, Planner, NIXL, 실행 중 xPyD 재구성 | [DYN] disaggregated-serving.md, 장 23·24 |
| ④ | 통제 비교 없음. KV-aware routing으로 Qwen3-Coder 480B에서 TTFT 2배(Baseten 벤치마크), GB200 NVL72의 DeepSeek R1이 Dynamo 없는 B200 대비 GPU당 처리량 7배(InferenceX). 두 결과의 세부 조건은 외부 링크에 있고 미확인 | [DYN] README "Key Results" |
| ⑤ | 분리는 어느 단계도 공짜로 만들지 않습니다. 동시성이 낮으면 합친 worker가 전송·풀 단편화를 피해 낫고, decode KV 용량이 병목이면 prefill 복제를 늘릴수록 전체 용량이 줄 수 있습니다. 그래서 요청마다 분리 여부를 고르는 conditional disaggregation(실험 기능)을 둡니다 | [DYN] disaggregated-serving.md "Capacity effects of disaggregation", conditional-disaggregation.md |

### Mooncake (Qin 2024, arXiv:2407.00079)

| 박자 | 내용 | 근거 |
|---|---|---|
| ① | Kimi는 GPU 공급이 부족해 피크 때 과부하가 일상인데, 기존 연구는 모든 요청을 처리한다고 가정합니다. 처리량을 올리는 두 방법(KV 재사용, 큰 batch)은 각각 TTFT(원격 KV 대기)와 TBT를 늘려 SLO를 깹니다. 평균 입력 8,590 token·출력 182 token(약 720배)이고 cache 용량을 키워도 적중률은 55%에서 포화합니다 | [MC] §1.1, §4.2(Table 1), §7 |
| ② | 스케줄링의 중심은 KV cache입니다. GPU 클러스터에서 놀던 CPU·DRAM·SSD를 전역 KV pool로 묶고, 전역 스케줄러가 prefix 적중 길이와 대기 시간을 함께 보고 prefill instance를 고르며, SLO를 못 지킬 요청은 prefill 전에 거절합니다 | [MC] Abstract, §1.1, §6.1, §7.2 |
| ③ | Conductor, 분산 KV pool, chunked pipeline parallelism, layer-wise prefill, 예측 기반 조기 거절 | [MC] §3, §5, §6, §7, 장 25·26 |
| ④ | 통제 비교: 같은 4 instance(A800 8장 노드, 노드 간 800 Gbps RDMA, LLaMA2-70B 구조의 dummy 모델)에서 Mooncake 3P+1D는 vLLM 4 instance 대비 SLO 안 처리량이 ArXiv Summarization +20%, L-Eval +40%입니다. 8P+8D에서 무작위·부하 균형·cache-aware·KV 중심 스케줄링을 비교하면 KV 중심이 평균 TTFT와 SLO 달성률 모두 앞섭니다(그림 값만 있고 수치 미확인). headline은 시뮬레이션 최대 +525%, 실제 workload에서 요청 75% 더 처리 | [MC] §8.1.1(Fig. 11), §6.2(Fig. 8), Abstract |
| ⑤ | 우선순위·SLO가 다른 요청의 스케줄링과 부분 적중·만료 처리가 남았습니다. decode attention의 산술 강도는 batch로 늘지 않으므로 attention을 다른 연산자와 떼어 메모리 대역폭 중심 가속기에 두는 분리 구조를 다음 방향으로 적습니다 | [MC] §10 |

### LMCache (Liu 2025, arXiv:2510.09665)

| 박자 | 내용 | 근거 |
|---|---|---|
| ① | KV는 전통적으로 한 요청 안에서 GPU 메모리에만 머뭅니다. 사용자가 저장하는 KV 총량은 GPU 메모리를 크게 넘었고, 요청 간 재사용과 PD 분리 모두 KV를 GPU 밖으로 옮겨야 합니다. 그런데 paged 엔진은 page가 16~64 KB로 작아 전송이 작은 I/O 수천 개로 쪼개지고, 망과 PCIe 대역폭을 채우지 못합니다 | [LMC] Abstract, §1, §3.1.1 |
| ② | 엔진의 page 대신 설정 가능한 큰 chunk(기본 256 token) 단위로 옮기고 연산과 I/O를 겹치면 저장소·GPU 사이 대역폭을 채울 수 있습니다. 엔진과는 표준 connector로만 이어 엔진 변경을 흡수합니다 | [LMC] §1 "#1·#2", §5 |
| ③ | batched 이동, 연산·I/O pipelining, zero-copy, KV connector, 제어 API(pin·lookup·이동·압축) | [LMC] §5~§7, 장 27·28 |
| ④ | 통제 비교: CPU 메모리에서 KV를 올리는 대역폭이 vLLM 자체 CPU offloading(page 단위 이동) 88 Gbps 대비 LMCache(chunk 단위) 400 Gbps입니다. 이 표의 모델·GPU 조건은 미확인(실험 환경은 H100 8장 서버). headline은 vLLM과 함께 다회차 QA·문서 분석에서 최대 15배 처리량 | [LMC] §8.6(Table 5), §8.1, Abstract |
| ⑤ | 입력이 길어 최근 token만 남기는 context truncation이 prefix 적중률을 85%에서 45%로 떨어뜨립니다(Company F trace). 산업 성능에 집중해 attention 변형을 끼우는 연구용 API는 뒤로 미뤘습니다 | [LMC] §9 |

### DeepSeek-V3 배포 (DeepSeek-AI 2024, arXiv:2412.19437 §3.4 + 2025-02 개요)

| 박자 | 내용 | 근거 |
|---|---|---|
| ① | layer마다 256개 중 8개 expert만 켜지는 sparsity 때문에 expert당 batch를 채우려면 전체 batch가 극도로 커야 합니다. SLO와 높은 처리량을 함께 지키려 prefill과 decode를 다른 배포 단위로 나눕니다 | [OII] "Large-scale Cross-node EP", [DSV3] §3.4 첫 문단 |
| ② | 노드를 가로지르는 EP는 batch를 키워 행렬 연산 효율을 올리고, GPU마다 expert 몇 개만 두어 메모리 접근을 줄여 지연도 낮춥니다. 대신 생기는 통신은 micro-batch 둘을 번갈아 돌려 연산 뒤에 숨기고, DP 사이 부하는 balancer로 맞춥니다 | [OII] "System Design Principles" |
| ③ | prefill EP32·DP32, decode EP144·DP144, redundant expert 32개(EPLB), two-batch overlap, decode 5단 pipeline | [OII], [DSV3] §3.4.1·§3.4.2, 장 29~31 |
| ④ | 통제 비교 없음. 2025-02-27~28 하루 운영 통계: H800 노드당 평균 prefill 입력 약 73.7k token/s(KV 적중 포함), decode 출력 약 14.8k token/s, 입력의 56.3%가 디스크 KV cache 적중, 평균 출력 속도 20~22 token/s | [OII] "Statistics of DeepSeek's Online Service" |
| ⑤ | EP는 노드 간 통신과 DP 부하 균형이라는 복잡도를 더합니다. V3 논문 시점에는 동적 redundancy와 decode의 micro-batch 겹치기를 아직 탐색 중이라고 적었습니다 | [OII] 첫 절, [DSV3] §3.4.1·§3.4.2 끝 문단 |

### SGLang large-scale EP (LMSYS 2025-05-05)

| 박자 | 내용 | 근거 |
|---|---|---|
| ① | DeepSeek은 추론 시스템 설계를 공개했지만, MLA와 MoE를 대규모로 서빙하는 오픈소스 구현이 그 처리량에 이르지 못했습니다. MLA는 KV head가 하나라 TP로 나누면 KV가 장치마다 중복됩니다 | [SGEP] 서두, "Attention Layers" |
| ② | attention은 DP로 나눠 KV 중복을 없애고, expert는 EP로 나눠 가중치 메모리를 분산하며, PD 분리로 prefill(normal dispatch)과 decode(low-latency dispatch)에 다른 DeepEP 모드를 씁니다. redundant expert 32개로 288개를 만들면 EP 크기를 72·12처럼 2의 거듭제곱이 아니게 고를 수 있습니다 | [SGEP] "Parallelism Design", "PD Disaggregation", "EPLB" |
| ③ | DP attention, DeepEP, DeepGEMM, two-batch overlap, EPLB, PD 분리 | [SGEP], 장 32·33 |
| ④ | 통제 비교: 같은 96×H100에서 TP16 × 6 대비 decode(9노드 EP72, 입력 2K) 노드당 22,282 token/s로 5.2배, prefill(4노드 EP32) 최대 3.3배입니다. EPLB는 prefill 1.49배·decode 2.54배, TBO는 같은 token 수에서 27~35%를 더합니다 | [SGEP] "Evaluation", "EPLB", "TBO" |
| ⑤ | 처리량에 집중해 TTFT 2~5 s, ITL 약 100 ms라 실시간 용도에는 지연 최적화가 남았습니다. EPLB는 같은 분포 데이터로만 실험했고, 두 단계를 따로 측정하며 상대 단계 자원은 충분하다고 가정했습니다 | [SGEP] "Limitations and Future Work", "Evaluation" |

### MegaScale-Infer (Zhu 2025, arXiv:2504.02263)

| 박자 | 내용 | 근거 |
|---|---|---|
| ① | MoE의 계산량 감소가 실제 서빙 비용 감소로 이어지지 않습니다. A100에서 FFN이 연산에 묶이려면 batch 156 token이 필요한데, Mixtral 8x22B(top-2, expert 8)는 expert당 39 token만 받아 이론 MFU가 25%입니다. KV 메모리와 지연 목표 때문에 batch를 더 키울 수도 없습니다 | [MSI] §1, §2.3 |
| ② | attention을 떼어 DP로 여러 벌 복제하면 여러 attention replica의 token이 한 expert로 모여 expert가 연산에 묶입니다. 두 모듈을 다른 GPU에 두면 attention에는 메모리 대역폭이 싼 GPU, FFN에는 연산이 싼 GPU를 고를 수 있습니다 | [MSI] §1, §2.4 |
| ③ | disaggregated expert parallelism(AFD 갈래), ping-pong pipeline, M2N 통신, 배치 계획 탐색 | [MSI] §4, §5, 장 34·35 |
| ④ | 통제 비교: Ampere 80GB 노드에서 kernel 성능이 비슷한 colocate vLLM 대비, 분리만으로(NCCL 통신) 처리량 최대 4.66배, 자체 M2N 통신으로 최대 1.53배를 더합니다. micro-batch를 1 → 2로 늘리면 처리량 1.9배, 3이면 Mixtral 8x22B·DBRX·Scaled-MoE에서 1.10·1.28·1.38배를 더합니다. headline은 GPU당 decode 처리량 최대 1.90배(Scaled-MoE, TensorRT-LLM 대비, TBT 150 ms) | [MSI] §7.4(Fig. 13, Fig. 14), §7.2, Abstract |
| ⑤ | ping-pong은 attention과 FFN 연산 시간이 비슷해야 효과가 있고, micro-batch 하나의 token 지연은 줄이지 못합니다. 실제 traffic에서 expert 부하가 크게 불균형하고, prefill에서는 batch마다 크게 흔들립니다 | [MSI] §1, §7.2, §8 |

### DeepInfer (DeepSeek 2026, GitHub deepseek-ai/DeepInfer)

| 박자 | 내용 | 근거 |
|---|---|---|
| ① | 여러 vendor의 가속기에서 돌리고, 일반 8-GPU 서버(prefill)와 64~128-GPU 슈퍼노드(decode)로 구성하며, KV cache를 72시간 넘게 보존해 반복 prefill을 줄이는 것을 처음부터 목표로 잡았습니다 | [DI] 서두 "three goals" |
| ② | prefill은 이미 expert당 batch가 충분하므로 HBM이 허락하는 가장 작은 EP/DP로 부하 균형과 NVLink 트래픽을 줄이고, decode는 Wide EP로 step당 expert 메모리 트래픽을 줄입니다. 저장소가 전역이라 어느 engine이든 어느 prefix에 적중할 수 있으므로 prefix 친화 라우팅을 하지 않습니다 | [DI] "Inference system overview", "Data-parallel load balancing" |
| ③ | E/P/D 분리, prefill EP/DP 2~8, decode EP/DP 64~128, 시간 예산(compute_quota_limit)과 2차 비용식으로 푸는 prefill chunk, 3FS KV 저장 | [DI], 장 36·37 |
| ④ | 통제 비교: 같은 offline 벤치마크 스크립트로 decode EP8과 EP64를 비교한 그래프가 있으나 본문에 수치가 없어 미확인. 측정한 EP 부하 불균형(가장 느린 rank ÷ 평균)은 prefill EP4DP4 1.074, EP2DP2 1.045, decode 1.090. CP는 DP보다 end-to-end로 최대 5% 느립니다 | [DI] "Inference system overview"(Fig. wide_ep_decode_pareto), "Expert-parallel load balancing" |
| ⑤ | KV cache 관리와 부하 균형 구성 요소는 내부 인프라에 묶여 아직 공개하지 않았습니다. EP를 키우면 메모리 병목이 풀린 뒤에는 통신·동기화 비용이 늘고, CP는 EP 부하 균형을 악화시켜 쓰지 않습니다 | [DI] 서두, "Kernel implementation", "Inference system overview" |

## 3. 통념 장 후보

| 순위 | 논문 | 통념 → 이 논문 | 원문 명시 | 단독 장 판단 |
|---|---|---|---|---|
| 1 | DistServe(+ Splitwise) | 통념: prefill과 decode는 가중치와 KV를 공유하므로 한 GPU에서 섞어 batch하는 것이 비용 효율적이다 → 이 논문: TTFT·TPOT SLO가 있으면 두 단계를 나눈 쪽이 GPU당 goodput이 높다(13B, A100: colocate 1.6 rps vs 단계별 5.6·10 rps) | 명시. [DIST] §1 "existing LLM serving systems typically colocate both phases", §2.3 "Colocating and batching ... as in existing systems, is cost-effective for service providers. However, in the presence of SLOs ..." Splitwise는 "token 단계에 최신 GPU 연산이 필요 없다"를 주장하지만 반대 통념을 누구에게 귀속하지는 않습니다([SW] Abstract) | 단독 장 추천. 원문이 통념을 명시하고 vLLM++ ablation(colocate에 병렬 탐색을 더해도 이득 없음)이 통제 비교로 받칩니다. 반례의 조건을 제목에 넣어야 합니다. DistServe 스스로 offline 처리량 목표에서는 chunked prefill이 낫다고 적으므로([DIST] §7) 제목은 "SLO가 있으면"입니다 |
| 2 | LMCache | 통념: 원격 저장소에서 KV를 불러오는 것은 prefill을 다시 하는 것보다 느리다 → 이 논문: 저장소 대역폭이 1 GB/s 안팎으로 오른 지금은 불러오는 쪽이 TTFT가 22~32% 낮다 | 명시. [LMC] §9 "Traditionally, it was believed that loading KV cache from remote storage ... was thought to be slower than performing a full prefill". 같은 절에 "KV는 고정 system prompt에만 재사용된다고 생각했다 → 실제 적중률 50%"도 명시 | 단독 장 후보. 원문 명시는 분명하지만 근거가 사용자 보고(Company C)라 통제 비교가 없습니다. 장 25의 예시 계산(재계산 132.5 ms vs RDMA 10.7 ms)을 이 장의 그림으로 옮기면 장 수를 늘리지 않고도 가능합니다. Mooncake는 반대로 "원격 KV 재사용은 TTFT를 늘린다"고 적으므로([MC] §1.1) 두 원문을 조건(망·저장소 대역폭)으로 대비할 수 있습니다 |
| 3 | MegaScale-Infer | 통념: MoE는 활성 파라미터가 적어 서빙도 싸다 → 이 논문: decode에서는 expert당 token이 줄어 FFN이 메모리에 묶이고 MFU가 25%까지 떨어진다 | 부분 명시. [MSI] §1 "reduced computational complexity does not necessarily translate into lower computational costs in practical serving scenarios". 통념의 주체는 밝히지 않음 | 단독 장 대신 MegaScale-Infer 첫 장의 ①로 추천. 4절 B안의 추가 1장이 이 자리입니다 |
| 참고 | Sarathi | 통념: 추론에는 backward가 없으니 micro-batch를 쓰면 pipeline bubble이 사라진다(Orca, FasterTransformer, FastServe) → 이 논문: prefill·decode 구성이 micro-batch마다 달라 bubble이 남는다 | 명시. [SA] §3.2 "one might expect ... Orca suggests that the use of iteration-level scheduling eliminates bubbles" | 단독 장 불필요. deck이 pipeline parallelism을 다루지 않으므로 Sarathi ①에 한 줄로 충분합니다 |
| 참고 | Mooncake | 통념: 모든 요청을 처리한다고 가정한다 → 이 논문: 과부하에서는 prefill 전에 거절해야 낭비가 준다 | 명시. [MC] §1.1, §7 "existing work on LLM serving assumes all requests will be processed" | 단독 장 불필요. deck은 조기 거절을 단어로만 다루므로 Mooncake ①에 넣습니다 |
| 참고 | Efficiently Scaling | 통념: 추론은 서버 한 대 안에서 한다 → 64칩 이상으로 넓혀야 최저 지연이 나온다 | 명시. [ES] §7 "traditional paradigm of single-server inference" | 단독 장 불필요 |

Sarathi(chunked prefill)는 "prefill과 decode를 섞는 것이 좋다"는 쪽이라 DistServe의 통념과 정반대 편에 섭니다. Sarathi-Serve(2024-03)와 DistServe(2024-01)는 거의 같은 시기에 서로를 한계로 지목합니다. DistServe는 chunked prefill이 간섭을 없애지 못한다고 하고([DIST] §2.3), Sarathi-Serve는 분리가 고대역폭 연결을 요구하고 prefill GPU의 메모리를 놀린다고 합니다([SS] §6). 지금 deck의 결론 문장 "섞어 쓰다가 점점 나눠 온 역사"는 두 방식을 순서로 그리지만, 원문 관계는 같은 문제에 대한 두 답이고 Dynamo 문서가 동작점(동시성, decode KV 용량)에 따라 둘 중 하나를 고르라고 적습니다([DYN] "Capacity effects of disaggregation").

## 4. 장 구성안

추천은 B안(46장)입니다. A안은 최소안입니다.

- A안(44장): DistServe 통념 장 1장만 더하고, 나머지 박자는 기존 장 안에 문구와 카드로 넣습니다. 계보도는 화살표 라벨과 5절의 화살표 정정만 합니다. 이 안에서는 MegaScale-Infer ①(MoE sparsity로 FFN MFU 25%)이 ping-pong 유도 장(장 34)과 한 화면을 나눠 써야 하고, 장 34는 이미 식 한 줄과 카드 둘로 차 있어 밀도가 넘칠 가능성이 큽니다.
- B안(46장): A안에 LMCache 통념 장과 MegaScale-Infer 문제 장을 더하고, 장 25를 Mooncake 자신의 ①②로 다시 씁니다.

| 묶음 | 현재 | B안 | 바꿀 점 |
|---|---|---|---|
| 표지·결론·동기·비용 모델·계보도·통일 표기 | 7 | 7 | 결론 문장을 "섞기와 나누기가 같은 문제의 두 답"으로 바꿉니다. 장 5에 ES ④(Table 1 MQA batch 분할 32배, Table 2 MFU를 같은 batch끼리)와 ⑤(dense의 FLOP·통신 한계 → MoE)를 넣습니다. 계보도는 화살표마다 앞 논문의 ⑤를 라벨로 달고, ES → Orca를 "요청 단위 batching(Triton + FT)" 외부 출처로, PA → Mooncake를 PD → Mooncake로, MegaScale-Infer → DeepInfer를 DeepSeek-V3 배포 → DeepInfer로 바꿉니다. Orca → PagedAttention(연속 KV 예약), Sarathi → DistServe(chunked prefill로도 남는 간섭), Mooncake → MegaScale-Infer(Mooncake §10의 attention 분리 제안) 화살표를 더하고 SGLang → MegaScale-Infer는 지웁니다 |
| Orca | 2 | 2 | 장 8에 ②의 이유("attention은 파라미터가 없어 batch 이득이 없음"), 장 9에 ④(36.9배와 조건, "통제 비교 없음")와 ⑤(max_tokens 예약) |
| PagedAttention | 3 | 3 | 장 10의 ①에 출처(Orca·FT)와 원문 20.4~38.2%를 cue에서 화면으로, 장 12에 ④(Orca Oracle 대비 1.7~2.7배)와 ⑤(미리 정한 prefix만 공유, 대화 턴 KV 미보존) |
| RadixAttention | 3 | 3 | 장 13에 ①(끝난 요청 KV 폐기), 장 15에 ④(Fig. 8c ablation, 6.4배)와 ⑤(기아, 다층 메모리)를 cue에서 화면으로 |
| Sarathi · Sarathi-Serve | 4 | 4 | 장 17에 Sarathi ④(Orca 최선 1.11배 vs 1.27배)와 ⑤(처리량만), 장 19에 Sarathi-Serve ④(Table 4 ablation)와 ⑤(분리와 비교 미완) |
| PD 분리 | 5 | 6 | 통념 장 1장 추가: "통념: 섞어 batch하는 게 효율적 → DistServe: SLO가 있으면 나누는 쪽이 GPU당 goodput이 높다". 장 21에 vLLM++ ablation과 "3.3 rps는 이상적 계산" 표기, ⑤(offline·소규모에선 colocate). 장 22에 Splitwise ①②(전력 상한 50%에도 token 지연 불변)를 cue에서 화면으로, ④ 조건(같은 전력, 시뮬레이터). 장 24에 Dynamo ④("통제 비교 없음", TTFT 2배)와 ⑤(conditional disaggregation) |
| KV 계층 | 4 | 5 | LMCache 통념 장 1장 추가(장 25의 예시 계산을 옮김). 장 25는 Mooncake ①(과부하, 원격 KV 대기가 TTFT를 늘림)과 ②(KV 중심 스케줄링·조기 거절)로 다시 씀. 장 26에 ④(3P+1D vs vLLM 4 instance +20%·+40%)와 ⑤(attention 분리 제안). 장 28에 LMCache ④(Table 5 88 → 400 Gbps)와 ⑤(context truncation 85% → 45%) |
| 대규모 EP | 9 | 10 | MegaScale-Infer 문제 장 1장 추가(A100·Mixtral 8x22B expert당 39 token, MFU 25%). 장 31에 DeepSeek ⑤, 장 32를 SGLang ①(공개 구현 부재, MLA TP의 KV 중복)로 다시 쓰고 장 33에 TP16 대비 5.2배와 ⑤(TTFT 2~5 s). DeepInfer는 장 37(배치도)을 앞에 두어 ①② 장으로, 장 36(chunk 유도)을 뒤에 두어 ④⑤ 장으로 순서를 바꿈 |
| 정리(요약표 2·비용 격자·채택·한계) | 5 | 5 | 요약표의 DistServe "1.6 → 3.3 rps/GPU"를 측정값으로 바꾸거나 "이상적 계산"으로 표기 |
| 마무리 | 1 | 1 | 유지 |
| 합계 | 43 | 46 | +3 |

B안에서도 한 논문이 두 장을 넘는 곳은 PagedAttention·RadixAttention(각 3장)과 DeepSeek-V3 배포(3장)뿐이라 원칙의 "2~3장"을 지킵니다. Splitwise와 Dynamo는 장 하나가 첫 장이자 마지막 장이므로 그 화면에 ①②④⑤를 모두 둡니다.

## 5. 원문 대조로 찾은 화면 정정 후보

수정은 하지 않았습니다.

1. 장 5 cue "PaLM 540B를 TPU v4 64개로 돌린 원문 측정은 prefill MFU 76%, decode MFU 14%"는 서로 다른 조건을 나란히 놓습니다. 76%는 prefill batch 512(bf16, XYZ weight-gathered), 14%는 저지연 decode batch 64(int8)이고, 같은 batch 512의 decode는 33%입니다([ES] Table 2).
2. 장 6 계보도의 화살표 네 개가 원문 관계와 어긋납니다. ES(2022-11) → Orca(2022-07)와 SGLang large-scale EP(2025-05-05) → MegaScale-Infer(2025-04-03)는 시간 역순입니다. PagedAttention → Mooncake는 Mooncake가 밝힌 출발점(PD 분리 [MC] §1.1)과 다르고, MegaScale-Infer → DeepInfer는 DeepInfer가 AFD를 쓰지 않고 DeepSeek-V3 시스템을 잇는다는 원문([DI] "Inference system overview")과 다릅니다.
3. 장 21 제목 "GPU당 goodput이 1.6에서 3.3 rps로 오릅니다"의 3.3은 DistServe가 단계별 단독 측정(5.6·10 rps)에서 "Ideally"로 계산한 값입니다([DIST] §1). 실측 비교는 vLLM 대비 2.0~4.6배(ShareGPT)입니다. 요약표(장 39)와 비용 격자(장 40)도 이 값을 결과처럼 씁니다.
4. 장 25 제목 "token당 KV 전송이 재계산보다 빠르면 prefix 길이와 상관없이 가져오는 쪽이 이깁니다"는 Mooncake arXiv v1~v5 본문에서 찾지 못한 주장입니다. Mooncake는 오히려 원격 KV 재사용이 TTFT를 늘려 SLO를 깰 수 있다고 적습니다([MC] §1.1). "불러오는 쪽이 prefill보다 빠르다"는 주장은 LMCache §9에 통념 반박으로 나옵니다. deck이 직접 유도한 식이라면 그렇게 밝히고, 원문 귀속은 LMCache로 옮기는 것이 맞습니다. Mooncake의 FAST'25 판에 같은 분석이 있는지는 미확인입니다.
5. 장 2 결론 "prefill과 decode를 한 GPU에서 섞어 쓰다가 점점 나눠 온 역사"는 Sarathi-Serve(2024-03)와 DistServe(2024-01)·Splitwise(2023-11)를 시간 순서로 그리지만, 세 논문은 거의 동시에 나왔고 서로를 한계로 지목합니다(3절 마지막 문단).
6. 장 35 각주 "이종 GPU 배치에서 비용당 1.7배"는 원문 §1의 한 문장과 맞지만, 같은 원문의 기여 요약은 이종 클러스터 비용당 decode 처리량 1.86배라고 적어 원문 안에서 값이 둘입니다([MSI] §1). 화면에 쓸 값을 하나로 정하고 출처 문장을 함께 적어야 합니다.
7. 장 33의 prefill 2K 입력 노드당 54.5k는 블로그 평가 절 값이고, 같은 블로그 서두는 2,000-token 입력에서 52.3k라고 적습니다([SGEP] 서두, "Evaluation"). 화면 값은 평가 절과 맞으므로 정정은 필요 없고, 각주에 어느 절의 값인지 밝히면 됩니다.

## 6. 반영 결과 (2026-12-22)

사용자가 승인한 B안대로 deck을 46장으로 고쳤습니다(`deck.src.js`, `brief.md`). 장 번호는 고친 뒤의 `render/dark-NN.png` 순서입니다.

| 논문 | 장 | 첫 장(①②) | 마지막 장(④⑤) |
|---|---|---|---|
| Efficiently Scaling | 4~5 | 4 유도 | 5 roofline과 근거 |
| Orca | 8~9 | 8 | 9 |
| PagedAttention | 10~12 | 10 | 12 |
| RadixAttention | 13~15 | 13 | 15 |
| Sarathi | 16~17 | 16 | 17 |
| Sarathi-Serve | 18~19 | 18 | 19 |
| Splitwise | 20 | 20(2×2 띠에 ①②④⑤) | 20 |
| DistServe | 21~23 | 21 | 23 통념 장 |
| Dynamo · NIXL | 24~25 | 24 | 25 |
| Mooncake | 26~27 | 26 | 27 |
| LMCache | 28~30 | 28 | 30 통념 장 |
| DeepSeek-V3 배포 | 31~33 | 31 | 33 |
| SGLang large-scale EP | 34~35 | 34 | 35 |
| MegaScale-Infer | 36~38 | 36 문제 장 | 38 |
| DeepInfer | 39~40 | 39 배치도 | 40 chunk 유도 |

계보도(장 6)는 06 deck과 같은 방침을 따랐습니다. ES → Orca, SGLang → MegaScale-Infer, PagedAttention → Mooncake, MegaScale-Infer → DeepInfer를 지우고, Orca의 출처는 점선 상자(외부: Triton + FasterTransformer의 요청 단위 batching), Mooncake와 MegaScale-Infer의 출처는 통념 점선 상자로 바꿨습니다. Orca → PagedAttention, Sarathi → Splitwise · DistServe를 더했습니다. PD → Dynamo, PD → Mooncake, DeepSeek-V3 → DeepInfer는 "채택" 라벨을 달아 연결 판정에서 뺐고, MQA는 "부품" 점선 상자로 뒀습니다. 나머지 화살표에는 앞 논문의 ⑤를 라벨로 달았습니다.

5절 정정 후보는 모두 반영했습니다. 장 5는 같은 batch 512의 MFU(76% · 33%)를 쓰고 batch 64의 14%는 저지연 조건으로 밝혔습니다. 장 22와 요약표 · 비용 격자의 3.3 rps는 "이상적 계산"으로 표시했습니다. 예전 장 25의 "가져오는 쪽이 이긴다"는 LMCache 통념 장(장 30)으로 옮겨 LMCache §9에 귀속하고, 예시 모델에서 손익분기 대역폭(8.1 GB/s)을 계산해 조건을 보였습니다. Mooncake 장(26 · 27)에는 원격 KV 대기가 TTFT를 늘릴 수 있다는 원문 단서를 넣었습니다. Splitwise의 "1.4배를 20% 낮은 비용"은 실험 절을 확인하지 못해 화면에서 빼고 통제 비교(2.15배 · 1.18배)로 바꿨습니다.

원문을 다시 읽다가 찾은 추가 정정입니다.

1. DistServe ⑤의 "문맥이 길어지면 KV 전송량이 선형으로 늘어남"은 원문과 반대 방향입니다. 원문 §7은 prefill 계산이 더 빨리 늘어 전송 비중이 줄고 분리가 긴 문맥에서도 유망하다고 적습니다. 서사 표에서 고치고 화면에는 넣지 않았습니다.
2. DistServe headline 7.4배는 DeepSpeed-MII 대비(챗봇), 12.6배는 vLLM 대비(요약)입니다. 화면에 기준선을 붙였습니다.
3. MegaScale-Infer의 1.90배는 Scaled-MoE에서 TensorRT-LLM 대비(TBT 150 ms) 값입니다. 이종 GPU 비용당 값은 1.86배(§1 기여 요약 · §7.2)를 쓰고 §1 본문의 1.7배를 각주에 함께 적었습니다.
4. LMCache §9가 적은 저장소 대역폭은 S3 100 MB/s에서 S3 Express 약 1 GB/s로의 변화입니다. 예시 모델(8B, H100)에서 1 GB/s 로드는 1.07 s로 재계산 132.5 ms보다 느리므로, 통념 장 제목은 "저장소가 충분히 빠르면"으로 조건을 달았습니다. Company C의 22~32% TTFT 감소는 모델 · 대역폭이 원문에 없습니다.

남은 미확인 항목(화면에 "미확인"으로 표시): Sarathi-Serve capacity 2.6배의 SLO 설정, LMCache Table 5의 모델 · GPU 조건, Dynamo README 결과의 세부 조건. DistServe vLLM++ 비교와 RadixAttention ablation, DeepInfer EP8 · EP64 비교는 그림 값만 있어 수치 없이 적었습니다.
