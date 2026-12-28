/* Terminal Agent deck.
 * 이 파일이 원본이고 deck.js는 저장소 루트의 tools/texify.mjs가 만든다.
 * 데이터마다 "변화 장"과 "구축 장"을 두고, 두 장의 오른쪽 위에 5칸 축 띠(원천 · 정합 · 검증 · 난도 · 길이)를 붙여 깊게 판 축을 초록으로 칠한다.
 * 계보도의 갈래 색: 출발점 회색, 검증 · 원천 갈래 초록, 동적 환경 갈래 파랑. */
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
  { id: 'p3', tag: 'PART 3', name: '검증 · 원천' },
  { id: 'p4', tag: 'PART 4', name: '동적 환경' },
  { id: 'p5', tag: 'PART 5', name: '정리' },
  { id: 'end', tag: '', name: '마무리' },
];
const cue = (k, h) => ({ k, h: '<span style="word-break:keep-all">' + h + '</span>', s: 0 });
const foot = (s) => '<span class="m">* ' + s + '</span>';
const slides = [];

/* ---------- 조립 부품 (01-math · 02-competitive-code deck에서 가져옴) ---------- */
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
/* 논문 서사 박자 판: 라벨(① 막힌 점 등)과 본문 (03 deck에서 가져옴) */
const beat = (x, y, w, h, lab, html, d) => cardS({ x, y, w, h, d }, inner(30, 16, w - 60, 18, lab, 'b8 g') + inner(30, 48, w - 60, 19, html, 'b5'));
/* 마지막 장 아래쪽의 ⑤ 띠: 남은 한계와 "그래서 무엇" 한 줄 */
const tail5 = (y, h, lim, so, sy) => cardS({ x: 120, y, w: 1680, h, d: .5 }, inner(30, 16, 1620, 18, '⑤ 남은 한계', 'b8 m') + inner(30, 46, 1620, 19, lim, 'b5')
  + inner(30, sy || h - 48, 1620, 19, '<b class="g">그래서</b> ' + so, 'b5'));
/* 변화 장: 위쪽 띠에 ①②, 아래에 왼쪽 원천 샘플 · 가운데 바뀐 것 하나 · 오른쪽 이 데이터의 샘플을 같은 가로선에 둔다.
 * 단계 0: ①② 띠와 원천 샘플, 1: 바뀐 것, 2: 새 샘플 */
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
 * 과제 한 건이 학습 데이터가 되는 경로. 칸 아래 회색 글자는 축 띠의 축 이름이다. 점선 칸은 일부 데이터에만 있다. */
/* 칸: [x, y, w, h, 이름, 바꾼 PART, 점선, 칸 아래 축 이름] */
const PMAP = {
  human: [0, 214, 128, 44, '사람 질문', [3], 0, '원천'], conv: [0, 308, 128, 44, '기존 데이터', [2, 4], 0], gen: [0, 402, 128, 44, 'LLM 생성', [2, 3], 0],
  spec: [170, 308, 128, 44, '과제 설계', [3, 4], 0, '난도 · 길이'], env: [320, 308, 128, 44, '컨테이너', [2, 3, 4], 0, '정합'], test: [470, 308, 128, 44, '테스트 검증', [2, 3, 4], 0, '검증'],
  traj: [644, 178, 128, 44, '교사 궤적', [3, 4], 0], tfilt: [794, 178, 128, 44, '궤적 거름', [2], 1], sft: [944, 178, 128, 44, 'SFT 학습', null, 0],
  pool: [644, 438, 128, 44, '과제 풀', [4], 0], rl: [794, 438, 128, 44, 'RL 학습', null, 0] };
/* r = 0: [PART 번호, 이름, 바꾼 칸], r = PART 번호: [데이터, 가리키는 칸, 바꾼 것] */
const PNOTES = {
  0: [[2, 'PART 2 출발점', '생성 · 변환 · 역변환으로 과제 자동 생산'], [3, 'PART 3 검증 · 원천', '과제 설계 · 테스트 검증, 원천과 teacher 선택'], [4, 'PART 4 동적 환경', '과제를 키우거나 궤적 · 학습자에서 다시 지음']],
  2: [['Endless Terminals', ['gen', 'env', 'test'], '과제 · 컨테이너 · 테스트를 LLM이 생성'], ['CLI-Gym', ['conv', 'env'], '건강한 환경의 이력을 되돌려 복구 과제'], ['Nemotron-Terminal', ['conv', 'tfilt'], 'adapter로 기존 과제 변환, 무필터 궤적']],
  3: [['CLI-Universe', ['gen', 'spec', 'test'], 'taxonomy 조합 · 문서 근거 · strict F2P'], ['Tmax', ['spec', 'test'], '난이도 · verifier 종류 샘플링, verifier 수리'],
    ['OpenThoughts-Agent', ['human', 'traj'], '95개 원천 전략 비교, teacher 선택'], ['SETA', ['human', 'env', 'test'], 'StackExchange 질문을 검증된 환경으로']],
  4: [['RST', ['spec', 'test'], '해답을 늘려 더 긴 과제, 다음 라운드 seed'], ['Terminal-Universe', ['conv', 'env', 'traj'], '궤적을 되감아 환경 복원, 다시 풂'], ['AutoEnvScaling', ['spec', 'pool'], 'solver를 보고 환경 설계, 풀이 자람']] };
/* 고정 선: 세 원천이 공통 경로로 모였다가 SFT · RL로 갈린다. 고리 둘: 채택 과제가 다음 라운드 seed(RST), solver 궤적을 보고 환경을 다시 설계(AutoEnvScaling) */
const PWIRES = (() => { const ar = (x1, y1, x2, y2) => AR(x1, y1, x2, y2, 'var(--mute)', 2), ln = (x1, y1, x2, y2) => L(x1, y1, x2, y2, 'stroke:var(--mute);stroke-width:2');
  return B(-20, 110, 1270, 480, 'var(--line)', 'var(--soft)', 20) + T(0, 140, '과제 한 건이 학습 데이터가 되기까지', { a: 'start', z: 17, b: 700, c: 'mute' })
    + ln(128, 236, 146, 236) + ln(128, 424, 146, 424) + ln(146, 236, 146, 424) + ar(128, 330, 169, 330)
    + [[298, 319], [448, 469]].map(([a, b]) => ar(a, 330, b, 330)).join('')
    + ln(598, 330, 620, 330) + ln(620, 200, 620, 460) + ar(620, 200, 643, 200) + ar(620, 460, 643, 460) + ar(772, 200, 793, 200) + ar(922, 200, 943, 200) + ar(772, 460, 793, 460)
    + ln(534, 308, 534, 274) + ln(534, 274, 234, 274) + ar(234, 274, 234, 307) + T(250, 264, '채택 과제가 다음 라운드 seed', { a: 'start', z: 16, b: 700, c: 'mute' })
    + ln(858, 482, 858, 560) + ln(858, 560, 292, 560) + ar(292, 560, 292, 353) + T(308, 552, 'solver 궤적을 보고 환경을 다시 설계', { a: 'start', z: 16, b: 700, c: 'mute' }); })();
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
const AX = ['원천', '정합', '검증', '난도', '길이'];
const AXN = ['과제 원천', '산출물 정합성', '검증기 강도', '난이도 보정', '과제 길이'];
const axStrip = (x, y, on, cw) => { cw = cw || 84; return AX.map((a, i) => { const hi = on.indexOf(i) >= 0;
  return B(x + i * (cw + 4), y, cw, 44, hi ? NEW : 'var(--soft2)', hi ? NEW : 'var(--soft)', 6) + T(x + i * (cw + 4) + cw / 2, y + 29, a, { z: 18, b: hi ? 800 : 600, c: hi ? 'bg' : 'mute' }); }).join(''); };
const axBand = (on) => svg(1360, 214, 440, 92, G(.5, T(0, 20, '깊게 판 축', { a: 'start', z: 18, b: 700, c: 'mute' }) + axStrip(0, 34, on)));
/* 구축 장의 흐름 상자열: 세로로 쌓고 화살표로 잇는다. items: [제목, 설명, 강조('skip'이면 흐린 점선)] */
const flow = (x, y, w, items, gap) => { gap = gap || 96; return items.map((it, i) => { const yy = y + i * gap;
  return B(x, yy, w, gap - 30, it[2] === 'skip' ? 'var(--soft2)' : it[2] ? NEW : 'var(--soft2)', it[2] && it[2] !== 'skip' ? 'var(--gs)' : 'var(--soft)', 8, it[2] === 'skip')
    + T(x + 20, yy + (it[1] ? 28 : (gap - 30) / 2 + 7), it[0], { a: 'start', z: 20, b: 800, c: it[2] === 'skip' ? 'mute' : it[2] ? 'g' : 'ink' })
    + (it[1] ? T(x + 20, yy + 54, it[1], { a: 'start', z: 18, b: 500, c: 'mute' }) : '')
    + (i < items.length - 1 ? AR(x + w / 2, yy + gap - 30, x + w / 2, yy + gap, 'var(--mute)', 2.5) : ''); }).join(''); };
/* 두 줄 흐름 상자열: 상자 높이 gap-24, 제목 19px와 설명 18px. items는 flow와 같다 (03 deck에서 가져옴) */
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
/* 그래프 꼭짓점 */
const node = (x, y, s, c) => '<circle cx="' + x + '" cy="' + y + '" r="30" style="fill:var(--soft);stroke:' + (c || 'var(--soft2)') + ';stroke-width:2"/>' + T(x, y + 8, s, { z: 22, b: 800 });

const sep = (y) => '<div class="abs" style="left:30px;right:30px;top:' + y + 'px;border-top:1.5px solid var(--line)"></div>';

const P = {
  et: ['Endless Terminals: Scaling RL Environments for Terminal Agents', 2026, '2601.16443'],
  gym: ['CLI-Gym: Scalable CLI Task Generation via Agentic Environment Inversion', 2026, '2602.10999'],
  nt: ['On Data Engineering for Scaling LLM Terminal Capabilities', 2026, '2602.21193'],
  cu: ['CLI-Universe: Towards Verifiable Task Synthesis Engine for Terminal Agents', 2026, '2606.22883'],
  tm: ['Tmax: A simple recipe for terminal agents', 2026, '2606.23321'],
  ota: ['OpenThoughts-Agent: Data Recipes for Agentic Models', 2026, '2606.24855'],
  seta: ['SETA: Scaling Environments for Terminal Agents', 2026, '2607.10891'],
  rst: ['Recursive Synthesis for Long-Horizon Terminal Tasks', 2026, '2608.05466'],
  tu: ['Terminal-Universe: Turning Agent Trajectories into Scalable Terminal Environments', 2026, '2609.04148'],
  aes: ['AutoEnvScaling: Automating the Data Flywheel with Terminal Agents', 2026, '2610.14163'],
};
const pp = (k) => paper.apply(null, P[k]);

/* ---------- 표지 ---------- */
slides.push({ part: 'cover', plain: true, title: 'Terminal Agent', short: '표지', cues: [],
  body: el({ cls: 'cover-green', rel: true, k: 'wipe' }) + coverBlocks()
    + el({ cls: 'cover-meta', d: .5 }, '2026-12')
    + el({ tag: 'h1', cls: 'cover-title', d: .45, style: 'top:360px;font-size:104px;line-height:1.15' }, 'Terminal Agent')
    + el({ x: 128, y: 700, d: .8, cls: 'b7', style: 'font-size:30px;color:var(--k)' }, 'NL2Bash에서 학습자 적응형 환경까지 · 핵심 데이터 10개') });

