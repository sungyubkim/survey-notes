# Speculative Decoding deck 논문 서사 진단 (2026-12-21)

이 파일은 deck을 고치기 전에 사용자가 확인할 진단표와 서사 표입니다. 기준은 `../PRINCIPLES.md`의 "## 논문 서사" 절이고, 다섯 박자는 ①문제 ②핵심 통찰 ③방법 ④근거 ⑤남은 한계입니다. deck 파일(`deck.src.js`, `brief.md`)은 아직 고치지 않았습니다.

결론부터 적습니다.

- 핵심 논문 22편 가운데 화면만 읽고 ①②④를 모두 답할 수 있는 논문은 없습니다. 가장 많이 빠진 박자는 ①(22편 중 화면에 온전히 있는 논문 2편)과 ④(통제 비교를 조건과 함께 보이는 논문 3편)입니다.
- 계보도 화살표 18개 중 연결 rubric을 통과하는 화살표는 4개입니다. 계보도의 DFlash 2 → DSpark → DSpine 순서는 원문 관계와 맞지 않습니다. DFlash 2 블로그 Table 2가 DSpark 보정을 비교 대상으로 쓰고, DSpine이 둘을 함께 고치므로 원문 순서는 DFlash → DSpark → DFlash 2 → DSpine입니다.
- 단독 장 1순위는 MagicDec입니다. 원문이 "큰 batch에서는 speculative decoding이 쓸모없다"는 통념을 선행 연구(TurboSpec, Su 2023, SpecInfer)에 귀속해 명시하고, 같은 모델·하드웨어에서 문맥 길이만 바꿔 그 통념이 뒤집히는 표를 냅니다.
- 장 구성은 45장에서 53장으로 늘리는 안을 추천합니다(4절).

## 0. 표기와 근거 약어

상태 값은 다음 넷입니다. 사용자가 정한 세 값에 "부분"을 더했습니다. 화면에 문구는 있으나 rubric 조건을 채우지 못한 칸을 "있음"이나 "없음"으로 뭉개지 않기 위해서입니다.

- 있음: 그 논문의 장 화면 본문(그림·카드·각주 포함)에 그 박자가 rubric 조건대로 있습니다.
- 부분: 화면에 있으나 조건이 빠졌습니다. ①은 막힌 지점 대신 방법 질문만 있는 경우, ④는 headline만 있고 조건이 없거나 통제 비교가 원문에 있는데 쓰지 않은 경우입니다.
- 해설에만 있음: cue(해설)에만 있습니다.
- 없음: 화면과 해설 어디에도 없습니다.

근거 약어(vault 루트 `<vault>/` 기준):

| 약어 | 경로 |
|---|---|
| [SD] | `Inference/Speculative-Generation/Speculative-Decoding.md` |
| [MED] | `Inference/Speculative-Generation/MEDUSA.md` |
| [EAG] | `Inference/Speculative-Generation/EAGLE.md` |
| [GLO] | `Training/Methods/Pre-Training/Training-Objectives/Novel-Objectives/Better-&-Faster-Large-Language-Models-via-Multi-token-Prediction.md` |
| [DSV3] | `Models/DeepSeek/DeepSeek-V3.md` |
| [DF] | `Inference/Speculative-Generation/DFlash-Block-Diffusion-for-Flash-Speculative-Decoding.md` |
| [DF2] | `Inference/Speculative-Generation/DFlash-2-Keep-Drafting-Parallel.md` |
| [DSK] | `Inference/Speculative-Generation/DSpark-Confidence-Scheduled-Speculative-Decoding-with-Semi-Autoregressive-Generation.md` |
| [DSP] | `Inference/Speculative-Generation/Draft-in-Parallel-Condition-Through-Depth-Adjacent-Causal-Injection-for-Speculative-Decoding.md` (DSpine) |
| [DNEO] | `Inference/Speculative-Generation/DNeo-Your-Parallel-Draft-Model-Needs-Better-Target-Feature-Encoding.md` |
| [DMTP] | `Inference/Speculative-Generation/DMTP-A-Better-First-Token-for-Block-Drafting-via-MTP.md` |
| [JODD] | `Inference/Speculative-Generation/Joint-Discrete-Diffusion.md` |
| [UNO] | `Inference/Speculative-Generation/Unlocking-Lossless-Speedups-in-LLMs-via-Discrete-Diffusion.md` |
| [DSTR] | `Inference/Speculative-Generation/DStreamer-Acceptance-Aligned-Diffusion-Streaming-for-High-Throughput-Serving-and-Online-RLVR.md` |
| [SOLO] | SoloSpec PDF https://nvlabs.github.io/SoloSpec/downloads/SoloSpec.pdf (2026-12-14, arXiv ID는 PDF와 프로젝트 페이지에 없음) |
| [R] | `series/transformer/research/10-speculative-decoding.md` |

vault 노트가 없는 논문(Blockwise Parallel Decoding, Chen, SpecInfer, Prompt Lookup, EAGLE-2, EAGLE-3, P-EAGLE, MagicDec)은 arXiv HTML 원문과 GitHub README를 직접 읽고 절·표 번호를 적었습니다.

## 1. 진단표

장 번호는 `render/dark-NN.png` 순서입니다(46장). "들어오는 화살표"는 계보도(장 5)에서 이 논문으로 들어오는 화살표의 연결 rubric 판정입니다. PASS는 뒤 논문의 ①이 화면에서 앞 논문의 ⑤를 이어받거나 출처를 밝힌 경우입니다.

