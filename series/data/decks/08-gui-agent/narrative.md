# GUI / Computer use deck 논문 서사 표

이 문서는 08 GUI / Computer use deck을 만들기 전에 [PRINCIPLES.md](../PRINCIPLES.md)의 "논문 서사" 절을 적용해 준비한 서사 표입니다. deck은 아직 없으므로 진단표 없이 서사 표, 계보 연결 설계, 통념을 뒤집은 논문, 조사 파일과 어긋난 서술, 장 구성 제안을 둡니다. 핵심 논문 11편은 [조사 파일](../../research/08-gui-agent.md)의 표(26~38줄)를 따랐고, 원문 확인은 2026-12-22에 arXiv HTML 본문을 직접 읽어 했습니다. 칸마다 arXiv ID와 절·표·그림 위치를 적었고, 확인한 HTML 버전은 References에 있습니다.

결론부터 적습니다. 11편 모두 ①②④⑤를 원문으로 채웠고, ①②④⑤ 44칸 중 근거 없는 칸은 없습니다. "다음 ①" 칸은 CUA-Gym과 ProCUA-SFT 두 곳이 근거 없음입니다(핵심 11편 안에 두 논문의 한계를 문제로 삼은 뒤 논문이 없음). ④는 11편 모두 통제 비교가 있지만, 그림에만 수치가 있거나 데이터 양·학습 step이 같이 바뀌는 경우는 단서를 붙였습니다. 계보도는 네 갈래(grounding 코퍼스, 사람 시연·주석 기반 native agent, 사람 없는 궤적 합성, 환경·검증기 합성)와 화살표 12개를 제안합니다. 단독 장은 ProCUA-SFT를 추천하고, OS-Genesis와 UI-TARS-2의 VLM 보상 결과는 조건부입니다. 조사 파일에서 원문과 어긋난 서술은 8곳입니다(4절). 예상 장 수는 40장이고, 조건부 2장을 받으면 42장입니다.

## 1. 서사 표

칸마다 원문 위치를 괄호에 적었습니다. 인용은 원문 그대로입니다. "다음 ①"은 계보도에서 뒤에 오는 논문이 실제로 무엇을 문제로 삼았는지이며, 연결 판정은 2절에서 합니다. 원문이 앞 데이터의 한계를 밝히지 않은 경우는 원문의 실제 동기를 적고 그렇게 표시했습니다.

### OS-Atlas (arXiv 2410.23218v1)

| 박자 | 내용 | 원문 근거 |
|---|---|---|
| ① 문제 | 오픈 VLM 기반 GUI action model은 grounding과 OOD 일반화가 약해 실무자가 GPT-4o 같은 상용 모델에 기댑니다. 원인은 둘입니다. 공개 grounding 코퍼스가 웹·모바일에 몰려 데스크톱 스크린샷이 사실상 없고(Table 1: SeeClick·GUICourse·CogAgent 모두 데스크톱 0), 데이터셋마다 같은 행동을 다른 이름("tap"과 "click")으로 적어 섞어 학습하면 성능이 떨어집니다(통일 전 행동 종류 17개) | Abstract "significant performance lag ... particularly in GUI grounding and Out-Of-Distribution (OOD) scenarios", §1 "First, most existing VLMs are rarely pretrained on GUI screenshot images", "Second, ... action naming conflicts", §3.2 Table 1, §5.3 "from 17 to 10" |
| ② 핵심 통찰 | GUI는 플랫폼이 달라도 같은 설계 원리를 따르므로, 데스크톱·모바일까지 덮는 대규모 grounding 사전학습과 행동 이름 통일이 OOD 일반화를 결정합니다 | §1 "Given that all GUIs operate under similar design principles, we believe that pre-training on such a comprehensive corpus would enable GUI agents to achieve better GUI grounding", §3.3 |
| ④ 근거 | 통제 비교(같은 backbone): Qwen2-VL-7B 원 모델이 ScreenSpot 평균 42.89인데, 같은 모델에 grounding 사전학습만 더한 OS-Atlas-Base-7B는 82.47입니다(planner 없는 standard 설정). OSWorld에서 GPT-4o planner를 고정하고 grounding 모듈만 바꾸면 SeeClick 9.21 → OS-Atlas-Base-7B 14.63입니다(사람 72.36). 사전학습 제거·통일 행동 공간 제거·웹 데이터만 사용 ablation은 그림(Fig. 4, Fig. 5)에만 수치가 있습니다 | §4.2 Table 2, §4.3 Table 3, §4.2 "Ablation", §5.3 Fig. 5 |
| ⑤ 남은 한계 | 한계 절은 없습니다. 원문이 스스로 적은 것은 셋입니다. ScreenSpot 정확도는 데이터 규모 효과를 잘 잡지 못해 "more challenging benchmarks and improved metrics"가 필요합니다. 데스크톱은 agent 미세조정 데이터가 없습니다(웹 7k, 데스크톱 0). 웹 데이터만으로 사전학습하면 다른 플랫폼으로 일반화하지 못합니다. Grounding 모드는 GPT-4o planner에 기대고, 그래도 OSWorld 14.63으로 사람과 차이가 큽니다 | §4.2 "it underscores the need for more challenging benchmarks", §5.3 "7k samples for web and none for desktop", §4.2 Ablation (2), Table 3 |
| 다음 ① | Jedi는 OS-Atlas를 포함한 웹 구조 기반 grounding 데이터가 "coarse-grained" 신호만 주고 세밀한 조작을 담지 못하며, 벤치마크는 짧은 referring expression으로 단순화되어 ScreenSpot-v2가 약 90%에서 포화했다고 지적합니다. Aguvis는 OS-Atlas를 관련 연구로만 인용하고, ①의 "추론은 상용 모델에 기댐"은 UGround·OmniParser를 지목합니다 | 2505.13227 §1 "(e.g., SeeClick [10], UGround [15], OmniParser [26], OS-Atlas [45], Aria-UI [49])", "saturation at early stages (~90%)", 2412.04454 §1 "depend heavily on closed-source language models for reasoning (Gou et al., 2024; Lu et al., 2024)" |

### Aguvis (arXiv 2412.04454v2)

| 박자 | 내용 | 원문 근거 |
|---|---|---|
| ① 문제 | 기존 GUI agent는 HTML·a11y tree 같은 텍스트 관찰에 기대 입력이 4K 토큰을 넘고 GUI가 복잡할수록 길어집니다. 플랫폼마다 행동 공간이 달라 환경 간 학습이 막히고, grounding이 불안정하거나 추론을 상용 LLM에 맡기며, 추론 없이 저수준 행동을 바로 내는 "reactive" 학습에 머뭅니다 | §1 "input observation is lengthy (more than 4K)", "heterogeneous action spaces across different platforms prevent effective cross-environment learning", "depend heavily on closed-source language models for reasoning", "reactive low-level actions" |
| ② 핵심 통찰 | 관찰을 스크린샷 하나로, 행동을 pyautogui 하나로 통일하면 플랫폼별 데이터를 한데 모아 학습할 수 있고, 각 행동 앞에 사후 설명이 아닌 예측형 inner monologue를 붙여야 planning이 학습됩니다 | §2.2 "unifies both observation and action spaces across platforms", §2.3 "the generated inner monologues are predictive rather than post-hoc explanations" |
| ④ 근거 | 통제 비교: Aguvis-7B(Qwen2-VL) 학습 데이터에서 inner monologue만 빼면 AndroidControl Low-Level step SR 80.5 → 69.1, ScreenSpot 84.4 → 79.3으로 떨어집니다. 플랫폼 통합 ablation은 MM-Mind2Web cross-task에서 웹+모바일 58.5 대 웹만 53.1이지만, 궤적 수도 35k 대 6k로 함께 달라 통제가 아닙니다 | §4.2 Table 6 "(d) w/o Inner Monologue", §4.3 Table 7 |
| ⑤ 남은 한계 | ScreenSpot 50개 오류 분석에서 40%는 여러 대상을 가리킬 수 있는 모호한 지시, 60%는 grounding 오류이고, 모델은 모호할 때 불확실성을 표시하거나 거절하지 못합니다. 궤적은 웹·모바일뿐이어서 OSWorld 단독 실행은 10.26%입니다. inner monologue는 GPT-4o가 정답 행동을 보고 생성했고, 사람 평가에서 86.7%가 정답 행동·목표와 맞았습니다 | §4.5 "40% stem from ambiguous instructions", "lacks the ability to indicate uncertainty or refuse actions", §4.3 "trained exclusively on web and mobile trajectory data", Table 8, §2.3 "86.7%" |
| 다음 ① | UI-TARS는 정답 행동을 조건으로 thought를 역주석하면(ActRe) 행동과 우연히 맞을 뿐 인과가 없는 false positive가 생기고, 오프라인 데이터는 오류 없는 이상적 궤적이라 오류 복구를 배우지 못한다고 지적합니다. 이 지적에서 Aguvis를 지목하지는 않습니다. OpenCUA는 reflective long CoT를 빼면 "the CoT reduces to that used by Aguvis"라고 적고 그 차이를 ablation으로 잽니다 | 2501.12326 §4.4 "(2) Thought Bootstrapping: reverse annotation ... can lead to false positives", §4.5 "most offline datasets contain idealized, error-free trajectories", 2508.09123 §5 |

