# 계보 B. Sparse attention (2017 ~ 2026-12-18)

조사일: 2026-12-18. 근거는 vault 노트와 웹 검색입니다. 웹 검색 결과 중 1차 출처(논문·공식 model card)를 직접 열지 못한 항목은 "2차 출처"라고 적었습니다.

## 1. 계보 요약

이 계보는 query 하나가 읽는 key 수를 전체 prefix N에서 k개로 줄여, prefill의 O(N²) 연산과 decode의 O(N) KV 읽기를 줄입니다. 갈래는 "어떤 key를 볼지 언제 정하는가"로 나뉩니다. 2019~2020년의 정적 패턴(strided·sliding window·global·random)은 모델 밖에서 mask를 고정했고, 2023~2025년의 프로덕션 모델은 이를 SWA layer와 global layer의 층간 교대로 정착시켰습니다. 2025년의 학습 가능한 sparse(NSA·MoBA)는 선택을 모델 안으로 넣었고, DSA는 별도의 lightning indexer로 토큰 단위 top-k를 고르는 형태를 만들었습니다. 2026년에는 선택 단위(토큰·micro-block·block·압축 엔트리)와 선택 결과의 layer 간 재사용을 놓고 DeepSeek(CSA/HCA·CSA2), Qwen(QSA), MiniMax(MSA·MSA2), GLM(IndexShare), LongCat(LSA), Kimi(K3.1 Pro DSA)가 각자 다른 설계를 냈습니다.

## 2. 계보도

```
dense causal attention (2017)
├─ [정적 패턴] Sparse Transformer (2019) ── strided / fixed 패턴, O(N√N)
│   ├─ (GPT-3: dense와 locally banded sparse layer 교대)
│   ├─ Longformer (2020) ── sliding window + dilated + task global token
│   ├─ BigBird (2020) ── window + global + random, 이론적 표현력 증명
│   └─ [층간 교대로 정착]
│       ├─ Mistral 7B SWA (2023) ── rolling buffer KV cache
│       ├─ StreamingLLM (2023) ── attention sink + window
│       │   └─ learned sink (gpt-oss 2025, MiMo-V2-Flash 2026, DeepSeek-V4)
│       ├─ Gemma 2 (1:1) → Gemma 3 (5:1) → Gemma 4 (4:1~5:1)
│       ├─ Llama 4 chunked attention + NoPE global (3:1)
│       └─ gpt-oss (1:1, window 128), MiMo-V2-Flash / V2.5 / V2.6 (5:1~6:1, window 128)
├─ [내용 기반 동적 선택, 학습 없음 · 추론기]
│   ├─ Reformer (LSH, 2020) · Routing Transformer (k-means, 2020)
│   └─ H2O · Quest · MInference · DuoAttention · SeerAttention (2023~2025)
└─ [학습 가능한 선택]
    ├─ NSA (2025-02) ── compression · selection · sliding 세 분기 + gate, block 선택
    │   └─ InfLLM-V2 (2025-09, MiniCPM4) ── 추가 파라미터 없이 dense KV 재사용, dense↔sparse 전환
    ├─ MoBA (2025-02, Kimi 서비스) ── MoE식 block gating, 파라미터 없음
    └─ DSA (2025-09 Exp / 2025-12 V3.2) ── lightning indexer(MQA형, FP8) + token top-2048, dense→sparse KL 증류
        ├─ GLM-5 (2026-02) MLA+DSA → GLM-5.2 IndexShare (IndexCache, 2026-03)
        ├─ Kimi K3.1 Pro (2026-11) ── Gated MLA → Gated DSA
        ├─ HISA (2026-03) ── block→token 2단 indexer
        ├─ LongCat Sparse Attention (2026-08) ── streaming-aware + hierarchical + cross-layer indexing
        ├─ [block 단위] MiniMax Sparse Attention (2026-06, M3) ── GQA 그룹별 index head, block 선택
        │   └─ MSA2 (2026-12, M4) ── shared-KV MQA + fine-grained block + 압축 indexer + lookahead
        ├─ [micro-block 단위] QSA (2026-08, Qwen3.8-Flash-Next → Qwen4) ── 4토큰 micro-block, key를 pool한 뒤 채점
        └─ [압축 엔트리 단위] DeepSeek-V4 CSA/HCA (2026-04) ── 4토큰 압축 후 top-k / 128토큰 압축 후 dense
            └─ CSA2 (2026-09, V4.1-Flash) ── Full/Reindex/Reuse 세 모드 + 계층적 후보 풀
```

