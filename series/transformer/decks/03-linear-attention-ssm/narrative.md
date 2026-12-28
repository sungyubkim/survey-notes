# Linear Attention / SSM deck 논문 서사 진단 (2026-12-22)

이 파일은 deck을 고치기 전에 사용자가 확인할 진단표와 서사 표입니다. 기준은 `../PRINCIPLES.md`의 "## 논문 서사" 절이고, 다섯 박자는 ①문제 ②핵심 통찰 ③방법 ④근거 ⑤남은 한계입니다. 1~5절은 고치기 전(54장) 기준이고, 사용자가 2026-12-22에 4절 B안을 승인해 같은 날 deck에 반영했습니다. 반영 결과와 새 장 번호는 6절에 있습니다.

결론부터 적습니다.

- 핵심 논문 12편 가운데 화면만 읽고 ①②④를 모두 답할 수 있는 논문은 없습니다. deck은 거의 모든 장을 ③(식 유도와 그림)에 썼습니다. ①이 화면에 온전히 있는 논문은 Linear Transformer 1편이고, ④가 조건과 함께 있는 논문은 Gated DeltaNet-2 1편입니다. ⑤가 온전히 있는 논문은 없습니다.
- 계보도 화살표 11개 중 연결 rubric을 통과하는 화살표는 2개(LT → DeltaNet, DeltaNet → GDN)입니다. 계보도의 LT → GLA와 Mamba → Mamba-3는 출발점이 원문 관계와 다릅니다. GLA는 RetNet의 고정 감쇠를 문제로 지목하고(arXiv:2312.06635 §1), Mamba-3는 Mamba-2의 한계에서 출발합니다(arXiv:2603.15569 §1).
- 단독 장 1순위는 Kimi Linear입니다. 원문이 "linear attention은 짧은 문맥에서도 softmax attention보다 못했다"는 통념을 §1에 적고, 같은 구조·recipe·1.4T token의 통제 비교로 full attention(MLA)을 앞섭니다.
- 장 구성은 54장에서 65장으로 늘리는 안을 추천합니다(4절).

## 0. 표기와 근거 약어

장 번호는 `deck.src.js`의 장 순서(54장)입니다. `render/`의 png는 51장으로 마지막 수정 전에 렌더한 묶음이라 번호가 어긋날 수 있습니다.

상태 값은 예시 문서(`../10-speculative-decoding/narrative.md`)와 같은 네 값입니다.

- 있음: 그 논문의 장 화면 본문(그림·카드·각주 포함)에 그 박자가 rubric 조건대로 있습니다.
- 부분: 화면에 있으나 조건이 빠졌습니다. ①은 앞 방법의 성질을 대비로만 보이고 막힌 지점으로 쓰지 않은 경우, ④는 조건이 없거나 원문의 통제 비교를 쓰지 않은 경우입니다.
- 해설에만: cue(해설)에만 있습니다.
- 없음: 화면과 해설 어디에도 없습니다.

근거 약어(vault 루트 `<vault>/` 기준):

| 약어 | 경로 |
|---|---|
| [LT] | `Architectures/Attention/Subquadratic-Linear/Transformers-are-RNNs-Fast-Autoregressive-Transformers-with-Linear-Attention.md` |
| [S4] | `Architectures/SSM-Recurrent/Efficiently-Modeling-Long-Sequences-with-Structured-State-Spaces.md` |
| [RET] | `Architectures/SSM-Recurrent/Retentive-Network-A-Successor-to-Transformer-for-Large-Language-Models.md` |
| [MB] | `Architectures/SSM-Recurrent/Mamba.md` |
| [GLA] | `Architectures/SSM-Recurrent/Gated-Linear-Attention-Transformers-with-Hardware-Efficient-Training.md` |
| [SSD] | `Architectures/SSM-Recurrent/Transformers-are-SSMs-Generalized-Models-and-Efficient-Algorithms-Through-Structured-State-Space-Duality.md` |
| [DN] | `Architectures/Attention/Subquadratic-Linear/Parallelizing-Linear-Transformers-with-the-Delta-Rule-over-Sequence-Length.md` |
| [GDN] | `Architectures/Attention/Subquadratic-Linear/Gated-DeltaNet.md` |
| [KL] | `Architectures/Attention/Subquadratic-Linear/Kimi-Linear-An-Expressive-Efficient-Attention-Architecture.md` |
| [M3] | `Architectures/SSM-Recurrent/Mamba-3-Improved-Sequence-Modeling-using-State-Space-Principles.md` |
| [GDN2] | `Architectures/Attention/Subquadratic-Linear/Gated-DeltaNet-2-Decoupling-Erase-and-Write-in-Linear-Attention.md` |
| [TTR] | `Architectures/Test-Time-Training/Test-time-Regression-A-Unifying-Framework-for-Designing-Sequence-Models-with-Associative-Memory.md` |
| [K3] | `Models/Moonshot/Kimi-K3-Open-Frontier-Intelligence.md` |

①과 ④는 모두 arXiv 원문(HTML 또는 PDF)으로 확인했고, 서사 표의 절·표 번호는 원문 번호입니다. Schlag 2021(arXiv:2102.11174)과 Zoology(arXiv:2312.04927)는 vault 노트가 없어 원문만 읽었습니다.

## 1. 진단표

"들어오는 화살표"는 계보도(장 3)에서 이 논문으로 들어오는 화살표의 연결 rubric 판정입니다. PASS는 뒤 논문의 ①이 화면에서 앞 논문의 ⑤를 이어받거나 출처를 밝힌 경우입니다.

