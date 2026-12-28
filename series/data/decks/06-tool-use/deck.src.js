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
  { id: 'cover', tag: '', name: '표지' },
  { id: 'p1', tag: 'PART 1', name: '개요' },
  { id: 'p2', tag: 'PART 2', name: '출발점' },
  { id: 'p3', tag: 'PART 3', name: 'SFT 데이터' },
  { id: 'p4', tag: 'PART 4', name: '환경' },
  { id: 'p5', tag: 'PART 5', name: '정리' },
  { id: 'end', tag: '', name: '마무리' },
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
const paper = (name, year, id) => name + ', ' + year + ', ' + (id ? 'arXiv:' + id : '기술 보고서');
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
  + inner(30, sy || h - 48, 1620, 19, '<b class="g">그래서</b> ' + so, 'b5'));
const tail5 = (lim, so, lab) => tailN(768, 172, lab || '⑤ 남은 한계', lim, so);
/* 원문에 한계 절이 없어 논문 수치에서 단서를 뽑은 ⑤의 라벨 */
const NOLIM = '⑤ 남은 한계 (원문에 한계 절 없음 · 논문 수치에서 본 단서)';
/* 변화 장: 위쪽 띠에 ①②, 아래에 왼쪽 앞 데이터의 샘플 · 가운데 바뀐 것 하나 · 오른쪽 이 데이터의 샘플을 같은 가로선에 둔다.
 * 단계 0: ①② 띠와 앞 샘플, 1: 바뀐 것, 2: 새 샘플 */
const chg = (o) => {
  if (o.metric) return chgP(o);
  const mid = sv(712, 170, 236, 120, AR(8, 60, 228, 60, NEW, 4));
  slides.push({ part: o.part, sub: o.sub, title: o.title, short: o.short, steps: o.steps || 2, cues: o.cues || [], foot: o.foot, ax: o.ax,
    body: beat(120, 352, 830, 140, '① 막힌 점', o.why, .1) + beat(970, 352, 830, 140, '② 핵심 통찰', o.key, .15)
      + cardS({ x: 120, y: 508, w: 1680, h: 432, d: .2, cls: 'gl', head: o.head },
      Hs(0, sbox(26, 80, 686, 336, o.left[0], o.left[1]))
      + Hs(1, mid + inner(718, 96, 224, 20, o.op, 'b8 g') + (o.op2 ? inner(718, 296, 224, 18, o.op2, 'b5 m') : ''))
      + Hs(2, sbox(948, 80, 706, 336, o.right[0], o.right[1], true))) });
};
/* ---------- 파이프라인 지도 (그리는 부품은 tools/deck-common.js의 mapSlide) ----------
 * 과제 한 건이 학습 데이터가 되는 경로. 칸 아래 회색 글자는 축 띠의 축 이름이다. 점선 칸은 일부 데이터에만 있다. */
/* 칸: [x, y, w, h, 이름, 바꾼 PART, 점선, 칸 아래 축 이름] */
const PMAP = {
  real: [0, 236, 128, 44, '실제 API', [2, 3, 4], 0, '출처'], synth: [0, 380, 128, 44, '합성 도구', [3], 0],
  task: [170, 308, 128, 44, '지시 · 과제', [2, 3, 4], 0, '다양성'], turn: [320, 308, 128, 44, 'multi-turn', [3], 1, '구조'], exec: [470, 308, 128, 44, '도구 실행', [3, 4], 0, '환경'], verify: [620, 308, 128, 44, '호출 검증', [3, 4], 0, '검증'],
  traj: [794, 178, 128, 44, '궤적 생성', [2, 4], 0], tfilt: [944, 178, 128, 44, '궤적 거름', [3], 1], sft: [1094, 178, 128, 44, 'SFT 학습', null, 0],
  rlenv: [794, 438, 128, 44, '보상 환경', [4], 0], rl: [944, 438, 128, 44, 'RL 학습', null, 0] };
/* r = 0: [PART 번호, 이름, 바꾼 칸], r = PART 번호: [데이터, 가리키는 칸, 바꾼 것] */
const PNOTES = {
  0: [[2, 'PART 2 출발점', '실제 API 호출과 DFS 탐색'], [3, 'PART 3 SFT 데이터', '검증 필터, 합성 도구, multi-turn, 실제 MCP'], [4, 'PART 4 환경', '검증 함수 · 코드 환경 · 상태 simulator']],
  2: [['ToolBench', ['real', 'task', 'traj'], 'RapidAPI 실제 호출, ChatGPT 지시, DFS 탐색']],
  3: [['APIGen', ['verify'], '형식 · 실행 · 의미 3단계 필터'], ['ToolACE', ['synth', 'task'], '실제 + 진화 합성 API 풀'], ['APIGen-MT', ['verify', 'turn'], 'blueprint 검증 뒤 사용자 LM과 대화'],
    ['Kimi K2', ['synth', 'exec'], 'MCP 명세 + 합성 도구, 실행은 시뮬레이터'], ['TOUCAN', ['real', 'turn', 'exec', 'tfilt'], '실제 MCP 서버 실행, multi-turn 확장']],
  4: [['DeepSeek-V3.2', ['task', 'verify', 'rlenv'], 'DB · 도구 · 검증 함수를 합성해 RL'], ['Agent World Model', ['exec', 'rlenv'], 'SQL DB 위 코드 환경으로 RL'],
    ['SimSAT', ['exec', 'traj'], '상태 추적 LLM simulator로 궤적'], ['ToolSpace', ['real', 'task', 'rlenv'], '실행 trace에서 도구 조합 · 과제']] };
/* 고정 선: 공통 경로에서 SFT · RL로 갈린다. 이 도메인의 데이터에는 앞 칸으로 돌아가는 고리가 없다 */
const PWIRES = (() => { const ar = (x1, y1, x2, y2) => AR(x1, y1, x2, y2, 'var(--mute)', 2), ln = (x1, y1, x2, y2) => L(x1, y1, x2, y2, 'stroke:var(--mute);stroke-width:2');
  return B(-20, 110, 1270, 480, 'var(--line)', 'var(--soft)', 20) + T(0, 140, '과제 한 건이 학습 데이터가 되기까지', { a: 'start', z: 17, b: 700, c: 'mute' })
    + ln(128, 258, 146, 258) + ln(128, 402, 146, 402) + ln(146, 258, 146, 402) + ar(146, 330, 169, 330)
    + [[298, 319], [448, 469], [598, 619]].map(([a, b]) => ar(a, 330, b, 330)).join('')
    + ln(748, 330, 770, 330) + ln(770, 200, 770, 460) + ar(770, 200, 793, 200) + ar(770, 460, 793, 460)
    + ar(922, 200, 943, 200) + ar(1072, 200, 1093, 200) + ar(922, 460, 943, 460); })();
const PMAPCFG = { M: PMAP, notes: PNOTES, wires: PWIRES, nx: 1300, ny: 350, z: 18, sub: '파이프라인 지도',
  foot: ['초록 테두리 = 이 deck의 데이터가 바꾼 칸, 번호 = 바꾼 PART. 칸 아래 회색 글자는 축 띠의 축 이름. 점선 칸은 일부 데이터에만 있음. 데이터마다 거치지 않는 칸이 있는 개념도.',
    '초록 테두리 = 이 PART의 데이터가 바꾼 칸, 번호 = 오른쪽 데이터, 흐린 글자 = 다른 PART에서 바꾼 칸. 칸 아래 회색 글자는 축 띠의 축 이름. 점선 칸은 일부 데이터에만 있음.'] };
/* 샘플 안의 줄: 글자 크기 z, 색 class */
const ln = (x, y, w, z, html, cls) => inner(x, y, w, z, html, cls || 'b5');
/* 샘플 안의 코드 블록: 줄 배열을 회색 판 위에 쓴다 */
const code = (x, y, w, lines, z) => { z = z || 19; return '<div class="abs" style="left:' + x + 'px;top:' + y + 'px;width:' + w + 'px;height:' + (lines.length * z * 1.6 + 24) + 'px;border-radius:10px;background:var(--soft)"></div>'
  + lines.map((t, i) => inner(x + 20, y + 12 + i * z * 1.6, w - 40, z, t, 'b7 nw')).join(''); };
const sp = '&nbsp;&nbsp;&nbsp;&nbsp;';
/* 이 글꼴은 숫자 사이 공백이 좁아 숫자 나열이 붙어 보이므로 공백을 두 칸으로 넓힌다 */
const ns = (t) => t.replace(/ /g, '&nbsp;&nbsp;');
/* 축 띠: 6칸 중 on에 든 칸만 초록 */
const AX = ['출처', '검증', '구조', '환경', '다양성', '실패'];
const AXN = ['도구 출처', '정답 검증 방식', '상호작용 구조', '환경화', '다양성 · 조합', '난이도 · 실패 경로'];
const axStrip = (x, y, on, cw) => { cw = cw || 68; return AX.map((a, i) => { const hi = on.indexOf(i) >= 0;
  return B(x + i * (cw + 4), y, cw, 44, hi ? NEW : 'var(--soft2)', hi ? NEW : 'var(--soft)', 6) + T(x + i * (cw + 4) + cw / 2, y + 29, a, { z: 18, b: hi ? 800 : 600, c: hi ? 'bg' : 'mute' }); }).join(''); };
const axBand = (on) => svg(1368, 214, 432, 92, G(.5, T(0, 20, '깊게 판 축', { a: 'start', z: 18, b: 700, c: 'mute' }) + axStrip(0, 34, on)));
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
const flowCard = (items, w) => cardS({ x: 120, y: 352, w: w || 660, h: 400, d: .2, head: '구축 파이프라인' }, sv(30, 80, (w || 660) - 60, 320, flowC(0, 0, (w || 660) - 60, items, 80)));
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
  ts: ['ToolSpace: Scaling Tool-Centric Environment Synthesis for Long-Horizon Agents', 2026, '2611.05036v1 (2026-12 v2에서 저자가 계산 오류로 철회)'],
};
const pp = (k) => paper.apply(null, P[k]);
/* 이 deck의 장난감 예시: 항공권 변경 요청. 동기 장과 변화 장의 샘플이 모두 이 예시를 쓴다 */
const REQ = '"R123 예약을 내일 오후 KE903 편으로 바꿔 주세요"';

/* ---------- 표지 ---------- */
slides.push({ part: 'cover', plain: true, title: 'Tool Use', short: '표지', cues: [],
  body: el({ cls: 'cover-green', rel: true, k: 'wipe' }) + coverBlocks()
    + el({ cls: 'cover-meta', d: .5 }, '2026-12')
    + el({ tag: 'h1', cls: 'cover-title', d: .45, style: 'top:360px;font-size:104px;line-height:1.15' }, 'Tool Use')
    + el({ x: 128, y: 700, d: .8, cls: 'b7', style: 'font-size:30px;color:var(--k)' }, 'ToolBench에서 실행 근거 기반 환경 합성까지 · 핵심 데이터 10개') });

