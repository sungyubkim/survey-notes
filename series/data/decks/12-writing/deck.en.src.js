/* Writing deck.
 * 이 파일이 원본이고 deck.js는 저장소 루트의 tools/texify.mjs가 만든다.
 * 데이터마다 "변화 장"과 "구축 장"을 두고, 두 장의 오른쪽 위에 5칸 축 띠(길이 · 보상 · 다양성 · 궤적 · 사람글)를 붙여 깊게 판 축을 초록으로 칠한다.
 * 계보도의 갈래 색: 장문 출력 SFT 초록, 정답 없는 글의 RL 보상 파랑, 다양성 · slop 호박색 테두리, 사람 글 · 계획 궤적 진한 테두리. */
const NEW = 'var(--g)', SUB = 'var(--amber)', INK = 'var(--ink)';
/* 사용자 승인 예외(2026-12-21, PRINCIPLES "색"): 엔진 팔레트에 파란색이 없어 갈래 구분에만 --blue와 반투명 --bs를 쓴다.
 * 엔진 shell.css와 같은 선택자(:root, :root[data-theme=light])로 두 테마 값을 정의한다. 이 밖의 새 색 값은 쓰지 않는다. */
document.head.insertAdjacentHTML('beforeend', '<style>:root{--blue:#5AA9FF;--bs:rgba(90,169,255,.16)}:root[data-theme=light]{--blue:#1E64C8;--bs:rgba(30,100,200,.12)}.bl{color:var(--blue)}</style>');
const BLUE = 'var(--blue)';

/*@include deck-common*/
const PARTS = [
  { id: 'cover', tag: '', name: 'Cover' },
  { id: 'p1', tag: 'PART 1', name: 'Intro' },
  { id: 'p2', tag: 'PART 2', name: 'Long SFT' },
  { id: 'p3', tag: 'PART 3', name: 'RL reward' },
  { id: 'p4', tag: 'PART 4', name: 'Slop' },
  { id: 'p5', tag: 'PART 5', name: 'Human text' },
  { id: 'p6', tag: 'PART 6', name: 'Recap' },
  { id: 'end', tag: '', name: 'End' },
];
const cue = (k, h) => ({ k, h: '<span style="word-break:keep-all">' + h + '</span>', s: 0 });
const foot = (s) => '<span class="m">* ' + s + '</span>';
const slides = [];

/* ---------- 조립 부품 (10-instruction-following deck에서 가져옴) ---------- */
const KEEP = 'word-break:keep-all;letter-spacing:-.02em;';
const inner = (x, y, w, size, html, cls) => '<div class="abs ' + (cls || 'b5') + '" style="left:' + x + 'px;top:' + y + 'px;width:' + w + 'px;font-size:' + size + 'px;line-height:1.45;' + KEEP + '">' + html + '</div>';
const svg = (x, y, w, h, s) => '<div class="abs" style="left:' + x + 'px;top:' + y + 'px;width:' + w + 'px;height:' + h + 'px"><svg viewBox="0 0 ' + w + ' ' + h + '" width="' + w + '" height="' + h + '" style="font-family:inherit;overflow:visible">' + s + '</svg></div>';
const T = (x, y, s, o) => { o = o || {}; return '<text x="' + x + '" y="' + y + '" text-anchor="' + (o.a || 'middle') + '" font-size="' + (o.z || 22) + '" font-weight="' + (o.b || 600) + '" style="letter-spacing:-.02em;fill:var(--' + (o.c || 'ink') + ')">' + s + '</text>'; };
const G = (d, s) => '<g data-b="0" class="fade" style="--d:' + d.toFixed(2) + 's">' + s + '</g>';
const L = (x1, y1, x2, y2, st) => '<line x1="' + x1 + '" y1="' + y1 + '" x2="' + x2 + '" y2="' + y2 + '" style="' + (st || 'stroke:var(--line);stroke-width:1.5') + '"/>';
const B = (x, y, w, h, c, f, r, dash) => '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="' + (r == null ? 8 : r) + '" style="fill:' + (f || 'var(--soft)') + ';stroke:' + (c || 'var(--soft2)') + ';stroke-width:2' + (dash ? ';stroke-dasharray:7 5' : '') + '"/>';
const AR = (x1, y1, x2, y2, c, w, dash) => { const a = Math.atan2(y2 - y1, x2 - x1), q = (t, r) => (x2 - r * Math.cos(a + t)).toFixed(1) + ',' + (y2 - r * Math.sin(a + t)).toFixed(1); return L(x1, y1, x2 - 8 * Math.cos(a), y2 - 8 * Math.sin(a), 'stroke:' + (c || 'var(--mute)') + ';stroke-width:' + (w || 3) + (dash ? ';stroke-dasharray:7 5' : '')) + '<polygon points="' + x2 + ',' + y2 + ' ' + q(.45, 15) + ' ' + q(-.45, 15) + '" style="fill:' + (c || 'var(--mute)') + '"/>'; };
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
      + r.map((c, j) => { const h = inner(cx + 8, top + (rh - size * 1.45 * (String(c).indexOf('<br>') >= 0 ? 2 : 1)) / 2, cols[j] - 16, i ? size : size - 1, c, i === 0 ? 'b8 m' : (hl && hl(i, j) ? 'b7 g' : (j === 0 ? 'b8' : 'b5'))); cx += cols[j]; return h; }).join('');
  }).join(''));
};
/* 가로 막대 하나: 라벨, 길이 비율, 값 글자 */
const hbar = (x, y, lw, bw, lab, v, txt, c, hi) => T(x, y + 27, lab, { a: 'start', z: 19, b: 700 }) + '<rect x="' + (x + lw) + '" y="' + y + '" width="' + Math.max(4, bw * v).toFixed(1) + '" height="38" rx="5" style="fill:' + c + '"/>'
  + T(x + lw + Math.max(4, bw * v) + 12, y + 27, txt, { a: 'start', z: 20, b: hi ? 800 : 600, c: hi ? 'g' : 'ink' });
/* 세로 막대 묶음: R = [라벨, 값, 색, 값 글자, 강조]. base 아래는 자른다. by는 막대 바닥 y */
const vbars = (R, base, k, x0, gap, bw, by) => { by = by || 380; return R.map((r, i) => { const x = x0 + i * gap, y = by - (r[1] - base) * k;
  return '<rect x="' + x + '" y="' + y.toFixed(1) + '" width="' + bw + '" height="' + (by - y).toFixed(1) + '" rx="6" style="fill:' + r[2] + '"/>'
    + T(x + bw / 2, y - 14, r[3], { z: 21, b: 800, c: r[4] || 'ink' }) + T(x + bw / 2, by + 34, r[0], { z: 18, b: 700, c: r[4] || 'ink' }); }).join('') + L(x0 - 20, by + 1, x0 + (R.length - 1) * gap + bw + 20, by + 1); };
/* 샘플 상자: 데이터 한 건을 담는 둥근 상자. tag는 머리 라벨, on이면 초록 테두리 */
const sbox = (x, y, w, h, tag, html, on) => '<div class="abs" style="left:' + x + 'px;top:' + y + 'px;width:' + w + 'px;height:' + h + 'px;border-radius:14px;background:var(--soft);border:2px solid ' + (on ? 'var(--g)' : 'var(--soft2)') + '">'
  + inner(22, 14, w - 44, 19, tag, on ? 'b8 g' : 'b8 m') + html + '</div>';
/* 논문 서사 박자 판: 라벨(① 막힌 점 등)과 본문 */
const beat = (x, y, w, h, lab, html, d) => cardS({ x, y, w, h, d }, inner(30, 14, w - 60, 18, lab, 'b8 g') + inner(30, 44, w - 60, 18, html, 'b5'));
/* 마지막 장 아래쪽의 ⑤ 띠: 남은 한계와 "그래서 무엇" 한 줄. lab을 주면 머리 라벨을 바꾼다(원문에 한계 절이 없는 논문) */
const tail5 = (lim, so, lab) => cardS({ x: 120, y: 764, w: 1680, h: 184, d: .5 }, inner(30, 12, 1620, 18, lab || '⑤ Remaining limits', 'b8 m') + inner(30, 40, 1620, 18, lim, 'b5')
  + inner(30, 142, 1620, 19, '<b class="g">So,</b> ' + so, 'b5'));
const NOLIM = '⑤ No limitations section · caveats from the paper’s numbers';
/* 변화 장: 위쪽 띠에 ①②, 아래에 왼쪽 원천 샘플 · 가운데 바뀐 것 하나 · 오른쪽 이 데이터의 샘플을 같은 가로선에 둔다.
 * 단계 0: ①② 띠와 원천 샘플, 1: 바뀐 것, 2: 새 샘플 */
const chg = (o) => {
  if (o.metric) return chgP(o);
  const mid = sv(712, 170, 236, 120, AR(8, 60, 228, 60, NEW, 4));
  slides.push({ part: o.part, sub: o.sub, title: o.title, short: o.short, steps: 2, cues: o.cues || [], foot: o.foot, ax: o.ax,
    body: beat(120, 352, 830, 176, '① Where it was stuck', o.why, .1) + beat(970, 352, 830, 176, '② Key insight', o.key, .15)
      + cardS({ x: 120, y: 544, w: 1680, h: 400, d: .2, cls: 'gl', head: o.head },
      Hs(0, sbox(26, 76, 686, 304, o.left[0], o.left[1]))
      + Hs(1, mid + inner(718, 96, 224, 20, o.op, 'b8 g') + (o.op2 ? inner(718, 290, 224, 18, o.op2, 'b5 m') : ''))
      + Hs(2, sbox(948, 76, 706, 304, o.right[0], o.right[1], true))) });
};
/* ---------- 파이프라인 지도 (그리는 부품은 tools/deck-common.js의 mapSlide) ----------
 * 글쓰기 과제 한 건이 학습 데이터가 되는 경로. 칸 아래 회색 글자는 축 띠의 축 이름이다. */
/* 칸: [x, y, w, h, 이름, 바꾼 PART, 점선, 칸 아래 축 이름] */
const PMAP = {
  human: [0, 236, 128, 44, 'human text', [2, 4, 5], 0, 'Human'], inst: [0, 380, 128, 44, 'writing asks'],
  pair: [190, 308, 128, 44, 'add instr.', [2]], sel: [380, 308, 128, 44, 'select tasks', [2, 3]], plan: [570, 308, 128, 44, 'plan · think', [2, 3, 5], 1, 'Trace'],
  resp: [794, 178, 128, 44, 'answers', [2, 5], 0, 'Length'], pref: [944, 178, 128, 44, 'pref. pairs', [2, 4], 0, 'Diverse'], sft: [1094, 178, 128, 44, 'SFT · pref.', [2, 4]],
  rollout: [794, 438, 128, 44, 'rollout'], reward: [944, 438, 128, 44, 'reward', [3, 5], 0, 'Reward'], rl: [1094, 438, 128, 44, 'RL train', [3]] };
/* r = 0: [PART 번호, 이름, 바꾼 칸], r = 2~5: [데이터, 가리키는 칸, 바꾼 것] */
const PNOTES = {
  0: [[2, 'PART 2 Long SFT', 'instructions · plans · long answers'], [3, 'PART 3 RL reward', 'task selection · reward · RL'], [4, 'PART 4 Diversity · slop', 'weighted pairs · single-token pairs'], [5, 'PART 5 Human text · traces', 'human text as trace · reward · answer']],
  2: [['Suri', ['human', 'pair', 'pref', 'sft'], 'back-translated x_w and flipped x_l'], ['LongWriter', ['sel', 'plan', 'resp'], 'AgentWrite plan, then ultra-long answers']],
  3: [['Writing-Zero', ['reward', 'rl'], 'pairwise GenRM win/loss ±1'], ['Writing-RL', ['sel', 'reward', 'rl'], 'margin selection · reference curriculum'], ['LongWriter-Zero', ['sel', 'plan', 'reward'], 'think, then length · quality · format RM']],
  4: [['Diverse CW', ['human', 'pref', 'sft'], 'weight pair loss by deviation'], ['Antislop', ['pref', 'sft'], 'single-token pair at the banned spot']],
  5: [['VR-CLI', ['human', 'plan', 'reward'], 'reward = next-chapter PPL drop'], ['REER', ['human', 'plan'], 'search for the trace minimizing PPL'], ['LongPage', ['human', 'plan', 'resp'], 'book scaffold · human prose as answer']] };