| 논문 | 장 | ① | ② | ④ | ⑤ | 현재 화면 문구 요약 | 들어오는 화살표 판정 |
|---|---|---|---|---|---|---|---|
| Linear Transformer (2020) | 7~9 (개요 4·5) | 있음 | 있음 | 없음 | 부분 | ①: 장 7 제목 "가중치에 q_t가 있어 매번 다시 더합니다", 장 4·5 KV cache가 문맥 32K에서 상태의 512배. ②: 장 7 "φ(q_t)가 합 밖으로 나와 한 항만 더함", 장 9 "곱하는 순서를 바꿔 [N,N] 중간 텐서를 없앴습니다". ④: 결과 수치 없음(원문 Table 1·3 미사용). ⑤: LT 장에는 없고, 뒤 논문 장 10 "모든 항이 같은 무게로 남음"과 장 37 "옛 값이 섞여 남음" underbrace에만 있음. softmax 대비 품질 격차는 어디에도 없음 | (출발점) |
| S4 (2021) | 16~24 | 부분 | 있음 | 해설에만 | 해설에만 | ①: 장 21 "거듭제곱 L번 O(N²L), HiPPO 대각화 불안정"이 있으나 S4의 여섯째 장이고, 원문이 앞세운 장거리 의존 실패(Path-X)와 LSSL이라는 출처가 없음. ②: 장 22 제목 "정규 행렬에서 랭크 1 항 하나를 뺀 꼴", 장 23·24. ④: 장 20 cue "정확도는 NPLR이 아니라 HiPPO 초기화에서"(수치 없음, Table 2 LSSL 대비 통제 비교 미사용). ⑤: 장 17 cue "LTI여야 커널로 묶임. Mamba는 이 조건을 깹니다", 장 16 cue | (출발점) |
| RetNet (2023) | 10~12 | 없음 | 부분 | 없음 | 해설에만 | ②: 장 12 "같은 식을 세 순서로 계산"(세 형태가 학습 병렬·O(1) 추론을 함께 준다는 문장 없음). 장 10·11 제목은 방법. ⑤: 장 10 cue "γ가 입력과 무관한 상수라 무엇을 잊을지 고를 수 없습니다(다음: GLA)" | LT → RetNet: FAIL(장 10 underbrace가 LT의 균일 누적을 대비로만 보임. 원문 ①인 impossible triangle 없음) |
| GLA (2023) | 13~15 | 해설에만 | 있음 | 없음 | 없음 | ①: RetNet 장 cue가 넘겨줄 뿐, 원문 ①(softmax 대비 성능 격차, I/O를 고려하지 않은 느린 구현)은 없음. ②: 장 13 제목 "누적 감쇠를 q, k에 흡수해 행렬곱을 지킵니다". ④: Table 4 감쇠 ablation 미사용 | LT → GLA: FAIL(화살표 출발점부터 원문과 다름. 장 13 유도와 원문 §1은 RetNet에서 출발) |
| Mamba (2023) | 25~29 | 해설에만 | 있음 | 없음 | 없음 | ①: 장 25 cue "S4는 LTI라 내용 기반 선택을 못 했습니다". ②: 장 25 제목 "입력 의존으로 바꿔 내용에 따라 고르지만 고정 커널은 잃습니다", 장 26·28. ④: 장 29의 "I/O 약 12분의 1"은 deck이 예시 구성으로 계산한 값이고 원문 근거가 아님(Table 1 S4 → S6 통제 비교 미사용) | S4 → Mamba: FAIL(S4의 LTI 한계가 해설에만 있음) |
| Mamba-2 / SSD (2024) | 30~32 | 없음 | 있음 | 없음 | 없음 | ②: 장 30·31 제목 "감쇠를 스칼라로 줄여 masked attention 꼴로", 장 31 비용 카드 "대부분이 행렬곱(tensor core)". ①: Mamba scan이 행렬곱 장치를 못 쓴다는 문장 없음 | Mamba → Mamba-2: FAIL |
| Mamba-3 (2026) | 33~36 | 부분 | 있음 | 부분 | 없음 | ①: 장 33 "parity 같은 상태 추적을 풉니다"(푼 것만 있고 Mamba-2가 못 했다는 문장 없음), 장 36 cue "decode는 바이트에 묶여 있어"(해설). ②: 장 35·36 제목(회전 = RoPE, MIMO가 산술 강도를 올림). ④: 장 33 제목 "절반 상태로 Mamba-2와 같은 perplexity"(조건 없음), cue "GDN 대비 SISO +0.6, MIMO +1.8(1.5B)"(해설), Table 5 ablation 미사용 | Mamba → Mamba-3: FAIL(출발점이 Mamba-2여야 함. Mamba-2 ⑤ 없음) |
| DeltaNet 병렬화 (2024) | 37~40 | 부분 | 있음 | 없음 | 해설에만 | ①: 장 37 underbrace "옛 값이 섞여 남음", 장 38 "읽기 (1, 2): 두 값이 섞임"으로 delta rule(2021)의 문제는 그림으로 있음. 2024 논문 자신의 문제(원 DeltaNet 학습이 순차라 규모를 못 키움)는 없음. ②: 장 40 제목 "rank-1 전이를 곱해도 항상 I − KᵀW 꼴". ⑤: 장 38 cue "key가 겹치면 완전히 지워지지 않습니다" | LT → DN: PASS(장 37 underbrace가 LT 더하기 쓰기의 섞임을 보이고, 계보도 라벨 "delta rule (2021)"이 출처를 밝힘) |
| Gated DeltaNet (2024) | 41·42 | 부분 | 있음 | 없음 | 없음 | ①: 장 41 제목 "다시 오지 않는 key도 지울 수 있게"(DeltaNet 쪽 한계만. Mamba-2 쪽 "모든 연관을 균일하게 감쇠"는 underbrace "상태 전체를 줄임"으로 대비만). ②: 장 42 제목 "전체를 바래는 α_t와 한 방향만 고치는 delta를 한 식에" | DN → GDN: PASS(약함. 장 41 제목이 DeltaNet이 못 하던 일을 밝힘). M2 → GDN: FAIL(라벨 "+ 스칼라 감쇠"는 방법이고 Mamba-2의 한계가 없음) |
| KDA / Kimi Linear (2025, Kimi K3 개선 포함) | 43~45 (K3: 44·52) | 부분 | 부분 | 부분 | 없음 | ①: 장 43 underbrace "모든 채널에 같은 비율"(대비만, 원문 "coarse head-wise forget gate" 문제 문장 없음). ②: 장 45 결속의 효율은 있으나 채널별 망각이 왜 유한 상태를 더 정밀하게 관리하는지는 없음. ④: 장 45 "chunk 커널 약 2배"(개념도 막대, batch·head·길이 조건 없음). 원문의 통제 비교(48B-A3B, 1.4T token, MLA·GDN-H 대비)는 미사용. ⑤: K3의 감쇠 하한은 장 44 비용 카드와 cue에 개선만 있고 무엇이 막혔는지 없음 | GDN → KDA: FAIL(대비만). GLA → KDA: FAIL(라벨 "+ 채널 감쇠"는 방법이고 다른 갈래에서 빌려 왔다는 출처 표기 없음) |
| Gated DeltaNet-2 (2026) | 46·47 | 부분 | 부분 | 있음 | 없음 | ①: 장 46 제목 "β_t가 맡던 두 역할을 지우는 양과 쓰는 양으로 나눴습니다"(묶여 있다는 사실만, 왜 문제인지 없음). ②: 장 47 카드 머리 "erase 쪽이 더 중요", 이유는 cue에만. ④: 장 47 막대 full 89.8 / b-only 84.6 / w-only 71.4, 각주 1.3B·S-NIAH-3 @2K(recurrent-only·100B token 조건은 빠짐) | KDA → GDN-2: FAIL(장 46 제목이 KDA β_t의 결합을 보이나 한계로 쓰지 않음) |
| Test-time Regression (2025) | 48·49 | 없음 | 있음 | 없음 | 없음 | ②: 장 49 제목 "쓰기 규칙을 회귀를 푸는 방법의 선택으로 설명", 장 48 유도. ①: 설계가 따로따로 경험적으로 나왔다는 동기 없음 | 화살표 없음(관점 노드) |

집계는 다음과 같습니다(12편).

| 박자 | 있음 | 부분 | 해설에만 | 없음 |
|---|---|---|---|---|
| ① | 1 | 6 | 2 | 3 |
| ② | 9 | 3 | 0 | 0 |
| ④ | 1 | 2 | 1 | 8 |
| ⑤ | 0 | 1 | 3 | 8 |

