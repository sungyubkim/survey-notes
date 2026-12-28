# GUI / Computer use agent post-training 데이터 조사

## 결론

GUI agent 데이터는 2024년 하반기의 대규모 grounding 코퍼스(OS-Atlas)와 사람 없이 궤적을 만드는 합성법(AgentTrek의 튜토리얼 재생, OS-Genesis의 역방향 과제 합성)에서 출발했습니다.
2025년에는 사람이 직접 시연한 데스크톱 궤적에 reflective CoT를 붙인 OpenCUA(AgentNet)와, 생성한 궤적을 품질에 따라 CT·SFT·RL 단계로 나눠 넣는 UI-TARS-2의 데이터 플라이휠이 기준이 되었습니다.
2026년 12월 현재 표준은 "실행 가능한 환경 + 실행 가능한 검증기 + 과제"를 함께 합성해 학습하는 방식입니다. CUA-Gym, ScaleCUA(THUDM), Qwen-CUA는 RLVR로, EvoCUA는 RFT와 step 단위 offline DPO로 학습합니다(EvoCUA의 online RL은 예비 실험뿐, 2601.15876 §7). SFT 쪽에서는 실제 문서를 깐 데스크톱에서 한 모델이 목표 생성부터 실행까지 맡는 완전 합성 궤적(ProCUA-SFT)이 사람 시연 데이터(AgentNet)를 넘어섰다는 비교 근거가 나왔습니다[25]. 단, 1 epoch의 step 수가 AgentNet 750, ProCUA 약 4,800으로 다르고, ProCUA는 OSWorld 설정을 시드로 써 앱 분포가 평가와 맞습니다(2606.17321 Fig. 2(a), §4). 하반기에는 환경 자체를 실제 웹·앱에서 재구성하거나(WildAWM, WebAnything) 영상·실패 궤적에서 seed를 넓히는 방향(CUA-Master, NorthCUA)이 더해졌습니다.

## 범위

- 넣는 것: 스크린샷 기반 GUI grounding 데이터, 웹·데스크톱·모바일 navigation 궤적 데이터(SFT), GUI 과제와 검증기를 갖춘 학습 환경(Env/RLVR), 그리고 기술 보고서 중 GUI 데이터 구축 방식을 직접 공개한 것.
- 빼는 것: 벤치마크 자체(OSWorld, ScreenSpot-Pro, AndroidWorld 등)는 "동기"로만 언급합니다. 텍스트 API 호출·MCP 데이터는 06(tool use), 검색·deep research 궤적은 07, 저장소 이슈 해결은 04, 셸 전용 과제는 05가 다룹니다. GUI+CLI 혼합 환경(UI-TARS-2, WildAWM)은 GUI가 주 관찰 공간이므로 이 파일에 둡니다.
- 모델링·추론 기법(GUI-Actor의 좌표 없는 grounding head, GTA1의 test-time scaling, GUI-R1류 RL 알고리즘)은 데이터 기여가 주가 아니므로 탈락 후보로 내립니다.

## 차별점 축

1. **관찰·행동 공간 통일**: 스크린샷만 보고 픽셀 좌표로 행동하는지, 플랫폼 간 행동 공간을 하나로 맞추는지. 논문들은 순수 시각 입력과 크로스 플랫폼 통일을 경쟁합니다.
2. **과제 출처(task sourcing)**: 과제를 사람이 쓰는지, 튜토리얼·영상에서 캐는지, 탐색 후 역으로 붙이는지, 환경 명세에서 합성하는지. 다양성과 실제 사용 분포에 얼마나 가까운지를 경쟁합니다.
3. **궤적 생산자**: 사람 시연, 강한 교사 모델 rollout, 현재 정책의 on-policy rollout 중 무엇으로 궤적을 만드는지. 비용과 분포 일치를 경쟁합니다.
4. **검증 방식**: VLM 판정, trajectory reward model, 실행 가능한 상태 검사기 중 무엇으로 걸러내는지. 보상 신뢰도를 경쟁합니다.
5. **추론 주석(reasoning trace)**: 행동마다 inner monologue·reflection·think-aloud를 붙이는지. 오류 복구 행동을 얼마나 담는지를 경쟁합니다.
6. **환경 규모와 리셋 가능성**: VM·docker·mock 웹앱 몇 개를 동시에 돌리고 상태를 되돌릴 수 있는지. RL 처리량과 앱 커버리지를 경쟁합니다.

## 핵심 논문 (11편, 시간순)

