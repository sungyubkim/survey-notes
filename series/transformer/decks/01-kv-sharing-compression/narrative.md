# KV Cache Sharing / Compression deck 논문 서사 진단 (2026-12-22)

이 파일은 deck을 고치기 전에 사용자가 확인할 진단표와 서사 표입니다. 기준은 `../PRINCIPLES.md`의 "## 논문 서사" 절이고, 다섯 박자는 ①문제 ②핵심 통찰 ③방법 ④근거 ⑤남은 한계입니다. 2026-12-22 사용자가 4절의 B안(36장)을 승인해 deck에 반영했고, 반영 결과와 반영하며 찾은 추가 정정은 6절에 적었습니다. 1절 진단표의 장 번호는 반영 전(35장) 기준입니다.

결론부터 적습니다.

- 핵심 논문 10편 가운데 화면만 읽고 ①②④를 모두 답할 수 있는 논문은 없습니다. ①은 화면에 온전히 있는 논문이 없고(부분 4편), ④는 통제 비교를 조건과 함께 보이는 논문이 CLA 1편뿐입니다. 유도 장의 머리 질문이 모두 "어떻게 줄이나?" 같은 방법 질문이라 ①이 빠졌습니다.
- 계보도 화살표 10개 중 연결 rubric을 통과하는 화살표는 2개(MHA → MQA, IndexCache → V4.1-Flash 약함)입니다. MHA에서 바로 뻗은 CLA·YOCO·V4 화살표는 실제 출처(MQA의 head 축 한계, 긴 문맥 prefill, V3.2 DSA)와 맞지 않고, MLA → Gemma 4 K=V 화살표는 Gemma 4 보고서가 MLA가 아니라 Kayyam et al. 2026(arXiv:2606.04032)을 출처로 인용합니다.
- 단독 장 1순위는 MLA입니다. "KV를 줄이면 품질을 내준다"(DeepSeek-V2 Table 8에서 GQA·MQA가 MHA보다 낮음)는 전제를, 같은 MoE에서 attention만 바꾼 Table 9로 뒤집습니다(KV 4%로 MHA보다 높은 점수).
- 원문 대조로 정정 후보 2건이 큽니다. Gemma 4의 "37.5%"는 보고서가 K=V 단독이 아니라 여러 기법의 조합에 돌리고, IndexCache 장이 방법으로 보이는 균일 F-S-S-S 배치는 원문에서 성능이 떨어지는 비교 기준입니다(5절).
- 장 구성은 35장에서 36장(MLA 통념 장 1장 추가)으로 가는 안을 추천합니다(4절).

## 0. 표기와 근거 약어

상태 값은 10-speculative-decoding 진단과 같은 넷입니다.

- 있음: 그 논문의 장 화면 본문(그림·카드·각주·비용 카드 포함)에 그 박자가 rubric 조건대로 있습니다.
- 부분: 화면에 있으나 조건이 빠졌습니다. ①은 막힌 지점 대신 방법 질문만 있거나 수치가 없는 경우, ④는 headline만 있고 조건이 없거나 원문의 통제 비교를 쓰지 않은 경우, ⑤는 그 논문의 장이 아닌 정리 장에만 있는 경우입니다.
- 해설에만: cue(해설)에만 있습니다.
- 없음: 화면과 해설 어디에도 없습니다.

근거 약어(vault 루트 `<vault>/` 기준). 노트의 절 이름은 노트 안의 제목입니다.

| 약어 | 경로 |
|---|---|
| [AIAYN] | `Models/Google/Attention-Is-All-You-Need.md` |
| [MQA] | `Architectures/Attention/KV-Compression/MQA.md` |
| [GQA] | `Architectures/Attention/KV-Compression/GQA.md` |
| [V2] | `Models/DeepSeek/DeepSeek-V2.md` |
| [G4] | `Models/Google/Gemma-4.md` |
| [CLA] | `Architectures/Attention/KV-Compression/Reducing-Transformer-Key-Value-Cache-Size-with-Cross-Layer-Attention.md` |
| [V4] | `Models/DeepSeek/DeepSeek-V4.md` |
| [V41] | `Models/DeepSeek/DeepSeek-V4.1-Flash.md` |
| [R] | `series/transformer/research/01-kv-sharing-compression.md` |

vault 노트가 없는 YOCO(arXiv:2405.05254 v2)와 IndexCache(arXiv:2603.12201 v1)는 arXiv HTML 원문을 읽고 절·표 번호를 적었습니다. Gemma 4는 노트가 K=V의 귀속을 풀어 쓰고 있어 arXiv:2607.02770 v2 HTML 원문(§1, §2)을 따로 대조했습니다. 이 HTML은 본문 앞 약 40k자만 원문 그대로 받았고, 나머지(참고문헌·부록)는 요약으로만 확인했습니다.

## 1. 진단표

장 번호는 `render/dark-NN.png` 순서입니다(35장). "들어오는 화살표"는 계보도(장 5)에서 이 논문으로 들어오는 화살표의 연결 rubric 판정입니다.

