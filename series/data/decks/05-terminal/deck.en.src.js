/* Terminal Agent deck.
 * 이 파일이 원본이고 deck.js는 저장소 루트의 tools/texify.mjs가 만든다.
 * 데이터마다 "변화 장"과 "구축 장"을 두고, 두 장의 오른쪽 위에 5칸 축 띠(원천 · 정합 · 검증 · 난도 · 길이)를 붙여 깊게 판 축을 초록으로 칠한다.
 * 계보도의 갈래 색: 출발점 회색, 검증 · 원천 갈래 초록, 동적 환경 갈래 파랑. */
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
  { id: 'p3', tag: 'PART 3', name: 'Verify' },
  { id: 'p4', tag: 'PART 4', name: 'Dynamic' },
  { id: 'p5', tag: 'PART 5', name: 'Recap' },
  { id: 'end', tag: '', name: 'End' },
];
const cue = (k, h) => ({ k, h: '<span style="word-break:keep-all">' + h + '</span>', s: 0 });
const foot = (s) => '<span class="m">* ' + s + '</span>';
const slides = [];

/* ---------- 조립 부품 (01-math · 02-competitive-code deck에서 가져옴) ---------- */
const KEEP = 'word-break:keep-all;letter-spacing:-.02em;';
const inner = (x, y, w, size, html, cls) => '<div class="abs ' + (cls || 'b5') + '" style="left:' + x + 'px;top:' + y + 'px;width:' + w + 'px;font-size:' + size + 'px;line-height:1.45;' + KEEP + '">' + html + '</div>';
const svg = (x, y, w, h, s) => '<div class="abs" style="left:' + x + 'px;top:' + y + 'px;width:' + w + 'px;height:' + h + 'px"><svg viewBox="0 0 ' + w + ' ' + h + '" width="' + w + '" height="' + h + '" style="font-family:inherit;overflow:visible">' + s + '</svg></div>';
const T = (x, y, s, o) => { o = o || {}; return '<text x="' + x + '" y="' + y + '" text-anchor="' + (o.a || 'middle') + '" font-size="' + (o.z || 22) + '" font-weight="' + (o.b || 600) + '" style="letter-spacing:-.02em;fill:var(--' + (o.c || 'ink') + ')">' + s + '</text>'; };
const G = (d, s) => '<g data-b="0" class="fade" style="--d:' + d.toFixed(2) + 's">' + s + '</g>';
const L = (x1, y1, x2, y2, st) => '<line x1="' + x1 + '" y1="' + y1 + '" x2="' + x2 + '" y2="' + y2 + '" style="' + (st || 'stroke:var(--line);stroke-width:1.5') + '"/>';
const B = (x, y, w, h, c, f, r, dash) => '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="' + (r == null ? 8 : r) + '" style="fill:' + (f || 'var(--soft)') + ';stroke:' + (c || 'var(--soft2)') + ';stroke-width:2' + (dash ? ';stroke-dasharray:7 5' : '') + '"/>';
const AR = (x1, y1, x2, y2, c, w) => { const a = Math.atan2(y2 - y1, x2 - x1), q = (t, r) => (x2 - r * Math.cos(a + t)).toFixed(1) + ',' + (y2 - r * Math.sin(a + t)).toFixed(1); return L(x1, y1, x2 - 8 * Math.cos(a), y2 - 8 * Math.sin(a), 'stroke:' + (c || 'var(--mute)') + ';stroke-width:' + (w || 3)) + '<polygon points="' + x2 + ',' + y2 + ' ' + q(.45, 15) + ' ' + q(-.45, 15) + '" style="fill:' + (c || 'var(--mute)') + '"/>'; };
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
const n0 = (v) => v.toLocaleString('en-US');
/* 세로 막대 묶음: R = [라벨, 값, 색, 값 글자, 강조]. base 아래는 자른다. by는 막대 바닥 y */
const vbars = (R, base, k, x0, gap, bw, by) => { by = by || 380; return R.map((r, i) => { const x = x0 + i * gap, y = by - (r[1] - base) * k;
  return '<rect x="' + x + '" y="' + y.toFixed(1) + '" width="' + bw + '" height="' + (by - y).toFixed(1) + '" rx="6" style="fill:' + r[2] + '"/>'
    + T(x + bw / 2, y - 14, r[3], { z: 21, b: 800, c: r[4] || 'ink' }) + T(x + bw / 2, by + 34, r[0], { z: 18, b: 700, c: r[4] || 'ink' }); }).join('') + L(x0 - 20, by + 1, x0 + (R.length - 1) * gap + bw + 20, by + 1); };

/* ---------- 이 deck의 부품 ---------- */
/* 샘플 상자: 데이터 한 건을 담는 둥근 상자. tag는 머리 라벨, on이면 초록 테두리 */
const sbox = (x, y, w, h, tag, html, on) => '<div class="abs" style="left:' + x + 'px;top:' + y + 'px;width:' + w + 'px;height:' + h + 'px;border-radius:14px;background:var(--soft);border:2px solid ' + (on ? 'var(--g)' : 'var(--soft2)') + '">'
  + inner(22, 14, w - 44, 19, tag, on ? 'b8 g' : 'b8 m') + html + '</div>';
/* 논문 서사 박자 판: 라벨(① 막힌 점 등)과 본문 (03 deck에서 가져옴) */
const beat = (x, y, w, h, lab, html, d) => cardS({ x, y, w, h, d }, inner(30, 16, w - 60, 18, lab, 'b8 g') + inner(30, 48, w - 60, 19, html, 'b5'));
/* 마지막 장 아래쪽의 ⑤ 띠: 남은 한계와 "그래서 무엇" 한 줄 */
const tail5 = (y, h, lim, so, sy) => cardS({ x: 120, y, w: 1680, h, d: .5 }, inner(30, 16, 1620, 18, '⑤ Remaining limits', 'b8 m') + inner(30, 46, 1620, 19, lim, 'b5')
  + inner(30, sy || h - 48, 1620, 19, '<b class="g">So,</b> ' + so, 'b5'));
/* 변화 장: 위쪽 띠에 ①②, 아래에 왼쪽 원천 샘플 · 가운데 바뀐 것 하나 · 오른쪽 이 데이터의 샘플을 같은 가로선에 둔다.
 * 단계 0: ①② 띠와 원천 샘플, 1: 바뀐 것, 2: 새 샘플 */
const chg = (o) => {
  if (o.metric) return chgP(o);
  const mid = sv(712, 170, 236, 120, AR(8, 60, 228, 60, NEW, 4));
  slides.push({ part: o.part, sub: o.sub, title: o.title, short: o.short, steps: o.steps || 2, cues: o.cues || [], foot: o.foot, ax: o.ax,
    body: beat(120, 352, 830, 140, '① Where it was stuck', o.why, .1) + beat(970, 352, 830, 140, '② Key insight', o.key, .15)
      + cardS({ x: 120, y: 508, w: 1680, h: 432, d: .2, cls: 'gl', head: o.head },
      Hs(0, sbox(26, 80, 686, 336, o.left[0], o.left[1]))
      + Hs(1, mid + inner(718, 96, 224, 20, o.op, 'b8 g') + (o.op2 ? inner(718, 296, 224, 18, o.op2, 'b5 m') : ''))
      + Hs(2, sbox(948, 80, 706, 336, o.right[0], o.right[1], true))) });
};
/* ---------- 파이프라인 지도 (그리는 부품은 tools/deck-common.js의 mapSlide) ----------
 * 과제 한 건이 학습 데이터가 되는 경로. 칸 아래 회색 글자는 축 띠의 축 이름이다. 점선 칸은 일부 데이터에만 있다. */
/* 칸: [x, y, w, h, 이름, 바꾼 PART, 점선, 칸 아래 축 이름] */
const PMAP = {
  human: [0, 214, 128, 44, 'human Qs', [3], 0, 'Source'], conv: [0, 308, 128, 44, 'converted', [2, 4], 0], gen: [0, 402, 128, 44, 'LLM gen.', [2, 3], 0],
  spec: [170, 308, 128, 44, 'task design', [3, 4], 0, 'Level · Length'], env: [320, 308, 128, 44, 'container', [2, 3, 4], 0, 'Fit'], test: [470, 308, 128, 44, 'test check', [2, 3, 4], 0, 'Verify'],
  traj: [644, 178, 128, 44, 'trajectory', [3, 4], 0], tfilt: [794, 178, 128, 44, 'traj. filter', [2], 1], sft: [944, 178, 128, 44, 'SFT train', null, 0],
  pool: [644, 438, 128, 44, 'task pool', [4], 0], rl: [794, 438, 128, 44, 'RL train', null, 0] };
/* r = 0: [PART 번호, 이름, 바꾼 칸], r = PART 번호: [데이터, 가리키는 칸, 바꾼 것] */
const PNOTES = {
  0: [[2, 'PART 2 Origin', 'tasks by generating, converting, inverting'], [3, 'PART 3 Verify · source', 'task design, test checks, source choice'], [4, 'PART 4 Dynamic env', 'tasks grown or rebuilt from runs']],
  2: [['Endless Terminals', ['gen', 'env', 'test'], 'LLM generates task, container, tests'], ['CLI-Gym', ['conv', 'env'], 'repair tasks from rewound histories'], ['Nemotron-Terminal', ['conv', 'tfilt'], 'adapters convert tasks, no traj. filter']],
  3: [['CLI-Universe', ['gen', 'spec', 'test'], 'taxonomy · grounding · strict F2P'], ['Tmax', ['spec', 'test'], 'sampled difficulty · verifiers, repairs'],
    ['OpenThoughts-Agent', ['human', 'traj'], '95 source strategies, teacher choice'], ['SETA', ['human', 'env', 'test'], 'StackExchange Qs to verified envs']],
  4: [['RST', ['spec', 'test'], 'longer tasks from extended solutions'], ['Terminal-Universe', ['conv', 'env', 'traj'], 'envs restored from trajectories'], ['AutoEnvScaling', ['spec', 'pool'], 'envs designed by watching the solver']] };
/* 고정 선: 세 원천이 공통 경로로 모였다가 SFT · RL로 갈린다. 고리 둘: 채택 과제가 다음 라운드 seed(RST), solver 궤적을 보고 환경을 다시 설계(AutoEnvScaling) */
const PWIRES = (() => { const ar = (x1, y1, x2, y2) => AR(x1, y1, x2, y2, 'var(--mute)', 2), ln = (x1, y1, x2, y2) => L(x1, y1, x2, y2, 'stroke:var(--mute);stroke-width:2');
  return B(-20, 110, 1270, 480, 'var(--line)', 'var(--soft)', 20) + T(0, 140, 'How one task becomes training data', { a: 'start', z: 17, b: 700, c: 'mute' })
    + ln(128, 236, 146, 236) + ln(128, 424, 146, 424) + ln(146, 236, 146, 424) + ar(128, 330, 169, 330)
    + [[298, 319], [448, 469]].map(([a, b]) => ar(a, 330, b, 330)).join('')
    + ln(598, 330, 620, 330) + ln(620, 200, 620, 460) + ar(620, 200, 643, 200) + ar(620, 460, 643, 460) + ar(772, 200, 793, 200) + ar(922, 200, 943, 200) + ar(772, 460, 793, 460)
    + ln(534, 308, 534, 274) + ln(534, 274, 234, 274) + ar(234, 274, 234, 307) + T(250, 264, 'accepted tasks seed the next round', { a: 'start', z: 16, b: 700, c: 'mute' })
    + ln(858, 482, 858, 560) + ln(858, 560, 292, 560) + ar(292, 560, 292, 353) + T(308, 552, 'redesign envs from solver trajectories', { a: 'start', z: 16, b: 700, c: 'mute' }); })();
const PMAPCFG = { M: PMAP, notes: PNOTES, wires: PWIRES, nx: 1300, ny: 350, z: 18, sub: 'Pipeline map',
  foot: ['Green border = cell changed by this deck’s data, number = PART that changed it. Gray text under a cell is its axis-band name. Dashed cells exist only in some datasets. Conceptual: not every dataset passes every cell.',
    'Green border = cell changed by this PART’s data, number = dataset on the right, faded text = changed in another PART. Gray text under a cell is its axis-band name. Dashed cells exist only in some datasets.'] };