| # | 논문 | 연도 | arXiv ID | 갈래(SFT/Pref/RLVR/Env) | 깊게 판 축 | 앞 데이터의 한계 → 이 논문이 바꾼 것 | 규모 | vault 노트 |
|---:|---|---|---|---|---|---|---|---|
| 1 | OS-ATLAS: A Foundation Action Model for Generalist GUI Agents | 2024 | 2410.23218 | SFT(grounding) | 1, 6 | 플랫폼별로 흩어진 소규모 grounding 데이터 → Windows·Linux·MacOS·Android·web 5개 플랫폼 grounding 합성 toolkit과 통합 코퍼스 | GUI 요소 1,300만 개 이상 [1] | 없음 |
| 2 | Aguvis: Unified Pure Vision Agents for Autonomous GUI Interaction | 2024 | 2412.04454 | SFT | 1, 5 | 텍스트 표현(HTML·a11y tree)과 플랫폼별 행동 공간 의존 → 스크린샷 전용 입력, 크로스 플랫폼 행동 통일, inner monologue 주석, grounding → planning 2단계 학습 | grounding 1.036M, planning·reasoning 35K 궤적 [12] | 없음 |
| 3 | AgentTrek: Agent Trajectory Synthesis via Guiding Replay with Web Tutorials | 2024 | 2412.09605 | SFT | 2, 3, 4 | 사람 주석 궤적의 비용 → 웹 튜토리얼 텍스트를 과제 명세로 바꾸고 VLM agent가 실제 환경에서 재생, VLM 평가기로 검증 | 고품질 궤적당 0.55달러 [3] | 없음 |
| 4 | OS-Genesis: Automating GUI Agent Trajectory Construction via Reverse Task Synthesis | 2024 | 2412.19723 | SFT | 2, 4 | 미리 정한 과제를 실행하는 방식의 다양성 부족과 실환경 괴리 → 먼저 탐색하고 관찰한 전이에서 과제를 역으로 합성, TRM으로 1~5점 가중 | 비교 실험 기준 1K 궤적, 전체 풀 미보고 [4] | 없음 |
| 5 | UI-TARS: Pioneering Automated GUI Interaction with Native Agents | 2025 | 2501.12326 | SFT(+온라인 반복) | 1, 3, 5 | 상용 모델 + 프롬프트 workflow 의존 → 지각·통일 행동·System-2 추론 데이터를 갖춘 end-to-end native agent, 수백 대 VM에서 반성적 온라인 궤적을 반복 수집 | 3단계 학습 전체 약 50B 토큰 [5] | 없음 |
| 6 | Scaling Computer-Use Grounding via User Interface Decomposition and Synthesis (Jedi, OSWorld-G) | 2025 | 2505.13227 | SFT(grounding) | 1, 2 | 짧은 referring expression 중심 grounding → 텍스트 매칭·요소 인식·레이아웃 이해·정밀 조작으로 과제를 분해해 데스크톱 grounding을 합성 | 400만 예제 [6] | 없음 |
| 7 | OpenCUA: Open Foundations for Computer-Use Agents | 2025 | 2508.09123 | SFT | 3, 5 | 폐쇄된 CUA 데이터와 웹·모바일 편중 → 사람 시연 수집 도구, 3개 OS 데스크톱 과제 데이터셋 AgentNet, 시연을 reflective long CoT 상태-행동 쌍으로 변환 | 22.6K 과제, 3개 OS, 200개 이상 앱·웹사이트 [7][8] | 없음 |
| 8 | UI-TARS-2 Technical Report: Advancing GUI Agent with Multi-Turn Reinforcement Learning | 2025 | 2509.02544 | Env + RLVR(+SFT/CT) | 3, 5, 6 | 정적 데이터 고갈과 GUI 전용 조작의 한계 → 데이터 플라이휠(검증 통과 궤적은 SFT로, 실패 궤적은 CT로), think-aloud·interactive 주석, 파일시스템·터미널을 공유하는 hybrid GUI 환경 | VM 수천 대(데이터 수 미확인) [9] | 없음 |
| 9 | EvoCUA: Evolving Computer Use Agents via Learning from Scalable Synthetic Experience | 2026 | 2601.15876 | Env + RFT · offline DPO | 2, 4, 6 | 정적 모방 데이터는 장기 과제의 인과 동역학을 담지 못함 → 실행 가능한 validator와 짝지은 과제 합성 엔진, 수만 개 비동기 sandbox rollout, 실패 궤적을 오류 분석·자기 수정 지도로 변환 | 검증 가능 과제 수만 개("tens of thousands of instances", §3.3), OSWorld-Verified 56.7% [10] | 없음 |
| 10 | CUA-Gym: Scaling Verifiable Training Environments and Tasks for Computer-Use Agents | 2026 | 2605.25624 | Env + RLVR | 4, 6 | 수작업 벤치마크는 앱이 적고 LLM-judge 데이터는 보상이 불안정 → Generator가 초기·정답 상태를, 별도 Discriminator가 보상 함수를 쓰는 적대적 공동 생성, mock 웹앱 Hub로 환경 확장 | RLVR tuple 32,112개, 환경 110개 [11] | 없음 |
| 11 | ProCUA-SFT Technical Report | 2026 | 2606.17321 | SFT | 2, 3 | 사람 시연은 비싸고 다른 정책으로 옮기면 negative transfer가 남 → Kimi-K2.5 하나가 목표 생성·전제조건 판정·실행을 맡아 실제 문서를 깐 데스크톱에서 다수 앱 조합 궤적을 완전 합성 | 궤적 93K, step 단위 SFT 샘플 3.1M, 앱 조합 2,484개 [25] | 없음 |

