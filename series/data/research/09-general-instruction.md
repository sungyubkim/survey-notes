# General instruction / chat SFT post-training 데이터 조사

## 결론

일반 chat SFT 데이터는 프롬프트와 응답을 모두 LLM이 지어내던 단계(Self-Instruct, Alpaca, UltraChat)에서 출발했습니다. 이후 실제 사용자 로그를 프롬프트로 쓰는 쪽(LMSYS-Chat-1M, WildChat)과, 합성 프롬프트의 다양성을 구조적으로 넓히는 쪽(Magpie, PersonaHub), 대규모 후보 풀에서 고르고 evolution으로 늘리는 쪽(Infinity Instruct)으로 갈라졌습니다. 2024년 말 Tulu 3가 두 갈래를 skill별 혼합과 오염 제거로 묶은 공개 mix를 내놓았고, 2025~2026년 공개 recipe는 이 틀을 유지한 채 실제 사용자 프롬프트를 늘리고 응답을 최신 교사 모델로 다시 생성합니다(Olmo 3는 function calling·새 IF·science 프롬프트도 함께 더합니다 [10]). 2026년 12월 현재 표준은 "실제 사용자 프롬프트(WildChat·LMSYS·lmarena) + 최신 교사 응답 재생성 + LLM 사용자 시뮬레이션으로 만든 multi-turn + judge 선별"이며, Olmo 3의 Dolci와 Nemotron 3 계열의 chat 데이터가 이 방식을 공개한 대표 사례입니다 [9][10][11].

## 범위

- 넣는 것: 특정 도메인에 묶이지 않은 일반 지시·대화 SFT 데이터와, 공개 모델 recipe에서 chat·general 몫을 담당하는 SFT 데이터셋입니다. 프롬프트 출처, 다양성 장치, 응답 생성, multi-turn 구성, 오염 관리를 다룹니다.
- 빼는 것: IFEval·IFBench처럼 검증 가능한 제약을 붙인 instruction following 데이터는 10번 deck이 다룹니다. Tulu 3 Persona IF, Dolci Precise IF는 여기서 이름만 언급합니다. 다국어 chat(Aya, PersonaFactory의 85개 언어 확장 등)은 13번, chosen/rejected 쌍과 reward 데이터는 14번, 여러 도메인을 섞는 비율과 순서는 17번이 맡습니다. 수학·코드·과학 reasoning trace는 01~03번 소관입니다.
- 경계 판단: Tulu 3, SmolTalk, Dolci는 수학·코드·안전 subset을 함께 담은 혼합 mix입니다. 이 문서에서는 mix 전체가 아니라 chat·general 구성 요소와 "mix를 어떻게 공개 재현 가능하게 만들었는가"만 다루고, 구성 비율 자체는 17번으로 넘깁니다.
- Evaluation 논문(AlpacaEval, MT-Bench, Arena-Hard)은 선정 대상이 아니며, 데이터가 겨냥한 benchmark로만 언급합니다.

## 차별점 축

1. **프롬프트 출처**: 사람이 쓴 프롬프트(실제 사용자 로그, 크라우드 작성)인지 LLM이 합성한 프롬프트인지를 가르는 축입니다. 논문들은 실제 사용 분포를 얼마나 충실히 반영하는지와, 라이선스·동의 문제 없이 공개할 수 있는지를 두고 경쟁합니다.
2. **프롬프트 다양성 장치**: 합성 프롬프트가 한쪽으로 몰리지 않게 하는 장치(seed 부트스트랩, 주제 taxonomy, persona 조건, chat template만 주기)입니다. 같은 생성 비용으로 얼마나 넓은 분포를 덮는지를 겨룹니다.
3. **응답 품질과 교사**: 응답을 누가 어떻게 만드는지(사람 큐레이션, 단일 교사, 여러 교사 중 judge 선별, 옛 응답을 최신 교사로 재생성)입니다. 적은 양으로 높은 품질을 얻는지, 교사 교체를 싸게 반복할 수 있는지를 겨룹니다.
4. **대화 구조**: 단일 턴인지, LLM 사용자 시뮬레이션으로 늘린 multi-turn인지, system prompt를 포함하는지입니다. 실제 대화처럼 여러 턴에서 맥락을 유지하는 능력을 얼마나 학습시키는지를 겨룹니다.
5. **오염·안전 관리**: 평가 benchmark와 겹치는 프롬프트 제거, 독성 대화 표시와 제거, 개인정보 처리입니다. 공개 mix가 benchmark 점수를 부풀리지 않는다는 신뢰를 얼마나 확보하는지를 겨룹니다.
6. **재현 가능한 공개 단위**: 데이터를 단일 데이터셋으로 내는지, skill별 subset과 출처표를 가진 mix로 내는지입니다. 다른 팀이 그대로 가져다 쓰고 일부만 교체할 수 있는지를 겨룹니다.

## 핵심 논문 (시간순)