/* ---------- PART 1 개요 ---------- */
{
  const K = [['출발점 · 2025-12 ~ 2026-02', '과제와 환경을 자동으로 생산', 'LLM이 <b class="g">과제 · 컨테이너 · 테스트</b>를 함께 만듭니다', [['OpenThoughts-Agent v1', '첫 공개 (2025-12)'], ['Endless Terminals', '완전 자동'], ['CLI-Gym · Nemotron-Terminal', '환경 역전 · 변환']]],
    ['검증 · 원천 갈래 · 2026 상반기', '엄격한 실행 검증과 원천 선택', '약한 verifier를 거르고 <b class="g">원천을 대조 실험으로</b> 고릅니다', [['CLI-Universe', 'strict F2P'], ['Tmax', 'verifier 감사 · 수리'], ['OpenThoughts-Agent · SETA', '원천 선택 · 실제 질문']]],
    ['동적 환경 갈래 · 2026 하반기', '학습자에 맞춰 환경을 계속 짓기', '과제를 길게 키우고 <b class="bl">궤적과 학습자에서</b> 환경을 만듭니다', [['RST', '재귀 확장'], ['Terminal-Universe', '궤적 역복원'], ['AutoEnvScaling', 'proposer agent']]]];
  slides.push({ part: 'p1', sub: '결론', title: 'terminal 데이터는 2025년 12월에 시작해\n이제 **검증기 강도와 과제 길이를 두고** 경쟁합니다', short: '결론',
    cues: [cue('범위', '저장소 patch 과제는 04 deck, 구조화된 함수 호출 도구는 06 deck, 도메인 혼합은 17 deck에서 다룹니다')],
    body: K.map((k, i) => cardS({ x: 120 + i * 570, y: 352, w: 540, h: 424, d: .2 + i * .12, cls: i ? 'gl' : '', head: k[0] },
      inner(30, 90, 480, 26, k[1], 'b8') + inner(30, 134, 480, 20, k[2], 'b5')
      + sep(206) + k[3].map((m, j) => inner(30, 222 + j * 56, 290, 19, m[0], 'b7') + inner(330, 222 + j * 56, 190, 19, m[1], 'b7 m')).join(''))).join('')
      + cardS({ x: 120, y: 796, w: 1680, h: 144, d: .6, cls: 'gl', head: '2026년 12월 표준' },
        inner(40, 80, 1600, 22, 'Harbor/Terminal-Bench 형식 Docker 과제, no-op · oracle 실행 검증, 학습자 pass rate 난이도 보정이 기본입니다', 'b5')) });
}
/* 동기 ① 네 산출물 */
{
  const blk = (y, n, t) => inner(36, y, 680, 19, '①②③④'[n - 1] + ' ' + t, 'b7 m');
  const left = blk(80, 1, '지시') + inner(36, 112, 680, 19, '"/var/log/app.log에서 ERROR 줄 수를 세어 /out/count.txt에 쓰세요"', 'b5')
    + blk(176, 2, '초기 환경 (Docker 이미지)') + code(36, 208, 680, ['/var/log/app.log  (1,200줄, ERROR 37줄)', '/out/  (비어 있음)'], 18)
    + blk(318, 3, '참조 해답') + code(36, 350, 680, ['grep -c ERROR /var/log/app.log > /out/count.txt'], 18)
    + blk(430, 4, '검증기 (test_outputs.py)') + code(36, 462, 680, ['assert open("/out/count.txt").read().strip() == "37"'], 18);
  const rows = [['', '04 SWE 과제', '05 terminal 과제'],
    ['시작 상태', '저장소 스냅샷', '<b class="g">임의 Docker 환경</b>'],
    ['결과물', '저장소 patch', '파일 · 서비스 · 시스템 상태'],
    ['판정', '저장소의 F2P/P2P 테스트', '<b class="g">과제마다 쓴 검증 스크립트</b>'],
    ['참조 해답', '병합된 PR', '따로 만들어야 함']];
  slides.push({ part: 'p1', sub: '왜 어려운가 ① 네 산출물', short: '동기: 네 산출물',
    title: 'terminal 과제 하나는 지시·초기 환경·참조 해답과\n**과제별 검증기를** 모두 새로 만들어야 합니다',
    cues: [cue('이어지는 장', '출발점 세 데이터가 네 산출물을 자동으로 만드는 세 방법입니다')],
    foot: foot('로그 파일 · 줄 수 · 경로는 설명용 예시. 이 deck의 동기 장은 모두 이 예시를 씁니다.'),
    body: cardS({ x: 120, y: 352, w: 760, h: 588, d: .2, head: '과제 한 건' }, left)
      + table(905, 352, [215, 300, 340], rows, 86, 20, null, .35) });
}
/* 동기 ② 어긋난 산출물 */
{
  const c3 = (x, d, head, what, codeL, res) => cardS({ x, y: 352, w: 540, h: 420, d, head },
    inner(30, 84, 480, 19, what, 'b5') + code(30, 160, 480, codeL, 18) + inner(30, 320, 480, 21, res, 'b8 am'));
  slides.push({ part: 'p1', sub: '왜 어려운가 ② 어긋난 산출물', short: '동기: 결함',
    title: '네 산출물이 어긋나면 풀지 않아도 통과하거나\n**올바르게 풀어도 실패합니다**',
    cues: [],
    foot: foot('같은 ERROR 줄 수 과제를 일부러 망가뜨린 설명용 예시.'),
    body: c3(120, .2, '검증기가 약함', '검증기가 결과 파일 내용이 아니라 디렉터리만 확인합니다', ['assert os.path.isdir("/out")'], '아무 행동 없이 통과')
      + c3(690, .32, '지시와 검증기가 다름', '지시는 ERROR만 세라는데 검증기는 ERROR + WARN을 요구합니다', ['assert count == "52"  # 37 + 15'], '지시대로 풀면 실패')
      + c3(1260, .44, '초기 상태에 답이 새어 있음', '이미지에 요약 파일이 남아 있어 세지 않고 복사할 수 있습니다', ['/var/log/summary.txt', 'ERROR: 37'], '세지 않고 베껴도 통과') });
}
/* 동기 ③ no-op · oracle */
{
  const ok = '<span class="g">잡음</span>', no = '<span class="m">못 잡음</span>';
  const rows = [['결함 (앞 장)', 'no-op 테스트', 'oracle 테스트', '남는 대응'],
    ['검증기가 약해 빈 상태로 통과', ok, no, ''],
    ['지시와 검증기가 다름', no, ok, ''],
    ['초기 상태에 답이 새어 있음', no, no, 'LM judge 감사 (Tmax)'],
    ['틀린 값도 통과 (예: 값 > 0만 확인)', no, no, 'verifier 다양화 · 수리']];
  slides.push({ part: 'p1', sub: '왜 어려운가 ③ 실행 검증', short: '동기: no-op · oracle',
    title: 'no-op은 빈 상태 통과를, oracle은 풀 수 없는 검증기를\n**막지만 답 누출은 남습니다**',
    cues: [cue('이어지는 장', 'SETA와 AutoEnvScaling이 두 테스트를 채택 조건으로 씁니다')],
    foot: foot('no-op = 아무 행동 없이 검증기를 돌려 하나라도 통과하면 폐기. oracle = 참조 해답이 모두 통과해야 채택.'),
    body: table(120, 352, [520, 280, 280, 560], rows, 96, 21, (i, j) => j === 3 && i > 2, .2) });
}
/* 동기 ④ 시간축 */
{
  const E = [[0, '2018', 'NL2Bash', '영어 설명 ↔ Bash 한 줄', 0], [270, '2023', 'InterCode', 'NL2Bash를 Docker RL 환경으로 (benchmark)', 0], [540, '2023', 'AgentInstruct', 'OS 상호작용 궤적 195개', 0],
    [810, '2024', 'CodeActInstruct', '7k, Python 실행 중심', 0], [1080, '2025-05', 'Terminal-Bench', '평가 benchmark 공개', 0], [1350, '2025-12', '첫 공개 학습 데이터', 'OpenThoughts-Agent v1 · Nemotron 3 Nano', 1]];
  const s = L(40, 120, 1560, 120, 'stroke:var(--line);stroke-width:3') + E.map((e) => { const x = e[0] + 110;
    return '<circle cx="' + x + '" cy="120" r="13" style="fill:' + (e[4] ? NEW : 'var(--soft2)') + '"/>' + T(x, 80, e[1], { z: 20, b: 800, c: e[4] ? 'g' : 'mute' })
      + T(x, 176, e[2], { z: 21, b: 800, c: e[4] ? 'g' : 'ink' }); }).join('');
  slides.push({ part: 'p1', sub: '왜 어려운가 ④ 시간축', short: '동기: 시간축',
    title: '2025년 이전에는 다단계 terminal\n**학습 데이터가 없었습니다**',
    cues: [cue('재발견', 'NL2Bash는 OpenThoughts-Agent v1과 SETA에서 과제 원천으로 다시 쓰입니다')],
    foot: foot('NL2Bash, 2018, arXiv:1802.08979 · InterCode, 2023, arXiv:2306.14898 · AgentTuning, 2023, arXiv:2310.12823 · CodeAct, 2024, arXiv:2402.01030 · Terminal-Bench 공식 발표 2025-05-19.'),
    body: cardS({ x: 120, y: 352, w: 1680, h: 588, d: .2, head: '다단계 terminal 학습 데이터는 언제 나왔나' }, sv(0, 100, 1680, 220, s)
      + E.map((e) => inner(e[0] - 10, 300, 240, 18, '<div style="text-align:center">' + e[3] + '</div>', e[4] ? 'b7 g' : 'b5 m')).join('')) });
}
/* 계보도: 행은 시기, 화살표 라벨은 앞 데이터의 남은 한계. "출처:"로 시작하는 라벨은 문제가 앞 데이터가 아닌 곳에서 왔음을 뜻한다 */
{
  const W = 250, H = 58, C = { A: 150, B: 450, C: 750, D: 1050, E: 1350 };
  const RY = [0, 120, 280, 440], CY = 560;
  const RL = ['2025-12', '2026-01~04', '2026-06~07', '2026-08~10'];
  const ST = { o: ['var(--soft2)', 'var(--soft)'], s: [NEW, 'var(--gs)'], r: [BLUE, 'var(--bs)'], c: ['var(--soft2)', 'none'] };
  const nd = (c, r, name, sub, k) => { const x = C[c], y = RY[r]; return B(x, y, W, H, ST[k][0], ST[k][1], 10) + T(x + W / 2, y + 25, name, { z: 20, b: 800 }) + T(x + W / 2, y + 49, sub, { z: 17, b: 500, c: 'mute' }); };
  let s = RL.map((r, i) => T(0, RY[i] + 36, r, { a: 'start', z: 18, b: 700, c: 'mute' })).join('') + T(0, CY + 33, '2026 후보', { a: 'start', z: 18, b: 700, c: 'mute' });
  s += [['B', 0, 'OpenThoughts-Agent v1', 'NL2Bash SFT · RL', 'o'], ['D', 0, 'Nemotron 3 Nano', '첫 공개 recipe', 'o'],
    ['A', 1, 'Endless Terminals', '완전 자동', 'o'], ['D', 1, 'Nemotron-Terminal', '데이터 변환 corpus', 'o'], ['E', 1, 'CLI-Gym', '환경 역전', 'o'],
    ['A', 2, 'Tmax', 'verifier 감사 · 수리', 's'], ['B', 2, 'SETA', '실제 질문 · pass rate 진화', 's'], ['C', 2, 'OpenThoughts-Agent', '원천 대조 실험', 's'], ['D', 2, 'CLI-Universe', 'strict F2P', 's'],
    ['A', 3, 'AutoEnvScaling', '학습자 적응 환경', 'r'], ['D', 3, 'RST', '재귀 확장 · 장기 과제', 'r'], ['E', 3, 'Terminal-Universe', '궤적 역복원', 'r']].map((a) => nd.apply(null, a)).join('');
  s += [['Environment Evolution', 'off-policy 환경 진화'], ['Recursive Task Evolution', 'skill · state grafting'], ['FACET', '컨테이너 상태 기준 정합'], ['Meta-Task', '합성 자체를 과제로'], ['TEV', '진행도 dense 보상']]
    .map((c, i) => B(110 + i * 314, CY, 300, 50, ST.c[0], ST.c[1], 10, 1) + T(260 + i * 314, CY + 22, c[0], { z: 19, b: 800, c: 'mute' }) + T(260 + i * 314, CY + 43, c[1], { z: 16, b: 500, c: 'mute' })).join('');
  const opt = (x, y, t) => T(x, y, t, { z: 17, b: 500, c: 'mute' });
  s += opt(575, 156, 'TermiGen (2026-02)') + opt(875, 156, 'SkillSynth · Terminal Wrench (2026-04)') + opt(590, 378, 'Terminal-Lego (2026-06)');
  const E = (x1, y1, x2, y2, c) => AR(x1, y1, x2, y2, c, 2.5);
  /* 화살표 라벨: 줄 배열을 20px 간격으로 쓴다 */
  const lab = (x, y, lines, a) => lines.map((t, i) => T(x, y + i * 20, t, { a, z: 16, b: 600 })).join('');
  const e = E(1175, H, 1175, RY[1] - 2, 'var(--mute)') + lab(1190, 84, ['출처: 외부 · 최상위 데이터 전략 비공개', '(Nemotron-Terminal은 Nano를 인용하지 않음)'], 'start')
    + E(230, RY[1] + H, 230, RY[2] - 2, NEW) + lab(218, 216, ['과제가 쉬움:', 'Gemini-3-Flash pass@1 92%'], 'end')
    + E(350, RY[1] + H, 575, RY[2] - 2, NEW) + lab(560, 214, ['처음부터 LLM 합성 ·', '실제 근거 약함'], 'start')
    + E(1090, RY[1] + H, 950, RY[2] - 2, NEW) + lab(1000, 206, ['한 benchmark만 겨냥', '(TB 2.0)'], 'end')
    + E(1250, RY[1] + H, 1250, RY[2] - 2, NEW) + lab(1265, 210, ['oracle 없는 합성 테스트 ·', '과제별 검증 보장 약함'], 'start')
    + E(275, RY[2] + H, 275, RY[3] - 2, BLUE) + lab(290, 372, ['풀이 학습 전에 고정돼', '학습자를 따라가지 못함'], 'start')
    + E(1175, RY[2] + H, 1175, RY[3] - 2, BLUE) + lab(1160, 370, ['출처: 통념 · 직접 생성은 네 산출물이', '어긋나고 사람이 쓴 장기 과제는', '과제당 수백~수천 달러'], 'end')
    + E(1550, RY[1] + H, 1550, RY[3] - 2, BLUE) + lab(1535, 300, ['모든 과제가 복구 과제 ·', '원천 저장소에 묶임', '+ 합성 갈래: workspace가', '작고 깔끔함'], 'end');
  const LG = [['o', '출발점 · 선행 공개'], ['s', '검증 · 원천 갈래'], ['r', '동적 환경 갈래'], ['c', '2026 후보(남은 문제 장)']];
  const lg = LG.map((g, i) => { const x = (i % 2) * 220, y = Math.floor(i / 2) * 38; return B(x, y, 28, 24, ST[g[0]][0], ST[g[0]][1], 6, g[0] === 'c') + T(x + 38, y + 19, g[1], { a: 'start', z: 17, b: 600 }); }).join('')
    + T(0, 98, '회색 글자: 장을 두지 않은 데이터', { a: 'start', z: 17, b: 600, c: 'mute' });
  slides.push({ part: 'p1', sub: '계보도', title: '2026년 초 세 출발점에서 검증 · 원천 갈래와\n**동적 환경 갈래가** 이어졌습니다', short: '계보도',
    cues: [cue('읽는 법', '라벨은 앞 데이터의 남은 한계이고, "출처:"는 문제가 외부나 통념에서 왔다는 뜻입니다')],
    foot: foot('라벨 근거: Tmax 부록 B.1 · Table 1, SETA §2, OpenThoughts-Agent 초록, CLI-Universe §2, AutoEnvScaling §1, RST 초록 · §1, Terminal-Universe §1. Nano 비인용은 Nemotron-Terminal 참고문헌 기준.'),
    body: svg(1340, 196, 460, 110, G(.1, lg)) + svg(120, 330, 1680, 620, G(.15, s) + G(.3, e)) });
}
/* 차별점 축 */
{
  const axCard = (x, w, i, def, ex, rival, d) => cardS({ x, y: 352, w, h: 588, d, head: AXN[i] },
    sv(30, 84, w - 60, 50, axStrip(0, 0, [i])) + inner(30, 146, w - 60, 21, def, 'b7')
    + '<div class="abs" style="left:30px;right:30px;top:216px;height:206px;border-radius:12px;background:var(--soft)"></div>' + inner(52, 232, w - 104, 19, ex, 'b5')
    + inner(30, 444, w - 60, 19, rival, 'b5 m'));
  slides.push({ part: 'p1', sub: '차별점 축 ① 과제 쪽', short: '축: 과제',
    title: '과제 쪽 세 축은 원천, 네 산출물의 정합,\n**검증기 강도**입니다',
    cues: [cue('축 띠 읽는 법', '데이터 장 오른쪽 위의 다섯 칸 띠는 이 장과 다음 장의 다섯 축이고, 그 데이터가 깊게 판 축만 초록으로 칠합니다')],
    foot: foot('Terminal Wrench, 2026, arXiv:2604.17596 (학습 데이터가 아니라 감사용 데이터).'),
    body: axCard(120, 540, 0, '과제를 어디서 시작하는가', '<b>taxonomy 조합</b>: 도메인 × skill<br><b>데이터 변환</b>: 수학 · 코드 · SWE 문제<br><b>실제 질문</b>: Stack Overflow 등<br><b>agent 궤적</b>: 쌓인 궤적에서 복원', '경쟁 지점: 실제 작업 분포를 닮으면서 대량으로', .2)
      + axCard(690, 540, 1, '네 산출물이 같은 가정에서 나오는가', '지시는 ERROR만 세라는데 검증기가 ERROR + WARN을 요구하면 어긋납니다', '경쟁 지점: 컨테이너 안에서 생성과 실행을 한 루프로 묶기', .32)
      + axCard(1260, 540, 2, '틀린 해답을 막고 맞는 해답을 통과시키는가', 'no-op · oracle 테스트<br>strict fail-to-pass<br>verifier 종류 다양화 · 약한 verifier 수리', '근거: Terminal Wrench가 reward hackable 환경 331개와 exploit 궤적 3,632개를 모았습니다', .44) });
  slides.push({ part: 'p1', sub: '차별점 축 ② 학습 쪽', short: '축: 난도 · 길이',
    title: '학습 쪽 두 축은 학습자에 맞춘 난이도와\n**과제 길이**입니다',
    cues: [],
    foot: foot('예시 상자의 내용은 설명용 예.'),
    body: axCard(120, 825, 3, '과제가 학습자에게 너무 쉽거나 불가능하지 않은가', '<b>고정 난이도 축</b>: 명령 수 · 도구 종류로 미리 정함<br><b>pass rate 진화</b>: 쉬우면 올리고 못 풀면 내림<br><b>보상 구간</b>: solver 평균 보상이 중간인 환경만 채택', '경쟁 지점: 학습자가 자라는 동안 계속 맞추기', .2)
      + axCard(975, 825, 4, '해답이 몇 개의 명령과 몇 줄로 이루어지는가', 'grep 한 줄 과제<br>→ 시간대별 집계 · 보고서 · 서비스 재시작까지 수백 명령의 과제', '경쟁 지점: 수십 명령에서 수백 명령으로', .32) });
}

