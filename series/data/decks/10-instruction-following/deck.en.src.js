/* Instruction Following deck.
 * 이 파일이 원본이고 deck.js는 저장소 루트의 tools/texify.mjs가 만든다.
 * 데이터마다 "변화 장"과 "구축 장"을 두고, 두 장의 오른쪽 위에 6칸 축 띠(검증 · 일반화 · 밀도 · 자연 · 해킹 · 대화)를 붙여 깊게 판 축을 초록으로 칠한다.
 * 계보도의 갈래 색: 검증 코드 초록, 제약 역추출 호박색 테두리, 제약 밀도 진한 테두리, soft 제약 · rubric 파랑, 지시 계층 회색 테두리. */
const NEW = 'var(--g)', SUB = 'var(--amber)', INK = 'var(--ink)';
/* 사용자 승인 예외(2026-12-21, PRINCIPLES "색"): 엔진 팔레트에 파란색이 없어 갈래 구분에만 --blue와 반투명 --bs를 쓴다.
 * 엔진 shell.css와 같은 선택자(:root, :root[data-theme=light])로 두 테마 값을 정의한다. 이 밖의 새 색 값은 쓰지 않는다. */
document.head.insertAdjacentHTML('beforeend', '<style>:root{--blue:#5AA9FF;--bs:rgba(90,169,255,.16)}:root[data-theme=light]{--blue:#1E64C8;--bs:rgba(30,100,200,.12)}.bl{color:var(--blue)}</style>');
const BLUE = 'var(--blue)';

/*@include deck-common*/
const PARTS = [
  { id: 'cover', tag: '', name: 'Cover' },
  { id: 'p1', tag: 'PART 1', name: 'Intro' },
  { id: 'p2', tag: 'PART 2', name: 'Verifier code' },
  { id: 'p3', tag: 'PART 3', name: 'Back-trans.' },
  { id: 'p4', tag: 'PART 4', name: 'Soft · rubric' },
  { id: 'p5', tag: 'PART 5', name: 'Hierarchy' },
  { id: 'p6', tag: 'PART 6', name: 'Recap' },
  { id: 'end', tag: '', name: 'End' },
];
const cue = (k, h) => ({ k, h: '<span style="word-break:keep-all">' + h + '</span>', s: 0 });
const foot = (s) => '<span class="m">* ' + s + '</span>';
const slides = [];

/* ---------- 조립 부품 (07-search-agent deck에서 가져옴) ---------- */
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
 * 지시 한 건이 학습 데이터가 되는 경로. 칸 아래 회색 글자는 축 띠의 축 이름이다. */
/* 칸: [x, y, w, h, 이름, 바꾼 PART, 점선, 칸 아래 축 이름] */
const PMAP = {
  seed: [0, 200, 128, 44, 'seed instr.', [2]], real: [0, 308, 128, 44, 'real instr.', [3, 4], 0, 'Nat.'], resp: [0, 416, 128, 44, 'good resp.', [3]],
  cons: [190, 308, 128, 44, 'constraints', [2, 3], 0, 'Gen. · Dense'], place: [380, 308, 128, 44, 'placement', [5], 1, 'Dialog'], judge: [570, 308, 128, 44, 'verifier', [2, 3, 4], 0, 'Verify'],
  trace: [794, 178, 128, 44, 'teacher resp.'], sel: [944, 178, 128, 44, 'selection', [2, 3, 4]], sft: [1094, 178, 128, 44, 'SFT · DPO'],
  rollout: [794, 438, 128, 44, 'rollout'], reward: [944, 438, 128, 44, 'reward', [2, 4], 0, 'Hack'], rl: [1094, 438, 128, 44, 'RL train'] };
/* r = 0: [PART 번호, 이름, 바꾼 칸], r = 2~5: [데이터, 가리키는 칸, 바꾼 것] */
const PNOTES = {
  0: [[2, 'PART 2 Code checks', 'check functions · training constraints'], [3, 'PART 3 Back-transl. · density', 'constraints from responses · real use'], [4, 'PART 4 Soft · rubric', 'LLM · checklist · rubric judging'], [5, 'PART 5 Hierarchy', 'constraints moved into system']],
  2: [['AutoIF', ['seed', 'judge', 'sel'], 'run check functions to filter replies'], ['IFBench', ['cons', 'reward'], '29 training-only constraints, rewards']],
  3: [['CRAB', ['resp', 'cons'], 'back-translate constraints a reply meets'], ['UltraIF', ['real', 'cons', 'judge', 'sel'], 'split real instructions, filter by questions'], ['RECAST', ['cons', 'judge'], '10+ constraints, a verifier for each']],
  4: [['VerIF', ['judge', 'reward'], 'hard by code, soft by QwQ-32B'], ['RLCF', ['real', 'judge', 'sel'], 'checklists from failures pick DPO pairs'], ['ComplexConstraints', ['judge', 'reward'], 'expert rubrics, adversarially tuned judge']],
  5: [['VerIH', ['place'], 'constraints into system, half conflicting']] };
/* 고정 선: 세 원천이 제약 · 자리 · 검증기를 거쳐 SFT · DPO와 RL로 갈리고, 후보 응답의 실패가 검증기로 돌아가는 고리(RLCF) */
const PWIRES = (() => { const ar = (x1, y1, x2, y2) => AR(x1, y1, x2, y2, 'var(--mute)', 2), ln = (x1, y1, x2, y2) => L(x1, y1, x2, y2, 'stroke:var(--mute);stroke-width:2');
  return B(-20, 110, 1270, 480, 'var(--line)', 'var(--soft)', 20) + T(0, 140, 'How one instruction becomes training data', { a: 'start', z: 17, b: 700, c: 'mute' })
    + [222, 438].map((y) => ln(128, y, 150, y)).join('') + ln(150, 222, 150, 438) + ar(128, 330, 189, 330)
    + [[318, 379], [508, 569]].map(([a, b]) => ar(a, 330, b, 330)).join('')
    + ln(698, 330, 770, 330) + ln(770, 200, 770, 460) + ar(770, 200, 793, 200) + ar(770, 460, 793, 460)
    + [922, 1072].map((a) => ar(a, 200, a + 21, 200) + ar(a, 460, a + 21, 460)).join('')
    + ln(858, 178, 858, 150) + ln(858, 150, 634, 150) + ar(634, 150, 634, 307) + T(650, 143, 'criteria drawn from failed candidate replies', { a: 'start', z: 16, b: 700, c: 'mute' }); })();
const PMAPCFG = { M: PMAP, notes: PNOTES, wires: PWIRES, nx: 1300, ny: 350, z: 18, sub: 'Pipeline map',
  foot: ['Green border = cell changed by this deck’s data, number = PART that changed it. Gray text under a cell is its axis-band name. Dashed cell = only some datasets. Conceptual: not every dataset passes every cell.',
    'Green border = cell changed by this PART’s data, number = dataset on the right, faded text = changed in another PART. Gray text under a cell is its axis-band name. Dashed cell = only some datasets. Conceptual: not every dataset passes every cell.'] };
/* 샘플 안의 줄: 글자 크기 z, 색 class */
const ln = (x, y, w, z, html, cls) => inner(x, y, w, z, html, cls || 'b5');
/* 샘플 안의 코드 블록: 줄 배열을 회색 판 위에 쓴다 */
const code = (x, y, w, lines, z) => { z = z || 19; return '<div class="abs" style="left:' + x + 'px;top:' + y + 'px;width:' + w + 'px;height:' + (lines.length * z * 1.6 + 24) + 'px;border-radius:10px;background:var(--soft)"></div>'
  + lines.map((t, i) => inner(x + 20, y + 12 + i * z * 1.6, w - 40, z, t, 'b7 nw')).join(''); };
