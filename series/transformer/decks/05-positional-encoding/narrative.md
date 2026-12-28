# Positional Encoding deck 논문 서사 진단 (2026-12-22)

이 파일은 deck을 고치기 전에 사용자가 확인할 진단표와 서사 표입니다. 기준은 `../PRINCIPLES.md`의 "## 논문 서사" 절이고, 다섯 박자는 ①문제 ②핵심 통찰 ③방법 ④근거 ⑤남은 한계입니다. deck 파일(`deck.src.js`, `brief.md`)은 아직 고치지 않았습니다.

결론부터 적습니다.

- 핵심 논문 18편 가운데 화면만 읽고 ①②④를 모두 답할 수 있는 논문은 없습니다. ④가 화면에 조건과 함께 있는 논문이 한 편도 없기 때문입니다. ①은 3편, ④는 부분 충족까지 세어도 3편입니다. ④의 수치가 있어도 대부분 cue에 있습니다(ALiBi·PI·YaRN·NoPE).
- 계보도 화살표 12개 중 연결 rubric을 통과하는 화살표는 2개(sinusoidal → Shaw·T5, RoPE → PI)입니다. MLA → p-RoPE → DeepSeek-V4와 QK-Norm → Entropy Collapse → softcap의 네 화살표는 원문에 해당 관계가 없습니다. NoPE에는 들어오는 화살표가 없습니다.
- 통념 장 후보는 p-RoPE와 NoPE 두 편이고, 두 원문 모두 통념 문장을 명시합니다. p-RoPE가 뒤집는 통념("RoPE는 거리 감쇠로 돕는다")은 RoPE와 ABF가 내세운 동기와 같아서, 길이 확장 갈래와 변형 갈래를 잇는 고리가 됩니다. ALiBi는 3순위입니다(3절).
- Rope to NoPE에는 "RoPE가 길이 일반화를 돕는다"는 통념 문장이 없습니다. 원문이 명시한 통념은 "RoPE θ를 키우면 장문맥이 좋아진다"(hybrid에서는 반대)와 "QK-Norm은 널리 쓰인다"(장문맥을 해친다) 두 가지입니다.
- 장 구성은 33장에서 42장으로 늘리는 B안을 추천합니다. 최소안 A는 통념 장 2장만 더한 35장입니다(4절).

## 0. 표기와 근거 약어

장 번호는 `deck.src.js`의 장 순서이고 `render/dark-NN.png`와 같습니다(33장).

상태 값은 예시 문서(`../10-speculative-decoding/narrative.md`)와 같은 네 값입니다.

- 있음: 그 논문의 장 화면 본문(그림·카드·각주 포함)에 그 박자가 rubric 조건대로 있습니다.
- 부분: 화면에 있으나 조건이 빠졌습니다. ①은 막힌 지점 대신 방법 질문("~하면?")만 있는 경우, ②는 방법 서술만 있고 왜 되는지가 없는 경우, ④는 조건이 없거나 원문의 통제 비교를 쓰지 않은 경우입니다.
- 해설에만: cue(해설)에만 있습니다.
- 없음: 화면과 해설 어디에도 없습니다.

근거 약어(vault 루트 `<vault>/` 기준):

| 약어 | 경로 |
|---|---|
| [AIAYN] | `Models/Google/Attention-Is-All-You-Need.md` |
| [ALB] | `Architectures/Positional-Encoding/ALiBi-Attention-with-Linear-Biases.md` |
| [ROF] | `Architectures/Positional-Encoding/RoFormer.md` |
| [PR] | `Analysis/Attention-Mechanisms/What-makes-Rotary-Positional-Encodings-useful.md` |
| [V4] | `Models/DeepSeek/DeepSeek-V4.md` |
| [PI] | `Architectures/Positional-Encoding/Position-Interpolation.md` |
| [ABF] | `Training/Methods/Pre-Training/Long-Context/Effective-Long-Context-Scaling-of-Foundation-Models.md` |
| [YARN] | `Architectures/Positional-Encoding/YaRN.md` |
| [NOPE] | `Analysis/Attention-Mechanisms/The-Impact-of-Positional-Encoding-on-Length-Generalization-in-Transformers.md` |
| [KL] | `Architectures/Attention/Subquadratic-Linear/Kimi-Linear-An-Expressive-Efficient-Attention-Architecture.md` |
| [G2] | `Models/Google/Gemma-2.md` |

원문 대조 범위는 다음과 같습니다.

- arXiv HTML 원문을 직접 읽었습니다: Shaw(1803.02155), T5 §2.1(1910.10683), Henry QK-Norm(2010.04245), ViT-22B §2·Appendix B(2302.05442), Rope to NoPE(2501.18795), Entropy Collapse(2303.06296), NoPE(2305.19466), p-RoPE(2410.06205), YaRN(2309.00071), ABF(2309.16039), Gemma 2 §2·§5(2408.00118), DeepSeek-V4 §2.3~2.4(2606.19348), Llama 4 Meta 블로그.
- 긴 HTML은 앞부분만 원문으로 읽고 뒷부분은 fetch 도구의 요약으로 봤습니다. 서사 표에서 "(요약 기준)"으로 표시한 칸이 이 경우이며, PDF로 다시 확인하기 전에는 화면에 쓰지 않는 편이 안전합니다.
- vault 노트로만 확인했습니다: sinusoidal([AIAYN]), ALiBi([ALB]), RoPE([ROF]), PI([PI]), Kimi Linear([KL]). 칸의 근거 열에 vault 약어를 적었습니다.
- NTK-aware·Dynamic NTK 원 게시글(Reddit)은 접근이 막혀 읽지 못했습니다. YaRN 원문의 서술과 재현값(§1, §3.1, §3.4, Table 5)으로 채웠습니다.

## 1. 진단표

"들어오는 화살표"는 계보도(장 5)에서 이 논문 노드로 들어오는 화살표의 연결 rubric 판정입니다. PASS는 뒤 논문의 ①이 화면에서 앞 논문의 ⑤를 이어받거나, ①의 출처(통념·다른 갈래)를 화면에 밝힌 경우입니다.