/* 샘플 안의 줄: 글자 크기 z, 색 class */
const ln = (x, y, w, z, html, cls) => inner(x, y, w, z, html, cls || 'b5');
/* 샘플 안의 코드 블록: 줄 배열을 회색 판 위에 쓴다 */
const code = (x, y, w, lines, z) => { z = z || 19; return '<div class="abs" style="left:' + x + 'px;top:' + y + 'px;width:' + w + 'px;height:' + (lines.length * z * 1.6 + 24) + 'px;border-radius:10px;background:var(--soft)"></div>'
  + lines.map((t, i) => inner(x + 20, y + 12 + i * z * 1.6, w - 40, z, t, 'b7 nw')).join(''); };
const sp = '&nbsp;&nbsp;&nbsp;&nbsp;';
/* 이 글꼴은 숫자 사이 공백이 좁아 숫자 나열이 붙어 보이므로 공백을 두 칸으로 넓힌다 */
const ns = (t) => t.replace(/ /g, '&nbsp;&nbsp;');
/* 축 띠: 5칸 중 on에 든 칸만 초록 */
const AX = ['Source', 'Fit', 'Verify', 'Level', 'Length'];
const AXN = ['Task source', 'Artifact consistency', 'Verifier strength', 'Difficulty calibration', 'Task length'];
const axStrip = (x, y, on, cw) => { cw = cw || 84; return AX.map((a, i) => { const hi = on.indexOf(i) >= 0;
  return B(x + i * (cw + 4), y, cw, 44, hi ? NEW : 'var(--soft2)', hi ? NEW : 'var(--soft)', 6) + T(x + i * (cw + 4) + cw / 2, y + 29, a, { z: 18, b: hi ? 800 : 600, c: hi ? 'bg' : 'mute' }); }).join(''); };
const axBand = (on) => svg(1360, 214, 440, 92, G(.5, T(0, 20, 'Focus axes', { a: 'start', z: 18, b: 700, c: 'mute' }) + axStrip(0, 34, on)));
/* 구축 장의 흐름 상자열: 세로로 쌓고 화살표로 잇는다. items: [제목, 설명, 강조('skip'이면 흐린 점선)] */
const flow = (x, y, w, items, gap) => { gap = gap || 96; return items.map((it, i) => { const yy = y + i * gap;
  return B(x, yy, w, gap - 30, it[2] === 'skip' ? 'var(--soft2)' : it[2] ? NEW : 'var(--soft2)', it[2] && it[2] !== 'skip' ? 'var(--gs)' : 'var(--soft)', 8, it[2] === 'skip')
    + T(x + 20, yy + (it[1] ? 28 : (gap - 30) / 2 + 7), it[0], { a: 'start', z: 20, b: 800, c: it[2] === 'skip' ? 'mute' : it[2] ? 'g' : 'ink' })
    + (it[1] ? T(x + 20, yy + 54, it[1], { a: 'start', z: 18, b: 500, c: 'mute' }) : '')
    + (i < items.length - 1 ? AR(x + w / 2, yy + gap - 30, x + w / 2, yy + gap, 'var(--mute)', 2.5) : ''); }).join(''); };
/* 두 줄 흐름 상자열: 상자 높이 gap-24, 제목 19px와 설명 18px. items는 flow와 같다 (03 deck에서 가져옴) */
const flowC = (x, y, w, items, gap) => items.map((it, i) => { const yy = y + i * gap, hb = gap - 24, on = it[2] && it[2] !== 'skip';
  return B(x, yy, w, hb, on ? NEW : 'var(--soft2)', on ? 'var(--gs)' : 'var(--soft)', 8, it[2] === 'skip')
    + T(x + 18, yy + (it[1] ? 26 : hb / 2 + 7), it[0], { a: 'start', z: 19, b: 800, c: it[2] === 'skip' ? 'mute' : on ? 'g' : 'ink' })
    + (it[1] ? T(x + 18, yy + 50, it[1], { a: 'start', z: 18, b: 500, c: 'mute' }) : '')
    + (i < items.length - 1 ? AR(x + w / 2, yy + hb, x + w / 2, yy + gap, 'var(--mute)', 2.5) : ''); }).join('');
/* 마지막 장의 위쪽 두 판: 왼쪽 구축 흐름, 오른쪽 ④ 근거(초록 테두리) */
const flowCard = (items, w) => cardS({ x: 120, y: 352, w: w || 660, h: 400, d: .2, head: 'Build pipeline' }, sv(30, 80, (w || 660) - 60, 320, flowC(0, 0, (w || 660) - 60, items, 80)));
const proof = (x, head, html) => cardS({ x, y: 352, w: 1800 - x, h: 400, d: .35, cls: 'gl', head: head }, html);
/* 작은 표(SVG): rows[0]은 머리글, xs는 열의 x, hi(i,j)가 참이면 초록 */
const mtab = (rows, xs, w, hi) => rows.map((r, i) => r.map((c, j) => { const h = i && hi && hi(i, j);
  return T(xs[j], 30 + i * 50, c, { a: 'start', z: i ? 20 : 18, b: i === 0 ? 700 : (h ? 800 : 600), c: i === 0 ? 'mute' : (h ? 'g' : 'ink') }); }).join('')
  + (i ? L(0, 8 + i * 50, w, 8 + i * 50) : '')).join('');
/* 숫자 카드 줄: [큰 숫자, 설명] */
const stat = (x, y, w, big, txt, hi) => inner(x, y, w, 40, big, hi ? 'b8 g' : 'b8') + inner(x, y + 60, w, 19, txt, 'b5 m');
/* 그래프 꼭짓점 */
const node = (x, y, s, c) => '<circle cx="' + x + '" cy="' + y + '" r="30" style="fill:var(--soft);stroke:' + (c || 'var(--soft2)') + ';stroke-width:2"/>' + T(x, y + 8, s, { z: 22, b: 800 });

const sep = (y) => '<div class="abs" style="left:30px;right:30px;top:' + y + 'px;border-top:1.5px solid var(--line)"></div>';

const P = {
  et: ['Endless Terminals: Scaling RL Environments for Terminal Agents', 2026, '2601.16443'],
  gym: ['CLI-Gym: Scalable CLI Task Generation via Agentic Environment Inversion', 2026, '2602.10999'],
  nt: ['On Data Engineering for Scaling LLM Terminal Capabilities', 2026, '2602.21193'],
  cu: ['CLI-Universe: Towards Verifiable Task Synthesis Engine for Terminal Agents', 2026, '2606.22883'],
  tm: ['Tmax: A simple recipe for terminal agents', 2026, '2606.23321'],
  ota: ['OpenThoughts-Agent: Data Recipes for Agentic Models', 2026, '2606.24855'],
  seta: ['SETA: Scaling Environments for Terminal Agents', 2026, '2607.10891'],
  rst: ['Recursive Synthesis for Long-Horizon Terminal Tasks', 2026, '2608.05466'],
  tu: ['Terminal-Universe: Turning Agent Trajectories into Scalable Terminal Environments', 2026, '2609.04148'],
  aes: ['AutoEnvScaling: Automating the Data Flywheel with Terminal Agents', 2026, '2610.14163'],
};
const pp = (k) => paper.apply(null, P[k]);

/* ---------- 표지 ---------- */
slides.push({ part: 'cover', plain: true, title: 'Terminal Agent', short: 'Cover', cues: [],
  body: el({ cls: 'cover-green', rel: true, k: 'wipe' }) + coverBlocks()
    + el({ cls: 'cover-meta', d: .5 }, '2026-12')
    + el({ tag: 'h1', cls: 'cover-title', d: .45, style: 'top:360px;font-size:104px;line-height:1.15' }, 'Terminal Agent')
    + el({ x: 128, y: 700, d: .8, cls: 'b7', style: 'font-size:30px;color:var(--k)' }, 'NL2Bash → learner-adaptive environments · 10 key datasets') });

