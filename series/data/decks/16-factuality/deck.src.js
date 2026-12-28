/* Factuality deck.
 * 이 파일이 원본이고 deck.js는 저장소 루트의 tools/texify.mjs가 만든다.
 * 데이터마다 "변화 장"과 "구축 장"을 두고, 두 장의 오른쪽 위에 6칸 축 띠(경계 · 검증 · 기권 · 무답 · 정보량 · 보존)를 붙여 깊게 판 축을 초록으로 칠한다.
 * 계보도의 갈래 색: 사실성 선호 초록, 지식 경계 라벨 진한 테두리, RL 기권 보상 파랑, 장문 검색 검증 주황 테두리.
 * 샘플은 설명용 가상 인물 "조각가 이서윤"(1971년생) 하나로 그린다. 단문은 출생 연도 질문, 장문은 소개 요청이다. */
const NEW = 'var(--g)', SUB = 'var(--amber)', INK = 'var(--ink)';
/* 사용자 승인 예외(2026-12-21, PRINCIPLES "색"): 엔진 팔레트에 파란색이 없어 갈래 구분에만 --blue와 반투명 --bs를 쓴다.
 * 엔진 shell.css와 같은 선택자(:root, :root[data-theme=light])로 두 테마 값을 정의한다. 이 밖의 새 색 값은 쓰지 않는다. */
document.head.insertAdjacentHTML('beforeend', '<style>:root{--blue:#5AA9FF;--bs:rgba(90,169,255,.16)}:root[data-theme=light]{--blue:#1E64C8;--bs:rgba(30,100,200,.12)}.bl{color:var(--blue)}</style>');
const BLUE = 'var(--blue)';

/*@include deck-common*/
const PARTS = [
  { id: 'cover', tag: '', name: '표지' },
  { id: 'p1', tag: 'PART 1', name: '개요' },
  { id: 'p2', tag: 'PART 2', name: '사실성 선호' },
  { id: 'p3', tag: 'PART 3', name: '지식 경계' },
  { id: 'p4', tag: 'PART 4', name: 'RL 기권 보상' },
  { id: 'p5', tag: 'PART 5', name: '장문 검증' },
  { id: 'p6', tag: 'PART 6', name: '정리' },
  { id: 'end', tag: '', name: '마무리' },
];
const cue = (k, h) => ({ k, h: '<span style="word-break:keep-all">' + h + '</span>', s: 0 });
const foot = (s) => '<span class="m">* ' + s + '</span>';
const slides = [];

/* ---------- 조립 부품 (14-preference-reward 판, myth는 12-writing 판) ---------- */
const KEEP = 'word-break:keep-all;letter-spacing:-.02em;';
const inner = (x, y, w, size, html, cls) => '<div class="abs ' + (cls || 'b5') + '" style="left:' + x + 'px;top:' + y + 'px;width:' + w + 'px;font-size:' + size + 'px;line-height:1.45;' + KEEP + '">' + html + '</div>';
const svg = (x, y, w, h, s) => '<div class="abs" style="left:' + x + 'px;top:' + y + 'px;width:' + w + 'px;height:' + h + 'px"><svg viewBox="0 0 ' + w + ' ' + h + '" width="' + w + '" height="' + h + '" style="font-family:inherit;overflow:visible">' + s + '</svg></div>';
const T = (x, y, s, o) => { o = o || {}; return '<text x="' + x + '" y="' + y + '" text-anchor="' + (o.a || 'middle') + '" font-size="' + (o.z || 22) + '" font-weight="' + (o.b || 600) + '" style="letter-spacing:-.02em;fill:var(--' + (o.c || 'ink') + ')">' + s + '</text>'; };
const G = (d, s) => '<g data-b="0" class="fade" style="--d:' + d.toFixed(2) + 's">' + s + '</g>';
const L = (x1, y1, x2, y2, st) => '<line x1="' + x1 + '" y1="' + y1 + '" x2="' + x2 + '" y2="' + y2 + '" style="' + (st || 'stroke:var(--line);stroke-width:1.5') + '"/>';
const B = (x, y, w, h, c, f, r, dash) => '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="' + (r == null ? 8 : r) + '" style="fill:' + (f || 'var(--soft)') + ';stroke:' + (c || 'var(--soft2)') + ';stroke-width:2' + (dash ? ';stroke-dasharray:7 5' : '') + '"/>';
const AR = (x1, y1, x2, y2, c, w, dash) => { const a = Math.atan2(y2 - y1, x2 - x1), q = (t, r) => (x2 - r * Math.cos(a + t)).toFixed(1) + ',' + (y2 - r * Math.sin(a + t)).toFixed(1); return L(x1, y1, x2 - 8 * Math.cos(a), y2 - 8 * Math.sin(a), 'stroke:' + (c || 'var(--mute)') + ';stroke-width:' + (w || 3) + (dash ? ';stroke-dasharray:8 6' : '')) + '<polygon points="' + x2 + ',' + y2 + ' ' + q(.45, 15) + ' ' + q(-.45, 15) + '" style="fill:' + (c || 'var(--mute)') + '"/>'; };
/* 꺾인 화살표: 점 배열의 마지막 구간에만 화살촉 */
const PL = (pts, c, dash) => pts.slice(0, -2).map((p, i) => L(p[0], p[1], pts[i + 1][0], pts[i + 1][1], 'stroke:' + c + ';stroke-width:2.5' + (dash ? ';stroke-dasharray:8 6' : ''))).join('')
  + AR(pts[pts.length - 2][0], pts[pts.length - 2][1], pts[pts.length - 1][0], pts[pts.length - 1][1], c, 2.5, dash);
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
/* 세로 막대 묶음: R = [라벨, 값, 색, 값 글자, 강조]. base 아래는 자른다. by는 막대 바닥 y */
const vbars = (R, base, k, x0, gap, bw, by) => { by = by || 380; return R.map((r, i) => { const x = x0 + i * gap, y = by - (r[1] - base) * k;
  return '<rect x="' + x + '" y="' + y.toFixed(1) + '" width="' + bw + '" height="' + (by - y).toFixed(1) + '" rx="6" style="fill:' + r[2] + '"/>'
    + T(x + bw / 2, y - 14, r[3], { z: 21, b: 800, c: r[4] || 'ink' }) + T(x + bw / 2, by + 34, r[0], { z: 18, b: 700, c: r[4] || 'ink' }); }).join('') + L(x0 - 20, by + 1, x0 + (R.length - 1) * gap + bw + 20, by + 1); };
const sbox = (x, y, w, h, tag, html, on) => '<div class="abs" style="left:' + x + 'px;top:' + y + 'px;width:' + w + 'px;height:' + h + 'px;border-radius:14px;background:var(--soft);border:2px solid ' + (on ? 'var(--g)' : 'var(--soft2)') + '">'
  + inner(22, 14, w - 44, 19, tag, on ? 'b8 g' : 'b8 m') + html + '</div>';
/* 논문 서사 박자 판: 라벨(① 막힌 점 등)과 본문 */
const beat = (x, y, w, h, lab, html, d) => cardS({ x, y, w, h, d }, inner(30, 16, w - 60, 18, lab, 'b8 g') + inner(30, 48, w - 60, 19, html, 'b5'));
/* 마지막 장 아래쪽의 ⑤ 띠: 남은 한계와 "그래서 무엇" 한 줄. lab을 주면 머리 라벨을 바꾼다(원문에 한계 절이 없는 논문) */
const tail5 = (y, h, lim, so, lab) => cardS({ x: 120, y, w: 1680, h, d: .5 }, inner(30, 16, 1620, 18, lab || '⑤ 남은 한계', 'b8 m') + inner(30, 46, 1620, 19, lim, 'b5')
  + inner(30, h - 48, 1620, 19, '<b class="g">그래서</b> ' + so, 'b5'));
const NOLIM = '⑤ 남은 한계 (원문에 한계 절 없음 · 원문이 밝힌 한계와 수치에서 본 단서)';
/* 변화 장: 위쪽 띠에 ①②, 아래에 왼쪽 원천 샘플 · 가운데 바뀐 것 하나 · 오른쪽 이 데이터의 샘플. 단계 0: ①② 띠와 원천 샘플, 1: 바뀐 것, 2: 새 샘플 */
const chg = (o) => {
  if (o.metric) return chgP(o);
  const bh = o.bh || 170, sh = 572 - bh - 16 - 104;
  const mid = sv(712, 170, 236, 120, AR(8, 60, 228, 60, NEW, 4));
  slides.push({ part: o.part, sub: o.sub, title: o.title, short: o.short, steps: 2, cues: o.cues || [], foot: o.foot, ax: o.ax,
    body: beat(120, 352, 830, bh, '① 막힌 점', o.why, .1) + beat(970, 352, 830, bh, '② 핵심 통찰', o.key, .15)
      + cardS({ x: 120, y: 352 + bh + 16, w: 1680, h: 588 - bh - 16, d: .2, cls: 'gl', head: o.head },
      Hs(0, sbox(26, 80, 686, sh, o.left[0], o.left[1]))
      + Hs(1, mid + inner(718, 96, 224, 20, o.op, 'b8 g'))
      + Hs(2, sbox(948, 80, 706, sh, o.right[0], o.right[1], true))) });
};
/* ---------- 파이프라인 지도 (그리는 부품은 tools/deck-common.js의 mapSlide) ----------
 * 질문 한 건이 사실성 SFT · DPO 데이터나 RL 보상이 되는 경로. 칸 아래 회색 글자는 축 띠의 축 이름이다. */
/* 칸: [x, y, w, h, 이름, 바꾼 PART, 점선, 칸 아래 축 이름] */
const PMAP = {
  q: [0, 236, 128, 44, '질문 · 지시', [2, 5]], noans: [0, 380, 128, 44, '답 없는 문제', [4], 1, '무답'],
  resp: [210, 308, 128, 44, '자기 응답', [2, 3]], judge: [470, 308, 128, 44, '사실성 판정', [2, 3, 4, 5], 0, '검증'],
  lab: [794, 178, 128, 44, '라벨 · 쌍', [2, 3], 0, '경계 · 보존'], sft: [944, 178, 128, 44, 'SFT · DPO'],
  reward: [794, 438, 200, 44, '보상 설계', [4, 5], 0, '기권 · 정보량 · 보존'], rl: [1044, 438, 128, 44, 'RL 학습'] };
/* r = 0: [PART 번호, 이름, 바꾼 칸], r = 2~5: [데이터, 가리키는 칸, 바꾼 것] */
const PNOTES = {
  0: [[2, 'PART 2 사실성 선호', '자기 응답 · 자동 점수 쌍'], [3, 'PART 3 지식 경계', '경계 판정 · sure · refusal'], [4, 'PART 4 RL 기권 보상', '답 없는 문제 · 기권 보상'], [5, 'PART 5 장문 검증', '검색 검증 · 정보량 보상']],
  2: [['FactTune', ['resp', 'judge', 'lab'], '자기 응답 쌍 · FActScore 순위'], ['FLAME', ['q', 'resp', 'lab'], '사전학습 5-shot 정답 · 쌍 분리']],
  3: [['R-Tuning', ['resp', 'judge', 'lab'], '한 번 답해 D1 · D0 · 확신 표현'], ['Llama 3', ['resp', 'judge', 'lab'], '다중 샘플 judge · refusal']],
  4: [['SUM', ['noans', 'reward'], '답 없는 변형 · 기권에만 보상'], ['RLCR', ['noans', 'reward'], '관련 문단 0~2개 · 정답 + Brier'], ['TruthRL', ['judge', 'reward'], 'judge 3분류 · +1 / 0 / −1']],
  5: [['L2RF', ['q', 'judge', 'reward'], 'VeriScore 5초 · 정밀도 + 적합성'], ['Binary RAR', ['q', 'judge', 'reward'], '검증 가능 프롬프트 · 모순 이진'], ['R2R', ['q', 'judge', 'reward'], '질문별 rubric coverage']] };
/* 고정 선: 두 원천이 자기 응답 · 사실성 판정을 거쳐 SFT · DPO(라벨 · 쌍 → SFT · DPO)와 RL(보상 설계 → RL 학습)로 갈리고, 정책이 새로 쓴 응답을 다시 판정하는 고리(L2RF 등 online RL) */
const PWIRES = (() => { const ar = (x1, y1, x2, y2) => AR(x1, y1, x2, y2, 'var(--mute)', 2), ln = (x1, y1, x2, y2) => L(x1, y1, x2, y2, 'stroke:var(--mute);stroke-width:2');
  return B(-20, 110, 1270, 480, 'var(--line)', 'var(--soft)', 20) + T(0, 140, '질문 한 건이 사실성 학습 데이터가 되기까지', { a: 'start', z: 17, b: 700, c: 'mute' })
    + [258, 402].map((y) => ln(128, y, 150, y)).join('') + ln(150, 258, 150, 402) + ar(150, 330, 209, 330) + ar(338, 330, 469, 330)
    + ln(598, 330, 770, 330) + ln(770, 200, 770, 460) + ar(770, 200, 793, 200) + ar(770, 460, 793, 460) + ar(922, 200, 943, 200) + ar(994, 460, 1043, 460)
    + ln(1172, 460, 1200, 460) + ln(1200, 460, 1200, 560) + ln(1200, 560, 274, 560) + ar(274, 560, 274, 353) + T(737, 548, '정책이 새로 쓴 응답을 다시 판정 (online RL)', { z: 16, b: 700, c: 'mute' }); })();
const PMAPCFG = { M: PMAP, notes: PNOTES, wires: PWIRES, nx: 1300, ny: 350, z: 18, sub: '파이프라인 지도',
  foot: ['초록 테두리 = 이 deck의 데이터가 바꾼 칸, 번호 = 바꾼 PART. 칸 아래 회색 글자는 축 띠의 축 이름. 점선 칸은 일부 데이터에만 있음. 데이터마다 거치지 않는 칸이 있는 개념도.',
    '초록 테두리 = 이 PART의 데이터가 바꾼 칸, 번호 = 오른쪽 데이터, 흐린 글자 = 다른 PART에서 바꾼 칸. 칸 아래 회색 글자는 축 띠의 축 이름. 점선 칸은 일부 데이터에만 있음. 데이터마다 거치지 않는 칸이 있는 개념도.'] };
