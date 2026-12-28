/* Search Agent deck.
 * 이 파일이 원본이고 deck.js는 저장소 루트의 tools/texify.mjs가 만든다.
 * 데이터마다 "변화 장"과 "구축 장"을 두고, 두 장의 오른쪽 위에 6칸 축 띠(주입 · 검증 · 주체 · 보상 · 환경 · 궤적)를 붙여 깊게 판 축을 초록으로 칠한다.
 * 계보도의 갈래 색: 출발점 회색, QA 합성 갈래 초록, 장문 rubric 갈래 호박색 테두리, 검색 환경 갈래 파랑. */
const NEW = 'var(--g)', SUB = 'var(--amber)', INK = 'var(--ink)';
/* 사용자 승인 예외(2026-12-19, transformer-lineage PRINCIPLES): 엔진 팔레트에 파란색이 없어 갈래 구분에만 --blue와 반투명 --bs를 쓴다.
 * 엔진 shell.css와 같은 선택자(:root, :root[data-theme=light])로 두 테마 값을 정의한다. 이 밖의 새 색 값은 쓰지 않는다. */
document.head.insertAdjacentHTML('beforeend', '<style>:root{--blue:#5AA9FF;--bs:rgba(90,169,255,.16)}:root[data-theme=light]{--blue:#1E64C8;--bs:rgba(30,100,200,.12)}.bl{color:var(--blue)}</style>');
const BLUE = 'var(--blue)';

/*@include deck-common*/
const PARTS = [
  { id: 'cover', tag: '', name: 'Cover' },
  { id: 'p1', tag: 'PART 1', name: 'Intro' },
  { id: 'p2', tag: 'PART 2', name: 'Origin' },
  { id: 'p3', tag: 'PART 3', name: 'QA synth' },
  { id: 'p4', tag: 'PART 4', name: 'Rubric' },
  { id: 'p5', tag: 'PART 5', name: 'Search env' },
  { id: 'p6', tag: 'PART 6', name: 'Recap' },
  { id: 'end', tag: '', name: 'End' },
];
const cue = (k, h) => ({ k, h: '<span style="word-break:keep-all">' + h + '</span>', s: 0 });
const foot = (s) => '<span class="m">* ' + s + '</span>';
const slides = [];

/* ---------- 조립 부품 (05-terminal deck에서 가져옴) ---------- */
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
      + r.map((c, j) => { const h = inner(cx + 8, top + (rh - size * 1.45) / 2, cols[j] - 16, i ? size : size - 1, c, i === 0 ? 'b8 m' : (hl && hl(i, j) ? 'b7 g' : (j === 0 ? 'b8' : 'b5'))); cx += cols[j]; return h; }).join('');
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
const beat = (x, y, w, h, lab, html, d) => cardS({ x, y, w, h, d }, inner(30, 16, w - 60, 18, lab, 'b8 g') + inner(30, 48, w - 60, 19, html, 'b5'));
/* 마지막 장 아래쪽의 ⑤ 띠: 남은 한계와 "그래서 무엇" 한 줄. lab을 주면 머리 라벨을 바꾼다(원문에 한계 절이 없는 논문) */
const tail5 = (y, h, lim, so, lab) => cardS({ x: 120, y, w: 1680, h, d: .5 }, inner(30, 16, 1620, 18, lab || '⑤ Remaining limits', 'b8 m') + inner(30, 46, 1620, 19, lim, 'b5')
  + inner(30, h - 48, 1620, 19, '<b class="g">So,</b> ' + so, 'b5'));
const NOLIM = '⑤ No limitations section · caveats from the paper’s numbers';
/* 변화 장: 위쪽 띠에 ①②, 아래에 왼쪽 원천 샘플 · 가운데 바뀐 것 하나 · 오른쪽 이 데이터의 샘플을 같은 가로선에 둔다.
 * 단계 0: ①② 띠와 원천 샘플, 1: 바뀐 것, 2: 새 샘플 */
const chg = (o) => {
  if (o.metric) return chgP(o);
  const mid = sv(712, 170, 236, 120, AR(8, 60, 228, 60, NEW, 4));
  slides.push({ part: o.part, sub: o.sub, title: o.title, short: o.short, steps: 2, cues: o.cues || [], foot: o.foot, ax: o.ax,
    body: beat(120, 352, 830, 160, '① Where it was stuck', o.why, .1) + beat(970, 352, 830, 160, '② Key insight', o.key, .15)
      + cardS({ x: 120, y: 528, w: 1680, h: 412, d: .2, cls: 'gl', head: o.head },
      Hs(0, sbox(26, 76, 686, 320, o.left[0], o.left[1]))
      + Hs(1, mid + inner(718, 96, 224, 20, o.op, 'b8 g') + (o.op2 ? inner(718, 290, 224, 18, o.op2, 'b5 m') : ''))
      + Hs(2, sbox(948, 76, 706, 320, o.right[0], o.right[1], true))) });
};
/* ---------- 파이프라인 지도 (그리는 부품은 tools/deck-common.js의 mapSlide) ----------
 * 질문 한 건이 학습 데이터가 되는 경로. 칸 아래 회색 글자는 축 띠의 축 이름이다. 점선 칸은 일부 데이터에만 있다. */
/* 칸: [x, y, w, h, 이름, 바꾼 PART, 점선, 칸 아래 축 이름] */
const PMAP = {
  pubqa: [0, 236, 128, 44, 'public QA', [2, 3], 0], web: [0, 380, 128, 44, 'web · docs', [3, 5], 0],
  inject: [170, 308, 128, 44, 'info inject', [3, 5], 0, 'Inject · Maker'], obf: [320, 308, 128, 44, 'obfuscate', [3], 1], check: [470, 308, 128, 44, 'shortcuts', [3], 1, 'Verify'],
  traj: [644, 178, 128, 44, 'trajectory', [5], 0, 'Traj'], tfilt: [794, 178, 128, 44, 'traj. filter', [3], 1], sft: [944, 178, 128, 44, 'SFT train', null, 0],
  env: [644, 438, 128, 44, 'search env', [2, 5], 0, 'Env'], reward: [794, 438, 128, 44, 'reward', [2, 4, 5], 0, 'Score'], rl: [944, 438, 128, 44, 'RL train', null, 0] };
/* r = 0: [PART 번호, 이름, 바꾼 칸], r = PART 번호: [데이터, 가리키는 칸, 바꾼 것] */
const PNOTES = {
  0: [[2, 'PART 2 Origin', 'search RL on answer EM of QA sets'], [3, 'PART 3 QA synthesis', 'injection, obfuscation, shortcut blocks'], [4, 'PART 4 Long-form rubrics', 'rubric rewards evolving with the policy'], [5, 'PART 5 Search envs', 'simulator, offline corpus, local env']],
  2: [['Search-R1', ['pubqa', 'env', 'reward'], 'search RL with answer EM, no traces']],
  3: [['WebDancer', ['pubqa', 'web', 'inject', 'tfilt'], 'e2hQA rewrites, crawlQA, traj. filter'], ['WebSailor', ['web', 'inject', 'obf'], 'tangled graphs + obfuscation'], ['WebShaper', ['obf'], 'formalize KP, then expand layers'],
    ['ASearcher', ['pubqa', 'inject', 'obf'], 'an agent injects and fuzzes'], ['WebExplorer', ['obf'], 'delete clues, long-to-short'], ['FORT-Searcher', ['check'], 'block shortcuts via solver traces']],
  4: [['DR Tulu', ['reward'], 'search-grounded rubrics that evolve']],
  5: [['ZeroSearch', ['env'], 'an SFT LLM simulates search results'], ['OpenResearcher', ['web', 'env', 'traj'], 'build a corpus, synthesize offline'], ['DR Tulu 2', ['inject', 'env', 'reward'], 'co-built questions · verifiers · corpus']] };
/* 고정 선: 공통 경로에서 SFT · RL로 갈린다. 고리: rollout을 보고 rubric이 정책과 함께 진화한다(DR Tulu) */
const PWIRES = (() => { const ar = (x1, y1, x2, y2) => AR(x1, y1, x2, y2, 'var(--mute)', 2), ln = (x1, y1, x2, y2) => L(x1, y1, x2, y2, 'stroke:var(--mute);stroke-width:2');
  return B(-20, 110, 1270, 480, 'var(--line)', 'var(--soft)', 20) + T(0, 140, 'How one question becomes training data', { a: 'start', z: 17, b: 700, c: 'mute' })
    + ln(128, 258, 146, 258) + ln(128, 402, 146, 402) + ln(146, 258, 146, 402) + ar(146, 330, 169, 330)
    + [[298, 319], [448, 469]].map(([a, b]) => ar(a, 330, b, 330)).join('')
    + ln(598, 330, 620, 330) + ln(620, 200, 620, 460) + ar(620, 200, 643, 200) + ar(620, 460, 643, 460)
    + [772, 922].map((a) => ar(a, 200, a + 21, 200) + ar(a, 460, a + 21, 460)).join('')
    + ln(1008, 482, 1008, 540) + ln(1008, 540, 858, 540) + ar(858, 540, 858, 483) + T(1020, 546, 'rubrics co-evolve', { a: 'start', z: 16, b: 700, c: 'mute' }); })();
const PMAPCFG = { M: PMAP, notes: PNOTES, wires: PWIRES, nx: 1300, ny: 350, z: 18, sub: 'Pipeline map',
  foot: ['Green border = cell changed by this deck’s data, number = PART that changed it. Gray text under a cell is its axis-band name. Dashed cells exist only in some datasets. Conceptual: not every dataset passes every cell.',
    'Green border = cell changed by this PART’s data, number = dataset on the right, faded text = changed in another PART. Gray text under a cell is its axis-band name. Dashed cells exist only in some datasets.'] };
/* 샘플 안의 줄: 글자 크기 z, 색 class */
const ln = (x, y, w, z, html, cls) => inner(x, y, w, z, html, cls || 'b5');
/* 샘플 안의 코드 블록: 줄 배열을 회색 판 위에 쓴다 */
const code = (x, y, w, lines, z) => { z = z || 19; return '<div class="abs" style="left:' + x + 'px;top:' + y + 'px;width:' + w + 'px;height:' + (lines.length * z * 1.6 + 24) + 'px;border-radius:10px;background:var(--soft)"></div>'
  + lines.map((t, i) => inner(x + 20, y + 12 + i * z * 1.6, w - 40, z, t, 'b7 nw')).join(''); };
/* 축 띠: 6칸 중 on에 든 칸만 초록 */
const AX = ['Inject', 'Verify', 'Maker', 'Score', 'Env', 'Traj'];
const AXN = ['Uncertainty injection', 'Uniqueness · shortcut checks', 'Who synthesizes', 'Reward form', 'Search environment', 'Trajectory construction'];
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
const mtab = (rows, xs, w, hi) => rows.map((r, i) => r.map((c, j) => { const h = i && hi && hi(i, j);
  return T(xs[j], 30 + i * 50, c, { a: 'start', z: i ? 20 : 18, b: i === 0 ? 700 : (h ? 800 : 600), c: i === 0 ? 'mute' : (h ? 'g' : 'ink') }); }).join('')
  + (i ? L(0, 8 + i * 50, w, 8 + i * 50) : '')).join('');
