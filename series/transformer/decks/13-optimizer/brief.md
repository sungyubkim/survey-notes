# 인수인계: deck-html, Optimizer(Adam에서 Muon · DeepSeek-V4 · μP까지)

## 산출물

- 종류: deck-html
- 저장 경로: 이 brief와 같은 폴더(`series/transformer/decks/13-optimizer/`)의 `deck.src.js`, `deck.js`, `deck.html`, 렌더 묶음 `render/`. deck 제목은 "Optimizer", 날짜는 2026-12-22
- 독자: 사용자 본인(LLM post-training 연구자). SGD와 Adam을 쓰고, AdamW가 기본값이고, 2025년부터 Muon이 프런티어 모델에 쓰인다는 것은 안다. Adam bias correction과 decoupled decay의 정확한 식, 상태를 줄이는 factorization, Kronecker 전처리(Shampoo · SOAP), 노름 관점에서 본 직교화와 Newton-Schulz, Muon을 대규모로 쓰기 위한 처방(update RMS 맞춤, QK-Clip, 2단계 NS), μP와 WSD, optimizer 비교의 함정은 이 deck으로 익힌다
- goal:
  1. optimizer가 정하는 세 가지(방향, 크기, 들고 다닐 상태)에서 출발해 원소별 적응 · 행렬 전처리 · 직교화 · 학습률 스케일링 네 갈래를 계보도로 설명할 수 있다
  2. 각 방법이 "ΔW = −η · P(M)"의 어느 부분(P의 종류, 상태, 크기 맞춤)을 바꿨는지 같은 그림으로 말하고, 각 논문이 왜 나왔고 무엇으로 입증했는지 답할 수 있다
  3. 2026년 말 프런티어 구성(DeepSeek-V4 · Kimi K2/K3 · GLM-4.5/5의 Muon과 AdamW 분담, WSD 대 cosine)을 답하고, "새 optimizer가 AdamW보다 몇 배 빠르다"는 주장을 어떤 조건으로 읽어야 하는지 말할 수 있다
- 결론: optimizer 계보는 같은 gradient로 weight를 어떤 방향과 크기로 움직일지를 다룬다. 원소별 적응(Adam → AdamW · Adafactor)은 좌표마다 step을 정규화하고, 행렬 전처리(Shampoo → SOAP)는 행 · 열 Kronecker 인자로 상관까지 펴며, Shampoo의 누적 없는 극한을 "momentum 특이값을 모두 1로"로 단순화한 Muon이 update RMS 맞춤(Moonlight), QK-Clip(Kimi K2), 2단계 NS(DeepSeek-V4)를 거쳐 AdamW와 함께 프런티어 기본값이 됐다. 학습률 스케일링(μP · WSD)은 식을 바꾸지 않고 크기를 모델 폭 · 학습 길이와 묶으며, 같은 튜닝으로 다시 재면 행렬 optimizer의 이득은 1.2B에서 약 1.1배로 줄어든다(Fantastic)
- 함께 넘길 대상: 목적은 정보 전달(본인 학습용 레퍼런스)
- 서사 표: 논문별 다섯 박자와 원문 근거 위치는 같은 폴더의 `narrative.md` 2절이 정본이다. 계보 화살표와 연결 판정은 3절, 통념 장은 4절, 장 구성은 5절 B안(46장, 사용자 승인 2026-12-22)을 따른다. 서사 표에 없는 동기는 화면에 쓰지 않는다

### 구성 지침

