# Residual / Normalization deck 논문 서사 진단 (2026-12-22)

이 파일은 deck을 고치기 전에 사용자가 확인한 진단표와 서사 표입니다. 기준은 `../PRINCIPLES.md`의 "## 논문 서사" 절이고, 다섯 박자는 ①문제 ②핵심 통찰 ③방법 ④근거 ⑤남은 한계입니다. 사용자는 4절의 B안을 승인했고, deck은 2026-12-22에 이 표대로 고쳤습니다. 반영 결과는 6절에 있습니다. 1~5절의 장 번호는 고치기 전 42장 기준입니다.

결론부터 적습니다.

- 핵심 논문 14편(DeepSeek-V4는 mHC 행에, Kimi K3는 AttnRes 행에 포함) 가운데 화면만 읽고 ①②④를 모두 답할 수 있는 논문은 없습니다. ②는 8편이 화면에 있지만, ①이 화면에 온전히 있는 논문은 Pre-LN 1편이고 ④가 조건까지 갖춘 논문은 없습니다(부분 2편, 해설에만 5편). deck은 거의 모든 장을 ③(유도와 그림)에 썼습니다.
- 계보도 화살표 13개 중 연결 rubric을 통과하는 화살표는 3개(Post-LN → Pre-LN, Pre-LN → Gemma 2, HC → mHC)이고 뒤의 둘은 약한 통과입니다. 화살표 세 개는 원문 관계와 맞지 않습니다. OLMo 2는 Gemma 2가 아니라 Swin Transformer v2(Liu et al. 2021)를 출처로 밝히고, DeepNorm은 LayerScale이 아니라 Post-LN과 Admin·ReZero·Fixup을 비교 대상으로 삼으며, AttnRes가 Value Residual을 잇는다는 근거는 찾지 못했습니다.
- 통념 장 1순위는 DyT입니다. 원문이 "normalization layers ... have long been considered essential"을 Abstract·§1·§10에 명시하고, 같은 recipe에서 LN만 DyT로 바꾼 비교를 ViT부터 LLaMA 70B까지 냅니다. 2순위는 Pre-LN(Xiong 2020)의 "warmup은 필수"이고, 3순위는 Value Residual의 "hidden residual이면 초기 정보가 전달된다"입니다.
- 장 구성은 42장에서 54장으로 늘리는 B안을 추천합니다(4절). 최소안 A는 43장입니다.

## 0. 표기와 근거 약어

장 번호는 `deck.src.js`의 장 순서(42장)입니다. `render/`의 png는 테마마다 41장이라 번호가 하나 어긋날 수 있습니다.

상태 값은 예시 문서(`../10-speculative-decoding/narrative.md`, `../03-linear-attention-ssm/narrative.md`)와 같은 네 값입니다.

- 있음: 그 논문의 장 화면 본문(그림·카드·각주 포함)에 그 박자가 rubric 조건대로 있습니다.
- 부분: 화면에 있으나 조건이 빠졌습니다. ①은 방법 질문이나 앞 방법과의 대비만 있고 막힌 지점으로 쓰지 않은 경우, ②는 방법이 무엇인지만 있고 왜 되는지가 없는 경우, ④는 조건이 없거나 원문의 통제 비교를 쓰지 않은 경우입니다.
- 해설에만: cue(해설)에만 있습니다.
- 없음: 화면과 해설 어디에도 없습니다.

근거 약어(vault 루트 `<vault>/` 기준):

| 약어 | 경로 |
|---|---|
| [PLN] | `Analysis/General-Theory/On-Layer-Normalization-in-the-Transformer-Architecture.md` |
| [RMS] | `Architectures/Normalization/RMSNorm.md` |
| [G2] | `Models/Google/Gemma-2.md` |
| [PERI] | `Architectures/Normalization/Peri-LN-Revisiting-Normalization-Layer-in-the-Transformer-Architecture.md` |
| [DNET] | `Architectures/Normalization/DeepNet-Scaling-Transformers-to-1000-Layers.md` |
| [DYT] | `Architectures/Normalization/Transformers-without-Normalization-Dynamic-Tanh.md` |
| [HC] | `Architectures/Hyper-Connections/Hyper-Connections.md` |
| [MHC] | `Architectures/Hyper-Connections/mHC-Manifold-Constrained-Hyper-Connections.md` |
| [DSV4] | `Models/DeepSeek/DeepSeek-V4.md` |
| [ATR] | `Architectures/Hyper-Connections/Attention-Residuals.md` |
| [K3] | `Models/Moonshot/Kimi-K3-Open-Frontier-Intelligence.md` |

원문은 arXiv HTML로 읽었습니다. vault 노트가 없는 OLMo 2(2501.00656), ReZero(2003.04887), CaiT(2103.17239), Qwen3.8-Next(2608.30320), DenseFormer(2402.02622), Value Residual(2410.17897)과, 통념 문장을 확인한 DyT·Pre-LN·Peri-LN·DeepNet·HC·RMSNorm·Gemma 2가 대상입니다. 서사 표의 절·표 번호는 원문 번호이고, vault 노트에서 가져온 칸은 약어와 노트 절을 함께 적었습니다. HTML 페이지가 길어 일부 부록은 fetch 도구의 요약으로만 읽었고, 그런 칸은 "요약 기준"이라고 표시했습니다.

## 1. 진단표

"들어오는 화살표"는 계보도(장 5)에서 이 논문으로 들어오는 화살표의 연결 rubric 판정입니다. PASS는 뒤 논문의 ①이 화면에서 앞 논문의 ⑤를 이어받거나 출처를 밝힌 경우입니다. 계보도의 화살표에는 라벨이 하나도 없습니다.

