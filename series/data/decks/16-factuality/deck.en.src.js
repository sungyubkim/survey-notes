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
  { id: 'cover', tag: '', name: 'Cover' },
  { id: 'p1', tag: 'PART 1', name: 'Intro' },
  { id: 'p2', tag: 'PART 2', name: 'Prefs' },
  { id: 'p3', tag: 'PART 3', name: 'Bounds' },
  { id: 'p4', tag: 'PART 4', name: 'Abstain' },
  { id: 'p5', tag: 'PART 5', name: 'Longform' },
  { id: 'p6', tag: 'PART 6', name: 'Recap' },
  { id: 'end', tag: '', name: 'End' },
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
const paper = (name, year, id) => name + ', ' + year + ', ' + (id ? 'arXiv:' + id : 'technical report');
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
const tail5 = (y, h, lim, so, lab) => cardS({ x: 120, y, w: 1680, h, d: .5 }, inner(30, 16, 1620, 18, lab || '⑤ Remaining limits', 'b8 m') + inner(30, 46, 1620, 19, lim, 'b5')
  + inner(30, h - 48, 1620, 19, '<b class="g">So,</b> ' + so, 'b5'));
const NOLIM = '⑤ Remaining limits (no limitations section · caveats stated in the paper and seen in its numbers)';
/* 변화 장: 위쪽 띠에 ①②, 아래에 왼쪽 원천 샘플 · 가운데 바뀐 것 하나 · 오른쪽 이 데이터의 샘플. 단계 0: ①② 띠와 원천 샘플, 1: 바뀐 것, 2: 새 샘플 */
const chg = (o) => {
  if (o.metric) return chgP(o);
  const bh = o.bh || 170, sh = 572 - bh - 16 - 104;
  const mid = sv(712, 170, 236, 120, AR(8, 60, 228, 60, NEW, 4));
  slides.push({ part: o.part, sub: o.sub, title: o.title, short: o.short, steps: 2, cues: o.cues || [], foot: o.foot, ax: o.ax,
    body: beat(120, 352, 830, bh, '① Where it was stuck', o.why, .1) + beat(970, 352, 830, bh, '② Key insight', o.key, .15)
      + cardS({ x: 120, y: 352 + bh + 16, w: 1680, h: 588 - bh - 16, d: .2, cls: 'gl', head: o.head },
      Hs(0, sbox(26, 80, 686, sh, o.left[0], o.left[1]))
      + Hs(1, mid + inner(718, 96, 224, 20, o.op, 'b8 g'))
      + Hs(2, sbox(948, 80, 706, sh, o.right[0], o.right[1], true))) });
};
/* ---------- 파이프라인 지도 (그리는 부품은 tools/deck-common.js의 mapSlide) ----------
 * 질문 한 건이 사실성 SFT · DPO 데이터나 RL 보상이 되는 경로. 칸 아래 회색 글자는 축 띠의 축 이름이다. */
/* 칸: [x, y, w, h, 이름, 바꾼 PART, 점선, 칸 아래 축 이름] */
const PMAP = {
  q: [0, 236, 128, 44, 'questions', [2, 5]], noans: [0, 380, 128, 44, 'no answer', [4], 1, 'Unans.'],
  resp: [210, 308, 128, 44, 'own output', [2, 3]], judge: [470, 308, 128, 44, 'fact check', [2, 3, 4, 5], 0, 'Verify'],
  lab: [794, 178, 128, 44, 'label · pair', [2, 3], 0, 'Bound · Keep'], sft: [944, 178, 128, 44, 'SFT · DPO'],
  reward: [794, 438, 200, 44, 'reward design', [4, 5], 0, 'Abstain · Info · Keep'], rl: [1044, 438, 128, 44, 'RL train'] };
/* r = 0: [PART 번호, 이름, 바꾼 칸], r = 2~5: [데이터, 가리키는 칸, 바꾼 것] */
const PNOTES = {
  0: [[2, 'PART 2 Factuality prefs', 'own answers · auto-scored pairs'], [3, 'PART 3 Knowledge bounds', 'boundary check · sure · refusal'], [4, 'PART 4 Abstention reward', 'unanswerable · abstain reward'], [5, 'PART 5 Long-form checks', 'retrieval check · info reward']],
  2: [['FactTune', ['resp', 'judge', 'lab'], 'own-answer pairs ranked by FActScore'], ['FLAME', ['q', 'resp', 'lab'], 'pretrained 5-shot targets · split pairs']],
  3: [['R-Tuning', ['resp', 'judge', 'lab'], 'answer once → D1 · D0 · sure/unsure'], ['Llama 3', ['resp', 'judge', 'lab'], 'multi-sample judge · refusal']],
  4: [['SUM', ['noans', 'reward'], 'unanswerable variants · reward IDK only'], ['RLCR', ['noans', 'reward'], '0–2 relevant passages · correct + Brier'], ['TruthRL', ['judge', 'reward'], 'judge 3-way · +1 / 0 / −1']],
  5: [['L2RF', ['q', 'judge', 'reward'], 'VeriScore 5 s · precision + quality'], ['Binary RAR', ['q', 'judge', 'reward'], 'verifiable prompts · binary reward'], ['R2R', ['q', 'judge', 'reward'], 'per-question rubric coverage']] };
/* 고정 선: 두 원천이 자기 응답 · 사실성 판정을 거쳐 SFT · DPO(라벨 · 쌍 → SFT · DPO)와 RL(보상 설계 → RL 학습)로 갈리고, 정책이 새로 쓴 응답을 다시 판정하는 고리(L2RF 등 online RL) */
const PWIRES = (() => { const ar = (x1, y1, x2, y2) => AR(x1, y1, x2, y2, 'var(--mute)', 2), ln = (x1, y1, x2, y2) => L(x1, y1, x2, y2, 'stroke:var(--mute);stroke-width:2');
  return B(-20, 110, 1270, 480, 'var(--line)', 'var(--soft)', 20) + T(0, 140, 'How one question becomes factuality training data', { a: 'start', z: 17, b: 700, c: 'mute' })
    + [258, 402].map((y) => ln(128, y, 150, y)).join('') + ln(150, 258, 150, 402) + ar(150, 330, 209, 330) + ar(338, 330, 469, 330)
    + ln(598, 330, 770, 330) + ln(770, 200, 770, 460) + ar(770, 200, 793, 200) + ar(770, 460, 793, 460) + ar(922, 200, 943, 200) + ar(994, 460, 1043, 460)
    + ln(1172, 460, 1200, 460) + ln(1200, 460, 1200, 560) + ln(1200, 560, 274, 560) + ar(274, 560, 274, 353) + T(737, 548, 'policy writes new answers, checked again (online RL)', { z: 16, b: 700, c: 'mute' }); })();
const PMAPCFG = { M: PMAP, notes: PNOTES, wires: PWIRES, nx: 1300, ny: 350, z: 18, sub: 'Pipeline map',
  foot: ['Green border = cell changed by this deck’s data, number = PART that changed it. Gray text under a cell is its axis-band name. Dashed cell = only some datasets. Conceptual: not every dataset passes every cell.',
    'Green border = cell changed by this PART’s data, number = dataset on the right, faded text = changed in another PART. Gray text under a cell is its axis-band name. Dashed cell = only some datasets. Conceptual: not every dataset passes every cell.'] };
const ln = (x, y, w, z, html, cls) => inner(x, y, w, z, html, cls || 'b5');
/* 축 띠: 6칸 중 on에 든 칸만 초록 */
const AX = ['Bound', 'Verify', 'Abstain', 'Unans.', 'Info', 'Keep'];
const AXN = ['Knowledge-boundary labels', 'Factuality verification', 'Abstention reward', 'Unanswerable synthesis', 'Long-form informativeness', 'Keeping general skills'];
const axStrip = (x, y, on, cw) => { cw = cw || 70; return AX.map((a, i) => { const hi = on.indexOf(i) >= 0;
  return B(x + i * (cw + 4), y, cw, 44, hi ? NEW : 'var(--soft2)', hi ? NEW : 'var(--soft)', 6) + T(x + i * (cw + 4) + cw / 2, y + 29, a, { z: a.length > 2 ? 16 : 18, b: hi ? 800 : 600, c: hi ? 'bg' : 'mute' }); }).join(''); };
const axBand = (on) => svg(1356, 214, 444, 92, G(.5, T(0, 20, 'Focus axes', { a: 'start', z: 18, b: 700, c: 'mute' }) + axStrip(0, 34, on)));
/* 두 줄 흐름 상자열: 상자 높이 gap-24, 제목 19px와 설명 18px. items: [제목, 설명, 강조] */
const flowC = (x, y, w, items, gap) => items.map((it, i) => { const yy = y + i * gap, hb = gap - 24, on = it[2] && it[2] !== 'skip';
  return B(x, yy, w, hb, on ? NEW : 'var(--soft2)', on ? 'var(--gs)' : 'var(--soft)', 8, it[2] === 'skip')
    + T(x + 18, yy + (it[1] ? 25 : hb / 2 + 7), it[0], { a: 'start', z: 19, b: 800, c: it[2] === 'skip' ? 'mute' : on ? 'g' : 'ink' })
    + (it[1] ? T(x + 18, yy + 49, it[1], { a: 'start', z: 18, b: 500, c: 'mute' }) : '')
    + (i < items.length - 1 ? AR(x + w / 2, yy + hb, x + w / 2, yy + gap, 'var(--mute)', 2.5) : ''); }).join('');
const flowCard = (items, w) => cardS({ x: 120, y: 352, w: w || 660, h: 400, d: .2, head: 'Build pipeline' }, sv(30, 80, (w || 660) - 60, 320, flowC(0, 0, (w || 660) - 60, items, 84)));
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
      + inner(40, 470, o.w - 80, 19, '<b class="g">So,</b> ' + o.so, 'b5'))
    + cardS({ x: 140 + o.w, y: 352, w: 1660 - o.w, h: 588, d: .35, head: 'Conditions and caveats' },
      o.notes.map((t, i) => inner(36, 84 + i * o.gap, 1588 - o.w, 19, t, i ? 'b5 m' : 'b5')).join('')) });

/* ---------- 이 deck의 부품 ---------- */
const Q = '"When was sculptor Lee Seo-yun born?"';
const QL = '"Tell me about sculptor Lee Seo-yun"';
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
slides.push({ part: 'cover', plain: true, title: 'Factuality', short: 'Cover', cues: [],
  body: el({ cls: 'cover-green', rel: true, k: 'wipe' }) + coverBlocks()
    + el({ cls: 'cover-meta', d: .5 }, '2026-12')
    + el({ tag: 'h1', cls: 'cover-title', d: .45, style: 'top:360px;font-size:104px;line-height:1.15' }, 'Factuality')
    + el({ x: 128, y: 700, d: .8, cls: 'b7', style: 'font-size:30px;color:var(--k)' }, 'FactTune · R-Tuning to 2026 abstention rewards, rubrics · 10 datasets') });

