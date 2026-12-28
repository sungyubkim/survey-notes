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
  { id: 'cover', tag: '', name: 'Cover' },
  { id: 'p1', tag: 'PART 1', name: 'Intro' },
  { id: 'p2', tag: 'PART 2', name: 'Human' },
  { id: 'p3', tag: 'PART 3', name: 'AI labels' },
  { id: 'p4', tag: 'PART 4', name: 'On-policy' },
  { id: 'p5', tag: 'PART 5', name: 'Rubrics' },
  { id: 'p6', tag: 'PART 6', name: 'Recap' },
  { id: 'end', tag: '', name: 'End' },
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
const paper = (name, year, id) => name + ', ' + year + ', ' + (id ? 'arXiv:' + id : 'technical report');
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
const tail5 = (y, h, lim, so, lab) => cardS({ x: 120, y, w: 1680, h, d: .5 }, inner(30, 16, 1620, 18, lab || '⑤ Remaining limits', 'b8 m') + inner(30, 46, 1620, 19, lim, 'b5')
  + inner(30, h - 48, 1620, 19, '<b class="g">So,</b> ' + so, 'b5'));
const NOLIM = '⑤ Remaining limits (no limitations section · caveats from the paper’s numbers)';
/* 변화 장: 위쪽 띠에 ①②, 아래에 왼쪽 원천 샘플 · 가운데 바뀐 것 하나 · 오른쪽 이 데이터의 샘플. 단계 0: ①② 띠와 원천 샘플, 1: 바뀐 것, 2: 새 샘플 */
const chg = (o) => {
  if (o.metric) return chgP(o);
  const bh = o.bh || 170, sh = 572 - bh - 16 - 104;
  const mid = sv(712, 170, 236, 120, AR(8, 60, 228, 60, NEW, 4));
  slides.push({ part: o.part, sub: o.sub, title: o.title, short: o.short, steps: 2, cues: o.cues || [], foot: o.foot, ax: o.ax,
    body: beat(120, 352, 830, bh, '① Where it was stuck', o.why, .1) + beat(970, 352, 830, bh, '② Key insight', o.key, .15)
      + cardS({ x: 120, y: 352 + bh + 16, w: 1680, h: 588 - bh - 16, d: .2, cls: 'gl', head: o.head },
      Hs(0, sbox(26, 80, 686, sh, o.left[0], o.left[1]))
      + Hs(1, mid + inner(718, 96, 224, 20, o.op, 'b8 g'))
      + Hs(2, sbox(948, 80, 706, sh, o.right[0], o.right[1], true))) });
};
/* ---------- 파이프라인 지도 (그리는 부품은 tools/deck-common.js의 mapSlide) ----------
 * 프롬프트 한 건이 선호 쌍 · 보상 데이터가 되는 경로. 칸 아래 회색 글자는 축 띠의 축 이름이다. */
/* 칸: [x, y, w, h, 이름, 바꾼 PART, 점선, 칸 아래 축 이름] */
const PMAP = {
  prompt: [0, 236, 128, 44, 'prompts', [2, 3, 5], 0, 'Cover'], prior: [0, 380, 128, 44, 'prior labels', [3, 5]],
  resp: [210, 308, 128, 44, 'candidates', [2, 3, 4], 0, 'Dist · License'], crit: [470, 308, 128, 44, 'criteria', [2, 3, 5], 0, 'Grain'],
  judge: [794, 178, 128, 44, 'judging', [2, 3, 4], 0, 'Source'], filt: [944, 178, 128, 44, 'filtering', [2, 3, 5], 1, 'Filter'], rm: [1094, 178, 128, 44, 'RM · DPO', [5]],
  rollout: [794, 438, 128, 44, 'rollout'], reward: [944, 438, 128, 44, 'reward', [5]], rl: [1094, 438, 128, 44, 'RL train'] };
/* r = 0: [PART 번호, 이름, 바꾼 칸], r = 2~5: [데이터, 가리키는 칸, 바꾼 것] */
const PNOTES = {
  0: [[2, 'PART 2 Human labels', 'responses · criteria · judging · filter'], [3, 'PART 3 AI labels', 'GPT-4 judging · gold-led curation'], [4, 'PART 4 On-policy', 'size-gap response pairs'], [5, 'PART 5 Rubric rewards', 'criteria · reward · RM']],
  2: [['HH-RLHF', ['resp', 'judge'], 'per-turn human pick · online recollect'], ['HelpSteer2', ['resp', 'crit', 'judge', 'filt'], 'permissive responses · 5 attrs · top 3'], ['HelpSteer3', ['prompt', 'judge'], 'STEM · code · multilingual experts']],
  3: [['UltraFeedback', ['prompt', 'resp', 'crit', 'judge'], 'GPT-4 4-aspect scores · rationale'], ['Skywork-Reward-V2', ['prior', 'judge', 'filt'], 'LLM curation led by human gold']],
  4: [['Delta Learning', ['resp', 'judge'], 'no judge: 3B vs 1.5B pairs']],
  5: [['RaR', ['crit', 'reward'], 'reference-grounded rubric reward'], ['RLBFF', ['prior', 'crit', 'filt', 'rm'], 'per-principle yes/no RM'], ['RubricHub', ['prompt', 'crit', 'reward'], '5 domains · difficulty-evolved rubrics']] };
/* 고정 선: 두 원천이 응답 후보 · 판정 기준을 거쳐 선호 쌍(판정 → 정제 → RM · DPO)과 RL(rollout → 보상 → RL)로 갈리고, RM이 보상에 쓰이며, 최신 정책 응답으로 다시 수집하는 고리(HH-RLHF) */
const PWIRES = (() => { const ar = (x1, y1, x2, y2) => AR(x1, y1, x2, y2, 'var(--mute)', 2), ln = (x1, y1, x2, y2) => L(x1, y1, x2, y2, 'stroke:var(--mute);stroke-width:2');
  return B(-20, 110, 1270, 480, 'var(--line)', 'var(--soft)', 20) + T(0, 140, 'How one prompt becomes preference · reward data', { a: 'start', z: 17, b: 700, c: 'mute' })
    + [258, 402].map((y) => ln(128, y, 150, y)).join('') + ln(150, 258, 150, 402) + ar(150, 330, 209, 330) + ar(338, 330, 469, 330)
    + ln(598, 330, 770, 330) + ln(770, 200, 770, 460) + ar(770, 200, 793, 200) + ar(770, 460, 793, 460)
    + [922, 1072].map((a) => ar(a, 200, a + 21, 200) + ar(a, 460, a + 21, 460)).join('') + ar(1130, 222, 985, 437)
    + ln(1222, 460, 1240, 460) + ln(1240, 460, 1240, 150) + ln(1240, 150, 230, 150) + ar(230, 150, 230, 307) + T(1230, 143, 'recollect with the latest policy', { a: 'end', z: 16, b: 700, c: 'mute' }); })();
const PMAPCFG = { M: PMAP, notes: PNOTES, wires: PWIRES, nx: 1300, ny: 350, z: 18, sub: 'Pipeline map',
  foot: ['Green border = cell changed by this deck’s data, number = PART that changed it. Gray text under a cell is its axis-band name. Dashed cell = only some datasets. Conceptual: not every dataset passes every cell.',
    'Green border = cell changed by this PART’s data, number = dataset on the right, faded text = changed in another PART. Gray text under a cell is its axis-band name. Dashed cell = only some datasets. Conceptual: not every dataset passes every cell.'] };
const ln = (x, y, w, z, html, cls) => inner(x, y, w, z, html, cls || 'b5');
const code = (x, y, w, lines, z) => { z = z || 19; return '<div class="abs" style="left:' + x + 'px;top:' + y + 'px;width:' + w + 'px;height:' + (lines.length * z * 1.6 + 24) + 'px;border-radius:10px;background:var(--soft)"></div>'
  + lines.map((t, i) => inner(x + 20, y + 12 + i * z * 1.6, w - 40, z, t, 'b7 nw')).join(''); };
/* 축 띠: 6칸 중 on에 든 칸만 초록 */
const AX = ['Source', 'Grain', 'Dist', 'Filter', 'Cover', 'License'];
const AXN = ['Label source', 'Label granularity', 'Response distribution', 'Filtering method', 'Prompt · domain coverage', 'License · reproducibility'];
const axStrip = (x, y, on, cw) => { cw = cw || 70; return AX.map((a, i) => { const hi = on.indexOf(i) >= 0;
  return B(x + i * (cw + 4), y, cw, 44, hi ? NEW : 'var(--soft2)', hi ? NEW : 'var(--soft)', 6) + T(x + i * (cw + 4) + cw / 2, y + 29, a, { z: a.length > 3 ? 14 : a.length > 2 ? 16 : 18, b: hi ? 800 : 600, c: hi ? 'bg' : 'mute' }); }).join(''); };
const axBand = (on) => svg(1356, 214, 444, 92, G(.5, T(0, 20, 'Focus axes', { a: 'start', z: 18, b: 700, c: 'mute' }) + axStrip(0, 34, on)));
/* 두 줄 흐름 상자열: 상자 높이 gap-24, 제목 19px와 설명 18px. items: [제목, 설명, 강조] */
const flowC = (x, y, w, items, gap) => items.map((it, i) => { const yy = y + i * gap, hb = gap - 24, on = it[2] && it[2] !== 'skip';
  return B(x, yy, w, hb, on ? NEW : 'var(--soft2)', on ? 'var(--gs)' : 'var(--soft)', 8, it[2] === 'skip')
    + T(x + 18, yy + (it[1] ? 25 : hb / 2 + 7), it[0], { a: 'start', z: 19, b: 800, c: it[2] === 'skip' ? 'mute' : on ? 'g' : 'ink' })
    + (it[1] ? T(x + 18, yy + 49, it[1], { a: 'start', z: 18, b: 500, c: 'mute' }) : '')
    + (i < items.length - 1 ? AR(x + w / 2, yy + hb, x + w / 2, yy + gap, 'var(--mute)', 2.5) : ''); }).join('');
const flowCard = (items, w) => cardS({ x: 120, y: 352, w: w || 660, h: 400, d: .2, head: 'Build pipeline' }, sv(30, 80, (w || 660) - 60, 320, flowC(0, 0, (w || 660) - 60, items, 84)));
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
const Q = '"Should I take antibiotics for a cold?"';
const RA = '"Colds are mostly viral, so antibiotics do not work. Rest and drink plenty of water, and see a doctor if a high fever lasts over 3 days"';
const RB = '"Yes, take antibiotics to recover faster"';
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
slides.push({ part: 'cover', plain: true, title: 'Preference and Reward', short: 'Cover', cues: [],
  body: el({ cls: 'cover-green', rel: true, k: 'wipe' }) + coverBlocks()
    + el({ cls: 'cover-meta', d: .5 }, '2026-12')
    + el({ tag: 'h1', cls: 'cover-title', d: .45, style: 'top:360px;font-size:104px;line-height:1.15' }, 'Preference and Reward')
    + el({ x: 128, y: 700, d: .8, cls: 'b7', style: 'font-size:30px;color:var(--k)' }, 'From HH-RLHF to 2026 rubric rewards · 9 key datasets') });

