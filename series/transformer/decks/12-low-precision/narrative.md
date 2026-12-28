# Low Precision deck 논문 서사 (2026-12-22)

이 파일은 새 deck을 만들기 전에 사용자에게 보이는 서사 표와 장 구성안입니다. 기준은 `../PRINCIPLES.md`의 "## 논문 서사" 절이고, 다섯 박자는 ①문제 ②핵심 통찰 ③방법 ④근거 ⑤남은 한계입니다. 조사 파일(`../../research/12-low-precision.md`)에는 장 구성에 대한 사용자 결정이 없어서, 조사 파일이 "필수"로 표시한 16편을 핵심 논문으로 두고 구성안을 제안했습니다. 사용자는 2026-12-22에 5절의 B안(54장)을 승인했고, 6절의 정정은 같은 날 조사 파일에 반영했습니다.

결론부터 적습니다.

- 핵심 논문 16편은 세 갈래입니다. 학습 형식 갈래 8편(Mixed Precision Training, BF16, FP8 Formats, TE delayed scaling, DeepSeek-V3 FP8, OCP MX, MXFP8 recipe, NVFP4), 추론 양자화 갈래 3편(GPTQ, AWQ, DeepSeek-V4 FP4 QAT), RL mismatch 갈래 5편(TIS/FlashRL, FP16 RL, FP8-RL, Jet-RL, Score Centering)입니다.
- 원문 동기가 앞 논문의 한계에서 바로 이어지는 화살표는 9개입니다. 원문이 다른 곳에서 동기를 가져오는 논문은 FP8 Formats(연산량 감소), DeepSeek-V4 QAT(배포 효율, PTQ 열화 서술 없음), TIS 블로그(학습·rollout 엔진 분리 설계), FP8-RL(rollout이 시간의 약 80%)이고, 계보도에 점선 출처 상자로 둡니다.
- 통념 단독 장은 셋입니다. AWQ("weight 크기가 중요도를 정한다" → activation 기준 1%가 OPT-6.7B INT3에서 ppl 22.37 대 11.39), FP16 RL("BF16이 사실상 표준, mismatch는 알고리즘으로 보정" → R1-Distill-1.5B에서 BF16 + 보정은 붕괴하거나 95%, FP16은 99%), 그리고 MXFP8 근거 장("gradient는 범위가 넓어 E5M2" → 블록 scale에서는 E4M3이 낫다)입니다.
- 장 구성은 54장인 B안을 추천합니다(5절). 최소안 A는 46장입니다.
- 조사 파일의 사실 12건을 원문과 다르게 적었거나 단서를 빠뜨렸습니다(6절). 가장 큰 것은 "FlashRL"과 TIS 블로그가 서로 다른 글이라는 점과, TIS의 C 값이 블로그에 없다는 점입니다.

## 0. 근거

원문은 arXiv PDF 전문을 PyMuPDF로 추출해 읽었습니다. 대상은 Mixed Precision Training(1710.03740), BF16 study(1905.12322), FP8 Formats(2209.05433), OCP MX(2310.10537), DeepSeek-V3(2412.19437 §3.3·§3.5.2·부록 B), MXFP8 recipe(2506.08027), NVFP4(2509.25149), GPTQ(2210.17323 v2), AWQ(2306.00978 v6), DeepSeek-V4(2606.19348 §1·§5.2.1·§6), FP16 RL(2510.26788), FP8-RL(2601.18150), Jet-RL(2601.14243 v2), Score Centering(2609.20807 v1)입니다. 블로그와 문서는 원문 페이지를 직접 받았습니다. TIS 블로그(fengyao.notion.site/off-policy-rl, 2025-08-05 게시, 2025-10-13 갱신), FlashRL 블로그(fengyao.notion.site/flash-rl, 2025-08-11), Kimi K2 Thinking 블로그(kimi.com/blog/kimi-k2-thinking.html), Thinking Machines End-to-End 4-bit 블로그(2026-11-13)입니다. Transformer Engine 문서는 docs.nvidia.com 주소가 조회 시점에 404여서 같은 문서의 원본인 GitHub `NVIDIA/TransformerEngine`의 `docs/examples/fp8_primer.ipynb`와 `transformer_engine/common/recipe/__init__.py`(DelayedScaling docstring), NVIDIA 블로그 "Per-Tensor and Per-Block Scaling Strategies"(2025-07-01)를 읽었습니다. 표의 절·표·그림 번호는 원문 번호입니다. "그림에만"은 수치가 그림에만 있어 값을 읽지 않았다는 뜻입니다.

## 1. 핵심 논문과 후보

| 갈래 | 핵심 논문(다섯 박자) | 후보(①② 한 줄, 요약표·채택 장) |
|---|---|---|
| 학습 형식 | Mixed Precision Training, BF16 study, FP8 Formats, TE delayed scaling, DeepSeek-V3 FP8, OCP MX, MXFP8 recipe, NVFP4 | FP8-LM, Smooth-SwiGLU, COAT, Fully FP8 GEMM, FP4 학습(MXFP4 SR+RHT, Quartet, Quartet II), Nemotron 3 Super·Ultra, Thinking Machines End-to-End 4-bit |
| 추론 양자화 | GPTQ, AWQ, DeepSeek-V4 FP4 QAT | LLM.int8(), SmoothQuant, QuaRot·SpinQuant, KIVI, QLoRA, gpt-oss MXFP4, Kimi K2 Thinking INT4 QAT, GLM-5·Kimi K3 QAT |
| RL mismatch | TIS + FlashRL, FP16 RL, FP8-RL, Jet-RL, Score Centering | QeRL, QaRL, QUADS, Full-Pipeline FP8 RL, TRACE·TRIAGE·miniTE, SR end-to-end async RL |

## 2. 서사 표

### Mixed Precision Training (Micikevicius 2017, arXiv:1710.03740)

| 박자 | 내용 | 근거 |
|---|---|---|
| ① | FP16은 크기가 2⁻²⁴보다 작은 값을 0으로 만듭니다. Mandarin 음성 모델에서 weight gradient의 약 5%가 지수 −24 아래이고, SSD의 activation gradient는 67%가 0입니다. FP16 weight를 직접 갱신하면 weight 대비 update 비가 2048배를 넘는 갱신이 사라져 Mandarin 모델 정확도가 상대 80% 떨어집니다. 원문이 비판하는 앞 방법은 binary·quantized 학습(큰 CNN에서 정확도 하락, gradient는 FP32로 남김)입니다 | §2, §3.1 Fig.2a·2b, §3.2 Fig.3 캡션 |
| ② | gradient는 작은 값에 몰려 있고 FP16 범위의 위쪽은 비어 있으므로, loss에 상수 하나를 곱하면 chain rule로 모든 gradient가 같은 배율로 표현 범위 안으로 이동합니다("much of the FP16 representable range was left unused, while many values were below the minimum representable range") | §3.2 |
| ③ | FP32 master weight, loss scaling(scale 8~32K, SSD 8, bigLSTM 128, overflow면 갱신 건너뜀), FP16 곱셈 + FP32 누산. FP16 정규수 지수 [−14, 15], 최대 65,504, 최소 subnormal 2⁻²⁴ | §3.1~§3.3, §4.5 |
| ④ | 통제 비교(Table 2, VOC2007 mAP): Multibox SSD는 FP32 76.9, loss scaling 없음 발산, loss scaling 77.1입니다. Faster R-CNN은 69.1 / 68.6 / 69.7입니다. bigLSTM(1B Word)은 scaling 없이 300K iter 이후 발산하고 scale 128이면 FP32와 맞습니다 | §4.3 Table 2, §4.5 Fig.5 |
| ⑤ | "automating loss-scaling factor selection would further simplify training". 후속 BF16 study가 "FP16/FP32 mixed precision training entails loss scaling"이고 RNN은 scale 결정이 반복 튜닝이라고 ①로 받습니다 | §5, arXiv:1905.12322 Abstract·§3 |

