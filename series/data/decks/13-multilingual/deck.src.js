/* Multilingual deck.
 * 이 파일이 원본이고 deck.js는 저장소 루트의 tools/texify.mjs가 만든다.
 * 데이터마다 "변화 장"과 "구축 장"을 두고, 두 장의 오른쪽 위에 6칸 축 띠(출처 · 커버리지 · teacher · 사고언어 · 신호 · 문화)를 붙여 깊게 판 축을 초록으로 칠한다.
 * 계보도의 갈래 색: 번역 대 원어 SFT 초록, 합성 신호 주황, 사고 언어 파랑(병렬 노드), 혼합 recipe 진한 테두리.
 * 샘플은 장난감 문항 하나로 그린다. 영어 원문 "Tom has $20 …", 번역본 "톰은 20달러를 …", 원어 작성본 "민지는 2만 원으로 …"이고 답은 15,500원이다. */
const NEW = 'var(--g)', SUB = 'var(--amber)', INK = 'var(--ink)';
/* 사용자 승인 예외(2026-12-21, PRINCIPLES "색"): 엔진 팔레트에 파란색이 없어 갈래 구분에만 --blue와 반투명 --bs를 쓴다.
 * 엔진 shell.css와 같은 선택자(:root, :root[data-theme=light])로 두 테마 값을 정의한다. 이 밖의 새 색 값은 쓰지 않는다. */
document.head.insertAdjacentHTML('beforeend', '<style>:root{--blue:#5AA9FF;--bs:rgba(90,169,255,.16)}:root[data-theme=light]{--blue:#1E64C8;--bs:rgba(30,100,200,.12)}.bl{color:var(--blue)}</style>');
const BLUE = 'var(--blue)';

/*@include deck-common*/
const PARTS = [
  { id: 'cover', tag: '', name: '표지' },
  { id: 'p1', tag: 'PART 1', name: '개요' },
  { id: 'p2', tag: 'PART 2', name: '번역 대 원어 SFT' },
  { id: 'p3', tag: 'PART 3', name: '합성 신호' },
  { id: 'p4', tag: 'PART 4', name: '사고 언어' },
  { id: 'p5', tag: 'PART 5', name: '혼합 recipe' },
  { id: 'p6', tag: 'PART 6', name: '정리' },
  { id: 'end', tag: '', name: '마무리' },
];
const cue = (k, h) => ({ k, h: '<span style="word-break:keep-all">' + h + '</span>', s: 0 });
const foot = (s) => '<span class="m">* ' + s + '</span>';
const slides = [];

/* ---------- 조립 부품 (08-gui-agent, flowC · tail5는 07-search-agent 판) ---------- */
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
      + r.map((c, j) => { const h = inner(cx + 8, top + (rh - size * 1.45) / 2, cols[j] - 16, i ? size : size - 1, c, i === 0 ? 'b8 m' : (hl && hl(i, j) ? 'b7 g' : (j === 0 ? 'b8' : 'b5'))); cx += cols[j]; return h; }).join('');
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
const NOLIM = '⑤ 남은 한계 (원문에 한계 절 없음 · 논문 구성과 수치에서 본 단서)';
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
 * 문항 한 건이 다국어 학습 데이터가 되는 경로. 칸 아래 회색 글자는 축 띠의 축 이름이다. */
/* 칸: [x, y, w, h, 이름, 바꾼 PART, 점선, 칸 아래 축 이름] */
const PMAP = {
  en: [0, 236, 128, 44, '영어 데이터'], native: [0, 380, 128, 44, '원어 자료', [2, 4]],
  prompt: [190, 308, 128, 44, '지시 만들기', [2], 0, '출처 · 문화'], resp: [380, 308, 128, 44, '응답 생성', [3], 0, 'teacher'], trace: [570, 308, 128, 44, '사고 trace', [4, 5], 1, '사고언어'],
  filter: [794, 178, 128, 44, '품질 필터', [4]], mix: [944, 178, 128, 44, '언어 혼합', [2, 5], 0, '커버리지'], sft: [1094, 178, 128, 44, 'SFT'],
  pair: [794, 438, 128, 44, '선호 쌍', [3]], reward: [944, 438, 128, 44, '보상 계산', [4], 0, '신호'], rl: [1094, 438, 128, 44, 'DPO · RL'] };
/* r = 0: [PART 번호, 이름, 바꾼 칸], r = 2~5: [데이터, 가리키는 칸, 바꾼 것] */
const PNOTES = {
  0: [[2, 'PART 2 번역 대 원어', '원어 작성 · 원어 근거 · 언어 혼합'], [3, 'PART 3 합성 신호', 'teacher 선택 · 원어 대 번역 쌍'], [4, 'PART 4 사고 언어', '사고 trace 언어 · 필터 · 보상'], [5, 'PART 5 혼합 recipe', '영어 · 번역 seed · 비추론 혼합']],
  2: [['Pinch', ['mix'], '영어 1%를 다국어 40개로'], ['Aya Dataset', ['native', 'prompt'], '유창한 화자가 직접 작성'], ['UPDESH', ['native', 'prompt'], 'Wikipedia 근거로 원어 생성']],
  3: [['RLHF Can Speak', ['resp', 'pair'], '원어 답 대 번역 답 쌍'], ['Arbitrage', ['resp'], 'teacher pool에서 RM 최고 답']],
  4: [['Long CoT', ['trace'], '영어 gold trace를 번역'], ['Yi-Sang', ['native', 'trace', 'filter'], '원어 프롬프트 · 영어 앵커 CoT'], ['M-Thinker', ['reward'], 'LC gate + CTA 보상'],
    ['KORMo', ['trace', 'filter'], '한국어 trace · 세 단계 필터'], ['ReasonXL', ['trace'], '5개 언어 위치 정렬 번역']],
  5: [['Bridges', ['mix', 'trace'], 'ER + 희소 MR + NR 배치 혼합']] };
/* 고정 선: 두 원천이 지시 만들기 · 응답 생성 · 사고 trace를 거쳐 SFT 줄과 선호 · RL 줄로 갈린다(앞 칸으로 돌아가는 고리 없음) */
const PWIRES = (() => { const ar = (x1, y1, x2, y2) => AR(x1, y1, x2, y2, 'var(--mute)', 2), ln = (x1, y1, x2, y2) => L(x1, y1, x2, y2, 'stroke:var(--mute);stroke-width:2');
  return B(-20, 110, 1270, 480, 'var(--line)', 'var(--soft)', 20) + T(0, 140, '문항 한 건이 다국어 학습 데이터가 되기까지', { a: 'start', z: 17, b: 700, c: 'mute' })
    + [258, 402].map((y) => ln(128, y, 150, y)).join('') + ln(150, 258, 150, 402) + ar(150, 330, 189, 330)
    + [[318, 379], [508, 569]].map(([a, b]) => ar(a, 330, b, 330)).join('')
    + ln(698, 330, 770, 330) + ln(770, 200, 770, 460) + ar(770, 200, 793, 200) + ar(770, 460, 793, 460)
    + [922, 1072].map((a) => ar(a, 200, a + 21, 200) + ar(a, 460, a + 21, 460)).join(''); })();
const PMAPCFG = { M: PMAP, notes: PNOTES, wires: PWIRES, nx: 1300, ny: 350, z: 18, sub: '파이프라인 지도',
  foot: ['초록 테두리 = 이 deck의 데이터가 바꾼 칸, 번호 = 바꾼 PART. 칸 아래 회색 글자는 축 띠의 축 이름. 점선 칸은 일부 데이터에만 있음. 데이터마다 거치지 않는 칸이 있는 개념도.',
    '초록 테두리 = 이 PART의 데이터가 바꾼 칸, 번호 = 오른쪽 데이터, 흐린 글자 = 다른 PART에서 바꾼 칸. 칸 아래 회색 글자는 축 띠의 축 이름. 점선 칸은 일부 데이터에만 있음. 데이터마다 거치지 않는 칸이 있는 개념도.'] };
const ln = (x, y, w, z, html, cls) => inner(x, y, w, z, html, cls || 'b5');
const code = (x, y, w, lines, z) => { z = z || 19; return '<div class="abs" style="left:' + x + 'px;top:' + y + 'px;width:' + w + 'px;height:' + (lines.length * z * 1.6 + 24) + 'px;border-radius:10px;background:var(--soft)"></div>'
  + lines.map((t, i) => inner(x + 20, y + 12 + i * z * 1.6, w - 40, z, t, 'b7 nw')).join(''); };
/* 축 띠: 6칸 중 on에 든 칸만 초록 */
const AX = ['출처', '커버리지', 'teacher', '사고언어', '신호', '문화'];
const AXN = ['데이터 출처', '언어 커버리지와 언어당 양', 'teacher 선택', '사고(CoT) 언어', '신호 종류', '문화 · 지역 grounding'];
const axStrip = (x, y, on, cw) => { cw = cw || 68; return AX.map((a, i) => { const hi = on.indexOf(i) >= 0;
  return B(x + i * (cw + 4), y, cw, 44, hi ? NEW : 'var(--soft2)', hi ? NEW : 'var(--soft)', 6) + T(x + i * (cw + 4) + cw / 2, y + 29, a, { z: a.length > 3 ? 15 : (a.length > 2 ? 16 : 18), b: hi ? 800 : 600, c: hi ? 'bg' : 'mute' }); }).join(''); };
const axBand = (on) => svg(1356, 214, 444, 92, G(.5, T(0, 20, '깊게 판 축', { a: 'start', z: 18, b: 700, c: 'mute' }) + axStrip(0, 34, on)));
/* 두 줄 흐름 상자열: 상자 높이 gap-24, 제목 19px와 설명 18px. items: [제목, 설명, 강조] */
const flowC = (x, y, w, items, gap) => items.map((it, i) => { const yy = y + i * gap, hb = gap - 24, on = it[2] && it[2] !== 'skip';
  return B(x, yy, w, hb, on ? NEW : 'var(--soft2)', on ? 'var(--gs)' : 'var(--soft)', 8, it[2] === 'skip')
    + T(x + 18, yy + (it[1] ? 25 : hb / 2 + 7), it[0], { a: 'start', z: 19, b: 800, c: it[2] === 'skip' ? 'mute' : on ? 'g' : 'ink' })
    + (it[1] ? T(x + 18, yy + 49, it[1], { a: 'start', z: 18, b: 500, c: 'mute' }) : '')
    + (i < items.length - 1 ? AR(x + w / 2, yy + hb, x + w / 2, yy + gap, 'var(--mute)', 2.5) : ''); }).join('');
const flowCard = (items, w) => cardS({ x: 120, y: 352, w: w || 660, h: 400, d: .2, head: '구축 파이프라인' }, sv(30, 80, (w || 660) - 60, 320, flowC(0, 0, (w || 660) - 60, items, 84)));
const proof = (x, head, html) => cardS({ x, y: 352, w: 1800 - x, h: 400, d: .35, cls: 'gl', head: head }, html);
const mtab = (rows, xs, w, hi) => rows.map((r, i) => r.map((c, j) => { const h = i && hi && hi(i, j);
  return T(xs[j], 30 + i * 50, c, { a: 'start', z: i ? 20 : 18, b: i === 0 ? 700 : (h ? 800 : 600), c: i === 0 ? 'mute' : (h ? 'g' : 'ink') }); }).join('')
  + (i ? L(0, 8 + i * 50, w, 8 + i * 50) : '')).join('');
const stat = (x, y, w, big, txt, hi) => inner(x, y, w, 40, big, hi ? 'b8 g' : 'b8') + inner(x, y + 60, w, 19, txt, 'b5 m');
const sep = (y) => '<div class="abs" style="left:30px;right:30px;top:' + y + 'px;border-top:1.5px solid var(--line)"></div>';

/* ---------- 이 deck의 부품 ---------- */
/* 통념 반례 장(10-instruction-following 판): 왼쪽 ④ 그림 카드(초록 테두리)와 오른쪽 조건 · 단서 카드 */
const myth = (o) => slides.push({ part: o.part, sub: o.sub, short: o.short, title: o.title, cues: [], foot: o.foot,
  body: cardS({ x: 120, y: 352, w: o.w, h: 588, d: .2, cls: 'gl', head: o.head }, sv(40, 80, o.w - 80, 340, o.fig)
      + inner(40, 470, o.w - 80, 19, '<b class="g">그래서</b> ' + o.so, 'b5'))
    + cardS({ x: 140 + o.w, y: 352, w: 1660 - o.w, h: 588, d: .35, head: '조건과 단서' },
      o.notes.map((t, i) => inner(36, 84 + i * o.gap, 1588 - o.w, 19, t, i ? 'b5 m' : 'b5')).join('')) });
/* 장난감 문항 (설명용 예시) */
const Q_EN = '"Tom has $20. He buys 3 hot dogs at the ballpark for $4 each. How much money does he have left?"';
const Q_TR = '"톰은 20달러를 가지고 있습니다. 그는 야구장에서 핫도그 3개를 개당 4달러에 샀습니다. 그에게 남은 돈은 얼마입니까?"';
const Q_KO = '"민지는 2만 원으로 편의점에서 1,500원짜리 삼각김밥 3개를 샀습니다. 남은 돈은 얼마일까요?"';

const P = {
  pinch: ['Multilingual Instruction Tuning With Just a Pinch of Multilinguality', 2024, '2401.01854'],
  aya: ['Aya Dataset: An Open-Access Collection for Multilingual Instruction Tuning', 2024, '2402.06619'],
  rlhf: ['RLHF Can Speak Many Languages: Unlocking Multilingual Preference Optimization for LLMs', 2024, '2407.02552'],
  arb: ['Multilingual Arbitrage: Optimizing Data Pools to Accelerate Multilingual Progress', 2024, '2408.14960'],
  lcot: ['Long Chain-of-Thought Reasoning Across Languages', 2025, '2508.14828'],
  upd: ['UPDESH: Synthesizing Grounded Instruction Tuning Data for 13 Indic Languages', 2025, '2509.21294'],
  yis: ['Pushing on Multilingual Reasoning Models with Language-Mixed Chain-of-Thought (Yi-Sang)', 2025, '2510.04230'],
  mth: ['Think Natively: Unlocking Multilingual Reasoning with Consistency-Enhanced Reinforcement Learning (M-Thinker)', 2025, '2510.07300'],
  kor: ['KORMo: Korean Open Reasoning Model for Everyone', 2025, '2510.09426'],
  rxl: ['ReasonXL: A Large-Scale Corpus for Language-Specific Reasoning in LLMs', 2026, '2604.12378'],
  brg: ['Building Multilingual Bridges: Data Mixing as the Pillar of Generalization for In-Language Reasoning', 2026, '2609.10445'],
  chen: ['Is It Good Data for Multilingual Instruction Tuning or Just Bad Multilingual Evaluation for Large Language Models?', 2024, '2406.12822'],
};
const pp = (k) => paper.apply(null, P[k]);

