# 인수인계: deck-html, Looped Transformer(ACT · Universal Transformer에서 Ouro · PLT · GLM-5.4까지)

## 산출물

- 종류: deck-html
- 저장 경로: 이 brief와 같은 폴더(`series/transformer/decks/14-looped-transformer/`)의 `deck.src.js`, `deck.js`, `deck.html`, 렌더 묶음 `render/`. deck 제목은 "Looped Transformer", 날짜는 2026-12-23
- 독자: 사용자 본인(LLM post-training 연구자). Transformer 층 스택, KV cache, decode가 memory-bound라는 것, test-time compute(CoT)는 안다. 같은 블록을 깊이 방향으로 반복하는 구조의 계보(halting ACT · PonderNet, 공유 UT · ALBERT), 사전학습 LM을 재귀로 바꾸는 방법(Relaxed Recursive · MoR · Retrofitted), test-time 깊이 확장(Huginn · Ouro), 반복의 서빙 비용(PLT · GLM-5.4)은 이 deck으로 익힌다
- goal:
  1. 층마다 가중치가 다르면 깊이와 파라미터가 묶이고 모든 token이 같은 깊이를 지난다는 동기에서 출발해, halting · 공유 · 사전학습 재귀 · test-time 깊이의 갈래를 계보도로 설명할 수 있다
  2. 각 방법이 "h^{(r)} = f_θ(h^{(r−1)}, e)"의 어디를 바꿨는지(무엇을 공유하나, 몇 번 돌리나, 누가 멈추나, KV를 어떻게 두나) 같은 그림으로 말하고, 각 논문이 왜 나왔고 무엇으로 입증했는지 답할 수 있다
  3. 2026년 말 looped 모델(Ouro, Nanbeige4.2, LoopCoder-v2, GLM-5.4)의 구성과, loop의 이득을 같은 파라미터 · 같은 FLOPs · 같은 지연 중 어느 기준으로 재야 하는지 답할 수 있다
- 결론: looped transformer는 블록 하나를 여러 번 돌려 파라미터와 깊이를 떼어 낸다. halting은 ACT → PonderNet → Ouro의 exit gate로, 공유는 UT · ALBERT의 전층 공유에서 사전학습 모델을 접고 LoRA로 푸는 Relaxed Recursive와 token별 깊이를 배우는 MoR로 갔다. Huginn이 prelude · core · coda로 test-time 깊이 확장을 열었고, Retrofitted와 GLM-5.4는 사전학습 모델을 개조해 처음부터 학습하는 비용을 피했으며, Ouro는 7.7T token 사전학습으로 이득이 지식 저장이 아니라 조작에서 온다고 보였다. 반복은 지연과 KV를 loop 수만큼 키우므로 PLT와 GLM-5.4는 loop 사이 KV를 공유하고 window만 새로 둔다
- 함께 넘길 대상: 목적은 정보 전달(본인 학습용 레퍼런스)
- 서사 표: 논문별 다섯 박자와 원문 근거 위치는 같은 폴더의 `narrative.md` 2절이 정본이다. 계보 화살표와 연결 판정은 3절, 통념 장은 4절, 장 구성은 5절 B안(41장, 사용자 승인 2026-12-23)을 따른다. 서사 표에 없는 동기는 화면에 쓰지 않는다

### 구성 지침

