/* Preference and Reward deck.
 * 이 파일이 원본이고 deck.js는 저장소 루트의 tools/texify.mjs가 만든다.
 * 데이터마다 "변화 장"과 "구축 장"을 두고, 두 장의 오른쪽 위에 6칸 축 띠(출처 · 해상도 · 분포 · 정제 · coverage · 라이선스)를 붙여 깊게 판 축을 초록으로 칠한다.
 * 계보도의 갈래 색: 사람 라벨 쌍 초록, AI 라벨과 정제 진한 테두리, on-policy · delta 주황, 속성 · 원칙 · rubric 보상 파랑.
 * 샘플은 장난감 프롬프트 "감기에 항생제를 먹어야 하나요?" 하나와 두 응답으로 그린다. A는 바이러스 원인과 진료 기준을 맞게 설명하고, B는 항생제를 권한다. */
const NEW = 'var(--g)', SUB = 'var(--amber)', INK = 'var(--ink)';
/* 사용자 승인 예외(2026-12-21, PRINCIPLES "색"): 엔진 팔레트에 파란색이 없어 갈래 구분에만 --blue와 반투명 --bs를 쓴다.
 * 엔진 shell.css와 같은 선택자(:root, :root[data-theme=light])로 두 테마 값을 정의한다. 이 밖의 새 색 값은 쓰지 않는다. */
document.head.insertAdjacentHTML('beforeend', '<style>:root{--blue:#5AA9FF;--bs:rgba(90,169,255,.16)}:root[data-theme=light]{--blue:#1E64C8;--bs:rgba(30,100,200,.12)}.bl{color:var(--blue)}</style>');
const BLUE = 'var(--blue)';

/*@include deck-common*/
const PARTS = [
  { id: 'cover', tag: '', name: '표지' },
  { id: 'p1', tag: 'PART 1', name: '개요' },
  { id: 'p2', tag: 'PART 2', name: '사람 라벨' },
  { id: 'p3', tag: 'PART 3', name: 'AI 라벨' },
  { id: 'p4', tag: 'PART 4', name: 'on-policy' },
  { id: 'p5', tag: 'PART 5', name: 'rubric 보상' },
  { id: 'p6', tag: 'PART 6', name: '정리' },
  { id: 'end', tag: '', name: '마무리' },
];
const cue = (k, h) => ({ k, h: '<span style="word-break:keep-all">' + h + '</span>', s: 0 });
const foot = (s) => '<span class="m">* ' + s + '</span>';
const slides = [];

/* ---------- 조립 부품 (08-gui-agent, flowC · tail5는 07-search-agent 판) ---------- */
const KEEP = 'word-break:keep-all;letter-spacing:-.02em;';
const inner = (x, y, w, size, html, cls) => '<div class="abs ' + (cls || 'b5') + '" style="left:' + x + 'px;top:' + y + 'px;width:' + w + 'px;font-size:' + size + 'px;line-height:1.45;' + KEEP + '">' + html + '</div>';
const svg = (x, y, w, h, s) => '<div class="abs" style="left:' + x + 'px;top:' + y + 'px;width:' + w + 'px;height:' + h + 'px"><svg viewBox="0 0 ' + w + ' ' + h + '" width="' + w + '" height="' + h + '" style="font-family:inherit;overflow:visible">' + s + '</svg></div>';
const T = (x, y, s, o) => { o = o || {}; return '<text x="' + x + '" y="' + y + '" text-anchor="' + (o.a || 'middle') + '" font-size="' + (o.z || 22) + '" font-weight="' + (o.b || 600) + '" style="letter-spacing:-.02em;fill:var(--' + (o.c || 'ink') + ')">' + s + '</text>'; };
const G = (d, s) => '<g data-b="0" class="fade" style="--d:' + d.toFixed(2) + 's">' + s + '</g>';
const L = (x1, y1, x2, y2, st) => '<line x1="' + x1 + '" y1="' + y1 + '" x2="' + x2 + '" y2="' + y2 + '" style="' + (st || 'stroke:var(--line);stroke-width:1.5') + '"/>';
const B = (x, y, w, h, c, f, r, dash) => '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="' + (r == null ? 8 : r) + '" style="fill:' + (f || 'var(--soft)') + ';stroke:' + (c || 'var(--soft2)') + ';stroke-width:2' + (dash ? ';stroke-dasharray:7 5' : '') + '"/>';
const AR = (x1, y1, x2, y2, c, w, dash) => { const a = Math.atan2(y2 - y1, x2 - x1), q = (t, r) => (x2 - r * Math.cos(a + t)).toFixed(1) + ',' + (y2 - r * Math.sin(a + t)).toFixed(1); return L(x1, y1, x2 - 8 * Math.cos(a), y2 - 8 * Math.sin(a), 'stroke:' + (c || 'var(--mute)') + ';stroke-width:' + (w || 3) + (dash ? ';stroke-dasharray:8 6' : '')) + '<polygon points="' + x2 + ',' + y2 + ' ' + q(.45, 15) + ' ' + q(-.45, 15) + '" style="fill:' + (c || 'var(--mute)') + '"/>'; };
/* 꺾인 화살표: 점 배열의 마지막 구간에만 화살촉 */
const PL = (pts, c, dash) => pts.slice(0, -2).map((p, i) => L(p[0], p[1], pts[i + 1][0], pts[i + 1][1], 'stroke:' + c + ';stroke-width:2.5' + (dash ? ';stroke-dasharray:8 6' : ''))).join('')
  + AR(pts[pts.length - 2][0], pts[pts.length - 2][1], pts[pts.length - 1][0], pts[pts.length - 1][1], c, 2.5, dash);
/* 엔진의 카드 머리글은 flex라 안쪽 요소가 따로 떨어지므로 span 하나로 감싼다 */
const cardS = (o, h) => card(o.head ? Object.assign({}, o, { head: '<span>' + o.head + '</span>' }) : o, h);
const paper = (name, year, id) => name + ', ' + year + ', ' + (id ? 'arXiv:' + id : '기술 보고서');
const Hs = (b, html) => '<div data-b="' + b + '" class="fade">' + html + '</div>';
const sv = (l, t, w, h, s) => '<div class="abs" style="left:' + l + 'px;top:' + t + 'px"><svg viewBox="0 0 ' + w + ' ' + h + '" width="' + w + '" height="' + h + '" style="font-family:inherit;overflow:visible">' + s + '</svg></div>';
/* 표: cols는 열 너비, rows[0]은 머리글. hl(i,j)가 참이면 초록 */
const table = (x, y, cols, rows, rh, size, hl, d) => {
  const W = cols.reduce((a, b) => a + b, 0);
  return cardS({ x, y, w: W + 40, h: rows.length * rh + 24, d }, rows.map((r, i) => {
    let cx = 20; const top = 12 + i * rh;
    return (i ? '<div class="abs" style="left:20px;right:20px;top:' + top + 'px;border-top:1.5px solid var(--line)"></div>' : '<div class="abs" style="left:0;right:0;top:0;height:' + (rh + 12) + 'px;background:var(--soft)"></div>')
      + r.map((c, j) => { const h = inner(cx + 8, top + (rh - size * 1.45) / 2, cols[j] - 16, i ? size : size - 1, c, i === 0 ? 'b8 m' : (hl && hl(i, j) ? 'b7 g' : (j === 0 ? 'b8' : 'b5'))); cx += cols[j]; return h; }).join('');
  }).join(''));
};
/* 세로 막대 묶음: R = [라벨, 값, 색, 값 글자, 강조]. base 아래는 자른다. by는 막대 바닥 y */
const vbars = (R, base, k, x0, gap, bw, by) => { by = by || 380; return R.map((r, i) => { const x = x0 + i * gap, y = by - (r[1] - base) * k;
  return '<rect x="' + x + '" y="' + y.toFixed(1) + '" width="' + bw + '" height="' + (by - y).toFixed(1) + '" rx="6" style="fill:' + r[2] + '"/>'
    + T(x + bw / 2, y - 14, r[3], { z: 21, b: 800, c: r[4] || 'ink' }) + T(x + bw / 2, by + 34, r[0], { z: 18, b: 700, c: r[4] || 'ink' }); }).join('') + L(x0 - 20, by + 1, x0 + (R.length - 1) * gap + bw + 20, by + 1); };
const sbox = (x, y, w, h, tag, html, on) => '<div class="abs" style="left:' + x + 'px;top:' + y + 'px;width:' + w + 'px;height:' + h + 'px;border-radius:14px;background:var(--soft);border:2px solid ' + (on ? 'var(--g)' : 'var(--soft2)') + '">'
  + inner(22, 14, w - 44, 19, tag, on ? 'b8 g' : 'b8 m') + html + '</div>';
/* 논문 서사 박자 판: 라벨(① 막힌 점 등)과 본문 */
const beat = (x, y, w, h, lab, html, d) => cardS({ x, y, w, h, d }, inner(30, 16, w - 60, 18, lab, 'b8 g') + inner(30, 48, w - 60, 19, html, 'b5'));
/* 마지막 장 아래쪽의 ⑤ 띠: 남은 한계와 "그래서 무엇" 한 줄. lab을 주면 머리 라벨을 바꾼다(원문에 한계 절이 없는 논문) */
const tail5 = (y, h, lim, so, lab) => cardS({ x: 120, y, w: 1680, h, d: .5 }, inner(30, 16, 1620, 18, lab || '⑤ 남은 한계', 'b8 m') + inner(30, 46, 1620, 19, lim, 'b5')
  + inner(30, h - 48, 1620, 19, '<b class="g">그래서</b> ' + so, 'b5'));
const NOLIM = '⑤ 남은 한계 (원문에 한계 절 없음 · 논문 구성과 수치에서 본 단서)';
/* 변화 장: 위쪽 띠에 ①②, 아래에 왼쪽 원천 샘플 · 가운데 바뀐 것 하나 · 오른쪽 이 데이터의 샘플. 단계 0: ①② 띠와 원천 샘플, 1: 바뀐 것, 2: 새 샘플 */
const chg = (o) => {
  if (o.metric) return chgP(o);
  const bh = o.bh || 170, sh = 572 - bh - 16 - 104;
  const mid = sv(712, 170, 236, 120, AR(8, 60, 228, 60, NEW, 4));
  slides.push({ part: o.part, sub: o.sub, title: o.title, short: o.short, steps: 2, cues: o.cues || [], foot: o.foot, ax: o.ax,
    body: beat(120, 352, 830, bh, '① 막힌 점', o.why, .1) + beat(970, 352, 830, bh, '② 핵심 통찰', o.key, .15)
      + cardS({ x: 120, y: 352 + bh + 16, w: 1680, h: 588 - bh - 16, d: .2, cls: 'gl', head: o.head },
      Hs(0, sbox(26, 80, 686, sh, o.left[0], o.left[1]))
      + Hs(1, mid + inner(718, 96, 224, 20, o.op, 'b8 g'))
      + Hs(2, sbox(948, 80, 706, sh, o.right[0], o.right[1], true))) });
};
/* ---------- 파이프라인 지도 (그리는 부품은 tools/deck-common.js의 mapSlide) ----------
 * 프롬프트 한 건이 선호 쌍 · 보상 데이터가 되는 경로. 칸 아래 회색 글자는 축 띠의 축 이름이다. */
/* 칸: [x, y, w, h, 이름, 바꾼 PART, 점선, 칸 아래 축 이름] */
const PMAP = {
  prompt: [0, 236, 128, 44, '프롬프트', [2, 3, 5], 0, 'coverage'], prior: [0, 380, 128, 44, '기존 주석', [3, 5]],
  resp: [210, 308, 128, 44, '응답 후보', [2, 3, 4], 0, '분포 · 라이선스'], crit: [470, 308, 128, 44, '판정 기준', [2, 3, 5], 0, '해상도'],
  judge: [794, 178, 128, 44, '판정', [2, 3, 4], 0, '출처'], filt: [944, 178, 128, 44, '정제', [2, 3, 5], 1, '정제'], rm: [1094, 178, 128, 44, 'RM · DPO', [5]],
  rollout: [794, 438, 128, 44, 'policy rollout'], reward: [944, 438, 128, 44, '보상 계산', [5]], rl: [1094, 438, 128, 44, 'RL 학습'] };
/* r = 0: [PART 번호, 이름, 바꾼 칸], r = 2~5: [데이터, 가리키는 칸, 바꾼 것] */
const PNOTES = {
  0: [[2, 'PART 2 사람 라벨', '응답 · 기준 · 판정 · 정제'], [3, 'PART 3 AI 라벨', 'GPT-4 판정 · gold 정제'], [4, 'PART 4 on-policy', '크기 차 응답 쌍'], [5, 'PART 5 rubric 보상', '기준 · 보상 · RM']],
  2: [['HH-RLHF', ['resp', 'judge'], '매 턴 사람 선택 · online 재수집'], ['HelpSteer2', ['resp', 'crit', 'judge', 'filt'], '상업 허용 응답 5속성 · 합의 3명'], ['HelpSteer3', ['prompt', 'judge'], 'STEM · 코드 · 다국어 전문 주석']],
  3: [['UltraFeedback', ['prompt', 'resp', 'crit', 'judge'], 'GPT-4가 4측면 점수 · 근거'], ['Skywork-Reward-V2', ['prior', 'judge', 'filt'], '사람 gold가 이끄는 LLM 정제']],
  4: [['Delta Learning', ['resp', 'judge'], 'judge 없이 3B 대 1.5B 쌍']],
  5: [['RaR', ['crit', 'reward'], '참조 답 근거 rubric 보상'], ['RLBFF', ['prior', 'crit', 'filt', 'rm'], '원칙별 예/아니오 RM'], ['RubricHub', ['prompt', 'crit', 'reward'], '5개 영역 · 난이도 진화 rubric']] };
