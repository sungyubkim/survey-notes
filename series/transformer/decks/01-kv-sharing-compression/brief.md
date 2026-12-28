# 인수인계: deck-html, KV Cache Sharing / Compression(MHA에서 DeepSeek-V4.1-Flash까지)

## 산출물

- 종류: deck-html
- 저장 경로: 이 brief와 같은 폴더(`series/transformer/decks/01-kv-sharing-compression/`)의 `deck.src.js`, `deck.js`, `deck.html`, 렌더 묶음 `render/`. deck 제목은 "KV Cache Sharing / Compression", 날짜는 2026-12-20
- 독자: 사용자 본인(LLM post-training 연구자). 발표 없이 혼자 넘겨 보는 학습용 레퍼런스. MHA, KV cache, decode가 memory-bound인 이유는 안다. MQA→GQA→MLA 각각이 cache 식의 어느 항을 줄였는지, MLA의 행렬 흡수와 decoupled RoPE, layer 축 공유(CLA·YOCO·CED), 시퀀스 축 압축(CSA/HCA), index 공유(IndexCache·CSA2)는 이 deck으로 익힌다
- goal:
  1. 토큰당 KV 크기 `2 × (KV head 수) × (head 차원) × (layer 수) × (원소 바이트)`의 어느 항을 각 방법이 줄였는지(head 축·채널 축·시퀀스 축·layer 축) 계보도와 그림으로 설명할 수 있다
  2. MLA가 head를 버리지 않고 cache를 576 원소로 줄이는 원리(저랭크 latent, 행렬 흡수, decoupled RoPE)를 식 유도로 설명할 수 있다
  3. 2026년 말 프런티어 모델이 어느 축들을 동시에 줄이는지(DeepSeek-V4 CSA/HCA, Gemma 4 K=V, GLM-5.2 IndexShare, DeepSeek-V4.1-Flash의 세 축) 답할 수 있다
- 결론: KV 공유·압축 계보는 토큰당 KV 크기 식의 곱셈 항을 하나씩 줄여 온 역사다. head 축(MQA·GQA), 채널 축(MLA, K=V), layer 축(CLA·YOCO·CED), 시퀀스 축(CSA/HCA)이 있고, 2026년에는 layer 축 공유가 KV 본체를 넘어 sparse attention의 indexer와 top-k index까지 넓어졌으며 DeepSeek-V4.1-Flash가 엔트리 크기·시퀀스·layer 세 축을 한 모델에서 함께 줄였다
- 함께 넘길 대상: 목적은 정보 전달(본인 학습용 레퍼런스)
- 서사 표: 논문별 다섯 박자와 원문 근거 위치는 같은 폴더의 `narrative.md` 2절이 정본이다. 장 구성은 그 파일 4절의 B안(36장, MLA 통념 장 추가)을 따른다(사용자 승인 2026-12-22)

### 구성 지침

- 공통 원칙은 `series/transformer/decks/PRINCIPLES.md`를 모두 따른다. 구현 헬퍼는 파일럿 `../03-linear-attention-ssm/deck.src.js`에서 가져온다. 파일럿의 deck.html과 render/를 열어 수준을 확인한다.
- 필수 10편(아래 사실 표)마다 유도 장 + contribution 그림 장을 둔다. 선택 논문(MFA, TPA, TransMLA·MHA2MLA, MLRA, MSA2, MixAttention, YOIO, HySparse, LatentIndex·Prism, GVA, DepthGraft)은 계보도와 요약표에 이름만 넣고 별도 장을 만들지 않는다.
- 출발점 장: 토큰당 KV 크기 식을 곱셈 항으로 나눠 보이고, 이후 각 방법 장에서 그 식의 어느 항이 바뀌는지 같은 식 위에서 색으로 표시하는 일관된 틀을 쓴다(통일 표기 장).
- 방법별 시각화 방향(조사 파일 3절의 시각화 아이디어 열을 참고하되 PRINCIPLES의 원칙이 우선):
  - MHA·MQA·GQA: decode 스텝마다 새 q가 누적 K/V를 읽는 흐름을 t=1…4로, KV head 축이 h → 1 → g로 접히는 그림. GQA의 mean-pool uptraining 그림.
  - MLA: 유도 장에서 `K = W_UK c_KV` → `q^T K = (W_UK^T q)^T c_KV`로 흡수가 되는 과정, RoPE가 두 projection 사이에 끼어 흡수를 막는 지점 → decoupled RoPE `k^R`로 분리. 토큰당 cache 막대(MHA `2·n_h·d_h` 대 MLA `d_c + d_h^R = 576`).
  - CLA·YOCO: layer를 세로로 쌓은 그림에서 producer/consumer, cache 식의 L이 L/c로. YOCO는 self-decoder/cross-decoder 두 단과 prefill 조기 종료 경로.
  - CSA/HCA: 길이 N의 KV 띠가 N/4(CSA)·N/128(HCA)로 줄어드는 그림. sparse 선택 쪽 그림은 02 deck이 맡으므로 이 deck은 KV 크기 쪽만.
  - Gemma 4 K=V: global layer cache 상자가 K, V 두 칸에서 K(=V) 한 칸으로, p-RoPE 적용 차원. "최대 37.5%"는 K=V 단독 절감이 아니므로 K=V의 효과로 쓰지 않는다.
  - IndexCache: 인접 layer top-k 겹침 히트맵, 균일 F-S-S-S 배치(원문의 비교 기준)와 탐색한 불규칙 배치의 대비. KV 저장량은 그대로이고 indexer 연산만 준다는 구분.
  - V4.1-Flash: CED 구조도와 CSA2의 Full/Reindex/Reuse 세 모드 색 격자, 세 축을 곱한 cache 분해 막대.