mapSlide(PMAPCFG, 'p1', 0, 'terminal 데이터는 과제 원천부터 환경 · 검증까지\n**파이프라인의 다른 칸**을 바꿨습니다', '파이프라인 지도');

/* ---------- PART 2 출발점 ---------- */
mapSlide(PMAPCFG, 'p2', 2, '출발점은 과제를 **생성 · 변환 · 역변환으로**\n자동 생산하기 시작했습니다', '출발점 지도');
/* 논문마다 첫 장(변화 장)의 위쪽 띠에 ① 막힌 점과 ② 핵심 통찰, 마지막 장에 ④ 근거(조건 포함)와 ⑤ 남은 한계를 둔다 */
chg({ part: 'p2', sub: 'Endless Terminals: 변화', short: 'Endless 변화', ax: [0, 2],
  title: 'Endless Terminals는 사람이 쓰던 과제를\n**LLM이 자동 생성하게** 했습니다',
  why: 'terminal benchmark는 평가용이라 과제가 많아야 수백 개입니다. NL2Bash로 만든 OpenThoughts-Agent v1의 RL 데이터는 Terminal-Bench 2.0에서 이득을 내지 못했습니다',
  key: '병목은 알고리즘이 아니라 환경이라고 봤습니다. 검증할 수 있는 환경을 늘리면 vanilla PPO와 이진 보상만으로도 배운다는 것입니다',
  head: '평가용 terminal 과제를 학습용으로 대량 생산하려면?',
  left: ['원천: Terminal-Bench 과제 (평가 전용)', ln(22, 60, 640, 21, '<b>환경 · 해답 · 테스트</b>: 사람 전문가가 직접 작성', 'b5') + ln(22, 116, 640, 21, '<b>용도</b>: 평가 기준점', 'b5')
    + ln(22, 220, 640, 21, '학습에 쓸 만큼 많지 않고, 쓰면 평가가 오염됨', 'b8 am')],
  op: '사람 작성 → 네 단계 자동 생성 파이프라인',
  right: ['Endless Terminals 과제', ln(22, 60, 660, 20, '<b>과제 설명</b>: 범주 · complexity · 상황을 샘플링해 LLM이 생성', 'b5') + ln(22, 112, 660, 20, '<b>컨테이너</b>: LLM이 빌드하고 검증', 'b5')
    + ln(22, 164, 660, 20, '<b>완료 테스트</b>: LLM 생성', 'b5') + ln(22, 244, 660, 20, '풀이 가능성 필터를 통과한 과제만 RL에 씀', 'b8 g')],
  foot: foot(pp('et') + ' Abstract · §1 · §2 · §5. 샘플 내용은 설명용 예시.') });
{
  const tb = mtab([['시작 모델', 'dev 학습 전 → 후', 'TB 2.0 학습 전 → 후'], ['Llama-3.2-3B', '4.0 → 18.2', '0.0 → 2.2'], ['Qwen2.5-7B', '10.7 → 53.3', '2.2 → 3.4'], ['Qwen3-8B-openthinker-sft', '42.6 → 59.0', '1.1 → 6.7']], [0, 330, 590], 920, (i, j) => j === 2);
  slides.push({ part: 'p2', sub: 'Endless Terminals: 구축', short: 'Endless 구축', ax: [0, 2],
    title: '평가용 과제가 수백 개뿐이라 과제를 자동 생성하자\n**TB 2.0이 세 모델 모두** 올랐습니다',
    cues: [],
    foot: foot(pp('et') + ' Abstract · §3 · §5 · §6 · Figure 3. TB 2.0 학습 후 값은 5회 평균. Tmax(arXiv:2606.23321) Table 2에서는 같은 recipe로 Qwen3.5-9B를 이 데이터로 RL하면 TB 2.1이 20.5에서 28.4로 오릅니다.'),
    body: flowCard([['과제 설명 생성', '파일 연산 · 로그 · 데이터 처리 · 스크립팅 · DB'], ['컨테이너 환경 빌드 · 검증', '', 1], ['완료 테스트 생성', '', 1], ['o3 pass@16 풀이 가능성 필터', '3,255과제 · 생성 후보의 약 절반을 버림']])
      + proof(800, '④ 통제 비교 없음: vanilla PPO · 이진 보상 · 학습 16턴', sv(40, 84, 920, 210, tb)
        + inner(40, 296, 920, 19, '원문은 이 결과를 "substantial gains", "Gains transfer"로 보고합니다. 다른 데이터와 같은 모델 · 예산으로 비교한 실험은 없습니다', 'b5 m'))
      + tail5(768, 172, 'o3 pass@16 필터가 난이도 상한을 만들어 frontier 모델이 못 푸는 과제는 만들 수 없고, 과제가 실제 사용자의 모호한 요청보다 경시 문제를 닮았습니다. 뒤에 Tmax는 이 과제가 쉬워 Gemini-3-Flash-Preview pass@1이 92%라고 쟀고, SETA는 실제 근거가 약하다고 봤습니다',
        '자동 생성 과제를 늘리기 전에 사람이 만든 held-out benchmark로 전이부터 확인합니다') });
}
{
  const hl = (y, t, c) => ln(22, y, 660, 19, t, c || 'b5');
  chg({ part: 'p2', sub: 'CLI-Gym: 변화', short: 'CLI-Gym 변화', ax: [0],
    title: 'CLI-Gym은 코드 과제 변환을\n**망가뜨린 환경의 복구 과제로** 바꿨습니다',
    why: '의존성 · 설정 같은 환경 과제는 사람이 쓴 Terminal-Bench 80개(1.0) · 89개(2.0)뿐이고, 수천억 파라미터 LLM도 40% 미만입니다(SWE-bench는 70% 이상). 코드 과제와 달리 환경에는 PR 같은 이력이 없습니다',
    key: 'Dockerfile은 base 이미지 위의 명령 열이라 agent의 행동 열과 모양이 같다고 봤습니다. 그 열을 거꾸로 되돌리면 실행되던 환경이 망가지는 이력을 만들 수 있습니다',
    head: '의존성 · 시스템 문제 같은 환경 중심 과제를 만들려면?',
    left: ['앞 방식: 코드 과제를 terminal로 변환', ln(22, 60, 640, 20, '<b>지시</b>: "solve.py를 작성해 테스트를 통과하세요"', 'b5') + ln(22, 116, 640, 20, '<b>환경</b>: 처음부터 건강함', 'b5')
      + ln(22, 220, 640, 21, '의존성 · 시스템 설정이 깨진 상황은 과제에 나오지 않음', 'b8 am')],
    op: '건강한 환경의 이력을 거꾸로 되돌림 (environment inversion)', metric: 'TB 1.0, 같은 32B', B: [22.1, '22.1 (SWE 궤적 48K)'], A: [32.4, '32.4 (291개)'], keep: 'Qwen3-32B · Terminal-Bench 1.0(데이터 양은 다름)',
    right: ['CLI-Gym 과제', hl(60, '<b>건강한 환경</b>: import numpy 성공') + hl(104, '<b>agent가 이력을 되돌림</b>: 공유 라이브러리를 옛 상태로') + code(22, 148, 660, ['ImportError: libopenblas.so.0: cannot open shared object file'], 18)
      + hl(222, '<b>지시</b>: "import numpy가 실패합니다. 환경을 복구하세요"') + hl(276, '오류 상태 + 오류 메시지를 묶어 복구 과제로', 'b8 g')],
    foot: foot(pp('gym') + ' §1 · Table 1 · §4.3 Table 4. 라이브러리와 오류 메시지는 설명용 예시. 막대는 구축 장 ④와 같은 값이고, Before 막대는 코드 과제 변환이 아니라 SWE 궤적 48K. 막대는 0에서 시작.') });
}
{
  const bars = vbars([['base', 10.3, 'var(--soft2)', '10.3'], ['SWE 궤적 48K', 22.1, 'var(--soft2)', '22.1'], ['CLI-Gym 291개', 32.4, NEW, '32.4', 'g'], ['둘 다', 38.9, 'var(--soft2)', '38.9']], 0, 4, 40, 225, 150, 186);
  slides.push({ part: 'p2', sub: 'CLI-Gym: 구축', short: 'CLI-Gym 구축', ax: [0],
    title: '환경 과제가 89개뿐이라 환경을 거꾸로 망가뜨리자\n**궤적 291개로 10.3이 32.4로** 올랐습니다',
    cues: [],
    foot: foot(pp('gym') + ' Abstract · §4.1 · §4.3 Table 4 · Table 5 · §4.4. Table 5: SWE 사전학습 없이는 거르지 않은 궤적 417개(33.8)가 거른 291개(32.4)보다 높음. Tmax(arXiv:2606.23321) Table 2의 같은 recipe RL(Qwen3.5-9B): TB Lite 61.6 · TB 2.1 24.6, 13개 중 5위 · 9위.'),
    body: flowCard([['건강한 환경과 그 이력 (Dockerfile)', ''], ['agent가 실행 피드백을 보며 이력 역전', '런타임 오류가 나는 이전 상태를 찾음', 1], ['오류 상태 + 오류 메시지를 과제로', '환경 중심 과제 1,655개', 1], ['복구를 확인하는 테스트', '']])
      + proof(800, '④ 통제 비교: 같은 Qwen3-32B · TB 1.0, 데이터만 다름', sv(40, 72, 920, 270, bars)
        + inner(40, 318, 920, 18, 'OpenHands · pass@1. 궤적 100개로 고정하고 원천 저장소만 늘려도 점수가 단조 증가합니다(수치는 그림에만). headline: LiberCoder-235B TB 1.0 46.1 · TB 2.0 31.0', 'b5 m'))
      + tail5(768, 172, '원문에 한계 절은 없습니다. 본문은 gaming · scientific computing 과제를 다루지 못하고, 학습 뒤 탐색이 늘어 128k context를 넘기 쉽다고 적습니다. 뒤에 Terminal-Universe는 모든 과제가 복구 과제라 원천 저장소에 묶인다고 지적했고, Tmax의 같은 recipe RL에서는 학습 후반에 무너졌습니다',
        '의존성 · 시스템 복구 능력이 필요하면 환경 역전 과제를 섞습니다') });
}
chg({ part: 'p2', sub: 'Nemotron-Terminal: 변화', short: 'NT 변화', ax: [0],
  title: 'Nemotron-Terminal은 수학 문제 하나를\n**답을 파일에 쓰는 지시문으로** 바꿨습니다',
  why: '최상위 terminal agent의 학습 데이터 전략이 공개되지 않았습니다. 기존 adapter는 순차 상호작용용이 아닌 원천의 구조 가정을 물려받고, multi-agent 생성은 대규모로 키우기 어렵습니다. base Qwen3-32B는 TB 2.0 3.4%입니다',
  key: '기존 데이터를 adapter로 바꿔 넓게 깔고, skill 기반 합성으로 빈 능력을 겨냥하는 거친 → 세밀 결합이 품질을 정한다고 봤습니다',
  head: '이미 있는 수학 · 코드 · SWE 데이터를 terminal 과제로 쓰려면?',
  left: ['원천: 기존 수학 SFT 문제', ln(22, 60, 640, 21, '<b>문제</b>: "1부터 100까지 3의 배수의 합은?"', 'b5') + ln(22, 116, 640, 21, '<b>정답</b>: 1683', 'b5')
    + ln(22, 220, 640, 21, '셸도 파일도 없는 한 턴 문답', 'b8 am')],
  op: 'dataset adapter: 문제에 답 파일 지시를 붙임(LLM · 테스트 없음)',
  right: ['Nemotron-Terminal 과제', code(22, 60, 660, ['지시: 1부터 100까지 3의 배수의 합은?', '+ 답을 /app/solution.txt 파일에 쓰세요'], 18)
    + code(22, 170, 660, ['tests/: 없음', '(원천 데이터가 prompt만 제공)'], 18)
    + ln(22, 284, 660, 20, 'agent가 셸에서 계산 스크립트를 돌려 답을 씀', 'b8 g')],
  foot: foot(pp('nt') + ' Abstract · §1 · §4.1.2 · Appendix A.2 Fig. 8 · Table 1. 문제는 설명용 예시. pytest 과제는 seed 기반 합성(§4.2.1)이 만듦.') });