/* 숫자 카드 줄: [큰 숫자, 설명] */
const stat = (x, y, w, big, txt, hi) => inner(x, y, w, 40, big, hi ? 'b8 g' : 'b8') + inner(x, y + 60, w, 19, txt, 'b5 m');
const n0 = (v) => v.toLocaleString('en-US');
const sep = (y) => '<div class="abs" style="left:30px;right:30px;top:' + y + 'px;border-top:1.5px solid var(--line)"></div>';
/* 통념 반례 장: 왼쪽 ④ 그림 카드(초록 테두리)와 오른쪽 조건 · 단서 카드 */
const myth = (o) => slides.push({ part: o.part, sub: o.sub, short: o.short, title: o.title, cues: [], foot: o.foot,
  body: cardS({ x: 120, y: 352, w: o.w, h: 588, d: .2, cls: 'gl', head: o.head }, sv(40, 80, o.w - 80, 340, o.fig)
      + inner(40, 470, o.w - 80, 19, '<b class="g">So,</b> ' + o.so, 'b5'))
    + cardS({ x: 140 + o.w, y: 352, w: 1660 - o.w, h: 588, d: .35, head: 'Conditions and caveats' },
      o.notes.map((t, i) => inner(36, 84 + i * o.gap, 1588 - o.w, 19, t, i ? 'b5 m' : 'b5')).join('')) });

const P = {
  sr1: ['Search-R1: Training LLMs to Reason and Leverage Search Engines with Reinforcement Learning', 2025, '2503.09516'],
  zs: ['ZeroSearch: Incentivize the Search Capability of LLMs without Searching', 2025, '2505.04588'],
  wd: ['WebDancer: Towards Autonomous Information Seeking Agency', 2025, '2505.22648'],
  ws: ['WebSailor: Navigating Super-human Reasoning for Web Agent', 2025, '2507.02592'],
  wsh: ['WebShaper: Agentically Data Synthesizing via Information-Seeking Formalization', 2025, '2507.15061'],
  as: ['Beyond Ten Turns: Unlocking Long-Horizon Agentic Search with Large-Scale Asynchronous RL (ASearcher)', 2025, '2508.07976'],
  we: ['WebExplorer: Explore and Evolve for Training Long-Horizon Web Agents', 2025, '2509.06501'],
  drt: ['DR Tulu: Reinforcement Learning with Evolving Rubrics for Deep Research', 2025, '2511.19399'],
  or: ['OpenResearcher: A Fully Open Pipeline for Long-Horizon Deep Research Trajectory Synthesis', 2026, '2603.20278'],
  fort: ['FORT-Searcher: Synthesizing Shortcut-Resistant Search Tasks for Training Deep Search Agents', 2026, '2606.12087'],
  drt2: ['DR Tulu 2: Scaling Simulated Environments for Deep Research Agents', 2026, '2612.02821'],
};
const pp = (k) => paper.apply(null, P[k]);
/* 동기 장부터 변화 장까지 쓰는 장난감 질문 (설명용 예시) */
const Q0 = '"In which city was the director of Parasite born?"';

/* ---------- 표지 ---------- */
slides.push({ part: 'cover', plain: true, title: 'Search Agent', short: 'Cover', cues: [],
  body: el({ cls: 'cover-green', rel: true, k: 'wipe' }) + coverBlocks()
    + el({ cls: 'cover-meta', d: .5 }, '2026-12')
    + el({ tag: 'h1', cls: 'cover-title', d: .45, style: 'top:360px;font-size:104px;line-height:1.15' }, 'Search Agent')
    + el({ x: 128, y: 700, d: .8, cls: 'b7', style: 'font-size:30px;color:var(--k)' }, 'From Search-R1 to local search envs and shortcut blocking · 11 datasets') });

