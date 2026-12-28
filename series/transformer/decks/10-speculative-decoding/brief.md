# 인수인계: deck-html, Speculative Decoding(Blockwise Parallel Decoding에서 DSpine·DStreamer·SoloSpec까지)

## 산출물

- 종류: deck-html
- 저장 경로: 이 brief와 같은 폴더(`series/transformer/decks/10-speculative-decoding/`)의 `deck.src.js`, `deck.js`, `deck.html`, 렌더 묶음 `render/`. deck 제목은 "Speculative Decoding", 날짜는 2026-12-21
- 독자: 사용자 본인(LLM post-training 연구자). decode가 memory-bound인 이유(KV·Serving deck), continuous batching은 안다. draft-then-verify의 무손실 원리, 초안을 만드는 방식(별도 모델·본 모델 head·feature drafter·병렬 block drafter·본 모델 adapter)의 계보, 배치 크기별 이득은 이 deck으로 익힌다
- goal:
  1. decode는 가중치 읽기에 묶여 같은 forward에 token 여러 개를 넣어도 시간이 거의 늘지 않는다는 동기에서 출발해, 초안을 누가 어떻게 만드는지에 따라 갈라진 계보를 계보도로 설명할 수 있다
  2. rejection sampling이 출력 분포를 target과 같게 유지하는 이유를 유도로 보이고, 각 방법이 초안 생성(순차·병렬, 별도 모델·본 모델), 검증 구조(chain·tree), 수락률 중 무엇을 바꿨는지 같은 그림으로 말할 수 있다
  3. 2026년 말 최신 drafter(DFlash 2, DSpine, DSpark, DStreamer, SoloSpec 등)의 차이와, 배치 크기가 커질 때 이득이 줄거나(continuous batching) 긴 문맥에서 되살아나는(MagicDec) 이유를 답할 수 있다
- 결론: speculative decoding은 decode가 memory-bound라 남는 연산으로 미래 token을 미리 만들고 target이 한 번에 검증하는 방법이며, 수정 rejection sampling 덕분에 출력 분포를 바꾸지 않는다. 초안은 별도 소형 모델(Leviathan) → 본 모델 위 head(Medusa·MTP) → target feature를 이어 받는 drafter(EAGLE 1~3) → 블록을 한 번에 채우는 병렬 drafter(DFlash·DSpine·DSpark) → 별도 모델 없이 본 모델 adapter가 KV를 공유해 만드는 self-drafter(DStreamer·SoloSpec)로 옮겨 왔고, 검증은 chain에서 tree(SpecInfer·EAGLE-2)로 넓어졌다. 이득은 배치가 커지면 줄지만 긴 문맥에서는 KV 읽기가 다시 병목이 되어 되살아난다
- 함께 넘길 대상: 목적은 정보 전달(본인 학습용 레퍼런스)
- 서사 표: 논문별 다섯 박자와 원문 근거 위치는 같은 폴더의 `narrative.md` 2절이 정본이다. 장 구성은 그 파일 4절의 B안(53장)을 따른다(사용자 승인 2026-12-21)

### 구성 지침