| 논문 | 장 | ① | ② | ④ | ⑤ | 현재 화면 문구 요약 | 들어오는 화살표 판정 |
|---|---|---|---|---|---|---|---|
| sinusoidal (2017) | 3·7·8 | 있음 | 있음 | 없음 | 있음 | ①: 장 3 "순서를 바꿔도 출력은 따라 바뀔 뿐 위치를 보지 못함", 장 7 머리 "순서를 모르는 입력 embedding에 위치를 더하면?". ②: 장 8 "거리 k 이동은 같은 각도 kθ의 회전", "위치끼리 내적은 거리만의 함수"(원문은 가설로 씀). ④: 없음(원문 Table 3 (E) learned 대비 25.7 대 25.8 미사용). ⑤: 장 7 제목 "logit에 절대 위치 항이 섞임" | (출발점) |
| Shaw relative (2018) | 9 | 부분 | 없음 | 없음 | 없음 | ①: 머리 "절대 위치 대신 두 토큰 사이 거리를 attention 식에 넣으면?"(방법 질문). 각주 "기계 번역 실험은 k = 16" | SIN → SH: PASS(장 7 ⑤ "절대 위치 항이 섞임" → 장 9 "절대 위치 대신 거리") |
| T5 bias (2019) | 10·11 | 부분 | 없음 | 없음 | 있음 | ①: 머리 "Shaw의 key 쪽 벡터를 logit 스칼라 하나로 줄이면?"(방법 질문, 왜 줄이는지 없음). 카드 "head별 스칼라 32개, 층끼리 공유". ⑤: 장 11 "128 너머는 모두 같은 bias → 이 층은 그 거리를 구별 못 함". ④: 원문에 통제 비교가 없는데 "통제 비교 없음" 표기도 없음 | (Shaw와 한 노드) |
| ALiBi (2021) | 4·10·11 | 해설에만 | 해설에만 | 해설에만 | 없음 | ①: 장 4 cue "sinusoidal은 학습 길이를 몇십 토큰만 넘어도 perplexity가 무너짐". ②: 장 11 cue "학습 길이 밖에서도 같은 직선 법칙이라 처음 보는 bias 값이 없음", 카드 "학습 파라미터 0개". ④: 장 10 cue "1.3B를 L = 1024로 학습해도 2048 평가에서 L = 2048 sinusoidal 이상, 11% 빠름" | SH → AL: FAIL(ALiBi ①의 출처인 외삽 붕괴와 T5 bias의 비용이 화면에 없음) |
| RoPE (2021) | 12~14 | 부분 | 있음 | 없음 | 있음 | ①: 머리 "위치를 더하지 않고 q, k를 위치만큼 회전시키면?". ②: 제목 "q와 k를 위치만큼 회전시켜 내적에 거리 n − m만 남김". ⑤: 장 14 "평면 64개 중 18개는 4K 안에서 한 바퀴도 돌지 못함 → 길이 확장이 다룰 평면"(근거는 YaRN §3.2) | SIN → RO: FAIL(덧셈 → 회전의 이유가 장 8 cue "이 회전을 q·k에 직접 거는 것이 RoPE"에만 있음) |
| p-RoPE (2024) | 15·16 | 없음 | 부분 | 부분 | 해설에만 | ②: 제목 "가장 낮은 주파수 평면의 회전을 끄고 위치 없는 의미 채널로 남김", cue "Gemma 7B는 최저 주파수를 의미 채널로, 고주파를 위치 패턴에 씀". ④: 장 16 Table 2 막대(조건 "Gemma 2B, 8K, 처음부터 학습"은 cue). ⑤: cue "소규모 실험, 차이 0.02 안팎". 원문 통념("RoPE는 거리 감쇠로 돕는다")이 화면에 없음 | ML → PR: FAIL(원문 관계 없음) |
| DeepSeek-V4 partial RoPE (2026) | 17·18 | 있음 | 있음 | 없음 | 없음 | ①: 머리 "KV entry 하나가 key와 value를 겸하면 RoPE 위치는 어디로 새나?"와 식 "절대 위치 s가 남음". ②: 제목 "출력의 RoPE 차원을 −t만큼 되돌려 value 경로에도 거리만 남김". ④: 장 18은 자체 예시 계산이고 원문 ablation이 없다는 표기가 없음 | PR → V4: FAIL(V4 원문은 p-RoPE와 무관하게 shared KV MQA에서 문제를 도출) |
| PI (2023) | 19·20 | 부분 | 있음 | 해설에만 | 있음 | ①: 머리 "4K로 학습한 RoPE에 32K 입력을 넣으려면?"(직접 외삽 폭주와 직접 미세조정의 느림이 없음). ②: 제목 "위치를 s = 8로 나눠 모든 각도를 학습 범위 안으로". ④: cue "1000 step 이내 미세조정으로 32768까지". ⑤: 장 20 제목 "파장을 모두 8배로 늘려 고주파 평면의 해상도까지 잃음", cue "s ≈ 8을 넘기 어려움" | RO → PI: PASS(장 14 ⑤ "한 바퀴 미만 평면 → 길이 확장이 다룰 평면" → 장 19) |
| NTK-aware · Dynamic NTK (2023) | 21 | 부분 | 있음 | 없음 | 해설에만 | ①: 머리 "위치를 나누지 않고 base b를 바꾸면?"(장 20 PI ⑤ 바로 뒤라 흐름은 이어짐). ②: 제목 "고주파는 두고 저주파만 늘림". ⑤: cue "일부 평면이 범위 밖으로 외삽, 목표보다 큰 s와 실험으로 찾은 base 필요" | (PI와 한 노드. PI → NTK 흐름은 장 20 → 21로 PASS 수준) |
| ABF (2023) | 22 | 해설에만 | 해설에만 | 없음 | 없음 | ①②: cue "base를 키워 RoPE의 먼 거리 감쇠를 줄이려 했다". 머리 "base를 추론에서만 바꾸지 않고 학습에서 바꾸면?"은 NTK의 연장처럼 읽히나 원문 ①은 "연속 사전학습해도 4,000~6,000 token 너머를 못 봄" | (PI와 한 노드) FAIL(원문 ①이 RoPE 감쇠인데 화면은 NTK 연장으로 둠) |
| YaRN (2023) | 23·24 | 부분 | 부분 | 해설에만 | 부분 | ①: 머리 "PI와 원래 RoPE를 평면마다 다른 비율로 섞으면?". ②: 제목 "바퀴 수 r(i)에 따라 평면마다 섞고 logit 온도까지 보정"(왜 r(i)인지는 장 14 cue에만). ④: 장 24 cue "미세조정 없이 s = 16에서 YaRN 32K perplexity 3.45, PI 100 이상". ⑤: 장 32 한계 카드 "α·β와 온도식은 LLaMA 계열 실험값" | PI → YA: FAIL(YaRN ①인 NTK의 약점이 장 21 cue에만 있음) |
| NoPE (2023) | 25 | 부분 | 있음 | 해설에만 | 없음 | ①: 머리 "위치 인코딩을 빼면 decoder는 순서를 전혀 모르나?"(원문 통념 문장 없음). ②: 제목 "causal mask로 1/t라는 절대 위치를 만들 수 있음". ④: cue "약 107M decoder의 추론·수학 과제에서 NoPE가 다른 위치 인코딩보다 길이 일반화가 좋았음" | 들어오는 화살표 없음(FAIL로 셈) |
| Rope to NoPE (2025) | 26·28 | 없음 | 없음 | 없음 | 없음 | 장 26 카드: "RoPE: sliding window 4096, NoPE: 전체 문맥, QK-Norm은 뺌"(구성만). 장 28 카드 "QK-Norm 모델이 장문맥 검색(NIAH)에서 가장 나빠 QK-Norm을 뺐습니다"는 QK-Norm 쪽 ⑤로 쓰임. hybrid 자체의 ④(RULER)는 없음 | NO → RN: FAIL(NoPE ⑤가 화면에 없음) |
| Llama 4 iRoPE (2025, 후보) | 26·31 | 없음 | 없음 | (대상 외) | (대상 외) | 장 26 카드 "RoPE: chunked 8192, NoPE: 전체 문맥, NoPE 층에만 온도 조정"(구성만) | (Rope to NoPE와 한 노드) |
| Kimi Linear NoPE MLA (2025) | 26·31 | 없음 | 부분 | 없음 | 없음 | ②: 카드 "KDA가 위치·최근성 담당", "MLA: 전 층 NoPE". 원문 Table 5의 RoPE 대조군(RULER 78.8 대 84.3)이 없음 | RN → KL: FAIL(원문 관계 없음. Kimi ①은 KDA 갈래에서 옴) |
| Attention Entropy Collapse (2023) | 27 | 없음 | 있음 | 부분 | 없음 | ①: 머리 "q·k 가중치가 커지면 attention 분포는 어떻게 되나?"(학습 불안정이라는 막힌 지점이 없음). ②: 제목 "spectral norm σ가 커지면 entropy 하한이 지수로 떨어짐". ④: 식 라벨 "entropy 붕괴 — loss 진동·발산과 함께 나타남"(조건 없음, σReparam 결과 없음) | QK → EC: FAIL(원문 관계 없음) |
| QK-Norm (Henry 2020 · ViT-22B 2023) | 28 | 있음 | 있음 | 부분 | 있음 | ①: 식 "(‖q‖, ‖k‖가 커지면 무제한)", 카드 "ViT-22B: 약 8B 모델의 발산(수천 step 뒤 logit 폭주)". ②: 제목 "q와 k를 정규화해 logit 크기에 상한". ④: 카드 "QK-Norm으로 발산을 막았다"(유무 비교 수치·조건 없음). ⑤: 카드 "Rope to NoPE: QK-Norm 모델이 NIAH에서 가장 나쁨" | (QK 노드가 출발점. EC → QK 방향 관계는 없음) |
| Gemma 2 softcap (2024) | 29 | 없음 | 부분 | 없음 | 부분 | ②: 카드 "softcap은 나온 logit 값을, 정규화는 q와 k를 누름"(QK-Norm과의 대비). ④: 원문에 ablation이 없는데 "통제 비교 없음" 표기가 없음. ⑤: "Gemma 3은 softcap 대신 QK-Norm"(후속 교체, 한계 문장 아님) | EC → SC: FAIL(Gemma 2는 Bello 2016을 인용. Entropy Collapse와 관계 없음) |

집계는 다음과 같습니다(18편. Llama 4 iRoPE는 후보라 ④⑤를 세지 않음).

| 박자 | 있음 | 부분 | 해설에만 | 없음 |
|---|---|---|---|---|
| ① | 3 | 7 | 2 | 6 |
| ② | 8 | 4 | 2 | 4 |
| ④ | 0 | 3 | 4 | 10 |
| ⑤ | 5 | 2 | 2 | 8 |