### AgentTrek (arXiv 2412.09605v2)

| 박자 | 내용 | 원문 근거 |
|---|---|---|
| ① 문제 | 고품질 궤적(목표, 관찰, 추론, grounded 행동)은 온라인에 거의 없고, 기존 방식은 비싼 사람 주석에 기대 규모를 키울 수 없습니다. 비교 표의 기존 학습용 궤적 데이터는 80~2,482개이고 중간 추론을 담은 것이 없습니다 | Abstract "Existing approaches rely on expensive human annotation, making them unsustainable at scale", §1, Table 1(RUSS 80, ScreenAgent 203, WebLINX 969, MM-Mind2Web 1,009, GUIAct 2,482) |
| ② 핵심 통찰 | 인터넷 튜토리얼은 단계별 지시를 이미 담고 있으므로, 이를 과제 명세로 바꿔 VLM agent가 실제 웹에서 따라 하게 하면 목표만 줄 때보다 성공 궤적을 훨씬 많이 얻습니다 | Abstract "guided replay using web tutorials is a practical and scalable strategy", §4 "the use of internet-sourced tutorials enhances execution quality" |
| ④ 근거 | 구축 단계 통제 비교: 같은 400과제에서 튜토리얼 단계를 따르면 재생 성공률 52%(유효 궤적 208개), 상위 목표만 주면 15.78%(63개)입니다. 학습 비교: Qwen2-VL-7B를 AgentTrek 전체로 학습하면 MM-Mind2Web cross-domain step SR 45.0%로, 사람이 주석한 Mind2Web 학습 split의 47.7%에 근접합니다(두 데이터의 양은 맞추지 않음). headline: Qwen2.5-32B-Instruct + AgentTrek이 WebArena 22.40% | §4 "Realism through Authentic Environments", Fig. 7, Table 4 |
| ⑤ 남은 한계 | 저자는 웹사이트 변화에 대한 적응과 현재 11개 과제 범주를 넘는 확장을 향후 과제로 둡니다. 데이터는 웹 전용(127개 사이트)이고, GPT-4o 평가기는 사람 판정과 84.0% 일치합니다. 원문 안에서도 규모가 10,398개 성공 궤적과 "nearly 5,000 verified trajectories"로 다르게 적혀 있습니다 | §4 "Research Challenges ... dynamic adaptation to website changes and broader task coverage beyond the current 11 categories", §2.2 Table 2 "84.0%", §4 "Diversity and Scale", "Comparison with Existing Datasets" |
| 다음 ① | OpenCUA는 기존 공개 GUI 데이터가 grounding·모바일·웹 중 한 영역에 머문다고 지적하고 Table 2에서 AgentTrek을 웹으로 분류합니다. ProCUA-SFT도 AgentTrek을 웹 환경의 합성으로 묶습니다 | 2508.09123 §1 "they either focus on specific domains (grounding ..., mobile ..., or web ...)", Table 2, 2606.17321 §2 "In web environments, AgentTrek" |

### OS-Genesis (arXiv 2412.19723v3)

| 박자 | 내용 | 원문 근거 |
|---|---|---|
| ① 문제 | 궤적 수집은 사람 주석(비쌈)이나 미리 정한 과제를 모델이 실행하는 합성에 기댑니다. 미리 정한 상위 과제는 다양성과 규모를 묶고, 중간 단계 오류나 목표 불일치로 불완전한 궤적이 생기며, 합성 데이터와 실제 환경 사이에 간극이 큽니다. 원문은 앞 방식의 실패를 비율로 재지 않았고, 자기 실험의 Task-Driven 기준선(1K 궤적, Qwen2-VL-7B AndroidWorld 6.25%)이 그 수치 역할을 합니다 | Abstract "unable to guarantee data quality ... limited data diversity and significant gaps between synthetic data and real-world environments", §1 "(1) it heavily depends on pre-defined high-level tasks", "(2) it struggles to ensure data quality", Table 1 |
| ② 핵심 통찰 | 과제를 먼저 정하면 환경과 어긋나므로, 먼저 환경과 상호작용해 관찰한 상태 전이에서 과제를 거꾸로 만들어야 실행 가능하고 다양한 과제가 됩니다 | §1 "OS-Genesis begins by exploring the functionality of GUI environments", "it naturally bridges the gap between abstract instructions and the dynamic nature of GUIs", §5.4 "Pre-defined tasks sometimes fail to align with the dynamic environment" |
| ④ 근거 | 통제 비교: 같은 1K 궤적(평균 6.4 step)으로 Qwen2-VL-7B를 학습하면 AndroidWorld SR이 Task-Driven 6.25%, Self-Instruct(1.5K 궤적) 9.82%, OS-Genesis 17.41%입니다. 같은 수의 사람 작성 과제(AndroidControl 500개)를 GPT-4o로 실행한 데이터보다도 OS-Genesis 과제가 높습니다(수치는 Fig. 7 그림에만 있음). 사람이 모은 AndroidControl 궤적 1K와 비교하면 평균 성공률 기준 80% 이상을 유지합니다 | §4.2 "both the Task-Driven baseline and OS-Genesis use 1K trajectories", Table 1, §5.4 Fig. 7, Fig. 8 "the performance retention rate of OS-Genesis data surpasses 80%" |
| ⑤ 남은 한계 | 탐색·과제 실행·보상 모델 모두 GPT-4o에 기댑니다. 오픈 VLM은 온라인 환경에서 지시를 따라 탐색하지 못하기 때문입니다. 성공 궤적의 수가 실행 모델의 능력에 묶이고, 데이터를 늘리면 성능이 포화합니다. 사람 궤적 대비 성능은 80% 수준에 머뭅니다 | Limitations "Proprietary Models", "Model-based Trajectory Construction ... constrained by the capabilities of the task-executing model", §5.3 "saturation emerges at larger data scales", §5.4 |
| 다음 ① | ProCUA-SFT는 LLM이 만든 과제가 존재하지 않는 파일·앱을 가리켜 rollout을 낭비한다는 같은 문제를 들고, 같은 모델이 과제 생성과 실행을 함께 맡아 계획자와 실행자의 능력 차이를 없앤다고 적습니다. 다만 OS-Genesis를 인용하지 않습니다. OpenCUA는 Table 2에서 OS-Genesis를 모바일 데이터로 분류합니다 | 2606.17321 §1 "LLM-generated tasks often reference non-existent files or unavailable applications", §3.3 "prunes the gap in which a stronger planner proposes goals that a weaker actor cannot execute", 2508.09123 Table 2 |

### UI-TARS (arXiv 2501.12326v1)

