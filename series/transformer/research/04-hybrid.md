# 계보 B. Hybrid 구성: 논문 조사

조사일: 2026-12-18. 참고 자료는 vault 노트와 웹 검색입니다. 표의 vault 노트 경로는 vault 루트 기준 상대 경로입니다. 순환 층 자체(GDN, KDA, Mamba-2 등)의 논문은 계보 A 파일(`03-linear-attention-ssm.md`)에서 다룹니다.

## 1. 계보 요약

hybrid 구성은 모든 층이 full attention일 때 드는 KV cache와 $O(N^2)$ 연산을 줄이되, linear·SSM·local 층만으로는 잃는 정확한 검색(needle, 복사, in-context recall)을 소수의 global 층으로 메우려 합니다. 갈래는 셋입니다. 첫째는 softmax끼리 섞는 local/global 교대(Gemma 2의 1:1 → Gemma 3의 5:1 → gpt-oss, MiMo-V2, Arcee Trinity)이고, 둘째는 순환 층과 attention 층의 층간 교대(Jamba의 Mamba 7:1 → Nemotron-H의 약 8% attention → MiniMax-01의 7:1 → Qwen3-Next·Kimi Linear·Kimi K3·Qwen3.5/3.8의 3:1)이며, 셋째는 한 층 안에서 두 경로를 병렬로 두는 층내 분기(Hymba, Falcon-H1)입니다. 이 세 갈래를 가로질러 NoPE global 층(Cohere, Llama 4, Kimi), attention 출력 게이트(Qwen Gated Attention), 층 비율·배치 연구가 공통 부품이 되었습니다. 2026년에는 MiniMax-M2가 full attention으로 돌아간 부정적 결과와 Kimi K3(2.8T)·Qwen3.8(2.4T)의 대규모 성공 사례가 공존하고, Qwen3.8-Flash-Next처럼 global 층까지 sparse attention으로 바꾸는 linear+sparse 조합이 새로 나왔습니다.

## 2. 계보도

```
[softmax local/global 교대]
GPT-3 dense/banded 교대 (2020)
 └─ Gemma 2 (2024, SWA:global 1:1)
     ├─ Gemma 3 (2025, 5:1, 첫 층 local)
     │   └─ Gemma 4 (2026, 5:1 + global 층 V=K, p-RoPE)
     ├─ gpt-oss (2025, SWA-128:full 1:1 + learned sink)
     │   └─ MiMo-V2-Flash (2026, SWA-128:global 5:1 + sink) → MiMo-V2.5/2.6 (60 SWA + 10 global)
     └─ Cohere "Rope to NoPE" (2025, local RoPE + global NoPE)
         ├─ Llama 4 iRoPE (2025, chunked RoPE 3 : NoPE global 1)
         └─ Arcee Trinity (2026, 3:1 local/global + global NoPE + gated attention)

[순환 층 + attention 층간 교대]
H3 hybrid (2022) ─ Griffin (2024, RG-LRU 2 : local MQA 1)
Jamba (2024, Mamba-1 : attn 7:1 + MoE)
 ├─ Zamba / Samba (2024)
 ├─ Nemotron-H (2025, Mamba-2, attn ≈8%, global NoPE)
 │   ├─ Jet-Nemotron / PostNAS (2025, 사후 층 선택)
 │   └─ Nemotron 3 Nano → Super → Ultra (2025~2026, Mamba-2 + attn anchor + LatentMoE)
 ├─ Hunyuan-TurboS (2025, Mamba-2 + Transformer + MoE, 560B)
 └─ IBM Granite 4.0-H (2025, Mamba-2 : attn 9:1)
MiniMax-01 (2025, Lightning : softmax 7:1, 456B)
 ├─ MiniMax-M1 (2025, 같은 뼈대 + RL)
 ├─ MiniMax-M2 (2026, 전 층 full attention으로 회귀)  ← 부정적 결과
 │   └─ MiniMax-M3 (2026, MSA block-sparse)
 └─ Ring-linear 2.0 (2025, Lightning 4:1 / 7:1, 사후 전환)
Qwen Gated Attention (2025, attention 출력 sigmoid 게이트)
 └─ Qwen3-Next (2025, GDN : gated attn 3:1, partial RoPE)
     ├─ Qwen3.5 (2026, 397B-A17B, 3:1) → Qwen3.8 (2026, 2.4T-A95B, 3:1)
     ├─ Olmo Hybrid (2026, GDN 3:1, 완전 공개)
     └─ Qwen3.8-Flash-Next (2026, GDN : QSA 3:1, global 층도 sparse)
Kimi Linear (2025, KDA : MLA-NoPE 3:1, 마지막 층 global)
 └─ Kimi K3 (2026, 69 KDA + 24 Gated MLA, 2.8T-A104B)

[층내 분기]
Hymba (2024, attn head ∥ SSM head, 평균) → Falcon-H1 (2025, concat, attn ≈1/8 채널)

[비율·배치 연구]  MAD (2024) → Systematic Analysis of Hybrid Linear Attention (2025)
                 → Meta Hybrid Architectures (2025) → Layer Ordering (2026)
[사후 전환]      Mamba in the Llama / LoLCATs 계열 → KL-guided layer selection (2025)
                 → On-Policy Morphing (2026)
```

