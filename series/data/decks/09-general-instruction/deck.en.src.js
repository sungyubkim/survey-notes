/* General Instruction deck.
 * 이 파일이 원본이고 deck.js는 저장소 루트의 tools/texify.mjs가 만든다.
 * 데이터마다 "변화 장"과 "구축 장"을 두고, 두 장의 오른쪽 위에 6칸 축 띠(출처 · 다양성 · 응답 · 대화 · 오염 · 공개)를 붙여 깊게 판 축을 초록으로 칠한다.
 * 계보도의 갈래 색: 합성 프롬프트 초록, 정선 진한 테두리, 실제 사용자 로그 호박색 테두리, 공개 mix · 재생성 파랑. */
const NEW = 'var(--g)', SUB = 'var(--amber)', INK = 'var(--ink)';
/* 사용자 승인 예외(2026-12-21, 시리즈 PRINCIPLES "색"): 엔진 팔레트에 파란색이 없어 갈래 구분에만 --blue와 반투명 --bs를 쓴다.
 * 엔진 shell.css와 같은 선택자(:root, :root[data-theme=light])로 두 테마 값을 정의한다. 이 밖의 새 색 값은 쓰지 않는다. */
document.head.insertAdjacentHTML('beforeend', '<style>:root{--blue:#5AA9FF;--bs:rgba(90,169,255,.16)}:root[data-theme=light]{--blue:#1E64C8;--bs:rgba(30,100,200,.12)}.bl{color:var(--blue)}</style>');
const BLUE = 'var(--blue)';

/*@include deck-common*/
const PARTS = [
  { id: 'cover', tag: '', name: 'Cover' },
  { id: 'p1', tag: 'PART 1', name: 'Intro' },
  { id: 'p2', tag: 'PART 2', name: '2022–23' },
  { id: 'p3', tag: 'PART 3', name: 'Prompts' },
  { id: 'p4', tag: 'PART 4', name: 'Open mix' },
  { id: 'p5', tag: 'PART 5', name: 'Recap' },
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
 * 프롬프트 한 건이 학습 데이터가 되는 경로. 이 deck은 SFT 데이터만 다루므로 갈림이 없다. 칸 아래 회색 글자는 축 띠의 축 이름이다. 점선 칸은 일부 데이터에만 있다. */
/* 칸: [x, y, w, h, 이름, 바꾼 PART, 점선, 칸 아래 축 이름] */
const PMAP = {
  human: [0, 214, 128, 44, 'human', [2], 0], real: [0, 308, 128, 44, 'real logs', [3, 4], 0, 'Src'], synth: [0, 402, 128, 44, 'model synth.', [2, 3], 0],
  div: [170, 308, 128, 44, 'diversity', [2, 3, 4], 0, 'Range'], resp: [320, 308, 128, 44, 'responses', [2, 4], 0, 'Reply'], turn: [470, 308, 128, 44, 'multi-turn', [2, 4], 1, 'Turns'], filt: [620, 308, 128, 44, 'filter', [2, 3, 4], 0, 'Leak'],
  mix: [770, 308, 128, 44, 'open mix', [4], 0, 'Open'], sft: [920, 308, 128, 44, 'SFT train', null, 0] };
/* r = 0: [PART 번호, 이름, 바꾼 칸], r = PART 번호: [데이터, 가리키는 칸, 바꾼 것] */
const PNOTES = {
  0: [[2, 'PART 2 2022–23 origins', 'synthesis · curation · multi-turn'], [3, 'PART 3 2024 prompts', 'real logs, template · persona synthesis'], [4, 'PART 4 Open mix · regen', 'new teacher replies, turns, open mixes']],
  2: [['Self-Instruct', ['synth', 'div', 'filt'], 'tasks from 175 seeds, filtered back'], ['LIMA', ['human', 'resp'], 'curated 1,000, one response style'], ['UltraChat', ['synth', 'turn'], 'a user model continues dialogues']],
  3: [['WildChat', ['real', 'filt'], 'consented real chats, anonymized'], ['Magpie', ['synth', 'div'], 'only the pre-user-turn template'], ['PersonaHub', ['synth', 'div'], 'synthesis with personas attached']],
  4: [['SmolTalk', ['resp', 'turn', 'mix'], '405B teacher, system prompts, 3 turns'], ['Infinity Instruct', ['div', 'filt', 'mix'], 'capability-label picks + evolution'],
    ['Olmo 3', ['real', 'resp', 'mix'], 'GPT-4.1 responses, more WildChat'], ['Nemotron 3 Nano', ['real', 'resp', 'turn'], '3 teacher replies + user simulation']] };
/* 고정 선: 세 출처가 공통 경로로 모여 SFT로 간다. 고리: 거른 과제와 진화한 지시를 다시 생성에 쓴다(Self-Instruct · Infinity Instruct) */
const PWIRES = (() => { const ar = (x1, y1, x2, y2) => AR(x1, y1, x2, y2, 'var(--mute)', 2), ln = (x1, y1, x2, y2) => L(x1, y1, x2, y2, 'stroke:var(--mute);stroke-width:2');
  return B(-20, 110, 1270, 480, 'var(--line)', 'var(--soft)', 20) + T(0, 140, 'How one prompt becomes training data', { a: 'start', z: 17, b: 700, c: 'mute' })
    + ln(128, 236, 146, 236) + ln(128, 424, 146, 424) + ln(146, 236, 146, 424) + ar(128, 330, 169, 330)
    + [298, 448, 598, 748, 898].map((a) => ar(a, 330, a + 21, 330)).join('')
    + ln(684, 308, 684, 274) + ln(684, 274, 234, 274) + ar(234, 274, 234, 307) + T(250, 264, 'filtered tasks · evolved prompts fed back', { a: 'start', z: 16, b: 700, c: 'mute' }); })();
const PMAPCFG = { M: PMAP, notes: PNOTES, wires: PWIRES, nx: 1300, ny: 350, z: 18, sub: 'Pipeline map',
  foot: ['Green border = cell changed by this deck’s data, number = PART that changed it. Gray text under a cell is its axis-band name. Dashed cells exist only in some datasets. Conceptual: not every dataset passes every cell.',
    'Green border = cell changed by this PART’s data, number = dataset on the right, faded text = changed in another PART. Gray text under a cell is its axis-band name. Dashed cells exist only in some datasets.'] };
/* 샘플 안의 줄: 글자 크기 z, 색 class */
const ln = (x, y, w, z, html, cls) => inner(x, y, w, z, html, cls || 'b5');
/* 샘플 안의 코드 블록: 줄 배열을 회색 판 위에 쓴다 */
const code = (x, y, w, lines, z) => { z = z || 19; return '<div class="abs" style="left:' + x + 'px;top:' + y + 'px;width:' + w + 'px;height:' + (lines.length * z * 1.6 + 24) + 'px;border-radius:10px;background:var(--soft)"></div>'
  + lines.map((t, i) => inner(x + 20, y + 12 + i * z * 1.6, w - 40, z, t, 'b7 nw')).join(''); };
/* 축 띠: 6칸 중 on에 든 칸만 초록 */
const AX = ['Src', 'Range', 'Reply', 'Turns', 'Leak', 'Open'];
const AXN = ['Prompt source', 'Prompt diversity devices', 'Response quality and teacher', 'Dialogue structure', 'Contamination · safety', 'Reproducible release unit'];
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
  si: ['Self-Instruct: Aligning Language Models with Self-Generated Instructions', 2022, '2212.10560'],
  lima: ['LIMA: Less Is More for Alignment', 2023, '2305.11206'],
  uc: ['Enhancing Chat Language Models by Scaling High-quality Instructional Conversations', 2023, '2305.14233'],
  wc: ['WildChat: 1M ChatGPT Interaction Logs in the Wild', 2024, '2405.01470'],
  mp: ['Magpie: Alignment Data Synthesis from Scratch by Prompting Aligned LLMs with Nothing', 2024, '2406.08464'],
  ph: ['Scaling Synthetic Data Creation with 1,000,000,000 Personas', 2024, '2406.20094'],
  t3: ['Tülu 3: Pushing Frontiers in Open Language Model Post-Training', 2024, '2411.15124'],
  st: ['SmolLM2: When Smol Goes Big, Data-Centric Training of a Small Language Model', 2025, '2502.02737'],
  ii: ['Infinity Instruct: Scaling Instruction Selection and Synthesis to Enhance Language Models', 2025, '2506.11116'],
  o3: ['Olmo 3', 2025, '2512.13961'],
  n3: ['Nemotron 3 Nano: Open, Efficient Mixture-of-Experts Hybrid Mamba-Transformer Model for Agentic Reasoning', 2025, '2512.20848'],
};
const pp = (k) => paper.apply(null, P[k]);
/* 대화 한 줄: 화자 라벨(U · A · S)과 내용 */
const say = (x, y, w, who, html, cls) => ln(x, y, w, 19, '<b>' + who + '</b> ' + html, cls || 'b5');
/* 동기 장 오른쪽 카드의 근거 줄: 큰 값과 설명 */
const ev = (F, hi) => F.map((f, i) => stat(40, 84 + i * 136, 850, f[0], f[1], i === hi)).join('');

/* ---------- 표지 ---------- */
slides.push({ part: 'cover', plain: true, title: 'General Instruction', short: 'Cover', cues: [],
  body: el({ cls: 'cover-green', rel: true, k: 'wipe' }) + coverBlocks()
    + el({ cls: 'cover-meta', d: .5 }, '2026-12')
    + el({ tag: 'h1', cls: 'cover-title', d: .45, style: 'top:360px;font-size:104px;line-height:1.15' }, 'General Instruction')
    + el({ x: 128, y: 700, d: .8, cls: 'b7', style: 'font-size:30px;color:var(--k)' }, 'Self-Instruct → response-regenerated mixes · 11 key datasets') });

