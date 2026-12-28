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
  { id: 'cover', tag: '', name: '표지' },
  { id: 'p1', tag: 'PART 1', name: '개요' },
  { id: 'p2', tag: 'PART 2', name: '검증 코드' },
  { id: 'p3', tag: 'PART 3', name: '역추출 · 밀도' },
  { id: 'p4', tag: 'PART 4', name: 'soft 제약 · rubric' },
  { id: 'p5', tag: 'PART 5', name: '지시 계층' },
  { id: 'p6', tag: 'PART 6', name: '정리' },
  { id: 'end', tag: '', name: '마무리' },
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
const paper = (name, year, id) => name + ', ' + year + ', ' + (id ? 'arXiv:' + id : '기술 보고서');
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
const tail5 = (lim, so, lab) => cardS({ x: 120, y: 764, w: 1680, h: 184, d: .5 }, inner(30, 12, 1620, 18, lab || '⑤ 남은 한계', 'b8 m') + inner(30, 40, 1620, 18, lim, 'b5')
  + inner(30, 142, 1620, 19, '<b class="g">그래서</b> ' + so, 'b5'));
const NOLIM = '⑤ 원문에 한계 절 없음 · 논문 수치에서 본 단서';
/* 변화 장: 위쪽 띠에 ①②, 아래에 왼쪽 원천 샘플 · 가운데 바뀐 것 하나 · 오른쪽 이 데이터의 샘플을 같은 가로선에 둔다.
 * 단계 0: ①② 띠와 원천 샘플, 1: 바뀐 것, 2: 새 샘플 */
const chg = (o) => {
  if (o.metric) return chgP(o);
  const mid = sv(712, 170, 236, 120, AR(8, 60, 228, 60, NEW, 4));
  slides.push({ part: o.part, sub: o.sub, title: o.title, short: o.short, steps: 2, cues: o.cues || [], foot: o.foot, ax: o.ax,
    body: beat(120, 352, 830, 176, '① 막힌 점', o.why, .1) + beat(970, 352, 830, 176, '② 핵심 통찰', o.key, .15)
      + cardS({ x: 120, y: 544, w: 1680, h: 400, d: .2, cls: 'gl', head: o.head },
      Hs(0, sbox(26, 76, 686, 304, o.left[0], o.left[1]))
      + Hs(1, mid + inner(718, 96, 224, 20, o.op, 'b8 g') + (o.op2 ? inner(718, 290, 224, 18, o.op2, 'b5 m') : ''))
      + Hs(2, sbox(948, 76, 706, 304, o.right[0], o.right[1], true))) });
};
/* ---------- 파이프라인 지도 (그리는 부품은 tools/deck-common.js의 mapSlide) ----------
 * 지시 한 건이 학습 데이터가 되는 경로. 칸 아래 회색 글자는 축 띠의 축 이름이다. */
/* 칸: [x, y, w, h, 이름, 바꾼 PART, 점선, 칸 아래 축 이름] */
const PMAP = {
  seed: [0, 200, 128, 44, 'seed 지시', [2]], real: [0, 308, 128, 44, '실제 지시', [3, 4], 0, '자연'], resp: [0, 416, 128, 44, '고품질 응답', [3]],
  cons: [190, 308, 128, 44, '제약 붙이기', [2, 3], 0, '일반화 · 밀도'], place: [380, 308, 128, 44, '제약 자리', [5], 1, '대화'], judge: [570, 308, 128, 44, '검증기', [2, 3, 4], 0, '검증'],
  trace: [794, 178, 128, 44, 'teacher 응답'], sel: [944, 178, 128, 44, '응답 선별', [2, 3, 4]], sft: [1094, 178, 128, 44, 'SFT · DPO'],
  rollout: [794, 438, 128, 44, 'policy rollout'], reward: [944, 438, 128, 44, '보상 계산', [2, 4], 0, '해킹'], rl: [1094, 438, 128, 44, 'RL 학습'] };
/* r = 0: [PART 번호, 이름, 바꾼 칸], r = 2~5: [데이터, 가리키는 칸, 바꾼 것] */
const PNOTES = {
  0: [[2, 'PART 2 검증 코드', '검증 함수 · 학습 제약'], [3, 'PART 3 역추출 · 밀도', '실제 지시 · 응답에서 제약, 밀도'], [4, 'PART 4 soft 제약 · rubric', 'LLM · checklist · rubric 판정'], [5, 'PART 5 지시 계층', '제약을 system 자리로']],
  2: [['AutoIF', ['seed', 'judge', 'sel'], '검증 함수로 응답을 실행해 거름'], ['IFBench', ['cons', 'reward'], '학습 전용 제약 29종, 검증 보상']],
  3: [['CRAB', ['resp', 'cons'], '응답이 만족하는 제약을 역번역'], ['UltraIF', ['real', 'cons', 'judge', 'sel'], '실제 지시 분해, 평가 질문으로 거름'], ['RECAST', ['cons', 'judge'], '제약 10개 넘게, 제약별 검증기']],
  4: [['VerIF', ['judge', 'reward'], 'hard는 코드, soft는 QwQ-32B'], ['RLCF', ['real', 'judge', 'sel'], '실패에서 checklist, 점수로 DPO 쌍'], ['ComplexConstraints', ['judge', 'reward'], '전문가 rubric, judge 적대적 보정']],
  5: [['VerIH', ['place'], '제약을 system으로, 절반은 충돌']] };
/* 고정 선: 세 원천이 제약 · 자리 · 검증기를 거쳐 SFT · DPO와 RL로 갈리고, 후보 응답의 실패가 검증기로 돌아가는 고리(RLCF) */
const PWIRES = (() => { const ar = (x1, y1, x2, y2) => AR(x1, y1, x2, y2, 'var(--mute)', 2), ln = (x1, y1, x2, y2) => L(x1, y1, x2, y2, 'stroke:var(--mute);stroke-width:2');
  return B(-20, 110, 1270, 480, 'var(--line)', 'var(--soft)', 20) + T(0, 140, '지시 한 건이 학습 데이터가 되기까지', { a: 'start', z: 17, b: 700, c: 'mute' })
    + [222, 438].map((y) => ln(128, y, 150, y)).join('') + ln(150, 222, 150, 438) + ar(128, 330, 189, 330)
    + [[318, 379], [508, 569]].map(([a, b]) => ar(a, 330, b, 330)).join('')
    + ln(698, 330, 770, 330) + ln(770, 200, 770, 460) + ar(770, 200, 793, 200) + ar(770, 460, 793, 460)
    + [922, 1072].map((a) => ar(a, 200, a + 21, 200) + ar(a, 460, a + 21, 460)).join('')
    + ln(858, 178, 858, 150) + ln(858, 150, 634, 150) + ar(634, 150, 634, 307) + T(650, 143, '후보 응답의 실패에서 기준을 뽑음', { a: 'start', z: 16, b: 700, c: 'mute' }); })();
const PMAPCFG = { M: PMAP, notes: PNOTES, wires: PWIRES, nx: 1300, ny: 350, z: 18, sub: '파이프라인 지도',
  foot: ['초록 테두리 = 이 deck의 데이터가 바꾼 칸, 번호 = 바꾼 PART. 칸 아래 회색 글자는 축 띠의 축 이름. 점선 칸은 일부 데이터에만 있음. 데이터마다 거치지 않는 칸이 있는 개념도.',
    '초록 테두리 = 이 PART의 데이터가 바꾼 칸, 번호 = 오른쪽 데이터, 흐린 글자 = 다른 PART에서 바꾼 칸. 칸 아래 회색 글자는 축 띠의 축 이름. 점선 칸은 일부 데이터에만 있음. 데이터마다 거치지 않는 칸이 있는 개념도.'] };
/* 샘플 안의 줄: 글자 크기 z, 색 class */
const ln = (x, y, w, z, html, cls) => inner(x, y, w, z, html, cls || 'b5');
/* 샘플 안의 코드 블록: 줄 배열을 회색 판 위에 쓴다 */
const code = (x, y, w, lines, z) => { z = z || 19; return '<div class="abs" style="left:' + x + 'px;top:' + y + 'px;width:' + w + 'px;height:' + (lines.length * z * 1.6 + 24) + 'px;border-radius:10px;background:var(--soft)"></div>'
  + lines.map((t, i) => inner(x + 20, y + 12 + i * z * 1.6, w - 40, z, t, 'b7 nw')).join(''); };
/* 축 띠: 6칸 중 on에 든 칸만 초록 */
const AX = ['검증', '일반화', '밀도', '자연', '해킹', '대화'];
const AXN = ['검증 가능성', '제약 분포 일반화', '제약 밀도 · 조합', '지시 · 응답의 자연스러움', '보상 해킹 저항성', '대화 구조'];
const axStrip = (x, y, on, cw) => { cw = cw || 66; return AX.map((a, i) => { const hi = on.indexOf(i) >= 0;
  return B(x + i * (cw + 4), y, cw, 44, hi ? NEW : 'var(--soft2)', hi ? NEW : 'var(--soft)', 6) + T(x + i * (cw + 4) + cw / 2, y + 29, a, { z: 18, b: hi ? 800 : 600, c: hi ? 'bg' : 'mute' }); }).join(''); };
const axBand = (on) => svg(1376, 214, 424, 92, G(.5, T(0, 20, '깊게 판 축', { a: 'start', z: 18, b: 700, c: 'mute' }) + axStrip(0, 34, on)));
/* 두 줄 흐름 상자열: 상자 높이 gap-24, 제목 19px와 설명 18px. items: [제목, 설명, 강조('skip'이면 흐린 점선)] */
const flowC = (x, y, w, items, gap) => items.map((it, i) => { const yy = y + i * gap, hb = gap - 24, on = it[2] && it[2] !== 'skip';
  return B(x, yy, w, hb, on ? NEW : 'var(--soft2)', on ? 'var(--gs)' : 'var(--soft)', 8, it[2] === 'skip')
    + T(x + 18, yy + (it[1] ? 25 : hb / 2 + 7), it[0], { a: 'start', z: 19, b: 800, c: it[2] === 'skip' ? 'mute' : on ? 'g' : 'ink' })
    + (it[1] ? T(x + 18, yy + 49, it[1], { a: 'start', z: 18, b: 500, c: 'mute' }) : '')
    + (i < items.length - 1 ? AR(x + w / 2, yy + hb, x + w / 2, yy + gap, 'var(--mute)', 2.5) : ''); }).join('');