| 논문 | 장 | ① | ② | ④ | ⑤ | 현재 화면 문구 요약 | 들어오는 화살표 판정 |
|---|---|---|---|---|---|---|---|
| Blockwise Parallel (2018) | 7·8 | 없음 | 없음 | 부분 | 있음 | ①: 유도 질문 "미래 token k개를 한 번에 내고, 틀린 것은 어떻게 거르나?"(방법 질문, 동기 장 3·4의 일반 동기만 있음). ②: 식의 괄호 "모든 j를 forward 한 번에"에 암시. ④: "최대 2배 / 근사 수락 7배 / 실제 시간 4배"(모델·데이터 조건 없음, 원문 Table 1의 통제 비교 미사용). ⑤: 장 7 그림 칸 "greedy 출력과 같아야 받으므로 sampling에는 못 씀" | (출발점) |
| Leviathan · Chen (2022·23) | 9~12 | 부분 | 부분 | 부분 | 해설에만 있음 | ①: "q로 뽑은 token을 받아도 p가 유지되려면?"(BPD의 greedy 한계는 잇지만 막힌 지점을 말하지 않음). ②: 수락+재샘플 = p 유도는 있으나 "초안 오류가 품질 손실이 아니라 낭비 연산이 된다"는 문장 없음. ④: "2~3배(T5-XXL) / 2~2.5배(Chinchilla 70B)", batch·장치 조건과 draft 크기 통제 비교 없음. ⑤: 장 4 cue "batch가 커지면 남는 연산이 사라져 이득이 줄어듭니다"에만 있음 | BPD → LC: PASS(BPD ⑤ "sampling에는 못 씀" → LC 유도 질문) |
| SpecInfer (2023) | 13·14 | 없음 | 부분 | 부분 | 없음 | ①: "후보 경로 여러 개를 한 번에 검증하려면?"(방법 질문). ②: 장 14 제목 "노드 5개를 tree로 두면 경로 3개를 함께 검증". ④: 각주 "분산 serving 1.5~2.8배, offloading 2.6~3.5배"(기존 serving 시스템 대비, tree 대 sequence 통제 비교 미사용) | LC → SI: FAIL(LC의 ⑤가 화면에 없고 SI ①도 없음) |
| Prompt Lookup (2023) | 15·16 | 부분 | 있음 | 부분 | 있음 | ①: "초안 모델 없이 초안을 얻으려면?". ②: "출력이 입력을 다시 쓰는 작업" 카드. ④: "README 2~4배", 각주에 Mistral-7B·A100·greedy, "통제 비교 없음" 표기 없음. ⑤: "자유 생성처럼 prompt에 없는 내용은 일치가 드묾" | LC → PL: FAIL(초안 모델 비용이라는 출처를 밝히지 않음) |
| Medusa (2024) | 17·18 | 없음 | 없음 | 부분 | 있음 | ①: 공유 유도 질문 "본 모델 hidden 위에서 미래 token 여러 개를 내려면?". ④: "Medusa-1 2.2배 넘게, Medusa-2 2.3~3.6배"(모델 조건 없음). ⑤: 장 17 그림 칸 "독립: head는 서로의 출력을 보지 않음", 장 18 "출력 분포는 p와 같지 않음" | LC → ME: FAIL(별도 초안 모델의 부담이라는 ①이 없음) |
| Gloeckle MTP (2024) | 17·19 | 없음 | 없음 | 부분 | 있음 | ①②: 장 17 식의 "사전학습부터" 강조뿐. ④: 장 19 행 "self-speculative로 최대 3배"(조건 없음). ⑤: 장 17 "독립" 칸을 Medusa와 공유 | ME → GL: FAIL(① 출처가 사전학습 objective 쪽인데 밝히지 않음) |
| DeepSeek-V3 MTP (2024) | 17·19 | 없음 | 부분 | 부분 | 없음 | ②: 장 19 제목 "앞 token을 받아 이어 냅니다". ④: "두 번째 token 수락률 85~90%"(조건·원문 위치 없음) | GL → DV: PASS(약함. 장 19 행이 "학습 신호를 조밀하게 하려는 순차 모듈"로 출처를 밝힘) |
| EAGLE (2024) | 20·21 | 부분 | 있음 | 없음 | 없음 | ①: 공유 유도 질문 "Medusa의 독립 head보다 잘 맞는 초안을 싸게 만들려면?"(수치 없음). ②: "feature만으로는 sampling이 어느 token을 골랐는지 몰라 다음 feature가 불확실". ④: 화면에 수치 없음 | ME → EA: PASS |
| EAGLE-2 (2024) | 20·22 | 있음 | 부분 | 부분 | 없음 | ①: 장 22 왼쪽 카드 "모양이 문맥과 무관해 V 0.1인 not도 검증에 들어감"(측정 근거 없음). ②: 식의 "V ≈ Pr[수락]"(보정 근거 Fig. 6 없음). ④: 각주 "3.05~4.26배, EAGLE-1보다 20~40%"(조건 없음, Table 3 ablation 미사용) | EA → E2: FAIL(EAGLE의 정적 tree 한계가 EAGLE ⑤로 화면에 없음) |
| EAGLE-3 (2025) | 20·23 | 없음 | 있음 | 부분 | 없음 | ②: "feature 손실을 버리고 token 손실만", "학습 때도 자기 출력으로". ④: 각주 "최대 6.5배, EAGLE-2보다 약 1.4배, 데이터를 늘릴수록 가속 상승"(조건 없음, Table 2 ablation 미사용) | E2 → E3: FAIL(데이터 scaling 문제가 화면에 없음) |
| P-EAGLE (2026) | 20·24 | 부분 | 있음 | 있음 | 있음 | ①: 타임라인으로 EAGLE-3 순차 draft를 보이나 문장 없음. ②: "4층이 1층보다 τ 46% 김: 병렬이라 층을 늘려도 draft 시간이 덜 늘어남". ④: "EAGLE-3 대비 1.10~1.36배" + vLLM·H200 각주. ⑤: "K = 3에서는 0.92~0.98배로 오히려 느림" | E3 → PE: FAIL(그림으로만 이어짐) |
| DFlash (2026) | 25·26 | 없음 | 없음 | 부분 | 있음 | ①: 공유 유도 질문 "블록을 forward 한 번에 채우면서 위치끼리 맞물리게 하려면?"(DFlash가 아니라 후속 논문의 문제). ④: 각주 "τ 약 6.5, 4.9배, EAGLE-3보다 2.4배"(Table 9 2×2 ablation 미사용). ⑤: "앞 위치가 틀리면 뒤는 버려짐, 생존 확률은 곱으로 줄어듦" | E3 → DF: FAIL(EAGLE-3의 순차 draft 한계가 없음) |
| DFlash 2 (2026) | 25·27 | 있음 | 있음 | 부분 | 없음 | ①: "위치끼리 서로를 모르면 생기는 일" 그림. ②: "top-1 85.4%, top-16 99.5%: 정답은 후보 안에 있음". ④: "τ 4.92 → 5.97, 지연 +1.3%"(Qwen3.5-4B, Table 2 통제 비교 미사용) | DF → D2: PASS(DFlash ⑤ 생존 확률 감소 → "위치끼리 서로를 모르면"). 단 원문 순서상 앞 논문은 DSpark |
| DSpark (2026) | 25·29 | 부분 | 있음 | 부분 | 없음 | ①: 제목 "순차 head로 뒤 위치를 살리고"에 암시. ②: "무거운 계산은 병렬, 위치 사이 의존은 가벼운 head", "batch가 커져 λ가 오르면 검증 길이가 짧아짐". ④: 각주 "DFlash 대비 +16.3~18.4%, MTP-1 대비 +60~85%"(조건 일부) | D2 → DK: FAIL(DSpark ① 없음. 화살표 방향도 원문 관계와 반대) |
| DSpine (2026) | 25·28 | 없음 | 없음 | 있음 | 없음 | ②: 카드 제목은 방법("층 l의 위치 t는 위치 t−1 예측을 gate로 받음"). ④: τ 막대 DFlash 3.77 / DFlash 2 4.39 / DSpine 4.82, 각주 "같은 데이터로 학습", SGLang +23.3% | DK → SP: FAIL |
| DNeo (2026) | 30 | 없음 | 있음 | 있음 | 없음 | ②: "모든 층이 같은 residual stream에 쓰므로 좌표 축이 같음". ④: "같은 데이터·손실·예산에서 DFlash 대비 검증당 token +0.989"(누적 ablation 합, 좌표 보존 단독 통제 비교 Table 5는 미사용) | 화살표 없음(범례 문구에만 등장) |
| DMTP (2026) | 31 | 없음 | 없음 | 부분 | 있음 | ④: "수락 길이 +10.68~28.25%, 처리량 +17.10~23.75%"(Table 7 shift ablation 미사용). ⑤: "native MTP가 없는 모델에선 검증하지 않음, 작은 batch의 긴 prompt에선 처리량 이득이 사라짐" | 화살표 없음 |
| JoDD (2026) | 32 | 부분 | 부분 | 부분 | 없음 | ①: 제목 "같은 문제를 다른 쪽에서". ②: "쌍 factor를 rank 16으로 낮춰 O(L|V|H)". ④: "1.84~1.91배, 절반 단계로 더 낮은 NLL"(Table 1B 통제 비교 미사용) | 화살표 없음(외부 갈래인데 출처 표기는 제목에 있음) |
| Uno (2026) | 33·34 | 부분 | 있음 | 부분 | 없음 | ①: 공유 유도 질문 "별도 초안 모델 없이 본 모델이 스스로 초안을 내려면?". ②: 공유 칸 "검증은 adapter를 끈 원래 가중치라 출력 분포는 target 그대로". ④: "배치 1에서 2.2배, 최대 배치에서 1.5배"(Table 2 동일 target 비교 미사용) | DF → UN: FAIL |
| DStreamer (2026) | 33~35 | 없음 | 있음 | 부분 | 없음 | ②: 장 35 "위치별로 맞힌 수는 6개지만 보상은 2.71: 첫 불일치 뒤는 버려짐". ④: "DStreamer++ 1.93~2.15배 end-to-end"(Fig. 5 목표 통제 비교 미사용) | UN → ST: FAIL(두 논문 사이 인용 관계 미확인) |
| SoloSpec (2026) | 33·34·36 | 없음 | 없음 | 부분 | 없음 | ③만 있음: one-pass 타임라인, cue에 prediction carry. ④: "batch 1에서 AR의 3.7배, DFlash의 1.5배"(조건 일부, Table 1·Fig. 7 통제 비교 미사용) | ST → SO: FAIL |
| MagicDec (2024) | 37·38 | 부분 | 있음 | 부분 | 없음 | ①: "batch b, 문맥 s에서 검증 step은 얼마나 비싼가?", 그림 칸 "짧은 문맥: b가 크면 검증이 비싸짐"(통념과 그 출처 없음). ②: "긴 문맥: KV 읽기가 시간을 정해 다시 memory-bound". ④: "최대 2.51배, Llama-3.1-8B, 8×H100, batch 32~256"(2.51배의 실제 조건은 batch 41, 아래 서사 표 참고) | LC → MD: FAIL(통념 출처를 밝히지 않음) |