### 논문별 상세

**1. OS-Atlas (2410.23218)** [1]
- 차별점: 저자들은 오픈 VLM이 상용 모델보다 뒤처지는 지점을 "GUI grounding과 OOD 시나리오"로 짚고, "the largest open-source cross-platform GUI grounding corpus to date"를 내세웁니다.
- 파이프라인: 플랫폼별 합성 toolkit으로 스크린샷과 요소 위치를 수집하고, 요소를 지시문과 짝지어 grounding 예제를 만듭니다.
- 검증: 6개 벤치마크(모바일·데스크톱·웹)로 데이터 효과를 확인합니다.
- 영향: 이후 Aguvis·UI-TARS 같은 native agent가 "grounding 먼저, planning 나중" 구성을 쓰는 기반이 되었습니다. 같은 시기 UGround(2410.05243, 1.3M 스크린샷 위 10M 요소)[2]가 웹 합성만으로 같은 방향을 보였습니다.

**2. Aguvis (2412.04454)** [12]
- 차별점: "directly operates on screen images, standardizes cross-platform interactions and incorporates structured reasoning via inner monologue". 공개 데이터와 학습 recipe를 모두 공개해 닫힌 모델 없이 동작하는 첫 순수 시각 agent임을 내세웁니다.
- 파이프라인: Aguvis Data Collection을 grounding 단계 데이터와 planning·reasoning 단계 데이터로 나누고, 2단계로 학습합니다.
- 규모: grounding split 합계 1.036M, planning & reasoning split 합계 35K 궤적입니다(Appendix Table 10·11) [12].
- 영향: 궤적의 각 행동에 추론 문장을 덧붙이는 구성이 이후 OpenCUA의 reflective CoT, UI-TARS의 System-2 데이터로 이어졌습니다.

**3. AgentTrek (2412.09605)** [3]
- 차별점: "guided replay using web tutorials". 사람 주석 없이 궤적당 0.55달러로 만든다고 밝힙니다.
- 파이프라인: (1) 분류 모델로 인터넷에서 튜토리얼형 텍스트를 수집·필터, (2) 단계별 지시가 있는 구조화된 과제 명세로 변환, (3) VLM agent가 실제 환경에서 실행하고 VLM 평가기가 궤적 정확성을 검증합니다.
- 산출물: HTML 관찰 + 함수 호출 행동, 스크린샷 관찰 + 픽셀 행동의 두 형식을 함께 냅니다.
- 영향: "인터넷의 사용 설명을 과제 seed로 쓴다"는 착안은 VideoAgentTrek(영상)과 2026년 CUA-Master(튜토리얼 영상 seed)로 이어졌습니다.
- 선정 판단: 2차 조사는 웹 브라우저 전용 2024년 데이터이고 평가도 WebArena·Mind2Web 같은 웹 benchmark에 머문다며 ProCUA-SFT로 교체를 제안했습니다. 튜토리얼 seed 착안을 처음 도입해 VideoAgentTrek·CUA-Master가 따라간 전환점이므로 핵심에 남기고, ProCUA-SFT는 교체가 아니라 추가했습니다.

**4. OS-Genesis (2412.19723)** [4]
- 차별점: 궤적 수집 순서를 뒤집습니다. 과제를 먼저 정하지 않고 agent가 먼저 환경과 상호작용한 뒤 그 기록에서 과제를 역으로 도출합니다.
- 파이프라인: CLICK·TYPE·SCROLL로 사람 없이 탐색해 (행동 전 상태, 행동, 행동 후 상태) 삼중항을 모으고, GPT-4o가 전이마다 low-level 지시를 쓴 뒤, low-level 과제 하나마다 그것을 포함할 법한 high-level 과제 하나를 연결하고(2412.19723 §3.2), 그 과제를 다시 실행해 궤적을 얻습니다.
- 검증: Trajectory Reward Model이 완결성(Completion)과 일관성(Coherence)을 1~5점으로 매기고, 불완전한 궤적도 버리지 않고 점수 가중 샘플링에 씁니다.
- 영향: 탐색 기반 역합성은 Explorer(웹), OpenMobile(모바일 환경 memory 기반 과제 합성) 등 2025~2026년 모바일·웹 합성법의 기본 골격이 되었습니다. CVPR 2026 HATS는 OS-Genesis를 직접 비교 대상으로 둡니다[22].