| 논문 | 장 | ① | ② | ④ | ⑤ | 현재 화면 문구 요약 | 들어오는 화살표 판정 |
|---|---|---|---|---|---|---|---|
| MHA (2017) | 7·8 | 없음 | 없음 | 없음 | 있음 | ①: 머리 질문 "attention 하나를 head 여러 개로 나누면 토큰마다 무엇이 남나?"(방법 질문, 왜 head를 나누는지 없음). ④: 수치 없음. ⑤: 장 8 제목 "decode 한 스텝마다 새 query가 모든 head의 누적 K/V를 다시 읽습니다", 각주 "읽는 원소 16t" | (출발점) |
| MQA (2019) | 9·10 | 부분 | 없음 | 부분 | 해설에만 | ①: 유도 4행 "메모리 접근/연산 = Θ(n/d + 1/b)"가 식으로만 있음(batch로 못 줄이는 n/d 항이라는 문장 없음). ②: 제목은 방법("head 첨자를 지워 한 벌을 공유"). ④: 장 10 표 "TPUv2 greedy decode 46 → 3.8 μs"(batch 1024·길이 128 조건 없음, 품질 통제 비교 Table 1·3 미사용). ⑤: cue "남은 문제: 품질과 학습 안정성" | MHA → MQA: PASS(장 8의 ⑤ "모든 head의 K/V를 다시 읽음" → 장 9 "head 첨자를 지움") |
| GQA (2023) | 11·12 | 없음 | 부분 | 없음 | 없음 | ①: 머리 질문 "MHA와 MQA 사이를 어떻게 잇나?"(MQA의 품질 손실이 화면에 없음). ②: 유도 4행 mean-pool + α = 0.05(왜 보존되는지 문장 없음). ④: 장 12는 Llama-3-70B 구성으로 계산한 토큰당 바이트뿐(원문 T5-XXL Table 1 미사용). cue는 TP 배치 | MQA → GQA: FAIL(MQA ⑤가 해설에만 있고 GQA ①도 없음) |
| MLA (DeepSeek-V2, 2024) | 13~16 | 부분 | 있음 | 해설에만 | 없음 | ①: 머리 질문 "head를 줄이지 않고 저장량을 줄이려면?"(head를 줄이면 무엇을 잃는지 수치 없음, Table 8 미사용). ②: 장 14 제목 "복원 행렬을 query와 출력 쪽에 흡수하면 decode는 c_j를 바로 읽는 MQA 꼴", 장 15 RoPE 분리. ④: 장 16은 계산한 cache 막대(1/57, GQA 2.25그룹)만, 품질은 cue "같은 설정에서 MLA가 MHA보다 강하다"(수치·조건 없음, Table 9 미사용) | MHA → MLA: FAIL(실제 출처는 GQA·MQA의 품질 손실인데 화면에 없음) |
| Gemma 4 K=V (2026) | 17·18 | 없음 | 없음 | 부분 | 해설에만 | ①: 머리 질문 "K와 V가 같은 투영에서 나오면 무엇을 한 번만 저장하나?"(방법 질문). ④: 장 18 제목 "global KV를 최대 37.5%"(K=V 단독 효과로 표기, 품질 근거·"통제 비교 없음" 표기 없음). ⑤: cue "공개 서빙 엔진은 K와 V를 따로 1,024값씩 저장", 장 34 카드 | MLA → K=V: FAIL(점선. 보고서는 MLA가 아니라 Kayyam 2026을 인용) |
| CLA (2024) | 19·20 | 없음 | 없음 | 있음 | 있음 | ①: 머리 질문 "head 축과 별개로 layer 축에서 무엇을 공유하나?"(MQA가 head 축을 1까지 줄였다는 막힌 지점 없음). ②: 인접 layer KV가 왜 쓸 만한지 없음. ④: 장 20 표 "1B SlimPajama, 같은 5,120 B/토큰에서 H64-MQA 13.81 대 H128-MQA-CLA2 13.60". ⑤: 비용 카드 "MQA 대비 용량 1/2, 읽기는 layer마다", cue "CLA3·CLA4는 CLA2보다 나쁨" | MHA → CLA: FAIL(출처는 MQA. 원문 권고도 MQA-CLA2) |
| YOCO (2024) | 21·22 | 없음 | 부분 | 없음 | 없음 | ①: 머리 질문 "layer마다 쌓이던 N개 KV를 어떻게 한 벌로 줄이나?"(원문 §1의 86 GB·prefill 380 s 없음). ②: 장 22 제목 "prefill이 아래 단에서 끝나 prompt가 위 단을 건너뜁니다"(결과는 있으나 왜 되는지 없음). ④: 장 22 표는 복잡도 O(LND) → O((N+L)D)뿐, cue "21배"는 예시 계산(원문 측정 Fig. 6·8·9 미사용) | MHA → YOCO: FAIL(긴 문맥 메모리·prefill이라는 출처 없음) |
| DeepSeek-V4 CSA/HCA (2026) | 23·24 | 없음 | 없음 | 부분 | 없음 | ①: 머리 질문 "시퀀스 축에서 엔트리 수를 어떻게 줄이나?"(1M 문맥 목표와 V3.2의 KV가 그대로라는 점 없음). ④: 장 24 표 "1M에서 V3.2 대비 10%(Pro)·7%(Flash), GQA-8 대비 약 2%"(Figure 1 headline, "통제 비교 없음" 표기 없음) | MHA → V4: FAIL(출처는 V3.2 DSA와 1M 문맥 목표. 02 deck 갈래인데 밝히지 않음) |
| IndexCache (2026) | 25·26 | 부분 | 있음 | 부분 | 있음 | ①: 머리 질문 "DSA에서 layer마다 반복되는 계산은 무엇인가?" + 1행 "layer마다 O(N²)"(prefill 비중 같은 상황 없음). ②: 2행 "인접 layer top-k 겹침 70–100%". ④: 장 26 표 "30B DSA, 200K, prefill 19.5 → 10.7 s, decode 58 → 86 tok/s"(H100·SGLang 조건 없음, 품질 통제 비교 Table 2 미사용). ⑤: 장 26 제목 "KV는 그대로 두고", 막대 "KV 저장 그대로" | 들어오는 화살표 없음(출처 DSA는 02 deck 갈래인데 화면에 밝히지 않음) |
| DeepSeek-V4.1-Flash (2026) | 27~30 | 부분 | 있음 | 부분 | 부분 | ①: 머리 질문 "한 축만 줄이면 절감 폭이 왜 그 축에 갇히나?"(②에 가까움. runtime·persistent KV 병목과 선행 연구가 한 축만 줄였다는 원문 진단 없음). ②: 유도 "KV = 엔트리 바이트 × 엔트리 수 × KV layer 수", "½·½·½ = ⅛". ④: 장 30 "토큰당 global KV 3,514 → 890 B"(Figure 1b headline, "통제 비교 없음" 표기 없음). ⑤: 장 34 카드 "V4.1-Flash 저자도 Reuse와 SWA 재계산이 시험하지 않은 조건에서 성능을 깎을 수 있다"(V4.1 장이 아닌 정리 장에만) | YOCO → V4.1: FAIL(약함. 장 28 식 카드가 "YOCO: 같은 한 벌 / CED: layer마다 다른 KV"를 대비하지만 YOCO의 한계로 서술하지 않음). V4 → V4.1: FAIL(V4의 ⑤가 없음). IndexCache → V4.1: PASS(약함. 장 26 "KV는 그대로" → 장 29 "KV 공유와 index 재사용을 떼어") |

