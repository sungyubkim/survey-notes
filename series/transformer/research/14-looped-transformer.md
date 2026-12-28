# 14. Looped Transformer 계보 조사 (2026-12-18 기준)

이 문서는 계보 하나당 deck 하나로 만드는 학습용 HTML 슬라이드의 사전 조사입니다. deck에 꼭 넣을 논문을 고르고, 논문마다 contribution이 드러나는 그림을 정합니다. 범위는 같은 블록을 깊이 방향으로 반복하는 구조와 반복 횟수를 정하는 방식입니다. 조사 출처는 vault의 `Architectures/Looped-Transformers`, `Architectures/Parameter-Sharing`, `Architectures/Layer-Routing`, `Models/` 아래 looped 모델 노트, 그리고 웹 검색입니다. 표현력·알고리즘 학습 이론(Giannou 등), HRM·TRM 같은 소형 재귀 추론 모델, Coconut 같은 시퀀스 방향 latent reasoning은 범위에서 뺐습니다.

## 1. 계보 요약

Transformer는 층마다 다른 가중치를 두므로 깊이를 늘리면 파라미터도 함께 늘고, 모든 토큰이 같은 깊이를 지납니다. looped transformer는 블록 하나(또는 묶음)를 여러 번 반복해 파라미터와 깊이를 떼어 내고, 반복 횟수를 입력이나 토큰마다 바꿔 연산량을 문제 난이도에 맞춥니다. 갈래는 세 축으로 나뉩니다. 공유 축은 "얼마나 공유하나"(UT의 전층 공유에서 ALBERT·Subformer·Takase의 부분 공유, Relaxed Recursive의 LoRA 완화, MoEUT의 MoE 결합)이고, halting 축은 "몇 번 돌리나"(ACT → PonderNet → Ouro의 exit gate, MoR의 token별 router, AdaPonderLM)입니다. 세 번째 축은 "어디에 쓰나"로, 2025년 Huginn이 prelude–core–coda 구조로 test-time compute 확장을 열었고, Ouro·Nanbeige4.2·LoopCoder·GLM-5.4가 이를 사전학습과 플래그십 모델로 끌어올렸습니다. 2026년에는 KV cache가 반복 횟수만큼 커지는 비용(PLT의 KV 공유, GLM-5.4의 window KV), 학습 안정성(Parcae), 사전학습 모델 개조(Retrofitted recurrence, ETD, GLM-5.4)가 주된 문제로 옮겨 갔습니다.

## 2. 계보도

