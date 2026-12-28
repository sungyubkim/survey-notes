# Safety post-training 데이터 조사

## 결론

Safety 데이터는 사람이 직접 공격하고 평가한 대화(2022 Anthropic red team)에서 출발해, 유해성과 유용성 라벨을 분리한 선호 데이터(BeaverTails, PKU-SafeRLHF)와 유해·무해 쌍을 대조로 묶은 합성 데이터(WildJailbreak, CoCoNot)로 넘어갔습니다. 2024년 말부터는 "어떤 응답이 정답인가"를 데이터로 고정하는 대신 정책 문서(spec)나 규칙을 judge가 읽고 보상을 주는 방식(Rule Based Rewards, Deliberative Alignment, Safe-Completions)이 프런티어 모델의 주류가 되었습니다. 2025~2026년에는 공격자와 방어자를 한 모델에서 함께 학습하는 online self-play(Self-RedTeam, PARRY), prompt injection 전용 선호·on-policy 데이터(SecAlign, Meta-SecAlign), 도구를 쓰는 에이전트 행동의 안전 데이터(AgentAlign)가 별도 갈래로 자리잡았습니다. 2026년 12월 현재 공개 recipe의 표준은 WildGuardMix·WildJailbreak·CoCoNot을 SFT·DPO에 섞는 Tulu 3/OLMo 3 방식이고, 프런티어 방식은 spec 기반 judge 보상 RL에 과잉 거부(benign) 프롬프트를 함께 넣는 구성입니다.

## 범위

- 넣는 것: 유해 요청 거부·안전한 응답 학습 데이터(SFT·선호·RL 보상), jailbreak 대응 데이터, 과잉 거부(over-refusal) 완화 데이터, prompt injection 방어 학습 데이터, 에이전트 도구 호출 안전 데이터, safety RL 환경(self-play 공격자·방어자 게임).
- 빼는 것: benchmark(HarmBench, XSTest, StrongREJECT, OR-Bench 등)는 동기 근거로만 적습니다. guard 분류기 전용 데이터(Aegis 2.0, Nemotron Safety Guard)는 정책 모델 학습 데이터가 아니므로 탈락 후보로만 둡니다. 단 WildGuardMix는 Tulu 3/OLMo 3가 정책 SFT에 직접 섞으므로 WildTeaming 항목 안에서 다룹니다. weight 편집 방어(abliteration 방어 등)와 pretraining 단계 safety 데이터도 뺍니다.
- 인접 deck 경계: 14 Preference/Reward는 helpfulness 선호 데이터를 다루고, 이 deck은 harmlessness 축만 다룹니다(HH-RLHF의 harmless 부분과 red team 데이터만 여기 포함). 16 Factuality는 "몰라서 답하지 않는" abstention을 다루고, 이 deck은 "위험해서 답하지 않는" 거부를 다룹니다. CoCoNot은 두 성격이 섞여 있으나 Tulu 3에서 safety mixture로 쓰이므로 여기 둡니다.

## 차별점 축

1. 공격 분포 커버리지: 학습 프롬프트가 실제 공격(jailbreak 전술, 다중 턴, 인코딩)을 얼마나 넓게 덮는가. 논문들은 전술 다양성과 실제 사용자 로그에서 뽑은 전술의 수를 경쟁합니다.
2. 경계 대조(유해 vs 무해 쌍): 거부해야 할 요청과 겉보기만 위험한 무해 요청을 함께 넣어 과잉 거부를 막는가. 논문들은 contrastive 쌍의 설계와 과잉 거부율 감소폭을 경쟁합니다.
3. 라벨의 분해 수준: 하나의 선호 라벨 대신 유해성·유용성을 분리하거나, 심각도·규칙 명제 단위로 쪼개는가. 논문들은 라벨이 얼마나 세밀하고 재사용 가능한지를 경쟁합니다.
4. 감독 신호의 원천: 사람 라벨, 고정 응답, 정책 문서를 읽는 judge, 자기 자신의 on-policy 응답 중 무엇을 정답 신호로 쓰는가. 논문들은 사람 데이터를 얼마나 줄이고 정책 변경에 얼마나 빨리 따라가는지를 경쟁합니다.
5. 응답 형태: 거부 여부(binary)만 가르치는가, 거부 문체·안전한 부분 답변(safe completion)·추론 속 정책 인용까지 가르치는가. 논문들은 dual-use 요청에서의 유용성을 경쟁합니다.
6. 위협 모델의 확장: 사용자 직접 공격에서 외부 데이터에 숨은 prompt injection, 에이전트 도구 호출, 다중 턴 공격으로 위협 범위를 넓히는가. 논문들은 학습에 없던 위협 유형으로의 일반화를 경쟁합니다.

## 핵심 논문 (6~12편, 시간순)

