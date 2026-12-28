# Sparse Attention deck 논문 서사 진단 (2026-12-22)

이 파일은 deck을 고치기 전에 사용자가 확인할 진단표와 서사 표입니다. 기준은 `../PRINCIPLES.md`의 "## 논문 서사" 절이고, 다섯 박자는 ①문제 ②핵심 통찰 ③방법 ④근거 ⑤남은 한계입니다. 2026-12-22 사용자가 B안을 승인해 deck에 반영했고, 반영 기록은 6절에 있습니다.

결론부터 적습니다.

- 핵심 논문 15편 가운데 화면만 읽고 ①②④를 모두 답할 수 있는 논문은 StreamingLLM 1편뿐입니다. ①이 화면에 온전히 있는 논문은 1편, ④가 조건과 함께 있는 논문도 1편입니다. ⑤는 12편이 화면과 해설 어디에도 없습니다.
- 계보도 화살표 16개 중 연결 rubric을 통과하는 화살표는 5개이고, 그중 3개는 약하게 통과합니다. 화살표 세 곳은 원문이 지목한 관계와 다릅니다. Gemma 2는 local-global 교대를 Mistral이 아니라 Longformer에서 가져왔다고 쓰고, NSA·MoBA의 ①은 dense가 아니라 추론 시 sparse(H2O·Quest·MInference)와 고정 패턴(sink·window)을 겨냥합니다. QSA는 MSA가 아니라 DSA와 IndexCache(IndexShare)를 겨냥합니다.
- 단독 장 1순위는 NSA입니다. 원문 §2의 절 제목이 "The Illusion of Efficient Inference", "The Myth of Trainable Sparsity"이고, 같은 27B 모델·데이터에서 NSA가 Full attention보다 LongBench가 높은 통제 비교(0.469 대 0.437)를 냅니다. 2순위 StreamingLLM은 window attention을 "intuitive approach"라 부르고 Longformer에 귀속한 뒤 뒤집으며, 이미 두 장을 받으므로 제목만 통념 형식으로 바꾸면 됩니다.
- 장 구성은 36장에서 40장으로 늘리는 B안을 추천합니다(4절). 화면 정정 후보 16건은 5절에 있습니다. 최소안 A는 37장입니다.

## 0. 표기와 근거 약어

상태 값은 Speculative Decoding deck 진단(`../10-speculative-decoding/narrative.md`)과 같은 넷입니다.

- 있음: 그 논문의 장 화면 본문(그림·카드·각주 포함)에 그 박자가 rubric 조건대로 있습니다.
- 부분: 화면에 있으나 조건이 빠졌습니다. ①은 막힌 지점 대신 방법 질문만 있는 경우, ②는 방법 서술이나 식에 암시만 있는 경우, ④는 headline만 있고 조건이 없거나 통제 비교가 원문에 있는데 쓰지 않은 경우입니다. 문구가 있으나 원문과 어긋나는 칸도 부분으로 둡니다.
- 해설에만 있음: cue(해설)에만 있습니다.
- 없음: 화면과 해설 어디에도 없습니다.

근거 약어(vault 루트 `<vault>/` 기준):

| 약어 | 경로 |
|---|---|
| [LF] | `Architectures/Attention/Long-Context/Longformer.md` |
| [MI] | `Models/Mistral/Mistral-7B.md` |
| [SINK] | `Analysis/Attention-Mechanisms/Attention-Sinks.md` |
| [G2] | `Models/Google/Gemma-2.md` |
| [G3] | `Models/Google/Gemma-3.md` |
| [NSA] | `Architectures/Attention/Sparse-Patterns/NSA.md` |
| [V32X] | `Architectures/Attention/Sparse-Patterns/DeepSeek-V3.2-Exp:-Boosting-Long-Context-Efficiency-with-DeepSeek-Sparse-Attention.md` |
| [V4] | `Models/DeepSeek/DeepSeek-V4.md` |
| [MSA] | `Architectures/Attention/Sparse-Patterns/MiniMax-Sparse-Attention.md` |
| [MSA2] | `Architectures/Attention/Sparse-Patterns/MiniMax-Sparse-Attention-2-Hardware-Efficient-Long-Context-Modeling-at-Frontier-Scale.md` |
| [V41] | `Models/DeepSeek/DeepSeek-V4.1-Flash.md` |
| [SUR] | survey "The Evolution of Attention in LLMs", arXiv:2609.39661 |

15편 모두 arXiv HTML 원문을 직접 읽고 절·표 번호를 적었습니다. vault 노트는 원문과 대조하는 데 썼습니다. DeepSeek-V3.2-Exp 보고서 Table 1만 원문을 받지 못해 [V32X]를 경유했습니다.

## 1. 진단표

장 번호는 `render/dark-NN.png` 순서입니다(36장). "들어오는 화살표"는 계보도(장 5)에서 이 논문으로 들어오는 화살표의 연결 rubric 판정입니다. PASS는 뒤 논문의 ①이 화면에서 앞 논문의 ⑤를 이어받거나 출처를 밝힌 경우입니다. 장 35 "한계" 장의 세 카드(저장·indexer 비용·고정 예산)는 동적 선택 전체에 대한 서술이라 특정 논문의 ⑤로 세지 않았습니다.