**5. UI-TARS (2501.12326)** [5]
- 차별점: 네 가지 데이터 축을 명시합니다. 대규모 스크린샷 지각 데이터, 플랫폼 통일 행동 공간과 대규모 action trace, 과제 분해·반성·milestone 인식을 담은 System-2 추론 데이터, 수백 대 VM에서 자동 수집·필터·반성 정제하는 온라인 궤적입니다.
- 검증: 온라인 궤적을 필터링하고 반성 데이터로 정제해 반복 학습합니다("reflection tuning"). 선호 학습은 오류 단계와 교정 단계를 짝지은 DPO("Agent DPO")이며, 3단계 학습 전체 데이터는 약 50B 토큰입니다 [5].
- 영향: "native agent + 반복 온라인 수집"을 산업 규모로 처음 보여 UI-TARS-2와 GUI-Owl 계열이 같은 플라이휠 구조를 따랐습니다.

**6. Jedi / OSWorld-G (2505.13227)** [6]
- 차별점: 기존 벤치마크가 grounding을 짧은 referring expression으로 단순화한다고 지적하고, 소프트웨어 상식·레이아웃 이해·정밀 조작을 요구하는 grounding을 "multi-perspective decoupling of tasks"로 합성합니다.
- 검증: OSWorld-G 564개 정밀 주석 샘플과 ScreenSpot-v2·Pro로 평가하고, ablation으로 인터페이스 요소별 특화 데이터를 섞으면 새 인터페이스로 조합 일반화된다고 보고합니다.
- 영향: grounding 개선만으로 범용 모델의 OSWorld 성공률이 5%에서 27%로 올랐다고 보고해 "planner + grounding 전문 모델" 분리 구성을 정당화했습니다. OSWorld-G는 2026년 NorthCUA 같은 보고서의 표준 grounding 지표로 쓰입니다[15].

**7. OpenCUA / AgentNet (2508.09123)** [7][8]
- 차별점: 상용 CUA의 데이터가 닫혀 있다는 문제의식에서 주석 도구·데이터·학습 코드·모델을 모두 공개합니다. AgentNet을 "the first large-scale computer-use task dataset spanning 3 operating systems and 200+ applications and websites"로 소개합니다.
- 파이프라인: 사람의 실제 사용 시연을 수집하고, 이를 reflective long CoT가 붙은 상태-행동 쌍으로 변환합니다. 저자들은 이 변환이 데이터 규모가 커질수록 이득을 유지한다고 보고합니다.
- 규모: Hugging Face 카드 기준 Windows·macOS·Ubuntu에 걸친 사람 주석 과제 22.6K개입니다[8].
- 영향: OpenCUA-72B(OSWorld-Verified 45.0%)는 2026년 초 EvoCUA가 넘어선 비교 기준이 되었습니다[10]. 사람 시연 데이터의 공개 상한선 역할을 합니다. 한계로, ProCUA-SFT는 UI-TARS-1.5-7B를 AgentNet으로 이어 학습하면 OSWorld가 26.3%에서 8~10%로 떨어지는 negative transfer를 보고합니다[25]. 이 비교는 1 epoch step 수가 AgentNet 750, ProCUA 약 4,800으로 다릅니다. AgentNet 규모는 OpenCUA 원문 기준 22,625 과제(Windows 12K, macOS 5K, Ubuntu 5K, 2508.09123 §2.3)이고, ProCUA 원문은 22.5K로 적습니다.

**8. UI-TARS-2 (2509.02544)** [9]
- 차별점: 네 가지 열린 문제(데이터 확장, multi-turn RL, GUI 전용 조작의 한계, 환경 안정성)에 각각 데이터 플라이휠, 안정화한 multi-turn RL, hybrid GUI 환경, 통합 sandbox로 답합니다.
- 파이프라인: Seed1.6 checkpoint에서 시작해 CT → SFT → RL을 반복하고, 매 반복마다 최신 RL 모델이 새 궤적을 생성합니다. 검증 함수 V(s)=1인 샘플은 다음 반복의 SFT로, V(s)=0인 샘플은 CT로 보냅니다.
- 주석: 사후에 추론을 붙이는 방식은 원래 사고 과정을 복원하기 어려워 실패했다고 밝히고, 작업 중 음성으로 생각을 말하는 think-aloud 주석(CT용)과, 모델 후보 행동을 사람이 수락하거나 고치는 interactive 주석(SFT용, on-policy)을 씁니다.
- 환경: 브라우저로 받은 파일을 셸로 바로 처리할 수 있도록 파일시스템을 공유하는 GUI+SDK 환경을 수천 대 VM으로 운영합니다.
- 영향: "실패 궤적을 버리지 않고 하위 단계 데이터로 재배치"하는 설계는 EvoCUA(실패 궤적의 자기 수정 지도)와 NorthCUA(mid-training에 평가기 판정 궤적)로 이어졌습니다.