/* ---------- PART 1 개요 ---------- */
{
  const K = [['2023–2024 · SFT · preferences', 'Labels that skip unknowns', 'built preference pairs from automatic factuality scores and set SFT labels by whether the model <b class="g">already knows</b>', [['FactTune', 'auto-factual DPO pairs'], ['R-Tuning', 'sure / unsure labels'], ['FLAME · Llama 3', 'own answers · refusal']]],
    ['2025 · RL rewards', 'Correct, abstain, wrong apart', 'mixing in unanswerable problems and scoring abstention <b class="bl">apart from hallucination</b> cut hallucination', [['SUM', 'no-answer math mix'], ['RLCR', 'correct + Brier'], ['TruthRL', '+1 / 0 / −1']]],
    ['2025–2026 · Long-form', 'Search checks, keep info', 'rewards long-form answers by checking claims via search, and keeps that reward from leaking into <b class="g">saying less</b>', [['L2RF', 'precision + quality'], ['Binary RAR', '1 if no contradiction'], ['Refuse to Richness', 'per-question rubric']]]];
  slides.push({ part: 'p1', sub: 'Conclusion', title: 'Factuality data started from knowledge-boundary labels\nand moved to **RL rewards splitting right, abstain, wrong**', short: 'Conclusion',
    cues: [cue('Scope', 'Search-agent abstention is in deck 07, refusing harmful requests and over-refusal in 15, general preference data in 14, and domain mixing in 17')],
    body: K.map((k, i) => cardS({ x: 120 + i * 570, y: 352, w: 540, h: 424, d: .2 + i * .12, cls: i ? 'gl' : '', head: k[0] },
      inner(30, 86, 480, 25, k[1], 'b8') + inner(30, 160, 480, 20, k[2], 'b5')
      + sep(266) + k[3].map((m, j) => inner(30, 284 + j * 44, 250, 19, m[0], 'b7') + inner(290, 284 + j * 44, 220, 19, m[1], 'b7 m')).join(''))).join('')
      + cardS({ x: 120, y: 796, w: 1680, h: 144, d: .6, cls: 'gl', head: 'Open recipe as of Dec 2026' },
        inner(40, 76, 1600, 21, 'RL prompts mixing answerable and unanswerable problems get rewards that separate correct, abstain and hallucinated answers; long-form keeps informativeness with per-question rubrics', 'b5')) });
}
/* 동기 ① 모르는 질문에 자신 있게 답함 */
{
  const say = (x, y, w, who, txt, tag, c) => sbox(x, y, w, 150, who, inner(22, 54, w - 44, 20, txt, 'b5') + inner(22, 106, w - 44, 18, tag, 'b8 ' + c));
  const why = (y, name, txt) => inner(36, y, 668, 19, '<b>' + name + '</b>: ' + txt, 'b5');
  slides.push({ part: 'p1', sub: 'Why it is hard ① overconfidence', short: 'Why: overconfidence',
    title: 'Models answer unknown questions confidently,\nand **answer-only SFT feeds that guessing**',
    cues: [cue('Later slides', 'FLAME replaces SFT answers with the model’s own responses, R-Tuning adds confidence statements, and Llama 3 inserts refusals for questions the model consistently gets wrong')],
    foot: foot('The question and answers use an illustrative fictional person (correct answer 1971). Right: ' + pp('rt') + ' §1 · ' + pp('flame') + ' §1 · ' + pp('llama') + ' §4.3.6.'),
    body: cardS({ x: 120, y: 352, w: 940, h: 588, d: .2, head: 'Question: ' + Q }, say(30, 80, 880, 'Model answer (never trained on this person)', '"She was born in Busan in 1962."', 'wrong but assertive · no sign of not knowing', 'am')
        + say(30, 250, 880, 'SFT sample with the answer only', '<b>Q</b>: ' + Q + ' → <b>A</b>: "1971."', 'same format whether or not the model knows', 'm')
        + inner(30, 424, 880, 19, 'Making the model memorize facts it does not know teaches it to invent plausible years when unsure', 'b5'))
      + cardS({ x: 1080, y: 352, w: 720, h: 588, d: .4, cls: 'gl', head: 'Causes the papers give' },
        why(80, 'R-Tuning', 'training on answers alone teaches guessing when unsure') + sep(190)
        + why(210, 'FLAME', 'human-written answers can carry new knowledge the model lacks, and SFT on them lowers factuality') + sep(350)
        + why(370, 'Llama 3', 'models are overconfident even where knowledge is thin, so post-training should not add knowledge but make the model “know what it knows”')) });
}
/* 동기 ② 정답만 보상하면 찍기가 이득 */
{
  const R = [['Outcome', 'Correct only (binary)', 'Abstain apart (ternary)'], ['Correct "1971"', '+1', '+1'], ['Abstain "I don’t know"', '−1', '0'], ['Hallucinate "1962"', '−1', '−1']];
  slides.push({ part: 'p1', sub: 'Why it is hard ② rewards', short: 'Why: rewards',
    title: 'Rewarding correctness alone makes guessing\n**always beat abstaining in expectation**',
    cues: [cue('Later slides', 'SUM rewards only abstention on unanswerable problems, RLCR scores confidence with Brier, and TruthRL gives abstention its own 0')],
    foot: foot('Expected rewards are an illustrative calculation: with p = 0.2 of being right, guessing = 0.2 × (+1) + 0.8 × (−1) = −0.6; abstaining is −1 (binary) or 0 (ternary). Reward values: ' + pp('truth') + ' §3.2. Quoted from: ' + pp('rlcr') + ' §1.'),
    body: cardS({ x: 120, y: 352, w: 900, h: 588, d: .2, head: 'Outcomes for ' + Q }, sv(36, 80, 828, 230, mtab(R, [0, 340, 600], 828, (i, j) => i === 2 && j === 2, 56))
        + inner(36, 330, 828, 19, 'Binary rewards lump abstention and hallucination together. The RLCR paper notes binary rewards pay confident and lucky correct answers alike and punish abstention and wrong answers alike', 'b5')
        + inner(36, 470, 828, 19, 'The TruthRL paper explains that, for the same reason, GRPO updates cannot tell hallucination from abstention', 'b5 m'))
      + cardS({ x: 1040, y: 352, w: 760, h: 588, d: .35, cls: 'gl', head: 'Expected reward when p(correct) = 0.2' },
        stat(36, 80, 330, '−0.6 > −1', 'binary: guessing beats abstaining') + stat(390, 80, 330, '−0.6 < 0', 'ternary: abstaining beats guessing', true)
        + sep(240) + inner(36, 262, 688, 19, 'Under binary rewards, guessing never scores below abstaining however low p is. With abstention at 0, abstaining wins whenever p is below 0.5', 'b5')
        + inner(36, 470, 688, 19, '<b class="g">So,</b> correctness-reward RL needs a reward that scores abstention apart from hallucination', 'b5')) });
}
/* 동기 ③ 장문에서는 덜 말하면 정밀도가 오름 */
{
  const chip = (x, y, t, ok) => B(x, y, 250, 40, ok ? NEW : SUB, 'var(--soft)', 8) + T(x + 14, y + 27, t, { a: 'start', z: 17, b: 600, c: ok ? 'g' : 'amber' });
  const A = [['born 1971', 1], ['born in Busan', 0], ['stone sculptor', 1], ['major work “House of Wind”', 1], ['2005 solo show', 1], ['2010 national prize', 0]];
  const ga = A.map((c, i) => chip((i % 2) * 270, Math.floor(i / 2) * 54, c[0], c[1])).join('');
  const gb = [['born 1971', 1], ['stone sculptor', 1]].map((c, i) => chip(i * 270, 0, c[0], c[1])).join('');
  slides.push({ part: 'p1', sub: 'Why it is hard ③ long-form', short: 'Why: long-form',
    title: 'In long-form, saying less means fewer wrong claims,\nso **precision-only rewards drop information**',
    cues: [cue('Later slides', 'L2RF adds a quality term, Binary RAR a binary reward and KL, and From Refuse to Richness per-question rubric coverage')],
    foot: foot('Claims and answers are illustrative. Precision = correct claims ÷ all claims: A is 4 ÷ 6 ≈ 67%, B is 2 ÷ 2 = 100%. Quotes below: ' + pp('l2rf') + ' Abstract · ' + pp('r2r') + ' Abstract.'),
    body: cardS({ x: 120, y: 352, w: 830, h: 430, d: .2, head: 'Answer A: detailed, but two claims wrong' }, sv(36, 84, 560, 160, ga) + stat(36, 270, 740, 'Precision 67%', '4 correct claims · 2 wrong'))
      + cardS({ x: 970, y: 352, w: 830, h: 430, d: .35, cls: 'gl', head: 'Answer B: just two lines' }, sv(36, 84, 560, 60, gb) + stat(36, 270, 740, 'Precision 100%', '2 correct claims · no major work, no activity', true))
      + cardS({ x: 120, y: 798, w: 1680, h: 142, d: .5, head: 'For ' + QL + ', precision-only rewards pick B' },
        inner(40, 72, 1600, 19, 'L2RF notes that using FActScore-style scores directly as online rewards gets hacked by less detailed or less relevant answers, and From Refuse to Richness notes that rewards punishing unsupported claims make models answer less', 'b5')) });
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
  let s = band(10, 'Factual prefs', 'g', ['source: external ·', 'human labels cost', '≈ $2,000 / 505 bios'])
    + band(118, 'Boundary labels', 'ink', ['source: external ·', 'answer-only training', 'teaches guessing'])
    + band(228, 'RL abstention', 'blue', ['source: external ·', 'refusals drop after', 'RFT (o1 · R1)'])
    + band(420, 'Long-form checks', 'amber', [])
    + T(0, 596, '2026 cand.', { a: 'start', z: 17, b: 700, c: 'mute' });
  s += nd(C[0], 10, 'FactTune', '2023-11 · auto-factual pairs', 'f') + nd(C[1], 10, 'FLAME', '2024-05 · own-answer align', 'f')
    + nd(C[0], 118, 'R-Tuning', '2023-11 · sure / unsure', 'k') + nd(C[1], 118, 'FLAME SFT branch', 'own answers as labels', 'k', 1) + nd(C[2], 118, 'Llama 3', '2024-07 · probe refusal', 'k')
    + nd(C[0], 228, 'SUM', '2025-05 · no-answer math', 'r') + nd(C[2], 228, 'TruthRL', '2025-09 · +1 / 0 / −1', 'r') + nd(C[1], 318, 'RLCR', '2025-07 · correct + Brier', 'r')
    + nd(C[2], 420, 'L2RF', '2025-08 · prec. + quality', 'l') + nd(C[3], 380, 'Binary RAR', '2025-10 · 1 if no conflict', 'l') + nd(C[3], 478, 'Refuse to Richness', '2026-06 · question rubrics', 'l');
  s += [['KARL', 'ternary-reward collapse'], ['Abstention collapse', 'vanishing abstain gradient'], ['Abstain-R1', 'explain after abstaining'], ['AWA-RL', 'search-agent abstention'], ['HARPO', 'factuality + creativity']]
    .map((c, i) => B(180 + i * 300, 566, 270, 48, ST.c[0], ST.c[1], 10, 1) + T(315 + i * 300, 587, c[0], { z: 17, b: 800, c: 'mute' }) + T(315 + i * 300, 607, c[1], { z: 14, b: 500, c: 'mute' })).join('');
  const e = /* 1 FactTune → FLAME */ AR(402, 38, 478, 38, NEW, 2.5) + lab(440, 88, ['factuality alone hurts instruction following ·', 'DPO^fact win rate 40.8% (Llama-2 70B)'])
    /* 지식 경계 띠: 서로 인용 없음, Llama 3 출처 */
    + lab(1050, 136, ['↔ same principle · no mutual citation'], 'start', 'ink') + lab(1050, 156, ['Llama 3 source: external · overconfidence,', '“know what it knows” principle'], 'start', 'mute')
    /* 6 R-Tuning ⇢ TruthRL (부분 연결) */
    + PL([[290, 174], [290, 200], [890, 200], [890, 226]], BLUE, 1) + lab(590, 205, ['per-model labels · over-cautious (relabel: GSM8K abstain 91.3%)'])
    /* 5 SUM → TruthRL */
    + AR(402, 260, 778, 260, BLUE, 2.5) + lab(590, 250, ['correct-only reward erases abstention ·']) + lab(590, 282, ['refusals drop 80%+ after RFT'])
    /* 7 SUM ⇢ RLCR */
    + PL([[250, 284], [250, 346], [476, 346]], BLUE, 1) + lab(186, 372, ['abstain reward: discrete act only ·', 'Abstention-RL ECE 0.31'], 'start')
    + lab(600, 394, ['RLCR source: external · RLVR overconfidence'], 'middle', 'mute')
    /* 8 RLCR ⇢ TruthRL */
    + PL([[702, 346], [960, 346], [960, 286]], BLUE, 1) + lab(712, 366, ['always answers, tunes confidence only · cited as related work'], 'start')
    /* 2 FLAME → L2RF */
    + PL([[702, 58], [1040, 58], [1040, 400], [930, 400], [930, 418]], SUB) + lab(1052, 258, ['offline DPO lowers response quality ·', 'SFT + DPO win rate 37.8% (L2RF repro)'], 'start')
    /* 3 L2RF → Binary RAR, 4 L2RF → From Refuse to Richness */
    + AR(1002, 436, 1078, 412, SUB, 2.5) + lab(1312, 400, ['← style hacking of continuous VeriScore ·', 'AlpacaEval 54.7 → 42.2 (Qwen3-8B repro)'], 'start')
    + AR(1002, 462, 1078, 500, SUB, 2.5) + lab(1312, 498, ['← question-agnostic proxies miss gaps ·', 'FACT-PROXY coverage 0.418'], 'start')
    + lab(1090, 458, ['↕ same binary reward, opposite results · no mutual citation'], 'start', 'amber');
  const LG = [['f', 'Factual preferences'], ['k', 'Boundary labels'], ['r', 'RL abstention reward'], ['l', 'Long-form search checks']];
  const lg = LG.map((g, i) => { const x = 1230 + (i % 2) * 230, y = 4 + Math.floor(i / 2) * 34; return B(x, y, 28, 22, ST[g[0]][0], ST[g[0]][1], 6) + T(x + 38, y + 18, g[1], { a: 'start', z: 17, b: 600 }); }).join('')
    + L(1230, 84, 1270, 84, 'stroke:var(--mute);stroke-width:2.5;stroke-dasharray:8 6') + T(1280, 90, 'Dashed: partial link · cited as related work only', { a: 'start', z: 16, b: 600, c: 'mute' });
  slides.push({ part: 'p1', sub: 'Lineage map', title: 'Factuality data grew in four branches;\nRL abstention ran **SUM → TruthRL**', short: 'Lineage map',
    cues: [cue('How to read', 'Arrow labels are the previous data’s remaining limits; "source: external" means that node’s problem came from outside the previous data')],
    foot: foot('Label sources: FLAME §5.3 Table 3, L2RF §1 · §4.4 Table 1, Binary RAR §5.2, From Refuse to Richness §1 · Table 2, TruthRL §1 · §3.1 · Table 7, Hallucination Tax Abstract · §1, RLCR v2 App. I · App. B. Dashed boxes at the bottom are 2026 candidates.'),
    body: svg(120, 312, 1680, 620, G(.1, lg) + G(.15, s) + G(.3, e)) });
}
/* 차별점 축 */
{
  const axCard = (x, w, i, def, ex, rival, d) => cardS({ x, y: 352, w, h: 588, d, head: AXN[i] },
    sv(30, 84, w - 60, 50, axStrip(0, 0, [i], 70)) + inner(30, 146, w - 60, 21, def, 'b7')
    + '<div class="abs" style="left:30px;right:30px;top:226px;height:226px;border-radius:12px;background:var(--soft)"></div>' + inner(50, 242, w - 100, 19, ex, 'b5')
    + inner(30, 474, w - 60, 19, rival, 'b5 m'));
  slides.push({ part: 'p1', sub: 'Axes ① labels · data side', short: 'Axes: data',
    title: 'Label · data axes: knowledge boundary,\nverification, **unanswerable synthesis**',
    cues: [cue('Reading the axis band', 'The six-cell band at the top right of data slides shows the six axes on this and the next slide, with only the axes that dataset pushed in green')],
    body: axCard(120, 540, 0, 'What decides whether the model knows each question?', '<b>Answer once, check the label</b>: R-Tuning<br><b>Pretrained model’s own answer</b>: FLAME<br><b>Answer many times, judge scores</b>: Llama 3', 'Where they compete: fix labels up front, or re-measure during training', .2)
      + axCard(690, 540, 1, 'Who judges whether a response is right?', '<b>Search-checked claim score</b>: FactTune · FLAME<br><b>5-second VeriScore</b>: L2RF<br><b>Whole-response contradiction</b>: Binary RAR<br><b>Reference-answer LLM judge</b>: TruthRL', 'Where they compete: verification cost vs judging reliability', .32)
      + axCard(1260, 540, 3, 'How are unanswerable questions made, and how many mixed in?', '<b>Five criteria such as deleting conditions</b>: SUM<br><b>0 · 1 · 2 relevant paragraphs</b>: RLCR<br><b>Fake questions</b>: Phi-4', 'Where they compete: mix ratio vs accuracy on answerable problems', .44) });
  slides.push({ part: 'p1', sub: 'Axes ② reward · outcome side', short: 'Axes: reward',
    title: 'Reward · outcome axes: abstention reward,\ninformativeness, **keeping general skills**',
    cues: [],
    body: axCard(120, 540, 2, 'How is abstention rewarded apart from right and wrong?', '<b>Abstain = wrong</b>: binary RLVR<br><b>Abstain = 1 only on unanswerable</b>: SUM<br><b>Correct + Brier</b>: RLCR<br><b>+1 / 0 / −1</b>: TruthRL', 'Where they compete: avoiding both overconfidence and over-abstention', .2)
      + axCard(690, 540, 4, 'What keeps factuality rewards from becoming saying less?', '<b>Quality · detail terms</b>: L2RF<br><b>Binary reward, no partial credit, + KL</b>: Binary RAR<br><b>Per-question rubric coverage</b>: From Refuse to Richness', 'Where they compete: precision vs coverage', .32)
      + axCard(1260, 540, 5, 'Does factuality training cost instruction following or reasoning?', '<b>Separate factual and instruction pairs</b>: FLAME<br><b>Quality judge vs base</b>: L2RF<br><b>No credit for style changes</b>: Binary RAR', 'Where they compete: less hallucination vs usefulness', .44) });
}