/* 고정 선: 두 원천이 지시 붙이기 · 과제 선별 · 계획을 거쳐 SFT · 선호와 RL로 갈리고, 정책이 기준 답안을 이기면 더 강한 기준으로 돌아가는 고리(Writing-RL) */
const PWIRES = (() => { const ar = (x1, y1, x2, y2) => AR(x1, y1, x2, y2, 'var(--mute)', 2), ln = (x1, y1, x2, y2) => L(x1, y1, x2, y2, 'stroke:var(--mute);stroke-width:2');
  return B(-20, 110, 1270, 480, 'var(--line)', 'var(--soft)', 20) + T(0, 140, 'How one writing task becomes training data', { a: 'start', z: 17, b: 700, c: 'mute' })
    + [258, 402].map((y) => ln(128, y, 150, y)).join('') + ln(150, 258, 150, 402) + ar(150, 330, 189, 330)
    + [[318, 379], [508, 569]].map(([a, b]) => ar(a, 330, b, 330)).join('')
    + ln(698, 330, 770, 330) + ln(770, 200, 770, 460) + ar(770, 200, 793, 200) + ar(770, 460, 793, 460)
    + [922, 1072].map((a) => ar(a, 200, a + 21, 200) + ar(a, 460, a + 21, 460)).join('')
    + ln(1158, 482, 1158, 545) + ln(1158, 545, 1040, 545) + ar(1040, 545, 1040, 483) + T(1158, 572, 'policy wins → stronger reference answer', { a: 'end', z: 16, b: 700, c: 'mute' }); })();
const PMAPCFG = { M: PMAP, notes: PNOTES, wires: PWIRES, nx: 1300, ny: 350, z: 18, sub: 'Pipeline map',
  foot: ['Green border = cell changed by this deck’s data, number = PART that changed it. Gray text under a cell is its axis-band name. Dashed cell = only some datasets. Conceptual: not every dataset passes every cell.',
    'Green border = cell changed by this PART’s data, number = dataset on the right, faded text = changed in another PART. Gray text under a cell is its axis-band name. Dashed cell = only some datasets. Conceptual: not every dataset passes every cell.'] };
/* 샘플 안의 줄: 글자 크기 z, 색 class */
const ln = (x, y, w, z, html, cls) => inner(x, y, w, z, html, cls || 'b5');
/* 샘플 안의 코드 블록: 줄 배열을 회색 판 위에 쓴다 */
const code = (x, y, w, lines, z) => { z = z || 19; return '<div class="abs" style="left:' + x + 'px;top:' + y + 'px;width:' + w + 'px;height:' + (lines.length * z * 1.6 + 24) + 'px;border-radius:10px;background:var(--soft)"></div>'
  + lines.map((t, i) => inner(x + 20, y + 12 + i * z * 1.6, w - 40, z, t, 'b7 nw')).join(''); };
/* 축 띠: 5칸 중 on에 든 칸만 초록 */
const AX = ['Length', 'Reward', 'Diverse', 'Trace', 'Human'];
const AXN = ['Output length', 'Reward format', 'Diversity and slop', 'Planning · reasoning traces', 'Grounding in human text'];
const axStrip = (x, y, on, cw) => { cw = cw || 80; return AX.map((a, i) => { const hi = on.indexOf(i) >= 0;
  return B(x + i * (cw + 4), y, cw, 44, hi ? NEW : 'var(--soft2)', hi ? NEW : 'var(--soft)', 6) + T(x + i * (cw + 4) + cw / 2, y + 29, a, { z: 18, b: hi ? 800 : 600, c: hi ? 'bg' : 'mute' }); }).join(''); };
const axBand = (on) => svg(1376, 214, 424, 92, G(.5, T(0, 20, 'Focus axes', { a: 'start', z: 18, b: 700, c: 'mute' }) + axStrip(0, 34, on)));
/* 두 줄 흐름 상자열: 상자 높이 gap-24, 제목 19px와 설명 18px. items: [제목, 설명, 강조('skip'이면 흐린 점선)] */
const flowC = (x, y, w, items, gap) => items.map((it, i) => { const yy = y + i * gap, hb = gap - 24, on = it[2] && it[2] !== 'skip';
  return B(x, yy, w, hb, on ? NEW : 'var(--soft2)', on ? 'var(--gs)' : 'var(--soft)', 8, it[2] === 'skip')
    + T(x + 18, yy + (it[1] ? 25 : hb / 2 + 7), it[0], { a: 'start', z: 19, b: 800, c: it[2] === 'skip' ? 'mute' : on ? 'g' : 'ink' })
    + (it[1] ? T(x + 18, yy + 49, it[1], { a: 'start', z: 18, b: 500, c: 'mute' }) : '')
    + (i < items.length - 1 ? AR(x + w / 2, yy + hb, x + w / 2, yy + gap, 'var(--mute)', 2.5) : ''); }).join('');
/* 마지막 장의 위쪽 두 판: 왼쪽 구축 흐름, 오른쪽 ④ 근거(초록 테두리) */
const flowCard = (items, w) => cardS({ x: 120, y: 352, w: w || 660, h: 400, d: .2, head: 'Build pipeline' }, sv(30, 80, (w || 660) - 60, 320, flowC(0, 0, (w || 660) - 60, items, 84)));
const proof = (x, head, html) => cardS({ x, y: 352, w: 1800 - x, h: 400, d: .35, cls: 'gl', head: head }, html);
/* 작은 표(SVG): rows[0]은 머리글, xs는 열의 x, hi(i,j)가 참이면 초록 */
const mtab = (rows, xs, w, hi, rh) => { rh = rh || 50; return rows.map((r, i) => r.map((c, j) => { const h = i && hi && hi(i, j);
  return T(xs[j], 30 + i * rh, c, { a: 'start', z: i ? 20 : 18, b: i === 0 ? 700 : (h ? 800 : 600), c: i === 0 ? 'mute' : (h ? 'g' : 'ink') }); }).join('')
  + (i ? L(0, 8 + i * rh, w, 8 + i * rh) : '')).join(''); };
/* 숫자 카드 줄: [큰 숫자, 설명] */
const stat = (x, y, w, big, txt, hi) => inner(x, y, w, 40, big, hi ? 'b8 g' : 'b8') + inner(x, y + 60, w, 19, txt, 'b5 m');
const sep = (y) => '<div class="abs" style="left:30px;right:30px;top:' + y + 'px;border-top:1.5px solid var(--line)"></div>';
/* 통념 반례 장: 왼쪽 ④ 그림 카드(초록 테두리)와 오른쪽 조건 · 단서 카드 */
const myth = (o) => slides.push({ part: o.part, sub: o.sub, short: o.short, title: o.title, cues: [], foot: o.foot,
  body: cardS({ x: 120, y: 352, w: o.w, h: 588, d: .2, cls: 'gl', head: o.head }, sv(40, 80, o.w - 80, 340, o.fig)
      + inner(40, 470, o.w - 80, 19, '<b class="g">So,</b> ' + o.so, 'b5'))
    + cardS({ x: 140 + o.w, y: 352, w: 1660 - o.w, h: 588, d: .35, head: 'Conditions and caveats' },
      o.notes.map((t, i) => inner(36, 84 + i * o.gap, 1588 - o.w, 19, t, i ? 'b5 m' : 'b5')).join('')) });


const P = {
  suri: ['Suri: Multi-constraint Instruction Following for Long-form Text Generation', 2024, '2406.19371'],
  lw: ['LongWriter: Unleashing 10,000+ Word Generation from Long Context LLMs', 2024, '2408.07055'],
  dcw: ['Modifying Large Language Model Post-Training for Diverse Creative Writing', 2025, '2503.17126'],
  vr: ['Learning to Reason for Long-Form Story Generation (VR-CLI)', 2025, '2503.22828'],
  wz: ['Writing-Zero: Bridge the Gap Between Non-verifiable Tasks and Verifiable Rewards', 2025, '2506.00103'],
  wrl: ['Writing-RL: Advancing Long-form Writing via Adaptive Curriculum Reinforcement Learning', 2025, '2506.05760'],
  lwz: ['LongWriter-Zero: Mastering Ultra-Long Text Generation via Reinforcement Learning', 2025, '2506.18841'],
  rar: ['Rubrics as Rewards: Reinforcement Learning Beyond Verifiable Domains (RaR)', 2025, '2507.17746'],
  reer: ['Reverse-Engineered Reasoning for Open-Ended Generation (REER)', 2025, '2509.06160'],
  anti: ['Antislop: A Comprehensive Framework for Identifying and Eliminating Repetitive Patterns in Language Models', 2025, '2510.15061'],
  hub: ['RubricHub: A Comprehensive and Highly Discriminative Rubric Dataset via Automated Coarse-to-Fine Generation', 2026, '2601.08430'],
  lp: ['Towards Human-Level Book-Writing Capability (LongPage)', 2026, '2605.17064'],
};
const pp = (k) => paper.apply(null, P[k]);

/* ---------- 표지 ---------- */
slides.push({ part: 'cover', plain: true, title: 'Writing', short: 'Cover', cues: [],
  body: el({ cls: 'cover-green', rel: true, k: 'wipe' }) + coverBlocks()
    + el({ cls: 'cover-meta', d: .5 }, '2026-12')
    + el({ tag: 'h1', cls: 'cover-title', d: .45, style: 'top:360px;font-size:104px;line-height:1.15' }, 'Writing')
    + el({ x: 128, y: 700, d: .8, cls: 'b7', style: 'font-size:30px;color:var(--k)' }, 'From Suri · LongWriter to rubric rewards, human text · 10 datasets') });

