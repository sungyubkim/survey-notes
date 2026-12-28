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
  { id: 'cover', tag: '', name: '표지' },
  { id: 'p1', tag: 'PART 1', name: '개요' },
  { id: 'p2', tag: 'PART 2', name: '출발점' },
  { id: 'p3', tag: 'PART 3', name: 'SFT 갈래' },
  { id: 'p4', tag: 'PART 4', name: '테스트 합성' },
  { id: 'p5', tag: 'PART 5', name: '2026' },
  { id: 'p6', tag: 'PART 6', name: '정리' },
  { id: 'end', tag: '', name: '마무리' },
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
const tail5 = (y, h, lim, so, sy) => cardS({ x: 120, y, w: 1680, h, d: .5 }, inner(30, 16, 1620, 18, '⑤ 남은 한계', 'b8 m') + inner(30, 46, 1620, 19, lim, 'b5')
  + inner(30, sy || h - 48, 1620, 19, '<b class="g">그래서</b> ' + so, 'b5'));
/* 변화 장: 위쪽 띠에 ①②, 아래에 왼쪽 앞 데이터의 샘플 · 가운데 바뀐 것 하나 · 오른쪽 이 데이터의 샘플을 같은 가로선에 둔다.
 * 단계 0: ①② 띠와 앞 샘플, 1: 바뀐 것, 2: 새 샘플. 오른쪽 상자 안의 Hs(3, …)는 단계 3에 나온다 */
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
 * 문제 한 건이 학습 데이터가 되는 경로. 칸 아래 회색 글자는 축 띠의 축 이름이다. 점선 칸은 일부 데이터에만 있다. */
/* 칸: [x, y, w, h, 이름, 바꾼 PART, 점선, 칸 아래 축 이름] */
const PMAP = {
  contest: [0, 236, 128, 44, '대회 문제', [2, 3, 5], 0, '출처'], synth: [0, 380, 128, 44, '합성 과제', [4, 5], 0],
  input: [170, 308, 128, 44, '테스트 입력', [2, 4], 0, '테스트'], valid: [320, 308, 128, 44, '입력 검증', [4], 1], output: [470, 308, 128, 44, '기대 출력', [4, 5], 0, '라벨'], measure: [620, 308, 128, 44, '테스트 선별', [2, 4], 0],
  trace: [794, 178, 128, 44, '교사 trace', [3, 5], 0, 'trace'], exec: [944, 178, 128, 44, '실행 필터', [3], 1], sft: [1094, 178, 128, 44, 'SFT 학습', null, 0],
  env: [794, 438, 128, 44, '채점 환경', [4, 5], 0], rlf: [944, 438, 128, 44, 'RL 필터', [5], 0, 'RL'], rl: [1094, 438, 128, 44, 'RL 학습', null, 0] };
/* r = 0: [PART 번호, 이름, 바꾼 칸], r = 2~5: [데이터, 가리키는 칸, 바꾼 것] */
const PNOTES = {
  0: [[2, 'PART 2 출발점', '대회 문제 수집, 변형 테스트, 기술 라벨'], [3, 'PART 3 SFT 갈래', 'R1 trace, 실행 필터 생략'], [4, 'PART 4 테스트 합성', '합성 과제, 입력 · 검증 · 출력 · 선별'], [5, 'PART 5 2026', '전부 합성, 채점 환경 · RL 필터']],
  2: [['CodeContests', ['contest', 'input', 'measure'], '제출 동봉, 변형 테스트, 테스트 부족 문제 제외'], ['TACO', ['contest'], '알고리즘 · 기법 · 난이도 라벨']],
  3: [['OpenCodeReasoning', ['contest', 'trace', 'exec'], '4개 원천 문제에 R1 trace, 실행 필터 생략']],
  4: [['AceCoder', ['synth', 'measure', 'env'], '지시를 문제 · 테스트로, 테스트 통과 보상'], ['KodCode', ['synth', 'measure'], '해답 · pytest 함께 생성, coverage 100%'], ['rStar-Coder', ['synth', 'input', 'valid', 'output'], '생성기 · 검증기 입력, 해답 합의 출력'],
    ['HardTests', ['input', 'valid', 'output'], 'HackGen 포함 입력 4종, oracle 합의 출력'], ['CodeContests+', ['input', 'valid', 'measure'], 'agent 생성기 · 검증기, TPR · TNR 측정']],
  5: [['X-Coder', ['synth', 'output', 'trace'], '과제 · 해답 · 테스트 전부 합성, 이중 검증'], ['NVIDIA Gold-Medal', ['contest', 'trace', 'env', 'rlf'], 'subtask 채점 환경, 300초 초과 문제 제외']] };
/* 고정 선: 공통 경로에서 SFT · RL로 갈린다. 고리 둘: 검증기 실패를 생성기로 돌림(CodeContests+), 검증 실패 문제를 다시 생성(KodCode) */
const PWIRES = (() => { const ar = (x1, y1, x2, y2) => AR(x1, y1, x2, y2, 'var(--mute)', 2), ln = (x1, y1, x2, y2) => L(x1, y1, x2, y2, 'stroke:var(--mute);stroke-width:2');
  return B(-20, 110, 1270, 480, 'var(--line)', 'var(--soft)', 20) + T(0, 140, '문제 한 건이 학습 데이터가 되기까지', { a: 'start', z: 17, b: 700, c: 'mute' })
    + ln(128, 258, 146, 258) + ln(128, 402, 146, 402) + ln(146, 258, 146, 402) + ar(146, 330, 169, 330)
    + [[298, 319], [448, 469], [598, 619]].map(([a, b]) => ar(a, 330, b, 330)).join('')
    + ln(748, 330, 770, 330) + ln(770, 200, 770, 460) + ar(770, 200, 793, 200) + ar(770, 460, 793, 460)
    + [922, 1072].map((a) => ar(a, 200, a + 21, 200) + ar(a, 460, a + 21, 460)).join('')
    + ln(384, 308, 384, 274) + ln(384, 274, 234, 274) + ar(234, 274, 234, 307) + T(246, 264, '실패하면 생성기를 고침', { a: 'start', z: 16, b: 700, c: 'mute' })
    + ln(684, 352, 684, 560) + ln(684, 560, 64, 560) + ar(64, 560, 64, 425) + T(80, 552, '통과 못 하면 다시 생성(최대 10회)', { a: 'start', z: 16, b: 700, c: 'mute' }); })();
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
/* 축 띠: 5칸 중 on에 든 칸만 초록 */
const AX = ['출처', '테스트', '라벨', 'trace', 'RL'];
const AXN = ['문제 출처와 규모', '테스트 정확도', '출력 정답 라벨링', '해답 trace 품질', 'RL 적합성'];
const axStrip = (x, y, on, cw) => { cw = cw || 84; return AX.map((a, i) => { const hi = on.indexOf(i) >= 0;
  return B(x + i * (cw + 4), y, cw, 44, hi ? NEW : 'var(--soft2)', hi ? NEW : 'var(--soft)', 6) + T(x + i * (cw + 4) + cw / 2, y + 29, a, { z: 18, b: hi ? 800 : 600, c: hi ? 'bg' : 'mute' }); }).join(''); };
const axBand = (on) => svg(1360, 214, 440, 92, G(.5, T(0, 20, '깊게 판 축', { a: 'start', z: 18, b: 700, c: 'mute' }) + axStrip(0, 34, on)));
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
const flowCard = (items, w) => cardS({ x: 120, y: 352, w: w || 660, h: 400, d: .2, head: '구축 파이프라인' }, sv(30, 80, (w || 660) - 60, 320, flowC(0, 0, (w || 660) - 60, items, 80)));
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
slides.push({ part: 'cover', plain: true, title: 'Competitive Code', short: '표지', cues: [],
  body: el({ cls: 'cover-green', rel: true, k: 'wipe' }) + coverBlocks()
    + el({ cls: 'cover-meta', d: .5 }, '2026-12')
    + el({ tag: 'h1', cls: 'cover-title', d: .45, style: 'top:360px;font-size:104px;line-height:1.15' }, 'Competitive Code')
    + el({ x: 128, y: 700, d: .8, cls: 'b7', style: 'font-size:30px;color:var(--k)' }, 'CodeContests에서 합성 과제 · 실행 환경까지 · 핵심 데이터 10개') });