- 공통 원칙은 `series/transformer/decks/PRINCIPLES.md`를 모두 따른다. 특히 "## 논문 서사"와 "### 이 시리즈의 적용": 논문마다 ①② 첫 장 화면, ④⑤ 마지막 장 화면(cue가 아니라 본문), 논문당 2~3장, 장 제목은 "무엇이 막혀서 무엇을 바꿨더니 무엇이 됐다", 원문에 동기가 없으면 "원문에 동기 없음", 통제 비교가 없으면 "통제 비교 없음"과 headline · 조건.
- 구현 헬퍼와 수준 기준은 논문 서사로 만든 deck(가장 최근 `../13-optimizer/`, `../12-low-precision/`, `../07-ffn-moe/`, 파일럿 `../10-speculative-decoding/`)의 `deck.src.js`, `deck.html`, `render/`다. `drv()`, `ML`, `KT()`, 비용 카드, 파란색 정의(`--blue`, `--bs`, `.bl`, 사용자 승인 예외), 계보도의 "남은 한계" 라벨 화살표, 점선 출처 상자, "채택" 칩을 그대로 가져다 쓴다.
- 장 구성(narrative.md 5절 B안, 41장):
  1. 표지 · 결론 · 동기 2장 · 계보도 · 통일 표기(6장). 동기 1: 층마다 가중치가 다르면 깊이와 파라미터가 묶이고 모든 token이 같은 깊이를 지남. 동기 2: loop로 얻는 것과 내는 것(파라미터 1배, FLOPs · KV · decode 지연 L배, 예시 계산). 통일 표기: h^{(r)} = f_θ(h^{(r−1)}, e), r = 1..R, prelude P · core R · coda C, halting 확률 λ_r · p_r
  2. halting · 공유 원조(10장): ACT 3 → Universal Transformer 3 → ALBERT 2 → PonderNet 2
  3. 사전학습 LM의 재귀(6장): Relaxed Recursive 3(근거 장 제목 통념 형식: "파라미터 공유는 현대 LLM에서 제한적") → MoR 3
  4. test-time 깊이 확장(13장): Huginn 3 → Retrofitted 2 → Ouro 3(근거 장 제목 통념 형식: "반복하면 더 많이 안다") → PLT 3(통념 단독 장: "같은 파라미터에서 loop는 이득" → 같은 지연 예산) → GLM-5.4 2
  5. 정리(6장): 요약표 2장(선택 논문은 "같은 갈래 (선택)" 열에 갈래별로), 비용 격자 1장(파라미터, 학습 FLOPs, KV, decode 지연), 2026 채택 현황 1장, 한계와 열린 질문 1장(이 시리즈의 마지막 deck이므로 다음 deck 안내 없음), 마무리
- 계보도: narrative.md 3절 표의 화살표와 라벨을 그대로 쓴다. PASS 화살표에는 앞 논문의 ⑤ 라벨, 다른 곳에서 온 문제는 점선 출처 상자(RNN 고정 연산량 ⇢ ACT, BERT 확장의 메모리 ⇢ ALBERT, CoT는 말로 풀어야 함 ⇢ Huginn, vanilla loop 지연 · KV ∝ L ⇢ PLT, 이름 없는 선행 연구 ⇢ GLM-5.4), 채택(ACT → UT, UT → ALBERT)은 "채택" 라벨이나 칩. UT → Huginn, Ouro → PLT, Retrofitted · PLT → GLM-5.4 실선은 그리지 않고, 마지막 것은 계보도 아래 "같은 방향(인용 없음)" 한 줄로 둔다.
- 통일 그림: 모든 방법 장은 같은 "깊이 × token 격자"(세로 반복 r, 가로 token, 칸 색 = 그 token이 그 반복을 지나는가)와 같은 "블록 스택 그림"(고유 색 블록 대 같은 색 블록 + 되돌이 화살표)을 쓰고, 방법마다 바뀐 부분만 강조한다. KV는 "층 × 반복 × 문맥" 블록으로 같은 틀에 그린다.
- 시각화 방향: 시간축은 반복 r(halting 누적 확률, 상태 수렴)과 decode step(PLT의 대각선 파이프라인)이다. 구체 예시(token 6개짜리 문장, 반복 4회, 실제 halting 확률 값)를 쓰고 각주에 계산식을 적는다. 직접 계산한 시뮬레이션은 "예시"로 밝힌다.
- 수치가 그림에만 있는 결과(ACT 오류 곡선의 정확값, PonderNet parity, Relaxed Recursive Fig.4, MoR IsoFLOP, Retrofitted 같은 FLOPs 비교, Ouro Capo · Mano)는 값을 지어내지 않고 "원문 그림, 수치 미기재"로 조건과 방향만 쓴다. 원문 본문에 있는 대략값(ACT 약 40% → 5% 미만, Ouro 약 2 bit/파라미터)은 원문 표현대로 쓴다.
- GLM-5.4의 Damp Gate 이름 · 식 · 128 token window는 "블로그 구조도 그림 기준"이라고 각주에 밝힌다.