/* ---------- PART 1 개요 ---------- */
{
  const K = [['Origin', '2025-03', 'Existing QA as RL data', 'learns multi-turn search from <b class="g">one answer EM</b> on NQ · HotpotQA', [['Search-R1', 'EM reward']], ''],
    ['QA synthesis branch', '2025-05 – 2026-06', 'Truly hard questions', 'extends chains, blurs clues, then <b class="g">blocks shortcuts</b>', [['WebDancer · WebSailor', 'rewrite · blur'], ['WebShaper · ASearcher', 'formal · agent'], ['WebExplorer', 'clue removal'], ['FORT-Searcher', 'shortcut blocking']], 'gl'],
    ['Long-form rubric branch', '2025-11', 'Grading reports', 'rewards with <b class="am">evolving rubrics</b> instead of short answers', [['DR Tulu', 'evolving rubrics']], ''],
    ['Search env branch', '2025-05 – 2026-12', 'Search without live web', 'moved from simulators to <b class="bl">local corpora of real docs</b>', [['ZeroSearch', 'LLM simulator'], ['OpenResearcher', 'offline corpus'], ['DR Tulu 2', 'agent-built']], '']];
  slides.push({ part: 'p1', sub: 'Conclusion', title: 'Search-agent data competed on truly hard questions\nand on **searching without the live web**', short: 'Conclusion',
    cues: [cue('Scope', 'General tool use is in deck 06, web GUIs that operate the browser screen in deck 08, and domain mixing in deck 17')],
    body: K.map((k, i) => cardS({ x: 120 + i * 425, y: 352, w: 405, h: 440, d: .2 + i * .1, cls: k[5], head: k[0] },
      inner(26, 76, 355, 18, k[1], 'b7 m') + inner(26, 106, 355, 24, k[2], 'b8') + inner(26, 148, 355, 19, k[3], 'b5')
      + sep(244) + k[4].map((m, j) => inner(26, 258 + j * 42, 355, 18, '<b>' + m[0] + '</b> <span class="m">' + m[1] + '</span>', 'b5')).join(''))).join('')
      + cardS({ x: 120, y: 812, w: 1680, h: 128, d: .6, cls: 'gl', head: 'Standard as of Dec 2026' },
        inner(40, 72, 1600, 21, 'Combines verified question synthesis that keeps the evidence chain, clue obfuscation, and RL in local-corpus or simulated search environments', 'b5')) });
}
/* 동기 ① 얕은 QA */
{
  const path = [['Search 1', '"Parasite director"', 'Bong Joon-ho'], ['Search 2', '"Bong Joon-ho birthplace"', 'Daegu']];
  const steps = path.map((p, i) => '<div class="abs" style="left:30px;right:30px;top:' + (190 + i * 110) + 'px;height:92px;border-radius:12px;background:var(--soft)"></div>'
    + inner(52, 202 + i * 110, 140, 19, p[0], 'b8 m') + inner(190, 202 + i * 110, 420, 20, p[1], 'b5') + inner(52, 236 + i * 110, 560, 20, '→ ' + p[2], 'b8')).join('');
  const F = [['over 80%', '2Wiki scores of prior search SFT · RL work (WebDancer §1)'], ['304k → 16k', 'HotpotQA · 2Wiki questions both solvable and hard (ASearcher §3.2.1)'], ['over 50%', 'share of WebDancer training trajectories with 2 tool calls (WebSailor §5.3)']];
  slides.push({ part: 'p1', sub: 'Why it is hard ① shallow QA', short: 'Why: shallow QA',
    title: 'Existing multi-hop QA is shallow:\n**one or two searches** solve it',
    cues: [cue('Later slides', 'WebDancer · WebSailor · ASearcher take this shallowness as their first problem')],
    foot: foot('The question is illustrative; all motivation and what-changed slides in this deck use it. Numbers cite each paper’s location.'),
    body: cardS({ x: 120, y: 352, w: 720, h: 588, d: .2, head: 'One HotpotQA-style question' }, inner(30, 90, 660, 24, Q0, 'b8') + inner(30, 136, 660, 19, 'Answer: Daegu · 2 hops', 'b5 m') + steps
        + inner(30, 440, 660, 19, 'Both hops are searched directly with names in the question', 'b8 am'))
      + cardS({ x: 870, y: 352, w: 930, h: 588, d: .35, cls: 'gl', head: 'Shallowness as measured in the papers' }, F.map((f, i) => stat(40, 84 + i * 136, 850, f[0], f[1], i === 1)).join('')
        + inner(40, 508, 850, 19, '<b class="g">So,</b> questions that teach hard search are synthesized anew, not taken from existing QA', 'b5')) });
}
/* 동기 ② 두 연산 */
{
  const C = [['seed', Q0, '2 hops · names exposed as is', '', ''],
    ['Chain extension', '"In which city was the director of the 2019 Cannes Palme d’Or winner born?"', 'replaces an entity with a subquestion to add hops', 'WebDancer e2hQA · ASearcher injection · WebShaper layer-wise expansion', 'gl'],
    ['Clue blurring', '"In which city was the director of a late-2010s top prize winner at a European film festival born?"', 'blurs exact values into ranges · parts', 'WebSailor obfuscation · ASearcher fuzz · WebExplorer clue removal', 'gl']];
  slides.push({ part: 'p1', sub: 'Why it is hard ② two operations', short: 'Why: two ops',
    title: 'Two operations make questions hard:\n**chain extension and clue blurring**',
    cues: [cue('Later slides', 'How the two are mixed is the "Inject" axis on the axis slides')],
    foot: foot('Questions are illustrative (all answers are Daegu).'),
    body: C.map((c, i) => cardS({ x: 120 + i * 570, y: 352, w: 540, h: 588, d: .2 + i * .15, cls: c[4], head: c[0] },
      inner(30, 90, 480, 22, c[1], 'b8') + sep(250) + inner(30, 270, 480, 19, c[2], i ? 'b7 g' : 'b5 m')
      + (c[3] ? inner(30, 380, 480, 18, 'Used by: ' + c[3], 'b5 m') : ''))).join('') });
}
/* 동기 ③ shortcut */
{
  const nd = (x, y, s, c) => B(x, y, 200, 54, c || 'var(--soft2)', 'var(--soft)', 10) + T(x + 100, y + 34, s, { z: 19, b: 800 });
  const g = nd(0, 0, 'Clue A: EU festival') + nd(0, 120, 'Clue B: 1st non-Eng.', SUB)
    + nd(280, 0, 'many films') + nd(280, 120, 'Parasite') + nd(560, 120, 'Bong Joon-ho') + nd(840, 120, 'Daegu', NEW)
    + AR(200, 27, 280, 27, 'var(--mute)', 2.5) + AR(380, 54, 380, 120, 'var(--mute)', 2.5) + AR(480, 147, 560, 147, 'var(--mute)', 2.5) + AR(760, 147, 840, 147, 'var(--mute)', 2.5)
    + AR(200, 147, 280, 147, SUB, 4, 1)
    + T(392, 94, 'intersect clues', { a: 'start', z: 17, b: 600, c: 'mute' }) + T(240, 200, 'one search', { z: 18, b: 800, c: 'amber' });
  const K = [['Overly selective clue', 'one clue narrows candidates to one'], ['Overlapping evidence', 'one document covers several clues'], ['Exposed constant', 'a searchable name · value remains'], ['Prior knowledge', 'the solver knows the answer unsearched']];
  slides.push({ part: 'p1', sub: 'Why it is hard ③ shortcuts', short: 'Why: shortcut',
    title: 'Many hops, but if one clue identifies it,\nit is **a shortcut solved in one search**',
    cues: [cue('Later slides', 'FORT-Searcher blocks these four types at every synthesis stage')],
    foot: foot('The question is illustrative. Four types: ' + pp('fort') + ' Abstract · §1.'),
    body: cardS({ x: 120, y: 352, w: 1130, h: 588, d: .2, head: 'Intended 4 hops, actually one search' },
        inner(30, 84, 1070, 21, '"Where was the director born of the film that won a late-2010s European festival top prize and became <b class="am">the first non-English Best Picture winner</b>?"', 'b5')
        + sv(40, 220, 1050, 220, g)
        + inner(30, 470, 1070, 19, 'Searching clue B alone fixes the film, so the hop intersecting clue A is never used', 'b8 am'))
      + cardS({ x: 1270, y: 352, w: 530, h: 588, d: .35, cls: 'gl', head: 'Four shortcut types' }, K.map((k, i) => '<div class="abs" style="left:24px;right:24px;top:' + (80 + i * 124) + 'px;height:110px;border-radius:12px;background:var(--soft)"></div>'
        + inner(44, 92 + i * 124, 440, 19, k[0], 'b8') + inner(44, 126 + i * 124, 440, 18, k[1], 'b5 m')).join('')) });
}
/* 계보도: 행은 시기, 화살표 라벨은 앞 데이터의 남은 한계. 괄호는 그 한계를 지적한 논문이고 "출처:"는 문제가 앞 노드가 아닌 곳에서 왔음을 뜻한다 */
{
  const W = 230, H = 56, C = { c1: 230, c2: 610, c3: 960, c4: 1250, c5: 1545 };
  const RY = [0, 95, 190, 285, 380, 475], CY = 568;
  const RL = ['2025-03', '2025-05', '2025-07', '2025-08', '2025-09~11', '2026'];
  const ST = { o: ['var(--soft2)', 'var(--soft)'], s: [NEW, 'var(--gs)'], a: [SUB, 'var(--soft)'], r: [BLUE, 'var(--bs)'], c: ['var(--soft2)', 'none'] };
  const X = (c) => C[c] - W / 2;
  const nd = (c, r, name, sub, k) => { const x = X(c), y = RY[r]; return B(x, y, W, H, ST[k][0], ST[k][1], 10) + T(x + W / 2, y + 24, name, { z: 20, b: 800 }) + T(x + W / 2, y + 47, sub, { z: 16, b: 500, c: 'mute' }); };
  let s = RL.map((r, i) => T(0, RY[i] + 34, r, { a: 'start', z: 17, b: 700, c: 'mute' })).join('') + T(0, CY + 30, '2026 cand.', { a: 'start', z: 17, b: 700, c: 'mute' });
  s += [['c3', 0, 'Search-R1', 'NQ + HotpotQA · EM', 'o'],
    ['c1', 1, 'WebDancer', 'e2hQA · crawlQA', 's'], ['c5', 1, 'ZeroSearch', 'LLM search simulator', 'r'],
    ['c1', 2, 'WebSailor', 'graph + obfuscation', 's'], ['c2', 2, 'WebShaper', 'set-theoretic formalism', 's'],
    ['c3', 3, 'ASearcher', 'agent synth · async RL', 's'],
    ['c2', 4, 'WebExplorer', 'clue removal (09)', 's'], ['c4', 4, 'DR Tulu', 'evolving rubrics (11)', 'a'],
    ['c1', 5, 'FORT-Searcher', 'shortcut blocking (06)', 's'], ['c3', 5, 'OpenResearcher', 'offline corpus (03)', 'r'], ['c5', 5, 'DR Tulu 2', 'agent-built envs (12)', 'r']].map((a) => nd.apply(null, a)).join('');
  s += [['OpenSeeker', 'open trajs 11.7k'], ['SearchArt', 'evidence-graph checks'], ['Iris', 'descriptive refs'], ['GRADS', 'dependency-graph conds'], ['Bathys', 'indirect refs · unique'], ['Capability Frontier', 'policy-based difficulty']]
    .map((c, i) => B(120 + i * 260, CY, 245, 48, ST.c[0], ST.c[1], 10, 1) + T(242 + i * 260, CY + 21, c[0], { z: 18, b: 800, c: 'mute' }) + T(242 + i * 260, CY + 41, c[1], { z: 15, b: 500, c: 'mute' })).join('');
  const E = (x1, y1, x2, y2, c, d) => AR(x1, y1, x2, y2, c, 2.5, d);
  const lab = (x, y, lines, a, c) => lines.map((t, i) => T(x, y + i * 18, t, { a, z: 15, b: 600, c: c || 'ink' })).join('');
  const e = E(X('c3'), 28, C.c1 + 20, RY[1] - 2, 'var(--mute)') + lab(560, 30, ['shallow QA · action budget 4', '(noted by WebDancer)'], 'middle')
    + E(X('c3') + W, 28, C.c5, RY[1] - 2, 'var(--mute)') + lab(1290, 40, ['inherits setup: NQ + HotpotQA'], 'middle')
    + lab(C.c5, RY[1] + H + 24, ['source: other branch · live search RL', 'API cost · document quality'], 'middle', 'blue')
    + E(C.c3, H, C.c3, RY[3] - 2, 'var(--mute)') + lab(C.c3 + 14, 160, ['action budget 4 · turn cap', '(noted by ASearcher)'], 'start')
    + E(C.c1, RY[1] + H, C.c1, RY[2] - 2, NEW) + lab(C.c1 - 14, RY[1] + H + 15, ['half of trajs: 2 tool calls', '(measured by WebSailor)'], 'end')
    + E(X('c1') + W, RY[1] + 28, C.c2 - 30, RY[2] - 2, NEW) + lab(C.c2 - 10, RY[1] + 36, ['shortcuts of sequential expansion', '(noted by WebShaper)'], 'start')
    + E(X('c1') + W, RY[2] + 42, X('c2') - 2, RY[2] + 42, NEW) + lab((X('c1') + W + X('c2')) / 2, RY[2] + 10, ['answer not unique', '(WebSailor §5.3)'], 'middle')
    + E(C.c1 + 70, RY[2] + H, X('c3') - 2, RY[3] + 33, 'var(--mute)', 2.5, 1) + lab(835, 272, ['same: sync RL 50 steps', '(cited only for data)'], 'end', 'mute')
    + E(C.c1 + 40, RY[2] + H, C.c2 - 70, RY[4] - 2, NEW) + E(C.c2, RY[2] + H, C.c2, RY[4] - 2, NEW) + E(X('c3') + 25, RY[3] + H, C.c2 + 90, RY[4] - 2, NEW)
    + lab(C.c2, RY[4] + H + 18, ['graph heuristics · long questions', '(noted by WebExplorer)'], 'middle')
    + E(X('c2') + 10, RY[2] + H, X('c1') + W - 15, RY[5] - 2, NEW) + lab(325, 400, ['shortcuts remain', 'in real search (FORT)'], 'end')
    + E(X('c3') + W, RY[3] + 28, X('c4') + 30, RY[4] - 2, SUB) + lab(X('c3') + W + 14, RY[3] + 7, ['short-answer rewards only · long-form open', '(whole QA branch · WebDancer limits)'], 'start')
    + E(C.c2 + 90, RY[4] + H, C.c3 - 60, RY[5] - 2, BLUE) + lab(740, 398, ['relies on live Google search', '(noted by OpenResearcher)'], 'start')
    + E(X('c4') + W, RY[4] + 40, C.c5 - 20, RY[5] - 2, BLUE) + lab(X('c4') + W + 14, RY[4] + 15, ['rate limit: more GPUs', 'do not speed up RL'], 'start')
    + E(X('c3') + W, RY[5] + 28, X('c5') - 2, RY[5] + 28, BLUE) + lab((X('c3') + W + X('c5')) / 2, RY[5] + 18, ['15M docs · build cost (noted by DR Tulu 2)'], 'middle');
  const LG = [['o', 'Origin'], ['s', 'QA synthesis'], ['a', 'Long-form rubric'], ['r', 'Search env'], ['c', '2026 cand. (open problems)']];
  const lg = LG.map((g, i) => { const x = (i % 2) * 210, y = Math.floor(i / 2) * 34; return B(x, y, 28, 22, ST[g[0]][0], ST[g[0]][1], 6, g[0] === 'c') + T(x + 38, y + 18, g[1], { a: 'start', z: 16, b: 600 }); }).join('');
  slides.push({ part: 'p1', sub: 'Lineage map', title: 'Three branches grew from Search-R1,\nand **two merged in DR Tulu 2**', short: 'Lineage map',
    cues: [cue('How to read', 'Labels are the earlier dataset’s remaining limits, and the parentheses name the paper that pointed them out. "source:" means the problem came from somewhere other than the earlier node')],
    foot: foot('Label sources: WebDancer §1, ASearcher §1, WebSailor §5.3 · §5.4, WebShaper §3.2.2, WebExplorer §1, FORT §1, DR Tulu Table 1 · WebDancer appendix A, OpenResearcher §1, DR Tulu 2 §1 · §3.3, ZeroSearch §1. Parentheses in nodes are publication months. Dashed: same problem the papers do not link.'),
    body: svg(1376, 196, 424, 110, G(.1, lg)) + svg(120, 326, 1680, 620, G(.15, s) + G(.3, e)) });
}
/* 차별점 축 */
{
  const axCard = (x, w, i, def, ex, rival, d) => cardS({ x, y: 352, w, h: 588, d, head: AXN[i] },
    sv(30, 84, w - 60, 50, axStrip(0, 0, [i])) + inner(30, 146, w - 60, 21, def, 'b7')
    + '<div class="abs" style="left:30px;right:30px;top:226px;height:206px;border-radius:12px;background:var(--soft)"></div>' + inner(52, 242, w - 104, 19, ex, 'b5')
    + inner(30, 454, w - 60, 19, rival, 'b5 m'));
  slides.push({ part: 'p1', sub: 'Focus axes ① question side', short: 'Axes: question',
    title: 'Question-side axes: uncertainty injection,\nuniqueness checks and **who synthesizes**',
    cues: [cue('Reading the axis band', 'The six-cell band at the top right of data slides shows the six axes on this and the next slide, with only the axes that dataset pushed in green')],
    foot: foot('Questions in the example boxes are illustrative.'),
    body: axCard(120, 540, 0, 'Operations that make questions hard', '<b>Chain extension</b>: injection · e2h rewriting · layer-wise expansion<br><b>Clue blurring</b>: obfuscation · fuzz · clue removal', 'Where they compete: what to mix, and how much', .2)
      + axCard(690, 540, 1, 'One answer, and no cheap path to it?', '"Late-2010s European festival top prize" spans several years, so it has several answers; "first non-English Best Picture" fixes the answer in one search', 'Where they compete: how many stages, which solver', .32)
      + axCard(1260, 540, 2, 'Who makes the questions', 'static templates<br>→ LLM rewriters<br>→ a searching agent<br>→ the training policy itself', 'Where they compete: matching difficulty to the policy', .44) });
  slides.push({ part: 'p1', sub: 'Focus axes ② training side', short: 'Axes: training',
    title: 'Training-side axes: reward form,\nsearch environment and **trajectories**',
    cues: [],
    foot: foot('Values in the example boxes are illustrative.'),
    body: axCard(120, 540, 3, 'What scores the output', 'short answer: EM("Daegu") · F1 · LLM judge<br>long-form report: rubric score', 'Where they compete: fixed rubrics or co-evolving ones', .2)
      + axCard(690, 540, 4, 'Where search happens during RL', 'live web API<br>LLM search simulator<br>local corpus + BM25', 'Where they compete: cost · speed vs gap to the live web', .32)
      + axCard(1260, 540, 5, 'How teacher trajectories are filtered', 'answer match · length cap · minimum tool calls · CoT rewriting', 'e.g. WebSailor keeps only > 5 tool calls · ≤ 32k tokens', .44) });
}

mapSlide(PMAPCFG, 'p1', 0, 'Search-agent datasets changed different pipeline cells,\nfrom **question synthesis to rewards and envs**', 'Pipeline map');

