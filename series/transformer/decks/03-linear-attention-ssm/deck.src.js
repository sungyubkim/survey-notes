/* Linear Attention / SSM deck.
 * 이 파일이 원본이고 deck.js는 tools/texify.mjs가 TeX 수식을 MathJax SVG로 미리 렌더해 만든다.
 * 표기는 열벡터 관례로 통일한다: 상태 S_t ∈ R^{d_k×d_v}, 읽기 o_t = S_t^T q_t.
 * 방법별 장에서 초록(g)은 바로 앞 방법에 없던 항이고, 호박색(am)은 같은 장 안에서 초록과 구별할 두 번째 대상이다. */
const NEW = 'var(--g)', SUB = 'var(--amber)';
/* 사용자 승인 예외(2026-12-19): 엔진 팔레트에 파란색이 없어 delta 갈래 표시에만 --blue와 반투명 --bs를 쓴다.
 * 엔진 shell.css와 같은 선택자(:root, :root[data-theme=light])로 두 테마 값을 정의한다. 이 밖의 새 색 값은 쓰지 않는다. */
document.head.insertAdjacentHTML('beforeend', '<style>:root{--blue:#5AA9FF;--bs:rgba(90,169,255,.16)}:root[data-theme=light]{--blue:#1E64C8;--bs:rgba(30,100,200,.12)}.bl{color:var(--blue)}</style>');
const BLUE = 'var(--blue)';

const DIMC = { '1': '#8a8a8e', 'd-k': '#0a84ff', 'd-v': '#ff9f0a', 'N': '#30d158', 'L': '#bf5af2', 'C': '#ff375f', 'T': '#40c8e0', 't': '#ac8e68', 'D': '#40c8e0', 'B': '#ff375f', 'P': '#bf5af2', 'R': '#ff375f', '2': '#ac8e68' };
/*@include deck-common*/
const PARTS = [
  { id: 'cover', tag: '', name: '표지' },
  { id: 'p1', tag: 'PART 1', name: '개요' },
  { id: 'p2', tag: 'PART 2', name: '커널 갈래' },
  { id: 'p3', tag: 'PART 3', name: 'SSM 갈래' },
  { id: 'p4', tag: 'PART 4', name: 'delta 갈래' },
  { id: 'p5', tag: 'PART 5', name: '정리' },
  { id: 'end', tag: '', name: '마무리' },
];
const cue = (k, h) => ({ k, h: '<span style="word-break:keep-all">' + h + '</span>', s: 0 });
const foot = (s) => '<span class="m">* ' + s + '</span>';
const slides = [];

/* ---------- 조립 부품 ---------- */
const KEEP = 'word-break:keep-all;letter-spacing:-.02em;';
const inner = (x, y, w, size, html, cls) => '<div class="abs ' + (cls || 'b5') + '" style="left:' + x + 'px;top:' + y + 'px;width:' + w + 'px;font-size:' + size + 'px;line-height:1.45;' + KEEP + '">' + html + '</div>';
const svg = (x, y, w, h, s) => '<div class="abs" style="left:' + x + 'px;top:' + y + 'px;width:' + w + 'px;height:' + h + 'px"><svg viewBox="0 0 ' + w + ' ' + h + '" width="' + w + '" height="' + h + '" style="font-family:inherit;overflow:visible">' + s + '</svg></div>';
const T = (x, y, s, o) => { o = o || {}; return '<text x="' + x + '" y="' + y + '" text-anchor="' + (o.a || 'middle') + '" font-size="' + (o.z || 22) + '" font-weight="' + (o.b || 600) + '" style="letter-spacing:-.02em;fill:var(--' + (o.c || 'ink') + ')">' + s + '</text>'; };
const G = (d, s) => '<g data-b="0" class="fade" style="--d:' + d.toFixed(2) + 's">' + s + '</g>';
const L = (x1, y1, x2, y2, st) => '<line x1="' + x1 + '" y1="' + y1 + '" x2="' + x2 + '" y2="' + y2 + '" style="' + (st || 'stroke:var(--line);stroke-width:1.5') + '"/>';
const B = (x, y, w, h, c, f, r, dash) => '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="' + (r == null ? 8 : r) + '" style="fill:' + (f || 'var(--soft)') + ';stroke:' + (c || 'var(--soft2)') + ';stroke-width:2' + (dash ? ';stroke-dasharray:7 5' : '') + '"/>';
const AR = (x1, y1, x2, y2, c, w) => { const a = Math.atan2(y2 - y1, x2 - x1), q = (t, r) => (x2 - r * Math.cos(a + t)).toFixed(1) + ',' + (y2 - r * Math.sin(a + t)).toFixed(1); return L(x1, y1, x2 - 8 * Math.cos(a), y2 - 8 * Math.sin(a), 'stroke:' + (c || 'var(--mute)') + ';stroke-width:' + (w || 3)) + '<polygon points="' + x2 + ',' + y2 + ' ' + q(.45, 15) + ' ' + q(-.45, 15) + '" style="fill:' + (c || 'var(--mute)') + '"/>'; };
/* SVG 도식 안의 라벨. parts는 글자 문자열과 미리 렌더한 TeX 문자열을 섞은 배열이다.
 * TeX는 MathJax SVG를 중첩 svg로 옮겨 기준선(y)에 맞추고, 글자 폭은 글자 종류별 근사치로 잡아 이어 붙인다.
 * 색은 엔진 class(g, m, am, w)로 정해 TeX의 currentColor와 글자 fill을 함께 바꾼다. */
const CLS = { ink: 'w', mute: 'm', g: 'g', amber: 'am', blue: 'bl' };
const isTex = (p) => p.indexOf('<span class="tex') === 0;
const vb = (t) => t.match(/viewBox="([^"]+)"/)[1].split(' ').map(Number);
const textW = (s, z) => Array.from(s).reduce((a, ch) => a + z * (/[\uac00-\ud7a3\u2460-\u2473]/.test(ch) ? 1 : /\s/.test(ch) ? .3 : /[A-Z]/.test(ch) ? .7 : /[a-z0-9]/.test(ch) ? .58 : .45), 0);
/* MathJax 글리프는 같은 font-size의 한글보다 작게 보여 SVG 안에서는 1.15배로 맞춘다 */
const MS = 1.15;
const partW = (p, z) => isTex(p) ? vb(p)[2] / 1000 * z * MS : textW(p, z);
const texSvg = (t, x, y, z) => { const v = vb(t), body = t.slice(t.indexOf('>', t.indexOf('<svg')) + 1, t.lastIndexOf('</svg>'));
  return '<svg x="' + x.toFixed(1) + '" y="' + (y + v[1] / 1000 * z).toFixed(1) + '" width="' + (v[2] / 1000 * z).toFixed(1) + '" height="' + (v[3] / 1000 * z).toFixed(1) + '" viewBox="' + v.join(' ') + '" overflow="visible">' + body + '</svg>'; };
const ML = (x, y, parts, o) => { o = o || {}; const z = o.z || 22, ps = [].concat(parts);
  if (!ps.some(isTex)) return T(x, y, ps.join(''), o);
  const ws = ps.map((p) => partW(p, z)), W = ws.reduce((a, b) => a + b, 0);
  let cx = x - (o.a === 'start' ? 0 : o.a === 'end' ? W : W / 2), s = '';
  ps.forEach((p, i) => { s += isTex(p) ? texSvg(p, cx, y, z * MS) : '<text x="' + cx.toFixed(1) + '" y="' + y + '" font-size="' + z + '" font-weight="' + (o.b || 600) + '" style="letter-spacing:-.02em;fill:currentColor">' + p.replace(/ /g, '\u00a0') + '</text>'; cx += ws[i]; });
  return '<g class="' + CLS[o.c || 'ink'] + '">' + s + '</g>'; };
/* 글자만 있는 라벨은 자연 폭으로, TeX가 섞인 라벨은 글자 폭을 넉넉히 추정해 TeX와 겹치지 않게 한다 */
/* 칸 n×m 히트맵. f(i,j)가 0~1이면 초록 농도, 음수면 빈칸. c는 채울 색 */
const heat = (x, y, n, m, cs, f, c) => { let s = ''; for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const v = f(i, j); s += '<rect x="' + (x + j * cs) + '" y="' + (y + i * cs) + '" width="' + (cs - 2) + '" height="' + (cs - 2) + '" rx="2" style="fill:' + (v < 0 ? 'var(--soft)' : (typeof c === 'function' ? c(i, j) : (c || NEW))) + ';fill-opacity:' + (v < 0 ? 1 : Math.max(.06, v).toFixed(2)) + '"/>'; } return s; };
/* 엔진의 카드 머리글은 flex라 안쪽 요소가 따로 떨어지므로 span 하나로 감싼다 */
const cardS = (o, h) => card(o.head ? Object.assign({}, o, { head: '<span>' + o.head + '</span>' }) : o, h);
/* 앞 방법과 이번 방법의 식을 위아래로 둔 카드 */
/* gap: 행 간격. 크기 라벨을 단 식은 라벨 자리(약 50px)까지 110 이상을 준다 */
const eqCard = (y, rows, d, gap) => { gap = gap || 66; return cardS({ x: 120, y, w: 1680, h: 34 + rows.length * gap, d: d || .2 },
  rows.map((r, i) => inner(34, 30 + i * gap, 290, 22, r[0], i === rows.length - 1 ? 'b8' : 'b7 m') + inner(330, 20 + i * gap, 1320, 31, r[1], i === rows.length - 1 ? 'b5 nw' : 'b5 m nw')).join('')); };
const paper = (name, year, id, extra) => name + ', ' + year + ', arXiv:' + id + (extra ? '. ' + extra : '');

/* 유도 장: 큰 식 한 줄이 단계마다 바뀌고, 설명은 식 안의 \underbrace·\boxed 라벨이 맡는다.
 * 엔진의 data-b는 나타나기만 지원하므로 앞 단계 식은 다음 단계에서 배경색 반투명 판을 덮어 흐리게 남기고, 새 식은 그 아래 같은 x에 둔다.
 * rows: [식, 단계, 줄 높이]. fig: 오른쪽 미니 그림(카드 안 좌표의 html), extra: 카드 밖에 붙일 html(표 등). MathJax는 \text 안 한글을 serif로 그리므로 본문 글꼴로 바꾸고, 글자 칸(1000)을 채우도록 크기를 맞춘다.
 * \mathclap 라벨은 식 폭 밖으로 나가므로 가장 바깥 svg만 잘라 내지 않게 한다(안쪽 svg는 늘어나는 괄호 조각이라 잘라야 한다) */
const KT = (s) => s.replace(/font-size="884px" font-family="serif"/g, 'font-size="1000px" font-family="inherit"').replace('<svg ', '<svg overflow="visible" ');
const veil = (l, t, w, h) => '<div class="abs" style="left:' + l + 'px;top:' + t + 'px;width:' + w + 'px;height:' + h + 'px;background:var(--bg);opacity:.62;border-radius:10px"></div>';
/* nar가 있으면(논문 첫 장) 오른쪽 NC 카드에 막힌 지점·핵심 통찰을 두고, 식 카드를 1180 폭으로 줄인다.
 * 이때 식 글자는 zr배(줄 높이는 그대로), 오른쪽 미니 그림(1170px 자리, 폭 470)은 fk배로 줄여 식 오른쪽에 붙인다 */
const drv = (o) => { const nar = !!o.nar, fk = o.fk || .72, zr = nar ? (o.zr || (o.fig ? .8 : 1)) : 1, lw = nar ? (o.nlw || (o.fig ? 770 : 1100)) : (o.lw || 1060);
  let y = o.top || 88;
  const body = o.rows.map((r, i) => { const h = r[2] || 120, nx = o.rows.map((q) => q[1]).filter((b) => b > r[1]), s = Hs(r[1], inner(44, y, lw, (o.z || 30) * zr, KT(r[0]), 'b5 nw'))
    + (nx.length ? Hs(Math.min.apply(null, nx), veil(24, y - 8, lw + (nar ? 16 : 40), h - 4)) : ''); y += h; return s; }).join('');
  let fig = o.fig || '';
  if (nar && fig) fig = fig.replace(/^<div class="abs" style="left:\d+px;top:\d+px">/, '<div class="abs" style="left:' + (1180 - 470 * fk - 24).toFixed(0) + 'px;top:' + (84 + 490 * (1 - fk) / 2).toFixed(0) + 'px;transform:scale(' + fk + ');transform-origin:0 0">');
  slides.push({ part: o.part, sub: o.sub, title: o.title, short: o.short, steps: o.steps, cues: o.cues, foot: o.foot,
    body: cardS({ x: 120, y: 352, w: nar ? 1180 : (o.w || 1680), h: 588, d: .2, cls: 'gl', head: o.head }, body + fig) + (nar ? NC(1325, 352, 475, 588, o.nar) : '') + (o.extra || '') }); };
/* 논문 서사 부품(Speculative Decoding deck과 같음): 첫 장에 막힌 지점(p)·핵심 통찰(i), 마지막 장에 근거(e)·남은 한계(l)를 화면 본문으로 둔다.
 * 글 높이는 글자 폭 근사(textW)로 줄 수를 어림해 위에서부터 쌓는다. NC는 세로 카드, NS는 무대 아래(y = 940)에 붙는 가로 띠(ws = 칸 너비) */
const NAR = { p: '막힌 지점', i: '핵심 통찰', e: '근거', l: '남은 한계' };
const hr = (t) => '<div class="abs" style="left:30px;right:30px;top:' + t + 'px;border-top:1.5px solid var(--line)"></div>';
const nH = (h, w, z) => { z = z || 19; return 30 + Math.max(1, Math.ceil(textW(h.replace(/<[^>]+>/g, ''), z) * 1.06 / w)) * z * 1.45; };
const nItem = (x, y, w, it, z) => inner(x, y, w, 17, NAR[it[0]], 'b8 g') + inner(x, y + 30, w, z || 19, it[1], 'b5');
const NC = (x, y, w, h, items, d) => { const need = (z) => items.reduce((a, it) => a + nH(it[1], w - 60, z) + 36, 26);
  const z = [22, 21, 20].find((v) => need(v) <= h - 30) || 19; let t = 26, s = '';
  items.forEach((it, k) => { if (k) { s += hr(t); t += 22; } s += nItem(30, t, w - 60, it, z); t += nH(it[1], w - 60, z) + 14; }); return cardS({ x, y, w, h, d: d == null ? .4 : d, cls: 'gl' }, s); };
const NS = (items, ws, d) => { const h = 44 + Math.max.apply(null, items.map((it, k) => nH(it[1], ws[k] - 60))), top = 940 - h; let x = 0, s = '';
  items.forEach((it, k) => { if (k) s += '<div class="abs" style="left:' + x + 'px;top:18px;bottom:18px;border-left:1.5px solid var(--line)"></div>'; s += nItem(x + 30, 22, ws[k] - 60, it); x += ws[k]; });
  return { top, html: cardS({ x: 120, y: top, w: 1680, h, d: d == null ? .5 : d, cls: 'gl' }, s) }; };
/* 가로 막대 한 줄: 라벨, 값, 최대값 기준 길이 */
const hbar = (x, y, w, h, v, max, c, lab, val) => T(x - 14, y + h / 2 + 7, lab, { a: 'end', z: 18, b: 700 }) + '<rect x="' + x + '" y="' + y + '" width="' + Math.max(3, v / max * w).toFixed(1) + '" height="' + h + '" rx="5" style="fill:' + c + ';fill-opacity:.82"/>'
  + T(x + Math.max(3, v / max * w) + 12, y + h / 2 + 7, val, { a: 'start', z: 18, b: 800, c: c === NEW ? 'g' : c === SUB ? 'amber' : 'ink' });
/* 카드 안 SVG를 k배로 줄여 두는 부품(좌표는 원래 크기 기준) */
const svk = (l, t, w, h, k, s) => '<div class="abs" style="left:' + l + 'px;top:' + t + 'px"><svg viewBox="0 0 ' + w + ' ' + h + '" width="' + (w * k).toFixed(0) + '" height="' + (h * k).toFixed(0) + '" style="font-family:inherit;overflow:visible">' + s + '</svg></div>';
/* 근거 장: 왼쪽 그림 카드(1180 폭), 오른쪽 근거·남은 한계 카드 */
const evid = (o) => slides.push({ part: o.part, sub: o.sub, short: o.short, title: o.title, cues: o.cues || [], foot: o.foot,
  body: (o.body || cardS({ x: 120, y: 352, w: 1180, h: 588, d: .2, head: o.head }, o.fig)) + NC(1325, 352, 475, 588, o.nar) });
/* 다른 장 번호는 짧은 이름으로 가리키고, 모든 장을 만든 뒤 번호로 바꾼다 */
const REF = (s) => '@@' + s + '@@';

const DK = tex(String.raw`d_k`), DV = tex(String.raw`d_v`);

/* 단계(steps) 부품: b번째 → 에서 나타난다. 앞 단계 그림은 그대로 남으므로 시간축은 열을 하나씩 더하는 방식으로 그린다 */
const Gs = (b, s, d) => '<g data-b="' + b + '" class="fade" style="--d:' + (d || 0).toFixed(2) + 's">' + s + '</g>';
const Hs = (b, html) => '<div data-b="' + b + '" class="fade">' + html + '</div>';
/* 카드 안에 SVG를 두는 부품 */
const sv = (l, t, w, h, s) => '<div class="abs" style="left:' + l + 'px;top:' + t + 'px"><svg viewBox="0 0 ' + w + ' ' + h + '" width="' + w + '" height="' + h + '" style="font-family:inherit;overflow:visible">' + s + '</svg></div>';
/* 값 하나를 적은 칸: v는 0~1 농도, txt는 칸 안 숫자 */
const cell = (x, y, w, h, v, txt, c, edge) => '<rect x="' + x + '" y="' + y + '" width="' + (w - 2) + '" height="' + (h - 2) + '" rx="3" style="fill:' + (c || NEW) + ';fill-opacity:' + Math.max(.05, v).toFixed(2) + (edge ? ';stroke:' + edge + ';stroke-width:2.5' : '') + '"/>' + (txt == null ? '' : T(x + w / 2 - 1, y + h / 2 + 5, txt, { z: 15, b: 700, c: v > .55 ? 'bg' : 'ink' }));
const f2 = (v) => v.toFixed(2);
/* 표: cols는 열 너비, rows[0]은 머리글. hl(i,j)가 참이면 초록 */
const table = (x, y, cols, rows, rh, size, hl, d) => {
  const W = cols.reduce((a, b) => a + b, 0);
  return cardS({ x, y, w: W + 40, h: rows.length * rh + 24, d }, rows.map((r, i) => {
    let cx = 20; const top = 12 + i * rh;
    return (i ? '<div class="abs" style="left:20px;right:20px;top:' + top + 'px;border-top:1.5px solid var(--line)"></div>' : '<div class="abs" style="left:0;right:0;top:0;height:' + (rh + 12) + 'px;background:var(--soft)"></div>')
      + r.map((c, j) => { const h = inner(cx + 8, top + (rh - size * 1.45) / 2, cols[j] - 16, i ? size : size - 1, c, i === 0 ? 'b8 m' : (hl && hl(i, j) ? 'b7 g' : (j === 0 ? 'b8' : 'b5'))); cx += cols[j]; return h; }).join('');
  }).join(''));
};

/* ---------- 구조 지도 (그리는 부품은 tools/deck-common.js의 mapSlide) ----------
 * 순환 층 하나: 위 줄은 q가 읽기로 가는 길, 가운데는 k · v가 쓰기로, 아래는 게이트가 전이로 가서 둘이 더해져 상태가 되고, 상태는 다음 토큰의 전이로 돌아간다.
 * 칸: [x, y, w, h, 이름, 바꾼 PART, 일부 방법에만 있는 칸이면 1(점선), 칸 아래 회색 글자] */
const sb = (s) => '<tspan baseline-shift="sub" font-size="70%">' + s + '</tspan>';
const MAP = {
  qproj: [115, 160, 130, 40, 'q 투영'], kvproj: [115, 240, 130, 40, 'k · v 투영'], gate: [115, 320, 130, 40, '게이트 계산', [2, 3], 1],
  phi: [275, 240, 110, 40, '특징 맵 φ', [2], 1], write: [415, 240, 140, 40, '쓰기 W' + sb('t'), [2, 3, 4]], trans: [415, 320, 140, 40, '전이 A' + sb('t'), [2, 3, 4]],
  state: [655, 310, 130, 60, '상태 S' + sb('t'), [3]], read: [845, 160, 120, 210, '읽기', [3]], outg: [1000, 245, 150, 40, '출력 게이트', [4], 1],
  form: [115, 440, 180, 40, '학습 계산 형식', [2, 3, 4], 0, 'chunkwise · 합성곱 · scan · SSD · WY'] };
/* r = 0: [PART 번호, 이름, 바꾼 칸], r = 2~4: [논문, 가리키는 칸, 바꾼 것] */
const MAP_NOTES = {
  0: [[2, 'PART 2 커널 갈래', 'φ 특징 맵, 고정 · 채널 감쇠'], [3, 'PART 3 SSM 갈래', '입력 의존 B · C · Δ, 스칼라 감쇠'], [4, 'PART 4 delta 갈래', '지우고 쓰기, 감쇠 · 게이트']],
  2: [['Linear Transformer', ['phi', 'write'], 'softmax를 φ로, 누적 합 상태'], ['RetNet', ['trans', 'form'], '고정 감쇠 γ, 세 계산 형식'], ['GLA', ['gate', 'trans', 'form'], '입력 의존 채널 감쇠, chunkwise']],
  3: [['S4', ['trans', 'form'], 'HiPPO 행렬 A, 합성곱 학습'], ['Mamba', ['gate', 'trans', 'write', 'read', 'form'], 'B · C · Δ 입력 의존, SRAM scan'], ['Mamba-2', ['trans', 'form'], 'head당 스칼라 감쇠, SSD'],
    ['Mamba-3', ['trans', 'write', 'state'], '사다리꼴 · 회전 · MIMO']],
  4: [['DeltaNet', ['trans', 'write', 'form'], 'delta rule, WY chunk 학습'], ['Gated DeltaNet', ['trans'], 'delta 전이에 감쇠 α를 곱함'], ['KDA', ['trans', 'outg'], '채널 감쇠, K3 full-rank 게이트'],
    ['Gated DeltaNet-2', ['trans', 'write'], 'erase · write 게이트를 채널별로']] };
/* 고정 선: 왼쪽 hidden에서 세 줄로 갈라져, 쓰기와 전이가 더해져 상태가 되고 읽기에서 q와 만난다. 상태는 틀 아래쪽 고리로 다음 토큰의 전이에 들어간다 */
const MAP_WIRES = (() => { const ar = (x1, y1, x2, y2) => AR(x1, y1, x2, y2, 'var(--mute)', 2), ln = (x1, y1, x2, y2) => L(x1, y1, x2, y2, 'stroke:var(--mute);stroke-width:2');
  return B(80, 108, 1110, 300, 'var(--line)', 'var(--soft)', 20) + T(100, 136, '순환 층 하나 (layer l) · 토큰 t', { a: 'start', z: 17, b: 700, c: 'mute' })
    + T(34, 266, 'hidden', { z: 16, b: 700, c: 'mute' }) + ln(68, 260, 100, 260) + ln(100, 180, 100, 340) + ar(100, 180, 114, 180) + ar(100, 260, 114, 260) + ar(100, 340, 114, 340)
    + ar(245, 180, 844, 180) + ar(245, 260, 274, 260) + ar(385, 260, 414, 260) + ar(245, 340, 414, 340) + T(330, 330, 'α · β · Δ', { z: 15, b: 700, c: 'mute' })
    + ln(555, 260, 615, 260) + ar(615, 260, 615, 319) + ar(555, 340, 594, 340) + '<circle cx="615" cy="340" r="20" style="fill:var(--soft);stroke:var(--mute);stroke-width:2"/>' + T(615, 348, '+', { z: 24, b: 800, c: 'mute' })
    + ar(635, 340, 654, 340) + ar(785, 340, 844, 340) + ar(965, 265, 999, 265) + ar(1150, 265, 1200, 265) + T(1226, 271, 'out', { z: 16, b: 700, c: 'mute' })
    + ln(720, 370, 720, 394) + ln(720, 394, 485, 394) + ar(485, 394, 485, 361) + T(602, 382, 'S' + sb('t−1'), { z: 15, b: 700, c: 'mute' }); })();
const MAPCFG = { M: MAP, notes: MAP_NOTES, wires: MAP_WIRES, nx: 1264, ny: 290, sub: '구조 지도',
  foot: ['초록 테두리 = 이 deck의 논문이 바꾼 칸, 번호 = 바꾼 PART. 점선 칸은 일부 방법에만 있음. SSM 갈래의 B, C, 입력은 k, q, v 자리. head 수와 layer 수는 생략한 개념도.',
    '초록 테두리 = 이 PART의 논문이 바꾼 칸, 번호 = 오른쪽 논문, 흐린 글자 = 다른 PART에서 바꾼 칸. 점선 칸은 일부 방법에만 있음. SSM 갈래의 B, C, 입력은 k, q, v 자리. head 수와 layer 수는 생략한 개념도.'] };

/* ---------- 표지 ---------- */
slides.push({ part: 'cover', plain: true, title: 'Linear Attention / SSM', short: '표지', cues: [],
  body: el({ cls: 'cover-green', rel: true, k: 'wipe' }) + coverBlocks()
    + el({ cls: 'cover-meta', d: .5 }, '2026-12')
    + el({ tag: 'h1', cls: 'cover-title', d: .45, style: 'top:360px;font-size:118px;line-height:1.2' }, 'Linear Attention /<br>SSM')
    + el({ x: 128, y: 700, d: .8, cls: 'b7', style: 'font-size:30px;color:var(--k)' }, 'Linear Transformer에서 Gated DeltaNet-2까지 · 필수 12편') });