화살표는 12개 중 PASS 2개(SIN → SH, RO → PI)입니다. 판정이 FAIL인 화살표 10개 가운데 넷(ML → PR, PR → V4, QK → EC, EC → SC)은 화면 문구를 보태도 통과할 수 없습니다. 원문 사이에 그 관계가 없어서 화살표 자체를 고쳐야 합니다(5절).

## 2. 서사 표

칸마다 원문 근거 위치를 괄호로 답니다. ④는 통제 비교를 먼저 적고, 없으면 "통제 비교 없음"과 headline을 조건과 함께 적습니다. "미확인"은 원문에서 확인하지 못한 항목입니다.

### sinusoidal (Vaswani 2017, arXiv:1706.03762)

| 박자 | 내용 | 근거 |
|---|---|---|
| ① | recurrence와 convolution이 없는 모델이 순서를 쓰려면 위치 정보를 어딘가에 넣어야 합니다 | §3.5, [AIAYN] 2.1·2.3 |
| ② | 고정 offset k에 대해 PE_{pos+k}가 PE_pos의 선형 함수이므로 상대 위치를 배우기 쉬울 것이고, 학습 때보다 긴 길이로 외삽할 수 있을 것이라고 가정했습니다(둘 다 가설) | §3.5, [AIAYN] 2.3 |
| ③ | 차원별 파장이 2π~10000·2π인 sin/cos 벡터를 embedding에 더함 | §3.5, 장 7 |
| ④ | 통제 비교: Transformer base, newstest2013 dev에서 sinusoid를 learned positional embedding으로 바꾸면 BLEU 25.8 → 25.7로 거의 같습니다. 외삽 가설은 시험하지 않았습니다 | Table 3 row (E), [AIAYN] 3.3 |
| ⑤ | 외삽 가설은 이후 실패로 판명됩니다. 247M LM을 L = 512로 학습하면 L_valid = 1012에서 PPL 43.54, 15512에서 406.01입니다(ALiBi 측정). 내적을 전개하면 절대 위치 m, n 항이 logit에 섞입니다(deck 유도) | [ALB] 3.1(ALiBi Table 2), 장 7 |

### Shaw relative (Shaw 2018, arXiv:1803.02155)

| 박자 | 내용 | 근거 |
|---|---|---|
| ① | Transformer는 구조에 위치를 담지 않아 입력에 절대 위치 표현을 더해야 합니다. 절대 표현은 전체 시퀀스 길이에 묶입니다 | Abstract, §1, §2.1 |
| ② | 상대 위치 표현은 시퀀스 길이와 무관하고, 일정 거리 너머의 정확한 상대 위치는 쓸모가 적으므로 거리를 k에서 자르면 학습 때 못 본 길이로도 일반화할 수 있다고 봤습니다 | §2.1, §3.2 |
| ③ | 거리 clip(j − i, k)마다 학습 벡터 a^K, a^V를 key·value에 더함 | §3.1~3.2, 장 9 |
| ④ | 통제 비교: 저자가 같은 코드로 재구성한 sinusoidal baseline 대비, newstest2014 BLEU EN-DE base 26.5 → 26.8, big 27.9 → 29.2, EN-FR big 41.2 → 41.5. 절대 위치를 함께 넣어도 더 오르지 않습니다(수치 표 없음) | Table 1, §4.2 |
| ⑤ | step당 속도가 7% 줄어듭니다. value 쪽 항 a^V를 빼도 dev BLEU가 25.8로 같아, key 쪽 항만으로 충분합니다. k ≥ 2부터는 BLEU 차이가 거의 없습니다. 다른 과제에서도 그런지는 후속 과제로 남겼습니다 | §3.3, Table 3(§4.3), Table 2 |

### T5 relative bias (Raffel 2019, arXiv:1910.10683 §2.1)

| 박자 | 내용 | 근거 |
|---|---|---|
| ① | self-attention은 순서와 무관한 집합 연산이라 위치 신호가 필요하고, 최근에는 상대 위치 embedding(Shaw 등)이 흔해졌습니다. 원문은 Shaw 대비 단순화의 동기를 따로 밝히지 않고, 층 간 공유 이유만 "효율"이라고 씁니다 | §2.1 |
| ② | 한 층은 128 너머를 구별하지 못하지만, 뒤 층이 앞 층의 지역 정보를 조합해 더 먼 거리를 알 수 있다고 봤습니다 | §2.1 |
| ③ | logit에 더하는 스칼라 32개, offset 128까지 로그로 넓어지는 범위, 층끼리 공유, head마다 다름 | §2.1, 장 10·11 |
| ④ | 통제 비교 없음. 원문이 위치 방식의 ablation을 "future work"로 미뤘습니다. headline 수치도 위치 방식에 대한 것은 없습니다 | §2.1 |
| ⑤ | 한 층 안에서 128 너머는 같은 bias입니다. ALiBi 측정에서 T5 bias는 외삽이 약 2L까지만 좋아지고, 학습·추론이 느리며 긴 길이에서 OOM이 납니다 | §2.1, [ALB] 3.1·3.2 |

### ALiBi (Press 2021, arXiv:2108.12409)

| 박자 | 내용 | 근거 |
|---|---|---|
| ① | sinusoidal은 값이 모든 위치에 정의되는데도 학습 길이를 몇십 token만 넘으면 perplexity가 무너지고, 외삽이 되는 T5 bias는 느리고 메모리를 더 씁니다. 그래서 긴 문맥을 쓰려면 길게 학습해야 했습니다 | [ALB] 1, 3.1·3.2 |
| ② | 위치 값을 표현으로 외삽하지 말고, 거리별 선호를 score에 같은 직선 법칙으로 계속 적용하면 학습 길이 밖에서도 처음 보는 값이 생기지 않습니다 | [ALB] 2.1 |
| ③ | head별 고정 기울기 m_h = 2^{−8h/n}로 −m_h(i − j)를 logit에 더함 | 장 10·11 |
| ④ | 통제 비교: WikiText-103, 247M, 위치 방식과 학습 길이 외 hyperparameter·seed·epoch 고정. L = 512 학습 후 L_valid = 15512에서 sinusoidal PPL 406.01, ALiBi 18.31. rotary와 T5 bias는 그 사이에서 길이에 따라 상승합니다. 1.3B·461GB에서는 ALiBi L = 1024가 L_valid = 2048에서 PPL 8.92로 sinusoidal L = 2048(9.01)보다 낮고 메모리가 3.1GB 적습니다 | Table 2~4, Table 11, [ALB] 3.1·3.6 |
| ⑤ | sliding window 평가로 앞쪽 token의 문맥 부족(early token curse)을 없애면 길이 증가 이득이 거의 사라집니다(L = 512 모델 17.98 / 17.92 / 18.30). 이득의 상당 부분은 먼 의존성 활용이 아니라 이 평가 효과입니다. 먼 거리를 일괄 감점하므로 먼 근거가 중요한 과제에 불리할 수 있습니다(노트 분석) | Appendix B, Table 15, [ALB] 3.7·Limitations |

### RoPE (Su 2021, arXiv:2104.09864)

| 박자 | 내용 | 근거 |
|---|---|---|
| ① | 기존 위치 방식은 대부분 위치 표현을 token 표현에 더하는 방식이고, 상대 위치 방식은 attention 행렬의 모든 쌍에 항을 더해야 해서 linear attention과 결합하기 어렵습니다 | §1·§2, [ROF] 1 |
| ② | q와 k를 위치만큼 회전시키면 회전의 직교성 때문에 내적에 상대 회전 R_{n−m}만 남아, 절대 위치를 넣어도 상호작용은 상대 거리로 표현됩니다 | §3.2·§3.4.1, [ROF] 1 |
| ③ | d/2개 평면을 mθ_i로 회전 | 장 12·13 |
| ④ | 통제 비교: WMT14 EN-DE, Transformer-base에서 위치 방식만 바꿔 BLEU 27.3 → 27.5. BERT MLM loss가 더 빨리 수렴한다는 곡선(Fig. 3, 수치 없음). 그 밖의 비교(GLUE 6개 중 3개 개선, 중국어 장문)는 입력 길이 등이 섞여 통제가 약합니다 | Table 1, Fig. 3, [ROF] 3.1~3.3·Limitations |
| ⑤ | 원문 자체의 한계 서술은 미확인(vault 노트는 원문 절을 인용하지 않음). 학습 길이 L보다 파장이 긴 평면은 절대 위치처럼 쓰여 L 밖에서 처음 보는 각도에 들어갑니다(YaRN). NoPE 측정에서 Rotary의 길이 일반화는 APE와 비슷하게 나쁩니다 | YaRN §3.2, NoPE §4, 장 14 |