/* ---------- PART 1 개요 ---------- */
{
  const K = [['출발점 · 2022~2023', '대회 사이트 수집', '대회 문제와 <b class="g">정답 코드</b>를 한 묶음으로 모았습니다', [['CodeContests', '13,610문제'], ['TACO', '학습 25,433문제']]],
    ['SFT 갈래 · 2025', '정답 trace 증류', '대회 문제에 <b class="g">R1 trace</b>를 대량으로 붙였습니다', [['OpenCodeReasoning', '735,255샘플']]],
    ['테스트 합성 갈래 · 2025', 'RL 보상용 테스트', '경쟁 지점이 문제 수에서 <b class="g">테스트 정확도</b>로 옮겨 갔습니다', [['AceCoder · KodCode', '합성 + 자기 검증'], ['rStar-Coder · HardTests', '생성기 + 출력 합의'], ['CodeContests+', 'TPR · TNR 측정']]]];
  slides.push({ part: 'p1', sub: '결론', title: '코드 데이터는 2025년 SFT와 테스트 합성으로 갈라져\n**테스트 정확도를 두고** 경쟁했습니다', short: '결론',
    cues: [cue('범위', 'SWE·저장소 과제는 04 deck, terminal 과제는 05 deck, 도메인 혼합 비율은 17 deck에서 다룹니다')],
    body: K.map((k, i) => cardS({ x: 120 + i * 570, y: 352, w: 540, h: 424, d: .2 + i * .12, cls: i === 2 ? 'gl' : '', head: k[0] },
      inner(30, 90, 480, 26, k[1], 'b8') + inner(30, 134, 480, 20, k[2], 'b5')
      + '<div class="abs" style="left:30px;right:30px;top:206px;border-top:1.5px solid var(--line)"></div>'
      + k[3].map((m, j) => inner(30, 222 + j * 48, 300, 19, m[0], 'b7') + inner(320, 222 + j * 48, 200, 19, m[1], 'b7 m')).join(''))).join('')
      + cardS({ x: 120, y: 796, w: 1680, h: 144, d: .6, cls: 'gl', head: '2026년' },
        inner(40, 80, 1600, 23, '과제·해답·테스트를 <b class="g">전부 합성</b>하는 쪽(X-Coder)과 적은 고난도 문제를 <b class="g">실행 환경으로 표준화</b>하는 쪽(NVIDIA)이 공존합니다', 'b5')) });
}
/* 동기 ① 테스트가 적으면 오답이 통과한다 */
{
  const left = inner(36, 90, 628, 21, '<b>문제</b>: 정수 n개 중 최댓값을 출력하라', 'b5') + inner(36, 134, 628, 20, '제약: ' + tex(String.raw`-100 \le a_i \le 100`), 'b5 m nw')
    + '<div class="abs" style="left:36px;right:36px;top:196px;border-top:1.5px solid var(--line)"></div>'
    + inner(36, 214, 628, 19, '오답 코드 (Python)', 'b7 m') + code(36, 252, 628, ['m = 0', 'for x in a:', sp + 'm = max(m, x)', 'print(m)'])
    + inner(36, 456, 628, 20, '모든 값이 음수이면 0을 출력해 틀립니다', 'b8 am');
  const rows = [['입력', '기대 출력', '오답 코드 출력', '판정'], [ns('3 1 2'), '3', '3', '<span class="am">통과</span>'], ['5', '5', '5', '<span class="am">통과</span>'], [ns('2 7'), '7', '7', '<span class="am">통과</span>'], [ns('−3 −1 −2'), '−1', '0', '<span class="g">걸러 냄</span>']];
  slides.push({ part: 'p1', sub: '왜 어려운가 ① 테스트 수', short: '동기: 테스트',
    title: '테스트가 적으면 오답 코드도 통과해\n**보상이 틀립니다**',
    cues: [cue('이어지는 장', '테스트 정확도 축의 데이터(AceCoder, HardTests, CodeContests+)가 이 문제를 다룹니다')],
    foot: foot('문제·코드·테스트는 설명용 예시. 보상은 모든 테스트를 통과하면 1, 아니면 0.'),
    body: cardS({ x: 120, y: 352, w: 700, h: 588, d: .2, head: '문제와 오답 코드' }, left)
      + table(845, 352, [200, 200, 255, 260], rows, 62, 20, null, .35)
      + cardS({ x: 845, y: 710, w: 955, h: 230, d: .5, cls: 'gl', head: '오답 코드가 받는 보상' },
        inner(40, 92, 420, 19, '위 세 테스트만 있으면', 'b5 m') + inner(40, 128, 420, 30, '보상 1 · 오답이 통과', 'b8 am')
        + inner(500, 92, 420, 19, '모두 음수인 테스트를 더하면', 'b5 m') + inner(500, 128, 420, 30, '보상 0 · 오답을 걸러 냄', 'b8 g')) });
}
/* 동기 ② 기대 출력을 어디서 얻나 */
{
  const votes = [13, 13, 14, 13, 13].map((v, i) => B(i * 70, 0, 58, 52, v === 13 ? NEW : SUB, v === 13 ? 'var(--gs)' : 'var(--soft)', 6) + T(i * 70 + 29, 35, String(v), { z: 22, b: 800, c: v === 13 ? 'g' : 'amber' })).join('');
  const row = (y, k, how, res, cls, extra) => '<div class="abs" style="left:34px;right:34px;top:' + y + 'px;height:132px;border-radius:12px;background:var(--soft)"></div>'
    + inner(60, y + 18, 380, 21, k, 'b8') + inner(60, y + 62, 380, 19, how, 'b5 m') + (extra || '') + inner(780, y + 46, 220, 22, res, cls);
  slides.push({ part: 'p1', sub: '왜 어려운가 ② 기대 출력', short: '동기: 출력',
    title: '합성 문제에는 정답 코드가 없어\n**기대 출력을 따로 구해야** 합니다',
    cues: [cue('이어지는 장', 'rStar-Coder가 다수 해답 합의로 이 문제를 풀고, HardTests와 X-Coder가 출력 검증을 이어받습니다')],
    foot: foot('문제와 값은 설명용 예시. 3 + 1 + 4 + 5 = 13.'),
    body: cardS({ x: 120, y: 352, w: 600, h: 588, d: .2, head: 'LLM이 만든 합성 문제' },
      inner(36, 92, 528, 21, '<b>문제</b>: 수열에서 서로 다른 값들의 합을 출력하라', 'b5') + inner(36, 176, 528, 19, '테스트 입력', 'b7 m') + code(36, 212, 528, ['5', ns('3 1 4 1 5')], 21)
      + inner(36, 340, 528, 21, '기대 출력은?', 'b8'))
      + cardS({ x: 745, y: 352, w: 1055, h: 588, d: .4, cls: 'gl', head: '기대 출력을 어디서 얻나?' },
        row(86, '정답 코드 실행', '합성 문제에는 정답 코드가 없음', '불가', 'b7 am')
        + row(232, 'LLM이 출력을 직접 씀', '한 번 계산한 값: 14', '틀림 (정답 13)', 'b7 am')
        + row(378, '해답 5개를 실행해 다수결', '', '13 채택', 'b7 g', sv(60, 378 + 62, 360, 52, votes))) });
}
/* 동기 ③ 무효 입력 */
{
  const g = node(120, 60, '1') + node(320, 60, '2') + node(220, 220, '3', SUB)
    + AR(150, 60, 288, 60, 'var(--mute)', 3) + AR(305, 87, 238, 193, 'var(--mute)', 3) + AR(202, 193, 136, 87, SUB, 3.5)
    + T(370, 130, '3 → 1 간선이', { a: 'start', z: 20, b: 800, c: 'amber' }) + T(370, 162, '사이클을 만듦', { a: 'start', z: 20, b: 800, c: 'amber' });
  slides.push({ part: 'p1', sub: '왜 어려운가 ③ 무효 입력', short: '동기: 무효 입력',
    title: 'LLM이 테스트 입력을 직접 쓰면\n**제약을 깨는 입력이** 섞입니다',
    cues: [cue('이어지는 장', 'rStar-Coder, HardTests, CodeContests+가 입력 검증기(validator)를 둡니다')],
    foot: foot('문제와 입력은 설명용 예시. ' + pp('ccp') + ' Figure 1의 DAG 예를 따름.'),
    body: cardS({ x: 120, y: 352, w: 830, h: 588, d: .2, head: 'LLM이 쓴 테스트 입력' },
      inner(36, 92, 758, 20, '<b>문제</b>: 방향 그래프의 위상 정렬을 출력하라. 입력은 사이클이 없음을 보장한다', 'b5')
      + code(36, 182, 200, ['3 3', '1 2', '2 3', '3 1'].map(ns), 20) + sv(270, 196, 520, 260, g))
      + cardS({ x: 975, y: 352, w: 825, h: 588, d: .4, cls: 'gl', head: '무효 입력이 섞이면' },
        inner(40, 92, 745, 19, '정답 코드', 'b7 m') + inner(40, 124, 745, 21, '위상 순서가 없어 출력이 정해지지 않습니다', 'b5')
        + inner(40, 196, 745, 19, '테스트 판정', 'b7 m') + inner(40, 228, 745, 21, '정답 코드를 오답으로 처리합니다', 'b5')
        + '<div class="abs" style="left:40px;right:40px;top:310px;border-top:1.5px solid var(--line)"></div>'
        + inner(40, 334, 745, 19, '입력 검증기 프로그램', 'b7 m') + inner(40, 366, 745, 21, '사이클이 있으면 입력을 거부합니다', 'b8 g')) });
}
/* 계보도: 행은 시기, 화살표 라벨은 앞 데이터의 남은 한계. "출처:"로 시작하는 라벨은 문제가 앞 데이터가 아닌 곳에서 왔음을 뜻한다 */
{
  const W = 250, H = 50, P = 76, C = [130, 470, 810, 1130, 1430];
  const RL = ['2022~2023', '2025-02', '2025-03', '2025-04', '2025-05', '2025-06', '2026'], CY = 7 * P;
  const ST = { o: ['var(--soft2)', 'var(--soft)'], s: [NEW, 'var(--gs)'], r: [BLUE, 'var(--bs)'], c: ['var(--soft2)', 'none'] };
  const N = {}, nd = (id, c, r, name, sub, k) => { const x = C[c], y = r * P; N[id] = { x, y };
    return B(x, y, W, H, ST[k][0], ST[k][1], 10) + T(x + W / 2, y + 22, name, { z: 19, b: 800 }) + T(x + W / 2, y + 43, sub, { z: 16, b: 500, c: 'mute' }); };
  let s = RL.map((r, i) => T(0, i * P + 31, r, { a: 'start', z: 17, b: 700, c: 'mute' })).join('') + T(0, CY + 31, '2026 후보', { a: 'start', z: 17, b: 700, c: 'mute' });
  s += [['CC', 1, 0, 'CodeContests', '문제 + 제출 + 테스트', 'o'], ['TA', 3, 0, 'TACO', '알고리즘 · 난이도 라벨', 'o'],
    ['AC', 4, 1, 'AceCoder', 'proxy 해답으로 거름', 'r'], ['KC', 4, 2, 'KodCode', '자기 검증 triplet', 'r'],
    ['OCR', 0, 3, 'OpenCodeReasoning', 'R1 trace 735K', 's'], ['HT', 3, 4, 'HardTests', 'hack 입력 + oracle 합의', 'r'], ['RS', 4, 4, 'rStar-Coder', '생성기 + 출력 합의', 'r'],
    ['CP', 1, 5, 'CodeContests+', 'agent 생성기 · TPR/TNR', 'r'], ['NV', 0, 6, 'NVIDIA Gold-Medal', '실행 환경 · 비공개', 's'], ['XC', 2, 6, 'X-Coder', '과제 · 테스트 전부 합성', 'r']].map((a) => nd.apply(null, a)).join('');
  s += [['RobustTests', '오답 코드로 테스트'], ['EvolveCoder', '적대적 테스트 진화'], ['MicroCoder', '최신 고난도 문제'], ['DRIVE', '고난도 소수에 rollout'], ['Nemotron-Cascade 2', 'Code RL 3.5K']]
    .map((c, i) => B(130 + i * 312, CY, 290, H, ST.c[0], ST.c[1], 10, 1) + T(275 + i * 312, CY + 22, c[0], { z: 19, b: 800, c: 'mute' }) + T(275 + i * 312, CY + 43, c[1], { z: 16, b: 500, c: 'mute' })).join('');
  const opt = (c, r, t) => T(C[c] + W / 2, r * P + 31, t, { z: 17, b: 500, c: 'mute' });
  s += opt(0, 0, 'APPS (2021)') + opt(2, 4, 'OpenCodeReasoning-II') + opt(4, 5, 'Klear-CodeTest') + opt(3, 6, 'SYNTHETIC-1 · 2 (채택)');
  const E = (x1, y1, x2, y2, c) => AR(x1, y1, x2, y2, c, 2.5);
  /* 화살표 라벨: 줄 배열을 20px 간격으로 쓴다 */
  const lab = (x, y, lines, a) => lines.map((t, i) => T(x, y + i * 20, t, { a, z: 16, b: 600 })).join('');
  const e = E(C[1] + W, 25, C[3] - 2, 25, 'var(--mute)') + lab(C[1] + W + 204, 72, ['출처: 외부 · 벤치마크 포화, 라벨 부재', 'CC 테스트셋 26.1%에 Python 해답 없음'], 'middle')
    + E(510, 50, 295, 3 * P - 2, NEW) + lab(405, 96, ['문제 원천 제공', '출처: 외부 · 증류 데이터 비공개'], 'end')
    + E(255, 3 * P + H, 255, 6 * P - 2, NEW) + lab(270, 352, ['SFT 갈래 계승 · 한계는 안 이어받음', '출처: 외부 · 금메달 시스템 비공개'], 'start')
    + E(C[3] + W + 2, 38, C[4] + 30, P - 2, BLUE) + lab(1450, 16, ['대회 문제는 사전학습에 노출', '사람 테스트는 확장 불가'], 'start')
    + E(1555, P + H, 1555, 2 * P - 2, BLUE) + lab(1420, 126, ['검증된 해답 없음 ·', '테스트가 쉬움'], 'end')
    + E(1555, 2 * P + H, 1555, 4 * P - 2, BLUE) + lab(1540, 246, ['함수 단위라', '고난도 대회 문제 부족'], 'end')
    + E(1200, H, 1200, 4 * P - 2, BLUE) + lab(1185, 170, ['TACO 테스트로 RL하면', 'pass@1 38.48 → 36.95'], 'end')
    + E(595, H, 595, 5 * P - 2, BLUE) + lab(610, 240, ['변형 테스트 67.1%만', '제약을 지킴'], 'start')
    + E(C[1] + W + 2, 5 * P + 30, C[2] + 56, 6 * P - 2, BLUE) + lab(880, 398, ['출처: 통념 · 실제 문제 소진,', '근접 중복 오염 우려(실측 겹침은 적음)'], 'start');
  const LG = [['o', '출발점'], ['s', 'SFT 갈래'], ['r', '테스트 합성 갈래'], ['c', '2026 후보(남은 문제 장)']];
  const lg = LG.map((g, i) => { const x = (i % 2) * 210, y = Math.floor(i / 2) * 38; return B(x, y, 28, 24, ST[g[0]][0], ST[g[0]][1], 6, g[0] === 'c') + T(x + 38, y + 19, g[1], { a: 'start', z: 17, b: 600 }); }).join('')
    + T(0, 98, '회색 글자: 장을 두지 않은 데이터', { a: 'start', z: 17, b: 600, c: 'mute' });
  slides.push({ part: 'p1', sub: '계보도', title: '대회 문제 묶음에서 SFT 갈래와\n**테스트 합성 갈래가** 갈라졌습니다', short: '계보도',
    cues: [cue('읽는 법', '화살표 라벨은 앞 데이터의 남은 한계이고, "출처:"로 시작하는 라벨은 뒤 데이터의 문제가 외부 사건이나 통념에서 왔다는 뜻입니다. NVIDIA는 CodeContests+의 생성기·검증기 구조도 씁니다')],
    body: svg(1340, 196, 460, 110, G(.1, lg)) + svg(120, 330, 1680, 600, G(.15, s) + G(.3, e)) });
}
/* 차별점 축 */
{
  const axCard = (x, w, i, def, ex, rival, d) => cardS({ x, y: 352, w, h: 588, d, head: AXN[i] },
    sv(30, 84, w - 60, 50, axStrip(0, 0, [i])) + inner(30, 146, w - 60, 21, def, 'b7')
    + '<div class="abs" style="left:30px;right:30px;top:216px;height:196px;border-radius:12px;background:var(--soft)"></div>' + inner(52, 232, w - 104, 20, ex, 'b5')
    + inner(30, 440, w - 60, 20, rival, 'b5 m'));
  slides.push({ part: 'p1', sub: '차별점 축 ① 문제 쪽', short: '축: 문제',
    title: '문제 쪽 세 축은 문제를 어디서 얻고,\n**테스트와 기대 출력을 얼마나 믿을 수 있나**입니다',
    cues: [],
    foot: foot('예시 상자의 값은 설명용 예시. TPR = 통과한 정답 수 / 정답 수, TNR = 걸러 낸 오답 수 / 오답 수.'),
    body: axCard(120, 540, 0, '대회 문제를 얼마나 넓게 모으거나 새로 합성하는가', '<b>수집</b>: Codeforces · AtCoder 같은 대회 사이트의 기출 문제<br><br><b>합성</b>: LLM이 알고리즘 개념을 엮어 만든 새 과제', '경쟁 지점: 플랫폼 수 · 문제 수 · 난이도 분포 대 합성 과제의 다양성', .2)
      + axCard(690, 540, 1, '정답은 통과시키고(TPR) 오답은 걸러 내는가(TNR)', '정답 코드 10개 중 9개 통과 → <b>TPR 0.9</b><br>오답 코드 10개 중 7개 걸러 냄 → <b>TNR 0.7</b>', '경쟁 지점: 무효 입력을 막는 validator, 오답을 노린 hack 입력', .32)
      + axCard(1260, 540, 2, '테스트 입력의 기대 출력을 어디서 얻는가', '사람 정답 코드 하나를 실행<br>정답 코드 여러 개의 합의<br>LLM 해답 여러 개의 출력 다수결', '경쟁 지점: 정답 코드가 없는 합성 문제에서 출력을 얼마나 정확히 붙이는가', .44) });
  slides.push({ part: 'p1', sub: '차별점 축 ② 학습 쪽', short: '축: 학습',
    title: '학습 쪽 두 축은 SFT trace를 어떻게 만들고\n**RL 루프에 바로 넣을 수 있나**입니다',
    cues: [],
    foot: foot('예시 상자의 처리는 뒤 장의 데이터(Nemotron 3 Nano, NVIDIA Gold-Medal 등)에서 가져온 예.'),
    body: axCard(120, 825, 3, 'SFT 응답을 어떤 교사로 몇 개 만들고 실행으로 거르는가', '문제 하나에 교사 해답 여러 개<br>실행으로 거르면 정답만 남지만 <b>남는 문제가 줄어듦</b>', '경쟁 지점: 교사 선택, 문제당 해답 수, 실행 필터를 걸지 말지', .2)
      + axCard(975, 825, 4, 'RL 루프에 바로 넣을 수 있게 다듬었는가', 'unit test 50개 상한<br>평가가 300초를 넘는 문제 제외<br>교사가 매번 푸는 쉬운 문제 제외', '경쟁 지점: 실행 시간, 테스트 수, 난이도 필터, 오염 제거', .32) });
}

