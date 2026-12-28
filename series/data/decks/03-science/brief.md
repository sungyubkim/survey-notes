# 인수인계: deck-html, Science post-training 데이터(MAmmoTH2에서 2026년 rubric·agentic 과학 환경까지)

## 산출물

- 종류: deck-html
- 저장 경로: 이 brief와 같은 폴더(`series/data/decks/03-science/`)의 `deck.src.js`, `deck.js`, `deck.html`, 렌더 묶음 `render/`. deck 제목은 "Science Post-Training Data", 날짜는 2026-12-21
- 독자: 사용자 본인(LLM post-training 연구자). 발표 없이 혼자 넘겨 보는 학습용 레퍼런스. 앞 deck 둘(Math, Competitive Code Post-Training Data)을 봤으므로 RLVR, pass rate 기반 난도 선별, 오염 제거, 축 띠·변화 장 표기를 안다. 이 deck은 "정답 검증이 수학·코드보다 어려운 과학에서, 질문과 정답을 어디서 얻고 어떻게 채점하는가"를 익힌다
- goal:
  1. 웹 문답 회수(MAmmoTH2)에서 출발해 2025년 세 원천 갈래(교재 추출 SCP-116K, 사전학습 문서 역번역 NaturalReasoning, GPQA형 합성 Nemotron-Science)로 갈라지고, RL용 짧은 정답과 모델 verifier(WebInstruct-verified), 교과서 근거 정제(MegaScience)를 거쳐 2026년 실패 주도 합성(Logics-STEM), 빈칸 객관식 변환(Golden Goose), 검증형·서술형 분리와 rubric(Dr. SCI)까지 온 흐름을 계보도로 설명할 수 있다
  2. 핵심 데이터 9개 각각이 5개 차별점 축(질문 원천, 정답 근거, 검증 가능성과 답 형식, 난이도 선별, 오염·중복 제거) 중 어느 축을 깊게 팠고, 앞 데이터의 어떤 한계 때문이었는지 말할 수 있다
  3. 과학 문항의 답 형식(객관식, 짧은 정답, 서술형)마다 어떤 채점기(규칙, 모델 verifier, rubric)를 쓰는지와 각각의 위험(객관식 추측, verifier 오판, rubric 비용)을 말할 수 있다
  4. 2026년 12월에 과학 SFT·RL 데이터를 고른다면 공개 recipe(Nemotron 3 Nano·Ultra, Nemotron-Cascade 2, OpenThoughts3, Olmo 3)가 실제로 무엇을 쓰는지, 그리고 2026년 하반기에 질문 원천이 논문으로, 형식이 agentic sandbox로 넓어지는 흐름(SPARK, K2-Horizon)을 답할 수 있다
- 결론: 과학 데이터는 수학·코드보다 정답 검증이 어려워 "질문과 정답을 어디서 얻는가"를 두고 계보가 갈렸다. 웹 문답 회수에서 시작해 교재 추출, 문서 역번역, GPQA형 합성이 나란히 나왔고, 2025년 중반 RL용 짧은 정답과 모델 verifier(WebInstruct-verified), 교과서 원문 근거 정제(MegaScience)가 공용 원천이 됐다. 2026년에는 검증형과 서술형을 나눠 서술형에 rubric을 붙이는 설계(Dr. SCI)가 기본이 됐고, 하반기에는 논문을 원천으로 쓰고 프로그램 verifier가 붙은 agentic 과학 과제로 넓어지고 있다. 공개 recipe의 표준은 GPQA형 합성 객관식과 교과서·웹 추출 문답으로 SFT, 객관식이나 짧은 정답으로 RLVR이다
- 함께 넘길 대상: 목적은 정보 전달(본인 학습용 레퍼런스)

### 구성 지침