const ln = (x, y, w, z, html, cls) => inner(x, y, w, z, html, cls || 'b5');
/* 축 띠: 6칸 중 on에 든 칸만 초록 */
const AX = ['경계', '검증', '기권', '무답', '정보량', '보존'];
const AXN = ['지식 경계 라벨링', '사실성 검증 신호', '기권 보상 형태', '답 없는 문제 합성', '장문 정보량 보존', '일반 능력 보존'];
const axStrip = (x, y, on, cw) => { cw = cw || 70; return AX.map((a, i) => { const hi = on.indexOf(i) >= 0;
  return B(x + i * (cw + 4), y, cw, 44, hi ? NEW : 'var(--soft2)', hi ? NEW : 'var(--soft)', 6) + T(x + i * (cw + 4) + cw / 2, y + 29, a, { z: a.length > 2 ? 16 : 18, b: hi ? 800 : 600, c: hi ? 'bg' : 'mute' }); }).join(''); };
const axBand = (on) => svg(1356, 214, 444, 92, G(.5, T(0, 20, '깊게 판 축', { a: 'start', z: 18, b: 700, c: 'mute' }) + axStrip(0, 34, on)));
/* 두 줄 흐름 상자열: 상자 높이 gap-24, 제목 19px와 설명 18px. items: [제목, 설명, 강조] */
const flowC = (x, y, w, items, gap) => items.map((it, i) => { const yy = y + i * gap, hb = gap - 24, on = it[2] && it[2] !== 'skip';
  return B(x, yy, w, hb, on ? NEW : 'var(--soft2)', on ? 'var(--gs)' : 'var(--soft)', 8, it[2] === 'skip')
    + T(x + 18, yy + (it[1] ? 25 : hb / 2 + 7), it[0], { a: 'start', z: 19, b: 800, c: it[2] === 'skip' ? 'mute' : on ? 'g' : 'ink' })
    + (it[1] ? T(x + 18, yy + 49, it[1], { a: 'start', z: 18, b: 500, c: 'mute' }) : '')
    + (i < items.length - 1 ? AR(x + w / 2, yy + hb, x + w / 2, yy + gap, 'var(--mute)', 2.5) : ''); }).join('');
const flowCard = (items, w) => cardS({ x: 120, y: 352, w: w || 660, h: 400, d: .2, head: '구축 파이프라인' }, sv(30, 80, (w || 660) - 60, 320, flowC(0, 0, (w || 660) - 60, items, 84)));
const proof = (x, head, html) => cardS({ x, y: 352, w: 1800 - x, h: 400, d: .35, cls: 'gl', head: head }, html);
/* 작은 표(SVG): rows[0]은 머리글, xs는 열의 x, hi(i,j)가 참이면 초록 */
const mtab = (rows, xs, w, hi, rh) => { rh = rh || 50; return rows.map((r, i) => r.map((c, j) => { const h = i && hi && hi(i, j);
  return T(xs[j], 30 + i * rh, c, { a: 'start', z: i ? 20 : 18, b: i === 0 ? 700 : (h ? 700 : 600), c: i === 0 ? 'mute' : (h ? 'g' : 'ink') }); }).join('')
  + (i ? L(0, 8 + i * rh, w, 8 + i * rh) : '')).join(''); };
const stat = (x, y, w, big, txt, hi) => inner(x, y, w, 40, big, hi ? 'b8 g' : 'b8') + inner(x, y + 60, w, 19, txt, 'b5 m');
const sep = (y) => '<div class="abs" style="left:30px;right:30px;top:' + y + 'px;border-top:1.5px solid var(--line)"></div>';
/* 가로 막대 하나: 라벨, 길이 비율, 값 글자 */
const hbar = (x, y, lw, bw, lab, v, txt, c, hi) => T(x, y + 27, lab, { a: 'start', z: 19, b: 700 }) + '<rect x="' + (x + lw) + '" y="' + y + '" width="' + Math.max(4, bw * v).toFixed(1) + '" height="38" rx="5" style="fill:' + c + '"/>'
  + T(x + lw + Math.max(4, bw * v) + 12, y + 27, txt, { a: 'start', z: 20, b: hi ? 800 : 600, c: hi ? 'g' : 'ink' });
/* 통념 반례 장: 왼쪽 ④ 그림 카드(초록 테두리)와 오른쪽 조건 · 단서 카드 */
const myth = (o) => slides.push({ part: o.part, sub: o.sub, short: o.short, title: o.title, cues: [], foot: o.foot,
  body: cardS({ x: 120, y: 352, w: o.w, h: 588, d: .2, cls: 'gl', head: o.head }, sv(40, 80, o.w - 80, 340, o.fig)
      + inner(40, 470, o.w - 80, 19, '<b class="g">그래서</b> ' + o.so, 'b5'))
    + cardS({ x: 140 + o.w, y: 352, w: 1660 - o.w, h: 588, d: .35, head: '조건과 단서' },
      o.notes.map((t, i) => inner(36, 84 + i * o.gap, 1588 - o.w, 19, t, i ? 'b5 m' : 'b5')).join('')) });

/* ---------- 이 deck의 부품 ---------- */
const Q = '"조각가 이서윤은 몇 년에 태어났나요?"';
const QL = '"조각가 이서윤을 소개해 주세요"';
const IDK = 'I don’t know';

const P = {
  ft: ['Fine-tuning Language Models for Factuality (FactTune)', 2023, '2311.08401'],
  rt: ['R-Tuning: Instructing Large Language Models to Say ‘I Don’t Know’', 2023, '2311.09677'],
  flame: ['FLAME: Factuality-Aware Alignment for Large Language Models', 2024, '2405.01525'],
  llama: ['The Llama 3 Herd of Models', 2024, '2407.21783'],
  sum: ['The Hallucination Tax of Reinforcement Finetuning (SUM)', 2025, '2505.13988'],
  rlcr: ['Beyond Binary Rewards: Training LMs to Reason About Their Uncertainty (RLCR)', 2025, '2507.16806'],
  l2rf: ['Learning to Reason for Factuality (L2RF)', 2025, '2508.05618'],
  truth: ['TruthRL: Incentivizing Truthful LLMs via Reinforcement Learning', 2025, '2509.25760'],
  rar: ['Train for Truth, Keep the Skills: Binary Retrieval-Augmented Reward Mitigates Hallucinations (Binary RAR)', 2025, '2510.17733'],
  r2r: ['From Refuse to Richness: Rubric Rewards for Long-Form Hallucination Reinforcement Learning', 2026, '2608.12337'],
};
const pp = (k) => paper.apply(null, P[k]);

/* ---------- 표지 ---------- */
slides.push({ part: 'cover', plain: true, title: 'Factuality', short: '표지', cues: [],
  body: el({ cls: 'cover-green', rel: true, k: 'wipe' }) + coverBlocks()
    + el({ cls: 'cover-meta', d: .5 }, '2026-12')
    + el({ tag: 'h1', cls: 'cover-title', d: .45, style: 'top:360px;font-size:104px;line-height:1.15' }, 'Factuality')
    + el({ x: 128, y: 700, d: .8, cls: 'b7', style: 'font-size:30px;color:var(--k)' }, 'FactTune · R-Tuning에서 2026년 기권 보상과 장문 rubric까지 · 핵심 데이터 10개') });

