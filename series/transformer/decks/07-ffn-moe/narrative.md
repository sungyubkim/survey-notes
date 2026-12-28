# FFN / Mixture of Experts deck 논문 서사 진단 (2026-12-22)

이 파일은 deck을 고치기 전에 사용자가 확인한 진단표와 서사 표입니다. 기준은 `../PRINCIPLES.md`의 "## 논문 서사" 절이고, 다섯 박자는 ①문제 ②핵심 통찰 ③방법 ④근거 ⑤남은 한계입니다. 사용자는 4절의 B안을 승인했고, deck은 2026-12-22에 이 표대로 고쳤습니다. 반영 결과는 6절에 있습니다. 1~5절의 장 번호는 고치기 전 48장 기준입니다.

결론부터 적습니다.

- 핵심 논문 18편(Transformer FFN은 출발점이라 뺐고, SiTU-GLU는 Kimi K3 행에 포함) 가운데 화면만 읽고 ①②④에 모두 답할 수 있는 논문은 없습니다. ①이 화면에 온전히 있는 논문은 0편이고(부분 14, 해설에만 1, 없음 3), ④가 조건까지 갖춘 논문도 0편입니다(부분 4, 없음 14). ②는 ST-MoE 1편만 있습니다. deck은 거의 모든 장을 ③(유도와 예시 그림)에 썼습니다.
- 계보도 화살표 18개 중 연결 rubric을 통과하는 화살표는 2개(SwiGLU → SiTU-GLU, V3 → QB)이고 둘 다 약한 통과입니다. 화살표 네 개는 원문 관계와 맞지 않습니다. GELU(2016)는 Transformer보다 앞서고, SwiGLU의 출발점은 GELU가 아니라 GLU(Dauphin 2016)이며, DeepSeekMoE는 Mixtral을 인용하지 않고 GShard를 출발점으로 삼고, Loss-Free는 ST-MoE를 인용하지 않고 GShard·Switch의 aux loss를 출발점으로 삼습니다. 반대로 원문이 출발점으로 밝힌 Switch·BASE → Hash Layers 화살표는 계보도에 없습니다.
- 통념 장 1순위는 Switch("k > 1 expert가 필요하다" → CF ≤ 1.25에서 top-1이 품질·시간 모두 앞섬), 2순위는 Fine-grained scaling law("expert는 FFN 크기, MoE 이득은 규모가 커지면 사라진다" → compute-optimal G > 1), 3순위는 Loss-Free("균형과 성능은 trade-off" → 1B·3B에서 둘 다 개선)입니다. 사용자가 든 후보 중 Hash Layers와 DeepSeekMoE는 원문이 통념 문장이 아니라 "standard approach", "conventional practice"로만 씁니다(3절).
- 장 구성은 48장에서 59장으로 늘리는 B안을 추천합니다(4절). 최소안 A는 49장입니다.

## 0. 표기와 근거 약어

상태 값은 예시 문서(`../06-residual-norm/narrative.md`, `../10-speculative-decoding/narrative.md`)와 같은 네 값입니다.

- 있음: 그 논문의 장 화면 본문(그림·카드·각주 포함)에 그 박자가 rubric 조건대로 있습니다.
- 부분: 화면에 있으나 조건이 빠졌습니다. ①은 방법 질문이나 앞 방법과의 대비만 있고 막힌 지점으로 쓰지 않은 경우, ②는 방법만 있고 왜 되는지가 없는 경우, ④는 조건이 없거나 원문의 통제 비교를 쓰지 않은 경우, ⑤는 성질이나 예시로만 보이고 한계로 쓰지 않았거나 한계 장(47)에만 있는 경우입니다.
- 해설에만: cue(해설)에만 있습니다.
- 없음: 화면과 해설 어디에도 없습니다.

근거 약어(vault 루트 `<vault>/` 기준):

| 약어 | 경로 |
|---|---|
| [K3] | `Models/Moonshot/Kimi-K3-Open-Frontier-Intelligence.md` |
| [V4] | `Models/DeepSeek/DeepSeek-V4.md` |
| [R] | `series/transformer/research/07-ffn-moe.md` |

원문은 arXiv HTML 또는 PDF 전문으로 읽었습니다. 대상은 Transformer(1706.03762), GELU(1606.08415), GLU Variants(2002.05202), Sparsely-Gated MoE(1701.06538 v1), GShard(2006.16668 v1), Switch(2101.03961 v3), ST-MoE(2202.08906 v2), Mixtral(2401.04088 v1), DeepSeekMoE(2401.06066 v1), Fine-grained scaling law(2402.07871 v1), Loss-Free(2408.15664), DeepSeek-V3(2412.19437), Hash Layers(2106.04426), DeepSeek-V4(2606.19348), LatentMoE(2601.18089), Kimi K3(2607.24653), Engram(2601.07372 v2), LongCat n-gram embedding(2601.21204 v2)입니다. Quantile Balancing은 Su Jianlin 블로그 《MoE环游记：6、最优分配促均衡》(spaces.ac.cn/archives/11619, 2026-02-22) 본문과 그림을 읽었습니다. fetch 도구의 요약에 기댄 칸은 없습니다. 서사 표의 절·표·그림 번호는 원문 번호입니다.

## 1. 진단표

"들어오는 화살표"는 계보도(장 5)에서 이 논문으로 들어오는 화살표의 연결 rubric 판정입니다. 계보도의 화살표에는 라벨이 하나도 없고, cue는 "화살표는 앞 방법의 식을 고쳐 나온 방향입니다"입니다. 그래서 PASS는 뒤 논문의 첫 장 화면이 앞 논문의 한계를 이어받는 경우에만 줬습니다.

| 논문 | 장 | ① | ② | ④ | ⑤ | 현재 화면 문구 요약 | 들어오는 화살표 판정 |
|---|---|---|---|---|---|---|---|
| Transformer FFN (2017) | 3·4 (동기) | 해당 없음 | 해당 없음 | 해당 없음 | 부분 | ⑤: 장 3 제목 "층 파라미터의 2/3 이상이 FFN이고 모든 token이 그 전부를 거칩니다", 장 4 제목 "파라미터 6.4배, token당 연산 1.8배". 동기 장이 deck 계산으로 보이고 원문 근거(Table 3 (C)의 d_ff와 품질·파라미터 관계)는 없음 | (출발점) |
| GELU (2016) | 7·8 | 부분 | 부분 | 없음 | 없음 | ①: 장 7 머리 "ReLU의 계단 마스크 1[x > 0]을 확률 마스크로 바꾸면?"(방법 질문). ②: 제목 "Φ(x) 확률로 남기는 기댓값", 카드 "입력 부호만 보고 0 또는 1" 대 "다른 입력보다 클 확률 Φ(x)만큼"(무엇인지만, ReLU·dropout·zoneout을 합친 동기 없음). ④: 장 8은 deck 곡선(x = −1에서 −0.16)뿐 | Transformer FFN → GELU: FAIL(원문 관계 아님. GELU는 Transformer를 인용하지 않고, Transformer 계열이 나중에 채택) |
| SwiGLU (2020) | 9·10 | 부분 | 없음 | 없음 | 없음 | ①: 장 9 머리 "활성화 자리에 두 투영의 원소곱을 넣으면?"(방법 질문, GLU 갈래 출처 없음). ②: 원문이 설명을 거부한다는 사실("divine benevolence")도 없음. ④: 장 10은 파라미터 등식 4.72M뿐이고 Table 1 log-perplexity 없음. cue "채택: 이후 Mixtral · DeepSeek · Qwen · Kimi" | GELU → SwiGLU: FAIL(원문 관계 아님. GELU는 baseline 하나이고 출발점은 GLU) |
| Sparsely-Gated MoE (2017) | 11·12 (동기 3·4) | 부분 | 부분 | 없음 | 부분 | ①: 장 11 머리 "dense 층 하나를 여러 expert와 희소 gate로 바꾸면?"(방법 질문). 동기 장 3·4는 파라미터·FLOPs 결합을 보이나 원문 ①(conditional computation이 이론뿐이었던 다섯 난제)은 없음. ②: 식 안 "G(x)_i = 0 ⇒ E_i 계산 안 함"(무엇인지만). ④: 카드 "규모: expert 최대 131,072개, 137B"는 규모이고 결과가 아님. ⑤: 장 12 제목 "E1에 3개가 몰리고"(deck 예시의 불균형, 한계로 쓰지 않음) | (출발점) |
| GShard (2020) | 13·14 | 부분 | 부분 | 없음 | 해설에만 | ①: 장 13 머리 "Transformer의 FFN을 top-2 MoE로 바꾸고 부하를 묶으려면?"(방법 질문. 원문 ①인 dense 확장 비용과 naive top-k 불균형 없음). ②: 카드 "m_e: 한쪽을 이것으로 바꿔 미분 가능"(aux loss 형태만, token당 계산이 expert 수와 무관해 sublinear라는 통찰 없음). ④: Table 3 headline도, "통제 비교 없음"도 없음. ⑤: cue "C를 키우면 넘침은 줄지만 빈 자리 계산과 메모리가 늘어납니다"(출처는 Switch 원문). float32 학습·1T 불안정 없음 | Sparsely-Gated → GShard: FAIL(장 11·12에 SG-MoE의 한계가 없고 장 13이 이어받지 않음) |
| Switch (2021) | 15·16 | 부분 | 없음 | 없음 | 없음 | ①: 장 15 머리 "GShard의 aux loss를 top-1 routing에 맞춰 쓰면?"(방법 질문. 원문 ①인 "k > 1 필요" 통념과 GShard의 float32 학습 없음). ②: top-1로도 왜 되는지(gate 값이 곱해져 미분 가능, capacity 절반) 없음. ④: Table 1(top-2 대 top-1, CF별) 없음. 장 16은 deck 예시 aux loss 값(1.00α~2.80α). cue "α = 0.01이 흔히 쓰였습니다" | GShard → Switch: FAIL(장 15가 GShard를 가리키나 한계가 아니라 식 변환만) |
| ST-MoE (2022) | 17·18 | 부분 | 있음 | 부분 | 없음 | ①: 장 17 머리 "aux loss는 부하만 본다. router logit이 커지는 것도 막으려면?"(원문 ①인 Switch-XXL 불안정·selective precision 부족이 아님). ②: 카드 "원인: router 안 exp가 큰 logit에서 반올림 오차를 키움", 장 18 z² 8.4 → 71.6. ④: 장 17 카드 "효과 (원문 Table 4): 안정 학습 3/3, 품질 저하 없음"(모델·step·데이터·baseline 4/6 없음, 첫 장에 있음) | Switch → ST-MoE: FAIL(원문 관계는 맞으나 화면 ①이 Switch의 한계가 아니라 aux loss의 공백에서 옴) |
| Mixtral (2024) | 19 (한 장) | 없음 | 부분 | 없음 | 없음 | ①: 머리 "Sparsely-Gated MoE의 gate에서 noise를 빼고 expert를 SwiGLU로 두면?"(방법 질문, 원문에 noise 제거 서술 없음). ②: 격자 "활성 2칸 = 같은 골격 dense의 2배 FFN"(총/활성 분리 암시만). ④: Llama 2 70B headline도 "통제 비교 없음"도 없음. cue "공개 안 함: aux loss · capacity · token drop"(한계가 아님) | GShard → Mixtral: FAIL(채택 화살표. 원문은 GShard와 설계 차이만 적음) |
| DeepSeekMoE (2024) | 20·21 | 부분 | 부분 | 없음 | 없음 | ①: 장 20 머리 "expert N개 top-K에서 폭은 그대로 두고 조합만 늘리려면?"(방법 질문. 원문 ①인 knowledge hybridity·redundancy 없음). ②: shared 카드 "공통 지식을 shared가 맡아 routed expert의 중복을 줄임", 장 21 제목 "조합이 120에서 44억으로"(조합 수가 왜 특화를 돕는지 없음). ④: Table 1, Figure 3 없음 | Mixtral → DeepSeekMoE: FAIL(원문 관계 아님. DeepSeekMoE v1 전문에 "Mixtral" 없음, 출발점은 GShard top-2) |
| Fine-grained scaling law (2024) | 22 (한 장) | 없음 | 부분 | 부분 | 없음 | ①: 머리 "Chinchilla 꼴 법칙에 expert 쪼갬 정도 G를 넣으면?"(방법 질문. 원문 ①인 G = 1 관행과 Clark 2022 주장 없음). ②: 제목 "compute-optimal G가 1보다 큼"(결과만). ④: 그림 최적 G ≈ 8, ≈ 64(조건 없음, 64는 실험 범위 밖 외삽) | (계보도에서 고립된 점선 노드) |
| Loss-Free Balancing (2024) | 23·24 | 부분 | 부분 | 없음 | 부분 | ①: 장 23 머리 "aux loss의 gradient 간섭 없이 부하를 맞추려면?"(막힌 지점을 이름만 대고 dilemma 수치 없음). ②: 카드 "b는 고르기에만 / 가중치 g는 원래 점수 s 그대로"(gradient가 안 생기는 이유는 암시만). ④: Table 2 없음. ⑤: 장 24 제목 "step마다 ±u 계단으로 움직입니다"(성질로 씀, u 민감도 한계로 쓰지 않음) | ST-MoE → Loss-Free: FAIL(원문 관계 아님. Loss-Free는 ST-MoE를 인용하지 않음. 화면 ①의 출처 "aux loss"는 GShard·Switch) |
| DeepSeek-V3 MoE (2024) | 25·26 | 부분 | 부분 | 없음 | 없음 | ①: 장 25 머리 "Loss-Free bias를 256 expert 프런티어 모델에 넣으면?"(방법 질문). ②: 식과 구성만. node 제한 이유는 장 26 cue "dispatch가 닿는 node를 4개로 묶어 node 간 통신을 줄입니다"에만. ④: 카드 "token drop 없음"(조건 없는 주장, 통제 비교 Table 5 없음) | Loss-Free → V3: FAIL(채택 화살표, V3 ① 없음). DeepSeekMoE → V3: FAIL(채택 화살표) |
| Quantile Balancing (2026) | 27·28·29 | 부분 | 부분 | 없음 | 부분 | ①: 장 27 첫 줄 "Loss-Free: 한 step에 ±γ"와 머리 "목표 부하 q를 한 번에 맞추는 bias는?"(앞 방법 대비만. γ 조정·sigmoid 결합·큰 n 문제 없음). 896 expert는 장 29 cue에만. ②: 제목 "margin의 분위수로 bias를 바로"(LP dual이라 hyper-parameter가 없다는 이유 없음). ④: 장 29 "QB는 2 step 만에"는 deck 시뮬레이션이고 원문 근거가 아님. ⑤: 장 47 한계 장 "QB 분위수는 histogram 근사"에만 | V3 → QB: PASS(약함. 장 29 제목 "고정 step bias는 목표 근처에서 오가고"가 V3·Loss-Free의 고정 step을 문제로 받으나, deck 시뮬레이션이고 원문 ①인 γ 조정 문제와 다름) |
| Hash Layers (2021) | 30·31 | 부분 | 부분 | 없음 | 부분 | ①: 장 30 머리 "hidden에 의존하는 router를 입력 token ID의 고정 함수로 바꾸면?"(방법 질문. 균형 loss 필요·소속 변동 없음). ②: 카드 "주소가 미리 정해짐"(왜 현재 token만으로 충분한지 없음). ④: Switch·BASE 대비 PPL 없음. ⑤: 장 31 deck 예시 "Random은 한 expert가 70"(불균형 성질로만, 원문 한계인 4.5B 규모·적은 module에서 열세 없음) | (들어오는 화살표 없음. 원문 출발점 Switch·BASE가 계보도에 이어지지 않음) |
| DeepSeek-V4 MoE (2026) | 32·33 | 없음 | 없음 | 없음 | 없음 | ①: 장 32 머리 "V3의 routing에서 세 군데를 바꾸면?"(방법 질문. 원문이 이유를 밝히지 않는다는 표기도 없음). ②: 없음. ④: "통제 비교 없음" 표기 없음 | Hash Layers → V4: FAIL. V3 → V4: FAIL(둘 다 V4 ① 없음. 원문도 이유를 쓰지 않음) |
| LatentMoE (2026) | 34·35 | 부분 | 부분 | 없음 | 없음 | ①: 장 34 머리 "dispatch되는 벡터 폭 d를 줄이고 남는 예산을 expert 수에 쓰면?"(방법 질문. 원문 ①인 저지연 serving의 weight load·통신 병목 수치 없음). ②: 식 "dispatch ∝ T k d 그대로", 장 35 제목 "통신·파라미터는 그대로, 조합만"(token당 비선형 예산 K·m과 하한 r_eff 없음). ④: Table 3 없음. 장 47 "LatentMoE가 폭을 줄여 맞춥니다"는 한계가 아님 | DeepSeekMoE → LatentMoE: FAIL(원문 ①은 serving 하드웨어라는 외부 사정이고 화면에 출처 없음) |
| Kimi K3 Stable LatentMoE + SiTU-GLU (2026) | 36·37 | 해설에만 | 부분 | 없음 | 없음 | ①: 장 36 머리 "LatentMoE를 896 expert · k = 16까지 안정적으로 키우려면?"(방법 질문). 실패 원인은 장 37 cue "routed 경로가 여러 곱셈을 연달아 지나 activation outlier"에만 있고, 그마저 두 원인이 섞임. ②: RMSNorm 카드 "고른 expert에 따라 흔들리는 크기를 맞춤", 장 37 제목 "SiTU-GLU는 100 아래"(상한이 왜 필요한지는 cue에만). ④: "통제 비교 없음" 표기 없음 | LatentMoE → K3: FAIL(원문 관계는 맞으나 화면 ①이 해설에만). SwiGLU → SiTU-GLU: PASS(약함. 장 37 제목이 SwiGLU 2,500 대 SiTU 100으로 SwiGLU의 무계 출력을 이어받으나, SwiGLU 장에는 이 한계가 없음). SiTU-GLU → K3, QB → K3: FAIL(구성요소 화살표) |
| Engram (2026) | 38·39·40 | 부분 | 부분 | 부분 | 부분 | ①: 장 38 머리 "sparse 파라미터 일부를 '골라 실행'에서 '골라 읽기'로 바꾸면?"(방법 질문). 막힌 지점은 장 40 그림 라벨 "정적 패턴을 계산으로 흉내 →"에만. ②: 카드 "조회 비용 고정", "주소가 미리 정해짐"(효율만, 앞쪽 층이 풀려나 유효 깊이가 는다는 품질 이유 없음). ④: 장 40 제목 "같은 총·활성 파라미터에서 20~25%"(규모·FLOPs·loss 값 없음, Table 1 27B 비교 없음). ⑤: 장 40 라벨 "← Engram 쪽: 문맥 추론에 쓸 expert 부족" | (들어오는 화살표 없음. 원문 ①은 다른 갈래이고 화면에 출처 없음) |
| LongCat n-gram embedding (2026) | 41·42 | 부분 | 부분 | 부분 | 없음 | ①: 장 41 머리 "expert 대신 입력 embedding 표를 n-gram으로 넓히면?"(방법 질문). 카드 "유리한 구간: 전체/활성 비율이 커 expert 추가 이득이 줄어든 곳"(구간으로만, 수치 없음). ②: 왜 되는지(O(1) 조회라 routing 비용 없이 파라미터가 늚) 없음. ④: 장 42 카드 "원문 결론 … Pareto 우위"(조건·통제 비교 없음) | (들어오는 화살표 없음) |

