# 인수인계: deck-html, Hybrid Architecture(Jamba에서 Kimi K3·Qwen3.8-Flash-Next까지)

## 산출물

- 종류: deck-html
- 저장 경로: 이 brief와 같은 폴더(`series/transformer/decks/04-hybrid/`)의 `deck.src.js`, `deck.js`, `deck.html`, 렌더 묶음 `render/`. deck 제목은 "Hybrid Architecture", 날짜는 2026-12-21
- 독자: 사용자 본인(LLM post-training 연구자). 발표 없이 혼자 넘겨 보는 학습용 레퍼런스. 앞 deck 세 개(KV Cache Sharing / Compression, Sparse Attention, Linear Attention / SSM)의 내용, 즉 GDN·KDA·Mamba-2 같은 순환 층과 SWA·sparse attention은 안다. 이 deck은 그 층들을 "어떤 비율로, 어디에, 어떤 global 층과 섞는가"를 익힌다
- goal:
  1. 순환·local 층만으로는 정확한 검색(연상 회상)을 잃는다는 동기에서 출발해, 세 갈래(softmax local/global 교대, 순환 + attention 층간 교대, linear + softmax 교대)가 어떻게 이어졌는지 계보도로 설명할 수 있다
  2. 각 설계가 정한 세 손잡이(비율 r:1, global 층의 위치, global 층의 종류: full·gated·NoPE·sparse)를 층 스택 그림으로 말할 수 있다
  3. 2026년 말 프런티어 hybrid(Qwen3.5/3.8·3.8-Flash-Next, Kimi K3, Nemotron 3)의 구성과 MiniMax-M2의 반증(전 층 full attention 회귀)이 왜 나왔는지 답할 수 있다
- 결론: hybrid는 대부분의 층을 고정 크기 상태(순환)나 local window로 두고 소수의 global 층에 정확한 검색을 맡기는 구성이다. 설계는 비율(3:1~7:1), global 층 위치(마지막 층 global, 첫 층 local, 중간 배치), global 층 종류(gated attention, NoPE, sparse)라는 세 손잡이로 정리되며, 2026년 프런티어는 GDN·KDA·Mamba-2 3:1 안팎에 gated·NoPE global 층을 쓰는 쪽으로 모였다. MiniMax-M2는 사후 전환과 인프라 미성숙 때문에 full attention으로 되돌아간 반증이다
- 함께 넘길 대상: 목적은 정보 전달(본인 학습용 레퍼런스)

### 구성 지침

- 공통 원칙은 `series/transformer/decks/PRINCIPLES.md`를 모두 따른다(장 구성의 동기 파트, 배치, 유도 장, 밀도, 각주). 구현 헬퍼는 `../01-kv-sharing-compression/deck.src.js`, `../02-sparse-attention/deck.src.js`, `../03-linear-attention-ssm/deck.src.js`에서 가져온다. 세 deck의 deck.html과 render/를 열어 수준을 확인한다.
- 사용자 결정(2026-12-21)에 따른 9개 묶음:
  1. 동기: Zoology(연상 회상 격차, MQAR). 이 deck의 동기 파트를 맡는다
  2. softmax local/global: Gemma 2·3. Sparse Attention deck이 다뤘으므로 층 스택 요약 한 장(1:1 → 5:1, window 4096 → 1024, local θ=10k·global θ=1M)
  3. SSM + attention: Jamba(7:1 + MoE), Nemotron-H → Nemotron 3(Mamba-2 위주, attention 약 8%, global NoPE, LatentMoE) 한 흐름
  4. linear + softmax: MiniMax-01(Lightning:softmax 7:1, 456B) → MiniMax-M2(전 층 full attention 회귀와 그 이유) 한 흐름
  5. gated attention: Qwen Gated Attention(출력 sigmoid 게이트, attention sink·massive activation 제거)
  6. Qwen 계열: Qwen3-Next → Qwen3.5 → Qwen3.8-Flash-Next(GDN 3:1 + gated attention → global 층을 QSA로) 한 흐름
  7. Kimi 계열: Kimi Linear → Kimi K3(KDA:MLA 3:1, MLA 전 층 NoPE, 마지막 층 global). KDA 자체는 Linear deck이 다뤘으니 층 구성만
  8. global 층 NoPE: Rope to NoPE and Back Again(local RoPE + global NoPE)
  9. 비율·순서 연구: Systematic Analysis of Hybrid Linear Attention(비율) + Meta Hybrid Architectures(위치: 앞쪽 attention은 나쁘고 중간 배치가 최고) + The Effect of Layer Ordering(최적 순서는 과제마다 다름) 한 묶음. Meta Hybrid는 위치 주장의 원 출처라서 사실 검증 뒤 추가했다(2026-12-21)
