# 인수인계: deck-html, Low Precision(Mixed Precision Training에서 NVFP4 · 저정밀 RL까지)

## 산출물

- 종류: deck-html
- 저장 경로: 이 brief와 같은 폴더(`series/transformer/decks/12-low-precision/`)의 `deck.src.js`, `deck.js`, `deck.html`, 렌더 묶음 `render/`. deck 제목은 "Low Precision", 날짜는 2026-12-22
- 독자: 사용자 본인(LLM post-training 연구자). 부동소수점이 부호·지수·가수로 이뤄진다는 것, BF16 학습, verl로 RL을 돌린다는 것, rollout과 learner가 다른 엔진이라는 것은 안다. 형식별 비트 배치와 표현 범위, scale을 붙이는 단위(텐서 → 블록 → 16원소)의 세대 변화, FP8·MXFP8·NVFP4 학습 recipe, weight-only PTQ와 QAT, RL의 training-inference mismatch와 그 보정(TIS, FP16, 정밀도 흐름 통일, score centering)은 이 deck으로 익힌다
- goal:
  1. bit 수를 줄이면 메모리와 tensor core 처리량을 얻는 대신 범위(지수)와 간격(가수)을 잃는다는 동기에서 출발해, 학습 형식 · 추론 양자화 · RL mismatch 세 갈래를 계보도로 설명할 수 있다
  2. 각 방법이 "x = s · q"에서 무엇을 바꿨는지(형식, scale 단위, scale 결정 시점, 반올림, 학습 방식) 같은 그림으로 말하고, 각 논문이 왜 나왔고 무엇으로 입증했는지 답할 수 있다
  3. 2026년 말 프런티어 구성(DeepSeek-V3/V4 FP8 · FP4 QAT, Nemotron 3 NVFP4, gpt-oss MXFP4, verl FP8 rollout)과 RL에서 저정밀 rollout을 쓸 때의 위험과 보정 선택지를 답할 수 있다
- 결론: 저정밀 계보는 원소당 bit를 줄여 처리량과 메모리를 얻고, 그 대가로 줄어든 범위와 간격을 scale로 메운다. scale을 붙이는 단위는 FP16의 전역 loss scale 하나 → FP8의 텐서당 scale(delayed scaling) → DeepSeek-V3의 1×128 · 128×128 블록 → MX의 32원소 → NVFP4의 16원소로 계속 잘아졌다. 추론에서는 weight-only PTQ(GPTQ · AWQ)에서 배포 형식 그대로 학습하는 QAT(DeepSeek-V4)로 갔다. RL에서는 rollout과 learner의 수치 차이가 on-policy를 깨므로, 비율 보정(TIS) → 형식 교체(FP16) → 정밀도 흐름 통일(Jet-RL) → drift를 덧셈으로 상쇄(score centering)로 이어졌다
- 함께 넘길 대상: 목적은 정보 전달(본인 학습용 레퍼런스)
- 서사 표: 논문별 다섯 박자와 원문 근거 위치는 같은 폴더의 `narrative.md` 2절이 정본이다. 계보 화살표와 연결 판정은 3절, 통념 장은 4절, 장 구성은 5절 B안(54장, 사용자 승인 2026-12-22)을 따른다. 서사 표에 없는 동기는 화면에 쓰지 않는다

### 구성 지침

