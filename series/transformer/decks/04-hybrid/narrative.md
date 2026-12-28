# Hybrid Architecture deck 논문 서사 진단 (2026-12-22)

이 파일은 deck을 고치기 전에 사용자가 확인할 진단표와 서사 표입니다. 기준은 `../PRINCIPLES.md`의 "## 논문 서사" 절이고, 다섯 박자는 ①문제 ②핵심 통찰 ③방법 ④근거 ⑤남은 한계입니다. 사용자가 B안을 승인해 2026-12-22 deck을 39장으로 고쳤고, 반영 결과는 6절에 있습니다. 1~5절의 장 번호는 고치기 전 26장 기준입니다.

결론부터 적습니다.

- 핵심 논문 18편(Qwen3.5 → 3.8은 deck 노드대로 한 행) 가운데 화면만 읽고 ①②④를 모두 답할 수 있는 논문은 없습니다. ①이 화면에 온전히 있는 논문은 0편이고 부분이 3편입니다. ④가 조건과 함께 있는 논문은 Gated Attention·Kimi Linear·Meta Hybrid 3편입니다. ⑤는 Kimi Linear의 해설 한 줄이 전부입니다. deck은 묶음마다 유도 장 한 장과 수치 장 한 장으로 "무엇을 바꿨나"를 보이고, 세대 사이의 이유는 보이지 않습니다.
- 계보도 화살표 12개 중 연결 rubric을 통과하는 화살표는 0개입니다. 그 가운데 셋(MiniMax-01 → Qwen3-Next, Qwen3-Next → Kimi Linear, Jamba → MiniMax-01)은 원문에서 관계를 찾지 못했고, Gemma 2 → Rope to NoPE는 원문이 SWA 선행 사례 셋 중 하나로만 인용합니다.
- 세대 묶음에서 앞 세대의 막힌 지점을 원문이 밝힌 곳은 Gemma 2 → 3(128K KV 폭증), MiniMax-01 → M2(큰 규모 multi-hop 결손), Kimi Linear → K3(감쇠 하한 없음, 커널 쪽)입니다. Nemotron-H → 3과 Qwen3-Next → 3.5 → 3.8은 원문이 이유를 쓰지 않았고, Qwen3.5 계열 → Flash-Next는 블로그에만 이유가 있습니다.
- 통념 장 1순위는 MiniMax-M2입니다. 다만 원문은 일반 통념을 명시하지 않고, MiniMax-01 자신의 판단("표준 벤치마크에서 full과 같아 보였다")을 뒤집습니다. 통제 비교 대상도 linear hybrid가 아니라 연속 사전학습한 hybrid SWA입니다.
- 장 구성은 26장에서 39장으로 늘리는 B안을 추천합니다(4절). 최소안 A는 27장입니다.

## 0. 표기와 근거 약어

장 번호는 `deck.src.js`의 장 순서(26장)이고 `render/`의 png 26장과 같습니다.

| 장 | 내용 | 장 | 내용 |
|---|---|---|---|
| 1 | 표지 | 14·15 | Gated Attention 유도 · 근거 |
| 2 | 결론 | 16·17 | Qwen 계열 유도 · KV 표 |
| 3 | 동기 ①: Zoology | 18·19 | Kimi 계열 유도 · 근거 |
| 4 | 동기 ②: 메모리 | 20 | 비율(Systematic Analysis) |
| 5 | 계보도 | 21 | 위치(Meta Hybrid · Layer Ordering) |
| 6 | 통일 표기 | 22 | 요약표 |
| 7 | Gemma 2 → 3 | 23 | 방법별 비용 |
| 8·9 | Rope to NoPE 유도 · 근거 | 24 | 2026 채택 |
| 10·11 | Jamba → Nemotron 유도 · 근거 | 25 | 한계와 다음 계보 |
| 12·13 | MiniMax-01 → M2 유도 · M2 | 26 | 마무리 |

상태 값은 예시 문서(`../03-linear-attention-ssm/narrative.md`)와 같은 네 값입니다.

- 있음: 그 논문의 장 화면 본문(그림·카드·각주 포함)에 그 박자가 rubric 조건대로 있습니다.
- 부분: 화면에 있으나 조건이 빠졌습니다. ①은 결과나 대비로만 보이고 막힌 지점으로 쓰지 않은 경우, ④는 조건이 없거나 틀렸거나 deck 계산값이거나 원문의 통제 비교를 쓰지 않은 경우입니다.
- 해설에만: cue(해설)에만 있습니다.
- 없음: 화면과 해설 어디에도 없습니다.

근거 약어(vault 루트 `<vault>/` 기준). vault 노트가 없는 논문은 원문만 읽었습니다.