- 공통 원칙은 `series/transformer/decks/PRINCIPLES.md`를 모두 따른다. 특히 "## 논문 서사"와 "### 이 시리즈의 적용": 논문마다 ①② 첫 장 화면, ④⑤ 마지막 장 화면(cue가 아니라 본문), 논문당 2~3장, 장 제목은 "무엇이 막혀서 무엇을 바꿨더니 무엇이 됐다", 원문에 동기가 없으면 "원문에 동기 없음", 통제 비교가 없으면 "통제 비교 없음"과 headline · 조건.
- 구현 헬퍼와 수준 기준은 논문 서사로 만든 deck(가장 최근 `../12-low-precision/`, `../07-ffn-moe/`, 파일럿 `../10-speculative-decoding/`, `../03-linear-attention-ssm/`)의 `deck.src.js`, `deck.html`, `render/`다. `drv()`, `ML`, `KT()`, 비용 카드, 파란색 정의(`--blue`, `--bs`, `.bl`, 사용자 승인 예외), 계보도의 "남은 한계" 라벨 화살표, 점선 출처 상자, "채택" 칩을 그대로 가져다 쓴다.
- 장 구성(narrative.md 5절 B안, 46장):
  1. 표지 · 결론 · 동기 2장 · 계보도 · 통일 표기(6장). 동기 1: optimizer가 정하는 방향 · 크기 · 상태(예: 길쭉한 2차 손실에서 SGD 지그재그 대 정규화 step). 동기 2: 상태 메모리(파라미터당 상태 수: Adam m·v 2개, Adafactor 행·열 합, Muon m 1개)와 같은 loss에 드는 FLOPs(Moonlight 52%). 통일 표기: W ∈ ℝ^{m×n}, G, M(momentum), ΔW = −η · P(M), P = 원소별 정규화 / Kronecker 전처리 / 직교화
  2. 원소별 적응(9장): Adam 3 → AdamW 3(통념 단독 장: "L2 정규화 = weight decay") → Adafactor 3
  3. 행렬 전처리(5장): Shampoo 3 → SOAP 2
  4. 직교화(13장): Old Optimizer New Norm 2(제목 통념 형식: "근사 2차 방법 → 노름별 steepest descent") → Muon 3 → Moonlight 3 → Kimi K2 MuonClip 3 → DeepSeek-V4 2
  5. 학습률 스케일링 · 재평가(7장): μP 3(첫 장 제목 통념 형식: "최적 HP는 폭에 무관") → WSD 2 → Fantastic 2(통념 단독 장: "AdamW보다 1.4~2배 빠르다")
  6. 정리(6장): 요약표 2장(선택 논문은 "같은 갈래 (선택)" 열에 갈래별로), 비용 격자 1장(상태 수, 추가 FLOP, 분산 통신), 2026 채택 현황 1장, 한계와 다음 계보 1장(다음 deck "14 Looped Transformer"로 한 줄), 마무리
- 계보도: narrative.md 3절 표의 화살표와 라벨을 그대로 쓴다. PASS 화살표에는 앞 논문의 ⑤ 라벨, 다른 곳에서 온 문제는 점선 출처 상자(AdaGrad · RMSProp ⇢ Adam, full-matrix AdaGrad · 대각 근사 ⇢ Shampoo, 규모 확대에서 새로 관찰 ⇢ Kimi K2, 통념 ⇢ μP, cosine T = S ⇢ WSD), 채택(Anthology → Muon, Moonlight → K2, Moonlight → V4, μP → WSD)은 "채택" 라벨이나 칩. K2 ⇢ V4 화살표는 그리지 않는다.
- 통일 그림: 모든 방법 장은 같은 "update 행렬 그림"(m×n 작은 행렬, 예: 4×3, 실제 숫자)과 "특이값 막대"(P가 특이값 분포를 어떻게 바꾸나)를 쓰고, 방법마다 바뀐 부분만 강조한다. 상태 메모리는 파라미터당 칸 그림(m, v, 행 합, 열 합, L, R)으로 같은 틀에 그린다.
- 시각화 방향: 시간축은 학습 step(bias correction 크기, max logit 곡선, WSD 학습률 곡선)과 NS 반복 횟수(특이값이 1로 모이는 모습)다. 구체 예시(작은 행렬의 실제 특이값, 2차원 손실 등고선)를 쓰고 각주에 계산식을 적는다. 직접 계산한 시뮬레이션은 "예시"로 밝힌다.
- 수치가 그림에만 있는 결과(Adam VAE ablation, AdamW 격자, Shampoo 수렴, Muon 1.5B 곡선, Moonlight weight decay, K2 0.5B/3B, WSD 대 cosine, Fantastic 크기별 배수)는 값을 지어내지 않고 "원문 그림, 수치 미기재"로 조건과 방향만 쓴다. Fantastic의 크기별 값은 원문 문장의 1.4배 · 약 1.3배 · 약 1.1배만 쓴다.
- 분산 구현(ZeRO 배정, Dion 통신)은 방법의 기여가 아닌 한 다루지 않는다. 비용 카드는 상태 메모리나 FLOP을 바꾸는 장(Adafactor, Shampoo, SOAP, Muon)에만 붙인다.