/* ---------- 표지 ---------- */
slides.push({ part: 'cover', plain: true, title: 'Multilingual', short: '표지', cues: [],
  body: el({ cls: 'cover-green', rel: true, k: 'wipe' }) + coverBlocks()
    + el({ cls: 'cover-meta', d: .5 }, '2026-12')
    + el({ tag: 'h1', cls: 'cover-title', d: .45, style: 'top:360px;font-size:104px;line-height:1.15' }, 'Multilingual')
    + el({ x: 128, y: 700, d: .8, cls: 'b7', style: 'font-size:30px;color:var(--k)' }, '번역 SFT에서 사고 언어와 혼합 recipe까지 · 핵심 데이터 11개 · 한국어 현황') });

/* ---------- PART 1 개요 ---------- */
{
  const K = [['2023 ~ 2024 · 번역에서 원어로', '원어 작성 · 소량 다국어 · 합성 신호', '영어 지시를 기계 번역한 세트(KoAlpaca 등)에서 출발해, <b class="g">유창한 화자가 쓴 데이터</b>와 원어 생성 preference, 언어별 teacher 선택이 나왔습니다', [['Aya Dataset', '원어 작성 지시'], ['Pinch', '다국어 예시 40개'], ['RLHF Can Speak · Arbitrage', '합성 신호']]],
    ['2025 · 어떤 언어로 사고하나', '번역 trace · 혼합 CoT · 언어 일치 RL', '원어 grounded 합성(UPDESH)이 번역의 대안이 되고, 질문이 <b class="bl">"어떤 언어로 사고하는가"</b>로 바뀌었습니다', [['Long CoT', '번역 gold trace'], ['Yi-Sang · KORMo', '한국어 공개 데이터'], ['M-Thinker', '언어 일치 보상']]],
    ['2026 · 혼합 recipe', '영어 뼈대 + 목표 언어 소량', '영어 reasoning 데이터를 뼈대로 두고 목표 언어 데이터를 <b class="g">적게 섞은 뒤</b>, RL에서 언어 일치 보상으로 응답 언어를 고정합니다', [['ReasonXL', '5개 언어 병렬 trace'], ['Bridges', 'ER + MR seed + NR'], ['국내 보고서', '자체 구축 · 비공개']]]];
  slides.push({ part: 'p1', sub: '결론', title: '다국어 데이터의 경쟁은 번역 대 원어에서\n**어떤 언어로 사고하게 할지로** 옮겨 갔습니다', short: '결론',
    cues: [cue('범위', '언어를 가리지 않는 일반 SFT는 09, preference 일반론은 14, 혼합 비율 일반론은 17 deck에서 다룹니다. 다국어 benchmark와 사전학습 코퍼스는 다루지 않습니다')],
    body: K.map((k, i) => cardS({ x: 120 + i * 570, y: 352, w: 540, h: 424, d: .2 + i * .12, cls: i ? 'gl' : '', head: k[0] },
      inner(30, 86, 480, 25, k[1], 'b8') + inner(30, 160, 480, 20, k[2], 'b5')
      + sep(266) + k[3].map((m, j) => inner(30, 284 + j * 44, 270, 19, m[0], 'b7') + inner(310, 284 + j * 44, 200, 19, m[1], 'b7 m')).join(''))).join('')
      + cardS({ x: 120, y: 796, w: 1680, h: 144, d: .6, cls: 'gl', head: '경쟁의 초점과 한국어' },
        inner(40, 76, 1600, 21, '번역할지 원어로 쓸지, 언어당 얼마나 넣을지, 어느 언어로 사고하게 할지를 두고 경쟁했습니다. 한국어 공개 reasoning 데이터는 Yi-Sang과 KORMo이고, 국내 대형 모델은 한국어 데이터를 자체 구축하고 공개하지 않습니다', 'b5')) });
}
/* 동기 ① 번역 데이터의 어색함과 문화 불일치 */
slides.push({ part: 'p1', sub: '왜 어려운가 ① 번역 대 원어', short: '동기: 번역 대 원어',
  title: '영어 문항을 번역하면 말투가 어색하고\n**한국 맥락이 빠진 문항이** 됩니다',
  cues: [cue('이어지는 장', 'Aya Dataset은 원어 화자가 직접 쓰고, UPDESH는 원어 문서에 근거해 합성하며, Yi-Sang은 원어 사용자 프롬프트를 모읍니다')],
  foot: foot('세 문항은 설명용 예시이고 이 deck의 샘플은 모두 이 문항을 씁니다. 아래 줄: ' + pp('chen') + ' §4 · Table 1~9.'),
  body: cardS({ x: 120, y: 352, w: 540, h: 400, d: .2, head: '영어 원문' }, inner(30, 84, 480, 20, Q_EN, 'b5'))
    + cardS({ x: 690, y: 352, w: 540, h: 400, d: .3, head: '기계 번역' }, inner(30, 84, 480, 20, Q_TR, 'b5')
      + sep(250) + inner(30, 268, 480, 19, '"그는 · 그에게"가 되풀이되는 번역투이고, <b class="am">달러 · 야구장 핫도그</b>는 한국 사용자의 일상이 아닙니다', 'b5'))
    + cardS({ x: 1260, y: 352, w: 540, h: 400, d: .4, cls: 'gl', head: '원어 작성' }, inner(30, 84, 480, 20, Q_KO, 'b5')
      + sep(250) + inner(30, 268, 480, 19, '같은 계산을 <b class="g">원 · 편의점 · 삼각김밥</b>으로 묻습니다. 대신 화자가 한 건씩 써야 해 비쌉니다', 'b5'))
    + cardS({ x: 120, y: 772, w: 1680, h: 168, d: .55, head: '번역이 실제로 얼마나 나쁜가' },
      inner(40, 76, 1600, 19, '번역과 원어를 같은 모델 · 같은 양으로 맞바꾼 <b>통제 비교는 탈락 후보 논문(Chen et al.)에만 있습니다</b>. 번역 기반 benchmark에서는 차이가 없고, 원어 · 생성형 benchmark에서만 원어 데이터가 앞섰습니다', 'b5')) });
/* 동기 ② 사고 언어 */
{
  const C = [['영어로 사고 · 한국어로 답', ['&lt;think&gt;', '3 × 1,500 = 4,500', '20,000 − 4,500 = 15,500', '&lt;/think&gt; 15,500원이 남습니다'], '정확도는 영어 사고 그대로지만, 한국어 사용자는 <b>사고 과정을 읽지 못합니다</b>', ''],
    ['한국어로 사고', ['&lt;think&gt;', '삼각김밥 세 개면 4,500원이니까', '2만 원에서 빼면 15,500원', '&lt;/think&gt; 15,500원이 남습니다'], '읽히지만 긴 사고에서 정확도가 떨어집니다. R1-Distill-Qwen-32B는 사고 언어만 목표 언어로 바꾸면 AIME가 <b class="am">평균 28.8% 하락</b>합니다', 'am'],
    ['섞어서 사고', ['&lt;think&gt;', '삼각김밥 3개 cost 3 × 1,500 = 4,500 won,', 'so 20,000 − 4,500 = 15,500', '&lt;/think&gt; 15,500원이 남습니다'], '영어로 추론하고 한국어 핵심어를 남깁니다. 정확도와 가독성 사이의 <b class="g">절충</b>입니다', 'g']];
  slides.push({ part: 'p1', sub: '왜 어려운가 ② 사고 언어', short: '동기: 사고 언어',
    title: '같은 문항도 어느 언어로 사고하게 하느냐에 따라\n**정확도와 가독성이 갈립니다**',
    cues: [cue('이어지는 장', 'Long CoT는 번역 trace로, Yi-Sang은 영어 앵커 혼합 CoT로, M-Thinker는 언어 일치 보상으로, KORMo · ReasonXL은 목표 언어 사고 SFT로, Bridges는 혼합 비율로 답합니다')],
    foot: foot('사고 과정은 설명용 예시. 28.8%: ' + pp('lcot') + ' §4.'),
    body: cardS({ x: 120, y: 352, w: 1680, h: 120, d: .15, head: '문항' }, inner(40, 72, 1600, 20, Q_KO, 'b5'))
      + C.map((c, i) => cardS({ x: 120 + i * 570, y: 492, w: 540, h: 448, d: .3 + i * .1, cls: c[3] === 'g' ? 'gl' : '', head: c[0] },
        code(30, 80, 480, c[1], 18) + sep(270) + inner(30, 290, 480, 19, c[2], 'b5'))).join('') });
}
/* 동기 ③ 언어당 양과 언어 혼동 */
slides.push({ part: 'p1', sub: '왜 어려운가 ③ 언어당 양', short: '동기: 언어당 양',
  title: '목표 언어 데이터가 적으면 응답이 영어로 새고,\n**언어마다 데이터를 모으기는 비쌉니다**',
  cues: [cue('이어지는 장', 'Pinch와 Bridges는 언어당 몇 개면 되는지를, RLHF Can Speak는 언어 수를, M-Thinker는 언어가 어긋나면 보상을 막는 방법을 봅니다')],
  foot: foot('응답은 설명용 예시. 왼쪽 아래 수치: ' + pp('mth') + ' Table 1 · 오른쪽: ' + pp('brg') + ' §1 · §2.1.'),
  body: cardS({ x: 120, y: 352, w: 1060, h: 588, d: .2, head: '중간에 영어로 바뀐 응답' },
      code(40, 84, 980, ['Q: 민지는 2만 원으로 편의점에서 1,500원짜리 삼각김밥 3개를 샀습니다.', '   남은 돈은 얼마일까요?', 'A: 삼각김밥 3개는 4,500원이므로,', '   <span class="am">the remaining amount is 20,000 − 4,500 = 15,500 won.</span>'], 19)
      + sep(300) + inner(40, 320, 980, 19, '영어 reasoning 데이터가 압도적이면 모델은 한국어 문항에도 영어로 사고하고, 그 영어가 답으로 샙니다. DeepSeek-R1-Distill-Qwen-7B는 학습 언어 5개에서 사고 · 답 언어가 문항 언어와 맞는 비율(LC)이 <b class="am">8.32%</b>입니다', 'b5'))
    + cardS({ x: 1200, y: 352, w: 600, h: 588, d: .4, cls: 'gl', head: '언어당 얼마나 넣어야 하나' },
      inner(36, 84, 528, 19, '목표 언어 long reasoning이 담긴 공개 세트는 M-Thinker SFT 세트(5개 언어)와 Lightblue 정도입니다', 'b5')
      + sep(220) + inner(36, 240, 528, 19, '언어마다 reasoning 데이터를 만들면 지원 언어 수만큼 비용이 늘어, Bridges는 이를 <b class="g">비현실적</b>이라고 적습니다', 'b5')
      + sep(380) + inner(36, 400, 528, 19, '그래서 질문은 "언어당 최소 몇 개, 어떤 종류를 섞어야 하는가"가 됩니다', 'b5 m')) });