/* ---------- PART 1 개요 ---------- */
{
  const K = [['Synthetic prompts', '2022-12 to 2024-06', 'LLM writes both sides', 'Widened the distribution from seed bootstrapping to <b class="g">template · persona synthesis</b>', [['Self-Instruct', '175 seeds'], ['UltraChat', 'user model'], ['Magpie', 'template only'], ['PersonaHub', 'persona-conditioned']], 'gl'],
    ['Curation', '2023-05', '1,000 picked, not volume', 'Argued input diversity and <b>consistent response style</b> matter more than volume', [['LIMA', 'superficial alignment']], ''],
    ['Real user logs', '2024-05', 'Real logs, consented', 'Released <b class="am">opt-in consented logs</b> in return for free ChatGPT', [['WildChat', 'consent · toxicity flags']], ''],
    ['Open mix · regeneration', '2024-11 to 2025-12', 'Mix, then regenerate replies', 'Mixes by skill, removes contamination, then attaches <b class="bl">latest-teacher replies</b>', [['Tulu 3', 'deck 17'], ['SmolTalk · Infinity', 'teacher · selection'], ['Olmo 3 · Nemotron 3', 'regen · simulation']], '']];
  slides.push({ part: 'p1', sub: 'Conclusion', title: 'General SFT data competed on where prompts come from\nand **who remakes the responses**', short: 'Conclusion',
    cues: [cue('Scope', 'Verifiable-constraint IF is in deck 10, multilingual in 13, preference in 14, and mixing ratios in 17')],
    body: K.map((k, i) => cardS({ x: 120 + i * 425, y: 352, w: 405, h: 440, d: .2 + i * .1, cls: k[5], head: k[0] },
      inner(26, 76, 355, 18, k[1], 'b7 m') + inner(26, 106, 355, 24, k[2], 'b8') + inner(26, 148, 355, 19, k[3], 'b5')
      + sep(244) + k[4].map((m, j) => inner(26, 258 + j * 42, 355, 18, '<b>' + m[0] + '</b> <span class="m">' + m[1] + '</span>', 'b5')).join(''))).join('')
      + cardS({ x: 120, y: 812, w: 1680, h: 128, d: .6, cls: 'gl', head: 'Standard as of Dec 2026' },
        inner(40, 78, 1600, 20, 'Real user prompts (WildChat · LMSYS) + latest-teacher regeneration + LLM-simulated multi-turn; only Self-Instruct and Magpie control responses alone', 'b5')) });
}
/* 동기 ① 합성의 쏠림 */
{
  const G5 = ['Write an email telling a customer the delivery is late', 'Write an email telling my manager the report is late', 'Write an email telling a supplier the order is canceled', 'Write an email telling a colleague the meeting moved'];
  slides.push({ part: 'p1', sub: 'Why it is hard ① Synthetic skew', short: 'Why: skew',
    title: 'Synthetic prompts from the same seed\n**cluster into similar instructions**',
    cues: [cue('Later slides', 'Magpie · PersonaHub · Infinity Instruct address this skew with devices other than seeds')],
    foot: foot('Instructions are illustrative. Sources: Magpie Appendix F.2 · Tulu 3 §3.1.2 · Self-Instruct §8.'),
    body: cardS({ x: 120, y: 352, w: 720, h: 588, d: .2, head: 'Four instructions from one seed' },
        inner(30, 84, 660, 19, 'seed: "Write an email telling a client the delivery is delayed"', 'b8')
        + G5.map((g, i) => '<div class="abs" style="left:30px;right:30px;top:' + (138 + i * 70) + 'px;height:58px;border-radius:12px;background:var(--soft)"></div>' + inner(52, 154 + i * 70, 620, 19, g, 'b5')).join('')
        + inner(30, 440, 660, 19, 'Only the topic changes; the "email telling X" form stays', 'b8 am'))
      + cardS({ x: 870, y: 352, w: 930, h: 588, d: .35, cls: 'gl', head: 'Skew noted in the papers' },
        ev([['seed patterns', 'Self-Instruct instructions are bound to the patterns of seed instructions (Magpie)'], ['mode collapse', 'A synthesizing LM falls into repeated patterns (Tulu 3)'], ['frequent tasks', 'Gains skew to tasks the LM saw often, weak on rare instructions (Self-Instruct limitations)']], 0)
        + inner(40, 508, 850, 19, '<b class="g">So,</b> widen synthetic prompts with other diversity devices instead of more seeds', 'b5')) });
}
/* 동기 ② 실제 사용자 */
{
  const tag = (x, s) => '<span class="abs b7" style="left:' + x + 'px;top:0;padding:4px 12px;border-radius:8px;background:var(--soft);font-size:18px">' + s + '</span>';
  slides.push({ part: 'p1', sub: 'Why it is hard ② Real users', short: 'Why: real logs',
    title: 'Real user prompts match the distribution but bring\n**consent, toxicity and contamination issues**',
    cues: [cue('Later slides', 'WildChat handles consent and toxicity flags; Tulu 3 (deck 17) handles decontamination')],
    foot: foot('Dialogue is illustrative. Figures from WildChat §4 · Tulu 3 §3.1.1 · Table 37.'),
    body: cardS({ x: 120, y: 352, w: 720, h: 588, d: .2, head: 'One real log' },
        say(30, 88, 660, 'U', 'pls polish this email :( gotta send it to mgr Kim (555-…) by tmrw morning', 'b5')
        + say(30, 172, 660, 'A', 'Sure, in a polite tone it would read …', 'b5 m')
        + say(30, 226, 660, 'U', 'shorter. and in English too', 'b5')
        + '<div class="abs" style="left:30px;top:300px;width:660px;height:40px">' + tag(0, 'casual · typos') + tag(170, 'PII') + tag(300, 'multi-turn') + tag(430, 'multilingual') + '</div>'
        + inner(30, 440, 660, 19, 'Unlike model-made prompts, but unusable as is for release or training', 'b8 am'))
      + cardS({ x: 870, y: 352, w: 930, h: 588, d: .35, cls: 'gl', head: 'Problems the papers measured' },
        ev([['10.46%', 'share of WildChat user turns flagged toxic'], ['No consent', 'ShareGPT was shared without training consent, so Tulu 3 replaced it with WildChat'], ['46.5%', 'share of the AlpacaEval eval set overlapping LMSYS-Chat-1M prompts (Tulu 3)']], 2)
        + inner(40, 508, 850, 19, '<b class="g">So,</b> use only consented logs, with toxicity flags and eval-set decontamination', 'b5')) });
}
/* 동기 ③ 응답 */
{
  slides.push({ part: 'p1', sub: 'Why it is hard ③ Responses', short: 'Why: responses',
    title: 'Even with the same prompts, the student differs\n**by who writes the responses**',
    cues: [cue('Later slides', 'LIMA covers response style; Olmo 3 and Nemotron 3 Nano cover teacher replacement')],
    foot: foot('Responses are illustrative. Figures from Self-Instruct §4.5 (figure values) · Magpie Appendix F.5 Table 14 (AlpacaEval 2 LC).'),
    body: cardS({ x: 120, y: 352, w: 720, h: 588, d: .2, head: 'Same prompt, two responses' },
        say(30, 88, 660, 'U', 'Summarize today’s meeting notes in three lines [notes]', 'b8')
        + '<div class="abs" style="left:30px;right:30px;top:150px;height:120px;border-radius:12px;background:var(--soft)"></div>'
        + inner(52, 162, 620, 18, 'Response A (weak teacher)', 'b8 m') + inner(52, 196, 620, 19, 'Several agenda items were discussed.', 'b5')
        + '<div class="abs" style="left:30px;right:30px;top:290px;height:120px;border-radius:12px;background:var(--gs)"></div>'
        + inner(52, 302, 620, 18, 'Response B (strong teacher)', 'b8 g') + inner(52, 336, 620, 19, '1. Launch fixed for Mar 2 2. Two more QA staff 3. Next meeting Friday', 'b5')
        + inner(30, 440, 660, 19, 'A student trained on A learns to hedge, not summarize', 'b8 am'))
      + cardS({ x: 870, y: 352, w: 930, h: 588, d: .35, cls: 'gl', head: 'Comparisons changing only responses' },
        ev([['+10%', 'Self-Instruct: outputs of the same instructions remade with InstructGPT003'], ['22.66 → 15.01', 'Magpie: same prompts, response generator switched to Qwen2-7B-Instruct'], ['No controlled comparison', 'Olmo 3 · Nemotron 3 Nano: only say responses were remade by a newer teacher']], 1)
        + inner(40, 508, 850, 19, '<b class="g">So,</b> when comparing data, vary prompt source and response generator separately', 'b5')) });
}
/* 계보도: 행은 시기, 화살표 라벨은 앞 데이터의 남은 한계. 괄호는 그 한계를 지적한 논문이고 "출처:"는 문제가 앞 노드가 아닌 곳에서 왔음을 뜻한다 */
{
  const W = 210, H = 50, C = { si: 760, lima: 200, uc: 520, wc: 1300, mp: 760, ph: 1060, t3: 1300, st: 680, ii: 960, o3: 1000, n3: 1300 };
  const RY = [0, 92, 178, 262, 346, 430, 514], CY = 582;
  const RL = ['2022-12', '2023-05', '2024-05', '2024-06', '2024-11', '2025-02~06', '2025-12'];
  const ST = { s: [NEW, 'var(--gs)'], k: [INK, 'var(--soft)'], a: [SUB, 'var(--soft)'], r: [BLUE, 'var(--bs)'], c: ['var(--soft2)', 'none'] };
  const X = (c) => C[c] - W / 2, Y = { si: 0, lima: 1, uc: 1, wc: 2, mp: 3, ph: 3, t3: 4, st: 5, ii: 5, o3: 6, n3: 6 };
  const nd = (c, name, sub, k) => { const x = X(c), y = RY[Y[c]]; return B(x, y, W, H, ST[k][0], ST[k][1], 10) + T(x + W / 2, y + 22, name, { z: 19, b: 800 }) + T(x + W / 2, y + 43, sub, { z: 15, b: 500, c: 'mute' }); };
  let s = RL.map((r, i) => T(0, RY[i] + 31, r, { a: 'start', z: 16, b: 700, c: 'mute' })).join('') + T(0, CY + 27, '2026 cand.', { a: 'start', z: 16, b: 700, c: 'mute' });
  s += [['si', 'Self-Instruct', '175-seed bootstrap', 's'], ['lima', 'LIMA', '1,000 curated', 'k'], ['uc', 'UltraChat', 'user-model dialogues', 's'],
    ['wc', 'WildChat', 'opt-in real logs', 'a'], ['mp', 'Magpie', 'template-only input', 's'], ['ph', 'PersonaHub', '1B personas', 's'],
    ['t3', 'Tulu 3', 'skill mix (deck 17)', 'r'], ['st', 'SmolTalk', 'MagPie-Ultra (02)', 'r'], ['ii', 'Infinity Instruct', 'selection · evolution (06)', 'r'],
    ['o3', 'Olmo 3', 'GPT-4.1 regeneration', 'r'], ['n3', 'Nemotron 3 Nano', 'user simulation', 'r']].map((a) => nd.apply(null, a)).join('');
  s += [['IF-Chat-v3', 'GenRM selection'], ['PersonaForge', 'user simulator'], ['PersonaFactory', 'user style'], ['Vela', 'behavior logs'], ['CoDIT', 'contrastive decoding'], ['TuluTalk', 'mix quality metrics']]
    .map((c, i) => B(120 + i * 260, CY, 245, 42, ST.c[0], ST.c[1], 10, 1) + T(242 + i * 260, CY + 19, c[0], { z: 17, b: 800, c: 'mute' }) + T(242 + i * 260, CY + 37, c[1], { z: 14, b: 500, c: 'mute' })).join('');
  const E = (x1, y1, x2, y2, c, d) => AR(x1, y1, x2, y2, c, 2.5, d);
  /* 꺾인 화살표: 마지막 구간에만 화살촉 */
  const PL = (pts, c, d) => '<polyline points="' + pts.slice(0, -1).map((p) => p.join(',')).join(' ') + '" style="fill:none;stroke:' + c + ';stroke-width:2.5' + (d ? ';stroke-dasharray:7 5' : '') + '"/>'
    + E(pts[pts.length - 2][0], pts[pts.length - 2][1], pts[pts.length - 1][0], pts[pts.length - 1][1], c, d);
  const lab = (x, y, lines, a, c) => lines.map((t, i) => T(x, y + i * 17, t, { a, z: 14, b: 600, c: c || 'ink' })).join('');
  const e = lab(X('si') + W + 14, 6, ['source: cost of human data · narrow tasks (external)'], 'start', 'mute')
    /* 1 Self-Instruct → LIMA */ + PL([[X('si'), 20], [C.lima, 20], [C.lima, RY[1] - 2]], NEW) + lab(430, 11, ['58% correct outputs · volume-first (LIMA)'], 'middle')
    /* 4 Self-Instruct → UltraChat */ + E(700, H, 580, RY[1] - 2, NEW) + lab(560, 64, ['single turn · avg 69.8 tokens (UltraChat)'], 'end')
    /* 3 LIMA → UltraChat */ + E(X('lima') + W, RY[1] + 25, X('uc') - 2, RY[1] + 25, NEW) + lab(360, RY[1] + H + 20, ['small curation can’t beat Vicuna', '(UltraChat)'], 'middle')
    /* 5 Self-Instruct → Magpie */ + E(C.si, H, C.mp, RY[3] - 2, NEW) + lab(C.si + 12, 112, ['seed-bound form', '(Magpie)'], 'start')
    /* 6 UltraChat → Magpie */ + E(580, RY[1] + H, X('mp') + 20, RY[3] - 2, NEW) + lab(630, 232, ['relies on designed opening turns', '(Magpie)'], 'end')
    /* 8 Self-Instruct → PersonaHub */ + E(X('si') + W, 40, C.ph - 50, RY[3] - 2, NEW) + lab(932, 178, ['seed-capped diversity', '(PersonaHub)'], 'end')
    /* 2 Self-Instruct → WildChat */ + E(X('si') + W, 20, X('wc') + 40, RY[2] - 2, 'var(--mute)') + lab(1010, 42, ['model-made single-turn prompts', '(WildChat: names Alpaca)'], 'start')
    + lab(X('wc') + W + 12, 166, ['source: real usage data', 'closed (external)'], 'start', 'amber')
    /* 7 WildChat → Magpie */ + E(X('wc'), RY[2] + 36, X('mp') + W - 10, RY[3] - 2, SUB) + lab(1185, 190, ['human logs cost to collect', '(Magpie)'], 'end')
    /* 9 WildChat ⇢ PersonaHub (재료) */ + E(X('wc') + 10, RY[2] + H, X('ph') + W - 15, RY[3] - 2, 'var(--mute)', 1)
    /* 11 WildChat → Tulu 3 */ + E(C.wc, RY[2] + H, C.t3, RY[4] - 2, SUB) + lab(C.wc + 12, 274, ['replaces ShareGPT · real logs', 'overlap evals (Tulu 3)'], 'start')
    /* 10 PersonaHub → Tulu 3 */ + E(X('ph') + W - 30, RY[3] + H, X('t3') - 2, RY[4] + 25, BLUE) + lab(1120, 334, ['source: synthetic mode collapse', '(Tulu 3) → persona adopted'], 'end', 'blue')
    /* 12 Magpie → SmolTalk */ + E(C.mp - 40, RY[3] + H, C.st + 10, RY[5] - 2, BLUE) + lab(692, 362, ['70B teacher · no system prompt', '· weak math (SmolLM2)'], 'end')
    /* 13 Magpie → Infinity */ + E(X('mp') + W - 30, RY[3] + H, C.ii - 35, RY[5] - 2, BLUE) + lab(907, 376, ['source: narrow open data', '· bar: MAGPIE-Pro'], 'start', 'blue')
    /* 16 WildChat ⇢ Olmo 3 (재료) */ + E(X('wc') + 30, RY[2] + H, C.o3 + 60, RY[6] - 2, 'var(--mute)', 1)
    /* 14 Tulu 3 → Olmo 3 */ + E(X('t3') + 25, RY[4] + H, C.o3 + 80, RY[6] - 2, BLUE) + lab(1316, 442, ['old replies · 2.4 turns', '(not a limit', 'per Olmo 3)'], 'end')
    /* 15 Tulu 3 → Nemotron */ + E(C.t3 + 30, RY[4] + H, C.n3 + 30, RY[6] - 2, BLUE) + lab(C.t3 + 42, 442, ['little multi-turn', '(Tulu 3 §8.3) · Nemotron', 'cites only IF method'], 'start')
    /* 16 WildChat ⇢ Nemotron (재료) */ + PL([[X('wc') + W, RY[2] + 25], [1620, RY[2] + 25], [1620, RY[6] + 25], [X('n3') + W + 2, RY[6] + 25]], 'var(--mute)', 1)
    + lab(1608, 330, ['material: prompt source', '· replies regenerated'], 'end', 'mute');
  const LG = [['s', 'Synthetic prompts'], ['k', 'Curation'], ['a', 'Real user logs'], ['r', 'Open mix · regen'], ['c', '2026 cand. (open)']];
  const lg = LG.map((g, i) => { const x = (i % 2) * 210, y = Math.floor(i / 2) * 34; return B(x, y, 28, 22, ST[g[0]][0], ST[g[0]][1], 6, g[0] === 'c') + T(x + 38, y + 18, g[1], { a: 'start', z: 16, b: 600 }); }).join('');
  slides.push({ part: 'p1', sub: 'Lineage map', title: 'Self-Instruct spawned four branches;\n**open mixes tied them by regen**', short: 'Lineage map',
    cues: [cue('How to read', 'Labels are the earlier dataset’s remaining limits; parentheses name the paper that pointed them out. "source:" means the problem came from outside the previous node, and dashed lines mean use as raw material only')],
    foot: foot('Label sources: LIMA §2.2, UltraChat §1 · Table 5, WildChat §1, Magpie §1 · Appendix F.2, PersonaHub §1 · §4.3, Tulu 3 §3.1.1 · §3.1.2 · §8.3 · Table 37, SmolLM2 §5.1, Infinity Instruct Abstract · §3.2, Olmo 3 §5.2, Nemotron 3 Nano §3.1.2. Node parentheses are publication months.'),
    body: svg(1376, 196, 424, 110, G(.1, lg)) + svg(120, 322, 1680, 626, G(.15, s) + G(.3, e)) });
}
/* 차별점 축 */
{
  const axCard = (x, w, i, def, ex, rival, d) => cardS({ x, y: 352, w, h: 588, d, head: AXN[i] },
    sv(30, 84, w - 60, 50, axStrip(0, 0, [i])) + inner(30, 146, w - 60, 21, def, 'b7')
    + '<div class="abs" style="left:30px;right:30px;top:226px;height:206px;border-radius:12px;background:var(--soft)"></div>' + inner(52, 242, w - 104, 19, ex, 'b5')
    + inner(30, 454, w - 60, 19, rival, 'b5 m'));
  slides.push({ part: 'p1', sub: 'Axes ① Prompt side', short: 'Axes: prompt',
    title: 'Three prompt-side axes are source, diversity\ndevices **and contamination · safety**',
    cues: [cue('Reading the axis band', 'The six-cell band at the top right of each data slide shows the six axes of this and the next slide; only the axes that dataset dug into are green')],
    foot: foot('Values in the example boxes are illustrative.'),
    body: axCard(120, 540, 0, 'Did a human write the prompt, or an LLM?', '<b>Real users</b>: WildChat · LMSYS logs<br><b>Human curation</b>: Stack Exchange · wikiHow<br><b>LLM synthesis</b>: seed · template · persona', 'Where they compete: closeness to real distribution, release without consent issues', .2)
      + axCard(690, 540, 1, 'Devices that keep synthetic prompts from clustering', 'Seed bootstrapping<br>→ designed opening-turn areas<br>→ template only<br>→ persona conditions · skill labels', 'Where they compete: coverage at the same generation cost', .32)
      + axCard(1260, 540, 4, 'Does it filter eval overlap · toxicity · PII?', '"Remove on 8-gram overlap with eval items"<br>"Flag toxic dialogues"<br>"Hash IPs for anonymity"', 'Where they compete: trust that open mixes do not inflate benchmark scores', .44) });
  slides.push({ part: 'p1', sub: 'Axes ② Response side', short: 'Axes: response',
    title: 'Three response-side axes are response teacher,\ndialogue structure **and release unit**',
    cues: [],
    foot: foot('Values in the example boxes are illustrative.'),
    body: axCard(120, 540, 2, 'Who makes the responses, and how?', 'Human curation<br>→ single teacher<br>→ judge picks among teachers<br>→ old replies regenerated by newer teacher', 'Where they compete: quality from little data, or cheap repeated teacher swaps', .2)
      + axCard(690, 540, 3, 'Single turn, or multi-turn mimicking a user?', '<b>1 turn</b>: U → A<br><b>multi-turn</b>: U → A → <b>user model</b> U → A<br><b>system prompt</b>: "You are a coding tutor"', 'Where they compete: keeping context across turns', .32)
      + axCard(1260, 540, 5, 'Single dataset, or a skill mix with a source table?', 'Releases subset name · source · license · count as a table<br>e.g. "WildChat 302,406 · FLAN v2 89,981"', 'Where they compete: can other teams reuse it and swap parts?', .44) });
}