- 시리즈 공통 원칙 `series/data/decks/PRINCIPLES.md`를 모두 따릅니다. 특히 2026-12-21에 추가된 규칙 둘을 지킵니다. 하나는 장 구성 5번입니다. 결과 수치를 보이는 장은 "그래서 무엇을 하라는가"를 원인에서 대응까지 그 장 안에 둡니다. 다른 하나는 구축 장 제목에 규모와 핵심 결과를 함께 담는 규칙입니다. 구현은 `../02-competitive-code/deck.src.js`(최신 헬퍼, `ns()` 포함)와 `../01-math/deck.src.js`를 가져다 쓰고, 두 deck의 deck.html과 render/를 열어 수준을 확인합니다.
- 축 띠 칸 이름(5칸): 원천·근거·형식·난도·오염. 조사 파일 R의 축 번호 1~5에 대응합니다.
- 동기 장(독립 장으로 나눔):
  - ① 과학 정답은 표현이 다양해 규칙 매칭이 실패합니다. 같은 물리량을 단위나 유효숫자만 다르게 쓴 답 예시를 보입니다.
  - ② 서술형 과학 문제는 참조 답과 대조할 수 없습니다. 기전 설명형 질문 예시를 보입니다.
  - ③ 과학 문항은 수학보다 적고 원천이 흩어져 있습니다. 웹, 교과서, 논문, 합성으로 나뉘는 원천 지도를 보입니다.
- 갈래 순서와 변화 장의 왼쪽 원천: 출발점(MAmmoTH2) → 원천 갈래(SCP-116K → NaturalReasoning → Nemotron-Science) → 검증·정제 갈래(WebInstruct-verified → MegaScience) → 2026(Logics-STEM → Golden Goose → Dr. SCI). 변화 장 왼쪽에는 그 데이터가 실제로 가공한 원천을 둡니다(PRINCIPLES 규칙). 예를 들면 다음과 같습니다.
  - WebInstruct-verified: MAmmoTH2의 웹 문항
  - Dr. SCI: 원천 넷(WebInstruct-Verified, NaturalReasoning, MegaScience, RaR-Science)을 통합한 문항
  - Golden Goose: MegaScience 서술형 교과서 문답(원문 §2.2.1)
- 답 형식·채점기 정리 장 한 장(goal 3): 객관식(규칙, 추측 위험) / 짧은 정답(모델 verifier, WebInstruct-verified) / 서술형(rubric, Dr. SCI의 Essential·Important·Optional·Pitfall)을 같은 틀로 비교합니다.
- 결과 수치 장의 "그래서 무엇" 예:
  - MegaScience 오염 제거에서 Nemotron-Science(708.9K 판) 약 164K개가 벤치마크 의역으로 제거된 사실 → GPQA형 합성 데이터는 처음 검사한 벤치마크보다 범위를 넓혀 임베딩 검색과 LLM 판정으로 오염을 다시 확인한 뒤 씁니다.
  - Dr. SCI가 8회 모두 맞힌 413K개를 제거한 사실 → 공개 과학 세트에는 쉬운 문제가 많으므로 RL 전에 목표 모델의 rollout으로 거릅니다.
  - Logics-STEM의 오답 수집에 평가 세트를 쓴 점 → 평가 세트와 분리한 진단 세트를 씁니다.
- 채택 현황: Nemotron 3 Nano(Nemotron-Science-v1, RL MCQA·OpenQA 135K), Nemotron-Cascade 2(과학 SFT 2,717,163, RL에서 MCQA 55%), OpenThoughts3(과학 100K), Olmo 3(별도 과학 RL 없음, Multi-Subject RLVR 7,106), MegaScience 혼합 구성 막대입니다. Nemotron-Cascade 2는 HF 카드와 논문의 서술이 다르다는 단서를 각주에 적습니다.
- 남은 문제 장: 두 묶음입니다.
  - 논문을 원천으로 쓰는 갈래: SPARK, WildSci
  - agentic 과학 환경: K2-Horizon의 9,220 sandbox 과제와 세 gate, Feynman-0 Flash
  - P1(소수 고난도 문제와 규칙 검증)과 BioAlchemy(주제 분포 정렬)는 한 줄씩 언급합니다.
- 범위 밖: 수학은 01 deck, 과학 코딩은 02 deck, 도메인 혼합(GURU, Webscale-RL)은 17 deck, rubric 일반론(RaR)과 verifier 모델은 14 deck 몫이라 각각 한 줄 안내로 넘깁니다.

## 사실