집계는 다음과 같습니다(10편).

| 박자 | 있음 | 부분 | 해설에만 | 없음 |
|---|---|---|---|---|
| ① | 0 | 4 | 0 | 6 |
| ② | 3 | 2 | 0 | 5 |
| ④ | 1 | 5 | 1 | 3 |
| ⑤ | 3 | 1 | 2 | 4 |

화살표는 10개 중 PASS 2개(MHA → MQA, IndexCache → V4.1-Flash)입니다. IndexCache 노드에는 들어오는 화살표가 없고, V3.2 DSA라는 출처가 계보도에 없습니다.

## 2. 서사 표

칸마다 원문 근거 위치를 답니다. ④는 통제 비교를 먼저 적고, 없으면 "통제 비교 없음"과 headline을 조건과 함께 적습니다. "미확인"은 원문에서 확인하지 못한 항목입니다. 노트 근거는 노트의 절 이름을 적고, 노트가 원 논문의 표 번호를 밝힌 경우 함께 적었습니다.

### MHA (Vaswani 2017, arXiv:1706.03762)

이 deck에서 MHA는 출발점입니다. 원 논문의 ①②④는 번역 품질과 병렬화에 관한 것이고, 이 계보가 이어받는 것은 ⑤입니다.

| 박자 | 내용 | 근거 |
|---|---|---|
| ① | RNN은 위치마다 순차 계산이라 학습 병렬화가 막히고, attention 하나로는 모든 관계를 한 분포로 평균해 위치별 정보가 뭉개집니다 | [AIAYN] "1. Contribution", "2.3", 원문 §1·§3.2.2 |
| ② | Q·K·V를 head h개의 작은 부분공간으로 투영하면 head마다 다른 관계를 보면서도 계산량은 head 하나와 비슷합니다 | [AIAYN] "2.3"(h = 8, d_k = 64) |
| ③ | head마다 W^K_i, W^V_i, 토큰당 layer당 2·n_h·d_h 원소 저장 | 장 7 |
| ④ | 통제 비교: base(65M), EN-DE newstest2013 dev에서 head 수만 바꾸면 single head가 최고 설정보다 BLEU 0.9 낮고, h = 32(d_k = 16)로 너무 쪼개도 떨어집니다 | [AIAYN] "3.3 Table 3" 행 (A) |
| ⑤ | 생성 때는 매 스텝 모든 layer·모든 head의 누적 K/V를 다시 읽어야 하고, 이 재로드가 decode 시간을 정합니다 | [MQA] "1. Contribution" 첫 문단, "2.2" |

### MQA (Shazeer 2019, arXiv:1911.02150)

| 박자 | 내용 | 근거 |
|---|---|---|
| ① | incremental decoding의 메모리 접근/연산 비는 Θ(n/d + 1/b)이고, batch를 키우면 가중치 항 1/b는 줄지만 K/V 재로드에서 오는 n/d 항은 남습니다 | [MQA] "1. Contribution" 셋째 문단, "2.2" |
| ② | query head는 그대로 두고 K/V만 한 벌로 공유하면 head마다 다른 질문을 던지는 구조는 남고, 다시 읽는 바이트만 h배 줄어듭니다 | [MQA] "2.1 Core Intuition" |
| ③ | einsum bhmk → bmk, cache 2·d_h | 장 9 |
| ④ | 통제 비교: WMT14 EN-DE에서 총 파라미터를 211M으로 맞추면(FFN으로 보정) MQA dev BLEU 26.5, MHA 26.7이고, 같은 cache 절감을 head 수나 d_k 축소로 얻으면 25.8~26.2입니다. Billion Word LM 192M에서도 dev PPL MQA 30.2, MHA 29.9, 축소 대안 30.9~31.2입니다. 속도는 TPUv2 8코어, batch 1024, 길이 128에서 decoder greedy가 토큰당 46 → 3.8 μs입니다 | [MQA] "3.1 Table 1", "3.3 Table 3", "3.2 Table 2" |
| ⑤ | 모든 head가 같은 K/V를 봐서 품질이 조금 떨어지고, 200M 규모·길이 128에서만 검증했으며, 모든 head 공유와 MHA 사이의 부분 공유는 탐색하지 않았습니다. KV head 수는 1에서 더 줄일 수 없습니다(식의 귀결이며 CLA ①의 출발점) | [MQA] "Limitations" 1·2·6, GQA 원문 §1, [CLA] "1. Contribution" 첫 문단 |

### GQA (Ainslie 2023, arXiv:2305.13245)

