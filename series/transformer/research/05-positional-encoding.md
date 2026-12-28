# 05. 위치 인코딩·길이 확장·attention 수치 안정성 계보 조사

조사 기준일은 2026-12-18입니다. "vault 노트 경로"는 Papers vault 루트 기준 상대 경로입니다. 채택 근거 열의 "Raschka gallery"는 Sebastian Raschka의 LLM Architecture Gallery[1]를 가리킵니다.

## 1. 계보 요약

self-attention은 순서를 모르는 집합 연산이므로, 이 계보는 "위치 정보를 attention의 어디에 넣을 것인가"라는 질문에서 출발합니다. 넣는 자리에 따라 네 갈래로 나뉩니다. token embedding에 더하는 절대 위치(sinusoidal·learned), logit에 거리 bias를 더하는 상대 위치(Shaw, T5 bias, ALiBi), q·k를 위치만큼 회전시키는 RoPE, 아무것도 넣지 않는 NoPE입니다. RoPE가 2023년 이후 사실상 표준이 되면서 "학습 길이보다 긴 입력에서 회전각이 처음 보는 구간에 들어가 붕괴한다"는 문제가 생겼고, 이를 푸는 길이 확장 갈래(PI → NTK-aware·ABF → YaRN → LongRoPE)와, RoPE를 일부 차원·일부 층에서만 쓰는 갈래(partial RoPE, MLA decoupled RoPE, p-RoPE, RoPE/NoPE 교차 배치)가 이어졌습니다. 2025~2026년 프런티어 모델은 "local 층은 RoPE, global 층은 NoPE"(Llama 4, Kimi Linear·K3, Kolibri 등)나 partial RoPE(DeepSeek-V4, Qwen3-Next, Gemma 4)로 수렴하고 있습니다. 같은 attention logit을 다루는 수치 안정성 갈래(entropy collapse 진단 → QK-Norm·softcap → QK-Clip → QK-Normed MLA)는 위치 인코딩과 서로 제약을 주고받으므로 이 deck에 함께 둡니다.

## 2. 계보도

```
Transformer (2017) sinusoidal APE ──┬── learned APE (BERT, GPT-2)
                                    │
                                    ├── 상대 위치: logit/score에 거리 정보
                                    │     Shaw et al. (2018) 상대 위치 벡터
                                    │       ├── Transformer-XL (2019) 상대 위치 분해
                                    │       └── T5 (2019) bucket별 학습 bias
                                    │             └── ALiBi (2021) 고정 선형 bias
                                    │                   └── (KERPLE, FIRE 등 bias 일반화)
                                    │
                                    ├── 회전: RoFormer / RoPE (2021)
                                    │     ├── xPos (2022) 회전 + 지수 감쇠
                                    │     ├── 길이 확장
                                    │     │     ├── PI (2023) 위치 선형 압축
                                    │     │     ├── NTK-aware / Dynamic NTK (2023, 커뮤니티) base 확대
                                    │     │     │     └── ABF: Llama 2 Long·Code Llama (2023) 학습 중 base 확대
                                    │     │     │           └── Scaling Laws of RoPE Extrapolation (2023), Base bounds context (2024)
                                    │     │     ├── YaRN (2023) 주파수 대역별 보간 + attention 온도
                                    │     │     │     ├── Llama 3.1 "llama3" 스케일링 (2024)
                                    │     │     │     └── LongRoPE (2024) → LongRoPE2 (2025) 차원별 탐색
                                    │     │     ├── PoSE (2023) 위치 건너뛰기 학습
                                    │     │     └── 학습 없는 확장: Jet-Long (2026), DoPE (2025), EndPrompt (2026)
                                    │     ├── 일부 차원만 회전
                                    │     │     ├── partial rotary: GPT-J/GPT-NeoX (2021~22)
                                    │     │     │     └── GLM-4.x, Qwen3-Next, MiniMax (2025)
                                    │     │     ├── MLA decoupled RoPE: DeepSeek-V2 (2024)
                                    │     │     │     └── DeepSeek-V4 (2026) 마지막 64차원 + 출력 역회전
                                    │     │     └── p-RoPE: "Round and Round" (2024) → Gemma 4 global 층 (2026)
                                    │     ├── 입력 의존 위치: CARoPE (2025), PaTH (2025), FoX (2025)
                                    │     └── 고차원 회전: HD-RoPE (2026)
                                    │
                                    └── NoPE (2023) causal mask만으로 순서 인식
                                          ├── RoPE/NoPE 교차: Rope to NoPE and Back Again (2025), SWAN-GPT (2025)
                                          │     ├── Llama 4 iRoPE (2025) + SSMax식 온도 조정 (2025)
                                          │     └── HyPE (2026), Periodic RoPE/MiniWin (2026)
                                          ├── Kimi Linear (2025) MLA 전 층 NoPE → Kimi K3 (2026)
                                          └── DroPE (2025) 학습 후 RoPE 제거

attention logit 수치 안정성 (위 계보와 맞물림)
  Attention entropy collapse (2023) 진단
    ├── QK-Norm: Henry et al. (2020) → ViT-22B (2023) → OLMo 2·Qwen3·Gemma 3·Llama 4 (2025)
    │     ├── MLA와 충돌 → QK-Clip/MuonClip: Kimi K2 (2025) → QK-Normed MLA (2026)
    │     └── 장문맥 부작용 보고: Rope to NoPE (2025), Cracks in the Foundation (2026)
    ├── logit softcap: Gemma 2 (2024) → Gemma 3에서 QK-Norm으로 교체 (2025)
    └── softmax 분모 수정: off-by-one (2023) → StreamingLLM sink (2023) → gpt-oss·DeepSeek-V4 learned sink
          (sigmoid attention, gated attention은 attention 계보 deck과 겹침)
```