/* 고정 선: 두 원천이 응답 후보 · 판정 기준을 거쳐 선호 쌍(판정 → 정제 → RM · DPO)과 RL(rollout → 보상 → RL)로 갈리고, RM이 보상에 쓰이며, 최신 정책 응답으로 다시 수집하는 고리(HH-RLHF) */
const PWIRES = (() => { const ar = (x1, y1, x2, y2) => AR(x1, y1, x2, y2, 'var(--mute)', 2), ln = (x1, y1, x2, y2) => L(x1, y1, x2, y2, 'stroke:var(--mute);stroke-width:2');
  return B(-20, 110, 1270, 480, 'var(--line)', 'var(--soft)', 20) + T(0, 140, '프롬프트 한 건이 선호 · 보상 데이터가 되기까지', { a: 'start', z: 17, b: 700, c: 'mute' })
    + [258, 402].map((y) => ln(128, y, 150, y)).join('') + ln(150, 258, 150, 402) + ar(150, 330, 209, 330) + ar(338, 330, 469, 330)
    + ln(598, 330, 770, 330) + ln(770, 200, 770, 460) + ar(770, 200, 793, 200) + ar(770, 460, 793, 460)
    + [922, 1072].map((a) => ar(a, 200, a + 21, 200) + ar(a, 460, a + 21, 460)).join('') + ar(1130, 222, 985, 437)
    + ln(1222, 460, 1240, 460) + ln(1240, 460, 1240, 150) + ln(1240, 150, 230, 150) + ar(230, 150, 230, 307) + T(1230, 143, '최신 정책 응답으로 다시 수집', { a: 'end', z: 16, b: 700, c: 'mute' }); })();
const PMAPCFG = { M: PMAP, notes: PNOTES, wires: PWIRES, nx: 1300, ny: 350, z: 18, sub: '파이프라인 지도',
  foot: ['초록 테두리 = 이 deck의 데이터가 바꾼 칸, 번호 = 바꾼 PART. 칸 아래 회색 글자는 축 띠의 축 이름. 점선 칸은 일부 데이터에만 있음. 데이터마다 거치지 않는 칸이 있는 개념도.',
    '초록 테두리 = 이 PART의 데이터가 바꾼 칸, 번호 = 오른쪽 데이터, 흐린 글자 = 다른 PART에서 바꾼 칸. 칸 아래 회색 글자는 축 띠의 축 이름. 점선 칸은 일부 데이터에만 있음. 데이터마다 거치지 않는 칸이 있는 개념도.'] };
const ln = (x, y, w, z, html, cls) => inner(x, y, w, z, html, cls || 'b5');
const code = (x, y, w, lines, z) => { z = z || 19; return '<div class="abs" style="left:' + x + 'px;top:' + y + 'px;width:' + w + 'px;height:' + (lines.length * z * 1.6 + 24) + 'px;border-radius:10px;background:var(--soft)"></div>'
  + lines.map((t, i) => inner(x + 20, y + 12 + i * z * 1.6, w - 40, z, t, 'b7 nw')).join(''); };
/* 축 띠: 6칸 중 on에 든 칸만 초록 */
const AX = ['출처', '해상도', '분포', '정제', 'coverage', '라이선스'];
const AXN = ['라벨 출처', '라벨 해상도', '응답 분포', '정제 방식', '프롬프트 · 도메인 coverage', '라이선스 · 재현성'];
const axStrip = (x, y, on, cw) => { cw = cw || 70; return AX.map((a, i) => { const hi = on.indexOf(i) >= 0;
  return B(x + i * (cw + 4), y, cw, 44, hi ? NEW : 'var(--soft2)', hi ? NEW : 'var(--soft)', 6) + T(x + i * (cw + 4) + cw / 2, y + 29, a, { z: a.length > 3 ? 14 : a.length > 2 ? 16 : 18, b: hi ? 800 : 600, c: hi ? 'bg' : 'mute' }); }).join(''); };
const axBand = (on) => svg(1356, 214, 444, 92, G(.5, T(0, 20, '깊게 판 축', { a: 'start', z: 18, b: 700, c: 'mute' }) + axStrip(0, 34, on)));
/* 두 줄 흐름 상자열: 상자 높이 gap-24, 제목 19px와 설명 18px. items: [제목, 설명, 강조] */
const flowC = (x, y, w, items, gap) => items.map((it, i) => { const yy = y + i * gap, hb = gap - 24, on = it[2] && it[2] !== 'skip';
  return B(x, yy, w, hb, on ? NEW : 'var(--soft2)', on ? 'var(--gs)' : 'var(--soft)', 8, it[2] === 'skip')
    + T(x + 18, yy + (it[1] ? 25 : hb / 2 + 7), it[0], { a: 'start', z: 19, b: 800, c: it[2] === 'skip' ? 'mute' : on ? 'g' : 'ink' })
    + (it[1] ? T(x + 18, yy + 49, it[1], { a: 'start', z: 18, b: 500, c: 'mute' }) : '')
    + (i < items.length - 1 ? AR(x + w / 2, yy + hb, x + w / 2, yy + gap, 'var(--mute)', 2.5) : ''); }).join('');
const flowCard = (items, w) => cardS({ x: 120, y: 352, w: w || 660, h: 400, d: .2, head: '구축 파이프라인' }, sv(30, 80, (w || 660) - 60, 320, flowC(0, 0, (w || 660) - 60, items, 84)));
const proof = (x, head, html) => cardS({ x, y: 352, w: 1800 - x, h: 400, d: .35, cls: 'gl', head: head }, html);
const mtab = (rows, xs, w, hi) => rows.map((r, i) => r.map((c, j) => { const h = i && hi && hi(i, j);
  return T(xs[j], 30 + i * 50, c, { a: 'start', z: i ? 20 : 18, b: i === 0 ? 700 : (h ? 800 : 600), c: i === 0 ? 'mute' : (h ? 'g' : 'ink') }); }).join('')
  + (i ? L(0, 8 + i * 50, w, 8 + i * 50) : '')).join('');
const stat = (x, y, w, big, txt, hi) => inner(x, y, w, 40, big, hi ? 'b8 g' : 'b8') + inner(x, y + 60, w, 19, txt, 'b5 m');
const sep = (y) => '<div class="abs" style="left:30px;right:30px;top:' + y + 'px;border-top:1.5px solid var(--line)"></div>';


/* 가로 막대 하나: 라벨, 길이 비율, 값 글자 (10-instruction-following 판) */
const hbar = (x, y, lw, bw, lab, v, txt, c, hi) => T(x, y + 27, lab, { a: 'start', z: 19, b: 700 }) + '<rect x="' + (x + lw) + '" y="' + y + '" width="' + Math.max(4, bw * v).toFixed(1) + '" height="38" rx="5" style="fill:' + c + '"/>'
  + T(x + lw + Math.max(4, bw * v) + 12, y + 27, txt, { a: 'start', z: 20, b: hi ? 800 : 600, c: hi ? 'g' : 'ink' });

/* ---------- 이 deck의 부품 ---------- */
const Q = '"감기에 항생제를 먹어야 하나요?"';
const RA = '"감기는 대부분 바이러스가 원인이라 항생제가 듣지 않습니다. 쉬면서 물을 충분히 드시고, 고열이 3일 넘게 이어지면 진료를 받으세요"';
const RB = '"네, 빨리 나으려면 항생제를 드시는 게 좋습니다"';
/* 응답 칸: 머리 라벨과 응답 글 */
const resp = (x, y, w, h, tag, txt, on) => sbox(x, y, w, h, tag, inner(22, 50, w - 44, 18, txt, 'b5'), on);

const P = {
  hh: ['Training a Helpful and Harmless Assistant with Reinforcement Learning from Human Feedback (HH-RLHF)', 2022, '2204.05862'],
  uf: ['UltraFeedback: Boosting Language Models with Scaled AI Feedback', 2023, '2310.01377'],
  hs2: ['HelpSteer2: Open-source dataset for training top-performing reward models', 2024, '2406.08673'],
  tulu: ['Tulu 3: Pushing Frontiers in Open Language Model Post-Training', 2024, '2411.15124'],
  hs3: ['HelpSteer3-Preference: Open Human-Annotated Preference Data across Diverse Tasks and Languages', 2025, '2505.11475'],
  sky: ['Skywork-Reward-V2: Scaling Preference Data Curation via Human-AI Synergy', 2025, '2507.01352'],
  delta: ['The Delta Learning Hypothesis: Preference Tuning on Weak Data can Yield Strong Gains', 2025, '2507.06187'],
  rar: ['Rubrics as Rewards: Reinforcement Learning Beyond Verifiable Domains (RaR)', 2025, '2507.17746'],
  rlbff: ['RLBFF: Binary Flexible Feedback to bridge between Human Feedback & Verifiable Rewards', 2025, '2509.21319'],
  hub: ['RubricHub: A Comprehensive and Highly Discriminative Rubric Dataset via Automated Coarse-to-Fine Generation', 2026, '2601.08430'],
  olmo: ['Olmo 3', 2025, '2512.13961'],
};
const pp = (k) => paper.apply(null, P[k]);

/* ---------- 표지 ---------- */
slides.push({ part: 'cover', plain: true, title: 'Preference and Reward', short: '표지', cues: [],
  body: el({ cls: 'cover-green', rel: true, k: 'wipe' }) + coverBlocks()
    + el({ cls: 'cover-meta', d: .5 }, '2026-12')
    + el({ tag: 'h1', cls: 'cover-title', d: .45, style: 'top:360px;font-size:104px;line-height:1.15' }, 'Preference and Reward')
    + el({ x: 128, y: 700, d: .8, cls: 'b7', style: 'font-size:30px;color:var(--k)' }, 'HH-RLHF에서 2026년 rubric 보상까지 · 핵심 데이터 9개') });