| 박자 | 내용 | 근거 |
|---|---|---|
| ① | MQA는 품질 저하와 학습 불안정을 낳고, 품질용과 추론용 모델을 따로 학습하기도 어렵습니다. head가 많은 큰 모델일수록 MQA로 한 번에 줄이는 것이 지나치게 공격적입니다 | [GQA] "1. Contribution" 첫 문단·셋째 문단, "Strengths" 5(부록의 scratch MQA loss spike) |
| ② | MHA checkpoint의 K/V head를 평균 풀링하면 원래 head 정보를 가장 많이 남긴 채 구조를 바꿀 수 있고, 원래 사전학습의 5%만 더 학습하면 적응합니다. 그룹 G개를 남기면 MQA 속도는 대부분 유지하면서 품질을 되찾습니다 | [GQA] "2.1 Core Intuition" |
| ③ | g(i) = ⌈iG/n_h⌉, mean-pool, α = 0.05 uptraining | 장 11 |
| ④ | 통제 비교: T5-XXL에서 같은 5% uptraining 후 평균 점수/샘플당 시간이 MHA-XXL 47.2/1.51 s, MQA-XXL 46.6/0.24 s, GQA-8-XXL 47.1/0.28 s입니다(TPUv4). 변환 초기화 ablation(T5-Large)에서 평균 풀링 > 첫 head 선택 > random 순입니다 | [GQA] "3.1 Table 1", "3.3 Figure 4" |
| ⑤ | encoder-decoder T5에서만 검증했고 scratch 학습과 비교하지 않았습니다. 계보 안에서는 head를 묶는 한 품질 대가가 남습니다(DeepSeek-V2의 7B dense 1.33T 토큰 비교에서 MMLU MHA 45.2, GQA-8 41.2, MQA 37.9) | [GQA] "Limitations" 1·2, [V2] "3.10 Table 8"(원문 App. D.1) |

### MLA (DeepSeek-V2, 2024, arXiv:2405.04434)

| 박자 | 내용 | 근거 |
|---|---|---|
| ① | GQA·MQA는 KV를 줄이지만 같은 7B dense·1.33T 토큰에서 MHA보다 품질이 분명히 낮습니다(MMLU 45.2 → 41.2 → 37.9). MHA는 긴 문맥·큰 batch에서 cache가 먼저 메모리 한계에 닿습니다 | [V2] "1. Contribution" 첫 문단, "3.10 Table 8"(원문 App. D.1) |
| ② | head마다 저장하던 K/V는 낮은 차원 부분공간에서 재구성할 수 있으므로 latent 하나만 저장하고, 복원 행렬은 query·출력 쪽으로 흡수해 decode 때 추가 복원 없이 읽습니다. RoPE 회전이 흡수를 막으므로 위치 성분만 작은 공유 key로 떼어 냅니다 | [V2] "2.1 Core Intuition" 첫·둘째 문단 |
| ③ | c_KV(512) + k^R(64) = 576, 행렬 흡수, decoupled RoPE | 장 13~15 |
| ④ | 통제 비교: attention만 MHA와 MLA로 바꾼 MoE 두 규모입니다. Small MoE(16B, 1.33T 토큰)는 KV 110.6K → 15.6K 원소에서 MMLU 48.7 → 50.0, Large MoE(250B, 420B 토큰)는 860.2K → 34.6K에서 MMLU 57.5 → 59.0, BBH 46.6 → 50.7입니다 | [V2] "3.11 Table 9"(원문 App. D.2) |
| ⑤ | 저랭크 latent가 어떤 head·layer·task에서 손실을 내는지 진단하지 않았습니다. cache 식에서는 엔트리 크기 한 축만 줄였고, 모든 layer가 모든 토큰의 576원소를 그대로 저장합니다(V4.1-Flash 보고서가 MLA를 "엔트리 크기 축만 건드린 선행 연구"로 분류) | [V2] "Limitations" 2, [V41] "1. Contribution" 둘째 문단 |

### Gemma 4 K=V (Gemma Team 2026, arXiv:2607.02770 v2)

| 박자 | 내용 | 근거 |
|---|---|---|
| ① | 문맥이 길어지면 KV cache 메모리가 폭발합니다. 막힌 지점을 보이는 수치는 없습니다 | 원문 §1 "Extended contexts lead to a memory explosion in the KV cache" |
| ② | 보고서는 왜 value를 key로 대신해도 되는지 설명하지 않고 Kayyam et al. 2026 "Do Transformers Need Three Projections?"(arXiv:2606.04032, ICML 2026)를 인용합니다. 그 초록: key와 value가 비슷한 표현 공간을 차지하고 attention이 저랭크로 동작해 Q만 따로 둔 Q≠K=V가 품질을 지키며, 300M·10B 토큰에서 KV 50% 감소에 perplexity +3.1%입니다(2026-12-22 초록 확인, 본문 표는 요약으로만 봄) | 원문 §1, arXiv:2606.04032 초록 |
| ③ | global layer에서 "values = keys"(E2B·E4B 제외), global layer p-RoPE p = 0.25, local:global 5:1(E2B 4:1). V = RMSNorm(K)인지, W^V를 없앴는지는 보고서에 없습니다 | 원문 §2 "Long-context efficiency" |
| ④ | 통제 비교 없음. K=V만 떼어 품질이나 메모리를 비교한 실험이 없습니다. headline: 31B가 RULER 128K에서 96.4(Gemma 3 27B 66.0), LOFT 128K에서 79.5(8.6)입니다(thinking 없음). 32K 문맥 int8 KV 추가분은 31B에서 +1.10 GB입니다. "global KV 최대 37.5%"는 §1이 KV 공유·K=V를 포함한 기법 조합에, §2가 p-RoPE 문장 뒤에 적어 K=V 단독 절감이 아닙니다 | 원문 Table 9, Table 3(§2.3), §1, §2. [G4] "3.6 Table 9" |
| ⑤ | 보고서에 한계 서술이 없습니다. 서빙 쪽 후속 연구는 공개 서빙 엔진이 이 layer에서도 K와 V를 따로 저장해 절감이 실현되지 않는다고 보고합니다(arXiv:2611.23035, 이번에 원문은 열지 않았고 deck 각주와 조사 파일 기준) | [G4] "Limitations" 1, [R] 3절 12행·4절 |

### CLA (Brandon 2024, arXiv:2405.12981)

