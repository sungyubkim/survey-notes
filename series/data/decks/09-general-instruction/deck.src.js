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
  { id: 'cover', tag: '', name: '표지' },
  { id: 'p1', tag: 'PART 1', name: '개요' },
  { id: 'p2', tag: 'PART 2', name: '2022~23 출발' },
  { id: 'p3', tag: 'PART 3', name: '2024 프롬프트' },
  { id: 'p4', tag: 'PART 4', name: '공개 mix · 재생성' },
  { id: 'p5', tag: 'PART 5', name: '정리' },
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
 * 프롬프트 한 건이 학습 데이터가 되는 경로. 이 deck은 SFT 데이터만 다루므로 갈림이 없다. 칸 아래 회색 글자는 축 띠의 축 이름이다. 점선 칸은 일부 데이터에만 있다. */
/* 칸: [x, y, w, h, 이름, 바꾼 PART, 점선, 칸 아래 축 이름] */
const PMAP = {
  human: [0, 214, 128, 44, '사람 작성', [2], 0], real: [0, 308, 128, 44, '실제 로그', [3, 4], 0, '출처'], synth: [0, 402, 128, 44, '모델 합성', [2, 3], 0],
  div: [170, 308, 128, 44, '다양성 장치', [2, 3, 4], 0, '다양성'], resp: [320, 308, 128, 44, '응답 생성', [2, 4], 0, '응답'], turn: [470, 308, 128, 44, '다중 턴', [2, 4], 1, '대화'], filt: [620, 308, 128, 44, '거름 · 오염', [2, 3, 4], 0, '오염'],
  mix: [770, 308, 128, 44, '공개 mix', [4], 0, '공개'], sft: [920, 308, 128, 44, 'SFT 학습', null, 0] };
/* r = 0: [PART 번호, 이름, 바꾼 칸], r = PART 번호: [데이터, 가리키는 칸, 바꾼 것] */
const PNOTES = {
  0: [[2, 'PART 2 2022~23 출발', '모델 합성 · 사람 정선 · 다중 턴'], [3, 'PART 3 2024 프롬프트', '실제 로그, template · persona 합성'], [4, 'PART 4 공개 mix · 재생성', '최신 교사 응답, 대화 구조, 공개 mix']],
  2: [['Self-Instruct', ['synth', 'div', 'filt'], 'seed 175개에서 과제 생성, 걸러 되돌림'], ['LIMA', ['human', 'resp'], '사람이 고른 1,000개, 응답 문체 통일'], ['UltraChat', ['synth', 'turn'], '사용자 모델이 이어 가는 다중 턴']],
  3: [['WildChat', ['real', 'filt'], '동의 받은 실제 대화, 익명화 · 독성 표시'], ['Magpie', ['synth', 'div'], 'user 차례 직전 template만 입력'], ['PersonaHub', ['synth', 'div'], '프롬프트에 persona를 붙인 합성']],
  4: [['SmolTalk', ['resp', 'turn', 'mix'], '405B 교사, system prompt · 3턴'], ['Infinity Instruct', ['div', 'filt', 'mix'], '능력 라벨 선별 + 지시 진화'],
    ['Olmo 3', ['real', 'resp', 'mix'], 'GPT-4.1 응답, WildChat 확대'], ['Nemotron 3 Nano', ['real', 'resp', 'turn'], '교사 3종 응답 + 사용자 시뮬레이션']] };
/* 고정 선: 세 출처가 공통 경로로 모여 SFT로 간다. 고리: 거른 과제와 진화한 지시를 다시 생성에 쓴다(Self-Instruct · Infinity Instruct) */
const PWIRES = (() => { const ar = (x1, y1, x2, y2) => AR(x1, y1, x2, y2, 'var(--mute)', 2), ln = (x1, y1, x2, y2) => L(x1, y1, x2, y2, 'stroke:var(--mute);stroke-width:2');
  return B(-20, 110, 1270, 480, 'var(--line)', 'var(--soft)', 20) + T(0, 140, '프롬프트 한 건이 학습 데이터가 되기까지', { a: 'start', z: 17, b: 700, c: 'mute' })
    + ln(128, 236, 146, 236) + ln(128, 424, 146, 424) + ln(146, 236, 146, 424) + ar(128, 330, 169, 330)
    + [298, 448, 598, 748, 898].map((a) => ar(a, 330, a + 21, 330)).join('')
    + ln(684, 308, 684, 274) + ln(684, 274, 234, 274) + ar(234, 274, 234, 307) + T(250, 264, '거른 과제 · 진화한 지시를 다시 생성에', { a: 'start', z: 16, b: 700, c: 'mute' }); })();
const PMAPCFG = { M: PMAP, notes: PNOTES, wires: PWIRES, nx: 1300, ny: 350, z: 18, sub: '파이프라인 지도',
  foot: ['초록 테두리 = 이 deck의 데이터가 바꾼 칸, 번호 = 바꾼 PART. 칸 아래 회색 글자는 축 띠의 축 이름. 점선 칸은 일부 데이터에만 있음. 데이터마다 거치지 않는 칸이 있는 개념도.',
    '초록 테두리 = 이 PART의 데이터가 바꾼 칸, 번호 = 오른쪽 데이터, 흐린 글자 = 다른 PART에서 바꾼 칸. 칸 아래 회색 글자는 축 띠의 축 이름. 점선 칸은 일부 데이터에만 있음.'] };
/* 샘플 안의 줄: 글자 크기 z, 색 class */
const ln = (x, y, w, z, html, cls) => inner(x, y, w, z, html, cls || 'b5');
/* 샘플 안의 코드 블록: 줄 배열을 회색 판 위에 쓴다 */
const code = (x, y, w, lines, z) => { z = z || 19; return '<div class="abs" style="left:' + x + 'px;top:' + y + 'px;width:' + w + 'px;height:' + (lines.length * z * 1.6 + 24) + 'px;border-radius:10px;background:var(--soft)"></div>'
  + lines.map((t, i) => inner(x + 20, y + 12 + i * z * 1.6, w - 40, z, t, 'b7 nw')).join(''); };
/* 축 띠: 6칸 중 on에 든 칸만 초록 */
const AX = ['출처', '다양성', '응답', '대화', '오염', '공개'];
const AXN = ['프롬프트 출처', '프롬프트 다양성 장치', '응답 품질과 교사', '대화 구조', '오염 · 안전 관리', '재현 가능한 공개 단위'];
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
slides.push({ part: 'cover', plain: true, title: 'General Instruction', short: '표지', cues: [],
  body: el({ cls: 'cover-green', rel: true, k: 'wipe' }) + coverBlocks()
    + el({ cls: 'cover-meta', d: .5 }, '2026-12')
    + el({ tag: 'h1', cls: 'cover-title', d: .45, style: 'top:360px;font-size:104px;line-height:1.15' }, 'General Instruction')
    + el({ x: 128, y: 700, d: .8, cls: 'b7', style: 'font-size:30px;color:var(--k)' }, 'Self-Instruct에서 응답 재생성 mix까지 · 핵심 데이터 11개') });

