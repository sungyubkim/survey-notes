# 인수인계: deck-html, Linear attention·SSM 계보(Linear Transformer에서 Gated DeltaNet-2까지)

## 산출물

- 종류: deck-html
- 저장 경로: 이 brief와 같은 폴더(`series/transformer/decks/03-linear-attention-ssm/`)의 `deck.js`, `deck.html`, 렌더 묶음 `render/`. deck 제목은 "Linear Attention / SSM"(사용자 결정, 2026-12-20: 제목에서 "계보"를 뺀다), 날짜는 2026-12-18
- 독자: 사용자 본인(LLM post-training 연구자). 발표 없이 혼자 넘겨 보는 학습용 레퍼런스. 표준 scaled dot-product attention, causal mask, KV cache, decode가 memory-bound인 이유, MHA/GQA는 안다. linear attention의 상태 순환, chunkwise 계산, delta rule, SSM 이산화, 각 방법이 앞 방법 대비 무엇을 바꿨는지는 이 deck으로 익힌다
- goal:
  1. 필수 15편이 어떤 순서로 갈라지고 합류했는지(커널 linear attention 갈래와 연속시간 SSM 갈래가 Mamba-2·GLA에서 한 식으로 합류) 계보도로 설명할 수 있다
  2. 각 방법이 통일 식 S_t = A_t S_{t-1} + W_t 의 어느 손잡이(전이 A_t, 쓰기 W_t, 상태 크기·계산 형식)를 바꿨는지 그림으로 말할 수 있다
  3. 2025~2026년에 프런티어 모델(Qwen3.5/3.8, Kimi K3, Nemotron 3)이 어느 변형을 채택했는지, 이 계보의 한계(연상 회상)가 hybrid로 이어지는 이유를 답할 수 있다
- 결론: linear attention과 SSM은 고정 크기 행렬 상태 하나로 O(N^2) 연산과 O(N) KV cache를 없애는 계보이며, Mamba-2·GLA 이후의 발전은 전이(스칼라 → 채널 → DPLR → 회전), 쓰기(더하기 → delta → erase·write 분리), 상태 크기·계산 형식(chunkwise, MIMO) 세 손잡이를 하나씩 돌린 결과이다. 2026년 말 프런티어 채택은 Gated DeltaNet(Qwen)과 KDA(Kimi K3), Mamba-2(Nemotron)이다
- 함께 넘길 대상: 목적은 정보 전달(본인 학습용 레퍼런스)

### 구성 지침

- 이 deck은 계보 deck 16개 중 파일럿이다. 여기서 정한 장 구성과 시각화 수준을 나머지 15개 deck이 틀로 따른다. 그래서 계보 deck에 공통으로 쓸 수 있는 구성을 택한다: 표지 → 결론 → 계보도(전체 지도) → 통일 표기와 손잡이 → 방법별 장(시간 순, 갈래별) → 손잡이 요약표 → 2026 채택 현황 → 한계와 다음 계보로의 연결 → 마무리.
- 장 수 제한은 없다. 학습용이므로 필수 15편마다 contribution을 보이는 그림이 최소 한 장 있어야 한다. 그림이 핵심이다. 한 장짜리 텍스트 카드로 논문을 요약하는 것으로 끝내지 않는다. 시각화 아이디어는 아래 사실 표와 조사 파일의 "시각화 아이디어" 열을 바탕으로 1920x1080 무대에 맞게 SVG·블록 도식으로 다시 그린다.
- 시각화 수준의 기준: 원리를 SVG 도식으로 직접 그리고, 한 장에 메시지 하나, 앞 방법과 바뀐 부분만 색으로 강조한다.
- 시각화 원칙(사용자 피드백, 2026-12-19). 1차 파일럿은 한 시점의 정지 단면만 보여서 "토큰이 여러 개일 때 어떻게 되는지"와 "그림이 무엇을 뜻하는지"가 드러나지 않는다는 지적을 받았다. 모든 방법 장에 아래를 적용한다.
  - 시간축: 상태·cache·감쇠·쓰기 규칙은 토큰 여러 개(t=1…6 정도)에 걸친 변화로 보인다. 토큰이 하나씩 들어오는 과정은 순서대로 보여야 이해되므로 단계(`steps`)로 넘긴다.
  - 구체 예시: 추상 격자 대신 작은 장난감 예시(예시 문장 토큰, d_k=4 같은 작은 차원, 실제 숫자 값)를 쓴다. 값이 예시라는 것은 각주에 밝힌다.
  - 그림의 의미: 그림 머리에 "이 그림이 답하는 질문"을 적고(예: "t=12에서 과거 토큰 j가 채널 i에 얼마나 남아 있나"), 축·색·화살표의 의미를 그림 안에 라벨로 단다.
  - 디테일과 완성도: 데이터 흐름(누가 누구를 읽고 쓰는지)을 화살표로, 텐서 shape를 상자 옆에 적는다. 기준 deck 두 개보다 단조롭지 않게 한다.
  - 각주로 밀어낸 그림(RetNet 세 계산 형태, S4 HiPPO·상태 shape, KDA a=b=k 결속 효과, Kimi K3 full-rank 게이트 등)은 장을 나눠 본문 그림으로 복원한다. 장 수가 늘어도 된다.