집계는 다음과 같습니다(22편).

| 박자 | 있음 | 부분 | 해설에만 | 없음 |
|---|---|---|---|---|
| ① | 2 | 8 | 0 | 12 |
| ② | 10 | 5 | 0 | 7 |
| ④ | 3 | 18 | 0 | 1 |
| ⑤ | 7 | 0 | 1 | 14 |

화살표는 18개 중 PASS 4개(BPD → LC, GL → DV, ME → EA, DF → D2)입니다. DNeo·DMTP·JoDD는 장을 받지만 계보도에 노드가 없습니다.

## 2. 서사 표

칸마다 원문 근거 위치를 괄호로 답니다. ④는 통제 비교를 먼저 적고, 없으면 "통제 비교 없음"과 headline을 적습니다. "미확인"은 원문에서 확인하지 못한 항목입니다.

### Blockwise Parallel Decoding (Stern 2018, arXiv:1811.03115)

| 박자 | 내용 | 근거 |
|---|---|---|
| ① | greedy decoding은 출력 길이 m만큼 순차 step이 필요하고, 앞선 병렬화 시도(NAT·distillation 등)는 속도 이득이 작거나 품질을 잃습니다 | §1, §3 |
| ② | Transformer는 모든 출력 위치를 forward 한 번에 채점하므로, 미래 k token을 제안해 두면 검증은 순차 step 하나로 끝납니다 | §3 |
| ③ | head k개 predict → 원래 모델 한 forward로 verify → greedy와 일치하는 가장 긴 prefix accept | §3, 장 7 |
| ④ | 통제 비교: WMT14 En-De dev, Transformer base에서 base를 고정한 채 head만 학습하면 평균 수락 블록 1.76(k=6)에 그치고, base까지 fine-tune+distillation하면 k=8에서 4.69(BLEU 26.11). wall-clock은 newstest2014 k=8에서 3.31배(BLEU 29.11 → 27.88). wall-clock 측정 하드웨어는 미확인 | Table 1(§7.1), Table 4(§7.3) |
| ⑤ | greedy 일치만 받으므로 sampling을 지원하지 않고 head 학습이 필요합니다. base를 고정하면 정확 일치가 너무 엄격해 가속이 거의 없고, k가 크면 wall-clock 이득이 줄어듭니다 | 2211.17192 §5, 1811.03115 §7.2·§7.3 |

### Speculative Decoding / Sampling (Leviathan 2022, arXiv:2211.17192; Chen 2023, arXiv:2302.01318)

| 박자 | 내용 | 근거 |
|---|---|---|
| ① | token K개에 target 직렬 호출이 K번 필요하고, 기존 adaptive computation은 구조 변경·재학습이 필요하며 출력이 달라집니다. BPD는 greedy만 지원합니다. Chen은 분산 serving에서 메모리 대역폭과 통신이 샘플링 속도의 상한을 정한다고 지적합니다 | L §1·§5, C §1·§3 |
| ② | 어려운 생성에도 작은 모델이 맞히는 쉬운 부분이 섞여 있고, 수정 rejection sampling을 쓰면 초안 오류가 품질 손실이 아니라 낭비 연산으로 바뀌므로 출력 분포를 그대로 둔 채 직렬 호출만 줄입니다 | L Abstract·§2.3, [SD] §1 넷째 문단 |
| ③ | min(1, p/q) 수락, 거절 시 (p − q)+ 재샘플, τ = (1 − α^{γ+1})/(1 − α), S = τ/(γc + 1) | L §2.3·Theorem 3.8, 장 9·11 |
| ④ | 통제 비교: T5-XXL 11B, TPU-v4 1장, batch 1에서 draft 크기만 바꾸면 EnDe temperature 0에서 T5-small 3.4배(α 0.75)가 T5-large 1.7배(α 0.82)보다 빠릅니다. 수락률보다 초안 비용 c가 가속을 정합니다. Chen은 Chinchilla 70B, TPU v4 16장, batch 1, K=4, 4B draft에서 XSum 1.92~2.01배, HumanEval 2.46배이고 품질 지표가 같습니다 | L Table 2(§4.1), C Table 1(§6.1) |
| ⑤ | 남는 연산이 없는 설정에서는 도움이 되지 않고, 별도 draft 모델을 serving 구성에 맞춰 골라 학습·서빙해야 합니다. 초안이 chain 하나라 첫 거절에서 끝나 τ는 1/(1 − α)를 넘지 못합니다 | L §6, C §6, 장 11 식(SpecInfer §3이 같은 한계를 지목) |

### SpecInfer (Miao 2023, arXiv:2305.09781 v4)