화살표는 11개(LT → RetNet, LT → GLA, LT → DN, S4 → Mamba, Mamba → Mamba-2, Mamba → Mamba-3, DN → GDN, M2 → GDN, GDN → KDA, GLA → KDA, KDA → GDN-2) 중 PASS 2개입니다. GLA와 Mamba-2를 잇는 "한 식으로 합류" 점선과 KDA 아래 Kimi K3 부기는 화살표가 아니라 판정에서 뺐습니다. 화살표 라벨 두 개("+ 스칼라 감쇠", "+ 채널 감쇠")는 모두 방법을 적었고 앞 논문의 한계를 적은 라벨은 없습니다.

## 2. 서사 표

칸마다 원문 근거 위치를 적습니다. ④는 통제 비교를 먼저 적고, 없으면 "통제 비교 없음"과 headline을 적습니다. "미확인"은 원문에서 확인하지 못한 항목입니다.

### Linear Transformer (Katharopoulos 2020, arXiv:2006.16236)

| 박자 | 내용 | 근거 |
|---|---|---|
| ① | self-attention은 시간·메모리가 O(N²)라 학습이 느리고 문맥이 짧게 잘립니다. 자기회귀 추론은 step마다 비용이 현재 길이에 비례해 늘어납니다. Sparse Transformer·Reformer는 학습은 빠르게 하지만 자기회귀 추론은 가속하지 못합니다 | §1, §2.1, §3.3.2 |
| ② | 유사도를 φ(q)ᵀφ(k)로 분리하면 결합 법칙으로 Σφ(k_j)v_jᵀ를 모든 query가 공유하고, causal mask를 걸면 이 합이 누적합이 되어 attention이 고정 크기 상태를 갱신하는 RNN이 됩니다 | §3.2, §3.4 |
| ③ | φ(x) = elu(x) + 1, S_i = S_{i−1} + φ(k_i)v_iᵀ, z_i = z_{i−1} + φ(k_i) | §3.2 Eq. 7, §3.4 Eq. 16~20, 장 7~9 |
| ④ | 통제 비교: 같은 모델에서 attention만 바꿨습니다. MNIST 생성(8층·8 head, 250 epoch)에서 bits/dim은 softmax 0.621, linear 0.644이고 생성 처리량은 317배(0.45 → 142.8 images/s)입니다. WSJ 음성 인식(9층·6 head)에서 PER은 softmax 5.12, linear 8.08이고 epoch 시간은 3.3배 줄었습니다. GPU 기종은 미확인 | Table 1(§4.2.1), Table 3(§4.3) |
| ⑤ | 상태가 감쇠 없이 순수 덧셈으로 누적되고, elu 커널은 softmax를 근사하지 않아 품질 격차가 남습니다(WSJ PER 5.12 대 8.08). 후속 논문은 이 한계를 두 갈래로 인용합니다. 성능 격차는 RetNet §1("modeling capability and performance are worse than Transformers")과 GLA §1이, 더하기 쓰기의 기억 용량은 Schlag 2021 Abstract("memory capacity limitation", "purely additive outer products")가 짚습니다 | §5·Table 3, arXiv:2307.08621 §1, arXiv:2312.06635 §1, arXiv:2102.11174 Abstract |

### S4 (Gu 2021, arXiv:2111.00396)

| 박자 | 내용 | 근거 |
|---|---|---|
| ① | RNN·CNN·Transformer는 장거리 의존(LRD)용 변형을 갖고도 1만 step을 넘으면 무너지고, LRA Path-X에서는 어떤 모델도 무작위 추측보다 낫지 않습니다. HiPPO SSM(LSSL)은 LRD를 풀지만 상태 계산에 O(N²L) 연산과 O(NL) 메모리가 들고, 제안된 빠른 알고리즘은 수치적으로 불안정합니다 | Abstract, §1 첫·넷째 문단, Appendix B |
| ② | HiPPO 행렬을 정규 + 저랭크(NPLR)로 나누면 정규 부분은 유니타리로 안정하게 대각화되고 저랭크 부분은 Woodbury로 보정되어, 커널 계산이 Cauchy kernel 문제로 바뀝니다 | §1 다섯째 문단, §3.1~3.2 |
| ③ | A = Λ − PQ*. 1의 거듭제곱근에서 생성 함수를 평가하고 Woodbury 보정, Cauchy 곱으로 커널 K̄를 만든 뒤 FFT 합성곱으로 학습 | §3.2~3.3, Theorem 3, Algorithm 1, 장 16~24 |
| ④ | 계산 통제 비교: LSSL과 parameter-match한 층 하나의 forward+backward를 A100 1장에서 재면 dim 512에서 140.7ms 대 4.75ms(약 30배), 13,140MB 대 33.5MB(약 400배)입니다. 정확도 통제 비교: sCIFAR(파라미터 100K 이하, 정규화 없음)에서 초기화만 바꾸면 학습 정확도는 모두 100%인데 검증 정확도가 15%p 넘게 갈리고, 무작위 NPLR은 성능이 나오지 않습니다. 그림 속 초기화별 수치는 미확인 | Table 2(§4.1), §4.4, Fig. 3·4 |
| ⑤ | 언어 모델링에서 Transformer와 차이가 남습니다(WikiText-103 ppl 20.95 대 20.51). Mamba는 S4 계열이 LTI라 내용 기반 선택을 못 한다는 점을 문제로 인용합니다("S4 and all derivatives" LTI, Selective Copying 실패) | Appendix A "Limitations"·Table 8, arXiv:2312.00752 §1·§3.1 |

### RetNet (Sun 2023, arXiv:2307.08621)

| 박자 | 내용 | 근거 |
|---|---|---|
| ① | Transformer는 추론 때 KV cache와 step당 비용이 길이에 따라 커지고, 앞선 대안은 학습 병렬성·저비용 추론·좋은 성능 중 하나를 잃습니다. linear attention은 성능이 낮고 RWKV는 학습 병렬성을 잃습니다. 원문은 이를 "impossible triangle"이라 부릅니다 | §1, Figure 2 |
| ② | softmax를 빼고 순환 s_n = A s_{n−1} + k_nᵀv_n의 A를 대각화해 사영에 흡수하면, 같은 계산을 감쇠 행렬을 곱한 병렬 형태와 O(1) 순환 형태로 모두 쓸 수 있습니다 | §2.1 |
| ③ | Retention(X) = (QKᵀ ⊙ D)V, D_nm = γ^{n−m}, 순환 S_n = γS_{n−1} + k_nᵀv_n, chunkwise, head별 γ = 1 − 2^{−5−arange(0,h)} | §2.1 Eq. 7, §2.2 Eq. 8, 장 10~12 |
| ④ | 통제 비교: 200M(16층, hidden 1024, 10k step × 0.5M token)에서 in-domain ppl은 RetNet 26.05, γ 감쇠를 빼면 27.86, 같은 조건의 Linear Transformer 40.24입니다. headline은 6.7B·100B token에서 zero-shot 평균 69.51 대 Transformer 66.07, 7B·8k 문맥에서 디코딩 8.4배 빠르고 메모리 70% 절감입니다 | Table 6, Table 5(§3.5), Table 3, §1 |
| ⑤ | γ는 입력과 무관한 고정 상수입니다. GLA §1이 이를 "a global, data-independent decay factor"라고 문제로 인용합니다 | arXiv:2312.06635 §1 |

### GLA (Yang 2023, arXiv:2312.06635)