## 사실

경로 약어: N = 같은 폴더의 `narrative.md`(원문으로 확인한 서사 표, 절 · 표 번호 포함), R = `series/transformer/research/13-optimizer.md`(조사 파일, 2026-12-22 원문 대조로 정정함), V = `<vault>/`(vault 루트). 모든 행은 arXiv 원문이나 공식 페이지로 다시 확인한다. N 2절의 각 칸도 사실과 같이 원문으로 판정한다.

| 사실 | 값과 조건 | 얻은 방법 |
|---|---|---|
| Adam (2014, arXiv:1412.6980) | ①②③④⑤. 기본값 α 0.001, β₁ 0.9, β₂ 0.999, ε 1e−8. 실험 결과는 그림에만 | N 2절, 원문 §1 · §2.1 · §3 · §5 · §6 · Algorithm 1 |
| AdamW (2017, arXiv:1711.05101) | ①②③④⑤. 통념 문장(Abstract, §2), 상대 15%(§4.4), λ에는 η_t만 곱함 | N 2절, 원문 Abstract · §1 · §2 · §4 · §5 · Algorithm 2 |
| Adafactor (2018, arXiv:1804.04235) | ①②③④⑤. Table 2 값, §4.1 본문 값은 표와 어긋남 | N 2절, 원문 §1 · §3 · §4.1 · §5~§10 · Table 1 · 2 |
| Shampoo (2018, arXiv:1802.09568) | ①②③④⑤. 통제 비교 없음, step 속도 표만 | N 2절, 원문 §1.1~§1.2 · Algorithm 1 · §5 · §6 · Table 1 |
| SOAP (2024, arXiv:2409.11321) | ①②③④⑤. AdamW 대비 반복 40% 이상 · wall-clock 35% 이상(360m · 660m, f = 10) | N 2절, 원문 Abstract · §1 · Claim 1 · Alg.3~4 · §5~§7 · §9 |
| Old Optimizer New Norm (2024, arXiv:2409.20325) | ①②③④⑤. Prop.2 · 5, 실험 없음 | N 2절, 원문 Abstract · Prologue · Prop.1~5 · 부록 A |
| Muon (2024, Keller Jordan 블로그) | ①②③④⑤. NS5 계수 (3.4445, −4.7750, 2.0315), NanoGPT 1.35배, 1.5B 10 대 13.3 8xH100-시간, 추가 FLOP 0.7% · 0.5% | N 2절, https://kellerjordan.github.io/posts/muon/ |
| Moonlight (2025, arXiv:2502.16982) | ①②③④⑤. Table 1 (2.812 / 2.789 / 2.789), 52% FLOPs, Table 4, Table 6 | N 2절, 원문 Abstract · §1 · §2.2 · Table 1 · 3 · 4 · 6 · §5 |
| Kimi K2 MuonClip (2025, arXiv:2507.20534) | ①②③④⑤. max logit > 1000(9B 활성 · 53B MoE), τ = 100, 15.5T zero spike, 12.7% head, 0.5B/3B 통제 비교 | N 2절, 원문 §2.1 · Algorithm 1 · 부록 D · E |
| DeepSeek-V4 Muon (2026, arXiv:2606.19348) | ①②③④⑤. 원문에 동기 없음, NS 8 + 2회, RMS 0.18, QK-Clip 미사용(Liu 2025로 인용), 통제 비교 없음 | N 2절, 원문 §2.4 · Algorithm 1 · §4.2.2 · §4.2.3 · §6 |
| μP / TP5 (2022, arXiv:2203.03466) | ①②③④⑤. 최적 LR 약 10배 이동(MLP 256 → 8192), Table 3, Table 4, GPT-3 6.7B 7% | N 2절, 원문 §3 · §5 · Table 1 · 3 · 4 · 7 · §11 |
| MiniCPM WSD (2024, arXiv:2404.06395) | ①②③④⑤. cosine T = S, decay 10% 충분 · 2.5% 부족 | N 2절, 원문 §4.1~§4.5 · 식 (1) · §6.3 |
| Fantastic (2025, arXiv:2509.02046) | ①②③④⑤. 상한 1.4배, 300M · 520M 약 1.3배, 1.2B 약 1.1배, 1.2B 위 미검증 | N 2절, 원문 Abstract · §1 · §2 · §3 · §4.1 · §6 |
| Kimi K3 Per-Head Muon (후보) | Q · K · V momentum을 head 차원으로 나눠 head별 NS, K2 weight clipping 유지, 통제 비교 없음 | https://github.com/MoonshotAI/Kimi-K3/blob/main/k3_tech_report.pdf §2.5 |
| 2026 채택 현황 | DeepSeek-V4(Muon + AdamW, 2단계 NS), Kimi K2(MuonClip, WSD), Kimi K3(Per-Head Muon, cosine), GLM-4.5(embedding · bias · RMSNorm 외 Muon, NS 5회, momentum 0.95), GLM-5(Muon Split), DeepSeek-V3(warmup → 상수 → cosine) | R 2절 · 3.3 · 3.4절, V `Models/Moonshot/Kimi-k-2.md`, V `Models/Moonshot/Kimi-K3-Open-Frontier-Intelligence.md`, V `Models/ZAI/GLM-4.5.md`, V `Models/ZAI/GLM-5-from-Vibe-Coding-to-Agentic-Engineering.md`, V `Models/DeepSeek/DeepSeek-V3.md`, 각 원문 |
| 상태 메모리 예시 | 파라미터 n×m 행렬 하나당 Adam 상태 2nm, Adafactor nm + n + m(β₁ > 0일 때 momentum nm 포함, β₁ = 0이면 n + m), Shampoo m² + n² + momentum, Muon nm | 직접 계산(각주에 식), 근거 arXiv:1804.04235 §1 · §3, arXiv:1802.09568 §1.1 |

