/* FFN / Mixture of Experts deck.
 * 이 파일이 원본이고 deck.js는 tools/texify.mjs가 TeX 수식을 MathJax SVG로 미리 렌더해 만든다.
 * 표기: hidden 폭 d, routed expert 수 E(원문 기호 N·n도 같은 뜻), token당 활성 expert 수 k, expert 중간 폭 d_e, token 수 T. 행벡터 관례(xW).
 * 방법별 장에서 초록(g)은 바로 앞 방법에 없던 항이고, 호박색(am)은 같은 장 안에서 초록과 구별할 두 번째 대상(shared expert 등)이다.
 * 계보도의 갈래 색: 활성화 검정, MoE 폭 초록, 균형 호박색, 라우팅 대안 파랑, 조건부 메모리 회색, scaling law 회색 점선. */
const NEW = 'var(--g)', SUB = 'var(--amber)';
/* 사용자 승인 예외(2026-12-19): 엔진 팔레트에 파란색이 없어 갈래 구분에만 --blue와 반투명 --bs를 쓴다.
 * 엔진 shell.css와 같은 선택자(:root, :root[data-theme=light])로 두 테마 값을 정의한다. 이 밖의 새 색 값은 쓰지 않는다. */
/* 행렬 크기 라벨 색: 같은 크기 기호는 같은 색(tools/deck-common.js 참고) */
const DIMC = { '1': '#8a8a8e', 'd': '#0a84ff', '4d': '#ff9f0a', 'd-ff': '#30d158', "d'-ff": '#bf5af2', 'n': '#ff375f', 'E': '#ff375f', '8': '#ff375f', 'ℓ': '#40c8e0', 'T': '#ac8e68', 'k': '#bf5af2', "T.k'": '#ff9f0a', '768': '#0a84ff', '3072': '#30d158', '2048': '#bf5af2' };
/*@include deck-common*/
document.head.insertAdjacentHTML('beforeend', '<style>:root{--blue:#5AA9FF;--bs:rgba(90,169,255,.16)}:root[data-theme=light]{--blue:#1E64C8;--bs:rgba(30,100,200,.12)}.bl{color:var(--blue)}</style>');
const BLUE = 'var(--blue)';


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
/* 엔진의 카드 머리글은 flex라 안쪽 요소가 따로 떨어지므로 span 하나로 감싼다 */
const cardS = (o, h) => card(o.head ? Object.assign({}, o, { head: '<span>' + o.head + '</span>' }) : o, h);
const paper = (name, year, id, extra) => name + ', ' + year + ', arXiv:' + id + (extra ? '. ' + extra : '');

/* 유도 장: 큰 식 한 줄이 단계마다 바뀌고, 설명은 식 안의 \underbrace·\boxed 라벨이 맡는다.
 * 엔진의 data-b는 나타나기만 지원하므로 앞 단계 식은 다음 단계에서 배경색 반투명 판을 덮어 흐리게 남기고, 새 식은 그 아래 같은 x에 둔다.
 * rows: [식, 단계, 줄 높이]. fig: 오른쪽 미니 그림(카드 안 좌표의 html), extra: 카드 밖에 붙일 html(표 등). MathJax는 \text 안 한글을 serif로 그리므로 본문 글꼴로 바꾸고, 글자 칸(1000)을 채우도록 크기를 맞춘다.
 * \mathclap 라벨은 식 폭 밖으로 나가므로 가장 바깥 svg만 잘라 내지 않게 한다(안쪽 svg는 늘어나는 괄호 조각이라 잘라야 한다) */
const KT = (s) => s.replace(/font-size="884px" font-family="serif"/g, 'font-size="1000px" font-family="inherit"').replace('<svg ', '<svg overflow="visible" ');
const veil = (l, t, w, h) => '<div class="abs" style="left:' + l + 'px;top:' + t + 'px;width:' + w + 'px;height:' + h + 'px;background:var(--bg);opacity:.62;border-radius:10px"></div>';
/* nar가 있으면(논문 첫 장) 오른쪽 NC 카드에 막힌 지점·핵심 통찰을 두고, 식 카드를 1180 폭으로 줄인다(Residual / Norm deck과 같음).
 * 이때 식 글자는 zr배(줄 높이는 그대로), 오른쪽 미니 그림(폭 fw, 기본 470)은 fk배로 줄여 식 오른쪽에 붙인다 */
const drv = (o) => { const nar = !!o.nar, fk = o.fk || .72, fw = o.fw || 470, zr = nar ? (o.zr || (o.fig ? .8 : 1)) : 1, lw = nar ? (o.nlw || (o.fig ? 770 : 1100)) : (o.lw || 1060);
  let y = o.top || 88;
  const body = o.rows.map((r, i) => { const h = r[2] || 120, nx = o.rows.map((q) => q[1]).filter((b) => b > r[1]), s = Hs(r[1], inner(44, y, lw, (o.z || 30) * zr, KT(r[0]), 'b5 nw'))
    + (nx.length ? Hs(Math.min.apply(null, nx), veil(24, y - 8, lw + (nar ? 16 : 40), h - 4)) : ''); y += h; return s; }).join('');
  let fig = o.fig || '';
  if (nar && fig) fig = fig.replace(/^<div class="abs" style="left:\d+px;top:\d+px(;width:\d+px)?">/, (m, w) => '<div class="abs" style="left:' + (1180 - fw * fk - 24).toFixed(0) + 'px;top:' + (84 + 490 * (1 - fk) / 2).toFixed(0) + 'px' + (w || '') + ';transform:scale(' + fk + ');transform-origin:0 0">');
  slides.push({ part: o.part, sub: o.sub, title: o.title, short: o.short, steps: o.steps, cues: o.cues, foot: o.foot,
    body: cardS({ x: 120, y: 352, w: nar ? 1180 : (o.w || 1680), h: 588, d: .2, cls: 'gl', head: o.head }, body + fig) + (nar ? NC(1325, 352, 475, 588, o.nar, null, o.nz) : '') + (o.extra || '') }); };
/* 논문 서사 부품(Residual / Norm deck과 같음): 첫 장에 막힌 지점(p)·핵심 통찰(i), 마지막 장에 근거(e)·남은 한계(l)를 화면 본문으로 둔다.
 * 글 높이는 글자 폭 근사(textW)로 줄 수를 어림해 위에서부터 쌓는다. NC는 카드 높이에 맞는 가장 큰 글자(22 → 17px)를 고른다 */
const NAR = { p: '막힌 지점', i: '핵심 통찰', e: '근거', l: '남은 한계' };
const hr = (t) => '<div class="abs" style="left:30px;right:30px;top:' + t + 'px;border-top:1.5px solid var(--line)"></div>';
const nH = (h, w, z) => { z = z || 19; return 30 + Math.max(1, Math.ceil(textW(h.replace(/<[^>]+>/g, ''), z) * 1.06 / w)) * z * 1.45; };
const nItem = (x, y, w, it, z) => inner(x, y, w, 17, NAR[it[0]], 'b8 g') + inner(x, y + 30, w, z || 19, it[1], 'b5');
const NC = (x, y, w, h, items, d, zf) => { const need = (z) => items.reduce((a, it) => a + nH(it[1], w - 60, z) + 36, 26);
  const z = zf || [22, 21, 20, 19, 18].find((v) => need(v) <= h - 30) || 17; let t = 26, s = '';
  items.forEach((it, k) => { if (k) { s += hr(t); t += 22; } s += nItem(30, t, w - 60, it, z); t += nH(it[1], w - 60, z) + 14; }); return cardS({ x, y, w, h, d: d == null ? .4 : d, cls: 'gl' }, s); };
/* 근거 장: 왼쪽 그림 카드(1180 폭), 오른쪽 근거·남은 한계 카드 */
const evid = (o) => slides.push({ part: o.part, sub: o.sub, short: o.short, title: o.title, cues: o.cues || [], foot: o.foot, steps: o.steps,
  body: (o.body || cardS({ x: 120, y: 352, w: 1180, h: 588, d: .2, head: o.head }, o.fig)) + NC(1325, 352, 475, 588, o.nar) });
/* 근거 장의 가로 막대 한 줄: 라벨(왼쪽), 값 v를 [mn, mx] 구간 기준 길이로, 끝에 값 글자 */
const hb = (x, y, w, h, v, mn, mx, c, lab, val) => { const bw = Math.max(3, (v - mn) / (mx - mn) * w); return T(x - 14, y + h / 2 + 7, lab, { a: 'end', z: 18, b: 700 }) + '<rect x="' + x + '" y="' + y + '" width="' + bw.toFixed(1) + '" height="' + h + '" rx="5" style="fill:' + c + ';fill-opacity:.82"/>'
  + T(x + bw + 12, y + h / 2 + 7, val, { a: 'start', z: 18, b: 800, c: c === NEW ? 'g' : c === SUB ? 'amber' : c === BLUE ? 'blue' : 'ink' }); };
/* 카드 안 SVG를 k배로 줄여 두는 부품(좌표는 원래 크기 기준) */
const svk = (l, t, w, h, k, s) => '<div class="abs" style="left:' + l + 'px;top:' + t + 'px"><svg viewBox="0 0 ' + w + ' ' + h + '" width="' + (w * k).toFixed(0) + '" height="' + (h * k).toFixed(0) + '" style="font-family:inherit;overflow:visible">' + s + '</svg></div>';
/* 근거 장 그림 아래 원문 인용 한 줄 */
const src = (t, y) => hr(y || 470) + inner(40, (y || 470) + 20, 1100, 18, t, 'b5 m');
/* 카드 안 소제목 한 줄 */
const T0 = (x, y, t, c) => inner(x, y, 540, 18, t, 'b8 ' + c);


/* 단계(steps) 부품: b번째 → 에서 나타난다. 앞 단계 그림은 그대로 남으므로 시간축은 열을 하나씩 더하는 방식으로 그린다 */
const Gs = (b, s, d) => '<g data-b="' + b + '" class="fade" style="--d:' + (d || 0).toFixed(2) + 's">' + s + '</g>';
const Hs = (b, html) => '<div data-b="' + b + '" class="fade">' + html + '</div>';
/* 카드 안에 SVG를 두는 부품 */
const sv = (l, t, w, h, s) => '<div class="abs" style="left:' + l + 'px;top:' + t + 'px"><svg viewBox="0 0 ' + w + ' ' + h + '" width="' + w + '" height="' + h + '" style="font-family:inherit;overflow:visible">' + s + '</svg></div>';
/* 값 하나를 적은 칸: v는 0~1 농도, txt는 칸 안 숫자 */
const cell = (x, y, w, h, v, txt, c, edge) => '<rect x="' + x + '" y="' + y + '" width="' + (w - 2) + '" height="' + (h - 2) + '" rx="3" style="fill:' + (c || NEW) + ';fill-opacity:' + Math.max(.05, v).toFixed(2) + (edge ? ';stroke:' + edge + ';stroke-width:2.5' : '') + '"/>' + (txt == null ? '' : T(x + w / 2 - 1, y + h / 2 + 5, txt, { z: 15, b: 700, c: v > .55 ? 'bg' : 'ink' }));
/* 표: cols는 열 너비, rows[0]은 머리글. hl(i,j)가 참이면 초록.
 * rh가 배열이면 줄마다 높이가 다르다(크기 라벨이 붙는 식 줄을 키울 때). 글은 가장 낮은 줄 높이 기준으로 줄 위쪽에 둔다 */
const table = (x, y, cols, rows, rh, size, hl, d) => {
  const W = cols.reduce((a, b) => a + b, 0), H = (i) => (Array.isArray(rh) ? rh[i] : rh), R0 = Array.isArray(rh) ? Math.min.apply(null, rh) : rh;
  let top = 12;
  return cardS({ x, y, w: W + 40, h: rows.reduce((a, r, i) => a + H(i), 0) + 24, d }, rows.map((r, i) => {
    let cx = 20; const t = top; top += H(i);
    return (i ? '<div class="abs" style="left:20px;right:20px;top:' + t + 'px;border-top:1.5px solid var(--line)"></div>' : '<div class="abs" style="left:0;right:0;top:0;height:' + (H(0) + 12) + 'px;background:var(--soft)"></div>')
      + r.map((c, j) => { const h = inner(cx + 8, t + (R0 - size * 1.45) / 2, cols[j] - 16, i ? size : size - 1, c, i === 0 ? 'b8 m' : (hl && hl(i, j) ? 'b7 g' : (j === 0 ? 'b8' : 'b5'))); cx += cols[j]; return h; }).join('');
  }).join(''));
};