/* 통념 반례 장: oracle 없는 합성 과제에서는 성공 궤적만 남기면 손해 */
{
  const bars = vbars([['무필터', 12.4, NEW, '12.4%', 'g'], ['완료 궤적만', 6.74, 'var(--soft2)', '6.74%'], ['성공 궤적만', 5.06, SUB, '5.06%', 'amber']], 0, 17, 60, 260, 180, 250);
  const n3 = (x, t) => T(x, 318, t, { z: 17, b: 500, c: 'mute' });
  slides.push({ part: 'p2', sub: 'Nemotron-Terminal: 통념 반례', short: 'NT 반례',
    title: '통념: SFT 궤적은 성공한 것만 남깁니다 →\nNemotron-Terminal: 합성 과제에선 **무필터가 2.4배**입니다',
    cues: [],
    foot: foot(pp('nt') + ' §4.2.3 · §5.4 Table 7 · CLI-Universe, 2026, arXiv:2606.22883 Table 2(a). 2.4배 ≈ 12.4 / 5.06. 약 3배 ≈ 264,207 / 83,448.'),
    body: cardS({ x: 120, y: 352, w: 880, h: 588, d: .2, cls: 'gl', head: '④ 통제 비교: 같은 Qwen3-8B SFT, 합성 과제 궤적, 필터만 다름' }, sv(40, 80, 800, 340, bars + n3(150, '264,207개') + n3(410, '104,603개') + n3(670, '83,448개'))
        + inner(40, 440, 800, 19, '<b class="g">그래서</b> 궤적 필터는 기본값을 정하지 말고 무필터와 대조 실험해 고릅니다', 'b5'))
      + cardS({ x: 1020, y: 352, w: 780, h: 588, d: .35, head: '원문 설명과 단서' },
        inner(36, 84, 708, 19, '<b>원문 설명 1</b>: 엄격한 필터는 쓸 수 있는 학습 데이터의 절반 넘게 버립니다', 'b5')
        + inner(36, 150, 708, 19, '<b>원문 설명 2</b>: 실패 궤적도 실제 오류 상태와 복구 패턴을 보여 주는 감독 신호입니다', 'b5')
        + inner(36, 230, 708, 19, '<b>단서</b>: 필터가 샘플 수를 약 3배 함께 줄여 순수한 통제가 아닙니다. 합성 과제에는 oracle 해답을 만들지 않고 LLM이 쓴 pytest로만 판정합니다', 'b5 m')
        + inner(36, 340, 708, 19, '<b>반대 결과</b>: 참조 해답과 fail-to-pass로 테스트를 검증한 CLI-Universe에서는 성공 궤적 6k(33.4)가 전부 10k(28.2)보다 높습니다', 'b5 m')
        + inner(36, 450, 708, 19, '<b>해석(원문 문장 아님)</b>: 테스트를 믿기 어려우면 성공 필터가 손해일 수 있고, 테스트를 검증하면 방향이 바뀝니다', 'b5 m')) });
}
{
  const tb = mtab([['학습 데이터', '샘플', 'TB 2.0'], ['수학 adapter만', '162,692', '5.39'], ['코드 adapter만', '31,960', '6.29'], ['SWE adapter만', '31,661', '7.02'], ['adapter 셋 합산', '226,313', '9.66']], [0, 420, 640], 920, (i) => i === 4);
  slides.push({ part: 'p2', sub: 'Nemotron-Terminal: 구축', short: 'NT 구축', ax: [0],
    title: '데이터 전략이 비공개라 변환과 합성을 섞자\n**adapter를 합치면 9.66으로** 가장 높습니다',
    cues: [],
    foot: foot(pp('nt') + ' §4.2.3 · §4.4 · §5.3 Table 5 · §6 · ' + ref('데이터셋 카드 nvidia/Nemotron-Terminal-Corpus', 'https://huggingface.co/datasets/nvidia/Nemotron-Terminal-Corpus') + '. 490,520 = adapter 226,313 + 합성 264,207. seed 기반 합성은 §6 공개 목록과 HF 카드에 없음.'),
    body: flowCard([['기존 데이터를 adapter로 변환', '수학 · 코드 · SWE 226,313'], ['seed · skill 기반 합성', '124,366 + 139,841 · LLM이 pytest 작성', 1], ['TB 2.0과 14-gram 겹침 제거', ''], ['SFT 490,520 (HF 공개 366,154행)', '']])
      + proof(800, '④ 통제 비교: 같은 Qwen3-8B SFT, 원천 구성만 다름', sv(40, 78, 920, 240, tb)
        + inner(40, 334, 920, 18, '합성도 seed 6.18 · skill 12.4 · 합산 12.4로 합치면 분산이 줄었습니다. headline: Nemotron-Terminal-32B TB 2.0 3.4% → 27.4%', 'b5 m'))
      + tail5(768, 172, '합성 과제에는 oracle 해답을 만들지 않아 LLM이 쓴 pytest가 맞는지 확인하지 않습니다. RL은 하지 않았고 seed 기반 합성 124,366개는 공개하지 않았습니다. 뒤에 CLI-Universe는 이런 taxonomy 생성 계열의 과제별 검증 보장이 약하다고, OpenThoughts-Agent는 benchmark 하나만 겨냥한다고 지적했습니다',
        'terminal 전용 데이터가 없을 때는 이미 가진 SFT 데이터를 adapter로 옮겨 출발합니다') });
}