**9. EvoCUA (2601.15876)** [10]
- 차별점: 정적 데이터의 수동 모방을 한계로 보고, 데이터 생성과 정책 최적화를 하나의 진화 순환으로 묶습니다.
- 파이프라인: 실행 가능한 validator와 짝지은 다양한 과제를 자동 생성하는 합성 엔진, 수만 개의 비동기 sandbox rollout을 돌리는 인프라, 능력 경계를 찾아 성공 루틴은 강화하고 실패 궤적은 오류 분석·자기 수정으로 지도 신호로 바꾸는 반복 학습입니다.
- 결과: OSWorld 56.7%로 OpenCUA-72B(45.0%)와 UI-TARS-2(53.1%)를 넘는다고 보고합니다. 합성 과제 수는 정확히 밝히지 않고 "tens of thousands of instances"(§3.3), 경험 풀은 "tens of thousands of trajectories"(§5.2), RFT 샘플은 20k·226k·1M(§6.4 Table 5)으로 적습니다. 56.7%는 OSWorld-Verified 수치입니다.
- 영향: 2026년 GUI 데이터 논문의 기본 단위가 "궤적"에서 "(과제, 환경, 검증기)"로 바뀐 기점입니다.

**10. CUA-Gym (2605.25624)** [11]
- 차별점: CUA용 RLVR 데이터는 일관된 지시, 실행 가능한 환경, 검증 가능한 보상 세 가지가 함께 필요하다고 정의하고, 수작업 벤치마크(충실하지만 앱이 적음)와 LLM-as-judge 데이터(넓지만 검증 불안정)의 사이를 겨냥합니다.
- 파이프라인: Generator agent가 초기 상태와 정답 상태를 만들고, 별도 Discriminator agent가 과제 명세만 보고 보상 함수를 씁니다. Orchestrator가 실행 결과를 보며 둘을 반복시키고, 최종적으로 LLM 다수결과 agent rollout으로 한 번 더 거릅니다. 환경 부족은 실제 소프트웨어 사용 분포를 따른 mock 웹앱 모음 CUA-Gym-Hub로 메웁니다.
- 결과: 32,112개 검증 tuple(110개 환경: 데스크톱 앱 16개 + CUA-Gym-Hub mock 웹앱 94개) 중 10,858개를 RL 학습 세트로 뽑고, Claude-Sonnet-4-6 rollout 궤적 3,578개로 SFT warm-up을 먼저 한 뒤 GSPO로 학습합니다(2605.25624 §3.1). Qwen3.5-35B-A3B·Qwen3.5-397B-A17B가 OSWorld-Verified 54.5→62.1%·62.2→72.6%를 내고, 학습 환경 밖의 WebArena로도 전이됩니다(A3B 40.8→44.5). 데이터 양(1.4K·3K·12K 튜플)은 RL로 쟀지만, 환경 다양성 효과는 RL이 아니라 SFT distillation으로 쟀고 같은 데이터에서 환경 확대는 "modest"였습니다(§4.2).
- 영향: "보상 작성자와 상태 생성자를 분리"하는 구조는 ScaleCUA(THUDM)의 다중 agent 피드백 루프[13]와 WildAWM의 cross-judge 일관성 검사[14]에서 반복됩니다.

**11. ProCUA-SFT (2606.17321)** [25]
- 차별점: 사람 시연 없이 Kimi-K2.5 하나가 목표 생성·전제조건 판정·실행을 모두 맡는 완전 합성 SFT 데이터입니다.
- 파이프라인: 실제 문서(SpreadsheetBench 912개, Zenodo10K 약 1만 개 발표 자료)와 OSWorld 예시 setup config("Vanilla OSWorld snapshots", 2606.17321 §3.2)의 세 출처에서 시드한 데스크톱에서 2,484개 앱 조합의 합성 궤적 93K를 만들고, 이를 step 단위 SFT 샘플 3.1M으로 펼칩니다[25].
- 결과: UI-TARS-1.5-7B를 1 epoch 학습해 OSWorld 45.0%를 보고합니다(원문 초록은 "UI-TARS 7B"로, Fig. 2와 §4는 UI-TARS-1.5-7B로 적음). 같은 모델을 AgentNet으로 이어 학습하면 26.3%에서 8~10%로 떨어지는 negative transfer도 함께 보여, "사람 시연 vs 완전 합성" 비교 근거가 됩니다[25]. 단, 1 epoch step 수가 AgentNet 750, ProCUA 약 4,800으로 다르고, 저자는 ProCUA 앱 분포가 OSWorld 평가 분포와 맞는 것을 이점의 원인으로 듭니다(§4).
- 영향: 일부가 Nemotron 3 Nano Omni 학습 데이터에 들어갔습니다[25].

## 2026 최신 후보