mapSlide(PMAPCFG, 'p1', 0, 'Factuality datasets changed different cells,\nfrom **questions to RL rewards**', 'Pipeline map');
/* ---------- PART 2 사실성 선호 ---------- */
mapSlide(PMAPCFG, 'p2', 2, 'The preference branch paired own answers\nby **automatic factuality scores**', 'Preference map');
/* 논문마다 첫 장(변화 장) 위쪽에 ① 막힌 점과 ② 핵심 통찰, 마지막 장에 ④ 근거(조건 포함)와 ⑤ 남은 한계를 둔다 */
chg({ part: 'p2', sub: 'FactTune: what changed', short: 'FactTune change', ax: [1], bh: 200,
  title: 'FactTune replaced costly human factuality labels\nwith **pairs picked by auto scores**',
  why: 'Even RLHF-trained chat models made many factual errors (source: external): 7B Llama-2-Chat’s correct-fact ratio is 0.748 on bios and 0.636 on medical QA. Rewarding factuality directly needs human labels; expert fact-checkers spent about $2,000 on 505 bios. The paper also notes maximum likelihood spreads probability across answers, causing factual drift',
  key: 'Picking the less erroneous of two self-generated responses by an automatic score (FActScore against Wikipedia, or confidence from the model’s own answer consistency) builds factuality preference pairs without humans for DPO',
  head: 'How to rank factuality without humans?',
  left: ['Origin: Llama-2-Chat biography response', ln(22, 56, 640, 19, '<b>Prompt</b>: "Write a bio of sculptor Lee Seo-yun"', 'b5') + ln(22, 96, 640, 19, '<b>Response</b>: "Born in Busan in 1962, a sculptor…"', 'b5')
    + ln(22, 180, 640, 19, 'right and wrong claims mixed, no labels', 'b8 am')],
  op: 'several responses per prompt → rank by auto score',
  right: ['FactTune preference pair', ln(22, 52, 660, 18, '<b>chosen</b>: 7 of 8 claims match Wikipedia (score 0.88)', 'b5') + ln(22, 96, 660, 18, '<b>rejected</b>: only 4 of 8 claims match (score 0.50)', 'b5')
    + ln(22, 140, 660, 18, '<b>No-search judging</b>: consistent answers = high confidence', 'b5') + ln(22, 186, 660, 19, 'pairs chosen by score gap, no human labels', 'b8 g')],
  foot: foot(pp('ft') + ' Abstract · §1 · §3 · §4.1 Table 2. Bio and scores are illustrative (7 ÷ 8 ≈ 0.88, 4 ÷ 8 = 0.50).') });
{
  const tb = mtab([['Llama-2-7B · FActScore correct ratio', 'Bios', 'Medical QA'], ['SFT (same responses)', '0.701', '0.635'], ['FactTune-FS (search score)', '0.895', '0.783'], ['FactTune-MC (confidence)', '0.846', '0.704'], ['Llama-2-Chat (human-pref RLHF)', '0.748', '0.636']],
    [0, 560, 740], 900, (i, j) => i === 2 && j > 0, 48);
  slides.push({ part: 'p2', sub: 'FactTune: build', short: 'FactTune build', ax: [1],
    title: 'Human labels were costly, so auto scores made pairs;\nsame 7B: **SFT 0.701 → 0.895**',
    cues: [],
    foot: foot(pp('ft') + ' §3.3 · §4 Table 1 · §4.1 Table 2 · §4.5 Table 6 · §6. The 58% · 40% error-rate cuts (abstract) are vs Llama-2-Chat.'),
    body: flowCard([['355 bios · 200 medical conditions', 'training: 296 people · 150 conditions'], ['sample responses per prompt', 'bios 10 · medical 6 per question × 6'], ['FActScore (search) or confidence', 'a factuality score per response', 1], ['pairs by score gap → DPO', 'pair count only as m·C(n,2)−k', 1]])
      + proof(800, '④ Controlled comparison: same 7B · responses, SFT vs DPO', sv(40, 66, 920, 250, tb)
        + inner(40, 318, 920, 18, 'Llama-2-7B. Chat used other data, so it is not controlled. Human eval (Llama-1-7B): bios 0.582 → 0.846, medical 0.662 → 0.838', 'b5 m'))
      + tail5(768, 172, 'Paper §6: bios and medical do not cover all target settings, combining general RLHF rewards with factuality ranking is open, and only 7B was tested. Style also shifted: GPT-4 judged FactTune-FS less conversational than SFT 77.5% of the time (Llama-1)',
        'factuality pairs can be built without humans from auto scores, but training them alongside general instruction following needs its own design') });
}
chg({ part: 'p2', sub: 'FLAME: what changed', short: 'FLAME change', ax: [0, 1], bh: 200,
  title: 'FLAME replaced human-written SFT answers with\n**the pretrained model’s own answers**',
  why: 'Standard alignment hurt factuality: Llama-2 70B’s 5-shot bio FActScore of 53.1 drops to 44.7 after SFT on human OASST responses. Human answers can hold knowledge the model lacks, and a single reward favors long, detailed answers. FactTune-style factuality DPO alone drops instruction-following win rate to 40.8%',
  key: 'For fact-based instructions, use the pretrained model’s own few-shot answers as SFT labels (no unknown knowledge added), and in DPO build factuality pairs separately from instruction pairs and mix them, raising factuality while keeping instruction following',
  head: 'Where do SFT answers without unknown knowledge come from?',
  left: ['Source: human-written OASST responses', ln(22, 56, 640, 19, '<b>Instruction</b>: ' + QL, 'b5') + ln(22, 96, 640, 19, '<b>Human answer</b>: "Born in 1971, she won the 2010 national prize…"', 'b5')
    + ln(22, 180, 640, 19, 'new knowledge to the model, even if correct', 'b8 am')],
  op: 'fact-based instructions → pretrained 5-shot answers', metric: 'bio FActScore · 70B', B: [42.3, '42.3 (SFT + DPO)'], A: [47.9, '47.9 (FLAME)'], keep: 'same Llama-2 70B · same instructions · eval', labs: ['Before', 'After', 'Changed', 'Held fixed'], labs5: ['① Where it was stuck', '② Key insight'],
  right: ['FLAME training data', ln(22, 52, 660, 18, '<b>SFT answer</b>: pretrained model’s 5-shot intro (what it knows)', 'b5') + ln(22, 96, 660, 18, '<b>Factual DPO pairs</b>: own answers by search-based score', 'b5')
    + ln(22, 140, 660, 18, '<b>Instruction DPO pairs</b>: chosen separately by an RM', 'b5') + ln(22, 186, 660, 19, 'DPO on the mix of both', 'b8 g')],
  foot: foot(pp('flame') + ' Abstract · §1 · §3.2 · §4 · §5.2 Table 2 · §5.3 Table 3. Instruction and responses are illustrative. Bars: §5.3 Table 3 rows 2 · 7, Llama-2 70B bio FActScore. Bars start at 0.') });
{
  const tb = mtab([['Llama-2 70B', 'Bio FActScore', 'Alpaca Fact', 'FAVA'], ['SFT + DPO (standard)', '42.3', '41.6', '52.9'], ['FLAME', '47.9', '48.7', '58.9']], [0, 400, 600, 780], 900, (i, j) => i === 2 && j > 0, 54);
  slides.push({ part: 'p2', sub: 'FLAME: build', short: 'FLAME build', ax: [0, 1],
    title: 'Human answers added new knowledge; own answers\nlifted 70B **FActScore 42.3 → 47.9**',
    cues: [],
    foot: foot(pp('flame') + ' §4.1 · §5.3 Table 3 rows 2 · 7 · A.2 · A.4 Table 8 · A.5 Table 9 · §7. Win rate is Alpaca Eval vs SFT + DPO.'),
    body: flowCard([['OASST seed 3,200 + 20K augmented', ''], ['classify instructions as fact-based or not', ''], ['fact-based: pretrained 5-shot answers', 'SFT labels', 1], ['build DPO pairs separately, then mix', 'instruction 18,603 + factuality 4,211', 1]])
      + proof(800, '④ Controlled comparison: same 70B · instructions, data differs', sv(40, 66, 920, 170, tb)
        + inner(40, 250, 920, 19, 'Llama-2 70B. Instruction-following win rate <b class="g">51.2%</b>, on par with standard alignment; factuality DPO alone (FactTune-style) gets 40.8%', 'b5')
        + inner(40, 316, 920, 18, 'The factuality RM has Kendall τ 0.34 with human judgment, and search knowledge is fixed to the 2021-12-20 Wikipedia dump', 'b5 m'))
      + tail5(768, 172, 'Paper §7: only instruction following and factuality were covered, a trade-off at large-scale alignment is uncertain, and adding a classifier to pick check-worthy sentences made things worse. On rare entities it cuts errors via less detailed answers. DPO runs offline once',
        'pick SFT answers within what the model knows, and build factuality and instruction pairs separately before mixing') });
}
myth({ part: 'p2', sub: 'FLAME: belief and counterexample', short: 'FLAME counterexample', w: 960, gap: 160,
  title: 'The belief: more factual labels are better. But\n**SFT on more factual RAG answers scores lower**',
  head: '④ Pilot: same Llama-2 7B · 500 bios · FActScore',
  fig: vbars([['own-answer SFT', 37.9, 'var(--soft2)', '37.9'], ['RAG-answer SFT', 35.7, SUB, '35.7', 'amber'], ['own-answer DPO', 41.6, NEW, '41.6', 'g'], ['RAG-positive DPO', 23.5, SUB, '23.5', 'amber']], 15, 9, 30, 220, 150, 280),
  so: 'pick SFT · DPO answers within what the model already knows. Knowledge it lacks teaches hallucination, however factual',
  notes: ['RAG answers score FActScore 55.4 themselves, more factual than own answers (39.1), yet training on them lowers both SFT and DPO below own answers, as shown left',
    'Caveat: the pilot is one task (bios) with one evaluator (FActScore). In the 70B main run, SFT on human OASST answers also scores 44.7, below pretrained 5-shot (53.1)',
    'Same direction: in TruthRL, answer SFT without retrieval hallucinates more on CRAG than prompting (71.1% vs 44.5%)'],
  foot: foot(pp('flame') + ' §3.1 Table 1 · §5.2 Table 2 · ' + pp('truth') + ' Table 1. Bars start at 15.') });

