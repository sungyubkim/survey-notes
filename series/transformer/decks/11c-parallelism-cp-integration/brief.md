# 인수인계: deck-html, Parallelism C: Context / Composition(Ring Self-Attention에서 MoE Parallel Folding까지)

## 산출물

- 종류: deck-html
- 저장 경로: 이 brief와 같은 폴더(`series/transformer/decks/11c-parallelism-cp-integration/`)의 `deck.src.js`, `deck.js`, `deck.html`, 렌더 묶음 `render/`. deck 제목은 "Parallelism C: Context / Composition", 날짜는 2026-12-22
- 독자: 사용자 본인(LLM post-training 연구자). 학습 루프, mixed precision, attention·online softmax, 그리고 Parallelism A(DP·ZeRO·FSDP·TP·SP·GTP)와 B(PP·EP) deck의 내용은 안다. verl·Megatron에서 CP 설정과 4D·5D 조합을 써 봤지만, 각 CP 방법이 왜 나왔고 attention의 K·V를 어떤 collective로 언제 얼마나 옮기는지, 여러 병렬 축을 어떤 순서로 조립하는지는 이 deck으로 익힌다
- goal:
  1. A·B deck이 넘긴 한계(긴 문맥에서 activation이 sequence 길이에 비례해 TP·SP만으로는 GPU에 안 들어감)와 CP 세 선택지의 비용 모델(ring P2P, all-to-all 전치, all-gather K·V)에서 출발해, CP 갈래와 조립 갈래를 계보도로 설명하고 화살표마다 앞 방법의 어떤 한계가 다음 방법을 낳았는지 말할 수 있다
  2. 핵심 9개 방법마다 ①무엇이 막혔나 ②왜 이 방법이 되나 ④무엇으로 입증했나(조건 포함)에 답하고, 무엇을 어느 축으로 나누고 어떤 collective를 치르는지 같은 그림(attention score 격자·GPU 격자·collective 그림·메모리 막대·타임라인·mesh)으로 말할 수 있다
  3. Ulysses와 Ring을 섞는 USP, 실제 405B 학습의 4D 조립(Llama 3), 가변 길이 부하 균형(WLB-LLM), linear attention CP(KCP), 조립 프레임워크(TorchTitan, Folding)가 각각 어디서 막혔는지 답할 수 있다
- 결론: CP 갈래는 sequence를 GPU에 나누고 K·V를 ring으로 돌린 Ring Self-Attention에서 출발해, head 축 all-to-all 전치로 통신을 줄인 Ulysses와 blockwise 계산 아래 ring 통신을 숨긴 Ring Attention으로 나뉘었고, USP가 "하나를 고르는 대안"이라던 둘을 2D로 섞었다. Llama 3는 all-gather CP를 4D [TP, CP, PP, DP]에 넣어 405B·131K를 학습했고, WLB-LLM은 그 배치가 packed 문서에서 만드는 불균형을, KCP는 linear attention의 state를 prefix scan으로 나누는 문제를 다뤘다. 조립 갈래에서는 TorchTitan이 DeviceMesh로 축을 쌓고, Folding이 attention 층과 MoE 층에 서로 다른 mapping을 줘 EP를 DP에서 풀었다. 남은 문제는 입력마다 CP를 바꾸는 동적 배치와 병렬 설정 자동화다
- 함께 넘길 대상: 목적은 정보 전달(본인 학습용 레퍼런스)

### 구성 지침