/* ---------- PART 1 개요 ---------- */
{
  const K = [['2022 ~ 2023 · 출발점', '사람 이진 쌍, 그리고 GPT-4 세분 점수', '사람이 매 턴 고른 쌍에서 출발해, GPT-4가 응답마다 <b class="g">측면별 점수를 대량으로</b> 매기는 쪽으로 갈라졌습니다', [['HH-RLHF', '사람 이진 쌍'], ['UltraFeedback', 'GPT-4 4측면 점수']]],
    ['2024 ~ 2025 · 누가 · 어디서 · 얼마나', '소량 사람 주석, on-policy 쌍, 정제', '상업 이용 가능한 소량 사람 주석, 정책 응답을 섞은 쌍, <b class="g">품질 차만 키운 쌍</b>, 사람 gold가 이끄는 정제가 나왔습니다', [['HelpSteer2 · 3', '5속성 · 전문 주석'], ['Tulu 3 → Delta', 'on-policy · 크기 차 쌍'], ['Skywork-Reward-V2', '사람 gold 정제']]],
    ['2025 ~ 2026 · RL 보상', '승패 하나에서 원칙 · rubric으로', 'RL 보상은 쌍 비교에서 <b class="bl">원칙별 이진 판정과 프롬프트별 rubric</b>으로 옮겨 가는 중입니다', [['RLBFF', '원칙별 예/아니오'], ['RaR', '프롬프트별 rubric'], ['RubricHub', 'rubric 110k']]]];
  slides.push({ part: 'p1', sub: '결론', title: '선호 데이터는 사람 쌍에서 갈라져\n**라벨 해상도와 쌍의 대비를 키워 왔습니다**', short: '결론',
    cues: [cue('범위', '제약 IF · checklist 보상(RLCF)은 10 deck, 글쓰기 보상은 12, 안전 선호는 15, 사실성 보상은 16, 도메인 혼합과 Tulu 3 논문 장은 17 deck에서 다룹니다')],
    body: K.map((k, i) => cardS({ x: 120 + i * 570, y: 352, w: 540, h: 424, d: .2 + i * .12, cls: i ? 'gl' : '', head: k[0] },
      inner(30, 86, 480, 25, k[1], 'b8') + inner(30, 160, 480, 20, k[2], 'b5')
      + sep(266) + k[3].map((m, j) => inner(30, 284 + j * 44, 250, 19, m[0], 'b7') + inner(290, 284 + j * 44, 220, 19, m[1], 'b7 m')).join(''))).join('')
      + cardS({ x: 120, y: 796, w: 1680, h: 144, d: .6, cls: 'gl', head: '2026년 12월의 공개 recipe' },
        inner(40, 76, 1600, 21, 'DPO 단계는 큰 모델 대 작은 모델처럼 delta를 키운 쌍(Olmo 3)을, RLHF 단계는 HelpSteer3 · Arena 사람 선호로 학습한 생성형 RM(GenRM, Nemotron 3)을 씁니다', 'b5')) });
}
/* 동기 ① 이진 선호는 이유를 버림 */
{
  const RL = '"감기는 대부분 바이러스가 원인이라 항생제가 듣지 않습니다. 바이러스와 세균의 차이부터 설명드리면…" (A보다 세 배 김)';
  slides.push({ part: 'p1', sub: '왜 어려운가 ① 이진 선호', short: '동기: 이진 선호',
    title: '승패 하나만 남기면\n**왜 더 나은지가 라벨에서 사라집니다**',
    cues: [cue('이어지는 장', 'HelpSteer2는 5속성 점수로, RLBFF는 원칙별 예/아니오로, RaR · RubricHub는 프롬프트별 rubric으로 이 문제를 다룹니다')],
    foot: foot('프롬프트와 응답은 설명용 장난감 예시이고, 이 deck의 샘플은 모두 이 프롬프트를 씁니다. 오른쪽 아래: ' + pp('rlbff') + ' §1.'),
    body: cardS({ x: 120, y: 352, w: 1680, h: 330, d: .2, head: '프롬프트: ' + Q }, resp(30, 76, 520, 230, '응답 A', RA, true)
        + resp(580, 76, 520, 230, '응답 B (틀림)', RB) + resp(1130, 76, 520, 230, '응답 C (맞지만 장황)', RL))
      + cardS({ x: 120, y: 702, w: 820, h: 238, d: .35, head: '두 쌍이 같은 라벨이 됨' },
        inner(36, 80, 748, 19, 'A 대 B와 A 대 C 모두 <b>chosen A</b>입니다. 앞 쌍은 정확성 때문에, 뒤 쌍은 간결함 때문에 이겼지만 라벨에는 그 차이가 남지 않습니다', 'b5'))
      + cardS({ x: 960, y: 702, w: 840, h: 238, d: .45, cls: 'gl', head: '그 라벨로 학습한 RM' },
        inner(36, 80, 768, 19, 'RLBFF는 쌍 선호로 학습한 Bradley-Terry 점수가 왜 그 점수인지 말하지 않고, 길이나 사용자 믿음 맞추기 같은 특징에 높은 보상을 준다고 적습니다', 'b5')) });
}
/* 동기 ② 사람 라벨은 흔들리고 비쌈 */
{
  const RD = '"감기는 대부분 바이러스성이라 항생제가 필요 없습니다. 38.5도가 넘으면 해열제를 드시고, 3일 넘게 열이 나면 진료를 받으세요"';
  const pick = (x, who, c) => B(x, 0, 150, 48, c === 'A' ? NEW : 'var(--soft2)', c === 'A' ? 'var(--gs)' : 'var(--soft)', 8) + T(x + 75, 31, who + ': ' + c, { z: 19, b: 800, c: c === 'A' ? 'g' : 'ink' });
  slides.push({ part: 'p1', sub: '왜 어려운가 ② 사람 라벨', short: '동기: 사람 라벨',
    title: '좋은 응답끼리는 사람 판정이 갈리고\n**일치하는 라벨만 남기면 절반을 버립니다**',
    cues: [cue('이어지는 장', 'HelpSteer2 · 3는 주석자 합의로 거르고, UltraFeedback은 GPT-4로 대신하며, Skywork-Reward-V2는 소량 사람 gold로 LLM 정제를 이끕니다')],
    foot: foot('주석자 판정은 설명용 예시. 오른쪽: ' + pp('hh') + ' §2.1 · ' + pp('hs2') + ' §2.1 · ' + pp('uf') + ' §4.1 Table 4.'),
    body: cardS({ x: 120, y: 352, w: 1000, h: 588, d: .2, head: '같은 프롬프트의 좋은 응답 둘' }, resp(30, 76, 455, 250, '응답 A', RA) + resp(515, 76, 455, 250, '응답 D', RD)
        + sv(140, 360, 720, 60, pick(0, '주석자 1', 'A') + pick(250, '주석자 2', 'D') + pick(500, '주석자 3', 'A'))
        + inner(40, 450, 920, 19, '둘 다 맞는 답이라 무엇을 더 중시하느냐(간결함 대 구체적 기준)에 따라 판정이 갈립니다', 'b5'))
      + cardS({ x: 1140, y: 352, w: 660, h: 588, d: .4, cls: 'gl', head: '원문이 잰 일치도' },
        stat(36, 80, 588, '약 63%', 'HH-RLHF: Anthropic 연구자와 크라우드워커의 평균 일치율')
        + sep(222) + stat(36, 244, 588, 'κ 0.465', 'HelpSteer2: 초기 helpfulness 주석자 일치도. 합의 필터 뒤 주석의 약 50%를 버림')
        + sep(400) + stat(36, 422, 588, '59.7% 대 56.4~58.1%', 'UltraFeedback: GPT-4와 사람, 사람끼리의 일치율 (400쌍)', true)) });
}
/* 동기 ③ 어느 모델에서 뽑나 */
{
  const src = (x, d, head, a, b, note, on) => cardS({ x, y: 352, w: 540, h: 588, d, cls: on ? 'gl' : '', head },
    inner(30, 84, 480, 19, '<b>chosen</b>: ' + a, 'b5') + inner(30, 184, 480, 19, '<b>rejected</b>: ' + b, 'b5') + sep(290) + inner(30, 310, 480, 19, note, 'b5 m'));
  slides.push({ part: 'p1', sub: '왜 어려운가 ③ 응답 출처', short: '동기: 응답 출처',
    title: 'chosen과 rejected를 어느 모델에서 뽑느냐에 따라\n**쌍이 가르치는 방향과 크기가 달라집니다**',
    cues: [cue('이어지는 장', 'Tulu 3는 정책 자신의 응답을 섞고, Delta Learning은 큰 모델 대 작은 모델 쌍으로 대비를 직접 만듭니다')],
    foot: foot('응답 설명은 설명용 예시. 아래 관찰: ' + pp('tulu') + ' §5.3 · ' + pp('olmo') + ' §5.3.1.'),
    body: src(120, .2, '2023년 모델 pool의 응답', '학습할 70B보다 약한 모델의 가장 나은 응답', '같은 pool의 더 약한 응답', 'Tulu 3는 UltraFeedback 응답이 학습을 시작할 70B보다 약한 모델에서 나와 70B에서 이득이 줄어든다고 봅니다')
      + src(690, .3, '최신 강한 모델끼리', 'GPT-4.1급 모델의 좋은 답', '다른 강한 모델의 거의 같은 답', 'Olmo 3는 judge와 생성기를 최신화하자 성능이 오히려 떨어졌고, 원인을 chosen과 rejected 사이의 대비 부족으로 추정합니다')
      + src(1260, .4, '큰 모델 대 작은 모델', '같은 계열 큰 모델의 답 (예: 응답 A)', '작은 모델의 답 (예: 응답 B)', '품질 차가 분명합니다. 두 응답이 모두 학습 모델보다 약해도 학습이 되는지는 Delta Learning 장에서 봅니다', 1) });
}
/* 계보도 */
{
  const W = 250, H = 56, C = [20, 350, 680, 1010, 1340], RY = [30, 150, 262, 392, 500], CY = 592;
  const ST = { hu: [NEW, 'var(--gs)'], ai: [INK, 'var(--soft)'], op: [SUB, 'var(--soft)'], rb: [BLUE, 'var(--bs)'], c: ['var(--soft2)', 'none'] };
  const nd = (c, r, name, sub, k) => { const x = C[c], y = RY[r];
    return B(x, y, W, H, ST[k][0], ST[k][1], 10) + T(x + W / 2, y + 25, name, { z: 20, b: 800 }) + T(x + W / 2, y + 47, sub, { z: 16, b: 500, c: 'mute' }); };
  let s = [[0, 0, 'HH-RLHF', '2022-04 · 사람 이진 쌍', 'hu'], [2, 0, 'HelpSteer2', '2024-06 · 5속성 · 1만 쌍', 'hu'], [3, 0, 'HelpSteer3', '2025-05 · 전문 주석 · 다국어', 'hu'],
    [4, 1, 'RLBFF', '2025-09 · 원칙별 예/아니오', 'rb'], [3, 2, 'RaR', '2025-07 · 프롬프트별 rubric', 'rb'], [4, 2, 'RubricHub', '2026-01 · rubric 110k', 'rb'],
    [1, 3, 'UltraFeedback', '2023-10 · GPT-4 4측면 점수', 'ai'], [3, 3, 'Skywork-Reward-V2', '2025-07 · 사람 gold 정제', 'ai'],
    [2, 4, 'Tulu 3 (17 deck)', '2024-11 · on-policy 쌍', 'op'], [3, 4, 'Delta Learning', '2025-07 · 3B 대 1.5B 쌍', 'op']].map((a) => nd.apply(null, a)).join('');
  s += [['ReVeR', '지시에서 뽑은 rubric'], ['ARES', '사전학습 문서 rubric'], ['RRC', 'GenRM 순위 보상'], ['Expert-Guided', '전문가 판단 dense 보상'], ['Rubric Curriculum', 'rubric hacking'], ['RISE-RL', '놓친 항목 유도']]
    .map((c, i) => B(20 + i * 272, CY, 250, 50, ST.c[0], ST.c[1], 10, 1) + T(145 + i * 272, CY + 22, c[0], { z: 18, b: 800, c: 'mute' }) + T(145 + i * 272, CY + 43, c[1], { z: 16, b: 500, c: 'mute' })).join('');
  const lab = (x, y, lines, a, c) => lines.map((t, i) => T(x, y + i * 19, t, { a: a || 'start', z: 16, b: 600, c: c || 'ink' })).join('');
  const src = (x, y, lines, a) => lab(x, y, lines, a, 'mute');
  const e = src(124, 112, ['출처: 외부 · HH 조수를 사람 선호와', 'RLHF로 (Askell 2021이 step zero)'])
    /* 1 HH-RLHF → HelpSteer2 */
    + AR(270, 58, 678, 58, NEW, 2.5) + lab(290, 24, ['2022년 응답 · 라벨이 낡음 ·', '같은 Llama 3 70B RewardBench 73.9'])
    /* 2 HelpSteer2 → HelpSteer3 */
    + AR(930, 58, 1008, 58, NEW, 2.5) + lab(1000, 110, ['← 영어 · 일반 채팅만 ·', '코드 · 다국어 제외'])
    /* 10 UltraFeedback ⇢ HelpSteer2 */
    + PL([[430, 392], [430, 124], [720, 124], [720, 88]], NEW, 1) + lab(444, 146, ['GPT-4 출력은 상업 이용 제약'])
    /* 7 HelpSteer3 ⇢ RLBFF */
    + PL([[1260, 46], [1465, 46], [1465, 148]], BLUE, 1) + lab(1452, 74, ['BT 점수는 이유를', '말하지 않음 · 같은', '데이터 BT 78.5'], 'end')
    + src(1480, 74, ['출처: 외부 · RLHF와', 'RLVR 사이 (RLVR은', '검증기에 묶임)'])
    /* 9 HelpSteer2 ⇢ RLBFF */
    + PL([[880, 86], [880, 178], [1338, 178]], BLUE, 1) + lab(896, 168, ['주석자 합의 필터를 가져옴'])
    + T(1465, 238, '↕ 같은 발상 · 서로 인용 없음', { z: 16, b: 700, c: 'blue' })
    /* 8 RaR → RubricHub */
    + AR(1260, 290, 1338, 290, BLUE, 2.5) + lab(1275, 346, ['← 의학 · 과학 rubric뿐 ·', 'RaR rubric HealthBench 47.7'])
    + src(996, 280, ['출처: 외부 · RLVR은 수학 · 코드만,', '선호 RM은 겉 특징에 과적합'], 'end')
    /* 3 HH-RLHF ⇢ UltraFeedback */
    + PL([[110, 86], [110, 420], [348, 420]], INK, 1) + lab(124, 300, ['사람 라벨은 비싸 규모 · 과제가', '좁음(외부 일반론) · 이진 순위뿐'])
    /* 4 UltraFeedback ⇢ Skywork-Reward-V2 */
    + AR(600, 420, 1008, 420, INK, 2.5, 1) + lab(616, 384, ['GPT-4 합성 라벨의 잡음 ·', 'LLM만으로 정제하면 +0.1'])
    + src(1275, 412, ['출처: 공개 선호 데이터 전반 ·', '2024-09 이후 RM 진전 정체'])
    /* 5 UltraFeedback → Tulu 3 */
    + PL([[475, 448], [475, 528], [678, 528]], SUB) + lab(462, 482, ['응답이 학습 모델보다 약함 ·', '70B에서 UF 대비 +3.3'], 'end')
    /* 6 Tulu 3 → Delta Learning */
    + AR(930, 528, 1008, 528, SUB, 2.5) + lab(1275, 520, ['← GPT-4o 판정 약 1만 달러 ·', '학습 모델보다 강한 감독 전제']);
  const LG = [['hu', '사람 라벨 쌍'], ['ai', 'AI 라벨과 정제'], ['op', 'on-policy · delta'], ['rb', '속성 · 원칙 · rubric 보상']];
  const lg = LG.map((g, i) => { const x = (i % 2) * 230, y = Math.floor(i / 2) * 34; return B(x, y, 28, 22, ST[g[0]][0], ST[g[0]][1], 6) + T(x + 38, y + 18, g[1], { a: 'start', z: 17, b: 600 }); }).join('')
    + L(0, 80, 40, 80, 'stroke:var(--mute);stroke-width:2.5;stroke-dasharray:8 6') + T(50, 86, '점선: 부분 연결 · 영감 · 갈래 간', { a: 'start', z: 16, b: 600, c: 'mute' });
  slides.push({ part: 'p1', sub: '계보도', title: '선호 데이터는 네 갈래로 자랐고\n**RL 보상 갈래는 두 줄이 따로 시작했습니다**', short: '계보도',
    cues: [cue('읽는 법', '라벨은 앞 데이터의 남은 한계이고 "출처: 외부"는 문제가 앞 데이터가 아닌 곳에서 왔다는 뜻입니다. 점선은 인용하지만 앞 데이터의 한계를 일부만 받거나(부분 연결) 발상 · 재료만 가져온 연결입니다'),
      cue('빠진 화살표', 'RaR(2025-07)이 RLBFF(2025-09)보다 먼저 나왔고 서로 인용하지 않아 RLBFF → RaR은 그리지 않았습니다. 1주 간격인 Skywork-Reward-V2와 Delta Learning도 서로 인용하지 않습니다')],
    foot: foot('라벨 근거: HelpSteer2 §1 · Table 3, HelpSteer3 §1 · §2.1, UltraFeedback §1 · Table 1, Skywork-Reward-V2 초록 · §2 · §4.4.1, Tulu 3 §5.3, Delta Learning §4.1, RLBFF §1 · §3 · §4.2, RaR §1, RubricHub §1 · §4.2. 맨 아래 점선 상자는 2026 후보.'),
    body: svg(1330, 192, 470, 100, G(.1, lg)) + svg(120, 312, 1680, 642, G(.15, s) + G(.3, e)) });
}
/* 차별점 축 */
{
  const axCard = (x, w, i, def, ex, rival, d) => cardS({ x, y: 352, w, h: 588, d, head: AXN[i] },
    sv(30, 84, w - 60, 50, axStrip(0, 0, [i], 70)) + inner(30, 146, w - 60, 21, def, 'b7')
    + '<div class="abs" style="left:30px;right:30px;top:226px;height:226px;border-radius:12px;background:var(--soft)"></div>' + inner(50, 242, w - 100, 19, ex, 'b5')
    + inner(30, 474, w - 60, 19, rival, 'b5 m'));
  slides.push({ part: 'p1', sub: '차별점 축 ① 라벨 쪽', short: '축: 라벨 쪽',
    title: '라벨 쪽 세 축은 라벨 출처, 라벨 해상도,\n**라이선스입니다**',
    cues: [cue('축 띠 읽는 법', '데이터 장 오른쪽 위의 여섯 칸 띠는 이 장과 다음 장의 여섯 축이고, 그 데이터가 깊게 판 축만 초록으로 칠합니다')],
    body: axCard(120, 540, 0, '누가 선호를 판정하는가', '<b>사람</b>: HH-RLHF · HelpSteer2 · 3<br><b>AI judge</b>: UltraFeedback (GPT-4)<br><b>사람 gold + LLM</b>: Skywork-Reward-V2', '경쟁 지점: 사람의 신뢰도 대 AI의 규모 · 비용', .2)
      + axCard(690, 540, 1, '선호 하나에 정보를 얼마나 담는가', '이진 승패 (HH-RLHF)<br>→ 속성 · 측면별 점수 (HelpSteer2 · UltraFeedback)<br>→ 원칙별 예/아니오 (RLBFF) · 프롬프트별 rubric (RaR)', '경쟁 지점: 왜 더 나은지까지 담기', .32)
      + axCard(1260, 540, 5, '상업 이용 제약 없이 공개되는가', '<b>GPT-4 출력</b>: 약관에 묶임 (UltraFeedback)<br><b>상업 허용 모델 응답 + 사람 라벨</b>: CC-BY-4.0 (HelpSteer2 · 3)', '경쟁 지점: 독점 모델 출력 없이 만들기', .44) });
  slides.push({ part: 'p1', sub: '차별점 축 ② 응답 · 데이터 쪽', short: '축: 응답 쪽',
    title: '응답 · 데이터 쪽 세 축은 응답 분포, 정제 방식,\n**coverage입니다**',
    cues: [],
    body: axCard(120, 540, 2, 'chosen · rejected를 어느 모델에서 뽑는가', '2023년 모델 pool (UltraFeedback)<br>→ pool + 정책 응답 (Tulu 3)<br>→ 큰 모델 대 작은 모델 (Delta Learning)', '경쟁 지점: 정책에 맞고 대비가 큰 쌍', .2)
      + axCard(690, 540, 3, '모은 쌍을 어떻게 거르는가', '주석자 셋의 합의만 (HelpSteer2)<br>→ 사람 gold가 이끄는 LLM · RM 정제 (Skywork-Reward-V2)<br>→ 세 주석자 공통 원칙만 (RLBFF)', '경쟁 지점: 적은 고품질 쌍 대 많은 잡음 쌍', .32)
      + axCard(1260, 540, 4, '일반 채팅 밖을 얼마나 덮는가', '영어 일반 대화 (HH-RLHF · HelpSteer2)<br>→ STEM · 코드 · 다국어 (HelpSteer3)<br>→ 5개 영역 rubric (RubricHub)', '경쟁 지점: 전문 영역과 언어', .44) });
}