mapSlide(PMAPCFG, 'p1', 0, 'General-instruction datasets changed different cells,\nfrom **prompt sources to responses and mixes**', 'Pipeline map');

/* ---------- PART 2 2022~23 출발 ---------- */
mapSlide(PMAPCFG, 'p2', 2, 'The 2022–23 origins opened three cells:\n**synthesis, curation and multi-turn**', 'Origin map');
/* 논문마다 첫 장(변화 장)의 위쪽 띠에 ① 막힌 점과 ② 핵심 통찰, 마지막 장에 ④ 근거(조건 포함)와 ⑤ 남은 한계를 둔다 */
chg({ part: 'p2', sub: 'Self-Instruct: what changed', short: 'Self-Instruct change', ax: [0, 1],
  title: 'Self-Instruct replaced human NLP tasks\nwith **model-made instructions**',
  why: 'Instruction-tuned models rely on human-written instruction data (PromptSource · SuperNI), which is costly and narrow because humans think of popular NLP tasks. Vanilla GPT3 scores ROUGE-L 6.8 on SuperNI unseen tasks',
  key: 'A pretrained LM starting from 175 seeds generates instructions · inputs · outputs, filters low quality · duplicates and feeds them back, getting a wider task distribution than human data without annotation',
  head: 'How to grow instruction data without human annotation?',
  left: ['Earlier: human-written NLP tasks (SuperNI)', code(22, 56, 640, ['Definition: classify review sentiment as positive / negative', 'Input: shipping was fast but the packaging was a mess', 'Output: negative'], 18)
    + ln(22, 236, 640, 21, 'Tasks cluster on NLP tasks like classification · extraction', 'b8 am')],
  op: 'Model generates from 175 seeds, filtered and fed back to the pool', metric: 'SuperNI ROUGE-L, same GPT3', B: [37.9, '37.9 (T0 data)'], A: [39.9, '39.9'], keep: 'GPT3 175B · SuperNI unseen evaluation', labs: ['Before', 'After', 'Changed', 'Held fixed'], labs5: ['① Where it was stuck', '② Key insight'],
  right: ['Task made by Self-Instruct', code(22, 56, 660, ['Instruction: write a short note congratulating a friend on a promotion', 'Input: (none)', 'Output: Congrats on the promotion! All your hard work …'], 18)
    + ln(22, 236, 660, 20, 'Too similar to existing ones → dropped; the rest join the pool', 'b8 g')],
  foot: foot(pp('si') + ' Abstract · §1 · §3.2 · Table 3. Tasks are illustrative. Bars: same values as the build slide; the Before bar is GPT3 trained on T0 data, not SuperNI (vanilla GPT3 6.8). Bars start at 0.') });
{
  const bars = vbars([['Vanilla GPT3', 6.8, 'var(--soft2)', '6.8'], ['Trained on T0', 37.9, 'var(--soft2)', '37.9'], ['Self-Instruct', 39.9, NEW, '39.9', 'g'], ['InstructGPT001', 40.8, 'var(--soft2)', '40.8']], 0, 3.6, 50, 220, 150, 200);
  slides.push({ part: 'p2', sub: 'Self-Instruct: build', short: 'Self-Instruct build', ax: [0, 1],
    title: 'Human instructions were costly and narrow; model-made\nones beat **T0 training on SuperNI**',
    cues: [],
    foot: foot(pp('si') + ' §3.1 Table 1 · §3.3 Table 2 · §4.2 · §4.3 Table 3 · §4.4 · §4.5 · §8. Baselines (T0 · SuperNI) sampled 50K instances, similar in scale to the generated data; Self-Instruct trained on all generated data.'),
    body: flowCard([['175 seed tasks', 'human-written'], ['GPT3 generates new instructions', '', 1], ['Generate inputs · outputs', 'output first for classification'], ['Filter low quality · dupes → add to pool', '52,445 instructions · 82,439 instances', 1]])
      + proof(800, '④ Controlled comparison: GPT3 175B · SuperNI ROUGE-L', sv(40, 64, 920, 250, bars)
        + inner(40, 316, 920, 18, 'Unseen tasks. On 252 user-oriented instructions rated by humans it also beats T0 · SuperNI training, and is within 5% of InstructGPT001 if slightly imperfect replies count', 'b5 m'))
      + tail5(768, 172, 'In a 200-sample check, 92% of instructions are valid but only 58% of outputs are correct and 54% have all three fields valid. Gains from volume nearly stop near 16K and skew to tasks the LM saw often. LIMA later said such generation optimizes volume, and Magpie that forms are bound to seed patterns',
        'measure output accuracy of synthetic instructions first, and raise output quality and diversity before volume') });
}
chg({ part: 'p2', sub: 'LIMA: what changed', short: 'LIMA change', ax: [2],
  title: 'LIMA replaced tens of thousands of generated\nexamples **with 1,000 hand-picked**',
  why: 'Alignment relied on millions of instruction examples and RLHF from millions of human interactions, and generation methods (Self-Instruct, Alpaca) optimized volume over quality; Self-Instruct’s own check found 58% of outputs correct',
  key: 'Knowledge and skills come almost entirely from pretraining and alignment just selects a dialogue-format subdistribution (superficial alignment hypothesis), so a few examples with diverse inputs and consistent output style suffice',
  head: 'Does alignment really need tens of thousands?',
  left: ['Earlier data: Alpaca 52K (Self-Instruct method)', say(22, 60, 640, 'U', 'Give three tips for staying healthy.', 'b5') + say(22, 112, 640, 'A', '1. Eat a balanced diet … 2. Exercise regularly … 3. Get enough sleep …', 'b5')
    + ln(22, 236, 640, 21, 'Short list-style replies repeated en masse', 'b8 am')],
  op: 'Diverse inputs + consistent reply style', op2: 'community Q&A · author-written',
  right: ['LIMA example (Stack Exchange style)', say(22, 60, 660, 'U', 'Why does a recursive function overflow the stack?', 'b5')
    + say(22, 112, 660, 'A', 'one-line answer → cause → example code → recap', 'b5')
    + ln(22, 236, 660, 20, 'Varied questions; replies share one structure, as if one author', 'b8 g')],
  foot: foot(pp('lima') + ' §1 · §2 · §2.2. Samples are illustrative.') });
{
  const hb = hbar(0, 6, 330, 480, 'DaVinci003 (RLHF)', .65, '65%', 'var(--soft2)') + hbar(0, 62, 330, 480, 'Bard', .58, '58%', 'var(--soft2)') + hbar(0, 118, 330, 480, 'GPT-4', .43, '43%', 'var(--soft2)');
  myth({ part: 'p2', sub: 'LIMA: counterexample', short: 'LIMA counterexample', w: 960, gap: 150,
    title: 'Belief: alignment needs millions of examples →\nat 65B, **1,000 are preferred over Alpaca 52K**',
    head: '④ LLaMA 65B, SFT on 1,000 · 300 human-rated',
    fig: T(0, 22, 'Preferred over Alpaca 65B (52,000) · share only in Fig. 1', { a: 'start', z: 20, b: 800, c: 'g' })
      + T(0, 80, 'Share where LIMA is equal or better (Abstract)', { a: 'start', z: 18, b: 700, c: 'mute' }) + '<g transform="translate(0,104)">' + hb + '</g>',
    so: 'fit alignment format with a small, diverse, consistent curated set, and fill skills like math · reasoning with volume',
    notes: ['Condition: SFT only on the same base, no RLHF',
      'Caveat: later papers report the opposite: Tulu 3’s average rises with more SFT data, and Infinity Instruct says math · reasoning keep rising with volume',
      'Scope: what a little data suffices for is dialogue format, and even dialogue fails without multi-turn examples (next slide)'],
    foot: foot(pp('lima') + ' Abstract · §4.2 · Fig. 1 · Tulu 3, 2024, arXiv:2411.15124 §4.2 · Infinity Instruct, 2025, arXiv:2506.11116 §3.3 Fig. 4.') });
}
{
  slides.push({ part: 'p2', sub: 'LIMA: build', short: 'LIMA build', ax: [2],
    title: 'Generation optimized volume; in a 7B control,\n**curation’s quality filter gave +0.5**',
    cues: [],
    foot: foot(pp('lima') + ' §2 · Table 1 · §5 Fig. 5 · Fig. 6 · §6 · §7. Plateau · diversity results are only in figures, so no numbers are given.'),
    body: flowCard([['Collect community Q&A', 'Stack Exchange · wikiHow, etc.'], ['Pick by quality · diversity', '', 1], ['Add author-written examples', 'aligns response style', 1], ['1,000 examples · ~750K tokens', 'LLaMA 65B SFT']])
      + proof(800, '④ Controlled comparison: LLaMA 7B · 2,000 per source', stat(40, 84, 280, '+0.5', 'quality filter on/off (ChatGPT 1–6)', true) + stat(330, 84, 280, 'Flat', '16× more data', false) + stat(620, 84, 280, 'Mixed > one', 'Stack Exchange vs wikiHow', false)
        + inner(40, 236, 920, 18, 'Same hyperparameters. On Stack Exchange the quality filter scores 0.5 higher, and topic-diverse Stack Exchange beats "how to"-only wikiHow', 'b5 m')
        + inner(40, 296, 920, 18, 'headline: 65B LIMA is equal or better vs GPT-4 in 43% and vs DaVinci003 in 65% (previous slide)', 'b5 m'))
      + tail5(768, 172, 'Making diverse prompts and consistent replies by hand is laborious and hard to scale. Trained on single turns only, 6 of 10 dialogues break within 3 turns; adding 30 dialogue examples cuts failures from 15 of 42 turns to 1 of 46. UltraChat later scaled generation, saying small curation could not beat Vicuna',
        'mix multi-turn examples into curated SFT, and to scale, turn human curation criteria into automatic filters') });
}
chg({ part: 'p2', sub: 'UltraChat: what changed', short: 'UltraChat change', ax: [3, 1],
  title: 'UltraChat replaced one-shot dialogues\nwith **user-model-driven turns**',
  why: 'Open chat models go "0 to 60" easily but "60 to 100" is hard, and small curation (LIMA) could not beat Vicuna, then the best open model. Having ChatGPT write whole dialogues looks plausible but is thin, and Self-Instruct · Alpaca are single-turn',
  key: 'The opening turn sets the topic and the user drives the flow, so widening openings over three areas (world questions · creation · material rewriting) and having a separate user-role ChatGPT continue raises quality and diversity together',
  head: 'How to make informative multi-turn dialogues without humans?',
  left: ['Earlier data: Alpaca-style single turn', say(22, 60, 640, 'U', 'How does climate change affect coffee farming?', 'b5') + say(22, 112, 640, 'A', 'Rising temperatures shrink suitable land.', 'b5')
    + ln(22, 236, 640, 21, 'One question, no follow-up', 'b8 am')],
  op: 'Three-area openings + user model', op2: 'Two ChatGPTs split the roles',
  right: ['UltraChat dialogue (world questions)', say(22, 52, 660, 'U', 'How does climate change affect coffee farming?', 'b5') + say(22, 98, 660, 'A', 'Arabica land shrinks and diseases spread …', 'b5')
    + say(22, 144, 660, 'U', 'So which varieties do farmers switch to?', 'b5') + say(22, 190, 660, 'A', 'Heat-tolerant varieties and shade growing …', 'b5')
    + ln(22, 244, 660, 19, 'The second question is written by the user-role ChatGPT', 'b8 g')],
  foot: foot(pp('uc') + ' §1 · §3 · §4.5 Table 5. Dialogue is illustrative.') });
{
  slides.push({ part: 'p2', sub: 'UltraChat: build', short: 'UltraChat build', ax: [3, 1],
    title: 'Small curation could not beat Vicuna; scaling dialogues\ngave **a 13% higher win rate at 13B**',
    cues: [],
    foot: foot(pp('uc') + ' §1 · §4.4 · §4.5 Table 5 · §5.2 · §5.3 Table 7 · Limitations.'),
    body: flowCard([['Generate three-area openings', 'world questions · creation · rewriting', 1], ['User-model ChatGPT', 'persona instructions prevent role swaps', 1], ['Assistant ChatGPT replies', ''], ['Post-generation filter', '1,468,352 dialogues']])
      + proof(800, '④ No controlled comparison: setup not matched to Vicuna', stat(40, 84, 280, '9.02 vs 8.96', 'UltraLLaMA-13B vs Vicuna-13B', true) + stat(330, 84, 280, '+13%', 'pairwise win rate', true) + stat(620, 84, 280, '3.8 turns', 'avg dialogue, 1,467.4 tokens', false)
        + inner(40, 236, 920, 18, 'Vicuna trained on ShareGPT. Scores: ChatGPT independently grading ~300 GPT-4-made questions', 'b5 m')
        + inner(40, 290, 920, 18, 'In the comparison table Self-Instruct · Alpaca are 1 turn, avg 69.8 · 91.1 tokens', 'b5 m'))
      + tail5(768, 172, 'Evaluation used ChatGPT instead of GPT-4, and data is English only. Given only history, the user model slips into the assistant role (role exchange), needing a separate prompt, and topic diversity is slightly lower than GPT4ALL (0.702 vs 0.692, lower is better). Magpie later noted such synthesis relies on designed openings and seeds',
        'instruct user simulators separately so roles do not swap, and re-measure data effects under matched training') });
}