- 공통 원칙은 `series/transformer/decks/PRINCIPLES.md`를 모두 따른다. 특히 "## 논문 서사"와 "### 이 시리즈의 적용": 논문마다 ①② 첫 장 화면, ④⑤ 마지막 장 화면(cue가 아니라 본문), 논문당 2~3장, 장 제목은 "무엇이 막혀서 무엇을 바꿨더니 무엇이 됐다", 원문에 동기가 없으면 "원문에 동기 없음", 통제 비교가 없으면 "통제 비교 없음"과 headline · 조건.
- 구현 헬퍼와 수준 기준은 논문 서사로 재구성한 deck(가장 최근 `../07-ffn-moe/`, 파일럿 `../10-speculative-decoding/`, 그리고 `../03-linear-attention-ssm/`)의 `deck.src.js`와 `deck.html`, `render/`다. `drv()`, `ML`, `KT()`, 비용 카드, 파란색 정의(`--blue`, `--bs`, `.bl`, 사용자 승인 예외), 계보도의 "남은 한계" 라벨 화살표와 점선 출처 상자, "채택"·"부품" 라벨을 그대로 가져다 쓴다.
- 장 구성(narrative.md 5절 B안, 54장):
  1. 표지 · 결론 · 동기 2장 · 계보도 · 통일 표기(6장). 동기 1: bit를 줄이면 얻는 것(파라미터당 byte, 671B weight 예시, H100 BF16 대 FP8 처리량 2배, GB300 NVFP4 최대 6배). 동기 2: 잃는 것(지수 bit = 범위, 가수 bit = 간격, 같은 수직선 위 FP32 · FP16 · BF16 · E4M3 · E5M2 · E2M1). 통일 표기: x ≈ s · q, s = amax / q_max, 블록 크기 b(텐서 전체 · 1×128 · 128×128 · 32 · 16), scale 형식(FP32 · E8M0 · E4M3)
  2. 학습 형식 갈래(21장): Mixed Precision Training 3 → BF16 2 → FP8 Formats 3 → TE delayed scaling 2 → DeepSeek-V3 FP8 3 → OCP MX 2 → MXFP8 recipe 2(근거 장 제목: "관행: gradient는 범위가 넓어 E5M2 → 32원소 블록 scale에서는 E4M3") → NVFP4 3
  3. 추론 양자화 갈래(8장): GPTQ 3 → AWQ 3(통념 단독 장: weight 크기 대 activation 크기) → DeepSeek-V4 FP4 QAT 2
  4. RL mismatch 갈래(14장): TIS + FlashRL 3 → FP16 RL 3(통념 단독 장: BF16이 사실상 표준 · mismatch는 알고리즘으로) → FP8-RL 2 → Jet-RL 3(근거 장 제목: "통념: 보정 없는 FP8 cast · TIS면 충분 → 16K에서 20 step 만에 붕괴") → Score Centering 3
  5. 정리(6장): 요약표 2장(형식 · 추론 / RL, 선택 논문은 "같은 갈래 (선택)" 열에 갈래별로), 비용 격자 1장(형식별 원소 bit · scale 오버헤드 bit · byte/param), 2026 채택 현황 1장, 한계와 다음 계보 1장(optimizer state · master weight 저정밀화는 "13 Optimizer" deck으로 한 줄), 마무리