/* 계보도 */
{
  const ST = { sf: [NEW, 'var(--gs)'], sy: [SUB, 'var(--soft)'], th: [BLUE, 'var(--bs)'], mx: [INK, 'var(--soft)'], c: ['var(--soft2)', 'none'] };
  const W = 250, H = 56;
  const nd = (x, y, name, sub, k, ko) => B(x, y, W, H, ST[k][0], ST[k][1], 10) + T(x + W / 2, y + 25, name, { z: 20, b: 800 }) + T(x + W / 2, y + 47, sub, { z: 16, b: 500, c: 'mute' })
    + (ko ? B(x + W - 62, y - 14, 70, 26, NEW, NEW, 13) + T(x + W - 27, y + 5, '한국어', { z: 15, b: 800, c: 'bg' }) : '');
  const lab = (x, y, lines, a, c) => lines.map((t, i) => T(x, y + i * 19, t, { a: a || 'start', z: 16, b: 600, c: c || 'ink' })).join('');
  const src = (x, y, lines, a) => lab(x, y, lines, a, 'mute');
  /* 사고 언어 갈래 배경 */
  let s = B(8, 262, 1392, 136, BLUE, 'var(--bs)', 12, 1) + T(1390, 254, '사고 언어 갈래 · 서로 인용하지 않는 병렬 노드', { a: 'end', z: 17, b: 800, c: 'blue' });
  s += [[20, 30, 'Pinch', '2024-01 · 다국어 40개', 'sf'], [400, 30, 'Aya Dataset', '2024-02 · 원어 작성', 'sf'], [1100, 30, 'UPDESH', '2025-09 · 2트랙 합성', 'sf'],
    [400, 170, 'RLHF Can Speak', '2024-07 · 원어 대 번역 쌍', 'sy'], [760, 170, 'Arbitrage', '2024-08 · teacher 선택', 'sy'],
    [20, 330, 'Long CoT', '2025-08 · 번역 gold trace', 'th'], [300, 330, 'Yi-Sang', '2025-10 · 영어 앵커 혼합', 'th', 1], [580, 330, 'M-Thinker', '2025-10 · 언어 일치 RL', 'th'],
    [860, 330, 'KORMo', '2025-10 · 한국어 사고 SFT', 'th', 1], [1140, 330, 'ReasonXL', '2026-04 · 병렬 trace', 'th'],
    [1400, 470, 'Bridges', '2026-09 · 혼합 recipe', 'mx']].map((a) => nd.apply(null, a)).join('');
  s += [['DataSmith', '도구로 조사 후 합성'], ['Code-Switched RLVR', '혼합 언어 RL 과제'], ['GRPO Beyond English', '영어 대 원어 보상'], ['Think in English', 'LuckyStar 111B'], ['Layer Swap', '같은 예산 격차 재측정']]
    .map((c, i) => B(20 + i * 276, 572, 250, 48, ST.c[0], ST.c[1], 10, 1) + T(145 + i * 276, 593, c[0], { z: 17, b: 800, c: 'mute' }) + T(145 + i * 276, 613, c[1], { z: 15, b: 500, c: 'mute' })).join('');
  const e = src(20, 106, ['출처: 외부 · 지시 데이터의', '영어 편중 (앞 데이터 한계는 밝히지 않음)'])
    + src(410, 106, ['출처: 외부 · 기존 지시', '데이터 영어 비율 최대 100%'])
    + src(20, 186, ['출처: 외부 · Okapi 번역 preference가', 'preference 없는 Aya 23에 짐'])
    /* 2 Pinch ⇢ UPDESH (재료) */
    + PL([[145, 30], [145, 12], [1225, 12], [1225, 28]], NEW, 1) + lab(700, 6, ['reasoning은 번역으로 옮겨도 된다는 근거 (재료)'])
    /* 1 Aya → UPDESH */
    + AR(650, 52, 1098, 52, NEW, 2.5) + lab(668, 44, ['넓지만 문화 특화 내용이 적음 (Aya Collection)'])
    /* 9 Aya ⇢ RLHF */
    + AR(620, 86, 620, 168, SUB, 2, 1) + lab(632, 122, ['데이터 부족 · 품질의 근거'])
    /* 8 Aya ⇢ Bridges (재료) */
    + PL([[650, 74], [1070, 74], [1070, 146], [1640, 146], [1640, 468]], INK, 1) + lab(1628, 138, ['NR 데이터 출처 (Aya Collection)'], 'end')
    /* 3 RLHF ⇢ Arbitrage */
    + AR(650, 198, 758, 198, SUB, 2.5, 1) + lab(1020, 192, ['단일 teacher 합성 ·', '언어마다 강한 teacher가 다름'])
    /* 사고 언어 노드의 출처 라벨 */
    + src(20, 290, ['외부: 선행 연구는 영어 사고만 ·', '32B 목표 언어 사고 28.8% 하락'])
    + src(300, 290, ['외부: 번역 코퍼스 파이프라인 ·', 'HAE-RAE 35.24 → 15.34'])
    + src(580, 290, ['외부: SFT의 정확도 · 언어', '맞교환 · soft 언어 보상'])
    + src(860, 290, ['외부: 데이터 비공개 · 공개', '한국어 reasoning 데이터 부재'])
    + src(1140, 290, ['외부: 사고 언어를 강제하면', '정확도 하락 (Qi et al. 2025)'])
    /* 5 M-Thinker → Bridges */
    + PL([[705, 386], [705, 420], [1440, 420], [1440, 468]], BLUE) + lab(720, 414, ['수학 RL만 · open-ended MIST 30 · 저자원 tier L2 99.6% → 71.6%'])
    /* 6 Yi-Sang ⇢ Bridges */
    + PL([[425, 386], [425, 446], [1490, 446], [1490, 468]], BLUE, 1) + lab(440, 440, ['Bridges가 세운 기준: 혼합 trace는 단일 언어 사용자가 끝까지 못 읽음'])
    /* 4 Long CoT → Bridges */
    + PL([[145, 386], [145, 498], [1398, 498]], BLUE) + lab(160, 490, ['언어마다 따로 학습 · 혼합 미검토'])
    /* 7 ReasonXL ⇢ Bridges */
    + PL([[1390, 358], [1540, 358], [1540, 468]], BLUE, 1) + lab(1410, 318, ['translate-train 전제 공유 ·', '유럽 5개 언어'])
    + src(1660, 548, ['외부: Muennighoff 2023'], 'end');
  const LG = [['sf', '번역 대 원어 SFT'], ['sy', '합성 신호'], ['th', '사고 언어'], ['mx', '혼합 recipe']];
  const lg = LG.map((g, i) => { const x = (i % 2) * 230, y = Math.floor(i / 2) * 34; return B(x, y, 28, 22, ST[g[0]][0], ST[g[0]][1], 6) + T(x + 38, y + 18, g[1], { a: 'start', z: 17, b: 600 }); }).join('')
    + L(0, 80, 40, 80, 'stroke:var(--mute);stroke-width:2.5;stroke-dasharray:8 6') + T(50, 86, '점선: 부분 연결 · 재료', { a: 'start', z: 16, b: 600, c: 'mute' })
    + B(250, 68, 60, 24, NEW, NEW, 12) + T(280, 86, '한국어', { z: 14, b: 800, c: 'bg' }) + T(320, 86, '공개 데이터', { a: 'start', z: 16, b: 600, c: 'mute' });
  slides.push({ part: 'p1', sub: '계보도', title: '다국어 데이터는 네 갈래로 자랐고\n**사고 언어 갈래는 서로 인용하지 않습니다**', short: '계보도',
    cues: [cue('읽는 법', '라벨은 앞 데이터의 남은 한계이고 "출처: 외부"는 문제가 앞 데이터가 아닌 곳에서 왔다는 뜻입니다. 점선은 인용하지만 앞 데이터의 한계를 문제로 삼지 않거나(부분 연결) 데이터만 가져온(재료) 연결입니다'),
      cue('빠진 화살표', '앞 두 갈래에서 사고 언어 갈래로 가는 인용은 없습니다. 2025년의 질문 전환은 R1류 reasoning 모델의 등장(외부)에서 왔습니다. Pinch → Bridges, Long CoT → ReasonXL은 원문 인용이 없어 그리지 않았습니다')],
    foot: foot('라벨 근거: UPDESH §2 · §3, RLHF Can Speak §1 · §2.1, Arbitrage §1 · §5, Bridges §1 · §2.2 · §4.2 · §4.4 · §6.1 · §6.3. 맨 아래 점선 상자는 2026 후보.'),
    body: svg(1330, 192, 470, 100, G(.1, lg)) + svg(120, 312, 1680, 630, G(.15, s) + G(.3, e)) });
}
/* 차별점 축 */
{
  const axCard = (x, w, i, def, ex, rival, d) => cardS({ x, y: 352, w, h: 588, d, head: AXN[i] },
    sv(30, 84, w - 60, 50, axStrip(0, 0, [i], 64)) + inner(30, 146, w - 60, 21, def, 'b7')
    + '<div class="abs" style="left:30px;right:30px;top:226px;height:226px;border-radius:12px;background:var(--soft)"></div>' + inner(50, 242, w - 100, 19, ex, 'b5')
    + inner(30, 474, w - 60, 19, rival, 'b5 m'));
  slides.push({ part: 'p1', sub: '차별점 축 ① 데이터 쪽', short: '축: 데이터 쪽',
    title: '데이터 쪽 세 축은 출처, 언어 커버리지,\n**문화 grounding입니다**',
    cues: [cue('축 띠 읽는 법', '데이터 장 오른쪽 위의 여섯 칸 띠는 이 장과 다음 장의 여섯 축이고, 그 데이터가 깊게 판 축만 초록으로 칠합니다')],
    body: axCard(120, 540, 0, '목표 언어 샘플을 번역하는가, 원어 화자가 쓰는가, 원어 자료로 합성하는가', '<b>번역</b>: "톰은 20달러를 …" (Pinch · Long CoT)<br><b>원어 작성</b>: "민지는 2만 원으로 …" (Aya Dataset)<br><b>원어 grounded 합성</b>: Wikipedia 문단 → 지시 (UPDESH)', '경쟁 지점: 번역투와 문화 누락을 줄이며 규모 키우기', .2)
      + axCard(690, 540, 1, '몇 개 언어를, 언어당 몇 개로 덮는가', '12개 언어 × 3~4개 (Pinch)<br>→ 23개 언어 preference (RLHF Can Speak)<br>→ 언어당 254만 건 (ReasonXL)<br>→ 희소 seed + 다국어 non-reasoning (Bridges)', '경쟁 지점: 적은 언어당 양으로 학습 안 한 언어까지', .32)
      + axCard(1260, 540, 5, '목표 언어권의 지식 · 규범을 담는가', '달러 · 야구장 핫도그 (번역)<br>→ 원 · 편의점 삼각김밥 (원어 작성)<br>→ 지역 Wikipedia 근거 (UPDESH)', '경쟁 지점: 번역으로는 생기지 않는 지역 지식', .44) });
  slides.push({ part: 'p1', sub: '차별점 축 ② 학습 쪽', short: '축: 학습 쪽',
    title: '학습 쪽 세 축은 teacher 선택, 사고 언어,\n**신호 종류입니다**',
    cues: [],
    body: axCard(120, 540, 2, '합성 답을 teacher 하나가 쓰는가, 언어 · 프롬프트마다 골라 쓰는가', '단일 teacher (RLHF Can Speak의 Command R+)<br>→ teacher pool에서 RM 최고 답 (Arbitrage)', '경쟁 지점: 약한 언어에서 teacher 편향 피하기', .2)
      + axCard(690, 540, 3, 'reasoning trace를 영어로, 목표 언어로, 섞어서 두는가', '영어 사고 + 한국어 답<br>→ 목표 언어 사고 (Long CoT · KORMo · ReasonXL)<br>→ 영어 앵커 혼합 (Yi-Sang)', '경쟁 지점: 정확도를 잃지 않고 목표 언어 사고 늘리기', .32)
      + axCard(1260, 540, 4, '다국어 데이터를 SFT에만 쓰는가, preference · RL 보상까지 넓히는가', 'SFT 지시 (Pinch · Aya)<br>→ preference 쌍 (RLHF Can Speak)<br>→ 언어 일치 보상 RL (M-Thinker)', '경쟁 지점: 비영어에서 보상 신호 얻기', .44) });
}
mapSlide(PMAPCFG, 'p1', 0, '다국어 데이터는 지시 만들기에서 보상까지\n**파이프라인의 다른 칸을** 바꿨습니다', '파이프라인 지도');

/* ---------- PART 2 번역 대 원어 SFT ---------- */
mapSlide(PMAPCFG, 'p2', 2, '번역 대 원어 SFT 갈래는\n**지시의 출처와 언어 구성을** 바꿨습니다', '번역 대 원어 지도');
/* 논문마다 첫 장(변화 장) 위쪽에 ① 막힌 점과 ② 핵심 통찰, 마지막 장에 ④ 근거(조건 포함)와 ⑤ 남은 한계를 둔다 */
chg({ part: 'p2', sub: 'Pinch: 변화', short: 'Pinch 변화', ax: [1], bh: 190,
  title: 'Pinch는 영어만의 지시 데이터에\n**다국어 예시 40개를** 섞었습니다',
  why: '원문은 앞 데이터의 한계를 밝히지 않습니다. 실제 동기는 지시 데이터가 대부분 영어이고, 언어마다 자연스러운 지시 · 응답을 모으기 어렵다는 점입니다(출처: 외부). 그래서 영어 지시 학습이 다른 언어로 얼마나 넘어가는지, 다국어 데이터가 얼마나 필요한지를 묻습니다',
  key: '수백 개 언어로 사전학습한 모델은 지시 학습 효과가 언어를 넘어 전이되므로, 언어당 양보다 tuning set에 소수 예시라도 여러 언어를 넣는 다양성이 다국어 지시 수행을 정한다고 봤습니다',
  head: '언어당 지시 데이터가 얼마나 있어야 그 언어로 지시를 따를까?',
  left: ['원천: 영어 지시 데이터 (LIMA · OpenAssistant)', ln(22, 60, 640, 20, '<b>지시</b>: ' + Q_EN.slice(0, 42) + '…"', 'b5') + ln(22, 108, 640, 20, '<b>응답</b>: 영어', 'b5')
    + ln(22, 176, 640, 20, '다른 언어 지시는 한 건도 없음', 'b8 am')],
  op: '영어 1%를 다국어 예시로 교체',
  right: ['Pinch tuning set', ln(22, 52, 660, 18, '<b>영어</b>: 같은 예산의 99%', 'b5') + ln(22, 96, 660, 18, '<b>다국어</b>: 11개 언어에 3~4개씩, 모두 40개', 'b5')
    + ln(22, 140, 660, 18, '<b>출처</b>: 영어 데이터를 Google Translate로 옮긴 병렬 데이터', 'b5') + ln(22, 184, 660, 19, '언어당 몇 개만으로 그 언어의 지시 수행을 끌어올림', 'b8 g')],
  foot: foot(pp('pinch') + ' §1 · §2 · §3.2. 지시는 설명용 예시.') });
slides.push({ part: 'p2', sub: 'Pinch: 구축', short: 'Pinch 구축', ax: [1],
  title: '언어마다 데이터를 모으기 어려워 조금씩 섞자\n**8 / 12개 언어에서** 단일 언어 모델 이상입니다',
  cues: [],
  foot: foot(pp('pinch') + ' §3.2 · §3.4 · §7 · Fig. 3~6. 점수는 PaLM 2-L 심판이 매긴, 해당 언어 단일 tuning 모델 대비 상대 점수(50 = 동등).'),
  body: flowCard([['LIMA 1,000 + OpenAssistant 3,640', '고정 예산 4,640건'], ['Google Translate로 12개 언어 병렬화', '', 1], ['영어 일부를 다국어로 교체', '1% = 40개 · 균등 혼합은 언어당 1/12', 1], ['PaLM 2-S tuning', '번역 AlpacaFarm 617개 지시로 평가']])
    + proof(800, '④ 통제 비교: 같은 PaLM 2-S · 같은 4,640건, 언어 구성만 바꿈',
      stat(40, 86, 920, '8 / 12개 언어', '12개 언어 균등 혼합이 언어당 12배 적은 예시로 단일 언어 모델과 같거나 나은 언어 수', true)
      + stat(40, 214, 920, '약 50에서 포화', '학습 언어를 1개에서 6개로 늘리면 미학습 언어 평균이 3~4개 언어에서 거의 50에 이름')
      + inner(40, 326, 920, 18, '영어 1%를 다국어 40개로 바꾼 효과는 학습 · 미학습 언어 모두 그림(Fig. 3 · 4)에만 수치가 있어 적지 않습니다', 'b5 m'))
    + tail5(768, 172, '한계 절은 데이터가 원어 작성이 아닌 Google Translate 번역이고, 주 실험 언어가 12개이며, 모델이 PaLM 2 하나라고 적습니다. 원문 구성에서 보이는 한계는 점수가 단일 언어 모델 대비 상대 점수이고 평가 지시도 번역본이라는 점입니다',
      '다국어 지시 데이터는 언어당 양보다 언어 수를 먼저 넓힙니다. 단 번역 데이터 · 모델 하나에서 얻은 결과입니다') });