## 3. 논문 표

필수/선택 판정은 요청한 선정 기준 (1) 갈래의 원조, (2) 프런티어 오픈 모델·주류 프레임워크 채택, (3) 이후 방법의 공통 표기·알고리즘 정립을 따랐습니다. vault 경로는 `Papers/` 기준 상대 경로입니다.

| 순서 | 논문 (연도, ID) | contribution (앞 방법 대비 무엇을 바꿨나) | 시각화 아이디어 | 채택 근거 | vault 노트 | 필수/선택 |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | Generating Long Sequences with Sparse Transformers (2019, [1904.10509](https://arxiv.org/abs/1904.10509)) | dense attention 대신 strided·fixed 두 가지 고정 패턴을 head나 layer에 나눠 써, 두 단계 안에 모든 위치가 연결되면서 비용을 O(N√N)으로 줄였습니다. | N×N causal mask 격자에서 strided 패턴(대각 띠 + √N 간격 열)과 fixed 패턴을 색칠하고, 두 layer를 거치면 임의 두 위치가 연결되는 경로를 화살표로 보입니다. | GPT-3가 dense와 locally banded sparse layer를 교대합니다(GPT-3 논문 [2005.14165](https://arxiv.org/abs/2005.14165), 이번 조사에서 원문 재확인은 하지 않음). | 없음 | 필수 |
| 2 | Longformer (2020, [2004.05150](https://arxiv.org/abs/2004.05150)) | sliding window, dilated window, task별 global token을 조합한 패턴과 전용 kernel을 만들어, 문서 길이 입력에서 선형 비용을 얻었습니다. | mask 격자에 window 띠, dilated 띠, global 행·열을 서로 다른 색으로 겹칩니다. layer가 쌓일수록 receptive field가 `L × w`로 넓어지는 원뿔 그림을 붙입니다. | sliding window 개념이 Mistral·Gemma·gpt-oss로 이어졌습니다(미확인). | `Architectures/Attention/Long-Context/Longformer.md` | 필수 |
| 3 | BigBird (2020, [2007.14062](https://arxiv.org/abs/2007.14062)) | window + global + random 세 성분을 결합하고, 이 sparse 패턴이 범용 근사기이자 Turing complete임을 증명했습니다. | block 단위 mask 격자에서 세 성분을 각각 켰다 끄는 3단 그림과, random 연결이 그래프 지름을 줄이는 작은 그래프 그림. | 프런티어 LLM 직접 채택은 미확인. global + local + 선택이라는 세 성분 구성이 NSA 세 분기와 대응합니다(미확인). | 없음 | 필수 |
| 4 | Reformer ([2001.04451](https://arxiv.org/abs/2001.04451)) · Routing Transformer ([2003.05997](https://arxiv.org/abs/2003.05997)) (2020) | query와 key를 LSH 버킷이나 k-means 클러스터에 넣어 같은 묶음끼리만 attention하게 해, 패턴이 아닌 내용으로 key를 고르는 방식을 처음 제시했습니다. | 해시 버킷별로 정렬된 Q/K를 같은 색 블록으로 묶고, 블록 대각 attention만 계산하는 그림. | 프런티어 채택 미확인. 내용 기반 선택의 원조로 두는 것이 적절합니다. | 없음 | 선택 |
| 5 | Mistral 7B (2023, [2310.06825](https://arxiv.org/abs/2310.06825)) | 모든 layer에 SWA(4096)를 적용하고 rolling buffer로 KV cache 크기를 window에 고정했습니다. | 길이 W의 원형 버퍼에 토큰이 `i mod W` 위치로 덮어쓰이는 애니메이션과, cache 크기가 N과 무관하게 평탄해지는 그래프. | Mistral 7B. 이후 Gemma·gpt-oss·MiMo의 SWA layer가 같은 cache 관리를 씁니다(vLLM). | `Models/Mistral/Mistral-7B.md` | 필수 |
| 6 | StreamingLLM: Attention Sinks (2023, [2309.17453](https://arxiv.org/abs/2309.17453)) | window 밖으로 첫 몇 토큰을 내보내면 softmax 분모가 무너져 품질이 붕괴한다는 attention sink 현상을 밝히고, sink 4개 + window로 무한 스트리밍을 가능하게 했습니다. | layer별 attention 히트맵에서 첫 열(sink)이 밝게 빛나는 그림과, KV를 "sink 4칸 + 최근 window" 두 영역으로 나눈 cache 그림. sink를 빼면 PPL이 치솟는 그래프. | gpt-oss의 per-head learned sink, MiMo-V2-Flash의 learnable sink bias([2601.02780](https://arxiv.org/abs/2601.02780)), DeepSeek-V4 CSA의 sink(미확인). | `Analysis/Attention-Mechanisms/Attention-Sinks.md` | 필수 |
| 7 | Gemma 2 ([2408.00118](https://arxiv.org/abs/2408.00118)) → Gemma 3 ([2503.19786](https://arxiv.org/abs/2503.19786)) (2024~2025) | SWA를 모든 layer가 아닌 일부 layer에만 두고 global layer와 교대(1:1 → 5:1, window 4096 → 1024)해, sparse를 연산자 선택에서 아키텍처 배치로 바꿨습니다. 비율과 window가 PPL에는 거의 영향이 없다는 ablation을 냈습니다. | layer 스택을 색 막대(local/global)로 그려 1:1, 5:1을 나란히 두고, 32K에서 cache가 가중치의 60% → 15% 미만으로 줄어드는 막대를 붙입니다. | Gemma 2/3/4, gpt-oss(1:1), MiMo-V2-Flash·V2.5·V2.6(5:1~6:1), Step-3.5-Flash(3:1, vault), Character.AI(약 6:1) (미확인). | `Models/Google/Gemma-2.md`, `Models/Google/Gemma-3.md` | 필수 |
| 8 | Llama 4 chunked attention / iRoPE (2025-04, [Llama 4 블로그](https://ai.meta.com/blog/llama-4-multimodal-intelligence/)) | local layer를 sliding window가 아닌 chunk 8192의 block 대각 mask로 바꾸고, 4 layer마다 NoPE global layer를 둡니다. | chunked mask(block 대각)와 sliding mask(평행 띠)를 같은 격자에 나란히 그려, chunk 경계에서 정보가 끊기는 지점을 표시합니다. | Llama 4 Scout/Maverick (공식 llama-models 구현). | 없음 | 선택 |
| 9 | gpt-oss model card (2025-08, [2508.10925](https://arxiv.org/abs/2508.10925)) | window 128의 banded SWA와 full layer를 1:1로 교대하고 head마다 학습된 sink logit을 둡니다. | softmax 분모에 sink 항 하나가 더해지는 식 그림과, window 128 띠의 mask. | gpt-oss-20b/120b. | `Models/OpenAI/GPT-oss.md` | 선택 |
| 10 | Quest ([2406.10774](https://arxiv.org/abs/2406.10774)) · MInference ([2407.02490](https://arxiv.org/abs/2407.02490)) · H2O ([2306.14048](https://arxiv.org/abs/2306.14048)) (2023~2024) | 학습된 모델을 고치지 않고 추론기에서 page의 key 최소·최대값(Quest), head별 패턴 추정(MInference), 누적 attention 점수(H2O)로 중요한 KV를 고릅니다. | Quest의 page별 min/max key 상자와 query의 상한 점수 계산 그림. 학습 없는 선택이 왜 한계가 있는지(세 원인)를 표로 정리합니다. | vLLM·SGLang 등 추론기 플러그인 수준. 프런티어 모델 아키텍처 채택은 아닙니다. | 없음 | 선택 |
| 11 | NSA: Native Sparse Attention (2025-02, [2502.11089](https://arxiv.org/abs/2502.11089)) | compression·selection·sliding 세 분기를 sigmoid gate로 섞고, block 단위 선택을 GQA 그룹이 공유하게 해 하드웨어 정렬과 처음부터의 학습을 동시에 얻었습니다. | 세 분기를 병렬 파이프로 그린 데이터 흐름도(각 분기 K/V 텐서 shape 표기), 압축 분기 softmax 점수가 selection block 점수로 재사용되는 화살표, GQA 그룹이 같은 block을 읽는 SRAM 적재 그림. 64K에서 forward·backward·decode 속도 막대. | 27B 실험 모델만 공개. DSA·CSA의 직접 조상입니다(미확인). | `Architectures/Attention/Sparse-Patterns/NSA.md` | 필수 |
| 12 | MoBA: Mixture of Block Attention (2025-02, [2502.13189](https://arxiv.org/abs/2502.13189)) | KV를 block으로 나누고 block 평균 key와 query의 내적으로 top-k block을 고르는 MoE식 gating을, 추가 파라미터 없이 적용했습니다. | MoE router 그림과 같은 틀로 "query → block router → top-k block" 흐름을 그리고, 현재 block은 항상 포함하는 causal 처리 규칙을 mask로 보입니다. NSA와의 대조표. | 논문이 Kimi 장문맥 서비스 배포를 밝힙니다(원문 문장 재확인은 하지 않음). | 없음 (가속 후속 연구 노트 `Architectures/Attention/Sparse-Patterns/Accelerating-Mixture-of-Block-Attention-via-Dynamic-Routing-KV-Centric-Execution-and-Runtime-Pipelining.md`만 있음) | 필수 |
| 13 | InfLLM-V2 (2025-09, [2509.24663](https://arxiv.org/abs/2509.24663)) | NSA의 세 분기 추가 파라미터를 없애고 dense attention의 K/V를 그대로 재사용하며, 짧은 시퀀스는 dense로 보내는 전환 스위치를 두어 짧은 문맥 사전학습 후 긴 문맥 적응을 쉽게 했습니다. | NSA와 InfLLM-V2의 파라미터 위치를 나란히 둔 그림, 선택 집합 `init ∪ local ∪ topk` 벤 다이어그램. | MiniCPM4 계열(기억 근거, 1차 출처 미열람). | 없음 | 선택 |
| 14 | DeepSeek-V3.2: DSA (2025-12, [2512.02556](https://arxiv.org/abs/2512.02556); Exp 보고서는 GitHub) | 경량 lightning indexer(MQA형, ReLU, FP8)가 토큰마다 top-2048을 고르고, 그 부분집합에만 MLA(MQA mode)를 수행합니다. dense warm-up에서 KL로 indexer를 증류한 뒤 sparse로 이어학습해 기존 checkpoint를 계승합니다. | indexer와 main attention 두 경로의 텐서 shape 흐름(`q_I [H_I, d_I]`, `k_I [N, d_I]` → score `[N]` → top-k idx → gather `[k, 576]`)을 그립니다. 비용 곡선 `O(N²)` 대 `O(N·k)` 그래프, 2단계 학습 타임라인(dense warm-up 2.1B → sparse 943.7B 토큰), detach 지점 표시. | DeepSeek-V3.2(-Exp), GLM-5/5.1/5.2/5.3, Kimi K3.1 Pro ([Raschka K3.1 Pro](https://sebastianraschka.com/llm-architecture-gallery/models/kimi-k3-1-pro/), [vLLM 블로그](https://vllm.ai/blog/2026-11-04-kimi-k31-pro)). | `Models/DeepSeek/DeepSeek-V3.2.md`, `Architectures/Attention/Sparse-Patterns/DeepSeek-Sparse-Attention.md`, `Architectures/Attention/Sparse-Patterns/DeepSeek-V3.2-Exp:-Boosting-Long-Context-Efficiency-with-DeepSeek-Sparse-Attention.md` | 필수 |
| 15 | GLM-5 (2026-02, [2602.15763](https://arxiv.org/abs/2602.15763)) | mid-train 이후 20B 토큰 예산으로 MLA를 DSA로 이어학습해, DSA가 DeepSeek 밖에서도 재현됨을 보였습니다. | DSA 그림 재사용. 이어학습 토큰 예산 비교 막대만 추가. | GLM-5/5.1, 같은 base의 5.2/5.3 (미확인). | `Models/ZAI/GLM-5-from-Vibe-Coding-to-Agentic-Engineering.md` | 선택 |
| 16 | HISA (2026-03, [2603.28458](https://arxiv.org/abs/2603.28458)) | DSA indexer의 O(N²) 채점을 block 수준 거친 필터와 token 수준 정밀 선택의 2단 검색으로 바꿨습니다. | 1단(block 점수 막대) → 2단(선택 block 안의 token 점수) 깔때기 그림. | 채택 미확인. 같은 발상이 LSA·CSA2의 계층적 indexer에 들어갑니다. | `Architectures/Attention/Sparse-Patterns/HISA-Efficient-Hierarchical-Indexing-for-Fine-Grained-Sparse-Attention.md` | 선택 |
| 17 | IndexCache (2026-03, [2603.12201](https://arxiv.org/abs/2603.12201)) | 인접 layer의 top-k가 70~100% 겹친다는 측정을 근거로 Full layer만 indexer를 돌리고 Shared layer는 index를 재사용해 indexer 연산을 최대 75% 줄였습니다. | layer×토큰 겹침 히트맵과 F-S-S-S 패턴. 자세한 그림은 01 계보 13번 행과 공유합니다. | GLM-5.2 IndexShare(4 layer당 1개, 1M에서 indexer FLOPs 2.9× 감소), GLM-5.3 (NVIDIA model card). | 없음 | 필수 (01과 공유) |
| 18 | DeepSeek-V4: CSA/HCA (2026, [2606.19348](https://arxiv.org/abs/2606.19348)) | 압축을 NSA의 병렬 분기에서 직렬 전처리로 바꿨습니다. CSA는 4토큰을 한 엔트리로 압축한 뒤 FP4 indexer로 top-k(Flash 512, Pro 1024)를 고르고, HCA는 128토큰 압축 후 dense attention을 합니다. sliding window 분기와 sink가 돌아왔습니다. | NSA(병렬 세 분기) → DSA(selection만) → CSA(압축 → 선택 직렬)를 같은 틀로 그린 3단 진화도. CSA·HCA layer 교대 스택과, 1M에서 V3.2 대비 decode FLOPs 27%/10%, KV 10%/7% 막대. | DeepSeek-V4-Pro/Flash (보고서). | `Models/DeepSeek/DeepSeek-V4.md` | 필수 (01과 공유) |
| 19 | MiniMax Sparse Attention, MSA (2026-06, [2606.13392](https://arxiv.org/abs/2606.13392)) | GQA 위에 초경량 index branch를 붙이되, DSA처럼 index head를 한 점수로 합치지 않고 GQA 그룹마다 index head 하나를 둬 그룹별로 KV block을 고릅니다(토큰 점수를 max-pool해 block 점수로). | GQA 그룹 8개가 서로 다른 block 집합을 읽는 그림(그룹별 색)과, DSA(전 head 공유 선택)와의 대조. block=128, keep=16의 읽기량 계산. | MiniMax-M3가 60 layer 중 57 layer에 MSA를 씁니다(2609.39661 survey). | `Architectures/Attention/Sparse-Patterns/MiniMax-Sparse-Attention.md`, `Models/MiniMax/MiniMax-M3-Frontier-Coding-1M-Context-Native-Multimodality-All-in-One-Model.md` | 필수 |
| 20 | LongCat Sparse Attention, LSA (2026-08, [2608.01662](https://arxiv.org/abs/2608.01662)) | DSA indexer의 두 병목(전체 길이 index scan, 토큰 선택이 만드는 불연속 KV 접근)을 streaming-aware indexing(sink·window 고정 예산), hierarchical indexing, cross-layer indexing 세 가지로 줄였습니다. | 선택 예산 막대를 "sink + window(고정) / 동적 top-k"로 나눈 그림과, 1M에서 indexer가 layer 지연의 90% 이상을 차지한다는 지연 분해 막대. | LongCat-Flash-Lite-Sparse(69B-A3B, 논문 공개), LongCat-2.0 (2609.39661 survey, vault LongCat-2.0 노트). | 없음 (모델 노트 `Models/LongCat/Introducing-LongCat-2.0.md`) | 필수 |
| 21 | Qwen Sparse Attention, QSA (2026-08, Qwen3.8-Flash-Next; 설계 논문 [2608.30320](https://arxiv.org/abs/2608.30320)) | 토큰 점수를 pool하는 MSA와 달리 index key 자체를 4토큰 micro-block으로 pool한 뒤 채점해, 주소는 압축하고 내용(KV)은 토큰 해상도로 둡니다. 예산은 512 block = 2048 토큰이고, 모든 GQA 그룹이 한 선택을 공유합니다. | DSA·MSA·QSA indexer 세 구조를 "pool이 어디서 들어가는가"로 나란히 그린 그림(survey Fig 7 방식). 48 layer 중 12개만 KV가 자라고 36개 GDN layer는 고정 state인 메모리 막대. | Qwen3.8-Flash-Next(GDN:QSA = 3:1, 미확인), Qwen4-35B-A3B(2026-12-03, 3 GDN + 1 QSA × 10, 2차 출처: [Raschka gallery](https://sebastianraschka.com/llm-architecture-gallery/models/qwen4-35b-a3b/), [MarkTechPost](https://www.marktechpost.com/2026/12/04/alibaba-qwen4-35b-a3b-open-weight-moe-1m-context/)). | 없음 | 필수 |
| 22 | DeepSeek-V4.1-Flash: CSA2 (2026-09, [2609.19969](https://arxiv.org/abs/2609.19969)) | CSA에서 압축 엔트리 겹침과 절대 위치 임베딩을 없애고 indexer K를 main KV에서 투영합니다. layer를 Full/Reindex/Reuse 세 모드로 정적 배정하고, decoder에서는 첫 Full layer가 고른 2,048 block(16,384 위치) 후보 풀 안에서만 Reindex layer가 top-512를 고릅니다. | 세 모드 색 격자(01 계보 14번 행과 공유)와, 1단 전역 block 선택 → 후보 풀 → 2단 layer별 top-512로 좁아지는 깔때기 그림. | DeepSeek-V4.1-Flash 및 1017·1214 checkpoint (vault). | `Models/DeepSeek/DeepSeek-V4.1-Flash.md` | 필수 (01과 공유) |
| 23 | MiniMax Sparse Attention 2, MSA2 (2026-12, [2612.07395](https://arxiv.org/abs/2612.07395)) | MSA의 GQA core를 shared-KV MQA(rotary 없는 value)로 바꾸고, 더 잘게 나눈 block, 압축된 multi-head indexer, indexer lookahead를 더해 MSA 대비 FP8 prefill 4.48×, decode 8.00× sparse attention TFLOP/s를 보고합니다. | indexer lookahead로 다음 스텝 선택을 미리 계산해 attention과 겹치는 타임라인(Gantt) 그림과, 연산 강도·SFU 처리량 roofline 그림. | MiniMax-M4가 모든 attention layer에 적용([2612.11484](https://arxiv.org/abs/2612.11484)). | `Architectures/Attention/Sparse-Patterns/MiniMax-Sparse-Attention-2-Hardware-Efficient-Long-Context-Modeling-at-Frontier-Scale.md` | 필수 |
| 24 | Kimi K3.1 Pro (2026-11, 모델 카드·[vLLM 블로그](https://vllm.ai/blog/2026-11-04-kimi-k31-pro)) | K3의 Gated MLA 24 layer를 Gated DSA(indexer 32 head × 128, top-2048)로 바꾸고 KDA 69 layer는 유지했습니다. | KDA:DSA 3:1 스택과, index key 저장 때문에 토큰당 KV가 오히려 늘어나는(13,824 → 16,992, FP8 기준) 막대로 "sparse는 읽기를 줄이고 저장은 늘릴 수 있다"를 보입니다. | Kimi K3.1 Pro (2차 출처). | 없음 (K3 노트 `Models/Moonshot/Kimi-K3-Open-Frontier-Intelligence.md`) | 선택 |
| 25 | HySparse (2026-02, [2602.03560](https://arxiv.org/abs/2602.03560)) · HySparse2 ([2609.26368](https://arxiv.org/abs/2609.26368)) | full layer의 attention 점수를 "oracle" 선택으로 삼아 뒤따르는 sparse layer가 KV와 선택을 재사용합니다. HySparse2는 token 단위 선택과 강제 recent window로 SWA 분기를 없앴습니다. | full layer 하나 → sparse layer 여럿으로 KV·선택이 흘러가는 그림(01 계보 18번 행과 공유). | 채택 미확인. | 없음 | 선택 |
| 26 | Multi-layer Indexer (2026-11, [2611.03768](https://arxiv.org/abs/2611.03768)) · DoSA ([2610.13990](https://arxiv.org/abs/2610.13990)) · LatentIndex ([2610.04635](https://arxiv.org/abs/2610.04635)) | DSA indexer 비용을 줄이는 후속들입니다. 직전 indexer 선택으로 attention을 먼저 시작해 선택과 attention을 겹치거나(Multi-layer Indexer), 결과를 보존하는 조건부 계산(DoSA), indexer key 공유(LatentIndex)를 씁니다. | indexer와 attention 실행 타임라인 비교(직렬 vs 중첩). | 채택 미확인. | `Architectures/Attention/Sparse-Patterns/Multi-layer-Indexer-Overlapping-Selection-and-Attention-in-DeepSeek-Sparse-Attention.md`, `Architectures/Attention/Sparse-Patterns/DoSA-Dots-Sparse-Attention.md` | 선택 |
| 27 | LongCat ZigZag Attention, LoZA (2025-12, [2512.23966](https://arxiv.org/abs/2512.23966)) | 중간 학습된 full-attention 모델의 일부 MLA layer만 streaming sparse attention으로 교체합니다. | layer 스택에서 교체된 layer만 색을 바꾸는 그림. | LongCat 내부 모델(구체 채택 범위 미확인). | `Architectures/Attention/Sparse-Patterns/Efficient-Context-Scaling-with-LongCat-ZigZag-Attention.md` | 선택 |
| 28 | SeerAttention ([2410.13276](https://arxiv.org/abs/2410.13276)) · SeerAttention-R ([2506.08889](https://arxiv.org/abs/2506.08889)) | 고정된 사전학습 모델에 pooled Q/K 기반 block gate를 플러그인으로 학습(dense attention에서 증류)합니다. | gate 출력(block 점수 맵)과 dense attention block 합의 비교 히트맵. | 채택 미확인. | 없음 | 선택 |

## 4. 2025~2026 추가 후보 (vault에 없던 것)

vault `Architectures/Attention/Sparse-Patterns/`, `Models/*`에 노트나 언급이 없던 항목입니다.

| 논문 | 연도·ID | 이 계보에서의 위치 | 비고 |
| --- | --- | --- | --- |
| Sparse Transformer | 2019, [1904.10509](https://arxiv.org/abs/1904.10509) | 계보의 원조 | 2025~2026은 아니지만 vault에 없어 따로 적습니다. 필수로 올렸습니다. |
| LongCat Sparse Attention | 2026-08, [2608.01662](https://arxiv.org/abs/2608.01662) | DSA indexer 개량 + cross-layer | vault에는 LongCat-2.0 블로그 노트만 있습니다. 필수로 올렸습니다. |
| Qwen3.8-Next 설계 논문 | 2026-08, [2608.30320](https://arxiv.org/abs/2608.30320) | QSA 도입 근거(256K CPT 단계에서 도입) | |
| Qwen4-35B-A3B | 2026-12-03, model card | QSA의 두 번째 채택 | 2차 출처로만 확인했습니다. |
| Kimi K3.1 Pro | 2026-11-04 | DSA의 Moonshot 채택 | 2차 출처로만 확인했습니다. |
| MiniMax-M4 보고서 | 2026-12, [2612.11484](https://arxiv.org/abs/2612.11484) | MSA2 채택 | vault에는 MSA2 노트만 있습니다. |
| IndexCache | 2026-03, [2603.12201](https://arxiv.org/abs/2603.12201) | IndexShare 원 논문 | |
| MiMo-V2-Flash | 2026-01, [2601.02780](https://arxiv.org/abs/2601.02780) | SWA 5:1 + learnable sink | vault에는 V2.6 노트만 있습니다. |
| HySparse · HySparse2 · YOIO | 2026, [2602.03560](https://arxiv.org/abs/2602.03560), [2609.26368](https://arxiv.org/abs/2609.26368), [2606.06467](https://arxiv.org/abs/2606.06467) | 선택·KV의 layer 간 재사용 | |
| DashAttention · COBS | 2026, [2605.18753](https://arxiv.org/abs/2605.18753), [2607.09052](https://arxiv.org/abs/2607.09052) | 학습 가능한 block 요약 방식 변형 | survey에서만 확인했습니다. |
| SpotAttention · Kascade | 2026 / 2025, [2606.22874](https://arxiv.org/abs/2606.22874), [2512.16391](https://arxiv.org/abs/2512.16391) | 플러그인 block routing, anchor layer top-k 재사용 | survey에서만 확인했습니다. |
| LongCat Recall Sparse Attention · Native Position Reindexing · QASparse · Prism Attention | 2026-10~11, [2611.27233](https://arxiv.org/abs/2611.27233), [2611.37952](https://arxiv.org/abs/2611.37952), [2611.29280](https://arxiv.org/abs/2611.29280), [2610.22985](https://arxiv.org/abs/2610.22985) | 2026 하반기 후속 연구 | 제목과 초록 수준만 확인했습니다. 채택 미확인이라 표에는 넣지 않았습니다. |
| The Evolution of Attention in LLMs (survey) | 2026-09, [2609.39661](https://arxiv.org/abs/2609.39661) | DSA·MSA·QSA·CSA를 선택 단위로 정리한 survey | indexer 구조 비교 그림(Fig 7)이 deck 그림의 참고가 됩니다. |

## 5. 확인하지 못한 점

- GPT-3의 sparse layer 교대, MoBA의 Kimi 서비스 배포, InfLLM-V2의 MiniCPM4 채택은 기억에 근거하며 이번에 1차 출처 문장을 다시 열지 않았습니다.
- Qwen4-35B-A3B와 Kimi K3.1 Pro의 구조는 공식 model card가 아니라 2차 출처(Raschka gallery, vLLM 블로그, 뉴스)로만 확인했습니다. Qwen4의 활성 파라미터는 출처마다 3B와 3.8B로 다릅니다.
- LSA를 LongCat-2.0이 채택했다는 근거는 survey와 vault 블로그 노트이며, LSA 논문 자체는 LongCat-Flash-Lite-Sparse만 명시합니다.
- NVIDIA Nemotron 3.5 Lightning에 sparse attention이 들어갔는지는 출처가 엇갈립니다(NVIDIA 자료는 "select attention layers"만 언급). 미확인으로 두고 표에서 뺐습니다.
- HySparse가 Xiaomi 프로덕션 모델에 들어갔는지 확인하지 못했습니다.
- "Full Attention Strikes Back"([2605.16928](https://arxiv.org/abs/2605.16928))은 검색 결과에만 나왔고 내용을 확인하지 않았습니다.
- 2026-12-04 이후 공개된 sparse attention 논문과 모델은 검색에서 거의 잡히지 않았습니다. deck 작성 직전에 한 번 더 검색해야 합니다.

## 6. 사용자 결정(2026-12-20)

- BigBird는 Longformer와 한 장(정적 패턴)으로 합친다.
- IndexCache와 CSA2는 "layer 간 선택 재사용" 한 장으로 합친다(KV 크기 쪽은 KV deck이 다뤘다).
- MSA와 MSA2는 MiniMax 한 흐름으로 합친다.
- LSA는 빼고 계보도·요약표에 이름만 남긴다.
