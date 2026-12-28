# Attention Kernel deck 논문 서사 진단 (2026-12-22)

이 파일은 deck을 고치기 전에 사용자가 확인할 진단표와 서사 표입니다. 기준은 `../PRINCIPLES.md`의 "## 논문 서사" 절이고, 다섯 박자는 ①문제 ②핵심 통찰 ③방법 ④근거 ⑤남은 한계입니다. 사용자가 B안을 승인해 2026-12-22에 deck을 42장으로 고쳤고, 반영 결과는 6절에 적었습니다.

결론부터 적습니다.

- 핵심 논문 14편 가운데 화면만 읽고 ①②④를 모두 답할 수 있는 논문은 없습니다. ①이 화면에 온전히 있는 논문은 online softmax 1편이고, 나머지는 첫 장 머리글이 "~하려면?" 같은 방법 질문이라 앞 kernel이 어디서 막혔는지(활용률·병목 수치)가 빠져 있습니다. ④를 통제 비교와 조건까지 보이는 논문은 FlashAttention(장 11)과 FA3(장 17) 2편입니다. ⑤는 14편 모두 논문 장에 없고, FA2·FA3·FlexAttention의 한계 세 개만 정리 장(35·37)에 흩어져 있습니다.
- 계보도(장 5) 화살표 16개 중 연결 rubric을 통과하는 화살표는 4개입니다. FlashInfer → FlashMLA 화살표는 원문 근거가 없습니다. FlashMLA README는 FlashAttention 2·3과 CUTLASS만 영감으로 밝힙니다.
- 원문 연결은 화면보다 훨씬 매끄럽습니다. online softmax 원문 §7이 "앞 layer와 fuse하면 메모리 왕복을 없앨 수 있지만 더 어렵다"로 끝나고 FlashAttention이 바로 그 일을 합니다. FlashAttention §5의 "변형마다 CUDA kernel을 새로 써야 한다"는 FlexAttention의 ①이 되고, FA2 §5의 "H100 기능(TMA, 4세대 tensor core, FP8)을 쓰지 않았다"는 FA3의 ①이 됩니다.
- 통념 단독 장 1순위는 FlashAttention입니다. 원문 §1이 근사 attention 연구를 두고 "FLOP 감소에 집중했고(FLOP은 실제 시간과 상관이 없을 수 있다) 메모리 접근 비용을 무시했다"고 명시하고, Fig. 2 왼쪽이 같은 구성에서 FLOP 66.6 → 75.2 G로 늘었는데 시간은 41.7 → 7.3 ms로 줄어든 통제 비교를 냅니다. 2순위는 FlashLinearAttention("선형 복잡도면 빠르다"), 3순위는 NSA("계산 sparsity면 빠르다")이며 둘 다 원문에 명시돼 있습니다.
- 장 구성은 38장에서 42장으로 늘리는 B안을 추천합니다(4절). 최소안 A는 39장입니다.

## 0. 표기와 근거 약어

상태 값은 speculative decoding 진단(`../10-speculative-decoding/narrative.md`)과 같은 넷입니다.

- 있음: 그 논문의 장 화면 본문(그림·카드·각주 포함)에 그 박자가 rubric 조건대로 있습니다.
- 부분: 화면에 있으나 조건이 빠졌습니다. ①은 막힌 지점 대신 방법 질문만 있거나 첫 장이 아닌 곳에만 있는 경우, ②는 방법 서술에 암시만 된 경우, ④는 headline만 있고 조건이 없거나 통제 비교가 원문에 있는데 쓰지 않은 경우입니다.
- 해설에만 있음: cue(해설)에만 있습니다.
- 없음: 화면과 해설 어디에도 없습니다. 정리 장(33~37)에만 있는 경우는 "없음"으로 세고 괄호에 장 번호를 적습니다.

근거 약어(vault 루트 `<vault>/` 기준):

| 약어 | 경로 또는 원문 |
|---|---|
| [OS] | arXiv:1805.02867 PDF(v2) 원문. vault에는 해설 노트 `Architectures/Attention/IO-Aware-Implementation/From-Online-Softmax-to-FlashAttention.md`만 있습니다 |
| [FA] | arXiv:2205.14135 HTML(v2), vault `Architectures/Attention/IO-Aware-Implementation/FlashAttention.md` |
| [FA2] | arXiv:2307.08691 HTML(v1), vault `Architectures/Attention/IO-Aware-Implementation/FlashAttention-2.md` |
| [FD] | Flash-Decoding 블로그 https://crfm.stanford.edu/2023/10/12/flashdecoding.html |
| [FA3] | arXiv:2407.08608 HTML(v2), vault `Architectures/Attention/IO-Aware-Implementation/FlashAttention-3.md` |
| [FA4] | arXiv:2603.05451 HTML(v1), vault `Architectures/Attention/IO-Aware-Implementation/FlashAttention-4.md` |
| [FX] | arXiv:2412.05496 HTML(v1) |
| [PTB] | PyTorch 블로그 "FlexAttention + FlashAttention-4: Fast and Flexible" https://pytorch.org/blog/flexattention-flashattention-4-fast-and-flexible/ (Last updated 2026-03-04) |
| [FI] | arXiv:2501.01005 HTML(v2), vault `Infrastructure/Inference-Systems/Memory-Management/FlashInfer.md` |
| [FM0] | FlashMLA 첫 README, commit 414a2f3(2025-02-24) https://github.com/deepseek-ai/FlashMLA/blob/414a2f3eedeb5ad3c4a6e89d8641e059519cacc9/README.md |
| [FM] | FlashMLA 현재 README https://github.com/deepseek-ai/FlashMLA (2026-09-30 릴리스 기준) |
| [NSA] | arXiv:2502.11089 HTML(v2), vault `Architectures/Attention/Sparse-Patterns/NSA.md` |
| [V32] | arXiv:2512.02556 HTML(v1), vault `Models/DeepSeek/DeepSeek-V3.2.md` |
| [V4] | arXiv:2606.19348 HTML(v1), vault `Models/DeepSeek/DeepSeek-V4.md` |
| [VB] | vLLM 블로그 https://vllm.ai/blog/2026-04-24-deepseek-v4, "Keeping the GPU Busy → (1) Kernel Fusion" |
| [GLA] | arXiv:2312.06635 HTML(v6), vault `Architectures/SSM-Recurrent/Gated-Linear-Attention-Transformers-with-Hardware-Efficient-Training.md` |
| [DN] | arXiv:2406.06484 HTML(v6), vault `Architectures/Attention/Subquadratic-Linear/Parallelizing-Linear-Transformers-with-the-Delta-Rule-over-Sequence-Length.md` |

원문은 2026-12-22에 웹 원문을 직접 읽어 대조했습니다. 일부 HTML 페이지는 뒷부분이 길어 fetch 도구가 요약으로만 돌려주었습니다. 그 부분에서 나온 칸은 "(요약으로만 확인)"이라고 붙였고, FA3 Table 2·3과 FA4 Table 3은 vault 노트의 표와 다시 대조해 맞는 것을 확인했습니다.

## 1. 진단표

장 번호는 `render/dark-NN.png` 순서입니다(38장). "들어오는 화살표"는 계보도(장 5)에서 이 논문으로 들어오는 화살표의 연결 rubric 판정입니다. PASS는 뒤 논문의 ①이 화면에서 앞 논문의 ⑤를 이어받거나 출처를 밝힌 경우입니다.