/* ---------- PART 1 개요 ---------- */
{
  const ROWS = [
    ['전이 ' + tex(String.raw`A_t`), '옛 상태를 남기는 방식', [['항등 ', tex(String.raw`I`)], '스칼라', '채널 벡터', '대각+rank-1', '회전'], [['Linear', 'Transformer'], ['RetNet', 'Mamba-2·GDN'], ['GLA', 'KDA'], ['DeltaNet'], ['Mamba-3']]],
    ['쓰기 ' + tex(String.raw`W_t`), '새 ' + tex(String.raw`(k, v)`) + '를 넣는 방식', ['더하기', 'delta rule', 'erase·write 분리'], [['Linear Transformer', '~ Mamba-2'], ['DeltaNet', 'GDN·KDA'], ['Gated DeltaNet-2']]],
    ['상태·계산', '상태 크기와 계산 형식', ['토큰별 순환', 'chunkwise 병렬', 'MIMO'], [['추론의 RNN 형태'], ['RetNet·GLA', 'SSD·WY'], ['Mamba-3']]],
  ];
  const chips = (r) => {
    const n = r[2].length, W = 1360, gap = 60, cw = (W - gap * (n - 1)) / n;
    return r[2].map((c, i) => { const x = i * (cw + gap), last = i === n - 1;
      return B(x, 14, cw, 60, last ? NEW : 'var(--soft2)', last ? 'var(--gs)' : 'var(--soft)') + ML(x + cw / 2, 52, c, { z: 21, b: 800 })
        + r[3][i].map((t, k) => T(x + cw / 2, 106 + k * 26, t, { z: 19, b: 500, c: 'mute' })).join('')
        + (i < n - 1 ? AR(x + cw + 6, 44, x + cw + gap - 4, 44) : ''); }).join('');
  };
  slides.push({ part: 'p1', sub: '결론', title: '고정 크기 상태 하나에서 출발해\n**세 손잡이**를 차례로 돌린 계보입니다', short: '결론',
    cues: [cue('비용', '고정 상태가 학습을 ' + tex(String.raw`O(N)`) + '으로, decode 메모리를 토큰당 ' + tex(String.raw`O(1)`) + '로 줄입니다')],
    body: ROWS.map((r, i) => cardS({ x: 120, y: 356 + i * 196, w: 1680, h: 180, d: .2 + i * .15 },
      inner(30, 34, 220, 30, r[0], 'b8') + inner(30, 86, 220, 20, r[1], 'b5 m')
      + '<div class="abs" style="left:280px;top:16px"><svg viewBox="0 0 1360 160" width="1360" height="160" style="font-family:inherit">' + chips(r) + '</svg></div>')).join('') });
}
{
  /* 열 = 갈래(delta · 커널 · SSM · 관점), 줄 = 순서. 화살표 라벨 = 앞 논문이 남긴 한계(뒤 논문 첫 장의 막힌 지점) */
  const CX = [0, 470, 1000, 1420], W = 250, H = 54, P = 84, Yr = (r) => r * P;
  const ST = { ker: ['var(--ink)', 'var(--soft)'], ssm: [SUB, 'var(--soft)'], mrg: [NEW, 'var(--gs)'], dl: [BLUE, 'var(--bs)'], view: ['var(--mute)', 'none'] };
  const N = {}, node = (id, c, r, name, sub, k) => { const x = CX[c], y = Yr(r); N[id] = { x, y }; return B(x, y, W, H, ST[k][0], ST[k][1], 10, k === 'view') + T(x + W / 2, y + 24, name, { z: name.length > 18 ? 18 : 19, b: 800 }) + ML(x + W / 2, y + 45, sub, { z: 15, b: 500, c: 'mute' }); };
  const s = [['LT', 1, 0, 'Linear Transformer', ['2020 · 전이 ', tex(String.raw`I`), ' · 쓰기 더하기'], 'ker'], ['RetNet', 1, 1, 'RetNet', ['2023 · 고정 스칼라 감쇠 ', tex(String.raw`\gamma`)], 'ker'], ['GLA', 1, 2, 'GLA', '2023 · 채널 감쇠 · chunkwise', 'mrg'],
    ['S4', 2, 0, 'S4', '2021 · HiPPO · NPLR', 'ssm'], ['MB', 2, 1, 'Mamba', '2023 · 입력 의존 선택 SSM', 'ssm'], ['M2', 2, 2, 'Mamba-2 / SSD', '2024 · 스칼라 감쇠 · 쌍대성', 'mrg'],
    ['DN', 0, 3, 'DeltaNet 병렬화', '2024 · delta rule · WY 표현', 'dl'], ['GDN', 0, 4, 'Gated DeltaNet', '2024 · 스칼라 감쇠 + delta', 'dl'], ['KDA', 1, 5, 'KDA / Kimi Linear', '2025 · 채널 감쇠 + delta', 'dl'],
    ['GDN2', 0, 6, 'Gated DeltaNet-2', '2026 · erase·write 분리', 'dl'], ['M3', 2, 6, 'Mamba-3', '2026 · 사다리꼴 · 회전 · MIMO', 'ssm'], ['TTR', 3, 0, 'Test-time Regression', '2025 · 쓰기 = 회귀 풀이', 'view']].map((a) => node.apply(null, a)).join('');
  const cx = (id) => N[id].x + W / 2, cy = (id) => N[id].y + H / 2, bot = (id) => N[id].y + H, gap = (r) => Yr(r) + H + 21;
  const EL = (x, y, t, a) => ML(x, y, t, { a: a || 'start', z: 15, b: 700, c: 'mute' });
  const ln = (x1, y1, x2, y2, c, dash) => L(x1, y1, x2, y2, 'stroke:' + c + ';stroke-width:2.2' + (dash ? ';stroke-dasharray:7 5' : ''));
  const V = (a, b, c, lab, ly, dash) => (dash ? ln(cx(a), bot(a), cx(b), N[b].y - 12, c, 1) + AR(cx(b), N[b].y - 14, cx(b), N[b].y - 1, c, 2.2) : AR(cx(a), bot(a), cx(b), N[b].y - 1, c, 2.2)) + EL(cx(a) + 10, ly, lab);
  const e = V('LT', 'RetNet', 'var(--ink)', '망각 없는 누적 · softmax보다 낮은 성능', gap(0)) + V('RetNet', 'GLA', 'var(--ink)', [tex(String.raw`\gamma`), '가 입력과 무관한 전역 상수'], gap(1))
    + V('S4', 'MB', SUB, 'LTI라 내용 기반 선택 불가', gap(0)) + V('MB', 'M2', SUB, 'scan이 행렬곱 장치를 못 씀', gap(1))
    + V('M2', 'M3', SUB, '상태 추적 불가 · decode 산술 강도 약 2.5', gap(3) + 20)
    + ln(N.LT.x, cy('LT'), cx('DN'), cy('LT'), BLUE) + AR(cx('DN'), cy('LT'), cx('DN'), N.DN.y - 1, BLUE, 2.2) + EL(cx('DN') + 10, gap(1) - 4, '더하기 쓰기의 기억 용량 한계') + EL(cx('DN') + 10, gap(1) + 18, '(delta rule, 2021)')
    + V('DN', 'GDN', BLUE, '낡은 정보를 빠르게 지우지 못함', gap(3))
    + ln(N.M2.x + 50, bot('M2'), N.M2.x + 50, cy('GDN'), BLUE) + AR(N.M2.x + 50, cy('GDN'), N.GDN.x + W + 1, cy('GDN'), BLUE, 2.2) + EL(N.M2.x + 40, cy('GDN') - 10, '모든 연관을 균일하게 감쇠', 'end')
    + ln(cx('GDN'), bot('GDN'), cx('GDN'), cy('KDA'), BLUE) + AR(cx('GDN'), cy('KDA'), N.KDA.x - 1, cy('KDA'), BLUE, 2.2) + EL(cx('GDN') + 12, cy('KDA') - 10, 'head 단위의 거친 gate')
    + V('GLA', 'KDA', BLUE, '다른 갈래에서 빌려 옴: 채널 감쇠', gap(2) + 8, 1)
    + ln(cx('KDA'), bot('KDA'), cx('KDA'), cy('GDN2'), BLUE) + AR(cx('KDA'), cy('GDN2'), N.GDN2.x + W + 1, cy('GDN2'), BLUE, 2.2) + EL(cx('KDA') - 10, cy('GDN2') - 10, [tex(String.raw`\beta_t`), ' 하나가 erase와 write를 함께 정함'], 'end')
    + L(N.KDA.x + W, cy('KDA'), N.KDA.x + W + 24, cy('KDA'), 'stroke:var(--mute);stroke-width:2;stroke-dasharray:4 4') + T(N.KDA.x + W + 32, cy('KDA') + 6, 'Kimi K3: 감쇠 하한 · full-rank 게이트', { a: 'start', z: 15, b: 600, c: 'mute' });
  /* 합류 표시: GLA와 Mamba-2를 잇는 점선 */
  const m = '<path d="M' + (N.GLA.x + W) + ' ' + cy('GLA') + ' L' + N.M2.x + ' ' + cy('M2') + '" style="fill:none;stroke:var(--g);stroke-width:3;stroke-dasharray:8 6"/>'
    + T((N.GLA.x + W + N.M2.x) / 2, cy('GLA') - 10, '한 식으로 합류', { z: 18, b: 800, c: 'g' });
  const LG = [['ker', '커널 갈래'], ['ssm', 'SSM 갈래'], ['mrg', '합류 지점'], ['dl', 'delta 갈래'], ['view', '관점·분석']];
  const lg = LG.map((g, i) => B(i * 230, 590, 28, 24, ST[g[0]][0], ST[g[0]][1], 6, g[0] === 'view') + T(38 + i * 230, 609, g[1], { a: 'start', z: 17, b: 600 })).join('')
    + L(1160, 602, 1210, 602, 'stroke:var(--blue);stroke-width:2.2;stroke-dasharray:7 5') + T(1222, 609, '점선 화살표: 다른 갈래에서 빌려 옴', { a: 'start', z: 17, b: 600 });
  slides.push({ part: 'p1', sub: '계보도', title: '앞 논문이 남긴 한계(화살표 라벨)를 다음 논문이 풀며\n**두 갈래가 GLA·Mamba-2에서 한 식으로** 합류합니다', short: '계보도',
    cues: [cue('읽는 법', '열은 갈래, 아래로 갈수록 나중 방법입니다. 화살표 라벨은 뒤 논문 첫 장의 막힌 지점을 줄인 말입니다')],
    body: svg(120, 336, 1680, 630, G(.15, s) + G(.3, e + m) + G(.2, lg)) });
}
{
  /* 장난감 예시: d = 4, 토큰 6개. k_t, v_t는 0/1 벡터라 k_t v_t^T가 직사각형 패턴으로 보인다 */
  const KK = [[1, 0, 1, 0], [0, 1, 0, 0], [0, 0, 1, 1], [1, 1, 0, 0], [0, 0, 0, 1], [0, 1, 1, 0]];
  const VV = [[1, 1, 0, 0], [0, 0, 1, 0], [0, 1, 0, 1], [1, 0, 0, 0], [0, 0, 1, 1], [1, 0, 1, 0]];
  const TOK = ['오늘', '날씨', '가', '맑아', '산책', '간다'];
  const TT = [tex(String.raw`t=1`), tex(String.raw`t=2`), tex(String.raw`t=3`), tex(String.raw`t=4`), tex(String.raw`t=5`), tex(String.raw`t=6`)];
  const QT = tex(String.raw`q_t`);
  const W = 240, X0 = 180, S = Array.from({ length: 4 }, () => [0, 0, 0, 0]);
  let lanes = ML(0, 120, 'softmax', { a: 'start', z: 22, b: 800 }) + ML(0, 150, 'KV cache', { a: 'start', z: 20, c: 'mute' })
    + ML(0, 182, tex(String.raw`K`), { a: 'start', z: 18, c: 'mute' }) + dimsvg(26, 182, ['t', 'd-k'], 22, 'start') + ML(0, 212, tex(String.raw`V`), { a: 'start', z: 18, c: 'mute' }) + dimsvg(26, 212, ['t', 'd-v'], 22, 'start')
    + ML(0, 380, 'linear', { a: 'start', z: 22, b: 800 }) + ML(0, 410, ['상태 ', tex(String.raw`S_t`)], { a: 'start', z: 20, c: 'mute' }) + dimsvg(0, 442, ['d-k', 'd-v'], 22, 'start') + ML(62, 442, tex(String.raw`= 4 \times 4`), { a: 'start', z: 18, c: 'mute' })
    + L(0, 262, 1640, 262, 'stroke:var(--line);stroke-width:2');
  let cols = '';
  for (let t = 0; t < 6; t++) {
    const x = X0 + t * W;
    let c = ML(x + 110, 22, [TT[t], ' ' + TOK[t]], { z: 20, b: 800 });
    /* 위: KV cache는 행이 하나씩 붙고 q_t가 모든 행을 읽는다 */
    for (let r = 0; r <= t; r++) { const y = 46 + r * 26, nw = r === t;
      c += B(x + 70, y, 64, 20, nw ? NEW : 'var(--soft2)', nw ? 'var(--gs)' : 'var(--soft)', 4) + B(x + 140, y, 64, 20, nw ? NEW : 'var(--soft2)', nw ? 'var(--gs)' : 'var(--soft)', 4); }
    c += B(x, 46, 44, 28, SUB, 'none', 6) + ML(x + 22, 66, QT, { z: 19, c: 'amber' })
      + L(x + 54, 50, x + 54, 46 + t * 26 + 18, 'stroke:var(--amber);stroke-width:3') + AR(x + 46, 60, x + 66, 60, SUB, 2.5)
      + T(x + 137, 232, '읽는 값 ' + 8 * (t + 1) + '개', { z: 18, b: 700, c: t ? 'ink' : 'mute' });
    /* 아래: 같은 크기 S에 k_t v_t^T를 더하고 q_t는 S 하나만 읽는다 */
    for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) S[i][j] += KK[t][i] * VV[t][j];
    for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { const hit = KK[t][i] * VV[t][j]; c += cell(x + 70 + j * 34, 300 + i * 34, 34, 34, S[i][j] / 3, String(S[i][j]), NEW, hit ? 'var(--amber)' : null); }
    c += B(x, 300, 44, 28, SUB, 'none', 6) + ML(x + 22, 320, QT, { z: 19, c: 'amber' }) + AR(x + 46, 314, x + 66, 314, SUB, 2.5)
      + T(x + 137, 462, '읽는 값 16개', { z: 18, b: 700, c: 'mute' });
    cols += Gs(t, c, .1);
  }
  slides.push({ part: 'p1', sub: '줄이는 비용', title: 'KV cache는 토큰마다 한 행씩 늘지만\n**순환 상태는 같은 칸을 덮어씁니다**', short: '줄이는 비용', steps: 5,
    cues: [cue('읽는 법', '호박색 테두리 칸이 이번 토큰의 ' + tex(String.raw`k_t v_t^\top`) + '가 더해진 자리입니다')],
    foot: foot('장난감 예시: ' + tex(String.raw`d = d_k = d_v = 4`) + ', ' + tex(String.raw`k_t, v_t`) + '는 0/1 벡터. 읽는 값 ' + tex(String.raw`= 2 \cdot d \cdot t`) + '(KV cache), ' + tex(String.raw`d_k d_v`) + '(상태).'),
    body: cardS({ x: 120, y: 352, w: 1680, h: 588, d: .2, head: '토큰이 하나씩 들어올 때 무엇을 저장하고 얼마나 읽나?' }, sv(30, 80, 1640, 480, lanes + cols)) });
}
{
  /* 예시 구성: head 하나, d_k = d_v = 128, BF16(2바이트). KV cache = 2·N·128·2 B, 상태 = 128·128·2 B */
  const NS = [64, 256, 1024, 4096, 16384, 65536, 131072], kv = (n) => 2 * n * 128 * 2, st = 128 * 128 * 2;
  const X = (n) => 120 + (Math.log2(n) - 6) / 11 * 900, Y = (b) => 380 - (Math.log2(b) - 14) / 13 * 340;
  let g = L(120, 380, 1040, 380, 'stroke:var(--mute);stroke-width:2') + L(120, 380, 120, 20, 'stroke:var(--mute);stroke-width:2');
  [64, 1024, 16384, 131072].forEach((n) => { g += L(X(n), 380, X(n), 388, 'stroke:var(--mute);stroke-width:2') + T(X(n), 412, n >= 1024 ? (n / 1024) + 'K' : String(n), { z: 18, c: 'mute' }); });
  [[16384, '16 KB'], [1 << 20, '1 MB'], [1 << 26, '64 MB']].forEach((p) => { g += L(112, Y(p[0]), 1040, Y(p[0]), 'stroke:var(--line);stroke-width:1.5') + T(104, Y(p[0]) + 6, p[1], { a: 'end', z: 18, c: 'mute' }); });
  g += ML(580, 446, ['문맥 길이 ', tex(String.raw`N`), ' (로그 축)'], { z: 19, c: 'mute' }) + T(120, 6, 'head 하나의 메모리 (로그 축)', { a: 'start', z: 19, b: 600, c: 'mute' });
  g += '<polyline points="' + NS.map((n) => X(n).toFixed(1) + ',' + Y(kv(n)).toFixed(1)).join(' ') + '" style="fill:none;stroke:var(--ink);stroke-width:4"/>'
    + NS.map((n) => '<circle cx="' + X(n).toFixed(1) + '" cy="' + Y(kv(n)).toFixed(1) + '" r="6" style="fill:var(--ink)"/>').join('')
    + L(X(64), Y(st), X(131072), Y(st), 'stroke:var(--g);stroke-width:5') + T(X(131072), Y(st) - 14, '상태 32 KB (길이와 무관)', { a: 'end', z: 19, b: 800, c: 'g' })
    + T(X(65536) - 10, Y(kv(65536)) - 16, 'KV cache', { a: 'end', z: 19, b: 800 }) + '<circle cx="' + X(64) + '" cy="' + Y(st) + '" r="9" style="fill:none;stroke:var(--amber);stroke-width:3"/>' + ML(140, 44, ['호박색 원: ', tex(String.raw`N = 64`), '에서 두 선이 만남'], { a: 'start', z: 18, c: 'amber' });
  const R = [['1K', '512 KB', '16배'], ['32K', '16 MB', '512배'], ['128K', '64 MB', '2,048배']];
  slides.push({ part: 'p1', sub: '메모리 곡선', title: '문맥이 길어질수록 KV cache는 늘고\n**상태는 32 KB에 머뭅니다**', short: '메모리 곡선',
    cues: [cue('대가', '고정 상태에 담을 수 있는 ' + tex(String.raw`(k, v)`) + ' 쌍의 수에는 한계가 있습니다(' + REF('한계와 hybrid') + '장)')],
    foot: foot('예시 구성: head 하나, ' + tex(String.raw`d_k = d_v = 128`) + ', BF16. KV cache ' + tex(String.raw`= 2 \cdot N \cdot 128 \cdot 2`) + ' B, 상태 ' + tex(String.raw`= 128 \cdot 128 \cdot 2`) + ' B ' + tex(String.raw`= 32`) + ' KB. 배수 ' + tex(String.raw`= 2N/128`) + '.'),
    body: cardS({ x: 120, y: 352, w: 1150, h: 588, d: .2, cls: 'gl', head: '문맥 길이가 늘면 head 하나의 메모리는 얼마나 되나?' }, sv(30, 84, 1080, 470, g))
      + cardS({ x: 1300, y: 352, w: 500, h: 588, d: .4, head: '예시 구성의 실제 값' },
        inner(34, 90, 430, 20, '문맥 길이 · KV cache · 상태 대비', 'b7 m') + R.map((r, i) => '<div class="abs" style="left:34px;right:34px;top:' + (140 + i * 130) + 'px;border-top:1.5px solid var(--line)"></div>'
          + inner(34, 156 + i * 130, 120, 26, r[0], 'b8') + inner(150, 156 + i * 130, 160, 26, r[1], 'b7') + '<div class="abs big g" style="left:310px;top:' + (150 + i * 130) + 'px;font-size:40px">' + r[2] + '</div>').join('')) });
}

{
  /* 토큰 하나가 들어올 때의 데이터 흐름: S_{t-1} → 전이 A_t → 쓰기 W_t 더하기 → S_t → q_t로 읽기 */
  const box = (x, y, w, h, l, s, c, f) => B(x, y, w, h, c || 'var(--soft2)', f || 'var(--soft)', 10) + ML(x + w / 2, y + h / 2 + 4, l, { z: 26 }) + (s ? dimsvg(x + w / 2, y + h + 32, s, 24) : '');
  let g = box(0, 70, 170, 90, tex(String.raw`S_{t-1}`), ['d-k', 'd-v'])
    + AR(176, 115, 250, 115) + B(256, 60, 200, 110, NEW, 'var(--gs)', 12) + ML(356, 108, tex(String.raw`A_t\, S_{t-1}`), { z: 26 }) + ML(356, 146, '전이: 남길 몫', { z: 18, c: 'g', b: 700 })
    + AR(462, 115, 536, 115) + '<circle cx="572" cy="115" r="30" style="fill:var(--soft);stroke:var(--soft2);stroke-width:2"/>' + ML(572, 124, tex(String.raw`+`), { z: 30 })
    + B(472, 186, 200, 96, SUB, 'none', 12) + ML(572, 226, tex(String.raw`W_t`), { z: 26, c: 'amber' }) + ML(572, 262, '쓰기: 새로 넣을 몫', { z: 18, c: 'amber', b: 700 }) + AR(572, 184, 572, 150, SUB)
    + ML(572, 330, [tex(String.raw`k_t, v_t`), ' (이번 토큰)'], { z: 19, c: 'mute' }) + AR(572, 308, 572, 286, 'var(--mute)', 2)
    + AR(608, 115, 682, 115) + box(688, 70, 170, 90, tex(String.raw`S_t`), ['d-k', 'd-v'], NEW, 'var(--gs)')
    + AR(864, 115, 1000, 115) + B(1006, 70, 230, 90, 'var(--soft2)', 'var(--soft)', 10) + ML(1121, 124, tex(String.raw`o_t = S_t^\top q_t`), { z: 26 }) + dimsvg(1121, 192, ['d-v', '1'], 24)
    + ML(932, 60, tex(String.raw`q_t`), { z: 22, c: 'amber' }) + ML(932, 92, '읽기', { z: 18, c: 'mute' })
    + AR(773, 208, 773, 246, 'var(--mute)', 2) + ML(800, 272, '다음 토큰으로 (크기 그대로)', { a: 'start', z: 18, c: 'mute' });
  const K = [['전이 ' + tex(String.raw`A_t`), tex(String.raw`I \to \gamma \to \mathrm{Diag}(\alpha_t) \to \alpha_t(I - \beta_t k_t k_t^\top) \to`) + ' 회전'],
    ['쓰기 ' + tex(String.raw`W_t`), tex(String.raw`k_t v_t^\top \to \beta_t k_t v_t^\top \to k_t (w_t \odot v_t)^\top`)],
    ['상태 크기·계산 형식', '토큰별 순환 → chunkwise → MIMO']];
  slides.push({ part: 'p1', sub: '통일 표기', title: '이 deck은 모든 방법을\n**' + tex(String.raw`S_t = A_t S_{t-1} + W_t`) + '** 하나로 씁니다', short: '통일 표기',
    cues: [cue('전치 관례', 'GLA는 행벡터, GDN은 ' + tex(String.raw`S \in \mathbb{R}^{d_v \times d_k}`) + '로 써서 논문 식과 전치가 다릅니다')],
    body: cardS({ x: 120, y: 352, w: 1680, h: 430, d: .2, cls: 'gl', head: '토큰 하나가 들어올 때 상태는 어떤 순서로 바뀌나?' },
        '<div class="abs nw" style="left:36px;top:96px;font-size:40px">' + tex(String.raw`\class{dl_d-k_d-v}{S_t} = \class{g}{\class{dl_d-k_d-k}{A_t}}\, \class{dl_d-k_d-v}{S_{t-1}} + \class{am}{\class{dl_d-k_d-v}{W_t}}`) + '</div>' + svk(456, 80, 1240, 420, .97, g))
      + K.map((k, i) => cardS({ x: 120 + i * 570, y: 806, w: 540, h: 134, d: .4 + i * .12 }, inner(30, 20, 480, 22, k[0], 'b8') + inner(30, 64, 480, 20, k[1], 'b5 m'))).join('') });
}


mapSlide(MAPCFG, 'p1', 0, '이 deck의 논문은 순환 층 하나에서\n**전이 · 쓰기 칸과 학습 계산 형식**을 바꿨습니다', '구조 지도');

/* ---------- PART 2 커널 갈래 ---------- */
mapSlide(MAPCFG, 'p2', 2, '커널 갈래는 softmax를 특징 맵으로 바꾼 뒤\n**전이에 감쇠를 넣어** 오래된 항을 줄였습니다', '커널 갈래 지도');
{
  /* 오른쪽 미니 그림: 위는 softmax가 q_t로 모든 (k_j, v_j)를 읽는 모습, 아래는 linear가 상자 하나만 읽고 항 하나를 더하는 모습 */
  const kv = [tex(String.raw`k_1, v_1`), tex(String.raw`k_2, v_2`), tex(String.raw`k_3, v_3`), tex(String.raw`k_4, v_4`)];
  const QT = tex(String.raw`q_t`), PQ = tex(String.raw`\phi(q_t)`), ST = tex(String.raw`S_t`), NT = tex(String.raw`\phi(k_t) v_t^\top`);
  const fig = sv(1170, 84, 470, 490,
    Gs(0, T(0, 20, 'softmax', { a: 'start', z: 20, b: 800, c: 'amber' })
      + kv.map((k, i) => B(220, 40 + i * 50, 140, 40, 'var(--soft2)', 'var(--soft)') + ML(290, 68 + i * 50, [k], { z: 19 }) + AR(112, 134, 216, 60 + i * 50, SUB, 2)).join('')
      + B(20, 110, 90, 48, SUB, 'var(--soft)') + ML(65, 142, [QT], { z: 21 })
      + ML(290, 258, [tex(String.raw`t`), '개를 모두 다시 읽음'], { z: 18, c: 'amber' }))
    + Gs(2, '<rect x="-10" y="0" width="490" height="272" style="fill:var(--bg);opacity:.62"/>'
      + T(0, 310, 'linear', { a: 'start', z: 20, b: 800, c: 'g' })
      + B(220, 330, 140, 110, NEW, 'var(--gs)') + ML(290, 393, [ST], { z: 24 })
      + B(20, 361, 90, 48, NEW, 'var(--soft)') + ML(65, 393, [PQ], { z: 19 }) + AR(112, 385, 216, 385, NEW, 2.5)
      + T(290, 470, '상자 하나만 읽음', { z: 18, c: 'g' }))
    + Gs(3, B(395, 361, 75, 48, NEW, 'var(--gs)') + ML(432, 393, [NT], { z: 15 }) + AR(395, 385, 364, 385, NEW, 2.5)
      + T(432, 345, '+ 항 하나', { z: 17, c: 'g' })));
  drv({ part: 'p2', sub: 'Linear Transformer: 유도', short: 'LT 유도', steps: 3,
    title: '가중치에 ' + tex(String.raw`q_t`) + '가 있어 매번 다시 더하던 softmax 합을\n**' + tex(String.raw`\phi(q)^\top \phi(k)`) + '로 쪼개 RNN처럼 한 항씩** 더합니다',
    head: 'softmax의 합에서 linear attention의 누적 합이 어떻게 나오나?',
    rows: [[tex(String.raw`o_t = \Big(\sum_{j \le t} \underbrace{\exp(\class{am}{q_t}^\top k_j)}_{\mathclap{\text{$q_t$가 들어 있어 $t$마다 새로 계산}}}\, v_j\Big) \Big/ \Big(\sum_{j \le t} \exp(\class{am}{q_t}^\top k_j)\Big)`), 0, 104],
      [tex(String.raw`o_t = \Big(\sum_{j \le t} \underbrace{\class{g}{\phi(q_t)^\top \phi(k_j)}}_{\mathclap{\exp(q^\top k)\text{ 자리에 특징 맵의 내적}}}\, v_j\Big) \Big/ \Big(\sum_{j \le t} \class{g}{\phi(q_t)^\top \phi(k_j)}\Big)`), 1, 104],
      [tex(String.raw`\class{dl_d-v_1}{o_t} = \Big(\underbrace{\class{dl_d-k_d-v}{\boxed{\textstyle\sum_{j \le t} \phi(k_j)\, v_j^\top}}}_{\mathclap{S_t\text{: $q_t$와 무관}}}\Big)^{\!\top} \class{g}{\class{dl_d-k_1}{\phi(q_t)}} \Big/ \Big(\underbrace{\class{dl_d-k_1}{\boxed{\textstyle\sum_{j \le t} \phi(k_j)}}}_{z_t}\Big)^{\!\top} \class{g}{\class{dl_d-k_1}{\phi(q_t)}}`), 2, 168],
      [tex(String.raw`S_t = S_{t-1} + \underbrace{\class{g}{\class{dl_d-k_1}{\phi(k_t)}\, \class{dl_1_d-v}{v_t^\top}}}_{\mathclap{\text{항 하나만 더함}}},\qquad z_t = z_{t-1} + \class{g}{\phi(k_t)}`), 3, 100]],
    z: 27, top: 86, fig,
    nar: [['p', 'self-attention은 시간·메모리가 ' + tex(String.raw`O(N^2)`) + '라 문맥이 짧게 잘리고, 자기회귀 생성은 step마다 비용이 길이에 비례해 늘어남. Sparse Transformer·Reformer는 학습만 빠르게 하고 생성은 가속하지 못함'],
      ['i', '유사도를 ' + tex(String.raw`\phi(q)^\top \phi(k)`) + '로 쪼개면 ' + tex(String.raw`\sum_j \phi(k_j) v_j^\top`) + '를 모든 query가 공유하고, causal mask에서는 이 합이 누적합이 되어 attention이 <b class="g">고정 크기 상태를 갱신하는 RNN</b>이 됨']],
    cues: [cue('비유가 아닌 동치', '커널화 뒤의 식은 근사가 아니라 같은 값을 다른 순서로 더한 것입니다')],
    foot: foot(paper('Transformers are RNNs', 2020, '2006.16236') + '. 다음 장부터 Linear Transformer 밖의 방법은 ' + tex(String.raw`\phi`) + '와 ' + tex(String.raw`z_t`) + '를 생략: ' + tex(String.raw`S_t = S_{t-1} + k_t v_t^\top,\ o_t = S_t^\top q_t`) + '.') });
}
{
  /* t = 1…4. 위: softmax는 q_t가 바뀌어 모든 가중치를 다시 칠한다. 아래: linear는 누적 합에 항 하나만 쌓는다 */
  const SC = [[1], [.5, 1.5], [2, .2, .8], [.3, 1.2, .1, 2]];
  const WT = SC.map((r) => { const e = r.map(Math.exp), s = e.reduce((a, b) => a + b, 0); return e.map((v) => v / s); });
  const TT = [tex(String.raw`t=1`), tex(String.raw`t=2`), tex(String.raw`t=3`), tex(String.raw`t=4`)];
  const QT = [tex(String.raw`q_1`), tex(String.raw`q_2`), tex(String.raw`q_3`), tex(String.raw`q_4`)], PQ = [tex(String.raw`\phi(q_1)`), tex(String.raw`\phi(q_2)`), tex(String.raw`\phi(q_3)`), tex(String.raw`\phi(q_4)`)];
  const ST = [tex(String.raw`S_1, z_1`), tex(String.raw`S_2, z_2`), tex(String.raw`S_3, z_3`), tex(String.raw`S_4, z_4`)];
  const PK = [[1, 0, .5, 0], [0, 1, 0, .5], [.5, .5, 0, 1], [0, 0, 1, 1]], PV = [[1, .5, 0, 0], [0, 1, .5, 0], [0, 0, 1, .5], [.5, 0, 0, 1]];
  const SS = []; { const acc = [0, 1, 2, 3].map(() => [0, 0, 0, 0]); for (let t = 0; t < 4; t++) { for (let a = 0; a < 4; a++) for (let b = 0; b < 4; b++) acc[a][b] += PK[t][a] * PV[t][b]; SS.push(acc.map((r) => r.slice())); } }
  const SM = Math.max(...SS[3].flat());
  const KV = [tex(String.raw`\phi(k_1) v_1^\top`), tex(String.raw`\phi(k_2) v_2^\top`), tex(String.raw`\phi(k_3) v_3^\top`), tex(String.raw`\phi(k_4) v_4^\top`)];
  const W = 360, X0 = 210;
  let lanes = ML(0, 90, 'softmax', { a: 'start', z: 22, b: 800 }) + ML(0, 120, ['막대: 토큰 ', tex(String.raw`j`), '의 가중치'], { a: 'start', z: 17, c: 'mute' })
    + ML(0, 330, 'linear', { a: 'start', z: 22, b: 800, c: 'g' }) + ML(0, 360, '같은 크기 상태에', { a: 'start', z: 17, c: 'mute' }) + ML(0, 384, '겹쳐 더함', { a: 'start', z: 17, c: 'mute' }) + L(0, 226, 1640, 226, 'stroke:var(--line);stroke-width:2');
  let cols = '';
  for (let t = 0; t < 4; t++) {
    const x = X0 + t * W; let c = ML(x + 150, 18, TT[t], { z: 19, b: 800, c: 'mute' });
    c += B(x, 40, 60, 40, SUB, 'none', 6) + ML(x + 30, 66, QT[t], { z: 18, c: 'amber' });
    for (let j = 0; j <= t; j++) { const h = WT[t][j] * 110, bx = x + 80 + j * 56; c += '<rect x="' + bx + '" y="' + (170 - h) + '" width="44" height="' + h + '" rx="4" style="fill:var(--amber);fill-opacity:.85"/>' + T(bx + 22, 164 - h, f2(WT[t][j]), { z: 14, b: 700 }) + T(bx + 22, 190, String(j + 1), { z: 14, c: 'mute' }); }
    c += AR(x + 62, 60, x + 80, 60, SUB, 2) + T(x + 150, 214, '항 ' + (t + 1) + '개를 다시 계산', { z: 16, b: 700, c: 'amber' });
    for (let a = 0; a < 4; a++) for (let b = 0; b < 4; b++) { const tv = PK[t][a] * PV[t][b]; c += cell(x + b * 15, 292 + a * 15, 15, 15, tv * .9, null, SUB);
      c += cell(x + 100 + b * 28, 262 + a * 28, 28, 28, SS[t][a][b] / SM * .9, null, NEW, tv > 0 ? 'var(--amber)' : null); }
    c += ML(x + 30, 372, KV[t], { z: 14, c: 'amber' }) + AR(x + 66, 322, x + 94, 322, 'var(--mute)', 2) + '<rect x="' + (x + 98) + '" y="260" width="116" height="116" rx="6" style="fill:none;stroke:var(--g);stroke-width:2.5"/>'
      + B(x + 238, 302, 80, 40, SUB, 'none', 6) + ML(x + 278, 328, PQ[t], { z: 16, c: 'amber' }) + AR(x + 236, 322, x + 218, 322, SUB, 2)
      + ML(x + 156, 400, ST[t], { z: 17, c: 'g' }) + T(x + 156, 428, '같은 칸에 새 항을 겹쳐 더함', { z: 16, b: 700, c: 'g' });
    cols += Gs(t, c, .1);
  }
  slides.push({ part: 'p2', sub: 'Linear Transformer: 두 줄 비교', title: '같은 덧셈 구조라도 softmax는 매번 다시 더하고\n**linear는 지난 합에 한 항만** 더합니다', short: 'LT 두 줄 비교', steps: 3,
    cues: [],
    foot: foot(paper('Transformers are RNNs', 2020, '2006.16236') + '. 위 줄 가중치 ' + tex(String.raw`= \mathrm{softmax}(q_t^\top k_j)`) + '(예시 점수 ' + tex(String.raw`(1),\ (0.5, 1.5),\ (2, 0.2, 0.8),\ (0.3, 1.2, 0.1, 2)`) + '). 아래 줄은 ' + tex(String.raw`d_k = d_v = 4`) + ' 예시이고 칸 농도 ' + tex(String.raw`= S_t = \sum_{j \le t} \phi(k_j) v_j^\top`) + ', 호박색 테두리 = 이번 항.'),
    body: cardS({ x: 120, y: 352, w: 1680, h: 588, d: .2, cls: 'gl', head: '토큰이 들어올 때 두 방식은 무엇을 다시 계산하나?' }, sv(30, 80, 1640, 460, lanes + cols)) });
}

{
  const R = (x, y, w, h, c, f) => B(x, y, w, h, c || 'var(--soft2)', f || 'var(--soft)', 4);
  // 상자 안에 기호(n), 상자 아래에 손글씨 크기(dims)를 쓴다
  const mm = (x, y, sh) => sh.map((s) => (s.t ? ML(x + s.x, y + s.y, s.t, { z: s.z || 30, c: 'mute' })
    : R(x + s.x, y + s.y, s.w, s.h, s.c, s.f) + (s.n ? ML(x + s.x + s.w / 2, y + s.y + s.h / 2 + 9, s.n, { z: s.nz || 24, c: s.lc || 'mute' }) : '')
      + dimsvg(x + s.x + s.w / 2, y + s.y + s.h + 32, s.dims, 24))).join('');
  const X_ = tex(String.raw`\times`), EQ = tex(String.raw`=`);
  const left = mm(0, 10, [{ x: 0, y: 0, w: 40, h: 110, n: tex(String.raw`Q`), dims: ['N', 'd-k'] }, { t: X_, x: 80, y: 65 }, { x: 110, y: 0, w: 110, h: 40, n: tex(String.raw`K^\top`), dims: ['d-k', 'N'] }, { t: EQ, x: 260, y: 65 },
    { x: 300, y: 0, w: 110, h: 110, c: 'var(--mute)', f: 'var(--soft2)', n: tex(String.raw`QK^\top`), nz: 26, lc: 'ink', dims: ['N', 'N'] }]) + ML(440, 67, tex(String.raw`\times V`), { a: 'start', z: 24, c: 'mute' });
  const right = mm(0, 10, [{ x: 0, y: 0, w: 110, h: 40, n: tex(String.raw`K^\top`), dims: ['d-k', 'N'] }, { t: X_, x: 150, y: 65 }, { x: 180, y: 0, w: 40, h: 110, n: tex(String.raw`V`), dims: ['N', 'd-v'] }, { t: EQ, x: 260, y: 65 },
    { x: 300, y: 0, w: 40, h: 40, c: NEW, f: 'var(--gs)', dims: ['d-k', 'd-v'] }]) + ML(400, 36, [tex(String.raw`Q \times`), ' 이 상태 ', tex(String.raw`= O`)], { a: 'start', z: 20, c: 'mute' });
  const panel = (x, head, g, a, d, gl) => cardS({ x, y: 646, w: 825, h: 298, d, head, cls: gl ? 'gl' : '' }, '<div class="abs" style="left:40px;top:72px"><svg viewBox="0 0 740 200" width="740" height="200" style="font-family:inherit;overflow:visible">' + g + '</svg></div>' + inner(40, 250, 760, 23, a, 'b7'));
  // 수식 카드: 행 간격을 넓혀 크기 라벨 자리를 둔다
  const eq2 = (rows, gap) => cardS({ x: 120, y: 352, w: 1680, h: 34 + rows.length * gap, d: .2 },
    rows.map((r, i) => inner(34, 30 + i * gap, 290, 22, r[0], i === rows.length - 1 ? 'b8' : 'b7 m') + inner(330, 20 + i * gap, 1320, 31, r[1], i === rows.length - 1 ? 'b5 nw' : 'b5 m nw')).join(''));
  slides.push({ part: 'p2', sub: 'Linear Transformer', title: 'Linear Transformer는 곱하는 순서를 바꿔\n**' + tex(String.raw`N \times N`) + ' 중간 텐서를 없앴습니다**', short: 'Linear Transformer',
    cues: [],
    foot: foot(paper('Transformers are RNNs', 2020, '2006.16236') + '. ' + tex(String.raw`d_k = d_v = d`) + '.'),
    body: eq2([['softmax attention', tex(String.raw`O = \mathrm{softmax}(\class{dl_N_d-k}{Q}\class{dl_d-k_N}{K^\top})\, \class{dl_N_d-v}{V}`)],
      ['Linear Transformer', tex(String.raw`O = \class{g}{\class{dl_N_d-k}{\phi(Q)}\,(\class{dl_d-k_N}{\phi(K)^\top} \class{dl_N_d-v}{V})}`) + ',&nbsp;&nbsp; causal: ' + tex(String.raw`\class{dl_d-k_d-v}{S_t} = S_{t-1} + \class{g}{\class{dl_d-k_1}{\phi(k_t)}\, \class{dl_1_d-v}{v_t^\top}},\;\; o_t = \class{dl_d-v_d-k}{S_t^\top} \class{dl_d-k_1}{\phi(q_t)}`)]], 120)
      + panel(120, tex(String.raw`(QK^\top)V`) + ' 순서로 곱하면 중간 텐서는?', left, '중간 텐서 ' + dimtag('N', 'N') + ' · 연산 ' + tex(String.raw`O(N^2 d)`), .4)
      + panel(975, tex(String.raw`Q(K^\top V)`) + ' 순서로 곱하면 중간 텐서는?', right, '중간 텐서 ' + dimtag('d-k', 'd-v') + ' · 연산 ' + tex(String.raw`O(N d^2)`), .55, 1) });
}
{
  /* Table 1(MNIST 생성)과 Table 3(WSJ). 처리량 막대는 로그 눈금: 길이 ∝ log10(값) + 1 */
  const lg = (v) => Math.log10(v) + 1, MX = lg(142.8);
  const g = T(0, 22, 'MNIST 생성 처리량 (images/s, 로그 눈금)', { a: 'start', z: 19, b: 800, c: 'mute' })
    + hbar(300, 44, 640, 46, lg(.45), MX, 'var(--mute)', 'softmax', '0.45') + hbar(300, 104, 640, 46, lg(7.56), MX, 'var(--mute)', 'stateful-softmax', '7.56')
    + hbar(300, 164, 640, 46, MX, MX, NEW, 'linear', '142.8 (317배)')
    + L(0, 250, 1100, 250, 'stroke:var(--line);stroke-width:2')
    + T(0, 296, 'WSJ 음성 인식 PER (%, 낮을수록 좋음)', { a: 'start', z: 19, b: 800, c: 'mute' })
    + hbar(300, 318, 640, 46, 5.12, 8.08, 'var(--mute)', 'softmax', '5.12') + hbar(300, 378, 640, 46, 8.08, 8.08, SUB, 'linear', '8.08');
  evid({ part: 'p2', sub: 'Linear Transformer: 근거와 한계', short: 'LT 근거',
    title: '같은 모델에서 linear로 바꾸면 생성은 317배 빨라지지만\n**음성 인식 PER은 5.12에서 8.08로** 나빠집니다',
    head: '같은 모델에서 attention만 바꾸면 속도와 품질은?', fig: sv(40, 96, 1100, 440, g),
    nar: [['e', '통제 비교(같은 모델에서 attention만 교체): MNIST 생성(8층·8 head)은 bits/dim 0.621 → 0.644, 처리량 <b class="g">317배</b>(KV cache를 쓰는 stateful-softmax 대비 약 19배). WSJ 음성 인식(9층·6 head)은 epoch 시간이 3.3배 짧지만 PER 5.12 → 8.08'],
      ['l', '감쇠 없이 순수 덧셈으로 쌓이고 elu 커널은 softmax를 근사하지 않아 품질 격차가 남음. RetNet·GLA는 성능 격차를, delta rule(2021)은 더하기 쓰기의 기억 용량 한계를 이어받음']],
    foot: foot(paper('Transformers are RNNs', 2020, '2006.16236') + '. ' + tex(String.raw`142.8 / 0.45 \approx 317,\ 142.8 / 7.56 \approx 19`) + '. 처리량 막대 길이 ' + tex(String.raw`\propto \log_{10}(\text{값}) + 1`) + '.') });
}
{
  /* 거리 t−j인 항이 남는 무게: Linear Transformer는 1, RetNet(γ = 0.9)은 0.9^{t−j} */
  const X0 = 50, Y0 = 290, XW = 390, YH = 210, px = (d) => X0 + d / 50 * XW, py = (v) => Y0 - v * YH;
  let cv = ''; for (let d = 0; d <= 50; d++) cv += (d ? ' ' : '') + px(d).toFixed(1) + ',' + py(Math.pow(.9, d)).toFixed(1);
  const fig = sv(1170, 90, 470, 380,
    Gs(0, ML(235, 24, ['거리 ', tex(String.raw`t-j`), '인 항이 남는 무게'], { z: 19, b: 700 })
      + L(X0, Y0, X0 + XW, Y0, 'stroke:var(--mute);stroke-width:2') + L(X0, Y0, X0, py(1) - 16, 'stroke:var(--mute);stroke-width:2')
      + [0, 10, 50].map((d) => T(px(d), Y0 + 26, String(d), { z: 16, c: 'mute' })).join('') + T(X0 - 10, py(1) + 6, '1', { a: 'end', z: 16, c: 'mute' }) + T(X0 - 10, Y0 + 6, '0', { a: 'end', z: 16, c: 'mute' })
      + ML(X0 + XW / 2, Y0 + 60, [tex(String.raw`t-j`)], { z: 18, c: 'mute' })
      + L(px(0), py(1), px(50), py(1), 'stroke:var(--mute);stroke-width:3;stroke-dasharray:8 6') + T(px(50), py(1) - 12, 'Linear Transformer', { a: 'end', z: 16, c: 'mute' }))
    + Gs(1, '<polyline points="' + cv + '" style="fill:none;stroke:var(--g);stroke-width:3.5"/>'
      + '<circle cx="' + px(10) + '" cy="' + py(.35) + '" r="7" style="fill:var(--g)"/><circle cx="' + px(50) + '" cy="' + py(.005) + '" r="7" style="fill:var(--g)"/>'
      + T(px(10) + 14, py(.35) - 8, '0.35', { a: 'start', z: 19, b: 800, c: 'g' }) + T(px(50), py(.005) - 16, '0.005', { a: 'end', z: 19, b: 800, c: 'g' })
      + ML(px(20), py(.62), [tex(String.raw`\gamma = 0.9`)], { z: 19, c: 'g' })));
  drv({ part: 'p2', sub: 'RetNet: 유도', short: 'RetNet 유도', steps: 2,
    title: '학습 병렬·싼 추론·성능을 함께 얻으려 RetNet은\n**누적 합에 ' + tex(String.raw`\gamma`) + ' 하나를 곱해** 오래된 항을 줄였습니다',
    head: 'Linear Transformer 식에서 무엇 하나를 바꿨나?',
    rows: [[tex(String.raw`\class{dl_d-k_d-v}{S_t} \;=\; \class{dl_d-k_d-v}{S_{t-1}} \;+\; \class{dl_d-k_1}{k_t}\, \class{dl_1_d-v}{v_t^\top} \quad\Longrightarrow\quad S_t = \sum_{j \le t} \underbrace{\class{dl_d-k_1}{k_j}\, \class{dl_1_d-v}{v_j^\top}}_{\mathclap{\text{모든 항이 같은 무게로 남음}}}`), 0, 150],
      [tex(String.raw`\class{dl_d-k_d-v}{S_t} \;=\; \class{g}{\gamma}\, \class{dl_d-k_d-v}{S_{t-1}} \;+\; \class{dl_d-k_1}{k_t}\, \class{dl_1_d-v}{v_t^\top} \quad\Longrightarrow\quad S_t = \sum_{j \le t} \underbrace{\class{g}{\gamma^{\,t-j}}}_{\mathclap{\text{거리만큼 줄어듦}}}\, \class{dl_d-k_1}{k_j}\, \class{dl_1_d-v}{v_j^\top}`), 1, 156],
      [tex(String.raw`o_t = \class{dl_d-v_d-k}{S_t^\top} \class{dl_d-k_1}{q_t} = \sum_{j \le t} \gamma^{\,t-j} (\class{dl_1_d-k}{q_t^\top} \class{dl_d-k_1}{k_j})\, \class{dl_d-v_1}{v_j} \;\Longrightarrow\; O = (\class{dl_N_d-k}{Q}\class{dl_d-k_N}{K^\top} \odot \class{dl_N_N}{\underbrace{\class{g}{D}}_{\mathclap{D_{tj} = \gamma^{\,t-j}}}})\, \class{dl_N_d-v}{V}`), 2, 120]],
    fig, cues: [],
    nar: [['p', 'Transformer는 생성 때 KV cache와 step당 비용이 길이에 따라 커지고, 앞선 대안은 학습 병렬성·싼 추론·좋은 성능 중 하나를 잃음(linear attention은 성능, RWKV는 학습 병렬성). 원문은 이를 impossible triangle이라 부름'],
      ['i', '순환 ' + tex(String.raw`S_t = A S_{t-1} + k_t v_t^\top`) + '의 ' + tex(String.raw`A`) + '를 대각화해 사영에 흡수하면, 같은 계산을 감쇠 마스크를 곱한 병렬형과 토큰당 ' + tex(String.raw`O(1)`) + ' 순환형 <b class="g">둘 다로</b> 쓸 수 있음']],
    foot: foot(paper('Retentive Network', 2023, '2307.08621') + '. ' + tex(String.raw`0.9^{10} \approx 0.35,\ 0.9^{50} \approx 0.005`) + '.') });
}