/* ---------- PART 1 개요 ---------- */
{
  const K = [['합성 프롬프트 갈래', '2022-12 ~ 2024-06', '프롬프트도 응답도 LLM이', 'seed 부트스트랩에서 <b class="g">template · persona 합성으로</b> 분포를 넓혔습니다', [['Self-Instruct', 'seed 175개'], ['UltraChat', '사용자 모델'], ['Magpie', 'template만'], ['PersonaHub', 'persona 조건']], 'gl'],
    ['정선 갈래', '2023-05', '양 대신 고른 1,000개', '입력 다양성과 <b>응답 문체 일관성이</b> 양보다 중요하다고 반론했습니다', [['LIMA', '표면적 정렬 가설']], ''],
    ['실제 사용자 로그 갈래', '2024-05', '실제 분포를 동의 받아', '무료 ChatGPT 대가로 <b class="am">opt-in 동의 로그를</b> 공개했습니다', [['WildChat', '동의 · 독성 표시']], ''],
    ['공개 mix · 재생성 갈래', '2024-11 ~ 2025-12', '섞고 응답을 다시 만듦', 'skill별로 섞고 오염을 거른 뒤 <b class="bl">최신 교사 응답을</b> 붙입니다', [['Tulu 3', '17 deck'], ['SmolTalk · Infinity', '교사 · 선별'], ['Olmo 3 · Nemotron 3', '재생성 · 시뮬레이션']], '']];
  slides.push({ part: 'p1', sub: '결론', title: '일반 SFT 데이터는 프롬프트를 어디서 얻나와\n**응답을 누가 다시 만드나로** 경쟁했습니다', short: '결론',
    cues: [cue('범위', '검증 가능한 제약 IF는 10, 다국어는 13, preference는 14, 혼합 비율은 17 deck에서 다룹니다')],
    body: K.map((k, i) => cardS({ x: 120 + i * 425, y: 352, w: 405, h: 440, d: .2 + i * .1, cls: k[5], head: k[0] },
      inner(26, 76, 355, 18, k[1], 'b7 m') + inner(26, 106, 355, 24, k[2], 'b8') + inner(26, 148, 355, 19, k[3], 'b5')
      + sep(244) + k[4].map((m, j) => inner(26, 258 + j * 42, 355, 18, '<b>' + m[0] + '</b> <span class="m">' + m[1] + '</span>', 'b5')).join(''))).join('')
      + cardS({ x: 120, y: 812, w: 1680, h: 128, d: .6, cls: 'gl', head: '2026년 12월 표준' },
        inner(40, 78, 1600, 20, '실제 사용자 프롬프트(WildChat · LMSYS) + 최신 교사 응답 재생성 + LLM 사용자 시뮬레이션 multi-turn입니다. 단, 응답만 바꾼 통제 비교는 Self-Instruct와 Magpie에만 있습니다', 'b5')) });
}
/* 동기 ① 합성의 쏠림 */
{
  const G5 = ['고객에게 배송 지연을 알리는 이메일을 써 줘', '팀장에게 보고서가 늦어진다고 알리는 이메일을 써 줘', '공급업체에 주문 취소를 알리는 이메일을 써 줘', '동료에게 회의 일정 변경을 알리는 이메일을 써 줘'];
  slides.push({ part: 'p1', sub: '왜 어려운가 ① 합성의 쏠림', short: '동기: 쏠림',
    title: '합성 프롬프트는 같은 seed에서\n**비슷한 지시로 몰립니다**',
    cues: [cue('이어지는 장', 'Magpie · PersonaHub · Infinity Instruct가 이 쏠림을 seed 대신 다른 장치로 풉니다')],
    foot: foot('지시는 설명용 예시. 근거는 Magpie 부록 F.2 · Tulu 3 §3.1.2 · Self-Instruct §8.'),
    body: cardS({ x: 120, y: 352, w: 720, h: 588, d: .2, head: 'seed 하나에서 뽑은 지시 넷' },
        inner(30, 84, 660, 19, 'seed: "거래처에 납기 지연을 알리는 이메일을 써 줘"', 'b8')
        + G5.map((g, i) => '<div class="abs" style="left:30px;right:30px;top:' + (138 + i * 70) + 'px;height:58px;border-radius:12px;background:var(--soft)"></div>' + inner(52, 154 + i * 70, 620, 19, g, 'b5')).join('')
        + inner(30, 440, 660, 19, '주제만 바뀌고 "~을 알리는 이메일" 형식은 그대로입니다', 'b8 am'))
      + cardS({ x: 870, y: 352, w: 930, h: 588, d: .35, cls: 'gl', head: '원문이 지적한 쏠림' },
        ev([['seed 패턴', 'Self-Instruct로 만든 지시는 형식이 seed 지시의 패턴에 묶입니다 (Magpie)'], ['mode collapse', '합성하는 LM은 반복되는 패턴에 빠집니다 (Tulu 3)'], ['자주 본 과제', 'LM이 자주 본 과제로 이득이 쏠려 드문 지시에 약합니다 (Self-Instruct 한계 절)']], 0)
        + inner(40, 508, 850, 19, '<b class="g">그래서</b> 합성 프롬프트는 seed를 늘리는 대신 다른 다양성 장치로 넓힙니다', 'b5')) });
}
/* 동기 ② 실제 사용자 */
{
  const tag = (x, s) => '<span class="abs b7" style="left:' + x + 'px;top:0;padding:4px 12px;border-radius:8px;background:var(--soft);font-size:18px">' + s + '</span>';
  slides.push({ part: 'p1', sub: '왜 어려운가 ② 실제 사용자', short: '동기: 실제 로그',
    title: '실제 사용자 프롬프트는 분포가 맞지만\n**동의 · 독성 · 오염 문제를** 함께 가져옵니다',
    cues: [cue('이어지는 장', 'WildChat이 동의와 독성 표시를, Tulu 3(17 deck)가 오염 제거를 맡습니다')],
    foot: foot('대화는 설명용 예시. 수치는 WildChat §4 · Tulu 3 §3.1.1 · Table 37.'),
    body: cardS({ x: 120, y: 352, w: 720, h: 588, d: .2, head: '실제 로그 한 건' },
        say(30, 88, 660, 'U', '이거 메일 좀 다듬어줘 ㅠ 내일 아침까지 김OO 팀장(010-…)한테 보내야함', 'b5')
        + say(30, 172, 660, 'A', '네, 정중한 어조로 다듬으면 …', 'b5 m')
        + say(30, 226, 660, 'U', '더 짧게. 그리고 영어로도', 'b5')
        + '<div class="abs" style="left:30px;top:300px;width:660px;height:40px">' + tag(0, '구어체 · 오타') + tag(170, '개인정보') + tag(300, '여러 턴') + tag(430, '여러 언어') + '</div>'
        + inner(30, 440, 660, 19, '모델이 지은 프롬프트에는 없는 모습이지만, 그대로 공개하거나 학습에 쓸 수 없습니다', 'b8 am'))
      + cardS({ x: 870, y: 352, w: 930, h: 588, d: .35, cls: 'gl', head: '원문이 잰 문제' },
        ev([['10.46%', 'WildChat 사용자 턴 중 독성으로 표시된 비율'], ['동의 없음', 'ShareGPT는 학습 사용 동의 없이 공유돼 Tulu 3가 빼고 WildChat으로 바꿨습니다'], ['46.5%', '평가 세트 AlpacaEval 중 LMSYS-Chat-1M 프롬프트와 겹친 비율 (Tulu 3)']], 2)
        + inner(40, 508, 850, 19, '<b class="g">그래서</b> 실제 로그는 동의 받은 것만 쓰고 독성 표시와 평가 세트 오염 제거를 함께 합니다', 'b5')) });
}
/* 동기 ③ 응답 */
{
  slides.push({ part: 'p1', sub: '왜 어려운가 ③ 응답', short: '동기: 응답',
    title: '프롬프트가 같아도\n**응답을 누가 쓰느냐에 따라** 학생이 달라집니다',
    cues: [cue('이어지는 장', 'LIMA는 응답 문체를, Olmo 3와 Nemotron 3 Nano는 교사 교체를 다룹니다')],
    foot: foot('응답은 설명용 예시. 수치는 Self-Instruct §4.5(그림 수치) · Magpie 부록 F.5 Table 14(AlpacaEval 2 LC).'),
    body: cardS({ x: 120, y: 352, w: 720, h: 588, d: .2, head: '같은 프롬프트, 두 응답' },
        say(30, 88, 660, 'U', '오늘 회의록을 세 줄로 요약해 줘 [회의록]', 'b8')
        + '<div class="abs" style="left:30px;right:30px;top:150px;height:120px;border-radius:12px;background:var(--soft)"></div>'
        + inner(52, 162, 620, 18, '응답 A (약한 교사)', 'b8 m') + inner(52, 196, 620, 19, '회의에서 여러 안건이 논의되었습니다.', 'b5')
        + '<div class="abs" style="left:30px;right:30px;top:290px;height:120px;border-radius:12px;background:var(--gs)"></div>'
        + inner(52, 302, 620, 18, '응답 B (강한 교사)', 'b8 g') + inner(52, 336, 620, 19, '1. 출시일 3월 2일 확정 2. QA 인원 2명 추가 3. 다음 회의 금요일', 'b5')
        + inner(30, 440, 660, 19, 'A로 배운 학생은 요약 대신 얼버무리는 법을 배웁니다', 'b8 am'))
      + cardS({ x: 870, y: 352, w: 930, h: 588, d: .35, cls: 'gl', head: '응답만 바꾼 비교' },
        ev([['+10%', 'Self-Instruct: 같은 지시의 출력만 InstructGPT003으로 다시 만든 결과'], ['22.66 → 15.01', 'Magpie: 같은 프롬프트에서 응답 생성기를 Qwen2-7B-Instruct로 바꾼 결과'], ['통제 비교 없음', 'Olmo 3 · Nemotron 3 Nano: 응답을 최신 교사로 다시 만들었다고만 적습니다']], 1)
        + inner(40, 508, 850, 19, '<b class="g">그래서</b> 데이터를 비교할 때는 프롬프트 출처와 응답 생성기를 따로 바꿔 봅니다', 'b5')) });
}
/* 계보도: 행은 시기, 화살표 라벨은 앞 데이터의 남은 한계. 괄호는 그 한계를 지적한 논문이고 "출처:"는 문제가 앞 노드가 아닌 곳에서 왔음을 뜻한다 */
{
  const W = 210, H = 50, C = { si: 760, lima: 200, uc: 520, wc: 1300, mp: 760, ph: 1060, t3: 1300, st: 680, ii: 960, o3: 1000, n3: 1300 };
  const RY = [0, 92, 178, 262, 346, 430, 514], CY = 582;
  const RL = ['2022-12', '2023-05', '2024-05', '2024-06', '2024-11', '2025-02~06', '2025-12'];
  const ST = { s: [NEW, 'var(--gs)'], k: [INK, 'var(--soft)'], a: [SUB, 'var(--soft)'], r: [BLUE, 'var(--bs)'], c: ['var(--soft2)', 'none'] };
  const X = (c) => C[c] - W / 2, Y = { si: 0, lima: 1, uc: 1, wc: 2, mp: 3, ph: 3, t3: 4, st: 5, ii: 5, o3: 6, n3: 6 };
  const nd = (c, name, sub, k) => { const x = X(c), y = RY[Y[c]]; return B(x, y, W, H, ST[k][0], ST[k][1], 10) + T(x + W / 2, y + 22, name, { z: 19, b: 800 }) + T(x + W / 2, y + 43, sub, { z: 15, b: 500, c: 'mute' }); };
  let s = RL.map((r, i) => T(0, RY[i] + 31, r, { a: 'start', z: 16, b: 700, c: 'mute' })).join('') + T(0, CY + 27, '2026 후보', { a: 'start', z: 16, b: 700, c: 'mute' });
  s += [['si', 'Self-Instruct', 'seed 175개 부트스트랩', 's'], ['lima', 'LIMA', '정선 1,000개', 'k'], ['uc', 'UltraChat', '사용자 모델 대화', 's'],
    ['wc', 'WildChat', 'opt-in 실제 로그', 'a'], ['mp', 'Magpie', 'template만 입력', 's'], ['ph', 'PersonaHub', 'persona 10억 개', 's'],
    ['t3', 'Tulu 3', 'skill별 mix (17 deck)', 'r'], ['st', 'SmolTalk', 'MagPie-Ultra (02)', 'r'], ['ii', 'Infinity Instruct', '선별 · evolution (06)', 'r'],
    ['o3', 'Olmo 3', 'GPT-4.1 재생성', 'r'], ['n3', 'Nemotron 3 Nano', '사용자 시뮬레이션', 'r']].map((a) => nd.apply(null, a)).join('');
  s += [['IF-Chat-v3', 'GenRM 선별'], ['PersonaForge', '사용자 시뮬레이터'], ['PersonaFactory', '사용자 문체'], ['Vela', '행동 로그'], ['CoDIT', '대조 디코딩'], ['TuluTalk', 'mix 품질 측정']]
    .map((c, i) => B(120 + i * 260, CY, 245, 42, ST.c[0], ST.c[1], 10, 1) + T(242 + i * 260, CY + 19, c[0], { z: 17, b: 800, c: 'mute' }) + T(242 + i * 260, CY + 37, c[1], { z: 14, b: 500, c: 'mute' })).join('');
  const E = (x1, y1, x2, y2, c, d) => AR(x1, y1, x2, y2, c, 2.5, d);
  /* 꺾인 화살표: 마지막 구간에만 화살촉 */
  const PL = (pts, c, d) => '<polyline points="' + pts.slice(0, -1).map((p) => p.join(',')).join(' ') + '" style="fill:none;stroke:' + c + ';stroke-width:2.5' + (d ? ';stroke-dasharray:7 5' : '') + '"/>'
    + E(pts[pts.length - 2][0], pts[pts.length - 2][1], pts[pts.length - 1][0], pts[pts.length - 1][1], c, d);
  const lab = (x, y, lines, a, c) => lines.map((t, i) => T(x, y + i * 17, t, { a, z: 14, b: 600, c: c || 'ink' })).join('');
  const e = lab(X('si') + W + 14, 6, ['출처: 사람 데이터의 비용 · 좁은 과제(외부)'], 'start', 'mute')
    /* 1 Self-Instruct → LIMA */ + PL([[X('si'), 20], [C.lima, 20], [C.lima, RY[1] - 2]], NEW) + lab(430, 11, ['출력 정답 58% · 양 위주 생성 (LIMA 지적)'], 'middle')
    /* 4 Self-Instruct → UltraChat */ + E(700, H, 580, RY[1] - 2, NEW) + lab(560, 64, ['단일 턴 · 평균 69.8 토큰 (UltraChat)'], 'end')
    /* 3 LIMA → UltraChat */ + E(X('lima') + W, RY[1] + 25, X('uc') - 2, RY[1] + 25, NEW) + lab(360, RY[1] + H + 20, ['소량 정선은 Vicuna 못 넘음', '(UltraChat 지적)'], 'middle')
    /* 5 Self-Instruct → Magpie */ + E(C.si, H, C.mp, RY[3] - 2, NEW) + lab(C.si + 12, 112, ['seed 패턴에 묶인 형식', '(Magpie 지적)'], 'start')
    /* 6 UltraChat → Magpie */ + E(580, RY[1] + H, X('mp') + 20, RY[3] - 2, NEW) + lab(630, 232, ['첫 발화 설계에 기대는 합성', '(Magpie 지적)'], 'end')
    /* 8 Self-Instruct → PersonaHub */ + E(X('si') + W, 40, C.ph - 50, RY[3] - 2, NEW) + lab(932, 178, ['다양성이 seed를 못 넘음', '(PersonaHub 지적)'], 'end')
    /* 2 Self-Instruct → WildChat */ + E(X('si') + W, 20, X('wc') + 40, RY[2] - 2, 'var(--mute)') + lab(1010, 42, ['모델이 지은 단일 턴 프롬프트', '(WildChat: Alpaca 지목)'], 'start')
    + lab(X('wc') + W + 12, 166, ['출처: 실제 사용 데이터', '비공개(외부)'], 'start', 'amber')
    /* 7 WildChat → Magpie */ + E(X('wc'), RY[2] + 36, X('mp') + W - 10, RY[3] - 2, SUB) + lab(1185, 190, ['사람 로그는 수집 비용', '(Magpie 지적)'], 'end')
    /* 9 WildChat ⇢ PersonaHub (재료) */ + E(X('wc') + 10, RY[2] + H, X('ph') + W - 15, RY[3] - 2, 'var(--mute)', 1)
    /* 11 WildChat → Tulu 3 */ + E(C.wc, RY[2] + H, C.t3, RY[4] - 2, SUB) + lab(C.wc + 12, 274, ['ShareGPT 대체 · 실제 로그는', '평가와 겹침 (Tulu 3 지적)'], 'start')
    /* 10 PersonaHub → Tulu 3 */ + E(X('ph') + W - 30, RY[3] + H, X('t3') - 2, RY[4] + 25, BLUE) + lab(1120, 334, ['출처: 합성의 mode collapse', '(Tulu 3) → persona 채택'], 'end', 'blue')
    /* 12 Magpie → SmolTalk */ + E(C.mp - 40, RY[3] + H, C.st + 10, RY[5] - 2, BLUE) + lab(692, 362, ['70B 교사 · system prompt 없음', '· 수학 약함 (SmolLM2 지적)'], 'end')
    /* 13 Magpie → Infinity */ + E(X('mp') + W - 30, RY[3] + H, C.ii - 35, RY[5] - 2, BLUE) + lab(907, 376, ['출처: 좁은 도메인 공개 데이터', '· 넘을 기준 MAGPIE-Pro'], 'start', 'blue')
    /* 16 WildChat ⇢ Olmo 3 (재료) */ + E(X('wc') + 30, RY[2] + H, C.o3 + 60, RY[6] - 2, 'var(--mute)', 1)
    /* 14 Tulu 3 → Olmo 3 */ + E(X('t3') + 25, RY[4] + H, C.o3 + 80, RY[6] - 2, BLUE) + lab(1316, 442, ['옛 응답 · 평균 2.4턴', '(Olmo 3는 한계로', '서술 안 함)'], 'end')
    /* 15 Tulu 3 → Nemotron */ + E(C.t3 + 30, RY[4] + H, C.n3 + 30, RY[6] - 2, BLUE) + lab(C.t3 + 42, 442, ['multi-turn 부족', '(Tulu 3 §8.3) · Nemotron은', 'IF 방법만 인용'], 'start')
    /* 16 WildChat ⇢ Nemotron (재료) */ + PL([[X('wc') + W, RY[2] + 25], [1620, RY[2] + 25], [1620, RY[6] + 25], [X('n3') + W + 2, RY[6] + 25]], 'var(--mute)', 1)
    + lab(1608, 330, ['재료: 프롬프트 원천', '· 응답은 재생성'], 'end', 'mute');
  const LG = [['s', '합성 프롬프트'], ['k', '정선'], ['a', '실제 사용자 로그'], ['r', '공개 mix · 재생성'], ['c', '2026 후보(남은 문제 장)']];
  const lg = LG.map((g, i) => { const x = (i % 2) * 210, y = Math.floor(i / 2) * 34; return B(x, y, 28, 22, ST[g[0]][0], ST[g[0]][1], 6, g[0] === 'c') + T(x + 38, y + 18, g[1], { a: 'start', z: 16, b: 600 }); }).join('');
  slides.push({ part: 'p1', sub: '계보도', title: 'Self-Instruct에서 네 갈래가 나왔고\n**공개 mix가 재생성으로** 묶었습니다', short: '계보도',
    cues: [cue('읽는 법', '라벨은 앞 데이터의 남은 한계이고 괄호는 그 한계를 지적한 논문입니다. "출처:"는 문제가 앞 노드가 아닌 곳에서 왔다는 뜻이고, 점선은 원천 재료로만 쓴 관계입니다')],
    foot: foot('라벨 근거: LIMA §2.2, UltraChat §1 · Table 5, WildChat §1, Magpie §1 · 부록 F.2, PersonaHub §1 · §4.3, Tulu 3 §3.1.1 · §3.1.2 · §8.3 · Table 37, SmolLM2 §5.1, Infinity Instruct Abstract · §3.2, Olmo 3 §5.2, Nemotron 3 Nano §3.1.2. 노드 괄호는 출간 월.'),
    body: svg(1376, 196, 424, 110, G(.1, lg)) + svg(120, 322, 1680, 626, G(.15, s) + G(.3, e)) });
}
/* 차별점 축 */
{
  const axCard = (x, w, i, def, ex, rival, d) => cardS({ x, y: 352, w, h: 588, d, head: AXN[i] },
    sv(30, 84, w - 60, 50, axStrip(0, 0, [i])) + inner(30, 146, w - 60, 21, def, 'b7')
    + '<div class="abs" style="left:30px;right:30px;top:226px;height:206px;border-radius:12px;background:var(--soft)"></div>' + inner(52, 242, w - 104, 19, ex, 'b5')
    + inner(30, 454, w - 60, 19, rival, 'b5 m'));
  slides.push({ part: 'p1', sub: '차별점 축 ① 프롬프트 쪽', short: '축: 프롬프트',
    title: '프롬프트 쪽 세 축은 출처, 다양성 장치,\n**오염 · 안전 관리**입니다',
    cues: [cue('축 띠 읽는 법', '데이터 장 오른쪽 위의 여섯 칸 띠는 이 장과 다음 장의 여섯 축이고, 그 데이터가 깊게 판 축만 초록으로 칠합니다')],
    foot: foot('예시 상자의 값은 설명용 예.'),
    body: axCard(120, 540, 0, '프롬프트를 사람이 썼나, LLM이 지었나', '<b>실제 사용자</b>: WildChat · LMSYS 로그<br><b>사람 정선</b>: Stack Exchange · wikiHow<br><b>LLM 합성</b>: seed · template · persona', '경쟁 지점: 실제 분포에 가까운가, 동의 문제 없이 공개할 수 있는가', .2)
      + axCard(690, 540, 1, '합성 프롬프트가 한쪽으로 몰리지 않게 하는 장치', 'seed 부트스트랩<br>→ 첫 발화 영역 설계<br>→ template만 주기<br>→ persona 조건 · 능력 라벨', '경쟁 지점: 같은 생성 비용으로 얼마나 넓게 덮는가', .32)
      + axCard(1260, 540, 4, '평가 세트 겹침 · 독성 · 개인정보를 거르는가', '"평가 문항과 8-gram이 겹치면 제거"<br>"독성 대화에 표시"<br>"IP는 해시로 익명화"', '경쟁 지점: 공개 mix가 벤치마크 점수를 부풀리지 않는다는 신뢰', .44) });
  slides.push({ part: 'p1', sub: '차별점 축 ② 응답 쪽', short: '축: 응답',
    title: '응답 쪽 세 축은 응답 교사, 대화 구조,\n**공개 단위**입니다',
    cues: [],
    foot: foot('예시 상자의 값은 설명용 예.'),
    body: axCard(120, 540, 2, '응답을 누가 어떻게 만드는가', '사람 정선<br>→ 단일 교사<br>→ 여러 교사 중 judge 선별<br>→ 옛 응답을 최신 교사로 재생성', '경쟁 지점: 적은 양으로 품질을 얻는가, 교사 교체를 싸게 반복하는가', .2)
      + axCard(690, 540, 3, '단일 턴인가, 사용자를 흉내 낸 multi-turn인가', '<b>1턴</b>: U → A<br><b>multi-turn</b>: U → A → <b>사용자 모델</b> U → A<br><b>system prompt</b>: "당신은 코딩 튜터입니다"', '경쟁 지점: 여러 턴에서 맥락을 유지하는 능력', .32)
      + axCard(1260, 540, 5, '단일 데이터셋인가, 출처표를 가진 skill별 mix인가', 'subset 이름 · 원천 · 라이선스 · 개수를 표로 공개<br>예: "WildChat 302,406 · FLAN v2 89,981"', '경쟁 지점: 다른 팀이 그대로 쓰고 일부만 바꿀 수 있는가', .44) });
}