- 설명 연결 원칙(사용자 피드백, 2026-12-19 2차). 단계 사이를 건너뛰거나, 이름만 던지고 설명하지 않는 개념(예: NPLR, Woodbury)이 있으면 이해가 안 된다. 모든 장에 아래를 적용한다.
  - 한 단계에서 다음 단계로 넘어갈 때 "왜 이 단계가 필요한가"와 "앞 식에서 어떻게 이 식이 나오는가"를 보인다. 식을 유도할 때는 중간 식을 생략하지 않는다(예: 순환식을 몇 스텝 펼쳐 계수가 합성곱 커널이 되는 것까지).
  - 새로 등장하는 기법·용어(NPLR, Woodbury 항등식, 생성 함수, Cauchy kernel, HiPPO, semiseparable, WY 표현, UT transform, DPLR 등)는 이름만 쓰지 않는다. 그림 > 수식 > 맥락 우선순위로, 그 기법이 푸는 문제, 핵심 식, 작은 예시를 필요한 만큼 채운다. 한 장에 다 넣기 어려우면 장을 나눈다(장 수 증가 허용).
  - 그림만으로 흐름을 보이는 장도 그림 안의 각 상자·화살표가 무엇을 하는지 수식이나 라벨로 적는다.
- 구조적 연속성 원칙(사용자 피드백, 2026-12-19 3차): 새 방법의 식이 하늘에서 뚝 떨어진 것처럼 보이면 안 된다. 각 방법의 식은 앞 방법(또는 softmax attention)의 식에서 출발해 무엇이 같고 무엇 하나를 바꿔서 새 식이 나오는지 유도로 보인다.
  - Linear Transformer(사용자 지목): softmax causal attention도 o_t = Σ_{j≤t} exp(q_tᵀk_j) v_j / Σ_{j≤t} exp(q_tᵀk_j)로, 토큰이 하나 늘 때마다 합에 항이 하나 늘어나는 덧셈 구조임을 먼저 보인다. 차이는 가중치에 q_t가 들어 있어 t가 바뀌면 모든 항의 가중치가 새로 정해지고 합 전체를 다시 계산해야 한다는 것(그래서 k_j, v_j를 모두 들고 있는 KV cache가 필요). exp(qᵀk)를 φ(q)ᵀφ(k)로 바꾸면 q_t가 합 밖으로 나와 o_t = φ(q_t)ᵀ[Σ_j φ(k_j)v_jᵀ] / φ(q_t)ᵀ[Σ_j φ(k_j)]가 되고, 괄호 안 합이 q_t와 무관하므로 직전 합에 한 항만 더하면 된다: S_t = S_{t−1} + φ(k_t)v_tᵀ, z_t = z_{t−1} + φ(k_t). 시각화: t=1…4를 steps로, 위 줄(softmax)은 매 t마다 q_t가 바뀌어 모든 항 가중치 막대가 다시 칠해지고 t개 항을 새로 더하는 모습, 아래 줄(linear)은 괄호 안 누적 합 상자에 항 하나씩만 쌓이고 φ(q_t)가 그 상자만 읽는 모습. 정규화항 z_t도 식에 넣고, 이후 장(RetNet 등)에서 정규화를 생략하는 표기라면 그 사실을 밝힌다(식은 vault Linear Transformer 노트로 확인).
  - 같은 원칙으로 다른 방법 장도 점검한다: RetNet(Linear Transformer 식에 γ 하나), GLA(γ → Diag(α_t)), DeltaNet(더하기 → 지우고 쓰기), GDN(DeltaNet에 α_t), KDA(GDN의 α_t → Diag), GDN-2(β_t → b_t, w_t), Mamba(S4의 A,B,C 고정 → 입력 의존), Mamba-2(Mamba의 대각 A → 스칼라). 각 장에서 앞 식과 새 식을 나란히 두고 바뀐 항만 강조하는 것을 넘어, "왜 그 항을 바꾸면 무엇이 가능해지는가"를 한 단계 유도나 그림으로 보인다.