| 박자 | 내용 | 원문 근거 |
|---|---|---|
| ① 문제 | 당시 GUI agent는 GPT-4o 같은 상용 모델을 전문가 프롬프트와 workflow로 감싼 framework라 과제·인터페이스가 바뀌면 깨지고, 경험으로 파라미터를 갱신하지 못합니다. end-to-end 모델로 가려면 지각·추론·행동을 한 흐름에 담은 데이터가 필요한데 그런 데이터가 없고, 오프라인 데이터는 오류 없는 이상적 궤적뿐이라 오류 복구를 가르치지 못합니다. 원문은 앞 데이터의 부족을 수치로 재지 않았고, 비교 수치는 Claude Computer-Use의 OSWorld 14.9(15 step)입니다 | Abstract "depend on heavily wrapped commercial models (e.g., GPT-4o) with expert-crafted prompts and workflows", §2.2 "Key Limitations of Agent Frameworks", §1 "(2) ... a fundamental data bottleneck", §4.5 "most offline datasets contain idealized, error-free trajectories" |
| ② 핵심 통찰 | native agent의 능력은 데이터로 정해지므로, 지각·통일 행동·System-2 thought 데이터를 갖추고, 수백 대 VM에서 모델 자신의 온라인 궤적과 그 오류·교정 쌍을 반복해서 모아 학습해야 합니다 | §1 "agent models are inherently data-driven", §4.5 "Reflection Tuning ... exposes the model to real-world errors made by itself with their corrections" |
| ④ 근거 | 통제 비교: 같은 SFT 모델에 반성 교정 쌍 DPO 단계만 더하면 OSWorld(15 step)가 72B 18.8 → 22.7, 7B 17.7 → 18.7입니다. 지각·tutorial·thought 데이터 각각의 ablation은 없습니다. headline: Qwen2-VL을 약 50B 토큰으로 이어 학습한 UI-TARS-72B-DPO가 OSWorld 24.6(50 step), UI-TARS-72B-SFT가 AndroidWorld 46.6입니다 | §5.4 Table 9 "(3) Comparing the results of SFT model and DPO model", §4.6 "approximately 50B tokens" |
| ⑤ 남은 한계 | System-2 thought는 단일 샘플(Bo1)에서 in-domain 성능이 System-1보다 약간 낮고, BoN 16·64에서야 앞섭니다. 저자는 한 번에 맞히게 하는 reinforced fine-tuning을 다음 방향으로 들고, 결론에서 능동·평생 학습을 앞으로의 과제로 둡니다. 반성 데이터는 사람이 오류 step을 찾아 교정해야 합니다 | §5.5 "at N=1, system-2 reasoning performs slightly worse", "This could be accomplished through techniques like reinforced fine-tuning", §6 "the future lies in the integration of active and lifelong learning", §4.5 "We asked annotators to identify this error" |
| 다음 ① | UI-TARS-2는 UI-TARS를 [49]로 직접 인용하며, 공개 데이터가 빨리 고갈되고(특히 중국어 앱), 행동만 있고 추론이 빠진 데이터로는 겉모습만 흉내 내며, 사람이 사후에 오류를 고치는 방식([49])은 실패 뒤에야 약점을 드러내는 offline 방식이라 비효율적이라고 적습니다. multi-turn RL의 확장도 ①로 듭니다 | 2509.02544 §2.4.1 "publicly available data is inherently scarce and easily exhausted", §2.4.2 "Prior approaches mitigate this by asking annotators to correct errors in pre-collected trajectories [49]. However, this procedure remains fundamentally offline", §1 "(2) Scalable multi-turn RL" |

### Jedi / OSWorld-G (arXiv 2505.13227v3)

| 박자 | 내용 | 원문 근거 |
|---|---|---|
| ① 문제 | 기존 grounding은 짧은 referring expression으로 단순화되어 소프트웨어 상식, 레이아웃 이해, 슬라이더·문자 단위 선택 같은 세밀한 조작을 다루지 않습니다. ScreenSpot-v2는 약 90%에서 포화했습니다. 데이터는 웹페이지 구조에서 뽑아 거친 요소 인식만 주거나(SeeClick, UGround, OS-Atlas), 사람 주석이라 비싸서 늘리기 어렵습니다(Aguvis, UI-TARS) | Abstract "Current benchmarks oversimplify grounding tasks as short referring expressions", §1 "show saturation at early stages (~90%)", "lacks fine-grained operational capabilities", "due to high manual annotation costs, struggles to scale" |
| ② 핵심 통찰 | grounding을 아이콘·컴포넌트·레이아웃으로 나눠 각각 코드 렌더링·역공학·디자인 원본에서 합성하면, 세밀한 조작과 레이아웃 이해를 담은 데이터를 늘릴 수 있고 섞으면 새 인터페이스로 조합 일반화합니다 | Abstract "multi-perspective decoupling of tasks", "combining specialized data for different interface elements enables compositional generalization", §2.2 |
| ④ 근거 | 통제 비교(planner 고정, grounding 모델만 교체): GPT-4o 단독 OSWorld 5.0, + Aguvis-72B 17.0, + Jedi-7B 27.0(4회 평균)입니다. o3 단독 23.0, + Jedi-7B 51.0입니다. 같은 backbone 비교: Qwen2.5-VL-7B의 OSWorld-G 31.4가 Jedi-7B에서 54.1이 됩니다. 데이터 비율 10~100% 실험은 포화 없이 오르고, 한 종류만 늘리면 흔들리고 섞어 늘리면 안정적입니다(수치는 Fig. 6 그림에만 있음) | §3.2 Table 6, §3.1 Table 5, §4.2 Fig. 6 |
| ⑤ 남은 한계 | 수행 불가능한 지시를 거절하는 모델링은 여전히 어렵습니다(OSWorld-G infeasible 항목 Jedi-7B 7.4, Qwen2.5-VL-7B 0.0). 인터넷 이미지·영상에서 스크린샷을 뽑아 데이터를 넓히는 일은 자원 제약으로 남겼습니다. agent 성능은 GPT-4o·o3 planner에 기댑니다 | §7 Limitations "Refusal modeling in GUI grounding remains a significant challenge", "Screen capture data can be extracted from internet images and videos ... we leave this", Table 5, §3.2 |
| 다음 ① | OpenCUA는 기존 공개 GUI 데이터가 grounding 같은 한 영역에 머물러 범용 computer-use에 쓸 다양성이 없다고 지적하고 Jedi를 grounding 예로 인용합니다. CUA-Gym은 Jedi를 데스크톱 검증 가능성을 다룬 시도 중 "narrow in application coverage"로 묶습니다 | 2508.09123 §1 "(grounding [11, 45, 19, 48] ...)", 2605.25624 §5 "or remain narrow in application coverage [... Xie et al., 2025a ...]" |

### OpenCUA / AgentNet (arXiv 2508.09123v3)

| 박자 | 내용 | 원문 근거 |
|---|---|---|
| ① 문제 | 가장 강한 CUA의 데이터·구조·학습 과정은 닫혀 있습니다. 공개 데이터는 grounding·모바일·웹 중 한 영역에 머물거나 범용 computer-use에 쓸 만큼 다양하지 않고, 사람 시연을 대규모로 모을 공개 인프라가 없습니다. 자기 데이터로도 state-action 쌍만 학습하면 27K 궤적에서 OSWorld 4.4%에 그칩니다 | Abstract "critical details of the most capable CUA systems remain closed", §1 "they either focus on specific domains (grounding ..., mobile ..., or web ...)", §3 "leads to poor performance (4.4% success rate on OSWorld" |
| ② 핵심 통찰 | 사람 시연의 state-action 쌍만으로는 규모를 늘려도 이득이 작고, 각 step에 상태 변화 인식·반성·계획을 담은 reflective long CoT를 붙여야 규모 효과가 납니다 | §1 "training on state-action pairs alone yields limited performance gains even as the dataset size scales", "Our first key insight is that scaling agent capabilities requires augmenting these trajectories with reflective long Chain-of-Thought (CoT) reasoning" |
| ④ 근거 | 통제 비교: Qwen2-VL-7B를 Win·Mac 14K와 Ubuntu 3K 궤적으로 학습할 때 reflective long CoT를 Aguvis식 CoT로 바꾸면 OSWorld 15.3 → 11.5입니다. CoT를 L2만 쓰면 혼합보다 낮은 13.1입니다. headline: OpenCUA-72B가 OSWorld-Verified 45.0%(Pass@1)로 공개 모델 최고였습니다. 이 72B 최신 recipe에는 실제 환경 rollout 궤적도 섞었습니다 | §5 "reflective long CoT improves the performance from 11.5 to 15.3", Table 6 "drops to 13.1", Abstract, §3.3 "we also mix rollout trajectories in real environment" |
| ⑤ 남은 한계 | 데이터 규모가 사람 주석 노력에 묶입니다. 주석자는 단축키나 스크립트 같은 가장 효율적인 방법을 쓰지 않을 수 있고, 명시적 동의를 받는 과정에서 선택 편향이 생깁니다. Pass@1과 Pass@16의 차이가 커서(15 step 16.9 → 34.6) 모델이 초기 조건 변화에 민감합니다 | Appendix A Limitations "The scalability of AgentNet dataset is inherently limited by human annotation efforts", "annotators may not have the expertise", §5 "from 16.9 to 34.6", "Agent model is not robust" |
| 다음 ① | ProCUA-SFT는 AgentNet으로 UI-TARS-1.5-7B를 이어 학습하면 OSWorld가 26.3%에서 8~10%로 떨어진다고 보이고, 원인으로 단일 앱 위주(중앙값 17 step), 앱 간 과제 부재, crowd-sourced 주석 잡음을 듭니다. EvoCUA는 OpenCUA를 기반으로 인정하면서 정적 데이터 모방의 수익 체감을 문제로 삼고, CUA-Gym은 OpenCUA·Aguvis 같은 지도 데이터가 결과 보상이 없어 RL에 쓸 수 없다고 적습니다 | 2606.17321 §1, 2601.15876 §1 "the diminishing returns of scaling with static datasets", 2605.25624 §1 "Supervised datasets [Wang et al., 2025b; Xu et al., 2025b] ... leaving them unusable for RL" |

### UI-TARS-2 (arXiv 2509.02544v2)