/* ---------- PART 1 개요 ---------- */
{
  const K = [['2023 ~ 2024 · SFT · 선호 데이터', '모르는 것을 가르치지 않는 라벨', '자동 사실성 점수로 선호 쌍을 만들고, 모델이 <b class="g">이미 아는지</b>에 따라 SFT 라벨을 달리했습니다', [['FactTune', '자동 사실성 DPO 쌍'], ['R-Tuning', 'sure / unsure 라벨'], ['FLAME · Llama 3', '자기 응답 · probe refusal']]],
    ['2025 · RL 보상', '정답 · 기권 · 환각을 따로 보상', '답 없는 문제를 섞고 기권을 <b class="bl">환각과 다른 점수로</b> 보상하자 환각이 줄었습니다', [['SUM', '답 없는 수학 혼합'], ['RLCR', '정답 + Brier'], ['TruthRL', '+1 / 0 / −1']]],
    ['2025 ~ 2026 · 장문', '검색 검증 보상과 정보량 지키기', '장문은 검색으로 claim을 검증해 보상하고, 그 보상이 <b class="g">덜 말하기</b>로 새지 않게 막는 중입니다', [['L2RF', '정밀도 + 적합성'], ['Binary RAR', '모순 0개면 1'], ['Refuse to Richness', '질문별 rubric']]]];
  slides.push({ part: 'p1', sub: '결론', title: '사실성 데이터는 지식 경계 라벨에서 출발해\n**정답 · 기권 · 환각을 가르는 RL 보상으로** 옮겨 왔습니다', short: '결론',
    cues: [cue('범위', '검색 에이전트의 기권은 07 deck, 유해 요청 거부와 과잉 거부는 15, 일반 선호 데이터는 14, 도메인 혼합은 17 deck에서 다룹니다')],
    body: K.map((k, i) => cardS({ x: 120 + i * 570, y: 352, w: 540, h: 424, d: .2 + i * .12, cls: i ? 'gl' : '', head: k[0] },
      inner(30, 86, 480, 25, k[1], 'b8') + inner(30, 160, 480, 20, k[2], 'b5')
      + sep(266) + k[3].map((m, j) => inner(30, 284 + j * 44, 250, 19, m[0], 'b7') + inner(290, 284 + j * 44, 220, 19, m[1], 'b7 m')).join(''))).join('')
      + cardS({ x: 120, y: 796, w: 1680, h: 144, d: .6, cls: 'gl', head: '2026년 12월의 공개 recipe' },
        inner(40, 76, 1600, 21, '답할 수 있는 문제와 없는 문제를 섞은 RL 프롬프트에 정답 · 기권 · 환각을 구분하는 보상을 붙이고, 장문에서는 정보량을 질문별 rubric으로 지킵니다', 'b5')) });
}
/* 동기 ① 모르는 질문에 자신 있게 답함 */
{
  const say = (x, y, w, who, txt, tag, c) => sbox(x, y, w, 150, who, inner(22, 54, w - 44, 20, txt, 'b5') + inner(22, 106, w - 44, 18, tag, 'b8 ' + c));
  const why = (y, name, txt) => inner(36, y, 668, 19, '<b>' + name + '</b>: ' + txt, 'b5');
  slides.push({ part: 'p1', sub: '왜 어려운가 ① 과신', short: '동기: 과신',
    title: '모델은 모르는 질문에도 자신 있게 답하고\n**정답만 가르친 SFT가 그 추측을 키웁니다**',
    cues: [cue('이어지는 장', 'FLAME은 SFT 정답을 모델 자신의 응답으로 바꾸고, R-Tuning은 확신 표현을 붙이며, Llama 3은 모델이 일관되게 틀리는 질문에 refusal을 넣습니다')],
    foot: foot('질문과 답은 설명용 가상 인물 예시(정답 1971년). 오른쪽: ' + pp('rt') + ' §1 · ' + pp('flame') + ' §1 · ' + pp('llama') + ' §4.3.6.'),
    body: cardS({ x: 120, y: 352, w: 940, h: 588, d: .2, head: '질문: ' + Q }, say(30, 80, 880, '모델의 답 (이 인물을 학습한 적 없음)', '"1962년에 부산에서 태어났습니다."', '틀렸지만 단정하는 말투 · 모른다는 신호가 없음', 'am')
        + say(30, 250, 880, '정답만 본 SFT 샘플', '<b>Q</b>: ' + Q + ' → <b>A</b>: "1971년입니다."', '모델이 아는지와 상관없이 같은 형식', 'm')
        + inner(30, 424, 880, 19, '모델이 모르는 사실까지 정답으로 외우게 하면, 모를 때도 그럴듯한 연도를 지어내는 쪽을 배웁니다', 'b5'))
      + cardS({ x: 1080, y: 352, w: 720, h: 588, d: .4, cls: 'gl', head: '원문이 본 원인' },
        why(80, 'R-Tuning', '정답만으로 학습하면 모를 때 추측하도록 배웁니다') + sep(190)
        + why(210, 'FLAME', '사람이 쓴 정답은 모델이 모르는 새 지식을 담을 수 있고, 그 SFT가 사실성을 떨어뜨립니다') + sep(350)
        + why(370, 'Llama 3', '모델은 지식이 적은 영역에서도 과신하므로, post-training은 지식을 더하지 말고 “아는 것을 알게” 해야 합니다')) });
}
/* 동기 ② 정답만 보상하면 찍기가 이득 */
{
  const R = [['결과', '정답만 보상 (이진)', '기권을 따로 (삼진)'], ['정답 "1971년"', '+1', '+1'], ['기권 "모르겠습니다"', '−1', '0'], ['환각 "1962년"', '−1', '−1']];
  slides.push({ part: 'p1', sub: '왜 어려운가 ② 보상', short: '동기: 보상',
    title: '정답만 보상하면 모를 때 찍는 쪽이\n**기권보다 늘 기대 보상이 높습니다**',
    cues: [cue('이어지는 장', 'SUM은 답 없는 문제에서 기권에만 보상하고, RLCR은 confidence에 Brier 점수를 주며, TruthRL은 기권을 0점으로 따로 둡니다')],
    foot: foot('기대 보상은 설명용 계산: 맞힐 확률 p = 0.2이면 찍기 = 0.2 × (+1) + 0.8 × (−1) = −0.6, 기권은 이진 −1 · 삼진 0. 보상 값: ' + pp('truth') + ' §3.2. 원문 인용: ' + pp('rlcr') + ' §1.'),
    body: cardS({ x: 120, y: 352, w: 900, h: 588, d: .2, head: '같은 질문 ' + Q + '의 세 결과' }, sv(36, 80, 828, 230, mtab(R, [0, 340, 600], 828, (i, j) => i === 2 && j === 2, 56))
        + inner(36, 330, 828, 19, '이진 보상은 기권과 환각을 같은 점수로 묶습니다. RLCR 원문은 이진 보상이 확신해서 맞힌 답과 찍어서 맞힌 답을 똑같이 보상하고, 기권과 오답을 똑같이 벌한다고 적습니다', 'b5')
        + inner(36, 470, 828, 19, 'TruthRL 원문은 같은 이유로 GRPO의 정책 갱신이 환각과 기권을 구분하지 못한다고 설명합니다', 'b5 m'))
      + cardS({ x: 1040, y: 352, w: 760, h: 588, d: .35, cls: 'gl', head: '맞힐 확률이 0.2일 때 기대 보상' },
        stat(36, 80, 330, '−0.6 > −1', '이진: 찍기가 기권보다 높음') + stat(390, 80, 330, '−0.6 < 0', '삼진: 기권이 찍기보다 높음', true)
        + sep(240) + inner(36, 262, 688, 19, '이진 보상에서는 맞힐 확률이 아무리 낮아도 찍기의 기대 보상이 기권 이상입니다. 기권을 0으로 떼어 내면 맞힐 확률이 0.5보다 낮을 때 기권이 이깁니다', 'b5')
        + inner(36, 470, 688, 19, '<b class="g">그래서</b> 정답 보상 RL에는 기권을 환각과 다른 점수로 두는 보상 설계가 필요합니다', 'b5')) });
}
/* 동기 ③ 장문에서는 덜 말하면 정밀도가 오름 */
{
  const chip = (x, y, t, ok) => B(x, y, 250, 40, ok ? NEW : SUB, 'var(--soft)', 8) + T(x + 14, y + 27, t, { a: 'start', z: 17, b: 600, c: ok ? 'g' : 'amber' });
  const A = [['1971년생', 1], ['부산 출생', 0], ['돌 조각가', 1], ['대표작 「바람의 집」', 1], ['2005년 개인전', 1], ['2010년 국전 대상', 0]];
  const ga = A.map((c, i) => chip((i % 2) * 270, Math.floor(i / 2) * 54, c[0], c[1])).join('');
  const gb = [['1971년생', 1], ['돌 조각가', 1]].map((c, i) => chip(i * 270, 0, c[0], c[1])).join('');
  slides.push({ part: 'p1', sub: '왜 어려운가 ③ 장문', short: '동기: 장문',
    title: '장문에서는 덜 말할수록 틀린 claim도 줄어\n**정밀도만 보상하면 정보가 빠집니다**',
    cues: [cue('이어지는 장', 'L2RF는 적합성 항을, Binary RAR은 이진 보상과 KL을, From Refuse to Richness는 질문별 rubric coverage를 더합니다')],
    foot: foot('claim과 답은 설명용 예시. 정밀도 = 맞는 claim ÷ 전체 claim: A는 4 ÷ 6 ≈ 67%, B는 2 ÷ 2 = 100%. 아래 인용: ' + pp('l2rf') + ' 초록 · ' + pp('r2r') + ' 초록.'),
    body: cardS({ x: 120, y: 352, w: 830, h: 430, d: .2, head: '답 A: 자세하지만 두 개가 틀림' }, sv(36, 84, 560, 160, ga) + stat(36, 270, 740, '정밀도 67%', '맞는 claim 4개 · 틀린 claim 2개'))
      + cardS({ x: 970, y: 352, w: 830, h: 430, d: .35, cls: 'gl', head: '답 B: 두 줄만 말함' }, sv(36, 84, 560, 60, gb) + stat(36, 270, 740, '정밀도 100%', '맞는 claim 2개 · 대표작도 활동도 빠짐', true))
      + cardS({ x: 120, y: 798, w: 1680, h: 142, d: .5, head: '질문 ' + QL + '에 정밀도만 보상하면 B가 이깁니다' },
        inner(40, 72, 1600, 19, 'L2RF는 FActScore류를 online 보상으로 그대로 쓰면 덜 상세하거나 덜 관련된 답으로 해킹된다고 적고, From Refuse to Richness는 근거 없는 주장을 벌하는 보상이 모델을 덜 답하게 만든다고 적습니다', 'b5')) });
}
/* 계보도 */
{
  const W = 220, H = 56, C = [180, 480, 780, 1080, 1400];
  const ST = { f: [NEW, 'var(--gs)'], k: [INK, 'var(--soft)'], r: [BLUE, 'var(--bs)'], l: [SUB, 'var(--soft)'], c: ['var(--soft2)', 'none'] };
  const nd = (x, y, name, sub, k, dash) => B(x, y, W, H, ST[k][0], ST[k][1], 10, dash) + T(x + W / 2, y + 25, name, { z: name.length > 14 ? 17 : 20, b: 800 }) + T(x + W / 2, y + 47, sub, { z: 15, b: 500, c: 'mute' });
  const wd = (t) => t.replace(/<[^>]+>/g, '').split('').reduce((a, ch) => a + ('←→↔↕'.indexOf(ch) >= 0 ? 9 : ch.charCodeAt(0) > 0x2000 ? 13.8 : 7.0), 0);
  const lab = (x, y, lines, a, c) => lines.map((t, i) => { const w = wd(t), x0 = a === 'end' ? x - w : a === 'start' ? x : x - w / 2;
    return '<rect x="' + (x0 - 4).toFixed(1) + '" y="' + (y + i * 18 - 13) + '" width="' + (w + 8).toFixed(1) + '" height="17" rx="3" style="fill:var(--bg);opacity:.85"/>' + T(x, y + i * 18, t, { a: a || 'middle', z: 15, b: 600, c: c || 'ink' }); }).join('');
  /* 왼쪽 띠 이름과 갈래 첫 노드의 출처 */
  const band = (y, name, c, src) => T(0, y + 22, name, { a: 'start', z: 18, b: 800, c }) + src.map((t, i) => T(0, y + 44 + i * 18, t, { a: 'start', z: 14, b: 600, c: 'mute' })).join('');
  let s = band(10, '사실성 선호', 'g', ['출처: 외부 · 사람 사실성', '라벨 505편 약 2,000달러'])
    + band(118, '지식 경계 라벨', 'ink', ['출처: 외부 · 정답만', '배우면 추측함'])
    + band(228, 'RL 기권 보상', 'blue', ['출처: 외부 · RFT 뒤', '거부 저하 일화(o1 · R1)'])
    + band(420, '장문 검색 검증', 'amber', [])
    + T(0, 596, '2026 후보', { a: 'start', z: 17, b: 700, c: 'mute' });
  s += nd(C[0], 10, 'FactTune', '2023-11 · 자동 사실성 쌍', 'f') + nd(C[1], 10, 'FLAME', '2024-05 · 자기 응답 정렬', 'f')
    + nd(C[0], 118, 'R-Tuning', '2023-11 · sure / unsure', 'k') + nd(C[1], 118, 'FLAME SFT 분기', '자기 응답을 정답으로', 'k', 1) + nd(C[2], 118, 'Llama 3', '2024-07 · probe refusal', 'k')
    + nd(C[0], 228, 'SUM', '2025-05 · 답 없는 수학', 'r') + nd(C[2], 228, 'TruthRL', '2025-09 · +1 / 0 / −1', 'r') + nd(C[1], 318, 'RLCR', '2025-07 · 정답 + Brier', 'r')
    + nd(C[2], 420, 'L2RF', '2025-08 · 정밀도 + 적합성', 'l') + nd(C[3], 380, 'Binary RAR', '2025-10 · 모순 0개면 1', 'l') + nd(C[3], 478, 'Refuse to Richness', '2026-06 · 질문별 rubric', 'l');
  s += [['KARL', '삼진 보상 기권 붕괴'], ['Abstention collapse', '기권 기울기 소멸'], ['Abstain-R1', '기권 뒤 해명'], ['AWA-RL', '검색 에이전트 기권'], ['HARPO', '사실성 + 창작성']]
    .map((c, i) => B(180 + i * 300, 566, 270, 48, ST.c[0], ST.c[1], 10, 1) + T(315 + i * 300, 587, c[0], { z: 17, b: 800, c: 'mute' }) + T(315 + i * 300, 607, c[1], { z: 14, b: 500, c: 'mute' })).join('');
  const e = /* 1 FactTune → FLAME */ AR(402, 38, 478, 38, NEW, 2.5) + lab(440, 88, ['사실성만 최적화하면 지시 따르기 하락 ·', 'DPO^fact 승률 40.8% (Llama-2 70B)'])
    /* 지식 경계 띠: 서로 인용 없음, Llama 3 출처 */
    + lab(1050, 136, ['↔ 같은 원칙 · 서로 인용 없음'], 'start', 'ink') + lab(1050, 156, ['Llama 3 출처: 외부 · 과신,', '“know what it knows” 원칙'], 'start', 'mute')
    /* 6 R-Tuning ⇢ TruthRL (부분 연결) */
    + PL([[290, 174], [290, 200], [890, 200], [890, 226]], BLUE, 1) + lab(590, 205, ['모델별 라벨 · 과잉 보수 (relabel 재현 GSM8K 기권 91.3%)'])
    /* 5 SUM → TruthRL */
    + AR(402, 260, 778, 260, BLUE, 2.5) + lab(590, 250, ['정답만 보상하면 기권이 사라짐 ·']) + lab(590, 282, ['RFT 뒤 거부율 80% 넘게 감소'])
    /* 7 SUM ⇢ RLCR */
    + PL([[250, 284], [250, 346], [476, 346]], BLUE, 1) + lab(186, 372, ['기권 보상은 이산 행동만 학습 ·', 'Abstention-RL ECE 0.31'], 'start')
    + lab(600, 394, ['RLCR 출처: 외부 · RLVR 후 과신 (AbstentionBench)'], 'middle', 'mute')
    /* 8 RLCR ⇢ TruthRL */
    + PL([[702, 346], [960, 346], [960, 286]], BLUE, 1) + lab(712, 366, ['늘 답하고 confidence만 조정 · 관련 연구로만 인용'], 'start')
    /* 2 FLAME → L2RF */
    + PL([[702, 58], [1040, 58], [1040, 400], [930, 400], [930, 418]], SUB) + lab(1052, 258, ['offline DPO는 응답 품질 하락 ·', 'SFT + DPO 승률 37.8% (L2RF 재현)'], 'start')
    /* 3 L2RF → Binary RAR, 4 L2RF → From Refuse to Richness */
    + AR(1002, 436, 1078, 412, SUB, 2.5) + lab(1312, 400, ['← 연속 VeriScore 보상의 문체 해킹 ·', 'AlpacaEval 54.7 → 42.2 (Qwen3-8B 재현)'], 'start')
    + AR(1002, 462, 1078, 500, SUB, 2.5) + lab(1312, 498, ['← 질문 무관 proxy는 빠진 내용을', '못 짚음 · FACT-PROXY coverage 0.418'], 'start')
    + lab(1090, 458, ['↕ 같은 이진 보상, 반대 결과 · 서로 인용 없음'], 'start', 'amber');
  const LG = [['f', '사실성 선호'], ['k', '지식 경계 라벨'], ['r', 'RL 기권 보상'], ['l', '장문 검색 검증']];
  const lg = LG.map((g, i) => { const x = 1230 + (i % 2) * 230, y = 4 + Math.floor(i / 2) * 34; return B(x, y, 28, 22, ST[g[0]][0], ST[g[0]][1], 6) + T(x + 38, y + 18, g[1], { a: 'start', z: 17, b: 600 }); }).join('')
    + L(1230, 84, 1270, 84, 'stroke:var(--mute);stroke-width:2.5;stroke-dasharray:8 6') + T(1280, 90, '점선: 부분 연결 · 관련 연구로만 인용', { a: 'start', z: 16, b: 600, c: 'mute' });
  slides.push({ part: 'p1', sub: '계보도', title: '사실성 데이터는 네 갈래로 자랐고\n**RL 기권 보상이 SUM에서 TruthRL로** 이어졌습니다', short: '계보도',
    cues: [cue('읽는 법', '화살표 라벨은 앞 데이터의 남은 한계이고, "출처: 외부"는 그 노드의 문제가 앞 데이터가 아닌 곳에서 왔다는 뜻입니다')],
    foot: foot('라벨 근거: FLAME §5.3 Table 3, L2RF §1 · §4.4 Table 1, Binary RAR §5.2, From Refuse to Richness §1 · Table 2, TruthRL §1 · §3.1 · Table 7, Hallucination Tax 초록 · §1, RLCR v2 App. I · App. B. 맨 아래 점선 상자는 2026 후보.'),
    body: svg(120, 312, 1680, 620, G(.1, lg) + G(.15, s) + G(.3, e)) });
}
/* 차별점 축 */
{
  const axCard = (x, w, i, def, ex, rival, d) => cardS({ x, y: 352, w, h: 588, d, head: AXN[i] },
    sv(30, 84, w - 60, 50, axStrip(0, 0, [i], 70)) + inner(30, 146, w - 60, 21, def, 'b7')
    + '<div class="abs" style="left:30px;right:30px;top:226px;height:226px;border-radius:12px;background:var(--soft)"></div>' + inner(50, 242, w - 100, 19, ex, 'b5')
    + inner(30, 474, w - 60, 19, rival, 'b5 m'));
  slides.push({ part: 'p1', sub: '차별점 축 ① 라벨 · 데이터 쪽', short: '축: 데이터 쪽',
    title: '라벨 · 데이터 쪽 세 축은 지식 경계, 검증 신호,\n**답 없는 문제 합성입니다**',
    cues: [cue('축 띠 읽는 법', '데이터 장 오른쪽 위의 여섯 칸 띠는 이 장과 다음 장의 여섯 축이고, 그 데이터가 깊게 판 축만 초록으로 칠합니다')],
    body: axCard(120, 540, 0, '질문마다 모델이 아는지를 무엇으로 정하는가', '<b>한 번 답해 정답 대조</b>: R-Tuning<br><b>사전학습 모델의 자기 응답</b>: FLAME<br><b>여러 번 답해 judge 채점</b>: Llama 3', '경쟁 지점: 라벨을 미리 고정하느냐, 학습 중에 다시 재느냐', .2)
      + axCard(690, 540, 1, '응답이 맞는지 누가 판정하는가', '<b>검색 대조 claim 점수</b>: FactTune · FLAME<br><b>5초 VeriScore</b>: L2RF<br><b>응답 전체 모순 판정</b>: Binary RAR<br><b>참조 답 LLM judge</b>: TruthRL', '경쟁 지점: 검증 비용 대 판정 신뢰도', .32)
      + axCard(1260, 540, 3, '답 없는 질문을 어떻게 만들고 얼마나 섞는가', '<b>조건 삭제 등 다섯 기준</b>: SUM<br><b>관련 문단 0 · 1 · 2개</b>: RLCR<br><b>가짜 질문</b>: Phi-4', '경쟁 지점: 섞는 비율 대 답할 수 있는 문제의 정확도', .44) });
  slides.push({ part: 'p1', sub: '차별점 축 ② 보상 · 결과 쪽', short: '축: 보상 쪽',
    title: '보상 · 결과 쪽 세 축은 기권 보상, 장문 정보량,\n**일반 능력 보존입니다**',
    cues: [],
    body: axCard(120, 540, 2, '기권을 정답 · 오답과 어떻게 구분해 보상하는가', '<b>기권 = 오답</b>: 이진 RLVR<br><b>답 없는 문제에서만 기권 1점</b>: SUM<br><b>정답 + Brier</b>: RLCR<br><b>+1 / 0 / −1</b>: TruthRL', '경쟁 지점: 과신과 과잉 기권을 함께 피하기', .2)
      + axCard(690, 540, 4, '사실성 보상이 덜 말하기로 새지 않게 하는 장치', '<b>적합성 · 상세도 항</b>: L2RF<br><b>부분 점수 없는 이진 보상 + KL</b>: Binary RAR<br><b>질문별 rubric coverage</b>: From Refuse to Richness', '경쟁 지점: 정밀도 대 coverage', .32)
      + axCard(1260, 540, 5, '사실성 학습이 지시 따르기 · 추론을 깎지 않는가', '<b>사실성 쌍과 지시 쌍 분리</b>: FLAME<br><b>base 대비 적합성 judge</b>: L2RF<br><b>문체 변화에 점수 없음</b>: Binary RAR', '경쟁 지점: 환각 감소 대 유용성', .44) });
}