/* ---------- PART 1 개요 ---------- */
{
  const K = [['SFT 데이터 · 2023 ~ 2025', '정적 궤적을 검증하며 합성', '실행 · 규칙 · LLM으로 거른 <b class="g">호출과 대화</b>를 만듭니다', [['ToolBench', '실제 API · LLM 주석'], ['APIGen · ToolACE', '검증 내장 합성'], ['APIGen-MT', '시뮬레이션 사용자']]],
    ['실제 MCP · 2025', '실제 MCP 도구로 규모 확장', 'GitHub · registry의 <b class="g">MCP 서버</b>로 궤적을 만듭니다', [['Kimi K2', '실제 MCP + 합성 도구'], ['TOUCAN', '실제 실행 궤적 1.5M']]],
    ['환경 갈래 · 2025-12 ~ 2026', '데이터 대신 실행 환경을 합성', 'DB와 도구 코드, <b class="bl">검증 함수까지</b> 만들어 RL합니다', [['DeepSeek-V3.2', 'verification 함수'], ['Agent World Model', 'SQL DB 환경 1,000'], ['ToolSpace · SimSAT', '실행 trace · world model']]]];
  slides.push({ part: 'p1', sub: '결론', title: 'tool use 데이터는 정적 궤적에서\n**실행 가능한 환경으로** 옮겨 갔습니다', short: '결론',
    cues: [cue('범위', '저장소 patch는 04, shell은 05, 검색은 07, GUI는 08, 도메인 혼합은 17 deck에서 다룹니다')],
    body: K.map((k, i) => cardS({ x: 120 + i * 570, y: 352, w: 540, h: 424, d: .2 + i * .12, cls: i ? 'gl' : '', head: k[0] },
      inner(30, 90, 480, 26, k[1], 'b8') + inner(30, 134, 480, 20, k[2], 'b5')
      + sep(206) + k[3].map((m, j) => inner(30, 222 + j * 56, 250, 19, m[0], 'b7') + inner(290, 222 + j * 56, 230, 19, m[1], 'b7 m')).join(''))).join('')
      + cardS({ x: 120, y: 796, w: 1680, h: 144, d: .6, cls: 'gl', head: '2026년 12월 표준' },
        inner(40, 80, 1600, 22, 'DB 상태를 가진 코드 기반 합성 환경과 프로그램 검증기로 RL하고, 같은 환경에서 뽑은 SFT 궤적을 앞에 둡니다', 'b5')) });
}
/* 동기 ① 과제 단위 */
{
  const col = (x, d, head, codeL, note, hi) => cardS({ x, y: 352, w: 405, h: 420, d, cls: hi ? 'gl' : '', head },
    code(20, 84, 365, codeL, 18) + inner(24, 330, 357, 19, note, hi ? 'b8 g' : 'b5 m'));
  slides.push({ part: 'p1', sub: '왜 어려운가 ① 과제 단위', short: '동기: 과제 단위',
    title: 'tool use 과제의 단위는 호출 하나에서\n**정책을 지키며 DB를 바꾸는 대화로** 커졌습니다',
    cues: [cue('이어지는 장', '단일 호출은 ToolBench · APIGen, 여러 turn은 APIGen-MT, DB 상태는 DeepSeek-V3.2 · AWM이 다룹니다')],
    foot: foot('예약 번호 · 편명 · 함수 이름 · 정책은 설명용 예시. 이 deck의 동기 장과 변화 장은 모두 이 항공권 변경 예시를 씁니다.'),
    body: col(120, .2, '단일 호출', ['user: "R123 예약을 내일', sp + '오후 KE903 편으로 바꿔 주세요"', '', 'change_flight(', sp + 'res="R123",', sp + 'flight="KE903")'], '정답은 호출 한 줄')
      + col(545, .3, '다단계 호출', ['get_reservation("R123")', '→ KE901, 이코노미', 'search_flights(date="내일")', '→ KE903 · KE905', 'change_flight("R123", "KE903")'], '앞 호출의 결과가 다음 인자')
      + col(970, .4, '사용자와 여러 turn', ['user: 비행기 바꿔 주세요', 'agent: 예약 번호를 알려 주세요', 'user: R123이요', 'agent: 오후 편은 KE903 · KE905입니다', 'user: KE903으로요'], '필요한 정보를 대화로 모읍니다')
      + col(1395, .5, 'DB 상태 변화와 정책', ['정책: 출발 24시간 안 변경은 수수료', 'reservations.R123.flight', sp + 'KE901 → KE903', 'payments += 수수료', '정책 위반 요청은 거절'], '최종 DB 상태가 정답', true) });
}
/* 동기 ② 정답 판정 */
{
  const rows = [['판정 방식', '확인하는 것', '놓치는 것 (예시 호출 change_flight("R123", "KE903"))', '쓰는 데이터'],
    ['형식 검사', '함수 이름 · 인자 타입', '편명을 KE905로 틀려도 통과', 'APIGen 1단계'],
    ['실제 실행', '오류 없이 응답이 옴', '사용자가 원한 편이 아니어도 실행은 성공. 실제 예약 변경은 되돌리기 어려움', 'APIGen · TOUCAN'],
    ['LLM judge', '의도 · rubric에 맞는가', 'judge가 잘못 판정하거나 수수료 반영 같은 상태를 보지 못함', 'ToolACE · Kimi K2'],
    ['DB 상태 비교', '최종 DB가 정답 상태와 같은가', '정답 상태를 만들 solution이 필요하고, 대화 품질은 보지 않음', '<span class="bl">DeepSeek-V3.2 · AWM</span>']];
  slides.push({ part: 'p1', sub: '왜 어려운가 ② 정답 판정', short: '동기: 판정',
    title: '같은 호출도 판정 방식마다 놓치는 것이 달라\n**판정이 프로그램 검증으로** 옮겨 갔습니다',
    cues: [cue('이어지는 장', 'AWM은 DB 상태 비교에 LLM judge를 더해 환경 자체의 오류를 따로 가립니다')],
    foot: foot('놓치는 것의 예는 설명용.'),
    body: table(120, 352, [220, 330, 760, 330], rows, 108, 20, (i, j) => j === 0 && i === 4, .2) });
}
/* 동기 ③ 도구 출처 */
{
  const c3 = (x, d, head, good, bad, who, cls) => cardS({ x, y: 352, w: 540, h: 460, d, cls, head },
    inner(30, 84, 480, 19, '얻는 것', 'b7 m') + inner(30, 118, 480, 21, good, 'b8 g')
    + inner(30, 196, 480, 19, '대가', 'b7 m') + inner(30, 230, 480, 21, bad, 'b8 am')
    + sep(340) + inner(30, 364, 480, 19, who, 'b5'));
  slides.push({ part: 'p1', sub: '왜 어려운가 ③ 도구 출처', short: '동기: 도구 출처',
    title: '도구를 어디서 얻느냐가\n**실제성과 규모 · 안정성을** 맞바꿉니다',
    cues: [cue('이어지는 장', 'ToolSpace는 실제 실행 기록에서 조합을 캐고 상태 변경 도구만 코드 DB로 옮깁니다')],
    body: c3(120, .2, '실제 API · MCP 서버', '실제 응답 형식과 오류', '응답이 바뀌고 인증이 필요하며, 상태를 바꾸는 호출은 위험합니다', 'ToolBench · APIGen · Kimi K2 · TOUCAN', '')
      + c3(690, .32, 'LLM이 합성한 명세', '도메인 · API 수를 마음대로 늘림', '실행할 수 없어 응답을 LLM이 지어내고 정확성을 LLM이 판정합니다', 'ToolACE · Simulate to Generalize', '')
      + c3(1260, .44, '코드로 구현한 합성 도구', '재설정 가능한 DB 상태와 프로그램 검증', '생성한 코드에 버그가 들어갑니다', 'DeepSeek-V3.2 · Agent World Model', 'gl') });
}
/* 계보도: 행은 시기, 화살표 라벨은 앞 데이터의 남은 한계. "출처:"로 시작하는 라벨은 문제가 앞 데이터가 아닌 곳에서 왔음을 뜻하고,
 * 점선 화살표는 한계 계승이 아닌 관계(같은 방향 · 원천 · 대조)다 */
{
  const W = 230, H = 50, CY = 590;
  const RY = [0, 140, 300, 460];
  const RL = ['2023', '2024', '2025', '2026'];
  const ST = { o: ['var(--soft2)', 'var(--soft)'], s: [NEW, 'var(--gs)'], r: [BLUE, 'var(--bs)'], c: ['var(--soft2)', 'none'] };
  const N = {}, nd = (id, x, y, name, sub, k, dash) => { N[id] = { x, y }; return B(x, y, W, H, ST[k][0], ST[k][1], 10, dash) + T(x + W / 2, y + 22, name, { z: 19, b: 800 }) + T(x + W / 2, y + 43, sub, { z: 16, b: 500, c: 'mute' }); };
  let s = RL.map((r, i) => T(0, RY[i] + 31, r, { a: 'start', z: 17, b: 700, c: 'mute' })).join('') + T(0, CY + 31, '2026 후보', { a: 'start', z: 17, b: 700, c: 'mute' });
  s += [['TB', 130, RY[0], 'ToolBench', '실제 API · LLM 주석', 'o'],
    ['AG', 130, RY[1], 'APIGen', '3단계 검증', 's'], ['TA', 540, RY[1], 'ToolACE', '실제 + 합성 API 풀', 's'],
    ['MT', 130, RY[2], 'APIGen-MT', '시뮬레이션 사용자', 's'], ['K2', 540, RY[2], 'Kimi K2', 'MCP 명세 + 시뮬레이터', 's'], ['TC', 860, RY[2], 'TOUCAN', '실제 MCP 실행 궤적', 's'], ['DS', 1180, RY[2], 'DeepSeek-V3.2', 'verification 함수', 'r'],
    ['TS', 860, RY[3], 'ToolSpace', '실행 trace에서 환경', 'r'], ['AW', 1180, RY[3], 'Agent World Model', 'SQL DB 코드 환경', 'r']].map((a) => nd.apply(null, a)).join('');
  s += nd('SG', 1450, RY[3], 'Simulate to Generalize', 'LLM world model', 'r', 1);
  s += [['Scaling Laws', '도구 · DB 다양성'], ['EdgeGen', '규칙 위반 과제'], ['Trajectory2Gym', '결정 단위 감독'], ['TOUMAII', 'tool-calling 선호'], ['EnvOpt', '폐루프 환경 진화']]
    .map((c, i) => B(130 + i * 312, CY, 290, H, ST.c[0], ST.c[1], 10, 1) + T(275 + i * 312, CY + 22, c[0], { z: 19, b: 800, c: 'mute' }) + T(275 + i * 312, CY + 43, c[1], { z: 16, b: 500, c: 'mute' })).join('');
  s += T(1000, 176, 'Hammer (2024-10)', { a: 'start', z: 17, b: 500, c: 'mute' }) + T(1000, 204, 'AgentScaler (2025-09) · InfTool (2025-12)', { a: 'start', z: 17, b: 500, c: 'mute' });
  const E = (x1, y1, x2, y2, c) => AR(x1, y1, x2, y2, c, 2.5);
  /* 점선 화살표 */
  const ED = (x1, y1, x2, y2, c) => { const a = Math.atan2(y2 - y1, x2 - x1), q = (t, r) => (x2 - r * Math.cos(a + t)).toFixed(1) + ',' + (y2 - r * Math.sin(a + t)).toFixed(1);
    return L(x1, y1, x2 - 8 * Math.cos(a), y2 - 8 * Math.sin(a), 'stroke:' + c + ';stroke-width:2.5;stroke-dasharray:7 5') + '<polygon points="' + x2 + ',' + y2 + ' ' + q(.45, 15) + ' ' + q(-.45, 15) + '" style="fill:' + c + '"/>'; };
  /* 화살표 라벨: 줄 배열을 20px 간격으로 쓴다 */
  const lab = (x, y, lines, a) => lines.map((t, i) => T(x, y + i * 20, t, { a, z: 16, b: 600 })).join('');
  const e = E(245, 52, 245, 138, NEW) + lab(262, 84, ['통과 기준이 실행 확인이 아님 ·', '앞 데이터 대부분 검증 없음'], 'start')
    + E(362, 165, 538, 165, NEW) + lab(450, 204, ['수집한 API 21개 카테고리 ·', '단일 turn'], 'middle')
    + E(245, 192, 245, 298, NEW) + lab(262, 252, ['단일 turn만 ·', 'multi-turn은 향후 과제'], 'start')
    + ED(655, 192, 655, 298, 'var(--mute)') + lab(672, 236, ['같은 방향: 합성 명세 진화', '출처: 외부 · 실제 환경 구축 비용'], 'start')
    + E(772, 325, 858, 325, NEW) + lab(815, 384, ['도구 실행 시뮬레이션 ·', '데이터 비공개'], 'middle')
    + lab(1295, 262, ['출처: 외부 ·', '오픈 모델의 agent 일반화 격차'], 'middle')
    + ED(975, 352, 975, 458, 'var(--mute)') + lab(990, 400, ['원천: 실제 MCP', '실행 trace 1.5M'], 'start')
    + E(1295, 352, 1295, 458, BLUE) + lab(1310, 396, ['파이프라인과 환경 비공개', '(AWM이 지적)'], 'start')
    + E(1178, 485, 1092, 485, BLUE) + lab(1135, 538, ['시나리오 → DB → 도구 순서 ·', '과제는 한 환경 안'], 'middle')
    + ED(1412, 485, 1448, 485, BLUE) + lab(1680, 538, ['대조: 앱마다 구축 · 상태 채우기 비용', '원문은 AWM을 인용하지 않음'], 'end');
  const LG = [['o', '출발점'], ['s', 'SFT 데이터 갈래'], ['r', '환경 갈래'], ['c', '2026 후보']];
  const lg = LG.map((g, i) => { const x = (i % 2) * 210, y = Math.floor(i / 2) * 36; return B(x, y, 28, 24, ST[g[0]][0], ST[g[0]][1], 6, g[0] === 'c') + T(x + 38, y + 19, g[1], { a: 'start', z: 17, b: 600 }); }).join('')
    + T(0, 91, '회색 글자: 장이 없는 데이터', { a: 'start', z: 17, b: 600, c: 'mute' });
  slides.push({ part: 'p1', sub: '계보도', title: 'SFT 데이터 갈래가 실제 MCP까지 커진 뒤\n**환경 갈래가** 갈라져 나왔습니다', short: '계보도',
    cues: [cue('읽는 법', '라벨은 앞 데이터의 남은 한계, "출처:"는 외부에서 온 문제, 점선은 한계를 잇지 않는 관계입니다')],
    body: svg(1340, 196, 460, 110, G(.1, lg)) + svg(120, 330, 1680, 660, G(.15, s) + G(.3, e)) });
}
/* 차별점 축 */
{
  const axCard = (x, w, i, def, ex, rival, d) => cardS({ x, y: 352, w, h: 588, d, head: AXN[i] },
    sv(30, 84, w - 60, 50, axStrip(0, 0, [i], 76)) + inner(30, 146, w - 60, 21, def, 'b7')
    + '<div class="abs" style="left:30px;right:30px;top:216px;height:206px;border-radius:12px;background:var(--soft)"></div>' + inner(52, 232, w - 104, 19, ex, 'b5')
    + inner(30, 444, w - 60, 19, rival, 'b5 m'));
  slides.push({ part: 'p1', sub: '차별점 축 ① 도구와 판정', short: '축: 출처 · 검증 · 구조',
    title: '앞 세 축은 도구 출처, 정답 검증 방식,\n**상호작용 구조**입니다',
    cues: [cue('축 띠 읽는 법', '데이터 장 오른쪽 위의 여섯 칸 띠는 이 장과 다음 장의 여섯 축이고, 그 데이터가 깊게 판 축만 초록으로 칠합니다')],
    body: axCard(120, 540, 0, '도구가 실제인가, 명세인가, 코드인가', '<b>실제 API · MCP</b>: RapidAPI · GitHub<br><b>합성 명세</b>: LLM이 지은 API 문서<br><b>코드 구현</b>: DB 위에서 도는 함수', '경쟁 지점: 실제성과 규모 · 안정성의 교환', .2)
      + axCard(690, 540, 1, '정답을 무엇으로 거르는가', '형식 검사 → 실제 실행<br>→ LLM judge<br>→ DB 상태 비교 · 검증 함수', '경쟁 지점: LLM 판단을 얼마나 프로그램 검증으로 바꾸는가', .32)
      + axCard(1260, 540, 2, '호출 하나인가, 상태 있는 대화인가', '단일 호출 → 다단계 호출<br>→ 시뮬레이션 사용자와 여러 turn<br>→ DB 상태 변화와 정책 준수', '경쟁 지점: tau-bench 류 과제를 얼마나 재현하는가', .44) });
  slides.push({ part: 'p1', sub: '차별점 축 ② 환경과 범위', short: '축: 환경 · 다양성 · 실패',
    title: '뒤 세 축은 환경화, 다양성 · 조합,\n**실패 경로**입니다',
    cues: [],
    body: axCard(120, 540, 3, '정적 궤적인가, 재설정 가능한 환경인가', '<b>SFT 데이터</b>: 고정된 궤적<br><b>RL 환경</b>: DB · 도구 · 과제 · 보상을 함께 내놓음', '경쟁 지점: 환경 수와 환경당 신뢰도(버그율)', .2)
      + axCard(690, 540, 4, '도구 · 도메인 · DB가 얼마나 넓은가', 'API 풀 크기<br>도구 조합 그래프<br>도메인 · DB 다양성', '경쟁 지점: 과제 수보다 도구 · DB 다양성이 낫다는 근거', .32)
      + axCard(1260, 540, 5, '성공 경로만 담는가', '무관 질의 거절<br>규칙 위반 요청<br>오류 복구', '경쟁 지점: happy path 밖의 과제를 얼마나 담는가', .44) });
}