집계는 다음과 같습니다(Transformer FFN을 뺀 18편).

| 박자 | 있음 | 부분 | 해설에만 | 없음 |
|---|---|---|---|---|
| ① | 0 | 14 | 1 | 3 |
| ② | 1 | 14 | 0 | 3 |
| ④ | 0 | 4 | 0 | 14 |
| ⑤ | 0 | 5 | 1 | 12 |

화살표는 18개입니다(TF → GELU, GELU → SwiGLU, SwiGLU → SiTU-GLU, SiTU-GLU → K3, SG-MoE → GShard, GShard → Switch, Switch → ST-MoE, ST-MoE → Loss-Free, Loss-Free → V3, V3 → QB, QB → K3, GShard → Mixtral, Mixtral → DeepSeekMoE, DeepSeekMoE → LatentMoE, LatentMoE → K3, DeepSeekMoE → V3, V3 → V4, Hash → V4). PASS는 2개이고 둘 다 약한 통과입니다. 원문 관계가 아닌 화살표는 4개(TF → GELU, GELU → SwiGLU, Mixtral → DeepSeekMoE, ST-MoE → Loss-Free)입니다. 채택·구성요소 화살표는 5개(GShard → Mixtral, Loss-Free → V3, DeepSeekMoE → V3, SiTU-GLU → K3, QB → K3)입니다.

빈 칸이 가장 많은 논문은 DeepSeek-V4(①②④⑤ 모두 없음), SwiGLU·Switch·Mixtral(②④⑤ 중 셋이 없음)입니다. ④가 원문에 강한 통제 비교로 있는데 화면에 없는 논문이 많습니다. Sparsely-Gated MoE Table 7, Switch Table 1, DeepSeekMoE Table 1, Loss-Free Table 2, V3 Table 5, Hash Layers Table 1, LatentMoE Table 3, Engram Table 1이 그렇습니다.

## 2. 서사 표

칸마다 원문 근거 위치를 적습니다. ④는 통제 비교를 먼저 적고, 없으면 "통제 비교 없음"과 headline을 적습니다. "미확인"은 원문에서 확인하지 못한 항목입니다.

### Transformer FFN (Vaswani 2017, arXiv:1706.03762) · 출발점

| 박자 | 내용 | 근거 |
|---|---|---|
| ③ | FFN(x) = max(0, xW₁ + b₁)W₂ + b₂를 위치마다 같은 가중치로 적용합니다. d_model = 512, d_ff = 2048(= 4d)입니다 | §3.3 식 (2) |
| ⑤ | 원문에 FFN 한계 서술은 없습니다. 가장 가까운 근거는 Table 3 (C)입니다. base에서 d_ff만 1024 / 2048 / 4096으로 바꾸면 dev PPL 5.12 / 4.92 / 4.75, BLEU 25.4 / 25.8 / 26.2, 파라미터 53M / 65M / 90M입니다(newstest2013, 100K step). FFN을 키우면 좋아지지만 파라미터와 token당 계산이 함께 늡니다. 원문은 "as expected, bigger models are better"라고만 씁니다 | §6.2 Table 3 (C), §7 |

### GELU (Hendrycks & Gimpel 2016, arXiv:1606.08415)

| 박자 | 내용 | 근거 |
|---|---|---|
| ① | ReLU는 입력 부호만 보고 0 또는 1을 곱하는 hard gating이라 통계적 동기가 약하고("less of a statistical motivation"), dropout 같은 확률적 정규화기는 입력과 무관하게 작동해 비선형과 따로 발전해 왔습니다. 막힌 지점을 수치로 보이지 않습니다. Transformer는 인용하지 않습니다(2016년 6월 v1) | §1 |
| ② | ReLU(결정적 0/1), dropout(확률적 0), zoneout(확률적 1)을 합쳐 입력에 따라 달라지는 마스크 m ~ Bernoulli(Φ(x))를 곱하고, 그 기댓값을 비선형으로 쓰면 입력을 부호가 아니라 값으로 가중합니다. 성능이 왜 좋은지는 곡률과 비단조성 덕분일 수 있다고 추정("may")만 합니다 | Abstract, §2, §4 |
| ③ | GELU(x) = xΦ(x), 근사 0.5x(1 + tanh[√(2/π)(x + 0.044715x³)]). 실험은 모두 tanh 근사 | §2, §4 |
| ④ | 통제 비교(같은 구조, 학습률 {1e-3, 1e-4, 1e-5} 탐색, 여러 run의 median), GELU / ReLU / ELU: CIFAR-10 9층 CNN(200 epoch, 3 run) error 7.89 / 8.16 / 8.41%, CIFAR-100 WRN-40-4 20.74 / 21.77 / 22.98%, TIMIT 29.3 / 29.5 / 29.6%, Twitter POS 12.57 / 12.67 / 12.91%. Transformer·언어모델 실험은 없습니다 | §3.3~§3.5 |
| ⑤ | 원문에 한계 절이 없고 실험은 소형 MLP·CNN뿐입니다. 후속 Shazeer 2020의 T5-Base(524,288 step)에서 FFN_GELU log-perplexity 1.679는 ReLU 1.677과 차이가 없습니다. Shazeer는 이를 GELU의 한계로 서술하지 않습니다 | §4, arXiv:2002.05202 Table 1 |

### SwiGLU / GLU Variants (Shazeer 2020, arXiv:2002.05202)

