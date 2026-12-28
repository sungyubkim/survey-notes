# 인수인계: deck-html, Positional Encoding(sinusoidal에서 YaRN·NoPE·DeepSeek-V4 partial RoPE까지)

## 산출물

- 종류: deck-html
- 저장 경로: 이 brief와 같은 폴더(`series/transformer/decks/05-positional-encoding/`)의 `deck.src.js`, `deck.js`, `deck.html`, 렌더 묶음 `render/`. deck 제목은 "Positional Encoding", 날짜는 2026-12-21
- 독자: 사용자 본인(LLM post-training 연구자). 발표 없이 혼자 넘겨 보는 학습용 레퍼런스. attention 식, MLA(decoupled RoPE의 동기), hybrid의 NoPE global 층은 앞 deck으로 안다. 위치 정보를 어떻게 넣는지(절대·상대·회전·없음), RoPE의 회전 기하와 주파수 구조, 길이 확장(PI·NTK·ABF·YaRN)의 원리, attention logit 수치 안정성은 이 deck으로 익힌다
- goal:
  1. attention이 순서를 모른다는 동기에서 출발해 절대 → 상대(bias) → 회전(RoPE) → 없음(NoPE)으로 이어진 계보를 계보도로 설명할 수 있다
  2. RoPE가 q·k 내적을 상대 거리에만 의존하게 만드는 원리와, 차원별 주파수(파장)가 길이 확장 방법(PI는 위치 압축, NTK는 base 확대, YaRN은 파장별 혼합 + 온도)에서 어떻게 다뤄지는지 그림과 유도로 설명할 수 있다
  3. 2026년 말 프런티어가 위치를 어떻게 다루는지(partial/p-RoPE, DeepSeek-V4 출력 역회전, global 층 NoPE)와 logit 폭주를 막는 장치(QK-Norm, softcap)를 답할 수 있다
- 결론: 위치 인코딩 계보는 순서를 모르는 attention에 위치를 넣는 자리를 embedding 덧셈(절대) → logit bias(상대) → q·k 회전(RoPE)으로 옮겨 왔고, 장문맥 시대에는 RoPE의 주파수를 길이에 맞게 재조정(PI → NTK → ABF → YaRN)하거나 일부 층·차원에서 위치를 아예 빼는(NoPE, partial RoPE) 쪽으로 갔다. 같은 시기 logit 크기를 묶는 QK-Norm·softcap이 대규모 학습 안정성 장치로 자리 잡았다
- 함께 넘길 대상: 목적은 정보 전달(본인 학습용 레퍼런스)

### 구성 지침

- 공통 원칙은 `series/transformer/decks/PRINCIPLES.md`를 모두 따른다(동기 파트, 배치, 유도 장, 밀도, 각주, 색). 구현 헬퍼는 앞 deck 네 개(`../01-kv-sharing-compression/`, `../02-sparse-attention/`, `../03-linear-attention-ssm/`, `../04-hybrid/`)의 `deck.src.js`에서 가져오고, deck.html과 render/를 열어 수준을 확인한다.
- 사용자 결정(2026-12-21)에 따른 묶음. 묶음마다 유도 장 + contribution 그림 장:
  1. 동기: attention은 입력 순서를 바꿔도 출력이 같이 바뀔 뿐(순열 등변)이라 위치를 모른다는 것, 그리고 학습 길이를 넘는 위치에서 무너진다는 것(예시와 계산)
  2. 절대 위치: sinusoidal(차원별 주파수, 위치 벡터를 embedding에 더함)
  3. 상대 위치: Shaw relative(거리별 학습 벡터를 key·value에) → T5 bias(log bucket, head별 스칼라) → ALiBi(학습 없는 선형 페널티, head별 기울기) 한 흐름
  4. RoPE: 2차원 평면 회전, 내적이 m−n에만 의존하는 유도, 차원별 주파수와 파장
  5. 길이 확장: PI(위치 압축) → NTK-aware·Dynamic NTK(base 확대, 고주파 유지·저주파 확장) → YaRN(파장 대 문맥 비 r(d)에 따라 외삽·보간·ramp, 온도) → ABF(연속 사전학습에서 base 10K → 500K) 한 흐름. 2026-12-22 논문 서사 개정에서 변형보다 앞으로 옮겼고, ABF 동기(감쇠)를 다음 파트의 p-RoPE 통념 장이 반박한다
  6. RoPE 변형: p-RoPE(통념 장 → 유도 → 결과, 저주파는 의미 채널로 쓰여 최저 주파수를 잘라 냄), DeepSeek-V4 partial RoPE와 출력 역회전(value 경로로 절대 위치가 새는 문제). MLA decoupled RoPE는 KV deck이 다뤘으니 계보도에만
  7. NoPE: NoPE(causal mask만으로 순서를 앎) → Rope to NoPE·Llama 4 iRoPE·Kimi NoPE MLA 요약 한 장(Hybrid deck이 다뤘으니 위치 인코딩 관점만)
  8. 수치 안정성: Attention Entropy Collapse(logit spectral norm ↑ → entropy 붕괴 → 발산) → QK-Norm(Henry et al., ViT-22B) → Gemma 2 logit softcap 한 파트
  - Kimi K2 QK-Clip/MuonClip은 Optimizer deck으로 옮겼다(이 deck에서는 다루지 않음).
