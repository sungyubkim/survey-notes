# 인수인계: deck-html, Residual / Normalization(Post-LN에서 mHC·AttnRes까지)

## 산출물

- 종류: deck-html
- 저장 경로: 이 brief와 같은 폴더(`series/transformer/decks/06-residual-norm/`)의 `deck.src.js`, `deck.js`, `deck.html`, 렌더 묶음 `render/`. deck 제목은 "Residual / Normalization", 날짜는 2026-12-21
- 독자: 사용자 본인(LLM post-training 연구자). 발표 없이 혼자 넘겨 보는 학습용 레퍼런스. Transformer 블록(attention·MLP·residual·LayerNorm), Pre-LN이 표준이라는 사실은 안다. 왜 Norm 위치가 학습 안정성을 바꾸는지, Norm을 줄이거나 없애는 방법, branch 스케일 초기화, residual stream을 넓히는 HC·mHC, 깊이 방향으로 이전 층을 고르는 AttnRes는 이 deck으로 익힌다
- goal:
  1. 깊은 층을 쌓을 때 gradient와 hidden 크기가 무너지는 동기에서 출발해, Norm 위치 / Norm 종류 / 초기화·스케일 / stream 넓히기 / 깊이 방향 검색의 다섯 갈래를 계보도로 설명할 수 있다
  2. 각 방법이 블록 식 `h_{l+1} = A(h_{≤l}, f_l)`의 어느 부분(Norm 위치, Norm 함수, branch 계수, stream 수와 혼합 행렬, 이전 층 가중치)을 바꿨는지 같은 블록 그림으로 말할 수 있다
  3. 2026년 프런티어 채택(DeepSeek-V4 mHC, Qwen3.8-Next Gated Residuals, Kimi K3 AttnRes, Gemma·OLMo 2의 출구 Norm)을 답할 수 있다
- 결론: 이 계보는 residual 집계 연산자 A를 바꿔 온 역사다. 처음에는 Norm의 위치·종류와 branch 계수로 단일 stream의 안정성을 다뤘고(Post-LN → Pre-LN → Peri-LN, LayerNorm → RMSNorm → DyT, ReZero·LayerScale·DeepNorm), 2025~2026년에는 stream을 n개로 넓혀 학습되는 혼합을 두거나(HC → mHC → Gated Residuals) 깊이 방향으로 이전 층 출력을 softmax로 고르는(DenseFormer → Value Residual → AttnRes) 두 방향이 프로덕션 모델에 들어갔다
- 함께 넘길 대상: 목적은 정보 전달(본인 학습용 레퍼런스)

### 구성 지침

- 공통 원칙은 `series/transformer/decks/PRINCIPLES.md`를 모두 따른다(동기 파트, 배치, 유도 장, 밀도, 각주, 색, 선택 논문 표기). 구현 헬퍼는 앞 deck 다섯 개(`../01-kv-sharing-compression/` ~ `../05-positional-encoding/`)의 `deck.src.js`에서 가져오고, deck.html과 render/를 열어 수준을 확인한다.
- 사용자 결정(2026-12-21)에 따른 묶음. 묶음마다 유도 장 + contribution 그림 장:
  1. 동기: 깊이 L에 따라 Post-LN의 초기 gradient가 출력 근처 층에 몰리고(warmup 필요), Pre-LN은 hidden 크기가 깊이에 따라 커지는 문제(예시 값과 계산식)
  2. Norm 위치: Post-LN `LN(x + F(x))` → Pre-LN `x + F(LN(x))` → Gemma 2 sandwich `x + RMSNorm(F(RMSNorm(x)))` · OLMo 2 `x + RMSNorm(F(x))` · Peri-LN(입출구 Norm, 분산 폭증 억제) 한 흐름
  3. Norm 종류: LayerNorm → RMSNorm(평균 빼기·bias 제거) → DyT(`γ·tanh(αx) + β`로 Norm 대체) 한 흐름
  4. 초기화·스케일: ReZero(0 초기화 스칼라 α) → LayerScale(채널별 대각 λ) → DeepNorm(skip에 α>1, branch 초기화 β<1, 1000층) 한 흐름
  5. stream 넓히기: Hyper-Connections(n개 stream, H^pre·H^post·H^res) → mHC(Sinkhorn으로 doubly stochastic 투영) + DeepSeek-V4(1.6T 프로덕션 적용) 한 장 → Gated Residuals(Qwen3.8-Next, 혼합 행렬 없이 read·write 게이트)
  6. 깊이 방향 검색: DenseFormer(이전 층 출력의 정적 가중 평균) → Value Residual(첫 층 V를 모든 층 V에) → AttnRes(층별 pseudo-query로 depth softmax, Block AttnRes) + Kimi K3 한 장