/* ---------- PART 2 출발점 ---------- */
mapSlide(PMAPCFG, 'p2', 2, 'Search-R1 set the base path with\n**answer EM and a search environment**', 'Origin map');
/* 논문마다 첫 장(변화 장)의 위쪽 띠에 ① 막힌 점과 ② 핵심 통찰, 마지막 장에 ④ 근거(조건 포함)와 ⑤ 남은 한계를 둔다 */
chg({ part: 'p2', sub: 'Search-R1: what changed', short: 'Search-R1 change', ax: [3],
  title: 'Search-R1 learned search by RL from\n**only answer EM on existing QA**',
  why: 'Prompting does not teach an LLM to interact with a search engine, and training-based methods depend on large, high-quality trajectory annotation, which is hard to scale. With the same retriever · data, 7B RAG averages EM 0.304',
  key: 'Treat the search engine as part of the environment and mask retrieved tokens from the loss; then final-answer EM alone as reward can teach multi-turn search by RL without annotated trajectories',
  head: 'How to learn when and what to search without annotation?',
  left: ['Prior: RAG (search once, then answer)', ln(22, 60, 640, 20, '<b>Q</b>: ' + Q0, 'b5') + ln(22, 112, 640, 20, '<b>Search</b>: the question as is, once → top 3 docs', 'b5')
    + ln(22, 164, 640, 20, '<b>Answer</b>: generated straight from the docs', 'b5') + ln(22, 236, 640, 21, 'cannot write the second hop’s query itself', 'b8 am')],
  op: 'Search as environment · answer EM reward', metric: 'avg EM of 7 QA, same 7B', B: [0.304, '0.304 (RAG)'], A: [0.431, '0.431'], keep: 'same retriever · data (NQ + HotpotQA) · Qwen2.5-7B-Base', labs: ['Before', 'After', 'Changed', 'Held fixed'], labs5: ['① Where it was stuck', '② Key insight'],
  right: ['Search-R1 rollout (NQ + HotpotQA question)', code(22, 56, 660, ['&lt;search&gt; Parasite director &lt;/search&gt;', '&lt;information&gt; … Bong Joon-ho … &lt;/information&gt;', '&lt;search&gt; Bong Joon-ho birthplace &lt;/search&gt;', '&lt;answer&gt; Daegu &lt;/answer&gt;'], 18)
    + ln(22, 214, 660, 19, '&lt;information&gt; tokens are masked from the loss', 'b5 m') + ln(22, 256, 660, 20, 'the only reward: EM(Daegu, gold) = 1', 'b8 g')],
  foot: foot(pp('sr1') + ' Abstract · §1 · Table 2. Question and rollout are illustrative. Bars: same values as the build slide. Bars start at 0.') });
{
  const bars = vbars([['RAG', 0.304, 'var(--soft2)', '0.304'], ['Traj. SFT', 0.348, 'var(--soft2)', '0.348'], ['RL, no search', 0.276, 'var(--soft2)', '0.276'], ['Search-R1', 0.431, NEW, '0.431', 'g']], 0.2, 700, 40, 225, 150, 190);
  slides.push({ part: 'p2', sub: 'Search-R1: build', short: 'Search-R1 build', ax: [3],
    title: 'RL on NQ + HotpotQA, no annotated trajs,\nraised **EM from 0.304 to 0.431**',
    cues: [],
    foot: foot(pp('sr1') + ' §4.2 · §4.3 · Table 2 · appendix B.2 · §6. Mean EM over 7 QA sets; bars start at 0.2. Traj. SFT = rejection sampling of correct trajectories.'),
    body: flowCard([['Merge NQ + HotpotQA train sets', 'no new data is made'], ['Rollouts interleaving search tokens', '2018 Wikipedia · E5 · top 3', 1], ['Retrieved tokens excluded from loss', ''], ['Reward: final-answer EM', 'action budget B = 4', 1]])
      + proof(800, '④ Controlled comparison: same retriever · data · 7B-Base', sv(40, 70, 920, 240, bars)
        + inner(40, 316, 920, 18, 'The paper states the relative gain as 24% in the abstract and 41% in its contributions', 'b5 m'))
      + tail5(768, 172, 'No limitations section; the conclusion lists broader search strategies, finer rewards and more tools as future work. The setup is short: budget 4, NQ · HotpotQA, 2018 Wikipedia; 7B MuSiQue EM 0.196. Later WebDancer called such QA shallow, and ASearcher said turn caps block strategy learning',
        'use it as the starting point for search RL, but grow separate question data to teach hard search') });
}