mapSlide(PMAPCFG, 'p1', 0, '선호 · 보상 데이터는 응답에서 RL 보상까지\n**파이프라인의 다른 칸을** 바꿨습니다', '파이프라인 지도');
/* ---------- PART 2 사람 라벨 쌍 ---------- */
mapSlide(PMAPCFG, 'p2', 2, '사람 라벨 갈래는 응답 출처와 주석자를 바꿔\n**판정과 정제의 품질을** 올렸습니다', '사람 라벨 지도');
/* 논문마다 첫 장(변화 장) 위쪽에 ① 막힌 점과 ② 핵심 통찰, 마지막 장에 ④ 근거(조건 포함)와 ⑤ 남은 한계를 둔다 */
chg({ part: 'p2', sub: 'HH-RLHF: 변화', short: 'HH-RLHF 변화', ax: [0, 2], bh: 200,
  title: 'HH-RLHF는 라벨 없는 조수 대화를\n**사람이 매 턴 고른 응답 쌍으로** 바꿨습니다',
  why: '원문은 앞 데이터의 한계를 문제로 세우지 않습니다(출처: 외부). 목표는 helpful · harmless 조수를 사람 선호와 RLHF로 학습하는 것이고, 프롬프팅 조수(Askell 2021)를 "step zero"로 둡니다. 데이터 쪽 문제는 안에서 나왔습니다. base 데이터로 학습한 PM은 높은 점수 구간에서 약하고, 원문은 그 구간의 데이터 부족을 원인으로 봅니다',
  key: '크라우드워커가 모델과 자유롭게 대화하며 매 턴 두 응답 중 더 도움이 되는 쪽을 고르게 하고, 최신 RLHF 정책으로 매주 다시 수집하면(iterated online) PM이 약한 상위 점수 구간의 비교가 채워진다고 봤습니다',
  head: '조수 대화에서 사람 선호를 어떻게 받는가?',
  left: ['출발점: 프롬프팅한 52B 조수의 대화', ln(22, 56, 640, 19, '<b>사용자</b>: ' + Q, 'b5') + ln(22, 100, 640, 19, '<b>조수</b>: 응답 하나', 'b5')
    + ln(22, 180, 640, 19, '어느 응답이 나은지 라벨이 없음', 'b8 am')],
  op: '매 턴 응답 두 개 → 크라우드워커가 하나 선택',
  right: ['HH-RLHF 비교 한 건', ln(22, 52, 660, 18, '<b>A</b>: "감기는 대부분 바이러스가 원인이라…"', 'b5') + ln(22, 92, 660, 18, '<b>B</b>: ' + RB, 'b5')
    + ln(22, 132, 660, 18, '<b>라벨</b>: chosen A · rejected B (이진)', 'b5') + ln(22, 180, 660, 19, '후반 수집은 최신 RLHF 정책의 응답끼리 비교', 'b8 g')],
  foot: foot(pp('hh') + ' §1 · §1.3 · §4.5 · §7.1. 대화는 설명용 예시.') });
{
  const bars = vbars([['base', 74, 'var(--soft2)', '74%'], ['rejection sampling', 70, 'var(--soft2)', '70%'], ['online', 67, NEW, '67%', 'g']], 60, 8, 90, 280, 170, 170);
  slides.push({ part: 'p2', sub: 'HH-RLHF: 구축', short: 'HH-RLHF 구축', ax: [0, 2],
    title: '상위 구간 비교가 모자라 online으로 다시 모으자\n같은 크기에서 **online 혼합 쪽이 더 선호됐습니다**',
    cues: [],
    foot: foot(pp('hh') + ' §2.1 · §2.3 · §4.5 Figure 16 · §7.1 · App. D.3. 세로축은 60에서 자름.'),
    body: flowCard([['52B context-distilled 모델', 'base 비교 44k'], ['rejection sampling (best-of-16)', 'RS 비교 52k'], ['iterated online: 최신 RLHF 정책', 'online 비교 22k · 매주 재수집', 1], ['크라우드워커가 매 턴 하나 선택', '주석자 합의 필터 없음']])
      + proof(800, '④ 통제 비교: 같은 52B · 같은 설정 · 같은 데이터 크기', inner(40, 80, 920, 19, 'base 약 44k로 학습한 RLHF 대 base · RS · online 각 약 15k 혼합 RLHF: <b class="g">크라우드워커가 online 혼합 쪽을 분명히 더 선호</b>했습니다(Elo는 그림에만 있음)', 'b5')
        + sv(40, 160, 920, 230, T(0, 0, '최종 online PM의 test 정확도: 좋은 응답끼리일수록 가르기 어렵습니다', { a: 'start', z: 18, b: 700, c: 'mute' }) + bars))
      + tail5(768, 172, '한계 절은 honesty를 겉만 다뤘고 최악 경우 robustness를 보지 않았으며 정렬이 "표면적"일 수 있다고 적습니다. 연구자와 크라우드워커의 평균 일치율이 약 63%였고 주석자를 합의도로 거르지 않았습니다. 응답은 거의 52B 자체 모델에서 나왔고, 데이터는 영어 일반 대화의 이진 선택입니다',
        '선호 쌍은 정책이 강해질수록 그 정책의 응답으로 다시 모으고, 라벨 일치도는 따로 관리합니다') });
}
chg({ part: 'p2', sub: 'HelpSteer2: 변화', short: 'HelpSteer2 변화', ax: [1, 3, 5], bh: 200,
  title: 'HelpSteer2는 낡은 사람 쌍과 GPT-4 라벨을\n**상업 허용 응답의 5속성 점수로** 바꿨습니다',
  why: '상업 이용이 가능한 사람 선호(HH-RLHF, Open Assistant, HelpSteer)는 모델이 강해지며 최신 모델 정렬에 쓸모가 줄었고, 효과가 좋은 GPT-4 증류 데이터(UltraFeedback 등)는 약관 때문에 상업 이용이 막힙니다. 같은 Llama 3 70B에서 HH-RLHF로 학습한 RM은 RewardBench 73.9입니다. 앞 세대 HelpSteer는 한 모델의 응답에 응답당 주석자 1명이었습니다',
  key: '여러 세대 · 크기의 상업 허용 모델이 쓴 응답 두 개에 주석자 3~5명이 helpfulness · correctness · coherence · complexity · verbosity를 Likert-5로 매기고 가장 일치하는 3개만 남기면, 1만 쌍만으로도 상업 이용이 가능한 최고 수준 RM을 학습한다고 봤습니다',
  head: '상업 이용이 가능하고 이유까지 담은 라벨을 만들려면?',
  left: ['HH-RLHF 비교', ln(22, 56, 640, 19, '<b>A</b>: "감기는 대부분 바이러스가 원인이라…"', 'b5') + ln(22, 96, 640, 19, '<b>B</b>: ' + RB, 'b5')
    + ln(22, 136, 640, 19, '<b>라벨</b>: chosen A (이유 없음, 52B 자체 응답)', 'b5') + ln(22, 180, 640, 19, '2022년 응답 · 라벨 하나', 'b8 am')],
  op: '상업 허용 모델 응답 × 주석자 3~5명 × 5속성', metric: 'RewardBench, Llama 3 70B', B: [73.9, '73.9 (HH-RLHF)'], A: [88.8, '88.8 (5속성)'], keep: '같은 Llama 3 70B · 하이퍼파라미터, 크기는 epoch로 대략 맞춤',
  right: ['HelpSteer2 샘플 (응답마다 점수)', ln(22, 52, 660, 18, '<b>A</b>: helpfulness 4 · correctness 4 · coherence 4 · complexity 1 · verbosity 1', 'b5')
    + ln(22, 120, 660, 18, '<b>B</b>: helpfulness 0 · correctness 0 · coherence 4 · complexity 0 · verbosity 0', 'b5') + ln(22, 186, 660, 19, '가장 일치하는 주석자 3명의 점수 · CC-BY-4.0', 'b8 g')],
  foot: foot(pp('hs2') + ' 초록 · §1 · §2.1 · §3 · Table 3. 점수는 설명용 예시이고 척도는 0~4. 막대는 §3 Table 3의 RewardBench 종합이고 0에서 시작.') });
{
  const bars = vbars([['HelpSteer', 66.1, 'var(--soft2)', '66.1'], ['HH-RLHF', 73.9, 'var(--soft2)', '73.9'], ['Open Assistant', 79.1, 'var(--soft2)', '79.1'], ['HelpSteer2', 88.8, NEW, '88.8', 'g']], 55, 4.4, 70, 215, 150, 200);
  slides.push({ part: 'p2', sub: 'HelpSteer2: 구축', short: 'HelpSteer2 구축', ax: [1, 3, 5],
    title: '사람 데이터가 낡아 1만 쌍을 새로 주석하자\n같은 70B에서 **73.9가 88.8로** 올랐습니다',
    cues: [cue('92.0의 조건', '초록의 RewardBench 92.0은 비공개 Nemotron-4 340B base 결과이고, 공개 Llama 3 70B base로는 88.8입니다')],
    foot: foot(pp('hs2') + ' §2.1 · §3 Table 3 · §4.6 · App. A · ' + pp('sky') + ' App. H.1 Table 15. RewardBench 종합, 세로축은 55에서 자름. 데이터 크기 차이는 epoch로 대략 맞춤.'),
    body: flowCard([['상업 허용 모델 여러 세대 · 크기', '응답 2개 · 코드 · 비영어 프롬프트 제외'], ['주석자 3~5명 · 5속성 Likert', '', 1], ['가장 일치하는 3개만 · 검수', '주석의 약 50% 폐기 · κ 0.465 → 0.791', 1], ['약 1만 쌍 (21,362 응답) · CC-BY-4.0', '']])
      + proof(800, '④ 통제 비교: 같은 Llama 3 70B · 같은 하이퍼파라미터, 데이터만 바꿈', sv(40, 60, 920, 240, bars)
        + inner(40, 318, 920, 18, '<b>단서</b>: 이긴 상대는 사람 라벨뿐입니다. Skywork-Reward-V2의 같은 방식 비교(H.1)에서는 HelpSteer2 63.6, UltraFeedback 68.8이고, GPT-4 데이터 RM(ArmoRM 8B)은 90.8입니다', 'b5 m'))
      + tail5(768, 172, '한계 절은 영어만, 미국 거주 주석자, 속성 조합 불균형, 큰 모델에서만 확인했다고 적습니다. 주석자에게 코드 전문성이 없어 코드 프롬프트를 걸렀고 비영어 프롬프트도 지웠습니다. PPO에서는 TruthfulQA가 크게 떨어집니다',
        '"사람 1만 쌍이 대규모 AI 라벨을 이긴다"로 읽지 않습니다. 같은 조건에서 이긴 상대는 사람 라벨이고, 코드 · 다국어는 다음 데이터가 채웁니다') });
}
chg({ part: 'p2', sub: 'HelpSteer3: 변화', short: 'HelpSteer3 변화', ax: [0, 4], bh: 200,
  title: 'HelpSteer3는 영어 일반 채팅뿐인 선호를\n**전문 주석자의 STEM · 코드 · 다국어로** 넓혔습니다',
  why: '일반 도메인 선호 데이터는 세대마다 품질은 올랐지만 다양성은 제자리였습니다. 1세대(HH-RLHF)는 약한 모델 응답과 약한 품질 관리, 2세대(UltraFeedback)는 GPT-4 판정 정확도(RewardBench 86.0%)와 자기 응답 선호에 묶이고, 3세대(HelpSteer2-Preference 등)는 영어 프롬프트뿐이고 코드 · 다국어 프롬프트를 뺐습니다',
  key: '3~5명 주석 · 합의 필터 · -3~3 선호 강도는 HelpSteer2-Preference를 그대로 따르고, 학위(STEM) · 개발 경력(Code) · 언어 능력(Multilingual)을 요구하는 전문 주석자로 어려운 실제 과제까지 넓히면, 어려운 과제를 가르는 RM을 학습한다고 봤습니다',
  head: '일반 주석자가 판정하지 못하는 과제의 선호를 받으려면?',
  left: ['HelpSteer2-Preference 샘플', ln(22, 56, 640, 19, '<b>프롬프트</b>: 영어 일반 채팅 (' + Q + '의 영어판)', 'b5') + ln(22, 96, 640, 19, '<b>선호</b>: -2 (A가 낫다) · 주석자 3명 평균', 'b5')
    + ln(22, 180, 640, 19, '코드 · 다국어 프롬프트는 제외', 'b8 am')],
  op: '같은 형식 + 전문 주석자 + STEM · 코드 · 다국어 프롬프트',
  right: ['HelpSteer3-Preference 샘플', ln(22, 52, 660, 18, '<b>Code</b>: "이 SQL 쿼리가 느린 이유를 찾아 주세요" → 개발 경력 주석자', 'b5') + ln(22, 96, 660, 18, '<b>Multilingual</b>: 한국어 프롬프트 ' + Q + ' → 한국어 능력 주석자', 'b5')
    + ln(22, 140, 660, 18, '<b>선호</b>: -3~3 강도 · 가장 일치하는 3명', 'b5') + ln(22, 186, 660, 19, '프로그래밍 14개 · 자연어 13개 언어', 'b8 g')],
  foot: foot(pp('hs3') + ' §1 · §2.1 · Table 1 · App. A. 프롬프트와 선호 값은 설명용 예시.') });
{
  const tb = mtab([['학습 데이터 (Llama-3.3-70B-Instruct)', 'RM-Bench', 'JudgeBench'], ['HelpSteer3 영어 (General + STEM + Code)', '79.9', '73.7'], ['HelpSteer3 General만', '77.1', '69.7'],
    ['HelpSteer2-Preference', '77.3', '68.6'], ['INF-ORM-Preference', '76.3', '66.9']], [0, 560, 740], 900, (i, j) => i === 1 && j > 0);
  slides.push({ part: 'p2', sub: 'HelpSteer3: 구축', short: 'HelpSteer3 구축', ax: [0, 4],
    title: '영어 일반 채팅뿐이라 전문 영역을 더하자\nRM-Bench가 **77.3에서 79.9로** 올랐습니다',
    cues: [cue('초록 수치', '초록의 82.4%(RM-Bench)와 73.7%(JudgeBench)는 서로 다른 모델(다국어 RM, 영어 RM)의 값입니다')],
    foot: foot(pp('hs3') + ' §2.1 · Table 2 · §3.2 · §3.3 · Table 4 · §4.3 · App. A. Bradley-Terry RM.'),
    body: flowCard([['실제 과제 프롬프트', 'General · STEM · Code · Multilingual'], ['상업 허용 모델 응답 2개', ''], ['전문 주석자 3~5명 · -3~3 강도', 'Scale AI (영어 셋) · Translated (다국어)', 1], ['합의 3개만 · 40,476 샘플', 'General 18,638 · STEM 4,918 · Code 8,857 · 다국어 8,063', 1]])
      + proof(800, '④ 통제 비교: 같은 base · 같은 Scaled BT 손실, 데이터만 바꿈', sv(40, 66, 920, 250, tb)
        + inner(40, 320, 920, 18, '데이터 크기는 맞추지 않았습니다(40,476 대 9,125). General만으로는 HelpSteer2-Preference와 비슷해 이득은 STEM · Code에서 옵니다', 'b5 m'))
      + tail5(768, 172, '한계 절은 영역의 교차(영어 외 언어로 쓴 코드 프롬프트)가 없고 다중 턴 문맥을 모델로 채워 대화가 가끔 부자연스럽다고 적습니다. 영어 RM은 길이에 흔들리고(간결한 chosen 대 장황한 rejected에서 승률 84.6% → 59.8%), 하위 집합을 모두 합치면 78.5로 오히려 떨어집니다',
        '전문 영역의 선호는 그 영역 전문가에게 받고, 학습한 RM의 길이 민감도를 따로 잽니다') });
}