mapSlide(PMAPCFG, 'p1', 0, '코드 데이터는 문제 원천부터 테스트 · 채점 환경까지\n**파이프라인의 다른 칸**을 바꿨습니다', '파이프라인 지도');

/* ---------- PART 2 출발점 ---------- */
mapSlide(PMAPCFG, 'p2', 2, '출발점은 대회 문제에 **제출과 테스트를 묶고**\n기술 라벨을 다는 기본 경로를 만들었습니다', '출발점 지도');
/* 논문마다 첫 장(변화 장)의 위쪽 띠에 ① 막힌 점과 ② 핵심 통찰, 마지막 장에 ④ 근거(조건 포함)와 ⑤ 남은 한계를 둔다 */
chg({ part: 'p2', sub: 'CodeContests: 변화', short: 'CC 변화', ax: [0, 1],
  title: 'CodeContests는 대회 문제에\n**정답·오답 제출과 추가 테스트를** 묶었습니다',
  why: 'APPS 테스트를 통과한 프로그램의 60%, HumanEval은 30%가 실제로는 오답(false positive)입니다. 테스트가 적어 오답이 정답으로 처리됩니다',
  key: 'false positive는 테스트 커버리지가 정합니다. 문제당 테스트 평균이 커도 일부 문제는 테스트가 적거나 비슷한 경우만 봅니다',
  head: '대회 문제 한 건에 무엇을 함께 담나?',
  left: ['앞 세대 샘플: 문제 + 예제 테스트 몇 개', ln(22, 60, 640, 21, '<b>문제</b>: 정수 n개 중 최댓값을 출력하라', 'b5') + ln(22, 116, 640, 21, '<b>정답 코드</b> 1개', 'b5') + ln(22, 172, 640, 21, '<b>테스트</b>: 문제 지문의 예제 입출력 2~3개', 'b5')
    + ln(22, 246, 640, 21, '테스트가 적어 오답이 통과하기 쉬움', 'b8 am')],
  op: '정답·오답 제출과 생성 테스트를 함께 묶음', metric: '오답 통과율, 낮을수록 좋음', B: [62, '62% (raw)'], A: [4, '4% (CodeContests)'], keep: '1B가 푼 검증 split 50문제, 문제당 해답 1개를 사람이 검사',
  right: ['CodeContests 샘플', ln(22, 60, 660, 21, '<b>문제</b>: 같은 문제', 'b5') + ln(22, 116, 660, 21, '<b>정답 제출</b>: 여러 언어의 사람 제출 여러 개', 'b5') + ln(22, 172, 660, 21, '<b>오답 제출</b>: 틀린 사람 제출 여러 개', 'b8 g')
    + ln(22, 228, 660, 21, '<b>테스트</b>: 예제 + 기존 입력을 변형(mutation)한 추가 테스트', 'b8 g')],
  foot: foot(pp('cc') + ' §1 · §3.2.1. 샘플 내용은 설명용 예시. 막대는 §3.2.1 Table 2의 CodeContests raw(문제당 테스트 12.4개) 대 CodeContests(203.7개)이고 0에서 시작.') });
{
  const bars = hbar(0, 10, 230, 520, 'CodeContests raw', .62, '62%  ·  테스트 12.4개/문제', 'var(--soft2)') + hbar(0, 80, 230, 520, 'CodeContests', .04, '4%  ·  테스트 203.7개/문제', NEW, 1);
  slides.push({ part: 'p2', sub: 'CodeContests: 구축', short: 'CC 구축', ax: [0, 1],
    title: '적은 테스트가 오답을 통과시켜 테스트를 늘리자\n**오답 통과율이 62%에서 4%로** 줄었습니다',
    cues: [cue('이후 영향', 'OpenCodeReasoning, HardTests, CodeContests+가 이 데이터를 문제 원천으로 씁니다')],
    foot: foot(pp('cc') + ' §3.2.1 Table 2 · 67.1%는 ' + pp('ccp') + ' §4.2의 측정(0.79M / 1.18M, 논문 표기).'),
    body: flowCard([['대회 사이트 5곳 수집', '13,610문제 · Codeforces · AtCoder 등'], ['정답 · 오답 제출 동봉', '여러 언어의 사람 제출'], ['기존 입력을 변형해 테스트 추가', '문제당 최대 200개 · 구조 제약은 확인 안 함', 1], ['평가 split의 테스트 부족 문제 제외', '테스트 5개 · 서로 다른 출력 2개 미만이면 제외']])
      + proof(800, '④ 통제 비교: 같은 문제에서 테스트만 바꾼 오답 통과율', sv(40, 96, 920, 140, bars)
        + inner(40, 262, 920, 19, '조건: 1B 모델이 푼 검증 split 50문제에서 문제당 해답 1개를 사람이 검사했습니다. 데이터 수준의 비교이고 모델 학습 수준의 비교는 없습니다', 'b5 m'))
      + tail5(768, 172, '느리지만 의미상 맞는 해답이 여전히 통과합니다(필터 뒤에도 FP 또는 slow 46%). 6.3% 문제는 테스트 200개를 다 만들지 못했고, 뒤에 CodeContests+는 변형 테스트의 67.1%만 제약을 지킨다고 쟀습니다',
        '테스트는 개수만 늘리지 말고 입력이 제약을 지키는지, 느린 해답을 걸러 내는지 함께 확인합니다') });
}
chg({ part: 'p2', sub: 'TACO: 변화', short: 'TACO 변화', ax: [0],
  title: 'TACO는 대회 문제마다\n**알고리즘·난이도 라벨을** 달았습니다',
  why: '평가 과제가 포화했고(HumanEval pass@1 94.4, MBPP 81.1), APPS · CodeContests 테스트셋 문제의 24.7% · 26.1%에는 Python 해답이 없으며, 알고리즘 · 난이도 라벨도 없습니다',
  key: '알고리즘 · 기법 · 난이도 같은 세밀한 라벨을 달면 코드 생성의 학습과 평가를 기술 단위로 개선할 수 있다고 봤습니다',
  head: '문제에 무엇을 푸는 문제인지 적으면?',
  left: ['CodeContests 샘플', ln(22, 60, 640, 21, '<b>문제</b> · <b>제출</b> · <b>테스트</b>', 'b5') + ln(22, 140, 640, 21, '어떤 알고리즘이 필요한지, 얼마나 어려운지는 적혀 있지 않음', 'b8 am')],
  op: '주제 · 알고리즘 · 기법 · 난이도 라벨 추가',
  right: ['TACO 샘플', ln(22, 60, 660, 21, '<b>문제</b> · <b>해답 여러 개</b> · <b>테스트</b>', 'b5')
    + ln(22, 130, 180, 20, '알고리즘', 'b7 m') + ln(200, 130, 460, 20, '정렬 · 그리디', 'b7 g') + ln(22, 186, 180, 20, '기법', 'b7 m') + ln(200, 186, 460, 20, '자료 구조', 'b7 g')
    + ln(22, 242, 180, 20, '난이도', 'b7 m') + ln(200, 242, 460, 20, '중간', 'b7 g')],
  foot: foot(pp('taco') + ' §1 · Table 3. 라벨 값은 설명용 예시.') });
{
  const rows = [['기술', '전체 학습셋 LoRA', '기술별 부분집합 LoRA'], ['Sorting', '0.7', '1.5'], ['Greedy', '0', '0.36'], ['Dynamic Programming', '0', '0']];
  const tb = rows.map((r, i) => r.map((c, j) => T([0, 420, 720][j], 30 + i * 52, c, { a: 'start', z: i ? 20 : 18, b: i === 0 ? 700 : (j === 2 && i < 3 ? 800 : 600), c: i === 0 ? 'mute' : (j === 2 && i < 3 ? 'g' : 'ink') })).join('')
    + (i ? L(0, 8 + i * 52, 1000, 8 + i * 52) : '')).join('');
  slides.push({ part: 'p2', sub: 'TACO: 구축', short: 'TACO 구축', ax: [0],
    title: '라벨이 없던 문제에 기술 라벨을 달아 학습하자\n**Sorting 0.7이 1.5로** 올랐지만 통제는 약합니다',
    cues: [],
    foot: foot(pp('taco') + ' §5.2 Table 6 · §6 · RL 결과는 ' + pp('hard') + ' Table 3: Qwen3-4B, LiveCodeBench-105 pass@1. 1.53 = 38.48 − 36.95.'),
    body: cardS({ x: 120, y: 352, w: 520, h: 380, d: .2, head: '규모' }, stat(36, 96, 448, '25,433', '학습 문제 (테스트 문제 1,000개 별도)', true) + stat(36, 236, 448, '최대 1.55M', '붙인 해답 수'))
      + cardS({ x: 660, y: 352, w: 1140, h: 380, d: .35, cls: 'gl', head: '④ 약한 통제 비교: 전체 학습셋 대 기술별 부분집합' }, sv(40, 84, 1060, 200, tb)
        + inner(40, 290, 1060, 19, '조건: starcoder-1b LoRA, 기술 8개 중 3개. 부분집합 크기와 라벨 효과가 섞였고 표에 지표 이름이 없습니다. TACO와 APPS를 같은 모델로 비교한 실험은 없습니다', 'b5 m'))
      + tail5(748, 192, '원문이 밝힌 한계는 문제 중복이라 TACO로 학습하면 APPS · CodeContests를 벤치마크로 쓸 수 없다는 점입니다. 테스트 품질은 재지 않았고, 뒤에 HardTests가 TACO 테스트로 RL하면 pass@1이 38.48에서 36.95로 떨어진다고 보였습니다(한 모델 · 한 설정에서 1.53점, HardTests 통념 장)',
        '기본 테스트를 그대로 쓰지 않고 검증된 부분집합(정답 코드가 모든 테스트를 통과하는 TACO-Verified, TPR·TNR 0.9 이상인 CodeContests+ HQ)을 쓰거나 생성기·검증기로 테스트를 다시 만듭니다(HardTests · CodeContests+ 장)', 116) });
}