/* ---------- PART 1 개요 ---------- */
{
  const K = [['Long-output SFT', '2024-06 – 2024-08', 'Source of long answers?', 'Back-translated instructions for human long texts, or LLM-planned writing, raised <b class="g">the output length ceiling</b>', [['Suri', 'human long text + back-translation'], ['LongWriter', 'AgentWrite 6k']], 'gl'],
    ['RL rewards, no answer', '2025-06 – 2026-01', 'What scores quality?', 'Via pairwise GenRM, reference comparison and length · quality · format RMs to <b class="bl">per-prompt rubrics</b>', [['Writing-Zero', 'pairwise GenRM'], ['Writing-RL', 'reference answer'], ['LongWriter-Zero', 'three-reward RM'], ['RaR · RubricHub', 'deck 14']], ''],
    ['Diversity and slop', '2025-03 – 2025-10', 'Curbing sameness · clichés?', 'Weighting rare responses and <b class="am">single-token preferences</b> reduce them while keeping quality', [['Diverse CW', 'deviation weighting'], ['Antislop', 'FTPO']], ''],
    ['Human text · traces', '2025-03 – 2026-05', 'Where is human text used?', 'Human text serves as <b>reward anchor · trace search target · book answer</b>', [['VR-CLI', 'next-chapter PPL reward'], ['REER', 'min-PPL trace'], ['LongPage', 'book scaffold']], '']];
  slides.push({ part: 'p1', sub: 'Conclusion', title: 'Writing data began with long-output SFT\nand moved to **rewards for answerless writing**', short: 'Conclusion',
    cues: [cue('Scope', 'Long inputs are in deck 11, rubrics in general and the RaR · RubricHub paper slides in deck 14, mixing in deck 17')],
    body: K.map((k, i) => cardS({ x: 120 + i * 425, y: 352, w: 405, h: 440, d: .2 + i * .08, cls: k[5], head: k[0] },
      inner(24, 76, 357, 18, k[1], 'b7 m') + inner(24, 106, 357, 22, k[2], 'b8') + inner(24, 146, 357, 18, k[3], 'b5')
      + sep(250) + k[4].map((m, j) => inner(24, 264 + j * 40, 357, 18, '<b>' + m[0] + '</b> <span class="m">' + m[1] + '</span>', 'b5')).join(''))).join('')
      + cardS({ x: 120, y: 812, w: 1680, h: 128, d: .6, cls: 'gl', head: 'Standard as of Dec 2026 and open problems' },
        inner(40, 72, 1600, 19, 'SFT with planning · reasoning traces, then GRPO-family RL on rubric or pairwise judge rewards. Open: rubric reward hacking, preferences rubrics can’t express', 'b5')) });
}
/* 동기 ① 출력 길이 */
{
  const U = [['Suri', 'human-written long text as the answer'], ['LongWriter', 'long text an LLM planned and wrote paragraph by paragraph as the answer'], ['LongWriter-Zero', 'RL with a length reward, no SFT answers']];
  slides.push({ part: 'p1', sub: 'Why it is hard ① Output length', short: 'Why: length',
    title: 'Even when long text is requested, output\n**stops around 2,000 words**',
    cues: [cue('Later slides', 'Suri · LongWriter in PART 2 and LongWriter-Zero in PART 3 address this problem')],
    foot: foot('Request and output are illustrative. Figures at top right from ' + pp('lw') + ' Abstract · §1 · §2 Fig. 1.'),
    body: cardS({ x: 120, y: 352, w: 1000, h: 588, d: .2, head: 'One request for 10,000 words' }, inner(30, 84, 940, 22, '"Write a commercial history of late Joseon in <b class="g">10,000 words</b>"', 'b8')
        + '<div class="abs" style="left:30px;right:30px;top:150px;height:200px;border-radius:12px;background:var(--soft)"></div>'
        + inner(52, 166, 896, 19, 'Ch. 1 licensed and street markets … Ch. 2 peddlers … Ch. 3 Gaeseong merchants …', 'b5') + inner(52, 214, 896, 19, '… This concludes our look at commerce in late Joseon.', 'b5')
        + inner(52, 290, 896, 20, 'Concludes and ends at about 2,000 words of output', 'b8 am')
        + inner(30, 384, 940, 19, 'All 8 models that handle 100K-token inputs stopped at a max output of about 2,000 words', 'b5')
        + inner(30, 440, 940, 19, 'Over 1% of WildChat prompts ask for longer output than that', 'b5 m'))
      + cardS({ x: 1140, y: 352, w: 660, h: 588, d: .35, cls: 'gl', head: 'Where do long answers come from?' }, U.map((u, i) => '<div class="abs" style="left:24px;right:24px;top:' + (80 + i * 160) + 'px;height:144px;border-radius:12px;background:var(--soft)"></div>'
        + inner(46, 96 + i * 160, 570, 21, u[0], 'b8 g') + inner(46, 136 + i * 160, 570, 19, u[1], 'b5')).join('')) });
}
/* 동기 ② 정답 없음 */
{
  const J = [['pairwise GenRM', 'Writing-Zero: which of two texts is better'], ['reference comparison', 'Writing-RL: compete with a stronger model’s text'], ['three-reward RM', 'LongWriter-Zero: length · quality · format'], ['human-text perplexity', 'VR-CLI: how well the real next chapter is predicted']];
  slides.push({ part: 'p1', sub: 'Why it is hard ② No answer', short: 'Why: no answer',
    title: 'Which of two texts for the same request is better\n**cannot be scored by rules**',
    cues: [cue('Later slides', 'The three rewards in PART 3 and VR-CLI in PART 5 address this scoring')],
    foot: foot('Request and both texts are illustrative.'),
    body: cardS({ x: 120, y: 352, w: 1000, h: 588, d: .2, head: '"Write a four-line poem about autumn"' },
        '<div class="abs" style="left:30px;width:455px;top:84px;height:270px;border-radius:12px;background:var(--soft)"></div>'
        + inner(52, 100, 410, 19, '<b>Text A</b>', 'b5') + inner(52, 136, 410, 19, 'Red leaves are falling<br>The wind is cold<br>Autumn has come<br>I am lonely', 'b5')
        + '<div class="abs" style="left:515px;width:455px;top:84px;height:270px;border-radius:12px;background:var(--soft)"></div>'
        + inner(537, 100, 410, 19, '<b>Text B</b>', 'b5') + inner(537, 136, 410, 19, 'One persimmon left on the branch<br>The magpie got there first<br>Mother lays down the pole<br>Let it be, she says', 'b5')
        + inner(30, 384, 940, 20, 'Both keep four lines and the autumn theme; which is better varies by person', 'b8 am')
        + inner(30, 440, 940, 19, 'Rule-based scoring like math answer matching or IF verifier functions does not work for quality', 'b5 m'))
      + cardS({ x: 1140, y: 352, w: 660, h: 588, d: .35, cls: 'gl', head: 'Scoring methods the datasets chose' }, J.map((u, i) => '<div class="abs" style="left:24px;right:24px;top:' + (80 + i * 122) + 'px;height:110px;border-radius:12px;background:var(--soft)"></div>'
        + inner(46, 92 + i * 122, 570, 20, u[0], 'b8 bl') + inner(46, 128 + i * 122, 570, 18, u[1], 'b5')).join('')) });
}
/* 동기 ③ 균질화 · slop */
{
  const O = [['Diverse creative writing (§5.2)', 'GPT-4o · Claude-3.5-Sonnet · DeepSeek-R1 form one cluster of “high reward, low diversity”'], ['Antislop (Table 1)', 'gemma-3-12b uses “elara” 85,513× and “heart hammered ribs” 1,192× more often than human text'], ['LongWriter-Zero (App. A.6)', 'Clichéd openings the reward model likes and slightly altered repeated paragraphs grow during RL']];
  slides.push({ part: 'p1', sub: 'Why it is hard ③ Sameness · slop', short: 'Why: slop',
    title: 'The higher the quality score, the more outputs for a request\n**look alike and repeat clichés**',
    cues: [cue('Later slides', 'Diverse creative writing · Antislop in PART 4 and the LongWriter-Zero build slide measure this problem')],
    foot: foot('Request and outputs are illustrative. Right: phenomena reported by each paper (location in parentheses).'),
    body: cardS({ x: 120, y: 352, w: 1000, h: 588, d: .2, head: '"Write a short story with a dragon" × 3' },
        [1, 2, 3].map((n, i) => '<div class="abs" style="left:30px;right:30px;top:' + (84 + i * 96) + 'px;height:84px;border-radius:12px;background:var(--soft)"></div>'
          + inner(52, 98 + i * 96, 896, 19, 'Output ' + n + ': ' + ['Elara’s heart hammered against her ribs. The dragon …', 'Elara held her breath. Her heart hammered against her ribs …', 'At the edge of the village, Elara’s heart hammered against her ribs …'][i], 'b5')).join('')
        + inner(30, 384, 940, 20, 'Name · scene · phrasing are the same all three times', 'b8 am')
        + inner(30, 440, 940, 19, 'Converging on high-reward responses cuts diversity and entrenches model-specific clichés (slop)', 'b5 m'))
      + cardS({ x: 1140, y: 352, w: 660, h: 588, d: .35, cls: 'gl', head: 'Same phenomenon in papers' }, O.map((u, i) => '<div class="abs" style="left:24px;right:24px;top:' + (80 + i * 160) + 'px;height:144px;border-radius:12px;background:var(--soft)"></div>'
        + inner(46, 94 + i * 160, 570, 20, u[0], 'b8') + inner(46, 130 + i * 160, 570, 18, u[1], 'b5')).join('')) });
}
/* 계보도: 가로 띠는 갈래, 띠 안은 왼쪽에서 오른쪽으로 시간순. 라벨은 앞 데이터의 남은 한계, "출처:"는 문제가 앞 노드 밖에서 왔음을, "재료:" 점선은 데이터만 가져다 썼음을 뜻한다 */
{
  const W = 210, H = 56, K = [320, 570, 820, 1070, 1320, 1570];
  const LY = [30, 150, 290, 410], CY = 520;
  const ST = { s: [NEW, 'var(--gs)'], a: [SUB, 'var(--soft)'], k: [INK, 'var(--soft)'], r: [BLUE, 'var(--bs)'], c: ['var(--soft2)', 'none'] };
  const X = (k) => K[k] - W / 2;
  const nd = (k, l, name, sub, t) => { const x = X(k), y = LY[l]; return B(x, y, W, H, ST[t][0], ST[t][1], 10) + T(x + W / 2, y + 24, name, { z: name.length > 13 ? 18 : 20, b: 800 }) + T(x + W / 2, y + 47, sub, { z: 15, b: 500, c: 'mute' }); };
  const LN = [['Long-output SFT', '', 'g'], ['Human text · traces', 'same idea · no cross-cites', 'ink'], ['RL rewards for', 'answerless text', 'blue'], ['Diversity and slop', 'no cross-citation', 'amber']];
  let s = LN.map((n, i) => T(0, LY[i] + 24, n[0], { a: 'start', z: 17, b: 800, c: n[2] }) + (n[1] ? T(0, LY[i] + 46, n[1], { a: 'start', z: i === 2 ? 17 : 14, b: i === 2 ? 800 : 600, c: i === 2 ? 'blue' : 'mute' }) : '')).join('')
    + T(0, CY + 30, '2026 cand.', { a: 'start', z: 17, b: 700, c: 'mute' });
  s += [[0, 0, 'Suri', 'human text · 2024-06', 's'], [1, 0, 'LongWriter', 'AgentWrite · 2024-08', 's'],
    [2, 1, 'VR-CLI', 'next-ch. PPL · 2025-03', 'k'], [4, 1, 'REER', 'min-PPL trace · 2025-09', 'k'], [5, 1, 'LongPage', 'book scaffold · 2026-05', 'k'],
    [0, 2, 'Writing-Zero', 'GenRM · 2025-06', 'r'], [2, 2, 'Writing-RL', 'reference · 2025-06', 'r'], [3, 2, 'LongWriter-Zero', '3-reward RM · 2025-06', 'r'], [4, 2, 'RaR', 'deck 14 · 2025-07', 'r'], [5, 2, 'RubricHub', 'deck 14 · 2026-01', 'r'],
    [2, 3, 'Diverse CW', 'deviation · 2025-03', 'a'], [4, 3, 'Antislop', 'FTPO · 2025-10', 'a']].map((a) => nd.apply(null, a)).join('');
  s += [['COIG-Writer', 'Chinese reverse extr.'], ['DPWriter', 'plan-branch diversity'], ['POLARIS', 'human-text anchor'], ['Multi-Genre', '13 genres'], ['RISE-RL', 'rubric-guided search'], ['CreativePreferences', 'tacit preference'], ['Rubric Curriculum RL', 'rubric curriculum']]
    .map((c, i) => B(190 + i * 213, CY, 200, 48, ST.c[0], ST.c[1], 10, 1) + T(290 + i * 213, CY + 21, c[0], { z: c[0].length > 13 ? 15 : 18, b: 800, c: 'mute' }) + T(290 + i * 213, CY + 41, c[1], { z: 15, b: 500, c: 'mute' })).join('');
  const E = (x1, y1, x2, y2, c, d) => AR(x1, y1, x2, y2, c, 2.5, d);
  const PL = (pts, c, d) => pts.slice(0, -2).map((p, i) => L(p[0], p[1], pts[i + 1][0], pts[i + 1][1], 'stroke:' + c + ';stroke-width:2.5' + (d ? ';stroke-dasharray:7 5' : ''))).join('')
    + E(pts[pts.length - 2][0], pts[pts.length - 2][1], pts[pts.length - 1][0], pts[pts.length - 1][1], c, d);
  const wd = (t) => t.replace(/<[^>]+>/g, '').split('').reduce((a, ch) => a + (ch.charCodeAt(0) > 0x2000 ? 14.6 : 7.6), 0);
  const lab = (x, y, lines, a, c) => lines.map((t, i) => { const w = wd(t), x0 = a === 'end' ? x - w : a === 'start' ? x : x - w / 2;
    return '<rect x="' + (x0 - 4).toFixed(1) + '" y="' + (y + i * 18 - 13) + '" width="' + (w + 8).toFixed(1) + '" height="17" rx="3" style="fill:var(--bg);opacity:.85"/>' + T(x, y + i * 18, t, { a, z: 15, b: 600, c: c || 'ink' }); }).join('');
  const L0m = LY[0] + 28, top2 = LY[2] - 2, MY = 252;
  const e = lab(K[0], 18, ['source: external · no multi-constraint long data'], 'middle', 'mute')
    + lab(K[2], 136, ['source: external · no RL reward for stories'], 'middle', 'mute')
    + lab(K[4], 226, ['source: ext. · RL · distillation'], 'middle', 'mute')
    + lab(1680, 226, ['source: ext. · assistant style'], 'end', 'mute')
    + lab(X(0), 368, ['source: external · scalar RM explanation · length hacking'], 'start', 'mute')
    + lab(K[4], 274, ['source: external · RLVR only math · code'], 'middle', 'mute')
    + lab(K[2], 488, ['source: external · post-training cuts diversity'], 'middle', 'mute')
    + lab(K[4], 488, ['source: external · token bans · DPO failures'], 'middle', 'mute')
    /* 1 Suri → LongWriter (부분 연결) */
    + E(X(0) + W, L0m, X(1) - 2, L0m, NEW) + lab(445, 112, ['back-translated ≠ real requests', 'S_l 44.8 (LongWriter repro)'], 'middle')
    /* 4 Suri → Writing-RL, 3 LongWriter → Writing-RL (합류) */
    + L(250, LY[0] + H, 250, MY, 'stroke:' + BLUE + ';stroke-width:2.5') + L(610, LY[0] + H, 610, MY, 'stroke:' + BLUE + ';stroke-width:2.5')
    + PL([[250, MY], [790, MY], [790, top2]], BLUE) + lab(258, 196, ['human-expert ceiling · copyright (ext. cite)'], 'start', 'blue')
    + lab(620, 236, ['SFT imitation ceiling · 12k→24k: 82.17→82.00'], 'start', 'blue')
    /* 2 LongWriter → LongWriter-Zero */
    + PL([[X(1) + W, LY[0] + 18], [1040, LY[0] + 18], [1040, top2]], BLUE) + lab(860, 40, ['teacher ceiling of synthetic SFT · monotone'], 'middle', 'blue')
    /* 7 LongWriter ⇢ REER (재료) */
    + PL([[X(1) + W, LY[0] + 44], [1290, LY[0] + 44], [1290, LY[1] - 2]], 'var(--mute)', 1) + lab(1300, 104, ['material: LongWriter6K as query source'], 'start', 'mute')
    /* 5 LongWriter-Zero ⇢ Writing-RL (v2에서 추가, 시간 역방향) */
    + E(X(3), LY[2] + 28, X(2) + W + 2, LY[2] + 28, BLUE, 1) + lab(945, 368, ['static RM lags the improving policy', '(added in Writing-RL v2)'], 'middle', 'blue')
    /* 6 RaR → RubricHub */
    + E(X(4) + W, LY[2] + 28, X(5) - 2, LY[2] + 28, BLUE) + lab(1445, 368, ['only medical · science rubrics · no writing'], 'middle', 'blue');
  slides.push({ part: 'p1', sub: 'Lineage map', title: 'Four branches started separately;\n**the reward branch led to rubrics**', short: 'Lineage map',
    cues: [cue('How to read', 'Labels are the remaining limits of the earlier dataset; nodes in each band run left to right in time')],
    foot: foot('"source:" = the problem came from outside the earlier node, dashed "material:" = only the data was reused, dashed arrow = backward in time (v2 citation). Label sources: LongWriter §4.3.2 Table 4, Writing-RL §1 · Table 1, LongWriter-Zero Abstract · §1, REER §2.3.1, RubricHub §1. In the human-text branch, VR-CLI and REER share an objective (plans that lower the perplexity of human text) but do not cite each other.'),
    body: svg(120, 326, 1680, 590, G(.15, s) + G(.3, e)) });
}
/* 차별점 축 */
{
  const axCard = (x, w, i, def, ex, rival, d) => cardS({ x, y: 352, w, h: 588, d, head: AXN[i] },
    sv(30, 84, w - 60, 50, axStrip(0, 0, [i])) + inner(30, 146, w - 60, 21, def, 'b7')
    + '<div class="abs" style="left:30px;right:30px;top:226px;height:206px;border-radius:12px;background:var(--soft)"></div>' + inner(52, 242, w - 104, 19, ex, 'b5')
    + inner(30, 454, w - 60, 19, rival, 'b5 m'));
  slides.push({ part: 'p1', sub: 'Axes ① Data side', short: 'Axes: data',
    title: 'The three data-side axes are output length,\nplanning · reasoning traces, **human-text grounding**',
    cues: [cue('Reading the axis band', 'In the five-cell band at the top right of each dataset slide, only the axes that dataset focused on are green')],
    foot: foot('Example box contents are illustrative.'),
    body: axCard(120, 540, 0, 'How long a text can be written coherently in one go', 'answer output 2,000 words<br>→ answers of 10,000+ words<br>→ a whole book', 'Where they compete: raising the SFT answer length ceiling, adding length compliance to rewards', .2)
      + axCard(690, 540, 3, 'Whether data holds the planning or thinking before writing', '(instruction, text)<br>→ (instruction, plan · thinking, text)', 'Where they compete: getting traces without teacher distillation (search, reverse extraction, RL elicitation)', .32)
      + axCard(1260, 540, 4, 'Where human-written text is used in the data', 'as answer y · as a reward anchor<br>· as a source for plan extraction', 'Where they compete: correcting the style bias of synthetic data with human text', .44) });
  slides.push({ part: 'p1', sub: 'Axes ② Training side', short: 'Axes: training',
    title: 'The two training-side axes are reward format\nand **diversity and slop**',
    cues: [],
    foot: foot('Example box contents are illustrative.'),
    body: axCard(120, 830, 1, 'What signal the quality of answerless text becomes', 'scalar score 8.7<br>→ A wins of two texts · compared to a reference<br>→ share of per-prompt rubric items met', 'Where they compete: reducing reward hacking such as length · explanations', .2)
      + axCard(970, 830, 2, 'How different outputs for one request are, and how few clichés', 'all 3 outputs say “Elara’s heart hammered against her ribs”<br>→ different names · scenes · phrasing', 'Where they compete: reducing sameness and repeated phrases while keeping quality', .32) });
}

