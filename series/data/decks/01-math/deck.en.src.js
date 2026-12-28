/* Math deck.
 * 이 파일이 원본이고 deck.js는 저장소 루트의 tools/texify.mjs가 TeX 수식을 MathJax SVG로 미리 렌더해 만든다.
 * 데이터마다 "변화 장"(앞 데이터의 샘플이 무엇 하나 바뀌어 새 샘플이 되는 과정)과 "구축 장"(파이프라인과 규모)을 두고,
 * 두 장의 오른쪽 위에 6칸 축 띠(출처 · 검증 · 난도 · 오염 · trace · 규모)를 붙여 그 데이터가 깊게 판 축을 초록으로 칠한다.
 * 계보도의 갈래 색: SFT 갈래 초록, RLVR 갈래 파랑. */
const NEW = 'var(--g)', SUB = 'var(--amber)';
/* 사용자 승인 예외(2026-12-19, transformer-lineage PRINCIPLES): 엔진 팔레트에 파란색이 없어 갈래 구분에만 --blue와 반투명 --bs를 쓴다.
 * 엔진 shell.css와 같은 선택자(:root, :root[data-theme=light])로 두 테마 값을 정의한다. 이 밖의 새 색 값은 쓰지 않는다. */
document.head.insertAdjacentHTML('beforeend', '<style>:root{--blue:#5AA9FF;--bs:rgba(90,169,255,.16)}:root[data-theme=light]{--blue:#1E64C8;--bs:rgba(30,100,200,.12)}.bl{color:var(--blue)}</style>');
const BLUE = 'var(--blue)';

/*@include deck-common*/
const PARTS = [
  { id: 'cover', tag: '', name: 'Cover' },
  { id: 'p1', tag: 'PART 1', name: 'Intro' },
  { id: 'p2', tag: 'PART 2', name: 'Origin' },
  { id: 'p3', tag: 'PART 3', name: 'SFT' },
  { id: 'p4', tag: 'PART 4', name: 'RLVR' },
  { id: 'p5', tag: 'PART 5', name: 'Recap' },
  { id: 'end', tag: '', name: 'End' },
];
const cue = (k, h) => ({ k, h: '<span style="word-break:keep-all">' + h + '</span>', s: 0 });
const foot = (s) => '<span class="m">* ' + s + '</span>';
const slides = [];

/* ---------- 조립 부품 (04-hybrid deck에서 가져옴) ---------- */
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
/* MathJax는 \text 안 한글을 serif로 그리므로 본문 글꼴로 바꾸고, 가장 바깥 svg가 라벨을 잘라 내지 않게 한다 */
const KT = (s) => s.replace(/font-size="884px" font-family="serif"/g, 'font-size="1000px" font-family="inherit"').replace('<svg ', '<svg overflow="visible" ');
const veil = (l, t, w, h) => '<div class="abs" style="left:' + l + 'px;top:' + t + 'px;width:' + w + 'px;height:' + h + 'px;background:var(--bg);opacity:.62;border-radius:10px"></div>';
/* 단계(steps) 부품: b번째 → 에서 나타난다 */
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
/* 세로 막대 묶음 (02-competitive-code deck에서 가져옴): R = [라벨, 값, 색, 값 글자, 강조]. base 아래는 자른다 */
const vbars = (R, base, k, x0, gap, bw, by) => { by = by || 380; return R.map((r, i) => { const x = x0 + i * gap, y = by - (r[1] - base) * k;
  return '<rect x="' + x + '" y="' + y.toFixed(1) + '" width="' + bw + '" height="' + (by - y).toFixed(1) + '" rx="6" style="fill:' + r[2] + '"/>'
    + T(x + bw / 2, y - 14, r[3], { z: 21, b: 800, c: r[4] || 'ink' }) + T(x + bw / 2, by + 34, r[0], { z: 18, b: 700, c: r[4] || 'ink' }); }).join('') + L(x0 - 20, by + 1, x0 + (R.length - 1) * gap + bw + 20, by + 1); };

/* ---------- 이 deck의 부품 ---------- */
/* 샘플 상자: 데이터 한 건을 담는 둥근 상자. tag는 머리 라벨, on이면 초록 테두리 */
const sbox = (x, y, w, h, tag, html, on) => '<div class="abs" style="left:' + x + 'px;top:' + y + 'px;width:' + w + 'px;height:' + h + 'px;border-radius:14px;background:var(--soft);border:2px solid ' + (on ? 'var(--g)' : 'var(--soft2)') + '">'
  + inner(22, 14, w - 44, 19, tag, on ? 'b8 g' : 'b8 m') + html + '</div>';
/* 논문 서사 박자 판 (02 deck에서 가져옴): 라벨(① 막힌 점 등)과 본문 */
const beat = (x, y, w, h, lab, html, d) => cardS({ x, y, w, h, d }, inner(30, 16, w - 60, 18, lab, 'b8 g') + inner(30, 48, w - 60, 19, html, 'b5'));
const beats = (why, key) => beat(120, 352, 830, 140, '① Where it was stuck', why, .1) + beat(970, 352, 830, 140, '② Key insight', key, .15);
/* 마지막 장 아래쪽의 ⑤ 띠: 남은 한계와 "그래서 무엇" 한 줄 */
const tail5 = (y, h, lim, so, sy) => cardS({ x: 120, y, w: 1680, h, d: .5 }, inner(30, 16, 1620, 18, '⑤ Remaining limits', 'b8 m') + inner(30, 46, 1620, 19, lim, 'b5')
  + inner(30, sy || h - 48, 1620, 19, '<b class="g">So</b> ' + so, 'b5'));
/* 변화 장: 위쪽 띠에 ①②, 아래에 왼쪽 앞 데이터의 샘플 · 가운데 바뀐 것 하나 · 오른쪽 이 데이터의 샘플을 같은 가로선에 둔다.
 * 단계 0: ①② 띠와 앞 샘플, 1: 바뀐 것, 2: 새 샘플. 오른쪽 상자 안의 Hs(3, …)는 단계 3 이후에 나온다 */
const chg = (o) => {
  if (o.metric) return chgP(o);
  const mid = sv(712, 170, 236, 120, AR(8, 60, 228, 60, NEW, 4));
  slides.push({ part: o.part, sub: o.sub, title: o.title, short: o.short, steps: o.steps || 2, cues: o.cues || [], foot: o.foot, ax: o.ax,
    body: beats(o.why, o.key)
      + cardS({ x: 120, y: 508, w: 1680, h: 432, d: .2, cls: 'gl', head: o.head },
      Hs(0, sbox(26, 80, 686, 336, o.left[0], o.left[1]))
      + Hs(1, mid + inner(718, 96, 224, 20, o.op, 'b8 g') + (o.op2 ? inner(718, 296, 224, 18, o.op2, 'b5 m') : ''))
      + Hs(2, sbox(948, 80, 706, 336, o.right[0], o.right[1], true))) });
};
/* ---------- 파이프라인 지도 (그리는 부품은 tools/deck-common.js의 mapSlide) ----------
 * 문제 한 건이 학습 데이터가 되는 경로. 칸 아래 회색 글자는 축 띠의 축 이름이다. */
/* 칸: [x, y, w, h, 이름, 바꾼 PART, 점선, 칸 아래 축 이름] */
const PMAP = {
  human: [0, 236, 128, 44, 'human', [2, 3], 0, 'Source'], synth: [0, 380, 128, 44, 'synthetic', [2, 4]], clean: [170, 308, 128, 44, 'clean · fmt', [2, 4]],
  verify: [320, 308, 128, 44, 'ans. check', [3, 4], 0, 'Verify'], decon: [470, 308, 128, 44, 'decontam.', [3, 4], 0, 'Contam.'], diff: [620, 308, 128, 44, 'difficulty', [3, 4], 0, 'Level'],
  trace: [794, 178, 128, 44, 'trace gen.', [2, 3], 0, 'trace'], tsel: [944, 178, 128, 44, 'selection', [3], 0, 'Scale'], sft: [1094, 178, 128, 44, 'SFT train'],
  prompt: [794, 438, 128, 44, 'prompt'], rollout: [944, 438, 128, 44, 'rollout', [4]], rl: [1094, 438, 128, 44, 'RL train'] };
/* r = 0: [PART 번호, 이름, 바꾼 칸], r = 2~4: [데이터, 가리키는 칸, 바꾼 것] */
const PNOTES = {
  0: [[2, 'PART 2 Origin', 'source collection · cleaning, short CoT'], [3, 'PART 3 SFT', 'teacher traces, selection, answer fix'], [4, 'PART 4 RLVR', 'checks, difficulty, synthesis, rollout']],
  2: [['NuminaMath', ['human', 'synth', 'clean', 'trace'], 'PDF OCR · translation · answer format, short CoT']],
  3: [['s1 · LIMO', ['tsel'], '1K hard problems curated, long traces'], ['OpenMathReasoning', ['human', 'trace', 'tsel'], 'AoPS problems, only TIR where code computes'], ['OpenThoughts', ['trace', 'tsel'], '16 QwQ-32B responses, no verification'],
    ['Nemotron-Math', ['verify', 'decon', 'diff', 'trace'], '3 modes × TIR, answer fix, easy ones removed']],
  4: [['Big-Math', ['clean', 'verify'], 'MCQ to open-ended, three conditions'], ['DAPO-Math-17K', ['verify'], 'answers made integers for rule grading'], ['DeepMath-103K', ['decon', 'diff'], 'decontamination, difficulty 5~9'],
    ['Skywork-OR1', ['diff', 'rollout'], 'drop 0/N · N/N by per-student rollouts'], ['PromptCoT 2.0', ['synth'], 'synthesize with EM-refined rationales'], ['Composition-RL', ['synth', 'rollout'], 'compose two easy problems']] };
/* 고정 선: 공통 경로에서 SFT · RLVR로 갈리고, rollout 결과가 앞 칸으로 돌아가는 두 고리(난도를 다시 재고, 쉬워진 문제를 다시 합성) */
const PWIRES = (() => { const ar = (x1, y1, x2, y2) => AR(x1, y1, x2, y2, 'var(--mute)', 2), ln = (x1, y1, x2, y2) => L(x1, y1, x2, y2, 'stroke:var(--mute);stroke-width:2');
  let s = B(-20, 110, 1270, 480, 'var(--line)', 'var(--soft)', 20) + T(0, 140, 'How one problem becomes training data', { a: 'start', z: 17, b: 700, c: 'mute' })
    + ln(128, 258, 146, 258) + ln(128, 402, 146, 402) + ln(146, 258, 146, 402) + ar(146, 330, 169, 330)
    + [[298, 319], [448, 469], [598, 619]].map(([a, b]) => ar(a, 330, b, 330)).join('')
    + ln(748, 330, 770, 330) + ln(770, 200, 770, 460) + ar(770, 200, 793, 200) + ar(770, 460, 793, 460)
    + [922, 1072].map((a) => ar(a, 200, a + 21, 200) + ar(a, 460, a + 21, 460)).join('')
    + ln(1008, 482, 1008, 572) + ln(1008, 540, 684, 540) + ar(684, 540, 684, 353) + T(700, 532, 're-filter by pass rate', { a: 'start', z: 16, b: 700, c: 'mute' })
    + ln(1008, 572, 64, 572) + ar(64, 572, 64, 425) + T(80, 564, 're-synthesize problems that got easy', { a: 'start', z: 16, b: 700, c: 'mute' });
  return s; })();
const PMAPCFG = { M: PMAP, notes: PNOTES, wires: PWIRES, nx: 1300, ny: 350, z: 18, sub: 'Pipeline map',
  foot: ['Green border = cell changed by this deck’s data, number = PART that changed it. Gray text under a cell is its axis-band name. Conceptual: not every dataset passes every cell.',
    'Green border = cell changed by this PART’s data, number = dataset on the right, faded text = changed in another PART. Gray text under a cell is its axis-band name. Conceptual: not every dataset passes every cell.'] };
/* 샘플 안의 줄: 글자 크기 z, 색 class */
const ln = (x, y, w, z, html, cls) => inner(x, y, w, z, html, cls || 'b5');
/* 축 띠: 6칸 중 on에 든 칸만 초록 */
const AX = ['Source', 'Verify', 'Level', 'Contam.', 'trace', 'Scale'];
const AXN = ['Problem source', 'Verifiability', 'Difficulty calibration', 'Contamination control', 'trace quality and diversity', 'Scale vs curation'];
const axStrip = (x, y, on, cw) => { cw = cw || 74; return AX.map((a, i) => { const hi = on.indexOf(i) >= 0;
  return B(x + i * (cw + 4), y, cw, 44, hi ? NEW : 'var(--soft2)', hi ? NEW : 'var(--soft)', 6) + T(x + i * (cw + 4) + cw / 2, y + 29, a, { z: 18, b: hi ? 800 : 600, c: hi ? 'bg' : 'mute' }); }).join(''); };
const axBand = (on) => svg(1330, 214, 470, 92, G(.5, T(0, 20, 'Focus axes', { a: 'start', z: 18, b: 700, c: 'mute' }) + axStrip(0, 34, on)));
/* 두 줄 흐름 상자열 (02 deck에서 가져옴): 상자 높이 gap-24, 제목 19px와 설명 18px */
const flowC = (x, y, w, items, gap) => items.map((it, i) => { const yy = y + i * gap, hb = gap - 24, on = it[2] && it[2] !== 'skip';
  return B(x, yy, w, hb, on ? NEW : 'var(--soft2)', on ? 'var(--gs)' : 'var(--soft)', 8, it[2] === 'skip')
    + T(x + 18, yy + (it[1] ? 26 : hb / 2 + 7), it[0], { a: 'start', z: 19, b: 800, c: it[2] === 'skip' ? 'mute' : on ? 'g' : 'ink' })
    + (it[1] ? T(x + 18, yy + 50, it[1], { a: 'start', z: 18, b: 500, c: 'mute' }) : '')
    + (i < items.length - 1 ? AR(x + w / 2, yy + hb, x + w / 2, yy + gap, 'var(--mute)', 2.5) : ''); }).join('');
