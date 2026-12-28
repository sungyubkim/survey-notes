# 13. Optimizer 계보 조사

조사 기준일은 2026-12-18입니다. 이 문서는 계보 deck을 만들기 전에 "꼭 넣을 논문"과 "논문마다 그릴 그림"을 고르는 근거 자료입니다. 표의 "필수"는 아래 세 기준 중 하나 이상을 확인한 논문에만 붙였습니다.

- (1) 계보의 새 갈래를 연 원조
- (2) 프런티어 모델 학습이나 주류 프레임워크(PyTorch, Megatron, verl 등)가 채택
- (3) 이후 방법들이 공통으로 기반으로 삼는 형식·알고리즘을 정립

자료 출처는 vault 노트와 웹 검색입니다. arXiv ID는 arXiv API로 제목을 대조했습니다.

## 1. 계보 요약

이 계보는 같은 gradient를 받아 어떤 방향과 크기로 weight를 움직일지, 그리고 그 결정을 위해 어떤 상태를 얼마나 들고 다닐지를 다룹니다. 갈래는 넷입니다. 원소별 적응 갈래(Adam → AdamW, 상태를 줄이는 Adafactor·8-bit, 부호만 쓰는 Lion)는 좌표마다 따로 step 크기를 정합니다. 행렬 전처리 갈래(Shampoo → SOAP)는 weight를 행렬로 보고 좌·우 Kronecker 인자로 기울기를 회전·정규화합니다. 직교화 갈래(Muon → Moonlight → MuonClip → Dion·PolarGrad 등)는 Shampoo의 극한을 "momentum 행렬의 특이값을 모두 1로 맞춘다"로 단순화했고, 2025~2026년 DeepSeek-V4, Kimi K2/K3, GLM-4.5/5가 채택하면서 AdamW와 함께 프런티어 학습의 기본값이 되었습니다. 네 번째 갈래인 학습률 스케일링·파라미터화(μP, WSD, 층별 trust ratio)는 optimizer 식을 바꾸지 않고 "얼마나 크게"를 모델 크기·학습 길이와 묶습니다. 이 갈래는 Muon 계열의 RMS 맞춤이나 CompleteP처럼 optimizer와 점점 합쳐지고 있어 계보에 포함했습니다.

## 2. 계보도

```
SGD + momentum
└── AdaGrad (2011, 좌표별 누적 제곱합)
    └── RMSProp ── Adam (2014, 1·2차 moment + bias correction)
        ├── AdamW (2017, weight decay 분리) ── 현재 거의 모든 LLM의 기본 / Muon의 비행렬 파라미터 담당
        ├── Adafactor (2018, 2차 moment 행·열 분해) ── 8-bit Optimizers (2021, 블록 양자화 상태)
        ├── LARS (2017) ── LAMB (2019, 층별 trust ratio)
        ├── Lion (2023, 프로그램 탐색, 부호 갱신)
        ├── Sophia (2023, 대각 Hessian clip)
        └── AdEMAMix (2024), MARS (2024)

Shampoo (2018, 좌·우 Kronecker 전처리 L^{-1/4} G R^{-1/4})
├── Distributed Shampoo (2023, PyTorch 구현)
└── SOAP (2024, Shampoo 고유기저에서 Adam)
    └── KL-SOAP "SOAP, Muon, and Beyond" (2026.07)

[Shampoo의 momentum 없는 극한 = 극분해 UV^T]
Muon (블로그 2024-12-08, NanoGPT 기록 2024-10-15, Newton-Schulz로 momentum 직교화)
├── 이론: Old Optimizer, New Norm (2024.09, 연산자 노름 steepest descent) ── Modular Duality (2024.10) ── Scion (2025.02, LMO)
├── Moonlight "Muon is Scalable" (2025.02, weight decay + update RMS를 AdamW에 맞춤)
│   ├── Kimi K2 MuonClip (2025.07, QK-Clip) ── Kimi K3 Per-Head Muon (2026.07)
│   ├── GLM-4.5 (2025.08) ── GLM-5 Muon Split (2026.02)
│   └── DeepSeek-V4 (2026.04, 1.6T, 2단계 NS 계수, QK-Clip 미사용) ── DeepSeek-V4.1-Flash
├── 직교화 연산 가속: Polar Express (2025.05) ── Gram Newton-Schulz (2026.03) ── Dion3 (2026.08)
├── 분산·저랭크: Dion (2025.04)
├── 통일 관점: PolarGrad (2025.05)
└── 적응 결합: NorMuon (2025.10) ── AdaMuon 계열, Muon+ / Muon² / Newton-Muon / MeqMuon (2026)

학습률 스케일링·파라미터화
├── μP / Tensor Programs V (2022) ── u-μP (2024) ── CompleteP (2025, 깊이) ── Completed HP Transfer (2025.12)
├── WSD (MiniCPM, 2024) ── Beyond Fixed Durations (2024) ── Schedule-Free (2024)
│   └── 채택: DeepSeek-V3(warmup-constant-cosine), Kimi K2(WSD) / 반례: GLM-4.5, Kimi K3는 cosine 선택
└── 벤치마크 재평가: Fantastic Pretraining Optimizers (2025.09)
```