| 논문 | 장 | ① | ② | ④ | ⑤ | 현재 화면 문구 요약 | 들어오는 화살표 판정 |
|---|---|---|---|---|---|---|---|
| Online softmax (2018) | 7·8 | 있음 | 있음 | 없음 | 없음 | ①: 머리글 "3번 훑는 safe softmax에서 max와 합의 순회를 합치려면?", 식 "(x를 3번 읽음)", 카드 "max를 다 본 뒤에야 합을 셀 수 있음". ②: 제목 "기준을 옮기는 항 하나로 max와 합을 한 번의 순회에서". ④: 장 8은 손계산 예시뿐, 원문 V100 측정 없음 | AI → OS: PASS(약함). safe softmax라는 출처를 머리글에 밝힘. 단 원문은 attention이 아니라 vocabulary softmax를 다룬 논문이라 "Attention Is All You Need에서 나왔다"는 화살표 자체가 오해를 부릅니다 |
| FlashAttention (2022) | 9~11 | 부분 | 부분 | 있음 | 없음 | ①: 동기 장 3·4("S·P를 HBM에 써 32배 바이트", "바이트 41 µs가 시간을 정함")에 있고, FA 첫 장 9는 방법 질문 "softmax 가중치를 다 구하기 전에 출력 o를 쌓아 가려면?". 근사 attention이 FLOP만 줄이고 빨라지지 않았다는 원문 ①은 없음. ②: 장 11 제목 "FLOP이 13% 늘어도 HBM 바이트가 1/9이 되어 5.7배"에 암시(마지막 장). ④: 장 11 GPT-2 medium·A100·forward+backward의 Fig. 2 수치 | OS → FA: FAIL(OS의 ⑤ "앞 layer와 fuse하면 왕복이 사라짐"이 화면에 없고 FA ①도 동기 장의 표준 구현에서 옴) |
| FlashAttention-2 (2023) | 12·13 | 부분 | 부분 | 없음 | 없음(장 35 표 "남은 병목"에만) | ①: 머리글 "tensor core 밖에서 도는 나눗셈·rescale을 줄이려면?", 장 13 "CTA 16 → 2048"(예시). FA1 활용률 25~40%는 없음. ②: "나눗셈 블록마다 → 마지막 한 번" 카드. non-matmul FLOP이 16배 비싸다는 근거 없음. ④: FA2 장에는 예시 CTA 수뿐, 요약표 장 33 "FA 대비 약 2배"(조건 없음) | FA → F2: FAIL(FA 활용률 한계가 화면에 없음) |
| Flash-Decoding (2023) | 14·15 | 부분 | 있음 | 없음 | 없음 | ①: 식 "decode: CTA 수 = batch × head", 장 15 "바쁜 SM 16 → 128"(예시). 원문 "batch 1이면 GPU의 1% 미만"은 장 15 cue에만. ②: 제목 "조각별 LSE로 가중해 정확한 출력을 합칩니다". ④: 화면 수치는 모두 예시, 원문 CodeLlama-34B 최대 8배 없음 | F2 → FD: PASS(Q tile 병렬화가 decode에서 1개로 줄어드는 지점을 장 15 레인 "FA2: CTA 16개"로 이어받음) |
| FlashAttention-3 (2024) | 16~18 | 부분 | 부분 | 있음 | 없음(장 37 "FA3는 WGMMA에 묶임"에만) | ①: 머리글 "Hopper의 비동기 TMA·WGMMA로 FA2의 직렬 반복을 풀려면?". FA2 H100 활용률 35%는 없음. ②: 제목 "softmax를 앞 블록의 PV GEMM과 겹칩니다"(방법). exp 처리량이 matmul의 1/256이라는 근거 없음. ④: 장 17 ablation 661/582/570과 조건. 장 18 FP8 "오차 2.6배"는 조건 없음 | F2 → F3: PASS(약함. 머리글이 FA2의 직렬 반복과 Hopper 비동기를 함께 이름. 수치 없음) |
| FlashAttention-4 (2026) | 19~21 | 부분 | 부분 | 부분 | 없음 | ①: 머리글 "Blackwell에서 MMA만 빨라졌을 때 softmax 쪽 연산을 줄이려면?". 25~60% 수치는 장 20 cue에만. ②: 같은 머리글에 암시. ④: 장 21 "backward SMEM 3328 → 2688 cycle"은 논문의 roofline 계산값이고 측정이 아님. 측정 headline(1613 TFLOPs/s)은 요약표 장 33에만, "통제 비교 없음" 표기 없음 | F3 → F4: PASS(약함. ①의 출처가 하드웨어 세대 변화라는 외부 사건이고 머리글이 Blackwell을 밝힘) |
| FlexAttention (2024) | 22·23 | 부분 | 부분 | 부분 | 없음(장 37 "Hopper에서 FA3의 약 60%"에만) | ①: 머리글 "attention 변형마다 kernel을 새로 짜지 않으려면?", 식 "(변형마다 손으로 짠 kernel)". 원문의 "software lottery"(FA가 지원하는 변형만 쓸 수 있음)는 없음. ②: 제목 "점수 수정과 mask를 사용자 함수로 받고"(방법). ④: 장 23 "원문: full·partial을 나누면 약 15% 빨라짐"(조건 없음), FAv2 대비 통제 비교 미사용 | F2 → FX: FAIL(① 출처는 FA §5 "변형마다 새 CUDA kernel"인데 화면에 없고 화살표도 FA2에서 나옴) |
| FlashInfer (2025) | 24 | 없음 | 부분 | 없음 | 없음 | ①: 제목이 방법("page table을 BSR 행렬로 읽고 CPU plan이 긴 KV를 쪼개"). 가변 길이 부하 불균형, 시스템마다 따로 짠 kernel이라는 원문 ①은 없음. ②: 카드 "radix tree도 같은 BSR 행렬로 표현됩니다". ④: 예시 배정 그림뿐 | FD → FI: FAIL |
| FlashMLA (2025) | 25·26 | 부분 | 있음 | 없음 | 없음 | ①: 머리글 "MLA의 공유 latent KV를 decode에서 한 번만 읽으려면?", 장 26 카드 "MHA decode는 읽은 바이트마다 연산이 1번뿐이라 대역폭에 묶임"(마지막 장). ②: 제목 "128 head가 latent 하나를 K·V로 공유해 decode를 128행 행렬곱으로". ④: "강도 1 → 242"는 deck 계산이고, README 측정값(H800 3000 GB/s·580 TFLOPS)은 채택 장 36에만 | FI → FM: FAIL(원문 관계 없음, 정정 후보 1) |
| NSA kernel (2025) | 27 | 부분 | 있음 | 없음 | 없음 | ①: 위쪽 그림 "시간축 Q tile: query 4개가 서로 다른 블록을 고름 → 14개 읽음". 원문 §2.1 "계산 sparsity가 지연 감소로 이어지지 않는다"는 없음. ②: 카드 "계산 sparsity가 메모리 접근 sparsity가 됨". ④: 예시 블록 수뿐 | FA → NS: FAIL(① 출처는 기존 sparse attention 연구인데 화면에 없음) |
| DSA kernel (2025) | 28 | 없음 | 부분 | 없음 | 없음 | ①: 없음(제목이 결과 "core attention을 1.6%로"). ②: 흐름도 "lightning indexer: FP8 GEMM", 막대 "FP8 · head 적음". ④: 1.6%는 2,048/131,072 계산값 | NS → DS: FAIL(DSA의 MQA 모드가 NSA의 "KV를 여러 query가 공유해야 효율" 문장을 인용하는데 화면에 없음) |
| DeepSeek-V4 CSA/HCA (2026) | 29 | 부분 | 부분 | 부분 | 없음 | ①: 오른쪽 카드 "앞뒤의 작은 원소별 연산이 HBM 왕복을 만듦"(vLLM fused kernel 쪽만). 압축 자체의 ①은 없음. ②: 제목 "KV를 4:1·128:1로 압축해 읽을 항목을 줄이고". ④: "약 1.4~3배"(조건 없음), 논문 headline(V3.2 대비 KV 10%·FLOPs 27%) 없음 | DS → V4: FAIL |
| FlashLinearAttention (2023) | 30·31 | 부분 | 있음 | 없음 | 없음 | ①: 머리글 "softmax가 없는 linear attention을 IO-aware하게 계산하려면?". 원문 "기존 linear attention 구현은 FA보다 느림"은 없음. ②: 카드 "C×C 행렬곱으로 tensor core 사용", "상태를 SRAM에 두고". ④: 예시 N·C·d와 상태 크기뿐 | FA → GL: FAIL(약함. "IO-aware"라는 단어로만 이어짐) |
| DeltaNet 병렬화 (2024) | 32 | 부분 | 있음 | 없음 | 없음 | ①: 머리글 "delta rule의 연쇄 행렬곱을 chunk 단위 행렬곱으로 바꾸려면?"(방법 질문, 기존 학습 알고리즘이 순차라는 말 없음). ②: "WY: 곱을 저랭크 하나로", 카드 "d×d 누적 전이 대신 W·U만 저장". ④: 없음 | GL → DN: FAIL(DN ① 출처는 Schlag 2021의 순차 알고리즘인데 화면에 없음. 제목 "FLA chunk kernel의 V 자리만 바꿉니다"는 방법 연결만 보임) |