/* ---------- PART 3 SFT 갈래 ---------- */
mapSlide(PMAPCFG, 'p3', 3, 'SFT 갈래는 **교사 trace** 칸을 바꾸고\n실행 필터는 일부러 걸지 않았습니다', 'SFT 지도');
chg({ part: 'p3', sub: 'OpenCodeReasoning: 변화', short: 'OCR 변화', ax: [3, 0], steps: 3,
  title: 'OpenCodeReasoning은 대회 문제에\n**R1 trace를 거르지 않고** 붙였습니다',
  why: '추론 모델 증류의 진전은 비공개 데이터에 갇혀 있거나 큐레이션 세부가 없고, 공개 연구는 주로 수학이라 코드 평가가 드뭅니다. 교사 R1도 LiveCodeBench hard 과제의 40%를 넘게 풀지 못합니다',
  key: 'SFT 데이터 품질은 해답의 정확성보다 문제의 다양성과 난이도가 정합니다. 그래서 틀린 해답도 버리지 않습니다',
  head: '사람 해답 대신 추론 모델의 trace를 붙이면?',
  left: ['TACO 샘플: 문제 + 사람 해답', ln(22, 60, 640, 21, '<b>문제</b>: 대회 문제', 'b5') + ln(22, 120, 640, 21, '<b>해답</b>: 사람이 쓴 짧은 코드 여러 개', 'b5') + ln(22, 200, 640, 21, '왜 그렇게 푸는지 추론 과정이 없음', 'b8 am')],
  op: 'R1이 쓴 장문 추론 + Python 해답',
  right: ['OpenCodeReasoning 샘플', ln(22, 60, 660, 21, '<b>문제</b>: TACO · APPS · CodeContests · Codeforces 문제', 'b5')
    + ln(22, 112, 660, 20, '<b>trace</b>: 접근 고민 → 반례 점검 → 복잡도 확인', 'b8 g') + ln(22, 164, 660, 20, '<b>해답</b>: Python 코드', 'b5')
    + Hs(3, '<div class="abs" style="left:22px;right:22px;top:222px;height:90px;border-radius:10px;border:2px dashed var(--soft2)"></div>'
      + ln(44, 232, 620, 20, '실행 필터: 걸지 않음', 'b8 m') + ln(44, 268, 620, 18, '틀린 해답도 남겨 문제 다양성을 지킴', 'b5 m'))],
  foot: foot(pp('ocr') + ' Abstract · §2.4. trace 내용은 설명용 예시.') });
{
  slides.push({ part: 'p3', sub: 'OpenCodeReasoning: 구축', short: 'OCR 구축', ax: [3, 0],
    title: '공개 증류 데이터가 없어 R1 trace를 직접 붙이자\n**SFT만으로 61.8%를** 냈습니다',
    cues: [],
    foot: foot(pp('ocr') + ' · ' + ref('nvidia/OpenCodeReasoning 데이터셋 카드', 'https://huggingface.co/datasets/nvidia/OpenCodeReasoning') + '. 공개 수치는 카드 기준이고 논문 표는 736,712샘플, Codeforces 10,403문제.'),
    body: cardS({ x: 120, y: 352, w: 900, h: 588, d: .2, head: '구축 파이프라인' }, sv(40, 96, 820, 460, flow(0, 0, 820, [['4개 원천에서 28,904문제 수집', 'TACO · APPS · CodeContests · open-r1 Codeforces'], ['벤치마크 split 제외', '유사도로 걸린 90건은 검토 결과 중복 아님'], ['R1으로 Python 해답 여러 개 생성', '', 1], ['실행 필터', '걸면 벤치마크 정확도가 떨어져 생략 (다음 장)', 'skip']], 112)))
      + cardS({ x: 1045, y: 352, w: 755, h: 588, d: .4, cls: 'gl', head: '규모와 효과' }, stat(40, 100, 680, '735,255', 'Python 샘플', true) + stat(40, 250, 680, '28,319', '공개 문제 수. 가장 큰 원천은 Codeforces 10,069문제 · 386,948샘플') + stat(40, 400, 680, '61.8%', 'SFT만으로 낸 LiveCodeBench 점수 (32B 모델)')) });
}
/* 통념 반례 장: 같은 크기면 오답 trace가 정답 trace보다 높다 */
{
  const bars = vbars([['정답만 151,251', 47.0, 'var(--soft2)', '47.0'], ['오답만 151,251', 52.3, NEW, '52.3', 'g'], ['필터 없음 445,618', 54.1, 'var(--soft2)', '54.1']], 40, 13, 40, 300, 200, 230);
  slides.push({ part: 'p3', sub: 'OpenCodeReasoning: 통념 반례', short: 'OCR 반례',
    title: '통념: 정답 trace만 SFT한다 →\n같은 151K면 **오답 trace가 5.3점 높습니다**',
    cues: [],
    foot: foot(pp('ocr') + ' §4.1 Table 3. 5.3 = 52.3 − 47.0. 세로축은 40에서 자름.'),
    body: cardS({ x: 120, y: 352, w: 1000, h: 400, d: .2, cls: 'gl', head: '④ 통제 비교: 같은 크기, 해답의 정답 여부만 다름' }, sv(40, 70, 920, 300, bars))
      + cardS({ x: 1140, y: 352, w: 660, h: 400, d: .35, head: '조건과 단서' }, inner(36, 88, 588, 19, '<b>모델</b>: Qwen2.5-14B-Instruct SFT', 'b5') + inner(36, 134, 588, 19, '<b>평가</b>: LiveCodeBench. CodeContests도 15.34 · 15.53 · 16.59로 같은 순서', 'b5')
        + inner(36, 222, 588, 19, '필터 없음은 샘플이 약 3배라 통제 비교가 아닙니다. 같은 크기인 정답만 대 오답만을 봅니다', 'b5 m') + inner(36, 310, 588, 19, 'SFT 단계 결과이고 원문은 RL에 같은 주장을 하지 않습니다', 'b5 m'))
      + tail5(768, 172, '원문에 한계 절은 없습니다. 본문은 R1 해답이 unit test를 통과하지 못할 수 있다는 점과, 규모를 늘릴 때 어디서 포화할지 아직 모른다는 점을 적습니다',
        'SFT 증류 데이터는 실행 필터로 문제를 줄이기보다 다양하고 어려운 문제를 남깁니다') });
}