## 3. 논문 표

vault 경로는 vault 루트 기준 상대 경로입니다.

### 3.1 원소별 적응 갈래

| 순서 | 논문 | contribution (앞 방법 대비 바뀐 점) | 시각화 아이디어 | 채택 근거 | vault 노트 | 필수/선택 |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | Adam (2014, [1412.6980](https://arxiv.org/abs/1412.6980)) | momentum(1차 moment)과 RMSProp의 좌표별 2차 moment 정규화를 합치고 초기 bias를 보정했습니다. | (a) 길쭉한 2차 손실 등고선 위에서 SGD는 지그재그, Adam은 축별 step이 정규화되어 곧게 가는 궤적. (b) 파라미터 하나당 상태 칸(m, v)을 그린 메모리 그림 | PyTorch `torch.optim.Adam` | `Training/Methods/Optimization/Optimizer-Algorithms/Adam.md` | 필수 |
| 2 | AdamW / Decoupled Weight Decay Regularization (2017, [1711.05101](https://arxiv.org/abs/1711.05101)) | L2 항을 gradient에 더하면 Adam의 정규화가 decay까지 나눠 버리므로, decay를 adaptive 갱신 밖으로 빼서 weight에 직접 곱했습니다. 원문 식에서 λ에는 schedule 배수 η_t만 곱하고 α는 곱하지 않습니다. 수치 결과는 "15% relative improvement in test error"(절대값은 그림에만)입니다. | 업데이트 식 두 줄을 나란히 놓고 decay 항이 $\sqrt{v}$로 나뉘는 경로와 나뉘지 않는 경로를 색으로 구분. 큰 v 좌표에서 실효 decay가 사라지는 막대 비교 | PyTorch `AdamW`, Megatron 기본 optimizer, DeepSeek-V4·Kimi K2에서도 비행렬 파라미터 담당 | 없음 (관련: `Training/Methods/Optimization/Optimizer-Algorithms/Why-Do-We-Need-Weight-Decay-in-Modern-Deep-Learning?.md`) | 필수 |
| 3 | Adafactor (2018, [1804.04235](https://arxiv.org/abs/1804.04235)) | n×m 행렬의 2차 moment를 행 합 n개와 열 합 m개로 분해해 상태 메모리를 O(nm)에서 O(n+m)으로 줄이고, update clipping과 상대 step 크기를 넣었습니다. | n×m v 행렬이 행 벡터와 열 벡터의 외적(rank-1)으로 근사되는 그림과 메모리 막대(Adam 2nm 대 Adafactor nm+n+m) | T5·PaLM 학습에 쓰였다고 알려짐(이 조사에서 원문 확인은 하지 않음). 원문 §4.1의 "BLEU 23.6 vs 23.4"는 Table 2(25.6 / 25.4)와 어긋남 | 없음 | 필수 |
| 4 | LAMB (2019, [1904.00962](https://arxiv.org/abs/1904.00962)) | LARS의 층별 trust ratio(‖w‖/‖update‖)를 Adam 갱신에 붙여, 큰 batch에서 층마다 상대 step 크기를 맞췄습니다. | 층별로 weight 노름 막대와 update 노름 막대를 나란히 놓고 trust ratio로 update를 늘이거나 줄이는 그림. Muon의 "층별 노름 맞춤"과 이어지는 첫 장면으로 사용 | NVIDIA Apex `FusedLAMB`, BERT 76분 학습. LLM 프런티어 채택은 미확인 | 없음 | 선택 |
| 5 | 8-bit Optimizers via Block-wise Quantization (2021, [2110.02861](https://arxiv.org/abs/2110.02861)) | Adam 상태를 2048원소 블록마다 scale을 둔 동적 8bit 형식으로 저장해 상태 메모리를 1/4로 줄였습니다. | 상태 벡터를 블록으로 자르고 블록별 absmax scale을 붙인 배치도. 12번 저정밀도 deck의 블록 scaling 그림과 같은 틀로 그림 | bitsandbytes(미세조정에서 널리 사용). 프런티어 사전학습 채택은 미확인 | 없음 | 선택 |
| 6 | Lion (2023, [2302.06675](https://arxiv.org/abs/2302.06675)) | 프로그램 탐색으로 찾은 optimizer로, 두 momentum의 보간에 sign을 씌워 모든 좌표를 같은 크기로 움직이고 2차 moment 상태를 없앴습니다. | 2차원 gradient 벡터에 대해 Adam 방향, sign 방향(꼭짓점으로 스냅)을 나란히 그림. 뒤의 Muon "행렬 sign"과 대응되는 원소별 sign 장면 | 프런티어 채택 미확인 | 없음 | 선택 |
| 7 | Sophia (2023, [2305.14342](https://arxiv.org/abs/2305.14342)) | 대각 Hessian 추정으로 나누고 원소별 clip으로 음의 곡률·추정 잡음을 막는 2차 방법입니다. | 곡률이 다른 두 축에서 step 크기가 곡률에 반비례하다가 clip에서 잘리는 그림 | 미확인 | 없음 | 선택 |

### 3.2 행렬 전처리 갈래

| 순서 | 논문 | contribution | 시각화 아이디어 | 채택 근거 | vault 노트 | 필수/선택 |
| --- | --- | --- | --- | --- | --- | --- |
| 8 | Shampoo (2018, [1802.09568](https://arxiv.org/abs/1802.09568)) | 원소별 대각 전처리 대신 행렬 weight에 좌 $L=\sum GG^\top$, 우 $R=\sum G^\top G$ 두 Kronecker 인자를 두고 $L^{-1/4}GR^{-1/4}$로 갱신해, 전체 전처리 행렬 없이 행·열 상관을 반영했습니다. | (a) 큰 (nm)×(nm) 전처리 행렬을 n×n과 m×m 두 블록의 Kronecker 곱으로 바꾸는 그림. (b) gradient 행렬의 특이값 막대가 전처리 후 평평해지는 그림 | Distributed Shampoo([2309.06497](https://arxiv.org/abs/2309.06497))가 PyTorch 구현으로 공개. SOAP이 AlgoPerf에서 Shampoo가 wall-clock 28%를 줄였다고 인용. 원문 수렴 결과는 그림에만 있고 역근은 20~100 step마다 재계산 | `Training/Methods/Optimization/Optimizer-Algorithms/Shampoo.md` | 필수 |
| 9 | SOAP (2024, [2409.11321](https://arxiv.org/abs/2409.11321)) | Shampoo 인자의 고유기저로 gradient를 회전한 뒤 그 좌표계에서 Adam을 돌려, 역 4제곱근을 드물게 갱신해도 안정적으로 만들었습니다. 360m·660m에서 AdamW 대비 반복 40% 이상·wall-clock 35% 이상, Shampoo 대비 약 20% 감소입니다. | gradient 행렬 → 고유기저 회전 → Adam 정규화 → 역회전의 4단계 흐름도. 회전 기저를 몇 step마다 갱신하는지 시간 축 표시 | NVIDIA가 KL-SOAP로 수십억 파라미터 사전학습에 확장([2607.20548](https://arxiv.org/abs/2607.20548)) | 없음 (후속: `Training/Methods/Optimization/Optimizer-Algorithms/SOAP-Muon-and-Beyond-Pushing-LLM-Pretraining-Scales.md`) | 필수 |

### 3.3 직교화(Muon) 갈래

| 순서 | 논문 | contribution | 시각화 아이디어 | 채택 근거 | vault 노트 | 필수/선택 |
| --- | --- | --- | --- | --- | --- | --- |
| 10 | Old Optimizer, New Norm: An Anthology (2024, [2409.20325](https://arxiv.org/abs/2409.20325)) | Adam·Shampoo·Prodigy를 각기 다른 노름 아래의 steepest descent로 다시 읽고, 층 weight에는 spectral norm이 맞는다는 관점을 제시했습니다. 실험은 없고 명제와 증명만 있습니다. | 같은 gradient에 대해 L2 구, L∞ 구(sign), spectral norm 구에서 선형 손실을 최소화하는 점이 각각 어디인지 그린 단위 구 그림 | Muon 유도 근거(Prop 5, 미확인) | 없음 | 필수 |
| 11 | Muon (Keller Jordan, [블로그](https://kellerjordan.github.io/posts/muon/) 2024-12-08 게시, NanoGPT speedrun 기록 2024-10-15) | 2D hidden weight의 momentum 행렬 $M=U\Sigma V^\top$를 Newton-Schulz 5회 반복으로 $UV^\top$에 가깝게 직교화해, 모든 특이 방향을 같은 크기로 움직입니다. 대표 수치 1.35배는 NanoGPT speedrun(FineWeb val loss 3.28 도달)입니다. | (a) momentum의 특이값 막대(몇 개만 큼)가 NS 반복마다 1 근처로 모이는 애니메이션. (b) NS 다항식 $p(x)=ax+bx^3+cx^5$ 그래프와 반복 합성 곡선. (c) 메모리 그림: 상태가 momentum 하나(Adam의 절반) | DeepSeek-V4, Kimi K2/K3, GLM-4.5/5가 채택(각 기술 보고서), Megatron `emerging_optimizers.py`·`muon.py`, verl Megatron optimizer 설정의 `muon` 선택지(verl `verl/trainer/config/optim/megatron.yaml`) | `Architectures/Scaling-Parameterization/Muon-An-Optimizer-for-Hidden-Layers.md` | 필수 |
| 12 | Muon is Scalable for LLM Training / Moonlight (2025, [2502.16982](https://arxiv.org/abs/2502.16982)) | 대규모에서 Muon이 불안정해지는 원인을 weight decay 부재와 행렬 모양별 update RMS 차이로 보고, decay 추가와 update RMS를 AdamW 수준(0.2√max(n,m) 스케일)에 맞추는 규칙으로 AdamW 하이퍼파라미터를 그대로 재사용하게 했습니다. NS 반복은 N = 5이고(10회·계수 교체는 DeepSeek-V4), 효율은 399M~1.5B scaling law에서 같은 loss에 "about 52% training FLOPs"입니다. | 행렬 모양별 update RMS 막대(조정 전 제각각, 조정 후 일정), weight 노름이 decay 없이 계속 커지는 곡선 | DeepSeek-V4와 V4.1-Flash가 "Liu et al., 2025"로 인용하고 update RMS 0.18 재조정 사용(vault 노트) | `Architectures/Scaling-Parameterization/Muon-is-Scalable-for-LLM-Training.md` | 필수 |
| 13 | Kimi K2 / MuonClip (2025, [2507.20534](https://arxiv.org/abs/2507.20534)) | Muon으로 1T MoE를 학습할 때 attention logit이 폭발하는 문제를, head별 최대 logit이 임계를 넘으면 그 head의 $W_q, W_k$를 다시 스케일하는 QK-Clip으로 막아 15.5T 토큰을 loss spike 없이 학습했습니다. τ = 100, MLA에서 q_C·k_C에 √γ_h, q_R에 γ_h, 공유 k_R은 그대로입니다. 통제 비교는 활성 0.5B·총 3B(τ = 30)에서만 있습니다. | 학습 step별 최대 attention logit 곡선(Muon은 치솟고 MuonClip은 임계에서 눌림), $W_q, W_k$에 $\sqrt{\gamma}$씩 곱하는 위치를 attention 도식에 표시 | Kimi K2 학습, Megatron `qk_clip.py`(미확인). DeepSeek-V4는 QK-Clip을 쓰지 않았다고 명시 | `Models/Moonshot/Kimi-k-2.md` | 필수 |
| 14 | DeepSeek-V4 (2026.04, [2606.19348](https://arxiv.org/abs/2606.19348)) | 1.6T MoE(33T 토큰)에 Muon을 대부분 모듈에 쓰고, NS 반복을 앞 8회는 빠른 수렴 계수 (3.4445, −4.7750, 2.0315), 뒤 2회는 (2, −1.5, 0.5)로 나눠 특이값을 1에 고정했습니다. embedding·head·RMSNorm·mHC bias·gating에는 AdamW를 유지합니다. query·KV RMSNorm으로 logit 폭발을 막아 QK-Clip을 쓰지 않으며, QK-Clip 출처를 K2가 아닌 "Liu et al., 2025"(Moonlight)로 인용합니다. Muon 채택과 0.18의 근거·ablation은 원문에 없습니다. | 2단계 NS 계수 두 다항식 그래프와 특이값이 첫 단계에서 1 근방 띠로, 둘째 단계에서 1로 수렴하는 그림. 모듈별 Muon/AdamW 배정 지도 | DeepSeek 공식 모델 | `Models/DeepSeek/DeepSeek-V4.md`, `Models/DeepSeek/DeepSeek-V4.1-Flash.md` | 필수 |
| 15 | Modular Duality in Deep Learning (2024, [2410.21265](https://arxiv.org/abs/2410.21265)) | gradient(쌍대 공간)를 weight 공간으로 옮기는 duality map을 층 종류별로 정의해 Muon을 일반화했습니다. | gradient 공간과 weight 공간 두 평면 사이의 사상 화살표, 층 종류별 노름 표 | 미확인 | 없음 | 선택 |
| 16 | Scion / Training Deep Learning Models with Norm-Constrained LMOs (2025, [2502.07529](https://arxiv.org/abs/2502.07529)) | 노름 구 위의 선형 최소화 oracle(LMO)로 갱신을 정의해 Muon·signSGD를 한 틀에 넣고, 층마다 다른 노름을 배정했습니다. | 10번의 단위 구 그림을 재사용해 층별로 다른 구를 배정한 네트워크 도식 | 미확인 | 없음 | 선택 |
| 17 | Dion (2025, [2504.05295](https://arxiv.org/abs/2504.05295)) | 전체 행렬 NS 대신 저랭크 power iteration과 오차 피드백으로 직교화해, FSDP·TP로 샤딩된 행렬에서도 통신량을 줄였습니다. | 샤딩된 weight 행렬 위에서 full NS(행렬 전체 all-gather) 대 Dion(rank-r 인자만 교환) 통신 그림 | Microsoft 공개 구현. 프런티어 채택 미확인 | 없음 (후속: `Training/Methods/Optimization/Optimizer-Algorithms/Dion3-Full-stack-orthogonal-updates.md`) | 선택 |
| 18 | The Polar Express (2025, [2505.16932](https://arxiv.org/abs/2505.16932)) | NS 반복 계수를 step마다 minimax 최적으로 바꿔 같은 반복 수로 극분해 근사를 더 정확하게 만들었습니다. | 고정 계수 대 step별 계수의 특이값 수렴 곡선 | DeepSeek-V4의 2단계 계수와 관련 있어 보이나 직접 인용 여부는 미확인 | 없음 | 선택 |
| 19 | PolarGrad (2025, [2505.21799](https://arxiv.org/abs/2505.21799)) | 행렬 gradient optimizer를 극분해 기반 전처리로 통일하고, 핵 노름 스케일을 붙여 Muon의 크기 정보 손실을 보완했습니다. | $G=U_p H$ 극분해 그림에서 방향 인자 $U_p$와 크기 인자 $H$를 나누어 각 optimizer가 무엇을 버리는지 표시 | 미확인 | 없음 | 선택 |
| 20 | Practical Efficiency of Muon for Pretraining (2025, [2505.02222](https://arxiv.org/abs/2505.02222)) | Muon이 AdamW보다 큰 batch에서 데이터 효율을 유지함을 보이고 μP와 결합한 하이퍼파라미터 전이 절차를 제시했습니다. | batch 크기에 따른 토큰 효율 곡선(Muon 대 AdamW) | Essential AI 모델 학습. 외부 채택 미확인 | 없음 | 선택 |
| 21 | NorMuon (2025, [2510.05491](https://arxiv.org/abs/2510.05491)) | 직교화 후 행별 2차 moment 정규화를 더해 뉴런별 update 크기 불균형을 줄였습니다. | 직교화 후 행 노름 막대가 들쭉날쭉하다가 정규화 후 평평해지는 그림 | 미확인 | 없음 | 선택 |
| 22 | GLM-4.5 (2025, [2508.06471](https://arxiv.org/abs/2508.06471)) / GLM-5 (2026, [2602.15763](https://arxiv.org/abs/2602.15763)) | GLM-4.5는 embedding·bias·RMSNorm을 뺀 모든 파라미터에 Muon(NS 5회, momentum 0.95)을, GLM-5는 MLA head별 투영 행렬을 쪼개 직교화하는 Muon Split을 썼습니다. | 하나의 큰 투영 행렬을 head별 블록으로 자르고 블록마다 따로 직교화하는 그림(Kimi K3 Per-Head Muon과 같은 그림 공유) | Zhipu 공식 모델 | `Models/ZAI/GLM-4.5.md`, `Models/ZAI/GLM-5-from-Vibe-Coding-to-Agentic-Engineering.md` | 선택 (Muon 채택 근거로 함께 소개) |

### 3.4 학습률 스케일링·파라미터화 갈래

포함 여부 판단: μP와 WSD는 optimizer 식이 아니라 하이퍼파라미터 규칙이지만, Moonlight의 update RMS 맞춤과 CompleteP처럼 2025~2026년 optimizer 논문이 이 규칙과 함께 제안되고 있어 갈래 하나로 넣습니다. deck 분량을 고려해 원조 두 편만 필수로 둡니다.

| 순서 | 논문 | contribution | 시각화 아이디어 | 채택 근거 | vault 노트 | 필수/선택 |
| --- | --- | --- | --- | --- | --- | --- |
| 23 | μP / Tensor Programs V (2022, [2203.03466](https://arxiv.org/abs/2203.03466)) | 폭이 커져도 각 층의 feature 변화량이 일정하도록 초기화·학습률·출력 배율을 폭에 따라 스케일해, 작은 모델에서 찾은 최적 학습률을 큰 모델로 그대로 옮기게 했습니다. GPT-3 6.7B는 width 256(약 40M) proxy에서 튜닝 비용 7%로 옮겼고, μP 모델만 FP32로 학습한 교란 요인이 있습니다. | 폭별 loss-학습률 곡선 묶음: 표준 파라미터화에서는 최적점이 폭에 따라 이동하고 μP에서는 한 세로선에 정렬 | MiniCPM이 μP 기반 하이퍼파라미터 탐색 사용(MiniCPM 논문), Cerebras 모델 등. 대형 프런티어 채택 여부는 미확인 | `Training/Methods/Optimization/Kernel-and-Limit-Regimes/NTK/Tensor-Programs-5.md`, 실무 정리 `Architectures/Scaling-Parameterization/The-Practitioners-Guide-to-the-Maximal-Update-Parameterization.md` | 필수 |
| 24 | MiniCPM / WSD 스케줄 (2024, [2404.06395](https://arxiv.org/abs/2404.06395)) | cosine 대신 warmup-stable-decay로 학습률을 오래 일정하게 유지하고 마지막 짧은 구간에서만 내려, 학습 길이를 미리 정하지 않고 중간 체크포인트에서 이어 갈 수 있게 했습니다. decay 10%면 충분하고 2.5%는 부족하며, 실제 학습은 exponential annealing입니다. 폭 μP + 깊이 스케일링을 함께 씁니다. | 같은 그래프에 cosine과 WSD 학습률 곡선, 그리고 decay 구간에서 loss가 급히 떨어지는 loss 곡선을 겹침 | Kimi K2가 WSD 사용, DeepSeek-V3도 warmup → 10T 토큰 상수 → cosine decay 형태(vault 노트). GLM-4.5와 Kimi K3는 cosine을 선택 | 없음 (관련: `Training/Methods/Optimization/Optimizer-Algorithms/Warmup-Stable-and-Merge.md`) | 필수 |
| 25 | Scaling Laws and Compute-Optimal Training Beyond Fixed Training Durations (2024, [2405.18392](https://arxiv.org/abs/2405.18392)) | constant + cooldown 스케줄이 cosine과 같은 성능을 내므로 scaling law 실험을 한 번의 긴 학습에서 분기해 싸게 할 수 있음을 보였습니다. | 한 줄기 constant 학습률에서 여러 cooldown 가지가 갈라지는 나무 그림 | 미확인 | 없음 | 선택 |
| 26 | Schedule-Free (2024, [2405.15682](https://arxiv.org/abs/2405.15682)) | 스케줄 대신 반복 평균과 보간으로 학습 길이를 모르고도 cosine 수준 성능을 냈습니다. | 원 iterate, 평균 iterate, 평가 지점 세 궤적을 한 평면에 그림 | AlgoPerf self-tuning 부문 우승으로 알려짐(미확인) | 없음 | 선택 |
| 27 | u-μP (2024, [2407.17465](https://arxiv.org/abs/2407.17465)) / CompleteP (2025, [2505.01618](https://arxiv.org/abs/2505.01618)) / Completed Hyperparameter Transfer (2025, [2512.22382](https://arxiv.org/abs/2512.22382)) | μP를 unit scaling과 결합하고(u-μP), 깊이 방향 전이(CompleteP), 그리고 폭·깊이·batch·학습 길이를 함께 전이하는 규칙으로 넓혔습니다. | 23번 그림을 폭 대신 깊이·batch 축으로 반복 | 미확인 | `Architectures/Scaling-Parameterization/u-muP-The-Unit-Scaled-Maximal-Update-Parametrization.md`, `Architectures/Scaling-Parameterization/Dont-be-lazy-CompleteP-enables-compute-efficient-deep-transformers.md`, `Architectures/Scaling-Parameterization/Completed-Hyperparameter-Transfer-across-Modules-Width-Depth-Batch-and-Duration.md` | 선택 |
| 28 | Fantastic Pretraining Optimizers and Where to Find Them (2025, [2509.02046](https://arxiv.org/abs/2509.02046)) | 11개 optimizer를 같은 조건에서 하이퍼파라미터를 각각 조율해 비교하고, 행렬 optimizer의 AdamW 대비 이득이 모델이 커질수록 줄어든다고 보고했습니다. | 모델 크기별 AdamW 대비 속도 향상 막대(130M 상한 1.4배, 300M·520M 약 1.3배, 1.2B 약 1.1배. 원문 확인, 크기별 배수는 그림에만. optimizer 수는 Abstract "ten", 본문 "eleven") | 분석 논문, 채택 대상 아님 | `Training/Methods/Optimization/Optimizer-Algorithms/Fantastic-Pretraining-Optimizers-and-Where-to-Find-Them.md` | 선택 |

## 4. 2025~2026 추가 후보

### 4.1 vault에 없던 논문

아래는 vault에 노트가 없는 논문입니다. 2026년 항목은 arXiv API로 제목을 대조했고 본문은 읽지 않았습니다.

| 논문 | 연도 | 위치 | 비고 |
| --- | --- | --- | --- |
| Scion ([2502.07529](https://arxiv.org/abs/2502.07529)) | 2025.02 | Muon 이론 | 표 16 |
| Dion ([2504.05295](https://arxiv.org/abs/2504.05295)) | 2025.04 | 분산 직교화 | 표 17, vault에는 후속 Dion3만 있음 |
| Practical Efficiency of Muon ([2505.02222](https://arxiv.org/abs/2505.02222)) | 2025.05 | Muon 실증 | 표 20 |
| Polar Express ([2505.16932](https://arxiv.org/abs/2505.16932)) | 2025.05 | NS 계수 | 표 18 |
| PolarGrad ([2505.21799](https://arxiv.org/abs/2505.21799)) | 2025.05 | 통일 관점 | 표 19 |
| NorMuon ([2510.05491](https://arxiv.org/abs/2510.05491)) | 2025.10 | 적응 결합 | 표 21 |
| Muon+ ([2602.21545](https://arxiv.org/abs/2602.21545)) | 2026.02 | 직교화 뒤 정규화 1회 추가 | 제목 확인 |
| Muon² ([2604.09967](https://arxiv.org/abs/2604.09967)) | 2026.04 | 적응 2차 moment 전처리 결합 | 제목 확인 |
| The Newton-Muon Optimizer ([2604.01472](https://arxiv.org/abs/2604.01472)) | 2026.04 | 2차 정보 결합 | 제목 확인 |
| Qwen3.8-Next 설계 ([2608.30320](https://arxiv.org/abs/2608.30320)) | 2026.08 | Muon 채택 근거 | 검색 발췌상 Muon을 주 optimizer로 쓰고 embedding·head·router는 AdamW. Qwen 계열 채택 근거로 확인 필요 |
| MeqMuon ([2609.35701](https://arxiv.org/abs/2609.35701)) | 2026.09 | 행렬 equilibration, 상태 메모리 절감 | 제목 확인 |
| Pretraining Data Scale Reverses the Muon-AdamW Fine-Tuning Gap ([2611.03633](https://arxiv.org/abs/2611.03633)) | 2026.11 | 분석 | 사전학습 loss는 Muon이 낮지만 데이터가 충분하면 미세조정 후 AdamW가 앞선다는 반례. deck 마지막 "열린 질문" 슬라이드 후보 |

### 4.2 vault에 있는 2025~2026 논문

| 논문 | vault 노트 | 쓰임 |
| --- | --- | --- |
| Kimi K3 Per-Head Muon (2026.07, [기술 보고서](https://github.com/MoonshotAI/Kimi-K3/blob/main/k3_tech_report.pdf)) | `Models/Moonshot/Kimi-K3-Open-Frontier-Intelligence.md` | Q·K·V projection의 momentum을 head 차원으로 나눠 head별 NS(식·ablation은 원문에 없음), K2의 weight clipping 유지, WSD 대신 cosine. 표 22 그림 공유 |
| Gram Newton-Schulz (2026, [블로그](https://dao-lab.ai/blog/2026/gram-newton-schulz/)) | `Training/Methods/Optimization/Optimizer-Algorithms/Gram-Newton-Schulz.md` | 직사각 NS를 작은 Gram 행렬 $XX^\top$ 위 반복으로 바꿔 연산량 42% 절감 |
| Dion3 (2026.08, [2608.11612](https://arxiv.org/abs/2608.11612)) | `Training/Methods/Optimization/Optimizer-Algorithms/Dion3-Full-stack-orthogonal-updates.md` | Gram NS + 대칭 GEMM 커널 + 행 부분 직교화 + megabatch 통신 |
| SOAP, Muon, and Beyond / KL-SOAP (2026.07, [2607.20548](https://arxiv.org/abs/2607.20548)) | `Training/Methods/Optimization/Optimizer-Algorithms/SOAP-Muon-and-Beyond-Pushing-LLM-Pretraining-Scales.md` | NVIDIA의 SOAP·Muon 대규모 비교, stale preconditioner 제거 |
| Adam Improves Muon (2026.02, [2602.17080](https://arxiv.org/abs/2602.17080)) | `Training/Methods/Optimization/Optimizer-Algorithms/Adam-Improves-Muon-Adaptive-Moment-Estimation-with-Orthogonalized-Momentum.md` | 직교화 momentum에 Adam식 2차 moment 결합 |
| Hyperball (Fantastic Pretraining Optimizers 2.1) | `Training/Methods/Optimization/Optimizer-Algorithms/Fantastic-Pretraining-Optimizers-and-Where-to-Find-Them-2.1-Hyperball-Optimization.md` | weight decay 대신 weight·update 노름을 상수로 고정하는 래퍼. 초구면 위 궤적 그림 후보 |
| ECO (2026.01, [2601.22101](https://arxiv.org/abs/2601.22101)) | `Training/Methods/Optimization/Optimizer-Algorithms/ECO-Quantized-Training-without-Full-Precision-Master-Weights.md` | FP32 master weight 제거. 12번 저정밀도 계보와의 경계 |
| Symmetry-Compatible Principle for Optimizer Design (2026, [2605.18106](https://arxiv.org/abs/2605.18106)) | `Training/Methods/Optimization/Optimizer-Algorithms/Symmetry-Compatible-Principle-for-Optimizer-Design-Embeddings-LM-Heads-SwiGLU-MLPs-and-MoE-Routers.md` | embedding·head·router에 어떤 optimizer를 배정할지의 원리. DeepSeek-V4·Qwen3.8-Next의 AdamW 예외 배정을 설명하는 슬라이드 후보 |
| Muon Makes the First MoE Layer Harder to Balance (2026, [2610.37914](https://arxiv.org/abs/2610.37914)) | `Training/Methods/Optimization/Adaptive-Method-Behavior/Muon-Makes-the-First-Mixture-of-Experts-Layer-Harder-to-Balance.md` | Muon과 MoE router 상호작용 |
| When Does Muon Help Agentic RL (2026, [2607.16169](https://arxiv.org/abs/2607.16169)) | `Analysis/Learning-Dynamics-and-Emergence/When-Does-Muon-Help-Agentic-Reinforcement-Learning.md` | RL 단계의 Muon |
| How to Set the Learning Rate / Batch Size for Large-Scale Pre-training (2026, [2601.05049](https://arxiv.org/abs/2601.05049), [2601.05034](https://arxiv.org/abs/2601.05034)) | `Training/Methods/Optimization/Optimization-Theory/` 아래 두 노트 | 학습률·batch 스케일링 갈래 |
| Weight Decay may matter more than muP for LR Transfer (2025, [2510.19093](https://arxiv.org/abs/2510.19093)) | `Training/Methods/Optimization/Optimization-Theory/Weight-Decay-may-matter-more-than-muP-for-Learning-Rate-Transfer-in-Practice.md` | μP 갈래의 반론 |

## 5. 확인하지 못한 점

- Adafactor의 T5·PaLM 채택, Distributed Shampoo와 Schedule-Free의 AlgoPerf 우승은 기억에 근거한 내용이며 이번 조사에서 원문으로 확인하지 않았습니다.
- DeepSeek-V4의 2단계 NS 계수가 Polar Express를 인용한 것인지 확인하지 못했습니다. 계수 값은 vault 노트에서 옮겼습니다.
- Kimi K3 Per-Head Muon은 2026-12-22 원문으로 Q·K·V momentum의 head별 NS임을 확인했습니다(식은 원문에 없음). 별도 arXiv ID가 있는지도 확인하지 못했습니다.
- Qwen 계열의 optimizer는 Qwen3.8-Next 설계 논문의 검색 발췌로만 확인했습니다. Qwen3.5/3.6 공식 보고서에서 optimizer를 밝힌 문장은 찾지 못했습니다.
- Llama 3·Nemotron 3의 optimizer(AdamW로 알려짐)는 이번 조사에서 원문을 확인하지 않아 채택 근거 열에 넣지 않았습니다.
- Fantastic Pretraining Optimizers(표 28)의 속도 향상 수치는 2026-12-22 원문으로 확인해 표에 반영했습니다.
- 2026년 하반기에 Muon을 대체하는 단일 optimizer가 프런티어 모델에 채택된 사례는 찾지 못했습니다. 검색으로 찾은 후속(MeqMuon, Muon², Newton-Muon 등)은 모두 저자 실험 수준입니다.

## 6. 사용자 결정(2026-12-21)

- Kimi K2 QK-Clip/MuonClip(arXiv:2507.20534)을 위치 인코딩 계보(05)에서 이 계보로 옮긴다. MLA 흡수 모드에서 head별 max logit이 τ를 넘으면 W_q, W_k를 √γ씩 줄이는 기법으로, Muon 대규모 학습 안정화와 함께 다룬다.