- 선택 논문(조사 파일 3절의 "선택" 행: learned absolute, xPos, LongRoPE, Dynamic NTK 외 변형, FIRE, CoPE 등)은 계보도와 요약표에 이름만 넣는다.
- 통일 표기: 모든 방법을 "위치 정보가 들어가는 자리"(embedding 덧셈 / logit bias / q·k 회전 / 없음)와 "q_m·k_n이 무엇의 함수인가"(절대 m,n / 거리 m−n) 두 축으로 같은 틀에 놓는다. RoPE 계열은 차원 i별 주파수 θ_i와 파장 λ_i = 2π/θ_i를 같은 막대 그림(고주파 → 저주파)으로 일관되게 그리고, 길이 확장 방법이 그 막대의 어느 부분을 어떻게 바꾸는지 같은 그림 위에서 보인다.
- 시각화 방향: 시간축 대신 "위치 m이 커질 때"를 축으로 쓴다(예: 위치 m에 따라 회전하는 2D 벡터, 거리에 따른 bias 곡선, 학습 길이 L을 넘는 구간에서 각도가 처음 보는 범위로 나가는 모습). 구체 예시(d_h 작은 값, base 10000, L = 4K → 32K)로 실제 각도·파장을 계산해 각주에 식을 적는다.

## 사실

경로 약어: R = `series/transformer/research/05-positional-encoding.md`(조사 파일), V = `<vault>/`(vault 루트). 식과 수치는 vault 노트로 대조하고, vault 노트가 없는 것(Shaw, T5, NTK-aware 게시글, Rope to NoPE, Llama 4 iRoPE, Kimi Linear NoPE, Entropy Collapse, QK-Norm·ViT-22B)은 원문(arXiv·공식 블로그·게시글)을 읽어 대조한다.

