# 인수인계: deck-html, Competitive Code post-training 데이터(CodeContests에서 2026년 합성 과제·실행 환경까지)

## 산출물

- 종류: deck-html
- 저장 경로: 이 brief와 같은 폴더(`series/data/decks/02-competitive-code/`)의 `deck.src.js`, `deck.js`, `deck.html`, 렌더 묶음 `render/`. deck 제목은 "Competitive Code Post-Training Data", 날짜는 2026-12-21
- 독자: 사용자 본인(LLM post-training 연구자). 발표 없이 혼자 넘겨 보는 학습용 레퍼런스. 앞 deck(Math Post-Training Data)을 봤으므로 SFT trace 증류·RLVR·pass rate·zero-advantage 같은 개념과 이 시리즈의 축 띠·변화 장 표기를 안다. 이 deck은 "코드 데이터는 테스트 스위트가 곧 verifier라서 무엇을 두고 경쟁했는가"를 익힌다
- goal:
  1. 대회 사이트 수집 묶음(CodeContests, TACO)에서 2025년 SFT 증류 갈래(OpenCodeReasoning)와 테스트 합성·검증 갈래(AceCoder, KodCode, rStar-Coder, HardTests, CodeContests+)로 갈라져 2026년 전부 합성(X-Coder)과 실행 환경 표준화(NVIDIA Gold-Medal)까지 온 흐름을 계보도로 설명할 수 있다
  2. 핵심 데이터 10개 각각이 5개 차별점 축(문제 출처와 규모, 테스트 정확도 TPR/TNR, 출력 정답 라벨링, 해답 trace 품질, RL 적합성) 중 어느 축을 깊게 팠고, 앞 데이터의 어떤 한계 때문이었는지 말할 수 있다
  3. "입력은 생성기·검증기 프로그램, 출력은 정답 코드나 다수 해답 합의"라는 2025년 이후 표준 테스트 합성 구조를 그림으로 설명할 수 있다
  4. 2026년 12월에 코드 SFT·RL 데이터를 고른다면 공개 recipe(Olmo 3, Nemotron 3 Nano, Nemotron-Cascade 2, DeepCoder)가 실제로 무엇을 쓰는지 답할 수 있다
- 결론: 경쟁 프로그래밍 데이터는 대회 사이트에서 문제와 정답 코드를 모은 묶음에서 출발해, 2025년 정답 trace를 대량 증류한 SFT 갈래와 RL 보상용 테스트를 합성·검증한 갈래로 갈라졌다. 2025년 하반기부터 경쟁의 중심은 문제 수가 아니라 테스트 정확도(정답 통과율 TPR, 오답 차단율 TNR)로 옮겨 갔고, 표준 해법은 LLM이 입력 생성기와 제약 검증기를 프로그램으로 쓰고 출력은 정답 코드나 다수 해답 합의로 붙이는 방식이다. 2026년에는 과제·해답·테스트를 전부 합성하는 쪽(X-Coder)과, 적은 수의 고난도 문제를 실행 환경으로 표준화해 RL하는 쪽(NVIDIA Gold-Medal, Nemotron-Cascade 2)이 공존한다
- 함께 넘길 대상: 목적은 정보 전달(본인 학습용 레퍼런스)

### 구성 지침