## 사실

경로 약어: N = 같은 폴더의 `narrative.md`(원문으로 확인한 서사 표, 절 · 표 번호 포함), R = `series/transformer/research/14-looped-transformer.md`(조사 파일, 2026-12-23 원문 대조로 정정함), V = `<vault>/`(vault 루트). 모든 행은 arXiv 원문이나 공식 페이지로 다시 확인한다. N 2절의 각 칸도 사실과 같이 원문으로 판정한다.

| 사실 | 값과 조건 | 얻은 방법 |
|---|---|---|
| Transformer (2017, arXiv:1706.03762) | 출발점. base N = 6층, 층마다 고유 가중치 | N 2절, 원문 §3.1 |
| ACT (2016, arXiv:1603.08983) | ①②③④⑤. ε = 0.01, L̂ = L + τP, parity 약 40% → 5% 미만(τ ≤ 0.03) | N 2절, 원문 §1 · §2 · §3 · §4 |
| Universal Transformer (2018, arXiv:1807.03819) | ①②③④⑤. WMT14 28.9 대 28.0(같은 파라미터), LAMBADA 319 · 202 · 142, copy 0.03 → 0.35 | N 2절, 원문 Abstract · §1 · §2 · Table 1 · 3 · 4 · 7 · 부록 B |
| ALBERT (2019, arXiv:1909.11942) | ①②③④⑤. 18M 대 334M, Table 4 공유 ablation, xxlarge 약 3배 느림. 퇴화 표는 v1에만 | N 2절, 원문 v6 Abstract · §1 · §3 · §4 · §5, v1 Table 1 |
| PonderNet (2021, arXiv:2107.05407) | ①②③④⑤. p_n 식, ε = 0.05, bAbI 0.29 대 0.15, 한계 서술 없음 | N 2절, 원문 §1 · §2 · §3 · Table 1 |
| Relaxed Recursive (2024, arXiv:2410.20672) | ①②③④⑤. 51.7% 대 38.2%, 58.4% 대 58.6%, 2.66배는 oracle-exit 시뮬레이션 | N 2절, 원문 Abstract · §1 · §2 · §3 · §6 · Fig.5c |
| Mixture-of-Recursions (2025, arXiv:2507.10524) | ①②③④⑤. Table 3(16.5e18 FLOPs: 2.7824 / 42.3, 2.8079 / 42.6, 2.7511 / 43.1), 1.7B까지 | N 2절, 원문 §1 · §2 · Table 2 · 3 · §7.1 |
| Huginn (2025, arXiv:2502.05171) | ①②③④⑤. (2, 4, 2), h = 5280, r̄ = 32, k = 8, 800B token, 180B baseline 비교 | N 2절, 원문 §1 · §3 · §4 · Table 2 · 4 · §10 |
| Retrofitted Recurrence (2025, arXiv:2511.07384) | ①②③④⑤. TinyLlama (4, 8, 4), GSM8K 51.2 대 45.2, 1B · 50B 규모 | N 2절, 원문 §1 · §3~§7 · Table 1 |
| Ouro (2025, arXiv:2510.25741) | ①②③④⑤. T_max = 4, 7.7T, MMLU 41.21 → 67.45(1.4B), KV Last-step 78.85, RL 이득 없음 | N 2절, 원문 Abstract · §1 · §3 · §4.5 · §5.3 · §6.1 · Table 10 · 14 · §8 |
| PLT (2025, arXiv:2510.24824) | ①②③④⑤. Table 2(base 34.7 / 4.8 / 280M, loop-2 39.7 / 9.4 / 560M, PLT-2 39.7 / 4.9 / 284M), Table 3(1.02~1.06배 대 1.96~1.99배), w = 64 | N 2절, 원문 Abstract · §1 · §2 · Table 1~3 |
| GLM-5.4 (Z.ai 2026-11-23 블로그) | ①②③④⑤. 28층 2회, "750B scale", 30B 통제 비교 AIME25 19.17 → 30.42 · GPQA-D 47.58 → 56.26 · MMLU-Pro 71.65 → 75.05, Damp Gate · 128 window는 구조도 그림 | N 2절, https://z.ai/blog/glm-5.4 본문 · 구조도 · 비교표 이미지 |
| Nanbeige4.2-3B (2026, arXiv:2607.22083, 후보) | 층 스택 2회 통과, 28T token from-scratch, 2회차도 KV 저장, from-scratch가 upcycling보다 "significantly better" | 원문 §2.1 |
| LoopCoder-v2 (2026, arXiv:2606.18023, 후보) | PLT 구조 7B, 18T token, 2 loop SWE-bench Verified 43.0 → 64.4, 3 loop 27.6% | 원문 Abstract · §1 |
| 2026 채택 현황 | Ouro-1.4B · 2.6B(HF 공개), Nanbeige4.2-3B(HF 공개), LoopCoder-v2, GLM-5.4(상용, 공개 가중치 예고만) | R 3절 표 11 · 13 · 15, V `Models/Others/Ouro-LoopLM.md`, V `Models/Others/Nanbeige4.2-3B-Unlocking-Agentic-Capabilities-in-a-Compact-Model.md`, V `Models/ZAI/GLM-5.4-Toward-Generalized-Coding-with-Our-First-Loop-Transformer.md`, 각 원문 |