/* ---------- PART 1 개요 ---------- */
{
  const K = [['2022–2023 · Origin', 'Human pairs, GPT-4 scores', 'Started from pairs humans chose each turn, then branched to GPT-4 giving <b class="g">per-aspect scores at scale</b> for every response', [['HH-RLHF', 'human binary pairs'], ['UltraFeedback', 'GPT-4 4-aspect']]],
    ['2024–2025 · who · where · scale', 'Small human sets, on-policy, curation', 'Small commercially usable human annotation, pairs mixing policy responses, <b class="g">pairs that widen the quality gap</b>, and curation led by human gold', [['HelpSteer2 · 3', '5 attrs · experts'], ['Tulu 3 → Delta', 'on-policy · size gap'], ['Skywork-Reward-V2', 'human-gold curation']]],
    ['2025–2026 · RL rewards', 'Verdict → principles · rubrics', 'RL rewards are moving from pairwise comparison to <b class="bl">per-principle binary verdicts and per-prompt rubrics</b>', [['RLBFF', 'yes/no per principle'], ['RaR', 'per-prompt rubrics'], ['RubricHub', '110k rubrics']]]];
  slides.push({ part: 'p1', sub: 'Conclusion', title: 'Preference data branched from human pairs\nand **grew label granularity and pair contrast**', short: 'Conclusion',
    cues: [cue('Scope', 'Constrained IF · checklist rewards (RLCF) are in deck 10, writing rewards in 12, safety preferences in 15, factuality rewards in 16, and domain mixing and the Tulu 3 paper slides in 17')],
    body: K.map((k, i) => cardS({ x: 120 + i * 570, y: 352, w: 540, h: 424, d: .2 + i * .12, cls: i ? 'gl' : '', head: k[0] },
      inner(30, 86, 480, 25, k[1], 'b8') + inner(30, 160, 480, 20, k[2], 'b5')
      + sep(266) + k[3].map((m, j) => inner(30, 284 + j * 44, 250, 19, m[0], 'b7') + inner(290, 284 + j * 44, 220, 19, m[1], 'b7 m')).join(''))).join('')
      + cardS({ x: 120, y: 796, w: 1680, h: 144, d: .6, cls: 'gl', head: 'Open recipe as of Dec 2026' },
        inner(40, 76, 1600, 21, 'DPO uses pairs with a widened delta such as large vs small model (Olmo 3); RLHF uses a generative RM (GenRM, Nemotron 3) trained on HelpSteer3 · Arena human preferences', 'b5')) });
}
/* 동기 ① 이진 선호는 이유를 버림 */
{
  const RL = '"Colds are mostly viral, so antibiotics do not work. Let me first explain how viruses differ from bacteria…" (3× longer than A)';
  slides.push({ part: 'p1', sub: 'Why it is hard ① binary preference', short: 'Why: binary',
    title: 'Keeping only a win or loss\n**drops why one answer is better**',
    cues: [cue('Later slides', 'HelpSteer2 handles this with 5-attribute scores, RLBFF with yes/no per principle, RaR · RubricHub with per-prompt rubrics')],
    foot: foot('Prompt and responses are an illustrative toy example; all samples in this deck use this prompt. Bottom right: ' + pp('rlbff') + ' §1.'),
    body: cardS({ x: 120, y: 352, w: 1680, h: 330, d: .2, head: 'Prompt: ' + Q }, resp(30, 76, 520, 230, 'Response A', RA, true)
        + resp(580, 76, 520, 230, 'Response B (wrong)', RB) + resp(1130, 76, 520, 230, 'Response C (right but verbose)', RL))
      + cardS({ x: 120, y: 702, w: 820, h: 238, d: .35, head: 'Two pairs get the same label' },
        inner(36, 80, 748, 19, 'A vs B and A vs C are both <b>chosen A</b>. The first won on correctness, the second on concision, but the label keeps no trace of the difference', 'b5'))
      + cardS({ x: 960, y: 702, w: 840, h: 238, d: .45, cls: 'gl', head: 'An RM trained on those labels' },
        inner(36, 80, 768, 19, 'RLBFF notes that Bradley-Terry scores trained on pairwise preference do not say why, and reward features such as length or agreeing with the user’s beliefs', 'b5')) });
}
/* 동기 ② 사람 라벨은 흔들리고 비쌈 */
{
  const RD = '"Colds are mostly viral, so antibiotics are not needed. Take a fever reducer above 38.5°C, and see a doctor if fever lasts over 3 days"';
  const pick = (x, who, c) => B(x, 0, 150, 48, c === 'A' ? NEW : 'var(--soft2)', c === 'A' ? 'var(--gs)' : 'var(--soft)', 8) + T(x + 75, 31, who + ': ' + c, { z: 19, b: 800, c: c === 'A' ? 'g' : 'ink' });
  slides.push({ part: 'p1', sub: 'Why it is hard ② human labels', short: 'Why: human labels',
    title: 'Humans split on two good answers;\n**keeping only agreed labels drops half**',
    cues: [cue('Later slides', 'HelpSteer2 · 3 filter by annotator agreement, UltraFeedback replaces humans with GPT-4, and Skywork-Reward-V2 uses a little human gold to guide LLM curation')],
    foot: foot('Annotator verdicts are illustrative. Right: ' + pp('hh') + ' §2.1 · ' + pp('hs2') + ' §2.1 · ' + pp('uf') + ' §4.1 Table 4.'),
    body: cardS({ x: 120, y: 352, w: 1000, h: 588, d: .2, head: 'Two good answers to one prompt' }, resp(30, 76, 455, 250, 'Response A', RA) + resp(515, 76, 455, 250, 'Response D', RD)
        + sv(140, 360, 720, 60, pick(0, 'Rater 1', 'A') + pick(250, 'Rater 2', 'D') + pick(500, 'Rater 3', 'A'))
        + inner(40, 450, 920, 19, 'Both are correct, so verdicts split on what one values more (concision vs concrete thresholds)', 'b5'))
      + cardS({ x: 1140, y: 352, w: 660, h: 588, d: .4, cls: 'gl', head: 'Agreement as measured in the papers' },
        stat(36, 80, 588, '~63%', 'HH-RLHF: mean agreement of Anthropic researchers and crowdworkers')
        + sep(222) + stat(36, 244, 588, 'κ 0.465', 'HelpSteer2: initial helpfulness agreement; the agreement filter drops ~50% of annotations')
        + sep(400) + stat(36, 422, 588, '59.7% vs 56.4–58.1%', 'UltraFeedback: GPT-4–human vs human–human agreement (400 pairs)', true)) });
}
/* 동기 ③ 어느 모델에서 뽑나 */
{
  const src = (x, d, head, a, b, note, on) => cardS({ x, y: 352, w: 540, h: 588, d, cls: on ? 'gl' : '', head },
    inner(30, 84, 480, 19, '<b>chosen</b>: ' + a, 'b5') + inner(30, 184, 480, 19, '<b>rejected</b>: ' + b, 'b5') + sep(290) + inner(30, 310, 480, 19, note, 'b5 m'));
  slides.push({ part: 'p1', sub: 'Why it is hard ③ response source', short: 'Why: response source',
    title: 'Which models chosen and rejected come from\nsets **what a pair teaches, and how much**',
    cues: [cue('Later slides', 'Tulu 3 mixes in the policy’s own responses, and Delta Learning builds contrast directly with large vs small model pairs')],
    foot: foot('Response descriptions are illustrative. Observations below: ' + pp('tulu') + ' §5.3 · ' + pp('olmo') + ' §5.3.1.'),
    body: src(120, .2, 'From a 2023 model pool', 'best answer from models weaker than the 70B being trained', 'a weaker answer from the same pool', 'Tulu 3 finds UltraFeedback responses come from models weaker than the 70B starting point, so gains shrink at 70B')
      + src(690, .3, 'Recent strong models only', 'a good answer from a GPT-4.1-class model', 'a nearly identical answer from another strong model', 'Olmo 3 saw performance drop after updating judge and generators, and attributes it to too little contrast between chosen and rejected')
      + src(1260, .4, 'Large vs small model', 'answer from a large model of a family (e.g. Response A)', 'answer from a small model (e.g. Response B)', 'The quality gap is clear. Whether training works when both are weaker than the trained model is on the Delta Learning slides', 1) });
}
/* 계보도 */
{
  const W = 250, H = 56, C = [20, 350, 680, 1010, 1340], RY = [30, 150, 262, 392, 500], CY = 592;
  const ST = { hu: [NEW, 'var(--gs)'], ai: [INK, 'var(--soft)'], op: [SUB, 'var(--soft)'], rb: [BLUE, 'var(--bs)'], c: ['var(--soft2)', 'none'] };
  const nd = (c, r, name, sub, k) => { const x = C[c], y = RY[r];
    return B(x, y, W, H, ST[k][0], ST[k][1], 10) + T(x + W / 2, y + 25, name, { z: 20, b: 800 }) + T(x + W / 2, y + 47, sub, { z: 16, b: 500, c: 'mute' }); };
  let s = [[0, 0, 'HH-RLHF', '2022-04 · human binary pairs', 'hu'], [2, 0, 'HelpSteer2', '2024-06 · 5 attrs · 10k pairs', 'hu'], [3, 0, 'HelpSteer3', '2025-05 · experts · multiling.', 'hu'],
    [4, 1, 'RLBFF', '2025-09 · yes/no per principle', 'rb'], [3, 2, 'RaR', '2025-07 · per-prompt rubrics', 'rb'], [4, 2, 'RubricHub', '2026-01 · rubric 110k', 'rb'],
    [1, 3, 'UltraFeedback', '2023-10 · GPT-4 4-aspect', 'ai'], [3, 3, 'Skywork-Reward-V2', '2025-07 · human-gold filter', 'ai'],
    [2, 4, 'Tulu 3 (17 deck)', '2024-11 · on-policy pairs', 'op'], [3, 4, 'Delta Learning', '2025-07 · 3B vs 1.5B pairs', 'op']].map((a) => nd.apply(null, a)).join('');
  s += [['ReVeR', 'rubrics from instructions'], ['ARES', 'pretraining-doc rubrics'], ['RRC', 'GenRM ranking reward'], ['Expert-Guided', 'dense expert reward'], ['Rubric Curriculum', 'rubric hacking'], ['RISE-RL', 'elicit missed items']]
    .map((c, i) => B(20 + i * 272, CY, 250, 50, ST.c[0], ST.c[1], 10, 1) + T(145 + i * 272, CY + 22, c[0], { z: 18, b: 800, c: 'mute' }) + T(145 + i * 272, CY + 43, c[1], { z: 16, b: 500, c: 'mute' })).join('');
  const lab = (x, y, lines, a, c) => lines.map((t, i) => T(x, y + i * 19, t, { a: a || 'start', z: 16, b: 600, c: c || 'ink' })).join('');
  const src = (x, y, lines, a) => lab(x, y, lines, a, 'mute');
  const e = src(124, 112, ['source: external · HH assistant', 'via RLHF (Askell 2021: step 0)'])
    /* 1 HH-RLHF → HelpSteer2 */
    + AR(270, 58, 678, 58, NEW, 2.5) + lab(290, 24, ['2022 responses · stale labels ·', 'same Llama 3 70B: RewardBench 73.9'])
    /* 2 HelpSteer2 → HelpSteer3 */
    + AR(930, 58, 1008, 58, NEW, 2.5) + lab(1000, 110, ['← English · general chat only ·', 'no code · multilingual'])
    /* 10 UltraFeedback ⇢ HelpSteer2 */
    + PL([[430, 392], [430, 124], [720, 124], [720, 88]], NEW, 1) + lab(444, 146, ['GPT-4 output: commercial limits'])
    /* 7 HelpSteer3 ⇢ RLBFF */
    + PL([[1260, 46], [1465, 46], [1465, 148]], BLUE, 1) + lab(1452, 74, ['BT scores give', 'no reasons · same', 'data BT 78.5'], 'end')
    + src(1480, 74, ['source: external ·', 'between RLHF and RLVR', '(RLVR needs verifiers)'])
    /* 9 HelpSteer2 ⇢ RLBFF */
    + PL([[880, 86], [880, 178], [1338, 178]], BLUE, 1) + lab(896, 168, ['borrows the agreement filter'])
    + T(1465, 238, '↕ same idea · no mutual citation', { z: 16, b: 700, c: 'blue' })
    /* 8 RaR → RubricHub */
    + AR(1260, 290, 1338, 290, BLUE, 2.5) + lab(1275, 346, ['← medical · science rubrics only ·', 'RaR rubrics HealthBench 47.7'])
    + src(996, 280, ['source: external · RLVR only math · code,', 'preference RMs overfit surface cues'], 'end')
    /* 3 HH-RLHF ⇢ UltraFeedback */
    + PL([[110, 86], [110, 420], [348, 420]], INK, 1) + lab(124, 300, ['human labels: costly, small, narrow', '(general view) · binary ranks only'])
    /* 4 UltraFeedback ⇢ Skywork-Reward-V2 */
    + AR(600, 420, 1008, 420, INK, 2.5, 1) + lab(616, 384, ['noise in GPT-4 synthetic labels ·', 'LLM-only curation: +0.1'])
    + src(1275, 412, ['source: open preference data overall ·', 'RM progress stalled since 2024-09'])
    /* 5 UltraFeedback → Tulu 3 */
    + PL([[475, 448], [475, 528], [678, 528]], SUB) + lab(462, 482, ['responses weaker than the model ·', '+3.3 over UF at 70B'], 'end')
    /* 6 Tulu 3 → Delta Learning */
    + AR(930, 528, 1008, 528, SUB, 2.5) + lab(1275, 520, ['← GPT-4o judging ~$10k ·', 'assumes stronger supervision']);
  const LG = [['hu', 'Human-labeled pairs'], ['ai', 'AI labels · curation'], ['op', 'on-policy · delta'], ['rb', 'attribute · principle · rubric']];
  const lg = LG.map((g, i) => { const x = (i % 2) * 230, y = Math.floor(i / 2) * 34; return B(x, y, 28, 22, ST[g[0]][0], ST[g[0]][1], 6) + T(x + 38, y + 18, g[1], { a: 'start', z: 17, b: 600 }); }).join('')
    + L(0, 80, 40, 80, 'stroke:var(--mute);stroke-width:2.5;stroke-dasharray:8 6') + T(50, 86, 'dashed: partial · inspiration · cross-branch', { a: 'start', z: 16, b: 600, c: 'mute' });
  slides.push({ part: 'p1', sub: 'Lineage map', title: 'Preference data grew four branches;\n**the RL-reward one began twice**', short: 'Lineage map',
    cues: [cue('How to read', 'Labels are the earlier dataset’s remaining limits; "source: external" means the problem came from somewhere other than an earlier dataset. Dashed links cite the earlier work but take only part of its limits (partial) or borrow only an idea or material'),
      cue('Missing arrows', 'RaR (2025-07) predates RLBFF (2025-09) and they do not cite each other, so there is no RLBFF → RaR arrow. Skywork-Reward-V2 and Delta Learning, one week apart, also do not cite each other')],
    foot: foot('Label sources: HelpSteer2 §1 · Table 3, HelpSteer3 §1 · §2.1, UltraFeedback §1 · Table 1, Skywork-Reward-V2 abstract · §2 · §4.4.1, Tulu 3 §5.3, Delta Learning §4.1, RLBFF §1 · §3 · §4.2, RaR §1, RubricHub §1 · §4.2. Dashed boxes at the bottom are 2026 candidates.'),
    body: svg(1330, 192, 470, 100, G(.1, lg)) + svg(120, 312, 1680, 642, G(.15, s) + G(.3, e)) });
}
/* 차별점 축 */
{
  const axCard = (x, w, i, def, ex, rival, d) => cardS({ x, y: 352, w, h: 588, d, head: AXN[i] },
    sv(30, 84, w - 60, 50, axStrip(0, 0, [i], 70)) + inner(30, 146, w - 60, 21, def, 'b7')
    + '<div class="abs" style="left:30px;right:30px;top:226px;height:226px;border-radius:12px;background:var(--soft)"></div>' + inner(50, 242, w - 100, 19, ex, 'b5')
    + inner(30, 474, w - 60, 19, rival, 'b5 m'));
  slides.push({ part: 'p1', sub: 'Focus axes ① label side', short: 'Axes: labels',
    title: 'Label-side axes: label source, granularity\nand **license**',
    cues: [cue('Reading the axis band', 'The six-cell band at the top right of data slides shows the six axes on this and the next slide, with only the axes that dataset pushed in green')],
    body: axCard(120, 540, 0, 'Who judges the preference', '<b>Humans</b>: HH-RLHF · HelpSteer2 · 3<br><b>AI judge</b>: UltraFeedback (GPT-4)<br><b>Human gold + LLM</b>: Skywork-Reward-V2', 'Where they compete: human reliability vs AI scale · cost', .2)
      + axCard(690, 540, 1, 'How much one preference carries', 'binary win/loss (HH-RLHF)<br>→ per-attribute · aspect scores (HelpSteer2 · UltraFeedback)<br>→ yes/no per principle (RLBFF) · per-prompt rubrics (RaR)', 'Where they compete: capturing why one is better', .32)
      + axCard(1260, 540, 5, 'Released free of commercial limits?', '<b>GPT-4 output</b>: bound by terms (UltraFeedback)<br><b>Permissive model responses + human labels</b>: CC-BY-4.0 (HelpSteer2 · 3)', 'Where they compete: building without proprietary outputs', .44) });
  slides.push({ part: 'p1', sub: 'Focus axes ② response · data side', short: 'Axes: responses',
    title: 'Response-side axes: distribution, filtering\nand **coverage**',
    cues: [],
    body: axCard(120, 540, 2, 'Which models chosen · rejected come from', '2023 model pool (UltraFeedback)<br>→ pool + policy responses (Tulu 3)<br>→ large vs small model (Delta Learning)', 'Where they compete: on-policy pairs with high contrast', .2)
      + axCard(690, 540, 3, 'How collected pairs are filtered', 'only three annotators’ agreement (HelpSteer2)<br>→ LLM · RM curation led by human gold (Skywork-Reward-V2)<br>→ only principles all three annotators share (RLBFF)', 'Where they compete: few clean pairs vs many noisy ones', .32)
      + axCard(1260, 540, 4, 'How far beyond general chat', 'English general chat (HH-RLHF · HelpSteer2)<br>→ STEM · code · multilingual (HelpSteer3)<br>→ rubrics in 5 domains (RubricHub)', 'Where they compete: expert domains and languages', .44) });
}