{
  /* 감쇠 마스크 D_tj = γ^{t-j}를 query 위치 t마다 한 행씩 채운다. 값은 실제 γ로 계산한다 */
  const n = 6, cs = 40, GM = [1, .9, .5];
  const TJ = [tex(String.raw`t=1`), tex(String.raw`t=2`), tex(String.raw`t=3`), tex(String.raw`t=4`), tex(String.raw`t=5`), tex(String.raw`t=6`)];
  const HEAD = ['Linear Transformer', tex(String.raw`\gamma = 0.9`), tex(String.raw`\gamma = 0.5`)];
  let g = '';
  GM.forEach((gm, m) => { const x0 = 90 + m * 470; g += ML(x0 + n * cs / 2, 22, HEAD[m], { z: 20, b: 800 });
    g += ML(x0 - 10, 50, tex(String.raw`j`), { a: 'end', z: 16, c: 'mute' }); for (let j = 0; j < n; j++) g += T(x0 + j * cs + cs / 2, 50, String(j + 1), { z: 15, c: 'mute' });
    for (let t = 0; t < n; t++) { let r = '';
      for (let j = 0; j < n; j++) r += j > t ? cell(x0 + j * cs, 60 + t * cs, cs, cs, 0, null, 'var(--soft)') : cell(x0 + j * cs, 60 + t * cs, cs, cs, Math.pow(gm, t - j) * .9, f2(Math.pow(gm, t - j)));
      g += Gs(t, (m === 0 ? ML(40, 60 + t * cs + cs / 2 + 6, TJ[t], { z: 16, c: 'mute' }) : '') + r, .05 * m); } });
  slides.push({ part: 'p2', sub: 'RetNet', title: 'RetNet은 head마다 고정 감쇠 ' + tex(String.raw`\gamma`) + '를 곱해\n**먼 토큰일수록 약하게** 읽습니다', short: 'RetNet', steps: 5,
    cues: [],
    foot: foot(paper('Retentive Network', 2023, '2307.08621') + '. ' + tex(String.raw`\gamma = 0.9, 0.5`) + '는 예시 값, 칸 값 ' + tex(String.raw`D_{tj} = \gamma^{\,t-j}`) + '.'),
    body: eqCard(352, [['Linear Transformer', tex(String.raw`\class{dl_d-k_d-v}{S_t} = \class{dl_d-k_d-v}{S_{t-1}} + \class{dl_d-k_1}{k_t} \class{dl_1_d-v}{v_t^\top}`)],
      ['RetNet', tex(String.raw`\class{dl_d-k_d-v}{S_t} = \class{g}{\gamma}\, \class{dl_d-k_d-v}{S_{t-1}} + \class{dl_d-k_1}{k_t} \class{dl_1_d-v}{v_t^\top}`) + ',&nbsp;&nbsp; 병렬형: ' + tex(String.raw`O = (\class{dl_N_d-k}{Q}\class{dl_d-k_N}{K^\top} \odot \class{g}{\class{dl_N_N}{D}})\, \class{dl_N_d-v}{V},\;\; D_{tj} = \gamma^{\,t-j}\ (t \ge j)`)]], .2, 112)
      + cardS({ x: 120, y: 622, w: 1680, h: 318, d: .4, cls: 'gl', head: '토큰 ' + tex(String.raw`t`) + '를 읽을 때 앞 토큰 ' + tex(String.raw`j`) + '는 얼마의 가중치로 남나?' }, svk(300, 64, 1560, 340, .8, g)) });
}
{
  /* 같은 retention을 세 순서로 계산: 초록은 C×C attention으로, 호박색은 상태로 넘겨받는 칸 */
  const form = (x, c) => heat(x, 0, 12, 12, 18, (i, j) => j > i ? -1 : .8, (i, j) => Math.floor(i / c) === Math.floor(j / c) ? NEW : SUB);
  const P = [['parallel', tex(String.raw`C = N`), 12, '한 번에 ' + tex(String.raw`N \times N`) + ' 행렬을 만듭니다', '메모리 ' + tex(String.raw`O(N^2)`) + ' · 학습'],
    ['recurrent', tex(String.raw`C = 1`), 1, '토큰마다 상태를 한 번 갱신합니다', tex(String.raw`N`) + '번 순차 · decode'],
    ['chunkwise', tex(String.raw`1 < C < N`), 4, 'chunk 안은 attention, chunk 사이는 상태', tex(String.raw`N/C`) + '번 순차 · 긴 문맥 학습']];
  slides.push({ part: 'p2', sub: 'RetNet 세 형태', title: 'RetNet은 같은 식을\n**parallel·recurrent·chunkwise** 세 순서로 계산합니다', short: 'RetNet 세 형태',
    cues: [cue('이어서', 'chunkwise의 계산 흐름은 GLA 장(' + REF('GLA chunkwise') + '장)에서 단계별로 봅니다')],
    foot: foot(paper('Retentive Network', 2023, '2307.08621') + '. ' + tex(String.raw`N = 12`) + ' 예시.'),
    body: P.map((p, i) => cardS({ x: 120 + i * 570, y: 356, w: 540, h: 584, d: .2 + i * .15, cls: i === 2 ? 'gl' : '', head: p[0] + ' (' + p[1] + ')' },
      sv(162, 90, 216, 216, form(0, p[2])) + inner(30, 336, 480, 22, '어느 칸을 어떻게 계산하나?', 'b7 m') + inner(30, 372, 480, 23, p[3], 'b7') + inner(30, 440, 480, 22, p[4], 'b5 m')
      + (i ? '' : inner(30, 500, 480, 18, '초록: ' + tex(String.raw`C \times C`) + ' attention, 호박색: 상태로 넘겨받음', 'b5 m')))).join('') });
}
{
  const g = T(0, 22, '200M 언어 모델의 in-domain perplexity (낮을수록 좋음)', { a: 'start', z: 19, b: 800, c: 'mute' })
    + hbar(330, 70, 620, 70, 26.05, 40.24, NEW, 'RetNet', '26.05') + hbar(330, 190, 620, 70, 27.86, 40.24, SUB, 'RetNet에서 감쇠 제거', '27.86')
    + hbar(330, 310, 620, 70, 40.24, 40.24, 'var(--mute)', 'Linear Transformer', '40.24');
  evid({ part: 'p2', sub: 'RetNet: 근거와 한계', short: 'RetNet 근거',
    title: '200M 통제 비교에서 ' + tex(String.raw`\gamma`) + ' 감쇠를 빼면 perplexity가\n**26.05에서 27.86으로** 나빠집니다',
    head: '같은 조건에서 감쇠 하나를 빼면?', fig: sv(40, 100, 1100, 420, g),
    nar: [['e', '통제 비교(200M, 16층, hidden 1024, 10k step × 0.5M token): in-domain ppl RetNet 26.05, ' + tex(String.raw`\gamma`) + ' 감쇠 제거 27.86, 같은 조건 Linear Transformer 40.24. headline: 6.7B·100B token zero-shot 평균 69.51 대 Transformer 66.07, 7B·문맥 8k 디코딩 8.4배 빠름'],
      ['l', tex(String.raw`\gamma`) + '는 입력과 무관한 고정 상수라 무엇을 잊을지 고를 수 없음. GLA가 이를 "a global, data-independent decay factor"로 지목']],
    foot: foot(paper('Retentive Network', 2023, '2307.08621') + '. 막대는 0에서 시작.') });
}

{
  /* 상태 S의 행(key 채널)마다 곱하는 감쇠: RetNet은 모든 행 γ, GLA는 행마다 α_{t,i}(예시 값) */
  const AL = [.9, .2, .7, .5], rl = (x, i, t, c) => ML(x, 82 + i * 40, [t], { a: 'start', z: 16, c });
  const fig = sv(1170, 84, 470, 490,
    Gs(0, T(90, 30, 'RetNet', { z: 19, b: 800, c: 'amber' }) + heat(10, 56, 4, 4, 40, () => .45, SUB)
      + [0, 1, 2, 3].map((i) => rl(176, i, tex(String.raw`\times\gamma`), 'amber')).join('') + ML(90, 240, [DK, ' 행 × ', DV, ' 열'], { z: 15, c: 'mute' }))
    + Gs(1, T(330, 30, 'GLA', { z: 19, b: 800, c: 'g' }) + heat(250, 56, 4, 4, 40, (i) => AL[i])
      + [tex(String.raw`\times\alpha_{t,1}`), tex(String.raw`\times\alpha_{t,2}`), tex(String.raw`\times\alpha_{t,3}`), tex(String.raw`\times\alpha_{t,4}`)].map((a, i) => rl(414, i, a, 'g')).join(''))
    + Gs(3, B(0, 300, 210, 50, NEW, 'var(--soft)') + ML(105, 333, [tex(String.raw`\tilde q_t = q_t \odot b_t`)], { z: 19 })
      + B(250, 300, 210, 50, NEW, 'var(--soft)') + ML(355, 333, [tex(String.raw`\tilde k_j = k_j / b_j`)], { z: 19 })
      + AR(105, 352, 200, 404, NEW, 2.5) + AR(355, 352, 262, 404, NEW, 2.5)
      + B(110, 406, 240, 54, NEW, 'var(--gs)') + ML(230, 441, [tex(String.raw`\tilde Q \tilde K^\top`), ' 행렬곱'], { z: 19, c: 'g' })));
  drv({ part: 'p2', sub: 'GLA: 유도', short: 'GLA 유도', steps: 3,
    title: '입력과 무관한 ' + tex(String.raw`\gamma`) + ' 대신 GLA는 ' + tex(String.raw`\mathrm{Diag}(\alpha_t)`) + '를 쓰고\n**누적 감쇠를 ' + tex(String.raw`q, k`) + '에 흡수해 행렬곱을 지킵니다**',
    head: 'RetNet 식에서 무엇 하나를 바꿨나?',
    rows: [[tex(String.raw`S_t = \underbrace{\class{am}{\gamma}}_{\mathclap{\text{모든 채널에 같은 상수}}}\, S_{t-1} + k_t v_t^\top`), 0, 86],
      [tex(String.raw`\class{dl_d-k_d-v}{S_t} \;=\; \underbrace{\class{g}{\class{dl_d-k_d-k}{\mathrm{Diag}(\alpha_t)}}}_{\mathclap{\text{채널마다 입력에서 계산}}}\, \class{dl_d-k_d-v}{S_{t-1}} \;+\; \class{dl_d-k_1}{k_t}\, \class{dl_1_d-v}{v_t^\top}`), 1, 128],
      [tex(String.raw`\class{dl_d-k_d-v}{S_t} = \sum_{j \le t} \Big(\underbrace{\class{g}{(b_t / b_j)}}_{\mathclap{j\text{부터 }t\text{까지 누적 감쇠}}} \odot \class{dl_d-k_1}{k_j}\Big) \class{dl_1_d-v}{v_j^\top},\qquad \class{dl_d-k_1}{b_t} = \prod_{s \le t} \alpha_s`), 2, 148],
      [tex(String.raw`o_t = \sum_{j \le t} \Big(\class{dl_1_d-k}{\underbrace{\class{g}{(q_t \odot b_t)}}_{\tilde q_t}{}^{\!\top}}\, \class{dl_d-k_1}{\underbrace{\class{g}{(k_j / b_j)}}_{\tilde k_j}}\Big)\, \class{dl_d-v_1}{v_j}`), 3, 110]],
    fig, zr: .74, top: 80, cues: [cue('같은 칸', 'RWKV-6과 HGRN2도 입력 의존 채널 감쇠를 써서 이 칸에 듭니다')],
    nar: [['p', 'linear attention은 softmax보다 성능이 낮고, 구현이 I/O를 고려하지 않아 최적화된 softmax보다 느림. RetNet은 감쇠로 격차를 줄였지만 입력과 무관한 전역 감쇠를 쓰는데, 1D RNN에서는 입력 의존 gating이 성능에 결정적이었음'],
      ['i', 'gate를 key 차원 대각 ' + tex(String.raw`\mathrm{Diag}(\alpha_t)`) + '로 제한하면 누적 감쇠가 ' + tex(String.raw`q, k`) + '에 원소별로 흡수되어, 입력 의존 망각을 넣어도 <b class="g">chunkwise 행렬곱</b> 구조가 유지됨']],
    foot: foot(paper('Gated Linear Attention Transformers with Hardware-Efficient Training', 2023, '2312.06635') + '. 그림의 ' + tex(String.raw`\alpha_{t,i}`) + ' 농도는 예시.') });
}

{
  /* t = 12에서 과거 토큰 j의 기여가 채널 i에 남은 비율 = Π_{s=j+1}^{12} α_{s,i}. 7번째 토큰에서 주제가 바뀐다 */
  const TOK = ['고양이', '가', '매트', '에', '앉았다', '.', '그런데', '주가', '가', '급락', '했다', '.'];
  const A = [Array.from({ length: 12 }, (_, s) => s === 6 ? .05 : .95), Array(12).fill(.6), Array(12).fill(.97), Array.from({ length: 12 }, (_, s) => s === 6 ? .3 : .9)];
  const left = (al, i, j) => { let p = 1; for (let s = j + 1; s < 12; s++) p *= al[i][s]; return p; };
  const RA = [0, 1, 2, 3].map(() => Array(12).fill(.85));
  const cw = 64, ch = 25;
  const grid = (y0, al, lab) => { let s = ML(0, y0 - 12, lab, { a: 'start', z: 19, b: 800 });
    for (let i = 0; i < 4; i++) { s += T(46, y0 + i * ch + 21, 'ch' + (i + 1), { a: 'end', z: 15, b: 700, c: 'mute' });
      for (let j = 0; j < 12; j++) { const v = left(al, i, j); s += cell(56 + j * cw, y0 + i * ch, cw, ch, v * .9, f2(v)); } }
    return s; };
  let g = grid(26, RA, ['RetNet: 모든 채널이 ', tex(String.raw`\gamma = 0.85`)]) + grid(160, A, ['GLA: 채널마다 다른 ', tex(String.raw`\alpha_{s,i}`)]);
  g += TOK.map((w, j) => T(56 + j * cw + cw / 2, 282, w, { z: 15, b: j === 6 ? 800 : 500, c: j === 6 ? 'amber' : 'ink' })).join('')
    + '<rect x="' + (56 + 6 * cw - 3) + '" y="152" width="' + (cw + 2) + '" height="' + (4 * ch + 14) + '" rx="6" style="fill:none;stroke:var(--amber);stroke-width:2.5;stroke-dasharray:6 4"/>'
    + ML(880, 306, ['과거 토큰 ', tex(String.raw`j`), ' →'], { a: 'end', z: 16, c: 'mute' });
  /* 아래: 채널별 α_t 꺾은선 */
  const X = (s) => 40 + s * 42, Y = (v) => 300 - v * 250;
  let h = L(40, 300, 520, 300, 'stroke:var(--mute);stroke-width:2') + L(40, 300, 40, 40, 'stroke:var(--mute);stroke-width:2') + [0, .5, 1].map((v) => T(32, Y(v) + 6, String(v), { a: 'end', z: 16, c: 'mute' })).join('')
    + L(X(0), Y(.85), X(11), Y(.85), 'stroke:var(--mute);stroke-width:3;stroke-dasharray:8 6') + ML(X(1), Y(.85) + 22, ['RetNet ', tex(String.raw`\gamma`)], { a: 'start', z: 15, b: 700, c: 'mute' });
  const CC = [NEW, 'var(--ink)', 'var(--g2)', SUB];
  A.forEach((al, i) => { h += '<polyline points="' + al.map((v, s) => X(s) + ',' + Y(v).toFixed(1)).join(' ') + '" style="fill:none;stroke:' + CC[i] + ';stroke-width:3.5"/>' + T(X(11) + 6, Y(al[11]) + [8, 5, -8, 24][i], 'ch' + (i + 1), { a: 'start', z: 15, b: 800, c: ['g', 'ink', 'g', 'amber'][i] }); });
  h += ML(X(6), 330, ['토큰 7 「그런데」에서 ch1·ch4의 ', tex(String.raw`\alpha`), '가 떨어짐'], { z: 16, c: 'amber' }) + ML(280, 36, tex(String.raw`\alpha_{s,i}`), { z: 18, c: 'mute' });
  slides.push({ part: 'p2', sub: 'GLA: 채널 감쇠', title: 'GLA는 감쇠를 입력에 따라 바꾸고\n**key 채널마다 따로** 지웁니다', short: 'GLA 감쇠',
    cues: [],
    foot: foot(paper('Gated Linear Attention Transformers with Hardware-Efficient Training', 2023, '2312.06635') + '. 문장, ' + tex(String.raw`d_k = 4`) + ', ' + tex(String.raw`\alpha`) + ' 값은 예시(ch1 0.95, 7번째 토큰만 0.05 / ch2 0.6 / ch3 0.97 / ch4 0.9, 7번째 토큰만 0.3). 칸 값 ' + tex(String.raw`= \prod_{s=j+1}^{12} \alpha_{s,i}`) + '.'),
    body: eqCard(352, [['RetNet', tex(String.raw`\class{dl_d-k_d-v}{S_t} = \gamma\, \class{dl_d-k_d-v}{S_{t-1}} + \class{dl_d-k_1}{k_t} \class{dl_1_d-v}{v_t^\top}`) + '&nbsp;&nbsp; (' + tex(String.raw`\gamma`) + ': head마다 고정된 스칼라)'],
      ['GLA', tex(String.raw`\class{dl_d-k_d-v}{S_t} = \class{g}{\class{dl_d-k_d-k}{\mathrm{Diag}(\alpha_t)}}\, \class{dl_d-k_d-v}{S_{t-1}} + \class{dl_d-k_1}{k_t} \class{dl_1_d-v}{v_t^\top},\;\; \class{g}{\alpha_t \in (0, 1)^{d_k}}`) + '는 입력 ' + tex(String.raw`x_t`) + '에서 계산']], .2, 112)
      + cardS({ x: 120, y: 622, w: 1010, h: 318, d: .4, cls: 'gl', head: tex(String.raw`t = 12`) + '에서 토큰 ' + tex(String.raw`j`) + '의 기여가 채널 ' + tex(String.raw`i`) + '에 얼마나 남았나?' }, svk(110, 62, 900, 310, .78, g))
      + cardS({ x: 1150, y: 622, w: 650, h: 318, d: .55, head: '토큰마다 채널별 감쇠 ' + tex(String.raw`\alpha_{s,i}`) + '는 어떻게 움직이나?' }, svk(100, 66, 580, 340, .72, h)) });
}

{
  /* N = 12, C = 4: chunk 1 → S_1 → chunk 2 → S_2 → chunk 3 → S_3. 단계마다 chunk 하나를 처리한다 */
  const CK = [tex(String.raw`[1]`), tex(String.raw`[2]`), tex(String.raw`[3]`)];
  const SB = [tex(String.raw`S_{[1]}`), tex(String.raw`S_{[2]}`), tex(String.raw`S_{[3]}`)];
  const W = 520;
  let base = ML(0, 24, ['시퀀스 ', tex(String.raw`N = 12`), ', chunk 3개, ', tex(String.raw`C = 4`)], { a: 'start', z: 19, b: 700, c: 'mute' });
  let st = '';
  const OB = [tex(String.raw`\to O_{[1]}`), tex(String.raw`\to O_{[2]}`), tex(String.raw`\to O_{[3]}`)];
  const QS = [null, tex(String.raw`Q_{[2]}\, S_{[1]}`), tex(String.raw`Q_{[3]}\, S_{[2]}`)];
  for (let c = 0; c < 3; c++) {
    const x = c * W; let s = '';
    s += B(x, 40, 220, 60, 'var(--soft2)', 'var(--soft)', 8) + ML(x + 110, 68, ['chunk ', CK[c]], { z: 21, b: 800 }) + ML(x + 66, 94, tex(String.raw`Q, K`), { a: 'end', z: 15, c: 'mute' }) + dimsvg(x + 72, 94, ['C', 'd-k'], 18, 'start') + ML(x + 144, 94, tex(String.raw`V`), { a: 'end', z: 15, c: 'mute' }) + dimsvg(x + 150, 94, ['C', 'd-v'], 18, 'start');
    /* ① chunk 안 C×C attention */
    s += heat(x + 240, 34, 4, 4, 18, (i, j) => j > i ? -1 : .85) + ML(x + 322, 56, ['① ', tex(String.raw`C \times C`)], { a: 'start', z: 17, b: 800, c: 'g' }) + T(x + 322, 82, 'chunk 안 attention', { a: 'start', z: 18, c: 'mute' });
    /* ② 이전 상태와 행렬곱 */
    if (c) s += AR(x - W + 250, 250, x + 236, 176, SUB, 3) + B(x + 240, 146, 220, 60, SUB, 'none', 8) + ML(x + 254, 172, ['② ', QS[c]], { a: 'start', z: 17, b: 800, c: 'amber' }) + T(x + 254, 196, '앞 chunk 요약 읽기', { a: 'start', z: 18, c: 'mute' });
    const ob = [c ? '① + ② ' : '① ', OB[c]];
    s += ML(x + 250, 130, ob, { a: 'start', z: 16, c: 'mute' }) + dimsvg(x + 258 + ob.reduce((a, p) => a + partW(p, 16), 0), 132, ['C', 'd-v'], 18, 'start');
    /* ③ 상태 갱신 */
    s += AR(x + 60, 102, x + 150, 238, NEW, 3) + ML(x + 130, 156, ['③ ', tex(String.raw`+K^\top V`)], { a: 'start', z: 16, b: 800, c: 'g' })
      + B(x + 120, 240, 130, 62, NEW, 'var(--gs)', 8) + ML(x + 185, 268, SB[c], { z: 22 }) + dimsvg(x + 185, 294, ['d-k', 'd-v'], 18)
      + (c ? AR(x - W + 252, 271, x + 116, 271, NEW, 3) : '');
    st += Gs(c, s, .1);
  }
  const R = [['계산 형식', '순차 단계', '큰 중간 텐서', 'tensor core'], ['순환형', tex(String.raw`N`) + '번', '없음', '못 씀 (외적·원소곱)'], ['병렬형', '1번', dimtag('N', 'N'), '씀'], ['chunkwise', tex(String.raw`N/C`) + '번', dimtag('C', 'C') + ' + 상태', '씀 (행렬곱)']];
  slides.push({ part: 'p2', sub: 'GLA: chunkwise', title: 'chunkwise 학습은 chunk 사이를 상태로,\n**chunk 안을 작은 attention**으로 계산합니다', short: 'GLA chunkwise', steps: 2,
    cues: [cue('계승', 'GDN·KDA 구현은 이 chunk 사이 상태 전달 골격을 확장합니다')],
    foot: foot(paper('Gated Linear Attention Transformers with Hardware-Efficient Training', 2023, '2312.06635') + '. 감쇠를 뺀 형태: ' + tex(String.raw`O_{[t]} = Q_{[t]} S_{[t-1]} + (Q_{[t]} K_{[t]}^\top \odot M) V_{[t]}`) + ', ' + tex(String.raw`S_{[t]} = S_{[t-1]} + K_{[t]}^\top V_{[t]}`) + '(GLA는 여기에 누적 감쇠를 곱함).'),
    body: cardS({ x: 120, y: 352, w: 1680, h: 420, d: .2, cls: 'gl', head: 'chunk 하나를 처리할 때 무엇을 읽고 무엇을 넘기나?' }, sv(40, 70, 1600, 340, base + st))
      + table(120, 792, [360, 360, 440, 480], R, 36, 19, (i) => i === 3, .5) });
}
{
  /* 원리 장: t = 12에서 토큰 j의 기여가 채널 i에 남은 비율(GLA 감쇠 장과 같은 예시 값). RetNet식은 모든 채널 γ = 0.85 */
  const TOK = ['고양이', '가', '매트', '에', '앉았다', '.', '그런데', '주가', '가', '급락', '했다', '.'];
  const A = [Array.from({ length: 12 }, (_, s) => s === 6 ? .05 : .95), Array(12).fill(.6), Array(12).fill(.97), Array.from({ length: 12 }, (_, s) => s === 6 ? .3 : .9)];
  const RA = [0, 1, 2, 3].map(() => Array(12).fill(.85)), left = (al, i, j) => { let p = 1; for (let s = j + 1; s < 12; s++) p *= al[i][s]; return p; };
  const fig = (al, c, l1, l2, lc) => { let s = ML(24, 30, [tex(String.raw`t = 12`), '에서 토큰 ', tex(String.raw`j`), '의 기여가 채널마다 남은 비율'], { a: 'start', z: 18, b: 600, c: 'mute' });
    for (let i = 0; i < 4; i++) { s += T(62, 84 + i * 36, 'ch' + (i + 1), { a: 'end', z: 15, b: 700, c: 'mute' });
      for (let j = 0; j < 12; j++) { const v = left(al, i, j); s += cell(70 + j * 60, 60 + i * 36, 60, 36, v * .9, f2(v), c); } }
    return s + TOK.map((w, j) => T(70 + j * 60 + 29, 228, w, { z: 15, b: j === 6 ? 800 : 500, c: j === 6 ? 'amber' : 'ink' })).join('')
      + '<rect x="' + (70 + 6 * 60 - 3) + '" y="52" width="64" height="188" rx="6" style="fill:none;stroke:var(--amber);stroke-width:2.5;stroke-dasharray:6 4"/>'
      + ML(24, 296, l1, { a: 'start', z: 21, b: 800, c: lc }) + ML(24, 334, l2, { a: 'start', z: 18, b: 600, c: 'mute' }); };
  principle({ part: 'p2', sub: 'GLA: 감쇠 비교', short: 'GLA 비교',
    title: tex(String.raw`\gamma`) + '를 입력 의존 채널 감쇠로 바꾸면\n**340M 학습 perplexity가 16.55에서 14.77로** 내려갑니다', metric: '학습 ppl (낮을수록 좋음)',
    B: { h: 'RetNet식: 입력 무관 스칼라 ' + tex(String.raw`\gamma`), fig: fig(RA, SUB, [tex(String.raw`\gamma = 0.85`), ': 모든 채널이 같은 비율로 바램'], '입력과 무관해 「그런데」 뒤에도 같은 속도로만 지움', 'amber'), v: 16.55, t: '16.55' },
    A: { h: 'GLA: 입력 의존 채널 감쇠 ' + tex(String.raw`\alpha_t`), fig: fig(A, NEW, [tex(String.raw`\alpha_{s,i}`), ': 입력에 따라 채널마다 다른 비율'], '「그런데」에서 ch1 · ch4만 앞 문장을 지움', 'g'), v: 14.77, t: '14.77' },
    keep: '340M · 7B token에서 감쇠 종류만 바꿨고, 나머지 구조와 학습 설정은 같습니다',
    foot: foot('<span style="word-break:keep-all">' + paper('Gated Linear Attention Transformers with Hardware-Efficient Training', 2023, '2312.06635') + ' Table 4(§5.2). 문장과 ' + tex(String.raw`\alpha`) + ' 값은 예시(GLA 감쇠 장과 같음), 칸 값 ' + tex(String.raw`= \prod_{s=j+1}^{12} \alpha_{s,i}`) + '. 막대는 같은 표의 학습 perplexity이고 0에서 시작. 같은 표에서 입력 의존 스칼라는 15.56, gate 없음은 23.21.</span>') });
}
{
  const g = T(0, 22, '340M·7B token, 감쇠만 바꾼 학습 perplexity (낮을수록 좋음)', { a: 'start', z: 19, b: 800, c: 'mute' })
    + hbar(380, 56, 580, 50, 23.21, 23.21, 'var(--mute)', 'gate 없음 (linear attention)', '23.21') + hbar(380, 126, 580, 50, 16.55, 23.21, 'var(--mute)', '입력 무관 스칼라 (RetNet)', '16.55')
    + hbar(380, 196, 580, 50, 15.56, 23.21, SUB, '입력 의존 스칼라', '15.56') + hbar(380, 266, 580, 50, 14.77, 23.21, NEW, '입력 의존 채널 (GLA)', '14.77');
  evid({ part: 'p2', sub: 'GLA: 근거와 한계', short: 'GLA 근거',
    title: '340M 통제 비교에서 감쇠를 입력 의존·채널별로 바꿀수록\n**perplexity가 23.21에서 14.77로** 내려갑니다',
    head: '감쇠 종류만 바꾸면 perplexity는?', fig: sv(40, 110, 1100, 340, g),
    nar: [['e', '통제 비교(340M·7B token, 감쇠만 교체, 학습 perplexity): gate 없음 23.21, 입력 무관 스칼라 16.55, 입력 의존 스칼라 15.56, <b class="g">GLA 14.77</b>. headline: 1.3B·100B token Wiki ppl GLA 17.22, RetNet 18.64, Transformer++ 16.85'],
      ['l', '회상 집약 과제에서 Transformer++와 격차가 큼(1.3B SWDE 50.6 대 66.6). Gated DeltaNet은 linear Transformer의 회상·긴 문맥 성능 한계를 문제로 듦']],
    foot: foot(paper('Gated Linear Attention Transformers with Hardware-Efficient Training', 2023, '2312.06635') + '. 막대는 0에서 시작.') });
}