/* 마지막 장의 위쪽 두 판: 왼쪽 구축 흐름, 오른쪽 ④ 근거(초록 테두리) */
const flowCard = (items, w, head) => cardS({ x: 120, y: 352, w: w || 660, h: 400, d: .2, head: head || 'Build pipeline' }, sv(30, 80, (w || 660) - 60, 320, flowC(0, 0, (w || 660) - 60, items, 80)));
const proof = (x, head, html) => cardS({ x, y: 352, w: 1800 - x, h: 400, d: .35, cls: 'gl', head: head }, html);
/* 숫자 카드 줄: [큰 숫자, 설명] */
const stat = (x, y, w, big, txt, hi) => inner(x, y, w, 40, big, hi ? 'b8 g' : 'b8') + inner(x, y + 60, w, 19, txt, 'b5 m');

/* ---------- 표지 ---------- */
slides.push({ part: 'cover', plain: true, title: 'Math', short: 'Cover', cues: [],
  body: el({ cls: 'cover-green', rel: true, k: 'wipe' }) + coverBlocks()
    + el({ cls: 'cover-meta', d: .5 }, '2026-12')
    + el({ tag: 'h1', cls: 'cover-title', d: .45, style: 'top:360px;font-size:104px;line-height:1.15' }, 'Math')
    + el({ x: 128, y: 700, d: .8, cls: 'b7', style: 'font-size:30px;color:var(--k)' }, 'From NuminaMath to policy-tailored synthesis · 11 key datasets') });

/* ---------- PART 1 개요 ---------- */
{
  const K = [['Origin · 2024', 'NuminaMath', 'collected public problems and attached <b class="g">short CoT</b>', [['NuminaMath problems', '859,608']]],
    ['SFT branch · 2025', 'Long-trace distillation', 'grew from small curated sets to <b class="g">many traces per problem</b>', [['s1 · LIMO', '1K curated'], ['OpenMathReasoning', 'CoT + TIR'], ['OpenThoughts', '16 per question'], ['Nemotron-Math', 'modes × TIR']]],
    ['RLVR branch · 2025–2026', 'Verifiable prompts', 'moved from answer format to difficulty, then to <b class="g">policy-tailored synthesis</b>', [['Big-Math · DAPO-Math-17K', 'answer format'], ['DeepMath-103K · Skywork-OR1', 'level · contam.'], ['PromptCoT 2.0 · Composition-RL', 'synthesis']]]];
  slides.push({ part: 'p1', sub: 'Conclusion', title: 'Math data split into SFT and RLVR in 2025\nand **has reached policy-tailored synthesis**', short: 'Conclusion', cues: [],
    body: K.map((k, i) => cardS({ x: 120 + i * 570, y: 352, w: 540, h: 424, d: .2 + i * .12, cls: i === 2 ? 'gl' : '', head: k[0] },
      inner(30, 90, 480, 26, k[1], 'b8') + inner(30, 134, 480, 20, k[2], 'b5')
      + '<div class="abs" style="left:30px;right:30px;top:206px;border-top:1.5px solid var(--line)"></div>'
      + k[3].map((m, j) => inner(30, 222 + j * 48, 330, 19, m[0], 'b7') + inner(350, 222 + j * 48, 170, 19, m[1], 'b7 m')).join(''))).join('')
      + cardS({ x: 120, y: 796, w: 1680, h: 144, d: .6, cls: 'gl', head: 'At issue in 2026' },
        inner(40, 80, 1600, 23, 'Most public RLVR sets are <b class="g">variants of the same sources</b>, and a fixed set soon gets too easy or too hard for the policy in training', 'b5')) });
}
/* 동기 ① 원천 고갈: ATLAS Table 7 원자 원천 상위 6개 */
{
  const S = [['cn_k12', 342217, 'K-12 exams'], ['olympiads', 296998, 'competition'], ['synthetic_math', 149520, 'synthetic'], ['orca_math', 125311, 'synthetic'], ['aops_forum', 107244, 'competition forum'], ['stack_exchange', 97025, 'forum']];
  const s = S.map((r, i) => T(0, 40 + i * 76 + 27, r[0], { a: 'start', z: 20, b: 800 }) + T(0, 40 + i * 76 + 50, r[2], { a: 'start', z: 18, b: 500, c: 'mute' })
    + '<rect x="200" y="' + (40 + i * 76) + '" width="' + (560 * r[1] / 342217).toFixed(1) + '" height="38" rx="5" style="fill:' + (i < 2 ? NEW : 'var(--soft2)') + '"/>'
    + T(212 + 560 * r[1] / 342217, 40 + i * 76 + 27, n0(r[1]), { a: 'start', z: 20, b: i < 2 ? 800 : 600, c: i < 2 ? 'g' : 'ink' })).join('');
  slides.push({ part: 'p1', sub: 'Why it is hard ① sources', short: 'Motivation: sources',
    title: 'Over 99.7% of 1.45M public RLVR math instances\ncome **from 20 sources**',
    cues: [cue('Meaning', 'Even a new set ends up drawing its problems again from the same few exams, competitions and forums')],
    foot: foot(paper('RLVR Datasets and Where to Find Them: Tracing Data Lineage for Better Training Data', 2026, '2605.26971') + ' Table 7. Top 6 sum 1,118,315 / 1,450,827 = 77.1%.'),
    body: cardS({ x: 120, y: 352, w: 1040, h: 588, d: .2, head: 'Which sources do public RLVR math instances come from?' }, sv(40, 92, 960, 480, s))
      + cardS({ x: 1185, y: 352, w: 615, h: 588, d: .4, cls: 'gl', head: 'How concentrated the sources are' },
        stat(40, 100, 540, '1,450,827', 'public RLVR math instances traced') + stat(40, 250, 540, '20', 'atomic sources yielding over 99.7%', true) + stat(40, 400, 540, '77.1%', 'share of the top 6 sources')) });
}
/* 동기 ② 표기와 오염: 장난감 예시 */
{
  const A = [[tex(String.raw`\frac{3+\sqrt{5}}{2}`), 'match', 1], [tex(String.raw`(3+\sqrt{5})/2`), 'mismatch', 0], [tex(String.raw`1.5 + 0.5\sqrt{5}`), 'mismatch', 0], [tex(String.raw`2.618`), 'mismatch (approx.)', 0]];
  const left = inner(34, 90, 760, 20, 'Grading against reference answer ' + tex(String.raw`\frac{3+\sqrt{5}}{2}`) + ' by string match?', 'b7 nw')
    + A.map((a, i) => '<div class="abs" style="left:34px;right:34px;top:' + (176 + i * 86) + 'px;height:70px;border-radius:10px;background:var(--soft)"></div>'
      + inner(60, 184 + i * 86, 380, 28, a[0], 'b5 nw') + inner(470, 196 + i * 86, 300, 21, a[1], a[2] ? 'b8 g' : 'b8 am')).join('')
    + inner(34, 530, 760, 19, 'All four answers have the same value', 'b5 m');
  const right = inner(34, 90, 740, 19, 'benchmark problem', 'b7 m') + inner(34, 120, 740, 22, 'If ' + tex(String.raw`x + 1/x = 3`) + ', what is ' + tex(String.raw`x^2 + 1/x^2`) + '?', 'b5 nw')
    + '<div class="abs" style="left:34px;right:34px;top:180px;border-top:1.5px solid var(--line)"></div>'
    + inner(34, 196, 740, 19, 'Training problem ① reworded only (same problem)', 'b7') + inner(34, 226, 740, 22, 'If x plus its reciprocal is 3, what is the sum of their squares?', 'b5') + inner(34, 266, 740, 20, 'Word-overlap check: <b class="am">passes → contamination remains</b>', 'b5')
    + '<div class="abs" style="left:34px;right:34px;top:320px;border-top:1.5px solid var(--line)"></div>'
    + inner(34, 336, 740, 19, 'Training problem ② one number differs (different problem, answer 11)', 'b7') + inner(34, 366, 740, 22, 'If ' + tex(String.raw`x - 1/x = 3`) + ', what is ' + tex(String.raw`x^2 + 1/x^2`) + '?', 'b5 nw') + inner(34, 406, 740, 20, 'Semantic-similarity check: <b class="am">removed → a valid problem is lost</b>', 'b5');
  slides.push({ part: 'p1', sub: 'Why it is hard ② notation', short: 'Motivation: notation',
    title: 'Rule-based grading and contamination checks\nboth **break when the notation changes**',
    cues: [cue('Later slides', 'Big-Math and DAPO handle answer format; DeepMath and a 2026 audit paper handle contamination')],
    foot: foot('All problems and answers are illustrative.'),
    body: cardS({ x: 120, y: 352, w: 830, h: 588, d: .2, head: 'Same value, different notation' }, left)
      + cardS({ x: 975, y: 352, w: 825, h: 588, d: .4, cls: 'gl', head: 'Same problem, different wording' }, right) });
}
/* 동기 ③ GRPO group advantage */
{
  const GR = [['All right', [1, 1, 1, 1], 'am'], ['All wrong', [0, 0, 0, 0], 'am'], ['Half', [1, 0, 1, 0], 'g']];
  const adv = (r) => { const m = r.reduce((a, b) => a + b, 0) / r.length, sd = Math.sqrt(r.reduce((a, b) => a + (b - m) ** 2, 0) / r.length); return r.map((v) => sd ? (v - m) / sd : 0); };
  let s = T(170, 20, 'reward ' + 'r', { z: 18, b: 700, c: 'mute' }) + T(560, 20, 'advantage A', { z: 18, b: 700, c: 'mute' });
  GR.forEach((g, i) => { const y = 50 + i * 150, A = adv(g[1]);
    s += T(0, y + 72, g[0], { a: 'start', z: 21, b: 800, c: g[2] === 'g' ? 'g' : 'ink' })
      + g[1].map((v, j) => B(110 + j * 64, y + 30, 56, 56, v ? NEW : 'var(--soft2)', v ? 'var(--gs)' : 'var(--soft)', 6) + T(138 + j * 64, y + 67, String(v), { z: 22, b: 800, c: v ? 'g' : 'mute' })).join('')
      + AR(380, y + 58, 440, y + 58, 'var(--mute)', 2.5)
      + A.map((v, j) => B(460 + j * 64, y + 30, 56, 56, v ? NEW : SUB, v ? 'var(--gs)' : 'var(--soft)', 6, !v) + T(488 + j * 64, y + 67, v > 0 ? '+1' : v < 0 ? '−1' : '0', { z: 22, b: 800, c: v ? 'g' : 'amber' })).join('')
      + T(740, y + 67, g[2] === 'g' ? 'learning signal' : 'learning signal 0', { a: 'start', z: 20, b: 800, c: g[2] === 'g' ? 'g' : 'amber' }); });
  slides.push({ part: 'p1', sub: 'Why it is hard ③ pass rate', short: 'Motivation: advantage',
    title: 'A prompt whose rollouts are all right or all wrong\n**has zero advantage** and adds nothing to training',
    cues: [cue('Later slides', 'Data on the difficulty calibration axis (DeepMath, Skywork-OR1, Composition-RL) addresses this')],
    foot: foot('Illustrative example with group size 4 and reward 1 = correct. ' + tex(String.raw`\epsilon`) + ': a small constant that prevents division by zero.'),
    body: cardS({ x: 120, y: 352, w: 560, h: 588, d: .2, head: 'GRPO within-group advantage' },
      inner(40, 110, 480, 30, KT(tex(String.raw`A_i = \frac{r_i - \mathrm{mean}(r_{1..G})}{\mathrm{std}(r_{1..G}) + \epsilon}`)), 'b5 nw')
      + inner(40, 270, 480, 30, KT(tex(String.raw`r_1 = \dots = r_G \;\Rightarrow\; \class{am}{A_i = 0}`)), 'b5 nw')
      + inner(40, 380, 480, 30, KT(tex(String.raw`\text{pass rate} = \tfrac{1}{G}\textstyle\sum_i r_i \in \{0, 1\}`)), 'b5 nw'))
      + cardS({ x: 705, y: 352, w: 1095, h: 588, d: .4, cls: 'gl', head: 'Rewards and advantages of a group of 4 rollouts' }, sv(40, 100, 1010, 470, s)) });
}
/* 계보도: 행은 시기, 화살표 라벨은 앞 데이터의 남은 한계. "출처:"로 시작하는 라벨은 뒤 데이터의 문제가 앞 데이터가 아닌 곳에서 왔음을 뜻한다.
 * 회색 상자는 원문이 실제로 이어받은 앞 데이터이고 장을 두지 않는다 */
{
  const W = 220, H = 48, P = 76, C = [120, 430, 740, 1050, 1360], CY = 7 * P;
  const RL = ['2024', '2025-01~02', '2025-03', '2025-04', '2025-05~06', '2025-09~12', '2026'];
  const ST = { o: ['var(--soft2)', 'var(--soft)'], s: [NEW, 'var(--gs)'], r: [BLUE, 'var(--bs)'], g: ['var(--soft2)', 'none'], c: ['var(--soft2)', 'none'] };
  const N = {}, nd = (id, c, r, name, sub, k) => { const x = C[c], y = r * P; N[id] = { x, y };
    return B(x, y, W, H, ST[k][0], ST[k][1], 10) + T(x + W / 2, y + 22, name, { z: 19, b: 800, c: k === 'g' ? 'mute' : 'ink' }) + T(x + W / 2, y + 42, sub, { z: 16, b: 500, c: 'mute' }); };
  let s = RL.map((r, i) => T(0, i * P + 31, r, { a: 'start', z: 17, b: 700, c: 'mute' })).join('') + T(0, CY + 31, '2026 cand.', { a: 'start', z: 17, b: 700, c: 'mute' });
  s += [['NU', 2, 0, 'NuminaMath', 'public problems + short CoT', 'o'],
    ['S1', 0, 1, 's1 · LIMO', '1K curated', 's'], ['OMR', 0, 3, 'OpenMathReasoning', 'AoPS · CoT + TIR', 's'], ['OT', 1, 4, 'OpenThoughts', 'teacher · filter studies', 's'], ['NM', 0, 5, 'Nemotron-Math', 'reasoning modes × TIR', 's'],
    ['BM', 3, 1, 'Big-Math', 'three RL conditions', 'r'], ['DP', 3, 2, 'DAPO-Math-17K', 'answer → integer', 'r'], ['DM', 3, 3, 'DeepMath-103K', 'level 5–9 · decontaminated', 'r'], ['DS', 2, 1, 'DeepScaleR', 'RL mix (no slide)', 'g'],
    ['SK', 2, 4, 'Skywork-OR1', 'per-student difficulty', 'r'], ['P1', 4, 2, 'PromptCoT 1.0', 'prompt synthesis (no slide)', 'g'], ['PC', 4, 5, 'PromptCoT 2.0', 'problem synthesis via EM', 'r'], ['CR', 4, 6, 'Composition-RL', 'composing problems', 'r']].map((a) => nd.apply(null, a)).join('');
  s += [['ATLAS', 'source tracing · leakage'], ['What Should We Remove?', 'cost of decontamination'], ['MagicBeanStalk', 'zero-advantage trap'], ['IMO Gold', 'natural-language proof data'], ['ResearchMath-14K', 'research-level problems']]
    .map((c, i) => B(120 + i * 314, CY, 290, H, ST.c[0], ST.c[1], 10, 1) + T(265 + i * 314, CY + 22, c[0], { z: 19, b: 800, c: 'mute' }) + T(265 + i * 314, CY + 42, c[1], { z: 16, b: 500, c: 'mute' })).join('');
  const opt = (x, y, t) => T(x, y, t, { z: 17, b: 500, c: 'mute' });
  s += opt(1470, 28, 'MetaMath · WizardMath (2023)') + opt(540, 107, 'rStar-Math · OpenR1-Math') + opt(1160, 335, 'AceReason-Math · Polaris-53K') + opt(230, 4 + 6 * P + 31, 'Nemotron-SFT-Math-v4 (adopted)');
  const E = (x1, y1, x2, y2, c) => AR(x1, y1, x2, y2, c, 2.5);
  const seg = (x1, y1, x2, y2, c) => L(x1, y1, x2, y2, 'stroke:' + c + ';stroke-width:2.5');
  /* 화살표 라벨: 줄 배열을 18px 간격으로 쓴다 */
  const lab = (x, y, lines, a) => lines.map((t, i) => T(x, y + i * 18, t, { a, z: 16, b: 600 })).join('');
  const e = seg(740, 24, 230, 24, NEW) + E(230, 24, 230, P - 2, NEW) + lab(360, 50, ['short, uncurated CoT:', 'SFT on 100k: avg 49.9 → 32.3 (LIMO’s measurement)'], 'start')
    + seg(960, 24, 1160, 24, BLUE) + E(1160, 24, 1160, P - 2, BLUE) + lab(1175, 50, ['unverified synthetic answers · duplicates · incomplete solutions', 'multiple choice and proofs mixed in'], 'start')
    + E(230, P + H, 230, 3 * P - 2, NEW) + lab(245, 164, ['source: external · reasoning models can’t write TIR', 'LIMO model used only as a TIR seed'], 'start')
    + seg(340, 3 * P + 24, 540, 3 * P + 24, NEW) + E(540, 3 * P + 24, 540, 4 * P - 2, NEW) + lab(350, 3 * P + 16, ['source: practice · design relies on intuition and R1 alone'], 'start')
    + E(230, 3 * P + H, 230, 5 * P - 2, NEW) + lab(245, 304, ['single-mode R1', 'traces: same AoPS', '50K, AIME25 59.38'], 'start')
    + L(230, 5 * P + H, 230, 6 * P - 8, 'stroke:' + NEW + ';stroke-width:2.5;stroke-dasharray:6 5') + '<polygon points="230,' + (6 * P + 4) + ' 224,' + (6 * P - 10) + ' 236,' + (6 * P - 10) + '" style="fill:' + NEW + '"/>'
    + lab(245, 6 * P - 6, ['adopted: same problem family · teacher DeepSeek-V4-Pro'], 'start')
    + E(1160, P + H, 1160, 2 * P - 2, BLUE) + lab(1175, 2 * P - 9, ['source: general problems · mixed answer formats (slide 4)'], 'start')
    + E(1160, 2 * P + H, 1160, 3 * P - 2, BLUE) + lab(1175, 3 * P - 9, ['easy · MATH500 overlap · duplicate sources'], 'start')
    + E(850, P + H, 850, 4 * P - 2, BLUE) + lab(862, 176, ['small-model mix:', 'on 32B, after 300', 'steps, back to the', 'starting level'], 'start')
    + E(1540, 2 * P + H, 1540, 5 * P - 2, BLUE) + lab(1528, 250, ['hand-written prompts ·', 'math only · 72B', 'solves 24.7: easy'], 'end')
    + E(1470, 5 * P + H, 1470, 6 * P - 2, BLUE) + lab(1455, 6 * P - 9, ['source: own measurement · MATH12K solve_all about 75%'], 'end');
  const LG = [['o', 'Origin'], ['s', 'SFT branch'], ['r', 'RLVR branch'], ['c', '2026 candidates (open-problem slides)']];
  const lg = LG.map((g, i) => { const x = (i % 2) * 210, y = Math.floor(i / 2) * 36; return B(x, y, 28, 24, ST[g[0]][0], ST[g[0]][1], 6, g[0] === 'c') + T(x + 38, y + 19, g[1], { a: 'start', z: 17, b: 600 }); }).join('')
    + T(0, 86, 'Label: prior data’s limit · "source:" = problems from elsewhere', { a: 'start', z: 17, b: 600, c: 'mute' })
    + T(0, 108, 'Gray box: prior data the paper built on (no slide)', { a: 'start', z: 17, b: 600, c: 'mute' }) + T(0, 130, 'Gray text: data without a slide', { a: 'start', z: 17, b: 600, c: 'mute' });
  slides.push({ part: 'p1', sub: 'Lineage map', title: 'From NuminaMath, SFT and RLVR\n**each dug into their own axes**', short: 'Lineage map',
    cues: [cue('Branch', 'PromptCoT 2.0 sits in the RLVR branch but is also used as SFT data')],
    body: svg(1250, 186, 550, 140, G(.1, lg)) + svg(120, 336, 1680, 600, G(.15, s) + G(.3, e)) });
}
/* 차별점 축: 문제 쪽 세 축과 학습 쪽 세 축 */
{
  const axCard = (x, i, def, ex, rival, d) => cardS({ x, y: 352, w: 540, h: 588, d, head: AXN[i] },
    sv(30, 84, 480, 50, axStrip(0, 0, [i], 74)) + inner(30, 146, 480, 21, def, 'b7')
    + '<div class="abs" style="left:30px;right:30px;top:216px;height:196px;border-radius:12px;background:var(--soft)"></div>' + inner(52, 232, 436, 20, ex, 'b5')
    + inner(30, 440, 480, 20, rival, 'b5 m'));
  slides.push({ part: 'p1', sub: 'Axes ① problem side', short: 'Axes: problem',
    title: 'Problem-side axes: where problems come from, whether\nrules can grade them, and **no overlap with test sets**',
    cues: [cue('Axis band', 'On later data slides, the band at top right greens only the axes that dataset pushed')],
    foot: foot('Example boxes are illustrative.'),
    body: axCard(120, 0, 'Where problems are taken from, or how they are made', '<b>Human</b>: competition problems extracted from AoPS forum posts<br><br><b>Synthetic</b>: a new problem an LLM built by combining two concepts', 'Where they compete: how widely human problems are scraped vs how hard and diverse synthetic problems are made', .2)
      + axCard(690, 1, 'Can the answer be graded by rules?', '<b class="am">Drop</b> Prove that …<br><b class="am">Drop</b> Choose one of (A)–(D)<br><b class="am">Drop</b> Find all solutions<br><b class="g">Keep</b> Find the value of x → 3', 'Where they compete: how multiple-choice, proof and multi-answer problems are dropped or converted to integer or closed-form answers, and fixing reference answers', .32)
      + axCard(1260, 3, 'Does it avoid overlap with eval benchmarks?', 'Training problem worded almost like an AIME problem → removed<br><br>Different wording, same problem → must be found by semantic similarity', 'Where they compete: how thoroughly n-gram, embedding and LLM-judge filters catch overlap, and whether to accept the cost of false removals', .44) });
  slides.push({ part: 'p1', sub: 'Axes ② training side', short: 'Axes: training',
    title: 'Training-side axes: difficulty fit for this student,\nand **how many traces are used, and how**',
    cues: [],
    foot: foot('Correct counts in the example box are illustrative. 1,000 is the size of s1K; 1.2M that of OpenThoughts3-1.2M.'),
    body: axCard(120, 2, 'Is the difficulty right for the model being trained?', 'Have each solve the same problem 16 times<br>1.5B student: 0 correct<br>32B student: 16 correct<br><b class="g">→ no learning signal for either student</b>', 'Where they compete: fixed difficulty labels vs dynamic difficulty measured by the pass rate of the policy being trained', .2)
      + axCard(690, 4, 'Who writes SFT responses, how many, in what format?', '16 responses per question<br>Reasoning length high · medium · low<br>With or without code execution (TIR)<br>Whether to verify answers', 'Where they compete: teacher choice, samples per question, reasoning mode, verification', .32)
      + axCard(1260, 5, 'How much goes in?', '<b>Curation</b>: 1,000 hard problems<br><br><b>Scale</b>: 1.2M traces', 'Where they compete: which teaches the student better at the same compute', .44) });
}