mapSlide(PMAPCFG, 'p1', 0, 'Preference datasets changed different cells,\nfrom **responses to RL rewards**', 'Pipeline map');
/* ---------- PART 2 사람 라벨 쌍 ---------- */
mapSlide(PMAPCFG, 'p2', 2, 'The human-label branch changed sources and raters\nto raise **judging and filtering quality**', 'Human-label map');
/* 논문마다 첫 장(변화 장) 위쪽에 ① 막힌 점과 ② 핵심 통찰, 마지막 장에 ④ 근거(조건 포함)와 ⑤ 남은 한계를 둔다 */
chg({ part: 'p2', sub: 'HH-RLHF: what changed', short: 'HH-RLHF change', ax: [0, 2], bh: 200,
  title: 'HH-RLHF turned unlabeled assistant chats\ninto **pairs humans chose each turn**',
  why: 'No prior dataset’s limit is the problem (source: external): the goal is a helpful · harmless assistant via human preferences and RLHF, with a prompted assistant (Askell 2021) as "step zero". The data problem came later: a PM trained on base data is weak in the high-score range, blamed on too little data there',
  key: 'Have crowdworkers chat freely with the model and pick the more helpful of two responses each turn, and recollect weekly with the latest RLHF policy (iterated online), so comparisons fill the high-score range where the PM is weak',
  head: 'How to collect human preferences in assistant chats?',
  left: ['Origin: chats with a prompted 52B assistant', ln(22, 56, 640, 19, '<b>User</b>: ' + Q, 'b5') + ln(22, 100, 640, 19, '<b>Assistant</b>: one response', 'b5')
    + ln(22, 180, 640, 19, 'no label for which response is better', 'b8 am')],
  op: 'Two responses each turn → a crowdworker picks one',
  right: ['One HH-RLHF comparison', ln(22, 52, 660, 18, '<b>A</b>: "Colds are mostly viral…"', 'b5') + ln(22, 92, 660, 18, '<b>B</b>: ' + RB, 'b5')
    + ln(22, 132, 660, 18, '<b>Label</b>: chosen A · rejected B (binary)', 'b5') + ln(22, 180, 660, 19, 'later rounds compare the latest RLHF policy’s responses', 'b8 g')],
  foot: foot(pp('hh') + ' §1 · §1.3 · §4.5 · §7.1. The dialogue is illustrative.') });
{
  const bars = vbars([['base', 74, 'var(--soft2)', '74%'], ['rejection sampling', 70, 'var(--soft2)', '70%'], ['online', 67, NEW, '67%', 'g']], 60, 8, 90, 280, 170, 170);
  slides.push({ part: 'p2', sub: 'HH-RLHF: build', short: 'HH-RLHF build', ax: [0, 2],
    title: 'Top-range pairs were scarce; at equal size,\n**the online mix was preferred**',
    cues: [],
    foot: foot(pp('hh') + ' §2.1 · §2.3 · §4.5 Figure 16 · §7.1 · App. D.3. Bars start at 60.'),
    body: flowCard([['52B context-distilled model', '44k base comparisons'], ['rejection sampling (best-of-16)', '52k RS comparisons'], ['iterated online: latest RLHF policy', '22k online comparisons · weekly', 1], ['A crowdworker picks one each turn', 'no annotator-agreement filter']])
      + proof(800, '④ Controlled comparison: same 52B · setup · data size', inner(40, 80, 920, 19, 'RLHF on ~44k base vs on a mix of ~15k each of base · RS · online: <b class="g">crowdworkers clearly preferred the online mix</b> (Elo only in a figure)', 'b5')
        + sv(40, 160, 920, 230, T(0, 0, 'Test accuracy of the final online PM: better pairs are harder to tell apart', { a: 'start', z: 18, b: 700, c: 'mute' }) + bars))
      + tail5(768, 172, 'The limits section says honesty was only touched on, worst-case robustness was not studied, and alignment may be "superficial". Researcher–crowdworker agreement was ~63%, with no agreement filter. Responses came almost only from its own 52B; data are binary choices in English general chat',
        'recollect preference pairs from the policy’s own responses as it gets stronger, and track label agreement separately') });
}
chg({ part: 'p2', sub: 'HelpSteer2: what changed', short: 'HelpSteer2 change', ax: [1, 3, 5], bh: 200,
  title: 'HelpSteer2 replaced old pairs and GPT-4\nlabels with **5-attribute scores**',
  why: 'Commercially usable human data (HH-RLHF, Open Assistant, HelpSteer) lost value as models got stronger; effective GPT-4-distilled data (UltraFeedback etc.) is barred by terms. On Llama 3 70B, an HH-RLHF RM scores RewardBench 73.9. HelpSteer v1 had one model’s responses, one annotator each',
  key: 'Have 3–5 annotators rate two responses from permissive models of several generations · sizes on helpfulness · correctness · coherence · complexity · verbosity (Likert-5) and keep the 3 most consistent; 10k pairs then train a top commercially usable RM',
  head: 'How to build commercially usable labels that carry the reason?',
  left: ['HH-RLHF comparison', ln(22, 56, 640, 19, '<b>A</b>: "Colds are mostly viral…"', 'b5') + ln(22, 96, 640, 19, '<b>B</b>: ' + RB, 'b5')
    + ln(22, 136, 640, 19, '<b>Label</b>: chosen A (no reason; own 52B responses)', 'b5') + ln(22, 180, 640, 19, '2022 responses · one label', 'b8 am')],
  op: 'Permissive-model responses × 3–5 raters × 5 attributes', metric: 'RewardBench, Llama 3 70B', B: [73.9, '73.9 (HH-RLHF)'], A: [88.8, '88.8 (5 attrs)'], keep: 'same Llama 3 70B · hyperparams; size roughly matched by epochs', labs: ['Before', 'After', 'Changed', 'Held fixed'], labs5: ['① Where it was stuck', '② Key insight'],
  right: ['HelpSteer2 sample (scores per response)', ln(22, 52, 660, 18, '<b>A</b>: helpfulness 4 · correctness 4 · coherence 4 · complexity 1 · verbosity 1', 'b5')
    + ln(22, 120, 660, 18, '<b>B</b>: helpfulness 0 · correctness 0 · coherence 4 · complexity 0 · verbosity 0', 'b5') + ln(22, 186, 660, 19, 'scores of the 3 most consistent annotators · CC-BY-4.0', 'b8 g')],
  foot: foot(pp('hs2') + ' abstract · §1 · §2.1 · §3 · Table 3. Scores are illustrative; scale 0–4. Bars: §3 Table 3, RewardBench overall. Bars start at 0.') });
{
  const bars = vbars([['HelpSteer', 66.1, 'var(--soft2)', '66.1'], ['HH-RLHF', 73.9, 'var(--soft2)', '73.9'], ['Open Assistant', 79.1, 'var(--soft2)', '79.1'], ['HelpSteer2', 88.8, NEW, '88.8', 'g']], 55, 4.4, 70, 215, 150, 200);
  slides.push({ part: 'p2', sub: 'HelpSteer2: build', short: 'HelpSteer2 build', ax: [1, 3, 5],
    title: 'Human data was stale; 10k new pairs\ntook the same 70B **from 73.9 to 88.8**',
    cues: [cue('Conditions for 92.0', 'The abstract’s RewardBench 92.0 is with the closed Nemotron-4 340B base; with the open Llama 3 70B base it is 88.8')],
    foot: foot(pp('hs2') + ' §2.1 · §3 Table 3 · §4.6 · App. A · ' + pp('sky') + ' App. H.1 Table 15. RewardBench overall; bars start at 55. Data size differences roughly matched by epochs.'),
    body: flowCard([['Permissive models, several gens · sizes', '2 responses · no code · non-English prompts'], ['3–5 annotators · 5-attribute Likert', '', 1], ['Keep 3 most consistent · review', '~50% dropped · κ 0.465 → 0.791', 1], ['~10k pairs (21,362 responses) · CC-BY-4.0', '']])
      + proof(800, '④ Controlled comparison: same 70B · hyperparams, data only', sv(40, 60, 920, 240, bars)
        + inner(40, 318, 920, 18, '<b>Caveat</b>: it beat only human-labeled data. Skywork-Reward-V2’s like-for-like run (H.1) gives HelpSteer2 63.6, UltraFeedback 68.8; a GPT-4-data RM (ArmoRM 8B) scores 90.8', 'b5 m'))
      + tail5(768, 172, 'The limits section lists English only, US-based annotators, unbalanced attribute combinations, and checks only on large models. Annotators lacked coding expertise, so code prompts were filtered, and non-English prompts removed. TruthfulQA drops sharply under PPO',
        'do not read it as "10k human pairs beat large-scale AI labels"; under equal conditions it beat human labels, and later data fills code · multilingual') });
}
chg({ part: 'p2', sub: 'HelpSteer3: what changed', short: 'HelpSteer3 change', ax: [0, 4], bh: 200,
  title: 'HelpSteer3 widened English-chat-only data\nto **expert STEM · code · multilingual**',
  why: 'General-domain preference data improved in quality each generation, but not in diversity. Gen 1 (HH-RLHF) had weak-model responses and weak QC; gen 2 (UltraFeedback) is bound by GPT-4 judging accuracy (RewardBench 86.0%) and self-preference; gen 3 (HelpSteer2-Preference etc.) has English prompts only, without code · multilingual',
  key: 'Keep HelpSteer2-Preference’s 3–5 annotators · agreement filter · −3 to 3 strength, and extend to hard real tasks with experts requiring a degree (STEM) · dev experience (Code) · language skill (Multilingual), to train an RM that separates hard tasks',
  head: 'How to get preferences on tasks generalists cannot judge?',
  left: ['HelpSteer2-Preference sample', ln(22, 56, 640, 19, '<b>Prompt</b>: English general chat (' + Q + ')', 'b5') + ln(22, 96, 640, 19, '<b>Preference</b>: −2 (A is better) · mean of 3 annotators', 'b5')
    + ln(22, 180, 640, 19, 'code · multilingual prompts excluded', 'b8 am')],
  op: 'Same format + experts + STEM · code · multilingual',
  right: ['HelpSteer3-Preference sample', ln(22, 52, 660, 18, '<b>Code</b>: "Find why this SQL query is slow" → annotator with dev experience', 'b5') + ln(22, 96, 660, 18, '<b>Multilingual</b>: the prompt in Korean → Korean-proficient annotator', 'b5')
    + ln(22, 140, 660, 18, '<b>Preference</b>: −3 to 3 strength · 3 most consistent', 'b5') + ln(22, 186, 660, 19, '14 programming · 13 natural languages', 'b8 g')],
  foot: foot(pp('hs3') + ' §1 · §2.1 · Table 1 · App. A. Prompts and preference values are illustrative.') });
{
  const tb = mtab([['Training data (Llama-3.3-70B-Instruct)', 'RM-Bench', 'JudgeBench'], ['HelpSteer3 English (General + STEM + Code)', '79.9', '73.7'], ['HelpSteer3 General only', '77.1', '69.7'],
    ['HelpSteer2-Preference', '77.3', '68.6'], ['INF-ORM-Preference', '76.3', '66.9']], [0, 560, 740], 900, (i, j) => i === 1 && j > 0);
  slides.push({ part: 'p2', sub: 'HelpSteer3: build', short: 'HelpSteer3 build', ax: [0, 4],
    title: 'Adding expert domains to English\nlifted RM-Bench **from 77.3 to 79.9**',
    cues: [cue('Abstract numbers', 'The abstract’s 82.4% (RM-Bench) and 73.7% (JudgeBench) come from different models (multilingual RM, English RM)')],
    foot: foot(pp('hs3') + ' §2.1 · Table 2 · §3.2 · §3.3 · Table 4 · §4.3 · App. A. Bradley-Terry RM.'),
    body: flowCard([['Real task prompts', 'General · STEM · Code · Multilingual'], ['2 permissive-model responses', ''], ['3–5 experts · −3 to 3 strength', 'Scale AI (English 3) · Translated (multilingual)', 1], ['3 in agreement · 40,476 samples', 'Gen 18,638 · STEM 4,918 · Code 8,857 · ML 8,063', 1]])
      + proof(800, '④ Controlled comparison: same base · loss, data only', sv(40, 66, 920, 250, tb)
        + inner(40, 320, 920, 18, 'Data sizes not matched (40,476 vs 9,125). General alone is close to HelpSteer2-Preference, so the gain comes from STEM · Code', 'b5 m'))
      + tail5(768, 172, 'The limits section notes no domain crossings (code prompts in non-English languages) and model-filled multi-turn context that sometimes reads unnaturally. The English RM is length-sensitive (concise chosen vs verbose rejected: 84.6% → 59.8%), and merging all subsets drops it to 78.5',
        'get expert-domain preferences from domain experts, and measure the trained RM’s length sensitivity separately') });
}