집계는 다음과 같습니다(14편).

| 박자 | 있음 | 부분 | 해설에만 | 없음 |
|---|---|---|---|---|
| ① | 1 | 11 | 0 | 2 |
| ② | 6 | 8 | 0 | 0 |
| ④ | 2 | 3 | 0 | 9 |
| ⑤ | 0 | 0 | 0 | 14 |

계보도 화살표 16개 판정은 다음과 같습니다. PASS 4개(AI → OS 약함, F2 → FD, F2 → F3 약함, F3 → F4 약함)입니다.

| 화살표 | 판정 | 원문에서 찾은 연결(⑤ → ①) |
|---|---|---|
| AI → OS | PASS(약함) | OS ①은 safe softmax(프레임워크 구현)의 4회 메모리 접근입니다. attention 논문에서 나온 문제가 아니므로 화살표를 "부품" 점선으로 바꾸거나 출처를 safe softmax로 적습니다 |
| OS → FA | FAIL | OS §7 Discussion "fusing them with the preceding layer will avoid memory round trip … more challenging" → FA가 softmax를 QKᵀ·PV와 한 kernel로 fuse |
| FA → F2 | FAIL | FA2 Abstract "FlashAttention … reaching only 25-40% of the theoretical maximum FLOPs/s". FA 원문의 ⑤가 아니라 FA2가 측정한 한계입니다. 화면에 "FA2가 측정한 FA의 한계"로 출처를 밝히면 PASS가 됩니다 |
| F2 → F3 | PASS(약함) | FA2 §4.1·§5 "H100 기능(TMA, 4세대 tensor core, FP8)을 쓰면 1.5~2배 더" → FA3 Abstract "FA2는 H100에서 활용률 35%" |
| F3 → F4 | PASS(약함) | 외부 사건(Blackwell). FA3는 WGMMA에 묶여 B200에서 돌지 않습니다(FA4 §5, 요약으로만 확인). FA4 §1 "tensor core만 두 배, 나머지는 그대로" |
| F2 → FD | PASS | FD 블로그 "FlashAttention parallelizes across the batch size and query length dimensions" → query 1개면 batch 1에서 GPU의 1% 미만 |
| FD → FI | FAIL | FD 블로그에는 한계 서술이 없습니다. FI §1 "naive implementation might suffer load-imbalance", 시스템마다 일부 특성만 다룬 kernel |
| FI → FM | FAIL | 원문 관계를 찾지 못했습니다. FM0 Acknowledgement는 FlashAttention 2·3과 CUTLASS만 밝힙니다 |
| F2 → FX | FAIL | 출처는 FA §5 "requires writing a new CUDA kernel for each new attention implementation" → FX Abstract "software lottery". 화살표 출발점을 FA로 바꾸는 편이 원문과 맞습니다 |
| FX → FX4 | FAIL | PTB "FlexAttention achieves roughly 60% of FlashAttention-3's throughput", "warp-specialized kernel … aren't expressible in our Triton-based implementation". FX4 노드는 장이 없습니다 |
| F4 → FX4 | FAIL | 같은 PTB. FA4의 CuTeDSL kernel이 FlexAttention backend가 됩니다 |
| FA → GL | FAIL | GLA §1 "existing algorithms for linear attention are not I/O aware and thus, in practice, slower than optimized implementations of softmax attention" |
| GL → DN | FAIL | DN §1 "the original work used a sequential algorithm that did not parallelize across sequence length"(출처 Schlag 2021). GLA의 ⑤가 아니라 다른 갈래에서 온 ①입니다 |
| FA → NS | FAIL | NSA §2.1 "The Illusion of Efficient Inference". 출처는 기존 sparse attention 연구입니다 |
| NS → DS | FAIL | V32 §2.1 "each key-value entry must be shared across multiple queries for computational efficiency (Yuan et al., 2025)"가 NSA를 인용합니다 |
| DS → V4 | FAIL | V32 §2.3: indexer는 여전히 O(L²) → V4가 KV를 m:1로 압축한 뒤 top-k를 겁니다. V4 §2.3 "attention이 지배적인 계산 병목" |

## 2. 서사 표

칸마다 원문 근거 위치를 괄호 대신 오른쪽 열에 답니다. ④는 통제 비교를 먼저 적고, 없으면 "통제 비교 없음"과 headline을 적습니다. "미확인"은 원문에서 확인하지 못한 항목입니다.

### Online normalizer calculation for softmax (Milakov·Gimelshein 2018, arXiv:1805.02867)

| 박자 | 내용 | 근거 |
|---|---|---|
| ① | 주요 프레임워크가 쓰는 safe softmax는 입력을 세 번 훑어(max, 합, 출력) 원소당 메모리 접근이 4번입니다. naive softmax는 3번이지만 overflow가 납니다. softmax는 원소당 연산이 적어 메모리 대역폭에 묶입니다 | [OS] §2(Algorithm 1·2), §5 |
| ② | max와 정규화 합을 한 번의 순회에서 함께 갱신하면(기준이 바뀔 때 이전 합에 보정 배수를 곱함) 원소당 접근이 4번에서 3번으로 줄고, 대역폭에 묶인 연산이라 그만큼 빨라집니다 | [OS] Abstract, §3 |
| ③ | (m, d) 점화식, 장 7·8 | [OS] §3 Algorithm 3 |
| ④ | 통제 비교: Tesla V100 PCIe 16GB, fp32, batch 4,000 vector에서 같은 GPU의 safe softmax 대비 V = 4,000부터 약 1.3배(접근 수 감소 1.33배와 일치). batch 10에서는 약 1.15배. TopK와 fuse하면 batch 4,000, V = 25,000에서 5배에 가까워집니다(fusion 2.5배 × online 2배) | [OS] §5, §6 Fig. 1·2·3 |
| ⑤ | online softmax와 TopK fusion도 여전히 메모리 대역폭에 묶이며, 앞 layer와 fuse하면 메모리 왕복을 없앨 수 있지만 더 어렵다고 남깁니다 | [OS] §7 Discussion |

### FlashAttention (Dao 2022, arXiv:2205.14135)

| 박자 | 내용 | 근거 |
|---|---|---|
| ① | 통념: attention을 빠르게 하려면 FLOP을 줄여야 한다. 근사 attention 연구는 이 방향으로 품질을 내주었지만 실제 시간은 빨라지지 않아 널리 쓰이지 못했습니다. 원문은 그 이유를 "FLOP 감소에 집중했고(FLOP은 실제 시간과 상관이 없을 수 있다) 메모리 접근 비용을 무시했다"고 씁니다. 표준 구현은 S·P를 HBM에 써서 Θ(Nd + N²) 접근이 필요합니다 | [FA] Abstract, §1 둘째 문단, §2.2, Theorem 2 |
| ② | GPU에서 연산 속도가 메모리 속도를 앞질렀으므로 attention은 HBM과 SRAM 사이 읽기·쓰기를 세는 IO-aware 알고리즘이어야 합니다. tiling으로 N×N을 SRAM 안에서 끝내면 재계산으로 FLOP이 늘어도 빨라집니다 | [FA] §1 셋째 문단, §3.2 |
| ③ | online softmax tiling, backward 재계산, 장 9·10 | [FA] §3.1 Algorithm 1(바깥 루프 K/V 블록 j, 안쪽 Q 블록 i) |
| ④ | 통제 비교: GPT-2 medium(N 1024, d 64, head 16, batch 64), A100, forward + backward에서 표준 대비 GFLOP 66.6 → 75.2, HBM R/W 40.3 → 4.4 GB, 시간 41.7 → 7.3 ms. 같은 구성에서 블록 크기를 키우면 HBM 접근과 시간이 함께 줄다가 256 넘어서는 연산이 병목이 됩니다(forward). end-to-end는 GPT-2 small 8×A100에서 HuggingFace 대비 3.5배, Megatron 대비 1.7~1.8배(본문 두 곳의 값이 다름), perplexity 같음 | [FA] §3.2 Fig. 2 왼쪽·가운데, §4.1 Table 2 |
| ⑤ | 변형마다 CUDA kernel을 새로 써야 하고 GPU 아키텍처 사이에 이식되지 않을 수 있습니다. multi-GPU IO 분석과 attention 밖 layer로의 확장은 남겼습니다 | [FA] §5 Limitations and Future Directions |