- 시리즈 공통 원칙 `series/data/decks/PRINCIPLES.md`를 모두 따릅니다. 그 파일이 가리키는 자매 시리즈 원칙 절도 함께 따릅니다. 구현은 파일럿 `../01-math/deck.src.js`의 헬퍼(축 띠, `chg()`, 흐름 상자, 규모 카드)를 가져다 쓰고, `../01-math/deck.html`과 `render/`를 열어 수준을 확인합니다.
- 축 띠 칸 이름(5칸): 출처·테스트·라벨·trace·RL. 조사 파일 R의 축 번호 1~5에 대응합니다.
- 동기 장(독립 장으로 나눔): ① 테스트가 부족하면 오답이 통과해 보상이 틀린다(작은 문제 하나와 오답 코드, 테스트 3개 대 테스트 많음), ② 기대 출력을 어디서 얻는가(정답 코드가 없는 합성 문제), ③ LLM이 테스트 입력을 직접 쓰면 제약을 깨는 무효 입력이 나온다(예: 그래프 문제에서 DAG 제약 위반). 숫자 예시는 작은 장난감 값을 쓰고, 논문 수치(CodeContests 원본 테스트 약 118만 개 중 약 79만 개만 validator 통과, rStar-Coder의 LLM 직접 생성 출력 라벨 정확도 12.7% 대 다수 해답 합의 96.8%)는 해당 구축 장에 둡니다.
- 갈래 순서: 출발점(CodeContests → TACO) → SFT 갈래(OpenCodeReasoning) → 테스트 합성 갈래(AceCoder → KodCode → rStar-Coder → HardTests → CodeContests+) → 2026(X-Coder → NVIDIA Gold-Medal).
- 변화 장 예: AceCoder는 기존 코드 지시 데이터의 샘플이 "LeetCode형 문제 + 테스트 + proxy 해답으로 거른 테스트"가 됨, rStar-Coder는 입력·출력 쌍 직접 생성이 "입력 생성기 + 다수 해답 출력 합의"로 바뀜, CodeContests+는 mutation 테스트가 "Generator-Validator agent가 쓴 testlib 생성기"로 바뀜, OpenCodeReasoning은 "실행으로 거른 해답만 남기기"를 하지 않는 쪽이 낫다는 결과(실행 필터 생략)를 흐린 단계로 표시합니다.
- NVIDIA Gold-Medal은 학습 코퍼스를 공개하지 않으므로 규모 카드에 "비공개(recipe 근거)"를 표시합니다.
- 채택 현황: Olmo 3 Think RL 7B의 코드 RLVR 21,385개 구성 막대, Nemotron 3 Nano(OpenCodeReasoning에서 22K 과제, unit test 50개 상한), Nemotron-Cascade 2(어려운 prompt 3.5K), DeepCoder-14B(24K), OpenThoughts3(코드 250K)입니다. DeepCoder는 블로그 근거라 각주에 표시합니다.
- 남은 문제 장: 2026 최신 후보 중 RobustTests·EvolveCoder(오답을 잡는 테스트를 공개 데이터로), MicroCoder·DRIVE·Nemotron-Cascade 2(적은 고난도 문제로 RL)를 두 묶음으로 둡니다. CodeScaler(테스트 대신 reward model)는 한 줄 언급입니다.
- 범위 밖: SWE·저장소 단위 과제는 04 deck, terminal은 05 deck, 도메인 혼합 비율은 17 deck 몫이라 각각 한 줄 안내로 넘깁니다.

## 사실

경로 약어: R = `series/data/research/02-competitive-code.md`(조사 파일, 2026-12-21 2차 웹 조사로 원문 대조 완료). R에서 `[v]`가 붙은 수치는 vault 노트에서 옮긴 값이므로 arXiv 원문으로 다시 대조하고, 원문에서 찾지 못하면 "검증 불가"로 판정합니다.