| 박자 | 내용 | 원문 근거 |
|---|---|---|
| ① 문제 | 네 가지가 열려 있습니다. 추론·행동·상태·피드백을 담은 장기 궤적은 비싸고, multi-turn RL은 보상이 희소해 불안정하며, GUI 조작만으로는 파일·터미널이 필요한 실제 작업을 못 하고, 대규모 환경은 깨지기 쉽습니다. 앞 세대 데이터에 대해서는 공개 데이터가 빨리 고갈되고(중국어 앱 부족), 행동만 있고 추론이 빠진 데이터는 겉모습만 흉내 내게 만들며, 사후 오류 교정 주석은 offline이라 비효율적이라고 적습니다. 원문은 이 부족을 수치로 재지 않았습니다. 기준 수치는 UI-TARS-1.5의 OSWorld 42.5입니다 | Abstract "open problems remain in data scalability, multi-turn reinforcement learning (RL), the limitations of GUI-only operation, and environment stability", §2.4.1, §2.4.2, §3.2 Table 1 |
| ② 핵심 통찰 | 데이터는 모델과 함께 자라야 합니다. 최신 RL 모델이 만든 궤적을 검증 결과에 따라 SFT(통과)와 CT(미통과)로 다시 배치하고, on-policy 주석과 검증 가능한 RL 과제로 보충하면 데이터가 고갈되지 않고 버려지는 궤적도 없습니다 | §2.3 "In each cycle, the latest model generates new agent trajectories, which are filtered and redistributed to the most suitable training stages", "no data is wasted", §2.4.2 "all supervision remains strictly on-policy" |
| ④ 근거 | 통제 비교: 마지막 반복의 SFT 모델 대비 RL 후 Online-Mind2Web 83.7 → 88.2, 학습 초점 밖인 OSWorld 43.0 → 47.5, AndroidWorld 64.6 → 73.3입니다. 같은 모델에서 GUI-SDK를 끄면 BrowseComp-zh 50.5 → 32.1, BrowseComp-en 29.6 → 7.0입니다. 데이터 플라이휠 자체(재배치 유무)의 ablation은 없습니다 | §3.2 "OOD Generalization", "Benefits from GUI-SDK" |
| ⑤ 남은 한계 | 한계 절은 없습니다. GUI-General 과제는 정답도 검증 함수도 없어 UI-TARS-2 자신을 생성형 ORM으로 써서 보상을 주고, 이 ORM은 사람 주석 300개 궤적에서 F1 83.8이며 false positive 비율이 "relatively high"합니다. RL 과제는 대부분 브라우저 과제(GUI-General은 690개 웹사이트)이고, 궤적 수와 과제 수는 공개하지 않았습니다 | §2.5.2 "Non-verifiable tasks ... we employ UI-TARS-2 as a generative outcome reward model", §3.3 "F1 score of 83.8", "relatively high false positive rate", §3.2 "Most of the tasks of GUI-Browsing and GUI-General are browser-focused", §2.5.1 |
| 다음 ① | EvoCUA는 UI-TARS-2와 OpenCUA를 기반으로 인정하면서 정적 데이터 scaling의 수익 체감을 문제로 삼고, 합성 엔진은 보상 해킹과 정확한 학습 신호의 부재를 넘으려고 과제마다 실행 가능한 validator를 함께 만든다고 적습니다. UI-TARS-2의 VLM 보상을 직접 지목하지는 않습니다 | 2601.15876 §1 "Despite the foundational architectures established by ... UI-TARS-2 ..., and OpenCUA", §3 "overcoming the inherent limitations, such as reward hacking, and the absence of precise training signals" |

### EvoCUA (arXiv 2601.15876v2)

| 박자 | 내용 | 원문 근거 |
|---|---|---|
| ① 문제 | UI-TARS-2·OpenCUA 이후의 진전은 고정된 데이터를 수동으로 모방하는 static data scaling의 수익 체감에 막혀 있고, 이런 데이터는 실제 computer use의 인과적 피드백을 담지 못합니다. 텍스트로만 과제를 합성하면 agent가 수행 불가능한 과제에 그럴듯한 계획을 내는 hallucination이 생깁니다. 원문은 수익 체감을 수치로 재지 않았고, 기준은 OpenCUA-72B 45.0%, UI-TARS-2 53.1%입니다 | §1 "the diminishing returns of scaling with static datasets", "Merely synthesizing textual queries often leads to hallucinations", Abstract |
| ② 핵심 통찰 | 과제 지시와 실행 가능한 validator를 함께 생성해 실제 sandbox에서 돌려 확인하면(generation-as-validation) 보상의 모호함이 사라지고, 그 위에서 대규모 상호작용 경험을 만들어 성공은 강화하고 실패는 오류 지점의 교정 쌍으로 바꾸는 것이 품질을 결정합니다 | §1 "This 'Generation-as-Validation' approach eliminates the ambiguity of natural language rewards", Abstract "reinforcing successful routines while transforming failure trajectories into rich supervision" |
| ④ 근거 | 통제 비교(단계별 누적, Qwen3-VL-32B-Thinking, OSWorld): 통일 행동 공간 +4.84%p, cold start +2.62, RFT +3.13, offline DPO +3.21, 한 번 더 반복 +1.90입니다. OpenCUA-72B에서 RFT만 반복하면 20k 샘플 +2.61, 226k +6.79, 1M +8.12%p입니다. headline: EvoCUA-32B가 OSWorld-Verified 56.7% | §6.3.1 Table 3, §6.4 Table 5, Abstract, Fig. 1 |
| ⑤ 남은 한계 | 저자는 공개 모델과 폐쇄 모델·사람 수준 사이의 격차를 "the limits of offline learning from synthesized traces alone"로 돌리고, online RL은 시간 제약으로 예비 실험만 했다고 밝힙니다. 결정적 sampling에서도 환경 잡음으로 성공률이 흔들리므로 다음 연구는 "environment scaling"을 우선해야 한다고 적습니다. 50 step을 넘는 학습 궤적이 드물어 그 이상에서는 이득이 줄어듭니다 | §9 Conclusion, §7 "Constrained by time limitations, we have not yet conducted sufficient model training", §6.4 "future research must prioritize environment scaling", "the scarcity of trajectories exceeding 50 steps" |
| 다음 ① | CUA-Gym은 데스크톱과 검증 가능성을 함께 노린 기존 시도가 앱 범위가 좁다고 지적하며 EvoCUA(Xue et al., 2026)를 그 예로 듭니다 | 2605.25624 §5 "or remain narrow in application coverage [Sun et al., 2025; Xue et al., 2026; ...]" |

### CUA-Gym (arXiv 2605.25624v2)

| 박자 | 내용 | 원문 근거 |
|---|---|---|
| ① 문제 | CUA RLVR 데이터 하나는 (과제 지시, 실행 가능한 환경 상태, 보상 함수) 튜플이라 손으로 만들면 한 개에 몇 시간이 걸립니다. 수작업 벤치마크는 보상이 정확하지만 앱이 적고, VLM-as-judge 데이터는 넓지만 보상 잡음이 학습을 흔들며, 지도 데이터(OpenCUA, Aguvis)는 결과 보상이 없어 RL에 못 쓰고, code 기반 파이프라인은 브라우저에 머뭅니다. 비교 표에서 기존 공개 데이터는 WebArena-Infinity 1,260개(웹), Gym-Anything 7,277개(VLM 판정)입니다 | Abstract "hand-curated benchmarks achieve high reward fidelity but cover few applications and LLM-as-judge-based datasets scale broadly but lack reliable verification", §1 "Hand-authoring a single such tuple takes hours of expert effort", §4 Fig. 8(c) |
| ② 핵심 통찰 | 같은 주제 명세에서 상태를 만드는 Generator와 과제 명세만 보고 보상 함수를 쓰는 Discriminator를 분리해, 보상 함수가 실행으로 초기·정답 상태를 구별할 때까지 반복하면 보상 해킹 없이 튜플을 늘릴 수 있고, 환경 수는 데이터 양과 별개의 scaling 축입니다 | §1 "a Generator that constructs the initial and golden environment states, a Discriminator that writes the reward function from the task description alone", "identifying environment diversity as a scaling axis complementary to data volume" |
| ④ 근거 | 통제 비교(데이터 양): Qwen3.5-35B-A3B를 같은 SFT 초기점(OSWorld-Verified 0.53)과 같은 하이퍼파라미터로 1.4K·3K·12K 튜플에 GSPO 학습하면 12K가 가장 높고 포화 조짐이 없습니다(수치는 Fig. 9 그림에만 있음). 환경 수 비교는 RL이 아니라 Claude-Sonnet-4-6 성공 궤적의 SFT distillation으로 했고, 3K 궤적 고정에서 환경 10 → 80개는 "modest", 80개에서 궤적 3K → 6K는 "substantially larger" 개선입니다. headline: 10,858개 튜플 RL(SFT warm-up 3,578궤적 포함)로 OSWorld-Verified 54.5 → 62.1(A3B), 62.2 → 72.6(A17B), WebArena 40.8 → 44.5(A3B) | §4.1 Fig. 9, §4.2 Fig. 10 "Adding environments at fixed data produces a modest improvement; doubling trajectory volume ... produces a substantially larger one", §3.1, Main Results |
| ⑤ 남은 한계 | 보상은 최종 환경 상태만 검사해 깨끗한 편집과 같은 최종 상태를 다시 만든 파괴적 순서를 구별하지 못하고, 느슨한 의미 검사 같은 보상 해킹 여지가 줄었을 뿐 없어지지 않았습니다. mock 웹앱은 인증, 외부 연동, 지연, 드문 서버 오류를 재현하지 않습니다. 큰 RL 실행은 seed 하나입니다. 서론의 "trajectory volume alone cannot recover" 주장은 같은 6K 궤적에서 환경 10개를 쓴 조건이 없어 측정으로 직접 확인되지 않습니다 | §6 Limitations, §1, §4.2 |
| 다음 ① | 근거 없음. 핵심 11편 안에 CUA-Gym의 한계를 문제로 삼은 뒤 논문이 없습니다. 2026 후보 Qwen-CUA는 CUA-Gym의 환경·과제 설계를 한계가 아니라 기반으로 씁니다 | 2608.02352 "building on the scalable environment and task design of CUA-Gym" |