chg({ part: 'p2', sub: 'Aya Dataset: 변화', short: 'Aya 변화', ax: [0, 1], bh: 190,
  title: 'Aya Dataset은 번역 · 템플릿 지시를\n**유창한 화자가 직접 쓴 지시로** 바꿨습니다',
  why: '기존 지시 데이터는 거의 영어이거나 영어를 변환한 것입니다. 영어 비율이 Alpaca · Flan 2022 100%, Okapi 45%, xP3 39%입니다(출처: 외부). 번역하면 번역 편향이 생기고 문화 맥락을 담지 못하며, 템플릿으로 만들면 지시 · 응답의 다양성이 낮습니다. 이 한계를 학습 실험으로 재지는 않습니다',
  key: '그 언어에 유창한 화자가 직접 쓰고 서로 고치고 평가해야 자연스럽고 문화를 대표하는 데이터가 되고, 언어 커버리지는 템플릿 · 번역으로 만든 Aya Collection으로 따로 넓힌다고 봤습니다',
  head: '번역 없이 목표 언어 지시 데이터를 만들려면?',
  left: ['원천: 번역 · 템플릿 지시 (xP3 · Okapi 등)', ln(22, 60, 640, 20, '<b>지시</b>: "톰은 20달러를 가지고 있습니다. 그는 …"', 'b5') + ln(22, 108, 640, 20, '<b>응답</b>: 영어 응답을 번역', 'b5')
    + ln(22, 176, 640, 20, '번역투와 미국 맥락이 그대로 남음', 'b8 am')],
  op: '유창한 화자가 작성 · 재주석 · 평가',
  right: ['Aya Dataset 샘플', ln(22, 52, 660, 18, '<b>작성</b>: 화자가 "민지는 2만 원으로 …" 같은 지시와 답을 씀', 'b5') + ln(22, 96, 660, 18, '<b>재주석</b>: 다른 화자가 기존 데이터의 응답을 고쳐 씀', 'b5')
    + ln(22, 140, 660, 18, '<b>평가</b>: 동료가 1~5점과 좋아요 · 싫어요로 매김', 'b5') + ln(22, 184, 660, 19, '원어 화자가 쓰고 고치고 평가한 지시 · 응답', 'b8 g')],
  foot: foot(pp('aya') + ' Abstract · §1 · §2.1 · §2.3 · Table 1. 지시는 설명용 예시.') });
{
  const bars = vbars([['Aya original', 0.81, NEW, '약 0.81', 'g'], ['xP3', 0.50, 'var(--soft2)', '약 0.50']], 0, 200, 200, 330, 170, 230);
  slides.push({ part: 'p2', sub: 'Aya Dataset: 구축', short: 'Aya 구축', ax: [0, 1],
    title: '번역 편향을 피해 화자가 직접 쓰자\n**통제 비교는 없고** approval 0.81입니다',
    cues: [],
    foot: foot(pp('aya') + ' §2.3 · §3.1 · §3.3 · §5.1 · §5.2 · §9 · Table 2. approval은 원문의 "approximately" 값(근삿값), 피드백 20건 이상인 데이터셋 40개의 평균.'),
    body: flowCard([['2,997명 · 119개국 참여', 'Aya Annotation Platform'], ['원어 작성 + 재주석', '재주석은 편집 거리 5 이상만 채택', 1], ['동료 평가 · Aya Score 가중', ''], ['204,114건 · 65개 언어', 'original 138,844건 · Collection 513M건 · 114개 언어', 1]])
      + proof(800, '④ 통제 비교 없음: 사람이 매긴 데이터 품질', sv(40, 60, 920, 260, bars)
        + inner(40, 340, 920, 18, '학습 실험이 없어 학습 효과는 검증하지 않았습니다. approval ratio는 사람이 좋다고 표시한 비율입니다', 'b5 m'))
      + tail5(768, 172, '한계 절은 언어 · 방언 커버리지가 좁고 code-switching이 빠졌으며, 12개 언어는 상위 5명이 전량을 쓰는 등 소수 주석자에 쏠렸다고 적습니다. 원문 구성에서 보이는 한계는 학습 효과를 검증하지 않았고, 커버리지를 넓힌 Aya Collection은 템플릿 · 번역 데이터라 문화 내용을 담는지 확인하지 않았으며, Aya Dataset 안에도 NLLB 번역을 고친 재주석 7,757건이 있다는 점입니다',
        '원어 작성 데이터는 품질 기준선으로 두고, 규모는 번역 · 합성으로 채우되 학습 효과는 따로 잽니다') });
}
chg({ part: 'p2', sub: 'UPDESH: 변화', short: 'UPDESH 변화', ax: [0, 5], bh: 220,
  title: 'UPDESH는 번역 중심 지시를\n**번역과 원어 생성의 2트랙으로** 나눴습니다',
  why: '번역 중심 데이터(Bactrian-X · mAlpaca · LIMA-X)는 기본 지시 수행에 치우치고 고급 reasoning과 문화 grounding이 부족합니다(출처: 외부). Aya Collection은 커버리지는 넓지만 문화 특화 내용이 적고, 대부분이 짧은 단일 턴입니다. 이 한계를 수치로 재지는 않습니다',
  key: 'reasoning은 언어 · 문화에 거의 무관해 영어 데이터를 번역해도 되지만(Pinch를 근거로 인용), 생성형 능력은 문화 인식과 자연스러움이 품질을 정하므로 목표 언어 Wikipedia에 근거해 원어로 만든다고 봤습니다',
  head: '번역으로 옮길 것과 원어로 만들 것을 나누려면?',
  left: ['원천: 번역 중심 지시 (Bactrian-X · Aya Collection)', ln(22, 60, 640, 20, '<b>지시</b>: 영어 지시를 번역한 짧은 단일 턴', 'b5') + ln(22, 108, 640, 20, '<b>예</b>: "톰은 20달러를 …" → 계산 답', 'b5')
    + ln(22, 164, 640, 20, '지역 문화 · 지식을 묻는 문항이 적음', 'b8 am')],
  op: 'reasoning은 번역 · 생성형은 Wikipedia 근거',
  right: ['Updesh 샘플 (13개 인도 언어)', ln(22, 52, 660, 18, '<b>reasoning 트랙</b>: 영어 수학 · 논리 문항을 번역', 'b5') + ln(22, 96, 660, 18, '<b>생성형 트랙</b>: 힌디어 Wikipedia 문단에 근거해 원어 지시 · 응답 생성', 'b5')
    + ln(22, 160, 660, 19, '과제 유형마다 출처를 다르게 고름', 'b8 g')],
  foot: foot(pp('upd') + ' §2 · §3. 문항은 설명용 예시.') });
{
  const bars = vbars([['Updesh', 36.41, NEW, '36.41', 'g'], ['Bactrian-X', 23.81, 'var(--soft2)', '23.81'], ['IndicAlign', 15.67, 'var(--soft2)', '15.67'], ['Aya', 9.69, 'var(--soft2)', '9.69']], 0, 5, 70, 215, 150, 230);
  slides.push({ part: 'p2', sub: 'UPDESH: 구축', short: 'UPDESH 구축', ax: [0, 5],
    title: '번역 데이터에 문화가 빠져 2트랙으로 나누자\n**생성형은 앞섰고** 이해 과제는 엇갈렸습니다',
    cues: [],
    foot: foot(pp('upd') + ' §5 · §5.1 · §7 · Table 3 · Table 11 · Table 12. NLG는 ChrF 평균. Aya는 7M, IndicAlign은 7.3M으로 맞췄고 Bactrian-X는 그대로.'),
    body: flowCard([['영어 reasoning 데이터 번역', 'reasoning 트랙'], ['13개 언어 Wikipedia · 문화 자료', '생성형 트랙의 근거', 1], ['오픈 모델로 원어 생성', ''], ['약 950만 건', '13개 인도 언어 + 영어', 1]])
      + proof(800, '④ 데이터 교체 비교: 같은 Llama-3.1-8B의 NLG 평균', sv(40, 60, 920, 260, bars)
        + inner(40, 340, 920, 18, 'NLU 평균은 Updesh 42.89가 Bactrian-X 45.37보다 낮습니다. 구성 ablation(NLU/NLG)은 2트랙 43.97/32.28, 원어 생성만 48.48/19.73, 번역 reasoning만 41.53/8.18입니다', 'b5 m'))
      + tail5(768, 172, '한계 절은 LLM 심판이 toxicity에서는 사람과 96~98% 일치하지만 fluency · persona에서는 45~60%이고, Wikipedia 의존으로 기록이 적은 농촌 · 소수 공동체 문화가 빠질 수 있다고 적습니다. 원문 구성에서 보이는 한계는 번역과 원어 생성을 같은 과제에서 맞바꾼 비교가 없다는 점입니다',
        '생성형 · 문화 과제는 원어 자료에 근거해 만들고 수학 · 논리는 번역으로 채웁니다. 두 출처의 우열은 과제가 함께 바뀐 비교라 조건부입니다') });
}

/* ---------- PART 3 합성 신호 ---------- */
mapSlide(PMAPCFG, 'p3', 3, '합성 신호 갈래는 답을 쓰는 teacher와\n**선호 쌍을** 바꿨습니다', '합성 신호 지도');
chg({ part: 'p3', sub: 'RLHF Can Speak: 변화', short: 'RLHF 변화', ax: [4, 1], bh: 220,
  title: 'RLHF Can Speak는 번역 preference 쌍을\n**원어 생성 대 번역 답의 쌍으로** 바꿨습니다',
  why: '앞선 다국어 RLHF(Okapi)는 영어 Alpaca를 번역해 preference 데이터를 만들고 언어별로 따로 학습했는데, preference 학습을 하지 않은 다국어 모델(Aya 101 · Aya 23 8B)에도 졌습니다(출처: 외부). 얼마나 졌는지 수치는 원문에 없고, 저자들은 원인을 번역 artifact가 섞인 저품질 데이터로 가정합니다. Aya Dataset은 다국어 데이터 부족의 근거로 인용합니다',
  key: '다국어 정렬의 병목은 최적화 기법이 아니라 preference 데이터 품질이므로, 강한 모델이 원어로 쓴 답과 약한 모델의 영어 답을 번역한 것을 대비시키면 모델이 번역투에서 멀어진다고 봤습니다',
  head: '번역 artifact 없는 다국어 preference 쌍을 만들려면?',
  left: ['원천: 번역 preference (Okapi)', ln(22, 60, 640, 20, '<b>프롬프트</b>: 영어 Alpaca 지시를 번역', 'b5') + ln(22, 108, 640, 20, '<b>응답</b>: 번역 데이터로 SFT한 모델이 목표 언어로 생성', 'b5')
    + ln(22, 164, 640, 20, '번역 artifact가 섞이고 순위는 영어 역번역문으로 매김', 'b8 am')],
  op: '원어 생성 답 대 번역 답',
  right: ['RLHF Can Speak 쌍 (23개 언어)', ln(22, 52, 660, 18, '<b>프롬프트</b>: ShareGPT 영어 지시를 NLLB로 번역 "민지는 …"', 'b5') + ln(22, 96, 660, 18, '<b>답 A</b>: Command R+가 한국어로 직접 씀', 'b5')
    + ln(22, 140, 660, 18, '<b>답 B</b>: Command가 영어로 쓴 답을 번역 · reward model이 둘을 판정', 'b5') + ln(22, 184, 660, 19, '같은 프롬프트에서 원어 답과 번역 답을 대비', 'b8 g')],
  foot: foot(pp('rlhf') + ' §1 · §2.1 · §5 · Okapi, 2023, arXiv:2307.16039 §2.3. 프롬프트는 설명용 예시.') });
{
  const grp = vbars([['RLOO 영어만', 46.4, 'var(--soft2)', '46.4'], ['RLOO 5개', 54.4, NEW, '54.4', 'g'], ['RLOO 23개', 54.0, NEW, '54.0', 'g']], 40, 10, 10, 150, 100, 200)
    + vbars([['DPO 영어만', 43.3, 'var(--soft2)', '43.3'], ['DPO 5개', 43.8, 'var(--soft2)', '43.8'], ['DPO 23개', 47.0, 'var(--soft2)', '47.0']], 40, 10, 470, 150, 100, 200);
  slides.push({ part: 'p3', sub: 'RLHF Can Speak: 구축', short: 'RLHF 구축', ax: [4, 1],
    title: '번역 preference가 약해 원어 생성 쌍을 쓰자\nRLOO 승률이 **46.4%에서 54.4%로** 올랐습니다',
    cues: [],
    foot: foot(pp('rlhf') + ' §2.1 · §2.2 · §4 Table 3 · 4 · 5 · §7. Dolly 23개 언어 200개에서 GPT-4-Turbo가 판정한 base 대비 승률. 세로축은 40에서 자름.'),
    body: flowCard([['ShareGPT 프롬프트를 NLLB로 23개 언어', ''], ['Command R+ 원어 답 · Command 번역 답', '', 1], ['Cohere RM으로 chosen · rejected', '번역 답 91%가 rejected'], ['Aya 23 8B에 DPO · RLOO', '영어만 · 5개 · 23개 언어, 50K 예산', 1]])
      + proof(800, '④ 통제 비교: 같은 Aya 23 8B · 50K, 언어 구성만 바꿈', sv(40, 60, 920, 270, grp)
        + inner(40, 330, 920, 18, '230K로 늘리면 DPO는 50.2%로 오르고 RLOO는 53.4%로 내립니다(원문은 reward 과최적화 가능성으로 봄). 영어만 학습해도 미학습 언어 승패 차가 RLOO +7.3입니다', 'b5 m'))
      + tail5(768, 172, '한계 절은 ShareGPT 시드 프롬프트가 Global North에 치우치고, 23개 언어뿐이며 방언을 구분하지 않고, 8B만 실험했다고 적습니다. 원문 구성에서 보이는 한계는 rejected가 "번역"이면서 "약한 모델의 답"이라 두 요인이 섞였고, 라벨링과 RLOO 보상에 같은 Cohere RM을 쓴다는 점입니다',
        '다국어 preference는 원어 생성 답을 chosen으로 두고 언어를 몇 개로 넓히는 데서 이득을 얻습니다. 23개까지 더 넓히는 효과는 방법에 따라 다릅니다') });
}
chg({ part: 'p3', sub: 'Arbitrage: 변화', short: 'Arbitrage 변화', ax: [2], bh: 220,
  title: 'Arbitrage는 단일 teacher 합성을\n**teacher pool 선택 합성으로** 바꿨습니다',
  why: 'RLHF Can Speak 같은 앞선 다국어 합성을 단일 teacher 패러다임으로 묶습니다. 단일 oracle teacher로 합성하면 model collapse와 편향 전파가 생긴다는 문헌(출처: 외부)을 근거로 들고, 다국어에서는 모든 언어에 강한 teacher가 없어 어느 모델을 쓸지조차 불분명하다고 봅니다. 그 한계를 수치로 재지는 않습니다',
  key: '언어마다 잘하는 모델이 다르므로, distillation을 프롬프트마다 teacher 앙상블에서 가장 좋은 생성을 고르는 routing으로 바꾸면 어떤 단일 teacher보다 나은 데이터를 얻는다고 봤습니다',
  head: '언어마다 강한 teacher가 다를 때 누구의 답을 쓸까?',
  left: ['원천: 단일 teacher 합성', ln(22, 60, 640, 20, '<b>프롬프트</b>: "민지는 2만 원으로 …"', 'b5') + ln(22, 108, 640, 20, '<b>답</b>: teacher 하나가 모든 언어에 답함', 'b5')
    + ln(22, 164, 640, 20, '그 teacher가 약한 언어의 오류도 학습', 'b8 am')],
  op: '프롬프트마다 teacher pool에서 답 선택',
  right: ['Arbitrage 샘플', ln(22, 52, 660, 18, '<b>후보</b>: Gemma 2 · Llama 3 · Aya 23 등 여러 teacher의 답', 'b5') + ln(22, 96, 660, 18, '<b>선택</b>: reward model 점수가 가장 높은 답', 'b5')
    + ln(22, 140, 660, 18, '<b>또는</b>: 학습된 router가 생성 전에 teacher를 고름', 'b5') + ln(22, 184, 660, 19, '언어 · 프롬프트마다 다른 teacher의 답', 'b8 g')],
  foot: foot(pp('arb') + ' Abstract · §1 · §2 · §5. 프롬프트는 설명용 예시.') });
{
  const bars = vbars([['RM 선택 · 평균 대비', 56.5, NEW, '56.5%', 'g'], ['router · 평균 대비', 25.6, 'var(--soft2)', '25.6%'], ['RM 선택 · 최고 대비', 28.1, NEW, '28.1%', 'g'], ['router · 최고 대비', 3.2, 'var(--soft2)', '3.2%']], 0, 3.0, 40, 225, 160, 230);
  slides.push({ part: 'p3', sub: 'Arbitrage: 구축', short: 'Arbitrage 구축', ax: [2],
    title: '언어마다 강한 teacher가 달라 답을 골라 쓰자\n최고 teacher 대비 **28.1% 상대 개선**입니다',
    cues: [],
    foot: foot(pp('arb') + ' §4.1 · §4.2 · §4.3 · §7. 막대는 Dolly-200 7개 언어 GPT-4 승률의 상대 개선(%). "평균 대비"는 단일 teacher 3개 평균, "최고 대비"는 최고 단일 teacher(Gemma 2) 대비.'),
    body: flowCard([['UltraFeedback 10K 프롬프트', 'NLLB로 7개 언어 번역 = 70K'], ['teacher pool이 각자 답 생성', '', 1], ['RM 점수로 답 선택 (또는 router)', '', 1], ['Aya 23 8B student SFT', '']])
      + proof(800, '④ 통제 비교: 같은 student · 같은 70K, 답 고르는 방식만 다름', sv(40, 60, 920, 270, bars)
        + inner(40, 340, 920, 18, 'random routing 대비 평균 승률 51.8%. Llama 3가 원어로 답한 student가 Llama 3 영어 답을 번역한 student보다 승률 48.9% 높습니다', 'b5 m'))
      + tail5(768, 172, '한계 절은 안전성을 평가하지 않았고 teacher가 모두 8B 안팎이라고 적습니다. 원문 구성에서 보이는 한계는 실험 언어 7개에 저자원 언어가 없고, 승률을 상대 %로만 보고하며, routing에 비공개 RM을 쓰고, 응답이 76토큰에서 160~242토큰으로 길어졌는데 judge의 길이 편향을 통제하지 않았다는 점입니다',
        '다국어 합성은 teacher 하나를 고르지 말고 언어 · 프롬프트마다 답을 골라 씁니다. 길이를 맞춘 재평가는 아직 없습니다') });
}