- 선택 논문(조사 파일 3절의 "선택" 행: NormFormer, CogView Sandwich-LN, Fixup·SkipInit, Admin, Pre-LN 원 제안 Wang et al., Highway, Dual Attention Residuals 등)은 계보도와 요약표 본문에 이름만 넣는다.
- 통일 표기: 모든 방법을 같은 "블록 그림"(입력 h → Norm → sublayer F → 계수·게이트 → residual 합 → 다음 층)과 블록 식 `h_{l+1} = A(h_{≤l}, f_l)` 위에 놓고, 방법마다 바뀐 부분만 색으로 강조한다. stream·깊이 갈래는 "residual stream 단면(층 × stream 격자)"을 같은 틀로 그린다.
- 시각화 방향: 시간축 대신 "깊이 l이 커질 때"를 축으로 쓴다(예: 층별 hidden 크기·gradient 크기 곡선, 층 사이 혼합 행렬 열람, depth softmax 가중치 히트맵). 구체 예시(작은 L, n = 4 stream, 실제 행렬 값)로 계산하고 각주에 식을 적는다.

## 사실

경로 약어: R = `series/transformer/research/06-residual-norm.md`(조사 파일), V = `<vault>/`(vault 루트). 식과 수치는 vault 노트로 대조하고, vault 노트가 없는 것(OLMo 2, ReZero, LayerScale, Gated Residuals, DenseFormer, Value Residual)은 arXiv 원문을 읽어 대조한다.