/* ---------- PART 3 QA 합성 갈래 ---------- */
mapSlide(PMAPCFG, 'p3', 3, 'The QA-synthesis branch changed\n**the inject, obfuscate and check cells** in turn', 'QA synth map');
chg({ part: 'p3', sub: 'WebDancer: what changed', short: 'WebDancer change', ax: [2, 5],
  title: 'WebDancer replaced shallow public QA\nby **fixed-answer rewrites: e2hQA**',
  why: 'Prior search SFT · RL work used simple data and already scores over 80% on 2Wiki. Common QA is solved in one or two searches, and hard web QA exists only as small eval sets (GAIA 466 · BrowseComp 1,266)',
  key: 'Rewriting an entity in the question with search results turns it into a subproblem: the answer stays fixed and the number of rewrites sets the number of steps, so easy questions yield hard ones at scale',
  head: 'How to make many hard questions from easy ones?',
  left: ['Source: easy SimpleQA-style question', ln(22, 60, 640, 21, Q0, 'b8') + ln(22, 116, 640, 20, 'Answer: Daegu', 'b5')
    + ln(22, 236, 640, 21, 'solved in one or two searches', 'b8 am')],
  op: 'Rewrite entities with search results (e2hQA)', op2: 'rewrites = solving steps',
  right: ['e2hQA question', ln(22, 56, 660, 19, '<b>1×</b>: "Where was the director of the 2019 Palme d’Or winner born?"', 'b5')
    + ln(22, 120, 660, 19, '<b>2×</b>: "Where was the director of the 2019 top prize winner at the festival held each May in southern France born?"', 'b5')
    + ln(22, 236, 660, 20, 'the answer stays Daegu', 'b8 g')],
  foot: foot(pp('wd') + ' §1 · §2.1. Questions are illustrative.') });
{
  const bars = vbars([['public QA', 40, 'var(--soft2)', '≈40'], ['crawlQA', 47, 'var(--soft2)', '≈47'], ['e2hQA', 49, 'var(--soft2)', '≈49'], ['all', 58, 'var(--soft2)', '≈58'], ['filtered final', 61, NEW, '≈61', 'g']], 30, 5, 30, 180, 130, 200);
  const n = (x, t) => T(x, 266, t, { z: 16, b: 500, c: 'mute' });
  slides.push({ part: 'p3', sub: 'WebDancer: build', short: 'WebDancer build', ax: [2, 5],
    title: 'With crawlQA · e2hQA over shallow QA,\nQwQ-32B SFT got **the top GAIA score**',
    cues: [],
    foot: foot(pp('wd') + ' §4.2 Table 1 · Table 4 · §5 Fig. 3 · appendix A. Bars are approximate values read from Fig. 3 (GAIA Pass@3, ±1.5); numbers under bars are sample counts given in the figure. Bars start at 30.'),
    body: flowCard([['crawlQA 60K', 'GPT-4o writes QA from hyperlink-crawled content', 1], ['e2hQA 40K', 'entity rewriting of SimpleQA-style Qs · fixed answer', 1], ['Trajectories · rejection sampling', 'GPT-4o (Short-CoT) · QwQ-Plus (Long-CoT)'], ['SFT 7,678 / 6,550 → RL about 5,000', '']])
      + proof(800, '④ Figure-only comparison: QwQ-32B SFT · GAIA Pass@3', sv(40, 64, 920, 280, bars + n(95, '1,308') + n(275, '9,662') + n(455, '2,485') + n(635, '17,764') + n(815, '6,550'))
        + inner(40, 350, 920, 18, 'Unequal sample counts. Headline vs vanilla: GAIA 37.8 → 51.5 · WebWalkerQA 24.1 → 47.9', 'b5 m'))
      + tail5(768, 172, 'Stated limits: only two tools (search · click); short-answer QA, so long-form reward design remains; only about 5,000 collected pairs are usable for RL; costly rollouts. Later WebSailor measured over half of these training trajectories at 2 tool calls',
        'after growing questions, first measure the tool-call distribution of trajectories to check they really got longer') });
}
chg({ part: 'p3', sub: 'WebSailor: what changed', short: 'WebSailor change', ax: [0, 5],
  title: 'WebSailor replaced linear multi-hop\nwith **tangled graphs and obfuscation**',
  why: 'Open agents score near 0 on BrowseComp-en (WebDancer-32B 2.5). Training data has only low-uncertainty (Level 1) or fixed-path (Level 2) tasks, and over half of WebDancer’s training trajectories make 2 tool calls',
  key: 'Sample subgraphs from densely tangled random-walk graphs and blur dates · names · quantities; the result is high-uncertainty, hard-to-reduce tasks (Level 3) that teach the reasoning BrowseComp needs',
  head: 'How to make questions without a fixed solution path?',
  left: ['WebDancer e2hQA (Level 2)', ln(22, 60, 640, 20, '"Where was the director of the 2019 Palme d’Or winner born?"', 'b5')
    + ln(22, 140, 640, 20, 'path: winner → director → birthplace', 'b5 m') + ln(22, 236, 640, 21, 'the solution path is one fixed line', 'b8 am')],
  op: 'random-walk subgraph + obfuscation',
  right: ['SailorFog-QA (Level 3)', ln(22, 56, 660, 19, '"Where was the director born of the film that won a late-2010s European festival top prize and, the next year, a US award show’s top prize?"', 'b5')
    + ln(22, 156, 660, 19, 'exact dates → ranges, names → removed', 'b5 m') + ln(22, 236, 660, 20, 'both clues have many candidates: no fixed start', 'b8 g')],
  foot: foot(pp('ws') + ' §1 · §3.1 · Table 1 · §5.3 Fig. 3. The question is illustrative.') });
{
  const hb = hbar(0, 6, 250, 560, 'WebDancer-QA', .902, '90.2', 'var(--soft2)') + hbar(0, 62, 250, 560, 'SailorFog-QA', .473, '47.3', NEW, 1) + hbar(0, 118, 250, 560, 'BrowseComp-en', .263, '26.3', 'var(--soft2)');
  slides.push({ part: 'p3', sub: 'WebSailor: build', short: 'WebSailor build', ax: [0, 5],
    title: 'With no Level 3 tasks, SailorFog-QA let\n**a 7B beat WebDancer-32B**',
    cues: [],
    foot: foot(pp('ws') + ' §4 · §5.2 Table 1 · §5.3 Table 2 · §5.4. Cold-start data is "just over 2k"; the total size of SailorFog-QA is not reported.'),
    body: flowCard([['Rare Wikidata entity seeds', 'SPARQL'], ['Grow the graph by random walk', 'avoids linear chains', 1], ['Subgraph sampling + obfuscation', 'dates → ranges · partly hidden names', 1], ['Trajectory filter · short CoT rewrite', 'correct · ≤ 32k tokens · > 5 tool calls']])
      + proof(800, '④ No controlled comparison: no same-model run on other data', inner(40, 76, 920, 19, 'Data difficulty: o4-mini Pass@1 before filtering', 'b7 m') + sv(40, 112, 920, 160, hb)
        + inner(40, 296, 920, 18, 'Headline: WebSailor-7B BrowseComp-en 6.7 (WebDancer-32B 2.5); 72B BrowseComp-en 12.0 · zh 30.1', 'b5 m'))
      + tail5(768, 172, 'Stated limits: the 32k-token filter excludes harder problems; overthinking with many tool calls on simple questions; slow sync RL ran only 50 steps. Answers may not be unique. Later WebShaper noted that gathering information first misaligns questions and answers',
        'measure the difficulty of obfuscated questions by a strong model’s solve rate, and check answer uniqueness separately') });
}
chg({ part: 'p3', sub: 'WebShaper: what changed', short: 'WebShaper change', ax: [0, 1],
  title: 'WebShaper replaced info-first synthesis\nwith **formalizing the task first**',
  why: 'Prior synthesis (WebDancer · WebWalkerQA · SailorFog-QA) gathers web info first, then writes questions, so reasoning and information structure misalign, answers go wrong and structures repeat. The paper does not measure this rate',
  key: 'Formalize the task first as a set-theoretic composition of Knowledge Projections (KP), then turn leaf constants into subquestions layer by layer; this avoids redundancy and constants that reach the answer directly',
  head: 'How to control a question’s reasoning structure from the start?',
  left: ['WebDancer-style sequential expansion', ln(22, 60, 640, 20, '"Where was the director of the 2019 Palme d’Or winner born?"', 'b5')
    + ln(22, 140, 640, 20, 'expansion runs along a single line', 'b5 m') + ln(22, 220, 640, 21, 'the constant "2019 Palme d’Or" reaches the answer in one search', 'b8 am')],
  op: 'KP formalization + layer-wise expansion', metric: 'GAIA, same QwQ-32B SFT', B: [45.6, '45.6 (E2HQA)'], A: [53.3, '53.3'], keep: '5,000 per dataset · same SFT setup', labs: ['Before', 'After', 'Changed', 'Held fixed'], labs5: ['① Where it was stuck', '② Key insight'],
  right: ['WebShaper question', code(22, 56, 660, ['birthplace( director( Cannes winners ∩ Oscar winners ) )'], 18)
    + ln(22, 130, 660, 19, '<b>Layer-wise</b>: leaf constants "Cannes" · "Oscar" each become subquestions at the same depth', 'b5')
    + ln(22, 236, 660, 20, 'no constant reaches the answer directly', 'b8 g')],
  foot: foot(pp('wsh') + ' Abstract · §1 · §3.2.2 · §4.3.2 Table 2. Question and formula are illustrative. Bars: same values as the build slide (E2HQA = WebDancer’s e2hQA). Bars start at 0.') });
{
  const tb = mtab([['GAIA mean (5,000 each, SFT)', 'WebWalkerQA', 'E2HQA', 'MHQA', 'WebShaper'], ['QwQ-32B', '45.6', '45.6', '41.7', '53.3'], ['Qwen-2.5-32B', '32.0', '39.8', '35.9', '43.6']], [0, 330, 500, 640, 780], 920, (i, j) => j === 4);
  slides.push({ part: 'p3', sub: 'WebShaper: build', short: 'WebShaper build', ax: [0, 1],
    title: 'Formalizing tasks fixed the misalignment;\nat 5,000 each **GAIA was highest**',
    cues: [],
    foot: foot(pp('wsh') + ' §3.1 · §3.2.3 · §4.2 Table 1 · §4.3.2 Table 2 · §4.3.4 · §4.3.5 Fig. 7 (values printed on bars). E2HQA = WebDancer’s e2hQA.'),
    body: flowCard([['Offline Wikipedia random-walk seeds', '18k questions QwQ solved at least 1 of 5 times'], ['Express tasks in KP form', 'set-theoretic Knowledge Projection', 1], ['Layer-wise expansion by an Expander agent', 'Search · Summarize · Validate tools', 1], ['Trajectories → 5,000', '']])
      + proof(800, '④ Controlled comparison: 5,000 each · same SFT', sv(40, 70, 920, 160, tb)
        + inner(40, 240, 920, 18, 'On Qwen-2.5-72B the gap is small: E2HQA 44.6 vs WebShaper 45.6', 'b5 m')
        + inner(40, 290, 920, 18, 'Fig. 7 (QwQ Pass@1): layer-wise 53.4 vs sequential 42.72 · formal 53.4 vs natural language 49.51. Headline: 72B GAIA 60.1', 'b5 m'))
      + tail5(768, 172, 'The Validate tool checks only the type of a constant, not that it answers its subquestion; seeds are QwQ-solvable, so difficulty is tied to QwQ; on 72B the gain over E2HQA is 1.0. Later FORT-Searcher noted that shortcuts blocked by structure remain in real search',
        'claims that structure blocks shortcuts should be re-measured with a real solver’s searches', NOLIM) });
}
chg({ part: 'p3', sub: 'ASearcher: what changed', short: 'ASearcher change', ax: [2, 1],
  title: 'ASearcher replaced hand-built graphs\nwith **a searching agent as author**',
  why: 'Prior online RL caps turns at 10 or fewer (Search-R1 etc.), so complex strategies are not learned, and public QA is outdated, simple or small. Of 304k HotpotQA · 2WikiMultiHopQA questions, only 16k are both solvable and hard',
  key: 'Let a searching agent write questions, tracking supporting facts while repeating injection and fuzz: hard QA at scale, no knowledge graph, verified by evidence. Long trajectories are learned with async RL that decouples rollout from training',
  head: 'How to make hard QA without human-designed graphs?',
  left: ['Source: public QA seed', ln(22, 60, 640, 21, Q0, 'b8') + ln(22, 116, 640, 19, 'supporting facts: director = Bong Joon-ho · birthplace = Daegu', 'b5 m')
    + ln(22, 236, 640, 21, 'solved from memory, without tools', 'b8 am')],
  op: 'agent repeats injection · fuzz',
  right: ['ASearcher synthetic QA', ln(22, 56, 660, 19, '<b>injection</b>: "Parasite" → "the film that won the 2019 Cannes top prize and the 2020 Oscar for Best Picture"', 'b5')
    + ln(22, 140, 660, 19, '<b>fuzz</b>: "2019 · 2020" → "back to back in the late 2010s"', 'b5')
    + ln(22, 236, 660, 20, 'tracks supporting facts to keep the answer grounded', 'b8 g')],
  foot: foot(pp('as') + ' Abstract · §1 · §3.2. Questions are illustrative.') });
{
  slides.push({ part: 'p3', sub: 'ASearcher: build', short: 'ASearcher build', ax: [2, 1],
    title: 'Old, small public QA → agent synthesis;\nRL **lifted QwQ-32B GAIA by 15.0**',
    cues: [],
    foot: foot(pp('as') + ' §1 · §3.2.1 · §3.2.2 · §3.4 · §4.1 · §4.2 Fig. 8 · Table 5.'),
    body: flowCard([['14,107 seeds', 'inject facts found in Wikipedia etc.'], ['Mean 6.3 injections · 3.2 fuzzes', 'tracking supporting facts', 1], ['3-stage verification', 'basic quality · QwQ no-tool difficulty · uniqueness', 1], ['25,624 tool-needing + 16k public QA', 'two 35k training sets released']])
      + proof(800, '④ No controlled comparison: no ± synthetic-QA run', stat(40, 84, 280, '+15.0', 'GAIA', true) + stat(330, 84, 280, '+22.4', 'xBench-DeepSearch', true) + stat(620, 84, 280, '+14.6', 'Frames', true)
        + inner(40, 216, 920, 18, 'QwQ-32B agent before vs after RL, Avg@4. Final GAIA 58.7 · xBench 51.1', 'b5 m')
        + inner(40, 270, 920, 18, 'Synthesis scale: 134k made from 14k seeds, keeping 25.6k that need tools', 'b5 m'))
      + tail5(768, 172, 'QwQ training took about 16k H800 GPU hours; the uniqueness check covers only mismatched answers QwQ gave without tools; the QwQ reward is an LLM judge. Later WebExplorer said injection makes questions unnaturally long, and DR Tulu that short-answer RL agents fail at long form',
        'for long-trajectory RL, feed agent-verified hard questions together with async RL', NOLIM) });
}
chg({ part: 'p3', sub: 'WebExplorer: what changed', short: 'WebExplorer change', ax: [0],
  title: 'WebExplorer replaced additive evolution\nwith **long-to-short clue removal**',
  why: 'Graph synthesis (WebSailor · WebShaper) needs complex expansion heuristics; injection (WebDancer · ASearcher) makes questions unnaturally long. Claude-4-Sonnet solves 86.6% of explored initial QA (BrowseComp-en 12.2%)',
  key: 'Initial questions are easy because salient clues such as dates · places · names become search entry points; removing and blurring clues, rather than adding information, yields BrowseComp-style questions',
  head: 'How to make questions harder without making them longer?',
  left: ['Initial QA (written by model exploration)', ln(22, 60, 640, 19, '"Where was Bong Joon-ho, director of Parasite, winner of the 2019 Palme d’Or and the 2020 Oscar for Best Picture, born?"', 'b5')
    + ln(22, 236, 640, 21, 'any clue is directly searchable', 'b8 am')],
  op: 'Up to 5 rounds: remove · blur clues',
  right: ['Evolved QA', ln(22, 60, 660, 19, '"Where was the director of a film that won a late-2010s international festival top prize born?"', 'b5')
    + ln(22, 140, 660, 19, 'three names and exact years removed; one clue left, blurred', 'b5 m') + ln(22, 236, 660, 20, 'shorter, but the entry points are gone', 'b8 g')],
  foot: foot(pp('we') + ' §1 · §2.3 · appendix B. Questions are illustrative.') });
{
  const R = [['Initial QA', 86.6, 'var(--soft2)'], ['Evolved QA', 67.1, NEW, 1], ['WebShaper', 67.4, 'var(--soft2)'], ['WebDancer', 62.0, 'var(--soft2)'], ['SailorFog-QA', 35.0, 'var(--soft2)'], ['BrowseComp-en', 12.2, 'var(--soft2)']];
  const hb = R.map((r, i) => T(0, i * 40 + 22, r[0], { a: 'start', z: 17, b: 700 }) + '<rect x="190" y="' + (i * 40 + 4) + '" width="' + (5.6 * r[1]).toFixed(1) + '" height="26" rx="5" style="fill:' + r[2] + '"/>'
    + T(200 + 5.6 * r[1], i * 40 + 23, r[1].toFixed(1) + '%', { a: 'start', z: 17, b: r[3] ? 800 : 600, c: r[3] ? 'g' : 'ink' })).join('');
  slides.push({ part: 'p3', sub: 'WebExplorer: build', short: 'WebExplorer build', ax: [0],
    title: 'Cutting clues from easy QA (86.6% solved),\nan **8B hit 15.7, past 72B’s 12.0**',
    cues: [],
    foot: foot(pp('we') + ' §2 · §2.3 · §2.4 Table 1 · §3.2 · §4.1 · §4.2. ASearcher data is also 62.0%. RL reward = 0.2 · format + correctness (judged by DeepSeek-V3).'),
    body: flowCard([['Wikipedia seeds + 3 BrowseComp-en examples', ''], ['Model explores by search · browsing', 'writes initial QA'], ['Long-to-short evolution, up to 5 rounds', 'remove · blur clues', 1], ['Rejection sampling of correct trajectories', 'QA ~40K → SFT ~13K · RL ~12K']])
      + proof(800, '④ No controlled comparison: no training on initial vs evolved QA', inner(40, 70, 920, 18, 'Data difficulty: Claude-4-Sonnet accuracy (mean turns 7.9 → 9.9)', 'b7 m') + sv(40, 102, 920, 240, hb)
        + inner(40, 346, 920, 18, 'Headline: Qwen3-8B 7.9 after SFT → 15.7 after RL, WebSailor-72B 12.0 · zh 32.0 vs 30.1', 'b5 m'))
      + tail5(768, 172, 'Tool-call distributions still differ from BrowseComp-en; by Claude-4-Sonnet accuracy, evolved QA (67.1%) is easier than SailorFog-QA (35.0%); collection and RL rely on live Google search and Jina · Gemini 2.5 Flash browsing. Later OpenResearcher called this costly and irreproducible',
        'first judge question evolution by a strong model’s solve rate and mean turns, and test training effects separately', NOLIM) });
}
chg({ part: 'p3', sub: 'FORT-Searcher: what changed', short: 'FORT change', ax: [1],
  title: 'FORT-Searcher blocked, not complexity,\nbut **the cheapest real search path**',
  why: 'Recent synthesis raises intended difficulty via hops · graph shape (WebShaper etc.) · layered constraints · scattered evidence, but selective clues, exposed constants or solver knowledge leave cheap paths in real search',
  key: 'Difficulty is set by the cheapest path search can really use, not by intended structure: block shortcuts at all four stages and measure quality by solver traces (search cost · answer exposure · answer before evidence)',
  head: 'How to block structurally complex questions solved cheaply?',
  left: ['WebShaper-style structural question', ln(22, 60, 640, 19, '"Where was the director born of the film that won a late-2010s European festival top prize and became the first non-English Best Picture?"', 'b5')
    + ln(22, 236, 640, 20, 'intended 4 hops · really one search', 'b8 am')],
  op: 'Block shortcuts at four stages', op2: 'diagnose by solver traces',
  right: ['FORT question', ln(22, 60, 660, 19, '"Where was the director born of a film that won a late-2010s European festival top prize, by a director with an earlier film set on a train?"', 'b5')
    + ln(22, 236, 660, 20, 'each clue alone has many candidates · identify by intersecting', 'b8 g')],
  foot: foot(pp('fort') + ' Abstract · §1 · §2.3. Questions are illustrative.') });