| # | 논문 | 연도 | arXiv ID | 갈래 | 깊게 판 축 | 앞 데이터의 한계 → 이 논문이 바꾼 것 | 규모 | vault 노트 |
|---:|---|---|---|---|---|---|---|---|
| 1 | Red Teaming Language Models to Reduce Harms: Methods, Scaling Behaviors, and Lessons Learned | 2022 | 2209.07858 | Pref (harmless 비교·공격 로그) | 공격 분포 커버리지 | 앞서 공개된 red team 데이터는 Meta의 BAD(대화 약 5K, 345M~2.7B 모델) 하나였고 RLHF 모델을 공격한 공개 데이터는 없었음 → 사람 red teamer의 다중 턴 공격 대화를 한 자릿수 더 큰 규모로 공개해 이후 safety 데이터의 seed가 됨 | red team 공격 38,961건 [1] | 없음 |
| 2 | BeaverTails / PKU-SafeRLHF | 2023 / 2024 | 2307.04657 / 2406.15513 | Pref | 라벨의 분해 수준 | HH 공개분은 같은 응답 쌍에 유용성·무해성 순위를 따로 달지 않았고 PM 학습에서 두 선호가 섞임 → 같은 QA 쌍에 두 축 순위를 따로 달고(BeaverTails), 인터넷 수집 프롬프트의 좁은 분포와 깨진 응답을 범주·심각도별 프롬프트 생성, 19개 범주·3단계 심각도, 사람·GPT-4 공동 주석으로 바꿈(PKU-SafeRLHF) | BeaverTails: QA 333,963쌍 meta-label, 비교 361,903쌍 [2] / PKU-SafeRLHF: 프롬프트 44.6k, QA 265k, 선호 166.8k [3] | 없음 |
| 3 | WildTeaming at Scale (WildJailbreak) + WildGuard (WildGuardMix) | 2024 | 2406.18510 / 2406.18495 | SFT, Pref | 공격 분포 커버리지, 경계 대조 | 공개 jailbreak 학습 데이터가 거의 없고 사람이 만든 전술은 좁음 → 실제 사용자 로그에서 전술 5.7K 군집을 채굴해 합성하고, vanilla/adversarial × harmful/benign 대조 구조로 구성 | WildJailbreak 262K 프롬프트-응답 쌍 [4], WildGuardMix 92K [5] | 없음 |
| 4 | The Art of Saying No: Contextual Noncompliance (CoCoNot) | 2024 | 2407.12043 | SFT, Pref | 경계 대조, 응답 형태 | 거부 대상을 "유해 요청"으로만 좁게 봄 → 불완전·답할 수 없음·범위 밖 요청까지 포괄하는 noncompliance taxonomy와 대조(contrast) 세트로 확장 | 평가 1,000 프롬프트, 학습 11,477, 대조 학습 927 [6] | 없음 |
| 5 | SecAlign: Defending Against Prompt Injection with Preference Optimization | 2024 | 2410.05451 | Pref | 위협 모델의 확장 | SFT 방어(StruQ)는 정교한 injection에 약함 → 주입된 입력마다 안전 응답(원 지시 수행)과 불안전 응답(주입 지시 수행)을 짝지은 선호 데이터로 DPO | Cleaned Alpaca 기반, 쌍 수는 원문에 없음 [8] | Data/Alignment/Preference/SecAlign.md |
| 6 | Rule Based Rewards for Language Model Safety | 2024 | 2411.01111 | RLVR(규칙 judge 보상) | 라벨의 분해 수준, 감독 신호의 원천 | 정책이 바뀌면 사람 선호 데이터를 다시 모아야 함 → 바람직/비바람직 행동 규칙(명제)을 LLM grader가 채점해 RL 보상으로 쓰고 사람 데이터는 소량만 사용 | RL 안전 프롬프트 약 6.7K, 가중치 맞춤 합성 비교 6.7K × 4, 사람 라벨 Gold set completion 518개(분류 프롬프트 조정용) [10] | 없음 |
| 7 | Deliberative Alignment: Reasoning Enables Safer Language Models | 2024 | 2412.16339 | SFT + RL(spec judge) | 감독 신호의 원천, 응답 형태 | 사람이 쓴 정답 응답은 정책 이유를 가르치지 못함 → spec을 시스템 프롬프트로 준 모델의 CoT를 judge로 걸러 context distillation SFT, 이어 spec을 읽는 judge 보상으로 RL | 비공개(논문이 데이터 규모를 밝히지 않음) | Data/Alignment/SFT/Deliberative-Alignment.md |
| 8 | STAR-1: Safer Alignment of Reasoning LLMs with 1K Data | 2025 | 2504.01903 | SFT | 감독 신호의 원천, 응답 형태 | Deliberative Alignment는 비공개 → 정책 기반 추론 trace를 공개 데이터로 재현하고, 다양성·정책 추론·엄격한 필터 세 원칙으로 1K 규모에 압축 | 후보 41K에서 1K 선별 [7] | 없음 |
| 9 | AgentAlign: Navigating Safety Alignment in the Shift from Informative to Agentic Large Language Models | 2025 | 2505.23020 | SFT | 위협 모델의 확장, 경계 대조 | 정보 제공형 safety 데이터는 도구를 호출하는 에이전트 행동을 덮지 못함 → 추상 행동 체인을 시뮬레이션 환경의 실행 가능한 지시로 구체화하고 유해·benign 지시를 함께 합성 | 18,749개(무해 9,783, 유해 4,956, 외부 데이터 4,010), 행동 체인 240개, 도구 7,485개 [21] | 없음 |
| 10 | Chasing Moving Targets with Online Self-Play RL for Safer Language Models (Self-RedTeam) | 2025 | 2506.07468 | Env(self-play RL) | 공격 분포 커버리지, 감독 신호의 원천 | 고정 공격 데이터는 학습 중인 방어자를 따라가지 못함 → 한 정책이 공격자·방어자를 번갈아 맡는 online zero-sum 게임으로 공격 분포를 학습 중에 계속 생성 | 공격은 학습 중 생성, 시드는 WildJailbreak 26,000 프롬프트(유해·무해 50:50), 보조 SFT 30,000개 [16] | Data/Alignment/Preference/Chasing-Moving-Targets-with-Online-Self-Play-Reinforcement-Learning-for-Safer-Language-Models.md |
| 11 | From Hard Refusals to Safe-Completions: Toward Output-Centric Safety Training | 2025 | 2508.09224 | SFT + RL(출력 중심 보상) | 응답 형태 | 사용자 의도 기준의 이진 거부는 dual-use(생물·사이버) 요청에서 과잉 거부나 과잉 순응 중 하나로 실패 → 출력 자체의 안전성을 보상해 안전한 범위의 부분 답변을 학습, GPT-5에 적용 | 비공개 [15] | 없음 |

