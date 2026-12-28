/* Competitive Code deck.
 * 이 파일이 원본이고 deck.js는 저장소 루트의 tools/texify.mjs가 TeX 수식을 MathJax SVG로 미리 렌더해 만든다.
 * 데이터마다 "변화 장"(앞 데이터의 샘플이 무엇 하나 바뀌어 새 샘플이 되는 과정)과 "구축 장"(파이프라인과 규모)을 두고,
 * 두 장의 오른쪽 위에 5칸 축 띠(출처 · 테스트 · 라벨 · trace · RL)를 붙여 그 데이터가 깊게 판 축을 초록으로 칠한다.
 * 계보도의 갈래 색: SFT 갈래 초록, 테스트 합성 갈래 파랑. */
const NEW = 'var(--g)', SUB = 'var(--amber)';
/* 사용자 승인 예외(2026-12-19, transformer-lineage PRINCIPLES): 엔진 팔레트에 파란색이 없어 갈래 구분에만 --blue와 반투명 --bs를 쓴다.
 * 엔진 shell.css와 같은 선택자(:root, :root[data-theme=light])로 두 테마 값을 정의한다. 이 밖의 새 색 값은 쓰지 않는다. */
document.head.insertAdjacentHTML('beforeend', '<style>:root{--blue:#5AA9FF;--bs:rgba(90,169,255,.16)}:root[data-theme=light]{--blue:#1E64C8;--bs:rgba(30,100,200,.12)}.bl{color:var(--blue)}</style>');
const BLUE = 'var(--blue)';

/*@include deck-common*/
const PARTS = [
  { id: 'cover', tag: '', name: 'Cover' },
  { id: 'p1', tag: 'PART 1', name: 'Intro' },
  { id: 'p2', tag: 'PART 2', name: 'Origins' },
  { id: 'p3', tag: 'PART 3', name: 'SFT' },
  { id: 'p4', tag: 'PART 4', name: 'Tests' },
  { id: 'p5', tag: 'PART 5', name: '2026' },
  { id: 'p6', tag: 'PART 6', name: 'Recap' },
  { id: 'end', tag: '', name: 'End' },
];
const cue = (k, h) => ({ k, h: '<span style="word-break:keep-all">' + h + '</span>', s: 0 });
const foot = (s) => '<span class="m">* ' + s + '</span>';
const slides = [];

/* ---------- 조립 부품 (01-math deck에서 가져옴) ---------- */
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
/* 세로 막대 묶음: R = [라벨, 값, 색, 값 글자, 강조]. base 아래는 자른다 */
const vbars = (R, base, k, x0, gap, bw, by) => { by = by || 380; return R.map((r, i) => { const x = x0 + i * gap, y = by - (r[1] - base) * k;
  return '<rect x="' + x + '" y="' + y.toFixed(1) + '" width="' + bw + '" height="' + (by - y).toFixed(1) + '" rx="6" style="fill:' + r[2] + '"/>'
    + T(x + bw / 2, y - 14, r[3], { z: 21, b: 800, c: r[4] || 'ink' }) + T(x + bw / 2, by + 34, r[0], { z: 18, b: 700, c: r[4] || 'ink' }); }).join('') + L(x0 - 20, by + 1, x0 + (R.length - 1) * gap + bw + 20, by + 1); };

/* ---------- 이 deck의 부품 ---------- */
/* 샘플 상자: 데이터 한 건을 담는 둥근 상자. tag는 머리 라벨, on이면 초록 테두리 */
const sbox = (x, y, w, h, tag, html, on) => '<div class="abs" style="left:' + x + 'px;top:' + y + 'px;width:' + w + 'px;height:' + h + 'px;border-radius:14px;background:var(--soft);border:2px solid ' + (on ? 'var(--g)' : 'var(--soft2)') + '">'
  + inner(22, 14, w - 44, 19, tag, on ? 'b8 g' : 'b8 m') + html + '</div>';
/* 논문 서사 박자 판: 라벨(① 막힌 점 등)과 본문 */
const beat = (x, y, w, h, lab, html, d) => cardS({ x, y, w, h, d }, inner(30, 16, w - 60, 18, lab, 'b8 g') + inner(30, 48, w - 60, 19, html, 'b5'));
/* 마지막 장 아래쪽의 ⑤ 띠: 남은 한계와 "그래서 무엇" 한 줄 */
const tail5 = (y, h, lim, so, sy) => cardS({ x: 120, y, w: 1680, h, d: .5 }, inner(30, 16, 1620, 18, '⑤ Remaining limits', 'b8 m') + inner(30, 46, 1620, 19, lim, 'b5')
  + inner(30, sy || h - 48, 1620, 19, '<b class="g">So,</b> ' + so, 'b5'));
/* 변화 장: 위쪽 띠에 ①②, 아래에 왼쪽 앞 데이터의 샘플 · 가운데 바뀐 것 하나 · 오른쪽 이 데이터의 샘플을 같은 가로선에 둔다.
 * 단계 0: ①② 띠와 앞 샘플, 1: 바뀐 것, 2: 새 샘플. 오른쪽 상자 안의 Hs(3, …)는 단계 3에 나온다 */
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
 * 문제 한 건이 학습 데이터가 되는 경로. 칸 아래 회색 글자는 축 띠의 축 이름이다. 점선 칸은 일부 데이터에만 있다. */
/* 칸: [x, y, w, h, 이름, 바꾼 PART, 점선, 칸 아래 축 이름] */
const PMAP = {
  contest: [0, 236, 128, 44, 'contest', [2, 3, 5], 0, 'Source'], synth: [0, 380, 128, 44, 'synth. task', [4, 5], 0],
  input: [170, 308, 128, 44, 'test input', [2, 4], 0, 'Tests'], valid: [320, 308, 128, 44, 'validator', [4], 1], output: [470, 308, 128, 44, 'exp. output', [4, 5], 0, 'Labels'], measure: [620, 308, 128, 44, 'test filter', [2, 4], 0],
  trace: [794, 178, 128, 44, 'trace gen.', [3, 5], 0, 'Trace'], exec: [944, 178, 128, 44, 'exec. filter', [3], 1], sft: [1094, 178, 128, 44, 'SFT train', null, 0],
  env: [794, 438, 128, 44, 'grading env', [4, 5], 0], rlf: [944, 438, 128, 44, 'RL filter', [5], 0, 'RL'], rl: [1094, 438, 128, 44, 'RL train', null, 0] };
/* r = 0: [PART 번호, 이름, 바꾼 칸], r = 2~5: [데이터, 가리키는 칸, 바꾼 것] */
const PNOTES = {
  0: [[2, 'PART 2 Origin', 'contest problems, mutated tests'], [3, 'PART 3 SFT', 'R1 traces, no execution filter'], [4, 'PART 4 Test synthesis', 'synthetic tasks, four test cells'], [5, 'PART 5 2026', 'all synthetic, grading env, RL filter']],
  2: [['CodeContests', ['contest', 'input', 'measure'], 'submissions, mutated tests, filtering'], ['TACO', ['contest'], 'algorithm · technique · level labels']],
  3: [['OpenCodeReasoning', ['contest', 'trace', 'exec'], 'R1 traces on 4 sources, no exec. filter']],
  4: [['AceCoder', ['synth', 'measure', 'env'], 'rewritten with tests, test-pass reward'], ['KodCode', ['synth', 'measure'], 'solution + pytest, 100% coverage'], ['rStar-Coder', ['synth', 'input', 'valid', 'output'], 'generator · validator, voted outputs'],
    ['HardTests', ['input', 'valid', 'output'], '4 input kinds, oracle-agreed outputs'], ['CodeContests+', ['input', 'valid', 'measure'], 'agent generator · validator, TPR · TNR']],
  5: [['X-Coder', ['synth', 'output', 'trace'], 'all synthetic, dual verification'], ['NVIDIA Gold-Medal', ['contest', 'trace', 'env', 'rlf'], 'subtask grading env, drop >300 s']] };
/* 고정 선: 공통 경로에서 SFT · RL로 갈린다. 고리 둘: 검증기 실패를 생성기로 돌림(CodeContests+), 검증 실패 문제를 다시 생성(KodCode) */
const PWIRES = (() => { const ar = (x1, y1, x2, y2) => AR(x1, y1, x2, y2, 'var(--mute)', 2), ln = (x1, y1, x2, y2) => L(x1, y1, x2, y2, 'stroke:var(--mute);stroke-width:2');
  return B(-20, 110, 1270, 480, 'var(--line)', 'var(--soft)', 20) + T(0, 140, 'How one problem becomes training data', { a: 'start', z: 17, b: 700, c: 'mute' })
    + ln(128, 258, 146, 258) + ln(128, 402, 146, 402) + ln(146, 258, 146, 402) + ar(146, 330, 169, 330)
    + [[298, 319], [448, 469], [598, 619]].map(([a, b]) => ar(a, 330, b, 330)).join('')
    + ln(748, 330, 770, 330) + ln(770, 200, 770, 460) + ar(770, 200, 793, 200) + ar(770, 460, 793, 460)
    + [922, 1072].map((a) => ar(a, 200, a + 21, 200) + ar(a, 460, a + 21, 460)).join('')
    + ln(384, 308, 384, 274) + ln(384, 274, 234, 274) + ar(234, 274, 234, 307) + T(246, 264, 'fix the generator on failure', { a: 'start', z: 16, b: 700, c: 'mute' })
    + ln(684, 352, 684, 560) + ln(684, 560, 64, 560) + ar(64, 560, 64, 425) + T(80, 552, 'regenerate on failure (up to 10 times)', { a: 'start', z: 16, b: 700, c: 'mute' }); })();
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
const AX = ['Source', 'Tests', 'Labels', 'trace', 'RL'];
const AXN = ['Problem source and scale', 'Test accuracy', 'Output labeling', 'Solution trace quality', 'RL readiness'];
const axStrip = (x, y, on, cw) => { cw = cw || 84; return AX.map((a, i) => { const hi = on.indexOf(i) >= 0;
  return B(x + i * (cw + 4), y, cw, 44, hi ? NEW : 'var(--soft2)', hi ? NEW : 'var(--soft)', 6) + T(x + i * (cw + 4) + cw / 2, y + 29, a, { z: 18, b: hi ? 800 : 600, c: hi ? 'bg' : 'mute' }); }).join(''); };
const axBand = (on) => svg(1360, 214, 440, 92, G(.5, T(0, 20, 'Focus axes', { a: 'start', z: 18, b: 700, c: 'mute' }) + axStrip(0, 34, on)));
/* 구축 장의 흐름 상자열: 세로로 쌓고 화살표로 잇는다. items: [제목, 설명, 강조('skip'이면 흐린 점선)] */
const flow = (x, y, w, items, gap) => { gap = gap || 96; return items.map((it, i) => { const yy = y + i * gap;
  return B(x, yy, w, gap - 30, it[2] === 'skip' ? 'var(--soft2)' : it[2] ? NEW : 'var(--soft2)', it[2] && it[2] !== 'skip' ? 'var(--gs)' : 'var(--soft)', 8, it[2] === 'skip')
    + T(x + 20, yy + (it[1] ? 28 : (gap - 30) / 2 + 7), it[0], { a: 'start', z: 20, b: 800, c: it[2] === 'skip' ? 'mute' : it[2] ? 'g' : 'ink' })
    + (it[1] ? T(x + 20, yy + 54, it[1], { a: 'start', z: 18, b: 500, c: 'mute' }) : '')
    + (i < items.length - 1 ? AR(x + w / 2, yy + gap - 30, x + w / 2, yy + gap, 'var(--mute)', 2.5) : ''); }).join(''); };