### p-RoPE (Barbero 2024, arXiv:2410.06205)

| 박자 | 내용 | 근거 |
|---|---|---|
| ① | 통념: "RoPE는 상대 거리가 멀수록 token 의존을 감쇠시켜 유용하다"(RoFormer의 주된 논거이고, θ를 500k로 키우는 근거이기도 함). 이 감쇠 주장은 q, k가 상수 벡터라는 비현실적 가정에 기댑니다 | Abstract, §1, §2.2, §3 |
| ② | Gemma 7B는 고주파 평면으로 위치 head(대각, 이전 token)를 만들고, 저주파 평면은 큰 norm의 의미 채널로 씁니다. 저주파 채널은 긴 문맥에서 회전이 쌓여 신뢰할 수 없으므로, 가장 낮은 주파수를 끄면 의미 채널이 견고해집니다 | §4 Fig. 3·4, §5 Thm 5.3, §6 |
| ③ | 최저 주파수 (1 − p) 비율 평면의 θ를 0으로 | §6.1, 장 15 |
| ④ | 통념 반박: 가우시안 q, k에서는 감쇠가 없고(Prop. 3.2), RoPE는 임의 거리에서 최대가 될 수 있습니다(Prop. 3.1, Fig. 2). 방법 비교: Gemma 2B를 8K 문맥으로 처음부터 학습(10,000 step, batch 512), Wiki perplexity NoPE 4.8594, RoPE θ=10k 4.4627, θ=500k 4.4485, 0.25-RoPE 4.5302, 0.75-RoPE 4.4414. FlanV2에서도 0.75-RoPE가 6.4422로 가장 낮습니다. 최고 주파수를 자른 0.75-RoPE_reversed는 4.4592로 0.75-RoPE보다 높습니다(PDF Table 2로 확인) | Prop. 3.1·3.2, Table 2(PDF 확인: reversed 4.4592, partial 4.4537 포함), [PR] 절제 연구 |
| ⑤ | 2B·8K의 작은 실험이고 기대한 장문맥 이득은 시험하지 않았습니다. perplexity가 낮다고 downstream이 낫다는 보장은 없고, Theorem 6.1은 d = 2에서만 증명했습니다 | Appendix B.5(PDF 확인), §6.1 |

### DeepSeek-V4 partial RoPE (DeepSeek-AI 2026, arXiv:2606.19348)

| 박자 | 내용 | 근거 |
|---|---|---|
| ① | shared KV MQA에서 압축 KV entry 하나가 key와 value를 겸하므로, 그대로 두면 core attention 출력에 절대 위치 embedding이 실립니다 | §2.3.1, §2.3.3 |
| ② | 출력의 RoPE 차원을 위치 −i만큼 되돌리면 각 KV entry가 출력에 기여하는 정도가 query와의 거리에만 관계됩니다(상대 위치) | §2.3.3 |
| ③ | query·KV의 마지막 64차원에만 RoPE, 출력 o_{t,i}의 같은 64차원에 위치 −i의 RoPE. query 각 head와 KV entry에 RMSNorm(logit 폭주 방지, 그래서 QK-Clip 불필요) | §2.3.3, §2.4, 장 17 |
| ④ | 통제 비교 없음. partial RoPE, 역회전, QK RMSNorm 어느 것도 ablation이 없습니다(PDF 전문에 ablation 절이 없음을 확인). headline은 모델 전체 성능이라 이 장치의 근거가 되지 못합니다 | §2 전체 |
| ⑤ | 원문에 이 장치의 한계 서술 없음. RoPE 차원은 BF16, 나머지는 FP8로 저장해 정밀도를 차원별로 나눕니다 | §2.3.4 |

### Position Interpolation (Chen 2023, arXiv:2306.15595)

| 박자 | 내용 | 근거 |
|---|---|---|
| ① | RoPE 모델에 학습 길이 밖 위치를 그대로 넣으면 attention score가 폭주합니다. 8192로 직접 미세조정한 LLaMA 7B는 10,000 step 뒤에도 유효 문맥이 약 2560에 머물고, PG19 perplexity는 길이가 늘수록 나빠집니다 | §1, Fig. 2, Table 1·4, [PI] 1 |
| ② | 범위 밖으로 외삽하지 말고 위치를 학습 범위 안으로 압축해 보간하면, 인접 정수 위치 사이 보간 오차의 상한이 외삽 상한보다 LLaMA 7B 설정에서 약 600배 작습니다 | Theorem 2.1, [PI] 1 |
| ③ | m → mL/L' | 장 19 |
| ④ | 통제 비교: LLaMA 7B, 8192 목표에서 직접 미세조정(10,000 step) PG19 PPL 7.21 / 7.34 / 7.69(2K / 4K / 8K) 대 PI(1,000 step) 7.13 / 6.96 / 6.95. passkey 유효 문맥은 직접 미세조정 약 2560, PI는 목표 길이 전체. PI는 200 step만에 PPL 약 7.1로 안정됩니다 | Table 1, Table 3, Table 4, [PI] 3.1·3.3 |
| ⑤ | 모든 평면을 똑같이 s배 늘려 고주파 성분을 잃고, 미세조정해도 s ≈ 8 근처에서 출력이 나빠집니다(YaRN). 확장 배율이 클수록 원래 길이 안의 성능이 떨어집니다(7B·32768에서 BoolQ 하락, vault 기준) | YaRN §3.1, [PI] Limitations·3.5 |

### NTK-aware (bloc97 2023) · Dynamic NTK (emozilla 2023)

| 박자 | 내용 | 근거 |
|---|---|---|
| ① | PI는 모든 차원을 같은 비율로 늘려 고주파 성분을 지우고, 배율이 클수록 손상이 커집니다 | YaRN §1·§3.1 |
| ② | 고주파는 덜, 저주파는 더 늘리면 가까운 순서 정보를 지키면서 길이를 늘릴 수 있고, θ의 base를 바꾸면 이것이 한 번에 됩니다. Dynamic은 고정 s가 짧은 길이에서 손해를 보고 L' 너머에서 급락하므로 현재 길이로 s를 갱신합니다 | YaRN §3.1·§3.4 |
| ③ | b' = b·s^{d/(d−2)}, Dynamic s = max(1, l'/L) | YaRN §3.1·§3.4, 장 21 |
| ④ | 원 게시글의 근거는 미확인(Reddit 접근 불가). YaRN의 재현 비교(LLaMA 7B, s = 16, Proof-pile): 미세조정 없이 16K PPL 6.85로 PI(10² 초과)보다 훨씬 낫지만, 400 step 미세조정 뒤에는 32K에서 8.49로 PI(3.57)보다 나쁩니다. Dynamic은 미세조정 없는 Llama 2에서 4096 너머 perplexity 폭주를 막는 그림이 있으나 GovReport 샘플 하나입니다 | YaRN Table 5(PDF 확인), Appendix B.7 Fig. 8, [YARN] 3.14 |
| ⑤ | 최적 base를 정하기 어려워 실험으로 찾아야 하고, 일부 차원이 범위 밖 값으로 외삽되어 미세조정 결과가 PI보다 나쁘며, s를 목표보다 크게 잡아야 합니다 | YaRN §3.1, §3.2, Appendix A.2(PDF 확인) |

### ABF (Xiong 2023, arXiv:2309.16039)