/* ---------- PART 3 검증 · 원천 ---------- */
mapSlide(PMAPCFG, 'p3', 3, '검증 · 원천 갈래는 **과제 설계와 테스트 검증**을\n다지고 원천을 골랐습니다', '검증 · 원천 지도');
chg({ part: 'p3', sub: 'CLI-Universe: 변화', short: 'CLI-U 변화', ax: [1, 2],
  title: 'CLI-Universe는 표면 산출물 개조를\n**근거 있는 설계와 strict F2P로** 바꿨습니다',
  why: '기존 합성은 저장소 · 문서 · 실행 trace 같은 표면 재료를 과제로 개조해 지시가 모호하고 실행 경로가 얕으며 테스트가 약합니다. 과제 수는 늘려도 품질은 늘리지 않습니다. 원문에 결함 비율 수치는 없습니다',
  key: '학습 신호의 밀도는 과제 수가 아니라, 과제마다 실제 기술 자료에 근거를 두고 실행으로 엄격히 검증했는지가 정한다고 봤습니다',
  head: '모호한 지시와 약한 테스트를 피하려면?',
  left: ['앞 방식: 표면 산출물을 과제로 개조', ln(22, 60, 640, 20, '<b>지시</b>: "로그를 분석하세요"', 'b5') + code(22, 104, 640, ['assert os.path.exists("/out/count.txt")'], 18)],
  op: 'taxonomy 조합 + 기술 자료 근거화 + 다단계 실행 검증', metric: 'TB 2.0, 같은 32B', B: [28.9, '28.9 (Nemotron)'], A: [33.4, '33.4'], keep: 'Qwen3-32B · 원천별 궤적 6k씩',
  right: ['CLI-Universe 과제', ln(22, 60, 660, 19, '<b>조합</b>: 로그 운영 × 텍스트 처리 × 집계 × 관측성', 'b5') + ln(22, 108, 660, 19, '<b>근거</b>: 실제 기술 문서에서 지시 · 조건을 구체화', 'b5')
    + ln(22, 156, 660, 19, 'rubric 게이트로 테스트 구성 · hint 조건 필터', 'b5')
    + ln(22, 236, 660, 20, 'strict F2P: 초기 상태에서 실패, 해답 뒤 통과', 'b8 g')],
  foot: foot(pp('cu') + ' Abstract · §1 · §4.3.2 Fig. 3(c). taxonomy 값과 지시는 설명용 예시. 막대는 구축 장 ④와 같은 값이고, Before 막대는 Nemotron-Terminal 궤적. 막대는 0에서 시작.') });
{
  const bars = vbars([['base', 3.4, 'var(--soft2)', '3.4'], ['TerminalTraj', 18.0, 'var(--soft2)', '18.0'], ['Nemotron', 28.9, 'var(--soft2)', '28.9'], ['CLI-Universe', 33.4, NEW, '33.4', 'g']], 0, 4.2, 40, 225, 150, 176);
  slides.push({ part: 'p3', sub: 'CLI-Universe: 구축', short: 'CLI-U 구축', ax: [1, 2],
    title: '개조한 과제는 테스트가 약해 후보 2/3를 버리자\n같은 6k 궤적에서 **Nemotron보다 4.5점** 높습니다',
    cues: [],
    foot: foot(pp('cu') + ' Abstract · §3.1 · §4.2.1 Fig. 3(a) · §4.2.2 Table 2(a) · §4.3.2 Fig. 3(c) · §6. 4.5 = 33.4 − 28.9. Fig. 3(c)는 같은 양 비교라 Table 1의 공개 모델 점수(Nemotron-Terminal-32B 27.4)와 설정이 다름. 채택 약 1/3 = end-to-end 생존 33.6%.'),
    body: flowCard([['taxonomy 조합으로 후보 생성', '도메인 · skill 유형 · 능력 · engineering pillar'], ['evidence-guided deep research', '실제 기술 자료로 근거화', 1], ['Docker 환경 생성', ''], ['다단계 실행 검증', 'rubric 게이트 · hint 필터 · strict F2P', 1]])
      + proof(800, '④ 통제 비교: 같은 Qwen3-32B, 원천별 궤적 6k씩 (TB 2.0)', sv(40, 70, 920, 250, bars)
        + inner(40, 306, 920, 18, '구성 요소 제거(1k 과제): 전체 26.7 → asset 전략 제거 20.5 · query rubric 제거 23.3 · test rubric 제거 22.8. 성공 궤적 6k 33.4 대 전부 10k 28.2', 'b5 m'))
      + tail5(768, 172, '아이디어 · 환경 · 해답 · 테스트를 모두 LLM agent가 만들어 품질 상한이 그 모델에 묶이고, RL과 더 큰 base 모델은 시험하지 않았으며, 데이터가 6k 궤적뿐입니다. 뒤의 RST는 CLI-Universe를 관련 연구로만 인용합니다',
        '합성 파이프라인끼리는 생성량이 아니라 남은 비율과 학생 점수로 비교합니다') });
}
chg({ part: 'p3', sub: 'Tmax: 변화', short: 'Tmax 변화', ax: [3, 2],
  title: 'Tmax는 생성 프롬프트에\n**난이도 축과 verifier 종류를** 넣었습니다',
  why: '학계에 terminal RL이 적은 이유는 어려운 benchmark, 데이터 부족, 단순한 baseline recipe 부재입니다. 기존 데이터는 쉬워 Endless Terminals는 Gemini-3-Flash-Preview pass@1이 92%이고, 과제가 다 풀리거나 전혀 안 풀리는 양극으로 갈립니다',
  key: 'RL 신호는 과제 난이도를 명시적으로 보정하고 verifier 종류를 넓히며 약한 verifier를 고쳐야 생긴다고 봤습니다',
  head: '난이도와 검증 방식을 일부러 퍼뜨리려면?',
  left: ['Endless Terminals 과제', ln(22, 60, 640, 21, '<b>생성</b>: 과제 설명 → 컨테이너 → 완료 테스트', 'b5') + ln(22, 116, 640, 21, '<b>샘플링</b>: 범주 · complexity 수준 · 상황', 'b5')
    + ln(22, 220, 640, 21, '파일 조작 위주라 지금 모델에게 쉬움', 'b8 am')],
  op: '과제마다 난이도 · persona · verifier · fixture를 샘플링', metric: 'TB 2.1, 같은 9B RL', B: [28.4, '28.4 (Endless)'], A: [29.6, '29.6'], keep: 'Qwen3.5-9B · 같은 RL recipe(RL 전 20.5)',
  right: ['Tmax 과제 사양', code(22, 56, 660, ['과제 복잡도: 수십 명령의 워크플로', '명령 복잡도: bash + 코드 + 시스템 서비스', 'persona: 사고 대응 SRE', 'verifier: metric_threshold', 'fixture: multi_service_compose'], 18)
    + ln(22, 280, 660, 20, '사양에서 과제를 만들고, 감사로 약한 verifier를 수리', 'b8 g')],
  foot: foot(pp('tm') + ' Abstract · §3.1 · Table 1 · 부록 B.1. persona와 사양 조합은 설명용 예시. verifier · fixture 이름은 논문의 것. 막대는 §4.2 Table 2의 Endless Terminals 대 Tmax-13k(Endless 구축 장 각주와 Tmax 구축 장 ④에 있는 값)이고 0에서 시작.') });
{
  const au = hbar(0, 10, 230, 300, '약한 verifier', .764, '76.4%', SUB, 0) + hbar(0, 76, 230, 300, '초기 상태에 답 누출', .109, '10.9%', SUB, 0);
  const tb = mtab([['Qwen3.5-9B RL 데이터', 'TB Lite', 'TB 2.1'], ['base (RL 전)', '49.4', '20.5'], ['수리 전 과제', '59.8', '27.3'], ['수리 후 Tmax-13k', '65.6', '29.6']], [0, 480, 700], 920, (i) => i === 3);
  slides.push({ part: 'p3', sub: 'Tmax: 구축', short: 'Tmax 구축', ax: [3, 2],
    title: '과제가 쉬워 난이도를 보정하고 verifier를 고치자\n같은 9B RL에서 **TB Lite가 65.6으로** 올랐습니다',
    cues: [],
    foot: foot(pp('tm') + ' §3.1 · §4.2 Table 2 · §5 Table 6 · Table 10 · 부록 A · G.1. 76.4% = 11,160 / 14,601. 9B 최고 모델 TB 2.0 33%. SFT 16.5K 궤적(성공 8K)은 Qwen3-8B에만 사용.'),
    body: cardS({ x: 120, y: 352, w: 660, h: 400, d: .2, head: 'LM judge 감사 (초기 14,601과제)' }, sv(30, 90, 600, 140, au)
        + inner(30, 250, 600, 19, '약한 verifier · 누출 과제를 고쳐 13,565과제(Tmax-13k)를 남겼습니다', 'b5 m'))
      + proof(800, '④ 통제 비교: 같은 Qwen3.5-9B · 같은 RL recipe, 데이터만 다름', sv(40, 84, 920, 200, tb)
        + inner(40, 296, 920, 18, '같은 recipe로 공개 RL 데이터 12개와 비교한 Table 2에서도 두 지표 모두 가장 높습니다', 'b5 m'))
      + tail5(768, 172, '완전 합성이라 강한 생성 모델이 있어야 하고, 대형 코드베이스 과제는 만들기 어려우며, 격리 컨테이너를 많이 돌리는 비용이 여전히 큽니다. 풀을 학습 전에 한 번 만들어 고정한다는 점은 원문이 아니라 뒤의 AutoEnvScaling이 지적했습니다',
        '새 합성 파이프라인에는 verifier 강도 감사를 생성 뒤 필수 단계로 둡니다') });
}
chg({ part: 'p3', sub: 'OpenThoughts-Agent: 변화', short: 'OTA 변화', ax: [0],
  title: 'OpenThoughts-Agent는 NL2Bash 한 원천을\n**대조 실험으로 고른 원천 혼합으로** 바꿨습니다',
  why: '공개 agent 데이터(SWE-Smith, SERA, Nemotron-Terminal)는 benchmark 하나만 겨냥해 여러 agent 과제로 일반화하는 학습법을 알 수 없습니다. 같은 프로젝트의 v1은 15개 생성 방식을 비교했지만 RL 이득은 dev 약 2%였습니다',
  key: 'SFT 데이터 품질은 지시(과제) 선택이 가장 크게 정하고, benchmark 점수가 가장 높은 모델이 최고 teacher는 아니라고 봤습니다',
  head: '어떤 과제 원천이 좋은지 실험으로 고르려면?',
  left: ['OpenThoughts-Agent v1 (2025-12)', ln(22, 60, 640, 20, '<b>SFT</b>: NL2Bash · InferredBugs 궤적 약 15,000개', 'b5')
    + ln(22, 112, 640, 20, '<b>RL</b>: NL2Bash 변형 과제 약 700개', 'b5')],
  op: '95개 생성 전략을 3개 benchmark로 순위화',
  right: ['OpenThoughts-Agent 본편', ln(22, 60, 660, 20, '<b>1위</b> swe-smith', 'b5') + ln(22, 108, 660, 20, '<b>2 · 3위</b> StackExchange superuser · tezos', 'b5') + ln(22, 156, 660, 20, '<b>4위</b> issue-tasks', 'b5')
    + ln(22, 236, 660, 20, 'Top-4를 섞고 GLM-4.7-AWQ teacher로 궤적 생성', 'b8 g')],
  foot: foot(pp('ota') + ' Abstract · §1 · §3.1 · v1은 ' + ref('OpenThoughts-Agent 블로그', 'https://www.openthoughts.ai/blog/agent') + ' 2025-12-05. v1 RL 과제는 GPT-5 Mini 변형 후 GPT-5-Codex가 0점인 과제를 지운 것.') });