/* ---------- PART 1 개요 ---------- */
{
  const K = [['Origin · 2025-12 to 2026-02', 'Auto-producing tasks + envs', 'An LLM builds <b class="g">tasks · containers · tests</b> together', [['OpenThoughts-Agent v1', 'first (2025-12)'], ['Endless Terminals', 'fully automatic'], ['CLI-Gym · Nemotron-Terminal', 'invert · convert']]],
    ['Verify · source branch · 2026 H1', 'Strict checks, source choice', 'Filters weak verifiers and picks <b class="g">sources by controlled tests</b>', [['CLI-Universe', 'strict F2P'], ['Tmax', 'audit · repair'], ['OpenThoughts-Agent · SETA', 'sources · real Qs']]],
    ['Dynamic env branch · 2026 H2', 'Envs built for the learner', 'Grows tasks longer and builds environments <b class="bl">from trajectories and learners</b>', [['RST', 'recursive growth'], ['Terminal-Universe', 'trajectory inversion'], ['AutoEnvScaling', 'proposer agent']]]];
  slides.push({ part: 'p1', sub: 'Conclusion', title: 'Terminal data began in December 2025 and now\n**competes on verifier strength and task length**', short: 'Conclusion',
    cues: [cue('Scope', 'Repository patch tasks are in deck 04, structured function-calling tools in deck 06, and domain mixing in deck 17')],
    body: K.map((k, i) => cardS({ x: 120 + i * 570, y: 352, w: 540, h: 424, d: .2 + i * .12, cls: i ? 'gl' : '', head: k[0] },
      inner(30, 90, 480, 26, k[1], 'b8') + inner(30, 134, 480, 20, k[2], 'b5')
      + sep(206) + k[3].map((m, j) => inner(30, 222 + j * 56, 290, 19, m[0], 'b7') + inner(330, 222 + j * 56, 190, 19, m[1], 'b7 m')).join(''))).join('')
      + cardS({ x: 120, y: 796, w: 1680, h: 144, d: .6, cls: 'gl', head: 'Standard as of Dec 2026' },
        inner(40, 80, 1600, 22, 'Harbor/Terminal-Bench-format Docker tasks, no-op · oracle execution checks and learner pass-rate difficulty calibration are the default', 'b5')) });
}
/* 동기 ① 네 산출물 */
{
  const blk = (y, n, t) => inner(36, y, 680, 19, '①②③④'[n - 1] + ' ' + t, 'b7 m');
  const left = blk(80, 1, 'Instruction') + inner(36, 112, 680, 19, '"Count the ERROR lines in /var/log/app.log and write it to /out/count.txt"', 'b5')
    + blk(176, 2, 'Initial environment (Docker image)') + code(36, 208, 680, ['/var/log/app.log  (1,200 lines, 37 ERROR)', '/out/  (empty)'], 18)
    + blk(318, 3, 'Reference solution') + code(36, 350, 680, ['grep -c ERROR /var/log/app.log > /out/count.txt'], 18)
    + blk(430, 4, 'Verifier (test_outputs.py)') + code(36, 462, 680, ['assert open("/out/count.txt").read().strip() == "37"'], 18);
  const rows = [['', '04 SWE task', '05 terminal task'],
    ['Start state', 'Repository snapshot', '<b class="g">Any Docker environment</b>'],
    ['Output', 'Repository patch', 'Files · services · system state'],
    ['Judging', 'Repo F2P/P2P tests', '<b class="g">Per-task verifier script</b>'],
    ['Reference solution', 'Merged PR', 'Must be written']];
  slides.push({ part: 'p1', sub: 'Why it is hard ① Four artifacts', short: 'Why: four artifacts',
    title: 'Each terminal task needs a new instruction, initial\nenvironment, reference solution **and its own verifier**',
    cues: [cue('Later slides', 'The three origin datasets are three ways to produce the four artifacts automatically')],
    foot: foot('Log file, line counts and paths are illustrative. All motivation slides in this deck use this example.'),
    body: cardS({ x: 120, y: 352, w: 760, h: 588, d: .2, head: 'One task' }, left)
      + table(905, 352, [215, 300, 340], rows, 86, 20, null, .35) });
}
/* 동기 ② 어긋난 산출물 */
{
  const c3 = (x, d, head, what, codeL, res) => cardS({ x, y: 352, w: 540, h: 420, d, head },
    inner(30, 84, 480, 19, what, 'b5') + code(30, 160, 480, codeL, 18) + inner(30, 320, 480, 21, res, 'b8 am'));
  slides.push({ part: 'p1', sub: 'Why it is hard ② Mismatched artifacts', short: 'Why: defects',
    title: 'When the four artifacts disagree, tasks pass unsolved\nor **fail when solved correctly**',
    cues: [],
    foot: foot('Illustrative examples that deliberately break the same ERROR-count task.'),
    body: c3(120, .2, 'Weak verifier', 'The verifier checks only the directory, not the file content', ['assert os.path.isdir("/out")'], 'Passes with no action')
      + c3(690, .32, 'Instruction and verifier disagree', 'The instruction counts ERROR only, but the verifier wants ERROR + WARN', ['assert count == "52"  # 37 + 15'], 'Fails when solved as instructed')
      + c3(1260, .44, 'Answer leaks in initial state', 'A summary file left in the image can be copied without counting', ['/var/log/summary.txt', 'ERROR: 37'], 'Passes by copying') });
}
/* 동기 ③ no-op · oracle */
{
  const ok = '<span class="g">caught</span>', no = '<span class="m">missed</span>';
  const rows = [['Defect (previous slide)', 'no-op test', 'oracle test', 'Remaining remedy'],
    ['Weak verifier passes empty state', ok, no, ''],
    ['Instruction and verifier disagree', no, ok, ''],
    ['Answer leaks in initial state', no, no, 'LM judge audit (Tmax)'],
    ['Wrong values pass (e.g. checks only > 0)', no, no, 'Diverse verifiers · repair']];
  slides.push({ part: 'p1', sub: 'Why it is hard ③ Execution checks', short: 'Why: no-op · oracle',
    title: 'no-op blocks empty passes, oracle blocks unsolvable\nverifiers, **but answer leaks remain**',
    cues: [cue('Later slides', 'SETA and AutoEnvScaling use both tests as acceptance criteria')],
    foot: foot('no-op = run the verifier with no action and discard if any test passes. oracle = accept only if the reference solution passes all tests.'),
    body: table(120, 352, [520, 280, 280, 560], rows, 96, 21, (i, j) => j === 3 && i > 2, .2) });
}
/* 동기 ④ 시간축 */
{
  const E = [[0, '2018', 'NL2Bash', 'English ↔ one Bash line', 0], [270, '2023', 'InterCode', 'NL2Bash as Docker RL env (benchmark)', 0], [540, '2023', 'AgentInstruct', '195 OS interaction trajectories', 0],
    [810, '2024', 'CodeActInstruct', '7k, mostly Python execution', 0], [1080, '2025-05', 'Terminal-Bench', 'Eval benchmark released', 0], [1350, '2025-12', 'First open training data', 'OpenThoughts-Agent v1 · Nemotron 3 Nano', 1]];
  const s = L(40, 120, 1560, 120, 'stroke:var(--line);stroke-width:3') + E.map((e) => { const x = e[0] + 110;
    return '<circle cx="' + x + '" cy="120" r="13" style="fill:' + (e[4] ? NEW : 'var(--soft2)') + '"/>' + T(x, 80, e[1], { z: 20, b: 800, c: e[4] ? 'g' : 'mute' })
      + T(x, 176, e[2], { z: 21, b: 800, c: e[4] ? 'g' : 'ink' }); }).join('');
  slides.push({ part: 'p1', sub: 'Why it is hard ④ Timeline', short: 'Why: timeline',
    title: 'Before 2025 there was no multi-step\n**terminal training data**',
    cues: [cue('Rediscovery', 'NL2Bash is reused as a task source in OpenThoughts-Agent v1 and SETA')],
    foot: foot('NL2Bash, 2018, arXiv:1802.08979 · InterCode, 2023, arXiv:2306.14898 · AgentTuning, 2023, arXiv:2310.12823 · CodeAct, 2024, arXiv:2402.01030 · Terminal-Bench official announcement 2025-05-19.'),
    body: cardS({ x: 120, y: 352, w: 1680, h: 588, d: .2, head: 'When did multi-step terminal training data appear?' }, sv(0, 100, 1680, 220, s)
      + E.map((e) => inner(e[0] - 10, 300, 240, 18, '<div style="text-align:center">' + e[3] + '</div>', e[4] ? 'b7 g' : 'b5 m')).join('')) });
}
/* 계보도: 행은 시기, 화살표 라벨은 앞 데이터의 남은 한계. "출처:"로 시작하는 라벨은 문제가 앞 데이터가 아닌 곳에서 왔음을 뜻한다 */
{
  const W = 250, H = 58, C = { A: 150, B: 450, C: 750, D: 1050, E: 1350 };
  const RY = [0, 120, 280, 440], CY = 560;
  const RL = ['2025-12', '2026-01~04', '2026-06~07', '2026-08~10'];
  const ST = { o: ['var(--soft2)', 'var(--soft)'], s: [NEW, 'var(--gs)'], r: [BLUE, 'var(--bs)'], c: ['var(--soft2)', 'none'] };
  const nd = (c, r, name, sub, k) => { const x = C[c], y = RY[r]; return B(x, y, W, H, ST[k][0], ST[k][1], 10) + T(x + W / 2, y + 25, name, { z: 20, b: 800 }) + T(x + W / 2, y + 49, sub, { z: 17, b: 500, c: 'mute' }); };
  let s = RL.map((r, i) => T(0, RY[i] + 36, r, { a: 'start', z: 18, b: 700, c: 'mute' })).join('') + T(0, CY + 33, '2026 cand.', { a: 'start', z: 18, b: 700, c: 'mute' });
  s += [['B', 0, 'OpenThoughts-Agent v1', 'NL2Bash SFT · RL', 'o'], ['D', 0, 'Nemotron 3 Nano', 'first open recipe', 'o'],
    ['A', 1, 'Endless Terminals', 'fully automatic', 'o'], ['D', 1, 'Nemotron-Terminal', 'data-conversion corpus', 'o'], ['E', 1, 'CLI-Gym', 'env inversion', 'o'],
    ['A', 2, 'Tmax', 'verifier audit · repair', 's'], ['B', 2, 'SETA', 'real Qs · pass-rate evolution', 's'], ['C', 2, 'OpenThoughts-Agent', 'controlled source tests', 's'], ['D', 2, 'CLI-Universe', 'strict F2P', 's'],
    ['A', 3, 'AutoEnvScaling', 'learner-adaptive envs', 'r'], ['D', 3, 'RST', 'recursive growth · long tasks', 'r'], ['E', 3, 'Terminal-Universe', 'trajectory inversion', 'r']].map((a) => nd.apply(null, a)).join('');
  s += [['Environment Evolution', 'off-policy env evolution'], ['Recursive Task Evolution', 'skill · state grafting'], ['FACET', 'consistency via container state'], ['Meta-Task', 'synthesis itself as a task'], ['TEV', 'dense progress reward']]
    .map((c, i) => B(110 + i * 314, CY, 300, 50, ST.c[0], ST.c[1], 10, 1) + T(260 + i * 314, CY + 22, c[0], { z: 19, b: 800, c: 'mute' }) + T(260 + i * 314, CY + 43, c[1], { z: 16, b: 500, c: 'mute' })).join('');
  const opt = (x, y, t) => T(x, y, t, { z: 17, b: 500, c: 'mute' });
  s += opt(575, 156, 'TermiGen (2026-02)') + opt(875, 156, 'SkillSynth · Terminal Wrench (2026-04)') + opt(590, 378, 'Terminal-Lego (2026-06)');
  const E = (x1, y1, x2, y2, c) => AR(x1, y1, x2, y2, c, 2.5);
  /* 화살표 라벨: 줄 배열을 20px 간격으로 쓴다 */
  const lab = (x, y, lines, a) => lines.map((t, i) => T(x, y + i * 20, t, { a, z: 16, b: 600 })).join('');
  const e = E(1175, H, 1175, RY[1] - 2, 'var(--mute)') + lab(1190, 84, ['source: external · top data strategies closed', '(Nemotron-Terminal does not cite Nano)'], 'start')
    + E(230, RY[1] + H, 230, RY[2] - 2, NEW) + lab(218, 216, ['tasks are easy:', 'Gemini-3-Flash pass@1 92%'], 'end')
    + E(350, RY[1] + H, 575, RY[2] - 2, NEW) + lab(560, 214, ['LLM-made from scratch ·', 'weak real grounding'], 'start')
    + E(1090, RY[1] + H, 950, RY[2] - 2, NEW) + lab(1000, 206, ['targets one benchmark', '(TB 2.0)'], 'end')
    + E(1250, RY[1] + H, 1250, RY[2] - 2, NEW) + lab(1265, 210, ['synthetic tests without oracle ·', 'weak per-task guarantees'], 'start')
    + E(275, RY[2] + H, 275, RY[3] - 2, BLUE) + lab(290, 372, ['fixed before training,', 'cannot track learners'], 'start')
    + E(1175, RY[2] + H, 1175, RY[3] - 2, BLUE) + lab(1160, 370, ['source: belief · direct generation', 'misaligns the four artifacts; human', 'long tasks cost $100s–1,000s each'], 'end')
    + E(1550, RY[1] + H, 1550, RY[3] - 2, BLUE) + lab(1535, 300, ['every task is a repair task ·', 'tied to source repos', '+ synthetic branch:', 'workspaces small and clean'], 'end');
  const LG = [['o', 'Origin · early'], ['s', 'Verify · source'], ['r', 'Dynamic environments'], ['c', '2026 cand. (open problems)']];
  const lg = LG.map((g, i) => { const x = (i % 2) * 220, y = Math.floor(i / 2) * 38; return B(x, y, 28, 24, ST[g[0]][0], ST[g[0]][1], 6, g[0] === 'c') + T(x + 38, y + 19, g[1], { a: 'start', z: 17, b: 600 }); }).join('')
    + T(0, 98, 'Gray text: datasets without their own slide', { a: 'start', z: 17, b: 600, c: 'mute' });
  slides.push({ part: 'p1', sub: 'Lineage map', title: 'From three early-2026 origins came\nverify-source and **dynamic branches**', short: 'Lineage map',
    cues: [cue('How to read', 'Labels are the remaining limits of the earlier dataset; "source:" means the problem came from outside or from a belief')],
    foot: foot('Label sources: Tmax Appendix B.1 · Table 1, SETA §2, OpenThoughts-Agent abstract, CLI-Universe §2, AutoEnvScaling §1, RST abstract · §1, Terminal-Universe §1. Non-citation of Nano per Nemotron-Terminal references.'),
    body: svg(1340, 196, 460, 110, G(.1, lg)) + svg(120, 330, 1680, 620, G(.15, s) + G(.3, e)) });
}
/* 차별점 축 */
{
  const axCard = (x, w, i, def, ex, rival, d) => cardS({ x, y: 352, w, h: 588, d, head: AXN[i] },
    sv(30, 84, w - 60, 50, axStrip(0, 0, [i])) + inner(30, 146, w - 60, 21, def, 'b7')
    + '<div class="abs" style="left:30px;right:30px;top:216px;height:206px;border-radius:12px;background:var(--soft)"></div>' + inner(52, 232, w - 104, 19, ex, 'b5')
    + inner(30, 444, w - 60, 19, rival, 'b5 m'));
  slides.push({ part: 'p1', sub: 'Axes ① Task side', short: 'Axes: task',
    title: 'Three task-side axes are source, consistency\nof the four artifacts **and verifier strength**',
    cues: [cue('Reading the axis band', 'The five-cell band at the top right of each data slide shows the five axes of this and the next slide; only the axes that dataset dug into are green')],
    foot: foot('Terminal Wrench, 2026, arXiv:2604.17596 (audit data, not training data).'),
    body: axCard(120, 540, 0, 'Where does a task start?', '<b>Taxonomy combos</b>: domain × skill<br><b>Data conversion</b>: math · code · SWE problems<br><b>Real questions</b>: Stack Overflow etc.<br><b>Agent trajectories</b>: rebuilt from stored runs', 'Where they compete: matching real work distributions at scale', .2)
      + axCard(690, 540, 1, 'Do the four artifacts share the same assumptions?', 'If the instruction counts ERROR only but the verifier wants ERROR + WARN, they disagree', 'Where they compete: one loop of generation and execution inside the container', .32)
      + axCard(1260, 540, 2, 'Does it block wrong solutions and pass right ones?', 'no-op · oracle tests<br>strict fail-to-pass<br>diverse verifier types · repair of weak verifiers', 'Evidence: Terminal Wrench collected 331 reward-hackable environments and 3,632 exploit trajectories', .44) });
  slides.push({ part: 'p1', sub: 'Axes ② Training side', short: 'Axes: level · length',
    title: 'Two training-side axes are difficulty\nfitted to the learner **and task length**',
    cues: [],
    foot: foot('Example box contents are illustrative.'),
    body: axCard(120, 825, 3, 'Is the task neither too easy nor impossible for the learner?', '<b>Fixed difficulty axes</b>: set in advance by command count · tool types<br><b>Pass-rate evolution</b>: harder if easy, easier if unsolved<br><b>Reward band</b>: keep only envs with mid average solver reward', 'Where they compete: keeping the fit as the learner grows', .2)
      + axCard(975, 825, 4, 'How many commands and lines make up a solution?', 'A one-line grep task<br>→ tasks of hundreds of commands: hourly aggregation · reports · service restarts', 'Where they compete: from tens to hundreds of commands', .32) });
}

