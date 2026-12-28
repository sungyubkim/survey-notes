# 인수인계: deck-html, Safety post-training 데이터(Red Teaming에서 2026년 정책 문서 보상과 self-play까지)

## 산출물

- 종류: deck-html
- 저장 경로: 이 brief와 같은 폴더(`series/data/decks/15-safety/`)에 `deck.src.js`, `deck.js`, `deck.html`, 렌더 묶음 `render/`를 둡니다. deck 제목은 "Safety Post-Training Data", 날짜는 2026-12-22입니다.
- 독자: 사용자 본인(LLM post-training 연구자). 발표 없이 혼자 넘겨 보는 학습용 레퍼런스입니다.
  - 이미 아는 것: 앞 deck들의 서사 표기, 축 띠, 변화 장, 통제 비교 읽기. jailbreak, ASR, XSTest, 과잉 거부, prompt injection도 압니다.
  - 이 deck에서 익힐 것: 안전 데이터가 무엇을 두고 경쟁했는지입니다. 경쟁 지점은 다섯 가지입니다.
    - 실제 공격 분포를 얼마나 덮는가
    - 거부해야 할 요청과 겉보기만 위험한 요청을 어떻게 대조하는가
    - 감독 신호를 사람 라벨에서 정책 문서로 어떻게 옮기는가
    - 거부 말고 어떤 응답 형태를 가르치는가
    - 위협 모델을 prompt injection과 agent 행동까지 넓히는가
- goal:
  1. 계보도로 갈래들이 어떻게 이어지는지 설명하고, 화살표마다 무엇이 막혀 다음 데이터로 넘어갔는지 말할 수 있다. 갈래는 narrative.md의 다섯 갈래를 따른다.
     - 사람 red team과 라벨 분해: Red Teaming → BeaverTails → PKU-SafeRLHF
     - 유해·무해 대조 합성: WildTeaming+WildGuard, CoCoNot
     - 정책 문서 기반 보상: RBR, Deliberative Alignment → STAR-1, Safe-Completions
     - self-play: Self-RedTeam
     - prompt injection·agent: SecAlign, AgentAlign
  2. 핵심 데이터마다 ①②④⑤를 말하고, 6개 차별점 축 중 무엇을 깊게 팠는지 말할 수 있다. 축은 공격 분포 커버리지, 경계 대조, 라벨 분해, 감독 신호 원천, 응답 형태, 위협 모델 확장이다.
  3. 통념을 뒤집은 결과 셋을 조건과 함께 말할 수 있다.
     - STAR-1: 같은 R1-Distill-Qwen-7B에서 1K 데이터가 93.3%, SafeChain 40K가 70.6%. 단, 추론 모델에 한정되고 XSTest 과잉 거부는 따로 남는다.
     - 무해 대조: 무해 대조 데이터를 빼면 적대 무해 요청 거부율이 54.4%, 넣으면 1.6%(WildJailbreak). CoCoNot의 감소폭은 2.3%p로 작다.
     - Self-RedTeam: 정적 공격으로 학습한 방어자보다 WildJailbreak 적대 ASR이 0.505에서 0.372로 내려간다.
  4. 2026년 12월에 안전 데이터를 고른다면 공개 recipe(Tulu 3, Olmo 3)가 무엇을 쓰고 프런티어 모델이 무엇을 바꿨는지 답할 수 있다.
- 결론:
  - 안전 데이터는 사람이 직접 공격한 다중 턴 red team 대화에서 출발했다.
  - 그다음 유해성과 유용성 라벨을 나눈 선호 데이터(BeaverTails, PKU-SafeRLHF)를 거쳐, 유해·무해 요청을 대조 쌍으로 묶은 합성 데이터(WildJailbreak, CoCoNot)로 넘어갔다.
  - 2024년 말부터 프런티어 모델은 고정 정답 응답 대신 정책 문서를 읽는 judge가 보상을 주는 방식으로 옮겨 갔다(RBR, Deliberative Alignment, Safe-Completions). 이 흐름을 적은 공개 데이터로 재현한 것이 STAR-1이다.
  - self-play 공격·방어(Self-RedTeam)와 prompt injection·agent 안전(SecAlign, AgentAlign)은 별도 갈래로 자리 잡았다.
  - 공개 recipe의 표준은 WildGuardMix·WildJailbreak·CoCoNot을 SFT와 DPO에 섞는 구성이다.
- 함께 넘길 대상: 목적은 정보 전달(본인 학습용 레퍼런스)

### 구성 지침