| 박자 | 내용 | 근거 |
|---|---|---|
| ① | 원문은 막힌 지점을 세우지 않습니다. FFN이 ReLU를 쓰고 후속 연구가 GELU·Swish를 제안했다는 사실만 적고, 출발점은 GELU의 한계가 아니라 GLU(Dauphin 2016, 게이트 CNN 언어모델)를 FFN에 옮기는 것입니다 | Abstract, §1 식 (1)~(3), §2 |
| ② | 원문이 밝히지 않습니다: "We offer no explanation as to why these architectures seem to work; we attribute their success, as all else, to divine benevolence." K3도 "a complete account of its empirical effectiveness remains open"이라고 씁니다 | §4, arXiv:2607.24653 §2.3.2 |
| ③ | (Swish₁(xW) ⊗ xV)W₂, 행렬 3개. 파라미터와 연산량을 맞추려 d_ff를 2/3로(T5-Base 3072 → 2048) | §2 식 (6), §3.1 |
| ④ | 통제 비교: T5-Base, C4 span-filling 524,288 step, batch 128, 파라미터·연산 일치. heldout log-perplexity ReLU 1.677, GELU 1.679, Swish 1.683, GLU 1.663, GEGLU 1.633, SwiGLU 1.636. 65,536 step 4회 반복은 ReLU 1.997(σ 0.005), SwiGLU 1.944(σ 0.010). fine-tune 1회 SuperGLUE 평균 ReLU 72.76, SwiGLU 74.56 | §3.2 Table 1, §3.3 Table 2~4 |
| ⑤ | fine-tune 결과는 "noisy"하고 run이 1회뿐이라고 밝힙니다. 후속 K3는 SwiGLU의 두 곱 인수가 모두 무계라 큰 좌표가 겹치면 activation outlier가 생기고 저정밀 연산에서 overflow 위험이 커진다는 점을 ①로 듭니다 | §3.3, §4, arXiv:2607.24653 §2.3.2 |

### Sparsely-Gated MoE (Shazeer 2017, arXiv:1701.06538)

| 박자 | 내용 | 근거 |
|---|---|---|
| ① | dense 모델은 모델 크기와 데이터가 함께 커지면 학습 비용이 대략 제곱으로 늡니다. conditional computation은 이론상 유망했지만 실제로 용량·학습 시간·품질을 크게 개선한 사례가 없었고, 원문은 그 원인으로 다섯 난제(GPU의 분기 비효율, 조건부 덩어리마다 batch 축소, 네트워크 대역폭, sparsity·부하용 보조 loss, 작은 데이터)를 듭니다 | Abstract, §1.1 |
| ② | gate 값이 0인 expert는 계산하지 않으므로 expert 수(파라미터)를 늘려도 token당 계산은 k개 expert만큼만 듭니다. 줄어드는 expert batch(약 kb/n)는 data·model parallel을 섞고 같은 MoE를 모든 time step에 한꺼번에 적용해 키웁니다 | §2 식 (1) 아래, §3.1, §3.2 |
| ③ | y = Σ G(x)_i E_i(x), G = Softmax(KeepTopK(H, k)), H에 학습되는 noise, L_importance = w·CV(Importance)², L_load | §2 식 (1)~(5), §4 식 (6)·(7), Appendix A |
| ④ | 통제 비교: 1B Word, 약 8M ops/timestep으로 계산량을 맞추고 10 epoch. test perplexity는 4xLSTM-512 46.0, MoE-32 39.7, MoE-256 35.7, MoE-4096-h 34.1(계산량을 맞춘 baseline보다 24% 낮음). 100B 단어 Google News에서 65,536 expert(68B)는 baseline보다 39% 낮습니다. 균형 loss ablation(MoE-256): loss가 없으면 perplexity 39.8·max/mean load 17.80, 둘 다 0.1이면 35.6·1.14 | §5.1 Figure 2-left, Appendix C Table 7, §5.2 Figure 3, Appendix A Table 6 |
| ⑤ | 원문에 한계 절은 없습니다. 1B Word에서 MoE 층이 1B 파라미터를 넘으면 수확이 줄고 131,072 expert에서는 오히려 나빠집니다("possibly a result of too much sparsity"). 효율은 0.74~0.90 TFLOPS/GPU로 baseline(1.07~1.29)보다 낮습니다. 실험은 LSTM 사이 MoE입니다. GShard는 "naive top-k는 load imbalance를 낳는 것으로 알려졌다"를 이 논문 인용으로 gate 설계 요구에 씁니다 | §5.1, §5.2, §3.1, arXiv:2006.16668 §2.2 |

### GShard (Lepikhin 2020, arXiv:2006.16668)

| 박자 | 내용 | 근거 |
|---|---|---|
| ① | dense 확장의 실무 난제에서 출발합니다. 깊거나 넓게 키우면 step 시간이 적어도 선형으로 늘고 model parallel은 통신·유휴로 비용이 초선형이 됩니다. dense T(96L) 2.3B는 2048 TPU v3 core로 6주, 235.5 core-year가 들었습니다. MoE 쪽 요구로는 naive top-k가 부하 불균형을 낳고(Shazeer 2017 인용), 순차 gating이 장치를 놀린다는 점을 듭니다 | §1, §1.1, Figure 1 캡션, §2.2 |
| ② | Transformer FFN을 하나 걸러 MoE로 바꾸고 token을 최대 2개 expert로 보내면 token당 계산이 expert 수와 거의 무관하므로 계산 비용이 모델 크기에 sublinear로 늡니다. expert만 장치에 나누고 group별 capacity로 gating을 병렬화합니다 | §1.2 "Sub-linear Scaling", §2.1, §2.2, §3 |
| ③ | top-2 gate와 정규화, group당 capacity 2N/(G·E), ℓ_aux = (1/E)Σ(c_e/S)·m_e, 2순위 expert는 확률 ∝ 2·g2로 보냄 | §2.2, Algorithm 1 |
| ④ | gating·capacity·aux loss 설계의 통제 비교 없음. headline(Table 3, 100→En, 1T token): MoE(2048E, 36L) 600B는 2048 core·4일·22.4 core-year로 평균 BLEU 44.3, dense T(96L) 2.3B는 약 235.5 core-year로 36.9입니다. 계산량을 맞춘 비교가 아닙니다. 12L에서 expert 128 → 512는 +3.3 BLEU, 512 → 2048은 +1.3 BLEU | §4 Table 3, Figure 6 |
| ⑤ | 학습 안정성 때문에 weight와 activation을 모두 float32로 학습했고, bfloat16 activation을 쓴 1T 모델(2048E, 60L)은 수치 불안정으로 결과에서 뺐습니다. expert 수 증가는 수확이 줄어듭니다. Switch가 "trains with float32 precision throughout"을 selective precision의 출발점으로 인용합니다 | §4 "Model Details", arXiv:2101.03961 §2.4 |

### Switch Transformers (Fedus 2021, arXiv:2101.03961)

| 박자 | 내용 | 근거 |
|---|---|---|
| ① | MoE는 번역에서 성공했지만 복잡도, 통신 비용, 학습 불안정 때문에 널리 쓰이지 못했습니다. Shazeer 2017은 router에 의미 있는 gradient를 주려면 k > 1이 필요하다고 추측했고(통념, 3절), GShard는 불안정 때문에 전 구간을 float32로 학습했습니다 | Abstract, §1, §2.1, §2.4 |
| ② | token을 expert 하나에만 보내도 router의 gate 값 p_i(x)가 출력에 곱해지므로 router는 미분 가능하고 품질도 유지됩니다. 그러면 router 계산이 줄고 expert capacity를 적어도 절반으로 줄일 수 있으며 통신도 줄어듭니다 | §2 둘째 문단, §2.1 "Switch Routing" |
| ③ | y = p_{i*}(x)E_{i*}(x), capacity = (tokens/experts)×CF, loss = α·N·Σ f_i·P_i, α = 10⁻² | §2.1 식 (1)·(2), §2.2 식 (3)~(6) |
| ④ | 통제 비교: 128 expert, T5-Base와 FLOP 일치, 32 TPUv3 core, C4 100k step. neg. log perp.는 top-2 MoE-Base 대 Switch-Base가 CF 2.0에서 −1.547 / −1.554, CF 1.25에서 −1.559 / −1.553, CF 1.0에서 −1.572 / −1.561입니다. −1.50 도달 시간은 68.7 / 72.8h, 80.7 / 65.0h, 80.1 / 62.8h입니다. CF 1.0·1.25에서는 Switch가 품질과 시간 모두 앞서고, CF 2.0에서는 top-2가 앞섭니다. headline은 같은 계산 자원에서 T5-Base 대비 최대 7배 pre-training 가속입니다 | §2.3 Table 1, Abstract, Figure 1 |
| ⑤ | 안정화 기법이 Switch-XXL에는 부족해 "this remains unsolved"이고, Switch-XXL은 "sometimes unstable"이라 1M step을 다 학습하지 않았습니다. 1.6T Switch-C는 SQuAD에서 더 작은 Switch-XXL보다 낮습니다(87.7 대 89.6). ST-MoE가 이 불안정과 fine-tuning 격차를 ①로 인용하고, top-1 권고를 더 큰 규모에서 뒤집습니다 | §8 Future Work 1·2, §5.6, arXiv:2202.08906 §1·§5.2 |

### ST-MoE (Zoph 2022, arXiv:2202.08906)

| 박자 | 내용 | 근거 |
|---|---|---|
| ① | Switch-1.6T는 pre-training이 4배 빨랐지만 fine-tuning에서 더 작은 모델에 뒤졌고, FLOPs를 키운 Switch-XXL은 작은 규모에서 안 보이던 불안정으로 막혔습니다. Switch의 selective precision(router만 float32)도 "at the largest scales … insufficient to yield reliable training"이고, 안정화 수단 대부분은 품질을 크게 깎습니다. 같은 조건의 baseline은 6번 중 2번 발산했습니다 | Abstract, §1, §3 Figure 1, §3.3, Table 4 |
| ② | router는 exp를 쓰므로 logit이 크면 bfloat16 반올림 오차가 softmax 출력을 크게 바꿉니다(logit 128.5가 128로 반올림되면 출력이 36% 바뀜). logit의 logsumexp 제곱을 벌하면 logit이 작게 유지되어 반올림 오차가 줄어듭니다. logit clipping은 오차가 생긴 뒤 잘라 더 큰 불연속을 만든다며 구분합니다 | §3.3 식 (5), §3.4, 각주 7 |
| ③ | L_z = (1/B)Σ_i(log Σ_j e^{x_j^{(i)}})², L_tot = L_CE + c_B·L_B + c_z·L_z, c_z = 0.001 | §3.3 식 (5)·(6) |
| ④ | 통제 비교(Table 4): T5-XL과 FLOP을 맞춘 sparse 모델(expert 32, FFN 4개마다 MoE, train CF 1.25), mC4 20k step. 안정 비율과 neg. log perp.는 baseline 4/6, −1.755±0.02, update clipping 3/3, −4.206±0.17, router z-loss 3/3, −1.741±0.02입니다. 다른 안정화 수단은 모두 3/3이지만 품질이 떨어집니다(GEGLU 제거 −1.849, dropout 0.1 −1.822 등) | §3, Table 2~4 |
| ⑤ | 다국어 pre-training은 가속이 작고 더 불안정하며, encoder-decoder와 깊은 모델이 더 불안정합니다. attention softmax의 z-loss는 future work입니다. sparse 모델은 과적합하기 쉬워 CB·WSC에서는 dense보다 낫지 않습니다. 후속 논문이 이 한계를 ①로 인용하는지는 미확인입니다 | §9 Discussion, §4.1, §6.1 |

### Mixtral of Experts (Jiang 2024, arXiv:2401.04088)

| 박자 | 내용 | 근거 |
|---|---|---|
| ① | 원문은 앞 방법의 한계를 문제로 들지 않습니다. 동기는 MoE의 일반 장점("increases the number of parameters of a model while controlling cost and latency")뿐이고, 오픈 모델 중 첫 SOTA급 MoE를 목표로 씁니다 | §1, §6 |
| ② | 따로 통찰 문장이 없습니다. 가장 가까운 문장은 "If one increases n while keeping K fixed, one can increase the model's parameter count while keeping its computational cost effectively constant"입니다 | §2.1 |
| ③ | y = Σ Softmax(Top2(x·W_g))_i · SwiGLU_i(x), Mistral 7B 골격(4096, 32층, 14336)의 모든 FFN을 expert 8개로. GShard와의 차이로 "모든 FFN을 바꿈"과 "둘째 expert gating 단순화"를 적습니다 | §2 Table 1, §2.1 |
| ④ | 통제 비교 없음. 같은 활성 파라미터 dense나 다른 MoE와 같은 데이터·예산 비교가 없고, Mistral 7B와도 활성 파라미터와 데이터가 다릅니다. headline: 활성 13B(총 47B)로 Llama 2 70B 대비 MMLU 70.6 대 69.9, MBPP 60.7 대 49.8, GSM8K maj@8 74.4 대 69.6(자체 평가 pipeline). 사전학습 token 수와 데이터 구성은 원문에 없습니다 | §3 Table 2·Figure 3 |
| ⑤ | 메모리 비용은 활성 13B가 아니라 총 47B에 비례하고, routing overhead 때문에 "more suitable for batched workloads"입니다. routing 분석에서 주제별 특화가 보이지 않고("we do not observe obvious patterns in the assignment of experts based on the topic") 배정이 문법 쪽에 가깝습니다. DeepSeekMoE가 이 결과를 ①로 인용하지는 않습니다 | §3 "Size and Efficiency", §5 Figure 7 |