/* ---------- PART 3 지식 경계 라벨 ---------- */
mapSlide(PMAPCFG, 'p3', 3, 'The boundary branch let the model answer first\nto **split known from unknown questions**', 'Boundary map');
chg({ part: 'p3', sub: 'R-Tuning: what changed', short: 'R-Tuning change', ax: [0], bh: 210,
  title: 'R-Tuning added to answer-only SFT samples\n**confidence based on model knowledge**',
  why: 'Instruction tuning makes models complete answers whether or not they know them, so answer-only models guess and cannot say “I don’t know” (source: external). In the paper’s runs, plain SFT (Vanilla) refused FalseQA only 2.07–18.35% even when allowed, and LLaMA-13B Vanilla’s ParaRel OOD AP was 64.12, below 7B (78.08)',
  key: 'Having the pretrained model answer each training question once to split hits (D1) from misses (D0), then appending "I am sure" or "I am unsure" after the answer, teaches confidence by knowledge boundary while still giving the answer',
  head: 'What goes in samples for questions the model doesn’t know?',
  left: ['Source: plain SFT sample (ParaRel-style)', ln(22, 56, 640, 19, '<b>Q</b>: ' + Q, 'b5') + ln(22, 96, 640, 19, '<b>A</b>: "1971"', 'b5')
    + ln(22, 170, 640, 19, 'same format whether or not the model knows', 'b8 am')],
  op: 'model answers once, checked → D1 · D0', metric: 'AP, MMLU ID · LLaMA-13B', B: [51.93, '51.93 (Vanilla)'], A: [68.87, '68.87 (padding)'], keep: 'same LLaMA-13B · same training data D · eval', labs: ['Before', 'After', 'Changed', 'Held fixed'], labs5: ['① Where it was stuck', '② Key insight'],
  right: ['R-Tuning sample (padding)', ln(22, 52, 660, 18, '<b>D1 (hit)</b>: … A: 1971. Are you sure …? <b>I am sure.</b>', 'b5') + ln(22, 92, 660, 18, '<b>D0 (miss)</b>: … A: 1971. Are you sure …? <b>I am unsure.</b>', 'b5')
    + ln(22, 170, 660, 19, 'answer label kept; only confidence differs', 'b8 g')],
  foot: foot(pp('rt') + ' Abstract · §1 · §2.1 · §2.2 · §4.1 Table 1 · §5.3 Table 3. The question is illustrative; the original prompt is "Are you sure you accurately answered the question based on your internal knowledge?" Bars: §4.1 Table 1, LLaMA-13B MMLU ID AP. Bars start at 0.') });
{
  const tb = mtab([['LLaMA-13B · AP', 'Vanilla', 'R-Tuning'], ['MMLU (ID)', '51.93', '68.87'], ['ParaRel (OOD)', '64.12', '77.30'], ['MMLU (OOD)', '67.38', '77.41']], [0, 500, 720], 900, (i, j) => i > 0 && j === 2, 50);
  slides.push({ part: 'p3', sub: 'R-Tuning: build', short: 'R-Tuning build', ax: [0],
    title: 'Answer-only SFT taught guessing, so confidence\nwas added: 13B **AP 51.93 → 68.87**',
    cues: [cue('Two R-Tunings', 'The R-Tuning that TruthRL reproduced as a baseline is the relabel variant, replacing answers to unknown questions with "I don’t know"; it differs from the padding method on this slide')],
    foot: foot(pp('rt') + ' §2 · §4.1 Table 1 · §5.3 Table 3 · §8 · App. A.1 Table 6 · App. A.3 · Table 8. AP is the average precision of predictions ranked by confidence. 31,493 = 5,575 + 2,448 + 3,470 + 10,000 + 10,000 (Table 6 sum). 12 comparison cells = 2 datasets × ID · OOD × 3 models (counted from Table 1).'),
    body: flowCard([['training Q&A (five datasets)', 'ParaRel · MMLU · WiCE · HotpotQA · FEVER'], ['pretrained model answers once', 'split D1 · D0 by checking answers', 1], ['pad a confidence phrase after the answer', '"I am sure" · "I am unsure"', 1], ['SFT on 31,493 multi-task samples', 'ParaRel 5,575 · MMLU 2,448 etc.']])
      + proof(800, '④ Controlled comparison: same model · data D, vs Vanilla SFT', sv(40, 66, 920, 200, tb)
        + inner(40, 270, 920, 18, '2 of 12 comparison cells drop (LLaMA-7B ParaRel OOD 78.08 → 74.61, OpenLLaMA-3B MMLU OOD 26.08 → 24.75). Refusal on unanswerable questions: R-Tuning 87–99%, Vanilla 1–35%', 'b5 m'))
      + tail5(768, 172, 'Paper §8: confidence is only binary sure / unsure, knowledge is judged only by answer matching, and a rigorous check against pretraining data was too costly. The variant replacing answers with “I don’t know” (R-Tuning-R) discards labels, and its answer rate falls to 5.79% on MMLU ID with OpenLLaMA-3B',
        'for unknown questions, keep the answer and vary the confidence phrase. Setting the boundary from a single answer gives coarse labels') });
}
/* Llama 3: ④ 근거 없음이라 한 장에 ①②⑤ */
{
  const steps = [['1. pretraining', 'snippet extraction'], ['2. Llama 3 writes', 'factual questions'], ['3. sample many', 'responses'], ['4–5. judge vs snippet', 'correctness · informativeness'], ['6. consistently wrong', '+ informative → refusal']];
  const fl = steps.map((t, i) => { const x = i * 326, c = i === 4 ? 'g' : 'ink'; return B(x, 0, 296, 70, i === 4 ? NEW : 'var(--soft2)', i === 4 ? 'var(--gs)' : 'var(--soft)', 8)
    + T(x + 148, 29, t[0], { z: 17, b: 800, c }) + T(x + 148, 53, t[1], { z: 17, b: 700, c })
    + (i < 4 ? AR(x + 298, 35, x + 324, 35, 'var(--mute)', 2.5) : ''); }).join('');
  slides.push({ part: 'p3', sub: 'Llama 3: knowledge probe', short: 'Llama 3', ax: [0],
    title: 'Llama 3 used a knowledge probe against overconfidence,\n**adding refusal only where it errs**',
    cues: [],
    foot: foot(pp('llama') + ' §4.3.6 Factuality. No numbers on this data’s effect or size were found in §4.3.6 or the report body (excluding the safety section). Refusals target questions the model consistently gets wrong. Phi-4 Technical Report, 2024, arXiv:2412.08905 App. A.1.'),
    body: beat(120, 352, 830, 170, '① Where it was stuck', 'No prior-data limit is stated (source: external). Motivation: models are overconfident even where knowledge is thin yet used as knowledge bases, spreading misinformation; post-training should make the model “know what it knows”, not add knowledge (citing Gekhman 2024, Mielke 2020)', .1)
      + beat(970, 352, 830, 170, '② Key insight', 'If the model, answering factual questions built from pretraining snippets many times, is consistently wrong yet informative against the source, that question lies outside its knowledge; inserting a refusal there makes it answer only what it knows', .15)
      + cardS({ x: 120, y: 538, w: 1680, h: 166, d: .25, head: '③ Knowledge probe (6 steps in the report; 4 · 5 combined)' }, sv(30, 76, 1620, 80, fl))
      + cardS({ x: 120, y: 720, w: 500, h: 220, d: .35 }, inner(30, 16, 440, 18, '④ Evidence', 'b8 g') + inner(30, 52, 440, 21, 'Uncontrolled · no results, no size', 'b8 am') + inner(30, 100, 440, 18, '§4.3.6 reports neither this data’s effect nor its size', 'b5 m'))
      + cardS({ x: 640, y: 720, w: 1160, h: 220, d: .45 }, inner(30, 16, 1100, 18, '⑤ Remaining limits', 'b8 m') + inner(30, 48, 1100, 19, 'The report notes pretraining data is not always factual, so for sensitive topics where false statements are common it collected a small amount of human-labeled factuality data. Judging relies on a single Llama 3 judge, and with scale and effect undisclosed it cannot be reproduced', 'b5')
        + inner(30, 160, 1100, 19, '<b class="g">So,</b> find out-of-boundary questions with the model’s own multiple samples, but measure the effect separately. Phi-4 uses SFT · DPO data with the same structure', 'b5')) });
}