- 실행 단계별 비용 원칙(사용자 피드백, 2026-12-19 4차): 학습(Megatron 같은 학습 프레임워크의 forward·backward), prefill, decode 세 단계에서 계산량(FLOPs), 필요한 메모리(용량: activation·KV cache·상태), 메모리 접근량(HBM 읽기·쓰기 바이트)이 방법마다 어떻게 바뀌는지 다룬다. 바뀌는 것이 유의미한 방법에서만 다루고, 바뀌지 않으면 앞 방법과 같다고 한 줄로 밝힌다.
  - 형식: 출발점에 softmax attention(FlashAttention 기준) 대 linear attention의 세 단계 × 세 비용 표 한 장(O 표기 + 예시 구성 d_k=d_v=128, N=32K, BF16, head 하나의 실제 값 막대)을 둔다. 이후 각 방법 장에는 앞 방법 대비 바뀐 칸만 강조한 작은 비용 카드를 붙이거나, 바뀌는 것이 크면 별도 장을 둔다.
  - 다룰 후보(모두 vault 노트·원 논문으로 확인하고, 확인 못 한 값은 넣지 않거나 "미확인" 표시): softmax의 prefill O(N²d) vs decode 토큰당 O(Nd)·KV 읽기 O(Nd), FlashAttention이 N×N을 HBM에 쓰지 않는 것; linear의 학습 형태별(병렬 N², 순환 N 순차, chunkwise N/C 순차·chunk 경계 상태 저장 O((N/C)·d²)) 계산·메모리, prefill이 마지막 상태 S_N 하나만 넘기는 것, decode 토큰당 O(d²) 계산과 상태 읽기·쓰기 d_k·d_v(산술 강도가 낮아 memory-bound); S4의 FFT 합성곱 학습 비용; Mamba의 SRAM scan이 HBM 접근을 O(BLDN)에서 O(BLD)로 줄인 것; Mamba-2 SSD가 행렬곱 비중을 늘린 것; DeltaNet WY의 추가 O(NCd) 계산; Mamba-3 MIMO가 decode 산술 강도를 올리는 것; Kimi K3 감쇠 하한이 chunk 안 계산을 BF16 tensor core로 돌리게 한 것; ReplaySSM 같은 decode HBM 쓰기 절감은 선택 논문이므로 이름만.
  - 시각화: 표만 두지 말고, decode 한 토큰에서 HBM ↔ SRAM 사이를 오가는 바이트를 화살표 굵기로, 학습 chunkwise에서 저장해 두는 상태의 개수를 그림으로 보인다.
- 조작 안내 문구 금지(사용자 피드백, 2026-12-20): 그림 머리나 제목에 "(→마다 한 단계)"처럼 키보드 조작을 안내하는 문구를 넣지 않는다. 화면에 화살표가 없으면 무슨 뜻인지 알 수 없다.
- 외부 파일 안내 제거(사용자 결정, 2026-12-20): 조사 파일·vault 경로·다른 문서로 안내하는 카드나 링크(예: 마무리 장의 "논문 표, 시각화 아이디어, 미확인 목록은 조사 파일에 있습니다" 카드)는 넣지 않는다. 다른 계보 deck으로 이어지는 안내(예: Hybrid deck)는 한 줄 이하로만 둔다.
- 논문 정리(사용자 결정, 2026-12-20): RWKV-7은 뺀다(본문 두 장, 계보도 노드, 손잡이 요약표·비용 격자의 행. DPLR 설명은 KDA 장이 맡는다). Kimi K3의 KDA 개선은 독립 장을 없애고 KDA 장에 한 줄(감쇠 하한 g_min = −5로 chunk 안 계산을 BF16 범위에, full-rank 출력 게이트)과 2026 채택 장으로 합친다(계보도 노드도 KDA 노드의 부기로). Zoology는 이 deck의 한계 장에 한 줄만 남기고 본론은 Hybrid deck 출발점으로 옮긴다(계보도의 관점·분석 노드에서 뺀다). 필수 논문은 12편이 된다.
- 단계 비교 제거(사용자 결정, 2026-12-20): softmax 대 linear를 학습·prefill·decode로 비교하는 장(단계별 비용표, decode 바이트, 학습 상태 저장과 그 분할 장)은 모두 뺀다. 방법별 비용 카드, Mamba HBM 바이트 장, Mamba-3 MIMO decode 장, 정리 파트의 방법별 비용 격자는 남긴다. 위 "실행 단계별 비용 원칙"의 출발점 표 항목은 이 결정으로 대체한다.
- 각주 단순화 원칙(사용자 결정, 2026-12-20):
  - 각주는 수식·수치를 읽는 데 꼭 필요한 것만 남긴다: 화면의 계산값을 만든 계산식, 예시 값이라는 표시, 기호 정의처럼 없으면 식을 못 읽는 것. 화면 내용을 줄줄이 풀어 쓰는 설명 문장은 모두 지운다.
  - 출처 서술을 덜어낸다: "vault 노트 N절/N줄", "이 deck이 계산했습니다", "원 식을 이 deck의 관례로 옮겼습니다" 같은 근거·참조 문장과, 선택 논문 이름 나열은 지운다. 방법 장의 논문 표기는 "논문 이름, 연도, arXiv ID" 한 줄만 남긴다.
  - "미확인" 표시는 화면에 그 주장이 남아 있는 경우에만 짧게("…은 미확인") 남기고, 화면에 없는 사항의 미확인 나열은 지운다.