| 박자 | 내용 | 근거 |
|---|---|---|
| ① | linear attention은 "generally underperforms ordinary softmax attention"이고, 구현이 I/O를 고려하지 않아 최적화된 softmax보다 느립니다. RetNet은 감쇠로 격차를 줄였지만 입력과 무관한 전역 감쇠를 쓰는데, 1D RNN에서는 입력 의존 gating이 성능에 결정적이었습니다 | Abstract, §1 |
| ② | gate를 key 차원별 대각 Diag(α_t)로 제한하면 누적 감쇠가 query와 key에 원소별로 흡수되어, 입력 의존 망각을 넣어도 chunkwise 행렬곱(tensor core) 구조가 유지됩니다 | §4.1, §4.2 |
| ③ | S_t = Diag(α_t)S_{t−1} + k_tᵀv_t, α_t = σ(x_tW¹W² + b)^{1/τ}, τ = 16, FlashLinearAttention 커널 | §4.1 Eq. 3, §4.4, 장 13~15 |
| ④ | 통제 비교: 340M·7B token에서 감쇠만 바꾸면 학습 ppl이 gate 없음(linear attention) 23.21, 입력 무관 스칼라 감쇠(RetNet) 16.55, 입력 의존 스칼라 gate 15.56, GLA 14.77입니다. headline: 1.3B·100B token에서 Wiki ppl GLA 17.22, RetNet 18.64, Transformer++ 16.85 | Table 4(§5.2), Table 2 |
| ⑤ | 회상 집약 과제에서 Transformer++와 격차가 큽니다(1.3B SWDE 50.6 대 66.6, 원문 표 번호 미확인). Gated DeltaNet Abstract는 linear Transformer의 "performance in retrieval and long-context tasks has been limited"를 문제로 듭니다 | [GLA] "3.5 Table 3", arXiv:2412.06464 Abstract |

### Mamba (Gu 2023, arXiv:2312.00752)

| 박자 | 내용 | 근거 |
|---|---|---|
| ① | linear attention·gated convolution·순환 모델·구조화 SSM은 언어에서 attention만큼 성능이 나오지 않고, 원문은 그 핵심을 "inability to perform content-based reasoning"으로 봅니다. LTI 모델은 (Ā, B̄)가 시점마다 같아 간격이 무작위인 Selective Copying과 Induction Heads에서 실패합니다 | Abstract, §1, §3.1, Fig. 2 |
| ② | 시퀀스 모델링의 핵심은 문맥을 작은 상태로 압축하는 일이므로, Δ, B, C를 입력의 함수로 만들면 작은 상태를 지키면서 무엇을 담고 버릴지 고를 수 있습니다. 대가로 합성곱 모드를 잃어 하드웨어를 고려한 scan으로 계산합니다 | §3.1 마지막 문단, §3.2, §3.3.2 |
| ③ | Δ_t = softplus(Linear(x_t)), B_t, C_t = Linear_N(x_t), Ā_t = exp(Δ_t A), SRAM 융합 parallel scan, 역전파 재계산 | §3.2 Algorithm 2, §3.3.2, 장 25~29 |
| ④ | 통제 비교: 아키텍처를 고정하고 층만 S4 → S6로 바꾸면 Selective Copying(L = 4096, 2층, D = 64)에서 gate 없는 구조 18.3 → 97.0, H3 57.0 → 99.7, Mamba 56.4 → 99.8입니다. 언어 모델링(약 350M, Pile, Chinchilla token)에서 ppl은 Mamba 구조 10.54 → 8.69, H3 구조 10.30 → 8.95입니다 | Table 1(§4.1.1), Table 6(§4.6.1) |
| ⑤ | selective SSM은 합성곱 모드를 못 쓰고 행렬곱 장치를 활용하지 못해 CNN·Transformer보다 덜 효율적입니다(Mamba-2가 인용). Mamba 스스로는 7B 미만 실험과, 연속 신호에서는 선택이 LTI보다 불리할 수 있다는 점을 밝힙니다 | arXiv:2405.21060 §1·§2.1, arXiv:2312.00752 §5 |

### Mamba-2 / SSD (Dao 2024, arXiv:2405.21060)

| 박자 | 내용 | 근거 |
|---|---|---|
| ① | SSM 개발이 Transformer의 이론·하드웨어 최적화 흐름과 동떨어져 Transformer만큼 효율적으로 학습하기 어렵습니다. 구체적으로 Mamba의 selective SSM은 순환 모드로만 계산되어 "does not leverage matrix multiplication units"이고, 상태 크기 N을 키우면 scan이 선형으로 느려집니다 | §1 첫 문단, §2.1, §9.3 |
| ② | SSM은 semiseparable 행렬 곱과 같고, A를 스칼라 × 단위행렬로 제한하면 순환 형태와 attention 같은 이차 형태가 서로의 dual이 되어, 블록으로 나누면 대부분의 연산이 행렬곱이 됩니다 | Abstract, §2.4, §6 |
| ③ | A_t = a_t I, head 차원 P = 64 또는 128, chunk 길이 Q의 대각 블록은 이차 형태, 비대각 블록은 저랭크 분해(입력 → 상태, 길이 T/Q 스칼라 scan, 상태 → 출력) | §6.1~6.2, 장 30~32 |
| ④ | 통제 비교(커널): 같은 SSM 층을 A100 80GB PCIe에서 재면 N = 64에서 SSD가 Mamba 융합 scan보다 2~8배 빠르고 길이 2K부터 FlashAttention-2보다 빠릅니다. 길이 4K에서 N을 키우면 Mamba scan은 선형으로 느려지고 SSD는 거의 그대로입니다. 통제 비교(블록, 약 126~129M): Mamba-1 블록 ppl 11.76 → Mamba-2 블록 11.49. 블록 ablation의 학습 token 수는 미확인 | Fig. 10(§9.3), Table 4(§9.4.1) |
| ⑤ | Mamba-3가 문제로 인용합니다. 학습 속도·단순성을 위해 표현력을 내줘 추론 비용을 맞춘 비교에서 뒤지고, 실수 고유값 전이만 써서 parity 같은 상태 추적을 못 하며, decode 산술 강도가 낮아 하드웨어가 놉니다. Mamba-2 스스로도 SSD의 주된 제약을 A_t의 표현력으로 밝힙니다 | arXiv:2603.15569 §1·§3.2, arXiv:2405.21060 §10.1 |

### Mamba-3 (2026, arXiv:2603.15569)