| 박자 | 내용 | 근거 |
|---|---|---|
| ① | MQA는 head 축을 이미 1까지 줄였고, 같은 cache 예산을 더 줄이려 head 차원을 낮추면 perplexity가 빠르게 오릅니다(1B에서 H128-MQA 13.54 → H64 13.81 → H32 14.37) | [CLA] "1. Contribution" 첫 문단, "3.1 Table 1" 기준선 행 |
| ② | 인접 layer의 표현은 residual stream을 따라 조금씩 변하므로 앞 layer의 K/V가 다음 layer query에도 쓸 만하고, query·FFN은 layer마다 달라 계산이 같아지지 않습니다. 이 문장은 노트의 해석이며 원문의 해당 문장 위치는 미확인입니다 | [CLA] "2.1 Core Intuition" 둘째·셋째 문단 |
| ③ | producer layer p(l), L → L/c, MQA-CLA2 | 장 19 |
| ④ | 통제 비교: 1B, SlimPajama 30B 토큰, 같은 5,120 B/토큰에서 H128-MQA-CLA2 13.60 대 H64-MQA 13.81입니다. learning rate를 모델별로 튜닝한 뒤에도 12.43 대 12.74이고, cache가 두 배인 H128-MQA(12.39)와 0.04 차이입니다 | [CLA] "3.1 Table 1", "3.3 Table 3" |
| ⑤ | 저장만 줄고 layer마다 같은 KV를 다시 읽으므로 decode 읽기는 그대로입니다. serving 측정이 없고 3B·길이 2048까지만 검증했으며, CLA3·CLA4는 CLA2보다 나쁩니다 | [CLA] TL;DR 넷째 줄, "Limitations" 1·2·4, "3.1 Table 1" |

### YOCO (Sun 2024, arXiv:2405.05254 v2)

| 박자 | 내용 | 근거 |
|---|---|---|
| ① | 서빙 토큰이 늘면 KV cache가 GPU 메모리를 채웁니다. 65B·GQA·8-bit KV에서 512K 토큰이 약 86 GB로 H100 한 장을 넘고, 7B를 H100 네 장에 올려도 prefill이 450K에서 약 110 s, 1M에서 380 s 걸립니다 | 원문 §1 |
| ② | 아래 절반(self-decoder)이 고정 크기 cache(SWA 또는 gated retention)로 global KV 한 벌을 만들면 위 절반(cross-decoder) L/2층이 그것을 모두 재사용하고, 밖에서 보면 decoder-only처럼 동작하므로 prefill은 cross-decoder 앞에서 멈출 수 있습니다 | 원문 §1, §2.2(식 2·3), §2.3, Figure 2 |
| ③ | self-decoder + cross-decoder, 메모리 O(LND) → O((N+L)D), prefill O(LN²D) → O(LND) | 장 21·22, 원문 Table 2 |
| ④ | 통제 비교: 같은 데이터·설정에서 160M~13B를 10B 토큰 학습하면 YOCO_gRet이 Transformer와 YOCO_SWA보다 validation loss가 낮습니다(수치는 그림에만). 160M에서 PPL은 Transformer 3.564, YOCO_SWA 3.553, YOCO_gRet 3.530입니다. 효율은 3B, H100-80GB, GQA·Flash-Decoding을 쓴 Transformer 대비 1M 문맥 메모리 9.4배 적음(YOCO 12.4 GB), prefill 1M에서 71.8배, 512K throughput 9.6배입니다 | 원문 §4.2 Figure 3, App. G.1 Table 9, §4.4 Figure 6·8·9 |
| ⑤ | 한계 절이 없습니다. 위 단 모든 layer가 같은 KV 한 벌을 읽고(V4.1-Flash CED가 layer별 투영으로 바꾼 지점), 128K 8-needle에서 0.56으로 needle이 많을 때 약합니다 | 원문 §5(future work만), Table 5, [V41] "1. Contribution" 넷째 문단 |

### DeepSeek-V4 CSA/HCA (DeepSeek-AI 2026, arXiv:2606.19348)

| 박자 | 내용 | 근거 |
|---|---|---|
| ① | reasoning·장기 agent 시대에 attention의 O(n²) 비용이 1M 문맥의 실사용과 test-time scaling을 막습니다. V3.2의 DSA는 선택만 하고 KV는 압축하지 않아 긴 시퀀스에서 KV 메모리가 여전히 지배한다는 진단은 노트의 서술이며 원문 위치는 미확인입니다. deck은 이 진단 대신 V3.2도 토큰마다 엔트리 하나를 저장한다는 사실(토큰당 global KV 48,068 B)을 씁니다 | [V4] "1. Contribution" 첫 문단, "2.1 Core Intuition" 첫 문단, [V41] "3.1 Figure 1" |
| ② | m개 토큰의 KV를 학습된 가중합으로 한 엔트리로 묶으면 KV 길이가 1/m이 되고, 세밀한 지역 정보는 CSA + SWA가, 전역 요약은 훨씬 강하게 압축한 HCA가 맡도록 층을 교대합니다 | [V4] "2.1 Core Intuition", "2.3.2", "2.3.3" |
| ③ | CSA m = 4 + top-k, HCA m' = 128, SWA 128 | 장 23 |
| ④ | 통제 비교 없음(CSA + HCA 대 단독, MLA 대비 비교가 없음). headline: 1M 문맥에서 V3.2 대비 single-token FLOPs 27%, KV cache 10%(Pro)이고 BF16 GQA-8 대비 약 2%입니다. Flash의 7%는 조사 파일 기준입니다 | [V4] "Limitations" 1, "1. Contribution" 둘째 문단(원문 Figure 1), [R] 3절 11행 |
| ⑤ | MRCR 8-needle이 512K에서 0.66, 1M에서 0.59로 떨어집니다(Pro-Max). 압축 엔트리를 layer마다 따로 저장하고, 문맥이 길면 전역 분기가 runtime KV를 지배합니다(V4.1-Flash 보고서의 재해석) | [V4] "3.5 Figure 9", "Limitations" 3, [V41] "2.1 Core Intuition" 둘째 문단 |

