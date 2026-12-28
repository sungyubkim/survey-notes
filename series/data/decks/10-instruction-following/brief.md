# 인수인계: deck-html, Instruction Following post-training 데이터(AutoIF에서 2026년 rubric·지시 계층까지)

## 산출물

- 종류: deck-html
- 저장 경로: 이 brief와 같은 폴더(`series/data/decks/10-instruction-following/`)에 `deck.src.js`, `deck.js`, `deck.html`, 렌더 묶음 `render/`를 둡니다. deck 제목은 "Instruction Following Post-Training Data", 날짜는 2026-12-22입니다.
- 독자: 사용자 본인(LLM post-training 연구자)입니다. 발표 없이 혼자 넘겨 보는 학습용 레퍼런스로 씁니다.
  - 이미 아는 것: 앞 deck들을 봐서 서사 표기, 축 띠, 변화 장, 통제 비교 읽기를 압니다. IFEval, IFBench, RLVR, DPO도 압니다.
  - 이 deck에서 익힐 것: 제약 IF 데이터는 다음 세 가지를 두고 경쟁했습니다.
    - 제약 충족을 무엇으로 판정하는가(코드·LLM·rubric)
    - 학습 제약이 평가 제약 밖으로 일반화되는가
    - 제약만 맞추고 답을 망치는 reward hacking을 어떻게 막는가
- goal:
  1. narrative.md 2절의 다섯 갈래와 화살표 15개로 계보도를 설명할 수 있다. 각 화살표에서 앞 데이터의 어떤 한계가 다음 데이터의 문제가 됐는지 말할 수 있다.
     - 검증 코드 갈래: AutoIF → IFBench
     - 그 밖의 갈래: 제약 역추출·자연스러움, 제약 밀도, soft 제약·rubric, 지시 계층
  2. 핵심 데이터마다 ①②④⑤를 말하고, 6개 차별점 축 중 무엇을 팠는지 말할 수 있다. 축은 검증 가능성, 제약 분포 일반화, 제약 밀도·조합, 자연스러움, 보상 해킹 저항성, 대화 구조다.
  3. 통념을 뒤집은 결과를 조건과 함께 말할 수 있다. IFBench에서 Tülu 3 8B는 IFEval 82.4, IFBench 28.9다. 단, IFBench는 어려운 제약을 일부러 골랐다. 그리고 제약 충족 보상만 주면 응답 품질이 떨어진다는 관찰이 여러 원문에 반복해 나온다.
  4. 2026년 12월에 IF 데이터를 고른다면 공개 recipe가 무엇을 쓰는지 답할 수 있다.
- 결론:
  - 제약 IF 데이터는 복잡 제약 SFT(Conifer)에서 출발했다. 이후 지시마다 검증 코드를 붙이는 방식(AutoIF)과, 응답에서 제약을 거꾸로 뽑는 방식(CRAB)으로 갈렸다.
  - Tulu 3가 IFEval 제약 RLVR을 recipe에 넣은 뒤로는 검증 함수가 붙은 프롬프트가 기본 단위가 됐다.
  - IFBench는 학습 제약에 과적합해 새 제약으로 일반화하지 못하는 문제를 수치로 보였고, 학습 전용 제약을 공개했다.
  - 2025년 하반기부터 2026년까지는 soft 제약 검증, checklist와 전문가 rubric, 지시 우선순위로 범위가 넓어졌다.
  - 제약 충족만 보상하면 응답 품질이 떨어진다. 그래서 2026년 표준은 hard 제약 verifier 보상에 품질 보상을 결합한다.
- 함께 넘길 대상: 목적은 정보 전달(본인 학습용 레퍼런스)

### 구성 지침

- 시리즈 공통 원칙 `series/data/decks/PRINCIPLES.md`를 모두 따르되, "## 논문 서사" 절을 우선합니다.
  - 논문당 2~3장으로 쓰고, ①②는 첫 장에, ④⑤는 마지막 장 본문에 둡니다.
  - 제목은 "막힌 점 → 바꾼 것 → 통제 비교 결과"로 씁니다.
  - 통념 단독 장은 각 줄을 합니다체 서술어로 끝냅니다.
  - 계보도 화살표에는 라벨을 붙입니다.