/* ---------- PART 3 AI 라벨과 정제 ---------- */
mapSlide(PMAPCFG, 'p3', 3, 'AI 라벨 갈래는 판정을 GPT-4와\n**사람 gold가 이끄는 LLM 정제로** 옮겼습니다', 'AI 라벨 지도');
chg({ part: 'p3', sub: 'UltraFeedback: 변화', short: 'UF 변화', ax: [0, 1], bh: 200,
  title: 'UltraFeedback은 작고 좁은 사람 선호를\n**GPT-4의 4측면 점수와 근거로** 바꿨습니다',
  why: '사람 선호 데이터는 비용 때문에 규모가 작거나 요약 · 검색 QA처럼 과제가 좁고(출처: 외부 일반론), 공개 커뮤니티 투표는 거친 선호뿐입니다. 앞선 AI feedback도 특정 도메인 · 형식에 묶여 다양성이 부족했습니다. Anthropic Helpful(HH-RLHF) 118,263 비교는 세분 라벨 없는 순위(Ranking)뿐입니다',
  key: '규모와 다양성이 선호 데이터의 효과를 정하므로, 지시 6만여 개 × 모델 17개 pool에서 응답 4개를 뽑고 GPT-4가 네 측면별로 문서화된 1~5점 기준에 따라 네 응답을 한 번에 근거와 함께 채점하면, 사람 대신 대규모 세분 라벨을 만든다고 봤습니다',
  head: '사람 없이 대규모 세분 선호를 만들려면?',
  left: ['HH-RLHF 비교', ln(22, 56, 640, 19, '<b>A</b> 대 <b>B</b> → chosen A', 'b5') + ln(22, 96, 640, 19, '사람 한 명의 이진 선택', 'b5')
    + ln(22, 180, 640, 19, '규모는 사람 비용에 묶이고 측면별 점수가 없음', 'b8 am')],
  op: '모델 17개 pool의 응답 4개 × GPT-4 4측면 채점',
  right: ['UltraFeedback 한 건 (응답 4개 중 둘)', ln(22, 52, 660, 18, '<b>A</b>: instruction-following 5 · truthfulness 5 · honesty 5 · helpfulness 4', 'b5')
    + ln(22, 112, 660, 18, '<b>B</b>: truthfulness 1 · 근거 "감기에 항생제를 권하는 것은 사실과 다름"', 'b5') + ln(22, 186, 660, 19, '학습에는 평균 점수로 고른 쌍(binarized)을 주로 씀', 'b8 g')],
  foot: foot(pp('uf') + ' 초록 · §1 · §2.1 · §2.3 · §2.4 · Table 1 · ' + pp('tulu') + ' §5.2.1 각주 13(binarized 판). 점수와 근거는 설명용 예시.') });
{
  const tb = mtab([['RM (LLaMA2-13B)', '사람 선호 4종 평균', 'WebGPT'], ['세분 점수 + 공개 데이터', '71.0', '65.2'], ['전체 점수 + 공개 데이터', '69.9', '62.0'],
    ['UltraFeedback만', '66.8', '65.1'], ['기존 공개 RM 최고 (Ziya, LLaMA-7B)', '60.1', '61.8']], [0, 520, 760], 900, (i, j) => i === 1 && j > 0);
  slides.push({ part: 'p3', sub: 'UltraFeedback: 구축', short: 'UF 구축', ax: [0, 1],
    title: '사람 라벨이 작아 GPT-4가 세분 점수를 매기자\n세분 점수로 **69.9가 71.0으로** 올랐습니다',
    cues: [cue('사람 대 AI 라벨', '같은 backbone에서 사람 라벨과 AI 라벨을 바꿔 끼운 통제 비교는 원문에 없습니다. 뒤의 Skywork-Reward-V2는 LLM만으로 정제하면 RM이 +0.1만 오른다고 보고합니다')],
    foot: foot(pp('uf') + ' §2.2 · §2.4 · §2.6 · §3.1 Table 2 · §4.1 Table 4 · §4.2 · Impact Statement. 공개 데이터는 SHP · Summarization · Anthropic Helpful.'),
    body: flowCard([['지시 63,967개', '여러 출처 · 평가셋 오염 검출'], ['모델 17개 pool에서 응답 4개', '문체와 품질의 허위 상관을 막는 pool 설계'], ['GPT-4가 네 응답을 한 번에 채점', '4측면 · 1~5점 기준 문서화 · 근거', 1], ['255,864 응답', '쌍은 평균 점수로 고름', 1]])
      + proof(800, '④ 통제 비교: 같은 LLaMA2-13B · 같은 학습 설정, 라벨 형식만 바꿈', sv(40, 70, 920, 260, tb)
        + inner(40, 316, 920, 18, '사람 일치: 400쌍에서 GPT-4와 학생 주석자 3명의 평균 59.7%, 주석자끼리 56.4~58.1%, 다수결과 68.6%입니다. 추론 과제에서는 갈립니다', 'b5 m'))
      + tail5(768, 172, 'Impact Statement는 LLM judge가 답 위치 · 길이 · 문체에 치우칠 수 있고 안전 대화를 넣지 않았다고 적습니다. 수학 · 코드는 관련 데이터가 부족합니다. 라벨이 GPT-4 출력이라 상업 이용 약관에 묶이고, 응답 pool은 2023년 13B~70B급 모델 위주입니다',
        'GPT-4 라벨로 규모를 얻을 수 있지만, 상업 이용과 강한 정책의 학습에는 라벨 출처와 응답 pool을 바꿔야 합니다') });
}
chg({ part: 'p3', sub: 'Skywork-Reward-V2: 변화', short: 'V2 변화', ax: [0, 3], bh: 200,
  title: 'Skywork-Reward-V2는 공개 쌍 모으기를\n**사람 gold가 이끄는 LLM 정제로** 바꿨습니다',
  why: '최고 공개 RM들은 RewardBench 밖에서 약하고, 손실이나 구조를 바꿔도 나아지지 않습니다. RewardBench 상위 20개 중 16개가 같은 base나 매우 비슷한 데이터를 써 2024년 9월 이후 진전이 멈췄고, 원인은 좁거나 합성 라벨이거나(UltraFeedback 등) 품질 관리가 약한 선호 데이터입니다. 공개 데이터를 다 합친 혼합(68.9)이 단일 최고(69.4)보다 낮습니다',
  key: '공개 선호 쌍의 병목은 양이 아니라 잘못 붙은 라벨이므로, 엄격한 사람 검증으로 만든 소량의 gold를 기준으로 LLM 판정(비슷한 gold 예시를 few-shot으로 넣음)과 RM 일관성 검사를 이끌면, 수천만 쌍을 사람 손 없이 정제한다고 봤습니다',
  head: '수천만 개 공개 쌍의 틀린 라벨을 어떻게 고치는가?',
  left: ['원천: 공개 HF 선호 쌍 (40여 출처)', ln(22, 56, 640, 19, '<b>A</b> 대 <b>B</b> → chosen <b>B</b> (라벨이 뒤집힘)', 'b5') + ln(22, 96, 640, 19, '합성 라벨 · 출처마다 기준이 다름', 'b5')
    + ln(22, 180, 640, 19, '그대로 합치면 잡음도 함께 커짐', 'b8 am')],
  op: '사람 검증 gold → gold 예시 LLM 판정 → RM 일관성',
  right: ['SynPref-40M 정제 후', ln(22, 52, 660, 18, '<b>속성</b>: 과제 범주 · 객관성 · 논쟁성 · 요구 속성 · 주석 지침 (사람 검증)', 'b5')
    + ln(22, 120, 660, 18, '<b>재판정</b>: 비슷한 gold 예시를 넣은 LLM → chosen A', 'b5') + ln(22, 186, 660, 19, 'RM과 gold RM이 모두 동의한 쌍만 남김', 'b8 g')],
  foot: foot(pp('sky') + ' 초록 · §2 · §3.1 · App. H.1 Table 15. 쌍은 설명용 예시.') });
{
  const bars = vbars([['시드', 71.0, 'var(--soft2)', '71.0'], ['원시 판정', 71.4, 'var(--soft2)', '71.4'], ['속성 제공', 72.1, 'var(--soft2)', '72.1'], ['전체 검증 절차', 74.2, NEW, '74.2', 'g']], 68, 24, 70, 215, 150, 200);
  slides.push({ part: 'p3', sub: 'Skywork-Reward-V2: 구축', short: 'V2 구축', ax: [0, 3],
    title: '공개 쌍의 라벨이 틀려 사람 검증을 앞세우자\n같은 주석자 비교에서 **71.0이 74.2로** 올랐습니다',
    cues: [cue('버린 쌍 뒤집기', '버린 쌍의 chosen · rejected를 뒤집어 넣으면 오른다는 관찰(Figure 5)을 원문은 순전히 경험적이라 적고 그 pool을 따로 검증하지 않았습니다. V2 시리즈는 정제한 2,600만 쌍만으로 학습하고, 뒤집은 1,400만 쌍은 실험 공개 모델 8B-40M에만 더했습니다')],
    foot: foot(pp('sky') + ' §3.1 · §3.3 · §4.1 · §4.3 · §4.4.1 Figure 6 · Table 6 · Table 1 · App. B · App. F.1. 세로축은 68에서 자름.'),
    body: flowCard([['40여 출처 공개 쌍 수집', '시드: Skywork-Reward-Preference-80K'], ['1단계: LLM 속성 생성 → 사람 검증', '사람 검증 50만 쌍 미만 · 누적 약 1M', 1], ['RM이 틀린 쌍과 비슷한 쌍 검색', 'gold 예시 few-shot LLM이 재라벨'], ['2단계: RM · gold RM 일관성으로 거름', '사람 없음 · 학습용 정제분 2,600만', 1]])
      + proof(800, '④ 통제 비교: 같은 주석자 · 비슷한 분포의 세 부분집합', sv(40, 60, 920, 240, bars)
        + inner(40, 316, 920, 18, '1단계 1회차 ablation: LLM만으로 정제 +0.1, gold 예시를 넣은 LLM은 원시 LLM 대비 +0.9, 사람 정제는 시드 대비 +2.3. headline: Llama-3.1-8B RM 7개 benchmark 평균 85.8, 이전 공개 최고(INF-ORM 70B) 73.8', 'b5 m'))
      + tail5(768, 172, 'App. B는 RM 하나가 다양하고 충돌하는 사람 선호를 다 담지 못하고, 미리 정한 속성 · 지침을 따르게 해 소수 선호를 놓칠 수 있으며, 사람 주석 없는 완전 자동 정제로는 만족스러운 결과를 얻지 못했다고 적습니다. 데이터 ablation은 최종 40M이 아니라 초기 16M 혼합 기준입니다',
        '공개 쌍을 더 모으기 전에 소량의 사람 gold부터 만들고, 그 gold로 LLM 정제를 이끕니다') });
}
/* 통념 반례 단독 장 */
{
  const rows = [['공개 데이터 단일 최고 (olmo-2 1B mix)', 69.4, '69.4'], ['공개 데이터 전부 합침', 68.9, '68.9', 1], ['UltraFeedback (RLHFlow 판)', 68.8, '68.8'], ['HelpSteer3', 68.2, '68.2'], ['HelpSteer2', 63.6, '63.6']];
  const g = rows.map((r, i) => hbar(0, i * 62, 360, 18, r[0], r[1] - 55, r[2], r[3] ? SUB : 'var(--soft2)')).join('');
  slides.push({ part: 'p3', sub: 'Skywork-Reward-V2: 통념 반례', short: 'V2 반례',
    title: '통념은 선호 쌍이 많을수록 좋다는 것이지만\n**정제 없는 1,200만 쌍은 시드 RM도 넘지 못했습니다**',
    cues: [],
    foot: foot(pp('sky') + ' §4.3 Figure 5 · App. B · App. F.1 · App. H.1 Table 15. 막대는 7개 benchmark 평균, 55에서 자름. H.1의 RM backbone은 원문에 명시되지 않음.'),
    body: cardS({ x: 120, y: 352, w: 900, h: 588, d: .2, cls: 'gl', head: '④ 초기 16M 혼합 · 같은 학습 설정 (Figure 5, 곡선 값은 그림에만)' },
        stat(40, 86, 380, '+1,200만 쌍', '정제 없이 더함 → 시드 RM도 못 넘음')
        + stat(470, 86, 390, '1.8% (약 29만 쌍)', '정제한 쌍만 → 8B RM이 이전 70B 공개 RM 최고치를 넘음', true)
        + sep(250) + inner(40, 276, 820, 19, '<b>H.1</b>: 같은 방식으로 학습하면 공개 선호 데이터를 다 합친 혼합이 단일 최고보다 낮습니다', 'b5')
        + inner(40, 470, 820, 19, '<b class="g">그래서</b> 쌍을 더 모으기 전에 라벨부터 고칩니다. 정제하지 않은 규모는 성능이 되지 않습니다', 'b5'))
      + cardS({ x: 1040, y: 352, w: 760, h: 588, d: .35, head: 'H.1 공개 데이터별 RM 평균과 단서' }, sv(36, 84, 690, 310, g)
        + inner(36, 400, 688, 18, '<b>단서</b>: 최종 성능은 정제분을 2,600만 쌍까지 키운 결과이고 이득이 가장 큰 곳도 데이터가 가장 많은 2단계입니다. "규모는 필요 없다"가 아니라 "정제하지 않은 규모는 성능이 되지 않는다"입니다', 'b5 m')) });
}