- 비용 배치 결정(사용자, 2026-12-19): 방법별 비용 변화는 (1) 각 방법 장에 앞 방법 대비 바뀐 칸을 강조한 작은 비용 카드, (2) 정리 파트의 격자 요약 한 장, (3) 변화가 큰 것(Mamba SRAM scan, Mamba-3 MIMO 산술 강도 등)은 decode 바이트 장처럼 HBM↔SRAM 바이트·FLOP 그림 장을 따로 둔다. 세 가지를 모두 한다.
- 유도 장 표현 원칙(사용자 피드백, 2026-12-19 5차): 유도 장에 식 여러 줄을 쌓고 줄마다 산문 설명을 붙이면 글씨가 너무 많다. 유도는 "식 한 줄이 제자리에서 변형되는" 방식으로 보인다.
  - 큰 식 한 줄을 두고 steps마다 그 식의 일부가 제자리에서 바뀐다(바뀐 부분만 색). 앞 단계 식은 흐리게 남기거나 사라지게 한다.
  - 설명 문장은 TeX \underbrace{...}_{\text{짧은 라벨}}, \overbrace, 상자(\boxed 또는 SVG 테두리)와 화살표 라벨로 대신한다. 산문 문장은 한 장에 한두 개 이하.
  - 식 옆에 작은 미니 그림(누가 무엇을 읽는지, 상자에 항이 쌓이는지)을 둔다.
  - 다른 장이 그림으로 이미 보인 내용(비용, 보관 대상)은 유도 장에서 반복하지 않는다.
  - Linear Transformer 유도(현 7장) 재설계: ① softmax causal 식, exp(q_tᵀk_j)에 underbrace "q_t가 안에 있음" + 미니 그림(q_t가 모든 k_j를 읽음) ② 그 자리에서 exp(q_tᵀk_j) → φ(q_t)ᵀφ(k_j) ③ φ(q_t)ᵀ가 합 밖으로 이동, 괄호 안 두 합에 상자와 라벨 S_t, z_t ④ S_t = S_{t−1} + φ(k_t)v_tᵀ, 미니 그림에서 상자에 항 하나가 더해짐. 오른쪽 "그 결과 무엇이 가능해지나" 카드는 없애고 "이후 장은 z_t 생략"은 각주로.
  - 같은 원칙을 모든 ": 유도" 장, S4 ⑤ 장들(NPLR·생성 함수·Woodbury), WY 유도, Mamba-3 이산화 유도, TTR 유도에 적용한다.