mapSlide(PMAPCFG, 'p1', 0, 'Writing datasets changed different cells,\nfrom **human text to rewards**', 'Pipeline map');
/* ---------- PART 2 장문 출력 SFT ---------- */
mapSlide(PMAPCFG, 'p2', 2, 'The long SFT branch added instructions and plans\nto build **long answers and preference pairs**', 'Long SFT map');
/* 논문마다 첫 장(변화 장)의 위쪽 띠에 ① 막힌 점과 ② 핵심 통찰, 마지막 장에 ④ 근거(조건 포함)와 ⑤ 남은 한계를 둔다 */
chg({ part: 'p2', sub: 'Suri: what changed', short: 'Suri change', ax: [4, 0],
  title: 'Suri gave instructionless human long text\n**back-translated, flipped prompts**',
  why: '<b class="m">source: external (Alpaca · Dolomites · LongForm)</b> Instruction data has short responses (Alpaca avg 44 tokens); multi-constraint data (Dolomites 343) is short and long data (LongForm-C 298) has no constraints. Long-text preference labels are costly, so DPO is hard; Mistral-Instruct writes only ~1,100 tokens',
  key: 'Attach to human long text y an instruction x_w with ~10 constraints back-translated by GPT-4-turbo, and x_l with its constraints minimally flipped; I-ORPO, contrasting the two conditional probabilities of the same y, then gets a negative signal without preference labels',
  head: 'How to build long-form instruction data without preference labels?',
  left: ['Origin: human long text from public corpora', ln(22, 60, 640, 20, '<b>Text</b>: a novel chapter set in a port city, ~4,000 words', 'b5')
    + ln(22, 150, 640, 20, '<b>Instruction</b>: none', 'b5') + ln(22, 236, 640, 21, 'Not usable directly for instruction training', 'b8 am')],
  op: 'back-translate ~10 constraints', op2: 'add an instruction with each constraint minimally flipped',
  right: ['One Suri example (x_w, x_l, y)', ln(22, 56, 660, 19, '<b>x_w</b>: "In first person, set in a port city, leave the ending open …"', 'b5')
    + ln(22, 130, 660, 19, '<b>x_l</b>: "Third person, inland city, <b>close</b> the ending …" (each flipped)', 'b5') + ln(22, 236, 660, 20, 'Same y: raise x_w, lower x_l', 'b8 g')],
  foot: foot(pp('suri') + ' §1 · §2 Table 1 · §2.2 · §3 · §4.1. Text and instructions are illustrative.') });
{
  const tb = mtab([['Same Suri 10K', 'SFT', 'I-ORPO'], ['ranking accuracy (1,1)', '81.2', '98.4'], ['human-judged constraints met', '67%', '68%'], ['human preference win (coherence)', '—', '72%']], [0, 470, 690], 920, (i, j) => j === 2 && i !== 2);
  slides.push({ part: 'p2', sub: 'Suri: build', short: 'Suri build', ax: [4, 0],
    title: 'Labels cost much; flipping instructions\nlifts **ranking accuracy 81.2 → 98.4**',
    cues: [],
    foot: foot(pp('suri') + ' §2.1 · §2.2 · §3 · Table 3 · Table 5 · Table 6 · Limitations. Human evaluation: 30 generations, 2 raters. Base Mistral-Instruct ranking accuracy 62.5. Length score S_l 44.8 from ' + pp('lw') + ' Table 4 (LongWriter’s reproduction).'),
    body: flowCard([['Collect · filter human long text', 'answers cut to 2,048–5,024 words'], ['GPT-4-turbo back-translated x_w', '~10 constraints', 1], ['x_l with a constraint minimally flipped', '50 corrupted constraints hand-checked', 1], ['I-ORPO', 'LoRA r=16 · 2 epochs · 10K train']])
      + proof(800, '④ Controlled comparison: same model · data, objective swapped', sv(40, 64, 920, 210, tb)
        + inner(40, 270, 920, 18, 'Mistral-7B-Instruct-v0.2. Constraint satisfaction matches SFT; human preference is 73% informativeness · 67% readability. No comparison changing the data, e.g. human text vs LLM output', 'b5 m'))
      + tail5('Only Mistral-7B was tested; answers cut to 2,048–5,024 words leave SFT stories without endings; LoRA was used because full fine-tuning showed no learning signal. Later, LongWriter reproduced Suri-style data at S_l 44.8 (plain SFT 48.1), pointing to a mismatch between back-translated instructions and real requests, and Writing-RL noted that SFT imitating human text cannot exceed the human-expert ceiling and raises copyright issues',
        'get contrastive signals from human long text without preference labels, but check separately that back-translated instructions match real user requests') });
}
chg({ part: 'p2', sub: 'LongWriter: what changed', short: 'LongWriter change', ax: [0],
  title: 'LongWriter swapped short SFT answers for\n**planned, chained ultra-long ones**',
  why: '<b class="m">source: external probing · Suri the only prior long alignment</b> All 8 models with 100K-token inputs stop at ~2,000 words; asking for 10k+ raises refusals and output gets shorter. Over 1% of WildChat prompts exceed this length. Suri-I-ORPO scores 22.6 on [4k,20k) length',
  key: 'Max output length is set by the output length ceiling of SFT data (“one can only speak as long as one has read”), so mixing in ultra-long answers from AgentWrite, where an LLM plans per paragraph and writes in order with prior paragraphs as input, lengthens output',
  head: 'How to make SFT answers longer than 2,000 words?',
  left: ['Origin: one GLM-4 chat SFT example', ln(22, 60, 640, 20, '<b>Instruction</b>: "The rise and fall of Rome in 10,000 words"', 'b5')
    + ln(22, 150, 640, 20, '<b>Answer</b>: concludes at ~1,800 words', 'b5') + ln(22, 236, 640, 21, 'Answer length = the model’s output ceiling', 'b8 am')],
  op: 'AgentWrite (plan per paragraph → write in order)', bh: 176, metric: '[4k,20k) S_l, GLM-4-9B', B: [0, '0 (no 6k)'], A: [80.3, '80.3 (with 6k)'], keep: 'same GLM-4-9B · general SFT 180k · eval', labs: ['Before', 'After', 'Changed', 'Held fixed'], labs5: ['① Where it was stuck', '② Key insight'],
  right: ['One LongWriter-6k example', ln(22, 56, 660, 19, '<b>Plan</b>: §1 founding myth · 700 words / §2 Republic · 800 words / … §15', 'b5')
    + ln(22, 150, 660, 19, 'GPT-4o writes one paragraph at a time, given prior ones', 'b5 m') + ln(22, 236, 660, 20, 'Concatenated answer ~10,000 words', 'b8 g')],
  foot: foot(pp('lw') + ' Abstract · §1 · §2 Fig. 1 · §3.1 · §3.2 · §4.3.1 Table 3. Instruction and plan are illustrative. Bars: §4.3.2 Table 4, [4k,20k) length score. Bars start at 0.') });
{
  const g = [[500, 600], [1000, 900], [2000, 1800]];
  const fig = g.map((p, i) => { const x = 60 + i * 300, k = .13;
    return '<rect x="' + x + '" y="' + (300 - p[0] * k) + '" width="100" height="' + (p[0] * k) + '" rx="6" style="fill:var(--soft2)"/>'
      + '<rect x="' + (x + 110) + '" y="' + (300 - p[1] * k) + '" width="100" height="' + (p[1] * k) + '" rx="6" style="fill:' + NEW + '"/>'
      + T(x + 50, 300 - p[0] * k - 12, p[0].toLocaleString('en-US'), { z: 20, b: 700 }) + T(x + 160, 300 - p[1] * k - 12, '~' + p[1].toLocaleString('en-US'), { z: 20, b: 800, c: 'g' })
      + T(x + 105, 334, 'SFT ceiling ' + p[0].toLocaleString('en-US'), { z: 18, b: 700 }); }).join('')
    + L(30, 301, 920, 301) + B(0, -10, 24, 20, 'var(--soft2)', 'var(--soft2)', 4) + T(34, 6, 'SFT data output ceiling', { a: 'start', z: 17, b: 600 })
    + B(0, 20, 24, 20, NEW, NEW, 4) + T(34, 36, 'max output after training', { a: 'start', z: 17, b: 600, c: 'g' });
  myth({ part: 'p2', sub: 'LongWriter: counterexample', short: 'LongWriter counterexample', w: 1000, gap: 140,
    title: 'Belief: long-context models also write long →\nPaper: max output **follows SFT answer length**',
    head: '④ Same GLM-4-9B, only SFT output ceiling changed (words)',
    fig,
    so: 'if long text is needed, first lengthen the output length distribution of SFT data',
    notes: ['The same GLM-4-9B was trained only on GLM-4 chat SFT 180k data with outputs up to 500 · 1,000 · 2,000 words (§2 Fig. 2)',
      'Adding 6k long answers does not bias responses toward being longer (§4.3.2)',
      'Caveat: the controlled experiment uses only GLM-4-9B, and max outputs are approximations the paper marks “approximately”',
      'The paper attributes output stalling again at 20k words to fewer than 100 examples above 20k (§4.3.1)'],
    foot: foot(pp('lw') + ' §2 Fig. 2 · §4.3.1 · §4.3.2. Max outputs 600 · 900 · 1,800 are approximations from the paper’s text.') });
}
{
  const tb = mtab([['GLM-4-9B · general SFT 180k +', 'S̄', 'S_l', '[4k,20k) S_l'], ['LongWriter-6k', '80.5', '78.6', '80.3'], ['no 6k', '62.6', '48.1', '0'], ['6k replaced by back-translated', '60.4', '44.8', '—']], [0, 470, 620, 770], 920, (i, j) => i === 1 && j > 0);
  slides.push({ part: 'p2', sub: 'LongWriter: build', short: 'LongWriter build', ax: [0],
    title: 'Output stalled at 2k; with 6k long answers,\nthe [4k,20k) score went **0 → 80.3**',
    cues: [],
    foot: foot(pp('lw') + ' §3.3 · §4.1 · §4.3.1 · §4.3.2 Table 4 · §6. S̄ = mean of length score S_l and quality score S_q (GPT-4o judge). A Table 3 footnote notes the unfairness of GPT-4o scoring its own outputs.'),
    body: flowCard([['Select long-output instructions', 'GLM-4 SFT 3,000 + WildChat 3,000'], ['GPT-4o AgentWrite plan', 'points · word count per paragraph', 1], ['Write in order with prior paragraphs', '', 1], ['Drop ~0.2% short or broken outputs', '6k mixed with general SFT 180k']])
      + proof(800, '④ Controlled comparison: same GLM-4-9B · SFT 180k, 6k in/out', sv(40, 64, 920, 210, tb)
        + inner(40, 270, 920, 18, 'Data with the plan prepended gives a similar S̄ 81.4. The back-translation [4k,20k) value is not copied to this slide', 'b5 m'))
      + tail5('No limitations section; future work lists longer output data, AgentWrite data quality and long-output inference efficiency. Fewer than 100 examples above 20k words stall output at 20k; AgentWrite outputs show mild repetition, and AgentWrite lowers Coherence · Clarity by 2%. Answers are GPT-4o outputs, so quality is capped by the teacher. Later, LongWriter-Zero and Writing-RL took up this teacher ceiling',
        'to lengthen output, add SFT answers of the target length, keeping in mind that the teacher who wrote them sets the quality ceiling', NOLIM) });
}