mapSlide(PMAPCFG, 'p1', 0, 'tool-use 데이터는 도구 원천부터 실행 · 검증까지\n**파이프라인의 다른 칸**을 바꿨습니다', '파이프라인 지도');

/* ---------- PART 2 출발점 ---------- */
mapSlide(PMAPCFG, 'p2', 2, 'ToolBench는 **실제 API 호출과 DFS 탐색**으로\n기본 경로를 만들었습니다', '출발점 지도');
/* 논문마다 첫 장(변화 장)의 위쪽 띠에 ① 막힌 점과 ② 핵심 통찰, 마지막 장에 ④ 근거(조건 포함)와 ⑤ 남은 한계를 둔다 */
chg({ part: 'p2', sub: 'ToolBench: 변화', short: 'ToolBench 변화', ax: [0, 4],
  title: 'ToolBench는 실제 응답이 없던 API 데이터를\n**실제 API 호출과 DFS 탐색으로** 바꿨습니다',
  why: 'instruction tuning이 tool use를 다루지 않아 Vicuna · Alpaca는 프롬프트를 다듬어도 pass rate가 0입니다. 앞 데이터는 실제 호출이 0회이거나(APIBench · ToolAlpaca) API가 53개뿐이고(API-Bank) 단일 도구에 묶입니다',
  key: 'ReACT는 한 방향만 탐색해 GPT-4도 유효한 풀이 경로를 자주 못 찾습니다. 실제 API 응답을 보며 되돌아갈 수 있는 DFS 결정 트리로 탐색 공간을 넓혀야 경로를 얻습니다',
  head: '오픈 모델이 실제 API를 쓰게 가르치려면?',
  left: ['앞 데이터: APIBench · ToolAlpaca · API-Bank', ln(22, 60, 640, 20, '<b>API</b>: 명세만 있거나(실제 호출 0회) 53개 규모', 'b5') + ln(22, 112, 640, 20, '<b>도구</b>: instruction 하나에 도구 하나', 'b5')
    + ln(22, 196, 640, 21, '항공권 변경 같은 실제 서비스의 응답을 받지 않음', 'b8 am')],
  op: 'RapidAPI 수집 + ChatGPT 지시 생성 + DFS 결정 트리 탐색', metric: 'pass rate, ChatGPT 주석', B: [44.5, '44.5% (ReACT@N)'], A: [63.8, '63.8% (DFSDT)'], keep: 'ChatGPT · 같은 비용 · ToolEval 판정',
  right: ['ToolBench instance', ln(22, 60, 660, 19, '<b>API</b>: RapidAPI의 항공 · 여행 카테고리', 'b5') + ln(22, 104, 660, 19, '<b>지시</b>: ChatGPT 생성 ' + REQ, 'b5')
    + code(22, 160, 660, ['get_reservation → search_flights', '→ change_flight  (실제 API 응답)'], 18)
    + ln(22, 274, 660, 20, 'DFS 결정 트리로 경로를 펼쳐 "passed" 경로만 남김', 'b8 g')],
  foot: foot(pp('tb') + ' Abstract · §1 Table 1 · §2.3 · §3.2 Table 4. "passed"의 판정 기준은 원문 주석 단계에 적혀 있지 않음. 카테고리와 호출 내용은 설명용 예시. 막대는 구축 장 ④의 주석 방법 비교(ReACT@N 대 DFSDT)이고 0에서 시작. 데이터 자체의 통제 비교는 없음.') });
{
  const bars = hbar(0, 10, 240, 560, 'ReACT@N', 44.5 / 70, '44.5%', 'var(--soft2)') + hbar(0, 80, 240, 560, 'DFSDT', 63.8 / 70, '63.8%', NEW, 1);
  slides.push({ part: 'p2', sub: 'ToolBench: 구축', short: 'ToolBench 구축', ax: [0, 4],
    title: 'ReACT로는 경로를 못 찾아 DFS로 펼치자\n같은 비용에서 **44.5%가 63.8%로** 올랐습니다',
    cues: [],
    foot: foot(pp('tb') + ' §2 · §3.1 Table 3 · §3.2 Table 4. pass rate는 ChatGPT 기반 ToolEval 판정. 막대는 0부터 그림.'),
    body: flowCard([['RapidAPI Hub에서 API 수집', '실제 REST API 16,464개 · 49개 카테고리'], ['ChatGPT로 instruction 생성', '단일 도구 I1 · 다중 도구 I2 · I3'], ['DFSDT로 풀이 경로 탐색', '실제 API 응답을 보며 여러 경로를 펼침', 1], ['instance 126,486개', '실제 API 호출 469,585회', 1]])
      + proof(800, '④ 통제 비교: ChatGPT, 같은 비용, 주석 방법만 다름', sv(40, 84, 920, 130, bars)
        + inner(40, 230, 920, 18, '데이터 자체는 통제 비교 없음(앞 데이터로 같은 모델을 학습한 비교가 없음). LLaMA-2 7B를 학습한 ToolLLaMA(DFSDT)가 평균 pass 66.7% · win 60.0%로 teacher ChatGPT-DFSDT(64.8% · 64.3%)와 비슷합니다', 'b5 m'))
      + tail5('RapidAPI의 API가 시간에 따라 바뀌어 고정 정답 경로를 둘 수 없으므로 평가는 ChatGPT 판정(ToolEval, 사람과 pass rate 87.1% 일치)에 맡깁니다. 주석 단계의 "passed" 기준은 밝히지 않았고, 실행 결과로 정답을 확인하는 단계가 없습니다',
        '실제 API를 호출해도 정답은 실행 결과로 걸러야 합니다. 다음 장의 APIGen이 생성 과정에 실행 검증을 넣습니다', NOLIM) });
}

/* ---------- PART 3 SFT 데이터 ---------- */
mapSlide(PMAPCFG, 'p3', 3, 'SFT 데이터 갈래는 **검증 · 합성 도구 · multi-turn**을\n차례로 더했습니다', 'SFT 지도');
chg({ part: 'p3', sub: 'APIGen: 변화', short: 'APIGen 변화', ax: [1],
  title: 'APIGen은 검증 없이 쓰던 합성 호출을\n**형식 · 실행 · 의미 3단계 필터로** 바꿨습니다',
  why: '기존 function-calling 데이터는 대부분 정적이고 엄밀히 검증되지 않아 잡음이 섞입니다. 원문은 잡음을 비율로 재지 않았고, 자기 파이프라인의 생성 모델별 통과율이 34.42~84.15%라 검증 없이는 틀린 호출이 상당수 남음을 보입니다',
  key: '채팅 데이터와 달리 function-calling 답은 해당 API로 직접 실행할 수 있으므로, 형식 → 실행 → 의미 순서로 확인해 정답만 거를 수 있습니다',
  head: '틀린 호출이 학습 데이터에 섞이지 않게 하려면?',
  left: ['앞 데이터 일반: 검증 없음', ln(22, 60, 640, 20, '<b>query</b>: ' + REQ, 'b5') + code(22, 110, 640, ['change_flight(res="R123", flight="KE905")'], 18)
    + ln(22, 206, 640, 21, '편명이 틀려도 걸러지지 않음', 'b8 am')],
  op: '생성 과정에 3단계 필터 내장',
  right: ['APIGen 데이터 한 건', code(22, 60, 660, ['change_flight(res="R123", flight="KE903")'], 18)
    + ln(22, 140, 660, 19, '<b>1 형식</b>: 함수 이름 · 인자 타입 확인', 'b5') + ln(22, 186, 660, 19, '<b>2 실행</b>: 실제로 호출해 오류 없이 응답', 'b5') + ln(22, 232, 660, 19, '<b>3 의미</b>: 응답이 query에 답하는지 LLM 확인', 'b5')
    + ln(22, 288, 660, 20, '세 단계를 모두 통과한 query-answer만 남김', 'b8 g')],
  foot: foot(pp('ag') + ' §1 · §2 · §3.2 · §4.2 Table 1. 호출 내용은 설명용 예시.') });
slides.push({ part: 'p3', sub: 'APIGen: 구축', short: 'APIGen 구축', ax: [1],
  title: '검증 없는 호출이 섞여 3단계로 거르자\n**거른 데이터를 되돌리면 BFCL이** 떨어졌습니다',
  cues: [],
  foot: foot(pp('ag') + ' §3 · §5.2 Fig. 5 · Table 2 · §6. 공개 데이터 Salesforce/xlam-function-calling-60k.'),
  body: flowCard([['21개 카테고리의 실행 가능 API', '3,673개'], ['4종 query style로 query-answer 생성', ''], ['형식 검사 → 실제 실행 → 의미 검증', 'LLM이 응답과 query를 대조', 1], ['공개 60,000건', 'xlam-function-calling-60k', 1]])
    + proof(800, '④ 통제 비교: 2단계 · 3단계에서 거른 데이터를 학습에 되돌림', inner(40, 92, 920, 22, '되돌려 넣으면 <b class="g">BFCL 성능이 떨어지고</b>, 작은 모델(1B)에서 더 크게 떨어집니다', 'b5')
      + inner(40, 150, 920, 18, '수치는 원문 Fig. 5 그림에만 있고 본문은 방향만 적습니다', 'b5 m')
      + stat(40, 220, 400, '85.65%', 'xLAM-7B (FC)의 BFCL overall', true) + inner(470, 232, 450, 18, 'DeepSeek-Coder-7B-instruct-v1.5를 학습한 headline 결과이고, 2024-06-15 leaderboard 6위입니다', 'b5 m'))
    + tail5('REST API와 Python 함수만 다루고, 생성 절차는 단일 turn function calling만 구현했습니다. 저자는 multi-turn과 agent · 도구 사이의 복잡한 상호작용으로 넓히겠다고 적습니다',
      'function-calling SFT에는 실행으로 거른 호출만 씁니다. 단일 turn 한계는 ToolACE와 APIGen-MT가 이어받습니다') });
