# 10. Speculative Decoding 계보 조사 (2026-12-18 기준)

이 문서는 계보 하나당 deck 하나로 만드는 학습용 HTML 슬라이드의 사전 조사입니다. deck에 꼭 넣을 논문을 고르고, 논문마다 contribution이 드러나는 그림을 정합니다. 조사 출처는 vault의 `Inference/Speculative-Generation` 노트와 `A Minimalist's Roadmap.md`, 그리고 웹 검색입니다.

## 1. 계보 요약

autoregressive decode는 token 하나를 만들 때마다 target 가중치 전체를 HBM에서 읽으므로 memory-bound이고, 산술 유닛은 대부분 놉니다. speculative decoding은 값싼 초안(draft) 여러 token을 target의 forward 한 번으로 검증해, 가중치를 한 번 읽을 때 커밋하는 token 수(acceptance length τ)를 늘립니다. Leviathan·Chen 2023의 rejection sampling이 출력 분포를 target과 똑같이 지키므로, 이후 방법들은 모두 "초안을 얼마나 싸게, 얼마나 잘 맞게, 얼마나 많이 검증하느냐"만 바꿉니다. 갈래는 초안 출처로 나뉩니다. 별도 소형 모델, target 위의 head(Medusa·EAGLE·MTP), 검색이나 Jacobi 반복(draft-free), 블록 전체를 한 번에 쓰는 병렬 drafter(DFlash 계열)입니다. 검증 쪽에서는 chain에서 token tree로, 고정 tree에서 동적 tree로, 다시 요청별 검증 길이(DSpark)로 바뀌었고, serving에서는 배치가 커질수록 유휴 연산이 사라져 이득이 줄어드는 문제가 별도 갈래를 이룹니다.

## 2. 계보도

```
Blockwise Parallel Decoding (Stern 2018) ── k개 head가 미래 token 병렬 예측 + greedy 검증
│
├─ Speculative Decoding / Sampling (Leviathan 2022, Chen 2023) ── 무손실 rejection sampling, 소형 draft 모델
│   │
│   ├─ [검증 구조] SpecInfer (2023) ── token tree + tree attention 검증
│   │     ├─ Sequoia (2024) ── 하드웨어 비용 곡선으로 tree 모양 최적화 (선택)
│   │     └─ EAGLE-2 (2024) ── drafter 신뢰도로 tree를 동적 확장 ──┐
│   │                                                               │
│   ├─ [target 위 head] Medusa (2024) ── 위치별 독립 head + 고정 tree │
│   │     ├─ Hydra (2024) ── head를 순차 의존으로 (선택)             │
│   │     └─ EAGLE (2024) ── feature 수준 AR drafter(1층) ───────────┴─ EAGLE-3 (2025) ── 다층 feature 융합, training-time test
│   │                                                                     ├─ P-EAGLE (2026) ── EAGLE을 병렬 drafting으로
│   │                                                                     └─ SpecForge (2025~26) ── EAGLE-3 학습 프레임워크 (선택)
│   │
│   ├─ [backbone 내장] Multi-token Prediction (Gloeckle 2024) ── 사전학습 objective로서의 MTP
│   │     └─ DeepSeek-V3 MTP (2024) ── 순차 MTP 모듈, 추론 시 draft로 재사용
│   │           ├─ MiMo / Qwen3-Next·Qwen3.5 / GLM-4.5 / Gemma 4 MTP drafter ── 프런티어 모델 채택
│   │           └─ FastMTP (2025) ── MTP head 하나를 재귀 사용 (선택)
│   │
│   ├─ [draft-free] Prompt Lookup Decoding (2023), REST (2023) ── 검색형 초안
│   │     ├─ Lookahead Decoding (2024) ── Jacobi 반복 + n-gram pool
│   │     └─ SuffixDecoding (2024) ── suffix tree로 반복 패턴 초안
│   │
│   └─ [병렬 drafter] PARD (2025) ── 소형 AR draft를 mask token으로 병렬화
│         └─ DFlash (2026) ── block diffusion drafter + target KV injection
│               ├─ DFlash 2 (2026) ── 후보 경로 선택기 + 블록 내 2-tap 합성곱
│               ├─ DSpark (2026) ── 병렬 backbone + 순차 헤드 + 요청별 검증 길이 스케줄러
│               └─ [자기 자신을 drafter로] Uno(2026)·DStreamer(2026)·SoloSpec(2026) ── target에 diffusion adapter를 달아 KV 공유
│
└─ [serving] 배치 크기와 이득
      ├─ TurboSpec/SmartSpec (2024) ── goodput 기준으로 배치별 draft 길이 조절 (선택)
      ├─ MagicDec (2024) ── 긴 context에서는 큰 배치에서도 이득 (KV가 병목)
      └─ Speculative Speculative Decoding (2026) ── draft와 verify를 비동기로 겹침 (선택)
```