/* ---------- PART 3 정답 없는 글의 RL 보상 ---------- */
mapSlide(PMAPCFG, 'p3', 3, 'The RL reward branch scored answerless text\nin **the reward and RL-training cells**', 'RL reward map');
chg({ part: 'p3', sub: 'Writing-Zero: what changed', short: 'Writing-Zero change', ax: [1],
  title: 'Writing-Zero replaced scalar rewards with\n**win/loss rewards over two texts**',
  why: '<b class="m">source: external (RLHF scalar RM)</b> RL for answerless text relied on scalar Bradley-Terry RMs trained on human preference. They generalize poorly and are hacked by over-explanation (verbose claims of meeting the request) and length bias. Reference GenRMs only fit QA with references, and fixed references go stale',
  key: 'A pairwise GenRM sets writing principles, critiques, then scores two responses; using a random rollout in the group as a temporary reference, +1 for a win and −1 for a loss (BRPO), answerless text trains on binary rewards like RLVR',
  head: 'How to stop rewards from being won by explanations · length?',
  left: ['Previous reward: scalar RM score', ln(22, 60, 640, 20, '<b>Response</b>: 4-line poem + "This poem perfectly meets every condition you asked for. First …"', 'b5')
    + ln(22, 150, 640, 20, '<b>RM score</b>: 8.7', 'b5') + ln(22, 236, 640, 21, 'More explanation, higher score', 'b8 am')],
  op: 'principles → critique → compare two', op2: 'win/loss vs a temporary in-group reference',
  right: ['One Writing-Zero reward', ln(22, 56, 660, 19, '<b>Principles</b>: concrete imagery, rhythm, compliance', 'b5') + ln(22, 104, 660, 19, '<b>Compare</b>: response A 7 · temporary reference B 5', 'b5')
    + ln(22, 236, 660, 20, 'A’s advantage = +1 (−1 if it loses)', 'b8 g')],
  foot: foot(pp('wz') + ' Abstract · §1 · §3.2.1 Eq. 11 · §6.2. Response and principles are illustrative.') });
{
  const tb = mtab([['Same Qwen3-32B-Base', 'ScalarRM + GRPO', 'GenRM + BRPO'], ['explanation length', '417', '58'], ['response length', '1872', '1292'], ['in-house Writing Testset', '2.83', '3.84'], ['public WritingBench', '8.87 (marked hacked)', '8.29']], [0, 400, 680], 920, (i, j) => j === 2 && i < 4, 46);
  slides.push({ part: 'p3', sub: 'Writing-Zero: build', short: 'Writing-Zero build', ax: [1],
    title: 'Scalar RMs got hacked; win/loss cut\nexplanations **417 → 58**, lost on public',
    cues: [],
    foot: foot(pp('wz') + ' §3.1.1 · §4.3.1 Table 1 · §4.3.2 · Table 2 · Table 3 · §7. Length units not stated in the paper’s table. 8.87 is struck through in the paper as possibly inflated by hacking.'),
    body: flowCard([['~200K in-house preference pairs', 'writing ~30K'], ['Filter by scalar RM score', '~10K pairs, high chosen score · gap', 1], ['Principle · critique pairwise GenRM', 'Qwen3-32B-Base', 1], ['BRPO', '±1 vs temporary in-group reference']])
      + proof(800, '④ Comparison: same base · queries; RM and algorithm swapped', sv(40, 60, 920, 250, tb)
        + inner(40, 304, 920, 18, 'Public WritingBench is below Qwen3-32B-Instruct’s 8.64. Human evaluation (166 items) only covered Writing-R1, which had SFT', 'b5 m'))
      + tail5('Limited compute prevented analyzing GenRM test-time scaling, and GenRM training was stopped early, possibly sub-optimal. RM and algorithm changed together, so effects cannot be separated; wins rest on an in-house benchmark and Eval RM, and GenRM accuracy is below the in-house scalar RM (Cultural &amp; Creative 57.5 vs 64.7). Data is closed Chinese in-house data; REER later pointed this out',
        'win/loss rewards reduce explanation · length hacking, but verify quality gains separately on public benchmarks with reward and algorithm separated') });
}
chg({ part: 'p3', sub: 'Writing-RL: what changed', short: 'Writing-RL change', ax: [1],
  title: 'Writing-RL turned answer-copying SFT into\n**RL that competes with references**',
  why: '<b class="m">source: LongWriter · Suri; copyright from an external cite</b> LongWriter-style agent pipelines and Suri-style SFT hit data saturation at the teacher or expert ceiling, and human text has copyright issues. SFT 12k → 24k: average 82.17 → 82.00. v2 adds that LongWriter-Zero’s static RM lags the policy',
  key: 'Pick samples with a large score gap between the policy and the strongest competitor, compete directly with a reference (win 1 · tie 0.5 · loss 0), and step up the reference each time the policy wins: RL then keeps improving after SFT',
  head: 'How to keep raising long-form quality after SFT plateaus?',
  left: ['Origin: LongWriter · WritingBench train sets', ln(22, 60, 640, 20, '<b>Instruction</b>: "A product launch report in 5,000 characters"', 'b5')
    + ln(22, 150, 640, 20, '<b>Training</b>: SFT that copies the answer', 'b5') + ln(22, 236, 640, 21, 'Stops at the level of the answer’s teacher', 'b8 am')],
  op: 'select by learning potential, reference-answer curriculum', bh: 176, metric: 'Avg of 3 benchmarks, 7B', B: [82.00, '82.00 (SFT)'], A: [84.49, '84.49 (RL)'], keep: 'same Qwen2.5-7B base · training data · eval', labs: ['Before', 'After', 'Changed', 'Held fixed'], labs5: ['① Where it was stuck', '② Key insight'],
  right: ['One Writing-RL reward', ln(22, 56, 660, 19, '<b>Reference</b>: grows stronger, initial policy → GPT-4o → …', 'b5') + ln(22, 104, 660, 19, '<b>Judge</b>: Qwen-Plus compares policy vs reference', 'b5')
    + ln(22, 236, 660, 20, 'Win 1 · tie 0.5 · loss 0; a win swaps the reference', 'b8 g')],
  foot: foot(pp('wrl') + ' §1 · §3.1 · §3.2 · §3.3 · §4.4 Table 1. v1 (2025-06-06) predates LongWriter-Zero (2025-06-23), so v1’s motivation is SFT saturation only. Instruction is illustrative. Bars: Table 1, Qwen 3-benchmark avg. Bars start at 0.') });
{
  const tb = mtab([['One element swapped', 'before', 'Writing-RL'], ['reward: pointwise → pairwise', '84.50', '86.98'], ['data: all → margin-aware', '85.91', '86.98'], ['curriculum: none → dynamic', '83.41', '84.49'], ['reference: SFT → RL', '82.00', '84.49']], [0, 520, 720], 920, (i, j) => j === 2, 46);
  slides.push({ part: 'p3', sub: 'Writing-RL: build', short: 'Writing-RL build', ax: [1],
    title: 'More SFT plateaued; competing with\nreferences gave **82.00 → 84.49**',
    cues: [],
    foot: foot(pp('wrl') + ' §4.1 · Table 1 · Table 2 · Table 3 · Table 4 · Table 5 · Table 8 · Limitations · C.5. ~3k = 1.5k × 2 (two datasets). Reward · data rows: WritingBench; curriculum · SFT rows: mean of 3 benchmarks. RL algorithm: PPO.'),
    body: flowCard([['LongWriter · WritingBench train sets', '1.5k each, ~3k'], ['margin-aware selection', 'policy vs strongest competitor gap', 1], ['pairwise reward vs reference', 'judge Qwen-Plus', 1], ['dynamic reference curriculum', 'stronger reference when policy wins']])
      + proof(800, '④ Controlled comparison: same WritingBench-SFT 7B · RL data', sv(40, 60, 920, 250, tb)
        + inner(40, 304, 920, 18, 'Qwen2.5-7B-WritingBench-SFT. Too strong a reference is lower at 82.51 (Qwen-Plus 86.98). Llama: SFT 84.07 → RL 87.29; LongBench v2: 27.6 → 31.8', 'b5 m'))
      + tail5('Models above 7B · 14B and the zero setting (RL on base without SFT) were not explored; the 32k context limit causes failures that miss details of long inputs. Rewards depend on the Qwen-Plus judge and commercial-model references, and the policy response always sits in the second position, with no position swap. Later, 2026 candidate POLARIS cited such recipes as relying on specialized bases and adaptive references',
        'for reference-comparison rewards, use a reference one step stronger than the policy and avoid the strongest reference from the start') });
}
chg({ part: 'p3', sub: 'LongWriter-Zero: what changed', short: 'LW-Zero change', ax: [0, 3],
  title: 'LongWriter-Zero traded synthetic SFT for\n**RL on length · quality · format**',
  why: 'Ultra-long SFT like LongWriter relies on synthetic data that is costly, inconsistent, artificial and structurally monotone. An existing LLM makes the answers, capping quality at that model, and MLE cannot directly optimize global properties like coherence. Suri outputs are under 5k tokens',
  key: 'Run GRPO without SFT data like R1-Zero, average the normalized advantages of length · writing quality · format rewards, and add a think step before writing: planned ultra-long generation emerges from RL, and writing-heavy continual pretraining raises RL’s ceiling',
  head: 'How to get ultra-long writing without synthetic answers?',
  left: ['Origin: one LongWriter-6k SFT example', ln(22, 60, 640, 20, '<b>Instruction</b>: "The rise and fall of Rome in 10,000 words"', 'b5')
    + ln(22, 150, 640, 20, '<b>Answer</b>: text GPT-4o wrote with AgentWrite', 'b5') + ln(22, 236, 640, 21, 'Quality capped by GPT-4o', 'b8 am')],
  op: 'GRPO on three rewards, no answers', op2: 'think step before writing',
  right: ['One LongWriter-Zero rollout', ln(22, 56, 660, 19, '<b>think</b>: plan structure · length per chapter', 'b5') + ln(22, 104, 660, 19, '<b>Text</b>: written to the plan', 'b5')
    + ln(22, 152, 660, 19, 'length RM + writing quality RM + format RM', 'b5 m') + ln(22, 236, 660, 20, 'GRPO on the mean of three advantages', 'b8 g')],
  foot: foot(pp('lwz') + ' Abstract · §1 · §2 Eq. 5 · §4. Instruction and rollout are illustrative.') });
{
  const tb = mtab([['Same Qwen2.5-32B · same rewards', 'Arena-Write Elo', 'WritingBench'], ['think: no → yes', '668 → 1221', '8.04 → 8.12'], ['CPT: no → yes', '1221 → 1447', '8.12 → 8.69'], ['SFT (LongWriter-6K) → RL', '964 → 1221', '8.08 → 8.12']], [0, 450, 690], 920, (i, j) => (i === 1 && j === 1) || (i === 2 && j === 2));
  slides.push({ part: 'p3', sub: 'LongWriter-Zero: build', short: 'LW-Zero build', ax: [0, 3],
    title: 'RL over synthetic SFT: Elo 964 → 1221, but\nWritingBench gains were **mostly CPT**',
    cues: [],
    foot: foot(pp('lwz') + ' §2.1 · §2.2 · §3.1 · Table 1 · §3.3 · App. Table 4 · A.6. SFT row WritingBench 8.08 from App. Table 4; RL 8.12 from Table 1’s no-CPT row.'),
    body: flowCard([['Qwen2.5-32B + writing CPT', '30B tokens'], ['WildChat · LMSYS prompts', 'only long-output requests, via QwQ-32B'], ['length · quality · format RMs', 'normalized mean of advantages', 1], ['GRPO on think, then text', '150 steps · max output 14,000 tokens', 1]])
      + proof(800, '④ Controlled comparison: same base · rewards · GRPO, one swap', sv(40, 64, 920, 210, tb)
        + inner(40, 270, 920, 18, 'SFT and RL use different prompt data; Arena-Write is an in-house 100-item set judged by the same Qwen2.5-72B as the Writing RM. Final 8.69 is 0.01 above Qwen3-235B-A22B’s 8.68', 'b5 m'))
      + tail5('The paper (A.6) lists three hacks, clichéd openings the Writing RM likes, slightly altered repeated paragraphs to fill the length reward, and keyword stuffing, and says mitigations did not remove them all. Despite the “no annotated · synthetic data” claim, the Writing RM was trained on human-labeled preferences. Later, 2026 candidate POLARIS found 58% of this model’s lines repeat the previous line, with a median 10,990 words for 2–3k requests',
        'when lengthening output by RL without SFT, check whether gains come from CPT and measure repetition · cliché hacking separately') });
}

