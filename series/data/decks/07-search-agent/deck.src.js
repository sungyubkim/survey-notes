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
  { id: 'cover', tag: '', name: '표지' },
  { id: 'p1', tag: 'PART 1', name: '개요' },
  { id: 'p2', tag: 'PART 2', name: '출발점' },
  { id: 'p3', tag: 'PART 3', name: 'QA 합성' },
  { id: 'p4', tag: 'PART 4', name: '장문 rubric' },
  { id: 'p5', tag: 'PART 5', name: '검색 환경' },
  { id: 'p6', tag: 'PART 6', name: '정리' },
  { id: 'end', tag: '', name: '마무리' },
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
const tail5 = (y, h, lim, so, lab) => cardS({ x: 120, y, w: 1680, h, d: .5 }, inner(30, 16, 1620, 18, lab || '⑤ 남은 한계', 'b8 m') + inner(30, 46, 1620, 19, lim, 'b5')
  + inner(30, h - 48, 1620, 19, '<b class="g">그래서</b> ' + so, 'b5'));
const NOLIM = '⑤ 원문에 한계 절 없음 · 논문 수치에서 본 단서';
/* 변화 장: 위쪽 띠에 ①②, 아래에 왼쪽 원천 샘플 · 가운데 바뀐 것 하나 · 오른쪽 이 데이터의 샘플을 같은 가로선에 둔다.
 * 단계 0: ①② 띠와 원천 샘플, 1: 바뀐 것, 2: 새 샘플 */
const chg = (o) => {
  if (o.metric) return chgP(o);
  const mid = sv(712, 170, 236, 120, AR(8, 60, 228, 60, NEW, 4));
  slides.push({ part: o.part, sub: o.sub, title: o.title, short: o.short, steps: 2, cues: o.cues || [], foot: o.foot, ax: o.ax,
    body: beat(120, 352, 830, 160, '① 막힌 점', o.why, .1) + beat(970, 352, 830, 160, '② 핵심 통찰', o.key, .15)
      + cardS({ x: 120, y: 528, w: 1680, h: 412, d: .2, cls: 'gl', head: o.head },
      Hs(0, sbox(26, 76, 686, 320, o.left[0], o.left[1]))
      + Hs(1, mid + inner(718, 96, 224, 20, o.op, 'b8 g') + (o.op2 ? inner(718, 290, 224, 18, o.op2, 'b5 m') : ''))
      + Hs(2, sbox(948, 76, 706, 320, o.right[0], o.right[1], true))) });
};
/* ---------- 파이프라인 지도 (그리는 부품은 tools/deck-common.js의 mapSlide) ----------
 * 질문 한 건이 학습 데이터가 되는 경로. 칸 아래 회색 글자는 축 띠의 축 이름이다. 점선 칸은 일부 데이터에만 있다. */
/* 칸: [x, y, w, h, 이름, 바꾼 PART, 점선, 칸 아래 축 이름] */
const PMAP = {
  pubqa: [0, 236, 128, 44, '공개 QA', [2, 3], 0], web: [0, 380, 128, 44, '웹 · 문서', [3, 5], 0],
  inject: [170, 308, 128, 44, '정보 주입', [3, 5], 0, '주입 · 주체'], obf: [320, 308, 128, 44, '난독화 · 형식', [3], 1], check: [470, 308, 128, 44, '지름길 검증', [3], 1, '검증'],
  traj: [644, 178, 128, 44, '궤적 생성', [5], 0, '궤적'], tfilt: [794, 178, 128, 44, '궤적 거름', [3], 1], sft: [944, 178, 128, 44, 'SFT 학습', null, 0],
  env: [644, 438, 128, 44, '검색 환경', [2, 5], 0, '환경'], reward: [794, 438, 128, 44, '보상', [2, 4, 5], 0, '보상'], rl: [944, 438, 128, 44, 'RL 학습', null, 0] };
/* r = 0: [PART 번호, 이름, 바꾼 칸], r = PART 번호: [데이터, 가리키는 칸, 바꾼 것] */
const PNOTES = {
  0: [[2, 'PART 2 출발점', '기존 QA의 정답 EM으로 검색 RL'], [3, 'PART 3 QA 합성', '정보 주입 · 난독화 · shortcut 차단'], [4, 'PART 4 장문 rubric', '정책과 함께 진화하는 rubric 보상'], [5, 'PART 5 검색 환경', '시뮬레이터 · 오프라인 말뭉치 · 로컬 환경']],
  2: [['Search-R1', ['pubqa', 'env', 'reward'], '주석 궤적 없이 정답 EM으로 검색 RL']],
  3: [['WebDancer', ['pubqa', 'web', 'inject', 'tfilt'], 'e2hQA 재서술 · crawlQA, 궤적 필터'], ['WebSailor', ['web', 'inject', 'obf'], '얽힌 그래프 + 난독화'], ['WebShaper', ['obf'], 'KP 형식화 후 층별 확장'],
    ['ASearcher', ['pubqa', 'inject', 'obf'], 'agent가 injection · fuzz 반복'], ['WebExplorer', ['obf'], '단서를 지우는 long-to-short 진화'], ['FORT-Searcher', ['check'], 'solver 궤적으로 shortcut 차단']],
  4: [['DR Tulu', ['reward'], '검색 기반 rubric, 정책과 함께 진화']],
  5: [['ZeroSearch', ['env'], 'SFT한 LLM이 검색 결과를 시뮬레이션'], ['OpenResearcher', ['web', 'env', 'traj'], '말뭉치 구축 뒤 오프라인 궤적 합성'], ['DR Tulu 2', ['inject', 'env', 'reward'], '질문 · verifier · 말뭉치를 함께 합성']] };
/* 고정 선: 공통 경로에서 SFT · RL로 갈린다. 고리: rollout을 보고 rubric이 정책과 함께 진화한다(DR Tulu) */
const PWIRES = (() => { const ar = (x1, y1, x2, y2) => AR(x1, y1, x2, y2, 'var(--mute)', 2), ln = (x1, y1, x2, y2) => L(x1, y1, x2, y2, 'stroke:var(--mute);stroke-width:2');
  return B(-20, 110, 1270, 480, 'var(--line)', 'var(--soft)', 20) + T(0, 140, '질문 한 건이 학습 데이터가 되기까지', { a: 'start', z: 17, b: 700, c: 'mute' })
    + ln(128, 258, 146, 258) + ln(128, 402, 146, 402) + ln(146, 258, 146, 402) + ar(146, 330, 169, 330)
    + [[298, 319], [448, 469]].map(([a, b]) => ar(a, 330, b, 330)).join('')
    + ln(598, 330, 620, 330) + ln(620, 200, 620, 460) + ar(620, 200, 643, 200) + ar(620, 460, 643, 460)
    + [772, 922].map((a) => ar(a, 200, a + 21, 200) + ar(a, 460, a + 21, 460)).join('')
    + ln(1008, 482, 1008, 540) + ln(1008, 540, 858, 540) + ar(858, 540, 858, 483) + T(1020, 546, 'rubric이 정책과 함께 진화', { a: 'start', z: 16, b: 700, c: 'mute' }); })();
const PMAPCFG = { M: PMAP, notes: PNOTES, wires: PWIRES, nx: 1300, ny: 350, z: 18, sub: '파이프라인 지도',
  foot: ['초록 테두리 = 이 deck의 데이터가 바꾼 칸, 번호 = 바꾼 PART. 칸 아래 회색 글자는 축 띠의 축 이름. 점선 칸은 일부 데이터에만 있음. 데이터마다 거치지 않는 칸이 있는 개념도.',
    '초록 테두리 = 이 PART의 데이터가 바꾼 칸, 번호 = 오른쪽 데이터, 흐린 글자 = 다른 PART에서 바꾼 칸. 칸 아래 회색 글자는 축 띠의 축 이름. 점선 칸은 일부 데이터에만 있음.'] };
/* 샘플 안의 줄: 글자 크기 z, 색 class */
const ln = (x, y, w, z, html, cls) => inner(x, y, w, z, html, cls || 'b5');
/* 샘플 안의 코드 블록: 줄 배열을 회색 판 위에 쓴다 */
const code = (x, y, w, lines, z) => { z = z || 19; return '<div class="abs" style="left:' + x + 'px;top:' + y + 'px;width:' + w + 'px;height:' + (lines.length * z * 1.6 + 24) + 'px;border-radius:10px;background:var(--soft)"></div>'
  + lines.map((t, i) => inner(x + 20, y + 12 + i * z * 1.6, w - 40, z, t, 'b7 nw')).join(''); };