### A Study of BFLOAT16 (Kalamkar 2019, arXiv:1905.12322)

| 박자 | 내용 | 근거 |
|---|---|---|
| ① | FP16은 loss scaling이라는 hyper-parameter 조정이 필요하고, RNN 등은 "a more sophisticated approach to determine the right scaling parameter. This process is often iterative and requires significant time and resource investment"입니다. 실패 수치는 없습니다 | Abstract, §3 |
| ② | 지수를 FP32와 같은 8bit로 두면 작은 gradient도 표현 범위 안에 남아 loss scaling이 필요 없습니다("can now represent smaller gradient values without applying complicated loss scaling methods") | §3 |
| ③ | (부호, 지수, 가수) FP32 (1, 8, 23), FP16 (1, 5, 10), BF16 (1, 8, 7). 최대값 FP32 3.40e38, BF16 3.38e38, FP16 6.55e4. 최소 정규수 BF16 1.17e−38, FP16 6.10e−5. BF16 subnormal 없음. FP32 하위 16bit를 RNE로 버림, GEMM 입력 BF16·누산 FP32, FP32 master weight | Table 1, §1, §3 Fig.1 |
| ④ | 통제 비교 없음. FP16 대조군이나 loss scaling ablation이 없고 FP32 대비 동등성만 보입니다. 모든 결과는 하드웨어가 아니라 에뮬레이션(Quantlib)입니다. headline: ResNet-50 top-1 74.7 → 74.7, GNMT DE→EN BLEU 29.3 → 29.3, 하이퍼파라미터 변경 없음("without any hyperparameter changes") | §1, §4.1.2, Table 2 |
| ⑤ | 원문에 한계 서술이 없습니다. 가수가 7bit라 반올림 간격이 FP16의 8배입니다(2⁻⁷ 대 2⁻¹⁰, Table 1에서 계산). 후속 FP16 RL 논문은 이 짧은 가수가 RL의 학습·추론 엔진 차이를 키운다고 ①로 받습니다 | Table 1, arXiv:2510.26788 §3.4 |

### FP8 Formats for Deep Learning (Micikevicius 2022, arXiv:2209.05433)

| 박자 | 내용 | 근거 |
|---|---|---|
| ① | 원문에 앞 형식의 실패 동기 없음. "FP8 is a natural progression from 16-bit floating point types, reducing the compute requirements"라고 연산량 감소만 듭니다. 추론에서는 int8이 정확도를 지키지 못하는 사례를 듭니다(BERT Base F1 int8 76.89 대 E4M3 88.09) | §1, §4.2 Table 5 |
| ② | forward 텐서는 정밀도가, gradient는 범위가 더 필요하므로 형식을 둘로 나누고, 값의 위치 맞추기는 지수 bias가 아니라 소프트웨어 per-tensor scale에 맡깁니다("the preference for scaling factor handling in software rather than via exponent bias") | §2, §3.2 |
| ③ | E4M3: bias 7, 최대 448, 최소 subnormal 2⁻⁹, infinity 없음(NaN 패턴 하나로 최대값이 240에서 448로). E5M2: bias 15, 최대 57,344, 최소 subnormal 2⁻¹⁶, IEEE 특수값. 권고: weight·activation E4M3, gradient E5M2. 범위 밖 값은 최대값으로 saturate | Table 1, §2, §3.1 |
| ④ | 통제 비교(per-tensor scale, 추론 PTQ): BF16으로 학습한 GPT 1.3B, wikitext103 ppl baseline 10.19. GEMM 입력과 residual까지 FP8로 바꾸면 scale 없이 bias 7에서 12.59, per-tensor scale을 쓰면 10.44입니다. 학습(GEMM 입력만 FP8, 시뮬레이션, 하이퍼파라미터 동일): GPT 175B ppl 6.65 → 6.68(학습 75% 지점), 1.3B 10.62 → 10.66, MobileNet v2 top-1 71.65 → 71.04 | §4.3 Fig.2, §4.1 Table 2·4 |
| ⑤ | "Details of the heuristics to select the scaling factors are beyond the scope of this paper", "Moving more tensors to FP8 is the subject of future study"(GEMM 출력은 고정밀), 연산은 시뮬레이션. 실무 scale 결정은 Transformer Engine 문서가 맡습니다 | §2, §4.1, §4 |

### Transformer Engine FP8 delayed scaling (NVIDIA 문서, 논문 아님)

| 박자 | 내용 | 근거 |
|---|---|---|
| ① | FP8에서는 loss scale 하나로 모든 텐서를 맞출 수 없습니다("not sufficient for all of them at the same time … infeasible for FP8"). 현재 텐서의 amax로 scale을 정하는 just-in-time 방식은 "requires multiple passes through data … severely diminishing gains"입니다 | fp8_primer.ipynb |
| ② | 텐서 값 분포가 step 사이에 크게 변하지 않는다고 보고, 직전 iteration들의 amax로 이번 scale을 정하면 데이터를 한 번만 읽고 FP8 연산을 다 쓸 수 있습니다 | fp8_primer.ipynb Fig.3, NVIDIA 블로그 |
| ③ | scale = (FP8_MAX / amax) / 2^margin, amax는 길이 amax_history_len 이력의 최대값. 기본값 amax_history_len = 1024, margin = 0, fp8_format = HYBRID(forward E4M3, backward E5M2). primer 예제는 16 | recipe/__init__.py DelayedScaling docstring |
| ④ | 통제 비교 없음(문서). 수치 근거를 제시하지 않습니다 | primer, 블로그 |
| ⑤ | "its effectiveness hinges on a critical assumption: that the statistical distribution of tensor values remains relatively stable … outliers can dominate the amax history, causing suboptimal scaling that leads to underflow or overflow". scale은 여전히 텐서 하나에 하나입니다. DeepSeek-V3가 per-tensor scale의 outlier 민감도와 delayed quantization을 ①로 받습니다 | NVIDIA 블로그, arXiv:2412.19437 §3.3.2 |

### DeepSeek-V3 fine-grained FP8 (DeepSeek-AI 2024, arXiv:2412.19437 §3.3)