/* ---------- PART 3 2024 프롬프트 ---------- */
mapSlide(PMAPCFG, 'p3', 3, 'The 2024 prompt branch changed prompt sources\nwith **real logs and diversity devices**', 'Prompt map');
chg({ part: 'p3', sub: 'WildChat: what changed', short: 'WildChat change', ax: [0, 4],
  title: 'WildChat replaced model-made single-turn\nprompts with **consented real chats**',
  why: '<b class="am">source: external</b> ChatGPT serves millions, yet no open data shows real usage. Researchers rely on data like Alpaca (model-made) · SuperNI, which differ from real distributions and are mostly single-turn (Alpaca · Dolly avg 1.00 turns)',
  key: 'Collecting chats with explicit opt-in consent in return for free ChatGPT · GPT-4 access lets one release prompts closest to real usage (multi-turn · multilingual · toxic included), and raw logs alone train a strong chat model',
  head: 'How to get the real user distribution as open data?',
  left: ['Earlier data: Alpaca (model-made prompts)', say(22, 60, 640, 'U', 'Give three tips for writing a polite email.', 'b5') + say(22, 112, 640, 'A', '1. Start with a greeting …', 'b5')
    + ln(22, 236, 640, 21, 'Clean single turn, unlike real users', 'b8 am')],
  op: 'Opt-in consent for free access (anonymized · toxicity flagged)', metric: 'MT-bench, same Llama-2 7B', B: [6.13, '6.13 (Vicuna)'], A: [6.35, '6.35'], keep: 'Llama-2 7B · same code and hyperparameters as Vicuna (sizes differ)', labs: ['Before', 'After', 'Changed', 'Held fixed'], labs5: ['① Where it was stuck', '② Key insight'],
  right: ['WildChat dialogue (real user)', say(22, 56, 660, 'U', 'fix this email its too stiff [text]', 'b5') + say(22, 104, 660, 'U', 'shorter. write it in English too', 'b5')
    + say(22, 152, 660, 'U', 'hmm the earlier one was better', 'b5')
    + ln(22, 236, 660, 20, 'Multi-turn, multilingual, even fickle, as in reality', 'b8 g')],
  foot: foot(pp('wc') + ' Abstract · §1 · Table 1. Dialogue is illustrative; assistant turns omitted. Bars: same values as the build slide; the Before bar is Vicuna trained on ShareGPT, not Alpaca. Bars start at 0.') });
{
  const bars = vbars([['Vicuna (ShareGPT)', 6.13, 'var(--soft2)', '6.13'], ['Llama-2 Chat (RLHF)', 6.26, 'var(--soft2)', '6.26'], ['WildLlama', 6.35, NEW, '6.35', 'g']], 5.5, 170, 90, 280, 170, 200);
  slides.push({ part: 'p3', sub: 'WildChat: build', short: 'WildChat build', ax: [0, 4],
    title: 'Real usage data was closed; collecting with consent\nbeat **Vicuna on MT-bench**',
    cues: [],
    foot: foot(pp('wc') + ' §2 · §3 · Table 1 · §4 · §5 Table 9 · Table 10 · §6. 7B MT-bench; bars start at 5.5.'),
    body: flowCard([['Free chatbot on HF Spaces', 'GPT-3.5-Turbo 76% · GPT-4 24%'], ['Opt-in consent · anonymization', '', 1], ['Toxicity flags · metadata', 'country · time · hashed IP', 1], ['1,039,785 released dialogues', '68 languages · avg 2.54 turns']])
      + proof(800, '④ Controlled comparison: Llama-2 7B, Vicuna’s setup', sv(40, 64, 920, 250, bars)
        + inner(40, 316, 920, 18, 'Same implementation · hyperparameters as Vicuna; volume differs. WildLlama vs Vicuna: win 30.94% · tie 49.06% · loss 20.00%', 'b5 m'))
      + tail5(768, 172, 'Hugging Face Spaces users lean to IT communities, so coding questions dominate, and with anonymity 10.46% of user turns are toxic (88.51% of them sexual). Replies came from GPT-3.5 · GPT-4, and WildLlama falls far short of GPT-3.5 (7.94). Magpie later noted the cost of human logs, Tulu 3 their eval-set overlap',
        'use real logs as a prompt source, filter toxicity · contamination, and regenerate replies with a stronger teacher') });
}
chg({ part: 'p3', sub: 'Magpie: what changed', short: 'Magpie change', ax: [1],
  title: 'Magpie replaced seeds and prompt engineering\nwith **one pre-user-turn template**',
  why: 'Even open-weight Llama-3-Instruct keeps its alignment data (10M+ SFT + DPO) closed. Human data (WildChat etc.) costs labor, and LLM synthesis (Self-Instruct · UltraChat) depends on prompt engineering and seeds, losing diversity at scale',
  key: 'An aligned model learned the user-query distribution during alignment, so feeding only the chat template up to the user turn makes it generate diverse queries autoregressively, extracting that distribution without seeds',
  head: 'How to extract instructions from an aligned model without seeds?',
  left: ['Self-Instruct (same Llama-3-8B-Instruct)', code(22, 56, 640, ['Write a new instruction like these:', '1. Write an email about a delivery delay', '2. …'], 18)
    + ln(22, 236, 640, 21, 'Form bound to seed patterns', 'b8 am')],
  op: 'Template-only input; the same model also replies', bh: 160, metric: 'AlpacaEval 2 LC, same 8B', B: [7.21, '7.21'], A: [20.17, '20.17'], keep: '100K each from the same Llama-3-8B-Instruct · same base SFT', labs: ['Before', 'After', 'Changed', 'Held fixed'], labs5: ['① Where it was stuck', '② Key insight'],
  right: ['Magpie input and output', code(22, 56, 660, ['&lt;|start_header_id|&gt;user&lt;|end_header_id|&gt;'], 18)
    + say(22, 128, 660, 'Query the model continued:', '"How do I dedupe a Python list keeping order?"', 'b5')
    + ln(22, 236, 660, 20, 'No seed, no instruction: the model makes the query', 'b8 g')],
  foot: foot(pp('mp') + ' Abstract · §1 · §2.1 · Appendix F.2. Query is illustrative. Bars: same values as the build slide. Bars start at 0.') });