### ProCUA-SFT (arXiv 2606.17321v1)

| 박자 | 내용 | 원문 근거 |
|---|---|---|
| ① 문제 | 가장 큰 공개 CUA 데이터 AgentNet(22.5K 사람 궤적)으로 UI-TARS-1.5-7B를 1 epoch 이어 학습하면 OSWorld가 26.3%에서 8~10%로 떨어집니다. 원인으로 단일 앱 위주(중앙값 17 step), 앱 간 추론 과제 부재, crowd-sourced 주석 잡음을 듭니다. 그렇다고 단순히 합성하면 LLM이 존재하지 않는 파일·앱을 가리키는 수행 불가능 과제를 내 rollout을 낭비합니다 | Abstract, §1 "fine-tuning UI-TARS 7B on AgentNet for one epoch causes OSWorld success rate to fall from 26.3% to 8–10%", "We attribute this negative transfer to three factors", "LLM-generated tasks often reference non-existent files", §4 Fig. 2 "pretrained UI-TARS-1.5-7B baseline of 26.3%" |
| ② 핵심 통찰 | 품질은 과제가 현재 데스크톱에서 실제로 수행 가능한지(전제조건 확인)와 데스크톱에 깔린 실제 문서의 복잡도가 정하고, 같은 VLM이 과제 생성·판정·실행을 모두 맡으면 계획자가 실행자보다 어려운 과제를 내는 능력 차이가 없어집니다 | §3 "tasks are synthesized from the desktop, with explicit precondition checks", §3.2 "bottlenecked not by the agent's action space but by the content on the desktop", §3.3 "prunes the gap in which a stronger planner proposes goals that a weaker actor cannot execute" |
| ④ 근거 | 통제 비교: UI-TARS-1.5-7B를 같은 하이퍼파라미터(32k packing, batch 512, lr 2e-5)로 1 epoch 이어 학습하면 AgentNet은 8~10%(최고 10.0%), ProCUA는 45.0%입니다. 단 1 epoch의 step 수가 AgentNet 750, ProCUA 약 4,800으로 다릅니다. 비슷한 step에서 ProCUA는 원 모델 성능(26.3%)을 회복한다고 적습니다. 다양화 ablation(같은 111,862궤적 풀, 약 700 step): 앱 조합별 round-robin 30.9%, 다양화 없음 27.3%, 행동 집합별 24.9% | §4 Fig. 2(a)(b), "at a similar number of training steps, the ProCUA dataset is able to recover the performance of the original UI-Tars performance", "Diversification ablation", Fig. 2(c) |
| ⑤ 남은 한계 | 한계 절은 없습니다. 성공 여부는 외부 검증기 없이 실행 모델이 terminate로 스스로 표시한 "soft quality signal"뿐입니다. 데이터는 단일 앱 궤적(LO Impress 13.3%, LO Calc 10.5%, Chrome 9.7%)에 쏠려 있고, 등장 3회 이하의 드문 앱 조합은 111,862개 중 2,065개입니다. 저자는 OSWorld와 앱 분포가 맞는 것을 이점의 원인으로 들고, OSWorld 예시 config를 시드로 씁니다. 결론에서 더 강한 VLM, OS 플랫폼 추가, 외부 reward model을 다음 반복의 조건으로 둡니다 | §3.3 "We rely on terminate rather than an external success classifier", §5.2, §4 "ProCUA's app coverage is more aligned with OSWorld's evaluation distribution", §3.2 "Vanilla OSWorld snapshots", §6 |
| 다음 ① | 근거 없음. 핵심 11편 안에 ProCUA-SFT 뒤 논문이 없고, 2026 후보 NorthCUA는 관련 연구로만 인용합니다 | 2611.02102 Related Work "ProCUA-SFT grounds tasks in real materials and checks preconditions before rollout" |

## 2. 계보 연결 설계

### 갈래

| 갈래 | 논문(시간순) | 이 갈래가 경쟁한 것 |
|---|---|---|
| grounding 코퍼스 | OS-Atlas → Jedi | 플랫폼 범위(데스크톱 포함)와 grounding 지시의 세밀도 |
| 사람 시연·주석 기반 native agent | Aguvis → UI-TARS → OpenCUA, UI-TARS-2 | 사람 시연·주석에 어떤 추론을 어떻게 붙이는가(사후 생성, bootstrapping, reflective CoT, think-aloud) |
| 사람 없는 궤적 합성(SFT) | AgentTrek, OS-Genesis → ProCUA-SFT | 과제 출처(튜토리얼, 탐색 후 역합성, 전제조건 확인 정방향 합성)와 실행 가능성 |
| 환경·검증기 합성(RL) | UI-TARS-2 → EvoCUA → CUA-Gym | 보상 신뢰도(VLM ORM, 실행 validator, 분리된 Discriminator)와 환경 범위 |

UI-TARS-2는 사람 주석 갈래의 끝이자 RL 갈래의 출발이므로 두 갈래 색을 함께 씁니다. EvoCUA의 학습은 RFT와 step-level offline DPO이고 online RL은 예비 실험뿐이므로(2601.15876 §5.3, §7), 갈래 이름을 "RLVR"이 아니라 "환경·검증기 합성"으로 둡니다.

### 화살표

판정 기준은 뒤 논문의 원문 ①이 앞 논문의 ⑤를 이어받는지입니다. "원문 인용"은 뒤 논문이 앞 논문을 본문에서 인용하는지입니다. 연결 6개, 부분 연결 5개, 출처 라벨 1개입니다.