## 3. 논문 표

"필수"는 요청한 선정 기준 (1) 새 갈래의 원조, (2) 주류 프레임워크나 프런티어 모델의 채택, (3) 이후 방법의 공통 기반 중 하나 이상을 확인한 논문입니다. 채택 근거의 [N]은 하단 References 번호입니다.

| 순서 | 논문 (연도, ID) | contribution (앞 방법 대비 바뀐 점) | 시각화 아이디어 | 채택 근거 | vault 노트 | 필수/선택 |
|---|---|---|---|---|---|---|
| 0 | Decode 병목 (배경, 논문 아님) | 이후 모든 방법의 전제: decode step 시간은 가중치를 HBM에서 읽는 시간이 정하므로, 같은 forward에 token 여러 개를 넣어도 시간이 거의 늘지 않습니다. | roofline 위에 decode(batch 1)와 verify(γ+1 token)의 동작점을 찍어 둘 다 memory-bound 영역에 있음을 보입니다. 가로축 token 수, 세로축 forward 시간인 평평한 곡선을 함께 둡니다. | (미확인) | 없음 | 필수(도입부) |
| 1 | Blockwise Parallel Decoding for Deep Autoregressive Models (Stern 2018, arXiv:1811.03115) | 원조. 모델에 k개의 출력 head를 달아 미래 k token을 한 번에 제안하고, 다음 forward에서 맞는 prefix만 받아들이는 predict-verify-accept 루프를 처음 정립했습니다(greedy 한정). | 3단계(predict → verify → accept) 타임라인. 위 줄에 head k개가 낸 후보 블록, 아래 줄에 검증 forward가 낸 정답 token을 두고 첫 불일치 지점에서 자르는 그림. | 새 갈래 원조(기준 1) | 없음 | 필수 |
| 2 | Fast Inference from Transformers via Speculative Decoding (Leviathan 2022, arXiv:2211.17192) | 소형 draft 모델이 γ token을 쓰고 target이 한 번에 검증하며, rejection sampling(수락 확률 min(1, p/q), 거절 시 (p−q)+ 재샘플)으로 출력 분포를 target과 정확히 같게 유지합니다. 기대 가속식을 α·γ·c로 정리했습니다. | (a) draft/verify 타임라인: draft 모델의 짧은 막대 γ개 뒤에 target의 긴 막대 1개, 수락 token은 초록, 거절 지점은 빨강, bonus token은 파랑. (b) p와 q 분포를 겹친 막대그래프에서 min(p,q) 영역은 수락, (p−q)+ 영역은 재샘플로 칠한 그림. (c) α별 γ–가속 곡선. | vLLM `draft_model`, SGLang `STANDALONE`[2]. 이후 모든 무손실 방법의 공통 기반(기준 3) | `Inference/Speculative-Generation/Speculative-Decoding.md` | 필수 |
| 3 | Accelerating LLM Decoding with Speculative Sampling (Chen 2023, arXiv:2302.01318) | Leviathan과 독립적으로 같은 수정 rejection sampling을 제안하고 70B Chinchilla 분산 serving에서 2~2.5배를 보였습니다. 2번과 한 슬라이드로 묶습니다. | 2번 그림에 "독립 발견" 표시와 Chinchilla 실측 수치만 덧붙입니다. | 기준 3 | 없음 | 필수(2번과 병합) |
| 4 | SpecInfer (Miao 2023, arXiv:2305.09781) | 초안을 chain 하나가 아니라 token tree로 만들고, tree attention mask로 모든 가지를 forward 한 번에 검증합니다. 다중 가지에서도 무손실인 multi-step 검증을 제시했습니다. | (a) token tree 그림: 루트에서 갈라진 후보 가지, 수락된 경로 강조. (b) tree를 일렬로 편 시퀀스와 그 위의 tree attention mask 행렬(조상만 1). chain 대비 같은 forward에서 후보 수가 늘어나는 것을 나란히 비교. | tree 검증은 EAGLE·Medusa·SGLang EAGLE worker가 공통으로 씁니다(미확인). 기준 1·3 | 없음 | 필수 |
| 5 | Medusa (Cai 2024, arXiv:2401.10774) | 별도 draft 모델 대신 target 마지막 hidden 위에 위치별 독립 head k개를 붙여 미래 token을 병렬로 냅니다. head별 top-k의 곱으로 고정 tree를 만들고 typical acceptance로 완화 검증도 제공합니다. | drafter 구조도: frozen backbone 위 Medusa head 1~4가 각각 t+1..t+4를 예측. 오른쪽에 head별 top-k 후보를 곱해 만든 고정 tree와 위치별 정확도가 깊이에 따라 떨어지는 막대. | vLLM이 Medusa proposer를 지원했으나 현재 문서 목록에는 없음(미확인)[2]. 기준 1(target 위 head 갈래의 대중화) | `Inference/Speculative-Generation/MEDUSA.md` | 필수 |
| 6 | Prompt Lookup Decoding (Saxena 2023, https://github.com/apoorvumang/prompt-lookup-decoding) | 학습도 draft 모델도 없이 prompt 안의 n-gram 일치로 다음 조각을 복사해 초안으로 씁니다. 요약·재작성·코드 편집처럼 입력과 출력이 겹칠 때만 효과가 큽니다. | prompt 텍스트에서 마지막 n-gram과 같은 구간을 찾아 그 뒤 토막을 초안 자리로 화살표로 복사하는 그림. 태스크별(요약 대 자유 생성) 수락률 막대. | vLLM `ngram` 방법, SGLang `NGRAM`[2]. 기준 1(draft-free 갈래)·2 | 없음 | 필수 |
| 7 | Lookahead Decoding (Fu 2024, arXiv:2402.02057) | 외부 모델 없이 Jacobi 반복으로 여러 위치를 동시에 추측하고 그 궤적에서 n-gram pool을 모아 검증합니다(lookahead branch와 verification branch를 한 forward에). | 2D window 그림: 가로 위치, 세로 Jacobi 반복 단계. 대각선으로 n-gram이 수확되어 pool로 들어가고 verification branch가 그 중 하나를 검증. | vLLM·SGLang 주 경로 채택은 미확인 | 없음 | 선택 |
| 8 | EAGLE (Li 2024, arXiv:2401.15077) | token이 아니라 target 마지막 층 feature 수준에서 autoregressive하게 다음 feature를 예측하는 1층 drafter를 둡니다. 한 step 앞의 sampled token을 함께 넣어 feature의 불확실성을 줄였습니다. Medusa의 위치별 독립 예측보다 수락률이 높습니다. | drafter 구조도: (feature f_t, token x_{t+1}) → 1층 decoder → f_{t+1} → frozen LM head. Medusa head(병렬 독립)와 EAGLE(feature 순차)을 좌우로 대비. | vLLM `eagle`, SGLang `EAGLE`[2]. 이후 EAGLE-2·3, DSpark 비교 기준선(기준 3) | `Inference/Speculative-Generation/EAGLE.md` | 필수 |
| 9 | EAGLE-2 (Li 2024, arXiv:2406.16858) | 고정 tree 대신 drafter의 신뢰도(누적 확률)로 tree를 동적으로 확장·재정렬합니다. 같은 노드 예산에서 기대 수락 prefix가 길어집니다. | 고정 tree와 동적 tree를 같은 노드 수로 좌우 배치. 노드 색을 누적 확률로 칠하고 확장(expand) → 재정렬(rerank) 두 단계를 애니메이션 프레임으로. | SGLang EAGLE worker의 동적 tree 기본(미확인). 기준 3 | 없음(EAGLE.md 안에서 언급 여부 미확인) | 필수 |
| 10 | EAGLE-3 (Li 2025, arXiv:2503.01840) | 마지막 층 feature 예측을 버리고 low·mid·high 층 feature를 융합해 token을 직접 예측하며, 학습 중 drafter 자신의 출력을 다시 입력하는 training-time test로 학습/추론 불일치를 줄였습니다. 데이터를 늘릴수록 수락률이 계속 오르는 scaling을 보였습니다. | (a) 다층 feature 융합 구조도(target 세 층 → concat → FC → drafter). (b) training-time test: 학습 step마다 drafter가 자기 출력으로 전진하는 unroll 그림. (c) 학습 데이터 양 대비 가속 곡선(EAGLE-1은 평평, EAGLE-3은 상승). | vLLM `eagle3`, SGLang `EAGLE3`, SpecForge·SpecBundle이 Llama 4·Qwen3 EAGLE-3 drafter 배포[2][6]. 기준 2 | 없음 | 필수 |
| 11 | Better & Faster LLMs via Multi-token Prediction (Gloeckle 2024, arXiv:2404.19737) | 다음 token 하나가 아니라 공유 trunk 위 독립 head n개로 미래 n token을 예측하는 사전학습 objective를 제안하고, 그 head를 그대로 self-speculative draft로 써서 최대 3배 추론 가속을 보였습니다. | 공유 trunk 위 head 4개가 t+1..t+4를 병렬 예측하는 구조도. Medusa(사후 부착)와 MTP(사전학습부터 공동 학습)를 학습 시점 축에 놓고 대비. | DeepSeek-V3 MTP의 출발점(기준 1) | `Training/Methods/Pre-Training/Training-Objectives/Novel-Objectives/Better-&-Faster-Large-Language-Models-via-Multi-token-Prediction.md` | 필수 |
| 12 | DeepSeek-V3 Technical Report §2.2 MTP (DeepSeek-AI 2024, arXiv:2412.19437) | MTP 모듈을 병렬 독립 head가 아니라 순차 모듈(이전 깊이의 hidden + 다음 token embedding → transformer block)로 만들어 causal chain을 보존했습니다. 학습 신호 densify가 주목적이고, 추론에서는 MTP-1을 draft로 재사용해 2번째 token 수락률 85~90%를 보고했습니다. | 순차 MTP 모듈 구조도(main → MTP1 → MTP2, embedding·LM head 공유). 아래에 "학습 시 loss 추가 / 추론 시 draft" 두 용도를 한 그림에서 스위치로 표시. | vLLM `mtp`, SGLang NEXTN[2]. DeepSeek은 V4 preview까지 MTP-1을 production drafter로 사용[4]. MiMo(2505.07608)는 MTP 층을 복제·미세조정해 다중 token draft로 사용[3], Qwen3-Next·Qwen3.5는 vLLM recipe에 MTP 설정을 제공[5], Gemma 4는 4층 MTP drafter를 동반 학습(vault Gemma-4 노트). 기준 1·2 | `Models/DeepSeek/DeepSeek-V3.md`, 관련 분석 `Analysis/Learning-Dynamics-and-Emergence/On-Multi-Token-Prediction-for-Efficient-LLM-Inference.md` | 필수 |
| 13 | PARD (AMD 2025, arXiv:2504.18583) | 소형 AR draft 모델을 mask token 입력으로 미세조정해 γ개 초안을 forward 한 번에 내게 했습니다. target과 독립인 draft라 한 번 학습해 같은 계열 여러 target에 씁니다. | draft 비용 비교 타임라인: AR draft(γ번 forward) 대 병렬 draft(1번 forward). 입력 열 끝에 [MASK]×γ를 붙이는 그림. | vLLM 문서의 Parallel Draft Model(PARD) 항목[2]. 기준 2 | 없음 | 선택(병렬 drafting 슬라이드에서 DFlash 전 단계로 한 줄) |
| 14 | DFlash (Chen 2026, arXiv:2602.06036) | 5층 block diffusion drafter가 블록의 모든 위치(논문 16개)를 forward 한 번에 병렬로 채우고, target 여러 층 hidden을 drafter 모든 층의 KV로 주입(KV injection)해 수락률을 지켰습니다. draft 시간이 γ에 거의 무관해 긴 블록을 쓸 수 있습니다. | (a) AR drafter와 병렬 drafter의 wall-clock 대 γ 그래프(AR은 선형 증가, DFlash는 평평). (b) 구조도: target context feature(파랑)가 KV로 들어가고 anchor(주황)·mask(초록) 블록이 bidirectional attention으로 한 번에 채워짐. (c) 위치별 조건부 수락률 c_k와 τ=1+Σ∏c_i 누적곱 그림. | vLLM `dflash`, SGLang `DFLASH`, TensorRT-LLM 지원[2][1]. 기준 1·2 | `Inference/Speculative-Generation/DFlash-Block-Diffusion-for-Flash-Speculative-Decoding.md` | 필수 |
| 15 | DFlash 2: Keep Drafting Parallel (z-lab/inco 2026, https://inco.ai/blog/dflash2/ , 블로그) | DFlash의 병렬 구조를 유지한 채 위치별 top-16 후보 중 인접 쌍을 bilinear 점수로 이어 일관된 경로를 고르는 선택기(+2.0M)와 블록 내 2-tap 동적 합성곱(+16.5M)을 더했습니다. Qwen3.5-4B 평균 τ 4.92 → 5.97, 사이클 지연 +1.3%. | (a) top-1 정답률 대 top-16 포함률 격차 막대(위치 0..6)로 "정답은 후보 안에 있다"를 보임. (b) 위치×후보 격자 위에서 인접 쌍 점수로 경로를 고르는 trellis 그림(독립 top-1 경로와 대비, 반복 단어가 걸러지는 예). | NeMo AutoModel에 DFlash 2 학습 레시피[1]. vLLM 정식 릴리스 포함 여부는 출처가 엇갈려 미확인[1] | `Inference/Speculative-Generation/DFlash-2-Keep-Drafting-Parallel.md` | 필수 |
| 16 | DSpark (Cheng 2026, arXiv:2607.05147) | 병렬 backbone 위에 앞 token 하나만 보는 경량 순차 헤드를 얹어 블록 내 의존성(suffix decay)을 되살리고, 위치별 prefix 생존 확률 헤드와 엔진의 배치→처리량 곡선을 결합해 요청마다 검증 길이를 다르게 정합니다. | (a) semi-AR 구조도: 병렬 backbone(굵은 블록) → 순차 헤드(얇은 체인). (b) ragged verify 그림: 배치 안 요청마다 다른 길이 ℓ_r로 잘린 검증 막대. (c) 한계 이득(생존 확률) 대 한계 비용(처리량 곡선 기울기) 교차점. (d) DeepSeek-V4 MTP-1 대비 동일 처리량 사용자 속도 막대. | DeepSeek-V4 Flash/Pro production에서 MTP-1 대체, DSpark 체크포인트 공개[4]. SGLang `DSPARK`, ragged verify(미확인). K-EXAONE 2.0이 serving drafter로 채택(vault 노트). 기준 2 | `Inference/Speculative-Generation/DSpark-Confidence-Scheduled-Speculative-Decoding-with-Semi-Autoregressive-Generation.md` | 필수 |
| 17 | MagicDec (Chen 2024, arXiv:2408.11049, ICLR 2025) | "큰 배치에서는 speculative decoding 이득이 없다"는 통념을 긴 context에서 뒤집었습니다. 배치·context가 커지면 KV 읽기가 병목이 되어 다시 memory-bound가 되고, KV를 압축한 draft로 batch 32~256에서도 가속을 보였습니다. | 배치 크기(가로)×context 길이(세로) 평면에 가속배수 heatmap. 짧은 context는 큰 배치에서 1배 이하, 긴 context는 큰 배치에서도 1배 초과. 옆에 step 시간을 가중치 읽기/KV 읽기/연산으로 쌓은 막대. | 이후 serving 분석(DStreamer의 roofline 등)이 같은 KV 병목 논리를 사용(vault DStreamer 노트). 프레임워크 채택은 미확인. 기준 1(serving 갈래) | 없음 | 필수 |
| 19 | REST (He 2023, arXiv:2311.08252) | prompt 대신 외부 datastore에서 suffix 검색으로 초안 tree를 만듭니다. | PLD 그림 옆에 datastore 검색 화살표만 추가. | 채택 미확인 | 없음 | 선택 |
| 20 | SuffixDecoding (2024, arXiv:2411.04975) | 과거 출력과 prompt로 suffix tree를 만들고 매칭 빈도로 초안 길이를 동적으로 정합니다. agent처럼 반복이 많은 워크로드에서 강합니다. | suffix tree와 빈도 기반 가지치기. agent 루프의 반복 출력이 tree에 쌓이는 그림. | vLLM `suffix` 방법[2]. 기준 2 | 없음 | 선택(draft-free 슬라이드에 한 줄) |
| 21 | Sequoia (Chen 2024, arXiv:2402.12374) | 하드웨어에서 잰 verify 시간 곡선을 주면 동적 계획법으로 tree 모양과 크기를 고릅니다. | tree 크기 대 verify 시간 곡선과 최적 tree. | 채택 미확인 | 없음 | 선택 |
| 22 | Hydra (2024, arXiv:2402.05109) | Medusa head를 앞 head 출력에 의존하는 순차 head로 바꿨습니다. EAGLE과 같은 방향의 중간 단계입니다. | Medusa(병렬 독립) → Hydra(순차) 화살표 비교. | 채택 미확인 | 없음 | 선택 |
| 23 | FastMTP (2025, arXiv:2509.18362) | 공유 가중치 MTP head 하나를 재귀적으로 돌려 다중 token draft를 만들고 self-distillation으로 학습합니다. | MTP 모듈 하나를 여러 번 펼친 unroll 그림. | 채택 미확인 | 없음 | 선택 |
| 24 | TurboSpec / SmartSpec (2024, arXiv:2406.14066) | 수락된 token/시간(goodput)을 목표로 배치 상태에 따라 draft 길이를 closed-loop로 조절합니다. 배치가 커질수록 최적 draft 길이가 줄어듭니다. | 배치 크기별 최적 γ 곡선. | vLLM 위 구현(본선 채택은 미확인)[7] | 없음 | 선택 |

## 4. 2025~2026 추가 후보 (vault에 없던 논문)

vault `Inference/Speculative-Generation`에 없던 항목만 모았습니다. vault에 노트가 있는 2026 논문(DStreamer 등)은 아래 "vault에만 있는 2026 논문"으로 따로 적습니다.

| 논문 (연도, ID) | contribution | 시각화 아이디어 | 채택 근거 | 판단 |
|---|---|---|---|---|
| P-EAGLE (2026, arXiv:2602.01469) | EAGLE-3 drafter를 학습 가능한 공유 hidden state로 병렬 drafting하게 바꿔, 4층 drafter가 최대 10 token을 forward 한 번에 냅니다. EAGLE-3 대비 1.10~1.36배. | EAGLE-3(순차 draft k번) 대 P-EAGLE(병렬 1번) 타임라인. | vLLM v0.16.0부터 통합(PR #32887), Red Hat Speculators v0.6.0[8]. 기준 2 | 필수. 병렬 drafting이 EAGLE 갈래에도 들어왔음을 보이는 사례로 DFlash 슬라이드 직전에 둡니다. |
| Speculative Speculative Decoding / Saguaro (Kumar·Dao·May 2026, arXiv:2603.03251, ICLR 2026) | draft 모델을 별도 하드웨어에 두고, target이 검증하는 동안 예상 검증 결과마다 다음 초안을 미리 만들어 draft와 verify를 겹칩니다. 무손실. | 동기식(draft→verify 직렬) 대 비동기식(두 장치가 겹쳐 도는) Gantt 차트. | vLLM feature request(#36037)만 확인, 본선 채택 미확인[9] | 선택. 새 갈래(비동기)의 원조 후보입니다. |
| SpecForge (2026, arXiv:2603.18567, ICML 2026) | SGLang과 붙은 EAGLE-3 drafter 학습 프레임워크와 SpecBundle 공개 drafter 모음입니다. | 학습(SpecForge) → 체크포인트(SpecBundle) → 서빙(SGLang) 파이프라인 그림. | SGLang 팀 공식[6] | 선택. 알고리즘이 아니라 인프라라서 EAGLE-3 슬라이드 각주로 충분합니다. |
| SoloSpec: Turning Any LLM Into Its Own Diffusion Drafter (NVIDIA 2026, arXiv:2612.23239 미확인) | frozen AR 모델에 LoRA adapter만 학습해, adapter를 켜면 블록을 bidirectional로 한 번에 draft하고 끄면 같은 가중치로 causal 검증합니다. 별도 drafter 없음. | 같은 모델 블록 그림에 "LoRA on = draft(양방향 mask) / off = verify(causal mask)" 스위치. | NVlabs/SoloSpec 코드(MIT), ModelOpt에 `modelopt.torch.speculative.solospec` 모듈 문서(PR preview)[10]. 본선 프레임워크 채택 미확인 | 선택. arXiv 원문 페이지를 직접 열지 못했고 수치(배치 1에서 최대 3.7배, DFlash 대비 1.5배)는 2차 출처입니다. 저자도 큰 배치에서 한계를 인정했습니다. |
| MiMo (Xiaomi 2025, arXiv:2505.07608) | 사전학습 MTP 1층을 복제해 2층을 추가 미세조정하고 추론 draft로 씁니다. AIME24에서 1번째 MTP 수락 약 90%, 3번째도 75% 이상. | DeepSeek-V3 MTP 슬라이드의 "프런티어 채택" 표에 한 줄. | vLLM `mtp` 예시에 MiMo-7B[3] | 선택(채택 사례). vault에는 MiMo-V2.6 노트만 있습니다. |
| 2026 하반기 병렬 drafter 후속 (Arbora arXiv:2611.38735, D3D arXiv:2611.06425, DICE arXiv:2611.27891 등) | block diffusion drafter의 speculator 혼합, 비동기 diffusion drafting, training-free draft 불확실성 제거 등 | 해당 없음 | 저자 자체 벤치만 확인[11] | 선택하지 않음. 초록 수준만 확인했습니다. |

vault에만 있는 2026 논문. deck에서 "DFlash 이후" 슬라이드의 후보입니다.

| 논문 | 한 줄 | 판단 |
|---|---|---|
| DStreamer (Apple 2026, arXiv:2612.04814) | target KV를 재사용하는 단일 패스 diffusion adapter를 위치별 CE가 아니라 "제안 경로 전체가 검증에서 살아남을 확률"로 RL 학습하고, RLVR 중 drafter를 온라인 재정렬(DStreamer++)합니다. 서빙 최대 3.8배, RLVR 1.93~2.15배. | 선택. HF 체크포인트(apple/dStreamer) 공개, 프레임워크 채택 미확인[12]. 자기-drafter 갈래와 acceptance-aligned 학습을 한 슬라이드로 보일 때 대표로 씁니다. vault: `Inference/Speculative-Generation/DStreamer-Acceptance-Aligned-Diffusion-Streaming-for-High-Throughput-Serving-and-Online-RLVR.md` |
| Uno / Unlocking Lossless Speedups in LLMs via Discrete Diffusion (2026, arXiv:2609.04010) | AR 각 층에 diffusion LoRA adapter를 붙여 한 모델이 draft·verify를 모두 맡습니다. SoloSpec·DStreamer와 같은 갈래이며 시기가 가장 앞섭니다. | 선택. vault: `Inference/Speculative-Generation/Unlocking-Lossless-Speedups-in-LLMs-via-Discrete-Diffusion.md` |
| TiDAR (2025, arXiv:2511.08923) | diffusion 병렬 draft와 AR 검증을 한 모델의 단일 forward 안에 합칩니다. | 선택. vault: `Inference/Speculative-Generation/TiDAR.md` |
| D-PACE, DMTP, DNeo, Verification-Aware Training, NarrowSpec, Draft-in-Parallel 등 | 병렬 drafter의 학습 손실·첫 token·feature 인코딩 개선 | 선택하지 않음. DFlash 계열의 점진 개선으로 묶어 한 줄 언급만 합니다. |

## 5. 확인하지 못한 점

- DFlash 2는 arXiv 논문을 찾지 못했고 inco.ai 블로그가 원문입니다. vLLM 정식 릴리스 포함 여부는 NeMo 문서(v0.28.0 포함)와 다른 2차 출처(PR 브랜치 필요)가 엇갈립니다[1].
- SoloSpec의 arXiv ID(2612.23239)와 날짜(12월 6일 또는 14일)는 집계 사이트에서만 봤고 arXiv 페이지를 직접 확인하지 못했습니다. 성능 수치도 2차 출처입니다[10].
- Medusa가 현재 vLLM 문서의 방법 목록에서 빠졌는지, EAGLE-2의 동적 tree가 vLLM에도 들어갔는지는 확인하지 못했습니다.
- GLM-4.5·GLM-5·Kimi 계열이 추론에서 MTP를 draft로 쓰는지는 xLLM 문서의 GLM-4.5-Air MTP 언급 외에는 확인하지 못했습니다[3]. vault의 GLM·Kimi 노트도 이 관점으로 읽지 않았습니다.
- Qwen3.5에서 MTP 다중 token(num_speculative_tokens 2 이상)이 안정적으로 동작하는지는 vLLM 포럼과 recipe가 엇갈립니다[5].
- Sequoia(2402.12374), Hydra(2402.05109), REST(2311.08252)의 arXiv ID는 기억에 의존했고 이번 조사에서 웹으로 다시 확인하지 않았습니다. deck에 넣기 전에 확인이 필요합니다.
- vault `EAGLE.md`가 EAGLE-2·EAGLE-3까지 다루는지 열어 보지 않았습니다.
- "2025~2026 빠짐없이" 요구에 대해, 2026 하반기 arXiv에는 병렬 drafter 후속이 매우 많습니다(검색 결과에 DFlare, D²SD, TreeFlash, Cost-Aware Diffusion Draft Trees 등 이름만 보임). 프레임워크나 프런티어 모델 채택이 확인된 것만 표에 올렸고 나머지는 전수 확인하지 않았습니다.

## References

- [1] DFlash 지원 현황: NVIDIA 블로그 https://developer.nvidia.com/blog/boost-inference-performance-up-to-15x-on-nvidia-blackwell-using-dflash-speculative-decoding/ , NeMo vLLM DFlash 문서 https://docs.nvidia.com/nemo/speech/nightly/speechlm2/vllm_dflash.html , NeMo AutoModel DFlash 2 https://docs.nvidia.com/nemo/automodel/nemo-automodel/nemo_automodel/components/speculative/dflash/draft_qwen3_dflash2 , LMSYS 블로그 https://lmsys.org/blog/2026-06-15-next-generation-speculative-decoding-dflash-v2/
- [2] vLLM Speculative Decoding 문서(method: draft_model, ngram, suffix, mtp, eagle3, dflash, PARD 등): https://docs.vllm.ai/en/stable/features/speculative_decoding/
- [3] MiMo arXiv:2505.07608 https://arxiv.org/pdf/2505.07608 , xLLM MTP 문서 https://xllm.readthedocs.io/en/latest/features/mtp/ , verl MTP 가이드 https://verl.readthedocs.io/en/latest/advance/mtp.html
- [4] DeepSeek DSpark 채택 보도: https://www.deeplearning.ai/the-batch/deepseeks-dspark-gains-velocity , DeepSeek-V4.1-Flash arXiv:2609.19969 https://arxiv.org/pdf/2609.19969
- [5] vLLM Qwen3-Next recipe https://docs.vllm.ai/projects/recipes/en/latest/Qwen/Qwen3-Next.html , Qwen3.5 recipe https://docs.vllm.ai/projects/recipes/en/latest/Qwen/Qwen3.5.html , 포럼 https://discuss.vllm.ai/t/qwen3-5-27b-fp8-speculative-decoding/2447
- [6] SpecForge: https://lmsys.org/blog/2025-07-25-spec-forge , https://lmsys.org/blog/2025-12-23-spec-bundle-phase-1 , arXiv:2603.18567 https://arxiv.org/abs/2603.18567
- [7] TurboSpec arXiv:2406.14066 https://arxiv.org/abs/2406.14066 , MagicDec arXiv:2408.11049 https://arxiv.org/abs/2408.11049
- [8] P-EAGLE arXiv:2602.01469 https://arxiv.org/html/2602.01469v1 , vLLM 블로그 https://vllm.ai/blog/p-eagle , PARD arXiv:2504.18583 https://arxiv.org/html/2504.18583v4
- [9] Speculative Speculative Decoding arXiv:2603.03251 https://arxiv.org/abs/2603.03251 , vLLM issue https://github.com/vllm-project/vllm/issues/36037
- [10] SoloSpec: https://www.opentrain.ai/papers/solospec-turning-any-llm-into-its-own-diffusion-drafter--arxiv-2612.23239/ , https://github.com/NVlabs/SoloSpec/wiki , https://nvidia.github.io/Model-Optimizer/pr-preview/pr-3863/reference/generated/modelopt.torch.speculative.solospec.html , https://discuss.pytorch.kr/t/solospec-nvidia-lora-llm/12849
- [11] 2026 하반기 후속: Arbora https://arxiv.org/pdf/2611.38735 , D3D https://arxiv.org/pdf/2611.06425 , DICE https://arxiv.org/pdf/2611.27891
- [12] DStreamer arXiv:2612.04814 https://arxiv.org/pdf/2612.04814 , https://huggingface.co/apple/dStreamer

## 6. 사용자 결정(2026-12-21)

- 묶음: 동기(decode 병목) / 원조(Blockwise Parallel Decoding) / 무손실 검증(Leviathan + Chen) / token tree(SpecInfer) / draft 없는 방법(Prompt Lookup) / 본 모델 안의 head(Medusa → Gloeckle MTP → DeepSeek-V3 MTP) / feature drafter(EAGLE → EAGLE-2 → EAGLE-3 → P-EAGLE) / 병렬 block drafter(DFlash → DFlash 2 → DSpine → DSpark, 그리고 DNeo·DMTP·JoDD) / 본 모델이 스스로 draft(Uno → DStreamer → SoloSpec) / 배치와 serving(MagicDec).
- DSpine(arXiv:2609.36173), DStreamer(arXiv:2612.04814), SoloSpec(NVIDIA 2026-12-14, nvlabs.github.io/SoloSpec)을 필수로 올린다. DNeo·DMTP·JoDD도 사용자가 포함을 요청했다.
