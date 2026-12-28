# 인수인계: deck-html, Attention Kernel(online softmax에서 FlashAttention-4까지)

## 산출물

- 종류: deck-html
- 저장 경로: 이 brief와 같은 폴더(`series/transformer/decks/08-attention-kernel/`)의 `deck.src.js`, `deck.js`, `deck.html`, 렌더 묶음 `render/`. deck 제목은 "Attention Kernel", 날짜는 2026-12-21
- 독자: 사용자 본인(LLM post-training 연구자). attention 식과 KV cache, 앞 deck의 MLA·sparse·linear attention은 안다. GPU 메모리 계층(HBM·SRAM·register), tiling, online softmax, warp·thread block 병렬화, Hopper·Blackwell 하드웨어 기능(TMA, WGMMA, TMEM, 2-CTA MMA)이 attention kernel 설계를 어떻게 바꿨는지는 이 deck으로 익힌다
- goal:
  1. 표준 attention 구현이 N×N 행렬을 HBM에 쓰고 읽는 것이 왜 병목인지(메모리 계층과 roofline) 설명하고, online softmax와 tiling으로 그 왕복을 없애는 FlashAttention의 원리를 유도로 보일 수 있다
  2. FA2(병렬화·work partitioning) → Flash-Decoding(decode split-KV) → FA3(Hopper 비동기·FP8) → FA4(Blackwell, exp·SMEM 병목)에서 하드웨어 세대마다 병목이 어디로 옮겨 갔는지 그림으로 말할 수 있다
  3. FlexAttention·FlashInfer의 범용화 방향과, MLA·sparse·linear 같은 모델 변형이 kernel에 요구하는 것(공유 latent 읽기, gather, fused 압축, chunkwise 상태 전달)을 답할 수 있다
- 결론: attention kernel 계보는 연산량이 아니라 메모리 왕복을 줄여 온 역사다. online softmax로 N×N을 SRAM 안에서 끝내는 tiling(FlashAttention)이 출발점이고, 이후 세대는 병렬화 단위(FA2, Flash-Decoding)와 하드웨어 비동기성(FA3의 TMA·WGMMA, FA4의 TMEM·2-CTA)을 따라 병목을 옮겨 왔다. 2025~2026년에는 kernel을 손으로 짜지 않는 범용화(FlexAttention, FlashInfer)와 MLA·sparse·linear 모델 변형을 위한 전용 kernel(FlashMLA, DSA gather, fla)이 함께 자랐다
- 함께 넘길 대상: 목적은 정보 전달(본인 학습용 레퍼런스)

### 구성 지침

- 공통 원칙은 `series/transformer/decks/PRINCIPLES.md`를 모두 따른다. 구현 헬퍼는 앞 deck 일곱 개(`../01-kv-sharing-compression/` ~ `../07-ffn-moe/`)의 `deck.src.js`에서 가져오고(가장 최근 `../07-ffn-moe/`부터), deck.html과 render/를 열어 수준을 확인한다.
- 사용자 결정(2026-12-21)에 따른 묶음. 묶음마다 유도 장 + contribution 그림 장:
  1. 동기: GPU 메모리 계층(HBM·SRAM의 대역폭과 용량, 공식 사양 값만), 표준 구현이 S = QKᵀ와 P = softmax(S)를 HBM에 쓰고 읽는 바이트, roofline(산술 강도). 예시 구성(N, d, BF16)의 실제 수치와 계산식
  2. IO-aware tiling: online softmax(max와 합을 한 번의 순회로 갱신) → FlashAttention(Q·K·V tile, SRAM 안에서 끝내기, backward는 LSE만 저장해 재계산, HBM 접근 Θ(N²d²/M))
  3. 병렬화: FA2(루프 순서를 Q 외부로, seq 축 병렬화, warp split-K 제거, 비matmul FLOPs 감소) → Flash-Decoding(query 길이 1이라 CTA 부족 → KV split 후 LSE로 합치기)
  4. 하드웨어 세대: FA3(Hopper TMA·WGMMA 비동기, producer/consumer warp 분리, ping-pong, GEMM–softmax overlap, FP8 블록 양자화와 incoherent processing) → FA4(Blackwell에서 tensor core가 빨라져 SMEM 트래픽과 exp가 병목, 소프트웨어 exp 다항식 근사, 조건부 rescale, TMEM·2-CTA MMA, CuTeDSL)
  5. 범용화: FlexAttention(score_mod·mask_mod와 block mask로 torch.compile이 kernel 생성) + FlashInfer(paged·ragged·radix KV를 block-sparse 포맷으로 통일, plan 단계 split-K 배정, persistent kernel JIT) 한 묶음
  6. 모델 변형 kernel: FlashMLA(공유 latent KV 512+64를 head들이 함께 읽는 decode), NSA(선택 분기를 GQA 그룹이 같은 KV 블록을 읽게), DSA(FP8 indexer GEMM + 선택 KV gather + 짧은 FA), V4 CSA/HCA(압축·norm·RoPE·cache 삽입 fused) 한 파트. KV deck·Sparse deck이 방법 자체를 다뤘으니 kernel 관점만
  7. linear kernel: FlashLinearAttention(chunk 내부 matmul + chunk 사이 상태 전달) + DeltaNet WY 형식 요약 한 장(Linear deck 안내 한 줄)