/* ---------- PART 4 사고 언어 ---------- */
mapSlide(PMAPCFG, 'p4', 4, '사고 언어 갈래는 trace를 목표 언어로 옮기고\n**보상으로 사고 언어를** 지켰습니다', '사고 언어 지도');
chg({ part: 'p4', sub: 'Long CoT: 변화', short: 'Long CoT 변화', ax: [3, 0], bh: 190,
  title: 'Long CoT는 목표 언어 사고 trace를\n**영어 gold trace의 번역으로** 얻었습니다',
  why: '선행 다국어 long CoT 연구는 영어로 사고하는 모델만 봤고, 영어 밖에서는 SFT용 고품질 reasoning trace가 부족하며, RL 보상은 비영어에서 언어 준수를 지키지 못합니다(출처: 외부). R1-Distill-Qwen-32B에서 사고 언어만 목표 언어로 바꾸면 AIME-Combined 정확도가 평균 28.8% 떨어집니다',
  key: '비영어 long CoT의 병목은 입력 이해가 아니라 긴 사고를 목표 언어로 이어 가는 능력이므로, 영어 gold trace를 번역해 목표 언어 사고를 직접 감독하는 쪽이 목표 언어로 강제 증류한 trace보다 낫다고 봤습니다',
  head: '목표 언어 사고 trace를 어디서 얻을까?',
  left: ['원천: 영어 gold trace (s1k 1,000건)', ln(22, 60, 640, 20, '<b>문제</b>: 경시 수학 문제 (영어)', 'b5') + ln(22, 108, 640, 20, '<b>사고</b>: R1의 영어 긴 사고 · 정답 필터 없음', 'b5')
    + ln(22, 176, 640, 20, '목표 언어로 사고한 trace가 없음', 'b8 am')],
  op: 'Gemini-2.0-Flash로 trace 전체 번역',
  right: ['Translated-s1k 샘플', ln(22, 52, 660, 18, '<b>번역</b>: 문제 · 사고 · 답을 모두 목표 언어로', 'b5') + ln(22, 96, 660, 18, '<b>비교군 Distilled-s1k</b>: DeepSeek-R1에 목표 언어 사고를 강제해 증류', 'b5')
    + ln(22, 140, 660, 18, '<b>단서</b>: 증류는 언어 준수만 보고 재샘플 · 원천도 정답 필터 없음', 'b5') + ln(22, 184, 660, 19, '영어 R1 trace를 목표 언어로 옮김', 'b8 g')],
  foot: foot(pp('lcot') + ' §2 · §3 · §4 · §6.1. s1k의 정답 필터 없음: s1, 2025, arXiv:2501.19393 §2.') });
{
  const tb = mtab([['비영어 평균', '번역 (Translated)', '증류 (Distilled)'], ['MATH-500', '78.3', '72.8'], ['AIME-Combined', '20.8', '17.5'], ['MMLU-ProX', '45.5', '39.8']], [0, 360, 620], 900, (i, j) => i > 0 && j === 1);
  slides.push({ part: 'p4', sub: 'Long CoT: 구축', short: 'Long CoT 구축', ax: [3, 0],
    title: '목표 언어 trace가 없어 gold trace를 번역하자\n증류보다 **78.3 대 72.8로** 앞섰습니다',
    cues: [],
    foot: foot(pp('lcot') + ' §6.1 · §6.2 Table 2 · B.5 Table 12 · B.6. 목표 언어로 사고하고 언어 준수를 통과해야 정답. s1k 정답 비율은 s1, arXiv:2501.19393 §2.'),
    body: flowCard([['s1k 영어 gold trace 1,000건', ''], ['Gemini-2.0-Flash로 번역', 'Translated-s1k', 1], ['비교군: R1 증류 + 언어 강제', '언어 준수를 통과할 때까지 재샘플'], ['Qwen3-8B-Base에 언어마다 따로 SFT', '5 epoch', 1]])
      + proof(800, '④ 통제 비교: 같은 Qwen3-8B-Base · 언어당 1,000건', sv(40, 84, 920, 180, tb)
        + inner(40, 270, 920, 18, 'Marathi만 증류가 낫고, Olmo3-7B-Instruct의 MATH-500은 51.5 대 49.0으로 차이가 작습니다. 단서: 원천 s1k에 정답 필터가 없어 두 데이터 모두 정답 보장이 없습니다', 'b5 m'))
      + tail5(768, 172, '본문은 데이터를 늘렸을 때의 거동과, teacher의 다국어 능력이 오르면 증류가 다시 유리해질 가능성을 열린 질문으로 남깁니다. 원문 구성에서 보이는 한계는 언어당 1,000건 · SFT만 · 언어마다 따로 학습한 모델이라 여러 언어를 섞었을 때를 보지 않았다는 점입니다',
        '목표 언어 사고 SFT 데이터는 목표 언어로 증류하기보다 영어 trace를 번역해 만듭니다. teacher가 강해지면 결론이 바뀔 수 있습니다', NOLIM) });
}
chg({ part: 'p4', sub: 'Yi-Sang: 변화', short: 'Yi-Sang 변화', ax: [3, 0], bh: 220,
  title: 'Yi-Sang은 번역 프롬프트의 한국어 사고를\n**원어 프롬프트와 영어 앵커 혼합 CoT로** 바꿨습니다',
  why: '번역 코퍼스에 기댄 한국어 reasoning 파이프라인(lightblue · DNA-R1)은 번역 artifact로 응답 품질이 떨어집니다(출처: 외부). Qwen2.5-1.5B-Instruct를 번역 OpenThoughts-114K로 5 epoch 학습하면 MATH는 25.48 → 74.35로 오르지만 HAE-RAE Bench는 35.24 → 15.34로 떨어집니다. 한국어 프롬프트에 영어로만 사고하면 번역 잡음이 쌓이고, 한국어로만 사고하면 reasoning이 약해집니다',
  key: '원어 사용자 프롬프트를 그대로 쓰고, 사고는 영어를 앵커로 진행하되 한국어 핵심어와 인용을 보존하면(Language-Mixed CoT) 영어의 reasoning 능력과 한국어 프롬프트의 의미를 함께 지킨다고 봤습니다',
  head: '한국어 프롬프트에 어떤 언어로 사고하게 할까?',
  left: ['원천: 번역 영어 reasoning 데이터 (OpenThoughts)', ln(22, 60, 640, 20, '<b>문제</b>: "톰은 20달러를 가지고 있습니다. 그는 …"', 'b5') + ln(22, 108, 640, 20, '<b>사고</b>: 번역된 한국어 사고', 'b5')
    + ln(22, 164, 640, 20, '번역투 프롬프트 · 한국 맥락 없음', 'b8 am')],
  op: '원어 프롬프트 + 영어 앵커 혼합 CoT',
  right: ['Yi-Sang 샘플', ln(22, 52, 660, 18, '<b>문제</b>: 웹 Q&amp;A에서 모은 원어 프롬프트 "민지는 2만 원으로 …"', 'b5') + ln(22, 96, 660, 18, '<b>사고</b>: "삼각김밥 3개" costs 3 × 1,500 = 4,500 won …', 'b5')
    + ln(22, 140, 660, 18, '<b>답</b>: "15,500원이 남습니다"', 'b5') + ln(22, 184, 660, 19, '사고는 영어 위주, 한국어 핵심어는 그대로', 'b8 g')],
  foot: foot(pp('yis') + ' §1 · §4 · Table 1. 문항과 사고는 설명용 예시.') });
{
  const tb = mtab([['CoT 언어', 'Gemma-3-4B  HRB · MCLM · KMMLU-R', 'Kanana-1.5-8B  HRB · MCLM · KMMLU-R'], ['영어만', '50.3 · 48.1 · 52.2', '66.2 · 60.5 · 64.0'], ['한국어만', '40.6 · 25.6 · 42.5', '67.2 · 31.8 · 53.4'], ['영어 · 한국어 혼합', '54.9 · 55.8 · 53.0', '74.6 · 57.4 · 64.4']], [0, 340, 900], 1400, (i, j) => i === 3 && j > 0);
  slides.push({ part: 'p4', sub: 'Yi-Sang: CoT 언어 비교', short: 'Yi-Sang 비교', ax: [3],
    title: '같은 데이터에서 CoT 언어만 바꾸자\n**한국어로만 사고하면 수학이** 무너졌습니다',
    cues: [],
    foot: foot(pp('yis') + ' §4 Table 2. 최소 50,000건 · 5 epoch · Qwen3-32B 생성. HRB = HAE-RAE Bench(한국 문화 · 지식), MCLM = 다국어 수학.'),
    body: cardS({ x: 120, y: 352, w: 1680, h: 330, d: .2, cls: 'gl', head: '④ 통제 비교: 같은 모델 · 같은 프롬프트, CoT 언어만 바꿈' }, sv(40, 80, 1600, 220, tb))
      + cardS({ x: 120, y: 702, w: 820, h: 238, d: .35, head: '읽는 법' },
        inner(36, 80, 748, 19, '수학(MCLM)은 영어 앵커에서만 오르고, 영어만 대비 혼합의 이득은 주로 문화 과제(HRB)에서 나옵니다. Kanana의 MCLM은 영어만이 혼합보다 높고, 중국어 · 러시아어 앵커의 MCLM은 한국어만과 비슷하거나 낮습니다', 'b5'))
      + cardS({ x: 960, y: 702, w: 840, h: 238, d: .45, cls: 'gl', head: '그래서' },
        inner(36, 80, 768, 19, '한국어 reasoning 데이터는 사고를 영어 앵커로 두고 한국어 핵심어를 남깁니다. "영어로 생각하는 쪽이 낫다"는 통념은 이 결과로 <b class="g">뒤집히지 않고 지지됩니다</b>', 'b5')) });
}
slides.push({ part: 'p4', sub: 'Yi-Sang: 구축', short: 'Yi-Sang 구축', ax: [3, 0],
  title: '원어 프롬프트 579만으로 혼합 CoT를 만들어\n9개 모델 평균이 **18.6점** 올랐습니다',
  cues: [],
  foot: foot(pp('yis') + ' §5.1 · §5.3 · §6 · Table 4(64.0 · 59.6) · Table 5 · D.3. +18.6은 원문 abstract의 9개 모델 평균 상승. 약 24% = 62k / 260k(원문이 밝힌 구성의 합은 251k). HF 카드 행 수(' + ref('YiSang-HighQuality', 'https://huggingface.co/datasets/KOREAson/YiSang-HighQuality') + ' 283,687)는 논문의 260k와 정의가 다름.'),
  body: flowCard([['원어 한국어 프롬프트 579만', '웹 Q&A · 시험 · STEM · 코드'], ['Qwen3-32B로 혼합 CoT 생성', '한글 비율 5~20% 밖은 버림', 1], ['trace 370만 → 고수율 subset', ''], ['Yi-Sang-HQ 260k', '번역 OpenThought 프롬프트 62k(약 24%) 포함', 1]])
    + proof(800, '④ headline: 9개 모델(4B~35B) 학습 전후 · 통제 비교는 앞 장',
      stat(40, 86, 920, '+18.6점', '9개 벤치마크 평균이 오른 폭의 9개 모델 평균', true)
      + stat(40, 214, 920, '64.0 대 59.6', 'KO-REAson-35B 대 QwQ-32B, 9개 벤치마크 평균'))
    + tail5(768, 172, '본문은 경시 수학(AIME · KSM)에서 번역 OpenThought가 약 60k뿐이라 GPT-OSS-20B에 뒤지고, held-in 벤치마크로 subset을 골라 과적합 우려가 있으며, 3.7M 전체 학습과 RL은 후속 과제라고 적습니다. 원문 구성에서 보이는 한계는 ablation이 4B · 8B 두 모델뿐이고 한국어 한 언어만 다룬다는 점입니다',
      '공개 한국어 reasoning SFT는 Yi-Sang-HQ로 시작하되, 경시 수학은 따로 보강하고 held-out 벤치마크로 확인합니다', NOLIM) });