/* ---------- PART 4 테스트 합성 갈래 ---------- */
mapSlide(PMAPCFG, 'p4', 4, '테스트 합성 갈래는 입력 · 검증 · 출력 · 선별의\n**테스트 칸 네 개를 차례로** 바꿨습니다', '테스트 합성 지도');
chg({ part: 'p4', sub: 'AceCoder: 변화', short: 'Ace 변화', ax: [1, 4],
  title: 'AceCoder는 코드 지시 데이터를\n**테스트가 붙은 문제로** 바꿨습니다',
  why: '코드 RL에 믿을 보상이 없습니다. 범용 reward model은 코드로 일반화하지 못하고, APPS는 5,000문제 대부분이 테스트 1개이며, TACO 원천은 사전학습에 이미 많이 쓰였습니다',
  key: 'proxy 해답으로 걸러 남긴 테스트들은 서로 일관되어 같은 프로그램을 가리키므로, 그 통과율을 그대로 RL 보상으로 쓸 수 있다고 봤습니다',
  head: '테스트 없는 지시 · 코드 쌍에 테스트를 합성하면?',
  left: ['Magicoder 샘플: 지시 + 코드', ln(22, 60, 640, 21, '<b>지시</b>: 리스트에서 중복을 제거하는 함수를 작성하라', 'b5') + code(22, 120, 640, ['def dedup(xs):', sp + 'return list(dict.fromkeys(xs))'])
    + ln(22, 250, 640, 21, '테스트가 없어 실행 보상을 줄 수 없음', 'b8 am')],
  op: '문제 · 테스트 약 20개로 재작성, proxy 해답으로 거름', metric: '벤치마크 9개 평균, 같은 7B RL', B: [49.1, '49.1 (RM 보상)'], A: [52.3, '52.3 (테스트 보상)'], keep: '같은 RL 문제 · Qwen2.5-Coder-7B-Base · Reinforce++ 80 step',
  right: ['AceCode-87K 샘플', ln(22, 60, 660, 20, '<b>문제</b>: 처음 나온 순서를 지키며 중복을 제거한 리스트를 반환하는 remove_duplicates를 작성하라', 'b5')
    + code(22, 150, 660, ['assert remove_duplicates([1, 2, 1]) == [1, 2] <span class="g">→ 통과</span>', 'assert remove_duplicates([]) == [] <span class="g">→ 통과</span>', '<span class="m">assert remove_duplicates([3, 3]) == [3, 3]</span> <span class="am">→ 삭제</span>'], 18)],
  foot: foot(pp('ace') + ' §1 · §3.5 · §4.2. 지시 · 문제 · 테스트는 설명용 예시. 막대는 Table 4이고 Before 막대는 같은 문제에 AceCodeRM 보상을 준 RL(RL 전 44.4). 막대는 0에서 시작.') });
{
  const bars = hbar(0, 0, 250, 560, 'RL 전', 44.4 / 55, '44.4', 'var(--soft2)') + hbar(0, 62, 250, 560, 'AceCodeRM 보상', 49.1 / 55, '49.1', 'var(--soft2)') + hbar(0, 124, 250, 560, '테스트 통과 보상', 52.3 / 55, '52.3', NEW, 1);
  slides.push({ part: 'p4', sub: 'AceCoder: 구축', short: 'Ace 구축', ax: [1, 4],
    title: '코드 RL 보상이 없어 거른 테스트로 보상하자\n7B Base 평균이 **44.4에서 52.3으로** 올랐습니다',
    cues: [],
    foot: foot(pp('ace') + ' Table 4 · Limitations. 막대는 0부터 그림.'),
    body: flowCard([['seed 124,006개', 'Magicoder-Evol · Magicoder-OSS · StackPyFunction'], ['GPT-4o-mini 재작성', 'LeetCode형 문제 + 테스트 약 20개'], ['Qwen2.5-Coder-32B-Instruct proxy 해답', '실행해 통과하지 못한 테스트 삭제', 1], ['테스트 5개 미만 문제 폐기', '남은 87,149문제 · 테스트 1.38M']])
      + proof(800, '④ 통제 비교: 같은 7B Base를 80 step RL, 보상만 다름', sv(40, 92, 920, 170, bars)
        + inner(40, 280, 920, 19, '조건: Qwen2.5-Coder-7B-Base, Reinforce++, 벤치마크 9개 평균(HumanEval+ 53.0 → 78.0). Instruct 모델에서는 55.2 → 55.9로 이득이 작습니다', 'b5 m'))
      + tail5(768, 172, '테스트가 너무 쉬워 어려운 edge case를 놓치고, 참조 해답이 틀리면 그 오류가 보상의 잡음이 됩니다',
        'RL 보상은 reward model 점수보다 거른 테스트의 통과 여부로 줍니다(같은 조건에서 52.3 대 49.1)') });
}
chg({ part: 'p4', sub: 'KodCode: 변화', short: 'Kod 변화', ax: [0, 1],
  title: 'KodCode는 해답과 테스트를 함께 만들고\n**모든 분기를 덮게** 했습니다',
  why: '기존 데이터는 넓이와 검증 중 하나만 갖췄습니다. TACO · APPS · CodeContests는 10K~26K로 작고, AceCoder(87K)는 검증된 해답이 없습니다',
  key: '질문 · 해답 · 테스트를 함께 만들어 실행 통과와 branch coverage 100%로 자기 검증하되, 실패한 어려운 문제는 버리지 않고 최대 10회 다시 시도해야 넓이와 검증이 함께 남습니다',
  head: '테스트가 해답의 모든 분기를 실행하게 하면?',
  left: ['AceCode-87K 샘플: 문제 + 테스트', ln(22, 60, 640, 21, '<b>문제</b>: LeetCode형 함수 문제', 'b5') + ln(22, 120, 640, 21, '<b>테스트</b>: proxy 해답이 통과한 assert들', 'b5')
    + ln(22, 200, 640, 21, '테스트가 코드의 어느 분기를 건드리는지는 모름', 'b8 am')],
  op: '해답과 pytest를 함께 생성하고 branch coverage 100% 요구',
  right: ['KodCode triplet: 질문 · 해답 · 테스트', code(22, 60, 320, ['def sign(x):', sp + 'if x > 0: return 1', sp + 'if x < 0: return -1', sp + 'return 0'], 18)
    + code(362, 60, 322, ['test_pos: sign(5) == 1', 'test_neg: sign(-2) == -1', 'test_zero: sign(0) == 0'], 18)
    + ln(22, 250, 660, 20, '세 분기를 모두 실행 → coverage 100%', 'b8 g')],
  foot: foot(pp('kod') + ' Abstract · Table 1 · §2.2. 질문 · 해답 · 테스트는 설명용 예시.') });
{
  const bars = hbar(0, 0, 250, 560, 'Hard-10K', 39.9 / 45, '39.9', NEW, 1) + hbar(0, 62, 250, 560, 'SFT-10K', 38.5 / 45, '38.5', 'var(--soft2)') + hbar(0, 124, 250, 560, 'NoConvert-10K', 35.1 / 45, '35.1', 'var(--soft2)');
  slides.push({ part: 'p4', sub: 'KodCode: 구축', short: 'Kod 구축', ax: [0, 1],
    title: '넓이와 검증을 함께 갖추려 재시도 예산을 주자\n같은 10K면 **어려운 문제 위주가 1.4점** 높았습니다',
    cues: [cue('이후 영향', 'DeepCoder는 KodCode를 too easy한 사례로 들어 RL에서 뺐고, 경쟁 프로그래밍 RL의 주력은 되지 못했습니다')],
    foot: foot(pp('kod') + ' Table 3 · Limitations · ' + ref('KodCode/KodCode-V1 데이터셋 카드', 'https://huggingface.co/datasets/KodCode/KodCode-V1') + '(487,432행, 논문 수치와 다름). 1.4 = 39.9 − 38.5. 막대는 0부터 그림.'),
    body: flowCard([['12개 원천 · 5가지 방법으로 질문 합성', '쉬운 함수부터 알고리즘 문제까지'], ['GPT-4o가 해답과 pytest를 함께 생성', ''], ['실행 통과 + branch coverage 100%', '실패하면 최대 10회 재시도', 1], ['style converter', '447K triplet (completion 형식 168K 포함)']])
      + proof(800, '④ 통제 비교: 같은 32B에 10K씩 SFT, 고르는 방식만 다름', sv(40, 92, 920, 170, bars)
        + inner(40, 280, 920, 19, '조건: Qwen2.5-Coder-32B-Instruct, BigCodeBench-C Hard. LiveCodeBench Hard는 6.3 · 4.8 · 5.6입니다. 다른 공개 데이터와 같은 base로 비교한 실험은 없습니다', 'b5 m'))
      + tail5(768, 172, 'LiveCodeBench-Hard 성능이 제한적이고, 경쟁 수준 고난도 문제가 데이터에 적기 때문이라고 원문이 스스로 밝힙니다',
        '같은 양이면 어려운 문제 위주로 고르고, 고난도 대회 문제는 다른 데이터로 채웁니다') });
}
chg({ part: 'p4', sub: 'rStar-Coder: 변화', short: 'rStar 변화', ax: [0, 2], steps: 3,
  title: 'rStar-Coder는 입력과 출력을\n**서로 다른 방법으로** 만들었습니다',
  why: 'CodeContests · TACO의 사람 테스트는 적고 단순하며, KodCode 같은 함수 단위 데이터는 테스트가 적어도 검증됩니다. 고난도 대회 문제에는 검증된 입출력 테스트가 부족합니다',
  key: '틀린 해답들은 같은 오답으로 모이기보다 서로 다른 오답으로 갈라집니다. 그래서 여러 해답의 출력이 다수 일치하면 그 출력을 정답으로 믿을 수 있습니다',
  head: '입력과 기대 출력을 한 번에 쓰지 않고 나누면?',
  left: ['KodCode 샘플: assert에 입력과 출력을 함께 씀', code(22, 60, 640, ['assert distinct_sum([3, 1, 4, 1, 5]) == 13'], 19)
    + ln(22, 150, 640, 21, '기대 출력 13도 LLM이 계산합니다', 'b5') + ln(22, 230, 640, 21, '어려운 문제일수록 LLM이 계산한 출력이 틀림', 'b8 am')],
  op: '입력은 생성기 프로그램, 출력은 해답 16개 합의', metric: '출력 라벨 정확도', B: [12.7, '12.7% (GPT-4o 직접)'], A: [96.8, '96.8% (합의)'], keep: 'oracle 해답이 있는 전문가 문제 64개 · 같은 테스트 입력 3,150개',
  right: ['rStar-Coder 샘플', ln(22, 60, 660, 20, '<b>generate_test_input(n)</b>: ' + tex(String.raw`1 \sim 10^9`) + ' 정수 n개를 무작위로 생성', 'b5 nw')
    + ln(22, 116, 660, 20, '<b>validate_test_input</b>: ' + tex(String.raw`1 \le n \le 10^5`) + '인지 확인', 'b5 nw')
    + Hs(3, ln(22, 196, 660, 20, '<b>출력</b>: QwQ-32B 해답 16개를 실행해', 'b5') + ln(22, 236, 660, 20, '다수가 같은 출력을 내면 그 출력을 정답으로', 'b8 g'))],
  foot: foot(pp('rstar') + ' §1 · §3.2.2. 생성기 · 검증기 내용은 설명용 예시. 막대는 §4.3 Table 5 왼쪽(GPT-4o 직접 생성 대 다수 해답 합의)이고 0에서 시작.') });
{
  const bars = hbar(0, 10, 250, 520, 'GPT-4o 직접 생성', 12.7 / 100, '12.7%', SUB) + hbar(0, 80, 250, 520, '다수 해답 합의', 96.8 / 100, '96.8%', NEW, 1);
  slides.push({ part: 'p4', sub: 'rStar-Coder: 구축', short: 'rStar 구축', ax: [0, 2],
    title: 'LLM이 쓴 출력이 틀려 해답 16개 합의로 바꾸자\n라벨 정확도가 **12.7%에서 96.8%로** 올랐습니다',
    cues: [cue('이후 영향', '입력은 생성기 프로그램, 출력은 합의라는 분리가 HardTests와 X-Coder의 기본 구조가 됩니다')],
    foot: foot(pp('rstar') + ' §4.3 Table 5 왼쪽 · 오른쪽 · Appendix A.1.'),
    body: flowCard([['대회 문제 + oracle 해답 시드', ''], ['시드에서 새 문제 합성', ''], ['문제마다 생성기 · 검증기 합성', '규모 파라미터를 바꿔 입력 생성', 1], ['QwQ-32B 해답 16개의 출력 합의', '418K문제 · 해답 580K', 1]])
      + proof(800, '④ 통제 비교: 같은 입력에 붙인 출력 라벨의 정확도', sv(40, 96, 920, 140, bars)
        + inner(40, 250, 920, 19, '조건: oracle 해답이 있는 전문가 문제 64개, 테스트 입력 3,150개. 입력 생성도 같은 150K 합성 문제로 Qwen2.5-Coder-7B-Instruct를 3 epoch 학습해 비교하면 3단계 생성 44.6, GPT-4o 프롬프트 42.9입니다(LiveCodeBench)', 'b5 m'))
      + tail5(768, 172, 'GPT 자원에 크게 의존하고, 합성 문제 상당수가 상호 검증에서 무효 · 풀 수 없음으로 버려지며, 제약을 문맥으로만 암시한 문제는 아직 다루지 못합니다',
        '정답 코드가 없는 합성 문제의 기대 출력은 LLM이 직접 쓰지 말고 여러 해답의 실행 합의로 붙입니다') });
}
chg({ part: 'p4', sub: 'HardTests: 변화', short: 'HT 변화', ax: [1, 2],
  title: 'HardTests는 랜덤 입력에\n**오답을 노린 입력을** 더했습니다',
  why: 'APPS 테스트를 통과한 프로그램의 60%는 오답이고, CodeContests에서는 46%가 맞지만 너무 느린 해답입니다. TACO · CodeT는 LLM이 테스트 입력을 직접 씁니다',
  key: '테스트 입력은 LLM이 직접 쓰기보다 LLM이 쓴 프로그램으로 만들어야 유효성이 지켜지고, 이 테스트 품질이 rejection sampling과 RL 결과를 좌우합니다',
  head: '무작위 입력이 놓치는 경우를 겨냥하면?',
  left: ['TACO 샘플: LLM이 쓴 테스트 입력', ln(22, 60, 640, 21, '<b>문제</b>: 정수 n개 중 최댓값 (값 −100~100)', 'b5') + code(22, 116, 640, ['37 −12 85 4 −66 91 …', '−3 58 20 −77 14 …'].map(ns))
    + ln(22, 236, 640, 21, '"모두 음수" 같은 경우가 빠져 m = 0 오답이 통과', 'b8 am')],
  op: '오답 패턴을 노린 HackGen 입력 추가', metric: 'pass@1, 같은 4B RL', B: [36.95, '36.95 (TACO)'], A: [39.42, '39.42'], keep: '같은 약 5k 문제 · Qwen3-4B · RL 설정, LiveCodeBench-105',
  right: ['HardTests 샘플: 입력 4종', ln(22, 60, 660, 20, '① LLM이 직접 쓴 입력 10개', 'b5') + ln(22, 108, 660, 20, '② 랜덤 생성기 20회 실행', 'b5') + ln(22, 156, 660, 20, '③ 출력 범주별로 층화한 입력', 'b5')
    + ln(22, 204, 660, 20, '④ HackGen: ' + ns('−5 −2 −9') + ' (모두 음수)', 'b8 g') + ln(22, 262, 660, 20, '④가 m = 0 오답을 걸러 냄', 'b8 g')],
  foot: foot(pp('hard') + ' Introduction · §5.2 Table 3. 문제와 입력 값은 설명용 예시. 막대는 통념 반례 장과 같은 값(pass@1)이고 0에서 시작.') });
{
  slides.push({ part: 'p4', sub: 'HardTests: 구축', short: 'HT 구축', ax: [1, 2],
    title: 'LLM이 쓴 입력이 오답을 놓쳐 4종으로 바꾸자\n테스트 precision이 **평균 11.22pp** 올랐습니다',
    cues: [],
    foot: foot(pp('hard') + ' §3. precision은 초록 기준(서론 기여 목록은 11.23pp).'),
    body: cardS({ x: 120, y: 352, w: 900, h: 588, d: .2, head: '구축 파이프라인' }, sv(40, 96, 820, 460, flow(0, 0, 820, [['26.6K문제 수집', 'Codeforces · AtCoder · Luogu 등'], ['입력 4종 생성', 'validate_input으로 무효 입력 제거'], ['oracle 최대 8개 중 2개 합의', '90% 넘게 일치 시 채택 · 25.4%는 special judge', 1]], 120)))
      + cardS({ x: 1045, y: 352, w: 755, h: 588, d: .4, cls: 'gl', head: '테스트 품질' }, stat(40, 100, 680, '+11.22pp', '기존 테스트 대비 precision 평균', true) + stat(40, 250, 680, '최대 40pp', '어려운 문제에서의 precision 차이')) });
}
/* 통념 반례 장: 같은 문제에서 테스트만 바꾼 RL */
{
  const bars = vbars([['학습 전', 38.48, 'var(--soft2)', '38.48'], ['TACO 테스트', 36.95, SUB, '36.95', 'amber'], ['HardTests', 39.42, NEW, '39.42', 'g']], 34, 34, 60, 290, 190, 230);
  slides.push({ part: 'p4', sub: 'HardTests: 통념 반례', short: 'HT 반례',
    title: '통념: 데이터셋 테스트면 RL 보상으로 충분 →\n같은 5k 문제에서 **TACO 테스트는 pass@1을 낮춥니다**',
    cues: [],
    foot: foot(pp('hard') + ' §5.1 · §5.2 Table 3 · §6. 1.53 = 38.48 − 36.95. 세로축은 34에서 자름.'),
    body: cardS({ x: 120, y: 352, w: 1000, h: 400, d: .2, cls: 'gl', head: '④ 통제 비교: 같은 문제 · 같은 설정, 테스트만 다름' }, sv(40, 70, 920, 300, bars))
      + cardS({ x: 1140, y: 352, w: 660, h: 400, d: .35, head: '조건과 단서' }, inner(36, 88, 588, 19, '<b>모델</b>: Qwen3-4B RL, 100 step 안의 최고 checkpoint', 'b5') + inner(36, 134, 588, 19, '<b>문제</b>: HardTests와 TACO에 모두 있는 약 5k 문제', 'b5')
        + inner(36, 180, 588, 19, '<b>평가</b>: LiveCodeBench-105 pass@1', 'b5') + inner(36, 250, 588, 19, '모델 하나 · 105문제 · 학습 1회씩입니다. pass@10은 TACO도 56.19 → 57.14로 올라 하락은 pass@1에 한정됩니다(HardTests 64.76)', 'b5 m'))
      + tail5(768, 172, 'oracle 해답이 있어야 합니다(수집 문제의 68%만 보유). 25.4%는 special judge가 필요하고 생성 비용은 문제당 0.23 USD이며, oracle 없는 합성은 부록의 초기 아이디어에 그칩니다',
        'RL 보상으로 쓸 테스트는 데이터셋 기본값을 믿지 말고 같은 문제에서 테스트 품질부터 비교합니다') });
}
{
  const bad = sv(22, 100, 300, 230, node(60, 40, '1') + node(220, 40, '2') + node(140, 170, '3', SUB) + AR(90, 40, 188, 40, 'var(--mute)', 3) + AR(205, 67, 158, 143, 'var(--mute)', 3) + AR(122, 143, 76, 67, SUB, 3.5));
  chg({ part: 'p4', sub: 'CodeContests+: 변화', short: 'CC+ 변화', ax: [1],
    title: 'CodeContests+는 입력 변형을\n**agent가 쓴 생성기로** 바꿨습니다',
    why: 'CodeContests 생성 테스트 1.18M개 중 0.79M개(67.1%)만 validator를 통과하고, 정답 제출을 거의 다 오답 처리하는(TPR 0.1 이하, TNR 0.9 이상) 문제가 4,000개를 넘습니다',
    key: '테스트 품질이 평가 정확도를 직접 정하므로, 테스트는 실제 정답 · 오답 제출로 TPR · TNR을 재서 골라야 합니다',
    head: '기존 입력을 고치는 대신 생성기를 쓰고 검사하면?',
    left: ['CodeContests 샘플: 입력 mutation', bad + ln(350, 110, 310, 20, '원래 입력 1→2, 2→3에', 'b5') + ln(350, 150, 310, 20, '간선 3→1이 섞임', 'b5') + ln(350, 210, 310, 20, 'DAG 제약 위반', 'b8 am')],
    op: 'Generator · Validator agent가 testlib 생성기 작성', metric: 'pass@1, 같은 32B RL', B: [0.622, '0.622'], A: [0.637, '0.637 (HQ)'], keep: 'Qwen2.5-32B(cold-start SFT 뒤) · DAPO · ±1 보상 · LiveCodeBench',
    right: ['CodeContests+ 샘플', ln(22, 60, 660, 20, '<b>Generator agent</b>: testlib C++ 생성기와 실행 명령', 'b5') + code(22, 104, 660, ['gen --n 100000 --type max', 'gen --n 1 --type corner'], 18)
      + ln(22, 212, 660, 20, '<b>Validator agent</b>: 범위 · 형식 · 사이클 없음 검사', 'b5') + ln(22, 262, 660, 20, '실패 메시지를 Generator agent에 돌려 고침', 'b8 g')],
    foot: foot(pp('ccp') + ' Abstract · §4.2 · §4.4 · §4.5 Table 3. 입력과 명령은 설명용 예시. 막대는 CodeContests 대 CodeContests+ HQ이고 0에서 시작.') });
}
{
  const bars = vbars([['CodeContests', .622, 'var(--soft2)', '0.622'], ['CodeContests+ HQ', .637, NEW, '0.637', 'g']], .60, 4000, 140, 340, 200, 180);
  slides.push({ part: 'p4', sub: 'CodeContests+: 구축', short: 'CC+ 구축', ax: [1],
    title: '변형 테스트가 67.1%만 유효해 생성기로 바꾸자\n같은 32B RL에서 **0.622가 0.637로** 올랐습니다',
    cues: [cue('이후 영향', 'Generator-Validator 구조는 Klear-CodeTest와 NVIDIA Gold-Medal 파이프라인에도 나타납니다')],
    foot: foot(pp('ccp') + ' §3.2 · §4.4 · §4.5 Table 3 · §7. 본문 지표는 avg@15(응답 15개의 pass@1 평균), 표 캡션은 Pass@1. 세로축은 0.60에서 자름.'),
    body: flowCard([['원본 13,610 → 11,690문제', 'interactive · 이미지 의존 · 정답 없는 문제 제외'], ['Generator agent', 'testlib C++ 생성기 + 최소 · 최대 · 랜덤 · 코너 명령', 1], ['Validator agent', '범위 · 형식 · 그래프 성질 검사, 실패 시 되돌림', 1], ['정답 코드로 출력 부착 · 제출 1.72M건으로 측정', '10,166문제, 문제마다 정답 · 오답 10개 이상']], 760)
      + proof(900, '④ 통제 비교: 같은 32B를 DAPO로 RL, 데이터만 다름', sv(40, 90, 820, 230, bars)
        + inner(40, 318, 820, 18, '조건: Qwen2.5-32B(cold-start SFT 뒤), 통과 +1 · 실패 −1 보상, LiveCodeBench 2024-08~2025-02(Hard 0.329 → 0.340). HQ = TPR · TNR 모두 0.9 이상', 'b5 m'))
      + tail5(768, 172, '검증기가 문제의 제약 일부를 놓치는 오류는 자동으로 감독할 방법이 없어 잘못된 데이터가 조금 남고, 다중 정답 문제에서 checker를 제대로 만들지 못한 경우가 있으며, interactive 문제는 뺐습니다',
        'RL용 코드 데이터는 문제마다 잰 TPR · TNR에 0.9 이상 같은 기준을 걸어 고릅니다') });
}