- 공통 원칙은 `../PRINCIPLES.md`를 모두 따른다. 특히 "## 논문 서사" 절과 "### 이 시리즈의 적용"이 다른 절보다 우선한다. 구현 기준은 같은 시리즈의 `../11a-parallelism-dp-tp/`·`../11b-parallelism-pp-ep/`(커밋됨)의 `deck.src.js`·`render/`다.
- **통일 표기**: `../11a-parallelism-dp-tp/deck.src.js`·`../11b-parallelism-pp-ep/deck.src.js`의 "통일 표기 (Parallelism A · B · C 공통)" 절과 drv·ML·KT·비용 카드·파란색 변수를 그대로 가져온다(B의 W 색 포함). 새로 더하는 헬퍼는 `narrative.md` 4절이 제안한 `attn`(attention score 격자: 행 = query block, 열 = K·V block)과 `mesh`(GPU 상자 위에 병렬 그룹을 테두리로 묶음) 둘뿐이고, all-to-all 전치는 기존 `coll`의 칸 글자만 바꿔 그린다. 헬퍼별 쓰임은 4절 "통일 표기 헬퍼 쓰임"을 따른다.
- **서사 표는 `narrative.md` 1절**이다. 화면의 ①②④⑤ 문장은 이 표에서만 가져오고, 표에 없는 동기는 쓰지 않는다. 계보도 화살표와 라벨은 2절 표 그대로(판정 8, 부품·채택·평가 대상 점선 3, 앞 deck 참조 노드 2, 출처 표기 조건부 화살표는 화면에 출처). Ulysses → Ring Attention 화살표는 두지 않는다(출간 순서). 통념 장은 3절 1순위(USP, 마지막 장을 통념 장으로), 2순위 Llama 3는 근거 장 제목에만. 정정은 5절을 반영한다.
- 다섯 박자 배치: 논문마다 첫 장 화면 본문에 ①②, 마지막 장 화면 본문에 ④⑤. cue가 아니라 본문. 장 제목은 "무엇이 막혀서 무엇을 바꿨더니 무엇이 됐다". ④는 통제 비교 우선, 없으면 화면에 "통제 비교 없음"과 headline·조건(Llama 3 4D, KCP. KCP는 측정 수치 자체가 없음도 밝힘).
- 동기 장은 A·B와 중복하지 않고 A·B deck 마지막 "한계와 다음 계보" 장이 넘긴 카드에서 출발한다. 405B·131K 예시 계산은 "layer 입력만 저장" 가정의 예시임을 각주에 밝힌다.
- 시각화: 시간축은 ring step 진행(steps로). 구체 예시(4 GPU, 4 × 4 attention 격자, 16 GPU mesh)로 계산하고 각주에 식. 하드웨어 수치는 공식 사양 값만.

### 장 구성(사용자 승인 2026-12-22, A안 36장)

`narrative.md` 4절 "A안(36장)" 표가 정본이다. 요약:

| 묶음 | 장 |
|---|---|
| 표지·결론 | 2 |
| 동기(A·B가 넘긴 한계와 405B·131K 메모리 / 왜 attention만 어려운가 / CP 세 선택지 비용 모델) | 3 |
| 계보도·통일 표기 | 2 |
| Ring Self-Attention | 2 |
| Ulysses | 2 |
| Ring Attention | 3 |
| USP(마지막 장이 통념 장) | 3 |
| Llama 3 4D | 3 |
| WLB-LLM | 2 |
| KCP | 2 |
| CP 갈래 선택 논문 | 1 |
| TorchTitan | 2 |
| MoE Parallel Folding | 2 |
| 조립·자동화 선택 논문 | 1 |
| 정리(요약표 CP·조립, 비용 격자, 2026 채택 현황, 한계와 다음 계보) | 5 |
| 마무리 | 1 |
| 합계 | 36 |

## 사실

경로 약어: N = 이 폴더의 `narrative.md`(서사 표, 원문 위치 포함), R = `../../research/11-parallelism.md`(조사 파일, 3.4·3.6절은 N 5절 정정 전). 원문 약어와 URL은 N 0절. 화면 수치는 모두 원문에서 직접 확인한다.