chg({ part: 'p4', sub: 'M-Thinker: 변화', short: 'M-Thinker 변화', ax: [3, 4], bh: 200,
  title: 'M-Thinker는 정확도만 보던 RL 보상에\n**언어가 어긋나면 막는 gate를** 걸었습니다',
  why: 'reasoning 모델은 비영어 입력에도 영어나 엉뚱한 언어로 사고합니다. R1-Distill-Qwen-7B의 학습 언어 평균은 언어 일치(LC) 8.32 · 정확도 58.58이고, 프롬프트로 강제하면 20.48 · 53.96, 담화 표지 DIT(학습 없음)는 46.43 · 41.38로 정확도를 잃습니다. 정확도 보상만 쓴 RL은 LC가 0.00입니다. 선행의 soft 언어 보상(Park 2025 등)은 제약이 약합니다(출처: 외부)',
  key: '모델 자신의 영어 추론 경로를 teacher로 삼아 목표 언어 사고가 그 경로와 얼마나 맞는지(CTA)를 보상하고, 언어가 어긋나면 보상을 -1로 막으면(hard LC gate) 언어 일치와 정확도를 함께 올린다고 봤습니다',
  head: '언어를 지키게 하면서 정확도를 잃지 않으려면?',
  left: ['원천: 번역 RL 문항 (Light-R1-SFTData 번역)', ln(22, 60, 640, 20, '<b>문제</b>: "민지는 2만 원으로 …"', 'b5') + ln(22, 108, 640, 20, '<b>rollout</b>: "3 × 1,500 = 4,500, so …" 영어로 사고', 'b5')
    + ln(22, 164, 640, 20, '정답이면 언어가 틀려도 보상을 받음', 'b8 am')],
  op: 'LC gate + 정확도 + CTA 보상', metric: '둘 다 만족, 같은 1.5B', B: [8.08, '8.08 (LC · CTA 제거)'], A: [36.88, '36.88 (전체 보상)'], keep: '같은 1.5B cold-start 모델 · RL 데이터 · MMATH 평가',
  right: ['M-Thinker 보상', ln(22, 52, 660, 18, '<b>LC gate</b>: 사고 · 답이 한국어가 아니면 보상 -1', 'b5') + ln(22, 96, 660, 18, '<b>정확도</b>: 15,500원이면 가점', 'b5')
    + ln(22, 140, 660, 18, '<b>CTA</b>: 한국어 사고가 자기 영어 사고 경로와 맞는지 judge가 채점', 'b5') + ln(22, 184, 660, 19, '언어를 지킨 rollout끼리만 정확도를 겨룸', 'b8 g')],
  foot: foot(pp('mth') + ' Abstract · §1 · §3.3 Eq. 8 · §4.3 · Table 1. 문항은 설명용 예시. 막대는 Table 3의 "둘 다 만족"(MMATH 전체 평균)이고 0에서 시작.') });
{
  const tb = mtab([['보상 구성 (1.5B)', 'LC', '정확도', '둘 다 만족'], ['전체 (LC gate + CTA)', '91.83', '39.90', '36.88'], ['CTA 제거', '95.80', '35.78', '34.43'], ['LC 제거', '17.80', '50.52', '9.33'], ['둘 다 제거', '15.48', '50.04', '8.08']], [0, 360, 540, 720], 900, (i, j) => i === 1 && j === 3);
  slides.push({ part: 'p4', sub: 'M-Thinker: 구축', short: 'M-Thinker 구축', ax: [3, 4],
    title: '정확도와 언어 일치가 맞교환돼 보상을 바꾸자\nLC 보상을 빼면 **36.88이 9.33으로** 떨어집니다',
    cues: [],
    foot: foot(pp('mth') + ' §4.1 · Table 1 · Table 3 · App. C.3 · Limitations. MMATH 전체 평균.'),
    body: flowCard([['Light-R1-SFTData 약 76K', 'DeepSeek-V3로 일 · 한 · 프 · 포 · 태 번역'], ['cold-start SFT 약 20K', ''], ['GRPO: LC gate + CTA 보상', '반복마다 언어당 3K · 2회', 1], ['MMATH로 평가', '학습 언어 5개 + 미학습 언어']])
      + proof(800, '④ 통제 비교: 같은 1.5B cold-start 모델 · 데이터, 보상만 바꿈', sv(40, 70, 920, 260, tb)
        + inner(40, 316, 920, 18, '7B Iter-2 정확도는 63.66으로 원 모델 58.58보다 높지만, 4B는 71.56으로 원 모델 77.48보다 낮습니다', 'b5 m'))
      + tail5(768, 172, '한계 절은 5개 언어(언어당 3K) · RL 반복 2회 · 1.5B~7B 모델, langdetect만 쓴 언어 판별, judge가 이해하지 못하는 극저자원 언어에서 CTA 보상을 믿기 어렵다는 점을 적습니다. 원문 구성에서 보이는 한계는 수학만 다루고, 1.5B는 학습하지 않은 언어의 LC가 80% 안팎이라는 점입니다',
        'RL 단계에서는 언어가 틀리면 보상을 막는 gate로 응답 언어를 고정합니다. 수학 밖 과제에서의 효과는 따로 확인합니다') });
}
chg({ part: 'p4', sub: 'KORMo: 변화', short: 'KORMo 변화', ax: [0, 3], bh: 190,
  title: 'KORMo는 영어 질의의 영어 사고를\n**한국어 사고 trace로 바꿔 공개했습니다**',
  why: '원문은 앞 데이터의 한계를 밝히지 않습니다. 실제 동기는 open-weight 모델이 데이터 · 전처리 · 코드 · 학습 로그를 공개하지 않고, 완전 공개 모델 개발이 영어에 쏠렸다는 점입니다(출처: 외부). post-training 쪽에서는 공개된 대규모 한국어 reasoning 데이터가 없습니다',
  key: 'SFT 데이터를 새로 만들지 않고 앞 단계에서 합성한 한국어 reasoning과 공개 데이터를 섞어 거르며, 한국어 IF는 번역 질의에 사고 구간 앞 언어 신호 토큰을 넣어 한국어로만 사고하게 한다고 봤습니다',
  head: '공개된 한국어 reasoning SFT 데이터를 만들려면?',
  left: ['원천: 영어 질의 (Nemotron-Post-Training)', ln(22, 60, 640, 20, '<b>질의</b>: "Tom has $20. He buys …" (영어)', 'b5') + ln(22, 108, 640, 20, '<b>응답</b>: 영어 사고 + 영어 답', 'b5')
    + ln(22, 176, 640, 20, '한국어 사고 데이터가 공개된 곳이 없음', 'b8 am')],
  op: '한국어 trace 생성 · 언어 신호 토큰',
  right: ['KORMo SFT 샘플', ln(22, 52, 660, 18, '<b>Ko-Reasoning</b>: 영어 질의 그대로 + Qwen3-235B가 쓴 한국어 사고 · 답', 'b5') + ln(22, 116, 660, 18, '<b>IF</b>: 번역 질의 + [언어 신호 토큰] 뒤 한국어로만 사고', 'b5')
    + ln(22, 184, 660, 19, '구성 · 토큰 수 · 생성 모델을 표로 공개', 'b8 g')],
  foot: foot(pp('kor') + ' §1 · §4.1 · §5 · §6.1. 질의는 설명용 예시.') });
{
  const bars = vbars([['KORMo-10B', 8.61, NEW, '8.61', 'g'], ['Qwen3-8B', 8.50, 'var(--soft2)', '8.50'], ['Gemma3-12B', 8.56, 'var(--soft2)', '8.56']], 8, 300, 80, 290, 170, 230);
  slides.push({ part: 'p4', sub: 'KORMo: 구축', short: 'KORMo 구축', ax: [0, 3],
    title: '공개 한국어 reasoning 데이터가 없어 만들자\n**통제 비교는 없고** SFT 모델 평균은 8.61입니다',
    cues: [],
    foot: foot(pp('kor') + ' §6.1 Table 19 · §6.2 · §7 Table 22. MT-Bench · KO-MT-Bench · LogicKor를 GPT-4o가 채점한 평균, non-reasoning mode. 세로축은 8에서 자름.'),
    body: flowCard([['Ko-Reasoning 3,377.7M 토큰', 'Qwen3-235B-A22B · 영어 질의 + 한국어 trace', 1], ['공개 데이터 혼합', 'SmolTalk2 · Nemotron-Post-Training v1'], ['필터 세 단계', 'uuid 중복 · 정오 1:1 · 16,384토큰 초과 제거'], ['Base 6.49B + IF 1.53B = 8.02B 토큰', '', 1]])
      + proof(800, '④ 통제 비교 없음: SFT만 마친 모델의 headline', sv(40, 60, 920, 260, bars)
        + inner(40, 340, 920, 18, '한국어 사고 대 영어 사고, 번역 데이터 유무, 신호 토큰 유무를 바꾼 비교는 없습니다', 'b5 m'))
      + tail5(768, 172, '본문은 preference 데이터(APO · ORPO)를 GPU 제약으로 만들기만 하고 학습하지 않았고, reasoning mode는 평가하지 않았으며, KoBALT에서 약해 추가 post-training이 필요하다고 적습니다. 원문 구성에서 보이는 한계는 한국어 사고 데이터의 번역 충실도나 사고 품질을 따로 검증하지 않았다는 점입니다',
        'KORMo 데이터는 공개 한국어 SFT의 출발점으로 쓰고, 한국어 사고가 영어 사고보다 나은지는 직접 비교해 확인합니다', NOLIM) });
}
chg({ part: 'p4', sub: 'ReasonXL: 변화', short: 'ReasonXL 변화', ax: [3, 1], bh: 190,
  title: 'ReasonXL은 영어 reasoning SFT를\n**5개 언어 병렬 trace로** 통째로 옮겼습니다',
  why: '모델은 비영어 문제에서도 영어로 사고하고, 프롬프트로 사고 언어를 강제하면 정확도를 잃습니다(Qi et al. 2025 등, 출처: 외부). 기존 코퍼스는 영어 위주이거나 작거나 중간 trace가 없습니다. 원문의 기준선에서 SmolLM3-3B와 OpenThinker3-7B는 4개 목표 언어 모두 목표 언어 사고 비율이 0%입니다',
  key: '충분히 크고 언어 사이에 위치 정렬된 병렬 reasoning 코퍼스로 SFT하면 사고 언어를 옮길 수 있고, 이어서 RLVR로 잃은 정확도를 되찾으면 고품질 추론에 영어가 꼭 필요하지 않다고 봤습니다',
  head: '사고 언어를 통째로 옮길 만큼 큰 데이터를 만들려면?',
  left: ['원천: 영어 reasoning SFT (Nemotron-Cascade · Dolci-Think 등)', ln(22, 60, 640, 20, '<b>문제 · 사고 · 답</b>: 모두 영어', 'b5') + ln(22, 108, 640, 20, '<b>독일어 문제</b>에도 영어로 사고', 'b5')
    + ln(22, 176, 640, 20, '목표 언어로 사고한 trace가 없음', 'b8 am')],
  op: 'Qwen3-32B로 위치 정렬 번역',
  right: ['ReasonXL 샘플', ln(22, 52, 660, 18, '<b>같은 문제</b>를 영 · 독 · 프 · 이 · 스 5개 언어로', 'b5') + ln(22, 96, 660, 18, '<b>프롬프트 · 사고 · 최종 답</b>을 위치까지 맞춰 번역', 'b5')
    + ln(22, 140, 660, 18, '<b>학습</b>: SFT 뒤 Dr.GRPO로 정확도 회복', 'b5') + ln(22, 184, 660, 19, '언어마다 같은 내용의 병렬 trace', 'b8 g')],
  foot: foot(pp('rxl') + ' Abstract · §2 · §3 · §4.2.') });
{
  const tb = mtab([['언어 (6개 벤치 평균)', 'SmolLM3-3B', 'OpenThinker3-7B'], ['독일어', '63.5 → 55.8 → 63.7', '59.9 → 42.6 → 60.7'], ['이탈리아어', '64.9 → 64.6 → 70.2', '63.3 → 44.2 → 64.7'], ['스페인어', '66.0 → 62.5 → 63.0', '69.9 → 51.7 → 57.6'], ['프랑스어', '64.5 → 60.9 → 61.8', '67.9 → 45.4 → 58.7']], [0, 300, 620], 900, (i, j) => i <= 2 && i > 0 && j > 0);
  slides.push({ part: 'p4', sub: 'ReasonXL: 구축', short: 'ReasonXL 구축', ax: [3, 1],
    title: '영어로만 사고해 trace를 통째로 번역하자\nRL 뒤 **독일어 · 이탈리아어는 원 모델 이상**입니다',
    cues: [],
    foot: foot(pp('rxl') + ' §3 · Table 1 · §4.2 Table 2 · Table 6 · Limitations. 각 칸은 원 모델(영어 사고) → +SFT → +SFT+Dr.GRPO.'),
    body: flowCard([['영어 reasoning SFT 6종', ''], ['Qwen3-32B로 4개 언어 번역', '필터 통과 76.6~77.2% (영어 원본 97.2%)'], ['언어당 2,538,450건', '5개 언어 합계 53.85B 토큰', 1], ['SFT → Dr.GRPO', 'GRPO 뒤 목표 언어 사고 100%', 1]])
      + proof(800, '④ 비교: 같은 backbone, 원 모델 → +SFT → +GRPO', sv(40, 70, 920, 260, tb)
        + inner(40, 326, 920, 18, '같은 데이터로 영어 사고를 학습한 조건이 없어, 목표 언어 사고와 영어 사고의 통제 비교는 없습니다', 'b5 m'))
      + tail5(768, 172, '한계 절은 3B · 7B 두 모델과 유형론적으로 가까운 유럽 5개 언어에 한정되고, 번역을 사람이 검증하지 않아 translationese가 남을 수 있으며, 스페인어 · 프랑스어는 격차가 남는다고 적습니다. 원문 구성에서 보이는 한계는 원 모델과만 비교해 사고 언어 효과를 분리하지 못한다는 점입니다',
        '목표 언어 사고는 대규모 병렬 SFT로 옮기고 RLVR로 정확도를 되찾습니다. SFT만으로는 정확도가 떨어집니다') });
}