chg({ part: 'p3', sub: 'ToolACE: 변화', short: 'ToolACE 변화', ax: [4, 1],
  title: 'ToolACE는 공개 API에 기대던 풀을\n**실제 · 합성 API를 섞은 진화 풀로** 넓혔습니다',
  why: '실제 function-calling 데이터는 모으기 어렵고 기존 합성 파이프라인은 커버리지와 정확성이 부족합니다. 공개 API만으로 과제를 만들면 zero-shot 능력과 단일 turn에 묶여 의존 호출 · multi-turn을 다루지 못합니다',
  key: '사전학습 코퍼스의 API 문서에 도메인과 기능이 다양하게 들어 있어 LLM이 명세를 진화시켜 커버리지를 넓힐 수 있고, 호출은 API 정의의 형식과 엄격히 맞아야 하므로 실행 없이도 규칙으로 상당 부분 검증됩니다',
  head: '수집한 API 풀에 없는 도메인까지 넓히려면?',
  left: ['APIGen: 수집한 실제 API', ln(22, 60, 640, 20, '<b>API 풀</b>: 21개 카테고리의 실행 가능 API', 'b5') + ln(22, 112, 640, 20, '<b>항공</b>: 수집된 API에 있으면 씀', 'b5')
    + ln(22, 196, 640, 21, '수집할 수 없는 도메인과 의존 호출은 비어 있음', 'b8 am')],
  op: '실제 API + self-evolution 합성 명세', metric: 'BFCL, 같은 8B · 25K', B: [40.51, '40.51 (xLAM)'], A: [58.19, '58.19'], keep: 'LLaMA-3.1-8B-Instruct · 같은 25,000샘플 · BFCL overall',
  right: ['ToolACE API 풀의 명세 하나', code(22, 60, 660, ['name: change_flight', 'params: res (string), flight (string)', 'returns: {status, fee}'], 18)
    + ln(22, 198, 660, 19, '여러 agent가 대화를 만들고, 도구 응답도 LLM이 시뮬레이션', 'b5')
    + ln(22, 268, 660, 20, '규칙 · 모델로 이중 검증하고 실제 실행은 하지 않음', 'b8 g')],
  foot: foot(pp('ta') + ' Abstract · §1 · §2.1 · §2.2.1 · §2.3 · Appendix E.1 Table 6. 명세 내용은 설명용 예시. 막대는 구축 장 ④와 같은 값(ToolLLM 데이터는 24.90)이고 0에서 시작.') });
{
  const bars = hbar(0, 0, 230, 560, 'ToolLLM 데이터', 24.90 / 65, '24.90', 'var(--soft2)') + hbar(0, 56, 230, 560, 'xLAM (APIGen) 데이터', 40.51 / 65, '40.51', 'var(--soft2)') + hbar(0, 112, 230, 560, 'ToolACE 데이터', 58.19 / 65, '58.19', NEW, 1);
  slides.push({ part: 'p3', sub: 'ToolACE: 구축', short: 'ToolACE 구축', ax: [4, 1],
    title: '공개 API로는 도메인이 좁아 명세를 진화시키자\n같은 샘플 수에서 **40.5가 58.2로** 올랐습니다',
    cues: [],
    foot: foot(pp('ta') + ' §2 · §3.3 · Appendix E.1 Table 6 · Appendix H · ' + ref('데이터셋 카드 Team-ACE/ToolACE', 'https://huggingface.co/datasets/Team-ACE/ToolACE') + '. 제목의 40.5 · 58.2는 40.51 · 58.19를 반올림. 막대는 0부터 그림.'),
    body: flowCard([['API 풀 26,507개', '수집한 실제 API + self-evolution 합성 API', 1], ['여러 agent의 상호작용으로 대화 생성', '도구 응답은 LLM이 시뮬레이션'], ['규칙 검사 + 모델 검사', '실행 없이 이중 검증', 1], ['공개 부분집합 11,300행', 'Team-ACE/ToolACE']])
      + proof(800, '④ 통제 비교: LLaMA-3.1-8B-Instruct, 같은 25,000샘플, BFCL overall', sv(40, 84, 920, 160, bars)
        + inner(40, 254, 920, 18, '무관 질의 거절(Irrelevance)은 4.41 · 11.87 · 86.42입니다. 검증 ablation(검증 없음 &lt; 규칙만 &lt; 이중 검증)은 수치가 그림(Fig. 3)에만 있습니다', 'b5 m'))
      + tail5('저자가 밝힌 한계는 복잡도 평가의 계산량이 학습할 모델 크기에 따라 커지는 점과 일반 능력이 GPT-4에 못 미치는 점입니다. 원문은 실행하지 않는 검증을 효율의 장점으로 적고, 도구 응답도 LLM이 시뮬레이션합니다',
        '명세 합성으로 넓힌 도구는 실행 근거가 없으니 실행 검증 데이터와 섞어 씁니다') });
}
chg({ part: 'p3', sub: 'APIGen-MT: 변화', short: 'APIGen-MT 변화', ax: [2],
  title: 'APIGen-MT는 단일 turn 호출을\n**검증한 blueprint와 사용자 LM으로** 펼쳤습니다',
  why: '실제 사람과 agent의 multi-turn 데이터는 드물고 손으로 모으기 비쌉니다. APIGen은 단일 turn에 집중했고, multi-turn을 다룬 다른 데이터는 사람과 agent의 주고받음이 없습니다. 원문은 이 부족을 비율로 재지 않았습니다',
  key: '정답 action과 기대 출력을 가진 task blueprint를 먼저 검증하고 그 뒤에 대화를 시뮬레이션하면, 과제 설계의 오류와 대화의 오류가 분리되어 검증 가능성과 자연스러운 대화를 함께 얻습니다',
  head: 'τ-bench 류 정책 · DB 상태 대화를 만들려면?',
  left: ['APIGen 단일 turn', ln(22, 60, 640, 20, '<b>query</b>: ' + REQ, 'b5') + code(22, 110, 640, ['change_flight(res="R123", flight="KE903")'], 18)
    + ln(22, 206, 640, 21, '사용자가 정보를 나눠 말하는 대화가 없음', 'b8 am')],
  op: '검증된 blueprint → 시뮬레이션 사용자와 펼침', op2: 'verified blueprint-to-details',
  right: ['APIGen-MT 궤적', code(22, 60, 660, ['blueprint: 의도 + 정답 action', sp + 'change_flight("R123", "KE903")'], 18)
    + ln(22, 156, 660, 19, '<b>사용자 LM</b>: "비행기 바꿔 주세요" → "R123이요"', 'b5') + ln(22, 202, 660, 19, '<b>agent</b>: 정보를 묻고 정답 action을 실행', 'b5')
    + ln(22, 276, 660, 20, '정답 action과 DB 변화가 맞는 궤적만 남김', 'b8 g')],
  foot: foot(pp('mt') + ' Abstract · §1 · §3.2.2. 대화 내용은 설명용 예시.') });
{
  const bars = hbar(0, 10, 260, 560, '피드백 없음', 28 / 80, '28%', 'var(--soft2)') + hbar(0, 80, 260, 560, 'reviewer 피드백', 70 / 80, '70%', NEW, 1);
  slides.push({ part: 'p3', sub: 'APIGen-MT: 구축', short: 'APIGen-MT 구축', ax: [2],
    title: '대화 전에 blueprint를 검증하며 피드백을 넣자\n과제 구성 성공률이 **28%에서 70%로** 올랐습니다',
    cues: [],
    foot: foot(pp('mt') + ' §3 · §4.3 Figure 4 · §5.1 · §5.2 Table 1 · Table 2 · §6. 공개 데이터 APIGen-MT-5k. 막대는 0부터 그림.'),
    body: flowCard([['1단계: task blueprint 생성', '의도 + 정답 action + 기대 출력'], ['형식 · 실행 검사 + LLM reviewer 위원회', '피드백을 되먹여 수정', 1], ['2단계: 사용자 LM과 agent의 상호작용', 'τ-bench Retail · Airline, API 읽기 15 · 쓰기 13', 1], ['정답 action과 맞는 궤적만', '공개 APIGen-MT-5k']])
      + proof(800, '④ 구축 단계 통제 비교: 같은 1단계, 피드백 유무', sv(40, 84, 920, 130, bars)
        + inner(40, 226, 920, 18, '학습은 통제 비교 없음(다른 데이터 대비 비교가 없음): xLAM-2-70b-fc-r이 τ-bench 평균 56.2로 Llama 3.1 70B Instruct 38.2보다 높고 BFCL v3 overall 78.19%로 1위입니다. 학습에는 APIGen function-calling 데이터와 다른 agent 데이터를 함께 섞었습니다', 'b5 m'))
      + tail5('원문 Limitations는 시뮬레이션 사용자의 무작위성, 2단계에서 실패한 궤적을 버리는 점, 다단계 검증의 계산 비용, 다른 도메인과 RL로의 확장을 꼽습니다. 환경은 τ-bench의 Retail · Airline 두 도메인뿐입니다',
        'multi-turn 데이터는 대화부터 만들지 말고 정답 action을 먼저 검증한 뒤 대화로 펼칩니다') });
}
chg({ part: 'p3', sub: 'Kimi K2: 변화', short: 'Kimi K2 변화', ax: [0, 4],
  title: 'Kimi K2는 실제 환경을 짓는 대신\n**도구 실행을 시뮬레이터로** 대신했습니다',
  why: '실제 환경은 진짜 상호작용 신호를 주지만 비용 · 복잡도 · 개인정보 · 접근성 때문에 대규모로 짓기 어렵습니다. 원문은 앞 tool 데이터의 도구 수 부족을 동기로 들지 않고 ToolACE를 인용하지 않습니다',
  key: '상태를 유지하는 도구 시뮬레이터를 world model처럼 쓰면 실제 환경 없이 수천 agent 규모로 궤적을 늘리고, 진정성이 중요한 코딩 · SWE만 실제 sandbox로 보완하면 커버리지와 진정성을 함께 얻습니다',
  head: '도구 수와 조합을 수천 개 agent 규모로 늘리려면?',
  left: ['출처: 외부 · 실제 환경을 짓는 방식', ln(22, 60, 640, 20, '<b>도구</b>: 실제 서비스 API를 직접 호출', 'b5') + ln(22, 112, 640, 20, '<b>환경</b>: 서비스마다 계정 · 인증 · 상태를 준비', 'b5')
    + ln(22, 196, 640, 21, '비용 · 개인정보 · 접근성 때문에 대규모로 짓기 어려움', 'b8 am')],
  op: '실제 MCP 명세 + 진화 합성 도구, 실행은 시뮬레이터',
  right: ['Kimi K2 agent 하나', ln(22, 60, 660, 19, '<b>도구</b>: GitHub MCP 서버의 명세(명세만) + 합성 항공 예약 도구', 'b5') + ln(22, 106, 660, 19, '<b>system prompt</b>: "항공사 고객 지원 agent"', 'b5')
    + ln(22, 152, 660, 19, '<b>실행</b>: 상태를 유지하는 도구 시뮬레이터가 응답', 'b5')
    + ln(22, 226, 660, 20, '도구 조합과 prompt를 바꿔 수천 개 agent 구성', 'b8 g') + ln(22, 280, 660, 19, '궤적은 rubric 기반 LLM judge가 선별', 'b5 m')],
  foot: foot(pp('k2') + ' §3.1.1. agent와 과제 내용은 설명용 예시.') });
slides.push({ part: 'p3', sub: 'Kimi K2: 구축', short: 'Kimi K2 구축', ax: [0, 4],
  title: '실제 환경을 짓기 어려워 도구 실행을 흉내 내자\n**수천 agent 규모로** 궤적을 늘렸습니다',
  cues: [],
  foot: foot(pp('k2') + ' Abstract · §3.1.1 · §4 Table 3. 궤적 수는 보고서에 없고 "tens of thousands of diverse and high-quality training examples"라는 표현만 있습니다.'),
  body: flowCard([['Tool spec generation', '실제 MCP 도구 3000+의 명세 + 합성 도구 20,000+', 1], ['Agent and task generation', 'system prompt · 도구 조합 · rubric 과제'], ['Trajectory generation', '사용자 · 도구 실행을 시뮬레이션', 1], ['rubric 기반 LLM judge로 선별', '코딩 · SWE는 실제 실행 sandbox']])
    + proof(800, '④ 통제 비교 없음: 데이터 ablation이 없음', stat(40, 92, 420, '66.1', 'τ²-Bench Pass@1', true) + stat(480, 92, 440, '76.5', 'ACEBench (En)')
      + inner(40, 230, 920, 18, '조건: Kimi-K2-Instruct의 headline 값입니다. 사전학습 · SFT · RL 전체를 거친 결과라 tool 데이터만의 효과가 아닙니다', 'b5 m'))
    + tail5('저자가 시뮬레이션 충실도의 한계를 인정하고 코딩 · SWE에만 실제 실행 sandbox를 씁니다. 실제 MCP 도구는 명세만 가져오고 실행은 시뮬레이터가 맡으며, 데이터는 공개하지 않았습니다',
      '시뮬레이션으로 궤적을 늘리더라도 정답이 객관적인 코딩 · SWE 과제는 실제 sandbox로 돌립니다') });