### IndexCache (2026, arXiv:2603.12201 v1)

| 박자 | 내용 | 근거 |
|---|---|---|
| ① | DSA의 lightning indexer는 O(L²)이고 모든 layer에서 따로 돌아 N layer면 O(NL²)가 되며, 30B DSA 프로파일에서 문맥이 길수록 prefill의 indexer 비중이 급히 커집니다. 비중 수치는 원문에 없습니다(미확인) | 원문 Abstract, §1, §2.1 |
| ② | 인접 layer가 고르는 top-k 토큰이 70~100% 겹치므로 일부 layer의 index를 다른 layer가 재사용해도 됩니다(47층 30B DSA, 200K 토큰 768개 샘플 평균) | 원문 §1, App. A Figure 4 |
| ③ | F layer만 indexer 유지, S layer는 가장 가까운 앞 F의 index 재사용. 배치는 calibration loss로 greedy 탐색(training-free)하거나, 유지한 indexer를 담당 layer 전체의 attention으로 증류(training-aware). 균일 F-S-S-S는 비교 기준이고 탐색한 1/4 배치는 불규칙합니다 | 원문 §3.1.1·§3.1.2(Algorithm 1)·§3.2, App. B |
| ④ | 통제 비교: GLM-4.7-Flash(30B-A3B)를 DSA로 만든 모델에서 training-free로 indexer 1/4만 남기면 Long 평균이 균일 배치 43.0, 탐색 배치 49.9(원 DSA 50.2), 추론 평균 73.8, 74.9(74.6)입니다. 속도는 H100 노드·SGLang, 200K, 1/4에서 prefill 19.5 → 10.7 s(1.82배), 단일 요청 decode 58 → 86 tok/s입니다 | 원문 Table 2(§4), Table 1·Figure 3(§4.2) |
| ⑤ | KV 저장량은 줄지 않고 indexer 계산만 줄입니다. 1/8로 줄이면 긴 문맥 하락이 무시할 수 없고, GLM-5 결과는 예비 결과입니다 | 원문 §3, §4.3, §4.5, [V41] "1. Contribution" 둘째 문단 |

### DeepSeek-V4.1-Flash (DeepSeek-AI 2026, arXiv:2609.19969)

| 박자 | 내용 | 근거 |
|---|---|---|
| ① | 장기 agent는 매 턴 누적 입력을 다시 읽습니다. sparse attention이 prefill 연산을 상당 부분 줄인 뒤에는 HBM의 runtime KV(동시 요청 수 제한)와 prefix 재사용용 persistent KV(저장·전송)가 남은 병목입니다. 선행 연구는 한 축만 줄였습니다. IndexCache는 main KV를 그대로 두고, YOIO는 전역 공유가 성능을 묶고, HySparse는 full layer를 남깁니다 | [V41] "1. Contribution" 첫·둘째 문단 |
| ② | 요청당 cache는 엔트리 바이트 × 엔트리 수 × KV를 가진 layer 수의 곱이므로 셋을 절반씩 줄이면 1/8이 되어 한 축을 극단까지 미는 것보다 유리합니다. CSA2의 Reindex는 cache는 공유하되 선택은 layer마다 다시 해 공유로 잃는 표현력을 되찾습니다 | [V41] "2.1 Core Intuition" 첫 문단, "1. Contribution" 셋째 문단 |
| ③ | CED(H_{L/2}에서 layer별 KV 투영), CSA2 Full/Reindex/Reuse, FP4 main KV, SWA bounded replay | 장 27~29 |
| ④ | 통제 비교 없음(다섯 설계 요소 어느 것도 따로 측정하지 않음). headline: 토큰당 global KV가 V4-Flash 3,514 B → 890 B(3.9배), runtime KV 1/4, persistent KV 1/8입니다. base 비교는 활성·백본 크기가 달라 통제 비교가 아닙니다(MMLU-Pro 74.1 대 V4-Flash-Base 68.3, LongBench-V2 45.2 대 V4-Pro-Base 51.5) | [V41] "Limitations" 1, "3.1 Figure 1", "3.3 Table 1" |
| ⑤ | Reuse와 SWA bounded replay는 같은 상태를 복원하지 않는 근사이며 저자가 시험하지 않은 경계 조건에서 성능 저하가 남을 수 있다고 적었습니다. 장문 평가가 LongBench-V2 하나이고, 모드 배정이 학습 때 고정됩니다. 저장한 엔트리 중 무엇을 읽을지는 Sparse Attention 계보가 잇습니다 | [V41] TL;DR 넷째 줄, "Limitations" 2·3·5 |

## 3. 통념을 뒤집은 논문

| 순위 | 논문 | 통념 → 이 논문 | 단독 장 판단 |
|---|---|---|---|
| 1 | MLA | 통념: KV를 줄이려면 품질을 내준다(MQA·GQA는 MHA보다 낮음) → 이 논문: 같은 MoE에서 attention만 바꾸면 KV를 4~14%로 줄이고도 MHA보다 점수가 높다(Small MoE의 C-Eval 51.6 → 50.9만 예외) | 단독 장 1장. 원문이 전제를 Table 8(7B dense, MHA 45.2 > GQA 41.2 > MQA 37.9)로 직접 세우고 Table 9로 뒤집습니다. "통념"이라는 단어를 쓰지는 않으므로 제목의 통념은 Table 8의 결과로 밝힙니다. 현재 deck은 이 반례를 장 16 cue 한 줄에만 둡니다 |
| 2 | CLA | 통념: cache 예산을 줄이려면 head 수나 head 차원을 줄인다 → 이 논문: 같은 바이트에서는 head 차원을 지키고 layer 둘이 KV를 공유하는 편이 perplexity가 낮다 | 단독 장 불필요. 원문은 이를 통념으로 명시하지 않고 Pareto 비교(Table 1, Figure 3)로 보입니다. 장 20 제목이 이미 반례를 담고 있어, 제목에 비교 대상("head 차원을 줄인 MQA")만 밝히면 충분합니다 |
| 참고 | IndexCache | "layer마다 자기 indexer가 필요하다" → 3/4을 없애도 탐색 배치면 품질 유지 | 원문이 이 믿음을 명시하지 않습니다(§1의 질문 "can we remove the majority of indexers"뿐). 원문이 명시해 뒤집는 것은 "인접 겹침 같은 국소 지표로 공유 배치를 고르면 된다"이며(App. A, App. C Table 5), 이는 ④에 넣으면 충분합니다 |