| 논문 | 장 | ① | ② | ④ | ⑤ | 현재 화면 문구 요약 | 들어오는 화살표 판정 |
|---|---|---|---|---|---|---|---|
| Pre-LN 분석 (Xiong 2020) | 7·8 (동기 3·4) | 있음 | 있음 | 부분 | 있음 | ①: 장 3 제목 "Post-LN은 출력 쪽 gradient가 커서 warmup 없이는 학습이 무너집니다", Theorem 1 상한 카드. 실측 BLEU 8.45 대 약 34는 cue에만. ②: 장 7 제목 "LN을 branch 안으로 옮겨 identity 경로를 Norm 밖에", underbrace "LN을 안 거침", 장 8 "끝의 LN 한 번만". ④: 장 3의 Theorem 1(이론 상한)뿐이고, Pre-LN을 warmup 없이 학습한 실험 결과(§4 Fig. 4·5)는 없음. ⑤: 장 4 제목 "hidden 크기가 깊이를 따라 커집니다". 다만 ①⑤가 동기 장(3·4)에 있고 Pre-LN 장(7·8)에는 없음 | Post-LN → Pre-LN: PASS(장 3이 Post-LN의 막힌 지점을 보이고 장 7이 그 LN을 옮김) |
| Gemma 2 sandwich · Peri-LN (2024·2025) | 9·10 (동기 4) | 부분 | 있음 | 없음 | 없음 | ①: 장 9 머리 "Pre-LN의 branch 출력에 Norm을 하나 더 걸면?"(방법 질문). Pre-LN hidden 증가와 FP16 관측은 동기 장 4 카드에만. ②: 장 9 마지막 줄 "Var(h_L) ≈ Var(h_0) + Lβ_0, 깊이에 선형", 장 10 카드 "분산 증가가 깊이에 선형". ④: Peri-LN Table 1(400M~3.2B, 5 seed) 미사용. Gemma 2 원문에는 이 배치의 통제 비교가 없다는 표기도 없음 | Pre-LN → Gemma 2: PASS(약함. 장 4가 Pre-LN의 hidden 증가를 보이고 장 9 마지막 줄이 이어받으나, 그 연결은 Gemma 2가 아니라 Peri-LN의 분석이라는 출처 표기가 없음) |
| OLMo 2 (2025) | 9·10 | 부분 | 없음 | 부분 | 없음 | ①: 장 10 카드 "OLMo-0424의 잦은 loss spike 제거"(효과 문구 안에 문제가 섞임). ②: 출구 Norm이 왜 spike를 줄이는지 없음(원문도 Liu et al. 2021 인용뿐). ④: 장 10 각주 "출구 Norm 단독이 아니라 QK-Norm · z-loss · 데이터 정리 등을 함께 바꾼 결과"(조건과 수치 없음) | Gemma 2 → OLMo 2·Peri-LN: FAIL(OLMo 2는 Gemma 2에서 나오지 않음. 원문 §2.1이 Swin v2를 출처로 밝힘) |
| RMSNorm (2019) | 11·12 | 없음 | 부분 | 해설에만 | 없음 | ①: 장 11 머리 "LayerNorm의 두 통계 중 평균을 버리면?"(방법 질문). LN의 step당 비용 문제 없음. ②: 장 11 underbrace "평균이 0이면 두 식이 같음", 장 12 "크기만 맞추고 방향은 그대로"(성질만, re-scaling 불변성이 핵심이라는 가설 없음). ④: cue "LayerNorm 대비 7%~64% 빠르면서 성능은 비슷"(조건 없음) | LayerNorm → RMSNorm: FAIL |
| DyT (2025) | 13·14 | 없음 | 있음 | 없음 | 없음 | ①: 장 13 머리 "token마다 d개 원소로 구하는 RMS를 없애면?"(방법 질문). 원문 ①인 통념("Norm은 필수")이 없음. ②: 장 14 제목 "토큰마다 기울기 1/σ가 다른 직선을 모으면 Norm의 입출력은 S자", cue "깊은 층 LN에서 이 S자를 보고". ④: Table 1·4(LN 대 DyT) 미사용 | RMSNorm → DyT: FAIL(DyT ①의 출처는 RMSNorm이 아니라 통념이고 화면에 없음) |
| ReZero (2020) | 15·16 | 부분 | 있음 | 해설에만 | 없음 | ①: 장 16 제목 "32층에서 α = 1은 신호를 43억 배로"(toy 대비). 원문 ①(12층 Post-Norm이 warmup 없이 발산, 깊은 Transformer에 warmup·LN·보조 loss 필요)은 없음. ②: 장 15 제목 "학습 초기 네트워크를 항등 함수로", underbrace "깊이와 무관한 항등 함수". ④: cue "12층 enwik8에서 56% 빨리 수렴, 120층도 학습"(기준·조건 없음, 120층은 5절 정정 후보) | (출발점) |
| LayerScale / CaiT (2021) | 17·18 | 없음 | 있음 | 없음 | 없음 | ①: 장 17 머리 "ReZero의 스칼라 하나를 채널마다 다르게 두면?"(방법 질문). 원문 ①(DeiT는 18층을 넘으면 수렴하지 않고 ReZero·Fixup 원형도 수렴하지 않음) 없음. ②: 장 17 제목 "깊이에 따라 작은 값에서 시작", 장 18 제목 "채널마다 branch를 따로 열어". ④: Table 1(깊이 12~36, ReZero·Fixup·α=ε 대비) 미사용 | ReZero → LayerScale: FAIL(ReZero의 한계를 화면에 쓰지 않음) |
| DeepNorm / DeepNet (2022) | 19·20 | 부분 | 있음 | 해설에만 | 없음 | ①: 장 19 머리 "Post-LN을 그대로 두고 깊은 층의 업데이트 폭발을 막으려면?", 장 20 카드 "Post-LN(α = 1): 층마다 누적돼 O(N)". 왜 Post-LN을 지키는지(Pre-LN보다 성능이 높음)와 18층부터 발산한다는 수치는 없음. ②: 장 20 카드 "β가 v_i, w_i를, α가 분모를 맡아 상수로 묶임". ④: cue "200층 3.2B가 48층 12B M2M-100보다 BLEU 5점"(headline, 통제 비교 아님) | LayerScale → DeepNorm: FAIL(원문 관계도 아님. 5절) |
| Hyper-Connections (2024) | 21·22 | 없음 | 부분 | 없음 | 부분 | ①: 장 21 머리 "residual stream을 한 줄에서 n줄로 늘리면?"(방법 질문). 원문 ①인 Pre-Norm의 representation collapse와 Post-Norm의 gradient vanishing 사이 seesaw 없음. ②: 장 21 제목 "읽기·쓰기·섞기를 학습 행렬로"(방법만, n = 1로는 안 되고 여러 stream이 필요한 이유 없음). ④: 장 22 비용 카드(FLOPs +0.2%, 메모리 +26.1%, 파라미터 0.03%)는 비용이고 성능 근거는 없음. ⑤: 장 22 제목 "행 합에 제약이 없어 층마다 stream을 키우거나 줄일 수 있습니다"(성질로 쓰고 한계로 쓰지 않음) | (출발점. 계보도에 Pre-LN에서 오는 화살표 없음) |
| mHC (2025) + DeepSeek-V4 (2026) | 23~26 | 부분 | 있음 | 해설에만 | 부분 | ①: 장 23 머리 "HC의 H^res에 행·열 합 1 제약을 걸면?"(방법 질문). 장 25는 deck 예시 행렬로 HC가 3,583배로 커지는 그림이고, 원문 27B 관측(gain 약 3000)은 cue에만. ②: 장 23 제목 "깊이로 곱해도 커지지 않게", underbrace "곱해도 집합 안". ④: 장 25 cue "20회 근사의 mHC는 최대 약 1.6". 원문의 loss·benchmark 통제 비교(Fig. 5, Table 4) 미사용. V4 장 26에 "통제 비교 없음" 표기 없음. ⑤: 장 41 "근사 투영: 합성 gain 약 1.6"(한계 장에만) | HC → mHC: PASS(약함. 장 22 제목이 제약 없음을 보이고 장 23·25가 이어받으나, 한계가 아니라 성질로 쓰였고 원문 loss surge는 해설에만). mHC → V4: FAIL(채택 화살표. V4의 ①이 화면에 없음) |
| Gated Residuals (Qwen3.8-Next, 2026) | 27·28 | 부분 | 부분 | 해설에만 | 없음 | ①: 장 28 제목 "섞기 행렬이 빠져 블록마다 residual 상태를 한 번 덜 읽습니다"(효과로만, mHC의 막힌 지점으로 쓰지 않음). ②: 장 27 제목 "읽기는 원소별 gate, 쓰기는 스칼라로"(방법만, 읽기 해상도가 쓰기보다 중요하다는 ablation 결론 없음). ④: cue "원문 Table 5에서 GR과 mHC(dynamic)의 성능은 비슷"(모델·token 조건과 수치 없음) | mHC → GR: FAIL |
| DenseFormer (2024) | 29·30 | 없음 | 부분 | 없음 | 부분 | ①: 장 29 머리 "블록 출력을 그대로 넘기지 않고 이전 출력들과 섞으면?"(방법 질문). ②: 장 30 제목 "모든 이전 출력을 층마다 i + 1개 스칼라로 섞습니다"(방법만, 앞 특징을 여러 층에 걸쳐 나르지 않아도 된다는 통찰 없음). ④: cue "학습된 α가 먼 층을 재사용"(관찰, 통제 비교 아님). ⑤: 장 34 AttnRes 예시의 "DenseFormer: 모든 토큰 같음"(뒤 장의 대비로만) | (깊이 갈래의 출발점) |
| Value Residual / ResFormer (2024) | 31·32 | 없음 | 부분 | 없음 | 없음 | ①: 장 31 머리 "이전 층 skip을 attention의 value 경로에만 두면?"(방법 질문). 원문 ①(hidden residual이 초기 token 정보를 깊은 층까지 보존하지 못함) 없음. ②: 장 31 제목 "hidden 전체가 아니라 첫 층의 V만", 카드 "DenseFormer는 hidden을, VR은 value만"(대비만, value에 섞으면 attention 분포를 덜 해친다는 가설 없음) | DenseFormer → VR: FAIL(장 31 카드가 DenseFormer와 대비만 함. 원문 §1에는 DenseFormer식 hidden 혼합 비판이 있음) |
| Attention Residuals (2026) + Kimi K3 (2026) | 33~36 | 부분 | 있음 | 없음 | 부분 | ①: 장 33 머리 "표준 residual을 펼친 합에 attention 가중치를 걸면?"과 첫 줄 "표준 residual을 펼침"(균일 합 대비만). PreNorm dilution은 동기 장 4에만. ②: 장 33 카드 "시간 ↔ 깊이: RNN 상태를 attention으로 바꾼 것처럼". ④: Table 4 ablation, Fig. 3 scaling, Table 3 미사용. 장 36 cue의 "K2 대비 약 2.5배"는 K3 전체 변경의 합이라 AttnRes 근거가 아님. ⑤: 장 41 "입력 무관 query"(한계 장에만) | VR → AttnRes: FAIL(원문 관계 미확인). AttnRes → K3: FAIL(채택 화살표. K3의 ①이 화면에 없음) |

집계는 다음과 같습니다(14편).

| 박자 | 있음 | 부분 | 해설에만 | 없음 |
|---|---|---|---|---|
| ① | 1 | 7 | 0 | 6 |
| ② | 8 | 5 | 0 | 1 |
| ④ | 0 | 2 | 5 | 7 |
| ⑤ | 1 | 4 | 0 | 9 |

화살표는 13개(Post-LN → Pre-LN, Pre-LN → Gemma 2, Gemma 2 → OLMo 2·Peri-LN, LayerNorm → RMSNorm, RMSNorm → DyT, ReZero → LayerScale, LayerScale → DeepNorm, HC → mHC, mHC → V4, mHC → GR, DenseFormer → VR, VR → AttnRes, AttnRes → K3)이고 PASS는 3개입니다. ①⑤가 가장 많이 빠진 논문은 LayerScale, Value Residual, DyT, RMSNorm입니다(①④⑤ 모두 없음이거나 ④가 해설에만). 갈래 사이 화살표(예: Pre-LN의 hidden 증가 → HC, Pre-LN → AttnRes의 PreNorm dilution)는 계보도에 없습니다. 원문으로는 HC와 AttnRes 모두 ①을 Pre-Norm의 한계에서 시작합니다(HC Abstract·§1, [ATR] 1절).