- 동기 파트(사용자 결정, 2026-12-20): 계보도 앞에 "KV를 왜 줄이나" 두 장을 넣는다. KV를 줄이는 이득은 두 갈래로 모인다.
  1. 옮기는 바이트(대역폭) → request 하나가 빨라진다: decode 한 스텝 시간 ≈ 가중치 읽기 + KV 읽기. 문맥 길이(x축)에 따라 두 막대 비중이 바뀌고, 문맥이 길수록 KV 읽기가 커져 KV를 줄인 효과가 커진다(짧은 문맥에서는 이득이 작다는 점도 보인다). 가중치는 batch가 나눠 읽지만 KV는 요청마다 따로라 batch로 나뉘지 않는다는 점을 함께. 같은 원리의 사례 한 줄: PD 분리의 KV 전송, CPU·SSD offload(경로가 네트워크·PCIe일 뿐).
  2. 저장하는 바이트(용량) → concurrency를 올린다: 동시 요청 수 ≈ (HBM − 가중치) ÷ 요청당 KV. HBM 막대에 요청 칸이 몇 개 들어가는지와 처리량 곡선(계산 한계에 닿을 때까지 증가). 같은 원리의 사례 한 줄: 긴 문맥 수용(batch 1의 극단), prefix cache 적중률, RL rollout batch.
  - 예시 구성(예: Llama-3-70B GQA-8, H100/B200 HBM 크기, BF16)은 각주에 계산식과 함께 적고, 하드웨어 수치는 공식 사양 값만 쓴다. 학습·prefill·decode 단계 비교 표는 넣지 않는다(PRINCIPLES "비용").
- 02 Sparse attention deck과 겹치는 논문(CSA/HCA, IndexCache, CSA2, MSA2)은 이 deck에서 KV 크기·공유 쪽만 다루고, 선택 메커니즘은 "Sparse Attention deck" 한 줄 안내로 넘긴다.

## 사실

경로 약어: R = `series/transformer/research/01-kv-sharing-compression.md`(조사 파일), V = `<vault>/`(vault 루트). 식과 수치는 vault 노트를 읽어 대조한다. vault 노트가 없는 논문(YOCO, IndexCache)은 arXiv 원문(초록·본문)을 읽어 대조한다.