myth({ part: 'p3', sub: 'Magpie: counterexample', short: 'Magpie counterexample', w: 960, gap: 150,
  title: 'Belief: real user prompts beat synthetic ones →\ntemplate 300K **beat WildChat 652K**',
  head: '④ Controlled comparison: Llama-3-8B · same SFT',
  fig: vbars([['UltraChat 208K', 8.29, 'var(--soft2)', '8.29'], ['ShareGPT 112K', 9.73, 'var(--soft2)', '9.73'], ['OpenHermes 1M', 12.89, 'var(--soft2)', '12.89'], ['WildChat 652K', 14.62, SUB, '14.62', 'amber'], ['Air 300K', 22.66, 'var(--soft2)', '22.66'], ['Pro 300K', 25.08, NEW, '25.08', 'g']], 0, 10, 10, 148, 110, 300),
  so: 'fix the response generator when comparing prompt sources; with different generators, do not read it as a source effect',
  notes: ['Bars: AlpacaEval 2 LC. Arena-Hard: Magpie-Pro 18.9 vs WildChat 8.7. Official Llama-3-8B-Instruct (SFT + DPO, 10M+) is LC 22.92',
    'Caveat: WildChat · ShareGPT replies are from GPT-3.5 · GPT-4 and Magpie’s from Llama-3-70B · 8B-Instruct, so the generator changes too. Regenerating Air replies with Qwen2-7B-Instruct drops 22.66 to 15.01, close to WildChat',
    'Scope: limited to AlpacaEval 2 · Arena-Hard. The Open LLM benchmark average matches WildChat (Air 62.25 vs 62.34)'],
  foot: foot(pp('mp') + ' §4.2 Table 1 · Table 3 · Appendix F.5 Table 14. Air · Pro = Magpie-Air · Pro-300K-Filtered (generators Llama-3-8B · 70B-Instruct).') });
{
  const hb = hbar(0, 20, 260, 560, 'Self-Instruct 100K', 7.21 / 22, '7.21', 'var(--soft2)') + hbar(0, 90, 260, 560, 'Magpie-Air 100K', 20.17 / 22, '20.17', NEW, 1);
  slides.push({ part: 'p3', sub: 'Magpie: build', short: 'Magpie build', ax: [1],
    title: 'Synthesis was bound to seeds; template-only input\nlifted **7.21 to 20.17**, same generator',
    cues: [],
    foot: foot(pp('mp') + ' Abstract · §3.3 · §4.1 · §6 · Table 3 · Appendix F.2 Table 11. AlpacaEval 2 LC.'),
    body: flowCard([['Llama-3-8B · 70B-Instruct', 'Air · Pro'], ['Input only the pre-user template', '4M instructions generated', 1], ['The same model writes replies', ''], ['Filter → 300K', 'Magpie-Air · Pro-300K-Filtered']])
      + proof(800, '④ Controlled comparison: 100K each, same generator · SFT', inner(40, 76, 920, 19, 'AlpacaEval 2 LC, changing only the seed method (Llama-3-8B-Instruct)', 'b7 m') + sv(40, 112, 920, 160, hb)
        + inner(40, 296, 920, 18, 'Self-Instruct instructions are bound to seed-instruction patterns (Appendix F.2)', 'b5 m'))
      + tail5(768, 172, 'It matches the official model on alignment benchmarks but trails on math · reasoning (GSM8K 47.92 vs 71.72), with a gap even after adding math · code · reasoning data. Under 1% of generated data has harmful instructions · replies. SmolLM2 later found small models SFT’d on MagPie-Pro (70B teacher, no system prompt) trail rivals',
        'grow chat prompts by template extraction, and fill math · reasoning with separate data') });
}
chg({ part: 'p3', sub: 'PersonaHub: what changed', short: 'PersonaHub change', ax: [1],
  title: 'PersonaHub replaced seed-based synthesis\nwith **persona-conditioned synthesis**',
  why: 'Synthetic data grows in volume but not diversity. Instance-from-seed methods (Self-Instruct etc.) cannot exceed their seeds, and topic · concept lists cannot be completed outside narrow areas like math. Not quantified in the paper',
  key: 'Adding one persona to a synthesis prompt makes the LLM write from that view, and nearly every use case links to some persona, so 1B personas from web text give diversity not bound to seed size',
  head: 'How to add diversity without more seeds?',
  left: ['Earlier: seed-instance based (Self-Instruct style)', say(22, 60, 640, 'Input:', '"Write a math problem like this one [seed]"', 'b5') + say(22, 112, 640, 'Output:', '"12 apples shared by 3 people?"', 'b5')
    + ln(22, 236, 640, 21, 'Only seed-like problems come out', 'b8 am')],
  op: 'Attach a persona to the prompt', op2: 'Personas extracted from web text',
  right: ['PersonaHub synthesis', say(22, 60, 660, 'Input:', '"Write a math problem from the view of <b>a landscaper caring for park trees</b>"', 'b5')
    + say(22, 140, 660, 'Output:', '"Of 48 park trees, 1/6 are diseased …"', 'b5')
    + ln(22, 236, 660, 20, 'A new persona changes the topic · setting', 'b8 g')],
  foot: foot(pp('ph') + ' Abstract · §1. Prompts and problems are illustrative.') });
{
  slides.push({ part: 'p3', sub: 'PersonaHub: build', short: 'PersonaHub build', ax: [1],
    title: 'Diversity was capped by seeds; with personas,\na 7B hits MATH 64.9% **(uncontrolled)**',
    cues: [],
    foot: foot(pp('ph') + ' §2 · §4.1.2 Table 2 · §4.3 · §5.1.3 · §6. Adoption evidence: Tulu 3, 2024, arXiv:2411.15124 §3.1.2 · Table 10.'),
    body: flowCard([['Web text → Text-to-Persona', '', 1], ['Expand by relations → Persona-to-Persona', ''], ['1,015,863,523 personas', '', 1], ['Persona-conditioned synthesis', 'math 1.09M · 50,000 instructions released']])
      + proof(800, '④ No controlled comparison: persona on/off not compared', stat(40, 84, 280, '64.9%', 'Qwen2-7B, MATH', true) + stat(330, 84, 280, '96.5%', 'valid rate, 200 hard problems', false) + stat(620, 84, 280, '72.8 → 53.6', 'IFEval, Tulu 3 without persona data', false)
        + inner(40, 236, 920, 18, 'Trained on 1.07M of the math problems GPT-4 made from 1.09M personas (Qwen2-7B-Instruct 49.6%)', 'b5 m')
        + inner(40, 290, 920, 18, 'The right value is adoption evidence: removing Tulu 3’s persona-made instructions · math · code drops IFEval', 'b5 m'))
      + tail5(768, 172, 'Persona descriptions cover main aspects without details (preferences · family · experience), and LLM hallucination still limits breadth and quality. Quantitative checks cover math only, and instruction synthesis is just 50,000 released examples. Tulu 3 later adopted ~250K personas to prevent synthetic mode collapse',
        'use personas as a diversity device for synthetic prompts, and measure the effect directly with a persona ablation') });
}