| # | 화살표 | 판정 | 원문 인용 | 뒤 논문 ①의 실제 출처 | 제안 라벨 |
|---|---|---|---|---|---|
| 1 | OS-Atlas → Jedi | 연결 | 있음(§1 [45]) | Jedi ①의 "웹 구조에서 뽑은 거친 grounding"과 "벤치마크 포화"가 OS-Atlas ⑤의 "더 어려운 벤치마크·지표 필요"를 이어받습니다 | "웹 구조 기반 짧은 지칭 · ScreenSpot 포화(약 90%)" |
| 2 | OS-Atlas → Aguvis | 부분 연결 | 관련 연구만 | Aguvis ①의 "추론을 상용 LLM에 맡김"은 OS-Atlas grounding 모드의 GPT-4o planner 의존과 맞지만, Aguvis는 이 지적에서 UGround·OmniParser를 지목합니다 | "grounding만 학습 · 계획은 GPT-4o planner" |
| 3 | Aguvis → UI-TARS | 부분 연결 | 있음(같은 backbone 비교 대상) | UI-TARS ①의 "정답 행동을 보고 역주석한 thought는 false positive"와 "오류 없는 궤적뿐"은 Aguvis ⑤(GPT-4o가 정답 행동을 보고 monologue 생성)와 겹치지만, UI-TARS는 이 지적에서 ActRe를 인용하고 Aguvis를 지목하지 않습니다. UI-TARS ①의 주된 출처는 외부(상용 모델 기반 agent framework)입니다 | "정답 행동을 보고 만든 thought · 오류 없는 궤적만" |
| 4 | UI-TARS → UI-TARS-2 | 연결 | 있음([49]) | UI-TARS-2 ①이 UI-TARS의 사후 오류 교정 주석을 offline이라 비효율적이라고 직접 들고, UI-TARS ⑤의 "reinforced fine-tuning", "능동·평생 학습"이 multi-turn RL로 이어집니다 | "사후 오류 교정은 offline · RL은 향후 과제" |
| 5 | Aguvis → OpenCUA | 연결 | 있음(CoT 설계를 확장) | OpenCUA ②가 Aguvis식 CoT에 반성이 없다는 점을 겨냥하고, 같은 조건 ablation(11.5 대 15.3)으로 잽니다 | "CoT에 반성·상태 변화 인식 없음" |
| 6 | AgentTrek → OpenCUA | 부분 연결 | 있음(Table 2) | OpenCUA ①의 "공개 데이터는 grounding·모바일·웹 한 영역"이 AgentTrek ⑤(웹 전용)를 포함하지만, AgentTrek 하나를 지목하지 않고 앞 데이터 일반을 듭니다. Jedi(grounding 전용)도 같은 문장에서 인용되므로 Jedi → OpenCUA를 같은 라벨의 점선으로 묶어 그릴 수 있습니다 | "웹 전용(127개 사이트) · 데스크톱 궤적 없음" |
| 7 | OpenCUA → ProCUA-SFT | 연결 | 있음 | ProCUA ①이 AgentNet의 negative transfer를 직접 측정하고, OpenCUA ⑤(사람 주석이 규모를 묶음, 주석자가 효율적 방법을 안 씀)와 원인 설명(단일 앱 위주, 주석 잡음)이 맞습니다 | "사람 주석 규모 한계 · 단일 앱 위주 시연" |
| 8 | OS-Genesis ⇢ ProCUA-SFT | 출처 라벨 | 없음 | ProCUA ①의 "LLM 과제가 없는 파일·앱을 가리킴"은 OS-Genesis ⑤(성공 궤적 수가 실행 모델 능력에 묶임)와 같은 문제이지만, ProCUA는 OS-Genesis를 인용하지 않습니다. 점선으로 두고 라벨에 출처를 밝힙니다 | "같은 문제의 다른 해법(역합성 → 전제조건 확인) · 원문 인용 없음" |
| 9 | UI-TARS-2 → EvoCUA | 부분 연결 | 있음(기반으로 인정) | EvoCUA ①의 "정적 데이터 수익 체감"은 UI-TARS-2·OpenCUA를 기반으로 둔 뒤의 문제이고, ②의 "실행 validator로 보상 모호함 제거"는 UI-TARS-2 ⑤(VLM ORM의 false positive)와 내용상 맞지만 UI-TARS-2를 지목하지 않습니다 | "GUI-General 보상은 VLM ORM(F1 83.8)" |
| 10 | OpenCUA → EvoCUA | 부분 연결 | 있음(ablation 기반 모델) | EvoCUA ①의 "고정 데이터 수동 모방"은 OpenCUA ⑤(사람 주석 규모)와 맞고, EvoCUA는 OpenCUA-72B에 자기 방법을 적용해 이득을 잽니다. 9번과 같은 노드로 들어오므로 합류 화살표로 그립니다 | "정적 사람 시연 모방" |
| 11 | EvoCUA → CUA-Gym | 연결 | 있음(§5) | CUA-Gym ①이 EvoCUA를 "narrow in application coverage"로 직접 들고, EvoCUA ⑤의 "environment scaling을 우선해야" 함이 CUA-Gym의 환경 축(CUA-Gym-Hub)으로 이어집니다 | "앱 범위 좁음 · 환경 확장이 다음 과제(저자 자신)" |
| 12 | OpenCUA → CUA-Gym | 연결 | 있음(§1) | CUA-Gym ①이 OpenCUA·Aguvis 같은 지도 데이터는 결과 보상이 없어 RL에 쓸 수 없다고 직접 듭니다 | "모방 대상만 · 결과 보상 없음" |

화살표가 들어오지 않는 출발 노드에는 ①의 출처 라벨을 붙입니다. OS-Atlas는 "오픈 VLM의 grounding·OOD 격차, 데스크톱 grounding 데이터 부재(외부)", AgentTrek은 "사람 주석 궤적의 비용(외부)", OS-Genesis는 "미리 정한 과제 기반 합성의 다양성·품질 문제(AutoWebGLM 등, 외부)"입니다. UI-TARS는 3번이 부분 연결이므로 노드에 "상용 모델 기반 agent framework의 취약성(외부)"을 함께 적습니다. AgentTrek과 OS-Genesis는 같은 달(2024-12)에 나와 서로 인용하지 않으므로 둘 사이에는 화살표를 두지 않습니다.

## 3. 통념을 뒤집은 논문

### ProCUA-SFT: 단독 장 추천

- 통념: 사람이 실제로 시연한 궤적이 SFT 데이터의 상한입니다. OS-Genesis는 사람 주석 데이터를 "gold standard"로 두고 자기 합성 데이터의 유지율(80% 이상)을 재고(2412.19723 §5.4), AgentTrek도 사람 주석 Mind2Web(47.7%)을 따라잡아야 할 기준으로 둡니다(2412.09605 Fig. 7).
- 반례와 조건: UI-TARS-1.5-7B(OSWorld 26.3%)를 같은 하이퍼파라미터로 1 epoch 이어 학습하면, 가장 큰 공개 사람 시연 AgentNet은 8~10%(최고 10.0%)로 끌어내리고, Kimi-K2.5 하나가 만든 완전 합성 궤적 93K(3.1M step 샘플)는 45.0%로 올립니다(2606.17321 §4 Fig. 2).
- 단서: 1 epoch의 step 수가 AgentNet 750, ProCUA 약 4,800이라 계산량을 맞춘 비교가 아닙니다. 원문은 비슷한 step에서 ProCUA가 원 성능을 회복한다고만 적습니다. ProCUA는 OSWorld 예시 config를 시드 중 하나로 쓰고, 저자도 OSWorld와 앱 분포가 맞는 것을 이점의 원인으로 듭니다(§3.2, §4). AgentNet 쪽 하락은 이미 GUI 학습을 마친 UI-TARS-1.5-7B에 이어 학습한 조건의 결과이며, OpenCUA 자신은 같은 AgentNet에 reflective CoT를 붙이고 일반 데이터를 섞은 recipe로 OpenCUA-7B 27.3%를 냅니다(2508.09123 §3.3). OpenCUA도 state-action 쌍만 학습하면 4.4%라고 보고하므로(§3), "CoT 없는 사람 시연 SFT는 약하다"는 두 논문이 같은 방향입니다.
- 제안 제목: "통념: 사람 시연이 SFT 상한 → ProCUA: UI-TARS-1.5-7B 이어 학습에서 AgentNet은 26.3%를 8~10%로, 완전 합성 궤적은 45.0%로(OSWorld)". 장 본문에 step 수 차이와 OSWorld 시드를 한 줄로 둡니다.

### OS-Genesis: 조건부

- 통념: 과제를 먼저 정하고(가능하면 사람이 쓰고) 그 과제를 실행해 궤적을 모읍니다(2412.19723 §1 "task-driven methods").
- 반례와 조건: 같은 1K 궤적, 같은 GPT-4o 실행, Qwen2-VL-7B 학습에서 AndroidWorld SR이 Task-Driven 6.25%, Self-Instruct 1.5K 9.82%, 탐색 후 역합성 17.41%입니다(Table 1). AndroidControl의 사람 작성 과제 500개를 같은 방식으로 실행한 데이터보다도 역합성 과제가 높습니다(§5.4 Fig. 7).
- 조건부로 둔 이유: "사람 과제보다 낫다"는 수치가 Fig. 7 그림에만 있고, 사람이 직접 모은 궤적 1K와 비교하면 OS-Genesis가 80% 수준이라 사람 데이터 전체를 넘지는 못합니다. 결과가 통념의 반례라기보다 방법의 순서를 뒤집은 것이어서 변화 장 하나로도 충분히 보입니다.
- 받는 조건: 단독 장을 둔다면 제목을 "과제 출처"로 한정하고 사람 궤적 80% 유지율을 같은 장에 둡니다. 받지 않으면 OS-Genesis 구축 장 ④에 Table 1 비교와 "사람 과제보다 높음(그림)"을 한 줄씩 둡니다.
- 제안 제목: "통념: 과제를 먼저 정한다 → OS-Genesis: 같은 1K 궤적에서 탐색 후 역으로 만든 과제가 AndroidWorld 6.25%를 17.41%로"

### UI-TARS-2의 VLM 보상: 조건부

