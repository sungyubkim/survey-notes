/* Multilingual deck.
 * 이 파일이 원본이고 deck.js는 저장소 루트의 tools/texify.mjs가 만든다.
 * 데이터마다 "변화 장"과 "구축 장"을 두고, 두 장의 오른쪽 위에 6칸 축 띠(출처 · 커버리지 · teacher · 사고언어 · 신호 · 문화)를 붙여 깊게 판 축을 초록으로 칠한다.
 * 계보도의 갈래 색: 번역 대 원어 SFT 초록, 합성 신호 주황, 사고 언어 파랑(병렬 노드), 혼합 recipe 진한 테두리.
 * 샘플은 장난감 문항 하나로 그린다. 영어 원문 "Tom has $20 …", 번역본 "톰은 20달러를 …", 원어 작성본 "민지는 2만 원으로 …"이고 답은 15,500원이다. */
const NEW = 'var(--g)', SUB = 'var(--amber)', INK = 'var(--ink)';
/* 사용자 승인 예외(2026-12-21, PRINCIPLES "색"): 엔진 팔레트에 파란색이 없어 갈래 구분에만 --blue와 반투명 --bs를 쓴다.
 * 엔진 shell.css와 같은 선택자(:root, :root[data-theme=light])로 두 테마 값을 정의한다. 이 밖의 새 색 값은 쓰지 않는다. */
document.head.insertAdjacentHTML('beforeend', '<style>:root{--blue:#5AA9FF;--bs:rgba(90,169,255,.16)}:root[data-theme=light]{--blue:#1E64C8;--bs:rgba(30,100,200,.12)}.bl{color:var(--blue)}</style>');
const BLUE = 'var(--blue)';