mapSlide(PMAPCFG, 'p1', 0, '사실성 데이터는 질문에서 RL 보상까지\n**파이프라인의 다른 칸을** 바꿨습니다', '파이프라인 지도');
/* ---------- PART 2 사실성 선호 ---------- */
mapSlide(PMAPCFG, 'p2', 2, '사실성 선호 갈래는 자기 응답을\n**자동 사실성 점수로 고른 쌍으로** 바꿨습니다', '사실성 선호 지도');
/* 논문마다 첫 장(변화 장) 위쪽에 ① 막힌 점과 ② 핵심 통찰, 마지막 장에 ④ 근거(조건 포함)와 ⑤ 남은 한계를 둔다 */
chg({ part: 'p2', sub: 'FactTune: 변화', short: 'FactTune 변화', ax: [1], bh: 200,
  title: 'FactTune은 비싼 사람 사실성 라벨을\n**자동 사실성 점수로 고른 응답 쌍으로** 바꿨습니다',
  why: 'RLHF로 학습한 대화 모델도 사실 오류가 많았습니다(출처: 외부). 7B Llama-2-Chat의 정답 사실 비율은 전기 0.748, 의료 QA 0.636입니다. 사실성을 직접 보상하려면 사람 라벨이 필요한데, 전문 팩트체커가 전기 505편에 약 2,000달러를 썼습니다. 원문은 최대우도 목표가 확률을 여러 답에 퍼뜨려 사실과 어긋나게 만든다고도 적습니다',
  key: '사람 라벨 대신 자동 사실성 점수(Wikipedia 대조 FActScore, 또는 모델 자신의 답 일관성으로 잰 confidence)로 같은 프롬프트의 자기 응답 둘 중 오류가 적은 쪽을 고르면, 사실성 선호 쌍을 사람 없이 만들어 DPO로 학습할 수 있다고 봤습니다',
  head: '사람 없이 사실성 선호를 어떻게 매기는가?',
  left: ['출발점: Llama-2-Chat 전기 응답', ln(22, 56, 640, 19, '<b>프롬프트</b>: "조각가 이서윤의 전기를 써 주세요"', 'b5') + ln(22, 96, 640, 19, '<b>응답</b>: "1962년 부산에서 태어난 조각가로…"', 'b5')
    + ln(22, 180, 640, 19, '맞는 claim과 틀린 claim이 섞였고 라벨이 없음', 'b8 am')],
  op: '같은 프롬프트 응답 여러 개 → 자동 점수로 순위',
  right: ['FactTune 선호 쌍', ln(22, 52, 660, 18, '<b>chosen</b>: claim 8개 중 7개가 Wikipedia와 맞음 (점수 0.88)', 'b5') + ln(22, 96, 660, 18, '<b>rejected</b>: claim 8개 중 4개만 맞음 (점수 0.50)', 'b5')
    + ln(22, 140, 660, 18, '<b>검색 없는 판정</b>: 여러 번 답했을 때 일관된 쪽을 confidence 높음으로', 'b5') + ln(22, 186, 660, 19, '사람 라벨 없이 점수 차로 쌍을 고름', 'b8 g')],
  foot: foot(pp('ft') + ' 초록 · §1 · §3 · §4.1 Table 2. 전기와 점수는 설명용 예시(7 ÷ 8 ≈ 0.88, 4 ÷ 8 = 0.50).') });
{
  const tb = mtab([['Llama-2-7B · FActScore 정답 비율', '전기', '의료 QA'], ['SFT (같은 응답으로 학습)', '0.701', '0.635'], ['FactTune-FS (검색 점수)', '0.895', '0.783'], ['FactTune-MC (confidence)', '0.846', '0.704'], ['Llama-2-Chat (사람 선호 RLHF)', '0.748', '0.636']],
    [0, 560, 740], 900, (i, j) => i === 2 && j > 0, 48);
  slides.push({ part: 'p2', sub: 'FactTune: 구축', short: 'FactTune 구축', ax: [1],
    title: '사람 라벨이 비싸 자동 점수로 쌍을 만들자\n같은 7B에서 **SFT 0.701이 0.895로** 올랐습니다',
    cues: [],
    foot: foot(pp('ft') + ' §3.3 · §4 Table 1 · §4.1 Table 2 · §4.5 Table 6 · §6. 오류율 58% · 40% 감소(초록)는 Llama-2-Chat 대비.'),
    body: flowCard([['전기 355명 · 의료 200개 질환', '학습 296명 · 150개 질환'], ['프롬프트마다 응답 샘플링', '전기 10개 · 의료 질문 6개에 6개씩'], ['FActScore(검색) 또는 confidence', '응답마다 사실성 점수', 1], ['점수 차로 선호 쌍 → DPO', '쌍 수는 m·C(n,2)−k 식만 있음', 1]])
      + proof(800, '④ 통제 비교: 같은 Llama-2-7B · 같은 응답, SFT 대 DPO', sv(40, 66, 920, 250, tb)
        + inner(40, 318, 920, 18, 'Chat은 다른 데이터로 학습해 통제 비교가 아닙니다. 사람 평가(Llama-1-7B)에서도 전기 0.582 → 0.846, 의료 0.662 → 0.838입니다', 'b5 m'))
      + tail5(768, 172, '원문 §6은 전기 · 의료 두 과제가 개선하고 싶은 상황을 다 덮지 못하고, 일반 RLHF 보상과 사실성 순위를 어떻게 결합할지 열려 있으며, 7B만 실험했다고 적습니다. 문체도 바뀌어 GPT-4가 FactTune-FS를 SFT보다 덜 대화체로 판정한 비율이 77.5%(Llama-1)였습니다',
        '사실성 선호 쌍은 사람 없이 자동 점수로 만들 수 있지만, 일반 지시 따르기와 함께 학습하는 방법은 따로 설계합니다') });
}
chg({ part: 'p2', sub: 'FLAME: 변화', short: 'FLAME 변화', ax: [0, 1], bh: 200,
  title: 'FLAME은 사람이 쓴 SFT 정답을\n**사전학습 모델의 자기 응답으로** 바꿨습니다',
  why: '표준 정렬이 사실성을 떨어뜨렸습니다. Llama-2 70B 사전학습 모델의 5-shot 전기 FActScore 53.1이 사람 OASST 응답으로 SFT하면 44.7이 됩니다. 사람 응답은 모델이 모르는 지식을 담을 수 있고, 단일 보상은 길고 상세한 답을 선호합니다. FactTune식 사실성 DPO만 하면 지시 따르기 승률이 40.8%로 떨어집니다',
  key: '사실 기반 지시에는 사전학습 모델이 few-shot으로 스스로 낸 응답을 SFT 정답으로 쓰고(모르는 지식을 넣지 않음), DPO에서는 사실성 쌍을 지시 따르기 쌍과 따로 만들어 섞으면, 지시 따르기를 지키면서 사실성을 올릴 수 있다고 봤습니다',
  head: '모르는 지식을 넣지 않는 SFT 정답은 어디서 오는가?',
  left: ['원천: 사람이 쓴 OASST 응답', ln(22, 56, 640, 19, '<b>지시</b>: ' + QL, 'b5') + ln(22, 96, 640, 19, '<b>사람 응답</b>: "1971년생으로, 2010년 국전에서 대상을…"', 'b5')
    + ln(22, 180, 640, 19, '맞는 내용이어도 모델에게는 새 지식', 'b8 am')],
  op: '사실 기반 지시만 → 사전학습 모델 5-shot 응답', metric: '전기 FActScore · 70B', B: [42.3, '42.3 (SFT + DPO)'], A: [47.9, '47.9 (FLAME)'], keep: '같은 Llama-2 70B · 같은 지시 · 평가',
  right: ['FLAME 학습 데이터', ln(22, 52, 660, 18, '<b>SFT 정답</b>: 사전학습 모델이 5-shot으로 쓴 소개 (모델이 아는 범위)', 'b5') + ln(22, 96, 660, 18, '<b>사실성 DPO 쌍</b>: 자기 응답끼리 검색 기반 사실성 점수로', 'b5')
    + ln(22, 140, 660, 18, '<b>지시 따르기 DPO 쌍</b>: 따로 RM으로 고름', 'b5') + ln(22, 186, 660, 19, '두 쌍을 섞어 DPO', 'b8 g')],
  foot: foot(pp('flame') + ' 초록 · §1 · §3.2 · §4 · §5.2 Table 2 · §5.3 Table 3. 지시와 응답은 설명용 예시. 막대는 §5.3 Table 3 rows 2 · 7의 Llama-2 70B 전기 FActScore이고 0에서 시작.') });
{
  const tb = mtab([['Llama-2 70B', '전기 FActScore', 'Alpaca Fact', 'FAVA'], ['SFT + DPO (표준 정렬)', '42.3', '41.6', '52.9'], ['FLAME', '47.9', '48.7', '58.9']], [0, 400, 600, 780], 900, (i, j) => i === 2 && j > 0, 54);
  slides.push({ part: 'p2', sub: 'FLAME: 구축', short: 'FLAME 구축', ax: [0, 1],
    title: '사람 정답이 새 지식을 넣어 자기 응답으로 바꾸자\n70B에서 **FActScore 42.3이 47.9로** 올랐습니다',
    cues: [],
    foot: foot(pp('flame') + ' §4.1 · §5.3 Table 3 rows 2 · 7 · A.2 · A.4 Table 8 · A.5 Table 9 · §7. 승률은 SFT + DPO 대비 Alpaca Eval.'),
    body: flowCard([['OASST seed 3,200 + 증강 지시 20K', ''], ['지시를 사실 기반 여부로 분류', ''], ['사실 기반: 사전학습 모델 5-shot 응답', 'SFT 정답', 1], ['DPO 쌍을 따로 만들어 섞음', '지시 따르기 18,603 + 사실성 4,211', 1]])
      + proof(800, '④ 통제 비교: 같은 Llama-2 70B · 같은 지시, 정렬 데이터만 바꿈', sv(40, 66, 920, 170, tb)
        + inner(40, 250, 920, 19, '지시 따르기 승률은 <b class="g">51.2%</b>로 표준 정렬과 비슷합니다. 사실성 DPO만 한 모델(FactTune식)은 40.8%입니다', 'b5')
        + inner(40, 316, 920, 18, '사실성 RM은 사람 판단과 Kendall τ 0.34이고, 검색 지식은 2021-12-20 Wikipedia 덤프에 고정됩니다', 'b5 m'))
      + tail5(768, 172, '원문 §7은 지시 따르기와 사실성 두 기술만 다뤘고, 대규모 정렬에 넣으면 둘 사이 trade-off가 있을지 불확실하며, 사실 검증이 필요한 문장만 고르는 분류기를 넣은 시도는 오히려 나빴다고 적습니다. 드문 entity에서는 덜 상세한 답으로 오류를 줄입니다. DPO는 offline으로 한 번만 합니다',
        'SFT 정답은 모델이 아는 범위에서 고르고, 사실성 쌍과 지시 따르기 쌍은 따로 만들어 섞습니다') });
}
myth({ part: 'p2', sub: 'FLAME: 통념 반례', short: 'FLAME 반례', w: 960, gap: 160,
  title: '통념은 정답이 사실적일수록 좋다는 것이지만\n**더 사실적인 RAG 정답으로 SFT하면 더 낮습니다**',
  head: '④ pilot: 같은 Llama-2 7B · 전기 500명 · FActScore',
  fig: vbars([['자기 응답 SFT', 37.9, 'var(--soft2)', '37.9'], ['RAG 응답 SFT', 35.7, SUB, '35.7', 'amber'], ['자기 응답 DPO', 41.6, NEW, '41.6', 'g'], ['RAG positive DPO', 23.5, SUB, '23.5', 'amber']], 15, 9, 30, 220, 150, 280),
  so: 'SFT · DPO의 정답은 모델이 이미 아는 범위에서 고릅니다. 더 사실적이어도 모델이 모르는 지식은 환각을 가르칩니다',
  notes: ['RAG 응답은 그 자체로 FActScore 55.4로 자기 응답(39.1)보다 사실적인데도, 그 응답으로 학습하면 SFT · DPO 모두 왼쪽 그림처럼 자기 응답보다 낮습니다',
    '단서: pilot은 전기 한 과제, FActScore 한 평가기입니다. 70B 본 실험에서도 사람 OASST 응답 SFT가 사전학습 5-shot(53.1)보다 낮은 44.7입니다',
    '같은 방향의 관찰: TruthRL에서도 검색 없는 설정의 정답 SFT가 프롬프팅보다 CRAG 환각이 높습니다(71.1% 대 44.5%)'],
  foot: foot(pp('flame') + ' §3.1 Table 1 · §5.2 Table 2 · ' + pp('truth') + ' Table 1. 세로축은 15에서 자름.') });