| # | 논문 | 연도 | arXiv ID | 갈래(SFT/Pref/RLVR/Env) | 깊게 판 축 | 앞 데이터의 한계 → 이 논문이 바꾼 것 | 규모 | vault 노트 |
|---:|---|---|---|---|---|---|---|---|
| 1 | Self-Instruct: Aligning Language Models with Self-Generated Instructions | 2022 | 2212.10560 | SFT | 프롬프트 출처, 다양성 장치 | 사람이 만든 task 모음(Super-NaturalInstructions 등)은 비싸고 task 형식이 좁았습니다 → 모델이 instruction·input·output을 스스로 만들고 저품질·중복을 걸러 학습 데이터로 씁니다 [1] | instruction 52,445개, instance 82,439개(§3.1 Table 1) [1] | 없음 |
| 2 | LIMA: Less Is More for Alignment | 2023 | 2305.11206 | SFT | 응답 품질 | 합성 데이터를 대량으로 쌓는 흐름이었습니다 → 사람이 고른 프롬프트·응답 1,000개만으로 정렬이 된다는 "표면적 정렬 가설"을 내세워 양보다 품질·다양성을 기준으로 삼게 했습니다 [3] | 1,000개 [3] | `Data/Alignment/SFT/LIMA.md` |
| 3 | Enhancing Chat Language Models by Scaling High-quality Instructional Conversations (UltraChat) | 2023 | 2305.14233 | SFT | 대화 구조, 다양성 장치 | Alpaca류는 단일 턴이고 규모가 작았습니다 → 사람 질의 없이 생성한 multi-turn 대화를 대규모로 공개했습니다 [4] | 150만 대화 [4] | 없음 |
| 4 | WildChat: 1M ChatGPT Interaction Logs in the Wild | 2024 | 2405.01470 | SFT(프롬프트 원천) | 프롬프트 출처, 오염·안전 관리 | 실제 사용자 대화는 대부분 비공개라 연구자는 모델·전문가가 만든 데이터(Alpaca, SuperNI)에 기댔는데, 이 데이터는 실제 분포와 다르고 대개 단일 턴이었습니다(§1) → 무료 ChatGPT 접근과 opt-in 동의로 실제 대화를 모으고 독성·지역·시간 메타데이터를 붙여 공개했습니다 [6] | 100만 대화, 250만 턴 이상 [6] | 없음 |
| 5 | Magpie: Alignment Data Synthesis from Scratch by Prompting Aligned LLMs with Nothing | 2024 | 2406.08464 | SFT | 프롬프트 다양성 장치 | 합성 프롬프트는 seed와 prompt engineering에 의존했습니다 → 정렬된 open-weight 모델에 user 차례 직전의 chat template만 넣어 프롬프트를 뽑아냅니다 [7] | 400만 생성, 30만 선별 [7] | `Data/Instruction-Following/SFT/MAGPIE.md` |
| 6 | Scaling Synthetic Data Creation with 1,000,000,000 Personas (PersonaHub) | 2024 | 2406.20094 | SFT(합성 장치) | 프롬프트 다양성 장치 | 같은 생성 프롬프트를 반복하면 출력이 비슷해졌습니다 → 웹 텍스트에서 추론한 persona를 조건으로 붙여 다양성을 끌어냅니다 [8] | persona 10억 개 [8] | `Data/Domain-Agnostic/Pre-Training/Synthetic-Generation/Scaling-Synthetic-Data-Creating-with-1T-Personas.md` |
| 7 | Tulu 3: Pushing Frontiers in Open Language Model Post-Training | 2024 | 2411.15124 | SFT(+Pref, RLVR) | 재현 가능한 공개 단위, 오염·안전 관리 | 공개 데이터를 그냥 합치면 benchmark 오염과 skill 공백이 생겼습니다 → 출처·라이선스·오염 기준으로 프롬프트 풀을 만들고 WildChat 등 실제 프롬프트와 persona 합성 데이터를 skill별로 섞었습니다 [9][16] | SFT 939,344개 [27] | `Models/AI2/TULU-3.md` |
| 8 | SmolLM2: When Smol Goes Big -- Data-Centric Training of a Small Language Model (SmolTalk) | 2025 | 2502.02737 | SFT | 대화 구조, 재현 가능한 공개 단위 | 공개 instruction 데이터는 작은 모델용으로 품질·규모가 부족했습니다 → Magpie 방식을 405B 교사, system prompt, 3턴 대화로 확장한 MagPie-Ultra를 중심으로 SmolTalk를 구성했습니다 [12][17] | 약 110만 쌍 [17] | `Data/Domain-Agnostic/Pre-Training/Data-Filtering/SmolLM2.md` |
| 9 | Infinity Instruct: Scaling Instruction Selection and Synthesis to Enhance Language Models | 2025 | 2506.11116 | SFT | 응답 품질(선별), 다양성 장치(evolution) | 공개 instruction 데이터는 수학·코드 같은 좁은 영역에 몰리고(Abstract), OpenHermes로 학습한 Mistral-7B도 GPT-3.5와 격차가 남았습니다(§2.1 Table 2) → 1억 개 이상 후보에서 foundational 지시 740만 개를 고르고, 선택·evolution·진단 필터로 chat 지시 150만 개(InfInstruct-G-1.5M)를 만들어 공개했습니다 [30] | foundational 740만, chat 150만 [30] | 없음 |
| 10 | Olmo 3 (Dolci SFT) | 2025 | 2512.13961 | SFT(+Pref, RLVR) | 응답 품질(재생성), 재현 가능한 공개 단위 | 원문은 앞 데이터 한계를 밝히지 않습니다. OLMo 2 Instruct mix를 기반으로(§5.2) function calling 신규 데이터, 새 IF·science 프롬프트, WildChat 프롬프트를 더하고(Tulu 3 100,000 → 302,406), GPT-3.5·GPT-4 시절 응답을 GPT-4.1(Instruct)로, Think는 DeepSeek R1로 생성했습니다(§5.2.2) [10][13] | Instruct SFT 2,152,112개 [10][13] | 없음 |
| 11 | Nemotron 3 Nano: Open, Efficient Mixture-of-Experts Hybrid Mamba-Transformer Model for Agentic Reasoning | 2025 | 2512.20848 | SFT(+RLVR, RLHF) | 대화 구조(사용자 시뮬레이션), 응답 품질 | 원문은 앞 데이터 한계를 밝히지 않습니다(General Chat 절에 동기 서술이 없고, §3.1은 SFT 전체의 "quality and diversity"와 multi-turn agentic 과제 강조를 듭니다) → LMSYS·WildChat 프롬프트에 여러 교사 응답을 붙이고 같은 모델이 사용자를 흉내 내 multi-turn으로 늘렸습니다 [11] | SFT 전체 1,800만 샘플 이상, chat 개수 미확인 [11] | `Models/Nemotron/Nemotron-3-Nano.md` |