| 박자 | 내용 | 근거 |
|---|---|---|
| ① | Llama 2를 그대로 두고 장문맥 연속 사전학습을 해도 4,000~6,000 token 너머를 attend하지 못합니다. 원인은 RoPE가 먼 token의 attention score를 크게 감쇠시키기 때문이라고 봤습니다 | §2.1, §4.1, Fig. 4 |
| ② | base b를 키워 회전각을 줄이면 먼 token에 대한 감쇠가 줄어듭니다. PI 대비 연속 위치 사이의 구별(granularity)도 더 큽니다(PI 약 0.027, ABF 약 0.076) | §4.1, Appendix B Theorem 1(granularity 수치는 미대조, 화면에 쓰지 않음) |
| ③ | b = 10,000 → 500,000, 32,768 token 시퀀스로 연속 사전학습 | §4.1, 장 22 |
| ④ | 통제 비교: Llama 2 7B에서 80B token(32,768 길이)으로 연속 사전학습, 32K 검증 PPL(Books / CC / Wikipedia) RoPE 6.548 / 6.816 / 3.802, PI 6.341 / 6.786 / 3.775, ABF 6.323 / 6.780 / 3.771, xPos ABF 6.331 / 6.780 / 3.771. first-sentence-retrieval에서는 ABF만 32,768까지 성능을 유지합니다(Fig. 5b, 수치 없음) | Table 5, Fig. 5 |
| ⑤ | 원문 Limitations(§6)에는 위치 인코딩 관련 한계가 없습니다. β를 크게 키우면 granularity 논증의 가정이 깨질 수 있습니다(요약 기준). 동기로 삼은 "감쇠" 설명은 p-RoPE가 통념으로 반박합니다 | §6, Appendix B(미대조, 화면에 쓰지 않음), p-RoPE §2.2 |

### YaRN (Peng 2023, arXiv:2309.00071)

| 박자 | 내용 | 근거 |
|---|---|---|
| ① | PI는 고주파를 잃고 s ≈ 8에서 막히며, NTK-aware는 최적 base를 실험으로 찾아야 하고 일부 차원을 범위 밖으로 외삽합니다. PI의 이론 보간 상한은 실제 동작을 예측하지 못합니다 | §3, §3.1, §3.2 |
| ② | RoPE는 상대 위치만 담지 않습니다. 파장이 L보다 긴 차원은 절대 위치를 담으므로 보간하고, 파장이 짧은 차원은 그대로 둡니다. 문맥을 늘리면 logit 분포도 변하므로 온도 t로 보정합니다 | §3.2, §3.3 |
| ③ | r = L/λ에 따른 ramp(α = 1, β = 32), √(1/t) = 0.1 ln s + 1 | §3.2~3.3, Definition 2, 장 23 |
| ④ | 통제 비교: LLaMA 7B, s = 16, 같은 400 step 미세조정, Proof-pile PPL(32K) PI 3.57, NTK-aware 8.49, NTK-by-parts 2.81, YaRN 2.77. 미세조정 없이는 YaRN 4.61 / 4.24 / 4.18 / 3.66 / 3.45(2K~32K), PI는 전 길이 10² 초과. Llama 2 7B 4K → 8K에서 PI 1,000 step과 YaRN 400 step이 같은 PPL(8K 3.34 대 3.35) | Table 5·6(PDF 확인), §4.2 Fig. 3 |
| ⑤ | α, β와 온도식은 LLaMA 계열에서 맞춘 경험값입니다. 평가가 perplexity와 passkey에 치우쳐 있습니다. 이후 Rope to NoPE는 RoPE 스케일 방식들이 RULER 긴 길이에서 비슷하게 저하된다고 보고합니다 | §3.2, [YARN] Limitations, Rope to NoPE §5.2.2 |

### NoPE (Kazemnejad 2023, arXiv:2305.19466)

| 박자 | 내용 | 근거 |
|---|---|---|
| ① | 통념: "상대 위치 인코딩이 절대 위치보다 길이 일반화에 효과적이다". 그런데 Press et al.은 Rotary도 길이 일반화가 나쁠 수 있음을 보였고, 위치 방식 평가는 downstream과 어긋나는 perplexity에 기댑니다 | §1 |
| ② | decoder-only의 causal mask만으로 첫 층이 절대 위치를 복원할 수 있고(Theorem 1), 뒤 층은 상대 위치를 구현할 수 있으므로(Theorem 2) 명시적 위치 인코딩이 필수가 아닙니다 | Abstract, §5.1 |
| ③ | 위치 인코딩 제거 | 장 25 |
| ④ | 통제 비교: 약 107M decoder, 모든 PE에 같은 hyperparameter, 10개 합성 과제(copy·reverse·덧셈·정렬·SCAN·PCFG 등), 학습 길이 L = 20, 평가 최대 2L, seed 3개. 평균 순위에서 NoPE가 가장 높고 T5 bias와 같거나 낫습니다. ALiBi는 중간, APE와 Rotary는 나쁩니다(순위 수치는 그림에만 있음). NoPE의 attention 패턴은 T5 bias와 가장 비슷합니다 | §3, §4, Fig. 1·2·3, §5.2 Fig. 4 |
| ⑤ | 대규모 사전학습에서의 효과는 같은 조건으로 학습한 공개 모델이 없어 보지 못했습니다. 1.3B 사전학습 실험(Appendix F)은 예비 결과이고, 미세조정 뒤에는 PE 사이 성능이 같았습니다 | §3, §7(Limitations), Appendix F(PDF 확인: 1B 실험에서 NoPE·ALiBi는 약 2배 길이까지 일반화, 더 길면 ALiBi가 더 안정) |

### Rope to NoPE and Back Again (Cohere 2025, arXiv:2501.18795 v2)

| 박자 | 내용 | 근거 |
|---|---|---|
| ① | 기존 RoPE 기반 방법은 긴 문맥에서 성능이 제한되고, RoPE 스케일을 쓴 모델들은 긴 길이에서 비슷하게 저하됩니다. QK-Norm은 학습 안정에 널리 쓰이지만 장문맥 능력을 해칠 수 있습니다. NoPE는 학습 길이 안의 성능이 낮다는 선행 보고가 있습니다 | Abstract, §1, §2.1, §5.2.2 |
| ② | RoPE 층과 NoPE 층을 섞으면 별도 제약 없이 "분업"이 생깁니다. RoPE 층은 가까운 정보를 모으고 NoPE 층은 먼 검색을 맡습니다 | §2.2.3 |
| ③ | QK-Norm 제거, RoPE 층은 sliding window 4,096, NoPE 층은 full attention, 비율 1 : 3(1:1·1:7 ablation) | §3, Fig. 3 |
| ④ | 통제 비교 1(진단): 8B, 750B token, 같은 설정에서 65K needles 점수 RoPE 9.82, QK-Norm 7.93, NoPE 9.03. 통제 비교 2(최종): 8B, 5T token, 같은 hyperparameter에서 RULER retrieval 128K baseline 83.0 대 RNope-SWA 90.0, 256K 57.1 대 74.8. 짧은 과제(MMLU 57.5 대 59.5)도 유지합니다 | Table 2, Table 6, Table 4 |
| ⑤ | hybrid가 full attention보다 나은 이유는 거의 밝히지 못했습니다. preference 학습은 미뤘습니다. 원문의 통념 반례는 "RoPE θ를 키우면 장문맥이 좋아진다"인데, hybrid에서는 θ를 키울수록 needles가 8.04 → 6.20으로 떨어집니다(pure RoPE에 대한 반례는 아님) | §6, §4, §2.2.3 Table 3 |

### Llama 4 iRoPE (Meta 2025, 블로그, 후보: ①②만)

| 박자 | 내용 | 근거 |
|---|---|---|
| ① | 길이 일반화를 높여 장기적으로 "무한" 문맥을 지원하려 했습니다. Scout는 256K로 학습하고 10M token까지 주장합니다 | Meta 블로그 "Post-training our new models" |
| ② | 위치 embedding이 없는 attention 층을 섞고(NoPE 논문 인용), 추론 때 attention 온도를 조정(Scalable-Softmax 인용)합니다. 나머지 대부분 층은 RoPE입니다. NoPE 층 비율, chunk 크기, 온도식은 Meta 블로그에 없습니다 | 같은 절 |

### Kimi Linear NoPE MLA (Kimi Team 2025, arXiv:2510.26692)

| 박자 | 내용 | 근거 |
|---|---|---|
| ① | RoPE를 쓰면 문맥 확장 때 base 조정이나 YaRN이 필요하고, MLA를 추론에서 순수 MQA로 바꾸기 어렵습니다 | [KL] 1(셋째 결정), 2.2 |
| ② | KDA의 누적 전이 행렬은 RoPE 회전 누적곱과 같은 꼴이라, KDA가 데이터 의존적이고 학습 가능한 위치 인코딩 역할을 합니다. 그러니 MLA 층은 위치를 빼도 됩니다 | §6.1, [KL] 1 |
| ③ | KDA 3 : MLA 1, MLA 전 층 NoPE | 장 26 |
| ④ | 통제 비교: 다른 조건을 모두 같게 두고 MLA 층에만 RoPE를 쓴 Kimi Linear (RoPE)와 비교하면 128K RULER 78.8 대 84.3, 장문 평균 51.8 대 54.5. RoPE를 쓰면 MLA 단독(RULER 81.3)보다도 낮습니다 | Table 5, [KL] 3.6 |
| ⑤ | NoPE MLA 층은 KDA의 감쇠가 순서 신호를 준다는 전제에 기대며, 감쇠가 1에 가까워지는 경우는 측정하지 않았습니다(노트 분석, 원문 한계 문장 미확인) | [KL] Hidden Assumptions |