mapSlide(PMAPCFG, 'p1', 0, '범용 지시 데이터는 프롬프트 출처부터 응답 · mix까지\n**파이프라인의 다른 칸**을 바꿨습니다', '파이프라인 지도');

/* ---------- PART 2 2022~23 출발 ---------- */
mapSlide(PMAPCFG, 'p2', 2, '2022~23 출발점은 **합성 · 정선 · 다중 턴**으로\n세 칸을 각각 열었습니다', '출발 지도');
/* 논문마다 첫 장(변화 장)의 위쪽 띠에 ① 막힌 점과 ② 핵심 통찰, 마지막 장에 ④ 근거(조건 포함)와 ⑤ 남은 한계를 둔다 */
chg({ part: 'p2', sub: 'Self-Instruct: 변화', short: 'Self-Instruct 변화', ax: [0, 1],
  title: 'Self-Instruct는 사람이 쓴 NLP 과제를\n**모델이 지은 지시 · 입력 · 출력으로** 바꿨습니다',
  why: 'instruction-tuned 모델은 사람이 쓴 지시 데이터(PromptSource · SuperNI)에 기대는데, 모으기 비싸고 사람이 떠올리는 과제가 대중적인 NLP 과제에 몰려 좁습니다. 원 GPT3는 SuperNI unseen 과제에서 ROUGE-L 6.8입니다',
  key: '사전학습 LM이 seed 175개에서 출발해 지시 · 입력 · 출력을 만들고 저품질 · 중복을 걸러 풀에 되돌리면, 사람 주석 없이도 사람 데이터보다 넓은 과제 분포를 얻는다고 봤습니다',
  head: '사람 주석 없이 지시 데이터를 늘리려면?',
  left: ['앞 데이터: 사람이 쓴 NLP 과제 (SuperNI)', code(22, 56, 640, ['Definition: 리뷰 감정을 positive / negative로 분류', 'Input: 배송은 빨랐지만 포장이 엉망이었다', 'Output: negative'], 18)
    + ln(22, 236, 640, 21, '과제가 분류 · 추출 같은 NLP 과제에 몰림', 'b8 am')],
  op: 'seed 175개에서 모델이 생성, 걸러서 풀에 되돌림', metric: 'SuperNI ROUGE-L, 같은 GPT3', B: [37.9, '37.9 (T0 학습)'], A: [39.9, '39.9'], keep: 'GPT3 175B · SuperNI unseen 평가',
  right: ['Self-Instruct가 지은 과제', code(22, 56, 660, ['Instruction: 친구의 승진을 축하하는 짧은 메시지를 써 줘', 'Input: (없음)', 'Output: 승진 축하해! 그동안의 노력이 …'], 18)
    + ln(22, 236, 660, 20, '기존 지시와 너무 비슷하면 버리고 나머지를 풀에 추가', 'b8 g')],
  foot: foot(pp('si') + ' Abstract · §1 · §3.2 · Table 3. 과제는 설명용 예시. 막대는 구축 장 ④와 같은 값이고, Before 막대는 SuperNI가 아니라 T0 데이터로 학습한 GPT3(원 GPT3 6.8). 막대는 0에서 시작.') });
{
  const bars = vbars([['원 GPT3', 6.8, 'var(--soft2)', '6.8'], ['T0 학습', 37.9, 'var(--soft2)', '37.9'], ['Self-Instruct', 39.9, NEW, '39.9', 'g'], ['InstructGPT001', 40.8, 'var(--soft2)', '40.8']], 0, 3.6, 50, 220, 150, 200);
  slides.push({ part: 'p2', sub: 'Self-Instruct: 구축', short: 'Self-Instruct 구축', ax: [0, 1],
    title: '사람 지시가 비싸고 좁아 모델이 짓게 하자\nSuperNI에서 **T0 학습보다** 높았습니다',
    cues: [],
    foot: foot(pp('si') + ' §3.1 Table 1 · §3.3 Table 2 · §4.2 · §4.3 Table 3 · §4.4 · §4.5 · §8. 기준선(T0 · SuperNI)은 생성 데이터와 비슷한 규모로 50K instance를 샘플링했고 Self-Instruct는 생성 데이터 전체로 학습.'),
    body: flowCard([['seed 과제 175개', '사람이 작성'], ['GPT3가 새 지시 생성', '', 1], ['입력 · 출력 생성', '분류 과제면 출력부터'], ['저품질 · 중복 필터 → 풀에 추가', '지시 52,445 · instance 82,439', 1]])
      + proof(800, '④ 통제 비교: 같은 GPT3 175B · SuperNI unseen ROUGE-L', sv(40, 64, 920, 250, bars)
        + inner(40, 316, 920, 18, '사용자 지향 지시 252개 사람 평가에서도 T0 · SuperNI 학습보다 앞서고, 조금 불완전한 응답까지 인정하면 InstructGPT001과 5% 차이입니다', 'b5 m'))
      + tail5(768, 172, '생성 데이터 200개 점검에서 지시는 92%가 유효하지만 출력은 58%만 맞고 세 필드가 모두 유효한 것은 54%입니다. 데이터 양의 효과는 16K 근처에서 거의 멈추고, 이득이 LM이 자주 본 과제로 쏠립니다. 뒤에 LIMA는 이런 자동 생성이 양을 최적화했다고, Magpie는 형식이 seed 패턴에 묶인다고 지적했습니다',
        '합성 지시는 출력 정답률부터 재고, 양을 늘리기 전에 출력 품질과 지시 다양성을 올립니다') });
}
chg({ part: 'p2', sub: 'LIMA: 변화', short: 'LIMA 변화', ax: [2],
  title: 'LIMA는 수만 개 자동 생성 데이터를\n**사람이 고른 1,000개로** 바꿨습니다',
  why: '당시 정렬은 수백만 개 instruction 데이터와 수백만 번의 사람 상호작용으로 모은 RLHF에 기댔고, 증류 · 자동 생성 방법(Self-Instruct, Alpaca)은 품질보다 양을 최적화했습니다. Self-Instruct의 자체 점검에서 출력은 58%만 맞았습니다',
  key: '지식과 능력은 거의 모두 사전학습에서 생기고 정렬은 대화 형식의 하위 분포를 고르는 일이므로(표면적 정렬 가설), 입력은 다양하고 출력 문체는 일관된 소량의 예시로 충분하다고 봤습니다',
  head: '정렬에 정말 수만 개가 필요한가?',
  left: ['앞 데이터: Alpaca 52K (Self-Instruct 방식)', say(22, 60, 640, 'U', 'Give three tips for staying healthy.', 'b5') + say(22, 112, 640, 'A', '1. Eat a balanced diet … 2. Exercise regularly … 3. Get enough sleep …', 'b5')
    + ln(22, 236, 640, 21, '짧은 목록형 응답이 대량으로 반복', 'b8 am')],
  op: '입력 다양성 + 응답 문체 일관성', op2: '커뮤니티 Q&A · 저자 작성',
  right: ['LIMA 예시 (Stack Exchange형)', say(22, 60, 660, 'U', '재귀 함수가 스택 오버플로를 내는 이유는?', 'b5')
    + say(22, 112, 660, 'A', '결론 한 문장 → 원인 설명 → 예시 코드 → 정리', 'b5')
    + ln(22, 236, 660, 20, '질문은 제각각, 응답은 한 사람이 쓴 듯 같은 구조', 'b8 g')],
  foot: foot(pp('lima') + ' §1 · §2 · §2.2. 샘플은 설명용 예시.') });
{
  const hb = hbar(0, 6, 330, 480, 'DaVinci003 (RLHF)', .65, '65%', 'var(--soft2)') + hbar(0, 62, 330, 480, 'Bard', .58, '58%', 'var(--soft2)') + hbar(0, 118, 330, 480, 'GPT-4', .43, '43%', 'var(--soft2)');
  myth({ part: 'p2', sub: 'LIMA: 통념 반례', short: 'LIMA 반례', w: 960, gap: 150,
    title: '통념: 정렬에는 수백만 예시가 필요합니다 →\nLIMA: 65B에서 **1,000개가 Alpaca 52K보다** 선호됩니다',
    head: '④ 같은 LLaMA 65B, 1,000개 SFT만 · 단일 턴 300개 사람 평가',
    fig: T(0, 22, 'Alpaca 65B(52,000개)보다 선호됨 · 비율은 Fig. 1 그림에만', { a: 'start', z: 20, b: 800, c: 'g' })
      + T(0, 80, 'LIMA가 상대보다 같거나 낫다고 본 비율 (Abstract)', { a: 'start', z: 18, b: 700, c: 'mute' }) + '<g transform="translate(0,104)">' + hb + '</g>',
    so: '정렬 형식은 다양하고 일관된 소량 정선으로 맞추고, 수학 · 추론 같은 능력은 양으로 채웁니다',
    notes: ['조건: 같은 base에 SFT만 하고 RLHF는 하지 않았습니다',
      '단서: 뒤 논문은 반대 방향 수치를 냅니다. Tulu 3는 SFT 데이터를 늘릴수록 평균이 오르고, Infinity Instruct는 수학 · 추론이 데이터 양과 함께 계속 오른다고 적습니다',
      '범위: 소량으로 충분한 것은 대화 형식이고, 대화도 multi-turn 예시 없이는 버티지 못합니다(다음 장)'],
    foot: foot(pp('lima') + ' Abstract · §4.2 · Fig. 1 · Tulu 3, 2024, arXiv:2411.15124 §4.2 · Infinity Instruct, 2025, arXiv:2506.11116 §3.3 Fig. 4.') });
}
{
  slides.push({ part: 'p2', sub: 'LIMA: 구축', short: 'LIMA 구축', ax: [2],
    title: '자동 생성은 양을 최적화해 정선으로 바꾸자\n7B 통제 실험에서 **품질 필터가 0.5점을** 냈습니다',
    cues: [],
    foot: foot(pp('lima') + ' §2 · Table 1 · §5 Fig. 5 · Fig. 6 · §6 · §7. 평탄 · 다양성 결과는 그림에만 있어 수치를 적지 않음.'),
    body: flowCard([['커뮤니티 Q&A 수집', 'Stack Exchange · wikiHow 등'], ['품질 · 다양성 기준으로 고름', '', 1], ['저자가 직접 쓴 예시 추가', '응답 문체를 맞춤', 1], ['1,000개 · 약 75만 토큰', 'LLaMA 65B SFT']])
      + proof(800, '④ 통제 비교: LLaMA 7B · 소스별 2,000개 · 같은 하이퍼파라미터', stat(40, 84, 280, '+0.5점', '품질 필터 유무 (ChatGPT 1~6점)', true) + stat(330, 84, 280, '평탄', '데이터 16배 증가', false) + stat(620, 84, 280, '다양 > 단일', 'Stack Exchange 대 wikiHow', false)
        + inner(40, 236, 920, 18, '같은 Stack Exchange에서 품질 필터를 건 쪽이 0.5점 높고, "how to"만 있는 wikiHow보다 주제가 다양한 Stack Exchange가 높습니다', 'b5 m')
        + inner(40, 296, 920, 18, 'headline: 65B LIMA가 GPT-4 대비 43%, DaVinci003 대비 65%에서 같거나 낫습니다(앞 장)', 'b5 m'))
      + tail5(768, 172, '다양한 프롬프트와 일관된 응답을 사람이 만드는 일은 노력이 커서 늘리기 어렵습니다. 단일 턴만 학습하면 대화 10개 중 6개가 3턴 안에 무너지고, 대화 예시 30개를 더해야 실패가 42턴 중 15번에서 46턴 중 1번으로 줄어듭니다. 뒤에 UltraChat은 소량 정선으로는 Vicuna를 넘지 못했다며 자동 생성을 키웠습니다',
        '정선 SFT에도 multi-turn 예시를 섞고, 규모가 필요하면 사람의 정선 기준을 자동 필터로 옮깁니다') });
}
chg({ part: 'p2', sub: 'UltraChat: 변화', short: 'UltraChat 변화', ax: [3, 1],
  title: 'UltraChat은 한 번에 쓰던 대화를\n**사용자 모델이 이어 가는 대화로** 바꿨습니다',
  why: '공개 chat 모델은 "0에서 60"은 쉽지만 "60에서 100"이 어렵고, 소량 정선(LIMA)은 당시 최고 공개 모델 Vicuna를 넘지 못했습니다. ChatGPT에게 대화를 통째로 쓰게 하면 그럴듯하지만 정보가 적고, Self-Instruct · Alpaca는 단일 턴입니다',
  key: '대화의 주제는 첫 발화가, 전개는 사용자가 정하므로, 세 영역(세계 질문 · 창작 · 기존 자료 변환)으로 첫 발화를 넓히고 사용자 역할의 별도 ChatGPT가 대화를 이어 가면 품질과 다양성이 함께 오른다고 봤습니다',
  head: '사람 없이 정보가 많은 multi-turn 대화를 만들려면?',
  left: ['앞 데이터: Alpaca식 단일 턴', say(22, 60, 640, 'U', '기후 변화가 커피 재배에 주는 영향은?', 'b5') + say(22, 112, 640, 'A', '기온 상승으로 재배 적지가 줄어듭니다.', 'b5')
    + ln(22, 236, 640, 21, '한 번 묻고 끝, 후속 질문이 없음', 'b8 am')],
  op: '세 영역 첫 발화 + 사용자 모델', op2: 'ChatGPT 두 개가 역할 분담',
  right: ['UltraChat 대화 (세계 질문 영역)', say(22, 52, 660, 'U', '기후 변화가 커피 재배에 주는 영향은?', 'b5') + say(22, 98, 660, 'A', '아라비카 재배 적지가 줄고 병해가 늘어 …', 'b5')
    + say(22, 144, 660, 'U', '그럼 농가는 어떤 품종으로 바꾸나요?', 'b5') + say(22, 190, 660, 'A', '내열성 품종과 그늘 재배를 …', 'b5')
    + ln(22, 244, 660, 19, '두 번째 질문은 사용자 역할 ChatGPT가 씀', 'b8 g')],
  foot: foot(pp('uc') + ' §1 · §3 · §4.5 Table 5. 대화는 설명용 예시.') });
{
  slides.push({ part: 'p2', sub: 'UltraChat: 구축', short: 'UltraChat 구축', ax: [3, 1],
    title: '소량 정선이 Vicuna를 못 넘어 대화를 키우자\n13B에서 **Vicuna보다 승률이 13% 높았습니다**',
    cues: [],
    foot: foot(pp('uc') + ' §1 · §4.4 · §4.5 Table 5 · §5.2 · §5.3 Table 7 · Limitations.'),
    body: flowCard([['세 영역 첫 발화 생성', '세계 질문 · 창작 · 자료 변환', 1], ['사용자 모델 ChatGPT', '성격을 지시해 역할 뒤바뀜 방지', 1], ['assistant ChatGPT 응답', ''], ['생성 후 필터', '대화 1,468,352개']])
      + proof(800, '④ 통제 비교 없음: Vicuna(ShareGPT)와 학습 설정을 맞추지 않음', stat(40, 84, 280, '9.02 대 8.96', 'UltraLLaMA-13B 대 Vicuna-13B', true) + stat(330, 84, 280, '+13%', '쌍 비교 승률', true) + stat(620, 84, 280, '3.8턴', '평균 대화 길이 1,467.4 토큰', false)
        + inner(40, 236, 920, 18, '점수는 GPT-4가 만든 300여 질문을 ChatGPT가 독립 채점한 값입니다', 'b5 m')
        + inner(40, 290, 920, 18, '비교 표의 Self-Instruct · Alpaca는 1턴, 평균 69.8 · 91.1 토큰입니다', 'b5 m'))
      + tail5(768, 172, '평가를 GPT-4 대신 ChatGPT로 했고 데이터는 영어뿐입니다. 사용자 모델은 대화 이력만 받으면 assistant 역할로 바뀌어(role exchange) 별도 프롬프트로 막아야 했고, 주제 다양성은 GPT4ALL보다 약간 낮습니다(0.702 대 0.692, 낮을수록 좋음). 뒤에 Magpie는 이런 합성이 첫 발화 설계와 seed 선택에 기댄다고 지적했습니다',
        '사용자 시뮬레이션은 역할이 뒤바뀌지 않게 따로 지시하고, 데이터 효과는 같은 학습 설정으로 다시 잽니다') });
}