**주 deck이 다른 논문** (사용자 결정 2026-12-21: 논문 장은 주 deck 한 곳에만 두고, 이 deck에서는 계보도와 요약표에 이름만 둡니다)

- Tulu 3: 논문 장은 `17-mixture` deck에 둡니다. 이 deck의 상세 절은 deck 제작 시 계보도 노드 설명으로만 씁니다.

### 논문별 상세

**1. Self-Instruct (2022)**
- 스스로 내세운 차별점: 사람 주석이 거의 필요 없는 정렬 방법이라고 abstract에서 밝힙니다("an almost annotation-free method for aligning pre-trained language models with instructions") [1].
- 파이프라인: 작은 seed task 집합에서 시작해 모델이 instruction을 생성하고, 분류형인지 판단해 input·output을 만들고, 저품질과 기존 task와 너무 비슷한 것을 걸러 풀에 다시 넣는 부트스트랩입니다 [1].
- 검증/필터: 유사도 기반 중복 제거와 휴리스틱 필터입니다 [1].
- 이후 영향: Stanford Alpaca가 이 방식을 text-davinci-003으로 돌려 52K 시연 데이터를 만들고 LLaMA 7B를 튜닝했습니다 [2]. 이 Self-Instruct/Alpaca 조합이 "강한 모델로 프롬프트와 응답을 함께 만든다"는 이후 합성 SFT의 기본 틀이 되었습니다. 2026년에는 그대로 쓰이지 않고 계보의 출발점으로만 남습니다.

**2. LIMA (2023)**
- 스스로 내세운 차별점: 1,000개의 신중히 고른 프롬프트·응답만으로 강한 지시 수행을 얻는다고 주장합니다 [3].
- 파이프라인: 커뮤니티 Q&A와 저자가 직접 쓴 예시에서 입력 다양성과 응답 문체 일관성을 기준으로 골랐습니다(vault 노트 기준).
- 검증/필터: 사람 큐레이션입니다. 데이터를 2,000개에서 32,000개로 늘려도 품질이 오르지 않았고, 대화 예시 30개 추가가 multi-turn 실패를 크게 줄였다고 보고합니다(vault 노트 기준).
- 이후 영향: "SFT 데이터는 양보다 품질과 다양성"이라는 기준을 퍼뜨렸고, Magpie의 30만 선별, Tulu 3의 다운샘플링 같은 선별 단계의 근거가 되었습니다.

**3. UltraChat (2023)**
- 스스로 내세운 차별점: 사람 질의 없이 만든 150만 개 multi-turn 대화가 주제와 지시를 넓게 덮는다고 밝힙니다("UltraChat contains 1.5 million high-quality multi-turn dialogues and covers a wide range of topics and instructions") [4]. 규모, 평균 대화 길이, 다양성, 일관성에서 다른 공개 instruction 데이터보다 낫다고 주장합니다 [4].
- 파이프라인: 사람 질의 없이 LLM이 사용자와 assistant 양쪽을 생성하는 구조입니다. 두 ChatGPT Turbo API 인스턴스를 쓰고 그중 하나가 사용자 역할을 맡습니다(§1 "two separate ChatGPT Turbo APIs ... one plays the role of the user") [4].
- 검증/필터: 사용자 모델에 다양한 사용자 성격을 지시해 사용자 모델이 assistant 역할로 바뀌는 "role exchange"를 막고, 생성 후 필터와 지나친 감사 표현 제거를 적용합니다(§4.4) [4].
- 이후 영향: "LLM이 사용자 역할을 맡아 대화를 늘린다"는 발상은 Nemotron 3 Nano와 Nemotron IF-Chat-v3의 사용자 시뮬레이션으로 이어집니다 [11][15]. UltraChat-200k 데이터 자체는 Olmo 3의 사전학습 품질 분류기에서 기본 positive 예시(OpenHermes-2.5, ELI5)를 보충하는 positive 예시로 WildChat-1M과 함께 쓰였습니다 [10].

