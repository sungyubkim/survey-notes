# 인수인계: deck-html, Sparse Attention(Sparse Transformer에서 MSA2·CSA2까지)

## 산출물

- 종류: deck-html
- 저장 경로: 이 brief와 같은 폴더(`series/transformer/decks/02-sparse-attention/`)의 `deck.src.js`, `deck.js`, `deck.html`, 렌더 묶음 `render/`. deck 제목은 "Sparse Attention", 날짜는 2026-12-20
- 독자: 사용자 본인(LLM post-training 연구자). 발표 없이 혼자 넘겨 보는 학습용 레퍼런스. causal attention, KV cache, decode가 memory-bound인 이유, MQA·GQA·MLA, KV deck 내용(CSA/HCA 압축, IndexCache·CSA2의 KV 공유)은 안다. query가 읽을 key를 "언제·어떻게·어떤 단위로" 고르는지의 계보는 이 deck으로 익힌다
- goal:
  1. 정적 패턴(Sparse Transformer·Longformer/BigBird) → 층간 교대(SWA·Gemma) → 학습 가능한 선택(NSA·MoBA) → indexer 기반 토큰 선택(DSA) → 2026 선택 단위 경쟁(CSA/HCA·MSA·QSA)으로 갈라진 계보를 계보도로 설명할 수 있다
  2. 각 방법이 "어떤 key를 볼지 언제 정하는가(모델 밖 고정 / 층 배치 / 모델 안 학습)"와 "선택 단위(토큰·micro-block·block·압축 엔트리)"를 어떻게 바꿨는지 그림으로 말할 수 있다
  3. sparse가 줄이는 것(prefill O(N²) 연산, decode의 KV 읽기)과 줄이지 못하는 것(동적 선택은 전체 KV 저장 유지, indexer 비용)을 구분하고, 2026년 프런티어 채택(DeepSeek V3.2/V4/V4.1, GLM-5.2, MiniMax-M3/M4, Qwen3.8-Flash-Next·Qwen4)을 답할 수 있다
- 결론: sparse attention 계보는 query 하나가 읽는 key 수를 N에서 k로 줄이는 방법의 역사다. 선택을 정하는 시점이 모델 밖 고정 패턴 → 층 배치(SWA:global 교대) → 모델 안 학습 선택(NSA·MoBA) → 별도 indexer의 토큰 top-k(DSA)로 옮겨 왔고, 2026년에는 선택 단위(압축 엔트리·block·micro-block)와 선택 결과의 layer 간 재사용을 두고 DeepSeek·MiniMax·Qwen·GLM이 각자 다른 설계를 냈다. 동적 선택은 읽기를 줄이지만 전체 KV 저장은 남는다
- 함께 넘길 대상: 목적은 정보 전달(본인 학습용 레퍼런스)

### 구성 지침