mapSlide(PMAPCFG, 'p1', 0, 'Math datasets changed different cells of the pipeline,\nfrom **problem sources to traces and rollouts**', 'Pipeline map');

/* ---------- PART 2 출발점: NuminaMath ---------- */
mapSlide(PMAPCFG, 'p2', 2, 'NuminaMath set the base path: collect,\nclean and **attach a short CoT**', 'Origin map');
/* 논문마다 첫 장의 위쪽 띠에 ① 막힌 점과 ② 핵심 통찰, 마지막 장에 ④ 근거(조건 포함)와 ⑤ 남은 한계를 둔다 */
{
  const ST = [['① OCR', 'PDF exams · solutions', '<b>Original Chinese PDF</b><br>problems and solutions mixed on one page', 0],
    ['② Split', 'problem · solution pairs', '<b>Problem</b>: …<br><b>Solution</b>: …<br>separated pair by pair', 1],
    ['③ Translate', 'into English', 'Given ' + tex(String.raw`x + \tfrac{1}{x} = 3`) + ', find ' + tex(String.raw`x^2 + \tfrac{1}{x^2}`) + '.', 2],
    ['④ CoT reformat', 'into step-by-step form', 'Square both sides: ' + tex(String.raw`x^2 + 2 + \tfrac{1}{x^2} = 9`) + ', so ' + tex(String.raw`x^2 + \tfrac{1}{x^2} = 7`) + '.', 3],
    ['⑤ Normalize answer', 'final answer format', 'The answer is ' + tex(String.raw`\boxed{7}`) + '.', 4]];
  const body = ST.map((s, i) => Hs(s[3], sbox(26 + i * 328, 80, 300, 330, s[0], ln(22, 50, 256, 19, s[1], 'b7 m') + '<div class="abs" style="left:22px;right:22px;top:92px;border-top:1.5px solid var(--line)"></div>' + ln(22, 110, 256, 21, s[2], 'b5'), i === 4)
    + (i < 4 ? sv(326 + i * 328, 230, 28, 40, AR(2, 20, 26, 20, NEW, 3)) : ''))).join('');
  slides.push({ part: 'p2', sub: 'NuminaMath: change', short: 'Numina change', steps: 4, ax: [0],
    title: 'NuminaMath turned a PDF problem–solution pair\ninto **English CoT and a clean answer**',
    cues: [],
    foot: foot(paper(ref('NuminaMath', 'https://github.com/project-numina/aimo-progress-prize/blob/main/report/numina_dataset.pdf'), 2024) + ' §1 · §3. Processing steps from the ' + ref('NuminaMath-CoT dataset card', 'https://huggingface.co/datasets/AI-MO/NuminaMath-CoT') + '. Problem and solution are illustrative.'),
    body: beats('There is almost no public competition math data. The MATH and GSM8K training sets total under 20K, and top models such as DeepSeekMath do not release their data',
      'The authors saw the bottleneck as a lack of high-quality data with both scale and a consistent CoT format')
      + cardS({ x: 120, y: 508, w: 1680, h: 432, d: .2, cls: 'gl', head: 'From one page of an exam PDF to a training sample' }, body) });
}
{
  const S = [['cn_k12', 276591], ['synthetic_math', 167895], ['orca_math', 153334], ['olympiads', 150581], ['synthetic_amc', 62111], ['other 4', 49096]];
  const s = S.map((r, i) => hbar(0, i * 50, 190, 280, r[0], r[1] / 276591, n0(r[1]), i === 0 ? NEW : 'var(--soft2)', i === 0)).join('');
  const bars = hbar(0, 10, 250, 500, 'SFT on CoT', 55.8 / 70, '55.8%', 'var(--soft2)') + hbar(0, 72, 250, 500, 'then SFT on TIR', 68.1 / 70, '68.1%', NEW, 1);
  slides.push({ part: 'p2', sub: 'NuminaMath: build', short: 'Numina build', ax: [0],
    title: 'Competition data was under 20K, so 860K were gathered,\nand 7B hit **MATH 68.1%** (uncontrolled)',
    cues: [cue('Later impact', 'Most public RLVR sets from Big-Math and DAPO onward reprocessed this data')],
    foot: foot(paper(ref('NuminaMath', 'https://github.com/project-numina/aimo-progress-prize/blob/main/report/numina_dataset.pdf'), 2024) + ' §3.4 · §4.3 Table 3 · §5, ' + ref('NuminaMath-CoT dataset card', 'https://huggingface.co/datasets/AI-MO/NuminaMath-CoT') + '. Other 4 = aops_forum 30,201 + MATH 7,478 + GSM8K 7,345 + amc_aime 4,072. Decontamination: removed 10-gram matches against eval sets and Mistral embedding distance below 0.15 (§3.4). Bars start at 0.'),
    body: cardS({ x: 120, y: 352, w: 760, h: 400, d: .2, head: 'Problems per source (total 859,608)' }, sv(36, 90, 690, 300, s))
      + proof(900, '④ No controlled comparison: same 7B, one more stage', inner(40, 84, 820, 18, 'DeepSeekMath-Base 7B, MATH 0-shot', 'b5 m') + sv(40, 124, 820, 130, bars)
        + inner(40, 266, 820, 18, 'This compares adding a training stage, not changing the data. Other 7B and 8B models in the table differ in both base and training, so they are not controlled comparisons', 'b5 m'))
      + tail5(768, 172, 'Answers to synthetic problems were not verified, CoT for very hard problems may lack detail, and proof problems, about 40% of the data, went unused',
        'when using NuminaMath as a source, separately filter the synthetic subsets’ answers and the proof and multiple-choice problems (Big-Math slide)') });
}