| 사실 | 값과 조건 | 얻은 방법 |
|---|---|---|
| 계보 요약·계보도 | R 1·2절 | R |
| sinusoidal (2017, arXiv:1706.03762) | sin/cos 절대 위치 벡터를 embedding에 더함 | R 3절 1행, V `Models/Google/Attention-Is-All-You-Need.md` |
| Shaw relative (2018, arXiv:1803.02155) | 거리 i−j(clip k)마다 학습 벡터를 key·value에 더함 | R 3절 2행, arXiv 원문 |
| T5 bias (2019, arXiv:1910.10683) | 거리를 log bucket으로 묶어 head별 스칼라 bias를 logit에 | R 3절 4행, arXiv 원문 |
| ALiBi (2021, arXiv:2108.12409) | 학습 없는 선형 페널티 m·(j−i), head별 기울기, 짧게 학습·길게 추론 | R 3절 5행, V `Architectures/Positional-Encoding/ALiBi-Attention-with-Linear-Biases.md` |
| RoPE (2021, arXiv:2104.09864) | d/2개 2차원 평면을 위치 m에 비례한 각도로 회전, 내적이 m−n에만 의존 | R 3절 6행, V `Architectures/Positional-Encoding/RoFormer.md` |
| MLA decoupled RoPE (2024, arXiv:2405.04434) | 위치는 공유 key k^R(64차원)에만, latent c^KV는 위치 없이 캐시 | R 3절 9행, V `Models/DeepSeek/DeepSeek-V2.md` |
| p-RoPE (2024, arXiv:2410.06205) | 고주파는 위치 패턴, 저주파는 의미 채널로 쓰임, 최저 주파수를 잘라 냄 | R 3절 10행, V `Analysis/Attention-Mechanisms/What-makes-Rotary-Positional-Encodings-useful.md` |
| DeepSeek-V4 partial RoPE (2026, arXiv:2606.19348) | KV entry가 value를 겸해 절대 위치가 value 경로로 새는 문제, 마지막 64차원 RoPE와 출력에 query 위치 −t 역회전(원문 표기는 −i이나 i는 head 첨자라 뜻은 −t, 각주에 짧게), query·KV RMSNorm | R 3절 11행, V `Models/DeepSeek/DeepSeek-V4.md` |
| PI (2023, arXiv:2306.15595) | 위치를 L/L'로 압축해 회전각을 학습 범위 안으로, 짧은 미세조정 | R 3절 12행, V `Architectures/Positional-Encoding/Position-Interpolation.md` |
| NTK-aware (2023, bloc97 Reddit 게시글) / Dynamic NTK (2023, emozilla Reddit 게시글) | 위치 대신 base를 키워 고주파는 거의 유지·저주파만 확장, Dynamic은 현재 길이에 맞춰 scale 갱신 | YaRN 원문(arXiv:2309.00071) §1·Appendix A.2와 References: NTK-aware b′ = b·s^{|D|/(|D|−2)}, Dynamic s = max(1, l′/L) |
| ABF (2023, arXiv:2309.16039) | 장문맥 연속 사전학습에서 RoPE base 10K → 500K | R 3절 14행, V `Training/Methods/Pre-Training/Long-Context/Effective-Long-Context-Scaling-of-Foundation-Models.md` |
| YaRN (2023, arXiv:2309.00071) | 파장 대 문맥 비 r(d)에 따라 고주파 외삽·저주파 보간·중간 ramp(NTK-by-parts), attention 온도 √(1/t) | R 3절 15행, V `Architectures/Positional-Encoding/YaRN.md` |
| NoPE (2023, arXiv:2305.19466) | decoder-only는 causal mask만으로 순서를 앎, 위치 인코딩 없이 길이 일반화가 더 나음(약 107M 규모) | R 3절 21행, V `Analysis/Attention-Mechanisms/The-Impact-of-Positional-Encoding-on-Length-Generalization-in-Transformers.md` |
| Rope to NoPE (2025, arXiv:2501.18795) | sliding-window RoPE 층 + full-attention NoPE 층, QK-Norm이 장문맥 검색을 해친다고 보고 | R 3절 22행, arXiv 원문 |
| Llama 4 iRoPE (2025, Meta 블로그·HF 블로그) | 4층마다 1층 NoPE full attention, 나머지 8K chunked RoPE, NoPE 층에만 온도 조정, Scout는 RoPE 층에 q·k RMSNorm. 층 구성·온도·RMSNorm의 출처는 HF 블로그 "Welcome Llama 4 Maverick & Scout"이고 Meta 블로그에는 없음 | R 3절 25행, HF 블로그 원문 |
| Kimi Linear NoPE MLA (2025, arXiv:2510.26692) | KDA가 위치 감쇠를 맡아 MLA 층 전부 NoPE | R 3절 26행, V `Architectures/Attention/Subquadratic-Linear/Kimi-Linear-An-Expressive-Efficient-Attention-Architecture.md` |
| Attention Entropy Collapse (2023, arXiv:2303.06296) | logit spectral norm이 커지면 attention entropy 하한이 지수로 떨어지고, entropy 붕괴는 발산과 함께 관찰됨(인과는 원문 §5가 불분명하다고 씀), σReparam 제안 | R 3절 31행, arXiv 원문 |
| QK-Norm (2020, arXiv:2010.04245 / ViT-22B 2023, arXiv:2302.05442) | Henry et al.: ℓ2 정규화 + 학습 스칼라 g로 logit을 [−g, g]에 묶음. ViT-22B: LN(q)·LN(k)ᵀ로 약 8B 모델의 발산(수천 step 뒤)을 막음. gain 1이면 |q̂·k̂| ≤ d_h(직접 유도, 각주에 가정 표시) | R 3절 32행, arXiv 원문 |
| Gemma 2 softcap (2024, arXiv:2408.00118) | logit을 cap·tanh(x/cap)로 압축. 원문에 동기와 ablation 없음(Bello 2016 인용뿐). Gemma 3(arXiv:2503.19786 §2)이 QK-norm으로 교체 | R 3절 34행, V `Models/Google/Gemma-2.md` |

## 서사 표

논문별 다섯 박자와 칸마다의 원문 근거 위치는 같은 폴더의 `narrative.md` 2절에 있고, 2026-12-22 PDF 대조 결과는 그 파일 6절에 있습니다. 서사 표에 없는 동기는 화면에 쓰지 않습니다.

## 비교

없음

## 결정과 남은 일

- 대화에서 정한 것: 계보 deck은 하나씩 순서대로 만든다. 앞 deck 넷이 승인됐고 그 피드백은 PRINCIPLES.md에 있다. 이 deck의 묶음과 QK-Clip 이동은 사용자가 2026-12-21에 승인했다.
- 미확인(화면에 그 주장이 있을 때만 각주에 짧게): 조사 파일 5절의 미확인 사항(BLOOM·MPT의 ALiBi 채택, Phi-3의 LongRoPE 등).

## 참고

- 조사 파일: R
- 공통 원칙과 앞 deck: `../PRINCIPLES.md`, `../01-kv-sharing-compression/`, `../02-sparse-attention/`, `../03-linear-attention-ssm/`, `../04-hybrid/`