mapSlide(PMAPCFG, 'p1', 0, 'Terminal datasets changed different pipeline cells,\nfrom **task sources to environments and checks**', 'Pipeline map');

/* ---------- PART 2 출발점 ---------- */
mapSlide(PMAPCFG, 'p2', 2, 'The origin data began mass-producing tasks by\n**generating, converting and inverting**', 'Origin map');
/* 논문마다 첫 장(변화 장)의 위쪽 띠에 ① 막힌 점과 ② 핵심 통찰, 마지막 장에 ④ 근거(조건 포함)와 ⑤ 남은 한계를 둔다 */
chg({ part: 'p2', sub: 'Endless Terminals: what changed', short: 'Endless change', ax: [0, 2],
  title: 'Endless Terminals had an LLM generate\n**tasks humans used to write**',
  why: 'Terminal benchmarks are for evaluation, with a few hundred tasks at most. OpenThoughts-Agent v1’s NL2Bash-based RL data gave no gain on Terminal-Bench 2.0',
  key: 'The bottleneck was seen as environments, not algorithms: with more verifiable environments, vanilla PPO and binary rewards suffice to learn',
  head: 'How to mass-produce terminal tasks for training?',
  left: ['Source: Terminal-Bench tasks (eval only)', ln(22, 60, 640, 21, '<b>Env · solution · tests</b>: written by human experts', 'b5') + ln(22, 116, 640, 21, '<b>Use</b>: evaluation reference', 'b5')
    + ln(22, 220, 640, 21, 'Too few to train on, and training contaminates eval', 'b8 am')],
  op: 'Human-written → four-stage auto pipeline',
  right: ['Endless Terminals task', ln(22, 60, 660, 20, '<b>Text</b>: LLM-made from category · complexity · scenario', 'b5') + ln(22, 112, 660, 20, '<b>Container</b>: built and checked by the LLM', 'b5')
    + ln(22, 164, 660, 20, '<b>Completion tests</b>: LLM-generated', 'b5') + ln(22, 244, 660, 20, 'Only tasks passing a solvability filter go to RL', 'b8 g')],
  foot: foot(pp('et') + ' Abstract · §1 · §2 · §5. Sample content is illustrative.') });
{
  const tb = mtab([['Start model', 'dev before → after', 'TB 2.0 before → after'], ['Llama-3.2-3B', '4.0 → 18.2', '0.0 → 2.2'], ['Qwen2.5-7B', '10.7 → 53.3', '2.2 → 3.4'], ['Qwen3-8B-openthinker-sft', '42.6 → 59.0', '1.1 → 6.7']], [0, 330, 590], 920, (i, j) => j === 2);
  slides.push({ part: 'p2', sub: 'Endless Terminals: build', short: 'Endless build', ax: [0, 2],
    title: 'Eval tasks numbered only hundreds; auto-generation\nlifted **TB 2.0 for all three models**',
    cues: [],
    foot: foot(pp('et') + ' Abstract · §3 · §5 · §6 · Figure 3. TB 2.0 after-training values are 5-run averages. In Tmax (arXiv:2606.23321) Table 2, RL of Qwen3.5-9B on this data with the same recipe lifts TB 2.1 from 20.5 to 28.4.'),
    body: flowCard([['Generate task descriptions', 'file ops · logs · data processing · scripting · DB'], ['Build · check container environment', '', 1], ['Generate completion tests', '', 1], ['o3 pass@16 solvability filter', '3,255 tasks · about half the candidates dropped']])
      + proof(800, '④ No controlled comparison: vanilla PPO · binary reward', sv(40, 84, 920, 210, tb)
        + inner(40, 296, 920, 19, 'Training with 16 turns. The paper reports these as "substantial gains" and "Gains transfer". No experiment compares other data at the same model · budget', 'b5 m'))
      + tail5(768, 172, 'The o3 pass@16 filter caps difficulty, so tasks frontier models cannot solve are never made, and tasks resemble contest problems more than real users’ vague requests. Tmax later measured these tasks as easy (Gemini-3-Flash-Preview pass@1 92%), and SETA found weak real-world grounding',
        'before scaling auto-generated tasks, check transfer on a human-made held-out benchmark') });
}
{
  const hl = (y, t, c) => ln(22, y, 660, 19, t, c || 'b5');
  chg({ part: 'p2', sub: 'CLI-Gym: what changed', short: 'CLI-Gym change', ax: [0],
    title: 'CLI-Gym replaced code-task conversion\nwith **repair tasks on broken envs**',
    why: 'Environment tasks (dependencies, config) exist only as 80 (1.0) · 89 (2.0) human-written Terminal-Bench tasks, and even 100B+ LLMs score under 40% (over 70% on SWE-bench). Unlike code, environments have no PR-like history',
    key: 'A Dockerfile is a command sequence on a base image, shaped like an agent’s action sequence. Reversing it creates a history in which a working environment breaks',
    head: 'How to make env-centric tasks (dependencies, system)?',
    left: ['Earlier way: convert code tasks to terminal', ln(22, 60, 640, 20, '<b>Instruction</b>: "Write solve.py to pass the tests"', 'b5') + ln(22, 116, 640, 20, '<b>Environment</b>: healthy from the start', 'b5')
      + ln(22, 220, 640, 21, 'Broken dependencies or system config never appear', 'b8 am')],
    op: 'Reverse a healthy env’s history (environment inversion)', metric: 'TB 1.0, same 32B', B: [22.1, '22.1 (SWE 48K)'], A: [32.4, '32.4 (291)'], keep: 'Qwen3-32B · Terminal-Bench 1.0 (data sizes differ)', labs: ['Before', 'After', 'Changed', 'Held fixed'], labs5: ['① Where it was stuck', '② Key insight'],
    right: ['CLI-Gym task', hl(60, '<b>Healthy env</b>: import numpy works') + hl(104, '<b>Agent reverses history</b>: shared library to an old state') + code(22, 148, 660, ['ImportError: libopenblas.so.0: cannot open shared object file'], 18)
      + hl(222, '<b>Instruction</b>: "import numpy fails. Repair the environment"') + hl(276, 'Error state + message bundled as a repair task', 'b8 g')],
    foot: foot(pp('gym') + ' §1 · Table 1 · §4.3 Table 4. Library and error message are illustrative. Bars: same values as the build slide; the Before bar is 48K SWE trajectories, not converted code tasks. Bars start at 0.') });
}
{
  const bars = vbars([['base', 10.3, 'var(--soft2)', '10.3'], ['SWE traj. 48K', 22.1, 'var(--soft2)', '22.1'], ['CLI-Gym 291', 32.4, NEW, '32.4', 'g'], ['Both', 38.9, 'var(--soft2)', '38.9']], 0, 4, 40, 225, 150, 186);
  slides.push({ part: 'p2', sub: 'CLI-Gym: build', short: 'CLI-Gym build', ax: [0],
    title: 'Only 89 env tasks; breaking envs in reverse,\n**291 trajectories lifted 10.3 to 32.4**',
    cues: [],
    foot: foot(pp('gym') + ' Abstract · §4.1 · §4.3 Table 4 · Table 5 · §4.4. Table 5: without SWE pretraining, 417 unfiltered trajectories (33.8) beat 291 filtered (32.4). Same-recipe RL in Tmax (arXiv:2606.23321) Table 2 (Qwen3.5-9B): TB Lite 61.6 · TB 2.1 24.6, 5th · 9th of 13.'),
    body: flowCard([['Healthy environment and its history (Dockerfile)', ''], ['Agent reverses history with execution feedback', 'finds an earlier state with runtime errors', 1], ['Error state + message as a task', '1,655 env-centric tasks', 1], ['Tests that confirm the repair', '']])
      + proof(800, '④ Controlled comparison: Qwen3-32B · TB 1.0, data only', sv(40, 72, 920, 270, bars)
        + inner(40, 318, 920, 18, 'OpenHands · pass@1. Fixing 100 trajectories and adding only source repos raises scores monotonically (numbers only in a figure). headline: LiberCoder-235B TB 1.0 46.1 · TB 2.0 31.0', 'b5 m'))
      + tail5(768, 172, 'The paper has no limitations section. The text says gaming · scientific computing tasks are not covered and that more exploration after training easily exceeds 128k context. Terminal-Universe later noted every task is a repair task tied to source repos, and in Tmax’s same-recipe RL it collapsed late in training',
        'mix in environment-inversion tasks when dependency · system repair skills are needed') });
}
chg({ part: 'p2', sub: 'Nemotron-Terminal: what changed', short: 'NT change', ax: [0],
  title: 'Nemotron-Terminal turned a math problem\ninto **an answer-to-file instruction**',
  why: 'Top terminal agents’ data strategies are closed. Existing adapters inherit structural assumptions of sources not built for sequential interaction, and multi-agent generation is hard to scale. Base Qwen3-32B scores 3.4% on TB 2.0',
  key: 'Coarse-to-fine: convert existing data with adapters for breadth, then target gaps with skill-based synthesis; this combination was seen to set quality',
  head: 'How to use existing math · code · SWE data as terminal tasks?',
  left: ['Source: an existing math SFT problem', ln(22, 60, 640, 21, '<b>Problem</b>: "Sum of multiples of 3 from 1 to 100?"', 'b5') + ln(22, 116, 640, 21, '<b>Answer</b>: 1683', 'b5')
    + ln(22, 220, 640, 21, 'One-turn Q&A, no shell, no files', 'b8 am')],
  op: 'Dataset adapter: append an answer-file instruction (no LLM, no tests)',
  right: ['Nemotron-Terminal task', code(22, 60, 660, ['Instruction: Sum of multiples of 3 from 1 to 100?', '+ Place your final answer in /app/solution.txt'], 18)
    + code(22, 170, 660, ['tests/: none', '(the source data provides prompts only)'], 18)
    + ln(22, 284, 660, 20, 'The agent runs a script in the shell and writes the answer', 'b8 g')],
  foot: foot(pp('nt') + ' Abstract · §1 · §4.1.2 · Appendix A.2 Fig. 8 · Table 1. Problem is illustrative. pytest tasks come from seed-based synthesis (§4.2.1).') });