/* ---------- PART 3 SSM 갈래 ---------- */
mapSlide(MAPCFG, 'p3', 3, 'SSM 갈래는 고정 전이에서 출발해\n**전이 · 쓰기 · 읽기를 입력 의존으로** 바꿨습니다', 'SSM 갈래 지도');
{
  /* 왼쪽 위: Path-X(128×128 이미지를 펼친 길이 16,384 시퀀스). 왼쪽 아래: LSSL은 길이마다 상태를 만들어 O(NL) 메모리 */
  let a = T(0, 22, 'LRA Path-X: 128×128 이미지를 펼친 시퀀스', { a: 'start', z: 19, b: 800, c: 'mute' }) + heat(0, 44, 6, 6, 20, (i, j) => ((i * 7 + j * 3) % 5) / 5 + .1, 'var(--ink)') + AR(132, 104, 192, 104, 'var(--mute)', 2.5);
  for (let k = 0; k < 64; k++) a += '<rect x="' + (200 + k * 14) + '" y="88" width="12" height="32" rx="2" style="fill:var(--ink);fill-opacity:' + (((k * 7) % 5) / 5 + .1).toFixed(2) + '"/>';
  a += ML(648, 150, ['길이 ', tex(String.raw`L = 16{,}384`)], { z: 19, b: 700 }) + T(0, 196, 'RNN·CNN·효율적 Transformer 모두 무작위 추측(50%) 수준', { a: 'start', z: 20, b: 800, c: 'amber' });
  let b = T(0, 22, 'HiPPO SSM(LSSL)은 풀지만 비쌈', { a: 'start', z: 19, b: 800, c: 'mute' }) + heat(0, 44, 4, 24, 22, () => .55, SUB)
    + ML(0, 166, ['상태 ', tex(String.raw`N`), '개를 길이 ', tex(String.raw`L`), '마다 만듦: 메모리 ', tex(String.raw`O(NL)`), ', 연산 ', tex(String.raw`O(N^2 L)`)], { a: 'start', z: 19 })
    + T(0, 202, '빠른 알고리즘은 중간 계수가 N에 지수적으로 커져 수치적으로 못 씀', { a: 'start', z: 19, c: 'mute' });
  slides.push({ part: 'p3', sub: 'S4: 동기', short: 'S4 동기',
    title: '장거리 의존은 기존 모델이 못 풀고 LSSL은 비싸서\n**S4는 HiPPO 행렬을 정규 + 저랭크로** 쪼갰습니다', cues: [],
    foot: foot(paper('Efficiently Modeling Long Sequences with Structured State Spaces', 2021, '2111.00396') + '. ' + tex(String.raw`128 \times 128 = 16{,}384`) + ', ' + tex(String.raw`N`) + ': 상태 크기. 이미지와 칸 농도는 개념도.'),
    body: cardS({ x: 120, y: 352, w: 1180, h: 588, d: .2, head: 'S4 이전에 장거리 의존은 어디서 막혔나?' }, sv(40, 96, 1100, 220, a) + hr(330) + sv(40, 352, 1100, 220, b))
      + NC(1325, 352, 475, 588, [['p', 'RNN·CNN·Transformer는 장거리 의존용 변형도 1만 step을 넘으면 무너짐. LSSL(HiPPO SSM)은 이를 풀지만 연산 ' + tex(String.raw`O(N^2 L)`) + '·메모리 ' + tex(String.raw`O(NL)`) + '이 들고, 빠른 알고리즘은 수치적으로 불안정'],
        ['i', 'HiPPO 행렬을 정규 + 저랭크(NPLR)로 나누면 정규 부분은 유니타리로 안정하게 대각화되고 저랭크 부분은 Woodbury로 보정되어, 커널 계산이 <b class="g">Cauchy kernel 문제</b>로 바뀜']]) });
}
{
  /* 연속 신호를 Δ 간격으로 샘플링하고 쌍선형 변환으로 Ā, B̄를 만든다. 예시: A = −1, B = 1, Δ = 0.5 */
  const U = (t) => 150 - 70 * Math.sin(t * 1.3 + .4) - 25 * Math.cos(t * 3.1);
  let d = 'M'; for (let k = 0; k <= 60; k++) { const t = k / 60 * 6; d += (60 + t * 140).toFixed(1) + ' ' + U(t).toFixed(1) + ' '; }
  const UK = [tex(String.raw`u_0`), tex(String.raw`u_1`), tex(String.raw`u_2`), tex(String.raw`u_3`), tex(String.raw`u_4`), tex(String.raw`u_5`), tex(String.raw`u_6`)];
  let g = L(40, 260, 960, 260, 'stroke:var(--mute);stroke-width:2') + '<path d="' + d + '" style="fill:none;stroke:var(--ink);stroke-width:3"/>';
  for (let k = 0; k <= 6; k++) { const x = 60 + k * 140, y = U(k); g += L(x, 260, x, y, 'stroke:var(--g);stroke-width:3') + '<circle cx="' + x + '" cy="' + y.toFixed(1) + '" r="8" style="fill:var(--g)"/>' + ML(x, 290, UK[k], { z: 20, c: 'g' }); }
  g += L(60, 316, 200, 316, 'stroke:var(--amber);stroke-width:2.5') + ML(130, 344, tex(String.raw`\Delta`), { z: 20, c: 'amber' })
    + ML(40, 30, ['검정: 연속 신호 ', tex(String.raw`u(t)`)], { a: 'start', z: 18, c: 'ink' }) + ML(40, 56, ['초록: 토큰 ', tex(String.raw`u_k = u(k\Delta)`)], { a: 'start', z: 18, b: 700, c: 'g' });
  /* 행: [이름, 식, 행 높이]. 크기 라벨을 단 행은 라벨 자리까지 높이를 준다 */
  const F = [['연속시간', tex(String.raw`\class{dl_N_1}{x'(t)} = \class{dl_N_N}{A}\,\class{dl_N_1}{x(t)} + \class{dl_N_1}{B}\,u(t)`), 108],
    ['쌍선형 이산화', tex(String.raw`\class{dl_N_N}{\bar A} = \class{dl_N_N}{(I - \tfrac{\Delta}{2}A)^{-1}}\class{dl_N_N}{(I + \tfrac{\Delta}{2}A)}`), 118],
    ['', tex(String.raw`\class{dl_N_1}{\bar B} = \class{dl_N_N}{(I - \tfrac{\Delta}{2}A)^{-1}}\,\Delta \class{dl_N_1}{B},\quad \class{dl_1_N}{\bar C} = \class{dl_1_N}{C}`), 118],
    ['이산 순환', tex(String.raw`\class{dl_N_1}{x_k} = \class{dl_N_N}{\bar A}\, \class{dl_N_1}{x_{k-1}} + \class{dl_N_1}{\bar B}\, u_k,\quad y_k = \class{dl_1_N}{\bar C}\, \class{dl_N_1}{x_k}`), 108],
    ['예시', tex(String.raw`A = -1,\ B = 1,\ \Delta = 0.5 \Rightarrow \bar A = 0.6,\ \bar B = 0.4`), 60]];
  let fy = 86;
  slides.push({ part: 'p3', sub: 'S4 ① 이산화', title: 'S4는 연속시간 SSM을 간격 ' + tex(String.raw`\Delta`) + '로 샘플링해\n**토큰 단위 순환식**으로 바꿉니다', short: 'S4 이산화',
    cues: [cue('왜 연속시간인가', '표본화 간격이 바뀌면 ' + tex(String.raw`\Delta`) + '만 바꾸면 됩니다. 텍스트처럼 밑에 연속 신호가 없는 데이터에서는 이 장점이 약합니다')],
    foot: foot(paper('Efficiently Modeling Long Sequences with Structured State Spaces', 2021, '2111.00396') + '. 예시 값 ' + tex(String.raw`\bar A = 0.75/1.25,\ \bar B = 0.5/1.25`) + ', 곡선은 개념도.'),
    body: cardS({ x: 120, y: 352, w: 830, h: 588, d: .2, cls: 'gl', head: '연속 신호를 어떻게 토큰 수열로 바꾸나?' }, svk(25, 96, 960, 360, .8, g) + inner(40, 420, 750, 22, '상태는 ' + tex(String.raw`\Delta`) + ' 간격으로만 갱신하므로 미분방정식을 순환식으로 바꿔야 합니다', 'b5'))
      + cardS({ x: 980, y: 352, w: 820, h: 588, d: .4, head: '어떤 식으로 바꾸나?' }, F.map((f) => { const r = inner(30, fy + 6, 150, 18, f[0], 'b7 m') + inner(180, fy, 620, 24, f[1], 'b5 nw'); fy += f[2]; return r; }).join('')) });
}
{
  /* 순환을 x_0, x_1, x_2 순서로 펼치면 계수가 커널이 된다 */
  const R = [[tex(String.raw`\class{dl_N_1}{x_0} = \class{dl_N_1}{\bar B} u_0`), 0],
    [tex(String.raw`\class{dl_N_1}{x_1} \;=\; \class{dl_N_N}{\bar A}\, \class{dl_N_1}{x_0} \;+\; \class{dl_N_1}{\bar B}\, u_1 \;=\; \class{am}{\class{dl_N_1}{\bar A \bar B}}\, u_0 \;+\; \class{g}{\class{dl_N_1}{\bar B}}\, u_1`), 0],
    [tex(String.raw`\class{dl_N_1}{x_2} \;=\; \class{dl_N_N}{\bar A}\, \class{dl_N_1}{x_1} \;+\; \class{dl_N_1}{\bar B}\, u_2 \;=\; \class{dl_N_1}{\bar A^2 \bar B}\, u_0 \;+\; \class{am}{\class{dl_N_1}{\bar A \bar B}}\, u_1 \;+\; \class{g}{\class{dl_N_1}{\bar B}}\, u_2`), 1],
    [tex(String.raw`y_k = \class{dl_1_N}{\bar C}\, \class{dl_N_1}{x_k} = \sum_{j=0}^{k} \class{dl_1_N}{\bar C}\, \class{dl_N_N}{\bar A^{\,k-j}}\, \class{dl_N_1}{\bar B}\, u_j`), 2],
    [tex(String.raw`\bar K = (\bar C\bar B,\ \bar C\bar A\bar B,\ \dots,\ \class{dl_1_N}{\bar C}\class{dl_N_N}{\bar A^{L-1}}\class{dl_N_1}{\bar B}),\qquad y = \bar K * u`), 2]];
  const KS = [tex(String.raw`\bar K_3`), tex(String.raw`\bar K_2`), tex(String.raw`\bar K_1`), tex(String.raw`\bar K_0`)];
  const US = [tex(String.raw`u_0`), tex(String.raw`u_1`), tex(String.raw`u_2`), tex(String.raw`u_3`), tex(String.raw`u_4`), tex(String.raw`u_5`)];
  let g = ML(0, 24, ['입력 위로 뒤집은 커널을 밀어 ', tex(String.raw`y_3`), '을 계산'], { a: 'start', z: 18, b: 700, c: 'mute' });
  US.forEach((u, j) => { g += B(j * 90, 50, 80, 50, j <= 3 ? 'var(--ink)' : 'var(--soft2)', 'var(--soft)', 6) + ML(j * 90 + 40, 82, u, { z: 20 }); });
  KS.forEach((k, j) => { g += B(j * 90, 150, 80, 50, j === 3 ? NEW : j === 2 ? SUB : 'var(--soft2)', j === 3 ? 'var(--gs)' : 'var(--soft)', 6) + ML(j * 90 + 40, 182, k, { z: 20, c: j === 3 ? 'g' : j === 2 ? 'amber' : 'ink' }) + L(j * 90 + 40, 104, j * 90 + 40, 146, 'stroke:var(--mute);stroke-width:2;stroke-dasharray:4 4'); });
  g += ML(0, 250, [tex(String.raw`y_3 = \bar K_3 u_0 + \bar K_2 u_1 + \bar K_1 u_2 + \bar K_0 u_3`)], { a: 'start', z: 20 }) + AR(380, 175, 520, 175, 'var(--mute)', 2) + T(450, 166, '한 칸씩 밀면 y₄, y₅', { z: 16, c: 'mute' }).replace('y₄, y₅', '다음 출력');
  slides.push({ part: 'p3', sub: 'S4 ② 펼치기', title: '순환식을 펼치면 출력은\n**입력과 고정 커널의 합성곱**이 됩니다', short: 'S4 펼치기', steps: 2,
    cues: [cue('조건', tex(String.raw`\bar A, \bar B, \bar C`) + '가 시점마다 같아야(선형 시불변) 하나의 커널로 묶입니다. Mamba는 이 조건을 깹니다')],
    foot: foot(paper('Efficiently Modeling Long Sequences with Structured State Spaces', 2021, '2111.00396') + '. 초기 상태 0.'),
    body: cardS({ x: 120, y: 352, w: 1000, h: 588, d: .2, cls: 'gl', head: '순환식의 계수가 어떻게 커널이 되나?' }, R.map((r, i) => Hs(r[1], inner(70, [80, 178, 278, 378, 488][i], 900, 24, r[0], 'b5 nw'))).join(''))
      + cardS({ x: 1150, y: 352, w: 650, h: 588, d: .4, head: '합성곱은 어떻게 계산되나?' }, sv(40, 110, 580, 300, g)) });
}
{
  /* 스칼라 SSM 예시: Ā = 0.8, B̄ = C = 1. 입력 u = (1, 0, 0, 2, 0, 0) */
  const U = [1, 0, 0, 2, 0, 0], KB = U.map((_, k) => Math.pow(.8, k));
  const xs = []; U.reduce((p, u) => { const v = .8 * p + u; xs.push(v); return v; }, 0);
  const TT = [tex(String.raw`t=1`), tex(String.raw`t=2`), tex(String.raw`t=3`), tex(String.raw`t=4`), tex(String.raw`t=5`), tex(String.raw`t=6`)];
  const W = 230, X0 = 210;
  let g = ML(0, 40, ['입력 ', tex(String.raw`u_t`)], { a: 'start', z: 19, b: 700 }) + ML(0, 120, ['순환 ', tex(String.raw`x_t = 0.8\,x_{t-1} + u_t`)], { a: 'start', z: 19, b: 700 })
    + ML(0, 330, ['합성곱 ', tex(String.raw`y_t = \sum_{s} \bar K_{t-s} u_s`)], { a: 'start', z: 19, b: 700 }) + ML(0, 452, ['커널 ', tex(String.raw`\bar K_k = 0.8^k`)], { a: 'start', z: 18, c: 'mute' });
  KB.forEach((k, i) => { g += cell(X0 + i * W + 60, 430, 100, 34, k * .8, f2(k), SUB); });
  let cols = '';
  U.forEach((u, t) => { const x = X0 + t * W; let c = ML(x + 110, 14, TT[t], { z: 18, b: 800, c: 'mute' }) + cell(x + 60, 22, 100, 34, u / 2 * .9, String(u), 'var(--ink)');
    const h = xs[t] / 2.6 * 120; c += '<rect x="' + (x + 80) + '" y="' + (250 - h) + '" width="60" height="' + h + '" rx="5" style="fill:var(--g)"/>' + T(x + 110, 244 - h, f2(xs[t]), { z: 17, b: 800 })
      + (t ? AR(x - W + 146, 200, x + 74, 200, 'var(--mute)', 2) + T(x - W / 2 + 110, 192, '×0.8', { z: 15, c: 'mute' }) : '')
      + B(x + 50, 300, 120, 44, NEW, 'var(--gs)', 8) + T(x + 110, 330, f2(xs[t]), { z: 19, b: 800 });
    cols += Gs(t, c, .1); });
  g += L(X0 - 10, 250, X0 + 6 * W, 250, 'stroke:var(--line);stroke-width:2');
  slides.push({ part: 'p3', sub: 'S4: 예시', title: '같은 SSM을 순환으로 돌려도 합성곱으로 돌려도\n**출력이 같습니다**', short: 'S4 예시', steps: 5,
    cues: [],
    foot: foot(paper('Efficiently Modeling Long Sequences with Structured State Spaces', 2021, '2111.00396') + '. 예시: ' + tex(String.raw`\bar A = 0.8,\ \bar B = C = 1`) + ', ' + tex(String.raw`x_t = 0.8\,x_{t-1} + u_t`) + ', ' + tex(String.raw`\bar K_k = 0.8^k`) + '.'),
    body: cardS({ x: 120, y: 352, w: 1680, h: 588, d: .2, cls: 'gl', head: '토큰이 들어올 때 순환 경로와 합성곱 경로는 같은 값을 내나?' }, sv(40, 76, 1600, 480, g + cols)) });
}
{
  const box = (x, y, w, h, l1, l2, c, f) => B(x, y, w, h, c || 'var(--soft2)', f || 'var(--soft)', 10) + ML(x + w / 2, y + 36, l1, { z: 19, b: 800 }) + ML(x + w / 2, y + 74, l2, { z: 18 });
  const g = T(0, 26, '학습: 입력 전체가 이미 있음', { a: 'start', z: 20, b: 800, c: 'g' })
    + box(0, 50, 300, 100, '입력 전체', tex(String.raw`u_0, \dots, u_{L-1}`)) + AR(306, 100, 376, 100, NEW)
    + box(382, 50, 360, 100, ['커널 ', tex(String.raw`\bar K`), ' 한 번 계산'], tex(String.raw`\bar K \in \mathbb{R}^L`), NEW, 'var(--gs)') + AR(748, 100, 818, 100, NEW)
    + box(824, 50, 380, 100, 'FFT 합성곱', tex(String.raw`y = \bar K * u,\ O(L \log L)`), NEW, 'var(--gs)') + AR(1210, 100, 1280, 100, NEW) + box(1286, 50, 250, 100, '출력 전부', tex(String.raw`y_0, \dots, y_{L-1}`))
    + T(0, 236, '추론: 토큰이 하나씩 옴', { a: 'start', z: 20, b: 800, c: 'amber' })
    + box(0, 260, 300, 100, '이번 토큰', tex(String.raw`u_k`)) + AR(306, 310, 376, 310, SUB)
    + box(382, 260, 360, 100, '상태 갱신', tex(String.raw`x_k = \bar A x_{k-1} + \bar B u_k`), SUB, 'none') + AR(748, 310, 818, 310, SUB)
    + box(824, 260, 380, 100, '읽기', tex(String.raw`y_k = \bar C x_k`), SUB, 'none') + AR(1210, 310, 1280, 310, SUB) + box(1286, 260, 250, 100, '다음 토큰으로', '') + T(1400, 336, '상태', { a: 'end', z: 18, b: 500 }) + dimsvg(1410, 336, ['N', '1'], 22, 'start')
   ;
  const R = [['표현', '파라미터', '쓰는 때', '비용(채널 하나)'], ['연속시간', tex(String.raw`(A, B, C)`), '해상도 변경', '해당 없음'], ['합성곱', tex(String.raw`\bar K \in \mathbb{R}^L`), '병렬 학습', '커널 ' + tex(String.raw`\tilde O(N + L)`) + ' 이론, 구현 ' + tex(String.raw`O(NL)`)], ['재귀', tex(String.raw`(\bar A, \bar B, \bar C)`), '자기회귀 생성', '스텝당 ' + tex(String.raw`O(N)`)]];
  slides.push({ part: 'p3', sub: 'S4 ③ 두 경로', title: 'S4는 입력 전체를 아는 학습엔 합성곱을,\n**토큰이 하나씩 오는 추론엔 순환을** 씁니다', short: 'S4 두 경로',
    cues: [cue('남은 문제', '합성곱 경로는 커널 ' + tex(String.raw`\bar K`) + '를 싸게 만들 수 있어야 쓸모가 있습니다(' + REF('S4 커널 문제') + '~' + REF('S4 Woodbury') + '장)')],
    foot: foot(paper('Efficiently Modeling Long Sequences with Structured State Spaces', 2021, '2111.00396') + '.'),
    body: cardS({ x: 120, y: 352, w: 1680, h: 470, d: .2, cls: 'gl', head: '같은 파라미터를 언제 어느 경로로 계산하나?' }, sv(70, 76, 1540, 420, g))
      + table(120, 834, [280, 360, 360, 640], R, 30, 18, (i, j) => j === 0, .5) });
}
{
  /* HiPPO: 지난 입력 곡선을 다항식 N개의 계수로 요약한다(개념도). 상태 모양은 채널 D개 × N */
  const P = (s) => 120 - 60 * Math.sin(s * 5.2) - 25 * Math.cos(s * 11);
  let a = L(20, 200, 560, 200, 'stroke:var(--mute);stroke-width:2') + T(560, 228, '시간 →', { a: 'end', z: 16, c: 'mute' });
  let d1 = 'M', d2 = 'M'; for (let k = 0; k <= 50; k++) { const s = k / 50; d1 += (20 + s * 520).toFixed(1) + ' ' + P(s).toFixed(1) + ' '; d2 += (20 + s * 520).toFixed(1) + ' ' + (120 - 55 * Math.sin(s * 5.2)).toFixed(1) + ' '; }
  a += '<path d="' + d1 + '" style="fill:none;stroke:var(--ink);stroke-width:3"/><path d="' + d2 + '" style="fill:none;stroke:var(--g);stroke-width:4;stroke-dasharray:10 6"/>'
    + ML(30, 20, ['검정: 지난 입력 ', tex(String.raw`u(s),\ s \le t`)], { a: 'start', z: 16, c: 'ink' }) + T(30, 44, '초록: 다항식 계수 N개로 되살린 근사', { a: 'start', z: 16, b: 700, c: 'g' })
    + AR(560, 120, 620, 120, NEW) + [.8, .45, .25, .15].map((v, i) => '<rect x="' + (640 + i * 34) + '" y="' + (190 - v * 140) + '" width="26" height="' + v * 140 + '" rx="4" style="fill:var(--g)"/>').join('') + ML(707, 228, tex(String.raw`x(t) \in \mathbb{R}^N`), { z: 18 });
  let b = '';
  for (let dch = 0; dch < 6; dch++) for (let k = 0; k < 4; k++) b += cell(60 + k * 40, 30 + dch * 34, 40, 34, .3 + .1 * k, null);
  b += ML(140, 22, tex(String.raw`N`), { z: 18, c: 'mute' }) + ML(30, 140, tex(String.raw`D`), { z: 18, c: 'mute' }) + T(134, 270, '상태', { a: 'end', z: 20, b: 800 }) + dimsvg(144, 270, ['D', 'N'], 24, 'start')
    + T(140, 298, '채널마다 독립 SSM', { z: 16, c: 'mute' })
    + heat(340, 30, 6, 6, 34, () => .3) + T(430, 270, '상태', { a: 'end', z: 20, b: 800 }) + dimsvg(440, 270, ['d-k', 'd-v'], 24, 'start') + T(442, 298, 'linear attention', { z: 16, c: 'mute' });
  slides.push({ part: 'p3', sub: 'S4: HiPPO와 상태', title: 'S4의 상태는 지난 입력을 다항식 계수로 요약하고\n**채널마다 따로** 가집니다', short: 'S4 HiPPO와 상태',
    cues: [cue('정확도의 출처', 'ablation에서 정확도는 NPLR이 아니라 HiPPO 초기화에서 나왔습니다')],
    foot: foot(paper('HiPPO', 2020, '2008.07669') + ' · ' + paper('S4', 2021, '2111.00396') + '. 곡선과 계수 막대는 개념도.'),
    body: cardS({ x: 120, y: 356, w: 960, h: 584, d: .2, cls: 'gl', head: 'HiPPO 초기화의 상태는 무엇을 담나?' }, sv(60, 110, 860, 300, a) + inner(40, 440, 880, 22, 'HiPPO 행렬로 초기화한 ' + tex(String.raw`A`) + '는 지난 입력을 직교 다항식 계수로 온라인 압축합니다', 'b5'))
      + cardS({ x: 1110, y: 356, w: 690, h: 584, d: .4, head: '상태의 모양은 linear attention과 어떻게 다른가?' }, sv(40, 110, 620, 320, b)) });
}
{
  /* 순진한 커널 계산과 대각화의 문제. HiPPO 고유벡터 원소 크기 ≈ 2^{4N/3} */
  let a = '';
  const PW = [tex(String.raw`\bar A`), tex(String.raw`\bar A^2`), tex(String.raw`\bar A^3`), tex(String.raw`\cdots`), tex(String.raw`\bar A^{L-1}`)];
  PW.forEach((p, i) => { a += B(i * 92, 20, 80, 60, 'var(--soft2)', 'var(--soft)', 6) + ML(i * 92 + 40, 56, p, { z: 20 }) + (i < 4 ? AR(i * 92 + 80, 50, i * 92 + 92, 50, 'var(--mute)', 2) : ''); });
  a += ML(0, 120, ['행렬곱 ', tex(String.raw`L`), '번: ', tex(String.raw`O(N^2 L)`)], { a: 'start', z: 19, b: 700 }) + ML(0, 152, ['메모리 ', tex(String.raw`O(NL)`)], { a: 'start', z: 19, b: 700 });
  const NN = [8, 16, 32, 64], X = (i) => 70 + i * 110, H = (n) => 4 * n / 3 / 85 * 200;
  let b = L(30, 240, 500, 240, 'stroke:var(--mute);stroke-width:2');
  const NT = [tex(String.raw`N=8`), tex(String.raw`N=16`), tex(String.raw`N=32`), tex(String.raw`N=64`)];
  NN.forEach((n, i) => { b += '<rect x="' + X(i) + '" y="' + (240 - H(n)) + '" width="60" height="' + H(n) + '" rx="5" style="fill:' + (n === 64 ? 'var(--amber)' : 'var(--soft2)') + '"/>' + ML(X(i) + 30, 266, NT[i], { z: 16, c: 'mute' }) + T(X(i) + 30, 232 - H(n), '2^' + Math.round(4 * n / 3), { z: 16, b: 800 }); });
  b = b.replace(/2\^(\d+)/g, (m, e) => '2' + '<tspan baseline-shift="super" font-size="70%">' + e + '</tspan>');
  b += T(30, 20, '고유벡터 행렬 원소의 최대 크기', { a: 'start', z: 17, b: 700, c: 'mute' });
  const C = [['순진한 계산', '커널 항마다 ' + tex(String.raw`\bar A`) + '를 한 번 더 곱합니다', a],
    ['대각이면 쉬움', tex(String.raw`A = \mathrm{diag}(\lambda)`) + '이면 ' + tex(String.raw`\bar K_k = \sum_n C_n \bar\lambda_n^{\,k} \bar B_n`) + '(Vandermonde 곱, ' + tex(String.raw`O((N+L)\log^2(N+L))`) + ')', null],
    ['HiPPO는 대각화가 불안정', tex(String.raw`V_{ij} = \binom{i+j}{i-j}`) + '로 대각화되지만 원소가 ' + tex(String.raw`2^{4N/3}`) + '까지 커져 부동소수점으로 못 씁니다', b]];
  slides.push({ part: 'p3', sub: 'S4 ④ 커널의 문제', title: '커널을 곧이곧대로 만들면 거듭제곱이 L번 필요하고\n**HiPPO 행렬은 대각화도 불안정**합니다', short: 'S4 커널 문제',
    cues: [cue('정규 행렬', '유니타리로(조건수 1로) 대각화되는 행렬은 정규 행렬뿐인데 HiPPO 행렬은 정규가 아닙니다')],
    foot: foot(paper('Efficiently Modeling Long Sequences with Structured State Spaces', 2021, '2111.00396') + '. ' + tex(String.raw`V_{3i,i} = \binom{4i}{2i} \approx 2^{4i}`) + ', 막대 높이는 지수 ' + tex(String.raw`4N/3`) + '에 비례.'),
    body: C.map((c, i) => cardS({ x: 120 + i * 570, y: 356, w: 540, h: 584, d: .2 + i * .15, cls: i === 2 ? 'gl' : '', head: c[0] },
      inner(30, 88, 480, 21, c[1], 'b5') + (c[2] ? sv(20, 200, 500, 300, c[2]) : inner(30, 220, 480, 21, '대각화는 좌표계를 바꿀 뿐 입출력은 같습니다:', 'b5 m') + inner(30, 264, 480, 22, tex(String.raw`(A, B, C) \sim (\class{dl_N_N}{V^{-1}}\class{dl_N_N}{A}\class{dl_N_N}{V},`), 'b5 m nw')
        + inner(152, 362, 360, 22, tex(String.raw`\class{dl_N_N}{V^{-1}}\class{dl_N_1}{B},\ \class{dl_1_N}{C}\class{dl_N_N}{V})`), 'b5 m nw')))).join('') });
}
{
  /* LegS N = 4 예시: A = (−½I + S) − ½ppᵀ, p_n = √(2n+1) */
  const N = 4, p = [0, 1, 2, 3].map((n) => Math.sqrt(2 * n + 1));
  const A = [0, 1, 2, 3].map((n) => [0, 1, 2, 3].map((k) => n > k ? -p[n] * p[k] : n === k ? -(n + 1) : 0));
  const PP = [0, 1, 2, 3].map((n) => [0, 1, 2, 3].map((k) => .5 * p[n] * p[k]));
  const NS = A.map((r, n) => r.map((v, k) => v + PP[n][k]));
  const mat = (x, M, c, lab) => { let s = ML(x + 2 * 62, 20, lab, { z: 19 }); M.forEach((r, i) => r.forEach((v, j) => { s += cell(x + j * 62, 40 + i * 44, 62, 44, Math.min(1, Math.abs(v) / 6) * .9, v.toFixed(2).replace('-0.00', '0.00').replace('-', '−'), c); })); return s; };
  const g = mat(0, A, 'var(--ink)', tex(String.raw`A`)) + ML(272, 132, tex(String.raw`=`), { z: 30 }) + mat(300, NS, NEW, tex(String.raw`-\tfrac12 I + S`)) + ML(572, 132, tex(String.raw`-`), { z: 30 }) + mat(600, PP, SUB, tex(String.raw`\tfrac12 p p^\top`))
    + T(124, 240, 'HiPPO-LegS', { z: 17, c: 'mute' }) + T(424, 240, '대각 −½ + 반대칭 → 정규', { z: 17, b: 700, c: 'g' }) + T(724, 240, '랭크 1', { z: 17, b: 700, c: 'amber' });
  slides.push({ part: 'p3', sub: 'S4 ⑤-1 NPLR', title: 'HiPPO 행렬은 정규 행렬에서\n**랭크 1 항 하나를 뺀** 꼴입니다', short: 'S4 NPLR', steps: 1,
    cues: [cue('비유', '깨끗한 유리판(정규 부분)에 얼룩 하나(랭크 1)가 묻은 꼴입니다. 얼룩은 작지 않지만 모양을 알아 따로 뺄 수 있습니다')],
    foot: foot(paper('Efficiently Modeling Long Sequences with Structured State Spaces', 2021, '2111.00396') + '. ' + tex(String.raw`p_n = (2n+1)^{1/2}`) + '.<br>'
      + tex(String.raw`A_{nk} = -\sqrt{(2n+1)(2k+1)}\ (n>k),\ -(n+1)\ (n=k),\ 0\ (n<k)`) + '.'),
    body: cardS({ x: 120, y: 352, w: 1680, h: 588, d: .2, cls: 'gl', head: tex(String.raw`N = 4`) + '에서 HiPPO 행렬을 쪼개면 어떻게 되나? (→ 한 단계)' }, sv(400, 96, 880, 260, g)
      + Hs(1, inner(150, 400, 1400, 32, KT(tex(String.raw`A = \underbrace{\class{g}{V \Lambda V^*}}_{\text{정규: 유니타리 }V\text{로 안정하게 대각화}} - \underbrace{\class{am}{P Q^\top}}_{\text{랭크 1: Woodbury 장에서 뗌}},\qquad P = Q = p/\sqrt{2},\ \ \mathrm{Re}\,\Lambda = -\tfrac12`)), 'b5 nw c'))) });
}
{
  /* 생성 함수: 커널 계수를 다항식 계수로 보고 1의 L제곱근에서 평가한다 */
  let c = '<circle cx="150" cy="150" r="110" style="fill:none;stroke:var(--line);stroke-width:2"/>' + L(20, 150, 280, 150, 'stroke:var(--mute);stroke-width:1.5') + L(150, 20, 150, 280, 'stroke:var(--mute);stroke-width:1.5');
  for (let k = 0; k < 8; k++) { const a = -2 * Math.PI * k / 8; c += '<circle cx="' + (150 + 110 * Math.cos(a)).toFixed(1) + '" cy="' + (150 - 110 * Math.sin(a)).toFixed(1) + '" r="9" style="fill:var(--g)"/>'; }
  c += ML(150, 306, [tex(String.raw`\Omega = \{e^{-2\pi i k/L}\}`), ', ', tex(String.raw`L = 8`)], { z: 17 }) + ML(270, 140, tex(String.raw`1`), { z: 16, c: 'mute' });
  const fig = sv(1240, 84, 320, 480, Gs(2, T(150, 20, '어느 점에서 재나?', { z: 18, b: 700 }) + '<g transform="translate(0,34)">' + c + '</g>')
    );
  drv({ part: 'p3', sub: 'S4 ⑤-2 생성 함수', short: 'S4 생성 함수', steps: 3,
    title: '커널의 생성 함수를 1의 거듭제곱근에서 재면\n**L번의 거듭제곱이 역행렬 하나**로 바뀝니다',
    head: '거듭제곱 ' + tex(String.raw`L`) + '번을 어떻게 피하나?',
    rows: [[tex(String.raw`\hat K(z) = \sum_{i=0}^{L-1} \underbrace{\bar C^* \bar A^{\,i} \bar B}_{\mathclap{\text{커널 계수 }\bar K_i\text{: 거듭제곱 }L\text{번}}}\, z^i`), 0, 98],
      [tex(String.raw`\hat K(z) = \class{dl_1_N}{\bar C^*}\, \underbrace{\class{dl_N_N}{(I - \bar A^L z^L)}\class{dl_N_N}{(I - \bar A z)^{-1}}}_{\text{등비급수 합}}\, \class{dl_N_1}{\bar B}`), 1, 140],
      [tex(String.raw`z^L = 1 \;\Longrightarrow\; \hat K(z) = \underbrace{\class{g}{\tilde C^*}}_{(I - \bar A^L)\text{를 흡수}}\quad \underbrace{\class{g}{(I - \bar A z)^{-1}}}_{\text{거듭제곱 대신 역행렬 하나}}\, \bar B`), 2, 110],
      [tex(String.raw`\hat K(\Omega) = \class{dl_L_L}{\mathcal{F}_L} \class{dl_L_1}{\bar K} \;\Longrightarrow\; \bar K = \class{dl_L_L}{\underbrace{\class{g}{\mathcal{F}_L^{-1}}}_{\text{역 FFT}}} \class{dl_L_1}{\hat K(\Omega)},\quad O(L \log L)`), 3, 110]],
    z: 23, top: 76, lw: 1060, fig, cues: [cue('왜 손실이 없나', '길이 ' + tex(String.raw`L`) + ' 커널은 ' + tex(String.raw`L`) + '개 점의 값으로 정확히 정해집니다(DFT는 가역)')],
    foot: foot(paper('Efficiently Modeling Long Sequences with Structured State Spaces', 2021, '2111.00396') + '. ' + tex(String.raw`{}^*`) + '는 켤레 전치, ' + tex(String.raw`\tilde C = (I - \bar A^L)^* \bar C`) + '.') });
}
{
  /* Woodbury로 랭크 1 보정을 떼고 대각 resolvent만 남기면 Cauchy 곱이 된다. 오른쪽 표가 단계별 비용이다 */
  const CT = [['단계', '비용'], ['순진한 커널', tex(String.raw`O(N^2 L)`)], ['Cauchy 곱 4번 (S4 구현)', tex(String.raw`O(NL)`)], ['Cauchy 곱 (빠른 알고리즘)', tex(String.raw`\tilde O(N + L)`)], ['역 FFT', tex(String.raw`O(L \log L)`)]];
  drv({ part: 'p3', sub: 'S4 ⑤-3 Woodbury', short: 'S4 Woodbury', steps: 3,
    title: '대각 + 랭크 1의 역행렬은 Woodbury로 풀려\n**Cauchy 행렬 곱만 남습니다**',
    head: '랭크 1 항을 어떻게 떼어 내나?',
    rows: [[tex(String.raw`\class{dl_1_N}{\bar C^*}\,\class{dl_N_N}{(I - \bar A z)^{-1}}\,\class{dl_N_1}{\bar B} = \tfrac{2}{1+z}\, \class{dl_1_N}{C^*} \big(\underbrace{g(z) I - A}_{\mathclap{\text{연속 파라미터로 되돌림}}}\big)^{-1} \class{dl_N_1}{B},\qquad g(z) = \tfrac{2}{\Delta}\tfrac{1-z}{1+z}`), 0, 132],
      [tex(String.raw`g I - A = \underbrace{\class{g}{(g I - \Lambda)}}_{D\text{: 대각}} + \underbrace{\class{am}{P Q^*}}_{\text{랭크 1}}`), 1, 82],
      [tex(String.raw`\class{dl_N_N}{(D + PQ^*)^{-1}} = \underbrace{D^{-1}}_{\text{대각 역}} - \class{dl_N_N}{D^{-1}}\,\class{dl_N_1}{P}\, \underbrace{(1 + Q^* D^{-1} P)^{-1}}_{\text{스칼라}}\, \class{dl_1_N}{Q^*}\,\class{dl_N_N}{D^{-1}}`), 2, 132],
      [tex(String.raw`\hat K(z) = \tfrac{2}{1+z}\Big[\tilde C^* R B - \tilde C^* R P\, (1 + Q^* R P)^{-1}\, Q^* R B\Big],\quad R = D^{-1}`), 3, 70],
      [tex(String.raw`Q^* R(z_k) P = \sum_j \underbrace{\frac{q_j^* p_j}{\class{g}{g(z_k) - \lambda_j}}}_{\mathclap{\text{행렬 }M_{kj} = 1/(g_k - \lambda_j)}}`), 3, 100]],
    z: 22, top: 78, w: 1240, lw: 1150, extra: table(1390, 352, [230, 140], CT, 60, 18, (i) => i === 2, .4),
    cues: [cue('왜 안정한가', '다항식 계수가 아니라 노드에서의 함숫값만 다뤄 지수적으로 큰 중간값이 생기지 않습니다')],
    foot: foot(paper('Efficiently Modeling Long Sequences with Structured State Spaces', 2021, '2111.00396') + '.') });
}
{
  const g = T(0, 22, '층 하나의 forward + backward 시간 (ms)', { a: 'start', z: 19, b: 800, c: 'mute' })
    + hbar(160, 50, 780, 60, 140.7, 140.7, 'var(--mute)', 'LSSL', '140.7') + hbar(160, 130, 780, 60, 4.75, 140.7, NEW, 'S4', '4.75 (약 30배 빠름)')
    + L(0, 226, 1100, 226, 'stroke:var(--line);stroke-width:2')
    + T(0, 274, '메모리 (MB)', { a: 'start', z: 19, b: 800, c: 'mute' })
    + hbar(160, 302, 780, 60, 13140, 13140, 'var(--mute)', 'LSSL', '13,140') + hbar(160, 382, 780, 60, 33.5, 13140, NEW, 'S4', '33.5 (약 400분의 1)');
  evid({ part: 'p3', sub: 'S4: 근거와 한계', short: 'S4 근거',
    title: '같은 파라미터의 LSSL보다 S4 층은 약 30배 빠르고\n**메모리를 약 400분의 1로** 씁니다',
    head: 'LSSL과 파라미터를 맞춘 층 하나(A100, 차원 512)는?', fig: sv(40, 92, 1100, 460, g),
    nar: [['e', '계산 통제 비교(파라미터를 맞춘 층 하나, A100, 차원 512): 140.7 → 4.75 ms, 13,140 → 33.5 MB. 정확도 통제 비교(sCIFAR, 파라미터 100K 이하): 초기화만 바꾸면 검증 정확도가 15%p 넘게 갈리고 무작위 NPLR은 성능이 나오지 않음'],
      ['l', '파라미터가 시간에 따라 변하지 않는(LTI) 구조라 내용에 따라 고르지 못함(Mamba가 Selective Copying 실패로 지목). 언어 모델링은 Transformer와 격차가 남음(WikiText-103 ppl 20.95 대 20.51)']],
    foot: foot(paper('Efficiently Modeling Long Sequences with Structured State Spaces', 2021, '2111.00396') + '. Table 2. ' + tex(String.raw`140.7 / 4.75 \approx 29.6,\ 13{,}140 / 33.5 \approx 392`) + '. 막대는 0에서 시작.') });
}