1. **SCALECUA: Scaling Computer Use Agents with Verifiable Task Synthesis and Efficient Online RL** (2607.11185, 2026-07) [13]: docker와 반복 상호작용하는 VeriGen으로 24K개 이상의 검증 가능 과제와 약 3K개의 고품질 RL 과제를 만들고, 과제별 능력을 추적해 학습 경계에 rollout을 배분하는 Frontier Sampling을 붙입니다. Qwen3.5-9B 기반으로 OSWorld 68.7%를 보고합니다. 2025년 OpenGVLab의 같은 이름 논문(2509.15221)과 다른 논문입니다.
2. **Qwen-CUA: Native Computer Use for (almost) Everything** (2608.02352, 2026-08) [16]: 397B-A17B 백본, 약 100,000 vCPU의 rollout fleet, 약 40,000개 검증 가능 과제와 일상·전문 소프트웨어의 개인화된 장기 workflow를 공개한 대형 연구소 CUA 보고서입니다. 반복 학습마다 SFT 데이터를 갱신하고 RL 과제 난이도를 재보정합니다.
3. **Agent World Model in the Wild (WildAWM)** (2610.26828, 2026-10) [14]: GUI·MCP·CLI를 함께 지원하는 실행 환경을 오픈 모델만으로 합성하고, solvability·난이도·검증기 신뢰도를 실행 기반 품질 게이트(이종 agent rollout, cross-judge 일관성, 반사실 probe)로 보장합니다. 341개 장기 환경-과제 쌍만으로 8개 OOD 벤치마크에서 이득을 보고합니다.
4. **NorthCUA Technical Report** (2611.02102, 2026-11) [15]: 과제·환경·검증기를 함께 늘리는 Experience Flywheel, 온라인 매뉴얼을 검색해 아이콘만으로 알 수 없는 전문 소프트웨어 컨트롤의 grounding 질의를 만드는 문서 기반 grounding, skill 축적과 milestone checkpoint로 어려운 과제의 성공 궤적을 만드는 방식을 묶었습니다. mid-training에 궤적 10만 개 이상, 검증된 장기 SFT에 약 3,000개 궤적을 씁니다. 세부는 mid-training의 broad task corpus가 궤적 100,000개 이상·GUI 단계 400만 이상(§5.1, Table 3, 데스크톱·웹 구분 없음), 단일 step grounding 약 40,000이고, 장기 SFT는 약 3,000 궤적·약 31만 GUI 단계입니다[15]. NorthCUA-Pro는 OSWorld-Verified 88.6%를 보고합니다.
5. **CUA-Master** (2611.03126, 2026-11) [17]: YouTube·TikTok·Bilibili 튜토리얼 영상에서 seed 과제를 캐서 재사용 가능한 능력 primitive로 쪼갠 뒤, primitive 수 K와 앱 수 N을 지정해 검증 가능한 과제로 재조립합니다. 실패 rollout은 VM 스냅샷으로 되감아 유효한 앞부분부터 다시 시도합니다. Qwen-3.5-27B 기반으로 OSWorld Verified 80.2를 보고합니다[17].

## 탈락 후보