/* ---------- PART 4 공개 mix · 재생성 ---------- */
mapSlide(PMAPCFG, 'p4', 4, 'The open-mix branch mixed sources, then changed\n**response teachers and dialogue structure**', 'Open mix map');
chg({ part: 'p4', sub: 'SmolTalk: what changed', short: 'SmolTalk change', ax: [3, 5],
  title: 'SmolTalk grew MagPie-Pro with a 405B teacher\nto **system prompts and 3 turns**',
  why: 'SmolLM2-1.7B base was the strongest at its size, but SFT on open data like MagPie-Pro or OpenHermes2.5 trailed other 1–2B models’ post-trained versions. On the same base, MagPie-Pro gives IFEval 30.45, GSM8K 14.56',
  key: 'Keeping the Magpie method but upgrading the teacher to Llama-3.1-405B with system prompts and 3-turn dialogues raises chat quality, and weak skills (constraints · summarization · rewriting · math) get targeted data of their own',
  head: 'How to grow chat data for small models?',
  left: ['Source: MagPie-Pro (Llama-3-70B-Instruct)', say(22, 60, 640, 'U', 'How do I dedupe a Python list keeping order?', 'b5') + say(22, 112, 640, 'A', 'Use dict.fromkeys …', 'b5')
    + ln(22, 236, 640, 21, 'No system prompt · single turn', 'b8 am')],
  op: '405B teacher · system prompt · 3 turns', metric: 'IFEval, same 1.7B', B: [30.45, '30.45 (Pro)'], A: [35.49, '35.49 (Ultra)'], keep: 'SmolLM2-1.7B base · 1 epoch (sizes differ)', labs: ['Before', 'After', 'Changed', 'Held fixed'], labs5: ['① Where it was stuck', '② Key insight'],
  right: ['MagPie-Ultra dialogue', say(22, 50, 660, 'S', 'You are a coding tutor for beginners', 'b5 m') + say(22, 94, 660, 'U', 'Dedupe keeping order? → A', 'b5')
    + say(22, 138, 660, 'U', 'Why does set break the order? → A', 'b5') + say(22, 182, 660, 'U', 'Which is faster for big lists? → A', 'b5')
    + ln(22, 244, 660, 19, 'Three turns under a system prompt', 'b8 g')],
  foot: foot(pp('st') + ' §5.1 · §5.1.1 · §5.1.2 · Table 10. Dialogue is illustrative. Bars: MagPie-Pro vs MagPie-Ultra from the build-slide table. Bars start at 0. Adding the 3 constraint · rewrite · summary sets gives 48.16.') });
{
  const tb = mtab([['Data (1 epoch each)', 'IFEval', 'MT-Bench'], ['MagPie-Pro', '30.45', '4.31'], ['MagPie-Pro-MT', '31.66', '5.40'], ['MagPie-Ultra', '35.49', '5.22'], ['MagPie-Ultra + Smol trio', '48.16', '5.28']], [0, 520, 720], 920, (i, j) => i === 4 && j > 0);
  slides.push({ part: 'p4', sub: 'SmolTalk: build', short: 'SmolTalk build', ax: [3, 5],
    title: 'SFT on open data trailed rivals; building anew\nlifted **IFEval from 30.45 to 48.16**',
    cues: [],
    foot: foot(pp('st') + ' §5.1.1 · Table 9 · Table 10 · §5.4 Table 5 · §6. Smol trio = Smol-Constraints · Smol-Rewrite · Smol-Summarization ("MagPie-Ultra+" in the table).'),
    body: flowCard([['Generated by Llama-3.1-405B-Instruct', 'system prompt + 3 turns', 1], ['Quality · safety · score filters', 'Llama-3.1-8B-Instruct · Llama-Guard-3-8B · ArmoRM'], ['gte-large semantic dedup', 'MagPie-Ultra 431K'], ['Smol trio + open math · code data', 'SmolTalk ~1.1M', 1]], 680)
      + proof(820, '④ Controlled comparison: SmolLM2-1.7B, 1 epoch', sv(40, 66, 900, 250, tb)
        + inner(40, 316, 900, 18, 'Volumes differ. headline: final SmolLM2-1.7B-Instruct IFEval 56.7 (Qwen2.5-1.5B 47.4 · Llama3.2-1B 53.5)', 'b5 m'))
      + tail5(768, 172, 'MagPie-Ultra alone scores GSM8K 24.34, below OpenHermes 42.91, so math data was mixed in, and the final model still trails Qwen2.5-1.5B on MT-Bench 6.13 · GSM8K 48.8 (6.52 · 63.3). For 135M · 360M models, hard examples and function calling had to be removed. No later paper among the 11 core ones takes issue with SmolTalk',
        'for small-model chat SFT, mix math · constraint data into large-teacher multi-turn data and trim hard examples by model size', NOLIM) });
}
chg({ part: 'p4', sub: 'Infinity Instruct: what changed', short: 'Infinity change', ax: [2, 1],
  title: 'Infinity Instruct replaced random open-data mixing\nwith **labeled selection + evolution**',
  why: '<b class="bl">source: external</b> Open instruction data clusters in narrow areas like math · code, and random mixing can even hurt. Mistral-7B on OpenHermes, the best open data, still trails GPT-3.5 (MATH 18.2 vs 28.0). The bar to beat was MAGPIE-Pro',
  key: 'Pick foundational instructions from 100M+ candidates by source · rule filters and DSIR, label 9M chat instructions by skill, evolve rare-label · multi-skill · high-loss seeds with weakness diagnosis into chat instructions, and train in two stages (foundation → chat) so both skills rise',
  head: 'How to select and grow open data?',
  left: ['Source: a pool of open datasets', ln(22, 60, 640, 20, 'OpenHermes · math · code data simply concatenated', 'b5') + say(22, 112, 640, 'U', 'Solve x² − 5x + 6 = 0', 'b5')
    + ln(22, 236, 640, 21, 'Mixed without labels; areas skewed', 'b8 am')],
  op: 'Skill-label selection + evolution · diagnosis (two-stage: foundation → chat)', bh: 160, metric: 'AlpacaEval, same 8B base', B: [13.1, '13.1 (OpenHermes-2.5)'], A: [34.0, '34.0'], keep: 'Llama3.1-8B base (sizes differ)', labs: ['Before', 'After', 'Changed', 'Held fixed'], labs5: ['① Where it was stuck', '② Key insight'],
  right: ['Infinity Instruct chat instruction (evolved)', say(22, 56, 660, 'seed:', 'Solve a quadratic (high-loss instruction)', 'b5')
    + say(22, 112, 660, 'evolved:', '"Write a dialogue explaining quadratics to a middle schooler and point out two common mistakes"', 'b5')
    + ln(22, 236, 660, 20, 'Combines two skills to raise difficulty', 'b8 g')],
  foot: foot(pp('ii') + ' Abstract · §1 · §2.1 Table 2 · §2.4. Instructions are illustrative. Bars: same values as the build slide; the Before bar is OpenHermes-2.5, one of the source pools (MAGPIE-Pro 28.0). Bars start at 0.') });
{
  const bars = vbars([['UltraChat', 7.6, 'var(--soft2)', '7.6'], ['WildChat', 11.4, 'var(--soft2)', '11.4'], ['OpenHermes-2.5', 13.1, 'var(--soft2)', '13.1'], ['MAGPIE-Pro', 28.0, 'var(--soft2)', '28.0'], ['Infinity-Instruct', 34.0, NEW, '34.0', 'g']], 0, 3.8, 30, 180, 130, 200);
  slides.push({ part: 'p4', sub: 'Infinity Instruct: build', short: 'Infinity build', ax: [2, 1],
    title: 'Selecting and evolving past narrow open data\nbeat **MAGPIE-Pro 28.0 with 34.0**',
    cues: [],
    foot: foot(pp('ii') + ' §2.3 · §2.4 · §3.2 Table 5 · §3.3 Fig. 4 · §4 Table 8 · Appendix D Table 6 · Appendix E. Table 3 gives the same 8B as 33.9, so Table 5 is followed.'),
    body: flowCard([['100M+ candidates → filters · DSIR', 'foundation 6.2M + 1.2M seeds = 7.4M'], ['Qwen1.5-72B skill labels (9M chat instr.)', '26 level-1 · ~15K level-2 labels', 1], ['1.2M seeds via Qwen1.5-7B', 'rare labels · multi-skill · high loss'], ['Evol-Instruct + GPT-4 weakness diagnosis', '1.5M chat instr. · BGE 0.3 decontam.', 1]])
      + proof(800, '④ Controlled comparison: Llama3.1-8B · AlpacaEval', sv(40, 64, 920, 240, bars)
        + inner(40, 312, 920, 18, 'Volumes differ. Stage ablation (Mistral-7B, early): chat only 23.8 · mixed one stage 22.3 · two stages 25.5', 'b5 m')
        + inner(40, 346, 920, 18, 'Scaling curve: more reward-ranked data keeps raising math (Qwen2.5-1.5B · figure only)', 'b5 m'))
      + tail5(768, 172, 'The authors note labeling · selection relies on an open model (Qwen1.5), risking bias or missed rare instructions, compute is costly, and evaluation leans on benchmarks. 97.7% of the 1.5M chat instructions are single-turn, and the body does not say which model wrote evolved replies. No later paper among the 11 core ones takes issue with it',
        'train large selected data first for foundational skills, and reinforce chat in a separate stage with multi-turn data') });
}
chg({ part: 'p4', sub: 'Olmo 3: what changed', short: 'Olmo 3 change', ax: [2, 5],
  title: 'Olmo 3 replaced old Tulu 3-mix replies with\n**GPT-4.1 replies + more WildChat**',
  why: '<b>No limits of earlier data stated.</b> The motive: lift general chat · reasoning · function calling on the OLMo 2 Instruct mix (OLMo 2 variant of the Tulu 3 mix), with a "model flow" releasing every stage’s data and checkpoints',
  key: 'Grow real user prompts (WildChat) and swap replies to a newer teacher; starting even the chat model from a reasoning-SFT checkpoint lifts scores without longer replies',
  head: 'How to update an open mix to a newer teacher?',
  left: ['Source: WildChat in the Tulu 3-family mix', say(22, 60, 640, 'U', 'fix this email its too stiff [text]', 'b5') + say(22, 112, 640, 'A', '(GPT-3.5 · GPT-4-era reply) …', 'b5 m')
    + ln(22, 236, 640, 21, 'WildChat GPT-4 subset, 100,000 · old replies', 'b8 am')],
  op: 'Old replies → GPT-4.1 replies, more WildChat prompts', metric: 'AlpacaEval, 100K base mix', B: [5.8, '5.8 (base mix)'], A: [19.2, '19.2'], keep: 'one subset added to a 100K base mix on OLMo 2', labs: ['Before', 'After', 'Changed', 'Held fixed'], labs5: ['① Where it was stuck', '② Key insight'],
  right: ['Dolci Instruct SFT item', say(22, 60, 660, 'U', 'Same prompt + newly added WildChat prompts', 'b5') + say(22, 112, 660, 'A', '(GPT-4.1 reply) …', 'b5 m')
    + ln(22, 236, 660, 20, 'Prompt frame kept; only the reply teacher updated', 'b8 g')],
  foot: foot(pp('o3') + ' §1 · §5.2 · §5.2.2. Dialogue is illustrative. Bars: same values as the build slide; the effect of adding the WildChat subset, not of swapping replies. Bars start at 0.') });
{
  const bars = vbars([['base mix 100K', 5.8, 'var(--soft2)', '5.8'], ['+ Safety', 6.8, 'var(--soft2)', '6.8'], ['+ Science', 6.8, 'var(--soft2)', '6.8'], ['+ WildChat', 19.2, NEW, '19.2', 'g']], 0, 6.8, 50, 220, 150, 200);
  slides.push({ part: 'p4', sub: 'Olmo 3: build', short: 'Olmo 3 build', ax: [2, 5],
    title: 'Updating the old mix and adding WildChat\nlifted **AlpacaEval from 5.8 to 19.2**',
    cues: [],
    foot: foot(pp('o3') + ' §4.2.1 · §4.4.2 · §5.2.2 Table 28 · Table 29 · Table 30 · §5.3 · §5.5 · ' + ref('Dolci-Instruct-SFT dataset card', 'https://huggingface.co/datasets/allenai/Dolci-Instruct-SFT') + '. Other subsets (Aya · Code · Flan · IF · Math) give AlpacaEval 4.9–5.8.'),
    body: flowCard([['Based on the OLMo 2 Instruct mix', 'OLMo 2 variant of the Tulu 3 mix'], ['More WildChat prompts', '100,000 → 302,406', 1], ['GPT-3.5 · GPT-4 replies → GPT-4.1', '', 1], ['Dolci Instruct SFT, 2,152,112', 'adds function calling · IF · science']])
      + proof(800, '④ Controlled comparison: +1 subset on a 100K base mix', sv(40, 64, 920, 230, bars)
        + inner(40, 312, 920, 18, 'On OLMo 2. Starting from Think SFT: average 44.5 → 47.8 (AlpacaEval 27.0 → 27.1)', 'b5 m')
        + inner(40, 346, 920, 18, 'Caveat: no ablation of the GPT-4.1 reply swap itself; the bars show the effect of adding prompts', 'b8 am'))
      + tail5(768, 172, 'The WildChat filter’s effect was judged qualitatively by internal vibe tests; with much role-play, RL caps it at 10 per character and DPO at ≤ 35% of prompts. Multi-turn is added only via synthetic DPO dialogues, not SFT. Updating the DPO response generator erased the chosen · rejected contrast, giving no gain',
        'ablate response regeneration separately from prompt growth, and cap WildChat’s role-play share', NOLIM) });
}
chg({ part: 'p4', sub: 'Nemotron 3 Nano: what changed', short: 'Nemotron change', ax: [3, 2],
  title: 'Nemotron 3 Nano extended a real prompt turn with\n**teacher replies + user simulation**',
  why: '<b>No limits of earlier data stated.</b> The motive: raise SFT quality and diversity after Nemotron Nano 2 and stress multi-step · multi-turn agentic tasks. General Chat gives only the method, and Tulu 3 is cited only for instruction following',
  key: 'Attaching replies from several new teachers to real user prompts (LMSYS · WildChat) and having the same model mimic the user to extend dialogues into multi-turn yields chat SFT data. Why this sets quality is not stated',
  head: 'How to grow one real prompt into a multi-turn chat?',
  left: ['Source: LMSYS · WildChat prompts', say(22, 60, 640, 'U', 'fix this email its too stiff [text]', 'b5')
    + ln(22, 236, 640, 21, 'Only the first-turn prompt', 'b8 am')],
  op: 'Three teachers’ replies + user simulation',
  right: ['General Chat dialogue', say(22, 50, 660, 'U', '(real prompt)', 'b5') + say(22, 94, 660, 'A', '(reply from GPT-OSS-120B or Qwen3-235B)', 'b5 m')
    + say(22, 138, 660, 'U', '(same model as user) "can you change the subject too?"', 'b5') + say(22, 182, 660, 'A', '…', 'b5 m')
    + ln(22, 244, 660, 19, 'Only the first turn is real; later turns simulated', 'b8 g')],
  foot: foot(pp('n3') + ' §3.1 · §3.1.2. Dialogue is illustrative.') });
{
  const bars = vbars([['GPT-OSS-20B', 48.55, 'var(--soft2)', '48.55'], ['Qwen3-30B-A3B-Thinking', 57.80, 'var(--soft2)', '57.80'], ['Nemotron 3 Nano', 67.65, NEW, '67.65', 'g']], 40, 5.3, 90, 280, 170, 200);
  slides.push({ part: 'p4', sub: 'Nemotron 3 Nano: build', short: 'Nemotron build', ax: [3, 2],
    title: 'Simulating dialogues for quality · diversity:\nArena-Hard-V2 67.65 **(uncontrolled)**',
    cues: [],
    foot: foot(pp('n3') + ' §3.1 · §3.1.2 · §3.1.3 · §3.1.4 · §3.2.3 · §3.4 Table 3. Bars start at 40. The WildChat author citation in its references (Li et al., 2024d) is an error for Zhao et al. (arXiv:2405.01470).'),
    body: flowCard([['LMSYS · WildChat prompts', 'sample count not disclosed'], ['Replies from three teachers', 'GPT-OSS-120B · Qwen3-235B Thinking · Instruct', 1], ['Same model simulates the user', 'multi-turn extension', 1], ['Shared filters → 18M+ total SFT', 'repetition · political-bias keywords removed']])
      + proof(800, '④ No controlled comparison: no chat-data ablation', sv(40, 64, 920, 250, bars)
        + inner(40, 316, 920, 18, '30B-A3B after SFT + RLVR + RLHF, judge GPT-4.1; rivals are officially reported values', 'b5 m'))
      + tail5(768, 172, 'The General Chat section gives no filters · sample counts · per-teacher shares and no experiment isolating its chat contribution. The authors report short RLVR matching or beating long SFT, leaving chat polish to GenRM-based RLHF. The 2026 IF-Chat-v3 card replaces this line’s chat data with GLM-5 multi-sampling and GenRM selection',
        'when following open-recipe chat SFT, set per-teacher shares and filters yourself, and judge chat quality together with RLHF', NOLIM) });
}