## 비교

없음

## 결정과 남은 일

- 대화에서 정한 것: 계보 deck은 하나씩 순서대로 만든다. 12 Low Precision이 2026-12-22 승인 · 커밋됐다. 이 deck은 새로 만들며, 사용자는 2026-12-22 narrative.md 5절 B안(46장, 핵심 13편, 통념 단독 장 AdamW · Fantastic)을 승인했다. 조사 파일 6절의 사용자 결정(2026-12-21)대로 Kimi K2 MuonClip을 이 deck에서 다룬다.
- 계보도 화살표는 narrative.md 3절 판정을 따른다(PASS 8, 점선 출처 5, 채택 4). Kimi K2의 ①은 Moonlight의 한계가 아니라 규모 확대에서 새로 관찰한 현상이라고 화면에 밝힌다. DeepSeek-V4의 Muon 채택은 "원문에 동기 없음"으로 밝히고, QK-Clip을 Moonlight로 잘못 인용한다는 점과 RMSNorm으로 대체했다는 점을 V4 장에 쓴다.
- Fantastic(1.2B까지 약 1.1배)과 Moonlight(1.5B까지 같은 loss에 약 52% FLOPs)는 결론이 다르고 Fantastic 원문은 이 차이를 다루지 않는다. Fantastic 근거 장 ⑤에 두 결과를 조건과 함께 나란히 적고 원인을 지어내지 않는다.
- 조사 파일 정정 13건(narrative.md 6절)은 조사 파일에 반영했다. 화면에는 정정된 값을 쓴다.
- 미확인(화면에 그 주장이 있을 때만 각주에 짧게): 그림에만 있는 수치 전부, DeepSeek-V4 0.18의 근거, Adafactor의 T5 · PaLM 채택.

## 참고

- 조사 파일: R
- 서사 표: N
- 공통 원칙과 앞 deck: `../PRINCIPLES.md`, `../12-low-precision/`, `../07-ffn-moe/`, `../10-speculative-decoding/`, `../03-linear-attention-ssm/`