| 사실 | 값과 조건 | 얻은 방법 |
|---|---|---|
| 결론·계보 요약 | 두 갈래 분기, TPR/TNR로 경쟁 이동, 생성기·검증기 구조 | R 5줄 |
| 차별점 축 5개 | 정의와 경쟁 지점 | R 13~19줄 |
| CodeContests (2022, 2203.07814) | 문제·정답·오답 제출·테스트 묶음, 원본 13,610문제, mutation 추가 테스트, 원본 테스트 약 118만 개 중 약 79만 개만 validator 통과(CodeContests+ 보고) | R 25·40~42줄, arXiv 2506.05817 |
| TACO (2023, 2312.14852) | train 25,433 / test 1,000문제, 해답 최대 1.55M, 주제·알고리즘·기법·난이도 라벨. TACO 테스트로 GRPO 시 Qwen3-4B LiveCodeBench pass@1 38.48 → 36.95 | R 26·44~46줄, arXiv 2312.14852, 2505.24098 |
| AceCoder (2025, 2502.01718) | 87,149문제, 테스트 138만 개, GPT-4o-mini가 LeetCode형 문제·테스트 재작성, Qwen2.5-Coder-32B-Instruct proxy 해답으로 거름, 5개 미만이면 폐기, seed 124,006 | R 27·48~52줄, arXiv |
| KodCode (2025, 2503.02951) | 447K triplet(style 변환 168K 포함), GPT-4o 해답+pytest, 실행 통과와 100% branch coverage, 최대 10회 재시도. HF 카드 487,432행 | R 28·54~57줄, arXiv, HF 카드 |
| OpenCodeReasoning (2025, 2504.01943) | 수집 28,904 / 공개 28,319문제, 735,255샘플, R1 Python 해답, Codeforces 10,069문제·386,948샘플, SFT만으로 LiveCodeBench 61.8%, 실행 필터를 걸면 정확도 하락 | R 29·59~63줄, arXiv, HF 카드 |
| rStar-Coder (2025, 2505.21297) | 418K문제, 580K 해답, generate_test_input·validate_test_input, QwQ-32B 해답 16개 출력 합의, 출력 라벨 정확도 GPT-4o 직접 생성 12.7% 대 합의 96.8%(Table 5 Left) | R 30·65~69줄, arXiv |
| HardTests (2025, 2505.24098) | 26.6K문제, 입력 생성법 4종(직접 10개·랜덤 생성기 20회·출력 층화·HackGen), oracle 최대 8개 중 두 개가 90% 넘게 일치 시 출력 채택, special judge 필요 25.4%, precision 평균 +11.22pp, RL에서 38.48 → 39.42 | R 31·71~75줄, arXiv |
| CodeContests+ (2025, 2506.05817) | 13,610 → 11,690문제, Generator·Validator agent, testlib C++ 생성기, 10,166문제의 실제 제출 172만 건으로 TPR/TNR 측정, HQ 부분집합 RL로 LiveCodeBench avg@15 0.622 → 0.637 | R 32·77~81줄, arXiv |
| X-Coder (2026, 2601.06953) | 실제 과제·해답·테스트 미사용, 논문 SFT 200K·RL 40K 전부 합성, GitHub 공개 SFT 파일 376K, X-Coder-14B LiveCodeBench v5 67.5%·v6 63.4% | R 33·83~88줄, arXiv, GitHub |
| NVIDIA Gold-Medal (2026, 2609.02849) | 22,000문제 실행 환경 표준화, 약 4,000개 중 300초 초과 제외해 RL 3,219(train 2,847, val 372), DeepSeek-V4-Flash trace 1.2M SFT, IOI 2025 Score@1 SFT 21.7 → 46.7, RL 46.7 → 48.5, 학습 코퍼스 비공개 | R 34·90~94줄, arXiv |
| Olmo 3 Think RL 7B 채택 | 코드 RLVR 21,385 = AceCoder 10,107 + KlearReasoner Code 6,272 + SYNTHETIC-2 3,000 + Llama-Nemotron 2,006 | R 121줄, HF Dolci-Think-RL-7B 카드 |
| Nemotron 3 Nano 채택 | OpenCodeReasoning에서 RL 과제, unit test 50개 상한, 22K 과제, SFT는 같은 prompt에 DeepSeek-R1-0528 응답 | R 122줄, arXiv 2512.20848 |
| Nemotron-Cascade 2 채택 | Code RL 어려운 prompt 3.5K, 이진 실행 보상 | R 101·123줄, arXiv 2603.19220 |
| DeepCoder-14B 채택 | TACO-Verified 약 7.5K + SYNTHETIC-1 16K + LiveCodeBench 600 → 24K, KodCode·LeetCode는 too easy로 제외 | R 125줄, Together AI 블로그 |
| OpenThoughts3 채택 | 코드 출처 CodeGolf + OpenCodeReasoning, 질문당 16개 응답, 코드 250K | R 126줄, arXiv 2506.04178 |
| RobustTests (2026, 2608.24135) | near-correct 오답 코드에서 테스트 생성, `sid6/RobustTests`, Qwen3-32B RL LiveCodeBench +3%p | R 98줄, arXiv |
| EvolveCoder (2026, 2603.12698) | EvolveCoder-22k, 진화 후 pass@1 43.80 → 31.22, Qwen3-4B RL 평균 +4.2 | R 99줄, arXiv |
| MicroCoder (2026, 2603.07779) | 최신·고난도 실제 문제 다차원 난이도 필터, 300 step 안에 3배 향상 | R 100줄, arXiv |
| DRIVE (2025, 2511.06307) | 균일 대규모 단계 뒤 고난도 소수 집합에 큰 rollout 예산 | R 102줄, arXiv |

## 비교

없음

## 결정과 남은 일

- 대화에서 정한 것(2026-12-21):
  - Math 파일럿 deck이 승인됐고, 그 구성을 시리즈 공통 원칙(PRINCIPLES.md)으로 정리했다. 이 deck은 그 원칙을 처음 적용하는 deck이다.
  - 선정 기준: 계보의 전환점이거나 2026년 12월에 실제로 쓰이는 데이터. CodeContests·TACO는 전환점이라 남긴다.
  - 여러 deck에 걸치는 논문은 주 deck 한 곳에만 장을 둔다. OpenThoughts는 01 Math가 주 deck이므로 이 deck에서는 채택 현황에 이름만 둔다.
- 미확인(화면에 그 주장이 있을 때만 각주에 짧게): AlphaCode 논문 표의 split별 문제 수, NVIDIA Gold-Medal의 Hard 56.3%·self-improvement 17.3% 비율(넣지 않음), Nemotron-Cascade coding corpus의 원천 구성, DeepCoder 구성은 블로그 근거, AceCoder seed 출처(R 128~135줄).

## 참고

- 조사 파일: R
- 시리즈 공통 원칙과 파일럿: `../PRINCIPLES.md`, `../01-math/`
- 시리즈 조사 지침과 사용자 결정: `../../research/BRIEF.md`