- SeeClick (2401.10935) [18]: GUI grounding 사전학습을 처음 제기했지만 규모와 플랫폼 범위에서 OS-Atlas·UGround에 대체되었습니다.
- UGround (2410.05243) [2]: 웹 합성만으로 10M 요소 grounding을 보인 전환점이지만, 같은 시기·같은 역할의 OS-Atlas를 대표로 남겼습니다(OS-Atlas 상세에서 함께 언급).
- Explorer (2502.11357) [19]: 94K 웹 궤적을 궤적당 28센트로 만든 탐색 기반 합성이지만 웹 전용이고 방법이 OS-Genesis·AgentTrek 계보에 포함됩니다.
- GUI-Actor (2506.03143), GTA1 (2507.05791), GUI-R1(vault `Training/Applications/Agent/GUI-R1.md`): 데이터가 아니라 grounding head·test-time scaling·RL 알고리즘이 주 기여입니다.
- CoAct-1 (2508.03923), UltraCUA (2510.17790): GUI와 코드·도구 행동을 섞는 hybrid action 시스템이 주 기여이며 tool use(06)와 경계가 겹칩니다.
- Mobile-Agent-v3 / GUI-Owl (2508.15144), Mobile-Agent-v3.5 / GUI-Owl-1.5 (2602.16855) [20]: hybrid 데이터 플라이휠과 thought 합성을 쓰지만 구조가 UI-TARS-2와 겹치고 데이터 자체는 공개 범위가 확인되지 않았습니다. 모바일 대표 모델 보고서로서 채택 현황 참고용입니다.
- ScaleCUA (2509.15221, OpenGVLab) [26]: Windows·macOS·Linux·Android·iOS·Web 6개 플랫폼의 크로스 플랫폼 데이터입니다(GUI Understanding 471K, GUI Grounding 17.1M, Task Completion은 weak-semantic 궤적 15K+와 goal-directed 궤적 4K). grounding은 OS-Atlas, 공개 궤적 데이터는 OpenCUA가 대표하므로 핵심에 넣지 않았습니다.
- VideoAgentTrek (2510.19488) [21]: 39,000개 YouTube 영상에서 1.52M 상호작용 단계를 inverse dynamics로 추출한 전환점 후보지만, 2026년에 같은 영상 seed 착안을 CUA-Master가 RLVR까지 확장했으므로 최신 후보 쪽을 남겼습니다.
- GUI-360° (2511.04307): Windows 오피스 앱 1.2M 실행 단계로 범위가 좁고 벤치마크 성격이 강합니다.
- Fara-7B / FaraGen (2511.19663): 궤적당 약 1달러의 웹 궤적 합성이지만 웹 전용이고 방법이 기존 propose-solve-verify 틀 안에 있습니다.
- OpenMobile (2604.15093), PhoneWorld (2605.29486), SEE (2607.18046), ScaleWoB (2605.25160): 2026년 모바일·웹 환경 합성의 대표 사례입니다. 모바일 deck을 따로 둔다면 OpenMobile(learner·expert 정책 전환으로 오류 복구 데이터 확보)을 우선 추가할 만합니다.
- OpenComputer (2605.19769): 33개 앱 1,000개 과제의 상태 검사 검증기를 제시하지만 주 산출물이 평가용 벤치마크입니다.
- SCOPE-Gen (2609.22178, 논문 제목 "Beyond Task Completion: Training Capable and Safe Computer-Use Agents") [28]: 검증 가능한 과제를 위험 변형과 짝짓는 CUA 안전 데이터로, 15(safety)에서 다루는 편이 맞습니다.
- CUA-Lite (2610.26071) [27]: 12개 benchmark 통합 환경과 VM 없는 sandbox로 30,000개 이상 검증 가능 과제를 만들고 주요 공개 CUA 데이터를 통일 형식으로 변환하지만, 데이터보다 플랫폼 기여가 큽니다.
- WebAnything (2610.37786, vault `Data/Agentic/SFT/WebAnything-From-the-Wild-Web-to-Scalable-Agent-Environments.md`): 실제 사이트를 증거 기반으로 재구성한 244개 사이트·12,984개 과제 환경이지만 웹 전용이고, 최신 후보 5편 한도에서 GUI·CLI 공통 환경인 WildAWM을 우선했습니다.

## 2026년 12월 채택 현황

- OpenCUA 모델 계열은 AgentNet 사람 시연을 reflective CoT로 변환한 데이터로 학습합니다[7].
- UI-TARS-2는 Seed1.6에서 출발해 자체 데이터 플라이휠(think-aloud·interactive 주석 + 반복 RL 궤적)로 학습합니다[9].
- EvoCUA는 OpenCUA-72B와 UI-TARS-2를 비교 기준으로 두고 자체 합성 과제·검증기로 학습합니다[10].
- ScaleCUA(THUDM)는 Qwen3.5-9B에 VeriGen 과제로 online RL을 적용합니다[13].
- Qwen-CUA는 약 40,000개 검증 가능 과제와 개인화된 장기 workflow로 SFT와 RL을 반복합니다[16].
- NorthCUA는 공개 UI 데이터셋, 웹 수집 스크린샷, agent 궤적 중간 상태를 OmniParser로 주석해 grounding 데이터를 만들고, Qwen3.5 기반 모델을 mid-training → 장기 SFT → 데스크톱·웹 공동 GRPO로 학습합니다[15].
- CUA-Master는 Qwen-3.5-27B에 튜토리얼 영상 seed 기반 합성 과제로 SFT 후 RL을 적용합니다[17].
- GLM-5V-Turbo는 element perception → GUI grounding → 단일 단계 행동 → 궤적 수준 예측의 계층형 GUI SFT 데이터를 씁니다(vault `Models/ZAI/GLM-5V-Turbo-Toward-a-Native-Foundation-Model-for-Multimodal-Agents.md`)[23].
- Kimi K2.5는 vision 사전학습 코퍼스에 grounding·agent 데이터를 넣고, 외부 도구 없이 GUI 행동만으로 OSWorld-Verified 63.3을 보고합니다(§5.1.2, 이 점수를 시각 RL에 귀속하지는 않음)(vault `Models/Moonshot/Kimi-K2.5-Visual-Agentic-Intelligence.md`)[24].
- ProCUA-SFT 데이터 일부가 Nemotron 3 Nano Omni 학습에 들어갔습니다[25].
- Jedi 데이터는 범용 foundation model의 grounding 보강용으로 OSWorld 5%→27% 효과가 보고되었지만[6], 위 대형 공개 모델 보고서가 OS-Atlas·Jedi·AgentNet을 직접 학습 데이터로 명시했는지는 확인하지 못했습니다(미확인).