/* 두 줄 흐름 상자열: 상자 높이 gap-24, 제목 19px와 설명 18px. items는 flow와 같다 */
const flowC = (x, y, w, items, gap) => items.map((it, i) => { const yy = y + i * gap, hb = gap - 24, on = it[2] && it[2] !== 'skip';
  return B(x, yy, w, hb, on ? NEW : 'var(--soft2)', on ? 'var(--gs)' : 'var(--soft)', 8, it[2] === 'skip')
    + T(x + 18, yy + (it[1] ? 26 : hb / 2 + 7), it[0], { a: 'start', z: 19, b: 800, c: it[2] === 'skip' ? 'mute' : on ? 'g' : 'ink' })
    + (it[1] ? T(x + 18, yy + 50, it[1], { a: 'start', z: 18, b: 500, c: 'mute' }) : '')
    + (i < items.length - 1 ? AR(x + w / 2, yy + hb, x + w / 2, yy + gap, 'var(--mute)', 2.5) : ''); }).join('');
/* 마지막 장의 위쪽 두 판: 왼쪽 구축 흐름, 오른쪽 ④ 근거(초록 테두리) */
const flowCard = (items, w) => cardS({ x: 120, y: 352, w: w || 660, h: 400, d: .2, head: 'Build pipeline' }, sv(30, 80, (w || 660) - 60, 320, flowC(0, 0, (w || 660) - 60, items, 80)));
const proof = (x, head, html) => cardS({ x, y: 352, w: 1800 - x, h: 400, d: .35, cls: 'gl', head: head }, html);
/* 숫자 카드 줄: [큰 숫자, 설명] */
const stat = (x, y, w, big, txt, hi) => inner(x, y, w, 40, big, hi ? 'b8 g' : 'b8') + inner(x, y + 60, w, 19, txt, 'b5 m');
/* 그래프 꼭짓점 */
const node = (x, y, s, c) => '<circle cx="' + x + '" cy="' + y + '" r="30" style="fill:var(--soft);stroke:' + (c || 'var(--soft2)') + ';stroke-width:2"/>' + T(x, y + 8, s, { z: 22, b: 800 });

const P = {
  cc: ['Competition-Level Code Generation with AlphaCode', 2022, '2203.07814'],
  taco: ['TACO: Topics in Algorithmic COde generation dataset', 2023, '2312.14852'],
  ace: ['ACECODER: Acing Coder RL via Automated Test-Case Synthesis', 2025, '2502.01718'],
  kod: ['KodCode: A Diverse, Challenging, and Verifiable Synthetic Dataset for Coding', 2025, '2503.02951'],
  ocr: ['OpenCodeReasoning: Advancing Data Distillation for Competitive Coding', 2025, '2504.01943'],
  rstar: ['rStar-Coder: Scaling Competitive Code Reasoning with a Large-Scale Verified Dataset', 2025, '2505.21297'],
  hard: ['HARDTESTGEN: A High-Quality RL Verifier Generation Pipeline for LLM Algorithmic Coding', 2025, '2505.24098'],
  ccp: ['CodeContests+: High-Quality Test Case Generation for Competitive Programming', 2025, '2506.05817'],
  xc: ['X-Coder: Advancing Competitive Programming with Synthetic Tasks, Solutions, and Tests', 2026, '2601.06953'],
  nv: ['Post-Training Language Models for Gold-Medal Performance in Coding Competitions', 2026, '2609.02849'],
};
const pp = (k) => paper.apply(null, P[k]);

/* ---------- 표지 ---------- */
slides.push({ part: 'cover', plain: true, title: 'Competitive Code', short: 'Cover', cues: [],
  body: el({ cls: 'cover-green', rel: true, k: 'wipe' }) + coverBlocks()
    + el({ cls: 'cover-meta', d: .5 }, '2026-12')
    + el({ tag: 'h1', cls: 'cover-title', d: .45, style: 'top:360px;font-size:104px;line-height:1.15' }, 'Competitive Code')
    + el({ x: 128, y: 700, d: .8, cls: 'b7', style: 'font-size:30px;color:var(--k)' }, 'CodeContests → synthetic tasks, environments · 10 key datasets') });

