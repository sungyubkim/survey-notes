/* Math deck.
 * 이 파일이 원본이고 deck.js는 저장소 루트의 tools/texify.mjs가 TeX 수식을 MathJax SVG로 미리 렌더해 만든다.
 * 데이터마다 "변화 장"(앞 데이터의 샘플이 무엇 하나 바뀌어 새 샘플이 되는 과정)과 "구축 장"(파이프라인과 규모)을 두고,
 * 두 장의 오른쪽 위에 6칸 축 띠(출처 · 검증 · 난도 · 오염 · trace · 규모)를 붙여 그 데이터가 깊게 판 축을 초록으로 칠한다.
 * 계보도의 갈래 색: SFT 갈래 초록, RLVR 갈래 파랑. */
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
  { id: 'p4', tag: 'PART 4', name: 'RLVR 갈래' },
  { id: 'p5', tag: 'PART 5', name: '정리' },
  { id: 'end', tag: '', name: '마무리' },
];
const cue = (k, h) => ({ k, h: '<span style="word-break:keep-all">' + h + '</span>', s: 0 });
const foot = (s) => '<span class="m">* ' + s + '</span>';
const slides = [];

/* ---------- 조립 부품 (04-hybrid deck에서 가져옴) ---------- */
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
/* MathJax는 \text 안 한글을 serif로 그리므로 본문 글꼴로 바꾸고, 가장 바깥 svg가 라벨을 잘라 내지 않게 한다 */
const KT = (s) => s.replace(/font-size="884px" font-family="serif"/g, 'font-size="1000px" font-family="inherit"').replace('<svg ', '<svg overflow="visible" ');
const veil = (l, t, w, h) => '<div class="abs" style="left:' + l + 'px;top:' + t + 'px;width:' + w + 'px;height:' + h + 'px;background:var(--bg);opacity:.62;border-radius:10px"></div>';
/* 단계(steps) 부품: b번째 → 에서 나타난다 */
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
/* 세로 막대 묶음 (02-competitive-code deck에서 가져옴): R = [라벨, 값, 색, 값 글자, 강조]. base 아래는 자른다 */
const vbars = (R, base, k, x0, gap, bw, by) => { by = by || 380; return R.map((r, i) => { const x = x0 + i * gap, y = by - (r[1] - base) * k;
  return '<rect x="' + x + '" y="' + y.toFixed(1) + '" width="' + bw + '" height="' + (by - y).toFixed(1) + '" rx="6" style="fill:' + r[2] + '"/>'
    + T(x + bw / 2, y - 14, r[3], { z: 21, b: 800, c: r[4] || 'ink' }) + T(x + bw / 2, by + 34, r[0], { z: 18, b: 700, c: r[4] || 'ink' }); }).join('') + L(x0 - 20, by + 1, x0 + (R.length - 1) * gap + bw + 20, by + 1); };

/* ---------- 이 deck의 부품 ---------- */
/* 샘플 상자: 데이터 한 건을 담는 둥근 상자. tag는 머리 라벨, on이면 초록 테두리 */
const sbox = (x, y, w, h, tag, html, on) => '<div class="abs" style="left:' + x + 'px;top:' + y + 'px;width:' + w + 'px;height:' + h + 'px;border-radius:14px;background:var(--soft);border:2px solid ' + (on ? 'var(--g)' : 'var(--soft2)') + '">'
  + inner(22, 14, w - 44, 19, tag, on ? 'b8 g' : 'b8 m') + html + '</div>';
/* 논문 서사 박자 판 (02 deck에서 가져옴): 라벨(① 막힌 점 등)과 본문 */
const beat = (x, y, w, h, lab, html, d) => cardS({ x, y, w, h, d }, inner(30, 16, w - 60, 18, lab, 'b8 g') + inner(30, 48, w - 60, 19, html, 'b5'));
const beats = (why, key) => beat(120, 352, 830, 140, '① 막힌 점', why, .1) + beat(970, 352, 830, 140, '② 핵심 통찰', key, .15);
/* 마지막 장 아래쪽의 ⑤ 띠: 남은 한계와 "그래서 무엇" 한 줄 */
const tail5 = (y, h, lim, so, sy) => cardS({ x: 120, y, w: 1680, h, d: .5 }, inner(30, 16, 1620, 18, '⑤ 남은 한계', 'b8 m') + inner(30, 46, 1620, 19, lim, 'b5')
  + inner(30, sy || h - 48, 1620, 19, '<b class="g">그래서</b> ' + so, 'b5'));
/* 변화 장: 위쪽 띠에 ①②, 아래에 왼쪽 앞 데이터의 샘플 · 가운데 바뀐 것 하나 · 오른쪽 이 데이터의 샘플을 같은 가로선에 둔다.
 * 단계 0: ①② 띠와 앞 샘플, 1: 바뀐 것, 2: 새 샘플. 오른쪽 상자 안의 Hs(3, …)는 단계 3 이후에 나온다 */
const chg = (o) => {
  if (o.metric) return chgP(o);
  const mid = sv(712, 170, 236, 120, AR(8, 60, 228, 60, NEW, 4));
  slides.push({ part: o.part, sub: o.sub, title: o.title, short: o.short, steps: o.steps || 2, cues: o.cues || [], foot: o.foot, ax: o.ax,
    body: beats(o.why, o.key)
      + cardS({ x: 120, y: 508, w: 1680, h: 432, d: .2, cls: 'gl', head: o.head },
      Hs(0, sbox(26, 80, 686, 336, o.left[0], o.left[1]))
      + Hs(1, mid + inner(718, 96, 224, 20, o.op, 'b8 g') + (o.op2 ? inner(718, 296, 224, 18, o.op2, 'b5 m') : ''))
      + Hs(2, sbox(948, 80, 706, 336, o.right[0], o.right[1], true))) });
};
/* ---------- 파이프라인 지도 (그리는 부품은 tools/deck-common.js의 mapSlide) ----------
 * 문제 한 건이 학습 데이터가 되는 경로. 칸 아래 회색 글자는 축 띠의 축 이름이다. */
/* 칸: [x, y, w, h, 이름, 바꾼 PART, 점선, 칸 아래 축 이름] */
const PMAP = {
  human: [0, 236, 128, 44, '사람 문제', [2, 3], 0, '출처'], synth: [0, 380, 128, 44, '합성 문제', [2, 4]], clean: [170, 308, 128, 44, '정제 · 형식', [2, 4]],
  verify: [320, 308, 128, 44, '답 검증', [3, 4], 0, '검증'], decon: [470, 308, 128, 44, '오염 제거', [3, 4], 0, '오염'], diff: [620, 308, 128, 44, '난도 필터', [3, 4], 0, '난도'],
  trace: [794, 178, 128, 44, 'teacher trace', [2, 3], 0, 'trace'], tsel: [944, 178, 128, 44, 'trace 선별', [3], 0, '규모 · 정선'], sft: [1094, 178, 128, 44, 'SFT 학습'],
  prompt: [794, 438, 128, 44, 'prompt · 답'], rollout: [944, 438, 128, 44, 'policy rollout', [4]], rl: [1094, 438, 128, 44, 'RL 학습'] };
/* r = 0: [PART 번호, 이름, 바꾼 칸], r = 2~4: [데이터, 가리키는 칸, 바꾼 것] */
const PNOTES = {
  0: [[2, 'PART 2 출발점', '원천 수집 · 정제, 짧은 CoT'], [3, 'PART 3 SFT 갈래', 'teacher trace와 선별, 답 교정 · 난도'], [4, 'PART 4 RLVR 갈래', '답 검증 · 오염 · 난도, 합성, rollout']],
  2: [['NuminaMath', ['human', 'synth', 'clean', 'trace'], 'PDF OCR · 번역 · 답 표준화, 짧은 CoT']],
  3: [['s1 · LIMO', ['tsel'], '어려운 문제 1K 정선, 긴 trace'], ['OpenMathReasoning', ['human', 'trace', 'tsel'], 'AoPS 문제, 코드가 계산한 TIR만'], ['OpenThoughts', ['trace', 'tsel'], 'QwQ-32B 응답 16개, 검증 안 함'],
    ['Nemotron-Math', ['verify', 'decon', 'diff', 'trace'], '모드 3 × TIR, 답 교정, 쉬운 문제 제거']],
  4: [['Big-Math', ['clean', 'verify'], '객관식을 open-ended로, 세 조건'], ['DAPO-Math-17K', ['verify'], '답을 정수로 바꿔 규칙 채점'], ['DeepMath-103K', ['decon', 'diff'], 'benchmark 오염 제거, 난도 5~9'],
    ['Skywork-OR1', ['diff', 'rollout'], '학생별 rollout으로 0/N · N/N 제외'], ['PromptCoT 2.0', ['synth'], 'EM으로 다듬은 rationale로 합성'], ['Composition-RL', ['synth', 'rollout'], '쉬워진 두 문제를 답 → 변수로 조합']] };
/* 고정 선: 공통 경로에서 SFT · RLVR로 갈리고, rollout 결과가 앞 칸으로 돌아가는 두 고리(난도를 다시 재고, 쉬워진 문제를 다시 합성) */
const PWIRES = (() => { const ar = (x1, y1, x2, y2) => AR(x1, y1, x2, y2, 'var(--mute)', 2), ln = (x1, y1, x2, y2) => L(x1, y1, x2, y2, 'stroke:var(--mute);stroke-width:2');
  let s = B(-20, 110, 1270, 480, 'var(--line)', 'var(--soft)', 20) + T(0, 140, '문제 한 건이 학습 데이터가 되기까지', { a: 'start', z: 17, b: 700, c: 'mute' })
    + ln(128, 258, 146, 258) + ln(128, 402, 146, 402) + ln(146, 258, 146, 402) + ar(146, 330, 169, 330)
    + [[298, 319], [448, 469], [598, 619]].map(([a, b]) => ar(a, 330, b, 330)).join('')
    + ln(748, 330, 770, 330) + ln(770, 200, 770, 460) + ar(770, 200, 793, 200) + ar(770, 460, 793, 460)
    + [922, 1072].map((a) => ar(a, 200, a + 21, 200) + ar(a, 460, a + 21, 460)).join('')
    + ln(1008, 482, 1008, 572) + ln(1008, 540, 684, 540) + ar(684, 540, 684, 353) + T(700, 532, 'pass rate로 다시 거름', { a: 'start', z: 16, b: 700, c: 'mute' })
    + ln(1008, 572, 64, 572) + ar(64, 572, 64, 425) + T(80, 564, '쉬워진 문제를 다시 합성', { a: 'start', z: 16, b: 700, c: 'mute' });
  return s; })();
const PMAPCFG = { M: PMAP, notes: PNOTES, wires: PWIRES, nx: 1300, ny: 350, z: 18, sub: '파이프라인 지도',
  foot: ['초록 테두리 = 이 deck의 데이터가 바꾼 칸, 번호 = 바꾼 PART. 칸 아래 회색 글자는 축 띠의 축 이름. 데이터마다 거치지 않는 칸이 있는 개념도.',
    '초록 테두리 = 이 PART의 데이터가 바꾼 칸, 번호 = 오른쪽 데이터, 흐린 글자 = 다른 PART에서 바꾼 칸. 칸 아래 회색 글자는 축 띠의 축 이름. 데이터마다 거치지 않는 칸이 있는 개념도.'] };
/* 샘플 안의 줄: 글자 크기 z, 색 class */
const ln = (x, y, w, z, html, cls) => inner(x, y, w, z, html, cls || 'b5');
/* 축 띠: 6칸 중 on에 든 칸만 초록 */
const AX = ['출처', '검증', '난도', '오염', 'trace', '규모'];
const AXN = ['문제 출처', '검증 가능성', '난도 보정', '오염 관리', 'trace 품질과 다양성', '규모 대 정선'];
const axStrip = (x, y, on, cw) => { cw = cw || 74; return AX.map((a, i) => { const hi = on.indexOf(i) >= 0;
  return B(x + i * (cw + 4), y, cw, 44, hi ? NEW : 'var(--soft2)', hi ? NEW : 'var(--soft)', 6) + T(x + i * (cw + 4) + cw / 2, y + 29, a, { z: 18, b: hi ? 800 : 600, c: hi ? 'bg' : 'mute' }); }).join(''); };
const axBand = (on) => svg(1330, 214, 470, 92, G(.5, T(0, 20, '깊게 판 축', { a: 'start', z: 18, b: 700, c: 'mute' }) + axStrip(0, 34, on)));
/* 두 줄 흐름 상자열 (02 deck에서 가져옴): 상자 높이 gap-24, 제목 19px와 설명 18px */
const flowC = (x, y, w, items, gap) => items.map((it, i) => { const yy = y + i * gap, hb = gap - 24, on = it[2] && it[2] !== 'skip';
  return B(x, yy, w, hb, on ? NEW : 'var(--soft2)', on ? 'var(--gs)' : 'var(--soft)', 8, it[2] === 'skip')
    + T(x + 18, yy + (it[1] ? 26 : hb / 2 + 7), it[0], { a: 'start', z: 19, b: 800, c: it[2] === 'skip' ? 'mute' : on ? 'g' : 'ink' })
    + (it[1] ? T(x + 18, yy + 50, it[1], { a: 'start', z: 18, b: 500, c: 'mute' }) : '')
    + (i < items.length - 1 ? AR(x + w / 2, yy + hb, x + w / 2, yy + gap, 'var(--mute)', 2.5) : ''); }).join('');
/* 마지막 장의 위쪽 두 판: 왼쪽 구축 흐름, 오른쪽 ④ 근거(초록 테두리) */
const flowCard = (items, w, head) => cardS({ x: 120, y: 352, w: w || 660, h: 400, d: .2, head: head || '구축 파이프라인' }, sv(30, 80, (w || 660) - 60, 320, flowC(0, 0, (w || 660) - 60, items, 80)));
const proof = (x, head, html) => cardS({ x, y: 352, w: 1800 - x, h: 400, d: .35, cls: 'gl', head: head }, html);
/* 숫자 카드 줄: [큰 숫자, 설명] */
const stat = (x, y, w, big, txt, hi) => inner(x, y, w, 40, big, hi ? 'b8 g' : 'b8') + inner(x, y + 60, w, 19, txt, 'b5 m');

/* ---------- 표지 ---------- */
slides.push({ part: 'cover', plain: true, title: 'Math', short: '표지', cues: [],
  body: el({ cls: 'cover-green', rel: true, k: 'wipe' }) + coverBlocks()
    + el({ cls: 'cover-meta', d: .5 }, '2026-12')
    + el({ tag: 'h1', cls: 'cover-title', d: .45, style: 'top:360px;font-size:104px;line-height:1.15' }, 'Math')
    + el({ x: 128, y: 700, d: .8, cls: 'b7', style: 'font-size:30px;color:var(--k)' }, 'NuminaMath에서 policy 맞춤 합성까지 · 핵심 데이터 11개') });