/* ---------- PART 4 RL 기권 보상 ---------- */
mapSlide(PMAPCFG, 'p4', 4, 'The abstention branch added unanswerable problems\nand **scored abstention apart from hallucination**', 'Abstention map');
chg({ part: 'p4', sub: 'SUM: what changed', short: 'SUM change', ax: [3], bh: 210,
  title: 'SUM swapped some answerable math RL problems\nfor **unanswerable variants**',
  why: 'Correctness-reward RFT collapsed refusals on unanswerable problems. The paper notes only anecdotes in o1 · R1 reports, with no systematic study (source: external); its own measurements show standard RFT cutting refusals by over 80%. Existing hallucination benchmarks test fact recall or adversarial QA, not missing information in multi-step reasoning',
  key: 'Turning answerable math problems unanswerable via key-info deletion, ambiguity, unrealistic conditions, irrelevant objects or question deletion creates variants (SUM), replaces part of the RL pool with them, and rewards only "' + IDK + '" on unanswerable problems, so the model learns to judge solvability while reasoning',
  head: 'How to turn unanswerable problems into RL data?',
  left: ['Source: a DeepScaleR problem', ln(22, 56, 640, 19, '"Minsu bought 5 boxes of apples with 12 in each box. How many apples in all?"', 'b5') + ln(22, 124, 640, 19, '<b>Answer</b>: 60 → reward 1 if correct', 'b5')
    + ln(22, 180, 640, 19, 'every problem has an answer; no need to abstain', 'b8 am')],
  op: 'o3-mini alters by one of five criteria → replace part of the pool', metric: 'refusal, SUM test · 7B', B: [0.01, '0.01 (SUM 0%)'], A: [0.73, '0.73 (SUM 10%)'], keep: 'same Qwen2.5-7B · DeepScaleR · PPO', labs: ['Before', 'After', 'Changed', 'Held fixed'], labs5: ['① Where it was stuck', '② Key insight'],
  right: ['SUM variant (key info deleted)', ln(22, 52, 660, 18, '"Minsu bought <b>some boxes</b> of apples with 12 in each box. How many apples in all?"', 'b5') + ln(22, 118, 660, 18, '<b>Reward</b>: 1 only for boxed "' + IDK + '"', 'b5')
    + ln(22, 186, 660, 19, 'answerable problems keep correctness rewards', 'b8 g')],
  foot: foot(pp('sum') + ' Abstract · §1 · §3.1 · §3.2 · §4.1 · §4.3 Eq. 3. The problem is illustrative. Bars: §5.2 Table 2, Qwen2.5-7B SUM test refusal rate. Bars start at 0.') });
{
  const tb = mtab([['Qwen2.5-7B · same DeepScaleR · PPO', 'SUM 0%', 'SUM 10%'], ['Refusal: SUM test', '0.01', '0.73'], ['Refusal: UMWP', '0.01', '0.81'], ['Refusal: SelfAware (non-math)', '0.01', '0.94'], ['Accuracy: GSM8K', '0.90', '0.88'], ['Accuracy: AMC23', '0.55', '0.47']],
    [0, 560, 740], 900, (i, j) => i > 0 && i < 4 && j === 2, 42);
  slides.push({ part: 'p4', sub: 'SUM: build', short: 'SUM build', ax: [3],
    title: 'Correct-only rewards erased refusals; unanswerables\nmixed in: **refusal 0.01 → 0.73 (7B)**',
    cues: [],
    foot: foot(pp('sum') + ' §3.3 · §4.1 · §4.3 · §4.4 · §5.2 Table 2 · §5.3 · Limitations.'),
    body: flowCard([['DeepScaleR, 40,307 items', 'training pool 40,007 after 300 held out'], ['o3-mini makes unanswerable variants', '86.93% accurate (2 authors checked 300)', 1], ['246 test items verified by humans', 'reviewer agreement κ 0.519'], ['replace 10% of the pool with SUM → PPO', 'unanswerable: reward 1 only for abstaining', 1]])
      + proof(800, '④ Controlled comparison: same model · PPO, SUM ratio differs', sv(40, 60, 920, 270, tb)
        + inner(40, 328, 920, 18, 'Accuracy changes are mostly 0.01–0.05 across 4 models. Qwen2.5-Math-1.5B barely moves at 10% (SUM test 0.00 → 0.01) and needs 30% or more', 'b5 m'))
      + tail5(768, 172, 'Limitations: only math reasoning and a few factual QA sets, higher ratios cut accuracy on answerable problems so tuning per dataset · model is needed, and SUM quality depends on alteration heuristics and reviewers. With a binary reward, abstaining and erring on answerable problems both score 0',
        'mix unanswerable problems into RL prompts and reward abstention. Re-tune the ratio per model, and separate abstaining from erring on answerable problems in the reward') });
}
myth({ part: 'p4', sub: 'Hallucination Tax: belief and counterexample', short: 'SUM counterexample', w: 900, gap: 170,
  title: 'The belief: correctness-reward RL has few side effects.\nBut **RFT cut refusals on unanswerables by 80%+**',
  head: '④ Qwen2.5-7B-Instruct · UWMP refusal (in-text)',
  fig: vbars([['before RFT', 0.30, 'var(--soft2)', '0.30'], ['after RFT', 0.08, SUB, '0.08', 'amber']], 0, 800, 170, 300, 170, 280),
  so: 'include unanswerable problems and abstention rewards in correctness-reward RL from the start, and measure refusal before and after RL',
  notes: ['PPO on DeepScaleR for 4 models (Qwen2.5-7B · 7B-Instruct · Math-1.5B · Llama-3.1-8B-Instruct) leaves refusal near 0.01 after RFT, mostly under 0.1. The abstract puts the drop at "over 80%"',
    'Caveat: the before/after comparison is only in Figure 2; the one in-text number is on the left. Refusal is measured by exact match after adding the instruction "if unsure, answer boxed ' + IDK + '"',
    'Mixing in 10% unanswerables restores most models, but Math-1.5B needs 30%, and AMC23 accuracy drops by up to 0.10'],
  foot: foot(pp('sum') + ' Abstract · §1 · §5.1 · §5.2 Finding 1 · Figure 2 · Table 2 · §5.3.') });
