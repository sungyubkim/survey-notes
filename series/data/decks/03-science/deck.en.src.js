/* Science deck.
 * 이 파일이 원본이고 deck.js는 저장소 루트의 tools/texify.mjs가 TeX 수식을 MathJax SVG로 미리 렌더해 만든다.
 * 데이터마다 "변화 장"(원천 샘플이 무엇 하나 바뀌어 새 샘플이 되는 과정)과 "구축 장"(파이프라인과 규모)을 두고,
 * 두 장의 오른쪽 위에 5칸 축 띠(원천 · 근거 · 형식 · 난도 · 오염)를 붙여 그 데이터가 깊게 판 축을 초록으로 칠한다.
 * 계보도의 갈래 색: 원천 갈래 초록, 검증·정제 갈래 진한 테두리(엔진 --ink). */
const NEW = 'var(--g)', SUB = 'var(--amber)';
const INK = 'var(--ink)';

/*@include deck-common*/
const PARTS = [
  { id: 'cover', tag: '', name: 'Cover' },
  { id: 'p1', tag: 'PART 1', name: 'Intro' },
  { id: 'p2', tag: 'PART 2', name: 'Origins' },
  { id: 'p3', tag: 'PART 3', name: 'Sources' },
  { id: 'p4', tag: 'PART 4', name: 'Verify' },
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
/* 세로 막대 묶음: R = [라벨, 값, 색, 값 글자, 강조]. base 아래는 자른다. by는 막대 바닥 y */
const vbars = (R, base, k, x0, gap, bw, by) => { by = by || 380; return R.map((r, i) => { const x = x0 + i * gap, y = by - (r[1] - base) * k;
  return '<rect x="' + x + '" y="' + y.toFixed(1) + '" width="' + bw + '" height="' + (by - y).toFixed(1) + '" rx="6" style="fill:' + r[2] + '"/>'
    + T(x + bw / 2, y - 14, r[3], { z: 21, b: 800, c: r[4] || 'ink' }) + T(x + bw / 2, by + 34, r[0], { z: 18, b: 700, c: r[4] || 'ink' }); }).join('') + L(x0 - 20, by + 1, x0 + (R.length - 1) * gap + bw + 20, by + 1); };

/* ---------- 이 deck의 부품 ---------- */
/* 샘플 상자: 데이터 한 건을 담는 둥근 상자. tag는 머리 라벨, on이면 초록 테두리 */
const sbox = (x, y, w, h, tag, html, on) => '<div class="abs" style="left:' + x + 'px;top:' + y + 'px;width:' + w + 'px;height:' + h + 'px;border-radius:14px;background:var(--soft);border:2px solid ' + (on ? 'var(--g)' : 'var(--soft2)') + '">'
  + inner(22, 14, w - 44, 19, tag, on ? 'b8 g' : 'b8 m') + html + '</div>';
/* 논문 서사 박자 판: 라벨(① 막힌 점 등)과 본문 (02 deck에서 가져옴) */
const beat = (x, y, w, h, lab, html, d) => cardS({ x, y, w, h, d }, inner(30, 16, w - 60, 18, lab, 'b8 g') + inner(30, 48, w - 60, 19, html, 'b5'));
/* 마지막 장 아래쪽의 ⑤ 띠: 남은 한계와 "그래서 무엇" 한 줄 */
const tail5 = (y, h, lim, so, sy) => cardS({ x: 120, y, w: 1680, h, d: .5 }, inner(30, 16, 1620, 18, '⑤ Remaining limits', 'b8 m') + inner(30, 46, 1620, 19, lim, 'b5')
  + inner(30, sy || h - 48, 1620, 19, '<b class="g">So,</b> ' + so, 'b5'));
/* 변화 장: 위쪽 띠에 ①②, 아래에 왼쪽 원천 샘플 · 가운데 바뀐 것 하나 · 오른쪽 이 데이터의 샘플을 같은 가로선에 둔다.
 * 단계 0: ①② 띠와 원천 샘플, 1: 바뀐 것, 2: 새 샘플. 오른쪽 상자 안의 Hs(3, …)는 단계 3에 나온다 */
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
 * 문항 한 건이 학습 데이터가 되는 경로. 칸 아래 회색 글자는 축 띠의 축 이름이다. 점선 칸은 일부 데이터에만 있다. */
/* 칸: [x, y, w, h, 이름, 바꾼 PART, 점선, 칸 아래 축 이름] */
const PMAP = {
  web: [0, 214, 128, 44, 'web · docs', [2, 3, 5], 0], book: [0, 308, 128, 44, 'textbooks', [3, 4], 0], synth: [0, 402, 128, 44, 'LLM synth.', [3], 0],
  extract: [170, 308, 128, 44, 'make items', [2, 3, 5], 0, 'Source'], ref: [320, 308, 128, 44, 'ref. answer', [3, 4], 0, 'Basis'], form: [470, 308, 128, 44, 'ans. format', [3, 4, 5], 0, 'Format'], filt: [620, 308, 128, 44, 'filter', [4, 5], 0, 'Level · Leak'],
  trace: [794, 178, 128, 44, 'responses', [3], 0], sft: [944, 178, 128, 44, 'SFT train', null, 0], verify: [794, 438, 128, 44, 'grader', [4, 5], 0], rl: [944, 438, 128, 44, 'RL train', null, 0] };
/* r = 0: [PART 번호, 이름, 바꾼 칸], r = PART 번호: [데이터, 가리키는 칸, 바꾼 것] */
const PNOTES = {
  0: [[2, 'PART 2 Origin', 'Q&A recovered from web documents'], [3, 'PART 3 Sources', 'textbooks · docs · synthesis'], [4, 'PART 4 Verify · refine', 'short answers, refining, decontam.'], [5, 'PART 5 2026', 'failure-driven, 9-way MCQ, rubrics']],
  2: [['MAmmoTH2', ['web', 'extract'], 'recovers 10M Q&A from a web corpus']],
  3: [['SCP-116K', ['book', 'extract', 'ref'], 'problem-solution pairs from textbooks'], ['NaturalReasoning', ['web', 'extract', 'ref'], 'docs back-translated to Q + reference'],
    ['Nemotron-Science', ['synth', 'form', 'trace'], 'topic-set MCQ, GPT-OSS-120B traces']],
  4: [['WebInstruct-verified', ['ref', 'form', 'verify'], 'short checked answers, model verifier'], ['MegaScience', ['book', 'ref', 'filt'], 'answers refined on source, decontam.']],
  5: [['Logics-STEM', ['web', 'extract'], 'QA from docs near failed questions'], ['Golden Goose', ['form', 'verify'], 'free-form Q&A to 9-way fill-in MCQ'], ['Dr. SCI', ['form', 'filt', 'verify'], 'split verifiable · open-ended, rubrics']] };
/* 고정 선: 세 원천이 공통 경로로 모였다가 SFT · RL로 갈린다. 고리: 1단계 모델이 틀린 질문으로 문서를 다시 찾는다(Logics-STEM) */
const PWIRES = (() => { const ar = (x1, y1, x2, y2) => AR(x1, y1, x2, y2, 'var(--mute)', 2), ln = (x1, y1, x2, y2) => L(x1, y1, x2, y2, 'stroke:var(--mute);stroke-width:2');
  return B(-20, 110, 1270, 480, 'var(--line)', 'var(--soft)', 20) + T(0, 140, 'How one item becomes training data', { a: 'start', z: 17, b: 700, c: 'mute' })
    + ln(128, 236, 146, 236) + ln(128, 424, 146, 424) + ln(146, 236, 146, 424) + ar(128, 330, 169, 330)
    + [[298, 319], [448, 469], [598, 619]].map(([a, b]) => ar(a, 330, b, 330)).join('')
    + ln(748, 330, 770, 330) + ln(770, 200, 770, 460) + ar(770, 200, 793, 200) + ar(770, 460, 793, 460) + ar(922, 200, 943, 200) + ar(922, 460, 943, 460)
    + ln(1008, 178, 1008, 150) + ln(1008, 150, 30, 150) + ar(30, 150, 30, 213) + T(560, 142, 're-retrieve docs for questions the stage-1 model failed', { a: 'start', z: 16, b: 700, c: 'mute' }); })();
const PMAPCFG = { M: PMAP, notes: PNOTES, wires: PWIRES, nx: 1300, ny: 350, z: 18, sub: 'Pipeline map',
  foot: ['Green border = cell changed by this deck’s data, number = PART that changed it. Gray text under a cell is its axis-band name. Conceptual: not every dataset passes every cell.',
    'Green border = cell changed by this PART’s data, number = dataset on the right, faded text = changed in another PART. Gray text under a cell is its axis-band name.'] };
/* 샘플 안의 줄: 글자 크기 z, 색 class */
const ln = (x, y, w, z, html, cls) => inner(x, y, w, z, html, cls || 'b5');
/* 이 글꼴은 숫자 사이 공백이 좁아 숫자 나열이 붙어 보이므로 공백을 두 칸으로 넓힌다 */
const ns = (t) => t.replace(/ /g, '&nbsp;&nbsp;');
/* 축 띠: 5칸 중 on에 든 칸만 초록 */
const AX = ['Source', 'Basis', 'Format', 'Level', 'Leak'];
const AXN = ['Question source', 'Answer evidence', 'Verifiability and answer format', 'Difficulty filtering', 'Contamination · dedup'];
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
/* 작은 표(SVG): rows[0]은 머리글, xs는 열의 x, hi(i,j)가 참이면 초록 */
const mtab = (rows, xs, w, hi) => rows.map((r, i) => r.map((c, j) => { const h = i && hi && hi(i, j);
  return T(xs[j], 30 + i * 50, c, { a: 'start', z: i ? 20 : 18, b: i === 0 ? 700 : (h ? 800 : 600), c: i === 0 ? 'mute' : (h ? 'g' : 'ink') }); }).join('')
  + (i ? L(0, 8 + i * 50, w, 8 + i * 50) : '')).join('');
/* 숫자 카드 줄: [큰 숫자, 설명] */
const stat = (x, y, w, big, txt, hi) => inner(x, y, w, 40, big, hi ? 'b8 g' : 'b8') + inner(x, y + 60, w, 19, txt, 'b5 m');


const P = {
  mam: ['MAmmoTH2: Scaling Instructions from the Web', 2024, '2405.03548'],
  scp: ['SCP-116K: A High-Quality Problem-Solution Dataset and a Generalized Pipeline for Automated Extraction in the Higher Education Science Domain', 2025, '2501.15587'],
  nr: ['NaturalReasoning: Reasoning in the Wild with 2.8M Challenging Questions', 2025, '2502.13124'],
  ln: ['Llama-Nemotron: Efficient Reasoning Models', 2025, '2505.00949'],
  gr: ['General-Reasoner: Advancing LLM Reasoning Across All Domains', 2025, '2505.14652'],
  ms: ['MegaScience: Pushing the Frontiers of Post-Training Datasets for Science Reasoning', 2025, '2507.16812'],
  ls: ['Logics-STEM: Empowering LLM Reasoning via Failure-Driven Post-Training and Document Knowledge Enhancement', 2026, '2601.01562'],
  gg: ['Golden Goose: A Simple Trick to Synthesize Unlimited RLVR Tasks from Unverifiable Internet Text', 2026, '2601.22975'],
  dr: ['Improving Data and Reward Design for Scientific Reasoning in Large Language Models', 2026, '2602.08321'],
};
const pp = (k) => paper.apply(null, P[k]);
const sep = (y) => '<div class="abs" style="left:30px;right:30px;top:' + y + 'px;border-top:1.5px solid var(--line)"></div>';
const ms2 = 'm/s<sup>2</sup>';

/* ---------- 표지 ---------- */
slides.push({ part: 'cover', plain: true, title: 'Science', short: 'Cover', cues: [],
  body: el({ cls: 'cover-green', rel: true, k: 'wipe' }) + coverBlocks()
    + el({ cls: 'cover-meta', d: .5 }, '2026-12')
    + el({ tag: 'h1', cls: 'cover-title', d: .45, style: 'top:360px;font-size:104px;line-height:1.15' }, 'Science')
    + el({ x: 128, y: 700, d: .8, cls: 'b7', style: 'font-size:30px;color:var(--k)' }, 'MAmmoTH2 → rubrics, agentic science · 9 key datasets') });

/* ---------- PART 1 개요 ---------- */
{
  const K = [['Origins · 2024', 'Harvesting web Q&A', '<b class="g">Harvested Q&A</b> already on the web', [['MAmmoTH2', '10M']]],
    ['Source branch · 2025 H1', 'Where do questions come from?', 'Textbook extraction, back-translation and <b class="g">GPQA-style synthesis</b>, side by side', [['SCP-116K', '116,756 problems'], ['NaturalReasoning', '2.8M'], ['Nemotron-Science', '708,920']]],
    ['Verify · refine branch · mid 2025', 'Can the answers be trusted?', 'Short answers with model verifiers and <b class="g">textbook evidence</b> became shared sources', [['WebInstruct-verified', '~230K'], ['MegaScience', '1,261.5K']]]];
  slides.push({ part: 'p1', sub: 'Conclusion', title: 'Science data split over where questions and answers\ncome from, **up to separating verifiable and open-ended**', short: 'Conclusion',
    cues: [cue('Scope', 'Math is covered in deck 01, science coding in deck 02, and domain mixing (GURU, Webscale-RL) in deck 17')],
    foot: foot('MegaScience 1,261.5K = 651.8K + 436.4K + 173.3K(MegaScience Table 4).'),
    body: K.map((k, i) => cardS({ x: 120 + i * 570, y: 352, w: 540, h: 424, d: .2 + i * .12, cls: i === 2 ? 'gl' : '', head: k[0] },
      inner(30, 90, 480, 26, k[1], 'b8') + inner(30, 134, 480, 20, k[2], 'b5') + sep(206)
      + k[3].map((m, j) => inner(30, 222 + j * 48, 280, 19, m[0], 'b7') + inner(310, 222 + j * 48, 210, 19, m[1], 'b7 m')).join(''))).join('')
      + cardS({ x: 120, y: 796, w: 1680, h: 144, d: .6, cls: 'gl', head: 'In 2026' },
        inner(40, 80, 1600, 23, 'Grading verifiable items by rules and open-ended ones <b class="g">by rubrics</b> (Dr. SCI) became the default; H2 widens to paper sources and agentic tasks', 'b5')) });
}
/* 동기 ① 표현 다양성 */
{
  const rows = [['Model answer', 'Physically', 'String match'], [ns('6 N'), 'correct', '<span class="g">match</span>'], [ns('6.0 N'), 'correct', '<span class="am">no match</span>'],
    [ns('6 kg') + '·' + ms2, 'correct', '<span class="am">no match</span>'], [ns('0.006 kN'), 'correct', '<span class="am">no match</span>']];
  slides.push({ part: 'p1', sub: 'Why it is hard ① Expression', short: 'Why: expression',
    title: 'Science answers vary in units and significant figures,\nso **string matching discards correct answers**',
    cues: [cue('Later slides', 'WebInstruct-verified judges answer equivalence with a model verifier instead of rules')],
    foot: foot('Problem and answers are illustrative. F = ma = 2 × 3 = 6 N.'),
    body: cardS({ x: 120, y: 352, w: 620, h: 588, d: .2, head: 'Problem and reference answer' },
      inner(36, 92, 548, 21, '<b>Problem</b>: what force accelerates a 2 kg object at 3 ' + ms2 + '?', 'b5') + sep(220)
      + inner(36, 244, 548, 19, 'Reference answer', 'b7 m') + inner(36, 280, 548, 34, ns('6 N'), 'b8'))
      + table(765, 352, [300, 290, 400], rows, 72, 20, null, .35)
      + cardS({ x: 765, y: 760, w: 1035, h: 180, d: .5, cls: 'gl', head: 'Reward from rule-based grading' },
        inner(40, 88, 960, 22, '<b class="am">Only 1</b> of 4 correct answers gets the reward', 'b5')) });
}
/* 동기 ② 서술형 */
{
  const ans = (y, tag, txt, cls) => '<div class="abs" style="left:30px;right:30px;top:' + y + 'px;height:150px;border-radius:12px;background:var(--soft)"></div>' + inner(52, y + 16, 520, 19, tag, 'b7 m') + inner(52, y + 52, 520, 20, txt, cls || 'b5');
  const rub = [['Essential', 'The inhibitor competes with the substrate for the active site', 'A meets · B meets'], ['Important', 'With enough substrate, the same Vmax is reached', 'A meets · B misses'], ['Pitfall', 'Says Vmax decreases', 'B hits it → penalty']];
  slides.push({ part: 'p1', sub: 'Why it is hard ② Open-ended', short: 'Why: open-ended',
    title: 'Open-ended answers cannot be matched in one line,\nso **grading criteria must be split into items**',
    cues: [cue('Later slides', 'Dr. SCI attaches rubric items to each open-ended question')],
    foot: foot('Question, answers and rubric items are illustrative. Item names are three of Dr. SCI’s four categories.'),
    body: cardS({ x: 120, y: 352, w: 640, h: 588, d: .2, head: 'Mechanism question' },
      inner(36, 88, 568, 20, '<b>Question</b>: why does a competitive inhibitor raise Km but leave Vmax unchanged?', 'b5')
      + ans(170, 'Answer A: worded differently from the reference', 'It fights for the active site; plenty of substrate pushes the inhibitor out, so max rate stays')
      + ans(340, 'Answer B: fluent but partly wrong', 'The inhibitor blocks substrate binding, so Km rises and Vmax also drops', 'b5'))
      + cardS({ x: 785, y: 352, w: 1015, h: 588, d: .4, cls: 'gl', head: 'Grading criteria split into items' },
        rub.map((r, i) => inner(40, 92 + i * 140, 190, 20, r[0], i === 2 ? 'b8 am' : 'b8 g') + inner(240, 92 + i * 140, 735, 20, r[1], 'b5') + inner(240, 132 + i * 140, 735, 19, r[2], 'b5 m')).join('')) });
}
/* 동기 ③ 원천 지도 */
{
  const S = [['Web Q&A', 'Q&A sites · general documents', 'Large, but mixed with items lacking answers or with broken formats', 'MAmmoTH2 · NaturalReasoning'],
    ['Textbooks · exams', 'University textbooks · exam PDFs', 'Reference answers have evidence, but digitizing and extraction are costly', 'SCP-116K · MegaScience'],
    ['Papers', 'Peer-reviewed papers · arXiv', 'Recent and expert, but answers are mostly open-ended', 'WildSci · SPARK'],
    ['LLM synthesis', 'GPQA-style multiple choice', 'Any desired format, but close to eval items, so contamination risk', 'Nemotron-Science · Logics-STEM']];
  slides.push({ part: 'p1', sub: 'Why it is hard ③ Sources', short: 'Why: sources',
    title: 'Science items are spread over web, textbooks, papers\nand synthesis, and **answer quality differs by source**',
    cues: [cue('Later slides', 'The three source-branch datasets each dug into textbooks, general documents or synthesis')],
    foot: foot('Pros and cons per source are collected from the datasets on later slides.'),
    body: S.map((s, i) => cardS({ x: 120 + i * 425, y: 352, w: 400, h: 588, d: .2 + i * .1, cls: i === 1 ? 'gl' : '', head: s[0] },
      inner(28, 88, 344, 20, s[1], 'b7 m') + sep(150) + inner(28, 172, 344, 21, s[2], 'b5') + sep(400) + inner(28, 420, 344, 19, s[3], 'b7'))).join('') });
}
/* 계보도: 행은 시기, 화살표 라벨은 앞 데이터의 남은 한계. "출처:"가 붙은 라벨은 뒤 데이터의 문제가 앞 데이터가 아닌 곳에서 왔음을 뜻한다 */
{
  const W = 250, H = 50, RP = 120, C = [130, 440, 750, 1060, 1380], CY = 5 * RP - 30;
  const RL = ['2024', '2025-01~02', '2025-05', '2025-07', '2026-01~02'];
  const ST = { o: ['var(--soft2)', 'var(--soft)'], s: [NEW, 'var(--gs)'], r: [INK, 'var(--soft)'], c: ['var(--soft2)', 'none'] };
  const N = {}, nd = (id, c, r, name, sub, k) => { const x = C[c], y = r * RP; N[id] = { x, y };
    return B(x, y, W, H, ST[k][0], ST[k][1], 10) + T(x + W / 2, y + 22, name, { z: 19, b: 800 }) + T(x + W / 2, y + 43, sub, { z: 16, b: 500, c: 'mute' }); };
  let s = RL.map((r, i) => T(0, i * RP + 31, r, { a: 'start', z: 17, b: 700, c: 'mute' })).join('') + T(0, CY + 31, '2026 cand.', { a: 'start', z: 17, b: 700, c: 'mute' });
  s += [['MA', 2, 0, 'MAmmoTH2', '10M web Q&A harvested', 'o'],
    ['SC', 0, 1, 'SCP-116K', 'textbook problem-solutions', 's'], ['NR', 2, 1, 'NaturalReasoning', '2.8M doc-based questions', 's'],
    ['NS', 1, 2, 'Nemotron-Science', 'topic-guided MCQ synthesis', 's'], ['WV', 4, 2, 'WebInstruct-verified', 'short answer + model verifier', 'r'],
    ['MS', 1, 3, 'MegaScience', 'textbook refs · decontam.', 'r'],
    ['GG', 1, 4, 'Golden Goose', 'open text → 9-way MCQ', 's'], ['LS', 2, 4, 'Logics-STEM', 'retrieval for failed items', 's'], ['DR', 4, 4, 'Dr. SCI', 'verifiable · open-ended split', 'r']].map((a) => nd.apply(null, a)).join('');
  s += [['SPARK', 'paper-skeleton synthesis'], ['WildSci', 'papers → MCQ'], ['K2-Horizon', '9,220 sandbox tasks'], ['Feynman-0 Flash', 'physics agentic RL'], ['P1', '5,065 olympiad physics']]
    .map((c, i) => B(130 + i * 312, CY, 290, H, ST.c[0], ST.c[1], 10, 1) + T(275 + i * 312, CY + 22, c[0], { z: 19, b: 800, c: 'mute' }) + T(275 + i * 312, CY + 43, c[1], { z: 16, b: 500, c: 'mute' })).join('');
  const opt = (c, r, t) => T(C[c] + W / 2, r * RP + 31, t, { z: 17, b: 500, c: 'mute' });
  s += opt(0, 0, 'SciInstruct (2024)') + opt(0, 3, 'GURU · Webscale-RL (17 deck)') + opt(0, 4, 'BioAlchemy');
  const E = (x1, y1, x2, y2, c) => AR(x1, y1, x2, y2, c, 2.5);
  /* 화살표 라벨: 줄 배열을 20px 간격으로 쓴다 */
  const lab = (x, y, lines, a, g) => lines.map((t, i) => T(x, y + i * (g || 20), t, { a, z: 16, b: 600 })).join('');
  const e = E(875, H, 875, RP - 2, NEW) + lab(860, 78, ['extracts only in-doc questions', 'GPQA 25.37 at 1.5M'], 'end')
    + E(1000, 30, 1470, 2 * RP - 2, INK) + lab(1180, 62, ['LLM refining: 10% hallucination', 'no short final answer'], 'start')
    + E(230, RP + H, 440, 3 * RP + 15, INK) + lab(300, 205, ['19K leaks n-gram missed', 'excluded: low scores'], 'start')
    + E(770, RP + H, 670, 3 * RP - 2, INK) + lab(725, 200, ['noisy web references', '18% lack a reference'], 'end')
    + E(565, 2 * RP + H, 565, 3 * RP - 2, INK) + lab(550, 312, ['MCQ only', 'SciBench 23.44', '164K para.'], 'end', 18)
    + E(875, RP + H, 875, 4 * RP - 2, NEW) + E(650, 2 * RP + H, 800, 4 * RP - 2, NEW) + lab(890, 300, ['provides sources (two arrows)', 'source: external', 'static SFT misses failure areas'], 'start')
    + E(565, 3 * RP + H, 565, 4 * RP - 2, NEW) + lab(550, 438, ['SFT only · RL reward left for later', 'source: external · RLVR data saturated'], 'end')
    + E(690, 3 * RP + 35, 1400, 4 * RP - 2, INK) + lab(1020, 395, ['verified for SFT only', 'easy items · broken references'], 'start')
    + E(1505, 2 * RP + H, 1505, 4 * RP - 2, INK) + lab(1490, 320, ['short answers only ·', 'hackable model reward'], 'end')
    + E(1000, RP + 45, 1420, 4 * RP - 2, INK) + lab(1120, 215, ['of the released 1.15M,', '210K lack references'], 'start');
  const LG = [['o', 'Origins'], ['s', 'Source branch'], ['r', 'Verify · refine'], ['c', '2026 cand. (open problems)']];
  const lg = LG.map((g, i) => { const x = (i % 2) * 210, y = Math.floor(i / 2) * 38; return B(x, y, 28, 24, ST[g[0]][0], ST[g[0]][1], 6, g[0] === 'c') + T(x + 38, y + 19, g[1], { a: 'start', z: 17, b: 600 }); }).join('')
    + T(0, 98, 'Gray text: datasets without their own slide', { a: 'start', z: 17, b: 600, c: 'mute' });
  slides.push({ part: 'p1', sub: 'Lineage map', title: 'From web Q&A harvesting split\n**source and verify branches**', short: 'Lineage map',
    foot: foot('18% lack a reference = 100% − 81.68% (NaturalReasoning §3.4). 210K is based on the released 1.15M (Dr. SCI Appendix A.1).'),
    cues: [cue('How to read', 'Arrows point from a dataset used as a source or whose limit was inherited, and labels are the remaining limits of the earlier dataset. Labels with "source:" mean the later dataset’s problem came from an outside event or another training method')],
    body: svg(1340, 196, 460, 110, G(.1, lg)) + svg(120, 320, 1680, 620, G(.15, s) + G(.3, e)) });
}
/* 차별점 축 */
{
  const axCard = (x, w, i, def, ex, rival, d) => cardS({ x, y: 352, w, h: 588, d, head: AXN[i] },
    sv(30, 84, w - 60, 50, axStrip(0, 0, [i])) + inner(30, 146, w - 60, 21, def, 'b7')
    + '<div class="abs" style="left:30px;right:30px;top:226px;height:196px;border-radius:12px;background:var(--soft)"></div>' + inner(52, 242, w - 104, 20, ex, 'b5')
    + inner(30, 444, w - 60, 20, rival, 'b5 m'));
  slides.push({ part: 'p1', sub: 'Axes ① Item side', short: 'Axes: items',
    title: 'Three item-side axes ask where questions and answers\ncome from and **in what format they are graded**',
    cues: [cue('Reading the axis band', 'The five-cell band at the top right of each data slide shows these five axes; only the axes that dataset dug into are green')],
    foot: foot('Values in the example boxes are illustrative.'),
    body: axCard(120, 540, 0, 'Are questions taken from the web, textbooks, papers or LLM synthesis?', 'Questions on web Q&A pages<br>End-of-chapter textbook problems<br>Claims and evidence in papers<br>Synthetic MCQs modeled on GPQA', 'Where they compete: source difficulty · expertise · copyright · scale', .2)
      + axCard(690, 540, 1, 'Is the reference answer taken from the source or newly made by a teacher model?', '<b>Source evidence</b>: 6 N confirmed in the textbook solution<br><b>Teacher-made</b>: a model solves it and writes 6 N', 'Where they compete: keeping source evidence makes answers trustworthy but harder to scale', .32)
      + axCard(1260, 540, 2, 'Built as MCQ, short answer or open-ended, and graded how?', 'One of (A)–(D) → rule<br>2.5 ' + ms2 + ' → model verifier<br>Mechanism paragraph → rubric', 'Where they compete: rewarding by rule matching, model verifier or rubric', .44) });
  slides.push({ part: 'p1', sub: 'Axes ② Filtering side', short: 'Axes: filtering',
    title: 'Two filtering-side axes ask how easy items and\n**benchmark paraphrases are filtered out**',
    cues: [],
    foot: foot('The processing in the example boxes is taken from datasets on later slides (Dr. SCI, MegaScience, Logics-STEM).'),
    body: axCard(120, 825, 3, 'Are easy items filtered by model rollout success rate?', '8 rollouts per item<br>All 8 correct → <b>removed</b> · 3 correct → kept', 'Where they compete: all drop "items solved every time" but differ in reference model and threshold', .2)
      + axCard(975, 825, 4, 'How is semantic overlap with eval items such as GPQA · MMLU-Pro removed?', 'A benchmark paraphrase with only words changed<br>13-gram matching misses it → <b>embedding search + LLM judge</b> catches it', 'Where they compete: growing stronger, from n-grams to embedding search and LLM judges', .32) });
}

mapSlide(PMAPCFG, 'p1', 0, 'Science datasets changed different pipeline cells,\nfrom **item sources to answer formats and graders**', 'Pipeline map');

/* ---------- PART 2 출발점 ---------- */
mapSlide(PMAPCFG, 'p2', 2, 'MAmmoTH2 set the base path:\n**recover Q&A pairs from web documents**', 'Origin map');
/* 논문마다 첫 장(변화 장)의 위쪽 띠에 ① 막힌 점과 ② 핵심 통찰, 마지막 장에 ④ 근거(조건 포함)와 ⑤ 남은 한계를 둔다 */
chg({ part: 'p2', sub: 'MAmmoTH2: what changed', short: 'MAm change', ax: [0, 1],
  title: 'MAmmoTH2 replaced instruction data\nwith **Q&A already on the web**',
  why: 'Synthetic instruction data grown from seeds by GPT-4 is biased, low in diversity and hallucination-heavy, and open training data is mostly math. The paper does not quantify the earlier data’s failures',
  key: 'High-quality Q&A is already scattered across pretraining corpora at scale, and the step of refining harvested Q&A with an LLM was seen to decide quality',
  head: 'What if Q&A already on the web replaces written instructions?',
  left: ['Previous instruction data: human-written or GPT-4 synthetic', ln(22, 60, 640, 21, '<b>Instruction</b>: by humans, or GPT-4 grown from seeds', 'b5') + ln(22, 120, 640, 21, '<b>Response</b>: written by humans or GPT-4', 'b5')
    + ln(22, 220, 640, 21, 'Synthetic data is biased · hallucinating; open data leans to math', 'b8 am')],
  op: 'Harvest Q&A from the pretraining web corpus',
  cues: [cue('Why selected', 'The abstract reports MATH · GSM8K gains, so it is not science-specific data, but NaturalReasoning · WebInstruct-verified · MegaScience inherited its web Q&A harvesting')],
  right: ['WebInstruct sample: Q&A pulled from a web page', ln(22, 60, 660, 20, '<b>Source</b>: a Q&A page on a college physics homework site', 'b5')
    + ln(22, 116, 660, 20, '<b>Instruction</b>: the question on the page', 'b5') + ln(22, 172, 660, 20, '<b>Response</b>: the page’s answer, polished by an open LLM', 'b5')
    + ln(22, 250, 660, 20, 'Uses answers people already wrote as evidence', 'b8 g')],
  foot: foot(pp('mam') + ' §1 · §2.1 · §2.2. Sample content is illustrative.') });
{
  const tb = mtab([['Eval', 'Before', 'Math subset', 'Science subset'], ['MMLU-STEM', '51.4', '51.6', '58.9'], ['ARC-C', '77.6', '74.1', '83.6']], [0, 260, 450, 700], 900, (i, j) => j === 3);
  slides.push({ part: 'p2', sub: 'MAmmoTH2: build', short: 'MAm build', ax: [0, 1],
    title: 'Synthetic instructions were biased; refining 10M web\nQ&A lifted **GPQA from 24.7 to 32.4**',
    cues: [],
    foot: foot(pp('mam') + ' §4.1 Table 2 · §5.3 Table 5 · §5.4.'),
    body: flowCard([['Recall relevant documents', 'Pretraining web corpus'], ['Extract instruction-response pairs', 'Questions and answers in documents'], ['Refine with an open LLM', 'The step the paper calls decisive for quality', 1], ['10M naturally occurring instructions', 'Used to train MAmmoTH2']])
      + proof(800, '④ Weak controlled comparison: Mistral-7B, field only', sv(40, 84, 920, 160, tb)
        + inner(40, 252, 920, 19, 'Subset sizes are not given. The headline from training on full WebInstruct is GPQA 24.7 → 32.4, MATH 11.2 → 36.7, not a comparison with earlier data under the same conditions', 'b5 m'))
      + tail5(768, 172, 'Noise remains after refining: in a human check of 50 refined items, 78% improved but 10% gained hallucinations. NaturalReasoning later measured GPQA dropping when scaled to 1.5M, and General-Reasoner found most items have no verifiable answer',
        'when using harvested web Q&A, spot-check the refined output, and for RL secure short verifiable answers separately') });
}

/* ---------- PART 3 원천 갈래 ---------- */
mapSlide(PMAPCFG, 'p3', 3, 'The source branch changed\n**where questions and reference answers come from**', 'Source map');
chg({ part: 'p3', sub: 'SCP-116K: what changed', short: 'SCP change', ax: [0, 1],
  title: 'SCP-116K pulled problems from educational material\nand **paired them with solutions**',
  why: 'Curated math data grew, but university-level science problem-solution data is scarce. Existing science data is GPT-4 synthetic (CAMEL physics, 20,000 pairs) or K-12 level (ScienceQA, 21,208 items)',
  key: 'The paper gives no one-line claim. Read from the method: pulling and pairing problems and solutions from real educational material secures quality and difficulty',
  head: 'What if problems come from university material, not synthesis?',
  left: ['Source: heterogeneous educational material', ln(22, 60, 640, 20, '<b>Exercise 3.2</b>: find the pH of 0.1 M acetic acid at 25 °C', 'b5') + ln(22, 100, 640, 20, '(K<sub>a</sub> = 1.8 × 10<sup>−5</sup>)', 'b5')
    + ln(22, 160, 640, 20, '<b>Appendix B</b>: solution to 3.2 …', 'b5') + ln(22, 230, 640, 21, 'Problem and solution are on different pages', 'b8 am')],
  op: 'extract problems and solutions, pair and verify', metric: 'GPQA-D, same 32B distill.', B: [54.04, '54.04 (CAMEL)'], A: [58.08, '58.08 (SCP 1K)'], keep: 'Qwen2.5-32B-Instruct, STILL-2 data with 1,000 science items swapped', labs: ['Before', 'After', 'Changed', 'Held fixed'], labs5: ['① Where it was stuck', '② Key insight'],
  right: ['SCP-116K sample: problem-solution pair', ln(22, 60, 660, 20, '<b>Problem</b>: pH of 0.1 M acetic acid?', 'b5')
    + ln(22, 116, 660, 20, '<b>Solution</b>: [H<sup>+</sup>] = √(K<sub>a</sub> · 0.1) ≈ 1.34 × 10<sup>−3</sup> M, pH ≈ 2.87', 'b5')
    + ln(22, 210, 660, 20, 'Solution taken from the original material', 'b8 g')],
  foot: foot(pp('scp') + ' Abstract · §2 · §4.2 Table 1. Problem and solution are illustrative. Bars: STILL-2 science part (CAMEL) vs swapped for 1,000 SCP-116K items. Bars start at 0.') });
{
  const bars = vbars([['STILL-2 original (CAMEL science)', 54.04, 'var(--soft2)', '54.04'], ['Science → 1,000 SCP-116K', 58.08, NEW, '58.08', 'g']], 50, 15, 120, 420, 240, 165);
  slides.push({ part: 'p3', sub: 'SCP-116K: build', short: 'SCP build', ax: [0, 1],
    title: 'No university science problems; pulling from 467 books\nraised **GPQA-D from 54.04 to 58.08**',
    cues: [],
    foot: foot(pp('scp') + ' §3.1 · §3.5 · §3.6 · §4.2 Table 1 · 19K and 53.68 are from MegaScience (arXiv:2507.16812) §5.1 Table 6. The abstract calls 116,756 "pairs", unlike the body. Bars start at 50.'),
    body: flowCard([['Search 6.69M academic documents', '4,270 candidates → 467 high-quality sources'], ['Extract problems · solutions, filter quality', 'Drop partial extracts · external refs → 116,756 problems'], ['Pair by number and semantic similarity', '', 1], ['GPT-4o verification', '43,000 verified problem-solution pairs', 1]])
      + proof(800, '④ Controlled comparison: 32B distill, science data only', sv(40, 90, 920, 210, bars)
        + inner(40, 300, 920, 19, 'Condition: Qwen2.5-32B-Instruct (47.47 before training) trained on STILL-2 distillation data. distill-mix, adding 1,000 items picked by similarity to GPQA-Diamond, scores 58.59, a selection fitted to the eval set', 'b5 m'))
      + tail5(768, 172, 'The paper has no limitations section. The 116,756 in the name is the post-filter problem count; verified pairs are 43,000. MegaScience later found 19K benchmark leaks with an LLM judge, and SFT of Qwen2.5-7B on decontaminated SCP-116K averaged 53.68, below Instruct (58.80), so it was dropped from the mix',
        'run a benchmark contamination check even on data extracted from educational material') });
}
chg({ part: 'p3', sub: 'NaturalReasoning: what changed', short: 'NR change', ax: [0, 1],
  title: 'NaturalReasoning back-translated documents\ninto **questions and references**',
  why: 'Existing reasoning data is stuck in math with short, easily verified answers and derives from benchmarks. In Llama3.1-8B-Base SFT, WebInstruct scores GPQA 29.02 at 500K but drops to 25.37 at 1.5M',
  key: 'Hard, diverse questions were seen as sample-efficient in post-training, so new questions should be synthesized from documents rather than extracting questions already there',
  head: 'What if questions are made from general documents, not Q&A?',
  left: ['Source: pretraining docs (DCLM-baseline)', ln(22, 60, 640, 20, '… a rule of thumb says reaction rates roughly double for every 10 °C rise. It holds well near room temperature for reactions with activation energies around 50 kJ/mol …', 'b5 m')
    + ln(22, 240, 640, 21, 'Not a question, and no separate answer', 'b8 am')],
  op: 'back-translate docs to a question + reference answer', metric: 'GPQA-D, same R1 · 8B', B: [37.8, '37.8 (OT-114k)'], A: [43.1, '43.1'], keep: 'teacher DeepSeek-R1 · student Llama3.1-8B-Instruct · 100K each', labs: ['Before', 'After', 'Changed', 'Held fixed'], labs5: ['① Where it was stuck', '② Key insight'],
  right: ['NaturalReasoning sample', ln(22, 60, 660, 20, '<b>Question</b>: by what factor does the rate of a 50 kJ/mol reaction grow from 300 K to 310 K?', 'b5')
    + ln(22, 160, 660, 20, '<b>Reference</b>: about 1.9×', 'b5') + ln(22, 240, 660, 20, 'Builds question and answer from the document’s knowledge', 'b8 g')],
  foot: foot(pp('nr') + ' §1 · §2.2 · §5 · Table 2(a). Document and item are illustrative. 1.9 ≈ exp[(50000 / 8.314)(1/300 − 1/310)]. Bars: Appendix G Table 8 (OpenThoughts-114k vs NaturalReasoning). Bars start at 0.') });
{
  const tb = mtab([['Eval', 'NaturalReasoning', 'OpenThoughts-114k'], ['GPQA-Diamond', '43.1', '37.8'], ['MATH-500', '69.0', '82.2']], [0, 300, 600], 900, (i, j) => i === 1 && j === 1);
  slides.push({ part: 'p3', sub: 'NaturalReasoning: build', short: 'NR build', ax: [0, 1],
    title: 'Doc-grounded synthesis replaced math-bound questions:\nsame R1 · 100K, **GPQA-D 5.3 higher**',
    cues: [],
    foot: foot(pp('nr') + ' Appendix G Table 8 · §3.4 · Limitation · 210K from Dr. SCI (arXiv:2602.08321) Appendix A.1 (210K / 1.15M ≈ 18%). 5.3 = 43.1 − 37.8. Back-translation model per Table 1.'),
    body: flowCard([['DCLM-baseline · FineMath documents', ''], ['Detect hard reasoning content', ''], ['Llama-3.3-70B-Instruct writes question · reference', '2.8M questions (1.15M released)', 1], ['Used for distillation · RFT · DPO · RLVR', 'STEM · economics · social science']])
      + proof(800, '④ Controlled comparison: question source only', sv(40, 84, 920, 160, tb)
        + inner(40, 252, 920, 19, 'Condition: teacher DeepSeek-R1, student Llama3.1-8B-Instruct, 100K each after a length filter; same teacher, student and count. OpenThoughts is higher on math (MATH-500). The body’s scale comparison (Table 2(a)) uses different response models per dataset, so it is not questions alone', 'b5 m'))
      + tail5(768, 172, 'RL is only a 50-step GRPO pilot. Of 2.8M questions, 81.68% have a reference, and 50.9% are long answers of 10+ words, hard to verify by rules. The paper admits noisy references, and Dr. SCI later noted 210K of the released 1.15M lack references',
        'filter out items without a reference first when using it for RLVR') });
}
chg({ part: 'p3', sub: 'Nemotron-Science: what changed', short: 'NS change', ax: [0, 2],
  title: 'Nemotron-Science synthesized science items\nas **topic-guided MCQs**',
  why: 'The paper does not state limits of earlier science data. Its only stated motive: in early LN-Nano runs, accuracy on chemistry, a major GPQA-D area, was especially low, so chemistry data was added; no figures',
  key: 'The paper gives no one-line claim. Read from the method: synthesizing MCQs with set field · subtopic · difficulty and multiplying variants gives diverse, scalable science items',
  head: 'What if MCQs are synthesized by topic and difficulty?',
  left: ['Earlier version: Llama-Nemotron science items (2025-04)', ln(22, 60, 640, 20, '<b>Problem</b>: work done when 1 mol of ideal gas doubles its volume isothermally at 300 K? (A)–(D)', 'b5')
    + ln(22, 150, 640, 20, '<b>Made by</b>: Qwen2.5 writes MCQs on Nemotron-4-340B topics; DeepSeek-R1 traces', 'b5') + ln(22, 250, 640, 21, 'Chemistry accuracy was especially low', 'b8 am')],
  op: '2025-12 v1: GPQA-topic items + GPT-OSS-120B traces', op2: 'v1 seeds: STEM part of Nemotron-Post-Training-Dataset-v1',
  right: ['Nemotron-Science-v1 MCQA sample', ln(22, 60, 660, 20, '<b>Problem</b>: wavelength of the hydrogen n = 3 → 2 line?', 'b5')
    + ln(22, 120, 660, 20, '(A) 122 nm &nbsp; (B) 486 nm &nbsp; (C) 656 nm &nbsp; (D) 103 nm', 'b5') + ln(22, 176, 660, 20, '<b>trace</b>: reasoning via the Rydberg formula', 'b5')
    + ln(22, 250, 660, 20, 'Answer (C): one option, so graded by rule', 'b8 g')],
  foot: foot(pp('ln') + ' §3.1.3 · §7.2 · ' + ref('nvidia/Nemotron-Science-v1 dataset card', 'https://huggingface.co/datasets/nvidia/Nemotron-Science-v1') + '. Items are illustrative. The card does not name the v1 RQA generator.') });
{
  const bars = vbars([['LN-Ultra after SFT', 66.4, 'var(--soft2)', '66.4'], ['LN-Ultra after GRPO', 76.0, NEW, '76.0', 'g'], ['Teacher DeepSeek-R1', 71.5, 'var(--soft2)', '71.5']], 60, 8, 60, 300, 200, 165);
  slides.push({ part: 'p3', sub: 'Nemotron-Science: build', short: 'NS build', ax: [0, 2],
    title: 'Weak chemistry led to more topic-guided MCQs, but\n**no control; 164K paraphrases**',
    cues: [],
    foot: foot(pp('ln') + ' §3.1.3 · §5.1 · Table 5 · ' + ref('Nemotron-Science-v1 card', 'https://huggingface.co/datasets/nvidia/Nemotron-Science-v1') + ' · 164K and SciBench from MegaScience (arXiv:2507.16812) §2.5 · Table 4 · Table 6 (612K − 447.4K ≈ 164K). 708,920 = 2.1% of 33,011,757 (card v1.1 table). Bars start at 60.'),
    body: flowCard([['Define fields · subtopics with Nemotron-4-340B', 'Includes StackOverflow Q&A · science 708,920'], ['Qwen2.5 writes MCQs by topic · difficulty + variants', ''], ['DeepSeek-R1 traces · majority-vote answer', 'Remove GPQA · MMLU · MMLU-Pro paraphrases', 1], ['2025-12 v1: GPT-OSS-120B traces', 'MCQA 174,155 + RQA 52,179 = 226,334']])
      + proof(800, '④ No controlled comparison: GPQA-Diamond headline', sv(40, 90, 920, 210, bars)
        + inner(40, 300, 920, 19, 'The paper has no comparison changing only science data. Before RL, items with a pass rate ≥ 0.75 over 8 LN-Super responses were dropped', 'b5 m'))
      + tail5(768, 172, 'The paper states no limits for its science data. MegaScience later checked the 708.9K version (not v1) with an LLM judge against 13 benchmarks and removed 164K of 612K deduplicated items as paraphrases; being MCQ-only, Qwen2.5-7B SFT on it tops MMLU-Pro at 62.87 but scores 23.44 on computational SciBench (Instruct 42.97)',
        'recheck GPQA-style data with embedding search and LLM judges over more benchmarks, and read MCQ scores with computational evals') });
}

/* ---------- PART 4 검증 · 정제 갈래 ---------- */
mapSlide(PMAPCFG, 'p4', 4, 'The verify-and-refine branch fixed\n**reference answers and formats** and decontaminated', 'Verify map');
chg({ part: 'p4', sub: 'WebInstruct-verified: what changed', short: 'WV change', ax: [2, 3], steps: 3,
  title: 'WebInstruct-verified turned web items into\n**short answers + model verifier**',
  why: 'Most of WebInstruct lacks an explicit answer to verify, so it cannot serve directly as reasoning tasks. Outside math · code, answers vary in form: on 50k pairs Gemini judged correct, a rule verifier agrees only 22.2%',
  key: 'Trace back to the human answer on the original page and keep only short verifiable answers; a context-aware generative verifier judging equivalence keeps rewards right despite different wording',
  head: 'What if only short answers remain, graded by a model?',
  left: ['Source: MAmmoTH2 web items', ln(22, 60, 640, 20, '<b>Question</b>: 3 N and 4 N forces act at right angles on a 2 kg object. Acceleration?', 'b5')
    + ln(22, 150, 640, 20, '<b>Response</b>: an LLM-polished paragraph; the final answer is buried in it', 'b5') + ln(22, 240, 640, 21, 'No short final answer, so no reward', 'b8 am')],
  op: 'Check the human answer on the page; keep only short answers', metric: 'GPQA, same 4B Zero RL', B: [37.9, '37.9 (rule)'], A: [39.4, '39.4 (model)'], keep: 'same data · Qwen3-4B-Base Zero RL 120 steps', labs: ['Before', 'After', 'Changed', 'Held fixed'], labs5: ['① Where it was stuck', '② Key insight'],
  right: ['WebInstruct-verified sample', ln(22, 60, 660, 20, '<b>Question</b>: the same question', 'b5') + ln(22, 112, 660, 20, '<b>Answer</b>: 2.5 ' + ms2 + ' · type Float · field Physics', 'b5 nw')
    + Hs(3, ln(22, 200, 660, 20, '<b>Grading</b>: the model verifier also accepts 5/2 ' + ms2, 'b8 g nw'))],
  foot: foot(pp('gr') + ' §1 · §3.1 · §5.3 · ' + ref('TIGER-Lab/WebInstruct-verified card', 'https://huggingface.co/datasets/TIGER-Lab/WebInstruct-verified') + '. Item is illustrative. a = 5 N / 2 kg. Bars: same values as the build slide; the Before bar uses a rule verifier on the same data. Bars start at 0.') });
{
  const tb = mtab([['Eval', 'Rule verifier', 'Model verifier (1.5B)'], ['MMLU-Pro', '58.1', '60.1'], ['GPQA', '37.9', '39.4']], [0, 300, 600], 900, (i, j) => j === 2);
  slides.push({ part: 'p4', sub: 'WebInstruct-verified: build', short: 'WV build', ax: [2, 3],
    title: 'Rule grading missed correct answers; a new verifier\nlifted **GPQA by 1.5 on the same 4B**',
    cues: [],
    foot: foot(pp('gr') + ' §3.1 · §3.2 · §5.1 Table 4 · §5.2 Table 5 · Appendix A.1 · ' + ref('TIGER-Lab/WebInstruct-verified card', 'https://huggingface.co/datasets/TIGER-Lab/WebInstruct-verified') + '. Filter criteria match between paper §3.1 and the card.'),
    body: flowCard([['Trace back to the original web page', 'Removed if no human-written answer'], ['Gemini-1.5-Pro selects short-answer items', 'About 1M in between', 1], ['8 candidate answers from Gemini-2.0-Flash', 'Drop all-wrong · all-correct · pre-college math', 1], ['~230K · 11 answer types · 16 fields', '']])
      + proof(800, '④ Controlled comparison: 4B Zero RL, verifier only', sv(40, 84, 920, 160, tb)
        + inner(40, 252, 920, 19, 'Same Qwen3-4B-Base, 120-step Zero RL. The rule verifier plateaus around step 60. On the data side: on Qwen2.5-14B-Base, full data vs math only gives GPQA 43.4 vs 38.9', 'b5 m'))
      + tail5(768, 172, 'Experiments are limited to Zero RL and skip code · olympiad math. Keeping only short answers (~1M → ~230K) dropped open-ended items, and the verifier was trained for short answers. Removing all-correct items used Gemini-2.0-Flash, not the target model',
        'reward science items with varied answer forms by a model verifier instead of rules, and give open-ended items their own grading') });
}
chg({ part: 'p4', sub: 'MegaScience: what changed', short: 'MS change', ax: [1, 4], steps: 3,
  title: 'MegaScience re-refined textbook answers\n**against the source text**',
  why: 'MCQ-only data inflates MCQ evals and is weak at computation; web · LLM references are unreliable; R1 distillation overthinks. Paraphrases n-gram checks missed: SCP-116K 19K, NaturalReasoning 66K, Nemotron-Science 164K',
  key: 'Extracting Q&A from textbooks and refining with the source context makes references trustworthy, and short CoT trains more efficiently than long R1 distillation',
  head: 'What if extracted answers are checked against the textbook?',
  left: ['Source: 4,096-token textbook chunks', ln(22, 60, 640, 20, '<b>Example 6.2</b>: efficiency of a Carnot engine between 500 K and 300 K?', 'b5')
    + ln(22, 150, 640, 20, 'The text derives the formula and leaves the arithmetic', 'b5') + ln(22, 240, 640, 21, 'Extracted answers vary in format; evidence is scattered', 'b8 am')],
  op: 'DeepSeek-V3 refines Q&A using the source context', metric: 'average, same 7B SFT', B: [53.68, '53.68 (SCP-116K)'], A: [58.33, '58.33'], keep: 'Qwen2.5-7B SFT and evaluation (data sizes not matched)', labs: ['Before', 'After', 'Changed', 'Held fixed'], labs5: ['① Where it was stuck', '② Key insight'],
  right: ['TextbookReasoning sample', ln(22, 60, 660, 20, '<b>Question</b>: the same problem', 'b5') + ln(22, 112, 660, 20, '<b>Reference</b>: 1 − 300 / 500 = 0.4', 'b5') + ln(22, 172, 660, 20, 'The reference rests on the textbook text', 'b8 g')
    + Hs(3, ln(22, 250, 660, 20, '<b>Contamination</b>: passes BGE top-5 search + LLM judge', 'b8 g'))],
  foot: foot(pp('ms') + ' §1 · §5.1 · §5.5. Problem is illustrative. Bars: SCP-116K vs TextbookReasoning from the build-slide table. Bars start at 0.') });
{
  const tb = mtab([['Same Qwen2.5-7B SFT', 'Avg', 'Data size'], ['TextbookReasoning', '58.33', '651.8K'], ['NaturalReasoning', '57.44', '1,079K'], ['Nemotron-Science', '56.15', '447.4K'], ['SCP-116K', '53.68', '']], [0, 420, 640], 900, (i, j) => i === 1 && j === 1);
  slides.push({ part: 'p4', sub: 'MegaScience: build', short: 'MS build', ax: [1, 4],
    title: 'Refining untrusted references against textbooks\ngave the **top 7B SFT avg, 58.33**',
    cues: [],
    foot: foot(pp('ms') + ' Table 2 · Table 4 · §5.2 Table 6 · §5.4 Table 8 · §6 · §8 · the "1,929 m" example is from Dr. SCI (arXiv:2602.08321) Appendix A.1. Kept 651,840 / 945,683 ≈ 68.9%. All data after LLM decontamination.'),
    body: flowCard([['Extract items from chunks of ~12.8k textbooks', 'raw 945,683 · Llama3.3-70B-Instruct'], ['MinHash 0.6 dedup', ''], ['DeepSeek-V3 refines against the source', '', 1], ['BGE top-5 search + LLM paraphrase judge', '651,840 after decontamination', 1]])
      + proof(800, '④ Controlled comparison: same 7B SFT, only data differs', sv(40, 62, 920, 260, tb)
        + inner(40, 318, 920, 18, 'Sizes are not matched. SciBench is 44.06 vs Nemotron-Science 23.44, but format · size · response length all differ, so it is not the MCQ format alone. Without source-based refining the avg is 13.15', 'b5 m'))
      + tail5(768, 172, 'SFT only; RL is left for future work. The mix was chosen with proxy model Qwen2.5-7B, so selection is biased to it, and 424,714 of 651,840 (65%) are math. Dr. SCI later pointed out overly easy problems such as "convert 1,929 m to km" and broken-format references',
        'even with textbook Q&A, filter easy problems and broken references first, and for RL re-measure difficulty with the target model') });
}

/* ---------- PART 5 2026 ---------- */
mapSlide(PMAPCFG, 'p5', 5, '2026 data changed **answer formats and graders**\nto bring free-form answers into RL', '2026 map');
chg({ part: 'p5', sub: 'Logics-STEM: what changed', short: 'LS change', ax: [0, 3], steps: 3,
  title: 'Logics-STEM used failed questions to find\n**documents and synthesize items**',
  why: 'The problem is the training method, not earlier data. A large stage-1 SFT distribution misses the target, leaving failures on hard STEM, and length-only selection scores MMLU-Pro-STEM 75.81 vs 79.15 for stratified selection (Qwen3-8B, 200K SFT)',
  key: 'Failure areas are low-density regions of the training distribution, so retrieving outside documents near failed questions and synthesizing items fills in knowledge missing from existing data',
  head: 'What if items target the model’s weak spots?',
  left: ['Source: questions the stage-1 model got wrong', ln(22, 60, 640, 20, 'Stage-1 data: NaturalReasoning · Llama-Nemotron, etc.', 'b5 m')
    + ln(22, 120, 640, 20, 'Run the stage-1 model on AIME2025 · MATH500 · MMLU etc.; collect failures', 'b5')
    + ln(22, 220, 640, 21, 'Eval items become search queries for new data', 'b8 am')],
  op: 'Retrieve 30 docs per failed question → 2 QA per doc',
  right: ['Logics-STEM stage-2 sample', ln(22, 60, 660, 20, '<b>Retrieved</b>: docs near the failed question, internal PDF base', 'b5')
    + ln(22, 140, 660, 20, '<b>Synthetic QA</b>: 2 per document by DeepSeek-R1', 'b5')
    + Hs(3, ln(22, 210, 660, 20, 'Two answers agree → high-confidence sample', 'b8 g') + ln(22, 256, 660, 20, 'Disagree → hard example with majority-vote answer', 'b5'))],
  foot: foot(pp('ls') + ' §2 · §4.1.2 · §4.2 · §5.2.1 Table 4 · Appendix A.1. Sample is an illustrative summary.') });
{
  const bars = T(0, -8, 'HMMT2025', { a: 'start', z: 18, b: 700, c: 'mute' }) + hbar(0, 0, 300, 520, 'Start (8B-SFT)', 68.96 / 76, '68.96', 'var(--soft2)') + hbar(0, 62, 300, 520, 'From math failures', 70.42 / 76, '70.42', 'var(--soft2)') + hbar(0, 124, 300, 520, 'From GPQA failures', 74.79 / 76, '74.79', NEW, 1);
  slides.push({ part: 'p5', sub: 'Logics-STEM: build', short: 'LS build', ax: [0, 3],
    title: 'Stage-1 SFT left weak spots; synthesizing near failures,\nscience failures **added 4.37 on HMMT**',
    cues: [],
    foot: foot(pp('ls') + ' §3.1 · §4.2.3 · §5.2.2 Table 5 · §5.6. 4.37 = 74.79 − 70.42. 30K is from §4.2.3; the experiments’ synthetic data is 34K (Table 9). 10M follows the v3 abstract and §3.1 (~10M after dedup); the same v3’s HTML abstract says 7.2M. Bars start at 0.'),
    body: flowCard([['Open math · science + synthetic from edu docs', 'Field · level · answer type annotated by Qwen3-235B'], ['MinHash · 13-gram decontam. → stage-1 SFT', '~10M · Qwen3-235B-Thinking responses'], ['Retrieve top-30 docs from eval-set failures', '', 1], ['DeepSeek-R1 synthesis · two-answer agreement', '~30K QA', 1]])
      + proof(800, '④ Controlled comparison: 8B-SFT GRPO, failure source only', sv(40, 108, 920, 170, bars)
        + inner(40, 290, 920, 18, 'No comparison of failure-driven vs random-document synthesis. GPQA-Main is in the source list and the paper does not say whether decontamination removed GPQA-Diamond overlap, so GPQA-D numbers are omitted', 'b5 m'))
      + tail5(768, 172, 'Failures are collected from eval sets such as AIME2025 · MATH500 · MMLU, so eval items become search queries. Lowering the relevance threshold to synthesize more actually hurts, and RLVR on numeric answers alone drops sharply on GPQA-Diamond and others',
        'when reproducing, collect failures on a diagnostic set kept apart from eval sets') });
}
chg({ part: 'p5', sub: 'Golden Goose: what changed', short: 'GG change', ax: [0, 2], steps: 3,
  title: 'Golden Goose turned open textbook Q&A\ninto **9-way fill-in MCQs**',
  why: 'Verifiable RLVR data runs out and RL saturates. Of ProRL’s 136K items only ~25% give ProRL-1.5B-v2 a learning signal, and open-ended answers such as MegaScience textbook Q&A cannot be verified, so RLVR building discards them',
  key: 'Masking a key reasoning span and posing it as a 9-way MCQ with the original as the answer and distractors turns unverifiable text into rule-graded tasks',
  head: 'How to make RL tasks from open-ended Q&A?',
  left: ['Source: MegaScience open-ended Q&A', ln(22, 56, 640, 20, '<b>Question</b>: why does a gas cool in adiabatic expansion?', 'b5') + ln(22, 104, 640, 20, '<b>Answer</b>: ① it does work outside ② with no heat flow, internal energy falls ③ so the temperature drops', 'b5')
    + ln(22, 240, 640, 21, 'Open-ended answer, so no verifier can check it', 'b8 am')],
  op: 'GPT-5 masks a key reasoning span, writes 8 distractors', metric: 'STEM gain, same 1.5B', B: [0.13, '+0.13 (ProRL data only)'], A: [3.48, '+3.48'], keep: 'saturated ProRL-1.5B-v2 · 1,100 H100 hours · GPQA-Diamond', labs: ['Before', 'After', 'Changed', 'Held fixed'], labs5: ['① Where it was stuck', '② Key insight'],
  right: ['GooseReason sample', ln(22, 56, 660, 20, '① … → <b>[ ? ]</b> → ③ the temperature drops', 'b5')
    + ln(22, 104, 660, 18, '(A) internal energy falls &nbsp; (B) entropy falls &nbsp; (C) pressure stays constant', 'b5') + ln(22, 140, 660, 18, '(D) absorbs heat &nbsp; (E) volume shrinks &nbsp; … &nbsp; 9 options up to (I)', 'b5')
    + Hs(3, ln(22, 240, 660, 20, 'Answer (A): the masked original is the answer', 'b8 g'))],
  foot: foot(pp('gg') + ' Abstract · §1 · §2.1 · §2.2.1 · §3.1.1 Figure 5. Q&A and options are illustrative. The Before bar is more training on ProRL data only, not MegaScience Q&A (same values as the belief slide). Bars start at 0.') });
{
  const bars = hbar(0, 0, 300, 480, 'ProRL data 136K', .25, '~25%', 'var(--soft2)') + hbar(0, 70, 300, 480, 'GooseReason-0.7M', .70, '~70%', NEW, 1);
  slides.push({ part: 'p5', sub: 'Golden Goose: build', short: 'GG build', ax: [0, 2],
    title: 'Verifiable data ran out; 0.7M 9-way MCQs\nraised **useful tasks from 25% to 70%**',
    cues: [],
    foot: foot(pp('gg') + ' Abstract · §1 · §2.2 · §2.3. 0.7M is the total over math · programming · general science; per-domain counts are not released. Bars start at 0.'),
    body: flowCard([['Sources: Q&A pairs · web text', 'MegaScience · AoPS-Instruct · rStar-Coder · security web'], ['GPT-5 masks a key reasoning span', 'Reasoning sources used without post-processing', 1], ['8 distractors → 9-way MCQ', '3-way is too easy by elimination', 1], ['Easy-item filter', 'Web sources only · drop if all 16 rollouts correct']], 820)
      + cardS({ x: 960, y: 352, w: 840, h: 400, d: .35, head: 'Useful tasks (both successes and failures)' }, sv(40, 96, 760, 120, bars)
        + inner(40, 236, 760, 18, 'With 9 options, over 70% are mid-difficulty. 1.5B · 4B-Instruct achieved the best results among same-size models across 15 benchmarks (not best on every benchmark)', 'b5 m')
        + inner(40, 322, 760, 19, '<b class="g">So,</b> use it as an extra RL source for models saturated on verifiable data', 'b5'))
      + cardS({ x: 120, y: 772, w: 1680, h: 100, d: .5 }, inner(30, 30, 1620, 19, 'With 9 options, random guessing hits 1/9, so guesses can be rewarded. The controlled comparison at equal extra training time and remaining limits are on the next slide', 'b5 m')) });
}
/* 통념 반례 장: 검증 불가 텍스트도 객관식으로 바꾸면 포화한 모델을 더 올린다 */
{
  const bars = vbars([['ProRL data only', .13, 'var(--soft2)', '+0.13'], ['+ GooseReason', 3.48, NEW, '+3.48', 'g']], 0, 62, 120, 380, 220, 250);
  slides.push({ part: 'p5', sub: 'Golden Goose: counterexample', short: 'GG counterexample',
    title: 'Belief: unverifiable text is useless for RLVR →\nas 9-way MCQs, **a saturated 1.5B gets STEM +3.48**',
    cues: [],
    foot: foot(pp('gg') + ' §2.3 · §3.1.1 Figure 5 · §6. Numbers follow the body text. Table 3’s Qwen3-4B-Instruct comparison is omitted because the two sides differ in steps (+156 vs +270). Bars start at 0.'),
    body: cardS({ x: 120, y: 352, w: 1000, h: 400, d: .2, cls: 'gl', head: '④ Controlled comparison: ProRL-1.5B-v2, +1,100 H100 hours' }, sv(40, 70, 920, 300, bars))
      + cardS({ x: 1140, y: 352, w: 660, h: 400, d: .35, head: 'Conditions and caveats' }, inner(36, 84, 588, 19, '<b>Model</b>: ProRL-1.5B-v2, saturated on ProRL data', 'b5') + inner(36, 128, 588, 19, '<b>Eval</b>: STEM is GPQA-Diamond alone. Math +0.63 vs +2.71, code +0.95 vs +2.12', 'b5')
        + inner(36, 216, 588, 19, 'The text was not used as is but made verifiable as MCQ. Free-form blanks had zero accuracy on over 83%', 'b5 m') + inner(36, 304, 588, 19, 'MCQ training may simply lift MCQ evals (the MCQ bias MegaScience saw)', 'b5 m'))
      + tail5(768, 172, 'The paper has no limitations section. With 3 options elimination solves items and free-form blanks give no signal, so MCQ is forced. Reasoning-source items use GPT-5 output without post-processing, and the paper notes they may inherit source-text bias',
        'use it as an extra RL source after saturation, but also check distractor quality and evals beyond MCQ (open-ended · computational)') });
}
chg({ part: 'p5', sub: 'Dr. SCI: what changed', short: 'DR change', ax: [2, 3], steps: 3,
  title: 'Dr. SCI split items into verifiable and open-ended,\n**adding rubrics to open-ended**',
  why: '210K of NaturalReasoning’s released 1.15M lack references; MegaScience mixes in easy items and broken references. Model rewards (WebInstruct-verified) invite reward hacking, and RaR-Science (20k) rubrics skip final-answer checks',
  key: 'Split items into verifiable and open-ended, and for open-ended combine rubric scores with final-answer correctness at a dominant weight so partial credit does not reward wrong answers',
  head: 'What if mixed items are split by grading method?',
  left: ['Source: items merged from four datasets', ln(22, 60, 640, 19, 'WebInstruct-Verified · NaturalReasoning · MegaScience · RaR-Science', 'b7 m')
    + ln(22, 140, 640, 20, '"Acceleration?" → 2.5 ' + ms2, 'b5 nw') + ln(22, 190, 640, 20, '"Why does a competitive inhibitor leave Vmax unchanged?"', 'b5')
    + ln(22, 250, 640, 21, 'Easy items, missing references, ungradable open-ended mixed in', 'b8 am')],
  op: 'Split verifiable · open-ended; rubric per open-ended item', metric: 'GPQA-D, same 4B RL', B: [42.7, '42.7 (GenRM)'], A: [50.8, '50.8 (rubric)'], keep: 'same Qwen3-4B-Base 50K SFT checkpoint · RL on 100K open-ended', labs: ['Before', 'After', 'Changed', 'Held fixed'], labs5: ['① Where it was stuck', '② Key insight'],
  right: ['Dr. SCI sample', ln(22, 60, 660, 20, '<b>Verifiable</b>: 2.5 ' + ms2 + ' → rule-based answer match', 'b5 nw') + ln(22, 112, 660, 20, '<b>Open-ended</b>: inhibitor Q → rubric items + answer check', 'b5')
    + Hs(3, ln(22, 180, 660, 19, '<span class="g">Essential</span> active-site rivalry · <span class="g">Important</span> Vmax with more substrate', 'b5')
      + ln(22, 222, 660, 19, '<span class="g">Optional</span> Lineweaver-Burk plot · <span class="am">Pitfall</span> says Vmax decreases', 'b5'))],
  foot: foot(pp('dr') + ' §1 · §3.3 · §4.1 · §4.5.3 Table 4 · Appendix A.1. Items and rubric entries are illustrative. Bars: same values as the belief slide (47.5 before training). Bars start at 0.') });
{
  const bars = vbars([['o1-mini', 60.0, 'var(--soft2)', '60.0'], ['Dr.SCI-4B-think', 63.2, NEW, '63.2', 'g']], 50, 14, 40, 200, 140, 210);
  slides.push({ part: 'p5', sub: 'Dr. SCI: build', short: 'DR build', ax: [2, 3],
    title: 'Easy and ungradable items were mixed; splitting them,\n**a 4B hit GPQA-D 63.2** (o1-mini 60.0)',
    cues: [],
    foot: foot(pp('dr') + ' §2.2 · §4.1 · Table 1 · Table 3. Removed share 413K / (1,006,701 + 413K) ≈ 29%. Bars start at 50.'),
    body: flowCard([['Merge and clean four sources', 'Drop empty · broken answers, assign 8 subjects'], ['Split verifiable · open-ended · dedup', '', 1], ['Mark difficulty with 8 Qwen3-32B rollouts', 'Drop 413K at 8/8 → 1,006,701 (461K + 545K)', 1], ['o3 writes 7–20 rubric items per open-ended', 'avg 14.5 · Essential · Important · Optional · Pitfall']], 820)
      + cardS({ x: 960, y: 352, w: 840, h: 400, d: .35, head: 'GPQA-Diamond headline (control on next slide)' }, sv(40, 70, 760, 260, bars)
        + inner(450, 110, 350, 18, 'Qwen3-4B-Base, 1M SFT then RL', 'b5 m') + inner(450, 170, 350, 18, 'The effect of removing 413K itself was not measured; No Easy, removing more easy items from filtered data, beats random 52.4 vs 50.3', 'b5 m'))
      + cardS({ x: 120, y: 772, w: 1680, h: 130, d: .5 }, inner(30, 24, 1620, 19, 'Open science sets hold many easy problems the target model always solves, so 413K solved 8/8 (about 29% of the merged data) were dropped', 'b5')
        + inner(30, 72, 1620, 19, '<b class="g">So,</b> filter easy problems with target-model rollouts before RL', 'b5')) });
}
/* 통념 반례 장: 서술형 보상을 LLM judge에 맡기면 무너진다 */
{
  const bars = vbars([['Before', 47.5, 'var(--soft2)', '47.5'], ['GenRM', 42.7, SUB, '42.7', 'amber'], ['RaR rubric', 48.7, 'var(--soft2)', '48.7'], ['SciRubric', 50.8, NEW, '50.8', 'g']], 38, 16, 40, 230, 160, 250);
  slides.push({ part: 'p5', sub: 'Dr. SCI: counterexample', short: 'DR counterexample',
    title: 'Belief: an LLM judge reward suffices for open-ended →\nDr. SCI: **GenRM collapses to 42.7, rubric + answer 50.8**',
    cues: [],
    foot: foot(pp('dr') + ' §4.5.3 Table 4 · Impact Statement · §1 · §2.2. Bars start at 38.'),
    body: cardS({ x: 120, y: 352, w: 1000, h: 400, d: .2, cls: 'gl', head: '④ Controlled comparison: open-ended 100K RL, reward only' }, sv(40, 70, 920, 300, bars))
      + cardS({ x: 1140, y: 352, w: 660, h: 400, d: .35, head: 'Conditions and caveats' }, inner(36, 84, 588, 19, '<b>Model</b>: same 50K SFT checkpoint of Qwen3-4B-Base', 'b5') + inner(36, 128, 588, 19, '<b>Eval</b>: GPQA-Diamond. GPQA-General follows the same order, 16.3 → 9.8 · 18.7 · 23.6', 'b5')
        + inner(36, 216, 588, 19, 'One model only. A Qwen3-4B verifier handles rubric judging and the final-answer check', 'b5 m') + inner(36, 290, 588, 19, 'Verifiable 100K plus open-ended 53K gives 54.2, above verifiable only (52.4)', 'b5 m'))
      + tail5(768, 172, 'The paper has no data-limitations section and says factuality is not solved. Data and code are only "coming soon" (official release unconfirmed as of 2026-12), the effect of removing 413K was not measured, and o3 writing 7–20 rubric items per item is costly',
        'do not leave open-ended RL rewards to a single LLM judge; combine rubrics with a final-answer check at a dominant weight') });
}

/* ---------- PART 6 정리 ---------- */
{
  const H = ['', 'MCQ', 'Short answer', 'Open-ended'];
  const A = [H, ['Grader', 'Rule: option match', 'Model verifier: equivalence', 'Rubric: per-item judging'],
    ['Examples', 'Nemotron-Science · Golden Goose', 'WebInstruct-verified', 'Dr. SCI open-ended'], ['Risk', 'Correct by guessing', 'Verifier misjudgment', 'Rubric creation · grading cost']];
  slides.push({ part: 'p6', sub: 'Answer formats and graders', short: 'Answer formats',
    title: 'Each answer format has its own grader,\nand **risks split into guessing, misjudgment and cost**',
    cues: [cue('Scope', 'Science answer verifier models (SCI-Verifier) and rubrics in general (RaR) are covered in deck 14')],
    foot: foot('Rubric cost example: Dr. SCI has o3 write 7–20 rubric items per open-ended item.'),
    body: table(120, 352, [240, 460, 460, 480], A, 104, 21, (i, j) => i === 3 && j > 0, .2) });
}
{
  const H = ['Dataset', 'Year', 'Branch', 'Focus axes', 'Source', 'Scale'];
  const cols = [300, 90, 160, 190, 450, 450];
  const A = [H, ['MAmmoTH2', '2024', 'Origin', 'Source · Basis', 'Pretraining web corpus', '10M'], ['SCP-116K', '2025', 'Source', 'Source · Basis', '467 textbooks · academic docs', '116,756 problems (43,000 verified)'],
    ['NaturalReasoning', '2025', 'Source', 'Source · Basis', 'DCLM-baseline · FineMath docs', '2.8M (1.15M released)'], ['Nemotron-Science', '2025', 'Source', 'Source · Format', 'Qwen2.5 synthetic → v1: GPT-OSS-120B', '708,920 (v1 226,334)']];
  slides.push({ part: 'p6', sub: 'Summary ① Origins · source branch', short: 'Summary ①', cues: [],
    foot: foot('Nemotron-Science v1 226,334 = MCQA 174,155 + RQA 52,179.'),
    title: 'The origin and source branch dug into\n**where questions come from**',
    body: table(120, 352, cols, A, 76, 20, (i, j) => j === 3 && i > 0, .2) });
  const Bt = [H, ['WebInstruct-verified', '2025', 'Verify', 'Format · Level', 'MAmmoTH2 web items', '~230K'], ['MegaScience', '2025', 'Verify', 'Basis · Leak', '~12.8k textbooks + 2 open sets', '1,261.5K (textbook 651,840)'],
    ['Logics-STEM', '2026', '2026', 'Source · Level', 'Open data + failure-driven retrieval', '~10M + ~30K'], ['Golden Goose', '2026', '2026', 'Source · Format', 'Open Q&A (MegaScience etc.) · web', '0.7M+ (three domains total)'], ['Dr. SCI', '2026', '2026', 'Format · Level', 'Four sources merged', '1,006,701 (after removing 413K)']];
  slides.push({ part: 'p6', sub: 'Summary ② Verify · refine · 2026', short: 'Summary ②', cues: [],
    foot: foot('MegaScience 1,261.5K = TextbookReasoning 651.8K + NaturalReasoning 436.4K + Nemotron-Science 173.3K(MegaScience Table 4).'),
    title: 'From mid 2025, data moved toward\n**format, difficulty and contamination**',
    body: table(120, 352, cols, Bt, 76, 20, (i, j) => j === 3 && i > 0, .2) });
}
{
  const mix = [['MCQA', 55, NEW, 'g'], ['tool calling', 30, 'var(--soft2)'], ['structured output', 15, 'var(--soft2)']];
  const mb = mix.map((m, i) => hbar(0, 20 + i * 80, 220, 400, m[0], m[1] / 55, m[1] + '%', m[2], i === 0)).join('');
  slides.push({ part: 'p6', sub: 'Adoption, Dec 2026 ① NVIDIA', short: 'Adoption: NVIDIA',
    title: 'NVIDIA models use science as GPQA-style SFT\nand **MCQ RL**',
    cues: [cue('So', 'In open recipes the default format for science RL is MCQ. It is the cheapest setup to reproduce when starting science RLVR')],
    foot: foot('Nemotron 3 Nano, 2025, arXiv:2512.20848 · Nemotron-Cascade 2, 2026, arXiv:2603.19220 · ' + ref('nvidia/Nemotron-Cascade-2-SFT-Data card', 'https://huggingface.co/datasets/nvidia/Nemotron-Cascade-2-SFT-Data') + '. The paper gives science SFT as 1.4M (Nemotron-Cascade) + 1.3M (Nemotron-3-Nano) and does not name Nemotron-Science-v1. "Nano-v3 RL training blend" is the source for all three RL-mix areas, and the shares are approximate.'),
    body: cardS({ x: 120, y: 352, w: 800, h: 588, d: .2, head: 'Nemotron 3 Nano · 2025-12' },
      inner(30, 92, 740, 19, 'SFT', 'b7 m') + inner(30, 124, 740, 20, 'Selected Nemotron-Science-v1 examples, traces by GPT-OSS-120B using a Python tool', 'b5') + sep(232)
      + stat(30, 256, 740, '135K', 'RL: STEM MCQ tasks (NeMo Gym MCQ · OpenQA environments)', true))
      + cardS({ x: 945, y: 352, w: 855, h: 588, d: .4, cls: 'gl', head: 'Nemotron-Cascade 2 · 2026-03' },
        stat(30, 92, 795, '2,717,163', 'science SFT (HF card, Cascade-1-SFT · Nemotron-Science-v1 prompts)') + inner(30, 248, 795, 19, 'Multi-domain RL mix', 'b7 m') + sv(30, 284, 795, 260, mb)) });
}
{
  slides.push({ part: 'p6', sub: 'Adoption, Dec 2026 ② OpenThoughts3 · Olmo 3', short: 'Adoption: others',
    title: 'OpenThoughts3 distilled 100K science samples;\n**Olmo 3 has no separate science RL**',
    cues: [cue('So', 'General recipes do not give science its own stage; they mix it in as a share of SFT distillation or as one source of general RLVR')],
    foot: foot('OpenThoughts: Data Recipes for Reasoning Models, 2025, arXiv:2506.04178 · ' + ref('allenai/Dolci-Think-RL-7B card', 'https://huggingface.co/datasets/allenai/Dolci-Think-RL-7B') + '. That 7,106 belongs to the General mix is computed as 7,106 + 7,109 + 6,421 = 20,636. Share 7,106 / 20,636 ≈ 34%.'),
    body: cardS({ x: 120, y: 352, w: 830, h: 588, d: .2, cls: 'gl', head: 'OpenThoughts3 · science' }, stat(40, 96, 750, '100K', 'science samples in OpenThoughts3-1.2M', true)
        + inner(40, 270, 750, 20, '<b>Questions</b>: StackExchange-Physics · OrganicChemistry-PDF', 'b5') + inner(40, 350, 750, 20, '<b>Responses</b>: QwQ-32B, 16 per question', 'b5'))
      + cardS({ x: 975, y: 352, w: 825, h: 588, d: .4, head: 'Olmo 3 Think RL 7B' }, stat(40, 96, 745, '7,106', 'Multi-Subject RLVR (of 20,636 General RLVR)', true)
        + inner(40, 270, 745, 20, 'Source: Crossing the Reward Bridge (arXiv:2503.23829)', 'b5 m')) });
}
{
  const R = [['TextbookReasoning', 651.8, 'all kept'], ['NaturalReasoning', 436.4, 'random'], ['Nemotron-Science', 173.3, 'difficulty filter']];
  const rb = R.map((r, i) => hbar(0, 20 + i * 100, 280, 560, r[0], r[1] / 651.8, r[1] + 'K · ' + r[2], i === 0 ? NEW : 'var(--soft2)', i === 0)).join('');
  slides.push({ part: 'p6', sub: 'Adoption, Dec 2026 ③ MegaScience mix', short: 'Adoption: MS',
    title: 'The MegaScience mix chose 1,261.5K\nwith **a different filter per source**',
    cues: [cue('So', 'The filter that works differs by source, so when mixing sources, test a filter for each source separately'),
      cue('Later impact', 'Since H2 2025 it has been a default source for science SFT · RL research, used by Dr. SCI and K2-Horizon')],
    foot: foot(pp('ms') + ' Table 4. 651.8 + 436.4 + 173.3 = 1,261.5. Difficulty filter: Qwen2.5-32B scores 16 Qwen2.5-7B responses 0–10 and drops items averaging above 9 or below 1.'),
    body: cardS({ x: 120, y: 352, w: 1680, h: 588, d: .2, cls: 'gl', head: 'Items and filter per source' }, sv(60, 110, 1560, 340, rb)) });
}
/* 남은 문제 */
slides.push({ part: 'p6', sub: 'Open problems ① Paper sources', short: 'Open: papers',
  title: 'Question sources are widening\nfrom textbooks **to papers**',
  cues: [],
  foot: foot('SPARK: Skeleton-Guided Reasoning Synthesis from Large-Scale Scientific Literature, 2026, arXiv:2608.30214 · WildSci: Advancing Scientific Reasoning from In-the-Wild Literature, 2026, arXiv:2601.05567 · BioAlchemy, 2026, arXiv:2604.03506. Spark-234K’s teacher model and use are unconfirmed.'),
  body: cardS({ x: 120, y: 352, w: 980, h: 500, d: .2, cls: 'gl', head: 'SPARK: synthesis from paper skeletons' }, sv(40, 92, 900, 380, flow(0, 0, 900, [['Paper corpus in 10 fields', ''], ['claim-evidence-derivation skeleton', '', 1], ['Tasks synthesized from four angles', 'mechanism · hypothesis refutation · quantitative derivation · boundary calibration'], ['Consistency check → Spark-234K', '']], 96)))
    + cardS({ x: 1125, y: 352, w: 675, h: 500, d: .4, head: 'WildSci: MCQs from papers' }, inner(40, 92, 600, 20, 'Synthesizes MCQs from peer-reviewed papers for RLVR', 'b5') + stat(40, 220, 600, '56,841', 'rows in the HF dataset', true))
    + inner(120, 876, 1680, 19, 'BioAlchemy extracted 345K items from biology research text and matched the topic distribution to modern biology', 'b5 m') });
slides.push({ part: 'p6', sub: 'Open problems ② Agentic science environments', short: 'Open: environments',
  title: 'Formats are widening from single-turn QA\nto **sandbox tasks with verifiers**',
  cues: [cue('Contrast', 'P1 reached IPhO 2025 gold-medal level with only 5,065 single-turn olympiad physics problems and rule-verifier rewards. A few hard problems with rule checks still work')],
  foot: foot('K2-Horizon: A Frontier Fleet of Open Source Language Models, 2026, arXiv:2611.21003 §5.12 · Feynman-0 Flash: First Steps Toward Scalable RL on Science Tasks, 2026, arXiv:2612.07814 · P1: Mastering Physics Olympiads with Reinforcement Learning, 2025, arXiv:2511.13612. Feynman-0 task count and data release are unconfirmed.'),
  body: cardS({ x: 120, y: 352, w: 1080, h: 500, d: .2, cls: 'gl', head: 'K2-Horizon task factory' }, sv(40, 92, 640, 380, flow(0, 0, 640, [['Stack Exchange 5,517 · arXiv 3,703', ''], ['Compute the answer by script → write task + verifier', ''], ['Three gates', 'ref. passes · wrong probe 0 / hacking audit / cross-model review', 1], ['Difficulty label by pass@4', '']], 96))
      + stat(720, 100, 320, '9,220', 'sandbox tasks', true) + stat(720, 260, 320, '65%', 'labeled hard'))
    + cardS({ x: 1225, y: 352, w: 575, h: 500, d: .4, head: 'Feynman-0 Flash' }, inner(36, 92, 503, 20, 'Agentic RL on physicist-written physics research tasks with program-test rewards only', 'b5') + inner(36, 240, 503, 20, 'Reports that physics-only training transfers to other tasks such as Terminal-Bench-Science', 'b5 m'))
  });

/* ---------- 마무리 ---------- */
slides.push({ part: 'end', plain: true, title: 'End', short: 'End', cues: [],
  body: el({ cls: 'end-t' }, 'End') });

/* 데이터 장마다 오른쪽 위에 축 띠를 붙인다 */
slides.forEach((sl) => { if (sl.ax) { sl.body += axBand(sl.ax); delete sl.ax; } });

window.DECK = { parts: PARTS, slides };