경로 약어: R = `series/data/research/03-science.md`(조사 파일, 2026-12-21 2차 웹 조사로 원문 대조 완료). R에서 `[v]`가 붙은 내용(NaturalReasoning 파이프라인, Logics-STEM 파이프라인)은 arXiv 원문으로 다시 대조하고, 원문에서 찾지 못하면 "검증 불가"로 판정합니다.

| 사실 | 값과 조건 | 얻은 방법 |
|---|---|---|
| 결론·계보 요약 | 원천 갈래 분기, 검증형·서술형 분리, 하반기 논문·agentic 확장 | R 5줄 |
| 차별점 축 5개 | 정의와 경쟁 지점 | R 13~19줄 |
| MAmmoTH2 (2024, 2405.03548) | 웹 코퍼스에서 자연 발생 지시 10M 회수, 회수 → 추출 → 정제 | R 25·39~43줄, arXiv |
| SCP-116K (2025, 2501.15587) | 필터 뒤 문제 116,756, GPT-4o 검증 문제-풀이 쌍 43,000, 원천 학술 문서 6.69M → 467, 교육 자료 자동 추출 파이프라인. MegaScience가 벤치마크 중복 약 19K건 발견, 최종 혼합에서 제외 | R 26·45~49줄, arXiv, 2507.16812 |
| NaturalReasoning (2025, 2502.13124) | 2.8M 질문(공개 1.15M), DCLM-baseline·FineMath 문서, Llama-3.3-70B-Instruct 역번역, 공개본 중 210K에 참조 답 없음(Dr. SCI 지적) | R 27·51~55줄, arXiv, HF 카드, 2602.08321 |
| Nemotron-Science (Llama-Nemotron 2505.00949 → v1) | Post-Training Dataset 33,011,757 중 science 708,920(2.1%, HF 카드 v1.1). 원문 과학 데이터는 Nemotron-4-340B 주제 → Qwen2.5 객관식 → DeepSeek-R1 trace. v1(2025-12) = MCQA 174,155 + RQA 52,179 = 226,334, GPQA 주제를 본뜬 문항에 GPT-OSS-120B trace. MegaScience는 v1이 아닌 708.9K 판을 검사해 약 164K 제거 | R 28·57~61줄, HF 카드 2종, 2507.16812 |
| WebInstruct-verified (General-Reasoner, 2025, 2505.14652) | 약 230K, 원 페이지로 되짚어 사람 답 없는 항목 제거, Gemini-1.5-Pro 짧은 답 선별, Gemini-2.0-Flash 후보 8개로 모두 틀림·모두 맞힘 제거(논문 §3.1과 카드가 같음), 답 유형 11종·분야 16개, 생성형 모델 verifier | R 29·63~67줄, arXiv, HF 카드 |
| MegaScience (2025, 2507.16812) | 교과서 약 12.8k권, 4,096-token chunk, raw 945,683, MinHash 0.6, DeepSeek-V3 정제, BGE top-5 + LLM 의역 판정 오염 제거, TextbookReasoning 651,840, 혼합 1,261.5k = NaturalReasoning 436.4K + Nemotron-Science 173.3K + TextbookReasoning 651.8K, 원천별 선별법 | R 30·69~74·128줄, arXiv |
| Logics-STEM (2026, 2601.01562) | SFT 10M 규모, 실패 주도 2단계, 오답 질문으로 문서 30개 검색 후 문서마다 QA 2개 합성, 두 답이 일치하면 고신뢰 샘플·어긋나면 다수결 답으로 hard example(최종 약 30K QA, §4.2.3), 오답 수집에 평가 세트 사용 | R 31·76~80줄, arXiv |
| Golden Goose (2026, 2601.22975) | 서술형 문답(MegaScience 교과서 문답·AoPS-Instruct·rStar-Coder)과 보안 웹 텍스트의 핵심 추론 단계를 9지선다 빈칸으로, GooseReason 0.7M+(수학·프로그래밍·과학 합계, 도메인별 수 미공개), 1.5B·4B-Instruct가 15개 벤치마크 전반에서 같은 크기 모델 중 최고(벤치마크마다 SOTA라는 뜻은 아님) | R 32·82~87줄, arXiv |
| Dr. SCI (2026, 2602.08321) | 원천 넷 통합, Qwen3-32B rollout 8개로 난이도, 8회 모두 맞힌 413K 제거 뒤 최종 8과목 1,006,701 = 검증형 461K + 서술형 545K(제거 비율 약 29%), o3가 서술형마다 rubric 7~20개(평균 14.5) Essential·Important·Optional·Pitfall, Dr.SCI-4B-think GPQA-Diamond 63.2 대 o1-mini 60.0, 공식 공개 여부 미확인 | R 33·89~94줄, arXiv |
| Nemotron 3 Nano 채택 | Nemotron-Science-v1 선별 예제, GPT-OSS-120B Python 도구 trace, RL MCQA·OpenQA 135K | R 122줄, HF 카드, arXiv 2512.20848 |
| Nemotron-Cascade 2 채택 | HF 카드 과학 SFT 2,717,163(Cascade-1-SFT·Nemotron-Science-v1 prompt). 논문 본문은 1.4M + 1.3M으로 적음. Multi-domain RL MCQA 55%·tool calling 30%·structured output 15% | R 123줄, HF 카드, arXiv 2603.19220 |
| OpenThoughts3 채택 | 과학 출처 StackExchange-Physics, OrganicChemistry-PDF, 질문당 16개, 과학 100K | R 125줄, arXiv 2506.04178 |
| Olmo 3 Think RL 7B 채택 | 별도 과학 RL 없음, 일반 RLVR 20,636 안에 Multi-Subject RLVR 7,106 | R 126줄, HF Dolci-Think-RL-7B 카드 |
| SPARK (2026, 2608.30214) | 논문 코퍼스 10개 분야, claim-evidence-derivation skeleton, 네 관점 과제, Spark-234K | R 98줄, arXiv |
| K2-Horizon AI for Science (2026, 2611.21003 5.12절) | sandbox 과제 9,220, 세 gate(참조 해답 통과와 빈·오답·잘린 답 probe 0점, reward hacking 감사, 다른 모델 검토), pass@4 난이도(hard 65%), Socratic 대화 565,699 | R 99줄, arXiv |
| Feynman-0 Flash (2026, 2612.07814) | 물리 연구 과제를 프로그램 테스트 보상으로 agentic RL, 다른 분야로 전이, 과제 수·공개 여부 미확인 | R 100줄, arXiv |
| P1 (2025, 2511.13612) | 물리 문제 5,065(품질 관리 전 6,516), 규칙 verifier 보상, IPhO 2025 금메달 수준 | R 105줄, arXiv |
| WildSci (2026, 2601.05567) | 동료 심사 논문에서 객관식 합성, HF 56,841행 | R 103줄, arXiv, HF 카드 |