- 선택 논문(조사 파일 3절의 "선택" 행)은 계보도와 요약표 본문에 이름만 넣는다.
- 통일 표기: 모든 kernel을 같은 "메모리 계층 그림"(HBM ↔ SRAM/SMEM ↔ register/TMEM, 화살표 굵기 = 바이트)과 "tile 격자"(Q tile × K/V tile, 어떤 tile을 어느 thread block·warp가 처리하는지 색)로 그리고, 방법마다 바뀐 칸만 강조한다. 하드웨어 세대 장은 "타임라인(Gantt)"으로 어떤 연산이 겹치는지 보인다.
- 시각화 방향: 시간축은 kernel 실행 타임라인(load·GEMM·softmax·store가 겹치는 모습)과 tile 순회 순서(steps)로 쓴다. 구체 예시(작은 N·d·tile 크기, 실제 바이트 수)로 계산하고 각주에 식을 적는다. 하드웨어 수치(대역폭, SRAM 크기, TFLOPS)는 공식 사양 값만 쓰고 확인하지 못하면 넣지 않는다.

## 사실

경로 약어: R = `series/transformer/research/08-attention-kernel.md`(조사 파일), V = `<vault>/`(vault 루트). 식과 수치는 vault 노트로 대조하고, vault 노트가 없는 것(Flash-Decoding, FlexAttention, FlashMLA)은 원문(블로그·arXiv·GitHub README)을 읽어 대조한다.