/* ---------- PART 3 SFT 갈래 ---------- */
mapSlide(PMAPCFG, 'p3', 3, 'The SFT branch changed\n**the teacher trace and selection** cells in turn', 'SFT map');
/* s1 · LIMO */
chg({ part: 'p3', sub: 's1 · LIMO: change', short: 's1 change', ax: [5],
  title: 'Instead of adding problems, s1 and LIMO\nattached **long traces to hard problems**',
  why: 'The belief was that reasoning SFT needs tens to hundreds of thousands of samples. SFT of the same 32B on NuminaMath-100k drops the 10-benchmark average from 49.9 to 32.3 (LIMO’s measurement)',
  key: 'For learning from few samples, s1 saw the key in selection by quality, difficulty and diversity together; LIMO saw it in pretrained knowledge and solutions good enough to act as "cognitive templates"',
  head: 'What if we change how NuminaMath samples are chosen?',
  left: ['NuminaMath sample: one of 860K', ln(22, 60, 640, 21, '<b>Problem</b>: if ' + tex(String.raw`x + \tfrac{1}{x} = 3`) + ', what is ' + tex(String.raw`x^2 + \tfrac{1}{x^2}`) + '?', 'b5 nw')
    + ln(22, 116, 640, 21, '<b>Solution</b>: squaring both sides gives ' + tex(String.raw`x^2 + \tfrac{1}{x^2} = 7`), 'b5 nw') + ln(22, 172, 640, 21, 'a short two-line CoT', 'b5 m')
    + sv(22, 230, 640, 80, T(0, 18, 'Solution length (example)', { a: 'start', z: 18, b: 700, c: 'mute' }) + '<rect x="0" y="34" width="60" height="30" rx="5" style="fill:var(--soft2)"/>')],
  op: 'select by difficulty, diversity, quality; swap in long traces',
  metric: 'AIME24, same 32B, SFT', B: [6.5, '6.5 (NuminaMath-100k)'], A: [63.3, '63.3 (LIMO 800)'], keep: 'backbone Qwen2.5-32B-Instruct and AIME24 evaluation', labs: ['Before', 'After', 'Changed', 'Held fixed'], labs5: ['① Where it was stuck', '② Key insight'], 
  right: ['s1K sample: one of 1,000', ln(22, 60, 660, 21, '<b>Problem</b>: a competition problem the reference model fails', 'b5')
    + ln(22, 112, 660, 20, '<b>trace</b>: try an approach → "Wait, I missed this case" → recompute → check → answer', 'b5')
    + ln(22, 180, 660, 20, 'a long reasoning trace from a strong teacher', 'b8 g')
    + sv(22, 230, 660, 80, T(0, 18, 'Solution length (example)', { a: 'start', z: 18, b: 700, c: 'mute' }) + '<rect x="0" y="34" width="620" height="30" rx="5" style="fill:var(--g)"/>')],
  foot: foot(paper('s1: Simple test-time scaling', 2025, '2501.19393') + ' §5.1 · ' + paper('LIMO: Less is More for Reasoning', 2025, '2502.03387') + ' Abstract · §6.2 Table 1. Sample contents are illustrative. Bars: LIMO §6.2 Table 1, NuminaMath-100k vs LIMO 800. Bars start at 0.') });
{
  const bars = vbars([['1K-diverse', 26.7, 'var(--soft2)', '26.7'], ['1K-longest', 33.3, 'var(--soft2)', '33.3'], ['1K-random', 36.7, 'var(--soft2)', '36.7'], ['s1K', 50.0, NEW, '50.0', 'g'], ['59K-full', 53.3, 'var(--soft2)', '53.3']], 20, 7.5, 30, 182, 130, 300);
  slides.push({ part: 'p3', sub: 's1 · LIMO: build', short: 's1 build', ax: [5],
    title: 'Bulk SFT hurt, so three criteria picked just 1K:\n**AIME24 13.3 points above 1K-random**',
    cues: [],
    foot: foot(paper('s1: Simple test-time scaling', 2025, '2501.19393') + ' §2 · §5.1 Table 2 · ' + paper('LIMO: Less is More for Reasoning', 2025, '2502.03387') + ' §3 · §6.3.5. 13.3 = 50.0 − 36.7. Y-axis starts at 20.'),
    body: cardS({ x: 120, y: 352, w: 660, h: 588, d: .2, head: 'Build pipeline' }, sv(30, 84, 600, 480, flowC(0, 0, 600, [['s1: 59,029 candidates', '16 sources'], ['quality → difficulty → diversity filters', 'problems the reference model fails, spread across topics'], ['s1K: 1,000', '7 H100 hours to train', 1], ['LIMO: LIMO-Pool, 2,125', 'problem difficulty and solution quality scored separately'], ['LIMO: 800', 'top solution scores', 1]], 94)))
      + cardS({ x: 800, y: 352, w: 1000, h: 588, d: .35, cls: 'gl', head: '④ Controlled comparison: same 32B and 1K, selection differs' }, inner(40, 84, 920, 18, 'Qwen2.5-32B-Instruct SFT, budget forcing at about 30K tokens, AIME24', 'b5 m') + sv(40, 120, 920, 340, bars)
        + inner(40, 470, 920, 18, 'The full 59K takes 394 H100 hours for 53.3; its gap to s1K (95% CI −13% to 20%) is not significant. AIME24 is 30 problems, one run', 'b5 m')) });
}
{
  const bars = vbars([['NuminaMath-100k', 6.5, 'var(--soft2)', '6.5'], ['OpenThoughts-114k', 50.2, 'var(--soft2)', '50.2'], ['LIMO 800', 63.3, NEW, '63.3', 'g']], 0, 2.9, 40, 300, 200, 250);
  slides.push({ part: 'p3', sub: 'LIMO: counterexample', short: 'LIMO counterexample',
    title: 'Belief: reasoning SFT needs tens of thousands → LIMO:\non the same 32B, **800 beat 114K by 13.1 on AIME24**',
    cues: [cue('Later impact', 'Not used in 2026 public recipes; it remains as evidence for data selection principles')],
    foot: foot(paper('LIMO: Less is More for Reasoning', 2025, '2502.03387') + ' §6.2 Table 1 · §6.3 · ' + paper('s1: Simple test-time scaling', 2025, '2501.19393') + ' §6.2. 13.1 = 63.3 − 50.2. Bars start at 0.'),
    body: cardS({ x: 120, y: 352, w: 1000, h: 400, d: .2, cls: 'gl', head: '④ Controlled comparison: same backbone, only SFT data differs' }, sv(40, 70, 920, 300, bars))
      + cardS({ x: 1140, y: 352, w: 660, h: 400, d: .35, head: 'Conditions and caveats' }, inner(36, 84, 588, 19, '<b>Model</b>: Qwen2.5-32B-Instruct SFT', 'b5') + inner(36, 126, 588, 19, '<b>Eval</b>: AIME24. The 10-benchmark averages are 32.3 · 58.3 · 78.1', 'b5')
        + inner(36, 200, 588, 19, 'The paper does not say whether hyperparameters match, and NuminaMath is short CoT, so trace-format effects are mixed in', 'b5 m') + inner(36, 290, 588, 19, 's1 shows "fewer is about as good", not "fewer is better"', 'b5 m'))
      + tail5(768, 172, 'Results depend on the base’s pretrained knowledge. With the same LIMO 800, Qwen1.5-32B-Chat gets 9.2 on AIME24 and a 3B gets 2.5; the minimum number needed is an open question. s1’s budget-forcing gains also flatten out eventually',
        'with a knowledgeable enough base, put effort first into choosing SFT data by difficulty, quality and diversity rather than quantity') });
}
/* OpenMathReasoning */
chg({ part: 'p3', sub: 'OpenMathReasoning: change', short: 'OMR change', ax: [0, 4],
  title: 'OpenMathReasoning gave each AoPS problem\n**solutions that execute code**',
  why: 'Even open reasoning models such as DeepSeek-R1 and QwQ-32B cannot write TIR solutions directly. Prompting LIMO-Qwen-32B produced code for only about half the problems, and that code was irrelevant or just for checking',
  key: 'Adding only TIR examples where code execution gives a real benefit to long-CoT distillation raises accuracy over a CoT-only model',
  head: 'What if code that only checks becomes code that computes?',
  left: ['Early TIR output of LIMO-Qwen-32B', ln(22, 60, 640, 21, '<b>trace</b>: adds ' + tex(String.raw`1^2 + 2^2 + \dots + 10^2`) + ' by hand to get 385', 'b5 nw')
    + '<div class="abs" style="left:22px;right:22px;top:116px;height:100px;border-radius:10px;background:var(--soft2)"></div>'
    + ln(44, 128, 600, 19, '<span class="m">python</span>&nbsp; print(sum(k**2 for k in range(1, 11)))', 'b7') + ln(44, 170, 600, 19, '<span class="m">output</span>&nbsp; 385', 'b7')
    + ln(22, 244, 640, 21, 'the code only checks a value already found', 'b8 am')],
  op: 'keep only solutions where code does the computing', op2: 'only where new code blocks matter · at most 2 code blocks',
  right: ['OpenMathReasoning TIR sample', ln(22, 60, 660, 21, '<b>Problem</b>: a competition problem from the AoPS forum', 'b5')
    + ln(22, 108, 660, 20, '<b>trace</b>: writes code right at the steps that need computation', 'b5')
    + '<div class="abs" style="left:22px;right:22px;top:156px;height:100px;border-radius:10px;background:var(--gs)"></div>'
    + ln(44, 168, 620, 19, '<span class="g">python</span>&nbsp; print(sum(k**2 for k in range(1, 11)))', 'b7') + ln(44, 210, 620, 19, '<span class="m">output</span>&nbsp; 385', 'b7') + ln(22, 276, 660, 20, 'continues reasoning from the execution result', 'b8 g')],
  foot: foot(paper('AIMO-2 Winning Solution: Building State-of-the-Art Mathematical Reasoning Models with OpenMathReasoning dataset', 2025, '2504.16891') + ' §3 · §3.1 · §3.2. Sample contents are illustrative.') });
{
  const bars = hbar(0, 0, 250, 460, 'CoT 2.2M SFT', 62.9 / 72, '62.9', 'var(--soft2)') + hbar(0, 62, 250, 460, '+ 400 steps on TIR 15K', 66.8 / 72, '66.8', NEW, 1) + hbar(0, 124, 250, 460, 'merge both checkpoints', 69.1 / 72, '69.1', 'var(--soft2)');
  slides.push({ part: 'p3', sub: 'OpenMathReasoning: build', short: 'OMR build', ax: [0, 4],
    title: 'Lacking TIR, adding only code-helped solutions\nraised **maj@16 by 3.9** on the same 14B',
    cues: [cue('Later impact', 'NVIDIA’s Nemotron-Math and Nemotron-SFT-Math-v4 inherited these 85K AoPS problems')],
    foot: foot(paper('AIMO-2 Winning Solution', 2025, '2504.16891') + ' §3.2 · §4 · §5.2 Table 8 · §6.2 Table 10 · §6.4 · Nemotron-Math §4 Table 3. 3.9 = 66.8 − 62.9. 4.9M = CoT 3.2M + TIR 1.7M. Merge = CoT×0.3 + TIR×0.7. Bars start at 0.'),
    body: flowCard([['extract · clean problems from the AoPS forum', '540K unique problems'], ['stage-0: pick 15K from the LIMO model’s TIR', 'only solutions where code helped computing', 1], ['generate long CoT · TIR solutions', 'CoT 3.2M · TIR 1.7M'], ['GenSelect', 'generative selection of the best candidate solution']])
      + proof(800, '④ Controlled comparison (partial): same 14B, ± TIR training', inner(40, 84, 920, 18, 'Qwen2.5-14B-Base, Comp-Math-24-25 maj@16', 'b5 m') + sv(40, 124, 920, 170, bars)
        + inner(40, 300, 920, 18, 'The TIR side got extra training and writes longer solutions (15,834 vs 11,203 tokens). No experiment compares against external public SFT data on the same base', 'b5 m'))
      + tail5(768, 172, 'Small models cannot use tools consistently: 1.5B leaves 40.31% of TIR unfinished (CoT 12.23%), and TIR stalled in the second SFT. Later, Nemotron-Math measured that these single-style R1 traces reach only 59.38 on AIME25 when trained on the same AoPS 50K (Nemotron-Math slide)',
        'keep only TIR solutions where code really does the computing, and for small models check the unfinished-TIR rate first') });
}
/* OpenThoughts */
{
  const grid16 = '<div class="abs" style="left:22px;top:120px">' + Array.from({ length: 16 }, (v, i) => '<div class="abs" style="left:' + (i % 8) * 80 + 'px;top:' + Math.floor(i / 8) * 76 + 'px;width:70px;height:64px;border-radius:8px;background:var(--gs);border:2px solid var(--g)"></div>'
    + inner((i % 8) * 80, Math.floor(i / 8) * 76 + 18, 70, 20, '<div style="text-align:center">' + (i + 1) + '</div>', 'b8 g')).join('') + '</div>';
  chg({ part: 'p3', sub: 'OpenThoughts: change', short: 'OT change', ax: [4],
    title: 'Instead of R1 as the sole teacher, OpenThoughts\nattached **16 QwQ-32B responses**',
    why: 'Data for top models is closed, and open projects explore only part of the design space (only human-written questions, or R1 as the sole teacher), relying on heuristics and intuition',
    key: 'The biggest gains come from question sources, question filters and teacher choice, and for sources quality matters more than diversity',
    head: 'What if the teacher and number of responses change for the same question?',
    left: ['Common practice: R1 teacher · 1 response per question', ln(22, 60, 640, 21, '<b>Question</b>: one math problem', 'b5') + '<div class="abs" style="left:22px;top:120px;width:70px;height:64px;border-radius:8px;background:var(--soft2)"></div>' + ln(22, 138, 70, 20, '<div style="text-align:center">1</div>', 'b8') + ln(110, 138, 540, 20, 'one DeepSeek-R1 response', 'b5 m')],
    op: 'switch the teacher to QwQ-32B, sample 16 responses',
    right: ['OpenThoughts3 sample: 1 question · 16 responses', ln(22, 60, 660, 21, '<b>Question</b>: the same math problem', 'b5') + grid16 + ln(22, 276, 660, 18, 'In math, 16× (40.1) is below 1× (41.7), but it was chosen because it scales more easily', 'b5 m')],
    foot: foot(paper('OpenThoughts: Data Recipes for Reasoning Models', 2025, '2506.04178') + ' Abstract · §1 · §4.4 · Table 42 · Fig. 3. 16× and 1× values are 8-benchmark averages from Table 42.') });
}
{
  const q = flowC(0, 0, 360, [['① Question source', 'existing · generated datasets'], ['② Source mix', 'top sources only'], ['③ Question filter', 'fastText · LLM']], 104);
  const a = flowC(0, 0, 360, [['④ Dedup · multi-sampling', '16 per question', 1], ['⑤ Answer filter', 'none (next slide)', 'skip'], ['⑥ Teacher choice', 'QwQ-32B', 1]], 104);
  const bars = vbars([['Phi-4-reasoning-plus', 30.6, 'var(--soft2)', '30.6'], ['DeepSeek-R1', 41.6, 'var(--soft2)', '41.6'], ['QwQ-32B', 44.2, NEW, '44.2', 'g']], 20, 11, 40, 260, 180, 300);
  slides.push({ part: 'p3', sub: 'OpenThoughts: build', short: 'OT build', ax: [4],
    title: 'Once 6 stages of controlled tests replaced intuition,\n**the teacher alone made a 2.6-point gap**',
    cues: [],
    foot: foot(paper('OpenThoughts: Data Recipes for Reasoning Models', 2025, '2506.04178') + ' §3 · §4.6 Table 8 · ' + ref('OpenThoughts3-1.2M dataset card', 'https://huggingface.co/datasets/open-thoughts/OpenThoughts3-1.2M') + '. 2.6 = 44.2 − 41.6. Y-axis starts at 20.'),
    body: cardS({ x: 120, y: 352, w: 860, h: 588, d: .2, head: 'Each stage fixed by experiment, one at a time' },
      sv(30, 84, 380, 340, T(0, 0, 'Questions', { a: 'start', z: 19, b: 800, c: 'mute' }) + '<g transform="translate(0,16)">' + q + '</g>')
      + sv(450, 84, 380, 340, T(0, 0, 'Responses', { a: 'start', z: 19, b: 800, c: 'mute' }) + '<g transform="translate(0,16)">' + a + '</g>')
      + inner(30, 440, 800, 19, '<b>OpenThoughts3-1.2M</b>: math 850K · code 250K · science 100K', 'b5') + inner(30, 490, 800, 18, 'Over 1,000 experiments, each an SFT of Qwen2.5-7B-Instruct on 31,600 samples', 'b5 m'))
      + cardS({ x: 1000, y: 352, w: 800, h: 588, d: .35, cls: 'gl', head: '④ Controlled comparison: only the teacher differs' }, inner(40, 84, 720, 18, 'Same 7B and 31.6K samples; 8-benchmark avg. Math Avg 71.6 (QwQ) vs 64.8 (R1)', 'b5 m') + sv(40, 120, 720, 360, bars)
        + inner(40, 480, 720, 18, 'Sampling hyperparameters are the same across teachers', 'b5 m')) });
}
{
  const bars = vbars([['GPT-verified', 40.0, 'var(--soft2)', '40.0'], ['Majority vote', 41.0, 'var(--soft2)', '41.0'], ['Random', 41.6, NEW, '41.6', 'g']], 38, 48, 40, 300, 200, 250);
  slides.push({ part: 'p3', sub: 'OpenThoughts: counterexample', short: 'OT counterexample',
    title: 'Belief: SFT only on verified traces → OpenThoughts:\non 7B, **random picks beat GPT verification by 1.6**',
    cues: [],
    foot: foot(paper('OpenThoughts: Data Recipes for Reasoning Models', 2025, '2506.04178') + ' §4.5 Table 7 · Table 45 · Table 15 · §6. 1.6 = 41.6 − 40.0. Y-axis starts at 38.'),
    body: cardS({ x: 120, y: 352, w: 1000, h: 400, d: .2, cls: 'gl', head: '④ Controlled comparison: same 31.6K, cut method differs' }, sv(40, 70, 920, 300, bars))
      + cardS({ x: 1140, y: 352, w: 660, h: 400, d: .35, head: 'Conditions and caveats' }, inner(36, 84, 588, 19, '<b>Model</b>: Qwen2.5-7B-Instruct SFT', 'b5') + inner(36, 126, 588, 19, '<b>Data</b>: 63.2K math responses cut to 31.6K by each method', 'b5')
        + inner(36, 196, 588, 19, 'No filter (41.9) uses all 63.2K, so compute does not match', 'b5 m') + inner(36, 260, 588, 19, 'In the original OpenThinker comparison, verification hurt at 7B (41.9 vs 45.0) and helped at 32B (64.5 vs 62.1)', 'b5 m'))
      + tail5(768, 172, 'RL data and staged SFT or curricula were not explored, and mixing domains sometimes erases cross-domain transfer gains',
        'for 7B-scale SFT, spend budget on question sources, filters and teacher choice rather than cutting data by answer verification') });
}
/* Nemotron-Math */
{
  const M = ['high', 'medium', 'low'];
  const grid = M.map((m, i) => ln(22, 128 + i * 62, 140, 20, m, 'b8') + ['no TIR', 'with TIR'].map((t, j) => '<div class="abs" style="left:' + (170 + j * 240) + 'px;top:' + (116 + i * 62) + 'px;width:224px;height:52px;border-radius:8px;background:var(--gs);border:2px solid var(--g)"></div>'
    + ln(170 + j * 240, 128 + i * 62, 224, 20, '<div style="text-align:center">' + t + ' · 8</div>', 'b7 g')).join('')).join('');
  chg({ part: 'p3', sub: 'Nemotron-Math: change', short: 'NM change', ax: [4, 0],
    title: 'Nemotron-Math had each problem solved in\n**3 reasoning modes × with/without TIR**',
    why: 'Existing math reasoning data come from single-mode reasoning models, so solution style is uniform with little variation in depth or tool use, and they cluster on competition problems, covering a narrow range of math',
    key: 'Quality is set by the diversity of multi-mode traces that split one teacher’s reasoning modes and TIR use, and by the breadth of the problem distribution',
    head: 'What if reasoning mode and tool use are split on the same AoPS problem?',
    left: ['OpenMathReasoning: R1 trace, same problem', ln(22, 60, 640, 21, '<b>Problem</b>: an AoPS competition problem', 'b5') + ln(22, 116, 640, 21, 'solved one way by a DeepSeek-R1 family model', 'b5') + ln(22, 172, 640, 21, 'reasoning length and code use not separated', 'b5 m')],
    op: '3 reasoning modes × with/without TIR (teacher gpt-oss-120b)', metric: 'AIME25, same 30B, SFT', B: [59.38, '59.38'], A: [77.08, '77.08'], keep: 'same AoPS 50K problems · 264K samples, Qwen3-30B-A3B', labs: ['Before', 'After', 'Changed', 'Held fixed'], labs5: ['① Where it was stuck', '② Key insight'], 
    right: ['Nemotron-Math: 1 problem · 48 solutions', ln(22, 54, 660, 20, '<b>Problem</b>: AoPS or StackExchange-Math', 'b5') + ln(170, 90, 460, 18, '<b>reasoning mode × tool</b>', 'b7 m') + grid],
    foot: foot(paper('Nemotron-Math: Efficient Long-Context Distillation of Mathematical Reasoning from Multi-Mode Supervision', 2025, '2512.15489') + ' §1 · §4 · ' + ref('Nemotron-Math-v2 dataset card', 'https://huggingface.co/datasets/nvidia/Nemotron-Math-v2') + '. 48&nbsp;=&nbsp;6&nbsp;×&nbsp;8. Bars: §4 Table 3 (high mode · no TIR, pass@1). Bars start at 0.') });
}
{
  const bars = hbar(0, 0, 230, 480, 'OpenMathReasoning', 59.38 / 85, '59.38', 'var(--soft2)') + hbar(0, 62, 230, 480, 'Nemotron-Math', 77.08 / 85, '77.08', NEW, 1);
  slides.push({ part: 'p3', sub: 'Nemotron-Math: build', short: 'NM build', ax: [4, 0],
    title: 'Splitting uniform traces into 3 modes × TIR raised\n**AIME25 by 17.7** on the same problems',
    cues: [],
    foot: foot(paper('Nemotron-Math', 2025, '2512.15489') + ' §4 Table 3 · §4.1 Table 4 · §4.2 · ' + ref('Nemotron-Math-v2 dataset card', 'https://huggingface.co/datasets/nvidia/Nemotron-Math-v2') + '. 17.7 = 77.08 − 59.38. Released 7,085,839 = sum of the three modes. Bars start at 0.'),
    body: flowCard([['drop proof · MC · yes/no and benchmark overlaps', 'LLM classifier'], ['drop low-mode pass rate above 0.8', 'too-easy problems'], ['fix forum answers', 'if all 16 high-mode answers disagree, use their majority', 1], ['drop wrong solutions with an LLM judge', '347K problems · 7.09M released traces']])
      + proof(800, '④ Controlled comparison: same 30B and AoPS 50K, data differs', inner(40, 84, 920, 18, 'Qwen3-30B-A3B SFT on 264K samples, high mode · no TIR, AIME25 pass@1', 'b5 m') + sv(40, 124, 920, 110, bars)
        + inner(40, 250, 920, 18, 'AIME24 is 81.04 vs 71.04. The OMR side is not the original but a version regenerated with DeepSeek-R1-0528', 'b5 m'))
      + tail5(768, 172, 'No separate limitations section. Using only high mode in the last stage of length-bucket training collapses the model into uniformly long reasoning, and bucket training costs a little accuracy. Mixing in StackExchange-Math helps little: +0.08 to 2.13 on HLE-Math',
        'even from one teacher, split traces by reasoning mode and tool use, and mix short modes into the last stage of long-context training') });
}