/* ---------- PART 1 개요 ---------- */
{
  const K = [['출발점 · 2024', 'NuminaMath', '공개 문제를 모아 <b class="g">짧은 CoT</b>를 붙였습니다', [['NuminaMath', '859,608문제']]],
    ['SFT 갈래 · 2025', '장문 trace 증류', '소량 정선에서 <b class="g">문제당 다중 trace</b>로 커졌습니다', [['s1 · LIMO', '1K 정선'], ['OpenMathReasoning', 'CoT + TIR'], ['OpenThoughts', '질문당 16 응답'], ['Nemotron-Math', '추론 모드 × TIR']]],
    ['RLVR 갈래 · 2025~2026', '검증 가능 prompt', '답 형식에서 난도로, 다시 <b class="g">policy 맞춤 합성</b>으로 갔습니다', [['Big-Math · DAPO-Math-17K', '답 형식'], ['DeepMath-103K · Skywork-OR1', '난도 · 오염'], ['PromptCoT 2.0 · Composition-RL', '합성']]]];
  slides.push({ part: 'p1', sub: '결론', title: '수학 데이터는 2025년 SFT와 RLVR로 갈라져\n**policy 맞춤 합성까지** 왔습니다', short: '결론', cues: [],
    body: K.map((k, i) => cardS({ x: 120 + i * 570, y: 352, w: 540, h: 424, d: .2 + i * .12, cls: i === 2 ? 'gl' : '', head: k[0] },
      inner(30, 90, 480, 26, k[1], 'b8') + inner(30, 134, 480, 20, k[2], 'b5')
      + '<div class="abs" style="left:30px;right:30px;top:206px;border-top:1.5px solid var(--line)"></div>'
      + k[3].map((m, j) => inner(30, 222 + j * 48, 330, 19, m[0], 'b7') + inner(350, 222 + j * 48, 170, 19, m[1], 'b7 m')).join(''))).join('')
      + cardS({ x: 120, y: 796, w: 1680, h: 144, d: .6, cls: 'gl', head: '2026년 쟁점' },
        inner(40, 80, 1600, 23, '공개 RLVR 세트 대부분이 <b class="g">같은 원천의 변형</b>이고, 고정 세트는 학습 중인 policy에 금방 너무 쉬워지거나 너무 어려워집니다', 'b5')) });
}
/* 동기 ① 원천 고갈: ATLAS Table 7 원자 원천 상위 6개 */
{
  const S = [['cn_k12', 342217, 'K-12 시험'], ['olympiads', 296998, '경시'], ['synthetic_math', 149520, '합성'], ['orca_math', 125311, '합성'], ['aops_forum', 107244, '경시 포럼'], ['stack_exchange', 97025, '포럼']];
  const s = S.map((r, i) => T(0, 40 + i * 76 + 27, r[0], { a: 'start', z: 20, b: 800 }) + T(0, 40 + i * 76 + 50, r[2], { a: 'start', z: 18, b: 500, c: 'mute' })
    + '<rect x="200" y="' + (40 + i * 76) + '" width="' + (560 * r[1] / 342217).toFixed(1) + '" height="38" rx="5" style="fill:' + (i < 2 ? NEW : 'var(--soft2)') + '"/>'
    + T(212 + 560 * r[1] / 342217, 40 + i * 76 + 27, n0(r[1]), { a: 'start', z: 20, b: i < 2 ? 800 : 600, c: i < 2 ? 'g' : 'ink' })).join('');
  slides.push({ part: 'p1', sub: '왜 어려운가 ① 원천', short: '동기: 원천',
    title: '공개 RLVR 수학 1.45M개의 99.7% 이상은\n**20개 원천에서** 나옵니다',
    cues: [cue('뜻', '새 세트를 만들어도 문제는 같은 시험·경시·포럼 몇 곳에서 다시 가져오게 됩니다')],
    foot: foot(paper('RLVR Datasets and Where to Find Them: Tracing Data Lineage for Better Training Data', 2026, '2605.26971') + ' Table 7. 상위 6개 합 1,118,315 / 1,450,827 = 77.1%.'),
    body: cardS({ x: 120, y: 352, w: 1040, h: 588, d: .2, head: '공개 RLVR 수학 인스턴스는 어느 원천에서 왔나?' }, sv(40, 92, 960, 480, s))
      + cardS({ x: 1185, y: 352, w: 615, h: 588, d: .4, cls: 'gl', head: '원천이 몰린 정도' },
        stat(40, 100, 540, '1,450,827', '추적한 공개 RLVR 수학 인스턴스') + stat(40, 250, 540, '20개', '99.7% 이상이 나온 원자 원천', true) + stat(40, 400, 540, '77.1%', '상위 6개 원천이 차지하는 몫')) });
}
/* 동기 ② 표기와 오염: 장난감 예시 */
{
  const A = [[tex(String.raw`\frac{3+\sqrt{5}}{2}`), '일치', 1], [tex(String.raw`(3+\sqrt{5})/2`), '불일치', 0], [tex(String.raw`1.5 + 0.5\sqrt{5}`), '불일치', 0], [tex(String.raw`2.618`), '불일치 (근삿값)', 0]];
  const left = inner(34, 90, 760, 20, '참조 답 ' + tex(String.raw`\frac{3+\sqrt{5}}{2}`) + ' 에 문자열 일치 채점을 하면?', 'b7 nw')
    + A.map((a, i) => '<div class="abs" style="left:34px;right:34px;top:' + (176 + i * 86) + 'px;height:70px;border-radius:10px;background:var(--soft)"></div>'
      + inner(60, 184 + i * 86, 380, 28, a[0], 'b5 nw') + inner(470, 196 + i * 86, 300, 21, a[1], a[2] ? 'b8 g' : 'b8 am')).join('')
    + inner(34, 530, 760, 19, '네 답의 값은 모두 같습니다', 'b5 m');
  const right = inner(34, 90, 740, 19, 'benchmark 문제', 'b7 m') + inner(34, 120, 740, 22, tex(String.raw`x + 1/x = 3`) + '일 때 ' + tex(String.raw`x^2 + 1/x^2`) + '의 값은?', 'b5 nw')
    + '<div class="abs" style="left:34px;right:34px;top:180px;border-top:1.5px solid var(--line)"></div>'
    + inner(34, 196, 740, 19, '학습 문제 ① 문장만 바꿈 (같은 문제)', 'b7') + inner(34, 226, 740, 22, 'x와 그 역수의 합이 3이면 제곱끼리의 합은?', 'b5') + inner(34, 266, 740, 20, '단어 겹침 검사: <b class="am">통과 → 오염이 남음</b>', 'b5')
    + '<div class="abs" style="left:34px;right:34px;top:320px;border-top:1.5px solid var(--line)"></div>'
    + inner(34, 336, 740, 19, '학습 문제 ② 숫자 하나만 다름 (다른 문제, 답 11)', 'b7') + inner(34, 366, 740, 22, tex(String.raw`x - 1/x = 3`) + '일 때 ' + tex(String.raw`x^2 + 1/x^2`) + '의 값은?', 'b5 nw') + inner(34, 406, 740, 20, '의미 유사도 검사: <b class="am">제거 → 멀쩡한 문제를 잃음</b>', 'b5');
  slides.push({ part: 'p1', sub: '왜 어려운가 ② 표기', short: '동기: 표기',
    title: '규칙 채점과 오염 검사는 모두\n**표기가 바뀌면 흔들립니다**',
    cues: [cue('이어지는 장', '답 형식은 Big-Math·DAPO가, 오염은 DeepMath와 2026년 감사 논문이 다룹니다')],
    foot: foot('모든 문제와 답은 설명용 예시.'),
    body: cardS({ x: 120, y: 352, w: 830, h: 588, d: .2, head: '같은 값, 다른 표기' }, left)
      + cardS({ x: 975, y: 352, w: 825, h: 588, d: .4, cls: 'gl', head: '같은 문제, 다른 문장' }, right) });
}
/* 동기 ③ GRPO group advantage */
{
  const GR = [['모두 맞힘', [1, 1, 1, 1], 'am'], ['모두 틀림', [0, 0, 0, 0], 'am'], ['반반', [1, 0, 1, 0], 'g']];
  const adv = (r) => { const m = r.reduce((a, b) => a + b, 0) / r.length, sd = Math.sqrt(r.reduce((a, b) => a + (b - m) ** 2, 0) / r.length); return r.map((v) => sd ? (v - m) / sd : 0); };
  let s = T(170, 20, '보상 ' + 'r', { z: 18, b: 700, c: 'mute' }) + T(560, 20, 'advantage A', { z: 18, b: 700, c: 'mute' });
  GR.forEach((g, i) => { const y = 50 + i * 150, A = adv(g[1]);
    s += T(0, y + 72, g[0], { a: 'start', z: 21, b: 800, c: g[2] === 'g' ? 'g' : 'ink' })
      + g[1].map((v, j) => B(110 + j * 64, y + 30, 56, 56, v ? NEW : 'var(--soft2)', v ? 'var(--gs)' : 'var(--soft)', 6) + T(138 + j * 64, y + 67, String(v), { z: 22, b: 800, c: v ? 'g' : 'mute' })).join('')
      + AR(380, y + 58, 440, y + 58, 'var(--mute)', 2.5)
      + A.map((v, j) => B(460 + j * 64, y + 30, 56, 56, v ? NEW : SUB, v ? 'var(--gs)' : 'var(--soft)', 6, !v) + T(488 + j * 64, y + 67, v > 0 ? '+1' : v < 0 ? '−1' : '0', { z: 22, b: 800, c: v ? 'g' : 'amber' })).join('')
      + T(740, y + 67, g[2] === 'g' ? '학습 신호 있음' : '학습 신호 0', { a: 'start', z: 20, b: 800, c: g[2] === 'g' ? 'g' : 'amber' }); });
  slides.push({ part: 'p1', sub: '왜 어려운가 ③ pass rate', short: '동기: advantage',
    title: 'rollout이 모두 맞거나 모두 틀린 prompt는\n**advantage가 0이라** 학습에 기여하지 않습니다',
    cues: [cue('이어지는 장', '난도 보정 축의 데이터(DeepMath, Skywork-OR1, Composition-RL)가 이 문제를 다룹니다')],
    foot: foot('group 크기 4, 보상 1 = 정답의 설명용 예시. ' + tex(String.raw`\epsilon`) + ': 0 나눗셈을 막는 작은 수.'),
    body: cardS({ x: 120, y: 352, w: 560, h: 588, d: .2, head: 'GRPO의 group 내 advantage' },
      inner(40, 110, 480, 30, KT(tex(String.raw`A_i = \frac{r_i - \mathrm{mean}(r_{1..G})}{\mathrm{std}(r_{1..G}) + \epsilon}`)), 'b5 nw')
      + inner(40, 270, 480, 30, KT(tex(String.raw`r_1 = \dots = r_G \;\Rightarrow\; \class{am}{A_i = 0}`)), 'b5 nw')
      + inner(40, 380, 480, 30, KT(tex(String.raw`\text{pass rate} = \tfrac{1}{G}\textstyle\sum_i r_i \in \{0, 1\}`)), 'b5 nw'))
      + cardS({ x: 705, y: 352, w: 1095, h: 588, d: .4, cls: 'gl', head: 'group 4개 rollout의 보상과 advantage' }, sv(40, 100, 1010, 470, s)) });
}
/* 계보도: 행은 시기, 화살표 라벨은 앞 데이터의 남은 한계. "출처:"로 시작하는 라벨은 뒤 데이터의 문제가 앞 데이터가 아닌 곳에서 왔음을 뜻한다.
 * 회색 상자는 원문이 실제로 이어받은 앞 데이터이고 장을 두지 않는다 */
{
  const W = 220, H = 48, P = 76, C = [120, 430, 740, 1050, 1360], CY = 7 * P;
  const RL = ['2024', '2025-01~02', '2025-03', '2025-04', '2025-05~06', '2025-09~12', '2026'];
  const ST = { o: ['var(--soft2)', 'var(--soft)'], s: [NEW, 'var(--gs)'], r: [BLUE, 'var(--bs)'], g: ['var(--soft2)', 'none'], c: ['var(--soft2)', 'none'] };
  const N = {}, nd = (id, c, r, name, sub, k) => { const x = C[c], y = r * P; N[id] = { x, y };
    return B(x, y, W, H, ST[k][0], ST[k][1], 10) + T(x + W / 2, y + 22, name, { z: 19, b: 800, c: k === 'g' ? 'mute' : 'ink' }) + T(x + W / 2, y + 42, sub, { z: 16, b: 500, c: 'mute' }); };
  let s = RL.map((r, i) => T(0, i * P + 31, r, { a: 'start', z: 17, b: 700, c: 'mute' })).join('') + T(0, CY + 31, '2026 후보', { a: 'start', z: 17, b: 700, c: 'mute' });
  s += [['NU', 2, 0, 'NuminaMath', '공개 문제 + 짧은 CoT', 'o'],
    ['S1', 0, 1, 's1 · LIMO', '1K 정선', 's'], ['OMR', 0, 3, 'OpenMathReasoning', 'AoPS · CoT + TIR', 's'], ['OT', 1, 4, 'OpenThoughts', 'teacher · 필터 실험', 's'], ['NM', 0, 5, 'Nemotron-Math', '추론 모드 × TIR', 's'],
    ['BM', 3, 1, 'Big-Math', 'RL용 세 조건', 'r'], ['DP', 3, 2, 'DAPO-Math-17K', '답 → 정수', 'r'], ['DM', 3, 3, 'DeepMath-103K', '난도 5~9 · 오염 제거', 'r'], ['DS', 2, 1, 'DeepScaleR', 'RL 혼합 (장 없음)', 'g'],
    ['SK', 2, 4, 'Skywork-OR1', '학생 크기별 난도', 'r'], ['P1', 4, 2, 'PromptCoT 1.0', '합성 prompt (장 없음)', 'g'], ['PC', 4, 5, 'PromptCoT 2.0', 'EM으로 문제 합성', 'r'], ['CR', 4, 6, 'Composition-RL', '문제 조합', 'r']].map((a) => nd.apply(null, a)).join('');
  s += [['ATLAS', '원천 추적 · 누출'], ['What Should We Remove?', '오염 제거의 비용'], ['MagicBeanStalk', 'zero-advantage trap'], ['IMO Gold', '자연어 증명 데이터'], ['ResearchMath-14K', '연구 수준 문제']]
    .map((c, i) => B(120 + i * 314, CY, 290, H, ST.c[0], ST.c[1], 10, 1) + T(265 + i * 314, CY + 22, c[0], { z: 19, b: 800, c: 'mute' }) + T(265 + i * 314, CY + 42, c[1], { z: 16, b: 500, c: 'mute' })).join('');
  const opt = (x, y, t) => T(x, y, t, { z: 17, b: 500, c: 'mute' });
  s += opt(1470, 28, 'MetaMath · WizardMath (2023)') + opt(540, 107, 'rStar-Math · OpenR1-Math') + opt(1160, 335, 'AceReason-Math · Polaris-53K') + opt(230, 4 + 6 * P + 31, 'Nemotron-SFT-Math-v4 (채택)');
  const E = (x1, y1, x2, y2, c) => AR(x1, y1, x2, y2, c, 2.5);
  const seg = (x1, y1, x2, y2, c) => L(x1, y1, x2, y2, 'stroke:' + c + ';stroke-width:2.5');
  /* 화살표 라벨: 줄 배열을 18px 간격으로 쓴다 */
  const lab = (x, y, lines, a) => lines.map((t, i) => T(x, y + i * 18, t, { a, z: 16, b: 600 })).join('');
  const e = seg(740, 24, 230, 24, NEW) + E(230, 24, 230, P - 2, NEW) + lab(360, 50, ['짧고 정선 안 된 CoT:', '100k로 SFT하면 평균 49.9 → 32.3 (LIMO 측정)'], 'start')
    + seg(960, 24, 1160, 24, BLUE) + E(1160, 24, 1160, P - 2, BLUE) + lab(1175, 50, ['합성 정답 미검증 · 중복 · 불완전 풀이', '객관식 · 증명 혼재'], 'start')
    + E(230, P + H, 230, 3 * P - 2, NEW) + lab(245, 164, ['출처: 외부 · 추론 모델이 TIR을 직접 못 만듦', 'LIMO 모델은 TIR 출발점으로만 씀'], 'start')
    + seg(340, 3 * P + 24, 540, 3 * P + 24, NEW) + E(540, 3 * P + 24, 540, 4 * P - 2, NEW) + lab(350, 3 * P + 16, ['출처: 관행 · 설계가 감과 R1 단일 teacher에 의존'], 'start')
    + E(230, 3 * P + H, 230, 5 * P - 2, NEW) + lab(245, 304, ['단일 모드 R1 trace', '같은 AoPS 50K에서', 'AIME25 59.38'], 'start')
    + L(230, 5 * P + H, 230, 6 * P - 8, 'stroke:' + NEW + ';stroke-width:2.5;stroke-dasharray:6 5') + '<polygon points="230,' + (6 * P + 4) + ' 224,' + (6 * P - 10) + ' 236,' + (6 * P - 10) + '" style="fill:' + NEW + '"/>'
    + lab(245, 6 * P - 6, ['채택: 같은 계열 문제 · teacher DeepSeek-V4-Pro'], 'start')
    + E(1160, P + H, 1160, 2 * P - 2, BLUE) + lab(1175, 2 * P - 9, ['출처: 일반 문제 · 답 형식이 제각각 (4장)'], 'start')
    + E(1160, 2 * P + H, 1160, 3 * P - 2, BLUE) + lab(1175, 3 * P - 9, ['쉬운 문제 · MATH500 오염 · 원천 중복'], 'start')
    + E(850, P + H, 850, 4 * P - 2, BLUE) + lab(862, 176, ['작은 모델용 혼합이', '32B에서 300 step 뒤', '학습 전 수준으로'], 'start')
    + E(1540, 2 * P + H, 1540, 5 * P - 2, BLUE) + lab(1528, 250, ['손으로 짠 prompt ·', '수학 한정 · 72B', '정답률 24.7로 쉬움'], 'end')
    + E(1470, 5 * P + H, 1470, 6 * P - 2, BLUE) + lab(1455, 6 * P - 9, ['출처: 자체 측정 · MATH12K solve_all 약 75%'], 'end');
  const LG = [['o', '출발점'], ['s', 'SFT 갈래'], ['r', 'RLVR 갈래'], ['c', '2026 후보(남은 문제 장)']];
  const lg = LG.map((g, i) => { const x = (i % 2) * 210, y = Math.floor(i / 2) * 36; return B(x, y, 28, 24, ST[g[0]][0], ST[g[0]][1], 6, g[0] === 'c') + T(x + 38, y + 19, g[1], { a: 'start', z: 17, b: 600 }); }).join('')
    + T(0, 86, '라벨: 앞 데이터의 남은 한계 · "출처:"는 앞 데이터 밖에서 온 문제', { a: 'start', z: 17, b: 600, c: 'mute' })
    + T(0, 108, '회색 상자: 원문이 이어받은 앞 데이터(장 없음)', { a: 'start', z: 17, b: 600, c: 'mute' }) + T(0, 130, '회색 글자: 장을 두지 않은 데이터', { a: 'start', z: 17, b: 600, c: 'mute' });
  slides.push({ part: 'p1', sub: '계보도', title: 'NuminaMath에서 SFT·RLVR 두 갈래가\n**각자 한 축씩 파고들었습니다**', short: '계보도',
    cues: [cue('갈래', 'PromptCoT 2.0은 RLVR 갈래에 두었지만 SFT 데이터로도 쓰입니다')],
    body: svg(1250, 186, 550, 140, G(.1, lg)) + svg(120, 336, 1680, 600, G(.15, s) + G(.3, e)) });
}
/* 차별점 축: 문제 쪽 세 축과 학습 쪽 세 축 */
{
  const axCard = (x, i, def, ex, rival, d) => cardS({ x, y: 352, w: 540, h: 588, d, head: AXN[i] },
    sv(30, 84, 480, 50, axStrip(0, 0, [i], 74)) + inner(30, 146, 480, 21, def, 'b7')
    + '<div class="abs" style="left:30px;right:30px;top:216px;height:196px;border-radius:12px;background:var(--soft)"></div>' + inner(52, 232, 436, 20, ex, 'b5')
    + inner(30, 440, 480, 20, rival, 'b5 m'));
  slides.push({ part: 'p1', sub: '차별점 축 ① 문제 쪽', short: '축: 문제',
    title: '문제 쪽 세 축은 어디서 가져와, 기계로 채점하고,\n**시험과 겹치지 않게** 하는가입니다',
    cues: [cue('축 띠', '이후 데이터 장의 오른쪽 위 띠에서 그 데이터가 깊게 판 칸만 초록입니다')],
    foot: foot('예시 상자는 설명용 예시.'),
    body: axCard(120, 0, '문제를 어디서 가져오거나 어떻게 만드는가', '<b>사람</b>: AoPS 포럼 글에서 뽑은 경시 문제<br><br><b>합성</b>: LLM이 개념 두 개를 엮어 만든 새 문제', '경쟁 지점: 사람 문제를 얼마나 넓게 긁는가 대 합성 문제를 얼마나 어렵고 다양하게 만드는가', .2)
      + axCard(690, 1, '정답을 규칙으로 채점할 수 있는 형태인가', '<b class="am">제외</b> …임을 증명하시오<br><b class="am">제외</b> (A)~(D) 중 고르시오<br><b class="am">제외</b> 해를 모두 구하시오<br><b class="g">남김</b> x의 값을 구하시오 → 3', '경쟁 지점: 객관식·증명·다중 답을 빼거나 정수·closed-form 답으로 바꾸는 방식, 참조 답 교정', .32)
      + axCard(1260, 3, '평가 benchmark와 겹치지 않는가', '학습 문제와 AIME 문제의 문장이 거의 같음 → 제거<br><br>문장은 다르지만 같은 문제 → 의미 유사도로 찾아야 함', '경쟁 지점: n-gram·embedding·LLM judge로 얼마나 철저히 거르는가, 잘못 지우는 비용을 감수하는가', .44) });
  slides.push({ part: 'p1', sub: '차별점 축 ② 학습 쪽', short: '축: 학습',
    title: '학습 쪽 세 축은 이 학생에게 맞는 난도인지,\n**trace를 몇 개 어떻게 쓰는지**입니다',
    cues: [],
    foot: foot('예시 상자의 정답 횟수는 설명용 예시. 1,000은 s1K, 1.2M은 OpenThoughts3-1.2M의 규모.'),
    body: axCard(120, 2, '학습할 모델에 맞는 난도인가', '같은 문제를 16번씩 풀게 하면<br>1.5B 학생: 0번 정답<br>32B 학생: 16번 정답<br><b class="g">→ 두 학생 모두에게 학습 신호 없음</b>', '경쟁 지점: 고정 난도 라벨 대 학습 대상 policy의 pass rate로 재는 동적 난도', .2)
      + axCard(690, 4, 'SFT 응답을 누가 몇 개, 어떤 형식으로 쓰는가', '질문 1개에 응답 16개<br>추론 길이 high · medium · low<br>코드 실행(TIR) 포함 여부<br>정답 검증을 할지 말지', '경쟁 지점: teacher 선택, 질문당 sample 수, 추론 모드, 검증 여부', .32)
      + axCard(1260, 5, '얼마나 많이 넣는가', '<b>정선</b>: 어려운 문제 1,000개<br><br><b>규모</b>: trace 1.2M개', '경쟁 지점: 같은 compute에서 어느 쪽이 학생을 더 잘 가르치는가', .44) });
}