| 논문 | 장 | ① | ② | ④ | ⑤ | 현재 화면 문구 요약 | 들어오는 화살표 판정 |
|---|---|---|---|---|---|---|---|
| Sparse Transformer (2019) | 7·8 | 부분 | 부분 | 없음 | 해설에만 있음 | ①: 유도 첫 줄 "S_t = {s ≤ t} ⇒ O(N²)"(dense 비용만, 막힌 상황 수치 없음). ②: 장 8 제목 "두 번의 attention으로 모든 위치를 잇습니다"(연결성만. 학습된 attention이 이미 sparse라는 관찰은 장 4 해설에만). ④: 결과 수치 없음(원문 Table 2 dense 대비 통제 비교 미사용). ⑤: 장 8 해설 "text처럼 주기 구조가 없으면 strided가 약해 fixed를 썼습니다" | dense → ST: PASS(약함. 장 3과 유도 첫 줄이 dense O(N²)를 보임) |
| Longformer (2020) | 9 | 없음 | 부분 | 없음 | 없음 | ①: 유도 질문 "window 하나에 무엇을 더했나?"(방법 질문). ②: 식 괄호 "receptive field ℓ·w", "ℓ·d·w"에 암시. ④·⑤: 없음. 마지막 장(장 10)이 BigBird 전용이라 Longformer는 장이 하나뿐 | ST → LB: FAIL(ST의 ⑤가 해설에만 있고 LB ①이 없음) |
| BigBird (2020) | 9·10 | 없음 | 부분 | 해설에만 있음 | 없음 | ②: 장 10 제목 "random·global 연결이 그래프 거리를 줄여 표현력을 지킵니다"(원문 증명은 global만으로 성립해 귀속이 어긋남, 5절 3번). ④: 해설 "범용 근사기이고 Turing complete임을 증명"(조건 없음, 실험 통제 비교 Table 1 미사용). 그래프 걸음 수는 예시 값 | (Longformer와 한 노드) |
| Mistral 7B SWA (2023) | 11·12 | 없음 | 부분 | 해설에만 있음 | 없음 | ①: 유도 질문 "window를 cache 관리로 어떻게 옮겼나?". ②: 식 "receptive field = L·W = 131,072"(문장 없음). ④: 해설 "16K, W = 4096에서 vanilla attention보다 2배"("통제 비교 없음" 표기 없음). 32K cache 1/8은 계산값 | LB → SWA: FAIL(LB ⑤ 없음, SWA ① 없음) |
| StreamingLLM (2023) | 13·14 | 있음 | 있음 | 있음 | 없음 | ①: 유도 질문 "window에서 첫 토큰이 빠지면 무엇이 깨지나?"와 "window만: PPL 3359.95". ②: 제목 "처음 4토큰을 sink로 남겨 softmax 분모를 지킵니다", 식의 "처음 토큰이 큰 몫". ④: 장 14 Llama-2-7B, cache 4096에서 sink 0/1/2/4/8개 PPL 막대(Table 2 통제 비교). ⑤: 없음 | LB → SL: PASS(약함. SL ①이 window 붕괴를 수치로 보이나, 원문이 window attention을 Longformer에 귀속한다는 출처를 화면에 밝히지 않음) |
| Gemma 2 → 3 (2024·25) | 15·16 | 없음 | 부분 | 부분 | 없음 | ①: 유도 질문 "Mistral의 선택 집합에 layer 첨자를 붙이면?". ②: 제목 "global layer만 전체 KV를 갖게", 식 KV ∝ G·N + L_local·W. ④: Gemma 2 Table 10(9B, 추론 window 4096/2048/1024 → PPL 1.63/1.63/1.64)은 통제 비교로 있음. 제목 "60% → 15% 미만"은 Gemma 2 → 3 변화로 읽히나 원문은 global-only 대 2B ablation 구성(5절 6번). 비율 ablation(7:1)은 해설에만 | SWA → GM: FAIL(GM ① 없음. 원문은 local-global을 Mistral이 아니라 Beltagy 2020에서 가져왔다고 씀) |
| NSA (2025) | 17·18 | 없음 | 없음 | 부분 | 없음 | ①: 유도 질문 "query가 볼 KV를 세 갈래로 나누면?". ②: 없음(해설 "점수 재사용"은 방법). ④: "64K decode에서 5,632칸만 읽어 11.6배"(원문 Table 4의 기대값, 품질 통제 비교 Table 1·2 미사용). 해설 "64K 학습 forward 9.0배, backward 6.0배" | dense → NSA: FAIL(원문 ①은 추론 시 sparse와 사후 적용의 한계인데 화면에 출처 없음) |
| MoBA (2025) | 19·20 | 없음 | 부분 | 부분 | 없음 | ①: 유도 질문 "query가 block을 expert처럼 고르면?". ②: 제목 "KV block을 MoE expert처럼", "추가 파라미터 없음"("less structure" 원칙 없음). ④: 장 20은 건너뛴 비율 표만. RULER 128K 0.7818 대 full 0.7849 통제 비교는 장 4 동기 표에 있음(마지막 3층 Full·생성은 Full 조건 누락) | dense → MoBA: FAIL(원문 ①은 sink·window 같은 사전 정의 구조인데 화면에 없음) |
| DSA (DeepSeek-V3.2, 2025) | 21·22 | 없음 | 부분 | 부분 | 있음 | ①: 유도 질문 "MoBA의 점수를 토큰 단위로, 별도 경로로 계산하면?"(원문은 MoBA를 인용하지 않음). ②: 제목 "채점을 별도 lightning indexer에"(dense 분포 증류로 checkpoint를 잇는다는 통찰 없음). ④: 장 4 "dense와 같은 수준이라고 보고"(조건·수치 없음). ⑤: 장 22 "indexer는 모든 앞 토큰을 채점해 여전히 O(N²)" | dense → DSA: FAIL(DSA ① 없음) |
| DeepSeek-V4 CSA/HCA (2026) | 23·24 | 없음 | 없음 | 없음 | 없음 | ①: 유도 질문 "DSA가 고르는 대상을 토큰에서 압축 엔트리로 바꾸면?". ②: 제목 "NSA의 병렬 압축 분기를 선택 앞의 직렬 단계로"(방법. 원문은 NSA를 인용하지 않음). ④: 비용 카드 "엔트리 1/4로 압축"(설정값, "통제 비교 없음" 표기 없음) | DSA → CSA: FAIL |
| MSA (2026) | 25 | 없음 | 없음 | 없음 | 부분 | ①: 유도 질문 "DSA의 선택을 block 단위·그룹 단위로 바꾸면?". ②·④: 없음(원문 Table 2·3 Full 대비 통제 비교 미사용). ⑤: 장 26 타임라인 라벨 "선택이 끝나야 attention 시작"(MSA2 장 그림에만). MSA는 자기 마지막 장이 없음 | DSA → MSA: FAIL. MoBA → MSA: FAIL |
| MSA2 (2026) | 25·26 | 부분 | 없음 | 부분 | 없음 | ①: 장 26 타임라인 "선택이 끝나야 attention 시작"(원문 ①인 "FLOPs를 줄여도 속도가 안 따라옴", indexer가 prefill의 16.6~66.0%는 없음). ②: 제목 "MQA·작은 block·lookahead로"(방법). ④: "decode 처리량 8배"(실제는 FP8 커널 TFLOP/s, 5절 11번. 품질 ablation 미사용) | MSA → MSA2: PASS(약함. MSA의 직렬 의존이 MSA2 장 그림에서 이어짐) |
| QSA (2026) | 27·28 | 부분 | 있음 | 부분 | 없음 | ①: 유도 질문 "pool을 채점 뒤가 아니라 채점 앞에 두면?", 장 28 "채점 N → N/4"(DSA indexer O(N²)를 잇지만 MSA 대비 구도는 survey 것). ②: "주소(index key)는 4토큰 단위로 압축하고, 읽는 내용(KV)은 토큰 해상도로". ④: 각주 "1M 커널 dense 대비 prefill 7.6배, decode 4.9배", RULER 90.08 → 93.00은 해설에만 | DSA → QSA: PASS(장 22 ⑤ indexer O(N²) → 장 28 채점 N/4) |
| IndexCache (2026) | 30 | 부분 | 있음 | 해설에만 있음 | 없음 | ①: 유도 첫 줄 "layer마다 indexer, L·O(N²)". ②: "인접 layer 선택 겹침 70–100%". ④: 장 31 해설 "30B DSA에서 indexer 75%를 빼고 200K prefill 1.82배"(Table 2 F/S 배치 통제 비교 미사용). 자기 마지막 장이 없음 | DSA → IC: PASS(DSA ⑤ indexer O(N²) → IC ① L·O(N²)) |
| CSA2 (DeepSeek-V4.1-Flash, 2026) | 30·31 | 없음 | 부분 | 없음 | 없음 | ①: 원문 ①("인덱스 재사용만으로는 main KV 저장이 줄지 않음")이 없고, 장 30 제목이 IndexCache의 겹침 측정을 CSA2에도 근거로 씀. ②: 제목 "같은 후보 풀 안에서 layer마다 다시 골라 채점 범위를 상수로"(KV 공유와 인덱스 재사용 분리라는 통찰은 없음). ④: 설정값만("통제 비교 없음" 표기 없음) | CSA → CSA2: FAIL. IC → CSA2: FAIL |

집계는 다음과 같습니다(15편).

| 박자 | 있음 | 부분 | 해설에만 | 없음 |
|---|---|---|---|---|
| ① | 1 | 4 | 0 | 10 |
| ② | 3 | 8 | 0 | 4 |
| ④ | 1 | 6 | 3 | 5 |
| ⑤ | 1 | 1 | 1 | 12 |

화살표는 16개 중 PASS 5개입니다. dense → ST, LB → SL, MSA → MSA2는 약하게 통과하고, DSA → QSA, DSA → IC는 온전히 통과합니다. 원문이 지목하는데 계보도에 없는 관계는 넷입니다. IndexCache → QSA(QSA §2.1.2가 IndexShare를 지목), StreamingLLM·Longformer → MoBA(MoBA §1이 sink·window를 지목), 추론 시 sparse(H2O·Quest·MInference) → NSA(NSA §2.1, 계보도에는 회색 글자로만 있음), StreamingLLM → V4(sink logit, V4 §2.3.3)입니다.

## 2. 서사 표