| 박자 | 내용 | 근거 |
|---|---|---|
| ① | draft 모델은 target보다 100~1000배 작아 sequence 하나가 맞을 확률이 길이에 따라 지수로 줄어듭니다. LLaMA-7B + LLaMA-68M에서 후보 1개만 보면 stochastic 수락이 52~57%입니다 | §1, §3 Table 1 |
| ② | 후보 하나 대신 여러 후보를 함께 고려하면 수락이 크게 오르고(top-5면 96~97%), tree 전체는 target 파라미터를 한 번 읽어 검증할 수 있습니다 | §1·§8 "key insight", §4 |
| ③ | token tree, tree attention mask, multi-step speculative sampling | §4, 장 13 |
| ④ | 통제 비교: LLaMA-7B + LLaMA-68M, 깊이 8에서 tree 폭 1 → 5로 바꾸면 step당 검증 token이 Alpaca greedy 2.95 → 3.43, stochastic 1.79 → 2.38. 같은 tree에서 multi-step sampling은 naive sampling보다 1.27~1.28배 | Table 2(§6.4), Table 3(§6.6) |
| ⑤ | tree 확장 모양이 정적 설정이고 동적 확장은 열린 문제로 남겼습니다. batch가 커지면 이득이 줄어 저지연 추론에만 유리하고, batch 4 이상에서는 넓은 tree가 검증을 비싸게 만듭니다 | §3, §6.2, §6.4 Fig. 10 |

### Prompt Lookup Decoding (Saxena 2023, GitHub apoorvumang/prompt-lookup-decoding)

| 박자 | 내용 | 근거 |
|---|---|---|
| ① | 초안을 얻으려면 draft 모델을 따로 두어야 합니다 | README "TLDR"("replace the draft model") |
| ② | 요약·문서 QA·코드 편집처럼 입력에 근거한 작업은 입력과 출력의 n-gram 겹침이 커서 prompt 문자열 검색만으로 초안이 나옵니다 | README "Method"·"Intuition" |
| ③ | 마지막 n-gram(3 → 1)을 prompt에서 찾아 뒤 10 token 복사 | README, 장 15 |
| ④ | 통제 비교 없음(greedy 대비만). A100 40GB 1장, Mistral-7B-Instruct, greedy, n-gram 3·길이 10에서 요약·문서 QA 평균 2.4배 | README "Experimental setup"·"Results" |
| ⑤ | sampling은 시험하지 않았고, n-gram 3과 길이 10은 거의 튜닝하지 않았으며, 입력과 겹치지 않는 생성에서는 이득이 작습니다 | README "TODOs/Thoughts/Future work", MT-Bench 결과 |

### Medusa (Cai 2024, arXiv:2401.10774)

| 박자 | 내용 | 근거 |
|---|---|---|
| ① | 별도 초안 모델을 구하고 유지·서빙하는 일이 번거롭습니다. 원문 절 번호는 미확인 | [MED] "MEDUSA 솔루션 철학" |
| ② | 본 모델 마지막 hidden 위에 가벼운 head만 붙여도 여러 미래 token을 예측할 수 있어 별도 모델이 필요 없습니다 | [MED] TL;DR |
| ③ | 위치별 독립 head, head별 top-k를 곱한 고정 tree, typical acceptance | 장 17·18 |
| ④ | 통제 비교: Vicuna-7B에서 backbone 고정(Medusa-1) 2.18배, 함께 학습(Medusa-2) 2.83배. tree 64노드가 256노드보다 낫고 typical acceptance가 rejection보다 낫다는 절제 결과. 원문 표 번호는 미확인 | [MED] "주요 성능 결과", "절제 연구 통찰" |
| ⑤ | head끼리 독립이라 뒤 head 정확도가 급감하고 앞 token 결과를 모릅니다(노트 분석). typical acceptance는 출력 분포를 보존하지 않습니다 | [MED] "근본적 가정" 1, 장 18 |

### Multi-token Prediction (Gloeckle 2024, arXiv:2404.19737)

| 박자 | 내용 | 근거 |
|---|---|---|
| ① | next-token 학습은 뒤 여러 token을 정하는 choice point에 압력을 덜 줍니다(속도가 아니라 학습 목표에서 나온 문제) | [GLO] §1 첫 문단 |
| ② | 공유 trunk가 미래 n개를 함께 예측하도록 학습하면 표현이 먼 미래를 담고, 그 head를 그대로 self-speculative draft로 씁니다 | [GLO] §1 둘째 문단 |
| ③ | shared trunk + 독립 head n개, 추론 때 head를 draft로 | 장 17 |
| ④ | 품질 통제 비교: 같은 계산 예산에서 13B code 모델 MBPP pass@1이 n=4 30.5, n=1 26.0. 속도는 다른 drafter와의 통제 비교 없음: 7B, greedy, head 4개로 2.74~3.05배, forward당 3.09~3.50 token | [GLO] §3.2(Figure 3), §3.6(Table S2) |
| ⑤ | 최적 n을 정하는 원칙이 없고 자연어 벤치마크 이득이 약하며, 병렬 head가 일관된 승자가 아닙니다(APPS에서는 causal head가 앞섬) | [GLO] Limitations 1·2, §3.23(Table S4) |

### DeepSeek-V3 MTP (DeepSeek-AI 2024, arXiv:2412.19437 §2.2)

| 박자 | 내용 | 근거 |
|---|---|---|
| ① | next-token 학습은 표현이 먼 미래를 준비하도록 압박이 약하므로 학습 신호를 조밀하게 하려 합니다(속도가 아니라 학습 쪽 동기) | [DSV3] §1 둘째 기여 |
| ② | 독립 head 대신 앞 깊이 hidden과 실제 다음 token embedding을 받는 순차 모듈로 causal chain을 보존합니다 | [DSV3] §2.3(원문 §2.2) |
| ③ | MTP 모듈 k: M_k[RMSNorm(h^{k−1}); RMSNorm(Emb(t_{i+k}))] → TRM_k, D = 1 | [DSV3] §2.3, 장 17 |
| ④ | 품질 통제 비교: 같은 구조·데이터에서 MTP 유무만 바꾸면 Large MoE HumanEval 44.5 → 53.7(추론 때 MTP 모듈 제거). decode 쪽 "두 번째 token 수락 85~90%"는 원문 위치 미확인 | [DSV3] §3.6(Table 4), [R] 3절 12행 |
| ⑤ | 순차 모듈이라 여러 token을 내려면 단계마다 순차 실행이 필요해 블록이 길수록 지연이 선형으로 늘어납니다 | DMTP arXiv:2611.37561 §1([DMTP] §1 셋째 문단) |

### EAGLE (Li 2024, arXiv:2401.15077)