/* 통념 반례 장: oracle 없는 합성 과제에서는 성공 궤적만 남기면 손해 */
{
  const bars = vbars([['Unfiltered', 12.4, NEW, '12.4%', 'g'], ['Completed only', 6.74, 'var(--soft2)', '6.74%'], ['Successful only', 5.06, SUB, '5.06%', 'amber']], 0, 17, 60, 260, 180, 250);
  const n3 = (x, t) => T(x, 318, t, { z: 17, b: 500, c: 'mute' });
  slides.push({ part: 'p2', sub: 'Nemotron-Terminal: counterexample', short: 'NT counterexample',
    title: 'Belief: keep only successful SFT trajectories →\non synthetic tasks, **unfiltered is 2.4×**',
    cues: [],
    foot: foot(pp('nt') + ' §4.2.3 · §5.4 Table 7 · CLI-Universe, 2026, arXiv:2606.22883 Table 2(a). 2.4× ≈ 12.4 / 5.06. About 3× ≈ 264,207 / 83,448.'),
    body: cardS({ x: 120, y: 352, w: 880, h: 588, d: .2, cls: 'gl', head: '④ Controlled comparison: Qwen3-8B SFT, filter only' }, sv(40, 80, 800, 340, bars + n3(150, '264,207') + n3(410, '104,603') + n3(670, '83,448'))
        + inner(40, 440, 800, 19, '<b class="g">So,</b> do not fix a default trajectory filter; choose it by a controlled test against no filter', 'b5'))
      + cardS({ x: 1020, y: 352, w: 780, h: 588, d: .35, head: 'Paper’s explanation and caveats' },
        inner(36, 84, 708, 19, '<b>Explanation 1</b>: strict filters discard over half of the usable training data', 'b5')
        + inner(36, 150, 708, 19, '<b>Explanation 2</b>: failed trajectories are also supervision, showing real error states and recovery patterns', 'b5')
        + inner(36, 230, 708, 19, '<b>Caveat</b>: the filter also cuts samples about 3×, so this is not a pure control. Synthetic tasks have no oracle solution and are judged only by LLM-written pytest', 'b5 m')
        + inner(36, 340, 708, 19, '<b>Opposite result</b>: in CLI-Universe, whose tests are checked with reference solutions and fail-to-pass, 6k successful trajectories (33.4) beat all 10k (28.2)', 'b5 m')
        + inner(36, 450, 708, 19, '<b>Reading (not the paper’s words)</b>: with untrusted tests a success filter can hurt; with verified tests the direction flips', 'b5 m')) });
}
{
  const tb = mtab([['Training data', 'Samples', 'TB 2.0'], ['Math adapter only', '162,692', '5.39'], ['Code adapter only', '31,960', '6.29'], ['SWE adapter only', '31,661', '7.02'], ['All three adapters', '226,313', '9.66']], [0, 420, 640], 920, (i) => i === 4);
  slides.push({ part: 'p2', sub: 'Nemotron-Terminal: build', short: 'NT build', ax: [0],
    title: 'With data strategies closed, mixing conversion and\nsynthesis: **all adapters top at 9.66**',
    cues: [],
    foot: foot(pp('nt') + ' §4.2.3 · §4.4 · §5.3 Table 5 · §6 · ' + ref('dataset card nvidia/Nemotron-Terminal-Corpus', 'https://huggingface.co/datasets/nvidia/Nemotron-Terminal-Corpus') + '. 490,520 = adapter 226,313 + synthetic 264,207. Seed-based synthesis is absent from the §6 release list and the HF card.'),
    body: flowCard([['Convert existing data with adapters', 'math · code · SWE 226,313'], ['Seed · skill-based synthesis', '124,366 + 139,841 · LLM writes pytest', 1], ['Remove 14-gram overlap with TB 2.0', ''], ['SFT 490,520 (366,154 rows on HF)', '']])
      + proof(800, '④ Controlled comparison: Qwen3-8B SFT, source mix only', sv(40, 78, 920, 240, tb)
        + inner(40, 334, 920, 18, 'Synthetic too: seed 6.18 · skill 12.4 · combined 12.4, with less variance when combined. headline: Nemotron-Terminal-32B TB 2.0 3.4% → 27.4%', 'b5 m'))
      + tail5(768, 172, 'Synthetic tasks get no oracle solution, so LLM-written pytest is never checked. No RL was run, and the 124,366 seed-based items are closed. CLI-Universe later called per-task guarantees of such taxonomy generation weak, and OpenThoughts-Agent said it targets one benchmark',
        'without terminal-specific data, start by porting existing SFT data through adapters') });
}

/* ---------- PART 3 검증 · 원천 ---------- */
mapSlide(PMAPCFG, 'p3', 3, 'The verify-and-source branch firmed up\n**task design and test checks**, and chose sources', 'Verify map');
chg({ part: 'p3', sub: 'CLI-Universe: what changed', short: 'CLI-U change', ax: [1, 2],
  title: 'CLI-Universe replaced repurposed artifacts\nwith **grounded design + strict F2P**',
  why: 'Earlier synthesis repurposes surface material (repos · docs · execution traces) into tasks, with vague instructions, shallow paths and weak tests: more tasks, not better ones. The paper gives no defect-rate figures',
  key: 'Learning-signal density is set not by task count but by whether each task is grounded in real technical material and strictly verified by execution',
  head: 'How to avoid vague instructions and weak tests?',
  left: ['Earlier: surface artifacts as tasks', ln(22, 60, 640, 20, '<b>Instruction</b>: "Analyze the logs"', 'b5') + code(22, 104, 640, ['assert os.path.exists("/out/count.txt")'], 18)],
  op: 'Taxonomy combos + grounding + multi-stage execution checks', metric: 'TB 2.0, same 32B', B: [28.9, '28.9 (Nemotron)'], A: [33.4, '33.4'], keep: 'Qwen3-32B · 6k trajectories per source', labs: ['Before', 'After', 'Changed', 'Held fixed'], labs5: ['① Where it was stuck', '② Key insight'],
  right: ['CLI-Universe task', ln(22, 60, 660, 19, '<b>Combo</b>: log ops × text processing × aggregation × observability', 'b5') + ln(22, 108, 660, 19, '<b>Grounding</b>: instruction · conditions from real tech docs', 'b5')
    + ln(22, 156, 660, 19, 'Rubric gates for tests · hint-condition filter', 'b5')
    + ln(22, 236, 660, 20, 'strict F2P: fails at start, passes after the solution', 'b8 g')],
  foot: foot(pp('cu') + ' Abstract · §1 · §4.3.2 Fig. 3(c). Taxonomy values and instruction are illustrative. Bars: same values as the build slide; the Before bar is Nemotron-Terminal trajectories. Bars start at 0.') });
{
  const bars = vbars([['base', 3.4, 'var(--soft2)', '3.4'], ['TerminalTraj', 18.0, 'var(--soft2)', '18.0'], ['Nemotron', 28.9, 'var(--soft2)', '28.9'], ['CLI-Universe', 33.4, NEW, '33.4', 'g']], 0, 4.2, 40, 225, 150, 176);
  slides.push({ part: 'p3', sub: 'CLI-Universe: build', short: 'CLI-U build', ax: [1, 2],
    title: 'Repurposed tasks had weak tests; dropping 2/3 of\ncandidates, **4.5 above Nemotron at 6k**',
    cues: [],
    foot: foot(pp('cu') + ' Abstract · §3.1 · §4.2.1 Fig. 3(a) · §4.2.2 Table 2(a) · §4.3.2 Fig. 3(c) · §6. 4.5 = 33.4 − 28.9. Fig. 3(c) compares equal amounts, unlike Table 1’s released-model score (Nemotron-Terminal-32B 27.4). About 1/3 kept = 33.6% end-to-end survival.'),
    body: flowCard([['Generate candidates from taxonomy combos', 'domain · skill type · capability · engineering pillar'], ['evidence-guided deep research', 'grounded in real technical material', 1], ['Build Docker environment', ''], ['Multi-stage execution checks', 'rubric gates · hint filter · strict F2P', 1]])
      + proof(800, '④ Controlled comparison: 32B, 6k per source (TB 2.0)', sv(40, 70, 920, 250, bars)
        + inner(40, 306, 920, 18, 'Ablation (1k tasks): full 26.7 → no asset strategy 20.5 · no query rubric 23.3 · no test rubric 22.8. 6k successful trajectories 33.4 vs all 10k 28.2', 'b5 m'))
      + tail5(768, 172, 'An LLM agent makes ideas · environments · solutions · tests, so quality is capped by that model; RL and larger base models were not tested, and the data is only 6k trajectories. The later RST cites CLI-Universe only as related work',
        'compare synthesis pipelines by survival rate and student scores, not generated volume') });
}
chg({ part: 'p3', sub: 'Tmax: what changed', short: 'Tmax change', ax: [3, 2],
  title: 'Tmax put difficulty axes and verifier\n**types into the generation prompt**',
  why: 'Academic terminal RL is rare due to hard benchmarks, scarce data and no simple baseline recipe. Existing data is easy (Endless Terminals: Gemini-3-Flash-Preview pass@1 92%), and tasks split into all-solved or never-solved',
  key: 'RL signal comes from explicitly calibrating difficulty, widening verifier types and repairing weak verifiers',
  head: 'How to deliberately spread difficulty and check types?',
  left: ['Endless Terminals task', ln(22, 60, 640, 21, '<b>Generation</b>: description → container → completion tests', 'b5') + ln(22, 116, 640, 21, '<b>Sampling</b>: category · complexity level · scenario', 'b5')
    + ln(22, 220, 640, 21, 'Mostly file manipulation, easy for current models', 'b8 am')],
  op: 'Sample difficulty · persona · verifier · fixture per task', metric: 'TB 2.1, same 9B RL', B: [28.4, '28.4 (Endless)'], A: [29.6, '29.6'], keep: 'Qwen3.5-9B · same RL recipe (20.5 before RL)', labs: ['Before', 'After', 'Changed', 'Held fixed'], labs5: ['① Where it was stuck', '② Key insight'],
  right: ['Tmax task spec', code(22, 56, 660, ['task complexity: workflow of tens of commands', 'command complexity: bash + code + system services', 'persona: incident-response SRE', 'verifier: metric_threshold', 'fixture: multi_service_compose'], 18)
    + ln(22, 280, 660, 20, 'Build tasks from the spec; repair weak verifiers via audit', 'b8 g')],
  foot: foot(pp('tm') + ' Abstract · §3.1 · Table 1 · Appendix B.1. Persona and spec combination are illustrative; verifier · fixture names are the paper’s. Bars: §4.2 Table 2, Endless Terminals vs Tmax-13k (values in the Endless build-slide note and the Tmax build slide). Bars start at 0.') });
{
  const au = hbar(0, 10, 230, 300, 'Weak verifier', .764, '76.4%', SUB, 0) + hbar(0, 76, 230, 300, 'Answer leak at start', .109, '10.9%', SUB, 0);
  const tb = mtab([['Qwen3.5-9B RL data', 'TB Lite', 'TB 2.1'], ['base (before RL)', '49.4', '20.5'], ['Tasks before repair', '59.8', '27.3'], ['After repair: Tmax-13k', '65.6', '29.6']], [0, 480, 700], 920, (i) => i === 3);
  slides.push({ part: 'p3', sub: 'Tmax: build', short: 'Tmax build', ax: [3, 2],
    title: 'Tasks were easy; calibrating difficulty and fixing\nverifiers lifted **TB Lite to 65.6**',
    cues: [],
    foot: foot(pp('tm') + ' §3.1 · §4.2 Table 2 · §5 Table 6 · Table 10 · Appendix A · G.1. 76.4% = 11,160 / 14,601. Best 9B model TB 2.0 33%. SFT 16.5K trajectories (8K successful) used only for Qwen3-8B.'),
    body: cardS({ x: 120, y: 352, w: 660, h: 400, d: .2, head: 'LM judge audit (initial 14,601 tasks)' }, sv(30, 90, 600, 140, au)
        + inner(30, 250, 600, 19, 'Fixing weak-verifier · leak tasks left 13,565 tasks (Tmax-13k)', 'b5 m'))
      + proof(800, '④ Controlled comparison: Qwen3.5-9B · same RL, data only', sv(40, 84, 920, 200, tb)
        + inner(40, 296, 920, 18, 'In Table 2, against 12 open RL datasets with the same recipe, it is also top on both metrics', 'b5 m'))
      + tail5(768, 172, 'Fully synthetic, so it needs a strong generator; large-codebase tasks are hard to make, and running many isolated containers stays costly. That the pool is built once and frozen before training was pointed out by the later AutoEnvScaling, not the paper',
        'make a verifier-strength audit a required step after generation in new synthesis pipelines') });
}
chg({ part: 'p3', sub: 'OpenThoughts-Agent: what changed', short: 'OTA change', ax: [0],
  title: 'OpenThoughts-Agent replaced the single NL2Bash\nsource with **a tested source mix**',
  why: 'Open agent data (SWE-Smith, SERA, Nemotron-Terminal) targets one benchmark each, so no recipe for generalizing across agent tasks is known. The project’s v1 compared 15 generation methods, but the RL gain was about 2% on dev',
  key: 'Instruction (task) choice matters most for SFT data quality, and the top-benchmark model is not the best teacher',
  head: 'How to pick good task sources by experiment?',
  left: ['OpenThoughts-Agent v1 (2025-12)', ln(22, 60, 640, 20, '<b>SFT</b>: ~15,000 NL2Bash · InferredBugs trajectories', 'b5')
    + ln(22, 112, 640, 20, '<b>RL</b>: ~700 NL2Bash variant tasks', 'b5')],
  op: 'Rank 95 generation strategies on 3 benchmarks',
  right: ['OpenThoughts-Agent (main)', ln(22, 60, 660, 20, '<b>1st</b> swe-smith', 'b5') + ln(22, 108, 660, 20, '<b>2nd · 3rd</b> StackExchange superuser · tezos', 'b5') + ln(22, 156, 660, 20, '<b>4th</b> issue-tasks', 'b5')
    + ln(22, 236, 660, 20, 'Mix the top 4; trajectories from a GLM-4.7-AWQ teacher', 'b8 g')],
  foot: foot(pp('ota') + ' Abstract · §1 · §3.1 · v1 per ' + ref('OpenThoughts-Agent blog', 'https://www.openthoughts.ai/blog/agent') + ' 2025-12-05. v1 RL tasks: GPT-5 Mini variants, minus those GPT-5-Codex scored 0 on.') });