칸마다 원문 근거 위치를 답니다. ④는 통제 비교를 먼저 적고, 없으면 "통제 비교 없음"과 headline을 적습니다. "미확인"은 원문에서 확인하지 못한 항목입니다.

### Sparse Transformer (Child 2019, arXiv:1904.10509)

| 박자 | 내용 | 근거 |
|---|---|---|
| ① | full self-attention은 시간·메모리가 길이의 제곱으로 늘어 긴 시퀀스에 쓸 수 없고, CNN 계열(PixelCNN·WaveNet)은 receptive field를 넓히려면 깊이가 많이 필요합니다. 특정 선행 연구의 한계를 이름으로 지목하지는 않습니다 | §1, §2 |
| ② | 128층 CIFAR-10 dense 모델이 학습한 attention을 보니 대부분 층이 이미 희소했으므로, 두 번의 attention으로 모든 위치를 잇도록 인수분해해도 표현을 크게 잃지 않습니다 | §4.1 Fig. 2, §4.2 |
| ③ | head 둘: strided(최근 l칸 + l칸 간격) 또는 fixed(같은 block + block 끝 c칸), l ≈ √N, block-sparse kernel | §4.3, §5, 장 7 |
| ④ | 통제 비교(Table 2, 같은 데이터·context에서 dense 대비 bits/byte와 Time/Iter): Enwik8(context 12,288)에서 Dense 1.00/1.31, Fixed 0.99/0.55, Strided 1.13/0.35. CIFAR-10(context 3,072)에서 Dense 2.82/0.54, Fixed 2.85/0.47, Strided 2.80/0.38. Enwik8은 30층 fixed, stride 128, c = 32. Time/Iter 단위는 원문 표에 없어 미확인 | Table 2, §7.1·§7.2 |
| ⑤ | 미리 정한 패턴이라 데이터에 따라 달라지는 희소성을 학습하지 못하고, strided는 주기 구조가 없는 text에서 실패하며, fixed는 계산이 c배 늘어납니다. Longformer는 ST가 autoregressive LM 평가에만 머물러 사전학습·전이 설정이 없다고 지목합니다 | §4.1, §4.3; 2004.05150 §1 Table 1 |

### Longformer (Beltagy 2020, arXiv:2004.05150)

| 박자 | 내용 | 근거 |
|---|---|---|
| ① | BERT 계열은 512 토큰 한계 때문에 문서를 자르거나 chunk로 나눠 chunk 사이 정보를 잃습니다. 앞선 긴 시퀀스 Transformer(Sparse Transformer·Transformer-XL·Reformer 등)는 autoregressive LM만 평가해 사전학습 후 fine-tuning 설정을 다루지 않았습니다 | §1, Table 1, §2 |
| ② | layer를 쌓으면 local window의 receptive field가 ℓ·w로 커지므로 문맥 표현은 window로 충분하고, task가 요구하는 전체 표현은 소수의 대칭 global 토큰이 맡으면 됩니다 | §3.1, §1 |
| ③ | sliding window(좌우 w/2) + char-LM 일부 head에 dilation + task별 global 토큰과 global 전용 Q/K/V projection, RoBERTa에서 이어학습 | §3.1, §4.1, §5 |
| ④ | 통제 비교(Table 10, WikiHop dev, Longformer-base, 같은 하이퍼파라미터 5 epoch, acc): 기준 seqlen 4,096은 73.8, n² attention seqlen 512는 71.7(−2.1), global projection 없음 72.2(−1.6), projection과 global을 함께 없애면 65.5(−8.3). 보조 통제 비교(Table 4, text8 small, 150K step dev BPC): window를 층마다 늘리면 1.21, 줄이면 1.24, 2 head에 dilation 1.20 | Table 10(§6.5), Table 4(§4.2.2) |
| ⑤ | global 토큰은 task마다 사람이 지정해야 하고, RoBERTa 이어학습에서 dilation을 넣으면 성능이 떨어지며, LED decoder는 full attention입니다. NSA는 Longformer를 "fixed sparse pattern"으로 분류하고 학습으로 패턴을 고르는 쪽과 대비합니다 | §3.1, §5 각주 6, §7; 2502.11089 §7.1 |

### BigBird (Zaheer 2020, arXiv:2007.14062)

| 박자 | 내용 | 근거 |
|---|---|---|
| ① | full attention은 하드웨어상 512 토큰 정도가 한계이고, 기존 sparse 방법(Sparse Transformer·Longformer·Reformer 등)은 "heuristic based … do not come with theoretical guarantees"입니다. sparse가 full attention의 표현력(범용 근사·Turing 완전성)을 유지하는지는 열린 질문이었습니다 | §1, §1.1 |
| ② | attention을 그래프로 보면 random 간선은 평균 경로를 log 길이로 줄이고 window는 locality를 주며, global 토큰이 star graph를 이루면 범용 근사 증명이 성립합니다 | §2, §3.2 Thm 1 |
| ③ | r개 random + w개 window + g개 global(itc·etc), block 단위 구현, seq2seq에서는 encoder만 sparse | §2, App. D, §4.1 |
| ④ | 통제 비교(Table 1, @512, global 없는 구성, MLM/SQuAD/MNLI): BERT-base 64.2/88.5/83.4, Random 60.1/83.0/80.2, Window 58.3/76.4/73.1, Random+Window 62.7/85.1/80.5. 원문은 이 결과로 global을 더했고, global을 넣은 구성의 ablation은 없습니다. Table 1의 모델 크기·학습 step은 미확인 | Table 1, §2 |
| ⑤ | no free lunch: 가장 먼 벡터 찾기 같은 과제는 full attention이 1층으로 풀지만 Õ(n) 간선 sparse attention은 다항적으로 많은 층이 필요합니다. decoder는 full이고, global 토큰 배치는 task별이며, QA SoTA 구성은 random을 쓰지 않았습니다(r = 0) | §3.4·App. C, §4.1, App. E.2·E.3 |

### Mistral 7B SWA (Jiang 2023, arXiv:2310.06825)

| 박자 | 내용 | 근거 |
|---|---|---|
| ① | vanilla attention은 연산이 길이의 제곱, 메모리가 토큰 수에 비례해 추론 latency가 커지고 cache 여유가 줄어 throughput이 떨어집니다. 특정 선행 연구의 한계는 지목하지 않고 SWA 출처로 Sparse Transformer·Longformer를 인용합니다 | Fig. 1 캡션, §1, §2 |
| ② | layer마다 정보가 W칸씩 앞으로 이동하므로 k층 뒤에는 k·W까지 닿아 window 밖 토큰도 예측에 영향을 줍니다 | §2 "Sliding Window Attention" |
| ③ | 모든 layer SWA(W = 4096), i mod W 칸에 쓰는 rolling buffer cache, chunk pre-fill | §2, Table 1 |
| ④ | 통제 비교 없음(SWA 유무 ablation 없음). 16K, W = 4096에서 수정한 FlashAttention/xFormers 구현이 vanilla attention보다 2배 빠르고, 32K에서 cache 메모리가 8배 줄었다고 씁니다("without impacting the model quality", 근거 수치 없음) | §2 "Rolling Buffer Cache"; [MI] §3.9 |
| ⑤ | 131K는 "theoretical attention span"이고 학습 context_len은 8192입니다. long-context 벤치마크가 없습니다(vault 노트 지적). 후속 논문이 Mistral SWA의 한계를 지목한 문장은 찾지 못했습니다(미확인) | Table 1; [MI] §4 Limitations |

### StreamingLLM / Attention Sinks (Xiao 2023, arXiv:2309.17453)