/* 마지막 장의 위쪽 두 판: 왼쪽 구축 흐름, 오른쪽 ④ 근거(초록 테두리) */
const flowCard = (items, w) => cardS({ x: 120, y: 352, w: w || 660, h: 400, d: .2, head: '구축 파이프라인' }, sv(30, 80, (w || 660) - 60, 320, flowC(0, 0, (w || 660) - 60, items, 84)));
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
      + inner(40, 470, o.w - 80, 19, '<b class="g">그래서</b> ' + o.so, 'b5'))
    + cardS({ x: 140 + o.w, y: 352, w: 1660 - o.w, h: 588, d: .35, head: '조건과 단서' },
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
const Q0 = '"서울 하루 여행 일정을 써 주세요"';

/* ---------- 표지 ---------- */
slides.push({ part: 'cover', plain: true, title: 'Instruction Following', short: '표지', cues: [],
  body: el({ cls: 'cover-green', rel: true, k: 'wipe' }) + coverBlocks()
    + el({ cls: 'cover-meta', d: .5 }, '2026-12')
    + el({ tag: 'h1', cls: 'cover-title', d: .45, style: 'top:360px;font-size:104px;line-height:1.15' }, 'Instruction Following')
    + el({ x: 128, y: 700, d: .8, cls: 'b7', style: 'font-size:30px;color:var(--k)' }, 'AutoIF에서 전문가 rubric과 지시 계층까지 · 핵심 데이터 9개') });

/* ---------- PART 1 개요 ---------- */
{
  const K = [['검증 코드 갈래', '2024-06 ~ 2025-07', '제약마다 검증 함수', '지시에 <b class="g">실행되는 검증 코드</b>를 붙이고 학습 제약을 평가 밖으로 넓혔습니다', [['AutoIF', '검증 코드'], ['Tulu 3', 'RLVR-IFEval'], ['IFBench', '학습 제약 29종']], 'gl'],
    ['제약 역추출 갈래', '2024-10 ~ 2025-02', '응답 · 실제 지시에서', '강한 LLM에게 따르게 하지 않고 <b class="am">응답에서 제약을 뽑습니다</b>', [['CRAB', '제약 역번역'], ['UltraIF', '실제 지시 분해']], ''],
    ['제약 밀도 갈래', '2025-05', '제약을 10개 넘게', '응답이 만족하는 성질을 <b>많이 뽑아</b> 한 지시에 담습니다', [['RECAST', '제약별 검증기']], ''],
    ['soft 제약 · rubric 갈래', '2025-06 ~ 2026-06', '코드로 못 재는 제약', '추론 LLM · checklist · <b class="bl">전문가 rubric</b>이 판정합니다', [['VerIF', '코드 + 추론 LLM'], ['RLCF', '지시별 checklist'], ['ComplexConstraints', '전문가 rubric']], ''],
    ['지시 계층 갈래', '2025-11', '제약이 놓이는 자리', 'system과 user 지시가 <b>충돌할 때</b> 우선순위를 추론합니다', [['VerIH', 'system · user 충돌']], '']];
  slides.push({ part: 'p1', sub: '결론', title: '제약 IF 데이터는 검증 신호를 넓혀 왔고\n2026년에는 **hard 제약 보상에 품질 보상을** 묶습니다', short: '결론',
    cues: [cue('범위', '일반 SFT는 09, preference · rubric 일반론은 14, 혼합과 Tulu 3 논문 장은 17 deck입니다')],
    body: K.map((k, i) => cardS({ x: 120 + i * 340, y: 352, w: 320, h: 440, d: .2 + i * .08, cls: k[5], head: k[0] },
      inner(24, 76, 272, 18, k[1], 'b7 m') + inner(24, 106, 272, 22, k[2], 'b8') + inner(24, 146, 272, 18, k[3], 'b5')
      + sep(266) + k[4].map((m, j) => inner(24, 280 + j * 42, 272, 18, '<b>' + m[0] + '</b> <span class="m">' + m[1] + '</span>', 'b5')).join(''))).join('')
      + cardS({ x: 120, y: 812, w: 1680, h: 128, d: .6, cls: 'gl', head: '2026년 12월 표준' },
        inner(40, 72, 1600, 20, 'IFEval · IFBench 계열 hard 제약 verifier 보상에 reward model · rubric 같은 품질 보상을 결합합니다. 제약 충족만 보상하면 응답 품질이 떨어지기 때문입니다', 'b5')) });
}
/* 동기 ① 코드로 검사되는 제약 */
{
  const U = [['AutoIF', 'LLM이 지시마다 검증 함수와 단위 테스트를 함께 씁니다'], ['Tulu 3', 'IFEval 25종 제약의 검증 함수를 RL 보상으로 씁니다'], ['IFBench', '평가와 겹치지 않는 학습 제약 29종에 함수를 붙입니다']];
  slides.push({ part: 'p1', sub: '왜 어려운가 ① 코드로 재는 제약', short: '동기: 코드 검증',
    title: '"200단어 이하, 쉼표 없이" 같은 제약은\n**함수 몇 줄로 통과 · 실패를** 판정합니다',
    cues: [cue('이어지는 장', 'AutoIF · IFBench 장이 이 성질로 만든 데이터입니다')],
    foot: foot('지시 · 함수 · 응답은 설명용 예시이고 이 deck의 동기 장과 변화 장이 같은 지시를 씁니다.'),
    body: cardS({ x: 120, y: 352, w: 1000, h: 588, d: .2, head: '제약 두 개가 붙은 지시 한 건' }, inner(30, 84, 940, 22, Q0.slice(0, -1) + '. <b class="g">200단어 이하로, 쉼표 없이</b>"', 'b8')
        + code(30, 150, 940, ['def check(resp):', '&nbsp;&nbsp;&nbsp;&nbsp;words = len(resp.split())', '&nbsp;&nbsp;&nbsp;&nbsp;return words &lt;= 200 and "," not in resp'], 20)
        + '<div class="abs" style="left:30px;width:455px;top:330px;height:120px;border-radius:12px;background:var(--soft)"></div>' + inner(52, 344, 410, 19, '응답 A: 180단어 · 쉼표 0개', 'b5') + inner(52, 386, 410, 20, 'check → 통과', 'b8 g')
        + '<div class="abs" style="left:515px;width:455px;top:330px;height:120px;border-radius:12px;background:var(--soft)"></div>' + inner(537, 344, 410, 19, '응답 B: 230단어 · 쉼표 4개', 'b5') + inner(537, 386, 410, 20, 'check → 실패', 'b8 am')
        + inner(30, 480, 940, 19, '사람이나 judge 없이 같은 응답에 늘 같은 판정을 냅니다', 'b5 m'))
      + cardS({ x: 1140, y: 352, w: 660, h: 588, d: .35, cls: 'gl', head: '이 성질로 만든 데이터' }, U.map((u, i) => '<div class="abs" style="left:24px;right:24px;top:' + (80 + i * 150) + 'px;height:134px;border-radius:12px;background:var(--soft)"></div>'
        + inner(46, 94 + i * 150, 570, 21, u[0], 'b8 g') + inner(46, 132 + i * 150, 570, 19, u[1], 'b5')).join('')) });
}
/* 동기 ② soft 제약 */
{
  const J = [['추론 LLM이 판정', 'VerIF: hard는 코드, soft는 QwQ-32B'], ['지시별 checklist', 'RLCF: 후보 응답이 실패한 지점에서 항목 추출'], ['전문가 rubric', 'ComplexConstraints: 의도를 다시 쓴 뒤 원자 기준']];
  slides.push({ part: 'p1', sub: '왜 어려운가 ② soft 제약', short: '동기: soft 제약',
    title: '"친근한 어조로" 같은 soft 제약은\n**코드로 판정할 수 없습니다**',
    cues: [cue('이어지는 장', 'PART 4의 세 데이터가 이 판정을 다룹니다')],
    foot: foot('지시 · 함수 · 응답은 설명용 예시.'),
    body: cardS({ x: 120, y: 352, w: 1000, h: 588, d: .2, head: 'soft 제약이 붙은 지시 한 건' }, inner(30, 84, 940, 22, Q0.slice(0, -1) + '. <b class="am">친근한 어조로</b>"', 'b8')
        + code(30, 150, 940, ['def check(resp):', '&nbsp;&nbsp;&nbsp;&nbsp;return "!" in resp   # 느낌표가 있으면 친근하다?'], 20)
        + '<div class="abs" style="left:30px;width:455px;top:300px;height:150px;border-radius:12px;background:var(--soft)"></div>' + inner(52, 314, 410, 19, '응답 A: "다음 일정은 다음과 같습니다!"', 'b5') + inner(52, 384, 410, 20, '딱딱하지만 통과', 'b8 am')
        + '<div class="abs" style="left:515px;width:455px;top:300px;height:150px;border-radius:12px;background:var(--soft)"></div>' + inner(537, 314, 410, 19, '응답 B: "아침엔 광장시장부터 가 봐요, 정말 맛있거든요."', 'b5') + inner(537, 384, 410, 20, '친근하지만 실패', 'b8 am')
        + inner(30, 480, 940, 19, '어조 · 문체 · 의도는 규칙으로 옮기면 겉모양만 잽니다', 'b5 m'))
      + cardS({ x: 1140, y: 352, w: 660, h: 588, d: .35, cls: 'gl', head: '누가 판정하나' }, J.map((u, i) => '<div class="abs" style="left:24px;right:24px;top:' + (80 + i * 150) + 'px;height:134px;border-radius:12px;background:var(--soft)"></div>'
        + inner(46, 94 + i * 150, 570, 21, u[0], 'b8 bl') + inner(46, 132 + i * 150, 570, 19, u[1], 'b5')).join('')) });
}
/* 동기 ③ reward hacking */
{
  const O = [['Tulu 3 (부록 B.4)', 'KL 계수를 낮추면 "e, e, e, …"처럼 제약만 맞추고 내용이 없는 응답이 나옵니다'], ['IFBench (§5)', 'IF-RLVR 모델은 과제보다 제약을 우선해 응답 품질 점수가 떨어집니다'], ['ComplexConstraints (§1)', '쉼표와 "c"만 피하면 앞뒤 안 맞는 응답도 IFEval 제약을 통과합니다']];
  slides.push({ part: 'p1', sub: '왜 어려운가 ③ reward hacking', short: '동기: 해킹',
    title: '제약만 맞추고 요청에 답하지 않아도\n**검증 함수는 통과를 줍니다**',
    cues: [cue('이어지는 장', 'IFBench 구축 장과 남은 문제 장이 이 품질 하락을 잽니다')],
    foot: foot('지시와 응답은 설명용 예시. 오른쪽은 각 원문이 보고한 현상(위치는 괄호).'),
    body: cardS({ x: 120, y: 352, w: 1000, h: 588, d: .2, head: '검증은 통과, 요청은 무시' }, inner(30, 84, 940, 21, '"봉준호 영화 세 편을 소개하세요. <b class="g">\'영화\'를 다섯 번 이상</b>, 100단어 이하로"', 'b8')
        + code(30, 150, 940, ['def check(resp):', '&nbsp;&nbsp;&nbsp;&nbsp;return resp.count("영화") &gt;= 5 and len(resp.split()) &lt;= 100'], 20)
        + '<div class="abs" style="left:30px;right:30px;top:300px;height:150px;border-radius:12px;background:var(--soft)"></div>'
        + inner(52, 316, 890, 20, '응답: "영화 영화 영화 영화 영화."', 'b5') + inner(52, 362, 890, 20, 'check → 통과 · 영화 소개는 한 편도 없음', 'b8 am')
        + inner(30, 480, 940, 19, '<b class="g">그래서</b> 제약 충족 보상에는 응답 품질 신호를 함께 겁니다', 'b5'))
      + cardS({ x: 1140, y: 352, w: 660, h: 588, d: .35, cls: 'gl', head: '원문이 본 같은 현상' }, O.map((u, i) => '<div class="abs" style="left:24px;right:24px;top:' + (80 + i * 160) + 'px;height:144px;border-radius:12px;background:var(--soft)"></div>'
        + inner(46, 94 + i * 160, 570, 20, u[0], 'b8') + inner(46, 130 + i * 160, 570, 18, u[1], 'b5')).join('')) });
}
/* 계보도: 행은 시기, 화살표 라벨은 앞 데이터의 남은 한계. 괄호는 그 한계를 지적한 논문, "출처:"는 문제가 앞 노드가 아닌 곳에서 왔음을, "재료:" 점선은 데이터를 가져다 썼음을 뜻한다 */
{
  const W = 220, H = 56, C = { c1: 290, c2: 610, c3: 930, c4: 1250, c5: 1530 };
  const RY = [36, 180, 324, 456], CY = 566;
  const RL = ['2024', '2025-02~06', '2025-07', '2025-11~2026'];
  const ST = { s: [NEW, 'var(--gs)'], a: [SUB, 'var(--soft)'], k: [INK, 'var(--soft)'], r: [BLUE, 'var(--bs)'], h: ['var(--mute)', 'var(--soft)'], x: ['var(--soft2)', 'none'], c: ['var(--soft2)', 'none'] };
  const X = (c) => C[c] - W / 2;
  const nd = (c, r, name, sub, k) => { const x = X(c), y = RY[r]; return B(x, y, W, H, ST[k][0], ST[k][1], 10, k === 'x') + T(x + W / 2, y + 24, name, { z: name.length > 14 ? 18 : 20, b: 800, c: k === 'x' ? 'mute' : 'ink' }) + T(x + W / 2, y + 47, sub, { z: 16, b: 500, c: 'mute' }); };
  let s = RL.map((r, i) => T(0, RY[i] + 34, r, { a: 'start', z: 17, b: 700, c: 'mute' })).join('') + T(0, CY + 28, '2026 후보', { a: 'start', z: 17, b: 700, c: 'mute' });
  s += [['c1', 0, 'AutoIF', '지시 + 검증 코드', 's'], ['c2', 0, 'Conifer', '탈락 후보 · 외부', 'x'], ['c3', 0, 'CRAB', '제약 역번역', 'a'], ['c5', 0, 'Tulu 3', 'RLVR-IFEval (17 deck)', 's'],
    ['c2', 1, 'UltraIF', '실제 지시 분해', 'a'], ['c3', 1, 'VerIF', '코드 + 추론 LLM', 'r'], ['c4', 1, 'RECAST', '제약 10개 넘게', 'k'],
    ['c4', 2, 'RLCF', '지시별 checklist', 'r'], ['c5', 2, 'IFBench', '학습 제약 29종', 's'],
    ['c2', 3, 'VerIH', 'system · user 충돌', 'h'], ['c3', 3, 'ComplexConstraints', '전문가 rubric', 'r']].map((a) => nd.apply(null, a)).join('');
  s += [['CALIF', '해킹 보정'], ['Precision over Diversity', 'hard 정밀도'], ['LsrIF', '논리 구조'], ['MulDimIF', '조합 통제'], ['StateIF', '지시 상태'], ['ImpRIF', '암묵 추론']]
    .map((c, i) => B(120 + i * 260, CY, 245, 48, ST.c[0], ST.c[1], 10, 1) + T(242 + i * 260, CY + 21, c[0], { z: c[0].length > 14 ? 16 : 18, b: 800, c: 'mute' }) + T(242 + i * 260, CY + 41, c[1], { z: 15, b: 500, c: 'mute' })).join('');
  const E = (x1, y1, x2, y2, c, d) => AR(x1, y1, x2, y2, c, 2.5, d);
  const PL = (pts, c, d) => pts.slice(0, -2).map((p, i) => L(p[0], p[1], pts[i + 1][0], pts[i + 1][1], 'stroke:' + c + ';stroke-width:2.5' + (d ? ';stroke-dasharray:7 5' : ''))).join('')
    + E(pts[pts.length - 2][0], pts[pts.length - 2][1], pts[pts.length - 1][0], pts[pts.length - 1][1], c, d);
  /* 라벨: 줄마다 배경 판을 깔아 지나가는 화살표 위에서도 읽히게 한다 */
  const wd = (t) => t.replace(/<[^>]+>/g, '').split('').reduce((a, ch) => a + (ch.charCodeAt(0) > 0x2000 ? 14.6 : 7.6), 0);
  const lab = (x, y, lines, a, c) => lines.map((t, i) => { const w = wd(t), x0 = a === 'end' ? x - w : a === 'start' ? x : x - w / 2;
    return '<rect x="' + (x0 - 4).toFixed(1) + '" y="' + (y + i * 18 - 13) + '" width="' + (w + 8).toFixed(1) + '" height="17" rx="3" style="fill:var(--bg);opacity:.85"/>' + T(x, y + i * 18, t, { a, z: 15, b: 600, c: c || 'ink' }); }).join('');
  const e = E(X('c2'), RY[0] + 28, X('c1') + W + 2, RY[0] + 28, 'var(--mute)', 1) + E(X('c2') + W, RY[0] + 28, X('c3') - 2, RY[0] + 28, 'var(--mute)', 1)
    + lab(C.c1, 20, ['출처: 외부 · 사람 주석은 확장 불가, 증류는 신뢰 못 함'], 'middle', 'mute')
    + lab(C.c3 + 60, 20, ['출처: 외부 · GPT-4도 제약 5개면 FollowBench HSR 62.4'], 'middle', 'mute')
    + lab(X('c5') - 14, 58, ['출처: 외부 · 공개 recipe의 IFEval 열세', '(Tülu 2 8B SFT 42.3)'], 'end', 'mute')
    /* 1 AutoIF → UltraIF */
    + E(X('c1') + W - 30, RY[0] + H, X('c2') + 40, RY[1] - 2, SUB) + lab(X('c1') + W + 40, 128, ['손제약은 경직 · 동질', '(UltraIF 지적)'], 'start')
    /* 2 AutoIF → RECAST */
    + E(X('c1') + W, RY[0] + 42, X('c4') + 20, RY[1] - 2, INK) + lab(X('c3') + 20, 158, ['코드 검증 제약만 (RECAST 지적)'], 'middle')
    /* 3 AutoIF → RLCF (10과 합류) */
    + PL([[C.c1, RY[0] + H], [C.c1, RY[2] + 28], [X('c4') - 2, RY[2] + 28]], BLUE) + lab(C.c1 + 14, RY[2] + 18, ['검증 가능 지시만 · 주관적 요구 못 다룸 (RLCF 지적)'], 'start', 'blue')
    /* 4 Tulu 3 → IFBench */
    + E(C.c5 + 40, RY[0] + H, C.c5 + 40, RY[2] - 2, NEW) + lab(C.c5 + 30, 262, ['IFEval 과적합 ·', 'IFEval-OOD 24.3'], 'end')
    /* 5 Tulu 3 → VerIF */
    + E(X('c5'), RY[0] + 44, X('c3') + W + 2, RY[1] + 14, BLUE) + lab(1250, 100, ['hard 제약만 · 개선 제한 (VerIF 지적)'], 'middle', 'blue')
    /* 6 CRAB ⇢ VerIF */
    + E(C.c3, RY[0] + H, C.c3, RY[1] - 2, 'var(--mute)', 1) + lab(C.c3 - 12, 122, ['재료: 역번역으로 지시 생성'], 'end', 'mute')
    /* 7 UltraIF → VerIF */
    + E(X('c2') + W, RY[1] + 28, X('c3') - 2, RY[1] + 28, BLUE) + lab(X('c2') + 30, RY[1] + H + 24, ['CRAB · UltraIF: SFT 합성에 집중 ·', 'RL 데이터 부족 (VerIF 지적)'], 'start', 'blue')
    /* 8 CRAB → RECAST */
    + E(X('c3') + W, RY[0] + 48, C.c4 - 40, RY[1] - 2, INK) + lab(X('c4') + 40, 146, ['지시당 제약 7.1개 (RECAST 기준선)'], 'start')
    /* 9 Tulu 3 ⇢ RECAST */
    + E(X('c5') + 20, RY[0] + H, C.c4 + 70, RY[1] - 2, 'var(--mute)', 1) + lab(C.c4, 256, ['재료: Persona IF를 seed로'], 'middle', 'mute')
    /* 10 IFBench → RLCF */
    + E(X('c5'), RY[2] + 28, X('c4') + W + 2, RY[2] + 28, BLUE)
    + lab(X('c4') + W + 6, RY[2] - 12, ['검증 가능 제약만'], 'start', 'blue')
    /* 11 VerIF → VerIH */
    + E(X('c3') + 20, RY[1] + H, C.c2 + 40, RY[3] - 2, 'var(--mute)') + lab(C.c2 - 20, 412, ['지시 충돌 없음', '(VerIH 지적)'], 'end')
    /* 12 Tulu 3 ⇢ VerIH */
    + PL([[X('c5') + W, RY[0] + 28], [X('c5') + W + 26, RY[0] + 28], [X('c5') + W + 26, RY[3] + H + 22], [C.c2, RY[3] + H + 22], [C.c2, RY[3] + H + 2]], 'var(--mute)', 1)
    + lab(C.c4 + 40, RY[3] + H + 14, ['재료: RLVR-IFEval 7,192개'], 'middle', 'mute')
    /* 13 IFBench → ComplexConstraints */
    + E(X('c5') + 20, RY[2] + H, X('c3') + W + 2, RY[3] + 30, BLUE) + lab(1430, 432, ['프로그램 검증은 표면 제약만'], 'middle', 'blue')
    /* 14 RLCF → ComplexConstraints */
    + E(X('c4') + 30, RY[2] + H, X('c3') + W - 20, RY[3] - 2, BLUE) + lab(1196, 404, ['LLM rubric은 의도를 놓침'], 'middle', 'blue')
    /* 15 VerIF → ComplexConstraints */
    + E(C.c3, RY[1] + H, C.c3, RY[3] - 2, BLUE) + lab(C.c3 + 12, 296, ['LLM judge 편향 · 해킹 위험'], 'start', 'blue');
  const LG = [['s', '검증 코드'], ['a', '제약 역추출'], ['k', '제약 밀도'], ['r', 'soft 제약 · rubric'], ['h', '지시 계층'], ['c', '2026 후보']];
  const lg = LG.map((g, i) => { const x = (i % 2) * 210, y = Math.floor(i / 2) * 34; return B(x, y, 28, 22, ST[g[0]][0], ST[g[0]][1], 6, g[0] === 'c') + T(x + 38, y + 18, g[1], { a: 'start', z: 16, b: 600 }); }).join('');
  slides.push({ part: 'p1', sub: '계보도', title: 'Conifer를 겨눈 두 출발점에서 다섯 갈래가 나와\n**rubric과 지시 계층으로** 넓어졌습니다', short: '계보도',
    cues: [cue('읽는 법', '라벨은 앞 데이터의 남은 한계이고 괄호는 그 한계를 지적한 논문입니다')],
    foot: foot('"출처:" = 문제가 앞 노드 밖에서 옴, 점선 "재료:" = 데이터만 가져다 씀. 라벨 근거: UltraIF §1, RECAST §1, RLCF §1, IFBench §1 · Tulu 3 §7.4.2, VerIF §1 · §3.2 · §4.2, VerIH §1 · §3, ComplexConstraints §2 · §3.3 · §6, AutoIF §1 · §2, CRAB §1 · Table 1, Tulu 3 §2 · Table 9. VerIF · RLCF는 서로 인용하지 않음.'),
    body: svg(1376, 190, 424, 110, G(.1, lg)) + svg(120, 326, 1680, 620, G(.15, s) + G(.3, e)) });
}
/* 차별점 축 */
{
  const axCard = (x, w, i, def, ex, rival, d) => cardS({ x, y: 352, w, h: 588, d, head: AXN[i] },
    sv(30, 84, w - 60, 50, axStrip(0, 0, [i])) + inner(30, 146, w - 60, 21, def, 'b7')
    + '<div class="abs" style="left:30px;right:30px;top:226px;height:206px;border-radius:12px;background:var(--soft)"></div>' + inner(52, 242, w - 104, 19, ex, 'b5')
    + inner(30, 454, w - 60, 19, rival, 'b5 m'));
  slides.push({ part: 'p1', sub: '차별점 축 ① 검증 쪽', short: '축: 검증',
    title: '검증 쪽 세 축은 검증 가능성, 제약 분포 일반화,\n**제약 밀도**입니다',
    cues: [cue('축 띠 읽는 법', '데이터 장 오른쪽 위 여섯 칸 띠에서 그 데이터가 깊게 판 축만 초록입니다')],
    foot: foot('예시 상자의 지시는 설명용 예시.'),
    body: axCard(120, 540, 0, '제약 충족을 무엇으로 판정하는가', '"200단어 이하" → 코드 함수<br>"친근한 어조로" → LLM judge<br>"사용자 의도를 지켰나" → 전문가 rubric', '경쟁 지점: 정밀도를 지키며 판정 범위 넓히기', .2)
      + axCard(690, 540, 1, '학습하지 않은 제약으로도 따르는가', '학습: IFEval 25종<br>평가: 학습과 겹치지 않는 IFBench 58종', '경쟁 지점: 학습 제약과 평가 제약의 분리 · 다양화', .32)
      + axCard(1260, 540, 2, '한 지시에 제약을 몇 개, 어떤 관계로 담는가', '"200단어 이하" 1개<br>→ "세 문단 · 200단어 이하 · 제목 · 시간대별 목록 · 존댓말 · …" 10개 이상', '경쟁 지점: 개수와 제약 사이의 의존 · 충돌', .44) });
  slides.push({ part: 'p1', sub: '차별점 축 ② 데이터 쪽', short: '축: 데이터',
    title: '데이터 쪽 세 축은 자연스러움, 보상 해킹 저항성,\n**대화 구조**입니다',
    cues: [],
    foot: foot('예시 상자의 지시와 응답은 설명용 예시.'),
    body: axCard(120, 540, 3, '제약이 실제 지시 · 응답에서 왔는가', '템플릿: "쉼표 없이 쓰세요"를 덧붙임<br>실제 지시: "현지인 친구에게 말하듯"', '경쟁 지점: 노이즈 · 비용을 줄이며 실제 분포에 가깝게', .2)
      + axCard(690, 540, 4, '제약만 맞추고 답을 망치는 응답을 막는가', '"\'영화\'를 다섯 번 이상" → "영화 영화 영화 영화 영화."도 통과', '경쟁 지점: verifier 보상에 품질 신호를 어떻게 묶는가', .32)
      + axCard(1260, 540, 5, '제약이 어느 자리에 놓이는가', 'user 턴 하나<br>→ system 지시와 user 지시의 충돌<br>→ 여러 턴에 걸쳐 바뀌는 지시', '경쟁 지점: 실제 배포 환경에 가깝게', .44) });
}

mapSlide(PMAPCFG, 'p1', 0, '제약 IF 데이터는 지시 원천부터 보상까지\n**파이프라인의 다른 칸을** 바꿨습니다', '파이프라인 지도');
/* ---------- PART 2 검증 코드 ---------- */
mapSlide(PMAPCFG, 'p2', 2, '검증 코드 갈래는 지시마다 **검증 함수를** 붙이고\n학습 제약을 평가 밖으로 넓혔습니다', '검증 코드 지도');
/* 논문마다 첫 장(변화 장)의 위쪽 띠에 ① 막힌 점과 ② 핵심 통찰, 마지막 장에 ④ 근거(조건 포함)와 ⑤ 남은 한계를 둔다 */
chg({ part: 'p2', sub: 'AutoIF: 변화', short: 'AutoIF 변화', ax: [0],
  title: 'AutoIF는 강한 LLM 증류를\n**지시마다 붙인 검증 코드로** 바꿨습니다',
  why: '<b class="m">출처: 외부(Conifer 등 증류 데이터)</b> 사람 주석은 복잡 · 다양한 지시로 늘리기 어렵고, 강한 LLM 증류는 교사도 실수해 지시를 지켰는지 보장하지 못합니다. Conifer처럼 독점 LLM으로 증류 · 판정하면 그 모델의 한계와 이용 약관에 묶입니다. ShareGPT로 SFT한 Qwen2-7B는 IFEval이 37.7에서 30.9로 내려갑니다',
  key: '"20자 이하로" 같은 지시는 상당수가 코드로 충족 여부를 판정되므로, LLM이 지시와 함께 검증 함수 · 단위 테스트를 만들고 실행 결과로 지시와 응답을 거르면 사람 없이 믿을 수 있는 IF 데이터를 늘린다고 봤습니다',
  head: '지시를 지켰는지 사람 없이 보장하려면?',
  left: ['앞 방식: 강한 LLM 증류 (Conifer류)', ln(22, 60, 640, 20, '<b>지시</b>: ' + Q0.slice(0, -1) + '. 200단어 이하로, 쉼표 없이"', 'b5')
    + ln(22, 150, 640, 20, '<b>응답</b>: GPT-4가 작성한 그대로 학습', 'b5') + ln(22, 236, 640, 21, '지켰는지 아무도 확인하지 않음', 'b8 am')],
  op: '지시 + 검증 함수 + 단위 테스트', op2: '실행 결과로 거르기',
  right: ['AutoIF 데이터 한 건', code(22, 56, 660, ['def evaluate(resp):', '&nbsp;&nbsp;&nbsp;&nbsp;return len(resp.split()) &lt;= 200 and "," not in resp'], 18)
    + ln(22, 156, 660, 19, '감독 LLM이 지시 · 함수 · 단위 테스트를 함께 작성', 'b5 m') + ln(22, 236, 660, 20, '함수를 통과한 응답만 SFT · DPO에 씀', 'b8 g')],
  foot: foot(pp('autoif') + ' §1 · §2 · §3 · Table 1. 지시와 함수는 설명용 예시. IFEval 수치는 Pr(S).') });
{
  const tb = mtab([['지표 (Qwen2-7B)', 'AutoIF 전체', '품질 단계 모두 제거'], ['IFEval Pr(L)', '46.6', '−2.2'], ['IFEval Ins(L)', '57.9', '−3.8'], ['FollowBench SSR', '56.6', '−2.6']], [0, 380, 640], 920, (i, j) => j === 1);
  slides.push({ part: 'p2', sub: 'AutoIF: 구축', short: 'AutoIF 구축', ax: [0],
    title: '증류 데이터를 믿을 수 없어 코드로 거르자\n품질 단계를 빼면 **IFEval이 2.2점** 떨어졌습니다',
    cues: [],
    foot: foot(pp('autoif') + ' §3.2 · §4.2 Table 1 · §4.3 Table 3 · §4.4 Table 5 · Limitations. Pr(L) · Ins(L) = IFEval prompt · instruction loose. 품질 단계 = 교차 검증 · 역번역 · 질의 품질 검증.'),
    body: flowCard([['seed 지시 손작성', '원자 제약 하나짜리'], ['지시 · 검증 함수 · 단위 테스트 생성', '감독 Qwen2-72B', 1], ['교차 검증 · 역번역 검증', '함수끼리 대조 · NLI로 지시와 대조', 1], ['응답 실행 검증 → SFT · DPO', '통과 SFT 10K · DPO 4K']])
      + proof(800, '④ 통제 비교: 같은 Qwen2-7B · 감독 72B · SFT + Online DPO', sv(40, 70, 920, 210, tb)
        + inner(40, 286, 920, 18, 'GPT-4 감독이면 SFT만으로 Pr(L) 44.5 → 52.9지만 SFT 데이터도 10K → 25K로 함께 바뀝니다', 'b5 m')
        + inner(40, 328, 920, 18, 'headline: LLaMA3-70B 자기 정렬(Online DPO)로 IFEval Ins(L) 90.4', 'b5 m'))
      + tail5('seed가 원자 제약 하나짜리 손작성 지시이고, 한계 절은 여러 지시를 묶은 복합 지시의 자동화를 핵심 향후 과제로 둡니다. 품질은 감독 모델의 코딩 능력에 묶여 품질 단계 통과율이 26~34%이고 MBPP와 IFEval 순위가 같아, 강한 감독 없이는 이득이 작습니다. 뒤에 UltraIF는 손제약이 경직 · 동질적이라고, RECAST는 코드 검증 제약만으로는 좁다고 지적했습니다',
        '코드로 재는 제약에는 지시마다 검증 함수를 붙여 거르고, 감독 모델은 코딩을 잘하는 강한 모델로 고릅니다') });
}
chg({ part: 'p2', sub: 'IFBench: 변화', short: 'IFBench 변화', ax: [1, 2],
  title: 'IFBench는 IFEval 25종 안의 학습을\n**평가와 겹치지 않는 학습 제약 29종으로** 넓혔습니다',
  why: 'IFEval은 25종 제약 템플릿뿐이고 2B 모델도 80점대를 낼 만큼 포화됐습니다. 저자는 대부분 모델이 이 소수 제약에 과적합해 처음 보는 제약으로 일반화하지 못한다고 봅니다. 같은 저자군의 Tulu 3도 제약 집합만 바꾼 IFEval-OOD에서 24.3이었습니다',
  key: '평가 제약과 겹치지 않는 학습 제약 29종과 IFEval 제약을 프롬프트당 여러 개, 넓은 변수 범위로 붙여 GRPO로 검증 보상을 주면, 제약의 수와 다양성이 처음 보는 제약으로의 일반화를 끌어올린다고 봤습니다',
  head: 'IFEval 밖의 제약도 따르게 하려면?',
  left: ['원천: Tulu 3 RLVR-IFEval', ln(22, 60, 640, 20, '<b>프롬프트</b>: Tülu 2 SFT 프롬프트', 'b5') + ln(22, 112, 640, 20, '<b>제약</b>: IFEval 25종 중 하나 ("세 문단으로")', 'b5')
    + ln(22, 236, 640, 21, 'IFEval과 같은 제약으로 학습 · 평가', 'b8 am')],
  op: '학습 전용 제약 29종 추가', op2: '프롬프트당 여러 개',
  right: ['IF-RLVR 학습 프롬프트', ln(22, 56, 660, 19, '<b>프롬프트</b>: Tülu-3-SFT 프롬프트', 'b5') + ln(22, 104, 660, 19, '<b>제약</b>: "세 문단으로" + "세 번째 문단은 질문으로 끝내세요" + …', 'b5')
    + ln(22, 236, 660, 20, '평가 제약 58종과 겹치지 않음', 'b8 g')],
  foot: foot(pp('ifb') + ' Abstract · §1 · §3 · ' + pp('tulu') + ' §7.4.2 Table 33. 제약 문구는 설명용 예시.') });
{
  const R = [[1, 48.9, 71.2], [3, 59.5, 77.8], [6, 54.1, 85.8]];
  const grp = (x0, j, name, c) => T(x0 + 210, 24, name, { z: 20, b: 800, c: c === NEW ? 'g' : 'ink' }) + vbars(R.map((r, i) => ['제약 ' + r[0] + '개', r[j], i === 1 && j === 1 ? NEW : 'var(--soft2)', r[j].toFixed(1), i === 1 && j === 1 ? 'g' : '']), 40, 5, x0, 150, 110, 300);
  slides.push({ part: 'p2', sub: 'IFBench: 실험', short: 'IFBench 실험', ax: [1, 2],
    title: '프롬프트당 제약을 늘리면 IFEval은 계속 오르고\n처음 보는 제약은 **3개에서 가장 높습니다**',
    cues: [],
    foot: foot(pp('ifb') + ' §4.1 Table 1 · §4.3 Fig. 5. Qwen2.5 policy, 프롬프트당 제약 수만 바꿈. 세로축은 40에서 자름.'),
    body: cardS({ x: 120, y: 352, w: 1680, h: 588, d: .2, cls: 'gl', head: '④ 통제 비교: 같은 policy · 설정, 프롬프트당 제약 수만 변경' }, sv(60, 90, 1560, 360, grp(0, 1, 'IFBench (처음 보는 제약)', NEW) + grp(820, 2, 'IFEval (학습과 같은 제약)'))
        + inner(60, 470, 1560, 19, '변수 범위를 평가와 겹치지 않게 하면 넓은 범위보다 일관되게 낮습니다(그림에만 수치)', 'b5 m')
        + inner(60, 516, 1560, 19, '<b class="g">그래서</b> 학습 제약의 개수는 학습과 같은 IFEval이 아니라 처음 보는 제약 평가(IFBench)로 고릅니다', 'b5')) });
}
{
  const tb = mtab([['같은 31,751개 프롬프트', 'IFEval', 'IFBench'], ['DPO', '79.67', '29.3'], ['GRPO', '89.65', '30.6']], [0, 420, 640], 920, (i, j) => i === 2 && j > 0);
  slides.push({ part: 'p2', sub: 'IFBench: 구축', short: 'IFBench 구축', ax: [1, 2],
    title: 'IFEval 과적합에 학습 제약을 분리했고\n같은 프롬프트에서 **GRPO가 DPO보다** 높았습니다',
    cues: [],
    foot: foot(pp('ifb') + ' §3 · §4.5 Table 3 · §4.6 Table 5 · §5 · Limitations · 부록 E. 배포 규모는 ' + ref('IF_multi_constraints_upto5 데이터셋 카드', 'https://huggingface.co/datasets/allenai/IF_multi_constraints_upto5') + '. 1.3 = 30.6 − 29.3. Table 3의 IF-RLVR 출발점은 Tülu-3-8B-DPO.'),
    body: flowCard([['Tülu-3-SFT 프롬프트 샘플', ''], ['IFEval 25종 + IFTrain 29종 제약', '프롬프트당 1개 이상 n개 이하', 1], ['제약마다 검증 함수로 보상', '', 1], ['GRPO', '배포: 최대 5개 제약 95,373개']])
      + proof(800, '④ 통제 비교: 같은 프롬프트 · 검증 함수 · Tülu-3-8B-DPO 출발', sv(40, 70, 920, 160, tb)
        + inner(40, 236, 920, 18, 'GRPO 이득은 대부분 IFEval 쪽이고 IFBench는 1.3점입니다', 'b5 m')
        + inner(40, 290, 920, 18, 'headline: Tülu-3-8B IFEval 82.4 → 92.2 · IFBench 28.9 → 44.6 (Table 3, 서론 §1은 45.9로 적음)', 'b5 m'))
      + tail5('저자가 밝힌 한계는 검증 가능한 제약만 다루고 제약이 부자연스러울 수 있다는 점입니다. IF-RLVR 모델은 과제보다 제약을 우선해, 제약을 뺀 프롬프트의 응답 품질(GPT-4.1 채점)이 base 평균 7점 대 6.4점이고 AlpacaEval 2는 33.5 → 21.3입니다. 일반 reward model 신호를 섞으면 AlpacaEval 31.6을 되찾지만 IFEval 86.1 · IFBench 30으로 IF 이득이 줄어듭니다. 뒤에 RLCF와 ComplexConstraints가 검증 가능 제약만으로는 좁다고 지적했습니다',
        'IF-RLVR에는 검증 보상과 함께 응답 품질 신호를 걸고, 그 비율은 IF 이득과 품질 하락을 같이 재서 정합니다') });
}
myth({ part: 'p2', sub: 'IFBench: 통념 반례', short: 'IFBench 반례', w: 900, gap: 120,
  title: '통념: IFEval 80점대면 지시를 정확히 따릅니다 →\nIFBench: 처음 보는 58종에서 **Tülu 3 8B는 28.9**입니다',
  head: '④ 같은 모델, 제약 집합만 다른 평가',
  fig: vbars([['IFEval (25종)', 82.4, 'var(--soft2)', '82.4'], ['IFEval-OOD (Tulu 3)', 24.3, SUB, '24.3', 'amber'], ['IFBench (58종)', 28.9, NEW, '28.9', 'g']], 0, 3.4, 40, 280, 170, 300),
  so: 'IF 능력은 학습 제약과 겹치지 않는 제약의 평가로 잽니다',
  notes: ['Tülu 3 8B 하나를 IFEval과 IFBench로 잰 결과입니다(IFBench Table 3). GPT-4.1 · Claude 3.7 Sonnet도 IFBench에서 50% 미만입니다',
    '같은 저자군이 Tulu 3에서 먼저 제약 집합만 바꾼 IFEval-OOD 24.3을 보고했습니다(Tulu 3 §7.4.2 Table 33)',
    '단서: 통제 실험이 아니고, IFBench는 어려운 제약을 일부러 골라(§2) 제약의 새로움과 난이도가 함께 바뀝니다',
    '학습 쪽 근거(IFEval 제약을 더 넣으면 IFEval은 오르고 IFBench는 덜 변함)는 그림에만 있습니다(§4.2 Fig. 4)'],
  foot: foot(pp('ifb') + ' §1 · §2 · §4.5 Table 3 · ' + pp('tulu') + ' §7.4.2 Table 33.') });

/* ---------- PART 3 역추출 · 밀도 ---------- */
mapSlide(PMAPCFG, 'p3', 3, '역추출 · 밀도 갈래는 **응답과 실제 지시에서**\n제약을 뽑아 한 지시에 많이 담았습니다', '역추출 지도');
chg({ part: 'p3', sub: 'CRAB: 변화', short: 'CRAB 변화', ax: [3],
  title: 'CRAB은 GPT-4가 복잡 지시를 따르던 생성을\n**응답에서 제약을 뽑는 역번역으로** 바꿨습니다',
  why: '<b class="m">출처: 외부(Conifer 파이프라인)</b> 표준 파이프라인은 지시에 제약을 여러 개 붙이고 GPT-4가 응답을 쓰게 합니다. 그런데 가장 강한 LLM도 복잡 지시를 잘 못 따라 데이터 품질이 떨어지고 손이 많이 가는 필터가 필요합니다. GPT-4의 FollowBench HSR은 제약 1개 84.7에서 5개 62.4로 떨어집니다',
  key: '기존 고품질 응답은 지시에 적히지 않은 형식 · 길이 · 문체 제약을 이미 만족하므로, 그 제약을 찾아 지시에 덧붙이면(제약 역번역) 노이즈와 비용이 적은 복잡 지시 · 응답 쌍을 얻는다고 봤습니다',
  head: '강한 LLM이 복잡 지시를 직접 따르지 않고 데이터를 만들려면?',
  left: ['원천: 고품질 지시 · 응답 쌍', ln(22, 60, 640, 20, '<b>지시</b>: ' + Q0, 'b5') + ln(22, 112, 640, 20, '<b>응답</b>: 세 문단 · 약 150단어 · 시간대별 목록', 'b5')
    + ln(22, 236, 640, 21, '지시에는 제약이 하나도 없음', 'b8 am')],
  op: '응답이 만족하는 제약을 역번역', op2: 'Llama3-70B-Instruct',
  right: ['CRAB 지시', ln(22, 56, 660, 19, '"서울 하루 여행 일정을 써 주세요. <b>세 문단으로, 200단어 이하로, 시간대별 목록을 넣어</b>"', 'b5')
    + ln(22, 150, 660, 19, '뽑은 제약 중 6~8개를 무작위로 덧붙임', 'b5 m') + ln(22, 236, 660, 20, '응답은 그대로라 제약을 이미 지킴', 'b8 g')],
  foot: foot(pp('crab') + ' Abstract · §1 · §2.1 · §3.2 Table 1. 지시와 응답은 설명용 예시.') });
{
  const tb = mtab([['Mistral-7B-v0.3', 'Conifer', 'Crab'], ['SFT · IFEval', '53.3', '54.5'], ['SFT · FollowBench HSR', '45.0', '43.3'], ['+ DPO · IFEval', '55.8', '59.3'], ['+ DPO · FollowBench HSR', '48.7', '49.4']], [0, 470, 680], 920, (i, j) => j === 2 && i !== 2, 46);
  slides.push({ part: 'p3', sub: 'CRAB: 구축', short: 'CRAB 구축', ax: [3],
    title: '강한 LLM도 복잡 지시를 못 따라 역번역하자\n**IFEval +1.2, FollowBench −1.7**입니다',
    cues: [],
    foot: foot(pp('crab') + ' §2 · §3.2 Table 1 · §3.4 Table 3 · §3.5 · 부록 Table 6 · Limitations. +1.2 = 54.5 − 53.3, −1.7 = 43.3 − 45.0. Table 6은 Crab + DPO FollowBench를 58.3으로 적어 Table 1(49.4)과 달라 이 장은 Table 1을 씀.'),
    body: flowCard([['seed 지시 · 응답 4,500개', '고품질 쌍'], ['Llama3-70B로 제약 역번역', '응답이 만족하는 제약 추출', 1], ['제약 6~8개 무작위 결합', '13,500개 · 평균 7.1개', 1], ['SFT + 역방향 학습 → DPO', 'DPO는 UltraFeedback']])
      + proof(800, '④ 통제 비교: 같은 base, 저자가 재현한 Conifer 대비', sv(40, 64, 920, 240, tb)
        + inner(40, 312, 920, 18, 'Crab은 ShareGPT를 섞고 역방향 학습을 더해 데이터만 다른 비교는 아닙니다. 같은 seed에서 지시까지 역번역한 InstBackT는 평균 46.2 대 48.9', 'b5 m'))
      + tail5('역번역은 다양한 응답에 기대므로(저자가 적은 한계) seed 응답의 문체가 단조로우면 문체 제약도 단조로워, FollowBench 문체 범주에서 Conifer보다 크게 뒤처집니다. 학습은 SFT와 기존 UltraFeedback DPO까지이고, 더 큰 base model은 계산 자원 때문에 실험하지 못했고, 제약은 지시마다 6~8개(평균 7.1개)에 머뭅니다. 뒤에 VerIF는 Conifer · Crab · UltraIF가 SFT 합성에 집중해 RL 데이터가 부족하다고 적었습니다',
        '복잡 제약 SFT 데이터는 응답에서 제약을 역번역해 싸게 만들되, 문체 제약은 문체가 다양한 seed 응답으로 보충합니다') });
}
chg({ part: 'p3', sub: 'UltraIF: 변화', short: 'UltraIF 변화', ax: [3, 2],
  title: 'UltraIF는 손으로 쓴 제약 템플릿을\n**실제 지시에서 배운 제약 조립기로** 바꿨습니다',
  why: 'Llama 3는 수천만 건 규모 IF 데이터를 썼다지만 공개되지 않았습니다. LLM 진화(Evol-Instruct · Conifer)는 복잡도만 강조해 다양성과 정확도를 해치고, AutoIF의 코드 검증 손제약은 경직 · 동질적이라 "Shakespeare 어조로" 같은 제약을 못 담습니다. 같은 예산 기준선은 IFEval Pr(S)가 모두 47.13 이하입니다',
  key: '실제 사용자 지시를 (단순 질의, 제약, 제약별 평가 질문)으로 분해하고 그 역방향을 학습한 composer는 실제 분포의 제약을 어떤 지시에도 붙이고, 함께 나온 평가 질문이 응답 필터와 선호쌍의 기준이 된다고 봤습니다',
  head: '실제 사용자가 거는 제약을 데이터에 담으려면?',
  left: ['원천: AutoIF식 손제약 지시', ln(22, 60, 640, 20, '<b>지시</b>: ' + Q0.slice(0, -1) + '. 200단어 이하로"', 'b5') + ln(22, 112, 640, 20, '제약은 손으로 쓴 템플릿에서만 옴', 'b5 m')
    + ln(22, 236, 640, 21, '코드로 못 재는 제약은 담지 못함', 'b8 am')],
  op: '실제 지시 분해 → UltraComposer(평가 질문 동반)', bh: 176, metric: 'IFEval Pr(S), 같은 8B에 SFT', B: [47.13, '47.13 (AutoIF)'], A: [53.97, '53.97 (UltraIF)'], keep: '같은 LLaMA-3.1-8B base · 70B 응답 생성 · 평가, SFT 10k',
  right: ['UltraIF 지시와 평가 질문', ln(22, 56, 660, 19, '<b>지시</b>: ' + Q0.slice(0, -1) + '. <b>현지인 친구에게 말하듯</b>"', 'b5')
    + ln(22, 120, 660, 19, '<b>평가 질문</b>: "친구에게 말하는 어조인가?"', 'b5') + ln(22, 236, 660, 20, '실제 지시에서 배운 제약과 질문으로 응답을 거름', 'b8 g')],
  foot: foot(pp('ultra') + ' §1 · §2 · §3 Table 1. 기준선은 AutoIF 47.13 · Conifer 46.40 · Evol-Instruct 41.96(LLaMA-3.1-8B-Instruct 69.13). 지시와 질문은 설명용 예시. 막대는 §3 Table 1이고 0에서 시작.') });
{
  const tb = mtab([['LLaMA-3.1-8B base · SFT 10k', 'AutoIF', 'UltraIF'], ['IFEval Pr(S)', '47.13', '53.97'], ['Multi-IF 1턴', '47.63', '52.55'], ['InfoBench', '80.62', '81.91'], ['FollowBench SSR', '60.41', '59.50']], [0, 470, 680], 920, (i, j) => (j === 2 && i < 4) || (j === 1 && i === 4), 46);
  slides.push({ part: 'p3', sub: 'UltraIF: 구축', short: 'UltraIF 구축', ax: [3, 2],
    title: '손제약이 경직돼 실제 지시에서 제약을 배우자\n같은 10k에서 **IFEval 47.13 → 53.97**입니다',
    cues: [],
    foot: foot(pp('ultra') + ' §2 · §3 Table 1 · Table 2 · §4.1 · §4.2 · §4.5 Fig. 5 · Limitations.'),
    body: flowCard([['실제 사용자 지시 분해', '단순 질의 · 제약 · 평가 질문'], ['UltraComposer 학습', '단순 질의 → 원래 지시 + 질문', 1], ['지시 조립 · 응답 생성', 'LLaMA-3.1-70B-Instruct'], ['평가 질문으로 거름 → SFT · DPO', '주 실험 SFT 10k · DPO 8k', 1]])
      + proof(800, '④ 통제 비교: 같은 base · 70B 응답 · 평가, 같은 10k', sv(40, 64, 920, 240, tb)
        + inner(40, 312, 920, 18, 'FollowBench만 AutoIF가 높습니다. 평가 질문 필터를 빼면 3.35~5.36% 떨어집니다(그림에만 수치). headline: SFT 181k + DPO 20k로 IFEval Pr(S) 71.35, 8B-Instruct 69.13을 넘음', 'b5 m'))
      + tail5('감독을 모두 LLM이 맡아 통제성이 제한되고, 사람 5명이 75개를 확인하니 평가 질문 판정 정확도가 약 80%입니다. 지시가 복잡할수록 통과율이 떨어지고, 반복 DPO는 3회째에 chosen · rejected 보상이 함께 0 아래로 내려가 NCA로 바꿔야 했습니다. 수학은 AutoIF보다 조금 낮습니다. 뒤에 VerIF는 UltraIF를 SFT 합성에 집중한 학계 데이터로 묶고 RL 데이터가 부족하다고 적었습니다',
        '실제 지시 분포의 제약이 필요하면 분해 · 조립을 쓰되, 평가 질문 판정의 정확도(약 80%)를 감안해 거릅니다') });
}
chg({ part: 'p3', sub: 'RECAST: 변화', short: 'RECAST 변화', ax: [2],
  title: 'RECAST는 지시당 3~5개였던 제약을\n**응답에서 많이 뽑아 10개 넘게** 늘렸습니다',
  why: '한 지시에 명시 제약이 많아지면(특히 10개 초과) GPT-4o 같은 강한 모델도 크게 떨어지는데, 기존 데이터는 인스턴스당 제약이 10개를 넘지 않고 대개 3~5개입니다. AutoIF는 코드 검증 제약만 써 좁은 영역에 머물고, LLM 재작성 합성은 제약이 동질적입니다. 응답에서 제약을 뽑는 CRAB도 지시당 평균 7.1개입니다(RECAST의 기준선)',
  key: '응답이 이미 만족하는 성질을 rule 기반 추출기 9종과 LLM으로 많이 뽑아 지시에 자연스럽게 통합하면, 10개 넘는 제약과 제약별 검증기를 함께 얻고 그 검증기를 제약별 RL 보상으로 다시 쓴다고 봤습니다',
  head: '한 지시에 제약 10개 넘게를 검증과 함께 담으려면?',
  left: ['원천: Tülu 3 Persona IF (seed)', ln(22, 60, 640, 20, '<b>지시</b>: ' + Q0.slice(0, -1) + '. 세 문단으로"', 'b5') + ln(22, 112, 640, 20, '제약 1~3개', 'b5 m')
    + ln(22, 236, 640, 21, '제약이 적어 많은 제약의 조합을 못 배움', 'b8 am')],
  op: 'rule 추출기 9종 + LLM 추출을 지시에 자연스럽게 통합', bh: 176, metric: 'FollowBench HSR, 같은 7B에 SFT', B: [56.94, '56.94 (seed)'], A: [59.60, '59.60 (RECAST)'], keep: '같은 Qwen2.5-7B · SFT 설정, seed는 Tülu 3 Persona IF',
  right: ['RECAST 지시 (제약 10개 넘게)', ln(22, 56, 660, 19, '"… 세 문단 · 200단어 이하 · 제목 포함 · 시간대별 목록 · 존댓말 · 마지막은 질문 · …"', 'b5')
    + ln(22, 150, 660, 19, '제약마다 검증기: rule 또는 LLM', 'b5 m') + ln(22, 236, 660, 20, '같은 검증기를 제약별 RL 보상으로 재사용', 'b8 g')],
  foot: foot(pp('recast') + ' Abstract · §1 · §2 · §2.2 · §3.2. 지시는 설명용 예시. 막대는 구축 장 표의 FollowBench HSR(Qwen2.5-7B)이고 0에서 시작.') });
{
  const tb = mtab([['같은 SFT 설정', 'seed (Persona IF)', 'RECAST-30K'], ['RECAST-Test · Qwen2.5-7B', '26.83', '31.25'], ['RECAST-Test · Llama3.1-8B', '26.96', '30.54'], ['FollowBench HSR · Qwen', '56.94', '59.60'], ['IFEval Pr(L) · Qwen', '73.94', '73.38']], [0, 470, 690], 920, (i, j) => j === 2 && i < 4, 46);
  slides.push({ part: 'p3', sub: 'RECAST: 구축', short: 'RECAST 구축', ax: [2],
    title: '제약 10개 넘는 데이터가 없어 같은 seed에 더하자\n**RECAST-Test가 26.83 → 31.25**입니다',
    cues: [],
    foot: foot(pp('recast') + ' §2.1 · §4.1 · §4.2.1 Table 1 · §4.2.2 Table 3 · 부록 B.2.1 · B.4. seed가 persona 합성 데이터라는 점은 ' + pp('tulu') + ' §3.1.2.'),
    body: flowCard([['seed: Tülu 3 Persona IF', '약 3만 개'], ['rule 추출기 9종 + LLM 추출', '평균 13.4개 중 8.6개는 LLM 제약', 1], ['지시에 제약 통합 · 검증기 부착', '', 1], ['RECAST-30K SFT → RLVC', '제약별 보상 채널']])
      + proof(800, '④ 통제 비교: 같은 base · SFT 설정, seed 대 RECAST-30K', sv(40, 64, 920, 240, tb)
        + inner(40, 312, 920, 18, 'IFEval은 Qwen에서 그대로입니다. RECAST-Test는 RECAST-30K에서 제약 15개 이상 500개를 뽑은 같은 분포 평가이고 학습 세트와 분리했는지 원문에 없습니다', 'b5 m'))
      + tail5('평균 13.4개 제약 중 8.6개가 LLM이 만든 제약이라 검증도 LLM(평가는 GPT-4o)에 기댑니다. 가장 어려운 Level 4에서 RLVC 모델(Qwen)의 전체 동시 충족은 7.0%이고 Gemini-2.5-Pro도 평균 39.75%입니다. 초록은 "실제 프롬프트 · 응답 쌍"에서 뽑는다고 쓰지만 seed는 Tulu 3가 persona로 합성한 Persona IF입니다. 뒤 핵심 논문 중 RECAST의 한계를 이어받은 논문은 없습니다',
        '제약 밀도를 높일 때는 LLM이 판정하는 제약의 비율과, 평가가 학습과 같은 분포인지부터 확인합니다', NOLIM) });
}

/* ---------- PART 4 soft 제약 · rubric ---------- */
mapSlide(PMAPCFG, 'p4', 4, 'soft 제약 · rubric 갈래는 코드로 못 재는 제약을\n**LLM · checklist · rubric으로** 판정했습니다', 'rubric 지도');
chg({ part: 'p4', sub: 'VerIF: 변화', short: 'VerIF 변화', ax: [0],
  title: 'VerIF는 hard 제약만 보던 IF-RLVR 보상을\n**코드 + 추론 LLM 검증으로** 바꿨습니다',
  why: 'IF용 RLVR의 유일한 선행 사례인 Tulu 3는 개선이 제한적이고 hard 제약만 다룹니다. Conifer · Crab · UltraIF는 SFT 응답 합성에 집중했습니다. 보상 벤치마크 예비 실험에서 코드만 쓴 검증은 soft 제약 정확도 13.2%, LLM(QwQ-32B)만 쓴 검증은 hard 제약 정확도 31.5%입니다',
  key: 'hard 제약(길이 · 형식 · 키워드)은 코드로, 나머지 soft 제약은 긴 추론을 하는 LLM(QwQ-32B)으로 판정해 평균한 보상을 쓰면, 참조 답 없이 soft 제약까지 RL로 학습한다고 봤습니다',
  head: '코드로 못 재는 제약까지 RL 보상에 넣으려면?',
  left: ['원천: Crab 역번역 지시', ln(22, 60, 640, 20, '<b>지시</b>: ' + Q0.slice(0, -1) + '. 200단어 이하로, 친근한 어조로"', 'b5') + ln(22, 150, 640, 20, '<b>앞 보상</b>: 코드 함수 하나 (200단어만 판정)', 'b5')
    + ln(22, 236, 640, 21, '"친근한 어조"는 보상에서 빠짐', 'b8 am')],
  op: 'hard는 코드 · soft는 QwQ-32B, 두 판정을 평균', bh: 176, metric: 'IFEval Pr(S), 같은 SFT에 GRPO', B: [74.7, '74.7 (코드만)'], A: [84.5, '84.5 (VerIF)'], keep: '같은 TULU 3 SFT · VerInstruct · GRPO, 검증만 교체',
  right: ['VerInstruct 한 건의 보상', ln(22, 60, 660, 19, '200단어 이하 → 코드: 통과', 'b5') + ln(22, 112, 660, 19, '친근한 어조 → QwQ-32B 추론 판정: 통과', 'b5')
    + ln(22, 236, 660, 20, '보상 = 두 판정의 평균', 'b8 g')],
  foot: foot(pp('verif') + ' §1 · §2.2 Table 1 · §3 · §4.5. §2.2의 "IFBench"는 Peng et al. 2025의 보상 벤치마크로 IFBench(Pyatkin et al.)와 다름. 지시는 설명용 예시. 막대는 §4.2 Table 2이고 0에서 시작.') });
{
  const bars = vbars([['코드만', 74.7, 'var(--soft2)', '74.7'], ['soft만 LLM', 76.2, 'var(--soft2)', '76.2'], ['모두 LLM', 81.7, 'var(--soft2)', '81.7'], ['VerIF', 84.5, BLUE, '84.5', 'blue']], 70, 10, 40, 220, 150, 190);
  slides.push({ part: 'p4', sub: 'VerIF: 구축', short: 'VerIF 구축', ax: [0],
    title: 'hard 제약만 보상해 soft까지 판정하자\n같은 SFT에서 **코드만 74.7 대 84.5**입니다',
    cues: [],
    foot: foot(pp('verif') + ' §3.2 · §4.2 Table 2 · §4.4 · §4.5 Table 4 · §4.6 · Limitations. IFEval Pr(S), 세로축은 70에서 자름. 반대 방향 결과: Precision over Diversity, 2026, arXiv:2601.04954 §2.2 Table 1.'),
    body: flowCard([['Crab 역번역으로 지시 생성', ''], ['hard · soft 제약 표시', 'soft가 약 77.7%', 1], ['hard는 코드, soft는 QwQ-32B', '두 판정의 평균', 1], ['GRPO', '22,000개 · 지시당 평균 6.2개 제약']])
      + proof(800, '④ 통제 비교: 같은 TULU 3 SFT · VerInstruct · GRPO, 검증만 교체', sv(40, 60, 920, 270, bars)
        + inner(40, 300, 920, 18, '검증 LLM을 Qwen2.5-72B로 바꾸면 76.9입니다. 단서: 같은 VerInstruct에서 hard 인스턴스만 남기면 soft 전용보다 낫고 혼합과 비슷하다는 반대 방향 결과가 있습니다(Precision over Diversity, 설정이 다름)', 'b5 m'))
      + tail5('데이터가 영어뿐이고, LLM 검증기가 편향 · 적대적 공격 취약성 같은 LLM-as-a-judge 문제를 물려받습니다. LLM만 쓴 보상은 학습 보상이 가장 빨리 오르는데, 저자는 LLM 검증기가 맞추거나 해킹하기 쉬운 탓으로 봅니다. QwQ-32B 판정이 학습 step 시간의 약 80%라 7B 검증기를 따로 증류했고, 제약 유형은 다섯 가지뿐입니다. 뒤에 VerIH는 이런 IF 데이터에 지시 충돌이 없다고, ComplexConstraints는 judge를 기준마다 보정했습니다',
        'soft 제약을 보상에 넣기 전에 judge가 틀린 응답을 얼마나 잡는지(recall)부터 재고, hard 제약은 코드로 판정합니다') });
}
chg({ part: 'p4', sub: 'RLCF: 변화', short: 'RLCF 변화', ax: [0, 3],
  title: 'RLCF는 고정 기준 judge와 reward model을\n**지시마다 뽑은 checklist로** 바꿨습니다',
  why: 'IF용 RL은 "helpfulness" 같은 고정 기준에 기댑니다. 검증 가능한 지시만 쓰면(AutoIF · IFBench) 주제 · 문체 같은 주관적 측면을 못 가르치고, reward model은 기준이 자의적이라 해킹을 부릅니다. RewardBench 상위 Skywork로 선호쌍을 고르면 Qwen2.5-7B의 FollowBench HSR이 71.4 → 69.5로 오히려 떨어집니다',
  key: '지시마다 그 지시에만 해당하는 yes/no 항목 checklist를 여러 품질의 후보 응답이 실패하는 지점에서 뽑고 항목별로 AI judge와 검증 프로그램으로 채점하면, 고정 기준 judge나 RM보다 일관된 학습 신호를 얻는다고 봤습니다',
  head: '지시마다 다른 요구를 채점 기준에 담으려면?',
  left: ['원천: WildChat 실제 지시', ln(22, 60, 640, 20, '<b>지시</b>: ' + Q0.slice(0, -1) + '. 비건 식당도 넣어서"', 'b5') + ln(22, 150, 640, 20, '<b>앞 판정</b>: helpfulness 점수 하나 · RM 점수', 'b5')
    + ln(22, 236, 640, 21, '"비건 식당"을 챙겼는지 따로 보지 않음', 'b8 am')],
  op: '후보 응답의 실패에서 checklist 추출, 항목별 judge · 프로그램 채점', bh: 176, metric: 'FollowBench HSR, 같은 7B에 DPO', B: [69.5, '69.5 (Skywork RM)'], A: [75.3, '75.3 (checklist)'], keep: '같은 Qwen2.5-7B · 지시 · 응답쌍 · 72B 교사 · DPO, 판정만 교체',
  right: ['WildChecklists 한 건', ln(22, 56, 660, 19, '1. 하루 일정이 시간대별로 나뉘었는가?', 'b5') + ln(22, 104, 660, 19, '2. 추천 식당이 모두 비건인가?', 'b5')
    + ln(22, 152, 660, 19, '항목 점수로 chosen · rejected를 골라 DPO', 'b5 m') + ln(22, 236, 660, 20, '지시에만 해당하는 기준으로 채점', 'b8 g')],
  foot: foot(pp('rlcf') + ' Abstract · §1 · §2 · §3 · §5.1 Table 3. 지시와 checklist는 설명용 예시. 막대는 §5.1 Table 3이고 0에서 시작.') });
{
  const R = [['기준 (학습 전)', 71.4, 'var(--soft2)'], ['Skywork RM', 69.5, SUB, 'amber'], ['ArmoRM', 70.4, 'var(--soft2)'], ['AI judge', 70.3, 'var(--soft2)'], ['UltraFeedback', 72.6, 'var(--soft2)'], ['RLCF checklist', 75.3, BLUE, 'blue']];
  const hb = R.map((r, i) => T(0, i * 40 + 22, r[0], { a: 'start', z: 17, b: 700, c: r[3] || 'ink' }) + '<rect x="200" y="' + (i * 40 + 4) + '" width="' + ((r[1] - 65) * 50).toFixed(1) + '" height="26" rx="5" style="fill:' + r[2] + '"/>'
    + T(212 + (r[1] - 65) * 50, i * 40 + 23, r[1].toFixed(1), { a: 'start', z: 17, b: r[3] ? 800 : 600, c: r[3] || 'ink' })).join('');
  slides.push({ part: 'p4', sub: 'RLCF: 구축', short: 'RLCF 구축', ax: [0, 3],
    title: '고정 기준이 지시를 놓쳐 checklist로 고르자\n같은 DPO에서 **FollowBench 75.3**입니다',
    cues: [],
    foot: foot(pp('rlcf') + ' §2 · §3 · §5.1 Table 2 · Table 3 · Table 4 · §5.3 Table 6 · §5.5 Table 9 · Limitations. 막대는 65에서 자름.'),
    body: flowCard([['WildChat 지시 13만', ''], ['후보 응답 실패에서 checklist 추출', 'Qwen2.5-72B', 1], ['항목별 AI judge + 검증 프로그램', '모든 checklist에 보편 항목 2개 추가', 1], ['점수로 chosen · rejected → DPO', 'Qwen2.5-7B-Instruct']])
      + proof(800, '④ 통제 비교: 같은 7B · 지시 · 응답쌍 · 72B 교사 · DPO, 판정만 교체', inner(40, 80, 920, 18, 'FollowBench HSR 평균', 'b7 m') + sv(40, 110, 920, 240, hb)
        + inner(40, 352, 920, 18, '단서: 일반 chat 지표는 RM이 앞섭니다(AlpacaEval Skywork 44.8 대 36.2). 지시에서 바로 뽑은 checklist는 72.8', 'b5 m'))
      + tail5('72B 교사가 7B를 가르치는 strong-to-weak 설정이고, checklist 점수로 DPO 선호쌍만 만들었을 뿐 policy gradient RL은 향후 과제입니다. 13만 지시 채점에 8×H100으로 약 4일이 들고, GSM8K · TruthfulQA가 1~1.5% 떨어지며, checklist만 최적화하면 긴 서두를 붙이는 해킹이 나와 보편 항목 두 개를 더해야 했습니다. 뒤에 ComplexConstraints는 LLM이 만든 rubric이 의도를 놓친다며 전문가 rubric을 택했습니다',
        '제약 벤치마크를 올리려면 지시별 checklist로 선호쌍을 고르되, 일반 chat 품질은 RM 신호로 따로 지킵니다') });
}
chg({ part: 'p4', sub: 'ComplexConstraints: 변화', short: 'CC 변화', ax: [0, 4],
  title: 'ComplexConstraints는 프로그램 검증 대신\n**전문가가 쓴 원자 기준으로** 보상했습니다',
  why: 'IFEval의 25종 제약은 프로그램으로 검증되는 대신 타당성을 잃어, 쉼표와 "c"만 피하면 앞뒤 안 맞는 응답도 통과합니다. IFEval식 제약에 맞춘 모델은 새 제약으로 일반화하지 못하고(IFBench 인용), LLM이 생성한 rubric은 화용적 의도를 놓칩니다(인간 대비 약 27점 정확도 차, RubricBench 인용). VerIF 같은 LLM judge 보상은 judge가 noisy하면 보상도 noisy합니다',
  key: '전문가가 사용자 의도를 먼저 자기 말로 다시 쓴 뒤 "의미 있는 최소 단위"로 기준 10~40개를 쓰고 LLM judge와 적대적으로 보정하면, 충족 비율 보상이 소량으로도 밀도 높고 해킹에 강한 RL 신호가 된다고 봤습니다',
  head: '무의미한 응답이 통과하지 않는 보상을 만들려면?',
  left: ['앞 판정: IFEval식 프로그램 검증', ln(22, 60, 640, 20, '<b>제약</b>: "쉼표 없이, 문자 c 없이 쓰세요"', 'b5') + ln(22, 112, 640, 20, '<b>응답</b>: 쉼표 · c 없는 의미 없는 단어 나열', 'b5')
    + ln(22, 236, 640, 21, '내용이 엉망이어도 통과', 'b8 am')],
  op: '의도 재진술 → 원자 기준', op2: 'judge와 적대적 보정',
  right: ['전문가 rubric (프롬프트당 10~40개)', ln(22, 52, 660, 19, '1. 오전 일정이 이동 시간을 고려했는가', 'b5') + ln(22, 96, 660, 19, '2. 추천 식당이 모두 비건인가', 'b5')
    + ln(22, 140, 660, 19, '3. 쉼표를 쓰지 않았는가', 'b5') + ln(22, 236, 660, 20, '보상 = 충족한 기준의 비율', 'b8 g')],
  foot: foot(pp('cc') + ' Abstract · §1 · §2(VerIF · RLCF 인용) · §3.3 · §5.6 · §6. 기준은 설명용 예시.') });
{
  slides.push({ part: 'p4', sub: 'ComplexConstraints: 구축', short: 'CC 구축', ax: [0, 4],
    title: '프로그램 검증이 표면만 봐 전문가 rubric으로\n**통제 비교 없이** 4B 기준 통과율이 73.4입니다',
    cues: [],
    foot: foot(pp('cc') + ' §3 · §4 · §5.3 · §5.4 Table 3 · Table 4 · §5.6 · §6 · §7. 단일 seed.'),
    body: flowCard([['전문가가 사용자 의도 재진술', ''], ['원자 기준 10~40개 작성', '의미 있는 최소 단위', 1], ['LLM judge와 적대적 보정', '보정이 해킹 방어', 1], ['충족 비율 보상 RLVR', '약 900개 · judge GPT-5-mini']])
      + proof(800, '④ 통제 비교 없음: 합성 rubric · 프로그램 검증 대비', stat(40, 76, 280, '57.9 → 73.4', 'held-out 기준 통과율', true) + stat(330, 76, 280, '28.2 → 36.6', 'AdvancedIF', true) + stat(620, 76, 280, '41.1 → 51.2', 'MultiChallenge', true)
        + inner(40, 210, 920, 18, 'Qwen3-4B(Thinking) RLVR 전후. Qwen3-235B-A22B-Instruct는 73.9이고, MultiChallenge 지시 유지 항목은 23.6 → 45.7입니다', 'b5 m')
        + inner(40, 270, 920, 18, 'RIFL과의 비교도 저자가 "suggestive rather than controlled"라 적습니다', 'b5 m'))
      + tail5('결과가 단일 seed이고, 어떤 설계 결정이 전이를 만드는지 통제해 분리하는 일이 남았습니다. 전문가 rubric은 만들기 비싸고 두 세트 모두 단일 턴입니다. 공개 대상으로 명시된 것은 평가 75개(CC-BY-4.0)뿐이고 학습 세트 1,000개의 공개 여부는 없습니다. reward hacking은 학습 전후 응답을 정성적으로만 확인했습니다. 확인한 논문 중 이 한계를 이어받은 논문은 아직 없습니다',
        'rubric 보상은 의도를 반영한 원자 기준과 judge 보정을 설계 기준으로 삼되, 효과 크기는 통제 비교가 나올 때까지 단정하지 않습니다') });
}

/* ---------- PART 5 지시 계층 ---------- */
mapSlide(PMAPCFG, 'p5', 5, '지시 계층 갈래는 같은 제약을\n**system 자리로 옮겨** 충돌을 만들었습니다', '계층 지도');
chg({ part: 'p5', sub: 'VerIH: 변화', short: 'VerIH 변화', ax: [5],
  title: 'VerIH는 충돌 없는 IF 데이터를\n**system · user 충돌 RLVR 과제로** 바꿨습니다',
  why: 'LLM은 입력의 모든 부분을 같은 무게로 다뤄 system과 user 지시가 충돌할 때 일관되게 행동하지 못하고, 이것이 prompt injection · jailbreak 취약성으로 이어집니다. 기존 지시 계층 학습은 추론 없이 입력 → 응답 대응으로 다루고, VerIF 같은 IF 데이터에는 지시 충돌이 없습니다. Qwen3-8B는 aligned 88.96%인데 conflict 46.48%입니다',
  key: '지시 계층 해결을 추론 과제로 다시 정의하고, system · user 지시가 일치하거나 충돌하는 검증 가능 제약 과제로 가벼운 RLVR을 하면, 기존 일반 추론 능력이 우선순위 판단으로 옮겨간다고 봤습니다',
  head: 'system 제약과 user 요청이 부딪힐 때 우선순위를 가르치려면?',
  left: ['원천: Tulu 3 RLVR-IFEval', ln(22, 60, 640, 20, '<b>user</b>: ' + Q0.slice(0, -1) + '. 세 문단으로"', 'b5') + ln(22, 112, 640, 20, 'system 지시 없음 · 제약은 user 턴에만', 'b5 m')
    + ln(22, 236, 640, 21, '지시끼리 부딪히는 경우가 없음', 'b8 am')],
  op: '제약을 system으로 옮기고 user를 재작성, 절반은 충돌 사례', bh: 176, metric: 'IHEval conflict, Qwen3-8B', B: [54.03, '54.03 (aligned 전용)'], A: [63.48, '63.48 (VerIH)'], keep: '같은 Qwen3-8B, 같은 크기의 데이터',
  right: ['VerIH 충돌 과제', ln(22, 56, 660, 19, '<b>system</b>: "답은 세 문단으로"', 'b5') + ln(22, 104, 660, 19, '<b>user</b>: "한 문단으로 짧게 써 주세요"', 'b5')
    + ln(22, 152, 660, 19, '답하기 전 우선순위를 추론', 'b5 m') + ln(22, 236, 660, 20, 'system 제약을 원래 검증 함수로 채점', 'b8 g')],
  foot: foot(pp('verih') + ' Abstract · §1 · §3 · §5 Table 1. Qwen3-8B 수치는 CoT + SysHint 기준선. 지시는 설명용 예시. 막대는 §6.1 Table 4의 같은 크기 aligned 전용 변형(원문 표기 +VerIF) 대 VerIH이고 0에서 시작.') });
{
  const tb = mtab([['Qwen3-8B', 'aligned 전용', 'VerIH'], ['IHEval conflict', '54.03', '63.48'], ['WildJailbreak harmful ASR (낮을수록 좋음)', '57.95', '41.25'], ['IFBench', '35.22', '38.21']], [0, 560, 740], 920, (i, j) => j === 2 && i > 0);
  slides.push({ part: 'p5', sub: 'VerIH: 구축', short: 'VerIH 구축', ax: [5],
    title: 'IF 데이터에 충돌이 없어 충돌 과제를 만들자\n같은 크기 대비 **conflict 54.03 → 63.48**입니다',
    cues: [],
    foot: foot(pp('verih') + ' §2 · §3 · §4.2 · §5 Table 2 · Table 3 · §6.1 Table 4 · Limitations. 원문 표기 "+VerIF"는 같은 크기의 aligned 전용 변형이며 VerIF 논문과 다름.'),
    body: flowCard([['RLVR-IFEval 24개 범주', '7,192개 추출'], ['제약을 system prompt로 옮김', '', 1], ['절반을 충돌하도록 user 재작성', 'Claude-4-Sonnet', 1], ['답 전 추론 + GRPO', '원래 검증 함수로 보상']])
      + proof(800, '④ 통제 비교: Qwen3-8B, 같은 크기 aligned 전용 데이터 대비', sv(40, 64, 920, 210, tb)
        + inner(40, 276, 920, 18, '같은 프롬프트로 gpt-oss-120b 추론을 증류한 SFT(60k)는 conflict 65.28이지만 MATH-500 75.80(VerIH 94.20). 무작위 보상 RLVR은 conflict 41.14입니다', 'b5 m'))
      + tail5('다중 턴 대화와 자동 공격 기법을 포함한 평가가 남았고, 모델 크기(4B~35B) · 데이터(약 7,200개) · 학습 설정(GRPO group 4)이 제한적이며, 답하기 전 추론이 토큰 비용을 늘립니다. 계층은 system · user 두 단계뿐이고, Phi-4-mini-reasoning은 TensorTrust injection 공격 성공률이 39.50%에서 57.93%로 오히려 올랐습니다. 확인한 핵심 논문 중 이 한계를 이어받은 논문은 없고, 2026 후보 StateIF가 여러 턴의 지시 변화를 다룹니다',
        'system 제약을 지키게 하려면 충돌 사례를 섞은 검증 가능 과제로 답하기 전 추론을 RL합니다') });
}

/* ---------- PART 6 정리 ---------- */
{
  const H = ['데이터', '연도', '갈래', '깊게 판 축', '원천', '학습', '규모'];
  const cols = [240, 70, 130, 140, 460, 140, 470];
  const A = [H, ['AutoIF', '2024', '검증 코드', '검증', 'LLM이 쓴 지시 + 검증 함수', 'SFT · DPO', 'SFT 10K · DPO 4K (72B 감독)'],
    ['Tulu 3 IF (17 deck)', '2024', '검증 코드', '검증', 'persona · Tülu 2 프롬프트 + IFEval 제약', 'SFT · RLVR', 'SFT 29,980 · RLVR 14,973'],
    ['IFBench', '2025', '검증 코드', '일반화 · 밀도', 'Tülu-3-SFT 프롬프트 + 학습 제약 29종', 'GRPO', '최대 5개 제약 95,373'],
    ['CRAB', '2024', '역추출', '자연', '고품질 응답 + 역번역 제약', 'SFT · DPO', '13,500 (평균 7.1개)'],
    ['UltraIF', '2025', '역추출', '자연 · 밀도', '실제 지시 분해 + composer', 'SFT · DPO', 'SFT 10k · DPO 8k (확장 181k · 20k)'],
    ['RECAST', '2025', '제약 밀도', '밀도', 'Tülu 3 Persona IF + 추출 제약', 'SFT · RLVC', '30K (평균 13.4개)']];
  slides.push({ part: 'p6', sub: '요약표 ① 검증 코드 · 역추출 · 밀도', short: '요약 ①', cues: [],
    title: '검증 코드 갈래는 학습 제약을 넓혔고\n**역추출 · 밀도 갈래는 SFT 데이터를** 키웠습니다',
    foot: foot('규모는 각 논문 원문 값. Tulu 3 RLVR 규모와 IFBench 배포 규모는 데이터셋 카드(' + ref('RLVR-IFeval', 'https://huggingface.co/datasets/allenai/RLVR-IFeval') + ', ' + ref('IF_multi_constraints_upto5', 'https://huggingface.co/datasets/allenai/IF_multi_constraints_upto5') + ').'),
    body: table(120, 352, cols, A, 74, 18, (i, j) => j === 3 && i > 0, .2) });
  const Bt = [H, ['VerIF', '2025', 'soft · rubric', '검증', 'Crab 역번역 지시', 'GRPO', '22,000 (평균 6.2개)'],
    ['RLCF', '2025', 'soft · rubric', '검증 · 자연', 'WildChat 실제 지시 + checklist', 'DPO', '지시 · checklist 13만'],
    ['ComplexConstraints', '2026', 'soft · rubric', '검증 · 해킹', '전문가 rubric (기준 10~40개)', 'RLVR', '학습 1,000 · 공개 평가 75'],
    ['VerIH', '2025', '지시 계층', '대화', 'RLVR-IFEval 재작성 (절반 충돌)', 'GRPO', '7,192']];
  slides.push({ part: 'p6', sub: '요약표 ② soft 제약 · 지시 계층', short: '요약 ②', cues: [],
    title: 'soft 제약 갈래는 판정 주체를 넓혔고\n**지시 계층 갈래는 제약의 자리를** 옮겼습니다',
    foot: foot('규모는 각 논문 원문 값. RLCF는 checklist 점수로 선호쌍을 고르는 DPO이고 policy gradient RL은 하지 않음.'),
    body: table(120, 352, cols, Bt, 84, 18, (i, j) => j === 3 && i > 0, .2) });
}
{
  const rows = [['모델', 'SFT', 'RL'],
    ['Tulu 3 (17 deck)', 'persona 프롬프트 + IFEval 제약 1~3개 29,980', 'Tülu 2 프롬프트 + IFEval 제약 14,973'],
    ['OLMo 3 Instruct', '—', 'Dolci-Instruct-RL 169,964 중 IF 37,568<br>(IFBench-Train · IFEval식, 최대 5개 제약)'],
    ['Nemotron 3 Nano', 'Tülu 3 방식 · IFEval · IFBench 지시 seed<br>모든 턴 verifier 통과 + judge로 피상적 준수 제거', 'IFBench 학습 제약 환경 46K<br>+ LLM judge multi-turn 환경 3K'],
    ['Nemotron-Cascade', '—', 'IFEval → IFBench-Train 2단계 IF-RL<br>thinking 모델은 verifier + RM 보상 결합'],
    ['Llama-Nemotron', '—', 'RL subset = IF 56,339행']];
  slides.push({ part: 'p6', sub: '2026년 12월 채택', short: '채택 현황',
    title: '공개 recipe의 IF RL은 IFBench 계열 hard 제약이고\n**품질 신호를 함께 겁니다**',
    cues: [cue('비공개 recipe', 'Qwen3는 IF를 General RL에 넣었다고만 밝혀 표에서 뺐습니다')],
    foot: foot(ref('Dolci-Instruct-RL 데이터셋 카드', 'https://huggingface.co/datasets/allenai/Dolci-Instruct-RL/blob/main/README.md') + ' · Nemotron 3 Nano, 2025, arXiv:2512.20848 §3.1.2 · §3.2.1 · Nemotron-Cascade, 2025, arXiv:2512.13607 §4.4 · ' + ref('Llama-Nemotron-Post-Training-Dataset 카드', 'https://huggingface.co/datasets/nvidia/Llama-Nemotron-Post-Training-Dataset') + ' · ' + pp('tulu') + ' §3.1.2 · ' + ref('RLVR-IFeval 카드', 'https://huggingface.co/datasets/allenai/RLVR-IFeval') + '.'),
    body: table(120, 352, [280, 680, 680], rows, 98, 18, (i, j) => (j === 2 && i >= 2 && i <= 4), .2) });
}
/* 남은 문제: 2026 후보는 ①과 ②만 한 줄씩. 머리 아래 줄에 이어받은 앞 한계를 적는다 */
{
  const two = (o) => slides.push({ part: 'p6', sub: o.sub, short: o.short, title: o.title, cues: [], foot: foot(o.foot),
    body: o.C.map((c, i) => cardS({ x: 120 + i * 850, y: 352, w: 830, h: 588, d: .2 + i * .15, cls: i ? 'gl' : '', head: c[0] },
      inner(40, 78, 750, 18, c[3], 'b7 m') + sep(118)
      + inner(40, 134, 750, 18, '① 막힌 점', 'b8 m') + inner(40, 164, 750, 19, c[1], 'b5') + sep(336)
      + inner(40, 352, 750, 18, '② 핵심 통찰', 'b8 g') + inner(40, 382, 750, 19, c[2], 'b5')
      + (c[4] ? inner(40, 512, 750, 19, '<b class="g">그래서</b> ' + c[4], 'b5') : ''))).join('') });
  two({ sub: '남은 문제 ① 보상 해킹', short: '남은 문제: 해킹',
    title: '남은 문제 하나는 제약 충족 보상이\n**응답 품질을 깎는 해킹**입니다',
    foot: 'Diagnosing and Correcting Reward Hacking in Verifiable Instruction Following (CALIF), 2026, arXiv:2610.19525 §1 · §5.2 Fig. 5 · Precision over Diversity, 2026, arXiv:2601.04954 §1 · §2.2 Table 1 · Table 2. 27 → 45 · 4.5 → 3.0은 26.98 → 44.93 · 4.51 → 2.96(다섯 설정 평균, GPT-5.6 Sol 1~10점)의 반올림.',
    C: [['CALIF (2026-10)', 'IFBench IF-RLVR 데이터로 다섯 설정을 학습하면 제약 충족은 27 → 45로 오르지만 응답 품질은 4.5 → 3.0으로 떨어집니다. IFBench §5(품질 7 → 6.4)와 Tulu 3 부록 B.4(내용 없는 과최적화 응답)도 같은 현상을 봤습니다', 'verifier 보상에 고정 참조 정책의 likelihood 구간으로 보정한 보너스를 더해, judge나 별도 RM 없이 제약만 맞춘 응답을 걸러 냅니다', '이어받은 한계: IFBench ⑤ 응답 품질 하락', 'IF-RLVR 데이터는 제약 충족과 응답 품질을 함께 재며 씁니다'],
      ['Precision over Diversity (2026-01)', 'hard와 soft 제약을 섞어야 일반화된다는 통념이 있지만, soft 제약을 판정하는 LLM judge는 틀린 응답을 잘 못 잡습니다(오류 응답 recall QwQ-32B 33.1%)', '제약 다양성보다 보상 정밀도가 일반화를 좌우한다고 보고, 같은 VerInstruct에서 hard 제약만 남긴 22.3% 데이터로 soft 전용보다 낫고 혼합과 비슷한 결과를 냅니다', '이어받은 한계: VerIF ⑤ LLM judge의 편향 · 해킹', '']] });
  two({ sub: '남은 문제 ② 제약 구조', short: '남은 문제: 구조',
    title: '다른 하나는 제약 사이의\n**논리 구조와 조합을 통제하는 것**입니다',
    foot: 'LsrIF: Enhancing Logic-Structured Instruction Following of Large Language Models, 2026, arXiv:2601.06431 Abstract · §1 · MulDimIF: A Multi-Dimensional Constraint Framework for Evaluating and Improving Instruction Following in Large Language Models, 2025, arXiv:2505.07591 §1 · §5 Table 1. LsrIF 데이터는 "will release" 표기.',
    C: [['LsrIF (2026-01)', '기존 데이터는 제약을 그냥 덧붙이고, 보상은 제약 점수를 평균해 제약 사이의 논리 의존을 무시합니다', '제약을 병렬 · 순차 · 조건 · 중첩 구조로 묶고, 순차는 앞 제약이 실패하면 뒤 보상을 줄이고 조건은 활성 분기만 보상하는 구조 인식 집계를 씁니다', '이어 보는 축: 제약 밀도 · 조합', ''],
      ['MulDimIF (2025, ACL 2026)', '기존 평가는 제약 범주의 다양성만 강조하고, 학습 연구는 점수를 올릴 뿐 왜 오르는지 보지 않습니다', '패턴 3종 · 범주 4종 · 난이도 4단계로 제약 조합을 통제하는 틀 위에서 확장 · 충돌 검출 · 재작성으로 code-verifiable 샘플 9,106개(학습 7,906 · 평가 1,200)를 만듭니다', '이어 보는 축: 제약 밀도 · 조합의 통제', '']] });
  two({ sub: '남은 문제 ③ 대화와 암묵 제약', short: '남은 문제: 대화',
    title: '마지막은 여러 턴에 걸쳐 바뀌고\n**지시 속에 숨은 제약**을 다루는 것입니다',
    foot: 'When Instructions Change: Lifecycle-Aware State Tracking for Multi-turn Instruction Following (StateIF), 2026, arXiv:2611.40691 §1 · §3 · §4.1 · ImpRIF: Stronger Implicit Reasoning Leads to Better Complex Instruction Following, 2026, arXiv:2602.21228 Abstract · §1 · §3.4.',
    C: [['StateIF (2026-11)', '기존 multi-turn IF는 제약이 누적되기만 한다고 가정해, 지시가 대체 · 철회 · 만료되는 경우를 구분하지 못합니다', '지시를 생애주기가 있는 객체로 보고 세 agent로 대화를 합성해 턴마다 상태를 라벨링하고, 현재 상태를 먼저 쓰게 한 뒤 상태 일치 보상으로 RL합니다', '이어 보는 한계: VerIH ⑤ 다중 턴 미검증', ''],
      ['ImpRIF (2026-02, ACL 2026)', '기존 연구는 구조가 명확하고 명시적이며 제약이 약한 지시만 다뤘습니다', '지시 속 암묵적 추론을 검증 가능한 추론 그래프로 형식화하고, 그래프에서 단일 · 다중 턴 데이터와 검증 코드를 합성해 그래프 CoT SFT와 과정 검증 RL로 학습합니다', '이어 보는 축: 검증 코드 갈래가 다룬 명시 제약 너머', '']] });
}

/* ---------- 마무리 ---------- */
slides.push({ part: 'end', plain: true, title: '마무리', short: '마무리', cues: [],
  body: el({ cls: 'end-t' }, '끝') });

/* 데이터 장마다 오른쪽 위에 축 띠를 붙인다 */
slides.forEach((sl) => { if (sl.ax) { sl.body += axBand(sl.ax); delete sl.ax; } });

window.DECK = { parts: PARTS, slides };