| 사실 | 값과 조건 | 얻은 방법 |
|---|---|---|
| 계보 요약·계보도 | R 1·2절 | R |
| Post-LN (2017, arXiv:1706.03762) | `LN(x + F(x))` | R 3절 1행, V `Models/Google/Attention-Is-All-You-Need.md` |
| Pre-LN 분석 (2020, arXiv:2002.04745) | Post-LN은 마지막 층 gradient가 O(d√(ln d))로 L과 무관하게 크고 출력 근처 층에 몰려 warmup이 필요. Pre-LN은 O(d√(ln d/L))로 깊이에 따라 줄고 층별로 고르게 분포해 warmup 없이 학습. Pre-LN 구조 자체는 Wang et al. 2019(arXiv:1906.01787) | R 3절 3행, V `Analysis/General-Theory/On-Layer-Normalization-in-the-Transformer-Architecture.md` |
| RMSNorm (2019, arXiv:1910.07467) | 평균 빼기·bias 제거, RMS로만 나눔. Transformer(WMT14 En-De)에서 1k step 248초 → 231초(6.9%), pRMSNorm 9.3%. 초록의 "7%~64%"에서 64%는 이미지-캡션 검색의 pRMSNorm 값(RMSNorm 최대 40.8%) | R 3절 5행, V `Architectures/Normalization/RMSNorm.md` |
| Gemma 2 sandwich (2024, arXiv:2408.00118) | `x + RMSNorm(F(RMSNorm(x)))` | R 3절 6행, V `Models/Google/Gemma-2.md` |
| OLMo 2 (2025, arXiv:2501.00656) | `x + RMSNorm(F(x))`(입구 Norm 없음). 출구 Norm 배치는 Swin v2(Liu et al. 2021)가 처음 제안했다고 원문 §2.1이 밝힘. 재배치 단독은 효과가 없고 QK-Norm과 함께 쓰면 gradient spike score 0.108 → 0.069(§3.3.2 Fig. 7, 모델 크기·token 수 미확인). Fig. 2의 spike 제거는 8가지 조치와 데이터 변경을 함께 적용한 결과 | R 3절 7행, arXiv 원문 |
| Peri-LN (2025, arXiv:2502.02732) | 입출구 Norm, Pre-LN의 hidden 분산 폭증을 출구 Norm이 억제. FP16 관측의 조건은 3.2B Pre-LN의 상위 100개 hidden 절댓값, 0.5B token 시점(§7.2 Fig. 11). 원문은 "FP16 maximum bound"로만 쓰고 65,504는 FP16 표준값 | R 3절 8행, V `Architectures/Normalization/Peri-LN-Revisiting-Normalization-Layer-in-the-Transformer-Architecture.md` |
| ReZero (2020, arXiv:2003.04887) | branch에 0 초기화 스칼라 α, 초기 네트워크가 항등 함수. 12층 enwiki8 1.2 BPB 도달 iteration: Post-Norm + warmup 13,690 대 α = 0 8,800(1.56배, Table 3). 초록의 "120층"은 실험이 아니고 실험은 64·128층(Table 4) | R 3절 13행, arXiv 원문 |
| LayerScale (2021, arXiv:2103.17239) | 채널별 대각 diag(λ)를 branch 출력에 곱함, 초기값 ε은 깊이 18 이하 0.1, 깊이 24에서 1e-5, 더 깊으면 1e-6 | R 3절 14행, arXiv 원문 |
| DeepNorm (2022, arXiv:2203.00555) | Post-LN 유지, skip에 α>1, branch 초기화 β<1, 1000층 학습. 1000층 모델은 OPUS-100 번역 모델이라 encoder-decoder 식을 씀. deck의 M = 1000 값(6.69, 0.106)은 decoder-only 식에 넣은 예시. 비교 대상은 Post-LN·Admin·ReZero·Fixup 등이고 LayerScale은 없음(Table 1) | R 3절 15행, V `Architectures/Normalization/DeepNet-Scaling-Transformers-to-1000-Layers.md` |
| DyT (2025, arXiv:2503.10622) | Norm을 `γ·tanh(αx) + β`로 대체 | R 3절 21행, V `Architectures/Normalization/Transformers-without-Normalization-Dynamic-Tanh.md` |
| Hyper-Connections (2024, arXiv:2409.19606) | n개 stream `[n, C]`, H^pre(1×n)·H^post(n×1)·H^res(n×n), 정적 SHC·동적 DHC. 비용(OLMo-1B-DHC×4): 파라미터 +0.03%는 Table 7, FLOPs +0.2%는 Table 8, 학습 메모리 +26.1%는 Table 9 | R 3절 23행, V `Architectures/Hyper-Connections/Hyper-Connections.md` |
| mHC (2025, arXiv:2512.24880) | H^res를 Sinkhorn-Knopp(20회)으로 doubly stochastic 투영, 행·열 합 1, spectral norm ≤ 1 | R 3절 25행, V `Architectures/Hyper-Connections/mHC-Manifold-Constrained-Hyper-Connections.md` |
| DeepSeek-V4 mHC (2026, arXiv:2606.19348) | 모든 attention·MoE sublayer에 mHC, 1.6T 프로덕션, fused kernel·선택적 재계산으로 1F1B의 6.7%(mHC 원문 27B와 같은 값). DualPipe 연동은 mHC 원문의 최적화이고 V4 근거를 찾지 못해 화면에서 뺌. mHC on/off 통제 비교 없음 | R 3절 26행, V `Models/DeepSeek/DeepSeek-V4.md` |
| Gated Residuals (Qwen3.8-Next, 2026, arXiv:2608.30320) | 4-stream, 혼합 행렬·doubly stochastic 제약 없이 sigmoid read gate `x = ¼Σ g_i ⊙ RMSNorm(R_i)`, stream별 스칼라 write gate `R_i += s_i·y`, s_i ∈ (0,2) | R 3절 27행, arXiv 원문 |
| DenseFormer (2024, arXiv:2402.02622) | 각 블록 뒤 이전 모든 층 출력의 정적 스칼라 가중 평균(DWA). 추가 파라미터 d(d + 3)/2(d = 블록 수). deck의 "d = 12 → 90"은 이 식에 넣은 예시 계산 | R 3절 35행, arXiv 원문 |
| Value Residual (2024, arXiv:2410.17897) | 첫 층 V를 모든 층 attention의 V에 섞음 | R 3절 36행, arXiv 원문 |
| AttnRes (2026, arXiv:2603.15031) | 층별 pseudo-query로 depth softmax, `h_l = Σ α_{i→l} v_i`, Block AttnRes로 저장 O(Ld) → O(Nd) | R 3절 40행, V `Architectures/Hyper-Connections/Attention-Residuals.md` |
| Kimi K3 AttnRes (2026, arXiv:2607.24653) | 초록 "built on Kimi Delta Attention and Attention Residuals"로 채택 확정. 12층 블록 8개(마지막은 일부, embedding 포함 소스 9개), 93층 = (KDA 3 + Gated MLA 1) × 23 + Gated MLA 1, 2.78T/104.2B, Stable LatentMoE. "activation 메모리를 표준과 같게"와 checkpointing 서술은 근거를 찾지 못해 화면에서 뺌. AttnRes on/off 통제 비교 없음 | R 3절 41행, V `Models/Moonshot/Kimi-K3-Open-Frontier-Intelligence.md`, arXiv 원문 |