## 4. 장 구성 변경안

추천은 B안(36장)입니다. A안은 최소 변경 baseline입니다.

- A안(35장, 장 수 유지): 각 논문의 유도 장 머리 질문을 ① 문장(막힌 지점과 수치)으로 바꾸고 ②를 한 줄 더합니다. 마지막 장의 표·카드를 원문 통제 비교로 바꾸고 ⑤ 카드를 답니다. MLA 통념은 장 16 제목과 막대 그림을 Table 9로 바꿔 처리합니다. 장 16의 cache 막대(1/57, GQA 2.25그룹)는 goal 2의 근거라 지우면 안 되므로, 한 장에 막대·Table 8·Table 9를 모두 넣어야 해 밀도가 높아집니다.
- B안(36장): A안에 MLA 통념 단독 장 1장을 더합니다. 장 16은 cache 막대를 유지하고, 새 장이 Table 8(head를 묶으면 품질 하락)과 Table 9(MLA는 KV를 줄이고도 MHA보다 높음)를 나란히 보입니다.

| 묶음 | 현재 | B안 | 바꿀 점 |
|---|---|---|---|
| 표지·결론·동기·계보도·통일 표기 | 6 | 6 | 계보도 화살표를 출처대로 고치고 앞 논문의 ⑤를 라벨로 붙입니다. MHA → CLA를 MQA → CLA("head 축은 1이 바닥"), MHA → MLA를 GQA → MLA("head를 묶으면 품질 하락"), MLA → K=V 점선을 외부 출처 표기(Kayyam 2026)로 바꿉니다. MHA → YOCO에 "긴 문맥 메모리·prefill", V4와 IndexCache에는 02 deck 갈래인 "V3.2 DSA" 출처 노드를 답니다. YOCO → V4.1("위 단 전체가 같은 한 벌"), V4 → V4.1("압축 엔트리를 layer마다 저장"), IndexCache → V4.1("KV 저장은 그대로") 라벨을 더합니다 |
| MHA | 2 | 2 | 장 7에 ①②(평균화 문제, 부분공간 분할), 장 8에 Table 3 (A)와 ⑤ 유지 |
| MQA | 2 | 2 | 장 9에 ① n/d 항, 장 10에 Table 1·3 품질 통제 비교와 TPUv2·batch 1024·길이 128 조건, ⑤를 cue에서 화면으로 |
| GQA | 2 | 2 | 장 11에 ① MQA의 품질 저하·불안정, 장 12를 T5-XXL Table 1(MHA·MQA·GQA-8)로 바꾸고 Llama-3-70B 계산은 각주로 |
| MLA | 4 | 5 | 장 13에 ① Table 8 수치, 새 통념 장(Table 8 → Table 9), 장 16에 ⑤ |
| Gemma 4 K=V | 2 | 2 | ①은 보고서 §1 한 줄, ②는 "보고서는 이유를 설명하지 않고 Kayyam 2026을 인용"이라고 밝힘, ④는 "통제 비교 없음"과 37.5%의 귀속 정정(5절), ⑤를 cue에서 화면으로 |
| CLA | 2 | 2 | 장 19에 ① head 차원 축소의 perplexity 상승, 장 20에 Table 3(튜닝 후) 한 줄 |
| YOCO | 2 | 2 | 장 21에 ① 86 GB·380 s, 장 22 복잡도 표를 §4.4 측정(9.4배, 71.8배)과 Table 9 PPL로 |
| DeepSeek-V4 CSA/HCA | 2 | 2 | 장 23에 ① 1M 문맥 목표와 V3.2 출처, 장 24에 "통제 비교 없음"과 ⑤(MRCR 하락) |
| IndexCache | 2 | 2 | 장 25·26의 F-S-S-S를 탐색 배치로 정정하고 Table 2(균일 43.0 대 탐색 49.9)를 ④로, 속도 표에 H100·SGLang 조건 |
| DeepSeek-V4.1-Flash | 4 | 4 | 장 27 머리 질문을 ①(runtime·persistent KV, 선행 연구는 한 축만)로, 장 30에 "통제 비교 없음"과 ⑤(근사의 한계)를 장 34에서 옮겨 옴 |
| 정리(요약표·비용·채택·한계) | 4 | 4 | 요약표와 비용표의 Gemma 4 "37.5%" 표기 정정 |
| 마무리 | 1 | 1 | 유지 |
| 합계 | 35 | 36 | +1 |

## 5. 원문 대조로 찾은 화면 정정 후보