| 박자 | 내용 | 근거 |
|---|---|---|
| ① | 7B 같은 작은 target에는 맞는 소형 draft 모델이 없고, Medusa(약 0.6)·Lookahead(0.6 미만)의 초안 정확도가 낮습니다 | [EAG] "문제 상황" |
| ② | token보다 target 마지막 층 feature가 규칙적이라 예측하기 쉽고, 한 step 앞 sampled token을 함께 넣으면 sampling 불확실성이 사라집니다 | [EAG] "핵심 통찰", "핵심 문제: 샘플링 불확실성" |
| ③ | FC[f_t; e(x_{t+1})] → 1층 decoder → f_{t+1} → LM head | 장 20·21 |
| ④ | 통제 비교: Vicuna 7B, MT-bench, temperature 0에서 drafter 입력만 바꾸면 token 1.5배 → feature 1.9배 → feature + shifted token 2.8배. 같은 조건에서 tree는 chain보다 τ 3.20 → 3.94. (2026-12-21 원문 대조로 정정: vault 노트의 "+33%"는 원문 본문 수치와 맞지 않음) | arXiv:2401.15077 v3 §1(Figure 4), §4.3.1(Table 5) |
| ⑤ | draft tree 모양이 위치만으로 정해진 정적 구조이고, MoE(Mixtral)에서는 1.5배로 떨어집니다 | EAGLE-2 arXiv:2406.16858 §1, [EAG] "실험적 약점" 3 |

### EAGLE-2 (Li 2024, arXiv:2406.16858 v2)

| 박자 | 내용 | 근거 |
|---|---|---|
| ① | 정적 tree(Sequoia·EAGLE·Medusa)는 수락률이 위치에만 달렸다고 가정하지만, 같은 위치에서도 문맥에 따라 수락률 분산이 큽니다 | §1, §3.1 Fig. 5(Vicuna 7B, Alpaca) |
| ② | draft 모델의 신뢰도가 수락률을 잘 근사합니다. 신뢰도 0.05 미만이면 수락 약 0.04, 0.95 초과면 약 0.98입니다 | §3.2 Fig. 6 |
| ③ | 경로 신뢰도 곱 V로 expand(top-k) → rerank(top-m) | §4.1·§4.2, 장 22 |
| ④ | 통제 비교: Vicuna 7B, temperature 0, MT-bench에서 value와 rerank를 모두 빼면 2.81배/τ 3.92, EAGLE-2는 3.62배/τ 4.98. draft 모델이 같으므로 EAGLE 대비 Vicuna 13B 2.95 → 4.04배는 tree만의 효과입니다. GPU 기종은 미확인 | Table 3(§5.2), Table 1 |
| ⑤ | QA·요약에서 τ가 낮고, draft 모델을 SFT 데이터로만 학습해 데이터를 늘릴 여지가 남았습니다 | §5.1 |

### EAGLE-3 (Li 2025, arXiv:2503.01840 v3)

| 박자 | 내용 | 근거 |
|---|---|---|
| ① | EAGLE은 학습 데이터를 늘려도 수락률이 거의 오르지 않고, feature 예측 손실이 draft 표현력을 묶습니다 | Abstract, §1, Fig. 3·4 |
| ② | feature 손실을 버리고 학습 중에도 자기 출력으로 전진하면(training-time test) 데이터를 늘릴수록 수락률이 계속 오릅니다 | §1, §3.2, §6 |
| ③ | low·mid·high feature 융합 → token 직접 예측, training-time test | 장 23 |
| ④ | 통제 비교: LLaMA-3.1-8B, MT-bench에서 EAGLE-2 3.16배/τ 4.05 → feature 손실 제거 3.82/5.37 → 다층 융합 4.40/6.13. Table 2 캡션과 §4.2 본문은 행마다 학습 데이터 양·tree 깊이를 밝히지 않습니다(2026-12-21 원문 대조로 정정. EAGLE-3 전체 설정은 EAGLE 대비 데이터 약 8배·깊이 6 → 8). temperature는 미확인 | Table 2(§4.2), Appendix A |
| ⑤ | batch가 커지면 남는 연산이 줄어 효과가 감소합니다(SGLang batch 64에서 1.38배). 초안은 여전히 token마다 순차 forward입니다 | §4.3·Table 3, P-EAGLE arXiv:2602.01469 §1 |

### P-EAGLE (2026, arXiv:2602.01469 v1)

| 박자 | 내용 | 근거 |
|---|---|---|
| ① | EAGLE 계열은 K token에 순차 forward K번이 필요해 drafting 오버헤드가 크고, 기존 병렬 drafter(PARD·ParallelSpec)는 긴 문맥 학습에서 OOM입니다 | §1, Table 1 |
| ② | 앞 위치 hidden 대신 학습 가능한 공유 hidden을 넣어도 attention이 위치 정보를 담아 K개를 한 forward에 내고, 병렬화로 잃은 용량은 층을 늘려 보상합니다 | §2, §4, App. B.1 |
| ③ | 위치 2..K 입력 = h_shared + mask embedding | 장 24 |
| ④ | 통제 비교: GPT-OSS 20B, 4층, HumanEval K=5에서 공유 hidden 3.16 대 NTP hidden 2.81. LLaMA 3.1 8B에서 1층 2.69 → 4층 3.92(+45.7%). vLLM·H200 1장에서 같은 학습 데이터의 AR EAGLE-3 대비 20B 1.27~1.36배(K=7, 동시성 2). temperature는 미확인 | Table 3(§4.1), Table 4, Table 10(§5) |
| ⑤ | 큰 모델과 높은 동시성에서는 검증 지연이 지배해 이득이 줄고, K=3에서는 4층 forward 1번이 1층 3번보다 느립니다 | §5.3 |

### DFlash (Chen 2026, arXiv:2602.06036)

| 박자 | 내용 | 근거 |
|---|---|---|
| ① | EAGLE-3 계열도 초안을 자기회귀로 만들어 γ번 순차 forward가 필요하므로 drafter를 1층처럼 얕게 묶어야 하고, 그래서 τ가 포화해 가속이 2~3배에서 멈춥니다 | [DF] §1 첫 문단 |
| ② | diffusion 모델을 최종 생성자가 아니라 draft 자리에 두면 품질 약점은 검증이 덮고 병렬성만 남습니다. drafter가 미래 정보를 담은 target hidden을 조건으로 받으면 5층으로도 맞힙니다("target이 가장 잘 안다") | [DF] §1 둘째·넷째 문단, §2.1 |
| ③ | 5층 block diffusion drafter, target 5개 층 hidden을 drafter 모든 층 KV로 주입, 블록 16 | 장 26 |
| ④ | 통제 비교(2×2): Qwen3-4B, 5층, 블록 8에서 자기회귀 → 병렬은 τ가 4.8 → 4.2로 내려도 가속이 2.4 → 3.3배, 입력 융합 → KV 주입은 τ 3.5 → 4.2(GSM8K). target 조건을 빼면 2.8~3.7배 | [DF] §3.9(Table 9), §3.10(Table 10) |
| ⑤ | 블록 안 위치가 서로를 몰라 뒤 위치 생존이 떨어집니다. dense 모델은 concurrency 32에서 2.2~2.9배로 이득이 절반이 됩니다 | 장 26, DSpark arXiv:2607.05147 §1, [DF] Limitations 1(Table 3) |

### DSpark (Cheng 2026, arXiv:2607.05147)