{
  /* 계수 행렬 M_tj(행 t, 열 j). S4는 거리 t−j에만 의존(대각선마다 같은 값), Mamba는 Π ā_s라 칸마다 다르다. 값은 예시 */
  const AS = [.9, .3, .85, .95, .4], toe = (i, j) => j > i ? -1 : Math.pow(.75, i - j), sel = (i, j) => { if (j > i) return -1; let v = 1; for (let s = j + 1; s <= i; s++) v *= AS[s]; return v; };
  const fig = sv(1170, 84, 470, 490,
    Gs(0, T(110, 30, 'S4 계수', { z: 19, b: 800 }) + heat(10, 50, 5, 5, 40, toe, 'var(--ink)') + T(110, 280, '대각선마다 같음', { z: 16, c: 'mute' }))
    + Gs(2, T(350, 30, 'Mamba 계수', { z: 19, b: 800, c: 'g' }) + heat(250, 50, 5, 5, 40, sel) + T(350, 280, '칸마다 다름', { z: 16, b: 700, c: 'g' }))
    + Gs(0, ML(235, 350, ['행 ', tex(String.raw`t`), ', 열 ', tex(String.raw`j`), '의 계수(예시 값)'], { z: 15, c: 'mute' })));
  drv({ part: 'p3', sub: 'Mamba: 유도', short: 'Mamba 유도', steps: 2,
    title: '고정 파라미터로는 내용을 못 골라 Mamba는\n**' + tex(String.raw`\Delta, B, C`) + '를 입력 의존으로 바꾸고 고정 커널은 잃습니다**',
    head: 'S4 식에서 무엇 하나를 바꿨나?',
    rows: [[tex(String.raw`\class{dl_N_1}{x_t} = \class{dl_N_N}{\bar A}\, \class{dl_N_1}{x_{t-1}} + \class{dl_N_1}{\bar B}\, u_t \;\Longrightarrow\; y_t = \sum_j \underbrace{\class{dl_1_N}{C}\, \class{dl_N_N}{\bar A^{\,t-j}}\, \class{dl_N_1}{\bar B}}_{\mathclap{\text{거리 }t-j\text{에만 의존: 고정 커널 }\bar K}}\, u_j`), 0, 162],
      [tex(String.raw`(\Delta_t, B_t, C_t) = \underbrace{\class{g}{f(u_t)}}_{\mathclap{\text{지금 입력에서 계산}}},\qquad \class{dl_N_N}{\bar A_t} = \exp(\Delta_t \class{dl_N_N}{A})`), 1, 142],
      [tex(String.raw`y_t = \sum_j \underbrace{\class{dl_1_N}{C_t} \class{dl_N_N}{\Big(\prod_{s=j+1}^{t} \bar A_s\Big)} \class{dl_N_1}{\bar B_j}}_{\mathclap{\text{입력마다 달라짐: 고정 커널이 없어 FFT 대신 scan}}}\, u_j`), 2, 150]],
    fig, cues: [],
    nar: [['p', 'linear attention·gated convolution·순환 모델·구조화 SSM은 언어에서 attention만큼 성능이 나오지 않고, 원문은 핵심을 내용 기반 추론을 못 하는 데서 찾음. S4 같은 LTI 모델은 ' + tex(String.raw`(\bar A, \bar B)`) + '가 시점마다 같아 간격이 무작위인 Selective Copying과 Induction Heads에서 실패'],
      ['i', '시퀀스 모델링의 핵심은 문맥을 작은 상태로 압축하는 일이므로 ' + tex(String.raw`\Delta, B, C`) + '를 입력의 함수로 만들면 상태 크기를 지키며 <b class="g">무엇을 담고 버릴지</b> 고를 수 있음. 대가로 합성곱 모드를 잃어 하드웨어를 고려한 scan으로 계산']],
    foot: foot(paper('Mamba', 2023, '2312.00752') + '. ' + tex(String.raw`\bar B_t = (\Delta_t A)^{-1}(\exp(\Delta_t A) - I)\,\Delta_t B_t`) + '(ZOH), 공개 구현은 ' + tex(String.raw`\bar B_t \approx \Delta_t B_t`) + '로 근사.') });
}

{
  /* 장난감 예시: 스칼라 채널 하나, A = −1, B̄_t ≈ Δ_t, x_t = e^{−Δ_t} x_{t−1} + Δ_t u_t */
  const TOK = ['the', 'cat', 'um', 'uh', 'sat', 'down'], DL = [.2, 1.5, .1, .1, 1.2, .3], U = [1, 2, .5, .5, 3, 1];
  const xs = []; DL.reduce((p, d, t) => { const v = Math.exp(-d) * p + d * U[t]; xs.push(v); return v; }, 0);
  const W = 230, X0 = 200;
  let g = ML(0, 64, ['선택 ', tex(String.raw`\Delta_t`)], { a: 'start', z: 19, b: 700 }) + ML(0, 154, ['남기는 비율 ', tex(String.raw`e^{-\Delta_t}`)], { a: 'start', z: 19, b: 700 }) + ML(0, 270, ['상태 ', tex(String.raw`x_t`)], { a: 'start', z: 19, b: 700 });
  let cols = '';
  DL.forEach((d, t) => { const x = X0 + t * W, r = Math.exp(-d), h = xs[t] / 4.4 * 100;
    let c = T(x + 100, 20, TOK[t], { z: 18, b: 800 }) + '<rect x="' + (x + 70) + '" y="' + (80 - d * 36) + '" width="60" height="' + d * 36 + '" rx="4" style="fill:var(--g)"/>' + T(x + 140, 76, f2(d), { a: 'start', z: 15, c: 'mute' })
      + '<rect x="' + (x + 70) + '" y="' + (170 - r * 60) + '" width="60" height="' + r * 60 + '" rx="4" style="fill:var(--soft2)"/>' + T(x + 140, 166, f2(r), { a: 'start', z: 15, c: 'mute' })
      + '<rect x="' + (x + 70) + '" y="' + (300 - h) + '" width="60" height="' + h + '" rx="5" style="fill:' + (d > 1 ? 'var(--amber)' : 'var(--g)') + '"/>' + T(x + 100, 294 - h, f2(xs[t]), { z: 16, b: 800 })
      + (t ? AR(x - W + 136, 280, x + 64, 280, 'var(--mute)', 2) : '');
    cols += Gs(t, c, .1); });
  g += L(X0, 80, X0 + 6 * W, 80, 'stroke:var(--line);stroke-width:2') + L(X0, 170, X0 + 6 * W, 170, 'stroke:var(--line);stroke-width:2') + L(X0, 300, X0 + 6 * W, 300, 'stroke:var(--line);stroke-width:2')
    + ML(0, 318, ['호박색: ', tex(String.raw`\Delta`), '가 커서 옛 상태를 지운 토큰'], { a: 'start', z: 18, b: 700, c: 'amber' });
  slides.push({ part: 'p3', sub: 'Mamba', title: 'Mamba는 ' + tex(String.raw`B, C, \Delta`) + '를 입력에서 계산해\n**토큰마다 기억할 양을 고릅니다**', short: 'Mamba', steps: 5,
    cues: [],
    foot: foot(paper('Mamba', 2023, '2312.00752') + '. 토큰, ' + tex(String.raw`\Delta_t, u_t`) + '는 예시 값(' + tex(String.raw`u_t = (1, 2, 0.5, 0.5, 3, 1)`) + '), ' + tex(String.raw`A = -1`) + ', 구현의 근사 ' + tex(String.raw`\bar B_t \approx \Delta_t B`) + '(논문은 ZOH): ' + tex(String.raw`x_t = e^{-\Delta_t} x_{t-1} + \Delta_t u_t`) + '.'),
    body: eqCard(352, [['S4', tex(String.raw`\class{dl_N_1}{x_t} = \class{dl_N_N}{\bar A}\, \class{dl_N_1}{x_{t-1}} + \class{dl_N_1}{\bar B}\, u_t,\;\; y_t = \class{dl_1_N}{C}\, \class{dl_N_1}{x_t}`) + '&nbsp;&nbsp; (' + tex(String.raw`\Delta, B, C`) + '가 시간에 따라 고정)'],
      ['Mamba', tex(String.raw`\class{dl_N_1}{x_t} = \class{g}{\class{dl_N_N}{\bar A_t}}\, \class{dl_N_1}{x_{t-1}} + \class{g}{\class{dl_N_1}{\bar B_t}}\, u_t,\;\; y_t = \class{g}{\class{dl_1_N}{C_t}}\, \class{dl_N_1}{x_t},\;\; \class{dl_N_N}{\bar A_t} = \exp(\Delta_t \class{dl_N_N}{A}),\;\; \class{g}{(\Delta_t, B_t, C_t) = f(u_t)}`)]], .2, 112)
      + cardS({ x: 120, y: 622, w: 1680, h: 318, d: .4, cls: 'gl', head: '토큰마다 상태에 얼마나 남기고 얼마나 새로 쓰나?' }, svk(150, 64, 1600, 330, .76, g + cols)) });
}
{
  /* 4개 토큰 예시: x_t = a_t x_{t−1} + b_t, x_0 = 0 */
  const AV = [.5, .9, .2, .8], BV = [1, 2, 3, 1];
  const op = (p, q) => [p[0] * q[0], q[0] * p[1] + q[1]];
  const l1 = [op([AV[0], BV[0]], [AV[1], BV[1]]), op([AV[2], BV[2]], [AV[3], BV[3]])], l2 = op(l1[0], l1[1]);
  const pr = (p) => '(' + f2(p[0]) + ', ' + f2(p[1]) + ')';
  const nd = (x, y, txt, c) => B(x - 80, y - 26, 160, 50, c || 'var(--soft2)', c ? 'var(--gs)' : 'var(--soft)', 8) + T(x, y + 7, txt, { z: 17, b: 700 });
  let g = ''; const XS = [100, 300, 500, 700];
  XS.forEach((x, i) => { g += nd(x, 40, pr([AV[i], BV[i]])) + ML(x, 90, [['t=1', 't=2', 't=3', 't=4'][i]], { z: 15, c: 'mute' }); });
  let s1 = AR(110, 70, 190, 124, NEW, 2.5) + AR(290, 70, 210, 124, NEW, 2.5) + AR(510, 70, 590, 124, NEW, 2.5) + AR(690, 70, 610, 124, NEW, 2.5) + nd(200, 150, pr(l1[0]), NEW) + nd(600, 150, pr(l1[1]), NEW);
  let s2 = AR(210, 178, 390, 224, NEW, 2.5) + AR(590, 178, 410, 224, NEW, 2.5) + nd(400, 250, pr(l2), NEW) + ML(400, 300, ['두 번째 값 ', tex(String.raw`= x_4 = 3.86`)], { z: 18, b: 800, c: 'g' });
  const sq = ML(0, 24, '순차 계산', { a: 'start', z: 18, b: 800 }) + ML(0, 60, tex(String.raw`x_1 = 1,\ x_2 = 2.9,\ x_3 = 3.58,\ x_4 = 3.86`), { a: 'start', z: 18 }) + T(0, 92, '앞 값을 기다려야 해서 L단계', { a: 'start', z: 18, c: 'mute' });
  slides.push({ part: 'p3', sub: 'Mamba: parallel scan', title: '순환 한 스텝을 결합 연산으로 쓰면\n**순차 L단계가 log L 깊이의 트리**가 됩니다', short: 'Mamba parallel scan', steps: 2,
    cues: [cue('왜 되나', '연산이 결합 법칙을 만족해 묶는 순서를 바꿔도 결과가 같으므로, 이웃끼리 먼저 묶어도 됩니다')],
    foot: foot(paper('Mamba', 2023, '2312.00752') + '. ' + tex(String.raw`a_t = \bar A_t,\ b_t = \bar B_t u_t`) + '(예시 값).'),
    body: eqCard(352, [['한 스텝', tex(String.raw`x_t = a_t\, x_{t-1} + b_t \quad\Longleftrightarrow\quad (a_t, b_t)`)],
      ['결합 연산', tex(String.raw`(a_1, b_1) \bullet (a_2, b_2) = (\class{g}{a_1 a_2},\ \class{g}{a_2 b_1 + b_2})`) + '&nbsp;&nbsp; 두 스텝을 한 스텝으로 합침']])
      + cardS({ x: 120, y: 540, w: 1180, h: 400, d: .4, cls: 'gl', head: '네 토큰의 상태를 트리로 어떻게 합치나?' }, sv(160, 66, 820, 380, g + Gs(1, s1, .1) + Gs(2, s2, .1)))
      + cardS({ x: 1330, y: 540, w: 470, h: 400, d: .55, head: '순차로 풀면?' }, sv(34, 90, 420, 120, sq)) });
}

{
  const h = B(0, 0, 1000, 130, 'var(--soft2)', 'var(--soft)', 12) + T(30, 44, 'HBM', { a: 'start', z: 24, b: 800 })
    + ML(160, 44, ['입력 ', tex(String.raw`\Delta`)], { a: 'start', z: 19 }) + dimsvg(232, 46, ['B', 'L', 'D'], 24, 'start')
    + ML(330, 44, tex(String.raw`B, C`), { a: 'start', z: 19 }) + dimsvg(386, 46, ['B', 'L', 'N'], 24, 'start') + ML(484, 44, tex(String.raw`A`), { a: 'start', z: 19 }) + dimsvg(510, 46, ['D', 'N'], 24, 'start')
    + ML(160, 92, ['출력 ', tex(String.raw`y`)], { a: 'start', z: 19 }) + dimsvg(232, 94, ['B', 'L', 'D'], 24, 'start')
    + AR(300, 136, 300, 216, NEW, 4) + T(316, 184, '읽기 O(BLD + DN)', { a: 'start', z: 17, b: 700, c: 'g' }) + AR(700, 216, 700, 136, NEW, 4) + T(716, 184, '쓰기 y만', { a: 'start', z: 17, b: 700, c: 'g' })
    + B(0, 222, 1000, 150, NEW, 'var(--gs)', 12) + T(30, 266, 'SRAM', { a: 'start', z: 24, b: 800 })
    + T(160, 266, '확장 상태', { a: 'start', z: 19 }) + dimsvg(256, 268, ['B', 'L', 'D', 'N'], 24, 'start') + T(354, 266, '을 여기서만 만들고', { a: 'start', z: 19 }) + T(160, 304, '이산화 → scan → C와 곱을 한 커널에서 끝냅니다', { a: 'start', z: 19 })
    + T(160, 342, '역전파 때는 저장하지 않고 다시 계산합니다', { a: 'start', z: 18, c: 'mute' });
  slides.push({ part: 'p3', sub: 'Mamba: scan', title: '입력 의존이라 합성곱을 못 쓰는 Mamba는\n**확장 상태를 SRAM 안에서만** 만듭니다', short: 'Mamba scan',
    cues: [],
    foot: foot(paper('Mamba', 2023, '2312.00752') + '. ' + tex(String.raw`B`) + ': batch, ' + tex(String.raw`L`) + ': 길이, ' + tex(String.raw`D`) + ': 채널, ' + tex(String.raw`N`) + ': 상태 차원(16).'),
    body: cardS({ x: 120, y: 356, w: 1680, h: 584, d: .2, cls: 'gl', head: '어떤 텐서가 어느 메모리에 있고 무엇이 오가나?' }, sv(340, 100, 1000, 380, h)) });
}

{
  /* Mamba 층 하나의 HBM ↔ SRAM 바이트(예시 B = 1, L = 2K, D = 2048, N = 16, 2 B). 굵기 = 3.5·log2(바이트/1 KB) */
  const wd = (b) => Math.max(3, 3.5 * Math.log2(b / 1024));
  const fat = (x1, x2, y, w, c, left) => { const h = w / 2 + 10; return left
    ? '<rect x="' + (x2 + 26) + '" y="' + (y - w / 2) + '" width="' + (x1 - x2 - 26) + '" height="' + w + '" style="fill:' + c + '"/><polygon points="' + x2 + ',' + y + ' ' + (x2 + 26) + ',' + (y - h) + ' ' + (x2 + 26) + ',' + (y + h) + '" style="fill:' + c + '"/>'
    : '<rect x="' + x1 + '" y="' + (y - w / 2) + '" width="' + (x2 - x1 - 26) + '" height="' + w + '" style="fill:' + c + '"/><polygon points="' + x2 + ',' + y + ' ' + (x2 - 26) + ',' + (y - h) + ' ' + (x2 - 26) + ',' + (y + h) + '" style="fill:' + c + '"/>'; };
  const box = (x, y, h, l, s, c, f) => B(x, y, 290, h, c, f, 12) + T(x + 145, y + 40, l, { z: 21, b: 800 }) + ML(x + 145, y + 76, s, { z: 18, c: 'mute' });
  const MB = 1024 * 1024;
  let g = T(0, 24, '나이브 (커널 따로)', { a: 'start', z: 22, b: 800 })
    + box(0, 40, 150, 'HBM', '', 'var(--soft2)', 'var(--soft)') + T(128, 116, '확장 상태', { a: 'end', z: 18, c: 'mute' }) + dimsvg(138, 118, ['B', 'L', 'D', 'N'], 22, 'start') + box(800, 40, 150, 'SRAM · SM', '이산화 · scan · C 곱', 'var(--soft2)', 'var(--soft)')
    + fat(794, 296, 82, wd(128 * MB), 'var(--amber)', 1) + T(545, 82 - wd(128 * MB) / 2 - 12, '쓰기 128 MB', { z: 20, b: 800, c: 'amber' })
    + fat(296, 794, 160, wd(128 * MB), 'var(--amber)') + T(545, 160 + wd(128 * MB) / 2 + 26, '다시 읽기 128 MB', { z: 20, b: 800, c: 'amber' })
    + L(0, 236, 1090, 236, 'stroke:var(--line);stroke-width:2')
    + T(0, 276, '융합 커널 (Mamba)', { a: 'start', z: 22, b: 800, c: 'g' })
    + box(0, 292, 150, 'HBM', '', NEW, 'var(--gs)') + ML(138, 368, ['입력 ', tex(String.raw`x, \Delta`)], { a: 'end', z: 18, c: 'mute' }) + dimsvg(148, 370, ['B', 'L', 'D'], 22, 'start')
    + box(800, 292, 150, 'SRAM · SM', '', NEW, 'var(--gs)') + T(1000, 368, '확장 상태는 여기서만', { a: 'end', z: 18, c: 'mute' }) + dimsvg(1010, 370, ['D', 'N'], 22, 'start')
    + fat(296, 794, 334, wd(16 * MB), 'var(--g)') + T(545, 334 - wd(16 * MB) / 2 - 12, '읽기 16 MB', { z: 20, b: 800, c: 'g' })
    + fat(794, 296, 410, wd(8 * MB), 'var(--g)', 1) + T(545, 410 + wd(8 * MB) / 2 + 26, ['출력 ', 'y 쓰기 8 MB'].join(''), { z: 20, b: 800, c: 'g' });
  const V = [['확장 상태 HBM 왕복', '256 MB', '0'], ['층 전체 HBM I/O', '약 280 MB', '약 24 MB']];
  slides.push({ part: 'p3', sub: 'Mamba: HBM 바이트', title: 'Mamba의 융합 커널은 확장 상태를 HBM에 쓰지 않아\n**층 하나의 I/O를 약 12분의 1로** 줄입니다', short: 'Mamba 바이트',
    cues: [cue('FLOP', '두 경로의 계산량은 같은 ' + tex(String.raw`O(BLDN)`) + '이고 줄어드는 것은 바이트뿐입니다')],
    foot: foot(paper('Mamba', 2023, '2312.00752') + '. 예시 ' + tex(String.raw`B = 1,\ L = 2048,\ D = 2048,\ N = 16`) + ', BF16(2바이트): 확장 상태 ' + tex(String.raw`LDN \cdot 2`) + ' B ' + tex(String.raw`= 128`) + ' MB, 입력 ' + tex(String.raw`x, \Delta`) + ' ' + tex(String.raw`2 \cdot LD \cdot 2`) + ' B ' + tex(String.raw`= 16`) + ' MB, 출력 ' + tex(String.raw`LD \cdot 2`) + ' B ' + tex(String.raw`= 8`) + ' MB(' + tex(String.raw`B, C, A`) + ' 약 0.2 MB 생략). 나이브 ' + tex(String.raw`\approx 16 + 256 + 8`) + ' MB, 배수 ' + tex(String.raw`280 / 24 \approx 12`) + '. 화살표 굵기 ' + tex(String.raw`= 3.5 \log_2(\text{bytes}/1\,\text{KB})`) + ' px.'),
    body: cardS({ x: 120, y: 352, w: 1230, h: 588, d: .2, cls: 'gl', head: 'Mamba 층 하나를 학습할 때 HBM과 SRAM 사이를 몇 바이트가 오가나?' }, sv(60, 80, 1110, 480, g))
      + cardS({ x: 1380, y: 352, w: 420, h: 588, d: .4, head: '예시 구성의 실제 값' }, V.map((r, i) => inner(30, 86 + i * 220, 360, 20, r[0], 'b7 m') + inner(30, 122 + i * 220, 360, 22, '나이브 ' + r[1], 'b7') + inner(30, 156 + i * 220, 360, 22, '융합 ' + r[2], 'b7 g')).join('')) });
}
{
  /* 원리 장: 같은 6토큰에서 S4는 Δ를 0.5로 고정, Mamba는 토큰마다 Δ_t(Mamba 장과 같은 예시 값). x_t = e^{-Δ} x_{t-1} + Δ u_t, A = -1 */
  const TOK = ['the', 'cat', 'um', 'uh', 'sat', 'down'], U = [1, 2, .5, .5, 3, 1];
  const UT = [tex(String.raw`u = 1`), tex(String.raw`u = 2`), tex(String.raw`u = 0.5`), tex(String.raw`u = 0.5`), tex(String.raw`u = 3`), tex(String.raw`u = 1`)];
  const fig = (DL, c, l1, l2, lc) => { const xs = []; DL.reduce((p, d, t) => { const v = Math.exp(-d) * p + d * U[t]; xs.push(v); return v; }, 0);
    let s = ML(24, 100, ['선택 ', tex(String.raw`\Delta_t`)], { a: 'start', z: 18, b: 700 }) + ML(24, 230, ['상태 ', tex(String.raw`x_t`)], { a: 'start', z: 18, b: 700 })
      + L(130, 120, 810, 120, 'stroke:var(--line);stroke-width:2') + L(130, 250, 810, 250, 'stroke:var(--line);stroke-width:2');
    DL.forEach((d, t) => { const x = 130 + t * 113, h = xs[t] / 4.4 * 100;
      s += T(x + 56, 26, TOK[t], { z: 18, b: 800 }) + ML(x + 56, 50, UT[t], { z: 14, c: 'mute' })
        + '<rect x="' + (x + 34) + '" y="' + (120 - d * 40) + '" width="44" height="' + d * 40 + '" rx="4" style="fill:' + c + '"/>' + T(x + 84, 116, f2(d), { a: 'start', z: 15, c: 'mute' })
        + '<rect x="' + (x + 34) + '" y="' + (250 - h).toFixed(1) + '" width="44" height="' + h.toFixed(1) + '" rx="4" style="fill:var(--soft2)"/>' + T(x + 56, (242 - h).toFixed(1), f2(xs[t]), { z: 15, b: 800 }); });
    return s + ML(24, 296, l1, { a: 'start', z: 21, b: 800, c: lc }) + ML(24, 334, l2, { a: 'start', z: 18, b: 600, c: 'mute' }); };
  principle({ part: 'p3', sub: 'Mamba: S4 → S6 비교', short: 'Mamba 비교',
    title: '같은 Mamba 구조에서 층만 S4 → S6로 바꾸면\n**Pile perplexity가 10.54에서 8.69로** 내려갑니다', metric: 'Pile ppl (낮을수록 좋음)',
    B: { h: 'S4: ' + tex(String.raw`\Delta, B, C`) + '가 시간에 따라 고정', fig: fig([.5, .5, .5, .5, .5, .5], SUB, ['모든 토큰에 같은 ', tex(String.raw`\Delta = 0.5`)], '「um」 「uh」도 「cat」 「sat」과 같은 비율로 상태에 씀', 'amber'), v: 10.54, t: '10.54' },
    A: { h: 'Mamba(S6): ' + tex(String.raw`\Delta, B, C`) + '를 입력에서 계산', fig: fig([.2, 1.5, .1, .1, 1.2, .3], NEW, ['토큰마다 ', tex(String.raw`\Delta_t`), ': 내용에 따라 남길 양을 고름'], '「um」 「uh」는 거의 건너뛰고 「cat」 「sat」에서 옛 상태를 지움', 'g'), v: 8.69, t: '8.69' },
    keep: '약 350M · Pile · Chinchilla token에서 Mamba 구조는 그대로 두고 SSM 층만 S4에서 S6로 바꿨습니다',
    foot: foot('<span style="word-break:keep-all">' + paper('Mamba', 2023, '2312.00752') + ' Table 6(§4.6.1). 토큰과 ' + tex(String.raw`\Delta, u`) + '는 예시 값(S4 쪽 ' + tex(String.raw`\Delta = 0.5`) + ', Mamba 쪽은 Mamba 장과 같음), ' + tex(String.raw`A = -1`) + ': ' + tex(String.raw`x_t = e^{-\Delta_t} x_{t-1} + \Delta_t u_t`) + '. 막대는 0에서 시작. H3 구조에서는 10.30 → 8.95.</span>') });
}
{
  const R = [['gate 없음 + S4', 18.3, 'var(--mute)'], ['gate 없음 + S6', 97.0, NEW], ['H3 + S4', 57.0, SUB], ['H3 + S6', 99.7, NEW], ['Mamba 구조 + S4', 56.4, SUB], ['Mamba 구조 + S6', 99.8, NEW]];
  const g = R.map((r, i) => hbar(250, i * 58 + Math.floor(i / 2) * 18, 700, 44, r[1], 100, r[2], r[0], r[1].toFixed(1))).join('');
  evid({ part: 'p3', sub: 'Mamba: 통념과 근거', short: 'Mamba 근거',
    title: '통념: 구조에 gating을 더하면 입력 의존성이 생긴다\n→ Mamba: **gate + S4는 57%, gate 없는 S6는 97%**입니다',
    body: cardS({ x: 120, y: 352, w: 1180, h: 588, d: .2, head: 'Selective Copying(' + tex(String.raw`L = 4096`) + ') 정확도: 구조는 그대로, 층만 S4 → S6' }, sv(40, 90, 1100, 400, g)
      + hr(486) + inner(40, 506, 1100, 18, '통념(원문 §4.1.1): "many previous works argue that adding architecture gating … can endow models with data-dependence"', 'b5 m')),
    nar: [['e', '통제 비교(구조 고정, 층만 S4 → S6, 2층, ' + tex(String.raw`D = 64`) + '): 왼쪽 그림. 언어 모델링(약 350M, Pile, Chinchilla token)에서도 층만 바꾸면 ppl이 Mamba 구조 10.54 → <b class="g">8.69</b>, H3 구조 10.30 → 8.95'],
      ['l', 'selective SSM은 합성곱 모드를 못 쓰고 행렬곱 장치를 활용하지 못해 CNN·Transformer보다 덜 효율적(Mamba-2가 지목). 원문은 7B 미만 실험이고 연속 신호에서는 선택이 불리할 수 있다고 밝힘']],
    foot: foot(paper('Mamba', 2023, '2312.00752') + '. Table 1, 막대 = 정확도(%), 0에서 시작.') });
}
{
  /* Π ā_s의 모양: Mamba는 채널마다 다른 대각, Mamba-2는 모든 채널이 같은 값(스칼라 × I). 값은 예시 */
  const DG = [.9, .3, .6, .8], dg = (v) => (i, j) => i === j ? (typeof v === 'number' ? v : v[i]) : -1;
  const fig = sv(1170, 84, 470, 490,
    Gs(0, T(100, 30, 'Mamba', { z: 19, b: 800 }) + heat(12, 50, 4, 4, 44, dg(DG), 'var(--ink)'))
    + Gs(1, T(350, 30, 'Mamba-2', { z: 19, b: 800, c: 'g' }) + heat(262, 50, 4, 4, 44, dg(.6))));
  drv({ part: 'p3', sub: 'Mamba-2: 유도', short: 'Mamba-2 유도', steps: 2,
    title: 'Mamba scan은 행렬곱 장치를 못 써 Mamba-2는\n**감쇠를 스칼라로 줄여 masked attention 꼴로** 바꿨습니다',
    head: 'Mamba 식에서 무엇 하나를 바꿨나?',
    rows: [[tex(String.raw`y_t = \sum_{j \le t} \class{dl_1_N}{C_t^\top} \underbrace{\class{dl_N_N}{\Big(\prod_{s=j+1}^{t} \bar A_s\Big)}}_{\mathclap{\text{채널마다 다른 대각 행렬}}} \class{dl_N_1}{\bar B_j}\, u_j,\qquad \class{dl_N_N}{\bar A_s} = \exp(\Delta_s \class{dl_N_N}{A})`), 0, 176],
      [tex(String.raw`\class{dl_N_N}{A} = \class{g}{a}\, \class{dl_N_N}{I} \;\Longrightarrow\; \class{dl_N_N}{\prod_{s=j+1}^{t} \bar A_s} = \underbrace{\class{g}{(a_t \cdots a_{j+1})}}_{\mathclap{\text{숫자 하나: 곱 밖으로 나옴}}}\, \class{dl_N_N}{I},\qquad a_s = e^{\Delta_s a}`), 1, 162],
      [tex(String.raw`y_t = \sum_{j \le t} \underbrace{\class{g}{L_{tj}}}_{\text{mask}} \class{dl_1_N}{(\underbrace{C_t}_{q})^{\!\top}} \class{dl_N_1}{\underbrace{\bar B_j}_{k}}\, \underbrace{u_j}_{v} \;\Longrightarrow\; y = (\class{dl_T_T}{L} \odot \class{dl_T_N}{C} \class{dl_N_T}{\bar B^\top})\, \class{dl_T_1}{u}`), 2, 110]],
    fig, cues: [cue('이름', '이 동치를 논문은 state space duality(SSD)라고 부릅니다')],
    nar: [['p', 'SSM 개발이 Transformer의 이론·하드웨어 최적화 흐름과 떨어져 Transformer만큼 효율적으로 학습하기 어려움. Mamba의 selective SSM은 순환 모드로만 계산되어 행렬곱 장치를 쓰지 못하고, 상태 크기 ' + tex(String.raw`N`) + '을 키우면 scan이 선형으로 느려짐'],
      ['i', 'SSM은 semiseparable 행렬 곱과 같고, ' + tex(String.raw`A`) + '를 스칼라 × 단위행렬로 제한하면 순환형과 attention 같은 이차형이 서로의 쌍대가 되어, 블록으로 나누면 <b class="g">연산 대부분이 행렬곱</b>이 됨']],
    foot: foot(paper('Transformers are SSMs', 2024, '2405.21060') + '. 농도는 예시.') });
}