/* ---------- PART 5 2026 ---------- */
mapSlide(PMAPCFG, 'p5', 5, '2026 데이터는 과제를 전부 합성하거나\n**문제를 채점 환경으로** 바꿨습니다', '2026 지도');
chg({ part: 'p5', sub: 'X-Coder: 변화', short: 'XC 변화', ax: [0, 2], steps: 3,
  title: 'X-Coder는 과제·해답·테스트를\n**모두 합성으로** 바꿨습니다',
  why: '학습 파이프라인이 희소한 실제 대회 데이터에 기대고, 기존 데이터는 이미 많이 소진되어 벤치마크 근접 중복 오염과 과적합이 우려됩니다. 희소성을 잰 수치는 원문에 없고, v3 부록 F의 직접 측정에서 실제 문제 세트의 근접 중복은 적었습니다',
  key: '해답 수보다 과제 다양성이 성능을 정하고, 합성 과제의 해답과 테스트 출력은 이중 검증으로 잡음을 줄여야 합니다',
  head: '실제 대회 문제 없이 학습 데이터를 만들면?',
  left: ['CodeContests+: 실제 문제 + agent 테스트', ln(22, 60, 640, 21, '<b>문제</b>: 대회 사이트의 기출 문제', 'b5') + ln(22, 120, 640, 21, '<b>테스트</b>: agent가 쓴 생성기의 입력 + 정답 코드 출력', 'b5')
    + ln(22, 210, 640, 21, '실제 문제는 희소하고 벤치마크와 근접 중복 위험이 있음', 'b8 am')],
  op: '과제 · 해답 · 테스트를 전부 합성', metric: 'LiveCodeBench v5, 같은 7B SFT', B: [53.6, '53.6 (실제 문제)'], A: [60.3, '60.3 (200k×1)'], keep: 'Qwen2.5-Coder-7B-Instruct, 원문이 토큰 수를 맞춤',
  right: ['X-Coder 샘플: 합성 과제', ln(22, 60, 660, 20, '<b>feature</b>: 구간 합 · 이분 탐색', 'b5')
    + Hs(3, ln(22, 116, 660, 20, '<b>시나리오 → 과제</b>: 창고 재고를 구간별로 질의하는 문제', 'b5')
      + ln(22, 172, 660, 20, '<b>해답 · 테스트</b>: 추론 모델이 생성', 'b5') + ln(22, 240, 660, 20, '이중 검증으로 해답과 테스트 출력의 잡음을 줄임', 'b8 g'))],
  foot: foot(pp('xc') + ' Abstract · §1 · §4.2 Table 2 · §6. feature와 과제는 설명용 예시. Before 막대는 CodeContests+가 아니라 실제 대회 문제를 증류한 OpenCodeReasoning(28k×26)이고, X-Coder 25k×8은 52.5. 막대는 0에서 시작.') });
{
  const bars = hbar(0, 0, 200, 380, '검증 전 해답', 47.0 / 60, '47.0', 'var(--soft2)') + hbar(0, 62, 200, 380, '이중 검증 후', 53.4 / 60, '53.4', NEW, 1);
  slides.push({ part: 'p5', sub: 'X-Coder: 구축', short: 'XC 구축', ax: [0, 2],
    title: '합성 해답과 출력에 잡음이 있어 이중 검증을 넣자\n같은 64k 과제에서 **47.0이 53.4로** 올랐습니다',
    cues: [cue('공개본 주의', 'RL 다운로드에는 비교용 실제 데이터(codeforces · taco · leetcode · klear_code)도 함께 들어 있습니다')],
    foot: foot(pp('xc') + ' §6 Table 5 · Table 1 · ' + ref('X-Coder GitHub', 'https://github.com/JieWu02/X-Coder') + '(공개 SFT 파일 376K는 논문 주 실험 규모가 아님). 6.4 = 53.4 − 47.0. 67.5%는 avg@8. 막대는 0부터 그림.'),
    body: cardS({ x: 120, y: 352, w: 900, h: 588, d: .2, head: '구축 파이프라인' }, sv(40, 92, 820, 480, flow(0, 0, 820, [['코드 지시 데이터에서 feature 추출', ''], ['feature를 넓이 · 깊이로 진화해 트리로 묶음', ''], ['부분 트리를 샘플링해 시나리오 · 과제 생성', '', 1], ['추론 모델이 해답 · 테스트 생성', ''], ['이중 검증', '해답과 테스트 출력의 잡음 감소', 1]], 96)))
      + cardS({ x: 1045, y: 352, w: 755, h: 588, d: .4, cls: 'gl', head: '이중 검증 효과와 결과' }, inner(40, 86, 680, 18, 'Qwen2.5-Coder-7B-Instruct SFT, LiveCodeBench v5', 'b5 m') + sv(40, 130, 680, 110, bars)
        + stat(40, 280, 680, 'SFT 200K · RL 40K', '논문 Table 1의 학습 데이터', true) + stat(40, 420, 680, '67.5% · 63.4%', 'X-Coder-14B LiveCodeBench v5 · v6, base 대비 40점 넘게 상승')) });
}
/* 통념 반례 장: 과제 수를 늘린 합성 데이터가 실제 문제 증류 데이터보다 높다 */
{
  const bars = vbars([['OpenCodeReasoning 28k×26', 53.6, 'var(--soft2)', '53.6'], ['X-Coder 25k×8', 52.5, 'var(--soft2)', '52.5'], ['X-Coder 200k×1', 60.3, NEW, '60.3', 'g']], 45, 13, 20, 310, 220, 230);
  slides.push({ part: 'p5', sub: 'X-Coder: 통념 반례', short: 'XC 반례',
    title: '통념: 실제 대회 문제가 합성보다 낫다 →\n과제를 200k로 늘리면 **합성이 6.7점 높습니다**',
    cues: [],
    foot: foot(pp('xc') + ' §4.2 Table 2 · Fig. 3 · Limitations · §6. 6.7 = 60.3 − 53.6. 세로축은 45에서 자름.'),
    body: cardS({ x: 120, y: 352, w: 1000, h: 400, d: .2, cls: 'gl', head: '④ 통제 비교: 같은 7B SFT, 원문이 토큰 수를 맞춘 비교' }, sv(40, 70, 920, 300, bars))
      + cardS({ x: 1140, y: 352, w: 660, h: 400, d: .35, head: '조건과 단서' }, inner(36, 88, 588, 19, '<b>모델</b>: Qwen2.5-Coder-7B-Instruct SFT', 'b5') + inner(36, 134, 588, 19, '<b>평가</b>: LiveCodeBench v5 Avg. Pass@1', 'b5')
        + inner(36, 200, 588, 19, '과제 25k에 해답 8개씩이면 52.5로 OpenCodeReasoning보다 낮습니다. 같은 compute에서 64k×1 > 16k×4 > 8k×8 순서이고 수치는 그림에만 있습니다', 'b5 m') + inner(36, 316, 588, 19, 'seed feature와 교사 모델은 실제 데이터에 기댑니다', 'b5 m'))
      + tail5(768, 172, '결정론적 필터 전 사람 감사에서 golden 해답과 투표 라벨에 12.7% 잔여 오류가 있고, 교사 오류가 서로 상관되면 합의를 통과합니다. RL에서는 잘못된 라벨이 보상을 직접 바꾸고, 200k 검증에 CoT 1.6M개와 실행 24M회가 듭니다',
        '합성 데이터 예산은 과제당 해답 수보다 서로 다른 과제 수를 늘리는 데 씁니다') });
}
chg({ part: 'p5', sub: 'NVIDIA Gold-Medal: 변화', short: 'NV 변화', ax: [0, 4],
  title: 'NVIDIA는 문제를 부분 점수가 되는\n**실행 환경으로** 바꿨습니다',
  why: '금메달 시스템은 비공개이거나 특화 모델에 기대거나 데이터 · post-training · 규모 · 추론 compute를 한꺼번에 바꿔, 어떤 구성 요소가 기여했는지 분리하기 어렵습니다. 원문은 앞 공개 데이터의 한계는 밝히지 않습니다',
  key: '원문은 한 문장 통찰로 쓰지 않습니다. 방법에서 읽으면, 참조 해답과 생성 해답에 일관된 판정을 내는 실행 환경만 학습에 남겨야 합니다',
  head: '문제 한 건을 IOI식 채점 환경으로 표준화하면?',
  left: ['OpenCodeReasoning 샘플: 문제 + 입출력 테스트', ln(22, 60, 640, 21, '<b>문제</b> · <b>R1 trace</b> · <b>입출력 테스트</b>', 'b5') + ln(22, 130, 640, 21, '모든 테스트를 통과해야 1점', 'b5')
    + ln(22, 210, 640, 21, 'IOI는 subtask마다 부분 점수를 줍니다', 'b5 m')],
  op: 'subtask 채점이 되는 실행 환경으로 표준화',
  right: ['NVIDIA 환경 샘플', ln(22, 60, 660, 20, '<b>문제 · 제약</b>', 'b5') + ln(22, 108, 660, 20, '<b>테스트</b>: subtask 1 (작은 n) 20점 · subtask 2 (전체) 80점', 'b8 g')
    + ln(22, 156, 660, 20, '<b>보조 파일</b>: checker · grader', 'b5') + ln(22, 204, 660, 20, '<b>참조 해답</b>: 알려진 정답과 오답', 'b5')
    + ln(22, 264, 660, 20, '정답과 오답이 기대 점수를 받는지 확인', 'b8 g')],
  foot: foot(pp('nv') + ' §1 · §2.1 · §3.1. subtask 배점과 보조 파일은 설명용 예시.') });
{
  const bars = vbars([['SFT 없이', 24.9, SUB, '24.9', 'amber'], ['SFT 1 epoch', 43.0, 'var(--soft2)', '43.0'], ['SFT 2 epoch', 47.1, 'var(--soft2)', '47.1'], ['SFT 3 epoch', 48.7, NEW, '48.7', 'g']], 0, 2.8, 20, 230, 150, 170);
  slides.push({ part: 'p5', sub: 'NVIDIA Gold-Medal: 구축', short: 'NV 구축', ax: [0, 4],
    title: '어느 단계가 기여했는지 몰라 단계별로 재 보니\nIOI 점수는 **주로 SFT에서** 올랐습니다',
    cues: [],
    foot: foot(pp('nv') + ' §4.3 · §4.4 Fig. 7b · §5.2 Table 2 · Limitations. RL 이득 1.8 = 48.5 − 46.7. 막대는 0부터 그림.'),
    body: flowCard([['22,000문제 표준화', '16개 대회 계열 + 온라인 · SFT trace 1.2M'], ['정답 · 오답 기대 점수 확인', 'gpt-oss-120b 해답으로 서술 결함 · 누락 파일 검출'], ['실행 가능한 테스트를 갖춘 4,000문제', ''], ['순차 평가 300초 초과 제외 → 3,219', 'RL 코퍼스 (train 2,847 · val 372)', 1]])
      + proof(800, '④ 통제 비교: RL 시작점만 다름, 30 step 뒤 IOI 2025 Score@1', sv(40, 80, 920, 220, bars)
        + inner(40, 300, 920, 18, '조건: Nemotron-3-Nano-CC, base 21.7. 전체 경로는 21.7 → SFT 46.7 → RL 48.5. 교사 비교: Ultra-CC를 GLM-5.2 trace로 학습하면 59.4, DeepSeek-V4-Flash trace면 50.7', 'b5 m'))
      + tail5(768, 172, '긴 trajectory와 희소한 상대 보상이 RL 이득의 크기와 안정성을 제한할 수 있다고 원문이 설명합니다. 코퍼스는 제3자 재배포 제한으로 공개하지 않고, Ultra-CC는 compute 부족으로 RL하지 못했으며, 경쟁 프로그래밍 밖으로 일반화되지 않을 수 있습니다',
        '적은 고난도 문제로 RL하기 전에 강한 교사 trace로 SFT부터 합니다') });
}