/* 통념 반례 장: benchmark 최고 모델이 최고 teacher가 아니다 */
{
  const bars = vbars([['GLM 4.7 AWQ', 8.61, NEW, '8.61', 'g'], ['Kimi K2.5', 8.24, 'var(--soft2)', '8.24'], ['GLM 5', 7.50, 'var(--soft2)', '7.50'], ['GLM 4.6 AWQ', 6.37, 'var(--soft2)', '6.37'], ['GPT-5.3-Codex', 3.75, SUB, '3.75', 'amber']], 0, 26, 30, 165, 120, 270);
  slides.push({ part: 'p3', sub: 'OpenThoughts-Agent: 통념 반례', short: 'OTA 반례',
    title: '통념: TB 최고 모델이 최고 teacher입니다 →\nOpenThoughts-Agent: 같은 과제면 **최고 모델이 최하위**입니다',
    cues: [],
    foot: foot(pp('ota') + ' §3.5 · Table 6 · ' + ref('OpenThoughts-Agent v1 블로그', 'https://www.openthoughts.ai/blog/agent') + ' 2025-12-05. 약 5점 = 8.61 − 3.75 = 4.86점(Table 6 캡션 "~5pp"). Terminal-Lego(2026, arXiv:2606.03461)도 TB 점수가 더 높은 Claude Opus 4.6보다 DeepSeek-V3.2가 더 좋은 teacher라는 결과를 냈습니다(궤적 15.3k개, 이 deck에서 원문 미대조).'),
    body: cardS({ x: 120, y: 352, w: 980, h: 588, d: .2, cls: 'gl', head: '④ 통제 비교: 같은 Qwen3-8B · 10K 과제, teacher만 다름' }, sv(40, 80, 900, 340, bars)
        + inner(40, 460, 900, 19, '<b class="g">그래서</b> teacher는 benchmark 점수가 아니라 그 궤적으로 학습한 학생 성능으로 고릅니다', 'b5'))
      + cardS({ x: 1120, y: 352, w: 680, h: 588, d: .35, head: '조건과 단서' },
        inner(36, 84, 608, 19, '원문은 GLM 4.7이 Kimi K2.5보다 오래되고 TB 점수도 낮지만 가장 좋은 teacher라고 적습니다', 'b5')
        + inner(36, 190, 608, 19, '순위는 세 benchmark의 정규화 평균 기준입니다. 원평균만 보면 Kimi K2.5(18.59)가 GLM 4.7(18.16)보다 조금 높습니다', 'b5 m')
        + inner(36, 296, 608, 19, '같은 프로젝트의 v1 블로그(2025-12)도 GPT 계열 teacher는 나아지지 않았고 GLM-4.6이 거의 2배였다고 먼저 보고했습니다', 'b5 m')
        + inner(36, 402, 608, 19, '한 학생 모델(Qwen3-8B)과 한 과제 혼합에서 얻은 결과입니다', 'b5 m')) });
}
{
  const bars = hbar(0, 10, 200, 520, '최저 전략', 0.4 / 12, '0.4%', 'var(--soft2)') + hbar(0, 66, 200, 520, '최고 전략', 10.9 / 12, '10.9%', NEW, 1);
  slides.push({ part: 'p3', sub: 'OpenThoughts-Agent: 구축', short: 'OTA 구축', ax: [0],
    title: '한 benchmark만 겨냥하던 원천을 95개 비교하자\n원천만 바꿔도 **0.4%와 10.9%로** 갈렸습니다',
    cues: [],
    foot: foot(pp('ota') + ' Abstract · §3 · §3.1 · §3.4 · §3.6 · §4 · §6 · 부록 A.3. 10.9%는 2위 stackexchange-superuser(1위 swe-smith는 세 benchmark z-score 평균 기준이며 TB 2.0은 6.37). 막대는 12%를 끝으로 한 비례.'),
    body: flowCard([['95개 과제 생성 전략 비교', 'Qwen3-8B · 10K · GLM-4.7-AWQ 고정'], ['Top-4 원천 혼합', 'swe-smith · superuser · tezos · issue-tasks', 1], ['GPT-5 응답 길이로 과제 필터', '시험한 과제 필터 중 가장 큰 약 +3pp'], ['5턴 미만 궤적 제거 → 100K', 'terminus-2 harness', 1]])
      + proof(800, '④ 통제 비교: 같은 8B · 10K · teacher, 원천만 다름 (TB 2.0)', sv(40, 84, 920, 120, bars)
        + inner(40, 216, 920, 18, '5턴 이상 궤적 필터는 토큰을 145M으로 맞춰도 무작위 대비 평균 +3.5pp(TB 2.0 +3.8pp)입니다', 'b5 m')
        + inner(40, 284, 920, 18, 'headline: Qwen3-32B를 100K로 SFT하면 7개 benchmark 평균 44.8%(Nemotron-Terminal-32B 40.9%)', 'b5 m'))
      + tail5(768, 172, 'RL은 compute 때문에 8B에서만 했고, base 모델을 바꿔 보지 않았으며, 100K를 넘는 규모는 시험하지 않았습니다. 같은 과제에 rollout만 늘리면 31.6K에서 100K 사이에 정체해 과제 설명의 다양성이 병목입니다(Tezos는 고유 과제 997개)',
        '과제 원천은 생성량을 늘리기 전에 같은 모델 · teacher · 규모의 소규모 대조 실험으로 먼저 고릅니다') });
}
chg({ part: 'p3', sub: 'SETA: 변화', short: 'SETA 변화', ax: [0, 3],
  title: 'SETA는 실제 사람 질문을\n**검증된 RL 환경으로** 바꿨습니다',
  why: 'terminal 과제에는 SWE-bench의 PR · issue 같은 자연 근거가 없고, 기존 합성은 사람이 검증한 원천에 근거를 덜 두며 난이도 제어가 없습니다. 기존 8B RL은 Endless Terminals 6.7%, OpenThoughts-Agent v1 4.9%입니다',
  key: 'GRPO는 그룹 안 보상 분산이 있어야 배우므로, 실제 원천에 근거한 환경을 학습 모델의 pass rate에 맞춰 계속 옮겨야 한다고 봤습니다',
  head: '실제 작업 분포를 닮은 과제를 얻으려면?',
  left: ['원천: Unix &amp; Linux StackExchange 질문', ln(22, 60, 640, 20, '<b>질문</b>: "로그에서 ERROR가 든 줄만 세려면?"', 'b5') + code(22, 108, 640, ['채택 답: grep -c ERROR app.log'], 18)
    + ln(22, 220, 640, 21, '실행할 환경도 판정할 테스트도 없음', 'b8 am')],
  op: '질문 → 환경 · 지시 · 테스트 (Synth) + no-op · oracle 검증',
  right: ['SETA 환경', ln(22, 56, 660, 20, '<b>Dockerfile</b>: app.log를 만들어 넣음', 'b5') + ln(22, 100, 660, 20, '<b>지시</b> · <b>테스트</b>: count.txt 값을 확인', 'b5')
    + ln(22, 150, 660, 20, '<b>no-op</b>: 아무 행동 없이 통과하는 테스트 0개', 'b8 g') + ln(22, 194, 660, 20, '<b>oracle</b>: 정답 해답이 모든 테스트 통과', 'b8 g')
    + ln(22, 254, 660, 19, '모든 rollout이 실패하면 judge agent가 "너무 어려움" · "설계 결함"으로 나눔', 'b5 m')],
  foot: foot(pp('seta') + ' §1 · §2 · §3.2 · Table 3. 질문과 환경 내용은 설명용 예시.') });
{
  const ops = [['pass rate', 'Evol 연산자'], ['0.5 초과 (쉬움)', '난이도 상승'], ['0 초과 0.5 이하', '도메인 · 도구 전환'], ['0 (못 풂)', '난이도 하강']];
  const tb = ops.map((r, i) => (i ? L(0, i * 50 + 4, 600, i * 50 + 4) : '') + T(10, i * 50 + 36, r[0], { a: 'start', z: 19, b: i ? 600 : 700, c: i ? 'ink' : 'mute' }) + T(330, i * 50 + 36, r[1], { a: 'start', z: 19, b: 700, c: i ? 'g' : 'mute' })).join('');
  const W0 = 600, st = '<rect x="0" y="0" width="' + (W0 * 3255 / 4567).toFixed(1) + '" height="40" rx="6" style="fill:var(--soft2)"/><rect x="' + (W0 * 3255 / 4567 + 4).toFixed(1) + '" y="0" width="' + (W0 * 1312 / 4567 - 4).toFixed(1) + '" height="40" rx="6" style="fill:' + NEW + '"/>'
    + T(200, 27, 'Synth 3,255', { z: 18, b: 800 }) + T(W0 * 3255 / 4567 + 86, 27, 'Evol 1,312', { z: 18, b: 800, c: 'bg' });
  slides.push({ part: 'p3', sub: 'SETA: 구축', short: 'SETA 구축', ax: [0, 3],
    title: '근거가 없어 Q&amp;A를 환경으로 바꾸자\n**Qwen3-8B가 10.7%로** 올랐습니다',
    cues: [],
    foot: foot(pp('seta') + ' §1 · §3.1 · §4.1 · §4.2 Table 3 · §5. Qwen3-8B 값은 8회 평균(최고 run 12%). Synth 원천: Stack Overflow · Unix &amp; Linux SE · Ask Ubuntu · Kaggle · NL2Bash.'),
    body: cardS({ x: 120, y: 352, w: 660, h: 400, d: .2, head: '환경 4,567개와 Evol 연산자' }, sv(30, 76, 600, 210, tb) + sv(30, 300, 600, 50, st))
      + proof(800, '④ 통제 비교 없음: Synth와 Evol을 따로 학습한 실험이 없음', stat(40, 84, 440, '3.1 → 10.7', 'Qwen3-8B GRPO의 TB 2.0', true) + stat(500, 84, 440, '40.0 → 43.0', 'DeepSeek-V4-Flash pass@1 (CAMEL)', true)
        + inner(40, 236, 920, 18, '학습 조건: 4,567개 중 base에게 너무 어려운 환경을 빼고 560개를 균등 추출했습니다. DeepSeek-V4-Flash pass@5는 54 → 58입니다', 'b5 m'))
      + tail5(768, 172, 'oracle 해답과 테스트를 같은 agent가 만들어 지시에 없는 가정을 함께 품으면 no-op · oracle 검증이 잡지 못합니다. 모든 rollout이 실패한 과제는 judge가 따로 감사해 94개(약 2%)를 설계 결함으로 버렸고, 두 모델군에서만 확인했습니다',
        '실제 Q&amp;A 원천을 쓸 때도 학습 중 pass rate를 다시 재고 과제를 바꿔 넣습니다') });
}

/* ---------- PART 4 동적 환경 ---------- */
mapSlide(PMAPCFG, 'p4', 4, '동적 환경 갈래는 **과제를 키우거나 다시 지어**\n학습자를 따라갔습니다', '동적 환경 지도');
chg({ part: 'p4', sub: 'RST: 변화', short: 'RST 변화', ax: [4, 1],
  title: 'RST는 검증된 과제의 해답을 늘려\n**다음 라운드의 더 긴 과제로** 만들었습니다',
  why: '사람이 쓴 장기 terminal 과제는 과제당 수백~수천 달러가 들고, LLM이 직접 생성하면 지시 · 환경 · 해답 · verifier가 서로 어긋납니다. 지시부터 만드는 비재귀 방식의 3라운드 검증 통과율은 41.8%입니다',
  key: '실행되는 해답과 환경을 먼저 만들고 verifier · 지시를 그 동작에 맞추는 solution-first에, 검증된 과제를 다음 seed로 쓰는 재귀를 더하면 정합성을 지킨 채 길어진다고 봤습니다',
  head: '정합성을 지키며 과제를 길게 만들려면?',
  left: ['seed: 검증을 통과한 짧은 과제', ln(22, 60, 640, 20, '<b>지시</b>: ERROR 줄 수를 count.txt에', 'b5') + code(22, 104, 640, ['grep -c ERROR app.log > /out/count.txt'], 18)],
  op: '해답 확장 → 검증기 · 지시 재정렬 → 새 sandbox에서 검증(채택 과제가 다음 seed)', metric: 'TB 2, 같은 27B SFT', B: [42.70, '42.70 (LiteCoder)'], A: [46.82, '46.82'], keep: '같은 토큰으로 맞춘 Qwen3.5-27B SFT',
  right: ['다음 라운드 과제', code(22, 56, 660, ['grep -c ERROR app.log > /out/count.txt', '# + 시간대별 ERROR 집계 → errors.csv', '# + 상위 3개 시간대를 report.md로'], 18)
    + ln(22, 196, 660, 20, '<b>검증기 · 지시</b>: 늘어난 해답에 맞춰 다시 씀', 'b5') + ln(22, 260, 660, 20, '새 sandbox에서 통과해야 채택', 'b8 g')],
  foot: foot(pp('rst') + ' Abstract · §1 · §5.1 Table 3. 해답 내용은 설명용 예시. 막대는 구축 장 ④와 같은 값이고, Before 막대는 seed 과제가 아니라 공개 최고 LiteCoder. 막대는 0에서 시작.') });
{
  const pr = (y, lab, a, b, max, ta, tb, dn) => T(0, y + 26, lab, { a: 'start', z: 18, b: 700 })
    + '<rect x="190" y="' + y + '" width="' + (280 * a / max).toFixed(1) + '" height="30" rx="5" style="fill:var(--soft2)"/>' + T(200 + 280 * a / max, y + 22, 'R1 ' + ta, { a: 'start', z: 17, b: 600 })
    + '<rect x="190" y="' + (y + 36) + '" width="' + (280 * b / max).toFixed(1) + '" height="30" rx="5" style="fill:' + (dn ? SUB : BLUE) + '"/>' + T(200 + 280 * b / max, y + 58, 'R15 ' + tb, { a: 'start', z: 17, b: 800, c: dn ? 'amber' : 'blue' });
  const g = pr(0, '참조 해답 줄 수', 67, 374, 374, '67', '374') + pr(92, '실행 명령 수', 40, 244, 374, '40', '244') + pr(184, 'V4-Pro pass@4', 90, 2.5, 100, '90%', '2.5%', 1);
  const bars = vbars([['base', 41.20, 'var(--soft2)', '41.20'], ['Nemotron skill', 39.70, SUB, '39.70', 'amber'], ['LiteCoder', 42.70, 'var(--soft2)', '42.70'], ['RST', 46.82, BLUE, '46.82', 'blue']], 36, 11, 40, 225, 150, 170);
  slides.push({ part: 'p4', sub: 'RST: 구축', short: 'RST 구축', ax: [4, 1],
    title: '직접 생성은 어긋나 해답부터 늘려 재귀하자\n같은 토큰에서 **공개 최고보다 4.12점** 높습니다',
    cues: [],
    foot: foot(pp('rst') + ' Abstract · §5.1 Table 3 · §5.6 Table 5 · §5.7 Table 6 · §6 · Fig. 24. 4.12 = 46.82 − 42.70. 상대 이득을 초록은 20.0%(49.44 / 41.20 − 1), 결론은 11.82%로 달리 적어 절대값만 씀. 세로축은 36에서 자름.'),
    body: cardS({ x: 120, y: 352, w: 660, h: 400, d: .2, head: '라운드 1 → 15 (중앙값) · 37,484과제' }, sv(30, 84, 600, 260, g)
        + inner(30, 342, 600, 18, '과제당 약 $0.05 · 수율과 통과율은 라운드 내내 안정', 'b5 m'))
      + proof(800, '④ 통제 비교: 같은 토큰으로 맞춘 Qwen3.5-27B SFT (TB 2)', sv(40, 66, 920, 220, bars)
        + inner(40, 290, 920, 18, 'assistant-loss 토큰 36,363,275개. 생성 순서 통제(같은 생성 모델 · 연산자 · repair 예산): 3라운드 검증 통과율 41.8% → 74.1%. headline: agentic PPO TB 2 49.44%(base 41.20)', 'b5 m'))
      + tail5(768, 172, '원문에 한계 절은 없습니다. 결론은 유사도가 높은 꼬리가 있어 더 키울 때 중복 제거가 필요하다고 적고, DeepSeek-V4-Pro가 세 benchmark 모두에서 여전히 앞섭니다. RL 중 평균 verifier 보상은 약 0.11에서 0.14 남짓으로 낮게 오릅니다',
        '장기 과제가 필요하면 한 번에 생성하지 말고 재귀 확장으로 만듭니다') });
}
chg({ part: 'p4', sub: 'Terminal-Universe: 변화', short: 'TU 변화', ax: [0],
  title: 'Terminal-Universe는 고정된 궤적을\n**되감아 환경으로 복원했습니다**',
  why: 'agent 궤적은 대량으로 쌓였지만 실행 가능한 환경은 부족합니다. 섭동(CLI-Gym)은 모든 과제가 복구 과제라 원천 저장소에 묶이고, 과제 조건 합성(Endless Terminals · Tmax · CLI-Universe)은 workspace가 작고 깔끔합니다',
  key: '궤적은 한 번 고정된 시연이지만 환경은 여러 과제로 재질의되므로 키울 대상은 환경이고, 궤적의 도구 호출 기록이 그 환경을 복원할 정보를 이미 담고 있다고 봤습니다',
  head: '이미 쌓인 궤적을 SFT 재료가 아니라 환경 원천으로 쓰려면?',
  left: ['원천: 공개 terminal agent 궤적', code(22, 56, 640, ['read   app.log', 'write  parse.py', 'edit   config.yaml', 'run    pytest'], 18)
    + ln(22, 240, 640, 21, '한 번 고정된 시연이라 다른 과제를 낼 수 없음', 'b8 am')],
  op: '파일 연산을 시간 역순으로 되감기 + completion agent', metric: 'TB 2.1, 같은 27B SFT', B: [40.3, '40.3 (원본 궤적)'], A: [52.9, '52.9 (다시 푼 궤적)'], keep: 'Qwen3.5-27B · 같은 35.8k 과제(base 46.2)',
  right: ['복원한 workspace', ln(22, 56, 660, 20, '<b>손대기 전 상태</b>: parse.py 없음 · config.yaml 원본', 'b5') + ln(22, 104, 660, 20, '<b>completion agent</b>: 빠진 파일 · 의존성 채움', 'b5')
    + ln(22, 172, 660, 19, '재질의 네 갈래', 'b7 m') + ln(22, 206, 660, 19, '의도 복원 · 같은 workspace 새 과제', 'b8 g') + ln(22, 244, 660, 19, 'workspace 간 의존 과제 · 다회 사용자 세션', 'b8 g')],
  foot: foot(pp('tu') + ' Abstract · §1 · §6.1 Table 4. 원문에 기존 방식의 결함 수치는 없음. 궤적 내용은 설명용 예시. 막대는 통념 반례 장과 같은 값이고 0에서 시작.') });