### FlashAttention-2 (Dao 2023, arXiv:2307.08691)

| 박자 | 내용 | 근거 |
|---|---|---|
| ① | FlashAttention은 A100 이론 최대 FLOPs/s의 25~40%(forward 30~50%, backward 25~35%)에 머무는데 최적화된 GEMM은 80~90%에 이릅니다. 원인은 thread block·warp 사이 작업 분할입니다. batch × head로만 병렬화해 thread block이 적으면(약 80개 미만) SM 108개를 채우지 못하고, warp 사이 split-K는 shared memory 쓰기·동기화·합산을 부릅니다 | [FA2] Abstract, §1, §3.2, §3.3 Fig. 3 |
| ② | A100은 matmul이 312 TFLOPs/s, non-matmul FP32가 19.5 TFLOPs/s라 non-matmul FLOP 하나가 matmul FLOP보다 16배 비쌉니다. 그래서 non-matmul 연산을 줄이고 matmul 비중을 높이며, 병렬화 단위를 sequence 축까지 넓힙니다 | [FA2] §3.1, §1 항목 1 |
| ③ | 나누지 않은 누적 + LSE 하나 저장, Q 블록 병렬화, split-Q, 장 12·13 | [FA2] §3.1.1(LSE L = m + log ℓ), §3.2, §3.3 |
| ④ | 각 변경을 따로 뗀 ablation은 없습니다. 통제 비교(end-to-end): 같은 GPT3-2.7B, 8k context, 8×A100 80GB에서 GPU당 학습 처리량이 FlashAttention 없음 80, FA1 175, FA2 225 TFLOPs/s(MFU 72%). kernel만은 A100 80GB SXM4, head 차원 64·128, 길이 512~16k에서 FA1 대비 약 2배(1.7~3.0배), 최대 230 TFLOPs/s(73%) | [FA2] §4.2 Table 1, §4.1 Fig. 4~6, §4 요약 |
| ⑤ | H100에서 특수 명령 없이 335 TFLOPs/s에 그쳤고, 새 기능(TMA, 4세대 tensor core, FP8)을 쓰면 1.5~2배 더 빨라질 것으로 보고 다음 일로 남겼습니다. 블록 크기는 손으로 정했습니다 | [FA2] §4.1, §5, §3.3 |

### Flash-Decoding (Dao·Haziza·Massa·Sizov 2023, Stanford CRFM 블로그)

| 박자 | 내용 | 근거 |
|---|---|---|
| ① | FlashAttention은 batch와 query 길이 축으로만 병렬화하는데 decode에서는 query 길이가 1이라, batch가 SM 수(A100 108개)보다 작으면 GPU 일부만 씁니다. batch 1이면 GPU의 1% 미만입니다. matmul로 풀면 GPU는 차지만 중간 결과를 쓰고 읽는 kernel을 여러 번 띄웁니다 | [FD] "Multi-head attention for decoding" |
| ② | KV 길이 축을 새 병렬 축으로 삼아 KV를 조각마다 병렬로 읽고, 조각별 log-sum-exp로 다시 가중해 합치면 정확한 결과가 나옵니다 | [FD] "Motivation", "Flash-Decoding" |
| ③ | KV split → 조각마다 FA(LSE 기록) → reduce, 장 14·15 | [FD] "Flash-Decoding" 3단계 |
| ④ | 통제 비교: 같은 CodeLlama-34B, batch 1, 길이 512~64k에서 PyTorch·FlashAttention v2(v2.2 이전)·FasterTransformer 대비 decode가 긴 sequence에서 최대 8배. end-to-end 측정 GPU는 그 절에 적혀 있지 않습니다. 단일 kernel(A100, f16, batch 1, query head 16, KV head 2, d 128)은 FlashAttention보다 최대 50배 빠르고 32k까지 시간이 거의 일정합니다 | [FD] "Benchmarks on CodeLlama 34B", micro-benchmark 절 |
| ⑤ | 한계 절은 없습니다. 짧은 prompt에서는 모든 방법이 비슷하고, 마지막 reduce 단계가 따로 필요합니다. 요청마다 길이가 다른 batch의 부하 배분은 다루지 않습니다(블로그에 서술 없음) | [FD] "Benchmarks", "Flash-Decoding" |

### FlashAttention-3 (Shah 외 2024, arXiv:2407.08608)

| 박자 | 내용 | 근거 |
|---|---|---|
| ① | FA2는 H100에서 활용률 35%로 최적화 GEMM(80~90%)에 크게 못 미칩니다. Ampere 명령을 그대로 쓰고, 동기식 모델을 따라 비동기(TMA, WGMMA)와 저정밀(FP8)을 쓰지 않기 때문입니다 | [FA3] Abstract, §1 |
| ② | H100은 FP16 matmul이 989 TFLOPS인데 exp 같은 특수 함수는 3.9 TFLOPS라, head 차원 128에서 exp가 matmul 시간의 50%를 차지합니다. 두 연산이 다른 유닛에서 돌므로 비동기로 겹치면 softmax를 GEMM 아래 숨길 수 있습니다 | [FA3] §3.1 |
| ③ | producer/consumer warp 분리, ping-pong, warpgroup 안 2단 pipeline, FP8 블록 양자화 + incoherent processing, 장 16~18 | [FA3] §3.1~§3.3 |
| ④ | 통제 비교: H100, non-causal FP16 forward, batch 4, 길이 8448, head 16, d 128에서 전체 661 TFLOPs/s, GEMM–softmax pipeline 없이 582, warp 분리 없이 570. FP8 정확도: 합성 outlier 입력(N(0,1) + N(0,100)·Bernoulli(0.001)), FP64 기준 RMSE가 per-tensor FP8 baseline 2.4e-2 대 FA3 9.1e-3(2.6배). 블록 양자화를 빼면 9.3e-3, incoherent processing을 빼면 2.4e-2로 이득 대부분이 incoherent processing에서 옵니다 | [FA3] §4.2 Table 2, §4.3 Table 3, vault [FA3] 218~242행 |
| ⑤ | LLM 추론 최적화, FP8 persistent kernel(짧은 길이·causal에서 cuDNN보다 느림), 대규모 학습에서 저정밀 attention 연구를 남겼습니다. WGMMA는 Hopper 전용이라 FA3는 B200에서 돌지 않습니다 | [FA3] §5(vault [FA3] TL;DR의 한계 문장과 일치), 각주 2, [FA4] backward benchmark 주석 "FA3는 B200에서 실행되지 않음"(vault [FA4] 282행) |

### FlashAttention-4 (Zadouri 외 2026, arXiv:2603.05451)