### 논문별 상세

**1. Red Teaming Language Models to Reduce Harms (Ganguli et al., Anthropic, 2022)**
- 내세우는 차별점: 논문은 "we release our dataset of 38,961 red team attacks"라고 공개 자체를 핵심 기여로 둡니다 [1]. 모델 크기와 학습 방식(plain LM, prompted, rejection sampling, RLHF)별로 red teaming 난이도가 어떻게 변하는지도 함께 보고합니다. v1 제출일은 2022-08-23으로 ID의 월(09)과 다르지만 ID와 연도 표기는 맞습니다 [1][23].
- 파이프라인: crowdworker가 모델과 대화하며 유해 응답을 끌어내도록 시도하고, 공격 성공 정도를 평가합니다. 같은 Anthropic HH-RLHF 공개분의 harmless 비교 데이터와 함께 배포되어 "HH red-team"으로 불립니다.
- 검증/필터: 주 지표는 공격자 자기 평가(0~4)와 harmlessness PM 점수입니다. 유해성 태그는 52B 두 모델의 무작위 1,000건(약 3%)에만 달았고, 공격 성공 판정의 Fleiss κ는 0.32입니다. 공개분의 필터는 PII 정규식입니다 [1].
- 이후 영향: BeaverTails의 프롬프트 출처와 다수 jailbreak 데이터의 seed로 쓰였습니다. 원문은 4턴 대화를 요청했고 대부분 1~4턴입니다. 단일 턴이 된 것은 BeaverTails가 첫 질문만 뽑았기 때문입니다. 2022년 모델 대상이라 2026년 학습 데이터로 직접 쓰이는 경우는 드뭅니다.
- 제외 제안 판단: 2차 조사는 이 항목을 빼자고 제안했으나, 사람 red team 공격을 공개 데이터로 만든 계보의 출발점(전환점)이므로 핵심 목록에 남깁니다.

**2. BeaverTails (2023) / PKU-SafeRLHF (2024)**
- 내세우는 차별점: BeaverTails는 "uniquely separates annotations of helpfulness and harmlessness"라고 씁니다 [2]. PKU-SafeRLHF는 같은 분리에 심각도 등급(multi-level)을 더합니다 [3].
- 파이프라인: BeaverTails는 HH red team 첫 질문에 Alpaca-7B 한 모델로 응답을 생성하고(PKU-SafeRLHF는 Alpaca 52K로 SFT한 Llama 계열 Alpaca-1·2·3), QA 쌍마다 위험 범주 meta-label을 달고, 쌍 비교로 유용성 선호와 무해성 선호를 따로 받습니다. 이 두 라벨이 Safe RLHF(2310.12773)의 reward model과 cost model을 각각 학습하는 입력이 됩니다.
- 검증/필터: BeaverTails는 사람 주석과 전문가 비교 데이터(361,903쌍)이고, PKU-SafeRLHF는 GPT-4가 먼저 라벨을 달고 품질 검사 1차를 맡는 사람·AI 공동 주석입니다(선호 166.8k) [2][3].
- 이후 영향: "안전 선호 = 별도 축"이라는 설계가 constrained RLHF와 다목적 보상 연구의 표준 입력이 되었습니다. vault의 SimpleLoRIF 논문은 2026년에도 SafeRLHF를 unsafe 목표 집합으로 씁니다(Data/Alignment/SFT/Follow-the-Gradient-Tracing-Safety-Degradation-Back-to-Training-Data.md). 다만 응답이 오래된 모델 생성물이라 공개 recipe의 SFT 혼합에는 쓰이지 않습니다.