### DeepSeekMoE (Dai 2024, arXiv:2401.06066)

| 박자 | 내용 | 근거 |
|---|---|---|
| ① | GShard 같은 conventional MoE(expert = 표준 FFN 크기, top-1 또는 top-2, expert 8~16개)는 expert 특화를 막는 두 문제가 있다고 씁니다. knowledge hybridity는 expert 수가 적어 한 expert가 여러 종류 지식을 함께 담는 문제이고, knowledge redundancy는 여러 expert가 공통 지식을 중복해 배우는 문제입니다. 원문은 이를 "potentially suffer"라고 가설로 세우고 수치로 보이지 않습니다 | Abstract, §1 둘째 문단, §3.1·§3.2 |
| ② | expert를 쪼개고 그만큼 많이 켜면 같은 파라미터·연산에서 활성 조합이 크게 늘어(16개 중 2개 120가지 → 64개 중 8개 4,426,165,368가지) 지식을 더 잘게 나눠 담을 수 있고, 항상 켜지는 shared expert가 공통 지식을 맡으면 routed expert 사이의 중복이 줄어듭니다 | §1 셋째 문단, §3.1, §3.2 |
| ③ | 중간 차원을 1/m로 줄여 mN개, mK개 활성. K_s개를 shared로 떼면 routed 쪽은 mK − K_s개만 켭니다. 2B 설정은 1 shared + 63 routed 중 7개 | §3.1·§3.2 식 (6)~(11), §4.2 |
| ④ | 통제 비교: 같은 corpus·hyper-parameter, 100B token, 총 2.0B·활성 0.3B에서 GShard 대 DeepSeekMoE는 Pile loss 1.867 대 1.808, HellaSwag 50.5 대 54.8, TriviaQA 10.2 대 16.6. 파라미터와 연산이 1.5배인 GShard×1.5와 Pile loss가 1.808로 같습니다. 기여 분리(Figure 3)는 +shared, +fine-grained로 갈수록 오르지만 칸별 수치는 그림에만 있어 미확인입니다. shared를 끄고 routed를 하나 더 켜면 Pile loss 1.808 → 2.414 | §4.2 Table 1, §4.3 Table 2, §4.4 Figure 3, §4.5 |
| ⑤ | 16B에서 더 잘게 쪼개지 않았습니다("potential reduction in computational efficiency associated with excessively small expert sizes"). balance factor를 키우면 "it will compromise the model performance"여서 0.001로 낮췄습니다. 후속 Loss-Free는 DeepSeekMoE를 backbone으로 쓰고 aux loss의 균형·성능 trade-off를 ①로 듭니다(이 문장을 직접 인용하지는 않음) | §5.1.2, §3.3, arXiv:2408.15664 §1 |

### Scaling Laws for Fine-Grained MoE (Krajewski 2024, arXiv:2402.07871)

| 박자 | 내용 | 근거 |
|---|---|---|
| ① | 앞 연구들은 MoE와 dense의 효율 차이가 규모가 커지면 좁아지거나(Artetxe 2022) dense가 MoE를 앞선다고 했습니다(Clark 2022). 원문은 이 결론이 학습 token 수 고정(Clark은 D = 130B)과 expert 크기 = FFN 크기라는 두 암묵적 가정에서 나왔다고 봅니다 | §1 둘째·셋째 문단, §2, §3.2 |
| ② | expert 크기를 G = d_ff/d_expert로 풀고 G개를 켜면 활성 파라미터는 그대로이면서 token과 expert를 더 정밀하게 대응시켜 loss가 G의 거듭제곱으로 줄고, token 수까지 compute-optimal로 고르면 MoE 이득은 규모가 커질수록 커집니다 | §4, §5.1 식 (4), §6.3 |
| ③ | L(N, D, G) = c + (g/G^γ + a)/N^α + b/D^β, 계수 a 18.1, α 0.115, b 30.8, β 0.147, g 2.1, γ 0.58, c 0.47. router FLOPs를 넣은 예산 제약에서 N, D, G를 최적화 | §4 식 (3), §5.3 식 (9), §5.4 Table 1, §6.1 식 (10) |
| ④ | 통제 비교: N과 D를 고정하고 G만 바꾸면 loss가 G의 거듭제곱 꼴로 줄어듭니다(예: N = 64 × 25M, D = 16B, G = 1~16). 칸별 loss는 그림에만 있어 미확인입니다. 실험 범위는 100회 이상, 129M~3.7B, 16B~130B token, G 1~16, E = 64 고정이고 적합 RMSE 0.015입니다. compute-optimal G는 2.95e18 FLOPs에서 8, 5.69e24 이상에서 64로 예측되며 이는 외삽입니다. "10²⁰ FLOPs에서 dense 대비 20배, 10²⁵ 이상에서 40배 이상 절약"도 외삽입니다 | §5.1 Figure 3(a)·4, §5, §5.4, Table 2, Figure 1(b) |
| ⑤ | G가 매우 크면(router 파라미터가 expert 활성 파라미터를 넘으면) 성능이 떨어집니다. E = 64로 고정해 E를 식에 넣지 못했고, 비용을 FLOPs로만 모델링해 분산 학습의 전송 비용이 빠졌습니다("increasing G can lead to higher transfer costs"). 후속 논문이 이를 ①로 인용하는지는 미확인입니다 | §7 |

### Loss-Free Balancing (Wang 2024, arXiv:2408.15664)

| 박자 | 내용 | 근거 |
|---|---|---|
| ① | GShard·Switch의 aux loss는 language modeling 목적과 충돌하는 "interference gradients"를 만듭니다. α를 1e-2, 1e-3, 1e-4, 0으로 바꾸면 α가 작을 때는 routing collapse(MaxVio 증가), 클 때는 perplexity 악화가 나타나 균형과 성능 사이의 dilemma가 됩니다. α별 수치는 그림에만 있어 미확인입니다 | Abstract, §1, §2.2 Figure 2 |
| ② | bias b_i를 top-K 선택에만 더하고 출력 가중치에는 넣지 않으면 b는 loss gradient를 만들지 않고 어떤 expert로 보낼지만 바꿉니다. b는 직전 batch 부하만 보고 갱신하므로 미래 token이 새지 않습니다 | §3 식 (3) 아래, §3 "historical balance condition" |
| ③ | s + b로 TopK, g = s(정규화 없음), e_i = c̄ − c_i, b_i ← b_i + u·sign(e_i), u = 0.001 | §3 식 (3), Algorithm 1 |
| ④ | 통제 비교: DeepSeekMoE 구조(sigmoid gate, routed 64 중 6, shared 2), 1B는 100B token, 3B는 200B token, baseline은 aux loss α = 0.001. validation perplexity / MaxVio_global이 1B 9.56 / 0.72 → 9.50 / 0.04, 3B 7.97 / 0.52 → 7.92 / 0.04입니다. 결론 절은 3B를 "300B tokens"로 적어 §4.1의 200B와 어긋납니다 | §4.1, §4.2 Table 2, §6 |
| ⑤ | 원문에 한계 절은 없습니다. 실험 안에서 고정 step u의 민감도가 드러납니다. u = 0.0001이면 초기 수렴이 느리고, u = 0.01이면 후반 bias가 흔들립니다. softmax gate에서는 sign 갱신을 그대로 쓰지 못합니다. 규모는 최대 3B입니다. V3는 sequence 안 불균형에 작은 sequence aux를 더하고, Su 블로그와 K3는 고정 γ를 ①로 받습니다 | §4.3 Figure 4, 부록 C.2, arXiv:2412.19437 §2.1.2, 블로그 "方法回顾", arXiv:2607.24653 §2.3.3 |

### DeepSeek-V3 MoE (DeepSeek-AI 2024, arXiv:2412.19437)

| 박자 | 내용 | 근거 |
|---|---|---|
| ① | 통상 해법인 aux loss에 대해 "too large an auxiliary loss will impair the model performance"라고 쓰고 Loss-Free를 근거로 듭니다. V2 대비 변경 이유도 "to mitigate the performance degradation induced by the effort to ensure load balance"입니다. 새 수치는 없습니다 | §2.1.2, §2.1 첫 문단 |
| ② | aux-free는 batch 단위로 균형을 맞추고 sequence마다 도메인 안 균형을 강제하지 않으므로 expert가 도메인별로 더 특화됩니다. 같은 batch 단위 균형이면 aux loss도 같은 성능을 냅니다 | §4.5.3, Figure 9 |
| ③ | s = Sigmoid(u^T e), 선택된 점수 안에서 정규화, s + b의 TopK, γ = 0.001(처음 14.3T token) → 0(마지막 500B), sequence-wise L_Bal α = 0.0001, node-limited M = 4(V2의 device-limited routing을 이음), 256 routed + 1 shared, 8개 활성, 폭 2048, 앞 3층 dense | §2.1.2 식 (12)~(20), §4.2 |
| ④ | 통제 비교: 같은 데이터·구조에서 aux loss를 모두 빼고 aux-free로 바꾸면 Small MoE(15.7B 중 2.4B, 1.33T token) Pile-test BPB 0.727 → 0.724, GSM8K 27.1 → 29.6, Large MoE(228.7B 중 20.9B, 578B token) BPB 0.656 → 0.652, HumanEval 40.2 → 46.3입니다. Large MMLU는 68.3 → 67.2로 떨어집니다. 이 ablation에는 sequence aux가 없어 V3 조합 자체를 검증한 것은 아닙니다. batch-wise 비교에서 validation loss는 1B seq aux 2.258 / aux-free 2.253 / batch aux 2.253입니다 | §4.5.2 Table 5, §4.5.3 |
| ⑤ | batch 단위 균형은 일부 sequence·작은 batch 안의 불균형과 추론 시 도메인 이동에 약해 큰 EP·DP micro-batch와 redundant expert 배치로 대응합니다. γ는 고정 hyper-parameter라 마지막 500B에서 0으로 끕니다. K3와 Su 블로그가 이 고정 γ sign 갱신을 ①로 받습니다 | §4.5.3 마지막 문단, §3.4, §4.2, arXiv:2607.24653 §2.3.3 |

### Quantile Balancing (Su Jianlin 2026-02-22, 블로그 spaces.ac.cn/archives/11619)

| 박자 | 내용 | 근거 |
|---|---|---|
| ① | Loss-Free에는 aux loss 계수가 없지만 b의 학습률 역할을 하는 γ를 조정해야 합니다. 권장값 γ = 10⁻³은 sigmoid 점수와 묶여 있어 활성화 함수를 바꾸면 다시 맞춰야 하고, 앞쪽 MoE 층처럼 점수 분포가 기형인 층이나 모델·expert 수 n이 큰 경우에는 고정 γ로 균형이 맞지 않습니다. 수치는 없습니다. K3는 "balancing the load of nearly 10³ experts exceeds the regime in which existing auxiliary-loss-free bias updates remain well behaved"라고 씁니다(수치 없음) | 블로그 "方法回顾", arXiv:2607.24653 §2.3·§2.3.3 |
| ② | 균형 배정을 "token마다 k개, expert마다 정확히 mk/n개" 제약의 정수계획으로 놓으면 LP 완화도 0/1 해를 갖고, dual 변수 α_i(token)와 β_j(expert)의 좌표 최소화가 각각 정확한 (1 − k/n) 분위수로 닫힙니다. Loss-Free의 sign 갱신은 같은 dual 목적의 SignSGD 한 step이고 QB는 그 좌표의 정확한 최솟값으로 바로 가므로 학습률 같은 hyper-parameter가 없습니다 | 블로그 "线性规划"~"交替迭代", "梯度下降", arXiv:2607.24653 부록 C |
| ③ | 블로그: 직전 β로 top-k를 고른 뒤 α를 s − β의 (k+1)번째 값으로, β를 s − α의 열별 (mk/n + 1)번째 값으로 step마다 갱신하고, 소배치마다 β를 구해 평균합니다. K3 식 (14)는 b = b̂ − mean(b̂)을 더하고 다음 step부터 적용하며, expert별 histogram bin 수를 all-reduce해 전역 분위수를 구합니다 | 블로그 "小心陷阱" 알고리즘, arXiv:2607.24653 §2.3.3 식 (14), 부록 D |
| ④ | 통제 비교 조건 미기재. 블로그 그림 "第一层MoE的MaxVio对比图" 한 장이 전부입니다. 첫 MoE 층 MaxVio를 약 16k step 비교하면 Loss-Free는 끝에서 약 1, QB는 약 0.6~0.7입니다(그림 판독). 모델 크기, token 수, n, k, γ가 적혀 있지 않고 loss 비교도 없습니다. 블로그는 "对于原本SignSGD规则就能均衡的层，QB通常不会更有优势"라고 스스로 한정합니다. K3에는 QB 단독 ablation이 없고 "within a few update steps", "no measurable residual load imbalance"는 데이터 없이 주장만 합니다 | 블로그 그림과 앞 문단, arXiv:2607.24653 부록 C·D, [K3] 개선 제안 |
| ⑤ | 전역 batch가 수백만이라 정확한 분위수를 구하기 어렵고 소배치 평균은 근사입니다. SignSGD로 이미 균형이 맞는 층에서는 이득이 없고, mk/n이 정수라고 가정합니다. K3 부록 D는 rank별 분위수 평균이 전역 분위수와 "generally differs"해 histogram으로 바꿨다고 씁니다. 후속 Exact QB(arXiv:2609.28053)가 이를 ①로 든다는 것은 [R] 기준이고 원문은 미확인입니다 | 블로그 "小心陷阱", arXiv:2607.24653 부록 D, [R] 4절 |