**4. WildChat (2024)**
- 스스로 내세운 차별점: 무료 ChatGPT 접근을 제공하는 대가로 사용자의 명시적 opt-in 동의를 받아 모았다는 점과, 다른 데이터보다 프롬프트가 다양하고 언어가 많으며 잠재적 독성 사용 사례를 더 많이 담는다는 점을 내세웁니다 [6]. 타임스탬프, 주·국가, 해시된 IP, request header를 함께 제공합니다 [6].
- 파이프라인: 서비스 운영 로그 수집 → 익명화 → 메타데이터 부착 → 공개입니다 [6].
- 검증/필터: 독성 대화 표시가 포함됩니다 [6]. 후속 4.8M 판은 독성 대화를 제외한 공개본과 전체본으로 나뉘었다고 2차 자료가 전하지만 공식 개수는 미확인입니다 [18].
- 이후 영향: 같은 시기의 LMSYS-Chat-1M(25개 LLM과의 실제 대화 100만 건) [5]과 함께 실제 사용자 프롬프트의 표준 원천이 되었습니다. Tulu 3, Olmo 3, Nemotron 3 Nano, Nemotron IF-Chat-v3가 모두 이 프롬프트를 씁니다 [10][11][15][16]. Olmo 3 ablation에서 WildChat 추가는 AlpacaEval을 5.8에서 19.2로 올렸습니다 [10].

**5. Magpie (2024)**
- 스스로 내세운 차별점: seed instruction이나 prompt engineering 없이 정렬된 모델에서 데이터를 "nothing"으로 뽑아낸다고 제목부터 내세웁니다 [7].
- 파이프라인: Llama-3-Instruct에 user 차례 직전의 template만 넣어 instruction을 샘플링하고, 같은 모델로 응답을 생성해 400만 쌍을 만든 뒤 30만 개를 고릅니다 [7].
- 검증/필터: judge 모델과 reward model로 품질·난이도를 매겨 선별합니다(vault 노트 기준).
- 이후 영향: 30만 개로 SFT한 Llama-3-8B-Base가 1,000만 개 비공개 데이터로 만든 공식 Llama-3-8B-Instruct와 비교 가능한 수준이라고 보고합니다 [7]. SmolTalk의 MagPie-Ultra가 이 방식을 405B 교사와 3턴 대화로 키웠습니다 [17]. 한계는 생성 분포가 원천 모델의 정렬 분포에 묶이고 수학·추론 비중이 낮다는 점입니다(vault 노트 기준).

**6. PersonaHub (2024)**
- 스스로 내세운 차별점: 10억 개 persona(세계 인구의 약 13%)를 LLM 지식의 분산 carrier로 써서 합성 데이터의 다양성을 넓힌다고 주장합니다 [8].
- 파이프라인: 웹 텍스트에서 persona를 추론하는 Text-to-Persona와 관계로 확장하는 Persona-to-Persona로 persona를 만들고, 생성 프롬프트에 persona를 붙여 문제·지시·대화를 합성합니다(vault 노트 기준).
- 검증/필터: 논문 자체의 정량 검증은 수학 합성에 집중되어 있습니다(vault 노트 기준).
- 이후 영향: Tulu 3가 Persona MATH·GSM·Algebra·Python·IF를 만드는 데 썼고, persona 데이터를 빼면 IFEval이 72.8에서 53.6으로 떨어졌습니다 [16]. Dolci Instruct SFT에는 Persona MATH·GSM·Algebra·Python이 들어가지만(필터 후 MATH 149,958, Algebra 19,999) Persona IF는 SFT에 없고 DPO에 6,667개만 있으며, SFT의 IF 몫은 Dolci Tülu 3 Precise IF 136,833개입니다(2512.13961 Table 30) [13]. Think SFT에서는 Persona IF 프롬프트를 새 persona로 다시 만듭니다(§4.2.1). Nemotron은 미국 인구통계 분포를 따르는 Nemotron-Personas를 따로 만들어 instruction following 사용자 시뮬레이션에 씁니다 [11].

**7. Tulu 3 (2024)**
- 스스로 내세운 차별점: 데이터·코드·recipe를 모두 공개한 post-training이며, 데이터 측면에서는 공개 데이터를 무비판적으로 합치지 않고 출처·라이선스·오염 여부·대상 skill로 프롬프트 풀을 짠다는 점을 내세웁니다 [9][16].
- 파이프라인: 공개 데이터(WildChat GPT-4 subset, OpenAssistant, No Robots, FLAN v2, Aya 등)와 persona 합성 프롬프트를 모음 → 8-gram decontamination → 기존 응답 유지 또는 GPT-4o 등으로 응답 생성 → skill별 다운샘플링 순서입니다 [16].
- 검증/필터: 평가 instance 토큰의 50% 초과가 8-gram으로 겹치면 중복으로 보고, 평가 세트의 2% 이상과 겹치는 학습 세트는 오염으로 처리합니다. LMSYS-Chat-1M은 AlpacaEval과 46.5% 겹쳤다고 보고합니다 [16].
- 이후 영향: 전체 프롬프트 풀 2,332만 개 중 SFT에 939,344개(viewer 기준 939,343행)를 썼습니다. 구성은 WildChat GPT-4 100,000, OASST 7,132, No Robots 9,500, FLAN v2 89,982, Aya 100,000, Persona 5종 합계 284,919입니다 [16][27]. OLMo-2-1124-7B-SFT 모델 카드가 이 mix의 OLMo 2용 변형인 `allenai/tulu-3-sft-olmo-2-mixture`로 학습했다고 밝힙니다 [19][29]. "공개 mix + 출처표 + 오염 보고"라는 형식은 SmolTalk와 Dolci가 그대로 따릅니다.