- 선택 논문(H3, Griffin, Zamba·Samba, Jet-Nemotron, Hunyuan-TurboS, Granite 4.0-H, Ring-linear, Olmo Hybrid, Hymba·Falcon-H1, gpt-oss, MiMo-V2, Llama 4 iRoPE, Arcee Trinity, MAD, Meta Hybrid, 사후 전환 계열)은 계보도와 요약표에 이름만 넣는다.
- 통일 표기: 모든 모델을 같은 "층 스택" 틀(세로 막대, 층 종류별 색, 비율·위치 표시)과 같은 KV·상태 메모리 막대로 그린다. 세 손잡이(비율·위치·global 종류)를 각 묶음 장에서 같은 표기로 강조한다.
- 동기 파트: Zoology의 MQAR 과제 도식과, 상태 크기에 따른 회상 정확도 대 attention의 차이. 그리고 hybrid가 메모리를 얼마나 줄이는지 예시 구성의 실제 수치(예: 같은 문맥에서 full attention 대 3:1 hybrid의 KV)와 계산식. Zoology의 결론은 "gated convolution 계열"로 한정해 쓰고 linear attention 전반으로 넓히지 않는다.
- 앞 deck과 겹치는 내용(Gemma SWA, QSA, KDA·GDN 식)은 이 deck에서 층 배치 관점만 다루고 각 deck 한 줄 안내로 넘긴다.

## 사실

경로 약어: R = `series/transformer/research/04-hybrid.md`(조사 파일), V = `<vault>/`(vault 루트). 식과 수치는 vault 노트로 대조하고, vault 노트가 없는 것(Zoology, Rope to NoPE, MiniMax-01, Qwen3-Next 블로그, Qwen3.5 model card, Qwen3.8-Flash-Next, Layer Ordering)은 arXiv 원문·공식 블로그·model card를 읽어 대조한다.