## 비교

없음

## 결정과 남은 일

- 대화에서 정한 것(2026-12-21):
  - Math와 Competitive Code deck이 승인됐다. 시리즈 공통 원칙(PRINCIPLES.md)을 따른다.
  - 02 deck 승인 과정에서 사용자가 "TACO로 GRPO하면 성적이 떨어진다는데 그래서 어쩌라는 거야?"라고 지적했다. 그래서 결과 수치를 보인 장마다 원인과 대응을 그 장 안에 두는 규칙이 원칙에 추가됐다. 이 deck이 그 규칙을 처음부터 적용하는 deck이다.
  - 선정 기준: 계보의 전환점이거나 2026년 12월에 실제로 쓰이는 데이터. MAmmoTH2와 SCP-116K는 전환점이라 남긴다.
  - deck은 하나씩 차례로 만들고 deck마다 사용자 승인을 받는다.
- 미확인(화면에 그 주장이 있을 때만 각주에 짧게): Nemotron-Science-v1 RQA 생성 세부, Golden Goose 도메인별 수, Logics-STEM 세부(vault 근거), Dr. SCI 공개 여부, Nemotron-RL-Science-v1 생성 방법, Spark-234K 교사, Feynman-0 과제 수(R 131~141줄).

## 참고

- 조사 파일: R
- 시리즈 공통 원칙과 앞 deck: `../PRINCIPLES.md`, `../01-math/`, `../02-competitive-code/`
- 시리즈 조사 지침과 사용자 결정: `../../research/BRIEF.md`