/* ---------- PART 1 개요 ---------- */
{
  const K = [['Origins · 2022~2023', 'Collected from contest sites', 'Bundled contest problems with <b class="g">correct code</b>', [['CodeContests', '13,610 problems'], ['TACO', '25,433 train']]],
    ['SFT branch · 2025', 'Distilling solution traces', 'Attached <b class="g">R1 traces</b> to contest problems at scale', [['OpenCodeReasoning', '735,255 samples']]],
    ['Test synthesis branch · 2025', 'Tests for RL rewards', 'The race moved from problem count to <b class="g">test accuracy</b>', [['AceCoder · KodCode', 'synth + self-check'], ['rStar-Coder · HardTests', 'generator + vote'], ['CodeContests+', 'measures TPR · TNR']]]];
  slides.push({ part: 'p1', sub: 'Conclusion', title: 'Code data split in 2025 into SFT and test synthesis\nand **competed on test accuracy**', short: 'Conclusion',
    cues: [cue('Scope', 'SWE and repository tasks are covered in deck 04, terminal tasks in deck 05, and domain mixing ratios in deck 17')],
    body: K.map((k, i) => cardS({ x: 120 + i * 570, y: 352, w: 540, h: 424, d: .2 + i * .12, cls: i === 2 ? 'gl' : '', head: k[0] },
      inner(30, 90, 480, 26, k[1], 'b8') + inner(30, 134, 480, 20, k[2], 'b5')
      + '<div class="abs" style="left:30px;right:30px;top:206px;border-top:1.5px solid var(--line)"></div>'
      + k[3].map((m, j) => inner(30, 222 + j * 48, 300, 19, m[0], 'b7') + inner(320, 222 + j * 48, 200, 19, m[1], 'b7 m')).join(''))).join('')
      + cardS({ x: 120, y: 796, w: 1680, h: 144, d: .6, cls: 'gl', head: 'In 2026' },
        inner(40, 80, 1600, 23, '<b class="g">Fully synthesizing</b> tasks, solutions and tests (X-Coder) coexists with <b class="g">standardizing</b> a few hard problems <b class="g">as environments</b> (NVIDIA)', 'b5')) });
}
/* 동기 ① 테스트가 적으면 오답이 통과한다 */
{
  const left = inner(36, 90, 628, 21, '<b>Problem</b>: print the maximum of n integers', 'b5') + inner(36, 134, 628, 20, 'Constraint: ' + tex(String.raw`-100 \le a_i \le 100`), 'b5 m nw')
    + '<div class="abs" style="left:36px;right:36px;top:196px;border-top:1.5px solid var(--line)"></div>'
    + inner(36, 214, 628, 19, 'Wrong code (Python)', 'b7 m') + code(36, 252, 628, ['m = 0', 'for x in a:', sp + 'm = max(m, x)', 'print(m)'])
    + inner(36, 456, 628, 20, 'Prints 0 and fails when all values are negative', 'b8 am');
  const rows = [['Input', 'Expected', 'Wrong code output', 'Verdict'], [ns('3 1 2'), '3', '3', '<span class="am">pass</span>'], ['5', '5', '5', '<span class="am">pass</span>'], [ns('2 7'), '7', '7', '<span class="am">pass</span>'], [ns('−3 −1 −2'), '−1', '0', '<span class="g">caught</span>']];
  slides.push({ part: 'p1', sub: 'Why it is hard ① Test count', short: 'Why: tests',
    title: 'With few tests, wrong code also passes\nand **the reward is wrong**',
    cues: [cue('Later slides', 'Datasets on the test-accuracy axis (AceCoder, HardTests, CodeContests+) address this')],
    foot: foot('Problem, code and tests are illustrative examples. The reward is 1 if all tests pass, else 0.'),
    body: cardS({ x: 120, y: 352, w: 700, h: 588, d: .2, head: 'Problem and wrong code' }, left)
      + table(845, 352, [200, 200, 255, 260], rows, 62, 20, null, .35)
      + cardS({ x: 845, y: 710, w: 955, h: 230, d: .5, cls: 'gl', head: 'Reward the wrong code gets' },
        inner(40, 92, 420, 19, 'With only the three tests above', 'b5 m') + inner(40, 128, 420, 30, 'Reward 1 · bug passes', 'b8 am')
        + inner(500, 92, 420, 19, 'Adding an all-negative test', 'b5 m') + inner(500, 128, 420, 30, 'Reward 0 · bug caught', 'b8 g')) });
}
/* 동기 ② 기대 출력을 어디서 얻나 */
{
  const votes = [13, 13, 14, 13, 13].map((v, i) => B(i * 70, 0, 58, 52, v === 13 ? NEW : SUB, v === 13 ? 'var(--gs)' : 'var(--soft)', 6) + T(i * 70 + 29, 35, String(v), { z: 22, b: 800, c: v === 13 ? 'g' : 'amber' })).join('');
  const row = (y, k, how, res, cls, extra) => '<div class="abs" style="left:34px;right:34px;top:' + y + 'px;height:132px;border-radius:12px;background:var(--soft)"></div>'
    + inner(60, y + 18, 380, 21, k, 'b8') + inner(60, y + 62, 380, 19, how, 'b5 m') + (extra || '') + inner(780, y + 46, 220, 22, res, cls);
  slides.push({ part: 'p1', sub: 'Why it is hard ② Expected output', short: 'Why: outputs',
    title: 'Synthetic problems have no correct code, so\n**expected outputs must be found separately**',
    cues: [cue('Later slides', 'rStar-Coder solves this with multi-solution consensus, and HardTests and X-Coder carry on output verification')],
    foot: foot('Problem and values are illustrative examples. 3 + 1 + 4 + 5 = 13.'),
    body: cardS({ x: 120, y: 352, w: 600, h: 588, d: .2, head: 'Synthetic problem written by an LLM' },
      inner(36, 92, 528, 21, '<b>Problem</b>: print the sum of the distinct values in a sequence', 'b5') + inner(36, 176, 528, 19, 'Test input', 'b7 m') + code(36, 212, 528, ['5', ns('3 1 4 1 5')], 21)
      + inner(36, 340, 528, 21, 'Expected output?', 'b8'))
      + cardS({ x: 745, y: 352, w: 1055, h: 588, d: .4, cls: 'gl', head: 'Where does the expected output come from?' },
        row(86, 'Run correct code', 'Synthetic problems have no correct code', 'Impossible', 'b7 am')
        + row(232, 'LLM writes the output directly', 'One computed value: 14', 'Wrong (answer 13)', 'b7 am')
        + row(378, 'Run 5 solutions, majority vote', '', '13 adopted', 'b7 g', sv(60, 378 + 62, 360, 52, votes))) });
}
/* 동기 ③ 무효 입력 */
{
  const g = node(120, 60, '1') + node(320, 60, '2') + node(220, 220, '3', SUB)
    + AR(150, 60, 288, 60, 'var(--mute)', 3) + AR(305, 87, 238, 193, 'var(--mute)', 3) + AR(202, 193, 136, 87, SUB, 3.5)
    + T(370, 130, 'Edge 3 → 1', { a: 'start', z: 20, b: 800, c: 'amber' }) + T(370, 162, 'creates a cycle', { a: 'start', z: 20, b: 800, c: 'amber' });
  slides.push({ part: 'p1', sub: 'Why it is hard ③ Invalid inputs', short: 'Why: invalid',
    title: 'When an LLM writes test inputs directly,\n**inputs that break constraints** slip in',
    cues: [cue('Later slides', 'rStar-Coder, HardTests and CodeContests+ add an input validator')],
    foot: foot('Problem and input are illustrative examples. ' + pp('ccp') + ' Follows the DAG example in Figure 1.'),
    body: cardS({ x: 120, y: 352, w: 830, h: 588, d: .2, head: 'Test input written by an LLM' },
      inner(36, 92, 758, 20, '<b>Problem</b>: print a topological order of a directed graph. The input is guaranteed to be acyclic', 'b5')
      + code(36, 182, 200, ['3 3', '1 2', '2 3', '3 1'].map(ns), 20) + sv(270, 196, 520, 260, g))
      + cardS({ x: 975, y: 352, w: 825, h: 588, d: .4, cls: 'gl', head: 'When invalid inputs slip in' },
        inner(40, 92, 745, 19, 'Correct code', 'b7 m') + inner(40, 124, 745, 21, 'No topological order exists, so the output is undefined', 'b5')
        + inner(40, 196, 745, 19, 'Test verdict', 'b7 m') + inner(40, 228, 745, 21, 'Marks the correct code as wrong', 'b5')
        + '<div class="abs" style="left:40px;right:40px;top:310px;border-top:1.5px solid var(--line)"></div>'
        + inner(40, 334, 745, 19, 'Input validator program', 'b7 m') + inner(40, 366, 745, 21, 'Rejects the input if it has a cycle', 'b8 g')) });
}
/* 계보도: 행은 시기, 화살표 라벨은 앞 데이터의 남은 한계. "출처:"로 시작하는 라벨은 문제가 앞 데이터가 아닌 곳에서 왔음을 뜻한다 */
{
  const W = 250, H = 50, P = 76, C = [130, 470, 810, 1130, 1430];
  const RL = ['2022~2023', '2025-02', '2025-03', '2025-04', '2025-05', '2025-06', '2026'], CY = 7 * P;
  const ST = { o: ['var(--soft2)', 'var(--soft)'], s: [NEW, 'var(--gs)'], r: [BLUE, 'var(--bs)'], c: ['var(--soft2)', 'none'] };
  const N = {}, nd = (id, c, r, name, sub, k) => { const x = C[c], y = r * P; N[id] = { x, y };
    return B(x, y, W, H, ST[k][0], ST[k][1], 10) + T(x + W / 2, y + 22, name, { z: 19, b: 800 }) + T(x + W / 2, y + 43, sub, { z: 16, b: 500, c: 'mute' }); };
  let s = RL.map((r, i) => T(0, i * P + 31, r, { a: 'start', z: 17, b: 700, c: 'mute' })).join('') + T(0, CY + 31, '2026 cand.', { a: 'start', z: 17, b: 700, c: 'mute' });
  s += [['CC', 1, 0, 'CodeContests', 'problems + submissions + tests', 'o'], ['TA', 3, 0, 'TACO', 'algorithm · difficulty labels', 'o'],
    ['AC', 4, 1, 'AceCoder', 'filtered by proxy solutions', 'r'], ['KC', 4, 2, 'KodCode', 'self-verified triplets', 'r'],
    ['OCR', 0, 3, 'OpenCodeReasoning', 'R1 trace 735K', 's'], ['HT', 3, 4, 'HardTests', 'hack inputs + oracle consensus', 'r'], ['RS', 4, 4, 'rStar-Coder', 'generator + output consensus', 'r'],
    ['CP', 1, 5, 'CodeContests+', 'agent generators · TPR/TNR', 'r'], ['NV', 0, 6, 'NVIDIA Gold-Medal', 'execution env · unreleased', 's'], ['XC', 2, 6, 'X-Coder', 'tasks and tests all synthetic', 'r']].map((a) => nd.apply(null, a)).join('');
  s += [['RobustTests', 'tests from wrong code'], ['EvolveCoder', 'adversarial test evolution'], ['MicroCoder', 'fresh, hard problems'], ['DRIVE', 'rollouts on a few hard ones'], ['Nemotron-Cascade 2', 'Code RL 3.5K']]
    .map((c, i) => B(130 + i * 312, CY, 290, H, ST.c[0], ST.c[1], 10, 1) + T(275 + i * 312, CY + 22, c[0], { z: 19, b: 800, c: 'mute' }) + T(275 + i * 312, CY + 43, c[1], { z: 16, b: 500, c: 'mute' })).join('');
  const opt = (c, r, t) => T(C[c] + W / 2, r * P + 31, t, { z: 17, b: 500, c: 'mute' });
  s += opt(0, 0, 'APPS (2021)') + opt(2, 4, 'OpenCodeReasoning-II') + opt(4, 5, 'Klear-CodeTest') + opt(3, 6, 'SYNTHETIC-1 · 2 (adopted)');
  const E = (x1, y1, x2, y2, c) => AR(x1, y1, x2, y2, c, 2.5);
  /* 화살표 라벨: 줄 배열을 20px 간격으로 쓴다 */
  const lab = (x, y, lines, a) => lines.map((t, i) => T(x, y + i * 20, t, { a, z: 16, b: 600 })).join('');
  const e = E(C[1] + W, 25, C[3] - 2, 25, 'var(--mute)') + lab(C[1] + W + 204, 72, ['source: external · saturated benchmarks, no labels', '26.1% of CC test set lacks Python solutions'], 'middle')
    + E(510, 50, 295, 3 * P - 2, NEW) + lab(405, 96, ['provides source problems', 'source: external · closed distill data'], 'end')
    + E(255, 3 * P + H, 255, 6 * P - 2, NEW) + lab(270, 352, ['continues SFT branch · not its limits', 'source: external · closed gold medalists'], 'start')
    + E(C[3] + W + 2, 38, C[4] + 30, P - 2, BLUE) + lab(1450, 16, ['contest problems seen in pretraining', 'human tests do not scale'], 'start')
    + E(1555, P + H, 1555, 2 * P - 2, BLUE) + lab(1420, 126, ['no verified solutions ·', 'tests are easy'], 'end')
    + E(1555, 2 * P + H, 1555, 4 * P - 2, BLUE) + lab(1540, 246, ['function-level, so', 'few hard contest problems'], 'end')
    + E(1200, H, 1200, 4 * P - 2, BLUE) + lab(1185, 170, ['RL on TACO tests:', 'pass@1 38.48 → 36.95'], 'end')
    + E(595, H, 595, 5 * P - 2, BLUE) + lab(610, 240, ['only 67.1% of mutated', 'tests meet constraints'], 'start')
    + E(C[1] + W + 2, 5 * P + 30, C[2] + 56, 6 * P - 2, BLUE) + lab(880, 398, ['source: belief · real problems exhausted,', 'near-duplicate contamination (no figures)'], 'start');
  const LG = [['o', 'Origins'], ['s', 'SFT branch'], ['r', 'Test synthesis'], ['c', '2026 cand. (open problems)']];
  const lg = LG.map((g, i) => { const x = (i % 2) * 210, y = Math.floor(i / 2) * 38; return B(x, y, 28, 24, ST[g[0]][0], ST[g[0]][1], 6, g[0] === 'c') + T(x + 38, y + 19, g[1], { a: 'start', z: 17, b: 600 }); }).join('')
    + T(0, 98, 'Gray text: datasets without their own slide', { a: 'start', z: 17, b: 600, c: 'mute' });
  slides.push({ part: 'p1', sub: 'Lineage map', title: 'Contest problem bundles split into\n**SFT and test synthesis branches**', short: 'Lineage map',
    cues: [cue('How to read', 'Arrow labels are the remaining limits of the previous dataset; labels starting with "source:" mean the later dataset’s problem came from an outside event or a belief. NVIDIA also uses the generator and validator structure of CodeContests+')],
    body: svg(1340, 196, 460, 110, G(.1, lg)) + svg(120, 330, 1680, 600, G(.15, s) + G(.3, e)) });
}
/* 차별점 축 */
{
  const axCard = (x, w, i, def, ex, rival, d) => cardS({ x, y: 352, w, h: 588, d, head: AXN[i] },
    sv(30, 84, w - 60, 50, axStrip(0, 0, [i])) + inner(30, 146, w - 60, 21, def, 'b7')
    + '<div class="abs" style="left:30px;right:30px;top:216px;height:196px;border-radius:12px;background:var(--soft)"></div>' + inner(52, 232, w - 104, 20, ex, 'b5')
    + inner(30, 440, w - 60, 20, rival, 'b5 m'));
  slides.push({ part: 'p1', sub: 'Axes ① Problem side', short: 'Axes: problem',
    title: 'Three problem-side axes ask where problems come from\nand **how much tests and outputs can be trusted**',
    cues: [],
    foot: foot('Values in the example boxes are illustrative. TPR = correct solutions passed / correct solutions, TNR = wrong solutions caught / wrong solutions.'),
    body: axCard(120, 540, 0, 'How broadly contest problems are collected or newly synthesized', '<b>Collected</b>: past problems from contest sites such as Codeforces · AtCoder<br><br><b>Synthesized</b>: new tasks an LLM builds by combining algorithm concepts', 'Where they compete: number of platforms · problems · difficulty spread vs diversity of synthetic tasks', .2)
      + axCard(690, 540, 1, 'Does it pass correct code (TPR) and catch wrong code (TNR)?', '9 of 10 correct programs pass → <b>TPR 0.9</b><br>7 of 10 wrong programs caught → <b>TNR 0.7</b>', 'Where they compete: validators that block invalid inputs, hack inputs aimed at wrong code', .32)
      + axCard(1260, 540, 2, 'Where the expected output of a test input comes from', 'Run one human correct program<br>Agreement of several correct programs<br>Majority vote over outputs of several LLM solutions', 'Where they compete: how accurately outputs are attached to synthetic problems without correct code', .44) });
  slides.push({ part: 'p1', sub: 'Axes ② Training side', short: 'Axes: training',
    title: 'Two training-side axes ask how SFT traces are made\nand **whether data drops straight into the RL loop**',
    cues: [],
    foot: foot('The processing in the example boxes is taken from datasets on later slides (Nemotron 3 Nano, NVIDIA Gold-Medal, etc.).'),
    body: axCard(120, 825, 3, 'Which teacher writes how many SFT responses, and are they filtered by execution?', 'Several teacher solutions per problem<br>Execution filtering keeps only correct ones but <b>leaves fewer problems</b>', 'Where they compete: teacher choice, solutions per problem, whether to filter by execution', .2)
      + axCard(975, 825, 4, 'Is it trimmed to drop straight into an RL loop?', 'Cap of 50 unit tests<br>Drop problems whose evaluation exceeds 300 s<br>Drop easy problems the teacher always solves', 'Where they compete: run time, test count, difficulty filter, decontamination', .32) });
}

mapSlide(PMAPCFG, 'p1', 0, 'Code datasets changed different cells of the pipeline,\nfrom **problem sources to tests and grading envs**', 'Pipeline map');