```
Transformer (Vaswani 2017) ── 층마다 고유 가중치, 고정 깊이
│
├─ [전사] ACT (Graves 2016) ── RNN 스텝마다 halting 확률을 누적해 반복 횟수를 학습
│
└─ Universal Transformer (Dehghani 2018) ── 전층 가중치 공유 + 깊이 방향 반복 + 위치별 ACT
    │
    ├─ [공유 축: 얼마나 공유하나]
    │   ├─ ALBERT (2019) ── BERT 사전학습에서 cross-layer sharing으로 파라미터 축소
    │   ├─ Subformer (2021) / Takase & Kiyono (2021) ── 일부 층만 공유, 공유 순서(sequence·cycle) 비교
    │   ├─ Sparse Universal Transformer (2023) → MoEUT (2024) ── 공유 블록 안에 MoE를 넣어 용량 회복
    │   └─ Relaxed Recursive Transformers (2024) ── 사전학습 모델을 공유 블록으로 변환 + 반복별 LoRA
    │         └─ Mixture-of-Recursions (2025) ── token별 router로 재귀 깊이 배정, 재귀별 KV cache
    │               (routing 방식은 Mixture-of-Depths(2024)의 expert-choice에서 빌림)
    │
    ├─ [halting 축: 몇 번 돌리나]
    │   ├─ PonderNet (2021) ── halting을 확률 모델로 바꾸고 KL 정규화로 ACT의 불안정 해소
    │   ├─ Ouro exit gate (2025) ── entropy 정규화 + 2단계 gate 학습, Q-exit
    │   ├─ Think-at-Hard (2025) ── 틀릴 만한 token만 재순회
    │   └─ AdaPonderLM (2026) ── 반복별 MLP gate + 단조 halting mask
    │
    └─ [test-time compute 축: prelude–core–coda]
        ├─ Huginn-0125 (Geiping 2025) ── core 블록만 임의 횟수 반복, 3.5B 체크포인트 공개
        │   ├─ Retrofitted Recurrence (2025) / ETD (2025) ── 사전학습 모델의 층을 골라 core로 개조
        │   ├─ Hyperloop (2026) ── loop 경계에만 hyper-connection
        │   ├─ Parcae (2026) ── 상태 전이 스펙트럼 반경 < 1로 학습 안정화
        │   └─ LoopFormer (2026) ── 시간·보폭 조건화로 탄력적 깊이
        │
        └─ Ouro / LoopLM (ByteDance 2025) ── 7.7T token looped 사전학습, 1.4B·2.6B 공개
            ├─ Parallel Loop Transformer (ByteDance 2025) ── loop 간 병렬화 + 공유 KV·gated SWA
            │     └─ LoopCoder (2026) / LoopCoder-v2 (2026) ── PLT를 코드 모델에 적용
            ├─ Nanbeige4.2-3B (2026) ── 22층 스택 2회, 28T token from-scratch, 가중치 공개
            ├─ Loopie (2026) / SMELT (2026) / HySparse2 loop (2026) ── looped MoE를 같은 예산에서 비교
            └─ GLM-5.4 (Z.ai 2026) ── 750B급 GLM-5 중간 28층 2회, damp gate, 2회차 window KV
```

범위 밖 참고: Deep Equilibrium Models(2019)는 weight-tied 층을 무한 반복한 고정점을 root-finding으로 구합니다. Mixture-of-Depths(2024)와 CALM(2022)은 층을 건너뛰거나 일찍 끝내지만 반복하지 않으므로, MoR의 routing 출처로만 한 줄 언급합니다. Saunshi 등의 Reasoning with Latent Thoughts(2025)는 이론 비중이 커서 뺐습니다.

## 3. 논문 표

필수는 deck 본편, 선택은 시간이 남을 때 넣을 후보입니다. vault 경로는 vault 루트 기준입니다.