### Attention Entropy Collapse (Zhai 2023, arXiv:2303.06296 v2)

| 박자 | 내용 | 근거 |
|---|---|---|
| ① | Transformer는 학습 안정을 LayerNorm에 크게 기대지만, normalization을 많이 써도 불안정이 생깁니다. SpectralNorm은 용량을 묶어 성능을 잃고, warmup 연장 같은 처방은 사례별입니다 | §1, §2, §4.2 |
| ② | 학습 불안정과 attention entropy 붕괴가 함께 나타나며, query·key 투영의 spectral norm을 제어하면 entropy 붕괴를 막을 수 있습니다. entropy 하한은 σ에 대해 지수로 줄어듭니다 | §1, §3.1 Theorem 3.1, Fig. 1 |
| ③ | σReparam: Ŵ = (γ/σ(W))·W, γ는 1로 초기화한 학습 스칼라 | §3.2 Eq. 2, 장 27 |
| ④ | 통제 비교: ImageNet1k ViT에서 baseLR·batch·warmup 8개 조합 중 baseline은 7개가 발산하고, σReparam(pre-LN 없음)은 8개 모두 수렴해 평균 top-1 81.4%(±0.52). WMT'17 En-De post-LN 50L-50L은 seed 3개 모두 발산하나 σReparam을 더하면 0개 발산, BLEU 28.5 | §4.1, Table 4 |
| ⑤ | entropy 붕괴와 학습 불안정 사이에 인과 관계가 있는지는 불분명하다고 저자가 직접 씁니다. σReparam은 만능이 아니며 깊은 MT에서는 DeepNorm보다 BLEU가 낮습니다 | §5, Table 4 |

### QK-Norm (Henry 2020, arXiv:2010.04245 / ViT-22B 2023, arXiv:2302.05442)

| 박자 | 내용 | 근거 |
|---|---|---|
| ① | Henry: 내적이 무제한이라 작은 차이가 softmax를 포화시켜 다른 신호를 지우고(승자 독식), head가 배울 수 있는 패턴을 제한합니다. ViT-22B: 약 8B 모델에서 수천 step 뒤 loss가 발산했고, attention logit이 5만을 넘어 entropy가 거의 0인 one-hot attention이 됐습니다 | Henry §3·Fig. 1, ViT-22B §2·Appendix B |
| ② | QKᵀ를 좁은 범위에 묶으면 필요한 곳에서 더 퍼진 attention을 배우기 쉽습니다(Henry). ViT-22B는 Gilmer et al.(2023)을 따라 q, k에 LayerNorm을 적용했습니다(Henry의 ℓ2 + 학습 스칼라와 다름) | Henry §1, ViT-22B §2 |
| ③ | Henry: ℓ2 정규화 후 학습 스칼라 g(초기값 log2(L² − L)) / ViT-22B: softmax(LN(XW_Q)LN(XW_K)ᵀ/√d) | Henry §3, ViT-22B §2, 장 28 |
| ④ | 같은 모델에서 QK-Norm 유무만 바꾼 비교는 약합니다. Henry의 본 표는 LayerNorm 교체가 섞인 비교(5개 저자원 번역 평균 +0.928 BLEU)이고, 같은 코드 비교는 IWSLT16 de→en 10 epoch에서 19.4 → 24.33입니다. ViT-22B는 8B 모델의 logit 곡선(Fig. 1)과 ViT-L까지의 재학습(Fig. 11, 학습률이 서로 다름)뿐이고 수치 표는 없습니다 | Henry Table 2·§3, ViT-22B Fig. 1·Fig. 11 |
| ⑤ | Henry는 고자원 데이터에서도 이득이 남는지 미확인으로 남겼습니다. Rope to NoPE는 QK-Norm 모델의 65K needles가 7.93으로 셋 중 가장 낮고, attention entropy가 커서(128K에서 14.14 대 RoPE 7.62) 장문맥 검색을 해친다고 보고합니다 | Henry §5, Rope to NoPE Table 2·Table 9 |

### Gemma 2 logit softcap (Gemma Team 2024, arXiv:2408.00118)

| 박자 | 내용 | 근거 |
|---|---|---|
| ① | 미확인. 원문의 soft-capping 문단은 Bello et al.(2016)을 인용할 뿐 동기를 쓰지 않습니다("To stabilize training"은 다음 문단의 RMSNorm에 대한 문장) | §2 |
| ② | 미확인(원문에 왜 tanh cap인지 서술 없음) | §2 |
| ③ | logits ← cap·tanh(logits/cap), attention 층 50.0, 최종 층 30.0 | §2, 장 29 |
| ④ | 통제 비교 없음. §5 ablation(distillation, GQA, 깊이, window, 형식)에 softcap이 없습니다. headline도 softcap에 대한 것은 없습니다 | §5 Table 6~11 |
| ⑤ | 원문에 한계 서술 없음. Gemma 3이 QK-Norm으로 교체했다는 화면 문구는 이번에 대조하지 않았습니다(미확인) | §2 |

## 3. 통념을 뒤집은 논문

| 순위 | 논문 | 통념 → 이 논문 | 원문 명시 | 단독 장 판단 |
|---|---|---|---|---|
| 1 | p-RoPE | 통념: RoPE는 거리가 멀수록 attention을 감쇠시켜 유용하다(RoFormer의 논거, θ를 500K로 키우는 근거) → 이 논문: 가우시안 q, k에서는 감쇠가 없고, Gemma 7B는 고주파로 위치 head를, 저주파로 의미 채널을 만든다 | 명시. Abstract "A common belief is that RoPE is useful because it helps to decay token dependency as relative distance increases", §2.2 "we challenge this common assumption" | 단독 장 1장. ABF가 장 22 cue에 내세운 동기("먼 거리 감쇠를 줄이려")가 바로 이 통념이라, 길이 확장 파트와 변형 파트를 잇는 장이 됩니다. 통념 장(Prop. 3.1·3.2, Fig. 2) 뒤에 기존 장 15·16을 두면 장 16이 ④⑤ 장이 됩니다 |
| 2 | NoPE | 통념: 상대 위치 인코딩이 절대 위치보다 길이 일반화에 낫다(Rotary는 상대 방식으로 여겨짐) → 이 논문: 107M decoder 10개 과제에서 위치 인코딩이 없는 NoPE가 평균 순위 1위, Rotary는 APE처럼 나쁨 | 명시. §1 "The prevailing belief is that relative PEs ... are more effective in length generalization than APE variants", §4 "Although Rotary is often considered a relative encoding method ... performs more similarly to APE". "위치 인코딩은 필수"는 통념 문장이 아니라 Abstract의 결론("not essential")으로 나옵니다 | 단독 장 1장. 계보도에서 NoPE 노드의 들어오는 화살표를 이 통념으로 답니다 |
| 3 | ALiBi | 통념: sinusoidal은 학습 길이 밖으로 외삽된다(Vaswani §3.5의 가설) → 이 논문: 몇십 token만 넘어도 PPL이 무너진다(L = 512 학습, 1012에서 43.54, 15512에서 406.01) | 가설 자체는 AIAYN §3.5에 명시(vault [AIAYN] 2.3). ALiBi가 이를 "통념"으로 세우는 원문 문장 위치는 미확인(vault [ALB] 1의 서술 기준) | 단독 장은 원문 대조 뒤 판단. B안에서는 ALiBi 근거 장의 제목을 통념 형식으로 쓰는 것으로 대신합니다 |
| 참고 | Rope to NoPE | 통념: pure RoPE에서 θ를 키우면 장문맥이 좋아진다 → hybrid에서는 θ를 키울수록 needles가 떨어진다(8.04 → 6.20). 통념: QK-Norm은 학습 안정에 널리 쓰인다 → 장문맥 검색을 해친다 | 명시. §2.2.3 "previous studies on pure RoPE architectures ... have shown that using a larger RoPE θ ... enhances long-context performance", §1 "widely used ... it may impair long context capabilities". "RoPE가 길이 일반화를 돕는다"는 문장은 원문에 없습니다 | 단독 통념 장 불필요. Rope to NoPE 장(B안)의 ①과 QK-Norm ⑤에 넣습니다 |
| 참고 | Entropy Collapse | 통념: Transformer 학습 안정은 LayerNorm에 기댄다 → LN 없이 σReparam만으로 ViT·ASR을 학습 | 명시. §2 "Transformers have relied heavily on LNs to achieve training stability" | 불필요. 이 deck은 σReparam이 아니라 진단을 다루므로 ④에만 씁니다 |