mapSlide(PMAPCFG, 'p1', 0, '수학 데이터는 문제 원천부터 trace · rollout까지\n**파이프라인의 다른 칸**을 바꿨습니다', '파이프라인 지도');

/* ---------- PART 2 출발점: NuminaMath ---------- */
mapSlide(PMAPCFG, 'p2', 2, 'NuminaMath는 원천을 모아 정제하고\n**짧은 CoT를 붙이는 기본 경로**를 만들었습니다', '출발점 지도');
/* 논문마다 첫 장의 위쪽 띠에 ① 막힌 점과 ② 핵심 통찰, 마지막 장에 ④ 근거(조건 포함)와 ⑤ 남은 한계를 둔다 */
{
  const ST = [['① OCR', 'PDF 시험지 · 해답집', '<b>중국어 원문 PDF</b><br>문제와 해답이 한 페이지에 섞여 있음', 0],
    ['② 분할', '문제 · 풀이 쌍', '<b>문제</b>: …<br><b>풀이</b>: …<br>한 쌍씩 떼어 냄', 1],
    ['③ 번역', '영어로', 'Given ' + tex(String.raw`x + \tfrac{1}{x} = 3`) + ', find ' + tex(String.raw`x^2 + \tfrac{1}{x^2}`) + '.', 2],
    ['④ CoT 재정렬', '단계별 풀이로', 'Square both sides: ' + tex(String.raw`x^2 + 2 + \tfrac{1}{x^2} = 9`) + ', so ' + tex(String.raw`x^2 + \tfrac{1}{x^2} = 7`) + '.', 3],
    ['⑤ 답 표준화', '최종 답 표기', 'The answer is ' + tex(String.raw`\boxed{7}`) + '.', 4]];
  const body = ST.map((s, i) => Hs(s[3], sbox(26 + i * 328, 80, 300, 330, s[0], ln(22, 50, 256, 19, s[1], 'b7 m') + '<div class="abs" style="left:22px;right:22px;top:92px;border-top:1.5px solid var(--line)"></div>' + ln(22, 110, 256, 21, s[2], 'b5'), i === 4)
    + (i < 4 ? sv(326 + i * 328, 230, 28, 40, AR(2, 20, 26, 20, NEW, 3)) : ''))).join('');
  slides.push({ part: 'p2', sub: 'NuminaMath: 변화', short: 'Numina 변화', steps: 4, ax: [0],
    title: 'NuminaMath는 PDF 속 문제·해답 한 쌍을\n**영어 CoT와 정리된 답으로** 바꿨습니다',
    cues: [],
    foot: foot(paper(ref('NuminaMath', 'https://github.com/project-numina/aimo-progress-prize/blob/main/report/numina_dataset.pdf'), 2024) + ' §1 · §3. 처리 단계는 ' + ref('NuminaMath-CoT 데이터셋 카드', 'https://huggingface.co/datasets/AI-MO/NuminaMath-CoT') + '. 문제와 풀이는 설명용 예시.'),
    body: beats('공개 경시 수학 데이터가 거의 없습니다. MATH·GSM8K 학습셋은 합쳐도 2만 개 미만이고, DeepSeekMath 같은 상위 모델은 데이터를 공개하지 않습니다',
      '병목은 규모와 일관된 CoT 형식을 함께 갖춘 고품질 데이터의 부족이라고 봤습니다')
      + cardS({ x: 120, y: 508, w: 1680, h: 432, d: .2, cls: 'gl', head: '시험지 PDF 한 쪽이 학습 샘플이 되기까지' }, body) });
}
{
  const S = [['cn_k12', 276591], ['synthetic_math', 167895], ['orca_math', 153334], ['olympiads', 150581], ['synthetic_amc', 62111], ['그 밖 4개', 49096]];
  const s = S.map((r, i) => hbar(0, i * 50, 190, 280, r[0], r[1] / 276591, n0(r[1]), i === 0 ? NEW : 'var(--soft2)', i === 0)).join('');
  const bars = hbar(0, 10, 250, 500, 'CoT로 SFT', 55.8 / 70, '55.8%', 'var(--soft2)') + hbar(0, 72, 250, 500, '이어서 TIR로 SFT', 68.1 / 70, '68.1%', NEW, 1);
  slides.push({ part: 'p2', sub: 'NuminaMath: 구축', short: 'Numina 구축', ax: [0],
    title: '경시 데이터가 2만 개 미만이라 86만 개를 모으자\n7B가 **MATH 68.1%**를 냈습니다(통제 비교 없음)',
    cues: [cue('이후 영향', 'Big-Math·DAPO 이후의 공개 RLVR 세트 대부분이 이 데이터를 다시 가공했습니다')],
    foot: foot(paper(ref('NuminaMath', 'https://github.com/project-numina/aimo-progress-prize/blob/main/report/numina_dataset.pdf'), 2024) + ' §3.4 · §4.3 Table 3 · §5, ' + ref('NuminaMath-CoT 데이터셋 카드', 'https://huggingface.co/datasets/AI-MO/NuminaMath-CoT') + '. 그 밖 4개 = aops_forum 30,201 + MATH 7,478 + GSM8K 7,345 + amc_aime 4,072. 오염 제거: 평가셋 대비 10-gram 일치, Mistral embedding 거리 0.15 미만 제거(§3.4). 막대는 0부터 그림.'),
    body: cardS({ x: 120, y: 352, w: 760, h: 400, d: .2, head: '원천별 문제 수 (합계 859,608)' }, sv(36, 90, 690, 300, s))
      + proof(900, '④ 통제 비교 없음: 같은 7B에 학습 단계를 더한 결과', inner(40, 84, 820, 18, 'DeepSeekMath-Base 7B, MATH 0-shot', 'b5 m') + sv(40, 124, 820, 130, bars)
        + inner(40, 266, 820, 18, '데이터를 바꾼 비교가 아니라 학습 단계를 더한 비교입니다. 표의 다른 7B·8B 모델은 base와 학습이 모두 달라 통제 비교가 아닙니다', 'b5 m'))
      + tail5(768, 172, '합성 문제의 정답은 검증하지 못했고, 아주 어려운 문제의 CoT는 세부가 부족할 수 있으며, 데이터의 약 40%인 증명 문제는 활용하지 못했습니다',
        'NuminaMath를 원천으로 쓸 때는 합성 하위셋의 정답과 증명 · 객관식 문제를 따로 거릅니다(Big-Math 장)') });
}