### Hash Layers (Roller 2021, arXiv:2106.04426)

| 박자 | 내용 | 근거 |
|---|---|---|
| ① | 학습 router의 문제를 듭니다. Switch는 균형 항이 없으면 부하가 쏠리거나 퇴화하고, BASE는 이를 linear assignment로 풀려고 합니다. router를 expert와 함께 최적화하면 학습 중 expert가 맡는 token이 계속 바뀌어 사상을 배우기 어렵습니다. Switch 1x64(Reddit)는 balancing 계수 0이면 valid PPL 24.80으로 dense(24.90)와 거의 같고, 0.01~0.5면 23.65~23.95입니다 | §1 셋째 문단, §2 끝, §3, §5.3.3, Appendix A Table 9 |
| ② | 자연어에서는 현재 입력 token 자체가 routing에 충분한 정보이고(n-gram이 괜찮은 언어 모델이라는 귀납 편향), expert 수가 많으면 많은 routing 선택이 통하므로 router를 배울 필요가 줄어듭니다. 고정 사상이라 학습 중 소속이 바뀌지 않습니다 | §4 둘째 문단, §5.3.1, §3 |
| ③ | h = FFN_{hash(x_t)}(h̄), expert 1개, router 파라미터 없음. Random(무작위 고정), Balanced(빈도순 greedy), Clustered·Bigram·Previous 등 변형 | §3 식 (4), §3.1, §3.2 |
| ④ | 통제 비교(같은 파라미터·계산량, 11층 decoder의 7번째 층만 sparse, 100k update): Reddit 1x64(751M) Switch 23.65 / Hash 23.16, 1x128(1.28B) 23.52 / 22.89, RoBERTa+cc100en 1x64 27.41 / 26.99(valid PPL). BASE와는 4.5B에서 Hash가 매 step 낮은 PPL이고 updates-per-second가 약 11% 높습니다(수치는 그림에만, 미확인). 해시 ablation은 Balanced 23.16, Random 23.22, Clustered 23.90, Bigram 24.19입니다 | §5.2, Table 1·2·3, §5.3.4 Figure 2 |
| ⑤ | 실험이 4.5B까지입니다. module이 적으면(5x16) Switch와 비슷하거나 지고(23.00 대 23.21), 큰 사전(Wikitext-103)에서는 Switch보다 나쁩니다. 층 위치는 뒤쪽이 가장 좋고 1층이 가장 나쁩니다. 저자들은 "none of the current approaches are routing particularly well"이라 쓰고 learning-to-route 연구를 이어 가자고 맺습니다 | §6, §5.3.1, Figure 3, Table 4 |

### DeepSeek-V4 MoE (DeepSeek-AI 2026, arXiv:2606.19348)

| 박자 | 내용 | 근거 |
|---|---|---|
| ① | 원문은 세 변경의 이유를 밝히지 않습니다. MoE 변경을 "only minor adjustments from DeepSeek-V3"라 부르고 "Designs Inherited from DeepSeek-V3" 절에 둡니다. node 제한 제거에는 효율 보전 방법("carefully redesign the parallelism strategy")만 적습니다. §3.1의 "통신을 계산 뒤에 숨길 수 있다"를 node 제한 제거의 이유로 잇는 문장은 없습니다(미확인) | §2, §2.1, §3.1 |
| ② | 미확인. Sqrt(Softplus), node 제한 제거, 앞 3층 Hash routing이 왜 되는지 원문에 한 문장도 없습니다. [V4]의 "초반 학습 안정성을 확보한다"는 원문에 없습니다 | §2.1, [V4] 아키텍처 절 |
| ③ | 점수 Sigmoid → Sqrt(Softplus), aux-free bias(0.001) + sequence loss(0.0001), node 수 제약 없음, "Hash routing strategy for the first 3 MoE layers"(token ID에 대한 사전 정의 해시). Pro 61층 (384, 6, 1, 3072) 1.6T/49B, Flash 43층 (256, 6, 1, 2048) 284B/13B. V3는 (256, 8, 1, 2048), 앞 3층 dense | §2.1, §4.2.1, §4.2.2, arXiv:2412.19437 §4.2 |
| ④ | 통제 비교 없음. 세 변경 각각의 on/off 비교가 없습니다. headline: V4-Flash-Base(13B/284B, 32T token)가 V3.2-Base(37B/671B)를 MMLU 88.7 대 87.8, MMLU-Pro 68.3 대 65.5로 앞서지만, 원문은 이 이득을 구조·데이터·학습 개선 전체에 돌립니다 | §4.3.2 Table 1 |
| ⑤ | 위험을 줄이려 검증된 구성요소를 많이 남겨 구조가 복잡해졌고, routing이 MoE 층 outlier와 loss spike를 키워 Anticipatory Routing과 SwiGLU clamping을 썼지만 원리는 "insufficiently understood"라고 씁니다. 향후 방향으로 "more sparse embedding modules (Cheng et al., 2026)"(= Engram)을 듭니다 | §6, §4.2.3 |

### LatentMoE (Elango 2026, arXiv:2601.18089)

| 박자 | 내용 | 근거 |
|---|---|---|
| ① | 기존 MoE는 "high-level sparsity arguments"로 설계되고 offline throughput 위주로 최적화되어 지연·메모리 대역폭·통신 제약을 거의 고려하지 않습니다. Qwen3-235B-A22B를 GB200, EP = 64로 serving하면 compute-bound가 되려면 expert당 token이 1,418개 이상이어야 하는데 저지연 serving에서는 수백 개라 weight load에 묶이고, throughput 영역에서는 통신 시간이 계산의 약 9배입니다. DeepSeekMoE의 한계를 문제로 드는 문장은 없습니다 | Abstract, §1, §2.1, §2.2 |
| ② | 통신(∝ K·d)과 weight load(∝ d·m)를 줄이되 품질을 지키려면 token당 비선형 예산 K·m은 유지해야 하므로 줄일 축은 d뿐입니다(하한 r_eff). 아낀 비용으로 N과 K를 α = d/ℓ배 늘리면 비용은 그대로이고 조합 수는 늘어난다는 가설입니다("We hypothesize") | §2.3 Principle III~V |
| ③ | W↑ Σ p E_i(W↓x; ℓ) + shared E_j(x; d), N′ = αN, K′ = αK, router와 shared는 원래 폭 d | §3 식 (1)·(2) |
| ④ | 통제 비교(baseline은 DeepSeek-V2-lite 구조 granular MoE, 같은 hyper-parameter, α = 4): 95BT-8BA, ℓ = 1024, 300B token에서 baseline(활성 8.47B/전체 94.4B) 대 ℓ-MoE(8.44B/94.8B)는 MMLU-Pro 29.26 → 34.91, MMLU 58.95 → 62.23, Code 40.33 → 41.50입니다. Hybrid Mamba-Attention 73BT-8BA, 1T token에서는 MMLU-Pro 48.30 → 52.87입니다 | §4, Table 2, §4.2 Table 3·4 |
| ⑤ | 품질은 α ≤ 4에서만 유지되고, expert를 늘리지 않고 압축만 하면 품질이 크게 떨어집니다. H100 2장 vLLM FP8에서 동시성이 높으면 throughput이 최대 6% 낮고 latent GEMM이 작아 SM-bound 위험이 있습니다. 실험 규모는 95B까지입니다. K3는 896 expert에서 "original LatentMoE directly applies W↑ to … u, whose scale can vary"를 ①로 인용합니다 | §4.1 Fig. 3·4, §4.3 Table 5, arXiv:2607.24653 §2.3·§2.3.1 |

### Kimi K3 Stable LatentMoE + SiTU-GLU (Moonshot 2026, arXiv:2607.24653)

| 박자 | 내용 | 근거 |
|---|---|---|
| ① | LatentMoE를 896 routed expert, k = 16으로 키우면 vanilla 설계의 두 failure mode가 커집니다. routed 경로가 W↓, 게이트 expert FFN, W↑로 거의 네 번 연속 행렬곱을 거쳐 2.8T 규모에서 내부 activation이 폭발하고, 약 10³개 expert의 균형은 고정 γ aux-free bias가 잘 듣는 범위를 넘습니다. LatentMoE 원본은 크기가 흔들리는 u를 그대로 W↑에 넣고, SwiGLU는 두 곱 인수가 모두 무계입니다. 수치는 없습니다 | §2.3, §2.3.1, §2.3.2, §2.3.3 |
| ② | RMSNorm을 가중합 u와 W↑ 사이에 두면 routed 경로가 full-width shared 경로와 합쳐지기 전에 크기 변동에 덜 민감해집니다. SiTU-GLU는 βtanh(·/β) soft-cap으로 원점 근처는 SwiGLU와 1차까지 같게 두면서 출력을 β₁β₂ = 100으로 묶고, hard clamp와 달리 경계 밖에서 gradient가 0이 되지 않습니다 | §2.3.1, §2.3.2 식 (12), App. B |
| ③ | y = Σ_{j=1}^{2} E_shared(x) + W↑ RMSNorm(u), β₁ = 4, β₂ = 25, ℓ = 3584, (896, 16, 2, 3072), QB | §2.3 식 (11)·(12), Table 1 |
| ④ | 통제 비교 없음. RMSNorm은 "consistently improves validation loss and downstream benchmarks"라고만 쓰고 수치·조건이 없으며, SiTU-GLU 대 SwiGLU ablation도 없습니다. headline: K2 대비 scaling efficiency 약 2.5배(OOD validation loss scaling-law 곡선)이고, 이는 KDA·AttnRes·Stable LatentMoE·데이터·recipe를 합친 효과입니다 | §2.3.1, App. B, §3.2 Fig. 7 |
| ⑤ | 원문에 한계 절이 없습니다. expert 수와 활성 수가 늘어 scheduling overhead가 커지고 전용 kernel이 필요합니다. β 값을 고른 근거는 원문에서 찾지 못했습니다. vault 분석자는 구성요소별 ablation 부족을 지적합니다. 후속 ① 인용은 미확인입니다 | §8, §5.4.2, [K3] 4절 |

### Engram (DeepSeek 2026, arXiv:2601.07372 v2)