| 박자 | 내용 | 근거 |
|---|---|---|
| ① | 비대칭 하드웨어 확장: Blackwell은 BF16 MMA가 SM당 clock당 8192 op로 Hopper의 두 배인데 SMEM(128 B)과 exp 유닛(16 op)은 그대로입니다. 그래서 SMEM 트래픽과 exp가 MMA보다 25~60% 더 걸려 실행 시간을 지배합니다 | [FA4] Abstract, §1, §2.2 "Shifting bottlenecks" |
| ② | tensor core가 충분히 빨라졌으니 병목은 SMEM과 exp이고, 알고리즘(exp 일부를 FMA 다항식으로, 조건부 rescale)과 kernel pipeline(TMEM, 2-CTA)을 함께 바꿔 이 둘을 줄여야 합니다 | [FA4] §1, §6(요약으로만 확인) |
| ③ | 행 원소 10~25%의 exp를 3차 다항식으로(BF16 1 ULP 안), 조건부 rescale(τ = log₂256 = 8.0), TMEM·2-CTA backward, 장 19~21 | [FA4] §3.1.3, §3.1.4, §3.2 |
| ④ | 기법별 통제 비교 없음(ablation은 결정적 backward 스케줄 변형뿐). roofline 계산: 128³ tile forward에서 MMA 1024·SMEM 768·exp 1024 cycle, backward 1-CTA에서 MMA 2560·SMEM 3328, 2-CTA에서 SMEM 2688. 측정 headline: B200, BF16, head 차원 64·128·(192, 128), 길이 1k~32k(총 약 32k token)에서 최대 1613 TFLOPs/s(약 71%), cuDNN 9.13 대비 최대 1.3배, Triton 대비 최대 2.7배. 측정 GPU 표기가 본문(B200)과 App. A.1(B100)에서 다릅니다 | [FA4] §3.1.1 Table 1, §3.2.1 Table 3, §5 Fig. 4, App. A.1, vault [FA4] 167·217~225행 |
| ⑤ | 한계 절은 없습니다. 기법 다수가 Blackwell 전용이고, 결정적 backward는 비결정 대비 최대 75% 속도입니다 | [FA4] §6, App. A.2(요약으로만 확인) |

### FlexAttention (Dong 외 2024, arXiv:2412.05496)

| 박자 | 내용 | 근거 |
|---|---|---|
| ① | FlashAttention의 중요성과 monolithic 구조 때문에 새 변형을 시도하려는 연구자는 "software lottery"에 걸립니다. FA가 지원하는 몇 가지 변형만 쓸 수 있고, 변형을 조합하면 kernel 수가 조합 폭발합니다. fused attention kernel은 기존 컴파일러 접근으로 생성되지 않았습니다 | [FX] Abstract, §1 첫·둘째 문단 |
| ② | 대부분의 attention 변형은 softmax 전 점수 행렬에 원소별 수정을 거는 것으로 표현되므로, 그 수정만 사용자 함수로 받아 손으로 짠 FA 템플릿에 끼우면 됩니다 | [FX] §1.1(Eq. 1), §4.1 |
| ③ | score_mod·mask_mod, BlockMask(기본 block 128), full/partial block 분리, 장 22·23 | [FX] §4.2 |
| ④ | 통제 비교: H100(전력 650W·대역폭 2.4 TB/s 제한), KV 256 MiB, head 차원 64, bf16에서 causal은 FAv2 대비 forward 1.00~1.22배, backward 0.86~1.05배이고 FAv2가 지원하는 변형 전체로는 0.68~1.43배. full·partial block 분리는 causal 같은 패턴에서 약 15% 향상. paged attention 오버헤드는 평균 1% 미만 | [FX] §6.1, §6.2 Fig. 7, §4.2 "Full Block Optimization", §6.4 Fig. 12 |
| ⑤ | 논문에 한계 절은 없습니다. 후속 PyTorch 블로그는 Hopper에서 FA3 처리량의 약 60%(처음 발표 때 약 80%)이고, deep pipeline·warp specialization kernel을 Triton으로 표현할 수 없어 Blackwell에서 격차가 더 커졌다고 씁니다 | [PTB] "Democratizing attention research with FlexAttention", "Blackwell: bigger tensor cores, bigger problems" |

### FlashInfer (Ye 외 2025, arXiv:2501.01005)

| 박자 | 내용 | 근거 |
|---|---|---|
| ① | 서빙 시스템마다 KV 구조(page, radix tree, ragged)의 일부만 다루는 전용 attention을 따로 구현해 유지 비용이 크고, 요청 길이가 제각각이면 단순 구현은 부하 불균형을 겪습니다. FlashAttention은 decode에 맞지 않는 tile 크기를 씁니다 | [FI] §1, §4.2 |
| ② | page table과 radix tree는 모두 block-sparse 행렬 하나로 통일되고, grid 크기가 고정된 persistent kernel에 CPU가 미리 작업을 배정하면 부하 균형과 CUDA Graph 캡처를 함께 얻습니다(Stream-K 영감, atomic 없이 결정적) | [FI] §3.1.1, §3.3.1 |
| ③ | BSR 포맷, plan/run, 가변 tile, JIT, 장 24 | [FI] §3 |
| ④ | 통제 비교: Llama-3.1-8B-Instruct, H100 SXM5, SGLang, 길이 U(4096, 16384)에서 부하 균형 유무만 바꾸면 ITL 13.89 → 8.63 ms(Triton backend 11.08 ms). end-to-end: SGLang v0.3.4에서 Triton backend 대비 ITL 29~69% 감소(Llama 3.1 8B 1×H100, 70B 4×H100, P99 TTFT 200 ms 이하) | [FI] App. G.3 Table 6·7, §4.1 Fig. 7 |
| ⑤ | forward만 지원합니다. Hopper TMA가 고정 stride 접근만 지원해 sparse prefill이 dense보다 약 10% 느립니다 | [FI] §6, App. B |

### FlashMLA (DeepSeek 2025-02, GitHub deepseek-ai/FlashMLA)

| 박자 | 내용 | 근거 |
|---|---|---|
| ① | 원문에 동기 없음(화면에 그렇게 표시). README에는 문제 서술이 없고 "Hopper GPU용 MLA decoding kernel, 가변 길이 서빙에 최적화"라는 소개만 있습니다. 장 26의 "MHA decode는 읽은 바이트마다 연산이 1번"은 deck 계산이며 원문 문장이 아닙니다 | [FM0] Introduction |
| ② | 원문에 서술 없음(화면에 그렇게 표시). "128 head가 latent 하나를 공유해 128행 행렬곱이 된다"는 deck의 유도입니다. README는 "h_kv must be 1", "d_v can only be 512"만 적습니다 | [FM] Usage |
| ③ | 공유 latent 576(512 + RoPE 64), paged KV block 64, BF16, 장 25·26 | [FM0] "Currently released", [FM] |
| ④ | 통제 비교 없음. H800 SXM5, CUDA 12.6에서 memory-bound 구성 최대 3000 GB/s, compute-bound 구성 최대 580 TFLOPS. 비교 대상은 README에 없습니다 | [FM0] "Benchmark" |
| ⑤ | 미확인(README에 한계 서술 없음). 2026-09-30 릴리스에서 Hopper 지원을 빼고 SM100·SM103·Ascend 950으로 옮겼습니다 | [FM] News |

### NSA kernel (Yuan 외 2025, arXiv:2502.11089)

| 박자 | 내용 | 근거 |
|---|---|---|
| ① | 통념: attention 계산을 sparse하게 만들면 빨라진다. 원문 §2.1 "The Illusion of Efficient Inference"는 많은 방법이 계산 sparsity를 얻고도 지연을 줄이지 못했다고 지적합니다. prefill이나 decode 한쪽만 sparse하거나, GQA에서는 그룹 안 query head들의 선택 합집합을 읽어야 해 메모리 접근이 줄지 않기 때문입니다 | [NSA] §1, §2.1 |
| ② | GQA 그룹의 query head는 같은 sparse KV 블록을 공유하므로, query 위치마다 그룹의 head 전체를 SRAM에 올려 선택한 KV 블록을 한 번만 읽으면 계산 sparsity가 메모리 접근 sparsity가 되고 산술 강도가 최적에 가까워집니다 | [NSA] §3.4 Fig. 3, §3.3.2 Eq. 10 |
| ③ | group-centric loading, shared KV fetching, grid 바깥 루프, 장 27 | [NSA] §3.4 |
| ④ | 통제 비교: 8×A100, GQA 그룹 g = 4, 그룹당 head h = 16, d_k 192, d_v 128, 선택 블록 64 token × 16개에서 Triton FlashAttention-2 대비 64k 길이 forward 최대 9.0배, backward 6.0배. decode 11.6배는 측정이 아니라 메모리 접근량(65,536 대 5,632 token)으로 계산한 기대 속도입니다 | [NSA] §4.1, §5.1 Fig. 6, §5.2 Table 4 |
| ⑤ | 미확인(한계 절 없음). §6.2는 인접 token 사이 의미 관계를 더 조사해야 한다고만 씁니다 | [NSA] §6.2 |