- 계보도: narrative.md 3절 표의 화살표와 라벨을 그대로 쓴다. 실선 PASS 화살표에는 앞 논문의 ⑤ 라벨, 다른 곳에서 온 문제는 점선 출처 상자(연산량 감소 요구 ⇢ FP8 Formats, RTN · OBQ ⇢ GPTQ, Kimi K2 Thinking 블로그 ⇢ DeepSeek-V4 QAT, 학습·rollout 엔진 분리 설계 ⇢ TIS, rollout 시간 80% ⇢ FP8-RL, 통념 "BF16이 표준" ⇢ FP16 RL), 채택 화살표(MXFP8 → NVFP4, V3 FP8 → V4, MX → V4, TIS → FP8-RL, V3 FP8 → FP8-RL · Jet-RL)에는 "채택" 라벨. BF16 → FP8 실선, FP8-RL ↔ Jet-RL 화살표는 그리지 않는다. 갈래가 셋이라 계보도가 넘치면 갈래별로 장을 나눠도 된다(장 수는 정리 묶음 안에서 맞춘다).
- 통일 그림: 모든 형식 장은 같은 "로그 축 수직선"(표현 가능한 값 범위와 간격, 값 분포 히스토그램)과 같은 "scale 격자"(행렬 위에 scale 하나가 덮는 칸을 색칠)를 쓰고, 방법마다 바뀐 칸만 강조한다. RL 장은 같은 "sampler · learner 두 엔진 그림"(π_sampler, π_learner, weight sync, 정밀도 표시)을 쓰고 방법마다 바뀐 곳만 강조한다.
- 시각화 방향: 시간축은 학습 step(loss scale · amax 이력 · RL 붕괴 곡선)과 GEMM의 K 축(누산 승격)이다. 구체 예시(값 8개짜리 작은 블록, 실제 숫자로 scale과 양자화 값을 계산)를 쓰고 각주에 계산식을 적는다. 직접 계산한 시뮬레이션은 "예시"로 밝힌다.
- 수치가 그림에만 있는 결과(NVFP4 Fig.4 ablation, MXFP8 Fig.4b · Fig.5, TIS 블로그 정확도, FP8-RL TIS on/off)는 값을 지어내지 않고 "원문 그림, 수치 미기재"처럼 조건과 방향만 쓴다.
- 시스템 구현(weight sync 통신, DeepGEMM 커널 세부)은 방법의 기여가 아닌 한 다루지 않는다. 비용 카드는 방법 자체가 바이트 · 처리량을 바꾸는 장에만 붙인다.

## 사실

경로 약어: N = 같은 폴더의 `narrative.md`(원문으로 확인한 서사 표, 절 · 표 번호 포함), R = `series/transformer/research/12-low-precision.md`(조사 파일, 2026-12-22 원문 대조로 정정함), V = `<vault>/`(vault 루트). 모든 행은 arXiv 원문(PDF 또는 HTML)이나 공식 페이지로 다시 확인한다. N 2절의 각 칸도 사실과 같이 원문으로 판정한다.