{
  /* M_ji = a_j ⋯ a_{i+1} (C_j^T B_i = 1로 둔 예시). 대각 블록(3×3)은 attention, 나머지는 상태로 넘긴다 */
  const AV = [.9, .5, .9, .9, .2, .9], n = 6, cs = 40, Y0 = 34;
  const JJ = [tex(String.raw`j=1`), tex(String.raw`j=2`), tex(String.raw`j=3`), tex(String.raw`j=4`), tex(String.raw`j=5`), tex(String.raw`j=6`)];
  const m = (j, i) => { let p = 1; for (let s = i + 1; s <= j; s++) p *= AV[s]; return p; };
  let g = ML(n * cs / 2 + 40, 14, tex(String.raw`M_{ji} = C_j^\top\, a_j \cdots a_{i+1}\, B_i`), { z: 18 });
  for (let j = 0; j < n; j++) { g += ML(30, Y0 + j * cs + cs / 2 + 5, JJ[j], { a: 'end', z: 14, c: 'mute' }) + T(40 + j * cs + cs / 2, Y0 + n * cs + 22, String(AV[j]), { z: 14, c: 'mute' });
    for (let i = 0; i < n; i++) g += i > j ? cell(40 + i * cs, Y0 + j * cs, cs, cs, 0, null, 'var(--soft)') : cell(40 + i * cs, Y0 + j * cs, cs, cs, m(j, i) * .9, f2(m(j, i)), Math.floor(i / 3) === Math.floor(j / 3) ? NEW : SUB); }
  g += L(40 + 3 * cs - 1, Y0, 40 + 3 * cs - 1, Y0 + n * cs, 'stroke:var(--ink);stroke-width:2') + L(40, Y0 + 3 * cs - 1, 40 + n * cs, Y0 + 3 * cs - 1, 'stroke:var(--ink);stroke-width:2')
    + ML(30, Y0 + n * cs + 22, tex(String.raw`a_j`), { a: 'end', z: 14, c: 'mute' }) + ML(40 + n * cs + 16, Y0 + 4 * cs + 18, ['토큰 5의 ', tex(String.raw`a = 0.2`)], { a: 'start', z: 18, b: 700, c: 'amber' }) + T(40 + n * cs + 16, Y0 + 4 * cs + 44, '왼쪽 값을 줄임', { a: 'start', z: 18, c: 'mute' });
  const R = [[NEW, 'SSM으로 계산', '순환 scan · 선형 시간'], [NEW, 'attention으로 계산', tex(String.raw`(L \odot C B^\top)\, x`) + ' · 이차 시간'], [SUB, '블록 분해(SSD)', '대각 블록(초록)은 행렬곱, 비대각 블록(호박색)은 ' + tex(String.raw`\mathrm{rank} \le N`) + '이라 chunk 상태로 전달']];
  slides.push({ part: 'p3', sub: 'Mamba-2 / SSD', title: 'Mamba-2는 감쇠를 head당 스칼라로 줄여\n**SSM과 masked attention을 한 행렬**로 봅니다', short: 'Mamba-2',
    cues: [],
    foot: foot(paper('Transformers are SSMs', 2024, '2405.21060') + '. ' + tex(String.raw`a_t`) + '는 예시 값, ' + tex(String.raw`C_j^\top B_i = 1`) + ', 칸 값 ' + tex(String.raw`M_{ji} = a_j \cdots a_{i+1}`) + '.'),
    body: eqCard(352, [['Mamba', tex(String.raw`\class{dl_N_1}{x_t} = \class{dl_N_N}{\bar A_t}\, \class{dl_N_1}{x_{t-1}} + \class{dl_N_1}{\bar B_t}\, u_t`) + '&nbsp;&nbsp; (' + tex(String.raw`\bar A_t`) + '는 채널마다 다른 대각)'],
      ['Mamba-2', tex(String.raw`\class{dl_N_P}{S_t} = \class{g}{a_t}\, \class{dl_N_P}{S_{t-1}} + \class{dl_N_1}{B_t} \class{dl_1_P}{x_t^\top},\;\; \class{dl_P_1}{y_t} = \class{dl_P_N}{S_t^\top} \class{dl_N_1}{C_t}`) + '&nbsp;&nbsp; (' + tex(String.raw`\class{g}{a_t}`) + ': head당 스칼라, ' + tex(String.raw`B \leftrightarrow k,\ C \leftrightarrow q,\ x \leftrightarrow v`) + ')']], .2, 112)
      + cardS({ x: 120, y: 622, w: 760, h: 318, d: .4, cls: 'gl', head: '출력 ' + tex(String.raw`y = Mx`) + '의 행렬 ' + tex(String.raw`M`) + '은 실제로 어떤 값인가?' }, svk(170, 64, 560, 320, .78, g))
      + R.map((r, i) => cardS({ x: 910, y: 622 + i * 110, w: 890, h: 98, d: .55 + i * .12 },
        '<div class="abs" style="left:0;top:0;bottom:0;width:10px;background:' + r[0] + '"></div>' + inner(36, 12, 300, 24, r[1], 'b8') + inner(36, 52, 820, 21, r[2], 'b5 m'))).join('') });
}
{
  const n = 6, cs = 48;
  let g = heat(0, 30, n, n, cs, (i, j) => j > i ? -1 : .8, (i, j) => Math.floor(i / 3) === Math.floor(j / 3) ? NEW : SUB);
  g += L(3 * cs - 1, 30, 3 * cs - 1, 30 + n * cs, 'stroke:var(--ink);stroke-width:2') + L(0, 30 + 3 * cs - 1, n * cs, 30 + 3 * cs - 1, 'stroke:var(--ink);stroke-width:2')
    + '<rect x="0" y="' + (30 + 3 * cs) + '" width="' + 3 * cs + '" height="' + 3 * cs + '" style="fill:none;stroke:var(--amber);stroke-width:4"/>'
    + ML(0, 30 + n * cs + 34, ['호박색 블록 ', tex(String.raw`M_{[2,1]} = C_{[2]}\, \mathrm{diag}(\cdot)\, B_{[1]}^\top`)], { a: 'start', z: 18, c: 'amber' }) + T(0, 30 + n * cs + 64, '→ rank ≤ N (semiseparable)', { a: 'start', z: 17, b: 700, c: 'amber' }).replace('rank ≤ N', '랭크가 N 이하');
  g += ML(1.5 * cs, 18, 'chunk 1', { z: 15, c: 'mute' }) + ML(4.5 * cs, 18, 'chunk 2', { z: 15, c: 'mute' });
  const ST = [[NEW, '1. 대각 블록', 'chunk 안을 이차 형태(attention처럼)로', tex(String.raw`(L \odot CB^\top)\,x`) + ' · 행렬곱'],
    [SUB, '2. 입력 → 상태', 'chunk마다 0에서 시작한 끝 상태', tex(String.raw`\mathrm{BMM}(T/Q, N, P, Q)`)],
    [SUB, '3. 상태 → 상태', 'chunk 경계 상태를 스칼라 scan으로 전달', tex(String.raw`T/Q`) + '개만 순차, ' + tex(String.raw`O(TN^2/Q)`)],
    [SUB, '4. 상태 → 출력', '올바른 시작 상태를 chunk 안 출력으로', tex(String.raw`\mathrm{BMM}(T/Q, Q, P, N)`)]];
  slides.push({ part: 'p3', sub: 'Mamba-2: 블록 분해', title: 'SSD는 M을 chunk 블록으로 나눠\n**네 단계의 행렬곱**으로 계산합니다', short: 'SSD 블록 분해', steps: 3,
    cues: [cue('semiseparable', '하삼각 부분에서 잘라 낸 어떤 블록도 랭크가 상태 차원 ' + tex(String.raw`N`) + ' 이하인 행렬입니다')],
    foot: foot(paper('Transformers are SSMs', 2024, '2405.21060') + '. ' + tex(String.raw`T`) + ': 길이, ' + tex(String.raw`Q`) + ': chunk 길이, ' + tex(String.raw`P`) + ': head 차원. ' + tex(String.raw`N = P = Q`) + '이면 총 ' + tex(String.raw`O(TN^2)`) + ' FLOP.'),
    body: cardS({ x: 120, y: 352, w: 760, h: 588, d: .2, cls: 'gl', head: '비대각 블록은 왜 싸게 계산되나?' }, sv(40, 100, 680, 360, g))
      + ST.map((s, i) => Hs(i, cardS({ x: 910, y: 352 + i * 148, w: 890, h: 134, d: .1 },
        '<div class="abs" style="left:0;top:0;bottom:0;width:10px;background:' + s[0] + '"></div>' + inner(36, 16, 380, 24, s[1], 'b8') + inner(36, 58, 820, 20, s[2], 'b5') + inner(36, 92, 820, 19, s[3], 'b5 m')))).join('') });
}
{
  /* 왼쪽: Fig. 10의 경향(길이 4K에서 N을 키울 때 시간). 값 없는 개념도. 오른쪽: Table 4 블록 ablation perplexity(막대는 11에서 시작) */
  const X = (i) => 40 + i * 140, Y = (v) => 300 - v * 220;
  let a = T(0, 22, '길이 4K에서 상태 N을 키우면 (개념도)', { a: 'start', z: 19, b: 800, c: 'mute' }) + L(40, 300, 480, 300, 'stroke:var(--mute);stroke-width:2') + L(40, 300, 40, 60, 'stroke:var(--mute);stroke-width:2')
    + ML(260, 336, ['상태 크기 ', tex(String.raw`N`)], { z: 18, c: 'mute' }) + T(52, 70, '시간', { a: 'start', z: 17, c: 'mute' })
    + '<polyline points="' + [0, 1, 2, 3].map((i) => X(i) + ',' + Y(.15 + i * .25)).join(' ') + '" style="fill:none;stroke:var(--amber);stroke-width:4"/>' + T(X(3) - 6, Y(.9) - 12, 'Mamba 융합 scan', { a: 'end', z: 18, b: 800, c: 'amber' })
    + '<polyline points="' + [0, 1, 2, 3].map((i) => X(i) + ',' + Y(.1 + i * .015)).join(' ') + '" style="fill:none;stroke:var(--g);stroke-width:4"/>' + T(X(3), Y(.15) - 14, 'SSD', { a: 'end', z: 18, b: 800, c: 'g' });
  const bar = (y, lab, v, c) => T(620, y + 30, lab, { a: 'start', z: 18, b: 700 }) + '<rect x="820" y="' + y + '" width="' + ((v - 11) * 300).toFixed(1) + '" height="44" rx="5" style="fill:' + c + ';fill-opacity:.82"/>' + T(830 + (v - 11) * 300, y + 30, v.toFixed(2), { a: 'start', z: 18, b: 800, c: c === NEW ? 'g' : 'ink' });
  const b = T(620, 22, '블록 ablation perplexity', { a: 'start', z: 19, b: 800, c: 'mute' }) + T(620, 48, '(약 126~129M, 낮을수록 좋음)', { a: 'start', z: 17, c: 'mute' }) + bar(90, 'Mamba-1 블록', 11.76, 'var(--mute)') + bar(160, 'Mamba-2 블록', 11.49, NEW);
  evid({ part: 'p3', sub: 'Mamba-2: 근거와 한계', short: 'Mamba-2 근거',
    title: '같은 SSM 층에서 SSD는 Mamba scan보다 2~8배 빠르고\n**상태 N을 키워도 속도가 거의 그대로**입니다',
    head: '같은 층을 같은 GPU에서 재면?', fig: sv(40, 110, 1100, 360, a + L(570, 20, 570, 340, 'stroke:var(--line);stroke-width:2') + b),
    nar: [['e', '통제 비교(같은 SSM 층, A100 80GB PCIe): ' + tex(String.raw`N = 64`) + '에서 SSD가 Mamba 융합 scan보다 <b class="g">2~8배</b> 빠르고 길이 2K부터 FlashAttention-2보다 빠름. 길이 4K에서 ' + tex(String.raw`N`) + '을 키우면 scan은 선형으로 느려지고 SSD는 거의 그대로. 블록 통제 비교: ppl 11.76 → 11.49(학습 token 수 미확인)'],
      ['l', '스칼라 감쇠는 모든 연관을 같은 비율로 줄여 특정 key만 고치지 못함(GDN이 지목). Mamba-3는 실수 고유값만 써서 parity 같은 상태 추적을 못 하고 decode 산술 강도가 낮다고 지목']],
    foot: foot(paper('Transformers are SSMs', 2024, '2405.21060') + '. 왼쪽 곡선은 Fig. 10의 경향만 옮긴 개념도, 오른쪽은 Table 4이고 막대는 11에서 시작.') });
}


{
  const eu = (() => { const p = (t) => [40 + t * 300, 200 - (60 + 70 * Math.sin(t * 2.2 + .3))]; let d = 'M'; for (let k = 0; k <= 20; k++) { const q = p(k / 20); d += q[0].toFixed(1) + ' ' + q[1].toFixed(1) + ' '; }
    const a = p(0), b = p(1);
    return '<rect x="40" y="' + b[1].toFixed(1) + '" width="300" height="' + (200 - b[1]).toFixed(1) + '" style="fill:var(--soft2);fill-opacity:.7"/>'
      + '<polygon points="40,200 40,' + a[1].toFixed(1) + ' 340,' + b[1].toFixed(1) + ' 340,200" style="fill:var(--g);fill-opacity:.35;stroke:var(--g);stroke-width:2.5"/>'
      + '<path d="' + d + '" style="fill:none;stroke:var(--ink);stroke-width:3"/>' + L(20, 200, 380, 200, 'stroke:var(--mute);stroke-width:2')
      + ML(40, 230, tex(String.raw`\tau_{t-1}`), { z: 19 }) + ML(340, 230, tex(String.raw`\tau_t`), { z: 19 }) + T(190, 26, '회색: Euler(끝점 하나)', { z: 18, b: 600, c: 'mute' }) + T(190, 50, '초록: 사다리꼴(양 끝점)', { z: 18, b: 700, c: 'g' }); })();
  const rot = (() => { let s = '<circle cx="190" cy="125" r="95" style="fill:none;stroke:var(--line);stroke-width:2"/>' + L(70, 125, 310, 125, 'stroke:var(--mute);stroke-width:1.5') + L(190, 20, 190, 230, 'stroke:var(--mute);stroke-width:1.5');
    [.2, .45, .7, .9].forEach((r) => { s += '<circle cx="' + (190 + r * 95) + '" cy="125" r="7" style="fill:var(--mute)"/>'; });
    for (let k = 0; k < 7; k++) { const a = k * .7, r = 90 * Math.pow(.93, k); s += '<circle cx="' + (190 + r * Math.cos(a)).toFixed(1) + '" cy="' + (125 - r * Math.sin(a)).toFixed(1) + '" r="8" style="fill:var(--g)"/>'; }
    return s + T(300, 112, '1', { z: 18, c: 'mute' }) + ML(190, 252, ['회색: Mamba-2 (실수 ', tex(String.raw`[0, 1]`), ')'], { z: 18, c: 'mute' }); })();
  const mimo = (() => { const R2 = (x, y, w, h, c, f, l) => B(x, y, w, h, c, f, 4) + dimsvg(x + w / 2, y + h + 26, l, 22);
    const XX = tex(String.raw`\times`), TO = tex(String.raw`\to`);
    return T(0, 22, 'SISO', { a: 'start', z: 20, b: 800 }) + R2(70, 6, 22, 90, 'var(--soft2)', 'var(--soft)', ['N', '1']) + ML(112, 60, XX, { z: 24, c: 'mute' }) + R2(128, 40, 90, 22, 'var(--soft2)', 'var(--soft)', ['1', 'P']) + ML(240, 60, TO, { z: 24, c: 'mute' }) + R2(262, 6, 90, 90, 'var(--soft2)', 'var(--soft)', ['N', 'P'])
      + T(0, 152, 'MIMO', { a: 'start', z: 20, b: 800 }) + R2(70, 136, 66, 90, NEW, 'var(--gs)', ['N', 'R']) + ML(152, 190, XX, { z: 24, c: 'mute' }) + R2(168, 170, 90, 56, NEW, 'var(--gs)', ['R', 'P']) + ML(272, 190, TO, { z: 24, c: 'mute' }) + R2(290, 136, 90, 90, 'var(--soft2)', 'var(--soft)', ['N', 'P']) + T(386, 252, '그대로', { a: 'start', z: 18, b: 500, c: 'mute' }); })();
  const ns = NS([['p', 'inference-first 관점에서 본 Mamba-2의 세 공백: 학습 속도를 위해 표현력을 희생했고, parity 같은 상태 추적을 못 하며, decode 산술 강도가 SISO 약 2.5 ops/byte로 H100 bf16 행렬곱(약 295)에 크게 못 미쳐 하드웨어가 놂'],
    ['i', 'SSM 원리로 세 곳을 고침: 사다리꼴(2차 정확도) 이산화로 표현력을, 복소 상태로 상태 추적을, MIMO로 상태 크기를 그대로 두고 decode 연산량을 늘려 <b class="g">산술 강도</b>를 올림']], [840, 840]);
  const ph = ns.top - 20 - 352;
  const P = (x, head, g, t, d) => cardS({ x, y: 352, w: 540, h: ph, d, head }, '<div class="abs" style="left:120px;top:76px"><svg viewBox="0 0 400 260" width="300" height="195" style="font-family:inherit;overflow:visible">' + g + '</svg></div>' + inner(30, 286, 480, 19, t, 'b5'));
  slides.push({ part: 'p3', sub: 'Mamba-3', title: 'Mamba-2의 세 공백을 막으려 Mamba-3는\n**이산화·전이·상태 갱신 세 곳을** 바꿨습니다', short: 'Mamba-3',
    cues: [],
    foot: foot(paper('Mamba-3', 2026, '2603.15569') + '. 곡선과 점의 위치는 개념도, 산술 강도는 2바이트 자료형 기준.'),
    body: P(120, '1. 구간 적분을 어떻게 근사하나?', eu, tex(String.raw`h_t = \alpha_t h_{t-1} + \class{g}{\beta_t B_{t-1} x_{t-1}} + \gamma_t B_t x_t`) + '<br><span class="m">' + tex(String.raw`\lambda_t = 1`) + '이면 Mamba-2의 exponential-Euler입니다</span>', .2)
      + P(690, '2. 고유값은 어떻게 움직이나?', rot, '고유값이 복소평면에서 돌며 줄어듭니다. ' + tex(String.raw`B, C`) + '에 데이터 의존 RoPE를 누적 적용해 SSD 커널 그대로 구현하고, parity 같은 상태 추적을 풉니다', .35)
      + P(1260, '3. 상태 갱신의 연산량을 어떻게 늘리나?', mimo, '외적을 랭크 ' + tex(String.raw`R`) + ' 행렬곱으로 바꿔 상태는 그대로 두고 FLOPs만 ' + tex(String.raw`R`) + '배 써서 산술 강도를 ' + tex(String.raw`\Theta(R)`) + '로 올립니다', .5) + ns.html });
}
{
  /* 의존 그래프: 상태 h(위)와 입력 x(아래). Euler는 h_t ← x_t만, 사다리꼴은 x_{t−1}도 h_t에 들어간다 */
  const XS = [70, 230, 390], HS = [tex(String.raw`h_{t-2}`), tex(String.raw`h_{t-1}`), tex(String.raw`h_t`)], IS = [tex(String.raw`x_{t-2}`), tex(String.raw`x_{t-1}`), tex(String.raw`x_t`)];
  const node = (x, y, lab, c, f) => B(x - 50, y - 26, 100, 52, c, f) + ML(x, y + 9, [lab], { z: 20 });
  const fig = sv(1170, 84, 470, 490,
    Gs(1, T(235, 26, 'Euler: 입력은 같은 시점만', { z: 17, b: 700, c: 'amber' })
      + XS.map((x, i) => node(x, 110, HS[i], 'var(--soft2)', 'var(--soft)') + node(x, 290, IS[i], 'var(--soft2)', 'var(--soft)') + AR(x, 262, x, 140, SUB, 2.5) + (i ? AR(XS[i - 1] + 52, 110, x - 54, 110, 'var(--mute)', 2.5) : '')).join(''))
    + Gs(2, AR(XS[0] + 40, 264, XS[1] - 40, 140, NEW, 3) + AR(XS[1] + 40, 264, XS[2] - 40, 140, NEW, 3)
      + ML(XS[2] - 66, 214, [tex(String.raw`\beta_t`)], { z: 18, c: 'g' }) + T(235, 372, '사다리꼴: 직전 입력도 들어감', { z: 17, b: 700, c: 'g' }) + T(235, 400, '= 입력 쪽 폭 2 합성곱', { z: 17, b: 700, c: 'g' })));
  drv({ part: 'p3', sub: 'Mamba-3: 이산화 유도', short: 'Mamba-3 이산화', steps: 2,
    title: 'Mamba-3의 이산화는 입력 적분을\n**구간 양 끝점으로 근사**한 결과입니다',
    head: '연속시간 식에서 이산 점화식이 어떻게 나오나?',
    rows: [[tex(String.raw`h_t = e^{\Delta_t A_t} h_{t-1} + \underbrace{\int_{\tau_{t-1}}^{\tau_t} g(\tau)\, d\tau}_{\text{이 적분을 근사}},\quad g(\tau) = e^{(\tau_t - \tau)A_t} B(\tau) x(\tau)`), 0, 120],
      [tex(String.raw`\text{Euler: } \int \approx \Delta_t \underbrace{\class{am}{g(\tau_t)}}_{\mathclap{\text{오른쪽 끝 }B_t x_t}} \;\Longrightarrow\; h_t = e^{\Delta_t A_t} h_{t-1} + \Delta_t B_t x_t`), 1, 110],
      [tex(String.raw`\text{사다리꼴: } \int \approx \Delta_t\big[(1-\lambda_t) \underbrace{\class{g}{g(\tau_{t-1})}}_{\mathclap{e^{\Delta_t A_t} B_{t-1} x_{t-1}}} + \lambda_t\, g(\tau_t)\big]`), 2, 110],
      [tex(String.raw`\Longrightarrow\; h_t = \alpha_t h_{t-1} + \underbrace{\class{g}{\beta_t B_{t-1} x_{t-1}}}_{\mathclap{\text{직전 토큰 입력 항이 새로 생김}}} + \gamma_t B_t x_t`), 2, 110]],
    z: 27, fig, cues: [cue('부수 효과', 'BC bias와 함께 쓰면 외부 short convolution을 뺄 수 있습니다')],
    foot: foot(paper('Mamba-3', 2026, '2603.15569') + '. ' + tex(String.raw`\alpha_t = e^{\Delta_t A_t},\ \beta_t = (1-\lambda_t)\Delta_t e^{\Delta_t A_t},\ \gamma_t = \lambda_t \Delta_t,\ \lambda_t = \sigma(u_t)`) + '.') });
}
{
  /* 복소 고유값 = 크기 줄이기 × 회전. 예시: 입력 1이면 180도 회전(parity) */
  const IN = [1, 0, 1, 1], ANG = []; IN.reduce((a, x) => { const v = a + x * Math.PI; ANG.push(v); return v; }, 0);
  let c = '<circle cx="160" cy="160" r="110" style="fill:none;stroke:var(--line);stroke-width:2"/>' + L(30, 160, 290, 160, 'stroke:var(--mute);stroke-width:1.5') + L(160, 30, 160, 290, 'stroke:var(--mute);stroke-width:1.5')
    + '<circle cx="270" cy="160" r="9" style="fill:var(--mute)"/>' + T(270, 140, '시작', { z: 15, c: 'mute' });
  let st = '';
  ANG.forEach((a, i) => { const x = 160 + 110 * Math.cos(a), y = 160 - 110 * Math.sin(a); st += Gs(i, '<circle cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="10" style="fill:' + (i === 3 ? 'var(--g)' : 'var(--amber)') + '"/>' + T(i % 2 ? 60 : 280, 320 + 0, '', {}) + ML(330, 60 + i * 50, ['입력 ' + IN[i] + ' → ', IN[i] ? '180도 회전' : '그대로', ' → ', Math.round(Math.cos(a)) > 0 ? '오른쪽(짝수)' : '왼쪽(홀수)'], { a: 'start', z: 17, c: i === 3 ? 'g' : 'ink' }), .1); });
  const R = [[tex(String.raw`e^{\Delta(A + i\theta)} = e^{\Delta A}(\cos \Delta\theta + i \sin \Delta\theta)`), '복소수 하나 = 크기 줄이기 × 회전'],
    [tex(String.raw`h_t = e^{\Delta_t A_t} \class{dl_2_2}{R_t}\, h_{t-1} + \Delta_t B_t x_t,\quad \class{dl_2_2}{R_t} = \begin{pmatrix} \cos & -\sin \\ \sin & \cos \end{pmatrix}`), '실수로 풀면 2×2 회전 블록(Proposition 2)'],
    [tex(String.raw`\bar B_t = \Big(\prod_{s \le t} \class{dl_2_2}{R_s^\top}\Big) B_t,\ \ \bar C_t = \Big(\prod_{s \le t} \class{dl_2_2}{R_s^\top}\Big) C_t`), '회전을 B, C로 옮김(Proposition 3)'],
    [tex(String.raw`\prod_{s \le t} \class{dl_2_2}{R_s} = \class{dl_2_2}{R\Big(\sum_{s \le t} \Delta_s \theta_s\Big)}`), '누적 각도 한 번의 회전 = 데이터 의존 RoPE, 나머지는 SSD 커널']];
  /* 식 아래에 크기 라벨이 붙으므로 설명을 식 위에 둔다. 행마다 [설명 top, 식 top] */
  const RY = [[74, 100], [158, 186], [318, 346], [456, 484]];
  slides.push({ part: 'p3', sub: 'Mamba-3: 복소 회전', title: '복소 고유값은 상태를 회전시키고\n**그 회전은 B, C에 거는 RoPE로 구현**됩니다'.replace('B, C', tex(String.raw`B, C`)), short: 'Mamba-3 회전', steps: 3,
    cues: [cue('고정 RoPE와 차이', 'Transformer RoPE는 주파수가 고정이고 Mamba-3의 각도는 토큰마다 투영한 값이라 parity를 풉니다')],
    foot: foot(paper('Mamba-3', 2026, '2603.15569') + '. 왼쪽 parity 예시는 개념도.'),
    body: cardS({ x: 120, y: 352, w: 760, h: 588, d: .2, cls: 'gl', head: '회전으로 1의 개수 홀짝을 어떻게 세나?' }, sv(40, 90, 680, 360, c + st))
      + cardS({ x: 910, y: 352, w: 890, h: 588, d: .4, head: '식으로는 어떻게 이어지나?' }, R.map((r, i) => inner(30, RY[i][1], 830, 22, r[0], 'b5 nw') + inner(30, RY[i][0], 830, 18, r[1], 'b5 m')).join('')) });
}


/* ---------- PART 4 delta 갈래 ---------- */
{
  /* Mamba-3 decode 한 스텝: SISO 대 MIMO. 예시 N = 128, P = 64, R = 4, 2 B. Table 2 식 */
  const N = 128, P = 64, R = 4;
  const fs = 5 * N * P - P, fm = 4 * N * P * R + N * P - P * R, bs = 2 * (1 + 2 * N + P + N * P), bm = 2 * (1 + 2 * N * R + P * R + N * P);
  const lane = (y, lab, c, f, by, fl, cc) => ML(0, y + 20, lab, { a: 'start', z: 22, b: 800, c: cc })
    + B(0, y + 36, 260, 120, 'var(--soft2)', 'var(--soft)', 12) + T(130, y + 78, 'HBM', { z: 21, b: 800 }) + ML(108, y + 114, ['상태 ', tex(String.raw`H`)], { a: 'end', z: 18, c: 'mute' }) + dimsvg(118, y + 116, ['N', 'P'], 22, 'start')
    + AR(270, y + 96, 470, y + 96, c, 10) + T(370, y + 80, (by / 1024).toFixed(1) + ' KB', { z: 19, b: 800, c: cc })
    + B(480, y + 36, 260, 120, c, f, 12) + T(610, y + 78, 'SRAM · SM', { z: 21, b: 800 }) + T(610, y + 114, 'FLOP', { z: 18, c: 'mute' })
    + '<rect x="770" y="' + (y + 80) + '" width="' + (fl / fm * 300).toFixed(1) + '" height="32" rx="5" style="fill:' + c + '"/>' + ML(780 + fl / fm * 300, y + 104, (fl === fs ? tex(String.raw`4.1 \times 10^{4}`) : tex(String.raw`1.4 \times 10^{5}`)), { a: 'start', z: 19, b: 800, c: cc });
  const g = lane(0, 'SISO (Mamba-2와 같은 꼴)', 'var(--mute)', 'var(--soft)', bs, fs, 'ink') + L(0, 196, 1140, 196, 'stroke:var(--line);stroke-width:2')
    + lane(230, ['MIMO    ', tex(String.raw`R = 4`)], NEW, 'var(--gs)', bm, fm, 'g');
  const V = [['산술 강도 (FLOP/B)', '2.4', '7.3']];
  slides.push({ part: 'p3', sub: 'Mamba-3: MIMO decode', title: 'MIMO는 decode의 메모리 바이트를 거의 그대로 두고\n**FLOP을 약 3배로 늘려 산술 강도를 올립니다**', short: 'MIMO decode',
    cues: [cue('왜 이득인가', 'decode는 시간이 읽는 바이트에 묶여 있어 늘어난 FLOP이 메모리 대기 뒤로 숨고, 같은 지연에 더 많은 계산을 씁니다')],
    foot: foot(paper('Mamba-3', 2026, '2603.15569') + '. 2바이트 자료형: SISO FLOP ' + tex(String.raw`5NP - P`) + ', 바이트 ' + tex(String.raw`2(1 + 2N + P + NP)`) + ', MIMO FLOP ' + tex(String.raw`4NPR + NP - PR`) + ', 바이트 ' + tex(String.raw`2(1 + 2NR + PR + NP)`) + '. ' + tex(String.raw`N = 128,\ P = 64,\ R = 4`) + '는 예시 값. FLOP 비 ' + tex(String.raw`139{,}008 / 40{,}896 \approx 3.4`) + '.'),
    body: cardS({ x: 120, y: 352, w: 1290, h: 588, d: .2, cls: 'gl', head: 'decode 한 스텝에서 바이트와 FLOP은 각각 얼마인가?' }, sv(50, 90, 1190, 460, g))
      + cardS({ x: 1440, y: 352, w: 360, h: 588, d: .4, head: '예시 구성의 실제 값' }, V.map((r, i) => inner(30, 86 + i * 220, 300, 20, r[0], 'b7 m') + inner(30, 122 + i * 220, 300, 22, 'SISO ' + r[1], 'b7') + inner(30, 156 + i * 220, 300, 22, 'MIMO ' + r[2], 'b7 g')).join('')) });
}
{
  const pb = (y, lab, v, c) => hbar(330, y, 640, 44, v - 15, 1.68, c, lab, v.toFixed(2));
  const g = T(0, 22, 'Parity 정확도 (%)', { a: 'start', z: 19, b: 800, c: 'mute' })
    + hbar(330, 40, 640, 44, 100, 100, NEW, 'Mamba-3', '100.0') + hbar(330, 94, 640, 44, 2.27, 100, SUB, '복소 회전(RoPE) 제거', '2.27') + hbar(330, 148, 640, 44, .9, 100, 'var(--mute)', 'Mamba-2', '0.90')
    + L(0, 220, 1100, 220, 'stroke:var(--line);stroke-width:2')
    + T(0, 262, '440M perplexity (낮을수록 좋음, 막대는 15에서 시작)', { a: 'start', z: 19, b: 800, c: 'mute' })
    + pb(280, 'Mamba-3 (사다리꼴 + BC bias)', 15.72, NEW) + pb(334, 'Euler로 고정', 15.81, SUB) + pb(388, 'BC bias · 사다리꼴 제거', 16.68, 'var(--mute)');
  evid({ part: 'p3', sub: 'Mamba-3: 근거와 한계', short: 'Mamba-3 근거',
    title: '복소 회전을 빼면 parity가 100에서 2.27로 무너지고\n**사다리꼴·BC bias를 빼면 perplexity가 16.68로** 오릅니다',
    head: '바꾼 곳을 하나씩 빼면?', fig: sv(40, 96, 1100, 440, g),
    nar: [['e', '통제 비교(왼쪽 그림, ppl은 440M·Chinchilla token): short conv를 다시 넣으면 15.85로 나빠짐. MIMO는 1.5B·100B token에서 파라미터를 맞추면 SISO보다 평균 +1.2점이고, 상태 64로 Mamba-2 상태 128과 같은 ppl을 냄(440M, 2× Chinchilla)'],
      ['l', '고정 크기 상태라 정보 추출에 약함(SWDE: SISO 28.5, Mamba-2 30.7, Transformer 48.9). 원문은 선형 층이 attention과 섞인 hybrid에서 쓰일 것으로 봄. MIMO는 학습이 느림']],
    foot: foot(paper('Mamba-3', 2026, '2603.15569') + '. Table 5(a)(b), Table 3. 위 막대는 0에서, 아래 막대는 15에서 시작.') });
}
mapSlide(MAPCFG, 'p4', 4, 'delta 갈래는 더하기 쓰기를 delta rule로 바꾸고\n**전이에 감쇠와 채널 게이트를** 더했습니다', 'delta 갈래 지도');
{
  /* key k_t 자리에 저장된 값: 더하기는 옛 값과 섞이고, delta는 옛 값을 읽어 빼고 새 값을 쓴다 */
  const fig = sv(1170, 84, 470, 490,
    Gs(0, ML(235, 28, ['key ', tex(String.raw`k_t`), ' 자리에 남는 값'], { z: 19, b: 700 })
      + B(135, 52, 200, 66, SUB, 'var(--soft)') + ML(235, 94, [tex(String.raw`v^{\text{old}} + v_t`)], { z: 22, c: 'amber' }) + T(235, 146, '더하기: 섞임', { z: 17, b: 700, c: 'amber' }))
    + Gs(1, AR(150, 120, 100, 206, SUB, 2.5) + T(108, 168, '읽기', { a: 'end', z: 16, c: 'mute' })
      + B(10, 210, 190, 54, 'var(--soft2)', 'var(--soft)') + ML(105, 245, [tex(String.raw`v^{\text{old}} = S_{t-1}^\top k_t`)], { z: 18 }))
    + Gs(2, AR(200, 250, 236, 320, NEW, 2.5) + T(250, 280, '빼고 쓰기', { a: 'start', z: 16, b: 700, c: 'g' })
      + B(135, 324, 200, 66, NEW, 'var(--gs)') + ML(235, 366, [tex(String.raw`v^{\text{new}}`)], { z: 22, c: 'g' })
      + ML(235, 430, [tex(String.raw`\lVert k_t \rVert = 1`), ' 이면 ', tex(String.raw`S_t^\top k_t = v^{\text{new}}`)], { z: 17, c: 'g' })));
  drv({ part: 'p4', sub: 'DeltaNet: 유도', short: 'DeltaNet 유도', steps: 2,
    title: '더하기 쓰기는 같은 key에 값이 섞여 delta rule은\n**' + tex(String.raw`k_t`) + ' 자리의 옛 값을 읽어 뺀 뒤 새 값을** 씁니다',
    head: 'Linear Transformer 식에서 무엇 하나를 바꿨나?',
    rows: [[tex(String.raw`S_t = S_{t-1} + k_t v_t^\top \;\Longrightarrow\; \class{dl_d-v_d-k}{S_t^\top}\, \class{dl_d-k_1}{k_t} \;=\; \underbrace{\class{am}{\class{dl_d-v_1}{S_{t-1}^\top k_t}}}_{\mathclap{\text{옛 값이 섞여 남음}}} \;+\; \class{dl_d-v_1}{v_t}`), 0, 134],
      [tex(String.raw`\underbrace{\class{dl_d-v_1}{v^{\text{old}}} = \class{dl_d-v_d-k}{S_{t-1}^\top}\, \class{dl_d-k_1}{k_t}}_{\text{읽기}},\qquad \underbrace{\class{dl_d-v_1}{v^{\text{new}}} = \beta_t\, \class{dl_d-v_1}{v_t} + (1 - \beta_t)\, v^{\text{old}}}_{\text{쓸 값}}`), 1, 134],
      [tex(String.raw`\class{dl_d-k_d-v}{S_t} \;=\; \class{dl_d-k_d-v}{S_{t-1}} \;\underbrace{-\; \class{dl_d-k_d-v}{k_t (v^{\text{old}})^\top}}_{\text{지우기}}\;\; \underbrace{+\; \class{dl_d-k_d-v}{k_t (v^{\text{new}})^\top}}_{\text{쓰기}}`), 2, 130],
      [tex(String.raw`\phantom{S_t} \;=\; \class{g}{\class{dl_d-k_d-k}{(I - \beta_t k_t k_t^\top)}}\, \class{dl_d-k_d-v}{S_{t-1}} \;+\; \beta_t\, \class{dl_d-k_1}{k_t}\, \class{dl_1_d-v}{v_t^\top}`), 2, 100]],
    fig, zr: .74, top: 82, cues: [cue('최적화로 보면', '손실 ' + tex(String.raw`\tfrac12 \lVert S^\top k_t - v_t \rVert^2`) + '에 SGD를 한 걸음 간 것과 같습니다(' + REF('TTR 유도') + '장)')],
    nar: [['p', '(delta rule, 2021) linear attention은 외적을 더하기만 해서 기억 용량에 한계가 있음. (2024) delta rule은 회상 약점을 고칠 후보였지만 원 학습 알고리즘이 길이 방향으로 병렬화되지 않아 큰 모델·데이터로 키울 수 없었음'],
      ['i', '전이 ' + tex(String.raw`I - \beta k k^\top`) + '가 일반화 Householder 행렬이라 chunk 안의 곱을 "항등 − 저랭크"(WY 표현)로 압축할 수 있고, 그러면 시점마다 ' + tex(String.raw`d \times d`) + ' 상태를 만들지 않고 <b class="g">행렬곱으로 학습</b>함']],
    foot: foot(paper('Linear Transformers Are Secretly Fast Weight Programmers', 2021, '2102.11174') + ' · ' + paper('Parallelizing Linear Transformers with the Delta Rule over Sequence Length', 2024, '2406.06484') + '.') });
}