| 박자 | 내용 | 근거 |
|---|---|---|
| ① | 원문은 inference-first 관점에서 Mamba-2의 세 공백을 듭니다. 학습 속도를 위해 표현력을 희생했고, parity 같은 상태 추적을 못 하며, decode 산술 강도가 SISO 약 2.5 ops/byte로 H100 bf16 행렬곱(약 295)에 크게 못 미쳐 하드웨어가 놉니다 | Abstract, §1 셋째 문단, §3.3 |
| ② | SSM 원리로 세 가지를 고칩니다. 2차 정확도 이산화(사다리꼴)는 표현력을, 복소 상태는 상태 추적을, MIMO는 상태 크기를 그대로 두고 decode 연산량을 늘려 산술 강도를 올립니다 | Abstract, §1 |
| ③ | h_t = α_t h_{t−1} + β_t B_{t−1}x_{t−1} + γ_t B_t x_t, 복소 회전 = B, C에 거는 데이터 의존 RoPE, MIMO rank R | Prop. 1~3, §3.3, 장 33~36 |
| ④ | 통제 비교: 사다리꼴은 440M·Chinchilla token에서 BC bias와 사다리꼴을 모두 빼면 ppl 16.68, 전체 15.72, λ_t = 1(Euler) 고정 15.81입니다. 복소 상태는 Parity 정확도가 Mamba-3 100.0, RoPE 없음 2.27, Mamba-2 0.90입니다. MIMO는 1.5B·FineWeb-Edu 100B token에서 파라미터를 맞추면 SISO 대비 평균 +1.2점입니다. "절반 상태로 같은 perplexity"는 MIMO 상태 64 대 Mamba-2 상태 128, 440M·2× Chinchilla token 조건입니다 | Table 5(a)·(b), Table 8(App. A.3), Table 3, §1, §4.3 Fig. 3 |
| ⑤ | 고정 크기 상태라 SWDE·FDA 같은 정보 추출에 약합니다(SISO SWDE 28.5, Mamba-2 30.7, Transformer 48.9). 원문은 선형 층이 주로 attention과 섞인 hybrid에서 쓰일 것으로 봅니다. MIMO는 학습이 느립니다 | Table 4(§4.1.2), §6, [M3] TL;DR 마지막 문단 |

### DeltaNet 병렬화 (Yang 2024, arXiv:2406.06484; delta rule은 Schlag 2021, arXiv:2102.11174)

| 박자 | 내용 | 근거 |
|---|---|---|
| ① | (delta rule, 2021) linear attention은 외적을 더하기만 해서 기억 용량에 한계가 있습니다. (2024) delta rule은 회상 과제의 약점을 고칠 후보였지만, 원 DeltaNet 학습은 길이 방향으로 병렬화되지 않는 순차 알고리즘이라 큰 모델과 데이터로 키울 방법이 없었습니다. 수치는 원문 서론에 없습니다 | arXiv:2102.11174 Abstract, arXiv:2406.06484 §1 둘째·넷째 문단 |
| ② | 전이 I − βkkᵀ가 일반화 Householder 행렬이라 chunk 안의 곱을 "항등 − 저랭크"(WY 표현)로 압축할 수 있고, 그러면 시점마다 d × d 상태를 만들지 않고 행렬곱으로 학습합니다 | §3.1, §3.2 Eq. 6·7 |
| ③ | P = I − Σ w_i k_iᵀ, UT transform T = (I + tril(diag(β)KKᵀ, −1))⁻¹diag(β), W = TK, U = TV | §3.2 Eq. 6~11, 장 37~40 |
| ④ | 통제 비교: 340M·15B token, 같은 데이터·tokenizer·상태 크기에서 DeltaNet(conv)이 GLA(conv)보다 SWDE 26.4 대 24.0, SQuAD 28.9 대 24.7, FDA 12.8 대 7.3, Wiki ppl 28.24 대 29.47입니다. 속도는 Figure 1(chunk 형태가 순환 형태보다 길이·head 차원이 클수록 빠름)이고 배수와 GPU는 미확인 | Table 1(§4), Figure 1 |
| ⑤ | 학습 속도가 GLA보다 느리고 길이 일반화가 제한되며, 저자는 원인을 명시적 감쇠가 없기 때문으로 추정합니다. Gated DeltaNet은 이를 "낡은 정보를 빠르게 지우지 못한다"는 ①로 인용합니다 | §5.3 "Limitations and Future Work", arXiv:2412.06464 §1 |

### Gated DeltaNet (Yang 2024, arXiv:2412.06464)

| 박자 | 내용 | 근거 |
|---|---|---|
| ① | Mamba-2 gating은 매 시점 "모든 key-value 연관을 균일하게 감쇠"해 특정 key를 고치지 못하고, DeltaNet은 "낡거나 무관한 정보를 빠르게 지우지 못합니다" | Abstract, §1 |
| ② | 감쇠 게이트 α_t로 기억 전체를 빠르게 비우고 delta rule로 현재 key의 값만 고치면 두 약점이 서로를 메웁니다. α_t → 1이면 DeltaNet으로 돌아갑니다 | Abstract("gating enables rapid memory erasure while the delta rule facilitates targeted updates"), §3.1 |
| ③ | S_t = α_t(I − β_t k_t k_tᵀ)S_{t−1} + β_t k_t v_tᵀ(원문은 전치 표기), 확장 WY에 누적 감쇠를 끼운 chunk 학습 | §3.1 Eq. 10, §3.3, 장 41·42 |
| ④ | 통제 비교: 1.3B·FineWeb-Edu 100B token·학습 길이 4K 동일 조건에서 Wiki ppl / 상식 추론 평균은 GDN 16.42 / 55.32, Mamba2 16.56 / 54.89, DeltaNet 17.71 / 52.14이고, S-NIAH-2 4K는 GDN 92.2, Mamba2 56.2, DeltaNet 18.6입니다. Table 3의 규모 표기는 원문 추출본에서 미확인이라 본문 문장을 따랐습니다 | Table 3, Table 2(§4) |
| ⑤ | 원문에 limitation 절이 없습니다. 후속 논문이 지적한 한계는 둘입니다. 감쇠 α_t가 head 안 모든 채널에 같은 스칼라라는 점(KDA §1 "coarse head-wise forget gate"), 지우기와 쓰기가 β_t 하나로 묶인 점(GDN-2 Abstract)입니다 | arXiv:2510.26692 §1, arXiv:2605.22791 Abstract |

### KDA / Kimi Linear (Kimi Team 2025, arXiv:2510.26692; Kimi K3 개선은 arXiv:2607.24653)

| 박자 | 내용 | 근거 |
|---|---|---|
| ① | linear attention은 짧은 문맥에서도 softmax attention보다 성능이 낮았습니다. 원문은 GDN이 Mamba-2처럼 "coarse head-wise forget gate"를 써서 유한 크기 RNN 기억을 정밀하게 조절하지 못한다고 지적합니다 | §1 둘째·넷째 문단 |
| ② | 채널마다 독립된 망각률을 두면 유한 상태를 더 정밀하게 관리하고, 전이를 DPLR의 a, b를 모두 k로 묶은 특수형으로 두면 delta rule과 일관되면서 커널도 빨라집니다 | §1, §3 첫 문단, §3.2 |
| ③ | S_t = (I − β_t k_t k_tᵀ)Diag(α_t)S_{t−1} + β_t k_t v_tᵀ, KDA 3층마다 NoPE MLA 1층 | §3 Eq. 1, §4, 장 43~45 |
| ④ | 통제 비교: 48B 총 / 3B 활성 MoE에서 MLA·GDN-H·Kimi Linear를 같은 구조·recipe로 1.4T token씩 학습하면 MMLU-Pro 47.2 / 47.9 / 51.0, RULER 128k 81.3 / 80.5 / 84.3입니다. 결속 효과는 "roughly 100%" 커널 향상(batch 1, 16 head, 최대 64K)입니다 | §5.4, Table 3, Table 5, §3.2 Fig. 2 |
| ⑤ | 원문에 limitation 절이 없습니다. GDN-2는 β_t 하나가 erase와 write를 함께 정한다는 점을, Kimi K3는 감쇠 하한이 없어 chunk 안 누적 감쇠의 역수 1/Γ가 overflow할 수 있고 그래서 diagonal tile이 "main intra-chunk bottleneck"으로 남는다는 점을 지목합니다. K3는 g_min = −5로 16-token tile의 누적 log-decay를 (−80, 0)에 묶어 BF16 Tensor Core GEMM으로 처리합니다. 이 변경만 잰 속도·품질 수치는 미확인 | arXiv:2605.22791 Abstract·§3.1, arXiv:2607.24653 §2.1.1 Eq. 5 |