/* 통념 반례 장: benchmark 최고 모델이 최고 teacher가 아니다 */
{
  const bars = vbars([['GLM 4.7 AWQ', 8.61, NEW, '8.61', 'g'], ['Kimi K2.5', 8.24, 'var(--soft2)', '8.24'], ['GLM 5', 7.50, 'var(--soft2)', '7.50'], ['GLM 4.6 AWQ', 6.37, 'var(--soft2)', '6.37'], ['GPT-5.3-Codex', 3.75, SUB, '3.75', 'amber']], 0, 26, 30, 165, 120, 270);
  slides.push({ part: 'p3', sub: 'OpenThoughts-Agent: counterexample', short: 'OTA counterexample',
    title: 'Belief: the top TB model is the best teacher →\non the same tasks **the top model ranks last**',
    cues: [],
    foot: foot(pp('ota') + ' §3.5 · Table 6 · ' + ref('OpenThoughts-Agent v1 blog', 'https://www.openthoughts.ai/blog/agent') + ' 2025-12-05. About 5 points = 8.61 − 3.75 = 4.86 (Table 6 caption "~5pp"). Terminal-Lego (2026, arXiv:2606.03461) also found DeepSeek-V3.2 a better teacher than higher-TB Claude Opus 4.6 (15.3k trajectories; not checked against the paper in this deck).'),
    body: cardS({ x: 120, y: 352, w: 980, h: 588, d: .2, cls: 'gl', head: '④ Controlled comparison: 8B · 10K tasks, teacher only' }, sv(40, 80, 900, 340, bars)
        + inner(40, 460, 900, 19, '<b class="g">So,</b> pick teachers by the student’s score after training on their trajectories, not by benchmark score', 'b5'))
      + cardS({ x: 1120, y: 352, w: 680, h: 588, d: .35, head: 'Conditions and caveats' },
        inner(36, 84, 608, 19, 'The paper notes GLM 4.7 is older than Kimi K2.5 and lower on TB, yet the best teacher', 'b5')
        + inner(36, 190, 608, 19, 'Ranks use the normalized mean of three benchmarks. By raw mean, Kimi K2.5 (18.59) is slightly above GLM 4.7 (18.16)', 'b5 m')
        + inner(36, 296, 608, 19, 'The project’s v1 blog (2025-12) had already reported no gain from GPT-family teachers and nearly 2× from GLM-4.6', 'b5 m')
        + inner(36, 402, 608, 19, 'Results from one student model (Qwen3-8B) and one task mix', 'b5 m')) });
}
{
  const bars = hbar(0, 10, 200, 520, 'Worst strategy', 0.4 / 12, '0.4%', 'var(--soft2)') + hbar(0, 66, 200, 520, 'Best strategy', 10.9 / 12, '10.9%', NEW, 1);
  slides.push({ part: 'p3', sub: 'OpenThoughts-Agent: build', short: 'OTA build', ax: [0],
    title: 'Comparing 95 sources instead of one target, source\nalone split scores **0.4% vs 10.9%**',
    cues: [],
    foot: foot(pp('ota') + ' Abstract · §3 · §3.1 · §3.4 · §3.6 · §4 · §6 · Appendix A.3. 10.9% is 2nd-ranked stackexchange-superuser (1st swe-smith ranks by mean z-score over three benchmarks; TB 2.0 6.37). Bars scaled to 12% at full length.'),
    body: flowCard([['Compare 95 task generation strategies', 'fixed Qwen3-8B · 10K · GLM-4.7-AWQ'], ['Mix top-4 sources', 'swe-smith · superuser · tezos · issue-tasks', 1], ['Filter tasks by GPT-5 response length', 'largest of tested filters, ~+3pp'], ['Drop trajectories under 5 turns → 100K', 'terminus-2 harness', 1]])
      + proof(800, '④ Controlled comparison: 8B · 10K, source only (TB 2.0)', sv(40, 84, 920, 120, bars)
        + inner(40, 216, 920, 18, 'Same teacher. The 5+ turn filter gives +3.5pp over random on average even at matched 145M tokens (TB 2.0 +3.8pp)', 'b5 m')
        + inner(40, 284, 920, 18, 'headline: Qwen3-32B SFT on 100K averages 44.8% over 7 benchmarks (Nemotron-Terminal-32B 40.9%)', 'b5 m'))
      + tail5(768, 172, 'RL ran only on 8B for compute reasons, base models were not varied, and scale beyond 100K was not tested. More rollouts on the same tasks plateau between 31.6K and 100K, so task-description diversity is the bottleneck (Tezos has 997 unique tasks)',
        'pick task sources by small controlled tests at the same model · teacher · scale before scaling generation') });
}
chg({ part: 'p3', sub: 'SETA: what changed', short: 'SETA change', ax: [0, 3],
  title: 'SETA turned real human questions\ninto **verified RL environments**',
  why: 'Terminal tasks lack natural grounding like SWE-bench PRs · issues, and existing synthesis leans less on human-verified sources and has no difficulty control. Prior 8B RL: Endless Terminals 6.7%, OpenThoughts-Agent v1 4.9%',
  key: 'GRPO needs reward variance within groups, so environments grounded in real sources should keep shifting with the learner’s pass rate',
  head: 'How to get tasks resembling real work?',
  left: ['Source: a Unix &amp; Linux StackExchange question', ln(22, 60, 640, 20, '<b>Question</b>: "How do I count only lines with ERROR in a log?"', 'b5') + code(22, 108, 640, ['Accepted answer: grep -c ERROR app.log'], 18)
    + ln(22, 220, 640, 21, 'No environment to run, no test to judge', 'b8 am')],
  op: 'Q → env · instruction · tests (Synth) + no-op · oracle',
  right: ['SETA environment', ln(22, 56, 660, 20, '<b>Dockerfile</b>: creates app.log', 'b5') + ln(22, 100, 660, 20, '<b>Instruction</b> · <b>tests</b>: check the count.txt value', 'b5')
    + ln(22, 150, 660, 20, '<b>no-op</b>: 0 tests pass with no action', 'b8 g') + ln(22, 194, 660, 20, '<b>oracle</b>: the reference passes every test', 'b8 g')
    + ln(22, 254, 660, 19, 'If all rollouts fail, a judge agent labels it "too hard" or "design flaw"', 'b5 m')],
  foot: foot(pp('seta') + ' §1 · §2 · §3.2 · Table 3. Question and environment content are illustrative.') });
{
  const ops = [['pass rate', 'Evol operator'], ['above 0.5 (easy)', 'harder'], ['above 0, up to 0.5', 'switch domain · tool'], ['0 (unsolved)', 'easier']];
  const tb = ops.map((r, i) => (i ? L(0, i * 50 + 4, 600, i * 50 + 4) : '') + T(10, i * 50 + 36, r[0], { a: 'start', z: 19, b: i ? 600 : 700, c: i ? 'ink' : 'mute' }) + T(330, i * 50 + 36, r[1], { a: 'start', z: 19, b: 700, c: i ? 'g' : 'mute' })).join('');
  const W0 = 600, st = '<rect x="0" y="0" width="' + (W0 * 3255 / 4567).toFixed(1) + '" height="40" rx="6" style="fill:var(--soft2)"/><rect x="' + (W0 * 3255 / 4567 + 4).toFixed(1) + '" y="0" width="' + (W0 * 1312 / 4567 - 4).toFixed(1) + '" height="40" rx="6" style="fill:' + NEW + '"/>'
    + T(200, 27, 'Synth 3,255', { z: 18, b: 800 }) + T(W0 * 3255 / 4567 + 86, 27, 'Evol 1,312', { z: 18, b: 800, c: 'bg' });
  slides.push({ part: 'p3', sub: 'SETA: build', short: 'SETA build', ax: [0, 3],
    title: 'Lacking grounding, turning Q&amp;A into envs\nlifted **Qwen3-8B to 10.7%**',
    cues: [],
    foot: foot(pp('seta') + ' §1 · §3.1 · §4.1 · §4.2 Table 3 · §5. Qwen3-8B values are 8-run averages (best run 12%). Synth sources: Stack Overflow · Unix &amp; Linux SE · Ask Ubuntu · Kaggle · NL2Bash.'),
    body: cardS({ x: 120, y: 352, w: 660, h: 400, d: .2, head: '4,567 environments and Evol operators' }, sv(30, 76, 600, 210, tb) + sv(30, 300, 600, 50, st))
      + proof(800, '④ No controlled comparison: Synth and Evol not trained apart', stat(40, 84, 440, '3.1 → 10.7', 'TB 2.0, Qwen3-8B GRPO', true) + stat(500, 84, 440, '40.0 → 43.0', 'DeepSeek-V4-Flash pass@1 (CAMEL)', true)
        + inner(40, 236, 920, 18, 'Training: 560 sampled evenly from the 4,567 after removing envs too hard for the base. DeepSeek-V4-Flash pass@5 is 54 → 58', 'b5 m'))
      + tail5(768, 172, 'The same agent writes the oracle solution and tests, so if both share an assumption missing from the instruction, no-op · oracle checks miss it. A judge audited tasks where all rollouts failed and dropped 94 (about 2%) as design flaws; only two model families were tested',
        'even with real Q&amp;A sources, re-measure pass rates during training and swap tasks in') });
}