- 통념: RL에는 결정적 검증기가 필요하고 VLM 판정의 false positive는 학습을 망칩니다. CUA-Gym은 이것을 ①로 들고 ZeroGUI의 ablation을 근거로 듭니다(2605.25624 §1, §5).
- 반례와 조건: UI-TARS-2는 정답도 검증 함수도 없는 GUI-General 과제를 자기 자신을 생성형 ORM으로 써서 학습했고, 이 ORM은 F1 83.8에 false positive 비율이 높은데도 수동 점검에서 뚜렷한 reward hacking이 보이지 않았으며, RL 후 OSWorld가 43.0에서 47.5로 올랐습니다(2509.02544 §2.5.2, §3.2, §3.3).
- 조건부로 둔 이유: 같은 과제에서 결정적 검증기와 VLM ORM을 맞바꾼 통제 비교가 없고, reward hacking 판단은 수동 점검입니다. RL 과제도 대부분 브라우저 과제입니다. 반대 방향의 근거(ZeroGUI)는 CUA-Gym이 인용한 2차 근거라 이번 확인에서 원문을 읽지 않았습니다.
- 받는 조건: 단독 장을 둔다면 CUA-Gym의 ①과 나란히 두는 "보상 신뢰도" 대비 장으로 만들고 제목에 "통제 비교 없음"을 적습니다. 받지 않으면 UI-TARS-2 구축 장 ⑤와 CUA-Gym 변화 장 ①에 한 줄씩 둡니다.
- 제안 제목: "통념: GUI RL에는 결정적 검증기가 필요 → UI-TARS-2: F1 83.8의 VLM ORM으로도 OSWorld 43.0 → 47.5(검증기 대비 통제 비교 없음)"

### 후보에서 뺀 것

- UI-TARS-2의 "사후에 추론을 붙이는 주석은 실패했다"(2509.02544 §2.4.1)는 Aguvis·OpenCUA의 사후 CoT 합성과 반대되는 진술이지만, 수치 없는 pilot study 한 문장입니다. OpenCUA는 사후 합성한 reflective CoT로 11.5 → 15.3을 보고하므로(2508.09123 §5), UI-TARS-2 변화 장에 "사후 주석 대신 think-aloud"로만 씁니다.
- OS-Atlas의 "referring expression 데이터만으로 거의 충분"(2410.23218 §4.2 Ablation)은 instruction grounding이 더 중요하다는 자기 관련 연구 서술과 반대지만, 수치가 Fig. 4 그림에만 있고 InternVL-2-4B 하나의 결과입니다. OS-Atlas 구축 장 해설에 둡니다.
- Jedi의 "grounding만 바꿔도 GPT-4o의 OSWorld 5.0 → 27.0"은 Jedi ②를 입증하는 ④이고 통념의 반례가 아닙니다.
- CUA-Gym의 "환경 다양성은 궤적 양으로 대신할 수 없다"는 서론 주장과 실제 측정(같은 데이터에서 환경 확대는 modest, 같은 환경에서 데이터 2배가 더 큼)이 어긋나 단독 장의 근거가 되지 못합니다. CUA-Gym 구축 장 ④⑤에 단서로 둡니다.

## 4. 조사 파일과 어긋난 서술

[조사 파일](../../research/08-gui-agent.md)의 줄 번호 기준입니다. 원문과 다른 서술 8곳입니다.

1. 36줄, 93줄, 151줄: EvoCUA의 합성 과제 수를 "미확인"으로 둡니다. 원문 본문은 검증 가능 학습 데이터를 "tens of thousands of instances"로 늘렸다고 적고(2601.15876 §3.3), 경험 풀도 "tens of thousands of trajectories"(§5.2), RFT 샘플은 20k·226k·1M(§6.4 Table 5)입니다. 정확한 수는 없지만 "수만 개"까지는 원문에 있습니다.
2. 7줄, 36줄: EvoCUA를 "RLVR로 학습하는 방식", 갈래 "Env + RLVR"로 둡니다. 원문의 학습은 RFT와 step-level offline DPO이고(§5.2, §5.3), online RL은 "Constrained by time limitations, we have not yet conducted sufficient model training"이라며 예비 실험으로만 다룹니다(§7). 결론도 격차를 "the limits of offline learning from synthesized traces alone"로 돌립니다(§9).
3. 99줄: CUA-Gym을 "32,112개 검증 tuple(...)로 GSPO 학습한" 모델이라고 적습니다. 원문은 32,112개 중 10,858개를 RL 학습 세트로 뽑고, Claude-Sonnet-4-6 성공 궤적 3,578개로 SFT warm-up을 먼저 합니다(2605.25624 §3.1). 같은 줄의 "환경 다양성 모두에서 성능이 매끄럽게 늘며"도 환경 축은 RL이 아니라 SFT distillation으로 잰 결과입니다(§4.2).
4. 81줄, 105줄: ProCUA-SFT의 base를 "UI-TARS 7B"로 적습니다. 원문 Fig. 2 설명과 §4 본문은 UI-TARS-1.5-7B(26.3%)입니다. 원문 초록이 "UI-TARS 7B"로 적어 원문 안에서 표기가 섞였으므로, deck에는 UI-TARS-1.5-7B로 씁니다.
5. 7줄, 81줄, 105줄: ProCUA 대 AgentNet 비교를 조건 없이 "사람 시연 vs 완전 합성" 근거로 둡니다. 원문은 1 epoch의 step 수가 AgentNet 750, ProCUA 약 4,800이고(Fig. 2(a)), ProCUA 앱 분포가 OSWorld 평가 분포와 맞는 것을 이점의 원인으로 듭니다(§4). 원문 서술에 이 단서를 붙여야 합니다.
6. 104줄: ProCUA 시드를 SpreadsheetBench·Zenodo10K 두 곳으로만 적습니다. 원문은 OSWorld 예시 setup config까지 세 출처에서 시드합니다(2606.17321 Abstract, §3.2 "Vanilla OSWorld snapshots"). 평가가 OSWorld이므로 빠지면 안 되는 출처입니다.
7. 63줄: OS-Genesis가 low-level 지시를 "상위 high-level 과제로 묶"는다고 적습니다. 원문은 low-level 과제 하나마다 그것을 포함할 법한 high-level 과제 하나를 연결합니다(2412.19723 §3.2 "associating each low-level task with broader objectives that could plausibly encompass it"). 여러 전이를 묶는 것이 아닙니다.
8. 81줄: AgentNet을 "22.5K 궤적"으로 적고, 34줄과 80줄은 "22.6K"로 적습니다. 22.5K는 ProCUA 원문의 표기이고, OpenCUA 원문은 22,625개(Windows 12K, macOS 5K, Ubuntu 5K)입니다(2508.09123 §2.3). OpenCUA §3은 학습에 쓴 궤적을 "27K"로 적어 원문 안에서도 수가 다릅니다. deck에는 22.6K를 쓰고 출처를 밝힙니다.

원문과 다르지는 않지만 deck에서 보완할 곳도 적습니다. 75줄과 146줄의 Jedi "5%에서 27%"는 GPT-4o planner 결과로 맞지만, v3 초록의 headline은 o3 planner의 23% → 51%입니다(2505.13227 Abstract, Table 6). 93줄의 EvoCUA 56.7%는 OSWorld-Verified 수치입니다(2601.15876 Fig. 1). AgentTrek 원문은 규모를 10,398개 성공 궤적(§4)과 "nearly 5,000 verified trajectories"(§4 "Comparison with Existing Datasets")로 다르게 적으므로, deck에는 10,398개를 쓰고 원문 불일치를 각주로 둡니다. ScaleCUA가 두 편이라는 서술(110줄, 124줄)은 원문과 맞습니다. 2509.15221은 Shanghai AI Laboratory·OpenGVLab의 "ScaleCUA: Scaling Open-Source Computer Use Agents with Cross-Platform Data"이고 수치(GUI Understanding 471K, Grounding 17.1M, weak-semantic 궤적 15K 이상, goal-directed 4K)가 초록·§1과 같습니다. 2607.11185는 THUDM·Z.AI의 "SCALECUA: Scaling Computer Use Agents with Verifiable Task Synthesis and Efficient Online RL"이고 24K+ 검증 가능 과제, 약 3K RL 과제, Qwen3.5-9B OSWorld 68.7%가 초록과 같습니다.

## 5. 장 구성 제안

논문 장은 갈래별, 갈래 안에서 시간순입니다. 각 논문의 첫 장(변화 장)에 ①②, 마지막 장(구축 장)에 ④⑤를 둡니다. 구축 장 제목은 "막힌 점 → 바꾼 것 → 통제 비교 결과"로 씁니다.