| 위치 | 현재 화면 | 원문 | 정정 방향 |
|---|---|---|---|
| 장 17·18, 장 31 요약표, 장 32 비용표, 장 18 비용 카드 | "K = V는 global layer에만 적용되어 global KV를 최대 37.5% 줄입니다", 유도 4행 "640 = (1 − 0.375) × 1024" | §1은 37.5%를 KV 공유·K=V 등 기법 조합의 결과로 적고, §2는 p-RoPE 문장 뒤에 적습니다. K=V 단독 수치는 없고 무엇 대비인지도 밝히지 않습니다 | "K=V·p-RoPE·KV 공유를 합쳐 최대 37.5%(보고서)"로 귀속을 고치고, 640/1024 분해는 2611.23035의 행 크기에서 거꾸로 맞춘 계산임을 각주에 유지합니다 |
| 장 17 유도 2행 | v_j = RMSNorm(W^K h_j), "W^V를 없애고" | 보고서는 "values = keys"만 적고 RMSNorm 여부와 W^V 제거를 밝히지 않습니다 | 이 식의 출처를 각주에 밝히거나(2611.23035 또는 공개 구현이라면 그 출처), 확인 전까지 "values = keys"로 둡니다. 2611.23035는 이번에 열지 않았습니다 |
| 장 25 그림 단계 2, 장 26 "F-S-S-S 배치" | 균일 F-S-S-S를 IndexCache의 배치로 보임 | 균일 F-S-S-S는 §3.1.1이 "suboptimal"이라 부른 비교 기준이고, training-free에서 Long 평균 43.0으로 탐색 배치 49.9보다 낮습니다. 방법은 greedy 탐색(불규칙 배치) 또는 training-aware 증류입니다 | 그림을 "탐색한 배치(불규칙)"로 바꾸고 균일 배치는 비교 대상으로 둡니다. 장 34의 "균일 1/4 배치는 긴 문맥 품질이 떨어집니다"와도 맞춥니다 |
| 장 26 속도 표 | "30B DSA, 200K 토큰" | 모델은 GLM-4.7-Flash(30B-A3B)를 DSA로 만든 것, H100 노드·SGLang(dp_attention 8)입니다 | 표 머리나 각주에 모델과 하드웨어를 더합니다 |
| 장 26 cue | "GLM-5.2 IndexShare는 4층마다 indexer를 한 번 돌려 1M에서 약 2.9배" | IndexCache 원문에는 GLM-5.2·IndexShare가 없습니다(GLM-5 예비 결과만) | 출처(NVIDIA model card, [R] 3절 13행)를 붙입니다 |
| 장 5 계보도 | MLA → Gemma 4 K=V 점선 | 보고서 §1은 K=V의 출처로 Kayyam et al. 2026(arXiv:2606.04032)을 인용합니다 | 점선을 지우거나 외부 출처 노드로 바꿉니다 |
| 장 5 계보도 | MHA → CLA | CLA는 MQA 위에서 출발하고 권고 구성도 MQA-CLA2입니다(Table 1) | MQA → CLA로 옮깁니다 |
| 장 10 | "decode 시간을 12배 줄였습니다" | Table 2는 TPUv2 8코어, batch 1024, 원·목표 길이 128, 길이 128로 padding한 조건입니다 | 각주에 batch·길이 조건을 더합니다 |

## 6. 반영 결과 (2026-12-22)

B안대로 36장이 됐습니다. 논문별 장 번호(`render/dark-NN.png`)는 다음과 같습니다.

| 논문 | 장 | ①② 위치 | ④⑤ 위치 |
|---|---|---|---|
| MHA | 7·8 | 장 7 아래 띠 | 장 8 아래 띠 |
| MQA | 9·10 | 장 9 아래 띠 | 장 10 오른쪽 카드 |
| GQA | 11·12 | 장 11 아래 띠 | 장 12 오른쪽 카드 |
| MLA | 13~17 | 장 13(통념 장) 오른쪽 카드 | 장 17 오른쪽 카드 |
| Gemma 4 K=V | 18·19 | 장 18 아래 띠 | 장 19 오른쪽 카드 |
| CLA | 20·21 | 장 20 아래 띠 | 장 21 오른쪽 카드 |
| YOCO | 22·23 | 장 22 아래 띠 | 장 23 오른쪽 카드 |
| DeepSeek-V4 CSA/HCA | 24·25 | 장 24 아래 띠 | 장 25 오른쪽 카드 |
| IndexCache | 26·27 | 장 26 아래 띠 | 장 27 오른쪽 카드 |
| DeepSeek-V4.1-Flash | 28~31 | 장 28 아래 띠 | 장 31 오른쪽 카드 |

- 배치: 유도 장은 오른쪽 미니 그림을 유지해야 해서 ①②를 오른쪽 카드가 아니라 무대 아래 띠에 두고, 식 줄 높이와 미니 그림 배율을 줄였습니다. 마지막 장은 10-speculative-decoding과 같은 오른쪽 카드에 ④⑤를 둡니다.
- MLA 통념 장은 MLA의 첫 장(장 13)입니다. 10-speculative-decoding의 MagicDec·SoloSpec처럼 통념 장이 ①②를 맡고, 유도 세 장과 cache 막대 장(④⑤)이 뒤따릅니다. 화면에 "통념"은 원문의 말이 아니고 Table 8이 세운 전제라고 밝힙니다.
- 계보도: 5절의 화살표 정정을 모두 반영했고, 화살표마다 앞 방법의 ⑤를 라벨로 붙였습니다. Kayyam 2026과 V3.2 DSA는 점선 회색의 "계보 밖 출처" 노드로 두었습니다.
- 5절 정정 후보 8건을 모두 반영했습니다. 장 17의 v_j = RMSNorm(W^K h_j)는 보고서 표기인 v_j = k_j("values = keys")로 바꿨고, 640값 행과 d_h = 512의 출처(arXiv:2611.23035)는 각주에 미확인으로 표시했습니다.
- 반영하며 찾은 추가 정정은 셋입니다. DeepSeek-V2 Table 9의 Small MoE는 C-Eval이 51.6 → 50.9로 낮아 "모든 점수가 높다"가 아니므로 통념 장에 밝혔습니다. DeepSeek-V4 ①의 V3.2 진단(원문 위치 미확인)은 V4.1-Flash Figure 1(b)의 V3.2 토큰당 global KV 48,068 B로 바꿨습니다. DeepSeek-V4-Flash의 "V3.2 대비 7%"는 원문에서 확인하지 못해 제목에서 빼고 표에 미확인으로 남겼습니다.
- 채점에서 Gemma 4 ②가 "미확인"이라 답할 수 없다는 지적을 받아, 보고서가 인용한 Kayyam et al. 2026의 초록을 확인해 ②를 채웠습니다(장 18 아래 띠).