/* ---------- PART 3 SFT 갈래 ---------- */
mapSlide(PMAPCFG, 'p3', 3, 'SFT 갈래는 **teacher trace와 선별** 칸을\n차례로 바꿨습니다', 'SFT 지도');
/* s1 · LIMO */
chg({ part: 'p3', sub: 's1 · LIMO: 변화', short: 's1 변화', ax: [5],
  title: 's1·LIMO는 문제를 늘리는 대신\n**어려운 문제에 긴 trace를** 붙였습니다',
  why: '추론 SFT에는 수만~수십만 개가 필요하다는 통념이 있었습니다. 같은 32B를 NuminaMath-100k로 SFT하면 10개 벤치마크 평균이 49.9에서 32.3으로 떨어집니다(LIMO 측정)',
  key: 's1은 품질 · 난도 · 다양성을 함께 건 선별이, LIMO는 사전학습 지식과 "cognitive template"이 되는 풀이의 질이 적은 샘플 학습의 열쇠라고 봤습니다',
  head: 'NuminaMath 샘플을 고르는 기준을 바꾸면?',
  left: ['NuminaMath 샘플: 86만 개 중 하나', ln(22, 60, 640, 21, '<b>문제</b>: ' + tex(String.raw`x + \tfrac{1}{x} = 3`) + '일 때 ' + tex(String.raw`x^2 + \tfrac{1}{x^2}`) + '은?', 'b5 nw')
    + ln(22, 116, 640, 21, '<b>풀이</b>: 양변을 제곱하면 ' + tex(String.raw`x^2 + \tfrac{1}{x^2} = 7`), 'b5 nw') + ln(22, 172, 640, 21, '두 줄짜리 짧은 CoT', 'b5 m')
    + sv(22, 230, 640, 80, T(0, 18, '풀이 길이 (예시)', { a: 'start', z: 18, b: 700, c: 'mute' }) + '<rect x="0" y="34" width="60" height="30" rx="5" style="fill:var(--soft2)"/>')],
  op: '난도·다양성·품질로 골라 장문 trace로 교체',
  metric: 'AIME24, 같은 32B에 SFT', B: [6.5, '6.5 (NuminaMath-100k)'], A: [63.3, '63.3 (LIMO 800)'], keep: 'backbone Qwen2.5-32B-Instruct와 평가 AIME24',
  right: ['s1K 샘플: 1,000개 중 하나', ln(22, 60, 660, 21, '<b>문제</b>: 기준 모델이 못 푸는 경시 문제', 'b5')
    + ln(22, 112, 660, 20, '<b>trace</b>: 접근 시도 → "잠깐, 이 경우를 빠뜨렸다" → 다시 계산 → 검산 → 답', 'b5')
    + ln(22, 180, 660, 20, '강한 teacher의 장문 reasoning trace', 'b8 g')
    + sv(22, 230, 660, 80, T(0, 18, '풀이 길이 (예시)', { a: 'start', z: 18, b: 700, c: 'mute' }) + '<rect x="0" y="34" width="620" height="30" rx="5" style="fill:var(--g)"/>')],
  foot: foot(paper('s1: Simple test-time scaling', 2025, '2501.19393') + ' §5.1 · ' + paper('LIMO: Less is More for Reasoning', 2025, '2502.03387') + ' Abstract · §6.2 Table 1. 샘플 내용은 설명용 예시. 막대는 LIMO §6.2 Table 1의 NuminaMath-100k 대 LIMO 800이고 0에서 시작.') });
{
  const bars = vbars([['1K-diverse', 26.7, 'var(--soft2)', '26.7'], ['1K-longest', 33.3, 'var(--soft2)', '33.3'], ['1K-random', 36.7, 'var(--soft2)', '36.7'], ['s1K', 50.0, NEW, '50.0', 'g'], ['59K-full', 53.3, 'var(--soft2)', '53.3']], 20, 7.5, 30, 182, 130, 300);
  slides.push({ part: 'p3', sub: 's1 · LIMO: 구축', short: 's1 구축', ax: [5],
    title: '대량 SFT가 나빠져 세 기준으로 1K만 고르자\n**1K-random보다 AIME24 13.3점** 높았습니다',
    cues: [],
    foot: foot(paper('s1: Simple test-time scaling', 2025, '2501.19393') + ' §2 · §5.1 Table 2 · ' + paper('LIMO: Less is More for Reasoning', 2025, '2502.03387') + ' §3 · §6.3.5. 13.3 = 50.0 − 36.7. 세로축은 20에서 자름.'),
    body: cardS({ x: 120, y: 352, w: 660, h: 588, d: .2, head: '구축 파이프라인' }, sv(30, 84, 600, 480, flowC(0, 0, 600, [['s1: 후보 59,029개', '16개 원천'], ['품질 → 난도 → 다양성 필터', '기준 모델이 못 푸는 문제를 주제별로 고루'], ['s1K 1,000개', '학습 7 H100 시간', 1], ['LIMO: LIMO-Pool 2,125개', '문제 난도와 풀이 품질을 따로 채점'], ['LIMO 800개', '풀이 점수 상위', 1]], 94)))
      + cardS({ x: 800, y: 352, w: 1000, h: 588, d: .35, cls: 'gl', head: '④ 통제 비교: 같은 32B에 1,000개씩, 고르는 기준만 다름' }, inner(40, 84, 920, 18, 'Qwen2.5-32B-Instruct SFT, 약 30K 토큰 budget forcing, AIME24', 'b5 m') + sv(40, 120, 920, 340, bars)
        + inner(40, 470, 920, 18, '59K 전체는 394 H100 시간을 써 53.3이고, s1K와의 차이(95% CI −13%~20%)는 유의하지 않습니다. AIME24는 30문제 1회 실행입니다', 'b5 m')) });
}
{
  const bars = vbars([['NuminaMath-100k', 6.5, 'var(--soft2)', '6.5'], ['OpenThoughts-114k', 50.2, 'var(--soft2)', '50.2'], ['LIMO 800', 63.3, NEW, '63.3', 'g']], 0, 2.9, 40, 300, 200, 250);
  slides.push({ part: 'p3', sub: 'LIMO: 통념 반례', short: 'LIMO 반례',
    title: '통념: 추론 SFT엔 수만 개 → LIMO: 같은 32B에서\n**800개가 114K보다 AIME24 13.1점** 높습니다',
    cues: [cue('이후 영향', '2026년 공개 recipe에는 쓰이지 않고 데이터 선택 원리의 근거로 남았습니다')],
    foot: foot(paper('LIMO: Less is More for Reasoning', 2025, '2502.03387') + ' §6.2 Table 1 · §6.3 · ' + paper('s1: Simple test-time scaling', 2025, '2501.19393') + ' §6.2. 13.1 = 63.3 − 50.2. 막대는 0부터 그림.'),
    body: cardS({ x: 120, y: 352, w: 1000, h: 400, d: .2, cls: 'gl', head: '④ 통제 비교: 같은 backbone, SFT 데이터만 다름' }, sv(40, 70, 920, 300, bars))
      + cardS({ x: 1140, y: 352, w: 660, h: 400, d: .35, head: '조건과 단서' }, inner(36, 84, 588, 19, '<b>모델</b>: Qwen2.5-32B-Instruct SFT', 'b5') + inner(36, 126, 588, 19, '<b>평가</b>: AIME24. 10개 벤치마크 평균은 32.3 · 58.3 · 78.1', 'b5')
        + inner(36, 200, 588, 19, '하이퍼파라미터가 같은지는 원문에 없고, NuminaMath는 짧은 CoT라 trace 형식 효과가 섞여 있습니다', 'b5 m') + inner(36, 290, 588, 19, 's1은 "더 적게 써도 비슷하다"이지 "적을수록 낫다"가 아닙니다', 'b5 m'))
      + tail5(768, 172, '결과가 base의 사전학습 지식에 기댑니다. 같은 LIMO 800개로 Qwen1.5-32B-Chat은 AIME24 9.2, 3B는 2.5이고, 필요한 최소 개수는 열린 문제입니다. s1의 budget forcing 이득도 결국 평탄해집니다',
        '지식이 충분한 base라면 SFT 데이터는 양보다 난도 · 품질 · 다양성으로 고르는 데 먼저 공을 들입니다') });
}
/* OpenMathReasoning */
chg({ part: 'p3', sub: 'OpenMathReasoning: 변화', short: 'OMR 변화', ax: [0, 4],
  title: 'OpenMathReasoning은 AoPS 문제마다\n**코드 실행 풀이를** 더했습니다',
  why: 'DeepSeek-R1 · QwQ-32B 같은 공개 추론 모델도 TIR 풀이를 직접 만들지 못합니다. LIMO-Qwen-32B로 유도하면 약 절반의 문제에서만 코드가 나왔고, 그 코드도 무관하거나 검산용이었습니다',
  key: '코드 실행이 실질적 이득을 주는 TIR 예제만 골라 장문 CoT 증류에 더하면 CoT만 쓴 모델보다 정확도가 오릅니다',
  head: '코드가 검산만 하는 풀이를 코드가 계산하는 풀이로 바꾸면?',
  left: ['LIMO-Qwen-32B의 초기 TIR 출력', ln(22, 60, 640, 21, '<b>trace</b>: ' + tex(String.raw`1^2 + 2^2 + \dots + 10^2`) + '을 손으로 더해 385', 'b5 nw')
    + '<div class="abs" style="left:22px;right:22px;top:116px;height:100px;border-radius:10px;background:var(--soft2)"></div>'
    + ln(44, 128, 600, 19, '<span class="m">python</span>&nbsp; print(sum(k**2 for k in range(1, 11)))', 'b7') + ln(44, 170, 600, 19, '<span class="m">output</span>&nbsp; 385', 'b7')
    + ln(22, 244, 640, 21, '코드는 이미 구한 값을 검산할 뿐', 'b8 am')],
  op: '코드가 계산을 맡은 풀이만 남김', op2: '새 코드 블록이 의미 있는 풀이만 · 코드 블록 2개 이하',
  right: ['OpenMathReasoning TIR 샘플', ln(22, 60, 660, 21, '<b>문제</b>: AoPS 포럼에서 뽑은 경시 문제', 'b5')
    + ln(22, 108, 660, 20, '<b>trace</b>: 계산이 필요한 단계에서 바로 코드를 씀', 'b5')
    + '<div class="abs" style="left:22px;right:22px;top:156px;height:100px;border-radius:10px;background:var(--gs)"></div>'
    + ln(44, 168, 620, 19, '<span class="g">python</span>&nbsp; print(sum(k**2 for k in range(1, 11)))', 'b7') + ln(44, 210, 620, 19, '<span class="m">output</span>&nbsp; 385', 'b7') + ln(22, 276, 660, 20, '실행 결과를 받아 추론을 이어 감', 'b8 g')],
  foot: foot(paper('AIMO-2 Winning Solution: Building State-of-the-Art Mathematical Reasoning Models with OpenMathReasoning dataset', 2025, '2504.16891') + ' §3 · §3.1 · §3.2. 샘플 내용은 설명용 예시.') });
{
  const bars = hbar(0, 0, 250, 460, 'CoT 2.2M SFT', 62.9 / 72, '62.9', 'var(--soft2)') + hbar(0, 62, 250, 460, '+ TIR 15K로 400 step', 66.8 / 72, '66.8', NEW, 1) + hbar(0, 124, 250, 460, '두 checkpoint 병합', 69.1 / 72, '69.1', 'var(--soft2)');
  slides.push({ part: 'p3', sub: 'OpenMathReasoning: 구축', short: 'OMR 구축', ax: [0, 4],
    title: 'TIR을 못 만들어 코드 이득 풀이만 골라 더하자\n같은 14B에서 **maj@16이 3.9점** 올랐습니다',
    cues: [cue('이후 영향', 'NVIDIA의 Nemotron-Math와 Nemotron-SFT-Math-v4가 이 AoPS 문제 85K를 이어받았습니다')],
    foot: foot(paper('AIMO-2 Winning Solution', 2025, '2504.16891') + ' §3.2 · §4 · §5.2 Table 8 · §6.2 Table 10 · §6.4 · Nemotron-Math §4 Table 3. 3.9 = 66.8 − 62.9. 4.9M = CoT 3.2M + TIR 1.7M. 병합 = CoT×0.3 + TIR×0.7. 막대는 0부터 그림.'),
    body: flowCard([['AoPS 포럼에서 문제 추출 · 정제', '540K 고유 문제'], ['stage-0: LIMO 모델의 TIR에서 15K 선별', '코드가 계산 이득을 준 풀이만', 1], ['장문 CoT · TIR 풀이 생성', 'CoT 3.2M · TIR 1.7M'], ['GenSelect', '후보 풀이 중 최선을 고르는 생성형 선택']])
      + proof(800, '④ 통제 비교(불완전): 같은 14B, TIR 학습을 더했는가만 다름', inner(40, 84, 920, 18, 'Qwen2.5-14B-Base, Comp-Math-24-25 maj@16', 'b5 m') + sv(40, 124, 920, 170, bars)
        + inner(40, 300, 920, 18, 'TIR 쪽이 추가 학습을 더 받았고 풀이가 깁니다(15,834 대 11,203 토큰). 외부 공개 SFT 데이터와 같은 base로 비교한 실험은 없습니다', 'b5 m'))
      + tail5(768, 172, '작은 모델은 도구를 일관되게 쓰지 못해 1.5B의 TIR 미완료가 40.31%(CoT 12.23%)이고, 2차 SFT에서 TIR은 정체했습니다. 뒤에 Nemotron-Math는 R1 한 가지 방식의 trace라 같은 AoPS 50K로 학습하면 AIME25 59.38에 그친다고 쟀습니다(Nemotron-Math 장)',
        'TIR 데이터는 코드가 계산을 실제로 맡은 풀이만 남기고, 작은 모델에는 TIR 미완료 비율부터 확인합니다') });
}
/* OpenThoughts */
{
  const grid16 = '<div class="abs" style="left:22px;top:120px">' + Array.from({ length: 16 }, (v, i) => '<div class="abs" style="left:' + (i % 8) * 80 + 'px;top:' + Math.floor(i / 8) * 76 + 'px;width:70px;height:64px;border-radius:8px;background:var(--gs);border:2px solid var(--g)"></div>'
    + inner((i % 8) * 80, Math.floor(i / 8) * 76 + 18, 70, 20, '<div style="text-align:center">' + (i + 1) + '</div>', 'b8 g')).join('') + '</div>';
  chg({ part: 'p3', sub: 'OpenThoughts: 변화', short: 'OT 변화', ax: [4],
    title: 'OpenThoughts는 R1 단일 teacher 대신\n**QwQ-32B 응답 16개를** 붙였습니다',
    why: '최고 모델의 데이터는 비공개이고, 공개 프로젝트는 사람이 쓴 질문만 쓰거나 R1을 유일한 teacher로 쓰는 등 설계의 일부만 탐색하며 휴리스틱과 직관에 기댑니다',
    key: '가장 큰 이득은 질문 원천, 질문 필터, teacher 선택에서 나오고, 원천은 다양성보다 품질이 중요합니다',
    head: '같은 질문의 teacher와 응답 수를 바꾸면?',
    left: ['관행 샘플: R1 teacher · 질문당 응답 1개', ln(22, 60, 640, 21, '<b>질문</b>: 수학 문제 하나', 'b5') + '<div class="abs" style="left:22px;top:120px;width:70px;height:64px;border-radius:8px;background:var(--soft2)"></div>' + ln(22, 138, 70, 20, '<div style="text-align:center">1</div>', 'b8') + ln(110, 138, 540, 20, 'DeepSeek-R1 응답 하나', 'b5 m')],
    op: 'teacher를 QwQ-32B로, 응답을 16번 sampling',
    right: ['OpenThoughts3 샘플: 질문 1개 · 응답 16개', ln(22, 60, 660, 21, '<b>질문</b>: 같은 수학 문제', 'b5') + grid16 + ln(22, 276, 660, 18, '수학에서 16×(40.1)는 1×(41.7)보다 낮지만 규모를 키우기 쉬워 골랐습니다', 'b5 m')],
    foot: foot(paper('OpenThoughts: Data Recipes for Reasoning Models', 2025, '2506.04178') + ' Abstract · §1 · §4.4 · Table 42 · Fig. 3. 16×·1× 값은 Table 42의 8개 벤치마크 평균.') });
}
{
  const q = flowC(0, 0, 360, [['① 질문 출처', '기존 · 생성 데이터셋'], ['② 출처 혼합', '상위 출처만'], ['③ 질문 필터', 'fastText · LLM']], 104);
  const a = flowC(0, 0, 360, [['④ 중복 제거 · 다중 sampling', '질문당 16개', 1], ['⑤ 답 필터', '거르지 않음 (다음 장)', 'skip'], ['⑥ teacher 선택', 'QwQ-32B', 1]], 104);
  const bars = vbars([['Phi-4-reasoning-plus', 30.6, 'var(--soft2)', '30.6'], ['DeepSeek-R1', 41.6, 'var(--soft2)', '41.6'], ['QwQ-32B', 44.2, NEW, '44.2', 'g']], 20, 11, 40, 260, 180, 300);
  slides.push({ part: 'p3', sub: 'OpenThoughts: 구축', short: 'OT 구축', ax: [4],
    title: '감에 기대던 설계를 6단계 통제 실험으로 정하자\n**teacher만 바꿔도 2.6점** 차이가 났습니다',
    cues: [],
    foot: foot(paper('OpenThoughts: Data Recipes for Reasoning Models', 2025, '2506.04178') + ' §3 · §4.6 Table 8 · ' + ref('OpenThoughts3-1.2M 데이터셋 카드', 'https://huggingface.co/datasets/open-thoughts/OpenThoughts3-1.2M') + '. 2.6 = 44.2 − 41.6. 세로축은 20에서 자름.'),
    body: cardS({ x: 120, y: 352, w: 860, h: 588, d: .2, head: '단계마다 실험으로 하나씩 고정' },
      sv(30, 84, 380, 340, T(0, 0, '질문 쪽', { a: 'start', z: 19, b: 800, c: 'mute' }) + '<g transform="translate(0,16)">' + q + '</g>')
      + sv(450, 84, 380, 340, T(0, 0, '응답 쪽', { a: 'start', z: 19, b: 800, c: 'mute' }) + '<g transform="translate(0,16)">' + a + '</g>')
      + inner(30, 440, 800, 19, '<b>OpenThoughts3-1.2M</b>: 수학 850K · 코드 250K · 과학 100K', 'b5') + inner(30, 490, 800, 18, '실험 1,000회 이상, 실험마다 Qwen2.5-7B-Instruct에 31,600개 SFT', 'b5 m'))
      + cardS({ x: 1000, y: 352, w: 800, h: 588, d: .35, cls: 'gl', head: '④ 통제 비교: 같은 7B · 31.6K, 수학 teacher만 다름' }, inner(40, 84, 720, 18, '8개 벤치마크 평균. Math Avg는 71.6(QwQ) 대 64.8(R1)', 'b5 m') + sv(40, 120, 720, 360, bars)
        + inner(40, 480, 720, 18, '샘플링 하이퍼파라미터는 teacher 사이에 같습니다', 'b5 m')) });
}
{
  const bars = vbars([['GPT 검증', 40.0, 'var(--soft2)', '40.0'], ['다수결', 41.0, 'var(--soft2)', '41.0'], ['무작위', 41.6, NEW, '41.6', 'g']], 38, 48, 40, 300, 200, 250);
  slides.push({ part: 'p3', sub: 'OpenThoughts: 통념 반례', short: 'OT 반례',
    title: '통념: 정답 검증한 trace만 SFT → OpenThoughts:\n7B에서 **무작위 선별이 GPT 검증보다 1.6점** 높습니다',
    cues: [],
    foot: foot(paper('OpenThoughts: Data Recipes for Reasoning Models', 2025, '2506.04178') + ' §4.5 Table 7 · Table 45 · Table 15 · §6. 1.6 = 41.6 − 40.0. 세로축은 38에서 자름.'),
    body: cardS({ x: 120, y: 352, w: 1000, h: 400, d: .2, cls: 'gl', head: '④ 통제 비교: 같은 31.6K로 줄이는 방법만 다름' }, sv(40, 70, 920, 300, bars))
      + cardS({ x: 1140, y: 352, w: 660, h: 400, d: .35, head: '조건과 단서' }, inner(36, 84, 588, 19, '<b>모델</b>: Qwen2.5-7B-Instruct SFT', 'b5') + inner(36, 126, 588, 19, '<b>데이터</b>: 수학 응답 63.2K를 방법마다 31.6K로 줄임', 'b5')
        + inner(36, 196, 588, 19, '필터 없음(41.9)은 63.2K를 다 써 compute가 맞지 않습니다', 'b5 m') + inner(36, 260, 588, 19, '원 OpenThinker 비교에서 검증은 7B에서 해롭고(41.9 대 45.0) 32B에서 이로웠습니다(64.5 대 62.1)', 'b5 m'))
      + tail5(768, 172, 'RL용 데이터와 단계적 SFT · curriculum은 탐색하지 않았고, 도메인을 섞으면 도메인 간 전이 이득이 사라지는 경우가 있습니다',
        '7B 규모 SFT에서는 정답 검증으로 데이터를 줄이기보다 질문 원천 · 필터 · teacher 선택에 예산을 씁니다') });
}
/* Nemotron-Math */
{
  const M = ['high', 'medium', 'low'];
  const grid = M.map((m, i) => ln(22, 128 + i * 62, 140, 20, m, 'b8') + ['TIR 없음', 'TIR 있음'].map((t, j) => '<div class="abs" style="left:' + (170 + j * 240) + 'px;top:' + (116 + i * 62) + 'px;width:224px;height:52px;border-radius:8px;background:var(--gs);border:2px solid var(--g)"></div>'
    + ln(170 + j * 240, 128 + i * 62, 224, 20, '<div style="text-align:center">' + t + ' · 8개</div>', 'b7 g')).join('')).join('');
  chg({ part: 'p3', sub: 'Nemotron-Math: 변화', short: 'NM 변화', ax: [4, 0],
    title: 'Nemotron-Math는 한 문제를\n**추론 모드 3개 × TIR 유무로** 풀게 했습니다',
    why: '기존 수학 추론 데이터는 단일 모드 추론 모델이 만들어 풀이 스타일이 균일하고 추론 깊이 · 도구 사용의 변화가 적으며, 경시형 문제에 몰려 수학 영역이 좁습니다',
    key: '한 teacher의 추론 모드와 TIR 유무를 나눈 다중 모드 trace의 다양성, 그리고 문제 분포의 폭이 품질을 정합니다',
    head: '같은 AoPS 문제에서 추론 모드와 도구 사용을 나누면?',
    left: ['OpenMathReasoning: 같은 문제의 R1 trace', ln(22, 60, 640, 21, '<b>문제</b>: AoPS 경시 문제', 'b5') + ln(22, 116, 640, 21, 'DeepSeek-R1 계열이 한 가지 방식으로 풂', 'b5') + ln(22, 172, 640, 21, '추론 길이와 코드 사용을 나누지 않음', 'b5 m')],
    op: '추론 모드 3개 × TIR 유무(teacher gpt-oss-120b)', metric: 'AIME25, 같은 30B에 SFT', B: [59.38, '59.38'], A: [77.08, '77.08'], keep: '같은 AoPS 50K 문제 · 264K개, Qwen3-30B-A3B',
    right: ['Nemotron-Math 샘플: 문제 1개 · 풀이 48개', ln(22, 54, 660, 20, '<b>문제</b>: AoPS 또는 StackExchange-Math', 'b5') + ln(170, 90, 460, 18, '<b>추론 모드 × 도구</b>', 'b7 m') + grid],
    foot: foot(paper('Nemotron-Math: Efficient Long-Context Distillation of Mathematical Reasoning from Multi-Mode Supervision', 2025, '2512.15489') + ' §1 · §4 · ' + ref('Nemotron-Math-v2 데이터셋 카드', 'https://huggingface.co/datasets/nvidia/Nemotron-Math-v2') + '. 48&nbsp;=&nbsp;6&nbsp;×&nbsp;8. 막대는 §4 Table 3(high 모드 · TIR 없음, pass@1)이고 0에서 시작.') });
}
{
  const bars = hbar(0, 0, 230, 480, 'OpenMathReasoning', 59.38 / 85, '59.38', 'var(--soft2)') + hbar(0, 62, 230, 480, 'Nemotron-Math', 77.08 / 85, '77.08', NEW, 1);
  slides.push({ part: 'p3', sub: 'Nemotron-Math: 구축', short: 'NM 구축', ax: [4, 0],
    title: 'trace가 균일해 추론 모드 3개 × TIR로 나누자\n같은 문제에서 **AIME25가 17.7점** 올랐습니다',
    cues: [],
    foot: foot(paper('Nemotron-Math', 2025, '2512.15489') + ' §4 Table 3 · §4.1 Table 4 · §4.2 · ' + ref('Nemotron-Math-v2 데이터셋 카드', 'https://huggingface.co/datasets/nvidia/Nemotron-Math-v2') + '. 17.7 = 77.08 − 59.38. 공개 7,085,839 = 세 모드 합. 막대는 0부터 그림.'),
    body: flowCard([['증명 · 객관식 · yes/no와 benchmark 겹침 제거', 'LLM 분류기'], ['low 모드 pass rate 0.8 초과 제거', '너무 쉬운 문제'], ['포럼 답 교정', 'high 16개와 모두 불일치면 다수결로', 1], ['LLM judge로 오답 풀이 제거', '문제 347K · 공개 trace 7.09M']])
      + proof(800, '④ 통제 비교: 같은 30B, 같은 AoPS 50K · 264K개, 데이터만 다름', inner(40, 84, 920, 18, 'Qwen3-30B-A3B SFT, high 모드 · TIR 없음, AIME25 pass@1', 'b5 m') + sv(40, 124, 920, 110, bars)
        + inner(40, 250, 920, 18, 'AIME24는 81.04 대 71.04입니다. OMR 쪽은 원본이 아니라 DeepSeek-R1-0528로 다시 만든 판본입니다', 'b5 m'))
      + tail5(768, 172, '별도 한계 절은 없습니다. 길이 버킷 학습의 마지막 단계에 high 모드만 쓰면 모델이 일률적으로 긴 추론으로 무너지고, 버킷 학습은 약간의 정확도 손실을 낳습니다. StackExchange-Math를 섞은 효과는 HLE-Math +0.08~2.13점으로 작습니다',
        '한 teacher에서도 추론 모드와 도구 사용을 나눠 trace를 만들고, 긴 context 학습의 마지막 단계에도 짧은 모드를 섞습니다') });
}