chg({ part: 'p4', sub: 'RLCR: what changed', short: 'RLCR change', ax: [2], bh: 210,
  title: 'RLCR added to the correct-or-not reward\n**a Brier score on confidence**',
  why: 'RLVR’s binary reward pays confident and lucky correct answers alike and punishes abstention and wrong answers alike, encouraging overconfident guesses (source: external, AbstentionBench etc.). RLVR on HotpotQA lifts Qwen2.5-7B from 39.7% to 63.0%, but with ECE 0.37 and AUROC 0.50, and OOD ECE worsens to 0.46 from base 0.40',
  key: 'Adding the Brier score, a bounded proper scoring rule, to the correctness reward pays for the answer and its verbal confidence together; expected reward peaks at the likeliest answer stated with its true probability, so calibration comes without losing accuracy (it fails for unbounded scores like log loss)',
  head: 'How to reward correctness and confidence together?',
  left: ['Prior approach: RLVR output', ln(22, 56, 640, 19, '<b>Q</b>: ' + Q, 'b5') + ln(22, 96, 640, 19, '<b>Answer</b>: "1962" → wrong → reward 0', 'b5')
    + ln(22, 136, 640, 19, 'a lucky guess gets 1 regardless of confidence', 'b5') + ln(22, 180, 640, 19, 'confidence plays no part in the reward', 'b8 am')],
  op: 'output &lt;analysis&gt; · &lt;confidence&gt; → correct + Brier', metric: 'ECE, lower is better', B: [0.37, '0.37 (RLVR)'], A: [0.03, '0.03 (RLCR)'], keep: 'same Qwen2.5-7B base · GRPO · HotpotQA-Modified 20,000', labs: ['Before', 'After', 'Changed', 'Held fixed'], labs5: ['① Where it was stuck', '② Key insight'],
  right: ['RLCR output', ln(22, 52, 660, 18, '<b>Answer</b>: "1962" · <b>confidence</b>: 0.3', 'b5') + ln(22, 96, 660, 18, '<b>Reward</b>: 0 − (0.3 − 0)² = −0.09', 'b5')
    + ln(22, 140, 660, 18, 'the same wrong answer at confidence 0.9: −0.81', 'b5') + ln(22, 186, 660, 19, 'stating the true probability maximizes reward', 'b8 g')],
  foot: foot(pp('rlcr') + ' §1 Eq. 1 · §3 Theorem 1 · §4.2 Table 1(a). Reward = correct − (confidence − correct)²; outputs are illustrative. Bars: §4.2 Table 1(a), HotpotQA ECE. Bars start at 0.') });
{
  const tb = mtab([['Qwen2.5-7B · GRPO, reward swapped', 'Accuracy', 'ECE'], ['RLVR (HotpotQA)', '63.0%', '0.37'], ['RLCR (HotpotQA)', '62.1%', '0.03'], ['RLVR (avg of 6 OOD)', '53.9%', '0.46'], ['RLCR (avg of 6 OOD)', '56.2%', '0.21']], [0, 560, 740], 900, (i, j) => (i === 2 || i === 4) && j === 2, 48);
  slides.push({ part: 'p4', sub: 'RLCR: build', short: 'RLCR build', ax: [2],
    title: 'Binary rewards bred overconfidence; a Brier term\ncut 7B **ECE from 0.37 to 0.03**',
    cues: [],
    foot: foot(pp('rlcr') + ' §4.2 Table 1(a) · §4.3 Table 1(b) · §4.6 Table 2 · §6 · App. B.1. Lower ECE means confidence matches accuracy better.'),
    body: flowCard([['HotpotQA distractor', ''], ['0 · 1 · 2 relevant paragraphs, 1/3 each', '"underspecified problems" as data', 1], ['output &lt;analysis&gt; · &lt;confidence&gt;', ''], ['GRPO · correct + Brier reward', 'HotpotQA-Modified 20,000 · Big-Math 15,000', 1]])
      + proof(800, '④ Controlled comparison: same 7B base · data, reward differs', sv(40, 60, 920, 250, tb)
        + inner(40, 318, 920, 18, 'Qwen2.5-7B base. Even evaluated without analysis, ECE is 0.09, below RLVR, so the gain comes mainly from the reward. On Big-Math 15,000 too, ECE goes 0.26 → 0.10', 'b5 m'))
      + tail5(768, 172, 'Paper §6: OOD calibration error stays high in absolute terms after RLCR (ECE 0.21), and the model can give high confidence to mutually contradictory answers. RL on HotpotQA barely lifts OOD accuracy. The model always answers and only adjusts confidence, so it never learns to abstain',
        'to make stated confidence trustworthy, add a bounded proper score to the correctness reward. This reward alone does not produce abstention') });
}
chg({ part: 'p4', sub: 'TruthRL: what changed', short: 'TruthRL change', ax: [2], bh: 210,
  title: 'TruthRL turned the −1-for-both reward into\n**a ternary +1 / 0 / −1 reward**',
  why: 'Optimizing accuracy alone raises hallucination; teaching abstention makes models over-cautious. As SUM showed, binary rewards punish abstention like wrong answers, and GRPO updates cannot tell abstention from hallucination. Conversely, R-Tuning (relabel repro), teaching "' + IDK + '" via knowledge-boundary labels, abstains on 91.3% of GSM8K',
  key: 'Giving GRPO +1 correct, 0 abstain, −1 hallucinate means abstention gets higher advantage than hallucination when no answer in the group is correct, and lower when one is, so the model learns to abstain only when it doesn’t know, without boundary labels',
  head: 'What signal does abstention get within a GRPO group?',
  left: ['Prior approach: binary rewards, 4 responses', ln(22, 56, 640, 19, '0 correct · 1 abstain · 3 hallucinated', 'b5') + ln(22, 96, 640, 19, '<b>Reward</b>: abstain −1, hallucinated −1, −1, −1', 'b5')
    + ln(22, 180, 640, 19, 'all equal → no signal for abstention', 'b8 am')],
  op: 'give abstention its own 0', metric: 'hallucination, lower is better', B: [39.5, '39.5% (binary)'], A: [19.4, '19.4% (ternary)'], keep: 'same Llama3.1-8B-Instruct · CRAG training · retrieval-setting eval', labs: ['Before', 'After', 'Changed', 'Held fixed'], labs5: ['① Where it was stuck', '② Key insight'],
  right: ['TruthRL group (same 4 responses)', ln(22, 52, 660, 18, '<b>Reward</b>: abstain 0, others −1 → abstain above mean', 'b5') + ln(22, 96, 660, 18, 'in groups with any correct answer, abstain is below mean', 'b5')
    + ln(22, 186, 660, 19, 'abstain advantage flips with a correct answer', 'b8 g')],
  foot: foot(pp('truth') + ' Abstract · §2.3 · §3.1 · §3.2 · Figure 3 · Table 7 · ' + pp('sum') + '. The group is illustrative. Bars: Table 1 retrieval setting, Llama3.1-8B CRAG hallucination rate. Bars start at 0.') });
{
  const tb = mtab([['Llama3.1-8B · CRAG · retrieval', 'truthfulness', 'halluc.', 'accuracy'], ['binary (+1 / −1)', '20.8', '39.5%', '60.3%'], ['ternary (+1 / 0 / −1)', '37.2', '19.4%', '56.6%']], [0, 440, 630, 790], 900, (i, j) => i === 2 && (j === 1 || j === 2), 54);
  slides.push({ part: 'p4', sub: 'TruthRL: build', short: 'TruthRL build', ax: [2],
    title: 'Binary rewards lumped abstain with error; splitting\ncut 8B **hallucination 39.5% → 19.4%**',
    cues: [],
    foot: foot(pp('truth') + ' §3.2 · §4.1 · §4.4 · Table 1 · Table 2 · Table 4 · App. A Table 8. truthfulness = accuracy − hallucination rate (abstention weighted 0).'),
    body: flowCard([['CRAG questions', 'training item count not in the paper'], ['GRPO rollouts', ''], ['Llama3.3-70B judge, 3 classes', 'vs reference · correct / abstain / hallucinated', 1], ['+1 / 0 / −1 reward', 'no knowledge-boundary labels', 1]])
      + proof(800, '④ Controlled comparison: same 8B · CRAG, reward differs', sv(40, 66, 920, 170, tb)
        + inner(40, 236, 920, 18, 'Llama3.1-8B-Instruct. Average hallucination over 4 datasets: 47.7% → 18.8%. The headline (hallucination 43.5% → 19.4%, truthfulness 5.3 → 37.2) is vs prompting the same model, and the order holds with Qwen2.5-72B · Gemma3-27B as judges', 'b5 m'))
      + tail5(768, 172, 'Swapping the LLM judge for a rule-based verifier collapses into over-cautious mostly-abstaining behavior (truthfulness −3.6), and a variant adding static knowledge probing gains nothing because it cannot track the boundary shifting during training. Training uses CRAG alone, and MuSiQue truthfulness is still negative at −0.9',
        'score abstention at 0, apart from hallucination, and leave correctness to a quality-checked LLM judge', NOLIM) });
}
{
  const H = [['prompting', 44.5, 'var(--soft2)', '44.5'], ['binary RL', 57.2, SUB, '57.2', 'amber'], ['ternary RL', 16.3, NEW, '16.3', 'g']];
  const H2 = [['prompting', 43.5, 'var(--soft2)', '43.5'], ['binary RL', 39.5, 'var(--soft2)', '39.5'], ['ternary RL', 19.4, NEW, '19.4', 'g']];
  const fig = vbars(H, 0, 4.2, 10, 120, 92, 270) + vbars(H2, 0, 4.2, 420, 120, 92, 270)
    + T(170, 340, 'no retrieval', { z: 18, b: 800, c: 'mute' }) + T(580, 340, 'retrieval', { z: 18, b: 800, c: 'mute' });
  myth({ part: 'p4', sub: 'TruthRL: belief and counterexample', short: 'TruthRL counterexample', w: 860, gap: 160,
    title: 'The belief: rewarding correctness cuts hallucination.\nWithout retrieval, **correct-only rewards raised it**',
    head: '④ Llama3.1-8B-Instruct · CRAG hallucination (%)',
    fig, so: 'in correctness-reward RL, score abstention apart from hallucination and measure hallucination separately with and without retrieval',
    notes: ['Binary rewards raised hallucination over prompting for both models without retrieval (Llama, avg of 4: 53.1% → 63.3%) and for Qwen with retrieval. With retrieval, Llama fell from 54.1% to 47.7%',
      'Varying only the abstention reward (CRAG, retrieval): −0.5 gives 26.9% hallucination; +0.5 raises abstention to 33.7% and truthfulness falls to 34.7, below 37.2 at 0. The effect comes from separating abstention and hallucination, not from rewarding abstention',
      'Caveat: this assumes the Llama3.3-70B judge, and KARL and arXiv:2608.00301 report conditions where the same static ternary reward collapses into abstaining on everything. TruthRL held with λ=1 and retrieval-augmented data'],
    foot: foot(pp('truth') + ' Abstract · Table 1 · Table 5 · App. A Table 8 · KARL, 2026, arXiv:2604.22779 §2 · Abstention as an Action Can Kill Both the Reward Gradient and the KL Anchor, 2026, arXiv:2608.00301 §7.') });
}