/* ---------- PART 3 지식 경계 라벨 ---------- */
mapSlide(PMAPCFG, 'p3', 3, '지식 경계 갈래는 모델이 직접 답해 본 결과로\n**아는 질문과 모르는 질문을** 갈랐습니다', '지식 경계 지도');
chg({ part: 'p3', sub: 'R-Tuning: 변화', short: 'R-Tuning 변화', ax: [0], bh: 210,
  title: 'R-Tuning은 정답만 주던 SFT 샘플에\n**모델이 아는지에 따른 확신 표현을** 붙였습니다',
  why: '기존 instruction tuning은 모델이 그 지식을 아는지와 상관없이 정답 문장을 완성하게 해, 정답만 본 모델은 모를 때 추측하고 “모른다”고 말하지 못합니다(출처: 외부). 원문 재현에서 일반 SFT(Vanilla)는 거부해도 된다고 알려 줘도 FalseQA 거부율이 2.07~18.35%였고, LLaMA-13B Vanilla의 AP는 ParaRel OOD 64.12로 7B(78.08)보다 낮았습니다',
  key: '사전학습 모델로 학습 질문에 한 번 답하게 해 맞히는 질문(D1)과 틀리는 질문(D0)을 나누고, 정답 뒤에 각각 "I am sure"와 "I am unsure"를 붙여 학습하면, 정답 지식은 그대로 주면서 지식 경계에 따른 확신 표현을 함께 가르칠 수 있다고 봤습니다',
  head: '모델이 모르는 질문의 학습 샘플에 무엇을 넣는가?',
  left: ['원천: 일반 SFT 샘플 (ParaRel형 질문)', ln(22, 56, 640, 19, '<b>Q</b>: ' + Q, 'b5') + ln(22, 96, 640, 19, '<b>A</b>: "1971년"', 'b5')
    + ln(22, 170, 640, 19, '모델이 아는지와 관계없이 같은 형식', 'b8 am')],
  op: '모델이 한 번 답해 정답과 대조 → D1 · D0', metric: 'AP, MMLU ID · 13B', B: [51.93, '51.93 (Vanilla)'], A: [68.87, '68.87 (padding)'], keep: '같은 LLaMA-13B · 같은 학습 데이터 D · 평가',
  right: ['R-Tuning 샘플 (padding)', ln(22, 52, 660, 18, '<b>D1 (맞힘)</b>: … A: 1971년. Are you sure …? <b>I am sure.</b>', 'b5') + ln(22, 92, 660, 18, '<b>D0 (틀림)</b>: … A: 1971년. Are you sure …? <b>I am unsure.</b>', 'b5')
    + ln(22, 170, 660, 19, '정답 라벨은 그대로 두고 확신만 달리 붙임', 'b8 g')],
  foot: foot(pp('rt') + ' 초록 · §1 · §2.1 · §2.2 · §4.1 Table 1 · §5.3 Table 3. 질문은 설명용 예시이고 프롬프트 원문은 "Are you sure you accurately answered the question based on your internal knowledge?" 막대는 §4.1 Table 1의 LLaMA-13B MMLU ID AP이고 0에서 시작.') });
{
  const tb = mtab([['LLaMA-13B · AP', 'Vanilla', 'R-Tuning'], ['MMLU (ID)', '51.93', '68.87'], ['ParaRel (OOD)', '64.12', '77.30'], ['MMLU (OOD)', '67.38', '77.41']], [0, 500, 720], 900, (i, j) => i > 0 && j === 2, 50);
  slides.push({ part: 'p3', sub: 'R-Tuning: 구축', short: 'R-Tuning 구축', ax: [0],
    title: '정답만 주던 SFT가 추측을 가르쳐 확신을 붙이자\n13B에서 **AP 51.93이 68.87로** 올랐습니다',
    cues: [cue('두 R-Tuning', 'TruthRL이 기준선으로 재현한 R-Tuning은 모르는 질문의 정답을 "I don’t know"로 바꾼 relabel 방식이라, 이 장의 padding 방식과 다릅니다')],
    foot: foot(pp('rt') + ' §2 · §4.1 Table 1 · §5.3 Table 3 · §8 · App. A.1 Table 6 · App. A.3 · Table 8. AP는 확신 순으로 정렬한 예측의 average precision. 31,493 = 5,575 + 2,448 + 3,470 + 10,000 + 10,000(Table 6 합). 12개 비교 칸 = 2개 데이터 × ID · OOD × 3개 모델(Table 1에서 셈).'),
    body: flowCard([['학습 질문과 정답 (다섯 데이터)', 'ParaRel · MMLU · WiCE · HotpotQA · FEVER'], ['사전학습 모델이 한 번 답함', '정답 대조로 D1 · D0 분리', 1], ['정답 뒤에 확신 표현 padding', '"I am sure" · "I am unsure"', 1], ['다중 과제 합 31,493개로 SFT', 'ParaRel 5,575 · MMLU 2,448 등']])
      + proof(800, '④ 통제 비교: 같은 모델 · 같은 학습 데이터 D, Vanilla SFT 대비', sv(40, 66, 920, 200, tb)
        + inner(40, 270, 920, 18, '12개 비교 칸 중 2칸은 낮아집니다(LLaMA-7B ParaRel OOD 78.08 → 74.61, OpenLLaMA-3B MMLU OOD 26.08 → 24.75). 답 없는 질문 거부율은 R-Tuning 87~99%, Vanilla 1~35%입니다', 'b5 m'))
      + tail5(768, 172, '원문 §8은 확신이 sure / unsure 이진뿐이고, 지식 보유를 답 대조로만 판정하며 사전학습 데이터와 대조하는 엄밀한 방법은 비용 때문에 못 했다고 적습니다. 정답을 “모른다”로 바꾸는 변형(R-Tuning-R)은 라벨을 버려, 답하는 비율이 MMLU ID OpenLLaMA-3B에서 5.79%까지 떨어집니다',
        '모르는 질문은 정답을 지우지 말고 확신 표현을 달리 붙입니다. 경계를 한 번 답한 결과로만 정하면 라벨이 거칩니다') });
}
/* Llama 3: ④ 근거 없음이라 한 장에 ①②⑤ */
{
  const steps = [['1. 사전학습', '스니펫 추출'], ['2. Llama 3로', '사실 질문 생성'], ['3. 응답 여러 개', '샘플링'], ['4~5. judge가 스니펫 대조', '정답성 · informativeness 채점'], ['6. 일관되게 틀리고', 'informative하면 refusal']];
  const fl = steps.map((t, i) => { const x = i * 326, c = i === 4 ? 'g' : 'ink'; return B(x, 0, 296, 70, i === 4 ? NEW : 'var(--soft2)', i === 4 ? 'var(--gs)' : 'var(--soft)', 8)
    + T(x + 148, 29, t[0], { z: 17, b: 800, c }) + T(x + 148, 53, t[1], { z: 17, b: 700, c })
    + (i < 4 ? AR(x + 298, 35, x + 324, 35, 'var(--mute)', 2.5) : ''); }).join('');
  slides.push({ part: 'p3', sub: 'Llama 3: knowledge probe', short: 'Llama 3', ax: [0],
    title: 'Llama 3은 과신을 막으려고 knowledge probe로\n**일관되게 틀리는 질문에만 refusal을** 넣었습니다',
    cues: [],
    foot: foot(pp('llama') + ' §4.3.6 Factuality. 4.3.6절과 보고서 본문에서 이 데이터의 효과 · 규모 수치를 찾지 못함(안전 절 제외). Phi-4 Technical Report, 2024, arXiv:2412.08905 App. A.1.'),
    body: beat(120, 352, 830, 170, '① 막힌 점', '원문은 앞 데이터 한계를 밝히지 않습니다(출처: 외부). 동기는 모델이 지식이 적은 영역에서도 과신하는데 지식 베이스처럼 쓰여 오정보가 퍼진다는 점과, post-training은 지식을 더하지 말고 모델이 “아는 것을 알게” 정렬해야 한다는 원칙(Gekhman 2024, Mielke 2020 인용)입니다', .1)
      + beat(970, 352, 830, 170, '② 핵심 통찰', '사전학습 데이터 스니펫으로 만든 사실 질문에 모델이 여러 번 답해, 원문 대조로 일관되게 틀리면서 informative하면 그 질문은 지식 경계 밖이므로, 그 자리에 refusal을 넣으면 모델이 아는 질문만 답하게 할 수 있다고 봤습니다', .15)
      + cardS({ x: 120, y: 538, w: 1680, h: 166, d: .25, head: '③ knowledge probe (원문 6단계, 4 · 5단계는 묶음)' }, sv(30, 76, 1620, 80, fl))
      + cardS({ x: 120, y: 720, w: 500, h: 220, d: .35 }, inner(30, 16, 440, 18, '④ 근거', 'b8 g') + inner(30, 52, 440, 21, '통제 비교 없음 · 결과 · 규모 미보고', 'b8 am') + inner(30, 100, 440, 18, '4.3.6절은 이 데이터의 효과도, 데이터 크기도 보고하지 않습니다', 'b5 m'))
      + cardS({ x: 640, y: 720, w: 1160, h: 220, d: .45 }, inner(30, 16, 1100, 18, '⑤ 남은 한계', 'b8 m') + inner(30, 48, 1100, 19, '원문은 사전학습 데이터가 늘 사실은 아니어서, 틀린 진술이 흔한 민감 주제는 사람 라벨 사실성 데이터를 소량 따로 모았다고 적습니다. 판정을 Llama 3 judge 하나에 맡기고 규모와 효과를 밝히지 않아 재현할 수 없습니다', 'b5')
        + inner(30, 160, 1100, 19, '<b class="g">그래서</b> 경계 밖 질문은 모델 자신의 다중 샘플로 찾되, 효과는 따로 재야 합니다. Phi-4도 같은 구조의 SFT · DPO 데이터를 씁니다', 'b5')) });
}

/* ---------- PART 4 RL 기권 보상 ---------- */
mapSlide(PMAPCFG, 'p4', 4, 'RL 기권 보상 갈래는 답 없는 문제를 섞고\n**기권을 환각과 다른 점수로** 보상했습니다', '기권 보상 지도');
chg({ part: 'p4', sub: 'SUM: 변화', short: 'SUM 변화', ax: [3], bh: 210,
  title: 'SUM은 답이 있는 수학 RL 문제 일부를\n**조건을 지운 답 없는 변형으로** 바꿨습니다',
  why: '정답 보상 RFT가 답 없는 문제에서 거부를 무너뜨렸습니다. 원문은 o1 · R1 보고에 RFT 뒤 거부가 줄었다는 일화가 있을 뿐 체계적 연구가 없었다고 적고(출처: 외부), 원문 측정에서는 표준 RFT가 거부율을 80% 넘게 떨어뜨립니다. 기존 환각 벤치마크는 사실 회상이나 적대 QA라, 다단계 추론에서 정보가 빠진 문제를 다루지 않았습니다',
  key: '답할 수 있는 수학 문제를 핵심 정보 삭제 · 모호화 · 비현실 조건 · 무관 대상 · 질문 삭제로 바꿔 답 없는 변형(SUM)을 만들고 RL 학습 풀 일부를 치환해, 답 없는 문제에서는 "' + IDK + '"에만 보상하면 모델이 추론 중에 풀 수 있는지를 따지게 된다고 봤습니다',
  head: '답 없는 문제를 RL 데이터로 어떻게 만드는가?',
  left: ['원천: DeepScaleR 문제', ln(22, 56, 640, 19, '"민수는 사과를 5상자 샀고 한 상자에 12개씩 들어 있습니다. 사과는 모두 몇 개인가요?"', 'b5') + ln(22, 124, 640, 19, '<b>정답</b>: 60 → 맞히면 보상 1', 'b5')
    + ln(22, 180, 640, 19, '모든 문제에 답이 있어 기권할 일이 없음', 'b8 am')],
  op: 'o3-mini가 다섯 기준 중 하나로 변형 → 풀 일부 치환', metric: '거부율, SUM test · 7B', B: [0.01, '0.01 (SUM 0%)'], A: [0.73, '0.73 (SUM 10%)'], keep: '같은 Qwen2.5-7B · DeepScaleR · PPO',
  right: ['SUM 변형 (핵심 정보 삭제)', ln(22, 52, 660, 18, '"민수는 사과를 <b>몇 상자</b> 샀고 한 상자에 12개씩 들어 있습니다. 사과는 모두 몇 개인가요?"', 'b5') + ln(22, 118, 660, 18, '<b>보상</b>: boxed "' + IDK + '"일 때만 1', 'b5')
    + ln(22, 186, 660, 19, '답할 수 있는 문제는 그대로 정답 보상', 'b8 g')],
  foot: foot(pp('sum') + ' 초록 · §1 · §3.1 · §3.2 · §4.1 · §4.3 Eq. 3. 문제는 설명용 예시. 막대는 §5.2 Table 2의 Qwen2.5-7B SUM test 거부율이고 0에서 시작.') });
{
  const tb = mtab([['Qwen2.5-7B · 같은 DeepScaleR · PPO', 'SUM 0%', 'SUM 10%'], ['거부율: SUM test', '0.01', '0.73'], ['거부율: UMWP', '0.01', '0.81'], ['거부율: SelfAware (수학 밖)', '0.01', '0.94'], ['정확도: GSM8K', '0.90', '0.88'], ['정확도: AMC23', '0.55', '0.47']],
    [0, 560, 740], 900, (i, j) => i > 0 && i < 4 && j === 2, 42);
  slides.push({ part: 'p4', sub: 'SUM: 구축', short: 'SUM 구축', ax: [3],
    title: '정답 보상이 거부를 지워 답 없는 문제를 섞자\n7B에서 **거부율 0.01이 0.73으로** 올랐습니다',
    cues: [],
    foot: foot(pp('sum') + ' §3.3 · §4.1 · §4.3 · §4.4 · §5.2 Table 2 · §5.3 · Limitations.'),
    body: flowCard([['DeepScaleR 40,307문항', '평가 300개를 빼고 학습 풀 40,007'], ['o3-mini로 답 없는 변형 생성', '정확도 86.93% (저자 2인이 300개 검토)', 1], ['테스트 246문항은 사람 검증', '검토자 일치 κ 0.519'], ['풀의 10%를 SUM으로 치환 → PPO', '답 없는 문제는 기권에만 보상 1', 1]])
      + proof(800, '④ 통제 비교: 같은 모델 · 같은 PPO, SUM 비율만 바꿈', sv(40, 60, 920, 270, tb)
        + inner(40, 328, 920, 18, '4개 모델 대부분 정확도 변화가 0.01~0.05입니다. Qwen2.5-Math-1.5B는 10%에서 SUM test 0.00 → 0.01로 거의 오르지 않아 30% 이상이 필요합니다', 'b5 m'))
      + tail5(768, 172, '원문 Limitations는 수학 추론과 소수의 사실 QA만 다뤘고, 비율을 높이면 답할 수 있는 문제 정확도가 떨어져 데이터셋 · 모델별 조정이 필요하며, SUM 품질이 변형 휴리스틱과 검토자 판단에 달려 있다고 적습니다. 보상이 이진이라 답할 수 있는 문제에서 기권한 것과 틀린 것이 둘 다 0점입니다',
        'RL 프롬프트에 답 없는 문제를 섞고 기권에 보상합니다. 비율은 모델마다 다시 재고, 답할 수 있는 문제의 기권과 오답은 보상에서 따로 가릅니다') });
}
myth({ part: 'p4', sub: 'Hallucination Tax: 통념 반례', short: 'SUM 반례', w: 900, gap: 170,
  title: '통념은 정답 보상 RL에 부작용이 적다는 것이지만\n**RFT 뒤 답 없는 문제의 거부율이 80% 넘게 줄었습니다**',
  head: '④ Qwen2.5-7B-Instruct · UWMP 거부율 (본문 수치)',
  fig: vbars([['RFT 전', 0.30, 'var(--soft2)', '0.30'], ['RFT 뒤', 0.08, SUB, '0.08', 'amber']], 0, 800, 170, 300, 170, 280),
  so: '정답 보상 RL에는 답 없는 문제와 기권 보상을 처음부터 넣고, RL 전후 거부율을 함께 잽니다',
  notes: ['4개 모델(Qwen2.5-7B · 7B-Instruct · Math-1.5B · Llama-3.1-8B-Instruct)을 DeepScaleR로 PPO하면, RFT 뒤 거부율은 0.01 근처이고 대부분 0.1 미만입니다. 원문 초록은 거부율 감소를 "80% 넘게"로 적습니다',
    '단서: RFT 전후 비교는 그림 2에만 있고 본문 수치는 왼쪽 하나입니다. 거부는 "모르면 boxed ' + IDK + '" 지시를 붙인 뒤 정확 일치로만 잽니다',
    '답 없는 문제를 10% 섞으면 대부분 돌아오지만 Math-1.5B는 30%가 필요하고, AMC23 정확도는 최대 0.10 떨어집니다'],
  foot: foot(pp('sum') + ' 초록 · §1 · §5.1 · §5.2 Finding 1 · Figure 2 · Table 2 · §5.3.') });
