# 인수인계: deck-html, Parallelism B: Pipeline / Expert Parallelism(GPipe에서 MegaMoE까지)

## 산출물

- 종류: deck-html
- 저장 경로: 이 brief와 같은 폴더(`series/transformer/decks/11b-parallelism-pp-ep/`)의 `deck.src.js`, `deck.js`, `deck.html`, 렌더 묶음 `render/`. deck 제목은 "Parallelism B: Pipeline / Expert", 날짜는 2026-12-22
- 독자: 사용자 본인(LLM post-training 연구자). 학습 루프, mixed precision, Adam 상태, 그리고 Parallelism A deck(DP·ZeRO·FSDP·TP·SP·GTP, collective 비용 모델)의 내용은 안다. verl·Megatron에서 PP·EP 설정을 써 봤지만, 각 schedule·통신 방법이 왜 나왔고 bubble과 all-to-all을 어떻게 계산 뒤로 숨기는지는 이 deck으로 익힌다. CP·통합·자동화는 Parallelism C deck이 맡는다
- goal:
  1. A deck이 넘긴 한계(TP는 NVLink 도메인에 갇히고 GTP는 PP를 틀 밖에 두며 EP는 조합 축으로 남음)와 PP·EP의 비용 모델(stage 경계 P2P와 bubble (p−1)/m, token all-to-all)에서 출발해, PP 갈래와 EP 갈래를 계보도로 설명하고 화살표마다 앞 방법의 어떤 한계가 다음 방법을 낳았는지 말할 수 있다
  2. 핵심 10개 방법마다 ①무엇이 막혔나 ②왜 이 방법이 되나 ④무엇으로 입증했나(조건 포함)에 답하고, schedule과 통신 겹침을 같은 그림(타임라인·GPU 격자·collective 그림·메모리 막대)으로 말할 수 있다
  3. DualPipe가 PP schedule과 EP all-to-all overlap을 한 schedule에서 어떻게 다루는지, 그 뒤 Megatron-Core·Comet·MegaMoE가 각각 어디서 막혔는지 답할 수 있다
- 결론: PP 갈래는 layer를 stage로 나누고 micro-batch로 bubble을 줄인 GPipe에서 출발해, activation 보관을 p개로 묶은 1F1B, stage를 비연속 chunk로 나눠 bubble을 1/v로 줄인 Interleaved 1F1B를 거쳐, backward를 B·W로 나눠 "피할 수 없다던" bubble을 거의 0으로 만든 Zero Bubble에 이른다. EP 갈래는 expert를 장치에 나눠 all-to-all로 token을 보내는 GShard에서 출발해, 노드 간 all-to-all을 줄이고 SM을 아끼는 DeepSeek-V3 통신(node-limited routing + DeepEP), 이를 계산 뒤에 숨기는 Megatron-Core 1F1B overlap·Comet의 tile 단위 겹침, 한 kernel 안 wave pipeline의 MegaMoE로 이어진다. DualPipe는 ZB의 B/W 분리를 부품으로 써서 두 갈래를 한 schedule에 담는다. 남은 벽은 긴 문맥(CP)과 다차원 조립으로 Parallelism C에 넘어간다
- 함께 넘길 대상: 목적은 정보 전달(본인 학습용 레퍼런스)

### 구성 지침