## 2. 서사 표

칸마다 원문 근거 위치를 적습니다. ④는 통제 비교를 먼저 적고, 없으면 "통제 비교 없음"과 headline을 적습니다. "미확인"은 원문에서 확인하지 못한 항목입니다.

### Pre-LN 분석 (Xiong 2020, arXiv:2002.04745)

| 박자 | 내용 | 근거 |
|---|---|---|
| ① | Transformer 학습에는 warmup이 필수로 여겨졌고, warmup은 최적화를 늦추고 하이퍼파라미터를 늘립니다. IWSLT14 De-En에서 Post-LN을 Adam으로 warmup 없이 학습하면 BLEU가 8.45에 그치고, warmup을 쓰면 약 34입니다 | Abstract, §1, §2, §3.2 Figure 2(a) |
| ② | 초기화 시점에 Post-LN은 마지막 층 근처 gradient가 O(d√(ln d))로 L과 무관하게 커서 큰 학습률이 불안정하지만, LN을 branch 안으로 옮기면 상한이 O(d√(ln d / L))로 줄어 warmup 없이 큰 학습률을 쓸 수 있습니다 | §3.3 Theorem 1, §1 기여 문단 |
| ③ | h_{l+1} = h_l + F(LN(h_l)), 출력 앞에 최종 LN | §3.1, 장 7·8 |
| ④ | 통제 비교: IWSLT14 De-En에서 Post-LN은 warmup 4000 step, Pre-LN은 warmup 없이 같은 lr_max(5e−4)를 쓰면 Pre-LN의 9번째 epoch가 Post-LN의 15번째 epoch와 같은 validation loss·BLEU(약 34)에 도달합니다. WMT14 En-De는 "Similar observations"뿐이고 수치는 그림에만 있어 미확인입니다. BERT에서는 "40% speed-up"을 보고하지만, 본문 문장이 두 모델의 update 수(500k, 700k)를 서로 바꿔 적은 것으로 보여 방향은 Figure 5(a)로 확인이 필요합니다(미확인) | §4.1·§4.2 Figure 4, §4.3 Figure 5(a) |
| ⑤ | 원문에 한계 절이 없습니다. Pre-LN hidden 크기 상한이 층에 따라 E‖x_l‖² ≤ (1 + 3l/2)d로 커지는 것은 원문 보조정리이고(장 4 각주), 후속 논문이 이를 문제로 인용합니다. DeepNet은 Pre-LN이 수렴한 Post-LN보다 BLEU 0.5~1.0 낮다고 쓰고, Peri-LN은 "Pre-LN May Not Suffice for Training Stability"를, AttnRes는 PreNorm의 O(L) hidden 성장(dilution)을 ①로 듭니다 | [PLN] 보조정리(원문 Lemma 번호 미확인), arXiv:2203.00555 §1·§5, arXiv:2502.02732 §3.2, [ATR] 1절 |

### Gemma 2 sandwich (2024, arXiv:2408.00118) · Peri-LN (2025, arXiv:2502.02732)

| 박자 | 내용 | 근거 |
|---|---|---|
| ① | Gemma 2는 "To stabilize training"이라고만 씁니다. Peri-LN은 Pre-LN도 대규모 학습에서 불안정하다고 보고, hidden 분산이 깊이를 따라 지수적으로 커지며 3.2B Pre-LN의 상위 100개 hidden 절댓값이 0.5B token 시점에 이미 FP16 최댓값을 넘는다고 씁니다. 원문은 이를 "FP16 maximum bound"라고만 하고 65,504는 적지 않습니다 | arXiv:2408.00118 §2, arXiv:2502.02732 Abstract·§3.1·§3.2·§7.2 Figure 11 |
| ② | 출구 Norm이 각 branch가 더하는 분산을 거의 상수 β_0로 묶어 hidden 분산 증가가 깊이에 선형이 되고, 출력 Norm이 gradient에 자기 정규화 효과를 줍니다. Gemma 2는 통찰을 밝히지 않습니다 | [PERI] 2.1·2.3 (원문 Proposition 3.1, informal) |
| ③ | h_{l+1} = h_l + Norm(F(Norm(h_l))) | arXiv:2408.00118 §2 Table 1, 장 9·10 |
| ④ | Gemma 2: 통제 비교 없음. 원문 §5 Ablations는 distillation, GQA, wide 대 deep, sliding window만 다루고 Norm 배치는 다루지 않습니다. Peri-LN 통제 비교: 400M·1.5B·3.2B, DCLM-baseline 30B token, 5 seed, Pre-LN과 Peri-LN은 같은 lr 2e−3에서 벤치마크 평균이 Pre-LN 49.69 / 53.71 / 56.69, Peri-LN 51.57 / 56.55 / 58.56, Post-LN 42.45 / 45.49 / 46.45입니다. 발산한 checkpoint는 평균에서 뺐고 대부분 Pre-LN입니다 | arXiv:2408.00118 §5, arXiv:2502.02732 §4.1 Table 1 |
| ⑤ | 실험이 3.2B·30B token까지이고 DCLM-baseline 한 데이터에서만 했습니다(조건은 원문, 한계 서술은 vault 분석자). Peri-LN 원문이 스스로 밝힌 한계 절은 미확인입니다 | arXiv:2502.02732 §4.1, [PERI] Limitations |

### OLMo 2 (2025, arXiv:2501.00656)

| 박자 | 내용 | 근거 |
|---|---|---|
| ① | OLMo-0424는 loss가, 더 자주는 gradient norm이 갑자기 튀었고, gradient norm이 학습 내내 천천히 커졌으며, 큰 모델일수록 잦았습니다. 원문은 이 문제들이 겹쳐 결국 발산해 더 큰 규모 학습을 막는다고 씁니다. 실제 run의 spike 횟수는 원문에 없습니다 | §3 첫 문단, Figure 2 |
| ② | 원문은 출구 Norm이 왜 듣는지 따로 설명하지 않고 "first proposed by Liu et al. (2021) to stabilize training"(Swin Transformer v2)이라고만 씁니다. QK-Norm은 attention logit이 커지는 것을 막는다고 씁니다 | §2.1, §3.3.2 |
| ③ | h_out = h + RMSNorm(MLP(x)) 꼴로 sublayer 출력에 RMSNorm, QK-Norm, z-loss | §2.1 식 (1)·(2) |
| ④ | 출구 Norm 단독의 통제 비교 없음. 원문은 "In isolation, neither of these changes yield good results"라고 쓰고, 재배치와 QK-Norm을 함께 쓰면 gradient spike score가 0.108에서 0.069로 줄어듭니다. 이 그림의 모델 크기·token 수는 본문에서 찾지 못했습니다(미확인). spike score는 최근 1,000개 이동 평균에서 7σ 넘게 벗어난 값의 비율입니다 | §3.3.2 Figure 7, §3.2 |
| ⑤ | 재배치는 QK-Norm과 함께여야 효과가 있습니다. Fig. 2의 spike 제거는 8가지 조치(n-gram 필터, 초기화, RMSNorm, 재배치, QK-Norm, z-loss, embedding weight decay 제거, AdamW ε)와 데이터 변경을 한꺼번에 적용한 결과입니다 | §3.3.2, §3 목록, Figure 2 캡션 |

### RMSNorm (Zhang & Sennrich 2019, arXiv:1910.07467)

| 박자 | 내용 | 근거 |
|---|---|---|
| ① | LayerNorm은 step 수로는 빨리 수렴하지만 step당 계산이 늘어 이득을 깎습니다. GRU RNNSearch에서 baseline loss가 7.0일 때 LayerNorm은 같은 step 수로 5.4이지만 같은 시간으로는 5.9입니다. 원문은 이 비용이 망이 크고 깊을수록 심해진다고 씁니다 | §1, Figure 1 |
| ② | LayerNorm의 성공은 re-centering이 아니라 re-scaling 불변성 덕분이라는 가설입니다. 평균 빼기는 hidden이나 gradient의 분산을 줄이지 않으므로 버려도 되고, RMS로만 나누면 re-scaling 불변성은 그대로 남습니다 | Abstract, §1, §4 |
| ③ | ā_i = a_i / RMS(a) · g_i, RMS(a) = √(1/n Σ a_i²) | §4 식 (4), 장 11·12 |
| ④ | 통제 비교: WMT14 En-De Transformer base(300K step, V100)에서 정규화가 없으면 학습에 실패(BLEU 0)하고, newstest2014/2017 BLEU는 LayerNorm 26.6 / 27.7, RMSNorm 26.8 / 27.7, 1k step당 시간은 248초 대 231초(6.9% 단축)입니다. "7%~64%"의 64%는 이미지-캡션 검색의 pRMSNorm(63.9%)이고 RMSNorm은 40.8%입니다 | §6.1 Table 4, Abstract, Table 8 |
| ⑤ | RMSNorm은 모든 re-centering 연산에 불변이 아니고, pRMSNorm의 RMS 추정은 편향되어 작은 비율에서 gradient가 폭발합니다. Transformer에서는 순차 정규화 연산이 적어 이득이 7~9%로 작습니다. 이 한계를 DyT가 ①로 인용했는지는 미확인입니다(DyT ①의 출처는 통념) | §4.1, §5, §6.1 |