/* ---------- PART 4 RLVR 갈래 ---------- */
mapSlide(PMAPCFG, 'p4', 4, 'RLVR 갈래는 답 검증 · 오염 · 난도를 거친 뒤\n**policy rollout으로 다시 거르고 합성**합니다', 'RLVR 지도');
/* Big-Math */
chg({ part: 'p4', sub: 'Big-Math: 변화', short: 'BM 변화', ax: [1],
  title: 'Big-Math는 객관식 문제를\n**답 하나를 쓰는 문제로** 바꿨습니다',
  why: '공개 데이터는 사람이 썼지만 적거나, 크지만 품질을 모릅니다. 원본 643,374개 중 객관식이 117,018개, 증명이 40,509개이고, NuminaMath에는 중복과 불완전 풀이가 많습니다',
  key: 'RL용 문제는 유일하게 검증되는 답, open-ended, closed-form 답이라는 세 조건을 만족해야 합니다',
  head: '보기를 지우고 답을 직접 쓰게 하면?',
  left: ['공개 데이터의 객관식 문제', ln(22, 60, 640, 21, '다음 중 ' + tex(String.raw`2x + 3 = 9`) + '의 해는?', 'b5 nw') + ln(22, 116, 640, 21, '(A) 2 &nbsp; (B) 3 &nbsp; (C) 4 &nbsp; (D) 6', 'b5')
    + ln(22, 190, 640, 21, '답 "B"는 찍어도 25% 확률로 맞음', 'b8 am')],
  op: '보기를 지우고 open-ended로 재구성',
  right: ['Big-Math-Reformulated 샘플', ln(22, 60, 660, 21, tex(String.raw`2x + 3 = 9`) + '를 만족하는 ' + tex(String.raw`x`) + '의 값을 구하시오.', 'b5 nw') + ln(22, 116, 660, 21, '답: ' + tex(String.raw`3`), 'b5 nw')
    + ln(22, 190, 660, 21, '답이 하나로 정해져 규칙으로 채점됨', 'b8 g')],
  foot: foot(paper('Big-Math: A Large-Scale, High-Quality Math Dataset for Reinforcement Learning in Language Models', 2025, '2502.17387') + ' §1 · Table 1 · Table 2. 문제는 설명용 예시. 25% = 보기 4개 중 1개.') });
{
  const C = [['① 유일하게 검증되는 답', '해를 모두 구하시오 → 제외'], ['② open-ended', '(A)~(D) 중 고르시오 → 재구성'], ['③ closed-form 답', '…임을 증명하시오 → 제외']];
  const cond = C.map((c, i) => inner(30, 84 + i * 76, 600, 20, c[0], 'b8') + inner(30, 114 + i * 76, 600, 18, c[1], 'b5 m')).join('')
    + '<div class="abs" style="left:30px;right:30px;top:316px;border-top:1.5px solid var(--line)"></div>' + inner(30, 330, 600, 19, '<b class="g">251,122</b>문제 · 그중 재구성 47,010', 'b5');
  const Q = [['가장 쉬움', 71926], ['2', 30533], ['3', 25763], ['4', 31249], ['가장 어려움', 91647]];
  const qb = vbars(Q.map((q, i) => [q[0], q[1], i >= 3 ? NEW : 'var(--soft2)', n0(q[1]), i >= 3 ? 'g' : '']), 0, .0019, 30, 166, 120, 200);
  slides.push({ part: 'p4', sub: 'Big-Math: 구축', short: 'BM 구축', ax: [1],
    title: '품질 모를 데이터를 RL용 세 조건으로 거르자\n어려운 두 분위만 **12만 개 넘게** 남았습니다',
    cues: [],
    foot: foot(paper('Big-Math', 2025, '2502.17387') + ' §2.2.2 · §3.1 · §4. 분위는 Llama-3.1-8B 64회 rollout의 풀이율 기준. 122,896 = 31,249 + 91,647. 막대는 0부터 그림.'),
    body: cardS({ x: 120, y: 352, w: 660, h: 400, d: .2, head: 'RL용 세 조건으로 거르기' }, cond)
      + proof(800, '④ 통제 비교 없음: 모델 학습 실험이 없어 난도 분포로 대신함', sv(40, 70, 920, 280, qb)
        + inner(40, 330, 920, 18, '원문은 이 122,896개가 다음으로 큰 RL용 세트의 10배라고 적습니다', 'b5 m'))
      + tail5(768, 172, '필터가 지나치게 엄격하고, 단순 문자열 일치로 답을 뽑을 수 있는 데이터만 남겼습니다. 풀이율 필터는 답이 맞음을 보장하지 않고, 오염 제거는 MATH · Omni-MATH 테스트셋 대상 문자열 일치뿐입니다',
        'Big-Math를 RL에 쓸 때는 학습할 모델에 맞는 난도 분위를 고르고, 평가 벤치마크와의 오염은 다시 검사합니다') });
}
/* DAPO-Math-17K: 유도 장 */
{
  const rows = [[tex(String.raw`\text{문제: } x^2 - 3x + 1 = 0 \text{의 큰 근은?}\qquad \text{답 } \frac{3+\sqrt{5}}{2}`), 0, 110],
    [tex(String.raw`\text{문제': 큰 근을 } \class{g}{\frac{a+\sqrt{b}}{c}} \text{ 꼴로 쓸 때 } \class{g}{a+b+c} \text{는?}`), 1, 110],
    [tex(String.raw`a + b + c = 3 + 5 + 2 = \boxed{10}\qquad (\text{정수 일치만 보면 됨})`), 2, 110]];
  let y = 84, h = '';
  rows.forEach((r) => { const nx = rows.map((q) => q[1]).filter((b) => b > r[1]); h += Hs(r[1], inner(44, y, 1580, 30, KT(r[0]), 'b5 nw')) + (nx.length ? Hs(Math.min.apply(null, nx), veil(24, y - 8, 1620, r[2] - 4)) : ''); y += r[2]; });
  slides.push({ part: 'p4', sub: 'DAPO-Math-17K: 변화', short: 'DAPO 변화', steps: 2, ax: [1],
    title: 'DAPO-Math-17K는 답이 (a+√b)/c이면\n**a+b+c를 묻도록** 문제를 고쳤습니다',
    cues: [],
    foot: foot(paper('DAPO: An Open-Source LLM Reinforcement Learning System at Scale', 2025, '2503.14476') + ' §3.5. 문제는 설명용 예시.'),
    body: beats('수학 데이터의 답은 식 · 공식 · 숫자처럼 형식이 제각각이라 이를 모두 파싱하는 규칙을 만들기 어렵습니다(4장의 표기 예시)',
      '답을 정수로 바꾸면 규칙만으로 정확한 보상을 주고 수식 파서의 오류를 줄일 수 있습니다')
      + cardS({ x: 120, y: 508, w: 1680, h: 432, d: .2, cls: 'gl', head: '수식 답을 정수 답으로 바꾸면?' }, h) });
}
{
  const bars = hbar(0, 0, 230, 440, '논문의 prompt', 17000 / 1791700, '약 17K', NEW, 1) + hbar(0, 62, 230, 440, 'HF 공개본 행 수', 1, '1,791,700', 'var(--soft2)');
  slides.push({ part: 'p4', sub: 'DAPO-Math-17K: 구축', short: 'DAPO 구축', ax: [1],
    title: '답 형식이 제각각이라 답을 정수로 바꾸자\n32B가 **AIME24 50점**을 냈습니다',
    cues: [],
    foot: foot(paper('DAPO', 2025, '2503.14476') + ' §3.5 · §4.2 Table 1 · §4.3 · Appendix A · DeepMath-103K Fig. 1a · 6 · 10 · ' + ref('DAPO-Math-17k HF 페이지', 'https://huggingface.co/datasets/BytedTsinghua-SIA/DAPO-Math-17k') + '(모델 수는 페이지 표시 기준).'),
    body: flowCard([['웹 · 대회 공식 페이지 수집', '수작업 주석'], ['LLM으로 문제 문장 수정', '답이 정수가 되도록', 1], ['prompt · 정수 답 쌍 17K', 'HF에서 175개 모델이 학습에 사용']])
      + proof(800, '④ 통제 비교 없음: ablation은 알고리즘 기법만 바꿈', inner(40, 84, 920, 19, 'Qwen2.5-32B base를 DAPO로 RL하면 AIME 2024 avg@32 <b class="g">50점</b>, DeepSeek-R1-Zero-Qwen-32B(47점)의 절반 step입니다', 'b5')
        + inner(40, 176, 920, 18, 'HF 공개본은 17K를 반복 저장했습니다', 'b5 m') + sv(40, 210, 920, 110, bars))
      + tail5(768, 172, '원문에 한계 절은 없고, 학습셋 보상이 검증 정확도와 거의 상관없어 과적합을 보이며 문장 변환의 실패율은 보고하지 않습니다. 뒤에 DeepMath는 DAPO-17K를 포함한 기존 RL 세트에 쉬운 문제가 많고 MATH500과 겹치며 원천이 중복된다고 쟀습니다',
        'HF 공개본은 중복을 지운 뒤 쓰고, 정수로 바꾼 문장이 원래 문제와 같은 답을 묻는지 표본으로 확인합니다') });
}
/* DeepMath-103K */
{
  const fld = (y, k, v, b, on) => Hs(b, ln(22, y, 190, 20, k, 'b7 m') + ln(210, y, 470, 20, v, on ? 'b7 g' : 'b5'));
  chg({ part: 'p4', sub: 'DeepMath-103K: 변화', short: 'DM 변화', ax: [2, 3], steps: 4,
    title: 'DeepMath-103K는 오염을 거르고\n쉬운 문제를 뺀 뒤 **R1 풀이 3개를** 붙였습니다',
    why: '기존 세트는 난도가 부족하고 벤치마크와 겹치며, 같은 원천을 다시 섞어 서로 겹칩니다. DeepMath의 원재료 풀에도 AIME24 · AMC23 문제의 90%, MATH500의 76.6%가 들어 있었습니다',
    key: '높은 난도, 엄격한 오염 제거, 검증 가능한 답을 대규모로 함께 갖추고 Math StackExchange 같은 새 원천으로 다양성을 넣어야 일반화가 생깁니다',
    head: 'RL prompt 한 건에 오염·난도·풀이 정보를 더하면?',
    left: ['앞 세대 RL prompt (DAPO-Math-17K 등)', ln(22, 60, 640, 21, '<b>문제</b>: 공개 데이터의 수학 문제', 'b5') + ln(22, 116, 640, 21, '<b>답</b>: 검증 가능한 최종 답', 'b5') + ln(22, 190, 640, 21, '쉬운 문제가 많고 benchmark와 겹칠 위험', 'b8 am')],
    op: '오염 · 난도 · 풀이를 차례로 더함',
    right: ['DeepMath-103K 샘플', ln(22, 60, 660, 21, '<b>문제</b> · <b>답</b>', 'b5') + fld(120, '오염 검사', '여러 benchmark와 대조해 통과', 2, 1) + fld(190, '난도', '5~9 중심만 남김', 3, 1) + fld(260, 'R1 풀이', '3개 동봉 → SFT에도 사용', 4, 1)],
    foot: foot(paper('DeepMath-103K: A Large-Scale, Challenging, Decontaminated, and Verifiable Mathematical Dataset for Advancing Reasoning', 2025, '2504.11456') + ' §1 · §2 Fig. 3 · §4.3.') });
}
{
  const bars = hbar(0, 0, 290, 400, 'Qwen2.5-7B (학습 전)', 7.7 / 22, '7.7', 'var(--soft2)') + hbar(0, 56, 290, 400, 'SimpleRL-Zoo', 15.6 / 22, '15.6', 'var(--soft2)') + hbar(0, 112, 290, 400, 'Open-Reasoner-Zero', 15.6 / 22, '15.6', 'var(--soft2)') + hbar(0, 168, 290, 400, 'DeepMath-Zero', 20.4 / 22, '20.4', NEW, 1);
  slides.push({ part: 'p4', sub: 'DeepMath-103K: 구축', short: 'DM 구축', ax: [2, 3],
    title: '쉽고 오염된 기존 세트를 난도 5~9로 거르자\n같은 7B base에서 **AIME24 20.4**를 냈습니다',
    cues: [cue('같은 시기', 'Skywork-OR1·AceReason·Polaris도 난도 필터를 핵심 단계로 넣었습니다')],
    foot: foot(paper('DeepMath-103K', 2025, '2504.11456') + ' §3 · §4.1 Table 3 · Appendix E. 풀이 약 309K = 103K × 3. 막대는 0부터 그림.'),
    body: flowCard([['원천 수집', 'Math StackExchange 등 공개 수학 문제'], ['benchmark 오염 제거', 'embedding 검색 + LLM judge', 1], ['난도 라벨링', '고난도(5~9 중심)만 남김', 1], ['답 검증 → 103K 문제', '문제마다 R1 풀이 3개, 약 309K']])
      + proof(800, '④ 통제 비교 없음: 같은 base, 다른 레시피의 Zero RL 모델', inner(40, 84, 920, 18, 'Qwen2.5-7B에서 RL한 모델들, 같은 평가 설정의 AIME24', 'b5 m') + sv(40, 120, 920, 210, bars)
        + inner(40, 334, 920, 18, '알고리즘 · step · 데이터가 모두 다르고, 다른 공개 RL 세트로 바꿔 학습한 실험은 없습니다', 'b5 m'))
      + tail5(768, 172, '난도 평가가 LLM에 기대어 편향될 수 있고, 찍어서 맞힐 수 있는 판단형 · 객관식 문제가 남아 있습니다. 구축에 GPT-4o API 13만 8천 달러와 H20 127,000 GPU 시간이 들었습니다',
        '공개 RL 세트를 고를 때는 난도와 벤치마크 오염을 직접 재 보고, 찍을 수 있는 문제는 다시 거릅니다') });
}
/* Skywork-OR1 */
{
  const ST = [['1.5B 학생', '16', '제외', 0], ['7B 학생', '9', '사용', 1], ['32B 학생', '0', '제외', 0]];
  chg({ part: 'p4', sub: 'Skywork-OR1: 변화', short: 'SK 변화', ax: [2],
    title: 'Skywork-OR1은 고정 혼합 대신\n**학생 크기별 점수로** 문제를 골랐습니다',
    why: '품질 평가 없이 쓰던 "성공한" 데이터가 큰 모델에서 무너집니다. DeepScaleR 혼합으로 32B를 RL하면 300 step 뒤 급락해 학습 전 정확도로 돌아갔고, NuminaMath-1.5에는 불완전한 문제가 많았습니다',
    key: '난도는 학습할 모델 기준으로 재야 하고, 엄격한 필터와 품질 관리가 학습을 크게 가속합니다',
    head: '난도를 문제 고유 값이 아니라 학생별 값으로 적으면?',
    left: ['DeepScaleR 혼합의 문제', ln(22, 60, 640, 21, '<b>문제</b> · <b>답</b>: AIME · AMC · Omni-MATH · STILL', 'b5') + ln(22, 116, 640, 21, '작은 모델에서 잘 통한 고정 세트', 'b5') + ln(22, 190, 640, 21, '1.5B에게도 32B에게도 같은 문제', 'b8 am')],
    op: '학생별 16회 rollout 점수로 0/16 · 16/16 제외', op2: '값이 클수록 그 학생에게 어려움(16 = 전부 오답)',
    right: ['Skywork-OR1-RL-Data 샘플', ln(22, 60, 660, 21, '<b>문제</b> · <b>답</b>', 'b5')
      + ST.map((s, i) => ln(22, 124 + i * 70, 200, 21, s[0], 'b7') + '<div class="abs" style="left:230px;top:' + (116 + i * 70) + 'px;width:120px;height:52px;border-radius:8px;background:' + (s[3] ? 'var(--gs)' : 'var(--soft)') + ';border:2px solid ' + (s[3] ? 'var(--g)' : 'var(--soft2)') + '"></div>'
        + ln(230, 126 + i * 70, 120, 22, '<div style="text-align:center">' + s[1] + '</div>', s[3] ? 'b8 g' : 'b8 m') + ln(380, 124 + i * 70, 280, 21, s[2], s[3] ? 'b8 g' : 'b7 am')).join('')],
    foot: foot(paper('Skywork Open Reasoner 1 Technical Report', 2025, '2505.22312') + ' §1 · §3.2.1 · §6 · ' + ref('Skywork-OR1-RL-Data 카드', 'https://huggingface.co/datasets/Skywork/Skywork-OR1-RL-Data') + '. 점수 값은 설명용 예시. 학생은 DeepSeek-R1-Distill-Qwen 1.5B/7B/32B(카드).') });
}
{
  const X = (st) => (st / 900 * 690).toFixed(1), Y = (v) => ((0.72 - v) / 0.075 * 200).toFixed(1);
  const pl = (pts, c) => '<polyline points="' + pts.map((p) => X(p[0]) + ',' + Y(p[1])).join(' ') + '" style="fill:none;stroke:' + c + ';stroke-width:3.5"/>';
  const ds = [[0, .675], [100, .676], [200, .686], [300, .697], [400, .681], [500, .686], [560, .680], [600, .671], [640, .666], [700, .680], [760, .682]];
  const sk = [[0, .650], [100, .680], [200, .700], [300, .702], [420, .716], [500, .712], [600, .706], [700, .705], [800, .709], [900, .708]];
  const ch = [.65, .67, .69, .71].map((v) => L(0, Y(v), 690, Y(v)) + T(-10, +Y(v) + 6, v.toFixed(2), { a: 'end', z: 16, b: 500, c: 'mute' })).join('')
    + [0, 300, 600, 900].map((s) => T(X(s), 228, String(s), { z: 16, b: 500, c: 'mute' })).join('') + T(345, 256, 'RL step', { z: 16, b: 600, c: 'mute' })
    + pl(ds, 'var(--amber)') + pl(sk, NEW) + T(700, +Y(.682) + 6, 'DeepScaleR', { a: 'start', z: 18, b: 800, c: 'amber' }) + T(700, +Y(.708) + 6, 'Skywork', { a: 'start', z: 18, b: 800, c: 'g' });
  slides.push({ part: 'p4', sub: 'Skywork-OR1: 구축', short: 'SK 구축', ax: [2],
    title: '32B에서 무너진 혼합을 학생별 난도로 거르자\n같은 32B에서 **300 step 뒤 급락이 없었습니다**',
    cues: [cue('이후 영향', 'Nemotron 3 Nano의 RLVR 수학 환경에서 더 큰 원천(104K)입니다')],
    foot: foot(paper('Skywork Open Reasoner 1 Technical Report', 2025, '2505.22312') + ' §3.2.1 Fig. 4 왼쪽 · §6.2 · §6.3 · §7.1. 곡선은 그림에서 읽은 근삿값(AIME24 avg@8).'),
    body: flowCard([['원천 수집', 'NuminaMath-1.5 하위셋 · DeepScaleR · Omni-MATH 등'], ['중복 제거 · AIME24/25 오염 제거', '수학 약 105K · 코드 약 14K'], ['학생별 rollout으로 0/N · N/N 제외', '7B 수학 기준 21.4% · 32.4% 빼고 46.2% 남음', 1], ['사람 · LLM 검수', '불완전 · 형식이 깨진 문제 제거']])
      + proof(800, '④ 통제 비교: 같은 초기 32B · 같은 하이퍼파라미터, 혼합만 다름', sv(80, 96, 820, 260, ch)
        + inner(40, 368, 900, 18, '원천 · 크기 · 필터가 한꺼번에 달라 요인이 분리되지 않습니다', 'b5 m'))
      + tail5(768, 172, '불완전 · 무효 문제도 난도 추정을 통과합니다(비슷한 예를 학습했거나 답을 찍기 쉬움). Math-Verify는 다중 답 문제에서 틀린 판정을 낼 수 있습니다',
        '난도 필터는 학습할 모델로 직접 rollout해 다시 돌리고, 통과한 문제도 사람 · LLM 검수로 불완전 문제를 거릅니다') });
}
/* PromptCoT 2.0 */
chg({ part: 'p4', sub: 'PromptCoT 2.0: 변화', short: 'PC 변화', ax: [0], steps: 3,
  title: 'PromptCoT 2.0은 손으로 짠 prompt 대신\n**EM으로 다듬은 rationale로** 문제를 합성합니다',
  why: '사람이 큐레이션한 데이터는 비싸고 제한적이며, 기존 합성 코퍼스는 너무 쉽거나 좁습니다. Qwen2.5-72B-Instruct 정답률이 OMR 28.9, OpenThoughts3 21.3, PromptCoT 1.0 24.7%입니다',
  key: 'EM으로 반복 개선한 rationale이 문제 구성을 이끌면 기존 코퍼스보다 어렵고 다양한 문제가 나옵니다',
  head: '손으로 짠 prompt 대신 학습한 rationale로 문제를 만들면?',
  left: ['PromptCoT 1.0 샘플: 합성 문제', ln(22, 60, 640, 21, '<b>개념 → rationale → 문제</b>', 'b5') + ln(22, 116, 640, 21, '생성 prompt를 사람이 설계 · 수학에 한정', 'b5') + ln(22, 190, 640, 21, '72B 정답률 24.7%: 아직 쉬운 편', 'b8 am')],
  op: 'rationale 모델과 문제 모델을 EM으로 번갈아 학습',
  right: ['PromptCoT 2.0 샘플: 합성 문제', ln(22, 60, 660, 20, '<b>개념</b> ' + tex(String.raw`c`) + ': 산술-기하 평균, 정수 조건', 'b5 nw')
    + Hs(3, ln(22, 120, 660, 20, '<b>rationale</b> ' + tex(String.raw`z`) + ': 두 개념을 엮어 정수 답이 나오도록 조건을 설계', 'b5 nw')
      + ln(22, 200, 660, 20, '<b>문제</b> ' + tex(String.raw`x`) + ': 양의 정수 a, b가 a + b = 12를 만족할 때 ab의 최댓값은?', 'b8 g nw') + ln(22, 270, 660, 18, '72B 정답률 18.5%', 'b5 m'))],
  foot: foot(paper('PromptCoT 2.0: Scaling Prompt Synthesis for Large Language Model Reasoning', 2025, '2509.19894') + ' Abstract · §1 · §5.9 Table 5. 정답률은 1,000개 표본, 낮을수록 어려움. 개념 · rationale · 문제는 설명용 예시.') });
{
  const loop = B(0, 30, 280, 100, NEW, 'var(--gs)', 10) + T(140, 70, 'E-step', { z: 20, b: 800, c: 'g' }) + T(140, 102, 'rationale 모델', { z: 19, b: 600 })
    + B(360, 30, 240, 100, 'var(--soft2)', 'var(--soft)', 10) + T(480, 70, 'M-step', { z: 20, b: 800 }) + T(480, 102, 'prompt 모델', { z: 19, b: 600 })
    + AR(280, 60, 360, 60, NEW, 3) + AR(360, 110, 280, 110, 'var(--mute)', 3) + T(320, 48, '고른 z', { z: 18, b: 700, c: 'g' }) + T(320, 146, '더 나은 x', { z: 18, b: 700, c: 'mute' });
  const rows = [['데이터 (30B self-play)', 'AIME24', 'AIME25'], ['OpenMathReasoning', '87.9', '86.1'], ['OpenThoughts3', '85.7', '84.7'], ['PromptCoT 1.0', '86.8', '87.4'], ['PromptCoT 2.0', '92.1', '89.8']];
  const tb = rows.map((r, i) => r.map((c, j) => T([0, 250, 360][j], 22 + i * 36, c, { a: 'start', z: i ? 19 : 17, b: i === 0 ? 700 : (i === 4 ? 800 : 600), c: i === 0 ? 'mute' : (i === 4 ? 'g' : 'ink') })).join('')).join('');
  slides.push({ part: 'p4', sub: 'PromptCoT 2.0: 구축', short: 'PC 구축', ax: [0],
    title: '합성 문제가 쉬워 rationale을 EM으로 다듬자\nEM을 빼면 **AIME24가 3.3점** 떨어졌습니다',
    cues: [],
    foot: foot(paper('PromptCoT 2.0', 2025, '2509.19894') + ' §3 · §5.4.2 · §5.5 Table 2 · §5.6 Table 4 · §6. 3.3 = 73.1 − 69.8. SFT 코퍼스 4,766,890 = 수학 3,578,385 + 코드 1,188,505.'),
    body: cardS({ x: 120, y: 352, w: 660, h: 400, d: .2, head: 'EM loop' }, sv(30, 84, 600, 160, loop)
        + inner(30, 250, 600, 26, KT(tex(String.raw`\text{E: } z^{*} = \arg\max_{z \in \{z_1, \dots, z_8\}} \log p(x, z \mid c)`)), 'b5 nw')
        + inner(30, 320, 600, 26, KT(tex(String.raw`\text{M: } p_\theta(x \mid c, z^{*}) \text{ 학습}`)), 'b5 nw'))
      + proof(800, '④ 통제 비교: EM 제거와 데이터 교체', inner(40, 80, 420, 19, '<b>7B SFT ablation</b>', 'b5') + inner(40, 120, 420, 19, '전체 73.1 · 65.6', 'b5') + inner(40, 156, 420, 19, 'EM 제거 <b class="am">69.8 · 59.0</b>', 'b5') + inner(40, 192, 420, 18, '(AIME24 · AIME25, 데이터 크기는 원문에 없음)', 'b5 m')
        + sv(470, 76, 480, 190, tb) + inner(40, 290, 920, 18, 'self-play는 비교 데이터를 비슷한 크기로 줄였고, 30B 수학 prompt 8,137개 중 4,804개는 DeepScaleR 사람 문제입니다', 'b5 m'))
      + tail5(768, 172, '원문에 한계 절은 없습니다. 응답이 짧은 원인을 teacher로 돌리고, 사람 데이터가 효과 없는 이유를 이미 학습됐기 때문이라고 추정만 합니다. self-play 수학 라벨은 8개 생성의 다수결입니다',
        '합성 prompt를 쓸 때는 다수결 라벨의 오류를 표본으로 재고, 논문처럼 사람 문제와 섞어 씁니다') });
}
/* Composition-RL */
chg({ part: 'p4', sub: 'Composition-RL: 변화', short: 'CR 변화', ax: [2], steps: 3,
  title: 'Composition-RL은 앞 문제의 답을\n**다음 문제의 변수로** 이었습니다',
  why: '기존 방법은 pass rate 0 문제만 다룹니다. Qwen3-4B-Base를 MATH12K로 RL하면 pass rate 1 문제가 50 step 안에 50%를 넘고 약 75%에서 머물러, 유효 prompt가 약 3K로 줄어듭니다',
  key: '이미 쉬워진 문제를 순차 조합하면 다시 정보를 주는 문제가 되고, 그 효과는 prompt 수가 늘어난 것만으로 설명되지 않습니다',
  head: '이미 쉬워진 두 문제를 하나로 엮으면?',
  left: ['MATH의 두 문제 (각각 쉬움)', ln(22, 60, 640, 20, '<b>문제 1</b>: ' + tex(String.raw`|2n - 7| = 3`) + '을 만족하는 ' + tex(String.raw`n`) + '의 합은? → 7', 'b5 nw')
    + ln(22, 130, 640, 20, '<b>문제 2</b>: ' + tex(String.raw`2p + 1 = 11`) + '일 때 ' + tex(String.raw`p`) + '는? → 5', 'b5 nw') + ln(22, 200, 640, 20, '학습이 진행되면 둘 다 pass rate 1', 'b8 am')],
  op: '문제 1의 답 → X, 문제 2의 상수 1 → Y', metric: 'Overall, 같은 4B에 RL', B: [28.1, '28.1 (MATH12K)'], A: [30.3, '30.3 (조합 12K)'], keep: '같은 Qwen3-4B-Base · GRPO · update 수, prompt 12K',
  right: ['조합 prompt', ln(22, 60, 660, 20, '문제 1의 답을 ' + tex(String.raw`X`) + '라 하자.', 'b5 nw')
    + Hs(3, ln(22, 112, 660, 20, tex(String.raw`Y`) + '는 ' + tex(String.raw`X`) + '보다 6 작다.', 'b5 nw')
      + ln(22, 164, 660, 20, tex(String.raw`2p + \class{g}{Y} = 11`) + '일 때 ' + tex(String.raw`p`) + '는?', 'b5 nw')
      + ln(22, 236, 660, 20, '답 5. 문제 1을 먼저 풀어야 문제 2를 풂', 'b8 g'))],
  foot: foot(paper('Composition-RL: Compose Your Verifiable Prompts for Reinforcement Learning of Large Language Models', 2026, '2602.12036') + ' §1 · §4.2 Fig. 2 · §5.2. 약 3K = 12,000 × (1 − 0.75), 원문 계산. 문제 1과 연결 방식은 논문 예시, 문제 2는 설명용 예시. 막대는 §5.2 Table 1이고 0에서 시작.') });
{
  const bars = vbars([['MATH12K', 28.1, 'var(--soft2)', '28.1'], ['단순 이어 붙임 12K', 24.8, SUB, '24.8', 'amber'], ['조합 12K', 30.3, 'var(--soft2)', '30.3'], ['조합 199K', 31.4, NEW, '31.4', 'g']], 20, 17, 30, 230, 170, 230);
  slides.push({ part: 'p4', sub: 'Composition-RL: 구축', short: 'CR 구축', ax: [2],
    title: '통념: 병목은 어려운 문제 → Composition-RL:\n**75%가 너무 쉬워져** 조합하니 31.4로 올랐습니다',
    cues: [cue('같은 문제의식', '2026년 10월 MagicBeanStalk는 같은 문제를 policy 맞춤 합성으로 다룹니다(서로 인용하지 않음)')],
    foot: foot(paper('Composition-RL', 2026, '2602.12036') + ' §5.2 Table 1 · Table 3 · Limitation. MATH 학습셋은 MATH500을 뺀 약 12K. 세로축은 20에서 자름.'),
    body: flowCard([['MATH 학습셋 약 12K', '교차 도메인 변형은 물리 문제 + MATH 문제'], ['문제 쌍 고르기', 'q1 후보 20개에서 무작위'], ['답 → 변수로 순차 조합', 'LLM 자기 검증, 깊이를 키우는 curriculum 변형', 1], ['MATH-Composition-199K', 'Physics-MATH-Composition-141K']])
      + proof(800, '④ 통제 비교: 같은 4B · GRPO · 같은 gradient update 수', inner(40, 80, 920, 18, 'Qwen3-4B-Base, 수학 4개 + GPQA · MMLU-Pro의 Overall', 'b5 m') + sv(40, 110, 920, 270, bars))
      + tail5(768, 172, '근거가 깊이 3까지에 한정되고, 자동 판정에 의존해 사람 감사 없이 무효 prompt가 남을 수 있으며, 앞 문제가 숫자 답을 내야 합니다. dynamic sampling의 추가 rollout 비용은 보고하지 않았습니다',
        'RL 중 pass rate 1 비율을 추적하다 높아지면, 새 문제를 모으기 전에 기존 문제를 조합해 다시 어렵게 만듭니다') });
}