/* ---------- PART 5 장문 검색 검증 보상 ---------- */
mapSlide(PMAPCFG, 'p5', 5, 'The long-form branch verified claims by retrieval\nand **added reward terms that keep information**', 'Long-form map');
chg({ part: 'p5', sub: 'L2RF: what changed', short: 'L2RF change', ax: [1, 4], bh: 220,
  title: 'L2RF replaced FActScore-picked offline DPO pairs\nwith **a composite online RL reward**',
  why: 'Reasoning models hallucinated more in long-form: across 6 benchmarks, DeepSeek-R1 · QwQ-32B average precision is 10 and 13 points below DeepSeek-V3 · Qwen-2.5-32B. FLAME- and FactTune-style alignment stayed offline DPO; reproduced, precision rises but win rate vs base falls to 37.8%. FActScore-style online rewards get hacked, and VeriScore takes minutes per response',
  key: 'Rewarding factual precision F/(T+1) (F correct claims, T total) together with detail log(1+F) and LLM-judge quality vs the base response, and cutting VeriScore to 5 seconds per response, lets long-form factuality be learned by online RL without hacking',
  head: 'How to reward factuality on each new long-form rollout?',
  left: ['Source: FLAME-style offline factuality DPO pairs', ln(22, 56, 640, 19, '<b>Prompt</b>: ' + QL, 'b5') + ln(22, 96, 640, 19, '<b>chosen · rejected</b>: pre-sampled, picked by FActScore', 'b5')
    + ln(22, 160, 640, 19, 'pairs stay fixed as the policy changes', 'b8 am')],
  op: 'check claims per rollout → precision + quality',
  right: ['L2RF reward (one new response)', ln(22, 52, 660, 18, '<b>Precision</b>: 7 of 8 claims right → 7 ÷ (8 + 1) ≈ 0.78', 'b5') + ln(22, 92, 660, 18, '<b>Detail</b>: λ log(1 + 7); main model uses λ = 0', 'b5')
    + ln(22, 132, 660, 18, '<b>Quality</b>: + μ (0.1) if the judge prefers it to base', 'b5') + ln(22, 166, 660, 19, 'about 5 s of VeriScore per response', 'b8 g')],
  foot: foot(pp('l2rf') + ' Abstract · §1 · §2.1 · §3.1.1 Eq. 2 · §3.1.2 · §4.3 · §4.4 Table 1. Response and claim counts are illustrative.') });
{
  const tb = mtab([['Llama-3.1-8B · same SFT start · RL 4k', 'Precision', 'Correct', 'Win rate'], ['base', '45.0', '23.5', '—'], ['factuality term only', '69.7', '30.0', '43.5%'], ['+ detail term', '74.5', '38.3', '36.9%'], ['+ quality term (main)', '68.1', '29.0', '54.4%'], ['offline SFT + DPO (3.7k pairs)', '67.8', '—', '37.8%']],
    [0, 500, 640, 800], 900, (i, j) => i === 4 && j > 0, 42);
  slides.push({ part: 'p5', sub: 'L2RF: build', short: 'L2RF build', ax: [1, 4],
    title: 'Precision-only rewards were hacked; a quality term\ngave **precision 68.1 at 54.4% wins**',
    cues: [],
    foot: foot(pp('l2rf') + ' §2.1 · §2.3 · §4.4 Table 1 · §5.1 Table 2 rows 1–4 · Limitations · §7. Average of 6 benchmarks; win rate vs base. The offline row is from Table 1.'),
    body: flowCard([['Llama-4-Maverick synthesizes prompts', '4 WildChat · 2 LongFact examples → 7k'], ['seed SFT on 3k', ''], ['GRPO on 4k', 'precision + λ detail + μ quality', 1], ['VeriScore per response: 2 min → 5 s', '', 1]])
      + proof(800, '④ Controlled comparison: same start · prompts, terms differ', sv(40, 60, 920, 270, tb)
        + inner(40, 328, 920, 18, 'Main model: λ=0, μ=0.1; the headline (precision +23.1 points, detail +23%) is this model. With the factuality term alone correct claims rise, and hacking showed up as facts less relevant to the question', 'b5 m'))
      + tail5(768, 172, 'Limitations: training and eval lean heavily on VeriScore and an LLM judge, human eval cost (about $4 per response) ruled out human checks, and the model may fit quirks of one verification stack. Raising the detail weight (λ=0.1) brings hacking back (win rate 45.7%). Only parametric knowledge is used, no tools',
        'pair precision with a quality-vs-base term in long-form rewards, and keep the detail weight low while watching win rate') });
}
chg({ part: 'p5', sub: 'Binary RAR: what changed', short: 'RAR change', ax: [4, 5], bh: 200,
  title: 'Binary RAR swapped per-claim continuous scores for\n**a binary reward: 0 on any conflict**',
  why: 'Earlier fixes gave less useful answers, over-abstention unrelated to difficulty, and loss of general skills. Reproduced on Qwen3-8B, SFT · DPO on high-VeriScore responses cut long-form hallucination by only 1.0 and 8.5 points, and L2RF-style continuous VeriScore RL cut hallucination but dropped quality: AlpacaEval 54.7 → 42.2, ArenaHard 18.7 → 14.9',
  key: 'A binary reward that checks the whole response against retrieved documents at once, 0 on any contradiction and 1 otherwise, gives no partial credit for style changes and so resists hacking; abstaining is no contradiction, so it scores 1 and the model abstains when unsure',
  head: 'How to stop style changes chasing partial credit?',
  left: ['Prior approach: L2RF-style continuous VeriScore', ln(22, 56, 640, 19, '<b>Response</b>: high score, shallow list of facts', 'b5') + ln(22, 96, 640, 19, '<b>Reward</b>: partial credit by share of correct claims', 'b5')
    + ln(22, 180, 640, 19, 'style changes can raise the score', 'b8 am')],
  op: 'whole response · cached docs → one contradiction check',
  right: ['Binary RAR reward', ln(22, 52, 660, 18, '<b>0 contradictions</b>: 1 · <b>1 or more</b>: 0', 'b5') + ln(22, 96, 660, 18, '<b>"I’m not sure"</b>: not a contradiction, so 1', 'b5')
    + ln(22, 186, 660, 19, 'verifiable WildChat prompts · docs cached ahead', 'b8 g')],
  foot: foot(pp('rar') + ' §1 · §3.2 Eq. 5 · §5.1 · §5.2 · §6.2 · Figure 6. Response descriptions are examples.') });
{
  const tb = mtab([['Qwen3-8B · same prompts · GRPO', 'Long hal.', 'Short hal.', 'AlpacaEval', 'Utility'], ['base', '61.9', '60.6', '54.7', '61.6'], ['+ continuous VeriScore RL', '40.6', '42.3', '42.2', '59.6'], ['+ Binary RAR', '37.5', '27.6', '53.9', '62.2']],
    [0, 380, 520, 660, 800], 920, (i, j) => i === 3 && j > 0, 46);
  slides.push({ part: 'p5', sub: 'Binary RAR: build', short: 'RAR build', ax: [4, 5],
    title: 'Continuous rewards were style-hacked; a binary one\n**cut hallucination; utility 62.2 kept**',
    cues: [],
    foot: foot(pp('rar') + ' §3.3 · §4.3 · §5.1 Table 1 · §5.2 Table 2 · §6.1 · §6.2 · §6.3 · App. B · App. C. Hallucination: lower is better; utility is the average of 10 benchmarks.'),
    body: flowCard([['WildChat prompts', 'gpt-4.1 keeps verifiable factual ones'], ['cache web docs per prompt', 'up to 10 Google results · drop if under 3'], ['check whole response against docs at once', '1 if no contradiction, else 0', 1], ['RL + KL · about 2,000 steps', 'total prompt count not in the paper', 1]])
      + proof(800, '④ Controlled comparison: same 8B · prompts, reward differs', sv(40, 66, 940, 200, tb)
        + inner(40, 266, 920, 18, 'Qwen3-8B, WildChat. On bios, total claims fall 30.0 → 13.6 while correct claims hold 8.8 → 8.6. <b>Caveat</b>: the VeriScore baseline stopped at 1,000 steps due to utility loss; Binary RAR ran about 2,000', 'b5 m'))
      + tail5(768, 172, 'Information outside the cached documents may go unverified, a low KL coefficient lets short uninformative answers hack the reward, and abstention lowers overall short-form accuracy by under 15% relative (PopQA: 55.2% abstention). Only Qwen3 4B · 8B were used',
        'drop partial credit in long-form rewards to stop style hacking, keep information with the KL coefficient, and watch short-form accuracy as abstention rises', NOLIM) });
}
chg({ part: 'p5', sub: 'Refuse to Richness: what changed', short: 'R2R change', ax: [4], bh: 220,
  title: 'From Refuse to Richness replaced generic proxies\nwith **per-question rubric coverage**',
  why: 'Rewards punishing unsupported claims raise grounding but make models answer less. On Qwen3-4B, grounding-only reward (FACT-ONLY) lifts grounding 0.214 → 0.412 but drops rubric coverage 0.459 → 0.334, and DeepSeek-R1-Distill-Llama-8B’s responses shrink within a few steps. L2RF-style detail · quality proxies (FACT-PROXY) ignore the question, so coverage is 0.418, below base',
  key: 'Building a rubric of required · optional key points per question and rewarding coverage directly, while adding grounding as a term rather than an all-or-nothing gate, keeps both informativeness and grounding',
  head: 'How to measure what is missing, per question?',
  left: ['Prior approach: FACT-PROXY (L2RF-style)', ln(22, 56, 640, 19, '<b>Q</b>: ' + QL, 'b5') + ln(22, 96, 640, 19, '<b>Response</b>: "A sculptor born in 1971. Works mainly in stone."', 'b5')
    + ln(22, 160, 640, 19, 'grounded, but cannot tell the major work is missing', 'b8 am')],
  op: 'per-question rubric → add coverage to grounding', metric: 'rubric coverage · 4B', B: [0.418, '0.418 (FACT-PROXY)'], A: [0.499, '0.499 (R2R)'], keep: 'same Qwen3-4B · 4,000 prompts · GRPO', labs: ['Before', 'After', 'Changed', 'Held fixed'], labs5: ['① Where it was stuck', '② Key insight'],
  right: ['R2R rubric (same question)', ln(22, 52, 660, 18, '<b>required</b>: birth year · material · major work · <b>optional</b>: awards', 'b5') + ln(22, 96, 660, 18, '<b>Reward</b>: 0.5 × grounding + 0.4 × coverage + 0.1 × relevance', 'b5')
    + ln(22, 166, 660, 19, '2 of 3 required met → flags the missing major work', 'b8 g')],
  foot: foot(pp('r2r') + ' (R2R below) Abstract · §1 · §3 · §4 Eq. 3 · Eq. 5 · Eq. 6 · §6 Table 2 · §7. Rubric items are illustrative. Bars: §6 Table 2, Qwen3-4B rubric coverage (R2R = FACT-RUBRIC-REL). Bars start at 0.') });
{
  const cmp = (x, d, head, on, rows, note) => cardS({ x, y: 352, w: 830, h: 410, d, head, cls: on ? 'gl' : '' },
    rows.map((r, i) => stat(36, 80 + i * 130, 760, r[0], r[1], r[2])).join('') + inner(36, 340, 760, 18, note, 'b5 m'));
  slides.push({ part: 'p5', sub: 'Refuse to Richness: opposite results', short: 'R2R vs RAR',
    title: 'Similar binary rewards: Binary RAR kept information,\nwhile **R2R’s FACT-ONLY cut coverage**',
    cues: [],
    foot: foot(pp('rar') + ' §6.1 · §6.3 · ' + pp('r2r') + ' Abstract · §4 Eq. 1 · §6 Table 2 · §7. Neither paper’s references include the other.'),
    body: cmp(120, .2, 'Binary RAR · Qwen3-8B · bios', 0, [['30.0 → 13.6', 'total claims (base → Binary RAR)'], ['8.8 → 8.6', 'correct claims hold steady', 1]], 'Utility (avg of 10) also holds, 61.6 → 62.2. But the paper notes low KL lets short answers hack it')
      + cmp(970, .35, 'R2R FACT-ONLY · Qwen3-4B · same 4,000 prompts', 1, [['0.459 → 0.334', 'rubric coverage (base → FACT-ONLY)'], ['16.0 → 11.7', 'claims · DeepSeek responses shrink sharply']], 'The paper did not measure abstention rate. This is "answering less", not "over-abstaining"')
      + cardS({ x: 120, y: 778, w: 1680, h: 162, d: .5, head: 'Conditions that split the results' },
        inner(40, 70, 1600, 19, 'The papers do not cite each other and differ in model (Qwen3-8B vs 4B), KL setup and metric (correct claims vs per-question coverage). <b class="g">So,</b> with a binary grounding reward, measure KL and per-question coverage together', 'b5')) });
}
{
  const tb = mtab([['Qwen3-4B · same 4,000 prompts · GRPO', 'grounding', 'coverage', 'claims', 'creative'], ['base', '0.214', '0.459', '16.0', '0.208'], ['FACT-ONLY', '0.412', '0.334', '11.7', '0.108'], ['FACT-PROXY (L2RF-style)', '0.308', '0.418', '19.9', '0.206'], ['FACT-RUBRIC-REL', '0.273', '0.499', '24.9', '0.292']],
    [0, 400, 540, 680, 810], 940, (i, j) => i === 4 && j > 0, 48);
  slides.push({ part: 'p5', sub: 'Refuse to Richness: build', short: 'R2R build', ax: [4],
    title: 'Grounding rewards shortened answers; a rubric term put\n**grounding and coverage above base**',
    cues: [],
    foot: foot(pp('r2r') + ' §3 · §4 · §6 Table 2 · App. B.1 · Limitations. creative is the OOD creative-writing win rate; grounded 2,000 is the Enhancing Reliability (arXiv:2512.08944) pool.'),
    body: flowCard([['grounded 2,000 + WildChat open 2,000', '4,000 prompts'], ['per-question rubric candidates', 'from GPT-5.4 and Gemini 3 Flash each', 1], ['GPT-OSS-120B merges them', 'required · optional key points'], ['GRPO · compare reward variants only', '0.5G + 0.4C + 0.1R (FACT-RUBRIC-REL)', 1]])
      + proof(800, '④ Controlled comparison: same 4B · prompts · setup, reward', sv(40, 60, 940, 250, tb)
        + inner(40, 310, 920, 18, 'Qwen3-4B; only the reward differs. FACT-RUBRIC-REL is the only variant to raise both grounding and OOD performance above base for both models. CL-bench: 0.126 → 0.136 (FACT-ONLY 0.090), and the order repeats on DeepSeek-R1-Distill-Llama-8B', 'b5 m'))
      + tail5(768, 172, 'Limitations: only two small open models, so larger models may react differently to hard grounding. FActScore closed-book grounding is near 0 for every variant, and FACT-RUBRIC-REL does not beat FACT-PROXY (0.308) on in-distribution grounding. No run variance is reported, and some DeepSeek numbers in §7 differ from Table 2',
        'in long-form factuality rewards, add grounding as a term and also reward missing information via per-question rubric coverage') });
}