| 박자 | 내용 | 근거 |
|---|---|---|
| ① | window attention(원문이 Beltagy 2020에 귀속)은 cache를 넘어 첫 토큰 KV 하나만 내보내도 무너집니다. Llama-2-13B, PG19 65K에서 window(0+1024) PPL 5158.07입니다. dense는 사전학습 길이를 넘으면 실패하고, recompute는 O(TL²)라 느립니다 | §1, Fig. 1·3 캡션, Table 1 |
| ② | softmax 합이 1이어야 하므로 모델은 쓸모없는 attention을 버릴 곳이 필요하고, 모든 뒤 토큰에게 보이는 초기 토큰이 그 sink로 학습됩니다. sink KV를 내보내면 분모가 무너집니다 | §1, §3.1 |
| ③ | 초기 4토큰 KV + 최근 rolling KV, 위치는 cache 안 순서로 다시 매김, 파인튜닝 없음 | §3.2, Fig. 4 |
| ④ | 통제 비교(Table 2, PG19 400K 토큰, Llama-2-7B, cache 합 4096): sink 0/1/2/4/8개에서 PPL 3359.95/11.88/10.51/9.59/9.54. 보조 통제 비교(Table 1, Llama-2-13B, 65K): 초기 4토큰을 "\n"으로 바꿔도 5.60(원래 토큰 5.40)이라 sink는 의미가 아니라 위치 덕입니다 | Table 2, Table 1(§3.1) |
| ⑤ | context window를 늘리거나 장기 기억을 주지 못해 cache 밖 정보는 쓰지 못하고, cache를 키워도 PPL이 꾸준히 낮아지지 않습니다(Llama-2-7B 4+2044에서 9.08, 4+4092에서 9.59) | App. "Limitations", §4.4 Table 6 |

### Gemma 2 (Gemma Team 2024, arXiv:2408.00118)

| 박자 | 내용 | 근거 |
|---|---|---|
| ① | 미확인. 원문은 local-global 교대를 Beltagy 2020에서 차용한 "known technical modification"으로만 소개하고, 어떤 선행 방법이 어디서 막혔는지 쓰지 않습니다. Mistral(모든 layer SWA)의 한계도 언급하지 않습니다 | §1, §2 |
| ② | 미확인(원문 명시 없음). vault 노트의 해석은 "local 처리와 주기적 global mixing의 교대"입니다 | [G2] §2.1 |
| ③ | layer를 하나씩 번갈아 local SWA(W = 4096)와 global(span 8192), 1:1 | §2, Table 1 |
| ④ | 통제 비교(Table 10, 9B, 학습 후 추론 때만 window 변경): 4096/2048/1024에서 validation PPL 1.63/1.63/1.64. local:global 비율이나 all-local과의 비교는 없습니다 | §6, Table 10 |
| ⑤ | 원문 Conclusion은 factuality·robustness·reasoning·alignment만 다룹니다. KV 한계는 Gemma 3가 "1:1, sw=4096"을 비교 구성에 넣고 "KV-cache memory that tends to explode with long context"를 고칠 대상으로 씁니다(Gemma 2를 주어로 쓰지는 않음) | Conclusion; 2503.19786 §1, §5.2 |

### Gemma 3 (Gemma Team 2025, arXiv:2503.19786)

| 박자 | 내용 | 근거 |
|---|---|---|
| ① | 긴 문맥에서 KV cache 메모리가 폭증합니다. 2B, 32K에서 global-only 구성(원문이 Gemma 1·Llama의 표준이라 부름)의 KV overhead가 모델 메모리 대비 60%입니다 | §1, §5.2 Fig. 5 |
| ② | 긴 문맥은 global layer만 보면 되므로, local 비율을 올리고 window를 줄여도 perplexity는 거의 그대로이고 KV는 크게 줄어듭니다 | §1, §5.2 |
| ③ | local:global 5:1, local window 1024, RoPE base global 1M·local 10K, 32K 사전학습 후 128K 확장 | §2, §5.3 |
| ④ | 통제 비교: 텍스트 전용 모델에서 local:global을 7:1까지 올려도 PPL 영향이 작고(Fig. 3), window를 줄여도 PPL이 거의 같으며(Fig. 4), 2B·32K에서 KV overhead가 global-only 60% 대 "1:3, sw=1024" 15% 미만입니다(Fig. 5). Fig. 3·4의 개별 값은 그림에만 있어 미확인 | §5.2, Fig. 3~5 |
| ⑤ | 128K를 넘으면 PPL이 빠르게 나빠지고(Fig. 7), 128K RULER가 32K보다 낮습니다(IT 27B 91.1 → 66.0) | §5.3 Fig. 7, App. Table 15 |

### NSA (DeepSeek 2025, arXiv:2502.11089)