- 공통 원칙은 `series/transformer/decks/PRINCIPLES.md`를 모두 따른다(선택 논문은 갈래별로 묶어 표기). 구현 헬퍼는 앞 deck 아홉 개(`../01-kv-sharing-compression/` ~ `../09-inference-serving/`)의 `deck.src.js`에서 가져오고(가장 최근 `../09-inference-serving/`부터), deck.html과 render/를 열어 수준을 확인한다.
- 사용자 결정(2026-12-21)에 따른 묶음. 묶음마다 유도 장 + contribution 그림 장:
  1. 동기: decode step 시간은 가중치 읽기가 정하므로 token 여러 개를 넣어도 시간이 거의 늘지 않음(예시 구성의 실제 수치와 계산식)
  2. 원조: Blockwise Parallel Decoding(k개 head로 미래 k token 제안, predict-verify-accept, greedy 한정)
  3. 무손실 검증: Leviathan + Chen(수락 확률 min(1, p/q), 거절 시 (p−q)+ 재샘플, 출력 분포 보존 유도, 기대 수락 길이)
  4. token tree: SpecInfer(token tree, tree attention mask로 한 번에 검증, 다중 가지 무손실)
  5. draft 없는 방법: Prompt Lookup Decoding(prompt n-gram 복사)
  6. 본 모델 안의 head: Medusa(위치별 독립 head, 고정 tree, typical acceptance) → Gloeckle MTP(사전학습 objective, self-speculative) → DeepSeek-V3 MTP(순차 모듈로 causal chain 보존)
  7. feature drafter: EAGLE(feature 수준 autoregressive drafter + 한 step 앞 sampled token) → EAGLE-2(신뢰도 기반 동적 tree) → EAGLE-3(다층 feature 융합, training-time test) → P-EAGLE(공유 hidden으로 병렬 drafting)
  8. 병렬 block drafter(원문 관계 순서): DFlash(block diffusion drafter, KV injection) → DSpark(병렬 backbone + 경량 순차 헤드, 요청별 검증 길이) → DFlash 2(위치별 top-16 후보와 인접 쌍 bilinear 선택, 2-tap 합성곱) → DSpine(층마다 앞 위치 예측 feature를 gate로 주입). 같은 갈래로 DNeo(target feature 인코딩 개선), DMTP(native MTP가 첫 token, 병렬 drafter가 나머지), JoDD도 한 장씩 짧게 넣는다(사용자 요청). JoDD는 speculative decoding drafter가 아니라 discrete diffusion LM의 decoding head이므로 "같은 문제(병렬로 공개되는 token의 결합 분포)를 다른 쪽에서 다룬 방법"으로 표기한다
  9. 본 모델이 스스로 draft: Uno(AR 각 층에 diffusion LoRA, 한 모델이 draft·verify) → DStreamer(target KV 재사용 단일 패스 adapter, 별도 draft KV 0, 검증 생존 보상 GRPO, online RLVR 적응) → SoloSpec(고정 본 모델 attention에 LoRA만, 켜면 양방향 draft·끄면 causal 검증, prediction carry)
  10. 배치와 serving: MagicDec(긴 문맥에서 KV 읽기 병목으로 큰 배치에서도 이득)
- 선택 논문(조사 파일 3절의 "선택" 행: Sequoia, Hydra, REST, Lookahead, MTP 채택 모델 등)은 계보도와 요약표 본문에 갈래별로 묶어 이름만 넣는다.
- 통일 표기: 모든 방법을 같은 "초안·검증 그림"(본 모델 forward 상자, 초안 생성기 상자, 위치 t+1…t+γ 칸, 위치 사이 의존 화살표, forward 횟수 표시)과 "타임라인"(draft 단계와 verify 단계의 시간 막대)으로 그리고, 방법마다 바뀐 칸만 강조한다. 수락은 acceptance length τ(검증 한 번에 받아들인 평균 token 수) 표기로 통일한다.
- 시각화 방향: 시간축은 decode step 진행(draft → verify → accept를 steps로)이다. 구체 예시(작은 vocab 분포 p, q 값, γ = 3~4, 예시 문장)로 계산하고 각주에 식을 적는다.

## 사실

경로 약어: R = `series/transformer/research/10-speculative-decoding.md`(조사 파일), V = `<vault>/`(vault 루트). 식과 수치는 vault 노트로 대조하고, vault 노트가 없는 것은 arXiv 원문·블로그·프로젝트 페이지를 읽어 대조한다.