| 박자 | 내용 | 근거 |
|---|---|---|
| ① | 표준 관행인 per-tensor amax scaling은 "makes low-precision training highly sensitive to activation outliers"입니다. H800의 FP8 GEMM 누산은 "limited to retaining around 14 bits"이고, K = 4096 무작위 행렬 GEMM 예비 시험에서 최대 상대 오차가 약 2%입니다. delayed quantization(과거 amax 이력)도 대체 대상으로 적습니다 | §3.3.2 "Fine-Grained Quantization", "Increasing Accumulation Precision", "Online Quantization" |
| ② | scale을 작은 묶음(1×128, 128×128)마다 두면 outlier가 그 묶음의 scale만 키우고, 128원소마다 FP32로 옮겨 누산하면 14bit 절단 오차가 K를 따라 쌓이지 않습니다 | §3.3.2, Fig.7 |
| ③ | activation 1×128 tile, weight 128×128 block, scale은 K 방향 묶음별. N_C = 128원소(WGMMA 4회)마다 partial sum을 CUDA core FP32 레지스터로 옮기며 scale 곱. 모든 텐서 E4M3, amax는 online. embedding·output head·MoE gating·norm·attention은 BF16/FP32 유지 | §3.3.1, §3.3.2 Fig.7a·7b, §3.5.2 |
| ④ | 통제 비교(부록 B.1 Fig.10): 같은 구조를 BF16과 FP8로 학습하면 약 16B MoE(1.33T token), 약 230B MoE(약 0.9T token)에서 상대 loss 오차가 0.25% 미만입니다. 부록 B.2: Dgrad 관련 activation gradient까지 128×128 block으로 묶으면 16B MoE가 약 300B token에서 발산합니다. 누산 승격만 끈 학습 ablation은 없습니다 | 부록 B.1 Fig.10, 부록 B.2 |
| ⑤ | "it is merely a compromise due to the Hopper architecture's hardware deficiency", "Current GPUs only support per-tensor quantization … frequent data movements between Tensor Cores and CUDA cores still limit the computational efficiency". 다음 하드웨어가 블록 scale을 직접 지원해야 한다고 제안합니다 | §3.5.2 |

### Microscaling Data Formats, OCP MX (Rouhani 2023, arXiv:2310.10537)

| 박자 | 내용 | 근거 |
|---|---|---|
| ① | "The narrowest formats, such as FP8 and INT8, require per-tensor scaling factors … Tensor level scaling has been shown to be insufficient, though, for sub-8-bit formats due to their limited dynamic range." 수치는 없습니다 | §1 |
| ② | 32원소 블록마다 2의 거듭제곱 scale을 공유하면 원소 형식은 블록 안의 좁은 범위만 표현하면 되므로 6bit·4bit 원소로도 텐서 전체의 동적 범위를 감당합니다 | §2, §3 |
| ③ | 블록 k = 32, 공유 scale E8M0. 원소 FP8(E4M3/E5M2), FP6(E2M3/E3M2), FP4(E2M1), INT8. shared_exp = ⌊log₂ max|V_i|⌋ − emax_elem, X = 2^shared_exp, P_i = quantize(V_i / X), 범위 밖은 clamp. 양자화와 전치가 교환되지 않아 W와 Wᵀ를 따로 저장 | Table 1, §3 Alg.1, §4.1 |
| ④ | 통제 비교(FP32 대비 같은 하이퍼파라미터, 처음부터 학습, GPU 에뮬레이션): GPT 1.5B에서 W·A·G 모두 MXFP6_E3M2면 loss 2.74 → 2.75, weight MXFP4 + A·G MXFP6이면 2.74 → 2.76입니다. 20M은 3.98 → 4.01, 3.98 → 4.04 | §4.5 Table 7·8 |
| ⑤ | 원문에 한계 절이 없습니다. 후속 MXFP8 recipe가 OCP v1의 scale 내림 규칙이 saturation을 일으킨다고, NVFP4가 2의 거듭제곱 scale 때문에 MXFP4가 "lose up to one binade of dynamic range (and four samples: ±4 and ±6)"라고 ①로 받습니다 | arXiv:2506.08027 §3.3, arXiv:2509.25149 §2·부록 B.4 |

### Recipes for Pre-training LLMs with MXFP8 (Mishra 2025, arXiv:2506.08027)

| 박자 | 내용 | 근거 |
|---|---|---|
| ① | OCP v1의 scale 계산(지수 내림)은 "will lead to scaled values overflowing the representable range, introducing more quantization noise. We hypothesize this aspect leading to MXFP8 training issues." 843M 모델 300B·1T token 학습에서 OCP 방식이 BF16보다 나빠집니다(그림에만). 기존 per-tensor FP8 recipe는 일부 블록을 BF16으로 남겼습니다 | §1, §3.3 Fig.5, §3.2.1 |
| ② | E8M0 지수를 올림으로 고르면 블록 최대값 / scale이 FP8 최대값을 넘지 않아 saturation이 사라지고, 32원소 블록이면 E4M3의 17.8 binade로 gradient 범위도 충분하므로 gradient에도 정밀한 E4M3을 씁니다 | §3.3 Alg.1, §3.2.2, Table 1 |
| ③ | X_float = amax / destmax, exp = ⌈log₂ X_float⌉, clamp(−127, 127). RNE·saturating 양자화. W·A·G 모두 E4M3(17.8 binade, E5M2는 31.8). QKV·Proj·FFN 전부 MXFP8, BMM·softmax·embedding·output은 BF16. Hopper에서 에뮬레이션 | §2, §3.3 Alg.1, 부록 A.1 |
| ④ | 통제 비교: 843M에서 내림 대 올림(Fig.5, 올림만 BF16과 일치, 그림에만), 8B 1T token에서 gradient E5M2 대 E4M3(Fig.4b, E5M2 "substantial degradation", 그림에만). headline: 8B 15T token에서 validation perplexity 차이 0.50% 미만, MMLU와 추론 과제 9종이 BF16과 일치 | §3.3 Fig.5, §3.2.2 Fig.4b, §3.1 Fig.2 |
| ⑤ | "since tensors have to be quantized along two separate axes with MX-formats, the training framework needs to store two copies for each tensor". BMM·embedding·output 양자화와 post-training(SFT, RL)은 future work. 결과는 MX 하드웨어가 아닌 에뮬레이션입니다 | §5 |

### Pretraining LLMs with NVFP4 (NVIDIA 2025, arXiv:2509.25149)

| 박자 | 내용 | 근거 |
|---|---|---|
| ① | MXFP4는 "can potentially lose up to one binade of dynamic range (and four samples: ±4 and ±6) because of power-of-two scale factor rounding"입니다. 예: 블록 amax = 3 + δ면 3.58 binade 중 2.58만 씁니다. FP4 기본 방식은 학습 초반에 발산합니다 | §2, 부록 B.4, 부록 E.1 |
| ② | 블록을 16원소로 줄이고 scale을 소수 정밀도가 있는 E4M3로 두면 블록 amax가 FP4 최대값 6에 거의 정확히 맞고, FP32 tensor scale이 E4M3 scale의 좁은 범위를 메웁니다. 나머지 세 기법은 outlier(RHT), forward·backward 양자화 불일치(2D), gradient 편향(SR)을 하나씩 막습니다 | §2, §4.2~§4.4 |
| ③ | E2M1 원소, 16원소 블록 E4M3 scale, FP32 per-tensor scale. s_enc = 6·448 / amax_x, s_dec,b = amax_b / 6, e4m3(s_dec,b · s_enc). recipe: 민감한 linear 약 15% 고정밀(12B는 처음 2블록 + 마지막 8블록 BF16 = linear의 16%), Wgrad 입력에만 16×16 RHT, weight 16×16 2D scale, gradient만 SR | 부록 B 식 (1)~(3), §4.0~§4.4 |
| ④ | 통제 비교(§5 Fig.6): 8B hybrid 1T token에서 BF16 대비 상대 loss 오차가 MXFP4 약 2.5%, NVFP4 1.5%이고, "MXFP4 matches NVFP4 loss when trained on 36% more tokens (i.e., using 1.36T instead of 1T tokens)". recipe ablation(Fig.4, 12B 3.43T 지점에서 SR·RHT·2D를 하나씩 빼면 수렴이 나빠짐)은 그림에만. headline: 12B 10T token, FP8 대비 MMLU-Pro 62.62 대 62.58, MMLU 77.36 대 76.57 | §5 Fig.6, §4.0 Fig.4, §3 Table 2 |
| ⑤ | learning rate decay 구간에서 상대 loss 오차가 1.5%를 약간 넘고, 코드 과제는 "NVFP4 falls slightly behind"(MBPP+ 59.11 대 55.91). 모든 linear 양자화, attention·통신 경로, MoE 확장은 future work입니다 | §3, Table 2, §6 |