| 사실 | 값과 조건 | 얻은 방법 |
|---|---|---|
| H100 SXM 처리량 | BF16 Tensor Core 1,979 TFLOPS, FP8 3,958 TFLOPS, 둘 다 "With sparsity" 표기. dense는 절반(989 · 1,979). 메모리 대역폭 3.35 TB/s | https://www.nvidia.com/en-us/data-center/h100/ 사양 표 |
| NVFP4 처리량 (GB300) | NVFP4는 BF16보다 bit가 3.6배 적고 GB300에서 최대 6배 빠름 | Thinking Machines "End-to-End 4-Bit Training" 블로그(2026-11-13) Introduction |
| weight byte 예시 | 671B × 2 byte = 1,342 GB(BF16), 671 GB(FP8), 671B × 4.25 / 8 ≈ 356 GB(MXFP4). MXFP4 4.25 bit = (32 × 4 + 8) / 32, NVFP4 4.5 bit = (16 × 4 + 8) / 16 + 텐서당 FP32 하나 | 직접 계산(각주에 식). 671B는 DeepSeek-V3 총 파라미터(arXiv:2412.19437 Abstract) |
| 형식 비트 배치 | FP32 (1, 8, 23), FP16 (1, 5, 10) 최대 65,504 · 최소 subnormal 2⁻²⁴, BF16 (1, 8, 7) 최대 3.38e38 · subnormal 없음 | arXiv:1905.12322 Table 1, arXiv:1710.03740 §3.1~3.2 |
| FP8 형식 | E4M3 bias 7, 최대 448, 최소 subnormal 2⁻⁹, infinity 없음(없으면 최대 240). E5M2 bias 15, 최대 57,344, 최소 subnormal 2⁻¹⁶ | arXiv:2209.05433 Table 1, §3.1 |
| E2M1 · E8M0 | E2M1 값 {0, 0.5, 1, 1.5, 2, 3, 4, 6}, E8M0은 2의 거듭제곱 scale | arXiv:2310.10537 Table 1, arXiv:2509.25149 §2 |
| Mixed Precision Training (2017, arXiv:1710.03740) | ①②③④⑤ | N 2절, 원문 §3.1~§3.3 · Table 2 · Fig.2~5 |
| BF16 study (2019, arXiv:1905.12322) | ①②③④⑤. 통제 비교 없음, 에뮬레이션 | N 2절, 원문 Abstract · §1 · §3 · Table 1 · Table 2 |
| FP8 Formats (2022, arXiv:2209.05433) | ①②③④⑤. ①은 "원문에 앞 형식의 실패 동기 없음(연산량 감소)" | N 2절, 원문 §1 · §2 · §4.1 · §4.3 Fig.2 · Table 2 · Table 4 |
| TE delayed scaling (NVIDIA 문서) | ①②③④⑤. amax_history_len 기본 1024, margin 0, HYBRID. 통제 비교 없음 | N 2절, GitHub NVIDIA/TransformerEngine `docs/examples/fp8_primer.ipynb` · `transformer_engine/common/recipe/__init__.py`, NVIDIA 블로그 "Per-Tensor and Per-Block Scaling Strategies for Effective FP8 Training" |
| DeepSeek-V3 FP8 (2024, arXiv:2412.19437 §3.3) | ①②③④⑤. H800 약 14bit 누산, K = 4096 예비 시험 2%, 0.25% 미만(16B 1.33T · 230B 약 0.9T), 128×128 Dgrad 발산 | N 2절, 원문 §3.3.1~§3.3.2 Fig.7 · §3.5.2 · 부록 B.1 Fig.10 · B.2 |
| OCP MX (2023, arXiv:2310.10537) | ①②③④⑤. 1.5B MXFP6 2.74 → 2.75 | N 2절, 원문 §1 · §3 Alg.1 · §4.5 Table 7 · 8 |
| MXFP8 recipe (2025, arXiv:2506.08027) | ①②③④⑤. 내림 → 올림, gradient E4M3, 8B 15T 0.50% 미만, 에뮬레이션 | N 2절, 원문 §3.1 Fig.2 · §3.2.2 Fig.4b · §3.3 Alg.1 Fig.5 · §5 |
| NVFP4 (2025, arXiv:2509.25149) | ①②③④⑤. MXFP4는 36% 더 많은 token, 12B 10T MMLU-Pro 62.62 대 62.58, MBPP+ 59.11 대 55.91, BF16 linear 16% | N 2절, 원문 §2 · §3 Table 2 · §4.0~§4.4 · §5 Fig.6 · §6 · 부록 B |
| GPTQ (2022, arXiv:2210.17323) | ①②③④⑤. OPT-175B 8.34 / RTN4 10.54 / GPTQ4 8.37 / RTN3 7.3e3 / GPTQ3 8.68 | N 2절, 원문 §1 · §3 · §4 · §6 · Table 2 · 3 |
| AWQ (2023, arXiv:2306.00978) | ①②③④⑤. Table 1 1% 열 activation 11.39 · weight 22.37 · 무작위 24.23(OPT-6.7B INT3-g128, FP16 10.86, RTN 23.54) | N 2절, 원문 §1 · §2 · §3.1~§3.2 · Table 1~4 · Fig.3 · Fig.8 |
| DeepSeek-V4 FP4 QAT (2026, arXiv:2606.19348) | ①②③④⑤. 원문에 동기 없음(배포 효율만), 통제 비교 없음, 99.7% recall · 2배 | N 2절, 원문 §1 · §5.2.1 · §6 |
| Kimi K2 Thinking INT4 QAT (2025.11, 후보) | "thinking models use excessive decoding lengths, and thus quantization often results in substantial performance drops", INT4 weight-only QAT, 약 2배 생성 속도, 통제 비교 없음 | https://www.kimi.com/blog/kimi-k2-thinking.html Inference Efficiency 절 |
| TIS + FlashRL (2025 블로그 두 편) | ①②③④⑤. 같은 BF16에서 최대 차이 1.0(Qwen2.5-32B DAPO), C 값은 블로그에 없음 | N 2절, https://fengyao.notion.site/off-policy-rl , https://fengyao.notion.site/flash-rl |
| FP16 RL (2025, arXiv:2510.26788) | ①②③④⑤. BF16 GRPO 73% · 84%에서 붕괴, token-TIS 82% · 88% 붕괴, seq-MIS 95% · AIME24 34%, FP16 99% · 39%, KL 7.64 대 0.32 | N 2절, 원문 §1 · §2.2 · §3.3~§3.5 Fig.2 · §4.1 Fig.3 · §6.1 |
| FP8-RL (2026, arXiv:2601.18150) | ①②③④⑤. rollout 44%(20% + 38%), MoE BF16 학습 + FP8 rollout 약 700 step KL > 5 붕괴, C = 2 | N 2절, 원문 Abstract · §1 · §2.1~§2.4 |
| Jet-RL (2026, arXiv:2601.14243) | ①②③④⑤. Table 2~4 값, 16K 20 step 붕괴, 모델 이름 불일치(Fig.3 캡션 대 §3.3) | N 2절, 원문 Abstract · §1 · §3.2~§3.3 · §4 · Table 2~4 · §5.3 |
| Score Centering (2026, arXiv:2609.20807) | ①②③④⑤. INT8 W/A + INT4 KV에서 SC 30% · TIS 12% · 나머지 5% 미만(Qwen3-30B-A3B-Base, 800 step) | N 2절, 원문 §1 · §2.1 · §4 · §4.1 · Fig.1 · §5.4 · §6 |
| 2026 채택 현황 | DeepSeek-V3/V4(FP8 학습 · MXFP4 expert QAT), Nemotron 3 Super · Ultra(NVFP4 사전학습), gpt-oss(MoE weight MXFP4 4.25bit, 120B가 80GB GPU 한 장), Kimi K3(MXFP4 · MXFP8 QAT), Thinking Machines(NVFP4 forward · MXFP8 backward를 사전학습부터 RL까지), verl FP8 rollout | R 3.2 · 3.4절, V `Models/Nemotron/Nemotron-3-Super.md`, V `Models/OpenAI/GPT-oss.md`, V `Models/Moonshot/Kimi-K3-Open-Frontier-Intelligence.md`, 각 원문 |