| 사실 | 값과 조건 | 얻은 방법 |
|---|---|---|
| 계보 요약·계보도 | R 1·2절 | R |
| Decode 병목 | decode step 시간은 가중치 HBM 읽기가 정하므로 같은 forward에 token 여러 개를 넣어도 시간이 거의 늘지 않음 | R 3절 0행 |
| Blockwise Parallel Decoding (2018, arXiv:1811.03115) | k개 출력 head로 미래 k token 제안, 다음 forward에서 맞는 prefix 수락, greedy 한정 | R 3절 1행, arXiv 원문 |
| Speculative Decoding (Leviathan 2022, arXiv:2211.17192) | draft γ token, target 한 번 검증, 수락 확률 min(1, p/q), 거절 시 (p−q)+ 재샘플로 분포 보존 | R 3절 2행, arXiv 원문 |
| Speculative Sampling (Chen 2023, arXiv:2302.01318) | 같은 수정 rejection sampling, 70B Chinchilla 분산 serving에서 2~2.5배 | R 3절 3행, arXiv 원문 |
| SpecInfer (2023, arXiv:2305.09781) | token tree 초안, tree attention mask로 한 번에 검증, 다중 가지 무손실 multi-step 검증 | R 3절 4행, arXiv 원문 |
| Medusa (2024, arXiv:2401.10774) | target 마지막 hidden 위 위치별 독립 head k개, head별 top-k 곱으로 고정 tree, typical acceptance | R 3절 5행, V `Inference/Speculative-Generation/MEDUSA.md` |
| Prompt Lookup Decoding (2023, GitHub) | prompt n-gram 일치로 다음 조각 복사, 입력과 출력이 겹칠 때 효과 | R 3절 6행, GitHub README |
| EAGLE (2024, arXiv:2401.15077) | target 마지막 층 feature 수준 autoregressive 1층 drafter, 한 step 앞 sampled token 입력 | R 3절 8행, V `Inference/Speculative-Generation/EAGLE.md` |
| EAGLE-2 (2024, arXiv:2406.16858) | drafter 신뢰도(누적 확률)로 tree 동적 확장·재정렬 | R 3절 9행, arXiv 원문 |
| EAGLE-3 (2025, arXiv:2503.01840) | low·mid·high 층 feature 융합해 token 직접 예측, training-time test | R 3절 10행, arXiv 원문 |
| P-EAGLE (2026, arXiv:2602.01469) | 학습 가능한 공유 hidden으로 EAGLE-3 drafter를 병렬화해 K token(평가 K=3·5·7)을 forward 한 번에, vLLM·H200 1장에서 EAGLE-3 대비 1.10~1.36배(GPT-OSS 120B·20B, Qwen3-Coder 30B; 1.36배는 K=7·동시성 2. K=3에서 Qwen3-Coder 30B HumanEval은 Table 10 기준 0.94배·0.92배(동시성 2·4)이고 본문은 0.98배·0.92배로 적음). 4층 drafter는 1층 대비 acceptance length +46% | R 3절 P-EAGLE 행, arXiv 원문 |
| Gloeckle MTP (2024, arXiv:2404.19737) | 공유 trunk 위 독립 head n개 사전학습 objective, self-speculative로 최대 3배 | R 3절 11행, arXiv 원문 |
| DeepSeek-V3 MTP (2024, arXiv:2412.19437 §2.2) | 순차 MTP 모듈(이전 깊이 hidden + 다음 token embedding → block)로 causal chain 보존, 학습 신호 densify가 주목적 | R 3절 12행, V `Models/DeepSeek/DeepSeek-V3.md` |
| DFlash (2026, arXiv:2602.06036) | 5층 block diffusion drafter가 블록 모든 위치(16)를 한 번에, target 여러 층 hidden을 drafter 모든 층 KV로 주입 | R 3절 14행, V `Inference/Speculative-Generation/DFlash-Block-Diffusion-for-Flash-Speculative-Decoding.md` |
| DFlash 2 (2026, 블로그 inco.ai/blog/dflash2) | 위치별 top-16 후보 중 인접 쌍 bilinear 점수로 경로 선택(+2.0M), 블록 내 2-tap 동적 합성곱(+16.5M). vLLM 정식 릴리스 포함 여부는 미확인 | R 3절 15행, V `Inference/Speculative-Generation/DFlash-2-Keep-Drafting-Parallel.md` |
| DSpine (2026-09-28, arXiv:2609.36173) | DFlash 계열 별도 초안 모델(5층)이 본 모델 여러 층 feature로 블록 병렬 생성, block-causal, 층마다 바로 앞 위치 예측 feature를 gate로 주입(adjacent causal injection). Qwen3-8B temperature 0 7개 벤치 평균 acceptance length DFlash 3.77 → 4.82, SGLang 처리량 DFlash 대비 +23.3%, DFlash 2 대비 4.82 대 4.39 | V `Inference/Speculative-Generation/Draft-in-Parallel-Condition-Through-Depth-Adjacent-Causal-Injection-for-Speculative-Decoding.md` |
| DSpark (2026, arXiv:2607.05147) | 병렬 backbone + 앞 token 하나만 보는 경량 순차 헤드(suffix decay 회복), 위치별 prefix 생존 확률 헤드와 배치→처리량 곡선으로 요청별 검증 길이 | R 3절 16행, V `Inference/Speculative-Generation/DSpark-Confidence-Scheduled-Speculative-Decoding-with-Semi-Autoregressive-Generation.md` |
| DNeo (2026) | 병렬 drafter가 target hidden을 받아 쓰는 방식(feature encoding)을 고친 구조 | V `Inference/Speculative-Generation/DNeo-Your-Parallel-Draft-Model-Needs-Better-Target-Feature-Encoding.md`(arXiv ID는 노트에서 확인) |
| DMTP (2026) | target과 함께 사전학습된 native MTP 모듈이 블록 첫 token을 제안하고 DFlash 같은 병렬 drafter가 나머지를 채움 | V `Inference/Speculative-Generation/DMTP-A-Better-First-Token-for-Block-Drafting-via-MTP.md` |
| JoDD (2026) | 동결된 discrete diffusion backbone 위 7만~13만 파라미터 low-rank linear-chain CRF head로 한 디노이징 단계에서 함께 공개되는 token의 결합 분포 | V `Inference/Speculative-Generation/Joint-Discrete-Diffusion.md` |
| Uno (2026, arXiv:2609.04010) | AR 각 층에 diffusion LoRA adapter, 한 모델이 draft·verify | R 4절, V `Inference/Speculative-Generation/Unlocking-Lossless-Speedups-in-LLMs-via-Discrete-Diffusion.md` |
| DStreamer (Apple, 2026-12-03, arXiv:2612.04814) | 별도 초안 모델 없이 본 모델 층의 rank-256 adapter가 본 모델 KV cache를 직접 읽어 다음 w=7 위치를 한 번의 병렬 pass로 제안, 별도 draft KV 0, 마스크 확산 초기화 후 검증 생존 보상 GRPO, DStreamer++는 online RLVR 중 adapter만 갱신. batch 128·문맥 2,048에서 DFlash draft KV 4.28 GiB 대 0, RLVR end-to-end AR-GRPO 대비 1.93~2.15배(Qwen3-4B·8B·14B) | V `Inference/Speculative-Generation/DStreamer-Acceptance-Aligned-Diffusion-Streaming-for-High-Throughput-Serving-and-Online-RLVR.md` |
| SoloSpec (NVIDIA, 2026-12-14, nvlabs.github.io/SoloSpec) | 고정 본 모델 attention 층에 LoRA만, 켜면 블록을 양방향으로 한 번에 초안·끄면 causal로 검증, 별도 초안 모델과 추가 KV 없음, prediction carry. batch 1에서 AR 대비 최대 3.7배, DFlash 대비 1.5배, 검증당 수락 token 1.3~2.3배 | 프로젝트 페이지 PDF |
| MagicDec (2024, arXiv:2408.11049) | 배치·context가 커지면 KV 읽기가 병목이 되어 다시 memory-bound, KV 압축 draft로 큰 batch에서도 가속. 수치는 버전마다 달라 최신 v4로 고정하고 버전을 각주에 적는다. headline 2.51배의 조건은 SnapKV self-speculation, 8×H100, CWE, prefill 100K, batch 41, γ=11(Table 2) | R 3절 17행, arXiv 원문 |

## 결정과 남은 일

- 대화에서 정한 것: 계보 deck은 하나씩 순서대로 만든다. 앞 deck 아홉 개가 승인됐고 그 피드백은 PRINCIPLES.md에 있다. 이 deck의 10개 묶음과 DSpine·DStreamer·SoloSpec·DNeo·DMTP·JoDD 포함은 사용자가 2026-12-21에 결정했다.
- 미확인(화면에 그 주장이 있을 때만 각주에 짧게): DFlash 2의 vLLM 정식 릴리스 포함 여부. SoloSpec arXiv ID(2612.23239)는 2차 출처뿐이므로 프로젝트 페이지를 출처로 쓴다.

## 참고

- 조사 파일: R
- 공통 원칙과 앞 deck: `../PRINCIPLES.md`, `../01-kv-sharing-compression/` ~ `../09-inference-serving/`