/* ---------- PART 4 RLVR 갈래 ---------- */
mapSlide(PMAPCFG, 'p4', 4, 'The RLVR branch checks answers, contamination and\ndifficulty, then **re-filters and synthesizes by rollout**', 'RLVR map');
/* Big-Math */
chg({ part: 'p4', sub: 'Big-Math: change', short: 'BM change', ax: [1],
  title: 'Big-Math turned multiple-choice problems\ninto **problems with one written answer**',
  why: 'Public data is either human-written but small, or large but of unknown quality. Of 643,374 raw problems, 117,018 are multiple choice and 40,509 are proofs, and NuminaMath has many duplicates and incomplete solutions',
  key: 'RL problems must meet three conditions: a uniquely verifiable answer, open-ended, and a closed-form answer',
  head: 'What if the options are removed and the answer must be written?',
  left: ['Multiple-choice problem in public data', ln(22, 60, 640, 21, 'Which of these solves ' + tex(String.raw`2x + 3 = 9`) + '?', 'b5 nw') + ln(22, 116, 640, 21, '(A) 2 &nbsp; (B) 3 &nbsp; (C) 4 &nbsp; (D) 6', 'b5')
    + ln(22, 190, 640, 21, 'Answer "B" is right 25% of the time by guessing', 'b8 am')],
  op: 'remove options and recast as open-ended',
  right: ['Big-Math-Reformulated sample', ln(22, 60, 660, 21, 'Find ' + tex(String.raw`x`) + ' such that ' + tex(String.raw`2x + 3 = 9`) + '.', 'b5 nw') + ln(22, 116, 660, 21, 'Answer: ' + tex(String.raw`3`), 'b5 nw')
    + ln(22, 190, 660, 21, 'one fixed answer, so rules can grade it', 'b8 g')],
  foot: foot(paper('Big-Math: A Large-Scale, High-Quality Math Dataset for Reinforcement Learning in Language Models', 2025, '2502.17387') + ' §1 · Table 1 · Table 2. The problem is illustrative. 25% = 1 of 4 options.') });
{
  const C = [['① Uniquely verifiable answer', 'Find all solutions → dropped'], ['② Open-ended', 'Choose one of (A)–(D) → recast'], ['③ Closed-form answer', 'Prove that … → dropped']];
  const cond = C.map((c, i) => inner(30, 84 + i * 76, 600, 20, c[0], 'b8') + inner(30, 114 + i * 76, 600, 18, c[1], 'b5 m')).join('')
    + '<div class="abs" style="left:30px;right:30px;top:316px;border-top:1.5px solid var(--line)"></div>' + inner(30, 330, 600, 19, '<b class="g">251,122</b> problems · 47,010 of them recast', 'b5');
  const Q = [['Easiest', 71926], ['2', 30533], ['3', 25763], ['4', 31249], ['Hardest', 91647]];
  const qb = vbars(Q.map((q, i) => [q[0], q[1], i >= 3 ? NEW : 'var(--soft2)', n0(q[1]), i >= 3 ? 'g' : '']), 0, .0019, 30, 166, 120, 200);
  slides.push({ part: 'p4', sub: 'Big-Math: build', short: 'BM build', ax: [1],
    title: 'Filtering unknown-quality data by three RL conditions,\nthe two hardest quintiles keep **120K+**',
    cues: [],
    foot: foot(paper('Big-Math', 2025, '2502.17387') + ' §2.2.2 · §3.1 · §4. Quintiles by solve rate over 64 Llama-3.1-8B rollouts. 122,896 = 31,249 + 91,647. Bars start at 0.'),
    body: cardS({ x: 120, y: 352, w: 660, h: 400, d: .2, head: 'Filtering by three RL conditions' }, cond)
      + proof(800, '④ No controlled comparison: no training; difficulty instead', sv(40, 70, 920, 280, qb)
        + inner(40, 330, 920, 18, 'The paper states these 122,896 are 10× the next-largest RL set', 'b5 m'))
      + tail5(768, 172, 'Filters are overly strict and keep only data whose answer simple string matching can extract. The solve-rate filter does not guarantee correct answers, and decontamination is only string matching against the MATH and Omni-MATH test sets',
        'when using Big-Math for RL, pick the difficulty quintile that fits the model being trained, and recheck contamination against eval benchmarks') });
}
/* DAPO-Math-17K: 유도 장 */
{
  const rows = [[tex(String.raw`\text{Problem: the larger root of } x^2 - 3x + 1 = 0\qquad \text{answer }  \frac{3+\sqrt{5}}{2}`), 0, 110],
    [tex(String.raw`\text{Problem': writing the larger root as } \class{g}{\frac{a+\sqrt{b}}{c}} \text{, what is } \class{g}{a+b+c} \text{?}`), 1, 110],
    [tex(String.raw`a + b + c = 3 + 5 + 2 = \boxed{10}\qquad (\text{only an integer match needed})`), 2, 110]];
  let y = 84, h = '';
  rows.forEach((r) => { const nx = rows.map((q) => q[1]).filter((b) => b > r[1]); h += Hs(r[1], inner(44, y, 1580, 30, KT(r[0]), 'b5 nw')) + (nx.length ? Hs(Math.min.apply(null, nx), veil(24, y - 8, 1620, r[2] - 4)) : ''); y += r[2]; });
  slides.push({ part: 'p4', sub: 'DAPO-Math-17K: change', short: 'DAPO change', steps: 2, ax: [1],
    title: 'When the answer is (a+√b)/c, DAPO-Math-17K\nrewrote the problem **to ask for a+b+c**',
    cues: [],
    foot: foot(paper('DAPO: An Open-Source LLM Reinforcement Learning System at Scale', 2025, '2503.14476') + ' §3.5. The problem is illustrative.'),
    body: beats('Answers in math data come in varied forms (expressions, formulas, numbers), so rules that parse them all are hard to write (see the notation example on slide 4)',
      'Turning answers into integers lets rules alone give accurate rewards and cuts formula-parser errors')
      + cardS({ x: 120, y: 508, w: 1680, h: 432, d: .2, cls: 'gl', head: 'What if formula answers become integer answers?' }, h) });
}
{
  const bars = hbar(0, 0, 230, 440, 'Prompts in paper', 17000 / 1791700, 'about 17K', NEW, 1) + hbar(0, 62, 230, 440, 'Rows in HF release', 1, '1,791,700', 'var(--soft2)');
  slides.push({ part: 'p4', sub: 'DAPO-Math-17K: build', short: 'DAPO build', ax: [1],
    title: 'Answer formats varied, so answers became integers;\na 32B scored **50 on AIME24**',
    cues: [],
    foot: foot(paper('DAPO', 2025, '2503.14476') + ' §3.5 · §4.2 Table 1 · §4.3 · Appendix A · DeepMath-103K Fig. 1a · 6 · 10 · ' + ref('DAPO-Math-17k HF page', 'https://huggingface.co/datasets/BytedTsinghua-SIA/DAPO-Math-17k') + ' (model count as shown on the page).'),
    body: flowCard([['collect from web · official contest pages', 'manual annotation'], ['rewrite problem text with an LLM', 'so that the answer is an integer', 1], ['17K prompt · integer-answer pairs', 'used to train 175 models on HF']])
      + proof(800, '④ No controlled comparison: ablations change only algorithms', inner(40, 84, 920, 19, 'RL of Qwen2.5-32B base with DAPO gives AIME 2024 avg@32 <b class="g">50</b>, in half the steps of DeepSeek-R1-Zero-Qwen-32B (47)', 'b5')
        + inner(40, 176, 920, 18, 'The HF release stores the 17K repeatedly', 'b5 m') + sv(40, 210, 920, 110, bars))
      + tail5(768, 172, 'The paper has no limitations section; training reward barely tracks validation accuracy, showing overfitting, and the rewriting’s failure rate is not reported. Later, DeepMath measured that existing RL sets including DAPO-17K have many easy problems, overlap with MATH500 and share sources',
        'deduplicate the HF release before use, and spot-check that rewritten problems ask for the same answer as the originals') });
}
/* DeepMath-103K */
{
  const fld = (y, k, v, b, on) => Hs(b, ln(22, y, 190, 20, k, 'b7 m') + ln(210, y, 470, 20, v, on ? 'b7 g' : 'b5'));
  chg({ part: 'p4', sub: 'DeepMath-103K: change', short: 'DM change', ax: [2, 3], steps: 4,
    title: 'DeepMath-103K filtered contamination, dropped easy\nproblems, then attached **3 R1 solutions**',
    why: 'Existing sets lack difficulty, overlap with benchmarks, and overlap each other by remixing the same sources. Even DeepMath’s raw pool held 90% of AIME24 and AMC23 problems and 76.6% of MATH500',
    key: 'Generalization needs high difficulty, strict decontamination and verifiable answers together at scale, plus diversity from new sources such as Math StackExchange',
    head: 'What if contamination, difficulty and solution info are added to one RL prompt?',
    left: ['Earlier RL prompt (DAPO-Math-17K etc.)', ln(22, 60, 640, 21, '<b>Problem</b>: a math problem from public data', 'b5') + ln(22, 116, 640, 21, '<b>Answer</b>: a verifiable final answer', 'b5') + ln(22, 190, 640, 21, 'many easy problems; risk of benchmark overlap', 'b8 am')],
    op: 'add contamination, difficulty, solutions in turn',
    right: ['DeepMath-103K sample', ln(22, 60, 660, 21, '<b>Problem</b> · <b>Answer</b>', 'b5') + fld(120, 'Contam. check', 'passed against many benchmarks', 2, 1) + fld(190, 'Difficulty', 'kept mostly levels 5–9', 3, 1) + fld(260, 'R1 solutions', '3 included → also usable for SFT', 4, 1)],
    foot: foot(paper('DeepMath-103K: A Large-Scale, Challenging, Decontaminated, and Verifiable Mathematical Dataset for Advancing Reasoning', 2025, '2504.11456') + ' §1 · §2 Fig. 3 · §4.3.') });
}
{
  const bars = hbar(0, 0, 290, 400, 'Qwen2.5-7B (before RL)', 7.7 / 22, '7.7', 'var(--soft2)') + hbar(0, 56, 290, 400, 'SimpleRL-Zoo', 15.6 / 22, '15.6', 'var(--soft2)') + hbar(0, 112, 290, 400, 'Open-Reasoner-Zero', 15.6 / 22, '15.6', 'var(--soft2)') + hbar(0, 168, 290, 400, 'DeepMath-Zero', 20.4 / 22, '20.4', NEW, 1);
  slides.push({ part: 'p4', sub: 'DeepMath-103K: build', short: 'DM build', ax: [2, 3],
    title: 'Filtering easy, contaminated sets to levels 5–9 scored\n**20.4 on AIME24** from the same 7B base',
    cues: [cue('Same period', 'Skywork-OR1, AceReason and Polaris also made difficulty filtering a core step')],
    foot: foot(paper('DeepMath-103K', 2025, '2504.11456') + ' §3 · §4.1 Table 3 · Appendix E. About 309K solutions = 103K × 3. Bars start at 0.'),
    body: flowCard([['collect sources', 'public math problems incl. Math StackExchange'], ['benchmark decontamination', 'embedding search + LLM judge', 1], ['difficulty labeling', 'keep only hard ones (mostly 5–9)', 1], ['answer verification → 103K problems', '3 R1 solutions each, about 309K']])
      + proof(800, '④ No controlled comparison: Zero-RL models, different recipes', inner(40, 84, 920, 18, 'Models RL-trained from Qwen2.5-7B, AIME24 under the same eval setup', 'b5 m') + sv(40, 120, 920, 210, bars)
        + inner(40, 334, 920, 18, 'Algorithm, steps and data all differ, and no experiment swaps in another public RL set', 'b5 m'))
      + tail5(768, 172, 'Difficulty ratings rely on an LLM and may be biased, and guessable judgment-type and multiple-choice problems remain. Building it cost $138K in GPT-4o API and 127,000 H20 GPU hours',
        'when choosing a public RL set, measure difficulty and benchmark contamination yourself, and filter out guessable problems again') });
}
/* Skywork-OR1 */
{
  const ST = [['1.5B student', '16', 'excluded', 0], ['7B student', '9', 'used', 1], ['32B student', '0', 'excluded', 0]];
  chg({ part: 'p4', sub: 'Skywork-OR1: change', short: 'SK change', ax: [2],
    title: 'Instead of a fixed mix, Skywork-OR1 picked problems\n**by scores per student size**',
    why: '"Successful" data used without quality checks breaks down on large models. RL of a 32B on the DeepScaleR mix collapsed after 300 steps back to its starting accuracy, and NuminaMath-1.5 had many incomplete problems',
    key: 'Difficulty must be measured against the model being trained, and strict filtering and quality control speed training up greatly',
    head: 'What if difficulty is recorded per student, not per problem?',
    left: ['A problem from the DeepScaleR mix', ln(22, 60, 640, 21, '<b>Problem</b> · <b>Answer</b>: AIME · AMC · Omni-MATH · STILL', 'b5') + ln(22, 116, 640, 21, 'a fixed set that worked well on small models', 'b5') + ln(22, 190, 640, 21, 'the same problem for both 1.5B and 32B', 'b8 am')],
    op: 'drop 0/16 and 16/16 by each student’s 16-rollout score', op2: 'higher value = harder for that student (16 = all wrong)',
    right: ['Skywork-OR1-RL-Data sample', ln(22, 60, 660, 21, '<b>Problem</b> · <b>Answer</b>', 'b5')
      + ST.map((s, i) => ln(22, 124 + i * 70, 200, 21, s[0], 'b7') + '<div class="abs" style="left:230px;top:' + (116 + i * 70) + 'px;width:120px;height:52px;border-radius:8px;background:' + (s[3] ? 'var(--gs)' : 'var(--soft)') + ';border:2px solid ' + (s[3] ? 'var(--g)' : 'var(--soft2)') + '"></div>'
        + ln(230, 126 + i * 70, 120, 22, '<div style="text-align:center">' + s[1] + '</div>', s[3] ? 'b8 g' : 'b8 m') + ln(380, 124 + i * 70, 280, 21, s[2], s[3] ? 'b8 g' : 'b7 am')).join('')],
    foot: foot(paper('Skywork Open Reasoner 1 Technical Report', 2025, '2505.22312') + ' §1 · §3.2.1 · §6 · ' + ref('Skywork-OR1-RL-Data card', 'https://huggingface.co/datasets/Skywork/Skywork-OR1-RL-Data') + '. Score values are illustrative. Students are DeepSeek-R1-Distill-Qwen 1.5B/7B/32B (card).') });
}
{
  const X = (st) => (st / 900 * 690).toFixed(1), Y = (v) => ((0.72 - v) / 0.075 * 200).toFixed(1);
  const pl = (pts, c) => '<polyline points="' + pts.map((p) => X(p[0]) + ',' + Y(p[1])).join(' ') + '" style="fill:none;stroke:' + c + ';stroke-width:3.5"/>';
  const ds = [[0, .675], [100, .676], [200, .686], [300, .697], [400, .681], [500, .686], [560, .680], [600, .671], [640, .666], [700, .680], [760, .682]];
  const sk = [[0, .650], [100, .680], [200, .700], [300, .702], [420, .716], [500, .712], [600, .706], [700, .705], [800, .709], [900, .708]];
  const ch = [.65, .67, .69, .71].map((v) => L(0, Y(v), 690, Y(v)) + T(-10, +Y(v) + 6, v.toFixed(2), { a: 'end', z: 16, b: 500, c: 'mute' })).join('')
    + [0, 300, 600, 900].map((s) => T(X(s), 228, String(s), { z: 16, b: 500, c: 'mute' })).join('') + T(345, 256, 'RL step', { z: 16, b: 600, c: 'mute' })
    + pl(ds, 'var(--amber)') + pl(sk, NEW) + T(700, +Y(.682) + 6, 'DeepScaleR', { a: 'start', z: 18, b: 800, c: 'amber' }) + T(700, +Y(.708) + 6, 'Skywork', { a: 'start', z: 18, b: 800, c: 'g' });
  slides.push({ part: 'p4', sub: 'Skywork-OR1: build', short: 'SK build', ax: [2],
    title: 'Filtering per student the mix that broke on 32B,\nthe 32B **held up past 300 steps**',
    cues: [cue('Later impact', 'It is the larger source (104K) in the Nemotron 3 Nano RLVR math environment')],
    foot: foot(paper('Skywork Open Reasoner 1 Technical Report', 2025, '2505.22312') + ' §3.2.1 Fig. 4 left · §6.2 · §6.3 · §7.1. Curves are approximate values read off the figure (AIME24 avg@8).'),
    body: flowCard([['collect sources', 'NuminaMath-1.5 subsets · DeepScaleR · Omni-MATH etc.'], ['dedup · AIME24/25 decontamination', 'math about 105K · code about 14K'], ['drop 0/N · N/N via per-student rollouts', '7B math: drop 21.4% · 32.4%, keep 46.2%', 1], ['human · LLM review', 'remove incomplete or malformed problems']])
      + proof(800, '④ Controlled comparison: only the data mix differs', sv(80, 96, 820, 260, ch)
        + inner(40, 368, 900, 18, 'Same 32B start and hyperparameters, but sources, size and filters all differ, so factors are confounded', 'b5 m'))
      + tail5(768, 172, 'Incomplete or invalid problems also pass difficulty estimation (similar examples were learned, or the answer is easy to guess). Math-Verify can misjudge multi-answer problems',
        'rerun the difficulty filter with rollouts from the model being trained, and screen passing problems for incompleteness by human and LLM review') });
}
/* PromptCoT 2.0 */
chg({ part: 'p4', sub: 'PromptCoT 2.0: change', short: 'PC change', ax: [0], steps: 3,
  title: 'Instead of hand-written prompts, PromptCoT 2.0 builds\nproblems **from EM-refined rationales**',
  why: 'Human-curated data is costly and limited, and existing synthetic corpora are too easy or narrow. Qwen2.5-72B-Instruct accuracy is 28.9 on OMR, 21.3 on OpenThoughts3 and 24.7% on PromptCoT 1.0',
  key: 'When rationales iteratively improved by EM guide problem construction, problems come out harder and more diverse than in existing corpora',
  head: 'What if problems come from learned rationales instead of hand-written prompts?',
  left: ['PromptCoT 1.0 sample: synthetic problem', ln(22, 60, 640, 21, '<b>concepts → rationale → problem</b>', 'b5') + ln(22, 116, 640, 21, 'generation prompt designed by hand · math only', 'b5') + ln(22, 190, 640, 21, '72B accuracy 24.7%: still on the easy side', 'b8 am')],
  op: 'train the rationale model and problem model in turn with EM',
  right: ['PromptCoT 2.0 sample: synthetic problem', ln(22, 60, 660, 20, '<b>Concepts</b> ' + tex(String.raw`c`) + ': AM–GM inequality, integer constraint', 'b5 nw')
    + Hs(3, ln(22, 120, 660, 20, '<b>rationale</b> ' + tex(String.raw`z`) + ': link both concepts, set conditions for an integer answer', 'b5 nw')
      + ln(22, 200, 660, 20, '<b>Problem</b> ' + tex(String.raw`x`) + ': positive integers a + b = 12; maximum of ab?', 'b8 g nw') + ln(22, 270, 660, 18, '72B accuracy 18.5%', 'b5 m'))],
  foot: foot(paper('PromptCoT 2.0: Scaling Prompt Synthesis for Large Language Model Reasoning', 2025, '2509.19894') + ' Abstract · §1 · §5.9 Table 5. Accuracy on a 1,000-sample subset; lower is harder. Concepts, rationale and problem are illustrative.') });
{
  const loop = B(0, 30, 280, 100, NEW, 'var(--gs)', 10) + T(140, 70, 'E-step', { z: 20, b: 800, c: 'g' }) + T(140, 102, 'rationale model', { z: 19, b: 600 })
    + B(360, 30, 240, 100, 'var(--soft2)', 'var(--soft)', 10) + T(480, 70, 'M-step', { z: 20, b: 800 }) + T(480, 102, 'prompt model', { z: 19, b: 600 })
    + AR(280, 60, 360, 60, NEW, 3) + AR(360, 110, 280, 110, 'var(--mute)', 3) + T(320, 48, 'best z', { z: 18, b: 700, c: 'g' }) + T(320, 146, 'better x', { z: 18, b: 700, c: 'mute' });
  const rows = [['Data (30B self-play)', 'AIME24', 'AIME25'], ['OpenMathReasoning', '87.9', '86.1'], ['OpenThoughts3', '85.7', '84.7'], ['PromptCoT 1.0', '86.8', '87.4'], ['PromptCoT 2.0', '92.1', '89.8']];
  const tb = rows.map((r, i) => r.map((c, j) => T([0, 250, 360][j], 22 + i * 36, c, { a: 'start', z: i ? 19 : 17, b: i === 0 ? 700 : (i === 4 ? 800 : 600), c: i === 0 ? 'mute' : (i === 4 ? 'g' : 'ink') })).join('')).join('');
  slides.push({ part: 'p4', sub: 'PromptCoT 2.0: build', short: 'PC build', ax: [0],
    title: 'Synthetic problems were easy, so rationales got EM;\nremoving EM **drops AIME24 by 3.3**',
    cues: [],
    foot: foot(paper('PromptCoT 2.0', 2025, '2509.19894') + ' §3 · §5.4.2 · §5.5 Table 2 · §5.6 Table 4 · §6. 3.3 = 73.1 − 69.8. SFT corpus 4,766,890 = math 3,578,385 + code 1,188,505.'),
    body: cardS({ x: 120, y: 352, w: 660, h: 400, d: .2, head: 'EM loop' }, sv(30, 84, 600, 160, loop)
        + inner(30, 250, 600, 26, KT(tex(String.raw`\text{E: } z^{*} = \arg\max_{z \in \{z_1, \dots, z_8\}} \log p(x, z \mid c)`)), 'b5 nw')
        + inner(30, 320, 600, 26, KT(tex(String.raw`\text{M: train } p_\theta(x \mid c, z^{*})`)), 'b5 nw'))
      + proof(800, '④ Controlled comparison: removing EM and swapping data', inner(40, 80, 420, 19, '<b>7B SFT ablation</b>', 'b5') + inner(40, 120, 420, 19, 'Full 73.1 · 65.6', 'b5') + inner(40, 156, 420, 19, 'No EM <b class="am">69.8 · 59.0</b>', 'b5') + inner(40, 192, 420, 18, '(AIME24 · AIME25; data size not in the paper)', 'b5 m')
        + sv(470, 76, 480, 190, tb) + inner(40, 290, 920, 18, 'Self-play cut the compared datasets to similar sizes, and 4,804 of the 8,137 30B math prompts are human problems from DeepScaleR', 'b5 m'))
      + tail5(768, 172, 'The paper has no limitations section. It blames short responses on the teacher and only guesses that human data does not help because it was already learned. Self-play math labels are majority votes over 8 generations',
        'when using synthetic prompts, sample-check majority-vote label errors and mix in human problems as the paper does') });
}
/* Composition-RL */
chg({ part: 'p4', sub: 'Composition-RL: change', short: 'CR change', ax: [2], steps: 3,
  title: 'Composition-RL chained one problem’s answer\n**into the next problem as a variable**',
  why: 'Existing methods address only pass-rate-0 problems. RL of Qwen3-4B-Base on MATH12K pushes pass-rate-1 problems past 50% within 50 steps and holds them near 75%, shrinking useful prompts to about 3K',
  key: 'Sequentially composing problems that have become easy makes them informative again, and the larger prompt count alone does not explain the effect',
  head: 'What if two already-easy problems are joined into one?',
  left: ['Two MATH problems (each easy)', ln(22, 60, 640, 20, '<b>Problem 1</b>: sum of all ' + tex(String.raw`n`) + ' with ' + tex(String.raw`|2n - 7| = 3`) + '? → 7', 'b5 nw')
    + ln(22, 130, 640, 20, '<b>Problem 2</b>: if ' + tex(String.raw`2p + 1 = 11`) + ', what is ' + tex(String.raw`p`) + '? → 5', 'b5 nw') + ln(22, 200, 640, 20, 'as training goes on, both reach pass rate 1', 'b8 am')],
  op: 'answer of problem 1 → X, constant 1 in problem 2 → Y', metric: 'Overall, same 4B, RL', B: [28.1, '28.1 (MATH12K)'], A: [30.3, '30.3 (composed)'], keep: 'same Qwen3-4B-Base · GRPO · updates, 12K prompts', labs: ['Before', 'After', 'Changed', 'Held fixed'], labs5: ['① Where it was stuck', '② Key insight'], 
  right: ['Composed prompt', ln(22, 60, 660, 20, 'Let ' + tex(String.raw`X`) + ' be the answer to problem 1.', 'b5 nw')
    + Hs(3, ln(22, 112, 660, 20, tex(String.raw`Y`) + ' is 6 less than ' + tex(String.raw`X`) + '.', 'b5 nw')
      + ln(22, 164, 660, 20, 'If ' + tex(String.raw`2p + \class{g}{Y} = 11`) + ', what is ' + tex(String.raw`p`) + '?', 'b5 nw')
      + ln(22, 236, 660, 20, 'Answer 5. Problem 2 needs problem 1 solved first', 'b8 g'))],
  foot: foot(paper('Composition-RL: Compose Your Verifiable Prompts for Reinforcement Learning of Large Language Models', 2026, '2602.12036') + ' §1 · §4.2 Fig. 2 · §5.2. About 3K = 12,000 × (1 − 0.75), the paper’s calculation. Problem 1 and the linking scheme are the paper’s example; problem 2 is illustrative. Bars: §5.2 Table 1. Bars start at 0.') });
{
  const bars = vbars([['MATH12K', 28.1, 'var(--soft2)', '28.1'], ['Plain concat 12K', 24.8, SUB, '24.8', 'amber'], ['Composed 12K', 30.3, 'var(--soft2)', '30.3'], ['Composed 199K', 31.4, NEW, '31.4', 'g']], 20, 17, 30, 230, 170, 230);
  slides.push({ part: 'p4', sub: 'Composition-RL: build', short: 'CR build', ax: [2],
    title: 'Belief: the bottleneck is hard problems → Composition-RL:\n**75% got too easy**; composing hit 31.4',
    cues: [cue('Same concern', 'MagicBeanStalk (October 2026) tackles the same problem with policy-tailored synthesis (neither cites the other)')],
    foot: foot(paper('Composition-RL', 2026, '2602.12036') + ' §5.2 Table 1 · Table 3 · Limitation. The MATH training set is about 12K, excluding MATH500. Y-axis starts at 20.'),
    body: flowCard([['MATH training set, about 12K', 'cross-domain variant: physics + MATH problem'], ['pick problem pairs', 'random from 20 q1 candidates'], ['compose in sequence: answer → variable', 'LLM self-check; curriculum variant grows depth', 1], ['MATH-Composition-199K', 'Physics-MATH-Composition-141K']])
      + proof(800, '④ Controlled comparison: same 4B, GRPO and update count', inner(40, 80, 920, 18, 'Qwen3-4B-Base, Overall over 4 math benchmarks + GPQA · MMLU-Pro', 'b5 m') + sv(40, 110, 920, 270, bars))
      + tail5(768, 172, 'Evidence covers depth up to 3 only; relying on automatic checks without human audit may leave invalid prompts; and the earlier problem must have a numeric answer. The extra rollout cost of dynamic sampling is not reported',
        'track the pass-rate-1 share during RL, and when it climbs, compose existing problems to make them hard again before collecting new ones') });
}