## 비교

없음

## 결정과 남은 일

- 대화에서 정한 것: 계보 deck은 하나씩 순서대로 만든다. 앞 deck 열 개가 논문 서사 원칙으로 재구성돼 커밋됐다(2f439255 등). 이 deck은 새로 만들며, 사용자는 2026-12-22 narrative.md 5절 B안(54장, 핵심 16편, 통념 단독 장 AWQ · FP16 RL)을 승인했다.
- 계보도 화살표는 narrative.md 3절 판정을 따른다(PASS 9, 점선 출처 5, 채택 5). FP8-RL과 Jet-RL은 같은 달에 나왔고 서로 인용하지 않아 화살표를 그리지 않고, 두 논문의 결론이 같다는 점은 Jet-RL 장에 적는다.
- DeepSeek-V4 QAT 장은 "원문에 동기 없음"을 화면에 밝히고, PTQ 열화 동기는 Kimi K2 Thinking 블로그 출처로 점선 상자에 둔다. vault 노트의 "FP4 양자화 실패 → NaN" 서술은 원문에 없으므로 쓰지 않는다.
- 조사 파일 정정 12건(narrative.md 6절)은 조사 파일에 반영했다. 화면에는 정정된 값을 쓴다.
- 미확인(화면에 그 주장이 있을 때만 각주에 짧게): 그림에만 있는 수치 전부, MX 논문의 학습 token 수, Score Centering 후속 인용.

## 참고

- 조사 파일: R
- 서사 표: N
- 공통 원칙과 앞 deck: `../PRINCIPLES.md`, `../07-ffn-moe/`, `../10-speculative-decoding/`, `../03-linear-attention-ssm/`