**8. SmolLM2 / SmolTalk (2025)**
- 스스로 내세운 차별점: 기존 공개 데이터가 너무 작거나 품질이 낮은 단계에 새 데이터셋(FineMath, Stack-Edu, SmolTalk)을 넣었다고 abstract에서 밝힙니다 [12].
- 파이프라인: MagPie-Ultra(Llama-3.1-405B-Instruct로 system prompt 포함 3턴 대화 생성)를 중심에 두고, Smol-Constraints, Smol-Rewrite, Smol-Summarization(FinePersonas 기반)과 OpenHermes2.5, 수학·코드·function calling 공개 데이터를 합칩니다 [17].
- 검증/필터: Llama-3.1-8B-Instruct와 Llama-Guard-3-8B로 품질·안전 필터, ArmoRM 점수, gte-large 임베딩으로 의미 중복 제거를 적용합니다 [17]. 이 필터 모델들(gte-large-en-v1.5)과 3턴 구성은 데이터셋 카드에는 없고 SmolLM2 원문 §5.1.1에 있습니다 [12].
- 이후 영향: 약 110만 쌍(viewer `all` 기준 train 104만, test 5.49만) 중 MagPie-Ultra가 431K로 가장 큽니다 [17][28]. 카드 상단의 2,197,730행은 여러 config를 합친 수치로 추정합니다 [28]. 후속 SmolLM3는 think/no_think subset으로 나눈 SmolTalk2(25개 데이터셋)를 공개했습니다 [14].

**9. Infinity Instruct (2025)**
- 스스로 내세운 차별점: 1억 개 이상의 후보에서 고른 foundational 지시 740만 개와 chat 지시 150만 개(InfInstruct-G-1.5M)를 함께 공개합니다 [30].
- 파이프라인: Qwen1.5-72B로 1단계 26개·2단계 1만 5천여 개 능력 라벨을 붙이고, Qwen1.5-7B로 9M 중 1.2M seed를 골라(드문 라벨·여러 능력·높은 loss) Evol-Instruct 4개 전략으로 늘립니다. GPT-4로 Mistral-7B·Llama3-8B 응답을 진단해 약점 지시를 다음 evolution에 넣습니다(§2.3~2.4) [30].
- 검증/필터: BGE 임베딩 유사도 0.3 기준으로 평가 세트와 겹치는 지시를 제거합니다(§2.4) [30].
- 이후 영향: 2025년 공개 chat SFT 중 규모가 가장 큰 축이고, 이 목록에서 "선별 + evolution" 계보(WizardLM 계열)를 대표하는 유일한 항목입니다. 공개 모델 recipe의 채택 여부는 확인하지 못했습니다 [30].

**10. Olmo 3 Dolci SFT (2025)**
- 스스로 내세운 차별점: 모델 개발의 모든 단계, 체크포인트, 데이터를 공개하는 "model flow"를 내세웁니다 [10].
- 파이프라인: Instruct SFT는 function calling 신규 데이터, 새 instruction following·science 프롬프트, WildChat chat 프롬프트를 더 모으고, 원래 reasoning trace가 있던 예시는 trace를 지우며, GPT-3.5·GPT-4 시절 completion을 GPT-4.1 completion으로 교체합니다 [10]. Think SFT의 chat은 Tulu 3의 WildChat subset과 Tulu 3에서 쓰지 않은 WildChat 프롬프트, OpenAssistant를 모아 DeepSeek R1으로 reasoning trace와 응답을 생성합니다 [10].
- 검증/필터: Think SFT 절차(sourcing → filtering → mixing → decontamination)를 Instruct에도 그대로 적용합니다 [10]. 혼합 결정은 OLMo 2 위에서 subset을 하나씩 더하는 ablation으로 정했습니다 [10].
- 이후 영향: Instruct SFT에서 WildChat이 302,406개로 단일 출처 중 가장 큽니다 [10][13]. Instruct 모델을 Think SFT 체크포인트에서 시작하면 평균이 44.5에서 47.8로 오른다고 Table 29에서 보고해, 일반 chat 모델도 reasoning SFT를 먼저 거치는 순서를 제시했습니다 [10]. 2026년 DataSmith는 seed 프롬프트를 Dolci와 NVIDIA Nemotron 데이터에서 가져오고(Table 9 기준 Nemotron Instruction Following Chat 426,009개, WildChat 285,139개 등), 언어당 5k 예시를 Kimi-K2.5로 생성합니다 [21].