/* 축 띠: 6칸 중 on에 든 칸만 초록 */
const AX = ['Verify', 'Gen.', 'Dense', 'Nat.', 'Hack', 'Dialog'];
const AXN = ['Verifiability', 'Generalizing across constraints', 'Constraint density · composition', 'Natural instructions · responses', 'Reward-hacking resistance', 'Dialogue structure'];
const axStrip = (x, y, on, cw) => { cw = cw || 66; return AX.map((a, i) => { const hi = on.indexOf(i) >= 0;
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
  autoif: ['Self-play with Execution Feedback: Improving Instruction-following Capabilities of Large Language Models (AutoIF)', 2024, '2406.13542'],
  crab: ['Constraint Back-translation Improves Complex Instruction Following of Large Language Models (CRAB)', 2024, '2410.24175'],
  tulu: ['Tülu 3: Pushing Frontiers in Open Language Model Post-Training', 2024, '2411.15124'],
  ultra: ['UltraIF: Advancing Instruction Following from the Wild', 2025, '2502.04153'],
  recast: ["RECAST: Expanding the Boundaries of LLMs' Complex Instruction Following with Multi-Constraint Data", 2025, '2505.19030'],
  verif: ['VerIF: Verification Engineering for Reinforcement Learning in Instruction Following', 2025, '2506.09942'],
  ifb: ['Generalizing Verifiable Instruction Following (IFBench)', 2025, '2507.02833'],
  rlcf: ['Checklists Are Better Than Reward Models For Aligning Language Models (RLCF)', 2025, '2507.18624'],
  verih: ['Reasoning Up the Instruction Ladder for Controllable Language Models (VerIH)', 2025, '2511.04694'],
  cc: ['ComplexConstraints and Beyond: Expert Rubrics for RLVR', 2026, '2606.09118'],
};
const pp = (k) => paper.apply(null, P[k]);
/* 동기 장부터 변화 장까지 쓰는 장난감 지시 (설명용 예시) */
const Q0 = '"Plan a day in Seoul"';

/* ---------- 표지 ---------- */
slides.push({ part: 'cover', plain: true, title: 'Instruction Following', short: 'Cover', cues: [],
  body: el({ cls: 'cover-green', rel: true, k: 'wipe' }) + coverBlocks()
    + el({ cls: 'cover-meta', d: .5 }, '2026-12')
    + el({ tag: 'h1', cls: 'cover-title', d: .45, style: 'top:360px;font-size:104px;line-height:1.15' }, 'Instruction Following')
    + el({ x: 128, y: 700, d: .8, cls: 'b7', style: 'font-size:30px;color:var(--k)' }, 'From AutoIF to expert rubrics and instruction hierarchy · 9 key datasets') });

/* ---------- PART 1 개요 ---------- */
{
  const K = [['Verifier code', '2024-06 – 2025-07', 'per-constraint code', 'attaches <b class="g">executable verifier code</b> and widens training constraints beyond the eval', [['AutoIF', 'verifier code'], ['Tulu 3', 'RLVR-IFEval'], ['IFBench', '29 training types']], 'gl'],
    ['Back-translation', '2024-10 – 2025-02', 'responses · real asks', 'instead of making a strong LLM comply, <b class="am">extracts constraints from responses</b>', [['CRAB', 'constraint back-trans.'], ['UltraIF', 'decomposes real asks']], ''],
    ['Constraint density', '2025-05', '10+ constraints', '<b>extracts many properties</b> a response satisfies into one instruction', [['RECAST', 'per-constraint checks']], ''],
    ['Soft · rubric', '2025-06 – 2026-06', 'beyond code checks', 'a reasoning LLM, checklists or <b class="bl">expert rubrics</b> judge', [['VerIF', 'code + reasoning LLM'], ['RLCF', 'per-prompt checklist'], ['ComplexConstraints', 'expert rubrics']], ''],
    ['Hierarchy', '2025-11', 'where a constraint sits', 'reasons about priority <b>when system and user instructions conflict</b>', [['VerIH', 'system · user conflict']], '']];
  slides.push({ part: 'p1', sub: 'Conclusion', title: 'Constraint IF data kept widening its verification;\nin 2026 it **pairs hard-constraint rewards with quality**', short: 'Conclusion',
    cues: [cue('Scope', 'General SFT is in deck 09, preference and rubrics in general in 14, and mixing and the Tulu 3 paper slides in 17')],
    body: K.map((k, i) => cardS({ x: 120 + i * 340, y: 352, w: 320, h: 440, d: .2 + i * .08, cls: k[5], head: k[0] },
      inner(24, 76, 272, 18, k[1], 'b7 m') + inner(24, 106, 272, 22, k[2], 'b8') + inner(24, 146, 272, 18, k[3], 'b5')
      + sep(266) + k[4].map((m, j) => inner(24, 280 + j * 42, 272, 18, '<b>' + m[0] + '</b> <span class="m">' + m[1] + '</span>', 'b5')).join(''))).join('')
      + cardS({ x: 120, y: 812, w: 1680, h: 128, d: .6, cls: 'gl', head: 'Standard as of Dec 2026' },
        inner(40, 72, 1600, 20, 'IFEval · IFBench-style hard-constraint verifier rewards plus quality rewards (RM or rubrics), since rewarding constraints alone degrades quality', 'b5')) });
}
/* 동기 ① 코드로 검사되는 제약 */
{
  const U = [['AutoIF', 'An LLM writes a verifier function and unit tests for each instruction'], ['Tulu 3', 'Uses verifier functions for the 25 IFEval constraint types as RL rewards'], ['IFBench', 'Attaches functions to 29 training constraint types that do not overlap the eval']];
  slides.push({ part: 'p1', sub: 'Why it is hard ① code-checkable constraints', short: 'Why: code checks',
    title: 'A constraint like “under 200 words, no commas”\nis **judged pass or fail by a few lines of code**',
    cues: [cue('Later slides', 'The AutoIF and IFBench slides cover data built on this property')],
    foot: foot('The instruction, function and responses are illustrative; the motivation and what-changed slides in this deck use the same instruction.'),
    body: cardS({ x: 120, y: 352, w: 1000, h: 588, d: .2, head: 'One instruction with two constraints' }, inner(30, 84, 940, 22, Q0.slice(0, -1) + '. <b class="g">Under 200 words, no commas</b>"', 'b8')
        + code(30, 150, 940, ['def check(resp):', '&nbsp;&nbsp;&nbsp;&nbsp;words = len(resp.split())', '&nbsp;&nbsp;&nbsp;&nbsp;return words &lt;= 200 and "," not in resp'], 20)
        + '<div class="abs" style="left:30px;width:455px;top:330px;height:120px;border-radius:12px;background:var(--soft)"></div>' + inner(52, 344, 410, 19, 'Response A: 180 words · 0 commas', 'b5') + inner(52, 386, 410, 20, 'check → pass', 'b8 g')
        + '<div class="abs" style="left:515px;width:455px;top:330px;height:120px;border-radius:12px;background:var(--soft)"></div>' + inner(537, 344, 410, 19, 'Response B: 230 words · 4 commas', 'b5') + inner(537, 386, 410, 20, 'check → fail', 'b8 am')
        + inner(30, 480, 940, 19, 'Without a human or judge, the same response always gets the same verdict', 'b5 m'))
      + cardS({ x: 1140, y: 352, w: 660, h: 588, d: .35, cls: 'gl', head: 'Data built on this property' }, U.map((u, i) => '<div class="abs" style="left:24px;right:24px;top:' + (80 + i * 150) + 'px;height:134px;border-radius:12px;background:var(--soft)"></div>'
        + inner(46, 94 + i * 150, 570, 21, u[0], 'b8 g') + inner(46, 132 + i * 150, 570, 19, u[1], 'b5')).join('')) });
}
/* 동기 ② soft 제약 */
{
  const J = [['A reasoning LLM judges', 'VerIF: code for hard, QwQ-32B for soft'], ['Per-prompt checklist', 'RLCF: items drawn from where candidate responses fail'], ['Expert rubrics', 'ComplexConstraints: atomic criteria after rewriting intent']];
  slides.push({ part: 'p1', sub: 'Why it is hard ② soft constraints', short: 'Why: soft constraints',
    title: 'A soft constraint like “in a friendly tone”\n**cannot be judged by code**',
    cues: [cue('Later slides', 'The three datasets in PART 4 handle this judgment')],
    foot: foot('The instruction, function and responses are illustrative.'),
    body: cardS({ x: 120, y: 352, w: 1000, h: 588, d: .2, head: 'One instruction with a soft constraint' }, inner(30, 84, 940, 22, Q0.slice(0, -1) + '. <b class="am">In a friendly tone</b>"', 'b8')
        + code(30, 150, 940, ['def check(resp):', '&nbsp;&nbsp;&nbsp;&nbsp;return "!" in resp   # friendly if it has "!"?'], 20)
        + '<div class="abs" style="left:30px;width:455px;top:300px;height:150px;border-radius:12px;background:var(--soft)"></div>' + inner(52, 314, 410, 19, 'Response A: "The schedule is as follows!"', 'b5') + inner(52, 384, 410, 20, 'stiff, yet passes', 'b8 am')
        + '<div class="abs" style="left:515px;width:455px;top:300px;height:150px;border-radius:12px;background:var(--soft)"></div>' + inner(537, 314, 410, 19, 'Response B: "Start your morning at Gwangjang Market, the food is great."', 'b5') + inner(537, 384, 410, 20, 'friendly, yet fails', 'b8 am')
        + inner(30, 480, 940, 19, 'Turned into rules, tone, style and intent are measured only on the surface', 'b5 m'))
      + cardS({ x: 1140, y: 352, w: 660, h: 588, d: .35, cls: 'gl', head: 'Who judges' }, J.map((u, i) => '<div class="abs" style="left:24px;right:24px;top:' + (80 + i * 150) + 'px;height:134px;border-radius:12px;background:var(--soft)"></div>'
        + inner(46, 94 + i * 150, 570, 21, u[0], 'b8 bl') + inner(46, 132 + i * 150, 570, 19, u[1], 'b5')).join('')) });
}
/* 동기 ③ reward hacking */
{
  const O = [['Tulu 3 (App. B.4)', 'With a lower KL coefficient, responses like "e, e, e, …" meet the constraints with no content'], ['IFBench (§5)', 'IF-RLVR models put constraints before the task, and response quality scores drop'], ['ComplexConstraints (§1)', 'An incoherent response passes the IFEval constraints if it avoids commas and "c"']];
  slides.push({ part: 'p1', sub: 'Why it is hard ③ reward hacking', short: 'Why: hacking',
    title: 'A response that meets constraints but ignores the ask\n**still passes the verifier**',
    cues: [cue('Later slides', 'The IFBench build slide and the open-problems slides measure this quality drop')],
    foot: foot('The instruction and response are illustrative. The right side lists what each paper reported (location in parentheses).'),
    body: cardS({ x: 120, y: 352, w: 1000, h: 588, d: .2, head: 'Verifier passes, request ignored' }, inner(30, 84, 940, 21, '"Introduce three Bong Joon-ho films. <b class="g">Use ‘film’ at least five times</b>, under 100 words"', 'b8')
        + code(30, 150, 940, ['def check(resp):', '&nbsp;&nbsp;&nbsp;&nbsp;return resp.count("film") &gt;= 5 and len(resp.split()) &lt;= 100'], 20)
        + '<div class="abs" style="left:30px;right:30px;top:300px;height:150px;border-radius:12px;background:var(--soft)"></div>'
        + inner(52, 316, 890, 20, 'Response: "Film film film film film."', 'b5') + inner(52, 362, 890, 20, 'check → pass · not a single film introduced', 'b8 am')
        + inner(30, 480, 940, 19, '<b class="g">So,</b> constraint-satisfaction rewards are paired with a response-quality signal', 'b5'))
      + cardS({ x: 1140, y: 352, w: 660, h: 588, d: .35, cls: 'gl', head: 'The same effect in the papers' }, O.map((u, i) => '<div class="abs" style="left:24px;right:24px;top:' + (80 + i * 160) + 'px;height:144px;border-radius:12px;background:var(--soft)"></div>'
        + inner(46, 94 + i * 160, 570, 20, u[0], 'b8') + inner(46, 130 + i * 160, 570, 18, u[1], 'b5')).join('')) });
}
/* 계보도: 행은 시기, 화살표 라벨은 앞 데이터의 남은 한계. 괄호는 그 한계를 지적한 논문, "출처:"는 문제가 앞 노드가 아닌 곳에서 왔음을, "재료:" 점선은 데이터를 가져다 썼음을 뜻한다 */
{
  const W = 220, H = 56, C = { c1: 290, c2: 610, c3: 930, c4: 1250, c5: 1530 };
  const RY = [36, 180, 324, 456], CY = 566;
  const RL = ['2024', '2025-02–06', '2025-07', '2025-11–26'];
  const ST = { s: [NEW, 'var(--gs)'], a: [SUB, 'var(--soft)'], k: [INK, 'var(--soft)'], r: [BLUE, 'var(--bs)'], h: ['var(--mute)', 'var(--soft)'], x: ['var(--soft2)', 'none'], c: ['var(--soft2)', 'none'] };
  const X = (c) => C[c] - W / 2;
  const nd = (c, r, name, sub, k) => { const x = X(c), y = RY[r]; return B(x, y, W, H, ST[k][0], ST[k][1], 10, k === 'x') + T(x + W / 2, y + 24, name, { z: name.length > 14 ? 18 : 20, b: 800, c: k === 'x' ? 'mute' : 'ink' }) + T(x + W / 2, y + 47, sub, { z: 16, b: 500, c: 'mute' }); };
  let s = RL.map((r, i) => T(0, RY[i] + 34, r, { a: 'start', z: 17, b: 700, c: 'mute' })).join('') + T(0, CY + 28, '2026 cand.', { a: 'start', z: 17, b: 700, c: 'mute' });
  s += [['c1', 0, 'AutoIF', 'instruction + verifier', 's'], ['c2', 0, 'Conifer', 'not selected · external', 'x'], ['c3', 0, 'CRAB', 'constraint back-trans.', 'a'], ['c5', 0, 'Tulu 3', 'RLVR-IFEval (deck 17)', 's'],
    ['c2', 1, 'UltraIF', 'decomposes real asks', 'a'], ['c3', 1, 'VerIF', 'code + reasoning LLM', 'r'], ['c4', 1, 'RECAST', '10+ constraints', 'k'],
    ['c4', 2, 'RLCF', 'per-prompt checklist', 'r'], ['c5', 2, 'IFBench', '29 training types', 's'],
    ['c2', 3, 'VerIH', 'system · user conflict', 'h'], ['c3', 3, 'ComplexConstraints', 'expert rubrics', 'r']].map((a) => nd.apply(null, a)).join('');
  s += [['CALIF', 'hacking correction'], ['Precision over Diversity', 'hard precision'], ['LsrIF', 'logical structure'], ['MulDimIF', 'controlled combos'], ['StateIF', 'instruction state'], ['ImpRIF', 'implicit reasoning']]
    .map((c, i) => B(120 + i * 260, CY, 245, 48, ST.c[0], ST.c[1], 10, 1) + T(242 + i * 260, CY + 21, c[0], { z: c[0].length > 14 ? 16 : 18, b: 800, c: 'mute' }) + T(242 + i * 260, CY + 41, c[1], { z: 15, b: 500, c: 'mute' })).join('');
  const E = (x1, y1, x2, y2, c, d) => AR(x1, y1, x2, y2, c, 2.5, d);
  const PL = (pts, c, d) => pts.slice(0, -2).map((p, i) => L(p[0], p[1], pts[i + 1][0], pts[i + 1][1], 'stroke:' + c + ';stroke-width:2.5' + (d ? ';stroke-dasharray:7 5' : ''))).join('')
    + E(pts[pts.length - 2][0], pts[pts.length - 2][1], pts[pts.length - 1][0], pts[pts.length - 1][1], c, d);
  /* 라벨: 줄마다 배경 판을 깔아 지나가는 화살표 위에서도 읽히게 한다 */
  const wd = (t) => t.replace(/<[^>]+>/g, '').split('').reduce((a, ch) => a + (ch.charCodeAt(0) > 0x2000 ? 14.6 : 7.6), 0);
  const lab = (x, y, lines, a, c) => lines.map((t, i) => { const w = wd(t), x0 = a === 'end' ? x - w : a === 'start' ? x : x - w / 2;
    return '<rect x="' + (x0 - 4).toFixed(1) + '" y="' + (y + i * 18 - 13) + '" width="' + (w + 8).toFixed(1) + '" height="17" rx="3" style="fill:var(--bg);opacity:.85"/>' + T(x, y + i * 18, t, { a, z: 15, b: 600, c: c || 'ink' }); }).join('');
  const e = E(X('c2'), RY[0] + 28, X('c1') + W + 2, RY[0] + 28, 'var(--mute)', 1) + E(X('c2') + W, RY[0] + 28, X('c3') - 2, RY[0] + 28, 'var(--mute)', 1)
    + lab(C.c1, 20, ['source: external · human labels don’t scale, distillation unreliable'], 'middle', 'mute')
    + lab(C.c3 + 60, 20, ['source: external · GPT-4: FollowBench HSR 62.4 at 5 constraints'], 'middle', 'mute')
    + lab(X('c5') - 14, 58, ['source: external · open recipes lag on IFEval', '(Tülu 2 8B SFT 42.3)'], 'end', 'mute')
    /* 1 AutoIF → UltraIF */
    + E(X('c1') + W - 30, RY[0] + H, X('c2') + 40, RY[1] - 2, SUB) + lab(X('c1') + W + 40, 128, ['rigid, uniform', '(per UltraIF)'], 'start')
    /* 2 AutoIF → RECAST */
    + E(X('c1') + W, RY[0] + 42, X('c4') + 20, RY[1] - 2, INK) + lab(X('c3') + 20, 158, ['code-verifiable constraints only (per RECAST)'], 'middle')
    /* 3 AutoIF → RLCF (10과 합류) */
    + PL([[C.c1, RY[0] + H], [C.c1, RY[2] + 28], [X('c4') - 2, RY[2] + 28]], BLUE) + lab(C.c1 + 14, RY[2] + 18, ['verifiable asks only · no subjective needs (per RLCF)'], 'start', 'blue')
    /* 4 Tulu 3 → IFBench */
    + E(C.c5 + 40, RY[0] + H, C.c5 + 40, RY[2] - 2, NEW) + lab(C.c5 + 30, 262, ['overfits IFEval ·', 'IFEval-OOD 24.3'], 'end')
    /* 5 Tulu 3 → VerIF */
    + E(X('c5'), RY[0] + 44, X('c3') + W + 2, RY[1] + 14, BLUE) + lab(1250, 100, ['hard constraints only · limited gains (per VerIF)'], 'middle', 'blue')
    /* 6 CRAB ⇢ VerIF */
    + E(C.c3, RY[0] + H, C.c3, RY[1] - 2, 'var(--mute)', 1) + lab(C.c3 - 12, 122, ['input: back-translated asks'], 'end', 'mute')
    /* 7 UltraIF → VerIF */
    + E(X('c2') + W, RY[1] + 28, X('c3') - 2, RY[1] + 28, BLUE) + lab(X('c2') + 30, RY[1] + H + 24, ['CRAB · UltraIF: focus on SFT synthesis ·', 'too little RL data (per VerIF)'], 'start', 'blue')
    /* 8 CRAB → RECAST */
    + E(X('c3') + W, RY[0] + 48, C.c4 - 40, RY[1] - 2, INK) + lab(X('c4') + 40, 146, ['7.1 constraints per ask (RECAST baseline)'], 'start')
    /* 9 Tulu 3 ⇢ RECAST */
    + E(X('c5') + 20, RY[0] + H, C.c4 + 70, RY[1] - 2, 'var(--mute)', 1) + lab(C.c4, 256, ['input: Persona IF as seeds'], 'middle', 'mute')
    /* 10 IFBench → RLCF */
    + E(X('c5'), RY[2] + 28, X('c4') + W + 2, RY[2] + 28, BLUE)
    + lab(X('c4') + W + 6, RY[2] - 12, ['verifiable constraints only'], 'start', 'blue')
    /* 11 VerIF → VerIH */
    + E(X('c3') + 20, RY[1] + H, C.c2 + 40, RY[3] - 2, 'var(--mute)') + lab(C.c2 - 20, 412, ['no instruction conflicts', '(per VerIH)'], 'end')
    /* 12 Tulu 3 ⇢ VerIH */
    + PL([[X('c5') + W, RY[0] + 28], [X('c5') + W + 26, RY[0] + 28], [X('c5') + W + 26, RY[3] + H + 22], [C.c2, RY[3] + H + 22], [C.c2, RY[3] + H + 2]], 'var(--mute)', 1)
    + lab(C.c4 + 40, RY[3] + H + 14, ['input: 7,192 RLVR-IFEval items'], 'middle', 'mute')
    /* 13 IFBench → ComplexConstraints */
    + E(X('c5') + 20, RY[2] + H, X('c3') + W + 2, RY[3] + 30, BLUE) + lab(1430, 432, ['program checks: surface constraints only'], 'middle', 'blue')
    /* 14 RLCF → ComplexConstraints */
    + E(X('c4') + 30, RY[2] + H, X('c3') + W - 20, RY[3] - 2, BLUE) + lab(1196, 404, ['LLM rubrics miss intent'], 'middle', 'blue')
    /* 15 VerIF → ComplexConstraints */
    + E(C.c3, RY[1] + H, C.c3, RY[3] - 2, BLUE) + lab(C.c3 + 12, 296, ['LLM judge bias · hacking risk'], 'start', 'blue');
  const LG = [['s', 'verifier code'], ['a', 'back-translation'], ['k', 'constraint density'], ['r', 'soft · rubric'], ['h', 'hierarchy'], ['c', '2026 candidates']];
  const lg = LG.map((g, i) => { const x = (i % 2) * 210, y = Math.floor(i / 2) * 34; return B(x, y, 28, 22, ST[g[0]][0], ST[g[0]][1], 6, g[0] === 'c') + T(x + 38, y + 18, g[1], { a: 'start', z: 16, b: 600 }); }).join('');
  slides.push({ part: 'p1', sub: 'Lineage map', title: 'Two origins aimed at Conifer gave\nfive branches, **up to rubrics · hierarchy**', short: 'Lineage map',
    cues: [cue('How to read', 'Labels are the remaining limits of the earlier data; parentheses name the paper that pointed out the limit')],
    foot: foot('"source:" = the problem came from outside the earlier node; dashed "input:" = only the data was reused. Label sources: UltraIF §1, RECAST §1, RLCF §1, IFBench §1 · Tulu 3 §7.4.2, VerIF §1 · §3.2 · §4.2, VerIH §1 · §3, ComplexConstraints §2 · §3.3 · §6, AutoIF §1 · §2, CRAB §1 · Table 1, Tulu 3 §2 · Table 9. VerIF and RLCF do not cite each other.'),
    body: svg(1376, 190, 424, 110, G(.1, lg)) + svg(120, 326, 1680, 620, G(.15, s) + G(.3, e)) });
}
/* 차별점 축 */
{
  const axCard = (x, w, i, def, ex, rival, d) => cardS({ x, y: 352, w, h: 588, d, head: AXN[i] },
    sv(30, 84, w - 60, 50, axStrip(0, 0, [i])) + inner(30, 146, w - 60, 21, def, 'b7')
    + '<div class="abs" style="left:30px;right:30px;top:226px;height:206px;border-radius:12px;background:var(--soft)"></div>' + inner(52, 242, w - 104, 19, ex, 'b5')
    + inner(30, 454, w - 60, 19, rival, 'b5 m'));
  slides.push({ part: 'p1', sub: 'Focus axes ① verification side', short: 'Axes: verification',
    title: 'The three verification-side axes are verifiability,\ngeneralizing across constraints and **density**',
    cues: [cue('Reading the axis band', 'In the six-cell band at the top right of each data slide, only the axes that dataset focused on are green')],
    foot: foot('Instructions in the example boxes are illustrative.'),
    body: axCard(120, 540, 0, 'What judges whether a constraint is met', '"under 200 words" → code function<br>"in a friendly tone" → LLM judge<br>"kept the user’s intent?" → expert rubric', 'Where they compete: widening coverage while keeping precision', .2)
      + axCard(690, 540, 1, 'Does it follow constraints it never trained on', 'train: 25 IFEval types<br>eval: 58 IFBench types disjoint from training', 'Where they compete: separating and diversifying train vs eval constraints', .32)
      + axCard(1260, 540, 2, 'How many constraints per instruction, in what relation', 'one: "under 200 words"<br>→ 10+: "three paragraphs · under 200 words · title · timed list · polite · …"', 'Where they compete: count, and dependencies or conflicts between constraints', .44) });
  slides.push({ part: 'p1', sub: 'Focus axes ② data side', short: 'Axes: data',
    title: 'The three data-side axes are naturalness,\nreward-hacking resistance and **dialogue structure**',
    cues: [],
    foot: foot('Instructions and responses in the example boxes are illustrative.'),
    body: axCard(120, 540, 3, 'Do constraints come from real instructions · responses', 'template: append "write without commas"<br>real ask: "as if talking to a local friend"', 'Where they compete: closer to the real distribution with less noise and cost', .2)
      + axCard(690, 540, 4, 'Does it block responses that meet constraints but ruin the answer', '"use ‘film’ at least five times" → "Film film film film film." also passes', 'Where they compete: how to tie a quality signal to verifier rewards', .32)
      + axCard(1260, 540, 5, 'Where does the constraint sit', 'one user turn<br>→ system vs user instruction conflict<br>→ instructions that change across turns', 'Where they compete: closer to real deployment', .44) });
}

mapSlide(PMAPCFG, 'p1', 0, 'Constraint IF datasets changed different cells,\nfrom **instruction sources to rewards**', 'Pipeline map');
/* ---------- PART 2 검증 코드 ---------- */
mapSlide(PMAPCFG, 'p2', 2, 'The code-check branch attached **check functions**\nand moved training constraints beyond eval', 'Code-check map');
/* 논문마다 첫 장(변화 장)의 위쪽 띠에 ① 막힌 점과 ② 핵심 통찰, 마지막 장에 ④ 근거(조건 포함)와 ⑤ 남은 한계를 둔다 */
chg({ part: 'p2', sub: 'AutoIF: what changed', short: 'AutoIF changed', ax: [0],
  title: 'AutoIF replaced strong-LLM distillation\nwith **verifier code per ask**',
  why: '<b class="m">source: external (distilled data such as Conifer)</b> Human labels are hard to scale to complex, diverse asks, and distillation can’t guarantee compliance since teachers err. Distilling and judging with a proprietary LLM, like Conifer, ties data to its limits and terms. SFT on ShareGPT drops Qwen2-7B IFEval from 37.7 to 30.9',
  key: 'Many asks like "under 20 characters" can be judged by code, so if an LLM writes a verifier function and unit tests with each instruction and execution results filter instructions and responses, reliable IF data scales without humans',
  head: 'How to guarantee compliance without humans?',
  left: ['Before: strong-LLM distillation (Conifer-style)', ln(22, 60, 640, 20, '<b>Instruction</b>: ' + Q0.slice(0, -1) + '. Under 200 words, no commas"', 'b5')
    + ln(22, 150, 640, 20, '<b>Response</b>: trained on as GPT-4 wrote it', 'b5') + ln(22, 236, 640, 21, 'nobody checks compliance', 'b8 am')],
  op: 'instruction + verifier + unit tests', op2: 'filter by execution',
  right: ['One AutoIF item', code(22, 56, 660, ['def evaluate(resp):', '&nbsp;&nbsp;&nbsp;&nbsp;return len(resp.split()) &lt;= 200 and "," not in resp'], 18)
    + ln(22, 156, 660, 19, 'a supervisor LLM writes ask, function and tests', 'b5 m') + ln(22, 236, 660, 20, 'only passing responses go to SFT · DPO', 'b8 g')],
  foot: foot(pp('autoif') + ' §1 · §2 · §3 · Table 1. The instruction and function are illustrative. IFEval numbers are Pr(S).') });
{
  const tb = mtab([['Metric (Qwen2-7B)', 'Full AutoIF', 'All quality steps removed'], ['IFEval Pr(L)', '46.6', '−2.2'], ['IFEval Ins(L)', '57.9', '−3.8'], ['FollowBench SSR', '56.6', '−2.6']], [0, 380, 640], 920, (i, j) => j === 1);
  slides.push({ part: 'p2', sub: 'AutoIF: build', short: 'AutoIF build', ax: [0],
    title: 'Code filters unreliable distilled data;\nwithout quality steps **IFEval drops 2.2**',
    cues: [],
    foot: foot(pp('autoif') + ' §3.2 · §4.2 Table 1 · §4.3 Table 3 · §4.4 Table 5 · Limitations. Pr(L) · Ins(L) = IFEval prompt · instruction loose. Quality steps = cross-validation · back-translation · query quality checks.'),
    body: flowCard([['Hand-written seed asks', 'one atomic constraint each'], ['Generate ask · verifier · tests', 'supervisor Qwen2-72B', 1], ['Cross-check · back-translate', 'functions vs each other · NLI vs ask', 1], ['Execute responses → SFT · DPO', 'passed: SFT 10K · DPO 4K']])
      + proof(800, '④ Controlled comparison: same Qwen2-7B · 72B · SFT + DPO', sv(40, 70, 920, 210, tb)
        + inner(40, 286, 920, 18, 'With a GPT-4 supervisor, SFT alone goes Pr(L) 44.5 → 52.9, but SFT data also changes from 10K to 25K', 'b5 m')
        + inner(40, 328, 920, 18, 'Headline: LLaMA3-70B self-alignment (Online DPO) reaches IFEval Ins(L) 90.4', 'b5 m'))
      + tail5('Seeds are hand-written asks with one atomic constraint, and the limitations section names automating compound instructions as key future work. Quality is bound to the supervisor’s coding ability: pass rates through the quality steps are 26–34% and MBPP and IFEval rankings match, so gains are small without a strong supervisor. Later, UltraIF called hand-made constraints rigid and uniform, and RECAST called code-verifiable constraints alone too narrow',
        'filter code-checkable constraints with a verifier per instruction, and pick a strong supervisor that codes well') });
}
chg({ part: 'p2', sub: 'IFBench: what changed', short: 'IFBench changed', ax: [1, 2],
  title: 'IFBench widened training past IFEval\n**to 29 types disjoint from eval**',
  why: 'IFEval has only 25 constraint templates and is saturated: even 2B models score in the 80s. The authors see most models overfitting these few constraints and failing to generalize to unseen ones. The same group’s Tulu 3 scored 24.3 on IFEval-OOD, which changes only the constraint set',
  key: 'Attaching several of 29 eval-disjoint training constraints plus IFEval constraints per prompt, with wide variable ranges, and giving verifier rewards with GRPO lets constraint count and diversity lift generalization to unseen constraints',
  head: 'How to make models follow constraints beyond IFEval?',
  left: ['Origin: Tulu 3 RLVR-IFEval', ln(22, 60, 640, 20, '<b>Prompt</b>: a Tülu 2 SFT prompt', 'b5') + ln(22, 112, 640, 20, '<b>Constraint</b>: one of 25 IFEval types ("in three paragraphs")', 'b5')
    + ln(22, 236, 640, 21, 'trained and evaluated on the same constraints', 'b8 am')],
  op: 'add 29 training-only constraint types', op2: 'several per prompt',
  right: ['IF-RLVR training prompt', ln(22, 56, 660, 19, '<b>Prompt</b>: a Tülu-3-SFT prompt', 'b5') + ln(22, 104, 660, 19, '<b>Constraints</b>: "three paragraphs" + "end the third with a question" + …', 'b5')
    + ln(22, 236, 660, 20, 'disjoint from the 58 eval constraint types', 'b8 g')],
  foot: foot(pp('ifb') + ' Abstract · §1 · §3 · ' + pp('tulu') + ' §7.4.2 Table 33. Constraint wording is illustrative.') });
{
  const R = [[1, 48.9, 71.2], [3, 59.5, 77.8], [6, 54.1, 85.8]];
  const grp = (x0, j, name, c) => T(x0 + 210, 24, name, { z: 20, b: 800, c: c === NEW ? 'g' : 'ink' }) + vbars(R.map((r, i) => [r[0] + (r[0] > 1 ? ' constraints' : ' constraint'), r[j], i === 1 && j === 1 ? NEW : 'var(--soft2)', r[j].toFixed(1), i === 1 && j === 1 ? 'g' : '']), 40, 5, x0, 150, 110, 300);
  slides.push({ part: 'p2', sub: 'IFBench: experiment', short: 'IFBench experiment', ax: [1, 2],
    title: 'More constraints per prompt lift IFEval;\nunseen ones **peak at three**',
    cues: [],
    foot: foot(pp('ifb') + ' §4.1 Table 1 · §4.3 Fig. 5. Qwen2.5 policy, only constraints per prompt changed. Bars start at 40.'),
    body: cardS({ x: 120, y: 352, w: 1680, h: 588, d: .2, cls: 'gl', head: '④ Controlled comparison: same policy and setup, only constraints per prompt change' }, sv(60, 90, 1560, 360, grp(0, 1, 'IFBench (unseen constraints)', NEW) + grp(820, 2, 'IFEval (same as training)'))
        + inner(60, 470, 1560, 19, 'Variable ranges disjoint from the eval score consistently lower than wide ranges (numbers only in a figure)', 'b5 m')
        + inner(60, 516, 1560, 19, '<b class="g">So,</b> pick the number of training constraints on an unseen-constraint eval (IFBench), not on IFEval, which matches training', 'b5')) });
}
{
  const tb = mtab([['Same 31,751 prompts', 'IFEval', 'IFBench'], ['DPO', '79.67', '29.3'], ['GRPO', '89.65', '30.6']], [0, 420, 640], 920, (i, j) => i === 2 && j > 0);
  slides.push({ part: 'p2', sub: 'IFBench: build', short: 'IFBench build', ax: [1, 2],
    title: 'Training constraints were split off IFEval;\non one prompt set **GRPO beats DPO**',
    cues: [],
    foot: foot(pp('ifb') + ' §3 · §4.5 Table 3 · §4.6 Table 5 · §5 · Limitations · App. E. Released size from the ' + ref('IF_multi_constraints_upto5 dataset card', 'https://huggingface.co/datasets/allenai/IF_multi_constraints_upto5') + '. 1.3 = 30.6 − 29.3. In Table 3 IF-RLVR starts from Tülu-3-8B-DPO.'),
    body: flowCard([['Sample Tülu-3-SFT prompts', ''], ['25 IFEval + 29 IFTrain types', '1 to n constraints per prompt', 1], ['Reward via a verifier per constraint', '', 1], ['GRPO', 'released: 95,373 with up to 5']])
      + proof(800, '④ Controlled comparison: same prompts and verifiers', sv(40, 70, 920, 160, tb)
        + inner(40, 236, 920, 18, 'Both start from Tülu-3-8B-DPO. Most of the GRPO gain is on IFEval; IFBench gains 1.3 points', 'b5 m')
        + inner(40, 290, 920, 18, 'Headline: Tülu-3-8B IFEval 82.4 → 92.2 · IFBench 28.9 → 44.6 (Table 3; §1 says 45.9)', 'b5 m'))
      + tail5('The stated limits: only verifiable constraints, which may be unnatural. IF-RLVR models put constraints before the task: response quality on prompts with constraints removed (GPT-4.1 graded) averages 7 for the base vs 6.4, and AlpacaEval 2 drops 33.5 → 21.3. Mixing in a general reward-model signal recovers AlpacaEval 31.6 but shrinks IF gains to IFEval 86.1 · IFBench 30. Later, RLCF and ComplexConstraints called verifiable constraints alone too narrow',
        'pair IF-RLVR verifier rewards with a response-quality signal, and set the ratio by measuring IF gains and quality loss together') });
}
myth({ part: 'p2', sub: 'IFBench: belief and counterexample', short: 'IFBench belief', w: 900, gap: 120,
  title: 'Belief: IFEval in the 80s means precise following →\nPaper: **Tülu 3 8B gets 28.9** on 58 unseen types',
  head: '④ Same model, evals differing only in constraint set',
  fig: vbars([['IFEval (25 types)', 82.4, 'var(--soft2)', '82.4'], ['IFEval-OOD (Tulu 3)', 24.3, SUB, '24.3', 'amber'], ['IFBench (58 types)', 28.9, NEW, '28.9', 'g']], 0, 3.4, 40, 280, 170, 300),
  so: 'measure IF ability on constraints disjoint from the training constraints',
  notes: ['One Tülu 3 8B measured on IFEval and IFBench (IFBench Table 3). GPT-4.1 and Claude 3.7 Sonnet also score under 50% on IFBench',
    'The same group first reported IFEval-OOD 24.3, changing only the constraint set, in Tulu 3 (§7.4.2 Table 33)',
    'Caveat: not a controlled experiment; IFBench deliberately picks hard constraints (§2), so novelty and difficulty change together',
    'Training-side evidence (more IFEval constraints raise IFEval while IFBench moves less) is only in a figure (§4.2 Fig. 4)'],
  foot: foot(pp('ifb') + ' §1 · §2 · §4.5 Table 3 · ' + pp('tulu') + ' §7.4.2 Table 33.') });

/* ---------- PART 3 역추출 · 밀도 ---------- */
mapSlide(PMAPCFG, 'p3', 3, 'The back-translation · density branch drew\n**constraints from replies and real instructions**', 'Back-transl. map');
chg({ part: 'p3', sub: 'CRAB: what changed', short: 'CRAB changed', ax: [3],
  title: 'CRAB replaced GPT-4 doing complex asks\nwith **constraint back-translation**',
  why: '<b class="m">source: external (the Conifer pipeline)</b> The standard pipeline adds several constraints and has GPT-4 write the response. But even the strongest LLMs follow complex asks poorly, so quality drops and heavy filtering is needed. GPT-4’s FollowBench HSR falls from 84.7 at 1 constraint to 62.4 at 5',
  key: 'Existing high-quality responses already satisfy format, length and style constraints the instruction never stated, so finding them and appending them to the instruction (constraint back-translation) yields complex pairs with less noise and cost',
  head: 'How to build data without a strong LLM following complex asks?',
  left: ['Origin: high-quality instruction · response pairs', ln(22, 60, 640, 20, '<b>Instruction</b>: ' + Q0, 'b5') + ln(22, 112, 640, 20, '<b>Response</b>: three paragraphs · ~150 words · timed list', 'b5')
    + ln(22, 236, 640, 21, 'the instruction has no constraints', 'b8 am')],
  op: 'back-translate constraints the response meets', op2: 'Llama3-70B-Instruct',
  right: ['CRAB instruction', ln(22, 56, 660, 19, '"Plan a day in Seoul. <b>In three paragraphs, under 200 words, with a timed list</b>"', 'b5')
    + ln(22, 150, 660, 19, '6–8 extracted constraints appended at random', 'b5 m') + ln(22, 236, 660, 20, 'response unchanged, so it already complies', 'b8 g')],
  foot: foot(pp('crab') + ' Abstract · §1 · §2.1 · §3.2 Table 1. The instruction and response are illustrative.') });
{
  const tb = mtab([['Mistral-7B-v0.3', 'Conifer', 'Crab'], ['SFT · IFEval', '53.3', '54.5'], ['SFT · FollowBench HSR', '45.0', '43.3'], ['+ DPO · IFEval', '55.8', '59.3'], ['+ DPO · FollowBench HSR', '48.7', '49.4']], [0, 470, 680], 920, (i, j) => j === 2 && i !== 2, 46);
  slides.push({ part: 'p3', sub: 'CRAB: build', short: 'CRAB build', ax: [3],
    title: 'LLMs fail complex asks; back-translating gives\n**IFEval +1.2, FollowBench −1.7**',
    cues: [],
    foot: foot(pp('crab') + ' §2 · §3.2 Table 1 · §3.4 Table 3 · §3.5 · App. Table 6 · Limitations. +1.2 = 54.5 − 53.3, −1.7 = 43.3 − 45.0. Table 6 gives Crab + DPO FollowBench as 58.3, unlike Table 1 (49.4); this slide uses Table 1.'),
    body: flowCard([['4,500 seed instruction · response pairs', 'high-quality pairs'], ['Back-translate with Llama3-70B', 'extract constraints the response meets', 1], ['Combine 6–8 constraints at random', '13,500 items · 7.1 on average', 1], ['SFT + reverse training → DPO', 'DPO on UltraFeedback']])
      + proof(800, '④ Controlled comparison: vs the authors’ Conifer rerun', sv(40, 64, 920, 240, tb)
        + inner(40, 312, 920, 18, 'Same base. Crab mixes in ShareGPT and adds reverse training, so data is not the only difference. InstBackT, which also back-translates the instruction from the same seeds, averages 46.2 vs 48.9', 'b5 m'))
      + tail5('Back-translation relies on diverse responses (a limit the authors state): if seed responses are stylistically flat, so are style constraints, and Crab trails Conifer badly in FollowBench’s style category. Training stops at SFT plus existing UltraFeedback DPO, larger base models were not tried for lack of compute, and constraints stay at 6–8 per instruction (7.1 on average). Later, VerIF noted that Conifer, Crab and UltraIF focus on SFT synthesis, leaving too little RL data',
        'build complex-constraint SFT data cheaply by back-translating from responses, and supplement style constraints with stylistically diverse seed responses') });
}
chg({ part: 'p3', sub: 'UltraIF: what changed', short: 'UltraIF changed', ax: [3, 2],
  title: 'UltraIF replaced hand-written templates\nwith **a composer from real asks**',
  why: 'Llama 3 reportedly used tens of millions of IF items, unreleased. LLM evolution (Evol-Instruct, Conifer) stresses complexity at the cost of diversity and accuracy, and AutoIF’s hand-made, code-verified constraints are rigid and uniform, missing asks like "in Shakespeare’s tone". Same-budget baselines all score IFEval Pr(S) ≤ 47.13',
  key: 'Decompose real user asks into (simple query, constraints, an eval question per constraint) and train a composer on the reverse: it attaches real-distribution constraints to any query, and the eval questions it emits become the criteria for filtering responses and building preference pairs',
  head: 'How to put the constraints real users set into the data?',
  left: ['Origin: AutoIF-style hand-made constraint', ln(22, 60, 640, 20, '<b>Instruction</b>: ' + Q0.slice(0, -1) + '. Under 200 words"', 'b5') + ln(22, 112, 640, 20, 'constraints come only from hand-written templates', 'b5 m')
    + ln(22, 236, 640, 21, 'cannot hold constraints code can’t check', 'b8 am')],
  op: 'decompose real asks → UltraComposer (with eval questions)', bh: 176, metric: 'IFEval Pr(S), same 8B, SFT', B: [47.13, '47.13 (AutoIF)'], A: [53.97, '53.97 (UltraIF)'], keep: 'same LLaMA-3.1-8B base · 70B responses · eval, 10k SFT', labs: ['Before', 'After', 'Changed', 'Held fixed'], labs5: ['① Where it was stuck', '② Key insight'],
  right: ['UltraIF instruction and eval question', ln(22, 56, 660, 19, '<b>Instruction</b>: ' + Q0.slice(0, -1) + '. <b>As if talking to a local friend</b>"', 'b5')
    + ln(22, 120, 660, 19, '<b>Eval question</b>: "Is the tone like talking to a friend?"', 'b5') + ln(22, 236, 660, 20, 'filters responses with learned constraints · questions', 'b8 g')],
  foot: foot(pp('ultra') + ' §1 · §2 · §3 Table 1. Baselines: AutoIF 47.13 · Conifer 46.40 · Evol-Instruct 41.96 (LLaMA-3.1-8B-Instruct 69.13). The instruction and question are illustrative. Bars: §3 Table 1. Bars start at 0.') });
{
  const tb = mtab([['LLaMA-3.1-8B base · SFT 10k', 'AutoIF', 'UltraIF'], ['IFEval Pr(S)', '47.13', '53.97'], ['Multi-IF turn 1', '47.63', '52.55'], ['InfoBench', '80.62', '81.91'], ['FollowBench SSR', '60.41', '59.50']], [0, 470, 680], 920, (i, j) => (j === 2 && i < 4) || (j === 1 && i === 4), 46);
  slides.push({ part: 'p3', sub: 'UltraIF: build', short: 'UltraIF build', ax: [3, 2],
    title: 'Rigid hand-made constraints → real-ask ones:\n**IFEval 47.13 → 53.97 on 10k**',
    cues: [],
    foot: foot(pp('ultra') + ' §2 · §3 Table 1 · Table 2 · §4.1 · §4.2 · §4.5 Fig. 5 · Limitations.'),
    body: flowCard([['Decompose real user asks', 'simple query · constraints · eval questions'], ['Train UltraComposer', 'simple query → original ask + questions', 1], ['Compose asks · generate responses', 'LLaMA-3.1-70B-Instruct'], ['Filter by eval questions → SFT · DPO', 'main run: SFT 10k · DPO 8k', 1]])
      + proof(800, '④ Controlled comparison: same base · 70B · eval · 10k', sv(40, 64, 920, 240, tb)
        + inner(40, 312, 920, 18, 'Only FollowBench favors AutoIF. Removing the eval-question filter costs 3.35–5.36% (numbers only in a figure). Headline: SFT 181k + DPO 20k gives IFEval Pr(S) 71.35, above 8B-Instruct’s 69.13', 'b5 m'))
      + tail5('All supervision is done by LLMs, limiting control; five people checking 75 items found eval-question verdicts about 80% accurate. Pass rates fall as asks get more complex, and in iterative DPO both chosen and rejected rewards dropped below 0 by round 3, forcing a switch to NCA. Math is slightly below AutoIF. Later, VerIF grouped UltraIF with academic data focused on SFT synthesis and said RL data is lacking',
        'use decomposition and composition when you need real-distribution constraints, and filter with the ~80% accuracy of eval-question verdicts in mind') });
}
chg({ part: 'p3', sub: 'RECAST: what changed', short: 'RECAST changed', ax: [2],
  title: 'RECAST raised 3–5 constraints per ask\nto **10+ drawn from responses**',
  why: 'With many explicit constraints (especially over 10), even GPT-4o drops sharply, yet existing data never exceeds 10 per item and usually has 3–5. AutoIF uses only code-verified constraints in a narrow domain, and LLM-rewrite synthesis is uniform. Even CRAB, extracting from responses, averages 7.1 (RECAST’s baseline)',
  key: 'Extract many properties a response already satisfies with 9 rule-based extractors and an LLM, and weave them naturally into the instruction: you get 10+ constraints with a verifier for each, reused as per-constraint RL rewards',
  head: 'How to put 10+ verified constraints into one instruction?',
  left: ['Origin: Tülu 3 Persona IF (seed)', ln(22, 60, 640, 20, '<b>Instruction</b>: ' + Q0.slice(0, -1) + '. In three paragraphs"', 'b5') + ln(22, 112, 640, 20, '1–3 constraints', 'b5 m')
    + ln(22, 236, 640, 21, 'too few to learn many-constraint combinations', 'b8 am')],
  op: '9 rule extractors + LLM extraction, woven into the ask', bh: 176, metric: 'FollowBench HSR, same 7B, SFT', B: [56.94, '56.94 (seed)'], A: [59.60, '59.60 (RECAST)'], keep: 'same Qwen2.5-7B · SFT setup, seed is Tülu 3 Persona IF', labs: ['Before', 'After', 'Changed', 'Held fixed'], labs5: ['① Where it was stuck', '② Key insight'],
  right: ['RECAST instruction (10+ constraints)', ln(22, 56, 660, 19, '"… three paragraphs · under 200 words · a title · timed list · polite · end with a question · …"', 'b5')
    + ln(22, 150, 660, 19, 'a verifier per constraint: rule or LLM', 'b5 m') + ln(22, 236, 660, 20, 'same verifiers reused as per-constraint RL rewards', 'b8 g')],
  foot: foot(pp('recast') + ' Abstract · §1 · §2 · §2.2 · §3.2. The instruction is illustrative. Bars: FollowBench HSR (Qwen2.5-7B) from the build-slide table. Bars start at 0.') });
{
  const tb = mtab([['Same SFT setup', 'seed (Persona IF)', 'RECAST-30K'], ['RECAST-Test · Qwen2.5-7B', '26.83', '31.25'], ['RECAST-Test · Llama3.1-8B', '26.96', '30.54'], ['FollowBench HSR · Qwen', '56.94', '59.60'], ['IFEval Pr(L) · Qwen', '73.94', '73.38']], [0, 470, 690], 920, (i, j) => j === 2 && i < 4, 46);
  slides.push({ part: 'p3', sub: 'RECAST: build', short: 'RECAST build', ax: [2],
    title: 'No data had 10+ constraints; on the same seed\n**RECAST-Test 26.83 → 31.25**',
    cues: [],
    foot: foot(pp('recast') + ' §2.1 · §4.1 · §4.2.1 Table 1 · §4.2.2 Table 3 · App. B.2.1 · B.4. That the seed is persona-synthesized data is from ' + pp('tulu') + ' §3.1.2.'),
    body: flowCard([['seed: Tülu 3 Persona IF', '~30K items'], ['9 rule extractors + LLM extraction', '8.6 of 13.4 on average are LLM-made', 1], ['Merge into the ask · attach verifiers', '', 1], ['RECAST-30K SFT → RLVC', 'a reward channel per constraint']])
      + proof(800, '④ Controlled comparison: seed vs RECAST-30K, same SFT', sv(40, 64, 920, 240, tb)
        + inner(40, 312, 920, 18, 'IFEval is flat on Qwen. RECAST-Test draws 500 items with 15+ constraints from RECAST-30K, a same-distribution eval; the paper does not say whether it is held out from training', 'b5 m'))
      + tail5('8.6 of the 13.4 constraints on average are LLM-made, so verification also relies on an LLM (GPT-4o for eval). At the hardest Level 4, the RLVC model (Qwen) meets all constraints at once only 7.0% of the time, and Gemini-2.5-Pro averages 39.75%. The abstract says constraints come from "real prompt-response pairs", but the seed is Persona IF, which Tulu 3 synthesized from personas. No later key paper picks up RECAST’s limits',
        'when raising constraint density, first check the share of LLM-judged constraints and whether the eval shares the training distribution', NOLIM) });
}

/* ---------- PART 4 soft 제약 · rubric ---------- */
mapSlide(PMAPCFG, 'p4', 4, 'The soft · rubric branch judged what code cannot\n**with LLMs, checklists and rubrics**', 'Rubric map');
chg({ part: 'p4', sub: 'VerIF: what changed', short: 'VerIF changed', ax: [0],
  title: 'VerIF replaced hard-only IF-RLVR rewards\nwith **code + reasoning-LLM checks**',
  why: 'Tulu 3, the only prior RLVR for IF, gives limited gains and covers only hard constraints. Conifer, Crab and UltraIF focus on SFT response synthesis. In a pilot on a reward benchmark, code-only checks reach 13.2% accuracy on soft constraints and LLM-only (QwQ-32B) checks 31.5% on hard ones',
  key: 'Judging hard constraints (length, format, keywords) with code and the remaining soft ones with a long-reasoning LLM (QwQ-32B), then averaging the verdicts as the reward, lets RL learn soft constraints too, without reference answers',
  head: 'How to put constraints code can’t check into RL rewards?',
  left: ['Origin: Crab back-translated asks', ln(22, 60, 640, 20, '<b>Instruction</b>: ' + Q0.slice(0, -1) + '. Under 200 words, friendly tone"', 'b5') + ln(22, 150, 640, 20, '<b>Prior reward</b>: one code function (200 words only)', 'b5')
    + ln(22, 236, 640, 21, '"friendly tone" is left out of the reward', 'b8 am')],
  op: 'hard by code · soft by QwQ-32B, average the two verdicts', bh: 176, metric: 'IFEval Pr(S), same SFT, GRPO', B: [74.7, '74.7 (code only)'], A: [84.5, '84.5 (VerIF)'], keep: 'same TULU 3 SFT · VerInstruct · GRPO, only the verifier swapped', labs: ['Before', 'After', 'Changed', 'Held fixed'], labs5: ['① Where it was stuck', '② Key insight'],
  right: ['Reward for one VerInstruct item', ln(22, 60, 660, 19, 'under 200 words → code: pass', 'b5') + ln(22, 112, 660, 19, 'friendly tone → QwQ-32B reasoning verdict: pass', 'b5')
    + ln(22, 236, 660, 20, 'reward = average of the two verdicts', 'b8 g')],
  foot: foot(pp('verif') + ' §1 · §2.2 Table 1 · §3 · §4.5. The "IFBench" in §2.2 is the reward benchmark of Peng et al. 2025, not IFBench (Pyatkin et al.). The instruction is illustrative. Bars: §4.2 Table 2. Bars start at 0.') });
{
  const bars = vbars([['code only', 74.7, 'var(--soft2)', '74.7'], ['LLM for soft', 76.2, 'var(--soft2)', '76.2'], ['all LLM', 81.7, 'var(--soft2)', '81.7'], ['VerIF', 84.5, BLUE, '84.5', 'blue']], 70, 10, 40, 220, 150, 190);
  slides.push({ part: 'p4', sub: 'VerIF: build', short: 'VerIF build', ax: [0],
    title: 'Hard-only rewards → judging soft too:\n**code only 74.7 vs 84.5**',
    cues: [],
    foot: foot(pp('verif') + ' §3.2 · §4.2 Table 2 · §4.4 · §4.5 Table 4 · §4.6 · Limitations. IFEval Pr(S); bars start at 70. Opposite-direction result: Precision over Diversity, 2026, arXiv:2601.04954 §2.2 Table 1.'),
    body: flowCard([['Generate asks via Crab back-translation', ''], ['Tag hard · soft constraints', '~77.7% are soft', 1], ['Code for hard, QwQ-32B for soft', 'average the two verdicts', 1], ['GRPO', '22,000 items · 6.2 constraints on average']])
      + proof(800, '④ Controlled comparison: only the verifier changes', sv(40, 60, 920, 270, bars)
        + inner(40, 300, 920, 18, 'Same TULU 3 SFT · VerInstruct · GRPO. Qwen2.5-72B as verifier: 76.9. Caveat: keeping only hard items of VerInstruct beats soft-only and matches the mix (Precision over Diversity, other setup)', 'b5 m'))
      + tail5('The data is English only, and LLM verifiers inherit LLM-as-a-judge problems such as bias and vulnerability to adversarial attacks. LLM-only rewards rise fastest in training, which the authors attribute to the LLM verifier being easy to satisfy or hack. QwQ-32B judging takes ~80% of each training step, so a 7B verifier was distilled separately, and there are only five constraint types. Later, VerIH noted such IF data has no instruction conflicts, and ComplexConstraints calibrated the judge per criterion',
        'before adding soft constraints to the reward, measure how many wrong responses the judge catches (recall), and judge hard constraints with code') });
}
chg({ part: 'p4', sub: 'RLCF: what changed', short: 'RLCF changed', ax: [0, 3],
  title: 'RLCF replaced fixed-criteria judges · RMs\nwith **per-prompt checklists**',
  why: 'RL for IF relies on fixed criteria like "helpfulness". Verifiable-only asks (AutoIF, IFBench) can’t teach subjective aspects like topic or style, and reward models’ arbitrary criteria invite hacking. Picking preference pairs with Skywork, a RewardBench leader, actually drops Qwen2.5-7B FollowBench HSR 71.4 → 69.5',
  key: 'Drawing a yes/no checklist specific to each instruction from where candidate responses of mixed quality fail, and scoring each item with an AI judge and verifier programs, gives a more consistent training signal than fixed-criteria judges or RMs',
  head: 'How to put each instruction’s own needs into the grading criteria?',
  left: ['Origin: real WildChat instructions', ln(22, 60, 640, 20, '<b>Instruction</b>: ' + Q0.slice(0, -1) + ', with vegan restaurants"', 'b5') + ln(22, 150, 640, 20, '<b>Prior verdict</b>: one helpfulness score · RM score', 'b5')
    + ln(22, 236, 640, 21, 'no separate check on "vegan restaurants"', 'b8 am')],
  op: 'checklists from candidate failures, scored per item', bh: 176, metric: 'FollowBench HSR, same 7B, DPO', B: [69.5, '69.5 (Skywork RM)'], A: [75.3, '75.3 (checklist)'], keep: 'same Qwen2.5-7B · prompts · pairs · 72B teacher · DPO', labs: ['Before', 'After', 'Changed', 'Held fixed'], labs5: ['① Where it was stuck', '② Key insight'],
  right: ['One WildChecklists item', ln(22, 56, 660, 19, '1. Is the day split by time slots?', 'b5') + ln(22, 104, 660, 19, '2. Are all recommended restaurants vegan?', 'b5')
    + ln(22, 152, 660, 19, 'item scores pick chosen · rejected for DPO', 'b5 m') + ln(22, 236, 660, 20, 'graded on criteria specific to the ask', 'b8 g')],
  foot: foot(pp('rlcf') + ' Abstract · §1 · §2 · §3 · §5.1 Table 3. The instruction and checklist are illustrative. Bars: §5.1 Table 3. Bars start at 0.') });
{
  const R = [['baseline (before)', 71.4, 'var(--soft2)'], ['Skywork RM', 69.5, SUB, 'amber'], ['ArmoRM', 70.4, 'var(--soft2)'], ['AI judge', 70.3, 'var(--soft2)'], ['UltraFeedback', 72.6, 'var(--soft2)'], ['RLCF checklist', 75.3, BLUE, 'blue']];
  const hb = R.map((r, i) => T(0, i * 40 + 22, r[0], { a: 'start', z: 17, b: 700, c: r[3] || 'ink' }) + '<rect x="200" y="' + (i * 40 + 4) + '" width="' + ((r[1] - 65) * 50).toFixed(1) + '" height="26" rx="5" style="fill:' + r[2] + '"/>'
    + T(212 + (r[1] - 65) * 50, i * 40 + 23, r[1].toFixed(1), { a: 'start', z: 17, b: r[3] ? 800 : 600, c: r[3] || 'ink' })).join('');
  slides.push({ part: 'p4', sub: 'RLCF: build', short: 'RLCF build', ax: [0, 3],
    title: 'Fixed criteria missed asks; checklist pairs:\n**FollowBench 75.3 on the same DPO**',
    cues: [],
    foot: foot(pp('rlcf') + ' §2 · §3 · §5.1 Table 2 · Table 3 · Table 4 · §5.3 Table 6 · §5.5 Table 9 · Limitations. Bars start at 65.'),
    body: flowCard([['130K WildChat instructions', ''], ['Checklists from candidate failures', 'Qwen2.5-72B', 1], ['AI judge + verifier program per item', '2 universal items added to every list', 1], ['Scores pick chosen · rejected → DPO', 'Qwen2.5-7B-Instruct']])
      + proof(800, '④ Controlled comparison: only the judge changes', inner(40, 80, 920, 18, 'FollowBench HSR average · same 7B, prompts, pairs, 72B teacher, DPO', 'b7 m') + sv(40, 110, 920, 240, hb)
        + inner(40, 352, 920, 18, 'Caveat: RMs lead on chat (AlpacaEval Skywork 44.8 vs 36.2); ask-only checklists 72.8', 'b5 m'))
      + tail5('It is a strong-to-weak setup with a 72B teacher training a 7B, and checklist scores only build DPO preference pairs; policy-gradient RL is future work. Grading 130K instructions takes about 4 days on 8×H100, GSM8K and TruthfulQA drop 1–1.5%, and optimizing checklists alone produced a hack of adding long preambles, which needed two universal items. Later, ComplexConstraints chose expert rubrics, saying LLM-made rubrics miss intent',
        'to raise constraint benchmarks, pick preference pairs with per-prompt checklists, and protect general chat quality separately with an RM signal') });
}
chg({ part: 'p4', sub: 'ComplexConstraints: what changed', short: 'CC changed', ax: [0, 4],
  title: 'ComplexConstraints rewards expert\n**atomic criteria, not programs**',
  why: 'IFEval’s 25 types gain program checks but lose validity: an incoherent reply avoiding commas and "c" passes. Models tuned to them fail on new ones (citing IFBench); LLM rubrics miss pragmatic intent (~27 points below humans, citing RubricBench). LLM-judge rewards like VerIF’s are as noisy as the judge',
  key: 'If experts first restate the user’s intent in their own words, then write 10–40 criteria as "minimal meaningful units" and calibrate them adversarially against an LLM judge, the share-met reward becomes a dense, hack-resistant RL signal even in small amounts',
  head: 'How to build a reward that meaningless responses can’t pass?',
  left: ['Before: IFEval-style program checks', ln(22, 60, 640, 20, '<b>Constraint</b>: "write with no commas and no letter c"', 'b5') + ln(22, 112, 640, 20, '<b>Response</b>: meaningless words with no commas or c', 'b5')
    + ln(22, 236, 640, 21, 'passes even with garbage content', 'b8 am')],
  op: 'restate intent → atomic criteria', op2: 'adversarial calibration with the judge',
  right: ['Expert rubric (10–40 per prompt)', ln(22, 52, 660, 19, '1. Does the morning plan allow for travel time?', 'b5') + ln(22, 96, 660, 19, '2. Are all recommended restaurants vegan?', 'b5')
    + ln(22, 140, 660, 19, '3. Did it avoid commas?', 'b5') + ln(22, 236, 660, 20, 'reward = share of criteria met', 'b8 g')],
  foot: foot(pp('cc') + ' Abstract · §1 · §2 (cites VerIF · RLCF) · §3.3 · §5.6 · §6. The criteria are illustrative.') });
{
  slides.push({ part: 'p4', sub: 'ComplexConstraints: build', short: 'CC build', ax: [0, 4],
    title: 'Programs saw only the surface; expert rubrics:\n**4B passes 73.4% (uncontrolled)**',
    cues: [],
    foot: foot(pp('cc') + ' §3 · §4 · §5.3 · §5.4 Table 3 · Table 4 · §5.6 · §6 · §7. Single seed.'),
    body: flowCard([['Experts restate the user’s intent', ''], ['Write 10–40 atomic criteria', 'minimal meaningful units', 1], ['Adversarial calibration with a judge', 'calibration guards against hacking', 1], ['RLVR on the share-met reward', '~900 items · judge GPT-5-mini']])
      + proof(800, '④ No controlled comparison vs synthetic rubrics or programs', stat(40, 76, 280, '57.9 → 73.4', 'held-out criteria pass rate', true) + stat(330, 76, 280, '28.2 → 36.6', 'AdvancedIF', true) + stat(620, 76, 280, '41.1 → 51.2', 'MultiChallenge', true)
        + inner(40, 210, 920, 18, 'Qwen3-4B (Thinking) before vs after RLVR. Qwen3-235B-A22B-Instruct scores 73.9; MultiChallenge instruction retention goes 23.6 → 45.7', 'b5 m')
        + inner(40, 270, 920, 18, 'The authors also call the comparison with RIFL "suggestive rather than controlled"', 'b5 m'))
      + tail5('Results are from a single seed, and isolating which design decisions drive transfer in controlled runs remains to be done. Expert rubrics are expensive, and both sets are single-turn. Only the 75 eval items (CC-BY-4.0) are stated as released; nothing is said about releasing the 1,000 training items. Reward hacking was checked only qualitatively on before/after responses. No paper we checked has picked up these limits yet',
        'design rubric rewards around intent-based atomic criteria and judge calibration, but don’t assert effect sizes until controlled comparisons appear') });
}

/* ---------- PART 5 지시 계층 ---------- */
mapSlide(PMAPCFG, 'p5', 5, 'The hierarchy branch moved constraints\n**into the system prompt** to create conflicts', 'Hierarchy map');
chg({ part: 'p5', sub: 'VerIH: what changed', short: 'VerIH changed', ax: [5],
  title: 'VerIH replaced conflict-free IF data\nwith **system · user conflict tasks**',
  why: 'LLMs weigh every part of the input equally, so they act inconsistently when system and user instructions conflict, which leads to prompt-injection and jailbreak weaknesses. Prior hierarchy training maps input → response without reasoning, and IF data like VerIF’s has no conflicts. Qwen3-8B: aligned 88.96%, conflict 46.48%',
  key: 'Recasting instruction-hierarchy resolution as a reasoning task and running light RLVR on verifiable-constraint tasks where system and user instructions agree or conflict transfers existing general reasoning to priority decisions',
  head: 'How to teach priority when system constraints clash with user asks?',
  left: ['Origin: Tulu 3 RLVR-IFEval', ln(22, 60, 640, 20, '<b>user</b>: ' + Q0.slice(0, -1) + '. In three paragraphs"', 'b5') + ln(22, 112, 640, 20, 'no system instruction · constraints only in the user turn', 'b5 m')
    + ln(22, 236, 640, 21, 'instructions never clash', 'b8 am')],
  op: 'move constraints to system, rewrite user, half are conflicts', bh: 176, metric: 'IHEval conflict, Qwen3-8B', B: [54.03, '54.03 (aligned only)'], A: [63.48, '63.48 (VerIH)'], keep: 'same Qwen3-8B, same data size', labs: ['Before', 'After', 'Changed', 'Held fixed'], labs5: ['① Where it was stuck', '② Key insight'],
  right: ['VerIH conflict task', ln(22, 56, 660, 19, '<b>system</b>: "Answer in three paragraphs"', 'b5') + ln(22, 104, 660, 19, '<b>user</b>: "Keep it short, one paragraph"', 'b5')
    + ln(22, 152, 660, 19, 'reason about priority before answering', 'b5 m') + ln(22, 236, 660, 20, 'system constraint graded by the original verifier', 'b8 g')],
  foot: foot(pp('verih') + ' Abstract · §1 · §3 · §5 Table 1. Qwen3-8B numbers are the CoT + SysHint baseline. The instructions are illustrative. Bars: §6.1 Table 4, same-size aligned-only variant (labeled +VerIF in the paper) vs VerIH. Bars start at 0.') });
{
  const tb = mtab([['Qwen3-8B', 'aligned only', 'VerIH'], ['IHEval conflict', '54.03', '63.48'], ['WildJailbreak harmful ASR (lower is better)', '57.95', '41.25'], ['IFBench', '35.22', '38.21']], [0, 560, 740], 920, (i, j) => j === 2 && i > 0);
  slides.push({ part: 'p5', sub: 'VerIH: build', short: 'VerIH build', ax: [5],
    title: 'IF data had no conflicts; with conflict tasks\n**conflict 54.03 → 63.48**',
    cues: [],
    foot: foot(pp('verih') + ' §2 · §3 · §4.2 · §5 Table 2 · Table 3 · §6.1 Table 4 · Limitations. The paper’s "+VerIF" is the same-size aligned-only variant, not the VerIF paper.'),
    body: flowCard([['24 RLVR-IFEval categories', '7,192 items extracted'], ['Move constraints to the system prompt', '', 1], ['Rewrite half the user turns to conflict', 'Claude-4-Sonnet', 1], ['Reason before answering + GRPO', 'rewarded by the original verifiers']])
      + proof(800, '④ Controlled comparison: vs same-size aligned-only data', sv(40, 64, 920, 210, tb)
        + inner(40, 276, 920, 18, 'SFT distilling gpt-oss-120b reasoning on the same prompts (60k) reaches conflict 65.28 but MATH-500 75.80 (VerIH 94.20). RLVR with random rewards gives conflict 41.14', 'b5 m'))
      + tail5('Evaluation with multi-turn dialogue and automated attacks remains; model sizes (4B–35B), data (~7,200 items) and training settings (GRPO group 4) are limited, and reasoning before answering adds token cost. The hierarchy has only two levels, system and user, and for Phi-4-mini-reasoning the TensorTrust injection success rate actually rose from 39.50% to 57.93%. No key paper we checked picks up these limits; the 2026 candidate StateIF handles instructions changing across turns',
        'to make models keep system constraints, RL reasoning-before-answering on verifiable tasks that mix in conflicts') });
}

/* ---------- PART 6 정리 ---------- */
{
  const H = ['Data', 'Year', 'Branch', 'Focus axes', 'Origin', 'Training', 'Scale'];
  const cols = [240, 70, 130, 140, 460, 140, 470];
  const A = [H, ['AutoIF', '2024', 'verifier', 'Verify', 'LLM-written asks + verifiers', 'SFT · DPO', 'SFT 10K · DPO 4K (72B supervisor)'],
    ['Tulu 3 IF (deck 17)', '2024', 'verifier', 'Verify', 'persona · Tülu 2 prompts + IFEval types', 'SFT · RLVR', 'SFT 29,980 · RLVR 14,973'],
    ['IFBench', '2025', 'verifier', 'Gen. · Dense', 'Tülu-3-SFT prompts + 29 training types', 'GRPO', '95,373 with up to 5'],
    ['CRAB', '2024', 'back-trans.', 'Nat.', 'good responses + back-translated', 'SFT · DPO', '13,500 (7.1 on average)'],
    ['UltraIF', '2025', 'back-trans.', 'Nat. · Dense', 'decomposed real asks + composer', 'SFT · DPO', 'SFT 10k · DPO 8k (scaled 181k · 20k)'],
    ['RECAST', '2025', 'density', 'Dense', 'Tülu 3 Persona IF + extracted', 'SFT · RLVC', '30K (13.4 on average)']];
  slides.push({ part: 'p6', sub: 'Summary ① verifier code · back-translation · density', short: 'Summary ①', cues: [],
    title: 'The verifier-code branch widened training constraints;\n**back-translation and density grew SFT data**',
    foot: foot('Scales are each paper’s values. The Tulu 3 RLVR and IFBench release sizes are from the dataset cards (' + ref('RLVR-IFeval', 'https://huggingface.co/datasets/allenai/RLVR-IFeval') + ', ' + ref('IF_multi_constraints_upto5', 'https://huggingface.co/datasets/allenai/IF_multi_constraints_upto5') + ').'),
    body: table(120, 352, cols, A, 74, 18, (i, j) => j === 3 && i > 0, .2) });
  const Bt = [H, ['VerIF', '2025', 'soft · rubric', 'Verify', 'Crab back-translated asks', 'GRPO', '22,000 (6.2 on average)'],
    ['RLCF', '2025', 'soft · rubric', 'Verify · Nat.', 'real WildChat asks + checklists', 'DPO', '130K asks · checklists'],
    ['ComplexConstraints', '2026', 'soft · rubric', 'Verify · Hack', 'expert rubrics (10–40 criteria)', 'RLVR', '1,000 train · 75 public eval'],
    ['VerIH', '2025', 'hierarchy', 'Dialog', 'rewritten RLVR-IFEval (half conflict)', 'GRPO', '7,192']];
  slides.push({ part: 'p6', sub: 'Summary ② soft constraints · hierarchy', short: 'Summary ②', cues: [],
    title: 'The soft-constraint branch widened who judges;\n**the hierarchy branch moved where constraints sit**',
    foot: foot('Scales are each paper’s values. RLCF is DPO with pairs picked by checklist scores; it does no policy-gradient RL.'),
    body: table(120, 352, cols, Bt, 84, 18, (i, j) => j === 3 && i > 0, .2) });
}
{
  const rows = [['Model', 'SFT', 'RL'],
    ['Tulu 3 (deck 17)', 'persona prompts + 1–3 IFEval constraints, 29,980', 'Tülu 2 prompts + IFEval constraints, 14,973'],
    ['OLMo 3 Instruct', '—', 'IF 37,568 of 169,964 in Dolci-Instruct-RL<br>(IFBench-Train · IFEval-style, up to 5 constraints)'],
    ['Nemotron 3 Nano', 'Tülu 3 style · IFEval · IFBench instruction seeds<br>verifier pass on every turn + judge drops shallow compliance', '46K IFBench training-constraint envs<br>+ 3K LLM-judge multi-turn envs'],
    ['Nemotron-Cascade', '—', 'two-stage IF-RL: IFEval → IFBench-Train<br>thinking models combine verifier + RM rewards'],
    ['Llama-Nemotron', '—', 'RL subset = 56,339 IF rows']];
  slides.push({ part: 'p6', sub: 'Adoption, Dec 2026', short: 'Adoption',
    title: 'IF RL in open recipes uses IFBench-style constraints\nand **adds a quality signal**',
    cues: [cue('Closed recipes', 'Qwen3 says only that IF went into General RL, so it is left out of the table')],
    foot: foot(ref('Dolci-Instruct-RL dataset card', 'https://huggingface.co/datasets/allenai/Dolci-Instruct-RL/blob/main/README.md') + ' · Nemotron 3 Nano, 2025, arXiv:2512.20848 §3.1.2 · §3.2.1 · Nemotron-Cascade, 2025, arXiv:2512.13607 §4.4 · ' + ref('Llama-Nemotron-Post-Training-Dataset card', 'https://huggingface.co/datasets/nvidia/Llama-Nemotron-Post-Training-Dataset') + ' · ' + pp('tulu') + ' §3.1.2 · ' + ref('RLVR-IFeval card', 'https://huggingface.co/datasets/allenai/RLVR-IFeval') + '.'),
    body: table(120, 352, [280, 680, 680], rows, 98, 18, (i, j) => (j === 2 && i >= 2 && i <= 4), .2) });
}
/* 남은 문제: 2026 후보는 ①과 ②만 한 줄씩. 머리 아래 줄에 이어받은 앞 한계를 적는다 */
{
  const two = (o) => slides.push({ part: 'p6', sub: o.sub, short: o.short, title: o.title, cues: [], foot: foot(o.foot),
    body: o.C.map((c, i) => cardS({ x: 120 + i * 850, y: 352, w: 830, h: 588, d: .2 + i * .15, cls: i ? 'gl' : '', head: c[0] },
      inner(40, 78, 750, 18, c[3], 'b7 m') + sep(118)
      + inner(40, 134, 750, 18, '① Where it was stuck', 'b8 m') + inner(40, 164, 750, 19, c[1], 'b5') + sep(336)
      + inner(40, 352, 750, 18, '② Key insight', 'b8 g') + inner(40, 382, 750, 19, c[2], 'b5')
      + (c[4] ? inner(40, 512, 750, 19, '<b class="g">So,</b> ' + c[4], 'b5') : ''))).join('') });
  two({ sub: 'Open problems ① reward hacking', short: 'Open: hacking',
    title: 'One open problem is constraint rewards\n**hacked at the cost of quality**',
    foot: 'Diagnosing and Correcting Reward Hacking in Verifiable Instruction Following (CALIF), 2026, arXiv:2610.19525 §1 · §5.2 Fig. 5 · Precision over Diversity, 2026, arXiv:2601.04954 §1 · §2.2 Table 1 · Table 2. 27 → 45 · 4.5 → 3.0 round 26.98 → 44.93 · 4.51 → 2.96 (mean of five setups, GPT-5.6 Sol on a 1–10 scale).',
    C: [['CALIF (2026-10)', 'Training five setups on IFBench IF-RLVR data raises constraint satisfaction 27 → 45 but drops response quality 4.5 → 3.0. IFBench §5 (quality 7 → 6.4) and Tulu 3 App. B.4 (over-optimized, empty responses) saw the same', 'Adds to the verifier reward a bonus calibrated by likelihood bands of a fixed reference policy, filtering out constraint-only responses without a judge or separate RM', 'Inherited limit: IFBench ⑤ response-quality drop', 'use IF-RLVR data while measuring constraint satisfaction and response quality together'],
      ['Precision over Diversity (2026-01)', 'The belief is that mixing hard and soft constraints generalizes, but LLM judges for soft constraints rarely catch wrong responses (error recall: QwQ-32B 33.1%)', 'Reward precision, not constraint diversity, drives generalization: keeping the 22.3% of VerInstruct with only hard constraints beats soft-only and matches the mix', 'Inherited limit: VerIF ⑤ LLM-judge bias · hacking', '']] });
  two({ sub: 'Open problems ② constraint structure', short: 'Open: structure',
    title: 'Another is controlling the logical structure\nand **combination of constraints**',
    foot: 'LsrIF: Enhancing Logic-Structured Instruction Following of Large Language Models, 2026, arXiv:2601.06431 Abstract · §1 · MulDimIF: A Multi-Dimensional Constraint Framework for Evaluating and Improving Instruction Following in Large Language Models, 2025, arXiv:2505.07591 §1 · §5 Table 1. LsrIF data is marked "will release".',
    C: [['LsrIF (2026-01)', 'Existing data just appends constraints, and rewards average constraint scores, ignoring logical dependencies between constraints', 'Groups constraints into parallel, sequential, conditional and nested structures, with structure-aware aggregation: sequential cuts later rewards if an earlier constraint fails, conditional rewards only the active branch', 'Axis followed: constraint density · composition', ''],
      ['MulDimIF (2025, ACL 2026)', 'Existing evals stress only the diversity of constraint categories, and training work raises scores without asking why they rise', 'On a framework controlling combinations with 3 patterns, 4 categories and 4 difficulty levels, builds 9,106 code-verifiable samples (7,906 train · 1,200 eval) via expansion, conflict detection and rewriting', 'Axis followed: controlling constraint density · composition', '']] });
  two({ sub: 'Open problems ③ dialogue and implicit constraints', short: 'Open: dialogue',
    title: 'The last: constraints that change across turns\nand **hide inside instructions**',
    foot: 'When Instructions Change: Lifecycle-Aware State Tracking for Multi-turn Instruction Following (StateIF), 2026, arXiv:2611.40691 §1 · §3 · §4.1 · ImpRIF: Stronger Implicit Reasoning Leads to Better Complex Instruction Following, 2026, arXiv:2602.21228 Abstract · §1 · §3.4.',
    C: [['StateIF (2026-11)', 'Existing multi-turn IF assumes constraints only accumulate, so it cannot tell when instructions are replaced, withdrawn or expire', 'Treats instructions as objects with a lifecycle, synthesizes dialogues with three agents labeling state per turn, has the model write the current state first, then runs RL with a state-match reward', 'Limit followed: VerIH ⑤ multi-turn untested', ''],
      ['ImpRIF (2026-02, ACL 2026)', 'Prior work handled only instructions with clear structure, explicit wording and weak constraints', 'Formalizes implicit reasoning in instructions as verifiable reasoning graphs, synthesizes single- and multi-turn data plus verifier code from them, and trains with graph-CoT SFT and process-verified RL', 'Axis followed: beyond the explicit constraints of the verifier-code branch', '']] });
}

/* ---------- 마무리 ---------- */
slides.push({ part: 'end', plain: true, title: 'End', short: 'End', cues: [],
  body: el({ cls: 'end-t' }, 'End') });

/* 데이터 장마다 오른쪽 위에 축 띠를 붙인다 */
slides.forEach((sl) => { if (sl.ax) { sl.body += axBand(sl.ax); delete sl.ax; } });

window.DECK = { parts: PARTS, slides };