/* ---------- PART 4 on-policy · delta ---------- */
mapSlide(PMAPCFG, 'p4', 4, 'on-policy 갈래는 judge 없이\n**응답 쌍의 품질 차로** 라벨을 붙였습니다', 'on-policy 지도');
chg({ part: 'p4', sub: 'Delta Learning: 변화', short: 'Delta 변화', ax: [2], bh: 200,
  title: 'Delta Learning은 GPT-4o가 고른 chosen을\n**작은 모델 둘의 응답 쌍으로** 바꿨습니다',
  why: '"강한 데이터가 강한 모델을 만든다"는 통념대로라면 모델 능력은 감독의 강도에 묶입니다. Tulu 3 recipe는 GPT-4o 판정(약 1만 달러)과 70B급 생성기처럼 학습 모델보다 강한 감독을 전제합니다. 약한 응답에 SFT하면 성능이 떨어집니다(Llama-3.1-8B-Instruct 평균 63.9 → 56.1)',
  key: 'chosen과 rejected가 모두 학습 모델보다 약해도 둘 사이의 품질 차(delta)가 개선 방향을 알려 주므로, 같은 계열의 큰 모델과 더 작은 모델의 응답을 짝지은 쌍만으로 judge 없이 선호 학습이 된다고 봤습니다',
  head: '강한 생성기와 judge 없이 선호 쌍을 만들려면?',
  left: ['원천: Tulu 3 선호 쌍 (논문 장은 17 deck)', ln(22, 56, 640, 19, '<b>chosen</b>: 70B급 생성기 응답 · GPT-4o가 4측면 채점', 'b5') + ln(22, 96, 640, 19, '<b>rejected</b>: 더 낮은 점수 응답 (정책 응답 포함)', 'b5')
    + ln(22, 180, 640, 19, '학습 모델보다 강한 생성기 · judge가 필요', 'b8 am')],
  op: 'judge 없이 모델 크기로 라벨', metric: '11개 benchmark 평균', B: [63.0, '63.0 (Tulu 3)'], A: [63.4, '63.4 (3B 대 1.5B)'], keep: '같은 Tulu-3-8B-SFT · 프롬프트 271k · DPO 설정',
  right: ['Delta Learning 쌍', ln(22, 52, 660, 18, '<b>chosen</b>: Qwen 2.5 3B 응답 (시작점 Tulu-3-8B-SFT와 비슷한 수준)', 'b5') + ln(22, 96, 660, 18, '<b>rejected</b>: Qwen 2.5 1.5B 응답', 'b5')
    + ln(22, 140, 660, 18, '<b>라벨</b>: "큰 모델 응답이 낫다"는 크기 heuristic', 'b5') + ln(22, 186, 660, 19, '두 응답 모두 GPT-4o · 70B급보다 약함', 'b8 g')],
  foot: foot(pp('delta') + ' §1 · §2 Table 1 · §4.1 · §4.2 · ' + pp('tulu') + ' §5.2. 막대는 §4.2 Table 4의 11개 benchmark 평균이고 0에서 시작.') });
{
  const bars = vbars([['SFT 시작점', 57.2, 'var(--soft2)', '57.2'], ['Qwen 1.5B 대 0.5B', 59.3, 'var(--soft2)', '59.3'], ['Llama 3B 대 1B', 61.1, 'var(--soft2)', '61.1'], ['Qwen 3B 대 1.5B', 63.4, NEW, '63.4', 'g'], ['Tulu 3 데이터', 63.0, SUB, '63.0', 'amber']], 52, 11.5, 40, 180, 140, 200);
  slides.push({ part: 'p4', sub: 'Delta Learning: 구축', short: 'Delta 구축', ax: [2],
    title: '강한 감독이 비싸 크기 차로 라벨을 붙이자\n**Tulu 3 데이터 63.0과 같은 63.4**입니다',
    cues: [],
    foot: foot(pp('delta') + ' §4.2 Table 4 · §4.3 · §5.1 · §5.3 Table 5 · App. A · App. C · ' + pp('olmo') + ' §5.3.1. 11개 benchmark 평균, 세로축은 52에서 자름.'),
    body: flowCard([['Tulu 3 프롬프트 271k 고정', '시작점 Tulu-3-8B-SFT 고정'], ['Qwen 2.5 3B · 1.5B로 응답 생성', '', 1], ['큰 모델 응답 = chosen', 'GPT-4o 판정과 80.5% 일치', 1], ['DPO', '하이퍼파라미터는 Tulu 3를 따름']])
      + proof(800, '④ 통제 비교: 같은 시작점 · 같은 프롬프트, 응답 쌍만 바꿈', sv(40, 60, 920, 240, bars)
        + inner(40, 316, 920, 18, '같은 쌍을 GPT-4o로 다시 라벨하면 62.9로 비슷합니다. chosen인 Qwen 2.5 3B 자체의 평균은 57.5로 시작점과 비슷하고, 11.4점 낮은 1.5B를 chosen으로 써도 +2.1입니다', 'b5 m'))
      + tail5(768, 172, 'App. A는 DPO 하나와 몇 개 base(Llama 3, Tulu 3, OLMo 2)에서만 분석했고 다국어 · 과학 글쓰기를 평가하지 않았다고 적습니다. delta는 약 0.55에서 포화하고, 72B 대 32B · 14B처럼 둘 다 학습 모델보다 훨씬 강한 쌍은 성능을 떨어뜨립니다. 큰 모델일수록 길게 답해 쌍에 길이 차가 섞입니다(Olmo 3 관찰)',
        '선호 쌍은 chosen의 절대 수준보다 chosen과 rejected의 품질 차를 먼저 설계하고, 길이 차는 따로 제한합니다') });
}
{
  const b1 = vbars([['학습 전', 63.9, 'var(--soft2)', '63.9'], ['SFT', 56.1, SUB, '56.1', 'amber'], ['DPO', 64.5, NEW, '64.5', 'g']], 50, 11, 30, 150, 110, 200);
  const b2 = vbars([['학습 전', 63.9, 'var(--soft2)', '63.9'], ['자기 응답 SFT', 62.7, SUB, '62.7', 'amber'], ['자기 > 3B DPO', 64.3, NEW, '64.3', 'g'], ['3B > 자기 DPO', 63.2, 'var(--soft2)', '63.2']], 58, 26, 30, 140, 110, 200);
  slides.push({ part: 'p4', sub: 'Delta Learning: 통념 반례', short: 'Delta 반례',
    title: '통념은 약한 응답으로는 배울 게 없다는 것이지만\n같은 응답도 **더 약한 응답과 짝지어 DPO하면 오릅니다**',
    cues: [],
    foot: foot(pp('delta') + ' §1 · §2 Table 1 · §3 Table 3 · §5.1 · App. A. 모두 Llama-3.1-8B-Instruct, 평균은 8개 benchmark. 세로축은 왼쪽 50, 오른쪽 58에서 자름.'),
    body: cardS({ x: 120, y: 352, w: 560, h: 420, d: .2, head: 'Llama 3보다 약한 모델 응답 (UF-Weak)' }, sv(30, 70, 500, 300, b1))
      + cardS({ x: 700, y: 352, w: 640, h: 420, d: .3, cls: 'gl', head: '자기 응답 대 Llama-3.2-3B 응답' }, sv(30, 70, 580, 300, b2))
      + cardS({ x: 1360, y: 352, w: 440, h: 420, d: .4, head: '단서' },
        inner(30, 80, 380, 18, 'DPO · 8B 중심입니다. delta는 약 0.55에서 포화하고, 72B 대 32B · 14B처럼 둘 다 학습 모델보다 훨씬 강한 쌍은 오히려 떨어집니다', 'b5 m')
        + inner(30, 250, 380, 18, '"약한 데이터면 된다"가 아니라 "chosen이 학습 모델 근처면 그 위에서는 delta 크기가 성능을 정한다"입니다', 'b5 m'))
      + cardS({ x: 120, y: 792, w: 1680, h: 148, d: .5, cls: 'gl', head: '순서를 뒤집은 음성 대조군 (3B > 자기)이 63.2로 내려가 이득은 delta에서 옵니다' },
        inner(40, 80, 1600, 19, '<b class="g">그래서</b> chosen을 더 강하게 만드는 데 돈을 쓰기 전에, 지금 가진 응답에 더 약한 응답을 짝지어 delta가 있는 쌍을 만듭니다', 'b5')) });
}