| 박자 | 내용 | 근거 |
|---|---|---|
| ① | MoE를 "de facto standard"로 인정한 채, Transformer에 "native knowledge lookup primitive"가 없어 개체명·상투구 같은 정적 패턴을 계산으로 흉내 낸다는 점을 막힌 지점으로 세웁니다. "Diana, Princess of Wales"는 층 1~6의 attention과 FFN을 거쳐야 개체로 확정되고, 원문은 이를 "expensive runtime reconstruction of a static lookup table"이라 부릅니다. MoE의 한계가 아니라 다른 갈래(언어학, N-gram 모형, 해석 연구)에서 가져옵니다 | Abstract, §1 2~3문단, §6.1, Table 3 |
| ② | 조건부 계산(MoE)과 조건부 메모리(N-gram 조회)는 보완하는 두 sparsity 축입니다. 정적 패턴을 O(1) 조회로 넘기면 앞쪽 층이 재구성 일에서 풀려나 유효 깊이가 늘고, 주소가 token ID만으로 정해져 표를 host 메모리에서 미리 가져올 수 있습니다 | §1 4문단, §3, §6.1(LogitLens·CKA), §2.5 |
| ③ | 정규화한 token ID의 suffix N-gram을 K개 해시 head로 조회해 이어 붙이고, h_t를 query로 하는 스칼라 gate로 조절한 뒤 depthwise causal conv + SiLU를 거쳐 residual에 더함. 실험은 모두 mHC(M = 4)에서 branch별 gate | §2.2~2.4 식 (1)~(6) |
| ④ | 통제 비교: (a) 총·활성 파라미터를 같게(P_tot/P_act ≈ 10) 두고 2e20 FLOPs(5.7B/활성 568M)와 6e20 FLOPs(9.9B/993M)에서 ρ를 바꾸면 loss가 U자이고 최적은 ρ ≈ 75~80%입니다. 9.9B에서 ρ = 100%는 1.7248, ρ ≈ 80%는 1.7109입니다. 학습 token 수는 본문에 없습니다(미확인). (b) 262B token, 활성 3.8B·총 26.7B에서 MoE-27B 대 Engram-27B(ρ = 74.3%)는 validation loss 1.634 → 1.622, MMLU 57.4 → 60.4, BBH 50.9 → 55.9, HumanEval +3.0 | §3.1, Figure 3 left, §4.1 Table 1 |
| ⑤ | 원문에 한계 절은 없습니다. ρ → 0이면 "memory cannot replace computation"이고, 최적 ρ는 고정 sparsity(비율 ≈ 10)에서만 확인했습니다. 앞 층에 넣을수록 offload 효과는 크지만 gate 문맥이 약해지고 지연을 숨길 구간도 줄어듭니다. 추론 시 Engram을 끄면 사실 지식 성능이 29~44%만 남습니다 | §3.1, §2.5, §6.2, §6.3 Figure 6 |

### Scaling Embeddings Outperforms Scaling Experts (Meituan LongCat 2026, arXiv:2601.21204 v2)

| 박자 | 내용 | 근거 |
|---|---|---|
| ① | MoE는 sparsity scaling의 표준이 됐지만 규모와 sparsity가 커질수록 이득이 줄고(Abnar 2025 인용), expert 확장은 통신 비용과 메모리 대역폭에도 막힙니다. 원문 실험에서도 MoE loss는 총/활성 비율에 log-linear여서, 비율이 높을수록 같은 loss 감소에 훨씬 많은 expert 파라미터가 듭니다 | Abstract, §1, §3.1 Figure 2 |
| ② | embedding 층은 O(1) 조회라 routing 비용 없이 파라미터를 늘릴 수 있는 직교 축이므로, expert 이득이 줄어든 고비율 구간에서는 해시 n-gram embedding에 파라미터를 주는 편이 같은 총 파라미터에서 loss가 낮습니다 | §1 2문단, §3.1 Summary |
| ③ | OverEncoding(Huang 2025) 형식을 채택: e_i = 1/((N−1)K+1)·(E_0 + Σ W E_{n,k}(H_{n,k}(…))), 다항식 rolling hash mod V_n, Embedding Amplification(√D 배율 또는 LayerNorm) | §2 식 (1)~(3), §3.2.4 |
| ④ | 통제 비교: (a) 활성 280M·790M·1.3B, 300B token에서 NE 모델마다 expert를 늘려 총 파라미터를 같게 한 MoE와 짝지으면 적정 비율에서 NE가 낮습니다. 280M은 비율 20을 약간 넘는 곳에서 교차하고 30을 넘으면 NE가 집니다. loss 값은 그림에만 있습니다(미확인). (b) LongCat-Flash-Lite(68.5B, NE 31.4B) 대 Vanilla(같은 총 파라미터 MoE) 1.3T token 시점: BBH 38.54 → 43.67, GPQA 25.37 → 29.66, MMLU 64.81 → 64.01(소폭 하락) | §3, §3.1·§3.2.1 Figure 2, §3.3.1 Figure 6, §6.2 Table 1 |
| ⑤ | 저비율 base에서는 expert 추가보다 못하고, NE가 총 파라미터의 50%를 넘으면 MoE에 집니다. 깊이가 20층을 넘으면 이득이 크게 줄고(pre-norm에서 embedding 신호 희석), NE는 I/O·통신 비용을 더해 속도 이득에는 큰 batch가 필요합니다. 후속 ① 인용은 미확인입니다 | §3.1, §3.2.1, §3.3.2 Figure 7b, §4.1·§4.2 |

## 3. 통념 장 후보

| 순위 | 논문 | 통념 → 이 논문 | 원문 명시 | 단독 장 판단 |
|---|---|---|---|---|
| 1 | Switch | 통념: router에 의미 있는 gradient를 주려면 k > 1 expert가 필요하다 → 이 논문: CF 1.0·1.25에서 top-1이 top-2보다 품질(−1.561 대 −1.572)과 −1.50 도달 시간(62.8h 대 80.1h) 모두 앞섬 | 명시. §2.1 "Shazeer et al. (2017) conjectured that routing to k > 1 experts was necessary … Contrary to these ideas, we instead use a simplified strategy where we route to only a single expert." 단서 둘: Shazeer 2017 원문에는 "필요하다"는 문장이 없고 Switch가 재구성한 추측입니다. CF 2.0에서는 top-2가 앞서고, ST-MoE §5.2 Table 8이 큰 규모에서 이 권고를 다시 뒤집습니다("This revises an earlier recommendation from Fedus et al. (2021)") | 단독 장 1장. Table 1의 CF별 3쌍(6값)이 화면 원칙 안에 들어가고, ST-MoE의 재반전을 ⑤로 같은 장에 둘 수 있습니다 |
| 2 | Fine-grained scaling law | 통념 둘: (가) expert는 FFN 크기(G = 1)로 둔다, (나) MoE 이득은 규모가 커지면 사라진다(Clark 2022) → 이 논문: N·D 고정에서 G를 키울수록 loss가 낮고, token 수를 함께 최적화하면 compute-optimal G > 1이며 이득은 커짐 | 명시. Abstract "the common practice of setting the size of experts in MoE to mirror the feed-forward layer is not optimal at almost any computational budget", §1 "previous claims lose their validity when we relax certain implicit assumptions", 기여 3 "contrary to the results from Clark et al. (2022)". §3.1이 Mixtral을 G = 1 관행의 예로 듭니다 | 단독 장 1장. 실험 근거(Figure 3(a), G = 1~16)와 외삽 예측(Table 2의 G = 64, Figure 1(b)의 20×·40×)을 화면에서 구분해야 합니다 |
| 3 | Loss-Free Balancing | 통념: aux loss 방식은 균형과 성능 사이의 trade-off를 피할 수 없다 → 이 논문: 1B·3B에서 perplexity와 MaxVio가 함께 개선(9.56 / 0.72 → 9.50 / 0.04) | 명시. §1 "existing MoE methods always need to consider the trade-off between load balance and model performance", §3 "a perfect trade-off may not exist", §4.2 "breaking the dilemma". 사용자가 든 "aux loss가 필요하다"는 원문이 "Existing methods commonly employ an auxiliary loss"(Abstract)로 관행만 서술합니다 | 근거 장 제목을 통념 형식으로 씁니다. Table 2가 ④를 겸하므로 장을 따로 늘리지 않아도 됩니다 |
| 참고 | DeepSeekMoE | 관행: expert는 표준 FFN 크기이고 token당 1~2개, expert 8~16개 → 같은 파라미터·FLOPs에서 1/4 크기 expert top-7 + shared 1이 GShard보다 Pile loss 1.867 → 1.808 | 부분. §1 "Conventional MoE architectures … each structurally identical to a standard FFN", "existing MoE practices often employ a limited number of experts (e.g., 8 or 16)". "널리 믿어진다"는 문장은 없고 "face challenges"로 씁니다 | 단독 장 불필요. 같은 관행은 Fine-grained law가 통념으로 명시하므로 2순위 장이 맡고, DeepSeekMoE 근거 장 제목에는 "관행"으로 씁니다 |
| 참고 | Hash Layers | 표준 방식: router를 학습한다 → 64·128 module에서 학습 없는 고정 해시가 Switch보다 0.4~0.6 PPL 낮음 | 부분. §1 "A standard approach is to train a layer of weights that makes the routing decision". 결론은 통념 반전이 아니라 "none of the current approaches are routing particularly well"입니다. Random(불균형)과 Balanced의 차이가 0.06 PPL이라 균형이 품질보다 효율 문제에 가깝다고도 씁니다(§5.3.2) | 단독 장 후보로 약합니다. 근거 장 제목을 "표준: router 학습 → Hash: 64 module 이상에서 고정 해시가 더 낮은 PPL"로 쓰는 정도를 권합니다. module이 적으면 지는 조건을 함께 적어야 합니다 |
| 참고 | LongCat n-gram embedding | 통념: sparsity는 expert를 늘려 키운다 → 고비율 구간에서 n-gram embedding 확장이 같은 총 파라미터 MoE보다 낮은 loss | 부분. Abstract "MoE architectures have become the standard for sparsity scaling", §1 "the dominant paradigm". 결론은 "in specific regimes"로 한정되고, NE ≤ 50%·얕은 모델 조건이 붙습니다 | 단독 장 불필요. 장 42를 근거 장으로 바꾸며 제목에 조건(비율, 50% 상한)과 함께 씁니다 |
| 참고 | LatentMoE | "MoE serving은 FLOP-bound가 아니다" → 같은 활성·전체 파라미터에서 MMLU-Pro +5.65 | 부분. §5 "we challenge the original MoE design paradigm for the first time", "efficient MoE serving is not FLOP-bound; reducing FLOPs alone is not enough". 널리 믿어진다는 문장은 없습니다 | 단독 장 불필요. LatentMoE ①에 씁니다 |
| 참고 | ST-MoE | "안정화는 품질을 대가로 한다" → z-loss는 3/3 안정에 품질 동등 | 부분. §3 "these often come at an untenable expense to model quality"(전제로 서술) | 단독 장 불필요. ST-MoE 근거 장 제목에 씁니다 |

나머지 10편(GELU, SwiGLU, Sparsely-Gated MoE, GShard, Mixtral, V3, QB, V4, K3, Engram)은 원문이 통념 문장을 세우지 않았습니다. Sparsely-Gated MoE는 §1.1에서 "conditional computation은 이론상 유망하나 아무도 실현하지 못했다"는 난제를 세우지만 믿음을 뒤집는 형식이 아니라 기술 난제 목록입니다. Engram은 "MoE has become the de facto standard"를 인정한 채 보완 축을 더합니다. GELU의 §1 "the activation choice has remained a necessary architecture decision … lest the network be a deep linear classifier"는 통념에 가깝지만 원문이 수치로 반박하지 않습니다.

## 4. 장 구성안

추천은 B안(59장)입니다. A안은 최소 변경 baseline입니다.

- A안(49장): Switch 통념 장 1장만 더합니다. 나머지 ①②는 각 논문 첫 장(대부분 유도 장)의 제목·카드 머리에, ④⑤는 마지막 장에 한 줄 카드로 더합니다. 계보도는 네 화살표를 고치고 모든 화살표에 앞 논문 ⑤를 라벨로 붙입니다. 유도 장은 "산문 한두 문장 이하"와 "비교 값 6개 안팎" 원칙이 걸려 있어, 통제 비교를 기존 장에 더하면 밀도 원칙을 넘길 가능성이 큽니다. 한 장짜리 논문(Mixtral, Fine-grained law)은 ①②와 ④⑤가 한 화면에 몰립니다.
- B안(59장): 원문에 통제 비교가 있는 논문 11편에 "근거와 한계" 장을 한 장씩 더하고, 그 가운데 Switch·Fine-grained law는 통념 장으로, Loss-Free는 통념 제목으로 씁니다. Engram(장 40), LongCat(장 42), QB(장 29)는 기존 마지막 장을 근거 장으로 바꿔 장을 늘리지 않습니다. 원문에 통제 비교가 없는 GShard·Mixtral·V4·K3는 장을 늘리지 않고 "통제 비교 없음"과 headline을 기존 장에 적습니다. 논문당 2~3장 원칙은 지킵니다(GELU·SwiGLU·DeepSeekMoE 등은 3장, Engram 3장 유지).