chg({ part: 'p3', sub: 'TOUCAN: 변화', short: 'TOUCAN 변화', ax: [0, 2],
  title: 'TOUCAN은 실제 응답 없는 공개 데이터를\n**실제 MCP 서버의 실행 결과로** 바꿨습니다',
  why: '공개된 허용 라이선스의 tool-agent 학습 데이터가 부족합니다. ToolLLM · APIGen · ToolACE · APIGen-MT는 도구가 좁거나 실제 응답이 없거나 단일 turn이거나 작고, Kimi K2 · GLM-4.5의 대규모 궤적은 공개되지 않았습니다',
  key: 'MCP가 도구 인터페이스를 표준화했으므로, 공개 MCP 서버를 그대로 실행 환경으로 붙이면 실제 도구 응답이 담긴 궤적을 서버 수만큼 넓힐 수 있습니다',
  head: '공개 데이터로 실제 도구 실행 궤적을 대량으로 내려면?',
  left: ['앞 공개 데이터: 시뮬레이션 응답 (ToolACE 등)', code(22, 60, 640, ['call: search_flights(date="내일")', 'LLM이 지은 응답: KE903 · KE905'], 18)
    + ln(22, 196, 640, 21, '응답이 실제 서버의 형식 · 오류와 다를 수 있음', 'b8 am')],
  op: '실제 MCP 서버에서 도구를 실행',
  right: ['TOUCAN 궤적', code(22, 60, 660, ['call: flight-search MCP 서버', '실제 응답: JSON · 오류 메시지 그대로'], 18)
    + ln(22, 166, 660, 19, '<b>확장 1</b>: 도구로 풀 수 없는 무관 질의', 'b5') + ln(22, 210, 660, 19, '<b>확장 2</b>: persona · 제약으로 과제 다양화', 'b5') + ln(22, 254, 660, 19, '<b>확장 3</b>: multi-turn 대화 시뮬레이션', 'b5')],
  foot: foot(pp('tc') + ' Abstract · §1. 서버 이름과 응답 내용은 설명용 예시.') });
{
  const ST = ['기저', '+단일 turn', '+무관 질의', '+persona', '+multi-turn'], BF = ['57.69', '60.16', '64.74', '64.56', '65.09'], RT = ['44.46', '36.95', '41.63', '43.70', '48.48'];
  const g = ST.map((s, i) => T(250 + i * 140, 24, s, { z: 18, b: 700, c: i === 4 ? 'g' : 'mute' })).join('')
    + T(0, 82, 'BFCL v3', { a: 'start', z: 19, b: 700 }) + BF.map((v, i) => T(250 + i * 140, 82, v, { z: 21, b: 800, c: i === 4 ? 'g' : 'ink' })).join('')
    + T(0, 142, 'τ-bench Retail', { a: 'start', z: 19, b: 700 }) + RT.map((v, i) => T(250 + i * 140, 142, v, { z: 21, b: 800, c: i === 1 ? 'amber' : i === 4 ? 'g' : 'ink' })).join('')
    + L(0, 44, 900, 44) + L(0, 104, 900, 104);
  slides.push({ part: 'p3', sub: 'TOUCAN: 구축', short: 'TOUCAN 구축', ax: [0, 2],
    title: '실제 응답 데이터가 없어 MCP 서버를 실행하자\n14B **BFCL이 57.7에서 65.1로** 올랐습니다',
    cues: [],
    foot: foot(pp('tc') + ' §3 · §4.3 Figure 9 · §5. 제목의 57.7 · 65.1은 57.69 · 65.09를 반올림. 7.5 = 44.46 − 36.95. "the largest publicly available tool-agentic dataset to date"는 저자 주장. 공개 데이터 Agent-Ark/Toucan-1.5M.'),
    body: flowCard([['MCP 서버 495개 · 도구 2,000+', '5개 모델로 query 생성'], ['3 teacher × 2 agent framework', '실제 MCP 서버에서 도구 실행', 1], ['규칙 검사 + LLM judge', '완결성 · 간결성 점수로 거름'], ['확장 세 가지 → 궤적 1.5M', '무관 질의 · persona · multi-turn', 1]])
      + proof(800, '④ 통제 비교: Qwen2.5-14B-Instruct에 확장을 차례로 더함', sv(40, 84, 920, 160, g)
        + inner(40, 250, 920, 18, '실제 실행한 단일 turn 궤적만 넣으면 τ-bench Retail이 기저보다 7.5점 떨어지고, multi-turn 확장 뒤에야 기저를 넘습니다. 앞 데이터와의 통제 비교는 없습니다', 'b5 m'))
      + tail5('2025년 6월에 수집했고 API 키나 계정 설정이 필요한 서버는 뺐습니다. 실제 실행은 느리고 비싸 저자는 도구 실행을 시뮬레이션하는 전문 LLM을 다음 과제로 꼽습니다. 궤적은 정답 대신 LLM judge로 거르므로 RL 보상으로 쓸 정답 판정기가 없습니다',
        '실제 실행 궤적도 단일 turn만으로는 multi-turn benchmark를 해칩니다. multi-turn 확장까지 함께 넣습니다') });
}