- 밀도 원칙(사용자 피드백, 2026-12-20): 한 장에 비교 값을 몰아넣으면 이해하기 어렵다. 한 장에 비교하는 값은 6개 안팎으로 두고, 넘으면 단계·축별로 장을 나눈다. 계산식이 긴 각주도 해당 장으로 나눠 옮긴다.
- 8장(Linear Transformer 두 줄 비교) 수정: 아래 줄(linear)의 누적 상자가 t마다 칸이 늘어 상태가 커지는 것처럼 보인다. 상자를 고정 크기로 두고, 새 항 φ(k_t)v_tᵀ가 같은 칸 위에 겹쳐 더해지는(색이 진해지는) 모습으로 고친다.
- S4 재설계 방향(사용자 지목): 현재 "연속시간 SSM → Δ로 이산화 → 합성곱/순환" 흐름도는 이산화 다음에 합성곱·순환이 맥락 없이 나오고, NPLR·Woodbury는 이름만 있다. 다음 순서로 장을 나눠 채운다(식과 수치는 vault S4 노트와 원 논문 기준으로 확인).
  1. 왜 이산화하나: 연속 신호를 Δ 간격으로 샘플링하는 그림, 이산화 식(Ā, B̄를 A, B, Δ로 계산하는 식. S4가 쓴 방식으로)
  2. 순환식을 펼치면 합성곱이 된다: x_0, x_1, x_2…를 차례로 펼쳐 y_k = Σ_j C Ā^{k−j} B̄ u_j 가 되고, 그 계수 열이 커널 K̄라는 것을 표·그림으로. 커널이 입력 위를 미끄러지는 그림
  3. 왜 두 계산 경로를 쓰나: 학습은 입력 전체를 알므로 FFT 합성곱으로 병렬, 추론은 토큰이 하나씩 오므로 순환으로 토큰당 상수 메모리
  4. 커널 계산의 문제: K̄를 그대로 만들면 Ā의 거듭제곱 L개가 필요해 비싸다. 대각 행렬이면 쉽지만 HiPPO 행렬은 안정적으로 대각화되지 않는다는 점
  5. NPLR과 생성 함수와 Woodbury: A를 정규(대각화 가능) + 저랭크로 쓰는 식, 커널의 생성 함수를 1의 거듭제곱근에서 평가하고 역 FFT로 K̄를 얻는 흐름, 그때 필요한 (I − Āz)^{-1} 같은 역행렬을 대각 + 저랭크 구조에서 Woodbury 항등식으로 싸게 푸는 식, 결과로 Cauchy kernel 계산이 남는다는 것. 각 단계의 비용을 함께 적는다
- 파란색 예외(사용자 승인, 2026-12-19): 엔진 팔레트에 파란색이 없어 계보도의 "합류 지점"과 "delta 갈래"가 같은 초록 계열로 보여 구분되지 않는다. 이 시리즈 deck에 한해 파란색 CSS 변수 하나(`--blue`, 라이트·다크 두 값)와 그 반투명 채움 변수를 deck.js에서 정의해 쓰는 것을 사용자가 허용했다. 정의는 deck.js 한 곳에 모으고, 두 테마 모두에서 글자·선이 배경과 구별되는지 렌더로 확인한다. 이 변수 외의 새 색 값은 여전히 쓰지 않는다. 계보도에서는 delta 갈래를 파란색으로, 합류 지점은 초록으로 두고, 다른 장에서 delta 갈래를 가리키는 색도 맞춘다. protocol-conformance 채점 때 이 변수는 "사용자 승인 예외"라고 채점 대상에 명시한다.
- 사용자가 지목한 세 장의 재설계 방향:
  - KV cache vs 상태(현 4장): t=1…6을 단계로 넘긴다. 위쪽은 토큰마다 KV cache에 행이 하나씩 붙고 q_t가 모든 행을 읽는 화살표(읽는 양이 늘어남), 아래쪽은 같은 크기 S에 k_t v_tᵀ(rank-1 패턴)가 더해지고 q_t가 S 하나만 읽는 화살표. 하단의 배수 카드는 N에 따른 메모리 곡선(KV cache 직선 증가, 상태 평평)과 예시 구성의 실제 값으로 바꾼다.
  - RetNet vs GLA 감쇠(현 8장): "t=12에서 과거 토큰 j의 기여가 key 채널 i에 얼마나 남아 있나" 히트맵(x=예시 문장 토큰, y=채널). RetNet은 모든 행이 같은 지수 그라데이션, GLA는 채널마다 다르고 주제가 바뀌는 토큰에서 일부 채널만 급격히 지워진다. 아래에 채널별 α_t 꺾은선.
  - chunkwise(현 9장): 시퀀스를 chunk로 나눠 왼쪽에서 오른쪽으로 흐르는 파이프라인(chunk 1 → S₁ → chunk 2 → S₂ …), chunk마다 ① chunk 안 C×C attention ② 이전 상태와의 행렬곱 ③ 상태 갱신을 shape와 함께 단계로 켠다. 옆에 세 계산 형식 비교(순환형: N번 순차·tensor core 못 씀 / 병렬형: N² 메모리 / chunkwise: N/C번 순차·행렬곱).