/* ---------- PART 4 다양성과 slop ---------- */
mapSlide(PMAPCFG, 'p4', 4, 'The diversity · slop branch changed\n**preference pairs and how they are learned**', 'Diversity map');
chg({ part: 'p4', sub: 'Diverse creative writing: what changed', short: 'Diverse CW change', ax: [2],
  title: 'Diverse CW reweighted equal-weight pairs\nso **rarer responses are learned more**',
  why: '<b class="m">source: external (post-training · DivPO)</b> Post-training like PPO · DPO raises quality but lowers diversity: GPT-4o · Claude-3.5-Sonnet · DeepSeek-R1 form one “high reward, low diversity” cluster. Earlier diversification tuned prompts · temperature; DivPO left a quality–diversity trade-off',
  key: 'Measure for each winning response how much it differs from the other responses to the same prompt (deviation) and multiply it into the DPO · ORPO pair loss: the model learns more from rare but high-quality responses, raising diversity without losing much quality',
  head: 'How to raise output diversity while keeping quality?',
  left: ['Origin: one r/WritingPrompts prompt', ln(22, 60, 640, 20, '<b>Human responses</b>: 5 stories, chosen · rejected by upvotes', 'b5')
    + ln(22, 150, 640, 20, '<b>DPO</b>: every pair weighted equally', 'b5') + ln(22, 236, 640, 21, 'Converges toward common stories', 'b8 am')],
  op: 'deviation weighting (semantic · style difference)', bh: 176, metric: 'Human eval: more diverse', B: [26, '26% (DPO)'], A: [62, '62% (DDPO)'], keep: 'same base · SFT start · r/WritingPrompts pairs · LoRA setup', labs: ['Before', 'After', 'Changed', 'Held fixed'], labs5: ['① Where it was stuck', '② Key insight'],
  right: ['One DDPO pair', ln(22, 56, 660, 19, '<b>chosen</b>: the story whose plot differs most from the other 4', 'b5') + ln(22, 104, 660, 19, '<b>Weight</b>: larger with larger deviation', 'b5')
    + ln(22, 236, 660, 20, 'Learns more from rare, good responses', 'b8 g')],
  foot: foot(pp('dcw') + ' §1 · §2 · §4 · §5.2 Fig. 2. Response count and stories are illustrative. Bars: §6 Table 2 human eval (50 prompts), share picking each side as more diverse in DDPO-both vs DPO; quality there is 50% vs 34%, not significant. Bars start at 0.') });
{
  const hb = [['Diversity', 62, 26, 'p&lt;0.001'], ['Quality', 50, 34, 'p&gt;0.1 · not significant']].map((r, i) => { const y = i * 130;
    return T(0, y + 30, r[0], { a: 'start', z: 20, b: 800 }) + T(0, y + 58, r[3], { a: 'start', z: 16, b: 600, c: 'mute' })
      + hbar(190, y, 120, 520, 'DDPO-both', r[1] / 100, r[1] + '%', NEW, 1) + hbar(190, y + 48, 120, 520, 'DPO', r[2] / 100, r[2] + '%', 'var(--soft2)'); }).join('');
  slides.push({ part: 'p4', sub: 'Diverse creative writing: build', short: 'Diverse CW build', ax: [2],
    title: 'Weighting rare responses: diversity 62%\nvs 26%, **no significant quality gap**',
    cues: [],
    foot: foot(pp('dcw') + ' §5.1 · Table 3 · §6 Table 2 · §7 · §8 · App. C.3 · App. G. Human evaluation: 50 prompts, 5 authors (conditions blinded). Pairs are formed so each response appears once; the pair count is not in the paper.'),
    body: flowCard([['r/WritingPrompts', '421,330 responses · 95,805 prompts'], ['chosen · rejected by upvotes', ''], ['compute deviation', 'semantic · style', 1], ['deviation-weighted DPO · ORPO', 'LoRA r=128 · β=0.1 · 3 epochs', 1]])
      + proof(800, '④ Controlled comparison: weighting only (human eval)', sv(40, 80, 920, 240, hb)
        + inner(40, 316, 920, 18, 'Same base · SFT start · data. With at most 4 responses per prompt, DDPO-both quality drops. Vs GPT-4o: quality 68% vs 24%', 'b5 m'))
      + tail5('Only offline training is covered (online RL is future work), nothing outside creative writing is verified, and too few responses per prompt hurt quality. The automatic quality metric reddit-reward is a regression RM with Spearman ρ 0.51 to gold, and human evaluation was done by 5 authors. No later key paper takes up these limits; 2026 candidate DPWriter treats the same diversity problem in RL rollouts',
        'use deviation weighting on data with more than 4 human responses per prompt, and measure quality separately since its difference was not significant') });
}
chg({ part: 'p4', sub: 'Antislop: what changed', short: 'Antislop change', ax: [2],
  title: 'Antislop swapped token bans and DPO for\n**single-token prefs at banned spots**',
  why: '<b class="m">source: external (token bans · DPO)</b> LLM text has slop patterns far more frequent than in human text. Token bans also block other words sharing the first token, listing banned words in the prompt backfires (pink elephant), and DPO has known failures: falling chosen likelihood and diversity collapse',
  key: 'Build a per-model slop list from over-representation vs human text, take the rejected and alternative tokens where a banned pattern starts as a single-token preference pair, and move only that position’s logits (FTPO): slop is erased from the weights without breaking the model',
  head: 'How to erase slop without hurting quality?',
  left: ['Origin: a story by gemma-3-12b', ln(22, 60, 640, 20, '"… her heart hammered against her ribs as <b>Elara</b> …"', 'b5')
    + ln(22, 150, 640, 20, '<b>Token ban</b>: blocking “El” also blocks Elena', 'b5') + ln(22, 236, 640, 21, 'Suppression hurts other words too', 'b8 am')],
  op: 'find the position by backtracking', op2: 'train only that position’s logits',
  right: ['One FTPO preference pair', ln(22, 56, 660, 19, '<b>Context</b>: "… her heart hammered against her ribs as"', 'b5') + ln(22, 104, 660, 19, '<b>Rejected</b>: " El" · <b>alternatives</b>: " Mira", " the"', 'b5')
    + ln(22, 152, 660, 19, 'Other vocab logits tied to the reference', 'b5 m') + ln(22, 236, 660, 20, 'Preference learned on a single token', 'b8 g')],
  foot: foot(pp('anti') + ' §1 · §2 · §5 · §5.3 · §5.4. Sentence and tokens are illustrative.') });
{
  const tb = mtab([['gemma-3-12b · 2k banlist', 'baseline', 'DPO', 'FTPO'], ['suppression rate', '0%', '82.00%', '92.39%'], ['writing quality', '67.80', '62.98', '68.93'], ['lexical diversity', '100.00', '91.03', '101.05'], ['MMLU', '0.590', '0.541', '0.559']], [0, 400, 580, 760], 920, (i, j) => j === 3 && i < 4, 46);
  slides.push({ part: 'p4', sub: 'Antislop: build', short: 'Antislop build', ax: [2],
    title: 'Suppression seemed to cost quality, yet\non the same pairs **FTPO 68.93, DPO 62.98**',
    cues: [],
    foot: foot(pp('anti') + ' Table 1 · §6.1 · Table 2 · §6.2 · §6.3 · §7 · App. E · App. M. Writing quality: GPT-5 rubric judge. MMLU drop 3.1pt = 0.590 − 0.559. Training example cap 12,000 from the App. M config file.'),
    body: flowCard([['Measure over-use vs human text', 'per-model slop list'], ['Antislop Sampler backtracking', 'back to where a banned pattern starts', 1], ['single-token preference pairs', 'training example cap 12,000', 1], ['FTPO', 'last 5 layers + lm_head · LoRA r=256']])
      + proof(800, '④ Controlled comparison: same pairs · LoRA, method only', sv(40, 60, 920, 250, tb)
        + inner(40, 304, 920, 18, '8k banlist: FTPO suppression 83.40%, DPO quality 54.61. Token bans at 8k: quality 28/100. DPO β=1.0: suppression 74.7%', 'b5 m'))
      + tail5('The sampler cuts throughput by 69–96%, slop lists differ by domain, and Llama-3.3-70B was sensitive to degradation, so only lm_head was trained and suppression reached just 66%. The risk of also suppressing dialects · minority styles and reproducing quality with human raters is future work. Sentence-level slop like “not X, but Y” is hard to train away and is handled only by the sampler. No later key paper takes up these limits',
        'erase word · n-gram slop with single-token preferences at banned positions, and check sentence-level slop and human-judged quality separately') });
}