/* 통념 반례 장: 쌓인 궤적을 그대로 SFT하면 base보다 낮다 */
{
  const bars = vbars([['base', 46.2, 'var(--soft2)', '46.2'], ['원본 궤적 SFT', 40.3, SUB, '40.3', 'amber'], ['복원 환경에서 다시 푼 궤적', 52.9, BLUE, '52.9', 'blue']], 30, 8, 60, 290, 200, 260);
  slides.push({ part: 'p4', sub: 'Terminal-Universe: 통념 반례', short: 'TU 반례',
    title: '통념: 쌓인 궤적은 그대로 SFT 재료가 됩니다 →\nTerminal-Universe: 그대로 SFT하면 **base보다 낮습니다**',
    cues: [],
    foot: foot(pp('tu') + ' §3.3 각주 1 · §6.1 Table 4. 세로축은 30에서 자름.'),
    body: cardS({ x: 120, y: 352, w: 1000, h: 588, d: .2, cls: 'gl', head: '④ 통제 비교: 같은 Qwen3.5-27B · 35.8k 과제, 궤적만 다름' }, sv(40, 80, 920, 340, bars)
        + inner(40, 460, 920, 19, '<b class="g">그래서</b> 보유한 agent 궤적은 SFT 데이터보다 환경 원천으로 먼저 검토합니다', 'b5'))
      + cardS({ x: 1140, y: 352, w: 660, h: 588, d: .35, head: '조건과 단서' },
        inner(36, 84, 588, 19, 'TB 2.1, Terminus2-XML harness 기준입니다. Claude Code harness에서도 base 47.8 · 원본 33.0 · 다시 푼 궤적 51.3으로 같은 방향입니다', 'b5')
        + inner(36, 190, 588, 19, '<b>단서</b>: 다시 푼 궤적은 원래 agent가 아니라 더 강한 teacher(Qwen3.7-Max)가 만들어, 궤적과 환경의 차이에 teacher 차이가 섞여 있습니다', 'b5 m')
        + inner(36, 330, 588, 19, '원문 해석도 "일관된 teacher policy로 시연을 다시 만드는 편"이 더 효과적이라는 제안입니다', 'b5 m')) });
}
{
  const fun = hbar(0, 10, 210, 280, '궤적', 1, '359,593', 'var(--soft2)') + hbar(0, 70, 210, 280, '복원 환경', 68263 / 359593, '68,263', 'var(--soft2)') + hbar(0, 130, 210, 280, '충분성 통과', 37273 / 359593, '37,273', BLUE);
  const bars = vbars([['base', 46.2, 'var(--soft2)', '46.2'], ['전체 혼합 32.0k', 58.1, BLUE, '58.1', 'blue']], 30, 4.5, 120, 300, 180, 180);
  slides.push({ part: 'p4', sub: 'Terminal-Universe: 구축', short: 'TU 구축', ax: [0],
    title: '합성 workspace가 작고 깔끔해 궤적에서 복원하자\n27B **TB 2.1이 11.9점** 올랐습니다',
    cues: [],
    foot: foot(pp('tu') + ' §3.1 · §4.2 · §5.2 Table 3 · §6.3 Table 6 · §7 · 부록 A Table 12. 충분성 통과 = 과제에 필요한 프로젝트 맥락이 충분하다고 판정된 환경. +11.9 = 58.1 − 46.2. 막대는 궤적 수에 대한 비례, 세로축은 30에서 자름.'),
    body: cardS({ x: 120, y: 352, w: 660, h: 400, d: .2, head: '궤적 → 환경' }, sv(30, 90, 600, 190, fun)
        + inner(30, 290, 600, 18, '복원 뒤 오염 · 중복 제거와 충분성 판정을 거칩니다', 'b5 m'))
      + proof(800, '④ headline: Qwen3.5-27B, 전체 혼합 SFT (TB 2.1)', sv(40, 66, 920, 250, bars)
        + inner(40, 300, 920, 18, 'Terminus2-XML harness. verifier 필터 통제(Cross-WS): 거르지 않은 7.1k 53.2 → 거른 3.5k 55.4. 궤적 출처 통제는 앞 장', 'b5 m'))
      + tail5(768, 172, '한 teacher가 과제 · 해답 · verifier를 모두 만들어, 해답의 오류를 같은 teacher의 테스트가 놓칠 수 있다고 원문이 밝힙니다. 모든 workspace에 표준 Ubuntu 24.04 컨테이너를 써 특수 의존성 과제의 충실도가 낮고, 복원 분포는 모은 원천 궤적의 범위에 묶입니다',
        '복원 환경으로 새 과제를 만들 때도 verifier를 해답과 다른 작성자나 모델로 감사합니다') });
}
{
  const loop = B(0, 0, 300, 64, 'var(--soft2)', 'var(--soft)', 8) + T(150, 40, 'solver rollout', { z: 20, b: 800 })
    + AR(300, 32, 356, 32, BLUE, 2.5) + B(358, 0, 300, 64, BLUE, 'var(--bs)', 8) + T(508, 40, 'proposer가 환경 빌드', { z: 20, b: 800, c: 'blue' })
    + AR(508, 64, 508, 116, BLUE, 2.5) + B(358, 118, 300, 64, BLUE, 'var(--bs)', 8) + T(508, 158, '검증 · 보상 구간', { z: 20, b: 800, c: 'blue' })
    + AR(358, 150, 302, 150, BLUE, 2.5) + B(0, 118, 300, 64, 'var(--soft2)', 'var(--soft)', 8) + T(150, 158, 'solver 학습', { z: 20, b: 800 })
    + AR(150, 118, 150, 66, BLUE, 2.5);
  chg({ part: 'p4', sub: 'AutoEnvScaling: 변화', short: 'AES 변화', ax: [3],
    title: 'AutoEnvScaling은 정적 풀을\n**solver를 보고 짓는 환경으로** 바꿨습니다',
    why: 'RL 환경은 대부분 연구자가 설계해 공급이 연구자 작업 속도에 묶입니다. Tmax 같은 pipeline 합성 풀은 학습 전에 고정돼 agent가 자라도 적응하지 않고, prompt만으로 생성하면 유효 환경 비율이 DeepSeek-V4-Flash 3.5%입니다',
    key: '환경을 짓는 일도 코드 작성 · 디버깅이라 terminal 과제라고 봤습니다. agent가 sandbox 안에서 solver rollout을 읽고 빌드 · 테스트하면 유효 환경이 늘고 학습자에 맞는 curriculum이 됩니다',
    head: '환경 공급을 연구자 작업 속도에서 떼어 내려면?',
    left: ['Tmax 정적 풀', ln(22, 60, 640, 21, '<b>생성</b>: 연구자가 설계한 recipe로 미리 만듦', 'b5') + ln(22, 116, 640, 21, '<b>학습 중</b>: 풀은 바뀌지 않음', 'b5')],
    op: '환경 설계 자체를 terminal 과제로', metric: 'TB 2.1, 같은 proposer', B: [34.6, '34.6 (Tmax 풀)'], A: [38.9, '38.9'], keep: 'proposer GPT-5.6-sol · solver 35B-A3B',
    right: ['AutoEnvScaling 루프', sv(22, 56, 660, 190, loop) + ln(22, 268, 660, 20, 'open-weight 모델이면 한 policy가 두 역할을 함께 학습', 'b8 g')],
    foot: foot(pp('aes') + ' Abstract · §1 · Table 2 · §4.1. 막대는 구축 장 ④ 표의 35B-A3B · GPT-5.6-sol 행이고 0에서 시작.') });
}
{
  const chk = [['reference 해답', '만점'], ['빈 해답', '보상 절반 미만'], ['solver 평균 보상', '0.25 ~ 0.75, 시도마다 다름']];
  const tb = mtab([['solver · proposer', 'Tmax 풀', 'AutoEnv', '피드백 없음'], ['9B · GPT-5.6-sol', '27.2', '33.5', '—'], ['9B · Claude Opus 5', '29.2', '36.6', '—'], ['35B-A3B · GPT-5.6-sol', '34.6', '38.9', '35.3'], ['35B-A3B · Claude Opus 5', '35.5', '39.3', '32.6']], [0, 400, 560, 720], 920, (i, j) => i > 0 && j === 2);
  slides.push({ part: 'p4', sub: 'AutoEnvScaling: 구축', short: 'AES 구축', ax: [3],
    title: '고정 풀은 학습자를 못 따라가 solver를 보고 짓자\n같은 proposer에서 **35B가 4.3점** 올랐습니다',
    cues: [],
    foot: foot(pp('aes') + ' Abstract · §3.2 · §4.1 Table 2 · §4.2 Table 3 · 부록 A.1. 4.3 = 38.9 − 34.6. 25배 ≈ 89.0 / 3.5. 75% = 1 − 0.02 / 0.08(반올림된 비용). 피드백 없음 = proposer에서 solver 궤적을 뺀 경우.'),
    body: cardS({ x: 120, y: 352, w: 660, h: 400, d: .2, head: 'Harbor 환경이 학습 풀에 드는 조건' }, chk.map((c, i) => '<div class="abs" style="left:30px;right:30px;top:' + (80 + i * 96) + 'px;height:84px;border-radius:12px;background:var(--soft)"></div>'
      + inner(52, 90 + i * 96, 560, 19, c[0], 'b8') + inner(52, 124 + i * 96, 560, 19, c[1], 'b7 bl')).join(''))
      + proof(800, '④ 통제 비교: 같은 proposer의 Tmax 풀 대비 (TB 2.1)', sv(40, 68, 920, 250, tb)
        + inner(40, 318, 920, 18, 'Tmax 풀은 같은 proposer가 다시 만들고 step을 맞췄습니다. 생성 단계 25배 · 비용 75% 절감은 DeepSeek-V4-Flash(3.5% → 89.0%) 기준이고 Claude Opus 5(1.6배) · GPT-6-astra(1.5배)는 비용이 오릅니다', 'b5 m'))
      + tail5(768, 172, '검증을 통과해도 환경이 맞다는 보장이 없습니다. reference · no-op 검사는 agent 행동의 일부만 덮어 생성된 테스트가 틀린 해답을 통과시키거나 맞는 해답을 거부할 수 있습니다. TB 4.0은 1.6 → 3.2로 여전히 낮고, 더 긴 학습과 다른 도메인의 학습 이득은 보이지 않았습니다',
        '학습자 적응 환경은 prompt 생성 대신 agent가 빌드하고 테스트하게 맡깁니다') });
}