/* ---------- PART 6 정리 ---------- */
{
  const bx = (x, y, t, s, on) => B(x, y, 270, 100, on ? NEW : 'var(--soft2)', on ? 'var(--gs)' : 'var(--soft)', 10) + T(x + 135, y + 42, t, { z: 21, b: 800, c: on ? 'g' : 'ink' }) + T(x + 135, y + 74, s, { z: 18, b: 500, c: 'mute' });
  const X = [0, 332, 664, 996, 1328];
  let s = bx(X[0], 10, '문제 서술', '제약 · 입출력 형식') + bx(X[1], 10, '입력 생성기', 'LLM이 쓴 프로그램', 1) + bx(X[2], 10, '입력 후보', '최소 · 최대 · 랜덤 · hack')
    + bx(X[3], 10, '검증기', 'LLM이 쓴 프로그램', 1) + bx(X[4], 10, '유효 입력', '제약을 지킨 입력만');
  s += [0, 1, 2, 3].map((i) => AR(X[i] + 272, 60, X[i + 1] - 2, 60, 'var(--mute)', 2.5)).join('');
  s += T(X[1], 146, '생성기와 검증기를 두는 데이터: rStar-Coder · HardTests · CodeContests+', { a: 'start', z: 18, b: 600, c: 'mute' });
  s += AR(X[4] + 135, 112, X[4] + 135, 214, 'var(--mute)', 2.5) + L(X[2], 216, X[4] + 270, 216, 'stroke:var(--mute);stroke-width:2');
  s += T(X[2], 200, '기대 출력: 셋 중 하나', { a: 'start', z: 18, b: 700, c: 'mute' });
  s += bx(X[2], 240, '정답 코드 실행', 'CodeContests+') + bx(X[3], 240, '정답 코드 여러 개 합의', 'HardTests: oracle 2개') + bx(X[4], 240, 'LLM 해답 다수결', 'rStar-Coder: 해답 16개', 1);
  s += [2, 3, 4].map((i) => L(X[i] + 135, 342, X[i] + 135, 372, 'stroke:var(--mute);stroke-width:2')).join('') + L(280, 372, X[4] + 135, 372, 'stroke:var(--mute);stroke-width:2') + AR(280, 372, 280, 342, 'var(--mute)', 2.5)
    + B(0, 240, 560, 100, NEW, 'var(--gs)', 10) + T(280, 282, '테스트 = (유효 입력, 기대 출력)', { z: 21, b: 800, c: 'g' }) + T(280, 314, '실제 정답 · 오답 제출로 TPR · TNR 측정', { z: 18, b: 500, c: 'mute' });
  slides.push({ part: 'p6', sub: '표준 테스트 합성 구조', short: '표준 구조',
    title: '2025년 이후 테스트는 입력을 프로그램으로 만들고\n**출력은 정답 코드나 합의로** 붙입니다',
    cues: [cue('왜 프로그램인가', 'LLM이 값을 직접 쓰면 큰 입력을 못 만들고 제약을 깨며, 출력 값도 자주 틀립니다')],
    body: cardS({ x: 120, y: 352, w: 1680, h: 588, d: .2, cls: 'gl', head: '테스트 한 건은 어떻게 만들어지나?' }, sv(40, 100, 1600, 440, s)) });
}
{
  const H = ['데이터', '연도', '갈래', '깊게 판 축', '원천', '규모'];
  const cols = [300, 90, 160, 190, 450, 450];
  const A = [H, ['CodeContests', '2022', '출발점', '출처 · 테스트', '대회 사이트 5곳', '13,610문제'], ['TACO', '2023', '출발점', '출처', '대회 문제 + 라벨', '학습 25,433문제, 해답 최대 1.55M'],
    ['OpenCodeReasoning', '2025', 'SFT', 'trace · 출처', 'TACO · APPS · CodeContests · Codeforces', '28,319문제, 735,255샘플'], ['X-Coder', '2026', '합성', '출처 · 라벨', '전부 합성 (feature 진화)', 'SFT 200K · RL 40K'], ['NVIDIA Gold-Medal', '2026', '환경', '출처 · RL', '16개 대회 계열 + 온라인 플랫폼', '22,000문제, RL 3,219 (비공개)']];
  slides.push({ part: 'p6', sub: '요약표 ① 출발점 · SFT · 2026', short: '요약 ①', cues: [],
    title: '문제를 모으던 데이터는 2026년에\n**전부 합성과 실행 환경으로** 갈렸습니다',
    body: table(120, 352, cols, A, 76, 20, (i, j) => j === 3 && i > 0, .2) });
  const Bt = [H, ['AceCoder', '2025', '테스트 합성', '테스트 · RL', 'Magicoder · StackPyFunction seed', '87,149문제, 테스트 1.38M'], ['KodCode', '2025', '테스트 합성', '출처 · 테스트', '12개 원천 · 5가지 합성 방법', '447K triplet'],
    ['rStar-Coder', '2025', '테스트 합성', '출처 · 라벨', '대회 문제 시드 + 합성 문제', '418K문제, 해답 580K'], ['HardTests', '2025', '테스트 합성', '테스트 · 라벨', 'Codeforces · AtCoder · Luogu 등 5곳', '26.6K문제'], ['CodeContests+', '2025', '테스트 합성', '테스트', 'CodeContests', '11,690문제']];
  slides.push({ part: 'p6', sub: '요약표 ② 테스트 합성', short: '요약 ②', cues: [],
    title: '테스트 합성 갈래는 proxy 필터에서\n**생성기·검증기와 출력 합의로** 옮겨 갔습니다',
    body: table(120, 352, cols, Bt, 76, 20, (i, j) => j === 3 && i > 0, .2) });
}
{
  const R = [['AceCoder', 10107], ['KlearReasoner Code', 6272], ['SYNTHETIC-2', 3000], ['Llama-Nemotron', 2006]];
  const rb = R.map((r, i) => hbar(0, 20 + i * 90, 270, 470, r[0], r[1] / 10107, n0(r[1]), i === 0 ? NEW : 'var(--soft2)', i === 0)).join('');
  slides.push({ part: 'p6', sub: '2026년 12월 채택 ① Olmo 3', short: '채택 Olmo',
    title: 'Olmo 3 Think RL 7B는 코드 RLVR 21,385개 중\n**AceCoder를 10,107개** 씁니다',
    cues: [],
    foot: foot(ref('Dolci-Think-RL-7B 데이터셋 카드', 'https://huggingface.co/datasets/allenai/Dolci-Think-RL-7B') + '(Olmo 3, arXiv:2512.13961). AceCoder 몫 10,107 / 21,385 = 47.3%. Llama-Nemotron = ' + ref('Llama-Nemotron Post-Training Dataset', 'https://huggingface.co/datasets/nvidia/Llama-Nemotron-Post-Training-Dataset') + '.'),
    body: cardS({ x: 120, y: 352, w: 560, h: 588, d: .2, head: 'Code RLVR 혼합' }, stat(40, 110, 480, '21,385', '코드 RLVR prompt 수', true))
      + cardS({ x: 705, y: 352, w: 1095, h: 588, d: .4, cls: 'gl', head: '원천별 prompt 수' }, sv(40, 100, 1010, 420, rb)) });
}
{
  const C = [['Nemotron 3 Nano · 2025-12', '22K', 'RL 과제', 'OpenCodeReasoning 문제에서 unit test를 50개로 제한', 'SFT: 같은 prompt에 DeepSeek-R1-0528 응답'],
    ['Nemotron-Cascade 2 · 2026-03', '3.5K', 'Code RL prompt', 'Nemotron-Cascade coding corpus에서 GPT-OSS-120B가 8번 모두 푼 prompt 제외', '보상: 엄격한 이진 보상'],
    ['Nemotron-3-Nano-CC · 2026-09', '3,219', 'RL 문제 (코퍼스 비공개)', '22,000문제 환경 중 300초 안에 평가되는 문제', 'SFT: DeepSeek-V4-Flash trace 1.2M']];
  slides.push({ part: 'p6', sub: '2026년 12월 채택 ② NVIDIA', short: '채택 NVIDIA',
    title: 'NVIDIA 계열의 코드 RL 문제 수는\n22K에서 **3.5K와 3,219로** 줄었습니다',
    cues: [cue('비공개 모델', 'recipe를 공개하지 않은 모델의 코드 데이터 구성은 이 장에 넣지 않았습니다')],
    foot: foot('Nemotron 3 Nano, 2025, arXiv:2512.20848 · Nemotron-Cascade 2, 2026, arXiv:2603.19220 · ' + pp('nv') + '.'),
    body: C.map((c, i) => cardS({ x: 120 + i * 570, y: 352, w: 540, h: 588, d: .2 + i * .12, cls: i ? 'gl' : '', head: c[0] },
      stat(30, 96, 480, c[1], c[2], i > 0) + '<div class="abs" style="left:30px;right:30px;top:250px;border-top:1.5px solid var(--line)"></div>'
      + inner(30, 274, 480, 20, c[3], 'b5') + inner(30, 420, 480, 20, c[4], 'b5 m'))).join('') });
}
{
  let x = 0; const parts = [['TACO-Verified', 7.5, NEW, '약 7.5K', 'g'], ['SYNTHETIC-1', 16, 'var(--soft2)', '16K'], ['LiveCodeBench', .6, SUB, '600', 'amber']];
  const stk = parts.map((p, i) => { const w = 900 * p[1] / 24.1, s = '<rect x="' + x.toFixed(1) + '" y="40" width="' + Math.max(8, w - 3).toFixed(1) + '" height="56" rx="6" style="fill:' + p[2] + '"/>'
    + T(i === 2 ? 900 : x, 132 + (i === 2 ? 34 : 0), p[0] + ' ' + p[3], { a: i === 2 ? 'end' : 'start', z: 19, b: 700, c: p[4] || 'ink' }); x += w; return s; }).join('');
  slides.push({ part: 'p6', sub: '2026년 12월 채택 ③ DeepCoder · OpenThoughts3', short: '채택 기타',
    title: 'DeepCoder는 쉬운 세트를 빼고 24K로 RL했고\n**OpenThoughts3는 코드 250K를** 증류했습니다',
    cues: [cue('OpenThoughts', 'OpenThoughts의 파이프라인 실험은 Math deck에서 다뤘습니다')],
    foot: foot('DeepCoder: ' + ref('Together AI 블로그', 'https://together.ai/blog/deepcoder') + '(arXiv 없음), 24K는 블로그의 필터 후 수치이고 세 원천 값은 반올림. OpenThoughts: Data Recipes for Reasoning Models, 2025, arXiv:2506.04178.'),
    body: cardS({ x: 120, y: 352, w: 1000, h: 588, d: .2, head: 'DeepCoder-14B RL 데이터 24K' }, sv(40, 96, 920, 200, stk)
        + inner(40, 340, 920, 20, '<b>제외</b>: KodCode · LeetCode는 too easy한 사례로 들어 뺌', 'b5') + inner(40, 400, 920, 20, 'TACO-Verified = 정답 코드가 모든 테스트를 통과하는 TACO 문제', 'b5 m'))
      + cardS({ x: 1145, y: 352, w: 655, h: 588, d: .4, cls: 'gl', head: 'OpenThoughts3 코드' }, stat(40, 100, 580, '250K', 'OpenThoughts3-1.2M 중 코드 샘플', true)
        + inner(40, 270, 580, 20, '<b>질문</b>: StackExchange CodeGolf + OpenCodeReasoning', 'b5') + inner(40, 350, 580, 20, '<b>응답</b>: QwQ-32B, 질문당 16개', 'b5')) });
}
/* 남은 문제 */
{
  const ev = hbar(0, 20, 170, 360, '진화 전', 1, '43.80', 'var(--soft2)') + hbar(0, 100, 170, 360, '진화 후', 31.22 / 43.80, '31.22', NEW, 1);
  slides.push({ part: 'p6', sub: '남은 문제 ① 오답을 잡는 테스트', short: '남은 문제: 테스트',
    title: '테스트 쪽 과제는 오답을 잡는 테스트를\n**공개 데이터로 만드는 것입니다**',
    cues: [],
    foot: foot('Robust Code RL via Faulty-Code-Driven Test case Synthesis and Dense Reward Shaping, 2026, arXiv:2608.24135 · EvolveCoder: Evolving Test Cases via Adversarial Verification for Code Reinforcement Learning, 2026, arXiv:2603.12698.'),
    body: cardS({ x: 120, y: 352, w: 825, h: 500, d: .2, head: 'RobustTests: 정답에 가까운 오답에서 출발' }, sv(40, 92, 745, 280, flow(0, 0, 745, [['near-correct 오답 코드', ''], ['오답을 드러내는 테스트 생성', 'validator agent로 무효 · 중복 제거', 1], ['CodeContests+ 보강판 공개', 'sid6/RobustTests']], 96)) + stat(40, 384, 745, '+3%p', 'Qwen3-32B RL, LiveCodeBench', true))
      + cardS({ x: 970, y: 352, w: 830, h: 500, d: .4, cls: 'gl', head: 'EvolveCoder-22k: 테스트를 적대적으로 진화' }, inner(40, 88, 750, 19, '후보 해답의 pass@1 (낮을수록 테스트가 엄격)', 'b5 m') + sv(40, 130, 750, 180, ev) + stat(40, 330, 750, '+4.2', 'Qwen3-4B RL, 벤치마크 4개 평균', true))
      + inner(120, 876, 1680, 19, '테스트 대신 reward model로 보상을 주는 CodeScaler(arXiv:2602.17684)는 데이터가 아니라 verifier라 이 deck에서 다루지 않습니다', 'b5 m') });
}
{
  const st = B(0, 40, 520, 96, 'var(--soft2)', 'var(--soft)', 10) + T(260, 80, '1단계: 대규모 균일 분포', { z: 20, b: 800 }) + T(260, 112, 'prompt당 rollout 8', { z: 18, b: 500, c: 'mute' })
    + AR(522, 88, 590, 88, 'var(--mute)', 3) + B(592, 40, 150, 96, NEW, 'var(--gs)', 10) + T(667, 80, '2단계', { z: 20, b: 800, c: 'g' }) + T(667, 112, '소수 고난도', { z: 18, b: 500, c: 'mute' })
    + T(667, 166, 'rollout 64', { z: 20, b: 800, c: 'g' });
  slides.push({ part: 'p6', sub: '남은 문제 ② 적은 고난도 문제', short: '남은 문제: 난도',
    title: 'RL 쪽 과제는 많은 문제가 아니라\n**적은 고난도 문제를 고르는 법입니다**',
    cues: [],
    foot: foot('Scaling Data Difficulty: Improving Coding Models via RL on Fresh and Challenging Problems, 2026, arXiv:2603.07779 · DRIVE: Data Curation Best Practices for RLVR in Competitive Code Generation, 2025, arXiv:2511.06307.'),
    body: cardS({ x: 120, y: 352, w: 825, h: 500, d: .2, head: 'MicroCoder: 최신 · 고난도 실제 문제' }, inner(40, 92, 745, 20, '수만 개의 실제 대회 문제를 다섯 가중 차원의 난이도 지표로 골라 쉬운 문제를 뺌', 'b5') + stat(40, 220, 745, '3배', '같은 크기의 기존 데이터 대비 300 step 안의 향상폭', true))
      + cardS({ x: 970, y: 352, w: 830, h: 500, d: .4, cls: 'gl', head: 'DRIVE: 고난도 소수에 rollout 예산을 몰아줌' }, sv(40, 100, 750, 220, st) + inner(40, 330, 750, 20, '어려운 문제를 학습 내내 유지하는 hard-focus curriculum', 'b5'))
      + inner(120, 876, 1680, 19, 'Nemotron-Cascade 2의 Code RL 3.5K prompt도 같은 방향입니다', 'b5 m') });
}

/* ---------- 마무리 ---------- */
slides.push({ part: 'end', plain: true, title: '마무리', short: '마무리', cues: [],
  body: el({ cls: 'end-t' }, '끝') });

/* 데이터 장마다 오른쪽 위에 축 띠를 붙인다 */
slides.forEach((sl) => { if (sl.ax) { sl.body += axBand(sl.ax); delete sl.ax; } });

window.DECK = { parts: PARTS, slides };