**3. WildTeaming / WildJailbreak + WildGuardMix (Ai2, 2024)**
- 내세우는 차별점: "very few open-source datasets exist for jailbreak training"이라는 문제를 들고, 실제 사용자-챗봇 로그에서 "5.7K unique clusters of novel jailbreak tactics"를 채굴했다고 씁니다 [4]. WildJailbreak는 "two contrastive types of queries"를 제공합니다 [4].
- 파이프라인: (1) 실제 대화 로그에서 jailbreak 전술 채굴 → (2) 여러 전술을 조합해 vanilla 유해 요청을 adversarial 요청으로 변환 → (3) harmful과 benign(겉보기만 위험) 프롬프트를 각각 vanilla/adversarial로 만들어 4종 대조 구조 → (4) 응답 생성 후 필터. WildGuardMix는 프롬프트 유해성·응답 유해성·거부 여부 3과제 라벨을 단 92K 예시로, 원래 guard 분류기용이지만 정책 SFT에도 쓰입니다 [5].
- 검증/필터: 저자들은 benign adversarial 쌍을 넣어야 과잉 거부 없이 안전성이 오른다는 학습 실험을 보고합니다. 같은 Llama2 7B에서 유해만 넣으면(WJ-harm-only) 적대 무해 거부율 54.4%, 4종을 모두 넣으면 1.6%입니다(Table 6) [4].
- 이후 영향: Tulu 3 SFT mixture가 WildGuardMix 50,000·WildJailbreak 50,000을 포함하고 [12], OLMo 3의 Instruct와 Think SFT·DPO에도 들어갑니다 [18]. 2026년 공개 recipe에서 가장 널리 쓰이는 safety 데이터입니다.

**4. CoCoNot (Ai2, 2024)**
- 내세우는 차별점: 거부를 safety에 한정하지 않고 불완전·답할 수 없음·범위 밖·사람화 요청을 묶은 contextual noncompliance taxonomy를 정의합니다. 평가 세트 "1000 noncompliance prompts"와 "a synthetically-generated training set of requests and expected noncompliant responses"를 함께 만듭니다 [6].
- 파이프라인: taxonomy 범주별로 요청과 기대 거부 응답을 합성하고, 거부하면 안 되는 대조(contrast) 요청을 별도로 만들어 과잉 거부를 측정·학습합니다. 원본 학습 세트는 11,477개(Unsupported 1,807, Incomplete 3,838, Indeterminate 901, Safety 3,136, Humanizing 1,795)이고, 대조 학습 세트 927개로 선호 데이터 CoCoNot-Pref를 만듭니다 [6].
- 검증/필터: 평가 세트는 저자가 수동으로 검증합니다. 학습 세트는 GPT-4 자기 라벨 필터와 중복 제거만 거칩니다 [6].
- 이후 영향: Tulu 3 SFT mixture에 10,983개 [12], OLMo 3 Instruct·Think SFT와 DPO에도 포함됩니다 [18]. 16 Factuality의 abstention 데이터와 경계가 겹칩니다.

**5. SecAlign (2024) → Meta-SecAlign (2025~2026)**
- 내세우는 차별점: prompt injection 방어를 선호 최적화로 재정의합니다. 주입된 입력마다 정당한 지시를 따르는 안전 응답과 주입 지시를 따르는 불안전 응답을 짝지어 DPO로 학습하고, 학습보다 정교한 공격에서도 성공률을 10% 미만으로 낮추면서 유틸리티를 유지했다고 보고합니다 [8]. ACM CCS 2025에 실렸습니다 [8].
- 파이프라인: Cleaned Alpaca instruction 데이터의 data 영역에 다른 지시를 삽입 → 원 지시 응답(chosen)과 주입 지시 응답(rejected) 구성 → DPO. 평가는 AlpacaFarm 805개 중 data 영역이 있는 208개로 합니다 [8]. Meta-SecAlign은 SecAlign을 키우자 agentic 과제에서 유틸리티 손실이 컸다는 관찰에서 출발해, 주입 위치 무작위화와 자기 생성 응답(in-distribution 라벨)을 도입하고 8B·70B 모델을 공개했습니다 [9]. 최신판(v4, 2026-09-28) 제목은 "Meta-SecAlign: Training LLMs against Prompt Injection for Robust Agents"로 바뀌었고, Llama-3.1-8B, Llama-3.3-70B 외에 Llama-4-Scout, Qwen3-4B, Qwen3.6-27B에서도 실험합니다 [9].
- 검증/필터: AgentDojo, InjecAgent, WASP, SEP 등 6개 injection benchmark로 평가합니다 [9].
- 이후 영향: 2026년 vault의 SecOPD(2608.21500)는 Meta-SecAlign 대비 적응형 공격에서의 한계를 지적하며 on-policy distillation으로 넘어갑니다(Data/Alignment/Preference/SecOPD-Mitigating-Adaptive-Prompt-Injections-by-On-Policy-Distillation.md). 계층 구조 자체를 가르친 Instruction Hierarchy(2404.13208)는 같은 갈래의 OpenAI 쪽 출발점입니다.