- 방법별 장에는 앞 방법의 식과 이번 방법의 식을 나란히 두고 바뀐 항만 강조한다. 텐서 shape(예: 상태 [d_k, d_v], S4 상태 [D, N])와 메모리·연산량 차이를 그림 안에 적는다. 수식은 엔진이 지원하는 방식으로 쓰고, 지원하지 않으면 SVG 텍스트나 유니코드 첨자로 쓴다.
- 수식은 모두 TeX로 쓰고 MathJax로 미리 렌더한다(사용자 결정). 내용은 `deck.src.js`에 쓰고 인라인 수식은 `tex(String.raw`...`)`, 디스플레이 수식은 `texd(String.raw`...`)`로 적는다. `node tools/texify.mjs deck.src.js deck.js`로 `deck.js`를 만든 뒤 build.sh로 빌드한다. 유니코드 첨자·SVG 텍스트로 쓴 수식은 남기지 않는다(SVG 도식 안의 수식 라벨도 HTML 오버레이나 foreignObject 없이 가능한 범위에서 tex()로 바꾼다). 앞 방법 대비 바뀐 항의 강조는 `\class{<엔진 class>}{...}`로 엔진 CSS class를 붙인다. 수식 색은 currentColor를 따른다.
- 표기는 열벡터 관례로 통일한다: o_t = S_t^T q_t, 상태 S_t ∈ R^{d_k × d_v}. 논문마다 전치 관례가 다르다는 점(GLA는 행벡터, Gated DeltaNet은 S ∈ R^{d_v × d_k})을 표기 장의 해설에 한 줄 적는다.
- 각 방법 장의 각주(`foot`)에 논문 이름·연도·arXiv ID를 적는다.
- 선택 논문(HiPPO, DSS/S4D, H3, Lightning Attention-2, RWKV-6/HGRN2, xLSTM, TTT/Titans, Log-Linear, MesaNet, Complex-KDA, ReplaySSM, 2025~2026 delta 변형들)은 손잡이 요약표나 계보도에 이름만 넣고 별도 장을 만들지 않는다.
- 2026-12-18 기준으로 확인하지 못한 사실(아래 "결정과 남은 일")은 단정하지 않고 각주에 "미확인"으로 표시한다.

## 사실

경로 약어: R = `series/transformer/research/03-linear-attention-ssm.md`(조사 파일), V = `<vault>/`(vault 루트). 각 논문의 식과 수치는 vault 노트를 읽어 대조한다.