### GPTQ (Frantar 2022, arXiv:2210.17323)

| 박자 | 내용 | 근거 |
|---|---|---|
| ① | 반올림(RTN)은 8bit에서는 통하지만 "fail to preserve accuracy at higher rates"입니다. OPT-175B wiki2 ppl은 FP16 8.34, RTN 4bit 10.54, 3bit 7.3e3입니다. 오차를 보정하는 OBQ는 O(d_row·d_col³)라 ResNet-50(25M)에도 약 1시간이 걸려 수십억 파라미터에는 쓸 수 없습니다 | §1, §3, Table 3 |
| ② | OBQ처럼 오차가 작은 순서로 고르는 것이 "its improvement over quantizing the weights in arbitrary order is generally small"이므로, 모든 행을 같은 열 순서로 양자화하면 H⁻¹을 열마다 한 번만 갱신하면 됩니다 | §4 Step 1 |
| ③ | argmin‖WX − ŴX‖², 열 q를 양자화하고 남은 열에 δ = −(w_q − quant(w_q)) / [H⁻¹]_qq · (H⁻¹)_{:,q}. 비용 O(max{d_row·d_col², d_col³}). B = 128열 lazy batch, Cholesky 재정식화, 대각 평균 1% dampening. 기본 격자는 행별 min-max이고 group 128은 선택. calibration C4 2048 token × 128개 | §3 식 (1)~(3), §4 식 (4)·(5), §5 |
| ④ | 통제 비교(같은 격자의 RTN 대비, WikiText2 ppl): OPT-175B FP16 8.34, RTN 4bit 10.54, GPTQ 4bit 8.37, RTN 3bit 7.3e3, GPTQ 3bit 8.68. BLOOM-176B 8.11, 8.37, 8.21, 571, 8.64. 양자화 시간 A100 1장 OPT-175B 4.2시간 | Table 3, Table 2 |
| ⑤ | "our method obtains speedups from reduced memory movement, and does not lead to computational reductions. In addition, our study … does not consider activation quantization." calibration 재구성에 기대므로 AWQ가 calibration 과적합을 ①로 받습니다 | §6, §1, arXiv:2306.00978 §1 |

### AWQ (Lin 2023, arXiv:2306.00978)

| 박자 | 내용 | 근거 |
|---|---|---|
| ① | GPTQ는 "may overfit the calibration set during reconstruction, distorting the learned features on out-of-distribution domains"이고, 일부 모델에는 reorder trick이 필요합니다. LLaMA-7B INT3-g128에서 GPTQ는 8.81로 RTN 7.01보다 나쁘고 reorder 버전은 6.53입니다 | §1, §2, Table 4 |
| ② | 중요한 weight는 weight 크기가 아니라 그 채널이 받는 activation 크기로 정해지고("weight channels corresponding to larger activation magnitudes are more salient"), 그 채널을 양자화 전에 s배 키우면 상대 오차가 1/s로 줄어 mixed precision 없이 보호됩니다 | §1, §3.1, §3.2 식 (2)·(3) |
| ③ | Q(w) = Δ·Round(w/Δ), Δ = max|w| / 2^(N−1). Q(w·s)·(x/s), s = s_X^α, α를 [0, 1]에서 grid 20으로 탐색. weight clipping. W4A16·W3, group 128, calibration Pile. backprop·재구성 없음 | §3.2 식 (1)~(5), §5.1 |
| ④ | 통제 비교(Table 1, OPT-6.7B INT3-g128, FP16 10.86, RTN 23.54, 1%를 FP16으로 남김): activation 기준 11.39, weight 크기 기준 22.37, 무작위 24.23. scale만 쓴 AWQ(1% 채널 s = 2) 11.92, 최종 AWQ 11.39(Table 2·3). calibration 분포 이동(PubMed ↔ Enron)에서 GPTQ ppl +2.33/+4.89, AWQ +0.60/+0.50 | Table 1~3, Fig.8 |
| ⑤ | W4A16은 "speeds up the token generation (remedies memory-bound workload)"이고 context 단계는 arithmetic intensity 165 이상의 compute 영역이라 범위 밖입니다. 원문은 이것을 한계 항목으로 적지 않고 범위로 정합니다. weight-only라 activation은 16bit로 남습니다 | §2, §4.1 Fig.3 |

### DeepSeek-V4 FP4 QAT (DeepSeek-AI 2026, arXiv:2606.19348 §5.2.1)

| 박자 | 내용 | 근거 |
|---|---|---|
| ① | 원문에 앞 방법의 한계로 든 동기 없음. 동기는 "To achieve inference acceleration and reducing memory traffic at deployment"뿐이고, QAT를 쓰는 이유는 "to adapt to the precision degradation introduced by quantization"이라고만 씁니다(수치 없음). PTQ가 긴 decode에서 크게 떨어진다는 동기는 Kimi K2 Thinking 블로그에 있습니다("thinking models use excessive decoding lengths, and thus quantization often results in substantial performance drops", 수치 없음) | §5.2.1, §1, Kimi 블로그 Inference Efficiency |
| ② | E4M3는 E2M1보다 지수 bit가 2개 많아, 블록 scale 비율이 임계 안이면 FP4 → FP8 역양자화가 무손실입니다. 그래서 QAT 전체가 기존 FP8 학습 프레임워크를 "without any modification" 재사용합니다 | §5.2.1 |
| ③ | post-training 단계에 적용(teacher·reference 모델 포함). 형식 MXFP4. 대상: MoE expert weight, CSA indexer QK 경로. FP32 master → FP4(1×32 sub-block) → FP8(128×128 block) 역양자화 후 계산, backward는 STE. rollout·추론은 native FP4 weight | §5.2.1, §1 |
| ④ | 통제 비교 없음. QAT·BF16·FP8 사이 품질 비교가 없습니다. 수치는 index score를 BF16으로 내렸을 때 top-k selector "2× speedup … preserving a 99.7% recall rate of KV entries" 하나입니다. scale 비율 조건은 "We empirically verify that current weights satisfy this condition"(수치 없음) | §5.2.1 |
| ⑤ | 원문 한계 절(§6)에 FP4 언급이 없습니다. §1: "the peak FLOPs for FP4 × FP8 operations are currently the same as FP8 × FP8 on existing hardware"(미래 하드웨어에서 이론상 1/3 효율 향상) | §1, §6 |