- 공통 원칙은 `series/transformer/decks/PRINCIPLES.md`를 모두 따른다(특히 장 구성의 "동기" 파트, 배치, 유도 장, 밀도, 각주). 구현 헬퍼는 `../01-kv-sharing-compression/deck.src.js`와 `../03-linear-attention-ssm/deck.src.js`에서 가져온다. 두 deck의 deck.html과 render/를 열어 수준을 확인한다.
- 2026-12-22 개정: PRINCIPLES "논문 서사" 절에 맞춰 `narrative.md` 4절 B안(40장)으로 재구성했다. Longformer · BigBird, MSA · MSA2, IndexCache · CSA2는 공유 유도 장 뒤에 논문마다 자기 장(①②④⑤를 한 화면에)을 받고, NSA는 통념 장을 첫 장으로 받는다. 아래 목록은 묶음 순서로 유지한다.
- 사용자 결정(2026-12-20)에 따른 장 묶음. 방법 묶음마다 유도 장 + contribution 그림 장:
  1. Sparse Transformer(strided·fixed, O(N√N))
  2. Longformer + BigBird(정적 패턴: window·dilated·global, BigBird의 random과 이론) 한 묶음
  3. Mistral SWA(rolling buffer)
  4. StreamingLLM(attention sink)
  5. Gemma 2 → 3(SWA:global 층간 교대 1:1 → 5:1)
  6. NSA(compression·selection·sliding 세 분기 + gate)
  7. MoBA(block gating, 파라미터 없음)
  8. DSA(lightning indexer + 토큰 top-k, dense→sparse 증류)
  9. DeepSeek-V4 CSA/HCA(압축 후 선택: 선택 쪽 관점. KV 크기는 KV deck이 다뤘으니 한 줄로 넘긴다)
  10. MSA → MSA2(MiniMax 한 흐름: GQA 그룹별 block 선택 → shared-KV MQA, lookahead)
  11. QSA(index key를 micro-block으로 pool한 뒤 채점)
  12. 선택 재사용(IndexCache + CSA2를 한 장 묶음: 인접 layer top-k 겹침 → Full/Shared, Full/Reindex/Reuse와 후보 풀)
  - LSA와 그 밖의 선택 논문(Reformer·Routing, Llama 4 chunked, gpt-oss, Quest·MInference·H2O, InfLLM-V2, GLM-5, HISA, Kimi K3.1 Pro, HySparse, Multi-layer Indexer·DoSA·LatentIndex, LoZA, SeerAttention)은 계보도와 요약표에 이름만 넣는다.
- 동기 파트(PRINCIPLES 장 구성의 동기): query 하나가 N개 key를 모두 읽는 비용(prefill N² 연산, decode 토큰당 N개 KV 읽기)과 attention 가중치가 실제로는 소수 key에 몰린다는 점(왜 고를 수 있나)을 예시 구성의 수치·계산식과 함께. 학습·prefill·decode 단계 비교 표는 넣지 않는다.
- 출발점 통일 표기: causal attention mask 격자(N×N) 위에 "어떤 칸을 계산하나"를 색칠하는 틀을 모든 방법에 일관되게 쓴다. 동적 선택 방법은 mask 격자에 더해 "선택을 계산하는 경로(indexer·router)"를 같은 틀의 데이터 흐름도로 보인다.
- 방법별 시각화 방향은 조사 파일 3절의 "시각화 아이디어" 열을 참고하되 PRINCIPLES가 우선이다. 특히 시간축(query 위치 t가 진행할 때 선택이 어떻게 바뀌는지), 구체 예시(작은 N·block 크기·top-k의 실제 칸), 선택 단위 비교(토큰·micro-block·block·압축 엔트리를 같은 격자에서 나란히)를 챙긴다.
- KV deck과 겹치는 내용(CSA/HCA 압축의 KV 크기, IndexCache·CSA2의 KV 공유)은 이 deck에서 선택 메커니즘 쪽만 다루고, KV 크기는 "KV Cache Sharing / Compression deck" 한 줄 안내로 넘긴다.

## 사실

경로 약어: R = `series/transformer/research/02-sparse-attention.md`(조사 파일), V = `<vault>/`(vault 루트). 식과 수치는 vault 노트를 읽어 대조하고, vault 노트가 없는 논문(Sparse Transformer, BigBird, MoBA, IndexCache, QSA)은 arXiv 원문을 읽어 대조한다.