| 약어 | 원문 | vault 노트 |
|---|---|---|
| [ZOO] | arXiv:2312.04927 v1 | 없음 |
| [GM2] | arXiv:2408.00118 | `Models/Google/Gemma-2.md` |
| [GM3] | arXiv:2503.19786 | `Models/Google/Gemma-3.md` |
| [RN] | arXiv:2501.18795 | 없음 |
| [JB] | arXiv:2403.19887 v2 | `Architectures/Hybrid-Blocks/Jamba-A-Hybrid-Transformer-Mamba-Language-Model.md` |
| [NH] | arXiv:2504.03624 | `Models/Nemotron/Nemotron-H.md` |
| [N3WP] [N3N] [N3S] [N3U] | Nemotron 3 white paper arXiv:2512.20856, Nano 2512.20848, Super 2604.12374, Ultra 2606.15007 | `Models/Nemotron/Nemotron-3.md`, `Nemotron-3-Nano.md`, `Nemotron-3-Super.md`, `Nemotron-3-Ultra-...md` |
| [MM1] | arXiv:2501.08313 v1 | 없음(후속 `Models/MiniMax/MiniMax-M1.md`) |
| [MM2] | arXiv:2605.26494 v2 | `Models/MiniMax/The-MiniMax-M2-Series-Mini-Activations-Unleashing-Max-Real-World-Intelligence.md` |
| [GA] | arXiv:2505.06708 v1 | `Architectures/Attention/Subquadratic-Linear/Gated-Attention-for-Large-Language-Models-Non-linearity-Sparsity-and-Attention-Sink-Free.md` |
| [QN] | Qwen3-Next 블로그(Alibaba Cloud 게재본 https://www.alibabacloud.com/blog/602580 ), HF card Qwen/Qwen3-Next-80B-A3B-Instruct | 없음 |
| [Q35] [Q38] | HF card Qwen/Qwen3.5-397B-A17B, Qwen/Qwen3.8-2.4T-A95B | 없음 |
| [QF] | arXiv:2608.30320, HF card Qwen/Qwen3.8-Flash-Next, Alibaba Cloud 블로그 603501 | 없음 |
| [KL] | arXiv:2510.26692, HF config Kimi-Linear-48B-A3B-Instruct | `Architectures/Attention/Subquadratic-Linear/Kimi-Linear-An-Expressive-Efficient-Attention-Architecture.md` |
| [K3] | arXiv:2607.24653 v2 | `Models/Moonshot/Kimi-K3-Open-Frontier-Intelligence.md` |
| [SA] | arXiv:2507.06457 v2 | `Analysis/Attention-Mechanisms/A-Systematic-Analysis-of-Hybrid-Linear-Attention.md` |
| [MH] | arXiv:2510.04800 | 없음 |
| [LO] | arXiv:2610.18104 v1 | 없음 |

qwen.ai의 Qwen3-Next 원 블로그는 JS 렌더링이라 본문을 받지 못했고, 같은 글의 Alibaba Cloud 게재본을 읽었습니다. Kimi K3는 arXiv HTML을 읽었고 GitHub 공식 PDF는 열지 않았습니다.

## 1. 진단표

"들어오는 화살표"는 계보도(장 5)에서 이 논문으로 들어오는 화살표의 연결 rubric 판정입니다. PASS는 뒤 논문의 ①이 화면에서 앞 논문의 ⑤를 이어받거나, ①의 출처(통념·다른 갈래·외부 사건)를 화면에 밝힌 경우입니다.

| 논문 | 장 | ① | ② | ④ | ⑤ | 현재 화면 문구 요약 | 들어오는 화살표 판정 |
|---|---|---|---|---|---|---|---|
| Zoology (2023) | 3 (계보도 머리 띠) | 부분 | 있음 | 부분 | 없음 | ①: 제목 "gated convolution의 perplexity 격차는"이 격차를 보이나, 선행 연구가 "attention과 품질이 같고 합성 AR도 푼다"고 했다는 출발점이 없음. ②: 제목 "82%가 연상 회상에서", Claim 1 비교 두 줄. ④: 82%에 "평균" 조건이 없고, 각주 "70M~1.4B 17개"는 82% 분석의 모델군(70M~360M, 10B 토큰)과 다름. "97.4%"는 abstract에만 있는 수치. Table 2(attention 3층 hybrid가 attention-only보다 ppl 0.85 낮음) 미사용. ⑤: Zoology 자신의 한계 없음. 장 4 cue "상태 층만 두면 회상을 잃어"가 hybrid로 넘김 | (출발점) |
| Gemma 2 (2024) | 7 | 없음 | 없음 | 없음 | 없음 | 장 7 스택에 "1:1, W 4096"만. 원문도 ①②를 쓰지 않음(3절 서사 표). 128K KV 막대는 Gemma 2 문맥(8192)을 넘는 가상 비교 | (출발점) |
| Gemma 3 (2025) | 7 | 없음 | 없음 | 부분 | 없음 | 제목 "local 비율을 5:1로 올려 128K KV를 전 층 global의 17%로"는 방법과 deck 계산값. 원문 ① "KV cache memory explosion"과 ② "비율·window를 바꿔도 perplexity가 거의 그대로"는 없음(cue가 Sparse deck으로 넘김). 원문 Fig. 3~5 미사용 | GM2 → GM3: FAIL(Gemma 2의 ⑤ "1:1·W 4096은 128K에서 KV 폭증"이 화면에 없음) |
| Rope to NoPE (2025) | 8·9 | 없음 | 있음 | 부분 | 없음 | ①: 장 8 head "global 층의 RoPE를 빼면?"은 질문이고 RoPE·NoPE·QK-Norm 각각의 긴 문맥 한계가 없음. ②: 장 8 underbrace "RoPE 층: 최근 토큰 쪽 / NoPE 층: 내용 유사도로 검색"(원문 §3과 일치). ④: 장 9 RULER 57.1 → 74.8, needles 7.40 / 8.04 / 9.56. 다만 장 8의 W 8192·θ 10⁴와 needles는 관찰 실험(8B, 750B 토큰) 모델이고 RULER·MMLU는 최종 모델(W 4096, 5T 토큰)이라 두 모델이 섞임. "8B" 각주가 RULER에도 붙음 | GM2 → RN: FAIL(원문은 Gemma 2를 SWA 선행 사례 셋 중 하나로만 인용. 화면에 출처 없음) |
| Jamba (2024) | 10·11 | 부분 | 없음 | 부분 | 없음 | ①: 장 11 KV 막대 Llama-2 128GB · Mixtral 32GB가 Transformer KV 크기를 보이나 결과로 제시. 장 10 head "층 대부분을 Mamba로 바꾸면?"은 질문. ②: "attention 1/8만으로 ICL이 유지된다"는 없음. ④: KV 4GB headline만. Table 4(1:3 = 1:7), Table 6(IMDB pure Mamba 48.8 → hybrid 90.9) 통제 비교 미사용 | (출발점, Zoology 띠 아래) |
| Nemotron-H (2025) | 10·11 | 없음 | 없음 | 부분 | 없음 | 장 10 유도 한 줄("4 of 52, NoPE")과 장 11 처리량 "Llama-3.1-8B 대비 3배"(입력 65K·출력 1K, 프레임워크가 다른 조건 누락). Nemotron-T-8B(같은 데이터) 통제 비교 미사용 | J → NH: FAIL(NH ①이 화면에 없음. 원문은 Jamba의 한계가 아니라 Transformer 추론 비용에서 출발) |
| Nemotron 3 (2025~2026) | 10·11 | 없음 | 없음 | 부분 | 없음 | 장 10 "8 of 88, LatentMoE, NVFP4"와 장 11 "GPT-OSS 대비 2.2배, Qwen3.5 대비 7.5배". 처리량은 LatentMoE·MTP·정밀도가 함께 바뀐 결과인데 제목이 "attention 층을 1/8로 줄이자"로 묶음. Nemotron-H의 무엇이 막혀 바꿨는지 없음 | NH → N3: FAIL |
| MiniMax-01 (2025) | 12 | 없음 | 없음 | 없음 | 없음 | 장 12 head "Jamba의 Mamba 자리에 linear attention을 넣으면?"과 구성 식만. 원문 ①(softmax 제곱 비용, Lightning 단독의 retrieval 약점), ④(scaling law, hybrid-window 대비 NIAH)는 없음 | J → MM1: FAIL(원문 출발점은 softmax 비용과 Lightning 자신의 약점이고 Jamba를 문제로 지목하는 문장은 찾지 못함) |
| MiniMax-M2 (2026) | 12·13 | 부분 | 부분 | 부분 | 없음 | ①: 장 13 카드(평가·인프라·hybrid SWA 실험)가 이유를 보이나, 원문 출발점인 "01 개발 중 큰 규모에서 multi-hop 결손"이 없고 "linear·sparse 인프라" 이유가 SWA 실험과 한 제목에 섞임. ②: 제목 "인프라가 덜 자라 full을 골랐습니다". 원문 ② "생산 환경에서 full 품질을 안정적으로 맞추는 변형을 찾지 못함"은 없음. ④: RULER 128K CWE 90.0 → 72.0(수치 일치), "연속 사전학습"과 "비교한 SWA 구성 미공개" 조건 누락 | MM1 → MM2: FAIL(MM1 ⑤가 화면에 없고, cue "linear hybrid는 따로 재지 않았습니다"가 오히려 01과의 연결을 끊음) |
| Gated Attention (2025) | 14·15 | 없음 | 부분 | 있음 | 없음 | ①: sink 46.7%, M-Act 1053이 결과 쪽(장 15)에만 있고 문제로 쓰지 않음. 저랭크 W_V W_O 문제 없음. ②: 장 14 underbrace "query 의존·head별, 평균 0.116"(희소성만, 비선형성 없음). ④: baseline 대 게이트 PPL 6.026 → 5.761, MMLU 58.79 → 60.82(15A2B, 400B, Table 1). RULER 행의 각주 조건이 틀림(5절) | (출발점) |
| Qwen3-Next (2025) | 16·17 | 없음 | 없음 | 부분 | 없음 | 장 16 head "MiniMax-01의 R · r · A를 바꾸면?"과 구성 식. 장 17 "262K KV 6.0 GiB"는 deck 계산값. 블로그의 "GDN > SWA·Mamba-2", "3:1 > 단일 구조"는 통제 비교가 공개되지 않았다는 표기가 없음 | GA → QN: FAIL(QN ① 없음). MM1 → QN: FAIL(원문 관계 없음) |
| Qwen3.5 → 3.8 (2026) | 16·17 | 없음 | 없음 | 부분 | 없음 | 장 16 "60 = 15×4 → 92 = 23×4", 장 17 KV 7.5 / 23.0 GiB(deck 계산값, 수치 일치). 원문(HF card)도 앞 세대에서 바꾼 이유를 쓰지 않음 | QN → Q35: FAIL |
| Qwen3.8-Flash-Next (2026) | 16·17 | 없음 | 없음 | 없음 | 없음 | 장 16 "A = QSA(연속 사전학습 중 교체)"와 장 17 KV 6.0 GiB. 왜 global 층을 sparse로 바꿨는지, full 대 QSA 비교(Table 2·3)가 없음 | Q35 → QF: FAIL |
| Kimi Linear (2025) | 18·19 | 없음 | 해설에만 | 있음 | 해설에만 | ①: 장 18 head "Qwen3-Next의 R과 A를 바꾸고"는 원문에 없는 출발점. ②: cue "KDA의 감쇠가 위치 신호를 맡으므로". ④: 장 19 Table 1 비율(3:1 5.65), Table 5 NoPE 84.3 대 RoPE 78.8, 조건 각주 있음(활성 653M·38.8B 토큰·48B-A3B는 빠짐). ⑤: cue "48B에서는 비율을 다시 재지 않았습니다" | QN → KL: FAIL(원문은 Qwen3-Next를 참고문헌에만 둠) |
| Kimi K3 (2026) | 18 (채택 24, 한계 25) | 없음 | 없음 | 없음 | 없음 | 장 18 "93 = 23×4 + 1, Gated MLA(NoPE)". 비용 카드 "1M에서 KV 최대 75% ↓"는 Kimi Linear의 수치. Kimi Linear의 무엇이 막혀 바꿨는지 없음 | KL → K3: FAIL |
| Systematic Analysis (2025) | 20 | 없음 | 해설에만 | 부분 | 없음 | ②: cue "비율을 가르는 지표는 recall". ④: Table 7 recall 0.256 ~ 0.397, full ≈ 0.42. 모델 규모가 원문 표에 없다는 점, GLA는 어느 비율에서도 닿지 않는다는 조건이 없음. cue의 0.472~0.480은 Table 6 값 | (계보도 화살표 없음) |
| Meta Hybrid (2025) | 21 | 없음 | 없음 | 있음 | 없음 | ④: Table 17(1B, 1:12, 60B 토큰) DCLM NLL 위치별 값, 수치 일치. 제목 "중간 배치가 가장 좋았습니다"는 조건이 필요(5절) | (계보도 화살표 없음) |
| Layer Ordering (2026) | 21 | 없음 | 있음 | 부분 | 없음 | ②: 카드 머리 "최적 순서는 과제마다 다름". ④: "정확도 1.0, 차선 0.5 미만"에 2층·메모리 512 조건이 없고, "Transformer 층이 가장 큰 몫"이 선형 probe 결과라는 표시가 없음 | (계보도 화살표 없음) |

집계는 다음과 같습니다(18편).

| 박자 | 있음 | 부분 | 해설에만 | 없음 |
|---|---|---|---|---|
| ① | 0 | 3 | 0 | 15 |
| ② | 3 | 2 | 2 | 11 |
| ④ | 3 | 11 | 0 | 4 |
| ⑤ | 0 | 0 | 1 | 17 |

화살표는 12개(GM2 → GM3, GM2 → RN, J → NH, NH → N3, J → MM1, MM1 → MM2, MM1 → QN, GA → QN, QN → Q35, Q35 → QF, QN → KL, KL → K3) 중 PASS 0개입니다. 화살표 라벨은 하나도 없고, 노드 부제가 방법(비율·구성)만 적습니다. Zoology 띠는 화살표가 아니라 판정에서 뺐습니다. 비율·위치 연구 세 노드는 화살표 없이 놓여 있어, 연구끼리(SA·MH → LO)와 연구가 지목한 모델(Jamba 1:7, 고정 배치)의 관계가 보이지 않습니다.

세대 묶음별로 "앞 세대의 무엇이 막혀 바꿨나"가 화면에 있는지 정리합니다.

| 묶음 | 화면 | 원문 |
|---|---|---|
| Gemma 2 → 3 | 없음 | 있음: "A challenge with long context is the memory explosion of the KV cache"([GM3] §1, §5.2가 Gemma 2의 1:1·sw 4096을 기준으로 명시) |
| Nemotron-H → Nemotron 3 | 없음 | 없음: Nano §2.1은 "FFN을 sparse MoE로 바꿔 더 적은 활성 파라미터로 더 높은 정확도"라는 개선 동기만 씁니다. LatentMoE가 지목한 문제는 Nemotron-H가 아니라 표준 MoE의 대역폭·all-to-all입니다. attention anchor 수·위치를 바꾼 근거 문장은 없습니다 |
| MiniMax-01 → M2 | 부분(이유 카드는 있으나 01과 연결되지 않음) | 있음: "at a larger scale, clear deficits emerged in complex multi-hop reasoning", 대리 지표 상관이 깨짐([MM2] §2.2.2) |
| Qwen3-Next → 3.5 → 3.8 | 없음 | 없음: Qwen3.5 card는 Qwen3-Next를 언급하지 않고, Qwen3.8 card는 "Built on the architectural foundation of Qwen3.5"뿐입니다 |
| Qwen3.5 계열 → Flash-Next | 없음 | 블로그에만: global attention 층의 "KV Cache memory-access costs increase substantially"(블로그 603501). 논문은 full·SWA·DSA indexer의 일반론에서 출발합니다([QF] §1, §2.1) |
| Kimi Linear → K3 | 없음 | 부분: 구성은 "follows the hybrid design of Kimi Linear"이고, 지목한 문제는 하한 없는 감쇠의 BF16 overflow와 diagonal tile 병목(커널)입니다([K3] §2.1.1). K2(전 층 MLA)에서 hybrid로 바꾼 이유와 2.8T에서 비율을 다시 쟀는지는 없습니다 |

## 2. 서사 표

칸마다 원문 근거 위치를 적습니다. ④는 통제 비교를 먼저 적고, 없으면 "통제 비교 없음"과 headline을 적습니다. "미확인"은 원문에서 확인하지 못한 항목입니다.

### Zoology (Arora 2023, arXiv:2312.04927)

| 박자 | 내용 | 근거 |
|---|---|---|
| ① | 선행 연구(H3·Hyena·RWKV·RetNet)는 gated convolution이 attention과 언어 모델링 품질이 같고 합성 AR 과제도 "perfectly solve"한다고 보고했습니다. 그런데 Pile에서 gated convolution은 attention보다 perplexity가 최대 2.1 높고, 기존 합성 AR 과제는 실제 언어의 회상을 대표하지 못합니다 | Abstract, §1, §3.2 |
| ② | 격차의 대부분(gated convolution 평균 82%, 모델별 40.1~100%)이 문맥에 앞서 나온 bigram을 다시 맞히는 회상(AR Hit)에서 나옵니다. 2층 gated convolution이 여러 키를 회상하려면 모델 차원이 문맥 길이에 비례해야 하지만 attention은 차원이 거의 일정해도 됩니다 | §3.1 Table 1, §4.3 Claim 1, Prop. 4.3, Thm. 4.4 |
| ③ | MQAR 합성 과제로 측정하고, BaseConv에 입력 의존 sparse attention(programmatic 또는 learned top-k, k = 256)이나 full attention 3층을 섞습니다 | §5, Table 2 |
| ④ | 통제 비교: 360M BaseConv에 programmatic selection을 붙이면 AR 구간 격차의 85%를, learned selection은 72%를 메웁니다. full attention 3층(354M에서 층의 약 6.3%)을 섞은 hybrid는 attention-only보다 perplexity가 0.85 낮고 FLOP는 18% 적습니다. 주 모델군은 70M~360M·Pile 10B 토큰이고 1.4B attention·Hyena는 50B 토큰으로 따로 학습했습니다. 화면의 "97.4%"는 abstract에만 있고 본문 조건은 미확인입니다 | §5 Table 2, §3.1 |
| ⑤ | 입력 의존 필터는 "cannot easily be made to satisfy causality"이고, AR Hit는 정확히 일치하는 bigram만 셉니다. 주 실험은 360M 이하입니다. 후속 Based(arXiv:2402.18668)가 이를 state 크기와 회상 사이의 tradeoff로 일반화했습니다 | §4.3, §1, App. C.1, arXiv:2402.18668 §1·§3 |

### Gemma 2 (Google DeepMind 2024, arXiv:2408.00118)

| 박자 | 내용 | 근거 |
|---|---|---|
| ① | 원문에 없습니다. Gemma 1과의 차이를 "deeper networks"와 "several known modifications"로만 씁니다 | §1, §2 |
| ② | 원문에 없습니다. local/global 교대는 Beltagy(local)·Luong(global)을 인용만 합니다 | §2 |
| ③ | local SWA 4096과 global(span 8192)을 1:1로 교대, GQA, logit soft-capping. 문맥 8192 | §2, Table 1 |
| ④ | 통제 비교 없음(교대 자체의 ablation 없음). 추론 때 window만 줄인 9B 실험에서 validation perplexity는 4096 1.63, 2048 1.63, 1024 1.64입니다 | §6, Table 10 |
| ⑤ | 원문은 긴 문맥을 다루지 않습니다. Gemma 3가 "1:1 is used in Gemma 2"를 기준으로 128K에서 KV가 폭증한다는 이유로 비율을 바꿉니다 | [GM3] §1, §5.2 |

### Gemma 3 (Google DeepMind 2025, arXiv:2503.19786)

| 박자 | 내용 | 근거 |
|---|---|---|
| ① | "A challenge with long context is the memory explosion of the KV cache during inference." 128K로 늘리면 Gemma 2의 1:1·sw 4096 구성은 KV가 폭증합니다 | Abstract, §1, §5.2 |
| ② | global 층만 전체 문맥을 보고 local 층의 span을 짧게 하면 KV가 줄고, local 비율과 window를 키워도 perplexity가 거의 바뀌지 않으므로 이 선택이 성립합니다 | §1, §5.2 |
| ③ | local:global 5:1, 첫 층 local, window 1024, RoPE base local 10k · global 1M, 4B 이상 128K | §2, §5.3 |
| ④ | 통제 비교: 비율은 "The impact is minimal, even with 7-to-1 local to global"(text-only 모델, 크기는 원문 본문에서 미확인). window는 2B 모델 2개에서 "can be reduced significantly without impacting perplexity". 메모리는 2B·32K prefill에서 global-only의 KV overhead가 모델 메모리의 60%, local 비율을 높이고 sw 1024로 두면 15% 미만입니다 | §5.2, Fig. 3~5 |
| ⑤ | "Our models generalize to 128K, but rapidly degrade as we continue to scale." RULER는 32K → 128K에서 12B PT 90.6 → 80.7, 27B PT 85.9 → 72.9로 떨어집니다 | §5.3, Table 15 |

### Rope to NoPE and Back Again (Cohere 2025, arXiv:2501.18795)

| 박자 | 내용 | 근거 |
|---|---|---|
| ① | RoPE 기반 방법은 문맥을 늘리면 성능이 떨어지고, NoPE는 perplexity와 표준 벤치마크에서 뒤집니다. "widely used"인 QK-Norm은 attention sink가 약하고 entropy가 높아(128K에서 14.14, RoPE 7.62) 긴 문맥 능력을 해칩니다. 65K needles는 RoPE 9.82, NoPE 9.03, QK-Norm 7.93입니다 | Abstract, §1, §2.2, Table 2, App. B Table 9 |
| ② | "RoPE layers focus on local information aggregation and NoPE layers specialize in long-range retrieval." 그래서 RoPE 층은 window로 묶고 NoPE 층만 전체 문맥을 봅니다 | §2.2.3, §3 |
| ③ | RoPE-SWA 3층 뒤 NoPE full 1층 반복, 최종 window 4096, Command R+ 아키텍처. full:SWA 1:1 · 1:3 · 1:7 중 1:3 | §3 |
| ④ | 통제 비교(8B, 750B 토큰, 128K needles): RoPE 7.40, RoPE/NoPE 교대(RNoPE-10k) 8.04, RoPE 층에 SWA(W 8192) 9.56. RoPE 층 θ를 키우면 오히려 나빠집니다(100k 7.46, 2M 7.02, 4M 6.20). 최종 모델(5T 토큰, 크기 미명시)의 RULER retrieval은 θ를 키운 full-RoPE baseline 89.1 / 83.0 / 57.1 대 92.0 / 90.0 / 74.8(64K / 128K / 256K)입니다 | Table 3(§2.1), Table 6, §4 |
| ⑤ | hybrid가 full attention을 앞서는 이유는 "remain largely unexplored"이고, NIAH 계열은 기본 긴 문맥 능력만 봅니다. 비율을 더 높이는 방안은 열린 과제입니다 | §6, §2.2.1, §5.3 |

### Jamba (AI21 2024, arXiv:2403.19887)

| 박자 | 내용 | 근거 |
|---|---|---|
| ① | Transformer는 긴 문맥에서 "the key-value (KV) cache size becomes a limiting factor"이고 생성 토큰마다 전체 문맥을 계산해 처리량이 낮습니다. Mamba는 "still lag behind the performance of comparably sized Transformer"입니다. 앞선 hybrid(H3, StripedHyena, Mamba 논문의 interleave)는 작은 규모이거나 순수 모델보다 약간 나은 정도였습니다 | §1 |
| ② | attention이 8층 중 1층만 있어도 in-context learning(induction 형태의 복사)이 생기고, 나머지를 Mamba로 두면 KV와 처리량 비용이 줄어듭니다 | §6.2 |
| ③ | block 8층(attention 1 : Mamba 7), MoE 2층마다(16 expert, top-2), block 4개 = 32층, 명시적 위치 인코딩 없음 | §2, §3.1 |
| ④ | 통제 비교(1.3B, 250B 토큰): OLLM은 Attn 36.4, Mamba 36.1, 1:3 37.2, 1:7 37.2로 1:3과 1:7이 같아 효율이 높은 1:7을 골랐습니다. ICL에서 IMDB는 Attn 84.1, Mamba 48.8, hybrid 90.9이고, pure Mamba는 "Positive/Negative" 형식을 따르지 못했습니다. headline: 256K KV는 Jamba 4GB, Mixtral 32GB, Llama-2 6.7B 128GB | Table 4, 6, §6.2, Table 1 |
| ⑤ | 큰 규모에서 ICL이 어떻게 생기는지는 future work이고, ablation은 7B·250B 토큰까지입니다. 후속 논문이 Jamba의 한계로 인용한 문장은 찾지 못했습니다(미확인) | §6.2, §1 |

### Nemotron-H (NVIDIA 2025, arXiv:2504.03624)

| 박자 | 내용 | 근거 |
|---|---|---|
| ① | inference-time scaling 시대에 self-attention의 생성 토큰당 계산과 KV가 선형으로 늘어 "attention layers can fundamentally limit overall model intelligence"입니다. Jamba는 hybrid가 경쟁력 있다는 근거로만 인용합니다 | §1 |
| ② | attention을 약 8%만 남겨 고르게 흩으면 같은 정확도에서 추론 비용이 줄어듭니다. attention 수·위치는 ablation 없이 Waleffe et al. 2024를 따릅니다 | Abstract, §2.1 |
| ③ | 8B 52층(Mamba-2 24 / attention 4 / FFN 24), 56B 118층(54 / 10 / 54), attention 위치 11층 간격, 위치 인코딩 없음 | §2.1, Table 1, HF config |
| ④ | 통제 비교: 같은 데이터로 학습한 Nemotron-T-8B(32층 Transformer, RoPE)와 비교해 15개 과제 중 7개에서 앞서고 4개에서 1점 이내입니다(MMLU-Pro 44.0 대 41.4, MMLU 72.8 대 73.2). 원문은 "largest apples-to-apples comparison ... to date"라고 부릅니다. T의 학습 토큰 수는 미확인입니다. 처리량(입력 65,536 · 출력 1,024, H100, 최대 배치, 비교 모델은 vLLM)은 Llama-3.1-8B 대비 3배, Qwen-2.5-7B 대비 1.8배입니다 | §2.5 Table 5, §2.6 Fig. 7 |
| ⑤ | 원문에 한계 절이 없습니다. Nemotron 3 white paper는 dense hybrid인 Nemotron 2 Nano 12B의 1M RULER 23.43을 3 Nano의 54.19와 대비하지만 Nemotron-H 자체를 지목하지는 않습니다 | [N3WP] §2.5 Table 3 |

### Nemotron 3 (NVIDIA 2025~2026, Nano arXiv:2512.20848, Super 2604.12374, Ultra 2606.15007)

| 박자 | 내용 | 근거 |
|---|---|---|
| ① | Nemotron-H에서 막힌 지점을 쓰지 않습니다. FFN을 sparse MoE로 바꾼 이유는 "better accuracy at a fraction of the active parameter count"입니다. LatentMoE가 지목한 문제는 표준 MoE 일반입니다: "Existing MoE designs are largely motivated by high-level sparsity arguments", 저지연에서는 expert weight 대역폭, 처리량 중심에서는 all-to-all이 병목입니다 | [N3N] §2.1, [N3S] §2.1.1, [N3WP] §2.2 |
| ② | KV가 커지는 attention 대신 MoE를 Mamba-2와 짝짓고, LatentMoE는 hidden d를 ℓ로 줄여 아낀 비용을 expert 수와 top-K에 다시 씁니다 | [N3WP] §2.1~2.2 |
| ③ | Super 88층(Mamba-2 40 · LatentMoE 40 · attention 8, GQA 32Q/2KV), ℓ = 1024, expert 512 · top-22, MTP 2개, 위치 인코딩 없음, NVFP4 사전학습(일부 층 BF16·MXFP8) | [N3S] Table 1, §2.1.3, Table 3 |
| ④ | 통제 비교(LatentMoE 대 표준 MoE, 활성 약 8B · 전체 약 73B, 1T 토큰): MMLU-Pro 48.30 → 52.87, Code 51.95 → 55.14. 비교 기반이 hybrid인지는 미확인입니다. NVFP4는 BF16 대비 상대 loss gap 1% 미만입니다. attention 수·위치는 통제 비교 없음. headline: B200, 입력 8K · 출력 64K에서 GPT-OSS-120B 대비 최대 2.2배, Qwen3.5-122B 대비 최대 7.5배(모델마다 정밀도가 다름) | [N3WP] Table 1, Fig. 4~5, [N3S] §1 Fig. 1 |
| ⑤ | NVFP4에서 expert 층 zero gradient가 전체 파라미터의 7%까지 늘고, Ultra는 사전학습 중 발산을 두 번 겪었으며 prefill 비중이 큰 부하에서 Qwen3.5-397B보다 처리량이 낮습니다 | [N3S] §2.2, [N3U] §2.7, §5.1 |

### MiniMax-01 (MiniMax 2025, arXiv:2501.08313)

| 박자 | 내용 | 근거 |
|---|---|---|
| ① | softmax는 연산이 길이의 제곱으로 늘어 "computational demands to grow much faster than hardware capabilities can match"이고, Lightning 단독은 "demonstrates limited retrieval capabilities", "rendering it unsuitable for LLMs"입니다 | §1, §2.2.2 |
| ② | Lightning은 언어 모델링 능력이 softmax와 비슷하고 retrieval만 약하므로, 8층마다 softmax 한 층으로 retrieval을 메웁니다 | §2.2.2, §2.2.4 |
| ③ | Lightning 7블록 뒤 softmax 1블록, 80층, softmax 층 GQA · RoPE는 head 차원 절반, MoE 32 expert top-2, 456B(활성 45.9B), 학습 1M, 4M은 vanilla NIAH 외삽 | §2, §4.2 |
| ④ | 통제 비교: hybrid-window(SWA 256~1024, 같은 속도 조건) 대비 NIAH가 1B에서 25.7~53.9 대 95.7, 3B에서 40.9~57.9 대 98.0입니다. 1B에서 섞는 linear 종류만 바꾸면 NIAH가 cosformer2 43.6, HGRN2 91.8, Lightning 95.7입니다. scaling law(70M~7B, 최대 300B 토큰)에서 같은 예산이면 hybrid loss가 가장 낮습니다. 7:1 비율 비교는 "comparative experiments on small-scale models"라고만 쓰고 수치가 없습니다 | Table 4, Table 3, Table 2 · Fig. 6, §2.4 |
| ⑤ | "The model currently retains a 1/8 component with vanilla softmax attention." 긴 문맥 평가가 인공 과제에 치우쳤습니다. M2는 01 개발 중 "at a larger scale, clear deficits emerged in complex multi-hop reasoning"이었다고 인용합니다 | §7, [MM2] §2.2.2 |

### MiniMax-M2 (MiniMax 2026, arXiv:2605.26494)

| 박자 | 내용 | 근거 |
|---|---|---|
| ① | 01의 hybrid는 MMLU·BBH·MATH·LongBench에서 full과 같아 보였지만 큰 규모에서 multi-hop 추론 결손이 드러났고, 이를 잡으려 만든 대리 지표는 "may not hold at larger scales or on unseen task distributions"였습니다. 원문은 "The core challenge is reliably measuring quality loss"라고 씁니다. 별도로 "Linear and sparse attention infrastructure remains less mature"입니다(학습 중 memory-bound, 저정밀 저장 민감, prefix caching 없음, speculative decoding 통합 불명확) | §2.2.2 |
| ② | "we found no variant that reliably matches full attention quality in production settings." 품질 손실을 믿을 만하게 잴 수 없는 한, 생산 모델은 full attention을 택합니다 | §2.2.2 첫 문단 |
| ③ | 62층 전 층 full attention(GQA, query 48 · KV 8, RoPE), MoE 256 expert top-8, 229.9B-A9.8B, 192K, 29.2T 토큰 | §1, §2.1 |
| ④ | 통제 비교: M2 attention 층에서 연속 사전학습(수천억~수조 토큰, 여러 구성)으로 만든 hybrid SWA와 full을 비교했습니다. Table 2 열 하나의 SWA 구성은 공개하지 않았습니다. RULER 32K CWE 99.0 / 99.0, 128K CWE 90.0 / 72.0, 128K MQ 99.0 / 93.0, MMLU 85.5 / 85.6. SFT 뒤 32K 초과 과제에서 SWA가 "significantly worse"였고, 32K 안에서는 IFBench 23.1 → 27.2처럼 SWA가 높은 항목도 있습니다. linear hybrid의 결손은 01 개발 때 관찰만 서술하고 수치가 없습니다 | §2.2.2, Table 2, Table 3 |
| ⑤ | "As context lengths grow and GPU compute scaling slows, sub-quadratic attention will become increasingly relevant." 긴 문맥 데이터·평가·인프라에 투자하겠다고 씁니다. 후속 MiniMax-M3는 block-sparse(MSA)로 옮겼습니다(arXiv:2606.13392, 조사 파일 3절 32행, 이번에 원문 미대조) | §2.2.2 Outlook |

### Gated Attention (Qwen 2025, arXiv:2505.06708)

| 박자 | 내용 | 근거 |
|---|---|---|
| ① | gating은 널리 쓰이지만 효과가 다른 설계와 분리되지 않았습니다. W_V와 W_O는 하나의 저랭크 선형 사상으로 합쳐지고(GQA는 더 약함), baseline은 첫 토큰에 층 평균 46.7%(layer 21은 83%)의 attention을 주며 massive activation이 1053까지 커집니다 | §1, §4.1 Eq. 6, Fig. 2, Table 4 |
| ② | SDPA 출력에 sigmoid 게이트를 곱하면 W_V와 W_O 사이에 비선형성이 생겨 저랭크 사상의 표현력이 오르고, query 의존 · head별 희소 게이트가 무관한 문맥을 걸러 sink와 massive activation이 사라집니다 | §1, §4.1~4.3 |
| ③ | Y′ = Y ⊙ σ(XW_θ), X는 pre-norm 뒤 hidden, 위치 G1(SDPA 출력), head별 · 원소별 | §2.2 Eq. 5 |
| ④ | 통제 비교(15A2B MoE, 400B 토큰, 문맥 4096): 평균 PPL은 baseline 6.026, G1 SDPA 5.761, G2 v 5.820, G3 k 6.016, G4 q 5.981, G5 dense output 6.017입니다. 파라미터를 더 늘린 대조군(expert 4개 추가, +400M)은 5.964입니다. 비선형성 없이 SiLU만 넣으면 5.975입니다. 긴 문맥은 3.5T 토큰 모델을 32K로 연속 학습한 뒤 YaRN으로 늘린 조건에서 RULER 128K 31.65 → 58.82이고, 학습 길이 32K 안에서는 79.50 → 79.77입니다 | Table 1, Table 3, Table 4, Table 5(§4.4) |
| ⑤ | 비선형성이 attention 동역학에 주는 영향은 "remain under-explored"이고, sink가 길이 일반화에 미치는 영향의 이론 설명이 없습니다. 원문은 hybrid를 다루지 않습니다 | Limitations |

### Qwen3-Next (Qwen 2025, 블로그 · HF card Qwen3-Next-80B-A3B)

| 박자 | 내용 | 근거 |
|---|---|---|
| ① | 문맥 길이와 전체 파라미터가 함께 커져도 학습 · 추론 효율을 유지해야 합니다. linear attention은 빠르지만 recall이 약하고 표준 attention은 비싸며 추론이 느립니다. Qwen3에서는 일부 norm weight가 비정상적으로 커지는 안정성 문제가 있었습니다. 앞 hybrid(MiniMax-01 등)를 문제로 지목하지 않습니다 | [QN] 블로그 도입부, Hybrid Architecture 절, 안정성 절 |
| ② | GDN은 SWA나 Mamba-2보다 in-context learning이 강하고, GDN과 표준 attention을 3:1로 섞으면 단일 구조보다 낫다고 주장합니다 | [QN] Hybrid Architecture 절 |
| ③ | 48층 = 12 × (3 × (GDN → MoE) + 1 × (Gated Attention → MoE)), Gated Attention Q 16 / KV 2 · head_dim 256 · RoPE 25%, expert 512 중 10 + 1, 80B-A3B, 15T 토큰 | HF card |
| ④ | 통제 비교 없음. "GDN > SWA · Mamba-2"와 "3:1 > 단일 구조"는 "systematic experiments"라고만 쓰고 크기 · 토큰 · 수치가 없습니다(그림 수치는 미확인). headline: 학습 GPU hours는 Qwen3-32B의 9.3%, 처리량은 32K를 넘으면 prefill · decode 모두 10배 이상(하드웨어 · 배치 조건 미공개) | [QN] Training cost · Inference 절 |
| ⑤ | 블로그에 한계 문장이 없습니다. HF card는 정적 YaRN이 짧은 텍스트 성능에 영향을 줄 수 있다고만 씁니다 | HF card YaRN 절 |

### Qwen3.5 → Qwen3.8 (Qwen 2026, HF card Qwen3.5-397B-A17B · Qwen3.8-2.4T-A95B)

| 박자 | 내용 | 근거 |
|---|---|---|
| ① | 미확인. 두 card 모두 앞 세대에서 무엇이 막혀 바꿨는지 쓰지 않습니다. Qwen3.8 card는 "Built on the architectural foundation of Qwen3.5"뿐입니다 | [Q35], [Q38] |
| ② | 미확인. Qwen3.5 card의 "Gated Delta Networks combined with sparse Mixture-of-Experts deliver high-throughput inference"는 홍보 문장입니다 | [Q35] Highlights |
| ③ | Qwen3.5: 60층 = 15 × (3 GDN + 1 Gated Attn), KV head 2, 262K(1,010,000까지 확장), vision early fusion. Qwen3.8: 92층 = 23 × (3 + 1), KV head 4 | [Q35], [Q38] Model Overview |
| ④ | 통제 비교 없음. 학습 토큰도 공개하지 않았습니다 | [Q35], [Q38] |
| ⑤ | Flash-Next 논문이 Qwen3.5 구조의 학습 안정성(최적 LR 4배에서 10k step당 spike 183회)과 이전 레시피의 열세를 지적합니다. attention 구조의 한계는 아닙니다 | [QF] §3.2, §3.3 |

### Qwen3.8-Flash-Next (Qiu 2026, arXiv:2608.30320 "On the Design of Qwen3.8-Next Architecture")

| 박자 | 내용 | 근거 |
|---|---|---|
| ① | full attention은 token mixing 비용이 제곱으로, KV가 선형으로 늘고, SWA는 window 밖 정보가 깊이를 거쳐 간접으로만 전달되며, DSA는 "the overhead of its O(n²) indexer remains non-negligible"입니다. 블로그는 Qwen3.5 계열의 global attention 층에서 "KV Cache memory-access costs increase substantially"라고 씁니다 | §1, §2.1.1~2.1.2 Motivation, 블로그 603501 |
| ② | 4토큰 micro-block 단위로 압축한 indexer가 점수를 매기면 attention 계산과 indexer 비용(O(n²) → O(n²/r))이 함께 줄고, 층마다 독립이라 GDN hybrid에 맞습니다 | §1, §2.1.2 |
| ③ | 48층 = 12 × (3 GDN + 1 QSA), QSA 예산 2048토큰(512 block), indexer MQA dim 128, 125B-A6B + n-gram embedding 51B + MTP 4B. QSA는 CPT에서 dense distillation 약 2B 토큰 뒤 256K 문맥 약 200B 토큰으로 함께 학습 | HF card, §2.1.2 |
| ④ | 통제 비교(같은 Flash-Next에서 global 층만 full 대 QSA): 짧은 문맥 평균 75.9 → 76.8(8개 중 7개 같거나 높음), RULER 512K~1M 90.08 → 93.00, MRCR 1M 20.71 → 26.44. full 쪽이 같은 CPT 토큰을 받았는지는 원문에 없습니다. 1M에서 attention 모듈 prefill 7.6배, decode 4.9배(커널 측정). GDN hybrid 통제 비교(25B-A3B, 4K 400B + 32K 80B 토큰): 평균 full 49.87, SWA 3:1 51.15, GDN 3:1 53.81 | Table 1~3, Fig. 6 |
| ⑤ | QSA 구조 ablation은 35B-A3B에서만 했고, NoPE는 post-training 뒤 끝없이 생성하는 비율이 높았으며, 상위 설정 차이는 평가 잡음 안일 수 있습니다. 앞으로의 병목은 "evaluation throughput"입니다 | §2.1.2, §3.2, §5 |

### Kimi Linear (Moonshot 2025, arXiv:2510.26692)

| 박자 | 내용 | 근거 |
|---|---|---|
| ① | linear attention은 "has historically underperformed softmax attention in language modeling, even for short sequences, due to limited expressivity"이고, 앞선 hybrid는 "often operated at limited scale or lacked comprehensive evaluation"입니다. 특정 hybrid(Qwen3-Next 등)를 지목하지 않습니다 | §1 |
| ② | KDA의 누적 전이는 RoPE 회전 누적곱과 같은 꼴이라 KDA가 학습되는 위치 인코딩 역할을 하므로, MLA는 NoPE로 두고 RoPE base 조정 없이 문맥을 늘립니다. 3:1은 "the most effective balance between model performance and computational efficiency"입니다 | §5.2, §6.1 |
| ③ | KDA 3층 : MLA(NoPE) 1층 반복. 48B-A3B HF config는 27층 중 full_attn_layers [4, 8, …, 24, 27](KDA 20 : MLA 7). "마지막 층 global"은 config에만 있고 원문 문장은 없습니다 | §5.2, HF config |
| ④ | 통제 비교: 비율(16층, 활성 653M, 38.8B 토큰, 같은 FLOPs, 분포가 다른 valid 셋) valid PPL 0:1 5.77, 1:1 5.66, 3:1 5.65, 7:1 5.70, 15:1 5.82(3:1과 7:1의 train PPL은 9.23로 같음). 위치 인코딩(48B-A3B, 1.4T 토큰) RULER 128K NoPE 84.3, RoPE 78.8, MLA 81.3, GDN-H 80.5. 같은 recipe 비교에서 MMLU-Pro 51.0 대 MLA 47.2. 1M에서 KV 최대 75% 감소, decode 최대 6배 | Table 1, Table 2, Table 5, Abstract |
| ⑤ | 원문에 한계 절이 없습니다. linear와 sparse를 섞는 hybrid를 다음 과제로 듭니다. K3는 하한 없는 negative-Softplus 감쇠 때문에 "reciprocal rescaling can grow without bound and overflow in finite precision"이고 diagonal tile이 "the main intra-chunk bottleneck"이라고 인용합니다 | §7.1, [K3] §2.1.1 |

### Kimi K3 (Kimi Team 2026, arXiv:2607.24653)

| 박자 | 내용 | 근거 |
|---|---|---|
| ① | K2(전 층 MLA)의 문제는 쓰지 않고, 1M 문맥 agentic workload와 규모 확장을 동기로 듭니다. Kimi Linear에서 지목한 문제는 커널 쪽입니다: 하한 없는 감쇠의 BF16 overflow, diagonal tile 병목 | §1, §2.1.1 |
| ② | KDA가 "efficient long-sequence mixing"을, 주기적인 Gated MLA가 "preserving global interaction"을 맡고, "ensuring that the final layer always performs global attention"을 위해 끝에 MLA 1층을 더합니다. MLA gate는 "allows each token to modulate the channels read from global attention" | §1, §2.1, §2.1.2 |
| ③ | (KDA 3 : Gated MLA 1) × 23 + Gated MLA 1 = 93층(KDA 69 · MLA 24), 전 MLA NoPE, KDA 감쇠 하한 g_min = −5, 2.78T-A104.2B, 1M | §2.1, Eq. 5 · 7, Table 1 |
| ④ | 통제 비교 없음. K2 대비 attention만 바꾼 ablation이 없고 3:1도 다시 재지 않았습니다("follows the hybrid design of Kimi Linear"). headline: K2 대비 scaling efficiency 약 2.5배(held-out valid scaling-law fit, KDA · AttnRes · Stable LatentMoE · 데이터 · recipe의 합산 효과) | §2.1.2, §1, §3.2 |
| ⑤ | "The serial dependence of the KDA state is at odds with the GPU's preference for wide, uniform parallelism"이고, speculative decoding에서 상태가 "cannot be trivially rolled back"입니다. 이에 맞춰 KDA 상태를 MLA KV와 같은 paged block pool에 넣었습니다 | §5.1.1, §5.4.1~5.4.2 |

### A Systematic Analysis of Hybrid Linear Attention (Wang 2025, arXiv:2507.06457)

| 박자 | 내용 | 근거 |
|---|---|---|
| ① | 기존 hybrid(Jamba, Hymba, MiniMax-01, StripedHyena)는 full:linear 비율만 ablation했고 linear 층 종류는 "relatively arbitrary"하게 골랐으며, "a superior standalone linear model will inherently lead to a better-performing hybrid"라고 암묵적으로 가정했습니다. 비율도 단문 loss로 골라 recall을 놓쳤습니다 | §1 넷째 문단 |
| ② | hybrid 품질은 linear 층의 단독 성능으로 예측되지 않고, 비율이 주로 바꾸는 것은 LM 정확도가 아니라 recall입니다. selective gating, hierarchical recurrence, controlled forgetting이 hybrid recall을 좌우한다고 보지만 "necessarily observational"이라고 밝힙니다 | Abstract, §4.3, §4.4 |
| ③ | linear 층 N개마다 full 1층, 비율 24:1 · 12:1 · 6:1 · 3:1 · pure, linear 6종, 340M(20B 토큰)과 1.3B(100B 토큰) 72개, fineweb-edu, 평가 문맥 4096 | §3.4, App. D |
| ④ | 통제 비교(비율만 바꿈): RULER recall 4종 평균 pure 0.256, 24:1 0.338, 12:1 0.340, 6:1 0.390, 3:1 0.397, full ≈ 0.42(본문). Table 7의 모델 규모는 원문에 없습니다(1.3B로 추정되나 미확인). LM 정확도는 0.476~0.480으로 거의 같습니다(Table 6, 6종 · 두 규모 평균). GLA는 어느 비율에서도 Transformer recall에 닿지 않습니다. 340M 단독 1위는 GatedDeltaNet인데 hybrid 1위는 HGRN2 6:1입니다 | Table 6, Table 7, §4.1~4.3 |
| ⑤ | 1.3B 이하, 문맥 4096, block 단위 혼합만 다뤘고 10B 이상 · 128K · instruction tuning은 열린 문제입니다. 세 성질은 ablation이 없습니다 | Limitations |

### Hybrid Architectures for Language Models: Systematic Analysis and Design Insights (Meta 2025, arXiv:2510.04800)

| 박자 | 내용 | 근거 |
|---|---|---|
| ① | hybrid 전략의 체계적 비교가 없습니다. 비율은 Jamba · Kimi-Linear 등이 "a limited set of block ratios"만 봤고, 위치는 Jamba · Samba · Nemotron Nano 2가 "often places Transformer blocks in the middle layers"인데 근거 연구가 없었으며, 층간과 층내 hybrid를 같은 예산에서 비교한 연구도 없었습니다 | Abstract, §1, §3.1 |
| ② | 성질이 다른 두 primitive를 섞으면 품질이 오르고("combining complementary inductive biases"), attention을 맨 앞에 두면 균일한 attention이 Mamba의 local bias와 충돌한다는 가설을 세웁니다 | §4.1, §4.5, App. O |
| ③ | 층간: Transformer와 Mamba block을 순차로, 1:5로 attention을 중간에. 층내: 한 block 안에서 head를 반으로 나눠 병렬 처리 | Fig. 1(a), §3, §4.6 |
| ④ | 통제 비교(1B, 13층, 1:12, DCLM 60B 토큰): attention 1층 위치별 NLL {1} 2.771, {2} 2.754, {4} 2.742, {9} 2.740, {12} 2.746, 순수 Transformer(16층) 2.750, 순수 Mamba(13층) 2.758. 1:1 · 1:3 · 1:5의 Front 배치는 순수 모델과 같거나 낫습니다. 층내 대 층간(1B, 1:5, 60B): NLL 2.728 대 2.735, few-shot 54.7 대 53.3 | Table 17(App. N.2), Table 2 |
| ⑤ | 3B · 60B 토큰까지이고 기본 Transformer와 Mamba만 썼습니다(GDN · KDA · gated attention 미포함). Layer Ordering은 이 연구가 "explores only a narrow slice of the design space"라고 인용합니다 | §6, [LO] App. B.1 |

### The Effect of Layer Ordering in Hybrid Architectures (Cooper 2026, arXiv:2610.18104)

| 박자 | 내용 | 근거 |
|---|---|---|
| ① | 층 종류와 순서의 조합 공간이 커서 전부 실험할 수 없는데 이론이 없습니다. 프런티어 모델(Jamba · Nemotron-H · Nemotron 3 · Kimi Linear · Qwen3-Next)은 "attention placement is conventionally fixed and only the mixing ratio is tuned"이고, 배치를 통제 실험한 연구는 Meta 하나입니다 | §1, App. B.1 |
| ② | 가장 좋은 hybrid 구성은 과제에 따라 달라지고, 과제의 구조가 최적 순서를 정합니다 | Abstract, §1, §5 |
| ③ | Transformer 층을 일반화한 causal windowed function으로, SSM 층을 일반화한 SSM으로 추상화해 window · state · precision 예산 아래 순서별 표현력을 비교합니다 | §2, Theorem 1 |
| ④ | 이론: 어떤 층 구성이든 그 구성만 완벽히 풀고 다른 순서는 지수적으로 큰 state · precision이나 다항적으로 큰 window가 필요한 과제가 존재합니다(의도적으로 구성한 과제). 실험: segmented retrieval(2층, 메모리 proxy 512, 길이 150)에서 TS만 한 설정에서 1.0, 차선은 0.5 미만(Abstract 문장과 Fig. 2a를 PDF로 확인, 2026-12-22). 4층에서는 TS를 포함한 구성이 모두 1.000, TTTT 0.871. 연상 회상(8층) 1위는 TTSSSSSS이고, 첫 T 층에서 선형 probe의 decodability가 크게 오릅니다 | Theorem 1, §3.1 Fig. 2, Table 1, §4 Fig. 5 |
| ⑤ | 이론은 구성한 과제와 표현력이 큰 추상화에 기대고, 최적 구성이 실제 층 종류로 구현된다는 보장이 없으며, 자연어 설정은 과제로 남겼습니다 | §5 |

## 3. 통념 장 후보

| 순위 | 논문 | 통념 → 이 논문 | 원문 명시 | 단독 장 판단 |
|---|---|---|---|---|
| 1 | MiniMax-M2 | 통념: 표준 벤치마크와 대리 지표에서 full과 같으면 hybrid로 충분하다(MiniMax-01 자신의 판단 포함) → M2: 큰 규모 · multi-hop · 32K 초과에서 결손이 드러났고, 연속 사전학습한 hybrid SWA는 RULER 128K CWE 90.0 → 72.0 | 부분. 일반 통념 문장은 없습니다. 자기 반박은 명시: §2.2.2 "appeared to match full attention on standard benchmarks ... at a larger scale, clear deficits emerged", "Despite the theoretical appeal of efficient attention mechanisms, we found no variant that reliably matches full attention quality". 반박당한 쪽 문장도 있습니다: MiniMax-01 §7 "Our research findings challenge the prevailing assumption that state-of-the-art language models must be built upon traditional attention mechanisms" | 단독 장 1장(추천). 제목 예: "통념: 벤치마크에서 같으면 hybrid로 충분 → M2: 큰 규모·32K 초과에서 결손, 대리 지표로 못 잡음". 제목의 "통념"이 MiniMax-01의 자기 판단이라는 출처와, 통제 비교 대상이 linear hybrid가 아니라 연속 사전학습한 hybrid SWA라는 조건을 같은 화면에 밝혀야 합니다. 장 24의 Kimi K3 · Qwen3.8 채택과 대비가 선명합니다 |
| 2 | Kimi Linear | 통념: linear attention은 짧은 문맥에서도 softmax보다 못하다 → 이 논문: 48B-A3B · 같은 recipe · 1.4T 토큰에서 3:1 hybrid가 MLA를 앞섬(MMLU-Pro 51.0 대 47.2, RULER 128K 84.3 대 81.3) | 명시. §1 "has historically underperformed softmax attention ... even for short sequences", Abstract "for the first time, outperforms full attention under fair comparisons" | 단독 장 불필요. Linear Attention / SSM deck이 같은 Table로 통념 장을 이미 두었습니다(03 deck 장 56). 이 deck에서는 Kimi Linear 근거 장(현재 장 19) 제목을 통념 형식으로 쓰고 03 deck 안내를 한 줄 두는 정도를 권합니다. M2와 한 쌍으로 놓으면 "같은 질문에 반대 결론"이 보입니다 |
| 3 | Zoology | 통념: gated convolution은 attention과 언어 모델링 품질이 같고 합성 AR도 푼다 → Zoology: Pile perplexity 격차의 평균 82%가 회상에서 나옴 | 명시. §1 "Recent work suggests that these models ... can match attention in language modeling quality", §3.2 "can perfectly solve" | 단독 장 불필요. 이미 단독 동기 장(장 3)이므로 제목을 통념 형식으로 바꾸면 됩니다 |
| 참고 | Systematic Analysis | 통념: 단독 성능이 좋은 linear 층이 hybrid에서도 좋다 → 340M 단독 1위 GatedDeltaNet, hybrid 1위 HGRN2 6:1 | 명시. §1 "implicitly assume that a superior standalone linear model will inherently lead to a better-performing hybrid model" | 단독 장 불필요. 이 논문의 근거 장에 한 줄로 넣습니다 |
| 참고 | Layer Ordering | 통념: attention 위치는 고정하고 비율만 조정하면 된다 → 최적 순서는 과제마다 다르고, Meta가 피하라고 한 "attention 먼저"(TS, TTSSSSSS)가 1위인 과제가 있음 | 부분. App. B.1 "attention placement is conventionally fixed and only the mixing ratio is tuned"는 명시. Meta와 반대라는 문장은 원문에 없습니다 | 단독 장 불필요. 위치 장에서 Meta 결과와 같은 화면에 대비로 두면 됩니다 |

나머지 13편(Gemma 2 · 3, Rope to NoPE, Jamba, Nemotron-H, Nemotron 3, MiniMax-01, Gated Attention, Qwen3-Next, Qwen3.5 → 3.8, Flash-Next, Kimi K3, Meta Hybrid)은 원문이 아키텍처 통념을 세워 뒤집지 않았습니다. Rope to NoPE의 QK-Norm 문장("widely used ... may impair long context")과 Jamba의 위치 인코딩 관행(각주 6), MiniMax-01 §7은 통념 문장이 있으나 이 deck의 hybrid 서사 축과는 거리가 있거나 M2 장에서 함께 다룹니다. Meta Hybrid는 기존 관행(중간 배치)을 확인하는 쪽입니다.

## 4. 장 구성안

추천은 B안(39장)입니다. A안은 최소 변경 baseline입니다.

- A안(27장): M2 통념 장 1장만 추가합니다. 나머지 ①②는 각 묶음 유도 장의 head와 제목에, ④⑤는 수치 장에 한 줄 카드로 더하고, 계보도는 화살표 출발점을 고치고 라벨을 답니다. 지금은 Jamba · Nemotron-H · Nemotron 3 세 편, Qwen 네 세대, Kimi 두 세대가 유도 장 한 장과 수치 장 한 장을 함께 쓰므로, 한 화면에 3~4편의 ①②나 ④⑤를 넣어야 합니다. "비교 값 6개 안팎"과 "산문 한두 문장" 원칙을 넘길 가능성이 커서 rubric을 통과하기 어렵습니다.
- B안(39장): 세대마다 자기 첫 장(①②)과 마지막 장(④⑤)을 갖게 나눕니다. 원문이 세대 이유를 쓰지 않은 Nemotron 3와 Qwen3.5 → 3.8은 한 장으로 두고 "원문이 이유를 밝히지 않음"을 화면에 적습니다.

| 묶음 | 현재 | B안 | 바꿀 점 |
|---|---|---|---|
| 표지 · 결론 · 동기 · 계보도 · 통일 표기 | 6 | 7 | 장 3 제목을 통념 형식으로, 82%에 "평균", 각주 조건 정정. Zoology 근거 장 1장 추가(Table 2: attention 3층 hybrid가 attention-only보다 ppl 0.85 낮음, 다음 묶음의 직접 근거). 계보도는 아래 라벨안 |
| Gemma 2 → 3 | 1 | 2 | Gemma 3 첫 장에 ①(128K KV 폭증, Gemma 2 1:1 기준)과 ②, 마지막 장에 Fig. 3~5와 ⑤(128K 넘어 급락). Gemma 2는 출발점 한 줄(원문에 ①② 없음) |
| Rope to NoPE | 2 | 2 | 장 8에 ①(RoPE · NoPE · QK-Norm 한계), 관찰 모델과 최종 모델을 구분, 장 9에 ⑤ |
| Jamba | 1(공유) | 2 | 첫 장에 ①(Transformer KV · 처리량, Mamba 품질 열세), 근거 장에 Table 4 · 6(1:3 = 1:7, IMDB 48.8 → 90.9) |
| Nemotron-H | 1(공유) | 2 | 첫 장에 ①(inference-time scaling의 attention 비용), 근거 장에 Nemotron-T 통제 비교와 처리량 조건 |
| Nemotron 3 | 1(공유) | 1 | 세대 장: "원문은 Nemotron-H의 막힌 지점을 쓰지 않음, 바꾼 것은 FFN → (Latent)MoE", LatentMoE 통제 비교, 처리량 조건, NoPE 확정 |
| MiniMax-01 | 1(공유) | 2 | 첫 장에 ①(softmax 비용, Lightning 단독 retrieval 약점), 근거 장에 Table 4 · 3과 "7:1 비교 수치 미공개", ⑤(1/8 softmax 잔존) |
| MiniMax-M2 | 1(공유) | 2 | 통념 단독 장 1장 + 이유 장(평가 · linear/sparse 인프라를 SWA 실험과 분리) |
| Gated Attention | 2 | 2 | 장 14에 ①(저랭크 · sink 46.7%)과 비선형성 ②, 장 15 각주 정정과 ⑤ |
| Qwen3-Next | 1(공유) | 2 | 첫 장에 ①(문맥 · 파라미터 확장 효율), 근거 장에 "통제 비교 없음"과 headline(9.3%, 32K 이상 10배) |
| Qwen3.5 → 3.8 | 1(공유) | 1 | 세대 장: 규모 표(KV 표 흡수)와 "원문이 이유를 밝히지 않음" |
| Qwen3.8-Flash-Next | 공유 | 2 | 첫 장에 ①(global 층 KV 접근, DSA indexer O(n²)), 근거 장에 Table 2 · 3(full 대 QSA)과 Table 1(GDN 3:1 > SWA 3:1 > full) |
| Kimi Linear | 2 | 2 | 장 18 head를 원문 출발점으로, ②를 화면에, 장 19 제목을 통념 형식으로, ⑤를 화면에 |
| Kimi K3 | 공유 | 1 | 세대 장: ① 감쇠 하한(커널), "통제 비교 없음, 3:1 재검증 없음", ⑤ KDA 상태 rollback · paged pool. 75% 카드는 Kimi Linear로 옮김 |
| 비율 · 위치 연구 | 2 | 4 | Systematic Analysis 2장(① 임의 선택 + 통념, ④ Table 7 · 6, ⑤ 1.3B · 4K), Meta 1장(Front 결과 조건), Layer Ordering 1장(Meta와 대비) |
| 정리(요약표 · 비용 · 채택 · 한계) · 마무리 | 5 | 5 | 결론 장 "중간 배치 최고", 요약표 Nemotron 칸 정정(5절) |
| 합계 | 26 | 39 | +13 |

계보도 라벨안(앞 논문의 ⑤, 근거는 2절 각 표):

| 화살표 | 라벨 |
|---|---|
| Zoology(띠) → 각 갈래 | gated conv는 회상에 길이 비례 차원 필요, attention 3층이 메움 |
| Gemma 2 → Gemma 3 | 1:1 · W 4096은 128K에서 KV 폭증 |
| Gemma 2 ⇢ Rope to NoPE | 점선 "SWA 선행 사례(Gemma 2 · Mistral)". RNoPE의 ①은 RoPE · NoPE · QK-Norm의 긴 문맥 한계 |
| Jamba → Nemotron-H | 다른 출처: inference-time scaling에서 attention 비용(Nemotron-H 원문은 Jamba의 한계를 들지 않음) |
| Nemotron-H → Nemotron 3 | 원문 이유 없음: dense FFN → MoE(활성 효율) |
| Jamba → MiniMax-01 | 원문 관계 미확인. 화살표를 빼고 MiniMax-01의 ① "softmax 제곱 비용 · Lightning의 retrieval 약점"을 노드 쪽에 적기를 권합니다 |
| MiniMax-01 → MiniMax-M2 | 큰 규모 multi-hop 결손, 대리 지표로 못 잡음 |
| Gated Attention → Qwen3-Next | softmax 출력의 저랭크 · sink(Qwen3-Next 원문이 이 논문을 인용하는지는 미확인) |
| MiniMax-01 → Qwen3-Next | 원문 관계 없음. 화살표를 빼기를 권합니다 |
| Qwen3-Next → Qwen3.5 → 3.8 | 원문 이유 없음: 규모 확대 |
| Qwen3.5 → Flash-Next | global 층 KV 메모리 접근 비용(블로그) |
| Qwen3-Next → Kimi Linear | 원문 관계 없음. 화살표를 빼고 Kimi Linear 노드에 "통념: linear는 짧은 문맥에서도 softmax보다 못함"을 붙이기를 권합니다 |
| Kimi Linear → Kimi K3 | 감쇠 하한 없음(BF16 overflow), diagonal tile 병목 |
| (추가) Systematic Analysis · Meta Hybrid → Layer Ordering | 비율만 조정, Meta는 설계 공간의 좁은 조각 |

장 수를 줄이려면 Nemotron 3, Qwen3.5 → 3.8, Kimi K3 세 세대 장을 원칙의 "후보 논문"(①②만 한 줄씩)으로 내려 각 계열 첫 논문의 마지막 장에 한 줄로 붙이는 방법이 있습니다. 이렇게 하면 36장이 되지만, 이 세 모델은 brief의 goal 3(2026 프런티어 hybrid 구성 설명)의 대상이라 이 변경은 사용자 결정이 필요합니다.

## 5. 화면 정정 후보

원문 대조로 찾은 화면 사실의 정정 후보입니다.

- 장 2 결론 카드 "Meta 통제 실험: 중간 배치 최고"와 장 21 제목 "Meta 실험에선 중간 배치가 가장 좋았습니다": 원문 §4.5 문장("placing Transformer blocks at the front consistently leads to worse performance than homogeneous models, regardless of ratio")이 Table 17 수치와 맞지 않습니다. 1B에서 1:1 Front는 NLL 2.733으로 순수 Transformer 2.750보다 낫고, 1:3 · 1:5 Front는 같습니다. 순수 모델보다 나쁜 경우는 1:12에서 attention을 1~2층에 둘 때뿐입니다. App. N.2 원문도 "middle or later stages"이고, 1:12에서 {7} · {9} · {11}의 차이는 0.001입니다. "맨 앞 1~2층만 피하면 중간~뒤가 비슷하다"가 수치에 맞습니다.
- 장 3: "82%"는 gated convolution 모델 평균입니다(모델별 40.1~100%, 1.4B Hyena 40.3%). 각주 "70M~1.4B 17개"는 abstract 기준이고 82% 분석의 주 모델군은 70M~360M · 10B 토큰입니다. "97.4%"는 abstract에만 있어 본문 조건을 확인하지 못했습니다. 본문 수치(360M에서 programmatic 85%, learned 72%)로 바꾸는 편이 안전합니다. Claim 1은 2층 모델 실험 주장입니다.
- 장 7: "local θ 10k"는 Gemma 3 원문 값이고 Gemma 2 원문에는 RoPE base가 없습니다. Gemma 2 문맥은 8192라서 "128K KV" 비교의 Gemma 2 쪽은 가상 구성입니다. 17.3%는 deck 계산값이며 원문 메모리 수치(2B · 32K, global-only 60% 대 15% 미만)와 다른 지표입니다.
- 장 8: "W 8192"와 "θ = 10⁴"는 관찰 실험(RNoPE-10k-swa, 8B · 750B 토큰) 값입니다. 장 9의 RULER · MMLU 최종 모델은 W 4096이고 θ는 원문에 없습니다. "1:1 · 1:3 · 1:7"은 full:SWA 방향이라 본문 "local : global = 3 : 1"과 방향이 반대입니다.
- 장 9: 각주 "8B 모델"은 needles(Table 3) 모델에만 맞고, RULER(Table 6) · MMLU(Table 4) 최종 모델(5T 토큰)은 크기가 원문에 없습니다. baseline은 θ를 1M(32K) · 8M(128K)으로 키운 full-RoPE입니다.
- 장 10: "MoE는 짝수 층", "ℓ mod 8 = 5"는 1부터 셀 때 맞습니다. 기준을 밝히기를 권합니다. vault Jamba 노트의 "block 내 첫 번째 레이어가 attention"(84 · 92행)은 원문 Fig. 8 · config와 다릅니다(vault는 이 작업에서 고치지 않음).
- 장 10 각주 "Nemotron 3 global 층의 위치 인코딩은 미확인"과 장 22 "NoPE (3은 미확인)": Nemotron 3도 위치 인코딩이 없습니다(Super §2.1.3 "Consistent with prior Nemotron models, we omit positional embeddings", Nano §2.1, white paper §2.5).
- 장 11 제목 "attention 층을 1/8로 줄이자 ... 처리량은 2.2~7.5배": 2.2 · 7.5배는 Nemotron 3 Super의 값이고 LatentMoE · MTP · 정밀도가 함께 바뀐 결과입니다. Super의 attention 비율은 8/88로 1/8이 아닙니다. 처리량 조건도 "GPU당"이 아니라 B200, 입력 8K · 출력 64K, 모델마다 다른 정밀도입니다. Nemotron-H-8B의 3배는 입력 65,536 · 출력 1,024, H100, 비교 모델은 vLLM이라 프레임워크가 다릅니다. Jamba 자신의 처리량은 Mixtral 대비 3배(128K, 배치 1, A100 4장)입니다. KV 막대의 원문 표기는 "LLAMA-2 6.7B"입니다.
- 장 12: "G = {ℓ : ℓ mod 8 = 0}"은 층을 1부터 셀 때만 맞습니다(원문 "after every 7 transnormer blocks"). "학습 1M · 추론 4M"은 "1M까지 학습, 4M은 vanilla NIAH 외삽"입니다.
- 장 13: 인프라 카드의 이유는 원문에서 "Linear and sparse attention infrastructure"에 관한 것이고 hybrid SWA 실험과 별개입니다. 제목이 둘을 한 인과로 묶습니다. 각주에 "연속 사전학습, Table 2의 SWA 구성은 미공개"를 더하고, cue에 "linear hybrid는 01 개발 중 multi-hop 결손을 관찰만 서술(수치 없음)"을 더하기를 권합니다.
- 장 15 각주 "15A2B MoE, 400B 토큰(Table 1 · 4 · 5)": Table 5(RULER)는 3.5T 토큰 모델을 32K로 연속 학습한 뒤 YaRN으로 늘린 결과입니다. RULER 개선은 학습 길이를 넘는 64K · 128K에서 크고 32K 안에서는 79.50 → 79.77입니다.
- 장 16: Qwen3-Next의 "GDN > SWA · Mamba-2", "3:1 > 단일 구조"를 화면에 근거로 쓴다면 "통제 조건 미공개(블로그)"를 붙여야 합니다.
- 장 17 · 23: Flash-Next가 비교한 397B-A17B 앞 세대의 원문 이름은 "Qwen3.7-Plus(-Base)"입니다(§4, 블로그). 장 23 각주 "QSA는 저장은 그대로"는 원문에 근거가 없고, QSA는 압축 indexer key(dim 128, 1/4)를 추가로 저장하므로 장 17의 24,576 B/토큰은 indexer cache를 뺀 값이라고 밝혀야 합니다. Flash-Next의 층 수 · KV head는 arXiv 본문이 아니라 HF card가 출처입니다.
- 장 18: "마지막 층을 global로 고정"은 Kimi Linear 원문에 없고 HF config에만 있습니다(원문 규칙은 K3 §2.1). Kimi Linear의 G = {4, …, 24, 27}은 KDA 20 : MLA 7이라 정확한 3:1이 아닙니다. 비용 카드 "1M에서 KV 최대 75% ↓"는 K3가 아니라 Kimi Linear(48B-A3B) 수치입니다. head "Qwen3-Next의 R과 A를 바꾸고"는 원문 출발점이 아닙니다.
- 장 19: Table 1 조건에 "활성 653M, 38.8B 토큰, 같은 FLOPs", Table 5에 "48B-A3B"를 더할 수 있습니다. cue "48B에서는 비율을 다시 재지 않았습니다"는 원문 구성에서 추론한 한계이고, K3도 2.8T에서 다시 재지 않았습니다.
- 장 20: cue "LM 정확도 0.472~0.480"은 Table 7이 아니라 Table 6 값이고(6종 · 두 규모 평균, 0.472는 pure), 3:1~24:1만 보면 0.476~0.480입니다. Table 7의 모델 규모는 원문에 없습니다. 제목 "baseline에 다가섭니다"는 평균 기준이며 GLA는 어느 비율에서도 닿지 않습니다. vault Systematic Analysis 노트의 "context 2048"(206행)과 "RetNet 0.256"(155행)은 원문과 다릅니다(원문 4096, 0.256은 pure 평균).
- 장 21 Layer Ordering 카드: "차선 0.5 미만"은 2층 · 메모리 512 실험(Fig. 2)에만 해당하고 4층에서는 TTTT가 0.871입니다. "정확도 1.0"은 Abstract "consistently"와 §3.1 "in one setting"이 엇갈립니다. "Transformer 층이 가장 큰 몫"은 8층 합성 과제의 선형 probe 결과입니다. Meta의 "중간 최고"와 나란히 두면 이 논문의 1위 구성이 attention을 앞에 둔 TS · TTSSSSSS라는 대비가 빠집니다.
- 장 22 요약표 Nemotron 칸: "9~11층 간격"은 Super에만 맞고 Nemotron-H는 정확히 11층 간격입니다. "6:1 → 5:1"도 Super 기준이며 3 Nano는 23:6(약 3.8:1), Ultra는 48:12(4:1)입니다.
- 장 24: Nemotron 3 Super "120B-A12B"는 원문상 120.6B · 활성 12.7B(embedding 제외 12.1B)입니다. 반올림 표기라면 그대로 둬도 됩니다.
- 화면 인용 주의: Nemotron 3 Super §2.1.3의 "quadratic growth of the KV cache"는 원문 오기입니다(KV는 선형, white paper §2.1은 "linearly"). 인용하지 않기를 권합니다.

## 6. 반영 결과 (2026-12-22, 39장)

B안대로 고쳤습니다. 장 번호는 새 deck 기준입니다.

| 논문 | 장 | 비고 |
|---|---|---|
| Zoology | 3(통념 제목) · 4 | 97.4%를 빼고 본문 수치(85% · 72%, ppl 0.85 · FLOP 18%)로 바꿈 |
| Gemma 2 → 3 | 8 · 9 | Gemma 2는 장 8 아래 띠에 "원문에 동기 없음" |
| Rope to NoPE | 10 · 11 | 탐색 모델(8B · 750B, W 8192)과 최종 모델(5T, W 4096) 구분 |
| Jamba | 12 · 13 | Table 4 · 6 통제 비교 |
| Nemotron-H | 14 · 15 | Nemotron-T-8B 통제 비교, 처리량 조건 |
| Nemotron 3 | 16 | "원문에 동기 없음", NoPE 확정, 처리량은 Super 값으로 귀속 |
| MiniMax-01 | 17 · 18 | Table 4 · 3, 7:1 수치 미공개 |
| MiniMax-M2 | 19(통념) · 20 | 통념 출처(01 자신의 판단)와 비교 대상(연속 사전학습 hybrid SWA)을 화면에, 인프라 이유는 SWA 실험과 분리 |
| Gated Attention | 21 · 22 | Table 5 조건(3.5T + 32K CPT + YaRN) |
| Qwen3-Next | 23 · 24 | 통제 비교 없음 |
| Qwen3.5 → 3.8 | 25 | "원문에 동기 없음" |
| Qwen3.8-Flash-Next | 26 · 27 | indexer key 추가 저장(장 36 각주) |
| Kimi Linear | 28 · 29(통념 제목) | 마지막 층 global은 config에만, 75%는 Kimi Linear 값 |
| Kimi K3 | 30 | 통제 비교 없음, 3:1 재검증 없음 |
| Systematic Analysis | 31 · 32 | Table 7 규모 미표기, LM 정확도는 Table 6 |
| Meta Hybrid | 33 | Table 17을 PDF로 대조, "맨 앞 1~2층만 나쁨" |
| Layer Ordering | 34 | Table 1 · Fig. 2a 조건 |

계보도(장 6)는 Jamba → MiniMax-01, MiniMax-01 → Qwen3-Next, Qwen3-Next → Kimi Linear 화살표를 뺐고, 원문 이유가 없거나 출처가 다른 연결(Gemma 2 ⇢ Rope to NoPE, Jamba ⇢ Nemotron-H, Nemotron-H ⇢ Nemotron 3, Qwen3-Next ⇢ Qwen3.5)은 출처 라벨을 단 점선으로 두었습니다. Gated Attention → Qwen3-Next는 Qwen3-Next 원문이 이 논문을 출발점으로 쓰는지 확인하지 못해 뺐습니다. Meta Hybrid → Layer Ordering을 더했습니다. 선택 논문은 갈래별 두 줄로 묶었습니다. 비율 장 옆에 있던 모델별 비율 표(Jamba 7:1 ~ Kimi 3:1)는 요약표와 겹쳐 뺐습니다.