### TIS + FlashRL (Yao·Liu 외 2025, 블로그 두 편)

| 박자 | 내용 | 근거 |
|---|---|---|
| ① | vLLM sampler와 FSDP learner가 같은 θ, 같은 BF16을 써도 토큰 확률이 크게 다릅니다. Qwen2.5-32B DAPO에서 최대 토큰 확률 차이는 1.0이고 π_vllm = 1, π_fsdp = 0처럼 모순되는 토큰도 나옵니다("secretly making the RL training become off-policy"). 원인으로 지목한 것은 앞 논문이 아니라 학습·rollout 엔진을 분리한 hybrid 설계입니다. lm_head FP32와 실제 sampling 확률 반환을 적용해도 차이가 남습니다 | off-policy-rl "The Mismatch Problem" Fig.1 |
| ② | 시스템에서 차이를 없애는 대신 차이를 인정하고, learner와 sampler의 확률 비를 importance weight로 곱해 갱신을 보정합니다("we propose to adapt the model update such that it's aware of this mismatch") | off-policy-rl TL;DR, "Embrace the mismatch" |
| ③ | TIS: E_{a∼π_sampler}[min(π_learner / π_sampler, C) · R · ∇log π_learner]. C는 hyper-parameter(블로그는 값을 정하지 않음, 분석 절에 TIS-2·TIS-8 예시). FlashRL은 INT8·FP8 rollout에 TIS를 묶음 | off-policy-rl "Embrace…", flash-rl |
| ④ | 통제 비교: Qwen2.5-0.5B GSM8K(A6000 4장)에서 BF16 rollout(최대 차이 약 0.4) 대 INT8 rollout(1.0), INT8 rollout에 TIS를 쓰면 BF16 수준으로 회복(정확도는 그림에만). DAPO-32B는 TIS 항만 다른 두 run. rollout 처리량은 7B에서 1.2배 미만, 32B에서 최대 1.75배 | off-policy-rl "How well can TIS fix it?" Fig.2·3, flash-rl Fig.1 |
| ⑤ | "While the exact mechanism of TIS remains an open question", "in cases where the probability difference is relatively small, introducing the additional Truncated Importance Sampling term cannot bring performance gain". 2025-09-24 추가 분석: 응답이 20K면 4K보다 최대 mismatch가 큼. FP16 RL이 TIS의 편향(Liu 2025a)과 비용을, Jet-RL이 긴 rollout에서의 취약함을 ①로 받습니다 | off-policy-rl "Intuitions…", "Rollout-Training Mismatch Analysis", arXiv:2510.26788 §2.2, arXiv:2601.14243 §3.3 |

### Defeating the Training-Inference Mismatch via FP16 (Qi 2025, arXiv:2510.26788)

| 박자 | 내용 | 근거 |
|---|---|---|
| ① | token TIS는 "insufficient to fully stabilize training due to its biased gradient"(Liu 2025a)이고, sequence MIS는 분산이 커 수렴이 느리며, 둘 다 forward가 한 번 더 필요해 "approximately 25% to the training cost"가 늡니다. 통념으로 "BF16 quickly became the de-facto standard"를 듭니다 | §1, §2.1.1, §2.2, §3.3 |
| ② | RL 단계에서는 사전학습이 weight·activation 범위를 이미 정했으므로 BF16의 넓은 지수는 쓸모가 줄고, 희생한 가수 정밀도가 엔진 간 차이의 주원인이 됩니다("the extreme range of BF16 is less critical, while the precision it sacrifices becomes a dominant drawback") | §3.4 |
| ③ | 학습·추론 엔진을 모두 FP16(가수 10bit)으로, 동적 loss scaling. 알고리즘은 그대로(vanilla PG-Seq-IS 가능) | §3.1, §3.2 |
| ④ | 통제 비교(R1-Distill-1.5B, MATH 1,460문항, ctx 8K, VeRL·Oat): BF16 GRPO는 학습 정확도 정점 73%·84%에서 붕괴, BF16 token-TIS는 82%·88%에서 붕괴, BF16 seq-MIS는 붕괴하지 않지만 최대 95%·AIME24 34%, FP16은 99%·39%. sequence mismatch KL은 BF16 7.64, FP16 0.32 | §3.5 Fig.2, §4.1 Fig.3 |
| ⑤ | "we are not claiming FP16 is a universally optimal choice. The pursuit of efficiency may lead developer to even lower precisions like FP8. Furthermore, using FP16 for extremely large models might present engineering challenges related to its limited range". Score Centering이 "greatly reduces … but does not eliminate it entirely"로 ①에 받습니다 | §6.1, arXiv:2609.20807 §2.1 |

### FP8-RL (Qiu 2026, arXiv:2601.18150)

| 박자 | 내용 | 근거 |
|---|---|---|
| ① | rollout이 RL 반복 시간의 약 80%를 차지하므로(Seer 인용) rollout을 FP8로 줄이고 싶지만, RL은 weight가 매 step 바뀌어 "the rollout engine must repeatedly ingest the newest weights and re-apply quantization at step granularity"이고, 저정밀 rollout은 mismatch로 붕괴를 부릅니다(FlashRL·TIS 블로그 등 인용) | Abstract, §1 |
| ② | 정적 추론용 FP8을 그대로 쓰지 않고 step마다 재양자화·KV scale 재보정을 하며 token-level TIS로 남은 차이를 보정하면 BF16 학습 곡선을 따라갑니다 | §1, §2.3.1 |
| ③ | E4M3 blockwise 128×128 W8A8(weight 정적, activation 동적, lm_head·embedding·norm 제외). step마다 BF16 → FP8 양자화 후 vLLM·SGLang 적재. KV cache scale 매 step 재계산. TIS clip(w, C), C = 2 | §2.1.1~§2.1.3 식 (1)~(3), §2.3.1 Fig.7 |
| ④ | 통제 비교(Qwen3-8B-Base, DAPO, 최대 20K, H100 8장): FP8 + TIS는 BF16을 따라가고 TIS를 빼면 떨어집니다(그림에만). rollout 가속은 linear W8A8 약 20%, KV FP8 38%, 합쳐 44%. MoE 30B-A3B(4×8 H100)에서 BF16 학습 + FP8 rollout은 약 700 step에서 mismatch KL이 5를 넘으며 붕괴하고, 학습도 FP8로 맞춘 end-to-end는 BF16과 같은 수준(AIME24 약 0.55~0.6) | §2.2.2~§2.2.4, §2.3.2 Fig.9, §2.4.2 Fig.10 |
| ⑤ | "for MoE models, TIS alone may be insufficient to control mismatch under mixed precision", "it does not fully eliminate mismatch", "we did not observe significant training-side speedup from enabling FP8 training on the 30B MoE model" | §2.4.2 |

### Jet-RL (Xi 2026, arXiv:2601.14243)