- 공통 원칙은 `../PRINCIPLES.md`를 모두 따른다. 특히 "## 논문 서사" 절과 "### 이 시리즈의 적용"이 다른 절보다 우선한다. 수준과 구현 헬퍼의 기준은 같은 시리즈의 `../11a-parallelism-dp-tp/`(Parallelism A, 커밋됨)와 `../10-speculative-decoding/`의 `deck.src.js`·`deck.html`·`render/`다.
- **통일 표기**: `../11a-parallelism-dp-tp/deck.src.js`의 "통일 표기 (Parallelism A · B · C 공통)" 절(KD, blk, hole, hlb, gpu, coll, mbar, cap, tl, legend, LG4)과 drv·ML·KT·비용 카드·파란색 변수를 그대로 가져온다. 새로 더하는 것은 W(weight gradient 계산) 색 하나이며, 초록은 "달라진 칸" 표시와 겹치므로 W에 쓰지 않는다. 헬퍼별 쓰임은 `narrative.md` 4절 "통일 표기 헬퍼 쓰임"을 따른다.
- **서사 표는 `narrative.md` 1절**이다(논문마다 ①~⑤, 칸마다 원문 위치). 화면의 ①②④⑤ 문장은 이 표에서만 가져오고, 표에 없는 동기는 쓰지 않는다. 계보도 화살표와 라벨은 `narrative.md` 2절 표 그대로(부품 2개는 점선 회색, 출처 표기 조건부 PASS 화살표는 화면에 출처), 뺄 화살표·점선도 2절대로. 통념 장은 3절 1순위(Zero Bubble, 근거 장을 통념 장으로), 2순위 MegaMoE는 근거 장 제목에만. 정정은 5절을 반영한다.
- 다섯 박자 배치: 논문마다 첫 장 화면 본문에 ①②, 마지막 장 화면 본문에 ④⑤. cue가 아니라 본문. 장 제목은 "무엇이 막혀서 무엇을 바꿨더니 무엇이 됐다". ④는 통제 비교 우선, 없으면 화면에 "통제 비교 없음"과 headline·조건(GShard, DualPipe, DeepSeek-V3 EP 통신).
- 동기 장은 A deck과 중복하지 않고 A deck 마지막 "한계와 다음 계보" 장이 넘긴 두 카드에서 출발한다.
- 시각화: 시간축은 schedule 진행(steps로). 구체 예시(4 stage, m = 4, v = 2, 8 rank DualPipe, EP 4 rank)로 계산하고 각주에 식. 하드웨어 수치는 공식 사양 값만.

### 장 구성(사용자 승인 2026-12-22, A안 39장)

`narrative.md` 4절 "A안(39장)" 표가 정본이다. 요약:

| 묶음 | 장 |
|---|---|
| 표지·결론 | 2 |
| 동기(A가 넘긴 한계 / PP 비용 모델 / EP 비용 모델) | 3 |
| 계보도·통일 표기 | 2 |
| GPipe | 3 |
| 1F1B | 2 |
| Interleaved 1F1B | 2 |
| Zero Bubble(마지막 장이 통념 장) | 3 |
| DualPipe | 3 |
| PP 갈래 선택 논문 | 1 |
| GShard | 2 |
| DeepSeek-V3 EP 통신 | 3 |
| Megatron-Core overlap | 2 |
| Comet | 2 |
| MegaMoE | 2 |
| EP 갈래 선택 논문 | 1 |
| 정리(요약표 PP·EP, 비용 격자, 2026 채택 현황, 한계와 다음 계보) | 5 |
| 마무리 | 1 |
| 합계 | 39 |

## 사실

경로 약어: N = 이 폴더의 `narrative.md`(서사 표, 원문 위치 포함), R = `../../research/11-parallelism.md`(조사 파일, 3.3·3.5절은 N 5절 정정 전). 원문 약어와 URL은 N 0절. 원문은 arXiv PDF·HTML과 공식 저장소로 읽을 수 있다. 화면 수치는 모두 원문에서 직접 확인한다.