/* ---------- PART 2 출발점 ---------- */
mapSlide(PMAPCFG, 'p2', 2, 'The origin data **bundled submissions and tests**\nwith problems and added skill labels', 'Origin map');
/* 논문마다 첫 장(변화 장)의 위쪽 띠에 ① 막힌 점과 ② 핵심 통찰, 마지막 장에 ④ 근거(조건 포함)와 ⑤ 남은 한계를 둔다 */
chg({ part: 'p2', sub: 'CodeContests: what changed', short: 'CC change', ax: [0, 1],
  title: 'CodeContests bundled **correct and wrong submissions**\n**and extra tests** with contest problems',
  why: 'Of programs passing APPS tests, 60% (30% for HumanEval) are actually wrong (false positives). With few tests, wrong code is judged correct',
  key: 'Test coverage determines false positives. Even with many tests per problem on average, some problems have few tests or only similar cases',
  head: 'What goes into one contest problem?',
  left: ['Earlier: problem + a few example tests', ln(22, 60, 640, 21, '<b>Problem</b>: print the maximum of n integers', 'b5') + ln(22, 116, 640, 21, '1 <b>correct program</b>', 'b5') + ln(22, 172, 640, 21, '<b>Tests</b>: 2–3 example I/O pairs from the statement', 'b5')
    + ln(22, 246, 640, 21, 'Few tests, so wrong code passes easily', 'b8 am')],
  op: 'Bundle correct and wrong submissions with generated tests', metric: 'false-pos. rate, lower better', B: [62, '62% (raw)'], A: [4, '4% (CodeContests)'], keep: '50 val. problems solved by a 1B model, one solution each checked by hand', labs: ['Before', 'After', 'Changed', 'Held fixed'], labs5: ['① Where it was stuck', '② Key insight'],
  right: ['CodeContests sample', ln(22, 60, 660, 21, '<b>Problem</b>: the same problem', 'b5') + ln(22, 116, 660, 21, '<b>Correct submissions</b>: human, in several languages', 'b5') + ln(22, 172, 660, 21, '<b>Wrong submissions</b>: many failed human ones', 'b8 g')
    + ln(22, 228, 660, 21, '<b>Tests</b>: examples + extra tests mutated from existing inputs', 'b8 g')],
  foot: foot(pp('cc') + ' §1 · §3.2.1. Sample content is illustrative. Bars: §3.2.1 Table 2, CodeContests raw (12.4 tests per problem) vs CodeContests (203.7). Bars start at 0.') });
{
  const bars = hbar(0, 10, 230, 520, 'CodeContests raw', .62, '62%  ·  12.4 tests/problem', 'var(--soft2)') + hbar(0, 80, 230, 520, 'CodeContests', .04, '4%  ·  203.7 tests/problem', NEW, 1);
  slides.push({ part: 'p2', sub: 'CodeContests: build', short: 'CC build', ax: [0, 1],
    title: 'Few tests let wrong code pass; adding tests cut\n**the false-pass rate from 62% to 4%**',
    cues: [cue('Later impact', 'OpenCodeReasoning, HardTests and CodeContests+ use this dataset as a problem source')],
    foot: foot(pp('cc') + ' §3.2.1 Table 2 · 67.1% is the measurement in ' + pp('ccp') + ' §4.2 (0.79M / 1.18M, as written in the paper).'),
    body: flowCard([['Collect from 5 contest sites', '13,610 problems · Codeforces · AtCoder, etc.'], ['Bundle correct · wrong submissions', 'Human submissions in several languages'], ['Add tests by mutating existing inputs', 'Up to 200 per problem · structural constraints unchecked', 1], ['Drop eval-split problems with too few tests', 'Dropped if under 5 tests · under 2 distinct outputs']])
      + proof(800, '④ Controlled comparison: false-pass rate, tests only', sv(40, 96, 920, 140, bars)
        + inner(40, 262, 920, 19, 'Condition: on 50 validation-split problems solved by a 1B model, humans checked one solution per problem. This compares data, not trained models', 'b5 m'))
      + tail5(768, 172, 'Slow but semantically correct solutions still pass (46% FP or slow even after filtering). For 6.3% of problems not all 200 tests could be generated, and CodeContests+ later measured that only 67.1% of mutated tests meet the constraints',
        'do not just add more tests; also check that inputs meet the constraints and that slow solutions are filtered out') });
}
chg({ part: 'p2', sub: 'TACO: what changed', short: 'TACO change', ax: [0],
  title: 'TACO labeled each contest problem\nwith **algorithm and difficulty tags**',
  why: 'Benchmarks saturated (HumanEval pass@1 94.4, MBPP 81.1), 24.7% · 26.1% of APPS · CodeContests test problems lack Python solutions, and there are no algorithm or difficulty labels',
  key: 'Fine-grained labels such as algorithm, technique and difficulty were expected to let code generation training and evaluation improve skill by skill',
  head: 'What if each problem says what it is about?',
  left: ['CodeContests sample', ln(22, 60, 640, 21, '<b>Problem</b> · <b>submissions</b> · <b>tests</b>', 'b5') + ln(22, 140, 640, 21, 'No note on which algorithm it needs or how hard it is', 'b8 am')],
  op: 'Add topic · algorithm · technique · difficulty labels',
  right: ['TACO sample', ln(22, 60, 660, 21, '<b>Problem</b> · <b>several solutions</b> · <b>tests</b>', 'b5')
    + ln(22, 130, 180, 20, 'Algorithm', 'b7 m') + ln(200, 130, 460, 20, 'Sorting · Greedy', 'b7 g') + ln(22, 186, 180, 20, 'Technique', 'b7 m') + ln(200, 186, 460, 20, 'Data structures', 'b7 g')
    + ln(22, 242, 180, 20, 'Difficulty', 'b7 m') + ln(200, 242, 460, 20, 'Medium', 'b7 g')],
  foot: foot(pp('taco') + ' §1 · Table 3. Label values are illustrative.') });
{
  const rows = [['Skill', 'Full train set LoRA', 'Per-skill subset LoRA'], ['Sorting', '0.7', '1.5'], ['Greedy', '0', '0.36'], ['Dynamic Programming', '0', '0']];
  const tb = rows.map((r, i) => r.map((c, j) => T([0, 420, 720][j], 30 + i * 52, c, { a: 'start', z: i ? 20 : 18, b: i === 0 ? 700 : (j === 2 && i < 3 ? 800 : 600), c: i === 0 ? 'mute' : (j === 2 && i < 3 ? 'g' : 'ink') })).join('')
    + (i ? L(0, 8 + i * 52, 1000, 8 + i * 52) : '')).join('');
  slides.push({ part: 'p2', sub: 'TACO: build', short: 'TACO build', ax: [0],
    title: 'Skill labels on unlabeled problems: **Sorting 0.7 → 1.5**,\nbut the controls are weak',
    cues: [],
    foot: foot(pp('taco') + ' §5.2 Table 6 · §6 · RL result from ' + pp('hard') + ' Table 3: Qwen3-4B, LiveCodeBench-105 pass@1. 1.53 = 38.48 − 36.95.'),
    body: cardS({ x: 120, y: 352, w: 520, h: 380, d: .2, head: 'Scale' }, stat(36, 96, 448, '25,433', 'training problems (plus 1,000 test problems)', true) + stat(36, 236, 448, 'up to 1.55M', 'solutions attached'))
      + cardS({ x: 660, y: 352, w: 1140, h: 380, d: .35, cls: 'gl', head: '④ Weak controlled comparison: full train set vs per-skill subset' }, sv(40, 84, 1060, 200, tb)
        + inner(40, 290, 1060, 19, 'Condition: starcoder-1b LoRA, 3 of 8 skills. Subset size and label effect are confounded, and the table names no metric. No experiment compares TACO and APPS on the same model', 'b5 m'))
      + tail5(748, 192, 'The limit the paper states is problem overlap: training on TACO rules out APPS · CodeContests as benchmarks. Test quality was not measured, and HardTests later showed that RL on TACO tests drops pass@1 from 38.48 to 36.95 (1.53 points for one model · one setting, HardTests belief slide)',
        'do not use default tests as is; use verified subsets (TACO-Verified, whose correct code passes all tests; CodeContests+ HQ, with TPR · TNR ≥ 0.9) or rebuild tests with generators and validators (HardTests · CodeContests+ slides)', 116) });
}

/* ---------- PART 3 SFT 갈래 ---------- */
mapSlide(PMAPCFG, 'p3', 3, 'The SFT branch changed **the teacher trace cell**\nand deliberately skipped the execution filter', 'SFT map');
chg({ part: 'p3', sub: 'OpenCodeReasoning: what changed', short: 'OCR change', ax: [3, 0], steps: 3,
  title: 'OpenCodeReasoning attached R1 traces to contest\nproblems **without filtering**',
  why: 'Reasoning-model distillation progress sits in closed data or lacks curation details; open work is mostly math, with little code evaluation. Even the R1 teacher cannot solve over 40% of LiveCodeBench hard tasks',
  key: 'SFT data quality is set by problem diversity and difficulty more than by solution correctness, so wrong solutions are kept too',
  head: 'What if reasoning-model traces replace human solutions?',
  left: ['TACO sample: problem + human solutions', ln(22, 60, 640, 21, '<b>Problem</b>: a contest problem', 'b5') + ln(22, 120, 640, 21, '<b>Solutions</b>: several short human-written programs', 'b5') + ln(22, 200, 640, 21, 'No reasoning for why it is solved that way', 'b8 am')],
  op: 'Long R1 reasoning + Python solution',
  right: ['OpenCodeReasoning sample', ln(22, 60, 660, 21, '<b>Problem</b>: TACO · APPS · CodeContests · Codeforces problems', 'b5')
    + ln(22, 112, 660, 20, '<b>trace</b>: approach → counterexamples → complexity check', 'b8 g') + ln(22, 164, 660, 20, '<b>Solution</b>: Python code', 'b5')
    + Hs(3, '<div class="abs" style="left:22px;right:22px;top:222px;height:90px;border-radius:10px;border:2px dashed var(--soft2)"></div>'
      + ln(44, 232, 620, 20, 'Execution filter: none', 'b8 m') + ln(44, 268, 620, 18, 'Keeps wrong solutions to preserve problem diversity', 'b5 m'))],
  foot: foot(pp('ocr') + ' Abstract · §2.4. Trace content is illustrative.') });
{
  slides.push({ part: 'p3', sub: 'OpenCodeReasoning: build', short: 'OCR build', ax: [3, 0],
    title: 'With no open distilled data, attaching R1 traces\nreached **61.8% with SFT alone**',
    cues: [],
    foot: foot(pp('ocr') + ' · ' + ref('nvidia/OpenCodeReasoning dataset card', 'https://huggingface.co/datasets/nvidia/OpenCodeReasoning') + '. Released figures follow the card; the paper’s table gives 736,712 samples and 10,403 Codeforces problems.'),
    body: cardS({ x: 120, y: 352, w: 900, h: 588, d: .2, head: 'Build pipeline' }, sv(40, 96, 820, 460, flow(0, 0, 820, [['Collect 28,904 problems from 4 sources', 'TACO · APPS · CodeContests · open-r1 Codeforces'], ['Drop benchmark splits', '90 similarity hits reviewed: not duplicates'], ['Generate several Python solutions with R1', '', 1], ['Execution filter', 'Skipped: it lowers benchmark accuracy (next slide)', 'skip']], 112)))
      + cardS({ x: 1045, y: 352, w: 755, h: 588, d: .4, cls: 'gl', head: 'Scale and effect' }, stat(40, 100, 680, '735,255', 'Python samples', true) + stat(40, 250, 680, '28,319', 'released problems. Largest source: Codeforces, 10,069 problems · 386,948 samples') + stat(40, 400, 680, '61.8%', 'LiveCodeBench score from SFT alone (32B model)')) });
}
/* 통념 반례 장: 같은 크기면 오답 trace가 정답 trace보다 높다 */
{
  const bars = vbars([['Correct only 151,251', 47.0, 'var(--soft2)', '47.0'], ['Wrong only 151,251', 52.3, NEW, '52.3', 'g'], ['Unfiltered 445,618', 54.1, 'var(--soft2)', '54.1']], 40, 13, 40, 300, 200, 230);
  slides.push({ part: 'p3', sub: 'OpenCodeReasoning: counterexample', short: 'OCR counterexample',
    title: 'Belief: SFT only on correct traces →\nat equal 151K, **wrong traces score 5.3 higher**',
    cues: [],
    foot: foot(pp('ocr') + ' §4.1 Table 3. 5.3 = 52.3 − 47.0. Bars start at 40.'),
    body: cardS({ x: 120, y: 352, w: 1000, h: 400, d: .2, cls: 'gl', head: '④ Controlled comparison: same size, correctness differs' }, sv(40, 70, 920, 300, bars))
      + cardS({ x: 1140, y: 352, w: 660, h: 400, d: .35, head: 'Conditions and caveats' }, inner(36, 88, 588, 19, '<b>Model</b>: Qwen2.5-14B-Instruct SFT', 'b5') + inner(36, 134, 588, 19, '<b>Eval</b>: LiveCodeBench. CodeContests shows the same order: 15.34 · 15.53 · 16.59', 'b5')
        + inner(36, 222, 588, 19, 'Unfiltered has about 3× the samples, so it is not a controlled comparison. Compare correct-only vs wrong-only at equal size', 'b5 m') + inner(36, 310, 588, 19, 'This is an SFT-stage result; the paper makes no such claim for RL', 'b5 m'))
      + tail5(768, 172, 'The paper has no limitations section. The text notes that R1 solutions may fail unit tests and that it is not yet known where scaling saturates',
        'keep diverse, hard problems in SFT distillation data rather than cutting problems with an execution filter') });
}