| 박자 | 내용 | 근거 |
|---|---|---|
| ① | VeRL·SLIME·NeMo-RL·OpenRLHF가 쓰는 BF16 학습 + FP8 rollout은 "suffers from severe training instability and catastrophic accuracy collapse under long-rollout generation and challenging tasks"입니다. 4K에서는 BF16과 비슷하지만 8K부터 벌어지고 16K에서는 "collapses after only 20 steps of training"입니다. TIS(FlashRL 인용)로 괜찮다는 결론도 "very fragile"이라고 씁니다. mismatch 크기는 재지 않고 정확도 곡선만 보입니다. FP8-RL은 인용하지 않습니다(동시기) | Abstract, §1, §3.2, §3.3 Fig.3·4 |
| ② | 실패의 근원은 학습 forward와 rollout이 서로 다른 양자화 그래프를 써서 정책 경사가 off-policy가 되는 데 있으므로, rollout 그래프를 학습 forward 그래프의 부분 그래프로 맞추면 다시 on-policy가 됩니다 | §4, §4.1 |
| ③ | G_infer ⊂ G_train^fwd, 정밀도와 묶음이 같고 차이는 BF16 master weight 하나. weight 128×128, activation·gradient 1×128 FP8 E4M3. FProp·DGrad·WGrad 모두 FP8 | §4.1, §4.2 Fig.5·6 |
| ④ | 통제 비교(BF16 / BF16 학습 + FP8 rollout / Jet-RL, 4개 벤치 평균): 8K Llama3.1-8B 23.2 / 13.0 / 25.2, Qwen3-8B-Base 63.8 / 60.9 / 62.7, 16K Qwen3-8B-Base 64.0 / 미수렴 / 61.3, 16K DeepMATH 54.6 / 44.3 / 53.7. end-to-end 1.16배(Qwen3-8B 8K), 학습 단계 1.41배. TIS를 baseline에 넣은 비교는 없습니다 | Table 2~4, §5.3 |
| ⑤ | "A full scaling study on 14–32B models is left to future work given resource constraints." TP를 키우면 속도 이득이 줄고(32B TP4 약 1.1배), 표에서 BF16 대비 −2.7·−3.0도 나와 결론의 "usually less than 1%"와 어긋납니다. 원문 안에서 같은 실험의 모델 이름이 그림(Qwen3-8B-Base)과 본문(Qwen2.5-7B)에서 다릅니다 | §5.3, Table 2·3, Fig.3 캡션 대 §3.3 |

### Score Centering Stabilizes Off-Policy RL (Together AI 2026, arXiv:2609.20807)

| 박자 | 내용 | 근거 |
|---|---|---|
| ① | 실무의 IS 보정은 "almost all practical implementations clip or mask large importance ratios in some way (Table 1), reintroducing drift"입니다(TIS, MIS·IcePop, CISPO, PPO, DAPO, GSPO 등). FP16은 "greatly reduces the mismatch … but does not eliminate it entirely"이고, Jet-RL처럼 양쪽에 같은 양자화를 쓰라는 권고도 인용합니다 | §1, §2.1, §4, Table 1 |
| ② | mismatch 아래 정책 경사는 보상과 무관하게 trainer를 sampler 쪽으로 증류하는 drift와 보상 신호로 나뉘고("Drift is an artifact of TIM that acts as distillation toward the sampler"), sampler가 주기적으로 trainer에서 다시 동기화되므로 drift가 되먹임으로 쌓입니다. score에서 sampler 기대 score를 빼면 drift가 prefix마다 0이 됩니다 | §4 식 (3) |
| ③ | E_q[R s_{y_t}] = E_q[R] s̄ + Cov_q(R, s_{y_t}), s̄ = Σ_v q_v ∇log p_v. s̃ = s_{y_t} − s̄면 기대 갱신이 Cov_q(R, s_{y_t}). 손실 L = −R[log p_{y_t} − Σ_{v∈H} sg[q_v − ρ p_v] log p_v], H는 sampler top-k(k = 128). 추가 wall-clock 1% 이내. 상수 보상은 실험이 아니라 사고실험 | §4 식 (3)~(5), §4.1 식 (6)·(7) |
| ④ | 통제 비교(공유 목적함수에 보정만 바꿈, Qwen3-30B-A3B-Base, INTELLECT-2 math, 16 prompt × 8, 최대 1024 token, 800 step, sampler만 양자화, trainer bf16): INT8 W/A + INT4 KV에서 학습 정확도 SC 30%, TIS 12%, 나머지 5% 미만(seed SC 4, TIS 3). FP8 W/A + FP4 KV에서는 SC 52%, TIS 51%이고 보정 없는 PG는 200 step 안에 붕괴 | Fig.1, §5.4 |
| ⑤ | "the remaining update measures the covariance between reward and score under the sampler rather than the trainer … This mismatch matters under severe staleness … our headline results come from deliberately severe mismatch on short sequences, used as a proxy for long training under milder mismatch." 후속 인용은 미확인(2026-09 공개) | §6 Limitations |

## 3. 계보 화살표와 연결 판정

판정은 뒤 논문의 ①이 앞 논문의 ⑤를 이어받는지입니다. 채택·부품 관계는 "채택"/"부품" 라벨로 판정에서 뺍니다. 다른 곳에서 온 문제는 점선 출처 상자로 둡니다.

| 화살표 | 라벨(앞 논문의 ⑤) | 판정 |
|---|---|---|
| MPT → BF16 | loss scale을 모델마다 찾아야 함 | PASS. BF16 §3이 FP16 loss scaling 튜닝을 직접 듭니다 |
| (연산량 감소 요구) ⇢ FP8 Formats | 원문 동기: 16bit의 다음 단계로 연산량 감소 | 점선. FP8 원문은 16bit 형식의 실패를 동기로 들지 않습니다. BF16 → FP8 실선은 그리지 않습니다 |
| FP8 Formats → TE delayed scaling | scale 결정 방법은 범위 밖 | PASS(약함). TE 문서가 loss scale 하나로는 FP8을 못 맞춘다고 쓰지만 FP8 Formats를 인용하지는 않습니다 |
| TE delayed scaling → DeepSeek-V3 | 텐서당 scale 하나, outlier가 amax 이력을 지배 | PASS. V3 §3.3.2가 per-tensor scale의 outlier 민감도와 delayed quantization을 듭니다 |
| FP8 per-tensor(FP8 Formats · TE) → OCP MX | 텐서 단위 scale은 8bit 미만에서 범위 부족 | PASS. MX §1 |
| OCP MX → MXFP8 recipe | OCP scale 내림 규칙이 saturation을 냄 | PASS. MXFP8 §3.3 |
| OCP MX(MXFP4) → NVFP4 | 2의 거듭제곱 scale이 binade 하나와 ±4·±6을 잃음 | PASS. NVFP4 §2·부록 B.4 |
| MXFP8 recipe → NVFP4 | 채택(decode scale 올림) | 판정 제외. NVFP4 부록 B.4 |
| (RTN · OBQ, 선택) ⇢ GPTQ | RTN은 3~4bit에서 붕괴, OBQ는 O(d_col³) | 점선 출처 상자 |
| GPTQ → AWQ | 재구성이 calibration에 과적합, reorder 필요 | PASS. AWQ §1·§2 |
| (Kimi K2 Thinking: 긴 decode에서 양자화 손실) ⇢ DeepSeek-V4 QAT | 원문에 동기 없음 | 점선. V4 원문은 배포 효율만 동기로 씁니다. 출처는 Kimi 블로그로 밝힙니다 |
| DeepSeek-V3 FP8 → DeepSeek-V4 QAT, OCP MX → DeepSeek-V4 QAT | 채택(FP8 학습 프레임워크 재사용, MXFP4 형식) | 판정 제외 |
| (학습·rollout 엔진 분리 설계) ⇢ TIS + FlashRL | 같은 BF16에서도 엔진 간 확률 차이 | 점선 출처 상자 |
| TIS → FP16 RL | TIS는 편향, MIS는 분산, 비용 +25% | PASS. FP16 RL §1·§2.2 |
| BF16 ⇢ FP16 RL | 통념: BF16이 사실상 표준 | 점선 "통념". FP16 RL §3.3 |
| TIS + FlashRL → FP8-RL | 채택(FP8 rollout + TIS, C = 2) | 판정 제외. FP8-RL의 ①은 rollout 비중 80%라는 외부 사정이라 점선 출처 상자를 함께 둡니다 |
| TIS + FlashRL → Jet-RL | TIS로 괜찮다는 결론은 긴 rollout에서 취약 | PASS. Jet-RL §3.3이 TIS를 인용하고 16K 붕괴를 보입니다. 블로그 ⑤의 "20K에서 최대 mismatch가 큼"과 이어집니다 |
| TIS → Score Centering | clip이 drift를 다시 들임 | PASS. SC §4 |
| FP16 RL → Score Centering | 줄이지만 없애지 못함 | PASS. SC §2.1 |
| DeepSeek-V3 FP8 → FP8-RL · Jet-RL | 채택(128×128 · 1×128 블록 FP8) | 판정 제외 |