/* ---------- PART 3 2024 프롬프트 ---------- */
mapSlide(PMAPCFG, 'p3', 3, '2024 프롬프트 갈래는 **실제 로그와 다양성 장치**로\n프롬프트 출처를 바꿨습니다', '프롬프트 지도');
chg({ part: 'p3', sub: 'WildChat: 변화', short: 'WildChat 변화', ax: [0, 4],
  title: 'WildChat은 모델이 지은 단일 턴 프롬프트를\n**동의 받은 실제 대화로** 바꿨습니다',
  why: '<b class="am">출처: 외부 사정</b> ChatGPT가 수백만 사용자를 상대하는데 실제 사용 방식을 보여 주는 공개 데이터가 없습니다. 연구자는 Alpaca(모델 생성) · SuperNI 같은 데이터에 기대는데, 이 데이터는 실제 분포와 다르고 대개 단일 턴입니다(Alpaca · Dolly 평균 1.00턴)',
  key: '무료 ChatGPT · GPT-4 접근을 주는 대가로 명시적 opt-in 동의를 받아 대화를 모으면 실제 사용 분포(multi-turn · 다국어 · 독성 포함)에 가장 가까운 프롬프트를 공개할 수 있고, 원시 로그만으로도 강한 chat 모델이 학습된다고 봤습니다',
  head: '실제 사용자 분포를 공개 데이터로 얻으려면?',
  left: ['앞 데이터: Alpaca (모델이 지은 프롬프트)', say(22, 60, 640, 'U', '이메일을 정중하게 쓰는 팁 세 가지를 알려 주세요.', 'b5') + say(22, 112, 640, 'A', '1. 인사로 시작하세요 …', 'b5')
    + ln(22, 236, 640, 21, '깔끔한 단일 턴, 실제 사용자처럼 묻지 않음', 'b8 am')],
  op: '무료 접근 대가로 opt-in 동의(익명화 · 독성 표시)', metric: 'MT-bench, 같은 Llama-2 7B', B: [6.13, '6.13 (Vicuna)'], A: [6.35, '6.35'], keep: 'Llama-2 7B · Vicuna와 같은 구현 · 하이퍼파라미터(양은 다름)',
  right: ['WildChat 대화 (실제 사용자)', say(22, 56, 660, 'U', '이 메일 좀 고쳐줘 너무 딱딱함 [본문]', 'b5') + say(22, 104, 660, 'U', '더 짧게. 영어로도 써 줘', 'b5')
    + say(22, 152, 660, 'U', '아까 버전이 나은 듯 ㅠ', 'b5')
    + ln(22, 236, 660, 20, '여러 턴 · 여러 언어 · 변덕까지 실제 그대로', 'b8 g')],
  foot: foot(pp('wc') + ' Abstract · §1 · Table 1. 대화는 설명용 예시이고 assistant 턴은 줄임. 막대는 구축 장 ④와 같은 값이고, Before 막대는 Alpaca가 아니라 ShareGPT로 학습한 Vicuna. 막대는 0에서 시작.') });
{
  const bars = vbars([['Vicuna (ShareGPT)', 6.13, 'var(--soft2)', '6.13'], ['Llama-2 Chat (RLHF)', 6.26, 'var(--soft2)', '6.26'], ['WildLlama', 6.35, NEW, '6.35', 'g']], 5.5, 170, 90, 280, 170, 200);
  slides.push({ part: 'p3', sub: 'WildChat: 구축', short: 'WildChat 구축', ax: [0, 4],
    title: '실제 사용 데이터가 비공개라 동의 받아 모으자\n**MT-bench가 Vicuna보다** 높았습니다',
    cues: [],
    foot: foot(pp('wc') + ' §2 · §3 · Table 1 · §4 · §5 Table 9 · Table 10 · §6. 7B MT-bench, 세로축은 5.5에서 자름.'),
    body: flowCard([['HF Spaces 무료 챗봇', 'GPT-3.5-Turbo 76% · GPT-4 24%'], ['opt-in 동의 · 익명화', '', 1], ['독성 표시 · 메타데이터', '국가 · 시간 · 해시 IP', 1], ['공개 1,039,785 대화', '68개 언어 · 평균 2.54턴']])
      + proof(800, '④ 통제 비교: Llama-2 7B · Vicuna와 같은 구현 · 하이퍼파라미터, 양은 다름', sv(40, 64, 920, 250, bars)
        + inner(40, 316, 920, 18, 'WildLlama 대 Vicuna 쌍 비교: 승 30.94% · 무 49.06% · 패 20.00%', 'b5 m'))
      + tail5(768, 172, 'Hugging Face Spaces 사용자는 IT 커뮤니티에 쏠려 코딩 질문이 많고, 익명성 때문에 사용자 턴 10.46%가 독성(그중 88.51%가 성적 내용)입니다. 응답은 GPT-3.5 · GPT-4가 썼고 WildLlama는 GPT-3.5(7.94)에 크게 못 미칩니다. 뒤에 Magpie는 사람 로그의 수집 비용을, Tulu 3는 실제 로그가 평가 세트와 겹친다는 점을 지적했습니다',
        '실제 로그는 프롬프트 원천으로 쓰되 독성 · 오염을 거르고, 응답은 더 강한 교사로 다시 만듭니다') });
}
chg({ part: 'p3', sub: 'Magpie: 변화', short: 'Magpie 변화', ax: [1],
  title: 'Magpie는 seed와 prompt engineering을\n**user 차례 직전 template 하나로** 바꿨습니다',
  why: 'Llama-3-Instruct처럼 가중치가 공개된 모델도 정렬 데이터(SFT + DPO 1,000만 개 이상)는 비공개입니다. 사람 데이터(WildChat 등)는 시간과 노동이 들고, LLM 합성(Self-Instruct · UltraChat)은 prompt engineering과 seed 선택에 기대며 규모가 커질수록 다양성이 줄어듭니다',
  key: '정렬된 모델은 정렬 과정에서 사용자 질의 분포를 익혔으므로, user 차례 직전까지의 chat template만 넣으면 자기회귀 생성으로 다양한 사용자 질의를 스스로 만들어 seed 없이 그 분포를 꺼낸다고 봤습니다',
  head: 'seed 없이 정렬된 모델에서 지시를 꺼내려면?',
  left: ['Self-Instruct (같은 Llama-3-8B-Instruct)', code(22, 56, 640, ['다음 예시와 비슷한 새 지시를 쓰세요:', '1. 납기 지연을 알리는 이메일을 써 줘', '2. …'], 18)
    + ln(22, 236, 640, 21, '형식이 seed 패턴에 묶임', 'b8 am')],
  op: 'template만 입력, 같은 모델이 응답도 생성', bh: 160, metric: 'AlpacaEval 2 LC, 같은 8B', B: [7.21, '7.21'], A: [20.17, '20.17'], keep: '같은 Llama-3-8B-Instruct로 100K씩 생성 · 같은 base SFT',
  right: ['Magpie 입력과 출력', code(22, 56, 660, ['&lt;|start_header_id|&gt;user&lt;|end_header_id|&gt;'], 18)
    + say(22, 128, 660, '모델이 이어 쓴 질의:', '"Python 리스트에서 순서를 지키며 중복을 지우려면?"', 'b5')
    + ln(22, 236, 660, 20, 'seed도 지시문도 없이 모델이 사용자 질의를 만듦', 'b8 g')],
  foot: foot(pp('mp') + ' Abstract · §1 · §2.1 · 부록 F.2. 질의는 설명용 예시. 막대는 구축 장 ④와 같은 값이고 0에서 시작.') });