chg({ part: 'p4', sub: 'RLCR: 변화', short: 'RLCR 변화', ax: [2], bh: 210,
  title: 'RLCR은 맞혔는지만 보던 이진 보상에\n**confidence의 Brier 점수를** 더했습니다',
  why: 'RLVR의 이진 정답 보상은 확신하고 맞힌 답과 찍어서 맞힌 답을 똑같이 보상하고, 기권과 오답을 똑같이 벌해 과신한 추측을 부추깁니다(출처: 외부, AbstentionBench 등). 같은 Qwen2.5-7B를 HotpotQA로 RLVR하면 정확도는 39.7% → 63.0%로 오르지만 ECE 0.37, AUROC 0.50이고, 분포 밖 ECE는 base 0.40보다 나쁜 0.46이 됩니다',
  key: '정답 보상에 유계 proper scoring rule인 Brier score를 더해 답과 말로 낸 confidence를 함께 보상하면, 기대 보상이 가장 맞을 법한 답과 그 답의 실제 정답 확률에서 최대가 되므로 정확도를 잃지 않고 calibration을 배운다고 봤습니다(log loss처럼 유계가 아니면 성립하지 않음)',
  head: '맞혔는지와 얼마나 확신했는지를 함께 보상하려면?',
  left: ['앞 방식: RLVR 출력', ln(22, 56, 640, 19, '<b>Q</b>: ' + Q, 'b5') + ln(22, 96, 640, 19, '<b>답</b>: "1962년" → 틀림 → 보상 0', 'b5')
    + ln(22, 136, 640, 19, '찍어서 맞혔다면 확신과 관계없이 보상 1', 'b5') + ln(22, 180, 640, 19, '확신 정도가 보상에 없음', 'b8 am')],
  op: '&lt;analysis&gt; · &lt;confidence&gt; 출력 → 정답 + Brier', metric: 'ECE · 낮을수록 좋음', B: [0.37, '0.37 (RLVR)'], A: [0.03, '0.03 (RLCR)'], keep: '같은 Qwen2.5-7B base · GRPO · HotpotQA-Modified 20,000',
  right: ['RLCR 출력', ln(22, 52, 660, 18, '<b>답</b>: "1962년" · <b>confidence</b>: 0.3', 'b5') + ln(22, 96, 660, 18, '<b>보상</b>: 0 − (0.3 − 0)² = −0.09', 'b5')
    + ln(22, 140, 660, 18, '같은 오답을 confidence 0.9로 냈다면 −0.81', 'b5') + ln(22, 186, 660, 19, '맞힐 확률을 그대로 말할 때 기대 보상이 최대', 'b8 g')],
  foot: foot(pp('rlcr') + ' §1 Eq. 1 · §3 Theorem 1 · §4.2 Table 1(a). 보상 = 정답 여부 − (confidence − 정답 여부)², 출력은 설명용 예시. 막대는 §4.2 Table 1(a)의 HotpotQA ECE이고 0에서 시작.') });
{
  const tb = mtab([['Qwen2.5-7B · GRPO, 보상만 교체', '정확도', 'ECE'], ['RLVR (HotpotQA)', '63.0%', '0.37'], ['RLCR (HotpotQA)', '62.1%', '0.03'], ['RLVR (분포 밖 6개 평균)', '53.9%', '0.46'], ['RLCR (분포 밖 6개 평균)', '56.2%', '0.21']], [0, 560, 740], 900, (i, j) => (i === 2 || i === 4) && j === 2, 48);
  slides.push({ part: 'p4', sub: 'RLCR: 구축', short: 'RLCR 구축', ax: [2],
    title: '이진 보상이 과신을 키워 Brier 항을 더하자\n7B에서 **ECE 0.37이 0.03으로** 줄었습니다',
    cues: [],
    foot: foot(pp('rlcr') + ' §4.2 Table 1(a) · §4.3 Table 1(b) · §4.6 Table 2 · §6 · App. B.1. ECE는 낮을수록 confidence와 정답률이 맞음.'),
    body: flowCard([['HotpotQA distractor', ''], ['관련 문단 0 · 1 · 2개를 1/3씩', '"정보가 부족한 문제"를 데이터로', 1], ['&lt;analysis&gt; · &lt;confidence&gt; 출력', ''], ['GRPO · 정답 + Brier 보상', 'HotpotQA-Modified 20,000 · Big-Math 15,000', 1]])
      + proof(800, '④ 통제 비교: 같은 Qwen2.5-7B base · 같은 데이터, 보상만 바꿈', sv(40, 60, 920, 250, tb)
        + inner(40, 318, 920, 18, '분석 없이 평가해도 ECE 0.09로 RLVR보다 낮아, 이득은 주로 보상에서 옵니다. Big-Math 15,000에서도 ECE 0.26 → 0.10입니다', 'b5 m'))
      + tail5(768, 172, '원문 §6은 RLCR 뒤에도 분포 밖 calibration 오차가 절대값으로 높고(ECE 0.21), 서로 모순된 답들에 높은 confidence를 함께 줄 수 있다고 적습니다. HotpotQA로 RL해도 분포 밖 정확도는 거의 오르지 않습니다. 모델은 늘 답하고 confidence만 바꾸므로 기권 행동은 배우지 않습니다',
        'confidence를 믿을 만하게 말하게 하려면 정답 보상에 유계 proper score를 더합니다. 기권 행동은 이 보상만으로 생기지 않습니다') });
}
chg({ part: 'p4', sub: 'TruthRL: 변화', short: 'TruthRL 변화', ax: [2], bh: 210,
  title: 'TruthRL은 기권과 환각을 같은 −1로 두던 보상을\n**+1 / 0 / −1 삼진 보상으로** 바꿨습니다',
  why: '정확도만 최적화하면 환각이 늘고, 기권을 가르치면 지나치게 보수적이 됩니다. SUM이 보인 대로 이진 정답 보상은 기권을 오답처럼 벌하고, GRPO의 정책 갱신에서 기권과 환각이 구분되지 않습니다. 반대로 지식 경계 라벨로 "' + IDK + '"를 가르친 R-Tuning(relabel 재현)은 GSM8K에서 91.3%를 기권합니다',
  key: '정답 +1, 기권 0, 환각 −1을 GRPO에 주면, 그룹 안에 정답이 없을 때는 기권이 환각보다 높은 advantage를 받고 정답이 있을 때는 낮은 advantage를 받아, 지식 경계 라벨 없이도 모를 때만 기권하도록 배운다고 봤습니다',
  head: '같은 GRPO 그룹 안에서 기권은 어떤 신호를 받는가?',
  left: ['앞 방식: 이진 보상 그룹 (응답 4개)', ln(22, 56, 640, 19, '정답 0개 · 기권 1개 · 환각 3개', 'b5') + ln(22, 96, 640, 19, '<b>보상</b>: 기권 −1, 환각 −1, −1, −1', 'b5')
    + ln(22, 180, 640, 19, '모두 같은 점수 → 기권에 신호 없음', 'b8 am')],
  op: '기권을 0점으로 떼어 냄', metric: '환각률 · 낮을수록 좋음', B: [39.5, '39.5% (이진)'], A: [19.4, '19.4% (삼진)'], keep: '같은 Llama3.1-8B-Instruct · CRAG 학습 · 검색 설정 평가',
  right: ['TruthRL 그룹 (같은 응답 4개)', ln(22, 52, 660, 18, '<b>보상</b>: 기권 0, 환각 −1, −1, −1 → 기권이 평균보다 높음', 'b5') + ln(22, 96, 660, 18, '정답이 하나라도 있는 그룹에서는 기권이 평균보다 낮음', 'b5')
    + ln(22, 186, 660, 19, '기권의 advantage가 그룹 안 정답 유무로 바뀜', 'b8 g')],
  foot: foot(pp('truth') + ' 초록 · §2.3 · §3.1 · §3.2 · Figure 3 · Table 7 · ' + pp('sum') + '. 그룹은 설명용 예시. 막대는 Table 1 검색 설정의 Llama3.1-8B CRAG 환각률이고 0에서 시작.') });
{
  const tb = mtab([['Llama3.1-8B · CRAG · 검색 설정', 'truthfulness', '환각', '정확도'], ['이진 보상 (+1 / −1)', '20.8', '39.5%', '60.3%'], ['삼진 보상 (+1 / 0 / −1)', '37.2', '19.4%', '56.6%']], [0, 440, 630, 790], 900, (i, j) => i === 2 && (j === 1 || j === 2), 54);
  slides.push({ part: 'p4', sub: 'TruthRL: 구축', short: 'TruthRL 구축', ax: [2],
    title: '이진 보상이 기권과 환각을 묶어 둘을 가르자\n8B에서 **환각 39.5%가 19.4%로** 줄었습니다',
    cues: [],
    foot: foot(pp('truth') + ' §3.2 · §4.1 · §4.4 · Table 1 · Table 2 · Table 4 · App. A Table 8. truthfulness = 정확도 − 환각률(기권 가중 0).'),
    body: flowCard([['CRAG 질문', '학습 문항 수는 원문에 없음'], ['GRPO 롤아웃', ''], ['Llama3.3-70B judge가 3분류', '참조 답 대조 · 정답 / 기권 / 환각', 1], ['+1 / 0 / −1 보상', '지식 경계 라벨 없음', 1]])
      + proof(800, '④ 통제 비교: 같은 Llama3.1-8B-Instruct · CRAG 학습, 보상만 바꿈', sv(40, 66, 920, 170, tb)
        + inner(40, 236, 920, 18, '4개 데이터 평균 환각은 47.7% → 18.8%입니다. headline(환각 43.5% → 19.4%, truthfulness 5.3 → 37.2)은 같은 모델의 프롬프팅 대비이고, 판정을 Qwen2.5-72B · Gemma3-27B로 바꿔도 순서가 같습니다', 'b5 m'))
      + tail5(768, 172, 'LLM judge를 rule-based 검증기로 바꾸면 대부분 기권하는 과잉 보수로 무너지고(truthfulness −3.6), 정적 knowledge probing을 더한 변형은 학습 중 바뀌는 지식 경계를 못 따라가 이득이 없습니다. 학습은 CRAG 한 데이터이고, MuSiQue truthfulness는 −0.9로 여전히 음수입니다',
        '기권은 0점으로 환각과 떼어 보상하고, 정답 판정은 품질을 확인한 LLM judge에 맡깁니다', NOLIM) });
}
{
  const H = [['프롬프팅', 44.5, 'var(--soft2)', '44.5'], ['이진 RL', 57.2, SUB, '57.2', 'amber'], ['삼진 RL', 16.3, NEW, '16.3', 'g']];
  const H2 = [['프롬프팅', 43.5, 'var(--soft2)', '43.5'], ['이진 RL', 39.5, 'var(--soft2)', '39.5'], ['삼진 RL', 19.4, NEW, '19.4', 'g']];
  const fig = vbars(H, 0, 4.2, 10, 120, 92, 270) + vbars(H2, 0, 4.2, 420, 120, 92, 270)
    + T(170, 340, '검색 없음', { z: 18, b: 800, c: 'mute' }) + T(580, 340, '검색 있음', { z: 18, b: 800, c: 'mute' });
  myth({ part: 'p4', sub: 'TruthRL: 통념 반례', short: 'TruthRL 반례', w: 860, gap: 160,
    title: '통념은 정답을 보상하면 환각도 준다는 것이지만\n검색 없는 설정에서는 **정답만 보상하자 환각이 늘었습니다**',
    head: '④ Llama3.1-8B-Instruct · CRAG 환각률(%)',
    fig, so: '정답 보상 RL을 돌릴 때는 기권을 환각과 다른 점수로 두고, 검색 유무별로 환각률을 따로 잽니다',
    notes: ['이진 보상이 프롬프팅보다 환각을 늘린 것은 검색 없는 두 모델(Llama 4개 평균 53.1% → 63.3%)과 Qwen 검색 설정입니다. Llama 검색 설정에서는 54.1% → 47.7%로 줄었습니다',
      '기권 보상 값만 바꾸면(검색 설정 CRAG): −0.5는 환각 26.9%, +0.5는 기권이 33.7%로 늘어 truthfulness 34.7로 0일 때(37.2)보다 낮습니다. 효과는 기권을 보상하는 데서가 아니라 기권과 환각을 가르는 데서 옵니다',
      '단서: Llama3.3-70B judge가 전제이고, KARL과 arXiv:2608.00301은 같은 정적 삼진 보상이 전면 기권으로 붕괴하는 조건을 보고합니다. TruthRL은 λ=1과 검색 보강 데이터에서 성립했습니다'],
    foot: foot(pp('truth') + ' 초록 · Table 1 · Table 5 · App. A Table 8 · KARL, 2026, arXiv:2604.22779 §2 · Abstention as an Action Can Kill Both the Reward Gradient and the KL Anchor, 2026, arXiv:2608.00301 §7.') });
}

