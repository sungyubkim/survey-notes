/* Writing deck.
 * 이 파일이 원본이고 deck.js는 저장소 루트의 tools/texify.mjs가 만든다.
 * 데이터마다 "변화 장"과 "구축 장"을 두고, 두 장의 오른쪽 위에 5칸 축 띠(길이 · 보상 · 다양성 · 궤적 · 사람글)를 붙여 깊게 판 축을 초록으로 칠한다.
 * 계보도의 갈래 색: 장문 출력 SFT 초록, 정답 없는 글의 RL 보상 파랑, 다양성 · slop 호박색 테두리, 사람 글 · 계획 궤적 진한 테두리. */
const NEW = 'var(--g)', SUB = 'var(--amber)', INK = 'var(--ink)';
/* 사용자 승인 예외(2026-12-21, PRINCIPLES "색"): 엔진 팔레트에 파란색이 없어 갈래 구분에만 --blue와 반투명 --bs를 쓴다.
 * 엔진 shell.css와 같은 선택자(:root, :root[data-theme=light])로 두 테마 값을 정의한다. 이 밖의 새 색 값은 쓰지 않는다. */
document.head.insertAdjacentHTML('beforeend', '<style>:root{--blue:#5AA9FF;--bs:rgba(90,169,255,.16)}:root[data-theme=light]{--blue:#1E64C8;--bs:rgba(30,100,200,.12)}.bl{color:var(--blue)}</style>');
const BLUE = 'var(--blue)';

/*@include deck-common*/
const PARTS = [
  { id: 'cover', tag: '', name: '표지' },
  { id: 'p1', tag: 'PART 1', name: '개요' },
  { id: 'p2', tag: 'PART 2', name: '장문 출력 SFT' },
  { id: 'p3', tag: 'PART 3', name: 'RL 보상' },
  { id: 'p4', tag: 'PART 4', name: '다양성 · slop' },
  { id: 'p5', tag: 'PART 5', name: '사람 글 · 궤적' },
  { id: 'p6', tag: 'PART 6', name: '정리' },
  { id: 'end', tag: '', name: '마무리' },
];
const cue = (k, h) => ({ k, h: '<span style="word-break:keep-all">' + h + '</span>', s: 0 });
const foot = (s) => '<span class="m">* ' + s + '</span>';
const slides = [];

/* ---------- 조립 부품 (10-instruction-following deck에서 가져옴) ---------- */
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
 * 글쓰기 과제 한 건이 학습 데이터가 되는 경로. 칸 아래 회색 글자는 축 띠의 축 이름이다. */
/* 칸: [x, y, w, h, 이름, 바꾼 PART, 점선, 칸 아래 축 이름] */
const PMAP = {
  human: [0, 236, 128, 44, '사람 글', [2, 4, 5], 0, '사람글'], inst: [0, 380, 128, 44, '글쓰기 지시'],
  pair: [190, 308, 128, 44, '지시 붙이기', [2]], sel: [380, 308, 128, 44, '과제 선별', [2, 3]], plan: [570, 308, 128, 44, '계획 · 사고', [2, 3, 5], 1, '궤적'],
  resp: [794, 178, 128, 44, '정답 작성', [2, 5], 0, '길이'], pref: [944, 178, 128, 44, '선호 쌍', [2, 4], 0, '다양성'], sft: [1094, 178, 128, 44, 'SFT · 선호', [2, 4]],
  rollout: [794, 438, 128, 44, 'policy rollout'], reward: [944, 438, 128, 44, '보상 계산', [3, 5], 0, '보상'], rl: [1094, 438, 128, 44, 'RL 학습', [3]] };
/* r = 0: [PART 번호, 이름, 바꾼 칸], r = 2~5: [데이터, 가리키는 칸, 바꾼 것] */
const PNOTES = {
  0: [[2, 'PART 2 장문 출력 SFT', '지시 · 계획 · 긴 정답'], [3, 'PART 3 RL 보상', '과제 선별 · 보상 · RL 학습'], [4, 'PART 4 다양성 · slop', '선호 쌍 가중 · 단일 토큰 쌍'], [5, 'PART 5 사람 글 · 궤적', '사람 글로 궤적 · 보상 · 정답']],
  2: [['Suri', ['human', 'pair', 'pref', 'sft'], '역번역 지시 x_w와 뒤집은 x_l'], ['LongWriter', ['sel', 'plan', 'resp'], 'AgentWrite 계획 뒤 초장문 정답']],
  3: [['Writing-Zero', ['reward', 'rl'], 'pairwise GenRM 승패 ±1'], ['Writing-RL', ['sel', 'reward', 'rl'], 'margin 선택 · 기준 답안 커리큘럼'], ['LongWriter-Zero', ['sel', 'plan', 'reward'], 'think 뒤 길이 · 품질 · 형식 RM']],
  4: [['Diverse CW', ['human', 'pref', 'sft'], 'deviation으로 쌍 손실 가중'], ['Antislop', ['pref', 'sft'], '금지 위치의 단일 토큰 쌍']],
  5: [['VR-CLI', ['human', 'plan', 'reward'], '다음 장 PPL 감소율 보상'], ['REER', ['human', 'plan'], 'PPL 최소 사고 궤적 탐색'], ['LongPage', ['human', 'plan', 'resp'], '책 scaffold · 사람 원문 정답']] };
/* 고정 선: 두 원천이 지시 붙이기 · 과제 선별 · 계획을 거쳐 SFT · 선호와 RL로 갈리고, 정책이 기준 답안을 이기면 더 강한 기준으로 돌아가는 고리(Writing-RL) */
const PWIRES = (() => { const ar = (x1, y1, x2, y2) => AR(x1, y1, x2, y2, 'var(--mute)', 2), ln = (x1, y1, x2, y2) => L(x1, y1, x2, y2, 'stroke:var(--mute);stroke-width:2');
  return B(-20, 110, 1270, 480, 'var(--line)', 'var(--soft)', 20) + T(0, 140, '글쓰기 과제 한 건이 학습 데이터가 되기까지', { a: 'start', z: 17, b: 700, c: 'mute' })
    + [258, 402].map((y) => ln(128, y, 150, y)).join('') + ln(150, 258, 150, 402) + ar(150, 330, 189, 330)
    + [[318, 379], [508, 569]].map(([a, b]) => ar(a, 330, b, 330)).join('')
    + ln(698, 330, 770, 330) + ln(770, 200, 770, 460) + ar(770, 200, 793, 200) + ar(770, 460, 793, 460)
    + [922, 1072].map((a) => ar(a, 200, a + 21, 200) + ar(a, 460, a + 21, 460)).join('')
    + ln(1158, 482, 1158, 545) + ln(1158, 545, 1040, 545) + ar(1040, 545, 1040, 483) + T(1158, 572, '정책이 이기면 더 강한 기준 답안', { a: 'end', z: 16, b: 700, c: 'mute' }); })();
const PMAPCFG = { M: PMAP, notes: PNOTES, wires: PWIRES, nx: 1300, ny: 350, z: 18, sub: '파이프라인 지도',
  foot: ['초록 테두리 = 이 deck의 데이터가 바꾼 칸, 번호 = 바꾼 PART. 칸 아래 회색 글자는 축 띠의 축 이름. 점선 칸은 일부 데이터에만 있음. 데이터마다 거치지 않는 칸이 있는 개념도.',
    '초록 테두리 = 이 PART의 데이터가 바꾼 칸, 번호 = 오른쪽 데이터, 흐린 글자 = 다른 PART에서 바꾼 칸. 칸 아래 회색 글자는 축 띠의 축 이름. 점선 칸은 일부 데이터에만 있음. 데이터마다 거치지 않는 칸이 있는 개념도.'] };
/* 샘플 안의 줄: 글자 크기 z, 색 class */
const ln = (x, y, w, z, html, cls) => inner(x, y, w, z, html, cls || 'b5');
/* 샘플 안의 코드 블록: 줄 배열을 회색 판 위에 쓴다 */
const code = (x, y, w, lines, z) => { z = z || 19; return '<div class="abs" style="left:' + x + 'px;top:' + y + 'px;width:' + w + 'px;height:' + (lines.length * z * 1.6 + 24) + 'px;border-radius:10px;background:var(--soft)"></div>'
  + lines.map((t, i) => inner(x + 20, y + 12 + i * z * 1.6, w - 40, z, t, 'b7 nw')).join(''); };