/* ---------- PART 5 정리 ---------- */
{
  const H = ['Data', 'Year', 'Focus axes', 'Problem source', 'Scale'];
  const SF = [H, ['NuminaMath', '2024', 'Source', 'Chinese K-12 · competition PDFs, synthetic', '859,608 problems'], ['s1', '2025', 'Scale', '59,029 candidates from 16 sources', '1,000'], ['LIMO', '2025', 'Scale', 'LIMO-Pool 2,125', '800'],
    ['OpenMathReasoning', '2025', 'Source · trace', 'AoPS', '540K problems, CoT 3.2M, TIR 1.7M'], ['OpenThoughts', '2025', 'trace', 'public · generated questions', '1.2M'], ['Nemotron-Math', '2025', 'trace · Source', 'AoPS 85K + StackExchange 262K', '7,085,839 traces']];
  slides.push({ part: 'p5', sub: 'Summary ① SFT', short: 'Summary SFT', cues: [],
    title: 'The SFT branch grew from 1K curated samples\nto **millions of traces, many per problem**',
    body: table(120, 352, [320, 100, 230, 470, 520], SF, 76, 20, (i, j) => j === 2 && i > 0, .2) });
  const RL = [H, ['Big-Math', '2025', 'Verify', 'reprocessed public math data', 'over 250K, 47K recast'], ['DAPO-Math-17K', '2025', 'Verify', 'web · official contest pages', '17K prompts'], ['DeepMath-103K', '2025', 'Difficulty · Contam.', 'public math problems', '103K, 3 R1 solutions each'],
    ['Skywork-OR1', '2025', 'Difficulty', 'public math · code problems', 'math about 105K, code about 14K'], ['PromptCoT 2.0', '2025', 'Source (synthetic)', 'concepts → rationale → problem', 'SFT 4,766,890 prompts'], ['Composition-RL', '2026', 'Difficulty', 'composed from about 12K MATH', '199K · 141K']];
  slides.push({ part: 'p5', sub: 'Summary ② RLVR', short: 'Summary RLVR', cues: [],
    title: 'The RLVR branch shifted focus from answer format\nto difficulty, **and then to synthesis**',
    body: table(120, 352, [320, 100, 230, 470, 520], RL, 76, 20, (i, j) => j === 2 && i > 0, .2) });
}
{
  const R = [['OMEGA Math', 15000], ['AceReason-Math', 6598], ['ORZ Math', 2999], ['KlearReasoner MathSub', 2999], ['DAPO-Math', 2584]];
  const rb = R.map((r, i) => hbar(0, 20 + i * 76, 290, 380, r[0], r[1] / 15000, n0(r[1]), i === 0 ? NEW : 'var(--soft2)', i === 0)).join('');
  slides.push({ part: 'p5', sub: 'Adoption in Dec 2026 ① Olmo 3', short: 'Adoption: Olmo',
    title: 'Olmo 3 Think uses OpenThoughts 3 for SFT\nand mixes **5 public sets** for RL math',
    cues: [cue('Mix ratio', 'The ratio of math to other domains is covered in the Mixture deck')],
    foot: foot(ref('Dolci-Think-SFT-7B', 'https://huggingface.co/datasets/allenai/Dolci-Think-SFT-7B') + ' · ' + ref('Dolci-Think-RL-7B', 'https://huggingface.co/datasets/allenai/Dolci-Think-RL-7B') + ' dataset cards (Olmo 3, arXiv:2512.13961). OMEGA share 15,000 / 30,180 = 49.7%. Math share in SFT not confirmed.'),
    body: cardS({ x: 120, y: 352, w: 640, h: 588, d: .2, head: 'SFT: the largest source' }, stat(40, 110, 560, '941,166', 'OpenThoughts 3 prompts', true) + inner(40, 430, 560, 19, 'Code prompts from OpenThoughts 3 were downsampled', 'b5 m'))
      + cardS({ x: 785, y: 352, w: 1015, h: 588, d: .4, cls: 'gl', head: 'RL: Math RLVR mix of 30,180' }, sv(40, 100, 940, 440, rb)) });
}
{
  const stk = (y, parts, tot) => { let x = 0; return parts.map((p) => { const w = 700 * p[1] / tot, s = '<rect x="' + x.toFixed(1) + '" y="' + y + '" width="' + (w - 3).toFixed(1) + '" height="50" rx="6" style="fill:' + p[2] + '"/>' + T(x, y + 84, p[0] + ' ' + p[3], { a: 'start', z: 19, b: 700, c: p[4] || 'ink' }); x += w; return s; }).join(''); };
  const nano = T(0, 20, 'RLVR math environment (about 121K)', { a: 'start', z: 19, b: 800, c: 'mute' }) + stk(36, [['DAPO', 17, 'var(--soft2)', '17K'], ['Skywork-OR1 math', 104, NEW, '104K', 'g']], 121);
  const ultra = T(0, 20, 'Nemotron-SFT-Math-v4 (545,431)', { a: 'start', z: 19, b: 800, c: 'mute' }) + stk(36, [['CoT', 285516, NEW, '285,516', 'g'], ['TIR', 259915, 'var(--soft2)', '259,915']], 545431);
  slides.push({ part: 'p5', sub: 'Adoption in Dec 2026 ② Nemotron 3', short: 'Adoption: Nemotron',
    title: 'Nemotron 3 adds to its own SFT traces\n**DAPO and Skywork-OR1 for RLVR**',
    cues: [cue('Closed models', 'Qwen3 onward, DeepSeek, Kimi, GLM and MiniMax have not disclosed their math data mix')],
    foot: foot('Nano: ' + ref('NVIDIA Nemotron 3 Nano Technical Report', 'https://research.nvidia.com/labs/nemotron/files/NVIDIA-Nemotron-3-Nano-Technical-Report.pdf') + ' §3.1.2 · §3.2.1, ' + ref('Nemotron-Math-v2 card', 'https://huggingface.co/datasets/nvidia/Nemotron-Math-v2') + '. Ultra · 3.5 Lightning: ' + ref('Nemotron-SFT-Math-v4 card', 'https://huggingface.co/datasets/nvidia/Nemotron-SFT-Math-v4') + '. 121K = 17K + 104K. Ultra’s RL math prompt mix not confirmed.'),
    body: cardS({ x: 120, y: 352, w: 825, h: 588, d: .2, cls: 'gl', head: 'Nemotron 3 Nano (2025-12)' }, inner(40, 96, 745, 20, '<b>SFT</b>: part of Nemotron-Math-v2. Same strategy as Nano 2, with responses refreshed by GPT-OSS 120B and TIR traces added', 'b5') + sv(40, 250, 745, 140, nano))
      + cardS({ x: 970, y: 352, w: 830, h: 588, d: .4, head: 'Nemotron 3 Ultra · 3.5 Lightning (2026)' }, inner(40, 96, 750, 20, '<b>SFT</b>: part of Nemotron-SFT-Math-v4. DeepSeek-V4-Pro traces on the same problem family', 'b5') + sv(40, 250, 750, 140, ultra)) });
}
/* 남은 문제 */
{
  const waffle = Array.from({ length: 59 }, (v, i) => { const x = (i % 15) * 44, y = Math.floor(i / 15) * 44, bad = i < 52; return B(x, y, 36, 36, bad ? SUB : NEW, bad ? 'var(--soft)' : 'var(--gs)', 5); }).join('')
    + B(0, 200, 24, 20, SUB, 'var(--soft)', 4) + T(34, 217, 'wrong 52', { a: 'start', z: 19, b: 800, c: 'amber' }) + B(220, 200, 24, 20, NEW, 'var(--gs)', 4) + T(254, 217, 'other 7 (5 correct · 2 unresolved)', { a: 'start', z: 19, b: 700, c: 'g' });
  slides.push({ part: 'p5', sub: 'Open problems ① sources and contamination', short: 'Open: contamination',
    title: 'Public RLVR sets share leaks from the same sources,\nand decontamination **also deletes valid problems**',
    cues: [],
    foot: foot(paper('RLVR Datasets and Where to Find Them', 2026, '2605.26971') + ' · ' + paper('What Should We Remove? Evaluating the Reliability and Costs of RLVR Data Decontamination', 2026, '2610.21229') + ' Table 2 · §7. 88% = 52 / 59, a sample ratio the paper says is not a population rate. Number of DAPO++ replacements not confirmed.'),
    body: cardS({ x: 120, y: 352, w: 825, h: 588, d: .2, head: 'ATLAS: source tracing and leakage' }, stat(40, 100, 745, '36,148', 'leaked instances found across the sets against 14 benchmarks', true)
        + inner(40, 260, 745, 20, '<b>DAPO++</b>: the original DAPO with leaked instances replaced by StackExchange-sourced ones', 'b5'))
      + cardS({ x: 970, y: 352, w: 830, h: 588, d: .4, cls: 'gl', head: 'Belief "stricter = safer" → 52 of 59 removals wrong' }, inner(40, 84, 750, 19, '1,673,514 items in 16 corpora checked against 6 benchmarks, cosine 0.80 semantic-similarity filter', 'b5 m')
        + sv(40, 150, 750, 240, waffle) + inner(40, 410, 750, 18, 'These are the 59 this filter removed among 80 samples judged blind by two people. No model was trained, so the effect on RL performance was not measured', 'b5 m')) });
}
{
  const R = [['Starting checkpoint', 61.2, 'var(--soft2)', '61.2'], ['Trained on all 78K', 62.3, 'var(--soft2)', '62.3 (+1.1)'], ['Trained on MagicBeanStalk', 69.8, NEW, '69.8 (+8.6)']];
  const yv = (v) => 400 - (v - 55) * 22;
  const bars = R.map((r, i) => { const x = 40 + i * 260, on = i === 2; return '<rect x="' + x + '" y="' + yv(r[1]).toFixed(1) + '" width="170" height="' + (400 - yv(r[1])).toFixed(1) + '" rx="6" style="fill:' + r[2] + '"/>' + T(x + 85, yv(r[1]) - 14, r[3], { z: 21, b: 800, c: on ? 'g' : 'ink' }) + T(x + 85, 436, r[0], { z: 18, b: 700, c: on ? 'g' : 'ink' }); }).join('')
    + L(20, 401, 820, 401) + T(20, 480, 'gpt-oss-120b, trained and evaluated at a 16K-token budget (Y-axis starts at 55)', { a: 'start', z: 18, b: 500, c: 'mute' });
  slides.push({ part: 'p5', sub: 'Open problems ② zero-advantage trap', short: 'Open: trap',
    title: 'About 88% of 78K public RLVR math problems\nhave **zero advantage** under a fixed policy',
    cues: [cue('Method', 'Hard seed problems are split, then grown back to fit the policy and budget')],
    foot: foot(paper('MagicBeanStalk: Escaping the RLVR Zero Advantage Trap with Recursive Data Synthesis', 2026, '2610.12659') + ' §1 · §2 · Table 1. 62.3 = 61.2 + 1.1, 8.6 = 69.8 − 61.2. Whether the training budget matches the full-source run is not confirmed. Whether the data is released is not confirmed.'),
    body: cardS({ x: 120, y: 352, w: 640, h: 588, d: .2, head: 'A corpus of widely used public sets' }, stat(40, 100, 560, 'about 88%', 'problems whose rollouts are all right or all wrong', true)
        + inner(40, 250, 560, 19, '<b>Corpus</b>: DAPO-Math-17K · Skywork-OR1 · Turing Open-RL · part of StackMathQA, about 78K', 'b5') + inner(40, 360, 560, 18, 'Measured with 8 gpt-oss-120b rollouts per problem at a 32K budget', 'b5 m'))
      + cardS({ x: 785, y: 352, w: 1015, h: 588, d: .4, cls: 'gl', head: 'Reusing the same sources vs synthesizing to fit the policy' }, sv(40, 70, 940, 500, bars)) });
}
{
  const IM = [['verification', 236360, NEW], ['refinement', 67971, 'var(--soft2)'], ['proof generation', 58543, 'var(--soft2)'], ['meta-verifier', 52016, 'var(--soft2)']];
  const im = IM.map((r, i) => hbar(0, 10 + i * 66, 170, 380, r[0], r[1] / 236360, n0(r[1]), r[2], i === 0)).join('');
  const rm = hbar(0, 20, 290, 300, 'ResearchMath-14K', 2.1 / 2.1, '+2.1', NEW, 1) + T(0, 136, 'Nemotron-SFT-Math-v4', { a: 'start', z: 19, b: 700 }) + T(302, 136, '−0.5', { a: 'start', z: 20, b: 800, c: 'amber' });
  slides.push({ part: 'p5', sub: 'Open problems ③ next sources', short: 'Next sources',
    title: 'Candidate sources after competition math:\n**proof-verification traces, research-level problems**',
    cues: [cue('Scope', 'Formal proof data such as Lean is not covered in this deck')],
    foot: foot(paper('An Open Recipe for IMO Gold: Training Nemotron for Olympiad Mathematics', 2026, '2609.10712') + ' · ' + paper('ResearchMath-14K: Scaling Research-Level Mathematics via Agents', 2026, '2605.28003') + '. Traces total 414,890. ResearchMath values are score changes from the same starting checkpoint.'),
    body: cardS({ x: 120, y: 352, w: 900, h: 588, d: .2, cls: 'gl', head: 'IMO Gold: SFT traces for 15,818 AoPS proof problems' }, sv(40, 96, 820, 280, im)
        + inner(40, 400, 820, 20, 'RL 9,597 problems · released under CC BY 4.0 · IMO 2026 <b class="g">30/42, gold-medal line</b>', 'b5'))
      + cardS({ x: 1045, y: 352, w: 755, h: 588, d: .4, head: 'ResearchMath-14K: 14,056 research problems' }, sv(40, 110, 680, 170, rm) + inner(40, 330, 680, 20, 'Score change on graduate- and research-level benchmarks', 'b5 m')) });
}

/* ---------- 마무리 ---------- */
slides.push({ part: 'end', plain: true, title: 'End', short: 'End', cues: [],
  body: el({ cls: 'end-t' }, 'End') });

/* 데이터 장마다 오른쪽 위에 축 띠를 붙인다 */
slides.forEach((sl) => { if (sl.ax) { sl.body += axBand(sl.ax); delete sl.ax; } });

window.DECK = { parts: PARTS, slides };