myth({ part: 'p3', sub: 'FORT-Searcher: belief and counterexample', short: 'FORT counterexample', w: 960, gap: 118,
  title: 'Belief: search-heavy questions make good data →\nFORT: at equal cost, **blocked data scores 63.9**',
  head: '④ Controlled comparison: same teacher · env · 3K · SFT',
  fig: vbars([['open · cost 30', 55.7, 'var(--soft2)', '55.7'], ['open · cost 65', 59.7, 'var(--soft2)', '59.7'], ['open · cost 100', 60.7, SUB, '60.7', 'amber'], ['FORT · cost 100', 63.9, NEW, '63.9', 'g']], 50, 16, 30, 215, 150, 270),
  so: 'filter questions by whether the solver actually used a shortcut, not by search cost',
  notes: ['Sets were built from 6 open datasets (InfoSeek · DeepResearch-9K · MiroVerse-Voyager · DeepDive · OpenSeeker · REDSearcher) by mean solver search cost',
    'Approximate values read from Fig. 3a (main solver): mean search cost InfoSeek ≈12 · OpenSeeker ≈50 · REDSearcher ≈80 · FORT 100',
    'Caveat: the backbone of this comparison is not named in the body or appendix. Diagnoses depend on the solver (DeepSeek-V4-Pro-0813) and search interface'],
  foot: foot(pp('fort') + ' §1 · §4.3.1 Table 3 · Fig. 3a. Bars start at 50. Dataset diagnoses with the Qwen3.5-397B solver are in appendix Table 12.') });
{
  const bars = vbars([['all controls', 61.9, NEW, '61.9', 'g'], ['3 controls removed', 58.1, 'var(--soft2)', '58.1'], ['all 6 removed', 54.9, SUB, '54.9', 'amber']], 50, 11, 60, 290, 180, 200);
  slides.push({ part: 'p3', sub: 'FORT-Searcher: build', short: 'FORT build', ax: [1],
    title: 'Structure left shortcuts, so FORT blocks\neach stage; **without it, 61.9 → 54.9**',
    cues: [],
    foot: foot(pp('fort') + ' §4.2 Table 2 · §4.3.2 · §4.3.3 Fig. 3b · appendix D.1 Table 10 · D.6 Table 17. Three controls = cyclic init · long-tail · derived facts. Bars start at 50.'),
    body: flowCard([['Entity selection', 'blocks shortcut risks at each stage', 1], ['Evidence graph', 'depth cap 4 · node budget 20', 1], ['Question writing', '', 1], ['At most 1 adversarial refinement', 'fixes 70% of shortcut-prone drafts', 1]])
      + proof(800, '④ Controlled comparison: same 4B SFT, controls removed', sv(40, 64, 920, 250, bars)
        + inner(40, 316, 920, 18, 'Bars: BrowseComp. Same removal: solve rate 64.2% → 92.0%, answer before evidence 12.7% → 26.1% (3,000 items). Headline: 35B-A3B, SFT on 40K trajs: BrowseComp 83.3 (base 62.9)', 'b5 m'))
      + tail5(768, 172, 'Diagnoses depend on one solver and search interface and are not oracle minimum cost. A 150-item audit finds answers over 94% correct, but uniqueness is 90% for refined drafts that were unsolved at first. Most baselines do not release data, so system-level controlled comparison is impossible',
        'filter synthetic questions by the solver’s actual search cost and answer-exposure time, not by hop count', NOLIM) });
}

/* ---------- PART 4 장문 rubric ---------- */
mapSlide(PMAPCFG, 'p4', 4, 'Long-form rubrics changed **the reward cell**\nfrom answer EM to rubrics that evolve with the policy', 'Rubric map');
chg({ part: 'p4', sub: 'DR Tulu: what changed', short: 'DR Tulu change', ax: [3],
  title: 'DR Tulu replaced short-answer rewards\nwith **rubrics evolving with policy**',
  why: 'Most open deep research agents do RLVR on short-answer QA and do not transfer to long-form tasks. On 4 long-form benchmarks, Search-R1-7B averages 14.9 and ASearcher-Web-7B 10.3, below single-search Qwen3-8B RAG (36.5)',
  key: 'Giving the rubric generator search results and rollouts the policy cannot see creates a generation–verification gap; adding positive · negative rubrics from contrasting rollouts to search-grounded initial ones keeps the reward discriminative',
  head: 'How to grade reports that have no answer string?',
  left: ['Prior reward: short-answer EM', ln(22, 60, 640, 20, '<b>Q</b>: ' + Q0, 'b5') + ln(22, 112, 640, 20, '<b>Reward</b>: EM(answer, "Daegu")', 'b5')
    + ln(22, 236, 640, 21, 'report questions have no answer string to compare', 'b8 am')],
  op: 'Search-grounded rubrics + evolution', metric: 'avg of 4 long-form, same RL', B: [54.8, '54.8 (general)'], A: [56.7, '56.7 (search)'], keep: 'same SFT checkpoint, RL 500 steps', labs: ['Before', 'After', 'Changed', 'Held fixed'], labs5: ['① Where it was stuck', '② Key insight'],
  right: ['DR Tulu long-form question and rubrics', ln(22, 52, 660, 18, '<b>Q</b>: "Summarize how Bong Joon-ho films were received at awards abroad"', 'b5')
    + ln(22, 112, 660, 18, '<b>Initial</b>: "States the Palme d’Or year correctly" (written via search)', 'b5')
    + ln(22, 168, 660, 18, '<b>Evolved</b>: + uses newly found evidence · − copies search docs verbatim', 'b5')
    + ln(22, 244, 660, 19, 'rubrics with zero reward variance are dropped each step', 'b8 g')],
  foot: foot(pp('drt') + ' Abstract · §3 · §3.1 · Table 1 · §6.2 Table 3. Question and rubrics are illustrative. Bars: same values as the build slide; the Before bar is a general rubric, not short-answer EM. Bars start at 0.') });
{
  const bars = vbars([['general rubric', 54.8, 'var(--soft2)', '54.8'], ['closed-book rubric', 55.6, 'var(--soft2)', '55.6'], ['search-grounded rubric', 56.7, NEW, '56.7', 'g']], 53, 38, 60, 290, 180, 200);
  slides.push({ part: 'p4', sub: 'DR Tulu: build', short: 'DR Tulu build', ax: [3],
    title: 'Fixed rubrics missed evidence; grounded\nones **won with 56.7 at 500 steps**',
    cues: [],
    foot: foot(pp('drt') + ' §4 · §5 · §6.2 Table 3 · Fig. 6 · Table 1 · appendix A · G.2. Table 3 is the mean of 4 long-form sets; bars start at 53. Fig. 6 is the mean of HealthBench · SQAv2 · DRB; values are read from the figure (±0.2).'),
    body: flowCard([['16K SFT trajectories', 'GPT-5 · long- and short-form questions'], ['RL prompts', 'SearchArena · OpenScholar ~5K + RaR 4K'], ['Search-grounded initial rubrics per question', '', 1], ['Add · drop rubrics by contrasting rollouts', 'RLER', 1]])
      + proof(800, '④ Controlled comparison: same SFT ckpt, only rubrics differ', sv(40, 64, 920, 250, bars)
        + inner(40, 316, 920, 18, 'Evolving rubrics (Fig. 6): 2,000 steps ≈60.6 vs initial only ≈57.8, 2,500 steps ≈61.3 vs ≈59.5; the text says "up to 2 points". Headline: DR Tulu-8B SFT 53.9 → RL 65.6', 'b5 m'))
      + tail5(768, 172, 'Stated limits: train-test mismatch (the highest-reward model is not best downstream), possible reward hacking of the judge’s preferences, extension to science tools. The training log says live search API rate limits kept more compute from speeding RL; DR Tulu 2 took this up',
        'for long-form report rewards, update search-grounded rubrics against rollouts instead of fixing them') });
}