나머지(sinusoidal, Shaw, T5, RoPE, DeepSeek-V4, PI, NTK, ABF, YaRN, Kimi Linear, Gemma 2, QK-Norm)는 원문이 통념 문장을 세우지 않았습니다.

## 4. 장 구성 변경안

추천은 B안(42장)입니다. A안은 최소 변경 baseline입니다.

- A안(35장): p-RoPE와 NoPE의 통념 장 2장만 더합니다. 나머지 ①②는 각 논문 첫 장(대부분 유도 장)의 제목·카드 머리에, ④⑤는 마지막 장의 한 줄 카드나 각주에 넣습니다. 계보도는 5절의 정정과 화살표 라벨만 고칩니다. 단점은 유도 장(장 9·10·19·22·23·25·27)이 마지막 장을 겸하는 논문이 많다는 점입니다. 이 장들에 통제 비교 수치를 더하면 brief 구성 지침의 밀도 원칙과 부딪힙니다.
- B안(42장): 원문에 통제 비교가 있는데 화면에 없는 논문 7편에 "근거와 한계" 장을 한 장씩 더하고, 통념 장 2장을 더합니다.

| 묶음 | 현재 | B안 | 바꿀 점 |
|---|---|---|---|
| 표지·결론·동기·계보도·통일 표기 | 6 | 6 | 계보도 노드와 화살표를 5절대로 고치고 화살표마다 라벨을 답니다(아래 라벨안) |
| 절대: sinusoidal | 2 | 2 | 장 7 제목에 ①②("순서를 모르는 attention에 위치를 더하고, offset 이동이 선형이라 상대 위치를 배우기 쉬울 것이라 가정"). 장 8에 ④ "learned와 25.7 대 25.8, 외삽 가설은 시험 안 함"과 ⑤ 한 줄 |
| 상대: Shaw · T5 · ALiBi | 3 | 5 | Shaw 근거 장 +1(Table 1, Table 3 "value 항을 빼도 25.8" → T5의 스칼라화로 연결, 7% 감속). 장 10 T5 부분에 "통제 비교 없음(원문이 future work로 미룸)". ALiBi 근거 장 +1(제목은 통념 형식, Table 2·11 통제 비교와 ⑤ early token curse) |
| RoPE | 3 | 3 | 장 12 머리에 ①(덧셈 방식, linear attention 비호환). 장 14에 ④ 한 줄("통제 비교: WMT14 Transformer-base 27.3 → 27.5")과 ⑤ 출처(YaRN §3.2) |
| RoPE 변형: p-RoPE · V4 | 4 | 5 | p-RoPE 통념 장 +1(장 15 앞). 장 16 cue의 조건과 ⑤를 화면으로 옮깁니다. 장 18에 "통제 비교 없음(원문 ablation 없음)" |
| 길이 확장: PI · NTK · ABF · YaRN | 6 | 9 | PI 근거 장 +1(Table 1·4: 직접 미세조정 대 PI), ABF 근거 장 +1(Table 5, Fig. 5b, 동기 "감쇠"가 p-RoPE 통념임을 한 줄), YaRN 근거 장 +1(Table 5 같은 400 step 비교와 미세조정 없는 비교). 장 19 머리에 PI ①, 장 21 cue의 NTK ⑤를 화면으로, ABF 장 머리를 원문 ①로 바꿉니다 |
| NoPE · RoPE/NoPE 배치 | 2 | 4 | NoPE 통념 장 +1(Fig. 1 평균 순위, ⑤ 대규모 미검증). Rope to NoPE 단독 장 +1(①②③과 Table 2·6, ⑤). 장 26은 iRoPE·Kimi 요약으로 남기고 Kimi 카드에 Table 5(RULER 78.8 대 84.3) 한 줄을 더합니다 |
| 수치 안정성 | 3 | 4 | Entropy Collapse 근거 장 +1(ViT 8조합 7개 발산 대 0개, MT Table 4, ⑤ "인과 관계 불분명"). 장 28 ④에 조건(8B, logit 5만 초과, ViT-22B는 LN 방식)과 "유무 통제 비교 약함". 장 29에 "통제 비교 없음, 동기 원문에 없음" |
| 정리(요약표·채택·한계)·마무리 | 4 | 4 | 장 31의 Llama 4 행 출처를 고칩니다(5절) |
| 합계 | 33 | 42 | +9 |

계보도 라벨안입니다. 근거는 2절 각 표의 ⑤ 칸, 또는 뒤 논문 ①의 출처입니다.

| 화살표(수정안) | 라벨 |
|---|---|
| sinusoidal → Shaw | 절대 위치 항이 logit에 섞이고, 표현이 시퀀스 길이에 묶임 |
| Shaw → T5 | value 쪽 항은 빼도 같음, 거리 벡터를 층마다 학습(원문 T5는 동기를 "효율"로만 씀) |
| T5 → ALiBi | 학습 bias가 느리고 외삽이 약 2L까지 |
| sinusoidal → ALiBi(점선) | 외삽 가설이 몇십 token에서 깨짐 |
| sinusoidal → RoPE | 덧셈 위치는 linear attention과 맞지 않음 |
| RoPE → PI | 긴 파장 평면이 학습 길이 밖에서 처음 보는 각도 |
| PI → NTK-aware | 모든 평면을 s배: 고주파 손실, s ≈ 8 한계 |
| NTK-aware → YaRN | base를 실험으로 찾고 일부 평면이 범위 밖으로 외삽 |
| PI → YaRN | (위와 합쳐 "PI·NTK의 한계") |
| RoPE → ABF | 연속 사전학습해도 4~6K 너머를 못 봄(원인: 감쇠라고 봄) |
| RoPE → p-RoPE(통념 화살표) | 통념: RoPE는 거리 감쇠로 돕는다(RoFormer, ABF) |
| RoPE → MLA decoupled | RoPE 회전이 key 흡수를 막음(KV deck) |
| MLA decoupled → DeepSeek-V4 | 다른 출발점 명시: KV entry가 value를 겸하면서 생긴 위치 누출 |
| T5 · ALiBi → NoPE(통념 화살표) | 통념: 상대 PE가 길이 일반화에 낫다 |
| NoPE → Rope to NoPE | NoPE는 107M·합성 과제뿐, 학습 길이 안 성능이 낮다는 보고 |
| YaRN → Rope to NoPE | RoPE 스케일 방식들이 긴 길이 RULER에서 저하 |
| QK-Norm → Rope to NoPE(점선) | QK-Norm이 장문맥 검색을 해침 |
| NoPE → Llama 4 iRoPE | NoPE 층 교차 배치(블로그가 NoPE 논문 인용) |
| Kimi Linear NoPE | 다른 갈래 표시: KDA 감쇠가 위치를 맡음(Linear deck) |
| 수치 안정성 갈래 | 화살표 대신 "logit 폭주"라는 공통 문제에서 세 갈래로 펼침: Entropy Collapse(진단), QK-Norm(Henry → ViT-22B는 Gilmer 2023 방식), softcap(Bello 2016 인용) |

## 5. 화면 정정 후보

원문 대조로 찾은 화면 사실의 정정 후보입니다.