/* ---------- PART 5 정리 ---------- */
{
  const H = ['데이터', '연도', '갈래', '깊게 판 축', '원천', '규모'];
  const cols = [250, 80, 150, 160, 560, 440];
  const A = [H, ['Endless Terminals', '2026', '출발점', '원천 · 검증', 'LLM이 생성한 과제 · 컨테이너 · 테스트', '3,255과제'],
    ['CLI-Gym', '2026', '출발점', '원천', '건강한 환경 이력의 역전', '1,655과제'],
    ['Nemotron-Terminal', '2026', '출발점', '원천', '수학 · 코드 · SWE 변환 + seed · skill 합성', '490,520 샘플 (합산)'],
    ['CLI-Universe', '2026', '검증 · 원천', '정합 · 검증', 'taxonomy 조합 + 기술 자료 근거화', '6,000 궤적'],
    ['Tmax', '2026', '검증 · 원천', '난도 · 검증', '난이도 축 · persona · verifier 샘플링', '13,565과제'],
    ['OpenThoughts-Agent', '2026', '검증 · 원천', '원천', 'swe-smith · StackExchange · issue-tasks', '100K'],
    ['SETA', '2026', '검증 · 원천', '원천 · 난도', 'Stack Overflow 등 실제 질문 · NL2Bash', '4,567환경']];
  slides.push({ part: 'p5', sub: '요약표 ① 출발점 · 검증 · 원천', short: '요약 ①', cues: [],
    title: '출발점은 자동 생산을 열었고\n**상반기 갈래는 검증과 원천 선택을** 다졌습니다',
    foot: foot('490,520은 논문 표 5의 adapter와 합성 샘플 합산.'),
    body: table(120, 352, cols, A, 68, 19, (i, j) => j === 3 && i > 0, .2) });
  const Bt = [H, ['RST', '2026', '동적 환경', '길이 · 정합', '검증된 seed의 15라운드 재귀 확장', '37,484과제'],
    ['Terminal-Universe', '2026', '동적 환경', '원천', '궤적 359,593건의 파일 연산 역재생', '37,273환경'],
    ['AutoEnvScaling', '2026', '동적 환경', '난도', 'solver rollout을 본 proposer agent', '유효 환경 비율 최대 25배 (V4-Flash)']];
  slides.push({ part: 'p5', sub: '요약표 ② 동적 환경', short: '요약 ②', cues: [],
    title: '하반기 갈래는 과제를 길게 키우거나\n**궤적과 학습자에서 환경을** 새로 지었습니다',
    foot: foot('25배는 DeepSeek-V4-Flash 기준(AutoEnvScaling Table 2, 3.5% → 89.0%).'),
    body: table(120, 352, cols, Bt, 80, 20, (i, j) => j === 3 && i > 0, .2) });
}
{
  const rows = [['모델', '과제 원천', '궤적 · 형식', '규모'],
    ['Nemotron 3 Nano', 'Terminal Bench 기반 과제 · 코딩 · 수학 · long-context 변환 · 합성 · SWE-smith', 'Terminus-1/2 · Qwen3-Coder-480B · Kimi-K2', '비공개'],
    ['Nemotron 3 Ultra', 'OpenCodeReasoning · OpenMathReasoning · SWE 데이터 seed → 변환 + DeepSeek-V3.2 합성', 'Harbor Terminus-2 · DeepSeek-V3.2', '약 370K 대화'],
    ['GLM-5', '실제 SWE · terminal 시나리오 seed → 초안 · 구현 · 개선, 웹 코퍼스', 'Harbor 형식 · Docker 구축 정확도 90% 이상', '수천 개'],
    ['MiniMax-M2', 'Terminal-Gym: Stack Overflow 질문 → Dockerfile · 테스트 수리 루프', '난이도: reference solver pass rate · 수리 횟수', '비공개'],
    ['OpenThoughts-Agent', 'swe-smith · StackExchange · issue-tasks', 'terminus-2 · GLM-4.7-AWQ', '100K']];
  slides.push({ part: 'p5', sub: '2026년 12월 채택 ① 공개 recipe', short: '채택: recipe',
    title: '공개 recipe는 Harbor 형식 과제를\n**변환 · 실제 질문 · 합성으로** 채웁니다',
    cues: [cue('읽는 법', '"비공개"는 보고서에 terminal 과제 · 궤적 수가 없는 경우이고, "수천 개"는 GLM-5 원문 표현입니다')],
    foot: foot('Nemotron 3 Nano, 2025, arXiv:2512.20848 · Nemotron 3 Ultra, 2026, arXiv:2606.15007 · GLM-5, 2026, arXiv:2602.15763 · MiniMax-M2, 2026, arXiv:2605.26494 · ' + pp('ota') + '.'),
    body: table(120, 352, [250, 740, 440, 210], rows, 96, 19, (i, j) => j === 3 && i === 2, .2) });
}
{
  const SRC = ['데이터 변환', '실제 Q&amp;A', 'LLM 합성', 'SWE 과제'];
  const M = [['Nemotron 3 Nano', [1, 0, 1, 1]], ['Nemotron 3 Ultra', [1, 0, 1, 1]], ['GLM-5', [0, 0, 1, 1]], ['MiniMax-M2', [0, 1, 0, 0]], ['OpenThoughts-Agent', [0, 1, 0, 1]]];
  const cx = (j) => 300 + j * 165;
  let g = SRC.map((s, j) => T(cx(j) + 72, 24, s, { z: 18, b: 700, c: 'mute' })).join('');
  g += M.map((m, i) => { const y = 44 + i * 66;
    return T(0, y + 38, m[0], { a: 'start', z: 20, b: 800 }) + m[1].map((v, j) => B(cx(j), y + 8, 145, 46, v ? NEW : 'var(--soft2)', v ? 'var(--gs)' : 'var(--soft)', 8)
      + (v ? T(cx(j) + 72, y + 38, '사용', { z: 18, b: 700, c: 'g' }) : '')).join(''); }).join('');
  slides.push({ part: 'p5', sub: '2026년 12월 채택 ② 공통 틀', short: '채택: 공통 틀',
    title: '공통 틀은 원천 혼합을 Harbor 과제로 만들어\n**Terminus-2로 궤적을** 뽑는 것입니다',
    cues: [cue('그래서', '새 데이터는 Harbor 형식으로 내야 공개 recipe와 바로 섞을 수 있습니다')],
    foot: foot('Nemotron 3 Nano는 Terminal Bench 형식과 Terminus-1/2, GLM-5는 Harbor 형식만 보고. SWE 과제 = SWE-smith · SWE-bench 계열 seed 또는 실제 SWE 시나리오.'),
    body: cardS({ x: 120, y: 352, w: 1050, h: 588, d: .2, head: '모델별 과제 원천' }, sv(40, 90, 970, 420, g))
      + cardS({ x: 1195, y: 352, w: 605, h: 588, d: .4, cls: 'gl', head: '공통 틀' }, sv(40, 96, 525, 420, flow(0, 0, 525, [['원천 혼합', '변환 · 실제 Q&amp;A · 합성'], ['Harbor 형식 과제', 'Docker 환경 · 지시 · 과제별 테스트', 1], ['Terminus 계열 harness', '궤적 생성', 1]], 140))) });
}
/* 남은 문제 */
{
  slides.push({ part: 'p5', sub: '남은 문제 ① 학습자에 맞춘 진화', short: '남은 문제: 진화',
    title: '남은 문제 하나는 학습자가 자라는 만큼\n**환경을 싸게 계속 진화시키는 것입니다**',
    cues: [cue('그래서', '정적 풀의 pass rate 분포를 주기적으로 보고 환경 진화 시점을 정합니다')],
    foot: foot('Environment Evolution for Terminal Agents, 2026, arXiv:2609.04128 · Recursive Task Evolution, 2026, arXiv:2612.10994.'),
    body: cardS({ x: 120, y: 352, w: 825, h: 588, d: .2, head: 'Environment Evolution: rollout 없이 진화' },
      inner(40, 90, 745, 20, '대상 policy의 rollout 없이(off-policy) 환경 난이도를 세대마다 올리고, 세대 순서대로 학습에 투입합니다', 'b5')
      + inner(40, 220, 745, 19, '진화 방향', 'b7 m') + inner(40, 256, 745, 22, 'scenario · skill · length', 'b8 g')
      + inner(40, 340, 745, 19, 'on-policy rollout에 기대는 공진화 방식의 비용을 겨냥합니다', 'b5 m'))
      + cardS({ x: 970, y: 352, w: 830, h: 588, d: .4, cls: 'gl', head: 'Recursive Task Evolution: 학습자에 접붙이기' },
        inner(40, 90, 750, 20, '<b>skill grafting</b>: 모델이 못 쓰는 skill을 기존 과제에 붙입니다', 'b5')
        + inner(40, 170, 750, 20, '<b>state grafting</b>: 모델이 도달한 중간 상태에서 새 과제를 엽니다', 'b5')
        + inner(40, 250, 750, 20, '환경 빌더와 verifier 작성자를 나눠 같은 작성자의 오류 상관을 줄입니다', 'b5 m')
        + stat(40, 380, 750, '2026-12', '제출 (이 deck의 가장 최근 지점)')) });
}
{
  const C = [['FACET', '컨테이너 상태를 기준으로 정합', '실행 환경을 먼저 지은 뒤 그 상태를 지시 · 해답 · verifier의 공통 근거로 씁니다', null],
    ['Meta-Task', '합성 자체를 terminal 과제로', 'agent가 실제 컨테이너 안에서 과제를 생성 · 실행 · 검증합니다', ['4.1% → 31.8%', 'Qwen3-32B TB 2.0, 궤적 3,221개']],
    ['TEV', '숨은 정답 세계와 진행도 보상', '정답 세계에서 과제 · 입력 · 검증기 · 진행도 potential을 파생해 매 step dense 보상을 줍니다', ['1,170', '검증된 장기 과제 환경']]];
  slides.push({ part: 'p5', sub: '남은 문제 ② 정합성과 dense 보상', short: '남은 문제: 정합',
    title: '다른 하나는 네 산출물을 한 상태에서 맞추고\n**이진 보상을 진행도 보상으로** 바꾸는 것입니다',
    cues: [cue('그래서', '장기 과제의 RL 신호가 약하면 이진 보상 대신 진행도 보상을 검토합니다')],
    foot: foot('FACET, 2026, arXiv:2608.18580 · Meta-Task, 2026, arXiv:2607.27929 (Qwen3-14B는 22.5%) · TEV, 2026, arXiv:2610.18868.'),
    body: C.map((c, i) => cardS({ x: 120 + i * 570, y: 352, w: 540, h: 470, d: .2 + i * .12, cls: i ? 'gl' : '', head: c[0] },
      inner(30, 86, 480, 21, c[1], 'b8') + sep(150) + inner(30, 172, 480, 19, c[2], 'b5')
      + (c[3] ? stat(30, 318, 480, c[3][0], c[3][1], true) : ''))).join('')
 });
}

/* ---------- 마무리 ---------- */
slides.push({ part: 'end', plain: true, title: '마무리', short: '마무리', cues: [],
  body: el({ cls: 'end-t' }, '끝') });

/* 데이터 장마다 오른쪽 위에 축 띠를 붙인다 */
slides.forEach((sl) => { if (sl.ax) { sl.body += axBand(sl.ax); delete sl.ax; } });

window.DECK = { parts: PARTS, slides };