**11. Nemotron 3 Nano (2025) 와 Nemotron chat 데이터**
- 스스로 내세운 차별점: 보고서는 recipe, 코드, 학습 데이터 대부분을 공개한다고 밝힙니다 [11].
- 파이프라인: General Chat은 LMSYS·WildChat 프롬프트에 GPT-OSS-120B, Qwen3-235B-A22B-Thinking-2507, Qwen3-235B-A22B-Instruct-2507로 응답을 생성하고, 같은 모델이 사용자를 흉내 내 multi-turn으로 늘립니다 [11]. reasoning 모드에서는 새 user 메시지가 들어오면 이전 턴 reasoning을 지웁니다 [11]. SFT 전체에서 10% 샘플은 reasoning trace를 지우고 3%는 budget별로 자릅니다 [11].
- 검증/필터: General Chat 절에는 별도 필터가 적혀 있지 않습니다 [11]. 같은 보고서의 instruction following 데이터는 verifier 통과와 LLM judge 필터를 거칩니다(10번 deck 소관) [11].
- 이후 영향: 2026년 6월 공개된 Nemotron-SFT-Instruction-Following-Chat-v3(카드 기준 chat 637K, IF 249K, 합계 887K)의 chat subset은 lmarena·lmsys-chat-1m·WildChat-1M의 사람 작성 프롬프트에 GLM-5 응답을 여러 개 뽑고 GenRM(Qwen3-Nemotron-235B-A22B-GenRM-2603)이 가장 나은 응답을 고르는 방식으로 진화했습니다 [15]. multi-turn 확장 때는 judge가 고른 응답이 아니라 무작위 응답을 문맥으로 써서 견고성을 노리고, 학습에는 마지막 assistant 턴만 쓰도록 안내합니다 [15]. IF subset의 응답은 GLM-5가 아니라 GPT-OSS-120B가 생성합니다 [15]. 이 데이터의 일부가 Nemotron 3 Ultra와 Nemotron 3.5 Lightning 학습에 쓰였다고 카드가 밝힙니다 [15][20].

## 2026 최신 후보

1. **Nemotron-SFT-Instruction-Following-Chat-v3 (데이터셋 카드, 2026-06-04)** [15]: 논문은 아니지만 2026년 공개 chat SFT 중 가장 구체적으로 "실제 프롬프트 + 최신 교사 다중 샘플 + GenRM 선별 + 사용자 시뮬레이션"을 문서화했습니다. 핵심 표 10번 항목의 2026년 연장선으로 deck에 넣을 만합니다.
2. **PersonaFactory: Stylistic User Prompt Augmentation with Synthetic Persona Bank (arXiv 2611.34785, 2026-11)** [22]: 기존 대화 로그(WildChat·UltraChat·Nemotron)의 요청 내용은 두고 사용자 턴의 말투만 합성 persona로 다시 써서 실제 사용자 문체 분포를 겨냥합니다. persona 축을 "내용 다양성"에서 "문체 다양성"으로 옮겼다는 점이 새롭습니다. 85개 언어 확장 부분은 13번 deck과 겹칩니다.
3. **Synthesizing Instruction-Tuning Datasets with Contrastive Decoding (CoDIT, arXiv 2604.13538, 2026-04)** [23]: 응답 생성 때 post-trained 모델과 base 모델을 대조 디코딩해 사전학습 지식과 지시 수행 능력을 분리하려 합니다. "응답을 누가 만드나"에서 "응답을 어떻게 디코딩하나"로 축을 옮긴 시도입니다.
4. **Vela: User Behavior as Supervision Sparks LLM Intelligence (arXiv 2610.14709, 2026-10)** [24]: 콘텐츠 플랫폼의 사용자 행동 로그를 과제·궤적으로 바꿔 SFT 신호로 씁니다. 실제 사용자 신호의 범위를 대화 로그 밖으로 넓힌 사례입니다. vault 노트는 교사 증류 효과와 분리하지 못했다는 한계를 지적합니다.
5. **PersonaForge: Realistic Multi-Turn User Simulation for Agentic Systems (arXiv 2608.28378, 2026-08)** [25]: 실제 세션의 75.9%가 multi-turn이라는 분석에서 출발해, 실제 사용자 통계로 보정한 사용자 시뮬레이터로 multi-turn 학습 데이터를 만듭니다. 사용자 시뮬레이션 축의 2026년 대표 사례이지만 agentic 과제 중심이라 06·07번 deck과 경계에 있습니다.
6. **Fixing It in Post: A Comparative Study of LLM Post-Training Data Quality and Model Performance (TuluTalk, arXiv 2506.06522, 2025-06)** [31]: Tulu-3-SFT-Mix와 SmolTalk를 Magpie 주석으로 나란히 분석하고, 두 mix를 걸러 Tulu보다 14%, SmolTalk보다 23% 작은 TuluTalk로 같거나 나은 성능을 보고합니다. 2025년 연구이지만 차별점 축 6(재현 가능한 공개 단위)을 데이터 품질 지표로 비교한 유일한 연구라 후보로 둡니다. 공개 recipe 채택 근거는 찾지 못했습니다.

## 탈락 후보