{
  /* d_k = d_v = 2, key는 e1·e2. t=1: (e1, [1,0]), t=2: (e2, [0,1]), t=3: (e1, [0,2]). 마지막에 q = e1로 읽는다 */
  const KS = [0, 1, 0], VS = [[1, 0], [0, 1], [0, 2]];
  const KT = [tex(String.raw`k = e_1,\ v = (1, 0)`), tex(String.raw`k = e_2,\ v = (0, 1)`), tex(String.raw`k = e_1,\ v = (0, 2)`)];
  const TT = [tex(String.raw`t=1`), tex(String.raw`t=2`), tex(String.raw`t=3`)];
  const run = (delta) => { const S = [[0, 0], [0, 0]], out = []; KS.forEach((k, t) => { for (let j = 0; j < 2; j++) S[k][j] = delta ? VS[t][j] : S[k][j] + VS[t][j]; out.push(S.map((r) => r.slice())); }); return out; };
  const A = run(false), D = run(true), W = 300;
  const mat = (x, y, S, k, c) => { let s = ''; for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) s += cell(x + j * 56, y + i * 46, 56, 46, Math.abs(S[i][j]) / 2.2, String(S[i][j]), c, i === k ? 'var(--amber)' : null); return s; };
  let g = ML(0, 116, '더하기', { a: 'start', z: 22, b: 800 }) + ML(0, 146, tex(String.raw`S \mathrel{+}= k v^\top`), { a: 'start', z: 18, c: 'mute' })
    + ML(0, 246, 'delta', { a: 'start', z: 22, b: 800, c: 'g' }) + ML(0, 276, [tex(String.raw`k`), ' 행을 ', tex(String.raw`v`), '로 교체'], { a: 'start', z: 18, c: 'mute' })
    + ML(170, 70, ['행 ', tex(String.raw`e_1, e_2`)], { a: 'start', z: 15, c: 'mute' });
  let cols = '';
  [0, 1, 2].forEach((t) => { const x = 170 + t * W; cols += Gs(t, ML(x + 56, 26, TT[t], { z: 18, b: 800, c: 'mute' }) + ML(x + 56, 52, KT[t], { z: 16 }) + mat(x, 84, A[t], KS[t], 'var(--ink)') + mat(x, 214, D[t], KS[t], NEW)
    + (t ? AR(x - W + 124, 130, x - 8, 130, 'var(--mute)', 2) + AR(x - W + 124, 260, x - 8, 260, 'var(--mute)', 2) : ''), .1); });
  cols += Gs(2, B(1100, 84, 300, 92, 'var(--soft2)', 'var(--soft)', 10) + ML(1250, 118, ['읽기 ', tex(String.raw`S^\top e_1 = (1, 2)`)], { z: 20 }) + T(1250, 154, '두 값이 섞임', { z: 17, b: 700, c: 'mute' })
    + B(1100, 214, 300, 92, NEW, 'var(--gs)', 10) + ML(1250, 248, ['읽기 ', tex(String.raw`S^\top e_1 = (0, 2)`)], { z: 20, c: 'g' }) + T(1250, 284, '새 값만 남음', { z: 17, b: 800, c: 'g' }), .4);
  slides.push({ part: 'p4', sub: 'delta rule', title: 'delta rule은 ' + tex(String.raw`k_t`) + ' 자리의 옛 값을 지우고\n**새 값으로 고쳐 씁니다**', short: 'delta rule', steps: 2,
    cues: [cue('비유', '더하기는 덧적기, delta는 지우고 다시 쓰기입니다. key가 겹치면 완전히 지워지지 않습니다')],
    foot: foot(paper('Linear Transformers Are Secretly Fast Weight Programmers', 2021, '2102.11174') + '. 예시: ' + tex(String.raw`d_k = d_v = 2,\ \beta_t = 1`) + ', 직교 key. delta ' + tex(String.raw`S \leftarrow S - k (S^\top k)^\top + k v^\top`) + ', 호박색 테두리 = 이번 토큰이 쓴 행.'),
    body: eqCard(352, [['Linear Transformer', tex(String.raw`\class{dl_d-k_d-v}{S_t} = \class{dl_d-k_d-v}{S_{t-1}} + \class{dl_d-k_1}{k_t} \class{dl_1_d-v}{v_t^\top}`)],
      ['DeltaNet', tex(String.raw`\class{dl_d-k_d-v}{S_t} = \class{g}{\class{dl_d-k_d-k}{(I - \beta_t k_t k_t^\top)}}\, \class{dl_d-k_d-v}{S_{t-1}} + \class{g}{\beta_t} \class{dl_d-k_1}{k_t} \class{dl_1_d-v}{v_t^\top} = \class{dl_d-k_d-v}{S_{t-1}} + \beta_t \class{dl_d-k_1}{k_t} \class{dl_1_d-v}{(v_t - \class{g}{S_{t-1}^\top k_t})^\top}`)]], .2, 112)
      + cardS({ x: 120, y: 622, w: 1680, h: 318, d: .4, cls: 'gl', head: '같은 key ' + tex(String.raw`e_1`) + '에 두 번 쓰면 상태에 무엇이 남나?' }, svk(200, 58, 1600, 340, .78, g + cols)) });
}

{
  const HH = [tex(String.raw`I - \beta_4 k_4 k_4^\top`), tex(String.raw`I - \beta_3 k_3 k_3^\top`), tex(String.raw`I - \beta_2 k_2 k_2^\top`), tex(String.raw`I - \beta_1 k_1 k_1^\top`)];
  let g = '';
  for (let i = 0; i < 4; i++) { const x = i * 190; g += B(x, 30, 160, 160, 'var(--soft2)', 'var(--soft)', 6) + ML(x + 80, 104, HH[i], { z: 21 }) + dimsvg(x + 80, 146, ['d-k', 'd-k'], 22) + (i < 3 ? ML(x + 175, 114, tex(String.raw`\cdot`), { z: 30, c: 'mute' }) : ''); }
  g += ML(370, 232, ['token마다 ', tex(String.raw`d_k \times d_k`), ' 전이를 차례로 곱합니다'], { z: 19, c: 'mute' }) + AR(780, 110, 880, 110, NEW, 4) + ML(830, 90, tex(String.raw`=`), { z: 24, c: 'g' });
  g += B(900, 30, 300, 160, NEW, 'var(--gs)', 8) + ML(1050, 100, tex(String.raw`I - K^\top W`), { z: 34 }) + ML(1038, 150, tex(String.raw`K, W`), { a: 'end', z: 20 }) + dimsvg(1050, 152, ['C', 'd-k'], 24, 'start')
    + ML(1050, 232, [tex(String.raw`\mathrm{rank} \le C`), ' 보정 하나로 묶입니다'], { z: 19, c: 'g' });
  const C = [[tex(String.raw`KK^\top`), dimtag('C', 'C') + ' 행렬곱'], ['UT transform', tex(String.raw`C \times C`) + ' 하삼각 시스템 하나를 풀어 ' + tex(String.raw`W`) + '를 한꺼번에 구합니다'], ['상태 갱신', 'chunk마다 ' + dimtag('d-k', 'd-v') + ' 상태를 한 번만 만듭니다']];
  slides.push({ part: 'p4', sub: 'DeltaNet 병렬화', title: 'DeltaNet 병렬화는 chunk 안 전이의 곱을\n**WY 표현으로 묶어** 행렬곱으로 계산합니다', short: 'DeltaNet 병렬화',
    cues: [cue('계승', 'GDN·KDA·GDN-2가 이 WY 알고리즘에 감쇠를 끼워 씁니다')],
    foot: foot(paper('Parallelizing Linear Transformers with the Delta Rule over Sequence Length', 2024, '2406.06484') + '. ' + tex(String.raw`C`) + ': chunk 길이(그림은 ' + tex(String.raw`C = 4`) + '). ' + tex(String.raw`K, W`) + '의 ' + tex(String.raw`i`) + '번째 행 ' + tex(String.raw`= k_i, w_i`) + '.'),
    body: cardS({ x: 120, y: 356, w: 1680, h: 330, d: .2, head: 'chunk 안 ' + tex(String.raw`C`) + '개의 rank-1 전이를 곱하면 무엇이 되나?' }, '<div class="abs" style="left:120px;top:76px"><svg viewBox="0 0 1300 250" width="1300" height="250" style="font-family:inherit;overflow:visible">' + g + '</svg></div>')
      + C.map((c, i) => cardS({ x: 120 + i * 570, y: 714, w: 540, h: 220, d: .5 + i * .12, head: c[0] }, inner(30, 90, 480, 23, c[1], 'b5'))).join('') });
}
{
  /* 2차원 예시: k_1 = (1, 0), k_2 = (0.6, 0.8), β = 1 → w_1 = (1, 0), w_2 = (0, 0.8) */
  const O = [70, 250], S = 170, P = (v) => [O[0] + v[0] * S, O[1] - v[1] * S];
  const vec = (v, c, w, lab, dx, dy, lc) => { const p = P(v); return AR(O[0], O[1], p[0], p[1], c, w) + ML(p[0] + dx, p[1] + dy, [lab], { z: 18, c: lc }); };
  const fig = sv(1170, 84, 470, 490,
    Gs(0, ML(235, 26, ['예시: ', tex(String.raw`\beta_1 = \beta_2 = 1`)], { z: 18, b: 700 }) + L(O[0] - 20, O[1], O[0] + 220, O[1], 'stroke:var(--line);stroke-width:1.5') + L(O[0], O[1] + 20, O[0], O[1] - 190, 'stroke:var(--line);stroke-width:1.5')
      + vec([1, 0], 'var(--ink)', 3, tex(String.raw`k_1`), 4, 32, 'ink') + vec([.6, .8], 'var(--ink)', 3, tex(String.raw`k_2`), 30, 12, 'ink'))
    + Gs(1, vec([0, .8], NEW, 4, tex(String.raw`w_2 = (0, 0.8)`), 0, -18, 'g') + ML(O[0] + S, O[1] + 60, [tex(String.raw`w_1 = k_1`)], { z: 18, c: 'g' }))
    + Gs(2, ML(235, 400, [tex(String.raw`I - k_1 w_1^\top - k_2 w_2^\top = \begin{pmatrix} 0 & -0.48 \\ 0 & 0.36 \end{pmatrix}`)], { z: 17 })));
  drv({ part: 'p4', sub: 'DeltaNet: WY 유도', short: 'WY 유도', steps: 3,
    title: 'WY 표현은 rank-1 전이를 하나씩 곱해도\n**항상 I − KᵀW 꼴로 남는다는 귀납**입니다'.replace('I − KᵀW', tex(String.raw`I - K^\top W`)),
    head: '왜 곱이 계속 I − KᵀW 꼴로 남나?'.replace('I − KᵀW', tex(String.raw`I - K^\top W`)),
    rows: [[tex(String.raw`(I - \beta_2 k_2 k_2^\top)(I - \beta_1 k_1 k_1^\top) = I - \beta_1 k_1 k_1^\top - \beta_2 k_2 k_2^\top + \underbrace{\class{am}{\beta_1\beta_2 (k_2^\top k_1)\, k_2 k_1^\top}}_{\text{교차 항}}`), 0, 94],
      [tex(String.raw`= I - k_1 \class{g}{w_1}^\top - k_2 \class{g}{w_2}^\top,\qquad w_1 = \beta_1 k_1,\ \ \underbrace{w_2 = \beta_2\big(k_2 - (k_1^\top k_2)\, w_1\big)}_{\text{교차 항을 }w_2\text{에 흡수}}`), 1, 94],
      [tex(String.raw`\class{dl_d-k_1}{w_r} = \beta_r\Big(\class{dl_d-k_1}{k_r} - \sum_{i<r} (k_i^\top k_r)\, \class{dl_d-k_1}{w_i}\Big) \;\Longrightarrow\; \prod_{r=C}^{1} \class{dl_d-k_d-k}{(I - \beta_r k_r k_r^\top)} = \underbrace{\class{g}{\class{dl_d-k_d-k}{I} - \class{dl_d-k_C}{K^\top} \class{dl_C_d-k}{W}}}_{\mathclap{\text{하나 더 곱해도 같은 꼴(귀납)}}}`), 2, 160],
      [tex(String.raw`\big(I + \underbrace{\mathrm{tril}(\mathrm{Diag}(\beta) K K^\top, -1)}_{\text{순하삼각}}\big)\, \class{dl_C_d-k}{W} = \class{dl_C_C}{\mathrm{Diag}(\beta)} \class{dl_C_d-k}{K} \quad\xRightarrow{\ \text{forward substitution}\ }\quad \class{g}{W = \class{dl_C_C}{T}\, \class{dl_C_C}{\mathrm{Diag}(\beta)} \class{dl_C_d-k}{K}}`), 3, 110]],
    z: 23, top: 78, fig, cues: [cue('UT transform 비용', '하삼각 시스템 외의 ' + tex(String.raw`KK^\top,\ TK,\ TV`) + '는 모두 행렬곱입니다')],
    foot: foot(paper('Parallelizing Linear Transformers with the Delta Rule over Sequence Length', 2024, '2406.06484') + '. 예시: ' + tex(String.raw`k_1 = (1, 0),\ k_2 = (0.6, 0.8),\ \beta = 1`) + '.') });
}
{
  const R = [['SWDE', 24.0, 26.4], ['SQuAD', 24.7, 28.9], ['FDA', 7.3, 12.8]];
  const g = R.map((r, i) => T(0, i * 140 + 30, r[0], { a: 'start', z: 20, b: 800 }) + hbar(260, i * 140 + 44, 680, 40, r[1], 30, 'var(--mute)', 'GLA', r[1].toFixed(1)) + hbar(260, i * 140 + 90, 680, 40, r[2], 30, BLUE, 'DeltaNet', r[2].toFixed(1))).join('');
  evid({ part: 'p4', sub: 'DeltaNet: 근거와 한계', short: 'DeltaNet 근거',
    title: '같은 340M·15B token에서 DeltaNet은 GLA보다\n**회상 과제 셋을 모두 앞섭니다**',
    head: '같은 데이터·상태 크기에서 쓰기 규칙만 다르면 회상 정확도는?', fig: sv(40, 96, 1100, 440, g),
    nar: [['e', '통제 비교(340M·15B token, 같은 데이터·tokenizer·상태 크기): DeltaNet 대 GLA는 SWDE 26.4 대 24.0, SQuAD 28.9 대 24.7, FDA 12.8 대 7.3, Wiki ppl 28.24 대 29.47. chunk 학습은 순환 형태보다 길이·head 차원이 클수록 빠름(배수 미확인)'],
      ['l', '학습 속도가 GLA보다 느리고 길이 일반화가 제한됨. 저자는 원인을 명시적 감쇠가 없기 때문으로 추정하고, Gated DeltaNet이 이를 "낡은 정보를 빠르게 지우지 못함"으로 이어받음']],
    foot: foot(paper('Parallelizing Linear Transformers with the Delta Rule over Sequence Length', 2024, '2406.06484') + '. Table 1, 막대는 0에서 시작.') });
}

{
  /* 상태 d_k × d_v(4 × 4), k_t = e_2라 둘째 행이 이번 key 자리. 초록은 새 값, 호박색은 옛 값과 섞인 값, 옅은 칸은 줄어든 옛 값(농도는 예시) */
  const st = (x, head, sub, rest, mix, c) => T(x + 56, 30, head, { z: 18, b: 800, c }) + heat(x, 48, 4, 4, 28, (i) => i === 1 ? .9 : rest, (i) => i === 1 ? (mix ? SUB : NEW) : 'var(--ink)')
    + ML(x + 56, 192, sub, { z: 15, b: 700, c });
  const fig = sv(1170, 84, 470, 490,
    Gs(0, st(0, 'DeltaNet', [tex(String.raw`k_t`), ' 행만 교체'], .55, false, 'ink') + st(170, 'Mamba-2', ['전체 ', tex(String.raw`\times\alpha_t`), ' 후 더함'], .2, true, 'ink'))
    + Gs(1, st(340, 'GDN', ['전체 ', tex(String.raw`\times\alpha_t`), ' + 교체'], .2, false, 'g'))
    + Gs(0, ML(235, 240, ['행 = key 채널(', DK, '), ', tex(String.raw`k_t = e_2`)], { z: 15, c: 'mute' })));
  drv({ part: 'p4', sub: 'Gated DeltaNet: 유도', short: 'GDN 유도', steps: 2,
    title: 'Mamba-2는 key를 못 고치고 DeltaNet은 빨리 못 지워\n**Gated DeltaNet은 delta 전이에 ' + tex(String.raw`\alpha_t`) + '를 곱했습니다**',
    head: 'DeltaNet 식에서 무엇 하나를 바꿨나?',
    rows: [[tex(String.raw`\text{DeltaNet: } S_t = \underbrace{(I - \beta_t k_t k_t^\top)}_{\mathclap{k_t\text{ 방향만 지움}}}\, S_{t-1} + \beta_t k_t v_t^\top`), 0, 100],
      [tex(String.raw`\text{Mamba-2: } S_t = \underbrace{\alpha_t}_{\mathclap{\text{상태 전체를 줄임}}}\, S_{t-1} + k_t v_t^\top`), 0, 100],
      [tex(String.raw`\class{dl_d-k_d-v}{S_t} = \underbrace{\class{g}{\alpha_t}\, \class{dl_d-k_d-k}{(I - \beta_t k_t k_t^\top)}}_{\text{두 망각의 곱}}\, \class{dl_d-k_d-v}{S_{t-1}} + \beta_t \class{dl_d-k_1}{k_t} \class{dl_1_d-v}{v_t^\top}`), 1, 150],
      [tex(String.raw`\alpha_t = 1 \Rightarrow \text{DeltaNet},\qquad \alpha_t \to 0 \Rightarrow S_t \approx \underbrace{\beta_t \class{dl_d-k_1}{k_t} \class{dl_1_d-v}{v_t^\top}}_{\mathclap{\text{상태를 비우고 새로 씀}}}`), 2, 110]],
    fig, cues: [],
    nar: [['p', 'Mamba-2의 gating은 매 시점 모든 key-value 연관을 균일하게 감쇠해 특정 key를 고치지 못하고, DeltaNet은 낡거나 무관한 정보를 빠르게 지우지 못함'],
      ['i', '감쇠 게이트 ' + tex(String.raw`\alpha_t`) + '로 기억 전체를 빠르게 비우고 delta rule로 현재 key의 값만 고치면 <b class="g">두 약점이 서로를 메움</b>. ' + tex(String.raw`\alpha_t \to 1`) + '이면 DeltaNet']],
    foot: foot(paper('Gated Delta Networks', 2024, '2412.06464') + '.') });
}

{
  const ell = (cx, sx, sy, ang, c, dash) => '<ellipse cx="' + cx + '" cy="130" rx="' + (90 * sx) + '" ry="' + (90 * sy) + '" transform="rotate(' + ang + ' ' + cx + ' 130)" style="fill:' + (dash ? 'none' : 'var(--gs)') + ';stroke:' + c + ';stroke-width:' + (dash ? 2 : 3) + (dash ? ';stroke-dasharray:6 5' : '') + '"/>';
  const kdir = (cx) => AR(cx, 130, cx + 110 * Math.cos(-.6), 130 + 110 * Math.sin(-.6), SUB, 3) + ML(cx + 112, 56, tex(String.raw`k`), { z: 22, c: 'amber' });
  const panel = (cx, lab, sub, sx, sy) => ell(cx, 1, 1, 0, 'var(--mute)', 1) + ell(cx, sx, sy, -34, NEW) + kdir(cx) + ML(cx, 266, lab, { z: 21, b: 800 }) + ML(cx, 294, sub, { z: 18, b: 500, c: 'mute' });
  const g = panel(130, [tex(String.raw`\alpha`), '만 (Mamba-2)'], ['모든 방향 ', tex(String.raw`\alpha`), '배'], .7, .7) + panel(470, 'delta만 (DeltaNet)', [tex(String.raw`k`), ' 방향만 ', tex(String.raw`(1 - \beta)`), '배'], .3, 1) + panel(810, 'Gated DeltaNet', '둘 다', .3 * .7, .7);
  slides.push({ part: 'p4', sub: 'Gated DeltaNet', title: 'Gated DeltaNet은 전체를 바래는 ' + tex(String.raw`\alpha_t`) + '와\n**한 방향만 고치는 delta**를 한 식에 넣었습니다', short: 'Gated DeltaNet',
    cues: [],
    foot: foot(paper('Gated Delta Networks', 2024, '2412.06464') + '. ' + tex(String.raw`\alpha_t, \beta_t \in (0, 1)`) + ', 타원의 비율은 예시.'),
    body: eqCard(352, [['DeltaNet', tex(String.raw`\class{dl_d-k_d-v}{S_t} = \class{dl_d-k_d-k}{(I - \beta_t k_t k_t^\top)}\, \class{dl_d-k_d-v}{S_{t-1}} + \beta_t \class{dl_d-k_1}{k_t} \class{dl_1_d-v}{v_t^\top}`)],
      ['Gated DeltaNet', tex(String.raw`\class{dl_d-k_d-v}{S_t} = \class{g}{\alpha_t}\, \class{dl_d-k_d-k}{(I - \beta_t k_t k_t^\top)}\, \class{dl_d-k_d-v}{S_{t-1}} + \beta_t \class{dl_d-k_1}{k_t} \class{dl_1_d-v}{v_t^\top}`)]], .2, 112)
      + cardS({ x: 120, y: 622, w: 1680, h: 318, d: .4, cls: 'gl', head: '전이 ' + tex(String.raw`A_t`) + '는 key 공간의 단위 원을 어떻게 바꾸나?' }, svk(465, 68, 1000, 310, .76, g)) });
}
{
  /* 원리 장: 상태 4 × 4, k_t = e_2라 둘째 행이 이번 key 자리. 옛 값 농도 .55, α_t를 곱하면 .2(예시) */
  const fig = (rest, rc, op, l1, l2, lc) => ML(120, 30, tex(String.raw`S_{t-1}`), { z: 20, b: 800 }) + heat(24, 50, 4, 4, 48, () => .55, 'var(--ink)')
    + AR(236, 146, 424, 146, 'var(--mute)', 3) + ML(330, 128, op, { z: 18, c: 'mute' })
    + ML(540, 30, tex(String.raw`S_t`), { z: 20, b: 800 }) + heat(444, 50, 4, 4, 48, (i) => i === 1 ? .9 : rest, (i) => i === 1 ? NEW : rc)
    + ML(650, 128, [tex(String.raw`k_t`), ' 행: 새 값'], { a: 'start', z: 17, b: 700, c: 'g' })
    + ML(24, 296, l1, { a: 'start', z: 21, b: 800, c: lc }) + ML(24, 334, l2, { a: 'start', z: 18, b: 600, c: 'mute' });
  principle({ part: 'p4', sub: 'Gated DeltaNet: 감쇠 비교', short: 'GDN 비교',
    title: 'DeltaNet 전이에 감쇠 ' + tex(String.raw`\alpha_t`) + ' 하나를 곱하면\n**S-NIAH-2 4K 정확도가 18.6에서 92.2로** 오릅니다', metric: 'S-NIAH-2 4K 정확도(%)',
    B: { h: 'DeltaNet: ' + tex(String.raw`k_t`) + ' 방향만 고침', fig: fig(.55, SUB, tex(String.raw`(I - \beta_t k_t k_t^\top)`), [tex(String.raw`k_t`), ' 행만 고쳐 쓰고 나머지 옛 값은 그대로'], '낡거나 무관한 정보를 빠르게 지우지 못함', 'amber'), v: 18.6, t: '18.6' },
    A: { h: 'Gated DeltaNet: 전체 감쇠 + ' + tex(String.raw`k_t`) + ' 방향 고침', fig: fig(.2, 'var(--ink)', tex(String.raw`\alpha_t (I - \beta_t k_t k_t^\top)`), [tex(String.raw`\alpha_t`), '로 전체를 바래고 ', tex(String.raw`k_t`), ' 행은 새 값으로'], [tex(String.raw`\alpha_t \to 1`), '이면 DeltaNet으로 돌아감'], 'g'), v: 92.2, t: '92.2' },
    keep: '1.3B · FineWeb-Edu 100B token · 학습 길이 4K가 같고, 식에서 달라진 항은 감쇠 ' + tex(String.raw`\alpha_t`) + ' 하나입니다',
    foot: foot('<span style="word-break:keep-all">' + paper('Gated Delta Networks', 2024, '2412.06464') + ' Table 2·3. 그림은 ' + tex(String.raw`d_k = d_v = 4,\ k_t = e_2`) + ', 칸 농도는 예시. 막대는 0에서 시작. 같은 조건 Mamba2는 56.2.</span>') });
}
{
  const M = [['Gated DeltaNet', 16.42, 92.2, BLUE], ['Mamba2', 16.56, 56.2, SUB], ['DeltaNet', 17.71, 18.6, 'var(--mute)']];
  const g = T(0, 22, 'Wiki perplexity (낮을수록 좋음, 막대는 15에서 시작)', { a: 'start', z: 19, b: 800, c: 'mute' })
    + M.map((m, i) => hbar(260, 40 + i * 56, 700, 44, m[1] - 15, 2.71, m[3], m[0], m[1].toFixed(2))).join('')
    + L(0, 222, 1100, 222, 'stroke:var(--line);stroke-width:2')
    + T(0, 264, 'S-NIAH-2 문맥 4K 정확도 (%)', { a: 'start', z: 19, b: 800, c: 'mute' })
    + M.map((m, i) => hbar(260, 282 + i * 56, 700, 44, m[2], 100, m[3], m[0], m[2].toFixed(1))).join('');
  evid({ part: 'p4', sub: 'Gated DeltaNet: 근거와 한계', short: 'GDN 근거',
    title: '같은 1.3B·100B token에서 GDN은 S-NIAH-2 4K를\n**Mamba2 56.2, DeltaNet 18.6에서 92.2로** 올립니다',
    head: '같은 크기·데이터에서 두 부모와 비교하면?', fig: sv(40, 96, 1100, 440, g),
    nar: [['e', '통제 비교(1.3B·FineWeb-Edu 100B token·학습 길이 4K 동일): Wiki ppl / 상식 추론 평균은 GDN 16.42 / 55.32, Mamba2 16.56 / 54.89, DeltaNet 17.71 / 52.14. S-NIAH-2 4K는 GDN <b class="g">92.2</b>, Mamba2 56.2, DeltaNet 18.6'],
      ['l', '원문에 limitation 절이 없음. 후속 논문이 지목한 한계는 감쇠 ' + tex(String.raw`\alpha_t`) + '가 head 안 모든 채널에 같은 스칼라라는 점(KDA)과 지우기·쓰기가 ' + tex(String.raw`\beta_t`) + ' 하나로 묶인 점(GDN-2)']],
    foot: foot(paper('Gated Delta Networks', 2024, '2412.06464') + '. Table 2·3.') });
}

{
  /* 위: 채널별 감쇠 막대(예시 값). 아래: (I − β k kᵀ)Diag(α) = 대각 − rank-1, 두 벡터가 모두 k_t에서 나온다 */
  const AL = [.9, .25, .7, .5], bars = (x, v, c) => [0, 1, 2, 3].map((i) => { const h = 110 * (typeof v === 'number' ? v : v[i]); return '<rect x="' + (x + i * 42) + '" y="' + (160 - h).toFixed(1) + '" width="30" height="' + h.toFixed(1) + '" rx="3" style="fill:' + c + ';fill-opacity:.75"/>'; }).join('') + L(x - 6, 160, x + 166, 160, 'stroke:var(--mute);stroke-width:1.5');
  const fig = sv(1170, 84, 470, 490,
    Gs(0, ML(80, 30, ['GDN: ', tex(String.raw`\alpha_t`)], { z: 18, b: 800, c: 'amber' }) + bars(0, .6, SUB) + ML(80, 186, ['채널 ', tex(String.raw`1..4`)], { z: 15, c: 'mute' }))
    + Gs(1, ML(330, 30, ['KDA: ', tex(String.raw`\alpha_{t,i}`)], { z: 18, b: 800, c: 'g' }) + bars(250, AL, NEW))
    + Gs(2, heat(0, 250, 4, 4, 32, (i, j) => i === j ? AL[i] : -1, 'var(--ink)') + ML(64, 400, [tex(String.raw`\mathrm{Diag}(\alpha_t)`)], { z: 17 })
      + T(155, 316, '−', { z: 34, b: 700 }) + heat(190, 250, 4, 1, 32, () => .7) + ML(206, 400, [tex(String.raw`\beta_t k_t`)], { z: 17, c: 'g' })
      + heat(250, 250, 1, 4, 32, () => .7) + ML(314, 306, [tex(String.raw`(\alpha_t \odot k_t)^\top`)], { z: 17, c: 'g' })
      + T(235, 450, '대각 − rank-1 (DPLR)', { z: 17, b: 700, c: 'g' })));
  drv({ part: 'p4', sub: 'KDA: 유도', short: 'KDA 유도', steps: 2,
    title: 'GDN의 head 단위 감쇠는 거칠어 KDA는\n**' + tex(String.raw`\alpha_t`) + '를 ' + tex(String.raw`\mathrm{Diag}(\alpha_t)`) + '로 바꿔 채널별로** 감쇠합니다',
    head: 'Gated DeltaNet 식에서 무엇 하나를 바꿨나?',
    rows: [[tex(String.raw`\class{dl_d-k_d-v}{S_t} = \class{dl_d-k_d-k}{(I - \beta_t k_t k_t^\top)}\, \underbrace{\class{am}{\alpha_t}}_{\mathclap{\text{모든 채널에 같은 비율}}}\, \class{dl_d-k_d-v}{S_{t-1}} + \beta_t \class{dl_d-k_1}{k_t} \class{dl_1_d-v}{v_t^\top}`), 0, 146],
      [tex(String.raw`\class{dl_d-k_d-v}{S_t} = \class{dl_d-k_d-k}{(I - \beta_t k_t k_t^\top)}\, \underbrace{\class{g}{\class{dl_d-k_d-k}{\mathrm{Diag}(\alpha_t)}}}_{\mathclap{\text{채널마다 다른 비율(GLA처럼)}}}\, \class{dl_d-k_d-v}{S_{t-1}} + \beta_t \class{dl_d-k_1}{k_t} \class{dl_1_d-v}{v_t^\top}`), 1, 146],
      [tex(String.raw`(I - \beta_t \class{dl_d-k_1}{k_t} \class{dl_1_d-k}{k_t^\top})\,\class{dl_d-k_d-k}{\mathrm{Diag}(\alpha_t)} = \underbrace{\mathrm{Diag}(\alpha_t)}_{\text{대각}} - \underbrace{\beta_t\, \class{dl_d-k_1}{\class{g}{k_t}}\, \class{dl_1_d-k}{(\alpha_t \odot \class{g}{k_t})^\top}}_{\mathclap{\text{rank-1, 두 벡터 모두 }k_t}}`), 2, 120]],
    fig, nar: [['p', 'linear attention은 짧은 문맥에서도 softmax보다 성능이 낮았음. 원문은 GDN이 Mamba-2처럼 head 단위의 거친 forget gate를 써서 유한한 RNN 기억을 정밀하게 조절하지 못한다고 지적'],
      ['i', '채널마다 독립된 망각률을 두면 유한 상태를 더 정밀하게 관리하고, 전이를 DPLR의 두 벡터를 모두 ' + tex(String.raw`k`) + '로 묶은 특수형으로 두면 delta rule과 일관되면서 <b class="g">커널도 빨라짐</b>']],
    cues: [cue('GLA와의 관계', 'delta 항을 빼면(' + tex(String.raw`\beta_t = 0`) + ') GLA의 채널 감쇠와 같은 꼴입니다')],
    foot: foot(paper('Kimi Linear', 2025, '2510.26692') + '. ' + tex(String.raw`k^\top \mathrm{Diag}(\alpha) = (\alpha \odot k)^\top`) + '. 막대와 칸의 값은 예시.') });
}