### DyT (Zhu 2025, arXiv:2503.10622)

| 박자 | 내용 | 근거 |
|---|---|---|
| ① | 통념: "Normalization layers are ubiquitous in modern neural networks and have long been considered essential", "widely regarded as crucial, if not indispensable". 원문은 이 믿음을 문제로 세웁니다 | Abstract, §1 |
| ② | 학습된 Transformer의 깊은 층 LN은 입력-출력이 tanh 같은 S자를 그립니다. 0 근처는 선형으로 두고 큰 값만 눌러 주는 이 모양을 원소별 tanh(αx)로 흉내 내면 통계를 구하지 않아도 Norm 역할이 남습니다 | Abstract, §3, Figure 2 |
| ③ | DyT(x) = γ ⊙ tanh(αx) + β, α는 학습 스칼라 | §4, 장 13·14 |
| ④ | 통제 비교(같은 recipe·하이퍼파라미터에서 LN만 교체): ImageNet-1K top-1 ViT-B 82.3 → 82.5, ViT-L 83.1 → 83.6. LLaMA 7B(Pile 200B token) 15개 zero-shot 평균 / loss는 0.513 / 1.59 → 0.513 / 1.60이고 13B~70B도 같은 수준입니다. Norm 제거 대안과 비교하면 ViT-B에서 Fixup 77.2, SkipInit 74.1, σReparam 82.5, DyT 82.8입니다 | Table 1, Table 4, Table 9 |
| ⑤ | ResNet 같은 고전 망에서는 BatchNorm을 바로 대체하지 못합니다(ResNet-50 76.2 대 68.9, 요약 기준). 제대로 compile하면 Norm 모델보다 빠르지 않습니다. LLM에서는 α_0를 폭에 맞춰 조정하고 embedding 뒤에 스칼라를 더해야 합니다 | §9, Appendix D Table 16, §7 Table 10·11, §5 |

### ReZero (Bachlechner 2020, arXiv:2003.04887)

| 박자 | 내용 | 근거 |
|---|---|---|
| ① | 깊은 망은 신호 전파가 비효율적이라 gradient가 r^L 비율로 소실·폭발하고, 깊은 Transformer는 지금까지 큰 계산 예산이나 보조 loss가 필요했습니다. 12층 Post-Norm Transformer는 warmup 없이 발산합니다 | Abstract, §2, §2.3, §6.2 Table 3 |
| ② | branch에 0으로 초기화한 α를 곱하면 초기 망이 항등 함수라 dynamical isometry를 자명하게 만족하고, toy 모델에서 α = 0이면 학습률이 깊이에 다항식으로만 줄어듭니다(α = 1이면 지수적으로 작아져야 함) | §3, §3.1 식 (5)~(8) |
| ③ | x_{i+1} = x_i + α_i F(x_i), α_i = 0 초기화 | §3 식 (1)·(4), 장 15·16 |
| ④ | 통제 비교: 12층 Transformer를 enwiki8에서 1.2 BPB까지 학습하는 iteration 수는 Post-Norm + warmup 13,690, Pre-Norm 17,765, ReZero α = 1 14,506, ReZero α = 0 8,800(1.56배)이고 Post-Norm은 warmup 없이 발산합니다. 64층에서는 Transformer·warmup·α = 1이 모두 발산하고 α = 0만 1.11 BPB에 도달합니다 | §6.2 Table 3(본문은 "Table 4"로 잘못 지칭), §6.3 Table 4 |
| ⑤ | residual 가중치에는 작고 일정한 학습률을 써야 하고 아니면 쉽게 발산합니다. LayerScale은 ReZero 원형이 깊은 ViT에서 하이퍼파라미터를 조정해도 수렴하지 않는다고 쓰고, DeepNet은 ReZero가 half precision 18L-18L에서 발산했다고 보고합니다 | §5 각주, arXiv:2103.17239 §2, arXiv:2203.00555 §5 Table 1 |

### LayerScale / CaiT (Touvron 2021, arXiv:2103.17239)

| 박자 | 내용 | 근거 |
|---|---|---|
| ① | ImageNet만으로 학습하면 깊은 ViT가 이득이 없다는 관찰입니다. DeiT 절차는 하이퍼파라미터를 조정하지 않으면 18층을 넘어 수렴하지 않고(DeiT-S 24·36층 학습 실패), post-normalization으로는 수렴하지 않으며, ReZero·Fixup 원형은 조정해도 수렴하지 않습니다 | §2, §4.1, Table 1 |
| ② | 대각 계수를 작은 값으로 초기화해 처음에 각 branch의 기여를 작게 두고, 그 계수를 채널마다 따로 두는 자유도가 기존 스칼라 방식보다 결정적인 이점이라고 원문은 씁니다. 원문은 이득이 주로 최적화 쪽이라고 가정합니다 | §2 "Our proposal LayerScale", §4.1.3 |
| ③ | x'_l = x_l + diag(λ_{l,1}, …, λ_{l,d}) × SA(η(x_l)), ε = 0.1(깊이 18까지), 10⁻⁵(24), 10⁻⁶(더 깊으면) | §2 식 (4), 장 17·18 |
| ④ | 통제 비교: ImageNet-1K DeiT-S 300 epoch top-1에서 깊이 36의 결과는 drop rate 조정 81.9, ReZero 81.6, T-Fixup 82.1, Fixup 82.4, 같은 ε의 스칼라 α = ε 81.6, LayerScale 82.9입니다. 비교 방법에는 LN과 warmup을 다시 넣었습니다. 깊이 36에서 residual branch norm은 주 경로 norm의 평균 20%입니다 | §4.1.2 Table 1, §4.1.3 Figure 4 |
| ⑤ | LayerScale 가중치는 앞 행렬에 합칠 수 있어 표현력을 더하지 않고, drop rate 공식은 다른 폭으로 일반화되지 않습니다. 이 한계를 후속 논문이 문제로 인용했는지는 미확인입니다 | §2, §4.1.2 |

### DeepNorm / DeepNet (Wang 2022, arXiv:2203.00555)

| 박자 | 내용 | 근거 |
|---|---|---|
| ① | Pre-LN은 Post-LN보다 안정하지만 아래층 gradient가 커서 성능이 떨어지고, Post-LN은 깊어지면 학습이 불안정합니다. 기존 방법 중 1,000층까지 간 것은 없습니다. WMT-17 En-De에서 vanilla Post-LN은 18L-18L부터 발산합니다 | Abstract, §1, §5 Table 1 |
| ② | Post-LN의 불안정은 초기 학습의 모델 업데이트 폭발에서 오므로, skip을 α배로 키우고 일부 가중치 초기화를 β배로 줄이면 업데이트 상한이 깊이와 무관한 상수로 묶여 Post-LN의 성능과 Pre-LN의 안정성을 함께 얻습니다 | Abstract, §3·§4 ([DNET] 2절) |
| ③ | x_{l+1} = LN(αx_l + G(x_l)), decoder-only M층은 α = (2M)^{1/4}, β = (8M)^{−1/4} | §4, [DNET] 표, 장 19·20 |
| ④ | 통제 비교: WMT-17 En-De base 크기, 모든 방법 같은 하이퍼파라미터에서 BLEU(6L / 18L / 50L / 100L)는 Post-LN 28.1 / 발산, Admin 27.9 / 28.8 / 발산, ReZero 26.9 / 발산, Pre-LN 27.0 / 28.1 / 28.0 / 27.4, DeepNet 27.8 / 28.8 / 29.0 / 28.9입니다. headline: 7,482 번역 방향에서 200층 3.2B가 48층 12B M2M-100보다 BLEU 5점 높습니다 | §5 Table 1, Abstract, Table 3 |
| ⑤ | 실험은 모두 기계 번역입니다(Table 1~3). 원문이 밝힌 한계 절은 미확인이고, 깊이에 따른 이득이 포화된다는 평가는 vault 분석자의 것입니다 | Table 1~3, [DNET] Limitations |

### Hyper-Connections (Zhu 2024, arXiv:2409.19606)