/* ---------- PART 4 테스트 합성 갈래 ---------- */
mapSlide(PMAPCFG, 'p4', 4, 'The test-synthesis branch changed\n**four test cells in turn**: input, check, output, filter', 'Test synth map');
chg({ part: 'p4', sub: 'AceCoder: what changed', short: 'Ace change', ax: [1, 4],
  title: 'AceCoder turned code instruction data\ninto **problems with tests**',
  why: 'Code RL lacks a trustworthy reward. General reward models do not generalize to code, most of APPS’s 5,000 problems have one test, and TACO sources are already heavily used in pretraining',
  key: 'Tests kept after proxy-solution filtering are mutually consistent and point to the same program, so their pass rate could serve directly as the RL reward',
  head: 'What if tests are synthesized for test-less instruction · code pairs?',
  left: ['Magicoder sample: instruction + code', ln(22, 60, 640, 21, '<b>Instruction</b>: write a function that dedups a list', 'b5') + code(22, 120, 640, ['def dedup(xs):', sp + 'return list(dict.fromkeys(xs))'])
    + ln(22, 250, 640, 21, 'No tests, so no execution reward', 'b8 am')],
  op: 'rewrite as problems + ~20 tests, filtered by a proxy solution', metric: 'avg of 9 benchmarks, same 7B RL', B: [49.1, '49.1 (RM)'], A: [52.3, '52.3 (tests)'], keep: 'same RL problems · Qwen2.5-Coder-7B-Base · Reinforce++ 80 steps', labs: ['Before', 'After', 'Changed', 'Held fixed'], labs5: ['① Where it was stuck', '② Key insight'],
  right: ['AceCode-87K sample', ln(22, 60, 660, 20, '<b>Problem</b>: write remove_duplicates, returning the list without duplicates in first-seen order', 'b5')
    + code(22, 150, 660, ['assert remove_duplicates([1, 2, 1]) == [1, 2] <span class="g">→ pass</span>', 'assert remove_duplicates([]) == [] <span class="g">→ pass</span>', '<span class="m">assert remove_duplicates([3, 3]) == [3, 3]</span> <span class="am">→ removed</span>'], 18)],
  foot: foot(pp('ace') + ' §1 · §3.5 · §4.2. Instruction, problem and tests are illustrative. Bars: Table 4; the Before bar is RL on the same problems with AceCodeRM reward (44.4 before RL). Bars start at 0.') });
{
  const bars = hbar(0, 0, 250, 560, 'Before RL', 44.4 / 55, '44.4', 'var(--soft2)') + hbar(0, 62, 250, 560, 'AceCodeRM reward', 49.1 / 55, '49.1', 'var(--soft2)') + hbar(0, 124, 250, 560, 'Test-pass reward', 52.3 / 55, '52.3', NEW, 1);
  slides.push({ part: 'p4', sub: 'AceCoder: build', short: 'Ace build', ax: [1, 4],
    title: 'No code RL reward existed, so filtered tests became one:\n7B Base average **44.4 → 52.3**',
    cues: [],
    foot: foot(pp('ace') + ' Table 4 · Limitations. Bars start at 0.'),
    body: flowCard([['124,006 seeds', 'Magicoder-Evol · Magicoder-OSS · StackPyFunction'], ['GPT-4o-mini rewrite', 'LeetCode-style problem + ~20 tests'], ['Qwen2.5-Coder-32B-Instruct proxy solutions', 'Run and delete the tests it fails', 1], ['Discard problems with under 5 tests', '87,149 problems left · 1.38M tests']])
      + proof(800, '④ Controlled comparison: 7B, 80-step RL, reward only', sv(40, 92, 920, 170, bars)
        + inner(40, 280, 920, 19, 'Condition: Qwen2.5-Coder-7B-Base, Reinforce++, average of 9 benchmarks (HumanEval+ 53.0 → 78.0). On the Instruct model the gain is small, 55.2 → 55.9', 'b5 m'))
      + tail5(768, 172, 'Tests are too easy and miss hard edge cases, and when the reference solution is wrong its errors become reward noise',
        'give RL rewards by whether filtered tests pass rather than by reward model scores (52.3 vs 49.1 under the same conditions)') });
}
chg({ part: 'p4', sub: 'KodCode: what changed', short: 'Kod change', ax: [0, 1],
  title: 'KodCode generated solutions and tests together and\n**made tests cover every branch**',
  why: 'Earlier data had either breadth or verification. TACO · APPS · CodeContests are small at 10K–26K, and AceCoder (87K) has no verified solutions',
  key: 'Generate question · solution · tests together and self-verify by execution with 100% branch coverage; retry failed hard problems up to 10 times instead of dropping them, so breadth and verification both survive',
  head: 'What if tests must execute every branch of the solution?',
  left: ['AceCode-87K sample: problem + tests', ln(22, 60, 640, 21, '<b>Problem</b>: LeetCode-style function problem', 'b5') + ln(22, 120, 640, 21, '<b>Tests</b>: asserts the proxy solution passed', 'b5')
    + ln(22, 200, 640, 21, 'Unknown which branches of the code the tests touch', 'b8 am')],
  op: 'Co-generate solution + pytest, 100% branch coverage',
  right: ['KodCode triplet: question · solution · tests', code(22, 60, 320, ['def sign(x):', sp + 'if x > 0: return 1', sp + 'if x < 0: return -1', sp + 'return 0'], 18)
    + code(362, 60, 322, ['test_pos: sign(5) == 1', 'test_neg: sign(-2) == -1', 'test_zero: sign(0) == 0'], 18)
    + ln(22, 250, 660, 20, 'All three branches run → 100% coverage', 'b8 g')],
  foot: foot(pp('kod') + ' Abstract · Table 1 · §2.2. Question, solution and tests are illustrative.') });
{
  const bars = hbar(0, 0, 250, 560, 'Hard-10K', 39.9 / 45, '39.9', NEW, 1) + hbar(0, 62, 250, 560, 'SFT-10K', 38.5 / 45, '38.5', 'var(--soft2)') + hbar(0, 124, 250, 560, 'NoConvert-10K', 35.1 / 45, '35.1', 'var(--soft2)');
  slides.push({ part: 'p4', sub: 'KodCode: build', short: 'Kod build', ax: [0, 1],
    title: 'Retry budget for breadth and verification; at equal 10K,\n**hard-heavy picks score 1.4 higher**',
    cues: [cue('Later impact', 'DeepCoder cited KodCode as too easy and left it out of RL; it did not become a mainstay of competitive programming RL')],
    foot: foot(pp('kod') + ' Table 3 · Limitations · ' + ref('KodCode/KodCode-V1 dataset card', 'https://huggingface.co/datasets/KodCode/KodCode-V1') + '(487,432 rows, differs from the paper). 1.4 = 39.9 − 38.5. Bars start at 0.'),
    body: flowCard([['Synthesize questions: 12 sources · 5 methods', 'From easy functions to algorithm problems'], ['GPT-4o generates solution and pytest together', ''], ['Pass execution + 100% branch coverage', 'Retry up to 10 times on failure', 1], ['style converter', '447K triplets (incl. 168K in completion format)']])
      + proof(800, '④ Controlled comparison: 32B, 10K SFT, selection only', sv(40, 92, 920, 170, bars)
        + inner(40, 280, 920, 19, 'Condition: Qwen2.5-Coder-32B-Instruct, BigCodeBench-C Hard. On LiveCodeBench Hard: 6.3 · 4.8 · 5.6. No experiment compares other open data on the same base', 'b5 m'))
      + tail5(768, 172, 'The paper itself states that LiveCodeBench-Hard performance is limited because competition-level hard problems are scarce in the data',
        'at equal size, select mostly hard problems, and fill hard contest problems from other data') });
}
chg({ part: 'p4', sub: 'rStar-Coder: what changed', short: 'rStar change', ax: [0, 2], steps: 3,
  title: 'rStar-Coder made inputs and outputs\n**by different methods**',
  why: 'Human tests in CodeContests · TACO are few and simple, while function-level data such as KodCode is verified even with few tests. Hard contest problems lack verified I/O tests',
  key: 'Wrong solutions scatter into different wrong answers rather than converging on one, so when most solutions agree on an output, that output can be trusted as correct',
  head: 'What if inputs and expected outputs are written separately?',
  left: ['KodCode: input and output in one assert', code(22, 60, 640, ['assert distinct_sum([3, 1, 4, 1, 5]) == 13'], 19)
    + ln(22, 150, 640, 21, 'The LLM also computes the expected output 13', 'b5') + ln(22, 230, 640, 21, 'The harder the problem, the more often LLM-computed outputs are wrong', 'b8 am')],
  op: 'Inputs: generator; outputs: consensus of 16 solutions', metric: 'output label accuracy', B: [12.7, '12.7% (GPT-4o direct)'], A: [96.8, '96.8% (vote)'], keep: '64 expert problems with oracle solutions · same 3,150 test inputs', labs: ['Before', 'After', 'Changed', 'Held fixed'], labs5: ['① Where it was stuck', '② Key insight'],
  right: ['rStar-Coder sample', ln(22, 60, 660, 20, '<b>generate_test_input(n)</b>: n random integers in ' + tex(String.raw`1 \sim 10^9`) + '', 'b5 nw')
    + ln(22, 116, 660, 20, '<b>validate_test_input</b>: checks ' + tex(String.raw`1 \le n \le 10^5`) + '', 'b5 nw')
    + Hs(3, ln(22, 196, 660, 20, '<b>Output</b>: run 16 QwQ-32B solutions;', 'b5') + ln(22, 236, 660, 20, 'if most give the same output, it becomes the answer', 'b8 g'))],
  foot: foot(pp('rstar') + ' §1 · §3.2.2. Generator and validator content is illustrative. Bars: §4.3 Table 5 left (GPT-4o direct vs multi-solution consensus). Bars start at 0.') });
{
  const bars = hbar(0, 10, 250, 520, 'GPT-4o direct', 12.7 / 100, '12.7%', SUB) + hbar(0, 80, 250, 520, 'Solution consensus', 96.8 / 100, '96.8%', NEW, 1);
  slides.push({ part: 'p4', sub: 'rStar-Coder: build', short: 'rStar build', ax: [0, 2],
    title: 'LLM outputs were wrong; 16-solution consensus raised\nlabel accuracy **12.7% → 96.8%**',
    cues: [cue('Later impact', 'The split of inputs from a generator program and outputs from consensus becomes the basic structure of HardTests and X-Coder')],
    foot: foot(pp('rstar') + ' §4.3 Table 5 left · right · Appendix A.1.'),
    body: flowCard([['Contest problems + oracle solution seeds', ''], ['Synthesize new problems from seeds', ''], ['Synthesize a generator · validator per problem', 'Generate inputs by varying scale parameters', 1], ['Consensus of 16 QwQ-32B solutions’ outputs', '418K problems · 580K solutions', 1]])
      + proof(800, '④ Controlled comparison: label accuracy on same inputs', sv(40, 96, 920, 140, bars)
        + inner(40, 250, 920, 19, 'Condition: 64 expert problems with oracle solutions, 3,150 test inputs. For input generation, training Qwen2.5-Coder-7B-Instruct for 3 epochs on the same 150K synthetic problems gives 44.6 for three-step generation vs 42.9 for GPT-4o prompting (LiveCodeBench)', 'b5 m'))
      + tail5(768, 172, 'It depends heavily on GPT resources, many synthetic problems are discarded as invalid or unsolvable in cross-verification, and problems whose constraints are only implied by context are not handled yet',
        'for synthetic problems without correct code, attach expected outputs by execution consensus of several solutions, not by having the LLM write them') });
}
chg({ part: 'p4', sub: 'HardTests: what changed', short: 'HT change', ax: [1, 2],
  title: 'HardTests added to random inputs\n**inputs aimed at wrong code**',
  why: 'Of programs passing APPS tests, 60% are wrong, and in CodeContests 46% are correct but too slow. TACO · CodeT have the LLM write test inputs directly',
  key: 'Test inputs stay valid when built by LLM-written programs rather than written by the LLM directly, and this test quality decides rejection sampling and RL outcomes',
  head: 'What if we target the cases random inputs miss?',
  left: ['TACO sample: test input written by an LLM', ln(22, 60, 640, 21, '<b>Problem</b>: maximum of n integers (values −100 to 100)', 'b5') + code(22, 116, 640, ['37 −12 85 4 −66 91 …', '−3 58 20 −77 14 …'].map(ns))
    + ln(22, 236, 640, 21, 'Cases like "all negative" are missing, so the m = 0 bug passes', 'b8 am')],
  op: 'Add HackGen inputs aimed at wrong-code patterns', metric: 'pass@1, same 4B RL', B: [36.95, '36.95 (TACO)'], A: [39.42, '39.42'], keep: 'same ~5k problems · Qwen3-4B · RL setup, LiveCodeBench-105', labs: ['Before', 'After', 'Changed', 'Held fixed'], labs5: ['① Where it was stuck', '② Key insight'],
  right: ['HardTests sample: 4 input types', ln(22, 60, 660, 20, '① 10 inputs written by the LLM', 'b5') + ln(22, 108, 660, 20, '② 20 runs of a random generator', 'b5') + ln(22, 156, 660, 20, '③ Inputs stratified by output category', 'b5')
    + ln(22, 204, 660, 20, '④ HackGen: ' + ns('−5 −2 −9') + ' (all negative)', 'b8 g') + ln(22, 262, 660, 20, '④ catches the m = 0 bug', 'b8 g')],
  foot: foot(pp('hard') + ' Introduction · §5.2 Table 3. Problem and input values are illustrative. Bars: same values as the belief slide (pass@1). Bars start at 0.') });
{
  slides.push({ part: 'p4', sub: 'HardTests: build', short: 'HT build', ax: [1, 2],
    title: 'LLM-written inputs missed bugs; 4 input types raised\ntest precision **11.22pp on average**',
    cues: [],
    foot: foot(pp('hard') + ' §3. Precision follows the abstract (the introduction’s contribution list says 11.23pp).'),
    body: cardS({ x: 120, y: 352, w: 900, h: 588, d: .2, head: 'Build pipeline' }, sv(40, 96, 820, 460, flow(0, 0, 820, [['Collect 26.6K problems', 'Codeforces · AtCoder · Luogu, etc.'], ['Generate 4 input types', 'Remove invalid inputs with validate_input'], ['Agreement of 2 of up to 8 oracles', 'Adopted on over 90% match · 25.4% need a special judge', 1]], 120)))
      + cardS({ x: 1045, y: 352, w: 755, h: 588, d: .4, cls: 'gl', head: 'Test quality' }, stat(40, 100, 680, '+11.22pp', 'average precision gain over existing tests', true) + stat(40, 250, 680, 'up to 40pp', 'precision gap on hard problems')) });
}
/* 통념 반례 장: 같은 문제에서 테스트만 바꾼 RL */
{
  const bars = vbars([['Before training', 38.48, 'var(--soft2)', '38.48'], ['TACO tests', 36.95, SUB, '36.95', 'amber'], ['HardTests', 39.42, NEW, '39.42', 'g']], 34, 34, 60, 290, 190, 230);
  slides.push({ part: 'p4', sub: 'HardTests: counterexample', short: 'HT counterexample',
    title: 'Belief: dataset tests suffice as RL rewards →\non the same 5k problems **TACO tests lower pass@1**',
    cues: [],
    foot: foot(pp('hard') + ' §5.1 · §5.2 Table 3 · §6. 1.53 = 38.48 − 36.95. Bars start at 34.'),
    body: cardS({ x: 120, y: 352, w: 1000, h: 400, d: .2, cls: 'gl', head: '④ Controlled comparison: same setup, only tests differ' }, sv(40, 70, 920, 300, bars))
      + cardS({ x: 1140, y: 352, w: 660, h: 400, d: .35, head: 'Conditions and caveats' }, inner(36, 88, 588, 19, '<b>Model</b>: Qwen3-4B RL, best checkpoint within 100 steps', 'b5') + inner(36, 134, 588, 19, '<b>Problems</b>: about 5k problems in both HardTests and TACO', 'b5')
        + inner(36, 180, 588, 19, '<b>Eval</b>: LiveCodeBench-105 pass@1', 'b5') + inner(36, 250, 588, 19, 'One model · 105 problems · one training run each. At pass@10 TACO also rises, 56.19 → 57.14, so the drop is limited to pass@1 (HardTests 64.76)', 'b5 m'))
      + tail5(768, 172, 'It needs oracle solutions (only 68% of collected problems have them). 25.4% need a special judge, generation costs 0.23 USD per problem, and oracle-free synthesis stays an early idea in the appendix',
        'do not trust dataset default tests for RL rewards; first compare test quality on the same problems') });
}
{
  const bad = sv(22, 100, 300, 230, node(60, 40, '1') + node(220, 40, '2') + node(140, 170, '3', SUB) + AR(90, 40, 188, 40, 'var(--mute)', 3) + AR(205, 67, 158, 143, 'var(--mute)', 3) + AR(122, 143, 76, 67, SUB, 3.5));
  chg({ part: 'p4', sub: 'CodeContests+: what changed', short: 'CC+ change', ax: [1],
    title: 'CodeContests+ replaced input mutation\nwith **agent-written generators**',
    why: 'Only 0.79M of CodeContests’ 1.18M generated tests (67.1%) pass the validator, and over 4,000 problems reject nearly all correct submissions (TPR ≤ 0.1, TNR ≥ 0.9)',
    key: 'Test quality directly sets evaluation accuracy, so tests should be selected by measuring TPR · TNR with real correct and wrong submissions',
    head: 'What if a checked generator replaces editing existing inputs?',
    left: ['CodeContests sample: input mutation', bad + ln(350, 110, 310, 20, 'Original input 1→2, 2→3', 'b5') + ln(350, 150, 310, 20, 'gets edge 3→1 mixed in', 'b5') + ln(350, 210, 310, 20, 'Violates the DAG constraint', 'b8 am')],
    op: 'Generator · Validator agents write testlib generators', metric: 'pass@1, same 32B RL', B: [0.622, '0.622'], A: [0.637, '0.637 (HQ)'], keep: 'Qwen2.5-32B after cold-start SFT · DAPO · ±1 reward · LiveCodeBench', labs: ['Before', 'After', 'Changed', 'Held fixed'], labs5: ['① Where it was stuck', '② Key insight'],
    right: ['CodeContests+ sample', ln(22, 60, 660, 20, '<b>Generator agent</b>: testlib C++ generator and run commands', 'b5') + code(22, 104, 660, ['gen --n 100000 --type max', 'gen --n 1 --type corner'], 18)
      + ln(22, 212, 660, 20, '<b>Validator agent</b>: checks range · format · no cycles', 'b5') + ln(22, 262, 660, 20, 'Failure messages go back to the Generator agent for fixes', 'b8 g')],
    foot: foot(pp('ccp') + ' Abstract · §4.2 · §4.4 · §4.5 Table 3. Inputs and commands are illustrative. Bars: CodeContests vs CodeContests+ HQ. Bars start at 0.') });
}
{
  const bars = vbars([['CodeContests', .622, 'var(--soft2)', '0.622'], ['CodeContests+ HQ', .637, NEW, '0.637', 'g']], .60, 4000, 140, 340, 200, 180);
  slides.push({ part: 'p4', sub: 'CodeContests+: build', short: 'CC+ build', ax: [1],
    title: 'Mutated tests were 67.1% valid; generators lifted the\nsame 32B RL **from 0.622 to 0.637**',
    cues: [cue('Later impact', 'The Generator-Validator structure also appears in the Klear-CodeTest and NVIDIA Gold-Medal pipelines')],
    foot: foot(pp('ccp') + ' §3.2 · §4.4 · §4.5 Table 3 · §7. The text’s metric is avg@15 (mean pass@1 over 15 responses); the table caption says Pass@1. Bars start at 0.60.'),
    body: flowCard([['Original 13,610 → 11,690 problems', 'Drop interactive · image-dependent · no-answer problems'], ['Generator agent', 'testlib C++ generator + min · max · random · corner commands', 1], ['Validator agent', 'Checks range · format · graph properties, sends back on failure', 1], ['Outputs from correct code · measured on 1.72M submissions', '10,166 problems, ≥ 10 correct and wrong per problem']], 760)
      + proof(900, '④ Controlled comparison: 32B DAPO RL, data only', sv(40, 90, 820, 230, bars)
        + inner(40, 318, 820, 18, 'Condition: Qwen2.5-32B (after cold-start SFT), +1 pass · −1 fail reward, LiveCodeBench 2024-08~2025-02 (Hard 0.329 → 0.340). HQ = TPR · TNR both ≥ 0.9', 'b5 m'))
      + tail5(768, 172, 'Validator errors that miss some constraints have no automatic supervision, so a little bad data remains; checkers were not always built correctly for multi-answer problems; interactive problems were left out',
        'select RL code data with a threshold such as ≥ 0.9 on per-problem TPR · TNR') });
}

