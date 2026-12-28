# 인수인계: deck-html, Parallelism A: Data / Tensor·Sequence Parallelism(DDP에서 Generalized TP까지)

## 산출물

- 종류: deck-html
- 저장 경로: 이 brief와 같은 폴더(`series/transformer/decks/11a-parallelism-dp-tp/`)의 `deck.src.js`, `deck.js`, `deck.html`, 렌더 묶음 `render/`. deck 제목은 "Parallelism A: Data / Tensor", 날짜는 2026-12-22. 폴더에 있는 기존 `deck.src.js`·`deck.js`·`deck.html`·`render/`는 새 원칙 이전 판이라 처음부터 다시 만들어 덮어쓴다(헬퍼 코드는 재사용 가능)
- 독자: 사용자 본인(LLM post-training 연구자). 학습 루프(forward·backward·optimizer step), mixed precision, Adam 상태는 안다. verl·Megatron에서 DP·TP·FSDP 설정을 써 봤지만, 각 방법이 왜 나왔고 무엇을 나누며 그 대가로 어떤 collective를 언제 얼마나 치르는지, 통신을 연산 뒤에 숨기는 방법은 이 deck으로 익힌다. PP·EP는 Parallelism B deck, CP·통합·자동화는 Parallelism C deck이 맡는다
- goal:
  1. 학습 상태(param당 16 B + activation)가 GPU 한 장을 넘는다는 동기와 collective 비용 모델(all-reduce = reduce-scatter + all-gather, ring rank당 2(p−1)/p·M)에서 출발해, DP 갈래와 TP/SP 갈래를 계보도로 설명하고 화살표마다 앞 방법의 어떤 한계가 다음 방법을 낳았는지 말할 수 있다
  2. 핵심 9개 방법마다 ①무엇이 막혔나 ②왜 이 방법이 되나 ④무엇으로 입증했나(조건 포함)에 답하고, 무엇을 몇 조각으로 나누고 어떤 collective를 언제 치르는지 같은 그림(GPU 격자·collective 그림·메모리 막대·타임라인)으로 말할 수 있다
  3. 통신을 GEMM 뒤에 숨기는 방법(DDP bucket, FSDP prefetch, 분해형 overlap, Flux)과 2026년 일반화(GTP)가 각각 어디서 막혔는지 답할 수 있다
- 결론: DP 갈래는 batch를 나누고 gradient를 all-reduce하는 DDP에서 출발해, rank마다 복제하던 optimizer 상태·gradient·파라미터를 나눠(ZeRO, FSDP, FSDP2) 메모리를 줄이는 대신 파라미터 all-gather를 더 치렀다. TP 갈래는 weight 행렬을 column·row로 짝지어 나눠 layer당 forward all-reduce 2회만 남기고(Megatron), 복제되던 LayerNorm·dropout activation을 sequence로 나눠 같은 통신량에 activation을 1/t로 줄였다(SP). 두 갈래 모두 collective를 연산 뒤에 숨기는 쪽(bucket·prefetch, chunk 분해 → tile 융합)으로 갔고, 2026년 GTP가 linear layer에서 두 갈래를 "X·W 중 무엇을 나누고 무엇을 all-gather로 되살리나"의 선택으로 접었다. PP는 그 틀 밖에 남아 Parallelism B로 넘어간다
- 함께 넘길 대상: 목적은 정보 전달(본인 학습용 레퍼런스)

### 구성 지침