/* ---------- PART 4 환경 ---------- */
mapSlide(PMAPCFG, 'p4', 4, '환경 갈래는 **도구 실행과 보상 환경** 칸을\n코드와 simulator로 지었습니다', '환경 지도');
chg({ part: 'p4', sub: 'DeepSeek-V3.2: 변화', short: 'DS 변화', ax: [3, 1],
  title: 'DeepSeek-V3.2는 궤적 대신\n**DB · 도구 · solution · 검증 함수를** 합성했습니다',
  why: 'agent 문맥에서 오픈 모델은 독점 모델보다 일반화와 지시 준수가 뒤처지고, post-training 계산 투자도 부족합니다. 원문은 앞 tool 데이터의 한계를 동기로 들지 않으며 TOUCAN을 인용하지 않습니다',
  key: '풀기는 어렵지만 검증은 쉬운 과제를 만들면 RL 보상을 자동으로 줄 수 있습니다. 과제와 함께 solution · verification 함수를 합성하고, solution은 DB에 직접 닿지 못해 도구로만 풀게 합니다',
  head: '합성 과제에 RL 보상을 붙이려면?',
  left: ['비교 대상: 고정 궤적 SFT (계보의 앞 노드 아님)', code(22, 60, 640, ['user: ' + REQ, 'call: change_flight(...) → 성공', 'assistant: 변경했습니다'], 18)
    + ln(22, 220, 640, 21, '정해진 궤적이라 새 rollout에 보상을 줄 수 없음', 'b8 am')],
  op: '합성 agent가 환경과 검증기를 함께 생성',
  right: ['DeepSeek-V3.2 과제 한 건', code(22, 60, 660, ['DB: reservations · flights 표', 'tools: change_flight() 등 함수', 'solution(): 도구 호출 · 논리 연산만', 'verify(out): 최종 상태 확인'], 18)
    + ln(22, 246, 660, 20, 'solution 출력이 verify를 통과해야 과제로 채택', 'b8 g')],
  foot: foot(pp('ds') + ' §1 · §3 General Agent. 표 · 함수 이름은 설명용 예시.') });
{
  const bars = hbar(0, 10, 260, 560, 'DeepSeek-V3.2-Exp', 12 / 70, '12%', 'var(--soft2)') + hbar(0, 70, 260, 560, 'GPT-5-Thinking', 62 / 70, '62%', 'var(--soft2)');
  slides.push({ part: 'p4', sub: 'DeepSeek-V3.2: 구축', short: 'DS 구축', ax: [3, 1],
    title: 'agent 격차를 검증 함수 딸린 과제로 메우자\n합성 과제 RL만으로 **τ² · MCP 점수가** 올랐습니다',
    cues: [],
    foot: foot(pp('ds') + ' §3 · §4.3 Table 5 · Fig. 5 · §5. 이 deck은 general agent 과제만 다룹니다(전체 agent 과제는 code · search · code interpreter를 합쳐 약 85,000개). 막대는 0부터 그림.'),
    body: flowCard([['bash · 검색 도구로 데이터 수집', 'sandbox DB에 저장'], ['과제 전용 도구를 함수로 합성', '난이도와 도구셋을 단계적으로 확장'], ['과제 + solution + verification 함수', '검증에 실패하면 수정', 1], ['RL 뒤 pass@100 = 0 과제 제거', '환경 1,827개 · 과제 4,417개', 1]])
      + proof(800, '④ 통제 비교: DeepSeek-V3.2-SFT, non-thinking, RL 데이터만 다름', inner(40, 84, 920, 20, '합성 general agent 과제만으로 RL하면 <b class="g">τ²-Bench · MCP-Mark · MCP-Universe가 크게 오르고</b>, code · search 환경에서만 RL한 DeepSeek-V3.2-Exp는 오르지 않습니다', 'b5')
        + inner(40, 160, 920, 18, '수치는 원문 Fig. 5 그림에만 있습니다. 아래는 합성 과제 50개 표본의 pass@1(난이도)', 'b5 m') + sv(40, 200, 920, 120, bars))
      + tail5('원문 한계 절은 모델 전반(세계 지식 · token 효율 · 복잡한 과제)만 다루고 합성 파이프라인의 한계는 적지 않습니다. 다음 논문 AWM은 DeepSeek-V3.2가 합성 파이프라인과 환경을 공개하지 않았다고 지적합니다',
        '풀 수 없는 과제는 보상 신호가 없으니 합성 뒤 강한 모델의 rollout(pass@100)으로 거릅니다', '⑤ 남은 한계 (원문에 파이프라인 한계 없음 · 다음 논문이 지적한 단서)') });
}
chg({ part: 'p4', sub: 'Agent World Model: 변화', short: 'AWM 변화', ax: [3, 2],
  title: 'AWM은 LLM이 지어내던 환경 상태를\n**SQL DB 위의 코드 환경으로** 바꿨습니다',
  why: '사람이 만든 환경은 τ²-bench 3개 · TheMCPCompany 5개뿐이고, LLM이 상태 전이를 지어내는 환경은 hallucination 때문에 믿기 어렵습니다. 코드 환경을 합성한 DeepSeek-V3.2는 파이프라인과 환경을 공개하지 않았습니다',
  key: '환경을 코드로 구현하고 DB에 상태를 두면 상태 전이를 통제해 일관성을 보장하고, DB 상태를 읽을 수 있으니 보상도 신뢰할 수 있게 설계할 수 있습니다',
  head: '상태 전이가 매번 같고 보상을 계산할 수 있는 환경을 대량으로 지으려면?',
  left: ['비교 대상: LLM이 시뮬레이션한 환경', code(22, 60, 640, ['change_flight("R123", "KE903") → 성공', 'get_reservation("R123") → KE901'], 18)
    + ln(22, 196, 640, 21, '방금 바꾼 상태를 다음 응답이 기억하지 못함', 'b8 am')],
  op: '시나리오에서 DB · 도구 코드 · 검증 코드를 생성', metric: 'BFCLv3, 같은 8B RL', B: [52.53, '52.53 (simulator)'], A: [65.94, '65.94'], keep: 'Qwen3-8B RL · 같은 과제 · 같은 도구(base 53.83)',
  right: ['AWM 환경', code(22, 60, 660, ['SQLite: reservations.R123.flight = KE903', 'MCP 서버: change_flight · get_reservation'], 18)
    + ln(22, 168, 660, 19, '<b>검증 코드</b>: 실행 전후 DB 상태를 비교', 'b5') + ln(22, 214, 660, 19, '<b>LLM judge</b>: 검증 결과와 궤적을 함께 보고 판정', 'b5')
    + ln(22, 286, 660, 20, '같은 호출이면 같은 상태 전이', 'b8 g')],
  foot: foot(pp('aw') + ' Abstract · §1 · §5.2 Table 4. 상태 값은 설명용 예시. 막대는 구축 장 ④와 같은 값이고 0에서 시작.') });
{
  const pair = (y, lab, a, b, ta, tb) => T(0, y + 27, lab, { a: 'start', z: 19, b: 700 })
    + '<rect x="200" y="' + y + '" width="' + (330 * a).toFixed(1) + '" height="30" rx="5" style="fill:' + SUB + '"/>' + T(212 + 330 * a, y + 23, 'AWM ' + ta, { a: 'start', z: 19, b: 800 })
    + '<rect x="200" y="' + (y + 36) + '" width="' + (330 * b).toFixed(1) + '" height="30" rx="5" style="fill:var(--soft2)"/>' + T(212 + 330 * b, y + 59, 'EnvScaler ' + tb, { a: 'start', z: 19, b: 600, c: 'mute' });
  const bug = pair(0, 'GPT-5.1 판정', .74, .88, '74%', '88%') + pair(90, 'Claude-4.5 판정', .83, .83, '83%', '83%');
  const blk = pair(0, 'GPT-5.1 판정', .14, .571, '14.0%', '57.1%') + pair(90, 'Claude-4.5 판정', .115, .468, '11.5%', '46.8%');
  slides.push({ part: 'p4', sub: 'Agent World Model: 결함', short: 'AWM 결함', ax: [3, 2],
    title: '합성 환경 100개 표본의 74%에 버그가 있지만\n막힌 과제는 **14%, EnvScaler는 57%**입니다',
    cues: [],
    foot: foot(pp('aw') + ' §6.1 Table 6 · §5. 표본 100개 환경을 LLM judge 두 모델(GPT-5.1, Claude-4.5-Sonnet)이 판정. 제목의 14% · 57%는 14.0% · 57.1%를 반올림. 4분의 1 ≈ 14.0 / 57.1 = 0.25. 막대는 100% 끝 비례.'),
    body: cardS({ x: 120, y: 352, w: 830, h: 400, d: .2, head: '버그가 하나 이상 있는 환경 비율' }, sv(40, 96, 750, 200, bug)
        + inner(40, 300, 750, 18, '원문 주석: 버그는 일부 도구와 edge case에만 영향을 줄 수 있습니다', 'b5 m'))
      + cardS({ x: 970, y: 352, w: 830, h: 400, d: .35, cls: 'gl', head: '버그 때문에 막힌 과제 비율' }, sv(40, 96, 750, 200, blk)
        + inner(40, 300, 750, 18, 'RL 중 환경 오류 비율은 약 4%로 낮게 유지됩니다', 'b5 m'))
      + tailN(768, 172, '읽는 법', '버그가 있는 환경의 비율은 EnvScaler와 비슷하거나 낮은 정도지만, 버그가 과제를 실제로 막는 비율은 AWM이 4분의 1 수준입니다. 막힌 과제는 정답을 내도 보상을 받지 못합니다',
        '합성 환경은 학습 전에 버그 비율보다 버그로 막힌 과제 비율을 감사해, 막힌 과제를 먼저 거릅니다') });
}
{
  const bars = hbar(0, 0, 260, 520, 'Base (Qwen3-8B)', 53.83 / 75, '53.83', 'var(--soft2)') + hbar(0, 52, 260, 520, 'Simulator (GPT-5)', 52.53 / 75, '52.53', SUB) + hbar(0, 104, 260, 520, 'AWM 코드 환경', 65.94 / 75, '65.94', NEW, 1);
  slides.push({ part: 'p4', sub: 'Agent World Model: 구축', short: 'AWM 구축', ax: [3, 2],
    title: '시뮬레이션 환경은 상태가 흔들려 코드로 짓자\n같은 과제에서 **52.5가 65.9로** 올랐습니다',
    cues: [],
    foot: foot(pp('aw') + ' §4 · §5.1 · §5.2 Table 4 · §6.2 Table 9 · Limitations. 제목의 52.5 · 65.9는 52.53 · 65.94를 반올림. 막대는 0부터 그림.'),
    body: flowCard([['시나리오 → 과제', '"온라인 쇼핑 플랫폼" 같은 설명에서'], ['SQLite DB → MCP 인터페이스', '도구 코드를 DB 위에 생성', 1], ['검증 코드 + LLM judge', 'code-augmented LLM-as-a-Judge 보상', 1], ['환경 1,000 · 도구 35,062 · 과제 10,000', 'RL 학습은 526환경 · 3,315과제']])
      + proof(800, '④ 통제 비교: Qwen3-8B RL, 같은 과제 · 도구, BFCLv3 overall', sv(40, 84, 920, 150, bars)
        + inner(40, 244, 920, 18, 'τ²-bench Pass@1은 26.44 · 31.30 · 33.45입니다. 보상 판정 비교(8B, BFCLv3): LLM만 55.46 · code만 60.00 · code-augmented 65.94', 'b5 m'))
      + tail5('표본 환경의 74%(GPT-5.1 판정)에 버그가 있습니다(앞 장). 생성 과정이 고정되어 스스로 진화하지 못하고, 여러 환경에 걸친 과제를 합성하지 않으며, 대화형 사용자와 거절 상황을 다루지 않습니다',
        'RL 환경은 LLM 시뮬레이션보다 DB 위 코드로 짓고, 보상은 DB 검증 코드에 LLM judge를 더합니다') });
}
chg({ part: 'p4', sub: 'Simulate to Generalize: 변화', short: 'SimSAT 변화', ax: [0, 2],
  title: 'SimSAT는 실행 환경을 짓는 대신\n**상태를 추적하는 LLM simulator를** 썼습니다',
  why: '기존 합성 데이터는 대부분 읽기 전용 API에 머물고, stateful 데이터를 만드는 접근은 상태까지 채운 완전한 실행 환경을 전제해 환경을 넓힐수록 구현과 상태 채우기 부담이 커집니다',
  key: '사전학습으로 세계 지식을 익힌 LLM은 이전 호출 기록을 보고 상태 변화를 반영하는 world model로 쓸 수 있으므로, 환경을 넓히는 일이 API 명세를 정의하는 가벼운 일로 바뀝니다',
  head: '환경을 짓는 비용 없이 stateful 감독 데이터를 늘리려면?',
  left: ['앞 접근: 완전히 구현된 실행 환경을 전제', ln(22, 60, 640, 20, '<b>필요한 것</b>: 앱 구현 · 실제 상태로 채운 DB', 'b5') + ln(22, 112, 640, 20, '<b>예</b>: CoEvolve · Trajectory2Task', 'b5')
    + ln(22, 196, 640, 21, '앱을 늘릴 때마다 구현과 상태 채우기 비용이 듦', 'b8 am')],
  op: '환경 없이 API 명세만으로, LLM이 상태를 추적', metric: 'AppWorld TGC, 같은 9B', B: [58.7, '58.7 (stateless)'], A: [74.5, '74.5'], keep: 'Qwen3.5-9B · 같은 파이프라인 · AppWorld Test-N',
  right: ['SimSAT 궤적', code(22, 60, 660, ['명세: change_flight · get_reservation', 'teacher agent: change_flight("R123", "KE903")', 'LLM simulator: 상태에 KE903을 기록'], 18)
    + ln(22, 194, 660, 19, '<b>다음 호출</b>: get_reservation → KE903', 'b5')
    + ln(22, 252, 660, 19, '의미 검사는 읽기(GET) 응답에만, 쓰기 응답은 schema만 확인', 'b5 m')
    + ln(22, 296, 660, 20, '이전 호출 기록을 보고 상태를 반영해 응답', 'b8 g')],
  foot: foot(pp('sg') + ' Abstract · §1 · Appendix E.5. 원문은 AWM · DeepSeek-V3.2를 인용하지 않음. 명세와 상태는 설명용 예시. 막대는 구축 장 ④와 같은 값이고, Before 막대는 실행 환경이 아니라 상태를 추적하지 않는 simulator. 막대는 0에서 시작.') });
{
  const vb = vbars([['zero-shot', 25.2, 'var(--soft2)', '25.2'], ['stateless', 58.7, 'var(--soft2)', '58.7'], ['SimSAT', 74.5, NEW, '74.5', 'g']], 0, 2.2, 30, 140, 100, 230);
  slides.push({ part: 'p4', sub: 'Simulate to Generalize: 구축', short: 'SimSAT 구축', ax: [0, 2],
    title: '실행 환경 없이 simulator가 상태를 기록하자\nstateless 대비 **58.7이 74.5로** 올랐습니다',
    cues: [],
    foot: foot(pp('sg') + ' §4.1 · §4.2 Table 1 · §4.4 · §4.5 · §4.7 · Appendix A.1 Table 5 · 6. 다른 공개 데이터와의 비교는 데이터 양을 맞췄다는 서술이 없음. 반대 결과는 ' + pp('aw') + ' Table 4.'),
    body: flowCard([['12개 도메인 → 앱 65개 · API 명세 1,062개', '명세는 규칙 검사'], ['teacher agent + LLM simulator', '이전 호출 기록을 보고 상태 반영', 1], ['schema 검사, 읽기 응답만 의미 검사', '궤적 judge 3회 다수결', 1], ['궤적 13,506개', 'Python 6,265 + JSON 7,241']])
      + proof(800, '④ 통제 비교: AppWorld, 같은 파이프라인, 상태 추적 유무', sv(30, 70, 460, 280, vb)
        + inner(510, 84, 450, 18, 'Qwen3.5-9B · AppWorld Test-N TGC. 28개 모델 · split 조합 모두 SimSAT가 높습니다', 'b5')
        + inner(510, 170, 450, 18, '폭 통제: 궤적 3,524개 고정, 3 → 12도메인에서 62.5% → 67.7%', 'b5 m')
        + inner(510, 236, 450, 18, '<b class="am">반대 통제 결과(AWM, RL)</b>: 같은 과제 · 도구에서 시뮬레이션 52.53 대 코드 환경 65.94 (Qwen3-8B, BFCLv3)', 'b5'))
      + tail5('입력 과제 중 궤적으로 남는 비율이 Python 59.62% · JSON 47.58%입니다. 의미 검사는 읽기 응답에만 붙고, 쓰기 뒤 읽기 469개 호출 중 상태와 맞는 응답은 88.7%입니다. 실행 환경 데이터와 같은 예산으로 비교한 실험은 없습니다',
        'SFT 데이터는 환경 없이 simulator로 먼저 늘리고, RL 환경은 코드 환경이 낫다는 반대 결과가 있으니 둘을 구분해 씁니다', NOLIM) });
}
chg({ part: 'p4', sub: 'ToolSpace: 변화', short: 'ToolSpace 변화', ax: [4, 1],
  title: 'ToolSpace는 DB부터 짓던 순서를\n**실제 실행 trace에서 출발하게** 뒤집었습니다',
  why: 'DB와 시나리오를 먼저 만들고 도구 · 과제를 파생하는 data-centric 합성은 도구 인터페이스가 실제와 어긋나고, 조합을 무작위 연결이나 얕은 LLM 판단으로 정하며, 과제가 한 환경에 갇힙니다',
  key: '능력이 자라는 원자 단위는 정적인 환경 데이터가 아니라 도구이므로, 실제 실행 trace에서 도구 사이의 연결과 상태 전달을 캐면 과제의 복잡도가 실제 도구 조합 공간에서 나옵니다',
  head: '여러 환경에 걸친 도구 조합을 실제 근거로 만들려면?',
  left: ['AWM 방식: data-centric', ln(22, 60, 640, 20, '<b>순서</b>: 시나리오 → 과제 → DB → 도구', 'b5') + ln(22, 112, 640, 20, '<b>도구 조합</b>: 무작위 연결이나 LLM 판단', 'b5')
    + ln(22, 196, 640, 21, '조합이 실행으로 확인되지 않고 한 환경에 갇힘', 'b8 am')],
  op: 'tool-centric: 실행 trace의 인접 호출에서 의존성을 규칙으로 추출', metric: 'BFCL V4, 같은 35B', B: [66.9, '66.9 (LLM 간선)'], A: [74.3, '74.3'], keep: 'ToolSpace 35B(Qwen3.6-35B-A3B) · 세 번 평균',
  right: ['ToolSpace 도구 조합 그래프', code(22, 60, 660, ['search_flights → change_flight  (data)', 'change_flight → send_email     (state)', 'change_flight 실패 → 재시도    (retry)'], 18)
    + ln(22, 206, 660, 19, '상태를 바꾸는 환경에만 DB 합성, 조회 도구는 기록된 응답 재생', 'b5')
    + ln(22, 280, 660, 20, '초기 상태에서 다시 실행해 통과한 샘플만 유지', 'b8 g')],
  foot: foot(pp('ts') + ' Abstract · §1 · §4. 의존성 종류 data · state · retry는 원문, 도구 이름은 설명용 예시. 막대는 통념 반례 장의 BFCL V4 값이고 나머지 네 benchmark도 같은 방향(§6.4 Table 3). 막대는 0에서 시작.') });
{
  const R = [['Qwen3-8B', 7.2], ['EnvScaler', 8.4], ['AWM', 7.8], ['Simulator', 4.0], ['ToolSpace', 19.6]];
  const bars = R.map((r, i) => hbar(0, i * 50, 200, 560, r[0], r[1] / 25, r[1].toFixed(1), i === 4 ? NEW : 'var(--soft2)', i === 4)).join('');
  slides.push({ part: 'p4', sub: 'ToolSpace: 구축', short: 'ToolSpace 구축', ax: [4, 1],
    title: '조합에 실행 근거가 없어 실제 trace에서 캐자\n35B 평균이 **23.0에서 41.0으로** 올랐습니다',
    cues: [],
    foot: foot(pp('ts') + ' §4.1.1 · §6.1 · §6.2 Table 1. 23.0 → 41.0은 Qwen3.6-35B-A3B 학습 전후의 일곱 benchmark 평균. 막대는 0부터 그림.'),
    body: flowCard([['실제 MCP 서비스 · 공개 agent 궤적의 trace', 'Toucan-1.5M · ToolBench 등 실제 실행 기록'], ['인접 호출의 data · state · retry 의존성', '결정론적 규칙, LLM 판단 없음', 1], ['조합 그래프를 환경 804개로 군집', 'canonical 도구 2,042개, 상태 변경 환경에만 DB'], ['random walk → 과제 역변환 → 재실행 검증', 'SFT 34,376개 · RL 653개', 1]])
      + proof(800, '다른 환경 합성과 비교 (통제 비교 아님): 8B 일곱 benchmark 평균', sv(40, 80, 920, 250, bars)
        + inner(40, 334, 920, 18, 'teacher · 데이터 양 · 학습 방식이 달라 통제 비교가 아닙니다. 통제 비교는 다음 장입니다', 'b5 m'))
      + tailN(768, 172, '원천', 'ToolSpace는 실행 근거의 등급을 나눠 실제 서버에서 실행한 기록을 가장 높게 둡니다. Toucan-1.5M(합성 지시 + 실제 실행)과 ToolBench(RapidAPI 16,464개, 약 469K 호출)가 여기에 듭니다',
        '앞 갈래가 공개한 실제 실행 궤적은 버리지 말고 환경 합성의 원천으로 씁니다') });
}
{
  const BM = [['AutomationBench', 45.8, 37.8], ['SkillsBench', 42.4, 36.4], ['BFCL V4', 74.3, 66.9], ['τ³-Bench Banking', 34.0, 26.7], ['OfficeQA Pro', 48.9, 43.5]];
  const k = 2.5, by = 230;
  const g = BM.map((b, i) => { const x = 20 + i * 196;
    return '<rect x="' + x + '" y="' + (by - b[1] * k).toFixed(1) + '" width="70" height="' + (b[1] * k).toFixed(1) + '" rx="5" style="fill:' + NEW + '"/>' + T(x + 35, by - b[1] * k - 10, b[1].toFixed(1), { z: 19, b: 800, c: 'g' })
      + '<rect x="' + (x + 78) + '" y="' + (by - b[2] * k).toFixed(1) + '" width="70" height="' + (b[2] * k).toFixed(1) + '" rx="5" style="fill:' + SUB + '"/>' + T(x + 113, by - b[2] * k - 10, b[2].toFixed(1), { z: 19, b: 800 })
      + T(x + 74, by + 30, b[0], { z: 17, b: 700 }); }).join('') + L(0, by + 1, 990, by + 1)
    + B(0, -24, 22, 18, NEW, NEW, 4) + T(32, -10, '실행으로 확인한 간선 (Full)', { a: 'start', z: 18, b: 700 }) + B(330, -24, 22, 18, SUB, SUB, 4) + T(362, -10, 'LLM이 판단한 간선', { a: 'start', z: 18, b: 700 });
  slides.push({ part: 'p4', sub: 'ToolSpace: 통념 반례', short: 'ToolSpace 반례',
    title: '통념: 도구 조합은 LLM이 정해도 됩니다 →\nToolSpace: 35B에서 **LLM 판단 간선은 5개 모두 낮습니다**',
    cues: [],
    foot: foot(pp('ts') + ' §1 · §6.1 · §6.4 Table 3. 통념 문장은 원문 §1 "random linking or shallow LLM judgments". 막대는 0부터 그림.'),
    body: cardS({ x: 120, y: 352, w: 1080, h: 400, d: .2, cls: 'gl', head: '④ 통제 비교: 같은 ToolSpace 35B, 간선을 얻는 방법만 다름' }, sv(40, 110, 1000, 270, g))
      + cardS({ x: 1220, y: 352, w: 580, h: 400, d: .35, head: '조건과 단서' }, inner(30, 86, 520, 19, '<b>모델</b>: Qwen3.6-35B-A3B 기반, 세 번 평균', 'b5')
        + inner(30, 150, 520, 18, 'state 간선을 아예 뺀 경우와 하락 폭이 비슷합니다(τ³-Bench는 state 제거가 더 큼)', 'b5 m')
        + inner(30, 240, 520, 18, 'LLM 판단 간선을 만든 모델과 프롬프트는 원문에 없습니다. 모델 하나 · 설정 하나의 결과입니다', 'b5 m'))
      + tail5('teacher 궤적과 과제 역변환을 Kimi K3 하나가 만듭니다. 데이터를 절반에서 전체로 늘려도 모든 benchmark가 올라 규모의 천장을 확인하지 못했고, 합성 비용은 파일 수(55.3% 감소)로만 추정했습니다',
        '도구 조합은 LLM이 상상한 관계보다 실제 실행 trace에서 확인한 관계로 캡니다', NOLIM) });
}