| 사실 | 값과 조건 | 얻은 방법 |
|---|---|---|
| 계보 요약·계보도 | R 1·2절 | R |
| 예시 GPU (H100 SXM, NVIDIA 공식) | HBM 80 GB, 3.35 TB/s, BF16 dense 약 989 TFLOPS(제품 페이지 1,979는 sparsity 기준), SMEM 최대 228 KB/SM(블록당 227 KB), register 64K×32bit/SM, SM 132개, L2 50 MB. SRAM 대역폭은 공식 수치가 없어 쓰지 않음 | NVIDIA 제품 페이지, Hopper tuning guide, Hopper 아키텍처 블로그 |
| FA4 하드웨어 가정 (Blackwell) | SM당 처리량(BF16 MMA 8192 ops/clock, SMEM 읽기 128 B/clock, exp 16 ops/clock, Hopper MMA 4096)은 NVIDIA 사양이 아니라 FA4 논문 §2.2 "Shifting bottlenecks"의 값으로 출처를 단다. Table 1(forward)·Table 3(backward)은 이 값으로 계산한 tile cycle 표다 | arXiv:2603.05451 §2.2, Table 1·3 |
| 표준 attention 구현 | QKᵀ(N×N)를 HBM에 쓰고 softmax 후 다시 읽음, HBM 접근 Θ(Nd + N²) | V `Architectures/Attention/IO-Aware-Implementation/FlashAttention.md` |
| online softmax (2018, arXiv:1805.02867) | max와 합을 한 번의 순회로 갱신 | R 3절 1행, V `Architectures/Attention/IO-Aware-Implementation/From-Online-Softmax-to-FlashAttention.md` |
| FlashAttention (2022, arXiv:2205.14135) | SRAM 크기 tile로 N×N을 HBM에 쓰지 않음, backward용으로 O와 행 통계 (m, ℓ)만 저장하고 P는 재계산, HBM 접근 Θ(N²d²/M) | R 3절 3행, V `Architectures/Attention/IO-Aware-Implementation/FlashAttention.md` |
| FlashAttention-2 (2023, arXiv:2307.08691) | 루프 순서 Q 외부, seq 축까지 thread block 병렬화, warp 간 split-K를 split-Q로, 비matmul FLOPs 감소, 행 통계를 LSE L = m + log ℓ 하나로 합침 | R 3절 4행, V `Architectures/Attention/IO-Aware-Implementation/FlashAttention-2.md` |
| Flash-Decoding (2023, Stanford CRFM 블로그) | decode에서 KV split 병렬 부분 attention, LSE로 합침 | R 3절 5행, 블로그 원문 |
| FlashAttention-3 (2024, arXiv:2407.08608) | TMA·WGMMA 비동기, producer/consumer warp, warpgroup ping-pong, intra-warpgroup GEMM–softmax overlap, FP8(블록 양자화, incoherent processing). FP8 RMSE 2.6배는 합성 outlier 입력(N(0,1) + N(0,100)·Bernoulli(0.001))에서 per-tensor FP8 대비 값이고, Table 3에서 블록 양자화를 빼도 9.3e-3으로 거의 같아 이득 대부분이 incoherent processing에서 온다. ablation(Table 2)은 non-causal FP16 forward | R 3절 9행, V `Architectures/Attention/IO-Aware-Implementation/FlashAttention-3.md` |
| FlexAttention (2024, arXiv:2412.05496) | score_mod/mask_mod + block mask로 torch.compile이 FA 형태 kernel 생성. "Hopper에서 FA3 처리량의 약 60%(처음 발표 때 약 80%)"와 "Blackwell 최소 sparse block 256 × 128"은 논문이 아니라 PyTorch 블로그(2026-03-04)의 값 | R 3절 12행, arXiv 원문, PyTorch 블로그 "FlexAttention + FlashAttention-4: Fast and Flexible" |
| FlashInfer (2025, arXiv:2501.01005) | page table·radix tree 같은 KV 구조를 BSR(block-sparse row) 하나로 통일(vector sparsity까지), Q/O는 ragged tensor, plan 정보는 CPU에서 계산, grid가 고정된 persistent kernel, 긴 KV는 여러 chunk로 split, JIT 생성 | R 3절 13행, arXiv 원문 3.1.1절·Appendix B(vault 노트에는 plan/run·persistent·split-K 서술이 없음) |
| FlashMLA (2025, GitHub deepseek-ai/FlashMLA) | MLA 공유 latent KV(512+64)를 head들이 함께 읽는 decode kernel, 이후 DSA sparse·V4/V4.1 FP8·FP4 KV decode로 확장. README에는 동기·통찰·한계 서술이 없다. 첫 공개(commit 414a2f3) `tests/test_flash_mla.py` 구성은 h_kv = 1, d = 576, d_v = 512, h_q ∈ {16, 32, 64, 128}(TP 8~1) | R 3절 14행, GitHub README 원문, 첫 공개 test 파일 |
| NSA kernel (2025, arXiv:2502.11089) | 선택 분기를 GQA 그룹 단위로 같은 KV 블록을 읽게 해 계산 sparsity를 메모리 접근 sparsity로 | R 3절 15행, V `Architectures/Attention/Sparse-Patterns/NSA.md` |
| DSA kernel (2025, arXiv:2512.02556) | FP8 lightning indexer GEMM으로 top-k, MLA MQA 모드로 선택 KV만 gather + 짧은 FA | R 3절 18행, V `Models/DeepSeek/DeepSeek-V3.2.md`, `Architectures/Attention/Sparse-Patterns/DeepSeek-Sparse-Attention.md` |
| FlashAttention-4 (2026, arXiv:2603.05451) | Blackwell에서 SMEM 트래픽과 exp가 병목(MMA 대비 25~60% 더 걸림), 소프트웨어 exp 다항식 근사, 조건부 rescale, TMEM·2-CTA MMA, CuTeDSL | R 3절 21행, V `Architectures/Attention/IO-Aware-Implementation/FlashAttention-4.md` |
| FlashLinearAttention (2023, arXiv:2312.06635) | chunk 내부 병렬 matmul + chunk 사이 d×d 상태 전달, IO-aware, fla 라이브러리 | R 3절 22행, V `Architectures/SSM-Recurrent/Gated-Linear-Attention-Transformers-with-Hardware-Efficient-Training.md` |
| DeltaNet WY (2024, arXiv:2406.06484) | 연쇄 Householder 곱을 WY 표현으로 압축해 chunkwise 병렬 학습 | R 3절 24행, V `Architectures/Attention/Subquadratic-Linear/Parallelizing-Linear-Transformers-with-the-Delta-Rule-over-Sequence-Length.md` |
| V4 CSA/HCA kernel (2026, arXiv:2606.19348 + vLLM 블로그 2026-04-24) | 논문: CSA m=4, HCA m′=128, top-k 512(Flash)/1024(Pro), indexer FP4, 압축 KV + sparse attention kernel과 cache layout 공동 설계(block 크기는 lcm(m, m′)의 배수, vault V4 노트. 절 번호는 미확인). vLLM 서빙 구현: Compressor + RMSNorm + RoPE + cache insertion을 한 fused kernel로(약 1.4~3배). fused kernel은 vLLM 구현으로 출처를 단다 | arXiv 원문, vLLM 블로그 원문 |

## 서사 표

논문마다 다섯 박자(문제·핵심 통찰·방법·근거·남은 한계)와 칸별 원문 근거 위치는 `narrative.md` 2절에 있다. 화면의 ①②④⑤는 이 표와 그 6절의 반영 기록을 따른다.

## 비교

없음

## 결정과 남은 일

- 대화에서 정한 것: 계보 deck은 하나씩 순서대로 만든다. 앞 deck 일곱 개가 승인됐고 그 피드백은 PRINCIPLES.md에 있다. 이 deck의 7개 묶음은 사용자가 2026-12-21에 승인했다.
- 미확인(화면에 그 주장이 있을 때만 각주에 짧게): 조사 파일 머리말의 arXiv API로 대조하지 못한 ID 12개.

## 참고

- 조사 파일: R
- 공통 원칙과 앞 deck: `../PRINCIPLES.md`, `../01-kv-sharing-compression/` ~ `../07-ffn-moe/`