### Gated DeltaNet-2 (2026, arXiv:2605.22791)

| 박자 | 내용 | 근거 |
|---|---|---|
| ① | GDN과 KDA의 delta 갱신은 스칼라 게이트 하나로 "how much old content to erase on the key side and how much new content to commit on the value side"를 함께 정합니다. 원문은 "the scalar β_t still carries two decisions that need not agree"라고 씁니다 | Abstract, §1, §3.1 |
| ② | erase는 key 축, write는 value 축에서 일어나므로 둘을 묶는 것은 "a restriction of the update, not a requirement of the delta rule"이고, 두 게이트를 채널 단위로 분리할 수 있습니다 | §1, §3.1 |
| ③ | S_t = (I − k_t(b_t ⊙ k_t)ᵀ)Diag(α_t)S_{t−1} + k_t(w_t ⊙ v_t)ᵀ, b_t = w_t = β_t 1이면 KDA | §3.1 Eq. 10, 장 46·47 |
| ④ | 통제 비교: 1.3B·FineWeb-Edu 100B token·recurrent-only, 파라미터 수를 같게 두고 게이트를 채널 평균으로 스칼라화하면 S-NIAH-3 @2K가 full 89.8, b-only 84.6, w-only 71.4입니다(원문 "the erase gate accounting for most of the gain"). 31.6B 총 / 3.2B 활성 hybrid를 300B token 학습하고 mixer만 바꾸면 전체 평균이 KDA보다 +1.42점입니다 | Table 6, Table 5(§4), §6 |
| ⑤ | KDA보다 throughput·decode 지연이 조금 늘고, 더 긴 문맥의 recurrent-only 모델에서 이득이 더 크리라는 기대는 실험하지 않았습니다 | NeurIPS checklist "Limitations", §4 마지막 문단 |

### Test-time Regression (Wang 2025, arXiv:2501.12352)

| 박자 | 내용 | 근거 |
|---|---|---|
| ① | 시퀀스 아키텍처가 서로 다른 연구 흐름에서 따로 나왔고, 이 "fragmented and often empirically-driven" 개발이 설계 선택을 체계적으로 이해하고 개선하는 일을 막습니다. 수치로 보인 실패 사례는 없습니다 | §1 |
| ② | 연상 기억은 key-value를 회귀로 외우고 query에서 회귀 함수를 평가해 꺼내는 두 단계이므로, 회귀 가중치·함수 클래스·최적화기 세 선택이 각 아키텍처를 정합니다 | §1, §3 |
| ③ | min Σ γ_i⁽ᵗ⁾‖v_i − m(k_i)‖², y_t = m_t(q_t). 선택에 따라 linear attention, gated 변형, DeltaNet, GDN, softmax attention이 나옵니다 | §4 Vignette 1~4, 장 48·49 |
| ④ | 대응 관계는 이론적 유도이고 언어 모델링 실험은 없습니다. 작은 합성 통제 비교만 있습니다. MQAR(층 1개, d_model = D_k = 64)에서 쌍 수 P = 64이면 linear attention과 RLS가 모두 풀고, P = 128이면 linear attention만 실패합니다. 정확도 수치는 그림에만 있어 미확인 | §6 Figure 3, §5 Figure 2 |
| ⑤ | 정확한 최소제곱 층은 역행렬이 필요해 행렬곱 하드웨어에서 비효율적이고, 범위가 QKV 구조에 한정됩니다. 이 한계를 후속 논문(MesaNet 등)이 문제로 인용했는지는 미확인 | §4, §8 |

### 후보 논문: Zoology (Arora 2023, arXiv:2312.04927)

원칙에 따라 ①②만 한 줄씩 둡니다. 장 53에서 다룹니다.

| 박자 | 내용 | 근거 |
|---|---|---|
| ① | 17개 모델(70M~1.4B, Pile)에서 gated convolution(H3·Hyena·RWKV)은 attention보다 ppl이 최대 2.1 높고, 그 격차의 82%가 연상 회상(AR Hit, 전체 token의 6.4%)에서 나옵니다. linear attention은 이 측정 대상이 아닙니다 | Abstract, §3.1 Table 1, §3.1 각주 3 |
| ② | 입력과 무관한 고정 filter로 MQAR을 풀려면 model 차원이 길이에 따라 커져야 하므로 입력 의존 sequence mixing이 필요합니다 | §1, Thm. 4.4, Prop. 4.3 |

## 3. 통념을 뒤집은 논문

| 순위 | 논문 | 통념 → 이 논문 | 원문 명시 | 단독 장 판단 |
|---|---|---|---|---|
| 1 | Kimi Linear | 통념: linear attention은 짧은 문맥에서도 softmax attention보다 못하다 → 이 논문: 48B-A3B·같은 recipe·1.4T token에서 MMLU-Pro 51.0 대 MLA 47.2, RULER 128k 84.3 대 81.3 | 명시. §1 "has historically underperformed softmax attention in language modeling, even for short sequences", Abstract "for the first time, outperforms full attention under fair comparisons" | 단독 장 1장. 통념과 같은 조건 비교가 모두 원문에 있고, 장 52의 Kimi K3 채택으로 바로 이어집니다 |
| 2 | Mamba | 통념: 아키텍처 gating(곱셈 상호작용)을 더하면 data-dependence가 생긴다 → 이 논문: gating은 시퀀스 축으로 상호작용하지 않아 선택이 아니다. Selective Copying(L = 4096)에서 gated 구조 + S4는 57.0%, gate 없는 구조 + S6는 97.0% | 명시. §4.1.1 "many previous works argue that adding architecture gating ... can endow models with 'data-dependence'" | 단독 장 후보. 같은 Table 1이 Mamba ④를 겸하므로 "Mamba 근거" 장의 제목을 통념 형식으로 쓰면 장을 따로 늘리지 않아도 됩니다 |
| 참고 | Linear Transformer | 통념: Transformer는 RNN과 근본적으로 다른 접근이다 → 이 논문: 특징 맵 내적으로 분리하면 causal attention이 RNN이 된다 | 명시. §3.4 "transformer models are considered to be a fundamentally different approach to recurrent neural networks" | 단독 장 불필요. 뒤집은 근거가 실험이 아니라 유도이고 장 7이 그 유도를 이미 보입니다. 장 7 제목에 통념을 넣는 정도면 충분합니다 |
| 참고 | Mamba-3 | 통념: 순환 모델에는 short causal convolution이 필수다 → 이 논문: 사다리꼴 이산화와 BC bias가 있으면 conv를 빼도 ppl 15.72(conv 추가 시 15.85), 440M | 명시. §1 "previously hypothesized to be essential for recurrent models" | 단독 장 불필요. Mamba-3 ④에 넣습니다 |