| 박자 | 내용 | 근거 |
|---|---|---|
| ① | 기존 sparse 방법은 대부분 학습된 Full attention 위에 추론 때만 sparse를 얹습니다. H2O는 decode만, MInference는 prefill만 줄여 나머지 단계는 full 비용이고(Illusion of Efficient Inference), Quest처럼 head마다 고르면 GQA에서 합집합을 읽어 메모리 접근이 줄지 않으며, 사후 적용은 상위 20% attention이 점수의 70%만 덮어 품질을 잃고, 이산 선택(ClusterKV·MagicPIG)은 학습이 안 됩니다(Myth of Trainable Sparsity) | §2, §2.1, §2.2 |
| ② | attention 점수는 인접 key끼리 block 단위로 군집하므로, 연속 block 단위로 고르면 중요한 패턴을 지키면서 연속 메모리 접근과 학습을 함께 얻습니다 | §6.2 Fig. 8 |
| ③ | 압축(l = 32, d = 16)·선택(l' = 64, n = 16)·window(w = 512) 세 갈래 + sigmoid gate, 선택 점수는 압축 점수 재사용, GQA 그룹 단위 kernel | §3.3·§3.4·§4.1, 장 17 |
| ④ | 통제 비교: 27B MoE(활성 3B), 같은 데이터로 Full과 NSA를 8K 사전학습 후 32K 이어학습. LongBench 평균 NSA 0.469 대 Full 0.437(같은 sparsity의 Quest 0.392, H2O 0.303), 일반 벤치 9종 평균 0.456 대 0.443, 64K needle 전 위치 정답, AIME24(SFT, 16K) 0.146 대 0.092. 사전학습 토큰은 §1의 260B와 §4.1의 270B가 원문 안에서 어긋납니다 | Table 1·2·3, Fig. 5, §4.1 |
| ⑤ | 원문에 Limitations 절이 없습니다. 짧은 시퀀스에서는 효율 이점을 다 살리지 못할 수 있고(§4.3), block 군집의 원인은 추가 연구가 필요합니다(§6.2). 세 갈래별 ablation이 없다는 점은 vault 노트의 비평입니다 | §4.3, §6.2; [NSA] "주요 한계" |

### MoBA (Moonshot 2025, arXiv:2502.13189)

| 박자 | 내용 | 근거 |
|---|---|---|
| ① | sink(Xiao 2023)·sliding window(Beltagy 2020) 같은 사전 정의 구조는 과제 특화라 일반화를 해칠 수 있고, 추론 시 동적 sparse(Quest·MInference)는 학습 비용을 줄이지 못하며, 선형 attention은 기존 모델 전환 비용이 큽니다 | Abstract, §1 |
| ② | MoE 라우팅을 attention에 옮겨 query가 스스로 block을 고르게 하면("less structure" 원칙) sink·window를 특수한 경우로 포함하고 full attention과 자유롭게 전환할 수 있습니다 | Abstract, §1, §2.2 |
| ③ | block 평균 key와 query 내적으로 top-k block, 현재 block 항상 포함, 추가 파라미터 없음 | §2.2·§2.3, 장 19 |
| ④ | 통제 비교: Llama-3.1-8B를 1M까지 이어학습한 뒤 같은 레시피로 MoBA(block 4096, top-12, 마지막 3층 Full)와 Full을 비교하면 RULER@128K 0.7818 대 0.7849, LongBench@32K 0.4828 대 0.4821. scaling law(568M~2.1B, 8K)에서 검증 loss 차이가 1e-3 안입니다. 하류 평가는 prefill에만 MoBA를 쓰고 생성은 Full로 전환했습니다 | Table 2(§3.3), Table 1·Fig. 3(§3.1) |
| ⑤ | MoBA만 쓰면 끝 토큰 loss가 Full보다 높아 마지막 층이나 학습 끝 10%를 Full로 섞어야 하고, SFT에서 결과가 나쁠 때가 있으며, 생성 단계는 Full로 전환했습니다 | §3.2, §3.3, §5 |

### DSA (DeepSeek-V3.2, 2025, arXiv:2512.02556)

| 박자 | 내용 | 근거 |
|---|---|---|
| ① | vanilla attention의 긴 시퀀스 비효율이 배포와 post-training 확장을 막습니다. NSA는 kernel 효율 근거로만 인용하고 한계를 지목하지 않으며, MoBA는 인용하지 않습니다 | §1, §2.1 |
| ② | 원문 명시 문장 없음. §2.1 구성을 종합하면: dense attention 분포를 KL로 따라 하도록 가벼운 indexer를 학습해 top-k를 고르면, 기존 dense checkpoint에 sparse attention을 이어학습으로 이식하면서 core attention을 O(Lk)로 줄일 수 있습니다 | §2.1, §2.3 |
| ③ | lightning indexer Σ w·ReLU(q·k)(FP8) → 토큰 top-2048 → MLA(MQA mode), dense warm-up 2.1B → sparse 943.7B 토큰 | §2.1, Eq. 1~4, 장 21·22 |
| ④ | 통제 비교: V3.1-Terminus 128K checkpoint에서 출발해 같은 데이터 분포·같은 post-training 레시피로 비교. arXiv 원문은 수치 표 없이 "substantial performance degradation이 관찰되지 않았다"고만 쓰고, 독립 평가 AA-LCR에서 추론 모드 +4점입니다. 수치 표는 V3.2-Exp 보고서 Table 1(vault 경유, 원문 미대조): MMLU-Pro 85.0 대 85.0, GPQA 80.7 → 79.9, HLE 21.7 → 19.8, Codeforces 2046 → 2121 | §2.2; [V32X] §3.1 |
| ⑤ | indexer는 여전히 O(L²)입니다. V4는 sparse 선택만으로는 압축되지 않은 KV 저장 비용이 남는다는 관찰에서 CSA/HCA를 도입했다고 vault 노트가 서술합니다(V4 원문 문장은 미대조) | §2.3; [V4] 개요 |

### DeepSeek-V4 CSA/HCA (2026, arXiv:2606.19348)

| 박자 | 내용 | 근거 |
|---|---|---|
| ① | vanilla attention의 제곱 비용이 초장문맥과 test-time scaling을 막는다는 일반론만 있습니다. V3.2 DSA는 "already an efficient baseline"이라 부르고 한계를 직접 지목하지 않으며, NSA·MoBA는 인용하지 않습니다 | §1, §2.3 첫 문단, §2.3.4 |
| ② | DSA의 top-k를 1/m로 압축한 엔트리 위에서 고르면 KV와 indexer 비용이 함께 1/m로 줄고, top-k 없이 1/m'로 강하게 압축한 dense 층(HCA)을 교대로 두면 1M 문맥이 실용 범위에 들어옵니다 | §2.3, Fig. 3·4 |
| ③ | CSA: 2m토큰을 m씩 겹쳐 압축(m = 4) → FP4 indexer top-k(Flash 512, Pro 1024) → shared-KV MQA. HCA: m' = 128 압축 후 dense. 두 층 모두 SWA 128과 학습 가능한 sink logit | §2.3.1~2.3.3, §4.2.1 |
| ④ | 통제 비교 없음(CSA/HCA 유무나 DSA 대비 같은 조건 비교 없음. Base 비교는 데이터·mHC·Muon이 함께 바뀜). headline: 1M 문맥에서 V3.2 대비 단일 토큰 FLOPs와 KV가 Pro 27%·10%, Flash 10%·7% | Abstract, §1 Fig. 1, §2.3.4; [V4] "한계" 1 |
| ⑤ | 위험을 줄이려 검증된 구성 요소를 많이 남겨 구조가 복잡하고, 다음 버전에서 본질만 남기겠다고 씁니다. CSA2는 CSA의 global KV(main KV + indexer K)가 긴 시퀀스에서 HBM을 지배한다고 지목합니다 | §6 Conclusion; 2609.19969 §1 |

### MSA (MiniMax 2026, arXiv:2606.13392)

| 박자 | 내용 | 근거 |
|---|---|---|
| ① | head별 토큰 단위 선택은 GPU 행렬 연산에 매핑하기 어렵습니다. DSA는 모든 query head가 토큰 top-k 하나를 공유하고, MoBA는 큰 block을 평균 key로 채점하며 indexer를 LM gradient로만 학습하고, NSA는 병렬 분기 셋을 둡니다 | §1, §2.3, §6 |
| ② | 선택을 GQA 그룹 단위와 block 단위에서 함께 하면 그룹마다 다른 장거리 패턴을 지키면서 KV 읽기가 연속이 되어 kernel 연산 강도가 올라갑니다 | §6 마지막 문단, §4.2 eq. 13~16 |
| ③ | 그룹당 index head 1 → 토큰 점수 block max-pool → 그룹별 top-16 block(B = 128), stop-grad 입력과 KL 정렬 | §3.1·§3.2, Alg. 1 |
| ④ | 통제 비교: 109B(활성 6B) MoE, 3T 토큰, matched checkpoint에서 Full GQA 대 MSA-CPT가 RULER-32K 75.0 대 75.7, 장문 확장 후 RULER-128K 72.00 대 72.12, HELMET-128K 46.53 대 45.93. 같은 head 구성 1M 문맥에서 attention FLOPs 28.4배 감소, H800 prefill 14.2배·decode 7.6배. 그룹별 선택 대 공유 선택 ablation은 없습니다 | Table 2·3(§5.1~5.3), §5.4 Fig. 4 |
| ⑤ | 원문은 남은 장문 검색 격차와 RL·agent 확장을 과제로 씁니다. MSA2는 네 병목을 지목합니다: G = 16이라 MMA 타일이 덜 차서 KV-outer kernel과 block 128이 강제되고, K·V를 따로 두는 KV head 때문에 KV가 크며, indexer가 토큰 단위로 전체 이력을 계산·캐시하고, indexing과 KV fetch가 critical path에 있습니다 | §7; 2612.07395 §2.1 |

### MSA2 (MiniMax 2026, arXiv:2612.07395)

| 박자 | 내용 | 근거 |
|---|---|---|
| ① | 이론 FLOPs를 줄여도 end-to-end 속도가 따라오지 않습니다. MSA의 indexer가 prefill의 16.6%(64K)에서 66.0%(1008K)를 차지하고, 위 네 병목이 남습니다 | Abstract, §1, §2.1, Table 6 |
| ② | kernel 연산 강도는 그룹 크기 G에 비례하므로 MQA(G = 128)와 K = V 공유로 강도를 올리고, indexer는 두 layer 앞 상태로 미리 골라 KV 로드를 critical path 밖으로 뺍니다 | §3.1.1 eq. 6, §3.2, §3.3 |
| ③ | shared-KV MQA(d_h 256, K = V), block 16·top-128, Max-Max 점수와 4토큰 Softmax Pool, 2-layer lookahead, KV host offload | §2.2 eq. 2~5 |
| ④ | 통제 비교(같은 backbone·데이터·LR 소규모): 같은 compute·KV에서 MQA(32,1,256)가 GQA(64,2,128)와 같거나 낫고, K = V 공유 패널티가 d_h 128에서 +6.6e-3, 256에서 −3e-4로 사라집니다(Table 1). lookahead를 학습 없이 넣으면 RULER-32K MK가 81.80 → 70.20으로 떨어지고(Table 5), 학습 중 전환하면 회복합니다(Fig. 6). block 16 대 128 품질 비교와 MSA 대 MSA2 같은 조건 품질표는 없습니다. 효율 headline은 MSA 대비 FP8 sparse attention kernel TFLOP/s prefill 4.48배·decode 8.00배입니다 | Table 1·5, Fig. 6, Fig. 13(§4.2.4) |
| ⑤ | 고정 window 방식 index-key 압축은 단일 토큰 검색 대상의 위치에 민감하고, lookahead는 학습 없이 넣으면 검색이 떨어지며, 다음 방향으로 SSD 기반 KV 계층을 듭니다 | §6, App. F, Table 5 |

### QSA (Qwen 2026, arXiv:2608.30320)

| 박자 | 내용 | 근거 |
|---|---|---|
| ① | DSA indexer는 문맥이 길어질수록 O(n²) 비용이 무시할 수 없고, IndexShare(IndexCache)는 GDN 하이브리드 구조에서 layer 간 유사도가 낮아 공유 효과가 제한됩니다. 원문은 MSA를 언급하지 않습니다 | §2.1.2 Motivation, Architecture Ablation |
| ② | key를 채점하기 전에 r토큰씩 압축하면 indexer가 훑는 길이 자체가 1/r로 줄고, core attention은 원래 토큰 KV를 읽으며, layer 안 압축이라 layer 간 유사도에 기대지 않습니다 | §2.1.2 Motivation, Efficiency Analysis |
| ③ | k̂_b = RMSNorm(AvgPool(k, r = 4)), block 시작 위치 RoPE, 4 head ReLU 합, top-512 block을 펼침 ∪ 꼬리 | §2.1.2 Eq. 12~19, 장 27 |
| ④ | 통제 비교(35B-A3B CPT stage 2, RULER 최대 1M): QSA는 상대 indexer latency 0.25에서 full attention 수준에 도달하고, training-aware IndexShare는 0.5에서도 기준보다 낮습니다(micro-block 크기별 값은 Fig. 5a 그림에만 있어 미확인). full attention 대비(Qwen3.8-Flash-Next, CPT 256K): RULER 512K~1M 90.08 → 93.00, 짧은 문맥 평균 75.9 → 76.8. pool 위치(DSA·MSA식) ablation은 없습니다 | Architecture Ablation(Fig. 5), Tab. 2·3 |
| ⑤ | 원문에 QSA 한계 서술이 없습니다. survey는 block 선택 일반의 한계로 중요도가 block 안 일부에 몰리면 무관한 토큰도 읽는다고 지적합니다. indexer가 O(n²/r)로 여전히 이차라는 점은 원문 식에서 끌어낸 것이고 원문 문장은 아닙니다 | §5; [SUR] §4.3.2 |

### IndexCache (Bai 2026, arXiv:2603.12201)

| 박자 | 내용 | 근거 |
|---|---|---|
| ① | DSA indexer가 layer마다 독립으로 O(L²)를 돌아 전체 O(NL²)이고, 30B DSA 프로파일에서 indexer 지연 비중이 문맥 길이에 따라 급격히 오릅니다(비중 수치는 그림에만 있어 미확인). 선행 cross-layer 재사용(TidalDecode·Kascade·HySparse)은 full attention을 oracle로 삼아 full attention이 없는 DSA에 쓸 수 없습니다 | Abstract, §1, §2.1·§2.2, §5.2 |
| ② | 인접 layer의 indexer top-k가 70~100% 겹치므로(30B, 47층, 200K, k = 2048) 대부분의 indexer 연산이 중복입니다 | §1, App. A Fig. 4 |
| ③ | layer를 Full/Shared로 나누고 Shared는 가장 가까운 앞 Full의 인덱스 재사용. Full 위치는 LM loss greedy 탐색(training-free) 또는 multi-layer distillation(training-aware) | §3, Alg. 1 |
| ④ | 통제 비교(같은 30B DSA, training-free, Long 평균): 원본 50.2, indexer 1/4만 남길 때 균일 배치 43.0 대 탐색 배치 49.9, 1/8에서 35.3 대 46.1. GLM-5 744B에서 원본 78.4, 1/4 탐색 78.0, 1/4 균일 72.7. 속도(H100, SGLang, 200K, 1/4): prefill 19.5 → 10.7 s(1.82배), decode 58 → 86 tok/s | Tab. 2, Tab. 4, Tab. 1(§4.2~4.5) |
| ⑤ | 1/8에서는 탐색 배치도 long 평균이 46.1로 떨어지고, 배치 탐색에 많은 forward가 필요합니다. CSA2는 인덱스 재사용만으로는 main KV 저장이 줄지 않는다고, QSA는 하이브리드 구조에서 공유 효과가 제한된다고 지목합니다 | §4.3, App. C; 2609.19969 §2.3; 2608.30320 §2.1.2 |

### CSA2 (DeepSeek-V4.1-Flash, 2026, arXiv:2609.19969)

| 박자 | 내용 | 근거 |
|---|---|---|
| ① | V4 CSA에서는 긴 시퀀스의 global KV(main KV + indexer K)가 HBM을 지배합니다. IndexCache는 "index reuse alone saves no main KV storage", YOIO는 network 전체 routing 공유로 성능이 제한되고, HySparse는 full attention layer를 남기며, 재사용 뒤 남은 indexer는 여전히 전 범위를 채점합니다 | §1, §2.3, §2.3.2 |
| ② | KV 공유와 인덱스 재사용을 분리하면 같은 KV를 보면서도 layer마다 다시 고를 수 있고, 얕은 indexer가 만든 후보 풀로 깊은 indexer의 범위를 좁히면 추가 상태 없이 채점 수를 상수로 묶을 수 있습니다 | §2.3.1, §2.3.2 |
| ③ | Full/Reindex/Reuse 정적 배정, decoder 첫 Full layer가 2,048 block × 8 = 최대 16,384 위치 후보 풀, Reindex는 풀 안 top-512 | §2.3.1·§2.3.2·§4.2.1, 장 31 |
| ④ | 통제 비교 없음(CSA 대비, Reindex 유무, 모드 구성 ablation 없음). headline: FP4와 합쳐 global KV가 토큰당 890 bytes로 V4-Flash의 약 1/4, decode FLOPs가 문맥 길이에 따라 거의 늘지 않음 | §1, §6, Fig. 1b·2; [V41] "3.13 종합 평가" |
| ⑤ | 원문은 "potential selection errors … may still cause capability degradation in untested boundary cases"라고 쓰고, 첫 Full layer는 여전히 전 범위를 채점하며, 계층적 indexer는 decoder에서 post-training 때만 도입했습니다 | §6, §2.3.2 |

## 3. 통념을 뒤집은 논문

| 순위 | 논문 | 통념 → 이 논문 | 원문 명시 여부 | 단독 장 판단 |
|---|---|---|---|---|
| 1 | NSA | 통념: sparse attention은 학습된 Full attention 모델에 추론 때 얹는 근사이고, 줄인 연산만큼 빨라진다 → NSA: 추론 때만 얹으면 한 단계만 줄어 실제 이득이 없고 품질도 잃으며, 처음부터 sparse로 학습하면 같은 27B에서 Full보다 LongBench가 높다(0.469 대 0.437) | 명시. §2 절 제목 "The Illusion of Efficient Inference", "The Myth of Trainable Sparsity", §2 도입 "most approaches predominantly apply sparsity during inference while retaining a pretrained Full Attention backbone". 귀속은 특정 저자가 아니라 기존 방법들(H2O·MInference·Quest·ClusterKV·MagicPIG·HashAttention)의 관행입니다 | 단독 장 1장 추가. 같은 모델·데이터 통제 비교(Table 1·2)가 있어 제목에 통념과 반례를 함께 쓸 수 있습니다 |
| 2 | StreamingLLM | 통념: 최근 KV만 남기는 window attention이면 긴 스트리밍이 된다 → StreamingLLM: 첫 토큰 하나만 내보내도 PPL이 3359.95로 무너지고, 의미 없는 첫 4토큰만 되살리면 9.59다 | 부분 명시. §1 "An intuitive approach, known as window attention (Beltagy et al., 2020)", Abstract "Window attention … is a natural approach, but we show that it fails". "널리 믿는다"는 표현은 없고 '직관적 접근'이 실패한다는 구도입니다 | 새 장 불필요. 이미 두 장(13·14)을 받으므로 장 13 제목을 "통념: window만 남기면 된다 → StreamingLLM: 첫 토큰 하나만 빼도 PPL 3359"로 바꿉니다 |
| 참고 | MoBA | 사전 정의 구조(sink·window)가 필요하다 → query가 block을 스스로 고르면 sink·window는 특수한 경우다 | 부분 명시("less structure" 원칙, 대상을 Xiao 2023·Beltagy 2020에 귀속). 통념이라는 표현은 없습니다 | 단독 장 불필요. ①에 넣으면 충분합니다 |
| 참고 | MSA2 | FLOPs를 줄이면 빨라진다 → 줄여도 end-to-end 속도는 따라오지 않는다 | "reducing theoretical FLOPs does not automatically translate into end-to-end speedups"(Abstract). 누구의 믿음인지 귀속하지 않습니다 | 단독 장 불필요. NSA의 "Illusion"과 같은 주장이라 ①에 넣으면 충분합니다 |

Sparse Transformer(Enwik8에서 sparse가 dense보다 bits/byte가 낮음)와 BigBird(no free lunch)는 원문이 통념 반박으로 서술하지 않아 후보에서 뺐습니다.

## 4. 장 구성안

추천은 B안(40장)입니다. A안은 최소 변경 baseline입니다.

- A안(37장): 장 수를 유지하고 NSA 통념 장 1장만 추가합니다. 각 논문의 기존 장에 ①②④⑤ 문구를 더하고, 장 13 제목을 통념 형식으로 바꿉니다. Longformer, MSA, IndexCache는 공유 유도 장 하나만 받고 자기 마지막 장이 없어 ④⑤를 둘 자리가 없습니다. 이 세 편은 공유 장에 네 박자를 모두 넣어야 하는데, 현재 유도 장은 식 네 줄과 격자 그림으로 차 있어 rubric을 통과할 밀도가 나오지 않을 가능성이 큽니다.
- B안(40장): 공유 묶음 세 곳에서 앞 논문에 자기 장을 하나씩 주고 NSA 통념 장을 더합니다.

| 묶음 | 현재 | B안 | 바꿀 점 |
|---|---|---|---|
| 표지·결론·동기·계보도·통일 표기 | 6 | 6 | 계보도 화살표에 앞 논문의 ⑤를 라벨로 붙입니다. IndexCache → QSA 화살표를 더하고, NSA·MoBA로 들어오는 화살표에 출처(추론 시 sparse, sink·window)를 라벨로 적습니다. SWA → Gemma는 Longformer 계열로 옮기거나 근거를 밝힙니다. 장 4 MoBA 행에 조건을 붙입니다 |
| Sparse Transformer | 2 | 2 | 장 7에 ①②(학습된 attention이 이미 희소), 장 8에 Table 2 통제 비교와 ⑤ |
| Longformer · BigBird | 2 | 3 | 유도 1 + Longformer 1(Table 10 global ablation, ⑤ task별 global) + BigBird 1(Table 1 구성 요소 비교, 장 10 제목 정정, ⑤ no free lunch) |
| Mistral SWA | 2 | 2 | ④에 "통제 비교 없음" 표기, 131K는 이론 span·학습 8K 각주 |
| StreamingLLM | 2 | 2 | 장 13 제목을 통념 형식으로. ⑤(cache 밖 정보는 못 씀) |
| Gemma 2 → 3 | 2 | 2 | 두 논문 묶음. 장 15에 Gemma 3 ①(global-only KV 60%), 장 16 제목 주어 정정과 ⑤(128K 넘으면 PPL 악화) |
| NSA | 2 | 3 | 통념 장 1 추가. 제목 예: "통념: sparse는 추론용 근사 → NSA: 처음부터 학습하면 같은 27B에서 Full보다 LongBench 0.469 대 0.437" |
| MoBA | 2 | 2 | ① sink·window 사전 구조, ④ RULER 통제 비교를 장 20으로 옮기고 조건 표기 |
| DSA | 2 | 2 | ① 출처(MoBA 유도는 deck 해석임을 표시), ④ V3.1-Terminus 대비 조건과 "수치 표 없음" 표기 |
| DeepSeek-V4 CSA/HCA | 2 | 2 | ①②, ④ "통제 비교 없음" + 1M FLOPs·KV, 장 24 제목 NSA 언급 정정 |
| MSA · MSA2 | 2 | 3 | 유도 1 + MSA 1(Table 2·3 Full 대비, ⑤ 네 병목) + MSA2 1(Table 1·5 ablation, 장 26 제목 정정) |
| QSA | 2 | 2 | ① DSA·IndexShare 지목으로 교체, ④ Fig. 5 IndexShare 대비 통제 비교 |
| 선택 단위 비교 | 1 | 1 | 유지 |
| IndexCache · CSA2 | 2 | 3 | 유도 1 + IndexCache 1(Tab. 2 배치 통제 비교, ⑤ main KV 저장 그대로) + CSA2 1(① 재사용만으론 KV가 안 줆, ④ "통제 비교 없음") |
| 정리(요약표·비용·채택·한계) | 4 | 4 | 장 34 출처 정정 |
| 마무리 | 1 | 1 | 유지 |
| 합계 | 36 | 40 | +4 |

B안에서 한 장만 받는 논문은 Longformer, BigBird(유도 장 공유), MSA, MSA2(유도 장 공유), IndexCache, CSA2(유도 장 공유)이고, 이 장들은 첫 장이 곧 마지막 장이므로 한 화면에 ①②④⑤를 모두 둡니다. 장 수를 줄이려면 Longformer·BigBird를 한 장으로 되돌려 39장으로 할 수 있으나, 두 논문의 ④가 서로 달라(global ablation 대 구성 요소 비교) 한 화면에 조건까지 넣기 어렵습니다.

## 5. 원문 대조 중 발견한 화면 정정 후보

16건 모두 반영했습니다. 장 번호는 반영 전(36장) 기준이고, 반영 위치는 6절에 있습니다.

1. 장 4 MoBA 행: 0.7818 대 0.7849는 마지막 3층을 Full로 두고 생성 단계를 Full로 전환한 조건의 값입니다(2502.13189 §3.3). 각주에 두 조건을 붙여야 합니다.
2. 장 9 해설 "두 논문의 주 실험은 양방향 encoder": Longformer의 첫 실험군은 autoregressive char-LM(text8·enwik8)이고 dilation도 그 설정에서만 썼습니다(2004.05150 §4·§4.1).
3. 장 10 제목 "random·global 연결이 … 표현력을 지킵니다": 범용 근사 정리는 global 토큰(star graph)만으로 성립하고 random 간선이 필요 없습니다(2007.14062 §3.2 Thm 1, Conclusion). 해설의 Turing complete는 sparse encoder와 decoder를 함께 쓰고 임의 정밀도를 가정한 결과입니다(§3.3).
4. 장 11: receptive field 131,072는 원문의 "theoretical attention span"이고 학습 context_len은 8192입니다(2310.06825 Table 1).
5. 장 13·14 연결: StreamingLLM의 실패 실험은 full attention으로 학습한 모델에 window cache를 씌운 경우입니다. Mistral처럼 SWA로 학습한 모델이 무너진다는 실험은 원문에 없으므로 두 장을 "Mistral의 한계"로 잇지 않아야 합니다(2309.17453 §4).
6. 장 16 제목 "32K에서 KV가 가중치 대비 60%였던 것을 15% 미만으로": 60%는 global-only 구성, 15% 미만은 2B ablation의 "1:3, sw=1024" 구성 값입니다(2503.19786 §5.2 Fig. 5). Gemma 2 → 3 변화로 읽히지 않게 주어를 "global-only → local 위주·W 1024"로 바꿔야 합니다. 출시 모델의 KV 부담은 더 큽니다(Table 3, 32K에서 12B 약 62%, 27B 약 35%, 원문 표에서 계산).
7. 장 18: 11.6배는 메모리 접근량으로 계산한 "Expected Speedup"이고 실측 지연이 아닙니다(2502.11089 Table 4). 해설의 forward 9.0배·backward 6.0배는 학습 전체가 아니라 Triton FlashAttention-2 대비 attention kernel 속도입니다(§5.1 Fig. 6).
8. 장 21 해설 "softmax 대신 ReLU로 채점 처리량을 높였습니다": 원문은 "We choose ReLU … for throughput consideration"이라고만 쓰고 무엇을 대체했는지 말하지 않습니다(2512.02556 §2.1). 장 21 유도 질문 "MoBA의 점수를"은 deck의 해석이고, DSA 원문은 MoBA를 인용하지 않습니다.
9. 장 23 "∪ sink": V4의 sink는 KV 엔트리가 아니라 softmax 분모에 더하는 head별 학습 logit입니다(2606.19348 eq. 27).
10. 장 24 제목 "V4는 NSA의 병렬 압축 분기를": V4 원문은 NSA를 인용하지 않습니다. 원문 표현은 "compresses … and then applies DSA"입니다. 층 그림의 앞 두 층은 Flash가 순수 SWA, Pro가 HCA입니다(§4.2.1).
11. 장 26 제목 "decode 처리량을 8배": 8.00배는 FP8 decode의 sparse attention kernel TFLOP/s이고, 원문은 이 값을 MQA·block·lookahead로 나누지 않았습니다(2612.07395 Fig. 13). lookahead의 목적은 offload 중 KV 로드를 겹치는 것입니다.
12. 장 27·28 MSA 대비 구도("토큰 점수를 묶는 대신", "pool을 채점 앞으로 옮겨"): QSA 원문은 DSA와 IndexShare만 대비하고, MSA 대비는 survey 구도입니다(2608.30320 §2.1.2; 2609.39661 §4.3.2). "모든 head가 한 선택 공유"의 출처도 survey입니다.
13. 장 30 제목 "IndexCache와 CSA2는 인접 layer의 선택이 겹쳐": 70~100%는 IndexCache 측정값(30B DSA, 200K)이고 CSA2 원문은 겹침을 근거로 들지 않습니다(2609.19969 §2.3).
14. 장 31: 제목의 "채점 범위를 상수로"는 decoder Reindex layer에만 해당하고 첫 Full layer는 전 범위를 채점합니다. 표의 Reuse 행은 "indexer Q·점수를 계산하지 않음"이 원문 표현입니다(§2.3.1·§2.3.2).
15. 장 34: MiniMax-M3 "60 layer 중 57"의 출처 arXiv:2609.39661은 M3 보고서가 아니라 survey이고, 값은 HF `MiniMaxAI/MiniMax-M3` config로도 맞습니다. "GLM-5.2 IndexShare = IndexCache"는 IndexCache 원문에 없고 survey §4.4.2와 QSA 원문의 인용이 근거입니다.
16. 장 5 계보도: SWA → Gemma 화살표는 원문 근거가 약합니다(Gemma 2는 local-global을 Beltagy 2020에서 가져왔다고 씀). IndexCache → QSA 화살표가 빠졌습니다.

vault 노트 쪽 정정 후보도 하나 있습니다. [LF] "절제 연구가 진실을 드러냄" 절은 Table 10의 −8.3을 global attention 단독 제거 효과로 해석하지만, 원문 행은 global projection과 global attention을 함께 없앤 결과이고 단위는 acc %p입니다.

## 6. 반영 기록 (2026-12-22)

B안대로 40장으로 재구성했습니다. 장 번호는 `render/dark-NN.png` 순서입니다.

| 논문 | 장 | ①② 위치 | ④⑤ 위치 |
|---|---|---|---|
| Sparse Transformer | 7 · 8 | 7 아래 띠 | 8 아래 띠 |
| Longformer | (9 공유 유도) · 10 | 10 | 10 |
| BigBird | (9 공유 유도) · 11 | 11 | 11 |
| Mistral SWA | 12 · 13 | 12 | 13 |
| StreamingLLM | 14 · 15 | 14(제목을 통념 형식으로) | 15 |
| Gemma 2 → 3 | 16 · 17 | 16 | 17 |
| NSA | 18(통념 장) · 19 · 20 | 18 오른쪽 카드 | 20 |
| MoBA | 21 · 22 | 21 | 22 |
| DSA | 23 · 24 | 23 | 24 |
| DeepSeek-V4 CSA/HCA | 25 · 26 | 25 | 26 |
| MSA | (27 공유 유도) · 28 | 28 | 28 |
| MSA2 | (27 공유 유도) · 29 | 29 | 29 |
| QSA | 30 · 31 | 30 | 31 |
| IndexCache | (33 공유 유도) · 34 | 34 | 34 |
| CSA2 | (33 공유 유도) · 35 | 35 | 35 |

정정 16건의 반영 위치: 1은 장 4 각주, 2는 장 9 해설, 3은 장 11 제목 · ② · 해설, 4는 장 12 식과 장 13 ⑤, 5는 장 14 ①(full attention으로 학습한 모델에 window cache), 6은 장 17 제목 · 막대 라벨, 7은 장 20 제목 · 각주 · 해설, 8은 장 23 해설 삭제와 비교용 표시, 9는 장 25 식 · 각주, 10은 장 26 제목 · 각주, 11은 장 29 제목 · 각주, 12는 장 30 첫 줄을 DSA로 바꾸고 장 31에서 MSA 행과 "모든 head 공유" 문장을 뺌, 13은 장 33 제목 · 식 라벨, 14는 장 35 그림 라벨 · 표 Reuse 행, 15는 장 38 각주, 16은 장 5 계보도입니다.

계보도는 화살표마다 앞 논문의 남은 한계나 뒤 논문 ①의 출처를 라벨로 답니다. 원문 관계에 맞춰 Gemma는 Longformer에서, NSA는 추론 시 sparse(H2O · Quest · MInference, 점선 노드)에서, MoBA는 추론 시 sparse와 StreamingLLM(sink · window)에서, QSA는 DSA와 IndexCache에서 들어옵니다. SWA → Gemma 화살표는 뺐습니다.

화면에서 뺀 것: 장 22 해설의 Kimi 배포(미확인), MSA2 장의 MSA · MSA2 구성 비교표(core · block · indexer, 장 27 그림과 ②가 같은 내용을 보임), Gemma 3 출시 모델의 KV 부담(12B 약 62%, 27B 약 35%, 원문 표에서 계산한 값이라 각주 계산식이 필요해 뺌), DSA ④의 V3.2-Exp 보고서 수치 표(원문 미대조), BigBird ④의 Random 단독 행(60.1 / 83.0 / 80.2). ④⑤로 옮긴 해설(Sparse Transformer 한계, Mistral 속도, StreamingLLM sink 이유, Gemma ablation, QSA 품질, CSA2 장의 IndexCache 속도)은 해설에서 지웠습니다.

vault 노트 정정 후보([LF] Table 10 −8.3의 해석)는 deck 밖이라 반영하지 않았습니다.