/* ---------- PART 4 동적 환경 ---------- */
mapSlide(PMAPCFG, 'p4', 4, 'The dynamic-environment branch\n**grew or rebuilt tasks** to keep up with the learner', 'Dynamic map');
chg({ part: 'p4', sub: 'RST: what changed', short: 'RST change', ax: [4, 1],
  title: 'RST extended verified solutions into\n**longer tasks for the next round**',
  why: 'Human-written long terminal tasks cost hundreds to thousands of dollars each, and direct LLM generation misaligns instruction · environment · solution · verifier. A non-recursive instruction-first method passes 3-round verification at 41.8%',
  key: 'Solution-first (build a running solution and environment, then fit verifier · instruction to its behavior) plus recursion (verified tasks become next seeds) lengthens tasks while keeping consistency',
  head: 'How to lengthen tasks while keeping consistency?',
  left: ['Seed: a short verified task', ln(22, 60, 640, 20, '<b>Instruction</b>: ERROR line count into count.txt', 'b5') + code(22, 104, 640, ['grep -c ERROR app.log > /out/count.txt'], 18)],
  op: 'extend solutions → realign → recheck; accepted tasks seed the next round', metric: 'TB 2, same 27B SFT', B: [42.70, '42.70 (LiteCoder)'], A: [46.82, '46.82'], keep: 'Qwen3.5-27B SFT, token-matched', labs: ['Before', 'After', 'Changed', 'Held fixed'], labs5: ['① Where it was stuck', '② Key insight'],
  right: ['Next-round task', code(22, 56, 660, ['grep -c ERROR app.log > /out/count.txt', '# + hourly ERROR counts → errors.csv', '# + top 3 hours into report.md'], 18)
    + ln(22, 196, 660, 20, '<b>Verifier · instruction</b>: rewritten for the longer solution', 'b5') + ln(22, 260, 660, 20, 'Accepted only if it passes in a new sandbox', 'b8 g')],
  foot: foot(pp('rst') + ' Abstract · §1 · §5.1 Table 3. Solution content is illustrative. Bars: same values as the build slide; the Before bar is the best public set LiteCoder, not the seed task. Bars start at 0.') });
{
  const pr = (y, lab, a, b, max, ta, tb, dn) => T(0, y + 26, lab, { a: 'start', z: 18, b: 700 })
    + '<rect x="190" y="' + y + '" width="' + (280 * a / max).toFixed(1) + '" height="30" rx="5" style="fill:var(--soft2)"/>' + T(200 + 280 * a / max, y + 22, 'R1 ' + ta, { a: 'start', z: 17, b: 600 })
    + '<rect x="190" y="' + (y + 36) + '" width="' + (280 * b / max).toFixed(1) + '" height="30" rx="5" style="fill:' + (dn ? SUB : BLUE) + '"/>' + T(200 + 280 * b / max, y + 58, 'R15 ' + tb, { a: 'start', z: 17, b: 800, c: dn ? 'amber' : 'blue' });
  const g = pr(0, 'Reference lines', 67, 374, 374, '67', '374') + pr(92, 'Commands run', 40, 244, 374, '40', '244') + pr(184, 'V4-Pro pass@4', 90, 2.5, 100, '90%', '2.5%', 1);
  const bars = vbars([['base', 41.20, 'var(--soft2)', '41.20'], ['Nemotron skill', 39.70, SUB, '39.70', 'amber'], ['LiteCoder', 42.70, 'var(--soft2)', '42.70'], ['RST', 46.82, BLUE, '46.82', 'blue']], 36, 11, 40, 225, 150, 170);
  slides.push({ part: 'p4', sub: 'RST: build', short: 'RST build', ax: [4, 1],
    title: 'Direct generation misaligned; recursing solution-first\nbeat **the best open data by 4.12**',
    cues: [],
    foot: foot(pp('rst') + ' Abstract · §5.1 Table 3 · §5.6 Table 5 · §5.7 Table 6 · §6 · Fig. 24. 4.12 = 46.82 − 42.70. The abstract gives the relative gain as 20.0% (49.44 / 41.20 − 1) and the conclusion as 11.82%, so only absolute values are used. Bars start at 36.'),
    body: cardS({ x: 120, y: 352, w: 660, h: 400, d: .2, head: 'Round 1 → 15 (median) · 37,484 tasks' }, sv(30, 84, 600, 260, g)
        + inner(30, 342, 600, 18, '~$0.05 per task · yield and pass rate stable across rounds', 'b5 m'))
      + proof(800, '④ Controlled comparison: token-matched 27B SFT (TB 2)', sv(40, 66, 920, 220, bars)
        + inner(40, 290, 920, 18, 'Qwen3.5-27B, 36,363,275 assistant-loss tokens. Generation-order control (same generator · operators · repair budget): 3-round pass 41.8% → 74.1%. headline: agentic PPO TB 2 49.44% (base 41.20)', 'b5 m'))
      + tail5(768, 172, 'The paper has no limitations section. The conclusion notes a high-similarity tail that needs dedup when scaling further, and DeepSeek-V4-Pro still leads on all three benchmarks. Mean verifier reward during RL rises only from about 0.11 to a little over 0.14',
        'build long tasks by recursive extension, not in one generation') });
}
chg({ part: 'p4', sub: 'Terminal-Universe: what changed', short: 'TU change', ax: [0],
  title: 'Terminal-Universe rewound fixed trajectories\nand **restored them as environments**',
  why: 'Agent trajectories piled up, but runnable environments are scarce. Perturbation (CLI-Gym) makes every task a repair tied to source repos, and task-conditioned synthesis (Endless Terminals · Tmax · CLI-Universe) yields small, clean workspaces',
  key: 'A trajectory is a fixed demonstration while an environment can be re-queried for many tasks, so environments are what to scale, and tool-call logs already hold what is needed to restore them',
  head: 'How to use stored trajectories as env sources, not SFT data?',
  left: ['Source: public terminal agent trajectories', code(22, 56, 640, ['read   app.log', 'write  parse.py', 'edit   config.yaml', 'run    pytest'], 18)
    + ln(22, 240, 640, 21, 'A fixed demonstration; cannot pose other tasks', 'b8 am')],
  op: 'Rewind file ops in reverse + completion agent', metric: 'TB 2.1, same 27B SFT', B: [40.3, '40.3 (original)'], A: [52.9, '52.9 (re-solved)'], keep: 'Qwen3.5-27B · same 35.8k tasks (base 46.2)', labs: ['Before', 'After', 'Changed', 'Held fixed'], labs5: ['① Where it was stuck', '② Key insight'],
  right: ['Restored workspace', ln(22, 56, 660, 20, '<b>Untouched state</b>: no parse.py · original config.yaml', 'b5') + ln(22, 104, 660, 20, '<b>completion agent</b>: fills missing files · dependencies', 'b5')
    + ln(22, 172, 660, 19, 'Four ways to re-query', 'b7 m') + ln(22, 206, 660, 19, 'Intent recovery · new task, same workspace', 'b8 g') + ln(22, 244, 660, 19, 'Cross-workspace tasks · multi-turn user sessions', 'b8 g')],
  foot: foot(pp('tu') + ' Abstract · §1 · §6.1 Table 4. The paper gives no defect figures for earlier methods. Trajectory content is illustrative. Bars: same values as the belief slide. Bars start at 0.') });
/* 통념 반례 장: 쌓인 궤적을 그대로 SFT하면 base보다 낮다 */
{
  const bars = vbars([['base', 46.2, 'var(--soft2)', '46.2'], ['Original traj. SFT', 40.3, SUB, '40.3', 'amber'], ['Re-solved in restored envs', 52.9, BLUE, '52.9', 'blue']], 30, 8, 60, 290, 200, 260);
  slides.push({ part: 'p4', sub: 'Terminal-Universe: counterexample', short: 'TU counterexample',
    title: 'Belief: stored trajectories are ready SFT data →\nSFT on them as is **scores below base**',
    cues: [],
    foot: foot(pp('tu') + ' §3.3 footnote 1 · §6.1 Table 4. Bars start at 30.'),
    body: cardS({ x: 120, y: 352, w: 1000, h: 588, d: .2, cls: 'gl', head: '④ Controlled comparison: 27B · 35.8k tasks, trajectories only' }, sv(40, 80, 920, 340, bars)
        + inner(40, 460, 920, 19, '<b class="g">So,</b> consider stored agent trajectories as environment sources before SFT data', 'b5'))
      + cardS({ x: 1140, y: 352, w: 660, h: 588, d: .35, head: 'Conditions and caveats' },
        inner(36, 84, 588, 19, 'Qwen3.5-27B, TB 2.1, Terminus2-XML harness. The Claude Code harness points the same way: base 47.8 · original 33.0 · re-solved 51.3', 'b5')
        + inner(36, 190, 588, 19, '<b>Caveat</b>: re-solved trajectories come from a stronger teacher (Qwen3.7-Max), not the original agent, so teacher differences are mixed in', 'b5 m')
        + inner(36, 330, 588, 19, 'The paper’s own reading suggests "regenerating demonstrations with a consistent teacher policy" works better', 'b5 m')) });
}
{
  const fun = hbar(0, 10, 210, 280, 'Trajectories', 1, '359,593', 'var(--soft2)') + hbar(0, 70, 210, 280, 'Restored envs', 68263 / 359593, '68,263', 'var(--soft2)') + hbar(0, 130, 210, 280, 'Pass sufficiency', 37273 / 359593, '37,273', BLUE);
  const bars = vbars([['base', 46.2, 'var(--soft2)', '46.2'], ['Full mix 32.0k', 58.1, BLUE, '58.1', 'blue']], 30, 4.5, 120, 300, 180, 180);
  slides.push({ part: 'p4', sub: 'Terminal-Universe: build', short: 'TU build', ax: [0],
    title: 'Synthetic workspaces were small and clean; restoring\nfrom trajectories: **27B +11.9 on TB 2.1**',
    cues: [],
    foot: foot(pp('tu') + ' §3.1 · §4.2 · §5.2 Table 3 · §6.3 Table 6 · §7 · Appendix A Table 12. Pass sufficiency = environments judged to have enough project context for the task. +11.9 = 58.1 − 46.2. Horizontal bars scale to trajectory count; vertical bars start at 30.'),
    body: cardS({ x: 120, y: 352, w: 660, h: 400, d: .2, head: 'Trajectories → environments' }, sv(30, 90, 600, 190, fun)
        + inner(30, 290, 600, 18, 'After restoring: decontamination · dedup and sufficiency check', 'b5 m'))
      + proof(800, '④ headline: Qwen3.5-27B, full-mix SFT (TB 2.1)', sv(40, 66, 920, 250, bars)
        + inner(40, 300, 920, 18, 'Terminus2-XML harness. Verifier-filter control (Cross-WS): unfiltered 7.1k 53.2 → filtered 3.5k 55.4. Trajectory-source control on the previous slide', 'b5 m'))
      + tail5(768, 172, 'One teacher writes task · solution · verifier, so its tests can miss its own solution errors, as the paper states. Every workspace uses a standard Ubuntu 24.04 container, lowering fidelity for special-dependency tasks, and the restored distribution is bound to the collected trajectories',
        'when making new tasks on restored environments, audit verifiers with an author or model other than the solution’s') });
}
{
  const loop = B(0, 0, 300, 64, 'var(--soft2)', 'var(--soft)', 8) + T(150, 40, 'solver rollout', { z: 20, b: 800 })
    + AR(300, 32, 356, 32, BLUE, 2.5) + B(358, 0, 300, 64, BLUE, 'var(--bs)', 8) + T(508, 40, 'proposer builds env', { z: 20, b: 800, c: 'blue' })
    + AR(508, 64, 508, 116, BLUE, 2.5) + B(358, 118, 300, 64, BLUE, 'var(--bs)', 8) + T(508, 158, 'checks · reward band', { z: 20, b: 800, c: 'blue' })
    + AR(358, 150, 302, 150, BLUE, 2.5) + B(0, 118, 300, 64, 'var(--soft2)', 'var(--soft)', 8) + T(150, 158, 'solver training', { z: 20, b: 800 })
    + AR(150, 118, 150, 66, BLUE, 2.5);
  chg({ part: 'p4', sub: 'AutoEnvScaling: what changed', short: 'AES change', ax: [3],
    title: 'AutoEnvScaling replaced static pools with\n**envs built by watching the solver**',
    why: 'RL environments are mostly researcher-designed, so supply follows researcher speed. Pipeline pools like Tmax are frozen before training and never adapt; prompt-only generation yields 3.5% valid environments (DeepSeek-V4-Flash)',
    key: 'Building environments is coding · debugging, so it is a terminal task. An agent reading solver rollouts and building · testing in a sandbox yields more valid environments and a learner-fitted curriculum',
    head: 'How to free environment supply from researcher speed?',
    left: ['Tmax static pool', ln(22, 60, 640, 21, '<b>Generation</b>: made in advance by a researcher recipe', 'b5') + ln(22, 116, 640, 21, '<b>During training</b>: the pool never changes', 'b5')],
    op: 'Environment design itself as a terminal task', metric: 'TB 2.1, same proposer', B: [34.6, '34.6 (Tmax pool)'], A: [38.9, '38.9'], keep: 'proposer GPT-5.6-sol · solver 35B-A3B', labs: ['Before', 'After', 'Changed', 'Held fixed'], labs5: ['① Where it was stuck', '② Key insight'],
    right: ['AutoEnvScaling loop', sv(22, 56, 660, 190, loop) + ln(22, 268, 660, 20, 'With an open-weight model, one policy learns both roles', 'b8 g')],
    foot: foot(pp('aes') + ' Abstract · §1 · Table 2 · §4.1. Bars: the 35B-A3B · GPT-5.6-sol row of the build-slide table. Bars start at 0.') });
}
{
  const chk = [['Reference solution', 'full score'], ['Empty solution', 'under half the reward'], ['Mean solver reward', '0.25–0.75, varying by attempt']];
  const tb = mtab([['solver · proposer', 'Tmax pool', 'AutoEnv', 'No feedback'], ['9B · GPT-5.6-sol', '27.2', '33.5', '—'], ['9B · Claude Opus 5', '29.2', '36.6', '—'], ['35B-A3B · GPT-5.6-sol', '34.6', '38.9', '35.3'], ['35B-A3B · Claude Opus 5', '35.5', '39.3', '32.6']], [0, 400, 560, 720], 920, (i, j) => i > 0 && j === 2);
  slides.push({ part: 'p4', sub: 'AutoEnvScaling: build', short: 'AES build', ax: [3],
    title: 'Fixed pools lag the learner; building from the solver,\nsame proposer: **35B +4.3**',
    cues: [],
    foot: foot(pp('aes') + ' Abstract · §3.2 · §4.1 Table 2 · §4.2 Table 3 · Appendix A.1. 4.3 = 38.9 − 34.6. 25× ≈ 89.0 / 3.5. 75% = 1 − 0.02 / 0.08 (rounded costs). No feedback = proposer without solver trajectories.'),
    body: cardS({ x: 120, y: 352, w: 660, h: 400, d: .2, head: 'When a Harbor env enters the pool' }, chk.map((c, i) => '<div class="abs" style="left:30px;right:30px;top:' + (80 + i * 96) + 'px;height:84px;border-radius:12px;background:var(--soft)"></div>'
      + inner(52, 90 + i * 96, 560, 19, c[0], 'b8') + inner(52, 124 + i * 96, 560, 19, c[1], 'b7 bl')).join(''))
      + proof(800, '④ Controlled comparison: vs Tmax pool, same proposer', sv(40, 68, 920, 250, tb)
        + inner(40, 318, 920, 18, 'TB 2.1; Tmax pool rebuilt by the same proposer at matched steps. 25× generation and 75% cost cut are for DeepSeek-V4-Flash (3.5% → 89.0%); Claude Opus 5 (1.6×) · GPT-6-astra (1.5×) cost more', 'b5 m'))
      + tail5(768, 172, 'Passing checks does not guarantee a correct environment: reference · no-op checks cover only part of agent behavior, so generated tests may pass wrong or reject right solutions. TB 4.0 stays low (1.6 → 3.2), and gains from longer training or other domains were not shown',
        'for learner-adaptive environments, let an agent build and test them instead of prompt generation') });
}