/* ---------- PART 5 검색 환경 ---------- */
mapSlide(PMAPCFG, 'p5', 5, 'The search-env branch replaced live search APIs\nwith **simulators and local corpora**', 'Search env map');
chg({ part: 'p5', sub: 'ZeroSearch: what changed', short: 'ZeroSearch change', ax: [4],
  title: 'ZeroSearch replaced the live search engine\nwith **an SFT’d LLM simulator**',
  why: '<b class="bl">source: other branch</b> RL with live search (DeepResearcher · WebThinker) cannot control doc quality and costs a lot: 200 steps of Qwen-2.5-7B (~64,000 searches) cost $586.7 on Google. Questions: Search-R1’s NQ + HotpotQA',
  key: 'LLMs hold world knowledge from pretraining and differ from real search engines mostly in style; light SFT mimics a search engine, and a few prompt words select useful · noisy documents, so document quality becomes a curriculum',
  head: 'How to run search RL without real search?',
  left: ['Prior env: live search API', ln(22, 60, 640, 20, '<b>Query</b>: "Bong Joon-ho birthplace"', 'b5') + ln(22, 112, 640, 20, '<b>Results</b>: top Google documents', 'b5')
    + ln(22, 236, 640, 21, 'no control of document quality; every call costs', 'b8 am')],
  op: 'A simulator LLM writes the documents (prompt picks useful · noisy)', metric: 'avg EM of 7 QA, same 3B', B: [32.81, '32.81 (Google)'], A: [34.47, '34.47 (SFT 14B)'], keep: 'Qwen-2.5-3B-Base · same questions · all evaluated with Google', labs: ['Before', 'After', 'Changed', 'Held fixed'], labs5: ['① Where it was stuck', '② Key insight'],
  right: ['ZeroSearch simulator output', ln(22, 60, 660, 19, '<b>useful</b>: "Bong Joon-ho was born in Daegu in 1969 …"', 'b5') + ln(22, 120, 660, 19, '<b>noisy</b>: "The shooting location of Bong’s new film …"', 'b5')
    + ln(22, 236, 660, 20, 'raises the noisy-doc share as training goes on', 'b8 g')],
  foot: foot(pp('zs') + ' Abstract · §1 · §3.3 · §4.3 · §5.2 Table 4 · appendix D Table 8. Document contents are illustrative. Bars: same values as the build slide. Bars start at 0.') });
{
  const bars = vbars([['Google', 32.81, 'var(--soft2)', '32.81'], ['prompted 14B', 31.50, 'var(--soft2)', '31.50'], ['SFT 7B', 33.53, 'var(--soft2)', '33.53'], ['SFT 14B', 34.47, BLUE, '34.47', 'blue']], 30, 36, 40, 225, 150, 200);
  slides.push({ part: 'p5', sub: 'ZeroSearch: build', short: 'ZeroSearch build', ax: [4],
    title: 'With a 14B simulator and no real search,\nRL **beat Google training (34.47)**',
    cues: [],
    foot: foot(pp('zs') + ' §3.3 · §3.4 · §3.5 · §5.2 Table 4 · §5.5 Table 6 · §6 · appendix D · F. Mean EM over 7 QA sets on easy QA; bars start at 30.'),
    body: flowCard([['Collect multi-turn trajs with a real engine', ''], ['Query–doc pairs · LLM-judge labels', 'useful / noisy', 1], ['Light SFT of the simulator', '7B · 14B'], ['RL: curriculum of falling doc quality', 'F1 reward instead of EM (anti reward hacking)', 1]])
      + proof(800, '④ Controlled comparison: 3B-Base · same Qs · Google eval', sv(40, 64, 920, 250, bars)
        + inner(40, 316, 920, 18, 'Curriculum vs random (noise prob. fixed at 0.5): 34.47 vs 32.59 on the same policy', 'b5 m'))
      + tail5(768, 172, 'Stated limit: GPU servers for the simulator, with uneven use between rollout and update. Caveats: the simulator prompt contains question and answer; eval is NQ · HotpotQA-style only; MuSiQue 13.0 even with SFT-14B. No later paper checked cites it; 2026 recipes use local corpora of real docs',
        'use simulators only to cut search-RL cost on easy QA, and real-document environments for hard search') });
}
chg({ part: 'p5', sub: 'OpenResearcher: what changed', short: 'OR change', ax: [4, 5],
  title: 'OpenResearcher split live-API synthesis\ninto **corpus build + offline runs**',
  why: 'Long deep research trajectories are scarce: Search-R1’s run 2–5 turns; WebExplorer · MiroThinker use live search APIs, so failed paths cost money, the changing web hurts reproducibility, and evidence timing cannot be analyzed',
  key: 'Fetch each question’s gold evidence docs online once and repeat synthesis offline: a local env with 15M FineWeb distractor docs yields free, reproducible long trajectories whose search events can be analyzed',
  head: 'How to make long trajectories cheap and reproducible?',
  left: ['WebExplorer trajectory collection', ln(22, 60, 640, 20, '<b>Search</b>: live Google', 'b5') + ln(22, 112, 640, 20, '<b>Browsing</b>: Jina · Gemini 2.5 Flash', 'b5')
    + ln(22, 236, 640, 21, 'reruns change results; every call costs', 'b8 am')],
  op: 'Build corpus once → repeat offline synthesis',
  right: ['OpenResearcher environment', ln(22, 52, 660, 19, '<b>Corpus</b>: 15M FineWeb docs (distractors) + ~10K gold docs', 'b5')
    + ln(22, 104, 660, 19, '<b>Gold docs</b>: fetched once from Serper with question + answer as query', 'b5')
    + ln(22, 184, 660, 19, '<b>Tools</b>: search · open · find', 'b5') + ln(22, 244, 660, 19, 'logs when each trajectory opened a gold doc', 'b8 g')],
  foot: foot(pp('or') + ' Abstract · §1 · §3.2.') });
{
  const tb = mtab([['Metric', 'with gold docs', 'without gold docs'], ['gold doc hits', '29.54%', '1.73%'], ['traj. accuracy', '56.86%', '43.81%'], ['BrowseComp-Plus', '54.81', '6.35']], [0, 380, 640], 920, (i, j) => j === 1);
  slides.push({ part: 'p5', sub: 'OpenResearcher: build', short: 'OR build', ax: [4, 5],
    title: 'Costly live-API trajs moved offline;\nno gold docs: **54.81 drops to 6.35**',
    cues: [],
    foot: foot(pp('or') + ' §3.1 · §3.2 · §4.1 · §4.2 · §4.3 · §4.4 Table 3 · §4.5 Table 4.'),
    body: flowCard([['Sample 10% of MiroVerse-v0.1 questions', 'about 6K'], ['Fetch gold docs (online, once)', 'question + answer query · Serper', 1], ['GPT-OSS-120B synthesis (offline)', '97K+ · 5.76M searches', 1], ['SFT on ~55K correct trajectories', 'Nemotron-3-Nano-30B-A3B']])
      + proof(800, '④ Controlled comparison: same 30B-A3B SFT, gold docs only', sv(40, 64, 920, 210, tb)
        + inner(40, 268, 920, 18, 'Answer filter: correct 54.81 · wrong 55.06 · all 54.46 (authors: do not over-read it)', 'b5 m')
        + inner(40, 308, 920, 18, 'Headline: base 20.8 → 54.8, live BrowseComp 26.3. The same trajectories via APIs: Serper $5,760 · SerpAPI $28,800', 'b5 m'))
      + tail5(768, 172, 'Gold docs are found with the question and answer, so the corpus is built knowing the answer, and it collapses without them: each new question needs online building. Over 20% of questions have teacher pass rates near 0; SFT only, no RL. Later DR Tulu 2 noted multi-million-doc corpora are costly per environment',
        'when building an offline search environment, first put each question’s gold evidence docs into the corpus', NOLIM) });
}
chg({ part: 'p5', sub: 'DR Tulu 2: what changed', short: 'DRT2 change', ax: [4, 2],
  title: 'DR Tulu 2 replaced live-search RL\nwith **local envs built by an agent**',
  why: 'Live search API rate limits keep more GPUs from speeding RL (per DR Tulu); p95 latency is 207 s, ~80× local. A Wikipedia index (Search-R1) is easier than the web; multi-million-doc corpora (OpenResearcher) are costly per env',
  key: 'As coding agents build tasks and envs from a repo, an agent writes questions · verifiers from a doc collection and fetches web docs once via likely subqueries as hard negatives, so a light local corpus mimics web noise',
  head: 'How to build search envs as hard as the web, without it?',
  left: ['DR Tulu training: live search API', ln(22, 60, 640, 20, 'hundreds of API calls per rollout', 'b5') + ln(22, 112, 640, 20, 'at 300 req/s, throughput stalls from ~64 rollout GPUs', 'b5')
    + ln(22, 236, 640, 21, 'more GPUs do not speed up RL', 'b8 am')],
  op: 'Synthesize questions · verifiers · corpus together',
  right: ['DR-Anything environment', ln(22, 52, 660, 19, '<b>seed + doc collection</b> → evidence facts → questions · verifiers', 'b5')
    + ln(22, 104, 660, 19, '<b>hard negatives</b>: web docs fetched once via subqueries', 'b5') + ln(22, 156, 660, 19, '<b>serving</b>: local BM25 search', 'b5')
    + ln(22, 244, 660, 19, 'General Web 1,131 · Finance 100 · Science 100 tasks', 'b8 g')],
  foot: foot(pp('drt2') + ' Abstract · §1 · §3.3 · §4.1 · §4.3. About 80× ≈ 207 / 2.54.') });
myth({ part: 'p5', sub: 'DR Tulu 2: belief and counterexample', short: 'DRT2 counterexample', w: 900, gap: 122,
  title: 'Belief: strong agents need strong retrievers →\nDR Tulu 2: on one 4B, **BM25 training hits 41.9**',
  head: '④ Controlled comparison: same 4B · Qs, retriever only',
  fig: vbars([['before training', 23.9, 'var(--soft2)', '23.9'], ['trained w/ Qwen3-Emb-8B', 22.7, SUB, '22.7', 'amber'], ['trained w/ BM25', 41.9, BLUE, '41.9', 'blue']], 0, 6, 40, 280, 170, 280),
  so: 'keep training search environments deliberately hard (weak retriever · hard negatives)',
  notes: ['Eval is live BrowseComp. The BM25 agent searches 57.1 times per question and gives up 5.4% of the time; the dense agent 30.3 times and 17.4%',
    'Giving the BM25-trained agent Qwen3-Embedding-8B at test time scores BrowseComp-Plus 63.1, equal to the dense-trained agent',
    'Simulated vs live training (Fig. 4a, read from figure, 200 updates): FinSearchComp ≈53.5 vs ≈49 · BrowseComp ≈37.3 vs ≈34.5 · FS-Research ≈23.6 vs ≈23.1',
    'Caveat: one 4B model, one General Web environment, 400 updates. The authors read it as hard search eliciting persistent information seeking'],
  foot: foot(pp('drt2') + ' §2 · §6.1 Fig. 4a · §6.2 Table 2. Fig. 4a values are ±1.') });
{
  const bars = vbars([['before training', 24, 'var(--soft2)', '≈24'], ['Wikipedia', 29.0, 'var(--soft2)', '≈29.0'], ['evidence docs only', 27.2, 'var(--soft2)', '≈27.2'], ['DR-Anything', 37.4, BLUE, '≈37.4', 'blue']], 15, 7, 40, 225, 150, 200);
  slides.push({ part: 'p5', sub: 'DR Tulu 2: build', short: 'DRT2 build', ax: [4, 2],
    title: 'With co-built local envs, not live APIs,\na 4B, no SFT, **averaged 49.3 on 10**',
    cues: [],
    foot: foot(pp('drt2') + ' §4.1 · §4.2 · §5.2 Table 1 · §6.1 Fig. 4b · §7. Bars are approximate values read from Fig. 4b (live BrowseComp, 200 updates, ±1); bars start at 15. About 260× ≈ 4,548 / 17.52.'),
    body: flowCard([['seed + doc collection', 'Wikipedia · SEC filings · science papers'], ['Evidence facts → questions · verifiers', 'short-answer verifier or rubric', 1], ['Fetch hard-negative web docs once', '35,030 build searches · $17.52', 1], ['Local BM25 serving · RL', 'judge Qwen3.8-27B']])
      + proof(800, '④ Controlled comparison: same Qs, only the corpus differs', sv(40, 64, 920, 250, bars)
        + inner(40, 312, 920, 18, 'Headline: DR-Tulu2-4B 49.3 avg on 10 benchmarks (best open agent 39.6); QUEST-4B 35.4 · ABSeeker-4B 35.9 (same base, stronger-teacher trajs first). Search $4,548 → $17.52', 'b5 m'))
      + tail5(768, 172, 'No limitations section; the conclusion states the remaining assumptions: DR-Anything needs a document collection of interest and seeds expressing user intent, and reducing them is future work. Finance · Science envs have 100 tasks each; training uses one 4B model; the reward is an LLM judge',
        'when live-web RL is blocked by cost · rate limits, move to local environments of evidence docs plus hard negatives') });
}