나머지 8편(S4, RetNet, GLA, Mamba-2, DeltaNet 병렬화, Gated DeltaNet, Gated DeltaNet-2, Test-time Regression)은 원문이 통념 문장을 세우지 않았습니다.

## 4. 장 구성 변경안

추천은 B안(65장)입니다. A안은 최소 변경 baseline입니다.

- A안(55장): Kimi Linear 통념 장 1장만 추가하고, 나머지 ①②는 각 논문 첫 장(대부분 유도 장)의 제목·카드 머리에, ④⑤는 마지막 장에 한 줄 카드로 더합니다. 계보도는 두 화살표의 출발점을 고치고 모든 화살표에 앞 논문 ⑤를 라벨로 붙입니다. 유도 장은 "산문 한두 문장 이하"와 "비교 값 6개 안팎" 원칙(brief.md 구성 지침)이 걸려 있어, 통제 비교 3~4값을 기존 그림 장에 더하면 밀도 원칙을 넘길 가능성이 큽니다.
- B안(65장): ④가 3값 이상의 통제 비교인 논문 9편에 "근거와 한계" 장을 한 장씩 더해 ④⑤를 그 장에 둡니다. S4는 ①이 여섯째 장(장 21)에 묻혀 있어 첫머리에 동기 장을 더합니다.

| 묶음 | 현재 | B안 | 바꿀 점 |
|---|---|---|---|
| 표지·결론·계보도·개요(비용·메모리·통일 표기) | 6 | 6 | 계보도: LT → GLA를 RetNet → GLA로, Mamba → Mamba-3를 Mamba-2 → Mamba-3로 고칩니다. 화살표 라벨을 앞 논문 ⑤로 바꿉니다(아래 라벨안) |
| Linear Transformer | 3 | 4 | 장 7 제목에 통념("Transformer와 RNN은 다르다")을 넣고, 근거 장에 Table 1·3(317배, PER 5.12 대 8.08)과 ⑤(감쇠 없음, 품질 격차) |
| RetNet | 3 | 4 | 장 10에 ① impossible triangle, 근거 장에 Table 6(γ 제거 26.05 → 27.86, LT 40.24)과 ⑤ |
| GLA | 3 | 4 | 장 13에 ①(성능 격차, 전역 감쇠, I/O 비인식), 근거 장에 Table 4(23.21 / 16.55 / 15.56 / 14.77)와 ⑤(회상 격차) |
| S4 | 9 | 11 | 첫머리 동기 장(Path-X, LSSL O(N²L)), 근거 장에 Table 2(30배·400배)와 HiPPO 초기화 ablation, ⑤(LTI) |
| Mamba | 5 | 6 | 장 25에 ①(Selective Copying 실패), 근거 장을 통념 제목으로("통념: gating이면 data-dependence → Mamba: gating + S4는 57%, S6는 97%") |
| Mamba-2 | 3 | 4 | 장 30에 ①(scan이 행렬곱 장치를 못 씀), 근거 장에 Fig. 10(2~8배, N에 따른 속도)과 Table 4 |
| Mamba-3 | 4 | 5 | 장 33에 ①(Mamba-2의 세 공백), 근거 장에 Table 5(a)(b)·Table 3과 ⑤(정보 추출 약점 → hybrid) |
| DeltaNet 병렬화 | 4 | 5 | 장 39에 2024 논문 ①(순차 학습), 근거 장에 Table 1(GLA 대비 회상)과 ⑤(감쇠 없음, 길이 일반화) |
| Gated DeltaNet | 2 | 3 | 장 41에 Mamba-2 쪽 ①을 더하고, 근거 장에 Table 3·Table 2(S-NIAH-2 92.2 / 56.2 / 18.6) |
| KDA / Kimi Linear | 3 | 4 | 통념 단독 장 1장(Table 3·5). 장 43에 ① "coarse head-wise gate", 장 45 "약 2배"에 조건 |
| Gated DeltaNet-2 | 2 | 2 | 장 46에 ① 원문 문장, 장 47에 recurrent-only 조건과 ⑤ 한 줄 |
| Test-time Regression | 2 | 2 | 장 48에 ①, 장 49에 ④ "통제 비교는 합성 MQAR뿐"과 ⑤ 한 줄 |
| 정리(요약표·비용·채택·한계)·마무리 | 5 | 5 | 장 53 근거 범위를 고칩니다(5절) |
| 합계 | 54 | 65 | +11 |

계보도 라벨안(앞 논문의 ⑤, 근거는 2절 각 표의 ⑤ 칸):

| 화살표 | 라벨 |
|---|---|
| LT → RetNet | 망각 없는 누적, softmax보다 낮은 성능 |
| RetNet → GLA | γ가 입력과 무관한 전역 상수 |
| LT → DeltaNet | 더하기 쓰기의 기억 용량 한계 |
| S4 → Mamba | LTI라 내용 기반 선택 불가 |
| Mamba → Mamba-2 | scan이 행렬곱 장치를 못 씀 |
| Mamba-2 → Mamba-3 | 상태 추적 불가, decode 산술 강도 약 2.5 |
| DeltaNet → GDN | 낡은 정보를 빠르게 지우지 못함 |
| Mamba-2 → GDN | 모든 연관을 균일하게 감쇠 |
| GDN → KDA | head 단위의 거친 gate |
| GLA → KDA | 다른 갈래에서 빌려 옴: 채널 감쇠(GLA) |
| KDA → GDN-2 | β_t 하나가 erase와 write를 함께 정함 |

장 수를 줄이려면 LT·RetNet·GLA의 근거 장 셋을 GLA Table 4 한 장으로 합치는 방법이 있습니다. 이 표는 같은 340M 조건에서 gate 없음(LT) → 고정 감쇠(RetNet) → 입력 의존 감쇠(GLA)를 한 줄로 비교하므로 세 논문의 연결을 한 그림으로 보입니다. 이렇게 하면 63장이 되지만, LT와 RetNet은 자기 논문의 ④가 아니라 GLA의 실험으로 입증하게 되므로 원칙의 "원 논문이 무엇으로 입증했는지"와 어긋납니다. 이 선택은 사용자 결정이 필요합니다.

## 5. 화면 정정 후보

원문 대조로 찾은 화면 사실의 정정 후보입니다. 모두 반영했고 처리 방법은 6절에 있습니다.