| 박자 | 내용 | 근거 |
|---|---|---|
| ① | residual 변형들은 gradient vanishing과 representation collapse 사이의 seesaw에 놓입니다. Pre-Norm은 깊은 층 표현이 서로 비슷해지고(collapse), Post-Norm은 gradient vanishing을 다시 부릅니다. 원문 표현은 "two ends of a seesaw"입니다 | Abstract, §1 |
| ② | 연결 강도를 설계자가 고정하지 않고 망이 학습하게 하고, stream을 여러 개 두어야 장거리 보존과 지역 변환을 나눠 맡을 수 있습니다. n = 1이면 seesaw를 벗어나지 못합니다 | §1, §3, Table 1(DHC×1) |
| ③ | x_{l+1} = H^res x_l + H^post⊤ F(H^pre x_l), 정적 SHC와 입력 의존 DHC | §2, 장 21·22 |
| ④ | 통제 비교: OLMo-1B, 500B token에서 V2 loss / V3 loss / downstream 평균은 baseline 2.811 / 2.544 / 62.5, DHC×4 2.781 / 2.515 / 63.8이고 DHC×1은 2.819로 baseline보다 나쁩니다. OLMoE-1B-7B에서는 같은 loss에 1.8배 빨리 도달하고 ARC-C가 41.8 → 47.8입니다 | Table 1·2, Table 6, Figure 1 |
| ⑤ | 메모리가 n = 4에서 OLMo-1B 41.11GB → 51.86GB(+26.1%)로 늘어납니다(요약 기준). mHC는 HC의 제약 없는 H^res가 27B에서 약 12k step 부근 loss surge와 합성 gain 약 3000을 일으킨다는 점을 ①로 인용합니다 | Table 9, arXiv:2512.24880 §1, Figure 2·3 ([MHC] 3.3·3.4) |

### mHC (DeepSeek 2025, arXiv:2512.24880) + DeepSeek-V4 (2026, arXiv:2606.19348)

| 박자 | 내용 | 근거 |
|---|---|---|
| ① | HC에서 H^res가 제약 없는 학습 행렬이면 층 사이 직접 경로가 항등이 아니라 합성 행렬 ∏H^res가 됩니다. 27B에서 HC는 약 12k step 부근 loss surge와 gradient norm 불안정을 보이고, 합성 매핑의 Amax gain이 약 3000까지 오릅니다 | §1, Figure 2, Figure 3 ([MHC] 1절, 3.3·3.4) |
| ② | H^res를 doubly stochastic 행렬 집합(Birkhoff polytope)에 두면 spectral norm ≤ 1이고 곱해도 집합 안에 남아, 깊이로 합성해도 신호 평균과 gradient가 보존됩니다. 원문 ablation에서 HC 이득의 대부분은 H^res에서 나오므로 이 행렬을 지켜야 합니다 | §3, Table 1([MHC] 3.1: H^res만 켜도 −0.022, 셋 다 −0.027) |
| ③ | H^res = Sinkhorn-Knopp(exp(H̃^res)) 20회, H^pre = σ(·), H^post = 2σ(·) | §3, 장 23·24 |
| ④ | 통제 비교: 27B(DeepSeek-V3 계열 MoE, n = 4)에서 baseline 대비 최종 loss −0.021이고 HC와 달리 gradient norm이 baseline처럼 안정합니다. BBH는 baseline 43.8, HC 48.9, mHC 51.0, DROP은 47.0 / 51.6 / 53.9입니다. 20회 근사의 합성 gain은 최대 약 1.6입니다. 학습 시간 오버헤드는 n = 4에서 6.7%입니다. DeepSeek-V4: 통제 비교 없음(mHC 대 HC, on/off 비교를 싣지 않음). headline은 1.6T / 49B(Pro)와 284B / 13B(Flash)에 n = 4, Sinkhorn 20회를 적용하고 오버헤드를 1F1B 단계의 6.7%로 묶었다는 것입니다 | Figure 5, Table 4, Figure 7 ([MHC] 3.5~3.8), [DSV4] 2.3.1·Limitations 1 |
| ⑤ | 유한 반복이라 합성 gain이 1이 아니라 약 1.6이고, n = 4와 20회만 중심으로 봤습니다(조건은 원문, 서술은 vault 분석자). Gated Residuals는 H^res가 블록마다 residual 상태를 한 번 더 읽어 메모리 트래픽을 늘리고 별도 제약이 필요해 불안정의 원인이 될 수 있다는 점을 ①로 듭니다 | Figure 7, [MHC] Limitations 2, arXiv:2608.30320 §2.2 |

### Gated Residuals (Qwen3.8-Next, 2026, arXiv:2608.30320)

| 박자 | 내용 | 근거 |
|---|---|---|
| ① | 넓힌 stream에서 decode는 메모리 트래픽이 지배하는데, H^res는 블록마다 residual 상태 전체를 한 번 더 읽습니다. 또 H^res는 별도 제약이 필요해 불안정의 원인이 될 수 있습니다. 원문은 HC·mHC를 틀렸다고 하지 않고 비용으로만 문제 삼습니다 | §1, §2.2 "Design Ablation" |
| ② | 읽기의 해상도가 쓰기보다 중요합니다. 읽기를 branch·채널별로 바꾸면 이득이 있고 같은 변경을 쓰기에 하면 거의 없으며, 읽기·쓰기가 충분히 표현적이면 n×n 혼합은 더 개선하지 않습니다. 이렇게 얻은 원소별 sigmoid 읽기가 GatedNorm(식 29)과 같아 둘을 한 연산으로 합칩니다 | §2.2 "Design Ablation"·"Gated Residual" |
| ③ | R̂_i = RMSNorm(R_i), G = σ(W_u SiLU(W_d vec(R̂)/n_r)), x = (1/n_r)Σ G_i ⊙ R̂_i, s = 2σ(W_w vec(R̂)/n_r), R_i' = R_i + s_i y, n_r = 4, r = d/8 | §2.2 식 (30)~(34), 장 27·28 |
| ④ | 통제 비교: 25B-A3B MoE, 560B token, n_r = 4에서 loss / 9개 벤치마크 평균은 Pre-norm 1.617 / 50.91, mHC(static) 1.596 / 52.49, mHC(dynamic) 1.594 / 54.47, GR 1.590 / 54.66입니다. 원문은 "at this scale the two perform comparably"라고 씁니다. 28층에서 GR(1.762)은 Full AttnRes(1.762)와 같은 최종 loss입니다 | §2.2 Table 5, Table 6 |
| ⑤ | 상위 2개 branch만 읽는 희소화는 사전학습 지표가 거의 같았지만 post-training 뒤 품질이 분명히 떨어졌습니다. 더 큰 n_r은 메모리 비용 때문에 탐색하지 않았고, mHC와 비슷하다는 결론은 "at this scale"에 한정됩니다. 이 한계를 후속 논문이 인용했는지는 미확인입니다 | §2.2, §5 |

### DenseFormer (Pagliardini 2024, arXiv:2402.02622)

| 박자 | 내용 | 근거 |
|---|---|---|
| ① | 깊이를 늘려도 어느 선부터 성능이 거의 오르지 않고, 큰 모델은 비용이 크며 작은 모델을 오래 학습할 데이터는 부족합니다. 표준 skip은 깊은 층이 현재 token 표현을 유지하면서 다음 token도 예측하게 강제합니다. 동기 문단에 수치는 없습니다 | §1 |
| ② | 블록마다 이전 모든 블록 출력과 embedding의 학습 가중 평균을 입력으로 주면, 앞 특징을 여러 층에 걸쳐 나르는 데 대역을 쓰지 않고 바로 재사용할 수 있습니다 | §1, §3 |
| ③ | Y_i = DWA_i = Σ_{j=0}^{i} α_{i,j} X_j, α_{i,i} = 1·나머지 0 초기화, 추가 파라미터 d(d + 3)/2 | §3, §3.1, 장 29·30 |
| ④ | 통제 비교: OpenWebText2, 40k step(약 17B token 데이터), 3 seed 평균에서 48블록·378M Transformer ppl 18.61, skip에 학습 gain만 둔 경우 18.45, DenseFormer 1×1 17.84입니다. 72블록·548M Transformer는 17.82이고, 같은 학습 시간(약 8시간)에서는 18.33 대 4×5 DenseFormer 17.87입니다 | §4 Table 1, Table 3 |
| ⑤ | 1×1 DWA는 추론 처리량이 5.94 → 4.65 BPS로 떨어지고, 작은 가중치를 15% 넘게 잘라 내면 ppl이 크게 오르며, 계산 한계로 큰 규모 실험을 못 했습니다. 후속 논문의 인용: Value Residual은 DenseFormer식 hidden 혼합이 attention 분포를 해칠 수 있다고 쓰고, AttnRes ablation에서 DenseFormer는 1.767로 baseline 1.766과 같습니다 | Table 1, §5 Figure 7, §4.1, arXiv:2410.17897 §1, [ATR] 3.4(원문 Table 4) |

### Value Residual / ResFormer (Zhou 2024, arXiv:2410.17897)