/* ---------- PART 5 2026 ---------- */
mapSlide(PMAPCFG, 'p5', 5, '2026 data synthesized every task\nor **turned problems into grading environments**', '2026 map');
chg({ part: 'p5', sub: 'X-Coder: what changed', short: 'XC change', ax: [0, 2], steps: 3,
  title: 'X-Coder made tasks, solutions and tests\n**all synthetic**',
  why: 'Training pipelines lean on scarce real contest data, and existing data is heavily used, raising concerns of near-duplicate benchmark contamination and overfitting. The paper gives no figures on scarcity or contamination',
  key: 'Task diversity, more than solution count, sets performance, and the solutions and test outputs of synthetic tasks need dual verification to cut noise',
  head: 'What if training data is built without real contest problems?',
  left: ['CodeContests+: real problem + agent tests', ln(22, 60, 640, 21, '<b>Problem</b>: a past problem from a contest site', 'b5') + ln(22, 120, 640, 21, '<b>Tests</b>: inputs from an agent-written generator + correct-code outputs', 'b5')
    + ln(22, 210, 640, 21, 'Real problems are scarce and risk near-duplicating benchmarks', 'b8 am')],
  op: 'Synthesize all tasks, solutions and tests', metric: 'LiveCodeBench v5, same 7B SFT', B: [53.6, '53.6 (real)'], A: [60.3, '60.3 (200k×1)'], keep: 'Qwen2.5-Coder-7B-Instruct, token counts matched by the paper', labs: ['Before', 'After', 'Changed', 'Held fixed'], labs5: ['① Where it was stuck', '② Key insight'],
  right: ['X-Coder sample: synthetic task', ln(22, 60, 660, 20, '<b>feature</b>: range sum · binary search', 'b5')
    + Hs(3, ln(22, 116, 660, 20, '<b>Scenario → task</b>: query warehouse stock by range', 'b5')
      + ln(22, 172, 660, 20, '<b>Solutions · tests</b>: generated by a reasoning model', 'b5') + ln(22, 240, 660, 20, 'Dual verification cuts noise in solutions and test outputs', 'b8 g'))],
  foot: foot(pp('xc') + ' Abstract · §1 · §4.2 Table 2 · §6. Feature and task are illustrative. The Before bar is OpenCodeReasoning (28k×26, distilled from real contest problems), not CodeContests+; X-Coder 25k×8 scores 52.5. Bars start at 0.') });
{
  const bars = hbar(0, 0, 200, 380, 'Unverified', 47.0 / 60, '47.0', 'var(--soft2)') + hbar(0, 62, 200, 380, 'Dual-verified', 53.4 / 60, '53.4', NEW, 1);
  slides.push({ part: 'p5', sub: 'X-Coder: build', short: 'XC build', ax: [0, 2],
    title: 'Dual verification of noisy synthetic data lifted the\nsame 64k tasks **from 47.0 to 53.4**',
    cues: [cue('Release caveat', 'The RL download also includes real data for comparison (codeforces · taco · leetcode · klear_code)')],
    foot: foot(pp('xc') + ' §6 Table 5 · Table 1 · ' + ref('X-Coder GitHub', 'https://github.com/JieWu02/X-Coder') + '(the released 376K SFT file is not the scale of the paper’s main experiments). 6.4 = 53.4 − 47.0. 67.5% is avg@8. Bars start at 0.'),
    body: cardS({ x: 120, y: 352, w: 900, h: 588, d: .2, head: 'Build pipeline' }, sv(40, 92, 820, 480, flow(0, 0, 820, [['Extract features from code instruction data', ''], ['Evolve features in breadth · depth into a tree', ''], ['Sample subtrees to generate scenarios · tasks', '', 1], ['Reasoning model generates solutions · tests', ''], ['Dual verification', 'Less noise in solutions and test outputs', 1]], 96)))
      + cardS({ x: 1045, y: 352, w: 755, h: 588, d: .4, cls: 'gl', head: 'Dual verification effect and results' }, inner(40, 86, 680, 18, 'Qwen2.5-Coder-7B-Instruct SFT, LiveCodeBench v5', 'b5 m') + sv(40, 130, 680, 110, bars)
        + stat(40, 280, 680, 'SFT 200K · RL 40K', 'training data in Table 1 of the paper', true) + stat(40, 420, 680, '67.5% · 63.4%', 'X-Coder-14B on LiveCodeBench v5 · v6, over 40 points above base')) });
}
/* 통념 반례 장: 과제 수를 늘린 합성 데이터가 실제 문제 증류 데이터보다 높다 */
{
  const bars = vbars([['OpenCodeReasoning 28k×26', 53.6, 'var(--soft2)', '53.6'], ['X-Coder 25k×8', 52.5, 'var(--soft2)', '52.5'], ['X-Coder 200k×1', 60.3, NEW, '60.3', 'g']], 45, 13, 20, 310, 220, 230);
  slides.push({ part: 'p5', sub: 'X-Coder: counterexample', short: 'XC counterexample',
    title: 'Belief: real contest problems beat synthetic ones →\nscaling to 200k tasks, **synthetic scores 6.7 higher**',
    cues: [],
    foot: foot(pp('xc') + ' §4.2 Table 2 · Fig. 3 · Limitations · §6. 6.7 = 60.3 − 53.6. Bars start at 45.'),
    body: cardS({ x: 120, y: 352, w: 1000, h: 400, d: .2, cls: 'gl', head: '④ Controlled comparison: 7B SFT, token-matched' }, sv(40, 70, 920, 300, bars))
      + cardS({ x: 1140, y: 352, w: 660, h: 400, d: .35, head: 'Conditions and caveats' }, inner(36, 88, 588, 19, '<b>Model</b>: Qwen2.5-Coder-7B-Instruct SFT', 'b5') + inner(36, 134, 588, 19, '<b>Eval</b>: LiveCodeBench v5 Avg. Pass@1', 'b5')
        + inner(36, 200, 588, 19, '25k tasks with 8 solutions each score 52.5, below OpenCodeReasoning. At equal compute the order is 64k×1 > 16k×4 > 8k×8; the numbers appear only in a figure', 'b5 m') + inner(36, 316, 588, 19, 'Seed features and the teacher model rely on real data', 'b5 m'))
      + tail5(768, 172, 'Before deterministic filtering, a human audit found 12.7% residual errors in golden solutions and voted labels, and correlated teacher errors pass consensus. In RL wrong labels change the reward directly, and verifying 200k takes 1.6M CoTs and 24M executions',
        'spend the synthetic data budget on more distinct tasks rather than more solutions per task') });
}
chg({ part: 'p5', sub: 'NVIDIA Gold-Medal: what changed', short: 'NV change', ax: [0, 4],
  title: 'NVIDIA turned problems into partial-score\n**execution environments**',
  why: 'Gold-medal systems are closed, rely on specialized models, or change data · post-training · scale · inference compute at once, so which component helped is hard to isolate. The paper states no limits of earlier open data',
  key: 'The paper states no one-line insight. Read from the method: keep for training only execution environments that judge reference and generated solutions consistently',
  head: 'What if each problem becomes an IOI-style grading environment?',
  left: ['OpenCodeReasoning sample: problem + I/O tests', ln(22, 60, 640, 21, '<b>Problem</b> · <b>R1 trace</b> · <b>I/O tests</b>', 'b5') + ln(22, 130, 640, 21, '1 point only if all tests pass', 'b5')
    + ln(22, 210, 640, 21, 'IOI gives partial scores per subtask', 'b5 m')],
  op: 'Standardize as environments with subtask grading',
  right: ['NVIDIA environment sample', ln(22, 60, 660, 20, '<b>Problem · constraints</b>', 'b5') + ln(22, 108, 660, 20, '<b>Tests</b>: subtask 1 (small n) 20 pts · subtask 2 (full) 80 pts', 'b8 g')
    + ln(22, 156, 660, 20, '<b>Support files</b>: checker · grader', 'b5') + ln(22, 204, 660, 20, '<b>Reference solutions</b>: known correct and wrong ones', 'b5')
    + ln(22, 264, 660, 20, 'Check that correct and wrong ones get their expected scores', 'b8 g')],
  foot: foot(pp('nv') + ' §1 · §2.1 · §3.1. Subtask points and support files are illustrative.') });
{
  const bars = vbars([['No SFT', 24.9, SUB, '24.9', 'amber'], ['SFT 1 epoch', 43.0, 'var(--soft2)', '43.0'], ['SFT 2 epoch', 47.1, 'var(--soft2)', '47.1'], ['SFT 3 epoch', 48.7, NEW, '48.7', 'g']], 0, 2.8, 20, 230, 150, 170);
  slides.push({ part: 'p5', sub: 'NVIDIA Gold-Medal: build', short: 'NV build', ax: [0, 4],
    title: 'Unsure which stage helped, they measured each one:\nthe IOI score rose **mainly in SFT**',
    cues: [],
    foot: foot(pp('nv') + ' §4.3 · §4.4 Fig. 7b · §5.2 Table 2 · Limitations. RL gain 1.8 = 48.5 − 46.7. Bars start at 0.'),
    body: flowCard([['Standardize 22,000 problems', '16 contest series + online · 1.2M SFT traces'], ['Check expected scores of correct · wrong', 'gpt-oss-120b solutions flag statement defects · missing files'], ['4,000 problems with runnable tests', ''], ['Drop over 300 s sequential eval → 3,219', 'RL corpus (train 2,847 · val 372)', 1]])
      + proof(800, '④ Controlled comparison: RL start, IOI 2025 at step 30', sv(40, 80, 920, 220, bars)
        + inner(40, 300, 920, 18, 'Condition: Nemotron-3-Nano-CC, base 21.7. Full path: 21.7 → SFT 46.7 → RL 48.5. Teacher comparison: Ultra-CC trained on GLM-5.2 traces scores 59.4, on DeepSeek-V4-Flash traces 50.7', 'b5 m'))
      + tail5(768, 172, 'The paper explains that long trajectories and sparse relative rewards may limit the size and stability of RL gains. The corpus is not released due to third-party redistribution limits, Ultra-CC was not RL-trained for lack of compute, and results may not generalize beyond competitive programming',
        'before RL on a few hard problems, do SFT on strong teacher traces first') });
}