| 사실 | 값과 조건 | 얻은 방법 |
|---|---|---|
| 계보가 줄이는 비용 | softmax attention의 O(N^2) 연산과 O(N) KV cache를 고정 크기 상태 S ∈ R^{d_k×d_v}로 바꿔 학습 O(N), decode 토큰당 O(1) 메모리 | R 1절 |
| 통일 식 | S_t = A_t S_{t-1} + W_t. 손잡이는 전이 A_t, 쓰기 W_t, 상태 크기(MIMO)·계산 형식(chunkwise) | R 1절 |
| 계보도 | R 2절의 텍스트 트리 그대로(커널 갈래와 SSM 갈래, 합류 지점, delta 갈래, 2026 변형) | R 2절 |
| Linear Transformer (2020, arXiv:2006.16236) | exp를 φ(q)^Tφ(k)로 바꾸고 결합법칙으로 (φ(Q)φ(K)^T)V → φ(Q)(φ(K)^T V). [N,N] 중간 텐서 대신 [d_k,d_v] 상태. 상태 누적 S_t = S_{t-1} + k_t v_t^T | R 3절 1행, V `Architectures/Attention/Subquadratic-Linear/Transformers-are-RNNs-Fast-Autoregressive-Transformers-with-Linear-Attention.md` |
| S4 (2021, arXiv:2111.00396) | HiPPO 초기화 연속시간 SSM x'(t)=Ax+Bu를 NPLR로 계산, 같은 층을 합성곱(학습)과 순환(추론)으로 계산. 상태 [D,N] | R 3절 2행, V `Architectures/SSM-Recurrent/Efficiently-Modeling-Long-Sequences-with-Structured-State-Spaces.md` |
| RetNet (2023, arXiv:2307.08621) | head별 고정 스칼라 감쇠 γ, 감쇠 마스크 D_ij = γ^{i-j}, parallel·recurrent·chunkwise 세 형태 | R 3절 3행, V `Architectures/SSM-Recurrent/Retentive-Network-A-Successor-to-Transformer-for-Large-Language-Models.md` |
| Mamba (2023, arXiv:2312.00752) | B, C, Δ를 입력 의존으로(선택 메커니즘), 하드웨어 인식 병렬 scan(SRAM에서 상태 전개). B̄_t는 논문이 ZOH 식을 쓰고, Δ_t B_t는 공개 구현의 근사(Mamba-3 §3.1.1) | R 3절 4행, V `Architectures/SSM-Recurrent/Mamba.md` |
| GLA (2023, arXiv:2312.06635) | 입력 의존 key 채널별 감쇠 α_t ∈ (0,1)^{d_k}, chunkwise 학습(chunk 간 상태 전달 + chunk 내 이차 attention), FlashLinearAttention 커널 | R 3절 5행, V `Architectures/SSM-Recurrent/Gated-Linear-Attention-Transformers-with-Hardware-Efficient-Training.md` |
| Mamba-2 / SSD (2024, arXiv:2405.21060) | head당 스칼라 감쇠, SSM과 masked linear attention이 같은 semiseparable 행렬(쌍대성), 블록 분해 알고리즘 | R 3절 6행, V `Architectures/SSM-Recurrent/Transformers-are-SSMs-Generalized-Models-and-Efficient-Algorithms-Through-Structured-State-Space-Duality.md` |
| DeltaNet 병렬화 (2024, arXiv:2406.06484) | delta rule S_t = (I − β_t k_t k_t^T) S_{t-1} + β_t k_t v_t^T 를 WY 표현·UT transform으로 chunkwise 병렬화. delta rule 원조는 Schlag et al. 2021(arXiv:2102.11174). chunk 학습 차수는 원문 O(LCd + Ld²)이고, UT 삼각 해 O(LC²)는 vault 노트의 유도값이라 화면에 쓰지 않는다 | R 3절 7행, V `Architectures/Attention/Subquadratic-Linear/Parallelizing-Linear-Transformers-with-the-Delta-Rule-over-Sequence-Length.md` |
| Gated DeltaNet (2024, arXiv:2412.06464) | 스칼라 감쇠 α_t와 delta rule 결합: S_t = α_t (I − β_t k_t k_t^T) S_{t-1} + β_t k_t v_t^T. 채택: Qwen3.5·Qwen3.8 계열의 linear 층([GDN→MoE]×3 + [Gated Attention]×1). Qwen3-Next 채택은 원 근거와 대조하지 못해 각주에 "미확인" 표시 | R 3절 8행, V `Architectures/Attention/Subquadratic-Linear/Gated-DeltaNet.md` |
| RWKV-7 (2025, arXiv:2503.14456) | 전이를 대각+rank-1(DPLR) Diag(w)+ab^T로 일반화, 지우는 key와 쓰는 key 분리, 음의 고유값 허용 | R 3절 9행, V `Architectures/SSM-Recurrent/RWKV-7-Goose-with-Expressive-Dynamic-State-Evolution.md` |
| KDA / Kimi Linear (2025, arXiv:2510.26692) | GDN의 스칼라 감쇠를 채널 벡터 감쇠 Diag(α_t)로, DPLR에서 a=b=k 결속. MLA 층은 NoPE. 결속의 커널 향상은 원문 "roughly 100%"(batch 1, 16 head, 최대 64K, §3.2 Fig. 2) | R 3절 10행, V `Architectures/Attention/Subquadratic-Linear/Kimi-Linear-An-Expressive-Efficient-Attention-Architecture.md` |
| Mamba-3 (2026, arXiv:2603.15569) | 사다리꼴 이산화, 복소수 상태(데이터 의존 회전), MIMO 상태 공유. Mamba-2와 비슷한 perplexity를 절반 상태 크기로(MIMO 상태 64 대 Mamba-2 상태 128, 440M·2× Chinchilla token, §1·§4.3 Fig. 3). 외부 short convolution 제거는 BC bias와 함께일 때(Table 5(a)) | R 3절 11행, V `Architectures/SSM-Recurrent/Mamba-3-Improved-Sequence-Modeling-using-State-Space-Principles.md` |
| Gated DeltaNet-2 (2026, arXiv:2605.22791) | 스칼라 β_t를 채널별 erase 게이트 b_t(key 쪽)와 write 게이트 w_t(value 쪽)로 분리. 묶으면 KDA, 감쇠까지 스칼라면 GDN. ablation(S-NIAH-3 @2K): full(채널 erase + 채널 write) 89.8 / b-only(채널 erase, 스칼라 write) 84.6 / w-only(스칼라 erase, 채널 write) 71.4. 메시지는 erase의 채널 구조가 write보다 중요하다는 것 | R 3절 12행, V `Architectures/Attention/Subquadratic-Linear/Gated-DeltaNet-2-Decoupling-Erase-and-Write-in-Linear-Attention.md` |
| Kimi K3의 KDA 개선 (2026) | log-decay 하한 g_min = −5로 chunk 안 스케일 계수를 BF16 범위에 넣음, 저랭크 출력 게이트를 full-rank로. 구성 69 KDA + 24 Gated MLA = (KDA 3 : Gated MLA 1) × 23 + Gated MLA 1, 93층(arXiv:2607.24653 §2.1) | R 3절 13행, V `Models/Moonshot/Kimi-K3-Open-Frontier-Intelligence.md` |
| Test-time Regression (2025, arXiv:2501.12352) | 상태 = (k,v) 선형 최소제곱 회귀 모델. 쓰기 규칙은 가중치와 최적화 방법의 선택으로 갈린다: 균일 가중 + 원점에서 전체 배치 GD 한 걸음 → 더하기(linear attention), 지수 감쇠 가중에서 역행렬을 I로 근사한 해(§4 Eq. 16) → GLA·RetNet·Mamba-2(원문 Vignette 2에 원조 Mamba는 없다), 이전 상태에서 예제 하나로 SGD 한 걸음 → delta(DeltaNet), SGD + L2 정규화(Leaky LMS) → Gated DeltaNet |  R 3절 14행, V `Architectures/Test-Time-Training/Test-time-Regression-A-Unifying-Framework-for-Designing-Sequence-Models-with-Associative-Memory.md` |
| Zoology (2023, arXiv:2312.04927) | gated convolution 계열과 attention의 perplexity 격차 대부분이 연상 회상(MQAR)에서 나옴. linear attention 계열로 넓히는 서술은 하지 않는다 | 미확인(vault 노트 없음) |
| Mamba-2 채택 | Nemotron-H, Nemotron 3 Nano/Super/Ultra, Granite 4.0-H의 순환 층. Falcon-H1은 대조하지 못해 넣지 않는다 | vault Nemotron 노트들 |

