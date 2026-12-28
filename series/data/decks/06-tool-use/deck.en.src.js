/* Tool Use deck.
 * 이 파일이 원본이고 deck.js는 저장소 루트의 tools/texify.mjs가 만든다.
 * 데이터마다 "변화 장"과 "구축 장"을 두고, 두 장의 오른쪽 위에 6칸 축 띠(출처 · 검증 · 구조 · 환경 · 다양성 · 실패)를 붙여 깊게 판 축을 초록으로 칠한다.
 * 논문마다 첫 장 위쪽에 ① 막힌 점 · ② 핵심 통찰, 마지막 장에 ④ 근거와 ⑤ 남은 한계를 둔다.
 * 계보도의 갈래 색: 출발점 회색, SFT 데이터 갈래 초록, 환경 갈래 파랑. */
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
  { id: 'p3', tag: 'PART 3', name: 'SFT data' },
  { id: 'p4', tag: 'PART 4', name: 'Envs' },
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
/* 세로 막대 묶음: R = [라벨, 값, 색, 값 글자, 강조]. base 아래는 자른다. by는 막대 바닥선 */
const vbars = (R, base, k, x0, gap, bw, by) => { by = by || 380; return R.map((r, i) => { const x = x0 + i * gap, y = by - (r[1] - base) * k;
  return '<rect x="' + x + '" y="' + y.toFixed(1) + '" width="' + bw + '" height="' + (by - y).toFixed(1) + '" rx="6" style="fill:' + r[2] + '"/>'
    + T(x + bw / 2, y - 14, r[3], { z: 21, b: 800, c: r[4] || 'ink' }) + T(x + bw / 2, by + 34, r[0], { z: 18, b: 700, c: r[4] || 'ink' }); }).join('') + L(x0 - 20, by + 1, x0 + (R.length - 1) * gap + bw + 20, by + 1); };

/* ---------- 이 deck의 부품 ---------- */
/* 샘플 상자: 데이터 한 건을 담는 둥근 상자. tag는 머리 라벨, on이면 초록 테두리 */
const sbox = (x, y, w, h, tag, html, on) => '<div class="abs" style="left:' + x + 'px;top:' + y + 'px;width:' + w + 'px;height:' + h + 'px;border-radius:14px;background:var(--soft);border:2px solid ' + (on ? 'var(--g)' : 'var(--soft2)') + '">'
  + inner(22, 14, w - 44, 19, tag, on ? 'b8 g' : 'b8 m') + html + '</div>';
/* 논문 서사 박자 판: 라벨(① 막힌 점 등)과 본문 */
const beat = (x, y, w, h, lab, html, d) => cardS({ x, y, w, h, d }, inner(30, 16, w - 60, 18, lab, 'b8 g') + inner(30, 48, w - 60, 19, html, 'b5'));
/* 아래쪽 띠: 라벨(⑤ 남은 한계 또는 단서) 본문과 "그래서 무엇" 한 줄 */
const tailN = (y, h, lab, lim, so, sy) => cardS({ x: 120, y, w: 1680, h, d: .5 }, inner(30, 16, 1620, 18, lab, 'b8 m') + inner(30, 46, 1620, 19, lim, 'b5')
  + inner(30, sy || h - 48, 1620, 19, '<b class="g">So,</b> ' + so, 'b5'));
const tail5 = (lim, so, lab) => tailN(768, 172, lab || '⑤ Remaining limits', lim, so);
/* 원문에 한계 절이 없어 논문 수치에서 단서를 뽑은 ⑤의 라벨 */
const NOLIM = '⑤ Remaining limits (no limitations section · caveats from the paper’s numbers)';
/* 변화 장: 위쪽 띠에 ①②, 아래에 왼쪽 앞 데이터의 샘플 · 가운데 바뀐 것 하나 · 오른쪽 이 데이터의 샘플을 같은 가로선에 둔다.
 * 단계 0: ①② 띠와 앞 샘플, 1: 바뀐 것, 2: 새 샘플 */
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
  real: [0, 236, 128, 44, 'real APIs', [2, 3, 4], 0, 'Source'], synth: [0, 380, 128, 44, 'synth. tools', [3], 0],
  task: [170, 308, 128, 44, 'task gen.', [2, 3, 4], 0, 'Mix'], turn: [320, 308, 128, 44, 'multi-turn', [3], 1, 'Struct'], exec: [470, 308, 128, 44, 'tool exec.', [3, 4], 0, 'Env'], verify: [620, 308, 128, 44, 'call check', [3, 4], 0, 'Verify'],
  traj: [794, 178, 128, 44, 'trajectory', [2, 4], 0], tfilt: [944, 178, 128, 44, 'traj. filter', [3], 1], sft: [1094, 178, 128, 44, 'SFT train', null, 0],
  rlenv: [794, 438, 128, 44, 'reward env', [4], 0], rl: [944, 438, 128, 44, 'RL train', null, 0] };
/* r = 0: [PART 번호, 이름, 바꾼 칸], r = PART 번호: [데이터, 가리키는 칸, 바꾼 것] */
const PNOTES = {
  0: [[2, 'PART 2 Origin', 'real API calls, DFS search'], [3, 'PART 3 SFT data', 'filters, synth. tools, multi-turn, MCP'], [4, 'PART 4 Environments', 'verifiers, code envs, stateful sims']],
  2: [['ToolBench', ['real', 'task', 'traj'], 'RapidAPI calls, ChatGPT tasks, DFS']],
  3: [['APIGen', ['verify'], 'format · execution · semantic filters'], ['ToolACE', ['synth', 'task'], 'real + self-evolved synthetic APIs'], ['APIGen-MT', ['verify', 'turn'], 'verified blueprints, simulated users'],
    ['Kimi K2', ['synth', 'exec'], 'MCP specs + synth. tools, simulated'], ['TOUCAN', ['real', 'turn', 'exec', 'tfilt'], 'real MCP servers, multi-turn']],
  4: [['DeepSeek-V3.2', ['task', 'verify', 'rlenv'], 'synth. DB · tools · verifiers for RL'], ['Agent World Model', ['exec', 'rlenv'], 'code envs on SQL DBs for RL'],
    ['SimSAT', ['exec', 'traj'], 'stateful LLM simulator trajectories'], ['ToolSpace', ['real', 'task', 'rlenv'], 'tool combos and tasks from traces']] };
/* 고정 선: 공통 경로에서 SFT · RL로 갈린다. 이 도메인의 데이터에는 앞 칸으로 돌아가는 고리가 없다 */
const PWIRES = (() => { const ar = (x1, y1, x2, y2) => AR(x1, y1, x2, y2, 'var(--mute)', 2), ln = (x1, y1, x2, y2) => L(x1, y1, x2, y2, 'stroke:var(--mute);stroke-width:2');
  return B(-20, 110, 1270, 480, 'var(--line)', 'var(--soft)', 20) + T(0, 140, 'How one task becomes training data', { a: 'start', z: 17, b: 700, c: 'mute' })
    + ln(128, 258, 146, 258) + ln(128, 402, 146, 402) + ln(146, 258, 146, 402) + ar(146, 330, 169, 330)
    + [[298, 319], [448, 469], [598, 619]].map(([a, b]) => ar(a, 330, b, 330)).join('')
    + ln(748, 330, 770, 330) + ln(770, 200, 770, 460) + ar(770, 200, 793, 200) + ar(770, 460, 793, 460)
    + ar(922, 200, 943, 200) + ar(1072, 200, 1093, 200) + ar(922, 460, 943, 460); })();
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
/* 축 띠: 6칸 중 on에 든 칸만 초록 */
const AX = ['Source', 'Verify', 'Struct', 'Env', 'Mix', 'Fail'];
const AXN = ['Tool source', 'Answer verification', 'Interaction structure', 'Environment', 'Diversity · composition', 'Difficulty · failure paths'];
const axStrip = (x, y, on, cw) => { cw = cw || 68; return AX.map((a, i) => { const hi = on.indexOf(i) >= 0;
  return B(x + i * (cw + 4), y, cw, 44, hi ? NEW : 'var(--soft2)', hi ? NEW : 'var(--soft)', 6) + T(x + i * (cw + 4) + cw / 2, y + 29, a, { z: 18, b: hi ? 800 : 600, c: hi ? 'bg' : 'mute' }); }).join(''); };
const axBand = (on) => svg(1368, 214, 432, 92, G(.5, T(0, 20, 'Focus axes', { a: 'start', z: 18, b: 700, c: 'mute' }) + axStrip(0, 34, on)));
/* 구축 장의 흐름 상자열: 세로로 쌓고 화살표로 잇는다. items: [제목, 설명, 강조('skip'이면 흐린 점선)] */
const flow = (x, y, w, items, gap) => { gap = gap || 96; return items.map((it, i) => { const yy = y + i * gap;
  return B(x, yy, w, gap - 30, it[2] === 'skip' ? 'var(--soft2)' : it[2] ? NEW : 'var(--soft2)', it[2] && it[2] !== 'skip' ? 'var(--gs)' : 'var(--soft)', 8, it[2] === 'skip')
    + T(x + 20, yy + (it[1] ? 28 : (gap - 30) / 2 + 7), it[0], { a: 'start', z: 20, b: 800, c: it[2] === 'skip' ? 'mute' : it[2] ? 'g' : 'ink' })
    + (it[1] ? T(x + 20, yy + 54, it[1], { a: 'start', z: 18, b: 500, c: 'mute' }) : '')
    + (i < items.length - 1 ? AR(x + w / 2, yy + gap - 30, x + w / 2, yy + gap, 'var(--mute)', 2.5) : ''); }).join(''); };