| 박자 | 내용 | 근거 |
|---|---|---|
| ① | 통념: "One common answer is that residual connections of hidden states ensure access to initial information throughout the network. However, …". 원문은 hidden residual이 초기 token 정보를 깊은 층까지 보존하지 못하고, attention이 표현을 점점 비슷하게 만드는 over-smoothing으로 token 특징이 희석된다고 봅니다 | Abstract, §1 |
| ② | 첫 층 value를 현재 층 value에 섞으면 두 value가 현재 층의 attention 행렬을 함께 쓰므로, hidden에 직접 더할 때보다 attention 분포를 덜 해친다는 가설입니다 | §1, §3.2 |
| ③ | V_n = λ_{n,1}V_1 + λ_{n,2}H_{n−1}W^V_n, Identity(λ 둘 다 0.5 고정)·Sparse(일부 층 λ_{n,1} = 0)·Learnable 변형 | §3.2 식 (5), 장 31·32 |
| ④ | 통제 비교: 82M·8층, SlimPajama 약 20B token, residual만 바꾸면 validation loss는 vanilla 2.739, hidden residual(0.5H_0 + 0.5H_n) 2.781, value residual(0.5V_1 + 0.5V_n) 2.705입니다. 같은 조건에서 DenseFormer* 2.722, Identity-ResFormer 2.712이고, 잔차를 query·key·attention 출력에 두면 2.742·2.746·2.757로 value(2.712)만 이득입니다. headline: Transformer와 같은 validation loss를 파라미터 16.11%, 학습 데이터 20.3% 적게 써서 얻습니다(82M~468M, 그림 판독값) | Table 4, Table 3, Table 6, Abstract·Figure 2 |
| ⑤ | 학습 가능한 λ는 최적이 아니라 상대 최적에 머물고, 더 큰 모델로 검증하지 못했습니다. seed 분산은 보고하지 않았습니다. AttnRes가 이 한계를 인용했는지는 미확인입니다 | Limitations 절, Table 3 |

### Attention Residuals (Kimi 2026, arXiv:2603.15031) + Kimi K3 (2026, arXiv:2607.24653)

| 박자 | 내용 | 근거 |
|---|---|---|
| ① | 표준 residual은 모든 층 출력을 같은 단위 가중치로 더하므로, PreNorm에서 hidden 크기가 깊이에 따라 O(L)로 커져 앞 층 정보가 묻히고 층마다 골라 읽을 수 없습니다(PreNorm dilution). 시퀀스 혼합과 expert routing은 입력 의존 가중치가 표준이 됐는데 깊이 방향 집계만 고정 가중치에 남아 있다고 원문은 씁니다 | §1 ([ATR] 1절) |
| ② | RNN이 시퀀스를 상태 하나로 압축하듯 residual은 깊이 방향 정보를 h_l 하나로 압축합니다. Transformer가 순환을 attention으로 바꿨듯 깊이 방향에도 attention을 두면 각 층이 이전 층 출력을 골라 읽습니다 | §1, §2 ([ATR] 1절·2.2) |
| ③ | h_l = Σ α_{i→l} v_i, α는 층별 학습 pseudo-query w_l과 RMSNorm(v_i)의 softmax, Block AttnRes는 N개 블록 합만 저장해 O(Ld) → O(Nd) | §3, §3.2 식 (5), 장 33~35 |
| ④ | 통제 비교: 16-head 모델 validation loss에서 baseline(PreNorm) 1.766, DenseFormer 1.767, mHC 1.747, Full AttnRes 1.737, Block AttnRes(S = 4) 1.746입니다. 194M~528M 활성 5개 크기의 scaling에서 5.6 PFLOP/s-days 기준 Block AttnRes 1.692 대 baseline 1.714로 약 1.25배 계산 효율입니다. Kimi Linear 48B-A3B·1.4T token에서는 GPQA-Diamond 36.9 → 44.4, MMLU 73.5 → 74.6입니다. Kimi K3: 통제 비교 없음. K2 대비 약 2.5배 scaling 효율은 KDA·AttnRes·Stable LatentMoE·데이터·recipe를 합친 값입니다 | Table 4, Figure 3, Table 3 ([ATR] 3.1·3.3·3.4), [K3] 3절 Figure 7·Limitations 1 |
| ⑤ | pseudo-query가 입력과 무관합니다. ablation에서 입력 의존 query가 1.731로 더 낮았지만 순차 메모리 접근이 필요해 채택하지 않았습니다. 대규모 실험은 Kimi Linear 한 구조에서만 했습니다(조건은 원문, 서술은 vault 분석자) | Table 4 ([ATR] 3.4), [ATR] Limitations 1·3 |

### 후보 논문: Admin (Liu 2020, arXiv:2004.08249)

원칙에 따라 ①②만 둡니다. 원문은 읽지 않았고 조사 파일 기준입니다.

| 박자 | 내용 | 근거 |
|---|---|---|
| ① | Post-LN 불안정의 원인이 gradient 소실이 아니라는 진단입니다. 수치는 미확인입니다 | 조사 파일 3.1 4행(원문 미대조) |
| ② | residual branch 의존이 커지며 출력 변화가 증폭되므로 초기화로 그 의존을 억제합니다 | 조사 파일 3.1 4행(원문 미대조) |

## 3. 통념 장 후보

| 순위 | 논문 | 통념 → 이 논문 | 원문 명시 | 단독 장 판단 |
|---|---|---|---|---|
| 1 | DyT | 통념: Norm 층은 깊은 망 학습에 필수다 → 이 논문: 같은 recipe에서 LN을 원소별 tanh로 바꿔도 ViT-B 82.3 → 82.5, LLaMA 7B(Pile 200B token) 0.513 / 1.59 → 0.513 / 1.60 | 명시. Abstract "have long been considered essential", "challenge the conventional understanding that normalization layers are indispensable", §1 "widely regarded as crucial, if not indispensable", §10 | 단독 장 1장. 통념 문장과 통제 비교가 모두 원문에 있고, 한계(BatchNorm 대체 실패, compile 후 속도 이득 없음)도 같은 장에 둘 수 있습니다 |
| 2 | Pre-LN 분석 (Xiong 2020) | 통념: Transformer 학습에는 warmup이 필수다 → 이 논문: Pre-LN에서는 warmup 없이 같은 lr_max로 IWSLT14 9 epoch에 Post-LN 15 epoch 성능(BLEU 약 34) | 명시. Abstract "one usually needs a carefully designed learning rate warm-up stage ... shown to be crucial", §2 "essential and critical". 원문은 Post-LN에서는 통념을 인정하고 Pre-LN에서만 뒤집습니다 | 단독 장 1장. 동기 장 3이 통념 쪽(Post-LN의 warmup 의존)을 이미 보이므로, 새 장은 반례(Pre-LN 무 warmup) 쪽만 맡습니다. BERT 40%는 본문 문장 방향이 어긋나 Figure 5(a) 확인 전에는 쓰지 않습니다 |
| 3 | Value Residual | 통념: hidden residual이면 초기 정보가 깊은 층까지 전달된다 → 이 논문: 82M에서 hidden residual을 더하면 2.739 → 2.781로 나빠지고 value residual은 2.705 | 명시. §1 "One common answer is that residual connections of hidden states ensure access to initial information throughout the network. However, …", §5 "the inadequacy of existing hidden residual connections" | 단독 장 후보. Table 4가 VR ④를 겸하므로 VR 근거 장의 제목을 통념 형식으로 쓰면 장을 따로 늘리지 않아도 됩니다. 다만 82M 한 크기이고 seed 분산이 없습니다 |
| 참고 | Pre-LN과 Post-LN 논쟁 (DeepNet, Peri-LN, HC) | DeepNet: "Post-LN은 성능, Pre-LN은 안정"의 trade-off를 둘 다 얻는다. Peri-LN: Pre-LN도 안정성에 충분하지 않다. HC: 둘은 seesaw의 양 끝이다 | 부분. DeepNet은 trade-off로(Abstract "good performance of Post-LN and stable training of Pre-LN", §1), Peri-LN은 §3.2 제목 "Pre-LN May Not Suffice for Training Stability"와 §7.1 "the prevailing normalization strategy"로, HC는 Abstract·§1 "seesaw"로 씁니다. "널리 믿어진다"는 통념 문장은 없습니다 | 단독 장 불필요. 대신 Norm 위치 갈래의 각 근거 장 제목에 "Pre-LN이 안전한 기본값인가"를 이어 쓰면 DeepNet Table 1(100L Pre-LN 27.4 대 DeepNet 28.9)과 Peri-LN Table 1이 같은 질문에 답합니다 |
| 참고 | RMSNorm | 통념: LayerNorm의 안정화는 re-centering 불변성 덕분이다 → 이 논문: re-centering을 빼도 WMT14 BLEU 26.6 → 26.8 | 명시. §1 "widely regarded as contributions to the stabilization is its re-centering invariance property", §4 "A well-known explanation" | 단독 장 불필요. 근거가 BLEU 동률 하나라 반례로 약합니다. 장 11 제목에 통념을 넣는 정도면 충분합니다 |
| 참고 | ReZero | 통념 문장 없음. 가장 가까운 문장은 §1 "the first to train Transformers over 100 layers without learning rate warm-up, LayerNorm or auxiliary losses"와 §2.2 "makes normalization superfluous for convergence" | 없음 | 단독 장 불필요. 장 15 제목에 "Norm 없이"를 이미 씁니다 |
| 참고 | LayerScale | 관찰: ImageNet만으로는 깊은 ViT가 이득이 없다 → 36층 82.9 | 부분. §2 "there is no evidence that depth can bring any benefit when training on Imagenet only"(선행 연구의 관찰로 씀) | 단독 장 불필요. LayerScale ①에 씁니다 |