/* ---------- PART 5 정리 ---------- */
{
  const H = ['Dataset', 'Year', 'Branch', 'Focus axes', 'Source', 'Scale'];
  const cols = [250, 80, 150, 160, 560, 440];
  const A = [H, ['Endless Terminals', '2026', 'Origin', 'Source · Verify', 'LLM-made tasks · containers · tests', '3,255 tasks'],
    ['CLI-Gym', '2026', 'Origin', 'Source', 'Inverted history of healthy envs', '1,655 tasks'],
    ['Nemotron-Terminal', '2026', 'Origin', 'Source', 'Math · code · SWE conversion + seed · skill synthesis', '490,520 samples (total)'],
    ['CLI-Universe', '2026', 'Verify', 'Fit · Verify', 'Taxonomy combos + technical grounding', '6,000 trajectories'],
    ['Tmax', '2026', 'Verify', 'Level · Verify', 'Sampled difficulty axes · persona · verifier', '13,565 tasks'],
    ['OpenThoughts-Agent', '2026', 'Verify', 'Source', 'swe-smith · StackExchange · issue-tasks', '100K'],
    ['SETA', '2026', 'Verify', 'Source · Level', 'Real questions (Stack Overflow etc.) · NL2Bash', '4,567 envs']];
  slides.push({ part: 'p5', sub: 'Summary ① Origin · verify · source', short: 'Summary ①', cues: [],
    title: 'The origins opened automatic production;\n**H1 firmed up verification and sources**',
    foot: foot('490,520 is the sum of adapter and synthetic samples in the paper’s Table 5.'),
    body: table(120, 352, cols, A, 68, 19, (i, j) => j === 3 && i > 0, .2) });
  const Bt = [H, ['RST', '2026', 'Dynamic', 'Length · Fit', '15-round recursive growth of verified seeds', '37,484 tasks'],
    ['Terminal-Universe', '2026', 'Dynamic', 'Source', 'Reverse replay of file ops in 359,593 trajectories', '37,273 envs'],
    ['AutoEnvScaling', '2026', 'Dynamic', 'Level', 'Proposer agent that reads solver rollouts', 'Up to 25× valid-env rate (V4-Flash)']];
  slides.push({ part: 'p5', sub: 'Summary ② Dynamic environments', short: 'Summary ②', cues: [],
    title: 'The H2 branch grew tasks longer or built\n**environments from trajectories and learners**',
    foot: foot('25× is for DeepSeek-V4-Flash (AutoEnvScaling Table 2, 3.5% → 89.0%).'),
    body: table(120, 352, cols, Bt, 80, 20, (i, j) => j === 3 && i > 0, .2) });
}
{
  const rows = [['Model', 'Task sources', 'Trajectories · format', 'Scale'],
    ['Nemotron 3 Nano', 'Terminal Bench-based tasks · coding · math · long-context conversion · synthesis · SWE-smith', 'Terminus-1/2 · Qwen3-Coder-480B · Kimi-K2', 'closed'],
    ['Nemotron 3 Ultra', 'OpenCodeReasoning · OpenMathReasoning · SWE seeds → conversion + DeepSeek-V3.2 synthesis', 'Harbor Terminus-2 · DeepSeek-V3.2', '~370K dialogues'],
    ['GLM-5', 'Real SWE · terminal scenario seeds → draft · build · refine, web corpus', 'Harbor format · Docker build accuracy ≥ 90%', 'thousands'],
    ['MiniMax-M2', 'Terminal-Gym: Stack Overflow questions → Dockerfile · test repair loop', 'Difficulty: reference solver pass rate · repair count', 'closed'],
    ['OpenThoughts-Agent', 'swe-smith · StackExchange · issue-tasks', 'terminus-2 · GLM-4.7-AWQ', '100K']];
  slides.push({ part: 'p5', sub: 'Adoption, Dec 2026 ① Open recipes', short: 'Adoption: recipes',
    title: 'Open recipes fill Harbor-format tasks via\n**conversion, real questions and synthesis**',
    cues: [cue('How to read', '"closed" means the report gives no terminal task · trajectory counts; "thousands" is GLM-5’s own wording')],
    foot: foot('Nemotron 3 Nano, 2025, arXiv:2512.20848 · Nemotron 3 Ultra, 2026, arXiv:2606.15007 · GLM-5, 2026, arXiv:2602.15763 · MiniMax-M2, 2026, arXiv:2605.26494 · ' + pp('ota') + '.'),
    body: table(120, 352, [250, 740, 440, 210], rows, 96, 19, (i, j) => j === 3 && i === 2, .2) });
}
{
  const SRC = ['Conversion', 'Real Q&amp;A', 'LLM synthesis', 'SWE tasks'];
  const M = [['Nemotron 3 Nano', [1, 0, 1, 1]], ['Nemotron 3 Ultra', [1, 0, 1, 1]], ['GLM-5', [0, 0, 1, 1]], ['MiniMax-M2', [0, 1, 0, 0]], ['OpenThoughts-Agent', [0, 1, 0, 1]]];
  const cx = (j) => 300 + j * 165;
  let g = SRC.map((s, j) => T(cx(j) + 72, 24, s, { z: 18, b: 700, c: 'mute' })).join('');
  g += M.map((m, i) => { const y = 44 + i * 66;
    return T(0, y + 38, m[0], { a: 'start', z: 20, b: 800 }) + m[1].map((v, j) => B(cx(j), y + 8, 145, 46, v ? NEW : 'var(--soft2)', v ? 'var(--gs)' : 'var(--soft)', 8)
      + (v ? T(cx(j) + 72, y + 38, 'used', { z: 18, b: 700, c: 'g' }) : '')).join(''); }).join('');
  slides.push({ part: 'p5', sub: 'Adoption, Dec 2026 ② Common frame', short: 'Adoption: frame',
    title: 'The common frame turns a source mix into Harbor\ntasks and **draws trajectories with Terminus-2**',
    cues: [cue('So', 'Release new data in Harbor format so it mixes directly with open recipes')],
    foot: foot('Nemotron 3 Nano reports only Terminal Bench format and Terminus-1/2; GLM-5 only Harbor format. SWE tasks = SWE-smith · SWE-bench seeds or real SWE scenarios.'),
    body: cardS({ x: 120, y: 352, w: 1050, h: 588, d: .2, head: 'Task sources per model' }, sv(40, 90, 970, 420, g))
      + cardS({ x: 1195, y: 352, w: 605, h: 588, d: .4, cls: 'gl', head: 'Common frame' }, sv(40, 96, 525, 420, flow(0, 0, 525, [['Source mix', 'conversion · real Q&amp;A · synthesis'], ['Harbor-format tasks', 'Docker env · instruction · per-task tests', 1], ['Terminus-family harness', 'trajectory generation', 1]], 140))) });
}
/* 남은 문제 */
{
  slides.push({ part: 'p5', sub: 'Open problems ① Learner-fitted evolution', short: 'Open: evolution',
    title: 'One open problem is evolving environments\n**cheaply as the learner grows**',
    cues: [cue('So', 'Check the static pool’s pass-rate distribution periodically to decide when to evolve environments')],
    foot: foot('Environment Evolution for Terminal Agents, 2026, arXiv:2609.04128 · Recursive Task Evolution, 2026, arXiv:2612.10994.'),
    body: cardS({ x: 120, y: 352, w: 825, h: 588, d: .2, head: 'Environment Evolution: evolving without rollouts' },
      inner(40, 90, 745, 20, 'Raises environment difficulty each generation without target-policy rollouts (off-policy) and feeds generations to training in order', 'b5')
      + inner(40, 220, 745, 19, 'Evolution directions', 'b7 m') + inner(40, 256, 745, 22, 'scenario · skill · length', 'b8 g')
      + inner(40, 340, 745, 19, 'Targets the cost of co-evolution methods that rely on on-policy rollouts', 'b5 m'))
      + cardS({ x: 970, y: 352, w: 830, h: 588, d: .4, cls: 'gl', head: 'Recursive Task Evolution: learner grafting' },
        inner(40, 90, 750, 20, '<b>skill grafting</b>: attaches skills the model lacks to existing tasks', 'b5')
        + inner(40, 170, 750, 20, '<b>state grafting</b>: opens new tasks from intermediate states the model reached', 'b5')
        + inner(40, 250, 750, 20, 'Separates environment builder and verifier author to reduce correlated errors', 'b5 m')
        + stat(40, 380, 750, '2026-12', 'submitted (the most recent point in this deck)')) });
}
{
  const C = [['FACET', 'Consistency anchored on container state', 'Builds the runtime environment first, then uses its state as the shared basis for instruction · solution · verifier', null],
    ['Meta-Task', 'Synthesis itself as a terminal task', 'An agent generates · runs · verifies tasks inside a real container', ['4.1% → 31.8%', 'Qwen3-32B TB 2.0, 3,221 trajectories']],
    ['TEV', 'Hidden answer world and progress reward', 'Derives task · inputs · verifier · progress potential from an answer world, giving dense reward each step', ['1,170', 'verified long-task environments']]];
  slides.push({ part: 'p5', sub: 'Open problems ② Consistency and dense reward', short: 'Open: consistency',
    title: 'The other is aligning the four artifacts on one state\nand **turning binary into progress rewards**',
    cues: [cue('So', 'If RL signal on long tasks is weak, consider progress rewards instead of binary ones')],
    foot: foot('FACET, 2026, arXiv:2608.18580 · Meta-Task, 2026, arXiv:2607.27929 (Qwen3-14B 22.5%) · TEV, 2026, arXiv:2610.18868.'),
    body: C.map((c, i) => cardS({ x: 120 + i * 570, y: 352, w: 540, h: 470, d: .2 + i * .12, cls: i ? 'gl' : '', head: c[0] },
      inner(30, 86, 480, 21, c[1], 'b8') + sep(150) + inner(30, 172, 480, 19, c[2], 'b5')
      + (c[3] ? stat(30, 318, 480, c[3][0], c[3][1], true) : ''))).join('')
 });
}

/* ---------- 마무리 ---------- */
slides.push({ part: 'end', plain: true, title: 'End', short: 'End', cues: [],
  body: el({ cls: 'end-t' }, 'End') });

/* 데이터 장마다 오른쪽 위에 축 띠를 붙인다 */
slides.forEach((sl) => { if (sl.ax) { sl.body += axBand(sl.ax); delete sl.ax; } });

window.DECK = { parts: PARTS, slides };