| 사실 | 값과 조건 | 얻은 방법 |
|---|---|---|
| 계보 요약·계보도 | R 1·2절 | R |
| Zoology (2023, arXiv:2312.04927) | gated convolution 계열과 attention의 perplexity 격차의 평균 82%(모델별 40.1~100%, 70M~360M · Pile 10B 토큰)가 연상 회상(AR Hit, 전체 토큰 6.4%)에서 나옴. 360M BaseConv에 입력 의존 sparse attention을 섞으면 AR 격차를 programmatic 85% · learned 72% 메우고, full attention 3층 hybrid는 attention-only보다 ppl 0.85 낮고 FLOP 18% 적음(§5 Table 2). abstract의 97.4%는 본문 조건 미확인이라 쓰지 않음 | arXiv 원문 |
| Jamba (2024, arXiv:2403.19887) | Mamba:attention 7:1, MoE 2층마다, 52B(12B 활성), 256K 문맥 KV 약 4GB | R 3절 1행, V `Architectures/Hybrid-Blocks/Jamba-A-Hybrid-Transformer-Mamba-Language-Model.md` |
| Gemma 2 → 3 (2024~2025, arXiv:2408.00118, 2503.19786) | SWA:global 1:1(window 4096, 문맥 8192) → 5:1(window 1024), Gemma 3의 local RoPE θ=10k·global θ=1M, 첫 층 local. Gemma 3 동기는 128K KV 폭증, ablation(text-only 2B · 9B)에서 7:1까지 ppl 영향 미미, 2B · 32K KV 몫 global only 60% → local 3 : global 1 · sw 1024 15% 미만(§5.2). Gemma 2 원문에는 동기 없음 | R 3절 2·3행, V `Models/Google/Gemma-2.md`, `Models/Google/Gemma-3.md` |
| Rope to NoPE (2025, arXiv:2501.18795) | local RoPE + global NoPE 교대. 탐색 모델(8B · 750B 토큰, RoPE 층 W 8192)의 128K needles 7.40 → 8.04 → 9.56(Table 3)과 최종 모델(5T 토큰, 크기 미명시, W 4096)의 RULER 256K 57.1 → 74.8(Table 6)을 구분. full : SWA 1:3 = local : global 3:1 | R 3절 4행, arXiv 원문 |
| Nemotron-H (2025, arXiv:2504.03624) | Mamba-2 위주, attention 약 8%(8B에서 52층 중 4층), global NoPE | R 3절 5행, V `Models/Nemotron/Nemotron-H.md` |
| Nemotron 3 (2026, Super arXiv:2604.12374) | Mamba-2 40 · LatentMoE 40 · attention 8 = 88층, 위치 인코딩 없음(NoPE, Super §2.1.3), NVFP4 사전학습, 120.6B-A12.7B. 처리량 2.2 · 7.5배는 Super 값이고 LatentMoE · MTP · 정밀도가 함께 바뀐 결과. Nemotron-H에서 바꾼 이유는 원문에 없음 | R 3절 11행, V `Models/Nemotron/Nemotron-3-Super.md` |
| MiniMax-01 (2025, arXiv:2501.08313) | Lightning:softmax 7:1, 456B, 학습 1M·추론 4M 문맥, global 층 partial RoPE 0.5 | R 3절 6행, arXiv 원문 |
| MiniMax-M2 (2026, arXiv:2605.26494) | 7:1 hybrid를 버리고 전 층 full attention. 이유: 연속 사전학습한 hybrid SWA 변형 모두 retrieval·multi-hop·ICL이 저하(induction·retrieval head 분석 포함), 대리 지표와 실제 성능의 상관이 깨지기 쉬움, 학습 중에도 memory-bound인 커널, 저정밀 저장 민감, native prefix caching 부재, speculative decoding 통합 불명확. SFT 뒤 32K 초과 벤치마크에서 SWA 변형 크게 저하(사전학습 RULER 32K는 99.0 동일, 128K CWE 90.0 → 72.0). M2가 직접 실험한 것은 linear hybrid가 아니라 hybrid SWA | R 3절 13행, V `Models/MiniMax/The-MiniMax-M2-Series-Mini-Activations-Unleashing-Max-Real-World-Intelligence.md` |
| Gated Attention (2025, arXiv:2505.06708) | softmax attention 출력 직후 query 의존·head별 sigmoid 게이트, attention sink·massive activation을 크게 줄임(first-token attention 46.7% → 4.8%, M-Act 1053 → 94) | R 3절 7행, V `Architectures/Attention/Subquadratic-Linear/Gated-Attention-for-Large-Language-Models-Non-linearity-Sparsity-and-Attention-Sink-Free.md` |
| Qwen3-Next (2025, 공식 블로그) | 48층 = 12×(3 GDN + 1 Gated Attention), global 층 partial RoPE 0.25 | R 3절 9행, 공식 블로그 |
| Qwen3.5 (2026, HF model card Qwen/Qwen3.5-397B-A17B) | 397B-A17B, 60층 = 15×(3 GDN + 1 Gated Attn), 262K. Qwen3.8 2.4T-A95B는 23×(3+1) | R 3절 12행, HF model card |
| Qwen3.8-Flash-Next (2026, arXiv:2608.30320) | GDN 3:1 유지, global 층을 연속 사전학습 중 QSA로 교체, 125B-A6B | R 3절 15행, arXiv 원문 |
| Kimi Linear (2025, arXiv:2510.26692) | KDA:MLA 3:1(16층 · 활성 653M · 38.8B 토큰에서 0:1~15:1 비교 중 val PPL 5.65 최적), MLA 전 층 NoPE. 48B-A3B config는 G = {4, …, 24, 27}(KDA 20 : MLA 7)이고 마지막 층 global은 원문 문장 없이 config에만 있음. 1M에서 KV 최대 75% 감소는 Kimi Linear 값 | R 3절 10행, V `Architectures/Attention/Subquadratic-Linear/Kimi-Linear-An-Expressive-Efficient-Attention-Architecture.md` |
| Kimi K3 (2026) | KDA:Gated MLA 3:1, 2.8T-A104B, 93층(69+24), 1M 문맥, 전 MLA 층 NoPE, 마지막 층 global | R 3절 14행, V `Models/Moonshot/Kimi-K3-Open-Frontier-Intelligence.md` |
| Systematic Analysis (2025, arXiv:2507.06457) | linear:full 24:1~3:1 비교, full 비중이 늘수록 recall 상승(24:1 0.338, 12:1 0.340, 6:1 0.390, 3:1 0.397, 순수 linear 0.256), 3:1에서 대부분 full baseline(약 0.42)에 근접, 3:1~6:1 권장 | R 3절 8행, V `Analysis/Attention-Mechanisms/A-Systematic-Analysis-of-Hybrid-Linear-Attention.md` |
| Layer Ordering (2026, arXiv:2610.18104) | 지배적인 층 순서는 과제마다 다르며 어떤 구성이든 최적인 과제가 존재함을 증명(구성한 과제). 2층 · 같은 메모리 · 길이 약 150의 segmented retrieval에서 TS만 한 설정에서 1.0, 다른 순서는 0.5 미만(Fig. 2a, PDF로 확인). 4층은 TS 포함 12개 모두 1.000, TTTT 0.871(Table 1). 8층 1위 TTSSSSSS, 선형 probe | arXiv 원문 |
| Meta Hybrid Architectures (2025, arXiv:2510.04800) | Table 17(1B, 13층, 1:12, DCLM 60B): attention을 {1} · {2}에 두면 순수 모델보다 나쁘고 {4}~{12}는 2.740~2.746으로 비슷함. 1:1 Front는 2.733으로 순수 Transformer 2.750보다 나아, §4.5의 "비율과 무관하게 앞쪽은 나쁨"은 표와 맞지 않음(2026-12-22 원문 대조) | arXiv 원문(Layer Ordering 원문 관련 연구 절이 인용) |

## 서사 표

논문별 다섯 박자와 원문 근거 위치는 같은 폴더 `narrative.md` 2절이 서사 표입니다. 화면의 ①②④⑤는 그 표에 있는 내용만 씁니다.

## 비교

없음

## 결정과 남은 일

- 대화에서 정한 것: 계보 deck은 하나씩 순서대로 만든다. 앞 deck 셋이 승인됐고 그 피드백은 PRINCIPLES.md에 있다. 이 deck의 9개 묶음은 사용자가 2026-12-21에 승인했다. Zoology는 Linear deck에서 이 deck으로 옮겨 왔다.
- 미확인(화면에 그 주장이 있을 때만 각주에 짧게):
  - Qwen3-Next·Qwen3.5는 arXiv 기술 보고서가 없어 블로그·model card가 근거다.
  - Cohere Command A의 NoPE 채택은 미확인이다.

## 참고

- 조사 파일: R
- 공통 원칙과 앞 deck: `../PRINCIPLES.md`, `../01-kv-sharing-compression/`, `../02-sparse-attention/`, `../03-linear-attention-ssm/`