myth({ part: 'p3', sub: 'Magpie: 통념 반례', short: 'Magpie 반례', w: 960, gap: 150,
  title: '통념: 실제 사용자 프롬프트가 합성보다 낫습니다 →\nMagpie: template 300K가 **WildChat 652K를 넘었습니다**',
  head: '④ 통제 비교: 같은 Llama-3-8B base · 같은 SFT · AlpacaEval 2 LC',
  fig: vbars([['UltraChat 208K', 8.29, 'var(--soft2)', '8.29'], ['ShareGPT 112K', 9.73, 'var(--soft2)', '9.73'], ['OpenHermes 1M', 12.89, 'var(--soft2)', '12.89'], ['WildChat 652K', 14.62, SUB, '14.62', 'amber'], ['Air 300K', 22.66, 'var(--soft2)', '22.66'], ['Pro 300K', 25.08, NEW, '25.08', 'g']], 0, 10, 10, 148, 110, 300),
  so: '프롬프트 원천을 비교할 때는 응답 생성기를 고정합니다. 생성기가 다르면 원천의 효과로 읽지 않습니다',
  notes: ['Arena-Hard도 Magpie-Pro 18.9 대 WildChat 8.7입니다. 공식 Llama-3-8B-Instruct(SFT + DPO, 1,000만 개 이상)는 LC 22.92입니다',
    '단서: WildChat · ShareGPT 응답은 GPT-3.5 · GPT-4가, Magpie 응답은 Llama-3-70B · 8B-Instruct가 써서 응답 생성기도 함께 바뀝니다. Air 응답을 Qwen2-7B-Instruct로 바꾸면 22.66이 15.01로 WildChat과 비슷해집니다',
    '범위: AlpacaEval 2 · Arena-Hard에 한정됩니다. Open LLM 벤치마크 평균은 WildChat과 같은 수준입니다(Air 62.25 대 62.34)'],
  foot: foot(pp('mp') + ' §4.2 Table 1 · Table 3 · 부록 F.5 Table 14. Air · Pro = Magpie-Air · Pro-300K-Filtered(생성 모델 Llama-3-8B · 70B-Instruct).') });
{
  const hb = hbar(0, 20, 260, 560, 'Self-Instruct 100K', 7.21 / 22, '7.21', 'var(--soft2)') + hbar(0, 90, 260, 560, 'Magpie-Air 100K', 20.17 / 22, '20.17', NEW, 1);
  slides.push({ part: 'p3', sub: 'Magpie: 구축', short: 'Magpie 구축', ax: [1],
    title: '합성이 seed에 묶여 template만 주자\n같은 생성기에서 **7.21이 20.17로** 올랐습니다',
    cues: [],
    foot: foot(pp('mp') + ' Abstract · §3.3 · §4.1 · §6 · Table 3 · 부록 F.2 Table 11. AlpacaEval 2 LC.'),
    body: flowCard([['Llama-3-8B · 70B-Instruct', 'Air · Pro'], ['user 직전 template만 입력', '지시 400만 개 생성', 1], ['같은 모델이 응답 생성', ''], ['필터 → 300K', 'Magpie-Air · Pro-300K-Filtered']])
      + proof(800, '④ 통제 비교: 같은 Llama-3-8B-Instruct로 100K씩 생성 · 같은 base SFT', inner(40, 76, 920, 19, 'seed 방식만 바꾼 AlpacaEval 2 LC', 'b7 m') + sv(40, 112, 920, 160, hb)
        + inner(40, 296, 920, 18, 'Self-Instruct로 만든 지시는 형식이 seed 지시의 패턴에 묶입니다(부록 F.2)', 'b5 m'))
      + tail5(768, 172, '정렬 벤치마크는 공식 모델과 맞먹지만 수학 · 추론이 떨어지고(GSM8K 47.92 대 공식 71.72), 수학 · 코드 · 추론 데이터를 더해도 격차가 남습니다. 생성 데이터의 1% 미만에 해로운 지시 · 응답이 섞입니다. 뒤에 SmolLM2는 70B 교사 · system prompt 없는 MagPie-Pro로 SFT한 작은 모델이 경쟁 모델보다 낮다고 지적했습니다',
        'template 추출로 대화 프롬프트를 늘리고, 수학 · 추론은 별도 데이터로 채웁니다') });
}
chg({ part: 'p3', sub: 'PersonaHub: 변화', short: 'PersonaHub 변화', ax: [1],
  title: 'PersonaHub는 seed 예시에 기댄 합성을\n**persona를 붙인 합성으로** 바꿨습니다',
  why: '합성 데이터의 양은 쉽게 늘지만 다양성은 따라 늘지 않습니다. seed 말뭉치에서 새 instance를 만드는 방식(Self-Instruct 등)은 seed를 넘지 못하고, 주제 · 개념 목록을 쓰는 방식은 수학 같은 좁은 영역이 아니면 목록을 다 만들 수 없습니다. 원문은 이 한계를 수치로 재지 않았습니다',
  key: '합성 프롬프트에 persona 하나를 붙이면 LLM이 그 관점으로 데이터를 만들고 거의 모든 사용 사례는 어떤 persona와 연결되므로, 웹 텍스트에서 뽑은 10억 개 persona가 seed 크기에 묶이지 않는 다양성을 준다고 봤습니다',
  head: 'seed를 늘리지 않고 다양성을 늘리려면?',
  left: ['앞 방식: seed instance 기반 (Self-Instruct형)', say(22, 60, 640, '입력:', '"다음 예시와 비슷한 수학 문제를 만드세요 [seed]"', 'b5') + say(22, 112, 640, '출력:', '"사과 12개를 3명에게 나누면?"', 'b5')
    + ln(22, 236, 640, 21, 'seed와 비슷한 문제만 나옴', 'b8 am')],
  op: '프롬프트에 persona를 붙임', op2: '웹 텍스트에서 persona 추출',
  right: ['PersonaHub 합성', say(22, 60, 660, '입력:', '"<b>공원 나무를 관리하는 조경사</b>의 관점에서 수학 문제를 만드세요"', 'b5')
    + say(22, 140, 660, '출력:', '"공원 나무 48그루 중 1/6이 병들었고 …"', 'b5')
    + ln(22, 236, 660, 20, 'persona가 바뀌면 문제의 주제 · 상황이 바뀜', 'b8 g')],
  foot: foot(pp('ph') + ' Abstract · §1. 프롬프트와 문제는 설명용 예시.') });
{
  slides.push({ part: 'p3', sub: 'PersonaHub: 구축', short: 'PersonaHub 구축', ax: [1],
    title: '다양성이 seed를 못 넘어 persona를 붙이자\n**통제 비교 없이** 7B가 MATH 64.9%입니다',
    cues: [],
    foot: foot(pp('ph') + ' §2 · §4.1.2 Table 2 · §4.3 · §5.1.3 · §6. 채택 근거: Tulu 3, 2024, arXiv:2411.15124 §3.1.2 · Table 10.'),
    body: flowCard([['웹 텍스트 → Text-to-Persona', '', 1], ['관계로 확장 → Persona-to-Persona', ''], ['persona 1,015,863,523개', '', 1], ['persona 조건 합성', '수학 1.09M · 지시 50,000개 공개']])
      + proof(800, '④ 통제 비교 없음: persona 유무를 같은 조건에서 비교하지 않음', stat(40, 84, 280, '64.9%', 'Qwen2-7B, MATH', true) + stat(330, 84, 280, '96.5%', '어려운 문제 200개 유효율', false) + stat(620, 84, 280, '72.8 → 53.6', 'Tulu 3에서 persona 데이터를 뺀 IFEval', false)
        + inner(40, 236, 920, 18, 'GPT-4가 persona 1.09M개로 만든 수학 문제 중 1.07M으로 학습했습니다(Qwen2-7B-Instruct 49.6%)', 'b5 m')
        + inner(40, 290, 920, 18, '오른쪽 값은 채택 근거입니다. Tulu 3가 persona로 만든 지시 · 수학 · 코드를 빼면 IFEval이 떨어집니다', 'b5 m'))
      + tail5(768, 172, 'persona 설명은 주요 측면만 담고 세부(선호 · 가족 배경 · 경험)가 없고, LLM hallucination 때문에 합성의 폭과 품질이 아직 제한됩니다. 정량 검증은 수학 하나이고 지시 합성은 예시 50,000개 공개뿐입니다. 뒤에 Tulu 3는 합성의 mode collapse를 막는 장치로 persona 약 25만 개를 채택했습니다',
        'persona는 합성 프롬프트의 다양성 장치로 쓰고, 효과는 persona를 뺀 ablation으로 직접 잽니다') });
}