### DSA kernel (DeepSeek-V3.2 2025, arXiv:2512.02556)

| 박자 | 내용 | 근거 |
|---|---|---|
| ① | vanilla attention에 의존하면 긴 sequence에서 효율이 크게 제한됩니다 | [V32] §1 |
| ② | head가 적고 FP8로 돌릴 수 있는 lightning indexer로 query마다 KV 2,048개를 고르고, KV 항목을 여러 query가 공유해야 효율이 나오므로(NSA 인용) MLA의 MQA 모드 위에 얹습니다 | [V32] §2.1, §2.1.1 |
| ③ | indexer I_{t,s}, top-k 2,048, gather + MQA attention, 장 28 | [V32] §2.1 |
| ④ | 통제 비교: V3.1-Terminus의 128K 확장 데이터와 같은 분포로 학습하고 같은 post-training을 적용하면 벤치마크에서 큰 하락이 없습니다(AA-LCR은 4점 높음). 비용은 H800 실서비스 측정에서 GPU 시간당 2 USD로 환산한 백만 token당 비용 곡선입니다(Fig. 3) | [V32] §2.1.1, §2.2, §2.3 Fig. 3 |
| ⑤ | 핵심 attention은 O(Lk)가 되지만 indexer 자체는 여전히 O(L²)입니다. 결론의 한계는 지식·token 효율 쪽이라 kernel과 무관합니다 | [V32] §2.3, §5(요약으로만 확인) |

### DeepSeek-V4 CSA/HCA (DeepSeek 2026, arXiv:2606.19348 + vLLM 블로그)

| 박자 | 내용 | 근거 |
|---|---|---|
| ① | 1M context에서 attention이 모델의 지배적인 계산 병목이 됩니다. vanilla attention의 이차 복잡도가 근본 제약입니다 | [V4] §1, §2.3 |
| ② | m개 token을 KV 하나로 압축한 뒤 top-k를 거는 CSA(m = 4)와 압축률이 큰 dense HCA(m′ = 128)를 섞으면 읽을 KV 항목 자체가 줄어듭니다. kernel은 block마다 token 수가 달라도 성능이 떨어지지 않도록 cache layout과 함께 설계합니다 | [V4] §2.3, §4.2.1, §3.5.1(요약으로만 확인) |
| ③ | CSA/HCA, top-k 512(Flash)·1,024(Pro), indexer FP4, vLLM fused 압축 kernel, 장 29 | [V4] §4.2.1(요약으로만 확인), §2.3.4 |
| ④ | 통제 비교는 읽은 범위에서 찾지 못했습니다(§3.2~§5.1은 요약으로만 확인해 배제하지 못함). headline: 1M context에서 V4-Pro가 V3.2 대비 token당 FLOPs 27%, KV cache 10%(FP8 환산), Flash는 10%·7%. vLLM: Compressor + RMSNorm + RoPE + cache 삽입 fused kernel이 unfused 대비 약 1.4~3배(GPU·batch·길이 조건 없음) | [V4] Abstract, §1, Fig. 1 오른쪽, [VB] |
| ⑤ | 검증된 구성 요소를 많이 남겨 구조가 복잡하고, 일부 기법(Anticipatory Routing, SwiGLU Clamping)의 원리를 충분히 이해하지 못했습니다 | [V4] §6 |

### FlashLinearAttention (Yang 외 2023, GLA arXiv:2312.06635)

| 박자 | 내용 | 근거 |
|---|---|---|
| ① | 통념: linear attention은 선형 복잡도라 softmax attention보다 빠르다. 원문은 기존 linear attention 구현이 I/O-aware하지 않아 실제로는 2K~4K 길이에서 FlashAttention보다 느리다고 명시합니다. 순환 형태는 총 FLOP이 가장 적지만 실제 시간 효율로 이어지지 않습니다 | [GLA] Abstract, §1, §3.2 "Recurrent form"·"Chunkwise form" |
| ② | chunkwise 형태는 대부분의 연산을 matmul로 바꿔 tensor core를 쓰게 하고, 메모리 이동과 병렬성을 맞바꿉니다. 상태를 HBM에 쓰지 않는 쪽은 메모리를 아끼고, 쓰는 쪽(메모리 약 10~20% 증가)은 sequence 병렬성을 얻습니다 | [GLA] Abstract, §3.2, §3.3 |
| ③ | chunk 안 C×C matmul + chunk 사이 상태, 실체화/비실체화, 2단 chunking, 장 30·31 | [GLA] §3.3, §4.3(요약으로만 확인) |
| ④ | 통제 비교: 단일 H100, batch 32, head 16, head 차원 64, chunk 64에서 FlashLinearAttention 두 버전(실체화 유무) 모두 FlashAttention-2보다 빠르고 1K 길이에서도 앞섭니다. 정확한 배수는 로그 축 그림이라 미확인입니다 | [GLA] Abstract, Fig. 2 |
| ⑤ | 비실체화 버전은 sequence 병렬성이 없고, 계산 자원이 부족해 더 큰 규모 실험을 하지 못했습니다 | [GLA] §3.3, §5.4(요약으로만 확인) |

### DeltaNet 병렬화 (Yang 외 2024, arXiv:2406.06484)

| 박자 | 내용 | 근거 |
|---|---|---|
| ① | DeltaNet의 원래 학습 알고리즘(Schlag 2021)은 엄격히 순차라 sequence 길이 축으로 병렬화하지 못해 하드웨어 효율이 낮습니다. 출처는 GLA가 아니라 DeltaNet 원 논문입니다 | [DN] Abstract, §1, §2.2 |
| ② | delta rule 갱신은 일반화된 Householder 변환이므로 그 곱을 WY 표현으로 압축하면 매 step d×d 상태를 실체화하지 않아도 되고, chunk 단위 matmul로 바꿀 수 있습니다. 순차 점화식은 UT 변환으로 tensor core 연산이 됩니다 | [DN] §1, §3.1, §3.2 "Practical considerations" |
| ③ | WY(W, U), UT 변환, chunkwise 식, 장 32 | [DN] §3.2 Eq. 6~9 |
| ④ | 통제 비교: model 차원 2048, head 차원 64·128·256, batch × 길이 = 16,384에서 chunkwise가 순환 DeltaNet보다 빠르고 길이·head 차원이 클수록 격차가 커집니다(순환 kernel도 원 CUDA kernel보다 2배 빠른 기준, 둘 다 Triton). 배수는 그림으로만 제시되고 GPU는 그 그림에 미기재. 1.3B 모델 단일 H100 학습 처리량은 GLA에 가깝고 Mamba보다 빠릅니다(수치는 본문에 없음) | [DN] §3.2 Fig. 1, §4.2 Fig. 6(vault [DN] 3.1·3.9절과 대조) |
| ⑤ | 상태 행끼리 의존해 head 차원을 tile로 쪼갤 수 없어 학습 속도가 GLA보다 느리고, 명시적 decay가 없어 길이 일반화가 제한됩니다 | [DN] Limitations(vault [DN] Limitations 1·2와 대조) |

## 3. 통념 장 후보