- 남긴 항목: Self-Instruct, LIMA, UltraChat은 2026년 recipe에서 데이터로 쓰이지 않아 한 슬라이드로 묶는 안도 검토했습니다. 세 편은 각각 합성 SFT 틀, 양보다 품질 기준, LLM 사용자 시뮬레이션 multi-turn을 처음 도입한 전환점이라 핵심 목록에 개별 항목으로 남깁니다. Infinity Instruct는 이들을 대체하지 않고 추가했습니다.
- Stanford Alpaca (2023, 블로그): 계보상 중요하지만 Self-Instruct 방식의 적용 사례이고 arXiv 논문이 없어 Self-Instruct 항목에 합쳤습니다 [2].
- LMSYS-Chat-1M (arXiv 2309.11998): 실제 사용자 프롬프트 원천으로 여전히 쓰이지만 [5][11][15], 동의 기반 수집과 메타데이터를 더한 WildChat을 대표로 세우고 WildChat 항목에서 함께 다룹니다. Tulu 3가 AlpacaEval 46.5% 중복을 보고한 점도 대표로 세우지 않은 이유입니다 [16].
- Unnatural Instructions, GLAN, AgentInstruct, Instruct-SkillMix (vault `Data/Instruction-Following/SFT/`): 합성 다양성 장치(seed paraphrase, taxonomy, 문서 변환 agent flow, skill 조합)의 변형입니다. 2026년 공개 recipe의 chat mix에서 채택 근거를 찾지 못했습니다.
- NaturalInstructions, SupernaturalInstructions (vault `Curated-Instructions/`): task 모음 계보로, 현재는 FLAN v2 subset 형태로만 mix에 남습니다 [13].
- Building Instruction-Tuning Datasets from Human-Written Instructions with Open-Weight LLMs (arXiv 2503.23714): 사람 프롬프트 + open-weight 응답이라는 2026 표준과 같은 결론이지만, Dolci와 Nemotron이 같은 방식을 더 큰 규모로 공개해 대표성이 밀립니다.
- FineInstructions (arXiv 2601.22146): 실제 사용자 질의 template로 수십억 쌍을 만들지만 사전학습 규모 데이터라 SFT 범위를 벗어납니다.
- INSTAG, Superfiltering, 다양성 측정·subset 선택 논문들(vault `Synthetic-Instructions/`): 데이터 자체가 아니라 선별 방법이라 이 deck의 선정 대상이 아닙니다.
- Tulu 3 Persona IF, Smol-Constraints, Dolci Precise IF: 검증 가능한 제약 데이터라 10번 deck으로 넘깁니다.
- onPanda (vault `Curated-Instructions/`): 주석 도구 논문이며 학습 효과를 검증하지 않았습니다(vault 노트 기준).

## 2026년 12월 채택 현황

| 공개 모델 | chat·general SFT 데이터 | 근거 |
|---|---|---|
| OLMo 2 Instruct | Tulu 3 SFT mix의 OLMo 2용 변형(`allenai/tulu-3-sft-olmo-2-mixture`) | [19][29] |
| Olmo 3 Instruct | Dolci-Instruct-SFT: WildChat 302,406(GPT-4.1 응답), OpenAssistant 7,132, FLAN v2 89,981, Tulu 3 Persona subset 등 총 2,152,112개 | [10][13] |
| Olmo 3 Think | Dolci-Think-SFT: WildChat chat 83,054(7B)/76,209(32B), DeepSeek R1 trace | [10] |
| SmolLM2-Instruct | SmolTalk: MagPie-Ultra 431K, OpenHermes2.5 100K 등 약 110만 쌍 | [17] |
| SmolLM3 | SmolTalk2: think 10개(약 150만 행), no_think 15개(약 190만 행), everyday-conversations·systemchats subset 포함. 이 두 think subset의 행 수는 통계표의 2,057·27,436을 따릅니다(카드 목록의 244,736은 세 항목에 같은 값이 적힌 복사 오류로 판단) | [14] |
| Llama-Nemotron | Llama-Nemotron-Post-Training-Dataset chat split 39,792행 | [26] |
| Nemotron 3 Nano | LMSYS·WildChat 프롬프트 + GPT-OSS-120B/Qwen3-235B 응답 + 사용자 시뮬레이션 multi-turn. SFT blend에서 chat 28.6% | [11], vault `Models/Nemotron/Nemotron-3-Nano.md` |
| Nemotron 3 Ultra, Nemotron 3.5 Lightning | Nemotron-SFT-Instruction-Following-Chat-v3 일부 선택 사용(chat은 GLM-5 응답, GenRM 선별) | [15] |

Qwen3, DeepSeek, Kimi, GLM, MiniMax 기술 보고서의 일반 chat SFT 데이터 구성은 이번 조사에서 확인하지 못했습니다. 이들은 데이터를 공개하지 않으므로 공개 recipe 채택 현황 표에서 뺐습니다.

## 미확인 항목

1. (해소) Self-Instruct가 공개한 합성 데이터의 샘플 수: 본문 §3.1 Table 1이 instruction 52,445개, instance 82,439개를 적습니다.
2. (해소) UltraChat의 구체적 생성 구조: 두 ChatGPT Turbo API 인스턴스로 역할을 나누고(§1), role exchange 방지와 생성 후 필터를 적용합니다(§4.4).
3. WildChat-4.8M의 공식 공개 대화 수: 2차 자료마다 수치가 달라(3.20M, 2,749,860 등) 공식 카드로 확인하지 못했습니다. 데이터셋 viewer는 3.2M행만 보여 줍니다 [18].
4. Nemotron 3 Nano General Chat 데이터의 샘플 수와 필터 여부: 보고서 해당 절에 수치와 필터 설명이 없습니다 [11].
5. Nemotron 3 Nano가 학습에 쓴 chat 데이터와 공개된 Nemotron-SFT-Instruction-Following-Chat v1/v2/v3의 대응 관계: 확인하지 못했습니다.
6. Nemotron-SFT-Instruction-Following-Chat-v3 chat subset 크기: 카드는 637K, viewer는 약 433k로 서로 다릅니다 [15].
7. LIMA·Magpie·PersonaHub·Tulu 3·SmolTalk의 세부 파이프라인과 일부 수치(LIMA 확장 실험, Magpie 필터 방식, Tulu 3 응답 생성 모델). SmolTalk 3턴 구성과 필터 모델은 원문 §5.1.1로 확인했습니다: vault 노트 기준이며 원문으로 다시 확인하지 않았습니다.
8. CoDIT의 데이터 규모: abstract에 수치가 없습니다 [23].
9. Qwen3, DeepSeek, Kimi, GLM, MiniMax의 일반 chat SFT 데이터 구성: 조사하지 않았습니다.
10. Infinity Instruct의 공개 모델 recipe 채택 여부: 확인하지 못했습니다. 단계별 파이프라인은 원문 §2.3~2.4로 확인했습니다 [30].