/* ---------- PART 4 공개 mix · 재생성 ---------- */
mapSlide(PMAPCFG, 'p4', 4, '공개 mix 갈래는 원천을 섞은 뒤\n**응답 교사와 대화 구조**를 바꿨습니다', '공개 mix 지도');
chg({ part: 'p4', sub: 'SmolTalk: 변화', short: 'SmolTalk 변화', ax: [3, 5],
  title: 'SmolTalk은 MagPie-Pro를 405B 교사로\n**system prompt와 3턴까지** 키웠습니다',
  why: 'SmolLM2-1.7B base는 같은 크기 base 중 가장 강했지만, MagPie-Pro나 OpenHermes2.5 같은 공개 데이터로 SFT하면 다른 1~2B 모델의 post-trained 판보다 낮았습니다. 같은 base에서 MagPie-Pro는 IFEval 30.45, GSM8K 14.56입니다',
  key: 'Magpie 방식은 유지하되 교사를 Llama-3.1-405B로 키우고 system prompt와 3턴 대화를 넣으면 대화 품질이 오르고, 약한 능력(제약 따르기 · 요약 · 재작성 · 수학)은 그 능력만 겨냥한 데이터로 따로 채운다고 봤습니다',
  head: '작은 모델이 쓸 chat 데이터를 어떻게 키우나?',
  left: ['원천: MagPie-Pro (Llama-3-70B-Instruct)', say(22, 60, 640, 'U', 'Python 리스트에서 순서를 지키며 중복을 지우려면?', 'b5') + say(22, 112, 640, 'A', 'dict.fromkeys를 쓰면 …', 'b5')
    + ln(22, 236, 640, 21, 'system prompt 없음 · 단일 턴', 'b8 am')],
  op: '405B 교사 · system prompt · 3턴', metric: 'IFEval, 같은 1.7B', B: [30.45, '30.45 (Pro)'], A: [35.49, '35.49 (Ultra)'], keep: 'SmolLM2-1.7B base · 1 epoch(양은 다름)',
  right: ['MagPie-Ultra 대화', say(22, 50, 660, 'S', '당신은 초보 개발자를 돕는 코딩 튜터입니다', 'b5 m') + say(22, 94, 660, 'U', '순서를 지키며 중복을 지우려면? → A', 'b5')
    + say(22, 138, 660, 'U', '왜 set을 쓰면 순서가 깨지나요? → A', 'b5') + say(22, 182, 660, 'U', '그럼 큰 리스트에선 뭐가 빠른가요? → A', 'b5')
    + ln(22, 244, 660, 19, 'system prompt 아래 세 턴', 'b8 g')],
  foot: foot(pp('st') + ' §5.1 · §5.1.1 · §5.1.2 · Table 10. 대화는 설명용 예시. 막대는 구축 장 ④ 표의 MagPie-Pro 대 MagPie-Ultra이고 0에서 시작. 제약 · 재작성 · 요약 데이터 3종을 더하면 48.16.') });
{
  const tb = mtab([['데이터 (각 1 epoch)', 'IFEval', 'MT-Bench'], ['MagPie-Pro', '30.45', '4.31'], ['MagPie-Pro-MT', '31.66', '5.40'], ['MagPie-Ultra', '35.49', '5.22'], ['MagPie-Ultra + Smol 3종', '48.16', '5.28']], [0, 520, 720], 920, (i, j) => i === 4 && j > 0);
  slides.push({ part: 'p4', sub: 'SmolTalk: 구축', short: 'SmolTalk 구축', ax: [3, 5],
    title: '공개 데이터 SFT가 경쟁 모델보다 낮아 새로 짓자\n**IFEval이 30.45에서 48.16으로** 올랐습니다',
    cues: [],
    foot: foot(pp('st') + ' §5.1.1 · Table 9 · Table 10 · §5.4 Table 5 · §6. Smol 3종 = Smol-Constraints · Smol-Rewrite · Smol-Summarization (표의 "MagPie-Ultra+").'),
    body: flowCard([['Llama-3.1-405B-Instruct 생성', 'system prompt + 3턴', 1], ['품질 · 안전 · 점수 필터', 'Llama-3.1-8B-Instruct · Llama-Guard-3-8B · ArmoRM'], ['gte-large 의미 중복 제거', 'MagPie-Ultra 431K'], ['Smol 3종 + 수학 · 코드 공개 데이터', 'SmolTalk 약 1.1M', 1]], 680)
      + proof(820, '④ 통제 비교: 같은 SmolLM2-1.7B base · 1 epoch, 양은 다름', sv(40, 66, 900, 250, tb)
        + inner(40, 316, 900, 18, 'headline: 최종 SmolLM2-1.7B-Instruct IFEval 56.7(Qwen2.5-1.5B 47.4 · Llama3.2-1B 53.5)', 'b5 m'))
      + tail5(768, 172, 'MagPie-Ultra 단독은 GSM8K 24.34로 OpenHermes 42.91보다 낮아 수학 데이터를 따로 섞었고, 최종 모델도 MT-Bench 6.13 · GSM8K 48.8로 Qwen2.5-1.5B(6.52 · 63.3)보다 낮습니다. 135M · 360M 모델에는 어려운 예시와 function calling을 빼야 했습니다. 핵심 11편 안에 SmolTalk을 문제로 삼은 뒤 논문은 없습니다',
        '작은 모델의 chat SFT는 큰 교사 multi-turn 데이터에 수학 · 제약 데이터를 따로 섞고, 모델 크기에 맞춰 어려운 예시를 덜어 냅니다', NOLIM) });
}
chg({ part: 'p4', sub: 'Infinity Instruct: 변화', short: 'Infinity 변화', ax: [2, 1],
  title: 'Infinity Instruct는 공개 데이터 무작위 혼합을\n**라벨 선별과 진화한 대화 지시로** 바꿨습니다',
  why: '<b class="bl">출처: 외부</b> 공개 instruction 데이터는 수학 · 코드 같은 좁은 영역에 몰리고, 여러 공개 데이터를 무작위로 섞으면 성능이 떨어지기도 합니다. 가장 나은 공개 데이터 OpenHermes로 학습한 Mistral-7B도 GPT-3.5와 격차가 남습니다(MATH 18.2 대 28.0). 넘을 기준은 MAGPIE-Pro였습니다',
  key: '1억 개 이상 후보에서 출처 · 규칙 필터와 DSIR로 기초 지시를 고르고, 대화 지시 9M에 능력 라벨을 붙여 드문 라벨 · 여러 능력이 얽힌 · loss가 높은 지시를 seed로 evolution과 약점 진단을 반복한 대화 지시를 만들어 기초 → 대화 두 단계로 학습해야 두 능력이 함께 오른다고 봤습니다',
  head: '공개 데이터를 어떻게 고르고 늘려야 하나?',
  left: ['원천: 여러 공개 데이터 풀', ln(22, 60, 640, 20, 'OpenHermes · 수학 · 코드 데이터를 그대로 이어 붙임', 'b5') + say(22, 112, 640, 'U', '이차방정식 x² − 5x + 6 = 0을 풀어라', 'b5')
    + ln(22, 236, 640, 21, '라벨 없이 섞어 영역이 치우침', 'b8 am')],
  op: '능력 라벨 선별 + evolution · 진단(기초 → 대화 두 단계 학습)', bh: 160, metric: 'AlpacaEval, 같은 8B base', B: [13.1, '13.1 (OpenHermes-2.5)'], A: [34.0, '34.0'], keep: 'Llama3.1-8B base · AlpacaEval(데이터 양은 다름)',
  right: ['Infinity Instruct 대화 지시 (evolution)', say(22, 56, 660, 'seed:', '이차방정식을 풀어라 (loss가 높은 지시)', 'b5')
    + say(22, 112, 660, '진화:', '"이차방정식 풀이를 중학생에게 설명하는 대화문을 쓰고 흔한 실수 두 가지를 짚어라"', 'b5')
    + ln(22, 236, 660, 20, '능력 두 개를 얽어 난도를 올림', 'b8 g')],
  foot: foot(pp('ii') + ' Abstract · §1 · §2.1 Table 2 · §2.4. 지시는 설명용 예시. 막대는 구축 장 ④와 같은 값이고, Before 막대는 원천 풀의 하나인 OpenHermes-2.5(MAGPIE-Pro는 28.0). 막대는 0에서 시작.') });
{
  const bars = vbars([['UltraChat', 7.6, 'var(--soft2)', '7.6'], ['WildChat', 11.4, 'var(--soft2)', '11.4'], ['OpenHermes-2.5', 13.1, 'var(--soft2)', '13.1'], ['MAGPIE-Pro', 28.0, 'var(--soft2)', '28.0'], ['Infinity-Instruct', 34.0, NEW, '34.0', 'g']], 0, 3.8, 30, 180, 130, 200);
  slides.push({ part: 'p4', sub: 'Infinity Instruct: 구축', short: 'Infinity 구축', ax: [2, 1],
    title: '좁은 공개 데이터를 넘으려 고르고 진화시키자\n**MAGPIE-Pro 28.0을 34.0으로** 넘었습니다',
    cues: [],
    foot: foot(pp('ii') + ' §2.3 · §2.4 · §3.2 Table 5 · §3.3 Fig. 4 · §4 Table 8 · 부록 D Table 6 · 부록 E. Table 3은 같은 8B를 33.9로 달리 적어 Table 5를 따름.'),
    body: flowCard([['후보 1억 개 이상 → 필터 · DSIR', '기초 6.2M + seed 1.2M = 7.4M'], ['Qwen1.5-72B 능력 라벨 (대화 지시 9M)', '1단계 26개 · 2단계 1만 5천여 개', 1], ['Qwen1.5-7B로 seed 1.2M', '드문 라벨 · 여러 능력 · 높은 loss'], ['Evol-Instruct + GPT-4 약점 진단', '대화 지시 1.5M · BGE 0.3 오염 제거', 1]])
      + proof(800, '④ 통제 비교: 같은 Llama3.1-8B base · AlpacaEval, 데이터 양은 다름', sv(40, 64, 920, 240, bars)
        + inner(40, 312, 920, 18, '단계 ablation(Mistral-7B, 초기판): 대화만 23.8 · 섞어 한 단계 22.3 · 두 단계 25.5', 'b5 m')
        + inner(40, 346, 920, 18, '규모 곡선: reward 순으로 고른 양을 늘리면 수학이 계속 오릅니다(Qwen2.5-1.5B · 그림에만)', 'b5 m'))
      + tail5(768, 172, '라벨링 · 선별이 공개 모델(Qwen1.5)에 기대 편향이 들어가거나 드문 지시를 놓칠 수 있고, 계산 비용이 크며 평가가 벤치마크에 치우쳤다고 저자가 적습니다. 대화 지시 1.5M의 97.7%가 단일 턴이고 evolution 지시의 응답을 어느 모델이 썼는지 본문에 없습니다. 핵심 11편 안에 Infinity Instruct를 문제로 삼은 뒤 논문은 없습니다',
        '대규모 선별 데이터는 기초 능력용으로 먼저 학습하고, 대화 능력은 별도 단계에서 multi-turn 데이터로 보강합니다') });
}
chg({ part: 'p4', sub: 'Olmo 3: 변화', short: 'Olmo 3 변화', ax: [2, 5],
  title: 'Olmo 3는 Tulu 3 계열 mix의 옛 응답을\n**GPT-4.1 응답과 WildChat 확대로** 바꿨습니다',
  why: '<b>원문은 앞 데이터 한계를 밝히지 않음.</b> 실제 동기는 OLMo 2 Instruct mix(Tulu 3 mix의 OLMo 2 변형)를 기반으로 일반 chat · 추론 · function calling을 끌어올리는 것이고, 모든 단계의 데이터와 체크포인트를 공개하는 "model flow"를 내세웁니다',
  key: '실제 사용자 프롬프트(WildChat)를 늘리고 응답은 최신 교사로 바꾸되, 일반 chat 모델도 reasoning SFT를 먼저 거친 체크포인트에서 출발하면 응답 길이를 늘리지 않고 성능이 오른다고 봤습니다',
  head: '공개 mix를 최신 교사에 맞추려면?',
  left: ['원천: Tulu 3 계열 mix의 WildChat 항목', say(22, 60, 640, 'U', '이 메일 좀 고쳐줘 너무 딱딱함 [본문]', 'b5') + say(22, 112, 640, 'A', '(GPT-3.5 · GPT-4 시절 응답) …', 'b5 m')
    + ln(22, 236, 640, 21, 'WildChat GPT-4 subset 100,000개 · 옛 응답', 'b8 am')],
  op: '옛 응답 → GPT-4.1 응답, WildChat 프롬프트 확대', metric: 'AlpacaEval, 100K base mix', B: [5.8, '5.8 (base mix)'], A: [19.2, '19.2'], keep: 'OLMo 2 위 100K base mix에 subset 하나만 추가',
  right: ['Dolci Instruct SFT 항목', say(22, 60, 660, 'U', '같은 프롬프트 + 새로 더한 WildChat 프롬프트', 'b5') + say(22, 112, 660, 'A', '(GPT-4.1 응답) …', 'b5 m')
    + ln(22, 236, 660, 20, '프롬프트 틀은 잇고 응답 교사만 최신으로', 'b8 g')],
  foot: foot(pp('o3') + ' §1 · §5.2 · §5.2.2. 대화는 설명용 예시. 막대는 구축 장 ④와 같은 값이고, 응답 교체가 아니라 WildChat subset을 더한 효과. 막대는 0에서 시작.') });
{
  const bars = vbars([['base mix 100K', 5.8, 'var(--soft2)', '5.8'], ['+ Safety', 6.8, 'var(--soft2)', '6.8'], ['+ Science', 6.8, 'var(--soft2)', '6.8'], ['+ WildChat', 19.2, NEW, '19.2', 'g']], 0, 6.8, 50, 220, 150, 200);
  slides.push({ part: 'p4', sub: 'Olmo 3: 구축', short: 'Olmo 3 구축', ax: [2, 5],
    title: '옛 mix를 최신화하며 WildChat을 늘리자\n**AlpacaEval이 5.8에서 19.2로** 올랐습니다',
    cues: [],
    foot: foot(pp('o3') + ' §4.2.1 · §4.4.2 · §5.2.2 Table 28 · Table 29 · Table 30 · §5.3 · §5.5 · ' + ref('Dolci-Instruct-SFT 데이터셋 카드', 'https://huggingface.co/datasets/allenai/Dolci-Instruct-SFT') + '. 다른 subset(Aya · Code · Flan · IF · Math)은 AlpacaEval 4.9~5.8.'),
    body: flowCard([['OLMo 2 Instruct mix 기반', 'Tulu 3 mix의 OLMo 2 변형'], ['WildChat 프롬프트 확대', '100,000 → 302,406', 1], ['GPT-3.5 · GPT-4 응답 → GPT-4.1', '', 1], ['Dolci Instruct SFT 2,152,112개', 'function calling · IF · science 추가']])
      + proof(800, '④ 통제 비교: OLMo 2 위 100K base mix에 subset 하나씩 추가', sv(40, 64, 920, 230, bars)
        + inner(40, 312, 920, 18, 'Think SFT에서 출발하면 평균 44.5 → 47.8(AlpacaEval 27.0 → 27.1)', 'b5 m')
        + inner(40, 346, 920, 18, '단서: GPT-4.1 응답 교체 자체의 ablation은 없습니다. 위 막대는 프롬프트를 더한 효과입니다', 'b8 am'))
      + tail5(768, 172, 'WildChat 필터의 효과는 내부 vibe test로 정성 판단했고, role-play가 많아 RL에서는 캐릭터당 10개로 줄이고 DPO에서는 프롬프트의 35% 이하로 묶었습니다. multi-turn은 SFT가 아니라 DPO의 합성 대화로만 보탭니다. DPO에서 응답 생성 모델을 최신으로 바꾸자 chosen · rejected 대비가 사라져 이득이 없었습니다',
        '응답 재생성은 프롬프트 확대와 분리해 ablation하고, WildChat은 role-play 비중을 따로 묶습니다', NOLIM) });
}
chg({ part: 'p4', sub: 'Nemotron 3 Nano: 변화', short: 'Nemotron 변화', ax: [3, 2],
  title: 'Nemotron 3 Nano는 실제 프롬프트 한 턴을\n**교사 응답과 사용자 시뮬레이션으로** 늘렸습니다',
  why: '<b>원문은 앞 데이터 한계를 밝히지 않음.</b> 실제 동기는 Nemotron Nano 2 이후 SFT 데이터의 품질과 다양성을 높이고 multi-step · multi-turn agentic 과제를 강조하는 것입니다. General Chat 절에는 동기 서술 없이 구축 방법만 있고, Tulu 3는 instruction following 방법으로만 인용합니다',
  key: '실제 사용자 프롬프트(LMSYS · WildChat)에 여러 최신 교사의 응답을 붙이고 같은 모델이 사용자를 흉내 내 대화를 이어 multi-turn으로 늘리면 chat SFT 데이터가 된다고 봤습니다. 이 설계가 왜 품질을 정하는지는 원문에 없습니다',
  head: '실제 프롬프트 한 줄을 여러 턴 대화로 늘리려면?',
  left: ['원천: LMSYS · WildChat 프롬프트', say(22, 60, 640, 'U', '이 메일 좀 고쳐줘 너무 딱딱함 [본문]', 'b5')
    + ln(22, 236, 640, 21, '첫 턴 프롬프트만 있음', 'b8 am')],
  op: '교사 3종 응답 + 사용자 시뮬레이션',
  right: ['General Chat 대화', say(22, 50, 660, 'U', '(실제 프롬프트)', 'b5') + say(22, 94, 660, 'A', '(GPT-OSS-120B · Qwen3-235B 중 하나의 응답)', 'b5 m')
    + say(22, 138, 660, 'U', '(같은 모델이 사용자 흉내) "제목도 바꿔 줄래?"', 'b5') + say(22, 182, 660, 'A', '…', 'b5 m')
    + ln(22, 244, 660, 19, '첫 턴만 실제, 이후 턴은 시뮬레이션', 'b8 g')],
  foot: foot(pp('n3') + ' §3.1 · §3.1.2. 대화는 설명용 예시.') });
{
  const bars = vbars([['GPT-OSS-20B', 48.55, 'var(--soft2)', '48.55'], ['Qwen3-30B-A3B-Thinking', 57.80, 'var(--soft2)', '57.80'], ['Nemotron 3 Nano', 67.65, NEW, '67.65', 'g']], 40, 5.3, 90, 280, 170, 200);
  slides.push({ part: 'p4', sub: 'Nemotron 3 Nano: 구축', short: 'Nemotron 구축', ax: [3, 2],
    title: '품질 · 다양성을 높이려 대화를 시뮬레이션하자\n**통제 비교 없이** Arena-Hard-V2 67.65입니다',
    cues: [],
    foot: foot(pp('n3') + ' §3.1 · §3.1.2 · §3.1.3 · §3.1.4 · §3.2.3 · §3.4 Table 3. 세로축은 40에서 자름. 참고문헌의 WildChat 저자 표기(Li et al., 2024d)는 Zhao et al.(arXiv:2405.01470)의 오기.'),
    body: flowCard([['LMSYS · WildChat 프롬프트', '샘플 수 미공개'], ['교사 3종 응답', 'GPT-OSS-120B · Qwen3-235B Thinking · Instruct', 1], ['같은 모델이 사용자 시뮬레이션', 'multi-turn 확장', 1], ['공통 필터 → SFT 전체 1,800만+', '반복 · 정치 편향 키워드 제거']])
      + proof(800, '④ 통제 비교 없음: chat 데이터를 빼거나 바꾼 ablation이 없음', sv(40, 64, 920, 250, bars)
        + inner(40, 316, 920, 18, 'SFT + RLVR + RLHF를 마친 30B-A3B, judge GPT-4.1, 경쟁 모델은 공식 보고값', 'b5 m'))
      + tail5(768, 172, 'General Chat 절에는 필터 · 샘플 수 · 교사별 비중이 없고 chat 성능 기여를 분리한 실험도 없습니다. 저자는 짧은 RLVR이 오래 학습한 SFT와 같거나 낫다고 보고해 chat 품질의 마무리를 GenRM 기반 RLHF에 맡깁니다. 2026년 IF-Chat-v3 카드는 이 계열의 chat 데이터를 GLM-5 다중 샘플과 GenRM 선별로 대체합니다',
        '공개 recipe의 chat SFT를 따라 할 때는 교사별 비중과 필터를 직접 정하고, 대화 품질은 RLHF 단계와 함께 봅니다', NOLIM) });
}