| 순서 | 장 | 화면에 둘 핵심 |
|---|---|---|
| 1 | 표지 | |
| 2 | 결론 | 2024 grounding·합성 → 2025 사람 시연+reflective CoT, 데이터 플라이휠 → 2026 (과제, 환경, 검증기) 합성. SFT 쪽은 완전 합성이 사람 시연을 넘은 비교(조건 포함) |
| 3~6 | 동기 4장 | 어려움마다 한 장: 스크린샷의 정밀 grounding(→ OS-Atlas, Jedi), 궤적 비용(→ AgentTrek, OS-Genesis, ProCUA), 행동 앞의 추론 주석(→ Aguvis, UI-TARS, OpenCUA, UI-TARS-2), 실행 가능한 검증과 환경(→ EvoCUA, CUA-Gym) |
| 7 | 계보도 | 2절의 네 갈래와 화살표 12개, 출발 노드 출처 라벨 |
| 8~9 | 차별점 축 2장 | 문제 쪽(관찰·행동 통일, 과제 출처, 환경 규모), 학습 쪽(궤적 생산자, 검증, 추론 주석) |
| 10 | OS-Atlas 변화 장 | 웹·모바일만 있던 grounding 샘플 → 데스크톱 a11y tree 샘플, 행동 이름 17 → 10 |
| 11 | OS-Atlas 구축 장 | "데스크톱 grounding이 없었다 → 5개 플랫폼 13M 요소 → 같은 Qwen2-VL-7B ScreenSpot 42.89 → 82.47" |
| 12 | Jedi 변화 장 | 짧은 지칭("click the Open button") → 레이아웃·세밀 조작 지시 |
| 13 | Jedi 구축 장 | "짧은 지칭만 배웠다 → 아이콘·컴포넌트·레이아웃 분해 합성 4M → GPT-4o planner 고정 OSWorld 5.0 → 27.0" |
| 14 | Aguvis 변화 장 | HTML·a11y tree 관찰(4K 토큰 이상) → 스크린샷+pyautogui+inner monologue |
| 15 | Aguvis 구축 장 | "행동만 있고 추론이 없었다 → GPT-4o monologue 35K 궤적 → 빼면 AndroidControl Low 80.5 → 69.1" |
| 16 | UI-TARS 변화 장 | framework의 GPT-4o 호출 → 한 모델의 thought+행동, 오류 없는 궤적 → 오류·교정 쌍 |
| 17 | UI-TARS 데이터 장 | 지각, 통일 행동 trace, 6M tutorial, ActRe와 thought bootstrapping, 온라인 수집 루프(50B 토큰) |
| 18 | UI-TARS 구축 장 | "오류 복구를 못 배웠다 → 반성 교정 쌍 DPO → 같은 SFT 대비 OSWorld 18.8 → 22.7(72B)" |
| 19 | OpenCUA 변화 장 | Aguvis식 CoT → reflective long CoT(L3 → L2 → L1) |
| 20 | OpenCUA 구축 장 | "state-action만으로는 4.4% → 사람 시연 22.6K + 반성 CoT → 같은 조건 11.5 → 15.3" |
| 21 | UI-TARS-2 변화 장 | 사후 오류 교정 → think-aloud(CT)와 interactive 주석(SFT, on-policy) |
| 22 | UI-TARS-2 플라이휠 장 | V(s)=1 → SFT, V(s)=0 → CT 재배치, hybrid GUI-SDK 환경, VM 수천 대 |
| 23 | UI-TARS-2 구축 장 | "정적 데이터가 고갈됐다 → 플라이휠과 multi-turn RL → SFT 대비 OSWorld 43.0 → 47.5" · VLM ORM F1 83.8 |
| 24 | AgentTrek 변화 장 | 사람 주석 궤적 → 튜토리얼 텍스트 → 단계 명세 → 재생 궤적 |
| 25 | AgentTrek 구축 장 | "사람 주석이 비쌌다 → 튜토리얼 안내 재생 → 같은 400과제 성공 15.78% → 52%" |
| 26 | OS-Genesis 변화 장 | 미리 정한 과제 → 탐색 전이에서 역으로 만든 과제 |
| 27 | OS-Genesis 구축 장 | "미리 정한 과제가 환경과 어긋났다 → 역합성 + TRM 가중 → 같은 1K 궤적 AndroidWorld 6.25 → 17.41" |
| 28 | ProCUA-SFT 변화 장 | AgentNet 사람 시연(단일 앱, 클릭 위주) → 실제 문서를 깐 데스크톱의 전제조건 확인 과제 |
| 29 | ProCUA-SFT 구축 장 | "사람 시연 SFT가 성능을 깎았다 → 한 VLM이 생성·판정·실행, 93K 궤적 → 앱 조합 round-robin 30.9 대 27.3" · terminate 자가 판정 한계 |
| 30 | ProCUA-SFT 단독 장 | 3절 제목과 Fig. 2(a) 곡선, step 수·OSWorld 시드 단서 |
| 31 | EvoCUA 변화 장 | 텍스트 과제 → (과제, 실행 validator) 쌍, 실패 궤적 → 오류 지점 교정 쌍 |
| 32 | EvoCUA 구축 장 | "정적 모방이 수익 체감 → generation-as-validation과 RFT·DPO → 단계별 +4.84 ~ +1.90%p, RFT 1M +8.12" · online RL은 예비 |
| 33 | CUA-Gym 변화 장 | VLM 판정 과제 → Generator·Discriminator 분리 튜플 |
| 34 | CUA-Gym 구축 장 | "검증 가능 RL 데이터가 좁았다 → 32,112 튜플·110 환경 → 같은 SFT 초기점에서 12K > 3K > 1.4K, 54.5 → 62.1" · 환경 축은 SFT로 측정 |
| 35~36 | 요약표 2장 | 갈래별로 나눠 11행(데이터, 연도, 갈래, 깊게 판 축, 원천, 규모) |
| 37 | 2026년 12월 채택 현황 | 조사 파일 136~146줄의 공개 recipe 구성, 미공개 모델은 해설 한 줄 |
| 38~39 | 남은 문제 2장 | 2026 후보 5편(ScaleCUA(THUDM), Qwen-CUA, WildAWM, NorthCUA, CUA-Master)을 ①② 한 줄씩. CUA-Gym ⑤(최종 상태만 검사, mock 환경)와 ProCUA ⑤(외부 검증기 없음)에서 이어 붙임 |
| 40 | 마무리 | |

예상 장 수는 40장입니다. 논문 장은 9편 × 2장과 UI-TARS·UI-TARS-2 각 3장으로 24장이고, ProCUA 단독 장 1장이 더해집니다. 조건부 단독 장(OS-Genesis, UI-TARS-2 VLM 보상)을 받으면 각각 27장 뒤와 23장 뒤에 들어가 42장이 됩니다.

## References

- [1] OS-ATLAS: A Foundation Action Model for Generalist GUI Agents, arXiv:2410.23218 (v1), https://arxiv.org/html/2410.23218
- [2] Aguvis: Unified Pure Vision Agents for Autonomous GUI Interaction, arXiv:2412.04454 (v2), https://arxiv.org/html/2412.04454
- [3] AgentTrek: Agent Trajectory Synthesis via Guiding Replay with Web Tutorials, arXiv:2412.09605 (v2), https://arxiv.org/html/2412.09605
- [4] OS-Genesis: Automating GUI Agent Trajectory Construction via Reverse Task Synthesis, arXiv:2412.19723 (v3), https://arxiv.org/html/2412.19723
- [5] UI-TARS: Pioneering Automated GUI Interaction with Native Agents, arXiv:2501.12326 (v1), https://arxiv.org/html/2501.12326
- [6] Scaling Computer-Use Grounding via User Interface Decomposition and Synthesis, arXiv:2505.13227 (v3), https://arxiv.org/html/2505.13227
- [7] OpenCUA: Open Foundations for Computer-Use Agents, arXiv:2508.09123 (v3), https://arxiv.org/html/2508.09123
- [8] UI-TARS-2 Technical Report: Advancing GUI Agent with Multi-Turn Reinforcement Learning, arXiv:2509.02544 (v2), https://arxiv.org/html/2509.02544
- [9] EvoCUA: Evolving Computer Use Agents via Learning from Scalable Synthetic Experience, arXiv:2601.15876 (v2), https://arxiv.org/html/2601.15876
- [10] CUA-Gym: Scaling Verifiable Training Environments and Tasks for Computer-Use Agents, arXiv:2605.25624 (v2), https://arxiv.org/html/2605.25624
- [11] ProCUA-SFT Technical Report, arXiv:2606.17321 (v1), https://arxiv.org/html/2606.17321
- [12] ScaleCUA: Scaling Open-Source Computer Use Agents with Cross-Platform Data, arXiv:2509.15221 (v2), https://arxiv.org/html/2509.15221
- [13] SCALECUA: Scaling Computer Use Agents with Verifiable Task Synthesis and Efficient Online RL, arXiv:2607.11185 (v2), https://arxiv.org/html/2607.11185
- [14] Qwen-CUA: Native Computer Use for (almost) Everything, arXiv:2608.02352, https://arxiv.org/html/2608.02352
- [15] NorthCUA Technical Report, arXiv:2611.02102, https://arxiv.org/html/2611.02102
- [16] 조사 파일: [research/08-gui-agent.md](../../research/08-gui-agent.md)
- [17] 시리즈 공통 원칙: [PRINCIPLES.md](../PRINCIPLES.md) "논문 서사" 절