| 순위 | 논문 | 통념 → 이 논문 | 원문 명시 | 단독 장 판단 |
|---|---|---|---|---|
| 1 | FlashAttention | 통념: attention을 빠르게 하려면 FLOP을 줄여야 한다 → FA: FLOP이 13% 늘어도(66.6 → 75.2 G) HBM 바이트가 1/9이 되어 5.7배 빨라진다(41.7 → 7.3 ms) | 명시. §1 둘째 문단이 근사 attention 연구에 귀속해 "FLOP 감소에 집중했고(FLOP은 실제 시간과 상관이 없을 수 있다) 메모리 접근 비용을 무시했다", §3.2가 "FLOP이 더 많은데도"라고 씁니다 | 단독 장. 같은 GPT-2 medium·A100 구성의 통제 비교(Fig. 2 왼쪽)가 있고, 장 11이 이미 그 수치를 그립니다. 장 11 앞에 통념 장을 두거나 장 11 제목을 "통념: FLOP을 줄여야 빠르다 → FA: FLOP이 늘어도 5.7배"로 바꿉니다. deck 결론("연산량이 아니라 HBM 왕복")과 같은 축이라 장 2 결론과도 이어집니다 |
| 2 | FlashLinearAttention | 통념: linear attention은 선형 복잡도라 softmax attention보다 빠르다 → GLA: 기존 구현은 2K~4K에서 FA보다 느리고, I/O-aware chunkwise kernel이어야 1K에서도 FA2를 앞선다 | 명시. Abstract·§1·§3.2. 순환 형태가 "총 FLOP이 가장 적어도 실제 시간 효율로 이어지지 않는다"(§3.2)까지 적습니다 | 단독 장 후보. 같은 H100 구성에서 FA2와 비교한 Fig. 2가 있으나 배수가 로그 그림이라 화면 수치는 미확인으로 두거나 그림을 다시 읽어야 합니다 |
| 3 | NSA kernel | 통념: 계산을 sparse하게 만들면 빨라진다 → NSA: GQA 그룹이 KV 선택을 공유하도록 kernel을 맞춰야 계산 sparsity가 지연 감소로 이어진다(64k forward 9.0배) | 명시. §2.1 절 제목 "The Illusion of Efficient Inference", §2.2 "The Myth of Trainable Sparsity" | 단독 장 후보. 측정 근거는 학습 kernel(8×A100, Triton FA2 대비)입니다. decode 11.6배는 접근량 계산이라 "기대값"으로 표기해야 합니다 |
| 참고 | FA2·FA3·FA4 | "non-matmul 연산은 싸다" → 세대마다 non-matmul이 병목(FA2 16배, FA3 exp 50%, FA4 25~60%) | 통념으로 명시하지 않음. 세 논문 모두 하드웨어 사양에서 나온 관찰로 씁니다 | 단독 장 불필요. 각 논문 ②에 수치로 넣고, 장 33 요약표 제목의 "병목 이동"으로 묶으면 충분합니다 |
| 참고 | FlexAttention | "fused attention kernel은 컴파일러로 생성할 수 없다" | 약하게 명시(§1 "resisting traditional compiler-based approaches") | 단독 장 불필요. ①의 한 줄로 충분합니다 |

FlashAttention·FlashLinearAttention·NSA 세 통념은 모두 "이론 연산량 감소 ≠ 실제 시간 감소"라는 같은 축입니다. 세 장을 모두 두면 deck 결론("연산량이 아니라 메모리 왕복")을 세 갈래에서 반복해 보이게 됩니다. 장 수를 아끼려면 FA만 단독 장으로 두고 나머지 둘은 각 논문 첫 장 제목에 통념을 쓰는 방법이 있습니다.

## 4. 장 구성안

추천은 B안(42장)입니다. A안(39장)은 최소 변경 baseline입니다.

- A안(39장): FlashAttention 통념 장 1장만 추가합니다. 나머지는 각 논문의 기존 장에 ①②④⑤ 문구를 더하고, 계보도 화살표에 ⑤ 라벨을 붙입니다. 한 장만 받는 FlashInfer·NSA·DSA·V4·DeltaNet 5편은 그림 장 하나에 네 박자를 모두 넣어야 합니다. FlashInfer(장 24)와 NSA(장 27)는 이미 그림 두 개로 차 있어 ④⑤ 문구를 넣을 자리가 부족합니다.
- B안(42장): A안에 FlashInfer 1장, NSA 1장(통념 장), FlashLinearAttention 1장(통념 장)을 더합니다.

| 묶음 | 현재 | B안 | 바꿀 점 |
|---|---|---|---|
| 표지·결론·동기·계보도·통일 표기 | 6 | 6 | 계보도 화살표에 앞 논문의 ⑤를 라벨로 붙입니다(예: OS → FA "앞 layer와 fuse하면 왕복이 사라짐", F2 → F3 "H100 기능 미사용, 활용률 35%"). FI → FM을 지우고 FlashMLA를 F3(FA 2·3 영감) 아래로 옮깁니다. FlexAttention 화살표 출발점을 FA(§5 "변형마다 새 kernel")로 바꿉니다. GL → DN, FA → NS는 다른 갈래에서 온 ①이라 라벨에 출처(Schlag 2021, 기존 sparse attention)를 적습니다 |
| Online softmax | 2 | 2 | 장 8에 ④(V100 fp32 batch 4,000, safe 대비 1.3배)와 ⑤(§7 "앞 layer와 fuse") |
| FlashAttention | 3 | 4 | 통념 장 1장 추가. 장 9 머리글에 ①(근사 attention이 FLOP만 줄임), 장 11에 ⑤(변형마다 새 CUDA kernel, GPU 세대 이식 불가) |
| FlashAttention-2 | 2 | 2 | 장 12에 ①(FA 25~40%, GEMM 80~90%)과 ②(non-matmul 16배), 장 13에 ④(GPT3-2.7B 8k 8×A100: FA1 175 → FA2 225 TFLOPs/s)와 ⑤(H100 기능 미사용) |
| Flash-Decoding | 2 | 2 | cue의 "GPU 1% 미만"을 화면으로 올리고, 장 15에 ④(CodeLlama-34B batch 1 최대 8배, GPU 미기재)와 ⑤(짧은 prompt에서 이득 없음, 가변 길이 배분 미해결) |
| FlashAttention-3 | 3 | 3 | 장 16에 ①(FA2 H100 35%)과 ②(exp 3.9 대 989 TFLOPS), 장 18에 FP8 조건과 ablation, ⑤(WGMMA Hopper 전용, 장 37에서 옮김) |
| FlashAttention-4 | 3 | 3 | 장 19에 ① 수치(25~60%), 장 21에 "기법별 통제 비교 없음"과 측정 headline(1613 TFLOPs/s, B200·BF16) |
| FlexAttention | 2 | 2 | 장 22에 ①(software lottery), 장 23에 ④(H100 causal FAv2 대비 fwd 1.00~1.22배)와 ⑤(PTB: Hopper FA3의 약 60%, 장 37에서 옮김) |
| FlashInfer | 1 | 2 | 첫 장 ①②(시스템마다 따로 짠 kernel, 부하 불균형 → BSR 통일·persistent), 둘째 장 ④(부하 균형 ablation ITL 13.89 → 8.63 ms)와 ⑤(forward만, sparse prefill 약 10% 손해) |
| FlashMLA | 2 | 2 | ①②는 README에 없으므로 deck 유도임을 밝히고, 장 26에 ④ "통제 비교 없음, H800 3000 GB/s·580 TFLOPS" |
| NSA kernel | 1 | 2 | 통념 장 1장 추가("통념: 계산을 sparse하게 하면 빠르다 → NSA: 그룹 공유 load여야 64k forward 9.0배") |
| DSA kernel | 1 | 1 | ①(긴 sequence 효율), ④(V3.1-Terminus와 같은 데이터에서 품질 유지, H800 비용 곡선), ⑤(indexer O(L²) → V4) |
| V4 CSA/HCA | 1 | 1 | ④에 논문 headline(KV 10%, FLOPs 27%)을 더하고 vLLM 1.4~3배는 "조건 미기재"로 표기 |
| FlashLinearAttention | 2 | 3 | 통념 장 1장 추가("통념: 선형 복잡도면 빠르다 → GLA: 구현이 FA보다 느렸다") |
| DeltaNet | 1 | 1 | ①(원 알고리즘이 순차, Schlag 2021)과 ⑤(GLA보다 느림, 길이 일반화) |
| 정리(요약표 2·비용·채택·한계) | 5 | 5 | 장 37 한계 카드 중 논문 ⑤로 옮긴 항목은 "다음 계보" 연결로 다시 씁니다 |
| 마무리 | 1 | 1 | 유지 |
| 합계 | 38 | 42 | +4 |

B안에서 한 장만 받는 논문은 DSA, V4, DeltaNet 3편이며, 이 장들은 첫 장이 곧 마지막 장이므로 한 화면에 ①②④⑤를 모두 둡니다. 통념 장을 FlashAttention 하나로 줄이고 NSA·FLA는 첫 장 제목에만 통념을 쓰면 40장이 됩니다.