## 서사 표

논문마다 다섯 박자(①문제 ②핵심 통찰 ③방법 ④근거 ⑤남은 한계)와 칸마다의 원문 근거 위치는 같은 폴더의 `narrative.md` 2절이 정본이다. 화면의 ①②④⑤ 문장은 이 표에 있는 내용만 쓴다. 계보도 화살표 라벨은 `narrative.md` 4절 라벨안을 따른다.

- 논문 서사 재구성(사용자 결정, 2026-12-22): `narrative.md` 4절 B안을 승인했다. Kimi Linear에 통념 장을 두고, 핵심 9편(LT·RetNet·GLA·S4·Mamba·Mamba-2·Mamba-3·DeltaNet·GDN)에 근거·한계 장을 1장씩 준다. LT·RetNet·GLA는 GLA Table 4 한 장으로 합치지 않고 각자 자기 원문으로 근거를 보인다. S4에는 첫머리에 동기 장을 둔다. Mamba 근거 장의 제목은 통념 형식(§4.1.1, Table 1)으로 쓴다. ①②는 첫 장, ④⑤는 마지막 장의 화면 본문에 둔다.

## 비교

없음

## 결정과 남은 일

- 대화에서 정한 것: 계보 deck 16개(attention 4계보, 위치 인코딩, Residual·Norm, FFN·MoE, kernel, serving, speculative decoding, Parallelism 3개, 저정밀도, Optimizer, Looped)를 계보별로 따로 만든다. 이 deck이 파일럿이며, 사용자가 시각화 수준과 장 구성을 확인한 뒤 나머지를 같은 틀로 만든다. 독자는 사용자 본인이고 장 수 제한이 없다. 필수 논문 목록은 사용자가 승인했다(R 3절의 "필수" 15편).
- 미확인(각주에 "미확인"으로 표시할 것):
  - Mamba-3와 Gated DeltaNet-2를 채택한 프런티어 모델은 찾지 못했다. 새 갈래를 연 원조라는 이유로 필수에 넣었다.
  - Kimi K3 arXiv:2607.24653은 2차 인용으로만 확인했다(공식 보고서는 MoonshotAI/Kimi-K3 GitHub PDF).
  - Qwen3.5·Qwen3.8의 공식 기술 보고서는 찾지 못했다. GDN 채택 근거는 HF model card다.
  - 2026년 11~12월에 GDN-2·KDA를 넘는다고 확인된 새 순환식은 찾지 못했다.

## 참고

- 조사 파일: R (계보도, 논문 표, 시각화 아이디어, 선택 논문, 추가 후보, 미확인 사항)
- 시각화 수준 기준 deck: 위 "구성 지침" 참고