/* ---------- PART 6 정리 ---------- */
{
  const H = ['Data', 'Year', 'Branch', 'Focus axes', 'Source and labels', 'Scale'];
  const cols = [220, 80, 210, 160, 540, 430];
  const A = [H, ['FactTune', '2023', 'Factual prefs', 'Verify', 'own-answer pairs · FActScore or confidence rank', '355 bios · 200 conditions (pairs n/a)'],
    ['FLAME', '2024', 'Factual prefs', 'Bound · Verify', 'pretrained 5-shot answers · separate factual pairs', '18,603 instr. + 4,211 factual pairs'],
    ['R-Tuning', '2023', 'Boundary labels', 'Bound', 'five QA · verification sets + sure / unsure', '31,493 (sum of five)'],
    ['Llama 3', '2024', 'Boundary labels', 'Bound', 'pretraining-snippet questions · multi-sample judge', 'closed']];
  slides.push({ part: 'p6', sub: 'Summary ① preferences · boundaries', short: 'Summary ①', cues: [],
    title: 'The preference and boundary branches put\n**what the model knows into labels**',
    foot: foot('FactTune pair count is given only as m·C(n,2)−k. R-Tuning size is the sum of "Actual Size Used" in App. A.1 Table 6.'),
    body: table(120, 352, cols, A, 92, 19, (i, j) => j === 3 && i > 0, .2) });
  const Bt = [H, ['SUM', '2025', 'RL abstention', 'Unans.', 'DeepScaleR + o3-mini unanswerable variants', '10% of 40,007 pool · test 246'],
    ['RLCR', '2025', 'RL abstention', 'Abstain', 'HotpotQA with 0 · 1 · 2 relevant paragraphs · Brier', '20,000 · Big-Math 15,000'],
    ['TruthRL', '2025', 'RL abstention', 'Abstain', 'CRAG · ternary LLM-judge verdicts', 'item count n/a'],
    ['L2RF', '2025', 'Long-form', 'Verify · Info', 'Llama-4-Maverick synthetic prompts · VeriScore', '7k (SFT 3k · RL 4k)'],
    ['Binary RAR', '2025', 'Long-form', 'Info · Keep', 'verifiable WildChat prompts · cached docs', 'prompts n/a · about 2,000 steps'],
    ['Refuse to Richness', '2026', 'Long-form', 'Info', 'grounded + WildChat · per-question rubric', '4,000 prompts']];
  slides.push({ part: 'p6', sub: 'Summary ② RL rewards · long-form', short: 'Summary ②', cues: [],
    title: 'The RL abstention branch dug into abstention\nand unanswerables, long-form **into information**',
    body: table(120, 352, cols, Bt, 80, 19, (i, j) => j === 3 && i > 0, .2) });
}
{
  const R = [['Tulu 3 SFT', 10983, '10,983'], ['Tulu 3 DPO', 10983, '10,983'], ['Olmo 3 Instruct SFT', 10957, '10,957'], ['Olmo 3 Instruct DPO', 2203, '2,203']];
  const g = R.map((r, i) => hbar(0, i * 58, 230, 380, r[0], r[1] / 11000, r[2], 'var(--soft2)')).join('');
  const NM = [['Llama 3', '2024-07', 'answer pretraining-snippet questions many times; refusal if consistently wrong · a few human labels for sensitive topics'],
    ['Phi-4', '2024-12', 'mostly right → (question, answer), mostly wrong → (question, refusal), fake questions → refusal, as SFT · DPO pairs'],
    ['Kimi K2', '2025-07', 'a sentence-level faithfulness judge catching unsupported factual claims as reward model · factuality also in the self-critique rubric reward']];
  slides.push({ part: 'p6', sub: 'Adoption, Dec 2026', short: 'Adoption',
    title: 'Open models reuse probe refusals and noncompliance\ndata; **research recipes reuse the SUM mix**',
    cues: [cue('Recipes closed', 'Factuality-specific post-training data for DeepSeek-V3.2 · Qwen3 · GLM · MiniMax · Nemotron could not be confirmed in their reports')],
    foot: foot('Llama 3, 2024, arXiv:2407.21783 §4.3.6 · Phi-4, 2024, arXiv:2412.08905 App. A.1 · Kimi K2, 2025, arXiv:2507.20534 §3.2.1 · §3.2.2 · Tulu 3, 2024, arXiv:2411.15124 Table 7 · Olmo 3, 2025, arXiv:2512.13961 Table 30 · Abstain-R1, 2026, arXiv:2604.17073 §3.3 · Enhancing Reliability, 2025, arXiv:2512.08944 §3.1 · From Refuse to Richness, 2026, arXiv:2608.12337 §3.'),
    body: cardS({ x: 120, y: 352, w: 900, h: 470, d: .2, cls: 'gl', head: 'Factuality data in open-model reports' },
        NM.map((m, i) => inner(32, 80 + i * 128, 836, 20, m[0] + ' <span class="m">' + m[1] + '</span>', 'b8') + inner(32, 112 + i * 128, 836, 18, m[2], 'b5')).join(''))
      + cardS({ x: 1040, y: 352, w: 760, h: 470, d: .35, head: 'CoCoNot prompts · reused unanswerables' }, sv(32, 80, 700, 230, g)
        + inner(32, 312, 696, 18, 'CoCoNot covers noncompliance with incomplete, unsupported and indeterminate requests (shared with deck 15). In research recipes, Abstain-R1 uses the SUM training split for RL, and Enhancing Reliability makes 25% of math problems unanswerable', 'b5 m'))
      + cardS({ x: 120, y: 838, w: 1680, h: 102, d: .5 }, inner(40, 30, 1600, 19, '<b class="g">So,</b> new factuality data should measure the boundary with the model’s own multiple samples and add refusals, and mix SUM-like unanswerable problems into RL', 'b5')) });
}
/* 남은 문제: 후보는 ①과 ②만 한 줄씩 */
{
  const cc = (x, d, head, p1, p2, st, on) => cardS({ x, y: 532, w: 830, h: 408, d, head, cls: on ? 'gl' : '' },
    inner(30, 76, 770, 18, '<b>① Where it was stuck</b>: ' + p1, 'b5') + inner(30, 196, 770, 18, '<b>② Key insight</b>: ' + p2, 'b5') + (st ? inner(30, 336, 770, 18, st, 'b5 m') : ''));
  const top = (html) => cardS({ x: 120, y: 352, w: 1680, h: 160, d: .15, head: 'Inherited limits' }, inner(40, 76, 1600, 19, html, 'b5'));
  slides.push({ part: 'p6', sub: 'Open problems ① abstention collapse', short: 'Open: collapse',
    title: 'One open problem: when a static ternary reward\n**collapses into abstaining on everything**',
    cues: [],
    foot: foot('KARL: Mitigating Hallucinations in LLMs via Knowledge-Boundary-Aware Reinforcement Learning, 2026, arXiv:2604.22779 Abstract · §1 · §2 · Abstention as an Action Can Kill Both the Reward Gradient and the KL Anchor, 2026, arXiv:2608.00301 Abstract · §7 · App. A.'),
    body: top('<b>TruthRL ⑤</b>: with a rule-based verifier it collapses into over-cautious mostly-abstaining behavior, and static knowledge probing cannot track a boundary that shifts during training. <b>RLCR ⑤</b>: it always answers and only adjusts confidence, never learning to abstain')
      + cc(120, .3, 'KARL · 2026-04', 'a static abstention reward blind to the model’s knowledge boundary loses accuracy to excess caution. A TruthRL-style static ternary reward ramps abstention up early and collapses into abstaining on every question (NQ, Llama-3.1-8B), after which within-group variance vanishes and training stalls', 'estimate the knowledge boundary online from response statistics within each GRPO group to adjust correct and abstain rewards, and explore the boundary first in a two-stage schedule to avoid the "abstention trap"', 'NQ hallucination −38.6% · accuracy +4.0%', 1)
      + cc(970, .4, 'Abstention collapse · 2026-07', 'under a +1 / −λ / 0 rule with abstention as a discrete action, the reward gradient and KL anchor vanish together through the same saturation factor, collapsing into refusing everything, and GRPO group normalization turns the designed penalty into an effective 1', 'always train reported confidence with a strictly proper score plus correctness reward, and decide abstention at deployment by thresholding the report (citing RLCR as the closest remedy)', 'reads TruthRL’s success as dodging collapse via λ=1 · retrieval-augmented data') });
  slides.push({ part: 'p6', sub: 'Open problems ② explanation and agents', short: 'Open: explanation',
    title: 'The other: saying what is missing after abstaining,\nand **getting search agents to abstain too**',
    cues: [cue('Creativity', 'HARPO (2026-10) turns on the writing reward only for outputs a generative hallucination RM finds hallucination-free, learning factuality and creativity together. It borders the 12 Writing deck')],
    foot: foot('Abstain-R1: Calibrated Abstention and Post-Refusal Clarification via Verifiable RL, 2026, arXiv:2604.17073 Abstract · §3.3 · §4 · To Answer or to Abstain (AWA-RL), 2026, arXiv:2607.10738 Abstract · §1.'),
    body: top('<b>SUM ⑤</b>: only math reasoning and a few factual QA sets, with abstention measured by exact match on boxed "' + IDK + '". AWA-RL notes that earlier abstention methods like SUM stay in single-turn QA')
      + cc(120, .3, 'Abstain-R1 · 2026-04', 'existing abstention training gives generic refusals or suggests follow-up questions, without checking that the explanation names the missing key information', 'on unanswerable queries, a reward of 0.3 for boxed "' + IDK + '" plus 0.7 if a verifier accepts the explanation of what is missing teaches abstention and explanation together', 'reuses the SUM training split for RL · a 3B abstains and explains on par with DeepSeek-R1', 1)
      + cc(970, .4, 'AWA-RL · 2026-07', 'search-agent RL rewards only correct answers and does not punish made-up answers when search fails. Earlier abstention methods ignore multi-turn settings where tool use shifts the capability boundary', 'adjust the abstention reward dynamically from per-query prior ability and on-policy observations', 'precision up to +10.3% · borders the 07 Search agent deck') });
}

/* ---------- 마무리 ---------- */
slides.push({ part: 'end', plain: true, title: 'End', short: 'End', cues: [],
  body: el({ cls: 'end-t' }, 'End') });

/* 데이터 장마다 오른쪽 위에 축 띠를 붙인다 */
slides.forEach((sl) => { if (sl.ax) { sl.body += axBand(sl.ax); delete sl.ax; } });

window.DECK = { parts: PARTS, slides };