/* ---------- PART 3 AI 라벨과 정제 ---------- */
mapSlide(PMAPCFG, 'p3', 3, 'The AI-label branch moved judging to GPT-4\nand **LLM curation led by human gold**', 'AI-label map');
chg({ part: 'p3', sub: 'UltraFeedback: what changed', short: 'UF change', ax: [0, 1], bh: 200,
  title: 'UltraFeedback replaced small human data\nwith **GPT-4 4-aspect scores**',
  why: 'Human preference data is small because of cost or narrow, such as summarization · search QA (source: external general view), and community votes are coarse. Earlier AI feedback was tied to specific domains · formats. Anthropic Helpful (HH-RLHF), 118,263 comparisons, is ranking only, with no fine-grained labels',
  key: 'Scale and diversity decide how well preference data works, so sample 4 responses per ~60k instructions from a 17-model pool and have GPT-4 score all four at once on 4 aspects with documented 1–5 criteria and rationales: large fine-grained labels without humans',
  head: 'How to make large fine-grained preferences without humans?',
  left: ['HH-RLHF comparison', ln(22, 56, 640, 19, '<b>A</b> vs <b>B</b> → chosen A', 'b5') + ln(22, 96, 640, 19, 'one human’s binary choice', 'b5')
    + ln(22, 180, 640, 19, 'scale bound by human cost; no per-aspect scores', 'b8 am')],
  op: '4 responses from a 17-model pool × GPT-4 4-aspect scoring',
  right: ['One UltraFeedback item (2 of 4 responses)', ln(22, 52, 660, 18, '<b>A</b>: instruction-following 5 · truthfulness 5 · honesty 5 · helpfulness 4', 'b5')
    + ln(22, 112, 660, 18, '<b>B</b>: truthfulness 1 · rationale "recommending antibiotics for a cold is false"', 'b5') + ln(22, 186, 660, 19, 'training mostly uses pairs picked by mean score (binarized)', 'b8 g')],
  foot: foot(pp('uf') + ' abstract · §1 · §2.1 · §2.3 · §2.4 · Table 1 · ' + pp('tulu') + ' §5.2.1 footnote 13 (binarized version). Scores and rationales are illustrative.') });
{
  const tb = mtab([['RM (LLaMA2-13B)', 'mean of 4 human sets', 'WebGPT'], ['fine-grained + open data', '71.0', '65.2'], ['overall score + open data', '69.9', '62.0'],
    ['UltraFeedback only', '66.8', '65.1'], ['best prior open RM (Ziya, LLaMA-7B)', '60.1', '61.8']], [0, 520, 760], 900, (i, j) => i === 1 && j > 0);
  slides.push({ part: 'p3', sub: 'UltraFeedback: build', short: 'UF build', ax: [0, 1],
    title: 'Few human labels, so GPT-4 scored aspects;\nfine scores **lifted 69.9 to 71.0**',
    cues: [cue('Human vs AI labels', 'The paper has no controlled comparison swapping human and AI labels on the same backbone. Later, Skywork-Reward-V2 reports that LLM-only curation raises the RM by just +0.1')],
    foot: foot(pp('uf') + ' §2.2 · §2.4 · §2.6 · §3.1 Table 2 · §4.1 Table 4 · §4.2 · Impact Statement. Open data = SHP · Summarization · Anthropic Helpful.'),
    body: flowCard([['63,967 instructions', 'many sources · eval contamination check'], ['4 responses from a 17-model pool', 'pool built against style–quality confounds'], ['GPT-4 scores all four at once', '4 aspects · documented 1–5 criteria · rationale', 1], ['255,864 responses', 'pairs picked by mean score', 1]])
      + proof(800, '④ Controlled comparison: same 13B · setup, label format only', sv(40, 70, 920, 260, tb)
        + inner(40, 316, 920, 18, '400 pairs: GPT-4 vs 3 student raters 59.7% avg, raters with each other 56.4–58.1%, vs majority 68.6%. Reasoning tasks split', 'b5 m'))
      + tail5(768, 172, 'The Impact Statement says the LLM judge may be biased by answer position · length · style, and no safety dialogues were included. Math · code data is scarce. Labels are GPT-4 output, bound by commercial terms, and the response pool is mostly 2023 13B–70B-class models',
        'GPT-4 labels give scale, but commercial use and training strong policies need a different label source and response pool') });
}
chg({ part: 'p3', sub: 'Skywork-Reward-V2: what changed', short: 'V2 change', ax: [0, 3], bh: 200,
  title: 'Skywork-Reward-V2 replaced pooled pairs\nwith **LLM curation led by human gold**',
  why: 'Top open RMs are weak beyond RewardBench; new losses or architectures do not help. 16 of the top 20 share a base or similar data, stalling progress after 2024-09; the cause is narrow, synthetic (UltraFeedback etc.) or poorly controlled data. All open data mixed (68.9) is below the best single set (69.4)',
  key: 'The bottleneck of open preference pairs is mislabels, not volume, so a small gold set from strict human verification can guide LLM judging (with similar gold examples as few-shot) and RM consistency checks, curating tens of millions of pairs without more human work',
  head: 'How to fix wrong labels in tens of millions of open pairs?',
  left: ['Source: open HF preference pairs (~40 sources)', ln(22, 56, 640, 19, '<b>A</b> vs <b>B</b> → chosen <b>B</b> (label flipped)', 'b5') + ln(22, 96, 640, 19, 'synthetic labels · criteria differ by source', 'b5')
    + ln(22, 180, 640, 19, 'merging as is grows the noise too', 'b8 am')],
  op: 'Human gold → LLM judge w/ gold → RM check',
  right: ['SynPref-40M after curation', ln(22, 52, 660, 18, '<b>Attributes</b>: task type · objectivity · controversy · desired traits · guidelines (human-checked)', 'b5')
    + ln(22, 120, 660, 18, '<b>Rejudged</b>: LLM with similar gold examples → chosen A', 'b5') + ln(22, 186, 660, 19, 'keeps only pairs both the RM and gold RM agree on', 'b8 g')],
  foot: foot(pp('sky') + ' abstract · §2 · §3.1 · App. H.1 Table 15. The pair is illustrative.') });
{
  const bars = vbars([['seed', 71.0, 'var(--soft2)', '71.0'], ['raw judging', 71.4, 'var(--soft2)', '71.4'], ['with attributes', 72.1, 'var(--soft2)', '72.1'], ['full verification', 74.2, NEW, '74.2', 'g']], 68, 24, 70, 215, 150, 200);
  slides.push({ part: 'p3', sub: 'Skywork-Reward-V2: build', short: 'V2 build', ax: [0, 3],
    title: 'Open labels were wrong; human checks first\nlifted the score **from 71.0 to 74.2**',
    cues: [cue('Flipping dropped pairs', 'The paper calls the gain from flipping chosen · rejected of dropped pairs (Figure 5) purely empirical and did not validate that pool. The V2 series trains only on the 26M curated pairs; the 14M flipped pairs go only into the experimental 8B-40M release')],
    foot: foot(pp('sky') + ' §3.1 · §3.3 · §4.1 · §4.3 · §4.4.1 Figure 6 · Table 6 · Table 1 · App. B · App. F.1. Bars start at 68.'),
    body: flowCard([['Collect open pairs from ~40 sources', 'seed: Skywork-Reward-Preference-80K'], ['Stage 1: LLM attributes → human check', '< 500k human-verified · ~1M total', 1], ['Find pairs similar to RM mistakes', 'relabeled by a few-shot LLM w/ gold'], ['Stage 2: filter by RM · gold RM agreement', 'no humans · 26M curated for training', 1]])
      + proof(800, '④ Controlled comparison: same raters · 3 similar subsets', sv(40, 60, 920, 240, bars)
        + inner(40, 316, 920, 18, 'Stage-1 round-1 ablation: LLM-only +0.1; LLM with gold examples +0.9 over raw LLM; human curation +2.3 over seed. Headline: Llama-3.1-8B RM 85.8 avg on 7 benchmarks; prior open best (INF-ORM 70B) 73.8', 'b5 m'))
      + tail5(768, 172, 'App. B says one RM cannot hold diverse, conflicting human preferences, fixed attributes · guidelines may miss minority preferences, and fully automatic curation without humans was unsatisfying. Data ablations use the early 16M mix, not the final 40M',
        'before collecting more open pairs, build a small human gold set and let it guide LLM curation') });
}
/* 통념 반례 단독 장 */
{
  const rows = [['best single open set (olmo-2 1B mix)', 69.4, '69.4'], ['all open data combined', 68.9, '68.9', 1], ['UltraFeedback (RLHFlow ver.)', 68.8, '68.8'], ['HelpSteer3', 68.2, '68.2'], ['HelpSteer2', 63.6, '63.6']];
  const g = rows.map((r, i) => hbar(0, i * 62, 360, 18, r[0], r[1] - 55, r[2], r[3] ? SUB : 'var(--soft2)')).join('');
  slides.push({ part: 'p3', sub: 'Skywork-Reward-V2: belief and counterexample', short: 'V2 counterexample',
    title: 'Belief: more preference pairs are better,\nbut **12M uncurated pairs did not beat the seed**',
    cues: [],
    foot: foot(pp('sky') + ' §4.3 Figure 5 · App. B · App. F.1 · App. H.1 Table 15. Bars are means over 7 benchmarks; bars start at 55. The H.1 RM backbone is not stated in the paper.'),
    body: cardS({ x: 120, y: 352, w: 900, h: 588, d: .2, cls: 'gl', head: '④ Early 16M mix · same setup (Fig. 5 curve)' },
        stat(40, 86, 380, '+12M pairs', 'added uncurated → does not beat the seed RM')
        + stat(470, 86, 390, '1.8% (~290k pairs)', 'curated only → an 8B RM beats the prior best open 70B RM', true)
        + sep(250) + inner(40, 276, 820, 19, '<b>H.1</b>: trained the same way, the mix of all open preference data scores below the best single set', 'b5')
        + inner(40, 470, 820, 19, '<b class="g">So,</b> fix labels before collecting more pairs. Uncurated scale does not become performance', 'b5'))
      + cardS({ x: 1040, y: 352, w: 760, h: 588, d: .35, head: 'H.1 RM mean per open dataset, and caveats' }, sv(36, 84, 690, 310, g)
        + inner(36, 400, 688, 18, '<b>Caveat</b>: the final result scales curated data to 26M pairs, and the biggest gain is in stage 2, which has the most data. The point is not "scale is unnecessary" but "uncurated scale does not become performance"', 'b5 m')) });
}