| 사실 | 값과 조건 | 얻은 방법 |
|---|---|---|
| 계보가 줄이는 비용 | query 하나가 읽는 key 수를 N에서 k로: prefill O(N²) 연산, decode O(N) KV 읽기. 갈래는 "어떤 key를 볼지 언제 정하는가" | R 1절 |
| 계보도 | R 2절 텍스트 트리(필수 묶음 중심, 선택은 이름만) | R 2절 |
| Sparse Transformer (2019, arXiv:1904.10509) | strided·fixed 고정 패턴, 두 단계 안에 모든 위치 연결, O(N√N) | R 3절 1행, arXiv 원문 |
| Longformer (2020, arXiv:2004.05150) | sliding window + dilated window(char-LM 실험에서만) + task별 global token, 선형 비용. WikiHop Table 10: global attention과 projection을 함께 빼면 73.8 → 65.5 | R 3절 2행, V `Architectures/Attention/Long-Context/Longformer.md` |
| BigBird (2020, arXiv:2007.14062) | window + global + random. 범용 근사는 global(star graph)만으로 증명되고 random은 필요 없음. Turing complete는 sparse encoder + decoder, 임의 정밀도 가정 | R 3절 3행, arXiv 원문 |
| Mistral 7B SWA (2023, arXiv:2310.06825) | 모든 layer SWA(4096), rolling buffer로 KV cache 크기를 window에 고정. 131,072는 "theoretical attention span"이고 학습 context_len은 8192. SWA 유무 통제 비교 없음 | R 3절 5행, V `Models/Mistral/Mistral-7B.md` |
| StreamingLLM (2023, arXiv:2309.17453) | 첫 토큰을 내보내면 softmax 분모가 무너지는 attention sink, sink 4개 + window | R 3절 6행, V `Analysis/Attention-Mechanisms/Attention-Sinks.md` |
| Gemma 2 → 3 (2024~2025, arXiv:2408.00118, 2503.19786) | SWA:global 1:1 → 5:1, window 4096 → 1024. 60% → 15% 미만은 Gemma 2 → 3 변화가 아니라 Gemma 3 2B ablation(32K)의 global-only 구성 대 "1:3, sw=1024" 구성의 KV overhead(모델 메모리 대비). Gemma 2는 local-global을 Beltagy 2020에서 가져왔다고 씀 | R 3절 7행, V `Models/Google/Gemma-2.md`, `Models/Google/Gemma-3.md` |
| NSA (2025, arXiv:2502.11089) | compression·selection·sliding 세 분기 + sigmoid gate, block 선택을 GQA 그룹이 공유. 64K decode 11.6배는 메모리 접근량 기준 기대값(Table 4), 9.0/6.0배는 Triton FlashAttention-2 대비 attention kernel 속도 | R 3절 11행, V `Architectures/Attention/Sparse-Patterns/NSA.md` |
| MoBA (2025, arXiv:2502.13189) | KV block 평균 key와 query 내적으로 top-k block, 현재 block 항상 포함, 추가 파라미터 없음 | R 3절 12행, arXiv 원문 |
| DSA (DeepSeek-V3.2, 2025, arXiv:2512.02556) | lightning indexer(MQA형, ReLU, FP8)가 토큰 top-2048, MLA(MQA mode)를 부분집합에만. dense warm-up(KL 증류) 2.1B → sparse 943.7B 토큰. 원문은 MoBA를 인용하지 않고, ReLU는 처리량 때문이라고만 씀 | R 3절 14행, V `Models/DeepSeek/DeepSeek-V3.2.md`, `Architectures/Attention/Sparse-Patterns/DeepSeek-Sparse-Attention.md` |
| DeepSeek-V4 CSA/HCA (2026, arXiv:2606.19348) | 압축 후 DSA: CSA 4토큰 압축 후 FP4 indexer top-k(Flash 512, Pro 1024), HCA 128토큰 압축 후 dense, SWA 128과 softmax 분모에 더하는 학습 sink logit(KV 엔트리 아님). 원문은 NSA를 인용하지 않음. 앞 두 층은 Flash 순수 SWA, Pro HCA | R 3절 18행, V `Models/DeepSeek/DeepSeek-V4.md` |
| MSA (2026, arXiv:2606.13392) | GQA 그룹마다 index head 하나, 토큰 점수를 max-pool해 block 점수, 그룹별 block 선택. MiniMax-M3 60 layer 중 57(출처는 HF `MiniMaxAI/MiniMax-M3` config와 survey arXiv:2609.39661이고 M3 보고서가 아님) | R 3절 19행, V `Architectures/Attention/Sparse-Patterns/MiniMax-Sparse-Attention.md` |
| MSA2 (2026, arXiv:2612.07395) | core를 shared-KV MQA(rotary 없는 value)로, 더 잘게 나눈 block, 압축 multi-head indexer, indexer lookahead. MSA 대비 FP8 prefill 4.48×, decode 8.00× sparse attention kernel TFLOP/s(구성 요소별로 나누지 않음, end-to-end 처리량 아님). MiniMax-M4 전 attention layer | R 3절 23행, V `Architectures/Attention/Sparse-Patterns/MiniMax-Sparse-Attention-2-Hardware-Efficient-Long-Context-Modeling-at-Frontier-Scale.md` |
| QSA (2026, 설계 논문 arXiv:2608.30320) | index key를 4토큰 micro-block으로 pool 후 채점, KV는 토큰 해상도, 예산 512 block = 2048 토큰. Qwen3.8-Flash-Next GDN:QSA = 3:1. 원문은 DSA와 IndexShare만 대비하고 MSA를 언급하지 않음(MSA 대비 구도와 "모든 head가 한 선택 공유"는 survey 서술) | R 3절 21행, arXiv 원문 |
| IndexCache (2026, arXiv:2603.12201) | 인접 layer top-k 70~100% 겹침(30B DSA, 200K), Full layer만 indexer·Shared는 재사용, indexer 연산 최대 75% 감소. GLM-5.2 IndexShare = IndexCache는 IndexCache 원문이 아니라 survey §4.4.2와 QSA 원문의 인용이 근거 | R 3절 17행, arXiv 원문 |
| CSA2 (DeepSeek-V4.1-Flash, 2026, arXiv:2609.19969) | Full/Reindex/Reuse 정적 배정, decoder는 첫 Full layer가 고른 2,048 block(16,384 위치) 후보 풀 안에서 Reindex layer가 top-512. 채점 수 상수는 decoder Reindex layer에만 해당(첫 Full layer는 전 범위). Reuse는 indexer Q·점수를 계산하지 않음. 원문은 겹침 측정을 근거로 들지 않음 | R 3절 22행, V `Models/DeepSeek/DeepSeek-V4.1-Flash.md` |