| 순서 | 논문(연도, ID) | contribution(앞 방법 대비 무엇을 바꿨나) | 시각화 아이디어 | 채택 근거 | vault 노트 | 필수/선택 |
| --- | --- | --- | --- | --- | --- | --- |
| 0 | Attention Is All You Need (2017, 1706.03762) | 출발점입니다. N개 층이 각자 가중치를 갖고 모든 token이 N층을 똑같이 지납니다. | 고유 색 블록 6개를 세로로 쌓은 스택. 이후 모든 슬라이드의 비교 기준 그림으로 재사용합니다. | 계보의 원점 | 없음(이 계보 폴더 기준) | 필수 |
| 1 | Adaptive Computation Time (Graves 2016, 1603.08983) | RNN 스텝마다 halting 확률을 내고 누적합이 1−ε를 넘으면 멈춰, 입력마다 반복 횟수를 학습합니다. ponder cost로 반복을 억제합니다. | 스텝별 halting 확률 막대가 쌓여 1−ε 선을 넘는 순간 멈추는 누적 막대그래프. 나머지(remainder) 가중치를 따로 칠합니다. | (1) 적응적 halting의 원조. UT·PonderNet·Ouro가 모두 이 구조를 출발점으로 인용 | 없음 | 필수 |
| 2 | Universal Transformer (2018, 1807.03819) | 층 스택을 가중치를 공유한 블록 하나로 바꾸고 깊이 방향으로 반복하며, 위치(token)마다 ACT로 반복 횟수를 다르게 둡니다. 반복 단계를 timestep embedding으로 알려 줍니다. WMT14 En-De는 같은 파라미터 수에서 28.9 대 Transformer 28.0 BLEU입니다. | 왼쪽에 고유 블록 6개, 오른쪽에 같은 색 블록 하나와 되돌이 화살표. 아래에 token별로 멈춘 깊이가 다른 격자(가로 token, 세로 반복). | (1) looped transformer와 token별 적응 깊이의 원조. GLM-5.4 발표도 UT를 기원으로 지목 | `Architectures/Looped-Transformers/Universal-Transformers.md` | 필수 |
| 3 | ALBERT (2019, 1909.11942) | BERT의 모든 층이 같은 가중치를 쓰게 하고 embedding을 분해해, 대규모 사전학습에서 cross-layer sharing을 표준 기법으로 만들었습니다. 반복 횟수는 고정입니다. | BERT-large와 ALBERT-large의 파라미터 수 막대(334M vs 18M)와 층별 가중치 색 비교. BERT-xlarge 퇴화 수치(1270M, RACE 54.3%)는 v1에만 있고 최종판에서 빠졌습니다. halting이 없다는 점을 UT 그림과 나란히 표시합니다. | (2) 공개 체크포인트와 HF transformers 기본 모델로 널리 채택 | `Architectures/Looped-Transformers/ALBERT-A-Lite-BERT-for-Self-supervised-Learning-of-Language-Representations.md` | 필수 |
| 4 | Lessons on Parameter Sharing across Layers in Transformers (Takase & Kiyono 2021, 2104.06022) / Subformer (2021, 2101.00234) | 전층 공유 대신 M개 고유 블록을 N층에 배치하는 패턴(sequence: AABB, cycle: ABAB, cycle-rev)을 비교하고, 부분 공유가 전층 공유보다 낫다는 점을 보였습니다. | 같은 6층 스택에 색 두세 개를 sequence·cycle·cycle-rev 순서로 칠한 세 줄 비교. Relaxed Recursive·MoR의 "Cycle/Middle-Cycle" 슬라이드에서 다시 씁니다. | (3) 이후 Relaxed Recursive·MoR이 공유 패턴 이름(cycle, sequence)과 비교 축을 그대로 사용 | 없음 | 선택 |
| 5 | PonderNet (2021, 2107.05407) | ACT의 halting을 기하분포 사전을 둔 확률 모델로 바꾸고, 기대 손실 + KL 정규화로 학습해 ACT의 불안정과 편향된 기울기를 없앴습니다. 원문에 한계 서술이 없고 parity 정확도는 그림에만 있습니다. bAbI 10k joint 오류 UT 0.29 대 0.15입니다. | 스텝별 halting 확률 λ_n과 "n에서 멈출 확률" p_n = λ_n∏(1−λ_j) 분포를 기하분포 사전과 겹쳐 그린 막대그래프. ACT의 누적 막대와 좌우 비교. | (3) Ouro의 exit gate 학습(entropy 정규화, 기대 손실)과 AdaPonderLM이 이 정식화를 따름 | 없음 | 필수 |
| 6 | Sparse Universal Transformer (2023, 2310.07096) → MoEUT (2024, 2405.16039) | 공유 블록 하나는 용량이 부족하다는 문제를 공유 블록 안의 attention·FFN을 MoE로 바꿔 풀고, MoEUT는 층 그룹 공유와 정규화 배치를 더해 LM에서 dense와 대등한 결과를 냈습니다. | 공유 블록 내부를 expert 여러 개로 펼친 그림. 반복 r마다 router가 다른 expert를 켜는 모습을 같은 블록 위 색 변화로 보입니다. "파라미터는 그대로, 반복마다 다른 경로" 막대. | (3) Loopie·SMELT·LoopTitan·HySparse2 loop 같은 2026년 looped MoE 비교의 앞선 사례. 다만 직접 기반으로 인용하는지는 미확인 | 없음 | 선택 |
| 7 | Relaxed Recursive Transformers (2024, 2410.20672) | 처음부터 학습하지 않고 사전학습된 Transformer를 공유 블록 반복으로 변환(평균·Stepwise 초기화)하고, 반복마다 truncated SVD로 초기화한 LoRA를 붙여 공유 제약을 완화합니다. continuous depth-wise batching을 제안합니다. uptraining은 LoRA만이 아니라 전체 파라미터를 학습하고(SlimPajama 15B·60B token + KD), 처리량 2.66배는 oracle-exit 시뮬레이션입니다. | 원본 18층 스택 → 6층 블록 3회 반복으로 접는 애니메이션. 반복마다 다른 색 LoRA 조각이 붙는 그림. depth-wise batching은 서로 다른 반복 단계의 token이 한 배치로 묶이는 시간축 도식. | (3) MoR이 이 논문의 recursive 변환·공유 패턴을 직접 기반으로 삼음(같은 저자 그룹) | `Architectures/Parameter-Sharing/Relaxed-Recursive-Transformers-Effective-Parameter-Sharing-with-Layer-wise-LoRA.md` | 필수 |
| 8 | Huginn-0125: Scaling up Test-Time Compute with Latent Reasoning (Geiping 2025, 2502.05171) | 모델을 prelude–recurrent core–coda로 나누고 core만 임의 횟수 r번 반복합니다. 매 반복에 입력 embedding을 다시 주입하고, 학습 때 r을 무작위로 뽑아(truncated backprop) 추론 때 r을 늘리면 성능이 오릅니다. 3.5B를 800B token으로 학습했습니다. r̄ = 32, truncated backprop k = 8입니다. 비교 baseline은 같은 파라미터·180B token이고 FLOPs는 맞추지 않았습니다. | P–R–C 세 블록 도식과 R 옆 "×r" 되돌이 화살표, e가 매 반복 R로 다시 들어가는 화살표. r(1~32) 대 GSM8K 정확도 곡선. 추론 때 KL < 임계로 token별 조기 종료하는 깊이 히트맵. | (1) prelude–core–coda와 test-time 깊이 확장 갈래의 원조. (2) huginn-0125 체크포인트 공개, 이후 해석 연구(Jacobian Lens 등)의 실험 대상 | `Architectures/Looped-Transformers/Scaling-up-Test-Time-Compute-with-Latent-Reasoning-A-Recurrent-Depth-Approach.md` | 필수 |
| 9 | Mixture-of-Recursions (2025, 2507.10524) | 공유 블록 반복에 경량 router를 넣어 token마다 재귀 횟수를 다르게 배정합니다(expert-choice·token-choice). 재귀 단계별로 활성 token의 KV만 저장하거나 첫 재귀 KV를 공유해 KV 메모리와 FLOPs를 함께 줄입니다. 모델은 처음부터 학습하고(사전학습 모델 uptraining은 과제), 실험은 1.7B까지입니다. Table 3에서 고정 깊이 Recursive N_r = 2(42.6)도 Vanilla(42.3)보다 높습니다. | token(가로) × 재귀 단계(세로) 격자에서 router가 단계마다 token을 걸러 내는 깔때기 그림. 아래에 KV cache 두 전략(recursion-wise caching vs recursive sharing)의 메모리 블록 크기 비교. | (1) token별 재귀 깊이 routing을 사전학습 LM에서 정립. NeurIPS 2025, 공식 코드 공개. 2026 routing 논문들이 비교 기준으로 인용 | `Architectures/Looped-Transformers/Mixture-of-Recursions-Learning-Dynamic-Recursive-Depths-for-Adaptive-Token-Level-Computation.md` | 필수 |
| 10 | Encode, Think, Decode (Meta FAIR 2025, 2510.07358) / Retrofitted Recurrence (2025, 2511.07384) | 사전학습된 고정 깊이 모델에서 추론에 중요한 층 구간을 골라 core로 삼고, mid-training으로 그 구간만 반복하도록 개조합니다. 처음부터 학습하지 않고 looped 모델을 얻는 갈래입니다. | 기존 모델 층 스택에서 일부 층을 하이라이트해 잘라 내 되돌이 고리로 감는 그림. "어느 층을 반복하나"를 층별 중요도 막대로 보입니다. | (3) GLM-5.4·PAR·Learning from Recurrence(2026)가 같은 "사전학습 모델 개조" 방식을 씀. ETD는 ICLR 2026 채택 | ETD: 없음 / Retrofitted: `Architectures/Looped-Transformers/Teaching-Pretrained-Language-Models-to-Think-Deeper-with-Retrofitted-Recurrence.md` | 선택(둘 중 하나는 본편 권장) |
| 11 | Ouro: Scaling Latent Reasoning via Looped Language Models (ByteDance 2025, 2510.25741) | 같은 블록 묶음을 최대 4회 반복하는 LoopLM을 7.7T token으로 사전학습합니다. 반복 단계마다 exit gate를 두고 entropy 정규화(균등 사전) 기대 손실로 1단계 학습 후, gate만 따로 2단계 학습해 Q-exit(누적 CDF ≥ q)로 멈춥니다. decode 때 마지막 단계 KV만 공유해 KV를 4배에서 1배로 줄입니다. 1.4B·2.6B 규모에서 같은 파라미터 non-loop baseline은 따로 학습하지 않았고(통제 비교는 1M~40M 합성 실험), Q-exit은 PALBERT에서 가져왔으며 RL은 이득이 없었다고 밝힙니다. | 4단계 반복 도식에 단계별 exit gate 막대와 누적 CDF가 q를 넘는 지점 표시. KV cache 전략 표(4배 전체 / 첫 단계 / 마지막 단계 / 평균)를 메모리 블록 크기로 시각화. 1.4B·2.6B가 2~3배 dense와 맞먹는 막대 비교. | (2) Ouro-1.4B·2.6B(+Thinking) 가중치가 HF에 Apache-2.0으로 공개. LoopSpec·RLTT·Jacobian Lens 등 2026 연구가 실험 대상으로 사용 | `Models/Others/Ouro-LoopLM.md` | 필수 |
| 12 | Parallel Loop Transformer (ByteDance Seed 2025, 2510.24824) | 반복 횟수만큼 늘어나는 decode 지연을 cross-loop parallelism으로 없앱니다. token t의 2회차 반복과 token t+1의 1회차 반복을 한 forward에서 함께 계산하고, 반복 간 KV를 공유하고 gated sliding-window attention(w = 64)으로 보완해 메모리 증가를 막습니다. 총 FLOPs는 줄지 않습니다. KV 공유만 하면 평균 3.4점을 잃습니다. Ouro는 인용하지 않습니다(이틀 차이 공개). | 시간(가로) × loop(세로) 격자에서 vanilla loop는 계단식 직렬, PLT는 대각선으로 겹친 파이프라인. KV는 1회차 전체 + 2회차 window만 남는 메모리 그림. | (3) LoopCoder-v2가 PLT 구조로 7B 코더를 학습. GLM-5.4의 "2회차는 window KV만" 설계와 같은 방향(직접 인용 여부 미확인) | 없음 | 필수 |
| 13 | Nanbeige4.2-3B (2026, 2607.22083) | 층 스택 전체를 두 번 통과시키는 looped 구조로 28T token을 처음부터 학습한 3B 에이전트 모델입니다. 반복 횟수는 고정 2회입니다. "22층"은 원문에서 확인하지 못했습니다. 2회차도 자기 KV를 저장하고(KV 공유는 이득이 작아 쓰지 않음), from-scratch가 Ouro식 upcycling보다 "significantly better"라고 씁니다. | "층 × 2" 도식과 파라미터·연산·KV 세 막대(파라미터 1배, 연산 2배, KV 2배). | (2) Nanbeige/Nanbeige4.2-3B 가중치가 HF에 Apache-2.0으로 공개, 커뮤니티 양자화 다수 | `Models/Others/Nanbeige4.2-3B-Unlocking-Agentic-Capabilities-in-a-Compact-Model.md` | 선택 |
| 14 | Parcae: Scaling Laws for Stable Looped LMs (2026, 2604.12946) | looped 학습의 발산을 잔차 스트림 위 선형 동역학계로 보고, 상태 전이 행렬의 스펙트럼 반경을 구조적으로 1 아래로 묶어 반복을 늘려도 안정하게 만듭니다. | 반복 r에 따른 hidden norm 궤적: 기존 looped은 폭주, Parcae는 수렴. 복소평면 단위원 안에 고유값이 머무는 그림. | (3) 2026 looped 학습 레시피 논문들이 안정화 기준으로 인용. 인용 범위는 미확인 | `Architectures/Looped-Transformers/Parcae-Scaling-Laws-For-Stable-Looped-Language-Models.md` | 선택 |
| 15 | GLM-5.4 (Z.ai 2026, blog https://z.ai/blog/glm-5.4) | 사전학습된 750B급 GLM-5 base의 중간 28층을 같은 가중치로 두 번 돌리도록 continued training으로 개조한 첫 looped 플래그십입니다. token별 gate로 반복 간 activation norm 폭주를 막고, 2회차는 1회차의 sparse attention index·KV를 재사용하며 sliding window KV만 새로 저장합니다. 블로그(2026-11-23) 본문 용어는 "independent per-token gates"(Gated Progressive Updates)이고 "Damp Gate" 이름·식·"128-tok window"는 구조도 그림에만 있습니다. 총 파라미터는 "750B scale"로만 적고, 이름으로 인용한 선행 연구는 UT뿐입니다. 30B 통제 비교(같은 파라미터, compute 약 10% 추가)에서 AIME25 19.17 → 30.42입니다. | GLM-5 78층 스택의 가운데 28층 구간이 고리로 감기는 그림. KV cache 블록: 1회차 전체 문맥 + 2회차 128 window. 1M 문맥에서 GLM-5.3 대비 KV 증가분 막대. | (2) 상용 플래그십 채택(Coding Plan·ZCode·Z.ai Chat). 공개 가중치는 예고만 있고 날짜 미정 | `Models/ZAI/GLM-5.4-Toward-Generalized-Coding-with-Our-First-Loop-Transformer.md` | 필수 |
| 16 | Think-at-Hard (2025, 2511.08577) | 모든 token을 균일하게 재순회하면 맞은 예측이 틀리게 바뀌는 latent overthinking을 규명하고, 첫 pass에서 틀릴 만한 token만 골라 재순회합니다. | token 열에서 일부만 2회차로 올라가는 계단 그림과 "균일 반복 시 정답→오답으로 뒤집힌 token 비율" 막대. | (3) 후속 TaH2(2609.35748)가 이어 받음. 채택 범위는 미확인 | `Architectures/Looped-Transformers/Think-at-Hard-Dynamic-Looped-Transformers-for-Improved-Reasoning.md` | 선택 |
| 17 | LoopFormer (2026, 2602.11451) | 각 반복을 정규화 시간 t와 보폭 Δt로 조건화해, 학습 후 재학습 없이 사용자가 정한 반복 예산 M ≤ L에서 동작하는 탄력적 깊이를 얻습니다. | 같은 궤적을 큰 보폭 2번 / 작은 보폭 4번으로 근사하는 ODE식 그림. 예산 M 대 성능 곡선. | 미확인(채택 근거를 찾지 못함) | `Architectures/Looped-Transformers/LoopFormer-Elastic-Depth-Looped-Transformers-for-Latent-Reasoning-via-Shortcut-Modulation.md` | 선택 |
| 18 | Hyperloop Transformers (2026, 2604.21254) | begin–middle–end 구조에서 middle만 반복하되 hyper-connection을 층마다가 아니라 loop 경계에만 대각 행렬로 넣어, 추가 비용 없이 반복 간 잔차 혼합을 학습합니다. | 다중 잔차 스트림 n개가 loop 경계에서만 섞이는 그림. 층 단위 HC와 loop 단위 HC의 추가 파라미터 막대 비교. | 미확인 | `Architectures/Hyper-Connections/Hyperloop-Transformers.md` | 선택 |
| 19 | Looped MoE 비교군: Loopie (2026, 2607.16051), SMELT (2026, 2609.01343), Scaling Looped LMs/HySparse2 (2026, 2612.13385), LoopTitan (2026, 2611.34821) | MoE 스택(또는 중간 층)을 두 번 돌리는 looped MoE를 FLOPs·파라미터·KV 예산을 맞춘 vanilla와 비교해, 반복이 이득인 조건과 parameter revisit의 몫을 분리합니다. HySparse2는 700B 규모 통제 실험입니다. | 세 예산(FLOPs·파라미터·KV)을 축으로 한 레이더 차트에 looped과 baseline을 겹침. 스케일별 loss 곡선 두 개. | (3) 2026 looped MoE 레시피의 비교 기준. 어느 하나가 표준이 됐는지는 미확인 | `Architectures/Looped-Transformers/Loop-the-Loopies!.md`, `Analysis/Scaling-Laws/SMELT-Scaling-Laws-for-Compute-Matched-MoE-Looped-Transformers.md`, `Architectures/Looped-Transformers/Scaling-Looped-Language-Models-Regularization-and-Efficiency-in-Depth.md`, `Architectures/Looped-Transformers/LoopTitan-What-Does-Parameter-Revisit-Buy-a-Mixture-of-Experts.md` | 선택(한 장으로 묶음) |
| 20 | Looped KV·서빙 비용 군: TALA (2026, 2611.39694), LoopVQ (2026, 2611.05304), LoopSpec (2026, 2609.17184), MixLoop (2026, 2612.15467), LoopServe (2026, 2612.20507) | 반복 횟수만큼 커지는 KV cache와 decode 지연을 줄입니다. 토큰별 공유 latent(TALA), 반복 간 KV 상관을 쓴 1비트 미만 양자화(LoopVQ), 중간 반복 readout을 draft로 쓰는 self-speculative(LoopSpec), 요청별 깊이 혼합 서빙(MixLoop), loop step 단위 스케줄링(LoopServe)입니다. | "KV = 층 × 반복 × 문맥" 블록을 기준으로 각 방법이 어느 축을 깎는지 색칠한 한 장 요약. | (3) Ouro 체크포인트 위에서 평가한 사례가 많음. 개별 채택 근거는 미확인 | `Architectures/Looped-Transformers/` 아래 각 노트(Breaking-the-KV-Cache..., LoopVQ..., LoopSpec..., MixLoop..., LoopServe...) | 선택(한 장으로 묶음) |

필수 순서로 deck을 짜면 "Transformer → ACT → UT → ALBERT → PonderNet → Relaxed Recursive → Huginn → MoR → Ouro → PLT → GLM-5.4"입니다. 공유 축(0→3→7→9), halting 축(1→2→5→11), test-time 축(8→11→12→15)이 MoR·Ouro에서 만나는 구성입니다.

## 4. 2025~2026 추가 후보 (vault에 노트가 없는 논문)

| 논문(연도, ID) | 한 줄 요약 | 권장 |
| --- | --- | --- |
| Parallel Loop Transformer (ByteDance Seed 2025, 2510.24824) | loop 간 병렬 계산 + 공유 KV·gated SWA로 반복의 decode 지연을 없앱니다. | 필수(위 표 12) |
| Encode, Think, Decode (Meta FAIR·UCL 2025, 2510.07358) | OLMo-2 1B의 추론 관련 층만 mid-training에서 반복하도록 개조합니다. ICLR 2026. | 선택(위 표 10) |
| AdaPonderLM (2026, 2603.01914) | 반복별 MLP gate와 단조 halting mask로 token별 종료를 학습하고, iso-FLOPs에서 고정 가지치기보다 낫다고 보고합니다(검색 요약 기준). | 선택. halting 축의 2026 대표 후보 |
| LoopCoder (ACL Findings 2026) / LoopCoder-v2 (2026, 2606.18023) | dense 체크포인트를 접어 recurrent block을 초기화한 코드 모델, 그리고 PLT 구조 7B 코더(18T token)에서 2회 반복이 SWE-bench Verified를 43.0%→64.4%로 올리고 3회 이상은 오히려 떨어진다는 보고입니다(3회 27.6%, 원인으로 CLP의 "positional mismatch at each loop boundary", 원문 확인). | 선택. PLT 채택 근거 |
| Improving Test-Time Scaling with Adaptive Looped Transformers / TaH2 (2026, 2609.35748) | decoding FLOPs 두 배당 정확도 상승 기울기를 비looped 대비 53% 올렸다고 보고합니다(mirror 초록 기준). | 선택 |
| Learning from Recurrence (2026, 2611.33468) | OLMo-2-1B에 공유 recurrent block을 붙여 mid-training하고, 깊은 반복의 예측을 얕은 반복이 배우게 합니다. input injection 여부에 효과가 좌우됩니다. | 선택 |
| Loop Before You Leap (2026, 2611.06206) | 데이터가 제한된 사전학습에서 recurrent depth가 무엇을 사고 무엇을 못 사는지 분석합니다. | 범위 경계(분석). 참고만 |
| When Does Adaptive Halting Win? (2026, 2611.02333) | looped LM에서 halting 선택 규칙에 따라 적응적 halting의 이득이 달라진다고 주장합니다(제목 기준, 본문 미확인). | 참고만 |
| Looped Transformers: Architecture, Training, and Inference (서베이, 2026-11, 2611.35712) | 구조·학습·추론 세 축으로 looped transformer를 정리하고, 반복 연산 감소가 실제 효율로 이어지지 않는 경우를 지적합니다. | deck 준비용 참고 문헌 |

vault에 노트는 있지만 출발 줄기에 없던 2025~2026 논문은 위 3절 표의 13~20번(Nanbeige4.2, Parcae, GLM-5.4, TaH, LoopFormer, Hyperloop, looped MoE 군, KV·서빙 군)입니다. 이 밖에 vault의 `Looped-Transformers` 폴더에는 해석(Mechanistic Analysis, Jacobian Lens), 스케일링 법칙(Iso-Depth, Model Growth), 디코딩(LoopCD, LoopFill, LoopMax, Late Entry), 잔차 구조(Loopback, LoopRes, MoLT, MoTA), RL(RLTT) 노트가 있습니다. 모두 2026년 Ouro·Huginn 위에서 파생된 개별 개선이고 아직 공통 기반으로 채택됐다는 근거를 찾지 못해 본편 후보에서 뺐습니다.

## 5. 확인하지 못한 점

- ACT(1603.08983)는 2026-12-23 원문으로 확인했습니다(v1 2016-03). Subformer(2101.00234), Takase & Kiyono(2104.06022), Sparse Universal Transformer(2310.07096)의 arXiv ID는 웹 검색 결과로 재확인하지 못했습니다. ID와 연도를 deck에 넣기 전에 arXiv에서 확인해야 합니다. PonderNet(2107.05407)과 MoEUT(2405.16039)는 검색으로 확인했습니다.
- Sparse Universal Transformer·MoEUT를 2026 looped MoE 논문들이 직접 기반으로 인용하는지 확인하지 않았습니다.
- PLT와 GLM-5.4의 "2회차는 window KV만" 설계 사이의 인용 관계는 미확인입니다.
- GLM-5.4의 공개 가중치는 예고만 있고 날짜·라이선스가 없습니다. 총 파라미터 750B도 Z.ai가 공식 확인했는지 보도 간 차이가 있습니다.
- Nanbeige4.2-3B가 두 번째 통과에서 KV를 새로 저장하는지(KV 2배 여부)는 노트와 검색에서 확인하지 못했습니다.
- AdaPonderLM, TaH2, When Does Adaptive Halting Win?는 검색 요약이나 mirror 초록만 봤고 본문을 읽지 않았습니다. 수치는 deck에 쓰기 전에 원문으로 확인해야 합니다.
- LoopCoder(ACL Findings 2026)의 arXiv ID는 찾지 못했고, LoopCoder-v2와 같은 저자 계열인지도 확인하지 못했습니다.
- 2026년 12월에 Ouro 후속 공개 모델이 나왔는지 검색했지만 찾지 못했습니다. 없는 것인지 검색이 놓친 것인지는 구분하지 못했습니다.
- 2026년 하반기 arXiv ID(2607~2612 대역)는 검색 결과의 형식이 평소와 달라 보이는 경우가 있어, 인용 전에 arXiv 페이지에서 직접 확인하는 것을 권합니다.