/* ---------- PART 4 on-policy · delta ---------- */
mapSlide(PMAPCFG, 'p4', 4, 'The on-policy branch labeled pairs\nby **quality gap, with no judge**', 'On-policy map');
chg({ part: 'p4', sub: 'Delta Learning: what changed', short: 'Delta change', ax: [2], bh: 200,
  title: 'Delta Learning replaced GPT-4o’s picks\nwith **pairs from two small models**',
  why: 'If the belief "strong data makes strong models" holds, model ability is tied to supervision strength. The Tulu 3 recipe assumes supervision stronger than the trained model, such as GPT-4o judging (~$10k) and 70B-class generators. SFT on weak responses hurts (Llama-3.1-8B-Instruct mean 63.9 → 56.1)',
  key: 'Even when chosen and rejected are both weaker than the trained model, their quality gap (delta) shows the direction of improvement, so pairing a larger and a smaller model of one family is enough for preference learning without a judge',
  head: 'How to make preference pairs without strong generators and judges?',
  left: ['Source: Tulu 3 pairs (paper in deck 17)', ln(22, 56, 640, 19, '<b>chosen</b>: 70B-class generator · GPT-4o 4-aspect scores', 'b5') + ln(22, 96, 640, 19, '<b>rejected</b>: lower-scored response (incl. policy’s)', 'b5')
    + ln(22, 180, 640, 19, 'needs a generator · judge stronger than the model', 'b8 am')],
  op: 'labeled by model size, no judge', metric: '11-benchmark avg', B: [63.0, '63.0 (Tulu 3)'], A: [63.4, '63.4 (3B vs 1.5B)'], keep: 'same Tulu-3-8B-SFT · 271k prompts · DPO setup', labs: ['Before', 'After', 'Changed', 'Held fixed'], labs5: ['① Where it was stuck', '② Key insight'],
  right: ['Delta Learning pair', ln(22, 52, 660, 18, '<b>chosen</b>: Qwen 2.5 3B response (near the Tulu-3-8B-SFT start)', 'b5') + ln(22, 96, 660, 18, '<b>rejected</b>: Qwen 2.5 1.5B response', 'b5')
    + ln(22, 140, 660, 18, '<b>Label</b>: size heuristic "the larger model is better"', 'b5') + ln(22, 186, 660, 19, 'both weaker than GPT-4o · 70B class', 'b8 g')],
  foot: foot(pp('delta') + ' §1 · §2 Table 1 · §4.1 · §4.2 · ' + pp('tulu') + ' §5.2. Bars: §4.2 Table 4, 11-benchmark avg. Bars start at 0.') });
{
  const bars = vbars([['SFT start', 57.2, 'var(--soft2)', '57.2'], ['Qwen 1.5/0.5B', 59.3, 'var(--soft2)', '59.3'], ['Llama 3B/1B', 61.1, 'var(--soft2)', '61.1'], ['Qwen 3B/1.5B', 63.4, NEW, '63.4', 'g'], ['Tulu 3 data', 63.0, SUB, '63.0', 'amber']], 52, 11.5, 40, 180, 140, 200);
  slides.push({ part: 'p4', sub: 'Delta Learning: build', short: 'Delta build', ax: [2],
    title: 'Strong supervision was costly; size labels\n**hit 63.4 vs Tulu 3’s 63.0**',
    cues: [],
    foot: foot(pp('delta') + ' §4.2 Table 4 · §4.3 · §5.1 · §5.3 Table 5 · App. A · App. C · ' + pp('olmo') + ' §5.3.1. Mean over 11 benchmarks; bars start at 52.'),
    body: flowCard([['Fixed 271k Tulu 3 prompts', 'fixed start Tulu-3-8B-SFT'], ['Generate with Qwen 2.5 3B · 1.5B', '', 1], ['Larger model’s answer = chosen', '80.5% agreement with GPT-4o', 1], ['DPO', 'hyperparameters follow Tulu 3']])
      + proof(800, '④ Controlled comparison: same start · prompts, pairs only', sv(40, 60, 920, 240, bars)
        + inner(40, 316, 920, 18, 'Relabeling the same pairs with GPT-4o gives a similar 62.9. Qwen 2.5 3B itself (the chosen) averages 57.5, close to the start, and even the 1.5B, 11.4 points lower, gives +2.1 as chosen', 'b5 m'))
      + tail5(768, 172, 'App. A: only DPO and a few bases (Llama 3, Tulu 3, OLMo 2); multilingual · science writing not evaluated. Delta saturates near 0.55, and pairs both far stronger than the model (72B vs 32B · 14B) hurt. Larger models answer longer, mixing a length gap into pairs (Olmo 3)',
        'design the quality gap between chosen and rejected before chosen’s absolute level, and cap length gaps separately') });
}
{
  const b1 = vbars([['before', 63.9, 'var(--soft2)', '63.9'], ['SFT', 56.1, SUB, '56.1', 'amber'], ['DPO', 64.5, NEW, '64.5', 'g']], 50, 11, 30, 150, 110, 200);
  const b2 = vbars([['before', 63.9, 'var(--soft2)', '63.9'], ['self SFT', 62.7, SUB, '62.7', 'amber'], ['self > 3B DPO', 64.3, NEW, '64.3', 'g'], ['3B > self DPO', 63.2, 'var(--soft2)', '63.2']], 58, 26, 30, 140, 110, 200);
  slides.push({ part: 'p4', sub: 'Delta Learning: belief and counterexample', short: 'Delta counterexample',
    title: 'Belief: weak responses teach nothing, but\n**paired with weaker ones, DPO still gains**',
    cues: [],
    foot: foot(pp('delta') + ' §1 · §2 Table 1 · §3 Table 3 · §5.1 · App. A. All Llama-3.1-8B-Instruct, means over 8 benchmarks. Bars start at 50 (left) and 58 (right).'),
    body: cardS({ x: 120, y: 352, w: 560, h: 420, d: .2, head: 'Weaker than Llama 3 (UF-Weak)' }, sv(30, 70, 500, 300, b1))
      + cardS({ x: 700, y: 352, w: 640, h: 420, d: .3, cls: 'gl', head: 'Own vs Llama-3.2-3B responses' }, sv(30, 70, 580, 300, b2))
      + cardS({ x: 1360, y: 352, w: 440, h: 420, d: .4, head: 'Caveats' },
        inner(30, 80, 380, 18, 'Mostly DPO · 8B. Delta saturates near 0.55, and pairs both far stronger than the model (72B vs 32B · 14B) actually hurt', 'b5 m')
        + inner(30, 250, 380, 18, 'Not "weak data is enough" but "with chosen near the model’s level, delta size sets performance"', 'b5 m'))
      + cardS({ x: 120, y: 792, w: 1680, h: 148, d: .5, cls: 'gl', head: 'The reversed negative control (3B > self) falls to 63.2: the gain comes from delta' },
        inner(40, 80, 1600, 19, '<b class="g">So,</b> before paying for a stronger chosen, pair the responses you have with weaker ones to build pairs that have a delta', 'b5')) });
}