| 사실 | 값과 조건 | 얻은 방법 |
|---|---|---|
| 핵심 9개의 ①~⑤ | N 1절 표 9개 | N 1절의 각 근거 위치(원문) |
| 선택 논문 ①② | N 1절 "선택 논문" 표 | 각 원문 초록·§1 |
| 계보도 화살표 11개(판정 8, 제외 3)와 뺄 화살표 | N 2절 | N 2절 원문 관계 열 |
| 통념 장(USP) | §3 "SP-Ulysses and SP-Ring are currently considered alternative strategies", Llama3-8B·A800 8장 × 2노드·batch 1에서 Ulysses 4 × Ring 4가 64K 137.48, 80K 148.90 TFLOPS/GPU, Ring 16은 121.83, 132.86(13%, 12%) | arXiv:2405.07719 §3, §5.4 Table 6 |
| Ring Self-Attention | 같은 16 GPU 최대 길이 1.4배, 64 GPU 약 3배, 13.7배는 64 대 12 GPU 비교 | arXiv:2105.13120 §4.3 |
| Ulysses 통신량 | 링크당 4Nh/P(Megatron SP는 4Nh), "2.5x faster with 4x longer sequence length", 131K·GPT 7B 64 → 256 GPU에서 GPU당 165.5 → 136.1 TFLOPs | arXiv:2309.14509 §3.2, 초록, §4 |
| Ring Attention | 겹침 조건 c ≥ F/B, BPT 대비 최대 문맥 8 A100 7B 32K → 256K, 32 A100 128K → 4,096K, TPU v4-1024 3B 32K → 16,384K | arXiv:2310.01889 §3, §5.1 Table 3 |
| Llama 3 4D | 통제 비교 없음, Table 4 MFU 43%(8,192 GPU), 41%(16,384), 38%(16,384, CP 16, 131,072 token) | arXiv:2407.21783 §3.3.2 Table 4 |
| WLB-LLM | 가장 느린 GPU 1.44배, ablation 1.02·1.05·1.28·1.33배, 평균 1.23배(Plain-4D)·1.19배(Fixed-4D) | arXiv:2503.17924 §1 Fig. 1, §6.2·6.3 |
| KCP | Eq. 17 분해, 측정 수치 없음, Kimi K3 학습 문맥 1M | arXiv:2607.24653 §5.1.2, §5.2 |
| TorchTitan | +65.08%(8B·128 GPU, compile + Float8), Async TP +12.59%(70B·256 GPU), Interleaved 1F1B +30%(405B·512 GPU), 262,144 token, core 7K줄 | arXiv:2410.06511 §3.2·3.3 Table 2~6 |
| Folding | MFU Mixtral 8x22B 46.3 → 49.3%, Llama3-8x70B 38.8 → 41.6%, Qwen2-57B-A14B 35.3 → 39.0%, G8T8 17.1 → 28.8% | arXiv:2504.14960 §4.2 Table 1 |
| 동기 405B·131K 메모리 | 2·s·h·L 바이트, h 16,384, L 126, s 131,072 → 504 GiB, TP 8 + SP 63 GiB, CP 16 3.9 GiB(직접 계산, layer 입력만 저장 가정) | 계산, arXiv:2407.21783 Table 3·4 |
| A·B deck이 넘긴 한계 | 각 deck 마지막 "한계와 다음 계보" 장 | `../11a-parallelism-dp-tp/deck.src.js`, `../11b-parallelism-pp-ep/deck.src.js` |
| 2026 채택 현황 | N 4절 A안 표 아래 문단. 출처를 읽지 않은 채택(HF Accelerate·TRL 지원 등)은 화면에 쓰지 않음 | 각 원문·공식 문서 |

## 비교

없음

## 결정과 남은 일

- 대화에서 정한 것: Parallelism은 A·B·C 셋으로 나눈다(2026-12-21). 논문 서사 원칙으로 만들고, 장 구성은 A안 36장(2026-12-22). 통일 표기는 A·B 헬퍼를 이어 쓰고 `attn`·`mesh` 둘만 더한다. 가변 길이 부하 균형의 대표는 WLB-LLM, 자동화(Alpa 등)는 선택 논문. GTP·Megatron-Core MoE 보고서·PTD-P는 앞 deck 참조 노드로만 둔다. 조사 파일의 통합 사슬(PTD-P → MegaScale → Llama 3 → TorchTitan → Megatron 5D)은 원문 인용이 없어 쓰지 않는다.
- 아직 모르는 것: Ulysses Fig. 4~7과 Ring Attention Table 4(MFU)의 그림 값, Kimi K3 MLA 층의 CP 방식, Llama 3 128K 단계의 recompute 설정, Megatron-LM·TE의 현재 CP 구현(USP 2024-04 시점 서술만 근거). 화면에 쓰면 "미확인"으로 짧게.
- 다음에 할 일: deck 승인 뒤 R 3.4·3.6절 등을 N 5절대로 고쳐 deck 폴더와 함께 커밋.

## 참고

- 서사 표·정정: `narrative.md`
- 조사 파일: `../../research/11-parallelism.md`
- 공통 원칙과 기준 deck: `../PRINCIPLES.md`, `../11a-parallelism-dp-tp/`, `../11b-parallelism-pp-ep/`