## 미확인 항목

1. UI-TARS-2 데이터 플라이휠의 궤적 수(abs, 2.3절, 본문 HTML에 수치 없음).
2. EvoCUA가 합성한 과제·validator의 정확한 수(원문은 "tens of thousands of instances"까지만 밝힘).
3. Qwen-CUA·Kimi·GLM 등 2026년 대형 공개 모델 보고서가 OS-Atlas·Jedi·AgentNet 같은 공개 GUI 데이터를 학습에 직접 썼는지 여부. 반대 방향으로 ProCUA-SFT 일부가 Nemotron 3 Nano Omni 학습에 들어갔다는 것만 확인했습니다[25].

## References

[1] OS-ATLAS: A Foundation Action Model for Generalist GUI Agents, https://arxiv.org/abs/2410.23218
[2] Navigating the Digital World as Humans Do: Universal Visual Grounding for GUI Agents (UGround), https://arxiv.org/abs/2410.05243
[3] AgentTrek: Agent Trajectory Synthesis via Guiding Replay with Web Tutorials, https://arxiv.org/abs/2412.09605
[4] OS-Genesis: Automating GUI Agent Trajectory Construction via Reverse Task Synthesis, https://arxiv.org/abs/2412.19723
[5] UI-TARS: Pioneering Automated GUI Interaction with Native Agents, https://arxiv.org/abs/2501.12326
[6] Scaling Computer-Use Grounding via User Interface Decomposition and Synthesis, https://arxiv.org/abs/2505.13227
[7] OpenCUA: Open Foundations for Computer-Use Agents, https://arxiv.org/abs/2508.09123
[8] xlangai/AgentNet 데이터셋 카드, https://huggingface.co/datasets/xlangai/AgentNet
[9] UI-TARS-2 Technical Report: Advancing GUI Agent with Multi-Turn Reinforcement Learning, https://arxiv.org/abs/2509.02544
[10] EvoCUA: Evolving Computer Use Agents via Learning from Scalable Synthetic Experience, https://arxiv.org/abs/2601.15876
[11] CUA-Gym: Scaling Verifiable Training Environments and Tasks for Computer-Use Agents, https://arxiv.org/abs/2605.25624
[12] Aguvis: Unified Pure Vision Agents for Autonomous GUI Interaction, https://arxiv.org/abs/2412.04454
[13] SCALECUA: Scaling Computer Use Agents with Verifiable Task Synthesis and Efficient Online RL, https://arxiv.org/abs/2607.11185
[14] Agent World Model in the Wild: Computer-Use Agent Environment Synthesis, https://arxiv.org/abs/2610.26828
[15] NorthCUA Technical Report: Turbocharging Computer-Use Agents through Experience at Scale, https://arxiv.org/abs/2611.02102
[16] Qwen-CUA: Native Computer Use for (almost) Everything, https://arxiv.org/abs/2608.02352
[17] CUA-Master: Scaling Computer-use Agents through Open-World Recursive Improvements, https://arxiv.org/abs/2611.03126
[18] SeeClick: Harnessing GUI Grounding for Advanced Visual GUI Agents, https://arxiv.org/abs/2401.10935
[19] Explorer: Scaling Exploration-driven Web Trajectory Synthesis for Multimodal Web Agents, https://arxiv.org/abs/2502.11357
[20] Mobile-Agent-v3.5: Multi-platform Fundamental GUI Agents, https://arxiv.org/abs/2602.16855
[21] VideoAgentTrek: Computer Use Pretraining from Unlabeled Videos, https://arxiv.org/abs/2510.19488
[22] HATS: Hardness-Aware Trajectory Synthesis for GUI Agents (CVPR 2026), https://openaccess.thecvf.com/content/CVPR2026/papers/Shao_HATS_Hardness-Aware_Trajectory_Synthesis_for_GUI_Agents_CVPR_2026_paper.pdf
[23] GLM-5V-Turbo: Toward a Native Foundation Model for Multimodal Agents, https://arxiv.org/abs/2604.26752
[24] Kimi K2.5: Visual Agentic Intelligence, https://arxiv.org/abs/2602.02276
[25] ProCUA-SFT Technical Report, https://arxiv.org/abs/2606.17321
[26] ScaleCUA: Scaling Open-Source Computer Use Agents with Cross-Platform Data, https://arxiv.org/abs/2509.15221
[27] CUA-Lite: An Open Platform for Computer Use Agents, https://arxiv.org/abs/2610.26071
[28] Beyond Task Completion: Training Capable and Safe Computer-Use Agents, https://arxiv.org/abs/2609.22178

검증: 2026-12-21 2차 웹 조사(누락 탐색·원문 대조) 반영. 2026-12-22 08 deck 서사 표(4절)가 지적한 8곳과 NorthCUA·Kimi K2.5 서술을 원문대로 고침.