## 5. 원문 대조로 찾은 화면 정정 후보

아홉 건 모두 2026-12-22에 반영했습니다. 반영 위치는 6절에 있습니다.

1. 장 5 계보도의 FlashInfer → FlashMLA 화살표는 원문 근거가 없습니다. FlashMLA 첫 README(commit 414a2f3)는 "inspired by FlashAttention 2&3 and cutlass"만 밝히고, 조사 파일 2절 계보도도 FlashMLA를 FlashInfer 아래가 아니라 split-KV 갈래 바로 아래에 둡니다.
2. 장 5의 FA2 → FlexAttention 화살표는 출발점이 원문과 다릅니다. FlexAttention의 ①은 FlashAttention §5의 "변형마다 새 CUDA kernel" 한계와 FlexAttention Abstract의 "FlashAttention의 monolithic 구조"에서 옵니다.
3. 장 5의 Attention Is All You Need → Online softmax 화살표는 online softmax가 attention에서 나온 것처럼 읽힙니다. 원문은 vocabulary projection 뒤 softmax(beam search의 TopK 포함)를 대상으로 합니다(§1).
4. 장 18 FA3 FP8의 "오차를 2.6배 줄입니다"는 조건이 빠졌습니다. 원문 값은 합성 outlier 입력(N(0,1) + N(0,100)·Bernoulli(0.001))에서 per-tensor FP8 baseline 대비 RMSE입니다. Table 3 ablation에서 블록 양자화를 빼도 9.3e-3으로 거의 같고 incoherent processing을 빼면 baseline 2.4e-2로 돌아가므로, 오른쪽 "block quantization" 카드를 incoherent processing과 같은 비중으로 두면 기여를 잘못 읽게 됩니다.
5. 장 20 각주 "FA4 논문 Table 1·3의 가정(B200 SM당 BF16 MMA 8192 FLOP/cycle, SMEM 읽기 128 B/cycle, exp 16 개/cycle)"은 위치가 다릅니다. SM당 처리량은 §2.2 "Shifting bottlenecks"의 번호 목록에 있고("ops / clock / SM"), Table 1은 forward tile의 cycle 표입니다. brief의 같은 행도 같은 정정이 필요합니다.
6. 장 25 각주 "첫 공개 test 구성 h_q = 128, h_kv = 1, d = 576, d_v = 512"는 README에서 확인하지 못했습니다. 첫 README와 현재 README 모두 test 구성을 적지 않습니다. 현재 README는 "h_kv must be 1", "d_v can only be 512"만 적고, `tests/test_flash_mla.py`는 읽지 않았습니다. 출처를 test 파일로 바꾸거나 미확인으로 둡니다.
7. 장 37 "FlexAttention은 Hopper에서 FA3 처리량의 약 60%"와 "Blackwell FA4 경로는 block을 256 × 128 단위로만 건너뜁니다"에 출처가 없습니다. 둘 다 FlexAttention 논문이 아니라 PyTorch 블로그(2026-03-04)의 값이고, 블로그는 처음 발표 때는 약 80%였다고 함께 씁니다. 256 × 128은 블로그의 "minimum sparse block size on Blackwell"과 맞습니다.
8. 장 33 요약표의 FlashAttention-4 GPU "B200"은 본문 표기와 맞지만, 원문 App. A.1은 측정 장비를 B100 180GB SXM6로 적습니다. 각주에 표기 불일치를 한 줄 남기는 것을 권합니다.
9. 장 17 FA3 ablation 각주의 조건에 "non-causal"이 빠져 있습니다. 원문 Table 2는 non-causal FP16 forward입니다.

## 6. 반영 기록 (2026-12-22, B안)

최종 42장입니다. 논문별 장 번호(`render/dark-NN.png`)는 다음과 같고, 첫 장 오른쪽 카드에 ①②, 마지막 장 오른쪽 카드에 ④⑤를 둡니다. 한 장만 받는 DSA·V4·DeltaNet은 한 카드에 네 박자를 모두 둡니다.

| 논문 | 장 | 통념 장 |
|---|---|---|
| Online softmax | 7·8 | |
| FlashAttention | 9~12 | 9(첫 장) |
| FlashAttention-2 | 13·14 | |
| Flash-Decoding | 15·16 | |
| FlashAttention-3 | 17~19 | |
| FlashAttention-4 | 20~22 | |
| FlexAttention | 23·24 | |
| FlashInfer | 25·26 | |
| FlashMLA | 27·28 | |
| NSA kernel | 29·30 | 30(마지막 장) |
| DSA kernel | 31 | |
| DeepSeek-V4 CSA/HCA | 32 | |
| FlashLinearAttention | 33~35 | 35(마지막 장) |
| DeltaNet 병렬화 | 36 | |

FlashAttention은 통념 장을 더해 4장이 되어 "논문 한 편은 2~3장" 규칙을 한 장 넘습니다. 사용자가 승인한 B안을 따랐습니다.

계보도(장 5)는 메인 세션 방침대로 고쳤습니다. Attention Is All You Need 노드를 지우고 safe softmax(프레임워크 구현)를 점선 출처 상자로 두었고, FA·NSA·GLA에는 원문이 명시한 통념을 점선 상자로 이었습니다. FlashInfer → FlashMLA를 지우고 FA3 → FlashMLA "영감: FA 2 · 3"(README Acknowledgement)으로 바꾸었으며, FlexAttention의 출발점을 FA(§5 "변형마다 새 CUDA kernel")로 옮겼습니다. NSA → DSA는 "채택", GLA → DeltaNet은 "부품", FA4 → FlexAttention + FA4는 "채택" 라벨을 달아 연결 판정에서 뺐습니다. 나머지 실선에는 앞 논문의 ⑤를 라벨로 붙였습니다.

정정 후보 반영 위치는 다음과 같습니다.

1. FlashInfer → FlashMLA 화살표: 장 5에서 삭제, FA3 → FlashMLA "영감"으로 대체했습니다.
2. FlexAttention 출발점: 장 5에서 FA로 옮겼고, 장 23의 ①이 FA §5를 인용합니다.
3. AI → Online softmax: 장 5에서 AI 노드를 지우고 safe softmax 출처 상자로 바꿨으며, 장 7 각주에 "대상은 vocabulary projection 뒤의 softmax"를 적었습니다.
4. FA3 FP8: 장 19 제목과 ④에 합성 outlier 조건을 넣고, RMSE ablation 막대(per-tensor 2.4e-2, FA3 9.1e-3, 블록 양자화 뺌 9.3e-3, 회전 뺌 2.4e-2)로 이득의 출처가 회전임을 보였습니다. block quantization 카드는 지웠습니다.
5. FA4 하드웨어 가정: 장 20·21 각주를 §2.2로 고쳤고, brief의 같은 행도 고쳤습니다.
6. FlashMLA test 구성: 첫 공개 commit 414a2f3의 `tests/test_flash_mla.py`를 직접 읽어 확인했습니다(h_kv = 1, d = 576, d_v = 512, h_q ∈ {16, 32, 64, 128}, TP 8~1). 장 27 각주를 이 값으로 고쳤습니다.
7. FlexAttention 60%와 256 × 128: 장 24의 ⑤와 장 41 각주에 PyTorch 블로그(2026-03-04) 출처와 "처음 발표 때 약 80%"를 적었습니다.
8. FA4 측정 GPU: 장 22의 ④와 장 37 각주에 "App. A.1은 B100"을 적었습니다.
9. FA3 ablation 조건: 장 18 각주에 non-causal을 넣었습니다.

"(요약으로만 확인)" 칸 가운데 화면에 쓴 것은 vault 노트로 다시 대조했습니다(FA3 ⑤, DeltaNet ④⑤, V4의 cache layout). V4의 cache layout은 vault 노트의 "block 크기 lcm(m, m′)의 배수"만 쓰고, 화면에 있던 "3.5.1절" 번호는 확인하지 못해 지웠습니다. FA4 ⑤의 "결정적 backward 최대 75%"와 GLA ⑤의 "계산 자원 부족"은 확인하지 못해 화면에 쓰지 않았습니다.