/* ---------- PART 5 혼합 recipe ---------- */
mapSlide(PMAPCFG, 'p5', 5, '혼합 recipe 갈래는 언어 구성을\n**영어 · 번역 seed · 비추론 혼합으로** 바꿨습니다', '혼합 recipe 지도');
chg({ part: 'p5', sub: 'Bridges: 변화', short: 'Bridges 변화', ax: [1, 3], bh: 220,
  title: 'Bridges는 언어별 reasoning 데이터를\n**영어 · 번역 seed · 비추론 혼합으로** 바꿨습니다',
  why: '공개 reasoning 데이터는 거의 영어이고 언어마다 reasoning 시스템을 따로 학습하기는 비현실적입니다. Long CoT는 언어마다 따로 학습해 혼합을 보지 않았고, M-Thinker-7B는 수학 RL만 해 open-ended MIST에서 30으로 무너지며 낮은 자원 tier에서 L2 비율이 99.6% → 71.6%로 떨어집니다. Yi-Sang의 혼합 trace는 단일 언어 사용자가 끝까지 읽지 못한다는 기준은 Bridges가 새로 세웠습니다',
  key: '사고 능력은 많은 영어 reasoning(ER)에서, 사고 언어는 적은 번역 reasoning seed(MR)와 값싼 다국어 non-reasoning 데이터(NR)에서 배우므로, 셋을 배치 단위로 섞으면 reasoning 감독이 없는 언어까지 목표 언어 사고가 일반화된다고 봤습니다',
  head: '언어마다 reasoning 데이터를 만들지 않고 목표 언어로 사고하게 하려면?',
  left: ['원천: 언어별 reasoning 데이터 (Long CoT · M-Thinker 방식)', ln(22, 60, 640, 20, '<b>언어마다</b> 번역 trace를 만들어 따로 학습', 'b5') + ln(22, 108, 640, 20, '<b>한국어 · 일본어 · …</b> 언어 수만큼 반복', 'b5')
    + ln(22, 164, 640, 20, '언어 수만큼 reasoning 감독이 필요', 'b8 am')],
  op: 'ER + 희소 MR + NR을 배치로 혼합',
  right: ['L2-Thinker 혼합 배치', ln(22, 52, 660, 18, '<b>ER</b>: 영어 문제 · 영어 사고 (대량)', 'b5') + ln(22, 96, 660, 18, '<b>MR</b>: "민지는 2만 원으로 …" · 한국어 사고 (소량 seed)', 'b5')
    + ln(22, 140, 660, 18, '<b>NR</b>: 스와힐리어 일반 지시 · 빈 사고 블록', 'b5') + ln(22, 184, 660, 19, 'reasoning 감독 없는 언어도 목표 언어로 사고', 'b8 g')],
  foot: foot(pp('brg') + ' Abstract · §1 · §2.1 · §4.2 · §4.4 · §6.1 · §6.3 · §7. 샘플은 설명용 예시.') });
{
  const mini = (vals, base, k, hi) => vbars(vals.map((v, i) => [v[0], v[1], i === hi ? BLUE : 'var(--soft2)', String(v[1]) + (v[2] || ''), i === hi ? 'blue' : 'ink']), base, k, 30, 120, 80, 200);
  const C = [['커버리지 (MR 언어 수)', mini([['1개', 14], ['2개', 35], ['10개', 60]], 0, 2.6, 2), '감독 없는 언어 MGSM L2 비율'],
    ['NR 비율 (MR 10% 고정)', mini([['NR 0%', 46, '%'], ['NR 10%', 89, '%']], 0, 1.8, 1), '감독 없는 언어 L2 · 정확도 49 → 67%'],
    ['pillar 누적', mini([['ER만', 12.8, '%'], ['ER + MR', 86.1, '%']], 0, 1.8, 1), 'L2 비율 · ER만이면 정확도 36.7%'],
    ['혼합 대 병합', mini([['병합', 59], ['혼합', 99]], 0, 1.6, 1), '학습 언어 L2 비율 (세 벤치 중 첫째)']];
  slides.push({ part: 'p5', sub: 'Bridges: 혼합 비교', short: 'Bridges 비교', ax: [1, 3],
    title: '혼합을 바꿔 보니 언어 커버리지와\n**비추론 데이터 비율이 목표 언어 사고를** 정했습니다',
    cues: [],
    foot: foot(pp('brg') + ' §5.1 Fig. 6 · §5.2 · §5.5 Fig. 9 · App. G.1. 혼합 대 병합의 나머지 두 벤치: 혼합 95 · 100, 병합 17 · 49.'),
    body: C.map((c, i) => cardS({ x: 120 + i * 425, y: 352, w: 405, h: 420, d: .2 + i * .1, head: c[0] }, sv(20, 70, 365, 270, c[1]) + inner(24, 350, 357, 18, c[2], 'b5 m'))).join('')
      + cardS({ x: 120, y: 792, w: 1680, h: 148, d: .6, cls: 'gl', head: '그래서' },
        inner(40, 74, 1600, 20, '목표 언어 사고를 넓히려면 번역 reasoning seed를 여러 언어에 조금씩 두고, 다국어 non-reasoning을 <b class="g">20~30%</b> 섞으며, 영어 reasoning은 충분히 둡니다. 섞은 데이터로 한 번에 학습하고 따로 학습한 모델을 병합하지 않습니다', 'b5')) });
}
slides.push({ part: 'p5', sub: 'Bridges: 구축', short: 'Bridges 구축', ax: [1, 3],
  title: '언어마다 reasoning 감독이 비현실적이라 섞자\nEn-Thinker보다 **대부분 2~3점 이내로** 낮습니다',
  cues: [],
  foot: foot(pp('brg') + ' §3.3 · §3.4 · §4.2 Table 1 · §8 · Table 3(MR 286,388건). 비교 장의 통제 실험은 10개 언어 · 언어당 5K 상한으로 설정이 다름.'),
  body: flowCard([['ER 약 1.7M', '영어 reasoning'], ['MR 286k', '최종 모델 · 44개 언어 번역 reasoning seed', 1], ['NR 약 4.9M', '빈 사고 블록 · Aya Collection 등', 1], ['Tiny Aya Base 3.35B · 32K로 SFT', 'RL 없음']])
    + proof(800, '④ 통제 비교: 같은 base · 데이터, 영어 trace만 쓴 En-Thinker 대비',
      stat(40, 86, 920, '6개 중 5개 과제', '비영어 정확도 하락이 2~3점 이내', true)
      + stat(40, 214, 920, 'PolyMath 18.6 → 11.1', '하락이 큰 유일한 과제 (원문은 RL 단계가 없어서라고 봄)')
      + inner(40, 326, 920, 18, '목표 언어 사고는 얻었지만 정확도는 영어 사고보다 같거나 낮습니다', 'b5 m'))
    + tail5(768, 172, '한계 절은 번역 trace에 기대어 사고 스타일과 문제 분해가 영어 틀에 묶이고, 언어 준수만 쟀으며, "Think in the same language as the prompt" 트리거가 없으면 영어로 돌아갈 수 있다고 적습니다. 원문 구성에서 보이는 한계는 MR 양 자체를 바꾼 ablation이 없고 NR 공개 표기가 없다는 점입니다',
      '새 언어를 지원할 때는 그 언어의 reasoning 데이터보다 다국어 non-reasoning 데이터를 먼저 섞고, 정확도는 RL로 보강합니다') });
myth({ part: 'p5', sub: 'Bridges: 통념 반례', short: 'Bridges 반례', w: 860, gap: 116,
  title: '통념: 언어마다 reasoning 데이터가 있어야 합니다 →\nBridges: **감독 없는 언어도 46%가 89%로** 올랐습니다',
  head: '④ 같은 Tiny Aya 3.35B, NR 비율만 0% → 10%',
  fig: vbars([['L2 비율 · NR 0%', 46, 'var(--soft2)', '46%'], ['L2 비율 · NR 10%', 89, NEW, '89%', 'g'], ['정확도 · NR 0%', 49, 'var(--soft2)', '49%'], ['정확도 · NR 10%', 67, NEW, '67%', 'g']], 0, 2.9, 20, 195, 150, 290),
  so: '새 언어로 사고하게 하려면 그 언어의 reasoning 데이터보다 non-reasoning 지시 데이터를 먼저 섞습니다',
  notes: ['<b>통념</b>: 원문은 원어 reasoning trace가 드물어 언어마다 reasoning 시스템을 따로 학습하기 비현실적이라는 상황에서 출발해(§2.1) "모든 목표 언어에 reasoning 감독이 필요하지 않다"고 결론 냅니다',
    '<b>단서 1</b>: 미학습 언어도 NR 데이터로는 학습했습니다. "언어를 안 본 것"이 아니라 "reasoning 감독만 없는 것"입니다(§3.4)',
    '<b>단서 2</b>: 영어 reasoning만으로는 L2 비율이 12.8%라 번역 MR seed가 반드시 필요하고, MR 양 자체를 바꾼 ablation은 없습니다',
    '<b>단서 3</b>: 평가 프롬프트에 사고 언어 트리거를 붙였고, MGSM 감독 없는 언어 기준입니다(§8)'],
  foot: foot(pp('brg') + ' Abstract · §2.1 · §3.4 · §5.2 · §5.5 · §8. MR 10% 고정.') });