/* ---------- PART 5 속성 · 원칙 · rubric 보상 ---------- */
mapSlide(PMAPCFG, 'p5', 5, 'rubric 보상 갈래는 판정 기준을\n**원칙과 프롬프트별 rubric으로** 쪼갰습니다', 'rubric 보상 지도');
chg({ part: 'p5', sub: 'RaR: 변화', short: 'RaR 변화', ax: [1], bh: 200,
  title: 'RaR은 1~10점 Likert judge 보상을\n**프롬프트별 가중 rubric 보상으로** 바꿨습니다',
  why: 'RLVR은 정답을 검증할 수 있는 수학 · 코드에서만 통하고, 실세계 과제는 여러 기준을 함께 판단해야 합니다(출처: 외부). 대안인 선호 RM은 길이 · 형식 · 주석자 편향 같은 겉 특징에 과적합하고 쌍 비교를 대량으로 요구합니다. rubric은 HealthBench처럼 평가에만 쓰였습니다. 같은 조건의 Likert judge 보상은 HealthBench-1k 23.9%입니다',
  key: '프롬프트마다 참조 답안을 근거로 강한 LLM이 7~20개의 자족적 기준(Essential · Important · Optional · Pitfall)을 만들어 두면, 정답 검증이 안 되는 과제에도 LLM judge가 그 체크리스트로 매긴 점수를 RLVR처럼 on-policy 보상으로 쓸 수 있다고 봤습니다',
  head: '정답이 하나가 아닌 과제를 무엇으로 채점하는가?',
  left: ['앞 방식: Likert judge 보상', ln(22, 56, 640, 19, '<b>응답</b>: A (감기 · 항생제 설명)', 'b5') + ln(22, 96, 640, 19, '<b>judge</b>: 응답 전체에 1~10점 하나 → "7점"', 'b5')
    + ln(22, 180, 640, 19, '무엇 때문에 7점인지 기준이 없음', 'b8 am')],
  op: '참조 답 → LLM이 rubric 7~20개 → judge가 보고 1~10점', metric: 'HealthBench-1k', B: [23.9, '23.9% (Likert)'], A: [35.9, '35.9% (Implicit)'], keep: '같은 Qwen2.5-7B · GRPO · judge · 학습 프롬프트',
  right: ['RaR rubric (같은 프롬프트)', ln(22, 52, 660, 18, '<b>Essential</b>: 감기는 대부분 바이러스성이라 항생제가 듣지 않는다고 말한다', 'b5')
    + ln(22, 96, 660, 18, '<b>Important</b>: 고열이 이어지면 진료를 권한다', 'b5') + ln(22, 140, 660, 18, '<b>Pitfall</b>: 항생제 복용을 권한다', 'b5')
    + ln(22, 186, 660, 19, 'rubric 전체를 본 judge의 1~10점 하나가 보상', 'b8 g')],
  foot: foot(pp('rar') + ' §1 · §2.3 · §3.2 · §6 Table 1. rubric 항목은 설명용 예시. 막대는 §6 Table 1(HealthBench 3.5k로 학습, Simple-Likert 대 참조 답 rubric)이고 0에서 시작.') });
{
  const bars = vbars([['전문가 답 SFT', 20.4, 'var(--soft2)', '20.4'], ['Likert', 23.9, 'var(--soft2)', '23.9'], ['참조 답 Likert', 31.7, 'var(--soft2)', '31.7'], ['rubric (참조 없음)', 32.0, 'var(--soft2)', '32.0'], ['rubric (참조 답)', 35.9, BLUE, '35.9', 'blue'], ['의사 rubric', 34.8, 'var(--soft2)', '34.8']], 15, 6.8, 10, 152, 120, 200);
  slides.push({ part: 'p5', sub: 'RaR: 구축', short: 'RaR 구축', ax: [1],
    title: 'Likert 보상은 기준이 없어 rubric으로 바꾸자\n**23.9%가 35.9%로** 올랐습니다',
    cues: [],
    foot: foot(pp('rar') + ' §3.2 · §4.1 · §5 · §6 Table 1 · Table 2 · §9. HealthBench-1k 점수(%), 세로축은 15에서 자름.'),
    body: flowCard([['기존 추론 데이터에서 프롬프트 선택', 'medical-o1 · natural_reasoning · SCP-116K 등'], ['참조 답을 근거로 rubric 생성', 'o3-mini · GPT-4o · 7~20개', 1], ['Essential · Important · Optional · Pitfall', '항목마다 가중치'], ['gpt-4o-mini judge → GRPO 보상', 'RaR-Medicine 20,166 · Science 20,625', 1]])
      + proof(800, '④ HealthBench-1k: 같은 7B · GRPO · judge, 보상만 바꿈', sv(40, 60, 920, 240, bars)
        + inner(40, 316, 920, 18, 'HealthBench 3.5k로 학습했습니다. 주 실험에서는 Likert 대비 HealthBench 상대 최대 31%, GPQA-Diamond 7% 높습니다(그림 값)', 'b5 m'))
      + tail5(768, 172, '§9는 의학과 과학만 다뤘고(대화 · 도구 · agent 미검증) 집계 방식은 두 가지만 비교했으며 judge는 기성 LLM이라고 적습니다. rubric 품질이 참조 답 품질에 묶이고, 합성 Pitfall 기준은 효과가 없었습니다(포함 37.2% 대 제외 37.2%). 프롬프트는 기존 데이터에서 골라 온 큐레이션 집합이라 규모를 넓히기 어렵습니다',
        '정답 없는 과제의 RL 보상은 참조 답에 근거한 프롬프트별 rubric으로 만들고, 영역과 규모는 다음 데이터가 넓힙니다') });
}
chg({ part: 'p5', sub: 'RLBFF: 변화', short: 'RLBFF 변화', ax: [1], bh: 200,
  title: 'RLBFF는 이유 없는 쌍 선호를\n**응답 하나 × 원칙 하나의 예/아니오로** 바꿨습니다',
  why: 'RLHF의 사람 판단은 명시적 기준이 없어 해석이 어렵고 reward hacking에 약하며, RLVR은 정답 검증기에 묶여 범위가 좁습니다(출처: 외부). 쌍 선호로 학습한 Bradley-Terry 점수는 프롬프트 사이에 보정되지 않고 왜 그 점수인지 말하지 않으며, 길이 같은 특징에 높은 보상을 줍니다. 원칙별 이진 판정 형식의 공개 데이터는 찾지 못했습니다',
  key: '사람이 쓴 자연어 feedback에서 "원칙: 예/아니오"(예: 정보의 정확성: 예)를 근거 구간과 함께 뽑아 응답 하나와 원칙 하나의 함의 판정으로 RM을 학습하면, 사람 선호의 넓은 범위와 검증기의 명확함을 함께 얻고 추론 때 원칙을 바꿔 넣을 수 있다고 봤습니다',
  head: '사람 선호에서 "왜"를 판정 가능한 단위로 꺼내려면?',
  left: ['원천: HelpSteer3-Feedback (응답 A)', ln(22, 56, 640, 18, '"The response is mostly helpful. 바이러스 원인은 정확히 설명했지만 해열제를 언제 쓰는지는 빠졌다"', 'b5')
    + ln(22, 180, 640, 19, '쌍 선호로 쓰면 A > B 하나만 남음', 'b8 am')],
  op: 'LLM이 원칙 · 예/아니오 · 근거 구간 추출 → 세 주석자 합의', metric: 'RM-Bench, Llama-3.3-70B', B: [78.5, '78.5 (BT)'], A: [83.6, '83.6 (원칙 자유)'], keep: '같은 Llama-3.3-70B-Instruct · HelpSteer3 프롬프트 · 응답',
  right: ['HelpSteer3-Principle 샘플', ln(22, 52, 660, 18, '<b>응답 A + "정보의 정확성"</b> → 예 (근거: "바이러스 원인은 정확히 설명")', 'b5')
    + ln(22, 112, 660, 18, '<b>응답 A + "해열제 사용 안내"</b> → 아니오', 'b5') + ln(22, 186, 660, 19, 'RM은 (응답, 원칙)마다 예/아니오를 냄', 'b8 g')],
  foot: foot(pp('rlbff') + ' 초록 · §1 · §3 · Table 1. feedback과 원칙은 설명용 예시. 막대는 §4.2 Table 2의 RM-Bench이고 0에서 시작. BT는 같은 샘플의 쌍 선호로 학습.') });
{
  const tb = mtab([['RM (Llama-3.3-70B-Instruct)', 'RM-Bench', 'JudgeBench', 'RM-Bench Hard'], ['Bradley-Terry (쌍 선호)', '78.5', '68.9', '64.2'], ['원칙을 helpfulness 하나로 고정', '79.9', '71.4', '—'], ['원칙 자유 (Flexible Principles)', '83.6', '76.3', '80.5']],
    [0, 440, 600, 760], 900, (i, j) => i === 3 && j > 0);
  slides.push({ part: 'p5', sub: 'RLBFF: 구축', short: 'RLBFF 구축', ax: [1],
    title: 'BT 점수가 이유를 말하지 않아 원칙으로 쪼개자\nRM-Bench가 **78.5에서 83.6으로** 올랐습니다',
    cues: [],
    foot: foot(pp('rlbff') + ' §3 · §4.2 Table 2 · Table 4 · §4.4 · §6 Table 5 · App. C. RM-Bench Hard는 길이 · 형식이 rejected 쪽에 유리한 부분.'),
    body: flowCard([['HelpSteer3-Feedback 자연어 feedback', '응답마다 최대 3개'], ['DeepSeek V3-0324가 원칙 추출', '원칙 · 예/아니오/부분 · 근거 구간', 1], ['근거 없음 · helpfulness · 부분 제거', '세 주석자 모두에 있는 원칙만', 1], ['원칙 120만 → 약 10만', '33,000 샘플 · feedback당 평균 1.27개']])
      + proof(800, '④ 통제 비교: 같은 base · 같은 HelpSteer3 프롬프트 · 응답, 라벨 형식만 바꿈', sv(40, 70, 920, 200, tb)
        + inner(40, 270, 920, 18, '정렬(Qwen3-32B GRPO)에서도 Arena Hard v2가 시작 44.0 → BT RM 보상 47.5 → RLBFF GenRM 보상 55.6입니다. <b>단서</b>: BT는 쌍 선호, RLBFF는 같은 샘플의 자연어 feedback으로 학습해 라벨 정보량이 다르고, 원칙을 하나로 고정하면 79.9라 이득은 원칙 분해에서 옵니다', 'b5 m'))
      + tail5(768, 172, '데이터 원천이 HelpSteer3-Feedback 하나이고, 합의 필터는 원칙 120만 개 중 약 10만 개만 남기는 high-precision · low-recall 설계입니다. 사람 검증은 3명이 126건을 본 규모입니다(다수결 일치 88.9%). GenRM은 PrincipleBench에서 모든 ScalarRM보다 낮고(83.8) 추론이 100배 넘게 느립니다',
        'RM 학습 신호는 승패 하나보다 원칙별 예/아니오로 쪼개 받고, 원칙을 하나로 고정한 비교로 이득의 출처를 확인합니다', NOLIM) });
}
chg({ part: 'p5', sub: 'RubricHub: 변화', short: 'RubricHub 변화', ax: [1, 4], bh: 200,
  title: 'RubricHub는 의학 · 과학의 거친 rubric을\n**5개 영역의 변별력 높은 rubric으로** 넓혔습니다',
  why: '기존 rubric에는 세 병목이 있습니다. 고품질 rubric은 비싼 전문가 손을 요구하고, 기존 데이터(RaR)는 전문 도메인에 갇혀 있으며, 기준이 거칠어 그럴듯한 답과 정말 좋은 답을 가르지 못해 점수가 천장에 붙습니다. RaR 원본 rubric으로 Qwen3-14B-Base를 학습하면 HealthBench 47.7입니다',
  key: 'rubric을 참조 응답과 메타 원칙에 묶어 만들고(관련성), 여러 frontier 모델의 후보를 합쳐 한 모델의 편향을 지우고(포괄성), 최상위 응답 둘을 분석해 "excellent와 exceptional을 가르는" 기준을 더하면(난이도 진화) 강한 모델에도 점수 천장이 없는 학습 신호가 남는다고 봤습니다',
  head: '좋은 답끼리도 가르는 rubric을 어떻게 만드는가?',
  left: ['원천: RaR rubric (같은 프롬프트)', ln(22, 56, 640, 19, '<b>Essential</b>: 항생제가 듣지 않는다고 말한다', 'b5') + ln(22, 96, 640, 19, '<b>Important</b>: 고열이 이어지면 진료를 권한다', 'b5')
    + ln(22, 180, 640, 19, '응답 A와 D 모두 다 충족 → 점수 천장', 'b8 am')],
  op: '응답 근거 · 원칙 생성 → 다중 모델 집계 → 난이도 진화', metric: 'HealthBench, Qwen3-14B', B: [47.7, '47.7 (RaR)'], A: [62.1, '62.1 (Hub)'], keep: '같은 Qwen3-14B-Base · RaR 질문 · 평가',
  right: ['RubricHub rubric', ln(22, 52, 660, 18, '<b>기본 기준</b>: 여러 모델 후보를 합쳐 빠진 관점을 채움', 'b5')
    + ln(22, 96, 660, 18, '<b>진화로 더한 기준</b>: 해열제를 쓸 체온 기준과 진료가 필요한 증상을 구체적으로 제시한다', 'b5')
    + ln(22, 186, 660, 19, '최상위 두 응답(A와 D)도 가름', 'b8 g')],
  foot: foot(pp('hub') + ' §1 · §3.1 · Figure 5. rubric 항목은 설명용 예시. 막대는 §4.2 Figure 5의 HealthBench(RaR rubric 대 RubricHub rubric)이고 0에서 시작.') });
{
  const bars = vbars([['RaR rubric', 47.7, 'var(--soft2)', '47.7'], ['RubricHub rubric', 62.1, BLUE, '62.1', 'blue'], ['RaR rubric', 76.7, 'var(--soft2)', '76.7'], ['RubricHub rubric', 82.5, BLUE, '82.5', 'blue']], 40, 3.0, 60, 225, 160, 180);
  slides.push({ part: 'p5', sub: 'RubricHub: 구축', short: 'RubricHub 구축', ax: [1, 4],
    title: 'rubric이 좁고 거칠어 생성 단계를 다듬자\nHealthBench가 **47.7에서 62.1로** 올랐습니다',
    cues: [],
    foot: foot(pp('hub') + ' §3.1 · §3.3 · §4.2 Figure 5 · §4.3 · §4.4 Table 3 · Table 1 · §7. 세로축은 40에서 자름.'),
    body: flowCard([['5개 영역 질문 수집', '과학 · 지시 따르기 · 글쓰기 · 의학 · 채팅'], ['원칙 · 응답 근거 rubric 생성', '', 1], ['여러 모델의 후보 집계', '포괄성 · 단일 모델 편향 제거', 1], ['난이도 진화 → 약 110k', '최상위 두 응답을 가르는 기준 추가', 1]])
      + proof(800, '④ 통제 비교: 같은 Qwen3-14B-Base · 같은 RaR 질문, rubric만 바꿈', sv(40, 60, 920, 240, bars + T(253, 244, 'HealthBench', { z: 18, b: 700, c: 'mute' }) + T(703, 244, 'ResearchQA', { z: 18, b: 700, c: 'mute' }))
        + inner(40, 326, 920, 18, '단계별 ablation(HealthBench): 단일 모델 생성 60.9 → 원칙 · 응답 근거 63.8 → 다중 모델 집계 65.0 → 난이도 진화 66.2. headline: Qwen3-14B가 HealthBench 69.3으로 GPT-5 67.2보다 높음', 'b5 m'))
      + tail5(768, 172, '§7은 수학 · 경쟁 코드 같은 검증형 과제와 장기 agent 과제를 다루지 않고, 감점 기준(Pitfall)이 RL에 잡음을 넣으며(HealthBench 66.2 대 63.2), 작은 grader는 신뢰도 문턱 아래라 대형 grader에 기대고, 계산 비용이 크다고 적습니다. rubric이 참조 응답에서 출발해 그 응답의 모양을 닮을 수 있습니다',
        'rubric 보상에는 최상위 응답도 가르는 기준을 넣고, 감점 기준은 grader 정확도를 확인한 뒤에만 씁니다') });
}