## References

[1] Self-Instruct: Aligning Language Models with Self-Generated Instructions, https://arxiv.org/abs/2212.10560
[2] Alpaca: A Strong, Replicable Instruction-Following Model (Stanford CRFM blog), https://crfm.stanford.edu/2023/03/13/alpaca.html
[3] LIMA: Less Is More for Alignment, https://arxiv.org/abs/2305.11206
[4] Enhancing Chat Language Models by Scaling High-quality Instructional Conversations, https://arxiv.org/abs/2305.14233
[5] LMSYS-Chat-1M: A Large-Scale Real-World LLM Conversation Dataset, https://arxiv.org/abs/2309.11998
[6] WildChat: 1M ChatGPT Interaction Logs in the Wild, https://arxiv.org/abs/2405.01470
[7] Magpie: Alignment Data Synthesis from Scratch by Prompting Aligned LLMs with Nothing, https://arxiv.org/abs/2406.08464
[8] Scaling Synthetic Data Creation with 1,000,000,000 Personas, https://arxiv.org/abs/2406.20094
[9] Tulu 3: Pushing Frontiers in Open Language Model Post-Training, https://arxiv.org/abs/2411.15124
[10] Olmo 3, https://arxiv.org/abs/2512.13961 (본문 §4.2.1, §5.2.2, Table 17, 28, 29, 30은 https://arxiv.org/html/2512.13961v2)
[11] Nemotron 3 Nano: Open, Efficient Mixture-of-Experts Hybrid Mamba-Transformer Model for Agentic Reasoning, https://arxiv.org/abs/2512.20848 (§3.1)
[12] SmolLM2: When Smol Goes Big -- Data-Centric Training of a Small Language Model, https://arxiv.org/abs/2502.02737
[13] allenai/Dolci-Instruct-SFT 데이터셋 카드, https://huggingface.co/datasets/allenai/Dolci-Instruct-SFT
[14] HuggingFaceTB/smoltalk2 데이터셋 카드, https://huggingface.co/datasets/HuggingFaceTB/smoltalk2
[15] nvidia/Nemotron-SFT-Instruction-Following-Chat-v3 데이터셋 카드, https://huggingface.co/datasets/nvidia/Nemotron-SFT-Instruction-Following-Chat-v3
[16] vault 노트 Tulu 3 (원문 Table 7, 8, 10, 37 요약), `Models/AI2/TULU-3.md`
[17] vault 노트 SmolLM2 (원문 §5.1, Table 9 요약), `Data/Domain-Agnostic/Pre-Training/Data-Filtering/SmolLM2.md`
[18] allenai/WildChat 데이터셋 카드, https://huggingface.co/datasets/allenai/WildChat
[19] 2 OLMo 2 Furious, https://arxiv.org/abs/2501.00656
[20] Nemotron 3 Ultra: Open, Efficient Mixture-of-Experts Hybrid Mamba-Transformer Model for Agentic Reasoning, https://arxiv.org/abs/2606.15007
[21] DataSmith: Synthesizing Multilingual Instruction-Tuning Data with the Help of External Tools (본문 §5.1, Table 9), https://arxiv.org/html/2612.04691v1
[22] PersonaFactory: Stylistic User Prompt Augmentation with Synthetic Persona Bank, https://arxiv.org/abs/2611.34785
[23] Synthesizing Instruction-Tuning Datasets with Contrastive Decoding, https://arxiv.org/abs/2604.13538
[24] Vela: User Behavior as Supervision Sparks LLM Intelligence, https://arxiv.org/abs/2610.14709
[25] PersonaForge: Realistic Multi-Turn User Simulation for Agentic Systems, https://arxiv.org/abs/2608.28378
[26] Llama-Nemotron: Efficient Reasoning Models, https://arxiv.org/abs/2505.00949 (데이터셋 카드 https://huggingface.co/datasets/nvidia/Llama-Nemotron-Post-Training-Dataset)
[27] allenai/tulu-3-sft-mixture 데이터셋 카드, https://huggingface.co/datasets/allenai/tulu-3-sft-mixture
[28] HuggingFaceTB/smoltalk 데이터셋 카드, https://huggingface.co/datasets/HuggingFaceTB/smoltalk
[29] allenai/OLMo-2-1124-7B-SFT 모델 카드, https://huggingface.co/allenai/OLMo-2-1124-7B-SFT
[30] Infinity Instruct: Scaling Instruction Selection and Synthesis to Enhance Language Models, https://arxiv.org/abs/2506.11116
[31] Fixing It in Post: A Comparative Study of LLM Post-Training Data Quality and Model Performance, https://arxiv.org/abs/2506.06522

검증: 2026-12-21 2차 웹 조사(누락 탐색·원문 대조) 반영.