## 비교

없음

## 결정과 남은 일

- 대화에서 정한 것: 계보 deck은 하나씩 순서대로 만든다. 앞 deck 다섯 개가 승인됐고 그 피드백은 PRINCIPLES.md에 있다. 이 deck의 묶음은 사용자가 2026-12-21에 승인했다.
- 2026-12-22 논문 서사 재구성(사용자 승인 B안): 통제 비교가 있는 11편에 근거 장을 1장씩 붙이고 mHC는 기존 그림 장을 근거 장으로 바꿨다(42장 → 54장). DyT는 통념 단독 장, Pre-LN과 Value Residual은 근거 장 제목을 통념 형식으로 쓴다. 논문마다 다섯 박자의 서사 표와 원문 근거 위치는 같은 폴더의 `narrative.md` 2절에 있다.
- 계보도 화살표(메인 세션 결정): 원문 관계를 따른다. Value Residual → AttnRes는 근거가 없어 DenseFormer → AttnRes로 바꿨고(AttnRes §1이 DenseNet·DenseFormer를 선행으로 들고 Table 4가 DenseFormer와 비교), OLMo 2는 Swin v2 출처의 점선 상자에서, DeepNorm은 Post-LN 점선 상자에서, DyT는 통념 점선 상자에서, HC와 AttnRes는 Pre-LN 갈래 점선 상자에서 받는다. 채택 화살표(mHC → DeepSeek-V4, AttnRes → Kimi K3)는 "채택" 라벨을 달고 연결 판정에서 뺀다.
- 표기: HC 계열 행렬은 mHC 원문 기호(H^pre, H^post, H^res)로 통일하고, H^post 차원 표기도 한 가지로 맞춘다. OLMo 2의 출구 Norm 재배치는 원문이 Swin v2(Liu et al. 2021)를 출처로 밝힌다.

## 참고

- 조사 파일: R
- 공통 원칙과 앞 deck: `../PRINCIPLES.md`, `../01-kv-sharing-compression/` ~ `../05-positional-encoding/`