/* 축 띠: 5칸 중 on에 든 칸만 초록 */
const AX = ['길이', '보상', '다양성', '궤적', '사람글'];
const AXN = ['출력 길이', '보상 형식', '다양성과 slop', '계획 · 추론 궤적', '사람 글 근거'];
const axStrip = (x, y, on, cw) => { cw = cw || 80; return AX.map((a, i) => { const hi = on.indexOf(i) >= 0;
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
  suri: ['Suri: Multi-constraint Instruction Following for Long-form Text Generation', 2024, '2406.19371'],
  lw: ['LongWriter: Unleashing 10,000+ Word Generation from Long Context LLMs', 2024, '2408.07055'],
  dcw: ['Modifying Large Language Model Post-Training for Diverse Creative Writing', 2025, '2503.17126'],
  vr: ['Learning to Reason for Long-Form Story Generation (VR-CLI)', 2025, '2503.22828'],
  wz: ['Writing-Zero: Bridge the Gap Between Non-verifiable Tasks and Verifiable Rewards', 2025, '2506.00103'],
  wrl: ['Writing-RL: Advancing Long-form Writing via Adaptive Curriculum Reinforcement Learning', 2025, '2506.05760'],
  lwz: ['LongWriter-Zero: Mastering Ultra-Long Text Generation via Reinforcement Learning', 2025, '2506.18841'],
  rar: ['Rubrics as Rewards: Reinforcement Learning Beyond Verifiable Domains (RaR)', 2025, '2507.17746'],
  reer: ['Reverse-Engineered Reasoning for Open-Ended Generation (REER)', 2025, '2509.06160'],
  anti: ['Antislop: A Comprehensive Framework for Identifying and Eliminating Repetitive Patterns in Language Models', 2025, '2510.15061'],
  hub: ['RubricHub: A Comprehensive and Highly Discriminative Rubric Dataset via Automated Coarse-to-Fine Generation', 2026, '2601.08430'],
  lp: ['Towards Human-Level Book-Writing Capability (LongPage)', 2026, '2605.17064'],
};
const pp = (k) => paper.apply(null, P[k]);

/* ---------- 표지 ---------- */
slides.push({ part: 'cover', plain: true, title: 'Writing', short: '표지', cues: [],
  body: el({ cls: 'cover-green', rel: true, k: 'wipe' }) + coverBlocks()
    + el({ cls: 'cover-meta', d: .5 }, '2026-12')
    + el({ tag: 'h1', cls: 'cover-title', d: .45, style: 'top:360px;font-size:104px;line-height:1.15' }, 'Writing')
    + el({ x: 128, y: 700, d: .8, cls: 'b7', style: 'font-size:30px;color:var(--k)' }, 'Suri · LongWriter에서 rubric 보상과 사람 글 근거까지 · 핵심 데이터 10개') });

/* ---------- PART 1 개요 ---------- */
{
  const K = [['장문 출력 SFT', '2024-06 ~ 2024-08', '긴 정답을 어디서 얻나', '사람 장문에 지시를 역번역하거나 LLM이 계획해 써서 <b class="g">출력 길이 상한</b>을 올렸습니다', [['Suri', '사람 장문 + 역번역'], ['LongWriter', 'AgentWrite 6k']], 'gl'],
    ['정답 없는 글의 RL 보상', '2025-06 ~ 2026-01', '품질을 무엇으로 채점하나', 'pairwise GenRM, 기준 답안 비교, 길이 · 품질 · 형식 RM을 거쳐 <b class="bl">프롬프트별 rubric</b>까지 왔습니다', [['Writing-Zero', 'pairwise GenRM'], ['Writing-RL', '기준 답안'], ['LongWriter-Zero', '세 보상 RM'], ['RaR · RubricHub', '14 deck']], ''],
    ['다양성과 slop', '2025-03 ~ 2025-10', '균질화 · 상투어를 어떻게 막나', '드문 응답 가중과 <b class="am">단일 토큰 선호</b>로 품질을 지키며 줄입니다', [['Diverse CW', 'deviation 가중'], ['Antislop', 'FTPO']], ''],
    ['사람 글과 계획 궤적', '2025-03 ~ 2026-05', '사람 글을 어디에 쓰나', '사람 글을 <b>보상 기준 · 궤적 탐색 · 책 정답</b>으로 씁니다', [['VR-CLI', '다음 장 PPL 보상'], ['REER', 'PPL 최소 궤적'], ['LongPage', '책 scaffold']], '']];
  slides.push({ part: 'p1', sub: '결론', title: '글쓰기 데이터는 긴 출력 SFT에서 출발해\n**정답 없는 글의 보상**으로 옮겨 갔습니다', short: '결론',
    cues: [cue('범위', '긴 입력은 11 deck, rubric 일반론과 RaR · RubricHub 논문 장은 14 deck, 혼합은 17 deck이 다룹니다')],
    body: K.map((k, i) => cardS({ x: 120 + i * 425, y: 352, w: 405, h: 440, d: .2 + i * .08, cls: k[5], head: k[0] },
      inner(24, 76, 357, 18, k[1], 'b7 m') + inner(24, 106, 357, 22, k[2], 'b8') + inner(24, 146, 357, 18, k[3], 'b5')
      + sep(250) + k[4].map((m, j) => inner(24, 264 + j * 40, 357, 18, '<b>' + m[0] + '</b> <span class="m">' + m[1] + '</span>', 'b5')).join(''))).join('')
      + cardS({ x: 120, y: 812, w: 1680, h: 128, d: .6, cls: 'gl', head: '2026년 12월 표준과 남은 문제' },
        inner(40, 72, 1600, 19, '계획 · 추론 궤적이 담긴 SFT 뒤에 rubric이나 pairwise judge 보상으로 GRPO 계열 RL을 합니다. 남은 문제는 rubric reward hacking과 rubric으로 표현하기 어려운 선호입니다', 'b5')) });
}
/* 동기 ① 출력 길이 */
{
  const U = [['Suri', '사람이 쓴 장문을 정답으로'], ['LongWriter', 'LLM이 문단별로 계획해 쓴 장문을 정답으로'], ['LongWriter-Zero', 'SFT 정답 없이 길이 보상 RL로']];
  slides.push({ part: 'p1', sub: '왜 어려운가 ① 출력 길이', short: '동기: 길이',
    title: '긴 글을 요청해도 출력은\n**2,000 words 근처에서 끊깁니다**',
    cues: [cue('이어지는 장', 'PART 2의 Suri · LongWriter와 PART 3의 LongWriter-Zero가 이 문제를 다룹니다')],
    foot: foot('요청과 출력은 설명용 예시. 오른쪽 위 수치는 ' + pp('lw') + ' Abstract · §1 · §2 Fig. 1.'),
    body: cardS({ x: 120, y: 352, w: 1000, h: 588, d: .2, head: '10,000 words를 요청한 한 건' }, inner(30, 84, 940, 22, '"조선 후기 상업사를 <b class="g">10,000 words</b>로 써 주세요"', 'b8')
        + '<div class="abs" style="left:30px;right:30px;top:150px;height:200px;border-radius:12px;background:var(--soft)"></div>'
        + inner(52, 166, 896, 19, '1장 시전과 난전 … 2장 보부상 … 3장 개성상인 …', 'b5') + inner(52, 214, 896, 19, '… 이상으로 조선 후기 상업의 흐름을 살펴보았습니다.', 'b5')
        + inner(52, 290, 896, 20, '출력 약 2,000 words에서 결론을 내고 끝남', 'b8 am')
        + inner(30, 384, 940, 19, '100K tokens 입력을 처리하는 모델 8개가 모두 최대 출력 약 2,000 words에서 멈췄습니다', 'b5')
        + inner(30, 440, 940, 19, 'WildChat 프롬프트의 1% 이상이 이보다 긴 출력을 요구합니다', 'b5 m'))
      + cardS({ x: 1140, y: 352, w: 660, h: 588, d: .35, cls: 'gl', head: '긴 정답을 어디서 얻나' }, U.map((u, i) => '<div class="abs" style="left:24px;right:24px;top:' + (80 + i * 160) + 'px;height:144px;border-radius:12px;background:var(--soft)"></div>'
        + inner(46, 96 + i * 160, 570, 21, u[0], 'b8 g') + inner(46, 136 + i * 160, 570, 19, u[1], 'b5')).join('')) });
}
/* 동기 ② 정답 없음 */
{
  const J = [['pairwise GenRM', 'Writing-Zero: 두 글 중 어느 쪽이 나은가'], ['기준 답안 비교', 'Writing-RL: 강한 모델의 글과 겨룸'], ['세 보상 RM', 'LongWriter-Zero: 길이 · 품질 · 형식'], ['사람 글 perplexity', 'VR-CLI: 실제 다음 장을 얼마나 잘 예측하나']];
  slides.push({ part: 'p1', sub: '왜 어려운가 ② 정답 없음', short: '동기: 정답 없음',
    title: '같은 요청의 두 글 중 어느 쪽이 나은지\n**규칙으로 채점할 수 없습니다**',
    cues: [cue('이어지는 장', 'PART 3의 세 보상과 PART 5의 VR-CLI가 이 채점을 다룹니다')],
    foot: foot('요청과 두 글은 설명용 예시.'),
    body: cardS({ x: 120, y: 352, w: 1000, h: 588, d: .2, head: '"가을을 주제로 네 줄 시를 써 주세요"' },
        '<div class="abs" style="left:30px;width:455px;top:84px;height:270px;border-radius:12px;background:var(--soft)"></div>'
        + inner(52, 100, 410, 19, '<b>글 A</b>', 'b5') + inner(52, 136, 410, 19, '붉은 잎이 떨어진다<br>바람이 차갑다<br>가을이 왔다<br>나는 쓸쓸하다', 'b5')
        + '<div class="abs" style="left:515px;width:455px;top:84px;height:270px;border-radius:12px;background:var(--soft)"></div>'
        + inner(537, 100, 410, 19, '<b>글 B</b>', 'b5') + inner(537, 136, 410, 19, '감나무 끝에 남은 하나<br>까치가 먼저 와 있다<br>어머니는 장대를 내려놓고<br>그냥 두자, 하신다', 'b5')
        + inner(30, 384, 940, 20, '네 줄 · 가을 주제는 둘 다 지켰고, 어느 쪽이 나은지는 사람마다 다릅니다', 'b8 am')
        + inner(30, 440, 940, 19, '수학의 정답 비교나 IF의 검증 함수 같은 규칙 채점이 품질에는 통하지 않습니다', 'b5 m'))
      + cardS({ x: 1140, y: 352, w: 660, h: 588, d: .35, cls: 'gl', head: '데이터가 고른 채점 방식' }, J.map((u, i) => '<div class="abs" style="left:24px;right:24px;top:' + (80 + i * 122) + 'px;height:110px;border-radius:12px;background:var(--soft)"></div>'
        + inner(46, 92 + i * 122, 570, 20, u[0], 'b8 bl') + inner(46, 128 + i * 122, 570, 18, u[1], 'b5')).join('')) });
}
/* 동기 ③ 균질화 · slop */
{
  const O = [['Diverse creative writing (§5.2)', 'GPT-4o · Claude-3.5-Sonnet · DeepSeek-R1이 “보상은 높고 다양성은 낮은” 한 군집을 이룹니다'], ['Antislop (Table 1)', 'gemma-3-12b는 “elara”를 사람 글보다 85,513배, “heart hammered ribs”를 1,192배 자주 씁니다'], ['LongWriter-Zero (부록 A.6)', '보상 모델이 좋아하는 상투적 첫 문장과 살짝 바꾼 반복 문단이 RL 중에 늘어납니다']];
  slides.push({ part: 'p1', sub: '왜 어려운가 ③ 균질화 · slop', short: '동기: slop',
    title: '품질 점수를 올릴수록 같은 요청의 출력이\n**비슷해지고 상투어가 반복됩니다**',
    cues: [cue('이어지는 장', 'PART 4의 Diverse creative writing · Antislop과 LongWriter-Zero 구축 장이 이 문제를 잽니다')],
    foot: foot('요청과 출력은 설명용 예시. 오른쪽은 각 원문이 보고한 현상(위치는 괄호).'),
    body: cardS({ x: 120, y: 352, w: 1000, h: 588, d: .2, head: '"용이 나오는 짧은 이야기를 써 주세요" × 3번' },
        [1, 2, 3].map((n, i) => '<div class="abs" style="left:30px;right:30px;top:' + (84 + i * 96) + 'px;height:84px;border-radius:12px;background:var(--soft)"></div>'
          + inner(52, 98 + i * 96, 896, 19, '출력 ' + n + ': ' + ['Elara의 심장이 갈비뼈를 두드렸다. 용은 …', 'Elara는 숨을 삼켰다. 심장이 갈비뼈를 두드렸다 …', '마을 끝에서 Elara의 심장이 갈비뼈를 두드렸다 …'][i], 'b5')).join('')
        + inner(30, 384, 940, 20, '이름 · 장면 · 표현이 세 번 모두 같습니다', 'b8 am')
        + inner(30, 440, 940, 19, '보상이 높은 응답으로 모이면 다양성이 줄고, 모델 특유의 상투어(slop)가 굳습니다', 'b5 m'))
      + cardS({ x: 1140, y: 352, w: 660, h: 588, d: .35, cls: 'gl', head: '원문이 잰 같은 현상' }, O.map((u, i) => '<div class="abs" style="left:24px;right:24px;top:' + (80 + i * 160) + 'px;height:144px;border-radius:12px;background:var(--soft)"></div>'
        + inner(46, 94 + i * 160, 570, 20, u[0], 'b8') + inner(46, 130 + i * 160, 570, 18, u[1], 'b5')).join('')) });
}
/* 계보도: 가로 띠는 갈래, 띠 안은 왼쪽에서 오른쪽으로 시간순. 라벨은 앞 데이터의 남은 한계, "출처:"는 문제가 앞 노드 밖에서 왔음을, "재료:" 점선은 데이터만 가져다 썼음을 뜻한다 */
{
  const W = 210, H = 56, K = [320, 570, 820, 1070, 1320, 1570];
  const LY = [30, 150, 290, 410], CY = 520;
  const ST = { s: [NEW, 'var(--gs)'], a: [SUB, 'var(--soft)'], k: [INK, 'var(--soft)'], r: [BLUE, 'var(--bs)'], c: ['var(--soft2)', 'none'] };
  const X = (k) => K[k] - W / 2;
  const nd = (k, l, name, sub, t) => { const x = X(k), y = LY[l]; return B(x, y, W, H, ST[t][0], ST[t][1], 10) + T(x + W / 2, y + 24, name, { z: name.length > 13 ? 18 : 20, b: 800 }) + T(x + W / 2, y + 47, sub, { z: 15, b: 500, c: 'mute' }); };
  const LN = [['장문 출력 SFT', '', 'g'], ['사람 글 · 계획 궤적', '같은 발상 · 서로 인용 없음', 'ink'], ['정답 없는 글의', 'RL 보상', 'blue'], ['다양성과 slop', '서로 인용 없음', 'amber']];
  let s = LN.map((n, i) => T(0, LY[i] + 24, n[0], { a: 'start', z: 17, b: 800, c: n[2] }) + (n[1] ? T(0, LY[i] + 46, n[1], { a: 'start', z: i === 2 ? 17 : 14, b: i === 2 ? 800 : 600, c: i === 2 ? 'blue' : 'mute' }) : '')).join('')
    + T(0, CY + 30, '2026 후보', { a: 'start', z: 17, b: 700, c: 'mute' });
  s += [[0, 0, 'Suri', '사람 장문 · 2024-06', 's'], [1, 0, 'LongWriter', 'AgentWrite · 2024-08', 's'],
    [2, 1, 'VR-CLI', '다음 장 PPL · 2025-03', 'k'], [4, 1, 'REER', 'PPL 최소 궤적 · 2025-09', 'k'], [5, 1, 'LongPage', '책 scaffold · 2026-05', 'k'],
    [0, 2, 'Writing-Zero', 'GenRM · 2025-06', 'r'], [2, 2, 'Writing-RL', '기준 답안 · 2025-06', 'r'], [3, 2, 'LongWriter-Zero', '세 보상 RM · 2025-06', 'r'], [4, 2, 'RaR', '14 deck · 2025-07', 'r'], [5, 2, 'RubricHub', '14 deck · 2026-01', 'r'],
    [2, 3, 'Diverse CW', 'deviation 가중 · 2025-03', 'a'], [4, 3, 'Antislop', 'FTPO · 2025-10', 'a']].map((a) => nd.apply(null, a)).join('');
  s += [['COIG-Writer', '중국어 역추출'], ['DPWriter', '계획 분기 다양성'], ['POLARIS', '사람 글 anchor'], ['Multi-Genre', '13개 장르'], ['RISE-RL', 'rubric 유도 탐색'], ['CreativePreferences', '암묵 선호'], ['Rubric Curriculum RL', 'rubric curriculum']]
    .map((c, i) => B(190 + i * 213, CY, 200, 48, ST.c[0], ST.c[1], 10, 1) + T(290 + i * 213, CY + 21, c[0], { z: c[0].length > 13 ? 15 : 18, b: 800, c: 'mute' }) + T(290 + i * 213, CY + 41, c[1], { z: 15, b: 500, c: 'mute' })).join('');
  const E = (x1, y1, x2, y2, c, d) => AR(x1, y1, x2, y2, c, 2.5, d);
  const PL = (pts, c, d) => pts.slice(0, -2).map((p, i) => L(p[0], p[1], pts[i + 1][0], pts[i + 1][1], 'stroke:' + c + ';stroke-width:2.5' + (d ? ';stroke-dasharray:7 5' : ''))).join('')
    + E(pts[pts.length - 2][0], pts[pts.length - 2][1], pts[pts.length - 1][0], pts[pts.length - 1][1], c, d);
  const wd = (t) => t.replace(/<[^>]+>/g, '').split('').reduce((a, ch) => a + (ch.charCodeAt(0) > 0x2000 ? 14.6 : 7.6), 0);
  const lab = (x, y, lines, a, c) => lines.map((t, i) => { const w = wd(t), x0 = a === 'end' ? x - w : a === 'start' ? x : x - w / 2;
    return '<rect x="' + (x0 - 4).toFixed(1) + '" y="' + (y + i * 18 - 13) + '" width="' + (w + 8).toFixed(1) + '" height="17" rx="3" style="fill:var(--bg);opacity:.85"/>' + T(x, y + i * 18, t, { a, z: 15, b: 600, c: c || 'ink' }); }).join('');
  const L0m = LY[0] + 28, top2 = LY[2] - 2, MY = 252;
  const e = lab(K[0], 18, ['출처: 외부 · 다중 제약 + 장문 데이터 부재'], 'middle', 'mute')
    + lab(K[2], 136, ['출처: 외부 · 이야기에는 RL 보상 신호가 없음'], 'middle', 'mute')
    + lab(K[4], 226, ['출처: 외부 · RL 보상 · 증류 한계'], 'middle', 'mute')
    + lab(1680, 226, ['출처: 외부 · assistant 정렬 문체'], 'end', 'mute')
    + lab(X(0), 368, ['출처: 외부 · scalar RM의 해명 · 길이 hacking'], 'start', 'mute')
    + lab(K[4], 274, ['출처: 외부 · RLVR은 수학 · 코드만'], 'middle', 'mute')
    + lab(K[2], 488, ['출처: 외부 · post-training의 다양성 하락'], 'middle', 'mute')
    + lab(K[4], 488, ['출처: 외부 · 토큰 금지 · DPO의 실패'], 'middle', 'mute')
    /* 1 Suri → LongWriter (부분 연결) */
    + E(X(0) + W, L0m, X(1) - 2, L0m, NEW) + lab(445, 112, ['역번역 지시가 실제 요청과 어긋남', 'S_l 44.8 (LongWriter 재현)'], 'middle')
    /* 4 Suri → Writing-RL, 3 LongWriter → Writing-RL (합류) */
    + L(250, LY[0] + H, 250, MY, 'stroke:' + BLUE + ';stroke-width:2.5') + L(610, LY[0] + H, 610, MY, 'stroke:' + BLUE + ';stroke-width:2.5')
    + PL([[250, MY], [790, MY], [790, top2]], BLUE) + lab(258, 196, ['사람 전문가 모방 상한 · 저작권(외부 인용)'], 'start', 'blue')
    + lab(620, 236, ['SFT 모방 상한 · 12k→24k에서 82.17→82.00'], 'start', 'blue')
    /* 2 LongWriter → LongWriter-Zero */
    + PL([[X(1) + W, LY[0] + 18], [1040, LY[0] + 18], [1040, top2]], BLUE) + lab(860, 40, ['합성 SFT의 teacher 상한 · 단조로운 구조'], 'middle', 'blue')
    /* 7 LongWriter ⇢ REER (재료) */
    + PL([[X(1) + W, LY[0] + 44], [1290, LY[0] + 44], [1290, LY[1] - 2]], 'var(--mute)', 1) + lab(1300, 104, ['재료: LongWriter6K를 query 원천으로'], 'start', 'mute')
    /* 5 LongWriter-Zero ⇢ Writing-RL (v2에서 추가, 시간 역방향) */
    + E(X(3), LY[2] + 28, X(2) + W + 2, LY[2] + 28, BLUE, 1) + lab(945, 368, ['정적 RM이 정책 발전에 못 따라감', '(Writing-RL v2에서 추가)'], 'middle', 'blue')
    /* 6 RaR → RubricHub */
    + E(X(4) + W, LY[2] + 28, X(5) - 2, LY[2] + 28, BLUE) + lab(1445, 368, ['의학 · 과학 rubric뿐 · writing 없음'], 'middle', 'blue');
  slides.push({ part: 'p1', sub: '계보도', title: '네 갈래가 각자 출발했고\n**보상 갈래가 rubric으로** 이어졌습니다', short: '계보도',
    cues: [cue('읽는 법', '라벨은 앞 데이터의 남은 한계이고, 띠 안의 노드는 왼쪽에서 오른쪽으로 시간순입니다')],
    foot: foot('"출처:" = 문제가 앞 노드 밖에서 옴, 점선 "재료:" = 데이터만 가져다 씀, 점선 화살표 = 시간 역방향(v2 인용). 라벨 근거: LongWriter §4.3.2 Table 4, Writing-RL §1 · Table 1, LongWriter-Zero Abstract · §1, REER §2.3.1, RubricHub §1. 사람 글 갈래의 VR-CLI와 REER는 같은 목적(사람 글의 perplexity를 낮추는 계획)을 쓰지만 서로 인용하지 않음.'),
    body: svg(120, 326, 1680, 590, G(.15, s) + G(.3, e)) });
}
/* 차별점 축 */
{
  const axCard = (x, w, i, def, ex, rival, d) => cardS({ x, y: 352, w, h: 588, d, head: AXN[i] },
    sv(30, 84, w - 60, 50, axStrip(0, 0, [i])) + inner(30, 146, w - 60, 21, def, 'b7')
    + '<div class="abs" style="left:30px;right:30px;top:226px;height:206px;border-radius:12px;background:var(--soft)"></div>' + inner(52, 242, w - 104, 19, ex, 'b5')
    + inner(30, 454, w - 60, 19, rival, 'b5 m'));
  slides.push({ part: 'p1', sub: '차별점 축 ① 데이터 쪽', short: '축: 데이터',
    title: '데이터 쪽 세 축은 출력 길이, 계획 · 추론 궤적,\n**사람 글 근거**입니다',
    cues: [cue('축 띠 읽는 법', '데이터 장 오른쪽 위 다섯 칸 띠에서 그 데이터가 깊게 판 축만 초록입니다')],
    foot: foot('예시 상자의 내용은 설명용 예시.'),
    body: axCard(120, 540, 0, '한 번에 얼마나 긴 글을 일관되게 쓰는가', '정답 출력 2,000 words<br>→ 정답 10,000 words 이상<br>→ 책 한 권', '경쟁 지점: SFT 정답의 길이 상한 늘리기, 길이 준수를 보상에 넣기', .2)
      + axCard(690, 540, 3, '쓰기 전 계획이나 사고를 데이터에 담는가', '(지시, 본문)<br>→ (지시, 계획 · 사고, 본문)', '경쟁 지점: teacher 증류 없이 궤적 얻기(탐색, 역추출, RL 유도)', .32)
      + axCard(1260, 540, 4, '사람이 쓴 글을 데이터의 어디에 쓰는가', '정답 y로 · 보상의 기준점으로<br>· 계획 역추출의 원천으로', '경쟁 지점: 합성 데이터의 문체 편향을 사람 글로 교정', .44) });
  slides.push({ part: 'p1', sub: '차별점 축 ② 학습 쪽', short: '축: 학습',
    title: '학습 쪽 두 축은 보상 형식과\n**다양성과 slop**입니다',
    cues: [],
    foot: foot('예시 상자의 내용은 설명용 예시.'),
    body: axCard(120, 830, 1, '정답이 없는 글의 품질을 어떤 신호로 바꾸는가', 'scalar 점수 8.7<br>→ 두 글 중 A 승 · 기준 답안과 비교<br>→ 프롬프트마다 만든 rubric 항목 충족 비율', '경쟁 지점: 길이 · 해명 같은 reward hacking을 줄이기', .2)
      + axCard(970, 830, 2, '같은 요청의 출력이 얼마나 다르고 상투어가 적은가', '출력 3개가 모두 “Elara의 심장이 갈비뼈를 두드렸다”<br>→ 서로 다른 이름 · 장면 · 표현', '경쟁 지점: 품질을 지키며 균질화와 반복 어구 줄이기', .32) });
}

mapSlide(PMAPCFG, 'p1', 0, 'Writing 데이터는 사람 글에서 보상까지\n**파이프라인의 다른 칸을** 바꿨습니다', '파이프라인 지도');
/* ---------- PART 2 장문 출력 SFT ---------- */
mapSlide(PMAPCFG, 'p2', 2, '장문 출력 SFT 갈래는 지시와 계획을 붙여\n**긴 정답과 선호 쌍을** 만들었습니다', '장문 SFT 지도');
/* 논문마다 첫 장(변화 장)의 위쪽 띠에 ① 막힌 점과 ② 핵심 통찰, 마지막 장에 ④ 근거(조건 포함)와 ⑤ 남은 한계를 둔다 */
chg({ part: 'p2', sub: 'Suri: 변화', short: 'Suri 변화', ax: [4, 0],
  title: 'Suri는 지시 없는 사람 장문에\n**역번역 지시와 뒤집은 지시를** 붙였습니다',
  why: '<b class="m">출처: 외부(Alpaca · Dolomites · LongForm)</b> 기존 지시 데이터는 응답이 짧고(Alpaca 평균 44 tokens), 다중 제약 데이터(Dolomites 343)는 짧고 장문 데이터(LongForm-C 298)는 제약이 없습니다. 장문은 사람 선호 판단이 비싸 DPO도 어렵고, Mistral-Instruct는 약 1,100 tokens만 씁니다',
  key: '사람이 쓴 장문 y에 GPT-4-turbo가 역번역한 제약 약 10개짜리 지시 x_w와, 제약을 최소로 뒤집은 x_l을 붙이면 같은 y의 두 조건부 확률을 대비시키는 I-ORPO로 선호 판단 없이 부정 신호를 얻는다고 봤습니다',
  head: '선호 판단 없이 장문 지시 데이터를 만들려면?',
  left: ['원천: 공개 말뭉치의 사람 장문', ln(22, 60, 640, 20, '<b>글</b>: 항구 도시를 배경으로 한 소설 한 장, 약 4,000 words', 'b5')
    + ln(22, 150, 640, 20, '<b>지시</b>: 없음', 'b5') + ln(22, 236, 640, 21, '지시 · 응답 학습에 바로 못 씀', 'b8 am')],
  op: '제약 약 10개 역번역', op2: '제약마다 최소로 뒤집은 지시 추가',
  right: ['Suri 한 건 (x_w, x_l, y)', ln(22, 56, 660, 19, '<b>x_w</b>: "1인칭으로, 항구 도시를 배경으로, 결말은 열어 두고 …"', 'b5')
    + ln(22, 130, 660, 19, '<b>x_l</b>: "3인칭으로, 내륙 도시를 배경으로, 결말은 <b>닫아서</b> …" (제약마다 최소 수정)', 'b5') + ln(22, 236, 660, 20, '같은 y로 x_w는 높이고 x_l은 낮춤', 'b8 g')],
  foot: foot(pp('suri') + ' §1 · §2 Table 1 · §2.2 · §3 · §4.1. 글과 지시는 설명용 예시.') });
{
  const tb = mtab([['같은 Suri 10K', 'SFT', 'I-ORPO'], ['ranking accuracy (1,1)', '81.2', '98.4'], ['사람 판정 제약 충족', '67%', '68%'], ['사람 선호 승률 (일관성)', '—', '72%']], [0, 470, 690], 920, (i, j) => j === 2 && i !== 2);
  slides.push({ part: 'p2', sub: 'Suri: 구축', short: 'Suri 구축', ax: [4, 0],
    title: '장문 선호 판단이 비싸 같은 글에 지시를 뒤집자\n**ranking accuracy 81.2 → 98.4**입니다',
    cues: [],
    foot: foot(pp('suri') + ' §2.1 · §2.2 · §3 · Table 3 · Table 5 · Table 6 · Limitations. 사람 평가는 생성 30건, 평가자 2명. 기저 Mistral-Instruct의 ranking accuracy는 62.5. 길이 점수 S_l 44.8은 ' + pp('lw') + ' Table 4(LongWriter의 재현).'),
    body: flowCard([['사람 장문 수집 · 필터', '정답을 2,048~5,024 words로 자름'], ['GPT-4-turbo 역번역 지시 x_w', '제약 약 10개', 1], ['제약을 최소로 뒤집은 x_l', '망가뜨린 제약 50개 수동 검토', 1], ['I-ORPO', 'LoRA r=16 · 2 epoch · 학습 10K']])
      + proof(800, '④ 통제 비교: 같은 Mistral-7B-Instruct-v0.2 · 데이터, 목적만 교체', sv(40, 64, 920, 210, tb)
        + inner(40, 270, 920, 18, '제약 충족은 SFT와 같고, 사람 선호는 정보성 73% · 가독성 67%입니다. 사람 글 대 LLM 출력처럼 데이터를 바꾼 비교는 없습니다', 'b5 m'))
      + tail5('원문은 Mistral-7B 하나만 실험했고, 정답을 2,048~5,024 words로 잘라 SFT 이야기가 결말 없이 끝나며, full fine-tuning에서는 학습 신호가 보이지 않아 LoRA만 썼다고 적습니다. 뒤에 LongWriter는 Suri식 역번역 데이터를 재현해 S_l 44.8(일반 SFT 48.1)로 역번역 지시와 실제 요청의 불일치를 짚었고, Writing-RL은 사람 글을 따라 쓰는 SFT가 사람 전문가의 상한을 넘지 못하고 저작권 문제가 있다고 지적했습니다',
        '사람 장문으로 선호 라벨 없이 대비 신호를 얻되, 역번역 지시가 실제 사용자 요청과 맞는지는 따로 확인합니다') });
}
chg({ part: 'p2', sub: 'LongWriter: 변화', short: 'LongWriter 변화', ax: [0],
  title: 'LongWriter는 짧은 SFT 정답을\n**계획하고 이어 쓴 초장문 정답으로** 바꿨습니다',
  why: '<b class="m">출처: 외부 probing · 앞 장문 정렬은 Suri뿐</b> 100K tokens 입력을 다루는 모델 8개가 모두 약 2,000 words에서 멈추고, 10k 넘게 요구하면 거절이 늘어 오히려 짧아집니다. WildChat 프롬프트의 1% 이상이 이 길이를 넘습니다. 유일한 장문 정렬 선행인 Suri-I-ORPO도 [4k,20k) 길이 점수 22.6입니다',
  key: '최대 출력 길이는 SFT 데이터의 출력 길이 상한이 정하므로(“one can only speak as long as one has read”), 기성 LLM이 문단별 계획을 세우고 앞 문단을 넣어 가며 순서대로 쓰는 AgentWrite로 초장문 정답을 만들어 섞으면 출력이 길어진다고 봤습니다',
  head: '2,000 words를 넘는 SFT 정답을 만들려면?',
  left: ['원천: GLM-4 chat SFT 한 건', ln(22, 60, 640, 20, '<b>지시</b>: "로마 제국의 흥망을 10,000 words로"', 'b5')
    + ln(22, 150, 640, 20, '<b>정답</b>: 약 1,800 words에서 결론', 'b5') + ln(22, 236, 640, 21, '정답 길이가 곧 모델의 출력 상한', 'b8 am')],
  op: 'AgentWrite(문단별 계획 → 순서대로 작성)', bh: 176, metric: '[4k,20k) S_l, GLM-4-9B', B: [0, '0 (6k 없음)'], A: [80.3, '80.3 (6k 포함)'], keep: '같은 GLM-4-9B · 일반 SFT 180k · 평가',
  right: ['LongWriter-6k 한 건', ln(22, 56, 660, 19, '<b>계획</b>: 1문단 건국 신화 · 700 words / 2문단 공화정 · 800 words / … 15문단', 'b5')
    + ln(22, 150, 660, 19, '앞 문단을 넣어 가며 GPT-4o가 한 문단씩 작성', 'b5 m') + ln(22, 236, 660, 20, '이어 붙인 정답 약 10,000 words', 'b8 g')],
  foot: foot(pp('lw') + ' Abstract · §1 · §2 Fig. 1 · §3.1 · §3.2 · §4.3.1 Table 3. 지시와 계획은 설명용 예시. 막대는 §4.3.2 Table 4의 [4k,20k) 길이 점수이고 0에서 시작.') });
{
  const g = [[500, 600], [1000, 900], [2000, 1800]];
  const fig = g.map((p, i) => { const x = 60 + i * 300, k = .13;
    return '<rect x="' + x + '" y="' + (300 - p[0] * k) + '" width="100" height="' + (p[0] * k) + '" rx="6" style="fill:var(--soft2)"/>'
      + '<rect x="' + (x + 110) + '" y="' + (300 - p[1] * k) + '" width="100" height="' + (p[1] * k) + '" rx="6" style="fill:' + NEW + '"/>'
      + T(x + 50, 300 - p[0] * k - 12, p[0].toLocaleString('en-US'), { z: 20, b: 700 }) + T(x + 160, 300 - p[1] * k - 12, '약 ' + p[1].toLocaleString('en-US'), { z: 20, b: 800, c: 'g' })
      + T(x + 105, 334, 'SFT 상한 ' + p[0].toLocaleString('en-US'), { z: 18, b: 700 }); }).join('')
    + L(30, 301, 920, 301) + B(0, -10, 24, 20, 'var(--soft2)', 'var(--soft2)', 4) + T(34, 6, 'SFT 데이터 출력 상한', { a: 'start', z: 17, b: 600 })
    + B(0, 20, 24, 20, NEW, NEW, 4) + T(34, 36, '학습 후 최대 출력', { a: 'start', z: 17, b: 600, c: 'g' });
  myth({ part: 'p2', sub: 'LongWriter: 통념 반례', short: 'LongWriter 반례', w: 1000, gap: 140,
    title: '통념: long context 모델이면 긴 글도 씁니다 →\nLongWriter: 최대 출력은 **SFT 정답 길이를 따릅니다**',
    head: '④ 같은 GLM-4-9B, SFT 데이터의 출력 상한만 변경 (단위 words)',
    fig,
    so: '긴 글이 필요하면 SFT 데이터의 출력 길이 분포부터 늘립니다',
    notes: ['GLM-4 chat SFT 180k 중 출력이 500 · 1,000 · 2,000 words 이하인 데이터로만 같은 GLM-4-9B를 학습했습니다(§2 Fig. 2)',
      '긴 정답 6k를 넣어도 응답을 더 길게 만드는 편향은 생기지 않습니다(§4.3.2)',
      '단서: 통제 실험은 GLM-4-9B 하나이고, 최대 출력은 원문이 “approximately”로 적은 근삿값입니다',
      '출력이 20k words에서 다시 막히는 이유도 원문은 20k 이상 데이터가 100건 미만이기 때문으로 봅니다(§4.3.1)'],
    foot: foot(pp('lw') + ' §2 Fig. 2 · §4.3.1 · §4.3.2. 최대 출력 600 · 900 · 1,800은 원문 본문의 근삿값.') });
}
{
  const tb = mtab([['GLM-4-9B · 일반 SFT 180k +', 'S̄', 'S_l', '[4k,20k) S_l'], ['LongWriter-6k', '80.5', '78.6', '80.3'], ['6k 없음', '62.6', '48.1', '0'], ['6k를 역번역 데이터로 교체', '60.4', '44.8', '—']], [0, 470, 620, 770], 920, (i, j) => i === 1 && j > 0);
  slides.push({ part: 'p2', sub: 'LongWriter: 구축', short: 'LongWriter 구축', ax: [0],
    title: '출력이 2k words에서 막혀 초장문 정답 6k를 넣자\n[4k,20k) 길이 점수가 **0에서 80.3**이 됐습니다',
    cues: [],
    foot: foot(pp('lw') + ' §3.3 · §4.1 · §4.3.1 · §4.3.2 Table 4 · §6. S̄ = 길이 점수 S_l과 품질 점수 S_q(GPT-4o judge)의 평균. Table 3 각주는 GPT-4o가 자기 출력을 채점하는 불공정을 적음.'),
    body: flowCard([['장문 요구 지시 선별', 'GLM-4 SFT 3,000 + WildChat 3,000'], ['GPT-4o AgentWrite 계획', '문단별 요점 · 단어 수', 1], ['앞 문단을 넣어 순서대로 작성', '', 1], ['짧거나 깨진 출력 약 0.2% 제거', '6k를 일반 SFT 180k와 섞음']])
      + proof(800, '④ 통제 비교: 같은 GLM-4-9B · 일반 SFT 180k, 6k만 넣고 빼기', sv(40, 64, 920, 210, tb)
        + inner(40, 270, 920, 18, '계획을 앞에 붙인 데이터로 바꾸면 S̄ 81.4로 비슷합니다. 역번역의 [4k,20k) 값은 이 장에 옮기지 않았습니다', 'b5 m'))
      + tail5('원문에 한계 절은 없고 향후 과제로 더 긴 출력 데이터, AgentWrite 데이터 품질, 긴 출력 추론 효율을 둡니다. 20k words 이상 데이터가 100건 미만이라 출력이 20k에서 막히고, AgentWrite 출력에는 가벼운 반복이 있으며 AgentWrite를 쓰면 Coherence · Clarity가 2% 떨어집니다. 정답이 GPT-4o 출력이라 품질 상한이 teacher에 묶입니다. 뒤에 LongWriter-Zero와 Writing-RL이 이 teacher 상한을 문제로 삼았습니다',
        '출력 길이를 늘리려면 목표 길이의 SFT 정답을 넣되, 품질 상한은 정답을 쓴 teacher가 정한다는 점을 감안합니다', NOLIM) });
}

/* ---------- PART 3 정답 없는 글의 RL 보상 ---------- */
mapSlide(PMAPCFG, 'p3', 3, 'RL 보상 갈래는 정답 없는 글을\n**보상 계산과 RL 학습에서** 채점했습니다', 'RL 보상 지도');
chg({ part: 'p3', sub: 'Writing-Zero: 변화', short: 'Writing-Zero 변화', ax: [1],
  title: 'Writing-Zero는 scalar 점수 보상을\n**두 글의 승패 보상으로** 바꿨습니다',
  why: '<b class="m">출처: 외부(RLHF scalar RM)</b> 정답 없는 글의 RL은 사람 선호로 학습한 scalar Bradley-Terry RM에 기대 왔습니다. 이 RM은 일반화가 약하고, 요구를 충족했다고 장황하게 해명하는 over-explanation과 길이 편향으로 hacking됩니다. 정답 비교 GenRM은 기준 답안이 있는 QA에만 쓰고, 고정 기준은 정책이 발전하면 낡습니다',
  key: '글쓰기 원칙을 세우고 비평한 뒤 두 응답에 점수를 매기는 pairwise GenRM으로, 같은 그룹 rollout 중 무작위 하나를 임시 기준 삼아 이기면 +1, 지면 −1을 주면(BRPO) 정답 없는 글도 RLVR처럼 이진 보상으로 학습한다고 봤습니다',
  head: '해명 · 길이로 점수를 따는 보상을 막으려면?',
  left: ['앞 보상: scalar RM 점수', ln(22, 60, 640, 20, '<b>응답</b>: 시 네 줄 + "이 시는 요청하신 조건을 모두 완벽하게 충족합니다. 첫째 …"', 'b5')
    + ln(22, 150, 640, 20, '<b>RM 점수</b>: 8.7', 'b5') + ln(22, 236, 640, 21, '해명을 붙일수록 점수가 오름', 'b8 am')],
  op: '원칙 → 비평 → 두 글 비교', op2: '그룹 안 임시 기준과 승패',
  right: ['Writing-Zero 보상 한 건', ln(22, 56, 660, 19, '<b>원칙</b>: 이미지의 구체성, 리듬, 요구 준수', 'b5') + ln(22, 104, 660, 19, '<b>비교</b>: 응답 A 7점 · 임시 기준 B 5점', 'b5')
    + ln(22, 236, 660, 20, 'A의 advantage = +1 (지면 −1)', 'b8 g')],
  foot: foot(pp('wz') + ' Abstract · §1 · §3.2.1 Eq. 11 · §6.2. 응답과 원칙은 설명용 예시.') });
{
  const tb = mtab([['같은 Qwen3-32B-Base', 'ScalarRM + GRPO', 'GenRM + BRPO'], ['해명 길이', '417', '58'], ['응답 길이', '1872', '1292'], ['사내 Writing Testset', '2.83', '3.84'], ['공개 WritingBench', '8.87 (hacking 표시)', '8.29']], [0, 400, 680], 920, (i, j) => j === 2 && i < 4, 46);
  slides.push({ part: 'p3', sub: 'Writing-Zero: 구축', short: 'Writing-Zero 구축', ax: [1],
    title: 'scalar RM이 해명으로 hacking돼 승패로 바꾸자\n**해명 길이 417 → 58**, 공개 점수는 뒤졌습니다',
    cues: [],
    foot: foot(pp('wz') + ' §3.1.1 · §4.3.1 Table 1 · §4.3.2 · Table 2 · Table 3 · §7. 길이 단위는 원문 표에 명시가 없음. 8.87은 원문이 hacking으로 부풀었을 수 있다고 취소선을 그은 값.'),
    body: flowCard([['사내 선호 쌍 약 200K', 'writing 약 30K'], ['scalar RM 점수로 필터', 'chosen 점수 · 차이 큰 쌍 약 10K', 1], ['원칙 · 비평 pairwise GenRM', 'Qwen3-32B-Base', 1], ['BRPO', '그룹 안 임시 기준과 승패 ±1']])
      + proof(800, '④ 비교: 같은 base · 사내 RL query, 보상 모델과 알고리즘을 함께 교체', sv(40, 60, 920, 250, tb)
        + inner(40, 304, 920, 18, '공개 WritingBench는 Qwen3-32B-Instruct 8.64보다 낮습니다. 사람 평가(166건)는 SFT를 거친 Writing-R1에만 했습니다', 'b5 m'))
      + tail5('원문은 계산 자원이 부족해 GenRM의 test-time scaling을 분석하지 못했고, GenRM 학습을 중간에 멈춰 sub-optimal일 수 있다고 적습니다. 보상 모델과 알고리즘이 함께 바뀌어 효과를 나눌 수 없고, 이긴 근거가 사내 benchmark와 사내 Eval RM이며, GenRM 정확도는 사내 scalar RM보다 낮습니다(Cultural &amp; Creative 57.5 대 64.7). 데이터는 비공개 중국어 사내 데이터이고, 뒤에 REER가 이 비공개를 짚었습니다',
        '승패 보상은 해명 · 길이 hacking을 줄이지만, 품질 향상은 공개 benchmark와 보상 · 알고리즘을 나눈 비교로 따로 확인합니다') });
}
chg({ part: 'p3', sub: 'Writing-RL: 변화', short: 'Writing-RL 변화', ax: [1],
  title: 'Writing-RL은 정답을 따라 쓰는 SFT를\n**기준 답안과 겨루는 RL로** 바꿨습니다',
  why: '<b class="m">출처: LongWriter · Suri, 저작권은 외부 인용</b> LongWriter식 agent 파이프라인과 Suri식 역번역 SFT는 teacher나 사람 전문가가 정한 상한을 넘지 못해 data saturation을 겪고, 사람 글은 저작권 문제가 있습니다. SFT를 12k에서 24k로 늘려도 평균이 82.17에서 82.00입니다. v2는 LongWriter-Zero의 정적 RM이 정책 발전에 못 따라간다고 더했습니다',
  key: '정책과 가장 강한 competitor의 점수 차가 큰 샘플을 고르고, 기준 답안과 직접 겨뤄 이기면 1 · 비기면 0.5 · 지면 0을 주며, 정책이 이길 때마다 기준 답안을 한 단계 강하게 바꾸면 SFT 뒤에도 RL로 계속 오른다고 봤습니다',
  head: 'SFT가 정체한 뒤에도 장문 품질을 올리려면?',
  left: ['원천: LongWriter · WritingBench 학습셋', ln(22, 60, 640, 20, '<b>지시</b>: "신제품 출시 보고서를 5,000자로"', 'b5')
    + ln(22, 150, 640, 20, '<b>학습</b>: 정답을 그대로 따라 쓰는 SFT', 'b5') + ln(22, 236, 640, 21, '정답을 쓴 teacher 수준에서 멈춤', 'b8 am')],
  op: '학습 잠재력으로 선택, 기준 답안 커리큘럼', bh: 176, metric: '3개 benchmark 평균, 7B', B: [82.00, '82.00 (SFT)'], A: [84.49, '84.49 (RL)'], keep: '같은 Qwen2.5-7B base · 학습 데이터 · 평가',
  right: ['Writing-RL 보상 한 건', ln(22, 56, 660, 19, '<b>기준 답안</b>: 초기 정책 → GPT-4o → … 순으로 강해짐', 'b5') + ln(22, 104, 660, 19, '<b>판정</b>: Qwen-Plus가 정책 응답과 기준 답안 비교', 'b5')
    + ln(22, 236, 660, 20, '승 1 · 무 0.5 · 패 0, 이기면 기준 교체', 'b8 g')],
  foot: foot(pp('wrl') + ' §1 · §3.1 · §3.2 · §3.3 · §4.4 Table 1. v1(2025-06-06)이 LongWriter-Zero(2025-06-23)보다 먼저 나와 v1의 동기는 SFT 포화뿐. 지시는 설명용 예시. 막대는 Table 1의 Qwen 3개 benchmark 평균(SFT 대 RL)이고 0에서 시작.') });
{
  const tb = mtab([['한 요소만 교체', '바꾸기 전', 'Writing-RL'], ['보상: pointwise → pairwise', '84.50', '86.98'], ['데이터: 전체 → margin-aware', '85.91', '86.98'], ['커리큘럼: 없음 → 동적', '83.41', '84.49'], ['기준 답안 SFT → RL', '82.00', '84.49']], [0, 520, 720], 920, (i, j) => j === 2, 46);
  slides.push({ part: 'p3', sub: 'Writing-RL: 구축', short: 'Writing-RL 구축', ax: [1],
    title: 'SFT를 늘려도 정체해 기준 답안과 겨루게 하자\n같은 SFT 모델에서 **82.00 → 84.49**입니다',
    cues: [],
    foot: foot(pp('wrl') + ' §4.1 · Table 1 · Table 2 · Table 3 · Table 4 · Table 5 · Table 8 · Limitations · C.5. 약 3k = 1.5k × 2(데이터셋 둘). 보상 · 데이터 행은 WritingBench, 커리큘럼 · SFT 행은 3개 benchmark 평균. RL 알고리즘은 PPO.'),
    body: flowCard([['LongWriter · WritingBench 학습셋', '각 1.5k, 약 3k'], ['margin-aware 선택', '정책 대 최강 competitor 점수 차', 1], ['기준 답안 pairwise 보상', 'judge Qwen-Plus', 1], ['동적 기준 답안 커리큘럼', '정책이 이기면 더 강한 기준']])
      + proof(800, '④ 통제 비교: 같은 Qwen2.5-7B-WritingBench-SFT · RL 데이터', sv(40, 60, 920, 250, tb)
        + inner(40, 304, 920, 18, '너무 강한 기준 답안은 82.51로 오히려 낮습니다(Qwen-Plus 86.98). Llama는 SFT 84.07 → RL 87.29, LongBench v2는 27.6 → 31.8', 'b5 m'))
      + tail5('원문은 7B · 14B보다 큰 모델과, SFT 없이 base에 바로 RL을 거는 zero 설정을 탐색하지 않았다고 적고, 32k context 제약으로 긴 입력의 세부를 놓치는 실패를 적습니다. 보상이 Qwen-Plus judge와 상용 모델의 기준 답안에 묶이고, 정책 응답을 항상 두 번째 위치에 둬 위치를 바꿔 평가하지 않습니다. 뒤에 2026 후보 POLARIS가 이런 recipe는 특화 base와 적응형 기준 답안에 기댄다고 묶어 인용했습니다',
        '기준 답안 비교 보상에는 정책보다 한 단계 강한 기준을 쓰고, 처음부터 가장 강한 기준은 피합니다') });
}
chg({ part: 'p3', sub: 'LongWriter-Zero: 변화', short: 'LW-Zero 변화', ax: [0, 3],
  title: 'LongWriter-Zero는 합성 장문 SFT를\n**길이 · 품질 · 형식 보상 RL로** 바꿨습니다',
  why: 'LongWriter로 대표되는 초장문 SFT는 합성 데이터에 기대고, 그 데이터는 만들기 비싸며 일관성이 부족하고 인위적이며 구조가 단조롭습니다. 기성 LLM이 정답을 만들어 품질 상한이 그 모델에 묶이고, MLE는 일관성 같은 전역 속성을 직접 최적화하지 못합니다. Suri 출력은 5k tokens 미만입니다',
  key: 'R1-Zero처럼 SFT 데이터 없이 GRPO를 걸고, 길이 · 글 품질 · 형식 세 보상의 advantage를 정규화해 평균하며, 쓰기 전에 think 단계를 두면 계획하는 초장문 생성이 RL로 나타나고 글쓰기 위주 continual pretraining이 RL의 상한을 올린다고 봤습니다',
  head: '합성 정답 없이 초장문을 쓰게 하려면?',
  left: ['원천: LongWriter-6k SFT 한 건', ln(22, 60, 640, 20, '<b>지시</b>: "로마 제국의 흥망을 10,000 words로"', 'b5')
    + ln(22, 150, 640, 20, '<b>정답</b>: GPT-4o가 AgentWrite로 쓴 글', 'b5') + ln(22, 236, 640, 21, '품질 상한이 GPT-4o에 묶임', 'b8 am')],
  op: '정답 없이 세 보상 GRPO', op2: '쓰기 전 think 단계',
  right: ['LongWriter-Zero rollout 한 건', ln(22, 56, 660, 19, '<b>think</b>: 구성 · 장별 분량 계획', 'b5') + ln(22, 104, 660, 19, '<b>본문</b>: 계획대로 작성', 'b5')
    + ln(22, 152, 660, 19, '길이 RM + 글 품질 RM + 형식 RM', 'b5 m') + ln(22, 236, 660, 20, '세 advantage의 평균으로 GRPO', 'b8 g')],
  foot: foot(pp('lwz') + ' Abstract · §1 · §2 Eq. 5 · §4. 지시와 rollout은 설명용 예시.') });
{
  const tb = mtab([['같은 Qwen2.5-32B · 같은 보상', 'Arena-Write Elo', 'WritingBench'], ['think 없음 → 있음', '668 → 1221', '8.04 → 8.12'], ['CPT 없음 → 있음', '1221 → 1447', '8.12 → 8.69'], ['SFT(LongWriter-6K) → RL', '964 → 1221', '8.08 → 8.12']], [0, 450, 690], 920, (i, j) => (i === 1 && j === 1) || (i === 2 && j === 2));
  slides.push({ part: 'p3', sub: 'LongWriter-Zero: 구축', short: 'LW-Zero 구축', ax: [0, 3],
    title: '합성 SFT 대신 RL을 걸자 Elo는 964 → 1221,\nWritingBench 이득은 **대부분 CPT**에서 왔습니다',
    cues: [],
    foot: foot(pp('lwz') + ' §2.1 · §2.2 · §3.1 · Table 1 · §3.3 · 부록 Table 4 · A.6. SFT 행의 WritingBench 8.08은 부록 Table 4, RL 8.12는 Table 1의 CPT 없는 행.'),
    body: flowCard([['Qwen2.5-32B + writing CPT', '30B 토큰'], ['WildChat · LMSYS 프롬프트', 'QwQ-32B로 긴 출력 요청만'], ['길이 · 글 품질 · 형식 RM', 'advantage 정규화 평균', 1], ['think 뒤 본문 GRPO', '150 step · 최대 출력 14,000 tokens', 1]])
      + proof(800, '④ 통제 비교: 같은 base · 보상 · GRPO, 한 요소만 교체', sv(40, 64, 920, 210, tb)
        + inner(40, 270, 920, 18, 'SFT와 RL은 prompt 데이터가 다르고, Arena-Write는 자체 100문항에 judge가 Writing RM과 같은 Qwen2.5-72B입니다. 최종 8.69는 Qwen3-235B-A22B 8.68과 0.01 차이', 'b5 m'))
      + tail5('원문(A.6)은 Writing RM이 좋아하는 상투적 첫 문장, 길이 보상을 채우려는 살짝 바꾼 반복 문단, keyword 부풀리기라는 hacking 세 가지를 적고 완화책으로도 다 없애지 못했다고 씁니다. “annotated · synthetic 데이터 없이”라는 주장과 달리 Writing RM은 사람 라벨 선호 데이터로 학습했습니다. 뒤에 2026 후보 POLARIS는 이 모델 출력의 줄 58%가 앞 줄 그대로의 반복이고 2~3k 요청에 중앙값 10,990 words를 쓴다고 진단했습니다',
        'SFT 없이 RL로 길이를 늘릴 때는 이득이 CPT에서 오는지 나눠 보고, 반복 · 상투 hacking을 따로 잽니다') });
}

/* ---------- PART 4 다양성과 slop ---------- */
mapSlide(PMAPCFG, 'p4', 4, '다양성 · slop 갈래는\n**선호 쌍과 그 학습 방식을** 바꿨습니다', '다양성 지도');
chg({ part: 'p4', sub: 'Diverse creative writing: 변화', short: 'Diverse CW 변화', ax: [2],
  title: 'Diverse creative writing은 같은 무게의 선호 쌍을\n**드문 응답일수록 크게 배우게** 바꿨습니다',
  why: '<b class="m">출처: 외부(post-training · DivPO)</b> PPO · DPO 같은 post-training은 품질을 올리지만 다양성을 떨어뜨려, GPT-4o · Claude-3.5-Sonnet · DeepSeek-R1이 “보상은 높고 다양성은 낮은” 한 군집을 이룹니다. 앞선 다양화는 학습된 모델의 프롬프트 · temperature 조정이었고, DivPO는 품질과 다양성의 trade-off를 남겼습니다',
  key: '같은 프롬프트의 다른 응답들과 얼마나 다른지(deviation)를 winning 응답마다 재서 DPO · ORPO의 쌍 손실에 곱하면, 드물지만 품질이 높은 응답에서 더 많이 배워 품질을 크게 잃지 않고 다양성을 올린다고 봤습니다',
  head: '품질을 지키며 출력 다양성을 올리려면?',
  left: ['원천: r/WritingPrompts 한 프롬프트', ln(22, 60, 640, 20, '<b>사람 응답</b>: 이야기 5편, upvote로 chosen · rejected', 'b5')
    + ln(22, 150, 640, 20, '<b>DPO</b>: 모든 쌍을 같은 무게로', 'b5') + ln(22, 236, 640, 21, '흔한 이야기 쪽으로 모임', 'b8 am')],
  op: 'deviation 가중(semantic · style 차이)', bh: 176, metric: '사람 평가: 더 다양함', B: [26, '26% (DPO)'], A: [62, '62% (DDPO)'], keep: '같은 base · SFT 시작점 · r/WritingPrompts 쌍 · LoRA 설정',
  right: ['DDPO 쌍 한 건', ln(22, 56, 660, 19, '<b>chosen</b>: 다른 4편과 줄거리가 가장 다른 이야기', 'b5') + ln(22, 104, 660, 19, '<b>가중치</b>: deviation이 클수록 큼', 'b5')
    + ln(22, 236, 660, 20, '드물고 좋은 응답에서 더 크게 배움', 'b8 g')],
  foot: foot(pp('dcw') + ' §1 · §2 · §4 · §5.2 Fig. 2. 응답 수와 이야기는 설명용 예시. 막대는 §6 Table 2 사람 평가(50 prompt)에서 DDPO-both 대 DPO 중 더 다양하다고 고른 비율이고 0에서 시작. 같은 평가의 품질은 50% 대 34%로 유의하지 않음.') });
{
  const hb = [['다양성', 62, 26, 'p&lt;0.001'], ['품질', 50, 34, 'p&gt;0.1 · 유의하지 않음']].map((r, i) => { const y = i * 130;
    return T(0, y + 30, r[0], { a: 'start', z: 20, b: 800 }) + T(0, y + 58, r[3], { a: 'start', z: 16, b: 600, c: 'mute' })
      + hbar(190, y, 120, 520, 'DDPO-both', r[1] / 100, r[1] + '%', NEW, 1) + hbar(190, y + 48, 120, 520, 'DPO', r[2] / 100, r[2] + '%', 'var(--soft2)'); }).join('');
  slides.push({ part: 'p4', sub: 'Diverse creative writing: 구축', short: 'Diverse CW 구축', ax: [2],
    title: '균질화에 드문 응답을 가중하자\n다양성 62% 대 26%, 품질은 **유의차가 없었습니다**',
    cues: [],
    foot: foot(pp('dcw') + ' §5.1 · Table 3 · §6 Table 2 · §7 · §8 · App. C.3 · App. G. 사람 평가 50 prompt, 저자 5명(조건은 가림). 쌍은 각 응답이 한 번씩만 나오도록 묶어 쌍 수는 원문에 없음.'),
    body: flowCard([['r/WritingPrompts', '응답 421,330 · prompt 95,805'], ['upvote로 chosen · rejected', ''], ['deviation 계산', 'semantic · style', 1], ['deviation 가중 DPO · ORPO', 'LoRA r=128 · β=0.1 · 3 epoch', 1]])
      + proof(800, '④ 통제 비교: 같은 base · SFT 시작점 · 데이터, 가중만 교체 (사람 평가)', sv(40, 80, 920, 240, hb)
        + inner(40, 316, 920, 18, '프롬프트당 최대 응답이 4개면 DDPO-both의 품질이 떨어집니다. GPT-4o 대비는 품질 68% 대 24%', 'b5 m'))
      + tail5('원문은 오프라인 학습만 다뤘고(온라인 RL은 향후 과제), creative writing 밖은 검증하지 않았으며, 프롬프트당 응답이 너무 적으면 품질이 떨어진다고 적습니다. 자동 품질 지표 reddit-reward는 gold와 Spearman ρ 0.51인 회귀 RM이고, 사람 평가는 저자 5명이 했습니다. 뒤 핵심 논문 중 이 한계를 이어받은 논문은 없고, 2026 후보 DPWriter가 같은 다양성 문제를 RL rollout에서 다룹니다',
        '프롬프트당 사람 응답이 4개보다 많은 데이터에서 deviation 가중을 쓰고, 품질은 유의하지 않았으니 따로 잽니다') });
}
chg({ part: 'p4', sub: 'Antislop: 변화', short: 'Antislop 변화', ax: [2],
  title: 'Antislop은 토큰 금지와 DPO를\n**금지 위치의 단일 토큰 선호로** 바꿨습니다',
  why: '<b class="m">출처: 외부(토큰 금지 · DPO)</b> LLM 글에는 사람 글보다 훨씬 자주 나오는 slop 패턴이 있습니다. 토큰 금지는 첫 토큰을 공유하는 다른 단어까지 막고, 금지어 목록을 지시하면 pink elephant 역효과가 나며, DPO는 chosen likelihood 하락과 다양성 붕괴라는 알려진 실패가 있습니다',
  key: '사람 글 대비 과다 출현 비율로 모델별 slop 목록을 만들고, 금지 패턴이 시작되는 위치의 거부 토큰과 대안 토큰을 단일 토큰 선호 쌍으로 잡아 그 위치 logit만 움직이면(FTPO) 모델을 망가뜨리지 않고 slop을 가중치에서 지운다고 봤습니다',
  head: '품질을 해치지 않고 slop을 지우려면?',
  left: ['원천: gemma-3-12b가 쓴 이야기', ln(22, 60, 640, 20, '"… her heart hammered against her ribs as <b>Elara</b> …"', 'b5')
    + ln(22, 150, 640, 20, '<b>토큰 금지</b>: “El”을 막으면 Elena도 막힘', 'b5') + ln(22, 236, 640, 21, '억제하면 다른 단어까지 다침', 'b8 am')],
  op: 'backtracking으로 위치 포착', op2: '그 위치 logit만 학습',
  right: ['FTPO 선호 쌍 한 건', ln(22, 56, 660, 19, '<b>문맥</b>: "… her heart hammered against her ribs as"', 'b5') + ln(22, 104, 660, 19, '<b>거부</b>: " El" · <b>대안</b>: " Mira", " the"', 'b5')
    + ln(22, 152, 660, 19, '나머지 vocab logit은 reference에 묶음', 'b5 m') + ln(22, 236, 660, 20, '단일 토큰 하나로 선호 학습', 'b8 g')],
  foot: foot(pp('anti') + ' §1 · §2 · §5 · §5.3 · §5.4. 문장과 토큰은 설명용 예시.') });
{
  const tb = mtab([['gemma-3-12b · 2k banlist', 'baseline', 'DPO', 'FTPO'], ['억제율', '0%', '82.00%', '92.39%'], ['writing quality', '67.80', '62.98', '68.93'], ['어휘 다양성', '100.00', '91.03', '101.05'], ['MMLU', '0.590', '0.541', '0.559']], [0, 400, 580, 760], 920, (i, j) => j === 3 && i < 4, 46);
  slides.push({ part: 'p4', sub: 'Antislop: 구축', short: 'Antislop 구축', ax: [2],
    title: '억제하면 품질이 떨어진다고 봤지만 같은 쌍에서\nFTPO는 **품질 68.93, DPO는 62.98**입니다',
    cues: [],
    foot: foot(pp('anti') + ' Table 1 · §6.1 · Table 2 · §6.2 · §6.3 · §7 · App. E · App. M. writing quality는 GPT-5 rubric judge. MMLU 하락 3.1pt = 0.590 − 0.559. 학습 예시 상한 12,000은 App. M 설정 파일 값.'),
    body: flowCard([['사람 글 대비 과다 출현 측정', '모델별 slop 목록'], ['Antislop Sampler backtracking', '금지 패턴 시작 위치로 되돌림', 1], ['단일 토큰 선호 쌍', '학습 예시 상한 12,000', 1], ['FTPO', '마지막 5층 + lm_head · LoRA r=256']])
      + proof(800, '④ 통제 비교: 같은 선호 쌍 · 같은 LoRA 설정, 학습 방법만 교체', sv(40, 60, 920, 250, tb)
        + inner(40, 304, 920, 18, '8k banlist에서 FTPO 억제율 83.40%, DPO 품질 54.61. 토큰 금지는 8k에서 품질 28/100. DPO β=1.0은 억제율 74.7%', 'b5 m'))
      + tail5('원문은 sampler가 처리량을 69~96% 떨어뜨리고, slop 목록이 도메인마다 다르며, Llama-3.3-70B는 열화에 민감해 lm_head만 학습했고 억제율이 66%에 그쳤다고 적습니다. 방언 · 소수 문체까지 억제될 위험과 사람 평가자의 품질 재현은 향후 과제입니다. “not X, but Y” 같은 문장 단위 slop은 학습으로 지우기 어려워 sampler로만 다룹니다. 뒤 핵심 논문 중 이 한계를 이어받은 논문은 없습니다',
        '단어 · n-gram slop은 금지 위치의 단일 토큰 선호로 지우고, 문장 단위 slop과 사람이 본 품질은 따로 확인합니다') });
}

/* ---------- PART 5 사람 글과 계획 궤적 ---------- */
mapSlide(PMAPCFG, 'p5', 5, '사람 글 · 궤적 갈래는 사람 글을\n**계획 · 보상 · 정답의 기준으로** 썼습니다', '사람 글 지도');
chg({ part: 'p5', sub: 'VR-CLI: 변화', short: 'VR-CLI 변화', ax: [4, 3],
  title: 'VR-CLI는 라벨 없는 책의 다음 장을\n**계획의 perplexity 보상으로** 바꿨습니다',
  why: '<b class="m">출처: 외부 · 이야기에는 RL 신호가 없음</b> LLM 이야기는 독창성 · 플롯 · 인물 전개가 약합니다. RL에는 라벨 데이터나 좋은 reward model이 필요한데 이야기는 “정답”이 정의되지 않아, 기존 연구는 RL을 피하고 손으로 만든 프롬프팅 파이프라인에 기댔습니다. 다음 장 예측에 바로 SFT하면 금방 과적합합니다',
  key: '정책이 다음 장 계획을 쓰게 하고, 학습하지 않는 생성기에서 그 계획이 있을 때 실제 다음 장의 per-token perplexity가 몇 퍼센트 줄었는지를 구간 보상으로 쓰면, 라벨 없는 책만으로 검증형 보상을 만든다고 봤습니다',
  head: '정답 없는 이야기에 검증형 보상을 주려면?',
  left: ['원천: 책의 앞 장 요약과 실제 다음 장', ln(22, 60, 640, 20, '<b>입력</b>: 1~7장 요약 · 인물 카드', 'b5')
    + ln(22, 150, 640, 20, '<b>다음 장</b>: 작가가 쓴 8장 원문', 'b5') + ln(22, 236, 640, 21, '선호 · 점수 라벨이 없음', 'b8 am')],
  op: '정책이 다음 장 계획 작성', op2: '고정 생성기의 PPL 감소율',
  right: ['VR-CLI 보상 한 건', ln(22, 56, 660, 19, '<b>계획 a</b>: "8장에서 형이 숨긴 편지를 발견한다 …"', 'b5') + ln(22, 104, 660, 19, 'PPL(8장 | 요약, a) 대 PPL(8장 | 요약)', 'b5')
    + ln(22, 236, 660, 20, '감소율을 구간화한 보상', 'b8 g')],
  foot: foot(pp('vr') + ' §1 · §5 Eq. 4 · Eq. 7 · Fig. 1. 요약과 계획은 설명용 예시.') });
{
  const R = [['RL 대 SFT', 90.0], ['RL 대 Base', 76.5], ['RL 대 Base-Reasoning', 64.7], ['SFT 대 Base', 15.0]];
  const hb = R.map((r, i) => hbar(0, i * 52, 250, 560, r[0], r[1] / 100, r[1].toFixed(1) + '%', i === 0 ? NEW : 'var(--soft2)', i === 0)).join('') + L(250 + 280, -8, 250 + 280, 200, 'stroke:var(--mute);stroke-width:1.5;stroke-dasharray:5 4');
  slides.push({ part: 'p5', sub: 'VR-CLI: 구축', short: 'VR-CLI 구축', ax: [4, 3],
    title: '이야기에 보상이 없어 다음 장 perplexity로 재자\n**RL이 SFT보다 90.0%** 선호됐습니다',
    cues: [],
    foot: foot(pp('vr') + ' §4 · §4.2 · Table 6 · §7.1 · Table 2 · §7.2 · Table 4 · §8 · Ethics. Bradley-Terry 선호 확률 Overall, 비교마다 20건. 점선은 50%.'),
    body: flowCard([['2024년 이후 출간 책 30권', '학습 · 검증 · 평가 22 · 4 · 4'], ['장 단위 과제 1,004건', 'SuperSummary 요약 + Llama 3.3 70B'], ['정책이 다음 장 계획 작성', '', 1], ['고정 생성기 PPL 감소율 → RL', 'Qwen2.5-7B-Instruct-1M', 1]])
      + proof(800, '④ 통제 비교: 같은 7B · 1,004건 · 고정 생성기, 학습 방식만 교체', sv(40, 80, 920, 210, hb)
        + inner(40, 300, 920, 18, '생성 길이는 Base 1,486.5 · RL 1,479.5 words로 길이 효과가 아닙니다. 개선률과 사람 판단은 ρ=0.33(p=0.01, N=60)', 'b5 m'))
      + tail5('원문은 구입한 저작권 도서라 데이터와 모델을 공개할 수 없고, 계산 비용 때문에 큰 모델을 학습하지 못했으며, 추론 trace에 반복이 나타나고, 개선률은 정답이 없는 실제 추론 시점에는 계산할 수 없다고 적습니다. 책 30권 · 학습 1,004건으로 규모가 작고, 과제가 책 전체가 아니라 다음 장 하나입니다. 뒤 핵심 논문 중 이 한계를 이어받은 논문은 없고, 2026 후보 POLARIS가 이야기 전체 생성을 다룹니다',
        '라벨 없는 사람 글로 보상을 만들 때는 계획이 실제 다음 글의 perplexity를 낮추는지로 재고, 사람 평가로 상관을 확인합니다', NOLIM) });
}
chg({ part: 'p5', sub: 'REER: 변화', short: 'REER 변화', ax: [3],
  title: 'REER는 사고 없는 좋은 글에\n**그 글을 낳을 법한 사고를** 찾아 붙였습니다',
  why: '<b class="m">출처: 외부 · RL 보상 부재와 증류 비용</b> 열린 생성에서 깊은 추론을 가르치는 두 길이 모두 막힙니다. RL은 주관적 품질을 근사할 보상 모델을 만들기 어렵고, teacher distillation은 비싸며 teacher 능력을 넘지 못합니다. 고품질 query와 사고 궤적도 부족합니다. 앞 데이터 중 Writing-Zero는 학습 데이터를 공개하지 않았습니다',
  key: '좋은 글 y를 고정하고 PPL(y | x, z)를 가장 낮추는 사고 궤적 z를 gradient 없이 segment 단위 local search로 찾으면, RL이나 distillation 없이 열린 생성용 추론 궤적을 대량으로 만든다고 봤습니다',
  head: 'teacher 없이 글쓰기 사고 궤적을 얻으려면?',
  left: ['원천: 사고 없는 (x, y) 쌍 · WritingPrompts', ln(22, 60, 640, 20, '<b>x</b>: "마지막 등대지기의 이야기를 써 주세요"', 'b5')
    + ln(22, 150, 640, 20, '<b>y</b>: upvote가 높은 사람 이야기', 'b5') + ln(22, 236, 640, 21, 'y를 낳은 사고 z가 없음', 'b8 am')],
  op: 'segment 단위 local search', op2: 'PPL(y | x, z)가 낮아지면 채택',
  right: ['DeepWriting-20K 한 건 (x, z*, y)', ln(22, 56, 660, 19, '<b>z*</b>: "독자가 등대가 꺼질 것을 먼저 알게 한다. 그런데 …"', 'b5') + ln(22, 130, 660, 19, '반성 토큰을 포함한 단계별 사고', 'b5 m')
    + ln(22, 236, 660, 20, '같은 y를 가장 그럴듯하게 만드는 z', 'b8 g')],
  foot: foot(pp('reer') + ' Abstract · §1 · §2.1 · §2.2 · §2.3.1 · §4. LongWriter6K는 데이터 원천 중 하나. x · y · z는 설명용 예시.') });
{
  const tb = mtab([['같은 Qwen3-8B-Base · 혼합 학습', 'LongBench-Write', 'WritingBench-D'], ['Full (탐색 후 궤적)', '91.28', '70.57'], ['탐색 전 초기 궤적 z(0)', '83.20', '65.66'], ['합성 데이터 제거', '82.93', '57.72'], ['반성 토큰 제거', '86.97', '62.04']], [0, 480, 700], 920, (i, j) => i === 1 && j > 0, 46);
  slides.push({ part: 'p5', sub: 'REER: 구축', short: 'REER 구축', ax: [3],
    title: 'teacher 없이 궤적을 찾자 탐색 전보다\nLongBench-Write **83.20 → 91.28**입니다',
    cues: [],
    foot: foot(pp('reer') + ' §1 · §2.3 · §3.1 · §3.2 · §3.4 · Table 1 · Table 2. 평가는 LLM judge(Claude-3.7 · GPT-4o). 궤적 수는 §3.1 기준이고 §1은 16,000 samples, §2.3.2는 20,000 query-solution pairs라 적음.'),
    body: flowCard([['사고 없는 (x, y) 쌍', 'WritingPrompts · Gutenberg · WildChat · LongWriter6K'], ['초기 사고 z(0) 생성', 'Qwen2.5-32B-Instruct'], ['segment 단위 local search', 'PPL(y | x, z)로 채택', 1], ['반복 사고 필터 → DeepWriting-20K', '궤적 약 20,000 · query 16,000', 1]])
      + proof(800, '④ 통제 비교: 같은 base · OpenThoughts 혼합에서 한 요소만 제거', sv(40, 60, 920, 250, tb)
        + inner(40, 304, 920, 18, '같은 (x, y)로 궤적 없이 학습한 비교가 없어 사람 글과 궤적의 효과가 나뉘지 않습니다', 'b5 m'))
      + tail5('원문에 Limitations 절은 없고, 본문은 instruction tuning 중 반복 · 퇴화 사고가 나타나 휴리스틱 필터 두 개로 걸렀고, LLM judge에 편향이 있을 수 있으며, Llama-3.1-8B-Base는 사고 과정을 잘 내재화하지 못했다고 적습니다. PPL을 생성 모델 하나로 계산해 이 대리 지표가 사람 판단과 맞는지 검증하지 않았고, 데이터 수치가 원문 안에서 어긋납니다. 뒤 핵심 논문 중 이 한계를 이어받은 논문은 없고, DPWriter · Multi-Genre · RubricHub가 재료나 기준선으로 씁니다',
        'teacher 없이 사고 궤적이 필요하면 좋은 글의 PPL을 낮추는 탐색으로 만들되, 궤적 없는 대조군으로 효과를 따로 잽니다', NOLIM) });
}
chg({ part: 'p5', sub: 'LongPage: 변화', short: 'LongPage 변화', ax: [4, 3],
  title: 'LongPage는 assistant 문체의 합성 소설 대신\n**사람 원문을 책 단위 정답으로** 썼습니다',
  why: '<b class="m">출처: 외부(Re3 · DOC · assistant 정렬)</b> memory · retrieval · planning 연구는 장거리 일관성을 겨냥하지만 일관성만으로 사람다운 문학 품질이 나오지 않습니다. assistant 정렬 모델은 동기를 과하게 설명하고 갈등을 너무 직접 풀며, 소설에 필요한 기만 · 모호성 · 신뢰할 수 없는 화자를 피하도록 학습됐습니다',
  key: '공개 도서를 scene · chapter · book 단계로 점점 굵게 요약해 Planning Scaffold를 만들고 학습 때 이 방향을 뒤집으면, 정답은 사람이 쓴 원문 prose로 둔 채 책 한 권 규모의 생성을 학습할 수 있다고 봤습니다',
  head: '책 한 권을 사람 문장으로 학습하려면?',
  left: ['원천: Project Gutenberg 공개 도서 한 권', ln(22, 60, 640, 20, '<b>원문</b>: 19세기 장편 소설 전체', 'b5')
    + ln(22, 150, 640, 20, '<b>계획</b>: 없음', 'b5') + ln(22, 236, 640, 21, '책 단위 생성을 바로 배우기 어려움', 'b8 am')],
  op: 'scene → chapter → book 요약', op2: '학습 때 방향 뒤집기',
  right: ['LongPage 한 권', ln(22, 56, 660, 19, '<b>scaffold</b>: 세계 규칙 · story arc · 인물 원형 · 장면 요약', 'b5') + ln(22, 130, 660, 19, '<b>학습 순서</b>: prompt → book preview → plan → 원문', 'b5')
    + ln(22, 236, 660, 20, '정답은 사람이 쓴 원문 prose', 'b8 g')],
  foot: foot(pp('lp') + ' Abstract · §1. 원문과 scaffold 항목은 설명용 예시.') });
{
  const tb = mtab([['진단 (첫 장)', '이 모델', 'GPT-5.5', 'Opus 4.8', 'DS V4 Pro'], ['Mystery remains unresolved', '32.3%', '7.2%', '6.4%', '15.9%'], ['Blocked goal triggers response', '74.0%', '25.3%', '51.4%', '46.9%']], [0, 420, 560, 700, 820], 920, (i, j) => j === 1 && i > 0);
  slides.push({ part: 'p5', sub: 'LongPage: 구축', short: 'LongPage 구축', ax: [4, 3],
    title: '사람 원문을 책 정답으로 쓰자 통제 비교 없이\n**7개 진단 모두 GPT-5.5보다** 높았습니다',
    cues: [],
    foot: foot(pp('lp') + ' §3.1 · §4.1 · §4.2 · §4.4 Table 1 · Fig. 5 · §6 · Appendix B Table 2 · Appendix C. 진단은 Gemma4 31B가 특징을 추출하고 결정적 규칙으로 판정. 6,067권은 ' + ref('데이터셋 카드', 'https://huggingface.co/datasets/Pageshift-Entertainment/LongPage') + ' 값.'),
    body: flowCard([['Gutenberg 공개 도서', '약 6,000권'], ['scene → chapter → book 요약', 'Planning Scaffold 역추출', 1], ['방향 뒤집기', 'prompt → preview → plan → 원문', 1], ['Ministral 3 14B Base SFT', '최대 길이 262,144 tokens']])
      + proof(800, '④ 통제 비교 없음: 360 prompt의 첫 장, 7개 진단', sv(40, 64, 920, 160, tb)
        + inner(40, 230, 920, 18, 'Opus 4.8은 3개, DeepSeek V4 Pro는 4개 진단에서 이 모델보다 높습니다. scaffold 유무 · 원문 대 합성 prose 비교는 없습니다', 'b5 m'))
      + tail5('원문은 뒤 단계로 갈수록 준수가 약해진다고 적습니다(Prompt→Preview 93.7%, Preview→Plan 54.2%, Plan→첫 장 39.2%, chapter 계획 준수는 1장 73.1%에서 마지막 평가 장 50.8%). 충분히 긴 생성은 복구되지 않는 반복 나선에 빠져 완결된 책을 쓰지 못하고, fanfiction 전이가 약합니다. 품질 평가가 첫 장뿐이고 사람 평가와 ablation이 없습니다. 이 한계를 이어받은 논문은 아직 없습니다',
        '책 단위 사람 원문을 정답으로 쓸 때는 scaffold 유무 비교와 장별 준수율을 함께 재야 효과를 말할 수 있습니다') });
}

/* ---------- PART 6 정리 ---------- */
{
  const H = ['데이터', '연도', '갈래', '깊게 판 축', '원천 (정답 출처)', '학습', '규모'];
  const cols = [230, 70, 120, 150, 500, 170, 440];
  const A = [H, ['Suri', '2024', '장문 SFT', '사람글 · 길이', '사람 장문 + GPT-4-turbo 역번역 지시', 'SFT · I-ORPO', '20K (학습 10K)'],
    ['LongWriter', '2024', '장문 SFT', '길이', 'GLM-4 SFT · WildChat 지시 + GPT-4o AgentWrite', 'SFT', '6,000 (출력 2k~32k words)'],
    ['Writing-Zero', '2025', 'RL 보상', '보상', '사내 중국어 선호 쌍 (비공개)', 'GenRM + BRPO', 'GenRM 쌍 약 10K'],
    ['Writing-RL', '2025', 'RL 보상', '보상', 'LongWriter · WritingBench 학습셋 + 기준 답안', 'PPO', '약 3k'],
    ['LongWriter-Zero', '2025', 'RL 보상', '길이 · 궤적', 'WildChat · LMSYS 프롬프트 (정답 없음)', 'CPT + GRPO', 'CPT 30B 토큰 · RL 150 step'],
    ['RaR · RubricHub (14 deck)', '2025 · 26', 'RL 보상', '보상', '프롬프트별 rubric (RaR은 writing 없음)', 'rubric RL', '각 약 20k · 약 110k (Writing 15.9%)']];
  slides.push({ part: 'p6', sub: '요약표 ① 장문 SFT · RL 보상', short: '요약 ①', cues: [],
    title: '장문 SFT 갈래는 정답 길이를 늘렸고\n**RL 보상 갈래는 채점 신호를** 바꿨습니다',
    foot: foot('규모는 각 논문 원문 값이고 Writing-RL 약 3k = 1.5k × 2. LongWriter-Zero 공개 RL 데이터 8,605건은 ' + ref('데이터셋 카드', 'https://huggingface.co/datasets/THU-KEG/LongWriter-Zero-RLData') + ' 값. RaR · RubricHub의 논문 장은 14 deck.'),
    body: table(120, 352, cols, A, 76, 18, (i, j) => j === 3 && i > 0, .2) });
  const Bt = [H, ['Diverse CW', '2025', '다양성', '다양성', 'r/WritingPrompts 사람 응답', 'DDPO · DORPO', '응답 421,330 · prompt 95,805'],
    ['Antislop', '2025', '다양성', '다양성', '모델 출력의 금지 위치 토큰 쌍', 'FTPO', '학습 예시 상한 12,000 (설정)'],
    ['VR-CLI', '2025', '사람 글', '사람글 · 궤적', '2024년 이후 출간 책 30권', 'RL (PPL 보상)', '학습 1,004장 (비공개)'],
    ['REER', '2025', '사람 글', '궤적', 'WritingPrompts · Gutenberg · WildChat · LongWriter6K', 'SFT', '궤적 약 20,000'],
    ['LongPage', '2026', '사람 글', '사람글 · 궤적', 'Gutenberg 공개 도서 원문', 'SFT', '약 6,000권']];
  slides.push({ part: 'p6', sub: '요약표 ② 다양성 · 사람 글', short: '요약 ②', cues: [],
    title: '다양성 갈래는 품질을 지키며 균질화를 줄였고\n**사람 글 갈래는 사람 원문을** 정답과 보상에 썼습니다',
    foot: foot('규모는 각 논문 원문 값. Antislop 12,000은 App. M 설정 파일의 상한. VR-CLI 데이터는 저작권 도서라 공개하지 않음.'),
    body: table(120, 352, cols, Bt, 88, 18, (i, j) => j === 3 && i > 0, .2) });
}
{
  const rows = [['recipe', '글쓰기 보상', '사람 글 · 데이터'],
    ['Kimi K2', 'K2 critic이 rubric으로 pairwise 순위<br>verifiable rollout으로 critic 계속 갱신', 'core · prescriptive · 사람 작성 rubric<br>creative writing · open-ended QA'],
    ['DeepSeek-V4', 'scalar RM 대신 rubric-guided 데이터 + GRM<br>GRM 자체에도 RL', 'writing 특정 데이터 서술 없음<br>중국어 창작 글 품질 승률 77.5%'],
    ['GLM-5', 'rule + ORM + GRM hybrid<br>writing · role-play · 번역', '전문가 응답을 문체 anchor로<br>role-play SFT를 자동 · 사람 필터'],
    ['Writer-R1 · DPWriter', 'SFT 15K → rubric RL 약 4K (GSPO)<br>cold-start SFT 43K → GRPO', '궤적 담긴 SFT 뒤 rubric · judge RL<br>DPWriter는 DeepWriting을 cold-start에']];
  slides.push({ part: 'p6', sub: '2026년 12월 채택', short: '채택 현황',
    title: '공개 recipe는 rubric · GRM으로 글을 채점하고\n**사람 글을 기준점으로** 넣습니다',
    cues: [cue('공개 모델', 'LongWriter-Zero-32B와 RL 데이터 8,605건(' + ref('데이터셋 카드', 'https://huggingface.co/datasets/THU-KEG/LongWriter-Zero-RLData') + ')이 공개되어 있습니다')],
    foot: foot('Kimi K2, 2025, arXiv:2507.20534 §3.2 · §3.2.2 · DeepSeek-V4, 2026, arXiv:2606.19348 §5.1.1 · §5.4.1(Gemini-3.1-Pro 대비) · GLM-5, 2026, arXiv:2602.15763 §3.1 · §3.4 · Writer-R1, 2026, arXiv:2603.15061 · DPWriter, 2026, arXiv:2601.09609.'),
    body: table(120, 352, [300, 690, 650], rows, 100, 18, (i, j) => j === 1 && i > 0 && i < 4, .2)
      + inner(140, 900, 1640, 19, '<b class="g">그래서</b> 2026년 12월에 고른다면 계획 · 추론 궤적이 담긴 SFT 데이터 뒤에 프롬프트별 rubric이나 pairwise judge 보상 RL을 두고, 사람 글을 보상의 기준점으로 섞습니다', 'b5') });
}
/* 남은 문제: 2026 후보는 ①과 ②만 한 줄씩. 머리 아래 줄에 이어받은 앞 한계를 적는다 */
{
  const two = (o) => slides.push({ part: 'p6', sub: o.sub, short: o.short, title: o.title, cues: [], foot: foot(o.foot),
    body: o.C.map((c, i) => cardS({ x: 120 + i * 850, y: 352, w: 830, h: 588, d: .2 + i * .15, cls: i ? 'gl' : '', head: c[0] },
      inner(40, 78, 750, 18, c[3], 'b7 m') + sep(118)
      + inner(40, 134, 750, 18, '① 막힌 점', 'b8 m') + inner(40, 164, 750, 19, c[1], 'b5') + sep(336)
      + inner(40, 352, 750, 18, '② 핵심 통찰', 'b8 g') + inner(40, 382, 750, 19, c[2], 'b5')
      + (c[4] ? inner(40, 512, 750, 19, '<b class="g">그래서</b> ' + c[4], 'b5') : ''))).join('') });
  two({ sub: '남은 문제 ① rubric 보상', short: '남은 문제: rubric',
    title: '남은 문제 하나는 rubric 보상이\n**창작에서 hacking되는 것**입니다',
    foot: 'Rubric Curriculum RL, 2026, arXiv:2611.06244 §1 · Fig. 1 · App. A.4 · A.5 · Table 5 · RISE-RL, 2026, arXiv:2608.09123 Abstract · §1 · §4.',
    C: [['Rubric Curriculum RL (2026-11)', 'RaR식 rubric 보상은 creative writing에서 hacking되어 승률이 55~65%에서 일찍 포화하고, n-gram 반복 점수가 base 11.51보다 높은 13.58로 오릅니다. Writing-Zero식 별도 pairwise RM은 사람 선호 데이터와 teacher가 필요합니다', '같은 모델이 pairwise 선호로 judge를 맡고 rubric 항목을 curriculum으로 늘려, 새 데이터 · 사람 주석 · 더 강한 teacher 없이 Qwen3-4B에서 사람 평가 승률 70.5%(base 대비)를 냅니다', '이어받은 한계: RaR ⑤ 의학 · 과학만, 학습 중 hacking 분석 없음', 'rubric 보상 RL은 승률과 함께 n-gram 반복을 재며 씁니다'],
      ['RISE-RL (2026-08)', 'Rubric-RL은 judge가 준 criterion 점수를 scalar 하나로 합쳐 진단 정보를 버리고, on-policy 탐색이 제한돼 계속 놓치는 항목을 겨냥하지 못합니다', '자주 놓친 rubric 항목으로 유도한 궤적 중 natural rollout보다 나은 것만 보조 목적으로 학습합니다. RubricHub 86,355 prompt(grader gpt-oss-120b)로 Qwen3-14B가 CreativeWriting-V3에서 6.0점 오릅니다', '이어받은 한계: RaR식 scalar 집계 · 재료는 RubricHub', '']] });
  two({ sub: '남은 문제 ② 다양성 · 장르', short: '남은 문제: 다양성',
    title: '다음은 RL 중 다양성을 지키고\n**story 밖 장르로 넓히는 것**입니다',
    foot: 'DPWriter, 2026, arXiv:2601.09609 §1 · §2 · §4 · Scaling Creative Writing Beyond Story-Centric Data with Attribute-Guided Genre Expansion (Multi-Genre), 2026, arXiv:2608.13947 Abstract · §2 · Table 2.',
    C: [['DPWriter (2026-01)', 'RL 학습은 출력 다양성을 떨어뜨리는데, 기존 방법은 rollout 과정을 통제하지 않아 탐색을 다루지 못합니다', '계획 단계에서 분기를 만들고 그룹 단위 다양성 보상으로 서로 다른 궤적을 장려합니다(Qwen3-4B-Base, cold-start SFT 43K 뒤 GRPO)', '같은 다양성 축 · Diverse CW는 관련 연구 한 줄로 인용', ''],
      ['Multi-Genre (2026-08)', '공개 창작 데이터가 story 중심이라, 다른 장르의 구조 · 문체 · 형식 관례를 따르지 못합니다', '사람이 쓴 story prompt로 주제 다양성을, GPT-5가 뽑고 사람이 검토한 장르 속성으로 형식을 통제해 13개 장르 약 50K를 만듭니다. 2K 표본 Qwen3-8B WritingBench 59.1 대 DeepWriting 55.5', '출처: 외부 · 공개 데이터의 장르 편중', '']] });
  two({ sub: '남은 문제 ③ 사람 글 · 과정', short: '남은 문제: 사람 글',
    title: '또 하나는 사람 글과 창작 과정을\n**작은 모델 · 비영어로 옮기는 것**입니다',
    foot: 'POLARIS: Guiding Small Models to Write Long Stories, 2026, arXiv:2606.04095 Abstract · §1 · §3 · G.1 · COIG-Writer: A High-Quality Dataset for Chinese Creative Writing with Thought Processes, 2025, arXiv:2510.14763 Abstract · §1 · Table 1.',
    C: [['POLARIS (2026-06)', '강한 recipe는 큰 · 특화 base, continual pretraining, custom RM에 기대 작은 규모에서 재현하기 어렵습니다. LongWriter-Zero-32B 출력은 줄 58%가 앞 줄 그대로의 반복입니다', 'frontier judge의 Story Quality rubric 보상에 사람 글을 GRPO 그룹 안 고보상 기준점으로 넣습니다(상업 선집 100권 1,388쌍, Qwen3.5-9B)', '이어받은 한계: LongWriter-Zero ⑤ 반복 hacking', 'RL에 사람 글을 넣을 때는 정답이 아니라 그룹 안 기준점으로도 쓸 수 있습니다'],
      ['COIG-Writer (2025-10)', 'LLM의 창작은 특히 비영어 맥락에서 체계적으로 약합니다', '고품질 중국어 글에서 prompt와 창작 사고 과정을 역추출한 1,665 triplet(51개 장르)을 만들고, 일반 데이터와 섞어야 안정된다고 봅니다(실험한 비율 1:1.2~1:12)', 'REER와 같은 역추출 발상 · 서로 인용 없음', '']] });
  slides.push({ part: 'p6', sub: '남은 문제 ④ 암묵 선호', short: '남은 문제: 암묵 선호', cues: [],
    title: '마지막은 rubric과 verifier로\n**표현되지 않는 선호**입니다',
    foot: foot('Verifiable, Articulable, and Tacit Components of Preference (CreativePreferences), 2026, arXiv:2610.03025 Abstract · 부록(도메인 목록). 7개 도메인은 수학 · 코딩 · 법률 · 학계 · 저널리즘 · creative writing · 유머.'),
    body: cardS({ x: 120, y: 352, w: 830, h: 588, d: .2, head: 'CreativePreferences (2026-10)' },
        inner(40, 78, 750, 18, '출처: 외부 · rubric 보상 표준에 대한 반론', 'b7 m') + sep(118)
        + inner(40, 134, 750, 18, '① 막힌 점', 'b8 m') + inner(40, 164, 750, 19, 'rubric · verifier 보상은 선호를 말이나 코드로 옮길 수 있다고 가정합니다. 사람 선호 가운데 그렇게 옮기지 못하는 부분은 이 보상에 담기지 않습니다', 'b5') + sep(336)
        + inner(40, 352, 750, 18, '② 핵심 통찰', 'b8 g') + inner(40, 382, 750, 19, '7개 도메인 42개 과제, 280만 텍스트에 3억 1,700만 사람 판단을 모아 실행 프로그램 · rubric 은행 · 학습 모델로 선호를 모델링하면, 사람 선호는 표현 · 검증할 수 있는 범위를 넘고 판단 인원이 늘수록 간극이 커집니다', 'b5'))
      + cardS({ x: 970, y: 352, w: 830, h: 588, d: .35, cls: 'gl', head: '이 deck이 남긴 두 문제' },
        inner(40, 84, 750, 20, 'rubric reward hacking', 'b8 bl') + inner(40, 124, 750, 19, 'rubric 보상은 창작에서 반복 · 상투 패턴으로 점수를 땁니다(Rubric Curriculum RL, LongWriter-Zero A.6)', 'b5') + sep(250)
        + inner(40, 270, 750, 20, 'rubric으로 표현하기 어려운 선호', 'b8 bl') + inner(40, 310, 750, 19, '말로 옮긴 기준만 최적화하면 암묵적 선호에서 멀어질 수 있다고 CreativePreferences는 봅니다', 'b5')
        + inner(40, 500, 750, 19, '<b class="g">그래서</b> rubric 보상은 사람 글 기준점과 사람 평가로 함께 점검합니다', 'b5')) });
}

/* ---------- 마무리 ---------- */
slides.push({ part: 'end', plain: true, title: '마무리', short: '마무리', cues: [],
  body: el({ cls: 'end-t' }, '끝') });

/* 데이터 장마다 오른쪽 위에 축 띠를 붙인다 */
slides.forEach((sl) => { if (sl.ax) { sl.body += axBand(sl.ax); delete sl.ax; } });

window.DECK = { parts: PARTS, slides };