## 비교

없음

## 결정과 남은 일

- 대화에서 정한 것: 계보 deck은 하나씩 순서대로 만든다. 12 Low Precision(2026-12-22)과 13 Optimizer(2026-12-23)가 승인 · 커밋됐다. 이 deck은 새로 만들며, 사용자는 2026-12-23 narrative.md 5절 B안(41장, 핵심 11편, 통념 단독 장 PLT)을 승인했다. 조사 파일 범위 결정(HRM · TRM, Coconut, 표현력 이론 제외)을 따른다.
- 계보도 화살표는 narrative.md 3절 판정을 따른다(PASS 7, 점선 출처 5, 채택 2). PLT와 Ouro는 서로 인용하지 않고, GLM-5.4는 UT만 이름으로 인용한다는 점을 화면에 밝힌다.
- GLM-5.4("from-scratch looped은 같은 compute의 unshared보다 뒤처짐")와 Nanbeige4.2("from-scratch가 upcycling보다 낫다")는 비교 대상이 다르다. GLM-5.4 근거 장 ⑤에 두 문장을 조건과 함께 나란히 적고 원인을 지어내지 않는다.
- PonderNet이 ACT 기울기를 "last computational step만"이라고 한 서술은 ACT 식 (14)와 어긋날 수 있으므로 PonderNet 첫 장에 원문 인용으로만 쓰고 단정하지 않는다.
- 조사 파일 정정 12건(narrative.md 6절)은 조사 파일에 반영했다. 화면에는 정정된 값을 쓴다.
- 미확인(화면에 그 주장이 있을 때만 각주에 짧게): 그림에만 있는 수치 전부, GLM-5.4 총 파라미터, Nanbeige4.2 층 수.

## 참고

- 조사 파일: R
- 서사 표: N
- 공통 원칙과 앞 deck: `../PRINCIPLES.md`, `../13-optimizer/`, `../12-low-precision/`, `../07-ffn-moe/`, `../10-speculative-decoding/`