/*@include deck-common*/
const PARTS = [
  { id: 'cover', tag: '', name: 'Cover' },
  { id: 'p1', tag: 'PART 1', name: 'Intro' },
  { id: 'p2', tag: 'PART 2', name: 'Transl. vs native' },
  { id: 'p3', tag: 'PART 3', name: 'Synth. signal' },
  { id: 'p4', tag: 'PART 4', name: 'Thinking lang.' },
  { id: 'p5', tag: 'PART 5', name: 'Mix recipe' },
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
const NOLIM = '⑤ Remaining limits (no limitations section · caveats from the paper’s setup and numbers)';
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
 * 문항 한 건이 다국어 학습 데이터가 되는 경로. 칸 아래 회색 글자는 축 띠의 축 이름이다. */
/* 칸: [x, y, w, h, 이름, 바꾼 PART, 점선, 칸 아래 축 이름] */
const PMAP = {
  en: [0, 236, 128, 44, 'English data'], native: [0, 380, 128, 44, 'native text', [2, 4]],
  prompt: [190, 308, 128, 44, 'prompt', [2], 0, 'Source · Culture'], resp: [380, 308, 128, 44, 'responses', [3], 0, 'teacher'], trace: [570, 308, 128, 44, 'think trace', [4, 5], 1, 'Think'],
  filter: [794, 178, 128, 44, 'filter', [4]], mix: [944, 178, 128, 44, 'lang. mix', [2, 5], 0, 'Langs'], sft: [1094, 178, 128, 44, 'SFT'],
  pair: [794, 438, 128, 44, 'pref. pairs', [3]], reward: [944, 438, 128, 44, 'reward', [4], 0, 'Signal'], rl: [1094, 438, 128, 44, 'DPO · RL'] };
/* r = 0: [PART 번호, 이름, 바꾼 칸], r = 2~5: [데이터, 가리키는 칸, 바꾼 것] */
const PNOTES = {
  0: [[2, 'PART 2 Transl. vs native', 'native writing · grounding · lang. mix'], [3, 'PART 3 Synth. signal', 'teacher choice · native-vs-transl. pairs'], [4, 'PART 4 Thinking lang.', 'trace language · filters · reward'], [5, 'PART 5 Mix recipe', 'English + transl. seed + non-reasoning']],
  2: [['Pinch', ['mix'], 'swap 1% of English for 40 multilingual'], ['Aya Dataset', ['native', 'prompt'], 'fluent speakers write it themselves'], ['UPDESH', ['native', 'prompt'], 'native text grounded in Wikipedia']],
  3: [['RLHF Can Speak', ['resp', 'pair'], 'native vs translated answer pair'], ['Arbitrage', ['resp'], 'best RM answer from a teacher pool']],
  4: [['Long CoT', ['trace'], 'translate English gold traces'], ['Yi-Sang', ['native', 'trace', 'filter'], 'native prompts · English-anchored CoT'], ['M-Thinker', ['reward'], 'LC gate + CTA reward'],
    ['KORMo', ['trace', 'filter'], 'Korean traces · three-stage filter'], ['ReasonXL', ['trace'], 'position-aligned translation, 5 langs']],
  5: [['Bridges', ['mix', 'trace'], 'batch mix of ER + sparse MR + NR']] };
/* 고정 선: 두 원천이 지시 만들기 · 응답 생성 · 사고 trace를 거쳐 SFT 줄과 선호 · RL 줄로 갈린다(앞 칸으로 돌아가는 고리 없음) */
const PWIRES = (() => { const ar = (x1, y1, x2, y2) => AR(x1, y1, x2, y2, 'var(--mute)', 2), ln = (x1, y1, x2, y2) => L(x1, y1, x2, y2, 'stroke:var(--mute);stroke-width:2');
  return B(-20, 110, 1270, 480, 'var(--line)', 'var(--soft)', 20) + T(0, 140, 'How one item becomes multilingual training data', { a: 'start', z: 17, b: 700, c: 'mute' })
    + [258, 402].map((y) => ln(128, y, 150, y)).join('') + ln(150, 258, 150, 402) + ar(150, 330, 189, 330)
    + [[318, 379], [508, 569]].map(([a, b]) => ar(a, 330, b, 330)).join('')
    + ln(698, 330, 770, 330) + ln(770, 200, 770, 460) + ar(770, 200, 793, 200) + ar(770, 460, 793, 460)
    + [922, 1072].map((a) => ar(a, 200, a + 21, 200) + ar(a, 460, a + 21, 460)).join(''); })();
const PMAPCFG = { M: PMAP, notes: PNOTES, wires: PWIRES, nx: 1300, ny: 350, z: 18, sub: 'Pipeline map',
  foot: ['Green border = cell changed by this deck’s data, number = PART that changed it. Gray text under a cell is its axis-band name. Dashed cell = only some datasets. Conceptual: not every dataset passes every cell.',
    'Green border = cell changed by this PART’s data, number = dataset on the right, faded text = changed in another PART. Gray text under a cell is its axis-band name. Dashed cell = only some datasets. Conceptual: not every dataset passes every cell.'] };
const ln = (x, y, w, z, html, cls) => inner(x, y, w, z, html, cls || 'b5');
const code = (x, y, w, lines, z) => { z = z || 19; return '<div class="abs" style="left:' + x + 'px;top:' + y + 'px;width:' + w + 'px;height:' + (lines.length * z * 1.6 + 24) + 'px;border-radius:10px;background:var(--soft)"></div>'
  + lines.map((t, i) => inner(x + 20, y + 12 + i * z * 1.6, w - 40, z, t, 'b7 nw')).join(''); };
/* 축 띠: 6칸 중 on에 든 칸만 초록 */
const AX = ['Source', 'Langs', 'teacher', 'Think', 'Signal', 'Culture'];
const AXN = ['Data source', 'Language coverage · amount', 'Teacher choice', 'Thinking (CoT) language', 'Signal type', 'Cultural · regional grounding'];
const axStrip = (x, y, on, cw) => { cw = cw || 68; return AX.map((a, i) => { const hi = on.indexOf(i) >= 0;
  return B(x + i * (cw + 4), y, cw, 44, hi ? NEW : 'var(--soft2)', hi ? NEW : 'var(--soft)', 6) + T(x + i * (cw + 4) + cw / 2, y + 29, a, { z: a.length > 3 ? 15 : (a.length > 2 ? 16 : 18), b: hi ? 800 : 600, c: hi ? 'bg' : 'mute' }); }).join(''); };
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

/* ---------- 이 deck의 부품 ---------- */
/* 통념 반례 장(10-instruction-following 판): 왼쪽 ④ 그림 카드(초록 테두리)와 오른쪽 조건 · 단서 카드 */
const myth = (o) => slides.push({ part: o.part, sub: o.sub, short: o.short, title: o.title, cues: [], foot: o.foot,
  body: cardS({ x: 120, y: 352, w: o.w, h: 588, d: .2, cls: 'gl', head: o.head }, sv(40, 80, o.w - 80, 340, o.fig)
      + inner(40, 470, o.w - 80, 19, '<b class="g">So,</b> ' + o.so, 'b5'))
    + cardS({ x: 140 + o.w, y: 352, w: 1660 - o.w, h: 588, d: .35, head: 'Conditions and caveats' },
      o.notes.map((t, i) => inner(36, 84 + i * o.gap, 1588 - o.w, 19, t, i ? 'b5 m' : 'b5')).join('')) });
/* 장난감 문항 (설명용 예시) */
const Q_EN = '"Tom has $20. He buys 3 hot dogs at the ballpark for $4 each. How much money does he have left?"';
const Q_TR = '"Tom has 20 dollars. He bought 3 hot dogs at the baseball stadium at 4 dollars each. How much money is remaining to him?"';
const Q_KO = '"Minji bought three 1,500-won triangle kimbap at a convenience store with 20,000 won. How much money is left?"';

const P = {
  pinch: ['Multilingual Instruction Tuning With Just a Pinch of Multilinguality', 2024, '2401.01854'],
  aya: ['Aya Dataset: An Open-Access Collection for Multilingual Instruction Tuning', 2024, '2402.06619'],
  rlhf: ['RLHF Can Speak Many Languages: Unlocking Multilingual Preference Optimization for LLMs', 2024, '2407.02552'],
  arb: ['Multilingual Arbitrage: Optimizing Data Pools to Accelerate Multilingual Progress', 2024, '2408.14960'],
  lcot: ['Long Chain-of-Thought Reasoning Across Languages', 2025, '2508.14828'],
  upd: ['UPDESH: Synthesizing Grounded Instruction Tuning Data for 13 Indic Languages', 2025, '2509.21294'],
  yis: ['Pushing on Multilingual Reasoning Models with Language-Mixed Chain-of-Thought (Yi-Sang)', 2025, '2510.04230'],
  mth: ['Think Natively: Unlocking Multilingual Reasoning with Consistency-Enhanced Reinforcement Learning (M-Thinker)', 2025, '2510.07300'],
  kor: ['KORMo: Korean Open Reasoning Model for Everyone', 2025, '2510.09426'],
  rxl: ['ReasonXL: A Large-Scale Corpus for Language-Specific Reasoning in LLMs', 2026, '2604.12378'],
  brg: ['Building Multilingual Bridges: Data Mixing as the Pillar of Generalization for In-Language Reasoning', 2026, '2609.10445'],
  chen: ['Is It Good Data for Multilingual Instruction Tuning or Just Bad Multilingual Evaluation for Large Language Models?', 2024, '2406.12822'],
};
const pp = (k) => paper.apply(null, P[k]);

/* ---------- 표지 ---------- */
slides.push({ part: 'cover', plain: true, title: 'Multilingual', short: 'Cover', cues: [],
  body: el({ cls: 'cover-green', rel: true, k: 'wipe' }) + coverBlocks()
    + el({ cls: 'cover-meta', d: .5 }, '2026-12')
    + el({ tag: 'h1', cls: 'cover-title', d: .45, style: 'top:360px;font-size:104px;line-height:1.15' }, 'Multilingual')
    + el({ x: 128, y: 700, d: .8, cls: 'b7', style: 'font-size:30px;color:var(--k)' }, 'From translated SFT to thinking language and mix recipes<br>11 key datasets · Korean status') });

/* ---------- PART 1 개요 ---------- */
{
  const K = [['2023–24 · translated → native', 'Native · few-shot · synthetic', 'From machine-translated English sets (KoAlpaca etc.) came <b class="g">data by fluent speakers</b>, native preferences and per-language teachers', [['Aya Dataset', 'native instr.'], ['Pinch', '40 multilingual'], ['RLHF Can Speak · Arbitrage', 'Synth. signal']]],
    ['2025 · which thinking language', 'Transl. traces · mixed CoT · RL', 'Native grounded synthesis (UPDESH) rivaled translation, and the question became <b class="bl">"which language to think in"</b>', [['Long CoT', 'translated traces'], ['Yi-Sang · KORMo', 'open Korean data'], ['M-Thinker', 'lang.-match reward']]],
    ['2026 · mix recipes', 'English core + a little target', 'English reasoning is the backbone, <b class="g">a little</b> target data is mixed in, and RL pins the answer language with a match reward', [['ReasonXL', '5-lang. parallel'], ['Bridges', 'ER + MR seed + NR'], ['Korean reports', 'in-house · closed']]]];
  slides.push({ part: 'p1', sub: 'Conclusion', title: 'Multilingual data shifted from translated vs native\nto **which language to think in**', short: 'Conclusion',
    cues: [cue('Scope', 'Language-agnostic general SFT is in deck 09, preference in general in 14, mixing ratios in general in 17. Multilingual benchmarks and pretraining corpora are not covered')],
    body: K.map((k, i) => cardS({ x: 120 + i * 570, y: 352, w: 540, h: 424, d: .2 + i * .12, cls: i ? 'gl' : '', head: k[0] },
      inner(30, 86, 480, 25, k[1], 'b8') + inner(30, 160, 480, 20, k[2], 'b5')
      + sep(266) + k[3].map((m, j) => inner(30, 284 + j * 44, 270, 19, m[0], 'b7') + inner(310, 284 + j * 44, 200, 19, m[1], 'b7 m')).join(''))).join('')
      + cardS({ x: 120, y: 796, w: 1680, h: 144, d: .6, cls: 'gl', head: 'Where they compete, and Korean' },
        inner(40, 76, 1600, 21, 'Competition centered on whether to translate or write natively, how much to put in per language, and which language to think in. Open Korean reasoning data are Yi-Sang and KORMo; large Korean models build Korean data in-house and do not release it', 'b5')) });
}
/* 동기 ① 번역 데이터의 어색함과 문화 불일치 */
slides.push({ part: 'p1', sub: 'Why it is hard ① translated vs native', short: 'Motivation: translated vs native',
  title: 'Translating an English item reads awkwardly\nand **leaves out Korean context**',
  cues: [cue('Later slides', 'Aya Dataset has native speakers write directly, UPDESH synthesizes from native documents, and Yi-Sang collects native user prompts')],
  foot: foot('The three items are illustrative and all samples in this deck use them; Korean text is shown as English glosses. Bottom line: ' + pp('chen') + ' §4 · Table 1~9.'),
  body: cardS({ x: 120, y: 352, w: 540, h: 400, d: .2, head: 'English original' }, inner(30, 84, 480, 20, Q_EN, 'b5'))
    + cardS({ x: 690, y: 352, w: 540, h: 400, d: .3, head: 'Machine translation' }, inner(30, 84, 480, 20, Q_TR, 'b5')
      + sep(250) + inner(30, 268, 480, 19, 'Translationese repeating "he · to him", and <b class="am">dollars · ballpark hot dogs</b> are not part of Korean users’ daily life', 'b5'))
    + cardS({ x: 1260, y: 352, w: 540, h: 400, d: .4, cls: 'gl', head: 'Native writing' }, inner(30, 84, 480, 20, Q_KO, 'b5')
      + sep(250) + inner(30, 268, 480, 19, 'Asks the same arithmetic with <b class="g">won · convenience store · triangle kimbap</b>. But each item must be written by a speaker, so it is costly', 'b5'))
    + cardS({ x: 120, y: 772, w: 1680, h: 168, d: .55, head: 'How bad is translation really' },
      inner(40, 76, 1600, 19, 'A <b>controlled comparison swapping translated and native data at the same model · amount exists only in a dropped candidate paper (Chen et al.)</b>. On translation-based benchmarks there is no difference; native data wins only on native · generative benchmarks', 'b5')) });
/* 동기 ② 사고 언어 */
{
  const C = [['Think in English · answer in Korean', ['&lt;think&gt;', '3 × 1,500 = 4,500', '20,000 − 4,500 = 15,500', '&lt;/think&gt; 15,500 won is left'], 'Accuracy stays that of English thinking, but Korean users <b>cannot read the thinking</b>', ''],
    ['Think in Korean (glossed)', ['&lt;think&gt;', 'three triangle kimbap make 4,500 won, so', 'minus from 20,000 won is 15,500 won', '&lt;/think&gt; 15,500 won is left'], 'Readable, but accuracy drops on long thinking. For R1-Distill-Qwen-32B, switching only the thinking language to the target language drops AIME by <b class="am">28.8% on average</b>', 'am'],
    ['Mixed thinking', ['&lt;think&gt;', 'samgak-gimbap 3-gae cost 3 × 1,500 = 4,500 won,', 'so 20,000 − 4,500 = 15,500', '&lt;/think&gt; 15,500 won is left'], 'Reasons in English and keeps Korean key words. A <b class="g">compromise</b> between accuracy and readability', 'g']];
  slides.push({ part: 'p1', sub: 'Why it is hard ② thinking language', short: 'Motivation: thinking language',
    title: 'The same item splits on accuracy vs readability\n**depending on the thinking language**',
    cues: [cue('Later slides', 'Long CoT answers with translated traces, Yi-Sang with English-anchored mixed CoT, M-Thinker with a language-match reward, KORMo · ReasonXL with target-language thinking SFT, Bridges with mixing ratios')],
    foot: foot('Thinking is illustrative. 28.8%: ' + pp('lcot') + ' §4.'),
    body: cardS({ x: 120, y: 352, w: 1680, h: 120, d: .15, head: 'Item' }, inner(40, 72, 1600, 20, Q_KO, 'b5'))
      + C.map((c, i) => cardS({ x: 120 + i * 570, y: 492, w: 540, h: 448, d: .3 + i * .1, cls: c[3] === 'g' ? 'gl' : '', head: c[0] },
        code(30, 80, 480, c[1], 18) + sep(270) + inner(30, 290, 480, 19, c[2], 'b5'))).join('') });
}
/* 동기 ③ 언어당 양과 언어 혼동 */
slides.push({ part: 'p1', sub: 'Why it is hard ③ amount per language', short: 'Motivation: amount per language',
  title: 'With scarce target data, answers drift into English,\nand **per-language data is costly to collect**',
  cues: [cue('Later slides', 'Pinch and Bridges ask how many examples per language suffice, RLHF Can Speak looks at the number of languages, and M-Thinker blocks the reward when languages mismatch')],
  foot: foot('Response is illustrative. Bottom-left numbers: ' + pp('mth') + ' Table 1 · right: ' + pp('brg') + ' §1 · §2.1.'),
  body: cardS({ x: 120, y: 352, w: 1060, h: 588, d: .2, head: 'A response that switches to English midway' },
      code(40, 84, 980, ['Q (ko): Minji bought three 1,500-won triangle kimbap at a store', '   with 20,000 won. How much money is left?', 'A (ko): Three triangle kimbap are 4,500 won, so,', '   <span class="am">the remaining amount is 20,000 − 4,500 = 15,500 won.</span>'], 19)
      + sep(300) + inner(40, 320, 980, 19, 'When English reasoning data dominates, the model thinks in English even for Korean items, and that English leaks into the answer. DeepSeek-R1-Distill-Qwen-7B matches the item language in thinking and answer (LC) only <b class="am">8.32%</b> of the time across 5 training languages', 'b5'))
    + cardS({ x: 1200, y: 352, w: 600, h: 588, d: .4, cls: 'gl', head: 'How much per language is needed' },
      inner(36, 84, 528, 19, 'Open sets with long target-language reasoning are roughly the M-Thinker SFT set (5 languages) and Lightblue', 'b5')
      + sep(220) + inner(36, 240, 528, 19, 'Building reasoning data per language multiplies cost by the number of supported languages; Bridges calls this <b class="g">impractical</b>', 'b5')
      + sep(380) + inner(36, 400, 528, 19, 'So the question becomes "at least how many per language, and of what kind, to mix in"', 'b5 m')) });
/* 계보도 */
{
  const ST = { sf: [NEW, 'var(--gs)'], sy: [SUB, 'var(--soft)'], th: [BLUE, 'var(--bs)'], mx: [INK, 'var(--soft)'], c: ['var(--soft2)', 'none'] };
  const W = 250, H = 56;
  const nd = (x, y, name, sub, k, ko) => B(x, y, W, H, ST[k][0], ST[k][1], 10) + T(x + W / 2, y + 25, name, { z: 20, b: 800 }) + T(x + W / 2, y + 47, sub, { z: 16, b: 500, c: 'mute' })
    + (ko ? B(x + W - 62, y - 14, 70, 26, NEW, NEW, 13) + T(x + W - 27, y + 5, 'Korean', { z: 15, b: 800, c: 'bg' }) : '');
  const lab = (x, y, lines, a, c) => lines.map((t, i) => T(x, y + i * 19, t, { a: a || 'start', z: 16, b: 600, c: c || 'ink' })).join('');
  const src = (x, y, lines, a) => lab(x, y, lines, a, 'mute');
  /* 사고 언어 갈래 배경 */
  let s = B(8, 262, 1392, 136, BLUE, 'var(--bs)', 12, 1) + T(1390, 254, 'thinking-language branch · parallel nodes that do not cite each other', { a: 'end', z: 17, b: 800, c: 'blue' });
  s += [[20, 30, 'Pinch', '2024-01 · 40 multilingual', 'sf'], [400, 30, 'Aya Dataset', '2024-02 · native writing', 'sf'], [1100, 30, 'UPDESH', '2025-09 · 2-track synthesis', 'sf'],
    [400, 170, 'RLHF Can Speak', '2024-07 · native vs transl.', 'sy'], [760, 170, 'Arbitrage', '2024-08 · teacher choice', 'sy'],
    [20, 330, 'Long CoT', '2025-08 · translated traces', 'th'], [300, 330, 'Yi-Sang', '2025-10 · En-anchored mix', 'th', 1], [580, 330, 'M-Thinker', '2025-10 · lang.-match RL', 'th'],
    [860, 330, 'KORMo', '2025-10 · Korean CoT SFT', 'th', 1], [1140, 330, 'ReasonXL', '2026-04 · parallel traces', 'th'],
    [1400, 470, 'Bridges', '2026-09 · mix recipe', 'mx']].map((a) => nd.apply(null, a)).join('');
  s += [['DataSmith', 'tool research → synthesis'], ['Code-Switched RLVR', 'mixed-language RL tasks'], ['GRPO Beyond English', 'English vs native rewards'], ['Think in English', 'LuckyStar 111B'], ['Layer Swap', 're-measures equal-budget gap']]
    .map((c, i) => B(20 + i * 276, 572, 250, 48, ST.c[0], ST.c[1], 10, 1) + T(145 + i * 276, 593, c[0], { z: 17, b: 800, c: 'mute' }) + T(145 + i * 276, 613, c[1], { z: 15, b: 500, c: 'mute' })).join('');
  const e = src(20, 106, ['source: external · instruction data', 'skews English (no earlier limit stated)'])
    + src(410, 106, ['source: external · instr.', 'up to 100% English'])
    + src(20, 186, ['source: external · Okapi translated pref.', 'loses to Aya 23 without pref.'])
    /* 2 Pinch ⇢ UPDESH (재료) */
    + PL([[145, 30], [145, 12], [1225, 12], [1225, 28]], NEW, 1) + lab(700, 6, ['evidence that reasoning can be translated (material)'])
    /* 1 Aya → UPDESH */
    + AR(650, 52, 1098, 52, NEW, 2.5) + lab(668, 44, ['broad, little culture content (Aya Collection)'])
    /* 9 Aya ⇢ RLHF */
    + AR(620, 86, 620, 168, SUB, 2, 1) + lab(632, 122, ['evidence of scarcity · quality'])
    /* 8 Aya ⇢ Bridges (재료) */
    + PL([[650, 74], [1070, 74], [1070, 146], [1640, 146], [1640, 468]], INK, 1) + lab(1628, 138, ['NR data source (Aya Collection)'], 'end')
    /* 3 RLHF ⇢ Arbitrage */
    + AR(650, 198, 758, 198, SUB, 2.5, 1) + lab(1020, 192, ['single-teacher synthesis ·', 'strongest teacher varies by language'])
    /* 사고 언어 노드의 출처 라벨 */
    + src(20, 290, ['external: English-only prior work ·', '32B target-lang. −28.8%'])
    + src(300, 290, ['external: translated corpora ·', 'HAE-RAE 35.24 → 15.34'])
    + src(580, 290, ['external: SFT trades accuracy', 'for language · soft lang. reward'])
    + src(860, 290, ['external: closed data · no open', 'Korean reasoning data'])
    + src(1140, 290, ['external: forcing the language', 'cuts accuracy (Qi et al. 2025)'])
    /* 5 M-Thinker → Bridges */
    + PL([[705, 386], [705, 420], [1440, 420], [1440, 468]], BLUE) + lab(720, 414, ['math RL only · open-ended MIST 30 · low-resource tier L2 99.6% → 71.6%'])
    /* 6 Yi-Sang ⇢ Bridges */
    + PL([[425, 386], [425, 446], [1490, 446], [1490, 468]], BLUE, 1) + lab(440, 440, ['criterion set by Bridges: monolingual users cannot read mixed traces through'])
    /* 4 Long CoT → Bridges */
    + PL([[145, 386], [145, 498], [1398, 498]], BLUE) + lab(160, 490, ['trained per language · mixing unexamined'])
    /* 7 ReasonXL ⇢ Bridges */
    + PL([[1390, 358], [1540, 358], [1540, 468]], BLUE, 1) + lab(1410, 318, ['shares translate-train premise ·', '5 European languages'])
    + src(1660, 548, ['external: Muennighoff 2023'], 'end');
  const LG = [['sf', 'Transl. vs native'], ['sy', 'Synth. signal'], ['th', 'Thinking lang.'], ['mx', 'Mix recipe']];
  const lg = LG.map((g, i) => { const x = (i % 2) * 230, y = Math.floor(i / 2) * 34; return B(x, y, 28, 22, ST[g[0]][0], ST[g[0]][1], 6) + T(x + 38, y + 18, g[1], { a: 'start', z: 17, b: 600 }); }).join('')
    + L(0, 80, 40, 80, 'stroke:var(--mute);stroke-width:2.5;stroke-dasharray:8 6') + T(50, 86, 'dashed: partial · material', { a: 'start', z: 16, b: 600, c: 'mute' })
    + B(250, 68, 60, 24, NEW, NEW, 12) + T(280, 86, 'Korean', { z: 14, b: 800, c: 'bg' }) + T(320, 86, 'open data', { a: 'start', z: 16, b: 600, c: 'mute' });
  slides.push({ part: 'p1', sub: 'Lineage map', title: 'Multilingual data: four branches,\nand **thinking nodes cite no peer**', short: 'Lineage map',
    cues: [cue('How to read', 'Labels are the remaining limits of earlier data; "source: external" means the problem did not come from earlier data. Dashed lines cite without taking the earlier limit as the problem (partial link) or take only the data (material)'),
      cue('Missing arrows', 'No citation goes from the first two branches to the thinking-language branch. The 2025 shift in question came from R1-style reasoning models (external). Pinch → Bridges and Long CoT → ReasonXL lack citations in the papers, so they are not drawn')],
    foot: foot('Label sources: UPDESH §2 · §3, RLHF Can Speak §1 · §2.1, Arbitrage §1 · §5, Bridges §1 · §2.2 · §4.2 · §4.4 · §6.1 · §6.3. Dashed boxes at the bottom are 2026 candidates.'),
    body: svg(1330, 192, 470, 100, G(.1, lg)) + svg(120, 312, 1680, 630, G(.15, s) + G(.3, e)) });
}
/* 차별점 축 */
{
  const axCard = (x, w, i, def, ex, rival, d) => cardS({ x, y: 352, w, h: 588, d, head: AXN[i] },
    sv(30, 84, w - 60, 50, axStrip(0, 0, [i], 64)) + inner(30, 146, w - 60, 21, def, 'b7')
    + '<div class="abs" style="left:30px;right:30px;top:226px;height:226px;border-radius:12px;background:var(--soft)"></div>' + inner(50, 242, w - 100, 19, ex, 'b5')
    + inner(30, 474, w - 60, 19, rival, 'b5 m'));
  slides.push({ part: 'p1', sub: 'Axes ① data side', short: 'Axes: data',
    title: 'Three data-side axes: source, language coverage\nand **cultural grounding**',
    cues: [cue('Reading the axis band', 'The six-cell band at the top right of data slides holds this slide’s and the next slide’s six axes, and only the axes a dataset dug into are green')],
    body: axCard(120, 540, 0, 'Translated, written by native speakers, or synthesized from native material?', '<b>Translated</b>: "Tom has 20 dollars …" (Pinch · Long CoT)<br><b>Native writing</b>: "Minji … with 20,000 won …" (Aya Dataset)<br><b>Native grounded synthesis</b>: Wikipedia paragraph → instruction (UPDESH)', 'Where they compete: scale up while cutting translationese and cultural gaps', .2)
      + axCard(690, 540, 1, 'How many languages, with how many items each?', '12 languages × 3–4 each (Pinch)<br>→ preferences in 23 languages (RLHF Can Speak)<br>→ 2.54M per language (ReasonXL)<br>→ sparse seeds + multilingual non-reasoning (Bridges)', 'Where they compete: reach untrained languages with little data per language', .32)
      + axCard(1260, 540, 5, 'Does it carry the target region’s knowledge · norms?', 'dollars · ballpark hot dogs (translated)<br>→ won · convenience-store triangle kimbap (native)<br>→ grounded in regional Wikipedia (UPDESH)', 'Where they compete: regional knowledge that translation cannot create', .44) });
  slides.push({ part: 'p1', sub: 'Axes ② training side', short: 'Axes: training',
    title: 'Training-side axes: teacher choice,\nthinking language and **signal type**',
    cues: [],
    body: axCard(120, 540, 2, 'Does one teacher write synthetic answers, or is one chosen per language · prompt?', 'single teacher (Command R+ in RLHF Can Speak)<br>→ best-RM answer from a teacher pool (Arbitrage)', 'Where they compete: avoid teacher bias in weak languages', .2)
      + axCard(690, 540, 3, 'Are reasoning traces in English, in the target language, or mixed?', 'English thinking + Korean answer<br>→ target-language thinking (Long CoT · KORMo · ReasonXL)<br>→ English-anchored mix (Yi-Sang)', 'Where they compete: more target-language thinking without losing accuracy', .32)
      + axCard(1260, 540, 4, 'Is multilingual data used only for SFT, or extended to preference · RL rewards?', 'SFT instructions (Pinch · Aya)<br>→ preference pairs (RLHF Can Speak)<br>→ language-match reward RL (M-Thinker)', 'Where they compete: get reward signals outside English', .44) });
}
mapSlide(PMAPCFG, 'p1', 0, 'Multilingual datasets changed different cells,\nfrom **prompts to rewards**', 'Pipeline map');

/* ---------- PART 2 번역 대 원어 SFT ---------- */
mapSlide(PMAPCFG, 'p2', 2, 'The translated-vs-native SFT branch changed\n**prompt sources and the language mix**', 'Transl. vs native map');
/* 논문마다 첫 장(변화 장) 위쪽에 ① 막힌 점과 ② 핵심 통찰, 마지막 장에 ④ 근거(조건 포함)와 ⑤ 남은 한계를 둔다 */
chg({ part: 'p2', sub: 'Pinch: what changed', short: 'Pinch change', ax: [1], bh: 190,
  title: 'Pinch mixed **40 multilingual examples**\ninto English-only instruction data',
  why: 'The paper states no limit of earlier data. The real motivation is that instruction data are mostly English and natural instructions · responses are hard to collect per language (source: external). So it asks how far English instruction tuning transfers to other languages and how much multilingual data is needed',
  key: 'In models pretrained on hundreds of languages, instruction tuning transfers across languages, so the diversity of putting even a few examples of many languages in the tuning set, rather than the amount per language, decides multilingual instruction following',
  head: 'How much instruction data per language makes a model follow instructions in it?',
  left: ['Origin: English instructions (LIMA · OASST)', ln(22, 60, 640, 20, '<b>Instruction</b>: ' + Q_EN.slice(0, 42) + '…"', 'b5') + ln(22, 108, 640, 20, '<b>Response</b>: English', 'b5')
    + ln(22, 176, 640, 20, 'not a single instruction in another language', 'b8 am')],
  op: 'replace 1% of English with multilingual examples',
  right: ['Pinch tuning set', ln(22, 52, 660, 18, '<b>English</b>: 99% of the same budget', 'b5') + ln(22, 96, 660, 18, '<b>Multilingual</b>: 3–4 each in 11 languages, 40 in total', 'b5')
    + ln(22, 140, 660, 18, '<b>Source</b>: Google Translate parallel data from English', 'b5') + ln(22, 184, 660, 19, 'a few per language lift instruction following in that language', 'b8 g')],
  foot: foot(pp('pinch') + ' §1 · §2 · §3.2. Instructions are illustrative.') });
slides.push({ part: 'p2', sub: 'Pinch: build', short: 'Pinch build', ax: [1],
  title: 'Per-language data is scarce, so mix a little:\n**≥ monolingual in 8 / 12 languages**',
  cues: [],
  foot: foot(pp('pinch') + ' §3.2 · §3.4 · §7 · Fig. 3–6. Scores are relative to a model tuned on that language alone, judged by PaLM 2-L (50 = equal).'),
  body: flowCard([['LIMA 1,000 + OpenAssistant 3,640', 'fixed budget of 4,640'], ['parallelized into 12 languages by Google Translate', '', 1], ['replace part of English with multilingual', '1% = 40 · even mix is 1/12 per language', 1], ['PaLM 2-S tuning', 'evaluated on 617 translated AlpacaFarm instructions']])
    + proof(800, '④ Controlled comparison: PaLM 2-S, only languages vary',
      stat(40, 86, 920, '8 / 12 languages', 'languages where an even 12-language mix, with 12× fewer examples per language, matches or beats a monolingual model', true)
      + stat(40, 214, 920, 'saturates near 50', 'with 1 → 6 training languages, the untrained average nears 50 at 3–4')
      + inner(40, 326, 920, 18, 'Same 4,640 items in every run. The effect of 1% English → 40 multilingual examples is only in figures (Fig. 3 · 4), so no numbers are given', 'b5 m'))
    + tail5(768, 172, 'The limitations section says the data are Google Translate translations rather than native writing, the main experiments cover 12 languages, and there is only one model, PaLM 2. From the setup, scores are relative to monolingual models and the evaluation instructions are also translated',
      'Multilingual instruction data widen the number of languages before the amount per language. But this comes from translated data and a single model') });
chg({ part: 'p2', sub: 'Aya Dataset: what changed', short: 'Aya change', ax: [0, 1], bh: 190,
  title: 'Aya Dataset replaced translated data\nwith **text by fluent speakers**',
  why: 'Existing instruction data are almost all English or English-derived: English share 100% in Alpaca · Flan 2022, 45% in Okapi, 39% in xP3 (source: external). Translation adds bias and misses cultural context; templates give low diversity. These limits are not measured with training experiments',
  key: 'Data become natural and culturally representative only when fluent speakers write, edit and rate them; language coverage is widened separately by Aya Collection, built from templates · translation',
  head: 'How to make target-language instruction data without translation?',
  left: ['Origin: translated · templated (xP3 · Okapi etc.)', ln(22, 60, 640, 20, '<b>Instruction</b>: "Tom has 20 dollars. He …"', 'b5') + ln(22, 108, 640, 20, '<b>Response</b>: English response translated', 'b5')
    + ln(22, 176, 640, 20, 'translationese and US context remain', 'b8 am')],
  op: 'fluent speakers write · re-annotate · rate',
  right: ['Aya Dataset sample', ln(22, 52, 660, 18, '<b>Write</b>: a speaker writes "Minji … 20,000 won …" + answer', 'b5') + ln(22, 96, 660, 18, '<b>Re-annotate</b>: another speaker rewrites a response', 'b5')
    + ln(22, 140, 660, 18, '<b>Rate</b>: peers give 1–5 and thumbs up · down', 'b5') + ln(22, 184, 660, 19, 'written, edited and rated by native speakers', 'b8 g')],
  foot: foot(pp('aya') + ' Abstract · §1 · §2.1 · §2.3 · Table 1. Instructions are illustrative.') });
{
  const bars = vbars([['Aya original', 0.81, NEW, 'about 0.81', 'g'], ['xP3', 0.50, 'var(--soft2)', 'about 0.50']], 0, 200, 200, 330, 170, 230);
  slides.push({ part: 'p2', sub: 'Aya Dataset: build', short: 'Aya build', ax: [0, 1],
    title: 'Speakers write to avoid translation bias:\napproval **0.81 (uncontrolled)**',
    cues: [],
    foot: foot(pp('aya') + ' §2.3 · §3.1 · §3.3 · §5.1 · §5.2 · §9 · Table 2. Approval is the paper’s "approximately" value, averaged over 40 datasets with 20+ feedback items.'),
    body: flowCard([['2,997 people · 119 countries', 'Aya Annotation Platform'], ['native writing + re-annotation', 're-annotations kept only at edit distance ≥ 5', 1], ['peer rating · weighted by Aya Score', ''], ['204,114 items · 65 languages', 'original 138,844 · Collection 513M · 114 languages', 1]])
      + proof(800, '④ No controlled comparison: human-rated data quality', sv(40, 60, 920, 260, bars)
        + inner(40, 340, 920, 18, 'There are no training experiments, so training effects are unverified. The approval ratio is the share marked good by people', 'b5 m'))
      + tail5(768, 172, 'Limitations: narrow language · dialect coverage, no code-switching, concentrated annotators (top 5 wrote 12 languages entirely). From the setup: no training test, Aya Collection (templates · translation) has unchecked cultural content, and Aya Dataset has 7,757 NLLB-fix re-annotations',
        'Keep native-written data as the quality baseline, fill scale with translation · synthesis, and measure training effects separately') });
}
chg({ part: 'p2', sub: 'UPDESH: what changed', short: 'UPDESH change', ax: [0, 5], bh: 220,
  title: 'UPDESH split translation-centered instructions\ninto **translation + native tracks**',
  why: 'Translation-centered data (Bactrian-X · mAlpaca · LIMA-X) skew to basic instruction following and lack advanced reasoning and cultural grounding (source: external). Aya Collection is broad but has little culture-specific content and is mostly short single turns. These limits are not measured',
  key: 'Reasoning is nearly language · culture independent, so English data can be translated (citing Pinch), but generative ability depends on cultural awareness and naturalness, so it is generated natively from target-language Wikipedia',
  head: 'How to split what to translate from what to create natively?',
  left: ['Origin: translation-centered (Bactrian-X · Aya Coll.)', ln(22, 60, 640, 20, '<b>Instruction</b>: short single turn translated from English', 'b5') + ln(22, 108, 640, 20, '<b>E.g.</b>: "Tom has 20 dollars …" → arithmetic answer', 'b5')
    + ln(22, 164, 640, 20, 'few items ask about local culture · knowledge', 'b8 am')],
  op: 'reasoning translated · generative grounded in Wikipedia',
  right: ['Updesh sample (13 Indic languages)', ln(22, 52, 660, 18, '<b>Reasoning track</b>: translate English math · logic items', 'b5') + ln(22, 96, 660, 18, '<b>Generative track</b>: native data from Hindi Wikipedia', 'b5')
    + ln(22, 160, 660, 19, 'choose the source by task type', 'b8 g')],
  foot: foot(pp('upd') + ' §2 · §3. Items are illustrative.') });
{
  const bars = vbars([['Updesh', 36.41, NEW, '36.41', 'g'], ['Bactrian-X', 23.81, 'var(--soft2)', '23.81'], ['IndicAlign', 15.67, 'var(--soft2)', '15.67'], ['Aya', 9.69, 'var(--soft2)', '9.69']], 0, 5, 70, 215, 150, 230);
  slides.push({ part: 'p2', sub: 'UPDESH: build', short: 'UPDESH build', ax: [0, 5],
    title: 'Translations miss culture, so 2 tracks:\n**generation won**, NLU was mixed',
    cues: [],
    foot: foot(pp('upd') + ' §5 · §5.1 · §7 · Table 3 · Table 11 · Table 12. NLG is the ChrF average. Aya was matched at 7M and IndicAlign at 7.3M; Bactrian-X as is.'),
    body: flowCard([['translate English reasoning data', 'reasoning track'], ['Wikipedia · cultural sources in 13 languages', 'grounding for the generative track', 1], ['native generation with open models', ''], ['about 9.5M items', '13 Indic languages + English', 1]])
      + proof(800, '④ Data-swap comparison: NLG avg, same Llama-3.1-8B', sv(40, 60, 920, 260, bars)
        + inner(40, 340, 920, 18, 'NLU average is lower for Updesh, 42.89, than Bactrian-X, 45.37. The mix ablation (NLU/NLG): 2 tracks 43.97/32.28, native generation only 48.48/19.73, translated reasoning only 41.53/8.18', 'b5 m'))
      + tail5(768, 172, 'Limitations: LLM judges agree with humans 96–98% on toxicity but 45–60% on fluency · persona, and relying on Wikipedia can miss less documented rural · minority cultures. From the setup, no comparison swaps translation and native generation on the same tasks',
        'Build generative · cultural tasks from native sources and fill math · logic by translation. Which source is better is conditional, since tasks changed together in the comparison') });
}

/* ---------- PART 3 합성 신호 ---------- */
mapSlide(PMAPCFG, 'p3', 3, 'The synthetic-signal branch changed\n**the answering teacher and preference pairs**', 'Synth. signal map');
chg({ part: 'p3', sub: 'RLHF Can Speak: what changed', short: 'RLHF change', ax: [4, 1], bh: 220,
  title: 'RLHF Can Speak replaced translated pairs\nwith **native vs translated answers**',
  why: 'Earlier multilingual RLHF (Okapi) translated English Alpaca into preferences and trained per language, yet lost even to models without preference training (Aya 101 · Aya 23 8B) (source: external). No margin given; authors blame translation artifacts. Aya Dataset is cited for data scarcity',
  key: 'The bottleneck of multilingual alignment is preference data quality, not the optimizer, so contrasting a strong model’s native answer with a translated English answer from a weak model moves the model away from translationese',
  head: 'How to make multilingual preference pairs without translation artifacts?',
  left: ['Origin: translated preferences (Okapi)', ln(22, 60, 640, 20, '<b>Prompt</b>: English Alpaca instruction translated', 'b5') + ln(22, 108, 640, 20, '<b>Responses</b>: sampled from a model SFT’d on translations', 'b5')
    + ln(22, 164, 640, 20, 'translation artifacts; ranked on English back-translations', 'b8 am')],
  op: 'native-generated vs translated answer',
  right: ['RLHF Can Speak pair (23 languages)', ln(22, 52, 660, 18, '<b>Prompt</b>: ShareGPT prompt translated by NLLB, "Minji …"', 'b5') + ln(22, 96, 660, 18, '<b>Answer A</b>: written directly in Korean by Command R+', 'b5')
    + ln(22, 140, 660, 18, '<b>Answer B</b>: Command’s English answer translated; RM judges', 'b5') + ln(22, 184, 660, 19, 'native vs translated answer, same prompt', 'b8 g')],
  foot: foot(pp('rlhf') + ' §1 · §2.1 · §5 · Okapi, 2023, arXiv:2307.16039 §2.3. Prompt is illustrative.') });
{
  const grp = vbars([['RLOO English only', 46.4, 'var(--soft2)', '46.4'], ['RLOO 5', 54.4, NEW, '54.4', 'g'], ['RLOO 23', 54.0, NEW, '54.0', 'g']], 40, 10, 10, 150, 100, 200)
    + vbars([['DPO English only', 43.3, 'var(--soft2)', '43.3'], ['DPO 5', 43.8, 'var(--soft2)', '43.8'], ['DPO 23', 47.0, 'var(--soft2)', '47.0']], 40, 10, 470, 150, 100, 200);
  slides.push({ part: 'p3', sub: 'RLHF Can Speak: build', short: 'RLHF build', ax: [4, 1],
    title: 'Translated preferences are weak; go native:\nRLOO win rate **46.4% → 54.4%**',
    cues: [],
    foot: foot(pp('rlhf') + ' §2.1 · §2.2 · §4 Table 3 · 4 · 5 · §7. Win rate vs base judged by GPT-4-Turbo on 200 Dolly prompts in 23 languages. Bars start at 40.'),
    body: flowCard([['ShareGPT prompts into 23 languages by NLLB', ''], ['Command R+ native · Command translated answers', '', 1], ['chosen · rejected by Cohere RM', '91% of translated answers rejected'], ['DPO · RLOO on Aya 23 8B', 'English only · 5 · 23 languages, 50K budget', 1]])
      + proof(800, '④ Controlled comparison: Aya 23 8B, only languages vary', sv(40, 60, 920, 270, grp)
        + inner(40, 330, 920, 18, 'Same 50K budget. At 230K, DPO rises to 50.2% and RLOO falls to 53.4% (paper: possible reward over-optimization). English-only training gives RLOO a +7.3 win-loss margin on unseen languages', 'b5 m'))
      + tail5(768, 172, 'Limitations: ShareGPT seeds skew to the Global North, only 23 languages without dialects, only 8B. From the setup, rejected answers are both "translated" and "from a weaker model", confounding two factors, and one Cohere RM does both labeling and the RLOO reward',
        'Multilingual preference gains come from native-generated answers as chosen and widening to a few languages. The effect of going up to 23 depends on the method') });
}
chg({ part: 'p3', sub: 'Arbitrage: what changed', short: 'Arbitrage change', ax: [2], bh: 220,
  title: 'Arbitrage replaced single-teacher synthesis\nwith **picks from a teacher pool**',
  why: 'It groups earlier multilingual synthesis like RLHF Can Speak as single-teacher, citing literature that a single oracle teacher causes model collapse and bias propagation (source: external); multilingually no teacher is strong everywhere, so even which model to use is unclear. Not measured',
  key: 'Different models excel in different languages, so turning distillation into routing that picks the best generation from a teacher ensemble per prompt yields better data than any single teacher',
  head: 'Whose answers to use when the strongest teacher varies by language?',
  left: ['Origin: single-teacher synthesis', ln(22, 60, 640, 20, '<b>Prompt</b>: "Minji … with 20,000 won …"', 'b5') + ln(22, 108, 640, 20, '<b>Answer</b>: one teacher answers in every language', 'b5')
    + ln(22, 164, 640, 20, 'learns that teacher’s errors in weak languages too', 'b8 am')],
  op: 'pick an answer from the teacher pool per prompt',
  right: ['Arbitrage sample', ln(22, 52, 660, 18, '<b>Candidates</b>: answers from Gemma 2 · Llama 3 · Aya 23 etc.', 'b5') + ln(22, 96, 660, 18, '<b>Pick</b>: the answer with the highest reward-model score', 'b5')
    + ln(22, 140, 660, 18, '<b>Or</b>: a learned router picks the teacher before generation', 'b5') + ln(22, 184, 660, 19, 'answers from different teachers per language · prompt', 'b8 g')],
  foot: foot(pp('arb') + ' Abstract · §1 · §2 · §5. Prompt is illustrative.') });
{
  const bars = vbars([['RM pick · vs mean', 56.5, NEW, '56.5%', 'g'], ['router · vs mean', 25.6, 'var(--soft2)', '25.6%'], ['RM pick · vs best', 28.1, NEW, '28.1%', 'g'], ['router · vs best', 3.2, 'var(--soft2)', '3.2%']], 0, 3.0, 40, 225, 160, 230);
  slides.push({ part: 'p3', sub: 'Arbitrage: build', short: 'Arbitrage build', ax: [2],
    title: 'Strongest teachers vary by language, so pick:\n**+28.1% relative** vs best teacher',
    cues: [],
    foot: foot(pp('arb') + ' §4.1 · §4.2 · §4.3 · §7. Bars are relative gains (%) in GPT-4 win rate on Dolly-200 in 7 languages. "vs mean" is against the mean of 3 single teachers, "vs best" against the best single teacher (Gemma 2).'),
    body: flowCard([['10K UltraFeedback prompts', 'translated into 7 languages by NLLB = 70K'], ['each teacher in the pool answers', '', 1], ['pick answers by RM score (or router)', '', 1], ['Aya 23 8B student SFT', '']])
      + proof(800, '④ Controlled comparison: only the answer picking varies', sv(40, 60, 920, 270, bars)
        + inner(40, 340, 920, 18, 'Same student · same 70K. Mean win rate 51.8% vs random routing. A student on Llama 3’s native answers wins 48.9% more than one on translated Llama 3 English answers', 'b5 m'))
      + tail5(768, 172, 'Limitations: no safety evaluation, all teachers around 8B. From the setup: 7 test languages with no low-resource one, win rates only as relative %, a closed RM for routing, and responses grew from 76 to 160–242 tokens with judge length bias uncontrolled',
        'For multilingual synthesis, pick answers per language · prompt rather than choosing one teacher. A length-matched re-evaluation does not exist yet') });
}

/* ---------- PART 4 사고 언어 ---------- */
mapSlide(PMAPCFG, 'p4', 4, 'The thinking-language branch translated traces\nand **guarded the thinking language with rewards**', 'Thinking lang. map');
chg({ part: 'p4', sub: 'Long CoT: what changed', short: 'Long CoT change', ax: [3, 0], bh: 190,
  title: 'Long CoT got target-language thinking traces\n**by translating English gold traces**',
  why: 'Earlier multilingual long-CoT work studied only English-thinking models; outside English, high-quality SFT traces are scarce and RL rewards break language compliance (source: external). Switching only R1-Distill-Qwen-32B’s thinking language to the target drops AIME-Combined by 28.8% on average',
  key: 'The bottleneck of non-English long CoT is not understanding the input but sustaining long thinking in the target language, so directly supervising target-language thinking by translating English gold traces beats traces distilled with the target language forced',
  head: 'Where to get target-language thinking traces?',
  left: ['Origin: English gold traces (s1k, 1,000 items)', ln(22, 60, 640, 20, '<b>Problem</b>: competition math problem (English)', 'b5') + ln(22, 108, 640, 20, '<b>Thinking</b>: long English R1 thinking · no correctness filter', 'b5')
    + ln(22, 176, 640, 20, 'no traces that think in the target language', 'b8 am')],
  op: 'translate whole traces with Gemini-2.0-Flash',
  right: ['Translated-s1k sample', ln(22, 52, 660, 18, '<b>Translated</b>: problem · thinking · answer in the target', 'b5') + ln(22, 96, 660, 18, '<b>Baseline Distilled-s1k</b>: R1 forced to think in target', 'b5')
    + ln(22, 140, 660, 18, '<b>Caveat</b>: distilled resampled for language only; source unfiltered too', 'b5') + ln(22, 184, 660, 19, 'moves English R1 traces into the target language', 'b8 g')],
  foot: foot(pp('lcot') + ' §2 · §3 · §4 · §6.1. s1k has no correctness filter: s1, 2025, arXiv:2501.19393 §2.') });
{
  const tb = mtab([['non-English average', 'Translated', 'Distilled'], ['MATH-500', '78.3', '72.8'], ['AIME-Combined', '20.8', '17.5'], ['MMLU-ProX', '45.5', '39.8']], [0, 360, 620], 900, (i, j) => i > 0 && j === 1);
  slides.push({ part: 'p4', sub: 'Long CoT: build', short: 'Long CoT build', ax: [3, 0],
    title: 'Lacking target traces, translate gold traces:\nahead of distillation **78.3 vs 72.8**',
    cues: [],
    foot: foot(pp('lcot') + ' §6.1 · §6.2 Table 2 · B.5 Table 12 · B.6. Correct only if it thinks in the target language and passes language compliance. s1k correctness share: s1, arXiv:2501.19393 §2.'),
    body: flowCard([['s1k: 1,000 English gold traces', ''], ['translated by Gemini-2.0-Flash', 'Translated-s1k', 1], ['baseline: R1 distillation + forced language', 'resample until language compliance passes'], ['SFT on Qwen3-8B-Base per language', '5 epoch', 1]])
      + proof(800, '④ Controlled comparison: Qwen3-8B-Base, 1,000/language', sv(40, 84, 920, 180, tb)
        + inner(40, 270, 920, 18, 'Same base model and data size in both arms. Only Marathi favors distillation; Olmo3-7B-Instruct’s MATH-500 gap is small, 51.5 vs 49.0. Caveat: s1k has no correctness filter, so neither dataset guarantees correct answers', 'b5 m'))
      + tail5(768, 172, 'The paper leaves open how it behaves with more data, and whether distillation regains the edge as teachers’ multilingual ability improves. From the setup, models use 1,000 per language · SFT only · one language each, so mixing several languages was not studied',
        'Build target-language thinking SFT data by translating English traces rather than distilling into the target language. Stronger teachers may change this', NOLIM) });
}
chg({ part: 'p4', sub: 'Yi-Sang: what changed', short: 'Yi-Sang change', ax: [3, 0], bh: 220,
  title: 'Yi-Sang replaced Korean CoT on translations\nwith **native prompts + mixed CoT**',
  why: 'Korean pipelines on translated corpora (lightblue · DNA-R1) lose quality to translation artifacts (source: external). Qwen2.5-1.5B-Instruct on translated OpenThoughts-114K, 5 epochs: MATH 25.48 → 74.35 but HAE-RAE 35.24 → 15.34. English-only thinking piles up noise; Korean-only weakens reasoning',
  key: 'Using native user prompts as is, and thinking with English as the anchor while keeping Korean key words and quotations (Language-Mixed CoT), preserves both English reasoning ability and the Korean prompt’s meaning',
  head: 'Which language should the model think in for a Korean prompt?',
  left: ['Origin: translated English reasoning (OpenThoughts)', ln(22, 60, 640, 20, '<b>Problem</b>: "Tom has 20 dollars. He …" (translated)', 'b5') + ln(22, 108, 640, 20, '<b>Thinking</b>: translated Korean thinking', 'b5')
    + ln(22, 164, 640, 20, 'translationese prompt · no Korean context', 'b8 am')],
  op: 'native prompts + English-anchored mixed CoT',
  right: ['Yi-Sang sample', ln(22, 52, 660, 18, '<b>Problem</b>: native web Q&amp;A prompt, "Minji … 20,000 won …"', 'b5') + ln(22, 96, 660, 18, '<b>Thinking</b>: "samgak-gimbap 3-gae" costs 3 × 1,500 = 4,500', 'b5')
    + ln(22, 140, 660, 18, '<b>Answer</b>: "15,500 won is left" (in Korean)', 'b5') + ln(22, 184, 660, 19, 'thinking mostly English, Korean key words kept', 'b8 g')],
  foot: foot(pp('yis') + ' §1 · §4 · Table 1. Item and thinking are illustrative.') });
{
  const tb = mtab([['CoT language', 'Gemma-3-4B  HRB · MCLM · KMMLU-R', 'Kanana-1.5-8B  HRB · MCLM · KMMLU-R'], ['English only', '50.3 · 48.1 · 52.2', '66.2 · 60.5 · 64.0'], ['Korean only', '40.6 · 25.6 · 42.5', '67.2 · 31.8 · 53.4'], ['English · Korean mix', '54.9 · 55.8 · 53.0', '74.6 · 57.4 · 64.4']], [0, 340, 900], 1400, (i, j) => i === 3 && j > 0);
  slides.push({ part: 'p4', sub: 'Yi-Sang: CoT language comparison', short: 'Yi-Sang comparison', ax: [3],
    title: 'Changing only the CoT language on equal data,\n**Korean-only thinking broke math**',
    cues: [],
    foot: foot(pp('yis') + ' §4 Table 2. At least 50,000 items · 5 epochs · generated by Qwen3-32B. HRB = HAE-RAE Bench (Korean culture · knowledge), MCLM = multilingual math.'),
    body: cardS({ x: 120, y: 352, w: 1680, h: 330, d: .2, cls: 'gl', head: '④ Controlled comparison: same model · prompts, only the CoT language varies' }, sv(40, 80, 1600, 220, tb))
      + cardS({ x: 120, y: 702, w: 820, h: 238, d: .35, head: 'How to read' },
        inner(36, 80, 748, 19, 'Math (MCLM) rises only with the English anchor, and the gain of mixing over English-only comes mainly from cultural tasks (HRB). For Kanana, English-only beats mixing on MCLM, and Chinese · Russian anchors give MCLM similar to or below Korean-only', 'b5'))
      + cardS({ x: 960, y: 702, w: 840, h: 238, d: .45, cls: 'gl', head: 'So,' },
        inner(36, 80, 768, 19, 'Korean reasoning data keep thinking anchored in English and preserve Korean key words. The belief that "thinking in English is better" is <b class="g">supported, not overturned</b>, by this result', 'b5')) });
}
slides.push({ part: 'p4', sub: 'Yi-Sang: build', short: 'Yi-Sang build', ax: [3, 0],
  title: 'Mixed CoT from 5.79M native prompts\nraised 9 models by **18.6 points**',
  cues: [],
  foot: foot(pp('yis') + ' §5.1 · §5.3 · §6 · Table 4 (64.0 · 59.6) · Table 5 · D.3. +18.6 is the 9-model average gain in the paper’s abstract. About 24% = 62k / 260k (the components the paper lists sum to 251k). The HF card row count (' + ref('YiSang-HighQuality', 'https://huggingface.co/datasets/KOREAson/YiSang-HighQuality') + ' 283,687) is defined differently from the paper’s 260k.'),
  body: flowCard([['5.79M native Korean prompts', 'web Q&A · exams · STEM · code'], ['mixed CoT generated by Qwen3-32B', 'drop outside a 5–20% Hangul ratio', 1], ['3.7M traces → high-yield subset', ''], ['Yi-Sang-HQ 260k', 'includes 62k (about 24%) translated OpenThought prompts', 1]])
    + proof(800, '④ Headline: 9 models before/after (controls: previous slide)',
      stat(40, 86, 920, '+18.6 points', '9-model average of the gain in the 9-benchmark average', true)
      + stat(40, 214, 920, '64.0 vs 59.6', 'KO-REAson-35B vs QwQ-32B, 9-benchmark average'))
    + tail5(768, 172, 'The paper: trails GPT-OSS-20B on competition math (AIME · KSM) with only ~60k translated OpenThought, subset chosen on held-in benchmarks risks overfitting, full 3.7M training and RL are future work. From the setup: ablations on only 4B · 8B, Korean only',
      'Start open Korean reasoning SFT from Yi-Sang-HQ, but add competition math separately and check on held-out benchmarks', NOLIM) });
chg({ part: 'p4', sub: 'M-Thinker: what changed', short: 'M-Thinker change', ax: [3, 4], bh: 200,
  title: 'M-Thinker added to the accuracy-only RL reward\n**a gate for language mismatch**',
  why: 'Reasoning models think in English or a wrong language on non-English input. R1-Distill-Qwen-7B: LC 8.32 · accuracy 58.58; prompt forcing 20.48 · 53.96; discourse-marker DIT (no training) 46.43 · 41.38, losing accuracy; accuracy-only RL gives LC 0.00. Earlier soft language rewards (Park 2025 etc.) are weak (source: external)',
  key: 'Using the model’s own English reasoning path as teacher, rewarding how well target-language thinking aligns with it (CTA), and blocking the reward at −1 on language mismatch (hard LC gate) raises both language consistency and accuracy',
  head: 'How to keep the language without losing accuracy?',
  left: ['Origin: translated Light-R1-SFTData', ln(22, 60, 640, 20, '<b>Problem</b>: "Minji … with 20,000 won …"', 'b5') + ln(22, 108, 640, 20, '<b>Rollout</b>: "3 × 1,500 = 4,500, so …" thinking in English', 'b5')
    + ln(22, 164, 640, 20, 'rewarded for a correct answer even in the wrong language', 'b8 am')],
  op: 'LC gate + accuracy + CTA reward', metric: 'LC & correct, same 1.5B', B: [8.08, '8.08 (no LC · CTA)'], A: [36.88, '36.88 (full)'], keep: 'same 1.5B cold-start model · RL data · MMATH eval', labs: ['Before', 'After', 'Changed', 'Held fixed'], labs5: ['① Where it was stuck', '② Key insight'],
  right: ['M-Thinker reward', ln(22, 52, 660, 18, '<b>LC gate</b>: reward −1 if thinking · answer are not Korean', 'b5') + ln(22, 96, 660, 18, '<b>Accuracy</b>: bonus for 15,500 won', 'b5')
    + ln(22, 140, 660, 18, '<b>CTA</b>: judge checks Korean CoT against its English path', 'b5') + ln(22, 184, 660, 19, 'accuracy competes only among rollouts that kept the language', 'b8 g')],
  foot: foot(pp('mth') + ' Abstract · §1 · §3.3 Eq. 8 · §4.3 · Table 1. Item is illustrative. Bars: Table 3 "both satisfied" (MMATH overall avg). Bars start at 0.') });
{
  const tb = mtab([['Reward setup (1.5B)', 'LC', 'accuracy', 'both met'], ['full (LC gate + CTA)', '91.83', '39.90', '36.88'], ['CTA removed', '95.80', '35.78', '34.43'], ['LC removed', '17.80', '50.52', '9.33'], ['both removed', '15.48', '50.04', '8.08']], [0, 360, 540, 720], 900, (i, j) => i === 1 && j === 3);
  slides.push({ part: 'p4', sub: 'M-Thinker: build', short: 'M-Thinker build', ax: [3, 4],
    title: 'Accuracy trades off with language; new reward:\nwithout LC **36.88 falls to 9.33**',
    cues: [],
    foot: foot(pp('mth') + ' §4.1 · Table 1 · Table 3 · App. C.3 · Limitations. MMATH overall average.'),
    body: flowCard([['Light-R1-SFTData, about 76K', 'translated to Ja · Ko · Fr · Pt · Th by DeepSeek-V3'], ['cold-start SFT, about 20K', ''], ['GRPO: LC gate + CTA reward', '3K per language per iteration · 2 rounds', 1], ['evaluated on MMATH', '5 training + untrained languages']])
      + proof(800, '④ Controlled comparison: 1.5B cold-start, only reward varies', sv(40, 70, 920, 260, tb)
        + inner(40, 316, 920, 18, 'Same cold-start data. 7B Iter-2 accuracy 63.66 beats the original 58.58, but 4B at 71.56 is below the original 77.48', 'b5 m'))
      + tail5(768, 172, 'Limitations: 5 languages (3K each) · 2 RL rounds · 1.5B–7B, language detection by langdetect only, CTA unreliable in extremely low-resource languages the judge does not know. From the setup: math only, and 1.5B has LC around 80% on untrained languages',
        'In the RL stage, fix the response language with a gate that blocks the reward on wrong language. Check the effect beyond math separately') });
}
chg({ part: 'p4', sub: 'KORMo: what changed', short: 'KORMo change', ax: [0, 3], bh: 190,
  title: 'KORMo replaced English CoT on English queries\nwith **released Korean traces**',
  why: 'The paper states no limit of earlier data. The real motivation is that open-weight models do not release data · preprocessing · code · training logs, and fully open model development skews English (source: external). On the post-training side, no large open Korean reasoning data exist',
  key: 'Instead of building new SFT data, it mixes and filters Korean reasoning synthesized in earlier stages with open data, and for Korean IF puts a language-signal token before the thinking span on translated queries so the model thinks only in Korean',
  head: 'How to build open Korean reasoning SFT data?',
  left: ['Origin: English queries (Nemotron-Post-Training)', ln(22, 60, 640, 20, '<b>Query</b>: "Tom has $20. He buys …" (English)', 'b5') + ln(22, 108, 640, 20, '<b>Response</b>: English thinking + English answer', 'b5')
    + ln(22, 176, 640, 20, 'no Korean thinking data released anywhere', 'b8 am')],
  op: 'Korean trace generation · language-signal token',
  right: ['KORMo SFT sample', ln(22, 52, 660, 18, '<b>Ko-Reasoning</b>: English query + Korean CoT by Qwen3-235B', 'b5') + ln(22, 116, 660, 18, '<b>IF</b>: translated query, Korean-only CoT after a signal token', 'b5')
    + ln(22, 184, 660, 19, 'releases mix · token counts · generators in tables', 'b8 g')],
  foot: foot(pp('kor') + ' §1 · §4.1 · §5 · §6.1. Query is illustrative.') });
{
  const bars = vbars([['KORMo-10B', 8.61, NEW, '8.61', 'g'], ['Qwen3-8B', 8.50, 'var(--soft2)', '8.50'], ['Gemma3-12B', 8.56, 'var(--soft2)', '8.56']], 8, 300, 80, 290, 170, 230);
  slides.push({ part: 'p4', sub: 'KORMo: build', short: 'KORMo build', ax: [0, 3],
    title: 'No open Korean reasoning data, so build it:\nSFT average **8.61 (uncontrolled)**',
    cues: [],
    foot: foot(pp('kor') + ' §6.1 Table 19 · §6.2 · §7 Table 22. Average of MT-Bench · KO-MT-Bench · LogicKor graded by GPT-4o, non-reasoning mode. Bars start at 8.'),
    body: flowCard([['Ko-Reasoning 3,377.7M tokens', 'Qwen3-235B-A22B · English queries + Korean traces', 1], ['mixed with open data', 'SmolTalk2 · Nemotron-Post-Training v1'], ['three filter stages', 'drop uuid duplicates · right:wrong 1:1 · over 16,384 tokens'], ['Base 6.49B + IF 1.53B = 8.02B tokens', '', 1]])
      + proof(800, '④ No controlled comparison: headline of the SFT-only model', sv(40, 60, 920, 260, bars)
        + inner(40, 340, 920, 18, 'No comparison varies Korean vs English thinking, translated data, or the signal token', 'b5 m'))
      + tail5(768, 172, 'The paper: preference data (APO · ORPO) built but not trained on due to GPU limits, reasoning mode not evaluated, weak on KoBALT so more post-training is needed. From the setup, translation fidelity and thinking quality of the Korean data were not checked',
        'Use KORMo data as a starting point for open Korean SFT, and check directly whether Korean thinking beats English thinking', NOLIM) });
}
chg({ part: 'p4', sub: 'ReasonXL: what changed', short: 'ReasonXL change', ax: [3, 1], bh: 190,
  title: 'ReasonXL moved English reasoning SFT wholesale\ninto **parallel traces in 5 languages**',
  why: 'Models think in English on non-English problems, and prompt-forcing the language costs accuracy (Qi et al. 2025 etc., source: external). Corpora are English-heavy, small or traceless. In the paper’s baselines, SmolLM3-3B and OpenThinker3-7B think in the target language 0% of the time in all 4 languages',
  key: 'SFT on a large parallel reasoning corpus position-aligned across languages can move the thinking language, and RLVR afterward recovers lost accuracy, so English is not required for high-quality reasoning',
  head: 'How to build data large enough to move the thinking language wholesale?',
  left: ['Origin: English reasoning SFT (Nemotron-Cascade etc.)', ln(22, 60, 640, 20, '<b>Problem · thinking · answer</b>: all English', 'b5') + ln(22, 108, 640, 20, 'thinks in English even on <b>German problems</b>', 'b5')
    + ln(22, 176, 640, 20, 'no traces that think in the target language', 'b8 am')],
  op: 'position-aligned translation by Qwen3-32B',
  right: ['ReasonXL sample', ln(22, 52, 660, 18, '<b>The same problem</b> in 5 languages: En · De · Fr · It · Es', 'b5') + ln(22, 96, 660, 18, '<b>Prompt · thinking · answer</b> translated, positions aligned', 'b5')
    + ln(22, 140, 660, 18, '<b>Training</b>: SFT, then Dr.GRPO to recover accuracy', 'b5') + ln(22, 184, 660, 19, 'parallel traces with the same content per language', 'b8 g')],
  foot: foot(pp('rxl') + ' Abstract · §2 · §3 · §4.2.') });
{
  const tb = mtab([['Language (6-benchmark avg)', 'SmolLM3-3B', 'OpenThinker3-7B'], ['German', '63.5 → 55.8 → 63.7', '59.9 → 42.6 → 60.7'], ['Italian', '64.9 → 64.6 → 70.2', '63.3 → 44.2 → 64.7'], ['Spanish', '66.0 → 62.5 → 63.0', '69.9 → 51.7 → 57.6'], ['French', '64.5 → 60.9 → 61.8', '67.9 → 45.4 → 58.7']], [0, 300, 620], 900, (i, j) => i <= 2 && i > 0 && j > 0);
  slides.push({ part: 'p4', sub: 'ReasonXL: build', short: 'ReasonXL build', ax: [3, 1],
    title: 'Models think in English; translate the traces:\nafter RL **German · Italian ≥ original**',
    cues: [],
    foot: foot(pp('rxl') + ' §3 · Table 1 · §4.2 Table 2 · Table 6 · Limitations. Each cell: original model (English thinking) → +SFT → +SFT+Dr.GRPO.'),
    body: flowCard([['6 English reasoning SFT sets', ''], ['translated into 4 languages by Qwen3-32B', '76.6–77.2% pass filters (English source 97.2%)'], ['2,538,450 per language', '53.85B tokens across 5 languages', 1], ['SFT → Dr.GRPO', '100% target-language thinking after GRPO', 1]])
      + proof(800, '④ Comparison: same backbone, original → +SFT → +GRPO', sv(40, 70, 920, 260, tb)
        + inner(40, 326, 920, 18, 'No condition trains English thinking on the same data, so there is no controlled comparison of target-language vs English thinking', 'b5 m'))
      + tail5(768, 172, 'Limitations: only 3B · 7B and 5 typologically close European languages, translations not human-verified so translationese may remain, and Spanish · French keep a gap. From the setup, comparing only with the original model cannot isolate the thinking-language effect',
        'Move target-language thinking with large parallel SFT and recover accuracy with RLVR. SFT alone lowers accuracy') });
}

/* ---------- PART 5 혼합 recipe ---------- */
mapSlide(PMAPCFG, 'p5', 5, 'The mix-recipe branch changed the language mix to\n**English + translated seed + non-reasoning data**', 'Mix recipe map');
chg({ part: 'p5', sub: 'Bridges: what changed', short: 'Bridges change', ax: [1, 3], bh: 220,
  title: 'Bridges replaced per-language reasoning data\nwith **English + seeds + non-reasoning**',
  why: 'Open reasoning data are nearly all English; per-language reasoning systems are impractical. Long CoT trained per language, unmixed; M-Thinker-7B (math RL only) falls to 30 on open-ended MIST, L2 99.6% → 71.6% in the low tier. Bridges newly set the criterion that mixed traces are unreadable to monolinguals',
  key: 'Thinking ability is learned from abundant English reasoning (ER), the thinking language from small translated reasoning seeds (MR) and cheap multilingual non-reasoning data (NR), so mixing the three per batch generalizes target-language thinking even to languages without reasoning supervision',
  head: 'How to make the model think in the target language without reasoning data per language?',
  left: ['Origin: per-language reasoning (Long CoT · M-Thinker)', ln(22, 60, 640, 20, '<b>Per language</b>: build translated traces, train separately', 'b5') + ln(22, 108, 640, 20, '<b>Korean · Japanese · …</b> repeated per language', 'b5')
    + ln(22, 164, 640, 20, 'needs reasoning supervision for every language', 'b8 am')],
  op: 'mix ER + sparse MR + NR per batch',
  right: ['L2-Thinker mixed batch', ln(22, 52, 660, 18, '<b>ER</b>: English problem · English thinking (bulk)', 'b5') + ln(22, 96, 660, 18, '<b>MR</b>: "Minji … 20,000 won …" · Korean CoT (small seed)', 'b5')
    + ln(22, 140, 660, 18, '<b>NR</b>: Swahili general instruction · empty thinking block', 'b5') + ln(22, 184, 660, 19, 'unsupervised languages also think in the target', 'b8 g')],
  foot: foot(pp('brg') + ' Abstract · §1 · §2.1 · §4.2 · §4.4 · §6.1 · §6.3 · §7. Samples are illustrative.') });
{
  const mini = (vals, base, k, hi) => vbars(vals.map((v, i) => [v[0], v[1], i === hi ? BLUE : 'var(--soft2)', String(v[1]) + (v[2] || ''), i === hi ? 'blue' : 'ink']), base, k, 30, 120, 80, 200);
  const C = [['Coverage (MR languages)', mini([['1', 14], ['2', 35], ['10', 60]], 0, 2.6, 2), 'MGSM L2 rate, unsupervised languages'],
    ['NR share (MR 10%)', mini([['NR 0%', 46, '%'], ['NR 10%', 89, '%']], 0, 1.8, 1), 'unsupervised L2 · accuracy 49 → 67%'],
    ['pillars added', mini([['ER only', 12.8, '%'], ['ER + MR', 86.1, '%']], 0, 1.8, 1), 'L2 rate · ER only gives 36.7% accuracy'],
    ['mix vs merge', mini([['merge', 59], ['mix', 99]], 0, 1.6, 1), 'trained-language L2 rate (first of three benchmarks)']];
  slides.push({ part: 'p5', sub: 'Bridges: mix comparison', short: 'Bridges comparison', ax: [1, 3],
    title: 'Varying the mix: coverage and non-reasoning\nshare **decide the thinking language**',
    cues: [],
    foot: foot(pp('brg') + ' §5.1 Fig. 6 · §5.2 · §5.5 Fig. 9 · App. G.1. The other two benchmarks for mix vs merge: mix 95 · 100, merge 17 · 49.'),
    body: C.map((c, i) => cardS({ x: 120 + i * 425, y: 352, w: 405, h: 420, d: .2 + i * .1, head: c[0] }, sv(20, 70, 365, 270, c[1]) + inner(24, 350, 357, 18, c[2], 'b5 m'))).join('')
      + cardS({ x: 120, y: 792, w: 1680, h: 148, d: .6, cls: 'gl', head: 'So,' },
        inner(40, 74, 1600, 20, 'To widen target-language thinking, put a few translated reasoning seeds in many languages, mix in <b class="g">20–30%</b> multilingual non-reasoning, and keep plenty of English reasoning. Train once on the mixed data rather than merging separately trained models', 'b5')) });
}
slides.push({ part: 'p5', sub: 'Bridges: build', short: 'Bridges build', ax: [1, 3],
  title: 'Per-language reasoning is impractical, so mix:\n**mostly ≤ 2–3 pts** below En-Thinker',
  cues: [],
  foot: foot(pp('brg') + ' §3.3 · §3.4 · §4.2 Table 1 · §8 · Table 3 (MR 286,388 items). The controlled experiments on the comparison slide use a different setup: 10 languages · cap of 5K per language.'),
  body: flowCard([['ER, about 1.7M', 'English reasoning'], ['MR 286k', 'final model · translated reasoning seeds in 44 languages', 1], ['NR, about 4.9M', 'empty thinking block · Aya Collection etc.', 1], ['SFT on Tiny Aya Base 3.35B · 32K', 'no RL']])
    + proof(800, '④ Controlled comparison: vs En-Thinker (English traces)',
      stat(40, 86, 920, '5 of 6 tasks', 'non-English accuracy drop within 2–3 points', true)
      + stat(40, 214, 920, 'PolyMath 18.6 → 11.1', 'the only task with a large drop (the paper blames the missing RL stage)')
      + inner(40, 326, 920, 18, 'Same base · data as En-Thinker. Target-language thinking was gained, but accuracy is equal to or below English thinking', 'b5 m'))
    + tail5(768, 172, 'Limitations: translated traces tie thinking style and decomposition to an English frame, only language compliance was measured, and without the trigger "Think in the same language as the prompt" it may revert to English. From the setup: no ablation on MR amount, no NR release note',
      'When adding a new language, mix in multilingual non-reasoning data before that language’s reasoning data, and strengthen accuracy with RL') });
myth({ part: 'p5', sub: 'Bridges: belief and counterexample', short: 'Bridges counterexample', w: 860, gap: 116,
  title: 'Belief: every language needs reasoning data →\nPaper: **unsupervised languages rose from 46% to 89%**',
  head: '④ Same Tiny Aya 3.35B, only the NR share 0% → 10%',
  fig: vbars([['L2 rate · NR 0%', 46, 'var(--soft2)', '46%'], ['L2 rate · NR 10%', 89, NEW, '89%', 'g'], ['accuracy · NR 0%', 49, 'var(--soft2)', '49%'], ['accuracy · NR 10%', 67, NEW, '67%', 'g']], 0, 2.9, 20, 195, 150, 290),
  so: 'To make a model think in a new language, mix in non-reasoning instruction data before that language’s reasoning data',
  notes: ['<b>Belief</b>: the paper starts from the situation that native reasoning traces are rare and training a reasoning system per language is impractical (§2.1), and concludes "not every target language needs reasoning supervision"',
    '<b>Caveat 1</b>: untrained languages were still trained on NR data. It is "no reasoning supervision", not "never seen the language" (§3.4)',
    '<b>Caveat 2</b>: English reasoning alone gives a 12.8% L2 rate, so translated MR seeds are required, and no ablation varies the MR amount itself',
    '<b>Caveat 3</b>: a thinking-language trigger was added to evaluation prompts, and results are for MGSM unsupervised languages (§8)'],
  foot: foot(pp('brg') + ' Abstract · §2.1 · §3.4 · §5.2 · §5.5 · §8. MR fixed at 10%.') });

/* ---------- PART 6 정리 ---------- */
{
  const H = ['Data', 'Year', 'Branch', 'Focus axes', 'Origin', 'Scale'];
  const cols = [230, 80, 190, 190, 560, 390];
  const A = [H, ['Pinch', '2024', 'Transl. vs native', 'Langs', 'LIMA + OpenAssistant into 12 languages by Google Translate', '40 multilingual of 4,640'],
    ['Aya Dataset', '2024', 'Transl. vs native', 'Source · Langs', 'native writing · re-annotation by 2,997 people in 119 countries', '204,114 items · 65 languages'],
    ['UPDESH', '2025', 'Transl. vs native', 'Source · Culture', 'translated English reasoning + generation grounded in Indic Wikipedia', 'about 9.5M · 13 languages'],
    ['RLHF Can Speak', '2024', 'Synth. signal', 'Signal · Langs', 'Command R+ native vs Command translated answers', '23 languages · 50K–230K'],
    ['Arbitrage', '2024', 'Synth. signal', 'teacher', 'best-RM answer from a teacher pool', '70K prompts · 7 languages']];
  slides.push({ part: 'p6', sub: 'Summary ① translated vs native · synthetic signal', short: 'Summary ①', cues: [],
    title: 'The first two branches dug into source · coverage ·\nculture and **teacher · signal**',
    foot: foot('Aya Collection (513M items · 114 languages) is the template · translation data released with Aya Dataset.'),
    body: table(120, 352, cols, A, 84, 19, (i, j) => j === 3 && i > 0, .2) });
  const Bt = [H, ['Long CoT', '2025', 'Thinking lang.', 'Think · Source', 's1k gold traces translated by Gemini-2.0-Flash', '1,000 per language'],
    ['Yi-Sang', '2025', 'Thinking language · Korean', 'Think · Source', 'native Korean prompts + Qwen3-32B mixed CoT', '3.7M traces · HQ 260k'],
    ['M-Thinker', '2025', 'Thinking lang.', 'Think · Signal', 'translated Light-R1 + GRPO with LC gate · CTA reward', 'SFT ~20K · RL 3K × 2 per language'],
    ['KORMo', '2025', 'Thinking language · Korean', 'Source · Think', 'English queries + Qwen3-235B Korean traces', 'SFT 8.02B tokens'],
    ['ReasonXL', '2026', 'Thinking lang.', 'Think · Langs', '6 English SFT sets into 4 languages by Qwen3-32B', '2,538,450 per language · 53.85B tokens'],
    ['Bridges', '2026', 'Mix recipe', 'Langs · Think', 'English reasoning + translated seeds + multilingual non-reasoning', 'ER 1.7M · MR 286k · NR 4.9M']];
  slides.push({ part: 'p6', sub: 'Summary ② thinking language · mixing', short: 'Summary ②', cues: [],
    title: 'The thinking-language branch and mix recipes\nboth dug into **the thinking-language axis**',
    foot: foot('ReasonXL total is the paper’s Table 1 Total, 53.85B. Bridges’ ER · NR are approximate (the paper says "about").'),
    body: table(120, 352, cols, Bt, 78, 19, (i, j) => j === 3 && i > 0, .2) });
}
/* 공개 recipe 채택 현황 */
{
  const COL = ['Translated', 'Native/pick', 'preference', 'Lang. reward', 'Released'];
  const M = [['Aya Expanse', [1, 1, 1, 0, 0], 'arbitrage SFT · 2-stage pref. · merge'],
    ['Tiny Aya L2-Thinker', [1, 0, 0, 0, 1], 'ER + transl. MR + NR · MR released'],
    ['LuckyStar 111B', [0, 1, 1, 1, 0], 'SFT: think En, answer Ko · tool RLVR · DPO'],
    ['Nemotron 3 Ultra', [1, 0, 0, 0, 0], 'whole-JSON translation, incl. Korean']];
  const cx = (j) => 260 + j * 128;
  let g = COL.map((s, j) => T(cx(j) + 56, 24, s, { z: 16, b: 700, c: 'mute' })).join('') + T(cx(5) + 10, 24, 'Mix', { a: 'start', z: 16, b: 700, c: 'mute' });
  g += M.map((m, i) => { const y = 44 + i * 96;
    return T(0, y + 36, m[0], { a: 'start', z: 20, b: 800 }) + m[1].map((v, j) => B(cx(j), y + 10, 112, 44, v ? (j === 3 ? BLUE : NEW) : 'var(--soft2)', v ? (j === 3 ? 'var(--bs)' : 'var(--gs)') : 'var(--soft)', 8)
      + (v ? T(cx(j) + 56, y + 38, 'Use', { z: 17, b: 700, c: j === 3 ? 'blue' : 'g' }) : '')).join('') + T(cx(5) + 10, y + 38, m[2], { a: 'start', z: 18, b: 600 }); }).join('');
  slides.push({ part: 'p6', sub: 'Adoption, Dec 2026 ① open recipes', short: 'Adoption: open recipes',
    title: 'Open recipes build on translated data and\n**pin the answer language by selection or reward**',
    cues: [],
    foot: foot('Aya Expanse, 2024, arXiv:2412.04261 §2 · Tiny Aya, 2026, arXiv:2603.11510 §2.3 · ' + pp('brg') + ' · Think in English, Answer in Korean, 2026, arXiv:2606.31648 · Nemotron 3 Ultra, 2026, arXiv:2606.15007 Multilingual section. Blank = not confirmed in the paper.'),
    body: cardS({ x: 120, y: 352, w: 1300, h: 588, d: .2, head: 'Multilingual post-training data in open reports' }, sv(30, 84, 1240, 440, g))
      + cardS({ x: 1440, y: 352, w: 360, h: 588, d: .4, cls: 'gl', head: 'How to read' },
        inner(30, 86, 300, 19, 'Three of four recipes use translated data, and pin the target-language answer through native generation · selection or a language-match reward', 'b5')
        + inner(30, 300, 300, 19, '<b class="g">So,</b> build Korean recipes as translated data plus native answer selection or a language-match reward', 'b5')) });
}
/* 국내 보고서 채택 현황 */
{
  const H = ['Report', 'Korean data source', 'Thinking-language handling', 'lang.-match reward', 'Release'];
  const cols = [250, 640, 360, 240, 150];
  const R = [H, ['HyperCLOVA X THINK', 'no source breakdown · Korean synthesis in pretraining', 'input · output language-match filter', 'Language Reward', 'closed'],
    ['A.X K1', 'in-house · translated trajectories · handwritten; RL on translations', 'not in the paper', 'none (correct · format)', 'closed'],
    ['Solar Open', 'all Korean STEM RL problems synthetic · Korean Cultural Sensitivity DPO', 'not in the paper', 'not in the paper', 'closed'],
    ['K-EXAONE', 'EXAONE 4.0 generation pipeline + public data from MSIT · NIA · K-DATA', 'not in the paper', 'not in the paper', 'closed'],
    ['EXAONE 4.0', 'new native writing + translated queries in parallel', 'language-mismatch filter (math · code)', 'pref.-stage reward', 'closed'],
    ['Mi:dm 2.0', 'in-house · partner · open-source data, some translated', 'answer-only SFT, traces removed', 'not in the paper', 'closed'],
    ['KORMo (contrast)', 'English queries + synthetic Korean traces · translated IF queries', 'language-signal token', 'no RL', 'Release']];
  slides.push({ part: 'p6', sub: 'Adoption ② Korean reports', short: 'Adoption: Korean reports', cues: [],
    title: 'Korean reports use translation, synthesis and language\nfilters, and **release no Korean post-training data**',
    foot: foot('HyperCLOVA X THINK, 2025, arXiv:2506.22403 §3.1 · §3.2 · A.X K1, 2026, arXiv:2601.09200 §4.1 · §4.2 · §4.4 · Solar Open, 2026, arXiv:2601.07022 §6.2.1 · §6.3.1 · K-EXAONE, 2026, arXiv:2601.01739 §3.3 · EXAONE 4.0, 2025, arXiv:2507.11407 §2.4.1 · §2.4.3 · Mi:dm 2.0, 2026, arXiv:2601.09066 §4.2.1 · §4.3 · §4.3.3.'),
    body: table(120, 352, cols, R, 70, 18, (i, j) => (j === 3 && /Reward|reward/.test(R[i][3])) || (j === 4 && i === 7), .2) });
}
{
  const hb = (y, lab, v, txt, c) => T(0, y + 27, lab, { a: 'start', z: 19, b: 700 }) + '<rect x="260" y="' + y + '" width="' + (520 * v).toFixed(1) + '" height="38" rx="5" style="fill:' + c + '"/>' + '<rect x="260" y="' + y + '" width="520" height="38" rx="5" style="fill:none;stroke:var(--soft2);stroke-width:1.5"/>'
    + T(800, y + 27, txt, { a: 'start', z: 19, b: 800, c: 'g' });
  const g = hb(10, 'Instruct SFT', 828 / 2910, '28.5% (828k / 2.91M)', NEW) + hb(80, 'Reasoning SFT', 1900 / 4600, '41.3% (1,900k / 4.60M)', NEW);
  slides.push({ part: 'p6', sub: 'Adoption ③ where scale is disclosed', short: 'Adoption: scale',
    title: 'Only A.X K1 · Solar Open give scale in Korean reports;\n**the open data are Yi-Sang · KORMo**',
    cues: [cue('Units', 'Counts and tokens use different units, so they are not put on one axis. Mi:dm 2.0 · HyperCLOVA X THINK give mix ratios only in figures, so they are left out')],
    foot: foot('A.X K1, 2026, arXiv:2601.09200 Table 3, Korean rows summed (ratio = Korean / total) · Solar Open, 2026, arXiv:2601.07022 §6.2.1 · ' + pp('yis') + ' §5.3 · ' + pp('kor') + ' Table 19.'),
    body: cardS({ x: 120, y: 352, w: 1120, h: 300, d: .2, head: 'A.X K1: Korean share of SFT data (closed)' }, sv(40, 90, 1040, 140, g))
      + cardS({ x: 120, y: 672, w: 1120, h: 268, d: .35, head: 'Solar Open: RL Phase A (closed)' },
        stat(40, 80, 1040, 'about 200K prompts', 'about 50% of the STEM category are Korean problems, all synthetic because Korean data are scarce'))
      + cardS({ x: 1260, y: 352, w: 540, h: 588, d: .45, cls: 'gl', head: 'Open Korean reasoning data' },
        stat(36, 86, 468, '260k trace', 'Yi-Sang-HQ (selected from 3.7M raw traces)', true) + sep(230)
        + stat(36, 256, 468, '3.38B tokens', 'KORMo Ko-Reasoning (English queries + Korean traces)', true) + sep(400)
        + inner(36, 420, 468, 19, '<b class="g">So,</b> to reproduce Korean reasoning SFT with open data, start from these two', 'b5')) });
}
/* 남은 문제: 후보는 ①과 ②만 한 줄씩 */
{
  const cc = (x, w, d, head, p1, p2, st, on) => cardS({ x, y: 532, w, h: 408, d, head, cls: on ? 'gl' : '' },
    inner(30, 76, w - 60, 18, '<b>① Where it was stuck</b>: ' + p1, 'b5') + inner(30, 196, w - 60, 18, '<b>② Key insight</b>: ' + p2, 'b5') + (st ? inner(30, 336, w - 60, 18, st, 'b5 m') : ''));
  slides.push({ part: 'p6', sub: 'Open problems ① fixed grounding and RL tasks', short: 'Open problems: grounding · RL',
    title: 'One open problem is fixed grounding resources\nand **the lack of non-English RL tasks**',
    cues: [],
    foot: foot('DataSmith, 2026, arXiv:2612.04691 §1 · Code-Switched Task Synthesis, 2026, arXiv:2610.25399 §2 · Think in English, Answer in Korean, 2026, arXiv:2606.31648.'),
    body: cardS({ x: 120, y: 352, w: 1680, h: 160, d: .15, head: 'Limits carried over' },
        inner(40, 76, 1600, 19, '<b>UPDESH ⑤</b>: relying on Wikipedia misses less documented cultures. <b>Yi-Sang · M-Thinker ⑤</b>: Yi-Sang left RL to future work, and M-Thinker uses only translated math items for RL', 'b5'))
      + cc(120, 540, .3, 'DataSmith · 2026-12', 'UPDESH-style grounding fixes the reference resources in advance, regardless of language · topic', 'the teacher researches with tools such as the web · language knowledge bases · expert systems, then builds SFT data', '11 languages, +4.0pp on low · mid-resource languages', 1)
      + cc(690, 540, .4, 'Code-Switched RLVR · 2026-10', 'Verifiable target-language RLVR tasks are rare. Yi-Sang’s code-switching stayed in SFT; M-Thinker and others did not synthesize mixed-language RLVR data', 'turns English domain paragraphs into auto-verified fill-in multiple choice, then rebuilds them as target-language · code-switched variants', 'Korean medicine · cybersecurity in 4 languages')
      + cc(1260, 540, .5, 'Think in English · 2026-06', 'source: external · even on Korean prompts, English thinking scores higher on AIME, 69.3 vs 50.9 (early SFT experiment)', 'adds tool-use RLVR and a Korean-answer language penalty to SFT that thinks in English and answers in Korean', 'LuckyStar 111B (Cohere · LG CNS)') });
  const tb = mtab([['Measurement', 'gap of target-language vs English thinking', 'Condition'], ['Long CoT', 'AIME down 28.8% on average', 'thinking language switched without training · 32B'], ['Bridges', '5 of 6 tasks within 2–3 points', 'vs En-Thinker on the same data'], ['Layer Swap', '1.9–3.5% average per language', 'same questions · answers · token budget'], ['GRPO Beyond English', 'seen languages 1.3–4.1pp', 'English vs native thinking reward']], [0, 300, 900], 1360, (i, j) => j === 1 && i > 1);
  slides.push({ part: 'p6', sub: 'Open problems ② gap with English thinking', short: 'Open problems: gap',
    title: 'The other is the gap with English thinking:\n**it narrowed in math but did not flip**',
    cues: [],
    foot: foot('Rethinking the Multilingual Reasoning Gap with Layer Swap, 2026, arXiv:2605.26735 §2 · Table 1 · GRPO Beyond English, 2026, arXiv:2608.13698 §4.1 · ' + pp('lcot') + ' §4 · ' + pp('brg') + ' §4.2. Rows differ in metric · model, so they are not put on one axis.'),
    body: cardS({ x: 120, y: 352, w: 1680, h: 330, d: .15, cls: 'gl', head: 'Size of the gap (math accuracy)' }, sv(40, 76, 1600, 240, tb))
      + cardS({ x: 120, y: 702, w: 820, h: 238, d: .3, head: 'Layer Swap · 2026-05' },
        inner(30, 76, 760, 18, '<b>① Where it was stuck</b>: Long CoT’s gap was measured on little data, and ReasonXL, compared only with the original model, cannot isolate the thinking-language effect', 'b5') + inner(30, 160, 760, 18, '<b>② Key insight</b>: re-measure the gap varying only the CoT language at the same questions · answers and token budget', 'b5'))
      + cardS({ x: 960, y: 702, w: 840, h: 238, d: .4, head: 'GRPO Beyond English · 2026-08' },
        inner(30, 76, 780, 18, '<b>① Where it was stuck</b>: language-match reward methods (M-Thinker etc.) did not measure at scale the cost of rewarding target-language thinking', 'b5') + inner(30, 160, 780, 18, '<b>② Key insight</b>: compare English-thinking and native-thinking rewards across languages · models. Averaged over benchmarks, Bengali · Telugu · Swahili gaps are larger', 'b5')) });
}

/* ---------- 마무리 ---------- */
slides.push({ part: 'end', plain: true, title: 'End', short: 'End', cues: [],
  body: el({ cls: 'end-t' }, 'End') });

/* 데이터 장마다 오른쪽 위에 축 띠를 붙인다 */
slides.forEach((sl) => { if (sl.ax) { sl.body += axBand(sl.ax); delete sl.ax; } });

window.DECK = { parts: PARTS, slides };