| 박자 | 내용 | 근거 |
|---|---|---|
| ① | 병렬 drafter는 위치가 독립이라 뒤 위치 수락률이 무너지고(suffix decay), 뽑은 token을 전부 검증하면 고동시성 처리량이 깎여 DeepSeek은 V4 preview까지 MTP-1을 유지했습니다 | [DSK] §1 둘째 문단 |
| ② | 병렬 drafter가 이기는 이유는 깊은 망 덕의 첫 위치 정확도입니다(prefix 생존에서 첫 위치가 모든 항에 곱해짐). backbone은 병렬로 두고 앞 token 하나만 보는 가벼운 head로 뒤 위치만 살리며, 검증 길이는 생존 확률과 처리량 곡선의 한계 이득으로 정합니다 | [DSK] §1 셋째·넷째 문단, §3.2(Fig. 2) |
| ③ | 병렬 backbone + Markov 순차 head, 위치별 신뢰도 head + 처리량 곡선 → 요청별 ℓ_r | 장 29 |
| ④ | 통제 비교: Qwen3-4B, 5층, batch 128에서 DFlash 대비 accepted length가 γ=7에서 +15~18%, γ=15에서 +22~30%, 지연은 +0.2~1.3%. 프로덕션은 DeepSeek-V4-Flash에서 MTP-1 대비 80 tok/s/user 기준 처리량 +51%(대조군 MTP-1 하나) | [DSK] §3.4(Fig. 4), §3.7(Fig. 7) |
| ⑤ | 순차 보정 head가 파라미터와 지연을 더하고(+77.8M, 사이클 +9.6%), Markov head는 1차 의존만 표현합니다 | [DF2] §3.2(Table 2), [DSK] Limitations 3 |

### DFlash 2 (z-lab/inco 2026, https://inco.ai/blog/dflash2/)

| 박자 | 내용 | 근거 |
|---|---|---|
| ① | 병렬 위치끼리 서로를 몰라 같은 단어를 반복하는 블록이 검증에서 잘리고, DSpark 식 순차 보정은 +77.8M·지연 +9.6%로 병렬 이점을 일부 되돌립니다 | [DF2] §1 셋째 문단(블로그 Figure 1, Table 2) |
| ② | 위치 0에서 top-1 정답률은 85.4%지만 top-16 포함률은 99.5%입니다. 정답이 이미 후보 안에 있으니 "고르는 쪽이 예측하는 쪽보다 싸다" | [DF2] §1 넷째 문단(Table 1) |
| ③ | 인접 쌍 bilinear 경로 선택기(+2.0M), 블록 내 2-tap 합성곱(+16.5M) | 장 27 |
| ④ | 통제 비교: Qwen3-4B 5층, GSM8K, T=0에서 DFlash 4.27 → +DSpark 보정 4.49(지연 +9.6%) → +경로 선택 4.61(지연 +0.6%) | [DF2] §3.2(Table 2) |
| ⑤ | 선택기는 oracle 상한 6.79 대비 선택 여유의 약 13%만 회수하고, 처리량은 batch 1 수치만 있으며, 두 모듈의 결합 ablation이 없습니다 | [DF2] §3.2 분석, Limitations 1·4·5 |

### DSpine (2026, arXiv:2609.36173)

| 박자 | 내용 | 근거 |
|---|---|---|
| ① | backbone 뒤 모듈(DSpark head, DFlash 2 선택기)은 모든 층이 끝난 뒤에야 앞 token 정보를 받고, backbone 안 합성곱은 앞 위치 hidden을 통째로 섞어 예측 정보를 분리하지 못합니다 | [DSP] §1 둘째 문단 |
| ② | 앞 위치 정보는 일찍 들어갈수록 효과가 큽니다. 같은 횟수를 주입해도 앞 층에 넣으면 이득이 1.2% → 4.3%이고, 바로 앞 token만 정답으로 바꿔도 뒤 위치 정확도가 평균 31.8%p 오릅니다 | [DSP] §3.2(Table 5), §3.3(Table 6) |
| ③ | 매 층 바로 앞 위치의 예측 feature를 gate로 주입(adjacent causal injection), block-causal attention, transition cache | 장 28 |
| ④ | 통제 비교: Qwen3-8B, temperature 0, 7개 벤치, 같은 데이터로 재학습한 τ가 DFlash 3.77, DFlash 2 4.39, DSpine 4.82. 단 구성 요소 ablation에서 주입을 뺀 추가 하락은 1.7~3.6%p뿐이고, 주입과 refinement를 모두 뺀 변형도 DFlash를 약 16% 앞섭니다 | [DSP] §3.4(Table 1), §3.7(Table 2) |
| ⑤ | 이득의 출처(block-causal attention·손실·층별 감독)가 분리되지 않았고, Qwen3 4B·8B dense, 5층, 블록 16만 검증했습니다 | [DSP] Limitations 1·2 |

### DNeo (2026, arXiv:2611.21925)

| 박자 | 내용 | 근거 |
|---|---|---|
| ① | DFlash 이후 병렬 drafter는 target 여러 층 hidden을 이어 붙여 dense 행렬로 투영하는 관례를 검증 없이 써 왔고, 연구는 causal head 쪽에 몰렸습니다 | [DNEO] §1 둘째 문단 |
| ② | 모든 층은 같은 residual stream에 쓰므로 좌표 축이 같고, dense 투영은 이 축을 섞어 구조를 다시 배워야 합니다 | [DNEO] §1 셋째 문단 |
| ③ | MoFA(층별 softmax 가중합으로 좌표 보존), rejection memory, 융합 causal head | 장 30 |
| ④ | 통제 비교: 50K rollout 학습 τ에서 DFlash-2 encoder의 좌표 섞임만 가리면(restricted) 1.938 → 2.361, DNeo에서 MoFA와 restricted가 0.3% 이내로 같습니다 | [DNEO] §3.5(Table 5) |
| ⑤ | Qwen3-4B, H100 1장, rollout 1024 token까지만 검증했고 ablation이 단일 시드의 학습 중 τ입니다 | [DNEO] Limitations 1·3 |

### DMTP (2026, arXiv:2611.37561)

| 박자 | 내용 | 근거 |
|---|---|---|
| ① | 병렬 drafter는 제한된 SFT 데이터로 학습해 첫 token이 약합니다. Qwen3.6-35B-A3B Agent에서 첫 token 수락이 DFlash 79.53%, native MTP 90.17%입니다. MTP는 반대로 순차라 블록이 길면 지연이 선형으로 늘어납니다 | [DMTP] §1 둘째·셋째 문단, §3.1(Fig. 2, Table 12) |
| ② | 첫 token이 블록 전체의 관문이므로, 사전학습 규모로 학습된 MTP가 첫 token을 정하고 병렬 drafter가 그 token을 입력으로 받아 다음 위치부터 예측하면(shift) 두 방식의 장점을 합칩니다 | [DMTP] §1, §3.2 |
| ③ | MTP 첫 token → dual anchor 병렬 drafter | 장 31 |
| ④ | 통제 비교: 첫 token 정확도가 비슷한 Qwen3.7-Turbo에서 첫 token만 MTP로 바꾸면 이득이 작고 Long-horizon은 −0.01, T_1을 입력에 넣고 shift하면 τ +0.26~0.37 | [DMTP] §3.2(Table 7) |
| ⑤ | native MTP가 있는 모델에만 적용되고, 작은 batch의 긴 prompt에서 처리량 이득이 사라지며, MTP 기준선과 검증 길이(4 대 7)가 다릅니다 | [DMTP] Limitations 1·2, 장 31 |

### JoDD (2026, arXiv:2612.29437)