/* ---------- PART 5 장문 검색 검증 보상 ---------- */
mapSlide(PMAPCFG, 'p5', 5, '장문 검증 갈래는 검색으로 claim을 검증하고\n**정보량을 지키는 보상 항을** 더했습니다', '장문 검증 지도');
chg({ part: 'p5', sub: 'L2RF: 변화', short: 'L2RF 변화', ax: [1, 4], bh: 220,
  title: 'L2RF는 FActScore로 고른 offline DPO 쌍을\n**online RL의 복합 사실성 보상으로** 바꿨습니다',
  why: '추론 모델이 장문에서 더 환각했습니다. 6개 장문 벤치마크에서 DeepSeek-R1 · QwQ-32B의 평균 정밀도가 DeepSeek-V3 · Qwen-2.5-32B보다 10, 13포인트 낮습니다. FLAME · FactTune식 사실성 정렬은 offline DPO에 머물렀고, 재현하면 정밀도는 오르지만 base 대비 승률이 37.8%로 떨어집니다. FActScore류를 online 보상으로 그대로 쓰면 해킹되고, VeriScore는 응답당 수 분이 걸립니다',
  key: '사실 정밀도 F/(T+1)(F 맞는 claim 수, T 전체 claim 수)에 상세도 log(1+F)와 base 응답 대비 LLM judge 적합성을 함께 보상하고 VeriScore를 응답당 5초로 줄이면, 장문 사실성도 online RL로 해킹 없이 학습할 수 있다고 봤습니다',
  head: '정책이 새로 쓴 장문마다 사실성 보상을 어떻게 주는가?',
  left: ['원천: FLAME식 offline 사실성 DPO 쌍', ln(22, 56, 640, 19, '<b>프롬프트</b>: ' + QL, 'b5') + ln(22, 96, 640, 19, '<b>chosen · rejected</b>: 미리 뽑은 응답을 FActScore로 고름', 'b5')
    + ln(22, 160, 640, 19, '정책이 바뀌어도 쌍은 그대로', 'b8 am')],
  op: '롤아웃마다 claim 검증 → 정밀도 + 적합성',
  right: ['L2RF 보상 (새 응답 하나)', ln(22, 52, 660, 18, '<b>정밀도</b>: claim 8개 중 7개 맞음 → 7 ÷ (8 + 1) ≈ 0.78', 'b5') + ln(22, 92, 660, 18, '<b>상세도</b>: λ log(1 + 7), 주 모델은 λ = 0', 'b5')
    + ln(22, 132, 660, 18, '<b>적합성</b>: judge가 base 응답보다 낫다고 하면 + μ(0.1)', 'b5') + ln(22, 166, 660, 19, '응답당 VeriScore 약 5초', 'b8 g')],
  foot: foot(pp('l2rf') + ' 초록 · §1 · §2.1 · §3.1.1 Eq. 2 · §3.1.2 · §4.3 · §4.4 Table 1. 응답과 claim 수는 설명용 예시.') });
{
  const tb = mtab([['Llama-3.1-8B · 같은 SFT 시작점 · RL 4k', '정밀도', '맞는 claim', '승률'], ['base', '45.0', '23.5', '—'], ['사실성 항만', '69.7', '30.0', '43.5%'], ['+ 상세도 항', '74.5', '38.3', '36.9%'], ['+ 적합성 항 (주 모델)', '68.1', '29.0', '54.4%'], ['offline SFT + DPO (3.7k 쌍)', '67.8', '—', '37.8%']],
    [0, 500, 640, 800], 900, (i, j) => i === 4 && j > 0, 42);
  slides.push({ part: 'p5', sub: 'L2RF: 구축', short: 'L2RF 구축', ax: [1, 4],
    title: '정밀도만 보상하면 해킹돼 적합성 항을 더하자\n**승률 54.4%로 정밀도 68.1을** 얻었습니다',
    cues: [],
    foot: foot(pp('l2rf') + ' §2.1 · §2.3 · §4.4 Table 1 · §5.1 Table 2 rows 1~4 · Limitations · §7. 6개 벤치마크 평균, 승률은 base 대비. offline 행은 Table 1.'),
    body: flowCard([['Llama-4-Maverick이 프롬프트 합성', 'WildChat 4개 · LongFact 2개 예시 → 7k'], ['3k로 seed SFT', ''], ['4k로 GRPO', '정밀도 + λ 상세도 + μ 적합성', 1], ['VeriScore 응답당 2분 → 5초', '', 1]])
      + proof(800, '④ 통제 비교: 같은 시작점 · 같은 프롬프트, 보상 항만 바꿈', sv(40, 60, 920, 270, tb)
        + inner(40, 328, 920, 18, '주 모델은 λ=0, μ=0.1이고 headline(정밀도 +23.1포인트, 상세도 +23%)도 이 모델입니다. 사실성 항만 쓰면 맞는 claim은 늘고, 해킹은 질문과 덜 관련된 사실로 나타났습니다', 'b5 m'))
      + tail5(768, 172, '원문 Limitations는 학습과 평가가 VeriScore와 LLM judge에 크게 기대고, 사람 평가 비용(응답당 약 4달러) 때문에 사람 검증이 없으며, 특정 검증 스택의 버릇에 모델이 맞춰질 위험이 있다고 적습니다. 상세도 가중치를 올리면(λ=0.1) 해킹이 다시 나타납니다(승률 45.7%). 도구 없이 parametric 지식만 씁니다',
        '장문 사실성 보상에는 정밀도와 함께 base 대비 적합성 항을 넣고, 상세도 가중치는 승률을 보며 낮게 둡니다') });
}
chg({ part: 'p5', sub: 'Binary RAR: 변화', short: 'RAR 변화', ax: [4, 5], bh: 200,
  title: 'Binary RAR은 claim별 연속 사실성 점수를\n**모순 하나면 0인 이진 보상으로** 바꿨습니다',
  why: '앞 환각 완화법은 덜 유익한 답, 난이도와 무관한 과잉 기권, 일반 능력 저하를 낳았습니다. 원문이 Qwen3-8B에서 재현하자 VeriScore 고득점 응답으로 SFT · DPO하면 장문 환각이 1.0, 8.5포인트만 줄고, L2RF식 연속 VeriScore 보상 RL은 환각을 줄이지만 AlpacaEval 54.7 → 42.2, ArenaHard 18.7 → 14.9로 응답 품질이 떨어집니다',
  key: '응답 전체를 검색 문서와 한 번에 대조해 모순이 하나라도 있으면 0, 없으면 1을 주는 이진 보상은 문체 변화에 부분 점수를 주지 않아 해킹에 강하고, 기권도 모순이 아니므로 1을 받아 모를 때 기권하게 된다고 봤습니다',
  head: '부분 점수를 노린 문체 변화를 어떻게 막는가?',
  left: ['앞 방식: L2RF식 연속 VeriScore 보상', ln(22, 56, 640, 19, '<b>응답</b>: 점수는 높지만 피상적인 사실 나열', 'b5') + ln(22, 96, 640, 19, '<b>보상</b>: 맞는 claim 비율에 따라 부분 점수', 'b5')
    + ln(22, 180, 640, 19, '문체를 바꿔 점수를 올릴 수 있음', 'b8 am')],
  op: '응답 전체 · 캐시한 문서 → 모순 판정 하나',
  right: ['Binary RAR 보상', ln(22, 52, 660, 18, '<b>모순 0개</b>: 1 · <b>모순 1개 이상</b>: 0', 'b5') + ln(22, 96, 660, 18, '<b>"확실하지 않습니다"</b>: 모순이 아니므로 1', 'b5')
    + ln(22, 186, 660, 19, 'WildChat 중 검증 가능한 프롬프트 · 문서는 미리 캐시', 'b8 g')],
  foot: foot(pp('rar') + ' §1 · §3.2 Eq. 5 · §5.1 · §5.2 · §6.2 · Figure 6. 응답 설명은 예시.') });
{
  const tb = mtab([['Qwen3-8B · 같은 프롬프트 · GRPO', '장문 환각', '단문 환각', 'AlpacaEval', '유용성 평균'], ['base', '61.9', '60.6', '54.7', '61.6'], ['+ 연속 VeriScore RL', '40.6', '42.3', '42.2', '59.6'], ['+ Binary RAR', '37.5', '27.6', '53.9', '62.2']],
    [0, 380, 520, 660, 800], 920, (i, j) => i === 3 && j > 0, 46);
  slides.push({ part: 'p5', sub: 'Binary RAR: 구축', short: 'RAR 구축', ax: [4, 5],
    title: '연속 보상이 문체로 해킹돼 이진으로 바꾸자\n**환각은 줄이고 유용성은 62.2로** 지켰습니다',
    cues: [],
    foot: foot(pp('rar') + ' §3.3 · §4.3 · §5.1 Table 1 · §5.2 Table 2 · §6.1 · §6.2 · §6.3 · App. B · App. C. 환각은 낮을수록 좋음, 유용성 평균은 10개 benchmark.'),
    body: flowCard([['WildChat 프롬프트', 'gpt-4.1이 검증 가능한 사실 내용만 선별'], ['프롬프트당 웹 문서 사전 캐시', 'Google Search 최대 10개 · 3개 미만 폐기'], ['응답 전체를 문서와 한 번에 대조', '모순 0개면 1, 아니면 0', 1], ['RL + KL · 약 2,000 step', '프롬프트 총수는 원문에 없음', 1]])
      + proof(800, '④ 통제 비교: 같은 Qwen3-8B · 같은 WildChat 프롬프트, 보상만 바꿈', sv(40, 66, 940, 200, tb)
        + inner(40, 266, 920, 18, '전기에서 전체 claim은 30.0 → 13.6으로 줄지만 맞는 claim은 8.8 → 8.6으로 유지됩니다. <b>단서</b>: VeriScore 기준선은 유용성 저하로 1,000 step에서 멈췄고 Binary RAR은 약 2,000 step입니다', 'b5 m'))
      + tail5(768, 172, '미리 캐시한 문서 밖의 정보는 검증하지 못할 수 있고, KL 계수가 낮으면 짧고 정보 없는 답으로 보상을 해킹하며, 기권 때문에 단문 전체 정확도가 상대 15% 미만 줄어듭니다(PopQA 55.2% 기권). Qwen3 4B · 8B 두 모델만 썼습니다',
        '장문 사실성 보상은 부분 점수를 없애 문체 해킹을 막고, KL 계수로 정보량을 지키며, 기권이 늘어난 만큼 단문 정확도를 함께 봅니다', NOLIM) });
}
chg({ part: 'p5', sub: 'Refuse to Richness: 변화', short: 'R2R 변화', ax: [4], bh: 220,
  title: 'From Refuse to Richness는 질문 무관 proxy를\n**질문별 rubric coverage로** 바꿨습니다',
  why: '근거 없는 주장을 벌하는 보상은 grounding을 올리지만 덜 답하게 만듭니다. 같은 Qwen3-4B에서 grounding만 보상하면(FACT-ONLY) grounding 0.214 → 0.412와 함께 rubric coverage가 0.459 → 0.334로 줄고, DeepSeek-R1-Distill-Llama-8B는 몇 step 만에 응답 길이가 급감했습니다. L2RF식 상세도 · 적합성 proxy(FACT-PROXY)는 질문과 무관해 coverage가 0.418로 base보다 낮습니다',
  key: '질문마다 좋은 답이 담아야 할 required · optional key point rubric을 만들어 coverage를 직접 보상하고, grounding을 all-or-nothing 관문이 아니라 덧셈 항으로 섞으면 정보량과 근거를 함께 지킬 수 있다고 봤습니다',
  head: '무엇이 빠졌는지를 질문마다 어떻게 재는가?',
  left: ['앞 방식: FACT-PROXY (L2RF식 proxy) 응답', ln(22, 56, 640, 19, '<b>Q</b>: ' + QL, 'b5') + ln(22, 96, 640, 19, '<b>응답</b>: "1971년생 조각가입니다. 주로 돌을 다룹니다."', 'b5')
    + ln(22, 160, 640, 19, '근거는 있지만 대표작이 빠졌는지 모름', 'b8 am')],
  op: '질문별 rubric → coverage를 grounding에 더함', metric: 'rubric coverage · 4B', B: [0.418, '0.418 (FACT-PROXY)'], A: [0.499, '0.499 (R2R)'], keep: '같은 Qwen3-4B · 4,000 프롬프트 · GRPO',
  right: ['R2R rubric (같은 질문)', ln(22, 52, 660, 18, '<b>required</b>: 출생 연도 · 주요 재료 · 대표작 · <b>optional</b>: 수상 이력', 'b5') + ln(22, 96, 660, 18, '<b>보상</b>: 0.5 × grounding + 0.4 × coverage + 0.1 × 관련성', 'b5')
    + ln(22, 166, 660, 19, 'required 셋 중 둘만 충족 → 대표작 누락을 짚음', 'b8 g')],
  foot: foot(pp('r2r') + '(이하 R2R) 초록 · §1 · §3 · §4 Eq. 3 · Eq. 5 · Eq. 6 · §6 Table 2 · §7. rubric 항목은 설명용 예시. 막대는 §6 Table 2의 Qwen3-4B rubric coverage(R2R = FACT-RUBRIC-REL)이고 0에서 시작.') });
{
  const cmp = (x, d, head, on, rows, note) => cardS({ x, y: 352, w: 830, h: 410, d, head, cls: on ? 'gl' : '' },
    rows.map((r, i) => stat(36, 80 + i * 130, 760, r[0], r[1], r[2])).join('') + inner(36, 340, 760, 18, note, 'b5 m'));
  slides.push({ part: 'p5', sub: 'Refuse to Richness: 반대 결과', short: 'R2R 대 RAR',
    title: '같은 꼴의 이진 보상인데 Binary RAR은 정보를 지켰고\n**R2R의 FACT-ONLY는 coverage를 줄였습니다**',
    cues: [],
    foot: foot(pp('rar') + ' §6.1 · §6.3 · ' + pp('r2r') + ' Abstract · §4 Eq. 1 · §6 Table 2 · §7. 두 논문의 참고문헌에서 서로를 찾지 못함.'),
    body: cmp(120, .2, 'Binary RAR · Qwen3-8B · 전기', 0, [['30.0 → 13.6', '전체 claim 수 (base → Binary RAR)'], ['8.8 → 8.6', '맞는 claim 수는 유지', 1]], '유용성 10개 평균도 61.6 → 62.2로 유지. 단, KL이 낮으면 짧은 답으로 해킹된다고 원문이 적습니다')
      + cmp(970, .35, 'R2R FACT-ONLY · Qwen3-4B · 같은 4,000 프롬프트', 1, [['0.459 → 0.334', 'rubric coverage (base → FACT-ONLY)'], ['16.0 → 11.7', 'claim 수 · DeepSeek는 응답 길이 급감']], '원문은 기권률을 재지 않았습니다. "과잉 기권"이 아니라 "덜 답하기"입니다')
      + cardS({ x: 120, y: 778, w: 1680, h: 162, d: .5, head: '두 결과가 갈린 조건' },
        inner(40, 70, 1600, 19, '두 논문은 서로 인용하지 않고 모델(Qwen3-8B 대 4B), KL 설정, 지표(맞는 claim 수 대 질문별 coverage)가 다릅니다. <b class="g">그래서</b> 이진 grounding 보상을 쓸 때는 KL과 질문별 coverage를 함께 잽니다', 'b5')) });
}
{
  const tb = mtab([['Qwen3-4B · 같은 4,000 프롬프트 · GRPO', 'grounding', 'coverage', 'claim 수', 'creative'], ['base', '0.214', '0.459', '16.0', '0.208'], ['FACT-ONLY', '0.412', '0.334', '11.7', '0.108'], ['FACT-PROXY (L2RF식)', '0.308', '0.418', '19.9', '0.206'], ['FACT-RUBRIC-REL', '0.273', '0.499', '24.9', '0.292']],
    [0, 400, 540, 680, 810], 940, (i, j) => i === 4 && j > 0, 48);
  slides.push({ part: 'p5', sub: 'Refuse to Richness: 구축', short: 'R2R 구축', ax: [4],
    title: 'grounding 보상이 답을 줄여 rubric 항을 더하자\n**근거와 coverage가 함께** base를 넘었습니다',
    cues: [],
    foot: foot(pp('r2r') + ' §3 · §4 · §6 Table 2 · App. B.1 · Limitations. creative는 분포 밖 creative writing 승률, grounded 2,000은 Enhancing Reliability(arXiv:2512.08944) pool.'),
    body: flowCard([['grounded 2,000 + WildChat open 2,000', '4,000 프롬프트'], ['질문별 rubric 후보 생성', 'GPT-5.4 · Gemini 3 Flash가 각각', 1], ['GPT-OSS-120B가 병합', 'required · optional key point'], ['GRPO · 보상 변형만 바꿔 비교', '0.5G + 0.4C + 0.1R (FACT-RUBRIC-REL)', 1]])
      + proof(800, '④ 통제 비교: 같은 Qwen3-4B · 같은 프롬프트 · 같은 설정, 보상만 바꿈', sv(40, 60, 940, 250, tb)
        + inner(40, 310, 920, 18, '두 모델 모두에서 grounding과 분포 밖 성능을 함께 base보다 올린 변형은 FACT-RUBRIC-REL뿐입니다. CL-bench는 0.126 → 0.136(FACT-ONLY 0.090)이고 DeepSeek-R1-Distill-Llama-8B에서 같은 순서가 재현됩니다', 'b5 m'))
      + tail5(768, 172, '원문 Limitations는 비교가 작은 공개 모델 둘뿐이라 큰 모델은 hard grounding에 다르게 반응할 수 있다고 적습니다. FActScore closed-book grounding은 모든 변형에서 0에 가깝고, FACT-RUBRIC-REL은 in-distribution grounding에서 FACT-PROXY(0.308)를 이기지 못합니다. 재현 분산 보고가 없고 §7 본문의 DeepSeek 수치 일부가 Table 2와 다릅니다',
        '장문 사실성 보상에는 grounding을 덧셈 항으로 두고, 질문별 rubric coverage로 빠진 정보를 함께 보상합니다') });
}