| 사실 | 값과 조건 | 얻은 방법 |
|---|---|---|
| 핵심 10개의 ①~⑤ | N 1절 표 10개 | N 1절의 각 근거 위치(원문) |
| 선택 논문 ①② | N 1절 "선택 논문" 표 | 각 원문 초록·§1 |
| 계보도 화살표 10개(판정 8, 부품 2), 뺄 화살표·점선 | N 2절 | N 2절 원문 관계 열 |
| 통념 장(Zero Bubble) | 초록 "pipeline bubbles which were deemed inevitable", 28.3B·A100 32장·m = 96에서 samples/s 1F1B 0.76 / 1F1B-I 0.82 / ZB-1p 0.87(44 GB 대 43 GB) / ZB-2p 0.99(74 GB), bubble rate 0.2646 → 0.0038, 초록 +23%·+31% | arXiv:2401.10241 초록, §5.2 Table 4, §5.3 Table 5 |
| GPipe bubble | O((K−1)/(M+K−1)), M ≥ 4K에서 무시할 만함, Table 2 정규화 처리량 | arXiv:1811.06965 §2.2, §3 Table 2 |
| 1F1B 대 GPipe | 같은 batch에서 GPipe가 2.1~3배 느림(GPT 2.2B·3.8B, V100) | arXiv:2006.09503 §5.2 Fig. 6 |
| Interleaved 1F1B | bubble 1/v, 통신 v배, 1T GPT·A100 3,072장 502 PFLOP/s(GPU당 163, 52%), scatter/gather 최대 11% | arXiv:2104.04473 §2.2.2, §1, §5.7 Fig. 18 |
| DualPipe | Table 2 bubble·메모리 식, 통제 비교 없음, profile은 균형 routing 모사·PP 통신 제외 | arXiv:2412.19437 §3.2.1 Table 2, deepseek-ai/profile-data README |
| GShard | 37.5B → 600B에서 비용 6 → 22 TPU core-year, 600B 2,048장 4일, all-to-all 비중 16% → 36% | arXiv:2006.16668 Fig. 1, §5, §5.2 |
| DeepSeek-V3 EP 통신 | 노드당 최대 4노드 routing, SM 20개, DeepEP V1 수치(N 1절 ④), V2 peak 1.3배·SM 최대 4배 절감 | arXiv:2412.19437 §2.1.2·§3.2.2, DeepEP README(N 0절 커밋) |
| Megatron-Core overlap | EP 통신 30~40%(DeepEP 후) → 5% 미만, 93% overlap, all-to-all 몫 10% 미만 | arXiv:2603.07685 §4.2.3·§4.2.4 |
| Comet | 통신 은닉 86.5%(Tutel 68.6%, FasterMoE 29.2%), MoE 층 1.96배, end-to-end 1.71배(H800 8장) | arXiv:2502.19811 초록, §5.2~5.4 |
| MegaMoE | 일반 추론 1.50~1.73배, 지연 민감 최대 1.96배, 이론 Comet 1.42배·MegaMoE 1.92배, 학습 측정 없음, baseline 구성 미확인 | arXiv:2606.19348 §3.1 Fig. 5 |
| A deck이 넘긴 한계 | PP: GTP §2·§6.3, EP: GTP §1, TP는 DGX A100 8장 안 20B까지 | `../11a-parallelism-dp-tp/deck.src.js` 마지막 한계 장, arXiv:2104.04473 §1 |
| 2026 채택 현황 | N 4절 마지막 문단. 출처 문서를 읽지 않은 채택(AMD Primus의 ZB, SGLang·TensorRT-LLM의 EPLB)은 화면에 쓰지 않음 | 각 공식 문서·저장소 |

## 비교

없음

## 결정과 남은 일

- 대화에서 정한 것: Parallelism은 A·B·C 셋으로 나눈다(2026-12-21). 논문 서사 원칙으로 만들고, 장 구성은 A안 39장(2026-12-22). 통일 표기는 A deck 헬퍼를 이어 쓰고 W 색만 더한다. GPipe → 1F1B 화살표는 PipeDream-Flush에 닿게 그리고, Zero Bubble → DualPipe는 "부품(B/W 분리)·대조"로 둔다. Comet을 핵심으로 올리고 Parallel Folding·EPLB는 선택으로 둔다.
- 아직 모르는 것: PTD-P Fig. 12·PipeDream-2BW Fig. 6의 그림 값, DeepSeek-V4 §3.1 baseline 구성, Megatron-Core의 DualPipeV 비교 수치(정성 서술뿐). 화면에 쓰면 "미확인"으로 짧게.
- 다음에 할 일: deck 승인 뒤 R 3.3·3.5절을 N 5절대로 고쳐 deck 폴더와 함께 커밋. Parallelism C(CP·통합·자동화)는 같은 통일 표기를 이어 쓴다.

## 참고

- 서사 표·정정: `narrative.md`
- 조사 파일: `../../research/11-parallelism.md`
- 공통 원칙과 기준 deck: `../PRINCIPLES.md`, `../11a-parallelism-dp-tp/`, `../10-speculative-decoding/`