/* ---------- PART 5 정리 ---------- */
{
  const cols = [230, 90, 200, 170, 560, 390];
  const H = ['데이터', '연도', '갈래', '깊게 판 축', '원천(출처)', '규모'];
  const A = [H, ['Self-Instruct', '2022', '합성', '출처 · 다양성', 'GPT3가 seed 175개에서 생성', '지시 52,445 · instance 82,439'],
    ['LIMA', '2023', '정선', '응답', 'Stack Exchange · wikiHow · 저자 작성', '1,000개'],
    ['UltraChat', '2023', '합성', '대화 · 다양성', 'ChatGPT 두 개(사용자 · assistant)', '대화 1,468,352'],
    ['WildChat', '2024', '실제 로그', '출처 · 오염', 'opt-in 동의한 ChatGPT 사용자', '공개 1,039,785 대화'],
    ['Magpie', '2024', '합성', '다양성', 'Llama-3-Instruct에 template만', '생성 400만 · 300K'],
    ['PersonaHub', '2024', '합성', '다양성', '웹 텍스트에서 뽑은 persona', 'persona 10억 · 수학 1.07M']];
  slides.push({ part: 'p5', sub: '요약표 ① 2022~2024', short: '요약 ①', cues: [],
    title: '합성 갈래는 다양성 장치를 바꿔 가며 넓혔고\n**실제 로그는 출처 · 오염으로** 맞섰습니다',
    foot: foot('규모는 각 논문의 원문 값.'),
    body: table(120, 352, cols, A, 72, 19, (i, j) => j === 3 && i > 0, .2) });
  const Bt = [H, ['Tulu 3', '2024', 'mix', '공개 · 오염', 'WildChat · persona 합성 · 공개 데이터', 'SFT 939,344'],
    ['SmolTalk', '2025', 'mix', '대화 · 공개', '405B MagPie-Ultra + Smol 3종', '약 1.1M'],
    ['Infinity Instruct', '2025', 'mix', '응답 · 다양성', '공개 풀 1억+ 선별 · evolution', '기초 7.4M · 대화 1.5M'],
    ['Olmo 3 (Dolci)', '2025', 'mix', '응답 · 공개', 'WildChat 등 + GPT-4.1 응답', 'Instruct SFT 2,152,112'],
    ['Nemotron 3 Nano', '2025', 'mix', '대화 · 응답', 'LMSYS · WildChat + 교사 3종', 'SFT 1,800만+ (chat 미공개)']];
  slides.push({ part: 'p5', sub: '요약표 ② 공개 mix · 재생성', short: '요약 ②', cues: [],
    title: '공개 mix 갈래는 원천을 섞은 뒤\n**응답 교사와 대화 구조를** 바꿔 갔습니다',
    foot: foot('규모는 각 논문 · 데이터셋 카드의 원문 값. Tulu 3, 2024, arXiv:2411.15124 §1 · §3.1.1 · §3.1.2 · §4.1.1 · §8.2 · §8.3.'),
    body: table(120, 352, cols, Bt, 66, 19, (i, j) => j === 3 && i > 0, .2)
      + cardS({ x: 120, y: 790, w: 1680, h: 150, d: .5, head: 'Tulu 3 (논문 장은 17 deck)' },
        inner(30, 78, 1620, 18, '<b>①</b> 공개 recipe가 낡았고, ShareGPT는 출처가 불분명하며, 실제 로그는 평가와 겹치고, 합성은 mode collapse에 빠졌습니다 <b>⑤</b> 평균 2.4턴 · 강한 모델의 옛 응답은 그대로 두고 · 공개 judge는 최선 응답을 잘 못 고릅니다', 'b5')) });
}
{
  const rows = [['모델', 'chat SFT 데이터', '프롬프트', '응답', '규모'],
    ['Olmo 3 Instruct', 'Dolci-Instruct-SFT', 'WildChat · OpenAssistant · FLAN v2', 'GPT-4.1', 'WildChat 302,406 / 2,152,112'],
    ['Olmo 3 Think', 'Dolci-Think-SFT', 'WildChat · OpenAssistant', 'DeepSeek R1 trace', 'WildChat 83,054 (7B)'],
    ['SmolLM2', 'SmolTalk', 'MagPie-Ultra · OpenHermes2.5', 'Llama-3.1-405B 등', '약 1.1M'],
    ['SmolLM3', 'SmolTalk2', 'think 10개 · no_think 15개 데이터셋', '데이터셋마다 다름', '약 150만 + 190만 행'],
    ['Nemotron 3 Nano', 'General Chat', 'LMSYS · WildChat', 'GPT-OSS-120B · Qwen3-235B', '미공개'],
    ['Nemotron 3 Ultra · 3.5 Lightning', 'IF-Chat-v3 일부', 'lmarena · LMSYS · WildChat', 'GLM-5 + GenRM 선별', 'chat 637K (카드)']];
  slides.push({ part: 'p5', sub: '2026년 12월 채택 현황', short: '채택',
    title: '공개 recipe는 실제 사용자 프롬프트에\n**최신 교사 응답을 붙여** 씁니다',
    cues: [cue('비공개 recipe', 'Qwen3 · DeepSeek · Kimi · GLM · MiniMax는 chat SFT 데이터를 공개하지 않아 표에서 뺐습니다')],
    foot: foot('초록 = 실제 사용자 프롬프트. Olmo 3, 2025, arXiv:2512.13961 Table 17 · Table 30 · ' + ref('Dolci-Instruct-SFT', 'https://huggingface.co/datasets/allenai/Dolci-Instruct-SFT') + ' · ' + ref('Dolci-Think-SFT-7B', 'https://huggingface.co/datasets/allenai/Dolci-Think-SFT-7B') + ' 카드 · ' + ref('smoltalk', 'https://huggingface.co/datasets/HuggingFaceTB/smoltalk') + ' · ' + ref('smoltalk2', 'https://huggingface.co/datasets/HuggingFaceTB/smoltalk2') + ' 카드 · Nemotron 3 Nano §3.1.2 · ' + ref('Nemotron-SFT-Instruction-Following-Chat-v3', 'https://huggingface.co/datasets/nvidia/Nemotron-SFT-Instruction-Following-Chat-v3') + ' 카드.'),
    body: table(120, 352, [330, 270, 430, 310, 340], rows, 66, 19, (i, j) => j === 2 && i !== 3 && i !== 4, .2)
      + inner(120, 896, 1680, 20, '<b class="g">그래서</b> 지금 고른다면 WildChat · LMSYS 프롬프트를 쓰고, 응답은 쓸 수 있는 가장 강한 교사로 다시 만들어 여럿 중 고릅니다', 'b5') });
}
/* 남은 문제: 2026 후보는 ①과 ②만 한 줄씩 */
{
  const two = (o) => slides.push({ part: 'p5', sub: o.sub, short: o.short, title: o.title, cues: [], foot: foot(o.foot),
    body: o.C.map((c, i) => cardS({ x: 120 + i * 850, y: 352, w: 830, h: 588, d: .2 + i * .15, cls: i ? 'gl' : '', head: c[0] },
      inner(40, 86, 750, 18, '① 막힌 점', 'b8 m') + inner(40, 118, 750, 20, c[1], 'b5') + sep(300)
      + inner(40, 320, 750, 18, '② 핵심 통찰', 'b8 g') + inner(40, 352, 750, 20, c[2], 'b5'))).join('') });
  two({ sub: '남은 문제 ① 응답 선별과 대화 확장', short: '남은 문제: 선별',
    title: '남은 문제 하나는 응답을 잘 고르고\n**대화를 실제처럼 늘리는 것**입니다',
    foot: ref('nvidia/Nemotron-SFT-Instruction-Following-Chat-v3 데이터셋 카드', 'https://huggingface.co/datasets/nvidia/Nemotron-SFT-Instruction-Following-Chat-v3') + ' · PersonaForge: Realistic Multi-Turn User Simulation for Agentic Systems, 2026, arXiv:2608.28378 Abstract · §1.',
    C: [['IF-Chat-v3 (2026, 데이터셋 카드)', '카드는 앞 데이터 한계를 밝히지 않고 multi-turn · open-ended chat 강화를 목표로 듭니다. Tulu 3는 공개 judge가 후보 중 최선 응답을 잘 고르지 못한다고 적었습니다', '실제 사용자 프롬프트에 GLM-5 응답을 여러 개 뽑아 GenRM이 최선을 고르고, multi-turn 확장 문맥에는 판정된 최선이 아닌 무작위 응답을 씁니다'],
      ['PersonaForge (2026-08)', '기존 학습 데이터와 벤치마크는 정보가 완전한 단일 턴 질의를 가정하는데, 실제 세션 16K 분석에서는 75.9%가 multi-turn입니다', '실제 사용자 통계로 보정한 사용자 시뮬레이터로 행동을 제어해 multi-turn 학습 데이터를 만듭니다']] });
  two({ sub: '남은 문제 ② 사용자 문체와 행동', short: '남은 문제: 사용자',
    title: '다른 하나는 실제 사용자의\n**문체와 행동을 데이터에 담는 것**입니다',
    foot: 'PersonaFactory: Stylistic User Prompt Augmentation with Synthetic Persona Bank, 2026, arXiv:2611.34785 Abstract · Vela: User Behavior as Supervision Sparks LLM Intelligence, 2026, arXiv:2610.14709 Abstract.',
    C: [['PersonaFactory (2026-11)', '모델이 쓴 합성 사용자 프롬프트는 한 언어에 문체가 밋밋합니다', '요청 내용은 두고 말투 · 타자 습관 · 언어 행동을 합성 persona에 맞춰 사용자 턴을 다시 쓰고 응답도 다시 만듭니다(85개 언어)'],
      ['Vela (2026-10)', '정적 텍스트와 합성 데이터는 사용자 행동이 시간에 따라 어떻게 바뀌는지 담지 못합니다', '대형 소셜 미디어 플랫폼의 실제 사용자 행동 로그를 학습 가능한 과제와 궤적으로 바꿉니다(궤적은 교사 모델이 생성)']] });
  two({ sub: '남은 문제 ③ 응답 디코딩과 mix 품질', short: '남은 문제: 품질',
    title: '마지막은 응답을 어떻게 만들고\n**mix 품질을 어떻게 재는가**입니다',
    foot: 'Synthesizing Instruction-Tuning Datasets with Contrastive Decoding (CoDIT), 2026, arXiv:2604.13538 Abstract · Fixing It in Post (TuluTalk), 2025, arXiv:2506.06522 v3 Abstract · §1.',
    C: [['CoDIT (2026-04)', '강한 모델이 만든 응답에는 사전학습 세계 지식과 지시 수행 능력이 뒤섞여 있습니다', 'post-trained 모델을 expert로, 그 사전학습 체크포인트를 amateur로 두고 대조 디코딩해 응답을 만듭니다'],
      ['TuluTalk (2025-06)', '공개 post-training mix를 체계적으로 나란히 비교한 연구가 없어 무엇이 품질을 정하는지 모릅니다', 'Tulu 3 mix와 SmolTalk을 Magpie 주석으로 비교하고, 걸러서 Tulu보다 14% · SmolTalk보다 23% 작은 TuluTalk를 만듭니다']] });
}

/* ---------- 마무리 ---------- */
slides.push({ part: 'end', plain: true, title: '마무리', short: '마무리', cues: [],
  body: el({ cls: 'end-t' }, '끝') });

/* 데이터 장마다 오른쪽 위에 축 띠를 붙인다 */
slides.forEach((sl) => { if (sl.ax) { sl.body += axBand(sl.ax); delete sl.ax; } });

window.DECK = { parts: PARTS, slides };