/* ---------- PART 5 사람 글과 계획 궤적 ---------- */
mapSlide(PMAPCFG, 'p5', 5, 'The human-text · trace branch used human text\nas **the anchor for plans, rewards and answers**', 'Human-text map');
chg({ part: 'p5', sub: 'VR-CLI: what changed', short: 'VR-CLI change', ax: [4, 3],
  title: 'VR-CLI made unlabeled next chapters\ninto **a perplexity reward for plans**',
  why: '<b class="m">source: external · no RL signal for stories</b> LLM stories are weak in originality · plot · character arcs. RL needs labeled data or a good reward model, but stories have no defined “answer”, so prior work avoided RL for hand-built prompting pipelines. Direct SFT on next-chapter prediction overfits quickly',
  key: 'Let the policy write a plan for the next chapter and use as a binned reward the percentage drop in the real next chapter’s per-token perplexity under a frozen generator given that plan: unlabeled books alone then yield a verifiable reward',
  head: 'How to give answerless stories a verifiable reward?',
  left: ['Origin: summaries of earlier chapters and the real next one', ln(22, 60, 640, 20, '<b>Input</b>: summary of ch. 1–7 · character cards', 'b5')
    + ln(22, 150, 640, 20, '<b>Next chapter</b>: the author’s original ch. 8', 'b5') + ln(22, 236, 640, 21, 'No preference · score labels', 'b8 am')],
  op: 'policy writes the next-chapter plan', op2: 'PPL drop under a frozen generator',
  right: ['One VR-CLI reward', ln(22, 56, 660, 19, '<b>Plan a</b>: "In ch. 8 she finds the letter her brother hid …"', 'b5') + ln(22, 104, 660, 19, 'PPL(ch. 8 | summary, a) vs PPL(ch. 8 | summary)', 'b5')
    + ln(22, 236, 660, 20, 'Reward = binned reduction', 'b8 g')],
  foot: foot(pp('vr') + ' §1 · §5 Eq. 4 · Eq. 7 · Fig. 1. Summary and plan are illustrative.') });
{
  const R = [['RL vs SFT', 90.0], ['RL vs Base', 76.5], ['RL vs Base-Reasoning', 64.7], ['SFT vs Base', 15.0]];
  const hb = R.map((r, i) => hbar(0, i * 52, 250, 560, r[0], r[1] / 100, r[1].toFixed(1) + '%', i === 0 ? NEW : 'var(--soft2)', i === 0)).join('') + L(250 + 280, -8, 250 + 280, 200, 'stroke:var(--mute);stroke-width:1.5;stroke-dasharray:5 4');
  slides.push({ part: 'p5', sub: 'VR-CLI: build', short: 'VR-CLI build', ax: [4, 3],
    title: 'Stories lack rewards; by next-chapter PPL,\n**RL was preferred over SFT 90.0%**',
    cues: [],
    foot: foot(pp('vr') + ' §4 · §4.2 · Table 6 · §7.1 · Table 2 · §7.2 · Table 4 · §8 · Ethics. Bradley-Terry preference probability, Overall, 20 items per comparison. Dashed line: 50%.'),
    body: flowCard([['30 books published since 2024', 'train · val · test 22 · 4 · 4'], ['1,004 chapter-level tasks', 'SuperSummary + Llama 3.3 70B'], ['policy writes next-chapter plan', '', 1], ['frozen-generator PPL drop → RL', 'Qwen2.5-7B-Instruct-1M', 1]])
      + proof(800, '④ Controlled comparison: same 7B · data, training only', sv(40, 80, 920, 210, hb)
        + inner(40, 300, 920, 18, 'Same 1,004 tasks · frozen generator. Length Base 1,486.5 · RL 1,479.5 words, so not a length effect. Improvement vs human judgment ρ=0.33 (p=0.01, N=60)', 'b5 m'))
      + tail5('The paper says purchased copyrighted books prevent releasing data and models, compute cost blocked training larger models, reasoning traces show repetition, and the improvement rate cannot be computed at real inference time without an answer. Scale is small (30 books · 1,004 training tasks), and the task is one next chapter, not a whole book. No later key paper takes up these limits; 2026 candidate POLARIS handles whole-story generation',
        'when building rewards from unlabeled human text, measure whether plans lower the perplexity of the real next text, and check correlation with human evaluation', NOLIM) });
}
chg({ part: 'p5', sub: 'REER: what changed', short: 'REER change', ax: [3],
  title: 'REER attached to good thought-free text\n**the thinking likely behind it**',
  why: '<b class="m">source: external · no RL reward, costly distillation</b> Both routes to teaching deep reasoning in open-ended generation are blocked: RL lacks reward models for subjective quality, and teacher distillation is costly and capped by the teacher. Good queries and traces are scarce; Writing-Zero did not release its data',
  key: 'Fix a good text y and find, by gradient-free segment-level local search, the thinking trace z that most lowers PPL(y | x, z): reasoning traces for open-ended generation can then be made at scale without RL or distillation',
  head: 'How to get writing thought traces without a teacher?',
  left: ['Origin: thought-free (x, y) pairs · WritingPrompts', ln(22, 60, 640, 20, '<b>x</b>: "Write the story of the last lighthouse keeper"', 'b5')
    + ln(22, 150, 640, 20, '<b>y</b>: a highly upvoted human story', 'b5') + ln(22, 236, 640, 21, 'No thinking z that produced y', 'b8 am')],
  op: 'segment-level local search', op2: 'accept if PPL(y | x, z) drops',
  right: ['One DeepWriting-20K example (x, z*, y)', ln(22, 56, 660, 19, '<b>z*</b>: "Let the reader know first that the light will go out. But …"', 'b5') + ln(22, 130, 660, 19, 'Step-by-step thinking with reflection tokens', 'b5 m')
    + ln(22, 236, 660, 20, 'The z that makes the same y most likely', 'b8 g')],
  foot: foot(pp('reer') + ' Abstract · §1 · §2.1 · §2.2 · §2.3.1 · §4. LongWriter6K is one data source. x · y · z are illustrative.') });
{
  const tb = mtab([['Same Qwen3-8B-Base · mixed training', 'LongBench-Write', 'WritingBench-D'], ['Full (traces after search)', '91.28', '70.57'], ['initial traces z(0), no search', '83.20', '65.66'], ['synthetic data removed', '82.93', '57.72'], ['reflection tokens removed', '86.97', '62.04']], [0, 480, 700], 920, (i, j) => i === 1 && j > 0, 46);
  slides.push({ part: 'p5', sub: 'REER: build', short: 'REER build', ax: [3],
    title: 'Teacher-free search beat pre-search\ntraces: LongBench-Write **83.20 → 91.28**',
    cues: [],
    foot: foot(pp('reer') + ' §1 · §2.3 · §3.1 · §3.2 · §3.4 · Table 1 · Table 2. Evaluation by LLM judges (Claude-3.7 · GPT-4o). Trace count per §3.1; §1 says 16,000 samples and §2.3.2 says 20,000 query-solution pairs.'),
    body: flowCard([['thought-free (x, y) pairs', 'WritingPrompts · Gutenberg · WildChat · LW6K'], ['generate initial thinking z(0)', 'Qwen2.5-32B-Instruct'], ['segment-level local search', 'accept by PPL(y | x, z)', 1], ['filter repetitive thinking → DW-20K', '~20,000 traces · 16,000 queries', 1]])
      + proof(800, '④ Controlled comparison: same base · mix, one removed', sv(40, 60, 920, 250, tb)
        + inner(40, 304, 920, 18, 'Mix with OpenThoughts. No comparison trains on the same (x, y) without traces, so the effects of human text and traces are not separated', 'b5 m'))
      + tail5('No Limitations section; the text says repetitive · degenerate thinking appeared during instruction tuning and was filtered with two heuristics, LLM judges may be biased, and Llama-3.1-8B-Base did not internalize the thinking well. PPL comes from one model, unchecked against human judgment, and data counts conflict within the paper. No later key paper takes up these limits; DPWriter · Multi-Genre · RubricHub use it as material or baseline',
        'if thought traces are needed without a teacher, build them by search that lowers the PPL of good text, and measure the effect separately against a no-trace control', NOLIM) });
}
chg({ part: 'p5', sub: 'LongPage: what changed', short: 'LongPage change', ax: [4, 3],
  title: 'Not assistant-style novels: LongPage used\n**human prose as book-level answers**',
  why: '<b class="m">source: external (Re3 · DOC · assistant alignment)</b> Memory · retrieval · planning work targets long-range coherence, but coherence alone does not give human-like literary quality. Assistant-aligned models over-explain motives, resolve conflict too directly, and are trained to avoid deception · ambiguity · unreliable narrators',
  key: 'Summarize public-domain books ever more coarsely at scene · chapter · book levels into a Planning Scaffold and reverse that direction in training: book-scale generation can be learned while the answer stays the original human prose',
  head: 'How to learn a whole book from human prose?',
  left: ['Origin: one Project Gutenberg book', ln(22, 60, 640, 20, '<b>Text</b>: a whole 19th-century novel', 'b5')
    + ln(22, 150, 640, 20, '<b>Plan</b>: none', 'b5') + ln(22, 236, 640, 21, 'Hard to learn book-level generation directly', 'b8 am')],
  op: 'summarize scene → chapter → book', op2: 'reverse the direction in training',
  right: ['One LongPage book', ln(22, 56, 660, 19, '<b>scaffold</b>: world rules · story arc · archetypes · scene summaries', 'b5') + ln(22, 130, 660, 19, '<b>Training order</b>: prompt → book preview → plan → text', 'b5')
    + ln(22, 236, 660, 20, 'The answer is the original human prose', 'b8 g')],
  foot: foot(pp('lp') + ' Abstract · §1. Text and scaffold items are illustrative.') });
{
  const tb = mtab([['Diagnostic (first chapter)', 'this model', 'GPT-5.5', 'Opus 4.8', 'DS V4 Pro'], ['Mystery remains unresolved', '32.3%', '7.2%', '6.4%', '15.9%'], ['Blocked goal triggers response', '74.0%', '25.3%', '51.4%', '46.9%']], [0, 420, 560, 700, 820], 920, (i, j) => j === 1 && i > 0);
  slides.push({ part: 'p5', sub: 'LongPage: build', short: 'LongPage build', ax: [4, 3],
    title: 'Human prose as answers (uncontrolled):\n**all 7 diagnostics beat GPT-5.5**',
    cues: [],
    foot: foot(pp('lp') + ' §3.1 · §4.1 · §4.2 · §4.4 Table 1 · Fig. 5 · §6 · Appendix B Table 2 · Appendix C. Diagnostics: Gemma4 31B extracts features, deterministic rules decide. 6,067 books from the ' + ref('dataset card', 'https://huggingface.co/datasets/Pageshift-Entertainment/LongPage') + '.'),
    body: flowCard([['Gutenberg public-domain books', '~6,000 books'], ['summarize scene → chapter → book', 'reverse-extract Planning Scaffold', 1], ['reverse the direction', 'prompt → preview → plan → text', 1], ['Ministral 3 14B Base SFT', 'max length 262,144 tokens']])
      + proof(800, '④ No controlled comparison: 360 first chapters', sv(40, 64, 920, 160, tb)
        + inner(40, 230, 920, 18, '7 diagnostics. Opus 4.8 beats this model on 3, DeepSeek V4 Pro on 4. No with/without-scaffold or human vs synthetic prose comparison', 'b5 m'))
      + tail5('Compliance weakens at later stages (Prompt→Preview 93.7%, Preview→Plan 54.2%, Plan→first chapter 39.2%; chapter-plan compliance falls from 73.1% in ch. 1 to 50.8% in the last evaluated chapter). Long enough generations fall into unrecoverable repetition spirals and never finish a book, and fanfiction transfer is weak. Quality is evaluated on the first chapter only, with no human evaluation or ablation. No paper has taken up these limits yet',
        'when using book-level human prose as answers, measure with/without scaffold and per-chapter compliance together before claiming an effect') });
}