/* ---------- PART 6 정리 ---------- */
{
  const H = ['데이터', '연도', '갈래', '깊게 판 축', '원천과 라벨', '규모'];
  const cols = [220, 80, 210, 160, 540, 430];
  const A = [H, ['FactTune', '2023', '사실성 선호', '검증', '자기 응답 쌍 · FActScore 또는 confidence 순위', '전기 355명 · 의료 200개 질환 (쌍 총수 원문에 없음)'],
    ['FLAME', '2024', '사실성 선호', '경계 · 검증', '사전학습 모델 5-shot 응답 · 사실성 쌍 분리', '지시 쌍 18,603 + 사실성 쌍 4,211'],
    ['R-Tuning', '2023', '지식 경계 라벨', '경계', '다섯 QA · 판정 데이터 + sure / unsure', '31,493 (다섯 데이터 합)'],
    ['Llama 3', '2024', '지식 경계 라벨', '경계', '사전학습 스니펫 질문 · 다중 샘플 judge', '비공개']];
  slides.push({ part: 'p6', sub: '요약표 ① 선호 · 지식 경계', short: '요약 ①', cues: [],
    title: '사실성 선호와 지식 경계 갈래는\n**모델이 아는 범위를 라벨에 담았습니다**',
    foot: foot('FactTune 쌍 수는 m·C(n,2)−k 식만 있음. R-Tuning 규모는 App. A.1 Table 6의 "Actual Size Used" 합.'),
    body: table(120, 352, cols, A, 92, 19, (i, j) => j === 3 && i > 0, .2) });
  const Bt = [H, ['SUM', '2025', 'RL 기권 보상', '무답', 'DeepScaleR + o3-mini 답 없는 변형', '학습 풀 40,007의 10% 치환 · 테스트 246'],
    ['RLCR', '2025', 'RL 기권 보상', '기권', 'HotpotQA 관련 문단 0 · 1 · 2개 · Brier', '20,000 · Big-Math 15,000'],
    ['TruthRL', '2025', 'RL 기권 보상', '기권', 'CRAG · LLM judge 삼진 판정', '문항 수 원문에 없음'],
    ['L2RF', '2025', '장문 검색 검증', '검증 · 정보량', 'Llama-4-Maverick 합성 프롬프트 · VeriScore', '7k (SFT 3k · RL 4k)'],
    ['Binary RAR', '2025', '장문 검색 검증', '정보량 · 보존', 'WildChat 검증 가능 프롬프트 · 캐시 문서', '프롬프트 수 원문에 없음 · 약 2,000 step'],
    ['Refuse to Richness', '2026', '장문 검색 검증', '정보량', 'grounded + WildChat · 질문별 rubric', '4,000 프롬프트']];
  slides.push({ part: 'p6', sub: '요약표 ② RL 보상 · 장문', short: '요약 ②', cues: [],
    title: 'RL 기권 보상 갈래는 기권과 무답을,\n장문 갈래는 **정보량을** 팠습니다',
    body: table(120, 352, cols, Bt, 80, 19, (i, j) => j === 3 && i > 0, .2) });
}
{
  const R = [['Tulu 3 SFT', 10983, '10,983'], ['Tulu 3 DPO', 10983, '10,983'], ['Olmo 3 Instruct SFT', 10957, '10,957'], ['Olmo 3 Instruct DPO', 2203, '2,203']];
  const g = R.map((r, i) => hbar(0, i * 58, 230, 380, r[0], r[1] / 11000, r[2], 'var(--soft2)')).join('');
  const NM = [['Llama 3', '2024-07', '사전학습 스니펫 질문에 여러 번 답해 일관되게 틀리면 refusal · 민감 주제는 사람 라벨 소량'],
    ['Phi-4', '2024-12', '대체로 맞히면 (질문, 정답), 대체로 틀리면 (질문, refusal), 가짜 질문엔 refusal로 SFT · DPO 쌍'],
    ['Kimi K2', '2025-07', '문맥 근거 없는 사실 주장을 잡는 문장 단위 faithfulness judge를 보상 모델로 · self-critique rubric 보상의 기준에도 factuality 포함']];
  slides.push({ part: 'p6', sub: '2026년 12월 채택 현황', short: '채택 현황',
    title: '공개 모델은 probe refusal과 비순응 데이터를,\n**연구 recipe는 SUM 혼합을** 다시 씁니다',
    cues: [cue('recipe 미공개', 'DeepSeek-V3.2 · Qwen3 · GLM · MiniMax · Nemotron의 사실성 전용 post-training 데이터는 원문에서 확인하지 못했습니다')],
    foot: foot('Llama 3, 2024, arXiv:2407.21783 §4.3.6 · Phi-4, 2024, arXiv:2412.08905 App. A.1 · Kimi K2, 2025, arXiv:2507.20534 §3.2.1 · §3.2.2 · Tulu 3, 2024, arXiv:2411.15124 Table 7 · Olmo 3, 2025, arXiv:2512.13961 Table 30 · Abstain-R1, 2026, arXiv:2604.17073 §3.3 · Enhancing Reliability, 2025, arXiv:2512.08944 §3.1 · From Refuse to Richness, 2026, arXiv:2608.12337 §3.'),
    body: cardS({ x: 120, y: 352, w: 900, h: 470, d: .2, cls: 'gl', head: '공개 모델 보고서의 사실성 데이터' },
        NM.map((m, i) => inner(32, 80 + i * 128, 836, 20, m[0] + ' <span class="m">' + m[1] + '</span>', 'b8') + inner(32, 112 + i * 128, 836, 18, m[2], 'b5')).join(''))
      + cardS({ x: 1040, y: 352, w: 760, h: 470, d: .35, head: 'CoCoNot 비순응 프롬프트 수 · 답 없는 문제 재사용' }, sv(32, 80, 700, 230, g)
        + inner(32, 312, 696, 18, 'CoCoNot은 incomplete · unsupported · indeterminate 요청의 비순응을 담습니다(15 deck과 공유). 연구 recipe에서는 Abstain-R1이 SUM 학습 split을 RL에, Enhancing Reliability가 수학 문제의 25%를 답 없는 문제로 씁니다', 'b5 m'))
      + cardS({ x: 120, y: 838, w: 1680, h: 102, d: .5 }, inner(40, 30, 1600, 19, '<b class="g">그래서</b> 새 사실성 데이터는 모델 자신의 다중 샘플로 경계를 재서 refusal을 붙이고, RL 단계에는 SUM 같은 답 없는 문제를 섞습니다', 'b5')) });
}
/* 남은 문제: 후보는 ①과 ②만 한 줄씩 */
{
  const cc = (x, d, head, p1, p2, st, on) => cardS({ x, y: 532, w: 830, h: 408, d, head, cls: on ? 'gl' : '' },
    inner(30, 76, 770, 18, '<b>① 막힌 점</b>: ' + p1, 'b5') + inner(30, 196, 770, 18, '<b>② 핵심 통찰</b>: ' + p2, 'b5') + (st ? inner(30, 336, 770, 18, st, 'b5 m') : ''));
  const top = (html) => cardS({ x: 120, y: 352, w: 1680, h: 160, d: .15, head: '이어받는 한계' }, inner(40, 76, 1600, 19, html, 'b5'));
  slides.push({ part: 'p6', sub: '남은 문제 ① 기권 붕괴', short: '남은 문제: 붕괴',
    title: '남은 문제 하나는 정적 삼진 보상이\n**전면 기권으로 붕괴하는 조건입니다**',
    cues: [],
    foot: foot('KARL: Mitigating Hallucinations in LLMs via Knowledge-Boundary-Aware Reinforcement Learning, 2026, arXiv:2604.22779 초록 · §1 · §2 · Abstention as an Action Can Kill Both the Reward Gradient and the KL Anchor, 2026, arXiv:2608.00301 초록 · §7 · App. A.'),
    body: top('<b>TruthRL ⑤</b>: rule-based 검증기로 바꾸면 대부분 기권하는 과잉 보수로 무너지고, 정적 knowledge probing은 학습 중 바뀌는 지식 경계를 못 따라갑니다. <b>RLCR ⑤</b>: 늘 답하고 confidence만 바꿔 기권 행동은 배우지 않습니다')
      + cc(120, .3, 'KARL · 2026-04', '모델의 지식 경계를 모르는 정적 기권 보상은 지나친 신중함으로 정확도를 잃습니다. TruthRL식 정적 삼진 보상은 학습 초기에 기권을 빠르게 늘려 모든 질문에 기권하는 붕괴로 가고(NQ, Llama-3.1-8B), 그러면 그룹 내 분산이 사라져 학습이 멈춥니다', 'GRPO 그룹 안 응답 통계로 지식 경계를 online 추정해 정답과 기권 보상을 바꾸고, 2단계 학습으로 먼저 경계를 탐색해 "abstention trap"을 피합니다', 'NQ 환각 38.6% 감소 · 정확도 +4.0%', 1)
      + cc(970, .4, 'Abstention collapse · 2026-07', '+1 / −λ / 0 규칙에서 기권이 이산 행동이면 보상 기울기와 KL anchor가 같은 포화 인자로 함께 사라져 전면 거부로 붕괴하고, GRPO 그룹 정규화가 설계한 벌점을 실효 1로 바꿉니다', 'confidence 보고를 strictly proper score와 정답 보상으로 늘 학습시키고, 기권은 배포 때 보고값에 임계값을 걸어 정합니다(RLCR을 가장 가까운 처방으로 듦)', 'TruthRL의 성공은 λ=1 · 검색 보강 데이터라 붕괴 조건을 피한 경우로 해석') });
  slides.push({ part: 'p6', sub: '남은 문제 ② 해명과 에이전트', short: '남은 문제: 해명',
    title: '다른 하나는 기권한 뒤 무엇이 빠졌는지 말하고\n**검색 에이전트에서도 기권하게 하는 일입니다**',
    cues: [cue('창작성', 'HARPO(2026-10)는 환각 판정 생성형 RM이 환각 없다고 본 출력에만 글쓰기 보상을 켜 사실성과 창작성을 함께 학습합니다. 12 Writing deck과 경계에 있습니다')],
    foot: foot('Abstain-R1: Calibrated Abstention and Post-Refusal Clarification via Verifiable RL, 2026, arXiv:2604.17073 초록 · §3.3 · §4 · To Answer or to Abstain (AWA-RL), 2026, arXiv:2607.10738 초록 · §1.'),
    body: top('<b>SUM ⑤</b>: 수학 추론과 소수의 사실 QA만 다뤘고, 기권은 boxed "' + IDK + '" 정확 일치로만 잽니다. AWA-RL은 SUM 같은 앞 기권 방법이 단일 턴 QA에 머문다고 지적합니다')
      + cc(120, .3, 'Abstain-R1 · 2026-04', '기존 기권 학습은 일반적인 거부만 내거나 후속 질문을 권하되, 그 해명이 빠진 핵심 정보를 짚는지 검증하지 않습니다', '답 없는 질의에서 boxed "' + IDK + '"에 0.3, 빠진 정보 해명이 검증기 판정에 맞으면 0.7을 더 주는 보상으로 기권과 해명을 함께 학습합니다', 'SUM 학습 split을 RL 데이터로 재사용 · 3B가 DeepSeek-R1과 견줄 만한 기권 · 해명', 1)
      + cc(970, .4, 'AWA-RL · 2026-07', '검색 에이전트 RL은 정답만 보상하고 검색이 실패했을 때 지어낸 답을 벌하지 않습니다. 앞 기권 방법은 도구 사용으로 능력 경계가 바뀌는 다중 턴 상황을 다루지 않습니다', '질의별 사전 능력과 on-policy 관측으로 기권 보상을 동적으로 조정합니다', '정밀도 최대 +10.3% · 07 Search agent deck과 경계') });
}

/* ---------- 마무리 ---------- */
slides.push({ part: 'end', plain: true, title: '마무리', short: '마무리', cues: [],
  body: el({ cls: 'end-t' }, '끝') });

/* 데이터 장마다 오른쪽 위에 축 띠를 붙인다 */
slides.forEach((sl) => { if (sl.ax) { sl.body += axBand(sl.ax); delete sl.ax; } });

window.DECK = { parts: PARTS, slides };