PASS 9개, 점선 출처 5개, 판정 제외 5개입니다. FP8-RL과 Jet-RL은 같은 달에 나왔고 서로 인용하지 않아 화살표를 그리지 않습니다. 두 논문의 결론(BF16 학습 + FP8 rollout은 MoE·긴 rollout에서 붕괴)이 같다는 점은 Jet-RL 장에 적습니다.

## 4. 통념 장 후보

| 순위 | 논문 | 통념 → 이 논문 | 원문 명시 | 단독 장 판단 |
|---|---|---|---|---|
| 1 | AWQ | 통념: weight는 크기(크기·L2 norm)가 중요도를 정한다 → OPT-6.7B INT3-g128에서 1%를 FP16으로 남길 때 weight 크기 기준 22.37, activation 기준 11.39, 무작위 24.23 | 명시. §3.1 "A widely used method to determine the importance of weights is to look at its magnitude or L2-norm … But we find skipping the weight channels with large norm … does not significantly improve" | 단독 장. Table 1의 세 기준 × 세 비율(9값)을 1% 열 세 값으로 줄여 씁니다 |
| 2 | FP16 RL | 통념: BF16이 사전·후학습의 기본이고 mismatch는 알고리즘으로 보정한다 → RL에서는 FP16이 BF16 + TIS·MIS보다 안정(99% 대 95%, 붕괴 없음) | 명시. §3.3 "BF16 quickly became the de-facto standard", §6.1 "this default deserves careful rethinking for RL fine-tuning", §1 "eliminates the mismatch at its source, rather than merely compensating for it" | 단독 장. 조건(R1-Distill-1.5B, 학습 정확도 sanity test)을 함께 씁니다 |
| 3 | MXFP8 recipe (DeepSeek-V3 공동) | 관행: gradient는 범위가 넓어 E5M2 → 32원소 블록 scale에서는 gradient도 E4M3(8B 1T에서 E5M2 "substantial degradation") | 부분. "In contrast to coarser-scaled FP8 training …, which used E4M3 for weights and activations but E5M2 for gradients"(MXFP8 §3.2.2), "In contrast to the hybrid FP8 format adopted by prior work"(V3 §3.3.2). "널리 믿어진다"는 문장은 없어 "관행"으로 씁니다 | MXFP8 근거 장의 제목을 통념 형식으로. 수치가 그림에만 있어 단독 장은 만들지 않습니다 |
| 참고 | GPTQ | "prior post-training methods only remain accurate at 8 bits" → OPT-175B 4bit 8.37(FP16 8.34) | 명시(§1)지만 앞 방법의 한계 서술에 가깝습니다 | GPTQ 근거 장 제목에 씁니다 |
| 참고 | Jet-RL | "보정 없는 FP8 cast면 충분하다(SLIME, NeMo-RL)", "TIS로 괜찮다" → 16K에서 20 step 만에 붕괴 | 명시. §3.2·§3.3 "this conclusion is in fact very fragile" | Jet-RL 근거 장 제목에 씁니다 |
| 참고 | Score Centering | PPO clip이 mismatch를 막는다 → clip은 정책 이동으로 생긴 비율용이고 수치 오차에는 맞지 않음 | 부분. §5.3 | SC 근거 장에 한 줄 |

나머지 논문(MPT, BF16, FP8 Formats, TE, V3, MX, NVFP4, V4, TIS, FP8-RL)은 원문이 뒤집는 통념 문장을 세우지 않습니다. NVFP4 부록 D의 "In contrast to Chmiel et al. (2025) … we observe no such improvement"는 앞 논문 하나와의 차이라 통념으로 보지 않습니다.

## 5. 장 구성안

추천은 B안(54장)입니다. A안은 최소 baseline입니다.

- A안(46장): TE delayed scaling을 FP8 Formats 마지막 장에 합치고, FP8-RL과 DeepSeek-V4 QAT를 후보로 내려 채택 장에서 한 줄씩 다룹니다. MPT와 GPTQ는 2장씩입니다. 대가로 DeepSeek-V3의 ①(delayed scaling의 outlier 문제)을 받는 앞 노드가 FP8 Formats 장 안으로 들어가고, RL 갈래에서 "BF16 학습 + FP8 rollout이 MoE에서 붕괴"를 KL로 보인 유일한 근거(FP8-RL)가 빠집니다.
- B안(54장): 핵심 16편을 모두 다섯 박자로 씁니다. 통념 단독 장은 AWQ와 FP16 RL 두 장이고, MXFP8은 근거 장 제목을 통념 형식으로 씁니다.