/* 축 띠: 6칸 중 on에 든 칸만 초록 */
const AX = ['주입', '검증', '주체', '보상', '환경', '궤적'];
const AXN = ['불확실성 주입', '답 유일성 · shortcut 검증', '합성 주체', '보상 형태', '검색 환경', '궤적 구성'];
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
      + inner(40, 470, o.w - 80, 19, '<b class="g">그래서</b> ' + o.so, 'b5'))
    + cardS({ x: 140 + o.w, y: 352, w: 1660 - o.w, h: 588, d: .35, head: '조건과 단서' },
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
const Q0 = '"〈기생충〉 감독이 태어난 도시는?"';

/* ---------- 표지 ---------- */
slides.push({ part: 'cover', plain: true, title: 'Search Agent', short: '표지', cues: [],
  body: el({ cls: 'cover-green', rel: true, k: 'wipe' }) + coverBlocks()
    + el({ cls: 'cover-meta', d: .5 }, '2026-12')
    + el({ tag: 'h1', cls: 'cover-title', d: .45, style: 'top:360px;font-size:104px;line-height:1.15' }, 'Search Agent')
    + el({ x: 128, y: 700, d: .8, cls: 'b7', style: 'font-size:30px;color:var(--k)' }, 'Search-R1에서 로컬 검색 환경과 shortcut 차단까지 · 핵심 데이터 11개') });

/* ---------- PART 1 개요 ---------- */
{
  const K = [['출발점', '2025-03', '기존 QA를 그대로 RL에', 'NQ · HotpotQA의 <b class="g">정답 EM 하나로</b> 다회 검색을 배웁니다', [['Search-R1', 'EM 보상']], ''],
    ['QA 합성 갈래', '2025-05 ~ 2026-06', '질문을 진짜로 어렵게', '체인을 늘리고 단서를 흐린 뒤 <b class="g">shortcut을 막습니다</b>', [['WebDancer · WebSailor', '재서술 · 난독화'], ['WebShaper · ASearcher', '형식화 · agent'], ['WebExplorer', '단서 지우기'], ['FORT-Searcher', 'shortcut 차단']], 'gl'],
    ['장문 rubric 갈래', '2025-11', '보고서를 채점', '짧은 정답 대신 <b class="am">진화하는 rubric</b>으로 보상합니다', [['DR Tulu', '진화 rubric']], ''],
    ['검색 환경 갈래', '2025-05 ~ 2026-12', 'live web 없이 검색', '시뮬레이터에서 <b class="bl">실제 문서 로컬 말뭉치</b>로 갔습니다', [['ZeroSearch', 'LLM 시뮬레이터'], ['OpenResearcher', '오프라인 말뭉치'], ['DR Tulu 2', 'agent가 지음']], '']];
  slides.push({ part: 'p1', sub: '결론', title: '검색 agent 데이터는 질문을 진짜로 어렵게 만드는 일과\n**live web 없이 검색하게 하는 일로** 경쟁했습니다', short: '결론',
    cues: [cue('범위', '일반 tool use는 06 deck, 브라우저 화면을 조작하는 웹 GUI는 08 deck, 도메인 혼합은 17 deck에서 다룹니다')],
    body: K.map((k, i) => cardS({ x: 120 + i * 425, y: 352, w: 405, h: 440, d: .2 + i * .1, cls: k[5], head: k[0] },
      inner(26, 76, 355, 18, k[1], 'b7 m') + inner(26, 106, 355, 24, k[2], 'b8') + inner(26, 148, 355, 19, k[3], 'b5')
      + sep(244) + k[4].map((m, j) => inner(26, 258 + j * 42, 355, 18, '<b>' + m[0] + '</b> <span class="m">' + m[1] + '</span>', 'b5')).join(''))).join('')
      + cardS({ x: 120, y: 812, w: 1680, h: 128, d: .6, cls: 'gl', head: '2026년 12월 표준' },
        inner(40, 72, 1600, 21, '근거 사슬을 보존한 검증형 질문 합성 + 단서 난독화 + 로컬 코퍼스나 시뮬레이션 검색 환경에서의 RL을 묶습니다', 'b5')) });
}
/* 동기 ① 얕은 QA */
{
  const path = [['검색 1', '"기생충 감독"', '봉준호'], ['검색 2', '"봉준호 출생지"', '대구']];
  const steps = path.map((p, i) => '<div class="abs" style="left:30px;right:30px;top:' + (190 + i * 110) + 'px;height:92px;border-radius:12px;background:var(--soft)"></div>'
    + inner(52, 202 + i * 110, 140, 19, p[0], 'b8 m') + inner(190, 202 + i * 110, 420, 20, p[1], 'b5') + inner(52, 236 + i * 110, 560, 20, '→ ' + p[2], 'b8')).join('');
  const F = [['80% 이상', '기존 검색 SFT · RL 연구의 2Wiki 성능 (WebDancer §1)'], ['304k → 16k', 'HotpotQA · 2Wiki 중 풀 수 있으면서 어려운 질문 (ASearcher §3.2.1)'], ['50% 이상', 'WebDancer 학습셋 궤적 중 도구 호출이 2회인 비율 (WebSailor §5.3)']];
  slides.push({ part: 'p1', sub: '왜 어려운가 ① 얕은 QA', short: '동기: 얕은 QA',
    title: '기존 multi-hop QA는 얕아\n**검색 한두 번이면** 풀립니다',
    cues: [cue('이어지는 장', 'WebDancer · WebSailor · ASearcher가 이 얕음을 첫 문제로 삼습니다')],
    foot: foot('질문은 설명용 예시이고 이 deck의 동기 장과 변화 장이 모두 이 질문을 씁니다. 수치는 각 논문의 원문 위치.'),
    body: cardS({ x: 120, y: 352, w: 720, h: 588, d: .2, head: 'HotpotQA형 질문 한 건' }, inner(30, 90, 660, 24, Q0, 'b8') + inner(30, 136, 660, 19, '정답: 대구 · 2 hop', 'b5 m') + steps
        + inner(30, 440, 660, 19, '두 hop 모두 질문 안의 이름으로 바로 검색됩니다', 'b8 am'))
      + cardS({ x: 870, y: 352, w: 930, h: 588, d: .35, cls: 'gl', head: '원문이 잰 얕음' }, F.map((f, i) => stat(40, 84 + i * 136, 850, f[0], f[1], i === 1)).join('')
        + inner(40, 508, 850, 19, '<b class="g">그래서</b> 어려운 검색을 가르칠 질문은 기존 QA에서 가져오지 않고 새로 합성합니다', 'b5')) });
}
/* 동기 ② 두 연산 */
{
  const C = [['seed', Q0, '2 hop · 이름이 그대로 드러남', '', ''],
    ['체인 확장', '"2019년 칸 황금종려상 수상작의 감독이 태어난 도시는?"', '엔티티를 하위 질문으로 바꿔 hop을 늘림', 'WebDancer e2hQA · ASearcher injection · WebShaper 층별 확장', 'gl'],
    ['단서 흐리기', '"2010년대 후반 한 유럽 영화제의 최고상 수상작 감독이 태어난 도시는?"', '정확한 값을 기간 · 일부로 흐림', 'WebSailor 난독화 · ASearcher fuzz · WebExplorer 단서 삭제', 'gl']];
  slides.push({ part: 'p1', sub: '왜 어려운가 ② 두 연산', short: '동기: 두 연산',
    title: '질문을 어렵게 만드는 연산은\n**체인 확장과 단서 흐리기** 둘입니다',
    cues: [cue('이어지는 장', '두 연산을 얼마나 섞는지가 축 정의 장의 "주입" 축입니다')],
    foot: foot('질문은 설명용 예시(정답은 모두 대구).'),
    body: C.map((c, i) => cardS({ x: 120 + i * 570, y: 352, w: 540, h: 588, d: .2 + i * .15, cls: c[4], head: c[0] },
      inner(30, 90, 480, 22, c[1], 'b8') + sep(250) + inner(30, 270, 480, 19, c[2], i ? 'b7 g' : 'b5 m')
      + (c[3] ? inner(30, 380, 480, 18, '쓰는 데이터: ' + c[3], 'b5 m') : ''))).join('') });
}
/* 동기 ③ shortcut */
{
  const nd = (x, y, s, c) => B(x, y, 200, 54, c || 'var(--soft2)', 'var(--soft)', 10) + T(x + 100, y + 34, s, { z: 19, b: 800 });
  const g = nd(0, 0, '단서 A: 유럽 영화제') + nd(0, 120, '단서 B: 첫 비영어', SUB)
    + nd(280, 0, '후보 영화 여럿') + nd(280, 120, '〈기생충〉') + nd(560, 120, '봉준호') + nd(840, 120, '대구', NEW)
    + AR(200, 27, 280, 27, 'var(--mute)', 2.5) + AR(380, 54, 380, 120, 'var(--mute)', 2.5) + AR(480, 147, 560, 147, 'var(--mute)', 2.5) + AR(760, 147, 840, 147, 'var(--mute)', 2.5)
    + AR(200, 147, 280, 147, SUB, 4, 1)
    + T(392, 94, '단서 교차', { a: 'start', z: 17, b: 600, c: 'mute' }) + T(240, 200, '검색 한 번', { z: 18, b: 800, c: 'amber' });
  const K = [['지나치게 선택적인 단서', '단서 하나가 답 후보를 하나로 좁힘'], ['겹치는 증거', '한 문서가 여러 단서를 함께 덮음'], ['드러난 상수', '질문에 검색 가능한 이름 · 값이 남음'], ['사전지식', 'solver가 검색 없이 답을 앎']];
  slides.push({ part: 'p1', sub: '왜 어려운가 ③ shortcut', short: '동기: shortcut',
    title: 'hop이 많아 보여도 단서 하나로 식별되면\n**검색 한 번에 풀리는 shortcut**입니다',
    cues: [cue('이어지는 장', 'FORT-Searcher가 이 네 유형을 합성 단계마다 막습니다')],
    foot: foot('질문은 설명용 예시. 네 유형: ' + pp('fort') + ' Abstract · §1.'),
    body: cardS({ x: 120, y: 352, w: 1130, h: 588, d: .2, head: '의도는 4 hop, 실제는 검색 한 번' },
        inner(30, 84, 1070, 21, '"2010년대 후반 유럽 영화제 최고상을 받고 <b class="am">아카데미 작품상을 받은 첫 비영어 영화</b>가 된 작품의 감독이 태어난 도시는?"', 'b5')
        + sv(40, 220, 1050, 220, g)
        + inner(30, 470, 1070, 19, '단서 B만 검색해도 영화가 정해져, 단서 A와 교차하는 hop은 쓰이지 않습니다', 'b8 am'))
      + cardS({ x: 1270, y: 352, w: 530, h: 588, d: .35, cls: 'gl', head: 'shortcut 네 유형' }, K.map((k, i) => '<div class="abs" style="left:24px;right:24px;top:' + (80 + i * 124) + 'px;height:110px;border-radius:12px;background:var(--soft)"></div>'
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
  let s = RL.map((r, i) => T(0, RY[i] + 34, r, { a: 'start', z: 17, b: 700, c: 'mute' })).join('') + T(0, CY + 30, '2026 후보', { a: 'start', z: 17, b: 700, c: 'mute' });
  s += [['c3', 0, 'Search-R1', 'NQ + HotpotQA · EM', 'o'],
    ['c1', 1, 'WebDancer', 'e2hQA · crawlQA', 's'], ['c5', 1, 'ZeroSearch', 'LLM 검색 시뮬레이터', 'r'],
    ['c1', 2, 'WebSailor', '그래프 + 난독화', 's'], ['c2', 2, 'WebShaper', '집합론 형식화', 's'],
    ['c3', 3, 'ASearcher', 'agent 합성 · 비동기 RL', 's'],
    ['c2', 4, 'WebExplorer', '단서 지우기 (09)', 's'], ['c4', 4, 'DR Tulu', '진화 rubric (11)', 'a'],
    ['c1', 5, 'FORT-Searcher', 'shortcut 차단 (06)', 's'], ['c3', 5, 'OpenResearcher', '오프라인 말뭉치 (03)', 'r'], ['c5', 5, 'DR Tulu 2', 'agent가 짓는 환경 (12)', 'r']].map((a) => nd.apply(null, a)).join('');
  s += [['OpenSeeker', '공개 궤적 11.7k'], ['SearchArt', '증거 그래프 검증'], ['Iris', '서술형 참조'], ['GRADS', '의존 그래프 조건'], ['Bathys', '간접 참조 · 유일성'], ['Capability Frontier', '정책 기반 난도']]
    .map((c, i) => B(120 + i * 260, CY, 245, 48, ST.c[0], ST.c[1], 10, 1) + T(242 + i * 260, CY + 21, c[0], { z: 18, b: 800, c: 'mute' }) + T(242 + i * 260, CY + 41, c[1], { z: 15, b: 500, c: 'mute' })).join('');
  const E = (x1, y1, x2, y2, c, d) => AR(x1, y1, x2, y2, c, 2.5, d);
  const lab = (x, y, lines, a, c) => lines.map((t, i) => T(x, y + i * 18, t, { a, z: 15, b: 600, c: c || 'ink' })).join('');
  const e = E(X('c3'), 28, C.c1 + 20, RY[1] - 2, 'var(--mute)') + lab(560, 30, ['얕은 QA · 행동 예산 4', '(WebDancer 지적)'], 'middle')
    + E(X('c3') + W, 28, C.c5, RY[1] - 2, 'var(--mute)') + lab(1290, 40, ['설정 계승: NQ + HotpotQA'], 'middle')
    + lab(C.c5, RY[1] + H + 24, ['출처: 다른 갈래 · live 검색 RL의', 'API 비용 · 문서 품질'], 'middle', 'blue')
    + E(C.c3, H, C.c3, RY[3] - 2, 'var(--mute)') + lab(C.c3 + 14, 160, ['행동 예산 4 · 턴 상한', '(ASearcher 지적)'], 'start')
    + E(C.c1, RY[1] + H, C.c1, RY[2] - 2, NEW) + lab(C.c1 - 14, RY[1] + H + 15, ['궤적 절반이 도구 2회', '(WebSailor 측정)'], 'end')
    + E(X('c1') + W, RY[1] + 28, C.c2 - 30, RY[2] - 2, NEW) + lab(C.c2 - 10, RY[1] + 36, ['순차 확장의 shortcut', '(WebShaper 지적)'], 'start')
    + E(X('c1') + W, RY[2] + 42, X('c2') - 2, RY[2] + 42, NEW) + lab((X('c1') + W + X('c2')) / 2, RY[2] + 10, ['답 유일성 미보장', '(WebSailor §5.3)'], 'middle')
    + E(C.c1 + 70, RY[2] + H, X('c3') - 2, RY[3] + 33, 'var(--mute)', 2.5, 1) + lab(835, 272, ['같은 문제: 동기식 RL 50 step', '(인용은 합성 맥락뿐)'], 'end', 'mute')
    + E(C.c1 + 40, RY[2] + H, C.c2 - 70, RY[4] - 2, NEW) + E(C.c2, RY[2] + H, C.c2, RY[4] - 2, NEW) + E(X('c3') + 25, RY[3] + H, C.c2 + 90, RY[4] - 2, NEW)
    + lab(C.c2, RY[4] + H + 18, ['그래프 휴리스틱 · 긴 질문', '(WebExplorer 지적)'], 'middle')
    + E(X('c2') + 10, RY[2] + H, X('c1') + W - 15, RY[5] - 2, NEW) + lab(325, 400, ['구조로 막은 shortcut이', '실제 검색에선 남음 (FORT 지적)'], 'end')
    + E(X('c3') + W, RY[3] + 28, X('c4') + 30, RY[4] - 2, SUB) + lab(X('c3') + W + 14, RY[3] + 7, ['짧은 정답 보상만 · 장문 보상 미해결', '(QA 갈래 전체 · WebDancer 한계)'], 'start')
    + E(C.c2 + 90, RY[4] + H, C.c3 - 60, RY[5] - 2, BLUE) + lab(740, 398, ['live Google 검색 의존', '(OpenResearcher 지적)'], 'start')
    + E(X('c4') + W, RY[4] + 40, C.c5 - 20, RY[5] - 2, BLUE) + lab(X('c4') + W + 14, RY[4] + 15, ['rate limit: GPU를 늘려도', 'RL이 빨라지지 않음'], 'start')
    + E(X('c3') + W, RY[5] + 28, X('c5') - 2, RY[5] + 28, BLUE) + lab((X('c3') + W + X('c5')) / 2, RY[5] + 18, ['1,500만 문서 · 구축 비용 (DR Tulu 2 지적)'], 'middle');
  const LG = [['o', '출발점'], ['s', 'QA 합성 갈래'], ['a', '장문 rubric 갈래'], ['r', '검색 환경 갈래'], ['c', '2026 후보(남은 문제 장)']];
  const lg = LG.map((g, i) => { const x = (i % 2) * 210, y = Math.floor(i / 2) * 34; return B(x, y, 28, 22, ST[g[0]][0], ST[g[0]][1], 6, g[0] === 'c') + T(x + 38, y + 18, g[1], { a: 'start', z: 16, b: 600 }); }).join('');
  slides.push({ part: 'p1', sub: '계보도', title: 'Search-R1에서 세 갈래가 나와\n**DR Tulu 2에서 두 갈래가** 합쳐졌습니다', short: '계보도',
    cues: [cue('읽는 법', '라벨은 앞 데이터의 남은 한계이고 괄호는 그 한계를 지적한 논문입니다. "출처:"는 문제가 앞 노드가 아닌 곳에서 왔다는 뜻입니다')],
    foot: foot('라벨 근거: WebDancer §1, ASearcher §1, WebSailor §5.3 · §5.4, WebShaper §3.2.2, WebExplorer §1, FORT §1, DR Tulu Table 1 · WebDancer 부록 A, OpenResearcher §1, DR Tulu 2 §1 · §3.3, ZeroSearch §1. 노드 괄호는 출간 월. 점선은 원문이 그 문제로 잇지 않은 같은 문제.'),
    body: svg(1376, 196, 424, 110, G(.1, lg)) + svg(120, 326, 1680, 620, G(.15, s) + G(.3, e)) });
}
/* 차별점 축 */
{
  const axCard = (x, w, i, def, ex, rival, d) => cardS({ x, y: 352, w, h: 588, d, head: AXN[i] },
    sv(30, 84, w - 60, 50, axStrip(0, 0, [i])) + inner(30, 146, w - 60, 21, def, 'b7')
    + '<div class="abs" style="left:30px;right:30px;top:226px;height:206px;border-radius:12px;background:var(--soft)"></div>' + inner(52, 242, w - 104, 19, ex, 'b5')
    + inner(30, 454, w - 60, 19, rival, 'b5 m'));
  slides.push({ part: 'p1', sub: '차별점 축 ① 질문 쪽', short: '축: 질문',
    title: '질문 쪽 세 축은 불확실성 주입, 답 유일성 검증,\n**합성 주체**입니다',
    cues: [cue('축 띠 읽는 법', '데이터 장 오른쪽 위의 여섯 칸 띠는 이 장과 다음 장의 여섯 축이고, 그 데이터가 깊게 판 축만 초록으로 칠합니다')],
    foot: foot('예시 상자의 질문은 설명용 예시.'),
    body: axCard(120, 540, 0, '질문을 어렵게 만드는 연산', '<b>체인 확장</b>: injection · e2h 재서술 · 층별 확장<br><b>단서 흐리기</b>: 난독화 · fuzz · 단서 삭제', '경쟁 지점: 두 연산을 무엇을 얼마나 섞는가', .2)
      + axCard(690, 540, 1, '질문이 답 하나만 가리키고 싼 경로로 풀리지 않는가', '"2010년대 후반 유럽 영화제 최고상"은 기간이 몇 해에 걸치면 답이 여럿이 되고, "첫 비영어 작품상"은 검색 한 번에 답을 정합니다', '경쟁 지점: 몇 단계로, 어떤 solver로 검사하는가', .32)
      + axCard(1260, 540, 2, '질문을 누가 만드는가', '정적 템플릿<br>→ LLM 재작성기<br>→ 검색하는 agent<br>→ 학습 중인 정책 자신', '경쟁 지점: 난도를 정책 능력에 맞추기', .44) });
  slides.push({ part: 'p1', sub: '차별점 축 ② 학습 쪽', short: '축: 학습',
    title: '학습 쪽 세 축은 보상 형태, 검색 환경,\n**궤적 구성**입니다',
    cues: [],
    foot: foot('예시 상자의 값은 설명용 예.'),
    body: axCard(120, 540, 3, '무엇으로 채점하는가', '짧은 정답: EM("대구") · F1 · LLM judge<br>장문 보고서: rubric 점수', '경쟁 지점: rubric을 고정할지, 정책과 함께 진화시킬지', .2)
      + axCard(690, 540, 4, '어디서 검색하며 RL하는가', 'live web API<br>LLM 검색 시뮬레이터<br>로컬 코퍼스 + BM25', '경쟁 지점: 비용 · 속도와 live web과의 차이', .32)
      + axCard(1260, 540, 5, 'teacher 궤적을 어떻게 거르고 다듬는가', '정답 일치 · 길이 상한 · 도구 호출 수 하한 · CoT 재구성', '예: WebSailor는 도구 호출 5회 초과 · 32k 토큰 이하만 남깁니다', .44) });
}

mapSlide(PMAPCFG, 'p1', 0, '검색 agent 데이터는 질문 합성부터 보상 · 환경까지\n**파이프라인의 다른 칸**을 바꿨습니다', '파이프라인 지도');

/* ---------- PART 2 출발점 ---------- */
mapSlide(PMAPCFG, 'p2', 2, 'Search-R1은 **정답 EM과 검색 환경**으로\n기본 경로를 만들었습니다', '출발점 지도');
/* 논문마다 첫 장(변화 장)의 위쪽 띠에 ① 막힌 점과 ② 핵심 통찰, 마지막 장에 ④ 근거(조건 포함)와 ⑤ 남은 한계를 둔다 */
chg({ part: 'p2', sub: 'Search-R1: 변화', short: 'Search-R1 변화', ax: [3],
  title: 'Search-R1은 주석 궤적 대신\n**기존 QA의 정답 EM만으로** 검색을 RL했습니다',
  why: '프롬프팅으로는 LLM이 검색 엔진과 상호작용하는 법을 배우지 못하고, 학습 기반 방식은 대규모 고품질 궤적 주석에 기대 확장이 어렵습니다. 같은 retriever · 데이터에서 RAG의 7B 평균 EM은 0.304입니다',
  key: '검색 엔진을 환경의 일부로 두고 검색 결과 토큰을 loss에서 가리면, 최종 답 EM 하나만 보상으로 줘도 주석 궤적 없이 다회 검색을 RL로 배운다고 봤습니다',
  head: '검색을 언제 · 무엇으로 할지 주석 없이 배우려면?',
  left: ['앞 방식: RAG (한 번 검색 후 답)', ln(22, 60, 640, 20, '<b>질문</b>: ' + Q0, 'b5') + ln(22, 112, 640, 20, '<b>검색</b>: 질문 그대로 1회 → 상위 3개 문서', 'b5')
    + ln(22, 164, 640, 20, '<b>답</b>: 문서에서 바로 생성', 'b5') + ln(22, 236, 640, 21, '두 번째 hop의 질의를 스스로 만들지 못함', 'b8 am')],
  op: '검색을 환경으로 · 정답 EM 보상', metric: '7개 QA 평균 EM, 같은 7B', B: [0.304, '0.304 (RAG)'], A: [0.431, '0.431'], keep: '같은 retriever · 데이터(NQ + HotpotQA) · Qwen2.5-7B-Base',
  right: ['Search-R1 rollout (NQ + HotpotQA 질문)', code(22, 56, 660, ['&lt;search&gt; 기생충 감독 &lt;/search&gt;', '&lt;information&gt; … 봉준호 … &lt;/information&gt;', '&lt;search&gt; 봉준호 출생지 &lt;/search&gt;', '&lt;answer&gt; 대구 &lt;/answer&gt;'], 18)
    + ln(22, 214, 660, 19, '&lt;information&gt; 토큰은 loss에서 가림', 'b5 m') + ln(22, 256, 660, 20, '보상은 EM(대구, 정답) = 1 하나뿐', 'b8 g')],
  foot: foot(pp('sr1') + ' Abstract · §1 · Table 2. 질문과 rollout은 설명용 예시. 막대는 구축 장 ④와 같은 값이고 0에서 시작.') });
{
  const bars = vbars([['RAG', 0.304, 'var(--soft2)', '0.304'], ['궤적 SFT', 0.348, 'var(--soft2)', '0.348'], ['검색 없는 RL', 0.276, 'var(--soft2)', '0.276'], ['Search-R1', 0.431, NEW, '0.431', 'g']], 0.2, 700, 40, 225, 150, 190);
  slides.push({ part: 'p2', sub: 'Search-R1: 구축', short: 'Search-R1 구축', ax: [3],
    title: '주석 궤적 없이 NQ + HotpotQA로 RL하자\n같은 조건에서 **EM 0.304가 0.431로** 올랐습니다',
    cues: [],
    foot: foot(pp('sr1') + ' §4.2 · §4.3 · Table 2 · 부록 B.2 · §6. 7개 QA 평균 EM, 세로축은 0.2에서 자름. 궤적 SFT = 정답 궤적 rejection sampling.'),
    body: flowCard([['NQ + HotpotQA 학습셋 병합', '새 데이터를 만들지 않음'], ['검색 토큰을 끼운 rollout', '2018 Wikipedia · E5 · 상위 3개', 1], ['검색 결과 토큰은 loss에서 제외', ''], ['보상: 최종 답 EM', '행동 예산 B = 4', 1]])
      + proof(800, '④ 통제 비교: 같은 retriever · 데이터 · Qwen2.5-7B-Base', sv(40, 70, 920, 240, bars)
        + inner(40, 316, 920, 18, '원문은 상대 개선을 초록에서 24%, 기여 목록에서 41%로 다르게 적습니다', 'b5 m'))
      + tail5(768, 172, '원문에 한계 절은 없고 결론에 더 넓은 검색 전략 · 정교한 보상 · 다양한 도구를 후속 과제로 적습니다. 설정도 짧아 행동 예산 4, 학습 데이터 NQ · HotpotQA, 검색 2018 Wikipedia이고 7B MuSiQue EM은 0.196입니다. 뒤에 WebDancer는 이런 QA가 얕다고, ASearcher는 턴 상한이 전략 학습을 막는다고 지적했습니다',
        '검색 RL의 출발점으로는 쓰되, 어려운 검색을 가르치려면 질문 데이터를 따로 키웁니다') });
}

/* ---------- PART 3 QA 합성 갈래 ---------- */
mapSlide(PMAPCFG, 'p3', 3, 'QA 합성 갈래는 **정보 주입 · 난독화 · 검증** 칸을\n차례로 바꿨습니다', 'QA 합성 지도');
chg({ part: 'p3', sub: 'WebDancer: 변화', short: 'WebDancer 변화', ax: [2, 5],
  title: 'WebDancer는 얕은 공개 QA를\n**답을 고정한 채 재서술한 e2hQA로** 바꿨습니다',
  why: '검색을 SFT · RL로 가르친 기존 연구는 데이터가 단순해 2Wiki 성능이 이미 80%를 넘습니다. 널리 쓰는 QA는 검색 한두 번으로 풀리고, 어려운 웹 QA는 평가셋뿐이며 작습니다(GAIA 466 · BrowseComp 1,266)',
  key: '질문 속 엔티티를 검색 결과로 다시 서술해 하위 문제로 바꾸면 답은 그대로 두고 재작성 횟수로 풀이 단계 수를 조절할 수 있어, 쉬운 질문에서 어려운 질문을 대량으로 만든다고 봤습니다',
  head: '쉬운 질문에서 어려운 질문을 대량으로 만들려면?',
  left: ['원천: SimpleQA류 쉬운 질문', ln(22, 60, 640, 21, Q0, 'b8') + ln(22, 116, 640, 20, '정답: 대구', 'b5')
    + ln(22, 236, 640, 21, '검색 한두 번으로 풀림', 'b8 am')],
  op: '엔티티를 검색 결과로 재서술 (e2hQA)', op2: '재작성 횟수 = 풀이 단계 수',
  right: ['e2hQA 질문', ln(22, 56, 660, 19, '<b>1회</b>: "2019년 칸 황금종려상 수상작의 감독이 태어난 도시는?"', 'b5')
    + ln(22, 120, 660, 19, '<b>2회</b>: "프랑스 남부에서 해마다 5월에 열리는 영화제의 2019년 최고상 수상작 감독이 태어난 도시는?"', 'b5')
    + ln(22, 236, 660, 20, '정답은 그대로 대구', 'b8 g')],
  foot: foot(pp('wd') + ' §1 · §2.1. 질문은 설명용 예시.') });
{
  const bars = vbars([['공개 QA만', 40, 'var(--soft2)', '≈40'], ['crawlQA만', 47, 'var(--soft2)', '≈47'], ['e2hQA만', 49, 'var(--soft2)', '≈49'], ['전체', 58, 'var(--soft2)', '≈58'], ['필터한 최종', 61, NEW, '≈61', 'g']], 30, 5, 30, 180, 130, 200);
  const n = (x, t) => T(x, 266, t, { z: 16, b: 500, c: 'mute' });
  slides.push({ part: 'p3', sub: 'WebDancer: 구축', short: 'WebDancer 구축', ax: [2, 5],
    title: '공개 QA가 얕아 crawlQA · e2hQA를 만들자\nQwQ-32B SFT에서 **GAIA가 가장 높았습니다**',
    cues: [],
    foot: foot(pp('wd') + ' §4.2 Table 1 · Table 4 · §5 Fig. 3 · 부록 A. 막대는 Fig. 3(GAIA Pass@3)에서 읽은 근삿값(±1.5), 막대 아래는 그림에 적힌 샘플 수. 세로축은 30에서 자름.'),
    body: flowCard([['crawlQA 60K', '하이퍼링크를 따라 모은 내용으로 GPT-4o가 QA', 1], ['e2hQA 40K', 'SimpleQA류 질문의 엔티티 재서술 · 답 고정', 1], ['궤적 생성 · rejection sampling', 'GPT-4o(Short-CoT) · QwQ-Plus(Long-CoT)'], ['SFT 7,678 / 6,550 → RL 약 5,000', '']])
      + proof(800, '④ 데이터 비교는 그림에만: QwQ-32B SFT · GAIA Pass@3', sv(40, 64, 920, 280, bars + n(95, '1,308') + n(275, '9,662') + n(455, '2,485') + n(635, '17,764') + n(815, '6,550'))
        + inner(40, 350, 920, 18, '샘플 수가 달라 순수 통제는 아닙니다. headline: vanilla 대비 GAIA 37.8 → 51.5 · WebWalkerQA 24.1 → 47.9', 'b5 m'))
      + tail5(768, 172, '저자가 밝힌 한계는 도구가 search · click 둘뿐이고, 과제가 짧은 정답 QA라 장문 작성의 보상 설계가 남았으며, 모은 QA 중 RL에 쓸 수 있는 것이 약 5,000쌍뿐이고, rollout 비용이 크다는 점 등입니다. 뒤에 WebSailor는 이 학습셋 궤적의 절반 넘게가 도구 호출 2회라고 쟀습니다',
        '질문을 늘린 뒤에는 궤적의 도구 호출 수 분포부터 재서 실제로 길어졌는지 확인합니다') });
}
chg({ part: 'p3', sub: 'WebSailor: 변화', short: 'WebSailor 변화', ax: [0, 5],
  title: 'WebSailor는 선형 multi-hop을\n**얽힌 그래프와 난독화로** 바꿨습니다',
  why: '오픈소스 agent는 BrowseComp-en에서 거의 0점입니다(WebDancer-32B 2.5). 학습 데이터가 불확실성이 낮거나(Level 1) 해결 경로가 정해진(Level 2) 과제뿐이고, WebDancer 학습셋은 궤적 절반 넘게가 도구 호출 2회입니다',
  key: 'random walk로 촘촘히 얽힌 그래프에서 subgraph를 뽑고 날짜 · 이름 · 수량을 흐리면, 불확실성이 높으면서 줄이기도 어려운 과제(Level 3)가 되어 BrowseComp가 요구하는 추론을 배운다고 봤습니다',
  head: '해결 경로가 정해지지 않은 질문을 만들려면?',
  left: ['WebDancer e2hQA (Level 2)', ln(22, 60, 640, 20, '"2019년 칸 황금종려상 수상작의 감독이 태어난 도시는?"', 'b5')
    + ln(22, 140, 640, 20, '경로: 수상작 → 감독 → 출생지', 'b5 m') + ln(22, 236, 640, 21, '해결 경로가 한 줄로 정해짐', 'b8 am')],
  op: 'random walk subgraph + 난독화',
  right: ['SailorFog-QA (Level 3)', ln(22, 56, 660, 19, '"2010년대 후반 유럽의 한 영화제 최고상과 이듬해 미국의 한 시상식 최고상을 함께 받은 영화의 감독이 태어난 도시는?"', 'b5')
    + ln(22, 156, 660, 19, '정확한 날짜 → 기간, 이름 → 지움', 'b5 m') + ln(22, 236, 660, 20, '두 단서 모두 후보가 여럿이라 출발점이 정해지지 않음', 'b8 g')],
  foot: foot(pp('ws') + ' §1 · §3.1 · Table 1 · §5.3 Fig. 3. 질문은 설명용 예시.') });
{
  const hb = hbar(0, 6, 250, 560, 'WebDancer-QA', .902, '90.2', 'var(--soft2)') + hbar(0, 62, 250, 560, 'SailorFog-QA', .473, '47.3', NEW, 1) + hbar(0, 118, 250, 560, 'BrowseComp-en', .263, '26.3', 'var(--soft2)');
  slides.push({ part: 'p3', sub: 'WebSailor: 구축', short: 'WebSailor 구축', ax: [0, 5],
    title: 'Level 3 과제가 없어 SailorFog-QA를 만들자\n**7B가 WebDancer-32B를** 넘었습니다',
    cues: [],
    foot: foot(pp('ws') + ' §4 · §5.2 Table 1 · §5.3 Table 2 · §5.4. cold start 데이터는 "just over 2k"이고 SailorFog-QA 총 규모는 보고하지 않음.'),
    body: flowCard([['Wikidata 희귀 엔티티 seed', 'SPARQL'], ['random walk로 그래프 확장', '선형 사슬을 피함', 1], ['subgraph 샘플링 + 난독화', '날짜 → 기간 · 이름 일부 가림', 1], ['궤적 필터 · 짧은 CoT 재구성', '정답 · 32k 토큰 이하 · 도구 5회 초과']])
      + proof(800, '④ 통제 비교 없음: 같은 모델을 다른 데이터로 학습한 비교가 없음', inner(40, 76, 920, 19, '데이터 난도: 필터 전 o4-mini Pass@1', 'b7 m') + sv(40, 112, 920, 160, hb)
        + inner(40, 296, 920, 18, 'headline: WebSailor-7B BrowseComp-en 6.7(WebDancer-32B 2.5), 72B는 BrowseComp-en 12.0 · zh 30.1', 'b5 m'))
      + tail5(768, 172, '저자가 밝힌 한계는 학습 궤적을 32k 토큰 이하로 걸러 더 어려운 문제를 막은 점, 단순한 질문에도 도구를 여러 번 부르는 과잉 사고, 동기식 RL이 느려 50 step만 돌린 점입니다. SailorFog-QA는 답이 하나로 정해지지 않을 수 있다고 인정합니다. 뒤에 WebShaper는 정보를 먼저 모으는 이 방식이 질문과 답을 어긋나게 한다고 지적했습니다',
        '난독화한 질문은 강한 모델의 풀이율로 난도를 재고, 답 유일성을 따로 검사합니다') });
}
chg({ part: 'p3', sub: 'WebShaper: 변화', short: 'WebShaper 변화', ax: [0, 1],
  title: 'WebShaper는 정보를 먼저 모으던 합성을\n**과제를 먼저 형식화하는 합성으로** 바꿨습니다',
  why: '기존 합성(WebDancer · WebWalkerQA · SailorFog-QA)은 웹 정보를 먼저 모으고 질문을 만들어, 추론 구조와 정보 구조가 어긋나거나 답이 틀리고 비슷한 구조가 반복됩니다. 원문은 이 불일치를 비율로 재지 않았습니다',
  key: '과제를 집합론의 Knowledge Projection(KP) 조합으로 먼저 형식화하고 leaf 상수를 층별로 하위 질문으로 바꾸면, 중복과 상수가 답에 바로 닿는 reasoning shortcut이 생기지 않는다고 봤습니다',
  head: '질문의 추론 구조를 처음부터 통제하려면?',
  left: ['WebDancer식 순차 확장 (Sequential)', ln(22, 60, 640, 20, '"2019년 칸 황금종려상 수상작의 감독이 태어난 도시는?"', 'b5')
    + ln(22, 140, 640, 20, '확장은 한 줄로만 이어짐', 'b5 m') + ln(22, 220, 640, 21, '상수 "2019년 칸 황금종려상"이 검색 한 번에 답 쪽으로 닿음', 'b8 am')],
  op: 'KP 형식화 + 층별 확장', metric: 'GAIA, 같은 QwQ-32B SFT', B: [45.6, '45.6 (E2HQA)'], A: [53.3, '53.3'], keep: '데이터셋마다 5,000개 · 같은 SFT 설정',
  right: ['WebShaper 질문', code(22, 56, 660, ['출생지( 감독( 칸 수상작 ∩ 아카데미 수상작 ) )'], 18)
    + ln(22, 130, 660, 19, '<b>층별 확장</b>: leaf 상수 "칸" · "아카데미"를 같은 깊이에서 각각 하위 질문으로 바꿈', 'b5')
    + ln(22, 236, 660, 20, '어느 상수도 답에 바로 닿지 않음', 'b8 g')],
  foot: foot(pp('wsh') + ' Abstract · §1 · §3.2.2 · §4.3.2 Table 2. 질문과 형식은 설명용 예시. 막대는 구축 장 ④와 같은 값(E2HQA = WebDancer의 e2hQA)이고 0에서 시작.') });
{
  const tb = mtab([['GAIA 평균 (5,000개씩 SFT)', 'WebWalkerQA', 'E2HQA', 'MHQA', 'WebShaper'], ['QwQ-32B', '45.6', '45.6', '41.7', '53.3'], ['Qwen-2.5-32B', '32.0', '39.8', '35.9', '43.6']], [0, 330, 500, 640, 780], 920, (i, j) => j === 4);
  slides.push({ part: 'p3', sub: 'WebShaper: 구축', short: 'WebShaper 구축', ax: [0, 1],
    title: '정보 주도 합성은 구조가 어긋나 형식화하자\n같은 5,000개로 **GAIA가 가장 높았습니다**',
    cues: [],
    foot: foot(pp('wsh') + ' §3.1 · §3.2.3 · §4.2 Table 1 · §4.3.2 Table 2 · §4.3.4 · §4.3.5 Fig. 7(막대에 적힌 값). E2HQA = WebDancer의 e2hQA.'),
    body: flowCard([['offline Wikipedia random walk seed', 'QwQ 5회 중 1회 이상 맞힌 질문 18k'], ['과제를 KP 형식으로 표현', '집합론 Knowledge Projection', 1], ['Expander agent 층별 확장', 'Search · Summarize · Validate 도구', 1], ['궤적 생성 → 5,000개', '']])
      + proof(800, '④ 통제 비교: 데이터셋마다 5,000개 · 같은 SFT 설정', sv(40, 70, 920, 160, tb)
        + inner(40, 240, 920, 18, 'Qwen-2.5-72B에서는 E2HQA 44.6 대 WebShaper 45.6으로 차이가 작습니다', 'b5 m')
        + inner(40, 290, 920, 18, 'Fig. 7(QwQ Pass@1): 층별 53.4 대 순차 42.72 · 형식화 53.4 대 자연어 49.51. headline: 72B GAIA 60.1', 'b5 m'))
      + tail5(768, 172, 'Validate 도구는 상수가 하위 질문의 정답인지가 아니라 타입만 맞는지 보고, seed가 QwQ에게 풀리는 질문으로 묶여 난도가 QwQ에 묶이며, 72B에서는 E2HQA 대비 이득이 1.0점입니다. 뒤에 FORT-Searcher는 구조로 막은 shortcut이 실제 검색에서는 남는다고 지적했습니다',
        '구조로 shortcut을 막았다는 주장은 실제 solver의 검색으로 다시 잽니다', NOLIM) });
}
chg({ part: 'p3', sub: 'ASearcher: 변화', short: 'ASearcher 변화', ax: [2, 1],
  title: 'ASearcher는 사람이 짠 그래프 대신\n**검색하는 agent가 질문을 합성하게** 했습니다',
  why: '기존 online RL은 턴을 10 이하로 묶어(Search-R1 등) 복잡한 전략을 배우지 못하고, 공개 QA는 낡았거나 단순하거나 작습니다. HotpotQA · 2WikiMultiHopQA 304k 중 풀 수 있으면서 어려운 질문은 16k만 남습니다',
  key: '질문을 만드는 쪽도 검색하는 agent로 두고 supporting fact를 추적하며 사실 주입(injection)과 흐리기(fuzz)를 반복하면, 지식 그래프 없이 어려운 QA를 대량으로 만들고 근거로 검증한다고 봤습니다. 긴 궤적은 rollout과 학습을 분리한 비동기 RL로 배웁니다',
  head: '사람이 설계한 그래프 없이 어려운 QA를 만들려면?',
  left: ['원천: 공개 QA seed', ln(22, 60, 640, 21, Q0, 'b8') + ln(22, 116, 640, 19, 'supporting fact: 감독 = 봉준호 · 출생지 = 대구', 'b5 m')
    + ln(22, 236, 640, 21, '도구 없이도 기억으로 풀림', 'b8 am')],
  op: 'agent가 injection · fuzz 반복',
  right: ['ASearcher 합성 QA', ln(22, 56, 660, 19, '<b>injection</b>: "〈기생충〉" → "2019년 칸 최고상과 2020년 아카데미 작품상을 받은 영화"', 'b5')
    + ln(22, 140, 660, 19, '<b>fuzz</b>: "2019년 · 2020년" → "2010년대 말 연이어"', 'b5')
    + ln(22, 236, 660, 20, 'supporting fact를 계속 추적해 정답 근거를 유지', 'b8 g')],
  foot: foot(pp('as') + ' Abstract · §1 · §3.2. 질문은 설명용 예시.') });
{
  slides.push({ part: 'p3', sub: 'ASearcher: 구축', short: 'ASearcher 구축', ax: [2, 1],
    title: '공개 QA가 낡고 작아 agent로 합성하자\nRL 뒤 **QwQ-32B GAIA가 15.0점** 올랐습니다',
    cues: [],
    foot: foot(pp('as') + ' §1 · §3.2.1 · §3.2.2 · §3.4 · §4.1 · §4.2 Fig. 8 · Table 5.'),
    body: flowCard([['seed 14,107개', 'Wikipedia 등에서 사실을 찾아 주입'], ['injection 평균 6.3회 · fuzz 3.2회', 'supporting fact 추적', 1], ['3단계 검증', '기본 품질 · QwQ 무도구 난이도 · 답 유일성', 1], ['도구 필요 25,624 + 공개 QA 16k', '학습셋 35k × 2벌 공개']])
      + proof(800, '④ 통제 비교 없음: 합성 QA 유무를 바꾼 실험이 없음', stat(40, 84, 280, '+15.0', 'GAIA', true) + stat(330, 84, 280, '+22.4', 'xBench-DeepSearch', true) + stat(620, 84, 280, '+14.6', 'Frames', true)
        + inner(40, 216, 920, 18, 'QwQ-32B agent를 RL하기 전과 후, Avg@4. 최종 GAIA 58.7 · xBench 51.1', 'b5 m')
        + inner(40, 270, 920, 18, '합성 규모: seed 14k에서 134k를 만들고 그중 도구가 필요한 25.6k를 남겼습니다', 'b5 m'))
      + tail5(768, 172, 'QwQ 학습에 H800 약 16k GPU 시간이 들고, 답 유일성 검사는 QwQ가 도구 없이 낸 불일치 답만 대상으로 하며, QwQ 학습의 보상은 LLM judge입니다. 뒤에 WebExplorer는 injection이 질문을 부자연스럽게 길게 만든다고, DR Tulu는 짧은 정답 RL agent가 장문에서 실패한다고 지적했습니다',
        '긴 궤적 RL에는 비동기 RL과 함께 agent가 검증한 어려운 질문을 공급합니다', NOLIM) });
}
chg({ part: 'p3', sub: 'WebExplorer: 변화', short: 'WebExplorer 변화', ax: [0],
  title: 'WebExplorer는 정보를 더하던 진화를\n**단서를 지우는 long-to-short 진화로** 바꿨습니다',
  why: '그래프 합성(WebSailor · WebShaper)은 노드 확장 · 선택 휴리스틱이 복잡하고, injection 진화(WebDancer · ASearcher)는 질문을 부자연스럽게 길게 만듭니다. 탐색으로 만든 초기 QA도 Claude-4-Sonnet이 86.6%를 풉니다(BrowseComp-en 12.2%)',
  key: '초기 질문이 쉬운 이유는 날짜 · 장소 · 이름 같은 두드러진 단서가 검색 진입점이 되기 때문이므로, 정보를 더하지 않고 단서를 지우고 흐리면 BrowseComp형 질문이 된다고 봤습니다',
  head: '질문을 길게 만들지 않고 어렵게 만들려면?',
  left: ['초기 QA (모델이 탐색으로 작성)', ln(22, 60, 640, 19, '"2019년 칸 황금종려상과 2020년 아카데미 작품상을 받은 〈기생충〉의 감독 봉준호가 태어난 도시는?"', 'b5')
    + ln(22, 236, 640, 21, '어느 단서로든 바로 검색됨', 'b8 am')],
  op: '최대 5회: 단서 삭제 · 흐리기',
  right: ['진화 QA', ln(22, 60, 660, 19, '"2010년대 말 한 국제 영화제 최고상을 받은 영화의 감독이 태어난 도시는?"', 'b5')
    + ln(22, 140, 660, 19, '이름 셋과 정확한 연도를 지우고 하나만 흐려 남김', 'b5 m') + ln(22, 236, 660, 20, '더 짧아졌지만 진입점이 사라짐', 'b8 g')],
  foot: foot(pp('we') + ' §1 · §2.3 · 부록 B. 질문은 설명용 예시.') });
{
  const R = [['초기 QA', 86.6, 'var(--soft2)'], ['진화 QA', 67.1, NEW, 1], ['WebShaper', 67.4, 'var(--soft2)'], ['WebDancer', 62.0, 'var(--soft2)'], ['SailorFog-QA', 35.0, 'var(--soft2)'], ['BrowseComp-en', 12.2, 'var(--soft2)']];
  const hb = R.map((r, i) => T(0, i * 40 + 22, r[0], { a: 'start', z: 17, b: 700 }) + '<rect x="190" y="' + (i * 40 + 4) + '" width="' + (5.6 * r[1]).toFixed(1) + '" height="26" rx="5" style="fill:' + r[2] + '"/>'
    + T(200 + 5.6 * r[1], i * 40 + 23, r[1].toFixed(1) + '%', { a: 'start', z: 17, b: r[3] ? 800 : 600, c: r[3] ? 'g' : 'ink' })).join('');
  slides.push({ part: 'p3', sub: 'WebExplorer: 구축', short: 'WebExplorer 구축', ax: [0],
    title: '초기 QA는 86.6%가 풀려 단서를 지우자\n**8B가 15.7로** 72B(12.0)를 넘었습니다',
    cues: [],
    foot: foot(pp('we') + ' §2 · §2.3 · §2.4 Table 1 · §3.2 · §4.1 · §4.2. ASearcher 데이터도 62.0%. RL 보상 = 0.2 · 형식 + 정답(DeepSeek-V3 판정).'),
    body: flowCard([['Wikipedia seed + BrowseComp-en 예시 3개', ''], ['모델이 검색 · 브라우징으로 탐색', '초기 QA 작성'], ['long-to-short 진화 최대 5회', '단서 삭제 · 흐리기', 1], ['정답 궤적 rejection sampling', 'QA 약 40K → SFT 약 13K · RL 약 12K']])
      + proof(800, '④ 통제 비교 없음: 초기 QA 대 진화 QA로 학습한 비교가 없음', inner(40, 70, 920, 18, '데이터 난도: Claude-4-Sonnet 정답률 (평균 턴 7.9 → 9.9)', 'b7 m') + sv(40, 102, 920, 240, hb)
        + inner(40, 346, 920, 18, 'headline: Qwen3-8B SFT 뒤 7.9 → RL 뒤 15.7, WebSailor-72B 12.0 · zh 32.0 대 30.1', 'b5 m'))
      + tail5(768, 172, '진화 QA의 도구 호출 분포는 BrowseComp-en과 여전히 차이 나고, Claude-4-Sonnet 정답률로는 진화 QA(67.1%)가 SailorFog-QA(35.0%)보다 쉬우며, 궤적 수집과 RL rollout은 live Google 검색과 Jina · Gemini 2.5 Flash 브라우징에 기댑니다. 뒤에 OpenResearcher는 이 live API 의존이 비싸고 재현되지 않는다고 지적했습니다',
        '질문 진화의 효과는 강한 모델의 풀이율과 평균 턴으로 먼저 보고, 학습 효과는 따로 대조 실험합니다', NOLIM) });
}
chg({ part: 'p3', sub: 'FORT-Searcher: 변화', short: 'FORT 변화', ax: [1],
  title: 'FORT-Searcher는 구조 복잡도 대신\n**실제 검색의 가장 싼 경로를** 막았습니다',
  why: '최근 합성은 hop 수 · 그래프 모양(WebShaper 등) · 계층 제약 · 증거 분산으로 의도한 난도를 높이지만, 단서가 지나치게 선택적이거나 상수가 드러나거나 solver가 사전지식으로 답을 알면 실제 검색에서는 싼 식별 경로가 남습니다',
  key: '질문 난도는 의도한 구조 복잡도가 아니라 검색으로 실제 쓸 수 있는 가장 싼 식별 경로가 정하므로, 합성 네 단계마다 shortcut을 막고 solver 궤적(검색 비용 · 답 노출 시점 · 증거 전 답 비율)으로 품질을 잰다고 봤습니다',
  head: '구조는 복잡한데 싸게 풀리는 질문을 막으려면?',
  left: ['WebShaper식 구조 확장 질문', ln(22, 60, 640, 19, '"2010년대 후반 유럽 영화제 최고상을 받고 아카데미 작품상을 받은 첫 비영어 영화가 된 작품의 감독이 태어난 도시는?"', 'b5')
    + ln(22, 236, 640, 20, '의도 4 hop · 실제는 "첫 비영어 작품상" 검색 한 번', 'b8 am')],
  op: '네 단계에서 shortcut 차단', op2: 'solver 궤적으로 진단',
  right: ['FORT 질문', ln(22, 60, 660, 19, '"2010년대 후반 유럽 영화제 최고상을 받았고, 감독의 이전 작품 하나가 열차를 배경으로 한 영화의 감독이 태어난 도시는?"', 'b5')
    + ln(22, 236, 660, 20, '단서 하나로는 후보가 여럿 · 교차해야 식별', 'b8 g')],
  foot: foot(pp('fort') + ' Abstract · §1 · §2.3. 질문은 설명용 예시.') });
myth({ part: 'p3', sub: 'FORT-Searcher: 통념 반례', short: 'FORT 반례', w: 960, gap: 118,
  title: '통념: 검색이 많이 드는 질문이 좋은 데이터입니다 →\nFORT: 같은 검색 비용에서 **차단 데이터가 63.9**입니다',
  head: '④ 통제 비교: teacher · 환경 · 궤적 3K · SFT 고정',
  fig: vbars([['공개 · 비용 30', 55.7, 'var(--soft2)', '55.7'], ['공개 · 비용 65', 59.7, 'var(--soft2)', '59.7'], ['공개 · 비용 100', 60.7, SUB, '60.7', 'amber'], ['FORT · 비용 100', 63.9, NEW, '63.9', 'g']], 50, 16, 30, 215, 150, 270),
  so: '질문은 검색 비용이 아니라 solver가 실제로 쓴 shortcut 유무로 거릅니다',
  notes: ['공개 데이터 6종(InfoSeek · DeepResearch-9K · MiroVerse-Voyager · DeepDive · OpenSeeker · REDSearcher)에서 solver의 평균 검색 비용별로 세트를 만들었습니다',
    '그림에서 읽은 근삿값(Fig. 3a, 주 solver): 데이터셋 평균 검색 비용 InfoSeek ≈12 · OpenSeeker ≈50 · REDSearcher ≈80 · FORT 100',
    '단서: 이 비교의 backbone 이름은 본문과 부록에서 찾지 못했습니다. 진단은 solver(DeepSeek-V4-Pro-0813)와 검색 인터페이스에 조건부입니다'],
  foot: foot(pp('fort') + ' §1 · §4.3.1 Table 3 · Fig. 3a. 세로축은 50에서 자름. Qwen3.5-397B solver 기준 데이터셋 진단 수치는 부록 Table 12.') });
{
  const bars = vbars([['전체 통제', 61.9, NEW, '61.9', 'g'], ['세 통제 제거', 58.1, 'var(--soft2)', '58.1'], ['여섯 통제 모두 제거', 54.9, SUB, '54.9', 'amber']], 50, 11, 60, 290, 180, 200);
  slides.push({ part: 'p3', sub: 'FORT-Searcher: 구축', short: 'FORT 구축', ax: [1],
    title: '구조로는 shortcut이 남아 단계마다 막자\n통제를 다 빼면 **61.9가 54.9로** 떨어집니다',
    cues: [],
    foot: foot(pp('fort') + ' §4.2 Table 2 · §4.3.2 · §4.3.3 Fig. 3b · 부록 D.1 Table 10 · D.6 Table 17. 세 통제 = 순환 초기화 · long-tail · 파생 사실. 세로축은 50에서 자름.'),
    body: flowCard([['엔티티 선택', '각 단계에서 shortcut 위험 차단', 1], ['증거 그래프 구성', '깊이 상한 4 · 노드 추가 예산 20', 1], ['질문 작성', '', 1], ['적대적 정제 1회 이하', 'shortcut-prone 초안의 70%를 고침', 1]])
      + proof(800, '④ 통제 비교: 같은 4B SFT, shortcut 통제만 제거 (BrowseComp)', sv(40, 64, 920, 250, bars)
        + inner(40, 316, 920, 18, '같은 제거로 정답률 64.2% → 92.0%, 증거 전 답 비율 12.7% → 26.1%(3,000문항). headline: 성공 궤적 40K로 SFT만 한 35B-A3B가 BrowseComp 83.3(backbone 62.9)', 'b5 m'))
      + tail5(768, 172, '진단은 특정 solver와 검색 인터페이스에 조건부이고 oracle 최소 비용이 아닙니다. 150문항 감사에서 정답 정확도는 94% 이상이지만, 처음 못 푼 초안을 정제한 질문의 답 유일성은 90%입니다. 기준선 대부분이 학습 데이터를 공개하지 않아 시스템 수준 통제 비교는 할 수 없다고 저자가 적습니다',
        '합성 질문은 hop 수가 아니라 solver의 실제 검색 비용과 답 노출 시점으로 걸러 냅니다', NOLIM) });
}

/* ---------- PART 4 장문 rubric ---------- */
mapSlide(PMAPCFG, 'p4', 4, '장문 rubric은 **보상 칸**을 정답 EM에서\n정책과 함께 진화하는 rubric으로 바꿨습니다', 'rubric 지도');
chg({ part: 'p4', sub: 'DR Tulu: 변화', short: 'DR Tulu 변화', ax: [3],
  title: 'DR Tulu는 짧은 정답 보상을\n**정책과 함께 진화하는 rubric으로** 바꿨습니다',
  why: '공개 deep research agent 대부분은 짧은 정답 QA로 RLVR을 해 장문 과제로 넘어가지 못합니다. 장문 4개 평균이 Search-R1-7B 14.9, ASearcher-Web-7B 10.3으로 한 번 검색해 붙이는 Qwen3-8B RAG(36.5)보다 낮습니다',
  key: 'rubric 생성기에 정책이 보지 못하는 검색 결과와 rollout 응답을 주면 생성과 검증 사이에 격차가 생기므로, 검색 기반 초기 rubric에 rollout을 대조한 긍정 · 부정 rubric을 더해 가면 보상이 판별력을 유지한다고 봤습니다',
  head: '정답 문자열이 없는 보고서를 채점하려면?',
  left: ['앞 보상: 짧은 정답 EM', ln(22, 60, 640, 20, '<b>질문</b>: ' + Q0, 'b5') + ln(22, 112, 640, 20, '<b>보상</b>: EM(답, "대구")', 'b5')
    + ln(22, 236, 640, 21, '보고서 질문에는 비교할 정답 문자열이 없음', 'b8 am')],
  op: '검색 기반 rubric + 진화', metric: '장문 4개 평균, 같은 RL', B: [54.8, '54.8 (일반 rubric)'], A: [56.7, '56.7 (검색 기반)'], keep: '같은 SFT checkpoint에서 RL 500 step',
  right: ['DR Tulu 장문 질문과 rubric', ln(22, 52, 660, 18, '<b>질문</b>: "봉준호 영화가 해외 시상식에서 받은 평가의 흐름을 정리하세요"', 'b5')
    + ln(22, 112, 660, 18, '<b>초기</b>: "황금종려상 수상 연도를 정확히 적는다" (검색으로 작성)', 'b5')
    + ln(22, 168, 660, 18, '<b>진화</b>: + 새로 찾은 근거를 쓴다 · − 검색 문서를 그대로 복사한다', 'b5')
    + ln(22, 244, 660, 19, '매 step 보상 분산이 0인 rubric은 지움', 'b8 g')],
  foot: foot(pp('drt') + ' Abstract · §3 · §3.1 · Table 1 · §6.2 Table 3. 질문과 rubric은 설명용 예시. 막대는 구축 장 ④와 같은 값이고, Before 막대는 짧은 정답 EM이 아니라 일반 rubric. 막대는 0에서 시작.') });
{
  const bars = vbars([['일반 rubric', 54.8, 'var(--soft2)', '54.8'], ['닫힌 책 rubric', 55.6, 'var(--soft2)', '55.6'], ['검색 기반 초기 rubric', 56.7, NEW, '56.7', 'g']], 53, 38, 60, 290, 180, 200);
  slides.push({ part: 'p4', sub: 'DR Tulu: 구축', short: 'DR Tulu 구축', ax: [3],
    title: '고정 rubric은 증거를 놓쳐 검색 기반으로 바꾸자\n같은 500 step에서 **56.7로 가장 높았습니다**',
    cues: [],
    foot: foot(pp('drt') + ' §4 · §5 · §6.2 Table 3 · Fig. 6 · Table 1 · 부록 A · G.2. Table 3은 장문 4개 평균, 세로축은 53에서 자름. Fig. 6은 HealthBench · SQAv2 · DRB 평균이고 값은 그림에서 읽은 근삿값(±0.2).'),
    body: flowCard([['SFT 궤적 16K', 'GPT-5 · 장문 + 단문 질문'], ['RL 프롬프트', 'SearchArena · OpenScholar 약 5K + RaR 4K'], ['질문마다 검색 기반 초기 rubric', '', 1], ['매 step rollout 대조로 rubric 추가 · 삭제', 'RLER', 1]])
      + proof(800, '④ 통제 비교: 같은 SFT checkpoint에서 RL 500 step, rubric만 다름', sv(40, 64, 920, 250, bars)
        + inner(40, 316, 920, 18, '진화 rubric(Fig. 6): 2,000 step ≈60.6 대 초기만 ≈57.8, 2,500 step ≈61.3 대 ≈59.5. 본문은 "최대 2점"으로 적습니다. headline: DR Tulu-8B SFT 53.9 → RL 65.6', 'b5 m'))
      + tail5(768, 172, '저자가 밝힌 한계는 학습 보상이 가장 높은 모델이 downstream에서 가장 좋지 않은 train-test 불일치, 학습 judge의 선호를 노린 reward hacking 가능성, 과학 도구로의 확장입니다. 학습 기록에는 live 검색 API의 rate limit 때문에 계산을 늘려도 RL이 빨라지지 않았다고 적습니다. 뒤에 DR Tulu 2가 이 rate limit을 첫 문제로 삼았습니다',
        '장문 보고서 보상은 고정 rubric 대신 검색 근거로 만든 rubric을 rollout에 맞춰 갱신합니다') });
}

/* ---------- PART 5 검색 환경 ---------- */
mapSlide(PMAPCFG, 'p5', 5, '검색 환경 갈래는 live 검색 API를\n**시뮬레이터와 로컬 말뭉치로** 바꿨습니다', '검색 환경 지도');
chg({ part: 'p5', sub: 'ZeroSearch: 변화', short: 'ZeroSearch 변화', ax: [4],
  title: 'ZeroSearch는 live 검색 엔진을\n**SFT한 LLM 시뮬레이터로** 바꿨습니다',
  why: '<b class="bl">출처: 다른 갈래</b> live 검색으로 RL하는 방식(DeepResearcher · WebThinker)은 문서 품질을 통제할 수 없고 API 비용이 큽니다. Qwen-2.5-7B 200 step(검색 약 64,000회)의 Google 비용은 $586.7입니다. 학습 질문은 Search-R1과 같은 NQ + HotpotQA입니다',
  key: 'LLM은 사전학습으로 세계 지식을 갖고 있고 실제 검색 엔진과의 차이는 주로 문체이므로, 가벼운 SFT로 검색 엔진을 흉내 내고 프롬프트 몇 단어로 유용 · 잡음 문서를 골라 내면 문서 품질을 커리큘럼으로 조절한다고 봤습니다',
  head: '실제 검색 없이 검색 RL을 돌리려면?',
  left: ['앞 환경: live 검색 API', ln(22, 60, 640, 20, '<b>질의</b>: "봉준호 출생지"', 'b5') + ln(22, 112, 640, 20, '<b>결과</b>: Google 상위 문서', 'b5')
    + ln(22, 236, 640, 21, '문서 품질을 고를 수 없고 호출마다 비용', 'b8 am')],
  op: '시뮬레이터 LLM이 문서 생성(프롬프트로 유용 · 잡음 선택)', metric: '7개 QA 평균 EM, 같은 3B', B: [32.81, '32.81 (Google)'], A: [34.47, '34.47 (SFT 14B)'], keep: 'Qwen-2.5-3B-Base · 같은 질문 · 평가는 모두 Google 검색',
  right: ['ZeroSearch 시뮬레이터 출력', ln(22, 60, 660, 19, '<b>useful</b>: "봉준호는 1969년 대구에서 태어났다 …"', 'b5') + ln(22, 120, 660, 19, '<b>noisy</b>: "봉준호 감독의 신작 촬영지는 …"', 'b5')
    + ln(22, 236, 660, 20, '학습이 진행될수록 잡음 문서 비율을 높임', 'b8 g')],
  foot: foot(pp('zs') + ' Abstract · §1 · §3.3 · §4.3 · §5.2 Table 4 · 부록 D Table 8. 문서 내용은 설명용 예시. 막대는 구축 장 ④와 같은 값이고 0에서 시작.') });
{
  const bars = vbars([['Google 학습', 32.81, 'var(--soft2)', '32.81'], ['프롬프트 14B', 31.50, 'var(--soft2)', '31.50'], ['SFT 7B', 33.53, 'var(--soft2)', '33.53'], ['SFT 14B', 34.47, BLUE, '34.47', 'blue']], 30, 36, 40, 225, 150, 200);
  slides.push({ part: 'p5', sub: 'ZeroSearch: 구축', short: 'ZeroSearch 구축', ax: [4],
    title: '실제 검색 없이 14B 시뮬레이터로 학습하자\n쉬운 QA에서 **34.47로 Google 학습을** 넘었습니다',
    cues: [],
    foot: foot(pp('zs') + ' §3.3 · §3.4 · §3.5 · §5.2 Table 4 · §5.5 Table 6 · §6 · 부록 D · F. 7개 QA 평균 EM, 세로축은 30에서 자름.'),
    body: flowCard([['실제 검색 엔진과의 다회 궤적 수집', ''], ['query-문서 쌍 · LLM judge 라벨', '유용 / 잡음', 1], ['시뮬레이터 경량 SFT', '7B · 14B'], ['RL: 문서 품질을 낮추는 커리큘럼', '보상은 EM 대신 F1(reward hacking 방지)', 1]])
      + proof(800, '④ 통제 비교: Qwen-2.5-3B-Base · 같은 질문 · 평가는 모두 Google', sv(40, 64, 920, 250, bars)
        + inner(40, 316, 920, 18, '커리큘럼 대 무작위(잡음 확률 0.5 고정): 같은 정책에서 34.47 대 32.59', 'b5 m'))
      + tail5(768, 172, '저자가 밝힌 한계는 시뮬레이터를 띄울 GPU 서버 비용이고, 사용률이 rollout과 업데이트 사이에서 들쭉날쭉합니다. 단서: 시뮬레이터 프롬프트에 질문과 정답이 들어가고, 평가는 NQ · HotpotQA류뿐이며 SFT-14B로도 MuSiQue 13.0입니다. 확인한 뒤 논문 중 ZeroSearch를 인용한 논문은 없고, 2026년 recipe는 실제 문서 로컬 말뭉치로 갔습니다',
        '시뮬레이터는 쉬운 QA의 검색 RL 비용을 줄일 때만 쓰고, 어려운 검색에는 실제 문서 환경을 씁니다') });
}
chg({ part: 'p5', sub: 'OpenResearcher: 변화', short: 'OR 변화', ax: [4, 5],
  title: 'OpenResearcher는 live API 궤적 합성을\n**말뭉치 구축과 오프라인 합성으로** 나눴습니다',
  why: '긴 deep research 궤적이 부족합니다. Search-R1 궤적은 2~5턴이고, 긴 궤적을 만드는 WebExplorer · MiroThinker는 live 검색 API에 기대 실패 경로도 비용을 내고, 웹이 바뀌어 재현이 어렵고, 증거를 언제 찾았는지 분석할 수 없습니다',
  key: '질문마다 정답 근거 문서를 한 번만 온라인으로 확보하고 궤적 합성은 오프라인으로 반복하면, FineWeb 1,500만 문서를 방해 문서로 둔 로컬 환경에서 비용 없이 재현 가능한 장기 궤적을 만들고 검색 사건까지 분석한다고 봤습니다',
  head: '긴 궤적을 싸게, 다시 돌려도 같게 만들려면?',
  left: ['WebExplorer의 궤적 수집', ln(22, 60, 640, 20, '<b>검색</b>: live Google', 'b5') + ln(22, 112, 640, 20, '<b>브라우징</b>: Jina · Gemini 2.5 Flash', 'b5')
    + ln(22, 236, 640, 21, '다시 돌리면 결과가 바뀌고 호출마다 비용', 'b8 am')],
  op: '말뭉치 구축 1회 → 오프라인 합성 반복',
  right: ['OpenResearcher 환경', ln(22, 52, 660, 19, '<b>말뭉치</b>: FineWeb 1,500만 문서(방해) + gold 문서 약 10K', 'b5')
    + ln(22, 104, 660, 19, '<b>gold 문서</b>: 질문과 정답을 이어 붙인 질의로 Serper에서 1회 수집', 'b5')
    + ln(22, 184, 660, 19, '<b>도구</b>: search · open · find', 'b5') + ln(22, 244, 660, 19, 'gold 문서를 언제 열었는지 궤적마다 기록', 'b8 g')],
  foot: foot(pp('or') + ' Abstract · §1 · §3.2.') });
{
  const tb = mtab([['지표', 'gold 문서 포함', 'gold 문서 제외'], ['gold 문서 hit', '29.54%', '1.73%'], ['궤적 정답률', '56.86%', '43.81%'], ['BrowseComp-Plus', '54.81', '6.35']], [0, 380, 640], 920, (i, j) => j === 1);
  slides.push({ part: 'p5', sub: 'OpenResearcher: 구축', short: 'OR 구축', ax: [4, 5],
    title: 'live API 궤적이 비싸 오프라인으로 나누자\ngold 문서를 빼면 **54.81이 6.35로** 무너집니다',
    cues: [],
    foot: foot(pp('or') + ' §3.1 · §3.2 · §4.1 · §4.2 · §4.3 · §4.4 Table 3 · §4.5 Table 4.'),
    body: flowCard([['MiroVerse-v0.1 질문 10% 추출', '약 6K'], ['gold 문서 수집 (온라인 1회)', '질문 + 정답 질의 · Serper', 1], ['GPT-OSS-120B 궤적 합성 (오프라인)', '97K+ · 검색 576만 회', 1], ['정답 궤적 약 55K로 SFT', 'Nemotron-3-Nano-30B-A3B']])
      + proof(800, '④ 통제 비교: 같은 30B-A3B SFT 설정, 말뭉치의 gold 문서만 다름', sv(40, 64, 920, 210, tb)
        + inner(40, 268, 920, 18, '정답 필터: 정답 궤적만 54.81 · 오답만 55.06 · 전체 54.46(저자: 순위를 과해석하지 않음)', 'b5 m')
        + inner(40, 308, 920, 18, 'headline: base 20.8 → 54.8, live BrowseComp 26.3. 같은 궤적을 API로 만들면 Serper $5,760 · SerpAPI $28,800', 'b5 m'))
      + tail5(768, 172, 'gold 문서를 질문과 정답으로 찾아 말뭉치가 정답을 알고 만들어지고, gold 문서가 없으면 무너지므로 새 질문마다 온라인 구축이 필요합니다. 질문 20% 넘게는 teacher 통과율이 0에 가깝고 RL 없이 SFT만 합니다. 뒤에 DR Tulu 2는 수백만 문서 말뭉치가 환경마다 만들고 서빙하기 비싸다고 지적했습니다',
        '오프라인 검색 환경을 만들 때는 질문마다 정답 근거 문서를 말뭉치에 먼저 넣습니다', NOLIM) });
}
chg({ part: 'p5', sub: 'DR Tulu 2: 변화', short: 'DRT2 변화', ax: [4, 2],
  title: 'DR Tulu 2는 live 검색 RL을\n**agent가 함께 짓는 로컬 환경으로** 바꿨습니다',
  why: 'live 검색 API는 rate limit 때문에 GPU를 늘려도 RL이 빨라지지 않습니다(DR Tulu의 보고). 대기 95번째 백분위는 207초로 로컬의 약 80배입니다. 로컬 대안 중 Wikipedia 인덱스(Search-R1)는 웹보다 검색이 쉽고, 수백만 문서(OpenResearcher)는 환경마다 만들고 서빙하기 비쌉니다',
  key: '코딩 agent가 저장소에서 과제와 환경을 함께 만들듯, agent가 문서 모음에서 질문 · verifier를 쓰고 그 질문에 칠 법한 하위 질의로 웹 문서를 한 번만 가져와 hard negative로 붙이면, 가벼운 로컬 말뭉치가 웹의 잡음을 흉내 낸다고 봤습니다',
  head: 'live web 없이도 웹만큼 어려운 검색 환경을 만들려면?',
  left: ['DR Tulu 학습: live 검색 API', ln(22, 60, 640, 20, 'rollout마다 수백 번 API 호출', 'b5') + ln(22, 112, 640, 20, '초당 300 요청 상한에서 rollout GPU 약 64개부터 처리량이 막힘', 'b5')
    + ln(22, 236, 640, 21, 'GPU를 늘려도 RL이 빨라지지 않음', 'b8 am')],
  op: '질문 · verifier · 말뭉치를 함께 합성',
  right: ['DR-Anything 환경', ln(22, 52, 660, 19, '<b>seed + 문서 모음</b> → 근거 fact → 질문 · verifier', 'b5')
    + ln(22, 104, 660, 19, '<b>hard negative</b>: 하위 질의로 웹 문서를 1회 수집', 'b5') + ln(22, 156, 660, 19, '<b>서빙</b>: BM25 로컬 검색', 'b5')
    + ln(22, 244, 660, 19, 'General Web 1,131 · Finance 100 · Science 100과제', 'b8 g')],
  foot: foot(pp('drt2') + ' Abstract · §1 · §3.3 · §4.1 · §4.3. 약 80배 ≈ 207 / 2.54.') });
myth({ part: 'p5', sub: 'DR Tulu 2: 통념 반례', short: 'DRT2 반례', w: 900, gap: 122,
  title: '통념: 강한 retriever로 학습해야 강한 agent입니다 →\nDR Tulu 2: 같은 4B에서 **BM25 학습이 41.9**입니다',
  head: '④ 통제 비교: 같은 4B · 질문, retriever만 다름',
  fig: vbars([['학습 전', 23.9, 'var(--soft2)', '23.9'], ['Qwen3-Embedding-8B로 학습', 22.7, SUB, '22.7', 'amber'], ['BM25로 학습', 41.9, BLUE, '41.9', 'blue']], 0, 6, 40, 280, 170, 280),
  so: '학습용 검색 환경은 일부러 어렵게(약한 retriever · hard negative) 둡니다',
  notes: ['평가는 live BrowseComp입니다. BM25 agent는 질문당 검색 57.1회에 포기 5.4%, dense agent는 30.3회에 포기 17.4%입니다',
    'BM25로 학습한 agent에 test 때 Qwen3-Embedding-8B를 주면 BrowseComp-Plus 63.1로 dense 학습 agent와 같습니다',
    '시뮬레이션 대 live 학습(Fig. 4a, 그림에서 읽은 근삿값, 200 update): FinSearchComp ≈53.5 대 ≈49 · BrowseComp ≈37.3 대 ≈34.5 · FS-Research ≈23.6 대 ≈23.1',
    '단서: 4B 모델 하나, General Web 한 환경, 400 update입니다. 저자 해석은 검색이 어려운 환경이 끈질긴 정보 탐색을 끌어낸다는 것입니다'],
  foot: foot(pp('drt2') + ' §2 · §6.1 Fig. 4a · §6.2 Table 2. Fig. 4a 값은 ±1.') });
{
  const bars = vbars([['학습 전', 24, 'var(--soft2)', '≈24'], ['Wikipedia', 29.0, 'var(--soft2)', '≈29.0'], ['근거 문서만', 27.2, 'var(--soft2)', '≈27.2'], ['DR-Anything', 37.4, BLUE, '≈37.4', 'blue']], 15, 7, 40, 225, 150, 200);
  slides.push({ part: 'p5', sub: 'DR Tulu 2: 구축', short: 'DRT2 구축', ax: [4, 2],
    title: 'live API가 RL을 막아 로컬 환경을 함께 짓자\nSFT 없는 4B가 **10개 평균 49.3**을 냈습니다',
    cues: [],
    foot: foot(pp('drt2') + ' §4.1 · §4.2 · §5.2 Table 1 · §6.1 Fig. 4b · §7. 막대는 Fig. 4b(live BrowseComp, 200 update)에서 읽은 근삿값(±1), 세로축은 15에서 자름. 약 260배 ≈ 4,548 / 17.52.'),
    body: flowCard([['seed + 문서 모음', 'Wikipedia · SEC filing · 과학 논문'], ['근거 fact → 질문 · verifier', '단답 verifier 또는 rubric', 1], ['hard negative 웹 문서 1회 수집', '구축 검색 35,030회 · $17.52', 1], ['BM25 로컬 서빙 · RL', 'judge Qwen3.8-27B']])
      + proof(800, '④ 통제 비교: 같은 질문, 학습 말뭉치만 다름 (Fig. 4b)', sv(40, 64, 920, 250, bars)
        + inner(40, 312, 920, 18, 'headline: DR-Tulu2-4B 10개 benchmark 평균 49.3(가장 강한 공개 agent 39.6). 더 강한 teacher 궤적으로 먼저 학습한 같은 Qwen3.5-4B 기반 QUEST-4B 35.4 · ABSeeker-4B 35.9. 검색비 $4,548 → $17.52', 'b5 m'))
      + tail5(768, 172, '원문에 한계 절은 없고 결론에 남은 가정을 적습니다. DR-Anything은 관심 문서 모음과 사용자 의도를 나타내는 seed를 요구하며, 저자는 이 가정을 얼마나 줄일 수 있는지를 다음 과제로 둡니다. Finance · Science 환경은 과제가 100개씩이고, 학습은 4B 모델 하나, 보상은 LLM judge입니다',
        'live web RL이 비용 · rate limit에 막히면 근거 문서에 hard negative를 붙인 로컬 환경으로 옮깁니다') });
}

/* ---------- PART 6 정리 ---------- */
{
  const H = ['데이터', '연도', '갈래', '깊게 판 축', '원천', '규모'];
  const cols = [230, 80, 150, 150, 560, 470];
  const A = [H, ['WebDancer', '2025', 'QA 합성', '주체 · 궤적', 'SimpleQA류 질문 재서술 · 웹 크롤링', 'e2hQA 40K · crawlQA 60K'],
    ['WebSailor', '2025', 'QA 합성', '주입 · 궤적', 'Wikidata 희귀 엔티티 그래프', 'cold start 2k 남짓 (총 규모 미보고)'],
    ['WebShaper', '2025', 'QA 합성', '주입 · 검증', 'offline Wikipedia seed + KP 형식화', 'seed 18k → 궤적 5,000'],
    ['ASearcher', '2025', 'QA 합성', '주체 · 검증', '공개 QA seed + agent 합성', '합성 25,624 + 공개 16k → 35k × 2'],
    ['WebExplorer', '2025', 'QA 합성', '주입', 'Wikipedia seed + 모델 탐색', 'QA 약 40K · SFT 13K · RL 12K'],
    ['FORT-Searcher', '2026', 'QA 합성', '검증', '엔티티 선택 · 증거 그래프', '성공 궤적 40K']];
  slides.push({ part: 'p6', sub: '요약표 ① QA 합성 갈래', short: '요약 ①', cues: [],
    title: 'QA 합성 갈래는 질문을 어렵게 만들다가\n**답 유일성과 shortcut 검증으로** 옮겨 갔습니다',
    foot: foot('규모는 각 논문의 원문 값.'),
    body: table(120, 352, cols, A, 72, 19, (i, j) => j === 3 && i > 0, .2) });
  const Bt = [H, ['Search-R1', '2025', '출발점', '보상', 'NQ + HotpotQA', '기존 학습셋 병합'],
    ['DR Tulu', '2025', '장문 rubric', '보상', 'SearchArena · OpenScholar 장문 질문', 'SFT 16K · RL 약 5K + RaR 4K'],
    ['ZeroSearch', '2025', '검색 환경', '환경', 'NQ + HotpotQA · SFT 시뮬레이터', '시뮬레이터 SFT 규모 미확인'],
    ['OpenResearcher', '2026', '검색 환경', '환경 · 궤적', 'FineWeb 1,500만 + gold 약 10K', '궤적 97K+'],
    ['DR Tulu 2', '2026', '검색 환경', '환경 · 주체', '문서 모음 + hard negative', '1,131 · 100 · 100과제']];
  slides.push({ part: 'p6', sub: '요약표 ② 출발점 · rubric · 환경', short: '요약 ②', cues: [],
    title: '보상은 EM에서 rubric으로, 환경은 live web에서\n**실제 문서 로컬 말뭉치로** 옮겨 갔습니다',
    foot: foot('규모는 각 논문의 원문 값. ZeroSearch 시뮬레이터 SFT 데이터 규모는 원문에서 확인하지 못함.'),
    body: table(120, 352, cols, Bt, 80, 20, (i, j) => j === 3 && i > 0, .2) });
}
{
  const rows = [['모델', '질문 데이터', '검색 환경', '규모'],
    ['DeepSeek-V3.2', '롱테일 엔티티에서 agent가 구성, 검증 agent가 "정답만 맞고 후보는 모두 틀린" 쌍만 남김', '실제 검색', 'RL 과제 50,275'],
    ['Nemotron 3 Ultra', 'Wikidata hub 4~8 hop 질문 + OpenResearcher 상업용 부분집합 + vendor 50~100회 검색 샘플', 'Tavily · 로컬 말뭉치', 'SFT · 궤적 수 비공개'],
    ['Olmo 3 Instruct', 'DR Tulu 파이프라인 질의', 'GPT-5 agent + Serper', 'SFT 궤적 6.6K'],
    ['Tongyi DeepResearch', 'random walk 그래프 · 웹 표 subgraph + 불확실성 증대 + 집합론 형식화 검증', '2024 Wikipedia 오프라인에서 검증 → 실제 환경', '비공개'],
    ['MiroThinker', 'MiroVerse-v0.1 (다음 장)', '—', '147,985 샘플']];
  slides.push({ part: 'p6', sub: '2026년 12월 채택 ① 공개 recipe', short: '채택: recipe',
    title: '공개 recipe는 검증형 합성 질문을 쓰고\n**검색 환경은 live API와 로컬로** 나뉩니다',
    cues: [cue('비공개 recipe', 'GLM-4.5(' + ref('arXiv:2508.06471', 'https://arxiv.org/abs/2508.06471') + ')는 지식 그래프 multi-hop과 선택적 난독화, ' + ref('Kimi-Researcher', 'https://moonshotai.github.io/Kimi-Researcher/') + '는 Pass@N 필터로 사소한 질문을 거른다고만 밝혀 표에서 뺐습니다')],
    foot: foot('DeepSeek-V3.2, 2025, arXiv:2512.02556 §3.2.3 · Nemotron 3 Ultra, 2026, arXiv:2606.15007 §3.1.1 · Olmo 3, 2025, arXiv:2512.13961 §5.2.1 · Tongyi DeepResearch, 2025, arXiv:2510.24701 §3.4 · ' + ref('MiroVerse-v0.1 데이터셋 카드', 'https://huggingface.co/datasets/miromind-ai/MiroVerse-v0.1') + '.'),
    body: table(120, 352, [260, 760, 400, 220], rows, 96, 19, (i, j) => j === 2 && (i === 2 || i === 4), .2) });
}
{
  const M = [['Voyager1.0 (자체 합성)', 59097, 'g'], ['MuSiQue', 29572, 'q'], ['HotpotQA', 12942, 'q'], ['WebWalkerQA-Silver', 10817, ''], ['MegaScience', 10615, ''], ['TaskCraft', 8890, ''],
    ['QA-Expert-Multi-Hop', 6187, 'q'], ['OneGen-MultiHopQA', 3289, 'q'], ['2WikiMultihopQA', 3001, 'q'], ['WikiTables', 1606, ''], ['WebShaper', 1514, 'k'], ['WebDancer', 455, 'k']];
  const g = M.map((m, i) => { const y = i * 40, c = m[2] === 'g' ? NEW : m[2] === 'q' ? 'var(--soft2)' : m[2] === 'k' ? BLUE : 'var(--soft)';
    return T(0, y + 22, m[0], { a: 'start', z: 17, b: 700, c: m[2] === 'k' ? 'blue' : 'ink' }) + '<rect x="250" y="' + (y + 4) + '" width="' + Math.max(3, 600 * m[1] / 59097).toFixed(1) + '" height="26" rx="5" style="fill:' + c + ';stroke:var(--soft2);stroke-width:1"/>'
      + T(262 + 600 * m[1] / 59097, y + 23, n0(m[1]), { a: 'start', z: 17, b: 700 }); }).join('');
  slides.push({ part: 'p6', sub: '2026년 12월 채택 ② MiroVerse 구성', short: '채택: MiroVerse',
    title: 'MiroVerse는 자체 합성과 기존 multi-hop QA가 77%이고\n**핵심 논문 데이터는 1.3%**입니다',
    cues: [],
    foot: foot(ref('MiroVerse-v0.1 데이터셋 카드', 'https://huggingface.co/datasets/miromind-ai/MiroVerse-v0.1') + '(12개 split, 합계 147,985). 77% ≈ (59,097 + 54,991) / 147,985, multi-hop QA = MuSiQue · HotpotQA · QA-Expert · OneGen · 2Wiki. 1.3% ≈ (1,514 + 455) / 147,985.'),
    body: cardS({ x: 120, y: 352, w: 1130, h: 588, d: .2, head: 'MiroVerse-v0.1 split별 샘플 수' }, sv(40, 84, 1050, 480, g))
      + cardS({ x: 1270, y: 352, w: 530, h: 588, d: .35, cls: 'gl', head: '읽는 법' },
        stat(36, 84, 460, '39.9%', '자체 엔진 합성 Voyager1.0', true) + stat(36, 214, 460, '37.2%', 'MuSiQue · HotpotQA 등 기존 multi-hop QA')
        + inner(36, 350, 460, 19, '파란 글자는 이 deck의 핵심 논문 데이터입니다', 'b5 m')
        + inner(36, 440, 460, 19, '<b class="g">그래서</b> MiroVerse를 받아 쓰면 핵심 논문 데이터는 거의 들어오지 않으므로 WebShaper 등은 따로 섞습니다', 'b5')) });
}
/* 남은 문제: 2026 후보는 ①과 ②만 한 줄씩 */
{
  const two = (o) => slides.push({ part: 'p6', sub: o.sub, short: o.short, title: o.title, cues: [], foot: foot(o.foot),
    body: o.C.map((c, i) => cardS({ x: 120 + i * 850, y: 352, w: 830, h: 588, d: .2 + i * .15, cls: i ? 'gl' : '', head: c[0] },
      inner(40, 86, 750, 18, '① 막힌 점', 'b8 m') + inner(40, 118, 750, 20, c[1], 'b5') + sep(300)
      + inner(40, 320, 750, 18, '② 핵심 통찰', 'b8 g') + inner(40, 352, 750, 20, c[2], 'b5'))).join('') });
  two({ sub: '남은 문제 ① 공개와 검증의 규모', short: '남은 문제: 공개',
    title: '남은 문제 하나는 공개 데이터로\n**검증된 장기 궤적을** 대량으로 만드는 것입니다',
    foot: 'OpenSeeker, 2026, arXiv:2603.15594 Abstract · SearchArt, 2026, arXiv:2607.24850 Abstract · §2. SearchArt의 데이터 규모는 원문에서 확인하지 못함.',
    C: [['OpenSeeker (2026-03)', '투명한 고품질 학습 데이터가 없어 고성능 search agent 개발을 대형 기업이 독점합니다', 'web graph 위상 확장과 엔티티 난독화로 QA를 만들고, 회고 요약으로 궤적 잡음을 걷어 낸 11.7k로 SFT한 뒤 데이터를 모두 공개합니다'],
      ['SearchArt (2026-07)', '확장 가능한 장기 과제가 부족하고, 중간 추론과 도구 사용을 평가하거나 교정하기 어렵습니다', '웹 문서와 자동 생성한 증거 그래프에서 QA와 궤적을 함께 만들고 QA 일관성 · 궤적 품질 · 근거 관련성을 검증합니다']] });
  two({ sub: '남은 문제 ② 의도한 난도와 실제 난도', short: '남은 문제: 난도',
    title: '다른 하나는 의도한 난도와\n**실제 난도를 맞추는 것**입니다',
    foot: 'Iris: Climbing to the Search Frontier, 2026, arXiv:2609.04304 §1 · §2.2 · §2.3 · GRADS, 2026, arXiv:2610.21167 Abstract.',
    C: [['Iris (2026-09)', '자연스러운 웹 질문은 학습에 너무 쉽고, 문자열 매칭만으로 단서가 풀립니다', '하이퍼링크 체인을 역으로 만들고 답이 아닌 엔티티를 서술형 참조로 바꾼 뒤, 기억으로는 못 풀고 근거가 있으면 푸는 질문만 남깁니다'],
      ['GRADS (2026-10)', '깊고 넓게 확장해도 새 증거가 답과 약하게만 연결돼 의도한 난도와 실제 난도가 어긋납니다', '답 뒤의 증거 · 추론 의존 그래프를 유지하며 관련 subgraph에 조건을 걸어 생성 · 검증하고, 보안 · SWE · 과학 문서로 넓힙니다']] });
  two({ sub: '남은 문제 ③ 유일성과 정책 맞춤', short: '남은 문제: 정책',
    title: '마지막은 답 유일성을 지키며\n**정책 수준에 맞춰 질문을 고르는 것**입니다',
    foot: 'Bathys: Advancing Deep Search Agents, 2026, arXiv:2611.32660 Abstract · Training at the Capability Frontier, 2026, arXiv:2612.28290 Abstract.',
    C: [['Bathys (2026-11)', 'deep search는 한 번의 검색이 아니라 반복 수집 · 질의 재구성 · 근거 기반 검증을 요구합니다', '단서마다 독립 검색이 필요한 간접 참조로 바꾸고, 증거 사슬을 보존해 단서들이 유일한 답을 가리키는지 확인합니다'],
      ['Training at the Capability Frontier (2026-12)', '검색을 익히려면 비싼 반복 검색과, agent가 자라도 계속 어려운 질문이 함께 필요합니다', '645M 문서 로컬 환경에서 현재 정책의 검색 시도로 난도를 재고, 그 결과로 다음 라운드 질문을 고릅니다']] });
}

/* ---------- 마무리 ---------- */
slides.push({ part: 'end', plain: true, title: '마무리', short: '마무리', cues: [],
  body: el({ cls: 'end-t' }, '끝') });

/* 데이터 장마다 오른쪽 위에 축 띠를 붙인다 */
slides.forEach((sl) => { if (sl.ax) { sl.body += axBand(sl.ax); delete sl.ax; } });

window.DECK = { parts: PARTS, slides };