| 묶음 | 현재 | B안 | 바꿀 점 |
|---|---|---|---|
| 표지·결론·동기·계보도·통일 표기 | 6 | 6 | 장 3 제목의 "2/3 이상"을 고칩니다(5절). 계보도는 네 화살표를 고치고 라벨을 앞 논문 ⑤로 바꿉니다(아래 라벨안) |
| GELU | 2 | 3 | 장 7에 ①(ReLU의 부호 gating과 dropout의 분리, Transformer보다 앞섬)과 ②(확률적 정규화기의 기댓값), 근거 장에 4개 과제 error(GELU / ReLU / ELU)와 ⑤(T5-Base에서 ReLU와 차이 없음) |
| SwiGLU | 2 | 3 | 장 9에 ①(GLU 갈래를 FFN으로)과 ②("원문은 이유를 밝히지 않음"), 근거 장에 Table 1(ReLU 1.677 / GELU 1.679 / SwiGLU 1.636, 4회 반복 σ)과 ⑤(무계 곱 인수, K3가 이어받음) |
| Sparsely-Gated MoE | 2 | 3 | 장 11에 ①(다섯 난제 중 batch 축소·균형 loss)과 ②(0 gate 계산 생략, batch 키우기), 근거 장에 Table 7(46.0 → 34.1, 계산량 일치)과 균형 loss ablation(max/mean 17.80 → 1.14), ⑤(131,072에서 하락) |
| GShard | 2 | 2 | 장 13에 ①(dense 2.3B 235.5 core-year, naive top-k 불균형)과 ②(sublinear), 장 14에 "통제 비교 없음"과 Table 3 headline, ⑤(float32 학습, 1T 불안정) |
| Switch | 2 | 3 | 통념 장 1장(Table 1 CF별 3쌍, ST-MoE 재반전). 장 15에 ①(k > 1 통념, float32)과 ② |
| ST-MoE | 2 | 3 | 장 17에 ①(Switch-XXL 불안정, selective precision 부족)을 aux loss 공백 대신, 근거 장에 Table 4(baseline 4/6 −1.755, z-loss 3/3 −1.741, 다른 수단의 품질 하락)와 ⑤ |
| Mixtral | 1 | 1 | 장 19에 "통제 비교 없음"과 Llama 2 70B headline, ⑤(메모리 47B, 주제 특화 없음). 머리를 GShard 대비 설계 차이로 |
| DeepSeekMoE | 2 | 3 | 장 20에 ①(knowledge hybridity·redundancy, GShard 출발), 근거 장에 Table 1(1.867 → 1.808, GShard×1.5와 동률)·shared 끄기(2.414)와 ⑤(너무 작은 expert의 효율, 균형 loss가 성능을 해침) |
| Fine-grained law | 1 | 2 | 통념 장 1장(Figure 3(a) 실험 범위와 Table 2 외삽 구분, ⑤ 전송 비용·E 고정) |
| Loss-Free | 2 | 3 | 장 23에 ①(α dilemma, GShard·Switch 출처), 근거 장을 통념 제목으로(Table 2)와 ⑤(u 민감도) |
| DeepSeek-V3 | 2 | 3 | 장 25에 ①(V2 대비 균형 때문의 성능 저하), 근거 장에 Table 5와 §4.5.3(batch-wise aux도 같은 loss)과 ⑤(작은 batch·추론 불균형, 고정 γ) |
| Quantile Balancing | 3 | 3 | 장 27에 ①(γ 조정, sigmoid 결합, 큰 n의 일부 층)과 ②(LP dual, hyper-parameter 없음), 장 29를 근거 장으로 바꿔 블로그 그림(조건 미기재)·K3 주장(데이터 없음)과 ⑤(분위수 근사, 이미 균형인 층에서 이득 없음). deck 시뮬레이션은 "예시"로 한정 |
| Hash Layers | 2 | 3 | 장 30에 ①(균형 항 필요, 소속 변동, Switch·BASE 출처)과 ②(현재 token으로 충분), 근거 장에 Table 1·3(Switch 23.65 대 Hash 23.16, Random 23.22)과 ⑤(4.5B, 적은 module, 1층 최악) |
| DeepSeek-V4 | 2 | 2 | 장 32에 V3 구성 튜플과 "원문은 이유를 밝히지 않음", 장 33에 "통제 비교 없음"과 headline·⑤(outlier, "insufficiently understood", sparse embedding 방향) |
| LatentMoE | 2 | 3 | 장 34에 ①(serving 병목 1,418 token, 통신 9배)과 ②(K·m 유지, 줄일 축은 d뿐), 근거 장에 Table 3(MMLU-Pro 29.26 → 34.91, α = 4)과 ⑤(α ≤ 4, 작은 GEMM) |
| Kimi K3 | 2 | 2 | 장 36에 ①(두 failure mode, u 크기 변동, 무계 곱)을 cue에서 화면으로, 장 37에 "통제 비교 없음"과 2.5× headline(전체 변경의 합)·⑤ |
| Engram | 3 | 3 | 장 38에 ①(lookup primitive 부재, 다른 갈래 출처)과 ②(앞쪽 층 해방), 장 40을 근거 장으로(5.7B·9.9B, 1.7248 → 1.7109, Table 1 27B)와 ⑤ |
| LongCat | 2 | 2 | 장 41에 ①(수확 체감, log-linear)과 ②(O(1) 조회), 장 42를 근거 장으로(Figure 2 조건, Table 1 Vanilla 대비)와 ⑤(50% 상한, 20층 초과) |
| 정리(요약표 둘·비용·채택·한계)·마무리 | 6 | 6 | 한계 장 47의 문구를 각 논문 ⑤와 맞춥니다 |
| 합계 | 48 | 59 | +11 |

계보도 라벨안(앞 논문의 ⑤, 근거는 2절 각 표의 ⑤·① 칸):

| 화살표 | 라벨 |
|---|---|
| (ReLU·dropout, 다른 갈래) ⇢ GELU | 부호만 보는 hard gating, 정규화와 분리 |
| GELU ⇢ Transformer 계열 | 채택(BERT·GPT). 현재 TF → GELU 화살표를 대신함 |
| (GLU, Dauphin 2016) ⇢ SwiGLU | 다른 갈래에서 빌려 옴: 게이트 곱. 현재 GELU → SwiGLU를 대신함 |
| SwiGLU → SiTU-GLU | 두 곱 인수가 무계, 저정밀 overflow |
| (dense 확장 비용, 다른 갈래) ⇢ Sparsely-Gated MoE | conditional computation이 이론뿐 |
| Sparsely-Gated MoE → GShard | naive top-k 불균형, 순차 gating |
| GShard → Switch, (통념) ⇢ Switch | 전 구간 float32 학습 / 통념: k > 1 필요 |
| Switch → ST-MoE | Switch-XXL 불안정, selective precision 부족 |
| GShard → Mixtral | 채택(판정 대상에서 뺌) |
| GShard → DeepSeekMoE | FFN 크기 expert 8~16개: 지식 혼재·중복. 현재 Mixtral → DeepSeekMoE를 대신함 |
| (통념) ⇢ Fine-grained law, DeepSeekMoE ⇢ Fine-grained law | 통념: G = 1, 이득은 규모에서 소멸 / 쪼갤 정도를 고르는 원칙 없음 |
| GShard · Switch aux loss → Loss-Free | aux loss의 간섭 gradient: 균형과 성능의 dilemma. 현재 ST-MoE → Loss-Free를 대신함 |
| Loss-Free → V3, DeepSeekMoE → V3 | 채택(판정 대상에서 뺌) |
| V3 (Loss-Free) → QB | 고정 γ: 활성화 함수에 묶이고 큰 n에서 일부 층 균형 실패 |
| Switch · BASE → Hash Layers | 학습 router: 균형 항 필요, 소속이 학습 중 바뀜. 새 화살표 |
| Hash Layers → V4, V3 → V4 | 채택(원문이 이유를 밝히지 않음, 판정 대상에서 뺌) |
| (serving 병목, 외부 사정) ⇢ LatentMoE | 저지연 serving은 weight load·통신에 묶임. DeepSeekMoE → LatentMoE는 "baseline: granular MoE" 점선으로 |
| LatentMoE → Kimi K3 | u 크기 변동이 W↑로, 896 expert에서 activation 폭발 |
| QB → K3, SiTU-GLU → K3 | 구성요소(판정 대상에서 뺌) |
| (lookup primitive 부재, 다른 갈래) ⇢ Engram | 정적 패턴을 계산으로 재구성 |
| (MoE 수확 체감) ⇢ LongCat, Engram ⇢ LongCat | expert 추가 이득이 고비율에서 감소 / 동시기 연구로 인용(LongCat §3.2.1) |

채택·구성요소 화살표를 판정에서 빼는 처리는 `../06-residual-norm/narrative.md` 6절이 채택 화살표에 "채택" 라벨을 달고 연결 판정에서 뺀 것과 같은 방식입니다. 이 처리와, 원문 관계가 아닌 네 화살표를 바꾸는 선택은 사용자 결정이 필요합니다.

## 5. 화면 정정 후보

원문 대조로 찾은 화면 사실의 정정 후보입니다.