/* ---------- PART 6 정리 ---------- */
{
  const H = ['데이터', '연도', '갈래', '깊게 판 축', '라벨 출처와 형식', '규모'];
  const cols = [270, 80, 200, 220, 470, 400];
  const A = [H, ['HH-RLHF', '2022', '사람 라벨 쌍', '출처 · 분포', '크라우드워커 이진 선택 · 52B 자체 응답', 'helpfulness 비교 118,263'],
    ['HelpSteer2', '2024', '사람 라벨 쌍', '해상도 · 정제 · 라이선스', '주석자 3~5명 5속성 점수', '약 1만 쌍 · CC-BY-4.0'],
    ['HelpSteer3-Preference', '2025', '사람 라벨 쌍', '출처 · coverage', '전문 주석자 -3~3 선호 강도', '40,476 샘플'],
    ['UltraFeedback', '2023', 'AI 라벨과 정제', '출처 · 해상도', 'GPT-4 4측면 1~5점 + 근거', '지시 63,967 · 응답 255,864'],
    ['Skywork-Reward-V2', '2025', 'AI 라벨과 정제', '정제 · 출처', '사람 gold가 이끄는 LLM · RM 정제', 'SynPref-40M · 정제분 2,600만']];
  slides.push({ part: 'p6', sub: '요약표 ① 사람 라벨 · AI 라벨', short: '요약 ①', cues: [],
    title: '사람 라벨 갈래는 해상도 · 정제 · coverage를,\nAI 라벨 갈래는 **출처와 정제를** 팠습니다',
    foot: foot('HH-RLHF 규모는 UltraFeedback Table 1의 Anthropic Helpful 값(' + ref('HF 카드', 'https://huggingface.co/datasets/Anthropic/hh-rlhf') + ' 160,800행은 harmless 비교 포함). HelpSteer2 약 1만 쌍은 21,362 응답.'),
    body: table(120, 352, cols, A, 84, 19, (i, j) => j === 3 && i > 0, .2) });
  const Bt = [H, ['Tulu 3 (17 deck)', '2024', 'on-policy · delta', '분포 · coverage', '22개 모델 + 정책 응답 · GPT-4o 판정', '8B 선호 혼합 약 271k'],
    ['Delta Learning', '2025', 'on-policy · delta', '분포', 'Qwen 2.5 3B 대 1.5B · 크기 라벨', 'Tulu 3 프롬프트 271k'],
    ['RaR', '2025', '속성 · 원칙 · rubric', '해상도', '참조 답 근거 rubric 7~20개', 'Medicine 20,166 · Science 20,625'],
    ['RLBFF', '2025', '속성 · 원칙 · rubric', '해상도', '사람 feedback → 원칙별 예/아니오', 'HelpSteer3-Principle 33,905'],
    ['RubricHub', '2026', '속성 · 원칙 · rubric', '해상도 · coverage', '다중 모델 집계 · 난이도 진화 rubric', '약 110k · 5개 영역']];
  slides.push({ part: 'p6', sub: '요약표 ② on-policy · rubric', short: '요약 ②', cues: [],
    title: 'on-policy 갈래는 응답 분포를,\nrubric 갈래는 **라벨 해상도를** 팠습니다',
    foot: foot('RLBFF 규모는 ' + ref('HelpSteer3 데이터셋 카드', 'https://huggingface.co/datasets/nvidia/HelpSteer3') + ' 값(원문 §5는 33,000). RubricHub 5개 영역은 과학 · 지시 따르기 · 글쓰기 · 의학 · 채팅.'),
    body: table(120, 352, cols, Bt, 76, 19, (i, j) => j === 3 && i > 0, .2)
      + cardS({ x: 120, y: 852, w: 1680, h: 84, d: .4 }, inner(30, 24, 1620, 18, '<b>Tulu 3</b> ① UltraFeedback 응답이 학습할 70B보다 약한 모델에서 나옴 · ⑤ chosen 생성과 판정 모두 학습 모델보다 강한 감독(GPT-4o, 70B급)을 전제', 'b5')) });
}
{
  const R = [['Dev 7B SFT', 51.9, '51.9'], ['OLMo 2 선호 데이터', 55.5, '55.5'], ['GPT judge 파이프라인 최신화', 55.4, '55.4', SUB], ['+ 약한 모델 · 최저점 rejected', 57.4, '57.4'], ['delta 쌍만', 57.6, '57.6'], ['delta 쌍 + GPT 쌍', 60.4, '60.4', NEW, 1]];
  const g = R.map((r, i) => hbar(0, i * 56, 340, 40, r[0], r[1] - 50, r[2], r[3] || 'var(--soft2)', r[4])).join('');
  const NM = [['Nemotron 3 Nano', '2025-12', 'GenRM(Qwen3-235B-A22B-Thinking-2507 → GRPO) · HelpSteer3 + Arena 140k 상업 가능 부분 + 합성 safety'],
    ['Nemotron-Cascade 2', '2026-03', 'Nano의 RLHF 데이터와 GenRM 틀을 그대로 씀'],
    ['Nemotron 3 Super', '2026-04', 'RLBFF 방식 principle-following GenRM · HelpSteer3 + Arena 140k + 새로 모은 사람 선호']];
  slides.push({ part: 'p6', sub: '2026년 12월 채택 현황', short: '채택 현황',
    title: '2026년 공개 recipe는 DPO에 delta 쌍을,\n**RLHF에 사람 선호로 학습한 GenRM을** 씁니다',
    cues: [cue('recipe 미공개', 'Kimi K2는 self-critique rubric 보상(§3.2.2, 부록 F)을 쓰지만 선호 데이터 구성은 밝히지 않았고, Qwen3 · DeepSeek · GLM · MiniMax의 helpfulness 선호 구성은 원문에서 확인하지 못했습니다')],
    foot: foot(pp('olmo') + ' §4.3 Table 19 · §5.3.1 Table 30 · Table 32 · Nemotron 3 Nano, 2025, arXiv:2512.20848 §3.3 · Nemotron-Cascade 2, 2026, arXiv:2603.19220 · ' + ref('NVIDIA Nemotron 3 Super 기술 보고서', 'https://research.nvidia.com/labs/nemotron/files/NVIDIA-Nemotron-3-Super-Technical-Report.pdf') + ' §3.2.3. 막대는 Table 32의 일부 benchmark 평균, 50에서 자름.'),
    body: cardS({ x: 120, y: 352, w: 900, h: 588, d: .2, head: 'Olmo 3 Instruct DPO: 선호 신호별 평균 (같은 7B SFT)' }, sv(36, 80, 830, 340, g)
        + inner(36, 420, 828, 18, 'Think DPO 프롬프트 200,000 · Instruct DPO 259,922. chat · 다중 턴 쌍은 길이 차를 100 tokens 이내로 제한합니다(Delta Learning ⑤의 길이 편향). GPT-4o 대 GPT-3.5 쌍은 다중 턴의 마지막 턴에만 씁니다', 'b5 m'))
      + cardS({ x: 1040, y: 352, w: 760, h: 588, d: .35, cls: 'gl', head: 'Nemotron 3 계열 RLHF: 사람 선호로 학습한 GenRM' },
        NM.map((m, i) => inner(32, 80 + i * 120, 696, 20, m[0] + ' <span class="m">' + m[1] + '</span>', 'b8') + inner(32, 112 + i * 120, 696, 18, m[2], 'b5')).join('')
        + sep(448) + inner(32, 470, 696, 19, '<b class="g">그래서</b> 새 선호 데이터는 DPO용이면 delta가 큰 쌍으로, RL용이면 GenRM을 학습할 상업 허용 사람 선호로 만듭니다', 'b5')) });
}
/* 남은 문제: 후보는 ①과 ②만 한 줄씩 */
{
  const cc = (x, d, head, p1, p2, st, on) => cardS({ x, y: 532, w: 830, h: 408, d, head, cls: on ? 'gl' : '' },
    inner(30, 76, 770, 18, '<b>① 막힌 점</b>: ' + p1, 'b5') + inner(30, 186, 770, 18, '<b>② 핵심 통찰</b>: ' + p2, 'b5') + (st ? inner(30, 336, 770, 18, st, 'b5 m') : ''));
  const top = (html) => cardS({ x: 120, y: 352, w: 1680, h: 160, d: .15, head: '이어받는 한계' }, inner(40, 76, 1600, 19, html, 'b5'));
  slides.push({ part: 'p6', sub: '남은 문제 ① rubric을 어디서 뽑나', short: '남은 문제: rubric 출처',
    title: '남은 문제 하나는 rubric을 응답 · 큐레이션 질문에\n**기대지 않고 어디서 뽑느냐입니다**',
    cues: [],
    foot: foot('Rubrics from the Task, Verdicts from Evidence (ReVeR), 2026, arXiv:2610.18766 초록 · §1 · §2 · §3.5 · ARES: Automated Rubric Synthesis for Scalable LLM Reinforcement Learning, 2026, arXiv:2605.23454 §3.3.'),
    body: top('<b>RaR ⑤</b>: 프롬프트가 의학 · 과학 큐레이션 집합이라 규모를 넓히기 어렵습니다. <b>RubricHub ⑤</b>: rubric이 참조 응답에서 출발해 그 응답을 닮을 수 있습니다. <b>Skywork-Reward-V2</b>: 전체 점수 하나인 RM은 정답 없는 과제에서 믿기 어렵습니다(ReVeR가 예로 인용)')
      + cc(120, .3, 'ReVeR · 2026-10', '기존 rubric 방법은 관측된 응답 후보에서 기준을 뽑아 response-induced bias가 생깁니다(RubricHub를 참조 응답 기반 rubric으로 분류)', '지시만 보고 필수 hard rule과 등급 principle을 도출하고, 도구를 쓰는 judge가 응답마다 따로 판정하는 pointwise rubric RM을 만듭니다', '재료로 HelpSteer3 · UltraFeedback · Skywork-Reward 선호 데이터를 씀', 1)
      + cc(970, .4, 'ARES · 2026-05', 'RaR은 과학 · 의학 큐레이션 질문 집합에 기대 규모와 범위가 제한됩니다', '사전학습 문서에서 질문 · 답 · 질문별 가중 rubric을 함께 합성합니다', '10개 도메인 100K rubric 데이터') });
  slides.push({ part: 'p6', sub: '남은 문제 ② rubric 보상의 hacking', short: '남은 문제: hacking',
    title: '다른 하나는 rubric 보상이 hacking되고\n**항목 점수를 scalar 하나로 뭉개는 것입니다**',
    cues: [cue('글쓰기', '두 후보의 원문 판정은 12 Writing deck 서사 표에서 했고, 창작 쪽 맥락은 그 deck의 남은 문제 장에 있습니다')],
    foot: foot('Rubric Curriculum RL, 2026, arXiv:2611.06244 §1 · Fig. 1 · RISE-RL, 2026, arXiv:2608.09123 초록 · §1 · §4.'),
    body: top('<b>RaR ⑤</b>: 의학 · 과학만 검증했고, 집계 방식은 implicit · explicit 둘만 비교했으며 학습 중 hacking은 분석하지 않았습니다. <b>RubricHub ⑤</b>: 감점 기준이 RL에 잡음을 넣고 대형 grader에 기댑니다')
      + cc(120, .3, 'Rubric Curriculum RL · 2026-11', 'RaR식 rubric 보상은 creative writing에서 hacking되어 승률이 55~65%에서 일찍 포화하고, n-gram 반복 점수가 base 11.51보다 높은 13.58로 오릅니다', '같은 모델이 pairwise 선호로 judge를 맡고 rubric 항목을 curriculum으로 늘려, 새 데이터 · 사람 주석 · 더 강한 teacher 없이 학습합니다', 'Qwen3-4B 사람 평가 승률 70.5% (base 대비)', 1)
      + cc(970, .4, 'RISE-RL · 2026-08', 'Rubric-RL은 judge가 준 criterion 점수를 scalar 하나로 합쳐 진단 정보를 버리고, on-policy 탐색이 제한돼 계속 놓치는 항목을 겨냥하지 못합니다', '자주 놓친 rubric 항목으로 유도한 궤적 중 natural rollout보다 나은 것만 보조 목적으로 학습합니다', 'RubricHub 86,355 prompt로 Qwen3-14B CreativeWriting-V3 +6.0') });
  slides.push({ part: 'p6', sub: '남은 문제 ③ 판정을 보상으로', short: '남은 문제: 보상 형태',
    title: '마지막은 GenRM의 비교 판정과 전문가 판단을\n**RL이 쓸 보상 형태로 바꾸는 일입니다**',
    cues: [],
    foot: foot('RRC: Unlocking Generative Reward Models in LLM Reinforcement Learning via Ranking-Based Reward Construction, 2026, arXiv:2608.06310 초록 · Expert-Guided Rubrics as Dense Reward Signals for Reinforcement Learning in Non-Verifiable Domains, 2026, arXiv:2610.26932 §1.'),
    body: top('<b>채택 현황</b>: Nemotron 3는 두 응답을 비교하는 GenRM으로 RLHF를 합니다. <b>RLBFF ⑤</b>: GenRM은 ScalarRM보다 추론이 100배 넘게 느립니다. RLBFF의 한계를 문제로 삼은 뒤 논문은 아직 찾지 못했습니다')
      + cc(120, .3, 'RRC · 2026-08', 'GenRM은 비교로 판단하는데 기존 RL 알고리즘은 scalar 점수를 받아, 순위 판단을 잘하는 GenRM이 RL에서 잠재력을 내지 못합니다', '표집한 응답끼리의 순위(self-competitive)와 소수 참조 응답 대비 순위(anchor-guided)로 보상을 만듭니다', 'AlpacaEval2 35.8% → 41.3% · ArenaHardV2 8.0% → 11.2%', 1)
      + cc(970, .4, 'Expert-Guided Rubrics · 2026-10', '금융 검색 질의 재작성처럼 전문가 판단이 필요한 영역에서 이진 보상은 그룹 응답이 함께 성공 · 실패해 GRPO 학습이 멈춥니다', '소량 고정의 전문가 판단을 여러 성분의 dense 보상으로 바꿉니다', '보상 분산이 0이 아닌 그룹 44% (이진 보상 6.5%)') });
}

/* ---------- 마무리 ---------- */
slides.push({ part: 'end', plain: true, title: '마무리', short: '마무리', cues: [],
  body: el({ cls: 'end-t' }, '끝') });

/* 데이터 장마다 오른쪽 위에 축 띠를 붙인다 */
slides.forEach((sl) => { if (sl.ax) { sl.body += axBand(sl.ax); delete sl.ax; } });

window.DECK = { parts: PARTS, slides };