/* ---------- PART 6 정리 ---------- */
{
  const bx = (x, y, t, s, on) => B(x, y, 270, 100, on ? NEW : 'var(--soft2)', on ? 'var(--gs)' : 'var(--soft)', 10) + T(x + 135, y + 42, t, { z: 21, b: 800, c: on ? 'g' : 'ink' }) + T(x + 135, y + 74, s, { z: 18, b: 500, c: 'mute' });
  const X = [0, 332, 664, 996, 1328];
  let s = bx(X[0], 10, 'Statement', 'constraints · I/O format') + bx(X[1], 10, 'Input generator', 'LLM-written program', 1) + bx(X[2], 10, 'Input candidates', 'min · max · random · hack')
    + bx(X[3], 10, 'Validator', 'LLM-written program', 1) + bx(X[4], 10, 'Valid inputs', 'only constraint-valid ones');
  s += [0, 1, 2, 3].map((i) => AR(X[i] + 272, 60, X[i + 1] - 2, 60, 'var(--mute)', 2.5)).join('');
  s += T(X[1], 146, 'Datasets with a generator and validator: rStar-Coder · HardTests · CodeContests+', { a: 'start', z: 18, b: 600, c: 'mute' });
  s += AR(X[4] + 135, 112, X[4] + 135, 214, 'var(--mute)', 2.5) + L(X[2], 216, X[4] + 270, 216, 'stroke:var(--mute);stroke-width:2');
  s += T(X[2], 200, 'Expected output: one of three', { a: 'start', z: 18, b: 700, c: 'mute' });
  s += bx(X[2], 240, 'Run correct code', 'CodeContests+') + bx(X[3], 240, 'Oracle agreement', 'HardTests: 2 oracles') + bx(X[4], 240, 'LLM solution vote', 'rStar-Coder: 16 solutions', 1);
  s += [2, 3, 4].map((i) => L(X[i] + 135, 342, X[i] + 135, 372, 'stroke:var(--mute);stroke-width:2')).join('') + L(280, 372, X[4] + 135, 372, 'stroke:var(--mute);stroke-width:2') + AR(280, 372, 280, 342, 'var(--mute)', 2.5)
    + B(0, 240, 560, 100, NEW, 'var(--gs)', 10) + T(280, 282, 'Test = (valid input, expected output)', { z: 21, b: 800, c: 'g' }) + T(280, 314, 'TPR · TNR measured on real correct · wrong submissions', { z: 18, b: 500, c: 'mute' });
  slides.push({ part: 'p6', sub: 'Standard test synthesis structure', short: 'Standard structure',
    title: 'Since 2025, tests build inputs with programs\nand **attach outputs from correct code or consensus**',
    cues: [cue('Why programs', 'When an LLM writes values directly, it cannot make large inputs, breaks constraints, and often gets outputs wrong')],
    body: cardS({ x: 120, y: 352, w: 1680, h: 588, d: .2, cls: 'gl', head: 'How is one test built?' }, sv(40, 100, 1600, 440, s)) });
}
{
  const H = ['Dataset', 'Year', 'Branch', 'Focus axes', 'Source', 'Scale'];
  const cols = [300, 90, 160, 190, 450, 450];
  const A = [H, ['CodeContests', '2022', 'Origin', 'Source · Tests', '5 contest sites', '13,610 problems'], ['TACO', '2023', 'Origin', 'Source', 'Contest problems + labels', '25,433 train problems, ≤ 1.55M solutions'],
    ['OpenCodeReasoning', '2025', 'SFT', 'trace · Source', 'TACO · APPS · CodeContests · Codeforces', '28,319 problems, 735,255 samples'], ['X-Coder', '2026', 'Synthetic', 'Source · Labels', 'All synthetic (feature evolution)', 'SFT 200K · RL 40K'], ['NVIDIA Gold-Medal', '2026', 'Environment', 'Source · RL', '16 contest series + online platforms', '22,000 problems, RL 3,219 (closed)']];
  slides.push({ part: 'p6', sub: 'Summary ① Origins · SFT · 2026', short: 'Summary ①', cues: [],
    title: 'Data that collected problems split in 2026\ninto **full synthesis and execution environments**',
    body: table(120, 352, cols, A, 76, 20, (i, j) => j === 3 && i > 0, .2) });
  const Bt = [H, ['AceCoder', '2025', 'Test synth.', 'Tests · RL', 'Magicoder · StackPyFunction seeds', '87,149 problems, 1.38M tests'], ['KodCode', '2025', 'Test synth.', 'Source · Tests', '12 sources · 5 synthesis methods', '447K triplets'],
    ['rStar-Coder', '2025', 'Test synth.', 'Source · Labels', 'Contest seeds + synthetic problems', '418K problems, 580K solutions'], ['HardTests', '2025', 'Test synth.', 'Tests · Labels', '5 sites incl. Codeforces · AtCoder · Luogu', '26.6K problems'], ['CodeContests+', '2025', 'Test synth.', 'Tests', 'CodeContests', '11,690 problems']];
  slides.push({ part: 'p6', sub: 'Summary ② Test synthesis', short: 'Summary ②', cues: [],
    title: 'The test synthesis branch moved from proxy filters\nto **generators, validators and output consensus**',
    body: table(120, 352, cols, Bt, 76, 20, (i, j) => j === 3 && i > 0, .2) });
}
{
  const R = [['AceCoder', 10107], ['KlearReasoner Code', 6272], ['SYNTHETIC-2', 3000], ['Llama-Nemotron', 2006]];
  const rb = R.map((r, i) => hbar(0, 20 + i * 90, 270, 470, r[0], r[1] / 10107, n0(r[1]), i === 0 ? NEW : 'var(--soft2)', i === 0)).join('');
  slides.push({ part: 'p6', sub: 'Adoption, Dec 2026 ① Olmo 3', short: 'Adoption: Olmo',
    title: 'Of 21,385 code RLVR prompts, Olmo 3 Think RL 7B\n**takes 10,107 from AceCoder**',
    cues: [],
    foot: foot(ref('Dolci-Think-RL-7B dataset card', 'https://huggingface.co/datasets/allenai/Dolci-Think-RL-7B') + '(Olmo 3, arXiv:2512.13961). AceCoder share 10,107 / 21,385 = 47.3%. Llama-Nemotron = ' + ref('Llama-Nemotron Post-Training Dataset', 'https://huggingface.co/datasets/nvidia/Llama-Nemotron-Post-Training-Dataset') + '.'),
    body: cardS({ x: 120, y: 352, w: 560, h: 588, d: .2, head: 'Code RLVR mix' }, stat(40, 110, 480, '21,385', 'code RLVR prompts', true))
      + cardS({ x: 705, y: 352, w: 1095, h: 588, d: .4, cls: 'gl', head: 'Prompts by source' }, sv(40, 100, 1010, 420, rb)) });
}
{
  const C = [['Nemotron 3 Nano · 2025-12', '22K', 'RL tasks', 'OpenCodeReasoning problems with unit tests capped at 50', 'SFT: DeepSeek-R1-0528 responses to the same prompts'],
    ['Nemotron-Cascade 2 · 2026-03', '3.5K', 'Code RL prompts', 'Nemotron-Cascade coding corpus, dropping prompts GPT-OSS-120B solved in all 8 tries', 'Reward: strict binary reward'],
    ['Nemotron-3-Nano-CC · 2026-09', '3,219', 'RL problems (corpus closed)', 'Problems from the 22,000-problem environments that evaluate within 300 s', 'SFT: 1.2M DeepSeek-V4-Flash traces']];
  slides.push({ part: 'p6', sub: 'Adoption, Dec 2026 ② NVIDIA', short: 'Adoption: NVIDIA',
    title: 'NVIDIA’s code RL problem counts shrank\nfrom 22K **to 3.5K and 3,219**',
    cues: [cue('Closed models', 'Code data composition of models that did not release their recipe is not included on this slide')],
    foot: foot('Nemotron 3 Nano, 2025, arXiv:2512.20848 · Nemotron-Cascade 2, 2026, arXiv:2603.19220 · ' + pp('nv') + '.'),
    body: C.map((c, i) => cardS({ x: 120 + i * 570, y: 352, w: 540, h: 588, d: .2 + i * .12, cls: i ? 'gl' : '', head: c[0] },
      stat(30, 96, 480, c[1], c[2], i > 0) + '<div class="abs" style="left:30px;right:30px;top:250px;border-top:1.5px solid var(--line)"></div>'
      + inner(30, 274, 480, 20, c[3], 'b5') + inner(30, 420, 480, 20, c[4], 'b5 m'))).join('') });
}
{
  let x = 0; const parts = [['TACO-Verified', 7.5, NEW, '~7.5K', 'g'], ['SYNTHETIC-1', 16, 'var(--soft2)', '16K'], ['LiveCodeBench', .6, SUB, '600', 'amber']];
  const stk = parts.map((p, i) => { const w = 900 * p[1] / 24.1, s = '<rect x="' + x.toFixed(1) + '" y="40" width="' + Math.max(8, w - 3).toFixed(1) + '" height="56" rx="6" style="fill:' + p[2] + '"/>'
    + T(i === 2 ? 900 : x, 132 + (i === 2 ? 34 : 0), p[0] + ' ' + p[3], { a: i === 2 ? 'end' : 'start', z: 19, b: 700, c: p[4] || 'ink' }); x += w; return s; }).join('');
  slides.push({ part: 'p6', sub: 'Adoption, Dec 2026 ③ DeepCoder · OpenThoughts3', short: 'Adoption: others',
    title: 'DeepCoder dropped the easy sets and ran RL on 24K;\n**OpenThoughts3 distilled 250K code samples**',
    cues: [cue('OpenThoughts', 'OpenThoughts’ pipeline experiments are covered in the Math deck')],
    foot: foot('DeepCoder: ' + ref('Together AI blog', 'https://together.ai/blog/deepcoder') + '(no arXiv); 24K is the blog’s post-filter figure and the three source values are rounded. OpenThoughts: Data Recipes for Reasoning Models, 2025, arXiv:2506.04178.'),
    body: cardS({ x: 120, y: 352, w: 1000, h: 588, d: .2, head: 'DeepCoder-14B RL data 24K' }, sv(40, 96, 920, 200, stk)
        + inner(40, 340, 920, 20, '<b>Excluded</b>: KodCode · LeetCode, cited as too easy', 'b5') + inner(40, 400, 920, 20, 'TACO-Verified = TACO problems whose correct code passes all tests', 'b5 m'))
      + cardS({ x: 1145, y: 352, w: 655, h: 588, d: .4, cls: 'gl', head: 'OpenThoughts3 code' }, stat(40, 100, 580, '250K', 'code samples in OpenThoughts3-1.2M', true)
        + inner(40, 270, 580, 20, '<b>Questions</b>: StackExchange CodeGolf + OpenCodeReasoning', 'b5') + inner(40, 350, 580, 20, '<b>Responses</b>: QwQ-32B, 16 per question', 'b5')) });
}
/* 남은 문제 */
{
  const ev = hbar(0, 20, 170, 360, 'Before evolution', 1, '43.80', 'var(--soft2)') + hbar(0, 100, 170, 360, 'After evolution', 31.22 / 43.80, '31.22', NEW, 1);
  slides.push({ part: 'p6', sub: 'Open problems ① Tests that catch wrong code', short: 'Open: tests',
    title: 'The test-side task: tests that catch wrong code,\n**built as open data**',
    cues: [],
    foot: foot('Robust Code RL via Faulty-Code-Driven Test case Synthesis and Dense Reward Shaping, 2026, arXiv:2608.24135 · EvolveCoder: Evolving Test Cases via Adversarial Verification for Code Reinforcement Learning, 2026, arXiv:2603.12698.'),
    body: cardS({ x: 120, y: 352, w: 825, h: 500, d: .2, head: 'RobustTests: start from near-correct wrong code' }, sv(40, 92, 745, 280, flow(0, 0, 745, [['Near-correct wrong code', ''], ['Generate tests that expose the bug', 'Validator agent removes invalid · duplicate tests', 1], ['Release an augmented CodeContests+', 'sid6/RobustTests']], 96)) + stat(40, 384, 745, '+3%p', 'Qwen3-32B RL, LiveCodeBench', true))
      + cardS({ x: 970, y: 352, w: 830, h: 500, d: .4, cls: 'gl', head: 'EvolveCoder-22k: evolve tests adversarially' }, inner(40, 88, 750, 19, 'pass@1 of candidate solutions (lower = stricter tests)', 'b5 m') + sv(40, 130, 750, 180, ev) + stat(40, 330, 750, '+4.2', 'Qwen3-4B RL, average of 4 benchmarks', true))
      + inner(120, 876, 1680, 19, 'CodeScaler (arXiv:2602.17684), which rewards with a reward model instead of tests, is a verifier rather than data, so this deck does not cover it', 'b5 m') });
}
{
  const st = B(0, 40, 520, 96, 'var(--soft2)', 'var(--soft)', 10) + T(260, 80, 'Stage 1: large uniform distribution', { z: 20, b: 800 }) + T(260, 112, '8 rollouts per prompt', { z: 18, b: 500, c: 'mute' })
    + AR(522, 88, 590, 88, 'var(--mute)', 3) + B(592, 40, 150, 96, NEW, 'var(--gs)', 10) + T(667, 80, 'Stage 2', { z: 20, b: 800, c: 'g' }) + T(667, 112, 'few hard ones', { z: 18, b: 500, c: 'mute' })
    + T(667, 166, '64 rollouts', { z: 20, b: 800, c: 'g' });
  slides.push({ part: 'p6', sub: 'Open problems ② Few hard problems', short: 'Open: difficulty',
    title: 'The RL-side task is not many problems but\n**how to pick a few hard ones**',
    cues: [],
    foot: foot('Scaling Data Difficulty: Improving Coding Models via RL on Fresh and Challenging Problems, 2026, arXiv:2603.07779 · DRIVE: Data Curation Best Practices for RLVR in Competitive Code Generation, 2025, arXiv:2511.06307.'),
    body: cardS({ x: 120, y: 352, w: 825, h: 500, d: .2, head: 'MicroCoder: fresh, hard real problems' }, inner(40, 92, 745, 20, 'Selects from tens of thousands of real contest problems with a difficulty metric over five weighted dimensions, dropping easy ones', 'b5') + stat(40, 220, 745, '3×', 'gain within 300 steps vs existing data of the same size', true))
      + cardS({ x: 970, y: 352, w: 830, h: 500, d: .4, cls: 'gl', head: 'DRIVE: rollout budget on a few hard problems' }, sv(40, 100, 750, 220, st) + inner(40, 330, 750, 20, 'A hard-focus curriculum that keeps hard problems throughout training', 'b5'))
      + inner(120, 876, 1680, 19, 'Nemotron-Cascade 2’s 3.5K Code RL prompts point the same way', 'b5 m') });
}

/* ---------- 마무리 ---------- */
slides.push({ part: 'end', plain: true, title: 'End', short: 'End', cues: [],
  body: el({ cls: 'end-t' }, 'End') });

/* 데이터 장마다 오른쪽 위에 축 띠를 붙인다 */
slides.forEach((sl) => { if (sl.ax) { sl.body += axBand(sl.ax); delete sl.ax; } });

window.DECK = { parts: PARTS, slides };