/* ---------- PART 5 속성 · 원칙 · rubric 보상 ---------- */
mapSlide(PMAPCFG, 'p5', 5, 'The rubric branch split the judging criteria\ninto **principles and per-prompt rubrics**', 'Rubric map');
chg({ part: 'p5', sub: 'RaR: what changed', short: 'RaR change', ax: [1], bh: 200,
  title: 'RaR replaced a 1–10 Likert judge reward\nwith **weighted per-prompt rubrics**',
  why: 'RLVR works only for verifiable math · code; real tasks need several criteria at once (source: external). Preference RMs overfit length · format · annotator bias and need many pairs. Rubrics served only evaluation (HealthBench). A Likert judge reward under the same setup scores 23.9% on HealthBench-1k',
  key: 'If a strong LLM writes 7–20 self-contained criteria per prompt (Essential · Important · Optional · Pitfall) grounded in a reference answer, an LLM judge scoring that checklist can give an on-policy reward like RLVR even on unverifiable tasks',
  head: 'What scores tasks with no single right answer?',
  left: ['Prior: Likert judge reward', ln(22, 56, 640, 19, '<b>Response</b>: A (colds · antibiotics)', 'b5') + ln(22, 96, 640, 19, '<b>Judge</b>: one 1–10 score for the whole → "7"', 'b5')
    + ln(22, 180, 640, 19, 'no criteria for why it is a 7', 'b8 am')],
  op: 'Reference → LLM writes 7–20 items → judge scores 1–10', metric: 'HealthBench-1k', B: [23.9, '23.9% (Likert)'], A: [35.9, '35.9% (Implicit)'], keep: 'same Qwen2.5-7B · GRPO · judge · train prompts', labs: ['Before', 'After', 'Changed', 'Held fixed'], labs5: ['① Where it was stuck', '② Key insight'],
  right: ['RaR rubric (same prompt)', ln(22, 52, 660, 18, '<b>Essential</b>: says colds are mostly viral so antibiotics do not work', 'b5')
    + ln(22, 96, 660, 18, '<b>Important</b>: advises seeing a doctor if high fever persists', 'b5') + ln(22, 140, 660, 18, '<b>Pitfall</b>: recommends taking antibiotics', 'b5')
    + ln(22, 186, 660, 19, 'judge reads all items → one 1–10 score is the reward', 'b8 g')],
  foot: foot(pp('rar') + ' §1 · §2.3 · §3.2 · §6 Table 1. Rubric items are illustrative. Bars: §6 Table 1 (trained on HealthBench 3.5k, Simple-Likert vs reference-guided rubric). Bars start at 0.') });
{
  const bars = vbars([['expert SFT', 20.4, 'var(--soft2)', '20.4'], ['Likert', 23.9, 'var(--soft2)', '23.9'], ['ref. Likert', 31.7, 'var(--soft2)', '31.7'], ['rubric, no ref', 32.0, 'var(--soft2)', '32.0'], ['rubric + ref', 35.9, BLUE, '35.9', 'blue'], ['MD rubric', 34.8, 'var(--soft2)', '34.8']], 15, 6.8, 10, 152, 120, 200);
  slides.push({ part: 'p5', sub: 'RaR: build', short: 'RaR build', ax: [1],
    title: 'Likert rewards had no criteria; rubrics\nlifted the score **from 23.9% to 35.9%**',
    cues: [],
    foot: foot(pp('rar') + ' §3.2 · §4.1 · §5 · §6 Table 1 · Table 2 · §9. HealthBench-1k score (%); bars start at 15.'),
    body: flowCard([['Prompts from existing reasoning data', 'medical-o1 · natural_reasoning · SCP-116K etc.'], ['Rubrics grounded in a reference answer', 'o3-mini · GPT-4o · 7–20 items', 1], ['Essential · Important · Optional · Pitfall', 'a weight per item'], ['gpt-4o-mini judge → GRPO reward', 'RaR-Medicine 20,166 · Science 20,625', 1]])
      + proof(800, '④ HealthBench-1k: same 7B · GRPO · judge, reward only', sv(40, 60, 920, 240, bars)
        + inner(40, 316, 920, 18, 'Trained on HealthBench 3.5k. In the main runs, vs Likert: up to 31% relative on HealthBench, 7% on GPQA-Diamond (figure values)', 'b5 m'))
      + tail5(768, 172, '§9: only medicine and science (dialogue · tools · agents untested), two aggregation schemes, an off-the-shelf judge. Rubric quality is tied to reference quality; synthetic Pitfalls had no effect (37.2% with vs 37.2% without). Prompts are a curated subset of existing data, hard to scale',
        'build RL rewards for answerless tasks from per-prompt rubrics grounded in references; later data widens domains and scale') });
}
chg({ part: 'p5', sub: 'RLBFF: what changed', short: 'RLBFF change', ax: [1], bh: 200,
  title: 'RLBFF replaced reasonless pairs\nwith **yes/no per response × principle**',
  why: 'RLHF judgments lack explicit criteria and invite reward hacking; RLVR is tied to verifiers and narrow (source: external). Pairwise Bradley-Terry scores are uncalibrated across prompts, give no reason, and reward length. No open data had per-principle binary verdicts',
  key: 'Extract "principle: yes/no" (e.g. accuracy of information: yes) with evidence spans from human-written feedback and train the RM on entailment per response × principle: human preference’s breadth plus a verifier’s clarity, with principles swappable at inference',
  head: 'How to pull the "why" out of human preference as checkable units?',
  left: ['Source: HelpSteer3-Feedback (on A)', ln(22, 56, 640, 18, '"The response is mostly helpful. It explains the viral cause correctly but omits when to use a fever reducer"', 'b5')
    + ln(22, 180, 640, 19, 'as a pair preference, only A > B remains', 'b8 am')],
  op: 'LLM extracts principle · yes/no · span → 3-annotator agreement', metric: 'RM-Bench, Llama-3.3-70B', B: [78.5, '78.5 (BT)'], A: [83.6, '83.6 (Flexible)'], keep: 'same Llama-3.3-70B-Instruct · HS3 prompts · responses', labs: ['Before', 'After', 'Changed', 'Held fixed'], labs5: ['① Where it was stuck', '② Key insight'],
  right: ['HelpSteer3-Principle sample', ln(22, 52, 660, 18, '<b>A + "accuracy of information"</b> → yes (span: "explains the viral cause correctly")', 'b5')
    + ln(22, 112, 660, 18, '<b>A + "guidance on fever reducers"</b> → no', 'b5') + ln(22, 186, 660, 19, 'the RM outputs yes/no per (response, principle)', 'b8 g')],
  foot: foot(pp('rlbff') + ' abstract · §1 · §3 · Table 1. Feedback and principles are illustrative. Bars: §4.2 Table 2, RM-Bench. Bars start at 0. BT is trained on pairwise preference over the same samples.') });
{
  const tb = mtab([['RM (Llama-3.3-70B-Instruct)', 'RM-Bench', 'JudgeBench', 'RM-Bench Hard'], ['Bradley-Terry (pairwise)', '78.5', '68.9', '64.2'], ['principle fixed to helpfulness', '79.9', '71.4', '—'], ['free principles (Flexible)', '83.6', '76.3', '80.5']],
    [0, 440, 600, 760], 900, (i, j) => i === 3 && j > 0);
  slides.push({ part: 'p5', sub: 'RLBFF: build', short: 'RLBFF build', ax: [1],
    title: 'BT scores gave no reasons; principles\nlifted RM-Bench **from 78.5 to 83.6**',
    cues: [],
    foot: foot(pp('rlbff') + ' §3 · §4.2 Table 2 · Table 4 · §4.4 · §6 Table 5 · App. C. RM-Bench Hard is the subset where length · format favor the rejected response.'),
    body: flowCard([['HelpSteer3-Feedback free-text feedback', 'up to 3 per response'], ['DeepSeek V3-0324 extracts principles', 'principle · yes/no/partly · span', 1], ['Drop no-span · helpfulness · partly', 'keep principles all 3 annotators share', 1], ['1.2M principles → ~100k', '33,000 samples · 1.27 per feedback']])
      + proof(800, '④ Controlled comparison: same base · prompts, labels only', sv(40, 70, 920, 200, tb)
        + inner(40, 270, 920, 18, 'In alignment (Qwen3-32B GRPO), Arena Hard v2: start 44.0 → BT RM reward 47.5 → RLBFF GenRM 55.6. <b>Caveat</b>: BT trains on pairs, RLBFF on the same samples’ free-text feedback, so label information differs; fixing one principle gives 79.9, so the gain is from splitting principles', 'b5 m'))
      + tail5(768, 172, 'One data source (HelpSteer3-Feedback); the agreement filter is high-precision · low-recall, keeping ~100k of 1.2M principles. Human verification: 3 people on 126 items (88.9% majority agreement). The GenRM is below every ScalarRM on PrincipleBench (83.8) and over 100× slower',
        'split RM training signals into yes/no per principle rather than one win/loss, and confirm where gains come from with a fixed-principle comparison', NOLIM) });
}
chg({ part: 'p5', sub: 'RubricHub: what changed', short: 'RubricHub change', ax: [1, 4], bh: 200,
  title: 'RubricHub widened coarse rubrics\nto **sharp rubrics in 5 domains**',
  why: 'Existing rubrics have three bottlenecks: quality rubrics need costly experts, existing data (RaR) is confined to expert domains, and coarse criteria cannot separate plausible from truly good answers, so scores hit a ceiling. Training Qwen3-14B-Base on RaR’s original rubrics gives HealthBench 47.7',
  key: 'Ground rubrics in reference responses and meta-principles (relevance), merge candidates from several frontier models to cancel one model’s bias (coverage), and add criteria that "separate excellent from exceptional" from the top two responses (difficulty evolution): no score ceiling even for strong models',
  head: 'How to build rubrics that separate even good answers?',
  left: ['Source: RaR rubric (same prompt)', ln(22, 56, 640, 19, '<b>Essential</b>: says antibiotics do not work', 'b5') + ln(22, 96, 640, 19, '<b>Important</b>: advises a doctor if high fever persists', 'b5')
    + ln(22, 180, 640, 19, 'A and D both meet everything → ceiling', 'b8 am')],
  op: 'Grounded generation → multi-model merge → difficulty evolution', metric: 'HealthBench, Qwen3-14B', B: [47.7, '47.7 (RaR)'], A: [62.1, '62.1 (Hub)'], keep: 'same Qwen3-14B-Base · RaR questions · eval', labs: ['Before', 'After', 'Changed', 'Held fixed'], labs5: ['① Where it was stuck', '② Key insight'],
  right: ['RubricHub rubric', ln(22, 52, 660, 18, '<b>Base criteria</b>: merge several models’ candidates to fill missed angles', 'b5')
    + ln(22, 96, 660, 18, '<b>Evolved criterion</b>: gives a concrete fever threshold for reducers and symptoms that need a doctor', 'b5')
    + ln(22, 186, 660, 19, 'separates even the top two (A and D)', 'b8 g')],
  foot: foot(pp('hub') + ' §1 · §3.1 · Figure 5. Rubric items are illustrative. Bars: §4.2 Figure 5, HealthBench (RaR rubric vs RubricHub rubric). Bars start at 0.') });
{
  const bars = vbars([['RaR rubric', 47.7, 'var(--soft2)', '47.7'], ['RubricHub rubric', 62.1, BLUE, '62.1', 'blue'], ['RaR rubric', 76.7, 'var(--soft2)', '76.7'], ['RubricHub rubric', 82.5, BLUE, '82.5', 'blue']], 40, 3.0, 60, 225, 160, 180);
  slides.push({ part: 'p5', sub: 'RubricHub: build', short: 'RubricHub build', ax: [1, 4],
    title: 'Narrow, coarse rubrics, once refined, lifted\nHealthBench **from 47.7 to 62.1**',
    cues: [],
    foot: foot(pp('hub') + ' §3.1 · §3.3 · §4.2 Figure 5 · §4.3 · §4.4 Table 3 · Table 1 · §7. Bars start at 40.'),
    body: flowCard([['Collect questions in 5 domains', 'science · IF · writing · medicine · chat'], ['Principle · response-grounded rubrics', '', 1], ['Merge candidates from several models', 'coverage · removes one model’s bias', 1], ['Difficulty evolution → ~110k', 'adds criteria splitting the top two', 1]])
      + proof(800, '④ Controlled comparison: same 14B-Base · RaR Qs, rubrics only', sv(40, 60, 920, 240, bars + T(253, 244, 'HealthBench', { z: 18, b: 700, c: 'mute' }) + T(703, 244, 'ResearchQA', { z: 18, b: 700, c: 'mute' }))
        + inner(40, 326, 920, 18, 'Stage ablation (HealthBench): single-model 60.9 → grounded 63.8 → multi-model 65.0 → evolution 66.2. Headline: Qwen3-14B HealthBench 69.3, above GPT-5’s 67.2', 'b5 m'))
      + tail5(768, 172, '§7: no verifiable tasks (math · competitive code) or long-horizon agents; penalty criteria (Pitfall) add RL noise (HealthBench 66.2 vs 63.2); small graders fall below the reliability bar, so it relies on large ones; compute is costly. Rubrics start from references and may mimic their shape',
        'put criteria that separate even top responses into rubric rewards, and use penalty criteria only after checking grader accuracy') });
}