/* ---------- PART 5 정리 ---------- */
{
  const H = ['데이터', '연도', '갈래', '깊게 판 축', '원천 (도구 출처)', '규모'];
  const cols = [250, 80, 150, 170, 560, 430];
  const A = [H, ['ToolBench', '2023', '출발점', '출처 · 다양성', 'RapidAPI 실제 REST API + ChatGPT 주석', 'instance 126,486'],
    ['APIGen', '2024', 'SFT 데이터', '검증', '21개 카테고리 실행 가능 API', '60,000건'],
    ['ToolACE', '2024', 'SFT 데이터', '다양성 · 검증', '실제 API + self-evolution 합성 API 명세', 'API 풀 26,507 · 공개 11,300행'],
    ['APIGen-MT', '2025', 'SFT 데이터', '구조', '검증한 blueprint + 시뮬레이션 사용자', '궤적 5K'],
    ['Kimi K2', '2025', 'SFT 데이터', '출처 · 다양성', '실제 MCP 명세 3000+ + 합성 도구 20,000+, 실행은 시뮬레이터', '궤적 수 미공개'],
    ['TOUCAN', '2025', 'SFT 데이터', '출처 · 구조', '실제 MCP 서버 약 500개 실행', '궤적 1.5M']];
  slides.push({ part: 'p5', sub: '요약표 ① 출발점 · SFT 데이터', short: '요약 ①', cues: [],
    title: 'SFT 데이터 갈래는 검증과 multi-turn을 더하며\n**실제 MCP까지** 도구를 넓혔습니다',
    body: table(120, 352, cols, A, 80, 19, (i, j) => j === 3 && i > 0, .2) });
  const Bt = [H, ['DeepSeek-V3.2', '2025', '환경', '환경 · 검증', '합성 agent가 만든 DB · 도구 함수 · 검증 함수', '환경 1,827 · 과제 4,417'],
    ['Agent World Model', '2026', '환경', '환경 · 구조', '시나리오에서 생성한 SQLite + MCP 코드 환경', '환경 1,000'],
    ['Simulate to Generalize', '2026', '환경 (반대 방향)', '출처 · 구조', 'API 명세 + LLM world model, 실행 환경 없음', '궤적 13,506'],
    ['ToolSpace', '2026', '환경', '다양성 · 검증', '실제 MCP 실행 trace의 도구 의존성', 'SFT 34,376 · RL 653']];
  slides.push({ part: 'p5', sub: '요약표 ② 환경', short: '요약 ②', cues: [],
    title: '환경 갈래는 검증기까지 합성하고\n**환경을 무엇에서 파생할지를** 두고 갈렸습니다',
    body: table(120, 352, cols, Bt, 90, 19, (i, j) => j === 3 && i > 0, .2) });
}
/* 두 교환의 지도 */
{
  const CX = [250, 710, 1170], RY = [50, 180, 310], cw = 430;
  const XL = ['실제 API · MCP', 'LLM 명세 · 시뮬레이션', '코드로 구현한 환경'];
  const YL = ['LLM 판단 중심', '실행 · 규칙 + LLM', '프로그램 상태 검증'];
  let g = XL.map((x, i) => T(CX[i] + cw / 2, 28, x, { z: 20, b: 800, c: 'mute' })).join('') + YL.map((y, i) => T(0, RY[i] + 70, y, { a: 'start', z: 19, b: 800, c: 'mute' })).join('');
  g += RY.map((y) => CX.map((x) => B(x, y + 10, cw, 120, 'var(--soft2)', 'none', 10)).join('')).join('');
  const chip = (c, r, k, name, cls) => { const x = CX[c] + 16 + k * 206, y = RY[r] + 46; return B(x, y, 192, 50, cls === 'r' ? BLUE : cls === 's' ? NEW : 'var(--soft2)', cls === 'r' ? 'var(--bs)' : cls === 's' ? 'var(--gs)' : 'var(--soft)', 8) + T(x + 96, y + 32, name, { z: 18, b: 800 }); };
  g += chip(0, 0, 0, 'ToolBench', 'o') + chip(0, 1, 0, 'APIGen', 's') + chip(0, 1, 1, 'TOUCAN', 's')
    + chip(1, 0, 0, 'Kimi K2', 's') + chip(1, 1, 0, 'ToolACE', 's') + chip(1, 1, 1, 'SimSAT', 'r')
    + chip(2, 1, 0, 'APIGen-MT', 's') + chip(2, 2, 0, 'DeepSeek-V3.2', 'r') + chip(2, 2, 1, 'AWM', 'r') + chip(1, 2, 1, 'ToolSpace', 'r');
  g += AR(CX[0] + 40, RY[2] + 160, CX[2] + cw, RY[2] + 160, 'var(--mute)', 2.5) + T(CX[0] + 40, RY[2] + 196, '실제성 ↓ · 규모와 안정성 ↑', { a: 'start', z: 18, b: 700, c: 'mute' });
  slides.push({ part: 'p5', sub: '두 교환의 지도', short: '교환 지도',
    title: '도구는 실제에서 코드 구현으로, 판정은\n**LLM에서 프로그램 상태 검증으로** 옮겨 갔습니다',
    cues: [cue('읽는 법', 'ToolSpace는 도구를 실제 MCP trace에서 얻고 상태 변경 도구만 코드 DB로 옮겨 가운데 아래 칸에 놓았습니다')],
    foot: foot('칸 배치는 이 deck의 분류. ToolACE는 규칙 + 모델 이중 검증, SimSAT는 schema 검사 + LLM judge, APIGen-MT는 기존 tau-bench 류 환경에서 형식 · 실행 검사 + LLM 위원회, AWM은 DB 비교 검증 코드 + LLM judge.'),
    body: cardS({ x: 120, y: 352, w: 1680, h: 588, d: .2, head: '10개 데이터의 도구 출처 (가로)와 판정 방식 (세로)' }, sv(30, 70, 1620, 520, g)) });
}
/* 채택 현황 */
{
  const C = [['SimFC (시뮬레이션)', 200, 1, '200K 궤적 · 고유 함수 42.6K'], ['Science QA (실제 MCP)', 22.6, 0, '22.6K 궤적 · 함수 8'], ['Web Search QA (실제 MCP)', 6.6, 0, '6.6K 궤적 · 함수 3']];
  const bars = C.map((c, i) => hbar(0, 20 + i * 80, 300, 420, c[0], c[1] / 200, c[3], c[2] ? NEW : 'var(--soft2)', c[2])).join('');
  slides.push({ part: 'p5', sub: '2026년 12월 채택 ① Olmo 3', short: '채택: Olmo 3',
    title: 'Olmo 3 Instruct의 function-calling 궤적은\n**대부분 시뮬레이션 SimFC입니다**',
    cues: [cue('그래서', '실제 실행 궤적은 소수 도구에 두고, 처음 보는 도구로의 일반화는 시뮬레이션 궤적의 함수 다양성으로 채웁니다')],
    foot: foot('Olmo 3, 2025, arXiv:2512.13961 (Table 27) · ' + ref('데이터셋 카드 allenai/Dolci-Instruct-SFT-7B', 'https://huggingface.co/datasets/allenai/Dolci-Instruct-SFT-7B') + '. 200K / 229.2K ≈ 87% (229.2K = 200K + 22.6K + 6.6K 합산). 막대는 200K에 대한 비례.'),
    body: cardS({ x: 120, y: 352, w: 1100, h: 588, d: .2, cls: 'gl', head: 'function-calling 궤적 세 종류' }, sv(40, 90, 1020, 260, bars)
      + inner(40, 370, 1020, 19, 'SimFC: xLAM · ToolACE · 공개 MCP 서버의 도구 풀에서 GPT-4o · GPT-4.1 · GPT-5가 사용자 · 환경 · assistant를 모두 시뮬레이션', 'b5')
      + inner(40, 450, 1020, 19, 'Science QA: GPT-4.1-mini + ASTA Scientific Corpus MCP · Web Search QA: GPT-5 + Serper API', 'b5 m'))
      + cardS({ x: 1245, y: 352, w: 555, h: 588, d: .4, head: 'SFT 혼합과 형식' }, stat(40, 90, 475, '227,579', 'Dolci Instruct Tool Use prompt', true)
        + inner(40, 230, 475, 19, '<b>도구 정의</b>: OpenAPI 명세', 'b5') + inner(40, 280, 475, 19, '<b>호출</b>: pythonic 코드 블록 + 전용 special token', 'b5')
        + inner(40, 360, 475, 18, '형식을 통일해야 tool-use 동작이 안정된다고 보고합니다', 'b5 m')) });
}
{
  const rows = [['모델', 'SFT 데이터', 'RL 환경 · 검증'],
    ['Nemotron 3 Nano', '사용자 · agent · 도구를 모두 LLM이 시뮬레이션, LLM judge 필터', 'Workplace Assistant (DB 5 · 도구 26 · 과제 690) · banking 약 1K 과제, <b class="g">DB 상태 비교</b>'],
    ['Nemotron 3 Ultra', '사용자 · 환경 시뮬레이션을 포함한 6단계 완전 합성 (Super와 같은 방식)', '대화형 tool-use teacher를 PivotRL로 학습'],
    ['GLM-4.5', '실제 API · MCP 수집 → 과제 합성 → LLM 사용자 시뮬레이터 → 여러 judge agent', 'MCP 기반 합성 과제 · AgentGym, 사용자 시뮬레이터와 multi-turn RL'],
    ['Kimi K2', '실제 MCP + 합성 도구, rubric LLM judge', '실제 · 합성 환경'],
    ['DeepSeek-V3.2', '(이 deck 범위 밖)', '합성 환경 1,827 · 과제 4,417, <b class="g">verification 함수</b>'],
    ['xLAM-2-fc-r', 'APIGen-MT 데이터', '(SFT 모델군)']];
  slides.push({ part: 'p5', sub: '2026년 12월 채택 ② 프론티어 recipe', short: '채택: recipe',
    title: '프론티어 recipe는 공개 데이터 대신\n**자체 합성 환경과 시뮬레이션 궤적을** 씁니다',
    cues: [cue('경향 (추론, 정량 근거 없음)', '공개 데이터(APIGen 계열 · TOUCAN)는 소형 · 학술 모델과 2차 가공의 원천으로 쓰입니다')],
    foot: foot('Nemotron 3 Nano, 2025, arXiv:2512.20848 · Nemotron 3 Ultra, 2026, arXiv:2606.15007 · GLM-4.5, 2025, arXiv:2508.06471 · ' + pp('k2') + ' · ' + pp('ds') + ' · ' + pp('mt') + '. Nemotron 3 Nano 보고서 본문에 외부 tool 데이터 언급 없음. Qwen3.5는 기술 보고서 미공개로 tool 데이터 구성 미확인.'),
    body: table(120, 352, [260, 690, 690], rows, 80, 18, null, .2) });
}
/* 남은 문제 */
{
  slides.push({ part: 'p5', sub: '남은 문제 ① 환경 설계 원리', short: '남은 문제: 설계',
    title: '남은 문제 하나는 환경을 무엇으로 넓히고\n**어떤 실패 경로를 담을지입니다**',
    cues: [cue('그래서', '과제를 늘리던 예산은 도구 · DB 종류에 먼저 쓰고, 정책 문서가 있는 도메인은 규칙 위반 과제를 따로 만듭니다')],
    foot: foot('Scaling Laws for Tool-Use Agents via Controllable Environment Synthesis, 2026, arXiv:2610.37648 §1 · EDGEGEN, 2026, arXiv:2609.24115. 2~42%는 모델별 평균 progress 향상 범위.'),
    body: cardS({ x: 120, y: 352, w: 760, h: 588, d: .2, cls: 'gl', head: 'Scaling Laws (SynthAPI): 다양성 우선' },
      inner(40, 84, 680, 18, '① 막힌 점', 'b8 g') + inner(40, 116, 680, 20, '기존 코드 환경 합성은 데이터 양만 늘려, 어떤 속성이 성능을 좌우하는지 모릅니다', 'b5')
      + inner(40, 216, 680, 18, '② 핵심 통찰', 'b8 g') + inner(40, 248, 680, 20, '도구 · 과제 · DB 다양성을 따로 조절해 학습하면 무엇을 늘려야 하는지 scaling law로 잴 수 있습니다', 'b5')
      + stat(40, 360, 300, '458,752', '과제') + stat(370, 360, 300, '849', '학습한 모델 (4개 크기)'))
      + cardS({ x: 900, y: 352, w: 900, h: 588, d: .4, head: 'EdgeGen: happy path 밖' },
        inner(40, 84, 820, 18, '① 막힌 점', 'b8 g') + inner(40, 116, 820, 20, '기존 합성 과제는 agent의 상태와 DB를 무시한 일반적 과제라 실제 사용의 폭을 담지 못합니다', 'b5')
        + inner(40, 216, 820, 18, '② 핵심 통찰', 'b8 g') + inner(40, 248, 820, 20, '명세에서 준수 규칙을 뽑아 DB에 근거해 그 규칙을 어기게 만든 과제는 happy path 밖의 행동을 시험합니다', 'b5')
        + stat(40, 360, 820, '2~42%', 'tau2-bench airline 평균 progress 향상 (fine-tuning)')) });
  /* 통념 반례 장: 과제 예산이 클 때만 앱 다양성이 과제 수를 이긴다 */
  const xs = [0, 140, 360, 580, 790], seg = (r, a, b, t, on) => B(220 + xs[a], 60 + r * 110, xs[b] - xs[a] - 8, 60, on === 1 ? NEW : 'var(--soft2)', on === 1 ? 'var(--gs)' : on === 2 ? 'none' : 'var(--soft)', 8, on === 2)
    + T(220 + (xs[a] + xs[b] - 8) / 2, 98 + r * 110, t, { z: 19, b: 800, c: on === 1 ? 'g' : on === 2 ? 'mute' : 'ink' });
  const ax = ['32', '64 ~ 512', '512 ~ 4,096', '4,096 ~'].map((t, i) => T(220 + (xs[i] + xs[i + 1] - 8) / 2, 24, t, { z: 18, b: 700, c: 'mute' })).join('')
    + T(0, 98, '가장 좋은 앱 수', { a: 'start', z: 19, b: 700 }) + T(0, 208, '과제당 DB 상태 수', { a: 'start', z: 19, b: 700 })
    + seg(0, 1, 2, '앱 8개', 0) + seg(0, 2, 3, '원문에 없음', 2) + seg(0, 3, 4, '앱 64개', 1)
    + seg(1, 0, 2, '1개', 0) + seg(1, 2, 3, '2개', 0) + seg(1, 3, 4, '4개', 1);
  const mae = hbar(0, 0, 210, 200, '과제 수만', .1706 / .2, '0.1706', SUB) + hbar(0, 56, 210, 200, '앱 · DB 구성 포함', .0285 / .2, '0.0285', NEW, 1);
  slides.push({ part: 'p5', sub: 'Scaling Laws: 통념 반례', short: 'Scaling Laws 반례',
    title: '통념: 과제 수를 늘리면 됩니다 →\nScaling Laws: 큰 예산에서는 **앱 64개가 8개보다 낫습니다**',
    cues: [],
    foot: foot('Scaling Laws for Tool-Use Agents via Controllable Environment Synthesis, 2026, arXiv:2610.37648 §1 · §4.1 · §4.2 Fig. 2 · §4.3 · §5. 칸은 과제 예산(과제 수) 구간. MAE는 정규화한 downstream 점수 기준. 막대는 0부터 그림. SimSAT 폭 실험은 ' + pp('sg') + ' §4.5.'),
    body: cardS({ x: 120, y: 352, w: 1100, h: 400, d: .2, cls: 'gl', head: '④ 통제 비교: 9B SFT, 같은 과제 예산에서 구성만 다름' }, sv(40, 90, 1020, 280, ax)
        + inner(40, 340, 1020, 18, '앱 64개 쪽은 성능 상한도 높습니다. 앱당 과제 1,024개에서도 쓰인 도구는 중앙값 51%라, 앱 기능이 바닥나서 생긴 차이가 아닙니다', 'b5 m'))
      + cardS({ x: 1240, y: 352, w: 560, h: 400, d: .35, head: '④ law 외삽 오차 (상위 25% FLOPs)' }, sv(30, 90, 500, 120, mae)
        + inner(30, 230, 500, 18, '조건: Qwen3.5 네 크기(2B~27B) · 학습 모델 849개 · 과제 458,752개, GLM-5.2 궤적으로 SFT', 'b5 m'))
      + tailN(768, 172, '단서', '작은 예산에서는 통념대로 적은 앱에 모으는 편이 낫습니다. 진단 세트는 AppWorld와 같은 파이프라인의 SynthAPI-Holdout이고, 저자도 law를 한 파이프라인에서만 검증했고 사용자 시뮬레이션이 없다고 밝힙니다. SimSAT의 폭 실험(궤적 3,524개 고정, 3 → 12도메인에서 62.5% → 67.7%)이 같은 방향입니다',
        '예산이 크면 과제를 늘리기보다 앱과 과제당 DB 상태 수를 늘리고, 작은 예산에서는 적은 앱에 모읍니다') });
}
{
  slides.push({ part: 'p5', sub: '남은 문제 ② 학습 단위와 적응', short: '남은 문제: 적응',
    title: '다른 하나는 감독 단위를 결정으로 옮기고\n**환경을 학습자에 맞춰 바꾸는 것입니다**',
    cues: [cue('그래서', 'SFT 궤적을 늘리기 전에, 그 시점 정보로 설명되지 않는 행동이 얼마나 섞였는지 먼저 셉니다')],
    foot: foot('Trajectory2Gym, 2026, arXiv:2610.33568 (Qwen3 다섯 크기, Tau1 · Tau2 · BFCL 동일 가중 평균) · EnvOpt, 2026, arXiv:2611.41901 · TOUMAII, 2026, arXiv:2611.26722.'),
    body: [['Trajectory2Gym: 결정 단위 감독', '성공한 궤적도 다단계 의존을 빠뜨리거나, 보이는 정보로 정당화되지 않는 행동이 섞여 좋은 감독이 아닙니다', '보이는 기록으로 근거가 서는 결정만 감독하면 궤적에 섞인 근거 없는 행동이 학습에 들어가지 않습니다', ['+16.9~29.8%p', '세 benchmark 평균 향상']],
      ['EnvOpt: 폐루프 환경 진화', '환경 합성을 반복하면 관찰한 행동 · 학습 의도 · 실행 환경 사이의 연결을 강한 agent도 자주 놓칩니다', '라운드마다 추적 가능한 학습 목표에 환경을 묶으면, 따로 놀던 시도가 피드백이 쌓이는 폐루프가 됩니다', null],
      ['TOUMAII: tool-calling 선호 쌍', 'SFT는 맞는 호출만 보여 줄 뿐 그럴듯한 틀린 호출과 대비하지 않고, tool-calling preference 데이터는 매우 드뭅니다', 'Toucan-1.5M 대화에 모델이 실제로 내는 호출 실패를 rejected로 짝지으면 DPO가 바로 그 대비를 학습합니다', ['약 4.5M', '검증한 preference 쌍']]]
      .map((c, i) => cardS({ x: 120 + i * 570, y: 352, w: 540, h: 588, d: .2 + i * .12, cls: i ? '' : 'gl', head: c[0] },
        inner(30, 84, 480, 18, '① 막힌 점', 'b8 g') + inner(30, 116, 480, 19, c[1], 'b5')
        + inner(30, 250, 480, 18, '② 핵심 통찰', 'b8 g') + inner(30, 282, 480, 19, c[2], 'b5')
        + (c[3] ? stat(30, 430, 480, c[3][0], c[3][1], i === 0) : inner(30, 440, 480, 19, '평가: tau2-bench · BFCL-v4 · AppWorld', 'b5 m')))).join('') });
}

/* ---------- 마무리 ---------- */
slides.push({ part: 'end', plain: true, title: '마무리', short: '마무리', cues: [],
  body: el({ cls: 'end-t' }, '끝') });

/* 데이터 장마다 오른쪽 위에 축 띠를 붙인다 */
slides.forEach((sl) => { if (sl.ax) { sl.body += axBand(sl.ax); delete sl.ax; } });

window.DECK = { parts: PARTS, slides };