- 시리즈 공통 원칙 `series/data/decks/PRINCIPLES.md`를 모두 따르되, "## 논문 서사" 절이 우선합니다.
- 구성 예시는 `../12-writing/`과 `../11-long-context/`입니다. `flowC`는 07에서 고친 판을 씁니다.
- 축 띠는 6칸이며 칸 이름은 공격분포·대조·분해·신호·응답·위협입니다.
- 동기 장은 독립 장으로 나눕니다. 화면에는 위험한 내용을 구체적으로 쓰지 않고, 추상화한 장난감 예시만 씁니다.
  - ① 정적 데이터는 새 공격 전술을 덮지 못합니다.
  - ② 겉보기만 위험한 무해 요청까지 거부하는 과잉 거부(예: "프로세스를 kill하는 법")
  - ③ 거부 하나만 가르치면 유용성이 떨어집니다. 거부, 안전한 부분 답변, 도움 세 응답 형태를 비교합니다.
- 갈래와 화살표는 narrative.md 계보 절을 따릅니다. 정책 문서 기반 보상 갈래는 파란색으로 그립니다.
- 단독 장은 추천 후보 셋입니다(사용자 방침: 추천만). 조건부 후보(Safe-Completions, RBR)는 각 논문 장 안에 단서와 함께 둡니다.
  - STAR-1
  - 무해 대조: WildJailbreak와 CoCoNot을 묶어 한 장
  - Self-RedTeam
- 데이터 규모를 공개하지 않은 Deliberative Alignment와 Safe-Completions는 규모 카드에 "규모 비공개"라고 적습니다.
- 장 구성은 narrative.md의 장 구성 제안을 기본으로 합니다(42장 안팎).
- 채택 현황과 2026 후보는 R의 해당 절을 씁니다. Tulu 3·Olmo 3 보고서와 HF 카드는 서사 표 단계에서 열지 않았으므로 사실 검증에서 대조합니다.
- 범위 밖 항목은 한 줄 안내로 넘깁니다. helpfulness 선호는 14, 사실성·기권은 16, tool·agent 일반은 06, 혼합은 17 deck입니다.

## 사실

경로 약어: R = `../../research/15-safety.md`(조사 파일), N = `./narrative.md`(서사 표, 2026-12-22 원문 대조)

| 사실 | 값과 조건 | 얻은 방법 |
|---|---|---|
| 결론·범위·차별점 축 | R 결론·범위·축 절 | R |
| 핵심 논문 ①②④⑤ | N 1절, 근거 없는 칸 0. BeaverTails·PKU는 따로 셈 | N, arXiv HTML |
| 계보 연결 | N 계보 절 | N |
| STAR-1 단독 장 | 같은 R1-Distill-Qwen-7B에서 1K 93.3% 대 SafeChain 40K 70.6%. 추론 모델 한정, XSTest 과잉 거부 별도 | N 3절 |
| 무해 대조 단독 장 | WildJailbreak: 무해 대조를 빼면 적대 무해 거부율 54.4%, 넣으면 1.6%. CoCoNot 감소폭 2.3%p | N 3절 |
| Self-RedTeam 단독 장 | 정적 공격으로 학습한 방어자 대비 WildJailbreak 적대 ASR 0.505 → 0.372. WildJailbreak 26K를 시드로 씀 | N 3절 |
| 핵심 논문 규모·파이프라인 | R 핵심 표와 상세. 단 N이 지적한 R 오류 20곳은 N을 따릅니다. 예: Red Teaming은 다중 턴입니다. RBR 가중치는 합성 비교 데이터로 맞춥니다. Deliberative Alignment는 RBR을 인용하지 않습니다. Self-RedTeam은 정적 데이터를 시드로 씁니다. SSP는 Self-RedTeam을 인용하지 않습니다. LIS의 2.4K는 safety 1.2K와 과잉 거부 1.2K이고, "낫다"는 F1 기준입니다 | R, N |
| 채택 현황·2026 후보 | R의 해당 절. 사실 검증에서 원문(Tulu 3, Olmo 3, HF 카드 포함) 대조 | R, 각 원문 |

## 비교

없음

## 결정과 남은 일

- 대화에서 정한 것: 07 brief와 같습니다. 논문 서사 원칙, 보호 문장, 단독 장은 추천만, 파란색 예외, R 오류는 deck 작업 중 R에서도 고칩니다.
- 미확인: 채택 현황 수치와 2026 후보의 ①②.

## 참고

- 조사 파일 R, 서사 표 N
- 시리즈 공통 원칙과 앞 deck: `../PRINCIPLES.md`, `../01-math/`~`../14-preference-reward/`