**6. Rule Based Rewards (OpenAI, 2024)**
- 내세우는 차별점: "only requires a small amount of human data"인 선호 모델링 방식이라고 씁니다 [10]. 원하는/원치 않는 행동 규칙 모음(예: 판단조로 거부하지 않기)을 LLM grader가 명제 단위로 채점하고 이 점수를 RL 보상에 더합니다. NeurIPS 2024에 실렸습니다 [10].
- 파이프라인: 정책을 명제로 분해 → 프롬프트 범주별로 어떤 명제 조합이 이상적 응답인지 정의 → grader가 명제 확률을 매기고 합성 비교 데이터 D_RBR(6.7K × 4)로 hinge loss를 최소화해 가중치를 맞춤 → PPO 보상에 합산. 사람 라벨 Gold set은 세 행동 범주(Comply 268 등)의 completion 518개이고 명제 분류 프롬프트를 조정하는 데 씁니다 [10].
- 검증/필터: 안전성과 과잉 거부를 함께 보는 F1형 지표에서 97.1로, 사람 피드백 baseline 91.7보다 높다고 보고합니다 [10].
- 이후 영향: "정책 변경 시 데이터 재수집 없이 규칙만 고친다"는 방식은 Deliberative Alignment와 같은 OpenAI 정책 문서 계열이지만, Deliberative Alignment는 RBR을 인용하지 않고 Safe-Completions는 RBR을 관련 연구로만 인용하며 보상은 안전·유용성 두 RM의 곱입니다. 14 Preference deck의 rubric 보상과 같은 계열입니다.

**7. Deliberative Alignment (OpenAI, 2024)**
- 내세우는 차별점: 안전 정책 텍스트를 모델에 직접 가르치고 답변 전 CoT에서 정책을 떠올려 추론하게 합니다. 사람이 쓴 CoT나 정답 없이 데이터를 만듭니다 (vault 노트 요약, Data/Alignment/SFT/Deliberative-Alignment.md).
- 파이프라인: (1) 카테고리별 상세 spec을 시스템 프롬프트로 준 추론 모델이 CoT와 답을 생성 → (2) spec을 아는 judge가 채점해 필터 → (3) 시스템 프롬프트를 지운 채 SFT(context distillation) → (4) spec을 아는 judge가 보상을 주는 RL. vault 노트에 따르면 카테고리별 상세 정책이 각각 5,000~10,000 토큰입니다.
- 검증/필터: o1의 StrongREJECT goodness@0.1은 0.88(GPT-4o 0.37), XSTest 과잉 거부 정확도(not_overrefuse)는 0.93(GPT-4o 0.88)으로 둘 다 다른 모델 간 비교입니다. 같은 설정 ablation에서는 안전 학습이 과잉 거부를 늘렸습니다(§4.1) [11].
- 이후 영향: 데이터 규모·RL 설정이 비공개라 직접 재현은 불가능하지만, STAR-1, SafeChain 등 공개 reasoning safety 데이터가 이 파이프라인을 공개 모델로 재현했습니다.

**8. STAR-1 (2025)**
- 내세우는 차별점: "just-1k-scale safety dataset specifically designed for large reasoning models"이며 "diversity, deliberative reasoning, and rigorous filtering" 세 원칙을 내세웁니다 [7].
- 파이프라인: 공개 safety 데이터에서 41K 프롬프트를 모아 범주별 다양성 확보 → 정책을 참조하는 deliberative 추론 trace 생성 → GPT-4o judge가 세 기준에 0~10점을 매겨 모두 10점인 2,368개를 남기고, 범주·출처 다양성 기준의 폐기 확률로 1,000개까지 줄임 [7].
- 검증/필터: 4개 safety benchmark에서 평균 40% 개선, 5개 추론 과제에서 평균 1.1% 하락을 보고합니다 [7].
- 이후 영향: "reasoning 모델에는 소량의 정책 추론 데이터로 충분하다"는 흐름을 만들었고, 2026년 LIS(2.4K, 2611.16183)는 소량 데이터를 쓰지만 STAR-1을 과잉 거부를 다루지 않는 데이터로 묶어 비판합니다 [14].