/* ---------- PART 5 정리 ---------- */
{
  const H = ['데이터', '연도', '깊게 판 축', '문제 출처', '규모'];
  const SF = [H, ['NuminaMath', '2024', '출처', '중국 K-12 · 경시 PDF, 합성', '859,608 문제'], ['s1', '2025', '규모', '16개 원천 후보 59,029', '1,000'], ['LIMO', '2025', '규모', 'LIMO-Pool 2,125', '800'],
    ['OpenMathReasoning', '2025', '출처 · trace', 'AoPS', '540K 문제, CoT 3.2M, TIR 1.7M'], ['OpenThoughts', '2025', 'trace', '공개 · 생성 질문', '1.2M'], ['Nemotron-Math', '2025', 'trace · 출처', 'AoPS 85K + StackExchange 262K', '7,085,839 trace']];
  slides.push({ part: 'p5', sub: '요약표 ① SFT', short: '요약 SFT', cues: [],
    title: 'SFT 갈래는 정선 1K에서\n**문제당 다중 trace 수백만 개로** 커졌습니다',
    body: table(120, 352, [320, 100, 230, 470, 520], SF, 76, 20, (i, j) => j === 2 && i > 0, .2) });
  const RL = [H, ['Big-Math', '2025', '검증', '공개 수학 데이터 재가공', '250K 이상, 재구성 47K'], ['DAPO-Math-17K', '2025', '검증', '웹 · 대회 공식 페이지', '17K prompt'], ['DeepMath-103K', '2025', '난도 · 오염', '공개 수학 문제', '103K, 문제당 R1 풀이 3개'],
    ['Skywork-OR1', '2025', '난도', '공개 수학 · 코드 문제', '수학 약 105K, 코드 약 14K'], ['PromptCoT 2.0', '2025', '출처 (합성)', '개념 → rationale → 문제', 'SFT 4,766,890 prompt'], ['Composition-RL', '2026', '난도', 'MATH 약 12K 조합', '199K · 141K']];
  slides.push({ part: 'p5', sub: '요약표 ② RLVR', short: '요약 RLVR', cues: [],
    title: 'RLVR 갈래는 답 형식에서 난도로,\n**다시 합성으로** 초점을 옮겼습니다',
    body: table(120, 352, [320, 100, 230, 470, 520], RL, 76, 20, (i, j) => j === 2 && i > 0, .2) });
}
{
  const R = [['OMEGA Math', 15000], ['AceReason-Math', 6598], ['ORZ Math', 2999], ['KlearReasoner MathSub', 2999], ['DAPO-Math', 2584]];
  const rb = R.map((r, i) => hbar(0, 20 + i * 76, 290, 380, r[0], r[1] / 15000, n0(r[1]), i === 0 ? NEW : 'var(--soft2)', i === 0)).join('');
  slides.push({ part: 'p5', sub: '2026년 12월 채택 ① Olmo 3', short: '채택 Olmo',
    title: 'Olmo 3 Think는 SFT에 OpenThoughts 3를,\nRL 수학에 **공개 세트 5개를** 섞어 씁니다',
    cues: [cue('혼합 비율', '수학과 다른 도메인을 섞는 비율은 Mixture deck에서 다룹니다')],
    foot: foot(ref('Dolci-Think-SFT-7B', 'https://huggingface.co/datasets/allenai/Dolci-Think-SFT-7B') + ' · ' + ref('Dolci-Think-RL-7B', 'https://huggingface.co/datasets/allenai/Dolci-Think-RL-7B') + ' 데이터셋 카드(Olmo 3, arXiv:2512.13961). OMEGA 몫 15,000 / 30,180 = 49.7%. SFT의 수학 비중은 미확인.'),
    body: cardS({ x: 120, y: 352, w: 640, h: 588, d: .2, head: 'SFT: 가장 큰 원천' }, stat(40, 110, 560, '941,166', 'OpenThoughts 3 prompt 수', true) + inner(40, 430, 560, 19, 'OpenThoughts 3 중 코드 prompt는 줄여서 넣음', 'b5 m'))
      + cardS({ x: 785, y: 352, w: 1015, h: 588, d: .4, cls: 'gl', head: 'RL: Math RLVR 혼합 30,180개' }, sv(40, 100, 940, 440, rb)) });
}
{
  const stk = (y, parts, tot) => { let x = 0; return parts.map((p) => { const w = 700 * p[1] / tot, s = '<rect x="' + x.toFixed(1) + '" y="' + y + '" width="' + (w - 3).toFixed(1) + '" height="50" rx="6" style="fill:' + p[2] + '"/>' + T(x, y + 84, p[0] + ' ' + p[3], { a: 'start', z: 19, b: 700, c: p[4] || 'ink' }); x += w; return s; }).join(''); };
  const nano = T(0, 20, 'RLVR 수학 환경 (약 121K)', { a: 'start', z: 19, b: 800, c: 'mute' }) + stk(36, [['DAPO', 17, 'var(--soft2)', '17K'], ['Skywork-OR1 수학', 104, NEW, '104K', 'g']], 121);
  const ultra = T(0, 20, 'Nemotron-SFT-Math-v4 (545,431)', { a: 'start', z: 19, b: 800, c: 'mute' }) + stk(36, [['CoT', 285516, NEW, '285,516', 'g'], ['TIR', 259915, 'var(--soft2)', '259,915']], 545431);
  slides.push({ part: 'p5', sub: '2026년 12월 채택 ② Nemotron 3', short: '채택 Nemotron',
    title: 'Nemotron 3는 자체 SFT trace에\n**DAPO와 Skywork-OR1 RLVR을** 더합니다',
    cues: [cue('비공개 모델', 'Qwen3 이후, DeepSeek, Kimi, GLM, MiniMax는 수학 데이터 구성을 공개하지 않았습니다')],
    foot: foot('Nano: ' + ref('NVIDIA Nemotron 3 Nano Technical Report', 'https://research.nvidia.com/labs/nemotron/files/NVIDIA-Nemotron-3-Nano-Technical-Report.pdf') + ' 3.1.2 · 3.2.1절, ' + ref('Nemotron-Math-v2 카드', 'https://huggingface.co/datasets/nvidia/Nemotron-Math-v2') + '. Ultra · 3.5 Lightning: ' + ref('Nemotron-SFT-Math-v4 카드', 'https://huggingface.co/datasets/nvidia/Nemotron-SFT-Math-v4') + '. 121K = 17K + 104K. Ultra의 RL 수학 prompt 구성은 미확인.'),
    body: cardS({ x: 120, y: 352, w: 825, h: 588, d: .2, cls: 'gl', head: 'Nemotron 3 Nano (2025-12)' }, inner(40, 96, 745, 20, '<b>SFT</b>: Nemotron-Math-v2 일부. Nano 2와 같은 전략에 응답을 GPT-OSS 120B로 갱신하고 TIR trace 추가', 'b5') + sv(40, 250, 745, 140, nano))
      + cardS({ x: 970, y: 352, w: 830, h: 588, d: .4, head: 'Nemotron 3 Ultra · 3.5 Lightning (2026)' }, inner(40, 96, 750, 20, '<b>SFT</b>: Nemotron-SFT-Math-v4 일부. 같은 계열 문제에 DeepSeek-V4-Pro trace', 'b5') + sv(40, 250, 750, 140, ultra)) });
}
/* 남은 문제 */
{
  const waffle = Array.from({ length: 59 }, (v, i) => { const x = (i % 15) * 44, y = Math.floor(i / 15) * 44, bad = i < 52; return B(x, y, 36, 36, bad ? SUB : NEW, bad ? 'var(--soft)' : 'var(--gs)', 5); }).join('')
    + B(0, 200, 24, 20, SUB, 'var(--soft)', 4) + T(34, 217, '잘못된 제거 52', { a: 'start', z: 19, b: 800, c: 'amber' }) + B(220, 200, 24, 20, NEW, 'var(--gs)', 4) + T(254, 217, '나머지 7 (맞는 제거 5 · 보류 2)', { a: 'start', z: 19, b: 700, c: 'g' });
  slides.push({ part: 'p5', sub: '남은 문제 ① 원천과 오염', short: '남은 문제: 오염',
    title: '공개 RLVR 세트는 같은 원천에서 누출을 나눠 갖고,\n오염 제거는 **멀쩡한 문제도 지웁니다**',
    cues: [],
    foot: foot(paper('RLVR Datasets and Where to Find Them', 2026, '2605.26971') + ' · ' + paper('What Should We Remove? Evaluating the Reliability and Costs of RLVR Data Decontamination', 2026, '2610.21229') + ' Table 2 · §7. 88% = 52 / 59, 원문이 모집단 비율이 아니라고 밝힌 표본 비율. DAPO++의 교체 수는 미확인.'),
    body: cardS({ x: 120, y: 352, w: 825, h: 588, d: .2, head: 'ATLAS: 원천 추적과 누출' }, stat(40, 100, 745, '36,148개', '14개 benchmark 대비 세트 전체에서 찾은 누출 인스턴스', true)
        + inner(40, 260, 745, 20, '<b>DAPO++</b>: 원래 DAPO의 누출 인스턴스를 StackExchange 원천 인스턴스로 교체한 세트', 'b5'))
      + cardS({ x: 970, y: 352, w: 830, h: 588, d: .4, cls: 'gl', head: '통념 "엄격할수록 안전" → 지운 표본 59건 중 52건이 오판' }, inner(40, 84, 750, 19, '16개 코퍼스 1,673,514 항목을 benchmark 6개와 대조, cosine 0.80 의미 유사도 필터', 'b5 m')
        + sv(40, 150, 750, 240, waffle) + inner(40, 410, 750, 18, '사람 두 명이 blind로 판정한 표본 80개 중 이 필터가 지운 59건입니다. 모델을 학습하지 않아 RL 성능에 미치는 영향은 재지 않았습니다', 'b5 m')) });
}
{
  const R = [['출발 checkpoint', 61.2, 'var(--soft2)', '61.2'], ['원천 78K 전체로 학습', 62.3, 'var(--soft2)', '62.3 (+1.1)'], ['MagicBeanStalk 문제로 학습', 69.8, NEW, '69.8 (+8.6)']];
  const yv = (v) => 400 - (v - 55) * 22;
  const bars = R.map((r, i) => { const x = 40 + i * 260, on = i === 2; return '<rect x="' + x + '" y="' + yv(r[1]).toFixed(1) + '" width="170" height="' + (400 - yv(r[1])).toFixed(1) + '" rx="6" style="fill:' + r[2] + '"/>' + T(x + 85, yv(r[1]) - 14, r[3], { z: 21, b: 800, c: on ? 'g' : 'ink' }) + T(x + 85, 436, r[0], { z: 18, b: 700, c: on ? 'g' : 'ink' }); }).join('')
    + L(20, 401, 820, 401) + T(20, 480, 'gpt-oss-120b, 16K 토큰 예산으로 학습 · 평가 (세로축은 55에서 자름)', { a: 'start', z: 18, b: 500, c: 'mute' });
  slides.push({ part: 'p5', sub: '남은 문제 ② zero-advantage trap', short: '남은 문제: trap',
    title: '공개 RLVR 수학 78K의 약 88%는\n고정 policy에서 **advantage가 0입니다**',
    cues: [cue('방법', '어려운 seed 문제를 쪼갠 뒤 policy와 예산에 맞춰 다시 키웁니다')],
    foot: foot(paper('MagicBeanStalk: Escaping the RLVR Zero Advantage Trap with Recursive Data Synthesis', 2026, '2610.12659') + ' §1 · §2 · Table 1. 62.3 = 61.2 + 1.1, 8.6 = 69.8 − 61.2. 원천 전체 학습과 같은 학습 예산인지는 미확인. 데이터 공개 여부는 미확인.'),
    body: cardS({ x: 120, y: 352, w: 640, h: 588, d: .2, head: '널리 쓰는 공개 세트를 모은 코퍼스' }, stat(40, 100, 560, '약 88%', '모든 rollout이 맞거나 모두 틀리는 문제', true)
        + inner(40, 250, 560, 19, '<b>코퍼스</b>: DAPO-Math-17K · Skywork-OR1 · Turing Open-RL · StackMathQA 일부, 약 78K', 'b5') + inner(40, 360, 560, 18, 'gpt-oss-120b로 문제당 8개 rollout, 32K 예산에서 잰 값입니다', 'b5 m'))
      + cardS({ x: 785, y: 352, w: 1015, h: 588, d: .4, cls: 'gl', head: '같은 원천을 그대로 쓰면 vs policy에 맞춰 합성하면' }, sv(40, 70, 940, 500, bars)) });
}
{
  const IM = [['검증', 236360, NEW], ['refinement', 67971, 'var(--soft2)'], ['증명 생성', 58543, 'var(--soft2)'], ['meta-verifier', 52016, 'var(--soft2)']];
  const im = IM.map((r, i) => hbar(0, 10 + i * 66, 170, 380, r[0], r[1] / 236360, n0(r[1]), r[2], i === 0)).join('');
  const rm = hbar(0, 20, 290, 300, 'ResearchMath-14K', 2.1 / 2.1, '+2.1', NEW, 1) + T(0, 136, 'Nemotron-SFT-Math-v4', { a: 'start', z: 19, b: 700 }) + T(302, 136, '−0.5', { a: 'start', z: 20, b: 800, c: 'amber' });
  slides.push({ part: 'p5', sub: '남은 문제 ③ 다음 원천', short: '다음 원천',
    title: '경시 문제 다음의 원천 후보는\n**증명 검증 trace와 연구 수준 문제입니다**',
    cues: [cue('범위', 'Lean 같은 형식 증명 데이터는 이 deck에서 다루지 않습니다')],
    foot: foot(paper('An Open Recipe for IMO Gold: Training Nemotron for Olympiad Mathematics', 2026, '2609.10712') + ' · ' + paper('ResearchMath-14K: Scaling Research-Level Mathematics via Agents', 2026, '2605.28003') + '. trace 합 414,890. ResearchMath 값은 같은 시작 checkpoint 대비 점수 변화.'),
    body: cardS({ x: 120, y: 352, w: 900, h: 588, d: .2, cls: 'gl', head: 'IMO Gold: AoPS 증명 15,818문제의 SFT trace' }, sv(40, 96, 820, 280, im)
        + inner(40, 400, 820, 20, 'RL 9,597문제 · CC BY 4.0 공개 · IMO 2026 <b class="g">30/42로 금메달선</b>', 'b5'))
      + cardS({ x: 1045, y: 352, w: 755, h: 588, d: .4, head: 'ResearchMath-14K: 연구 수준 문제 14,056개' }, sv(40, 110, 680, 170, rm) + inner(40, 330, 680, 20, '대학원·연구 수준 benchmark 점수 변화', 'b5 m')) });
}

/* ---------- 마무리 ---------- */
slides.push({ part: 'end', plain: true, title: '마무리', short: '마무리', cues: [],
  body: el({ cls: 'end-t' }, '끝') });

/* 데이터 장마다 오른쪽 위에 축 띠를 붙인다 */
slides.forEach((sl) => { if (sl.ax) { sl.body += axBand(sl.ax); delete sl.ax; } });

window.DECK = { parts: PARTS, slides };