## 3. 논문 표

### 3.1 절대·상대 위치

| 순서 | 논문(연도, ID) | contribution(앞 방법 대비 변화) | 시각화 아이디어 | 채택 근거 | vault 노트 경로 | 필수/선택 |
|---|---|---|---|---|---|---|
| 1 | Attention Is All You Need (2017, [1706.03762](https://arxiv.org/abs/1706.03762)) | 순서를 모르는 self-attention에 sin/cos 절대 위치 벡터를 embedding에 더해 순서를 주입합니다. | `[T, d]` heatmap(가로 차원, 세로 위치)으로 주파수가 차원마다 기하급수로 느려지는 무늬를 보이고, embedding과 더해지는 덧셈 화살표를 그립니다. | 원조. BERT·GPT-2는 같은 자리에 learned APE를 둡니다(각 논문). | `Models/Google/Attention-Is-All-You-Need.md` | 필수 |
| 2 | Self-Attention with Relative Position Representations, Shaw et al. (2018, [1803.02155](https://arxiv.org/abs/1803.02155)) | 절대 위치 대신 거리 `i-j`(clip 범위 k)마다 학습 벡터를 key·value에 더해 상대 위치를 처음 attention 안에 넣습니다. | `[T, T]` 거리 행렬을 색으로 칠하고 clip 경계 밖이 같은 색으로 포화되는 모습, 그리고 `a_ij^K`가 `q_i·(k_j + a_ij)`에 끼어드는 식 변화를 나란히 둡니다. | 상대 위치 갈래의 원조. 2026 커널 논문이 Shaw·Transformer-XL·DeBERTa·T5를 한 식으로 묶어 다룹니다(vault Fast-and-Exact 노트). | 없음 | 필수 |
| 3 | Transformer-XL (2019, [1901.02860](https://arxiv.org/abs/1901.02860)) | score를 content·position 네 항으로 분해하고 sinusoidal 상대 위치와 전역 bias u, v를 도입합니다. | `q^T k` 전개식 4항을 색 블록으로 나누고 어느 항이 위치 항인지 표시합니다. | XLNet 채택. 현행 LLM 채택은 미확인. | 없음 | 선택 |
| 4 | T5 (2019, [1910.10683](https://arxiv.org/abs/1910.10683)) | 거리를 log bucket으로 묶어 head별 스칼라 bias 하나만 logit에 더하는 가장 단순한 상대 위치를 정립합니다. | 거리 축 위 bucket 경계(가까이는 촘촘, 멀리는 log 간격) 막대그림과 `[T,T]` bias 행렬. | T5·Flan-T5 채택(각 논문). | 없음(Flan-T5는 `Training/Methods/SFT/Instruction-Tuning/FLAN-T5.md`) | 필수 |
| 5 | ALiBi (2021, [2108.12409](https://arxiv.org/abs/2108.12409)) | 학습하지 않는 선형 거리 페널티 `m·(j-i)`를 head마다 다른 기울기로 logit에 더해, 짧게 학습하고 길게 추론하는 외삽을 노립니다. | head별 기울기가 다른 직선 여러 개, 그리고 `[T,T]` 하삼각 bias가 head마다 진해지는 정도. K/V를 건드리지 않아 KV 압축과 호환됨을 KV cache 그림에 표시합니다. | BLOOM, MPT 채택(각 모델 보고서·model card, 원문 미대조). 장문맥 검색 약점 때문에 이후 주류에서 밀렸습니다(미확인). | `Architectures/Positional-Encoding/ALiBi-Attention-with-Linear-Biases.md` | 필수 |

### 3.2 RoPE와 일부 차원 회전

| 순서 | 논문(연도, ID) | contribution | 시각화 아이디어 | 채택 근거 | vault 노트 경로 | 필수/선택 |
|---|---|---|---|---|---|---|
| 6 | RoFormer / RoPE (2021, [2104.09864](https://arxiv.org/abs/2104.09864)) | q, k의 `d/2`개 2차원 평면을 위치 m에 비례한 각도로 회전시켜, 내적이 상대 거리 `m-n`에만 의존하게 만듭니다. | 2D 평면 위 q, k 화살표가 위치에 따라 돌고 사잇각만 남는 애니메이션, 평면별 회전 속도(θ_i) 막대, interleaved와 half-split 배치 차이. | Llama 1~3, Qwen, DeepSeek, GLM 등 대부분(미확인). | `Architectures/Positional-Encoding/RoFormer.md` | 필수 |
| 7 | xPos (2022, [2212.10554](https://arxiv.org/abs/2212.10554)) | RoPE에 위치별 지수 scale을 곱해 먼 거리 진동을 줄이고 외삽을 안정시킵니다. | 거리별 attention 상계 곡선(RoPE의 진동 vs xPos의 매끈한 감쇠). | 프런티어 채택 미확인. | 없음 | 선택 |
| 8 | Partial rotary: GPT-NeoX-20B (2022, [2204.06745](https://arxiv.org/abs/2204.06745)) | head 차원 일부(예: 25%)만 회전하고 나머지는 위치 없이 둡니다. | head 벡터를 막대로 그리고 회전 구간과 NoPE 구간을 색으로 나눕니다. 모델별 `rope_dim/head_dim` 비율 막대그래프. | GPT-J·GPT-NeoX(원조), GLM-4.6 0.5, Qwen3-Next 0.25, MiniMax-Text-01 64/128(미확인). | 없음 | 선택 |
| 9 | DeepSeek-V2, MLA decoupled RoPE (2024, [2405.04434](https://arxiv.org/abs/2405.04434)) | RoPE가 key 투영 흡수를 막는 문제를 피하려고, 위치는 별도의 공유 key `k^R`(64차원)에만 싣고 latent `c^KV`는 위치 없이 캐시합니다. | 행렬 흡수 `W^UQ^T W^UK`가 RoPE 회전 R_m 때문에 깨지는 식 대비, KV cache 한 칸을 `[c^KV 512 | k^R 64]`로 나눠 그립니다. | DeepSeek-V2/V3, Kimi K2(미확인). | `Models/DeepSeek/DeepSeek-V2.md` | 필수 |
| 10 | Round and Round We Go! What makes RoPE useful? / p-RoPE (2024, [2410.06205](https://arxiv.org/abs/2410.06205)) | Gemma 분석으로 모델이 RoPE의 고주파는 위치 패턴에, 저주파는 의미 채널로 쓴다는 점을 보이고, 가장 낮은 주파수를 잘라 내는 p-RoPE를 제안합니다. | 주파수 축 위 사용률 heatmap과, p-RoPE가 저주파 대역을 0 회전으로 바꾸는 막대 비교. | Gemma 4 global 층 p-RoPE p=0.25(vault Gemma-4). | `Analysis/Attention-Mechanisms/What-makes-Rotary-Positional-Encodings-useful.md` | 필수 |
| 11 | DeepSeek-V4 기술 보고서, partial RoPE + 출력 역회전 (2026, [2606.19348](https://arxiv.org/abs/2606.19348)) | KV entry가 value를 겸하므로 절대 위치가 value 경로로 새는 문제를, 마지막 64차원 RoPE와 출력 `o_t`에 `-t` 역회전을 거는 방식으로 막습니다. query·KV에는 RMSNorm을 둡니다. | 한 token의 KV 벡터에서 회전 구간이 value로 흘러 출력에 위치가 남는 경로와, 출력 역회전으로 상쇄되는 경로를 화살표로 비교합니다. | DeepSeek-V4-Flash/Pro(vault). | `Models/DeepSeek/DeepSeek-V4.md` | 필수 |

### 3.3 RoPE 길이 확장

| 순서 | 논문(연도, ID) | contribution | 시각화 아이디어 | 채택 근거 | vault 노트 경로 | 필수/선택 |
|---|---|---|---|---|---|---|
| 12 | Position Interpolation (2023, [2306.15595](https://arxiv.org/abs/2306.15595)) | 외삽 대신 위치를 `L/L'`로 압축해 모든 회전각을 학습 범위 안으로 넣고 짧게 미세조정합니다. | 위치 축을 압축하는 그림(4K 눈금 안에 32K 점이 촘촘히 들어감)과 외삽 시 attention score 폭발 곡선 비교. | Llama 2 계열 확장 실무에서 출발점(YaRN 논문이 기준선으로 사용). 단독 채택 모델은 미확인. | `Architectures/Positional-Encoding/Position-Interpolation.md` | 필수 |
| 13 | NTK-aware scaled RoPE / Dynamic NTK (2023, bloc97의 [r/LocalLLaMA 게시글](https://www.reddit.com/r/LocalLLaMA/comments/14lz7j5/ntkaware_scaled_rope_allows_llama_models_to_have/)) | 위치 대신 base를 키워 고주파는 거의 그대로, 저주파만 늘리는 비균일 보간을 처음 제시합니다. Dynamic은 현재 길이에 맞춰 scale을 갱신합니다. | 차원 i별 파장 λ_i 곡선을 PI(전 차원 균일 이동)와 NTK(저주파만 이동)로 겹쳐 그립니다. | HF transformers `rope_type="dynamic"` 구현(미대조). 논문 없음. | 없음(YaRN 노트에서 다룸) | 필수 |
| 14 | Effective Long-Context Scaling of Foundation Models, ABF (2023, [2309.16039](https://arxiv.org/abs/2309.16039)) | 장문맥 연속 사전학습에서 RoPE base를 10K에서 500K로 키우는 ABF를 정립합니다. | 모델별 rope_theta를 log 축 막대로(10K → 500K → 1M → 10M) 나열합니다. | Llama 3 500K, Qwen3 1M, Qwen3-Next 10M(미확인). | `Training/Methods/Pre-Training/Long-Context/Effective-Long-Context-Scaling-of-Foundation-Models.md` | 필수 |
| 15 | YaRN (2023, [2309.00071](https://arxiv.org/abs/2309.00071)) | 파장 대 문맥 길이 비율 r(d)에 따라 고주파는 외삽, 저주파는 보간, 중간은 ramp로 섞고(NTK-by-parts), attention 온도 `√(1/t)`를 곱합니다. | x축 차원, y축 보간 비율 γ의 ramp 함수 그래프. 그 아래에 차원별 파장 대 L 비교 띠를 두고, 온도 보정 전후 attention entropy 곡선을 둡니다. | DeepSeek-V3 factor 40, Kimi K2 factor 32, gpt-oss factor 32, Qwen 계열 128K(미확인). | `Architectures/Positional-Encoding/YaRN.md` | 필수 |
| 16 | Scaling Laws of RoPE-based Extrapolation (2023, [2310.05209](https://arxiv.org/abs/2310.05209)) | base 크기와 학습 길이가 외삽 한계를 정하는 "critical dimension" 관점을 제시합니다. | 차원별로 학습 길이 안에서 한 바퀴를 다 도는지 표시한 띠와 critical dimension 경계선. | 분석 논문. 채택 해당 없음. | `Analysis/Scaling-Laws/Scaling-Laws-of-RoPE-based-Extrapolation.md` | 선택 |
| 17 | PoSE (2023, [2309.10400](https://arxiv.org/abs/2309.10400)) | 짧은 window 안의 위치 번호를 건너뛰게 샘플링해, 긴 위치를 짧은 학습 시퀀스로 경험시킵니다. | 연속 위치 0..L 대신 chunk별 offset이 붙은 위치 번호 띠. | 프런티어 채택 미확인. | 없음 | 선택 |
| 18 | LongRoPE (2024, [2402.13753](https://arxiv.org/abs/2402.13753)) / LongRoPE2 (2025, [2502.20082](https://arxiv.org/abs/2502.20082)) | 차원별 rescale 계수를 진화 탐색으로 찾고, 짧은 문맥 성능을 되찾는 단계를 더해 2M token까지 확장합니다. | 차원별 scale factor 막대(YaRN의 매끈한 ramp와 탐색 결과의 들쭉날쭉한 막대 비교). | Phi-3 128K 계열 `rope_scaling.type=longrope`(Phi-3 보고서 [2404.14219](https://arxiv.org/abs/2404.14219), 원문 미대조). | 없음 | 선택 |
| 19 | Llama 3 Herd, "llama3" RoPE scaling (2024, [2407.21783](https://arxiv.org/abs/2407.21783)) | 주파수 대역을 세 구간으로 나눠 고주파 유지·저주파 factor 배 보간·중간 선형 보간하는 YaRN 단순화판을 씁니다. | YaRN ramp와 llama3 piecewise 곡선 겹쳐 그리기. | Llama 3.1, Llama 4 Scout factor 16(미확인). 이 방식의 정확한 출처가 보고서 본문인지 공개 코드인지는 미확인. | `Models/Meta/Llama-3.md` | 선택 |
| 20 | Base of RoPE Bounds Context Length (2024, [2405.14591](https://arxiv.org/abs/2405.14591)) | 목표 문맥 길이를 다루려면 base에 하한이 있다는 이론을 제시합니다. | 문맥 길이 대 최소 base 곡선. | 분석 논문. | 없음 | 선택 |

### 3.4 NoPE와 RoPE/NoPE 교차 배치

| 순서 | 논문(연도, ID) | contribution | 시각화 아이디어 | 채택 근거 | vault 노트 경로 | 필수/선택 |
|---|---|---|---|---|---|---|
| 21 | The Impact of Positional Encoding on Length Generalization, NoPE (2023, [2305.19466](https://arxiv.org/abs/2305.19466)) | decoder-only는 causal mask만으로 순서를 알 수 있음을 보이고, 위치 인코딩을 빼도 길이 일반화가 더 낫다고 보고합니다(약 107M 규모). | 하삼각 mask에서 행마다 볼 수 있는 token 수가 위치를 암묵적으로 담는 그림, 그리고 RoPE·ALiBi·NoPE 외삽 곡선. | Kimi K3 전 층, Llama 4 global 층, Kolibri·SmolLM3 일부 층(Raschka gallery NoPE 페이지, vault K3·Kolibri 노트). | `Analysis/Attention-Mechanisms/The-Impact-of-Positional-Encoding-on-Length-Generalization-in-Transformers.md` | 필수 |
| 22 | Rope to Nope and Back Again (Cohere, 2025, [2501.18795](https://arxiv.org/abs/2501.18795)) | RoPE·NoPE·QK-Norm의 장문맥 동작을 분석하고, sliding-window RoPE 층과 full-attention NoPE 층을 섞는 hybrid를 제안합니다. QK-Norm이 장문맥 검색을 해친다고 보고합니다. | 층 스택을 색 띠로(RoPE-SWA 3층 : NoPE-global 1층), 층별 attention 거리 분포 히스토그램. | Cohere Tiny Aya가 global 층 NoPE, QK-Norm 제거(Raschka gallery). Command A 채택은 미확인. | 없음 | 필수 |
| 23 | SWAN-GPT (2025, [2504.08719](https://arxiv.org/abs/2504.08719)) | NoPE global 1층 + SWA-RoPE 3층 반복에 추론 시 log 길이 attention scaling을 더해, 추가 학습 없이 학습 길이 밖으로 외삽합니다. | 학습 길이 경계 밖 perplexity 곡선(RoPE·NoPE는 상승, SWAN은 평탄). | 프런티어 채택 미확인. 2026 후속 연구들이 기준선으로 인용. | 없음 | 선택 |
| 24 | Scalable-Softmax (2025, [2501.19399](https://arxiv.org/abs/2501.19399)) | 길이 n이 커질수록 softmax가 평평해지는 문제를 지수에 `s·log n`을 곱해 막습니다. | n을 늘릴 때 최대 attention 확률이 떨어지는 곡선(softmax)과 유지되는 곡선(SSMax). | Llama 4 NoPE 층의 추론 시 temperature tuning. vLLM Llama 4 구현이 이 논문을 인용(vLLM 문서). | 없음 | 선택 |
| 25 | Llama 4 iRoPE (2025, [Llama 4 블로그](https://ai.meta.com/blog/llama-4-multimodal-intelligence/), [HF 블로그](https://huggingface.co/blog/llama4-release)) | 4층마다 1층을 NoPE full attention으로, 나머지를 8K chunked RoPE attention으로 두고 NoPE 층에만 온도 조정을 겁니다. | 층별 attention 범위 그림(chunk 8K 블록 대각 vs 전체 하삼각). | Llama 4 Scout·Maverick(Meta·HF 블로그). | 없음 | 필수 |
| 26 | Kimi Linear (2025, [2510.26692](https://arxiv.org/abs/2510.26692)) | KDA 층이 위치 감쇠를 맡으므로 MLA 층을 전부 NoPE로 두어, MLA가 추론 시 순수 MQA처럼 동작하고 장문맥 확장 때 RoPE 재조정이 필요 없게 만듭니다. | MLA 흡수 경로에서 RoPE 분기가 사라져 KV cache가 latent 하나로 줄어드는 전후 비교. | Kimi K3 전 층 NoPE(vault K3 노트, Raschka gallery). | 없음 | 필수 |
| 27 | DroPE (2025, [2512.12167](https://arxiv.org/abs/2512.12167)) | RoPE를 학습을 빠르게 하는 임시 비계로 보고, 사전학습 뒤 위치 인코딩을 제거하고 짧게 재보정해 길이 외삽을 얻습니다. | 학습 단계 타임라인(RoPE 사전학습 → 제거 → 재보정)과 단계별 외삽 곡선. | 채택 미확인. | `Architectures/Positional-Encoding/DroPE.md` | 선택 |

### 3.5 입력 의존·고차원 위치 인코딩

| 순서 | 논문(연도, ID) | contribution | 시각화 아이디어 | 채택 근거 | vault 노트 경로 | 필수/선택 |
|---|---|---|---|---|---|---|
| 28 | CARoPE (2025, [2507.23083](https://arxiv.org/abs/2507.23083)) | 고정 θ_i 대신 head별로 입력에서 주파수를 생성합니다. | 고정 주파수 막대와 token마다 달라지는 주파수 heatmap 비교. | 채택 미확인. | `Architectures/Positional-Encoding/CARoPE.md` | 선택 |
| 29 | PaTH Attention (2025, [2505.16381](https://arxiv.org/abs/2505.16381)) | 위치 변환을 입력 의존 Householder 행렬의 누적곱으로 바꿔, 두 token 사이 변환이 거리만이 아니라 그 사이 내용에 따라 달라지게 합니다. | i와 j 사이 token마다 반사 행렬이 하나씩 곱해지는 사슬 그림과, RoPE의 "같은 거리면 같은 회전" 대비. | fla 라이브러리 구현(논문). 모델 채택 미확인. | 없음 | 선택 |
| 30 | HD-RoPE (2026, [2608.29715](https://arxiv.org/abs/2608.29715)) | 독립 2D 회전 대신 Paley 직교 기저의 고차원 회전으로 채널 간 위상을 섞습니다. 학습 파라미터는 늘지 않습니다. | block-diagonal 2×2 회전 행렬과 조밀한 고차원 회전 행렬의 sparsity 패턴 비교. | EMNLP 2026 채택(arXiv 페이지). 모델 채택 없음. | 없음 | 선택 |

### 3.6 attention logit 수치 안정성

| 순서 | 논문(연도, ID) | contribution | 시각화 아이디어 | 채택 근거 | vault 노트 경로 | 필수/선택 |
|---|---|---|---|---|---|---|
| 31 | Stabilizing Transformer Training by Preventing Attention Entropy Collapse (2023, [2303.06296](https://arxiv.org/abs/2303.06296)) | logit 행렬의 spectral norm이 커지면 attention entropy 하한이 지수로 떨어져 학습이 발산한다는 인과 사슬을 증명하고 σReparam을 제안합니다. | 학습 step에 따른 head별 entropy 곡선과 loss spike를 같은 시간축에 겹쳐, entropy가 먼저 붕괴함을 보입니다. | 이후 QK-Norm 계열 동기의 표준 인용(미확인). | 없음 | 필수 |
| 32 | Query-Key Normalization, Henry et al. (2020, [2010.04245](https://arxiv.org/abs/2010.04245)) / ViT-22B (2023, [2302.05442](https://arxiv.org/abs/2302.05442)) | q, k를 정규화해 logit을 `O(d_h)`로 묶습니다. ViT-22B가 8B 이상 규모의 발산을 이것으로 막아 대규모 근거를 만들었습니다. | RoPE 앞에 per-head RMSNorm이 들어가는 블록도, 학습 중 max logit 곡선(무제한 증가 vs 평탄). | OLMo 2, Qwen3(per-head, RoPE 전), Gemma 3, Llama 4, GLM-4.5(미확인). | 없음 | 필수 |
| 33 | Small-scale proxies for large-scale Transformer training instabilities (2023, [2309.14322](https://arxiv.org/abs/2309.14322)) | logit 폭발과 output logit divergence를 소형 모델에서 재현하고 qk-layernorm과 z-loss로 완화됨을 보입니다. | 학습률 대 최종 loss 곡선(qk-norm 유무)으로 학습률 민감도가 줄어드는 그림. | OLMo 2의 z-loss + QK-Norm 조합의 근거로 인용(OLMo 2 보고서, 원문 미대조). | 없음 | 선택 |
| 34 | Gemma 2 logit softcap (2024, [2408.00118](https://arxiv.org/abs/2408.00118)) | logit을 `cap·tanh(x/cap)`으로 고정 구간에 압축합니다. | tanh 압축 곡선과, 완전한 S 행렬이 필요해 FlashAttention 타일 계산과 충돌하는 지점 표시. | Gemma 2(attn 50, final 30), Grok-2. Gemma 3은 QK-Norm으로 교체(미확인). | `Models/Google/Gemma-2.md` | 필수 |
| 35 | Kimi K2, QK-Clip/MuonClip (2025, [2507.20534](https://arxiv.org/abs/2507.20534)) | MLA 흡수 모드에서는 정규화할 key 텐서가 없으므로, head별 max logit이 τ를 넘으면 `W_q`, `W_k`를 사후에 √γ씩 줄입니다. | head별 max logit 곡선(Muon 단독은 1000 초과, MuonClip은 τ=100에서 평탄), 그리고 clip이 forward 밖 optimizer 뒤에서 일어나는 흐름도. | Kimi K2 15.5T token 무 spike(미확인), Kolibri가 GQA용 QK-Clip 비교(vault). | `Models/Moonshot/Kimi-k-2.md` | 필수 |
| 36 | QK-Normed MLA (2026, [2606.16310](https://arxiv.org/abs/2606.16310)) | RMSNorm의 정적 weight를 query 투영에 접어 넣고 동적 통계를 token당 스칼라 하나로 줄여, latent cache를 유지한 채 QK-Norm을 MLA에 적용합니다. | MLA latent 경로에 스칼라 하나가 곱해지는 위치를 표시한 블록도와 QK-Clip 대비 loss 곡선. | 400M 규모 실험(arXiv). 모델 채택 미확인. | 없음 | 선택 |
| 37 | StreamingLLM attention sink (2023, [2309.17453](https://arxiv.org/abs/2309.17453)) → gpt-oss learned sink (2025, [2508.10925](https://arxiv.org/abs/2508.10925)) | softmax 합이 1이라 첫 token에 확률이 쌓이는 sink를 진단하고, gpt-oss는 head별 학습 logit을 분모에 더해 "아무것도 안 볼" 자리를 만듭니다. | `[T,T]` attention map에서 첫 열이 진한 sink 패턴, 그리고 분모에 `exp(l_h)` 항이 추가되는 식 변화. | gpt-oss, DeepSeek-V4(미확인). attention 계보 deck과 겹치므로 이 deck에서는 한 장으로 다룰 것을 권합니다. | `Analysis/Attention-Mechanisms/Attention-Sinks.md`, `Models/OpenAI/GPT-oss.md` | 선택 |

## 4. 2025~2026 추가 후보(vault에 없던 논문)

vault에 노트나 언급이 없는 논문만 모았습니다. 위 표에 이미 넣은 항목은 번호를 함께 적었습니다.

| 논문(연도, ID) | 내용 | 넣을 자리 | 판단 |
|---|---|---|---|
| Rope to Nope and Back Again (2025, 2501.18795), 표 22 | RoPE-SWA/NoPE-global hybrid, QK-Norm의 장문맥 부작용 | §3.4 | 필수 |
| Llama 4 iRoPE (2025), 표 25 | NoPE 교차 + 온도 조정의 프런티어 채택 사례 | §3.4 | 필수 |
| Kimi Linear (2025, 2510.26692), 표 26 | 전 층 NoPE MLA. vault 노트는 없음 | §3.4 | 필수 |
| SWAN-GPT (2025, 2504.08719), 표 23 | 학습 없는 외삽 hybrid | §3.4 | 선택 |
| Scalable-Softmax (2025, 2501.19399), 표 24 | log n 온도, Llama 4 채택 | §3.4 | 선택 |
| LongRoPE2 (2025, 2502.20082), 표 18 | 차원별 탐색 확장 | §3.3 | 선택 |
| PaTH Attention (2025, 2505.16381), 표 29 | 입력 의존 위치 변환 | §3.5 | 선택 |
| HD-RoPE (2026, 2608.29715), 표 30 | 고차원 회전 | §3.5 | 선택 |
| QK-Normed MLA (2026, 2606.16310), 표 36 | MLA와 QK-Norm 양립 | §3.6 | 선택 |
| Hybrid Linear Attention Done Right, HyPE (2026, [2601.22156](https://arxiv.org/abs/2601.22156)) | recurrent 층은 RoPE, attention 층은 NoPE로 두어 길이 일반화를 attention 층에만 맡깁니다. | §3.4 끝 | 선택 |
| Periodic and Harmonic Periodic RoPE / MiniWin (2026, [2605.27980](https://arxiv.org/abs/2605.27980)) | window 층 RoPE를 주기형으로 바꾼 SWA + NoPE-global hybrid | §3.4 끝 | 선택 |
| Length Generalization Needs Proper Regularization (2026, [2610.04518](https://arxiv.org/abs/2610.04518)) | SmolLM3-3B의 RoPE 층을 4K SWA로 바꾸고 NoPE 층을 global로 둔 뒤 정규화로 외삽. NoPE+ALiBi 조합 NAPE 제안 | §3.4 끝 | 선택 |
| Mechanics of Long-Context Hybrid Models Part 1.1 (2026, [2610.10114](https://arxiv.org/abs/2610.10114)) | RoPE/NoPE hybrid 비교. SWA-RoPE + log-scale NoPE가 외삽 최상 | §3.4 끝 | 선택 |
| EndPrompt (2026, [2605.14589](https://arxiv.org/abs/2605.14589)) | 짧은 학습 시퀀스만으로 문맥 확장 | §3.3 끝 | 선택 |
| Position Encoding in Transformers 서베이 (2026, [2608.10021](https://arxiv.org/abs/2608.10021)) | PI·NTK·YaRN·LongRoPE까지 정리한 서베이. deck 준비용 참고 자료 | 참고 | 선택 |

vault에 있는 2025~2026 논문도 deck 후보입니다: DoPE(2511.09146), Jet-Long(2607.07740), Native Position Reindexing/RiRoPE(2611.37952), Cracks in the Foundation(2608.10296, QK-Norm·GQA·SWA·짧은 사전학습 길이가 장문맥 확장을 해친다는 통제 실험), Fast and Exact Relative Position Attention(2611.01182, 상대 위치 attention 커널). 모두 선택으로 분류합니다.

## 5. 확인하지 못한 점

- BLOOM·MPT의 ALiBi 채택, Phi-3의 LongRoPE 채택, OLMo 2가 Wortsman et al.을 인용했다는 점은 기억과 2차 자료에 기댄 것이며 각 보고서 원문과 대조하지 않았습니다.
- Llama 3.1의 "llama3" RoPE 스케일링 수식이 Llama 3 Herd 보고서 본문에 있는지, 공개 코드와 config에만 있는지 확인하지 못했습니다.
- arXiv 2601.11659 "The Llama 4 Herd: Architecture, Training, Evaluation, and Deployment Notes"가 Meta 공식 보고서인지 확인하지 못해 iRoPE 근거로는 Meta·HF 블로그만 썼습니다.
- Cohere Command A가 RoPE/NoPE hybrid를 쓰는지 확인하지 못했습니다. Tiny Aya의 채택은 Raschka gallery 기준입니다.
- DeepSeek-V4의 partial RoPE 역회전과 query·KV RMSNorm은 vault 노트와 2차 블로그에서 확인했고 PDF 원문 해당 절은 직접 읽지 않았습니다.
- NTK-aware 원 게시글 URL은 기억에 의존했습니다. 링크가 바뀌었을 수 있습니다.
- 멀티모달 위치 인코딩(Qwen2-VL M-RoPE 등)은 담당 범위 밖으로 보고 제외했습니다. VLM deck을 따로 만든다면 그쪽에서 다뤄야 합니다.
- sigmoid attention, gated attention(Qwen3-Next), Differential Transformer는 attention 메커니즘 계보와 겹치므로 이 표에서는 뺐습니다.
- 2026년 11~12월 arXiv(2611.xxxxx, 2612.xxxxx)는 검색 노출이 적어 누락이 있을 수 있습니다.

## References

- [1] Sebastian Raschka, LLM Architecture Gallery: https://sebastianraschka.com/llm-architecture-gallery/ (NoPE, QK-Norm 페이지 포함)

## 6. 사용자 결정(2026-12-21)

- 묶음: 동기 / 절대 위치(sinusoidal) / 상대 위치(Shaw → T5 bias → ALiBi) / RoPE / RoPE 변형(p-RoPE, DeepSeek-V4 partial RoPE와 출력 역회전; MLA decoupled RoPE는 한 줄) / 길이 확장(PI → NTK-aware·Dynamic NTK → ABF → YaRN) / NoPE(NoPE → Rope to NoPE·Llama 4 iRoPE·Kimi NoPE MLA 요약) / 수치 안정성(Entropy Collapse, QK-Norm, Gemma 2 softcap).
- Kimi K2 QK-Clip/MuonClip은 Optimizer 계보(13)로 옮긴다.