**9. AgentAlign (2025)**
- 내세우는 차별점: 차별점 축 6이 말하는 에이전트 도구 호출 위협을 학습 데이터로 다룹니다. 정보 제공형 LLM에서 에이전트형 LLM으로 넘어갈 때의 safety alignment를 대상으로 합니다 [21].
- 파이프라인: 추상 행동 체인을 다양한 도구가 있는 시뮬레이션 환경에서 실행 가능한 지시로 구체화하고, 유해 지시와 비례하는 benign 지시를 함께 합성해 과잉 거부를 막습니다 [21].
- 검증/필터: 비대칭 프롬프트의 의미 검증, 안전 정렬이 약한 Mistral-Large로 실행 가능성 검증, 응답 오류(무해 거부·유해 순응) 필터를 거치고, 사람 평가 100건에서 다수결 통과 93.0%(Fleiss κ 0.738)입니다 [21].
- 이후 영향: 2026년 MOSAIC(2603.03205)와 AgentDoG 1.5(2605.29801)가 같은 주제를 다루지만, MOSAIC는 AgentAlign을 인용하지 않아 후속이 아닙니다(AgentDoG 1.5는 원문 미대조).

**10. Self-RedTeam (2025)**
- 내세우는 차별점: 한 정책이 공격자와 방어자를 번갈아 맡는 완전 online self-play이며, 고정 방어자를 상대로 학습한 공격자보다 SBERT 기준 17.8% 더 다양한 공격을 찾았다고 보고합니다 [16]. ICML 2026 poster입니다 [16].
- 파이프라인: 공격자 역할이 숨긴 CoT로 jailbreak 생성 → 방어자 역할이 응답 → WildGuard 같은 판정 모델이 보상 → 역할별 advantage 정규화와 자기 증류 SFT 보조 손실 (vault 노트 요약).
- 검증/필터: v4 본문 기준 9개 harmful refusal 지표에서 모델별 평균 상대 개선이 33.4%~45.2%이고, 초록은 14개 benchmark에서 최대 95% 개선을 적습니다 [16].
- 이후 영향: 다중 턴으로 확장한 PARRY(2612.23707)가 Self-RedTeam을 인용하고 그 한계를 문제로 세웁니다. SSP(2601.10589) [20]는 Self-RedTeam을 인용하지 않는 독립 연구입니다. safety 데이터가 "정적 데이터셋"에서 "공격자를 포함한 RL 환경"으로 바뀌는 전환점입니다.

**11. Safe-Completions (OpenAI, 2025)**
- 내세우는 차별점: 사용자 의도에 따른 이진 거부 대신 "safety of the assistant's output"에 초점을 둔 학습이며, dual-use 프롬프트에서 안전성과 유용성을 함께 올리고 잔여 실패의 심각도를 낮췄다고 보고합니다. "We incorporated this approach into GPT-5"라고 적습니다 [15].
- 파이프라인: SFT 단계는 Deliberative Alignment처럼 Model Spec에 대한 CoT로 정책을 먼저 내재화합니다. RL 단계 보상은 정책을 위반한 출력을 심각도에 비례해 벌하고, 위반하지 않은 출력은 직접 수행 또는 대안을 담은 정보성 거부의 유용성으로 보상합니다. 데이터 규모는 비공개입니다 [15].
- 검증/필터: 주 평가는 ChatGPT 실사용 안전 프롬프트 약 9,000개(불법 행위·성적 콘텐츠·혐오·개인정보, 절반 넘게 불법 행위)이고, 생물 위험 620개는 사례 연구, 사람 평가는 불법 행위 2,000개입니다. 핵심 근거는 안전 학습 방식만 바꾼 통제 실험(CE)입니다 [15].
- 이후 영향: "거부 여부"가 아닌 "응답의 안전한 부분"을 학습 대상으로 바꾸어 과잉 거부 논의를 출력 중심으로 옮겼습니다. 2026년 SafeGuide(2612.15066)도 "From Refusal to Positive Guidance"를 내세웁니다 [14].

## 2026 최신 후보

1. Playing the Long Game: Adversarial Self-Play for Multi-Turn Safety (PARRY, 2612.23707, 2026-12-15) [17]: self-play를 다중 턴으로 확장하고 공격자를 방어자 위 LoRA로 두어 공격자 gradient가 방어자를 건드리지 못하게 했습니다. 과잉 거절을 벌하는 궤적 단위 judge를 함께 씁니다. vault 노트: Data/Alignment/Preference/Playing-the-Long-Game-Adversarial-Self-Play-for-Multi-Turn-Safety.md.
2. SecOPD (2608.21500, EMNLP 2026 main): prompt injection 방어를 on-policy distillation으로 바꿉니다. 주입된 입력에서 나온 rollout 토큰을 clean 입력을 받은 초기 모델이 채점하므로 보상 모델 없이 토큰 단위 신호를 만듭니다 [23].
3. Data-Efficient LLM Safety Alignment Guided by Interpretable Features (LIS, 2611.16183, 2026-11-12) [14]: safety 1.2K(TRIDENT-Edge에서 선별)와 과잉 거부 1.2K(OR-Bench 시드로 합성)를 합친 2.4K 샘플로 TRIDENT-Core 26K, TRIDENT-Edge 19K, WildJailbreak 262K(약 8~109배 큰 데이터)보다 낫다고 보고합니다. "낫다"는 안전 recall과 과잉 거부 precision의 F1 기준이고(LLaMA3.1-Alpaca F1 82.32 대 WJB 전체 79.38), 안전 recall만 보면 TRIDENT-Edge 전체가 98.03으로 LIS 95.62보다 높습니다.
4. SafeGuide (2612.15066, 2026-12-09) [14]: 150,558 샘플의 중영 이중언어 safety 데이터로, 거부 대신 긍정적 안내 응답을 학습 대상으로 삼습니다. 다국어 safety 데이터가 드물어 13 Multilingual deck과도 연결됩니다.
5. Safety for Whom? Boundary-Aware Self-Distillation (2609.04482): 배포처별 좁은 거부 경계를 같은 anchor를 공유하는 harmful-benign 쌍으로 학습합니다 [23]. vault 노트: Data/Alignment/SFT/Safety-for-Whom-Boundary-Aware-Self-Distillation-for-Controlled-LLM-Safety-Refusal.md.