{
  const n = 10, cs = 24, RA = [.9, .25, .7, .5, .95, .15, .6, .8, .35, .55];
  const g = heat(30, 44, n, n, cs, () => .55) + ML(30 + n * cs / 2, 28, ['GDN: 모든 행이 ', tex(String.raw`\alpha_t`)], { z: 20, b: 700 })
    + heat(360, 44, n, n, cs, (i) => RA[i]) + ML(360 + n * cs / 2, 28, ['KDA: 행 ', tex(String.raw`i`), '마다 ', tex(String.raw`\alpha_{t,i}`)], { z: 20, b: 700, c: 'g' }) + ML(0, 164, DK, { a: 'start', z: 19, c: 'mute' }) + ML(330, 164, DK, { a: 'start', z: 19, c: 'mute' });
  slides.push({ part: 'p4', sub: 'KDA / Kimi Linear', title: 'KDA는 Gated DeltaNet의 스칼라 감쇠를\n**key 채널별 감쇠**로 바꿨습니다', short: 'KDA',
    cues: [cue('Kimi K3 (2026)', '하한 값은 ' + tex(String.raw`g_{\min} = -5`) + '이고, 출력 게이트도 full-rank로 바꿨습니다')],
    foot: foot(paper('Kimi Linear', 2025, '2510.26692') + ' · Kimi K3 기술 보고서, 2026, arXiv:2607.24653. 칸 농도는 예시.'),
    body: eqCard(352, [['Gated DeltaNet', tex(String.raw`\class{dl_d-k_d-v}{S_t} = \class{dl_d-k_d-k}{(I - \beta_t k_t k_t^\top)}\, \alpha_t\, \class{dl_d-k_d-v}{S_{t-1}} + \beta_t \class{dl_d-k_1}{k_t} \class{dl_1_d-v}{v_t^\top}`)],
      ['KDA', tex(String.raw`\class{dl_d-k_d-v}{S_t} = \class{dl_d-k_d-k}{(I - \beta_t k_t k_t^\top)}\, \class{g}{\class{dl_d-k_d-k}{\mathrm{Diag}(\alpha_t)}}\, \class{dl_d-k_d-v}{S_{t-1}} + \beta_t \class{dl_d-k_1}{k_t} \class{dl_1_d-v}{v_t^\top},\;\; \class{g}{\alpha_t \in (0, 1)^{d_k}}`)]], .2, 112)
      + cardS({ x: 120, y: 622, w: 1680, h: 318, d: .4, cls: 'gl', head: '상태 ' + dimtag('d-k', 'd-v') + '의 각 행은 얼마씩 감쇠하나?' }, svk(570, 62, 700, 340, .78, g)) });
}
{
  const ops = (x, y, n, lab, c, gone) => { let s = ML(x, y - 16, lab, { a: 'start', z: 19, b: 800 }); for (let i = 0; i < n; i++) s += B(x + i * 96, y, 84, 56, c, c === NEW ? 'var(--gs)' : 'var(--soft)', 8) + T(x + i * 96 + 42, y + 35, '연산 ' + (i + 1), { z: 16, b: 700 });
    for (let i = 0; i < gone; i++) s += B(x + (n + i) * 96, y, 84, 56, 'var(--mute)', 'none', 8, 1) + L(x + (n + i) * 96 + 10, y + 46, x + (n + i) * 96 + 74, y + 10, 'stroke:var(--mute);stroke-width:2.5') + T(x + (n + i) * 96 + 42, y + 82, '행렬곱 제거', { z: 14, c: 'mute' }); return s; };
  const g = ML(0, 26, ['일반 DPLR ', tex(String.raw`D - a b^\top`)], { a: 'start', z: 21 }) + ops(0, 80, 4, 'second-level 행렬 연산 4개', 'var(--soft2)', 0)
    + ML(0, 166, ['KDA ', tex(String.raw`a = b = k`)], { a: 'start', z: 21, c: 'g' }) + ops(0, 222, 2, 'second-level 행렬 연산 2개', NEW, 3);
  const sp = B(0, 60, 280, 56, 'var(--soft2)', 'var(--soft)', 8) + T(292, 96, '일반 DPLR (기준)', { a: 'start', z: 18, b: 700 })
    + '<rect x="0" y="150" width="560" height="56" rx="8" style="fill:var(--g)"/>' + T(0, 240, '약 2배 (KDA): batch 1 · 16 head · 길이 최대 64K', { a: 'start', z: 20, b: 800, c: 'g' }) + T(0, 30, '막대 길이 = 커널 속도', { a: 'start', z: 16, c: 'mute' });
  slides.push({ part: 'p4', sub: 'KDA: 결속', title: 'KDA는 DPLR의 두 벡터를 ' + tex(String.raw`k`) + '로 묶어\n**chunk 커널을 약 2배 빠르게** 했습니다', short: 'KDA 결속',
    cues: [],
    foot: foot(paper('Kimi Linear', 2025, '2510.26692') + '. 원문 표현은 "roughly 100%" 향상. 막대는 비율만 맞춘 개념도.'),
    body: eqCard(352, [['일반 DPLR', tex(String.raw`\class{dl_d-k_d-v}{S_t} = (\class{dl_d-k_d-k}{\mathrm{Diag}(\alpha_t)} - \class{dl_d-k_1}{a_t}\, \class{dl_1_d-k}{b_t^\top})\, \class{dl_d-k_d-v}{S_{t-1}} + \class{dl_d-k_1}{k_t} \class{dl_1_d-v}{v_t^\top}`)],
      ['KDA', tex(String.raw`\class{dl_d-k_d-v}{S_t} = (I - \beta_t \class{g}{\class{dl_d-k_1}{k_t}\, \class{dl_1_d-k}{k_t^\top}})\, \class{dl_d-k_d-k}{\mathrm{Diag}(\alpha_t)}\, \class{dl_d-k_d-v}{S_{t-1}} + \beta_t \class{dl_d-k_1}{k_t} \class{dl_1_d-v}{v_t^\top}`)]], .2, 112)
      + cardS({ x: 120, y: 622, w: 960, h: 318, d: .4, cls: 'gl', head: '결속하면 chunk 알고리즘에서 무엇이 사라지나?' }, svk(60, 72, 880, 320, .74, g))
      + cardS({ x: 1110, y: 622, w: 690, h: 318, d: .55, head: '커널은 얼마나 빨라지나?' }, svk(50, 70, 620, 260, .86, sp)) });
}
{
  const M = [['MLA (full attention)', 47.2, 81.3, 'var(--mute)'], ['GDN-H', 47.9, 80.5, SUB], ['Kimi Linear (KDA)', 51.0, 84.3, NEW]];
  const g = T(0, 22, 'MMLU-Pro (막대는 40에서 시작)', { a: 'start', z: 19, b: 800, c: 'mute' })
    + M.map((m, i) => hbar(280, 38 + i * 52, 660, 40, m[1] - 40, 12, m[3], m[0], m[1].toFixed(1))).join('')
    + L(0, 204, 1100, 204, 'stroke:var(--line);stroke-width:2')
    + T(0, 240, 'RULER 128k (막대는 70에서 시작)', { a: 'start', z: 19, b: 800, c: 'mute' })
    + M.map((m, i) => hbar(280, 256 + i * 52, 660, 40, m[2] - 70, 15, m[3], m[0], m[2].toFixed(1))).join('');
  evid({ part: 'p4', sub: 'Kimi Linear: 통념과 근거', short: 'KDA 통념',
    title: '통념: linear attention은 softmax보다 품질이 낮다\n→ Kimi Linear: **같은 조건 1.4T token에서 MLA를 앞섭니다**',
    body: cardS({ x: 120, y: 352, w: 1180, h: 588, d: .2, head: '48B 총 / 3B 활성, 같은 구조·recipe에서 attention 층만 바꾸면' }, sv(40, 84, 1100, 410, g)
      + hr(506) + inner(40, 524, 1100, 18, '통념(원문 §1): "has historically underperformed softmax attention … even for short sequences"', 'b5 m')),
    nar: [['e', '통제 비교(48B 총 / 3B 활성 MoE, 같은 구조·recipe, 1.4T token씩): MMLU-Pro MLA 47.2 · GDN-H 47.9 · Kimi Linear <b class="g">51.0</b>, RULER 128k 81.3 · 80.5 · 84.3. 결속은 커널을 약 2배 빠르게 함(batch 1, 16 head, 최대 64K)'],
      ['l', tex(String.raw`\beta_t`) + ' 하나가 erase와 write를 함께 정함(GDN-2가 지목). Kimi K3는 감쇠 하한이 없으면 chunk 안 누적 감쇠의 역수가 overflow할 수 있어 diagonal tile이 병목으로 남는다고 보고, ' + tex(String.raw`g_{\min} = -5`) + '로 16-token tile을 BF16 Tensor Core로 처리(이 변경만 잰 수치는 미확인)']],
    foot: foot(paper('Kimi Linear', 2025, '2510.26692') + ' · Kimi K3 기술 보고서, 2026, arXiv:2607.24653. Table 3·5, GDN-H: Gated DeltaNet hybrid, Kimi Linear는 KDA 3층마다 MLA 1층.') });
}


{
  /* β_t 하나가 두 역할을 정하던 것을 b_t(key 쪽 지우기), w_t(value 쪽 쓰기) 두 게이트로 나눈다 */
  const gate = (y, lab, shape, c, f) => B(20, y, 150, 54, c, f) + ML(95, y + 36, [lab], { z: 21, c: c === NEW ? 'g' : 'amber' }) + (shape ? ML(95, y + 78, [shape], { z: 15, c: 'mute' }) : '');
  const role = (y, t) => B(300, y, 150, 54, 'var(--soft2)', 'var(--soft)') + T(375, y + 35, t, { z: 19, b: 700 });
  const fig = sv(1170, 84, 470, 490,
    Gs(0, T(235, 26, 'KDA: 손잡이 하나', { z: 18, b: 800, c: 'amber' }) + gate(80, tex(String.raw`\beta_t`), null, SUB, 'var(--soft)') + role(46, '지우기') + role(116, '쓰기')
      + AR(172, 100, 296, 74, SUB, 2.5) + AR(172, 114, 296, 142, SUB, 2.5))
    + Gs(1, T(235, 236, 'GDN-2: 손잡이 둘', { z: 18, b: 800, c: 'g' }) + gate(260, tex(String.raw`b_t`), tex(String.raw`[0,1]^{d_k}`), NEW, 'var(--gs)') + gate(370, tex(String.raw`w_t`), tex(String.raw`[0,1]^{d_v}`), NEW, 'var(--gs)')
      + role(260, '지우기') + role(370, '쓰기') + AR(172, 287, 296, 287, NEW, 2.5) + AR(172, 397, 296, 397, NEW, 2.5)));
  drv({ part: 'p4', sub: 'Gated DeltaNet-2: 유도', short: 'GDN-2 유도', steps: 2,
    title: tex(String.raw`\beta_t`) + ' 하나가 지우기와 쓰기를 함께 정해 GDN-2는\n**두 역할을 채널별 ' + tex(String.raw`b_t, w_t`) + '로 나눴습니다**',
    head: 'KDA 식에서 무엇 하나를 바꿨나?',
    rows: [[tex(String.raw`\class{dl_d-k_d-v}{S_t} = \class{dl_d-k_d-k}{(I - \class{am}{\beta_t} k_t k_t^\top)}\, \class{dl_d-k_d-k}{\mathrm{Diag}(\alpha_t)}\, \class{dl_d-k_d-v}{S_{t-1}} + \class{am}{\beta_t} \class{dl_d-k_1}{k_t} \class{dl_1_d-v}{v_t^\top}`), 0, 124],
      [tex(String.raw`S_t = \big(\class{dl_d-k_d-k}{I} - \class{dl_d-k_1}{k_t} \class{dl_1_d-k}{(\underbrace{\class{g}{b_t}}_{\mathclap{\text{key 채널별}}} \odot k_t)^\top}\big)\, \class{dl_d-k_d-k}{\mathrm{Diag}(\alpha_t)}\, \class{dl_d-k_d-v}{S_{t-1}} + \class{dl_d-k_1}{k_t} \class{dl_1_d-v}{(\underbrace{\class{g}{w_t}}_{\mathclap{\text{value 채널별}}} \odot v_t)^\top}`), 1, 170],
      [tex(String.raw`b_t = w_t = \beta_t \mathbf{1} \Rightarrow \mathrm{KDA},\qquad \text{여기에 } \mathrm{Diag}(\alpha_t) = \alpha_t I \Rightarrow \mathrm{GDN}`), 2, 100]],
    fig, cues: [cue('최적화로 보면', '논문은 이 갱신이 국소 목적함수의 정확한 최소해임을 보입니다')],
    nar: [['p', 'GDN과 KDA의 delta 갱신은 스칼라 게이트 하나로 key 쪽에서 지울 양과 value 쪽에 쓸 양을 함께 정함. 원문: "the scalar ' + tex(String.raw`\beta_t`) + ' still carries two decisions that need not agree"'],
      ['i', 'erase는 key 축, write는 value 축에서 일어나므로 둘을 묶는 것은 delta rule의 요구가 아니라 갱신의 제약이고, <b class="g">두 게이트를 채널 단위로 분리</b>할 수 있음']],
    foot: foot(paper('Gated DeltaNet-2', 2026, '2605.22791') + '.') });
}

{
  const n = 8, cs = 28, BV = [.9, .2, .6, .85, .35, .7, .15, .5], WV = [.4, .9, .25, .7, .55, .95, .3, .65];
  const BT = tex(String.raw`b_t`), WT = tex(String.raw`w_t`);
  let g = heat(80, 60, n, n, cs, () => .2, 'var(--mute)');
  for (let i = 0; i < n; i++) g += '<rect x="36" y="' + (60 + i * cs) + '" width="' + (cs - 4) + '" height="' + (cs - 2) + '" rx="3" style="fill:var(--g);fill-opacity:' + BV[i] + '"/>' + '<rect x="' + (80 + i * cs) + '" y="22" width="' + (cs - 2) + '" height="' + (cs - 4) + '" rx="3" style="fill:var(--amber);fill-opacity:' + WV[i] + '"/>';
  g += ML(48, 46, BT, { z: 22, c: 'g' }) + ML(80 + n * cs + 14, 44, WT, { a: 'start', z: 22, c: 'amber' })
    + ML(400, 100, [BT, ': 행(key 채널)마다'], { a: 'start', z: 20, b: 700, c: 'g' }) + T(400, 128, '지우는 양', { a: 'start', z: 20, b: 700, c: 'g' })
    + ML(400, 184, [WT, ': 열(value 채널)마다'], { a: 'start', z: 20, b: 700, c: 'amber' }) + T(400, 212, '쓰는 양', { a: 'start', z: 20, b: 700, c: 'amber' })
    + ML(400, 260, ['둘 다 ', tex(String.raw`\beta_t`), '로 묶으면 KDA,'], { a: 'start', z: 19, c: 'mute' }) + T(400, 288, '감쇠까지 스칼라면 GDN', { a: 'start', z: 19, b: 600, c: 'mute' });
  const AB = [['full (채널 erase + 채널 write)', 89.8, 1], ['b-only (채널 erase, 스칼라 write)', 84.6, 0], ['w-only (스칼라 erase, 채널 write)', 71.4, 0]];
  const ab = AB.map((a, i) => { const y = 20 + i * 100, w = (a[1] - 60) / 40 * 360; return T(0, y + 22, a[0], { a: 'start', z: 19, b: 700 }) + '<rect x="0" y="' + (y + 36) + '" width="' + w + '" height="40" rx="6" style="fill:' + (a[2] ? 'var(--g)' : 'var(--soft2)') + '"/>' + T(w + 12, y + 65, a[1].toFixed(1), { a: 'start', z: 24, b: 900, c: a[2] ? 'g' : 'ink' }); }).join('');
  slides.push({ part: 'p4', sub: 'Gated DeltaNet-2', title: 'S-NIAH-3 ablation에서 채널 erase가 이득 대부분을 내고\n**두 게이트를 모두 채널로 두면 89.8**입니다', short: 'Gated DeltaNet-2',
    cues: [cue('이유', BT + '는 지우는 방향을, ' + WT + '는 쓰는 값의 크기만 바꾸기 때문입니다')],
    foot: foot(paper('Gated DeltaNet-2', 2026, '2605.22791') + '. Table 6, RULER S-NIAH-3 @2K 정확도, 막대는 60에서 시작. 칸 농도는 예시.'),
    body: cardS({ x: 120, y: 352, w: 1180, h: 588, d: .2, head: '두 게이트는 상태의 어느 축에 작용하고, 어느 쪽이 중요한가?' }, svk(30, 96, 700, 300, .78, g) + '<div class="abs" style="left:600px;top:96px;bottom:150px;border-left:1.5px solid var(--line)"></div>' + svk(630, 100, 580, 300, .9, ab)
        + hr(430) + inner(40, 452, 1100, 22, KT(tex(String.raw`S_t = (I - k_t (\class{g}{b_t} \odot k_t)^\top)\, \mathrm{Diag}(\alpha_t)\, S_{t-1} + k_t (\class{g}{w_t} \odot v_t)^\top`)), 'b5 nw'))
      + NC(1325, 352, 475, 588, [['e', '통제 비교(1.3B·FineWeb-Edu 100B token·recurrent-only, 파라미터 수 동일, 게이트를 채널 평균으로 스칼라화): S-NIAH-3 @2K full 89.8, b-only 84.6, w-only 71.4로 erase 쪽이 이득 대부분. 31.6B 총 / 3.2B 활성 hybrid(300B token)에서 mixer만 바꾸면 전체 평균이 KDA보다 +1.42점'],
        ['l', 'KDA보다 throughput·decode 지연이 조금 늘고, 더 긴 문맥의 recurrent-only 모델에서 이득이 더 크리라는 기대는 실험하지 않음']]) });
}

/* ---------- PART 5 정리 ---------- */
{
  drv({ part: 'p5', sub: 'TTR: 유도', short: 'TTR 유도', steps: 3,
    title: '설계가 따로따로 나와 TTR은 상태를 회귀 모델로 보고\n**쓰기 규칙을 회귀 풀이 한 걸음으로** 설명합니다',
    head: '같은 회귀 손실에서 쓰기 규칙들이 어떻게 갈라지나?',
    rows: [[tex(String.raw`\mathcal{L}_t(S) = \tfrac12 \sum_{i \le t} \underbrace{\gamma_i^{(t)}}_{\text{가중치}}\quad \underbrace{\lVert \class{dl_d-v_d-k}{S^\top}\, \class{dl_d-k_1}{k_i} - \class{dl_d-v_1}{v_i} \rVert^2}_{\text{key로 value를 맞히는 선형 회귀}}`), 0, 134],
      [tex(String.raw`\underbrace{\gamma_i = 1,\ S^{(0)} = 0}_{\text{균일 가중, 원점}},\ \text{GD 한 걸음}: \ S_t = \sum_{i \le t} k_i v_i^\top = \underbrace{\class{g}{S_{t-1} + k_t v_t^\top}}_{\text{linear attention}}`), 1, 80],
      [tex(String.raw`\underbrace{\gamma_i^{(t)} = \prod_{j=i+1}^{t} \gamma_j}_{\text{지수 감쇠 가중}} \;\Longrightarrow\; \underbrace{\class{g}{S_t = \gamma_t S_{t-1} + k_t v_t^\top}}_{\text{역행렬을 }I\text{로 근사: GLA·RetNet·Mamba-2}}`), 1, 88],
      [tex(String.raw`\text{예제 }t\text{ 하나로 SGD}: \ \class{dl_d-k_d-v}{S_t} = \class{dl_d-k_d-v}{S_{t-1}} - \beta_t \underbrace{\class{dl_d-k_1}{k_t} \class{dl_1_d-v}{(S_{t-1}^\top k_t - v_t)^\top}}_{\text{예제 }t\text{의 경사}}\;\; = \;\;\underbrace{\class{g}{\class{dl_d-k_d-k}{(I - \beta_t k_t k_t^\top)} \class{dl_d-k_d-v}{S_{t-1}} + \beta_t \class{dl_d-k_1}{k_t} \class{dl_1_d-v}{v_t^\top}}}_{\text{delta rule}}`), 2, 134],
      [tex(String.raw`+\ \tfrac{\lambda_t}{2}\lVert S \rVert^2 \;\Longrightarrow\; S_{t-1}\text{ 앞에 } \underbrace{\class{g}{(1 - \beta_t \lambda_t)}}_{\mathclap{\text{감쇠: Leaky LMS, GDN}}}\text{ 가 곱해짐}`), 3, 100]],
    z: 25, top: 80, lw: 1600, zr: .8, nlw: 1110,
    nar: [['p', '시퀀스 아키텍처가 서로 다른 연구 흐름에서 따로 나왔고, 이 조각나고 경험에 기댄 개발이 설계 선택을 체계적으로 이해하고 개선하는 일을 막음. 수치로 보인 실패 사례는 없음'],
      ['i', '연상 기억은 key-value를 회귀로 외우고 query에서 회귀 함수를 평가해 꺼내는 두 단계이므로, <b class="g">회귀 가중치·함수 클래스·최적화기</b> 세 선택이 각 아키텍처를 정함']],
    cues: [],
    foot: foot(paper('Test-time Regression', 2025, '2501.12352') + '. GD 걸음 크기 1, SGD 걸음 크기 ' + tex(String.raw`\beta_t`) + '.') });
}

{
  const R = [['회귀 가중치 · 최적화 방법', '쓰기 규칙(상태 갱신)', '대표 모델'],
    ['균일 가중 · 원점에서 GD 한 걸음', tex(String.raw`S_t = S_{t-1} + k_t v_t^\top`), 'Linear Transformer'],
    ['지수 감쇠 가중, 역행렬을 ' + tex(String.raw`I`) + '로 근사', tex(String.raw`S_t = \gamma_t S_{t-1} + k_t v_t^\top`), 'GLA · RetNet · Mamba-2'],
    ['예제 하나로 SGD 한 걸음', tex(String.raw`S_t = (I - \beta_t k_t k_t^\top) S_{t-1} + \beta_t k_t v_t^\top`), 'DeltaNet'],
    ['SGD + L2 정규화 (Leaky LMS)', tex(String.raw`S_t = \alpha_t (I - \beta_t k_t k_t^\top) S_{t-1} + \beta_t k_t v_t^\top`), 'Gated DeltaNet']];
  slides.push({ part: 'p5', sub: 'Test-time Regression', title: '쓰기 규칙은 회귀 가중치와 최적화 방법의 선택이고\n**통제 비교는 합성 MQAR 하나**입니다', short: 'Test-time Regression',
    cues: [cue('더 나아간 선택', 'TTT는 회귀 모델을 MLP로 바꾼 경우이고, 최적해를 쓰는 쪽은 mesa-layer입니다')],
    foot: foot(paper('Test-time Regression', 2025, '2501.12352') + '. 목표 ' + tex(String.raw`\sum_i \gamma_i \lVert S^\top k_i - v_i \rVert^2`) + '.'),
    body: cardS({ x: 120, y: 352, w: 1180, h: 150, d: .2 }, inner(40, 24, 1100, 26, '상태 = ' + tex(String.raw`(k \to v)`) + ' 선형 회귀 모델, 쓰기 규칙 = <b class="b8 g">그 회귀를 근사해 푸는 방법</b>', 'b5') + inner(40, 78, 1100, 20, '가중치(어떤 과거를 덜 볼지)와 최적화 방법(어디서 몇 걸음)을 고르면 아래 순환식이 나옵니다', 'b5 m'))
      + table(120, 526, [370, 480, 290], R, 80, 20, (i, j) => j === 0, .3)
      + NC(1325, 352, 475, 588, [['e', '대응 관계는 이론 유도이고 언어 모델링 실험은 없음. 통제 비교는 합성 MQAR뿐: 층 1개, ' + tex(String.raw`d_{\text{model}} = D_k = 64`) + '에서 쌍이 64개면 linear attention과 RLS가 모두 풀고, 128개면 linear attention만 실패(정확도 수치는 그림에만 있어 미확인)'],
        ['l', '정확한 최소제곱 층은 역행렬이 필요해 행렬곱 하드웨어에서 비효율적이고, 범위가 QKV 구조에 한정됨']]) });
}
{
  const R = [['방법', '전이 ' + tex(String.raw`A_t`), '쓰기 ' + tex(String.raw`W_t`), '상태·계산'],
    ['Linear Transformer (2020)', tex(String.raw`I`), tex(String.raw`k_t v_t^\top`), dimtag('d-k', 'd-v') + ' · 순환 ↔ 병렬'],
    ['S4 (2021)', tex(String.raw`\bar A`) + ' 고정 (HiPPO · NPLR)', tex(String.raw`\bar B u_t`), dimtag('D', 'N') + ' · 합성곱 ↔ 순환'],
    ['RetNet (2023)', tex(String.raw`\gamma`) + ' (고정 스칼라)', tex(String.raw`k_t v_t^\top`), 'chunkwise'],
    ['Mamba (2023)', tex(String.raw`\exp(\Delta_t A)`) + ' 입력 의존 대각', tex(String.raw`\bar B_t u_t`), 'SRAM 안 scan'],
    ['GLA (2023)', tex(String.raw`\mathrm{Diag}(\alpha_t)`) + ' 채널', tex(String.raw`k_t v_t^\top`), 'chunkwise · FLA 커널'],
    ['Mamba-2 (2024)', tex(String.raw`a_t`) + ' head당 스칼라', tex(String.raw`B_t x_t^\top`), 'SSD 블록 분해'],
    ['DeltaNet 병렬화 (2024)', tex(String.raw`I - \beta_t k_t k_t^\top`), tex(String.raw`\beta_t k_t v_t^\top`), 'WY chunkwise'],
    ['Gated DeltaNet (2024)', tex(String.raw`\alpha_t (I - \beta_t k_t k_t^\top)`), tex(String.raw`\beta_t k_t v_t^\top`), 'WY chunkwise'],
    ['KDA (2025)', tex(String.raw`(I - \beta_t k_t k_t^\top)\mathrm{Diag}(\alpha_t)`), tex(String.raw`\beta_t k_t v_t^\top`), 'DPLR ' + tex(String.raw`a = b = k`)],
    ['Mamba-3 (2026)', '복소 회전 · 사다리꼴', tex(String.raw`B_{t-1} x_{t-1}`) + ' 항 추가', 'MIMO 랭크 ' + tex(String.raw`R`)],
    ['Gated DeltaNet-2 (2026)', tex(String.raw`(I - k_t (b_t \odot k_t)^\top)\mathrm{Diag}(\alpha_t)`), tex(String.raw`k_t (w_t \odot v_t)^\top`), 'erase·write 분리']];
  const NEWC = { 2: [1, 3], 3: [1], 4: [1, 2, 3], 5: [1, 3], 6: [1, 3], 7: [1, 2, 3], 8: [1], 9: [1, 3], 10: [1, 2, 3], 11: [1, 2] };
  slides.push({ part: 'p5', sub: '손잡이 요약표', title: '11개 방법을 세 손잡이로 놓으면\n**한 번에 한두 칸씩** 바뀝니다', short: '손잡이 요약표',
    cues: [cue('빠진 한 편', 'TTR은 해석 틀이라 표에서 뺐습니다')],
    foot: foot('초록: 계보도의 바로 앞 방법과 달라진 칸.'),
    body: table(120, 348, [400, 520, 360, 360], R, 43, 20, (i, j) => (NEWC[i] || []).indexOf(j) >= 0, .2) });
}
{
  /* 방법별로 바뀐 비용 칸: 3×3 격자(행 = 학습·prefill·decode, 열 = 계산·용량·HBM) */
  const grid = (on) => { let s = ''; for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) s += '<rect x="' + (j * 18) + '" y="' + (i * 16) + '" width="15" height="13" rx="2" style="fill:' + (on.some((p) => p[0] === i && p[1] === j) ? 'var(--g)' : 'var(--soft2)') + '"/>'; return '<svg width="54" height="48" style="vertical-align:middle">' + s + '</svg>'; };
  const R = [['방법', '바뀐 칸', '무엇이 바뀌나', '자세히'],
    ['S4', grid([[0, 0], [1, 0]]), '학습·prefill 계산이 FFT 합성곱 ' + tex(String.raw`O(BLD \log L)`), REF('S4 두 경로') + '장'],
    ['Mamba', grid([[0, 0], [1, 0], [0, 1], [0, 2], [1, 2]]), 'FFT 대신 scan ' + tex(String.raw`O(BLDN)`) + ', HBM I/O ' + tex(String.raw`O(BLDN) \to O(BLD + DN)`) + ', 역전파는 재계산', REF('Mamba scan') + '·' + REF('Mamba 바이트') + '장'],
    ['Mamba-2', grid([[0, 0], [1, 0]]), '계산 대부분이 행렬곱(tensor core), ' + tex(String.raw`N = P = Q`) + '면 ' + tex(String.raw`O(TN^2)`), REF('SSD 블록 분해') + '장'],
    ['DeltaNet', grid([[0, 0], [1, 0]]), 'WY·UT 변환 계산이 더해지지만 chunk 학습 차수는 ' + tex(String.raw`O(LCd + Ld^2)`) + '로 같음', REF('DeltaNet 병렬화') + '장'],
    ['Mamba-3 MIMO', grid([[2, 0]]), 'decode FLOP ' + tex(String.raw`R`) + '배, 바이트는 그대로 → 산술 강도 상승', REF('Mamba-3') + '·' + REF('MIMO decode') + '장'],
    ['Kimi K3의 KDA', grid([[0, 0], [1, 0]]), '감쇠 하한으로 chunk 안 계산을 BF16 범위에', REF('KDA') + '장']];
  slides.push({ part: 'p5', sub: '방법별 비용 변화', title: '대부분의 변형은 앞 방법과 비용 차수가 같고\n**비용 칸을 바꾼 것은 여섯 방법**입니다', short: '방법별 비용',
    cues: [cue('나머지', 'RetNet·GLA는 linear과, GDN·KDA·GDN-2는 DeltaNet과 같은 차수입니다')],
    foot: foot('행: 학습·prefill·decode, 열: 계산·용량·HBM 접근, 초록: 앞 방법 대비 바뀐 칸.'),
    body: table(120, 348, [300, 160, 1000, 160], R, 74, 20, (i, j) => j === 1 && i > 0) });
}
{
  const stack = (seq, lab) => seq.map((s, i) => B(i * 56, 0, 48, 120, s ? NEW : 'var(--soft2)', s ? 'var(--gs)' : 'var(--soft)', 6)).join('') + T(0, 150, lab, { a: 'start', z: 18, b: 500, c: 'mute' });
  const C = [['Qwen3.5 · Qwen3.8', 'Gated DeltaNet', stack([1, 1, 1, 0, 1, 1, 1, 0], 'GDN 3 : Gated Attention 1 반복'), '공식 기술 보고서 미확인'],
    ['Kimi K3', 'KDA', stack([1, 1, 1, 0, 1, 1, 1, 0], '(KDA 3 : Gated MLA 1) × 23 + Gated MLA 1'), '69 KDA + 24 Gated MLA = 93층. 감쇠 하한과 full-rank 출력 게이트를 더한 KDA'],
    ['Nemotron · Granite', 'Mamba-2', stack([1, 1, 1, 1, 1, 0, 1, 1], 'Mamba-2 층 대부분 + 일부 attention'), 'Nemotron-H, Nemotron 3 Nano/Super/Ultra, Granite 4.0-H']];
  slides.push({ part: 'p5', sub: '2026 채택', title: '2026년 프런티어 hybrid는\n**GDN, KDA, Mamba-2**를 순환 층으로 씁니다', short: '2026 채택',
    cues: [cue('채택 미확인', 'Mamba-3와 GDN-2를 쓴 프런티어 모델은 찾지 못했습니다')],
    foot: foot('초록: 순환 층, 회색: attention 층. 층 배치는 비율만 맞춘 개념도.'),
    body: C.map((c, i) => cardS({ x: 120 + i * 570, y: 356, w: 540, h: 578, d: .2 + i * .15, cls: 'gl', head: c[0] },
      inner(34, 92, 472, 20, '순환 층', 'b7 m') + '<div class="abs big g" style="left:34px;top:124px;font-size:46px">' + c[1] + '</div>'
      + '<div class="abs" style="left:34px;top:216px"><svg viewBox="0 0 460 170" width="460" height="170" style="font-family:inherit">' + c[2] + '</svg></div>'
      + '<div class="abs" style="left:34px;right:34px;top:410px;border-top:1.5px solid var(--line)"></div>' + inner(34, 430, 472, 21, c[3], 'b5 m'))).join('') });
}
{
  const ctx = [['A', '4'], ['B', '7'], ['C', '2'], ['D', '9']];
  let g = T(0, 24, '문맥', { a: 'start', z: 20, b: 800 });
  ctx.forEach((p, i) => { const x = 80 + i * 150; g += B(x, 0, 60, 46, 'var(--soft2)', 'var(--soft)', 6) + T(x + 30, 31, p[0], { z: 22, b: 800 }) + B(x + 64, 0, 60, 46, SUB, 'none', 6) + T(x + 94, 31, p[1], { z: 22, b: 800, c: 'amber' }); });
  g += T(0, 124, '질의', { a: 'start', z: 20, b: 800 }) + [['B', '7'], ['D', '9'], ['A', '4']].map((q, i) => { const x = 80 + i * 200; return B(x, 100, 60, 46, NEW, 'var(--gs)', 6) + T(x + 30, 131, q[0], { z: 22, b: 800 }) + AR(x + 66, 123, x + 106, 123, NEW) + T(x + 132, 131, q[1] + '?', { z: 22, b: 800, c: 'g' }); }).join('');
  slides.push({ part: 'p5', sub: '한계와 hybrid', title: '고정 상태는 쌍이 많을수록 회상이 어렵고\n**프런티어는 attention 층을 섞어** 회상을 맡깁니다', short: '한계와 hybrid',
    cues: [],
    foot: foot(paper('Zoology', 2023, '2312.04927') + '(대상은 gated convolution) · Test-time Regression §6(MQAR 쌍 128개에서 linear attention만 실패, 수치 미확인).'),
    body: cardS({ x: 120, y: 356, w: 1680, h: 270, d: .2, head: 'MQAR: 문맥에 흩어진 key-value 쌍을 나중에 key만 보고 맞히는 과제' }, '<div class="abs" style="left:60px;top:88px"><svg viewBox="0 0 1100 160" width="1100" height="160" style="font-family:inherit;overflow:visible">' + g + '</svg></div>'
        + inner(1180, 96, 460, 22, '질의 시점에는 문맥이 상태 안에만 남아 있습니다', 'b5 m') + inner(1180, 170, 460, 20, 'hybrid 설계는 Hybrid deck에서 다룹니다', 'b5 m'))
      + cardS({ x: 120, y: 650, w: 1680, h: 290, d: .4, cls: 'gl', head: '후보 논문: Zoology (2023)' }, '<div class="abs" style="left:840px;top:90px;bottom:24px;border-left:1.5px solid var(--line)"></div>'
        + nItem(36, 90, 770, ['p', '17개 모델(70M~1.4B, Pile)에서 gated convolution(H3·Hyena·RWKV)은 attention보다 ppl이 최대 2.1 높고 격차의 82%가 연상 회상에서 나옴. linear attention은 측정 대상이 아님'], 20)
        + nItem(876, 90, 770, ['i', '입력과 무관한 고정 filter로 MQAR을 풀려면 모델 차원이 길이에 따라 커져야 하므로 입력 의존 sequence mixing이 필요함'], 20)) });
}

/* ---------- 마무리 ---------- */
slides.push({ part: 'end', plain: true, title: '마무리', short: '마무리', cues: [],
  body: el({ cls: 'end-t' }, '끝') });

/* 방법 장의 비용 카드: 앞 방법 대비 바뀐 칸(3×3: 행 학습·prefill·decode, 열 계산·용량·HBM) */
{
  const mini = (on) => { let s = ''; for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) s += '<rect x="' + (j * 20) + '" y="' + (i * 18) + '" width="17" height="15" rx="2" style="fill:' + (on.some((p) => p[0] === i && p[1] === j) ? 'var(--g)' : 'var(--soft2)') + '"/>'; return '<div class="abs" style="left:20px;top:20px"><svg width="58" height="52">' + s + '</svg></div>'; };
  const costCard = (on, head, txt) => cardS({ x: 1440, y: 186, w: 360, h: 146, d: .6 }, mini(on) + inner(96, 14, 250, 18, head, 'b7 g') + inner(96, 44, 250, 18, txt, 'b5'));
  const CC = {
    'S4 두 경로': [[[0, 0], [1, 0]], 'linear 대비: 학습·prefill 계산', '커널 + FFT 합성곱 ' + tex(String.raw`O(BLD \log L)`)],
    'Mamba scan': [[[0, 0], [1, 0], [0, 1], [0, 2], [1, 2]], 'S4 대비: 계산·용량·HBM', 'scan ' + tex(String.raw`O(BLDN)`) + ', I/O ' + tex(String.raw`O(BLD + DN)`) + '(' + REF('Mamba 바이트') + '장)'],
    'Mamba-2': [[[0, 0], [1, 0]], 'Mamba 대비: 학습·prefill 계산', '대부분이 행렬곱(tensor core)'],
    'Mamba-3': [[[2, 0]], 'Mamba-2 대비: decode 계산', 'MIMO는 FLOP ' + tex(String.raw`R`) + '배, 바이트 그대로(' + REF('MIMO decode') + '장)'],
    'DeltaNet 병렬화': [[[0, 0], [1, 0]], 'linear 대비: 학습·prefill 계산', 'WY·UT 계산 추가, 차수 ' + tex(String.raw`O(LCd + Ld^2)`)],
    'KDA': [[[0, 0], [1, 0]], 'Kimi K3: 학습·prefill 계산', '감쇠 하한으로 chunk 안 계산을 BF16 범위에']};
  slides.forEach((sl) => { const c = CC[sl.short]; if (c) sl.body += costCard(c[0], c[1], c[2]); });
}

{
  const ix = {}; slides.forEach((s, i) => { ix[s.short] = i + 1; });
  const fix = (v) => typeof v === 'string' ? v.replace(/@@([^@]+)@@/g, (m, k) => { if (!ix[k]) throw new Error('REF 없음: ' + k); return String(ix[k]); })
    : Array.isArray(v) ? v.map(fix) : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).map((p) => [p[0], fix(p[1])])) : v;
  slides.forEach((s, i) => { slides[i] = fix(s); });
}
window.DECK = { parts: PARTS, slides };