나머지 6편(Gemma 2, OLMo 2, mHC, Gated Residuals, DenseFormer, AttnRes)은 원문이 통념 문장을 세우지 않았습니다. Gated Residuals는 "which the ablation shows costs nothing"이 가장 가깝지만 믿음을 뒤집는 형식이 아닙니다.

## 4. 장 구성안

추천은 B안(54장)입니다. A안은 최소 변경 baseline입니다.

- A안(43장): DyT 통념 장 1장만 더합니다. 나머지 ①②는 각 논문 첫 장(대부분 유도 장)의 제목·카드 머리에, ④⑤는 마지막 장에 한 줄 카드로 더합니다. 계보도는 세 화살표의 출발점을 고치고 모든 화살표에 앞 논문 ⑤를 라벨로 붙입니다. 유도 장은 "산문 한두 문장 이하"(PRINCIPLES 수식과 유도 장 절)와 "비교 값 6개 안팎"(시각화 절)이 걸려 있어, 통제 비교 3~5값을 기존 그림 장에 더하면 밀도 원칙을 넘길 가능성이 큽니다.
- B안(54장): 통제 비교가 3값 이상인 논문 11편에 "근거와 한계" 장을 한 장씩 더하고, mHC는 기존 그림 장(25)을 근거 장으로 바꿉니다. Pre-LN과 Value Residual의 근거 장은 제목을 통념 형식으로 쓰고, DyT의 근거 장은 통념 단독 장으로 씁니다. 원문에 통제 비교가 없는 Gemma 2·DeepSeek-V4·Kimi K3는 장을 늘리지 않고 "통제 비교 없음"과 headline을 기존 장에 적습니다. 논문당 2~3장 원칙을 지키도록 mHC는 근거 장을 새로 만들지 않았습니다.

| 묶음 | 현재 | B안 | 바꿀 점 |
|---|---|---|---|
| 표지·결론·동기·계보도·통일 표기 | 6 | 6 | 계보도: 출발점 세 개를 고치고(5절), 화살표 라벨을 앞 논문 ⑤로 바꿉니다(아래 라벨안). 갈래 사이 화살표 두 개(Pre-LN → HC, Pre-LN → AttnRes, 라벨 "Pre-Norm의 representation collapse / dilution")를 점선으로 더하는 안은 사용자 결정이 필요합니다 |
| Pre-LN | 2 | 3 | 장 7에 ①(장 3을 가리키는 한 줄과 Theorem 1)을 두고, 근거 장을 통념 제목으로("통념: warmup은 필수 → Pre-LN: warmup 없이 9 epoch에 Post-LN 15 epoch 성능") 두며 ⑤(hidden 증가)를 함께 둡니다 |
| Gemma 2 · OLMo 2 · Peri-LN | 2 | 3 | 장 9에 Peri-LN ①(Pre-LN 분산 폭증, FP16 bound, 3.2B 조건), 근거 장에 Peri-LN Table 1과 OLMo 2 Fig. 7(재배치 + QK-Norm 0.108 → 0.069, 단독으로는 효과 없음), Gemma 2 "통제 비교 없음" |
| RMSNorm | 2 | 3 | 장 11에 ①(Figure 1: 같은 step 5.4, 같은 시간 5.9)과 통념 제목, 근거 장에 Table 4(BLEU 동률, 6.9%)와 ⑤ |
| DyT | 2 | 3 | 통념 단독 장 1장(Table 1·4·9, 한계 §9). 장 13에 ① 통념 문장 |
| ReZero | 2 | 3 | 장 15에 ①(12층 Post-Norm은 warmup 없이 발산), 근거 장에 Table 3(13,690 / 17,765 / 14,506 / 8,800)과 Table 4(64층에서 α = 0만 수렴)와 ⑤ |
| LayerScale | 2 | 3 | 장 17에 ①(DeiT 18층 초과 수렴 실패, ReZero 원형 실패), 근거 장에 Table 1 깊이 36 열(α = ε 81.6 대 82.9) |
| DeepNorm | 2 | 3 | 장 19에 ①(Post-LN 성능, 18L부터 발산), 근거 장에 Table 1 깊이 sweep(4개 방법 × 4 깊이로 줄여 6값 원칙 안에) |
| HC | 2 | 3 | 장 21에 ① seesaw, 근거 장에 Table 1(DHC×1 실패, ×4 2.781)과 ⑤(메모리 +26.1%, 27B 불안정) |
| mHC + DeepSeek-V4 | 4 | 4 | 장 23에 ①(27B loss surge, gain 약 3000), 장 25를 근거 장으로(Fig. 5 −0.021, Table 4 BBH·DROP, gain 1.6), 장 26에 "통제 비교 없음" |
| Gated Residuals | 2 | 3 | 장 27에 ①(decode 메모리 트래픽, H^res 한 번 더 읽기), 근거 장에 Table 5(25B-A3B·560B token)와 ⑤(희소 읽기 실패) |
| DenseFormer | 2 | 3 | 장 29에 ①, 근거 장에 Table 1(18.61 / 18.45 / 17.84, 72블록 17.82)과 ⑤(추론 처리량, AttnRes ablation의 1.767) |
| Value Residual | 2 | 3 | 장 31에 ① 통념 문장, 근거 장을 통념 제목으로(Table 4: 2.739 / 2.781 / 2.705) |
| AttnRes + Kimi K3 | 4 | 5 | 장 33에 ①(PreNorm dilution, 장 4 연결), 근거 장에 Table 4·Fig. 3, 장 36에 K3 "통제 비교 없음" |
| 정리(요약표 둘·비용·채택·한계)·마무리 | 6 | 6 | 요약표 ①의 Peri-LN · OLMo 2 행과 비용 각주를 고칩니다(5절) |
| 합계 | 42 | 54 | +12 |

계보도 라벨안(앞 논문의 ⑤, 근거는 2절 각 표의 ⑤ 칸):

| 화살표 | 라벨 |
|---|---|
| Post-LN → Pre-LN | 출력 쪽 gradient가 커서 warmup 필수 |
| Pre-LN → Gemma 2 · Peri-LN | hidden 분산이 깊이를 따라 커짐 |
| (Swin v2, 2021) → OLMo 2 | 다른 갈래에서 빌려 옴: 출구 Norm(Swin v2) |
| LayerNorm → RMSNorm | 평균·분산 계산이 step 시간을 늘림 |
| (통념) → DyT | 통념: Norm 층은 필수 |
| ReZero → LayerScale | 스칼라 α 원형은 깊은 ViT에서 수렴 못 함 |
| Post-LN → DeepNorm | 18층부터 업데이트 폭발로 발산 |
| HC → mHC | 제약 없는 H^res, 27B에서 gain 약 3000 |
| mHC → DeepSeek-V4 | 프로덕션 채택(판정 대상에서 뺌) |
| mHC → Gated Residuals | H^res가 블록마다 상태를 한 번 더 읽음 |
| DenseFormer → Value Residual | hidden에 더하면 attention 분포를 해침 |
| DenseFormer → AttnRes | 고정 스칼라 가중, baseline과 같은 loss |
| AttnRes → Kimi K3 | 프로덕션 채택(판정 대상에서 뺌) |

채택 화살표 두 개를 판정에서 빼는 처리는 `../03-linear-attention-ssm/narrative.md`가 Kimi K3 부기를 화살표로 보지 않은 것과 같은 방식입니다. 이 선택과 VR → AttnRes 화살표를 DenseFormer → AttnRes로 바꾸는 선택은 사용자 결정이 필요합니다.

## 5. 화면 정정 후보

원문 대조로 찾은 화면 사실의 정정 후보입니다.