- 구성 예시는 `../07-search-agent/`(`flowC` 상자 높이 60 판)와 `../06-tool-use/`입니다.
- 축 띠는 6칸입니다: 검증·일반화·밀도·자연·해킹·대화.
- 동기 장은 독립 장으로 나눕니다.
  - ① 제약 하나(예: "200단어 이하, 쉼표 없이")와 그것을 검사하는 코드 함수
  - ② soft 제약(예: "친근한 어조로")은 코드로 검사할 수 없다
  - ③ 제약만 맞추고 요청에 답하지 않는 응답(reward hacking)의 예
- 갈래와 화살표는 narrative.md 2절을 따릅니다. 다섯 갈래, 화살표 15개, 출발 노드의 출처 라벨을 반영하고, AutoIF → Tulu 3 화살표는 빼고 Tulu 3 노드에 출처 라벨을 붙입니다. soft 제약·rubric 갈래는 파란색으로 그립니다.
- Tulu 3 IF는 17 deck이 주 deck이므로 논문 장 없이 노드와 요약표에만 둡니다(①⑤ 한 줄). RLCF는 14 deck에서 옮겨 와 이 deck이 주 deck이며, 학습 방식은 DPO로 표기합니다.
- 단독 장은 추천 후보인 IFBench 하나입니다(사용자 방침: 추천만). 조건부 후보는 해당 장 안에 단서로 둡니다.
  - CALIF: 남은 문제 장에서 "제약 충족 27 → 45, 품질 4.5 → 3.0"으로 씁니다. IFBench §5와 Tulu 3 부록 B.4의 같은 관찰을 함께 적습니다.
  - RLCF: checklist가 제약 벤치에서는 앞서지만 AlpacaEval에서는 RM이 앞선다는 점을 씁니다.
  - Precision over Diversity: VerIF ablation과 반대 방향이라는 점을 씁니다.
- 장 구성은 narrative.md의 장 구성 제안을 기본으로 합니다(34장 안팎).
- 채택 현황은 R의 해당 절에서 가져옵니다. 2026 후보 중 StateIF, ImpRIF, LsrIF, MulDimIF의 ①②는 원문으로 확인한 뒤에 넣습니다.
- 범위 밖 항목은 한 줄 안내로 넘깁니다. 일반 SFT는 09, preference·rubric 일반론은 14, 혼합은 17 deck입니다.

## 사실

경로 약어: R = `../../research/10-instruction-following.md`(조사 파일), N = `./narrative.md`(서사 표, 2026-12-22 원문 대조)

| 사실 | 값과 조건 | 얻은 방법 |
|---|---|---|
| 결론·범위·차별점 축 | R 결론·범위·축 절 | R |
| 핵심 논문 ①②④⑤ | N 1절, 근거 없는 칸 0. ComplexConstraints의 ④는 "통제 비교 없음" | N, arXiv HTML |
| 계보 연결 | N 2절의 갈래 다섯, 화살표 15개, 생략을 권한 화살표 | N |
| IFBench 단독 장 | Tülu 3 8B의 IFEval 82.4 대 IFBench 28.9. 단서: IFBench는 어려운 제약을 일부러 골랐으므로 새로움과 난이도가 섞임 | N 3절, arXiv |
| 품질 하락 관찰 | CALIF: IF-RLVR 뒤 제약 충족 27 → 45, 품질 4.5 → 3.0. IFBench §5: 품질 7 → 6.4. Tulu 3 부록 B.4 | N 3절 |
| 핵심 논문 규모·파이프라인 | R 핵심 표와 상세. 단, N이 지적한 R 오류 14곳은 N을 따름. 예: RLCF는 DPO이고, Tulu 3·IFBench는 AutoIF를 인용하지 않으며, RECAST seed는 Tülu 3 Persona IF이고, VerIH ①은 "지시 충돌 없음" | R, N |
| 채택 현황·2026 후보 | R의 해당 절. 사실 검증에서 원문 대조 | R, 각 원문 |

## 비교

없음

## 결정과 남은 일

- 대화에서 정한 것: 07 brief와 같습니다.
  - 논문 서사 원칙을 따릅니다.
  - 보호 문장을 지키고, 단독 장은 추천 후보만 둡니다.
  - 파란색은 사용자 승인 예외입니다.
  - R의 오류는 deck 작업 중에 R에서도 고칩니다.
  - Tulu 3는 17 deck, RLCF는 이 deck이 주 deck입니다(사용자 결정 2026-12-21).
- 미확인: 2026 후보 4편의 ①②와 채택 수치. 원문으로 확인해야 합니다.

## 참고

- 조사 파일 R, 서사 표 N
- 시리즈 공통 원칙과 앞 deck: `../PRINCIPLES.md`, `../01-math/`~`../09-general-instruction/`