/* ---------- PART 5 정리 ---------- */
{
  const cols = [230, 90, 200, 170, 560, 390];
  const H = ['Dataset', 'Year', 'Branch', 'Focus axes', 'Source', 'Scale'];
  const A = [H, ['Self-Instruct', '2022', 'Synthetic', 'Source · Range', 'GPT3 from 175 seeds', '52,445 instr. · 82,439 instances'],
    ['LIMA', '2023', 'Curated', 'Reply', 'Stack Exchange · wikiHow · authors', '1,000'],
    ['UltraChat', '2023', 'Synthetic', 'Turns · Range', 'Two ChatGPTs (user · assistant)', '1,468,352 dialogues'],
    ['WildChat', '2024', 'Real logs', 'Source · Leak', 'Opt-in ChatGPT users', '1,039,785 released'],
    ['Magpie', '2024', 'Synthetic', 'Range', 'Llama-3-Instruct, template only', '4M generated · 300K'],
    ['PersonaHub', '2024', 'Synthetic', 'Range', 'Personas from web text', '1B personas · 1.07M math']];
  slides.push({ part: 'p5', sub: 'Summary ① 2022–2024', short: 'Summary ①', cues: [],
    title: 'The synthetic branch widened by changing devices;\n**real logs countered on source · leaks**',
    foot: foot('Scales are the papers’ own figures.'),
    body: table(120, 352, cols, A, 72, 19, (i, j) => j === 3 && i > 0, .2) });
  const Bt = [H, ['Tulu 3', '2024', 'mix', 'Open · Leak', 'WildChat · persona synth · open data', 'SFT 939,344'],
    ['SmolTalk', '2025', 'mix', 'Turns · Open', '405B MagPie-Ultra + Smol trio', '~1.1M'],
    ['Infinity Instruct', '2025', 'mix', 'Reply · Range', '100M+ open pool, selected · evolved', 'base 7.4M · chat 1.5M'],
    ['Olmo 3 (Dolci)', '2025', 'mix', 'Reply · Open', 'WildChat etc. + GPT-4.1 replies', 'Instruct SFT 2,152,112'],
    ['Nemotron 3 Nano', '2025', 'mix', 'Turns · Reply', 'LMSYS · WildChat + 3 teachers', 'SFT 18M+ (chat n/a)']];
  slides.push({ part: 'p5', sub: 'Summary ② Open mix · regeneration', short: 'Summary ②', cues: [],
    title: 'The open-mix branch mixed sources, then changed\n**response teachers and dialogue structure**',
    foot: foot('Scales are the figures in each paper · dataset card. Tulu 3, 2024, arXiv:2411.15124 §1 · §3.1.1 · §3.1.2 · §4.1.1 · §8.2 · §8.3.'),
    body: table(120, 352, cols, Bt, 66, 19, (i, j) => j === 3 && i > 0, .2)
      + cardS({ x: 120, y: 790, w: 1680, h: 150, d: .5, head: 'Tulu 3 (its paper slides are in deck 17)' },
        inner(30, 78, 1620, 18, '<b>①</b> Open recipes were outdated, ShareGPT’s provenance unclear, real logs overlapped evals, and synthesis fell into mode collapse <b>⑤</b> avg 2.4 turns · old replies from strong models kept · open judges pick the best reply poorly', 'b5')) });
}
{
  const rows = [['Model', 'Chat SFT data', 'Prompts', 'Responses', 'Scale'],
    ['Olmo 3 Instruct', 'Dolci-Instruct-SFT', 'WildChat · OpenAssistant · FLAN v2', 'GPT-4.1', 'WildChat 302,406 / 2,152,112'],
    ['Olmo 3 Think', 'Dolci-Think-SFT', 'WildChat · OpenAssistant', 'DeepSeek R1 trace', 'WildChat 83,054 (7B)'],
    ['SmolLM2', 'SmolTalk', 'MagPie-Ultra · OpenHermes2.5', 'Llama-3.1-405B etc.', '~1.1M'],
    ['SmolLM3', 'SmolTalk2', '10 think · 15 no_think datasets', 'varies by dataset', '~1.5M + 1.9M rows'],
    ['Nemotron 3 Nano', 'General Chat', 'LMSYS · WildChat', 'GPT-OSS-120B · Qwen3-235B', 'not disclosed'],
    ['Nemotron 3 Ultra · 3.5 Lightning', 'part of IF-Chat-v3', 'lmarena · LMSYS · WildChat', 'GLM-5 + GenRM selection', 'chat 637K (card)']];
  slides.push({ part: 'p5', sub: 'Adoption, Dec 2026', short: 'Adoption',
    title: 'Open recipes use real user prompts\n**with latest-teacher responses**',
    cues: [cue('Closed recipes', 'Qwen3 · DeepSeek · Kimi · GLM · MiniMax do not release chat SFT data, so they are left out')],
    foot: foot('Green = real user prompts. Olmo 3, 2025, arXiv:2512.13961 Table 17 · Table 30 · ' + ref('Dolci-Instruct-SFT', 'https://huggingface.co/datasets/allenai/Dolci-Instruct-SFT') + ' · ' + ref('Dolci-Think-SFT-7B', 'https://huggingface.co/datasets/allenai/Dolci-Think-SFT-7B') + ' cards · ' + ref('smoltalk', 'https://huggingface.co/datasets/HuggingFaceTB/smoltalk') + ' · ' + ref('smoltalk2', 'https://huggingface.co/datasets/HuggingFaceTB/smoltalk2') + ' cards · Nemotron 3 Nano §3.1.2 · ' + ref('Nemotron-SFT-Instruction-Following-Chat-v3', 'https://huggingface.co/datasets/nvidia/Nemotron-SFT-Instruction-Following-Chat-v3') + ' card.'),
    body: table(120, 352, [330, 270, 430, 310, 340], rows, 66, 19, (i, j) => j === 2 && i !== 3 && i !== 4, .2)
      + inner(120, 896, 1680, 20, '<b class="g">So,</b> today, use WildChat · LMSYS prompts and regenerate responses with the strongest available teacher, picking among several', 'b5') });
}
/* 남은 문제: 2026 후보는 ①과 ②만 한 줄씩 */
{
  const two = (o) => slides.push({ part: 'p5', sub: o.sub, short: o.short, title: o.title, cues: [], foot: foot(o.foot),
    body: o.C.map((c, i) => cardS({ x: 120 + i * 850, y: 352, w: 830, h: 588, d: .2 + i * .15, cls: i ? 'gl' : '', head: c[0] },
      inner(40, 86, 750, 18, '① Where it was stuck', 'b8 m') + inner(40, 118, 750, 20, c[1], 'b5') + sep(300)
      + inner(40, 320, 750, 18, '② Key insight', 'b8 g') + inner(40, 352, 750, 20, c[2], 'b5'))).join('') });
  two({ sub: 'Open problems ① Response selection and dialogue growth', short: 'Open: selection',
    title: 'One open problem is picking responses well\nand **growing dialogues realistically**',
    foot: ref('nvidia/Nemotron-SFT-Instruction-Following-Chat-v3 dataset card', 'https://huggingface.co/datasets/nvidia/Nemotron-SFT-Instruction-Following-Chat-v3') + ' · PersonaForge: Realistic Multi-Turn User Simulation for Agentic Systems, 2026, arXiv:2608.28378 Abstract · §1.',
    C: [['IF-Chat-v3 (2026, dataset card)', 'The card states no earlier-data limits and aims to strengthen multi-turn · open-ended chat. Tulu 3 noted open judges pick the best among candidates poorly', 'Samples several GLM-5 replies to real user prompts, GenRM picks the best, and multi-turn extension context uses a random reply, not the judged best'],
      ['PersonaForge (2026-08)', 'Existing training data and benchmarks assume complete single-turn queries, yet 75.9% of 16K real sessions are multi-turn', 'Builds multi-turn training data with a user simulator calibrated on real user statistics to control behavior']] });
  two({ sub: 'Open problems ② User style and behavior', short: 'Open: users',
    title: 'Another is capturing real users’\n**style and behavior in data**',
    foot: 'PersonaFactory: Stylistic User Prompt Augmentation with Synthetic Persona Bank, 2026, arXiv:2611.34785 Abstract · Vela: User Behavior as Supervision Sparks LLM Intelligence, 2026, arXiv:2610.14709 Abstract.',
    C: [['PersonaFactory (2026-11)', 'Model-written synthetic user prompts are monolingual with flat style', 'Keeps the request but rewrites user turns to a synthetic persona’s tone · typing habits · language behavior, then remakes replies (85 languages)'],
      ['Vela (2026-10)', 'Static text and synthetic data miss how user behavior changes over time', 'Turns real user behavior logs from a large social platform into trainable tasks and trajectories (trajectories by a teacher model)']] });
  two({ sub: 'Open problems ③ Response decoding and mix quality', short: 'Open: quality',
    title: 'The last is how to make responses\nand **how to measure mix quality**',
    foot: 'Synthesizing Instruction-Tuning Datasets with Contrastive Decoding (CoDIT), 2026, arXiv:2604.13538 Abstract · Fixing It in Post (TuluTalk), 2025, arXiv:2506.06522 v3 Abstract · §1.',
    C: [['CoDIT (2026-04)', 'Replies from strong models mix pretraining world knowledge with instruction-following skill', 'Makes replies by contrastive decoding with the post-trained model as expert and its pretrained checkpoint as amateur'],
      ['TuluTalk (2025-06)', 'No study systematically compares open post-training mixes side by side, so what sets quality is unknown', 'Compares the Tulu 3 mix and SmolTalk with Magpie annotations and filters into TuluTalk, 14% smaller than Tulu and 23% than SmolTalk']] });
}

/* ---------- 마무리 ---------- */
slides.push({ part: 'end', plain: true, title: 'End', short: 'End', cues: [],
  body: el({ cls: 'end-t' }, 'End') });

/* 데이터 장마다 오른쪽 위에 축 띠를 붙인다 */
slides.forEach((sl) => { if (sl.ax) { sl.body += axBand(sl.ax); delete sl.ax; } });

window.DECK = { parts: PARTS, slides };