| 사실 | 값과 조건 | 얻은 방법 |
|---|---|---|
| 계보가 줄이는 비용 | 토큰당 KV 크기 `2 × KV head 수 × head 차원 × layer 수 × 원소 바이트`, 시퀀스 길이를 곱하면 전체 cache. 갈래는 head·채널·시퀀스·layer 축 | R 1절 |
| 계보도 | R 2절 텍스트 트리(필수 10편 중심, 선택은 이름만) | R 2절 |
| MHA (2017, arXiv:1706.03762) | head마다 독립 K/V, 토큰당 layer당 `2·n_h·d_h` 원소 | R 3절 1행, V `Models/Google/Attention-Is-All-You-Need.md` |
| MQA (2019, arXiv:1911.02150) | 모든 query head가 K/V 한 벌 공유, cache와 decode 대역폭 n_h배 감소. greedy decode 46 → 3.8 μs/토큰은 TPUv2 8코어, batch 1024, 길이 128(Table 2) | R 3절 2행, V `Architectures/Attention/KV-Compression/MQA.md` |
| GQA (2023, arXiv:2305.13245) | g개 그룹마다 K/V 한 벌, MHA checkpoint mean-pool 후 5% uptraining. 채택: Llama-3/4, Mistral-7B, Qwen 계열, Gemma-2/3 등 | R 3절 3행, V `Architectures/Attention/KV-Compression/GQA.md` |
| MLA (DeepSeek-V2, 2024, arXiv:2405.04434) | K·V를 저랭크 latent c_KV(d_c = 512)로 공동 압축, RoPE용 공유 key k^R(64) 분리, 토큰당 cache 576 원소, 행렬 흡수로 decode 시 MQA처럼 동작. Table 8(7B dense, MMLU MHA 45.2 > GQA 41.2 > MQA 37.9)과 Table 9(attention만 MHA ↔ MLA, Large MoE MMLU 57.5 → 59.0. Small MoE는 C-Eval만 51.6 → 50.9로 낮음) | R 3절 4행, V `Models/DeepSeek/DeepSeek-V2.md` |
| CLA (2024, arXiv:2405.12981) | 인접 layer가 producer layer의 K/V 공유, layer 축에서 cache 2배 추가 감소 | R 3절 5행, V `Architectures/Attention/KV-Compression/Reducing-Transformer-Key-Value-Cache-Size-with-Cross-Layer-Attention.md` |
| YOCO (2024, arXiv:2405.05254) | self-decoder(SWA 또는 gated retention) + cross-decoder, 경계 global KV 한 벌을 상위 layer 전체가 공유, prefill 조기 종료. 메모리 `2bh_kv·d·(N + L_s·min(N,W))` 대 `2bh_kv·d·N·L` | R 3절 6행, arXiv 원문(vault 노트 없음) |
| DeepSeek-V4 CSA/HCA (2026, arXiv:2606.19348) | CSA는 4토큰을 한 엔트리로 합친 뒤 top-k sparse, HCA는 128토큰을 한 엔트리로 합친 뒤 dense, 교대 배치, MLA 대체. 1M 문맥에서 V3.2 대비 KV 10%(Pro, 원문 Figure 1). Flash 7%는 조사 파일 기준(원문 미확인) | R 3절 11행, V `Models/DeepSeek/DeepSeek-V4.md` |
| Gemma 4 K=V (2026, arXiv:2607.02770) | global layer에서 "values = keys"(E2B·E4B 제외). RMSNorm 여부와 W_V 제거는 보고서에 없다. "global KV 최대 37.5%"는 §1이 KV 공유·K=V 등 기법 조합에 돌린 값이고 K=V 단독 수치는 없다. 1,024값 → 640값 행 크기와 d_h = 512는 arXiv:2611.23035 기준(원문 미확인). 보고서는 K=V가 되는 이유를 설명하지 않고 Kayyam et al. 2026(arXiv:2606.04032)을 인용한다. 그 초록: key와 value가 비슷한 표현 공간을 차지하고 attention이 저랭크로 동작해 Q≠K=V가 품질을 지키며, 300M·10B 토큰에서 KV 50% 감소에 perplexity +3.1% | R 3절 12행, V `Models/Google/Gemma-4.md` |
| IndexCache (2026, arXiv:2603.12201) | DSA 인접 layer top-k가 70~100% 겹침, Full layer만 indexer 실행·Shared layer는 재사용, indexer 연산 최대 75% 감소. 균일 F-S-S-S는 §3.1.1의 비교 기준이고(Long 평균 43.0), 방법은 greedy 탐색 배치(49.9, 원 DSA 50.2) 또는 training-aware 증류(Table 2). 속도는 GLM-4.7-Flash(30B-A3B) DSA, H100 노드·SGLang. GLM-5.2 IndexShare(4 layer당 indexer 1개)는 IndexCache 원문이 아니라 NVIDIA model card 기준 | R 3절 13행, arXiv 원문(vault 노트 없음) |
| DeepSeek-V4.1-Flash (2026, arXiv:2609.19969) | 40 layer를 20 encoder + 20 decoder(CED), decoder global KV를 encoder 경계 hidden에서 layer별 투영. CSA2는 main KV·indexer K·top-k 공유를 Full/Reindex/Reuse로 분리. FP4 main KV, global KV 토큰당 890 byte | R 3절 14행, V `Models/DeepSeek/DeepSeek-V4.1-Flash.md` |

## 비교

없음

## 결정과 남은 일

- 대화에서 정한 것: 계보 deck 16개를 계보별로 따로 만들고, 파일럿(Linear Attention / SSM)이 사용자 승인을 받아 틀이 됐다. 이 deck은 두 번째이며 하나씩 순서대로 만든다. 필수 논문 목록은 사용자가 승인했다(R 3절 "필수" 10편).
- 미확인(화면에 그 주장이 있을 때만 각주에 짧게 표시):
  - MQA의 PaLM 채택은 1차 출처를 열지 않았다.
  - MiniMax-M4의 attention layer 수는 2차 출처뿐이다.
  - 2026-12-04 이후 공개분은 검색에 거의 잡히지 않았다.
  - arXiv:2611.23035(Gemma 4 K=V 행 크기, 서빙 엔진의 이중 저장)는 원문을 열지 않았다.
  - CLA 핵심 통찰(인접 layer 표현이 비슷해 K/V를 나눠 써도 된다)의 원문 위치.
  - DeepSeek-V4-Flash의 "V3.2 대비 KV 7%".
  - IndexCache의 prefill 중 indexer 비중 수치(원문에 없다).

## 참고

- 조사 파일: R
- 공통 원칙과 파일럿: `../PRINCIPLES.md`, `../03-linear-attention-ssm/`