- 장 3 계보도: LT → GLA 화살표는 RetNet → GLA여야 합니다. 장 13 유도가 RetNet 식에서 출발하고 GLA §1도 RetNet의 전역 감쇠를 지목합니다. Mamba → Mamba-3는 Mamba-2 → Mamba-3여야 합니다(Mamba-3 §1, 장 33 비용 카드 "Mamba-2 대비").
- 장 15 각주의 chunkwise 식 O_[t] = Q_[t]S_[t−1] + (Q_[t]K_[t]ᵀ ⊙ M)V_[t], S_[t] = S_[t−1] + K_[t]ᵀV_[t]는 감쇠 없는 linear attention의 형태입니다(GLA §2.2). GLA의 gated 형태(§4.2)는 누적 감쇠 Λ, Γ가 들어갑니다. "감쇠 생략" 표기나 gated 식이 필요합니다.
- 장 15 cue "GDN·KDA 구현이 이 틀을 따릅니다": chunk 사이 상태 전달 골격만 같고, chunk 안 계산은 DeltaNet의 WY·UT transform입니다. "같은 chunk 골격을 확장했다"가 맞습니다.
- 장 25·26의 B̄_t ≈ Δ_t B_t: Mamba 원문은 ZOH 식만 씁니다. 이 근사는 공개 구현의 것이라고 Mamba-3 §3.1.1이 지적합니다. "논문은 ZOH, 구현은 Δ_t B_t"로 출처를 밝혀야 합니다.
- 장 33 제목 "절반 상태로 Mamba-2와 같은 perplexity": 조건은 MIMO 상태 64 대 Mamba-2 상태 128, 440M·2× Chinchilla token입니다(§1, §4.3 Fig. 3). 조건 없이 쓰면 SISO에도 해당하는 것처럼 읽힙니다.
- 장 34 cue "외부 short convolution을 뺄 수 있습니다": BC bias와 함께일 때입니다(Table 5(a)).
- 장 39·51 "UT 삼각 해 O(LC²) 추가": 원문은 O(LCd + Ld²)만 밝힙니다. O(LC²)는 vault 노트의 분석자 유도값이므로 화면에 "유도값"이나 "미확인" 표기가 필요합니다.
- 장 45 "chunk 커널을 약 2배 빠르게": 원문 표현은 "roughly 100%"이고 조건은 batch 1, 16 head, 최대 64K입니다(§3.2 Fig. 2).
- 장 47 GDN-2 ablation 각주: "recurrent-only, 100B token" 조건이 빠졌습니다(Table 6).
- 장 48·49 TTR 대응표 "GLA · RetNet · Mamba · Mamba-2": 원문 Vignette 2에는 원조 Mamba가 없고 Mamba-2만 있습니다. 이 대응은 역행렬을 I로 근사한 해입니다(§4 Eq. 16). vault [TTR] "2.3 비네트 2"도 Mamba를 넣어 원문과 어긋납니다.
- 장 49 cue "TTT·Titans는 회귀 모델을 MLP로, MesaNet은 한 걸음 대신 최적해로": TTR 원문에 MesaNet이 없고(최적해 쪽 인용은 mesa-layer), Titans는 이름만 나옵니다. TTT의 MLP 대응만 원문에 있습니다. 출처를 분리해야 합니다.
- 장 52 Kimi K3 층 배치 그림 "KDA 3 : Gated MLA 1 반복": 끝에 Gated MLA 1층이 더 붙어 23 × 4 + 1 = 93층(69 KDA + 24 MLA)입니다(arXiv:2607.24653 §2.1).
- 장 53 제목 "고정 상태는 쌍이 많을수록 회상이 어렵고"의 각주가 Zoology 하나입니다. Zoology의 82% 측정은 gated convolution(H3·Hyena·RWKV) 대상이고 linear attention은 측정하지 않았습니다. 고정 상태 일반의 근거로는 TTR §6 Figure 3(P = 128에서 linear attention만 실패)을 함께 달거나, Zoology의 대상 범위를 밝혀야 합니다.

## 6. 반영 결과 (2026-12-22)

사용자가 B안을 승인했고, LT·RetNet·GLA는 GLA Table 4로 합치지 않고 각자 원문으로 근거 장을 두기로 했습니다. deck은 65장이 되었습니다.

| 논문 | 장 (첫 장 ①② · 마지막 장 ④⑤) |
|---|---|
| Linear Transformer | 7~10 (7 · 10) |
| RetNet | 11~14 (11 · 14) |
| GLA | 15~18 (15 · 18) |
| S4 | 19~29 (19 동기 · 29) |
| Mamba | 30~35 (30 · 35, 제목은 통념 형식) |
| Mamba-2 / SSD | 36~39 (36 · 39) |
| Mamba-3 | 40~44 (40 · 44) |
| DeltaNet 병렬화 | 45~49 (45 · 49) |
| Gated DeltaNet | 50~52 (50 · 52) |
| KDA / Kimi Linear | 53~56 (53 · 56 통념 장) |
| Gated DeltaNet-2 | 57~58 (57 · 58) |
| Test-time Regression | 59~60 (59 · 60) |

계보도(장 3)는 화살표 출발점을 RetNet → GLA, Mamba-2 → Mamba-3로 고치고, 모든 화살표에 4절 라벨안의 앞 논문 ⑤를 달았습니다. GLA → KDA는 다른 갈래에서 빌려 온 관계라 점선으로 그렸습니다.

5절 정정 후보의 처리는 다음과 같습니다.

- 장 15 chunkwise 각주에 "감쇠를 뺀 형태(GLA는 여기에 누적 감쇠를 곱함)"를 밝히고, cue를 "chunk 사이 골격을 확장하고 chunk 안은 WY"로 고쳤습니다(새 장 17).
- Mamba의 B̄_t는 유도 장 식에서 근사를 빼고 각주에 ZOH 식과 "공개 구현은 Δ_t B_t로 근사"를 적었습니다. 예시 장은 "구현의 근사(논문은 ZOH)"로 표시했습니다(새 장 30·31).
- Mamba-3 개요 제목의 "절반 상태로 같은 perplexity"는 근거 장(44)으로 옮기고 조건(MIMO 상태 64 대 128, 440M, 2× Chinchilla)을 붙였습니다. short convolution cue에는 "BC bias와 함께"를 붙였습니다.
- DeltaNet의 O(LC²)는 원문에 없어 화면에서 빼고 원문 차수 O(LCd + Ld²)로 바꿨습니다(비용 카드, 방법별 비용 장).
- KDA 결속 "약 2배"에 "roughly 100%"와 조건(batch 1, 16 head, 최대 64K)을 붙였습니다.
- GDN-2 ablation에 recurrent-only·100B token 조건을 근거 카드에 적었습니다.
- TTR 대응표와 유도 장 라벨에서 원조 Mamba를 빼고 "역행렬을 I로 근사"를 밝혔습니다. cue는 TTT의 MLP 대응과 mesa-layer로 출처를 나눴습니다.
- Kimi K3 층 배치는 "(KDA 3 : Gated MLA 1) × 23 + Gated MLA 1 = 93층"으로 고쳤습니다.
- 한계 장(64)의 각주에 Zoology의 측정 대상(gated convolution)과 TTR §6 Figure 3을 함께 달고, Zoology의 ①②를 한 줄씩 화면에 두었습니다.

반영하면서 찾은 추가 정정입니다.

- Linear Transformer의 생성 처리량 317배는 KV cache를 쓰지 않는 softmax 대비입니다. 같은 Table 1의 stateful-softmax(KV cache 사용) 7.56 images/s 대비로는 약 19배라서 근거 장에 두 기준을 함께 그렸습니다.
- vault의 Test-time Regression 노트 "2.3 비네트 2"도 원조 Mamba를 넣어 원문과 어긋납니다. vault 노트는 이 작업에서 고치지 않았습니다.