- 장 5 계보도의 출발점 세 개: (1) Gemma 2 → "OLMo 2 · Peri-LN" 노드에서 OLMo 2를 떼야 합니다. OLMo 2는 출구 Norm을 "first proposed by Liu et al. (2021)"(Swin v2)이라고 밝히고(§2.1, §3.3.2), Peri-LN은 Gemma와 OLMo를 함께 분석합니다. 연도도 OLMo 2(arXiv 2501)가 Peri-LN(2502)보다 앞입니다. (2) LayerScale → DeepNorm은 원문 관계가 아닙니다. DeepNet Table 1의 비교 대상은 Post-LN, DS-Init, Admin, ReZero, R-Fixup, T-Fixup, Pre-LN, DLCL, NormFormer이고 LayerScale은 없습니다. DeepNorm은 Post-LN을 유지하는 방법이라 Post-LN(또는 Admin)에서 출발합니다. (3) Value Residual → AttnRes는 근거를 찾지 못했습니다. vault [ATR] 1절이 적은 AttnRes의 선행은 Highway, HC·mHC, DenseNet·DenseFormer이고 ablation(Table 4)도 DenseFormer와 mHC를 비교합니다(VR 인용 여부는 원문 참고문헌으로 확인 필요).
- 장 4 Peri-LN 카드 "FP16 최댓값 65,504를 0.5B 토큰 시점에 넘을 수 있다": 원문은 "FP16 maximum bound"로만 쓰고 65,504를 적지 않습니다(값은 FP16 표준이라 틀리지 않음). 조건은 3.2B Pre-LN의 상위 100개 hidden 절댓값입니다(§7.2 Figure 11). 조건을 붙여야 합니다.
- 장 10 OLMo 2 카드 "OLMo-0424의 잦은 loss spike 제거": 원문 Fig. 2의 spike 제거는 8가지 조치와 데이터 변경을 한꺼번에 적용한 결과이고, 재배치 자체는 QK-Norm과 함께일 때 gradient spike score 0.108 → 0.069입니다(§3.3.2 Fig. 7, "In isolation, neither ..."). 각주가 단독 효과가 아니라고 밝히지만 카드 문구는 출구 Norm의 효과처럼 읽힙니다.
- 장 11 RMSNorm cue "7%~64% 빠르면서": 64%는 pRMSNorm의 이미지-캡션 검색 수치이고 RMSNorm 최대는 40.8%, Transformer에서는 6.9%(pRMSNorm 9.3%)입니다(Abstract, Table 4·8). 이 deck의 문맥(Transformer)에서는 "Transformer에서 7~9%"가 맞는 조건입니다.
- 장 16 ReZero cue "12층 모델은 enwik8에서 56% 빨리 수렴했고 120층 모델도 학습됐습니다": 56%의 기준은 warmup을 쓴 Post-Norm이고 1.2 BPB 도달 iteration 13,690 대 8,800입니다(Table 3). "120층"은 Abstract 문구이고 실험은 64층과 128층입니다(Table 4). 데이터 이름은 원문 표기로 enwiki8입니다.
- 장 20 DeepNorm 제목 "1000층에서 DeepNorm은 skip을 6.7배로 키우고 branch 초기화를 0.11배로": decoder-only 식에 M = 1000을 넣은 예시값입니다. 원문의 1000층 모델은 OPUS-100 번역 모델(Table 2)이라 encoder-decoder 식이 적용되므로, 제목이 원문 모델의 실제 값처럼 읽힙니다. 원문 1000층 모델의 encoder·decoder 층 구성은 미확인입니다. "예시: decoder-only M = 1000"을 제목이나 각주에 밝혀야 합니다.
- 장 22·39 HC 비용 각주 "원문 Table 8": 파라미터 +0.03%는 Table 7, FLOPs +0.2%는 Table 8, 학습 메모리 +26.1%는 Table 9(8 GPU 측정)입니다([HC] 3.14~3.16).
- 장 26 DeepSeek-V4 "오버헤드를 6.7%로", 카드 "DualPipe 조정": 6.7%는 mHC 원문(27B, n = 4)이 먼저 보고한 값이고 V4도 같은 값을 보고합니다([MHC] TL;DR, [DSV4] 2.3.1). DualPipe overlap은 mHC 원문의 최적화이고([MHC] 2.4), vault [DSV4]는 V4의 방법으로 fused kernel과 선택적 재계산만 적습니다. V4 보고서에 DualPipe 연동이 있는지는 원문 확인이 필요합니다(미확인).
- 장 28 GR cue "Table 5에서 GR과 mHC(dynamic)의 성능은 비슷": 조건(25B-A3B MoE, 560B token, n_r = 4)과 수치(loss 1.590 대 1.594, 평균 54.66 대 54.47)를 붙여야 하고, 원문 표현 "at this scale"을 남겨야 합니다.
- 장 29 DenseFormer 유도 장 "d = 12 → 90": 원문에는 식 d(d + 3)/2만 있고 12 → 90은 deck 계산입니다(§3.1). 각주에 계산식으로 밝혀야 합니다(PRINCIPLES 사실 절).
- 장 36 Kimi K3 표 "KDA 3층 + Gated MLA 1층 반복": 끝에 Gated MLA 1층이 더 붙습니다([K3] 2.2, 03 deck 정정과 같음: 23 × 4 + 1 = 93층).
- 장 36 Kimi K3 제목 "activation 메모리를 표준과 같게 맞췄습니다"와 카드 "checkpointing": vault [K3] 노트에서 근거를 찾지 못했습니다. K3 원문이나 AttnRes 원문의 인프라 절로 확인해야 합니다(미확인).
- 장 37 요약표 ①의 "Peri-LN · OLMo 2 | h + N(F(N(h))) | 분산 증가가 깊이에 선형": OLMo 2는 입구 Norm이 없어 식이 h + N(F(h))이고, 선형 증가 분석은 Peri-LN(입출구 Norm) 대상입니다. 행을 나누거나 OLMo 2 식을 따로 적어야 합니다.

## 6. 반영 결과 (2026-12-22)

B안대로 고쳐 deck은 54장입니다. 아래 장 번호는 고친 뒤 기준입니다.

| 논문 | 첫 장(①②) | 마지막 장(④⑤) |
|---|---|---|
| Pre-LN 분석 | 7 | 9 (통념 제목: warmup 필수) |
| Gemma 2 · OLMo 2 · Peri-LN | 10 | 12 |
| RMSNorm | 13 | 15 |
| DyT | 16 | 18 (통념 단독 장) |
| ReZero | 19 | 21 |
| LayerScale | 22 | 24 |
| DeepNorm | 25 | 27 |
| Hyper-Connections | 28 | 30 |
| mHC | 31 | 33 (기존 그림 장을 근거 장으로 바꿈) |
| DeepSeek-V4 | 34 | 34 (통제 비교 없음) |
| Gated Residuals | 35 | 37 |
| DenseFormer | 38 | 40 |
| Value Residual | 41 | 43 (통념 제목: hidden residual이면 초기 정보 전달) |
| Attention Residuals | 44 | 46 |
| Kimi K3 | 47 | 48 (통제 비교 없음) |

계보도(장 5)는 4절 라벨안을 따르되 다음처럼 정했습니다.

- 같은 갈래 안 실선 화살표: Post-LN → Pre-LN, Pre-LN → Gemma 2 · Peri-LN, LayerNorm → RMSNorm, ReZero → LayerScale, HC → mHC, mHC → Gated Residuals, DenseFormer → Value Residual, DenseFormer → AttnRes. 라벨은 앞 논문의 ⑤입니다.
- 점선 상자(출처 + 막힌 지점)에서 오는 점선 화살표: Swin v2 → OLMo 2, 통념 → DyT, Post-LN → DeepNorm, Pre-LN · Post-LN → HC, Pre-LN → AttnRes. 갈래 사이 화살표는 원문이 그 갈래를 ①로 인용한 경우에만 두었습니다(HC Abstract·§1, [ATR] 1절, DeepNet Abstract·§1).
- 채택 화살표 mHC → DeepSeek-V4, AttnRes → Kimi K3는 "채택" 라벨을 달고 연결 판정에서 뺍니다.
- RMSNorm → DyT, LayerScale → DeepNorm, Value Residual → AttnRes, Gemma 2 → OLMo 2 화살표는 원문 관계가 아니어서 지웠습니다.

5절의 정정 후보 13건은 모두 반영했습니다. 근거를 찾지 못한 DeepSeek-V4의 DualPipe 연동과 Kimi K3의 "activation 메모리를 표준과 같게"·checkpointing 카드는 화면에서 뺐습니다. 함께 고친 것은 비용 격자의 AttnRes 칸("K3: 표준 residual과 같음" → AttnRes 원문의 학습 +4% 미만, 추론 +2% 미만)입니다.

서사 표 2절에 없던 화면 문구의 근거입니다(1차 채점에서 지적).

- DenseFormer의 ⑤와 AttnRes의 ①, 계보도 라벨 "고정 가중치, 대규모로 키우기 어려움": [ATR] 1절 "DenseNet이나 DenseFormer 같은 방법은 교차 레이어 접근을 도입하지만 대규모로 확장하기 어렵다"(원문 §1)와, 깊이 방향 집계만 고정 가중치로 남았다는 AttnRes ① 칸. ablation의 1.767은 AttnRes 근거 장(46)에 둡니다.
- Kimi K3 ① "층을 61개에서 93개로": [K3] K2 대비 표(Layers 61 → 93).
- DeepSeek-V4 ① "HC는 깊이 쌓을수록 수치 불안정이 심해짐": [DSV4] 1절 mHC 기여 문단. ⑤ "원리 이해가 부족": [DSV4] TL;DR·실험 평가("효과적이나 원리 이해가 부족"이라는 저자 언급).