/* ---------- PART 6 정리 ---------- */
{
  const H = ['Data', 'Year', 'Branch', 'Focus axes', 'Source', 'Scale'];
  const cols = [230, 80, 150, 150, 560, 470];
  const A = [H, ['WebDancer', '2025', 'QA synth', 'Maker · Traj', 'SimpleQA-style rewriting · web crawl', 'e2hQA 40K · crawlQA 60K'],
    ['WebSailor', '2025', 'QA synth', 'Inject · Traj', 'rare Wikidata entity graphs', 'cold start ~2k (total unreported)'],
    ['WebShaper', '2025', 'QA synth', 'Inject · Verify', 'offline Wikipedia seeds + KP formalism', 'seeds 18k → 5,000 trajs'],
    ['ASearcher', '2025', 'QA synth', 'Maker · Verify', 'public QA seeds + agent synthesis', 'synth 25,624 + open 16k → 35k × 2'],
    ['WebExplorer', '2025', 'QA synth', 'Inject', 'Wikipedia seeds + model exploration', 'QA ~40K · SFT 13K · RL 12K'],
    ['FORT-Searcher', '2026', 'QA synth', 'Verify', 'entity selection · evidence graphs', '40K successful trajs']];
  slides.push({ part: 'p6', sub: 'Summary ① QA synthesis branch', short: 'Summary ①', cues: [],
    title: 'The QA synthesis branch moved from harder\nquestions to **uniqueness and shortcut checks**',
    foot: foot('Scales are the values stated in each paper.'),
    body: table(120, 352, cols, A, 72, 19, (i, j) => j === 3 && i > 0, .2) });
  const Bt = [H, ['Search-R1', '2025', 'Origin', 'Score', 'NQ + HotpotQA', 'merged existing train sets'],
    ['DR Tulu', '2025', 'Rubric', 'Score', 'SearchArena · OpenScholar long-form Qs', 'SFT 16K · RL ~5K + RaR 4K'],
    ['ZeroSearch', '2025', 'Search env', 'Env', 'NQ + HotpotQA · SFT simulator', 'simulator SFT size unverified'],
    ['OpenResearcher', '2026', 'Search env', 'Env · Traj', 'FineWeb 15M + ~10K gold', '97K+ trajs'],
    ['DR Tulu 2', '2026', 'Search env', 'Env · Maker', 'doc collection + hard negatives', '1,131 · 100 · 100 tasks']];
  slides.push({ part: 'p6', sub: 'Summary ② origin · rubric · env', short: 'Summary ②', cues: [],
    title: 'Rewards moved from EM to rubrics, and envs\nfrom the live web **to local real-doc corpora**',
    foot: foot('Scales are the values stated in each paper. The size of ZeroSearch’s simulator SFT data could not be found in the paper.'),
    body: table(120, 352, cols, Bt, 80, 20, (i, j) => j === 3 && i > 0, .2) });
}
{
  const rows = [['Model', 'Question data', 'Search env', 'Scale'],
    ['DeepSeek-V3.2', 'agent builds from long-tail entities; a verifier agent keeps pairs where only the gold answer is right', 'real search', '50,275 RL tasks'],
    ['Nemotron 3 Ultra', '4–8-hop Wikidata hub Qs + OpenResearcher commercial subset + vendor 50–100-search samples', 'Tavily · local corpus', 'SFT · traj count closed'],
    ['Olmo 3 Instruct', 'queries from the DR Tulu pipeline', 'GPT-5 agent + Serper', '6.6K SFT trajs'],
    ['Tongyi DeepResearch', 'random-walk graphs · web-table subgraphs + more uncertainty + set-theoretic checks', 'offline 2024 Wikipedia check → real env', 'closed'],
    ['MiroThinker', 'MiroVerse-v0.1 (next slide)', '—', '147,985 samples']];
  slides.push({ part: 'p6', sub: 'Adoption, Dec 2026 ① open recipes', short: 'Adoption: recipes',
    title: 'Open recipes use verified synthetic questions;\n**search envs split into live API and local**',
    cues: [cue('Closed recipes', 'GLM-4.5 (' + ref('arXiv:2508.06471', 'https://arxiv.org/abs/2508.06471') + ') only says knowledge-graph multi-hop with selective obfuscation, and ' + ref('Kimi-Researcher', 'https://moonshotai.github.io/Kimi-Researcher/') + ' only that a Pass@N filter removes trivial questions, so both are left out of the table')],
    foot: foot('DeepSeek-V3.2, 2025, arXiv:2512.02556 §3.2.3 · Nemotron 3 Ultra, 2026, arXiv:2606.15007 §3.1.1 · Olmo 3, 2025, arXiv:2512.13961 §5.2.1 · Tongyi DeepResearch, 2025, arXiv:2510.24701 §3.4 · ' + ref('MiroVerse-v0.1 dataset card', 'https://huggingface.co/datasets/miromind-ai/MiroVerse-v0.1') + '.'),
    body: table(120, 352, [260, 760, 400, 220], rows, 96, 19, (i, j) => j === 2 && (i === 2 || i === 4), .2) });
}
{
  const M = [['Voyager1.0 (own synth)', 59097, 'g'], ['MuSiQue', 29572, 'q'], ['HotpotQA', 12942, 'q'], ['WebWalkerQA-Silver', 10817, ''], ['MegaScience', 10615, ''], ['TaskCraft', 8890, ''],
    ['QA-Expert-Multi-Hop', 6187, 'q'], ['OneGen-MultiHopQA', 3289, 'q'], ['2WikiMultihopQA', 3001, 'q'], ['WikiTables', 1606, ''], ['WebShaper', 1514, 'k'], ['WebDancer', 455, 'k']];
  const g = M.map((m, i) => { const y = i * 40, c = m[2] === 'g' ? NEW : m[2] === 'q' ? 'var(--soft2)' : m[2] === 'k' ? BLUE : 'var(--soft)';
    return T(0, y + 22, m[0], { a: 'start', z: 17, b: 700, c: m[2] === 'k' ? 'blue' : 'ink' }) + '<rect x="250" y="' + (y + 4) + '" width="' + Math.max(3, 600 * m[1] / 59097).toFixed(1) + '" height="26" rx="5" style="fill:' + c + ';stroke:var(--soft2);stroke-width:1"/>'
      + T(262 + 600 * m[1] / 59097, y + 23, n0(m[1]), { a: 'start', z: 17, b: 700 }); }).join('');
  slides.push({ part: 'p6', sub: 'Adoption, Dec 2026 ② MiroVerse mix', short: 'Adoption: MiroVerse',
    title: 'MiroVerse is 77% own synthesis and existing\nmulti-hop QA, and **key-paper data is 1.3%**',
    cues: [],
    foot: foot(ref('MiroVerse-v0.1 dataset card', 'https://huggingface.co/datasets/miromind-ai/MiroVerse-v0.1') + ' (12 splits, 147,985 total). 77% ≈ (59,097 + 54,991) / 147,985, multi-hop QA = MuSiQue · HotpotQA · QA-Expert · OneGen · 2Wiki. 1.3% ≈ (1,514 + 455) / 147,985.'),
    body: cardS({ x: 120, y: 352, w: 1130, h: 588, d: .2, head: 'MiroVerse-v0.1 samples per split' }, sv(40, 84, 1050, 480, g))
      + cardS({ x: 1270, y: 352, w: 530, h: 588, d: .35, cls: 'gl', head: 'How to read' },
        stat(36, 84, 460, '39.9%', 'Voyager1.0, from their own engine', true) + stat(36, 214, 460, '37.2%', 'existing multi-hop QA such as MuSiQue · HotpotQA')
        + inner(36, 350, 460, 19, 'Blue labels are this deck’s key-paper datasets', 'b5 m')
        + inner(36, 440, 460, 19, '<b class="g">So,</b> using MiroVerse brings in almost no key-paper data, so mix in WebShaper and others separately', 'b5')) });
}
/* 남은 문제: 2026 후보는 ①과 ②만 한 줄씩 */
{
  const two = (o) => slides.push({ part: 'p6', sub: o.sub, short: o.short, title: o.title, cues: [], foot: foot(o.foot),
    body: o.C.map((c, i) => cardS({ x: 120 + i * 850, y: 352, w: 830, h: 588, d: .2 + i * .15, cls: i ? 'gl' : '', head: c[0] },
      inner(40, 86, 750, 18, '① Where it was stuck', 'b8 m') + inner(40, 118, 750, 20, c[1], 'b5') + sep(300)
      + inner(40, 320, 750, 18, '② Key insight', 'b8 g') + inner(40, 352, 750, 20, c[2], 'b5'))).join('') });
  two({ sub: 'Open problems ① openness and verified scale', short: 'Open: openness',
    title: 'One open problem: making verified long\ntrajectories **at scale with open data**',
    foot: 'OpenSeeker, 2026, arXiv:2603.15594 Abstract · SearchArt, 2026, arXiv:2607.24850 Abstract · §2. SearchArt’s data size could not be found in the paper.',
    C: [['OpenSeeker (2026-03)', 'Without transparent high-quality training data, large companies monopolize high-performing search agents', 'Builds QA by web-graph topology expansion and entity obfuscation, does SFT on 11.7k trajectories denoised by retrospective summaries, and releases all data'],
      ['SearchArt (2026-07)', 'Scalable long-horizon tasks are scarce, and intermediate reasoning and tool use are hard to evaluate or correct', 'Builds QA and trajectories together from web docs and auto-generated evidence graphs, checking QA consistency · trajectory quality · evidence relevance']] });
  two({ sub: 'Open problems ② intended vs actual difficulty', short: 'Open: difficulty',
    title: 'Another is matching intended difficulty\n**to actual difficulty**',
    foot: 'Iris: Climbing to the Search Frontier, 2026, arXiv:2609.04304 §1 · §2.2 · §2.3 · GRADS, 2026, arXiv:2610.21167 Abstract.',
    C: [['Iris (2026-09)', 'Natural web questions are too easy for training, and clues fall to string matching', 'Builds hyperlink chains in reverse, turns non-answer entities into descriptive references, and keeps only questions unsolvable from memory but solvable with evidence'],
      ['GRADS (2026-10)', 'Deep and wide expansion adds evidence only weakly linked to the answer, so intended and actual difficulty diverge', 'Keeps the evidence · reasoning dependency graph behind the answer, conditions generation · verification on relevant subgraphs, and extends to security · SWE · science docs']] });
  two({ sub: 'Open problems ③ uniqueness and policy fit', short: 'Open: policy',
    title: 'The last is keeping answers unique while\n**choosing questions at the policy’s level**',
    foot: 'Bathys: Advancing Deep Search Agents, 2026, arXiv:2611.32660 Abstract · Training at the Capability Frontier, 2026, arXiv:2612.28290 Abstract.',
    C: [['Bathys (2026-11)', 'Deep search needs repeated gathering · query reformulation · evidence-based verification, not one search', 'Turns clues into indirect references that each need an independent search, and keeps the evidence chain to check the clues point to a unique answer'],
      ['Training at the Capability Frontier (2026-12)', 'Learning search needs costly repeated searches and questions that stay hard as the agent grows', 'Measures difficulty by the current policy’s search attempts in a 645M-doc local env, and picks next-round questions from the results']] });
}

/* ---------- 마무리 ---------- */
slides.push({ part: 'end', plain: true, title: 'End', short: 'End', cues: [],
  body: el({ cls: 'end-t' }, 'End') });

/* 데이터 장마다 오른쪽 위에 축 띠를 붙인다 */
slides.forEach((sl) => { if (sl.ax) { sl.body += axBand(sl.ax); delete sl.ax; } });

window.DECK = { parts: PARTS, slides };