- 공통 원칙은 `../PRINCIPLES.md`를 모두 따른다. 특히 "## 논문 서사" 절과 "### 이 시리즈의 적용"이 다른 절보다 우선한다. 수준과 구현 헬퍼의 기준은 이 원칙으로 재구성해 커밋한 `../10-speculative-decoding/`(파일럿)과 `../07-ffn-moe/`의 `deck.src.js`·`deck.html`·`render/`다. 헬퍼(`drv()`, `ML`, `KT()`, 비용 카드, 파란색 변수)는 거기서 가져온다.
- **서사 표는 `narrative.md` 1절**이다(논문마다 ①~⑤, 칸마다 원문 위치). 화면의 ①②④⑤ 문장은 이 표에서만 가져오고, 표에 없는 동기는 쓰지 않는다. 계보도 화살표와 라벨은 `narrative.md` 2절 표 그대로, 통념 장은 3절 1순위(SP), 정정은 5절을 반영한다.
- 다섯 박자 배치: 논문마다 첫 장 화면 본문에 ①②, 마지막 장 화면 본문에 ④⑤. cue가 아니라 본문. 장 제목은 "무엇이 막혀서 무엇을 바꿨더니 무엇이 됐다". ④는 통제 비교 우선, 없으면 화면에 "통제 비교 없음"과 headline·조건.
- Parallelism은 deck 셋(A·B·C)으로 나뉜다. 이 deck(A)이 세 deck이 함께 쓰는 통일 표기를 처음 정하므로 B·C가 그대로 이어 쓸 수 있게 헬퍼로 깔끔히 만든다(사용자 결정 2026-12-21): "GPU 격자"(GPU 칸 안에 그 rank가 가진 파라미터·gradient·optimizer 상태·activation 조각을 색 블록으로), "collective 그림"(rank 사이 화살표, 보내는 조각, 통신량 식), "메모리 막대"(rank당 메모리를 파라미터·gradient·optimizer·activation으로 쌓은 막대), "타임라인"(연산과 통신 막대가 겹치는 모습). 방법마다 바뀐 칸만 강조한다.
- 표기 주의: Megatron의 f·g(f: forward identity / backward all-reduce, g: 반대)와 SP 논문의 g·ḡ(all-gather / reduce-scatter)는 기호가 겹친다. deck 안에서 한 관례로 통일하고 각주에 원문 기호를 적는다.
- 시각화: 시간축은 forward·backward·step 진행과 통신 겹침(steps로). 구체 예시(p = 4 rank, 작은 행렬, 예시 모델의 실제 GB)로 계산하고 각주에 식. 하드웨어 수치는 공식 사양 값만.

### 장 구성(사용자 승인 2026-12-22, 확장안 40장)

| 묶음 | 장 | 내용 |
|---|---|---|
| 표지·결론 | 2 | |
| 동기 | 3 | ① param당 16 B와 7B 112 GB·70B 1,120 GB 대 H100 80 GB, ZeRO §3의 1.5B GPT-2(weight 3 GB, model states 24 GB 이상) ② 네 collective(all-gather·reduce-scatter·all-reduce·all-to-all) 4 rank 그림 ③ all-reduce = reduce-scatter + all-gather 유도와 ring rank당 2(p−1)/p·M |
| 계보도·통일 표기 | 2 | 화살표 8개에 narrative 2절 라벨. 선택 논문은 갈래 묶음으로 이름만. Mesh-TF ⇢ Megatron 점선 |
| DDP | 3 | ①②+bucket 유도 / backward 타임라인 그림 / ④⑤ |
| ZeRO | 3 | ①②+메모리 식 유도 / GPU 격자·메모리 막대·통신 2Ψ/2Ψ/3Ψ / ④⑤ |
| FSDP | 3 | ①②+unit peak 메모리 / unit 타임라인(prefetch, Hybrid Sharding) / ④⑤ |
| FSDP2 | 2 | ①②+flat 대 per-parameter 그림 / ④⑤ |
| DP 갈래 선택 논문 | 1 | narrative 1절 선택 표의 DP 7편, 갈래(메모리를 더 내림 / 통신 범위 줄임 / 컴파일러·규모·구조)별 ①② 한 줄 |
| Megatron-LM | 3 | ①②+GeLU 유도 / f·g 위치와 layer당 4회 그림 / ④⑤ |
| SP | 3 | ①②+activation 식 유도 / shape 띠 [s/t, h] ↔ [s, h/t] / 통념 장(④⑤) |
| 분해형 overlap | 2 | ①②+chunk 타임라인 / ④⑤(통제 비교 없음) |
| Flux | 3 | ①②(TE 효율 음수) / tile 융합 그림 / ④⑤ |
| TP overlap 선택 논문 | 1 | 선택 표의 TP 5편, 갈래(분해형 / 융합형·신호형)별 ①② 한 줄 |
| GTP | 3 | ①②+Table 1 유도 / GEMM 단위 발행 타임라인 / ④⑤(PP·EP는 B deck으로) |
| 정리 | 5 | 요약표 DP·TP 2장, 비용 격자, 2026 채택 현황, 한계와 다음 계보(PP·EP는 Parallelism B, CP는 C) |
| 마무리 | 1 | |
| 합계 | 40 | |

## 사실

경로 약어: N = 이 폴더의 `narrative.md`(서사 표, 원문 위치 포함), R = `../../research/11-parallelism.md`(조사 파일, 5절 정정 전). 원문 약어([DDP] 등)와 URL은 N 0절. 원문은 arXiv HTML·PDF로 읽을 수 있다(`curl -sL https://arxiv.org/pdf/<id>`). 화면 수치는 모두 원문에서 직접 확인한다.