/* 선 그래프의 점 목록 → path */
const poly = (pts, c, w, dash) => '<path d="M' + pts.map((p) => p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join(' L') + '" style="fill:none;stroke:' + c + ';stroke-width:' + (w || 3.5) + (dash ? ';stroke-dasharray:8 6' : '') + '"/>';
const dot = (x, y, c, r) => '<circle cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="' + (r || 7) + '" style="fill:' + c + '"/>';
/* 선 그래프 축: x0,y0 왼쪽 위, w,h 크기, xs·ys는 [값, 라벨] 눈금, X·Y는 값→좌표 함수 */
const axes = (x0, y0, w, h, xs, ys, X, Y, xl, yl) => xs.map((t) => T(X(t[0]), y0 + h + 26, t[1], { z: 16, b: 600, c: 'mute' })).join('')
  + ys.map((t) => L(x0, Y(t[0]), x0 + w, Y(t[0]), 'stroke:var(--line);stroke-width:1') + T(x0 - 10, Y(t[0]) + 6, t[1], { a: 'end', z: 16, b: 600, c: 'mute' })).join('')
  + L(x0, y0 + h, x0 + w, y0 + h, 'stroke:var(--mute);stroke-width:1.5') + L(x0, y0, x0, y0 + h, 'stroke:var(--mute);stroke-width:1.5')
  + T(x0 + w / 2, y0 + h + 54, xl, { z: 17, b: 700, c: 'mute' }) + T(x0, y0 - 14, yl, { a: 'start', z: 17, b: 700, c: 'mute' });

const PARTS = [
  { id: 'cover', tag: '', name: '표지' },
  { id: 'p1', tag: 'PART 1', name: '개요' },
  { id: 'p2', tag: 'PART 2', name: '활성화' },
  { id: 'p3', tag: 'PART 3', name: 'MoE 구조' },
  { id: 'p5', tag: 'PART 4', name: '균형' },
  { id: 'p6', tag: 'PART 5', name: 'routing · 폭' },
  { id: 'p8', tag: 'PART 6', name: '메모리' },
  { id: 'p9', tag: 'PART 7', name: '정리' },
  { id: 'end', tag: '', name: '마무리' },
];

/* ---------- 이 deck의 부품 ---------- */
/* MoE 한 층 데이터 경로. keys 순서로 상자를 잇고 끝의 ⊕에서 residual(위)과 shared expert(아래)를 합친다.
 * o.hi: 초록으로 강조할 상자 이름(공백 구분, shared 포함), o.lab: 상자 [이름, 보조] 덮어쓰기, o.shared: shared 경로를 그림 */
/* 상자 값: [이름, 보조 글, 출력 크기(손글씨 라벨, 없으면 생략)] */
const MK = { h: ['hidden x', '', ['T', 'd']], router: ['router', 'logit', ['T', 'E']], score: ['점수', 'softmax'], topk: ['top-k', '', ['T', 'k']], down: ['W↓', '', ['T', 'ℓ']], disp: ['dispatch', 'token → expert'],
  exp: ['expert FFN', 'k개만 계산'], wsum: ['가중합', 'Σ g · E(x)'], comb: ['combine', 'expert → token'], norm: ['RMSNorm', '', ['T', 'ℓ']], up: ['W↑', '', ['T', 'd']], shared: ['shared expert', '모든 token'] };
const moePath = (o) => { o = o || {}; const keys = o.keys || ['h', 'router', 'score', 'topk', 'disp', 'exp', 'wsum', 'comb'], n = keys.length, W = o.w || 1500, gap = o.gap || 30, xo = W - 60,
    bw = (xo - 40 - (n - 1) * gap) / n, cy = 120, bh = 70, z = bw < 125 ? 16 : 19, lab = Object.assign({}, MK, o.lab || {}), hi = (k) => (o.hi || '').split(' ').indexOf(k) >= 0;
  const bx = (x, y, w, k) => { const g = hi(k), sh = k === 'shared';
    return B(x, y - bh / 2, w, bh, g ? NEW : sh ? SUB : 'var(--soft2)', g ? 'var(--gs)' : 'var(--card)', 8) + T(x + w / 2, y - 4, lab[k][0], { z, b: 800, c: g ? 'g' : sh ? 'amber' : 'ink' }) + (!lab[k][2] ? T(x + w / 2, y + 22, lab[k][1], { z: 14, b: 600, c: 'mute' })
      : lab[k][1] ? T(x + w / 2 - 3, y + 23, lab[k][1], { a: 'end', z: 14, b: 600, c: 'mute' }) + dimsvg(x + w / 2 + 3, y + 24, lab[k][2], 19, 'start') : dimsvg(x + w / 2, y + 24, lab[k][2], 19)); };
  let s = ''; keys.forEach((k, i) => { const x = i * (bw + gap); s += bx(x, cy, bw, k); if (i) s += AR(x - gap + 2, cy, x - 1, cy, 'var(--mute)', 2.5); });
  const xe = n * (bw + gap) - gap, hx = bw / 2;
  s += AR(xe + 2, cy, xo - 19, cy, 'var(--mute)', 2.5) + '<circle cx="' + xo + '" cy="' + cy + '" r="18" style="fill:var(--card);stroke:var(--mute);stroke-width:3"/>' + T(xo, cy + 9, '+', { z: 28, b: 800, c: 'mute' })
    + AR(xo + 18, cy, W + 10, cy, 'var(--mute)', 2.5) + T(W + 16, cy + 7, 'y', { a: 'start', z: 20, b: 800 });
  s += L(hx, cy - bh / 2, hx, 22, 'stroke:var(--mute);stroke-width:2.5') + L(hx, 22, xo, 22, 'stroke:var(--mute);stroke-width:2.5') + AR(xo, 22, xo, cy - 19, 'var(--mute)', 2.5) + T((hx + xo) / 2, 14, 'residual', { z: 15, b: 700, c: 'mute' });
  if (o.shared) { const sy = 242, sw = 230, sx = (xe - sw) / 2;
    s += L(hx, cy + bh / 2, hx, sy, 'stroke:' + SUB + ';stroke-width:2.5') + AR(hx, sy, sx - 1, sy, SUB, 2.5) + bx(sx, sy, sw, 'shared') + L(sx + sw, sy, xo, sy, 'stroke:' + SUB + ';stroke-width:2.5') + AR(xo, sy, xo, cy + 19, SUB, 2.5); }
  return s; };
/* expert 격자: 한 행이 token 하나다. 칸 너비가 expert 폭이고, token이 고른 칸은 진하게 칠하고 가중치를 적는다. o.sh: 왼쪽 shared 칸 수(호박색, 항상 켜짐) */
const egrid = (x, y, o) => { const cw = o.cw, ch = o.ch || 40, g = o.g == null ? 4 : o.g, sh = o.sh || 0; let s = '';
  if (o.nums) for (let j = 0; j < o.E; j++) s += T(x + (sh + j) * (cw + g) + cw / 2, y - 10, String(j + 1), { z: 14, b: 700, c: 'mute' });
  o.rows.forEach((r, i) => { const yy = y + i * (ch + (o.rg || 10));
    if (r.lab) s += ML(x - 16, yy + ch / 2 + 7, [r.lab], { a: 'end', z: 18, b: 700 });
    for (let j = 0; j < sh; j++) s += '<rect x="' + (x + j * (cw + g)) + '" y="' + yy + '" width="' + cw + '" height="' + ch + '" rx="4" style="fill:' + SUB + ';fill-opacity:.8"/>';
    for (let j = 0; j < o.E; j++) { const xx = x + (sh + j) * (cw + g), k = r.sel.indexOf(j);
      s += '<rect x="' + xx + '" y="' + yy + '" width="' + cw + '" height="' + ch + '" rx="4" style="fill:' + (k >= 0 ? (r.c || 'var(--ink)') : 'var(--soft)') + ';fill-opacity:' + (k >= 0 ? .8 : 1) + ';stroke:var(--soft2);stroke-width:1"/>'
        + (k >= 0 && r.w ? T(xx + cw / 2, yy + ch / 2 + 6, r.w[k], { z: 15, b: 800, c: 'bg' }) : ''); } });
  return s; };
const sig = (x) => 1 / (1 + Math.exp(-x));
/* 6 token × 8 expert 예시 router 점수(softmax). PART 3~5가 같은 값을 쓴다 */
const TOK = ['The', 'cat', 'sat', 'on', 'the', 'mat'];
const SP = [[.45, .07, .03, .22, .06, .02, .10, .04], [.09, .43, .17, .05, .03, .12, .08, .04], [.42, .05, .09, .07, .21, .03, .04, .09],
  [.04, .08, .57, .05, .03, .16, .06, .02], [.34, .08, .03, .09, .08, .05, .25, .07], [.08, .02, .06, .27, .04, .11, .05, .37]];
const TOP = [[0, 3], [1, 2], [0, 4], [2, 5], [0, 6], [7, 3]], TW = [['.67', '.33'], ['.72', '.28'], ['.67', '.33'], ['.78', '.22'], ['.58', '.42'], ['.58', '.42']];
const LOAD = [3, 1, 2, 2, 1, 1, 1, 1];

/* ---------- 구조 지도 (그리는 부품은 tools/deck-common.js의 mapSlide) ----------
 * decoder 한 층(왼쪽), FFN · MoE 층 안(가운데), expert 하나 안(위). 칸: [x, y, w, h, 이름, 바꾼 PART, 일부 방법에만 있는 칸이면 1(점선)] */
const MAP = {
  ngram: [40, 530, 150, 34, 'n-gram 표', [6], 1], emb: [250, 530, 180, 34, 'token embedding'], engram: [40, 474, 150, 36, 'Engram 조회', [6], 1],
  norm1: [110, 386, 66, 36, 'norm'], attn: [196, 382, 110, 44, 'attention'], norm2: [110, 280, 66, 36, 'norm'], ffn: [196, 276, 110, 44, 'FFN · MoE'],
  fnorm: [250, 192, 180, 30, 'final norm'], head: [250, 146, 180, 30, 'LM head'],
  router: [556, 280, 76, 36, 'router', [3, 5]], topk: [650, 280, 62, 36, 'top-k', [3, 4]], down: [730, 280, 46, 36, 'W↓', [5], 1], disp: [794, 280, 86, 36, 'dispatch', [3, 4]],
  exps: [898, 280, 106, 36, 'experts', [3, 5]], comb: [1022, 280, 78, 36, '가중합'], up: [1118, 280, 40, 36, 'W↑', [5], 1], shared: [794, 350, 140, 34, 'shared expert', [3], 1],
  wgu: [716, 146, 140, 36, 'gate · up 투영', [2]], act: [876, 146, 130, 36, '활성화 · 곱', [2, 5]], wd: [1026, 146, 120, 36, 'down 투영'] };
/* r = 0: [PART 번호, 이름, 바꾼 칸], r = 2~6: [논문, 가리키는 칸, 바꾼 것] */
const MAP_NOTES = {
  0: [[2, 'PART 2 활성화', 'expert 안의 활성화와 게이트 곱'], [3, 'PART 3 MoE 구조', 'router · top-k · dispatch · experts · shared'], [4, 'PART 4 균형', 'top-k 선택 bias, dispatch의 node 제한'],
    [5, 'PART 5 routing · 폭', 'router 점수 · 해시, W↓ · W↑, expert 수, 활성화'], [6, 'PART 6 메모리', 'n-gram 표와 Engram 조회']],
  2: [['GELU', ['act'], '계단 마스크를 확률 Φ(x)로: x · Φ(x)'], ['SwiGLU', ['wgu', 'act'], '게이트 곱 3-행렬, 중간 폭 2/3']],
  3: [['Sparsely-Gated MoE', ['router', 'topk'], 'FFN을 expert n개로, 점수 상위 k개만 계산'], ['GShard', ['disp'], 'FFN 자리에 top-2, expert당 capacity C'], ['Switch', ['topk'], 'top-1로 줄이고 aux loss α · E · Σ f · P'],
    ['ST-MoE', ['router'], 'router logit 크기를 벌하는 z-loss'], ['Mixtral', ['exps'], '모든 FFN을 SwiGLU expert 8개, top-2로'], ['DeepSeekMoE', ['exps', 'shared'], 'expert를 m조각으로, 늘 켜는 shared'], ['Fine-grained law', ['exps'], 'expert 크기 G를 넣은 scaling law']],
  4: [['Loss-Free Balancing', ['topk'], '선택에만 bias b, 부하로 ±u 갱신'], ['DeepSeek-V3', ['topk', 'disp'], 'sigmoid 점수 + bias, token당 node ≤ 4'], ['Quantile Balancing', ['topk'], 'bias를 분위수로 바로 계산, γ 없음']],
  5: [['Hash Layers', ['router'], 'router를 token ID 해시로 고정'], ['DeepSeek-V4', ['router'], 'Sqrt(Softplus) 점수, 앞 3층은 hash'], ['LatentMoE', ['down', 'up', 'exps'], '폭 ℓ로 줄여 dispatch, E · k를 α배'], ['Kimi K3', ['up', 'act'], 'W↑ 앞 RMSNorm, SiTU-GLU로 출력 ≤ 100']],
  6: [['Engram', ['engram'], 'n-gram 해시로 표를 읽어 residual에 더함'], ['LongCat n-gram emb.', ['ngram'], '입력 embedding에 해시 n-gram 표를 더함']] };
const oplus = (cx, cy) => '<circle cx="' + cx + '" cy="' + cy + '" r="13" style="fill:var(--card);stroke:var(--mute);stroke-width:2"/>' + T(cx, cy + 7, '+', { z: 20, b: 800, c: 'mute' });
/* 고정 선: 왼쪽 decoder(아래에서 위로, residual x = 340), 가운데 FFN · MoE 층 안, 위 expert 하나 안 */
const MAP_WIRES = (() => { const ar = (x1, y1, x2, y2) => AR(x1, y1, x2, y2, 'var(--mute)', 2), ln = (x1, y1, x2, y2) => L(x1, y1, x2, y2, 'stroke:var(--mute);stroke-width:2'),
    dl = (x1, y1, x2, y2) => L(x1, y1, x2, y2, 'stroke:var(--mute);stroke-width:1.5;stroke-dasharray:6 5');
  let s = B(0, 100, 470, 490, 'var(--line)', 'var(--soft)', 20) + T(20, 128, 'decoder · token 하나', { a: 'start', z: 17, b: 700, c: 'mute' })
    + T(340, 586, 'token', { z: 16, b: 700, c: 'mute' }) + ar(190, 547, 248, 547) + ln(340, 530, 340, 505) + oplus(340, 492) + ar(190, 492, 326, 492) + ln(340, 479, 340, 466)
    + B(90, 236, 330, 230, 'var(--mute)', 'none', 16) + T(78, 358, '× L', { a: 'end', z: 22, b: 800 });
  [[404, 448], [298, 342]].forEach(([c, b]) => { s += ar(176, c, 195, c) + ar(306, c, 326, c) + ln(340, b, 143, b) + ar(143, b, 143, c + 19) + oplus(340, c); });
  s += ln(340, 466, 340, 417) + ln(340, 391, 340, 311) + ln(340, 285, 340, 236) + ar(340, 236, 340, 223) + ar(340, 192, 340, 177) + ar(340, 146, 340, 128) + T(340, 120, '다음 token', { z: 16, b: 700, c: 'mute' });
  /* 가운데: FFN · MoE 층 안. W↓ · W↑ · shared는 일부 방법에만 있다 */
  s += dl(420, 298, 540, 298) + ar(540, 298, 555, 298) + B(540, 222, 640, 200, 'var(--mute)', 'none', 14, true) + T(556, 246, 'FFN · MoE 층 안', { a: 'start', z: 17, b: 700, c: 'mute' })
    + [[632, 649], [712, 729], [776, 793], [880, 897], [1004, 1021], [1100, 1117]].map(([a, b]) => ar(a, 298, b, 298)).join('') + ln(1158, 298, 1161, 298)
    + '<circle cx="1170" cy="298" r="9" style="fill:var(--card);stroke:var(--mute);stroke-width:2"/>' + ar(1179, 298, 1200, 298) + T(1210, 305, 'y', { a: 'start', z: 19, b: 800 })
    + ln(532, 298, 532, 367) + ar(532, 367, 792, 367) + ln(934, 367, 1170, 367) + ar(1170, 367, 1170, 308);
  /* 위: expert 하나 안 */
  s += dl(951, 280, 951, 204) + B(700, 108, 480, 96, 'var(--mute)', 'none', 14, true) + T(716, 130, 'expert 하나 안', { a: 'start', z: 17, b: 700, c: 'mute' }) + ar(856, 164, 875, 164) + ar(1006, 164, 1025, 164);
  return s; })();
const MAPCFG = { M: MAP, notes: MAP_NOTES, wires: MAP_WIRES, nx: 1264, ny: 340, sub: '구조 지도',
  foot: ['초록 테두리 = 이 deck의 논문이 바꾼 칸, 번호 = 바꾼 PART. 점선 칸은 일부 방법에만 있음. 층 수와 expert 수는 줄여 그린 개념도.',
    '초록 테두리 = 이 PART의 논문이 바꾼 칸, 번호 = 오른쪽 논문, 흐린 글자 = 다른 PART에서 바꾼 칸. 점선 칸은 일부 방법에만 있음. 층 수와 expert 수는 줄여 그린 개념도.'] };

/* ---------- 표지 ---------- */
slides.push({ part: 'cover', plain: true, title: 'FFN / Mixture of Experts', short: '표지', cues: [],
  body: el({ cls: 'cover-green', rel: true, k: 'wipe' }) + coverBlocks()
    + el({ cls: 'cover-meta', d: .5 }, '2026-12')
    + el({ tag: 'h1', cls: 'cover-title', d: .45, style: 'top:360px;font-size:104px;line-height:1.15' }, 'FFN /<br>Mixture of Experts')
    + el({ x: 128, y: 700, d: .8, cls: 'b7', style: 'font-size:30px;color:var(--k)' }, 'Transformer FFN에서 DeepSeek-V4 · Kimi K3 · Engram까지 · 갈래 6개') });

/* ---------- PART 1 개요 ---------- */
{
  const K1 = [['활성화', 'ReLU → GELU → SwiGLU', '게이트를 곱하는 3-행렬 FFN'], ['MoE 도입', 'Sparsely-Gated → GShard → Switch', '파라미터와 token당 FLOPs 분리'], ['expert 폭', 'Mixtral → DeepSeekMoE', 'top-2 큰 expert → 잘게 나눔 + shared']];
  const K2 = [['균형', 'aux loss → aux-free bias → QB', 'loss 항에서 선택 bias로'], ['routing · 폭', 'Hash 층(V4) · LatentMoE(K3)', '일부 층은 해시, 폭은 ℓ로 줄임'], ['조건부 메모리', 'Engram · n-gram embedding', 'sparse 파라미터 일부를 조회 표로']];
  const cd = (k, x, y, w, h, gl, d) => cardS({ x, y, w, h, d, cls: gl ? 'gl' : '', head: k[0] }, inner(30, 90, w - 60, 24, k[1], 'b8') + inner(30, 140, w - 60, 21, k[2], gl ? 'b7 g' : 'b5 m'));
  slides.push({ part: 'p1', sub: '결론', title: 'FFN 계보는 활성화를 바꾸고 MoE로 파라미터와\n연산을 뗀 뒤 **균형·폭·메모리로** 갈라졌습니다', short: '결론', cues: [],
    body: inner(120, 348, 1680, 20, '2016~2024 · 한 층의 계산과 expert 분할', 'b8 m') + K1.map((k, i) => cd(k, 120 + i * 570, 390, 540, 200, false, .2 + i * .1)).join('')
      + inner(120, 652, 1680, 20, '2024~2026 · 균형 · routing · 폭 · 메모리', 'b8 g') + K2.map((k, i) => cd(k, 120 + i * 570, 700, 540, 200, true, .5 + i * .1)).join('') });
}
/* 동기 ①: FFN 파라미터 비중 */
{
  const bar = (y, lab, sub, a, f, tA, tF, pct) => { const sc = 1000 / (a + f);
    return T(0, y + 28, lab, { a: 'start', z: 20, b: 800 }) + T(0, y + 56, sub, { a: 'start', z: 15, b: 600, c: 'mute' })
      + '<rect x="300" y="' + y + '" width="' + (a * sc).toFixed(1) + '" height="56" rx="5" style="fill:var(--soft2)"/>' + T(300 + a * sc / 2, y + 36, tA, { z: 18, b: 800 })
      + '<rect x="' + (304 + a * sc).toFixed(1) + '" y="' + y + '" width="' + (f * sc - 4).toFixed(1) + '" height="56" rx="5" style="fill:' + NEW + ';fill-opacity:.8"/>' + T(304 + a * sc + f * sc / 2, y + 36, tF, { z: 18, b: 800, c: 'bg' })
      + T(1330, y + 38, pct, { a: 'start', z: 26, b: 800, c: 'g' }); };
  const s = T(300, 20, 'attention', { a: 'start', z: 17, b: 700, c: 'mute' }) + T(1330, 20, 'FFN 비중', { a: 'start', z: 17, b: 700, c: 'g' })
    + bar(50, 'Transformer encoder', 'MHA, d_ff = 4d', 4, 8, '4d²', 'FFN 8d²', '67%') + bar(160, 'Mixtral 골격 dense', 'GQA, SwiGLU 14336', 41.94, 176.16, '41.9M', 'FFN 176.2M', '81%');
  slides.push({ part: 'p1', sub: '왜 필요한가 ① FFN의 크기', short: '동기: FFN 크기',
    title: 'Transformer encoder 층 파라미터의 **2/3가 FFN**이고\n모든 token이 그 전부를 거칩니다',
    cues: [],
    foot: foot('Transformer: attention ' + tex(String.raw`4d^2`) + '(Q·K·V·O), FFN ' + tex(String.raw`2 \cdot d \cdot 4d`) + '. Mixtral 골격(d = 4096, KV head 8개 × 128): attention ' + tex(String.raw`2 \cdot 4096^2 + 2 \cdot 4096 \cdot 1024 = 41.9\text{M}`) + ', FFN ' + tex(String.raw`3 \cdot 4096 \cdot 14336 = 176.2\text{M}`) + '. bias · Norm 제외. 원 decoder 층은 cross-attention이 더해져 FFN이 1/2. 식은 bias를 뺀 T5 관행(원문 식 (2)는 bias 포함).'),
    body: cardS({ x: 120, y: 352, w: 1680, h: 380, d: .2, head: '한 층의 파라미터 중 FFN은 얼마인가?' }, sv(120, 90, 1440, 260, s))
      + cardS({ x: 120, y: 752, w: 1680, h: 188, d: .4, cls: 'gl', head: 'token별 독립 MLP (출발점)' },
        '<div class="abs nw" style="left:60px;top:86px;font-size:30px">' + KT(tex(String.raw`\mathrm{FFN}(x) = \mathrm{ReLU}(\class{dl_1_d}{x}\class{dl_d_4d}{W_1})\,\class{dl_4d_d}{W_2}`)) + '</div>'
        + inner(1180, 74, 460, 18, paper('Attention Is All You Need', 2017, '1706.03762'), 'b5 m')
        + inner(1180, 112, 460, 18, '원문 Table 3 (C): d_ff 1024 → 4096이면 dev PPL 5.12 → 4.75, 파라미터 53M → 90M', 'b5')) });
}
/* 동기 ②: 파라미터와 FLOPs 분리 */
{
  const x0 = 110, y0 = 40, h = 380, sc = h / 50, Y = (v) => y0 + h - v * sc;
  let s = [0, 10, 20, 30, 40, 50].map((v) => L(x0, Y(v), x0 + 900, Y(v), 'stroke:var(--line);stroke-width:1') + T(x0 - 12, Y(v) + 6, String(v), { a: 'end', z: 16, b: 600, c: 'mute' })).join('')
    + T(x0, y0 - 14, '파라미터 (B)', { a: 'start', z: 17, b: 700, c: 'mute' }) + L(x0, Y(0), x0 + 900, Y(0), 'stroke:var(--mute);stroke-width:1.5');
  const grp = (cx, lab, tot, act, hi) => '<rect x="' + cx + '" y="' + Y(tot).toFixed(1) + '" width="120" height="' + (tot * sc).toFixed(1) + '" rx="4" style="fill:var(--soft2)"/>' + T(cx + 60, Y(tot) - 10, tot.toFixed(1), { z: 20, b: 800 })
    + '<rect x="' + (cx + 136) + '" y="' + Y(act).toFixed(1) + '" width="120" height="' + (act * sc).toFixed(1) + '" rx="4" style="fill:' + (hi ? NEW : 'var(--ink)') + ';fill-opacity:.8"/>' + T(cx + 196, Y(act) - 10, act.toFixed(1), { z: 20, b: 800, c: hi ? 'g' : 'ink' })
    + T(cx + 128, Y(0) + 34, lab, { z: 20, b: 800 });
  s += grp(x0 + 90, '같은 골격 dense (E = 1)', 7.24, 7.24, 0) + grp(x0 + 520, 'Mixtral (E = 8, k = 2)', 46.70, 12.88, 1)
    + B(x0 + 40, 470, 22, 18, 'var(--soft2)', 'var(--soft2)', 4) + T(x0 + 72, 486, '전체 파라미터', { a: 'start', z: 18, b: 600 }) + B(x0 + 300, 470, 22, 18, NEW, NEW, 4) + T(x0 + 332, 486, 'token이 쓰는 활성 파라미터', { a: 'start', z: 18, b: 600 });
  slides.push({ part: 'p1', sub: '왜 필요한가 ② 파라미터와 FLOPs', short: '동기: 분리',
    title: 'MoE는 expert를 8개로 늘려도 2개만 써서\n**파라미터는 6.4배, token당 연산은 1.8배**입니다',
    cues: [],
    foot: foot('Mixtral 8x7B 구성(d = 4096, 32층, expert 폭 14336, vocab 32000)으로 계산. 원문 표기 47B / 13B. 6.4 = 46.7 / 7.24, 1.8 = 12.9 / 7.24. FLOPs는 attention 점수 계산 제외.'),
    body: cardS({ x: 120, y: 352, w: 1100, h: 588, d: .2, head: '같은 층 골격에서 FFN을 8개 expert로 나누면?' }, sv(40, 70, 1020, 500, s))
      + cardS({ x: 1245, y: 352, w: 555, h: 588, d: .4, cls: 'gl', head: '두 양이 따로 움직임' },
        inner(30, 96, 500, 20, '전체 (L층, expert E개)', 'b8') + '<div class="abs nw" style="left:30px;top:136px;font-size:24px">' + KT(tex(String.raw`L\,(\class{g}{E}\, P_{\mathrm{FFN}} + P_{\mathrm{attn}}) + P_{\mathrm{emb}}`)) + '</div>'
        + inner(30, 236, 500, 20, '활성 (token이 고른 k개)', 'b8 g') + '<div class="abs nw" style="left:30px;top:276px;font-size:24px">' + KT(tex(String.raw`L\,(\class{g}{k}\, P_{\mathrm{FFN}} + P_{\mathrm{attn}}) + P_{\mathrm{emb}}`)) + '</div>'
        + '<div class="abs" style="left:30px;right:30px;top:380px;border-top:1.5px solid var(--line)"></div>'
        + '<div class="abs nw" style="left:30px;top:420px;font-size:24px">' + KT(tex(String.raw`\text{FLOPs/token} \approx 2 \times \text{활성}`)) + '</div>') });
}
/* 계보도: 열 = 갈래, 줄은 대략 연도순. 실선 화살표 라벨 = 앞 논문이 남긴 한계(뒤 논문 첫 장의 막힌 지점).
 * 다른 갈래 · 통념 · 외부 사정에서 온 문제는 점선 상자(출처 + 막힌 지점)에서 점선 화살표로 잇는다. '채택'은 방법을 그대로 쓴 모델, '부품'은 구성요소로 들어간 관계이고 연결 판정에서 뺀다 */
{
  const X = [0, 336, 672, 1008, 1344], W = 300, H = 40, P = 62, Yr = (r) => 4 + r * P;
  const ST = { ac: ['var(--ink)', 'var(--soft)'], wd: [NEW, 'var(--gs)'], bal: [SUB, 'var(--soft)'], rt: [BLUE, 'var(--bs)'], mem: ['var(--mute)', 'var(--soft)'], sl: ['var(--soft2)', 'none'] };
  const N = {}, node = (id, c, r, name, sub, k) => { const x = X[c], y = Yr(r); N[id] = { x, y }; return B(x, y, W, H, ST[k][0], ST[k][1], 10) + T(x + W / 2, y + 18, name, { z: 17, b: 800 }) + T(x + W / 2, y + 35, sub, { z: 13.5, b: 500, c: 'mute' }); };
  /* 점선 출처 상자: 첫 줄 출처, 둘째 줄 막힌 지점 */
  const tag = (id, c, r, src, lim) => { const x = X[c], y = Yr(r); N[id] = { x, y }; return B(x, y, W, H, 'var(--mute)', 'none', 10, true) + T(x + W / 2, y + 17, src, { z: 14, b: 800, c: 'mute' }) + T(x + W / 2, y + 34, lim, { z: 13, b: 600, c: 'mute' }); };
  let s = [['GE', 0, 1, 'GELU', '2016 · x·Φ(x)', 'ac'], ['TF', 0, 2, 'Transformer FFN', '2017 · ReLU, d_ff = 4d', 'ac'], ['SW', 0, 4, 'SwiGLU', '2020 · 3-행렬 게이트', 'ac'], ['SI', 0, 9, 'SiTU-GLU', '2026 · 출력 상한 100', 'ac'],
    ['SG', 1, 1, 'Sparsely-Gated MoE', '2017 · noisy top-k', 'wd'], ['GS', 1, 3, 'GShard', '2020 · FFN 자리, top-2', 'wd'], ['MX', 1, 4, 'Mixtral', '2024 · 8 expert, top-2', 'wd'], ['DM', 1, 6, 'DeepSeekMoE', '2024 · fine-grained + shared', 'wd'],
    ['LM', 1, 8, 'LatentMoE', '2026 · 폭 ℓ로 dispatch', 'wd'], ['K3', 1, 9, 'Kimi K3', '2026 · 896 expert, top-16', 'wd'],
    ['SX', 2, 3, 'Switch', '2021 · top-1', 'bal'], ['ST', 2, 4, 'ST-MoE', '2022 · router z-loss', 'bal'], ['LF', 2, 6, 'Loss-Free Balancing', '2024 · 선택에만 bias', 'bal'], ['V3', 2, 7, 'DeepSeek-V3', '2024 · sigmoid + bias', 'bal'], ['QB', 2, 8, 'Quantile Balancing', '2026 · 분위수 bias', 'bal'],
    ['HS', 3, 3, 'Hash Layers', '2021 · token ID 해시', 'rt'], ['V4', 3, 8, 'DeepSeek-V4', '2026 · 앞 3층 hash', 'rt'],
    ['FG', 4, 5, 'Fine-grained MoE law', '2024 · granularity G', 'sl'], ['EN', 4, 7, 'Engram', '2026 · n-gram 해시 조회', 'mem'], ['LC', 4, 9, 'LongCat n-gram emb.', '2026 · embedding 확장', 'mem']].map((a) => node.apply(null, a)).join('');
  s += tag('tRL', 0, 0, 'ReLU · dropout (다른 갈래)', '부호만 보는 gating, 정규화와 따로') + tag('tGL', 0, 3, 'GLU (Dauphin 2016, 다른 갈래)', '게이트 곱을 FFN 활성화로 빌려 옴')
    + tag('tDS', 1, 0, 'dense 확장 비용 (외부 사정)', 'conditional computation은 이론뿐') + tag('tSV', 1, 7, 'serving 병목 (외부 사정)', '저지연에서 weight load · 통신에 묶임')
    + tag('tSX', 2, 2, 'GShard (갈래 2) · 통념', 'float32 학습 · k > 1 필요(Switch 재서술)') + tag('tAX', 2, 5, 'GShard · Switch의 aux loss', '간섭 gradient: 균형 ↔ 성능 dilemma')
    + tag('tHS', 3, 2, 'Switch(갈래 3) · BASE(선택)', '학습 router: 균형 항 필요, 소속 변동')
    + tag('tFG', 4, 4, '통념 (FG 원문 Abstract · §1)', 'expert = FFN 크기, 이득은 규모에서 소멸') + tag('tEN', 4, 6, 'lookup 부재 (다른 갈래)', '정적 패턴을 여러 층 계산으로 재구성') + tag('tLC', 4, 8, 'MoE 수확 체감 (Abnar 2025)', '고비율에서 expert 추가 이득이 줄어듦');
  const EL = (x, y, t, a, c) => T(x, y, t, { a: a || 'start', z: 13.5, b: 700, c: c || 'mute' });
  const ax = (id) => N[id].x + 44, bot = (id) => N[id].y + H, cy = (id) => N[id].y + H / 2, band = (a, b) => (bot(a) + N[b].y) / 2 + 5;
  const sl = (c) => 'stroke:' + c + ';stroke-width:2.2';
  const V = (a, b, c, lab, ly) => AR(ax(a), bot(a), ax(b), N[b].y - 1, c, 2.2) + (lab ? EL(ax(a) + 10, ly || band(a, b), lab) : '');
  const D = (a, b) => L(ax(a), bot(a), ax(b), N[b].y - 9, 'stroke:var(--mute);stroke-width:2;stroke-dasharray:6 4') + AR(ax(b), N[b].y - 10, ax(b), N[b].y - 1, 'var(--mute)', 2);
  /* 오른쪽으로 나가 아래로 내려가 다음 열 상자 왼쪽에 닿는 꺾은선(gx: 세로 구간 x) */
  const RD = (a, b, c, gx) => L(N[a].x + W, cy(a), gx, cy(a), sl(c)) + L(gx, cy(a), gx, cy(b), sl(c)) + AR(gx, cy(b), N[b].x - 1, cy(b), c, 2.2);
  /* 왼쪽 통로로 내려가는 같은 열 꺾은선 */
  const LD = (a, b, c, gx) => L(N[a].x, cy(a), gx, cy(a), sl(c)) + L(gx, cy(a), gx, cy(b), sl(c)) + AR(gx, cy(b), N[b].x - 1, cy(b), c, 2.2);
  const e = D('tRL', 'GE') + V('GE', 'TF', 'var(--ink)', '채택 (BERT · GPT 계열)') + D('tGL', 'SW') + V('SW', 'SI', 'var(--ink)', '두 곱 인수가 무계: 저정밀 overflow', Yr(6) + 26)
    + AR(N.SI.x + W, cy('SI'), N.K3.x - 1, cy('K3'), 'var(--ink)', 2.2) + EL(N.SI.x + W + 18, cy('SI') - 8, '부품', 'middle')
    + D('tDS', 'SG') + V('SG', 'GS', NEW, 'naive top-k의 부하 불균형', Yr(2) + 26) + V('GS', 'MX', NEW, '채택')
    + LD('GS', 'DM', NEW, X[1] - 18) + EL(X[1] + 10, Yr(5) + 26, 'FFN 크기 expert 8~16개: 지식 혼재 · 중복', 'start', 'g')
    + D('tSV', 'LM') + V('LM', 'K3', NEW, 'u 크기 변동이 W↑로: 896 expert에서 폭발')
    + D('tSX', 'SX') + V('SX', 'ST', SUB, 'Switch-XXL 불안정, router float32로 부족') + D('tAX', 'LF') + V('LF', 'V3', SUB, '채택') + V('V3', 'QB', SUB, '고정 γ: 큰 n · 일부 층에서 균형 실패')
    + RD('DM', 'V3', NEW, X[2] - 18) + EL(X[2] - 26, Yr(7) - 6, '채택', 'end', 'g')
    + L(ax('QB') + 40, bot('QB'), ax('QB') + 40, cy('K3'), sl(SUB)) + AR(ax('QB') + 40, cy('K3'), N.K3.x + W + 1, cy('K3'), SUB, 2.2) + EL(ax('QB') + 32, cy('K3') - 8, '부품', 'end')
    + D('tHS', 'HS') + V('HS', 'V4', BLUE) + RD('V3', 'V4', SUB, X[3] - 18) + EL(ax('HS') + 10, Yr(6) + 26, '채택(Hash · V3)', 'start') + EL(ax('HS') + 10, Yr(7) + 26, '원문에 동기 없음', 'start')
    + D('tFG', 'FG') + D('tEN', 'EN') + D('tLC', 'LC');
  const LG = [['ac', '활성화'], ['wd', 'MoE · expert 폭'], ['bal', '균형'], ['rt', 'routing 대안'], ['mem', '조건부 메모리'], ['sl', 'scaling law']];
  const ly = Yr(10) + 4;
  const lg = LG.map((g, i) => B(i * 232, ly, 26, 22, ST[g[0]][0], ST[g[0]][1], 6) + T(36 + i * 232, ly + 18, g[1], { a: 'start', z: 17, b: 600 })).join('')
    + B(1392, ly, 26, 22, 'var(--mute)', 'none', 6, true) + T(1428, ly + 18, '점선: 다른 갈래 · 통념 · 외부', { a: 'start', z: 17, b: 600 })
    + T(0, ly + 52, '같은 갈래의 선택 논문 · 활성화: Swish · Primer\u2003\u2003MoE · 폭: Expert Choice · LongCat-Flash\u2003\u2003균형: BASE Layers · Global-batch balancing · Exact QB', { a: 'start', z: 15.5, b: 500, c: 'mute' })
    + T(0, ly + 76, 'scaling law: Unified Routed LM · Ling · Joint MoE\u2003\u2003조건부 메모리: PKM · PEER · UltraMem · DeepSeek-V4.1-Flash · Qwen3.8-Next', { a: 'start', z: 15.5, b: 500, c: 'mute' });
  slides.push({ part: 'p1', sub: '계보도', title: '앞 논문이 남긴 한계(화살표 라벨)를 다음 논문이 풀며\n**2024년부터 균형 · routing · 폭 · 메모리 갈래가** 나왔습니다', short: '계보도',
    cues: [cue('읽는 법', '열은 갈래이고 줄은 대략 연도순입니다. "채택"은 방법을 그대로 쓴 모델, "부품"은 구성요소로 들어간 관계입니다')],
    body: svg(120, 318, 1680, 714, G(.15, s) + G(.3, e) + G(.2, lg)) });
}
/* 통일 표기 */
slides.push({ part: 'p1', sub: '통일 표기', title: '모든 MoE를 같은 데이터 경로와\n**expert 격자 위에서** 바뀐 칸만 칠해 읽습니다', short: '통일 표기',
  cues: [],
  foot: foot('T: token 수, d: hidden 폭, E: routed expert 수, k: token당 활성 expert 수, g: 가중치. 구성은 (E, k, shared 수, expert 폭 ' + tex(String.raw`d_e`) + ')로 적습니다. 격자 가중치는 PART 3의 예시 값.'),
  body: cardS({ x: 120, y: 352, w: 1680, h: 360, d: .2, head: 'MoE 한 층: 점수를 매기고, k개를 골라, 계산해서, 합칩니다' }, sv(60, 76, 1500, 280, moePath({ shared: 1 })))
    + cardS({ x: 120, y: 732, w: 1680, h: 208, d: .4, cls: 'gl', head: 'expert 격자: 칸 = expert, 너비 = 폭, 진한 칸 = token이 고른 k개' },
      sv(260, 82, 1300, 110, egrid(120, 26, { E: 8, cw: 110, ch: 44, rows: [{ lab: 'The', sel: TOP[0], w: TW[0] }], nums: 1 })
        + egrid(1120, 26, { E: 0, cw: 50, ch: 44, sh: 1, rows: [{ sel: [] }] }) + T(1180, 56, 'shared (항상 켜짐)', { a: 'start', z: 18, b: 700, c: 'amber' }))) });

mapSlide(MAPCFG, 'p1', 0, '이 deck의 논문은 FFN 자리의 활성화 · router · expert와\n**embedding · residual 옆 조회 표**를 바꿨습니다', '구조 지도');

/* ---------- PART 2 활성화 ---------- */
mapSlide(MAPCFG, 'p2', 2, '활성화 갈래는 expert 하나 안의\n**활성화와 게이트 곱**을 바꿨습니다', '활성화 지도');
drv({ part: 'p2', sub: 'GELU: 유도', short: 'GELU 유도', steps: 2,
  title: 'ReLU는 부호로만 자르고 dropout은 입력과 따로 놀아\nGELU는 **두 마스크를 합친 확률 Φ(x)의 기댓값을** 씁니다',
  head: 'ReLU의 계단 마스크 1[x > 0]을 확률 마스크로 바꾸면?',
  rows: [[tex(String.raw`\mathrm{ReLU}(x) = x \cdot \mathbf{1}[x > 0]`), 0, 100],
    [tex(String.raw`\mathrm{GELU}(x) = \mathbb{E}[\,m\,x\,],\quad m \sim \mathrm{Bernoulli}\big(\class{g}{\Phi(x)}\big)\ \Rightarrow\ x\,\Phi(x)`), 1, 110],
    [tex(String.raw`\mathrm{FFN}(x) = \class{g}{\mathrm{GELU}}(\class{dl_1_d}{x}\class{dl_d_4d}{W_1})\,\class{dl_4d_d}{W_2}\qquad \underbrace{\Phi}_{\text{표준정규 CDF}}`), 2, 130]],
  z: 26, top: 90, cues: [],
  nar: [['p', 'ReLU는 입력 부호만 보고 0 또는 1을 곱하는 hard gating이라 통계적 동기가 약하고, dropout 같은 확률 정규화기는 입력과 무관하게 작동해 비선형과 따로 발전함. 막힌 지점을 수치로 보이지는 않음. Transformer(2017)보다 먼저 나온 논문'],
    ['i', 'ReLU(결정적 0/1), dropout(확률적 0), zoneout(확률적 1)을 합쳐 <b class="g">입력값에 따라 남길 확률이 정해지는 마스크</b> m ~ Bernoulli(Φ(x))를 곱하고 그 기댓값을 비선형으로 씀. 입력을 부호가 아니라 값으로 가중함']],
  foot: foot(paper('Gaussian Error Linear Units (GELUs)', 2016, '1606.08415') + '.') });
{
  const X = (v) => 60 + (v + 3) / 6 * 900, Y = (v) => 330 - v * 100;
  let s = axes(60, 30, 900, 400, [[-3, '−3'], [-2, '−2'], [-1, '−1'], [0, '0'], [1, '1'], [2, '2'], [3, '3']], [[-1, '−1'], [0, '0'], [1, '1'], [2, '2'], [3, '3']], X, Y, '입력 x', '활성화 출력');
  const cv = (f) => [...Array(61).keys()].map((k) => { const v = -3 + k * .1; return [X(v), Y(f(v))]; });
  const Phi = (v) => .5 * (1 + Math.tanh(Math.sqrt(2 / Math.PI) * (v + .044715 * v * v * v)));
  s += poly(cv((v) => Math.max(0, v)), 'var(--mute)', 4, true) + poly(cv((v) => v * Phi(v)), NEW, 5) + poly(cv((v) => v * sig(v)), SUB, 4)
    + dot(X(-1), Y(-.159), NEW) + T(X(-1) - 14, Y(-.159) - 30, '−0.16', { a: 'end', z: 18, b: 800, c: 'g' }) + dot(X(-1), Y(-.269), SUB) + T(X(-1) + 10, Y(-.269) + 30, '−0.27', { a: 'start', z: 18, b: 800, c: 'amber' })
    + T(X(2.95), Y(3) - 16, 'ReLU', { a: 'end', z: 18, b: 800, c: 'mute' }) + T(X(2.2), Y(2.1) + 30, 'GELU  x·Φ(x)', { a: 'start', z: 18, b: 800, c: 'g' }) + T(X(1.3), Y(.95) + 40, 'SiLU  x·σ(x)', { a: 'start', z: 18, b: 800, c: 'amber' });
  slides.push({ part: 'p2', sub: 'GELU: 곡선', short: 'GELU 그림',
    title: 'GELU와 SiLU는 음수 입력을 0으로 자르지 않고\n**작은 음수 출력으로** 남깁니다',
    cues: [],
    foot: foot('x = −1에서 ' + tex(String.raw`\mathrm{GELU} = -\Phi(-1)\cdot 1 = -0.159`) + ', ' + tex(String.raw`\mathrm{SiLU} = -\sigma(-1) = -0.269`) + '. 곡선은 tanh 근사로 그림.'),
    body: cardS({ x: 120, y: 352, w: 1680, h: 588, d: .2, head: '같은 입력에 세 활성화는 어떤 값을 내나?' }, sv(330, 70, 1000, 500, s)) });
}
{
  const G3 = [['CIFAR-10 · 9층 CNN error (%)', 8.41, 8.16, 7.89, 10], ['CIFAR-100 · WRN-40-4 error (%)', 22.98, 21.77, 20.74, 25]];
  const g = G3.map((r, i) => { const y = i * 190; return T(0, y + 18, r[0], { a: 'start', z: 18, b: 800, c: 'mute' }) + hb(200, y + 32, 720, 34, r[1], 0, r[4], 'var(--soft2)', 'ELU', r[1].toFixed(2))
    + hb(200, y + 74, 720, 34, r[2], 0, r[4], SUB, 'ReLU', r[2].toFixed(2)) + hb(200, y + 116, 720, 34, r[3], 0, r[4], NEW, 'GELU', r[3].toFixed(2)); }).join('');
  evid({ part: 'p2', sub: 'GELU: 근거', short: 'GELU 근거',
    title: '같은 구조에서 활성화만 바꾸면 GELU가\n**ReLU · ELU보다 네 과제 모두 error가 낮습니다**',
    body: cardS({ x: 120, y: 352, w: 1180, h: 588, d: .2, head: '같은 구조 · 학습률 탐색에서 활성화만 바꾸면' }, sv(60, 84, 1060, 380, g)
      + src('TIMIT · Twitter POS는 오른쪽 근거 칸')),
    nar: [['e', '통제 비교(같은 구조, 학습률 {1e−3, 1e−4, 1e−5} 탐색, 여러 run의 median). GELU / ReLU / ELU error: CIFAR-10 <b class="g">7.89</b> / 8.16 / 8.41%, CIFAR-100 <b class="g">20.74</b> / 21.77 / 22.98%, TIMIT 29.3 / 29.5 / 29.6%, Twitter POS 12.57 / 12.67 / 12.91%. Transformer · 언어모델 실험은 없음'],
      ['l', '원문에 한계 절이 없고 실험은 소형 MLP · CNN뿐. 후속 Shazeer 2020의 T5-Base 통제 비교에서 GELU log-perplexity 1.679는 ReLU 1.677과 차이가 없음']],
    foot: foot(paper('Gaussian Error Linear Units (GELUs)', 2016, '1606.08415') + ' §3.3~§3.5. CIFAR-10은 3 run. 막대는 0에서 시작.') });
}
drv({ part: 'p2', sub: 'SwiGLU: 유도', short: 'SwiGLU 유도', steps: 3,
  title: '막힌 지점 없이 GLU의 게이트 곱을 FFN에 옮기고\n**중간 폭을 2/3로 줄여 파라미터 · 연산량을** 맞춥니다',
  head: '2-행렬 FFN의 활성화 자리에 두 투영의 원소곱을 넣으면?',
  rows: [[tex(String.raw`\mathrm{FFN}(x) = \mathrm{ReLU}(\class{dl_1_d}{x}\class{dl_d_d-ff}{W_1})\,\class{dl_d-ff_d}{W_2}`), 0, 100],
    [tex(String.raw`\mathrm{FFN}_{\mathrm{SwiGLU}}(x) = \big(\mathrm{SiLU}(\class{dl_1_d}{x}\class{dl_d_d'-ff}{\class{g}{W_g}}) \odot \class{dl_1_d}{x}\class{dl_d_d'-ff}{\class{g}{W_u}}\big)\,\class{dl_d'-ff_d}{W_d}`), 1, 110],
    [tex(String.raw`\underbrace{2\, d\, d_{ff}}_{\text{2-행렬}} = \underbrace{3\, d\, d'_{ff}}_{\text{3-행렬}}\ \Rightarrow\ d'_{ff} = \tfrac23 d_{ff}`), 2, 130],
    [tex(String.raw`d_{ff} = 4d\ \Rightarrow\ d'_{ff} = \class{g}{8d/3}`), 3, 100]],
  z: 26, top: 84, fig: '<div class="abs" style="left:1200px;top:110px;width:430px">' + cardS({ x: 0, y: 0, w: 430, h: 200, d: .3, head: 'gate 갈래 ' + tex(String.raw`W_g`) }, inner(24, 80, 380, 20, 'SiLU로 원소마다 얼마나 통과시킬지 정함', 'b5'))
    + cardS({ x: 0, y: 226, w: 430, h: 200, d: .4, cls: 'gl', head: 'up 갈래 ' + tex(String.raw`W_u`) }, inner(24, 80, 380, 20, '선형 값. gate와 곱한 뒤 ' + tex(String.raw`W_d`) + '로 d 차원 복귀', 'b5')) + '</div>', cues: [],
  nar: [['p', '원문은 막힌 지점을 세우지 않음. FFN이 ReLU를 쓰고 GELU · Swish가 제안됐다는 사실만 적음. 출발점은 GELU의 한계가 아니라 <b class="g">GLU</b>(Dauphin 2016, 게이트 CNN 언어모델)를 FFN에 옮기는 것'],
    ['i', '원문이 밝히지 않음: “We offer no explanation as to why these architectures seem to work; we attribute their success … to divine benevolence.” 후속 Kimi K3도 효과의 완전한 설명은 열려 있다고 씀']],
  foot: foot(paper('GLU Variants Improve Transformer', 2020, '2002.05202') + '. ' + tex(String.raw`\mathrm{SiLU}(z) = z\,\sigma(z)`) + '.') });
{
  /* 상자 안에 기호, 상자 아래에 손글씨 크기 */
  const blk = (x, y, ws, c) => ws.map((w, i) => B(x + i * 230, y, 190, 50, c[i] ? NEW : 'var(--soft2)', c[i] ? 'var(--gs)' : 'var(--card)', 8) + ML(x + i * 230 + 95, y + 32, [].concat(Array.isArray(w) ? w[0] : w), { z: 19, b: 800, c: c[i] ? 'g' : 'ink' })
    + (Array.isArray(w) ? dimsvg(x + i * 230 + 95, y + 82, w[1], 24) : '')).join('');
  const WT = { 1: tex(String.raw`W_1`), 2: tex(String.raw`W_2`), g: tex(String.raw`W_g`), u: tex(String.raw`W_u`), d: tex(String.raw`W_d`) }, W_ = (n, r, c) => [WT[n], [String(r), String(c)]];
  let s = T(0, 30, '2-행렬 FFN', { a: 'start', z: 21, b: 800 }) + T(0, 58, 'T5-Base, d = 768', { a: 'start', z: 16, b: 600, c: 'mute' })
    + blk(300, 10, [W_('1', 768, 3072), 'ReLU', W_('2', 3072, 768)], [0, 0, 0]) + AR(490, 35, 528, 35) + AR(720, 35, 758, 35) + T(1060, 42, '2 · 768 · 3072 = 4.72M', { a: 'start', z: 21, b: 800 });
  s += T(0, 236, 'SwiGLU FFN', { a: 'start', z: 21, b: 800, c: 'g' }) + ML(0, 264, [tex(String.raw`d'_{ff} = 2048`)], { a: 'start', z: 16, b: 600, c: 'mute' })
    + blk(300, 150, [W_('g', 768, 2048), 'SiLU'], [1, 0]) + AR(490, 175, 528, 175) + blk(300, 280, [W_('u', 768, 2048)], [1]) + '<circle cx="815" cy="240" r="20" style="fill:var(--card);stroke:var(--mute);stroke-width:2.5"/>' + T(815, 248, '⊙', { z: 24, b: 800, c: 'mute' })
    + AR(720, 175, 800, 225) + AR(490, 305, 800, 255) + AR(835, 240, 868, 240) + B(870, 215, 160, 50, 'var(--soft2)', 'var(--card)', 8) + ML(950, 247, [WT.d], { z: 19, b: 800 }) + dimsvg(950, 297, ['2048', '768'], 24) + T(1060, 248, '3 · 768 · 2048 = 4.72M', { a: 'start', z: 21, b: 800, c: 'g' });
  slides.push({ part: 'p2', sub: 'SwiGLU: 행렬 셋', short: 'SwiGLU 그림',
    title: '중간 폭 3072를 2048로 줄이면\n**행렬이 셋이어도 파라미터는 4.72M로** 같습니다',
    cues: [cue('채택', '이후 Mixtral · DeepSeek · Qwen · Kimi K2의 expert도 이 SwiGLU 구조입니다(Kimi K3는 SiTU-GLU)')],
    foot: foot(tex(String.raw`2 \cdot 768 \cdot 3072 = 3 \cdot 768 \cdot 2048 = 4{,}718{,}592`) + '.'),
    body: cardS({ x: 120, y: 352, w: 1680, h: 588, d: .2, head: '같은 파라미터 예산에서 2-행렬과 3-행렬 FFN은 어떻게 다른가?' }, sv(80, 140, 1520, 380, s)) });
}
{
  const R6 = [['ReLU', 1.677, 'var(--soft2)'], ['GELU', 1.679, 'var(--soft2)'], ['Swish', 1.683, 'var(--soft2)'], ['GLU', 1.663, SUB], ['GEGLU', 1.633, NEW], ['SwiGLU', 1.636, NEW]];
  const g = T(0, 20, 'heldout log-perplexity (작을수록 좋음)', { a: 'start', z: 18, b: 800, c: 'mute' }) + R6.map((r, i) => hb(160, 40 + i * 58, 760, 40, r[1], 1.6, 1.7, r[2], r[0], r[1].toFixed(3))).join('');
  evid({ part: 'p2', sub: 'SwiGLU: 근거', short: 'SwiGLU 근거',
    title: '파라미터 · 연산량을 맞춘 T5-Base에서 GLU 변형은\n**ReLU보다 log-perplexity가 0.04 낮습니다**',
    body: cardS({ x: 120, y: 352, w: 1180, h: 588, d: .2, head: 'T5-Base, C4 524,288 step에서 FFN만 바꾸면' }, sv(80, 84, 1040, 380, g)
      + src('막대는 1.60에서 시작. 초록: 게이트 곱 + 부드러운 활성화(GEGLU · SwiGLU)')),
    nar: [['e', '통제 비교: T5-Base, C4 span-filling 524,288 step, batch 128, 파라미터 · 연산 일치. heldout log-perplexity ReLU 1.677, GELU 1.679, <b class="g">SwiGLU 1.636</b>. 65,536 step 4회 반복은 ReLU 1.997(σ 0.005), SwiGLU 1.944(σ 0.010). fine-tune 1회 SuperGLUE 평균 72.76 → 74.56'],
      ['l', 'fine-tune 결과는 run이 1회라 noisy하다고 원문이 밝힘. 후속 Kimi K3: SwiGLU의 두 곱 인수가 모두 무계라 큰 좌표가 겹치면 activation outlier가 생기고 저정밀 연산에서 overflow 위험이 커짐']],
    foot: foot(paper('GLU Variants Improve Transformer', 2020, '2002.05202') + ' §3.2 Table 1, §3.3 Table 2~4. 0.04 ≈ 1.677 − 1.636.') });
}

/* ---------- PART 3 초기 MoE ---------- */
mapSlide(MAPCFG, 'p3', 3, 'MoE 구조 갈래는 FFN을 **router · top-k · dispatch · experts**로\n나누고 그 칸들을 차례로 바꿨습니다', 'MoE 지도');
drv({ part: 'p3', sub: 'Sparsely-Gated MoE: 유도', short: 'SG-MoE 유도', steps: 3,
  title: 'conditional computation은 이론뿐이었고 SG-MoE는\n**gate가 0인 expert를 건너뛰어 파라미터만** 키웁니다',
  head: 'dense 층 하나를 여러 expert와 희소 gate로 바꾸면?',
  rows: [[tex(String.raw`y = F(x)\qquad(\text{dense 층})`), 0, 90],
    [tex(String.raw`y = \sum_{i=1}^{n} \class{g}{G(x)_i}\, E_i(x),\qquad G(x)_i = 0\ \Rightarrow\ E_i\ \text{계산 안 함}`), 1, 120],
    [tex(String.raw`G(x) = \mathrm{Softmax}\big(\mathrm{KeepTopK}(H(x), \class{g}{k})\big),\ \ H(x)_i = (\class{dl_1_d}{x}\class{dl_d_n}{W_g})_i + \epsilon\cdot \mathrm{Softplus}\big((\class{dl_1_d}{x}\class{dl_d_n}{W_{noise}})_i\big)`), 2, 110],
    [tex(String.raw`L_{\mathrm{importance}} = w \cdot \mathrm{CV}\Big(\textstyle\sum_{x} G(x)\Big)^2\qquad(\text{load도 같은 꼴})`), 3, 110]],
  z: 22, top: 84, cues: [],
  nar: [['p', 'dense 모델은 크기와 데이터가 함께 커지면 학습 비용이 대략 제곱으로 늚. conditional computation은 이론상 유망했지만 실제로 개선한 사례가 없었고, 원문은 GPU 분기 비효율, expert마다 줄어드는 batch, 네트워크 대역폭, 균형용 보조 loss, 작은 데이터를 원인으로 듦'],
    ['i', 'gate 값이 0인 expert는 계산하지 않으므로 <b class="g">expert 수(파라미터)를 늘려도 token당 계산은 k개 expert만큼</b>만 듦. 줄어드는 expert batch(약 kb/n)는 data · model parallel을 섞어 키움']],
  foot: foot(paper('Outrageously Large Neural Networks: The Sparsely-Gated Mixture-of-Experts Layer', 2017, '1701.06538') + '. ' + tex(String.raw`\epsilon \sim \mathcal{N}(0,1)`) + ', CV: 변동계수. MoE 층은 LSTM 층 사이에 하나.') });
{
  const cs = 76, x0 = 150, y0 = 40; let s = '';
  for (let j = 0; j < 8; j++) s += T(x0 + j * cs + cs / 2, y0 - 12, 'E' + (j + 1), { z: 16, b: 700, c: 'mute' });
  SP.forEach((r, i) => { s += T(x0 - 16, y0 + i * 50 + 32, TOK[i], { a: 'end', z: 19, b: 800 });
    r.forEach((v, j) => { s += cell(x0 + j * cs, y0 + i * 50, cs, 48, v * 1.6, v.toFixed(2), 'var(--mute)'); }); });
  let s1 = ''; TOP.forEach((t, i) => { t.forEach((j, q) => { s1 += '<rect x="' + (x0 + j * cs - 2) + '" y="' + (y0 + i * 50 - 2) + '" width="' + (cs + 2) + '" height="52" rx="4" style="fill:none;stroke:' + (q ? SUB : NEW) + ';stroke-width:3.5"/>'; });
    s1 += ML(x0 + 8 * cs + 24, y0 + i * 50 + 32, [TW[i][0] + ' · ' + TW[i][1]], { a: 'start', z: 18, b: 800, c: 'g' }); });
  s1 += T(x0 + 8 * cs + 24, y0 - 12, 'top-2 가중치', { a: 'start', z: 16, b: 700, c: 'g' });
  const bx = 1060, by = 340; let s2 = T(bx, y0 - 12, 'expert별 배정 수 (12칸)', { a: 'start', z: 16, b: 700, c: 'mute' });
  LOAD.forEach((v, j) => { const h = v * 70; s2 += '<rect x="' + (bx + j * 44) + '" y="' + (by - h) + '" width="34" height="' + h + '" rx="3" style="fill:' + (v > 2 ? SUB : 'var(--soft2)') + '"/>' + T(bx + j * 44 + 17, by - h - 8, String(v), { z: 17, b: 800, c: v > 2 ? 'amber' : 'ink' }) + T(bx + j * 44 + 17, by + 22, String(j + 1), { z: 14, b: 700, c: 'mute' }); });
  s2 += L(bx - 4, by - 105, bx + 350, by - 105, 'stroke:var(--mute);stroke-width:2;stroke-dasharray:6 5') + T(bx + 350, by - 112, '평균 1.5', { a: 'end', z: 16, b: 700, c: 'mute' });
  slides.push({ part: 'p3', sub: '예시: token 6개의 top-2', short: 'top-k 예시', steps: 2,
    title: '6개 token이 8개 expert 중 2개씩 고르면\n**E1에 3개가 몰리고 나머지는 1~2개**입니다',
    cues: [],
    foot: foot('예시 점수(softmax). 가중치는 고른 두 점수를 합이 1이 되게 나눈 값(예: ' + tex(String.raw`0.45/(0.45+0.22) = 0.67`) + '). 평균 부하 ' + tex(String.raw`6 \cdot 2 / 8 = 1.5`) + '.'),
    body: cardS({ x: 120, y: 352, w: 1680, h: 588, d: .2, head: 'router 점수 → token마다 top-2 → expert별 부하' }, sv(40, 90, 1600, 480, s + Gs(1, s1) + Gs(2, s2))) });
}
{
  const g = T(0, 20, 'test perplexity (약 8M ops/timestep)', { a: 'start', z: 18, b: 800, c: 'mute' })
    + [['4xLSTM-512 (dense)', 46.0, 'var(--soft2)'], ['MoE-32', 39.7, SUB], ['MoE-256', 35.7, SUB], ['MoE-4096-h', 34.1, NEW]].map((r, i) => hb(240, 40 + i * 52, 680, 36, r[1], 0, 50, r[2], r[0], r[1].toFixed(1))).join('')
    + T(0, 278, 'MoE-256에서 균형 loss를 빼면: max / mean 부하', { a: 'start', z: 18, b: 800, c: 'mute' })
    + hb(240, 298, 680, 36, 17.80, 0, 20, SUB, '균형 loss 없음', '17.80') + hb(240, 346, 680, 36, 1.14, 0, 20, NEW, 'importance · load 0.1', '1.14');
  evid({ part: 'p3', sub: 'Sparsely-Gated MoE: 근거', short: 'SG-MoE 근거',
    title: '계산량을 맞춘 1B Word에서 expert를 4,096개로 늘리면\n**perplexity가 46.0에서 34.1로** 내려갑니다',
    body: cardS({ x: 120, y: 352, w: 1180, h: 588, d: .2, head: '같은 계산량에서 expert 수와 균형 loss만 바꾸면' }, sv(60, 84, 1060, 400, g) + src('막대는 0에서 시작', 500)),
    nar: [['e', '통제 비교: 1B Word, 약 8M ops/timestep으로 계산량을 맞추고 10 epoch. test perplexity 4xLSTM-512 46.0, MoE-32 39.7, MoE-256 35.7, <b class="g">MoE-4096-h 34.1</b>(24% 낮음). 균형 loss ablation(MoE-256): loss가 없으면 perplexity 39.8 · max/mean 부하 17.80, 둘 다 0.1이면 35.6 · 1.14'],
      ['l', '1B Word에서 MoE 층이 1B 파라미터를 넘으면 수확이 줄고, 100B 단어에서는 65,536 expert(68B)가 최고이고 131,072개는 오히려 나빠짐(“too much sparsity”). GPU 효율은 baseline보다 낮음. 후속 GShard가 naive top-k의 부하 불균형을 이 논문 인용으로 받음']],
    foot: foot(paper('Outrageously Large Neural Networks', 2017, '1701.06538') + ' §5.1 Figure 2, Appendix C Table 7, Appendix A Table 6, §5.2.') });
}
drv({ part: 'p3', sub: 'GShard: 유도', short: 'GShard 유도', steps: 3,
  title: 'dense 2.3B 학습에 235.5 core-year가 들어 GShard는\n**FFN을 top-2 MoE로 바꿔 계산을 sublinear로** 늘립니다',
  head: 'Transformer의 FFN을 top-2 MoE로 바꾸고 부하를 묶으려면?',
  rows: [[tex(String.raw`y_s = \sum_{e=1}^{E} G_{s,e}\, \mathrm{FFN}_e(x_s),\quad G_{s,\cdot}\ \text{의 0 아닌 칸} \le \class{g}{2}`), 0, 100],
    [tex(String.raw`g_1 \leftarrow \frac{g_1}{g_1 + g_2},\ \ g_2 \leftarrow \frac{g_2}{g_1 + g_2},\quad \text{expert당 token} \le \class{g}{C}`), 1, 110],
    [tex(String.raw`\frac1E \sum_{e} \Big(\frac{c_e}{S}\Big)^2\ \rightarrow\ \ell_{aux} = \frac1E \sum_{e} \frac{c_e}{S}\cdot \underbrace{\class{g}{m_e}}_{\text{평균 gate}}`), 2, 140],
    [tex(String.raw`L = \ell_{nll} + k\cdot \ell_{aux}`), 3, 90]],
  z: 26, top: 84, fig: '<div class="abs" style="left:1200px;top:110px;width:430px">' + cardS({ x: 0, y: 0, w: 430, h: 200, d: .3, head: tex(String.raw`c_e / S`) }, inner(24, 80, 380, 20, 'group S개 token 중 expert e에 간 비율. top-2라 미분 불가', 'b5'))
    + cardS({ x: 0, y: 226, w: 430, h: 200, d: .4, cls: 'gl', head: tex(String.raw`m_e`) }, inner(24, 80, 380, 20, 'e의 gate 평균. 한쪽을 이것으로 바꿔 미분 가능', 'b5')) + '</div>', cues: [],
  nar: [['p', 'dense를 깊거나 넓게 키우면 step 시간이 적어도 선형으로 늘고 model parallel은 통신 · 유휴로 초선형이 됨. dense 96층 2.3B는 2048 TPU v3 core로 6주, <b class="am">235.5 core-year</b>. Shazeer 2017의 naive top-k는 부하 불균형을 낳고 순차 gating은 장치를 놀림'],
    ['i', 'FFN을 하나 걸러 MoE로 바꾸고 token을 최대 2개 expert로 보내면 token당 계산이 expert 수와 거의 무관해 <b class="g">계산 비용이 모델 크기에 sublinear</b>로 늚. expert만 장치에 나누고 group별 capacity로 gating을 병렬화']],
  foot: foot(paper('GShard: Scaling Giant Models with Conditional Computation and Automatic Sharding', 2020, '2006.16668') + '.') });
{
  const C = 2, ox = 0, bw = 180, bh = 76; let s = '';
  const q = [[], [], [], [], [], [], [], []]; [0, 1].forEach((r) => TOP.forEach((t, i) => q[t[r]].push(i)));
  q.forEach((lst, j) => { const x = ox + j * 200; s += T(x + bw / 2, 74, 'E' + (j + 1), { z: 22, b: 800 });
    for (let k = 0; k < C; k++) s += B(x, 96 + k * 88, bw, bh, 'var(--soft2)', 'var(--card)', 6);
    lst.forEach((ti, k) => { const over = k >= C, y = 96 + k * 88; s += over ? B(x, y, bw, bh, SUB, 'var(--soft)', 6, true) + T(x + bw / 2, y + 46, TOK[ti] + ' (넘침)', { z: 21, b: 800, c: 'amber' }) : B(x + 5, y + 5, bw - 10, bh - 10, 'var(--ink)', 'var(--ink)', 5) + T(x + bw / 2, y + 46, TOK[ti], { z: 22, b: 800, c: 'bg' }); }); });

  evid({ part: 'p3', sub: 'GShard: capacity와 근거', short: 'GShard 근거',
    title: '넘친 배정만 빼는 capacity로 600B MoE를 학습해\n**dense 2.3B의 약 1/10 core-year로 BLEU 44.3에** 닿습니다',
    cues: [cue('trade-off', 'C를 키우면 넘침은 줄지만 빈 자리 계산과 메모리가 늘어납니다(Switch 원문 §2.2의 설명)')],
    body: cardS({ x: 120, y: 352, w: 1180, h: 588, d: .2, head: '자리가 2개인 expert에 1순위 배정이 3개 오면?' }, inner(40, 84, 1100, 18, 'capacity C = 2. 1순위 배정을 먼저 채우고 2순위를 채움', 'b7 m') + svk(40, 100, 1600, 350, .69, s)
      + inner(40, 380, 1100, 21, 'the(5번째 token)는 1순위 E1 자리를 잃고 <b class="g">2순위 E7 몫(0.42)만 계산</b>', 'b5') + inner(40, 424, 1100, 21, '두 expert가 모두 넘친 token만 residual로만 지나감', 'b5 m')),
    nar: [['e', '<b class="am">통제 비교 없음</b>(gating · capacity · aux loss 설계 비교가 없음). headline(Table 3, 100→En 번역, 1T token): MoE 2048 expert · 36층 600B는 2048 core · 4일 · 22.4 core-year로 평균 BLEU <b class="g">44.3</b>, dense 96층 2.3B는 약 235.5 core-year로 36.9. 계산량을 맞춘 비교는 아님'],
      ['l', '학습 안정성 때문에 weight · activation을 모두 float32로 학습했고, bfloat16 activation의 1T 모델(60층)은 수치 불안정으로 결과에서 뺌. expert 수 증가는 수확이 줄어듦(12층 128 → 512 +3.3 BLEU, 512 → 2048 +1.3). expert는 FFN 크기 그대로(후속 DeepSeekMoE가 지식 혼재 · 중복으로 지적)']],
    foot: foot('앞 장의 예시 배정. C = 2는 예시 값(평균 부하 1.5). GShard 원문은 group마다 ' + tex(String.raw`C \approx 2N/(G\cdot E)`) + '이고 2순위는 ' + tex(String.raw`2 g_2`) + ' 확률로 보냄(그림은 생략). 1/10 ≈ 22.4 / 235.5. ' + paper('GShard', 2020, '2006.16668') + ' §2.2 Algorithm 1, §4 Table 3.') });
}
drv({ part: 'p3', sub: 'Switch: 유도', short: 'Switch 유도', steps: 3,
  title: 'k > 1이 필요하다는 추측과 float32 학습에 막혀\nSwitch는 **expert 하나만 골라 router · 통신 비용을** 줄입니다',
  head: 'GShard의 top-2를 top-1로 줄이고 aux loss를 맞추면?',
  rows: [[tex(String.raw`\ell_{aux} = \frac1E \sum_e \frac{c_e}{S}\, m_e\qquad(\text{GShard})`), 0, 100],
    [tex(String.raw`y = p_{i^*}(x)\, E_{i^*}(x),\qquad i^* = \arg\max_i p_i(x)\qquad(\class{g}{\text{top-1}})`), 1, 100],
    [tex(String.raw`L_{aux} = \alpha \cdot E \cdot \sum_{i=1}^{E} \class{g}{f_i}\, \class{am}{P_i},\quad f_i = \tfrac1T \textstyle\sum_x \mathbf{1}[i^*(x) = i],\ \ P_i = \tfrac1T \sum_x p_i(x)`), 2, 110],
    [tex(String.raw`f_i = P_i = 1/E\ \Rightarrow\ L_{aux} = \alpha\qquad(\text{균등일 때 최소})`), 3, 100]],
  z: 25, top: 84, fig: '<div class="abs" style="left:1240px;top:110px;width:400px">' + cardS({ x: 0, y: 0, w: 400, h: 200, d: .3, head: 'f: 실제 배정 비율' }, inner(24, 80, 350, 20, 'argmax로 셈. 미분 불가', 'b5 g'))
    + cardS({ x: 0, y: 226, w: 400, h: 200, d: .4, head: 'P: 평균 확률' }, inner(24, 80, 350, 20, 'softmax에서 나와 gradient가 흐름', 'b5 am')) + '</div>', fw: 400, cues: [],
  nar: [['p', 'MoE는 복잡도 · 통신 비용 · 학습 불안정 때문에 널리 쓰이지 못함. Switch는 “Shazeer 2017이 k > 1이 필요하다고 추측했다”고 적지만 2017 원문에는 그 문장이 없음(<b class="am">Switch의 재서술</b>). GShard는 불안정 때문에 전 구간을 float32로 학습'],
    ['i', 'token을 expert 하나에만 보내도 gate 값 ' + tex(String.raw`p_i(x)`) + '가 출력에 곱해지므로 router는 미분 가능하고 품질도 유지됨. 그러면 router 계산이 줄고 <b class="g">expert capacity를 적어도 절반으로</b> 줄여 통신도 줄어듦']],
  foot: foot(paper('Switch Transformers', 2021, '2101.03961') + '. 원문 기호 N(expert 수) = E. aux loss를 하나로 합친 것은 Shazeer 2018 · GShard를 따름. Switch는 f를 top-1 배정 비율로 두고 N을 곱해 expert 수와 무관하게 만듦.') });
{
  const LA = tex(String.raw`L_{aux}`), CS = [['균등', [.25, .25, .25, .25], [.25, .25, .25, .25], '1.00α'], ['한쪽으로 쏠림', [.5, .5, 0, 0], [.4, .4, .1, .1], '1.60α'], ['붕괴', [1, 0, 0, 0], [.7, .1, .1, .1], '2.80α']];
  let s = ''; CS.forEach((c, k) => { const x = k * 500; s += T(x + 190, 24, c[0], { z: 21, b: 800 }) + L(x, 300, x + 400, 300, 'stroke:var(--mute);stroke-width:1.5');
    for (let i = 0; i < 4; i++) { const xx = x + 20 + i * 96; s += '<rect x="' + xx + '" y="' + (300 - c[1][i] * 220).toFixed(1) + '" width="36" height="' + Math.max(1, c[1][i] * 220).toFixed(1) + '" rx="3" style="fill:' + NEW + '"/>'
      + '<rect x="' + (xx + 40) + '" y="' + (300 - c[2][i] * 220).toFixed(1) + '" width="36" height="' + Math.max(1, c[2][i] * 220).toFixed(1) + '" rx="3" style="fill:' + SUB + '"/>' + T(xx + 38, 326, 'E' + (i + 1), { z: 15, b: 700, c: 'mute' }); }
    s += ML(x + 190, 380, [LA, ' = ' + c[3]], { z: 26, b: 800, c: k ? 'amber' : 'g' }); });
  s += B(0, 420, 22, 18, NEW, NEW, 4) + T(32, 436, 'f: 배정 비율', { a: 'start', z: 18, b: 600 }) + B(240, 420, 22, 18, SUB, SUB, 4) + T(272, 436, 'P: 평균 확률', { a: 'start', z: 18, b: 600 });
  slides.push({ part: 'p3', sub: 'Switch: f · P', short: 'aux loss 그림',
    title: 'f와 P가 같은 expert에 몰릴수록\n**aux loss가 α에서 2.8α로** 커집니다',
    cues: [cue('계수', '원문은 α를 sweep해 10⁻²로 정했습니다')],
    foot: foot('E = 4 예시 값. ' + tex(String.raw`4\,(0.5\cdot 0.4 \cdot 2) = 1.6`) + ', ' + tex(String.raw`4\,(1 \cdot 0.7) = 2.8`) + '.'),
    body: cardS({ x: 120, y: 352, w: 1680, h: 588, d: .2, head: 'expert 4개에서 f와 P 분포가 달라지면 ' + tex(String.raw`E\sum f_i P_i`) + '는?' }, sv(160, 80, 1400, 460, s)) });
}
{
  /* Table 1: CF별 (top-2 MoE, Switch) 쌍. 품질은 neg. log perp.(클수록 좋음), 시간은 −1.50 도달 시간(h) */
  const CF = [['CF 1.0', -1.572, -1.561, 80.1, 62.8], ['CF 1.25', -1.559, -1.553, 80.7, 65.0], ['CF 2.0', -1.547, -1.554, 68.7, 72.8]];
  const panel = (x, lab, i0, mn, mx, fmt, better) => T(x, 20, lab, { a: 'start', z: 18, b: 800, c: 'mute' }) + CF.map((r, k) => { const y = 44 + k * 120, sw = better(r[i0 + 1], r[i0]);
    return T(x, y + 22, r[0], { a: 'start', z: 18, b: 800 }) + hb(x + 160, y + 34, 300, 30, r[i0], mn, mx, 'var(--soft2)', 'top-2', fmt(r[i0])) + hb(x + 160, y + 70, 300, 30, r[i0 + 1], mn, mx, sw ? NEW : SUB, 'Switch', fmt(r[i0 + 1])); }).join('');
  const q = panel(0, '품질 neg. log perp. (클수록 좋음)', 1, -1.60, -1.54, (v) => v.toFixed(3), (a, b) => a > b), t = panel(560, '−1.50 도달 시간 h (짧을수록 좋음)', 3, 0, 90, (v) => v.toFixed(1), (a, b) => a < b);
  evid({ part: 'p3', sub: 'Switch: 통념과 반례', short: 'Switch 통념',
    title: '통념: router를 학습하려면 k > 1 expert가 필요하다\n→ Switch: **CF 1.25 이하에서 top-1이 품질 · 시간 모두 앞섭니다**',
    body: cardS({ x: 120, y: 352, w: 1180, h: 588, d: .2, head: '128 expert, 같은 32 TPUv3 core에서 top-2와 top-1을 바꾸면' }, sv(40, 80, 1100, 400, q + t)
      + src('통념(원문 §2.1): “Shazeer et al. (2017) conjectured that routing to k > 1 experts was necessary …”. 2017 원문에는 이 문장이 없고 Switch가 재서술한 추측. 품질 막대는 −1.60에서 시작', 486)),
    nar: [['e', '통제 비교: 128 expert, 32 TPUv3 core, C4 100k step. T5-Base와 FLOP 일치는 Switch뿐(top-2는 FLOP이 더 큼). top-2 / Switch의 neg. log perp.: CF 1.0 −1.572 / <b class="g">−1.561</b>, CF 1.25 −1.559 / −1.553, CF 2.0 −1.547 / −1.554(top-2가 앞섬). headline: 같은 계산 자원에서 T5-Base 대비 최대 7배 pre-training 가속'],
      ['l', '안정화 기법이 Switch-XXL에는 부족해 “this remains unsolved”, 1M step을 다 학습하지 못함. 1.6T Switch-C는 SQuAD에서 더 작은 Switch-XXL보다 낮음(87.7 대 89.6). ST-MoE가 더 큰 규모에서 top-1 권고를 다시 뒤집음']],
    foot: foot(paper('Switch Transformers', 2021, '2101.03961') + ' §2.3 Table 1, §5.6, §8. ST-MoE 재반전은 arXiv:2202.08906 §5.2 Table 8.') });
}
drv({ part: 'p3', sub: 'ST-MoE: 유도', short: 'ST-MoE 유도', steps: 2,
  title: 'Switch-XXL은 router만 float32로 올려도 발산해\nST-MoE는 **router logit 크기를 벌하는 z-loss를** 더합니다',
  head: 'router만 float32로 올려도 최대 규모에서 발산한다면?',
  rows: [[tex(String.raw`L_{tot} = L_{CE} + c_B\, L_B\qquad(\text{균형 loss})`), 0, 100],
    [tex(String.raw`L_{tot} = L_{CE} + c_B\, L_B + \class{g}{c_z\, L_z},\qquad c_z = 0.001`), 1, 100],
    [tex(String.raw`L_z = \frac1B \sum_{i=1}^{B} \Big(\underbrace{\log \sum_{j=1}^{E} e^{x_j^{(i)}}}_{\text{logit 크기} \approx \max_j x_j}\Big)^2`), 2, 170]],
  z: 26, top: 84, cues: [],
  nar: [['p', 'Switch-1.6T는 pre-training이 4배 빨랐지만 fine-tuning에서 더 작은 모델에 뒤졌고, Switch-XXL은 작은 규모에서 안 보이던 불안정으로 막힘. <b class="am">router만 float32</b>로 두는 selective precision은 최대 규모에서 부족하고, 다른 안정화 수단은 품질을 크게 깎음'],
    ['i', 'router는 exp를 쓰므로 logit이 크면 bfloat16 반올림 오차가 softmax 출력을 크게 바꿈(logit 128.5가 128로 반올림되면 출력 36% 변화). logit의 logsumexp 제곱을 벌하면 <b class="g">logit이 작게 유지돼 반올림 오차가 줄어듦</b>']],
  foot: foot(paper('ST-MoE: Designing Stable and Transferable Sparse Expert Models', 2022, '2202.08906') + '. B: token 수.') });
{
  const ZL = tex(String.raw`z = \log\sum_j e^{x_j}`), Z2 = tex(String.raw`z^2`), D = [[1, [.453, .075, .034, .225, .055, .017, .101, .041], 2.89, 8.37], [2, [.739, .02, .004, .182, .011, .001, .037, .006], 4.50, 20.28], [4, [.94, .001, 0, .057, 0, 0, .002, 0], 8.46, 71.61]];
  let s = ''; D.forEach((d, k) => { const x = k * 470; s += T(x + 180, 24, 'logit × ' + d[0], { z: 21, b: 800, c: k ? 'amber' : 'ink' }) + L(x, 260, x + 370, 260, 'stroke:var(--mute);stroke-width:1.5');
    d[1].forEach((v, j) => { s += '<rect x="' + (x + 8 + j * 45) + '" y="' + (260 - v * 200).toFixed(1) + '" width="34" height="' + Math.max(1, v * 200).toFixed(1) + '" rx="3" style="fill:' + (k ? SUB : 'var(--mute)') + '"/>' + T(x + 25 + j * 45, 284, String(j + 1), { z: 14, b: 700, c: 'mute' }); });
    s += T(x + 25, 260 - d[1][0] * 200 - 10, d[1][0].toFixed(2), { z: 17, b: 800 }) + ML(x + 180, 340, [ZL, ' = ' + d[2].toFixed(2)], { z: 20, b: 700 }) + ML(x + 180, 384, [Z2, ' = ' + d[3].toFixed(2)], { z: 24, b: 800, c: k ? 'amber' : 'ink' }); });
  slides.push({ part: 'p3', sub: 'ST-MoE: logit 크기', short: 'z-loss 그림',
    title: 'logit을 4배로 키우면 softmax가 한 expert에 쏠리고\n**z-loss 항은 8.4에서 71.6으로** 커집니다',
    cues: [],
    foot: foot('첫 token("The")의 예시 logit ' + tex(String.raw`[2.1, 0.3, -0.5, 1.4, 0, -1.2, 0.6, -0.3]`) + '에 배수를 곱해 계산.'),
    body: cardS({ x: 120, y: 352, w: 1680, h: 588, d: .2, head: '같은 logit의 크기만 키우면 router 출력과 z-loss는?' }, sv(160, 90, 1400, 420, s)) });
}
{
  const R = [['안정화 수단', '안정 학습', 'neg. log perp.'], ['baseline', '4 / 6', '−1.755 ± 0.02'], ['update clipping', '3 / 3', '−4.206 ± 0.17'], ['GEGLU 제거', '3 / 3', '−1.849'], ['dropout 0.1', '3 / 3', '−1.822'], ['router z-loss', '3 / 3', '−1.741 ± 0.02']];
  evid({ part: 'p3', sub: 'ST-MoE: 통념과 근거', short: 'ST-MoE 근거',
    title: '통념: 안정화는 품질을 대가로 한다\n→ ST-MoE: **z-loss는 3번 모두 안정하고 품질을 유지합니다**',
    body: table(120, 352, [420, 340, 380], R, 64, 20, (i) => i === 5, .2)
      + cardS({ x: 120, y: 772, w: 1180, h: 168, d: .3 }, inner(40, 40, 1100, 18, '통념(원문 §3): 안정화 수단은 “often come at an untenable expense to model quality”. 같은 조건의 다른 수단은 모두 3/3 안정이지만 품질이 떨어짐', 'b5 m')),
    nar: [['e', '통제 비교(Table 4): T5-XL과 FLOP을 맞춘 sparse 모델(expert 32, FFN 4개마다 MoE, train CF 1.25), mC4 20k step, seed 3개. baseline 4/6 안정 −1.755 ± 0.02, <b class="g">z-loss 3/3 −1.741 ± 0.02</b>. 차이 0.014는 표준편차보다 작아 “품질 유지”로 읽음'],
      ['l', '다국어 pre-training은 가속이 작고 더 불안정하며, encoder-decoder와 깊은 모델이 더 불안정. attention softmax의 z-loss는 future work. sparse 모델은 과적합하기 쉬워 CB · WSC에서는 dense보다 낫지 않음']],
    foot: foot(paper('ST-MoE', 2022, '2202.08906') + ' §3, Table 2~4, §9. 0.014 = 1.755 − 1.741.') });
}

/* ---------- PART 3 이어서: coarse → fine ---------- */
drv({ part: 'p3', sub: 'Mixtral: 유도 · 근거', short: 'Mixtral', steps: 2,
  title: '앞 방법의 한계 대신 오픈 SOTA급 MoE를 목표로\nMixtral은 **활성 13B로 Llama 2 70B를 MMLU에서** 앞섭니다',
  head: 'GShard와 달리 모든 FFN을 SwiGLU expert 8개로 바꾸면?',
  rows: [[tex(String.raw`y = \sum_i G(x)_i\, E_i(x)\qquad(\text{GShard: FFN 하나 걸러, top-2})`), 0, 100],
    [tex(String.raw`y = \sum_{i=0}^{7} \mathrm{Softmax}\big(\mathrm{Top2}(\class{dl_1_d}{x}\,\class{dl_d_8}{W_g})\big)_i \cdot \class{g}{\mathrm{SwiGLU}_i}(x)`), 1, 110],
    [tex(String.raw`(E, k, \text{shared}, d_e) = (8,\ 2,\ 0,\ 14336)`), 2, 100]],
  z: 26, top: 84, fig: sv(1100, 100, 560, 440, T(250, 20, 'expert 격자 (E = 8, k = 2)', { z: 18, b: 800 }) + egrid(30, 60, { E: 8, cw: 56, ch: 48, rows: [{ sel: TOP[0], w: TW[0] }, { sel: TOP[3], w: TW[3] }], nums: 1 })
    + T(250, 230, '칸 하나 = dense FFN 하나 크기', { z: 17, b: 700, c: 'mute' }) + T(250, 262, '활성 2칸 = 같은 골격 dense의 2배 FFN', { z: 17, b: 700, c: 'mute' })), fw: 560, fk: .62, nlw: 740, zr: .78, nz: 18,
  cues: [cue('공개 안 함', '원문은 aux loss · capacity · token drop 사용 여부를 밝히지 않았습니다')],
  nar: [['p', '원문은 앞 방법의 한계를 문제로 들지 않음. 동기는 MoE의 일반 장점이고, 오픈 모델 중 첫 SOTA급 MoE가 목표'],
    ['i', '따로 통찰 문장이 없음. 가장 가까운 문장: n을 늘리고 K를 고정하면 계산 비용은 그대로 파라미터만 늚'],
    ['e', '<b class="am">통제 비교 없음</b>. headline: 활성 13B(총 47B)로 Llama 2 70B 대비 MMLU 70.6 대 69.9, MBPP 60.7 대 49.8(자체 평가). 학습 token 수 미공개'],
    ['l', '메모리는 총 47B에 비례해 batch 작업에 더 맞음. routing에서 주제별 특화가 보이지 않음']],
  foot: foot(paper('Mixtral of Experts', 2024, '2401.04088') + ' §2.1, §3 Table 2, §5. 게이트 식은 원문이 Shazeer 2017을 인용. 격자 가중치는 PART 3의 예시 값.') });
drv({ part: 'p3', sub: 'DeepSeekMoE: 유도', short: 'DeepSeekMoE 유도', steps: 3,
  title: 'FFN 크기 expert 8~16개는 지식이 섞이고 겹쳐 DeepSeekMoE는\n**expert를 m조각으로 나누고 shared expert를** 떼어 냅니다',
  head: '파라미터 · 연산은 그대로 두고 expert 특화를 늘리려면?',
  rows: [[tex(String.raw`h = u + \sum_{i=1}^{N} g_i\, \mathrm{FFN}_i(u),\qquad g_i \ne 0\ \text{인 칸 } K\text{개}`), 0, 100],
    [tex(String.raw`N \to \class{g}{m}N\ \text{개 (폭 } d_e/m),\qquad K \to \class{g}{m}K\ \text{개}`), 1, 100],
    [tex(String.raw`h = u + \underbrace{\sum_{i=1}^{K_s} \class{am}{\mathrm{FFN}_i(u)}}_{\text{shared, 항상}} + \underbrace{\sum_{i=K_s+1}^{mN} g_i\, \mathrm{FFN}_i(u)}_{g_i \ne 0\ \text{인 칸 } mK - K_s\text{개}}`), 2, 170]],
  z: 26, top: 84, cues: [],
  nar: [['p', 'GShard 같은 conventional MoE(expert = FFN 크기, top-1 · 2, expert 8~16개)는 특화를 막는 두 문제가 있다고 봄. 한 expert가 여러 종류 지식을 함께 담는 <b class="am">knowledge hybridity</b>와 여러 expert가 공통 지식을 중복해 배우는 <b class="am">redundancy</b>. 원문은 가설로 세우고 수치로 보이지 않음'],
    ['i', 'expert를 쪼개 그만큼 많이 켜면 같은 파라미터 · 연산에서 활성 조합이 크게 늘어(120 → 약 44억) 지식을 잘게 나눠 담고, 항상 켜지는 <b class="g">shared expert가 공통 지식</b>을 맡아 routed expert 사이 중복이 줄어듦']],
  foot: foot(paper('DeepSeekMoE: Towards Ultimate Expert Specialization in Mixture-of-Experts Language Models', 2024, '2401.06066') + ' §3.1 · §3.2 식 (6)~(11). u: MoE 입력.') });
{
  const lt = (y, t, c, z) => T(24, y, t, { a: 'start', z: z || 18, b: z ? 800 : 600, c: c || 'mute' });
  const B1 = lt(30, 'expert 16개 · 칸 하나 = FFN 하나 크기') + egrid(24, 48, { E: 16, cw: 44, g: 4, ch: 48, rows: [{ sel: [2, 9] }] }) + lt(140, '2개를 고름 → 조합 C(16, 2) = 120', 'ink', 21)
    + lt(220, '원문의 가설: 한 expert가 여러 종류 지식을 함께 담고') + lt(250, '여러 expert가 공통 지식을 중복해 배움') + lt(340, '켜지는 폭 = dense FFN 2개', 'ink', 21);
  const A1 = lt(30, 'expert 64개 (m = 4) · 칸 하나 = FFN의 1/4') + egrid(24, 48, { E: 64, cw: 8, g: 4, ch: 48, rows: [{ sel: [1, 9, 11, 36, 38, 39, 50, 60], c: NEW }] }) + lt(140, '8개를 고름 → 조합 C(64, 8) ≈ 44억', 'g', 21)
    + egrid(24, 168, { E: 63, cw: 8, g: 4, sh: 1, ch: 48, rows: [{ sel: [3, 9, 20, 30, 33, 47, 58], c: NEW }] }) + lt(250, '+ shared: 1개를 늘 켜고 63개 중 7개를 고름', 'amber', 19) + lt(340, '켜지는 폭 = dense FFN 2개 (그대로)', 'ink', 21);
  principle({ part: 'p3', sub: 'DeepSeekMoE: 조합 수와 shared', short: 'DeepSeekMoE 그림',
    title: '켜지는 폭은 같아도 64개 중 8개를 고르면\n**조합이 120에서 44억으로** 늘어납니다', metric: 'Pile loss (작을수록 좋음)',
    B: { h: '관행: FFN 크기 expert 16개에서 2개', fig: B1, v: 1.867, t: '1.867' }, A: { h: 'DeepSeekMoE: 64조각에서 8개, shared 1개', fig: A1, v: 1.808, t: '1.808' },
    keep: '켜지는 폭(dense FFN 2개)과 총 파라미터는 그대로이고, 칸을 쪼개 고르는 수만 늘렸습니다',
    foot: foot(tex(String.raw`\binom{16}{2} = 120,\ \binom{64}{8} = 4{,}426{,}165{,}368`) + '. 위 두 행은 원문 §3.1의 예시, shared 행 C(63, 7)은 §4.2의 2B 실험 설정. 진한 칸은 예시 선택. 막대는 §4.2 Table 1의 GShard(top-2)와 DeepSeekMoE(총 2.0B · 활성 0.3B, 100B token)이고 0에서 시작.') });
}
{
  const g = T(0, 20, '총 2.0B · 활성 0.3B, 100B token: Pile loss (작을수록 좋음)', { a: 'start', z: 18, b: 800, c: 'mute' })
    + [['GShard (top-2)', 1.867, SUB], ['GShard × 1.5', 1.808, 'var(--soft2)'], ['DeepSeekMoE', 1.808, NEW]].map((r, i) => hb(380, 44 + i * 60, 560, 40, r[1], 1.7, 2.5, r[2], r[0], r[1].toFixed(3))).join('')
    + T(0, 260, 'shared를 끄고 routed를 하나 더 켜면', { a: 'start', z: 18, b: 800, c: 'mute' })
    + hb(380, 284, 560, 40, 1.808, 1.7, 2.5, NEW, 'shared 1 + routed 7', '1.808') + hb(380, 336, 560, 40, 2.414, 1.7, 2.5, SUB, 'shared 0 + routed 8', '2.414');
  evid({ part: 'p3', sub: 'DeepSeekMoE: 근거', short: 'DeepSeekMoE 근거',
    title: '관행(FFN 크기 expert, top-2)과 같은 파라미터 · 연산에서\nDeepSeekMoE는 **1.5배 큰 GShard와 같은 Pile loss에** 닿습니다',
    body: cardS({ x: 120, y: 352, w: 1180, h: 588, d: .2, head: '같은 corpus · hyper-parameter에서 MoE 구조만 바꾸면' }, sv(60, 84, 1060, 400, g) + src('막대는 1.70에서 시작', 500)),
    nar: [['e', '통제 비교: 같은 corpus · hyper-parameter, 100B token, 총 2.0B · 활성 0.3B. GShard 대 DeepSeekMoE는 Pile loss 1.867 대 <b class="g">1.808</b>, HellaSwag 50.5 대 54.8, TriviaQA 10.2 대 16.6. 파라미터 · 연산이 1.5배인 GShard×1.5도 1.808. shared를 끄고 routed를 하나 더 켜면 1.808 → 2.414'],
      ['l', '16B에서는 너무 작은 expert의 계산 효율 저하를 우려해 더 잘게 쪼개지 않음. 균형 loss 계수를 키우면 성능을 해쳐 0.001로 낮춤.']],
    foot: foot(paper('DeepSeekMoE', 2024, '2401.06066') + ' §4.2 Table 1, §4.5, §5.1.2, §3.3.') });
}
drv({ part: 'p3', sub: 'Fine-grained MoE scaling law: 유도', short: 'granularity 유도', steps: 2,
  title: 'MoE 이득이 규모에서 사라진다는 결론을 G = 1 가정 탓으로 보고\n**expert 크기 G를 넣은 scaling law를** 세웁니다',
  head: 'Chinchilla 꼴 법칙에 expert 쪼갬 정도 G를 넣으면?',
  rows: [[tex(String.raw`G = \frac{d_{ff}}{d_{expert}},\qquad N_{expert} = G \cdot E\qquad(G = 1:\ \text{expert} = \text{FFN 크기})`), 0, 110],
    [tex(String.raw`L(N, D) = c + \frac{a}{N^{\alpha}} + \frac{b}{D^{\beta}}`), 1, 110],
    [tex(String.raw`L(N, D, \class{g}{G}) = c + \Big(\frac{g}{\class{g}{G}^{\gamma}} + a\Big)\frac{1}{N^{\alpha}} + \frac{b}{D^{\beta}}`), 2, 120]],
  z: 26, top: 90, cues: [],
  nar: [['p', '앞 연구는 MoE와 dense의 효율 차이가 규모가 커지면 좁아지거나(Artetxe 2022) dense가 앞선다고 했음(Clark 2022). 원문은 이 결론이 학습 token 수 고정(Clark은 130B)과 <b class="am">expert 크기 = FFN 크기(G = 1)</b>라는 두 암묵 가정에서 나왔다고 봄'],
    ['i', 'G개로 쪼갠 expert를 G개 켜면 활성 파라미터는 그대로인 채 <b class="g">loss가 G의 거듭제곱으로</b> 줄고, token 수까지 compute-optimal로 고르면 MoE 이득은 규모가 커질수록 커짐']],
  foot: foot(paper('Scaling Laws for Fine-Grained Mixture of Experts', 2024, '2402.07871') + ' §4 식 (3), §5.1 식 (4). 적합 계수 γ = 0.58, g = 2.1.') });
{
  const X = (e) => 70 + (e - 18) / 7 * 640, Y = (g) => 340 - Math.log2(g) / 6 * 300;
  let s = axes(70, 40, 640, 300, [[18, '10¹⁸'], [21, '10²¹'], [25, '10²⁵']], [[1, '1'], [8, '8'], [16, '16'], [64, '64']], X, Y, 'compute (FLOPs)', '최적 G');
  s += '<rect x="70" y="' + Y(16).toFixed(1) + '" width="640" height="' + (Y(1) - Y(16)).toFixed(1) + '" style="fill:var(--gs)"/>' + T(700, Y(16) + 22, '실험한 G: 1~16', { a: 'end', z: 16, b: 700, c: 'g' })
    + T(700, Y(1) - 10, 'G = 1: 관행', { a: 'end', z: 16, b: 700, c: 'mute' })
    + dot(X(18.47), Y(8), NEW, 9) + T(X(18.47) + 16, Y(8) + 6, '8 (2.95e18)', { a: 'start', z: 18, b: 800, c: 'g' })
    + '<circle cx="' + X(24.76).toFixed(1) + '" cy="' + Y(64).toFixed(1) + '" r="9" style="fill:none;stroke:' + SUB + ';stroke-width:3"/>' + T(X(24.76) - 16, Y(64) + 6, '64 (5.69e24 이상, 외삽)', { a: 'end', z: 18, b: 800, c: 'amber' });
  evid({ part: 'p3', sub: 'Fine-grained law: 통념과 반례', short: 'granularity 통념',
    title: '통념: expert는 FFN 크기(G = 1)로 둔다\n→ Fine-grained law: **거의 모든 예산에서 G > 1이 낫습니다**',
    body: cardS({ x: 120, y: 352, w: 1180, h: 588, d: .2, head: '원문 Table 2가 예측한 compute-optimal G' }, sv(140, 70, 800, 400, s)
      + src('통념(원문 Abstract): “the common practice of setting the size of experts in MoE to mirror the feed-forward layer is not optimal at almost any computational budget”', 482)),
    nar: [['e', '통제 비교: N과 D를 고정하고 G만 바꾸면 loss가 G의 거듭제곱 꼴로 줄어듦(예: N = 64 × 25M, D = 16B, G = 1~16). 실험 100회 이상, 129M~3.7B, 16B~130B token, E = 64 고정, 적합 RMSE 0.015. 최적 G = 8(2.95e18 FLOPs)과 64(5.69e24 이상)는 Table 2의 예측이고 64는 실험 범위 밖'],
      ['l', 'G가 매우 크면(router 파라미터가 expert 활성 파라미터를 넘으면) 성능이 떨어짐. E = 64로 고정해 E를 식에 넣지 못했고, 비용을 FLOPs로만 모델링해 G를 키울 때 늘어나는 전송 비용이 빠짐']],
    foot: foot(paper('Scaling Laws for Fine-Grained Mixture of Experts', 2024, '2402.07871') + ' §5.1 Figure 3(a), §5.4, Table 2, §7. 그 사이 곡선은 그리지 않음.') });
}

/* ---------- PART 4 load balancing ---------- */
mapSlide(MAPCFG, 'p5', 4, '균형 갈래는 aux loss 대신\n**top-k 선택에 bias**를 더해 부하를 맞춥니다', '균형 지도');
drv({ part: 'p5', sub: 'Loss-Free Balancing: 유도', short: 'Loss-Free 유도', steps: 3,
  title: 'aux loss는 α를 줄이면 붕괴하고 키우면 성능이 떨어져\nLoss-Free는 **gradient 없는 bias를 top-k 선택에만** 더합니다',
  head: 'aux loss의 gradient 간섭 없이 부하를 맞추려면?',
  rows: [[tex(String.raw`g_{i,t} = \begin{cases} s_{i,t}, & s_{i,t} \in \mathrm{TopK}(\{s_{j,t}\}, K) \\ 0, & \text{otherwise} \end{cases}\quad + L_{aux}`), 0, 120],
    [tex(String.raw`g_{i,t} = \begin{cases} s_{i,t}, & s_{i,t} + \class{g}{b_i} \in \mathrm{TopK}(\{s_{j,t} + b_j\}, K) \\ 0, & \text{otherwise} \end{cases}`), 1, 120],
    [tex(String.raw`e_i = \bar c - c_i,\qquad b_i \leftarrow b_i + \class{g}{u}\cdot \mathrm{sign}(e_i),\quad u = 0.001`), 2, 100]],
  z: 26, top: 84, fig: '<div class="abs" style="left:1120px;top:110px;width:510px">' + cardS({ x: 0, y: 0, w: 510, h: 200, d: .3, cls: 'gl', head: 'b는 고르기에만' }, inner(24, 80, 460, 20, '가중치 g는 원래 점수 s 그대로', 'b5'))
    + cardS({ x: 0, y: 226, w: 510, h: 200, d: .4, head: tex(String.raw`c_i`) + ': 이전 batch 부하' }, inner(24, 80, 460, 20, '과부하면 e < 0이라 b가 내려감', 'b5')) + '</div>', fw: 510, nlw: 740, cues: [],
  nar: [['p', 'GShard · Switch의 aux loss는 language modeling 목적과 충돌하는 <b class="am">interference gradient</b>를 만듦. α를 1e−2에서 0까지 바꾸면 작을 때는 routing collapse(MaxVio 증가), 클 때는 perplexity 악화가 나타나 균형과 성능 사이 dilemma가 됨'],
    ['i', 'bias ' + tex(String.raw`b_i`) + '를 top-K 선택에만 더하고 출력 가중치에는 넣지 않으면 <b class="g">b는 loss gradient를 만들지 않고</b> 보낼 expert만 바꿈. b는 직전 batch 부하로 갱신해 미래 token 정보가 새지 않음']],
  foot: foot(paper('Auxiliary-Loss-Free Load Balancing Strategy for Mixture-of-Experts', 2024, '2408.15664') + ' 식 (3), Algorithm 1. ' + tex(String.raw`\bar c`) + ': expert 평균 부하.') });
{
  const s0 = SP[4], b = [-.2, 0, 0, .1, 0, 0, 0, 0], sb = s0.map((v, i) => v + b[i]);
  const lt = (y, t, c, z) => T(24, y, t, { a: 'start', z: z || 18, b: z ? 800 : 600, c: c || 'mute' });
  const hdr = [0, 1, 2, 3, 4, 5, 6, 7].map((j) => T(192 + j * 64, 22, 'E' + (j + 1), { z: 15, b: 700, c: 'mute' })).join('');
  const row = (y, lab, vals, sel, c, lc) => T(24, y + 30, lab, { a: 'start', z: 19, b: 800, c: lc || 'ink' })
    + vals.map((v, j) => cell(160 + j * 64, y, 64, 46, Math.abs(v) * 1.8, v.toFixed(2), c, sel.indexOf(j) >= 0 ? 'var(--ink)' : null)).join('');
  const B2 = hdr + row(36, '점수 s', s0, [0, 6], 'var(--mute)') + T(690, 66, '→ E1 · E7', { a: 'start', z: 19, b: 800 })
    + B(160, 150, 420, 54, SUB, 'var(--soft)', 8) + T(370, 184, 'aux loss  α · E · Σ f · P', { z: 20, b: 800, c: 'amber' }) + AR(300, 150, 300, 86, SUB, 3) + T(314, 126, 'gradient가 router로', { a: 'start', z: 17, b: 700, c: 'amber' })
    + lt(260, 'language modeling 목적과 충돌하는 gradient가 섞임', 'ink', 20) + lt(292, 'α가 작으면 부하가 쏠리고, 크면 perplexity가 나빠짐');
  const A2 = hdr + row(36, '점수 s', s0, [], 'var(--mute)') + row(92, '+ bias b', b, [], NEW, 'g') + row(148, 's + b', sb, [3, 6], 'var(--mute)') + T(690, 178, '→ E7 · E4', { a: 'start', z: 19, b: 800, c: 'g' })
    + lt(260, '가중치 g는 s 그대로: g₇ = 0.25, g₄ = 0.09', 'ink', 20) + lt(292, 'b ← b + u · sign(c̄ − c): 직전 batch 부하로 갱신, gradient 없음');
  principle({ part: 'p5', sub: 'Loss-Free: 선택과 가중치', short: 'Loss-Free 그림',
    title: 'aux loss는 gradient로 router를 당기고\nLoss-Free는 **고르기에만 bias를** 더합니다', metric: 'MaxVio_global (작을수록 균형)',
    B: { h: 'aux loss: gradient로 부하를 맞춤', fig: B2, v: .72, t: '0.72' }, A: { h: 'Loss-Free: 선택에만 bias', fig: A2, v: .04, t: '0.04' },
    keep: '출력 가중치는 원래 점수 s 그대로입니다. b는 고르는 expert만 바꾸고 loss gradient를 만들지 않습니다',
    foot: foot('"the" token의 예시 점수와 예시 bias. Loss-Free 식 (3)은 선택된 점수를 정규화하지 않음(정규화는 V3 식 (13)). 막대는 원문 §4.2 Table 2의 1B · 100B token(aux loss α = 0.001 대 Loss-Free)이고 0에서 시작.') });
}
{
  const G2 = [['1B · 100B token', 9.56, 9.50, .72, .04], ['3B · 200B token', 7.97, 7.92, .52, .04]];
  const g = T(0, 20, 'MaxVio_global (작을수록 균형) · 괄호는 validation perplexity', { a: 'start', z: 18, b: 800, c: 'mute' }) + G2.map((r, i) => { const y = 50 + i * 170;
    return T(0, y + 18, r[0], { a: 'start', z: 19, b: 800 }) + hb(260, y + 34, 640, 40, r[3], 0, .8, SUB, 'aux loss', r[3].toFixed(2) + ' (' + r[1].toFixed(2) + ')') + hb(260, y + 84, 640, 40, r[4], 0, .8, NEW, 'Loss-Free', r[4].toFixed(2) + ' (' + r[2].toFixed(2) + ')'); }).join('');
  evid({ part: 'p5', sub: 'Loss-Free: 통념과 근거', short: 'Loss-Free 근거',
    title: '통념: 부하 균형과 성능은 trade-off다\n→ Loss-Free: **1B · 3B에서 perplexity와 MaxVio가 함께** 좋아집니다',
    body: cardS({ x: 120, y: 352, w: 1180, h: 588, d: .2, head: '같은 DeepSeekMoE 구조에서 균형 방식만 바꾸면' }, sv(60, 84, 1060, 380, g)
      + src('통념(원문 §1): “existing MoE methods always need to consider the trade-off between load balance and model performance”. 막대는 0에서 시작', 470)),
    nar: [['e', '통제 비교: DeepSeekMoE 구조(sigmoid gate, routed 64 중 6, shared 2), 1B는 100B token, 3B는 200B token, baseline은 aux loss α = 0.001. validation perplexity / MaxVio_global: 1B 9.56 / 0.72 → <b class="g">9.50 / 0.04</b>, 3B 7.97 / 0.52 → <b class="g">7.92 / 0.04</b>. 결론 절은 3B를 300B token으로 적어 §4.1과 어긋남'],
      ['l', '고정 step u의 민감도: u = 0.0001이면 초기 수렴이 느리고 0.01이면 후반 bias가 흔들림. softmax gate에서는 sign 갱신을 그대로 못 씀. 규모는 최대 3B. 후속 Quantile Balancing과 Kimi K3가 이 고정 step을 문제로 받음']],
    foot: foot(paper('Auxiliary-Loss-Free Load Balancing', 2024, '2408.15664') + ' §4.1, §4.2 Table 2, §4.3 Figure 4, 부록 C.2.') });
}
drv({ part: 'p5', sub: 'DeepSeek-V3: 유도', short: 'V3 유도', steps: 3,
  title: '큰 aux loss가 성능을 해쳐 DeepSeek-V3는\n**Loss-Free bias를 쓰고 sequence aux만 작게** 남깁니다',
  head: 'Loss-Free bias를 256 expert 프런티어 모델에 넣으면?',
  rows: [[tex(String.raw`s_{i,t} = \class{g}{\mathrm{Sigmoid}}(\class{dl_1_d}{u_t^\top} \class{dl_d_1}{e_i}),\qquad g_{i,t} = \frac{g'_{i,t}}{\sum_j g'_{j,t}},\ \ g' = s\ \text{if}\ s + b \in \mathrm{TopK}`), 0, 110],
    [tex(String.raw`L_{Bal} = \class{g}{\alpha} \sum_{i=1}^{N_r} f_i P_i\qquad(\text{한 sequence 안},\ \alpha = 0.0001)`), 1, 100],
    [tex(String.raw`\gamma = 0.001\ (\text{처음 } 14.3\text{T token}) \to 0\ (\text{마지막 } 500\text{B})`), 2, 100],
    [tex(String.raw`\text{token당 node} \le M = 4\qquad(\text{V2의 device-limited routing을 이음})`), 3, 110]],
  z: 25, top: 84, fig: '<div class="abs" style="left:1200px;top:110px;width:430px">' + cardS({ x: 0, y: 0, w: 430, h: 200, d: .3, head: '구성' }, inner(24, 80, 380, 20, '(256, 8, shared 1, 폭 2048), 앞 3층 dense', 'b5'))
    + cardS({ x: 0, y: 226, w: 430, h: 200, d: .4, cls: 'gl', head: 'token drop 없음' }, inner(24, 80, 380, 20, '학습은 균형 유지로, 추론은 redundant expert 배치로', 'b5')) + '</div>', fw: 430, cues: [],
  nar: [['p', '통상 해법인 aux loss에 대해 “too large an auxiliary loss will impair the model performance”라 쓰고 Loss-Free를 근거로 듦. V2 대비 변경 이유도 균형을 맞추려다 생긴 <b class="am">성능 저하를 줄이는 것</b>. 새 수치는 없음'],
    ['i', 'aux-free는 batch 단위로 균형을 맞추고 sequence마다 도메인 안 균형을 강제하지 않으므로 <b class="g">expert가 도메인별로 더 특화</b>됨. 같은 batch 단위 균형이면 aux loss도 같은 성능을 냄']],
  foot: foot(paper('DeepSeek-V3 Technical Report', 2024, '2412.19437') + ' §2.1.2 식 (12)~(20), §4.5.3. ' + tex(String.raw`N_r = 256,\ K_r = 8`) + '. 전체 671B, 활성 37B.') });
{
  const NS = [1.31, .62, 1.12, .88, .45, 1.20, .71, .97], PICK = [0, 2, 5, 7], EX = { 0: [4, 17, 25], 2: [9, 30], 5: [2, 21], 7: [14] };
  let s = '', s1 = '', s2 = '';
  const ce = (x, j, f) => '<rect x="' + (x + 10 + (j % 8) * 19) + '" y="' + (52 + Math.floor(j / 8) * 40) + '" width="15" height="34" rx="2" style="fill:' + f + '"/>';
  for (let n = 0; n < 8; n++) { const x = n * 188; s += B(x, 40, 172, 172, 'var(--soft2)', 'var(--card)', 8) + T(x + 86, 28, 'node ' + (n + 1), { z: 18, b: 800, c: 'mute' });
    for (let j = 0; j < 32; j++) s += ce(x, j, 'var(--soft)');
    const p = PICK.indexOf(n) >= 0;
    s1 += T(x + 86, 250, NS[n].toFixed(2), { z: 22, b: 800, c: p ? 'g' : 'mute' }) + (p ? B(x - 4, 36, 180, 180, NEW, 'none', 10) : '');
    (EX[n] || []).forEach((j) => { s2 += ce(x, j, 'var(--ink);fill-opacity:.85'); }); }
  s1 += T(0, 304, '① node 점수 = 그 node 상위 2개 점수 합 → 상위 4개 node만 남김', { a: 'start', z: 20, b: 800, c: 'g' });
  s2 += T(0, 346, '② 남은 4 node(128 expert) 안에서 s + b 상위 8개', { a: 'start', z: 20, b: 800 });
  slides.push({ part: 'p5', sub: 'DeepSeek-V3: node-limited top-k', short: 'V3 그림', steps: 2,
    title: 'V3는 node 8개 중 4개를 먼저 고르고\n**그 안에서 expert 8개를** 고릅니다',
    cues: [cue('왜', 'dispatch가 닿는 node를 4개로 묶어 node 간 통신을 줄입니다')],
    foot: foot('256 expert를 node 8개에 32개씩 둔 배치(EP64, 8 node). node 점수와 선택 칸은 예시.'),
    body: cardS({ x: 120, y: 352, w: 1680, h: 588, d: .2, head: 'token 하나가 expert 8개를 고르는 두 단계' }, sv(90, 100, 1500, 370, s + Gs(1, s1) + Gs(2, s2))) });
}
{
  const R3 = [['Small MoE Pile BPB', .727, .724, .6, .75, 3], ['Large MoE Pile BPB', .656, .652, .6, .75, 3], ['Large MoE MMLU', 68.3, 67.2, 0, 80, 1]];
  const g = R3.map((r, i) => { const y = i * 130; return T(0, y + 18, r[0] + (r[5] === 3 ? ' (작을수록 좋음)' : ''), { a: 'start', z: 18, b: 800, c: 'mute' })
    + hb(200, y + 30, 720, 34, r[1], r[3], r[4], SUB, 'aux loss', r[1].toFixed(r[5])) + hb(200, y + 70, 720, 34, r[2], r[3], r[4], i === 2 ? 'var(--soft2)' : NEW, 'aux-free', r[2].toFixed(r[5])); }).join('');
  evid({ part: 'p5', sub: 'DeepSeek-V3: 근거', short: 'V3 근거',
    title: '같은 데이터 · 구조에서 aux loss를 aux-free로 바꾸면\n**Small · Large MoE 모두 Pile BPB가** 내려갑니다',
    body: cardS({ x: 120, y: 352, w: 1180, h: 588, d: .2, head: 'aux loss를 모두 빼고 aux-free bias로 바꾸면' }, sv(60, 84, 1060, 380, g) + src('BPB 막대는 0.60, MMLU 막대는 0에서 시작', 486)),
    nar: [['e', '통제 비교(Table 5): Small MoE(15.7B 중 2.4B, 1.33T token) Pile BPB 0.727 → <b class="g">0.724</b>, GSM8K 27.1 → 29.6. Large MoE(228.7B 중 20.9B, 578B token) BPB 0.656 → <b class="g">0.652</b>, HumanEval 40.2 → 46.3, MMLU 68.3 → 67.2. sequence aux가 없는 비교라 V3 조합 자체의 검증은 아님'],
      ['l', 'batch 단위 균형은 일부 sequence · 작은 batch 안 불균형과 추론 시 도메인 이동에 약해 큰 EP · DP micro-batch와 redundant expert 배치로 대응. γ는 고정 hyper-parameter라 마지막 500B token에서 0으로 끔']],
    foot: foot(paper('DeepSeek-V3 Technical Report', 2024, '2412.19437') + ' §4.5.2 Table 5, §4.5.3, §3.4.') });
}
drv({ part: 'p5', sub: 'Quantile Balancing: 유도', short: 'QB 유도', steps: 3,
  title: '고정 γ는 점수 함수에 묶이고 큰 n에서 일부 층이 무너져\nQB는 **배정 LP의 dual에서 bias를 분위수로 바로** 읽습니다',
  head: 'expert마다 목표 부하 q = mk/n을 한 번에 맞추는 bias는?',
  rows: [[tex(String.raw`b_j \leftarrow b_j + \gamma\cdot \mathrm{sign}(\bar c - c_j)\qquad(\text{Loss-Free: 한 step에 } \pm\gamma)`), 0, 100],
    [tex(String.raw`\class{g}{\alpha_i} = s_i + b\ \text{의 } (k{+}1)\text{번째 값},\qquad \sum_{i=1}^{m} \mathbf{1}\big[s_{i,j} + \hat b_j > \alpha_i\big] = q`), 1, 110],
    [tex(String.raw`\hat b_j = -\,\mathrm{quantile}_{\class{g}{1 - k/n}}\big(s_{:,j} - \alpha\big)`), 2, 100],
    [tex(String.raw`b = \hat b - \mathrm{mean}(\hat b)\,\mathbf{1}\qquad(\text{K3: 다음 step부터 적용})`), 3, 100]],
  z: 26, top: 84, fig: '<div class="abs" style="left:1180px;top:110px;width:450px">' + cardS({ x: 0, y: 0, w: 450, h: 200, d: .3, head: tex(String.raw`r_{ij} = \alpha_i - s_{ij}`) }, inner(24, 80, 400, 20, 'expert j를 token i의 top-k 경계에 정확히 올리는 bias(K3 부록 D)', 'b5'))
    + cardS({ x: 0, y: 226, w: 450, h: 200, d: .4, cls: 'gl', head: '전역 분위수 근사' }, inner(24, 80, 400, 20, 'K3: expert별 histogram bin 수를 all-reduce. 블로그: 소배치별 β 평균', 'b5')) + '</div>', fw: 450, cues: [],
  nar: [['p', 'Loss-Free는 b의 학습률 γ를 조정해야 함. 권장값 10⁻³은 sigmoid 점수에 묶여 활성화 함수를 바꾸면 다시 맞춰야 하고, 첫 MoE 층처럼 점수 분포가 기형인 층이나 n이 큰 경우 <b class="am">고정 γ로 균형이 안 맞음</b>. Kimi K3도 약 10³ expert는 기존 bias 갱신이 잘 듣는 범위를 넘는다고 씀(수치 없음)'],
    ['i', 'token마다 k개, expert마다 정확히 mk/n개를 받는 배정을 LP로 놓으면 dual 변수의 좌표 최소화가 정확한 (1 − k/n) 분위수로 닫힘. sign 갱신은 같은 dual의 SignSGD 한 step이고 QB는 그 최솟값으로 바로 가므로 <b class="g">학습률 같은 hyper-parameter가 없음</b>']],
  foot: foot('Su Jianlin, 2026-02-22, ' + ref('블로그 MoE 연재 6편', 'https://spaces.ac.cn/archives/11619') + '(spaces.ac.cn/archives/11619): α와 분위수 갱신. ' + paper('Kimi K3: Open Frontier Intelligence', 2026, '2607.24653') + ' 식 (14) · 부록 D: mean 빼기와 histogram. m: batch token 수, n: expert 수.') });
{
  const S8 = [[.68, .34, .11, .11], [.99, .24, .97, .35], [.95, .40, .54, .82], [.94, .75, .19, .44], [.67, .96, .42, .32], [.17, .77, .66, .03], [.37, .70, .17, .65], [.56, .15, .80, .23]];
  const AL = [.34, .97, .82, .75, .67, .66, .65, .56], OLD = [0, 0, 0, 0, 1, 1, 1, 2], NEWR = [0, 2, 3, 0, 1, 1, 3, 2], BH = [-.13, -.05, 0, .23];
  const Mg = S8.map((r, i) => r.map((v) => v - AL[i])), cw = 120, ch = 44, x0 = 120, y0 = 50;
  let s = [0, 1, 2, 3].map((j) => T(x0 + j * cw + cw / 2, y0 - 14, 'E' + (j + 1), { z: 17, b: 800, c: 'mute' })).join('') + T(x0 + 4 * cw + 30, y0 - 14, '현재 선택', { a: 'start', z: 16, b: 700, c: 'mute' });
  Mg.forEach((r, i) => { s += T(x0 - 14, y0 + i * ch + 29, 't' + (i + 1), { a: 'end', z: 17, b: 800 });
    r.forEach((v, j) => { s += cell(x0 + j * cw, y0 + i * ch, cw, ch, v >= 0 ? .2 + v : .05, (v >= 0 ? '+' : '') + v.toFixed(2), 'var(--mute)', OLD[i] === j ? 'var(--ink)' : null); });
    s += T(x0 + 4 * cw + 30, y0 + i * ch + 29, 'E' + (OLD[i] + 1), { a: 'start', z: 17, b: 800 }); });
  s += T(x0, y0 + 8 * ch + 34, '부하 (4, 3, 1, 0)', { a: 'start', z: 20, b: 800, c: 'amber' });
  let s1 = ''; BH.forEach((bh, j) => { const th = -bh;
    s1 += ML(x0 + j * cw + cw / 2, y0 + 8 * ch + 70, [tex(String.raw`\hat b`), ' = ' + (bh > 0 ? '+' : '') + bh.toFixed(2)], { z: 17, b: 800, c: 'g' });
    Mg.forEach((r, i) => { if (Math.round(r[j] * 100) > Math.round(th * 100)) s1 += '<rect x="' + (x0 + j * cw + 3) + '" y="' + (y0 + i * ch + 3) + '" width="' + (cw - 8) + '" height="' + (ch - 8) + '" rx="3" style="fill:none;stroke:' + NEW + ';stroke-width:3.5"/>'; }); });
  s1 += T(x0 + 4 * cw + 30, y0 + 8 * ch + 70, '열마다 3번째 큰 margin이 문턱', { a: 'start', z: 17, b: 700, c: 'g' });
  let s2 = T(x0 + 4 * cw + 150, y0 - 14, '새 선택', { a: 'start', z: 16, b: 700, c: 'g' }) + NEWR.map((j, i) => T(x0 + 4 * cw + 150, y0 + i * ch + 29, 'E' + (j + 1), { a: 'start', z: 17, b: 800, c: 'g' })).join('')
    + T(x0 + 4 * cw + 150, y0 + 8 * ch + 34, '부하 (2, 2, 2, 2)', { a: 'start', z: 20, b: 800, c: 'g' });
  slides.push({ part: 'p5', sub: 'QB: 8 token × 4 expert', short: 'QB 그림', steps: 2,
    title: '열마다 margin 3번째 값을 문턱으로 잡으면\n**예시 부하 (4, 3, 1, 0)이 한 번에 (2, 2, 2, 2)로** 갑니다',
    cues: [],
    foot: foot('예시 점수, m = 8, n = 4, k = 1, q = 2. 칸 값은 margin ' + tex(String.raw`s_{i,j} - \alpha_i`) + '(α: 각 행 2번째 큰 점수). 문턱은 (q+1)번째 큰 margin, ' + tex(String.raw`\hat b_j = -\text{문턱}`) + '. 새 선택은 ' + tex(String.raw`\arg\max_j (s_{i,j} + b_j)`) + '.'),
    body: cardS({ x: 120, y: 352, w: 1680, h: 588, d: .2, head: '예시: 현재 margin에서 expert별 bias를 분위수로 읽으면?' }, sv(220, 80, 1300, 500, s + Gs(1, s1) + Gs(2, s2))) });
}
{
  /* 블로그의 첫 MoE 층 MaxVio 비교 그림의 평활 곡선을 눈으로 읽은 값(step 천 단위) */
  const LFb = [[0, .2], [1, .25], [2, .6], [3, 1.1], [4, 1.65], [5, 1.7], [6, 1.95], [7, 1.75], [8, 1.65], [9, 1.5], [10, 1.45], [11, 1.45], [12, 1.35], [13, 1.3], [14, 1.15], [15, 1.0], [16.4, 1.0]];
  const QBb = [[0, .2], [1, .25], [2, .5], [3, .55], [5, .6], [7, .65], [9, .68], [11, .68], [13, .7], [16.4, .7]];
  const X = (t) => 60 + t / 16.4 * 480, Y = (v) => 330 - v / 2.2 * 290;
  let a = axes(60, 40, 480, 290, [[0, '0'], [5, '5k'], [10, '10k'], [15, '15k']], [[0, '0'], [1, '1'], [2, '2']], X, Y, '학습 step', '첫 MoE 층 MaxVio');
  a += poly(LFb.map((p) => [X(p[0]), Y(p[1])]), SUB, 4) + poly(QBb.map((p) => [X(p[0]), Y(p[1])]), NEW, 4.5)
    + T(X(6), Y(1.95) - 12, 'Loss-Free 약 2', { z: 16, b: 800, c: 'amber' }) + T(X(16.4), Y(1.0) - 12, '약 1', { a: 'end', z: 16, b: 800, c: 'amber' }) + T(X(16.4), Y(.7) + 26, 'QB 0.6~0.7', { a: 'end', z: 16, b: 800, c: 'g' });
  const SG = [1.44, 1.0, .65, .4, .19, .05, .44, .05, .45, .03], QB = [1.44, .63, .16, .12, .09, .13, .12, .08, .04, .01];
  const X2 = (t) => 50 + t / 9 * 420, Y2 = (v) => 330 - v / 1.5 * 290;
  let b = axes(50, 40, 420, 290, [[0, '0'], [3, '3'], [6, '6'], [9, '9']], [[0, '0'], [.5, '0.5'], [1, '1.0'], [1.5, '1.5']], X2, Y2, '학습 step', 'MaxVio');
  b += poly(SG.map((v, t) => [X2(t), Y2(v)]), SUB, 4) + poly(QB.map((v, t) => [X2(t), Y2(v)]), NEW, 4.5)
    + T(X2(4.5), Y2(.66), 'sign 갱신: 진동', { a: 'start', z: 16, b: 800, c: 'amber' }) + T(X2(3) + 6, Y2(.12) - 14, 'QB', { a: 'start', z: 16, b: 800, c: 'g' });
  evid({ part: 'p5', sub: 'Quantile Balancing: 근거', short: 'QB 근거',
    title: '조건이 적히지 않은 블로그 그림에서 QB는 첫 MoE 층\n**MaxVio를 Loss-Free(끝에서 약 1)보다 낮은 0.7 안팎에** 둡니다',
    body: cardS({ x: 120, y: 352, w: 1180, h: 588, d: .2, head: '부하 불균형 MaxVio: 원문 그림과 예시 시뮬레이션' },
      T0(40, 86, '원문 근거: 블로그 그림 판독 (조건 미기재)', 'g') + sv(10, 120, 560, 390, a)
      + T0(620, 86, '예시 시뮬레이션 (Loss-Free 장과 같은 설정)', 'm') + sv(610, 120, 520, 390, b)),
    nar: [['e', '<b class="am">통제 비교 조건 미기재</b>. 근거는 블로그 그림 한 장(첫 MoE 층 MaxVio, 약 16k step): Loss-Free는 6k step 무렵 약 2까지 올랐다 끝에서 약 1, QB는 0.6~0.7 안팎(그림 판독). 모델 크기 · token · n · k · γ와 loss 비교는 없음. Kimi K3의 “within a few update steps”도 데이터가 없음'],
      ['l', '전역 batch가 수백만 token이라 정확한 분위수가 어려워 소배치 평균(블로그)이나 histogram(K3)으로 근사. 블로그는 SignSGD로 이미 균형이 맞는 층에서는 이득이 없다고 스스로 한정. mk/n이 정수라고 가정']],
    foot: foot('왼쪽: Su Jianlin ' + ref('블로그', 'https://spaces.ac.cn/archives/11619') + '(2026-02-22) 그림의 평활 곡선을 읽은 값. 오른쪽: 예시 시뮬레이션(expert 4개, k = 1, step마다 2048 token, sign 갱신 u = 0.1)이며 원문 근거가 아님.') });
}

/* ---------- PART 5 routing 변형 · latent ---------- */
mapSlide(MAPCFG, 'p6', 5, 'routing · 폭 갈래는 **router와 dispatch 폭**을 바꾸고\nKimi K3가 그 경로를 안정화했습니다', 'routing 지도');
drv({ part: 'p6', sub: 'Hash Layers: 유도', short: 'Hash 유도', steps: 2,
  title: '학습 router는 균형 항이 필요하고 소속이 계속 바뀌어\nHash Layers는 **token ID 해시로 expert를 고정**합니다',
  head: 'hidden에 의존하는 router를 입력 token ID의 고정 함수로 바꾸면?',
  rows: [[tex(String.raw`\text{expert}(t) = \arg\max_i\, (\class{dl_1_d}{h_t} \class{dl_d_E}{W_g})_i\qquad(\text{Switch: } k = 1,\ \text{hidden 의존})`), 0, 100],
    [tex(String.raw`\text{expert}(t) = \class{g}{\mathrm{hash}}(x_t)\qquad(x_t:\ \text{입력 token ID, 학습 파라미터 없음})`), 1, 100],
    [tex(String.raw`\text{Random: 무작위 고정},\quad \text{Balanced: 빈도순으로 가장 빈 bucket에 greedy}`), 2, 100]],
  z: 26, top: 90, fig: '<div class="abs" style="left:1200px;top:110px;width:430px">' + cardS({ x: 0, y: 0, w: 430, h: 200, d: .3, cls: 'gl', head: '해시 표 만들기' }, inner(24, 80, 380, 20, 'Balanced만 학습 데이터 빈도로 bucket을 고르고 Random은 무작위', 'b5'))
    + cardS({ x: 0, y: 226, w: 430, h: 200, d: .4, head: '주소가 미리 정해짐' }, inner(24, 80, 380, 20, 'token만 보면 expert를 알 수 있음', 'b5')) + '</div>', fw: 430, cues: [],
  nar: [['p', 'Switch는 균형 항이 없으면 부하가 쏠리거나 퇴화하고 BASE는 이를 linear assignment로 풂. router를 expert와 함께 최적화하면 <b class="am">expert가 맡는 token이 학습 중 계속 바뀌어</b> 사상을 배우기 어려움. Switch 1x64(Reddit)는 균형 계수 0이면 valid PPL 24.80으로 dense 24.90과 거의 같음'],
    ['i', '자연어에서는 <b class="g">현재 입력 token 자체가 routing에 충분한 정보</b>이고(n-gram 귀납 편향), expert가 많으면 많은 배정이 통하므로 router를 배울 필요가 줄어듦. 고정 사상이라 학습 중 소속이 바뀌지 않음']],
  foot: foot(paper('Hash Layers For Large Sparse Models', 2021, '2106.04426') + ' §1, §3 식 (4), §3.1, Appendix A Table 9.') });
{
  const TK = [['the', 40], ['of', 22], ['and', 15], ['to', 12], ['a', 10], ['in', 8], ['is', 6], ['cat', 3]], RA = [1, 1, 3, 0, 2, 1, 0, 3], BA = [0, 1, 2, 3, 3, 2, 1, 3];
  const col = (x, asg, lab, c) => { const ld = [0, 0, 0, 0]; let s = T(x + 240, 20, lab, { z: 20, b: 800, c: c === NEW ? 'g' : 'amber' });
    TK.forEach((t, i) => { s += T(x, 62 + i * 38, t[0] + ' (' + t[1] + ')', { a: 'start', z: 17, b: 700 }) + AR(x + 106, 56 + i * 38, x + 150, 56 + i * 38, 'var(--line)', 2) + T(x + 158, 62 + i * 38, 'E' + (asg[i] + 1), { a: 'start', z: 17, b: 800, c: 'mute' }); ld[asg[i]] += t[1]; });
    ld.forEach((v, j) => { const y = 64 + j * 74; s += T(x + 250, y + 26, 'E' + (j + 1), { a: 'start', z: 17, b: 800 }) + '<rect x="' + (x + 290) + '" y="' + y + '" width="' + (v * 3.2) + '" height="38" rx="4" style="fill:' + c + '"/>' + T(x + 300 + Math.max(v, 29) * 3.2, y + 26, String(v), { a: 'start', z: 18, b: 800 }); });
    return s + L(x + 290 + 29 * 3.2, 50, x + 290 + 29 * 3.2, 360, 'stroke:var(--mute);stroke-width:2;stroke-dasharray:6 5') + T(x + 290 + 29 * 3.2, 380, '평균 29', { z: 15, b: 700, c: 'mute' }); };
  slides.push({ part: 'p6', sub: 'Hash: 빈도와 부하', short: 'Hash 그림',
    title: 'Random 해시는 빈도 탓에 한 expert가 70을 받고\n**Balanced도 "the" 하나가 평균 29를 넘깁니다**',
    cues: [],
    foot: foot('예시 token 8종, 괄호는 등장 횟수(합 116, expert 4개 평균 29). Balanced: 빈도 큰 순서로 그때 부하가 가장 작은 expert에 배정. 원문의 실제 부하 분포는 Figure 4.'),
    body: cardS({ x: 120, y: 352, w: 1680, h: 588, d: .2, head: '예시: 같은 token 빈도를 두 방식의 해시 표로 배정하면 expert 부하는?' }, sv(60, 90, 1560, 400, col(0, RA, 'Random hash', SUB) + L(790, 20, 790, 390, 'stroke:var(--line);stroke-width:2') + col(830, BA, 'Balanced assignment', NEW))) });
}
{
  const g = T(0, 20, 'Reddit, 같은 파라미터 · 계산량: valid PPL (작을수록 좋음)', { a: 'start', z: 18, b: 800, c: 'mute' })
    + [['1x64 Switch', 23.65, SUB], ['1x64 Hash (Balanced)', 23.16, NEW], ['1x64 Hash (Random)', 23.22, NEW], ['1x128 Switch', 23.52, SUB], ['1x128 Hash', 22.89, NEW]].map((r, i) => hb(300, 44 + i * 64, 620, 42, r[1], 22.5, 24, r[2], r[0], r[1].toFixed(2))).join('');
  evid({ part: 'p6', sub: 'Hash Layers: 근거', short: 'Hash 근거',
    title: '같은 파라미터 · 계산량에서 학습 없는 해시가\n**Switch보다 valid PPL이 0.42~0.63 낮습니다**',
    body: cardS({ x: 120, y: 352, w: 1180, h: 588, d: .2, head: '7번째 층만 sparse인 11층 decoder에서 router만 바꾸면' }, sv(60, 84, 1060, 380, g)
      + src('막대는 22.5에서 시작. Random은 부하가 고르지 않아도 Balanced와 PPL이 거의 같음', 470)),
    nar: [['e', '통제 비교(같은 파라미터 · 계산량, 7번째 층만 sparse, 100k update). valid PPL Switch / Hash: Reddit 1x64(751M) 23.65 / <b class="g">23.16</b>, 1x128(1.28B) 23.52 / <b class="g">22.89</b>, RoBERTa+cc100en 1x64 27.41 / 26.99. 해시 종류: Balanced 23.16, Random 23.22, Clustered 23.90, Bigram 24.19'],
      ['l', '실험이 4.5B까지. sparse 층이 여럿이고 module이 적으면(5x16) Switch(계수 0.1) 23.00 대 Hash 23.21로 지고, 큰 사전(Wikitext-103)에서도 Switch보다 나쁨. 1층에 두면 가장 나쁨. 저자도 “none of the current approaches are routing particularly well”이라 씀']],
    foot: foot(paper('Hash Layers For Large Sparse Models', 2021, '2106.04426') + ' §5.2, Table 1 · 2 · 3, §5.3.1, §6. 차이: 23.65 − 23.16 = 0.49, 23.52 − 22.89 = 0.63, 27.41 − 26.99 = 0.42.') });
}
drv({ part: 'p6', sub: 'DeepSeek-V4: 유도', short: 'V4 유도', steps: 3,
  title: '원문은 이유를 밝히지 않은 채 DeepSeek-V4에서\n**점수 함수 · node 제한 · 앞 3층 routing을** 바꿉니다',
  head: 'V3 (256, 8, 1, 2048)의 routing에서 세 군데를 바꾸면?',
  rows: [[tex(String.raw`s = \mathrm{Sigmoid}(\class{dl_1_d}{u_t^\top} \class{dl_d_1}{e_i})\ \to\ s = \class{g}{\mathrm{Sqrt}\big(\mathrm{Softplus}(\class{dl_1_d}{u_t^\top} \class{dl_d_1}{e_i})\big)}`), 0, 100],
    [tex(String.raw`\text{token당 node} \le M = 4\ \to\ \class{g}{\text{제약 없음}}\ (\text{효율은 병렬 전략으로})`), 1, 100],
    [tex(String.raw`\text{층 1–3: dense FFN}\ \to\ \class{g}{\text{Hash routing MoE}}\ (\text{token ID로 expert})`), 2, 100],
    [tex(String.raw`\text{V3 } (256, 8, 1, 2048) \to \text{Pro } (384, \class{g}{6}, 1, \class{g}{3072}),\ \text{Flash } (256, \class{g}{6}, 1, 2048)`), 3, 100]],
  z: 26, top: 84, fig: sv(1180, 100, 460, 440, (() => { const X = (v) => 40 + (v + 4) / 12 * 380, Y = (v) => 320 - v * 100;
    return axes(40, 20, 380, 300, [[-4, '−4'], [0, '0'], [4, '4'], [8, '8']], [[0, '0'], [1, '1'], [2, '2'], [3, '3']], X, Y, 'logit', '점수')
      + poly([...Array(121).keys()].map((k) => { const v = -4 + k * .1; return [X(v), Y(sig(v))]; }), 'var(--mute)', 4) + poly([...Array(121).keys()].map((k) => { const v = -4 + k * .1; return [X(v), Y(Math.sqrt(Math.log1p(Math.exp(v))))]; }), NEW, 5)
      + T(X(8), Y(1) + 26, 'Sigmoid ≤ 1', { a: 'end', z: 16, b: 800, c: 'mute' }) + T(X(8), Y(2.83) - 10, 'Sqrt(Softplus): 2.83', { a: 'end', z: 16, b: 800, c: 'g' }); })()), fw: 460, cues: [],
  nar: [['p', '<b class="am">원문에 동기 없음</b>. 세 변경의 이유를 밝히지 않고 MoE 변경을 “only minor adjustments from DeepSeek-V3”라 부르며 V3에서 물려받은 설계 절에 둠. node 제한 제거에는 효율을 지키는 방법(병렬 전략 재설계)만 적음'],
    ['i', '<b class="am">원문에 동기 없음</b>. Sqrt(Softplus) 점수, node 제한 제거, 앞 3층 Hash routing이 왜 되는지 한 문장도 없음']],
  foot: foot(paper('DeepSeek-V4: Towards Highly Efficient Million-Token Context Intelligence', 2026, '2606.19348') + ' §2.1, §4.2. 균형은 V3처럼 aux-free bias(0.001) + sequence loss(0.0001). logit 8에서 ' + tex(String.raw`\sqrt{\ln(1 + e^8)} = 2.83`) + '.') });
{
  const strip = (y, lab, sub, n, kind) => { const cw = 780 / 61; let s = T(0, y + 24, lab, { a: 'start', z: 19, b: 800 }) + T(0, y + 50, sub, { a: 'start', z: 15, b: 600, c: 'mute' });
    for (let i = 0; i < n; i++) { const c = i < 3 ? (kind === 'v3' ? ['var(--soft2)', 1] : [BLUE, .85]) : ['var(--ink)', .55]; s += '<rect x="' + (220 + i * cw).toFixed(1) + '" y="' + y + '" width="' + (cw - 3).toFixed(1) + '" height="56" rx="2" style="fill:' + c[0] + ';fill-opacity:' + c[1] + '"/>'; }
    return s + T(220 + n * cw + 12, y + 36, n + '층', { a: 'start', z: 18, b: 800 }); };
  const s = strip(20, 'DeepSeek-V3', '앞 3층 dense FFN', 61, 'v3') + strip(120, 'DeepSeek-V4-Pro', '앞 3층 Hash MoE', 61) + strip(220, 'DeepSeek-V4-Flash', '앞 3층 Hash MoE', 43)
    + B(220, 320, 26, 22, 'var(--soft2)', 'var(--soft2)', 4) + T(256, 338, 'dense FFN', { a: 'start', z: 18, b: 600 }) + B(420, 320, 26, 22, BLUE, BLUE, 4) + T(456, 338, 'Hash routing MoE', { a: 'start', z: 18, b: 600, c: 'blue' }) + '<rect x="680" y="320" width="26" height="22" rx="4" style="fill:var(--ink);fill-opacity:.55"/>' + T(716, 338, '학습 router MoE', { a: 'start', z: 18, b: 600 });
  evid({ part: 'p6', sub: 'DeepSeek-V4: 층별 routing과 근거', short: 'V4 근거',
    title: '통제 비교 없이 V4-Flash-Base는 활성 13B로\n**활성 37B인 V3.2-Base를 MMLU-Pro에서** 앞섭니다',
    body: cardS({ x: 120, y: 352, w: 1180, h: 588, d: .2, head: '층 깊이를 따라 어떤 FFN · routing을 쓰나? (왼쪽이 층 1)' }, sv(60, 100, 1060, 360, s)
      + src('Hash 층의 expert 수와 k는 원문에 적혀 있지 않음', 470)),
    nar: [['e', '<b class="am">통제 비교 없음</b>. 세 변경 각각의 on/off 비교가 없음. headline: V4-Flash-Base(활성 13B / 총 284B, 32T token)가 V3.2-Base(37B / 671B)를 MMLU 88.7 대 87.8, MMLU-Pro 68.3 대 65.5로 앞서지만, 원문은 이 이득을 구조 · 데이터 · 학습 개선 전체에 돌림'],
      ['l', '위험을 줄이려 검증된 구성요소를 많이 남겨 구조가 복잡해졌다고 씀. routing이 MoE 층 outlier와 loss spike를 키워 Anticipatory Routing과 SwiGLU clamping을 썼지만 원리는 “insufficiently understood”. 향후 방향으로 더 많은 sparse embedding module(Engram)을 듦']],
    foot: foot(paper('DeepSeek-V4', 2026, '2606.19348') + ' §4.2.1 · §4.2.2, §4.3.2 Table 1, §4.2.3, §6.') });
}
drv({ part: 'p6', sub: 'LatentMoE: 유도', short: 'LatentMoE 유도', steps: 3,
  title: '저지연 serving은 weight load · 통신에 묶여 LatentMoE는\n**routed 경로만 폭 ℓ로 줄이고 E · k를 α배** 늘립니다',
  head: 'dispatch되는 벡터 폭 d를 줄이고 남는 예산을 expert 수에 쓰면?',
  rows: [[tex(String.raw`y = \sum_{i \in \mathrm{TopK}} g_i\, E_i(x),\qquad x \in \mathbb{R}^{d}`), 0, 100],
    [tex(String.raw`y = \class{dl_d_ℓ}{\class{g}{W_\uparrow}} \sum_{i \in \mathrm{TopK}(x)} g_i\, E_i\big(\class{dl_ℓ_d}{\class{g}{W_\downarrow}} \class{dl_d_1}{x}\big),\quad \ell < d`), 1, 110],
    [tex(String.raw`\alpha = d/\ell:\qquad E' = \class{g}{\alpha} E,\quad k' = \class{g}{\alpha} k`), 2, 100],
    [tex(String.raw`\text{dispatch} \propto T\, k'\, \ell = T\,(\alpha k)(d/\alpha) = \underbrace{T\,k\,d}_{\text{그대로}}`), 3, 130]],
  z: 26, top: 84, fig: '<div class="abs" style="left:1200px;top:110px;width:430px">' + cardS({ x: 0, y: 0, w: 430, h: 200, d: .3, head: 'router는 원래 폭' }, inner(24, 80, 380, 20, '점수는 압축 전 x로 계산. shared expert도 원래 폭', 'b5'))
    + cardS({ x: 0, y: 226, w: 430, h: 200, d: .4, cls: 'gl', head: 'W↓ · W↑ 공유' }, inner(24, 80, 380, 20, '모든 routed expert가 같은 투영 한 쌍을 씀', 'b5')) + '</div>', fw: 430, cues: [],
  nar: [['p', '기존 MoE는 offline throughput 위주로 설계돼 지연 · 대역폭 · 통신 제약을 거의 보지 않음. Qwen3-235B-A22B를 GB200, EP 64로 serving하면 compute-bound에 expert당 token 1,418개가 필요한데 저지연에서는 수백 개라 <b class="am">weight load에 묶이고</b>, throughput 영역에서는 통신이 계산의 약 9배. 출처는 DeepSeekMoE의 한계가 아니라 serving 하드웨어'],
    ['i', '통신(∝ K·d)과 weight load(∝ d·m)를 줄이되 품질을 지키려면 token당 비선형 예산 K·m은 유지해야 하므로 <b class="g">줄일 축은 d뿐</b>. 아낀 비용으로 N과 K를 α = d/ℓ배 늘리면 비용은 그대로이고 조합이 늘어난다는 가설']],
  foot: foot(paper('LatentMoE: Toward Optimal Accuracy per FLOP and Parameter in Mixture of Experts', 2026, '2601.18089') + ' §2.1~§2.3, §3 식 (1) · (2). 원문 기호 N(expert 수) = E, K = k, m: expert 중간 폭.') });
{
  /* 막대 폭은 차원에 비례(7168 = 280px) */
  const lt = (y, t, c, z) => T(24, y, t, { a: 'start', z: z || 18, b: z ? 800 : 600, c: c || 'mute' }), rows8 = (f) => [0, 1, 2, 3, 4, 5, 6, 7].map(f).join('');
  const head3 = (lab, k) => T(24, 36, lab, { a: 'start', z: 19, b: 800 }) + AR(300, 50, 300, 80, 'var(--mute)', 2.5) + T(314, 70, 'top-' + k + ' dispatch', { a: 'start', z: 17, b: 700, c: 'mute' });
  const B3 = head3('token x', 8) + kc(160, 16, 280, 28, 'v') + T(454, 36, 'd = 7168', { a: 'start', z: 18, b: 700, c: 'mute' })
    + rows8((i) => kc(160, 84 + i * 20, 280, 16, 'v')) + T(460, 160, '8 × 7168 = 57,344 원소', { a: 'start', z: 21, b: 800 })
    + lt(270, 'expert 384개, 하나 44.0M', 'ink', 20) + lt(302, '비선형 예산 8 × 2048 = 16,384') + lt(334, '조합 C(384, 8) ≈ 1.1 × 10¹⁶');
  const A3 = head3("token x'", 16) + kc(160, 16, 140, 28, 'a', 'W↓x', 16) + kc(300, 16, 140, 28, 'x') + T(454, 36, 'ℓ = 3584 (W↓로 절반)', { a: 'start', z: 18, b: 700, c: 'g' })
    + rows8((i) => kc(160, 84 + i * 20, 138, 16, 'a') + kc(302, 84 + i * 20, 138, 16, 'a')) + T(460, 160, '16 × 3584 = 57,344 원소', { a: 'start', z: 21, b: 800 }) + T(460, 190, '그대로', { a: 'start', z: 18, b: 700, c: 'g' })
    + lt(270, 'expert 768개, 하나 22.0M', 'ink', 20) + lt(302, '비선형 예산 16 × 2048 = 32,768', 'g') + lt(334, '조합 C(768, 16) ≈ 6.0 × 10³²', 'g');
  principle({ part: 'p6', sub: 'LatentMoE: 데이터 경로와 비용', short: 'LatentMoE 그림',
    title: '폭을 반으로 줄이고 expert를 두 배로 늘리면 통신 · 파라미터는\n그대로이고 **비선형 예산과 조합이** 늘어납니다', metric: '비선형 예산 k · 폭 / token',
    B: { h: '표준 MoE: 폭 d로 expert 8개에 보냄', fig: B3, v: 16384, t: '16,384' }, A: { h: 'LatentMoE α = 2: 폭 ℓ로 16개에 보냄', fig: A3, v: 32768, t: '32,768' },
    keep: 'dispatch 원소 57,344 / token, routed 파라미터 16.9B / 층, 활성 352M이 같습니다. W↓ · W↑ 51.4M / 층이 더해집니다',
    foot: foot('예시 계산(d = 7168, expert 폭 2048). α = 2(ℓ = 3584)는 Kimi K3의 선택이고 LatentMoE 원문 실험은 α = 4. 막대와 칸의 폭은 차원에 비례. expert ' + tex(String.raw`3\cdot d_{in}\cdot 2048`) + '. ' + tex(String.raw`W_\downarrow, W_\uparrow`) + ' ' + tex(String.raw`2 \cdot 7168 \cdot 3584 = 51.4\text{M}`) + '. routed 파라미터 ' + tex(String.raw`384 \cdot 44.0\text{M} = 768 \cdot 22.0\text{M} = 16.9\text{B}`) + ', 활성 ' + tex(String.raw`8 \cdot 44.0\text{M} = 16 \cdot 22.0\text{M} = 352\text{M}`) + '. 막대는 0에서 시작.') });
}
{
  const R3 = [['MMLU-Pro', 29.26, 34.91], ['MMLU', 58.95, 62.23], ['Code', 40.33, 41.50]];
  const g = R3.map((r, i) => { const y = i * 126; return T(0, y + 18, r[0], { a: 'start', z: 18, b: 800, c: 'mute' })
    + hb(200, y + 30, 720, 34, r[1], 0, 70, SUB, 'baseline', r[1].toFixed(2)) + hb(200, y + 70, 720, 34, r[2], 0, 70, NEW, 'LatentMoE', r[2].toFixed(2)); }).join('');
  evid({ part: 'p6', sub: 'LatentMoE: 근거', short: 'LatentMoE 근거',
    title: '활성 · 전체 파라미터를 맞춘 95B MoE에서 α = 4 latent는\n**MMLU-Pro를 29.26에서 34.91로** 올립니다',
    body: cardS({ x: 120, y: 352, w: 1180, h: 588, d: .2, head: '같은 hyper-parameter, 300B token에서 granular MoE와 비교하면' }, sv(60, 84, 1060, 380, g) + src('막대는 0에서 시작. baseline은 95BT-8BA granular MoE(128 expert 중 6개 + shared 2개)', 470)),
    nar: [['e', '통제 비교(같은 hyper-parameter, α = 4, ℓ = 1024, 300B token): baseline(활성 8.47B / 전체 94.4B) 대 LatentMoE(8.44B / 94.8B)는 MMLU-Pro 29.26 → <b class="g">34.91</b>, MMLU 58.95 → 62.23, Code 40.33 → 41.50. Hybrid Mamba-Attention 73B, 1T token에서도 MMLU-Pro 48.30 → 52.87'],
      ['l', '품질은 α ≤ 4에서만 유지되고 expert를 늘리지 않고 압축만 하면 크게 떨어짐. 동시성이 높으면 throughput이 최대 6% 낮음(작은 latent GEMM). 실험은 95B까지. Kimi K3가 크기가 흔들리는 u를 그대로 W↑에 넣는 점을 896 expert의 문제로 받음']],
    foot: foot(paper('LatentMoE', 2026, '2601.18089') + ' §4 Table 2, §4.2 Table 3 · 4, §4.1, §4.3 Table 5.') });
}
drv({ part: 'p6', sub: 'Kimi K3 Stable LatentMoE: 유도', short: 'K3 유도', steps: 3,
  title: 'LatentMoE를 896 expert로 키우면 activation이 폭발해\nKimi K3는 **RMSNorm · SiTU-GLU · QB를** 넣습니다',
  head: 'LatentMoE를 896 expert · k = 16까지 안정적으로 키우려면?',
  rows: [[tex(String.raw`u = \sum_{i \in T_k(x)} p_i\, E^{routed}_i(\class{dl_ℓ_d}{W_\downarrow} \class{dl_d_1}{x}),\qquad y = \sum_{j=1}^{N_s} E^{shared}_j(x) + \class{dl_d_ℓ}{W_\uparrow}\, \class{dl_ℓ_1}{u}`), 0, 110],
    [tex(String.raw`y = \sum_{j=1}^{\class{am}{2}} E^{shared}_j(x) + \class{dl_d_ℓ}{W_\uparrow}\, \class{dl_ℓ_1}{\class{g}{\mathrm{RMSNorm}}(u)}`), 1, 100],
    [tex(String.raw`\mathrm{SiTU\text{-}GLU}(x) = \Big(\class{g}{\beta_1 \tanh\tfrac{W_g x}{\beta_1}} \odot \sigma(W_g x)\Big) \odot \class{g}{\beta_2 \tanh\tfrac{W_u x}{\beta_2}}`), 2, 120],
    [tex(String.raw`\beta_1 = 4,\ \beta_2 = 25\ \Rightarrow\ \|\mathrm{SiTU\text{-}GLU}(x)\|_\infty \le \beta_1\beta_2 = 100,\qquad p_i:\ \text{QB}`), 3, 100]],
  z: 25, top: 84, fig: '<div class="abs" style="left:1230px;top:110px;width:400px">' + cardS({ x: 0, y: 0, w: 400, h: 200, d: .3, head: 'RMSNorm 위치' }, inner(24, 80, 350, 20, '가중합 u 뒤, W↑ 앞', 'b5'))
    + cardS({ x: 0, y: 226, w: 400, h: 200, d: .4, cls: 'gl', head: '구성' }, inner(24, 80, 350, 20, '(896, 16, shared 2, 폭 3072), ℓ = 3584 = d/2', 'b5')) + '</div>', fw: 400, cues: [],
  nar: [['p', 'LatentMoE를 896 routed expert, k = 16으로 키우면 두 failure mode가 커짐. routed 경로가 W↓ · 게이트 FFN · W↑로 거의 네 번 연속 행렬곱을 거쳐 2.8T 규모에서 <b class="am">내부 activation이 폭발</b>하고(원본은 크기가 흔들리는 u를 그대로 W↑에 넣음, SwiGLU는 두 곱 인수가 무계), 약 10³ expert 균형은 고정 γ bias가 듣는 범위를 넘음. 수치는 없음'],
    ['i', 'RMSNorm을 u와 W↑ 사이에 두면 routed 경로가 shared 경로와 합쳐지기 전에 <b class="g">크기 변동에 덜 민감</b>해짐. SiTU-GLU는 βtanh(·/β) soft-cap으로 원점 근처는 SwiGLU와 1차까지 같고 출력은 100으로 묶이며, hard clamp와 달리 경계 밖 gradient가 0이 아님']],
  foot: foot(paper('Kimi K3: Open Frontier Intelligence', 2026, '2607.24653') + ' §2.3 식 (11)~(12), App. B. 전체 2.78T, 활성 104.2B, d = 7168.') });
{
  const X = (v) => 70 + v / 100 * 1000, Y = (v) => 400 - Math.log10(Math.max(v, .1)) / 4 * 360;
  let s = axes(70, 40, 1000, 360, [[0, '0'], [25, '25'], [50, '50'], [75, '75'], [100, '100']], [[1, '1'], [10, '10'], [100, '100'], [1000, '10³'], [10000, '10⁴']], X, Y, '입력 x (두 갈래에 같은 x)', '');
  s += T(70, 26, '출력 f(x), 로그 축', { a: 'start', z: 17, b: 700, c: 'mute' });
  const sw = (x) => x * sig(x) * x, si = (x) => 4 * Math.tanh(x / 4) * sig(x) * 25 * Math.tanh(x / 25);
  const pts = (f) => [...Array(100).keys()].map((k) => { const x = 1 + k; return [X(x), Y(f(x))]; });
  s += L(70, Y(100), 1070, Y(100), 'stroke:' + NEW + ';stroke-width:2;stroke-dasharray:7 5') + T(1070, Y(100) - 10, '상한 100', { a: 'end', z: 17, b: 800, c: 'g' })
    + poly(pts(sw), SUB, 4.5) + poly(pts(si), NEW, 5)
    + [[10, 100, 37.48], [50, 2500, 96.4]].map((p) => dot(X(p[0]), Y(p[1]), SUB) + T(X(p[0]) - 12, Y(p[1]) - 12, p[1].toLocaleString('en-US'), { a: 'end', z: 18, b: 800, c: 'amber' }) + dot(X(p[0]), Y(p[2]), NEW) + T(X(p[0]) + 12, Y(p[2]) + 28, p[2].toFixed(1), { a: 'start', z: 18, b: 800, c: 'g' })).join('')
    + T(X(80), Y(sw(80)) + 40, 'SwiGLU  x·σ(x)·x', { a: 'end', z: 19, b: 800, c: 'amber' }) + T(X(80), Y(si(80)) + 34, 'SiTU-GLU', { z: 19, b: 800, c: 'g' });
  evid({ part: 'p6', sub: 'SiTU-GLU와 Kimi K3 근거', short: 'K3 근거',
    title: 'SiTU-GLU는 출력을 100 아래로 묶고 K3는 통제 비교 없이\n**K2 대비 scaling efficiency 약 2.5배를** 보고합니다',
    body: cardS({ x: 120, y: 352, w: 1180, h: 588, d: .2, head: '입력이 커지면 두 GLU의 출력은?' }, svk(60, 70, 1100, 470, .98, s)),
    nar: [['e', '<b class="am">통제 비교 없음</b>. RMSNorm은 “consistently improves validation loss and downstream benchmarks”라고만 쓰고 수치 · 조건이 없으며 SiTU-GLU 대 SwiGLU ablation도 없음. headline: K2 대비 scaling efficiency 약 2.5배(OOD validation loss scaling 곡선)이고 KDA · AttnRes · Stable LatentMoE · 데이터 · recipe를 합친 효과'],
      ['l', '원문에 한계 절이 없음. expert 수와 활성 수가 늘어 scheduling overhead가 커지고 전용 kernel이 필요. β₁ = 4, β₂ = 25를 고른 근거는 원문에 없음']],
    foot: foot('원문 Figure 4의 입력 설정. ' + tex(String.raw`4\tanh(10/4)\,\sigma(10) \cdot 25\tanh(10/25) = 37.5`) + ', x = 50에서 96.4. ' + paper('Kimi K3', 2026, '2607.24653') + ' §2.3.1, App. B, §3.2 Fig. 7, §5.4.2.') });
}

/* ---------- PART 6 조건부 메모리 ---------- */
mapSlide(MAPCFG, 'p8', 6, '메모리 갈래는 FFN 층 밖에서\n**embedding과 residual에 조회 표**를 붙입니다', '메모리 지도');
drv({ part: 'p8', sub: 'Engram: 유도', short: 'Engram 유도', steps: 3,
  title: '조회 연산이 없어 개체명도 여러 층 계산으로 재구성해\nEngram은 **N-gram 해시로 embedding 표를 조회**합니다',
  head: 'sparse 파라미터 일부를 "골라 실행"에서 "골라 읽기"로 바꾸면?',
  rows: [[tex(String.raw`y = \sum_{i} g_i(h_t)\, E_i(h_t)\qquad(\text{MoE: hidden을 보고 계산을 고름})`), 0, 100],
    [tex(String.raw`e_t = \big\Vert_{n,k}\ E_{n,k}\big[\class{g}{\varphi_{n,k}}(x_{t-n+1:t})\big]\qquad(n\text{-gram} \times \text{해시 head})`), 1, 100],
    [tex(String.raw`\alpha_t = \sigma\Big(\frac{\class{dl_1_d}{\mathrm{RMSNorm}(h_t)^\top} \class{dl_d_1}{\mathrm{RMSNorm}(W^K e_t)}}{\sqrt d}\Big),\quad \tilde v_t = \class{g}{\alpha_t}\, W^V e_t`), 2, 120],
    [tex(String.raw`P_{\mathrm{MoE}} = \rho\, P_{\mathrm{sparse}},\qquad P_{\mathrm{Engram}} = (1 - \rho)\, P_{\mathrm{sparse}}`), 3, 100]],
  z: 25, top: 84, cues: [],
  nar: [['p', 'Transformer에 <b class="am">native knowledge lookup이 없어</b> 개체명 · 상투구 같은 정적 패턴을 계산으로 흉내 낸다는 점을 막힌 지점으로 세움. “Diana, Princess of Wales”는 층 1~6의 attention · FFN을 거쳐야 개체로 확정됨. 출처는 MoE의 한계가 아니라 다른 갈래(언어학, N-gram 모형, 해석 연구)'],
    ['i', '조건부 계산(MoE)과 조건부 메모리(N-gram 조회)는 보완하는 두 sparsity 축. 정적 패턴을 O(1) 조회로 넘기면 <b class="g">앞쪽 층이 재구성 일에서 풀려나 유효 깊이가 늘고</b>, 주소가 token ID만으로 정해져 표를 host 메모리에서 미리 가져올 수 있음']],
  foot: foot(paper('Conditional Memory via Scalable Lookup (Engram)', 2026, '2601.07372') + ' §2.2~§2.4. ' + tex(String.raw`P_{\mathrm{sparse}} = P_{\mathrm{tot}} - P_{\mathrm{act}}`) + '. 융합 뒤 depthwise causal conv + SiLU를 거쳐 residual에 더함.') });
{
  const bx = (x, y, w, h, t1, t2, c) => B(x, y, w, h, c || 'var(--soft2)', c === NEW ? 'var(--gs)' : 'var(--card)', 8) + ML(x + w / 2, y + (t2 ? h / 2 - 2 : h / 2 + 7), [].concat(t1), { z: 18, b: 800, c: c === NEW ? 'g' : 'ink' }) + (t2 ? ML(x + w / 2, y + h / 2 + 22, [].concat(t2), { z: 14, b: 600, c: 'mute' }) : '');
  let s = ['New', 'York', 'City'].map((w, i) => bx(i * 120, 150, 104, 50, w)).join('') + T(170, 130, '입력 token (현재 = City)', { z: 16, b: 700, c: 'mute' })
    + bx(400, 60, 230, 60, '2-gram', 'York City', NEW) + bx(400, 230, 230, 60, '3-gram', 'New York City', NEW) + AR(350, 165, 398, 90) + AR(350, 185, 398, 260)
    + bx(690, 60, 200, 60, '해시 head K개', [tex(String.raw`\varphi_{2,1} \dots \varphi_{2,K}`)]) + bx(690, 230, 200, 60, '해시 head K개', [tex(String.raw`\varphi_{3,1} \dots \varphi_{3,K}`)]) + AR(630, 90, 688, 90) + AR(630, 260, 688, 260);
  for (let r = 0; r < 2; r++) for (let k = 0; k < 6; k++) s += '<rect x="' + (950 + k * 24) + '" y="' + (50 + r * 170) + '" width="20" height="80" rx="3" style="fill:' + (k === 2 || k === 4 ? NEW : 'var(--soft)') + ';stroke:var(--soft2);stroke-width:1"/>';
  s += ML(1020, 160, ['표 ', tex(String.raw`E_{2,k}`)], { z: 15, b: 700, c: 'mute' }) + ML(1020, 330, ['표 ', tex(String.raw`E_{3,k}`)], { z: 15, b: 700, c: 'mute' }) + AR(890, 90, 948, 90) + AR(890, 260, 948, 260)
    + bx(1150, 145, 120, 60, 'concat', [tex(String.raw`e_t`)]) + AR(1094, 90, 1148, 165) + AR(1094, 260, 1148, 185) + bx(1320, 145, 150, 60, ['gate ', tex(String.raw`\alpha_t`)], [tex(String.raw`h_t`), '와 비교'], NEW) + AR(1270, 175, 1318, 175)
    + AR(1395, 205, 1395, 280) + ML(1395, 306, [tex(String.raw`h_t`), ' + 융합 출력'], { z: 18, b: 800 });
  slides.push({ part: 'p8', sub: 'Engram: 데이터 경로', short: 'Engram 그림',
    title: 'Engram은 "York City"와 "New York City"를\n**해시 주소로 바꿔 표에서 읽고 gate로** 섞습니다',
    cues: [cue('정규화', 'Engram은 token ID를 먼저 정규화(tokenizer compression)한 뒤 해시합니다')],
    foot: foot('예시 문장. 칠한 칸은 해시가 가리킨 행 예시.'),
    body: cardS({ x: 120, y: 352, w: 1680, h: 588, d: .2, head: '현재 token "City"에서 Engram이 읽는 것은?' }, sv(80, 150, 1520, 360, s)) });
}
{
  const X = (r) => 40 + r * 1000;
  let s = L(X(0), 100, X(1), 100, 'stroke:var(--mute);stroke-width:3') + [0, .25, .5, .75, 1].map((r) => L(X(r), 90, X(r), 110, 'stroke:var(--mute);stroke-width:2') + T(X(r), 138, String(r), { z: 17, b: 700, c: 'mute' })).join('')
    + '<rect x="' + X(.75) + '" y="76" width="' + (X(.8) - X(.75)) + '" height="48" rx="4" style="fill:' + NEW + ';fill-opacity:.8"/>' + T((X(.75) + X(.8)) / 2, 62, 'loss 최저 ρ ≈ 0.75~0.8', { z: 19, b: 800, c: 'g' })
    + T(X(1), 172, 'ρ = 1: 순수 MoE', { a: 'end', z: 18, b: 800 }) + T(X(0), 172, 'ρ = 0: 전부 Engram', { a: 'start', z: 18, b: 800 }) + T((X(0) + X(1)) / 2, 22, 'ρ = sparse 파라미터 중 MoE expert 몫 (2e20 · 6e20 FLOPs, U자의 바닥)', { z: 18, b: 700, c: 'mute' });
  const R3 = [['validation loss', 1.634, 1.622, 1.5, 1.7, 3], ['MMLU', 57.4, 60.4, 0, 70, 1], ['BBH', 50.9, 55.9, 0, 70, 1]];
  s += T(0, 222, 'Engram-27B 대 MoE-27B (262B token, 활성 3.8B · 총 26.7B)', { a: 'start', z: 18, b: 800, c: 'mute' }) + R3.map((r, i) => { const y = 240 + i * 66;
    return hb(170, y, 360, 26, r[1], r[3], r[4], SUB, r[0] + ' MoE', r[1].toFixed(r[5])) + hb(170, y + 30, 360, 26, r[2], r[3], r[4], NEW, 'Engram', r[2].toFixed(r[5])); }).join('');
  evid({ part: 'p8', sub: 'Engram: 근거', short: 'Engram 근거',
    title: '같은 총 · 활성 파라미터에서 Engram 몫을 20~25%로 두면\n**9.9B loss가 1.7248에서 1.7109로** 내려갑니다',
    body: cardS({ x: 120, y: 352, w: 1180, h: 588, d: .2, head: 'sparse 파라미터를 MoE와 Engram에 어떻게 나누나?' }, sv(60, 80, 1080, 460, s)),
    nar: [['e', '통제 비교: (a) 총 · 활성 파라미터를 같게(P_tot/P_act ≈ 10) 두고 2e20 FLOPs(5.7B, 활성 568M)와 6e20 FLOPs(9.9B, 993M)에서 ρ를 바꾸면 loss가 U자, 최적 ρ ≈ 75~80%. 9.9B에서 ρ = 100%는 1.7248, ρ ≈ 80%는 <b class="g">1.7109</b>. (b) 262B token에서 MoE-27B 대 Engram-27B(ρ = 74.3%)는 val loss 1.634 → 1.622, MMLU 57.4 → 60.4, BBH 50.9 → 55.9'],
      ['l', 'ρ → 0이면 메모리가 계산을 대신하지 못하고, 최적 ρ는 고정 sparsity(비율 ≈ 10)에서만 확인. 앞 층에 넣을수록 offload 효과는 크지만 gate 문맥이 약해짐. 추론 때 Engram을 끄면 사실 지식 성능이 29~44%만 남음']],
    foot: foot(paper('Engram', 2026, '2601.07372') + ' §3.1 Figure 3 left, §4.1 Table 1, §6.3 Figure 6. U자 곡선은 최저점 위치만 옮김. Engram 몫 20~25% = 1 − ρ(0.75~0.8). loss 막대는 1.5, 점수 막대는 0에서 시작.') });
}
drv({ part: 'p8', sub: 'LongCat n-gram embedding: 유도', short: 'LongCat 유도', steps: 2,
  title: 'expert를 더 늘리는 이득이 고비율에서 줄어\nLongCat은 **입력 embedding에 해시 n-gram 표를** 더합니다',
  head: 'expert 대신 입력 embedding 표를 n-gram으로 넓히면?',
  rows: [[tex(String.raw`e_i = E_0(t_i)\qquad(\text{token embedding})`), 0, 90],
    [tex(String.raw`e_i = \frac{1}{(N-1)K + 1}\Big(E_0(t_i) + \sum_{n=2}^{N}\sum_{k=1}^{K} W_{n,k}\, \class{g}{E_{n,k}\big(\mathcal{H}_{n,k}(t_{i-n+1}, \dots, t_i)\big)}\Big)`), 1, 130],
    [tex(String.raw`\mathcal{H}_n = \Big(\sum_{j=0}^{n-1} t_{i-j}\, V_0^{\,j}\Big) \bmod V_n\qquad(\text{rolling 해시})`), 2, 120]],
  z: 22, top: 84, cues: [],
  nar: [['p', 'MoE는 sparsity scaling의 표준이 됐지만 규모와 sparsity가 커질수록 이득이 줄고(Abnar 2025 인용), expert 확장은 통신 · 메모리 대역폭에도 막힘. 원문 실험에서도 MoE loss는 총/활성 비율에 log-linear라 <b class="am">비율이 높을수록 같은 loss 감소에 훨씬 많은 expert 파라미터</b>가 듦'],
    ['i', 'embedding 층은 O(1) 조회라 routing 비용 없이 파라미터를 늘릴 수 있는 직교 축이므로, expert 이득이 줄어든 고비율 구간에서는 <b class="g">해시 n-gram embedding에 파라미터를 주는 편</b>이 같은 총 파라미터에서 loss가 낮음. Engram과 달리 중간 층 gate가 아니라 입력 embedding에 더함']],
  foot: foot(paper('Scaling Embeddings Outperforms Scaling Experts in Language Models', 2026, '2601.21204') + ' §2 식 (1)~(3). 식은 원문이 OverEncoding(Huang 2025)에서 채택. Embedding Amplification(√D 배율 또는 LayerNorm, loss 약 −0.02)을 함께 씀. ' + tex(String.raw`V_0`) + ': 기본 vocab(128K).') });
{
  const s = T(0, 24, 'LongCat-Flash-Lite 전체 68.5B', { a: 'start', z: 20, b: 800 })
    + '<rect x="0" y="44" width="' + (37.1 / 68.5 * 1040).toFixed(1) + '" height="60" rx="5" style="fill:var(--soft2)"/>' + T(37.1 / 68.5 * 520, 82, '그 밖 37.1B', { z: 19, b: 800 })
    + '<rect x="' + (37.1 / 68.5 * 1040 + 4).toFixed(1) + '" y="44" width="' + (31.4 / 68.5 * 1040 - 4).toFixed(1) + '" height="60" rx="5" style="fill:' + NEW + ';fill-opacity:.85"/>' + T(37.1 / 68.5 * 1040 + 31.4 / 68.5 * 520, 82, 'n-gram emb. 31.4B (46%)', { z: 19, b: 800, c: 'bg' })
    + T(0, 136, 'token당 활성 2.9B~4.5B (zero-expert 때문에 변함)', { a: 'start', z: 17, b: 700, c: 'mute' });
  const R3 = [['BBH', 38.54, 43.67], ['GPQA', 25.37, 29.66], ['MMLU', 64.81, 64.01]];
  const g = T(0, 186, '같은 총 파라미터 Vanilla MoE 대 Flash-Lite (1.3T token 시점)', { a: 'start', z: 18, b: 800, c: 'mute' }) + R3.map((r, i) => { const y = 206 + i * 86;
    return hb(170, y, 760, 32, r[1], 0, 70, SUB, r[0] + ' Vanilla', r[1].toFixed(2)) + hb(170, y + 38, 760, 32, r[2], 0, 70, i === 2 ? 'var(--soft2)' : NEW, 'Flash-Lite', r[2].toFixed(2)); }).join('');
  evid({ part: 'p8', sub: 'LongCat-Flash-Lite: 근거', short: 'LongCat 근거',
    title: '같은 총 파라미터 MoE와 비교하면 LongCat-Flash-Lite는\n**BBH · GPQA에서 앞서고 MMLU는 소폭 낮습니다**',
    body: cardS({ x: 120, y: 352, w: 1180, h: 588, d: .2, head: '실제 모델에서 sparse 파라미터를 어디에 두었나?' }, sv(60, 76, 1060, 480, s + g)),
    nar: [['e', '통제 비교: (a) 활성 280M · 790M · 1.3B, 300B token에서 NE 모델마다 expert를 늘려 총 파라미터를 같게 한 MoE와 짝지으면 적정 비율 구간에서 NE가 낮음(원문은 “specific regimes”로 한정). (b) Flash-Lite(68.5B, NE 31.4B) 대 Vanilla, 1.3T token: BBH 38.54 → <b class="g">43.67</b>, GPQA 25.37 → 29.66, MMLU 64.81 → 64.01'],
      ['l', '저비율 base에서는 expert 추가보다 못하고, NE가 총 파라미터의 50%를 넘으면 MoE에 짐. 20층을 넘으면 이득이 크게 줄고(pre-norm에서 embedding 신호 희석), NE는 I/O · 통신 비용을 더해 속도 이득에 큰 batch가 필요']],
    foot: foot('31.4 / 68.5 = 46%. 그 밖 = 68.5 − 31.4 = 37.1B. ' + paper('Scaling Embeddings Outperforms Scaling Experts', 2026, '2601.21204') + ' §3.1 · §3.2.1, §3.3, §6.1 · §6.2 Table 1. 막대는 0에서 시작.') });
}

/* ---------- PART 9 정리 ---------- */
{
  const R = [['방법', '바꾼 자리', '식', '효과'],
    ['GELU · SwiGLU', '활성화', tex(String.raw`x\Phi(x),\ \ (\mathrm{SiLU}(\class{dl_1_d}{x}\class{dl_d_d'-ff}{W_g}) \odot \class{dl_1_d}{x}\class{dl_d_d'-ff}{W_u})\class{dl_d'-ff_d}{W_d}`), '부드러운 gate, 같은 파라미터'],
    ['Sparsely-Gated MoE', 'router · top-k', tex(String.raw`\mathrm{Softmax}(\mathrm{KeepTopK}(H(x), k))`), '파라미터와 FLOPs 분리'],
    ['GShard', 'FFN 자리 · capacity', tex(String.raw`\text{top-2},\ \ \tfrac1E\sum \tfrac{c_e}{S} m_e`), 'Transformer MoE 정립'],
    ['Switch · ST-MoE', 'aux loss · z-loss', tex(String.raw`\alpha E \sum f_i P_i,\ \ c_z L_z`), 'top-1, logit 크기 억제'],
    ['Mixtral', 'expert = SwiGLU', tex(String.raw`(8, 2, 0, 14336)`), '오픈 coarse 기준점'],
    ['DeepSeekMoE', 'expert 분할 · shared', tex(String.raw`mN\ \text{중 } mK,\ +K_s`), '조합 수 증가'],
    ['Fine-grained law', 'granularity', tex(String.raw`(g/G^{\gamma} + a)/N^{\alpha}`), '최적 G > 1']];
  slides.push({ part: 'p9', sub: '요약표 ① 활성화 · MoE 도입', title: '2024년까지는 활성화와 MoE 골격을 세우고\n**expert를 잘게 나누는 데까지** 왔습니다', short: '요약표 ①', cues: [],
    body: table(120, 352, [330, 300, 560, 450], R, [72, 120, 66, 66, 66, 66, 66, 66], 19, (i, j) => j === 1 && i > 0, .2) });
}
{
  const R = [['방법', '바꾼 자리', '식', '효과'],
    ['Loss-Free', '선택 bias', tex(String.raw`s + b\ \text{로 TopK},\ b \mathrel{+}= u\,\mathrm{sign}(\bar c - c)`), 'aux gradient 제거'],
    ['DeepSeek-V3', '점수 · node 제한', tex(String.raw`\mathrm{Sigmoid},\ \alpha = 10^{-4},\ M = 4`), '프런티어 표준 처방'],
    ['Quantile Balancing', 'bias 계산', tex(String.raw`-\mathrm{quantile}_{1-k/n}(s - \alpha)`), 'γ 없이 분위수로 목표 부하'],
    ['Hash Layers · V4', 'router', tex(String.raw`\mathrm{hash}(x_t),\ \sqrt{\mathrm{Softplus}}`), '앞 3층 학습 router 제거'],
    ['LatentMoE · K3', '폭', tex(String.raw`\class{dl_d_ℓ}{W_\uparrow} \mathrm{RMSNorm}(\sum g\, E(\class{dl_ℓ_d}{W_\downarrow} \class{dl_d_1}{x}))`), '같은 통신에 E · k α배'],
    ['Engram · n-gram emb.', '계산 → 조회', tex(String.raw`E_{n,k}[\varphi(x_{t-n+1:t})]`), 'FLOPs 없는 파라미터']];
  slides.push({ part: 'p9', sub: '요약표 ② 균형 · routing · 폭 · 메모리', title: '2024년 이후 갈래는 bias · 해시 · 폭 · 조회로\n**router와 expert 바깥을** 바꿨습니다', short: '요약표 ②', cues: [],
    body: table(120, 352, [330, 270, 640, 400], R, [76, 70, 70, 70, 70, 120, 70], 19, (i, j) => j === 1 && i > 0, .2) });
}
{
  const R = [['방법', '전체 파라미터', 'token당 FLOPs', 'dispatch · 메모리'],
    ['dense FFN', tex(String.raw`L \cdot P_{\mathrm{FFN}}`), tex(String.raw`2 \cdot P_{\mathrm{FFN}}`) + ' / 층', '—'],
    ['MoE (E, k)', tex(String.raw`\times E`), tex(String.raw`\times k`), tex(String.raw`T\,k\,d`) + ' 원소'],
    ['GShard capacity', '같음', '넘친 token은 빠짐', 'expert당 C칸 버퍼'],
    ['DeepSeekMoE (m배 분할)', '같음', '같음', tex(String.raw`T\,mk\,d`) + ' 원소'],
    ['LatentMoE (α)', '같음 + W↓ · W↑', '같음', tex(String.raw`T\,(\alpha k)(d/\alpha) = T\,k\,d`)],
    ['Engram · n-gram emb.', '+ 표 (1 − ρ)', '≈ 같음 (조회)', '표를 host 메모리에서 prefetch']];
  slides.push({ part: 'p9', sub: '비용 격자', title: 'MoE는 파라미터를 E배로 늘리는 대신\n**dispatch 통신이 생기고 latent가 그 폭을** 줄입니다', short: '비용', cues: [],
    foot: foot('dispatch 원소 수는 token당 보내는 벡터 수 × 폭(중복 제거 전). host prefetch는 Engram 원문 §2.5.'),
    body: table(120, 352, [380, 380, 380, 500], R, 76, 19, (i, j) => (i === 5 && j === 3) || (i === 6 && j === 2), .2) });
}
{
  const R = [['모델', 'E', 'k', 'shared', 'expert 폭', '전체 / 활성', '균형'],
    ['Mixtral 8x7B (2024)', '8', '2', '0', '14336', '47B / 13B', '공개 안 함'],
    ['DeepSeek-V3 (2024)', '256', '8', '1', '2048', '671B / 37B', 'aux-free bias + seq aux'],
    ['Qwen3-235B-A22B (2025)', '128', '8', '0', '—', '235B / 22B', 'global-batch aux loss'],
    ['DeepSeek-V4-Pro (2026)', '384', '6', '1', '3072', '1.6T / 49B', 'aux-free + 앞 3층 hash'],
    ['DeepSeek-V4-Flash (2026)', '256', '6', '1', '2048', '284B / 13B', 'aux-free + 앞 3층 hash'],
    ['Kimi K3 (2026)', '896', '16', '2', '3072 (ℓ 3584)', '2.78T / 104.2B', 'Quantile Balancing']];
  slides.push({ part: 'p9', sub: '2026 채택 현황', title: '2026년 프런티어는 E를 수백 개로 늘리고\n**균형은 loss 대신 bias로** 맞춥니다', short: '2026 채택',
    cues: [cue('—의 뜻', '확인한 자료에 해당 값이 없다는 뜻입니다')],
    body: table(120, 352, [400, 110, 90, 120, 230, 260, 430], R, 76, 19, (i, j) => j === 6 && i >= 4, .2) });
}
{
  const C = [['잘게 쪼갤수록 시스템 비용', 'DeepSeekMoE는 너무 작은 expert의 효율 저하로 더 쪼개지 않았고, Fine-grained law는 전송 비용을 식에 넣지 못했습니다', 'LatentMoE는 α ≤ 4에서만 품질을 지키고 작은 GEMM으로 throughput이 최대 6% 낮습니다'],
    ['균형은 근사로 맞춤', 'V3의 batch 단위 균형은 작은 batch · 추론 도메인 이동에 약해 redundant expert로 보완합니다', 'QB의 분위수는 소배치 평균이나 histogram으로 근사하고, 통제 비교가 아직 없습니다'],
    ['왜 되는지는 미해명', 'SwiGLU는 이유를 “divine benevolence”로 돌렸고, V4는 routing outlier의 원리를 모른다고 씁니다', 'Hash Layers 저자도 지금의 어떤 routing도 잘하지 못한다고 맺습니다']];
  slides.push({ part: 'p9', sub: '한계와 다음 계보', title: '작은 expert의 시스템 비용, 근사 균형, 미해명 원리가\n숙제로 남고 **시스템 쪽은 Parallelism이** 이어받습니다', short: '한계',
    cues: [],
    body: C.map((c, i) => cardS({ x: 120 + i * 570, y: 352, w: 540, h: 420, d: .2 + i * .12, cls: i === 0 ? 'gl' : '', head: c[0] },
      inner(34, 90, 470, 23, c[1], 'b7') + '<div class="abs" style="left:34px;right:34px;top:236px;border-top:1.5px solid var(--line)"></div>' + inner(34, 258, 470, 21, c[2], 'b5 m'))).join('')
      + cardS({ x: 120, y: 796, w: 1680, h: 144, d: .6, head: '다음으로' }, inner(40, 76, 1600, 23, 'expert를 GPU에 나눠 두고 token을 보내는 <b class="g">EP · DeepEP · grouped GEMM</b>은 Parallelism deck에서 다룹니다', 'b5')) });
}

slides.push({ part: 'end', plain: true, title: '마무리', short: '마무리', cues: [], body: el({ cls: 'end-t' }, '끝') });
window.DECK = { parts: PARTS, slides };