| 박자 | 내용 | 근거 |
|---|---|---|
| ① | diffusion LM은 한 단계에 공개하는 token을 독립으로 뽑아 "the cat barks" 같은 모순 조합을 만들고, 단계를 줄일수록 품질이 무너집니다. speculative decoding이 아니라 diffusion LM 쪽 문제입니다 | [JODD] §1 첫 문단 |
| ② | 이웃 쌍 factor를 저랭크로 두면 전체 어휘에서 정확한 정규화·샘플링이 O(L|V|H)로 가능해 결합 분포를 근사 없이 다룹니다 | [JODD] §1, §2.3 |
| ③ | 동결 backbone 위 linear-chain CRF head | 장 32 |
| ④ | 통제 비교: SDLLM-MDLM에서 같은 데이터·update로 크기를 맞춘 factorized adapter(71.8k)는 Native와 거의 같고, JoDD는 8단계 GPT-2 NLL을 6.536 → 5.538로 낮춥니다 | [JODD] §3.3(Table 1B) |
| ⑤ | 인접 의존만 표현해 학습된 의존이 거리 3에서 거의 사라지고, 단계 감소 폭은 약 2배에 머뭅니다 | [JODD] Limitations 2 |

### Uno (2026, arXiv:2609.04010)

| 박자 | 내용 | 근거 |
|---|---|---|
| ① | 별도 draft 모델은 설계 선택을 새로 요구하고 draft와 verify가 KV를 따로 들어 peak memory가 늘며, diffusion LLM은 base 가중치를 바꿔 품질을 깎고 batch가 크면 속도 이득이 사라집니다 | [UNO] §1 둘째 문단 |
| ② | 가중치를 동결 θ_AR과 LoRA θ_Δ로 나누면 draft와 verifier가 base를 공유해 분포가 가깝고, verifier가 변하지 않아 무손실이 설계에서 나옵니다 | [UNO] §1 셋째 문단 |
| ③ | 모든 가중치에 diffusion LoRA, 켜면 draft·끄면 AR 검증 | 장 33·34 |
| ④ | 통제 비교: target Qwen3-8B 공통, temperature 1, 문맥 32,768에서 batch 1 τ 5.97 대 EAGLE-3 3.48 대 DFlash 2.74, 처리량 445 대 284 대 370 tok/s. concurrency 64에서는 5733 대 DFlash 5351(+7%) | [UNO] §3.7(Table 2, Table 18) |
| ⑤ | 큰 batch에서 우위가 7%로 줄고(8B 전체가 draft라 비용이 큼), RL 가속 주장에 결과 표가 없으며, tree 샘플러의 무손실 논증이 없습니다 | [UNO] §3.7 분석, Limitations 2·3 |

### DStreamer (Apple 2026, arXiv:2612.04814)

| 박자 | 내용 | 근거 |
|---|---|---|
| ① | 단일 패스 병렬 drafter는 위치별 분포를 맞추도록 학습하지만 검증은 prefix가 살아야 이득이므로 목표가 어긋나고(joint-marginal gap), 별도 draft는 KV를 늘리며, online RLVR에서는 정책이 바뀌어 drafter 수락이 떨어집니다. Qwen3-4B GRPO에서 생성이 스텝 시간의 94.5%입니다 | [DSTR] §1 셋째 문단, §3.1(Fig. 2) |
| ② | 제안 경로 전체가 검증에서 살아남는 정도를 보상으로 직접 최적화하면 뒤 위치 생존이 크게 오르고, target KV를 직접 읽으면 draft KV가 0입니다 | [DSTR] §1, §3.3 |
| ③ | target 층 rank-256 adapter가 KV cache를 읽어 w=7 위치를 한 pass로, 마스크 확산 초기화 + 검증 생존 보상 GRPO, DStreamer++ online 적응 | 장 35 |
| ④ | 통제 비교: 같은 초기화·10,000 step에서 수용 정합 RL τ 3.74 대 KL distillation 3.45, GSM8K 3-token 연속 수락 +19%p. GPT-OSS-20B batch 128, 길이 512에서 DFlash τ 3.26이 DStreamer 2.98보다 높지만 가속은 1.47 대 1.94 | [DSTR] §3.3(Fig. 5), §3.5(Table 1) |
| ⑤ | batch 1 지연은 다루지 않고, 완전 병렬 제안이라 joint-marginal gap은 원리적으로 남으며, 동기식 RLVR만 검증했습니다 | [DSTR] Limitations 1·2·3 |

### SoloSpec (NVIDIA 2026-12-14)

| 박자 | 내용 | 근거 |
|---|---|---|
| ① | 보조 drafter(MTP·Medusa·EAGLE·DFlash·DSpark)는 serving stack에 가중치와 kernel을 더하고 별도 KV cache가 필요하며 긴 prompt에서 수락이 제한됩니다. 앞선 self-drafter는 diffusion 사전학습이 필요했습니다(NLD) | [SOLO] §1 |
| ② | drafter가 target 자신이므로 외부 drafter보다 검증당 더 많은 token을 받고(특히 긴 문맥), 검증만 정확하면 되므로 draft pass는 저정밀·전문가 공유·sparse attention으로 싸게 만들 수 있습니다 | [SOLO] §9 Conclusion, §4 |
| ③ | attention(+SSM) projection에만 LoRA, 켜면 양방향 블록 draft·끄면 causal 검증, prediction carry, LiteTree, one-pass | [SOLO] §3, 장 36 |
| ④ | 통제 비교: 같은 Qwen3-8B target, RTX, temperature 1, batch 1에서 Uno 대비 1.32배(AR 대비 2.11 대 1.59), draft 파라미터는 약 1/3. one-pass는 two-pass의 1.03~1.43배. AL은 6.0~8.3으로 DFlash 계열 2.8~4.6보다 높지만 블록 비용도 2.0~2.8 AR step으로 DFlash 계열 1.3~1.5보다 큽니다 | [SOLO] §5(Fig. 7), §4(Table 1, Fig. 6) |
| ⑤ | batch가 커지면 본 모델 전체를 쓰는 draft pass가 compute-bound가 되어 이득이 제한되고, one-pass adapter는 두 target만 학습했습니다 | [SOLO] §9 |

### MagicDec (Chen 2024, arXiv:2408.11049 v4)

| 박자 | 내용 | 근거 |
|---|---|---|
| ① | 통념: batch가 크면 검증 비용이 커져 speculative decoding이 비효율적입니다. 원문은 이 통념을 TurboSpec(arXiv:2406.14066), Su 2023(arXiv:2310.18813), SpecInfer에 귀속합니다. SpecInfer도 §6.2에서 batch가 크면 이득이 준다고 보고했습니다 | Abstract, §1, §2 |
| ② | 문맥이 길고 batch가 크면 decode step 시간을 KV 읽기가 정하고, 검증과 decode가 같은 KV를 한 번 읽으므로 검증/decode 비용비가 1에 가까워집니다. 초안 KV를 고정 크기로 압축하면 초안/target 비용비는 0으로 갑니다 | §1, §3.2, Fig. 1·3 |
| ③ | StreamingLLM·SnapKV로 KV를 압축한 self-speculation 또는 작은 draft | §4, 장 37 |
| ④ | 통제 비교: LLaMA-3.1-8B, 8×A100, StreamingLLM self-speculation(budget 512, γ=2)에서 문맥 4,000은 batch 32 → 256에 가속이 0.90 → 0.76으로 떨어지고, 문맥 32,000은 batch 32 → 128에 1.22 → 1.35로 오릅니다. headline 2.51배는 SnapKV self-speculation, 8×H100, CWE, prefill 100,000, batch 41, γ=11의 값입니다 | Fig. 6·App. Table 3(§5.1), Table 2(§5.2) |
| ⑤ | prefill은 다루지 않고, FLOPS/대역폭 비가 큰 고급 GPU에서 효과가 크며, 동질 batch만 실험해 continuous batching과의 결합은 남겼습니다 | §6, §2 |