- 장 5 계보도 MLA → p-RoPE → DeepSeek-V4: p-RoPE는 MLA와 관계가 없고 RoPE의 감쇠 통념을 반박한 분석입니다(p-RoPE Abstract). DeepSeek-V4의 partial RoPE는 shared KV MQA에서 출발합니다(§2.3.1·§2.3.3). V4 원문이 p-RoPE를 인용하는지는 확인하지 못했습니다. p-RoPE는 RoPE에서, V4는 MLA에서 이어야 합니다.
- 장 5 계보도 QK-Norm → Entropy Collapse → softcap: Entropy Collapse는 QK-Norm이 아니라 σReparam을 제안하고, Gemma 2의 softcap은 Bello et al. 2016을 인용합니다(Gemma 2 §2). ViT-22B의 QK-Norm은 Henry의 ℓ2 방식이 아니라 Gilmer et al. 2023의 LayerNorm 방식입니다(ViT-22B §2). "Entropy Collapse + ViT-22B QK-Norm" 노드도 서로 다른 논문을 한 칸에 묶고 있습니다.
- 장 5 계보도 "PI → NTK · ABF" 노드: ABF의 동기는 NTK가 아니라 RoPE 감쇠입니다(ABF §4.1). 장 22 머리 "base를 추론에서만 바꾸지 않고 학습에서 바꾸면?"도 NTK의 연장으로 읽힙니다. YaRN 각주는 Code Llama의 base 1M을 NTK-aware로 분류하지만, ABF 원문이 NTK를 인용하는지는 미확인입니다.
- 장 5 계보도 NoPE: 들어오는 화살표가 없습니다(3절의 통념 화살표 제안).
- 장 9 각주 "기계 번역 실험은 k = 16": base 모델은 k = 16, big 모델은 k = 8입니다(Shaw §4.1).
- 장 25 cue "약 107M decoder의 추론·수학 과제에서 NoPE가 다른 위치 인코딩보다 길이 일반화가 좋았습니다": 과제는 copy·reverse·SCAN·PCFG를 포함한 10개 합성 과제이고(Table 1), 원문은 NoPE가 T5 bias와 "비슷하거나 낫다"고 씁니다(§4). 평균 순위는 1위입니다(Fig. 1). 학습 길이 20, 평가 최대 40이라는 조건도 필요합니다.
- 장 26·31 Llama 4 "chunked RoPE 8192", "3 : 1", "NoPE 층에만 온도 조정": Meta 블로그에는 NoPE 층 비율, chunk 크기, 온도가 NoPE 층에만 걸린다는 서술이 없습니다. 장 26 각주가 함께 인용한 HF 블로그는 이번에 대조하지 않았습니다. 출처를 HF 블로그나 공개 config로 바꾸거나 확인이 필요합니다.
- 장 22 cue "논문은 base를 키워 RoPE의 먼 거리 감쇠를 줄이려 했다고 씁니다": 사실은 맞습니다(ABF §2.1·§4.1). 다만 p-RoPE 통념 장을 넣으면 이 동기가 반박된 통념이라는 연결을 화면에 밝혀야 앞뒤가 맞습니다.
- 장 27 식 라벨 "entropy 붕괴 — loss 진동·발산과 함께 나타남": 원문은 함께 나타난다고만 하고 인과는 불분명하다고 밝힙니다(§5). 화면이 인과로 읽히지 않게 ⑤를 붙여야 합니다. 라벨의 대시도 쉼표로 바꿉니다.
- 장 29 "Gemma 3은 softcap 대신 QK-Norm을 씁니다": 이번에 Gemma 3 원문(arXiv:2503.19786)과 대조하지 않았습니다. 장 31 표의 같은 행도 마찬가지입니다.
- 장 16 p-RoPE 결과: 표 수치는 원문 Table 2와 맞습니다(PDF 확인). reversed 행(4.4592)도 원문에 있어 결과 장에 넣었습니다.

## 6. 반영 결과 (2026-12-22)

B안대로 33장을 42장으로 고쳤습니다. 서사 표에서 "(요약 기준)"이던 칸은 arXiv PDF 본문으로 다시 대조했고, 위 표의 근거 열을 그 결과로 바꿨습니다.

장 구성은 다음과 같습니다.

- 파트 순서를 RoPE → 길이 확장 → 변형으로 바꿨습니다. p-RoPE 통념 장이 ABF 근거 장 바로 뒤에 와서, ABF가 동기로 삼은 "감쇠"를 다음 장이 통념으로 반박합니다. 길이 확장 안에서는 YaRN(2309.00071)이 ABF(2309.16039)보다 먼저 나왔으므로 PI → NTK → YaRN → ABF 순서입니다.
- 논문별 장: sinusoidal 7·8, Shaw 9·10, T5 11·12, ALiBi 11·13, RoPE 14~16, PI 17~19, NTK 20, YaRN 21~23, ABF 24·25, p-RoPE 26~28, DeepSeek-V4 29·30, NoPE 31·32, Rope to NoPE 33, Llama 4(후보)·Kimi Linear 34, Entropy Collapse 35·36, QK-Norm 37, Gemma 2 softcap 38.
- 통념 장 3개: ALiBi(13, Vaswani §3.5의 외삽 가설), p-RoPE(26), NoPE(31).
- 계보도(5)는 4절 라벨안을 따르되 원문 대조 결과로 세 군데를 바꿨습니다. MLA → V4는 "다른 출발점" 점선, Rope to NoPE → Kimi는 "다른 갈래" 점선, 수치 안정성은 "logit 폭주"라는 공통 문제에서 세 갈래로 펼치고 Gemma 3(softcap → QK-norm)을 회색 글로 답니다. T5 → ALiBi와 sinusoidal → ALiBi는 한 화살표 라벨로 합쳤고, QK-Norm → Rope to NoPE는 화살표 대신 Rope to NoPE 첫 장의 막힌 지점에 적었습니다.

PDF 대조로 새로 찾은 정정입니다.

- ABF §4.1은 base 확대 아이디어를 Reddit r/LocalLLaMa(NTK-aware)와 Code Llama의 동시 제안으로 인용합니다. 5절의 "ABF 원문이 NTK를 인용하는지는 미확인"을 정정합니다. ABF의 감쇠 그림(Fig. 4)은 q, k를 all-ones로 둔 계산이며, p-RoPE가 바로 이 가정(Su et al., Xiong et al.)을 반박합니다.
- Kimi Linear §3은 Rope to NoPE를 "global NoPE + 위치 담당 층" 선행 결과로 인용합니다(ref [110]). 진단표의 "RN → KL: 원문 관계 없음"을 "인용 관계 있음, 다만 Kimi의 막힌 지점은 KDA 갈래에서 옴"으로 정정합니다.
- RoFormer에는 Limitations 절이 있습니다. 왜 더 빨리 수렴하고 장문에서 나은지 설명하지 못했다고 씁니다. RoPE ⑤의 "원문 한계 서술 미확인"을 정정합니다.
- DeepSeek-V4 PDF 전문에는 "ablat"이라는 단어가 없고 MLA도 언급하지 않습니다. V4는 V3 대비 attention을 CSA/HCA(shared-KV MQA)로 바꿨다고 씁니다. 그래서 MLA → V4 화살표는 "다른 출발점" 점선으로 둡니다. q·KV RMSNorm은 "may improve training stability"라고 완곡하게만 씁니다.
- Llama 4의 "chunked 8192, RoPE 3 : NoPE 1, NoPE 층에만 온도 조정"은 HF 블로그 "Welcome Llama 4 Maverick & Scout"에 그대로 있습니다. 출처를 HF 블로그로 밝혀 화면에 남겼습니다. 같은 블로그는 Scout가 RoPE 층에서 RoPE 뒤에 학습 파라미터 없는 q·k RMSNorm을 쓴다고 적어, 2026 채택 표의 Llama 4 logit 안정화 칸("—")을 "Scout: RoPE 층 q·k RMSNorm"으로 고쳤습니다.
- Gemma 3 §2는 "we replace the soft-capping of Gemma 2 with QK-norm"이라 쓰고 Dehghani et al. 2023(ViT-22B) 등을 인용합니다. 장 29(현재 38)와 채택 표의 문구는 맞습니다.
- Entropy Collapse §2는 온도 개입 실험(Fig. 2)으로 인과를 탐색하지만, §5에서는 인과 관계가 불분명하다고 씁니다. 식 라벨을 "함께 관찰(인과는 미확립)"으로 바꿨습니다.
- Shaw Table 1에는 EN-FR base(38.2 → 38.7)도 있습니다. 화면에는 6개 안팎 원칙에 따라 세 쌍만 둡니다.
- Henry의 IWSLT16 19.4 → 24.33은 heatmap 비교에 곁들인 수치이고 저자도 "not systematic"이라고 씁니다. QK-Norm 근거 칸에 그 단서를 붙였습니다.

화면에 남은 "미확인"은 NTK-aware 원 게시글의 근거와 Kimi Linear의 원문 한계 문장, 두 곳입니다.