/* ---------- PART 6 정리 ---------- */
{
  const H = ['데이터', '연도', '갈래', '깊게 판 축', '원천', '규모'];
  const cols = [230, 80, 190, 190, 560, 390];
  const A = [H, ['Pinch', '2024', '번역 대 원어 SFT', '커버리지', 'LIMA + OpenAssistant를 Google Translate로 12개 언어', '4,640건 중 다국어 40건'],
    ['Aya Dataset', '2024', '번역 대 원어 SFT', '출처 · 커버리지', '119개국 2,997명이 원어 작성 · 재주석', '204,114건 · 65개 언어'],
    ['UPDESH', '2025', '번역 대 원어 SFT', '출처 · 문화', '영어 reasoning 번역 + 인도 언어 Wikipedia 근거 생성', '약 950만 건 · 13개 언어'],
    ['RLHF Can Speak', '2024', '합성 신호', '신호 · 커버리지', 'Command R+ 원어 답 대 Command 번역 답', '23개 언어 · 50K~230K'],
    ['Arbitrage', '2024', '합성 신호', 'teacher', 'teacher pool에서 RM 최고 답 선택', '70K 프롬프트 · 7개 언어']];
  slides.push({ part: 'p6', sub: '요약표 ① 번역 대 원어 · 합성 신호', short: '요약 ①', cues: [],
    title: '앞 두 갈래는 출처 · 커버리지 · 문화와\n**teacher · 신호를** 팠습니다',
    foot: foot('Aya Collection(513M건 · 114개 언어)은 Aya Dataset과 함께 공개된 템플릿 · 번역 데이터.'),
    body: table(120, 352, cols, A, 84, 19, (i, j) => j === 3 && i > 0, .2) });
  const Bt = [H, ['Long CoT', '2025', '사고 언어', '사고언어 · 출처', 's1k gold trace를 Gemini-2.0-Flash로 번역', '언어당 1,000건'],
    ['Yi-Sang', '2025', '사고 언어 · 한국어', '사고언어 · 출처', '원어 한국어 프롬프트 + Qwen3-32B 혼합 CoT', 'trace 370만 · HQ 260k'],
    ['M-Thinker', '2025', '사고 언어', '사고언어 · 신호', 'Light-R1 번역 + LC gate · CTA 보상 GRPO', 'SFT 약 20K · RL 언어당 3K × 2'],
    ['KORMo', '2025', '사고 언어 · 한국어', '출처 · 사고언어', '영어 질의 + Qwen3-235B 한국어 trace', 'SFT 8.02B 토큰'],
    ['ReasonXL', '2026', '사고 언어', '사고언어 · 커버리지', '영어 SFT 6종을 Qwen3-32B로 4개 언어 번역', '언어당 2,538,450건 · 53.85B 토큰'],
    ['Bridges', '2026', '혼합 recipe', '커버리지 · 사고언어', '영어 reasoning + 번역 seed + 다국어 비추론', 'ER 1.7M · MR 286k · NR 4.9M']];
  slides.push({ part: 'p6', sub: '요약표 ② 사고 언어 · 혼합', short: '요약 ②', cues: [],
    title: '사고 언어 갈래와 혼합 recipe는\n**사고 언어 축을** 함께 팠습니다',
    foot: foot('ReasonXL 합계는 원문 Table 1 Total 53.85B. Bridges의 ER · NR은 근삿값(원문 "약").'),
    body: table(120, 352, cols, Bt, 78, 19, (i, j) => j === 3 && i > 0, .2) });
}
/* 공개 recipe 채택 현황 */
{
  const COL = ['번역 데이터', '원어 생성 · 선택', 'preference', '언어 일치 보상', '데이터 공개'];
  const M = [['Aya Expanse', [1, 1, 1, 0, 0], 'arbitrage SFT · 2단계 preference · 병합'],
    ['Tiny Aya L2-Thinker', [1, 0, 0, 0, 1], 'ER + 번역 MR + NR 혼합 · MR 공개'],
    ['LuckyStar 111B', [0, 1, 1, 1, 0], '영어 사고 + 한국어 답 SFT · tool RLVR · DPO'],
    ['Nemotron 3 Ultra', [1, 0, 0, 0, 0], 'JSON 전체 번역 · 한국어를 이 방식으로 합성']];
  const cx = (j) => 260 + j * 128;
  let g = COL.map((s, j) => T(cx(j) + 56, 24, s, { z: 16, b: 700, c: 'mute' })).join('') + T(cx(5) + 10, 24, '구성', { a: 'start', z: 16, b: 700, c: 'mute' });
  g += M.map((m, i) => { const y = 44 + i * 96;
    return T(0, y + 36, m[0], { a: 'start', z: 20, b: 800 }) + m[1].map((v, j) => B(cx(j), y + 10, 112, 44, v ? (j === 3 ? BLUE : NEW) : 'var(--soft2)', v ? (j === 3 ? 'var(--bs)' : 'var(--gs)') : 'var(--soft)', 8)
      + (v ? T(cx(j) + 56, y + 38, '사용', { z: 17, b: 700, c: j === 3 ? 'blue' : 'g' }) : '')).join('') + T(cx(5) + 10, y + 38, m[2], { a: 'start', z: 18, b: 600 }); }).join('');
  slides.push({ part: 'p6', sub: '2026년 12월 채택 현황 ① 공개 recipe', short: '채택: 공개 recipe',
    title: '공개 recipe는 번역 데이터를 뼈대로 쓰고\n**목표 언어 답을 고르거나 보상으로** 고정합니다',
    cues: [],
    foot: foot('Aya Expanse, 2024, arXiv:2412.04261 §2 · Tiny Aya, 2026, arXiv:2603.11510 §2.3 · ' + pp('brg') + ' · Think in English, Answer in Korean, 2026, arXiv:2606.31648 · Nemotron 3 Ultra, 2026, arXiv:2606.15007 Multilingual 절. 빈칸 = 원문에서 확인하지 못함.'),
    body: cardS({ x: 120, y: 352, w: 1300, h: 588, d: .2, head: '공개 보고서의 다국어 post-training 데이터' }, sv(30, 84, 1240, 440, g))
      + cardS({ x: 1440, y: 352, w: 360, h: 588, d: .4, cls: 'gl', head: '읽는 법' },
        inner(30, 86, 300, 19, '네 recipe 중 셋이 번역 데이터를 쓰고, 목표 언어 답은 원어 생성 · 선택이나 언어 일치 보상으로 잡습니다', 'b5')
        + inner(30, 300, 300, 19, '<b class="g">그래서</b> 한국어 recipe도 번역 데이터에 원어 답 선택이나 언어 일치 보상을 더하는 형태로 짭니다', 'b5')) });
}
/* 국내 보고서 채택 현황 */
{
  const H = ['보고서', '한국어 데이터 출처', '사고 언어 처리', '언어 일치 보상', '공개'];
  const cols = [250, 640, 360, 240, 150];
  const R = [H, ['HyperCLOVA X THINK', '원문에 출처 구분 없음 · 한국어 합성은 사전학습 쪽', '입력 · 출력 언어 일치 필터', 'Language Reward', '비공개'],
    ['A.X K1', '사내 큐레이션 · 번역 합성 궤적 · 수작업 문항, RL은 Llama-Nemotron과 번역본', '원문에 없음', '없음 (정답 · 형식)', '비공개'],
    ['Solar Open', '한국어 STEM RL 문제는 전부 합성 · Korean Cultural Sensitivity DPO', '원문에 없음', '원문에 없음', '비공개'],
    ['K-EXAONE', 'EXAONE 4.0 생성 파이프라인 + 과기정통부 · NIA · K-DATA 공공 데이터', '원문에 없음', '원문에 없음', '비공개'],
    ['EXAONE 4.0', '원어 신규 작성 + 번역 질의 병행', '언어 불일치 필터 (수학 · 코드)', 'preference 단계 보상', '비공개'],
    ['Mi:dm 2.0', '사내 · 제휴사 · 오픈소스 데이터와 일부 번역', 'reasoning trace를 빼고 답만 SFT', '원문에 없음', '비공개'],
    ['KORMo (대조)', '영어 질의 + 한국어 합성 trace · 번역 IF 질의', '언어 신호 토큰', 'RL 없음', '공개']];
  slides.push({ part: 'p6', sub: '채택 현황 ② 국내 보고서', short: '채택: 국내 보고서', cues: [],
    title: '국내 보고서는 번역 · 합성과 언어 일치 처리를 쓰고\n**한국어 post-training 데이터는 공개하지 않습니다**',
    foot: foot('HyperCLOVA X THINK, 2025, arXiv:2506.22403 §3.1 · §3.2 · A.X K1, 2026, arXiv:2601.09200 §4.1 · §4.2 · §4.4 · Solar Open, 2026, arXiv:2601.07022 §6.2.1 · §6.3.1 · K-EXAONE, 2026, arXiv:2601.01739 §3.3 · EXAONE 4.0, 2025, arXiv:2507.11407 §2.4.1 · §2.4.3 · Mi:dm 2.0, 2026, arXiv:2601.09066 §4.2.1 · §4.3 · §4.3.3.'),
    body: table(120, 352, cols, R, 70, 18, (i, j) => (j === 3 && /Reward|보상/.test(R[i][3])) || (j === 4 && i === 7), .2) });
}
{
  const hb = (y, lab, v, txt, c) => T(0, y + 27, lab, { a: 'start', z: 19, b: 700 }) + '<rect x="260" y="' + y + '" width="' + (520 * v).toFixed(1) + '" height="38" rx="5" style="fill:' + c + '"/>' + '<rect x="260" y="' + y + '" width="520" height="38" rx="5" style="fill:none;stroke:var(--soft2);stroke-width:1.5"/>'
    + T(800, y + 27, txt, { a: 'start', z: 19, b: 800, c: 'g' });
  const g = hb(10, 'Instruct SFT', 828 / 2910, '28.5% (828k / 2.91M)', NEW) + hb(80, 'Reasoning SFT', 1900 / 4600, '41.3% (1,900k / 4.60M)', NEW);
  slides.push({ part: 'p6', sub: '채택 현황 ③ 규모를 밝힌 곳', short: '채택: 규모',
    title: '규모를 밝힌 국내 보고서는 A.X K1 · Solar Open뿐이고\n**공개 데이터는 Yi-Sang · KORMo입니다**',
    cues: [cue('단위', '건수와 토큰으로 단위가 달라 한 축에 놓지 않았습니다. Mi:dm 2.0 · HyperCLOVA X THINK의 구성 비율은 그림에만 있어 넣지 않았습니다')],
    foot: foot('A.X K1, 2026, arXiv:2601.09200 Table 3 한국어 행 합산(비율 = 한국어 / 전체) · Solar Open, 2026, arXiv:2601.07022 §6.2.1 · ' + pp('yis') + ' §5.3 · ' + pp('kor') + ' Table 19.'),
    body: cardS({ x: 120, y: 352, w: 1120, h: 300, d: .2, head: 'A.X K1: SFT 데이터 중 한국어 비중 (비공개)' }, sv(40, 90, 1040, 140, g))
      + cardS({ x: 120, y: 672, w: 1120, h: 268, d: .35, head: 'Solar Open: RL Phase A (비공개)' },
        stat(40, 80, 1040, '약 20만 프롬프트', 'STEM 범주의 약 50%가 한국어 문제이고, 한국어 문제는 데이터가 부족해 전부 합성'))
      + cardS({ x: 1260, y: 352, w: 540, h: 588, d: .45, cls: 'gl', head: '공개 한국어 reasoning 데이터' },
        stat(36, 86, 468, '260k trace', 'Yi-Sang-HQ (원 trace 370만에서 고름)', true) + sep(230)
        + stat(36, 256, 468, '3.38B 토큰', 'KORMo Ko-Reasoning (영어 질의 + 한국어 trace)', true) + sep(400)
        + inner(36, 420, 468, 19, '<b class="g">그래서</b> 한국어 reasoning SFT를 공개 데이터로 재현하려면 이 둘에서 시작합니다', 'b5')) });
}
/* 남은 문제: 후보는 ①과 ②만 한 줄씩 */
{
  const cc = (x, w, d, head, p1, p2, st, on) => cardS({ x, y: 532, w, h: 408, d, head, cls: on ? 'gl' : '' },
    inner(30, 76, w - 60, 18, '<b>① 막힌 점</b>: ' + p1, 'b5') + inner(30, 196, w - 60, 18, '<b>② 핵심 통찰</b>: ' + p2, 'b5') + (st ? inner(30, 336, w - 60, 18, st, 'b5 m') : ''));
  slides.push({ part: 'p6', sub: '남은 문제 ① 고정된 근거와 RL 과제', short: '남은 문제: 근거 · RL',
    title: '남은 문제 하나는 고정된 grounding 자원과\n**비영어 RL 과제의 부족입니다**',
    cues: [],
    foot: foot('DataSmith, 2026, arXiv:2612.04691 §1 · Code-Switched Task Synthesis, 2026, arXiv:2610.25399 §2 · Think in English, Answer in Korean, 2026, arXiv:2606.31648.'),
    body: cardS({ x: 120, y: 352, w: 1680, h: 160, d: .15, head: '이어받는 한계' },
        inner(40, 76, 1600, 19, '<b>UPDESH ⑤</b>: Wikipedia에 의존해 기록이 적은 문화가 빠집니다. <b>Yi-Sang · M-Thinker ⑤</b>: Yi-Sang은 RL을 후속 과제로 남겼고 M-Thinker는 번역한 수학 문항만 RL에 씁니다', 'b5'))
      + cc(120, 540, .3, 'DataSmith · 2026-12', 'UPDESH류 grounding은 참고할 자원을 언어 · 주제와 무관하게 미리 고정합니다', 'teacher가 웹 · 언어 지식베이스 · 전문 시스템을 도구로 조사한 뒤 SFT 데이터를 만듭니다', '11개 언어, 저 · 중자원 언어에서 +4.0pp', 1)
      + cc(690, 540, .4, 'Code-Switched RLVR · 2026-10', '검증 가능한 목표 언어 RLVR 과제가 드뭅니다. Yi-Sang의 code-switching은 SFT에 머물렀고, M-Thinker 등 기존 방법은 RLVR용 혼합 언어 데이터 합성을 다루지 않았습니다', '영어 도메인 문단을 자동 검증되는 빈칸 객관식으로 바꾼 뒤 목표 언어 · code-switched 변형으로 재구성합니다', '한국어 의료 · 4개 언어 사이버보안')
      + cc(1260, 540, .5, 'Think in English · 2026-06', '출처: 외부 · 한국어 프롬프트에서도 영어 사고가 AIME 69.3 대 50.9로 높습니다(초기 SFT 실험)', '영어로 사고하고 한국어로 답하는 SFT에 tool use RLVR과 한국어 답 언어 패널티를 더합니다', 'LuckyStar 111B (Cohere · LG CNS)') });
  const tb = mtab([['측정', '영어 사고 대비 목표 언어 사고 격차', '조건'], ['Long CoT', 'AIME 평균 28.8% 하락', '학습 없이 사고 언어만 바꿈 · 32B'], ['Bridges', '6개 중 5개 과제 2~3점 이내', '같은 데이터 En-Thinker 대비'], ['Layer Swap', '언어별 평균 1.9~3.5%', '같은 질문 · 답 · 토큰 예산'], ['GRPO Beyond English', 'seen 언어 1.3~4.1pp', '영어 대 원어 사고 보상']], [0, 300, 900], 1360, (i, j) => j === 1 && i > 1);
  slides.push({ part: 'p6', sub: '남은 문제 ② 영어 사고와의 격차', short: '남은 문제: 격차',
    title: '다른 하나는 영어 사고와의 격차로,\n**수학에서는 줄었지만 뒤집히지 않았습니다**',
    cues: [],
    foot: foot('Rethinking the Multilingual Reasoning Gap with Layer Swap, 2026, arXiv:2605.26735 §2 · Table 1 · GRPO Beyond English, 2026, arXiv:2608.13698 §4.1 · ' + pp('lcot') + ' §4 · ' + pp('brg') + ' §4.2. 행마다 지표 · 모델이 달라 한 축에 놓지 않음.'),
    body: cardS({ x: 120, y: 352, w: 1680, h: 330, d: .15, cls: 'gl', head: '격차의 크기 (수학 정확도 기준)' }, sv(40, 76, 1600, 240, tb))
      + cardS({ x: 120, y: 702, w: 820, h: 238, d: .3, head: 'Layer Swap · 2026-05' },
        inner(30, 76, 760, 18, '<b>① 막힌 점</b>: Long CoT의 격차는 소량 데이터로 잰 값이고, ReasonXL은 원 모델과만 비교해 사고 언어 효과를 분리하지 못합니다', 'b5') + inner(30, 160, 760, 18, '<b>② 핵심 통찰</b>: 같은 질문 · 답과 토큰 예산에서 CoT 언어만 바꿔 격차를 다시 잽니다', 'b5'))
      + cardS({ x: 960, y: 702, w: 840, h: 238, d: .4, head: 'GRPO Beyond English · 2026-08' },
        inner(30, 76, 780, 18, '<b>① 막힌 점</b>: 언어 일치 보상 계열(M-Thinker 등)은 목표 언어로 사고하도록 보상할 때의 손해를 대규모로 재지 않았습니다', 'b5') + inner(30, 160, 780, 18, '<b>② 핵심 통찰</b>: 영어 사고 보상과 원어 사고 보상을 여러 언어 · 모델에서 비교합니다. 벤치마크 평균에서 벵골어 · 텔루구어 · 스와힐리어 격차가 더 큽니다', 'b5')) });
}

/* ---------- 마무리 ---------- */
slides.push({ part: 'end', plain: true, title: '마무리', short: '마무리', cues: [],
  body: el({ cls: 'end-t' }, '끝') });

/* 데이터 장마다 오른쪽 위에 축 띠를 붙인다 */
slides.forEach((sl) => { if (sl.ax) { sl.body += axBand(sl.ax); delete sl.ax; } });

window.DECK = { parts: PARTS, slides };