서사 표를 만들며 확인한 화면 사실 정정 후보입니다. 수정은 하지 않았습니다.

- 장 38 MagicDec 카드의 "batch 32~256"은 초록의 범위 문구이고, 2.51배 자체는 batch 41·prefill 100K의 값입니다.
- 장 5 계보도의 DFlash 2 → DSpark → DSpine 화살표는 원문 관계(DFlash → DSpark → DFlash 2 → DSpine)와 순서가 다릅니다.
- 장 24 P-EAGLE의 "K = 3에서 0.92~0.98배"는 원문 본문(0.98·0.92)과 Table 10(0.94·0.92)이 어긋나는 값입니다.

## 3. 통념을 뒤집은 논문

| 순위 | 논문 | 통념 → 이 논문 | 단독 장 판단 |
|---|---|---|---|
| 1 | MagicDec | 통념: batch가 크면 speculative decoding 이득이 없다(TurboSpec·Su 2023·SpecInfer) → 이 논문: 문맥이 길면(LLaMA-3.1-8B·8×A100에서 32K) batch를 키울수록 가속이 커진다 | 단독 장 3장. 원문이 통념과 출처를 명시하고, 같은 모델·하드웨어에서 문맥 길이만 바꿔 batch-가속 기울기의 부호가 바뀌는 표(App. Table 3)가 있습니다 |
| 2 | SoloSpec (Uno와 함께) | 통념: 초안은 target보다 훨씬 싸야 한다(Leviathan Table 2에서 T5-small이 T5-large보다 빠름) → 이 논문: batch 1에서는 본 모델 전체로 초안을 내도 τ 증가가 블록 비용 증가를 이겨 가장 빠르다 | 단독 장 후보. 통념은 deck이 장 11~12에서 스스로 세운 결론이라 대비가 선명합니다. 다만 원문이 이 통념을 명시해 반박하지는 않으므로, 제목의 "통념"은 deck 쪽 서술임을 밝혀야 합니다 |
| 3 | DFlash | 통념: diffusion LM은 같은 규모 AR보다 품질이 낮아 실용 가치가 작다 → 이 논문: draft 자리에서는 검증이 품질을 보장하므로 병렬성만 남는다 | 단독 장 후보(약함). 원문 §1이 "관점 전환"으로 서술하지만 통념의 출처를 특정하지 않습니다 |
| 참고 | DStreamer | "수락 길이가 길면 빠르다" → Table 1에서 τ가 낮은 DStreamer가 더 빠름 | 단독 장 불필요. 같은 논문 장의 ④에 넣으면 충분합니다 |

## 4. 장 구성 변경안

추천은 B안(53장)입니다. A안은 최소 변경 baseline입니다.

- A안(47장): 장 수를 유지하고 MagicDec 단독 장 1장만 추가합니다. 각 논문의 기존 장에 ①②④⑤ 문구를 더합니다. 공유 유도 장(17·20·25·33)에 묶인 논문 13편은 그림 장 한 장에 네 박자를 모두 넣어야 하는데, 현재 그림 장은 이미 그림과 수치 카드로 차 있어 rubric을 통과할 밀도가 나오지 않을 가능성이 큽니다.
- B안(53장): 공유 유도 장을 없애고 각 논문이 자기 첫 장에서 ①②를, 마지막 장에서 ④⑤를 갖게 합니다.

| 묶음 | 현재 | B안 | 바꿀 점 |
|---|---|---|---|
| 표지·결론·동기·계보도·통일 표기 | 6 | 6 | 계보도 화살표에 앞 논문의 ⑤를 라벨로 붙입니다. 순서를 DFlash → DSpark → DFlash 2 → DSpine으로 고치고, SpecInfer → EAGLE-2(정적 tree), SpecInfer → MagicDec(batch 한계), DeepSeek-V3 MTP → DMTP(순차 MTP), DFlash → DNeo 화살표와 DNeo·DMTP·JoDD 노드를 더합니다 |
| Blockwise Parallel | 2 | 2 | 장 7에 ①②, 장 8에 Table 1 통제 비교 |
| Leviathan · Chen | 4 | 4 | 두 논문 묶음. 장 9에 ①②, 장 12에 Table 2 draft 크기 비교와 ⑤(남는 연산 필요, chain 상한) |
| SpecInfer | 2 | 2 | ① 지수 감소 수락, ④ Table 2 폭 1 → 5, ⑤ 정적 tree·batch 한계(EAGLE-2와 MagicDec으로 이어짐) |
| Prompt Lookup | 2 | 2 | ④에 "통제 비교 없음" 표기 |
| Medusa · Gloeckle · DeepSeek-V3 MTP | 3 | 4 | Medusa 2장, Gloeckle 1장, DeepSeek-V3 MTP 1장. Gloeckle과 DeepSeek-V3는 ①이 학습 목표 쪽이라는 출처를 화면에 밝힙니다 |
| EAGLE 계열 | 5 | 7 | EAGLE 2, EAGLE-2 2, EAGLE-3 2, P-EAGLE 1 |
| 병렬 block drafter | 8 | 11 | DFlash 2, DSpark 2, DFlash 2 2, DSpine 2, DNeo 1, DMTP 1, JoDD 1. 순서를 원문 관계대로 바꿉니다 |
| self-drafter | 4 | 5 | Uno 1, DStreamer 2, SoloSpec 2(통념 제목 후보) |
| MagicDec | 2 | 3 | 단독. 제목 예: "통념: batch가 크면 이득이 없다 → MagicDec: 문맥이 길면 batch가 클수록 가속이 커진다" |
| 정리(요약표 3·비용·채택·한계) | 6 | 6 | 유지 |
| 마무리 | 1 | 1 | 유지 |
| 합계 | 45 | 53 | +8 |

B안에서 한 장만 받는 논문은 Gloeckle, DeepSeek-V3 MTP, P-EAGLE, DNeo, DMTP, JoDD, Uno 7편이며, 이 장들은 첫 장이 곧 마지막 장이므로 한 화면에 ①②④⑤를 모두 둡니다. 장 수를 줄이려면 DNeo·DMTP·JoDD를 원칙의 "후보 논문"(①②만 한 줄씩)으로 내려 "남은 문제" 장 하나로 묶는 방법이 있습니다. 이렇게 하면 52장이 되지만, 세 논문은 사용자가 한 장씩 넣으라고 요청한 논문이라 이 변경은 사용자 결정이 필요합니다.