## 서사 표

논문마다 다섯 박자(①문제 ②핵심 통찰 ③방법 ④근거 ⑤남은 한계)와 칸별 원문 근거 위치는 `narrative.md` 2절이 정본이다. 화면의 ①②④⑤ 문장은 그 표에서만 가져온다. 서사 표에 없는 동기는 화면에 쓰지 않는다.

## 비교

없음

## 결정과 남은 일

- 대화에서 정한 것: 계보 deck은 하나씩 순서대로 만든다. 파일럿(Linear Attention / SSM)과 KV deck이 승인됐고, 그 피드백은 PRINCIPLES.md에 있다. 이 deck의 묶음은 위 구성 지침(사용자 결정 2026-12-20)대로 한다.
- 미확인(화면에 그 주장이 있을 때만 각주에 짧게):
  - GPT-3의 sparse layer 교대, MoBA의 Kimi 서비스 배포는 1차 출처 문장을 다시 열지 않았다(2026-12-22 개정에서 MoBA 배포 해설을 화면에서 뺐다).
  - Gemma 2의 막힌 지점(원문 명시 없음), Mistral SWA의 한계를 후속 논문이 지목한 문장은 미확인으로 화면에 표시했다.
  - Qwen4-35B-A3B와 Kimi K3.1 Pro의 구조는 2차 출처뿐이다.
  - 2026-12-04 이후 공개분은 검색에 거의 잡히지 않았다.

## 참고

- 조사 파일: R
- 공통 원칙과 앞 deck: `../PRINCIPLES.md`, `../01-kv-sharing-compression/`, `../03-linear-attention-ssm/`