## 3. 논문 표

필수 16편, 선택은 그 아래에 둡니다.

| 순서 | 논문 (연도, ID 또는 URL) | contribution (앞 방법 대비 무엇을 바꿨나) | 시각화 아이디어 | 채택 근거 | vault 노트 | 필수/선택 |
|---|---|---|---|---|---|---|
| 1 | Jamba (2024, arXiv:2403.19887) | Mamba 층과 attention 층을 7:1로 교대하고 MoE를 2층마다 넣어, 52B(12B 활성)로 256K 문맥을 KV cache 약 4GB에 담았습니다. 순환+attention 층간 교대를 대형 모델로 처음 공개했습니다. | 층 스택을 색 막대로(Mamba 7칸, attn 1칸, MoE 표시). 같은 문맥 길이에서 Llama·Mixtral·Jamba의 KV cache GB 막대 비교 | 층간 교대 갈래 원조(기준 1). AI21 Jamba 1.5 계열 | `Architectures/Hybrid-Blocks/Jamba-A-Hybrid-Transformer-Mamba-Language-Model.md` | 필수 |
| 2 | Gemma 2 (2024, arXiv:2408.00118) | 층마다 SWA(4096)와 global(8192)을 1:1로 번갈아 쌓아 softmax만으로 KV cache를 줄이는 local/global 교대를 오픈 모델 표준으로 만들었습니다. | 층별 attention mask 두 종류(띠 모양 / 삼각형)를 번갈아 쌓은 그림, 층별 KV cache 크기 막대 | local/global 갈래 원조(기준 1). Gemma 3·4, gpt-oss, MiMo가 같은 방식(미확인) | `Models/Google/Gemma-2.md` | 필수 |
| 3 | Gemma 3 (2025, arXiv:2503.19786) | 비율을 5:1로 높이고 window를 1024로 줄여 KV cache를 크게 줄였으며, local 층 RoPE θ=10k, global 층 θ=1M으로 두 층의 위치 스케일을 나눴습니다. 첫 층은 local입니다. | 1:1, 3:1, 5:1 비율에서 문맥 길이별 KV cache 곡선. window 크기와 perplexity 변화가 거의 평평하다는 ablation 그래프 | Gemma 3 자체, Gemma 4가 5:1 계승(vault Gemma-4 노트) | `Models/Google/Gemma-3.md` | 필수 |
| 4 | Rope to NoPE and Back Again (2025, arXiv:2501.18795, NeurIPS 2025) | local 층은 RoPE, global 층은 NoPE로 두는 교대를 제안해 full-RoPE Transformer보다 긴·짧은 문맥 모두에서 낫다고 보고했습니다. | local(RoPE)과 global(NoPE) 층의 attention 거리 분포 히스토그램 비교. 층 스택에 RoPE 유무를 아이콘으로 표시 | Llama 4 iRoPE(chunked RoPE 3 : NoPE 1, 미확인), Arcee Trinity global NoPE(vault). Cohere Command A 채택은 미확인 | 없음 | 필수 |
| 5 | Nemotron-H (2025, arXiv:2504.03624) | Mamba-2 층 위주에 attention을 약 8%(8B에서 52층 중 4층)만 남기고 global 층을 NoPE로 둬, 같은 품질에서 긴 출력 처리량을 높였습니다. | 52층 스택 중 4칸만 다른 색. 문맥 길이별 Transformer 대비 throughput 배율 곡선 | Nemotron Nano 2, Nemotron 3 계열의 뼈대(vault Nemotron-3 노트) | `Models/Nemotron/Nemotron-H.md` | 필수 |
| 6 | MiniMax-01 (2025, arXiv:2501.08313) | Lightning Attention과 softmax를 7:1로 교대해 linear 계열 hybrid를 456B까지 처음 키웠고 학습 1M·추론 4M 문맥을 냈습니다. global 층은 partial RoPE 0.5입니다. | 80층 스택(7 linear + 1 softmax 반복), 문맥 길이별 prefill 지연 곡선(softmax 대비 교차점) | MiniMax-Text-01·M1 자체 | 없음 (후속 `Models/MiniMax/MiniMax-M1.md`) | 필수 |
| 7 | Gated Attention for LLMs (2025, arXiv:2505.06708, NeurIPS 2025) | softmax attention 출력 직후에 query 의존 sigmoid 게이트를 곱해 비선형성과 희소성을 더하고 attention sink와 massive activation을 없앴습니다. | 게이트 위치 후보(Q/K/V 뒤, SDPA 뒤, 출력 뒤)를 블록도에 점으로 찍고 성능 표시. 첫 토큰 attention 점수 히트맵을 게이트 전후로 비교 | Qwen3-Next·Qwen3.5·3.8의 global 층, Kimi K3의 Gated MLA, Arcee Trinity(vault). Kimi Linear ablation에서 sigmoid > swish(5.65 vs 5.81) | `Architectures/Attention/Subquadratic-Linear/Gated-Attention-for-Large-Language-Models-Non-linearity-Sparsity-and-Attention-Sink-Free.md` | 필수 |
| 8 | A Systematic Analysis of Hybrid Linear Attention (2025, arXiv:2507.06457) | 여러 linear 층 종류와 linear:full 비율(24:1~3:1)을 같은 조건에서 비교해, 3:1보다 full이 적어지면 recall이 크게 떨어지고 3:1~6:1이 실용 범위임을 보였습니다. | x축 비율, y축 recall/LM loss 두 곡선. linear 층 종류별(감쇠 유무, delta 유무) 색 구분 | 이후 hybrid 비율 결정의 공통 근거(기준 3) | `Analysis/Attention-Mechanisms/A-Systematic-Analysis-of-Hybrid-Linear-Attention.md` | 필수 |
| 9 | Qwen3-Next (2025, 블로그 https://qwen.ai/blog?id=4074cca80393150c248e508aa62983f9cb7d27cd) | 48층을 12×(3 GDN + 1 Gated Attention)로 짜고 global 층에 partial RoPE 0.25를 둬, GDN이 SWA·Mamba-2보다 in-context 학습이 강하고 3:1 hybrid가 어떤 단일 구조보다 낫다고 보고했습니다. | 블록 `[GDN→MoE]×3 → [Gated Attn→MoE]` 그림, 층별 캐시 종류(상태 고정 / KV 증가) 표시. 문맥 길이별 메모리 곡선 | Qwen3.5·3.8·3.8-Flash-Next가 같은 뼈대(미확인) | 없음 | 필수 |
| 10 | Kimi Linear (2025, arXiv:2510.26692) | KDA:MLA=3:1을 0:1~15:1과 비교한 ablation(3:1이 val PPL 5.65로 최적)을 내고, KDA 감쇠가 위치를 맡게 해 MLA 층 전체를 NoPE로 뒀습니다. 마지막 층은 global로 둡니다. | 비율별 train/val PPL 표를 막대로(3:1과 7:1의 train 같고 val 다름 강조). RoPE vs NoPE의 RULER 128k(78.8 vs 84.3) 막대. 27층 배치 `[K,K,K,M]×6+[K,K,M]` 스택 | Kimi K3가 같은 배치 규칙 계승(미확인) | `Architectures/Attention/Subquadratic-Linear/Kimi-Linear-An-Expressive-Efficient-Attention-Architecture.md` | 필수 |
| 11 | Nemotron 3 Super (2026, arXiv:2604.12374) | Mamba-2 위주 88층에 global attention anchor를 주기적으로 넣은 hybrid를 LatentMoE·NVFP4 사전학습과 묶어 120B-A12B로 냈습니다. Nano(arXiv:2512.20848), Ultra 550B-A55B(arXiv:2606.15007)가 같은 계열입니다. | 88층 스택에서 attention anchor 위치 표시. 8k 입력/64k 출력에서 GPT-OSS·Qwen3.5 대비 GPU당 throughput 막대 | NVIDIA Nemotron 3 계열 자체(vault 노트) | `Models/Nemotron/Nemotron-3-Super.md` (Nano `Models/Nemotron/Nemotron-3-Nano.md`, Ultra `Models/Nemotron/Nemotron-3-Ultra-Open-Efficient-Mixture-of-Experts-Hybrid-Mamba-Transformer-Model-for-Agentic-Reasoning.md`) | 필수 |
| 12 | Qwen3.5 (2026, HF model card Qwen/Qwen3.5-397B-A17B) | Qwen3-Next 구조를 메인라인으로 올려 397B-A17B, 60층 = 15×(3 GDN + 1 Gated Attn), 262K(약 1M까지 확장)로 냈습니다. | Qwen3-235B(전 층 GQA)와 Qwen3.5의 층 스택·문맥별 KV 메모리 비교 | Qwen3.5 자체, Qwen3.8 2.4T-A95B가 23×(3+1)로 계승(미확인) | 없음 (`Models/Alibaba/Qwen3.5-Omni.md`는 Omni 변형) | 필수 |
| 13 | MiniMax-M2 (2026, arXiv:2605.26494) | Text-01의 7:1 hybrid를 버리고 전 층 full attention으로 돌아간 이유(사전학습 후 전환 시 retrieval·induction head 파괴, 대리 지표 신뢰성, memory-bound 커널, prefix cache·speculative 인프라 미성숙)를 공개했습니다. SWA 변형도 32K 이상에서 실패했다고 보고합니다. | "처음부터 hybrid 학습"(Kimi) vs "학습된 full 모델을 사후 전환"(MiniMax) 두 경로 흐름도. 이론 교차점(수천 토큰)과 실측 교차점의 차이 그래프 | MiniMax-M2 자체 | `Models/MiniMax/The-MiniMax-M2-Series-Mini-Activations-Unleashing-Max-Real-World-Intelligence.md` | 필수 |
| 14 | Kimi K3 (2026, arXiv:2607.24653, 공식 PDF https://github.com/MoonshotAI/Kimi-K3) | KDA:Gated MLA 3:1 hybrid를 2.8T-A104B, 93층(69+24), 1M 문맥, 전 MLA 층 NoPE로 키우고 "마지막 층은 항상 global"을 규칙으로 문서화했습니다. | K2(61층 전부 MLA)와 K3(93층 3:1) 스택 비교, 1M 문맥에서 층별 캐시 바이트 합 비교 | Kimi K3 자체. hybrid의 최대 규모 성공 사례(미확인) | `Models/Moonshot/Kimi-K3-Open-Frontier-Intelligence.md` | 필수 |
| 15 | Qwen3.8-Flash-Next (2026, arXiv:2608.30320) | GDN 3:1 hybrid는 유지하되 global 층을 연속 사전학습 중 Qwen Sparse Attention(QSA, indexer + sparse GQA, 4-token micro-block, 예산 2048 토큰)으로 바꿔 linear+sparse 조합을 만들었습니다. 125B-A6B에 51B n-gram embedding을 따로 둡니다. | 층 스택에서 linear 층(고정 상태)과 QSA 층(원본 KV에서 top-k 블록만 읽기)을 다른 모양으로. 토큰당 읽는 KV 양을 full / QSA / GDN으로 비교 | Qwen 공식이 후속 아키텍처의 experimental preview로 부름(미확인), LMSYS SGLang 지원 글 | 없음 | 필수 |
| 16 | The Effect of Layer Ordering in Hybrid Architectures (2026, arXiv:2610.18104) | 비율이 아니라 위치(어느 층을 attention으로 둘지)를 다룹니다. 선행 통제 연구에서 attention을 앞쪽 층에 두면 모든 비율에서 나쁘고 중간 층 배치가 가장 좋았다고 정리합니다. | 같은 3:1 비율에서 attention 위치(앞/중간/뒤/주기적)를 바꾼 스택 4개와 각 점수 막대 | 배치 규칙(Kimi 마지막 층 global, Gemma 첫 층 local)의 비교 근거(기준 3) | 없음 | 필수 |
| 17 | GPT-3 (2020, arXiv:2005.14165) | dense attention과 locally banded sparse attention을 층마다 번갈아 썼습니다. local/global 교대의 가장 이른 대형 사례입니다. | 층별 mask 교대 그림 | gpt-oss가 이 방식에 가까움(미확인) | 없음 | 선택 |
| 18 | H3 (2022, arXiv:2212.14052) / Griffin (2024, arXiv:2402.19427) | H3는 SSM에 attention 2층을 섞은 초기 hybrid, Griffin은 RG-LRU 2층마다 local MQA 1층을 둔 순환+local 조합입니다. | Griffin 블록 `[RG-LRU, RG-LRU, local MQA]`와 phonebook 과제 정확도 곡선 | Griffin은 RecurrentGemma 뼈대 | `Architectures/SSM-Recurrent/Hungry-Hungry-Hippos-Towards-Language-Modeling-with-State-Space-Models.md`, `Architectures/SSM-Recurrent/Griffin-Mixing-Gated-Linear-Recurrences-with-Local-Attention-for-Efficient-Language-Models.md` | 선택 |
| 19 | MAD: Mechanistic Design and Scaling of Hybrid Architectures (2024, arXiv:2403.17844) | 합성 과제로 hybrid 구성 요소를 먼저 고르고 스케일링으로 검증하는 설계 파이프라인을 제시했습니다. | 합성 과제 점수와 실제 scaling 점수의 상관 산점도 | 미확인 | `Architectures/Hybrid-Blocks/Mechanistic-Design-and-Scaling-of-Hybrid-Architectures.md` | 선택 |
| 20 | Hymba (2024, arXiv:2411.13676) | 한 층 안에 attention head와 SSM head를 병렬로 두고 평균해 층내 분기를 열었습니다. 메타 토큰과 층 간 KV 공유도 씁니다. | 한 층 내부의 두 경로 병렬 데이터 흐름(평균 합류) | 층내 분기 원조(기준 1) | `Architectures/Hybrid-Blocks/Hymba-A-Hybrid-head-Architecture-for-Small-Language-Models.md` | 선택 |
| 21 | Falcon-H1 (2025, arXiv:2507.22448) | 층내 병렬을 concat으로 바꿔 attention 채널 비율(최적 약 1/8)을 연속 하이퍼파라미터로 만들고, RoPE base 약 $10^{11}$로 near-NoPE를 썼습니다. | Hymba(평균, 1:1 고정)와 Falcon-H1(concat, 비율 조절) 두 블록도 비교 | Falcon-H1 0.5B~34B 자체 | 없음 | 선택 |
| 22 | Hunyuan-TurboS (2025, arXiv:2505.15431) / IBM Granite 4.0-H (2025, IBM 블로그) | Mamba-2+Transformer+MoE를 560B-A56B(TurboS), Mamba-2:attn 9:1(Granite)로 배포했습니다. | 모델별 attention 층 비율 막대 차트(Jamba, Nemotron-H, Granite, TurboS) | 각 모델 자체(arXiv) | 없음 | 선택 |
| 23 | gpt-oss (2025, arXiv:2508.10925) | SWA-128과 full을 1:1로 교대하고 head별 학습 가능한 sink를 softmax 분모에 넣었습니다. | sink 유무에 따른 첫 토큰 attention 질량 비교 | MiMo-V2-Flash가 sink 설계 계승(arXiv:2601.02780) | 없음 | 선택 |
| 24 | Llama 4 (2025, Meta 블로그·MODEL_CARD) | chunked attention(8192)+RoPE 3층과 NoPE full 1층을 교대(iRoPE)하고 추론 시 attention temperature scaling을 더했습니다. | `no_rope_layers=[1,1,1,0,…]` 스택 그림 | Llama 4 Scout/Maverick 자체 | 없음 | 선택 |
| 25 | Jet-Nemotron / PostNAS (2025, arXiv:2508.15884) | 학습된 full attention 모델에서 어느 층을 남길지 탐색하고 나머지를 linear로 바꾸는 사후 구조 탐색입니다. | 층별 "남길 확률" 히트맵(과제별로 다른 층이 중요) | Jet-Nemotron 자체 | `Models/Nemotron/PostNAS.md` | 선택 |
| 26 | Hybrid Architectures for LMs: Systematic Analysis and Design Insights (2025, arXiv:2510.04800) | Meta가 층간(sequential)과 층내(parallel) hybrid를 품질·긴 문맥·효율 축에서 비교하고 블록 비율과 순서를 연구했습니다. | 두 융합 방식의 Pareto 곡선 | 미확인 | 없음 | 선택 |
| 27 | Ring-linear 2.0 / Every Attention Matters (2025, arXiv:2510.19338) | Lightning Attention과 softmax를 1:4(mini), 1:7(flash)로 섞어 Ling-2.0 체크포인트에서 연속 사전학습으로 전환했고, tree mask를 지원하는 linear 커널로 speculative decoding을 붙였습니다. | 그룹 크기 M별 scaling-law 곡선, tree mask 그림 | Ring-linear 자체 | 없음 | 선택 |
| 28 | MiMo-V2-Flash (2026, arXiv:2601.02780) | SWA-128:global 5:1과 learned sink로 KV를 약 6배 줄인 309B-A15B MoE입니다. 후속 V2.5/V2.6은 60 SWA + 10 global입니다. | 5:1 블록과 sink, KV 절감 막대 | MiMo 계열 자체 | `Models/Others/MiMo-V2.6-Scaling-Reinforcement-Learning-Towards-Self-Improvement.md` (V2.6) | 선택 |
| 29 | Arcee Trinity Large (2026, arXiv:2602.17004) | 3:1 local/global + global NoPE + gated attention + depth-scaled sandwich norm을 묶어 loss spike 없이 학습했다고 보고합니다. | Gemma 4와 Trinity의 부품 비교 표 | Trinity 자체 | `Models/Others/Arcee-Trinity-Large-Technical-Report.md` | 선택 |
| 30 | Olmo Hybrid (2026, arXiv:2604.03444) | Olmo 3 7B의 SWA 층을 GDN(음의 고유값 확장)으로 바꾼 3:1 hybrid를 데이터·코드까지 공개하고, MMLU 동일 정확도에 49% 적은 토큰, RULER 64k 85.0(Olmo 3은 70.9)을 보고했습니다. | 같은 데이터에서 Olmo 3(SWA hybrid)과 Olmo Hybrid(GDN hybrid)의 학습 토큰별 정확도 곡선 | 완전 공개 hybrid 기준점. HF Transformers·vLLM 지원 | 없음 | 선택 |
| 31 | Gemma 4 (2026, arXiv:2607.02770) | 5:1 local/global을 유지하면서 global 층에서 $V=K$ 재사용, p-RoPE 0.25, 층 간 KV 공유로 global KV를 최대 37.5% 줄였습니다. | global 층의 K, V 두 텐서가 K 하나로 줄어드는 메모리 그림 | Gemma 4 자체 | `Models/Google/Gemma-4.md` | 선택 |
| 32 | MiniMax-M3 / MSA (2026, arXiv:2606.13392) | M2의 full attention에서 GQA 위 block-sparse attention으로 옮겨 1M 문맥을 냈습니다. linear 대신 sparse로 비용을 줄이는 선택입니다. | MiniMax 세대별 attention 종류 타임라인(linear hybrid → full → sparse) | MiniMax-M3 자체 | `Models/MiniMax/MiniMax-M3-Frontier-Coding-1M-Context-Native-Multimodality-All-in-One-Model.md` | 선택 |
| 33 | Sliding Window Beats Linear Attention (2026, arXiv:2608.28444) | hybrid의 저렴한 층으로 SWA와 linear attention을 비교한 분석입니다. Qwen 공식 결론(GDN > SWA)과 반대 방향의 증거로 함께 볼 만합니다. | 같은 비율에서 저렴한 층 종류만 바꾼 점수 비교 | 미확인 | `Analysis/Attention-Mechanisms/Sliding-Window-Beats-Linear-Attention.md` | 선택 |
| 34 | LongCat ZigZag Attention / LoZA (2025, arXiv:2512.23966) | 학습된 full 모델의 MLA 층 절반을 학습 가능 계수로 골라 sink+최근 window streaming attention으로 바꿉니다. | 층별 계수 $\alpha_i$ 크기 막대와 교체된 층 표시 | LongCat 자체 | `Architectures/Attention/Sparse-Patterns/Efficient-Context-Scaling-with-LongCat-ZigZag-Attention.md` | 선택 |

## 4. 2025~2026 추가 후보

vault에 노트가 없던 논문입니다. 모두 "선택"입니다.

| 논문 (ID) | 한 줄 요약 | 시각화 아이디어 |
|---|---|---|
| Qwen3.8-Flash-Next (arXiv:2608.30320) | 논문 노트는 없습니다. 3절 15번으로 필수에 넣었습니다. | 3절 참고 |
| Olmo Hybrid (arXiv:2604.03444) | 3절 30번. 완전 공개 GDN hybrid입니다. | 3절 참고 |
| The Effect of Layer Ordering in Hybrid Architectures (arXiv:2610.18104) | 3절 16번. 층 위치 연구입니다. | 3절 참고 |
| Rope to NoPE and Back Again (arXiv:2501.18795) | 3절 4번. NoPE global 층의 원조로 필수에 넣었습니다. | 3절 참고 |
| Hybrid Architectures for LMs (arXiv:2510.04800), Ring-linear 2.0 (arXiv:2510.19338), Hunyuan-TurboS (arXiv:2505.15431) | 3절 26·27·22번 | 3절 참고 |
| Distilling to Hybrid Attention Models via KL-Guided Layer Selection (arXiv:2512.20569) | 학습된 Transformer를 hybrid로 증류할 때 KL 기준으로 남길 attention 층을 고릅니다. MiniMax-M2가 지적한 사후 전환 문제에 대한 대응입니다. | 층별 KL 기여 막대와 선택 결과 |
| Neural Attention Search Linear, NAtS-L (arXiv:2602.03681) | 층 단위가 아니라 토큰 단위로 GDN과 softmax를 고르는 hybrid입니다. | 토큰마다 경로가 갈리는 흐름도 |
| How Hybrid Language Models Use Attention and Recurrent State for In-Context Memory (arXiv:2612.28608) | 3:1 공개 모델에서 recall이 attention 층과 순환 상태 중 어디서 오는지 분석합니다. | 층별 recall 기여 히트맵 |
| Multilinguality in Hybrid Attention LLMs (arXiv:2609.35378) | 25% full attention을 고정하고 위치만 바꿔 Qwen3·Granite-4.1에서 다국어 성능을 비교합니다. | 위치별 언어 점수 막대 |
| Native Hybrid Attention (arXiv:2510.07019) | 층내·층간 hybrid를 한 틀로 묶습니다. vault 분류 노트 [6]에서 인용만 하고 노트는 없습니다. | 층내 분기 그림 |

vault에 노트가 있는 hybrid 관련 2026 논문으로 On-Policy Morphing into Hybrid Attention Models(arXiv:2611.24809, `Training/Methods/On-Policy-Distillation/OPD/On-Policy-Morphing-into-Hybrid-Attention-Models.md`), Massive Activations in Hybrid Linear Attention LLMs(arXiv:2608.12149, `Analysis/Attention-Mechanisms/Massive-Activations-in-Hybrid-Linear-Attention-Large-Language-Models.md`), Why Gated DeltaNet Survives 4-Bit Quantization(arXiv:2609.04098, `Model-Patch/Quantization/Why-Gated-DeltaNet-Survives-4-Bit-Quantization-NVFP4-W4A4-for-the-Recurrent-Half-of-a-Hybrid-27B-LLM.md`)이 있습니다.

## 5. 확인하지 못한 점

- Qwen3-Next와 Qwen3.5는 arXiv 기술 보고서를 찾지 못했습니다. 근거는 Qwen 블로그와 HF model card입니다. Qwen3.8도 HF card 근거입니다.
- Cohere Command A가 "local RoPE + global NoPE" 3:1을 쓰는지는 확인하지 못했습니다(검색 결과에 Command A 언급 없음).
- Gemma 4 비율이 vault 노트에는 "5:1(E2B만 4:1)"로 적혀 있지만 원문 표로 대조하지 못했습니다.
- MiMo-V2-Flash 층 수가 보고서(8×(5+1)과 첫 층 global)와 서드파티 정리(39 SWA + 9 global)에서 다릅니다.
- Kimi K3 arXiv:2607.24653은 서드파티 저장소가 인용한 ID이며 arxiv.org 페이지는 직접 열지 않았습니다.
- Mamba-2와 KDA·GDN 계열의 attention 비율 차이(8~12.5% vs 25%)가 왜 생기는지에 대한 직접 근거는 찾지 못했습니다.
- "처음부터 hybrid 학습은 되고 사후 전환은 안 된다"는 MiniMax-M2와 Kimi의 차이에 대한 설명이며, 이를 통제 실험으로 검증한 논문은 찾지 못했습니다(KL-guided layer selection, On-Policy Morphing이 관련 시도).
- Llama 4, Granite 4.0-H, Qwen3-Next는 블로그·model card만 있어 표에 arXiv ID 대신 URL이나 출처 이름을 적었습니다. Granite 4.0과 Llama 4의 정확한 URL은 이번에 확인하지 않았습니다.
- 2026년 11~12월에 나온 hybrid 모델 기술 보고서는 검색으로 찾지 못했습니다. 이 기간은 arXiv 목록과 각 회사 블로그를 직접 확인해야 빠짐없이 볼 수 있습니다.

## 6. 사용자 결정(2026-12-20)

- Zoology(2023, arXiv:2312.04927)를 Linear·SSM deck에서 이 계보로 옮겨 Hybrid deck 출발점의 필수 논문으로 둔다. linear 계열이 연상 회상(MQAR)에서 attention에 뒤진다는 분석이 hybrid의 동기다.