- 장 5 계보도의 화살표 네 개: TF → GELU(GELU 2016은 Transformer를 인용하지 않음, 관계는 나중의 채택), GELU → SwiGLU(출발점은 GLU, GELU는 baseline 하나, arXiv:2002.05202 §2), Mixtral → DeepSeekMoE(DeepSeekMoE v1 전문에 "Mixtral" 없음, 출발점은 GShard top-2, Abstract·Figure 2(a)·Table 1), ST-MoE → Loss-Free(Loss-Free 참고문헌에 ST-MoE 없음, 출발점은 GShard·Switch aux loss, §1·§2.2). 원문 출발점인 Switch·BASE → Hash Layers는 계보도에 없습니다(Hash §1·§5.3).
- 장 3 제목 "Transformer 층 파라미터의 2/3 이상이 FFN": 원 Transformer decoder 층은 self-attention·cross-attention·FFN이라 attention 8d² 대 FFN 8d²로 1/2입니다. 2/3은 encoder 층이나 decoder-only 층에만 맞고, bias를 빼면 "이상"이 아니라 정확히 2/3입니다(§3.1·§3.3). 같은 장의 식 ReLU(xW₁)W₂는 bias를 뺀 T5 관행이고 원문 식 (2)는 bias가 있습니다.
- 장 9 제목 "중간 폭을 2/3로 줄여 파라미터를 맞춥니다": 원문은 "To keep the number of parameters and the amount of computation constant"입니다(§2).
- 장 10 cue "이후 Mixtral · DeepSeek · Qwen · Kimi의 expert도 이 SwiGLU 구조": Kimi K3는 SiTU-GLU이므로 "Kimi K2"로 한정해야 합니다(arXiv:2607.24653 Table 1).
- 장 11 카드 "expert 최대 131,072개, 137B 파라미터": 원문은 "up to 137 billion parameters in the MoE layer"이고 100B 단어 말뭉치 조건입니다. 131,072개에서는 품질이 오히려 나빠지고 최고 결과는 65,536개입니다(§5.2).
- 장 12·14 top-2 가중치 반올림: 장 12 점수로 다시 계산하면 cat .72 · .28, on .78 · .22, the .58 · .42, mat .58 · .42이고(화면은 .71 · .29, .79 · .21, .57 · .43, .57 · .43), 장 14의 "E7 몫(0.43)"은 0.42입니다.
- 장 14 제목 "capacity를 넘긴 token은 그 expert 계산이 빠지고 residual로만 지나갑니다": 원문은 "When both experts selected by a token already exceed their capacity … passed on to the next layer via residual connections"입니다. 한 expert만 넘치면 그 몫만 0이 되고 다른 expert는 계산합니다(§2.2). 그림 머리 "도착 순서대로 채움"도 원문 규칙이 아닙니다. Algorithm 1은 1순위 배정을 먼저 채운 뒤 2순위를 채웁니다. cue의 capacity trade-off 문장은 GShard가 아니라 Switch 원문에 있습니다(arXiv:2101.03961 §2.2).
- 장 15 제목 "aux loss를 α·E·Σ f·P 한 식으로 정리했습니다": 단일 loss로 합친 것은 Shazeer 2018·GShard가 먼저입니다("As in Shazeer et al. (2018); Lepikhin et al. (2020)", §2.2). Switch가 바꾼 점은 f를 top-1 argmax 비율로 정의하고 N을 곱해 expert 수와 무관하게 만든 것입니다. top-1이 품질을 유지한다는 결과는 CF 1.0·1.25 조건이라는 단서도 필요합니다(Table 1).
- 장 16 cue "Switch 이후 계수 α = 0.01이 흔히 쓰였습니다": 원문은 이 논문에서 α = 10⁻²를 sweep으로 골랐다는 내용만 있습니다. "흔히 쓰였다"는 별도 출처가 필요합니다(미확인).
- 장 17 카드 "효과 (원문 Table 4): 안정 학습 3/3, 품질 저하 없음": 조건(T5-XL 상당 sparse, expert 32, mC4 20k step, seed 3개)과 baseline(4/6, −1.755)이 빠졌습니다. −1.741과의 차이 0.014는 표준편차 0.02보다 작습니다. 카드 머리 "aux loss는 부하만 본다"는 원문 동기가 아닙니다. 원문은 selective precision이 최대 규모에서 부족해서 z-loss를 도입합니다(§3.3, §1).
- 장 19 카드 머리 "Sparsely-Gated MoE의 gate에서 noise를 빼고": 원문은 noise를 뺐다고 쓰지 않고 G = Softmax(TopK(x·W_g))를 Shazeer 2017 인용으로 소개합니다. 원문이 스스로 비교하는 앞 방법은 GShard입니다(§2.1).
- 장 20 제목 "mK개를 켜고 늘 켜지는 shared expert를": shared가 있으면 routed 쪽은 mK − K_s개만 켭니다(§3.2 식 (10)). 셋째 식의 둘째 합에 이 수가 빠져 있습니다. 카드 "조합만 늘림"은 원문 동기(knowledge hybridity·redundancy)를 빠뜨립니다. 장 21 각주에 "첫 두 행은 원문 §3.1 예시, 셋째 행 C(63, 7)은 §4.2 실험 설정"을 밝혀야 합니다.
- 장 22 그림 "≈ 64": 실험 범위(G ≤ 16, ≤ 3.7B, E = 64) 밖의 적합식 외삽입니다(Table 2). 각주에 "Table 2 예측값, 실험은 G ≤ 16"을 밝혀야 합니다.
- 장 24 "가중치는 s에서 g_7 = 0.25/(0.25 + 0.09) = 0.74, g_4 = 0.26": Loss-Free 식 (3)은 g = s로 정규화하지 않습니다. 선택된 점수 안 정규화는 V3 식 (13)입니다. 장 23 카드 "가중치 g는 원래 점수 s 그대로"와도 어긋납니다. g_7 = 0.25, g_4 = 0.09로 고치거나 "V3식 정규화"라고 밝혀야 합니다.
- 장 25 카드 "token drop 없음: 균형이 유지돼 학습·추론 모두": 학습은 원문과 같지만, 추론은 "specific deployment strategies to ensure inference load balance"(redundant expert 배치) 덕분입니다(§2.1.2, §3.4). 제목 "node 제한을 더했습니다"는 V2의 device-limited routing을 이은 것이라 V3의 새 변경이 아닙니다(§2.1.2). γ 일정, α = 0.0001, M = 4, 256/8/1/2048, 671B/37B는 원문과 같습니다.
- 장 27: α = (k+1)번째 값, quantile_{1−k/n}, 부호는 K3 식 (14)와 블로그 모두와 같습니다. mean 빼기와 histogram all-reduce는 K3에만 있고 블로그는 소배치 β 평균을 씁니다. 각주에 출처를 나누고 블로그 날짜 2026-02-22를 적어야 합니다. 카드 "margin s − α: expert j가 token i의 top-k에 들려면 넘어야 할 여유"는 부호가 반대입니다. K3 부록 D는 r = α − s를 "the bias that would place expert j exactly at token i's cutoff"로 정의합니다.
- 장 29 제목 "QB는 2 step 만에 부하를 맞춥니다": deck 시뮬레이션 결과이고 원문 주장이 아닙니다. 원문 근거는 K3 "within a few update steps"(데이터 없음)와 블로그 그림(첫 MoE 층, QB도 MaxVio 약 0.6~0.7에 머묾)뿐입니다. cue "expert가 많을수록 ±γ 계단은 더 오래 걸립니다"는 원문과 다릅니다. 원문은 n이 크면 일부 층이 균형을 잃는다고 씁니다(블로그 "方法回顾", K3 §2.3).
- 장 30 카드 "균형은 표를 만들 때 / 학습 데이터 빈도로 미리 배정": 빈도로 배정하는 것은 Balanced뿐이고 Random은 불균형입니다. 그래도 PPL은 거의 같습니다(23.22 대 23.16, §3.1, Table 3). 학습 router 식 TopK(h W_g)에는 비교 대상 Switch가 top-1이라는 점(k = 1)을 적어야 V4(k = 6)와의 차이가 드러납니다. 장 31의 부하 수치는 deck 예시이고 원문 근거는 Figure 4입니다.
- 장 32: V3 구성 (256, 8, 1, 2048)이 화면에 없어 k 8 → 6, Pro 폭 2048 → 3072 변경이 보이지 않습니다. 원문이 세 변경의 이유를 밝히지 않는다는 점과 "통제 비교 없음"을 적어야 합니다(§2.1). V4 Hash 층의 k와 expert 수는 원문에 없습니다(미확인).
- 장 35 제목 "통신·파라미터는 그대로, 조합만 늘어납니다": 원문은 K′ = αK, m 고정으로 token당 비선형 예산 K·m도 α배 는다고 씁니다(§3, §2.3 Principle III·V). 예시 α = 2(ℓ = 3584)는 K3의 선택이고 원문 실험은 모두 α = 4입니다.
- 장 37 cue "routed 경로가 여러 곱셈을 연달아 지나 activation outlier가 생기고 저정밀 연산에서 넘칠 위험": 두 원인이 섞였습니다. outlier와 저정밀 overflow는 SwiGLU의 무계 곱 인수 때문이고(§2.3.2), 연속 행렬곱 약 4개와 2.8T 규모는 activation 폭발의 원인으로 RMSNorm과 SiTU 둘 다의 동기입니다(§2.3).
- 장 40 각주 "원문 Figure 3": U자 곡선은 Figure 3 left입니다. 제목 "20~25%"에 조건(P_tot/P_act ≈ 10, 5.7B·9.9B, 2e20·6e20 FLOPs)이 빠졌습니다(§3.1). cue의 DeepSeek-V4.1-Flash 구성(196B, 층 1·14, 2·3·4-gram, head 8개)은 Engram 원문에 없는 내용이라 출처가 V4.1-Flash여야 합니다(이번 대조 범위 밖). 참고로 Engram-27B는 층 2·15, 최대 N = 3입니다(§4.1).
- 장 41: 식은 원문과 같지만 원문은 이 식을 OverEncoding(Huang 2025)에서 채택했다고 씁니다(§2). 원문이 필수로 든 Embedding Amplification(loss −0.02)이 빠졌습니다(§3.2.4). 카드 "유리한 구간"에 상한(NE ≤ 총 파라미터의 50%)과 깊이 조건이 없습니다(§3.2.1, §3.3).
- 장 42: 활성 파라미터가 2.9B~4.5B로 변하는 원인은 n-gram embedding이 아니라 zero-expert입니다("due to the zero-experts", §6.1). 카드 "Pareto 우위 였습니다"는 원문이 "specific regimes"로 한정하고 조건(활성 280M~1.3B, 300B token)과 Vanilla 대비 비교(MMLU는 0.8 낮음)가 없으며, "우위 였습니다"는 "우위였습니다"로 붙여 씁니다.

## 6. 반영 결과 (2026-12-22)

B안대로 고쳐 deck은 59장입니다. 아래 장 번호는 고친 뒤 기준입니다.

| 논문 | 첫 장(①②) | 마지막 장(④⑤) |
|---|---|---|
| GELU | 7 | 9 |
| SwiGLU | 10 | 12 |
| Sparsely-Gated MoE | 13 | 15 |
| GShard | 16 | 17 (통제 비교 없음, capacity 그림 장을 근거 장으로 바꿈) |
| Switch | 18 | 20 (통념 단독 장: k > 1 필요, Switch의 재서술임을 화면에 밝힘) |
| ST-MoE | 21 | 23 (통념 제목: 안정화는 품질을 대가로 함) |
| Mixtral | 24 | 24 (한 장에 ①②④⑤, 통제 비교 없음) |
| DeepSeekMoE | 25 | 27 (제목에 "관행") |
| Fine-grained scaling law | 28 | 29 (통념 단독 장: G = 1) |
| Loss-Free Balancing | 30 | 32 (통념 제목: 균형과 성능은 trade-off) |
| DeepSeek-V3 | 33 | 35 |
| Quantile Balancing | 36 | 38 (기존 수렴 장을 근거 장으로 바꿈) |
| Hash Layers | 39 | 41 |
| DeepSeek-V4 | 42 | 43 (원문에 동기 없음, 통제 비교 없음) |
| LatentMoE | 44 | 46 |
| Kimi K3 | 47 | 48 (통제 비교 없음, SiTU 그림 장을 근거 장으로 바꿈) |
| Engram | 49 | 51 (기존 배분 장을 근거 장으로 바꿈) |
| LongCat n-gram embedding | 52 | 53 (기존 배분 장을 근거 장으로 바꿈) |

계보도(장 5)는 4절 라벨안을 따르되 다음처럼 정했습니다(메인 세션 결정, 06 deck과 같은 방식).

- 원문 관계가 아닌 네 화살표를 고쳤습니다. TF → GELU는 GELU → Transformer FFN "채택(BERT · GPT 계열)"으로 뒤집었고, GELU → SwiGLU는 GLU(Dauphin 2016) 점선 상자로, Mixtral → DeepSeekMoE는 GShard → DeepSeekMoE로, ST-MoE → Loss-Free는 "GShard · Switch의 aux loss" 점선 상자로 바꿨습니다.
- Switch · BASE → Hash Layers는 "Switch(갈래 3) · BASE(선택)" 점선 상자에서 받는 화살표로 더했습니다.
- 채택 화살표(GELU → TF, GShard → Mixtral, Loss-Free → V3, DeepSeekMoE → V3, Hash → V4, V3 → V4)에는 "채택", 구성요소 화살표(SiTU-GLU → K3, QB → K3)에는 "부품" 라벨을 달고 연결 판정에서 뺍니다. V4로 들어오는 화살표에는 "원문에 동기 없음"을 함께 적었습니다.
- 다른 갈래 · 통념 · 외부 사정에서 온 문제는 점선 상자(출처 + 막힌 지점)로 그렸습니다. ReLU · dropout → GELU, GLU → SwiGLU, dense 확장 비용 → Sparsely-Gated MoE, "GShard(갈래 2) · 통념" → Switch, serving 병목 → LatentMoE, 통념 → Fine-grained law, lookup 부재 → Engram, MoE 수확 체감 → LongCat이 여기에 해당합니다.
- 4절 라벨안의 DeepSeekMoE → Fine-grained law, DeepSeekMoE → LatentMoE("baseline" 점선), Engram → LongCat("동시기 연구로 인용")은 뒤 논문의 ①이 앞 논문의 ⑤를 이어받지 않아 그리지 않았습니다. LatentMoE의 baseline이 granular MoE라는 사실은 근거 장(46)에 적었습니다.
- 계보도 라벨과 맞추려고 GShard 근거 장의 ⑤에 "expert는 FFN 크기 그대로(후속 DeepSeekMoE가 지식 혼재 · 중복으로 지적)"을 더했습니다.

5절의 정정 후보는 모두 반영했습니다. 그 밖에 원문으로 다시 확인하거나 함께 고친 것입니다.

- Hash Layers의 5x16 비교는 PDF Table 1로 확인했습니다. Switch(균형 계수 0.1) 23.00 대 Hash 23.21이고, 화면에 이 순서로 적었습니다.
- Quantile Balancing 근거 장(38)의 곡선은 블로그 그림(첫 MoE 층 MaxVio)을 직접 열어 읽은 값입니다. Loss-Free는 6k step 무렵 약 2까지 올랐다가 약 16k step에서 약 1이고, QB는 0.6~0.7 안팎입니다. deck 시뮬레이션은 같은 장 오른쪽에 "예시 시뮬레이션"으로 남겼습니다.
- 블로그의 실제 사용 알고리즘은 s − β로 top-k를 고르고 이전 step β에서 출발해 step마다 한 번 갱신합니다. deck은 K3 식 (14)의 s + b 표기를 쓰며 b = −β로 같은 식입니다.
- Engram 9.9B의 1.7248과 1.7109는 arXiv HTML 본문 수치로 확인했습니다.
- 화면에서 뺀 것: Engram 배분 장의 cue(DeepSeek-V4.1-Flash 구성, Engram 원문에 없음), 비용 격자 각주의 "host prefetch는 DeepSeek-V4.1-Flash 사례"(Engram §2.5로 바꿈), Sparsely-Gated MoE의 "규모" 카드, 한 장짜리 FG 유도 장의 최적 G 그림(통념 장 29로 옮김), 기존 한계 장의 세 카드(각 논문 ⑤에 맞춘 세 카드로 바꿈).
- 블로그 제목의 한자는 deck 글꼴에 없어 각주에서 "MoE 연재 6편"으로 적었습니다.