| 묶음 | 장 | 내용 |
|---|---|---|
| 표지 · 결론 · 동기 · 계보도 · 통일 표기 | 6 | 동기 2장: bit 수를 줄이면 무엇이 좋아지나(파라미터당 byte, 예: 671B weight BF16 1,342GB → FP8 671GB → MXFP4 약 356GB, 4.25bit = (32×4 + 8)/32. tensor core 처리량은 NVIDIA 공식 사양으로 brief 단계에서 확인), 줄이면 무엇을 잃나(지수 bit = 범위, 가수 bit = 간격). 통일 표기: x = s · q, s = amax / q_max, 블록 크기 b |
| Mixed Precision Training | 3 | ①②(underflow 2⁻²⁴, 67%·5%) → 유도(loss scale이 히스토그램을 옮김) → ④⑤(Table 2 SSD 발산 대 77.1, scale 자동화) |
| BF16 | 2 | ①②(FP16 scale 튜닝) + 비트 배치 세 줄 → ④⑤(통제 비교 없음, 에뮬레이션, 가수 7bit) |
| FP8 Formats | 3 | ①②(원문 동기: 연산량 감소) → E4M3·E5M2 값 분포 → ④⑤(GPT 1.3B 12.59 → 10.44, 175B 6.65 → 6.68, scale 결정은 범위 밖) |
| TE delayed scaling | 2 | ①②(loss scale 하나 불가, current scaling 비용) + amax 이력 창 → ④⑤(통제 비교 없음, outlier가 이력 지배) |
| DeepSeek-V3 FP8 | 3 | ①②(outlier, 14bit 누산 2%) → 1×128 · 128×128 격자와 N_C = 128 승격 → ④⑤(0.25% 미만, 128×128 Dgrad 발산, Hopper 타협) |
| OCP MX | 2 | ①②(per-tensor는 8bit 미만에서 부족) + 32원소 블록 배치 → ④⑤(1.5B MXFP6 2.74 → 2.75, 전치 비교환, 2의 거듭제곱 scale) |
| MXFP8 recipe | 2 | ①②(OCP 내림 → saturation) + 내림·올림 수직선 → 근거 장 "관행: gradient는 E5M2 → 블록 scale에서는 E4M3"(8B 15T 0.50% 미만, ⑤ 사본 두 개) |
| NVFP4 | 3 | ①②(MXFP4 binade 손실) → 두 단계 scale과 recipe 네 요소 → ④⑤(MXFP4는 36% 더 많은 token, 12B 10T MMLU-Pro 62.62 대 62.58, 코드 55.91) |
| GPTQ | 3 | ①②(RTN 3bit 7.3e3, OBQ 비용) → 열 순서 고정 유도와 오차 퍼뜨리기 → ④⑤(OPT-175B 8.37, 연산 감소 없음·activation 16bit) |
| AWQ | 3 | ①②(GPTQ calibration 과적합) → s배 키우기 유도 → 통념 장(weight 크기 대 activation 크기) + ⑤(memory-bound만) |
| DeepSeek-V4 FP4 QAT | 2 | ①②(원문에 동기 없음, Kimi 블로그 출처, FP4 → FP8 무손실) → ④⑤(통제 비교 없음, 99.7% recall, FP4×FP8 peak = FP8×FP8) |
| TIS + FlashRL | 3 | ①②(같은 BF16에서 차이 1.0) → TIS 식과 clamp 그림 → ④⑤(INT8 + TIS 회복, 메커니즘 미해명) |
| FP16 RL | 3 | ①②(TIS 편향·+25%) → BF16·FP16 반올림 간격 → 통념 장(BF16 기본 → FP16 99% 대 95%, KL 7.64 대 0.32) + ⑤ |
| FP8-RL | 2 | ①②(rollout 80%, step마다 재양자화) + weight sync 그림 → ④⑤(44%, MoE BF16 학습 + FP8 rollout 700 step 붕괴, TIS만으로 부족) |
| Jet-RL | 3 | ①②(16K 20 step 붕괴) → 양자화 그래프 부분집합 그림 → 근거 장 "통념: FP8 cast면 충분 → 16K에서 붕괴"(Table 2, ⑤ TIS 비교 없음) |
| Score Centering | 3 | ①②(clip이 drift를 다시 들임) → drift + signal 분해 유도 → ④⑤(30% 대 12%, 조건, sampler 아래 공분산) |
| 정리 | 6 | 요약표 2장(형식·추론 / RL), 비용 격자 1장(형식별 byte·처리량·scale 오버헤드), 2026 채택 현황 1장(Nemotron 3 NVFP4, DeepSeek-V4, gpt-oss MXFP4, Kimi K3 MXFP4 QAT, Thinking Machines End-to-End 4-bit, verl FP8 rollout), 한계와 다음 계보 1장(optimizer state·master weight 저정밀화 → 13 Optimizer), 마무리 1장 |
| 합계 | 54 | |

## 6. 조사 파일 정정 후보

`../../research/12-low-precision.md`에서 원문과 다르거나 단서가 빠진 곳입니다. 승인과 함께 조사 파일을 고칩니다.

1. 표 28: "FlashRL"과 "Your Efficient RL Framework Secretly Brings You Off-Policy RL Training"은 서로 다른 블로그입니다. off-policy RL 블로그는 Yao·Liu 외(fengyao.notion.site/off-policy-rl, 2025-08-05), FlashRL은 Liu·Yao 외(fengyao.notion.site/flash-rl, 2025-08-11)입니다. TIS의 C는 블로그가 값을 정하지 않습니다. C = 2는 FP8-RL §2.1.3과 verl 기본값입니다.
2. 표 9: 14bit 누산 서술의 대상은 §3.3.2에서 H800이고, 2% 오차는 K = 4096 무작위 행렬 예비 시험입니다. 학습에서 누산 승격만 끈 ablation은 없습니다. V3는 모든 텐서에 E4M3을 씁니다.
3. 표 15: 12B는 처음 2블록 + 마지막 8블록을 BF16으로 둬 linear의 16%입니다(약 15%는 일반 권고).
4. 표 3: per-tensor scale 실험(§4.3)은 학습이 아니라 BF16 학습 모델의 추론 PTQ이고, 학습 실험의 scale 결정은 "beyond the scope"입니다. per-tensor scale 권고는 "some networks require"로 조건부입니다.
5. 표 2: BF16 study에는 FP16 대조군이 없고 모든 결과가 에뮬레이션입니다. 범위는 Abstract에서 "same as FP32", §3에서 "comparable"이고 최대값은 3.38e38로 FP32(3.40e38)보다 작습니다.
6. 표 4: TE delayed scaling 기본 이력 길이는 1024이고 margin 기본값은 0입니다(main 브랜치 docstring). 문서 주소 docs.nvidia.com은 2026-12-22 조회 시 404였습니다.
7. 표 19: GPTQ의 기본 격자는 행별 min-max이고 group 128은 선택 옵션입니다. group 128이 기본인 것은 AWQ입니다.
8. 표 26: DeepSeek-V4 QAT는 post-training 단계에 적용하고, FP4 → FP8 역양자화가 무손실이라 FP8 학습 프레임워크를 그대로 씁니다. vault 노트 `Models/DeepSeek/DeepSeek-V4.md`의 "FP4 양자화 실패 → NaN/accuracy drop 가능"은 원문에 없습니다.
9. 표 31: "최대 44% 향상"은 rollout 처리량(linear W8A8 약 20% + KV FP8 38%를 합친 값)입니다. verl 문서의 가속 수치(8B 약 12~18%, MoE 35% 이상)는 논문 수치(10~20%, 30~50%)와 다릅니다.
10. 표 32a: "상수 보상 실험"은 실험이 아니라 사고실험(§4)입니다. 30% / 12% / 5% 미만은 Qwen3-30B-A3B-Base, INTELLECT-2 math, 800 step, seed SC 4·TIS 3 조건입니다.
11. 표 32: Jet-RL 원문 안에서 같은 실험의 모델 이름이 Fig.3 캡션(Qwen3-8B-Base)과 §3.3 본문(Qwen2.5-7B)에서 다르고, 결론의 "usually less than 1%"와 표의 −2.7·−3.0이 어긋납니다. Jet-RL은 FP8-RL을 인용하지 않습니다.
12. 표 11: MXFP8 recipe는 scale 올림과 함께 gradient도 E4M3으로 바꿉니다(§3.2.2, 8B 1T에서 E5M2가 크게 나빠짐). 결과는 MX 하드웨어가 아니라 Hopper 에뮬레이션입니다.
