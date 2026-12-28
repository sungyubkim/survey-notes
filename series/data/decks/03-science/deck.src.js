/* Science deck.
 * 이 파일이 원본이고 deck.js는 저장소 루트의 tools/texify.mjs가 TeX 수식을 MathJax SVG로 미리 렌더해 만든다.
 * 데이터마다 "변화 장"(원천 샘플이 무엇 하나 바뀌어 새 샘플이 되는 과정)과 "구축 장"(파이프라인과 규모)을 두고,
 * 두 장의 오른쪽 위에 5칸 축 띠(원천 · 근거 · 형식 · 난도 · 오염)를 붙여 그 데이터가 깊게 판 축을 초록으로 칠한다.
 * 계보도의 갈래 색: 원천 갈래 초록, 검증·정제 갈래 진한 테두리(엔진 --ink). */
const NEW = 'var(--g)', SUB = 'var(--amber)';
const INK = 'var(--ink)';

/*@include deck-common*/
const PARTS = [
  { id: 'cover', tag: '', name: '표지' },
  { id: 'p1', tag: 'PART 1', name: '개요' },
  { id: 'p2', tag: 'PART 2', name: '출발점' },
  { id: 'p3', tag: 'PART 3', name: '원천 갈래' },
  { id: 'p4', tag: 'PART 4', name: '검증·정제' },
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
/* 세로 막대 묶음: R = [라벨, 값, 색, 값 글자, 강조]. base 아래는 자른다. by는 막대 바닥 y */
const vbars = (R, base, k, x0, gap, bw, by) => { by = by || 380; return R.map((r, i) => { const x = x0 + i * gap, y = by - (r[1] - base) * k;
  return '<rect x="' + x + '" y="' + y.toFixed(1) + '" width="' + bw + '" height="' + (by - y).toFixed(1) + '" rx="6" style="fill:' + r[2] + '"/>'
    + T(x + bw / 2, y - 14, r[3], { z: 21, b: 800, c: r[4] || 'ink' }) + T(x + bw / 2, by + 34, r[0], { z: 18, b: 700, c: r[4] || 'ink' }); }).join('') + L(x0 - 20, by + 1, x0 + (R.length - 1) * gap + bw + 20, by + 1); };

/* ---------- 이 deck의 부품 ---------- */
/* 샘플 상자: 데이터 한 건을 담는 둥근 상자. tag는 머리 라벨, on이면 초록 테두리 */
const sbox = (x, y, w, h, tag, html, on) => '<div class="abs" style="left:' + x + 'px;top:' + y + 'px;width:' + w + 'px;height:' + h + 'px;border-radius:14px;background:var(--soft);border:2px solid ' + (on ? 'var(--g)' : 'var(--soft2)') + '">'
  + inner(22, 14, w - 44, 19, tag, on ? 'b8 g' : 'b8 m') + html + '</div>';
/* 논문 서사 박자 판: 라벨(① 막힌 점 등)과 본문 (02 deck에서 가져옴) */
const beat = (x, y, w, h, lab, html, d) => cardS({ x, y, w, h, d }, inner(30, 16, w - 60, 18, lab, 'b8 g') + inner(30, 48, w - 60, 19, html, 'b5'));
/* 마지막 장 아래쪽의 ⑤ 띠: 남은 한계와 "그래서 무엇" 한 줄 */
const tail5 = (y, h, lim, so, sy) => cardS({ x: 120, y, w: 1680, h, d: .5 }, inner(30, 16, 1620, 18, '⑤ 남은 한계', 'b8 m') + inner(30, 46, 1620, 19, lim, 'b5')
  + inner(30, sy || h - 48, 1620, 19, '<b class="g">그래서</b> ' + so, 'b5'));
/* 변화 장: 위쪽 띠에 ①②, 아래에 왼쪽 원천 샘플 · 가운데 바뀐 것 하나 · 오른쪽 이 데이터의 샘플을 같은 가로선에 둔다.
 * 단계 0: ①② 띠와 원천 샘플, 1: 바뀐 것, 2: 새 샘플. 오른쪽 상자 안의 Hs(3, …)는 단계 3에 나온다 */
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
 * 문항 한 건이 학습 데이터가 되는 경로. 칸 아래 회색 글자는 축 띠의 축 이름이다. 점선 칸은 일부 데이터에만 있다. */
/* 칸: [x, y, w, h, 이름, 바꾼 PART, 점선, 칸 아래 축 이름] */
const PMAP = {
  web: [0, 214, 128, 44, '웹 · 문서', [2, 3, 5], 0], book: [0, 308, 128, 44, '교재', [3, 4], 0], synth: [0, 402, 128, 44, 'LLM 합성', [3], 0],
  extract: [170, 308, 128, 44, '문항 만들기', [2, 3, 5], 0, '원천'], ref: [320, 308, 128, 44, '참조 답', [3, 4], 0, '근거'], form: [470, 308, 128, 44, '답 형식', [3, 4, 5], 0, '형식'], filt: [620, 308, 128, 44, '거름 · 선별', [4, 5], 0, '난도 · 오염'],
  trace: [794, 178, 128, 44, '교사 응답', [3], 0], sft: [944, 178, 128, 44, 'SFT 학습', null, 0], verify: [794, 438, 128, 44, '채점기', [4, 5], 0], rl: [944, 438, 128, 44, 'RL 학습', null, 0] };
/* r = 0: [PART 번호, 이름, 바꾼 칸], r = PART 번호: [데이터, 가리키는 칸, 바꾼 것] */
const PNOTES = {
  0: [[2, 'PART 2 출발점', '웹 문서에서 문답 회수'], [3, 'PART 3 원천 갈래', '교재 · 문서 · 합성으로 문항과 참조 답'], [4, 'PART 4 검증 · 정제', '짧은 정답, 원문 정제, 오염 제거'], [5, 'PART 5 2026', '오답 맞춤 합성, 9지선다, rubric']],
  2: [['MAmmoTH2', ['web', 'extract'], '사전학습 웹 코퍼스에서 문답 10M 회수']],
  3: [['SCP-116K', ['book', 'extract', 'ref'], '교재에서 문제 · 풀이를 따로 꺼내 짝지음'], ['NaturalReasoning', ['web', 'extract', 'ref'], '문서를 질문과 참조 답으로 역번역'],
    ['Nemotron-Science', ['synth', 'form', 'trace'], '주제 지정 객관식, GPT-OSS-120B trace']],
  4: [['WebInstruct-verified', ['ref', 'form', 'verify'], '사람 답 확인, 짧은 정답, 모델 verifier'], ['MegaScience', ['book', 'ref', 'filt'], '교과서 원문으로 답 정제, 오염 제거']],
  5: [['Logics-STEM', ['web', 'extract'], '오답 질문으로 문서를 찾아 QA 합성'], ['Golden Goose', ['form', 'verify'], '서술형 문답을 9지선다 빈칸으로'], ['Dr. SCI', ['form', 'filt', 'verify'], '검증형 · 서술형 분리, 쉬운 문제 제거, rubric']] };
/* 고정 선: 세 원천이 공통 경로로 모였다가 SFT · RL로 갈린다. 고리: 1단계 모델이 틀린 질문으로 문서를 다시 찾는다(Logics-STEM) */
const PWIRES = (() => { const ar = (x1, y1, x2, y2) => AR(x1, y1, x2, y2, 'var(--mute)', 2), ln = (x1, y1, x2, y2) => L(x1, y1, x2, y2, 'stroke:var(--mute);stroke-width:2');
  return B(-20, 110, 1270, 480, 'var(--line)', 'var(--soft)', 20) + T(0, 140, '문항 한 건이 학습 데이터가 되기까지', { a: 'start', z: 17, b: 700, c: 'mute' })
    + ln(128, 236, 146, 236) + ln(128, 424, 146, 424) + ln(146, 236, 146, 424) + ar(128, 330, 169, 330)
    + [[298, 319], [448, 469], [598, 619]].map(([a, b]) => ar(a, 330, b, 330)).join('')
    + ln(748, 330, 770, 330) + ln(770, 200, 770, 460) + ar(770, 200, 793, 200) + ar(770, 460, 793, 460) + ar(922, 200, 943, 200) + ar(922, 460, 943, 460)
    + ln(1008, 178, 1008, 150) + ln(1008, 150, 30, 150) + ar(30, 150, 30, 213) + T(560, 142, '1단계 모델이 틀린 질문으로 문서를 다시 찾음', { a: 'start', z: 16, b: 700, c: 'mute' }); })();
const PMAPCFG = { M: PMAP, notes: PNOTES, wires: PWIRES, nx: 1300, ny: 350, z: 18, sub: '파이프라인 지도',
  foot: ['초록 테두리 = 이 deck의 데이터가 바꾼 칸, 번호 = 바꾼 PART. 칸 아래 회색 글자는 축 띠의 축 이름. 데이터마다 거치지 않는 칸이 있는 개념도.',
    '초록 테두리 = 이 PART의 데이터가 바꾼 칸, 번호 = 오른쪽 데이터, 흐린 글자 = 다른 PART에서 바꾼 칸. 칸 아래 회색 글자는 축 띠의 축 이름.'] };
/* 샘플 안의 줄: 글자 크기 z, 색 class */
const ln = (x, y, w, z, html, cls) => inner(x, y, w, z, html, cls || 'b5');
/* 이 글꼴은 숫자 사이 공백이 좁아 숫자 나열이 붙어 보이므로 공백을 두 칸으로 넓힌다 */
const ns = (t) => t.replace(/ /g, '&nbsp;&nbsp;');
/* 축 띠: 5칸 중 on에 든 칸만 초록 */
const AX = ['원천', '근거', '형식', '난도', '오염'];
const AXN = ['질문 원천', '정답 근거', '검증 가능성과 답 형식', '난이도 선별', '오염 · 중복 제거'];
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
/* 작은 표(SVG): rows[0]은 머리글, xs는 열의 x, hi(i,j)가 참이면 초록 */
const mtab = (rows, xs, w, hi) => rows.map((r, i) => r.map((c, j) => { const h = i && hi && hi(i, j);
  return T(xs[j], 30 + i * 50, c, { a: 'start', z: i ? 20 : 18, b: i === 0 ? 700 : (h ? 800 : 600), c: i === 0 ? 'mute' : (h ? 'g' : 'ink') }); }).join('')
  + (i ? L(0, 8 + i * 50, w, 8 + i * 50) : '')).join('');
/* 숫자 카드 줄: [큰 숫자, 설명] */
const stat = (x, y, w, big, txt, hi) => inner(x, y, w, 40, big, hi ? 'b8 g' : 'b8') + inner(x, y + 60, w, 19, txt, 'b5 m');


const P = {
  mam: ['MAmmoTH2: Scaling Instructions from the Web', 2024, '2405.03548'],
  scp: ['SCP-116K: A High-Quality Problem-Solution Dataset and a Generalized Pipeline for Automated Extraction in the Higher Education Science Domain', 2025, '2501.15587'],
  nr: ['NaturalReasoning: Reasoning in the Wild with 2.8M Challenging Questions', 2025, '2502.13124'],
  ln: ['Llama-Nemotron: Efficient Reasoning Models', 2025, '2505.00949'],
  gr: ['General-Reasoner: Advancing LLM Reasoning Across All Domains', 2025, '2505.14652'],
  ms: ['MegaScience: Pushing the Frontiers of Post-Training Datasets for Science Reasoning', 2025, '2507.16812'],
  ls: ['Logics-STEM: Empowering LLM Reasoning via Failure-Driven Post-Training and Document Knowledge Enhancement', 2026, '2601.01562'],
  gg: ['Golden Goose: A Simple Trick to Synthesize Unlimited RLVR Tasks from Unverifiable Internet Text', 2026, '2601.22975'],
  dr: ['Improving Data and Reward Design for Scientific Reasoning in Large Language Models', 2026, '2602.08321'],
};
const pp = (k) => paper.apply(null, P[k]);
const sep = (y) => '<div class="abs" style="left:30px;right:30px;top:' + y + 'px;border-top:1.5px solid var(--line)"></div>';
const ms2 = 'm/s<sup>2</sup>';

/* ---------- 표지 ---------- */
slides.push({ part: 'cover', plain: true, title: 'Science', short: '표지', cues: [],
  body: el({ cls: 'cover-green', rel: true, k: 'wipe' }) + coverBlocks()
    + el({ cls: 'cover-meta', d: .5 }, '2026-12')
    + el({ tag: 'h1', cls: 'cover-title', d: .45, style: 'top:360px;font-size:104px;line-height:1.15' }, 'Science')
    + el({ x: 128, y: 700, d: .8, cls: 'b7', style: 'font-size:30px;color:var(--k)' }, 'MAmmoTH2에서 rubric · agentic 과학 환경까지 · 핵심 데이터 9개') });

/* ---------- PART 1 개요 ---------- */
{
  const K = [['출발점 · 2024', '웹 문답 회수', '웹에 이미 있는 <b class="g">문답을 회수</b>했습니다', [['MAmmoTH2', '10M']]],
    ['원천 갈래 · 2025 상반기', '질문을 어디서 얻나', '교재 추출, 문서 역번역, <b class="g">GPQA형 합성</b>이 나란히 나왔습니다', [['SCP-116K', '문제 116,756'], ['NaturalReasoning', '2.8M'], ['Nemotron-Science', '708,920']]],
    ['검증 · 정제 갈래 · 2025 중반', '정답을 믿을 수 있나', '짧은 정답과 모델 verifier, <b class="g">교과서 근거</b>가 공용 원천이 됐습니다', [['WebInstruct-verified', '약 230K'], ['MegaScience', '1,261.5K']]]];
  slides.push({ part: 'p1', sub: '결론', title: '과학 데이터는 질문과 정답의 출처를 두고 갈라져\n**검증형·서술형 분리까지** 왔습니다', short: '결론',
    cues: [cue('범위', '수학은 01 deck, 과학 코딩은 02 deck, 도메인 혼합(GURU, Webscale-RL)은 17 deck에서 다룹니다')],
    foot: foot('MegaScience 1,261.5K = 651.8K + 436.4K + 173.3K(MegaScience Table 4).'),
    body: K.map((k, i) => cardS({ x: 120 + i * 570, y: 352, w: 540, h: 424, d: .2 + i * .12, cls: i === 2 ? 'gl' : '', head: k[0] },
      inner(30, 90, 480, 26, k[1], 'b8') + inner(30, 134, 480, 20, k[2], 'b5') + sep(206)
      + k[3].map((m, j) => inner(30, 222 + j * 48, 280, 19, m[0], 'b7') + inner(310, 222 + j * 48, 210, 19, m[1], 'b7 m')).join(''))).join('')
      + cardS({ x: 120, y: 796, w: 1680, h: 144, d: .6, cls: 'gl', head: '2026년' },
        inner(40, 80, 1600, 23, '검증형은 규칙으로, 서술형은 <b class="g">rubric으로</b> 채점하도록 나누는 설계(Dr. SCI)가 기본이 됐고, 하반기에는 논문 원천과 agentic 과제로 넓어집니다', 'b5')) });
}
/* 동기 ① 표현 다양성 */
{
  const rows = [['모델 답', '물리적으로', '문자열 일치'], [ns('6 N'), '맞음', '<span class="g">일치</span>'], [ns('6.0 N'), '맞음', '<span class="am">불일치</span>'],
    [ns('6 kg') + '·' + ms2, '맞음', '<span class="am">불일치</span>'], [ns('0.006 kN'), '맞음', '<span class="am">불일치</span>']];
  slides.push({ part: 'p1', sub: '왜 어려운가 ① 표현', short: '동기: 표현',
    title: '과학 정답은 단위와 유효숫자가 제각각이라\n**문자열 일치가 맞는 답을 버립니다**',
    cues: [cue('이어지는 장', 'WebInstruct-verified가 규칙 대신 모델 verifier로 같은 답인지 판정합니다')],
    foot: foot('문제와 답은 설명용 예시. F = ma = 2 × 3 = 6 N.'),
    body: cardS({ x: 120, y: 352, w: 620, h: 588, d: .2, head: '문제와 참조 답' },
      inner(36, 92, 548, 21, '<b>문제</b>: 질량 2 kg인 물체를 3 ' + ms2 + '로 가속하려면 힘이 얼마나 필요한가?', 'b5') + sep(220)
      + inner(36, 244, 548, 19, '참조 답', 'b7 m') + inner(36, 280, 548, 34, ns('6 N'), 'b8'))
      + table(765, 352, [300, 290, 400], rows, 72, 20, null, .35)
      + cardS({ x: 765, y: 760, w: 1035, h: 180, d: .5, cls: 'gl', head: '규칙 채점이 주는 보상' },
        inner(40, 88, 960, 22, '맞는 답 4개 중 <b class="am">1개만</b> 보상을 받습니다', 'b5')) });
}
/* 동기 ② 서술형 */
{
  const ans = (y, tag, txt, cls) => '<div class="abs" style="left:30px;right:30px;top:' + y + 'px;height:150px;border-radius:12px;background:var(--soft)"></div>' + inner(52, y + 16, 520, 19, tag, 'b7 m') + inner(52, y + 52, 520, 20, txt, cls || 'b5');
  const rub = [['Essential', '저해제가 기질과 활성 부위를 두고 경쟁한다', 'A 충족 · B 충족'], ['Important', '기질을 충분히 늘리면 같은 Vmax에 도달한다', 'A 충족 · B 누락'], ['Pitfall', 'Vmax가 낮아진다고 쓴다', 'B 해당 → 감점']];
  slides.push({ part: 'p1', sub: '왜 어려운가 ② 서술형', short: '동기: 서술형',
    title: '서술형 과학 문제는 참조 답과 한 줄로 대조할 수 없어\n**채점 기준을 항목으로 쪼개야** 합니다',
    cues: [cue('이어지는 장', 'Dr. SCI가 서술형 문항마다 rubric 항목을 붙입니다')],
    foot: foot('질문 · 답 · rubric 항목은 설명용 예시. 항목 이름은 Dr. SCI의 네 범주 중 셋.'),
    body: cardS({ x: 120, y: 352, w: 640, h: 588, d: .2, head: '기전 설명형 질문' },
      inner(36, 88, 568, 20, '<b>질문</b>: 경쟁적 저해제는 왜 Km을 높이고 Vmax는 바꾸지 않는가?', 'b5')
      + ans(170, '답 A: 참조 답과 표현이 다름', '활성 부위 자리다툼 때문이며, 기질이 많으면 저해제를 밀어내 최대 속도는 그대로다')
      + ans(340, '답 B: 유창하지만 틀린 대목이 있음', '저해제가 기질 결합을 방해하므로 Km이 오르고 Vmax도 함께 낮아진다', 'b5'))
      + cardS({ x: 785, y: 352, w: 1015, h: 588, d: .4, cls: 'gl', head: '항목으로 쪼갠 채점 기준' },
        rub.map((r, i) => inner(40, 92 + i * 140, 190, 20, r[0], i === 2 ? 'b8 am' : 'b8 g') + inner(240, 92 + i * 140, 735, 20, r[1], 'b5') + inner(240, 132 + i * 140, 735, 19, r[2], 'b5 m')).join('')) });
}
/* 동기 ③ 원천 지도 */
{
  const S = [['웹 문답', 'Q&A 사이트 · 일반 문서', '규모가 크지만 답이 없거나 형식이 깨진 항목이 섞임', 'MAmmoTH2 · NaturalReasoning'],
    ['교과서 · 시험 자료', '대학 교재 · 시험 PDF', '참조 답의 근거가 있지만 디지털화와 추출이 비쌈', 'SCP-116K · MegaScience'],
    ['논문', '동료 심사 논문 · arXiv', '최신이고 전문적이지만 답이 대개 서술형', 'WildSci · SPARK'],
    ['LLM 합성', 'GPQA형 객관식 생성', '원하는 형식으로 만들지만 평가 문항과 가까워 오염 위험', 'Nemotron-Science · Logics-STEM']];
  slides.push({ part: 'p1', sub: '왜 어려운가 ③ 원천', short: '동기: 원천',
    title: '과학 문항은 웹·교과서·논문·합성으로 흩어져\n**원천마다 답의 질이 다릅니다**',
    cues: [cue('이어지는 장', '원천 갈래의 세 데이터가 교재, 일반 문서, 합성을 하나씩 팠습니다')],
    foot: foot('원천별 장단점은 뒤 장 데이터들의 서술을 모은 것.'),
    body: S.map((s, i) => cardS({ x: 120 + i * 425, y: 352, w: 400, h: 588, d: .2 + i * .1, cls: i === 1 ? 'gl' : '', head: s[0] },
      inner(28, 88, 344, 20, s[1], 'b7 m') + sep(150) + inner(28, 172, 344, 21, s[2], 'b5') + sep(400) + inner(28, 420, 344, 19, s[3], 'b7'))).join('') });
}
/* 계보도: 행은 시기, 화살표 라벨은 앞 데이터의 남은 한계. "출처:"가 붙은 라벨은 뒤 데이터의 문제가 앞 데이터가 아닌 곳에서 왔음을 뜻한다 */
{
  const W = 250, H = 50, RP = 120, C = [130, 440, 750, 1060, 1380], CY = 5 * RP - 30;
  const RL = ['2024', '2025-01~02', '2025-05', '2025-07', '2026-01~02'];
  const ST = { o: ['var(--soft2)', 'var(--soft)'], s: [NEW, 'var(--gs)'], r: [INK, 'var(--soft)'], c: ['var(--soft2)', 'none'] };
  const N = {}, nd = (id, c, r, name, sub, k) => { const x = C[c], y = r * RP; N[id] = { x, y };
    return B(x, y, W, H, ST[k][0], ST[k][1], 10) + T(x + W / 2, y + 22, name, { z: 19, b: 800 }) + T(x + W / 2, y + 43, sub, { z: 16, b: 500, c: 'mute' }); };
  let s = RL.map((r, i) => T(0, i * RP + 31, r, { a: 'start', z: 17, b: 700, c: 'mute' })).join('') + T(0, CY + 31, '2026 후보', { a: 'start', z: 17, b: 700, c: 'mute' });
  s += [['MA', 2, 0, 'MAmmoTH2', '웹 문답 10M 회수', 'o'],
    ['SC', 0, 1, 'SCP-116K', '교재에서 문제-풀이 추출', 's'], ['NR', 2, 1, 'NaturalReasoning', '문서 근거 질문 2.8M', 's'],
    ['NS', 1, 2, 'Nemotron-Science', '주제 지정 객관식 합성', 's'], ['WV', 4, 2, 'WebInstruct-verified', '짧은 정답 + 모델 verifier', 'r'],
    ['MS', 1, 3, 'MegaScience', '교과서 근거 · 오염 제거', 'r'],
    ['GG', 1, 4, 'Golden Goose', '서술형 텍스트 → 9지선다', 's'], ['LS', 2, 4, 'Logics-STEM', '오답 맞춤 문서 검색', 's'], ['DR', 4, 4, 'Dr. SCI', '검증형 · 서술형 분리', 'r']].map((a) => nd.apply(null, a)).join('');
  s += [['SPARK', '논문 skeleton 합성'], ['WildSci', '논문 → 객관식'], ['K2-Horizon', 'sandbox 과제 9,220'], ['Feynman-0 Flash', '물리 agentic RL'], ['P1', '올림피아드 물리 5,065']]
    .map((c, i) => B(130 + i * 312, CY, 290, H, ST.c[0], ST.c[1], 10, 1) + T(275 + i * 312, CY + 22, c[0], { z: 19, b: 800, c: 'mute' }) + T(275 + i * 312, CY + 43, c[1], { z: 16, b: 500, c: 'mute' })).join('');
  const opt = (c, r, t) => T(C[c] + W / 2, r * RP + 31, t, { z: 17, b: 500, c: 'mute' });
  s += opt(0, 0, 'SciInstruct (2024)') + opt(0, 3, 'GURU · Webscale-RL (17 deck)') + opt(0, 4, 'BioAlchemy');
  const E = (x1, y1, x2, y2, c) => AR(x1, y1, x2, y2, c, 2.5);
  /* 화살표 라벨: 줄 배열을 20px 간격으로 쓴다 */
  const lab = (x, y, lines, a, g) => lines.map((t, i) => T(x, y + i * (g || 20), t, { a, z: 16, b: 600 })).join('');
  const e = E(875, H, 875, RP - 2, NEW) + lab(860, 78, ['문서 속 질문만 추출', '1.5M에서 GPQA 25.37'], 'end')
    + E(1000, 30, 1470, 2 * RP - 2, INK) + lab(1180, 62, ['LLM 정제로 10% 환각', '짧은 최종 답 없음'], 'start')
    + E(230, RP + H, 440, 3 * RP + 15, INK) + lab(300, 205, ['n-gram이 놓친 유출 19K', '성능이 낮아 혼합에서 제외'], 'start')
    + E(770, RP + H, 670, 3 * RP - 2, INK) + lab(725, 200, ['웹 근거 참조 답에 잡음', '참조 답 18% 없음'], 'end')
    + E(565, 2 * RP + H, 565, 3 * RP - 2, INK) + lab(550, 312, ['객관식만', 'SciBench 23.44', '의역 164K'], 'end', 18)
    + E(875, RP + H, 875, 4 * RP - 2, NEW) + E(650, 2 * RP + H, 800, 4 * RP - 2, NEW) + lab(890, 300, ['원천 제공(두 화살표) · 출처: 외부', '정적 SFT가 실패 영역을 못 덮음'], 'start')
    + E(565, 3 * RP + H, 565, 4 * RP - 2, NEW) + lab(550, 438, ['SFT만 · RL 보상은 다음 과제', '출처: 외부 · RLVR 데이터 포화'], 'end')
    + E(690, 3 * RP + 35, 1400, 4 * RP - 2, INK) + lab(1020, 395, ['SFT만 검증', '쉬운 문제 · 깨진 참조 답'], 'start')
    + E(1505, 2 * RP + H, 1505, 4 * RP - 2, INK) + lab(1490, 320, ['짧은 정답만 ·', 'hacking에 약한 모델 보상'], 'end')
    + E(1000, RP + 45, 1420, 4 * RP - 2, INK) + lab(1120, 215, ['공개본 1.15M 중', '210K 참조 답 없음'], 'start');
  const LG = [['o', '출발점'], ['s', '원천 갈래'], ['r', '검증 · 정제 갈래'], ['c', '2026 후보(남은 문제 장)']];
  const lg = LG.map((g, i) => { const x = (i % 2) * 210, y = Math.floor(i / 2) * 38; return B(x, y, 28, 24, ST[g[0]][0], ST[g[0]][1], 6, g[0] === 'c') + T(x + 38, y + 19, g[1], { a: 'start', z: 17, b: 600 }); }).join('')
    + T(0, 98, '회색 글자: 장을 두지 않은 데이터', { a: 'start', z: 17, b: 600, c: 'mute' });
  slides.push({ part: 'p1', sub: '계보도', title: '웹 문답 회수에서 원천 갈래와\n**검증·정제 갈래가** 갈라졌습니다', short: '계보도',
    foot: foot('참조 답 18% 없음 = 100% − 81.68%(NaturalReasoning §3.4). 210K는 공개본 1.15M 기준(Dr. SCI 부록 A.1).'),
    cues: [cue('읽는 법', '화살표는 앞 데이터를 원천으로 쓰거나 한계를 이어받은 방향이고, 라벨은 앞 데이터의 남은 한계입니다. "출처:"가 붙은 라벨은 뒤 데이터의 문제가 외부 사건이나 다른 학습 방식에서 왔다는 뜻입니다')],
    body: svg(1340, 196, 460, 110, G(.1, lg)) + svg(120, 320, 1680, 620, G(.15, s) + G(.3, e)) });
}
/* 차별점 축 */
{
  const axCard = (x, w, i, def, ex, rival, d) => cardS({ x, y: 352, w, h: 588, d, head: AXN[i] },
    sv(30, 84, w - 60, 50, axStrip(0, 0, [i])) + inner(30, 146, w - 60, 21, def, 'b7')
    + '<div class="abs" style="left:30px;right:30px;top:226px;height:196px;border-radius:12px;background:var(--soft)"></div>' + inner(52, 242, w - 104, 20, ex, 'b5')
    + inner(30, 444, w - 60, 20, rival, 'b5 m'));
  slides.push({ part: 'p1', sub: '차별점 축 ① 문항 쪽', short: '축: 문항',
    title: '문항 쪽 세 축은 질문과 정답을 어디서 얻고\n**어떤 형식으로 채점하나**입니다',
    cues: [cue('축 띠 읽는 법', '데이터 장 오른쪽 위의 다섯 칸 띠는 이 다섯 축이고, 그 데이터가 깊게 판 축만 초록으로 칠합니다')],
    foot: foot('예시 상자의 값은 설명용 예시.'),
    body: axCard(120, 540, 0, '질문을 웹, 교과서, 논문, LLM 합성 중 어디서 얻는가', '웹 Q&A 페이지의 질문<br>교과서 장말 문제<br>논문의 주장과 근거<br>GPQA를 본뜬 합성 객관식', '경쟁 지점: 원천의 난이도 · 전문성 · 저작권 · 규모', .2)
      + axCard(690, 540, 1, '참조 답을 원문에서 가져오는가, 교사 모델이 새로 만드는가', '<b>원문 근거</b>: 교과서 해답에서 6 N을 확인<br><b>교사 생성</b>: 모델이 풀어서 6 N이라고 씀', '경쟁 지점: 원문 근거를 남길수록 답을 믿을 수 있지만 규모를 키우기 어려움', .32)
      + axCard(1260, 540, 2, '객관식, 짧은 정답, 서술형 중 무엇으로 만들고 무엇으로 채점하나', '(A)~(D) 중 하나 → 규칙<br>2.5 ' + ms2 + ' → 모델 verifier<br>기전 설명 문단 → rubric', '경쟁 지점: 규칙 매칭 · 모델 verifier · rubric 중 무엇으로 보상을 주나', .44) });
  slides.push({ part: 'p1', sub: '차별점 축 ② 선별 쪽', short: '축: 선별',
    title: '선별 쪽 두 축은 쉬운 문제와\n**벤치마크 의역을 어떻게 거르나**입니다',
    cues: [],
    foot: foot('예시 상자의 처리는 뒤 장의 데이터(Dr. SCI, MegaScience, Logics-STEM)에서 가져온 예.'),
    body: axCard(120, 825, 3, '모델 rollout 성공률로 쉬운 문제를 거르는가', '문항마다 rollout 8개<br>8개 모두 정답 → <b>제거</b> · 3개 정답 → 유지', '경쟁 지점: "모두 맞히는 문제를 버린다"는 같고 기준 모델과 임계가 다름', .2)
      + axCard(975, 825, 4, 'GPQA · MMLU-Pro 같은 평가 문항과의 의미 중복을 어떻게 지우나', '단어만 바꾼 벤치마크 의역<br>13-gram 일치로는 놓침 → <b>임베딩 검색 + LLM 판정</b>이 잡음', '경쟁 지점: n-gram에서 임베딩 검색과 LLM 판정으로 강해지는 중', .32) });
}

mapSlide(PMAPCFG, 'p1', 0, '과학 데이터는 문항 원천부터 답 형식 · 채점기까지\n**파이프라인의 다른 칸**을 바꿨습니다', '파이프라인 지도');

/* ---------- PART 2 출발점 ---------- */
mapSlide(PMAPCFG, 'p2', 2, 'MAmmoTH2는 **웹 문서에서 문답을 회수**하는\n기본 경로를 만들었습니다', '출발점 지도');
/* 논문마다 첫 장(변화 장)의 위쪽 띠에 ① 막힌 점과 ② 핵심 통찰, 마지막 장에 ④ 근거(조건 포함)와 ⑤ 남은 한계를 둔다 */
chg({ part: 'p2', sub: 'MAmmoTH2: 변화', short: 'MAm 변화', ax: [0, 1],
  title: 'MAmmoTH2는 지시 데이터를\n**웹에 있던 문답으로** 바꿨습니다',
  why: 'GPT-4로 시드를 불린 합성 지시 데이터는 편향되고 다양하지 않으며 환각이 많고, 공개 학습 데이터는 대부분 수학에 한정됩니다. 원문은 앞 데이터의 실패를 수치로 재지 않았습니다',
  key: '사전학습 코퍼스에 고품질 문답이 이미 대량으로 흩어져 있고, 회수한 문답을 LLM으로 정제하는 단계가 품질을 좌우한다고 봤습니다',
  head: '사람이 쓴 지시 대신 웹에 이미 있는 문답을 쓰면?',
  left: ['앞 세대 지시 데이터: 사람 작성 또는 GPT-4 합성', ln(22, 60, 640, 21, '<b>지시</b>: 사람이 쓰거나 GPT-4가 시드에서 불린 문제', 'b5') + ln(22, 120, 640, 21, '<b>응답</b>: 사람이나 GPT-4가 작성', 'b5')
    + ln(22, 220, 640, 21, '합성은 편향 · 환각이 많고 공개본은 수학에 치우침', 'b8 am')],
  op: '사전학습 웹 코퍼스에서 문답을 회수',
  cues: [cue('선정 이유', '초록이 보고하는 성과는 MATH · GSM8K라 과학 전용 데이터가 아니지만, 웹 문답을 회수하는 방식을 NaturalReasoning · WebInstruct-verified · MegaScience가 이어받았습니다')],
  right: ['WebInstruct 샘플: 웹 문서에서 꺼낸 문답', ln(22, 60, 660, 20, '<b>원문</b>: 대학 물리 숙제 도움 사이트의 질문 · 답변 페이지', 'b5')
    + ln(22, 116, 660, 20, '<b>지시</b>: 페이지에 있던 질문', 'b5') + ln(22, 172, 660, 20, '<b>응답</b>: 페이지에 있던 답변을 공개 LLM이 다듬음', 'b5')
    + ln(22, 250, 660, 20, '사람이 이미 써 둔 답을 근거로 씀', 'b8 g')],
  foot: foot(pp('mam') + ' §1 · §2.1 · §2.2. 샘플 내용은 설명용 예시.') });
{
  const tb = mtab([['평가', '학습 전', 'Math 부분집합', 'Science 부분집합'], ['MMLU-STEM', '51.4', '51.6', '58.9'], ['ARC-C', '77.6', '74.1', '83.6']], [0, 260, 450, 700], 900, (i, j) => j === 3);
  slides.push({ part: 'p2', sub: 'MAmmoTH2: 구축', short: 'MAm 구축', ax: [0, 1],
    title: '합성 지시가 편향돼 웹 문답 10M을 정제하자\n**GPQA가 24.7에서 32.4로** 올랐습니다',
    cues: [],
    foot: foot(pp('mam') + ' §4.1 Table 2 · §5.3 Table 5 · §5.4.'),
    body: flowCard([['관련 문서 회수', '사전학습 웹 코퍼스'], ['지시-응답 쌍 추출', '문서 안의 질문과 답'], ['공개 LLM으로 정제', '원문이 품질에 결정적이라고 본 단계', 1], ['자연 발생 지시 10M', 'MAmmoTH2 학습에 사용']])
      + proof(800, '④ 약한 통제 비교: 같은 Mistral-7B, 학습 분야만 다름', sv(40, 84, 920, 160, tb)
        + inner(40, 252, 920, 19, '부분집합 크기는 원문에 없습니다. 전체 WebInstruct로 학습한 headline은 GPQA 24.7 → 32.4, MATH 11.2 → 36.7이고, 앞 데이터와 같은 조건으로 비교한 결과는 아닙니다', 'b5 m'))
      + tail5(768, 172, '정제 뒤에도 잡음이 남습니다. 정제한 50건을 사람이 보니 78%는 나아졌지만 10%는 정제 중 환각이 생겼습니다. 뒤에 NaturalReasoning은 1.5M으로 늘리면 GPQA가 떨어진다고 쟀고, General-Reasoner는 대부분의 항목에 검증할 답이 없다고 봤습니다',
        '웹 문답을 회수해 쓸 때는 정제 결과를 표본으로 검사하고, RL에 쓰려면 검증할 수 있는 짧은 답을 따로 확보합니다') });
}

/* ---------- PART 3 원천 갈래 ---------- */
mapSlide(PMAPCFG, 'p3', 3, '원천 갈래는 교재 · 문서 · 합성으로\n**문항과 참조 답의 출처**를 바꿨습니다', '원천 지도');
chg({ part: 'p3', sub: 'SCP-116K: 변화', short: 'SCP 변화', ax: [0, 1],
  title: 'SCP-116K는 교육 자료에서\n**문제와 풀이를 짝지어** 꺼냈습니다',
  why: '수학에는 정제된 데이터가 늘었지만 대학 수준 과학 문제-풀이 데이터는 부족합니다. 기존 과학 데이터는 GPT-4 합성(CAMEL 물리 20,000쌍)이거나 초 · 중등 수준(ScienceQA 21,208문항)입니다',
  key: '원문은 한 문장으로 주장하지 않습니다. 방법으로 보면 실제 교육 자료에서 문제와 풀이를 꺼내 짝지어야 품질과 난도가 확보된다고 봤습니다',
  head: '합성 대신 대학 교육 자료에서 문제를 꺼내면?',
  left: ['원천: 이질적인 교육 자료', ln(22, 60, 640, 20, '<b>연습문제 3.2</b>: 25 °C에서 0.1 M 아세트산 용액의 pH를 구하라', 'b5') + ln(22, 100, 640, 20, '(K<sub>a</sub> = 1.8 × 10<sup>−5</sup>)', 'b5')
    + ln(22, 160, 640, 20, '<b>부록 B</b>: 3.2 풀이 …', 'b5') + ln(22, 230, 640, 21, '문제와 풀이가 서로 다른 쪽에 흩어져 있음', 'b8 am')],
  op: '문제와 풀이를 따로 추출하고 짝지어 검증', metric: 'GPQA-D, 같은 32B 증류', B: [54.04, '54.04 (CAMEL)'], A: [58.08, '58.08 (SCP 1K)'], keep: 'Qwen2.5-32B-Instruct · STILL-2 증류 데이터에서 과학 1,000개만 교체',
  right: ['SCP-116K 샘플: 문제-풀이 쌍', ln(22, 60, 660, 20, '<b>문제</b>: 0.1 M 아세트산 용액의 pH는?', 'b5')
    + ln(22, 116, 660, 20, '<b>풀이</b>: [H<sup>+</sup>] = √(K<sub>a</sub> · 0.1) ≈ 1.34 × 10<sup>−3</sup> M, pH ≈ 2.87', 'b5')
    + ln(22, 210, 660, 20, '풀이를 원래 자료에서 가져옴', 'b8 g')],
  foot: foot(pp('scp') + ' Abstract · §2 · §4.2 Table 1. 문제와 풀이는 설명용 예시. 막대는 STILL-2의 과학 부분(CAMEL) 대 SCP-116K 1,000개로 교체이고 0에서 시작.') });
{
  const bars = vbars([['STILL-2 원본 (CAMEL 과학)', 54.04, 'var(--soft2)', '54.04'], ['과학을 SCP-116K 1,000개로 교체', 58.08, NEW, '58.08', 'g']], 50, 15, 120, 420, 240, 165);
  slides.push({ part: 'p3', sub: 'SCP-116K: 구축', short: 'SCP 구축', ax: [0, 1],
    title: '대학 과학 문제가 없어 교재 467권에서 꺼내자\n**GPQA-D가 54.04에서 58.08로** 올랐습니다',
    cues: [],
    foot: foot(pp('scp') + ' §3.1 · §3.5 · §3.6 · §4.2 Table 1 · 19K와 53.68은 MegaScience(arXiv:2507.16812) §5.1 Table 6. 초록은 116,756을 "pairs"로 적어 본문과 다름. 세로축은 50에서 자름.'),
    body: flowCard([['학술 문서 6.69M에서 검색', '후보 4,270 → 고품질 원천 467'], ['문제 · 풀이 추출과 품질 필터', '불완전 추출 · 외부 참조 제거 → 문제 116,756'], ['번호와 의미 유사도로 짝짓기', '', 1], ['GPT-4o 검증', '검증된 문제-풀이 쌍 43,000', 1]])
      + proof(800, '④ 통제 비교: 같은 32B 증류에서 과학 데이터만 교체', sv(40, 90, 920, 210, bars)
        + inner(40, 300, 920, 19, '조건: Qwen2.5-32B-Instruct(학습 전 47.47)를 STILL-2 증류 데이터로 학습. GPQA-Diamond와 유사도로 고른 1,000개를 섞은 distill-mix는 58.59라 평가 세트에 맞춘 선별입니다', 'b5 m'))
      + tail5(768, 172, '원문에 한계 절은 없습니다. 이름의 116,756은 필터 뒤 문제 수이고 검증된 쌍은 43,000입니다. 뒤에 MegaScience가 LLM 판정으로 벤치마크 유출 19K를 찾았고, 오염을 지운 SCP-116K로 Qwen2.5-7B를 SFT하면 평균 53.68로 Instruct(58.80)보다 낮아 혼합에서 뺐습니다',
        '교육 자료에서 추출한 데이터도 쓰기 전에 벤치마크 오염 검사를 돌립니다') });
}
chg({ part: 'p3', sub: 'NaturalReasoning: 변화', short: 'NR 변화', ax: [0, 1],
  title: 'NaturalReasoning은 일반 문서를\n**질문과 참조 답으로 역번역**했습니다',
  why: '기존 추론 데이터는 답이 짧고 검증하기 쉬운 수학에 갇혀 있고 벤치마크에서 파생됩니다. Llama3.1-8B-Base SFT에서 WebInstruct는 500K일 때 GPQA 29.02였다가 1.5M에서 25.37로 떨어집니다',
  key: '어렵고 다양한 질문이 사후학습에서 샘플 효율이 높다고 보고, 문서에 이미 있는 질문을 꺼내지 않고 문서에 근거해 새 질문을 합성해야 한다고 봤습니다',
  head: '문답이 아닌 일반 문서에서 질문을 만들면?',
  left: ['원천: 사전학습 문서 (DCLM-baseline)', ln(22, 60, 640, 20, '… 반응 속도는 온도가 10 °C 오를 때마다 대략 두 배가 된다는 경험칙이 있다. 이 경험칙은 활성화 에너지가 50 kJ/mol 안팎인 반응에서 실온 부근에 잘 맞는다 …', 'b5 m')
    + ln(22, 240, 640, 21, '질문 형태가 아니고 답도 따로 없음', 'b8 am')],
  op: 'LLM이 추론 흔적을 찾아 자립형 질문과 참조 답으로 역번역', metric: 'GPQA-D, 같은 R1 · 8B', B: [37.8, '37.8 (OT-114k)'], A: [43.1, '43.1'], keep: '교사 DeepSeek-R1 · 학생 Llama3.1-8B-Instruct · 질문 100K씩',
  right: ['NaturalReasoning 샘플', ln(22, 60, 660, 20, '<b>질문</b>: 활성화 에너지가 50 kJ/mol인 반응을 300 K에서 310 K로 데우면 속도는 몇 배가 되는가?', 'b5')
    + ln(22, 160, 660, 20, '<b>참조 답</b>: 약 1.9배', 'b5') + ln(22, 240, 660, 20, '문서의 지식을 근거로 질문과 답을 함께 만듦', 'b8 g')],
  foot: foot(pp('nr') + ' §1 · §2.2 · §5 · Table 2(a). 문서와 문항은 설명용 예시. 1.9 ≈ exp[(50000 / 8.314)(1/300 − 1/310)]. 막대는 부록 G Table 8(OpenThoughts-114k 대 NaturalReasoning)이고 0에서 시작.') });
{
  const tb = mtab([['평가', 'NaturalReasoning', 'OpenThoughts-114k'], ['GPQA-Diamond', '43.1', '37.8'], ['MATH-500', '69.0', '82.2']], [0, 300, 600], 900, (i, j) => i === 1 && j === 1);
  slides.push({ part: 'p3', sub: 'NaturalReasoning: 구축', short: 'NR 구축', ax: [0, 1],
    title: '수학에 묶인 질문을 문서 근거 합성으로 바꾸자\n같은 R1 · 100K에서 **GPQA-D가 5.3점** 높았습니다',
    cues: [],
    foot: foot(pp('nr') + ' 부록 G Table 8 · §3.4 · Limitation · 210K는 Dr. SCI(arXiv:2602.08321) 부록 A.1(210K / 1.15M ≈ 18%). 5.3 = 43.1 − 37.8. 역번역 모델은 Table 1 기준.'),
    body: flowCard([['DCLM-baseline · FineMath 문서', ''], ['고난도 추론 흔적 탐지', ''], ['Llama-3.3-70B-Instruct가 질문 · 참조 답 합성', '질문 2.8M (공개 1.15M)', 1], ['증류 · RFT · DPO · RLVR에 사용', 'STEM · 경제 · 사회과학']])
      + proof(800, '④ 통제 비교: 같은 교사 · 학생 · 질문 수, 질문 원천만 다름', sv(40, 84, 920, 160, tb)
        + inner(40, 252, 920, 19, '조건: 교사 DeepSeek-R1, 학생 Llama3.1-8B-Instruct, 길이 필터 뒤 100K씩. 수학(MATH-500)은 OpenThoughts가 높습니다. 본문의 규모 비교(Table 2(a))는 데이터마다 응답 모델이 달라 질문만의 비교가 아닙니다', 'b5 m'))
      + tail5(768, 172, 'RL은 GRPO 50 step 예비 실험뿐입니다. 질문 2.8M 중 참조 답이 있는 것은 81.68%이고, 10단어 이상의 긴 답이 50.9%라 규칙 검증이 어렵습니다. 원문도 참조 답에 잡음이 있다고 인정하고, 뒤에 Dr. SCI는 공개본 1.15M 중 210K에 참조 답이 없다고 지적했습니다',
        'RLVR에 쓸 때는 참조 답이 없는 문항을 먼저 걸러 냅니다') });
}
chg({ part: 'p3', sub: 'Nemotron-Science: 변화', short: 'NS 변화', ax: [0, 2],
  title: 'Nemotron-Science는 과학 문항을\n**주제를 정한 객관식으로** 합성했습니다',
  why: '원문은 앞 과학 데이터의 한계를 밝히지 않습니다. 원문이 밝힌 동기는 LN-Nano 초기 실험에서 GPQA-D의 주요 영역인 화학 문항 정확도가 특히 낮아 화학 데이터를 늘렸다는 것뿐이고 수치는 없습니다',
  key: '원문은 한 문장으로 주장하지 않습니다. 방법으로 보면 분야 · 하위 주제 · 난도를 지정해 객관식을 합성하고 변형을 불려야 다양하고 확장 가능한 과학 문항이 된다고 봤습니다',
  head: '모은 문제 대신 주제와 난도를 정해 객관식을 합성하면?',
  left: ['앞 판: Llama-Nemotron 과학 문항 (2025-04)', ln(22, 60, 640, 20, '<b>문제</b>: 이상 기체 1 mol이 300 K에서 부피가 두 배가 되도록 등온 팽창할 때 한 일은? (A)~(D)', 'b5')
    + ln(22, 150, 640, 20, '<b>생성</b>: Nemotron-4-340B가 정한 주제로 Qwen2.5가 객관식 작성, DeepSeek-R1이 trace', 'b5') + ln(22, 250, 640, 21, '화학 문항 정확도가 특히 낮았음', 'b8 am')],
  op: '2025-12 v1: GPQA 주제를 본뜬 문항과 GPT-OSS-120B trace', op2: 'v1 시드는 Nemotron-Post-Training-Dataset-v1의 STEM 부분',
  right: ['Nemotron-Science-v1 MCQA 샘플', ln(22, 60, 660, 20, '<b>문제</b>: 수소 원자에서 n = 3 → 2 전이로 나오는 빛의 파장은?', 'b5')
    + ln(22, 120, 660, 20, '(A) 122 nm &nbsp; (B) 486 nm &nbsp; (C) 656 nm &nbsp; (D) 103 nm', 'b5') + ln(22, 176, 660, 20, '<b>trace</b>: 뤼드베리 식으로 계산하는 추론', 'b5')
    + ln(22, 250, 660, 20, '정답 (C): 보기 하나라 규칙으로 채점', 'b8 g')],
  foot: foot(pp('ln') + ' §3.1.3 · §7.2 · ' + ref('nvidia/Nemotron-Science-v1 데이터셋 카드', 'https://huggingface.co/datasets/nvidia/Nemotron-Science-v1') + '. 문항은 설명용 예시. v1 RQA의 생성 모델은 카드에 없음.') });
{
  const bars = vbars([['LN-Ultra SFT 뒤', 66.4, 'var(--soft2)', '66.4'], ['LN-Ultra GRPO 뒤', 76.0, NEW, '76.0', 'g'], ['교사 DeepSeek-R1', 71.5, 'var(--soft2)', '71.5']], 60, 8, 60, 300, 200, 165);
  slides.push({ part: 'p3', sub: 'Nemotron-Science: 구축', short: 'NS 구축', ax: [0, 2],
    title: '화학 문항이 약해 주제 지정 객관식을 늘렸지만\n**통제 비교는 없고 의역 164K가** 섞였습니다',
    cues: [],
    foot: foot(pp('ln') + ' §3.1.3 · §5.1 · Table 5 · ' + ref('Nemotron-Science-v1 카드', 'https://huggingface.co/datasets/nvidia/Nemotron-Science-v1') + ' · 164K와 SciBench는 MegaScience(arXiv:2507.16812) §2.5 · Table 4 · Table 6(612K − 447.4K ≈ 164K). 708,920 = 33,011,757의 2.1%(카드 v1.1 표). 세로축은 60에서 자름.'),
    body: flowCard([['Nemotron-4-340B로 분야 · 하위 주제 정의', 'StackOverflow 문답도 포함 · science 708,920'], ['Qwen2.5가 주제 · 난도별 객관식 + 변형', ''], ['DeepSeek-R1 trace · 다수결 답', 'GPQA · MMLU · MMLU-Pro 의역 오염 제거', 1], ['2025-12 v1: GPT-OSS-120B trace', 'MCQA 174,155 + RQA 52,179 = 226,334']])
      + proof(800, '④ 통제 비교 없음: GPQA-Diamond headline', sv(40, 90, 920, 210, bars)
        + inner(40, 300, 920, 19, '과학 데이터만 바꾼 비교는 원문에 없습니다. RL 전에 LN-Super 응답 8개의 통과율이 0.75 이상인 문항을 버렸습니다', 'b5 m'))
      + tail5(768, 172, '원문은 과학 데이터의 한계를 적지 않습니다. 뒤에 MegaScience가 708.9K 판(v1 아님)을 13개 벤치마크 기준 LLM 판정으로 검사해 중복 제거 뒤 612K 중 164K를 의역으로 지웠고, 객관식만 담아 Qwen2.5-7B SFT에서 MMLU-Pro는 62.87로 가장 높지만 계산형 SciBench는 23.44(Instruct 42.97)였습니다',
        'GPQA형 합성 데이터는 처음 검사한 벤치마크보다 범위를 넓혀 임베딩 검색과 LLM 판정으로 오염을 다시 확인하고, 객관식 점수와 계산형 평가를 함께 봅니다') });
}

/* ---------- PART 4 검증 · 정제 갈래 ---------- */
mapSlide(PMAPCFG, 'p4', 4, '검증 · 정제 갈래는 **참조 답과 답 형식**을 고치고\n오염을 걸렀습니다', '검증 · 정제 지도');
chg({ part: 'p4', sub: 'WebInstruct-verified: 변화', short: 'WV 변화', ax: [2, 3], steps: 3,
  title: 'WebInstruct-verified는 웹 문항을\n**짧은 정답과 모델 verifier로** 바꿨습니다',
  why: 'WebInstruct 대부분은 검증할 명시적 답이 없어 추론 과제로 바로 못 씁니다. 수학 · 코드 밖은 답 표현이 다양해, Gemini가 정답으로 본 50k 쌍에서 규칙 verifier의 일치율은 22.2%입니다',
  key: '원 페이지의 사람 답으로 되짚어 짧고 검증 가능한 답만 남기고, 문맥을 보는 생성형 verifier가 답의 동치를 판정해야 표현이 달라도 보상이 맞는다고 봤습니다',
  head: '긴 풀이 대신 짧은 정답만 남기고 모델로 채점하면?',
  left: ['원천: MAmmoTH2의 웹 문항', ln(22, 60, 640, 20, '<b>질문</b>: 질량 2 kg인 물체에 3 N과 4 N의 힘이 직각으로 작용한다. 가속도는?', 'b5')
    + ln(22, 150, 640, 20, '<b>응답</b>: LLM이 다듬은 풀이 문단, 최종 답은 문단 속에 묻힘', 'b5') + ln(22, 240, 640, 21, '짧은 최종 답이 없어 보상을 줄 수 없음', 'b8 am')],
  op: '원 페이지로 되짚어 사람 답을 확인하고 짧은 정답만 남김', metric: 'GPQA, 같은 4B Zero RL', B: [37.9, '37.9 (규칙 채점)'], A: [39.4, '39.4 (모델 채점)'], keep: '같은 데이터 · Qwen3-4B-Base Zero RL 120 step',
  right: ['WebInstruct-verified 샘플', ln(22, 60, 660, 20, '<b>질문</b>: 같은 질문', 'b5') + ln(22, 112, 660, 20, '<b>답</b>: 2.5 ' + ms2 + ' · 답 유형 Float · 분야 Physics', 'b5 nw')
    + Hs(3, ln(22, 200, 660, 20, '<b>채점</b>: 모델 verifier가 5/2 ' + ms2 + '도 같은 답으로 판정', 'b8 g nw'))],
  foot: foot(pp('gr') + ' §1 · §3.1 · §5.3 · ' + ref('TIGER-Lab/WebInstruct-verified 카드', 'https://huggingface.co/datasets/TIGER-Lab/WebInstruct-verified') + '. 문항은 설명용 예시. a = 5 N / 2 kg. 막대는 구축 장 ④와 같은 값이고, Before 막대는 같은 데이터에 규칙 verifier를 쓴 결과. 막대는 0에서 시작.') });
{
  const tb = mtab([['평가', '규칙 verifier', '모델 verifier (1.5B)'], ['MMLU-Pro', '58.1', '60.1'], ['GPQA', '37.9', '39.4']], [0, 300, 600], 900, (i, j) => j === 2);
  slides.push({ part: 'p4', sub: 'WebInstruct-verified: 구축', short: 'WV 구축', ax: [2, 3],
    title: '규칙 채점이 맞는 답을 놓쳐 verifier를 바꾸자\n같은 4B에서 **GPQA가 1.5점** 올랐습니다',
    cues: [],
    foot: foot(pp('gr') + ' §3.1 · §3.2 · §5.1 Table 4 · §5.2 Table 5 · 부록 A.1 · ' + ref('TIGER-Lab/WebInstruct-verified 카드', 'https://huggingface.co/datasets/TIGER-Lab/WebInstruct-verified') + '. 필터 기준은 논문 §3.1과 카드가 같음.'),
    body: flowCard([['원 웹 페이지로 되짚기', '사람이 쓴 답이 없으면 제거'], ['Gemini-1.5-Pro가 짧은 답 문항 선별', '중간 약 1M', 1], ['Gemini-2.0-Flash 후보 답 8개', '모두 틀림 · 모두 맞힘 · 대학 미만 수학 제거', 1], ['약 230K · 답 유형 11종 · 분야 16개', '']])
      + proof(800, '④ 통제 비교: 같은 Qwen3-4B-Base Zero RL 120 step, verifier만 다름', sv(40, 84, 920, 160, tb)
        + inner(40, 252, 920, 19, '규칙 verifier는 약 60 step에서 정체합니다. 데이터 쪽 비교: Qwen2.5-14B-Base에서 전체 데이터 대 수학만은 GPQA 43.4 대 38.9입니다', 'b5 m'))
      + tail5(768, 172, '실험은 Zero RL에 한정되고 코드 · 올림피아드 수학은 다루지 않습니다. 짧은 정답만 남겨(중간 약 1M → 약 230K) 서술형을 버렸고 verifier도 짧은 답 검증용으로 학습했습니다. 모두 맞힌 문항 제거는 목표 모델이 아닌 Gemini-2.0-Flash 기준입니다',
        '답 표현이 다양한 과학 문항은 규칙 대신 모델 verifier로 보상하고, 서술형은 따로 채점 방법을 마련합니다') });
}
chg({ part: 'p4', sub: 'MegaScience: 변화', short: 'MS 변화', ax: [1, 4], steps: 3,
  title: 'MegaScience는 교과서 문항의 답을\n**원문을 보며 다시 정제**했습니다',
  why: '객관식만 담은 데이터는 객관식 평가를 부풀리고 계산 과제에 약하며, 웹 · LLM이 만든 참조 답은 믿기 어렵고, R1 증류는 과잉 사고를 낳습니다. n-gram 오염 제거가 놓친 의역은 SCP-116K 19K, NaturalReasoning 66K, Nemotron-Science 164K입니다',
  key: '교과서에서 문답을 추출하고 원문 문맥을 보며 정제하면 참조 답을 믿을 수 있고, 짧은 CoT로도 긴 R1 증류보다 효율적으로 학습된다고 봤습니다',
  head: '추출한 답을 교과서 원문에 다시 맞추면?',
  left: ['원천: 대학 교과서의 4,096-token chunk', ln(22, 60, 640, 20, '<b>예제 6.2</b>: 고온 500 K, 저온 300 K 사이에서 작동하는 카르노 기관의 효율은?', 'b5')
    + ln(22, 150, 640, 20, '본문이 효율 식을 유도하고 계산은 독자에게 맡김', 'b5') + ln(22, 240, 640, 21, '추출한 답의 형식이 제각각이고 근거가 흩어짐', 'b8 am')],
  op: 'DeepSeek-V3가 원문 문맥을 보며 문답 정제', metric: '평균, 같은 7B SFT', B: [53.68, '53.68 (SCP-116K)'], A: [58.33, '58.33'], keep: 'Qwen2.5-7B SFT와 평가(데이터 크기는 맞추지 않음)',
  right: ['TextbookReasoning 샘플', ln(22, 60, 660, 20, '<b>질문</b>: 같은 문제', 'b5') + ln(22, 112, 660, 20, '<b>참조 답</b>: 1 − 300 / 500 = 0.4', 'b5') + ln(22, 172, 660, 20, '참조 답이 교과서 원문에 근거함', 'b8 g')
    + Hs(3, ln(22, 250, 660, 20, '<b>오염 검사</b>: BGE top-5 검색 + LLM 의역 판정 통과', 'b8 g'))],
  foot: foot(pp('ms') + ' §1 · §5.1 · §5.5. 문제는 설명용 예시. 막대는 구축 장 ④ 표의 SCP-116K 대 TextbookReasoning이고 0에서 시작.') });
{
  const tb = mtab([['같은 Qwen2.5-7B SFT', '평균', '데이터 크기'], ['TextbookReasoning', '58.33', '651.8K'], ['NaturalReasoning', '57.44', '1,079K'], ['Nemotron-Science', '56.15', '447.4K'], ['SCP-116K', '53.68', '']], [0, 420, 640], 900, (i, j) => i === 1 && j === 1);
  slides.push({ part: 'p4', sub: 'MegaScience: 구축', short: 'MS 구축', ax: [1, 4],
    title: '참조 답을 믿을 수 없어 교과서 원문으로 정제하자\n같은 7B SFT 평균이 **58.33으로 가장 높았습니다**',
    cues: [],
    foot: foot(pp('ms') + ' Table 2 · Table 4 · §5.2 Table 6 · §5.4 Table 8 · §6 · §8 · "1,929 m" 예는 Dr. SCI(arXiv:2602.08321) 부록 A.1. 남긴 비율 651,840 / 945,683 ≈ 68.9%. 모두 LLM 오염 제거 뒤 데이터.'),
    body: flowCard([['교과서 약 12.8k권 · chunk에서 문항 추출', 'raw 945,683 · Llama3.3-70B-Instruct'], ['MinHash 0.6 중복 제거', ''], ['DeepSeek-V3가 원문을 보며 정제', '', 1], ['BGE top-5 검색 + LLM 의역 판정', '오염 제거 뒤 651,840', 1]])
      + proof(800, '④ 통제 비교: 같은 7B SFT, 데이터만 다름', sv(40, 62, 920, 260, tb)
        + inner(40, 318, 920, 18, '크기는 맞추지 않았습니다. SciBench 44.06 대 Nemotron-Science 23.44이지만 형식 · 크기 · 응답 길이가 함께 달라 객관식 형식만의 효과는 아닙니다. 원문 기반 정제를 빼면 평균 13.15', 'b5 m'))
      + tail5(768, 172, 'SFT만 했고 RL은 다음 과제로 남겼습니다. 대리 모델 Qwen2.5-7B로 고른 혼합이라 선별이 그 모델에 치우치고, 651,840개 중 424,714개(65%)가 수학입니다. 뒤에 Dr. SCI는 "1,929 m를 km로 바꾸라" 같은 지나치게 쉬운 문제와 형식이 깨진 참조 답이 섞여 있다고 지적했습니다',
        '교과서 문답을 쓸 때도 쉬운 문제와 깨진 참조 답을 먼저 거르고, RL에 쓰려면 목표 모델로 난도를 다시 잽니다') });
}

/* ---------- PART 5 2026 ---------- */
mapSlide(PMAPCFG, 'p5', 5, '2026 데이터는 **답 형식과 채점기**를 바꿔\n서술형까지 RL에 넣었습니다', '2026 지도');
chg({ part: 'p5', sub: 'Logics-STEM: 변화', short: 'LS 변화', ax: [0, 3], steps: 3,
  title: 'Logics-STEM은 모델이 틀린 질문으로\n**문서를 찾아 새 문항을** 합성했습니다',
  why: '앞 데이터가 아니라 학습 방식이 문제입니다. 대규모 1단계 SFT의 분포는 목표 분포와 어긋나 고난도 STEM에서 실패가 남고, 응답 길이만 보는 선별은 Qwen3-8B 200K SFT에서 계층 선별보다 MMLU-Pro-STEM이 79.15에서 75.81로 낮습니다',
  key: '실패 영역은 학습 분포에서 밀도가 낮은 곳이라, 오답 질문 근처의 외부 문서를 검색해 문항을 합성해야 기존 데이터에 없는 지식까지 채운다고 봤습니다',
  head: '정적 수집 대신 모델의 약점에 맞춰 문항을 만들면?',
  left: ['원천: 1단계 모델이 틀린 질문', ln(22, 60, 640, 20, '1단계 데이터: NaturalReasoning · Llama-Nemotron 등', 'b5 m')
    + ln(22, 120, 640, 20, '1단계 모델을 AIME2025 · MATH500 · MMLU 등에 돌려 틀린 질문을 모음', 'b5')
    + ln(22, 220, 640, 21, '평가 문항이 다음 데이터의 검색 질의가 됨', 'b8 am')],
  op: '오답 질문으로 문서 30개 검색 → 문서마다 QA 2개 합성',
  right: ['Logics-STEM 2단계 샘플', ln(22, 60, 660, 20, '<b>검색 문서</b>: 내부 PDF 지식 베이스에서 오답 질문과 가까운 문서', 'b5')
    + ln(22, 140, 660, 20, '<b>합성 QA</b>: DeepSeek-R1이 문서마다 2개', 'b5')
    + Hs(3, ln(22, 210, 660, 20, '두 번 낸 답이 일치 → 고신뢰 샘플', 'b8 g') + ln(22, 256, 660, 20, '어긋남 → 다수결 답을 붙인 hard example', 'b5'))],
  foot: foot(pp('ls') + ' §2 · §4.1.2 · §4.2 · §5.2.1 Table 4 · 부록 A.1. 샘플은 설명용 요약.') });
{
  const bars = T(0, -8, 'HMMT2025', { a: 'start', z: 18, b: 700, c: 'mute' }) + hbar(0, 0, 300, 520, '시작 (8B-SFT)', 68.96 / 76, '68.96', 'var(--soft2)') + hbar(0, 62, 300, 520, '수학 오답에서 합성', 70.42 / 76, '70.42', 'var(--soft2)') + hbar(0, 124, 300, 520, 'GPQA 오답에서 합성', 74.79 / 76, '74.79', NEW, 1);
  slides.push({ part: 'p5', sub: 'Logics-STEM: 구축', short: 'LS 구축', ax: [0, 3],
    title: '1단계 SFT가 약점을 남겨 오답 근처 문서로 합성하자\n과학 오답 출처가 **HMMT를 4.37점** 더 올렸습니다',
    cues: [],
    foot: foot(pp('ls') + ' §3.1 · §4.2.3 · §5.2.2 Table 5 · §5.6. 4.37 = 74.79 − 70.42. 30K는 §4.2.3, 실험의 합성 데이터는 34K(Table 9). 10M은 v3 초록과 §3.1(중복 제거 후 약 10M) 기준이고, 같은 v3의 HTML 초록은 7.2M으로 적음. 막대는 0부터 그림.'),
    body: flowCard([['공개 수학 · 과학 + 교육 문서 합성', 'Qwen3-235B로 분야 · 수준 · 답 유형 annotation'], ['MinHash · 13-gram 오염 제거 → 1단계 SFT', '약 10M · Qwen3-235B-Thinking 응답'], ['평가 세트 오답으로 문서 top-30 검색', '', 1], ['DeepSeek-R1 합성 · 두 답 일치 검사', '약 30K QA', 1]])
      + proof(800, '④ 통제 비교: 같은 8B-SFT로 GRPO, 오답 출처만 다름', sv(40, 108, 920, 170, bars)
        + inner(40, 290, 920, 18, '오답 주도 합성 대 무작위 문서 합성의 비교는 없습니다. 원천 목록에 GPQA-Main이 있고 오염 제거가 GPQA-Diamond와의 겹침을 지웠는지 원문이 밝히지 않아 GPQA-D 수치는 싣지 않습니다', 'b5 m'))
      + tail5(768, 172, '오답을 AIME2025 · MATH500 · MMLU 같은 평가 세트에서 모으므로 평가 문항이 검색 질의가 됩니다. 관련도 임계를 낮춰 합성을 늘리면 오히려 성능이 떨어지고, 수치형 답만으로 RLVR하면 GPQA-Diamond 등에서 성능이 크게 떨어집니다',
        '재현할 때는 평가 세트와 분리한 진단 세트로 오답을 모읍니다') });
}
chg({ part: 'p5', sub: 'Golden Goose: 변화', short: 'GG 변화', ax: [0, 2], steps: 3,
  title: 'Golden Goose는 서술형 교과서 문답을\n**9지선다 빈칸으로** 바꿨습니다',
  why: '검증 가능한 RLVR 데이터가 바닥나 RL이 포화합니다. ProRL 데이터 136K 중 ProRL-1.5B-v2에 학습 신호를 주는 문항은 약 25%이고, MegaScience 교과서 문답 같은 서술형 답은 verifier로 검증되지 않아 RLVR 구축에서 버려집니다',
  key: '원문의 핵심 추론 구간을 가리고 그 원문을 정답으로 삼아 오답 보기와 함께 9지선다로 내면, 검증할 수 없던 텍스트가 규칙으로 채점되는 과제가 된다고 봤습니다',
  head: '답이 서술형인 문답에서 RL 과제를 만들려면?',
  left: ['원천: MegaScience 서술형 교과서 문답', ln(22, 56, 640, 20, '<b>질문</b>: 기체가 단열 팽창하면 왜 온도가 내려가는가?', 'b5') + ln(22, 104, 640, 20, '<b>답</b>: ① 외부에 일을 한다 ② 열 출입이 없으므로 내부 에너지가 줄어든다 ③ 따라서 온도가 내려간다', 'b5')
    + ln(22, 240, 640, 21, '답이 서술형이라 verifier로 검증할 수 없음', 'b8 am')],
  op: 'GPT-5가 핵심 추론 구간을 가리고 오답 보기 8개 생성', metric: 'STEM 상승, 같은 1.5B', B: [0.13, '+0.13 (ProRL 데이터만)'], A: [3.48, '+3.48'], keep: '포화한 ProRL-1.5B-v2 · 같은 1,100 H100 시간 · GPQA-Diamond',
  right: ['GooseReason 샘플', ln(22, 56, 660, 20, '① … → <b>[ ? ]</b> → ③ 온도가 내려간다', 'b5')
    + ln(22, 104, 660, 18, '(A) 내부 에너지가 줄어든다 &nbsp; (B) 엔트로피가 줄어든다 &nbsp; (C) 압력이 일정하다', 'b5') + ln(22, 140, 660, 18, '(D) 열을 흡수한다 &nbsp; (E) 부피가 줄어든다 &nbsp; … &nbsp; (I) 까지 보기 9개', 'b5')
    + Hs(3, ln(22, 240, 660, 20, '정답 (A): 가린 원문이 곧 정답', 'b8 g'))],
  foot: foot(pp('gg') + ' Abstract · §1 · §2.1 · §2.2.1 · §3.1.1 Figure 5. 문답과 보기는 설명용 예시. Before 막대는 MegaScience 문답이 아니라 기존 ProRL 데이터만으로 더 학습한 값(통념 반례 장과 같은 값). 막대는 0에서 시작.') });
{
  const bars = hbar(0, 0, 300, 480, 'ProRL 데이터 136K', .25, '약 25%', 'var(--soft2)') + hbar(0, 70, 300, 480, 'GooseReason-0.7M', .70, '약 70%', NEW, 1);
  slides.push({ part: 'p5', sub: 'Golden Goose: 구축', short: 'GG 구축', ax: [0, 2],
    title: '검증 데이터가 소진돼 9지선다 0.7M을 만들자\n**유효 과제가 25%에서 70%로** 늘었습니다',
    cues: [],
    foot: foot(pp('gg') + ' Abstract · §1 · §2.2 · §2.3. 0.7M은 수학 · 프로그래밍 · 일반 과학 합계이고 도메인별 수는 미공개. 막대는 0부터 그림.'),
    body: flowCard([['원천: 문답 쌍 · 웹 텍스트', 'MegaScience · AoPS-Instruct · rStar-Coder · 보안 웹'], ['GPT-5가 핵심 추론 구간을 가림', '추론 원천은 후처리 없이 사용', 1], ['오답 보기 8개 생성 → 9지선다', '3지선다는 소거법으로 너무 쉬움', 1], ['쉬운 문항 필터', '웹 원천만 · rollout 16개 모두 정답이면 제거']], 820)
      + cardS({ x: 960, y: 352, w: 840, h: 400, d: .35, head: '유효 과제 비율: 성공과 실패가 함께 나오는 문항' }, sv(40, 96, 760, 120, bars)
        + inner(40, 236, 760, 18, '9지선다에서 70% 넘게 중간 난도입니다. 1.5B · 4B-Instruct가 15개 벤치마크 전반에서 같은 크기 모델 중 최고 결과를 냈습니다(벤치마크마다 최고라는 뜻은 아님)', 'b5 m')
        + inner(40, 322, 760, 19, '<b class="g">그래서</b> 검증 가능한 데이터로 포화한 모델의 추가 RL 원천으로 씁니다', 'b5'))
      + cardS({ x: 120, y: 772, w: 1680, h: 100, d: .5 }, inner(30, 30, 1620, 19, '9지선다라 무작위로도 1/9을 맞혀 추측에 보상이 갈 수 있습니다. 같은 시간 추가 학습의 통제 비교와 남은 한계는 다음 장에 둡니다', 'b5 m')) });
}
/* 통념 반례 장: 검증 불가 텍스트도 객관식으로 바꾸면 포화한 모델을 더 올린다 */
{
  const bars = vbars([['ProRL 데이터만', .13, 'var(--soft2)', '+0.13'], ['+ GooseReason', 3.48, NEW, '+3.48', 'g']], 0, 62, 120, 380, 220, 250);
  slides.push({ part: 'p5', sub: 'Golden Goose: 통념 반례', short: 'GG 반례',
    title: '통념: 검증할 수 없는 텍스트는 RLVR에 못 씁니다 →\nGolden Goose: 9지선다면 **포화한 1.5B도 STEM +3.48**입니다',
    cues: [],
    foot: foot(pp('gg') + ' §2.3 · §3.1.1 Figure 5 · §6. 수치는 본문 문장 기준. Table 3의 Qwen3-4B-Instruct 비교는 두 쪽의 step 수(+156 대 +270)가 달라 싣지 않음. 막대는 0부터 그림.'),
    body: cardS({ x: 120, y: 352, w: 1000, h: 400, d: .2, cls: 'gl', head: '④ 통제 비교: 같은 ProRL-1.5B-v2, 같은 1,100 H100 시간 추가 학습' }, sv(40, 70, 920, 300, bars))
      + cardS({ x: 1140, y: 352, w: 660, h: 400, d: .35, head: '조건과 단서' }, inner(36, 84, 588, 19, '<b>모델</b>: ProRL 데이터로 포화한 ProRL-1.5B-v2', 'b5') + inner(36, 128, 588, 19, '<b>평가</b>: STEM은 GPQA-Diamond 하나. 수학 +0.63 대 +2.71, 코드 +0.95 대 +2.12', 'b5')
        + inner(36, 216, 588, 19, '그대로가 아니라 객관식으로 바꿔 검증 가능하게 만든 결과입니다. 자유 서술 빈칸은 83% 넘게 정확도 0이었습니다', 'b5 m') + inner(36, 304, 588, 19, '객관식 학습이 객관식 평가를 올린 것일 수 있습니다(MegaScience가 본 객관식 편향)', 'b5 m'))
      + tail5(768, 172, '원문에 한계 절은 없습니다. 보기가 3개면 소거법으로 풀리고 자유 서술 빈칸은 학습 신호가 없어 객관식이 강제됩니다. 추론 원천 문항은 GPT-5 출력을 후처리 없이 썼고, 원천 텍스트의 편향을 물려받을 수 있다고 적습니다',
        '포화한 뒤의 추가 RL 원천으로 쓰되, 오답 보기의 품질과 객관식 밖(서술형 · 계산형) 평가를 함께 점검합니다') });
}
chg({ part: 'p5', sub: 'Dr. SCI: 변화', short: 'DR 변화', ax: [2, 3], steps: 3,
  title: 'Dr. SCI는 문항을 검증형과 서술형으로 나눠\n**서술형에 rubric을** 붙였습니다',
  why: 'NaturalReasoning 공개본 1.15M 중 210K는 참조 답이 없고, MegaScience에는 쉬운 문제와 깨진 참조 답이 섞였습니다. WebInstruct-verified식 모델 보상은 reward hacking에 약하고, RaR-Science(20k)의 rubric은 최종 답의 정확성을 확인하지 못합니다',
  key: '문항을 검증형과 서술형으로 나누고, 서술형은 rubric 점수에 최종 답 정답성을 지배적 가중치로 함께 걸어야 부분 점수가 오답을 보상하지 않는다고 봤습니다',
  head: '섞여 있던 문항을 채점 방식별로 나누면?',
  left: ['원천: 넷을 통합한 문항', ln(22, 60, 640, 19, 'WebInstruct-Verified · NaturalReasoning · MegaScience · RaR-Science', 'b7 m')
    + ln(22, 140, 640, 20, '"가속도는?" → 2.5 ' + ms2, 'b5 nw') + ln(22, 190, 640, 20, '"경쟁적 저해제가 Vmax를 바꾸지 않는 이유는?"', 'b5')
    + ln(22, 250, 640, 21, '쉬운 문제, 빠진 참조 답, 채점할 수 없는 서술형이 섞임', 'b8 am')],
  op: '검증형 · 서술형 분리, 서술형마다 rubric 생성', metric: 'GPQA-D, 같은 4B RL', B: [42.7, '42.7 (GenRM)'], A: [50.8, '50.8 (rubric)'], keep: '같은 Qwen3-4B-Base 50K SFT 체크포인트 · 서술형 100K로 RL',
  right: ['Dr. SCI 샘플', ln(22, 60, 660, 20, '<b>검증형</b>: 2.5 ' + ms2 + ' → 규칙으로 답 대조', 'b5 nw') + ln(22, 112, 660, 20, '<b>서술형</b>: 저해제 질문 → rubric 항목별 판정 + 최종 답 검사', 'b5')
    + Hs(3, ln(22, 180, 660, 19, '<span class="g">Essential</span> 활성 부위 경쟁 · <span class="g">Important</span> 기질 증가로 Vmax 도달', 'b5')
      + ln(22, 222, 660, 19, '<span class="g">Optional</span> Lineweaver-Burk 도표 · <span class="am">Pitfall</span> Vmax 감소라고 씀', 'b5'))],
  foot: foot(pp('dr') + ' §1 · §3.3 · §4.1 · §4.5.3 Table 4 · 부록 A.1. 문항과 rubric 항목은 설명용 예시. 막대는 통념 반례 장과 같은 값(학습 전 47.5)이고 0에서 시작.') });
{
  const bars = vbars([['o1-mini', 60.0, 'var(--soft2)', '60.0'], ['Dr.SCI-4B-think', 63.2, NEW, '63.2', 'g']], 50, 14, 40, 200, 140, 210);
  slides.push({ part: 'p5', sub: 'Dr. SCI: 구축', short: 'DR 구축', ax: [2, 3],
    title: '쉬운 문제와 채점 불가 서술형이 섞여 둘로 나누자\n**4B로 GPQA-D 63.2(o1-mini 60.0)를** 냈습니다',
    cues: [],
    foot: foot(pp('dr') + ' §2.2 · §4.1 · Table 1 · Table 3. 제거 비율 413K / (1,006,701 + 413K) ≈ 29%. 세로축은 50에서 자름.'),
    body: flowCard([['원천 넷 통합 · 정제', '빈 답 · 깨진 답 제거, 8과목 배정'], ['검증형 · 서술형 분리 · 중복 제거', '', 1], ['Qwen3-32B rollout 8개로 난도 표시', '8/8 정답 413K 제거 → 1,006,701 (461K + 545K)', 1], ['o3가 서술형마다 rubric 7~20개', '평균 14.5개 · Essential · Important · Optional · Pitfall']], 820)
      + cardS({ x: 960, y: 352, w: 840, h: 400, d: .35, head: 'GPQA-Diamond headline (통제 비교는 다음 장)' }, sv(40, 70, 760, 260, bars)
        + inner(450, 110, 350, 18, 'Qwen3-4B-Base에서 SFT 1M 뒤 RL', 'b5 m') + inner(450, 170, 350, 18, '413K 제거 자체의 효과는 재지 않았고, 걸러진 데이터에서 쉬운 문항을 더 뺀 No Easy가 무작위보다 52.4 대 50.3입니다', 'b5 m'))
      + cardS({ x: 120, y: 772, w: 1680, h: 130, d: .5 }, inner(30, 24, 1620, 19, '공개 과학 세트에는 목표 모델이 늘 맞히는 쉬운 문제가 많아, 8회 모두 맞힌 413K개(통합 데이터의 약 29%)를 버렸습니다', 'b5')
        + inner(30, 72, 1620, 19, '<b class="g">그래서</b> RL 전에 목표 모델의 rollout으로 쉬운 문제를 거릅니다', 'b5')) });
}
/* 통념 반례 장: 서술형 보상을 LLM judge에 맡기면 무너진다 */
{
  const bars = vbars([['학습 전', 47.5, 'var(--soft2)', '47.5'], ['GenRM', 42.7, SUB, '42.7', 'amber'], ['RaR rubric', 48.7, 'var(--soft2)', '48.7'], ['SciRubric', 50.8, NEW, '50.8', 'g']], 38, 16, 40, 230, 160, 250);
  slides.push({ part: 'p5', sub: 'Dr. SCI: 통념 반례', short: 'DR 반례',
    title: '통념: 서술형은 LLM judge 보상이면 됩니다 →\nDr. SCI: GenRM은 **42.7로 무너지고 rubric + 정답은 50.8**입니다',
    cues: [],
    foot: foot(pp('dr') + ' §4.5.3 Table 4 · Impact Statement · §1 · §2.2. 세로축은 38에서 자름.'),
    body: cardS({ x: 120, y: 352, w: 1000, h: 400, d: .2, cls: 'gl', head: '④ 통제 비교: 같은 SFT 체크포인트, 서술형 100K로 RL, 보상만 다름' }, sv(40, 70, 920, 300, bars))
      + cardS({ x: 1140, y: 352, w: 660, h: 400, d: .35, head: '조건과 단서' }, inner(36, 84, 588, 19, '<b>모델</b>: Qwen3-4B-Base의 50K SFT 체크포인트', 'b5') + inner(36, 128, 588, 19, '<b>평가</b>: GPQA-Diamond. GPQA-General도 16.3 → 9.8 · 18.7 · 23.6으로 같은 순서', 'b5')
        + inner(36, 216, 588, 19, '모델 하나의 결과입니다. rubric 판정과 최종 답 검사는 Qwen3-4B verifier가 맡습니다', 'b5 m') + inner(36, 290, 588, 19, '검증형 100K와 서술형 53K를 함께 쓰면 54.2로 검증형만(52.4)보다 높습니다', 'b5 m'))
      + tail5(768, 172, '원문은 데이터 한계 절을 두지 않고 사실성 문제는 풀지 않았다고 적습니다. 데이터와 코드는 "곧 공개"라고만 적었고(2026-12 공식 공개 미확인), 413K 제거의 효과는 따로 재지 않았으며, rubric을 o3로 문항마다 7~20개 만들어 비용이 큽니다',
        '서술형 RL 보상은 LLM judge 하나에 맡기지 말고 rubric에 최종 답 검사를 지배적 가중치로 함께 겁니다') });
}

/* ---------- PART 6 정리 ---------- */
{
  const H = ['', '객관식', '짧은 정답', '서술형'];
  const A = [H, ['채점기', '규칙: 보기 일치', '모델 verifier: 동치 판정', 'rubric: 항목별 판정'],
    ['대표 데이터', 'Nemotron-Science · Golden Goose', 'WebInstruct-verified', 'Dr. SCI 서술형'], ['위험', '추측으로 맞힘', 'verifier 오판', 'rubric 생성 · 채점 비용']];
  slides.push({ part: 'p6', sub: '답 형식과 채점기', short: '답 형식',
    title: '답 형식마다 채점기가 다르고\n**위험도 추측·오판·비용으로** 갈립니다',
    cues: [cue('범위', '과학 답 verifier 모델(SCI-Verifier)과 rubric 일반론(RaR)은 14 deck에서 다룹니다')],
    foot: foot('rubric 비용 예: Dr. SCI는 o3로 서술형 문항마다 rubric 7~20개를 만듦.'),
    body: table(120, 352, [240, 460, 460, 480], A, 104, 21, (i, j) => i === 3 && j > 0, .2) });
}
{
  const H = ['데이터', '연도', '갈래', '깊게 판 축', '원천', '규모'];
  const cols = [300, 90, 160, 190, 450, 450];
  const A = [H, ['MAmmoTH2', '2024', '출발점', '원천 · 근거', '사전학습 웹 코퍼스', '10M'], ['SCP-116K', '2025', '원천', '원천 · 근거', '교재 · 학술 문서 467개', '문제 116,756 (검증 쌍 43,000)'],
    ['NaturalReasoning', '2025', '원천', '원천 · 근거', 'DCLM-baseline · FineMath 문서', '2.8M (공개 1.15M)'], ['Nemotron-Science', '2025', '원천', '원천 · 형식', 'Qwen2.5 합성 → v1은 GPT-OSS-120B trace', '708,920 (v1 226,334)']];
  slides.push({ part: 'p6', sub: '요약표 ① 출발점 · 원천 갈래', short: '요약 ①', cues: [],
    foot: foot('Nemotron-Science v1 226,334 = MCQA 174,155 + RQA 52,179.'),
    title: '출발점과 원천 갈래는\n**질문을 어디서 얻나를** 팠습니다',
    body: table(120, 352, cols, A, 76, 20, (i, j) => j === 3 && i > 0, .2) });
  const Bt = [H, ['WebInstruct-verified', '2025', '검증 · 정제', '형식 · 난도', 'MAmmoTH2 웹 문항', '약 230K'], ['MegaScience', '2025', '검증 · 정제', '근거 · 오염', '교과서 약 12.8k권 + 공개 2종', '1,261.5K (교과서 651,840)'],
    ['Logics-STEM', '2026', '2026', '원천 · 난도', '공개 데이터 + 오답 맞춤 문서 검색', '10M 규모 + 약 30K'], ['Golden Goose', '2026', '2026', '원천 · 형식', 'MegaScience 등 서술형 문답 · 웹', '0.7M+ (세 도메인 합계)'], ['Dr. SCI', '2026', '2026', '형식 · 난도', '원천 넷 통합', '1,006,701 (413K 제거 뒤)']];
  slides.push({ part: 'p6', sub: '요약표 ② 검증 · 정제 · 2026', short: '요약 ②', cues: [],
    foot: foot('MegaScience 1,261.5K = TextbookReasoning 651.8K + NaturalReasoning 436.4K + Nemotron-Science 173.3K(MegaScience Table 4).'),
    title: '2025년 중반 이후 데이터는\n**형식·난도·오염 쪽으로** 옮겨 갔습니다',
    body: table(120, 352, cols, Bt, 76, 20, (i, j) => j === 3 && i > 0, .2) });
}
{
  const mix = [['MCQA', 55, NEW, 'g'], ['tool calling', 30, 'var(--soft2)'], ['structured output', 15, 'var(--soft2)']];
  const mb = mix.map((m, i) => hbar(0, 20 + i * 80, 220, 400, m[0], m[1] / 55, m[1] + '%', m[2], i === 0)).join('');
  slides.push({ part: 'p6', sub: '2026년 12월 채택 ① NVIDIA', short: '채택 NVIDIA',
    title: 'NVIDIA 계열은 과학을 GPQA형 SFT와\n**객관식 RL로** 씁니다',
    cues: [cue('그래서', '공개 recipe에서 과학 RL의 기본 형식은 객관식입니다. 과학 RLVR을 시작할 때 가장 값싸게 재현할 수 있는 구성입니다')],
    foot: foot('Nemotron 3 Nano, 2025, arXiv:2512.20848 · Nemotron-Cascade 2, 2026, arXiv:2603.19220 · ' + ref('nvidia/Nemotron-Cascade-2-SFT-Data 카드', 'https://huggingface.co/datasets/nvidia/Nemotron-Cascade-2-SFT-Data') + '. 논문은 과학 SFT를 1.4M(Nemotron-Cascade) + 1.3M(Nemotron-3-Nano)으로 적고 Nemotron-Science-v1 이름을 쓰지 않음. "Nano-v3 RL training blend"는 RL 혼합 세 영역 전체의 출처이고 비율은 근삿값(approximately).'),
    body: cardS({ x: 120, y: 352, w: 800, h: 588, d: .2, head: 'Nemotron 3 Nano · 2025-12' },
      inner(30, 92, 740, 19, 'SFT', 'b7 m') + inner(30, 124, 740, 20, 'Nemotron-Science-v1의 선별 예제, GPT-OSS-120B가 Python 도구를 쓰며 만든 trace', 'b5') + sep(232)
      + stat(30, 256, 740, '135K', 'RL: STEM 객관식 과제 (NeMo Gym MCQ · OpenQA 환경)', true))
      + cardS({ x: 945, y: 352, w: 855, h: 588, d: .4, cls: 'gl', head: 'Nemotron-Cascade 2 · 2026-03' },
        stat(30, 92, 795, '2,717,163', '과학 SFT (HF 카드, Cascade-1-SFT · Nemotron-Science-v1 prompt)') + inner(30, 248, 795, 19, 'Multi-domain RL 혼합', 'b7 m') + sv(30, 284, 795, 260, mb)) });
}
{
  slides.push({ part: 'p6', sub: '2026년 12월 채택 ② OpenThoughts3 · Olmo 3', short: '채택 기타',
    title: 'OpenThoughts3는 과학 100K를 증류했고\n**Olmo 3는 과학 RL을 따로 두지 않습니다**',
    cues: [cue('그래서', '범용 recipe는 과학을 별도 단계로 두지 않고 SFT 증류 몫이나 범용 RLVR의 한 원천으로 섞습니다')],
    foot: foot('OpenThoughts: Data Recipes for Reasoning Models, 2025, arXiv:2506.04178 · ' + ref('allenai/Dolci-Think-RL-7B 카드', 'https://huggingface.co/datasets/allenai/Dolci-Think-RL-7B') + '. 7,106이 General 혼합에 속한다는 것은 7,106 + 7,109 + 6,421 = 20,636으로 계산. 비율 7,106 / 20,636 ≈ 34%.'),
    body: cardS({ x: 120, y: 352, w: 830, h: 588, d: .2, cls: 'gl', head: 'OpenThoughts3 · 과학' }, stat(40, 96, 750, '100K', 'OpenThoughts3-1.2M 중 과학 샘플', true)
        + inner(40, 270, 750, 20, '<b>질문</b>: StackExchange-Physics · OrganicChemistry-PDF', 'b5') + inner(40, 350, 750, 20, '<b>응답</b>: QwQ-32B, 질문당 16개', 'b5'))
      + cardS({ x: 975, y: 352, w: 825, h: 588, d: .4, head: 'Olmo 3 Think RL 7B' }, stat(40, 96, 745, '7,106', 'Multi-Subject RLVR (General RLVR 20,636 중)', true)
        + inner(40, 270, 745, 20, '원천: Crossing the Reward Bridge (arXiv:2503.23829)', 'b5 m')) });
}
{
  const R = [['TextbookReasoning', 651.8, '전부 유지'], ['NaturalReasoning', 436.4, '무작위'], ['Nemotron-Science', 173.3, '난이도 선별']];
  const rb = R.map((r, i) => hbar(0, 20 + i * 100, 280, 560, r[0], r[1] / 651.8, r[1] + 'K · ' + r[2], i === 0 ? NEW : 'var(--soft2)', i === 0)).join('');
  slides.push({ part: 'p6', sub: '2026년 12월 채택 ③ MegaScience 혼합', short: '채택 MS',
    title: 'MegaScience 혼합은 원천마다\n**다른 선별법으로 1,261.5K를** 골랐습니다',
    cues: [cue('그래서', '원천마다 잘 듣는 선별법이 다르므로, 여러 원천을 섞을 때는 원천별로 선별법을 따로 시험합니다'),
      cue('이후 영향', '2025년 하반기 이후 과학 SFT · RL 연구의 기본 원천이 됐고 Dr. SCI와 K2-Horizon이 가져다 씁니다')],
    foot: foot(pp('ms') + ' Table 4. 651.8 + 436.4 + 173.3 = 1,261.5. 난이도 선별: Qwen2.5-7B 응답 16개를 Qwen2.5-32B가 0~10점으로 채점해 평균 9 초과 · 1 미만 제거.'),
    body: cardS({ x: 120, y: 352, w: 1680, h: 588, d: .2, cls: 'gl', head: '원천별 문항 수와 선별법' }, sv(60, 110, 1560, 340, rb)) });
}
/* 남은 문제 */
slides.push({ part: 'p6', sub: '남은 문제 ① 논문 원천', short: '남은 문제: 논문',
  title: '질문 원천은 교과서에서\n**논문으로 넓어지고 있습니다**',
  cues: [],
  foot: foot('SPARK: Skeleton-Guided Reasoning Synthesis from Large-Scale Scientific Literature, 2026, arXiv:2608.30214 · WildSci: Advancing Scientific Reasoning from In-the-Wild Literature, 2026, arXiv:2601.05567 · BioAlchemy, 2026, arXiv:2604.03506. Spark-234K의 교사 모델과 용도는 미확인.'),
  body: cardS({ x: 120, y: 352, w: 980, h: 500, d: .2, cls: 'gl', head: 'SPARK: 논문을 skeleton으로 바꿔 합성' }, sv(40, 92, 900, 380, flow(0, 0, 900, [['10개 분야 논문 코퍼스', ''], ['claim-evidence-derivation skeleton', '', 1], ['네 관점 과제 합성', '기전 추론 · 가설 반증 · 정량 유도 · 경계 보정'], ['일관성 검증 → Spark-234K', '']], 96)))
    + cardS({ x: 1125, y: 352, w: 675, h: 500, d: .4, head: 'WildSci: 논문에서 객관식' }, inner(40, 92, 600, 20, '동료 심사 논문에서 객관식을 합성해 RLVR에 씁니다', 'b5') + stat(40, 220, 600, '56,841', 'HF 데이터셋 행 수', true))
    + inner(120, 876, 1680, 19, 'BioAlchemy는 생물 연구 텍스트에서 문항 345K개를 뽑아 주제 분포를 현대 생물학에 맞췄습니다', 'b5 m') });
slides.push({ part: 'p6', sub: '남은 문제 ② agentic 과학 환경', short: '남은 문제: 환경',
  title: '형식은 단일 턴 QA에서\n**verifier가 붙은 sandbox 과제로** 넓어지고 있습니다',
  cues: [cue('대조', 'P1은 단일 턴 올림피아드 물리 5,065문제와 규칙 verifier 보상만으로 IPhO 2025 금메달 수준을 냈습니다. 소수 고난도 문제와 규칙 검증도 여전히 통합니다')],
  foot: foot('K2-Horizon: A Frontier Fleet of Open Source Language Models, 2026, arXiv:2611.21003 §5.12 · Feynman-0 Flash: First Steps Toward Scalable RL on Science Tasks, 2026, arXiv:2612.07814 · P1: Mastering Physics Olympiads with Reinforcement Learning, 2025, arXiv:2511.13612. Feynman-0 과제 수와 데이터 공개 여부는 미확인.'),
  body: cardS({ x: 120, y: 352, w: 1080, h: 500, d: .2, cls: 'gl', head: 'K2-Horizon task factory' }, sv(40, 92, 640, 380, flow(0, 0, 640, [['Stack Exchange 5,517 · arXiv 3,703', ''], ['답을 스크립트로 먼저 계산 → 과제와 verifier 작성', ''], ['세 gate', '참조 해답 통과 · 오답 probe 0점 / reward hacking 감사 / 다른 모델 검토', 1], ['pass@4로 난이도 라벨', '']], 96))
      + stat(720, 100, 320, '9,220', 'sandbox 과제', true) + stat(720, 260, 320, '65%', 'hard 라벨 비율'))
    + cardS({ x: 1225, y: 352, w: 575, h: 500, d: .4, head: 'Feynman-0 Flash' }, inner(36, 92, 503, 20, '물리학자가 쓴 물리 연구 과제를 프로그램 테스트 보상만으로 agentic RL 했습니다', 'b5') + inner(36, 240, 503, 20, '물리만 학습해도 Terminal-Bench-Science 같은 다른 과제로 전이된다고 보고합니다', 'b5 m'))
  });

/* ---------- 마무리 ---------- */
slides.push({ part: 'end', plain: true, title: '마무리', short: '마무리', cues: [],
  body: el({ cls: 'end-t' }, '끝') });

/* 데이터 장마다 오른쪽 위에 축 띠를 붙인다 */
slides.forEach((sl) => { if (sl.ax) { sl.body += axBand(sl.ax); delete sl.ax; } });

window.DECK = { parts: PARTS, slides };