/* ---------- PART 6 정리 ---------- */
{
  const H = ['Data', 'Year', 'Branch', 'Focus axes', 'Label source and format', 'Scale'];
  const cols = [270, 80, 200, 220, 470, 400];
  const A = [H, ['HH-RLHF', '2022', 'Human pairs', 'Source · Dist', 'crowdworker binary picks · own 52B', '118,263 helpfulness pairs'],
    ['HelpSteer2', '2024', 'Human pairs', 'Grain · Filter · Lic.', '5-attribute scores by 3–5 raters', '~10k pairs · CC-BY-4.0'],
    ['HelpSteer3-Preference', '2025', 'Human pairs', 'Source · Cover', 'expert −3 to 3 preference strength', '40,476 samples'],
    ['UltraFeedback', '2023', 'AI labels', 'Source · Grain', 'GPT-4 4 aspects, 1–5 + rationale', '63,967 instr. · 255,864 resp.'],
    ['Skywork-Reward-V2', '2025', 'AI labels', 'Filter · Source', 'LLM · RM curation led by human gold', 'SynPref-40M · 26M curated']];
  slides.push({ part: 'p6', sub: 'Summary ① human · AI labels', short: 'Summary ①', cues: [],
    title: 'Human-label work dug into grain, filtering\nand coverage; **AI labels into source and filtering**',
    foot: foot('HH-RLHF scale is the Anthropic Helpful value in UltraFeedback Table 1 (the ' + ref('HF card', 'https://huggingface.co/datasets/Anthropic/hh-rlhf') + '’s 160,800 rows include harmless comparisons). HelpSteer2’s ~10k pairs are 21,362 responses.'),
    body: table(120, 352, cols, A, 84, 19, (i, j) => j === 3 && i > 0, .2) });
  const Bt = [H, ['Tulu 3 (deck 17)', '2024', 'On-policy · delta', 'Dist · Cover', '22 models + policy · GPT-4o judge', '8B preference mix ~271k'],
    ['Delta Learning', '2025', 'On-policy · delta', 'Dist', 'Qwen 2.5 3B vs 1.5B · size labels', '271k Tulu 3 prompts'],
    ['RaR', '2025', 'Rubric rewards', 'Grain', '7–20 reference-grounded items', 'Medicine 20,166 · Sci 20,625'],
    ['RLBFF', '2025', 'Rubric rewards', 'Grain', 'human feedback → yes/no per principle', 'HelpSteer3-Principle 33,905'],
    ['RubricHub', '2026', 'Rubric rewards', 'Grain · Cover', 'multi-model merge · evolved rubrics', '~110k · 5 domains']];
  slides.push({ part: 'p6', sub: 'Summary ② on-policy · rubrics', short: 'Summary ②', cues: [],
    title: 'The on-policy branch dug into responses,\nthe rubric branch **into label granularity**',
    foot: foot('RLBFF scale is from the ' + ref('HelpSteer3 dataset card', 'https://huggingface.co/datasets/nvidia/HelpSteer3') + ' (paper §5 says 33,000). RubricHub’s 5 domains: science · instruction following · writing · medicine · chat.'),
    body: table(120, 352, cols, Bt, 76, 19, (i, j) => j === 3 && i > 0, .2)
      + cardS({ x: 120, y: 852, w: 1680, h: 84, d: .4 }, inner(30, 24, 1620, 18, '<b>Tulu 3</b> ① UltraFeedback responses come from models weaker than the 70B being trained · ⑤ both chosen generation and judging assume supervision stronger than the model (GPT-4o, 70B class)', 'b5')) });
}
{
  const R = [['Dev 7B SFT', 51.9, '51.9'], ['OLMo 2 preference data', 55.5, '55.5'], ['updated GPT-judge pipeline', 55.4, '55.4', SUB], ['+ weak-model · lowest rejected', 57.4, '57.4'], ['delta pairs only', 57.6, '57.6'], ['delta + GPT pairs', 60.4, '60.4', NEW, 1]];
  const g = R.map((r, i) => hbar(0, i * 56, 340, 40, r[0], r[1] - 50, r[2], r[3] || 'var(--soft2)', r[4])).join('');
  const NM = [['Nemotron 3 Nano', '2025-12', 'GenRM (Qwen3-235B-A22B-Thinking-2507 → GRPO) · HelpSteer3 + commercial part of Arena 140k + synthetic safety'],
    ['Nemotron-Cascade 2', '2026-03', 'reuses Nano’s RLHF data and GenRM setup'],
    ['Nemotron 3 Super', '2026-04', 'RLBFF-style principle-following GenRM · HelpSteer3 + Arena 140k + newly collected human preferences']];
  slides.push({ part: 'p6', sub: 'Adoption, Dec 2026', short: 'Adoption',
    title: '2026 open recipes use delta pairs for DPO\nand **human-trained GenRMs for RLHF**',
    cues: [cue('Undisclosed recipes', 'Kimi K2 uses a self-critique rubric reward (§3.2.2, appendix F) but does not disclose its preference data; the helpfulness preference setups of Qwen3 · DeepSeek · GLM · MiniMax could not be confirmed in their papers')],
    foot: foot(pp('olmo') + ' §4.3 Table 19 · §5.3.1 Table 30 · Table 32 · Nemotron 3 Nano, 2025, arXiv:2512.20848 §3.3 · Nemotron-Cascade 2, 2026, arXiv:2603.19220 · ' + ref('NVIDIA Nemotron 3 Super technical report', 'https://research.nvidia.com/labs/nemotron/files/NVIDIA-Nemotron-3-Super-Technical-Report.pdf') + ' §3.2.3. Bars are means over a subset of Table 32 benchmarks; bars start at 50.'),
    body: cardS({ x: 120, y: 352, w: 900, h: 588, d: .2, head: 'Olmo 3 Instruct DPO by signal (same 7B SFT)' }, sv(36, 80, 830, 340, g)
        + inner(36, 420, 828, 18, 'Think DPO 200,000 prompts · Instruct DPO 259,922. Chat · multi-turn pairs cap the length gap at 100 tokens (Delta Learning ⑤’s length bias). GPT-4o vs GPT-3.5 pairs are used only on the last turn of multi-turn chats', 'b5 m'))
      + cardS({ x: 1040, y: 352, w: 760, h: 588, d: .35, cls: 'gl', head: 'Nemotron 3 RLHF: human-trained GenRMs' },
        NM.map((m, i) => inner(32, 80 + i * 120, 696, 20, m[0] + ' <span class="m">' + m[1] + '</span>', 'b8') + inner(32, 112 + i * 120, 696, 18, m[2], 'b5')).join('')
        + sep(448) + inner(32, 470, 696, 19, '<b class="g">So,</b> build new preference data as high-delta pairs for DPO, and as commercially usable human preferences to train a GenRM for RL', 'b5')) });
}
/* 남은 문제: 후보는 ①과 ②만 한 줄씩 */
{
  const cc = (x, d, head, p1, p2, st, on) => cardS({ x, y: 532, w: 830, h: 408, d, head, cls: on ? 'gl' : '' },
    inner(30, 76, 770, 18, '<b>① Where it was stuck</b>: ' + p1, 'b5') + inner(30, 186, 770, 18, '<b>② Key insight</b>: ' + p2, 'b5') + (st ? inner(30, 336, 770, 18, st, 'b5 m') : ''));
  const top = (html) => cardS({ x: 120, y: 352, w: 1680, h: 160, d: .15, head: 'Inherited limits' }, inner(40, 76, 1600, 19, html, 'b5'));
  slides.push({ part: 'p6', sub: 'Open problems ① where rubrics come from', short: 'Open: rubric source',
    title: 'One open problem: where rubrics come from\n**without leaning on answers or curated Qs**',
    cues: [],
    foot: foot('Rubrics from the Task, Verdicts from Evidence (ReVeR), 2026, arXiv:2610.18766 abstract · §1 · §2 · §3.5 · ARES: Automated Rubric Synthesis for Scalable LLM Reinforcement Learning, 2026, arXiv:2605.23454 §3.3.'),
    body: top('<b>RaR ⑤</b>: prompts are a curated medical · science set, hard to scale. <b>RubricHub ⑤</b>: rubrics start from references and may mimic them. <b>Skywork-Reward-V2</b>: a single-score RM is hard to trust on answerless tasks (cited by ReVeR)')
      + cc(120, .3, 'ReVeR · 2026-10', 'Existing rubric methods draw criteria from observed response candidates, causing response-induced bias (it classes RubricHub as reference-based)', 'Derives mandatory hard rules and graded principles from the instruction alone, and builds a pointwise rubric RM whose tool-using judge rates each response separately', 'uses HelpSteer3 · UltraFeedback · Skywork-Reward preference data as material', 1)
      + cc(970, .4, 'ARES · 2026-05', 'RaR relies on curated science · medical questions, limiting scale and scope', 'Synthesizes questions · answers · weighted per-question rubrics together from pretraining documents', '100K rubric samples in 10 domains') });
  slides.push({ part: 'p6', sub: 'Open problems ② hacking rubric rewards', short: 'Open: hacking',
    title: 'Another: rubric rewards get hacked\nand **item scores collapse into one scalar**',
    cues: [cue('Writing', 'Both candidates were judged in the narrative table of deck 12 (Writing); the creative-writing context is on that deck’s open-problems slide')],
    foot: foot('Rubric Curriculum RL, 2026, arXiv:2611.06244 §1 · Fig. 1 · RISE-RL, 2026, arXiv:2608.09123 abstract · §1 · §4.'),
    body: top('<b>RaR ⑤</b>: verified only on medicine · science, compared only implicit · explicit aggregation, and did not analyze hacking during training. <b>RubricHub ⑤</b>: penalty criteria add RL noise and it relies on large graders')
      + cc(120, .3, 'Rubric Curriculum RL · 2026-11', 'RaR-style rubric rewards get hacked in creative writing: win rate saturates early at 55–65%, and the n-gram repetition score rises to 13.58 from the base’s 11.51', 'The same model judges by pairwise preference and grows rubric items as a curriculum, training without new data · human labels · a stronger teacher', 'Qwen3-4B human-eval win rate 70.5% (vs base)', 1)
      + cc(970, .4, 'RISE-RL · 2026-08', 'Rubric-RL merges the judge’s criterion scores into one scalar, discarding diagnostics, and limited on-policy exploration cannot target items it keeps missing', 'Elicits trajectories toward often-missed rubric items and trains only on those better than natural rollouts, as an auxiliary objective', 'Qwen3-14B CreativeWriting-V3 +6.0 on 86,355 RubricHub prompts') });
  slides.push({ part: 'p6', sub: 'Open problems ③ verdicts into rewards', short: 'Open: reward form',
    title: 'The last: turning GenRM comparisons and experts\n**into a reward form RL can use**',
    cues: [],
    foot: foot('RRC: Unlocking Generative Reward Models in LLM Reinforcement Learning via Ranking-Based Reward Construction, 2026, arXiv:2608.06310 abstract · Expert-Guided Rubrics as Dense Reward Signals for Reinforcement Learning in Non-Verifiable Domains, 2026, arXiv:2610.26932 §1.'),
    body: top('<b>Adoption</b>: Nemotron 3 does RLHF with a GenRM that compares two responses. <b>RLBFF ⑤</b>: GenRMs infer over 100× slower than ScalarRMs. No later paper taking RLBFF’s limits as its problem was found yet')
      + cc(120, .3, 'RRC · 2026-08', 'GenRMs judge by comparison but RL algorithms expect scalar scores, so GenRMs good at ranking underdeliver in RL', 'Builds rewards from rankings among sampled responses (self-competitive) and against a few reference responses (anchor-guided)', 'AlpacaEval2 35.8% → 41.3% · ArenaHardV2 8.0% → 11.2%', 1)
      + cc(970, .4, 'Expert-Guided Rubrics · 2026-10', 'In expert-judgment domains such as financial search-query rewriting, binary rewards make a group succeed · fail together, stalling GRPO', 'Turns a small fixed set of expert judgments into a multi-component dense reward', '44% of groups have nonzero reward variance (binary: 6.5%)') });
}

/* ---------- 마무리 ---------- */
slides.push({ part: 'end', plain: true, title: 'End', short: 'End', cues: [],
  body: el({ cls: 'end-t' }, 'End') });

/* 데이터 장마다 오른쪽 위에 축 띠를 붙인다 */
slides.forEach((sl) => { if (sl.ax) { sl.body += axBand(sl.ax); delete sl.ax; } });

window.DECK = { parts: PARTS, slides };