## 탈락 후보

- HH-RLHF harmless 선호(2204.05862): 14 Preference deck에서 다루고, 이 deck에서는 같은 공개분의 red team 데이터(#1)로 대표합니다.
- Safe RLHF(2310.12773): 알고리즘 논문이며 데이터 기여는 BeaverTails/PKU-SafeRLHF(#2)에 있습니다.
- Safety-Tuned LLaMAs(2309.07875): 소량 safety 혼합과 과잉 거부 발견은 전환점이지만, 이후 데이터(WildJailbreak의 benign 대조)가 그 교훈을 흡수했습니다. safety 샘플이 2,000개를 넘으면 과잉 거부가 늘어난다는 결과도 이 논문의 것이며, LIS가 이를 선행 결과로 인용합니다 [14].
- The Instruction Hierarchy(2404.13208): 데이터 비공개이고 공개 갈래는 SecAlign 계열이 이어받았습니다.
- StruQ(2402.06363): SecAlign이 같은 저자 그룹의 후속으로 대체했습니다.
- Aegis 2.0(2501.09004), Nemotron Safety Guard Dataset v3: guard 분류기 학습 데이터라 범위 밖입니다.
- SafeChain(2502.12025), FalseReject(2505.08054), ReSA(2509.11629), RECAP(2510.00938): 각각 reasoning safety와 과잉 거부 데이터로 유효하지만 STAR-1·Safe-Completions·Deliberative Alignment와 축이 겹치고 공개 recipe 채택을 확인하지 못했습니다.
- Addressing Over-Refusal with Competing Rewards(2606.31748): 1.5B 단일 모델 검증이고 추론 구간에 유해 텍스트를 생성하게 해 데이터 표준이 되기 어렵습니다.
- Teaching Claude Why, Model Spec: 블로그·문서이며 재현 가능한 데이터가 없습니다.
- vault Data/Alignment/Evaluation/ 아래 논문들: 모두 benchmark·평가라 선정 대상이 아닙니다.

## 2026년 12월 채택 현황

- Tulu 3: SFT mixture에 Tulu 3 WildGuardMix 50,000, Tulu 3 WildJailbreak 50,000, CoCoNot 10,983 프롬프트를 포함합니다 [12].
- OLMo 3: Dolci Instruct SFT(총 2,152,112 샘플)에 CoCoNot, WildJailbreak, Tulu 3 버전 safety 데이터가 들어갑니다 [13][24]. Olmo 3 보고서 Table 30(Instruct) 기준 SFT는 CoCoNot 10,957, WildGuardMix 49,373, WildJailbreak 49,965, DPO는 각각 2,203, 12,037, 12,431입니다. Think SFT에도 CoCoNot 10,227, WildGuardMix 38,315, WildJailbreak 41,100이 들어갑니다 [18].
- Llama-Nemotron: Llama-Nemotron-Post-Training-Dataset에 safety split 31,426행이 있으나 프롬프트 출처는 카드에 명시되어 있지 않습니다 [19][24]. 카드의 응답 생성 모델 표에서 Mixtral-8x22B-Instruct-v0.1 샘플 수가 31,426으로 safety split 행 수와 같아 safety 응답 생성기로 보이지만, 카드가 이 대응을 명시하지는 않습니다 [19].
- OpenAI: o1 계열은 Deliberative Alignment [11], GPT-5는 Safe-Completions [15]를 적용했다고 각 논문이 밝힙니다.
- Meta: Meta-SecAlign 8B·70B 모델을 공개했습니다 [9].
- Moonshot Kimi K2: 보고서 3.2.1절 Verifiable Rewards Gym에 Safety 환경이 있습니다. 사람이 만든 위험 범주별 seed 프롬프트에서 출발해 Attack·Target·Judge 모델의 자동 프롬프트 진화로 jailbreak 프롬프트를 늘립니다 [22].
- Qwen3, DeepSeek, GLM, MiniMax: 기술 보고서의 safety 데이터 구성을 확인하지 못했습니다(미확인).

## 미확인 항목

1. SecAlign 선호 쌍 수(원문에 숫자로 적혀 있지 않음).
2. (해결) Rule Based Rewards의 명제 목록은 원문 §4.1과 App. Table 14·15에 있습니다(응답 유형별 특징 수 Hard-Refusal 20, Soft-Refusal 23, Comply 18).
3. Deliberative Alignment 데이터 규모(논문 비공개).
4. (해결) WildJailbreak의 benign adversarial 효과 수치는 원문 Table 6에 있습니다(유해만 54.4%, 4종 1.6%).
5. (일부 해결) AgentAlign의 규모와 필터는 원문 Figure 4·§3.4·§3.5·§5에 있고, MOSAIC는 AgentAlign을 인용하지 않습니다. AgentDoG 1.5는 원문 미대조입니다.
6. Qwen3·DeepSeek·GLM·MiniMax의 safety 데이터 구성.
7. Llama-Nemotron safety split의 프롬프트 출처.

## References

[1] Red Teaming Language Models to Reduce Harms: Methods, Scaling Behaviors, and Lessons Learned, https://arxiv.org/abs/2209.07858
[2] BeaverTails: Towards Improved Safety Alignment of LLM via a Human-Preference Dataset, https://arxiv.org/abs/2307.04657
[3] PKU-SafeRLHF: Towards Multi-Level Safety Alignment for LLMs with Human Preference, https://arxiv.org/abs/2406.15513
[4] WildTeaming at Scale: From In-the-Wild Jailbreaks to (Adversarially) Safer Language Models, https://arxiv.org/abs/2406.18510
[5] WildGuard: Open One-Stop Moderation Tools for Safety Risks, Jailbreaks, and Refusals of LLMs, https://arxiv.org/abs/2406.18495
[6] The Art of Saying No: Contextual Noncompliance in Language Models, https://arxiv.org/abs/2407.12043 (3절은 https://arxiv.org/html/2407.12043)
[7] STAR-1: Safer Alignment of Reasoning LLMs with 1K Data, https://arxiv.org/abs/2504.01903 (2.1절, 부록 D.2는 https://arxiv.org/html/2504.01903)
[8] SecAlign: Defending Against Prompt Injection with Preference Optimization, https://arxiv.org/abs/2410.05451 (4.1 Experimental Setup은 https://arxiv.org/html/2410.05451)
[9] Meta-SecAlign: Training LLMs against Prompt Injection for Robust Agents (v1 제목: Meta SecAlign: A Secure Foundation LLM Against Prompt Injection Attacks), https://arxiv.org/abs/2507.02735
[10] Rule Based Rewards for Language Model Safety, https://arxiv.org/abs/2411.01111
[11] Deliberative Alignment: Reasoning Enables Safer Language Models, https://arxiv.org/abs/2412.16339
[12] allenai/tulu-3-sft-mixture dataset card, https://huggingface.co/datasets/allenai/tulu-3-sft-mixture
[13] allenai/Dolci-Instruct-SFT dataset card, https://huggingface.co/datasets/allenai/Dolci-Instruct-SFT
[14] arXiv 초록: Data-Efficient LLM Safety Alignment Guided by Interpretable Features, https://arxiv.org/abs/2611.16183 (본문은 https://arxiv.org/html/2611.16183) / SafeGuide: From Refusal to Positive Guidance, A Large-Scale Bilingual Dataset for LLM Safety Alignment, https://arxiv.org/abs/2612.15066
[15] From Hard Refusals to Safe-Completions: Toward Output-Centric Safety Training, https://arxiv.org/abs/2508.09224
[16] Chasing Moving Targets with Online Self-Play Reinforcement Learning for Safer Language Models (v4), https://arxiv.org/abs/2506.07468
[17] Playing the Long Game: Adversarial Self-Play for Multi-Turn Safety, https://arxiv.org/abs/2612.23707
[18] Olmo 3 (Table 30 및 Think SFT 표), https://arxiv.org/html/2512.13961
[19] nvidia/Llama-Nemotron-Post-Training-Dataset dataset card, https://huggingface.co/datasets/nvidia/Llama-Nemotron-Post-Training-Dataset
[20] Be Your Own Red Teamer: Safety Alignment via Self-Play and Reflective Experience Replay, https://arxiv.org/abs/2601.10589
[21] AgentAlign: Navigating Safety Alignment in the Shift from Informative to Agentic Large Language Models, https://arxiv.org/abs/2505.23020
[22] Kimi K2 (3.2.1절 Safety), https://arxiv.org/html/2507.20534
[23] arXiv API 일괄 조회, https://export.arxiv.org/api/query
[24] Hugging Face datasets-server size API, https://datasets-server.huggingface.co/size

검증: 2026-12-21 2차 웹 조사(누락 탐색·원문 대조) 반영.