| 사실 | 값과 조건 | 얻은 방법 |
|---|---|---|
| 핵심 9개의 ①~⑤ | N 1절 표 9개 | N 1절의 각 근거 위치(원문) |
| 선택 논문 12편 ①② | N 1절 "선택 논문" 표 | 각 arXiv 원문 초록·§1 |
| 계보도 화살표 8개와 라벨, 뺄 화살표 2개 | N 2절 | N 2절 근거 열(원문) |
| 통념 장 | SP: §1 "The standard approach … recompute them" → overhead 36% → 2%(530B·1T, Fig. 8), Table 4 | arXiv:2205.05198 §1, §6.2 |
| param당 16 B | 2Ψ + 2Ψ + KΨ, K = 12(mixed precision Adam) | arXiv:1910.02054 §3.1 |
| 1.5B GPT-2 예시 | fp16 weight 3 GB, model states 24 GB 이상, 32 GB GPU에서 학습 불가 | arXiv:1910.02054 §3 |
| 7B·70B 학습 상태 | 7B × 16 B = 112 GB, 70B × 16 B = 1,120 GB(activation 제외, 직접 계산 → 각주에 식) | 계산 |
| H100 HBM 용량 | H100 SXM 80 GB | NVIDIA H100 공식 사양 페이지 |
| ring all-reduce 통신량 | rank당 2(p−1)/p·M. ZeRO §7.1은 "ring" 대신 "reduce-scatter + all-gather, 각 Ψ, 합 2Ψ"로 씀. DDP 논문에는 통신량 서술 없음 | arXiv:1910.02054 §7.1, NCCL 공식 `nccl-tests` `doc/PERFORMANCE.md`(all-reduce bus bandwidth 계수 2(n−1)/n) |
| ZeRO 7.5B·N_d = 64 예시 | 120 → 31.4 → 16.6 → 1.9 GB | arXiv:1910.02054 §5.1~5.3, Fig. 1 |
| Megatron 효율 | 8-way MP만 77%, 512장(8 MP × 64 DP) 74%(초록 76%) | arXiv:1909.08053 §5.1 Fig. 5 |
| Flux end-to-end | A100 PCIe 128장 최대 1.24배, A100 NVLink 1.05배, H800 1.10배(Megatron-LM 대비) | arXiv:2406.06858 §5.2 |
| GTP headline·ablation | 13.03 model EFLOP/s(2T MoE, GB300 12,288장, 8K seq), C1·C2·C3 −12.2/−15.7/−8.3% | arXiv:2611.32057 §5.3 Table 4, §5.7 Fig. 20 |
| FSDP2 7% | Llama-7B, H100 8장, selective AC peak reserved 67.23% → 62.51%. full AC 33.82% → 32.64% | torchtitan PR #165, arXiv:2410.06511 B.1 |
| 2026 채택 현황 | R 3.1·3.2절 "채택 근거" 열 + N 정정 반영. 확인 못 한 채택은 화면에 쓰지 않음 | R, 각 공식 문서 |

## 비교

없음

## 결정과 남은 일

- 대화에서 정한 것: Parallelism은 A·B·C 셋으로 나눈다(2026-12-21). A의 묶음 다섯 개와 통일 표기 네 가지(2026-12-21). 논문 서사 원칙으로 처음부터 다시 만들고, 장 구성은 확장안 40장(2026-12-22). DDP → ZeRO는 노드를 "PyTorch DDP(v1.1, 2019 배포)"로 두고 "baseline으로 고침" 관계로 쓴다. 분해형 overlap은 Wang 2023과 TE userbuffers를 한 노드로 묶는다.
- 아직 모르는 것: Wang 2023 본문(ACM PDF 403, 초록만 확인), DDP Fig. 6~8의 batch, FSDP Fig. 6(a)의 GPU 장수·batch. 화면에 쓰면 "미확인"으로 짧게.
- 다음에 할 일: deck 승인 뒤 R을 N 5절대로 고쳐 deck 폴더와 함께 커밋. Parallelism B(PP·EP)는 이 deck의 통일 표기 헬퍼를 이어 쓴다.

## 참고

- 서사 표·정정: `narrative.md`
- 조사 파일: `../../research/11-parallelism.md`
- 공통 원칙과 기준 deck: `../PRINCIPLES.md`, `../10-speculative-decoding/`, `../07-ffn-moe/`