/* 두 줄 흐름 상자열: 상자 높이 gap-20, 제목 19px와 설명 18px. items는 flow와 같다 */
const flowC = (x, y, w, items, gap) => items.map((it, i) => { const yy = y + i * gap, hb = gap - 20, on = it[2] && it[2] !== 'skip';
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

const sep = (y) => '<div class="abs" style="left:30px;right:30px;top:' + y + 'px;border-top:1.5px solid var(--line)"></div>';

const P = {
  tb: ['ToolLLM: Facilitating Large Language Models to Master 16000+ Real-world APIs', 2023, '2307.16789'],
  ag: ['APIGen: Automated Pipeline for Generating Verifiable and Diverse Function-Calling Datasets', 2024, '2406.18518'],
  ta: ['ToolACE: Winning the Points of LLM Function Calling', 2024, '2409.00920'],
  mt: ['APIGen-MT: Agentic Pipeline for Multi-Turn Data Generation via Simulated Agent-Human Interplay', 2025, '2504.03601'],
  k2: ['Kimi K2: Open Agentic Intelligence', 2025, '2507.20534'],
  tc: ['TOUCAN: Synthesizing 1.5M Tool-Agentic Data from Real-World MCP Environments', 2025, '2510.01179'],
  ds: ['DeepSeek-V3.2: Pushing the Frontier of Open Large Language Models', 2025, '2512.02556'],
  aw: ['Agent World Model: Infinity Synthetic Environments for Agentic Reinforcement Learning', 2026, '2602.10090'],
  sg: ['Simulate to Generalize: Scaling Stateful Supervision for API-calling Agents using LLM World Models', 2026, '2607.16900v3'],
  ts: ['ToolSpace: Scaling Tool-Centric Environment Synthesis for Long-Horizon Agents', 2026, '2611.05036v1 (withdrawn by the authors in v2, 2026-12, for calculation errors)'],
};
const pp = (k) => paper.apply(null, P[k]);
/* 이 deck의 장난감 예시: 항공권 변경 요청. 동기 장과 변화 장의 샘플이 모두 이 예시를 쓴다 */
const REQ = '"Move booking R123 to KE903 tomorrow afternoon"';

/* ---------- 표지 ---------- */
slides.push({ part: 'cover', plain: true, title: 'Tool Use', short: 'Cover', cues: [],
  body: el({ cls: 'cover-green', rel: true, k: 'wipe' }) + coverBlocks()
    + el({ cls: 'cover-meta', d: .5 }, '2026-12')
    + el({ tag: 'h1', cls: 'cover-title', d: .45, style: 'top:360px;font-size:104px;line-height:1.15' }, 'Tool Use')
    + el({ x: 128, y: 700, d: .8, cls: 'b7', style: 'font-size:30px;color:var(--k)' }, 'From ToolBench to execution-grounded env synthesis · 10 key datasets') });

/* ---------- PART 1 개요 ---------- */
{
  const K = [['SFT data · 2023–2025', 'Verified static trajectories', 'builds <b class="g">calls and dialogues</b> filtered by execution, rules and LLMs', [['ToolBench', 'real APIs · LLM labels'], ['APIGen · ToolACE', 'built-in checks'], ['APIGen-MT', 'simulated users']]],
    ['Real MCP · 2025', 'Scaling with real MCP tools', 'builds trajectories from <b class="g">MCP servers</b> on GitHub and registries', [['Kimi K2', 'real MCP + synth tools'], ['TOUCAN', '1.5M real-run trajs']]],
    ['Env branch · 2025-12 – 2026', 'Synthesizing environments', 'builds DBs, tool code and <b class="bl">verifier functions</b> for RL', [['DeepSeek-V3.2', 'verification functions'], ['Agent World Model', '1,000 SQL DB envs'], ['ToolSpace · SimSAT', 'run traces · world model']]]];
  slides.push({ part: 'p1', sub: 'Conclusion', title: 'Tool-use data moved from static trajectories\nto **executable environments**', short: 'Conclusion',
    cues: [cue('Scope', 'Repository patches are in deck 04, shell in 05, search in 07, GUI in 08, and domain mixing in 17')],
    body: K.map((k, i) => cardS({ x: 120 + i * 570, y: 352, w: 540, h: 424, d: .2 + i * .12, cls: i ? 'gl' : '', head: k[0] },
      inner(30, 90, 480, 26, k[1], 'b8') + inner(30, 134, 480, 20, k[2], 'b5')
      + sep(206) + k[3].map((m, j) => inner(30, 222 + j * 56, 250, 19, m[0], 'b7') + inner(290, 222 + j * 56, 230, 19, m[1], 'b7 m')).join(''))).join('')
      + cardS({ x: 120, y: 796, w: 1680, h: 144, d: .6, cls: 'gl', head: 'Standard as of Dec 2026' },
        inner(40, 80, 1600, 22, 'RL on code-based synthetic environments with DB state and program verifiers, preceded by SFT trajectories drawn from the same environments', 'b5')) });
}
/* 동기 ① 과제 단위 */
{
  const col = (x, d, head, codeL, note, hi) => cardS({ x, y: 352, w: 405, h: 420, d, cls: hi ? 'gl' : '', head },
    code(20, 84, 365, codeL, 18) + inner(24, 330, 357, 19, note, hi ? 'b8 g' : 'b5 m'));
  slides.push({ part: 'p1', sub: 'Why it is hard ① task unit', short: 'Why: task unit',
    title: 'The tool-use task grew from one call to\n**a policy-bound dialogue that edits a DB**',
    cues: [cue('Later slides', 'Single calls: ToolBench · APIGen; multiple turns: APIGen-MT; DB state: DeepSeek-V3.2 · AWM')],
    foot: foot('Booking number, flight, function names and policy are illustrative. All motivation and what-changed slides in this deck use this flight-change example.'),
    body: col(120, .2, 'Single call', ['user: "Move booking R123', sp + 'to KE903 tomorrow pm"', '', 'change_flight(', sp + 'res="R123",', sp + 'flight="KE903")'], 'The answer is one call')
      + col(545, .3, 'Multi-step calls', ['get_reservation("R123")', '→ KE901, economy', 'search_flights(date="tomorrow")', '→ KE903 · KE905', 'change_flight("R123", "KE903")'], 'One call’s result feeds the next')
      + col(970, .4, 'Multi-turn with a user', ['user: change my flight', 'agent: your booking number?', 'user: R123', 'agent: pm: KE903 · KE905', 'user: KE903 please'], 'Gathers needed info by dialogue')
      + col(1395, .5, 'DB state and policy', ['policy: fee if < 24h to departure', 'reservations.R123.flight', sp + 'KE901 → KE903', 'payments += fee', 'refuse policy-violating asks'], 'The final DB state is the answer', true) });
}
/* 동기 ② 정답 판정 */
{
  const rows = [['Verdict', 'What it checks', 'What it misses (call change_flight("R123", "KE903"))', 'Used by'],
    ['Format check', 'function name · arg types', 'passes even with the wrong flight KE905', 'APIGen stage 1'],
    ['Real execution', 'a response, no error', 'succeeds even for the wrong flight; real changes are hard to undo', 'APIGen · TOUCAN'],
    ['LLM judge', 'fits intent · rubric', 'judge errs or misses state such as the fee', 'ToolACE · Kimi K2'],
    ['DB state diff', 'final DB = gold state', 'needs a solution for the gold state; ignores dialogue quality', '<span class="bl">DeepSeek-V3.2 · AWM</span>']];
  slides.push({ part: 'p1', sub: 'Why it is hard ② verdicts', short: 'Why: verdicts',
    title: 'Each verdict misses something different,\nso **verdicts moved to program checks**',
    cues: [cue('Later slides', 'AWM adds an LLM judge to the DB state diff to separate out errors in the environment itself')],
    foot: foot('Examples of misses are illustrative.'),
    body: table(120, 352, [220, 330, 760, 330], rows, 108, 20, (i, j) => j === 0 && i === 4, .2) });
}
/* 동기 ③ 도구 출처 */
{
  const c3 = (x, d, head, good, bad, who, cls) => cardS({ x, y: 352, w: 540, h: 460, d, cls, head },
    inner(30, 84, 480, 19, 'Gain', 'b7 m') + inner(30, 118, 480, 21, good, 'b8 g')
    + inner(30, 196, 480, 19, 'Cost', 'b7 m') + inner(30, 230, 480, 21, bad, 'b8 am')
    + sep(340) + inner(30, 364, 480, 19, who, 'b5'));
  slides.push({ part: 'p1', sub: 'Why it is hard ③ tool source', short: 'Why: tool source',
    title: 'Where tools come from trades off\n**realism against scale and stability**',
    cues: [cue('Later slides', 'ToolSpace mines compositions from real execution logs and moves only state-changing tools into a code DB')],
    body: c3(120, .2, 'Real APIs · MCP servers', 'Real response formats and errors', 'Responses change, auth is needed, and state-changing calls are risky', 'ToolBench · APIGen · Kimi K2 · TOUCAN', '')
      + c3(690, .32, 'LLM-synthesized specs', 'Any number of domains and APIs', 'Not executable: an LLM invents responses and judges correctness', 'ToolACE · Simulate to Generalize', '')
      + c3(1260, .44, 'Synthetic tools in code', 'Resettable DB state and program checks', 'Generated code contains bugs', 'DeepSeek-V3.2 · Agent World Model', 'gl') });
}
/* 계보도: 행은 시기, 화살표 라벨은 앞 데이터의 남은 한계. "출처:"로 시작하는 라벨은 문제가 앞 데이터가 아닌 곳에서 왔음을 뜻하고,
 * 점선 화살표는 한계 계승이 아닌 관계(같은 방향 · 원천 · 대조)다 */
{
  const W = 230, H = 50, CY = 590;
  const RY = [0, 140, 300, 460];
  const RL = ['2023', '2024', '2025', '2026'];
  const ST = { o: ['var(--soft2)', 'var(--soft)'], s: [NEW, 'var(--gs)'], r: [BLUE, 'var(--bs)'], c: ['var(--soft2)', 'none'] };
  const N = {}, nd = (id, x, y, name, sub, k, dash) => { N[id] = { x, y }; return B(x, y, W, H, ST[k][0], ST[k][1], 10, dash) + T(x + W / 2, y + 22, name, { z: 19, b: 800 }) + T(x + W / 2, y + 43, sub, { z: 16, b: 500, c: 'mute' }); };
  let s = RL.map((r, i) => T(0, RY[i] + 31, r, { a: 'start', z: 17, b: 700, c: 'mute' })).join('') + T(0, CY + 31, '2026 cand.', { a: 'start', z: 17, b: 700, c: 'mute' });
  s += [['TB', 130, RY[0], 'ToolBench', 'real APIs · LLM labels', 'o'],
    ['AG', 130, RY[1], 'APIGen', '3-stage verification', 's'], ['TA', 540, RY[1], 'ToolACE', 'real + synthetic API pool', 's'],
    ['MT', 130, RY[2], 'APIGen-MT', 'simulated users', 's'], ['K2', 540, RY[2], 'Kimi K2', 'MCP specs + simulator', 's'], ['TC', 860, RY[2], 'TOUCAN', 'real MCP run trajectories', 's'], ['DS', 1180, RY[2], 'DeepSeek-V3.2', 'verifier functions', 'r'],
    ['TS', 860, RY[3], 'ToolSpace', 'envs from run traces', 'r'], ['AW', 1180, RY[3], 'Agent World Model', 'SQL DB code envs', 'r']].map((a) => nd.apply(null, a)).join('');
  s += nd('SG', 1450, RY[3], 'Simulate to Generalize', 'LLM world model', 'r', 1);
  s += [['Scaling Laws', 'tool · DB diversity'], ['EdgeGen', 'rule-violating tasks'], ['Trajectory2Gym', 'decision-level supervision'], ['TOUMAII', 'tool-calling preferences'], ['EnvOpt', 'closed-loop env evolution']]
    .map((c, i) => B(130 + i * 312, CY, 290, H, ST.c[0], ST.c[1], 10, 1) + T(275 + i * 312, CY + 22, c[0], { z: 19, b: 800, c: 'mute' }) + T(275 + i * 312, CY + 43, c[1], { z: 16, b: 500, c: 'mute' })).join('');
  s += T(1000, 176, 'Hammer (2024-10)', { a: 'start', z: 17, b: 500, c: 'mute' }) + T(1000, 204, 'AgentScaler (2025-09) · InfTool (2025-12)', { a: 'start', z: 17, b: 500, c: 'mute' });
  const E = (x1, y1, x2, y2, c) => AR(x1, y1, x2, y2, c, 2.5);
  /* 점선 화살표 */
  const ED = (x1, y1, x2, y2, c) => { const a = Math.atan2(y2 - y1, x2 - x1), q = (t, r) => (x2 - r * Math.cos(a + t)).toFixed(1) + ',' + (y2 - r * Math.sin(a + t)).toFixed(1);
    return L(x1, y1, x2 - 8 * Math.cos(a), y2 - 8 * Math.sin(a), 'stroke:' + c + ';stroke-width:2.5;stroke-dasharray:7 5') + '<polygon points="' + x2 + ',' + y2 + ' ' + q(.45, 15) + ' ' + q(-.45, 15) + '" style="fill:' + c + '"/>'; };
  /* 화살표 라벨: 줄 배열을 20px 간격으로 쓴다 */
  const lab = (x, y, lines, a) => lines.map((t, i) => T(x, y + i * 20, t, { a, z: 16, b: 600 })).join('');
  const e = E(245, 52, 245, 138, NEW) + lab(262, 84, ['pass criterion is not execution ·', 'most prior data unverified'], 'start')
    + E(362, 165, 538, 165, NEW) + lab(450, 204, ['APIs from 21 categories ·', 'single turn'], 'middle')
    + E(245, 192, 245, 298, NEW) + lab(262, 252, ['single turn only ·', 'multi-turn left for later'], 'start')
    + ED(655, 192, 655, 298, 'var(--mute)') + lab(672, 236, ['same direction: spec evolution', 'source: external · real-env cost'], 'start')
    + E(772, 325, 858, 325, NEW) + lab(815, 384, ['simulated tool runs ·', 'data closed'], 'middle')
    + lab(1295, 262, ['source: external ·', 'open models’ agent gap'], 'middle')
    + ED(975, 352, 975, 458, 'var(--mute)') + lab(990, 400, ['source data: real MCP', 'run traces 1.5M'], 'start')
    + E(1295, 352, 1295, 458, BLUE) + lab(1310, 396, ['pipeline and envs closed', '(noted by AWM)'], 'start')
    + E(1178, 485, 1092, 485, BLUE) + lab(1135, 538, ['scenario → DB → tools ·', 'tasks within one env'], 'middle')
    + ED(1412, 485, 1448, 485, BLUE) + lab(1680, 538, ['contrast: per-app build · state cost', 'paper does not cite AWM'], 'end');
  const LG = [['o', 'Origin'], ['s', 'SFT data branch'], ['r', 'Env branch'], ['c', '2026 candidates']];
  const lg = LG.map((g, i) => { const x = (i % 2) * 210, y = Math.floor(i / 2) * 36; return B(x, y, 28, 24, ST[g[0]][0], ST[g[0]][1], 6, g[0] === 'c') + T(x + 38, y + 19, g[1], { a: 'start', z: 17, b: 600 }); }).join('')
    + T(0, 91, 'Gray text: data without a slide', { a: 'start', z: 17, b: 600, c: 'mute' });
  slides.push({ part: 'p1', sub: 'Lineage map', title: 'The SFT data branch grew to real MCP,\nthen **the env branch** split off', short: 'Lineage map',
    cues: [cue('How to read', 'Labels are the previous data’s remaining limits, "source:" marks problems from outside, and dashed lines are relations that do not pass on a limit')],
    body: svg(1340, 196, 460, 110, G(.1, lg)) + svg(120, 330, 1680, 660, G(.15, s) + G(.3, e)) });
}
/* 차별점 축 */
{
  const axCard = (x, w, i, def, ex, rival, d) => cardS({ x, y: 352, w, h: 588, d, head: AXN[i] },
    sv(30, 84, w - 60, 50, axStrip(0, 0, [i], 76)) + inner(30, 146, w - 60, 21, def, 'b7')
    + '<div class="abs" style="left:30px;right:30px;top:216px;height:206px;border-radius:12px;background:var(--soft)"></div>' + inner(52, 232, w - 104, 19, ex, 'b5')
    + inner(30, 444, w - 60, 19, rival, 'b5 m'));
  slides.push({ part: 'p1', sub: 'Axes ① tools and verdicts', short: 'Axes: source · verify · struct',
    title: 'The first three axes: tool source,\nanswer verification, **interaction structure**',
    cues: [cue('Reading the axis band', 'The six-cell band at the top right of data slides shows the six axes on this and the next slide, with only the axes that dataset pushed in green')],
    body: axCard(120, 540, 0, 'Are tools real, specs, or code?', '<b>Real API · MCP</b>: RapidAPI · GitHub<br><b>Synthetic spec</b>: API docs an LLM wrote<br><b>Code</b>: functions running on a DB', 'Where they compete: realism vs scale and stability', .2)
      + axCard(690, 540, 1, 'What filters the answers?', 'Format check → real execution<br>→ LLM judge<br>→ DB state diff · verifier functions', 'Where they compete: how much LLM judgment is replaced by program checks', .32)
      + axCard(1260, 540, 2, 'One call, or a stateful dialogue?', 'Single call → multi-step calls<br>→ multi-turn with simulated users<br>→ DB state changes and policy compliance', 'Where they compete: how well tau-bench-style tasks are reproduced', .44) });
  slides.push({ part: 'p1', sub: 'Axes ② environments and scope', short: 'Axes: env · mix · fail',
    title: 'The last three axes: environments,\ndiversity · composition, **failure paths**',
    cues: [],
    body: axCard(120, 540, 3, 'Static trajectories, or resettable envs?', '<b>SFT data</b>: fixed trajectories<br><b>RL environments</b>: ship DB, tools, tasks and rewards together', 'Where they compete: number of environments and per-env reliability (bug rate)', .2)
      + axCard(690, 540, 4, 'How broad are tools, domains and DBs?', 'API pool size<br>tool composition graph<br>domain · DB diversity', 'Where they compete: evidence that tool · DB diversity beats task count', .32)
      + axCard(1260, 540, 5, 'Only success paths?', 'Refusing irrelevant queries<br>rule-violating requests<br>error recovery', 'Where they compete: how many tasks lie off the happy path', .44) });
}

mapSlide(PMAPCFG, 'p1', 0, 'Tool-use datasets changed different pipeline cells,\nfrom **tool sources to execution and checks**', 'Pipeline map');

/* ---------- PART 2 출발점 ---------- */
mapSlide(PMAPCFG, 'p2', 2, 'ToolBench set the base path with\n**real API calls and DFS search**', 'Origin map');
/* 논문마다 첫 장(변화 장)의 위쪽 띠에 ① 막힌 점과 ② 핵심 통찰, 마지막 장에 ④ 근거(조건 포함)와 ⑤ 남은 한계를 둔다 */
chg({ part: 'p2', sub: 'ToolBench: what changed', short: 'ToolBench change', ax: [0, 4],
  title: 'ToolBench replaced API data without real responses\nwith **real API calls and DFS search**',
  why: 'Instruction tuning did not cover tool use, so Vicuna and Alpaca have a pass rate of 0 even with tuned prompts. Prior data had zero real calls (APIBench · ToolAlpaca) or only 53 APIs (API-Bank), and was tied to single tools',
  key: 'ReACT explores in one direction, so even GPT-4 often fails to find a valid path. Widening the search with a DFS decision tree that can backtrack on real API responses yields paths',
  head: 'How to teach open models to use real APIs?',
  left: ['Prior data: APIBench · ToolAlpaca · API-Bank', ln(22, 60, 640, 20, '<b>API</b>: specs only (0 real calls) or just 53 APIs', 'b5') + ln(22, 112, 640, 20, '<b>Tools</b>: one tool per instruction', 'b5')
    + ln(22, 196, 640, 21, 'no responses from real services like flight changes', 'b8 am')],
  op: 'RapidAPI collection + ChatGPT instructions + DFS tree search', metric: 'pass rate, ChatGPT annot.', B: [44.5, '44.5% (ReACT@N)'], A: [63.8, '63.8% (DFSDT)'], keep: 'ChatGPT · same cost · ToolEval judge', labs: ['Before', 'After', 'Changed', 'Held fixed'], labs5: ['① Where it was stuck', '② Key insight'],
  right: ['ToolBench instance', ln(22, 60, 660, 19, '<b>API</b>: RapidAPI flight · travel categories', 'b5') + ln(22, 104, 660, 19, '<b>Instruction</b>: ' + REQ, 'b5')
    + code(22, 160, 660, ['get_reservation → search_flights', '→ change_flight  (real API responses)'], 18)
    + ln(22, 274, 660, 20, 'expand paths with a DFS tree; keep "passed" ones', 'b8 g')],
  foot: foot(pp('tb') + ' Abstract · §1 Table 1 · §2.3 · §3.2 Table 4. The paper’s annotation stage does not state the "passed" criterion. Category and calls are illustrative. Bars: ReACT@N vs DFSDT (build slide), from 0.') });
{
  const bars = hbar(0, 10, 240, 560, 'ReACT@N', 44.5 / 70, '44.5%', 'var(--soft2)') + hbar(0, 80, 240, 560, 'DFSDT', 63.8 / 70, '63.8%', NEW, 1);
  slides.push({ part: 'p2', sub: 'ToolBench: build', short: 'ToolBench build', ax: [0, 4],
    title: 'ReACT missed paths, so DFS expanded them;\nat equal cost **44.5% rose to 63.8%**',
    cues: [],
    foot: foot(pp('tb') + ' §2 · §3.1 Table 3 · §3.2 Table 4. Pass rate is judged by ChatGPT-based ToolEval. Bars start at 0.'),
    body: flowCard([['collect APIs from RapidAPI Hub', '16,464 real REST APIs · 49 categories'], ['generate instructions with ChatGPT', 'single tool I1 · multi-tool I2 · I3'], ['search solution paths with DFSDT', 'expands many paths on real API responses', 1], ['126,486 instances', '469,585 real API calls', 1]])
      + proof(800, '④ Controlled comparison: ChatGPT, same cost, method differs', sv(40, 84, 920, 130, bars)
        + inner(40, 230, 920, 18, 'No controlled comparison for the data itself (no run training the same model on prior data). ToolLLaMA (DFSDT), trained from LLaMA-2 7B, averages pass 66.7% · win 60.0%, similar to the teacher ChatGPT-DFSDT (64.8% · 64.3%)', 'b5 m'))
      + tail5('RapidAPI APIs change over time, so no fixed gold path exists and evaluation relies on ChatGPT judging (ToolEval, 87.1% pass-rate agreement with humans). The "passed" criterion in annotation is not stated, and no step checks answers against execution results',
        'even with real API calls, answers must be filtered by execution results. APIGen on the next slide builds execution checks into generation', NOLIM) });
}

/* ---------- PART 3 SFT 데이터 ---------- */
mapSlide(PMAPCFG, 'p3', 3, 'The SFT-data branch added\n**verification, synthetic tools and multi-turn** in turn', 'SFT map');
chg({ part: 'p3', sub: 'APIGen: what changed', short: 'APIGen change', ax: [1],
  title: 'APIGen ran unverified synthetic calls through\n**3 checks: format, execution, meaning**',
  why: 'Existing function-calling data is mostly static and not rigorously verified, so it is noisy. The paper does not quantify the noise; its own pipeline’s pass rates of 34.42–84.15% by generator show many wrong calls remain without verification',
  key: 'Unlike chat data, a function-calling answer can be run against its API, so checking format → execution → semantics filters out all but correct answers',
  head: 'How to keep wrong calls out of training data?',
  left: ['Prior data in general: unverified', ln(22, 60, 640, 20, '<b>query</b>: ' + REQ, 'b5') + code(22, 110, 640, ['change_flight(res="R123", flight="KE905")'], 18)
    + ln(22, 206, 640, 21, 'a wrong flight number is not caught', 'b8 am')],
  op: '3-stage filter built into generation',
  right: ['One APIGen sample', code(22, 60, 660, ['change_flight(res="R123", flight="KE903")'], 18)
    + ln(22, 140, 660, 19, '<b>1 Format</b>: check function name · arg types', 'b5') + ln(22, 186, 660, 19, '<b>2 Execution</b>: call it; responds without error', 'b5') + ln(22, 232, 660, 19, '<b>3 Semantics</b>: LLM checks it answers the query', 'b5')
    + ln(22, 288, 660, 20, 'keep only query-answers passing all three', 'b8 g')],
  foot: foot(pp('ag') + ' §1 · §2 · §3.2 · §4.2 Table 1. Call contents are illustrative.') });
slides.push({ part: 'p3', sub: 'APIGen: build', short: 'APIGen build', ax: [1],
  title: 'Unverified calls led to 3-stage filtering;\n**adding rejects back lowers BFCL**',
  cues: [],
  foot: foot(pp('ag') + ' §3 · §5.2 Fig. 5 · Table 2 · §6. Released data: Salesforce/xlam-function-calling-60k.'),
  body: flowCard([['executable APIs in 21 categories', '3,673'], ['query-answers in 4 query styles', ''], ['format check → real execution → semantics', 'LLM matches response against query', 1], ['60,000 released', 'xlam-function-calling-60k', 1]])
    + proof(800, '④ Controlled comparison: stage 2 · 3 rejects added back', inner(40, 92, 920, 22, 'Adding them back <b class="g">lowers BFCL performance</b>, more so for the small model (1B)', 'b5')
      + inner(40, 150, 920, 18, 'Numbers are only in the paper’s Fig. 5; the text gives only the direction', 'b5 m')
      + stat(40, 220, 400, '85.65%', 'BFCL overall of xLAM-7B (FC)', true) + inner(470, 232, 450, 18, 'Headline result from training DeepSeek-Coder-7B-instruct-v1.5; 6th on the 2024-06-15 leaderboard', 'b5 m'))
    + tail5('It covers only REST APIs and Python functions, and the generation procedure implements only single-turn function calling. The authors plan to extend to multi-turn and complex agent–tool interactions',
      'use only execution-filtered calls for function-calling SFT. ToolACE and APIGen-MT take up the single-turn limit') });
chg({ part: 'p3', sub: 'ToolACE: what changed', short: 'ToolACE change', ax: [4, 1],
  title: 'ToolACE grew a public-API pool into\n**an evolving real + synthetic pool**',
  why: 'Real function-calling data is hard to collect and existing synthesis pipelines lack coverage and accuracy. Tasks built from public APIs alone are tied to zero-shot ability and single turns, missing dependent calls and multi-turn',
  key: 'API docs in pretraining corpora span many domains and functions, so an LLM can evolve specs to widen coverage; calls must strictly match the API definition’s format, so rules verify much of it without execution',
  head: 'How to reach domains missing from collected APIs?',
  left: ['APIGen: collected real APIs', ln(22, 60, 640, 20, '<b>API pool</b>: executable APIs in 21 categories', 'b5') + ln(22, 112, 640, 20, '<b>Flights</b>: used only if a collected API exists', 'b5')
    + ln(22, 196, 640, 21, 'uncollectable domains and dependent calls are missing', 'b8 am')],
  op: 'real APIs + self-evolved synthetic specs', metric: 'BFCL, same 8B · 25K', B: [40.51, '40.51 (xLAM)'], A: [58.19, '58.19'], keep: 'LLaMA-3.1-8B-Instruct · same 25,000 samples · BFCL overall', labs: ['Before', 'After', 'Changed', 'Held fixed'], labs5: ['① Where it was stuck', '② Key insight'],
  right: ['One spec from the ToolACE API pool', code(22, 60, 660, ['name: change_flight', 'params: res (string), flight (string)', 'returns: {status, fee}'], 18)
    + ln(22, 198, 660, 19, 'multiple agents write dialogues; an LLM simulates tool responses', 'b5')
    + ln(22, 268, 660, 20, 'dual check by rules and models; no real execution', 'b8 g')],
  foot: foot(pp('ta') + ' Abstract · §1 · §2.1 · §2.2.1 · §2.3 · Appendix E.1 Table 6. Spec contents are illustrative. Bars: same values as the build slide (ToolLLM data 24.90). Bars start at 0.') });
{
  const bars = hbar(0, 0, 230, 560, 'ToolLLM data', 24.90 / 65, '24.90', 'var(--soft2)') + hbar(0, 56, 230, 560, 'xLAM (APIGen) data', 40.51 / 65, '40.51', 'var(--soft2)') + hbar(0, 112, 230, 560, 'ToolACE data', 58.19 / 65, '58.19', NEW, 1);
  slides.push({ part: 'p3', sub: 'ToolACE: build', short: 'ToolACE build', ax: [4, 1],
    title: 'Public APIs were narrow, so specs were evolved;\nat equal size **40.5 rose to 58.2**',
    cues: [],
    foot: foot(pp('ta') + ' §2 · §3.3 · Appendix E.1 Table 6 · Appendix H · ' + ref('dataset card Team-ACE/ToolACE', 'https://huggingface.co/datasets/Team-ACE/ToolACE') + '. 40.5 · 58.2 in the title round 40.51 · 58.19. Bars start at 0.'),
    body: flowCard([['API pool of 26,507', 'collected real APIs + self-evolved synthetic APIs', 1], ['dialogues from multi-agent interaction', 'an LLM simulates tool responses'], ['rule checks + model checks', 'dual verification without execution', 1], ['released subset of 11,300 rows', 'Team-ACE/ToolACE']])
      + proof(800, '④ Controlled comparison: same 25,000 samples, BFCL overall', sv(40, 84, 920, 160, bars)
        + inner(40, 254, 920, 18, 'LLaMA-3.1-8B-Instruct. Irrelevance refusal: 4.41 · 11.87 · 86.42. The verification ablation (none &lt; rules only &lt; dual) has numbers only in Fig. 3', 'b5 m'))
      + tail5('Stated limits: the compute for complexity evaluation grows with the size of the model being trained, and general ability trails GPT-4. The paper presents non-executing verification as an efficiency gain, and an LLM also simulates tool responses',
        'tools widened by spec synthesis lack execution grounding, so mix them with execution-verified data') });
}
chg({ part: 'p3', sub: 'APIGen-MT: what changed', short: 'APIGen-MT change', ax: [2],
  title: 'APIGen-MT expanded single-turn calls via\n**verified blueprints and a user LM**',
  why: 'Real human–agent multi-turn data is rare and costly to collect by hand. APIGen focused on single turns, and other multi-turn data lacks human–agent exchange. The paper does not quantify this gap',
  key: 'Verifying a task blueprint with gold actions and expected outputs first, then simulating the dialogue, separates task-design errors from dialogue errors, giving both verifiability and natural dialogue',
  head: 'How to build τ-bench-style policy · DB-state dialogues?',
  left: ['APIGen single turn', ln(22, 60, 640, 20, '<b>query</b>: ' + REQ, 'b5') + code(22, 110, 640, ['change_flight(res="R123", flight="KE903")'], 18)
    + ln(22, 206, 640, 21, 'no dialogue where the user gives info piecemeal', 'b8 am')],
  op: 'verified blueprint → expanded with a simulated user', op2: 'verified blueprint-to-details',
  right: ['APIGen-MT trajectory', code(22, 60, 660, ['blueprint: intent + gold action', sp + 'change_flight("R123", "KE903")'], 18)
    + ln(22, 156, 660, 19, '<b>User LM</b>: "change my flight" → "R123"', 'b5') + ln(22, 202, 660, 19, '<b>agent</b>: asks for info, runs the gold action', 'b5')
    + ln(22, 276, 660, 20, 'keep trajectories matching gold actions and DB changes', 'b8 g')],
  foot: foot(pp('mt') + ' Abstract · §1 · §3.2.2. Dialogue contents are illustrative.') });
{
  const bars = hbar(0, 10, 260, 560, 'no feedback', 28 / 80, '28%', 'var(--soft2)') + hbar(0, 80, 260, 560, 'reviewer feedback', 70 / 80, '70%', NEW, 1);
  slides.push({ part: 'p3', sub: 'APIGen-MT: build', short: 'APIGen-MT build', ax: [2],
    title: 'Verifying blueprints with feedback before dialogue\nlifted task success **from 28% to 70%**',
    cues: [],
    foot: foot(pp('mt') + ' §3 · §4.3 Figure 4 · §5.1 · §5.2 Table 1 · Table 2 · §6. Released data: APIGen-MT-5k. Bars start at 0.'),
    body: flowCard([['stage 1: generate task blueprints', 'intent + gold actions + expected outputs'], ['format · execution checks + LLM reviewer panel', 'feedback loops back for fixes', 1], ['stage 2: user LM and agent interact', 'τ-bench Retail · Airline, 15 read · 13 write APIs', 1], ['only trajectories matching gold actions', 'released APIGen-MT-5k']])
      + proof(800, '④ Build-stage comparison: same stage 1, ± feedback', sv(40, 84, 920, 130, bars)
        + inner(40, 226, 920, 18, 'Training: no controlled comparison against other data. xLAM-2-70b-fc-r averages 56.2 on τ-bench vs 38.2 for Llama 3.1 70B Instruct and ranks 1st on BFCL v3 overall (78.19%). Training also mixed in APIGen function-calling data and other agent data', 'b5 m'))
      + tail5('The paper’s Limitations list simulated-user randomness, discarding trajectories that fail stage 2, the compute cost of multi-stage verification, and extension to other domains and RL. The environments are only τ-bench’s Retail and Airline',
        'do not start multi-turn data from dialogue; verify gold actions first, then expand into dialogue') });
}
chg({ part: 'p3', sub: 'Kimi K2: what changed', short: 'Kimi K2 change', ax: [0, 4],
  title: 'Instead of building real environments,\nKimi K2 **simulated tool execution**',
  why: 'Real environments give genuine interaction signals but are hard to build at scale due to cost, complexity, privacy and access. The paper does not cite a lack of tools in prior data as motivation and does not cite ToolACE',
  key: 'Using a stateful tool simulator as a world model scales trajectories to thousands of agents without real environments; adding real sandboxes only for coding and SWE, where authenticity matters, gives both coverage and authenticity',
  head: 'How to scale tools and compositions to thousands of agents?',
  left: ['source: external · building real environments', ln(22, 60, 640, 20, '<b>Tools</b>: call real service APIs directly', 'b5') + ln(22, 112, 640, 20, '<b>Env</b>: accounts, auth and state per service', 'b5')
    + ln(22, 196, 640, 21, 'hard to scale due to cost, privacy and access', 'b8 am')],
  op: 'real MCP specs + evolved synthetic tools, simulated runs',
  right: ['One Kimi K2 agent', ln(22, 60, 660, 19, '<b>Tools</b>: GitHub MCP specs (only) + synthetic booking tools', 'b5') + ln(22, 106, 660, 19, '<b>system prompt</b>: "airline customer support agent"', 'b5')
    + ln(22, 152, 660, 19, '<b>Execution</b>: a stateful tool simulator responds', 'b5')
    + ln(22, 226, 660, 20, 'vary tool sets and prompts for thousands of agents', 'b8 g') + ln(22, 280, 660, 19, 'a rubric-based LLM judge selects trajectories', 'b5 m')],
  foot: foot(pp('k2') + ' §3.1.1. Agent and task contents are illustrative.') });
slides.push({ part: 'p3', sub: 'Kimi K2: build', short: 'Kimi K2 build', ax: [0, 4],
  title: 'Real envs were hard, so tool runs were simulated,\nscaling to **thousands of agents**',
  cues: [],
  foot: foot(pp('k2') + ' Abstract · §3.1.1 · §4 Table 3. The report gives no trajectory count, only "tens of thousands of diverse and high-quality training examples".'),
  body: flowCard([['Tool spec generation', 'specs of 3000+ real MCP tools + 20,000+ synthetic', 1], ['Agent and task generation', 'system prompts · tool sets · rubric tasks'], ['Trajectory generation', 'simulates the user and tool execution', 1], ['filter with a rubric-based LLM judge', 'coding · SWE use real sandboxes']])
    + proof(800, '④ No controlled comparison: no data ablation', stat(40, 92, 420, '66.1', 'τ²-Bench Pass@1', true) + stat(480, 92, 440, '76.5', 'ACEBench (En)')
      + inner(40, 230, 920, 18, 'Setup: headline values of Kimi-K2-Instruct. They reflect pretraining, SFT and RL together, not the tool data alone', 'b5 m'))
    + tail5('The authors acknowledge limited simulation fidelity and use real sandboxes only for coding and SWE. Real MCP tools contribute specs only, execution is simulated, and the data is not released',
      'even when scaling trajectories by simulation, run coding and SWE tasks with objective answers in real sandboxes') });
chg({ part: 'p3', sub: 'TOUCAN: what changed', short: 'TOUCAN change', ax: [0, 2],
  title: 'TOUCAN replaced open data without real responses\nwith **real MCP server outputs**',
  why: 'Permissively licensed open tool-agent training data is scarce. ToolLLM, APIGen, ToolACE and APIGen-MT have narrow tools, no real responses, single turns or small size, and Kimi K2 and GLM-4.5 did not release their large trajectory sets',
  key: 'MCP standardized the tool interface, so plugging public MCP servers in as execution environments scales trajectories with real tool responses as far as there are servers',
  head: 'How to release real tool-run trajectories at scale?',
  left: ['Prior open data: simulated responses (ToolACE etc.)', code(22, 60, 640, ['call: search_flights(date="tomorrow")', 'LLM-made response: KE903 · KE905'], 18)
    + ln(22, 196, 640, 21, 'responses may differ from real formats and errors', 'b8 am')],
  op: 'run tools on real MCP servers',
  right: ['TOUCAN trajectory', code(22, 60, 660, ['call: flight-search MCP server', 'real response: raw JSON · error messages'], 18)
    + ln(22, 166, 660, 19, '<b>Ext. 1</b>: irrelevant queries no tool can solve', 'b5') + ln(22, 210, 660, 19, '<b>Ext. 2</b>: diversify tasks with personas · constraints', 'b5') + ln(22, 254, 660, 19, '<b>Ext. 3</b>: simulate multi-turn dialogue', 'b5')],
  foot: foot(pp('tc') + ' Abstract · §1. Server name and responses are illustrative.') });
{
  const ST = ['base', '+single turn', '+irrelevant', '+persona', '+multi-turn'], BF = ['57.69', '60.16', '64.74', '64.56', '65.09'], RT = ['44.46', '36.95', '41.63', '43.70', '48.48'];
  const g = ST.map((s, i) => T(250 + i * 140, 24, s, { z: 18, b: 700, c: i === 4 ? 'g' : 'mute' })).join('')
    + T(0, 82, 'BFCL v3', { a: 'start', z: 19, b: 700 }) + BF.map((v, i) => T(250 + i * 140, 82, v, { z: 21, b: 800, c: i === 4 ? 'g' : 'ink' })).join('')
    + T(0, 142, 'τ-bench Retail', { a: 'start', z: 19, b: 700 }) + RT.map((v, i) => T(250 + i * 140, 142, v, { z: 21, b: 800, c: i === 1 ? 'amber' : i === 4 ? 'g' : 'ink' })).join('')
    + L(0, 44, 900, 44) + L(0, 104, 900, 104);
  slides.push({ part: 'p3', sub: 'TOUCAN: build', short: 'TOUCAN build', ax: [0, 2],
    title: 'No real-response data, so MCP servers were run;\n14B **BFCL rose from 57.7 to 65.1**',
    cues: [],
    foot: foot(pp('tc') + ' §3 · §4.3 Figure 9 · §5. 57.7 · 65.1 in the title round 57.69 · 65.09. 7.5 = 44.46 − 36.95. "the largest publicly available tool-agentic dataset to date" is the authors’ claim. Released data: Agent-Ark/Toucan-1.5M.'),
    body: flowCard([['495 MCP servers · 2,000+ tools', 'queries from 5 models'], ['3 teachers × 2 agent frameworks', 'tools run on real MCP servers', 1], ['rule checks + LLM judge', 'filtered by completeness · concision'], ['three extensions → 1.5M trajectories', 'irrelevant · persona · multi-turn', 1]])
      + proof(800, '④ Controlled comparison: extensions added to Qwen2.5-14B', sv(40, 84, 920, 160, g)
        + inner(40, 250, 920, 18, 'Qwen2.5-14B-Instruct. With only real single-turn trajectories, τ-bench Retail drops 7.5 below base, passing base only after the multi-turn extension. No controlled comparison with prior data', 'b5 m'))
      + tail5('Collected in June 2025, excluding servers needing API keys or accounts. Real execution is slow and costly, so the authors name a specialized tool-simulating LLM as future work. Trajectories are filtered by an LLM judge, not gold answers, so there is no answer checker for RL rewards',
        'even real-run trajectories hurt multi-turn benchmarks when single-turn only. Include the multi-turn extension too') });
}

/* ---------- PART 4 환경 ---------- */
mapSlide(PMAPCFG, 'p4', 4, 'The env branch built, with code and simulators,\n**the tool execution and reward env cells**', 'Env map');
chg({ part: 'p4', sub: 'DeepSeek-V3.2: what changed', short: 'DS change', ax: [3, 1],
  title: 'Instead of trajectories, DeepSeek-V3.2 made\n**DBs, tools, solutions and verifiers**',
  why: 'In agent settings, open models trail proprietary ones in generalization and instruction following, and post-training compute is underinvested. The paper does not cite prior tool-data limits as motivation and does not cite TOUCAN',
  key: 'Tasks that are hard to solve but easy to verify give RL rewards automatically. Synthesize solution and verification functions with each task; the solution cannot touch the DB directly and must use the tools',
  head: 'How to attach RL rewards to synthetic tasks?',
  left: ['Compared with: fixed-trajectory SFT (not a prior node)', code(22, 60, 640, ['user: ' + REQ, 'call: change_flight(...) → success', 'assistant: changed it'], 18)
    + ln(22, 220, 640, 21, 'fixed trajectories cannot reward new rollouts', 'b8 am')],
  op: 'a synthesis agent builds env and verifier together',
  right: ['One DeepSeek-V3.2 task', code(22, 60, 660, ['DB: reservations · flights tables', 'tools: change_flight() and others', 'solution(): tool calls · logic only', 'verify(out): checks the final state'], 18)
    + ln(22, 246, 660, 20, 'a task is kept only if the solution passes verify', 'b8 g')],
  foot: foot(pp('ds') + ' §1 · §3 General Agent. Table and function names are illustrative.') });
{
  const bars = hbar(0, 10, 260, 560, 'DeepSeek-V3.2-Exp', 12 / 70, '12%', 'var(--soft2)') + hbar(0, 70, 260, 560, 'GPT-5-Thinking', 62 / 70, '62%', 'var(--soft2)');
  slides.push({ part: 'p4', sub: 'DeepSeek-V3.2: build', short: 'DS build', ax: [3, 1],
    title: 'Verifiable tasks for the agent gap: synthetic RL alone\n**lifted τ² and MCP scores**',
    cues: [],
    foot: foot(pp('ds') + ' §3 · §4.3 Table 5 · Fig. 5 · §5. This deck covers only general agent tasks (all agent tasks, including code, search and code interpreter, total about 85,000). Bars start at 0.'),
    body: flowCard([['collect data with bash · search tools', 'stored in a sandbox DB'], ['synthesize task-specific tools as functions', 'difficulty and toolsets grow in stages'], ['task + solution + verification function', 'fixed if verification fails', 1], ['after RL, drop tasks with pass@100 = 0', '1,827 envs · 4,417 tasks', 1]])
      + proof(800, '④ Controlled comparison: same SFT model, RL data differs', inner(40, 84, 920, 20, 'DeepSeek-V3.2-SFT, non-thinking: RL on synthetic agent tasks alone <b class="g">sharply raises τ²-Bench, MCP-Mark, MCP-Universe</b>; V3.2-Exp (RL on code · search only) does not', 'b5')
        + inner(40, 160, 920, 18, 'Numbers are only in the paper’s Fig. 5. Below: pass@1 on a sample of 50 synthetic tasks (difficulty)', 'b5 m') + sv(40, 200, 920, 120, bars))
      + tail5('The limitations section covers only the model overall (world knowledge, token efficiency, complex tasks), not the synthesis pipeline. The next paper, AWM, notes that DeepSeek-V3.2 did not release its pipeline or environments',
        'unsolvable tasks give no reward signal, so filter synthesized tasks with a strong model’s rollouts (pass@100)', '⑤ Remaining limits (no pipeline limits in the paper · caveat raised by the next paper)') });
}
chg({ part: 'p4', sub: 'Agent World Model: what changed', short: 'AWM change', ax: [3, 2],
  title: 'AWM replaced LLM-invented env state\nwith **code environments on SQL DBs**',
  why: 'Human-built envs number only 3 (τ²-bench) and 5 (TheMCPCompany), and LLM-invented state transitions are unreliable due to hallucination. DeepSeek-V3.2 synthesized code envs but released neither pipeline nor envs',
  key: 'Implementing environments in code with state in a DB controls state transitions for consistency, and since DB state is readable, rewards can be designed to be reliable',
  head: 'How to mass-build envs with repeatable transitions and computable rewards?',
  left: ['Compared with: LLM-simulated environments', code(22, 60, 640, ['change_flight("R123", "KE903") → success', 'get_reservation("R123") → KE901'], 18)
    + ln(22, 196, 640, 21, 'the next response forgets the state just changed', 'b8 am')],
  op: 'generate DB, tool code and verifier code from a scenario', metric: 'BFCLv3, same 8B RL', B: [52.53, '52.53 (simulator)'], A: [65.94, '65.94'], keep: 'Qwen3-8B RL · same tasks · same tools (base 53.83)', labs: ['Before', 'After', 'Changed', 'Held fixed'], labs5: ['① Where it was stuck', '② Key insight'],
  right: ['AWM environment', code(22, 60, 660, ['SQLite: reservations.R123.flight = KE903', 'MCP server: change_flight · get_reservation'], 18)
    + ln(22, 168, 660, 19, '<b>Verifier code</b>: diffs DB state before and after', 'b5') + ln(22, 214, 660, 19, '<b>LLM judge</b>: rules on verifier output plus trajectory', 'b5')
    + ln(22, 286, 660, 20, 'same call, same state transition', 'b8 g')],
  foot: foot(pp('aw') + ' Abstract · §1 · §5.2 Table 4. State values are illustrative. Bars: same values as the build slide. Bars start at 0.') });
{
  const pair = (y, lab, a, b, ta, tb) => T(0, y + 27, lab, { a: 'start', z: 19, b: 700 })
    + '<rect x="200" y="' + y + '" width="' + (330 * a).toFixed(1) + '" height="30" rx="5" style="fill:' + SUB + '"/>' + T(212 + 330 * a, y + 23, 'AWM ' + ta, { a: 'start', z: 19, b: 800 })
    + '<rect x="200" y="' + (y + 36) + '" width="' + (330 * b).toFixed(1) + '" height="30" rx="5" style="fill:var(--soft2)"/>' + T(212 + 330 * b, y + 59, 'EnvScaler ' + tb, { a: 'start', z: 19, b: 600, c: 'mute' });
  const bug = pair(0, 'GPT-5.1 judge', .74, .88, '74%', '88%') + pair(90, 'Claude-4.5 judge', .83, .83, '83%', '83%');
  const blk = pair(0, 'GPT-5.1 judge', .14, .571, '14.0%', '57.1%') + pair(90, 'Claude-4.5 judge', .115, .468, '11.5%', '46.8%');
  slides.push({ part: 'p4', sub: 'Agent World Model: defects', short: 'AWM defects', ax: [3, 2],
    title: '74% of 100 sampled synthetic envs have bugs, yet\nblocked tasks: **14% vs EnvScaler 57%**',
    cues: [],
    foot: foot(pp('aw') + ' §6.1 Table 6 · §5. 100 sampled environments judged by two LLM judges (GPT-5.1, Claude-4.5-Sonnet). 14% · 57% in the title round 14.0% · 57.1%. A quarter ≈ 14.0 / 57.1 = 0.25. Bars are proportional to 100%.'),
    body: cardS({ x: 120, y: 352, w: 830, h: 400, d: .2, head: 'Share of environments with at least one bug' }, sv(40, 96, 750, 200, bug)
        + inner(40, 300, 750, 18, 'Paper’s note: bugs may affect only some tools and edge cases', 'b5 m'))
      + cardS({ x: 970, y: 352, w: 830, h: 400, d: .35, cls: 'gl', head: 'Share of tasks blocked by bugs' }, sv(40, 96, 750, 200, blk)
        + inner(40, 300, 750, 18, 'The environment error rate during RL stays low, about 4%', 'b5 m'))
      + tailN(768, 172, 'How to read', 'The share of buggy environments is similar to or lower than EnvScaler’s, but the share of tasks actually blocked by bugs is about a quarter for AWM. A blocked task earns no reward even with a correct answer',
        'before training, audit synthetic environments for the share of bug-blocked tasks rather than the bug rate, and filter blocked tasks first') });
}
{
  const bars = hbar(0, 0, 260, 520, 'Base (Qwen3-8B)', 53.83 / 75, '53.83', 'var(--soft2)') + hbar(0, 52, 260, 520, 'Simulator (GPT-5)', 52.53 / 75, '52.53', SUB) + hbar(0, 104, 260, 520, 'AWM code env', 65.94 / 75, '65.94', NEW, 1);
  slides.push({ part: 'p4', sub: 'Agent World Model: build', short: 'AWM build', ax: [3, 2],
    title: 'Simulated state drifted, so envs were coded;\non the same tasks **52.5 rose to 65.9**',
    cues: [],
    foot: foot(pp('aw') + ' §4 · §5.1 · §5.2 Table 4 · §6.2 Table 9 · Limitations. 52.5 · 65.9 in the title round 52.53 · 65.94. Bars start at 0.'),
    body: flowCard([['scenario → tasks', 'from descriptions like "online shopping platform"'], ['SQLite DB → MCP interface', 'tool code generated on the DB', 1], ['verifier code + LLM judge', 'code-augmented LLM-as-a-Judge reward', 1], ['1,000 envs · 35,062 tools · 10,000 tasks', 'RL uses 526 envs · 3,315 tasks']])
      + proof(800, '④ Controlled comparison: same tasks · tools, BFCLv3', sv(40, 84, 920, 150, bars)
        + inner(40, 244, 920, 18, 'Qwen3-8B RL, BFCLv3 overall. τ²-bench Pass@1: 26.44 · 31.30 · 33.45. Reward judge (8B, BFCLv3): LLM only 55.46 · code only 60.00 · code-augmented 65.94', 'b5 m'))
      + tail5('74% of sampled environments (GPT-5.1 judge) have bugs (previous slide). The generation process is fixed and cannot self-evolve, does not synthesize tasks spanning environments, and does not cover interactive users or refusals',
        'build RL environments as code on a DB rather than LLM simulation, and add an LLM judge to DB verifier code for rewards') });
}
chg({ part: 'p4', sub: 'Simulate to Generalize: what changed', short: 'SimSAT change', ax: [0, 2],
  title: 'Instead of building execution envs, SimSAT used\n**a state-tracking LLM simulator**',
  why: 'Existing synthetic data mostly uses read-only APIs; stateful approaches assume complete environments filled with state, so implementation and state-filling costs grow as environments expand',
  key: 'An LLM with world knowledge from pretraining can serve as a world model that reflects state changes from the call history, so expanding environments becomes the light work of defining API specs',
  head: 'How to scale stateful supervision without building envs?',
  left: ['Prior: a fully built execution env', ln(22, 60, 640, 20, '<b>Needs</b>: app implementation · a DB with real state', 'b5') + ln(22, 112, 640, 20, '<b>Examples</b>: CoEvolve · Trajectory2Task', 'b5')
    + ln(22, 196, 640, 21, 'every new app costs implementation and state filling', 'b8 am')],
  op: 'API specs only, no env; an LLM tracks state', metric: 'AppWorld TGC, same 9B', B: [58.7, '58.7 (stateless)'], A: [74.5, '74.5'], keep: 'Qwen3.5-9B · same pipeline · AppWorld Test-N', labs: ['Before', 'After', 'Changed', 'Held fixed'], labs5: ['① Where it was stuck', '② Key insight'],
  right: ['SimSAT trajectory', code(22, 60, 660, ['spec: change_flight · get_reservation', 'teacher agent: change_flight("R123", "KE903")', 'LLM simulator: records KE903 in state'], 18)
    + ln(22, 194, 660, 19, '<b>Next call</b>: get_reservation → KE903', 'b5')
    + ln(22, 252, 660, 19, 'semantic check on read (GET) only; writes: schema only', 'b5 m')
    + ln(22, 296, 660, 20, 'responds with state from the call history', 'b8 g')],
  foot: foot(pp('sg') + ' Abstract · §1 · Appendix E.5. The paper does not cite AWM or DeepSeek-V3.2. Specs and state are illustrative. Bars: same values as the build slide; the Before bar is a stateless simulator, not an execution env. Bars start at 0.') });
{
  const vb = vbars([['zero-shot', 25.2, 'var(--soft2)', '25.2'], ['stateless', 58.7, 'var(--soft2)', '58.7'], ['SimSAT', 74.5, NEW, '74.5', 'g']], 0, 2.2, 30, 140, 100, 230);
  slides.push({ part: 'p4', sub: 'Simulate to Generalize: build', short: 'SimSAT build', ax: [0, 2],
    title: 'With the simulator recording state, no env,\n**58.7 rose to 74.5** over stateless',
    cues: [],
    foot: foot(pp('sg') + ' §4.1 · §4.2 Table 1 · §4.4 · §4.5 · §4.7 · Appendix A.1 Table 5 · 6. Comparisons with other open data do not state matched data size. Opposite result: ' + pp('aw') + ' Table 4.'),
    body: flowCard([['12 domains → 65 apps · 1,062 API specs', 'specs checked by rules'], ['teacher agent + LLM simulator', 'state from the call history', 1], ['schema checks, semantics on reads only', 'trajectory judge, majority of 3', 1], ['13,506 trajectories', 'Python 6,265 + JSON 7,241']])
      + proof(800, '④ Controlled comparison: same pipeline, ± state tracking', sv(30, 70, 460, 280, vb)
        + inner(510, 84, 450, 18, 'Qwen3.5-9B · AppWorld Test-N TGC. SimSAT is higher in all 28 model · split combinations', 'b5')
        + inner(510, 170, 450, 18, 'Breadth control: 3,524 trajectories fixed, 3 → 12 domains: 62.5% → 67.7%', 'b5 m')
        + inner(510, 236, 450, 18, '<b class="am">Opposite controlled result (AWM, RL)</b>: on the same tasks · tools, simulation 52.53 vs code env 65.94 (Qwen3-8B, BFCLv3)', 'b5'))
      + tail5('Of input tasks, 59.62% (Python) and 47.58% (JSON) survive as trajectories. Semantic checks apply only to read responses; of 469 read-after-write calls, 88.7% of responses match the state. No experiment compares against execution-env data at an equal budget',
        'grow SFT data first with a simulator and no environment; for RL there is an opposite result favoring code environments, so keep the two apart', NOLIM) });
}
chg({ part: 'p4', sub: 'ToolSpace: what changed', short: 'ToolSpace change', ax: [4, 1],
  title: 'ToolSpace flipped the DB-first order\nto **start from real execution traces**',
  why: 'Data-centric synthesis, which builds DBs and scenarios first and derives tools and tasks, yields tool interfaces that diverge from reality, picks compositions by random links or shallow LLM judgment, and traps tasks in one environment',
  key: 'The atomic unit of capability growth is the tool, not static environment data, so mining links and state passing between tools from real execution traces makes task complexity come from the real tool-composition space',
  head: 'How to ground cross-environment tool compositions in reality?',
  left: ['AWM approach: data-centric', ln(22, 60, 640, 20, '<b>Order</b>: scenario → task → DB → tools', 'b5') + ln(22, 112, 640, 20, '<b>Tool composition</b>: random links or LLM judgment', 'b5')
    + ln(22, 196, 640, 21, 'compositions unchecked by execution, stuck in one env', 'b8 am')],
  op: 'tool-centric: rule-mine dependencies from adjacent calls', metric: 'BFCL V4, same 35B', B: [66.9, '66.9 (LLM edges)'], A: [74.3, '74.3'], keep: 'ToolSpace 35B (Qwen3.6-35B-A3B) · mean of 3 runs', labs: ['Before', 'After', 'Changed', 'Held fixed'], labs5: ['① Where it was stuck', '② Key insight'],
  right: ['ToolSpace tool-composition graph', code(22, 60, 660, ['search_flights → change_flight  (data)', 'change_flight → send_email     (state)', 'change_flight fails → retry   (retry)'], 18)
    + ln(22, 206, 660, 19, 'DBs only for state-changing envs; lookups replay logs', 'b5')
    + ln(22, 280, 660, 20, 'keep only samples that pass a rerun from the initial state', 'b8 g')],
  foot: foot(pp('ts') + ' Abstract · §1 · §4. Dependency kinds data · state · retry are from the paper; tool names are illustrative. Bars: BFCL V4 from the belief slide; the other four benchmarks go the same way (§6.4 Table 3). Bars start at 0.') });
{
  const R = [['Qwen3-8B', 7.2], ['EnvScaler', 8.4], ['AWM', 7.8], ['Simulator', 4.0], ['ToolSpace', 19.6]];
  const bars = R.map((r, i) => hbar(0, i * 50, 200, 560, r[0], r[1] / 25, r[1].toFixed(1), i === 4 ? NEW : 'var(--soft2)', i === 4)).join('');
  slides.push({ part: 'p4', sub: 'ToolSpace: build', short: 'ToolSpace build', ax: [4, 1],
    title: 'Compositions lacked grounding, so traces were mined:\nthe 35B average **rose 23.0 → 41.0**',
    cues: [],
    foot: foot(pp('ts') + ' §4.1.1 · §6.1 · §6.2 Table 1. 23.0 → 41.0 is the seven-benchmark average of Qwen3.6-35B-A3B before and after training. Bars start at 0.'),
    body: flowCard([['traces from real MCP services · open trajs', 'real run logs: Toucan-1.5M, ToolBench etc.'], ['data · state · retry deps of adjacent calls', 'deterministic rules, no LLM judgment', 1], ['cluster the graph into 804 envs', '2,042 canonical tools; DBs only if state changes'], ['random walk → task inversion → rerun check', 'SFT 34,376 · RL 653', 1]])
      + proof(800, 'Vs other env synthesis (not controlled): 8B, 7-bench avg', sv(40, 80, 920, 250, bars)
        + inner(40, 334, 920, 18, 'Teachers, data size and training differ, so this is not a controlled comparison. The controlled one is on the next slide', 'b5 m'))
      + tailN(768, 172, 'Sources', 'ToolSpace grades execution grounding and ranks logs of runs on real servers highest. Toucan-1.5M (synthetic instructions + real execution) and ToolBench (16,464 RapidAPI APIs, about 469K calls) fall here',
        'do not discard the real-run trajectories the earlier branch released; use them as sources for environment synthesis') });
}
{
  const BM = [['AutomationBench', 45.8, 37.8], ['SkillsBench', 42.4, 36.4], ['BFCL V4', 74.3, 66.9], ['τ³-Bench Banking', 34.0, 26.7], ['OfficeQA Pro', 48.9, 43.5]];
  const k = 2.5, by = 230;
  const g = BM.map((b, i) => { const x = 20 + i * 196;
    return '<rect x="' + x + '" y="' + (by - b[1] * k).toFixed(1) + '" width="70" height="' + (b[1] * k).toFixed(1) + '" rx="5" style="fill:' + NEW + '"/>' + T(x + 35, by - b[1] * k - 10, b[1].toFixed(1), { z: 19, b: 800, c: 'g' })
      + '<rect x="' + (x + 78) + '" y="' + (by - b[2] * k).toFixed(1) + '" width="70" height="' + (b[2] * k).toFixed(1) + '" rx="5" style="fill:' + SUB + '"/>' + T(x + 113, by - b[2] * k - 10, b[2].toFixed(1), { z: 19, b: 800 })
      + T(x + 74, by + 30, b[0], { z: 17, b: 700 }); }).join('') + L(0, by + 1, 990, by + 1)
    + B(0, -24, 22, 18, NEW, NEW, 4) + T(32, -10, 'executed edges (Full)', { a: 'start', z: 18, b: 700 }) + B(330, -24, 22, 18, SUB, SUB, 4) + T(362, -10, 'edges judged by an LLM', { a: 'start', z: 18, b: 700 });
  slides.push({ part: 'p4', sub: 'ToolSpace: belief and counterexample', short: 'ToolSpace counterexample',
    title: 'Belief: an LLM can pick tool compositions →\nToolSpace (35B): **LLM edges lose on all 5**',
    cues: [],
    foot: foot(pp('ts') + ' §1 · §6.1 · §6.4 Table 3. The belief is from the paper’s §1: "random linking or shallow LLM judgments". Bars start at 0.'),
    body: cardS({ x: 120, y: 352, w: 1080, h: 400, d: .2, cls: 'gl', head: '④ Controlled comparison: same ToolSpace 35B, edge source differs' }, sv(40, 110, 1000, 270, g))
      + cardS({ x: 1220, y: 352, w: 580, h: 400, d: .35, head: 'Conditions and caveats' }, inner(30, 86, 520, 19, '<b>Model</b>: Qwen3.6-35B-A3B based, mean of 3 runs', 'b5')
        + inner(30, 150, 520, 18, 'The drop is similar to removing state edges entirely (larger for state removal on τ³-Bench)', 'b5 m')
        + inner(30, 240, 520, 18, 'The model and prompt that made the LLM edges are not in the paper. One model, one setting', 'b5 m'))
      + tail5('A single model, Kimi K3, makes teacher trajectories and task inversions. Going from half to all data still raised every benchmark, so no scale ceiling was found, and synthesis cost was estimated only by file count (55.3% fewer)',
        'mine tool compositions from relations confirmed in real execution traces, not relations an LLM imagines', NOLIM) });
}

/* ---------- PART 5 정리 ---------- */
{
  const H = ['Data', 'Year', 'Branch', 'Focus axes', 'Source (tool source)', 'Scale'];
  const cols = [250, 80, 150, 170, 560, 430];
  const A = [H, ['ToolBench', '2023', 'Origin', 'Source · Mix', 'real RapidAPI REST APIs + ChatGPT labels', '126,486 instances'],
    ['APIGen', '2024', 'SFT data', 'Verify', 'executable APIs in 21 categories', '60,000'],
    ['ToolACE', '2024', 'SFT data', 'Mix · Verify', 'real APIs + self-evolved synthetic specs', 'pool 26,507 · 11,300 released'],
    ['APIGen-MT', '2025', 'SFT data', 'Struct', 'verified blueprints + simulated users', '5K trajectories'],
    ['Kimi K2', '2025', 'SFT data', 'Source · Mix', '3000+ real MCP specs + 20,000+ synthetic, simulated', 'count not disclosed'],
    ['TOUCAN', '2025', 'SFT data', 'Source · Struct', 'runs on about 500 real MCP servers', '1.5M trajectories']];
  slides.push({ part: 'p5', sub: 'Summary ① Origin · SFT data', short: 'Summary ①', cues: [],
    title: 'The SFT data branch added verification and\nmulti-turn, widening tools **to real MCP**',
    body: table(120, 352, cols, A, 80, 19, (i, j) => j === 3 && i > 0, .2) });
  const Bt = [H, ['DeepSeek-V3.2', '2025', 'Env', 'Env · Verify', 'DB, tool and verifier functions from a synthesis agent', '1,827 envs · 4,417 tasks'],
    ['Agent World Model', '2026', 'Env', 'Env · Struct', 'SQLite + MCP code envs generated from scenarios', '1,000 envs'],
    ['Simulate to Generalize', '2026', 'Env (reverse)', 'Source · Struct', 'API specs + LLM world model, no execution env', '13,506 trajectories'],
    ['ToolSpace', '2026', 'Env', 'Mix · Verify', 'tool dependencies from real MCP run traces', 'SFT 34,376 · RL 653']];
  slides.push({ part: 'p5', sub: 'Summary ② environments', short: 'Summary ②', cues: [],
    title: 'The env branch synthesized verifiers too, and\nsplit over **what to derive environments from**',
    body: table(120, 352, cols, Bt, 90, 19, (i, j) => j === 3 && i > 0, .2) });
}
/* 두 교환의 지도 */
{
  const CX = [250, 710, 1170], RY = [50, 180, 310], cw = 430;
  const XL = ['Real API · MCP', 'LLM specs · simulation', 'Environments in code'];
  const YL = ['Mainly LLM judgment', 'Execution · rules + LLM', 'Program state checks'];
  let g = XL.map((x, i) => T(CX[i] + cw / 2, 28, x, { z: 20, b: 800, c: 'mute' })).join('') + YL.map((y, i) => T(0, RY[i] + 70, y, { a: 'start', z: 19, b: 800, c: 'mute' })).join('');
  g += RY.map((y) => CX.map((x) => B(x, y + 10, cw, 120, 'var(--soft2)', 'none', 10)).join('')).join('');
  const chip = (c, r, k, name, cls) => { const x = CX[c] + 16 + k * 206, y = RY[r] + 46; return B(x, y, 192, 50, cls === 'r' ? BLUE : cls === 's' ? NEW : 'var(--soft2)', cls === 'r' ? 'var(--bs)' : cls === 's' ? 'var(--gs)' : 'var(--soft)', 8) + T(x + 96, y + 32, name, { z: 18, b: 800 }); };
  g += chip(0, 0, 0, 'ToolBench', 'o') + chip(0, 1, 0, 'APIGen', 's') + chip(0, 1, 1, 'TOUCAN', 's')
    + chip(1, 0, 0, 'Kimi K2', 's') + chip(1, 1, 0, 'ToolACE', 's') + chip(1, 1, 1, 'SimSAT', 'r')
    + chip(2, 1, 0, 'APIGen-MT', 's') + chip(2, 2, 0, 'DeepSeek-V3.2', 'r') + chip(2, 2, 1, 'AWM', 'r') + chip(1, 2, 1, 'ToolSpace', 'r');
  g += AR(CX[0] + 40, RY[2] + 160, CX[2] + cw, RY[2] + 160, 'var(--mute)', 2.5) + T(CX[0] + 40, RY[2] + 196, 'realism ↓ · scale and stability ↑', { a: 'start', z: 18, b: 700, c: 'mute' });
  slides.push({ part: 'p5', sub: 'Map of the two trade-offs', short: 'Trade-off map',
    title: 'Tools moved from real to code, and verdicts\n**from LLMs to program state checks**',
    cues: [cue('How to read', 'ToolSpace gets tools from real MCP traces and moves only state-changing tools into a code DB, so it sits in the bottom middle cell')],
    foot: foot('Cell placement is this deck’s classification. ToolACE: rule + model dual checks; SimSAT: schema checks + LLM judge; APIGen-MT: format · execution checks + LLM panel in existing tau-bench-style envs; AWM: DB-diff verifier code + LLM judge.'),
    body: cardS({ x: 120, y: 352, w: 1680, h: 588, d: .2, head: 'Tool source (across) and verdict method (down) for 10 datasets' }, sv(30, 70, 1620, 520, g)) });
}
/* 채택 현황 */
{
  const C = [['SimFC (simulated)', 200, 1, '200K trajs · 42.6K funcs'], ['Science QA (real MCP)', 22.6, 0, '22.6K trajs · 8 functions'], ['Web Search QA (real MCP)', 6.6, 0, '6.6K trajs · 3 functions']];
  const bars = C.map((c, i) => hbar(0, 20 + i * 80, 300, 420, c[0], c[1] / 200, c[3], c[2] ? NEW : 'var(--soft2)', c[2])).join('');
  slides.push({ part: 'p5', sub: 'Adoption, Dec 2026 ① Olmo 3', short: 'Adoption: Olmo 3',
    title: 'Olmo 3 Instruct’s function-calling trajectories\nare **mostly simulated SimFC**',
    cues: [cue('So', 'Keep real-run trajectories to a few tools, and cover generalization to unseen tools with the function diversity of simulated trajectories')],
    foot: foot('Olmo 3, 2025, arXiv:2512.13961 (Table 27) · ' + ref('dataset card allenai/Dolci-Instruct-SFT-7B', 'https://huggingface.co/datasets/allenai/Dolci-Instruct-SFT-7B') + '. 200K / 229.2K ≈ 87% (229.2K = 200K + 22.6K + 6.6K). Bars are proportional to 200K.'),
    body: cardS({ x: 120, y: 352, w: 1100, h: 588, d: .2, cls: 'gl', head: 'Three kinds of function-calling trajectories' }, sv(40, 90, 1020, 260, bars)
      + inner(40, 370, 1020, 19, 'SimFC: from tool pools of xLAM, ToolACE and public MCP servers, GPT-4o · GPT-4.1 · GPT-5 simulate user, environment and assistant', 'b5')
      + inner(40, 450, 1020, 19, 'Science QA: GPT-4.1-mini + ASTA Scientific Corpus MCP · Web Search QA: GPT-5 + Serper API', 'b5 m'))
      + cardS({ x: 1245, y: 352, w: 555, h: 588, d: .4, head: 'SFT mix and format' }, stat(40, 90, 475, '227,579', 'Dolci Instruct Tool Use prompts', true)
        + inner(40, 230, 475, 19, '<b>Tool definitions</b>: OpenAPI specs', 'b5') + inner(40, 280, 475, 19, '<b>Calls</b>: pythonic code blocks + dedicated special tokens', 'b5')
        + inner(40, 360, 475, 18, 'They report that a unified format stabilizes tool-use behavior', 'b5 m')) });
}
{
  const rows = [['Model', 'SFT data', 'RL environments · verification'],
    ['Nemotron 3 Nano', 'LLM simulates user, agent and tools; LLM-judge filter', 'Workplace Assistant (5 DBs · 26 tools · 690 tasks) · ~1K banking tasks, <b class="g">DB state diff</b>'],
    ['Nemotron 3 Ultra', '6-stage full synthesis incl. user · env simulation (as in Super)', 'conversational tool-use teacher trained with PivotRL'],
    ['GLM-4.5', 'real APIs · MCP → task synthesis → LLM user simulator → judge agents', 'MCP-based synthetic tasks · AgentGym, multi-turn RL with user simulator'],
    ['Kimi K2', 'real MCP + synthetic tools, rubric LLM judge', 'real · synthetic environments'],
    ['DeepSeek-V3.2', '(outside this deck)', '1,827 synthetic envs · 4,417 tasks, <b class="g">verifier functions</b>'],
    ['xLAM-2-fc-r', 'APIGen-MT data', '(SFT model family)']];
  slides.push({ part: 'p5', sub: 'Adoption, Dec 2026 ② frontier recipes', short: 'Adoption: recipes',
    title: 'Frontier recipes use, instead of open data,\n**in-house synthetic envs and simulated trajs**',
    cues: [cue('Trend (inferred, no quantitative evidence)', 'Open data (the APIGen family · TOUCAN) serves small and academic models and as a source for further processing')],
    foot: foot('Nemotron 3 Nano, 2025, arXiv:2512.20848 · Nemotron 3 Ultra, 2026, arXiv:2606.15007 · GLM-4.5, 2025, arXiv:2508.06471 · ' + pp('k2') + ' · ' + pp('ds') + ' · ' + pp('mt') + '. The Nemotron 3 Nano report body does not mention external tool data. Qwen3.5 has no public technical report, so its tool data mix is unconfirmed.'),
    body: table(120, 352, [260, 690, 690], rows, 80, 18, null, .2) });
}
/* 남은 문제 */
{
  slides.push({ part: 'p5', sub: 'Open problems ① environment design', short: 'Open: design',
    title: 'One open problem: what to widen envs with,\nand **which failure paths to include**',
    cues: [cue('So', 'Spend the budget that went to more tasks on tool and DB variety first, and for domains with policy documents, build rule-violation tasks separately')],
    foot: foot('Scaling Laws for Tool-Use Agents via Controllable Environment Synthesis, 2026, arXiv:2610.37648 §1 · EDGEGEN, 2026, arXiv:2609.24115. 2–42% is the range of per-model average progress gains.'),
    body: cardS({ x: 120, y: 352, w: 760, h: 588, d: .2, cls: 'gl', head: 'Scaling Laws (SynthAPI): diversity first' },
      inner(40, 84, 680, 18, '① Where it was stuck', 'b8 g') + inner(40, 116, 680, 20, 'Existing code-env synthesis only adds data volume, so it is unclear which properties drive performance', 'b5')
      + inner(40, 216, 680, 18, '② Key insight', 'b8 g') + inner(40, 248, 680, 20, 'Training with tool, task and DB diversity varied separately lets a scaling law measure what to increase', 'b5')
      + stat(40, 360, 300, '458,752', 'tasks') + stat(370, 360, 300, '849', 'models trained (4 sizes)'))
      + cardS({ x: 900, y: 352, w: 900, h: 588, d: .4, head: 'EdgeGen: off the happy path' },
        inner(40, 84, 820, 18, '① Where it was stuck', 'b8 g') + inner(40, 116, 820, 20, 'Existing synthetic tasks are generic, ignoring agent state and the DB, so they miss the breadth of real use', 'b5')
        + inner(40, 216, 820, 18, '② Key insight', 'b8 g') + inner(40, 248, 820, 20, 'Tasks built by extracting compliance rules from specs and making them violate those rules, grounded in the DB, test behavior off the happy path', 'b5')
        + stat(40, 360, 820, '2~42%', 'avg progress gain on tau2-bench airline (fine-tuning)')) });
  /* 통념 반례 장: 과제 예산이 클 때만 앱 다양성이 과제 수를 이긴다 */
  const xs = [0, 140, 360, 580, 790], seg = (r, a, b, t, on) => B(220 + xs[a], 60 + r * 110, xs[b] - xs[a] - 8, 60, on === 1 ? NEW : 'var(--soft2)', on === 1 ? 'var(--gs)' : on === 2 ? 'none' : 'var(--soft)', 8, on === 2)
    + T(220 + (xs[a] + xs[b] - 8) / 2, 98 + r * 110, t, { z: 19, b: 800, c: on === 1 ? 'g' : on === 2 ? 'mute' : 'ink' });
  const ax = ['32', '64 ~ 512', '512 ~ 4,096', '4,096 ~'].map((t, i) => T(220 + (xs[i] + xs[i + 1] - 8) / 2, 24, t, { z: 18, b: 700, c: 'mute' })).join('')
    + T(0, 98, 'Best number of apps', { a: 'start', z: 19, b: 700 }) + T(0, 208, 'DB states per task', { a: 'start', z: 19, b: 700 })
    + seg(0, 1, 2, '8 apps', 0) + seg(0, 2, 3, 'not given', 2) + seg(0, 3, 4, '64 apps', 1)
    + seg(1, 0, 2, '1', 0) + seg(1, 2, 3, '2', 0) + seg(1, 3, 4, '4', 1);
  const mae = hbar(0, 0, 210, 200, 'task count only', .1706 / .2, '0.1706', SUB) + hbar(0, 56, 210, 200, 'with app · DB setup', .0285 / .2, '0.0285', NEW, 1);
  slides.push({ part: 'p5', sub: 'Scaling Laws: belief and counterexample', short: 'Scaling Laws counterexample',
    title: 'Belief: just add more tasks →\nScaling Laws: at big budgets **64 apps beat 8**',
    cues: [],
    foot: foot('Scaling Laws for Tool-Use Agents via Controllable Environment Synthesis, 2026, arXiv:2610.37648 §1 · §4.1 · §4.2 Fig. 2 · §4.3 · §5. Cells are task-budget (task count) ranges. MAE is on normalized downstream scores. Bars start at 0. SimSAT breadth experiment: ' + pp('sg') + ' §4.5.'),
    body: cardS({ x: 120, y: 352, w: 1100, h: 400, d: .2, cls: 'gl', head: '④ Controlled comparison: 9B SFT, same task budget, setup differs' }, sv(40, 90, 1020, 280, ax)
        + inner(40, 340, 1020, 18, '64 apps also has a higher performance ceiling. Even at 1,024 tasks per app, the median share of tools used is 51%, so the gap is not from exhausted app features', 'b5 m'))
      + cardS({ x: 1240, y: 352, w: 560, h: 400, d: .35, head: '④ Law error, top 25% FLOPs' }, sv(30, 90, 500, 120, mae)
        + inner(30, 230, 500, 18, 'Setup: Qwen3.5 in four sizes (2B–27B) · 849 trained models · 458,752 tasks, SFT on GLM-5.2 trajectories', 'b5 m'))
      + tailN(768, 172, 'Caveats', 'At small budgets, concentrating on few apps is better, as the belief says. Diagnostics are AppWorld and SynthAPI-Holdout from the same pipeline; the authors note the law was validated on one pipeline only and has no user simulation. SimSAT’s breadth experiment (3,524 trajectories fixed, 3 → 12 domains: 62.5% → 67.7%) points the same way',
        'with a large budget, add apps and DB states per task rather than tasks; with a small budget, concentrate on few apps') });
}
{
  slides.push({ part: 'p5', sub: 'Open problems ② training unit and adaptation', short: 'Open: adaptation',
    title: 'The other: supervise at the decision level\nand **adapt environments to the learner**',
    cues: [cue('So', 'Before adding SFT trajectories, first count how many actions are unexplained by the information available at that point')],
    foot: foot('Trajectory2Gym, 2026, arXiv:2610.33568 (five Qwen3 sizes, equal-weight average of Tau1 · Tau2 · BFCL) · EnvOpt, 2026, arXiv:2611.41901 · TOUMAII, 2026, arXiv:2611.26722.'),
    body: [['Trajectory2Gym: decision-level', 'Even successful trajectories miss multi-step dependencies or include actions not justified by visible information, so they are poor supervision', 'Supervising only decisions grounded in the visible record keeps ungrounded actions out of training', ['+16.9~29.8%p', 'average gain over three benchmarks']],
      ['EnvOpt: closed-loop env evolution', 'Over repeated env synthesis, even strong agents often lose the link between observed behavior, training intent and the executed environment', 'Tying environments to a traceable training goal each round turns disconnected attempts into a closed loop that accumulates feedback', null],
      ['TOUMAII: tool-call preferences', 'SFT shows only correct calls without contrasting plausible wrong ones, and tool-calling preference data is very rare', 'Pairing Toucan-1.5M dialogues with the call failures models actually make, as rejected, lets DPO learn exactly that contrast', ['about 4.5M', 'verified preference pairs']]]
      .map((c, i) => cardS({ x: 120 + i * 570, y: 352, w: 540, h: 588, d: .2 + i * .12, cls: i ? '' : 'gl', head: c[0] },
        inner(30, 84, 480, 18, '① Where it was stuck', 'b8 g') + inner(30, 116, 480, 19, c[1], 'b5')
        + inner(30, 250, 480, 18, '② Key insight', 'b8 g') + inner(30, 282, 480, 19, c[2], 'b5')
        + (c[3] ? stat(30, 430, 480, c[3][0], c[3][1], i === 0) : inner(30, 440, 480, 19, 'Eval: tau2-bench · BFCL-v4 · AppWorld', 'b5 m')))).join('') });
}

/* ---------- 마무리 ---------- */
slides.push({ part: 'end', plain: true, title: 'End', short: 'End', cues: [],
  body: el({ cls: 'end-t' }, 'End') });

/* 데이터 장마다 오른쪽 위에 축 띠를 붙인다 */
slides.forEach((sl) => { if (sl.ax) { sl.body += axBand(sl.ax); delete sl.ax; } });

window.DECK = { parts: PARTS, slides };