/* ---------- PART 6 정리 ---------- */
{
  const H = ['Dataset', 'Year', 'Branch', 'Focus axes', 'Origin (answer source)', 'Training', 'Scale'];
  const cols = [230, 70, 120, 150, 500, 170, 440];
  const A = [H, ['Suri', '2024', 'Long SFT', 'Human · Length', 'human long text + GPT-4-turbo back-transl.', 'SFT · I-ORPO', '20K (10K train)'],
    ['LongWriter', '2024', 'Long SFT', 'Length', 'GLM-4 SFT · WildChat + GPT-4o AgentWrite', 'SFT', '6,000 (output 2k–32k words)'],
    ['Writing-Zero', '2025', 'RL reward', 'Reward', 'in-house Chinese preference pairs (closed)', 'GenRM + BRPO', '~10K GenRM pairs'],
    ['Writing-RL', '2025', 'RL reward', 'Reward', 'LongWriter · WritingBench train + references', 'PPO', '~3k'],
    ['LongWriter-Zero', '2025', 'RL reward', 'Length · Trace', 'WildChat · LMSYS prompts (no answers)', 'CPT + GRPO', 'CPT 30B tokens · RL 150 steps'],
    ['RaR · RubricHub (deck 14)', '2025 · 26', 'RL reward', 'Reward', 'per-prompt rubrics (RaR has no writing)', 'rubric RL', '~20k · ~110k (Writing 15.9%)']];
  slides.push({ part: 'p6', sub: 'Summary ① Long SFT · RL reward', short: 'Summary ①', cues: [],
    title: 'The long-SFT branch lengthened answers;\n**the RL-reward branch changed the scoring signal**',
    foot: foot('Scale values from each paper; Writing-RL ~3k = 1.5k × 2. LongWriter-Zero’s public RL data of 8,605 items from the ' + ref('dataset card', 'https://huggingface.co/datasets/THU-KEG/LongWriter-Zero-RLData') + '. RaR · RubricHub paper slides are in deck 14.'),
    body: table(120, 352, cols, A, 76, 18, (i, j) => j === 3 && i > 0, .2) });
  const Bt = [H, ['Diverse CW', '2025', 'Diversity', 'Diverse', 'r/WritingPrompts human responses', 'DDPO · DORPO', '421,330 resp. · 95,805 prompts'],
    ['Antislop', '2025', 'Diversity', 'Diverse', 'token pairs at banned positions in model output', 'FTPO', 'example cap 12,000 (config)'],
    ['VR-CLI', '2025', 'Human text', 'Human · Trace', '30 books published since 2024', 'RL (PPL reward)', '1,004 train chapters (closed)'],
    ['REER', '2025', 'Human text', 'Trace', 'WritingPrompts · Gutenberg · WildChat · LW6K', 'SFT', '~20,000 traces'],
    ['LongPage', '2026', 'Human text', 'Human · Trace', 'Gutenberg public-domain book text', 'SFT', '~6,000 books']];
  slides.push({ part: 'p6', sub: 'Summary ② Diversity · human text', short: 'Summary ②', cues: [],
    title: 'The diversity branch cut sameness, keeping quality;\n**the human branch used human prose** for answers · rewards',
    foot: foot('Scale values from each paper. Antislop 12,000 is the cap in the App. M config file. VR-CLI data is copyrighted books and not released.'),
    body: table(120, 352, cols, Bt, 88, 18, (i, j) => j === 3 && i > 0, .2) });
}
{
  const rows = [['recipe', 'Writing reward', 'Human text · data'],
    ['Kimi K2', 'K2 critic ranks pairwise with rubrics<br>critic kept updated with verifiable rollouts', 'core · prescriptive · human-written rubrics<br>creative writing · open-ended QA'],
    ['DeepSeek-V4', 'rubric-guided data + GRM instead of scalar RM<br>RL on the GRM itself too', 'no writing-specific data described<br>Chinese creative writing quality win rate 77.5%'],
    ['GLM-5', 'rule + ORM + GRM hybrid<br>writing · role-play · translation', 'expert responses as style anchors<br>role-play SFT filtered automatically · by humans'],
    ['Writer-R1 · DPWriter', 'SFT 15K → rubric RL ~4K (GSPO)<br>cold-start SFT 43K → GRPO', 'rubric · judge RL after SFT with traces<br>DPWriter uses DeepWriting for cold start']];
  slides.push({ part: 'p6', sub: 'Adoption, Dec 2026', short: 'Adoption',
    title: 'Public recipes score writing with rubrics · GRMs\nand add **human text as an anchor**',
    cues: [cue('Open models', 'LongWriter-Zero-32B and its 8,605-item RL data (' + ref('dataset card', 'https://huggingface.co/datasets/THU-KEG/LongWriter-Zero-RLData') + ') are public')],
    foot: foot('Kimi K2, 2025, arXiv:2507.20534 §3.2 · §3.2.2 · DeepSeek-V4, 2026, arXiv:2606.19348 §5.1.1 · §5.4.1 (vs Gemini-3.1-Pro) · GLM-5, 2026, arXiv:2602.15763 §3.1 · §3.4 · Writer-R1, 2026, arXiv:2603.15061 · DPWriter, 2026, arXiv:2601.09609.'),
    body: table(120, 352, [300, 690, 650], rows, 100, 18, (i, j) => j === 1 && i > 0 && i < 4, .2)
      + inner(140, 900, 1640, 19, '<b class="g">So,</b> choosing in Dec 2026: after SFT data with planning · reasoning traces, run RL with per-prompt rubric or pairwise judge rewards, mixing in human text as a reward anchor', 'b5') });
}
/* 남은 문제: 2026 후보는 ①과 ②만 한 줄씩. 머리 아래 줄에 이어받은 앞 한계를 적는다 */
{
  const two = (o) => slides.push({ part: 'p6', sub: o.sub, short: o.short, title: o.title, cues: [], foot: foot(o.foot),
    body: o.C.map((c, i) => cardS({ x: 120 + i * 850, y: 352, w: 830, h: 588, d: .2 + i * .15, cls: i ? 'gl' : '', head: c[0] },
      inner(40, 78, 750, 18, c[3], 'b7 m') + sep(118)
      + inner(40, 134, 750, 18, '① Where it was stuck', 'b8 m') + inner(40, 164, 750, 19, c[1], 'b5') + sep(336)
      + inner(40, 352, 750, 18, '② Key insight', 'b8 g') + inner(40, 382, 750, 19, c[2], 'b5')
      + (c[4] ? inner(40, 512, 750, 19, '<b class="g">So,</b> ' + c[4], 'b5') : ''))).join('') });
  two({ sub: 'Open problems ① Rubric rewards', short: 'Open: rubric',
    title: 'One open problem is rubric rewards\n**getting hacked in creative writing**',
    foot: 'Rubric Curriculum RL, 2026, arXiv:2611.06244 §1 · Fig. 1 · App. A.4 · A.5 · Table 5 · RISE-RL, 2026, arXiv:2608.09123 Abstract · §1 · §4.',
    C: [['Rubric Curriculum RL (2026-11)', 'RaR-style rubric rewards get hacked in creative writing: win rates saturate early at 55–65%, and the n-gram repetition score rises to 13.58, above base 11.51. A separate Writing-Zero-style pairwise RM needs human preference data and a teacher', 'The same model acts as judge via pairwise preference and grows rubric items as a curriculum; without new data · human annotation · a stronger teacher, Qwen3-4B reaches a 70.5% human-evaluated win rate (vs base)', 'Inherited limit: RaR ⑤ medicine · science only, no analysis of hacking during training', 'use rubric-reward RL while measuring n-gram repetition along with win rate'],
      ['RISE-RL (2026-08)', 'Rubric-RL merges the judge’s criterion scores into one scalar, discarding diagnostic information, and limited on-policy exploration cannot target items that keep being missed', 'Among traces guided by frequently missed rubric items, only those better than natural rollouts are learned as an auxiliary objective. With 86,355 RubricHub prompts (grader gpt-oss-120b), Qwen3-14B gains 6.0 points on CreativeWriting-V3', 'Inherited limit: RaR-style scalar aggregation · material is RubricHub', '']] });
  two({ sub: 'Open problems ② Diversity · genres', short: 'Open: diversity',
    title: 'Next is keeping diversity during RL\nand **extending to genres beyond stories**',
    foot: 'DPWriter, 2026, arXiv:2601.09609 §1 · §2 · §4 · Scaling Creative Writing Beyond Story-Centric Data with Attribute-Guided Genre Expansion (Multi-Genre), 2026, arXiv:2608.13947 Abstract · §2 · Table 2.',
    C: [['DPWriter (2026-01)', 'RL training lowers output diversity, and existing methods do not control the rollout process, so they cannot handle exploration', 'Branches at the planning stage and a group-level diversity reward encourage distinct traces (Qwen3-4B-Base, GRPO after 43K cold-start SFT)', 'Same diversity axis · cites Diverse CW in one line of related work', ''],
      ['Multi-Genre (2026-08)', 'Public creative data is story-centric, so models fail to follow the structure · style · format conventions of other genres', 'Human-written story prompts give topic diversity and genre attributes extracted by GPT-5 and reviewed by humans control format, yielding ~50K across 13 genres. 2K sample, Qwen3-8B WritingBench 59.1 vs DeepWriting 55.5', 'source: external · genre skew of public data', '']] });
  two({ sub: 'Open problems ③ Human text · process', short: 'Open: human text',
    title: 'Another is carrying human text and the creative\nprocess **to small models · non-English**',
    foot: 'POLARIS: Guiding Small Models to Write Long Stories, 2026, arXiv:2606.04095 Abstract · §1 · §3 · G.1 · COIG-Writer: A High-Quality Dataset for Chinese Creative Writing with Thought Processes, 2025, arXiv:2510.14763 Abstract · §1 · Table 1.',
    C: [['POLARIS (2026-06)', 'Strong recipes rely on large · specialized bases, continual pretraining and custom RMs, hard to reproduce at small scale. 58% of LongWriter-Zero-32B’s output lines repeat the previous line verbatim', 'Adds human text as a high-reward anchor inside the GRPO group, with a frontier judge’s Story Quality rubric reward (1,388 pairs from 100 commercial anthologies, Qwen3.5-9B)', 'Inherited limit: LongWriter-Zero ⑤ repetition hacking', 'human text in RL can serve not only as an answer but as an in-group anchor'],
      ['COIG-Writer (2025-10)', 'LLM creative writing is systematically weak, especially in non-English contexts', 'Reverse-extracts prompts and creative thought processes from high-quality Chinese texts into 1,665 triplets (51 genres), and finds it stable only when mixed with general data (ratios tested 1:1.2–1:12)', 'Same reverse-extraction idea as REER · no cross-citation', '']] });
  slides.push({ part: 'p6', sub: 'Open problems ④ Tacit preference', short: 'Open: tacit', cues: [],
    title: 'Last are preferences that rubrics and\nverifiers **cannot express**',
    foot: foot('Verifiable, Articulable, and Tacit Components of Preference (CreativePreferences), 2026, arXiv:2610.03025 Abstract · appendix (domain list). The 7 domains: math · coding · law · academia · journalism · creative writing · humor.'),
    body: cardS({ x: 120, y: 352, w: 830, h: 588, d: .2, head: 'CreativePreferences (2026-10)' },
        inner(40, 78, 750, 18, 'source: external · a challenge to the rubric-reward standard', 'b7 m') + sep(118)
        + inner(40, 134, 750, 18, '① Where it was stuck', 'b8 m') + inner(40, 164, 750, 19, 'Rubric · verifier rewards assume preferences can be put into words or code. The part of human preference that cannot be is not captured by these rewards', 'b5') + sep(336)
        + inner(40, 352, 750, 18, '② Key insight', 'b8 g') + inner(40, 382, 750, 19, 'Collecting 317 million human judgments on 2.8 million texts over 42 tasks in 7 domains and modeling preference with executable programs · rubric banks · learned models shows human preference exceeds what can be articulated · verified, and the gap grows with more judges', 'b5'))
      + cardS({ x: 970, y: 352, w: 830, h: 588, d: .35, cls: 'gl', head: 'Two problems this deck leaves' },
        inner(40, 84, 750, 20, 'rubric reward hacking', 'b8 bl') + inner(40, 124, 750, 19, 'Rubric rewards are won in creative writing by repetition · cliché patterns (Rubric Curriculum RL, LongWriter-Zero A.6)', 'b5') + sep(250)
        + inner(40, 270, 750, 20, 'Preferences rubrics struggle to express', 'b8 bl') + inner(40, 310, 750, 19, 'CreativePreferences argues that optimizing only articulated criteria can drift away from tacit preferences', 'b5')
        + inner(40, 500, 750, 19, '<b class="g">So,</b> check rubric rewards together with human-text anchors and human evaluation', 'b5')) });
}

/* ---------- 마무리 ---------- */
slides.push({ part: 'end', plain: true, title: 'End', short: 'End', cues: [],
  body: el({ cls: 'end-t' }, 'End') });

/* 데이터 장마다 오른쪽 위에 축 띠를 붙인다 */
slides.forEach((sl) => { if (sl.ax) { sl.body += axBand(sl.ax); delete sl.ax; } });

window.DECK = { parts: PARTS, slides };
