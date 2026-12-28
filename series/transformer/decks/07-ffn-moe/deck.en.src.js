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
const NAR = { p: 'Where it was stuck', i: 'Key insight', e: 'Evidence', l: 'Remaining limits' };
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
  { id: 'cover', tag: '', name: 'Cover' },
  { id: 'p1', tag: 'PART 1', name: 'Intro' },
  { id: 'p2', tag: 'PART 2', name: 'Activation' },
  { id: 'p3', tag: 'PART 3', name: 'MoE' },
  { id: 'p5', tag: 'PART 4', name: 'Balance' },
  { id: 'p6', tag: 'PART 5', name: 'Routing' },
  { id: 'p8', tag: 'PART 6', name: 'Memory' },
  { id: 'p9', tag: 'PART 7', name: 'Recap' },
  { id: 'end', tag: '', name: 'End' },
];

/* ---------- 이 deck의 부품 ---------- */
/* MoE 한 층 데이터 경로. keys 순서로 상자를 잇고 끝의 ⊕에서 residual(위)과 shared expert(아래)를 합친다.
 * o.hi: 초록으로 강조할 상자 이름(공백 구분, shared 포함), o.lab: 상자 [이름, 보조] 덮어쓰기, o.shared: shared 경로를 그림 */
/* 상자 값: [이름, 보조 글, 출력 크기(손글씨 라벨, 없으면 생략)] */
const MK = { h: ['hidden x', '', ['T', 'd']], router: ['router', 'logit', ['T', 'E']], score: ['score', 'softmax'], topk: ['top-k', '', ['T', 'k']], down: ['W↓', '', ['T', 'ℓ']], disp: ['dispatch', 'token → expert'],
  exp: ['expert FFN', 'only k computed'], wsum: ['weighted sum', 'Σ g · E(x)'], comb: ['combine', 'expert → token'], norm: ['RMSNorm', '', ['T', 'ℓ']], up: ['W↑', '', ['T', 'd']], shared: ['shared expert', 'every token'] };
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
  ngram: [40, 530, 150, 34, 'n-gram table', [6], 1], emb: [250, 530, 180, 34, 'token embedding'], engram: [40, 474, 150, 36, 'Engram lookup', [6], 1],
  norm1: [110, 386, 66, 36, 'norm'], attn: [196, 382, 110, 44, 'attention'], norm2: [110, 280, 66, 36, 'norm'], ffn: [196, 276, 110, 44, 'FFN · MoE'],
  fnorm: [250, 192, 180, 30, 'final norm'], head: [250, 146, 180, 30, 'LM head'],
  router: [556, 280, 76, 36, 'router', [3, 5]], topk: [650, 280, 62, 36, 'top-k', [3, 4]], down: [730, 280, 46, 36, 'W↓', [5], 1], disp: [794, 280, 86, 36, 'dispatch', [3, 4]],
  exps: [898, 280, 106, 36, 'experts', [3, 5]], comb: [1022, 280, 78, 36, 'Σ g·E'], up: [1118, 280, 40, 36, 'W↑', [5], 1], shared: [794, 350, 140, 34, 'shared expert', [3], 1],
  wgu: [716, 146, 140, 36, 'gate · up', [2]], act: [876, 146, 130, 36, 'act. · mult.', [2, 5]], wd: [1026, 146, 120, 36, 'down'] };
/* r = 0: [PART 번호, 이름, 바꾼 칸], r = 2~6: [논문, 가리키는 칸, 바꾼 것] */
const MAP_NOTES = {
  0: [[2, 'PART 2 Activation', 'activation and gate inside an expert'], [3, 'PART 3 MoE', 'router · top-k · dispatch · experts · shared'], [4, 'PART 4 Balance', 'selection bias, dispatch node limit'],
    [5, 'PART 5 Routing', 'router, W↓ · W↑, experts, activation'], [6, 'PART 6 Memory', 'n-gram table and Engram lookup']],
  2: [['GELU', ['act'], 'step mask to probability Φ(x): x · Φ(x)'], ['SwiGLU', ['wgu', 'act'], 'gated 3-matrix FFN, hidden width 2/3']],
  3: [['Sparsely-Gated MoE', ['router', 'topk'], 'FFN into n experts, compute only top-k scores'], ['GShard', ['disp'], 'top-2 in the FFN slot, capacity C per expert'], ['Switch', ['topk'], 'cut to top-1, aux loss α · E · Σ f · P'],
    ['ST-MoE', ['router'], 'z-loss penalizing router logit size'], ['Mixtral', ['exps'], 'every FFN as 8 SwiGLU experts, top-2'], ['DeepSeekMoE', ['exps', 'shared'], 'experts split m ways, always-on shared'], ['Fine-grained law', ['exps'], 'scaling law with expert granularity G']],
  4: [['Loss-Free Balancing', ['topk'], 'bias b on selection only, ±u by load'], ['DeepSeek-V3', ['topk', 'disp'], 'sigmoid score + bias, ≤ 4 nodes per token'], ['Quantile Balancing', ['topk'], 'bias read from a quantile, no γ']],
  5: [['Hash Layers', ['router'], 'router fixed by token ID hash'], ['DeepSeek-V4', ['router'], 'Sqrt(Softplus) score, hash in first 3 layers'], ['LatentMoE', ['down', 'up', 'exps'], 'dispatch at width ℓ, E · k times α'], ['Kimi K3', ['up', 'act'], 'RMSNorm before W↑, SiTU-GLU output ≤ 100']],
  6: [['Engram', ['engram'], 'read a table by n-gram hash, add to residual'], ['LongCat n-gram emb.', ['ngram'], 'add a hashed n-gram table to input embedding']] };
const oplus = (cx, cy) => '<circle cx="' + cx + '" cy="' + cy + '" r="13" style="fill:var(--card);stroke:var(--mute);stroke-width:2"/>' + T(cx, cy + 7, '+', { z: 20, b: 800, c: 'mute' });
/* 고정 선: 왼쪽 decoder(아래에서 위로, residual x = 340), 가운데 FFN · MoE 층 안, 위 expert 하나 안 */
const MAP_WIRES = (() => { const ar = (x1, y1, x2, y2) => AR(x1, y1, x2, y2, 'var(--mute)', 2), ln = (x1, y1, x2, y2) => L(x1, y1, x2, y2, 'stroke:var(--mute);stroke-width:2'),
    dl = (x1, y1, x2, y2) => L(x1, y1, x2, y2, 'stroke:var(--mute);stroke-width:1.5;stroke-dasharray:6 5');
  let s = B(0, 100, 470, 490, 'var(--line)', 'var(--soft)', 20) + T(20, 128, 'decoder · one token', { a: 'start', z: 17, b: 700, c: 'mute' })
    + T(340, 586, 'token', { z: 16, b: 700, c: 'mute' }) + ar(190, 547, 248, 547) + ln(340, 530, 340, 505) + oplus(340, 492) + ar(190, 492, 326, 492) + ln(340, 479, 340, 466)
    + B(90, 236, 330, 230, 'var(--mute)', 'none', 16) + T(78, 358, '× L', { a: 'end', z: 22, b: 800 });
  [[404, 448], [298, 342]].forEach(([c, b]) => { s += ar(176, c, 195, c) + ar(306, c, 326, c) + ln(340, b, 143, b) + ar(143, b, 143, c + 19) + oplus(340, c); });
  s += ln(340, 466, 340, 417) + ln(340, 391, 340, 311) + ln(340, 285, 340, 236) + ar(340, 236, 340, 223) + ar(340, 192, 340, 177) + ar(340, 146, 340, 128) + T(340, 120, 'next token', { z: 16, b: 700, c: 'mute' });
  /* 가운데: FFN · MoE 층 안. W↓ · W↑ · shared는 일부 방법에만 있다 */
  s += dl(420, 298, 540, 298) + ar(540, 298, 555, 298) + B(540, 222, 640, 200, 'var(--mute)', 'none', 14, true) + T(556, 246, 'inside the FFN · MoE layer', { a: 'start', z: 17, b: 700, c: 'mute' })
    + [[632, 649], [712, 729], [776, 793], [880, 897], [1004, 1021], [1100, 1117]].map(([a, b]) => ar(a, 298, b, 298)).join('') + ln(1158, 298, 1161, 298)
    + '<circle cx="1170" cy="298" r="9" style="fill:var(--card);stroke:var(--mute);stroke-width:2"/>' + ar(1179, 298, 1200, 298) + T(1210, 305, 'y', { a: 'start', z: 19, b: 800 })
    + ln(532, 298, 532, 367) + ar(532, 367, 792, 367) + ln(934, 367, 1170, 367) + ar(1170, 367, 1170, 308);
  /* 위: expert 하나 안 */
  s += dl(951, 280, 951, 204) + B(700, 108, 480, 96, 'var(--mute)', 'none', 14, true) + T(716, 130, 'one expert', { a: 'start', z: 17, b: 700, c: 'mute' }) + ar(856, 164, 875, 164) + ar(1006, 164, 1025, 164);
  return s; })();
const MAPCFG = { M: MAP, notes: MAP_NOTES, wires: MAP_WIRES, nx: 1264, ny: 340, sub: 'Structure map',
  foot: ['Green border = cell changed by this deck’s papers, number = PART that changed it. Dashed cells exist only in some methods. Conceptual: layers and experts are reduced.',
    'Green border = cell changed by this PART’s papers, number = paper on the right, faded text = changed in another PART. Dashed cells exist only in some methods. Conceptual: layers and experts are reduced.'] };

/* ---------- 표지 ---------- */
slides.push({ part: 'cover', plain: true, title: 'FFN / Mixture of Experts', short: 'Cover', cues: [],
  body: el({ cls: 'cover-green', rel: true, k: 'wipe' }) + coverBlocks()
    + el({ cls: 'cover-meta', d: .5 }, '2026-12')
    + el({ tag: 'h1', cls: 'cover-title', d: .45, style: 'top:360px;font-size:104px;line-height:1.15' }, 'FFN /<br>Mixture of Experts')
    + el({ x: 128, y: 700, d: .8, cls: 'b7', style: 'font-size:30px;color:var(--k)' }, 'From the Transformer FFN to DeepSeek-V4 · Kimi K3 · Engram · 6 branches') });

/* ---------- PART 1 개요 ---------- */
{
  const K1 = [['Activation', 'ReLU → GELU → SwiGLU', 'a 3-matrix FFN that multiplies by a gate'], ['MoE arrives', 'Sparsely-Gated → GShard → Switch', 'parameters decoupled from FLOPs per token'], ['Expert width', 'Mixtral → DeepSeekMoE', 'top-2 large experts → fine-grained + shared']];
  const K2 = [['Balance', 'aux loss → aux-free bias → QB', 'from a loss term to a selection bias'], ['Routing · width', 'Hash layers (V4) · LatentMoE (K3)', 'some layers hash; width shrinks to ℓ'], ['Conditional memory', 'Engram · n-gram embedding', 'part of the sparse parameters as a lookup table']];
  const cd = (k, x, y, w, h, gl, d) => cardS({ x, y, w, h, d, cls: gl ? 'gl' : '', head: k[0] }, inner(30, 90, w - 60, 24, k[1], 'b8') + inner(30, 140, w - 60, 21, k[2], gl ? 'b7 g' : 'b5 m'));
  slides.push({ part: 'p1', sub: 'Conclusion', title: 'The FFN changed its activation, decoupled compute with MoE,\nthen **branched into balance, width and memory**', short: 'Conclusion', cues: [],
    body: inner(120, 348, 1680, 20, '2016–2024 · computation in one layer and splitting into experts', 'b8 m') + K1.map((k, i) => cd(k, 120 + i * 570, 390, 540, 200, false, .2 + i * .1)).join('')
      + inner(120, 652, 1680, 20, '2024–2026 · balance · routing · width · memory', 'b8 g') + K2.map((k, i) => cd(k, 120 + i * 570, 700, 540, 200, true, .5 + i * .1)).join('') });
}
/* 동기 ①: FFN 파라미터 비중 */
{
  const bar = (y, lab, sub, a, f, tA, tF, pct) => { const sc = 1000 / (a + f);
    return T(0, y + 28, lab, { a: 'start', z: 20, b: 800 }) + T(0, y + 56, sub, { a: 'start', z: 15, b: 600, c: 'mute' })
      + '<rect x="300" y="' + y + '" width="' + (a * sc).toFixed(1) + '" height="56" rx="5" style="fill:var(--soft2)"/>' + T(300 + a * sc / 2, y + 36, tA, { z: 18, b: 800 })
      + '<rect x="' + (304 + a * sc).toFixed(1) + '" y="' + y + '" width="' + (f * sc - 4).toFixed(1) + '" height="56" rx="5" style="fill:' + NEW + ';fill-opacity:.8"/>' + T(304 + a * sc + f * sc / 2, y + 36, tF, { z: 18, b: 800, c: 'bg' })
      + T(1330, y + 38, pct, { a: 'start', z: 26, b: 800, c: 'g' }); };
  const s = T(300, 20, 'attention', { a: 'start', z: 17, b: 700, c: 'mute' }) + T(1330, 20, 'FFN share', { a: 'start', z: 17, b: 700, c: 'g' })
    + bar(50, 'Transformer encoder', 'MHA, d_ff = 4d', 4, 8, '4d²', 'FFN 8d²', '67%') + bar(160, 'Mixtral skeleton, dense', 'GQA, SwiGLU 14336', 41.94, 176.16, '41.9M', 'FFN 176.2M', '81%');
  slides.push({ part: 'p1', sub: 'Why it matters ① the size of the FFN', short: 'Motivation: FFN size',
    title: '**Two thirds** of a Transformer encoder layer is **the FFN**,\nand every token passes through all of it',
    cues: [],
    foot: foot('Transformer: attention ' + tex(String.raw`4d^2`) + '(Q·K·V·O), FFN ' + tex(String.raw`2 \cdot d \cdot 4d`) + '. Mixtral skeleton (d = 4096, 8 KV heads × 128): attention ' + tex(String.raw`2 \cdot 4096^2 + 2 \cdot 4096 \cdot 1024 = 41.9\text{M}`) + ', FFN ' + tex(String.raw`3 \cdot 4096 \cdot 14336 = 176.2\text{M}`) + '. Bias and norm excluded. The original decoder layer adds cross-attention, so its FFN is 1/2. Formulas follow the bias-free T5 convention (the paper’s eq. (2) includes bias).'),
    body: cardS({ x: 120, y: 352, w: 1680, h: 380, d: .2, head: 'How much of one layer’s parameters is the FFN?' }, sv(120, 90, 1440, 260, s))
      + cardS({ x: 120, y: 752, w: 1680, h: 188, d: .4, cls: 'gl', head: 'An independent MLP per token (starting point)' },
        '<div class="abs nw" style="left:60px;top:86px;font-size:30px">' + KT(tex(String.raw`\mathrm{FFN}(x) = \mathrm{ReLU}(\class{dl_1_d}{x}\class{dl_d_4d}{W_1})\,\class{dl_4d_d}{W_2}`)) + '</div>'
        + inner(1180, 74, 460, 18, paper('Attention Is All You Need', 2017, '1706.03762'), 'b5 m')
        + inner(1180, 112, 460, 18, 'Paper Table 3 (C): d_ff 1024 → 4096 takes dev PPL 5.12 → 4.75 and parameters 53M → 90M', 'b5')) });
}
/* 동기 ②: 파라미터와 FLOPs 분리 */
{
  const x0 = 110, y0 = 40, h = 380, sc = h / 50, Y = (v) => y0 + h - v * sc;
  let s = [0, 10, 20, 30, 40, 50].map((v) => L(x0, Y(v), x0 + 900, Y(v), 'stroke:var(--line);stroke-width:1') + T(x0 - 12, Y(v) + 6, String(v), { a: 'end', z: 16, b: 600, c: 'mute' })).join('')
    + T(x0, y0 - 14, 'Parameters (B)', { a: 'start', z: 17, b: 700, c: 'mute' }) + L(x0, Y(0), x0 + 900, Y(0), 'stroke:var(--mute);stroke-width:1.5');
  const grp = (cx, lab, tot, act, hi) => '<rect x="' + cx + '" y="' + Y(tot).toFixed(1) + '" width="120" height="' + (tot * sc).toFixed(1) + '" rx="4" style="fill:var(--soft2)"/>' + T(cx + 60, Y(tot) - 10, tot.toFixed(1), { z: 20, b: 800 })
    + '<rect x="' + (cx + 136) + '" y="' + Y(act).toFixed(1) + '" width="120" height="' + (act * sc).toFixed(1) + '" rx="4" style="fill:' + (hi ? NEW : 'var(--ink)') + ';fill-opacity:.8"/>' + T(cx + 196, Y(act) - 10, act.toFixed(1), { z: 20, b: 800, c: hi ? 'g' : 'ink' })
    + T(cx + 128, Y(0) + 34, lab, { z: 20, b: 800 });
  s += grp(x0 + 90, 'Same skeleton, dense (E = 1)', 7.24, 7.24, 0) + grp(x0 + 520, 'Mixtral (E = 8, k = 2)', 46.70, 12.88, 1)
    + B(x0 + 40, 470, 22, 18, 'var(--soft2)', 'var(--soft2)', 4) + T(x0 + 72, 486, 'Total parameters', { a: 'start', z: 18, b: 600 }) + B(x0 + 300, 470, 22, 18, NEW, NEW, 4) + T(x0 + 332, 486, 'Active parameters a token uses', { a: 'start', z: 18, b: 600 });
  slides.push({ part: 'p1', sub: 'Why it matters ② parameters and FLOPs', short: 'Motivation: decoupling',
    title: 'MoE grows to 8 experts but uses only 2, so\n**parameters grow 6.4× while compute per token grows 1.8×**',
    cues: [],
    foot: foot('Computed from the Mixtral 8x7B configuration (d = 4096, 32 layers, expert width 14336, vocab 32000). The paper states 47B / 13B. 6.4 = 46.7 / 7.24, 1.8 = 12.9 / 7.24. FLOPs exclude attention score computation.'),
    body: cardS({ x: 120, y: 352, w: 1100, h: 588, d: .2, head: 'What if the FFN in the same layer skeleton is split into 8 experts?' }, sv(40, 70, 1020, 500, s))
      + cardS({ x: 1245, y: 352, w: 555, h: 588, d: .4, cls: 'gl', head: 'The two quantities move separately' },
        inner(30, 96, 500, 20, 'Total (L layers, E experts)', 'b8') + '<div class="abs nw" style="left:30px;top:136px;font-size:24px">' + KT(tex(String.raw`L\,(\class{g}{E}\, P_{\mathrm{FFN}} + P_{\mathrm{attn}}) + P_{\mathrm{emb}}`)) + '</div>'
        + inner(30, 236, 500, 20, 'Active (the k a token picks)', 'b8 g') + '<div class="abs nw" style="left:30px;top:276px;font-size:24px">' + KT(tex(String.raw`L\,(\class{g}{k}\, P_{\mathrm{FFN}} + P_{\mathrm{attn}}) + P_{\mathrm{emb}}`)) + '</div>'
        + '<div class="abs" style="left:30px;right:30px;top:380px;border-top:1.5px solid var(--line)"></div>'
        + '<div class="abs nw" style="left:30px;top:420px;font-size:24px">' + KT(tex(String.raw`\text{FLOPs/token} \approx 2 \times \text{active}`)) + '</div>') });
}
/* 계보도: 열 = 갈래, 줄은 대략 연도순. 실선 화살표 라벨 = 앞 논문이 남긴 한계(뒤 논문 첫 장의 막힌 지점).
 * 다른 갈래 · 통념 · 외부 사정에서 온 문제는 점선 상자(출처 + 막힌 지점)에서 점선 화살표로 잇는다. 'adopted'은 방법을 그대로 쓴 모델, 'part'은 구성요소로 들어간 관계이고 연결 판정에서 뺀다 */
{
  const X = [0, 336, 672, 1008, 1344], W = 300, H = 40, P = 62, Yr = (r) => 4 + r * P;
  const ST = { ac: ['var(--ink)', 'var(--soft)'], wd: [NEW, 'var(--gs)'], bal: [SUB, 'var(--soft)'], rt: [BLUE, 'var(--bs)'], mem: ['var(--mute)', 'var(--soft)'], sl: ['var(--soft2)', 'none'] };
  const N = {}, node = (id, c, r, name, sub, k) => { const x = X[c], y = Yr(r); N[id] = { x, y }; return B(x, y, W, H, ST[k][0], ST[k][1], 10) + T(x + W / 2, y + 18, name, { z: 17, b: 800 }) + T(x + W / 2, y + 35, sub, { z: 13.5, b: 500, c: 'mute' }); };
  /* 점선 출처 상자: 첫 줄 출처, 둘째 줄 막힌 지점 */
  const tag = (id, c, r, src, lim) => { const x = X[c], y = Yr(r); N[id] = { x, y }; return B(x, y, W, H, 'var(--mute)', 'none', 10, true) + T(x + W / 2, y + 17, src, { z: 14, b: 800, c: 'mute' }) + T(x + W / 2, y + 34, lim, { z: 13, b: 600, c: 'mute' }); };
  let s = [['GE', 0, 1, 'GELU', '2016 · x·Φ(x)', 'ac'], ['TF', 0, 2, 'Transformer FFN', '2017 · ReLU, d_ff = 4d', 'ac'], ['SW', 0, 4, 'SwiGLU', '2020 · 3-matrix gate', 'ac'], ['SI', 0, 9, 'SiTU-GLU', '2026 · output capped at 100', 'ac'],
    ['SG', 1, 1, 'Sparsely-Gated MoE', '2017 · noisy top-k', 'wd'], ['GS', 1, 3, 'GShard', '2020 · in the FFN slot, top-2', 'wd'], ['MX', 1, 4, 'Mixtral', '2024 · 8 expert, top-2', 'wd'], ['DM', 1, 6, 'DeepSeekMoE', '2024 · fine-grained + shared', 'wd'],
    ['LM', 1, 8, 'LatentMoE', '2026 · dispatch at width ℓ', 'wd'], ['K3', 1, 9, 'Kimi K3', '2026 · 896 expert, top-16', 'wd'],
    ['SX', 2, 3, 'Switch', '2021 · top-1', 'bal'], ['ST', 2, 4, 'ST-MoE', '2022 · router z-loss', 'bal'], ['LF', 2, 6, 'Loss-Free Balancing', '2024 · bias only for selection', 'bal'], ['V3', 2, 7, 'DeepSeek-V3', '2024 · sigmoid + bias', 'bal'], ['QB', 2, 8, 'Quantile Balancing', '2026 · quantile bias', 'bal'],
    ['HS', 3, 3, 'Hash Layers', '2021 · token ID hash', 'rt'], ['V4', 3, 8, 'DeepSeek-V4', '2026 · first 3 layers hash', 'rt'],
    ['FG', 4, 5, 'Fine-grained MoE law', '2024 · granularity G', 'sl'], ['EN', 4, 7, 'Engram', '2026 · n-gram hash lookup', 'mem'], ['LC', 4, 9, 'LongCat n-gram emb.', '2026 · embedding scaling', 'mem']].map((a) => node.apply(null, a)).join('');
  s += tag('tRL', 0, 0, 'ReLU · dropout (other branch)', 'gating by sign only, apart from regularizers') + tag('tGL', 0, 3, 'GLU (Dauphin 2016, other branch)', 'borrows the gate product as FFN activation')
    + tag('tDS', 1, 0, 'cost of dense scaling (external)', 'conditional computation only in theory') + tag('tSV', 1, 7, 'serving bottleneck (external)', 'low latency: bound by weights, comms')
    + tag('tSX', 2, 2, 'GShard (branch 2) · belief', 'float32 training · k > 1 (per Switch)') + tag('tAX', 2, 5, 'aux loss of GShard · Switch', 'interfering gradient: balance vs quality')
    + tag('tHS', 3, 2, 'Switch (branch 3) · BASE (selected)', 'learned router: balance term, unstable')
    + tag('tFG', 4, 4, 'belief (FG Abstract · §1)', 'expert = FFN size; gains vanish at scale') + tag('tEN', 4, 6, 'no lookup (other branch)', 'static patterns rebuilt by compute') + tag('tLC', 4, 8, 'MoE diminishing returns (Abnar 2025)', 'more experts help less at high sparsity');
  const EL = (x, y, t, a, c) => T(x, y, t, { a: a || 'start', z: 13.5, b: 700, c: c || 'mute' });
  const ax = (id) => N[id].x + 44, bot = (id) => N[id].y + H, cy = (id) => N[id].y + H / 2, band = (a, b) => (bot(a) + N[b].y) / 2 + 5;
  const sl = (c) => 'stroke:' + c + ';stroke-width:2.2';
  const V = (a, b, c, lab, ly) => AR(ax(a), bot(a), ax(b), N[b].y - 1, c, 2.2) + (lab ? EL(ax(a) + 10, ly || band(a, b), lab) : '');
  const D = (a, b) => L(ax(a), bot(a), ax(b), N[b].y - 9, 'stroke:var(--mute);stroke-width:2;stroke-dasharray:6 4') + AR(ax(b), N[b].y - 10, ax(b), N[b].y - 1, 'var(--mute)', 2);
  /* 오른쪽으로 나가 아래로 내려가 다음 열 상자 왼쪽에 닿는 꺾은선(gx: 세로 구간 x) */
  const RD = (a, b, c, gx) => L(N[a].x + W, cy(a), gx, cy(a), sl(c)) + L(gx, cy(a), gx, cy(b), sl(c)) + AR(gx, cy(b), N[b].x - 1, cy(b), c, 2.2);
  /* 왼쪽 통로로 내려가는 같은 열 꺾은선 */
  const LD = (a, b, c, gx) => L(N[a].x, cy(a), gx, cy(a), sl(c)) + L(gx, cy(a), gx, cy(b), sl(c)) + AR(gx, cy(b), N[b].x - 1, cy(b), c, 2.2);
  const e = D('tRL', 'GE') + V('GE', 'TF', 'var(--ink)', 'adopted (BERT · GPT families)') + D('tGL', 'SW') + V('SW', 'SI', 'var(--ink)', 'unbounded factors: overflow', Yr(6) + 26)
    + AR(N.SI.x + W, cy('SI'), N.K3.x - 1, cy('K3'), 'var(--ink)', 2.2) + EL(N.SI.x + W + 18, cy('SI') - 8, 'part', 'middle')
    + D('tDS', 'SG') + V('SG', 'GS', NEW, 'load imbalance of naive top-k', Yr(2) + 26) + V('GS', 'MX', NEW, 'adopted')
    + LD('GS', 'DM', NEW, X[1] - 18) + EL(X[1] + 10, Yr(5) + 26, '8–16 big experts: mixed, redundant', 'start', 'g')
    + D('tSV', 'LM') + V('LM', 'K3', NEW, 'u’s scale hits W↑: blows up at 896')
    + D('tSX', 'SX') + V('SX', 'ST', SUB, 'XXL unstable; fp32 router not enough') + D('tAX', 'LF') + V('LF', 'V3', SUB, 'adopted') + V('V3', 'QB', SUB, 'fixed γ fails at large n, some layers')
    + RD('DM', 'V3', NEW, X[2] - 18) + EL(X[2] - 26, Yr(7) - 6, 'adopted', 'end', 'g')
    + L(ax('QB') + 40, bot('QB'), ax('QB') + 40, cy('K3'), sl(SUB)) + AR(ax('QB') + 40, cy('K3'), N.K3.x + W + 1, cy('K3'), SUB, 2.2) + EL(ax('QB') + 32, cy('K3') - 8, 'part', 'end')
    + D('tHS', 'HS') + V('HS', 'V4', BLUE) + RD('V3', 'V4', SUB, X[3] - 18) + EL(ax('HS') + 10, Yr(6) + 26, 'adopted (Hash · V3)', 'start') + EL(ax('HS') + 10, Yr(7) + 26, 'no motivation in paper', 'start')
    + D('tFG', 'FG') + D('tEN', 'EN') + D('tLC', 'LC');
  const LG = [['ac', 'Activation'], ['wd', 'MoE · expert width'], ['bal', 'Balance'], ['rt', 'Routing alternatives'], ['mem', 'Conditional memory'], ['sl', 'scaling law']];
  const ly = Yr(10) + 4;
  const lg = LG.map((g, i) => B(i * 232, ly, 26, 22, ST[g[0]][0], ST[g[0]][1], 6) + T(36 + i * 232, ly + 18, g[1], { a: 'start', z: 17, b: 600 })).join('')
    + B(1392, ly, 26, 22, 'var(--mute)', 'none', 6, true) + T(1428, ly + 18, 'dashed: other branch · belief · external', { a: 'start', z: 17, b: 600 })
    + T(0, ly + 52, 'Selected papers by branch · Activation: Swish · Primer\u2003\u2003MoE · width: Expert Choice · LongCat-Flash\u2003\u2003Balance: BASE Layers · Global-batch balancing · Exact QB', { a: 'start', z: 15.5, b: 500, c: 'mute' })
    + T(0, ly + 76, 'scaling law: Unified Routed LM · Ling · Joint MoE\u2003\u2003Conditional memory: PKM · PEER · UltraMem · DeepSeek-V4.1-Flash · Qwen3.8-Next', { a: 'start', z: 15.5, b: 500, c: 'mute' });
  slides.push({ part: 'p1', sub: 'Lineage map', title: 'Each paper solves the limit left before it (arrow labels);\n**balance, routing, width and memory branch off from 2024**', short: 'Lineage map',
    cues: [cue('How to read', 'Columns are branches and rows run roughly by year. "adopted" marks a model that uses the method as is; "part" marks a method built in as a component')],
    body: svg(120, 318, 1680, 714, G(.15, s) + G(.3, e) + G(.2, lg)) });
}
/* 통일 표기 */
slides.push({ part: 'p1', sub: 'Unified notation', title: 'Every MoE is read on the same data path and\n**expert grid**, coloring only the cells that change', short: 'Unified notation',
  cues: [],
  foot: foot('T: number of tokens, d: hidden width, E: number of routed experts, k: active experts per token, g: weight. A configuration is written as (E, k, number of shared, expert width ' + tex(String.raw`d_e`) + '). Grid weights are the example values from PART 3.'),
  body: cardS({ x: 120, y: 352, w: 1680, h: 360, d: .2, head: 'One MoE layer: score, pick k, compute, combine' }, sv(60, 76, 1500, 280, moePath({ shared: 1 })))
    + cardS({ x: 120, y: 732, w: 1680, h: 208, d: .4, cls: 'gl', head: 'Expert grid: cell = expert, width = expert width, dark cells = the k a token picks' },
      sv(260, 82, 1300, 110, egrid(120, 26, { E: 8, cw: 110, ch: 44, rows: [{ lab: 'The', sel: TOP[0], w: TW[0] }], nums: 1 })
        + egrid(1120, 26, { E: 0, cw: 50, ch: 44, sh: 1, rows: [{ sel: [] }] }) + T(1180, 56, 'shared (always on)', { a: 'start', z: 18, b: 700, c: 'amber' }))) });

mapSlide(MAPCFG, 'p1', 0, 'This deck’s papers change activation, router and experts\nin the FFN slot, plus **lookup tables by embedding and residual**', 'Structure map');

/* ---------- PART 2 활성화 ---------- */
mapSlide(MAPCFG, 'p2', 2, 'The activation branch changes\n**the activation and gate product** inside one expert', 'Activation map');
drv({ part: 'p2', sub: 'GELU: derivation', short: 'GELU derivation', steps: 2,
  title: 'ReLU cuts by sign and dropout ignores the input; GELU\nmerges them as **the expected value of a Φ(x) mask**',
  head: 'What if ReLU’s step mask 1[x > 0] becomes a probabilistic mask?',
  rows: [[tex(String.raw`\mathrm{ReLU}(x) = x \cdot \mathbf{1}[x > 0]`), 0, 100],
    [tex(String.raw`\mathrm{GELU}(x) = \mathbb{E}[\,m\,x\,],\quad m \sim \mathrm{Bernoulli}\big(\class{g}{\Phi(x)}\big)\ \Rightarrow\ x\,\Phi(x)`), 1, 110],
    [tex(String.raw`\mathrm{FFN}(x) = \class{g}{\mathrm{GELU}}(\class{dl_1_d}{x}\class{dl_d_4d}{W_1})\,\class{dl_4d_d}{W_2}\qquad \underbrace{\Phi}_{\text{standard normal CDF}}`), 2, 130]],
  z: 26, top: 90, cues: [],
  nar: [['p', 'ReLU is hard gating that multiplies by 0 or 1 from the input’s sign alone, with weak statistical motivation, and stochastic regularizers such as dropout act regardless of the input, so they evolved apart from nonlinearities. The paper gives no numbers for this. It predates the Transformer (2017)'],
    ['i', 'Merges ReLU (deterministic 0/1), dropout (random 0) and zoneout (random 1): multiply by <b class="g">a mask whose keep probability depends on the input value</b>, m ~ Bernoulli(Φ(x)), and use its expectation as the nonlinearity. The input is weighted by its value, not its sign']],
  foot: foot(paper('Gaussian Error Linear Units (GELUs)', 2016, '1606.08415') + '.') });
{
  const X = (v) => 60 + (v + 3) / 6 * 900, Y = (v) => 330 - v * 100;
  let s = axes(60, 30, 900, 400, [[-3, '−3'], [-2, '−2'], [-1, '−1'], [0, '0'], [1, '1'], [2, '2'], [3, '3']], [[-1, '−1'], [0, '0'], [1, '1'], [2, '2'], [3, '3']], X, Y, 'input x', 'activation output');
  const cv = (f) => [...Array(61).keys()].map((k) => { const v = -3 + k * .1; return [X(v), Y(f(v))]; });
  const Phi = (v) => .5 * (1 + Math.tanh(Math.sqrt(2 / Math.PI) * (v + .044715 * v * v * v)));
  s += poly(cv((v) => Math.max(0, v)), 'var(--mute)', 4, true) + poly(cv((v) => v * Phi(v)), NEW, 5) + poly(cv((v) => v * sig(v)), SUB, 4)
    + dot(X(-1), Y(-.159), NEW) + T(X(-1) - 14, Y(-.159) - 30, '−0.16', { a: 'end', z: 18, b: 800, c: 'g' }) + dot(X(-1), Y(-.269), SUB) + T(X(-1) + 10, Y(-.269) + 30, '−0.27', { a: 'start', z: 18, b: 800, c: 'amber' })
    + T(X(2.95), Y(3) - 16, 'ReLU', { a: 'end', z: 18, b: 800, c: 'mute' }) + T(X(2.2), Y(2.1) + 30, 'GELU  x·Φ(x)', { a: 'start', z: 18, b: 800, c: 'g' }) + T(X(1.3), Y(.95) + 40, 'SiLU  x·σ(x)', { a: 'start', z: 18, b: 800, c: 'amber' });
  slides.push({ part: 'p2', sub: 'GELU: curves', short: 'GELU figure',
    title: 'GELU and SiLU do not cut negative inputs to 0;\nthey leave **a small negative output**',
    cues: [],
    foot: foot('At x = −1, ' + tex(String.raw`\mathrm{GELU} = -\Phi(-1)\cdot 1 = -0.159`) + ', ' + tex(String.raw`\mathrm{SiLU} = -\sigma(-1) = -0.269`) + '. Curves use the tanh approximation.'),
    body: cardS({ x: 120, y: 352, w: 1680, h: 588, d: .2, head: 'What do the three activations output for the same input?' }, sv(330, 70, 1000, 500, s)) });
}
{
  const G3 = [['CIFAR-10 · 9-layer CNN error (%)', 8.41, 8.16, 7.89, 10], ['CIFAR-100 · WRN-40-4 error (%)', 22.98, 21.77, 20.74, 25]];
  const g = G3.map((r, i) => { const y = i * 190; return T(0, y + 18, r[0], { a: 'start', z: 18, b: 800, c: 'mute' }) + hb(200, y + 32, 720, 34, r[1], 0, r[4], 'var(--soft2)', 'ELU', r[1].toFixed(2))
    + hb(200, y + 74, 720, 34, r[2], 0, r[4], SUB, 'ReLU', r[2].toFixed(2)) + hb(200, y + 116, 720, 34, r[3], 0, r[4], NEW, 'GELU', r[3].toFixed(2)); }).join('');
  evid({ part: 'p2', sub: 'GELU: evidence', short: 'GELU evidence',
    title: 'With only the activation changed, GELU has\n**lower error than ReLU and ELU on all four tasks**',
    body: cardS({ x: 120, y: 352, w: 1180, h: 588, d: .2, head: 'Same architecture and learning-rate sweep, only the activation changed' }, sv(60, 84, 1060, 380, g)
      + src('TIMIT · Twitter POS are in the evidence card on the right')),
    nar: [['e', 'Controlled comparison (same architecture, learning rates {1e−3, 1e−4, 1e−5} swept, median of several runs). GELU / ReLU / ELU error: CIFAR-10 <b class="g">7.89</b> / 8.16 / 8.41%, CIFAR-100 <b class="g">20.74</b> / 21.77 / 22.98%, TIMIT 29.3 / 29.5 / 29.6%, Twitter POS 12.57 / 12.67 / 12.91%. No Transformer or language-model experiments'],
      ['l', 'The paper has no limitations section and tests only small MLPs and CNNs. In the later T5-Base controlled comparison of Shazeer 2020, GELU’s log-perplexity of 1.679 is no different from ReLU’s 1.677']],
    foot: foot(paper('Gaussian Error Linear Units (GELUs)', 2016, '1606.08415') + ' §3.3–§3.5. CIFAR-10 uses 3 runs. Bars start at 0.') });
}
drv({ part: 'p2', sub: 'SwiGLU: derivation', short: 'SwiGLU derivation', steps: 3,
  title: 'With no stated blocker, it moves GLU’s gate into the FFN\nand **cuts hidden width to 2/3 to match parameters**',
  head: 'What if a 2-matrix FFN’s activation becomes a product of two projections?',
  rows: [[tex(String.raw`\mathrm{FFN}(x) = \mathrm{ReLU}(\class{dl_1_d}{x}\class{dl_d_d-ff}{W_1})\,\class{dl_d-ff_d}{W_2}`), 0, 100],
    [tex(String.raw`\mathrm{FFN}_{\mathrm{SwiGLU}}(x) = \big(\mathrm{SiLU}(\class{dl_1_d}{x}\class{dl_d_d'-ff}{\class{g}{W_g}}) \odot \class{dl_1_d}{x}\class{dl_d_d'-ff}{\class{g}{W_u}}\big)\,\class{dl_d'-ff_d}{W_d}`), 1, 110],
    [tex(String.raw`\underbrace{2\, d\, d_{ff}}_{\text{2-matrix}} = \underbrace{3\, d\, d'_{ff}}_{\text{3-matrix}}\ \Rightarrow\ d'_{ff} = \tfrac23 d_{ff}`), 2, 130],
    [tex(String.raw`d_{ff} = 4d\ \Rightarrow\ d'_{ff} = \class{g}{8d/3}`), 3, 100]],
  z: 26, top: 84, fig: '<div class="abs" style="left:1200px;top:110px;width:430px">' + cardS({ x: 0, y: 0, w: 430, h: 200, d: .3, head: 'gate branch ' + tex(String.raw`W_g`) }, inner(24, 80, 380, 20, 'SiLU decides how much passes per element', 'b5'))
    + cardS({ x: 0, y: 226, w: 430, h: 200, d: .4, cls: 'gl', head: 'up branch ' + tex(String.raw`W_u`) }, inner(24, 80, 380, 20, 'linear values. After multiplying with the gate, ' + tex(String.raw`W_d`) + ' returns to d dimensions', 'b5')) + '</div>', cues: [],
  nar: [['p', 'The paper sets up no blocker. It only notes that the FFN uses ReLU and that GELU and Swish were proposed. The starting point is not a limit of GELU but moving <b class="g">GLU</b> (Dauphin 2016, a gated CNN language model) into the FFN'],
    ['i', 'Not stated in the paper: “We offer no explanation as to why these architectures seem to work; we attribute their success … to divine benevolence.” The later Kimi K3 also writes that a full explanation of the effect is open']],
  foot: foot(paper('GLU Variants Improve Transformer', 2020, '2002.05202') + '. ' + tex(String.raw`\mathrm{SiLU}(z) = z\,\sigma(z)`) + '.') });
{
  /* 상자 안에 기호, 상자 아래에 손글씨 크기 */
  const blk = (x, y, ws, c) => ws.map((w, i) => B(x + i * 230, y, 190, 50, c[i] ? NEW : 'var(--soft2)', c[i] ? 'var(--gs)' : 'var(--card)', 8) + ML(x + i * 230 + 95, y + 32, [].concat(Array.isArray(w) ? w[0] : w), { z: 19, b: 800, c: c[i] ? 'g' : 'ink' })
    + (Array.isArray(w) ? dimsvg(x + i * 230 + 95, y + 82, w[1], 24) : '')).join('');
  const WT = { 1: tex(String.raw`W_1`), 2: tex(String.raw`W_2`), g: tex(String.raw`W_g`), u: tex(String.raw`W_u`), d: tex(String.raw`W_d`) }, W_ = (n, r, c) => [WT[n], [String(r), String(c)]];
  let s = T(0, 30, '2-matrix FFN', { a: 'start', z: 21, b: 800 }) + T(0, 58, 'T5-Base, d = 768', { a: 'start', z: 16, b: 600, c: 'mute' })
    + blk(300, 10, [W_('1', 768, 3072), 'ReLU', W_('2', 3072, 768)], [0, 0, 0]) + AR(490, 35, 528, 35) + AR(720, 35, 758, 35) + T(1060, 42, '2 · 768 · 3072 = 4.72M', { a: 'start', z: 21, b: 800 });
  s += T(0, 236, 'SwiGLU FFN', { a: 'start', z: 21, b: 800, c: 'g' }) + ML(0, 264, [tex(String.raw`d'_{ff} = 2048`)], { a: 'start', z: 16, b: 600, c: 'mute' })
    + blk(300, 150, [W_('g', 768, 2048), 'SiLU'], [1, 0]) + AR(490, 175, 528, 175) + blk(300, 280, [W_('u', 768, 2048)], [1]) + '<circle cx="815" cy="240" r="20" style="fill:var(--card);stroke:var(--mute);stroke-width:2.5"/>' + T(815, 248, '⊙', { z: 24, b: 800, c: 'mute' })
    + AR(720, 175, 800, 225) + AR(490, 305, 800, 255) + AR(835, 240, 868, 240) + B(870, 215, 160, 50, 'var(--soft2)', 'var(--card)', 8) + ML(950, 247, [WT.d], { z: 19, b: 800 }) + dimsvg(950, 297, ['2048', '768'], 24) + T(1060, 248, '3 · 768 · 2048 = 4.72M', { a: 'start', z: 21, b: 800, c: 'g' });
  slides.push({ part: 'p2', sub: 'SwiGLU: three matrices', short: 'SwiGLU figure',
    title: 'Cutting the hidden width from 3072 to 2048 keeps\n**parameters at the same 4.72M with three matrices**',
    cues: [cue('adopted', 'The experts of later Mixtral, DeepSeek, Qwen and Kimi K2 also use this SwiGLU structure (Kimi K3 uses SiTU-GLU)')],
    foot: foot(tex(String.raw`2 \cdot 768 \cdot 3072 = 3 \cdot 768 \cdot 2048 = 4{,}718{,}592`) + '.'),
    body: cardS({ x: 120, y: 352, w: 1680, h: 588, d: .2, head: 'How do 2-matrix and 3-matrix FFNs differ at the same parameter budget?' }, sv(80, 140, 1520, 380, s)) });
}
{
  const R6 = [['ReLU', 1.677, 'var(--soft2)'], ['GELU', 1.679, 'var(--soft2)'], ['Swish', 1.683, 'var(--soft2)'], ['GLU', 1.663, SUB], ['GEGLU', 1.633, NEW], ['SwiGLU', 1.636, NEW]];
  const g = T(0, 20, 'held-out log-perplexity (lower is better)', { a: 'start', z: 18, b: 800, c: 'mute' }) + R6.map((r, i) => hb(160, 40 + i * 58, 760, 40, r[1], 1.6, 1.7, r[2], r[0], r[1].toFixed(3))).join('');
  evid({ part: 'p2', sub: 'SwiGLU: evidence', short: 'SwiGLU evidence',
    title: 'In T5-Base with parameters and compute matched,\nGLU variants **have 0.04 lower log-perplexity than ReLU**',
    body: cardS({ x: 120, y: 352, w: 1180, h: 588, d: .2, head: 'T5-Base, C4, 524,288 steps, only the FFN changed' }, sv(80, 84, 1040, 380, g)
      + src('Bars start at 1.60. Green: gate product + smooth activation (GEGLU · SwiGLU)')),
    nar: [['e', 'Controlled comparison: T5-Base, C4 span filling, 524,288 steps, batch 128, parameters and compute matched. Held-out log-perplexity ReLU 1.677, GELU 1.679, <b class="g">SwiGLU 1.636</b>. Four repeats at 65,536 steps: ReLU 1.997 (σ 0.005), SwiGLU 1.944 (σ 0.010). One fine-tune run: SuperGLUE average 72.76 → 74.56'],
      ['l', 'The paper says the fine-tune results are noisy with a single run. Later Kimi K3: both factors of SwiGLU are unbounded, so when large coordinates coincide, activation outliers appear and the overflow risk grows in low-precision arithmetic']],
    foot: foot(paper('GLU Variants Improve Transformer', 2020, '2002.05202') + ' §3.2 Table 1, §3.3 Table 2~4. 0.04 ≈ 1.677 − 1.636.') });
}

/* ---------- PART 3 초기 MoE ---------- */
mapSlide(MAPCFG, 'p3', 3, 'The MoE branch splits the FFN into\n**router, top-k, dispatch and experts** and changes each in turn', 'MoE map');
drv({ part: 'p3', sub: 'Sparsely-Gated MoE: derivation', short: 'SG-MoE derivation', steps: 3,
  title: 'Conditional computation was only theory; SG-MoE\n**skips zero-gate experts, growing only parameters**',
  head: 'What if one dense layer becomes many experts and a sparse gate?',
  rows: [[tex(String.raw`y = F(x)\qquad(\text{dense layer})`), 0, 90],
    [tex(String.raw`y = \sum_{i=1}^{n} \class{g}{G(x)_i}\, E_i(x),\qquad G(x)_i = 0\ \Rightarrow\ E_i\ \text{not computed}`), 1, 120],
    [tex(String.raw`G(x) = \mathrm{Softmax}\big(\mathrm{KeepTopK}(H(x), \class{g}{k})\big),\ \ H(x)_i = (\class{dl_1_d}{x}\class{dl_d_n}{W_g})_i + \epsilon\cdot \mathrm{Softplus}\big((\class{dl_1_d}{x}\class{dl_d_n}{W_{noise}})_i\big)`), 2, 110],
    [tex(String.raw`L_{\mathrm{importance}} = w \cdot \mathrm{CV}\Big(\textstyle\sum_{x} G(x)\Big)^2\qquad(\text{load has the same form})`), 3, 110]],
  z: 22, top: 84, cues: [],
  nar: [['p', 'When a dense model grows in size and data together, training cost grows roughly quadratically. Conditional computation was promising in theory but had never delivered; the paper blames inefficient GPU branching, shrinking per-expert batches, network bandwidth, auxiliary balance losses and small datasets'],
    ['i', 'Experts with gate value 0 are not computed, so <b class="g">more experts (parameters) still cost only k experts of compute per token</b>. The shrinking expert batch (about kb/n) is enlarged by mixing data and model parallelism']],
  foot: foot(paper('Outrageously Large Neural Networks: The Sparsely-Gated Mixture-of-Experts Layer', 2017, '1701.06538') + '. ' + tex(String.raw`\epsilon \sim \mathcal{N}(0,1)`) + ', CV: coefficient of variation. One MoE layer sits between LSTM layers.') });
{
  const cs = 76, x0 = 150, y0 = 40; let s = '';
  for (let j = 0; j < 8; j++) s += T(x0 + j * cs + cs / 2, y0 - 12, 'E' + (j + 1), { z: 16, b: 700, c: 'mute' });
  SP.forEach((r, i) => { s += T(x0 - 16, y0 + i * 50 + 32, TOK[i], { a: 'end', z: 19, b: 800 });
    r.forEach((v, j) => { s += cell(x0 + j * cs, y0 + i * 50, cs, 48, v * 1.6, v.toFixed(2), 'var(--mute)'); }); });
  let s1 = ''; TOP.forEach((t, i) => { t.forEach((j, q) => { s1 += '<rect x="' + (x0 + j * cs - 2) + '" y="' + (y0 + i * 50 - 2) + '" width="' + (cs + 2) + '" height="52" rx="4" style="fill:none;stroke:' + (q ? SUB : NEW) + ';stroke-width:3.5"/>'; });
    s1 += ML(x0 + 8 * cs + 24, y0 + i * 50 + 32, [TW[i][0] + ' · ' + TW[i][1]], { a: 'start', z: 18, b: 800, c: 'g' }); });
  s1 += T(x0 + 8 * cs + 24, y0 - 12, 'top-2 weights', { a: 'start', z: 16, b: 700, c: 'g' });
  const bx = 1060, by = 340; let s2 = T(bx, y0 - 12, 'assignments per expert (12 slots)', { a: 'start', z: 16, b: 700, c: 'mute' });
  LOAD.forEach((v, j) => { const h = v * 70; s2 += '<rect x="' + (bx + j * 44) + '" y="' + (by - h) + '" width="34" height="' + h + '" rx="3" style="fill:' + (v > 2 ? SUB : 'var(--soft2)') + '"/>' + T(bx + j * 44 + 17, by - h - 8, String(v), { z: 17, b: 800, c: v > 2 ? 'amber' : 'ink' }) + T(bx + j * 44 + 17, by + 22, String(j + 1), { z: 14, b: 700, c: 'mute' }); });
  s2 += L(bx - 4, by - 105, bx + 350, by - 105, 'stroke:var(--mute);stroke-width:2;stroke-dasharray:6 5') + T(bx + 350, by - 112, 'mean 1.5', { a: 'end', z: 16, b: 700, c: 'mute' });
  slides.push({ part: 'p3', sub: 'Example: top-2 of 6 tokens', short: 'top-k example', steps: 2,
    title: 'When 6 tokens each pick 2 of 8 experts,\n**3 crowd onto E1 and the rest get 1–2**',
    cues: [],
    foot: foot('Example scores (softmax). Weights rescale the two picked scores to sum to 1 (e.g. ' + tex(String.raw`0.45/(0.45+0.22) = 0.67`) + '). Mean load ' + tex(String.raw`6 \cdot 2 / 8 = 1.5`) + '.'),
    body: cardS({ x: 120, y: 352, w: 1680, h: 588, d: .2, head: 'router scores → top-2 per token → load per expert' }, sv(40, 90, 1600, 480, s + Gs(1, s1) + Gs(2, s2))) });
}
{
  const g = T(0, 20, 'test perplexity (about 8M ops/timestep)', { a: 'start', z: 18, b: 800, c: 'mute' })
    + [['4xLSTM-512 (dense)', 46.0, 'var(--soft2)'], ['MoE-32', 39.7, SUB], ['MoE-256', 35.7, SUB], ['MoE-4096-h', 34.1, NEW]].map((r, i) => hb(240, 40 + i * 52, 680, 36, r[1], 0, 50, r[2], r[0], r[1].toFixed(1))).join('')
    + T(0, 278, 'MoE-256 without balance loss: max / mean load', { a: 'start', z: 18, b: 800, c: 'mute' })
    + hb(240, 298, 680, 36, 17.80, 0, 20, SUB, 'no balance loss', '17.80') + hb(240, 346, 680, 36, 1.14, 0, 20, NEW, 'importance · load 0.1', '1.14');
  evid({ part: 'p3', sub: 'Sparsely-Gated MoE: evidence', short: 'SG-MoE evidence',
    title: 'On 1B Word at matched compute, 4,096 experts\n**take perplexity from 46.0 to 34.1**',
    body: cardS({ x: 120, y: 352, w: 1180, h: 588, d: .2, head: 'Same compute, only the expert count and balance loss changed' }, sv(60, 84, 1060, 400, g) + src('Bars start at 0', 500)),
    nar: [['e', 'Controlled comparison: 1B Word, compute matched at about 8M ops/timestep, 10 epochs. Test perplexity 4xLSTM-512 46.0, MoE-32 39.7, MoE-256 35.7, <b class="g">MoE-4096-h 34.1</b> (24% lower). Balance loss ablation (MoE-256): without the losses, perplexity 39.8 · max/mean load 17.80; with both at 0.1, 35.6 · 1.14'],
      ['l', 'On 1B Word, returns diminish once the MoE layer exceeds 1B parameters; on 100B words, 65,536 experts (68B) is best and 131,072 is worse (“too much sparsity”). GPU efficiency is below the baseline. The later GShard takes up naive top-k’s load imbalance, citing this paper']],
    foot: foot(paper('Outrageously Large Neural Networks', 2017, '1701.06538') + ' §5.1 Figure 2, Appendix C Table 7, Appendix A Table 6, §5.2.') });
}
drv({ part: 'p3', sub: 'GShard: derivation', short: 'GShard derivation', steps: 3,
  title: 'A dense 2.3B took 235.5 core-years, so GShard\n**makes the FFN a top-2 MoE; compute grows sublinearly**',
  head: 'How to turn the Transformer FFN into a top-2 MoE and tie down the load?',
  rows: [[tex(String.raw`y_s = \sum_{e=1}^{E} G_{s,e}\, \mathrm{FFN}_e(x_s),\quad G_{s,\cdot}\ \text{ nonzero entries} \le \class{g}{2}`), 0, 100],
    [tex(String.raw`g_1 \leftarrow \frac{g_1}{g_1 + g_2},\ \ g_2 \leftarrow \frac{g_2}{g_1 + g_2},\quad \text{tokens per expert} \le \class{g}{C}`), 1, 110],
    [tex(String.raw`\frac1E \sum_{e} \Big(\frac{c_e}{S}\Big)^2\ \rightarrow\ \ell_{aux} = \frac1E \sum_{e} \frac{c_e}{S}\cdot \underbrace{\class{g}{m_e}}_{\text{mean gate}}`), 2, 140],
    [tex(String.raw`L = \ell_{nll} + k\cdot \ell_{aux}`), 3, 90]],
  z: 26, top: 84, fig: '<div class="abs" style="left:1200px;top:110px;width:430px">' + cardS({ x: 0, y: 0, w: 430, h: 200, d: .3, head: tex(String.raw`c_e / S`) }, inner(24, 80, 380, 20, 'share of a group’s S tokens sent to expert e. Not differentiable (top-2)', 'b5'))
    + cardS({ x: 0, y: 226, w: 430, h: 200, d: .4, cls: 'gl', head: tex(String.raw`m_e`) }, inner(24, 80, 380, 20, 'mean gate of e. Swapping one factor for this makes it differentiable', 'b5')) + '</div>', cues: [],
  nar: [['p', 'Making a dense model deeper or wider grows step time at least linearly, and model parallelism turns superlinear through communication and idling. A dense 96-layer 2.3B took 6 weeks on 2048 TPU v3 cores, <b class="am">235.5 core-years</b>. Shazeer 2017’s naive top-k causes load imbalance and sequential gating leaves devices idle'],
    ['i', 'Turning every other FFN into an MoE and sending each token to at most 2 experts makes compute per token almost independent of the expert count, so <b class="g">compute cost grows sublinearly with model size</b>. Only experts are split across devices, and per-group capacity parallelizes gating']],
  foot: foot(paper('GShard: Scaling Giant Models with Conditional Computation and Automatic Sharding', 2020, '2006.16668') + '.') });
{
  const C = 2, ox = 0, bw = 180, bh = 76; let s = '';
  const q = [[], [], [], [], [], [], [], []]; [0, 1].forEach((r) => TOP.forEach((t, i) => q[t[r]].push(i)));
  q.forEach((lst, j) => { const x = ox + j * 200; s += T(x + bw / 2, 74, 'E' + (j + 1), { z: 22, b: 800 });
    for (let k = 0; k < C; k++) s += B(x, 96 + k * 88, bw, bh, 'var(--soft2)', 'var(--card)', 6);
    lst.forEach((ti, k) => { const over = k >= C, y = 96 + k * 88; s += over ? B(x, y, bw, bh, SUB, 'var(--soft)', 6, true) + T(x + bw / 2, y + 46, TOK[ti] + ' (overflow)', { z: 21, b: 800, c: 'amber' }) : B(x + 5, y + 5, bw - 10, bh - 10, 'var(--ink)', 'var(--ink)', 5) + T(x + bw / 2, y + 46, TOK[ti], { z: 22, b: 800, c: 'bg' }); }); });

  evid({ part: 'p3', sub: 'GShard: capacity and evidence', short: 'GShard evidence',
    title: 'A 600B MoE whose capacity drops only overflow reaches\n**BLEU 44.3 with about 1/10 the core-years of dense 2.3B**',
    cues: [cue('trade-off', 'A larger C means less overflow but more compute and memory for empty slots (as the Switch paper explains in §2.2)')],
    body: cardS({ x: 120, y: 352, w: 1180, h: 588, d: .2, head: 'What if an expert with 2 slots gets 3 first-choice assignments?' }, inner(40, 84, 1100, 18, 'capacity C = 2. First choices fill first, then second choices', 'b7 m') + svk(40, 100, 1600, 350, .69, s)
      + inner(40, 380, 1100, 21, 'the (5th token) loses its first-choice slot in E1 and <b class="g">only its second-choice E7 share (0.42) is computed</b>', 'b5') + inner(40, 424, 1100, 21, 'only a token that overflows both experts passes through the residual alone', 'b5 m')),
    nar: [['e', '<b class="am">No controlled comparison</b> (no design comparison of gating, capacity or aux loss). Headline (Table 3, 100→En translation, 1T tokens): MoE with 2048 experts, 36 layers, 600B reaches average BLEU <b class="g">44.3</b> on 2048 cores in 4 days (22.4 core-years); dense 96-layer 2.3B reaches 36.9 in about 235.5 core-years. Not a compute-matched comparison'],
      ['l', 'For training stability both weights and activations were trained in float32, and a 1T model (60 layers) with bfloat16 activations was dropped from the results for numerical instability. More experts give diminishing returns (12 layers, 128 → 512 +3.3 BLEU, 512 → 2048 +1.3). Experts stay FFN-sized (the later DeepSeekMoE calls this mixed, redundant knowledge)']],
    foot: foot('Example assignments from the previous slide. C = 2 is an example value (mean load 1.5). The GShard paper uses ' + tex(String.raw`C \approx 2N/(G\cdot E)`) + ' per group and sends the second choice with probability ' + tex(String.raw`2 g_2`) + ' (not drawn). 1/10 ≈ 22.4 / 235.5. ' + paper('GShard', 2020, '2006.16668') + ' §2.2 Algorithm 1, §4 Table 3.') });
}
drv({ part: 'p3', sub: 'Switch: derivation', short: 'Switch derivation', steps: 3,
  title: 'Stuck on a k > 1 conjecture and float32 training, Switch\n**picks one expert to cut router and communication cost**',
  head: 'What if GShard’s top-2 becomes top-1 with a matching aux loss?',
  rows: [[tex(String.raw`\ell_{aux} = \frac1E \sum_e \frac{c_e}{S}\, m_e\qquad(\text{GShard})`), 0, 100],
    [tex(String.raw`y = p_{i^*}(x)\, E_{i^*}(x),\qquad i^* = \arg\max_i p_i(x)\qquad(\class{g}{\text{top-1}})`), 1, 100],
    [tex(String.raw`L_{aux} = \alpha \cdot E \cdot \sum_{i=1}^{E} \class{g}{f_i}\, \class{am}{P_i},\quad f_i = \tfrac1T \textstyle\sum_x \mathbf{1}[i^*(x) = i],\ \ P_i = \tfrac1T \sum_x p_i(x)`), 2, 110],
    [tex(String.raw`f_i = P_i = 1/E\ \Rightarrow\ L_{aux} = \alpha\qquad(\text{minimal when uniform})`), 3, 100]],
  z: 25, top: 84, fig: '<div class="abs" style="left:1240px;top:110px;width:400px">' + cardS({ x: 0, y: 0, w: 400, h: 200, d: .3, head: 'f: actual share' }, inner(24, 80, 350, 20, 'counted by argmax. Not differentiable', 'b5 g'))
    + cardS({ x: 0, y: 226, w: 400, h: 200, d: .4, head: 'P: mean probability' }, inner(24, 80, 350, 20, 'comes from softmax, so gradients flow', 'b5 am')) + '</div>', fw: 400, cues: [],
  nar: [['p', 'MoE was not widely used because of complexity, communication cost and training instability. Switch writes that “Shazeer 2017 conjectured that k > 1 was necessary”, but the 2017 paper has no such sentence (<b class="am">Switch’s restatement</b>). GShard trained entirely in float32 because of instability'],
    ['i', 'Even when a token goes to only one expert, the gate value ' + tex(String.raw`p_i(x)`) + ' multiplies the output, so the router stays differentiable and quality holds. Router compute drops and <b class="g">expert capacity can be at least halved</b>, cutting communication too']],
  foot: foot(paper('Switch Transformers', 2021, '2101.03961') + '. The paper’s symbol N (number of experts) = E. Merging the aux loss into one term follows Shazeer 2018 and GShard. Switch sets f to the top-1 assignment share and multiplies by N so the loss does not depend on the expert count.') });
{
  const LA = tex(String.raw`L_{aux}`), CS = [['uniform', [.25, .25, .25, .25], [.25, .25, .25, .25], '1.00α'], ['skewed', [.5, .5, 0, 0], [.4, .4, .1, .1], '1.60α'], ['collapsed', [1, 0, 0, 0], [.7, .1, .1, .1], '2.80α']];
  let s = ''; CS.forEach((c, k) => { const x = k * 500; s += T(x + 190, 24, c[0], { z: 21, b: 800 }) + L(x, 300, x + 400, 300, 'stroke:var(--mute);stroke-width:1.5');
    for (let i = 0; i < 4; i++) { const xx = x + 20 + i * 96; s += '<rect x="' + xx + '" y="' + (300 - c[1][i] * 220).toFixed(1) + '" width="36" height="' + Math.max(1, c[1][i] * 220).toFixed(1) + '" rx="3" style="fill:' + NEW + '"/>'
      + '<rect x="' + (xx + 40) + '" y="' + (300 - c[2][i] * 220).toFixed(1) + '" width="36" height="' + Math.max(1, c[2][i] * 220).toFixed(1) + '" rx="3" style="fill:' + SUB + '"/>' + T(xx + 38, 326, 'E' + (i + 1), { z: 15, b: 700, c: 'mute' }); }
    s += ML(x + 190, 380, [LA, ' = ' + c[3]], { z: 26, b: 800, c: k ? 'amber' : 'g' }); });
  s += B(0, 420, 22, 18, NEW, NEW, 4) + T(32, 436, 'f: assignment share', { a: 'start', z: 18, b: 600 }) + B(240, 420, 22, 18, SUB, SUB, 4) + T(272, 436, 'P: mean probability', { a: 'start', z: 18, b: 600 });
  slides.push({ part: 'p3', sub: 'Switch: f · P', short: 'aux loss figure',
    title: 'The more f and P pile onto the same expert,\n**the more the aux loss grows, from α to 2.8α**',
    cues: [cue('coefficient', 'The paper swept α and set it to 10⁻²')],
    foot: foot('E = 4 example values. ' + tex(String.raw`4\,(0.5\cdot 0.4 \cdot 2) = 1.6`) + ', ' + tex(String.raw`4\,(1 \cdot 0.7) = 2.8`) + '.'),
    body: cardS({ x: 120, y: 352, w: 1680, h: 588, d: .2, head: 'With 4 experts, how does ' + tex(String.raw`E\sum f_i P_i`) + ' change as the f and P distributions change?' }, sv(160, 80, 1400, 460, s)) });
}
{
  /* Table 1: CF별 (top-2 MoE, Switch) 쌍. 품질은 neg. log perp.(클수록 좋음), 시간은 −1.50 도달 시간(h) */
  const CF = [['CF 1.0', -1.572, -1.561, 80.1, 62.8], ['CF 1.25', -1.559, -1.553, 80.7, 65.0], ['CF 2.0', -1.547, -1.554, 68.7, 72.8]];
  const panel = (x, lab, i0, mn, mx, fmt, better) => T(x, 20, lab, { a: 'start', z: 18, b: 800, c: 'mute' }) + CF.map((r, k) => { const y = 44 + k * 120, sw = better(r[i0 + 1], r[i0]);
    return T(x, y + 22, r[0], { a: 'start', z: 18, b: 800 }) + hb(x + 160, y + 34, 300, 30, r[i0], mn, mx, 'var(--soft2)', 'top-2', fmt(r[i0])) + hb(x + 160, y + 70, 300, 30, r[i0 + 1], mn, mx, sw ? NEW : SUB, 'Switch', fmt(r[i0 + 1])); }).join('');
  const q = panel(0, 'quality, neg. log perp. (higher is better)', 1, -1.60, -1.54, (v) => v.toFixed(3), (a, b) => a > b), t = panel(560, 'hours to reach −1.50 (shorter is better)', 3, 0, 90, (v) => v.toFixed(1), (a, b) => a < b);
  evid({ part: 'p3', sub: 'Switch: belief and counterexample', short: 'Switch counterexample',
    title: 'Belief: training a router needs k > 1 experts\n→ Switch: **at CF ≤ 1.25, top-1 wins on quality and time**',
    body: cardS({ x: 120, y: 352, w: 1180, h: 588, d: .2, head: '128 experts on the same 32 TPUv3 cores: top-2 vs top-1' }, sv(40, 80, 1100, 400, q + t)
      + src('Belief (paper §2.1): “Shazeer et al. (2017) conjectured that routing to k > 1 experts was necessary …”. The 2017 paper has no such sentence; it is a conjecture as Switch restates it. Quality bars start at −1.60', 486)),
    nar: [['e', 'Controlled comparison: 128 experts, 32 TPUv3 cores, C4, 100k steps. Only Switch is FLOP-matched to T5-Base (top-2 uses more FLOPs). Neg. log perp. of top-2 / Switch: CF 1.0 −1.572 / <b class="g">−1.561</b>, CF 1.25 −1.559 / −1.553, CF 2.0 −1.547 / −1.554 (top-2 ahead). Headline: up to 7× faster pre-training than T5-Base on the same compute'],
      ['l', 'The stabilization tricks were not enough for Switch-XXL (“this remains unsolved”), which did not finish 1M steps. The 1.6T Switch-C scores below the smaller Switch-XXL on SQuAD (87.7 vs 89.6). ST-MoE reverses the top-1 advice again at larger scale']],
    foot: foot(paper('Switch Transformers', 2021, '2101.03961') + ' §2.3 Table 1, §5.6, §8. ST-MoE’s re-reversal is arXiv:2202.08906 §5.2 Table 8.') });
}
drv({ part: 'p3', sub: 'ST-MoE: derivation', short: 'ST-MoE derivation', steps: 2,
  title: 'Switch-XXL diverged even with a float32 router, so\nST-MoE **adds a z-loss that penalizes router logit size**',
  head: 'What if raising only the router to float32 still diverges at the largest scale?',
  rows: [[tex(String.raw`L_{tot} = L_{CE} + c_B\, L_B\qquad(\text{balance loss})`), 0, 100],
    [tex(String.raw`L_{tot} = L_{CE} + c_B\, L_B + \class{g}{c_z\, L_z},\qquad c_z = 0.001`), 1, 100],
    [tex(String.raw`L_z = \frac1B \sum_{i=1}^{B} \Big(\underbrace{\log \sum_{j=1}^{E} e^{x_j^{(i)}}}_{\text{logit size} \approx \max_j x_j}\Big)^2`), 2, 170]],
  z: 26, top: 84, cues: [],
  nar: [['p', 'Switch-1.6T pre-trained 4× faster but trailed smaller models after fine-tuning, and Switch-XXL hit instabilities unseen at small scale. Selective precision with <b class="am">only the router in float32</b> is not enough at the largest scale, and other stabilizers cost a lot of quality'],
    ['i', 'The router uses exp, so with large logits bfloat16 rounding error changes the softmax output a lot (rounding logit 128.5 to 128 changes the output by 36%). Penalizing the squared logsumexp of the logits <b class="g">keeps logits small and shrinks rounding error</b>']],
  foot: foot(paper('ST-MoE: Designing Stable and Transferable Sparse Expert Models', 2022, '2202.08906') + '. B: number of tokens.') });
{
  const ZL = tex(String.raw`z = \log\sum_j e^{x_j}`), Z2 = tex(String.raw`z^2`), D = [[1, [.453, .075, .034, .225, .055, .017, .101, .041], 2.89, 8.37], [2, [.739, .02, .004, .182, .011, .001, .037, .006], 4.50, 20.28], [4, [.94, .001, 0, .057, 0, 0, .002, 0], 8.46, 71.61]];
  let s = ''; D.forEach((d, k) => { const x = k * 470; s += T(x + 180, 24, 'logit × ' + d[0], { z: 21, b: 800, c: k ? 'amber' : 'ink' }) + L(x, 260, x + 370, 260, 'stroke:var(--mute);stroke-width:1.5');
    d[1].forEach((v, j) => { s += '<rect x="' + (x + 8 + j * 45) + '" y="' + (260 - v * 200).toFixed(1) + '" width="34" height="' + Math.max(1, v * 200).toFixed(1) + '" rx="3" style="fill:' + (k ? SUB : 'var(--mute)') + '"/>' + T(x + 25 + j * 45, 284, String(j + 1), { z: 14, b: 700, c: 'mute' }); });
    s += T(x + 25, 260 - d[1][0] * 200 - 10, d[1][0].toFixed(2), { z: 17, b: 800 }) + ML(x + 180, 340, [ZL, ' = ' + d[2].toFixed(2)], { z: 20, b: 700 }) + ML(x + 180, 384, [Z2, ' = ' + d[3].toFixed(2)], { z: 24, b: 800, c: k ? 'amber' : 'ink' }); });
  slides.push({ part: 'p3', sub: 'ST-MoE: logit size', short: 'z-loss figure',
    title: 'Scaling the logits 4× piles the softmax onto one expert\nand **grows the z-loss term from 8.4 to 71.6**',
    cues: [],
    foot: foot('Computed by multiplying the example logits of the first token ("The") ' + tex(String.raw`[2.1, 0.3, -0.5, 1.4, 0, -1.2, 0.6, -0.3]`) + ' by a factor.'),
    body: cardS({ x: 120, y: 352, w: 1680, h: 588, d: .2, head: 'What happens to router output and z-loss when only the logits’ size grows?' }, sv(160, 90, 1400, 420, s)) });
}
{
  const R = [['stabilizer', 'stable runs', 'neg. log perp.'], ['baseline', '4 / 6', '−1.755 ± 0.02'], ['update clipping', '3 / 3', '−4.206 ± 0.17'], ['remove GEGLU', '3 / 3', '−1.849'], ['dropout 0.1', '3 / 3', '−1.822'], ['router z-loss', '3 / 3', '−1.741 ± 0.02']];
  evid({ part: 'p3', sub: 'ST-MoE: belief and evidence', short: 'ST-MoE evidence',
    title: 'Belief: stability costs quality\n→ ST-MoE: **z-loss is stable in all 3 runs and keeps quality**',
    body: table(120, 352, [420, 340, 380], R, 64, 20, (i) => i === 5, .2)
      + cardS({ x: 120, y: 772, w: 1180, h: 168, d: .3 }, inner(40, 40, 1100, 18, 'Belief (paper §3): stabilizers “often come at an untenable expense to model quality”. Other stabilizers under the same conditions are all 3/3 stable but lose quality', 'b5 m')),
    nar: [['e', 'Controlled comparison (Table 4): a sparse model FLOP-matched to T5-XL (32 experts, MoE every 4th FFN, train CF 1.25), mC4, 20k steps, 3 seeds. Baseline 4/6 stable at −1.755 ± 0.02, <b class="g">z-loss 3/3 at −1.741 ± 0.02</b>. The 0.014 gap is below the standard deviation, so it reads as “quality kept”'],
      ['l', 'Multilingual pre-training gains less speedup and is less stable, and encoder-decoder and deeper models are less stable. A z-loss on the attention softmax is future work. Sparse models overfit easily and are no better than dense on CB and WSC']],
    foot: foot(paper('ST-MoE', 2022, '2202.08906') + ' §3, Table 2~4, §9. 0.014 = 1.755 − 1.741.') });
}

/* ---------- PART 3 이어서: coarse → fine ---------- */
drv({ part: 'p3', sub: 'Mixtral: derivation · evidence', short: 'Mixtral', steps: 2,
  title: 'Aiming at an open SOTA-class MoE, not a prior limit,\nMixtral **beats Llama 2 70B on MMLU with 13B active**',
  head: 'What if, unlike GShard, every FFN becomes 8 SwiGLU experts?',
  rows: [[tex(String.raw`y = \sum_i G(x)_i\, E_i(x)\qquad(\text{GShard: every other FFN, top-2})`), 0, 100],
    [tex(String.raw`y = \sum_{i=0}^{7} \mathrm{Softmax}\big(\mathrm{Top2}(\class{dl_1_d}{x}\,\class{dl_d_8}{W_g})\big)_i \cdot \class{g}{\mathrm{SwiGLU}_i}(x)`), 1, 110],
    [tex(String.raw`(E, k, \text{shared}, d_e) = (8,\ 2,\ 0,\ 14336)`), 2, 100]],
  z: 26, top: 84, fig: sv(1100, 100, 560, 440, T(250, 20, 'expert grid (E = 8, k = 2)', { z: 18, b: 800 }) + egrid(30, 60, { E: 8, cw: 56, ch: 48, rows: [{ sel: TOP[0], w: TW[0] }, { sel: TOP[3], w: TW[3] }], nums: 1 })
    + T(250, 230, 'one cell = the size of one dense FFN', { z: 17, b: 700, c: 'mute' }) + T(250, 262, '2 active cells = 2× the FFN of the same dense skeleton', { z: 17, b: 700, c: 'mute' })), fw: 560, fk: .62, nlw: 740, zr: .78, nz: 18,
  cues: [cue('not disclosed', 'The paper does not say whether it uses aux loss, capacity or token dropping')],
  nar: [['p', 'The paper names no prior limit. The motivation is MoE’s general advantage; the goal is the first SOTA-class open MoE'],
    ['i', 'No explicit insight. Closest: growing n with K fixed adds parameters at the same compute'],
    ['e', '<b class="am">No controlled comparison</b>. Headline: 13B active (47B total) vs Llama 2 70B: MMLU 70.6 vs 69.9, MBPP 60.7 vs 49.8 (own eval). Token count not disclosed'],
    ['l', 'Memory scales with the 47B total, suiting batch use. No topic specialization in routing']],
  foot: foot(paper('Mixtral of Experts', 2024, '2401.04088') + ' §2.1, §3 Table 2, §5. The gate formula is cited from Shazeer 2017 in the paper. Grid weights are the example values from PART 3.') });
drv({ part: 'p3', sub: 'DeepSeekMoE: derivation', short: 'DeepSeekMoE derivation', steps: 3,
  title: '8–16 FFN-size experts mix and duplicate knowledge, so\nDeepSeekMoE **splits experts m ways and adds shared ones**',
  head: 'How to raise expert specialization at the same parameters and compute?',
  rows: [[tex(String.raw`h = u + \sum_{i=1}^{N} g_i\, \mathrm{FFN}_i(u),\qquad g_i \ne 0\ \text{for } K\text{ experts}`), 0, 100],
    [tex(String.raw`N \to \class{g}{m}N\ \text{experts (width } d_e/m),\qquad K \to \class{g}{m}K`), 1, 100],
    [tex(String.raw`h = u + \underbrace{\sum_{i=1}^{K_s} \class{am}{\mathrm{FFN}_i(u)}}_{\text{shared, always}} + \underbrace{\sum_{i=K_s+1}^{mN} g_i\, \mathrm{FFN}_i(u)}_{g_i \ne 0\ \text{for } mK - K_s\text{ experts}}`), 2, 170]],
  z: 26, top: 84, cues: [],
  nar: [['p', 'Conventional MoE like GShard (expert = FFN size, top-1 or 2, 8–16 experts) has two problems that block specialization: <b class="am">knowledge hybridity</b>, where one expert holds many kinds of knowledge, and <b class="am">redundancy</b>, where several experts learn the same common knowledge. The paper states this as a hypothesis without numbers'],
    ['i', 'Splitting experts and turning on proportionally more of them greatly increases active combinations at the same parameters and compute (120 → about 4.4 billion), so knowledge is stored in finer pieces, and always-on <b class="g">shared experts take the common knowledge</b>, reducing redundancy among routed experts']],
  foot: foot(paper('DeepSeekMoE: Towards Ultimate Expert Specialization in Mixture-of-Experts Language Models', 2024, '2401.06066') + ' §3.1 · §3.2 eqs. (6)–(11). u: MoE input.') });
{
  const lt = (y, t, c, z) => T(24, y, t, { a: 'start', z: z || 18, b: z ? 800 : 600, c: c || 'mute' });
  const B1 = lt(30, '16 experts · one cell = one FFN') + egrid(24, 48, { E: 16, cw: 44, g: 4, ch: 48, rows: [{ sel: [2, 9] }] }) + lt(140, 'pick 2 → C(16, 2) = 120 combinations', 'ink', 21)
    + lt(220, 'Paper’s hypothesis: one expert mixes several kinds of knowledge') + lt(250, 'and several experts learn the same common knowledge') + lt(340, 'active width = 2 dense FFNs', 'ink', 21);
  const A1 = lt(30, '64 experts (m = 4) · one cell = 1/4 FFN') + egrid(24, 48, { E: 64, cw: 8, g: 4, ch: 48, rows: [{ sel: [1, 9, 11, 36, 38, 39, 50, 60], c: NEW }] }) + lt(140, 'pick 8 → C(64, 8) ≈ 4.4 billion', 'g', 21)
    + egrid(24, 168, { E: 63, cw: 8, g: 4, sh: 1, ch: 48, rows: [{ sel: [3, 9, 20, 30, 33, 47, 58], c: NEW }] }) + lt(250, '+ shared: 1 always on, pick 7 of 63', 'amber', 19) + lt(340, 'active width = 2 dense FFNs (unchanged)', 'ink', 21);
  principle({ part: 'p3', sub: 'DeepSeekMoE: combinations and shared', short: 'DeepSeekMoE figure', labs: ['Before', 'After', 'Unchanged'],
    title: 'With the same active width, picking 8 of 64\n**grows combinations from 120 to 4.4 billion**', metric: 'Pile loss (lower is better)',
    B: { h: 'Convention: 2 of 16 FFN-sized experts', fig: B1, v: 1.867, t: '1.867' }, A: { h: 'DeepSeekMoE: 8 of 64 pieces, 1 shared', fig: A1, v: 1.808, t: '1.808' },
    keep: 'Active width (2 dense FFNs) and total parameters stay; only the number of ways to pick grows',
    foot: foot(tex(String.raw`\binom{16}{2} = 120,\ \binom{64}{8} = 4{,}426{,}165{,}368`) + '. The top two rows are the example in paper §3.1; the shared row, C(63, 7), is the 2B setting of §4.2. Dark cells are an example selection. Bars: §4.2 Table 1, GShard (top-2) vs DeepSeekMoE (2.0B total · 0.3B active, 100B tokens). Bars start at 0.') });
}
{
  const g = T(0, 20, '2.0B total · 0.3B active, 100B tokens: Pile loss (lower is better)', { a: 'start', z: 18, b: 800, c: 'mute' })
    + [['GShard (top-2)', 1.867, SUB], ['GShard × 1.5', 1.808, 'var(--soft2)'], ['DeepSeekMoE', 1.808, NEW]].map((r, i) => hb(380, 44 + i * 60, 560, 40, r[1], 1.7, 2.5, r[2], r[0], r[1].toFixed(3))).join('')
    + T(0, 260, 'shared off, one more routed on', { a: 'start', z: 18, b: 800, c: 'mute' })
    + hb(380, 284, 560, 40, 1.808, 1.7, 2.5, NEW, 'shared 1 + routed 7', '1.808') + hb(380, 336, 560, 40, 2.414, 1.7, 2.5, SUB, 'shared 0 + routed 8', '2.414');
  evid({ part: 'p3', sub: 'DeepSeekMoE: evidence', short: 'DeepSeekMoE evidence',
    title: 'At the parameters and compute of FFN-size top-2 experts,\nDeepSeekMoE **matches the Pile loss of a 1.5× GShard**',
    body: cardS({ x: 120, y: 352, w: 1180, h: 588, d: .2, head: 'Same corpus and hyperparameters, only the MoE structure changed' }, sv(60, 84, 1060, 400, g) + src('Bars start at 1.70', 500)),
    nar: [['e', 'Controlled comparison: same corpus and hyperparameters, 100B tokens, 2.0B total · 0.3B active. GShard vs DeepSeekMoE: Pile loss 1.867 vs <b class="g">1.808</b>, HellaSwag 50.5 vs 54.8, TriviaQA 10.2 vs 16.6. GShard×1.5, with 1.5× the parameters and compute, also reaches 1.808. Turning shared off and one more routed on: 1.808 → 2.414'],
      ['l', 'At 16B it does not split finer, fearing the compute inefficiency of tiny experts. A larger balance loss coefficient hurts quality, so it was lowered to 0.001.']],
    foot: foot(paper('DeepSeekMoE', 2024, '2401.06066') + ' §4.2 Table 1, §4.5, §5.1.2, §3.3.') });
}
drv({ part: 'p3', sub: 'Fine-grained MoE scaling law: derivation', short: 'granularity derivation', steps: 2,
  title: 'Blaming “MoE gains vanish at scale” on assuming G = 1,\nit builds **a scaling law with expert granularity G**',
  head: 'What if a Chinchilla-style law includes G, how finely experts are split?',
  rows: [[tex(String.raw`G = \frac{d_{ff}}{d_{expert}},\qquad N_{expert} = G \cdot E\qquad(G = 1:\ \text{expert} = \text{FFN size})`), 0, 110],
    [tex(String.raw`L(N, D) = c + \frac{a}{N^{\alpha}} + \frac{b}{D^{\beta}}`), 1, 110],
    [tex(String.raw`L(N, D, \class{g}{G}) = c + \Big(\frac{g}{\class{g}{G}^{\gamma}} + a\Big)\frac{1}{N^{\alpha}} + \frac{b}{D^{\beta}}`), 2, 120]],
  z: 26, top: 90, cues: [],
  nar: [['p', 'Earlier work said the efficiency gap between MoE and dense narrows at scale (Artetxe 2022) or that dense wins (Clark 2022). The paper traces this to two implicit assumptions: a fixed training token count (130B for Clark) and <b class="am">expert size = FFN size (G = 1)</b>'],
    ['i', 'Splitting experts into G pieces and turning on G of them keeps active parameters fixed while <b class="g">loss falls as a power of G</b>, and choosing the token count compute-optimally too makes MoE gains grow with scale']],
  foot: foot(paper('Scaling Laws for Fine-Grained Mixture of Experts', 2024, '2402.07871') + ' §4 eq. (3), §5.1 eq. (4). Fitted coefficients γ = 0.58, g = 2.1.') });
{
  const X = (e) => 70 + (e - 18) / 7 * 640, Y = (g) => 340 - Math.log2(g) / 6 * 300;
  let s = axes(70, 40, 640, 300, [[18, '10¹⁸'], [21, '10²¹'], [25, '10²⁵']], [[1, '1'], [8, '8'], [16, '16'], [64, '64']], X, Y, 'compute (FLOPs)', 'optimal G');
  s += '<rect x="70" y="' + Y(16).toFixed(1) + '" width="640" height="' + (Y(1) - Y(16)).toFixed(1) + '" style="fill:var(--gs)"/>' + T(700, Y(16) + 22, 'tested G: 1–16', { a: 'end', z: 16, b: 700, c: 'g' })
    + T(700, Y(1) - 10, 'G = 1: convention', { a: 'end', z: 16, b: 700, c: 'mute' })
    + dot(X(18.47), Y(8), NEW, 9) + T(X(18.47) + 16, Y(8) + 6, '8 (2.95e18)', { a: 'start', z: 18, b: 800, c: 'g' })
    + '<circle cx="' + X(24.76).toFixed(1) + '" cy="' + Y(64).toFixed(1) + '" r="9" style="fill:none;stroke:' + SUB + ';stroke-width:3"/>' + T(X(24.76) - 16, Y(64) + 6, '64 (5.69e24 and up, extrapolated)', { a: 'end', z: 18, b: 800, c: 'amber' });
  evid({ part: 'p3', sub: 'Fine-grained law: belief and counterexample', short: 'granularity counterexample',
    title: 'Belief: experts are FFN-sized (G = 1)\n→ Fine-grained law: **G > 1 wins at almost any budget**',
    body: cardS({ x: 120, y: 352, w: 1180, h: 588, d: .2, head: 'compute-optimal G predicted by paper Table 2' }, sv(140, 70, 800, 400, s)
      + src('Belief (paper Abstract): “the common practice of setting the size of experts in MoE to mirror the feed-forward layer is not optimal at almost any computational budget”', 482)),
    nar: [['e', 'Controlled comparison: with N and D fixed, changing only G makes loss fall as a power of G (e.g. N = 64 × 25M, D = 16B, G = 1–16). Over 100 runs, 129M–3.7B, 16B–130B tokens, E = 64 fixed, fit RMSE 0.015. Optimal G = 8 (2.95e18 FLOPs) and 64 (5.69e24 and up) are Table 2 predictions, and 64 is outside the tested range'],
      ['l', 'Quality drops when G is very large (router parameters exceed the experts’ active parameters). E was fixed at 64, so E is not in the law, and cost is modeled in FLOPs only, missing the extra communication as G grows']],
    foot: foot(paper('Scaling Laws for Fine-Grained Mixture of Experts', 2024, '2402.07871') + ' §5.1 Figure 3(a), §5.4, Table 2, §7. The curve in between is not drawn.') });
}

/* ---------- PART 4 load balancing ---------- */
mapSlide(MAPCFG, 'p5', 4, 'The balance branch replaces aux loss\nwith **a bias on top-k selection**', 'Balance map');
drv({ part: 'p5', sub: 'Loss-Free Balancing: derivation', short: 'Loss-Free derivation', steps: 3,
  title: 'Aux loss collapses at small α and hurts at large α, so\nLoss-Free **adds a gradient-free bias to top-k selection only**',
  head: 'How to balance load without the aux loss’s interfering gradient?',
  rows: [[tex(String.raw`g_{i,t} = \begin{cases} s_{i,t}, & s_{i,t} \in \mathrm{TopK}(\{s_{j,t}\}, K) \\ 0, & \text{otherwise} \end{cases}\quad + L_{aux}`), 0, 120],
    [tex(String.raw`g_{i,t} = \begin{cases} s_{i,t}, & s_{i,t} + \class{g}{b_i} \in \mathrm{TopK}(\{s_{j,t} + b_j\}, K) \\ 0, & \text{otherwise} \end{cases}`), 1, 120],
    [tex(String.raw`e_i = \bar c - c_i,\qquad b_i \leftarrow b_i + \class{g}{u}\cdot \mathrm{sign}(e_i),\quad u = 0.001`), 2, 100]],
  z: 26, top: 84, fig: '<div class="abs" style="left:1120px;top:110px;width:510px">' + cardS({ x: 0, y: 0, w: 510, h: 200, d: .3, cls: 'gl', head: 'b only for picking' }, inner(24, 80, 460, 20, 'weight g stays the original score s', 'b5'))
    + cardS({ x: 0, y: 226, w: 510, h: 200, d: .4, head: tex(String.raw`c_i`) + ': load of the previous batch' }, inner(24, 80, 460, 20, 'overloaded means e < 0, so b goes down', 'b5')) + '</div>', fw: 510, nlw: 740, cues: [],
  nar: [['p', 'The aux loss of GShard and Switch creates an <b class="am">interference gradient</b> that conflicts with the language modeling objective. Sweeping α from 1e−2 to 0 shows routing collapse (MaxVio up) when small and worse perplexity when large: a dilemma between balance and quality'],
    ['i', 'bias ' + tex(String.raw`b_i`) + ' to top-K selection only, not to the output weight, means <b class="g">b creates no loss gradient</b> and only changes which experts get the token. b is updated from the previous batch’s load, so no future-token information leaks']],
  foot: foot(paper('Auxiliary-Loss-Free Load Balancing Strategy for Mixture-of-Experts', 2024, '2408.15664') + ' eq. (3), Algorithm 1. ' + tex(String.raw`\bar c`) + ': mean expert load.') });
{
  const s0 = SP[4], b = [-.2, 0, 0, .1, 0, 0, 0, 0], sb = s0.map((v, i) => v + b[i]);
  const lt = (y, t, c, z) => T(24, y, t, { a: 'start', z: z || 18, b: z ? 800 : 600, c: c || 'mute' });
  const hdr = [0, 1, 2, 3, 4, 5, 6, 7].map((j) => T(192 + j * 64, 22, 'E' + (j + 1), { z: 15, b: 700, c: 'mute' })).join('');
  const row = (y, lab, vals, sel, c, lc) => T(24, y + 30, lab, { a: 'start', z: 19, b: 800, c: lc || 'ink' })
    + vals.map((v, j) => cell(160 + j * 64, y, 64, 46, Math.abs(v) * 1.8, v.toFixed(2), c, sel.indexOf(j) >= 0 ? 'var(--ink)' : null)).join('');
  const B2 = hdr + row(36, 'score s', s0, [0, 6], 'var(--mute)') + T(690, 66, '→ E1 · E7', { a: 'start', z: 19, b: 800 })
    + B(160, 150, 420, 54, SUB, 'var(--soft)', 8) + T(370, 184, 'aux loss  α · E · Σ f · P', { z: 20, b: 800, c: 'amber' }) + AR(300, 150, 300, 86, SUB, 3) + T(314, 126, 'gradient into router', { a: 'start', z: 17, b: 700, c: 'amber' })
    + lt(260, 'gradient that conflicts with the LM objective mixes in', 'ink', 20) + lt(292, 'small α: load collapses; large α: perplexity worsens');
  const A2 = hdr + row(36, 'score s', s0, [], 'var(--mute)') + row(92, '+ bias b', b, [], NEW, 'g') + row(148, 's + b', sb, [3, 6], 'var(--mute)') + T(690, 178, '→ E7 · E4', { a: 'start', z: 19, b: 800, c: 'g' })
    + lt(260, 'weights g stay s: g₇ = 0.25, g₄ = 0.09', 'ink', 20) + lt(292, 'b ← b + u · sign(c̄ − c): updated from last batch load, no gradient');
  principle({ part: 'p5', sub: 'Loss-Free: selection and weights', short: 'Loss-Free figure', labs: ['Before', 'After', 'Unchanged'],
    title: 'Aux loss pulls the router by gradient;\nLoss-Free **adds a bias only to selection**', metric: 'MaxVio_global (lower = balanced)',
    B: { h: 'Aux loss: balances load by gradient', fig: B2, v: .72, t: '0.72' }, A: { h: 'Loss-Free: bias on selection only', fig: A2, v: .04, t: '0.04' },
    keep: 'Output weights stay the original score s. b changes only which experts are picked and makes no loss gradient',
    foot: foot('Example scores and example bias for the token "the". Loss-Free eq. (3) does not normalize the selected scores (normalization is V3 eq. (13)). Bars: paper §4.2 Table 2, 1B · 100B tokens (aux loss α = 0.001 vs Loss-Free). Bars start at 0.') });
}
{
  const G2 = [['1B · 100B token', 9.56, 9.50, .72, .04], ['3B · 200B token', 7.97, 7.92, .52, .04]];
  const g = T(0, 20, 'MaxVio_global (lower is more balanced) · validation perplexity in parentheses', { a: 'start', z: 18, b: 800, c: 'mute' }) + G2.map((r, i) => { const y = 50 + i * 170;
    return T(0, y + 18, r[0], { a: 'start', z: 19, b: 800 }) + hb(260, y + 34, 640, 40, r[3], 0, .8, SUB, 'aux loss', r[3].toFixed(2) + ' (' + r[1].toFixed(2) + ')') + hb(260, y + 84, 640, 40, r[4], 0, .8, NEW, 'Loss-Free', r[4].toFixed(2) + ' (' + r[2].toFixed(2) + ')'); }).join('');
  evid({ part: 'p5', sub: 'Loss-Free: belief and evidence', short: 'Loss-Free evidence',
    title: 'Belief: load balance and quality trade off\n→ Loss-Free: **at 1B and 3B, perplexity and MaxVio both improve**',
    body: cardS({ x: 120, y: 352, w: 1180, h: 588, d: .2, head: 'Same DeepSeekMoE structure, only the balancing method changed' }, sv(60, 84, 1060, 380, g)
      + src('Belief (paper §1): “existing MoE methods always need to consider the trade-off between load balance and model performance”. Bars start at 0', 470)),
    nar: [['e', 'Controlled comparison: DeepSeekMoE structure (sigmoid gate, 6 of 64 routed, 2 shared), 1B on 100B tokens, 3B on 200B tokens, baseline aux loss α = 0.001. Validation perplexity / MaxVio_global: 1B 9.56 / 0.72 → <b class="g">9.50 / 0.04</b>, 3B 7.97 / 0.52 → <b class="g">7.92 / 0.04</b>. The conclusion gives 3B as 300B tokens, contradicting §4.1'],
      ['l', 'Sensitivity to the fixed step u: u = 0.0001 converges slowly at first and 0.01 makes the bias oscillate later. A softmax gate cannot use the sign update as is. Scale tops out at 3B. The later Quantile Balancing and Kimi K3 take up this fixed step as their problem']],
    foot: foot(paper('Auxiliary-Loss-Free Load Balancing', 2024, '2408.15664') + ' §4.1, §4.2 Table 2, §4.3 Figure 4, Appendix C.2.') });
}
drv({ part: 'p5', sub: 'DeepSeek-V3: derivation', short: 'V3 derivation', steps: 3,
  title: 'A large aux loss hurts quality, so DeepSeek-V3\n**uses the Loss-Free bias with a small sequence aux**',
  head: 'What if the Loss-Free bias goes into a 256-expert frontier model?',
  rows: [[tex(String.raw`s_{i,t} = \class{g}{\mathrm{Sigmoid}}(\class{dl_1_d}{u_t^\top} \class{dl_d_1}{e_i}),\qquad g_{i,t} = \frac{g'_{i,t}}{\sum_j g'_{j,t}},\ \ g' = s\ \text{if}\ s + b \in \mathrm{TopK}`), 0, 110],
    [tex(String.raw`L_{Bal} = \class{g}{\alpha} \sum_{i=1}^{N_r} f_i P_i\qquad(\text{within one sequence},\ \alpha = 0.0001)`), 1, 100],
    [tex(String.raw`\gamma = 0.001\ (\text{first } 14.3\text{T tokens}) \to 0\ (\text{last } 500\text{B})`), 2, 100],
    [tex(String.raw`\text{nodes per token} \le M = 4\qquad(\text{carries over V2’s device-limited routing})`), 3, 110]],
  z: 25, top: 84, fig: '<div class="abs" style="left:1200px;top:110px;width:430px">' + cardS({ x: 0, y: 0, w: 430, h: 200, d: .3, head: 'Configuration' }, inner(24, 80, 380, 20, '(256, 8, 1 shared, width 2048), first 3 layers dense', 'b5'))
    + cardS({ x: 0, y: 226, w: 430, h: 200, d: .4, cls: 'gl', head: 'no token dropping' }, inner(24, 80, 380, 20, 'balance keeps training drop-free; redundant experts do so at inference', 'b5')) + '</div>', fw: 430, cues: [],
  nar: [['p', 'On the usual fix, the aux loss, it writes “too large an auxiliary loss will impair the model performance” and cites Loss-Free. The reason for changing from V2 is also <b class="am">reducing the quality loss</b> caused by balancing. No new numbers'],
    ['i', 'Aux-free balances per batch and does not force in-domain balance per sequence, so <b class="g">experts specialize more by domain</b>. With the same batch-level balance, an aux loss performs the same']],
  foot: foot(paper('DeepSeek-V3 Technical Report', 2024, '2412.19437') + ' §2.1.2 eqs. (12)–(20), §4.5.3. ' + tex(String.raw`N_r = 256,\ K_r = 8`) + '. 671B total, 37B active.') });
{
  const NS = [1.31, .62, 1.12, .88, .45, 1.20, .71, .97], PICK = [0, 2, 5, 7], EX = { 0: [4, 17, 25], 2: [9, 30], 5: [2, 21], 7: [14] };
  let s = '', s1 = '', s2 = '';
  const ce = (x, j, f) => '<rect x="' + (x + 10 + (j % 8) * 19) + '" y="' + (52 + Math.floor(j / 8) * 40) + '" width="15" height="34" rx="2" style="fill:' + f + '"/>';
  for (let n = 0; n < 8; n++) { const x = n * 188; s += B(x, 40, 172, 172, 'var(--soft2)', 'var(--card)', 8) + T(x + 86, 28, 'node ' + (n + 1), { z: 18, b: 800, c: 'mute' });
    for (let j = 0; j < 32; j++) s += ce(x, j, 'var(--soft)');
    const p = PICK.indexOf(n) >= 0;
    s1 += T(x + 86, 250, NS[n].toFixed(2), { z: 22, b: 800, c: p ? 'g' : 'mute' }) + (p ? B(x - 4, 36, 180, 180, NEW, 'none', 10) : '');
    (EX[n] || []).forEach((j) => { s2 += ce(x, j, 'var(--ink);fill-opacity:.85'); }); }
  s1 += T(0, 304, '① node score = sum of that node’s top 2 scores → keep the top 4 nodes', { a: 'start', z: 20, b: 800, c: 'g' });
  s2 += T(0, 346, '② top 8 by s + b within the remaining 4 nodes (128 experts)', { a: 'start', z: 20, b: 800 });
  slides.push({ part: 'p5', sub: 'DeepSeek-V3: node-limited top-k', short: 'V3 figure', steps: 2,
    title: 'V3 first picks 4 of 8 nodes,\n**then 8 experts within them**',
    cues: [cue('Why', 'Capping dispatch at 4 nodes cuts inter-node communication')],
    foot: foot('256 experts placed 32 per node on 8 nodes (EP64, 8 nodes). Node scores and selected cells are examples.'),
    body: cardS({ x: 120, y: 352, w: 1680, h: 588, d: .2, head: 'Two stages for one token picking 8 experts' }, sv(90, 100, 1500, 370, s + Gs(1, s1) + Gs(2, s2))) });
}
{
  const R3 = [['Small MoE Pile BPB', .727, .724, .6, .75, 3], ['Large MoE Pile BPB', .656, .652, .6, .75, 3], ['Large MoE MMLU', 68.3, 67.2, 0, 80, 1]];
  const g = R3.map((r, i) => { const y = i * 130; return T(0, y + 18, r[0] + (r[5] === 3 ? ' (lower is better)' : ''), { a: 'start', z: 18, b: 800, c: 'mute' })
    + hb(200, y + 30, 720, 34, r[1], r[3], r[4], SUB, 'aux loss', r[1].toFixed(r[5])) + hb(200, y + 70, 720, 34, r[2], r[3], r[4], i === 2 ? 'var(--soft2)' : NEW, 'aux-free', r[2].toFixed(r[5])); }).join('');
  evid({ part: 'p5', sub: 'DeepSeek-V3: evidence', short: 'V3 evidence',
    title: 'Swapping aux loss for aux-free on the same data and model\n**lowers Pile BPB for both the Small and Large MoE**',
    body: cardS({ x: 120, y: 352, w: 1180, h: 588, d: .2, head: 'All aux losses removed, replaced by the aux-free bias' }, sv(60, 84, 1060, 380, g) + src('BPB bars start at 0.60, MMLU bars at 0', 486)),
    nar: [['e', 'Controlled comparison (Table 5): Small MoE (2.4B of 15.7B, 1.33T tokens) Pile BPB 0.727 → <b class="g">0.724</b>, GSM8K 27.1 → 29.6. Large MoE (20.9B of 228.7B, 578B tokens) BPB 0.656 → <b class="g">0.652</b>, HumanEval 40.2 → 46.3, MMLU 68.3 → 67.2. The comparison has no sequence aux, so it does not validate the V3 combination itself'],
      ['l', 'Batch-level balance is weak against imbalance within some sequences or small batches and against domain shift at inference, handled with large EP · DP micro-batches and redundant expert placement. γ is a fixed hyperparameter and is turned off (set to 0) for the last 500B tokens']],
    foot: foot(paper('DeepSeek-V3 Technical Report', 2024, '2412.19437') + ' §4.5.2 Table 5, §4.5.3, §3.4.') });
}
drv({ part: 'p5', sub: 'Quantile Balancing: derivation', short: 'QB derivation', steps: 3,
  title: 'A fixed γ is tied to the score function and fails at large n;\nQB **reads the bias as a quantile from the assignment LP dual**',
  head: 'Which bias hits the target load q = mk/n for every expert at once?',
  rows: [[tex(String.raw`b_j \leftarrow b_j + \gamma\cdot \mathrm{sign}(\bar c - c_j)\qquad(\text{Loss-Free: } \pm\gamma\text{ per step})`), 0, 100],
    [tex(String.raw`\class{g}{\alpha_i} = (k{+}1)\text{-th value of } s_i + b,\qquad \sum_{i=1}^{m} \mathbf{1}\big[s_{i,j} + \hat b_j > \alpha_i\big] = q`), 1, 110],
    [tex(String.raw`\hat b_j = -\,\mathrm{quantile}_{\class{g}{1 - k/n}}\big(s_{:,j} - \alpha\big)`), 2, 100],
    [tex(String.raw`b = \hat b - \mathrm{mean}(\hat b)\,\mathbf{1}\qquad(\text{K3: applied from the next step})`), 3, 100]],
  z: 26, top: 84, fig: '<div class="abs" style="left:1180px;top:110px;width:450px">' + cardS({ x: 0, y: 0, w: 450, h: 200, d: .3, head: tex(String.raw`r_{ij} = \alpha_i - s_{ij}`) }, inner(24, 80, 400, 20, 'the bias that puts expert j exactly on token i’s top-k boundary (K3 Appendix D)', 'b5'))
    + cardS({ x: 0, y: 226, w: 450, h: 200, d: .4, cls: 'gl', head: 'global quantile, approx.' }, inner(24, 80, 400, 20, 'K3: all-reduce per-expert histogram bin counts. Blog: average β over mini-batches', 'b5')) + '</div>', fw: 450, cues: [],
  nar: [['p', 'Loss-Free must tune b’s learning rate γ. The recommended 10⁻³ is tied to sigmoid scores and must be retuned when the activation changes, and in layers with skewed score distributions like the first MoE layer, or at large n, <b class="am">a fixed γ fails to balance</b>. Kimi K3 also writes that about 10³ experts is beyond where existing bias updates work well (no numbers)'],
    ['i', 'Posing the assignment where each token gets k experts and each expert gets exactly mk/n tokens as an LP, coordinate minimization of the dual variables closes to the exact (1 − k/n) quantile. The sign update is one SignSGD step on the same dual, and QB jumps straight to its minimum, so <b class="g">there is no hyperparameter like a learning rate</b>']],
  foot: foot('Su Jianlin, 2026-02-22, ' + ref('blog MoE series, part 6', 'https://spaces.ac.cn/archives/11619') + '(spaces.ac.cn/archives/11619): α and the quantile update. ' + paper('Kimi K3: Open Frontier Intelligence', 2026, '2607.24653') + ' eq. (14) · Appendix D: mean subtraction and histogram. m: tokens per batch, n: number of experts.') });
{
  const S8 = [[.68, .34, .11, .11], [.99, .24, .97, .35], [.95, .40, .54, .82], [.94, .75, .19, .44], [.67, .96, .42, .32], [.17, .77, .66, .03], [.37, .70, .17, .65], [.56, .15, .80, .23]];
  const AL = [.34, .97, .82, .75, .67, .66, .65, .56], OLD = [0, 0, 0, 0, 1, 1, 1, 2], NEWR = [0, 2, 3, 0, 1, 1, 3, 2], BH = [-.13, -.05, 0, .23];
  const Mg = S8.map((r, i) => r.map((v) => v - AL[i])), cw = 120, ch = 44, x0 = 120, y0 = 50;
  let s = [0, 1, 2, 3].map((j) => T(x0 + j * cw + cw / 2, y0 - 14, 'E' + (j + 1), { z: 17, b: 800, c: 'mute' })).join('') + T(x0 + 4 * cw + 30, y0 - 14, 'current selection', { a: 'start', z: 16, b: 700, c: 'mute' });
  Mg.forEach((r, i) => { s += T(x0 - 14, y0 + i * ch + 29, 't' + (i + 1), { a: 'end', z: 17, b: 800 });
    r.forEach((v, j) => { s += cell(x0 + j * cw, y0 + i * ch, cw, ch, v >= 0 ? .2 + v : .05, (v >= 0 ? '+' : '') + v.toFixed(2), 'var(--mute)', OLD[i] === j ? 'var(--ink)' : null); });
    s += T(x0 + 4 * cw + 30, y0 + i * ch + 29, 'E' + (OLD[i] + 1), { a: 'start', z: 17, b: 800 }); });
  s += T(x0, y0 + 8 * ch + 34, 'load (4, 3, 1, 0)', { a: 'start', z: 20, b: 800, c: 'amber' });
  let s1 = ''; BH.forEach((bh, j) => { const th = -bh;
    s1 += ML(x0 + j * cw + cw / 2, y0 + 8 * ch + 70, [tex(String.raw`\hat b`), ' = ' + (bh > 0 ? '+' : '') + bh.toFixed(2)], { z: 17, b: 800, c: 'g' });
    Mg.forEach((r, i) => { if (Math.round(r[j] * 100) > Math.round(th * 100)) s1 += '<rect x="' + (x0 + j * cw + 3) + '" y="' + (y0 + i * ch + 3) + '" width="' + (cw - 8) + '" height="' + (ch - 8) + '" rx="3" style="fill:none;stroke:' + NEW + ';stroke-width:3.5"/>'; }); });
  s1 += T(x0 + 4 * cw + 30, y0 + 8 * ch + 70, 'threshold = 3rd largest margin per column', { a: 'start', z: 17, b: 700, c: 'g' });
  let s2 = T(x0 + 4 * cw + 150, y0 - 14, 'new selection', { a: 'start', z: 16, b: 700, c: 'g' }) + NEWR.map((j, i) => T(x0 + 4 * cw + 150, y0 + i * ch + 29, 'E' + (j + 1), { a: 'start', z: 17, b: 800, c: 'g' })).join('')
    + T(x0 + 4 * cw + 150, y0 + 8 * ch + 34, 'load (2, 2, 2, 2)', { a: 'start', z: 20, b: 800, c: 'g' });
  slides.push({ part: 'p5', sub: 'QB: 8 token × 4 expert', short: 'QB figure', steps: 2,
    title: 'Thresholding each column at its 3rd margin moves the load\n**from (4, 3, 1, 0) to (2, 2, 2, 2) in one step**',
    cues: [],
    foot: foot('Example scores, m = 8, n = 4, k = 1, q = 2. Cell values are the margin ' + tex(String.raw`s_{i,j} - \alpha_i`) + ' (α: 2nd largest score in each row). The threshold is the (q+1)-th largest margin, ' + tex(String.raw`\hat b_j = -\text{threshold}`) + '. The new selection is ' + tex(String.raw`\arg\max_j (s_{i,j} + b_j)`) + '.'),
    body: cardS({ x: 120, y: 352, w: 1680, h: 588, d: .2, head: 'Example: what if each expert’s bias is read as a quantile of the current margins?' }, sv(220, 80, 1300, 500, s + Gs(1, s1) + Gs(2, s2))) });
}
{
  /* 블로그의 첫 MoE 층 MaxVio 비교 그림의 평활 곡선을 눈으로 읽은 값(step 천 단위) */
  const LFb = [[0, .2], [1, .25], [2, .6], [3, 1.1], [4, 1.65], [5, 1.7], [6, 1.95], [7, 1.75], [8, 1.65], [9, 1.5], [10, 1.45], [11, 1.45], [12, 1.35], [13, 1.3], [14, 1.15], [15, 1.0], [16.4, 1.0]];
  const QBb = [[0, .2], [1, .25], [2, .5], [3, .55], [5, .6], [7, .65], [9, .68], [11, .68], [13, .7], [16.4, .7]];
  const X = (t) => 60 + t / 16.4 * 480, Y = (v) => 330 - v / 2.2 * 290;
  let a = axes(60, 40, 480, 290, [[0, '0'], [5, '5k'], [10, '10k'], [15, '15k']], [[0, '0'], [1, '1'], [2, '2']], X, Y, 'training step', 'first MoE layer MaxVio');
  a += poly(LFb.map((p) => [X(p[0]), Y(p[1])]), SUB, 4) + poly(QBb.map((p) => [X(p[0]), Y(p[1])]), NEW, 4.5)
    + T(X(6), Y(1.95) - 12, 'Loss-Free about 2', { z: 16, b: 800, c: 'amber' }) + T(X(16.4), Y(1.0) - 12, 'about 1', { a: 'end', z: 16, b: 800, c: 'amber' }) + T(X(16.4), Y(.7) + 26, 'QB 0.6~0.7', { a: 'end', z: 16, b: 800, c: 'g' });
  const SG = [1.44, 1.0, .65, .4, .19, .05, .44, .05, .45, .03], QB = [1.44, .63, .16, .12, .09, .13, .12, .08, .04, .01];
  const X2 = (t) => 50 + t / 9 * 420, Y2 = (v) => 330 - v / 1.5 * 290;
  let b = axes(50, 40, 420, 290, [[0, '0'], [3, '3'], [6, '6'], [9, '9']], [[0, '0'], [.5, '0.5'], [1, '1.0'], [1.5, '1.5']], X2, Y2, 'training step', 'MaxVio');
  b += poly(SG.map((v, t) => [X2(t), Y2(v)]), SUB, 4) + poly(QB.map((v, t) => [X2(t), Y2(v)]), NEW, 4.5)
    + T(X2(4.5), Y2(.66), 'sign update: oscillates', { a: 'start', z: 16, b: 800, c: 'amber' }) + T(X2(3) + 6, Y2(.12) - 14, 'QB', { a: 'start', z: 16, b: 800, c: 'g' });
  evid({ part: 'p5', sub: 'Quantile Balancing: evidence', short: 'QB evidence',
    title: 'In a blog figure with no stated conditions, QB keeps\nfirst-layer **MaxVio near 0.7, below Loss-Free (about 1)**',
    body: cardS({ x: 120, y: 352, w: 1180, h: 588, d: .2, head: 'Load imbalance MaxVio: source figure and example simulation' },
      T0(40, 86, 'Source evidence: read from the blog figure (conditions not stated)', 'g') + sv(10, 120, 560, 390, a)
      + T0(620, 86, 'Example simulation (same setup as the Loss-Free slide)', 'm') + sv(610, 120, 520, 390, b)),
    nar: [['e', '<b class="am">Controlled comparison conditions not stated</b>. The evidence is one blog figure (first MoE layer MaxVio, about 16k steps): Loss-Free rises to about 2 around 6k steps and ends near 1; QB stays around 0.6–0.7 (read from the figure). No model size, tokens, n, k, γ or loss comparison. Kimi K3’s “within a few update steps” also has no data'],
      ['l', 'The global batch is millions of tokens, so exact quantiles are hard; it approximates with mini-batch averages (blog) or histograms (K3). The blog itself limits the claim: no gain in layers SignSGD already balances. Assumes mk/n is an integer']],
    foot: foot('Left: values read from the smoothed curves in Su Jianlin’s ' + ref('blog', 'https://spaces.ac.cn/archives/11619') + ' (2026-02-22). Right: an example simulation (4 experts, k = 1, 2048 tokens per step, sign update u = 0.1), not source evidence.') });
}

/* ---------- PART 5 routing 변형 · latent ---------- */
mapSlide(MAPCFG, 'p6', 5, 'The routing branch changes **the router and dispatch width**,\nand Kimi K3 stabilizes that path', 'Routing map');
drv({ part: 'p6', sub: 'Hash Layers: derivation', short: 'Hash derivation', steps: 2,
  title: 'A learned router needs a balance term and keeps shifting,\nso Hash Layers **fix the expert by hashing the token ID**',
  head: 'What if the router becomes a fixed function of the token ID?',
  rows: [[tex(String.raw`\text{expert}(t) = \arg\max_i\, (\class{dl_1_d}{h_t} \class{dl_d_E}{W_g})_i\qquad(\text{Switch: } k = 1,\ \text{depends on hidden})`), 0, 100],
    [tex(String.raw`\text{expert}(t) = \class{g}{\mathrm{hash}}(x_t)\qquad(x_t:\ \text{input token ID, no learned parameters})`), 1, 100],
    [tex(String.raw`\text{Random: fixed at random},\quad \text{Balanced: greedy, by frequency, into the emptiest bucket}`), 2, 100]],
  z: 26, top: 90, fig: '<div class="abs" style="left:1200px;top:110px;width:430px">' + cardS({ x: 0, y: 0, w: 430, h: 200, d: .3, cls: 'gl', head: 'building the hash table' }, inner(24, 80, 380, 20, 'only Balanced picks buckets from training-data frequency; Random is random', 'b5'))
    + cardS({ x: 0, y: 226, w: 430, h: 200, d: .4, head: 'address fixed in advance' }, inner(24, 80, 380, 20, 'the token alone tells you the expert', 'b5')) + '</div>', fw: 430, cues: [],
  nar: [['p', 'Without a balance term Switch’s load skews or degenerates, and BASE solves this as a linear assignment. Optimizing the router together with the experts means <b class="am">the tokens each expert handles keep shifting during training</b>, so the mapping is hard to learn. Switch 1x64 (Reddit) with balance coefficient 0 reaches valid PPL 24.80, almost the same as dense 24.90'],
    ['i', 'In natural language <b class="g">the current input token itself carries enough information for routing</b> (an n-gram inductive bias), and with many experts many assignments work, so there is less need to learn a router. The mapping is fixed, so assignments do not shift during training']],
  foot: foot(paper('Hash Layers For Large Sparse Models', 2021, '2106.04426') + ' §1, §3 eq. (4), §3.1, Appendix A Table 9.') });
{
  const TK = [['the', 40], ['of', 22], ['and', 15], ['to', 12], ['a', 10], ['in', 8], ['is', 6], ['cat', 3]], RA = [1, 1, 3, 0, 2, 1, 0, 3], BA = [0, 1, 2, 3, 3, 2, 1, 3];
  const col = (x, asg, lab, c) => { const ld = [0, 0, 0, 0]; let s = T(x + 240, 20, lab, { z: 20, b: 800, c: c === NEW ? 'g' : 'amber' });
    TK.forEach((t, i) => { s += T(x, 62 + i * 38, t[0] + ' (' + t[1] + ')', { a: 'start', z: 17, b: 700 }) + AR(x + 106, 56 + i * 38, x + 150, 56 + i * 38, 'var(--line)', 2) + T(x + 158, 62 + i * 38, 'E' + (asg[i] + 1), { a: 'start', z: 17, b: 800, c: 'mute' }); ld[asg[i]] += t[1]; });
    ld.forEach((v, j) => { const y = 64 + j * 74; s += T(x + 250, y + 26, 'E' + (j + 1), { a: 'start', z: 17, b: 800 }) + '<rect x="' + (x + 290) + '" y="' + y + '" width="' + (v * 3.2) + '" height="38" rx="4" style="fill:' + c + '"/>' + T(x + 300 + Math.max(v, 29) * 3.2, y + 26, String(v), { a: 'start', z: 18, b: 800 }); });
    return s + L(x + 290 + 29 * 3.2, 50, x + 290 + 29 * 3.2, 360, 'stroke:var(--mute);stroke-width:2;stroke-dasharray:6 5') + T(x + 290 + 29 * 3.2, 380, 'mean 29', { z: 15, b: 700, c: 'mute' }); };
  slides.push({ part: 'p6', sub: 'Hash: frequency and load', short: 'Hash figure',
    title: 'Random hashing gives one expert 70 by frequency, and\n**even in Balanced, "the" alone exceeds the mean of 29**',
    cues: [],
    foot: foot('8 example token types, counts in parentheses (total 116, mean 29 over 4 experts). Balanced: in order of frequency, assign to the expert with the smallest load at that point. The actual load distribution is in paper Figure 4.'),
    body: cardS({ x: 120, y: 352, w: 1680, h: 588, d: .2, head: 'Example: what loads do the two hash tables give for the same token frequencies?' }, sv(60, 90, 1560, 400, col(0, RA, 'Random hash', SUB) + L(790, 20, 790, 390, 'stroke:var(--line);stroke-width:2') + col(830, BA, 'Balanced assignment', NEW))) });
}
{
  const g = T(0, 20, 'Reddit, same parameters and compute: valid PPL (lower is better)', { a: 'start', z: 18, b: 800, c: 'mute' })
    + [['1x64 Switch', 23.65, SUB], ['1x64 Hash (Balanced)', 23.16, NEW], ['1x64 Hash (Random)', 23.22, NEW], ['1x128 Switch', 23.52, SUB], ['1x128 Hash', 22.89, NEW]].map((r, i) => hb(300, 44 + i * 64, 620, 42, r[1], 22.5, 24, r[2], r[0], r[1].toFixed(2))).join('');
  evid({ part: 'p6', sub: 'Hash Layers: evidence', short: 'Hash evidence',
    title: 'At the same parameters and compute, an unlearned hash\n**has 0.42–0.63 lower valid PPL than Switch**',
    body: cardS({ x: 120, y: 352, w: 1180, h: 588, d: .2, head: '11-layer decoder with only the 7th layer sparse, only the router changed' }, sv(60, 84, 1060, 380, g)
      + src('Bars start at 22.5. Random has almost the same PPL as Balanced despite uneven load', 470)),
    nar: [['e', 'Controlled comparison (same parameters and compute, only the 7th layer sparse, 100k updates). Valid PPL Switch / Hash: Reddit 1x64 (751M) 23.65 / <b class="g">23.16</b>, 1x128 (1.28B) 23.52 / <b class="g">22.89</b>, RoBERTa+cc100en 1x64 27.41 / 26.99. Hash types: Balanced 23.16, Random 23.22, Clustered 23.90, Bigram 24.19'],
      ['l', 'Experiments go up to 4.5B. With several sparse layers and few modules (5x16), Hash loses, 23.21 vs Switch (coefficient 0.1) 23.00, and it is also worse than Switch with a large vocabulary (Wikitext-103). It is worst in layer 1. The authors write “none of the current approaches are routing particularly well”']],
    foot: foot(paper('Hash Layers For Large Sparse Models', 2021, '2106.04426') + ' §5.2, Tables 1 · 2 · 3, §5.3.1, §6. Gaps: 23.65 − 23.16 = 0.49, 23.52 − 22.89 = 0.63, 27.41 − 26.99 = 0.42.') });
}
drv({ part: 'p6', sub: 'DeepSeek-V4: derivation', short: 'V4 derivation', steps: 3,
  title: 'Without saying why, DeepSeek-V4 changes the score,\n**the node limit and routing in the first 3 layers**',
  head: 'What if three parts of V3 (256, 8, 1, 2048) routing change?',
  rows: [[tex(String.raw`s = \mathrm{Sigmoid}(\class{dl_1_d}{u_t^\top} \class{dl_d_1}{e_i})\ \to\ s = \class{g}{\mathrm{Sqrt}\big(\mathrm{Softplus}(\class{dl_1_d}{u_t^\top} \class{dl_d_1}{e_i})\big)}`), 0, 100],
    [tex(String.raw`\text{nodes per token} \le M = 4\ \to\ \class{g}{\text{no limit}}\ (\text{efficiency via parallel strategy})`), 1, 100],
    [tex(String.raw`\text{layers 1–3: dense FFN}\ \to\ \class{g}{\text{Hash routing MoE}}\ (\text{expert from token ID})`), 2, 100],
    [tex(String.raw`\text{V3 } (256, 8, 1, 2048) \to \text{Pro } (384, \class{g}{6}, 1, \class{g}{3072}),\ \text{Flash } (256, \class{g}{6}, 1, 2048)`), 3, 100]],
  z: 26, top: 84, fig: sv(1180, 100, 460, 440, (() => { const X = (v) => 40 + (v + 4) / 12 * 380, Y = (v) => 320 - v * 100;
    return axes(40, 20, 380, 300, [[-4, '−4'], [0, '0'], [4, '4'], [8, '8']], [[0, '0'], [1, '1'], [2, '2'], [3, '3']], X, Y, 'logit', 'score')
      + poly([...Array(121).keys()].map((k) => { const v = -4 + k * .1; return [X(v), Y(sig(v))]; }), 'var(--mute)', 4) + poly([...Array(121).keys()].map((k) => { const v = -4 + k * .1; return [X(v), Y(Math.sqrt(Math.log1p(Math.exp(v))))]; }), NEW, 5)
      + T(X(8), Y(1) + 26, 'Sigmoid ≤ 1', { a: 'end', z: 16, b: 800, c: 'mute' }) + T(X(8), Y(2.83) - 10, 'Sqrt(Softplus): 2.83', { a: 'end', z: 16, b: 800, c: 'g' }); })()), fw: 460, cues: [],
  nar: [['p', '<b class="am">No motivation in the paper</b>. It gives no reason for the three changes, calls the MoE changes “only minor adjustments from DeepSeek-V3” and puts them in the section on design inherited from V3. For removing the node limit it only describes how efficiency is kept (a redesigned parallel strategy)'],
    ['i', '<b class="am">No motivation in the paper</b>. Not one sentence on why the Sqrt(Softplus) score, removing the node limit or Hash routing in the first 3 layers works']],
  foot: foot(paper('DeepSeek-V4: Towards Highly Efficient Million-Token Context Intelligence', 2026, '2606.19348') + ' §2.1, §4.2. Balance is aux-free bias (0.001) + sequence loss (0.0001) as in V3. At logit 8, ' + tex(String.raw`\sqrt{\ln(1 + e^8)} = 2.83`) + '.') });
{
  const strip = (y, lab, sub, n, kind) => { const cw = 780 / 61; let s = T(0, y + 24, lab, { a: 'start', z: 19, b: 800 }) + T(0, y + 50, sub, { a: 'start', z: 15, b: 600, c: 'mute' });
    for (let i = 0; i < n; i++) { const c = i < 3 ? (kind === 'v3' ? ['var(--soft2)', 1] : [BLUE, .85]) : ['var(--ink)', .55]; s += '<rect x="' + (220 + i * cw).toFixed(1) + '" y="' + y + '" width="' + (cw - 3).toFixed(1) + '" height="56" rx="2" style="fill:' + c[0] + ';fill-opacity:' + c[1] + '"/>'; }
    return s + T(220 + n * cw + 12, y + 36, n + ' layers', { a: 'start', z: 18, b: 800 }); };
  const s = strip(20, 'DeepSeek-V3', 'first 3 layers dense FFN', 61, 'v3') + strip(120, 'DeepSeek-V4-Pro', 'first 3 layers Hash MoE', 61) + strip(220, 'DeepSeek-V4-Flash', 'first 3 layers Hash MoE', 43)
    + B(220, 320, 26, 22, 'var(--soft2)', 'var(--soft2)', 4) + T(256, 338, 'dense FFN', { a: 'start', z: 18, b: 600 }) + B(420, 320, 26, 22, BLUE, BLUE, 4) + T(456, 338, 'Hash routing MoE', { a: 'start', z: 18, b: 600, c: 'blue' }) + '<rect x="680" y="320" width="26" height="22" rx="4" style="fill:var(--ink);fill-opacity:.55"/>' + T(716, 338, 'learned-router MoE', { a: 'start', z: 18, b: 600 });
  evid({ part: 'p6', sub: 'DeepSeek-V4: routing by layer and evidence', short: 'V4 evidence',
    title: 'With no controlled comparison, V4-Flash-Base (13B active)\n**beats V3.2-Base (37B active) on MMLU-Pro**',
    body: cardS({ x: 120, y: 352, w: 1180, h: 588, d: .2, head: 'Which FFN and routing at each depth? (layer 1 on the left)' }, sv(60, 100, 1060, 360, s)
      + src('The paper does not give the expert count or k of the Hash layers', 470)),
    nar: [['e', '<b class="am">No controlled comparison</b>. No on/off comparison for any of the three changes. Headline: V4-Flash-Base (13B active / 284B total, 32T tokens) beats V3.2-Base (37B / 671B) on MMLU 88.7 vs 87.8 and MMLU-Pro 68.3 vs 65.5, but the paper credits the gain to architecture, data and training improvements together'],
      ['l', 'It says the architecture got complex from keeping many proven components to reduce risk. Routing amplified MoE-layer outliers and loss spikes, handled with Anticipatory Routing and SwiGLU clamping, but the mechanism is “insufficiently understood”. As future work it names more sparse embedding modules (Engram)']],
    foot: foot(paper('DeepSeek-V4', 2026, '2606.19348') + ' §4.2.1 · §4.2.2, §4.3.2 Table 1, §4.2.3, §6.') });
}
drv({ part: 'p6', sub: 'LatentMoE: derivation', short: 'LatentMoE derivation', steps: 3,
  title: 'Low-latency serving is bound by weight loads and comms;\nLatentMoE **shrinks the routed path to ℓ and grows E, k by α**',
  head: 'What if the dispatched width d shrinks and the savings buy more experts?',
  rows: [[tex(String.raw`y = \sum_{i \in \mathrm{TopK}} g_i\, E_i(x),\qquad x \in \mathbb{R}^{d}`), 0, 100],
    [tex(String.raw`y = \class{dl_d_ℓ}{\class{g}{W_\uparrow}} \sum_{i \in \mathrm{TopK}(x)} g_i\, E_i\big(\class{dl_ℓ_d}{\class{g}{W_\downarrow}} \class{dl_d_1}{x}\big),\quad \ell < d`), 1, 110],
    [tex(String.raw`\alpha = d/\ell:\qquad E' = \class{g}{\alpha} E,\quad k' = \class{g}{\alpha} k`), 2, 100],
    [tex(String.raw`\text{dispatch} \propto T\, k'\, \ell = T\,(\alpha k)(d/\alpha) = \underbrace{T\,k\,d}_{\text{unchanged}}`), 3, 130]],
  z: 26, top: 84, fig: '<div class="abs" style="left:1200px;top:110px;width:430px">' + cardS({ x: 0, y: 0, w: 430, h: 200, d: .3, head: 'router at full width' }, inner(24, 80, 380, 20, 'scores use x before compression; shared experts also at full width', 'b5'))
    + cardS({ x: 0, y: 226, w: 430, h: 200, d: .4, cls: 'gl', head: 'W↓ · W↑ shared' }, inner(24, 80, 380, 20, 'all routed experts use the same pair of projections', 'b5')) + '</div>', fw: 430, cues: [],
  nar: [['p', 'Existing MoE was designed for offline throughput and barely considers latency, bandwidth or communication limits. Serving Qwen3-235B-A22B on GB200 with EP 64 needs 1,418 tokens per expert to be compute-bound, but low latency gives only hundreds, so it is <b class="am">bound by weight loads</b>, and in the throughput regime communication is about 9× compute. The source is serving hardware, not a limit of DeepSeekMoE'],
    ['i', 'To cut communication (∝ K·d) and weight loads (∝ d·m) while keeping quality, the nonlinear budget per token K·m must stay, so <b class="g">d is the only axis to cut</b>. The hypothesis: spend the savings growing N and K by α = d/ℓ, keeping cost the same while combinations grow']],
  foot: foot(paper('LatentMoE: Toward Optimal Accuracy per FLOP and Parameter in Mixture of Experts', 2026, '2601.18089') + ' §2.1–§2.3, §3 eqs. (1) · (2). Paper symbols: N (number of experts) = E, K = k, m: expert hidden width.') });
{
  /* 막대 폭은 차원에 비례(7168 = 280px) */
  const lt = (y, t, c, z) => T(24, y, t, { a: 'start', z: z || 18, b: z ? 800 : 600, c: c || 'mute' }), rows8 = (f) => [0, 1, 2, 3, 4, 5, 6, 7].map(f).join('');
  const head3 = (lab, k) => T(24, 36, lab, { a: 'start', z: 19, b: 800 }) + AR(300, 50, 300, 80, 'var(--mute)', 2.5) + T(314, 70, 'top-' + k + ' dispatch', { a: 'start', z: 17, b: 700, c: 'mute' });
  const B3 = head3('token x', 8) + kc(160, 16, 280, 28, 'v') + T(454, 36, 'd = 7168', { a: 'start', z: 18, b: 700, c: 'mute' })
    + rows8((i) => kc(160, 84 + i * 20, 280, 16, 'v')) + T(460, 160, '8 × 7168 = 57,344 elements', { a: 'start', z: 21, b: 800 })
    + lt(270, '384 experts, 44.0M each', 'ink', 20) + lt(302, 'nonlinear budget 8 × 2048 = 16,384') + lt(334, 'combinations C(384, 8) ≈ 1.1 × 10¹⁶');
  const A3 = head3("token x'", 16) + kc(160, 16, 140, 28, 'a', 'W↓x', 16) + kc(300, 16, 140, 28, 'x') + T(454, 36, 'ℓ = 3584 (halved by W↓)', { a: 'start', z: 18, b: 700, c: 'g' })
    + rows8((i) => kc(160, 84 + i * 20, 138, 16, 'a') + kc(302, 84 + i * 20, 138, 16, 'a')) + T(460, 160, '16 × 3584 = 57,344 elements', { a: 'start', z: 21, b: 800 }) + T(460, 190, 'unchanged', { a: 'start', z: 18, b: 700, c: 'g' })
    + lt(270, '768 experts, 22.0M each', 'ink', 20) + lt(302, 'nonlinear budget 16 × 2048 = 32,768', 'g') + lt(334, 'combinations C(768, 16) ≈ 6.0 × 10³²', 'g');
  principle({ part: 'p6', sub: 'LatentMoE: data path and cost', short: 'LatentMoE figure', labs: ['Before', 'After', 'Unchanged'],
    title: 'With half the width and twice the experts, comms and\nparameters hold while **nonlinear budget and choices grow**', metric: 'nonlinear budget k · width / token',
    B: { h: 'Standard MoE: send at width d to 8 experts', fig: B3, v: 16384, t: '16,384' }, A: { h: 'LatentMoE α = 2: send at width ℓ to 16', fig: A3, v: 32768, t: '32,768' },
    keep: 'Dispatch 57,344 elements / token, routed parameters 16.9B / layer and active 352M are the same. W↓ · W↑ add 51.4M / layer',
    foot: foot('Example calculation (d = 7168, expert width 2048). α = 2 (ℓ = 3584) is Kimi K3’s choice; the LatentMoE paper’s experiments use α = 4. Bar and cell widths are proportional to dimension. expert ' + tex(String.raw`3\cdot d_{in}\cdot 2048`) + '. ' + tex(String.raw`W_\downarrow, W_\uparrow`) + ' ' + tex(String.raw`2 \cdot 7168 \cdot 3584 = 51.4\text{M}`) + '. Routed parameters ' + tex(String.raw`384 \cdot 44.0\text{M} = 768 \cdot 22.0\text{M} = 16.9\text{B}`) + ', active ' + tex(String.raw`8 \cdot 44.0\text{M} = 16 \cdot 22.0\text{M} = 352\text{M}`) + '. Bars start at 0.') });
}
{
  const R3 = [['MMLU-Pro', 29.26, 34.91], ['MMLU', 58.95, 62.23], ['Code', 40.33, 41.50]];
  const g = R3.map((r, i) => { const y = i * 126; return T(0, y + 18, r[0], { a: 'start', z: 18, b: 800, c: 'mute' })
    + hb(200, y + 30, 720, 34, r[1], 0, 70, SUB, 'baseline', r[1].toFixed(2)) + hb(200, y + 70, 720, 34, r[2], 0, 70, NEW, 'LatentMoE', r[2].toFixed(2)); }).join('');
  evid({ part: 'p6', sub: 'LatentMoE: evidence', short: 'LatentMoE evidence',
    title: 'In a 95B MoE with active and total parameters matched,\nα = 4 latent **raises MMLU-Pro from 29.26 to 34.91**',
    body: cardS({ x: 120, y: 352, w: 1180, h: 588, d: .2, head: 'Compared with a granular MoE at the same hyperparameters, 300B tokens' }, sv(60, 84, 1060, 380, g) + src('Bars start at 0. The baseline is the 95BT-8BA granular MoE (6 of 128 experts + 2 shared)', 470)),
    nar: [['e', 'Controlled comparison (same hyperparameters, α = 4, ℓ = 1024, 300B tokens): baseline (8.47B active / 94.4B total) vs LatentMoE (8.44B / 94.8B): MMLU-Pro 29.26 → <b class="g">34.91</b>, MMLU 58.95 → 62.23, Code 40.33 → 41.50. Also in a hybrid Mamba-Attention 73B on 1T tokens: MMLU-Pro 48.30 → 52.87'],
      ['l', 'Quality holds only for α ≤ 4, and compressing without adding experts drops it sharply. At high concurrency throughput is up to 6% lower (small latent GEMMs). Experiments go up to 95B. Kimi K3 takes up feeding the fluctuating-scale u straight into W↑ as the problem at 896 experts']],
    foot: foot(paper('LatentMoE', 2026, '2601.18089') + ' §4 Table 2, §4.2 Table 3 · 4, §4.1, §4.3 Table 5.') });
}
drv({ part: 'p6', sub: 'Kimi K3 Stable LatentMoE: derivation', short: 'K3 derivation', steps: 3,
  title: 'At 896 experts LatentMoE’s activations blow up, so\nKimi K3 **adds RMSNorm, SiTU-GLU and QB**',
  head: 'How to grow LatentMoE stably to 896 experts and k = 16?',
  rows: [[tex(String.raw`u = \sum_{i \in T_k(x)} p_i\, E^{routed}_i(\class{dl_ℓ_d}{W_\downarrow} \class{dl_d_1}{x}),\qquad y = \sum_{j=1}^{N_s} E^{shared}_j(x) + \class{dl_d_ℓ}{W_\uparrow}\, \class{dl_ℓ_1}{u}`), 0, 110],
    [tex(String.raw`y = \sum_{j=1}^{\class{am}{2}} E^{shared}_j(x) + \class{dl_d_ℓ}{W_\uparrow}\, \class{dl_ℓ_1}{\class{g}{\mathrm{RMSNorm}}(u)}`), 1, 100],
    [tex(String.raw`\mathrm{SiTU\text{-}GLU}(x) = \Big(\class{g}{\beta_1 \tanh\tfrac{W_g x}{\beta_1}} \odot \sigma(W_g x)\Big) \odot \class{g}{\beta_2 \tanh\tfrac{W_u x}{\beta_2}}`), 2, 120],
    [tex(String.raw`\beta_1 = 4,\ \beta_2 = 25\ \Rightarrow\ \|\mathrm{SiTU\text{-}GLU}(x)\|_\infty \le \beta_1\beta_2 = 100,\qquad p_i:\ \text{QB}`), 3, 100]],
  z: 25, top: 84, fig: '<div class="abs" style="left:1230px;top:110px;width:400px">' + cardS({ x: 0, y: 0, w: 400, h: 200, d: .3, head: 'RMSNorm placement' }, inner(24, 80, 350, 20, 'after the weighted sum u, before W↑', 'b5'))
    + cardS({ x: 0, y: 226, w: 400, h: 200, d: .4, cls: 'gl', head: 'Configuration' }, inner(24, 80, 350, 20, '(896, 16, 2 shared, width 3072), ℓ = 3584 = d/2', 'b5')) + '</div>', fw: 400, cues: [],
  nar: [['p', 'Growing LatentMoE to 896 routed experts with k = 16 amplifies two failure modes. The routed path goes through almost four matrix products in a row (W↓, gated FFN, W↑), so at 2.8T scale <b class="am">internal activations blow up</b> (the original feeds the fluctuating-scale u straight into W↑, and both SwiGLU factors are unbounded), and balancing about 10³ experts is beyond where a fixed-γ bias works. No numbers'],
    ['i', 'RMSNorm between u and W↑ makes the routed path <b class="g">less sensitive to scale swings</b> before it joins the shared path. SiTU-GLU is a βtanh(·/β) soft cap: near the origin it matches SwiGLU to first order, its output is bounded at 100, and unlike a hard clamp its gradient beyond the bound is not 0']],
  foot: foot(paper('Kimi K3: Open Frontier Intelligence', 2026, '2607.24653') + ' §2.3 eqs. (11)–(12), App. B. 2.78T total, 104.2B active, d = 7168.') });
{
  const X = (v) => 70 + v / 100 * 1000, Y = (v) => 400 - Math.log10(Math.max(v, .1)) / 4 * 360;
  let s = axes(70, 40, 1000, 360, [[0, '0'], [25, '25'], [50, '50'], [75, '75'], [100, '100']], [[1, '1'], [10, '10'], [100, '100'], [1000, '10³'], [10000, '10⁴']], X, Y, 'input x (the same x on both branches)', '');
  s += T(70, 26, 'output f(x), log axis', { a: 'start', z: 17, b: 700, c: 'mute' });
  const sw = (x) => x * sig(x) * x, si = (x) => 4 * Math.tanh(x / 4) * sig(x) * 25 * Math.tanh(x / 25);
  const pts = (f) => [...Array(100).keys()].map((k) => { const x = 1 + k; return [X(x), Y(f(x))]; });
  s += L(70, Y(100), 1070, Y(100), 'stroke:' + NEW + ';stroke-width:2;stroke-dasharray:7 5') + T(1070, Y(100) - 10, 'cap 100', { a: 'end', z: 17, b: 800, c: 'g' })
    + poly(pts(sw), SUB, 4.5) + poly(pts(si), NEW, 5)
    + [[10, 100, 37.48], [50, 2500, 96.4]].map((p) => dot(X(p[0]), Y(p[1]), SUB) + T(X(p[0]) - 12, Y(p[1]) - 12, p[1].toLocaleString('en-US'), { a: 'end', z: 18, b: 800, c: 'amber' }) + dot(X(p[0]), Y(p[2]), NEW) + T(X(p[0]) + 12, Y(p[2]) + 28, p[2].toFixed(1), { a: 'start', z: 18, b: 800, c: 'g' })).join('')
    + T(X(80), Y(sw(80)) + 40, 'SwiGLU  x·σ(x)·x', { a: 'end', z: 19, b: 800, c: 'amber' }) + T(X(80), Y(si(80)) + 34, 'SiTU-GLU', { z: 19, b: 800, c: 'g' });
  evid({ part: 'p6', sub: 'SiTU-GLU and Kimi K3 evidence', short: 'K3 evidence',
    title: 'SiTU-GLU caps the output at 100, and K3, uncontrolled,\n**reports about 2.5× the scaling efficiency of K2**',
    body: cardS({ x: 120, y: 352, w: 1180, h: 588, d: .2, head: 'What do the two GLUs output as the input grows?' }, svk(60, 70, 1100, 470, .98, s)),
    nar: [['e', '<b class="am">No controlled comparison</b>. For RMSNorm it only says it “consistently improves validation loss and downstream benchmarks”, with no numbers or conditions, and there is no SiTU-GLU vs SwiGLU ablation. Headline: about 2.5× the scaling efficiency of K2 (OOD validation-loss scaling curves), the combined effect of KDA, AttnRes, Stable LatentMoE, data and recipe'],
      ['l', 'The paper has no limitations section. More experts and more active experts raise scheduling overhead and need dedicated kernels. The paper gives no reason for choosing β₁ = 4, β₂ = 25']],
    foot: foot('Input setting of paper Figure 4. ' + tex(String.raw`4\tanh(10/4)\,\sigma(10) \cdot 25\tanh(10/25) = 37.5`) + ', 96.4 at x = 50. ' + paper('Kimi K3', 2026, '2607.24653') + ' §2.3.1, App. B, §3.2 Fig. 7, §5.4.2.') });
}

/* ---------- PART 6 조건부 메모리 ---------- */
mapSlide(MAPCFG, 'p8', 6, 'The memory branch works outside the FFN,\nadding **lookup tables to embedding and residual**', 'Memory map');
drv({ part: 'p8', sub: 'Engram: derivation', short: 'Engram derivation', steps: 3,
  title: 'Without lookup, even named entities are rebuilt by compute,\nso Engram **looks up embedding tables with N-gram hashes**',
  head: 'What if some sparse parameters go from "pick and run" to "pick and read"?',
  rows: [[tex(String.raw`y = \sum_{i} g_i(h_t)\, E_i(h_t)\qquad(\text{MoE: picks computation from the hidden state})`), 0, 100],
    [tex(String.raw`e_t = \big\Vert_{n,k}\ E_{n,k}\big[\class{g}{\varphi_{n,k}}(x_{t-n+1:t})\big]\qquad(n\text{-gram} \times \text{hash head})`), 1, 100],
    [tex(String.raw`\alpha_t = \sigma\Big(\frac{\class{dl_1_d}{\mathrm{RMSNorm}(h_t)^\top} \class{dl_d_1}{\mathrm{RMSNorm}(W^K e_t)}}{\sqrt d}\Big),\quad \tilde v_t = \class{g}{\alpha_t}\, W^V e_t`), 2, 120],
    [tex(String.raw`P_{\mathrm{MoE}} = \rho\, P_{\mathrm{sparse}},\qquad P_{\mathrm{Engram}} = (1 - \rho)\, P_{\mathrm{sparse}}`), 3, 100]],
  z: 25, top: 84, cues: [],
  nar: [['p', 'It sets as the blocker that the Transformer <b class="am">has no native knowledge lookup</b> and imitates static patterns such as named entities and stock phrases with computation. “Diana, Princess of Wales” is resolved as an entity only after the attention and FFN of layers 1–6. The source is another branch (linguistics, N-gram models, interpretability), not a limit of MoE'],
    ['i', 'Conditional computation (MoE) and conditional memory (N-gram lookup) are two complementary sparsity axes. Handing static patterns to O(1) lookups <b class="g">frees early layers from reconstruction work and increases effective depth</b>, and since addresses depend only on token IDs the table can be prefetched from host memory']],
  foot: foot(paper('Conditional Memory via Scalable Lookup (Engram)', 2026, '2601.07372') + ' §2.2~§2.4. ' + tex(String.raw`P_{\mathrm{sparse}} = P_{\mathrm{tot}} - P_{\mathrm{act}}`) + '. After fusion it goes through a depthwise causal conv + SiLU and is added to the residual.') });
{
  const bx = (x, y, w, h, t1, t2, c) => B(x, y, w, h, c || 'var(--soft2)', c === NEW ? 'var(--gs)' : 'var(--card)', 8) + ML(x + w / 2, y + (t2 ? h / 2 - 2 : h / 2 + 7), [].concat(t1), { z: 18, b: 800, c: c === NEW ? 'g' : 'ink' }) + (t2 ? ML(x + w / 2, y + h / 2 + 22, [].concat(t2), { z: 14, b: 600, c: 'mute' }) : '');
  let s = ['New', 'York', 'City'].map((w, i) => bx(i * 120, 150, 104, 50, w)).join('') + T(170, 130, 'input tokens (current = City)', { z: 16, b: 700, c: 'mute' })
    + bx(400, 60, 230, 60, '2-gram', 'York City', NEW) + bx(400, 230, 230, 60, '3-gram', 'New York City', NEW) + AR(350, 165, 398, 90) + AR(350, 185, 398, 260)
    + bx(690, 60, 200, 60, 'K hash heads', [tex(String.raw`\varphi_{2,1} \dots \varphi_{2,K}`)]) + bx(690, 230, 200, 60, 'K hash heads', [tex(String.raw`\varphi_{3,1} \dots \varphi_{3,K}`)]) + AR(630, 90, 688, 90) + AR(630, 260, 688, 260);
  for (let r = 0; r < 2; r++) for (let k = 0; k < 6; k++) s += '<rect x="' + (950 + k * 24) + '" y="' + (50 + r * 170) + '" width="20" height="80" rx="3" style="fill:' + (k === 2 || k === 4 ? NEW : 'var(--soft)') + ';stroke:var(--soft2);stroke-width:1"/>';
  s += ML(1020, 160, ['table ', tex(String.raw`E_{2,k}`)], { z: 15, b: 700, c: 'mute' }) + ML(1020, 330, ['table ', tex(String.raw`E_{3,k}`)], { z: 15, b: 700, c: 'mute' }) + AR(890, 90, 948, 90) + AR(890, 260, 948, 260)
    + bx(1150, 145, 120, 60, 'concat', [tex(String.raw`e_t`)]) + AR(1094, 90, 1148, 165) + AR(1094, 260, 1148, 185) + bx(1320, 145, 150, 60, ['gate ', tex(String.raw`\alpha_t`)], [tex(String.raw`h_t`), ' compared'], NEW) + AR(1270, 175, 1318, 175)
    + AR(1395, 205, 1395, 280) + ML(1395, 306, [tex(String.raw`h_t`), ' + fused output'], { z: 18, b: 800 });
  slides.push({ part: 'p8', sub: 'Engram: data path', short: 'Engram figure',
    title: 'Engram hashes "York City" and "New York City" into\n**addresses, reads the tables and mixes them with a gate**',
    cues: [cue('Normalization', 'Engram normalizes token IDs first (tokenizer compression), then hashes')],
    foot: foot('Example sentence. Colored cells are example rows the hashes point to.'),
    body: cardS({ x: 120, y: 352, w: 1680, h: 588, d: .2, head: 'What does Engram read at the current token "City"?' }, sv(80, 150, 1520, 360, s)) });
}
{
  const X = (r) => 40 + r * 1000;
  let s = L(X(0), 100, X(1), 100, 'stroke:var(--mute);stroke-width:3') + [0, .25, .5, .75, 1].map((r) => L(X(r), 90, X(r), 110, 'stroke:var(--mute);stroke-width:2') + T(X(r), 138, String(r), { z: 17, b: 700, c: 'mute' })).join('')
    + '<rect x="' + X(.75) + '" y="76" width="' + (X(.8) - X(.75)) + '" height="48" rx="4" style="fill:' + NEW + ';fill-opacity:.8"/>' + T((X(.75) + X(.8)) / 2, 62, 'lowest loss at ρ ≈ 0.75–0.8', { z: 19, b: 800, c: 'g' })
    + T(X(1), 172, 'ρ = 1: pure MoE', { a: 'end', z: 18, b: 800 }) + T(X(0), 172, 'ρ = 0: all Engram', { a: 'start', z: 18, b: 800 }) + T((X(0) + X(1)) / 2, 22, 'ρ = MoE expert share of sparse parameters (2e20 · 6e20 FLOPs, bottom of the U)', { z: 18, b: 700, c: 'mute' });
  const R3 = [['validation loss', 1.634, 1.622, 1.5, 1.7, 3], ['MMLU', 57.4, 60.4, 0, 70, 1], ['BBH', 50.9, 55.9, 0, 70, 1]];
  s += T(0, 222, 'Engram-27B vs MoE-27B (262B tokens, 3.8B active · 26.7B total)', { a: 'start', z: 18, b: 800, c: 'mute' }) + R3.map((r, i) => { const y = 240 + i * 66;
    return hb(170, y, 360, 26, r[1], r[3], r[4], SUB, r[0] + ' MoE', r[1].toFixed(r[5])) + hb(170, y + 30, 360, 26, r[2], r[3], r[4], NEW, 'Engram', r[2].toFixed(r[5])); }).join('');
  evid({ part: 'p8', sub: 'Engram: evidence', short: 'Engram evidence',
    title: 'At the same total and active parameters, a 20–25% Engram\nshare **lowers the 9.9B loss from 1.7248 to 1.7109**',
    body: cardS({ x: 120, y: 352, w: 1180, h: 588, d: .2, head: 'How should sparse parameters be split between MoE and Engram?' }, sv(60, 80, 1080, 460, s)),
    nar: [['e', 'Controlled comparison: (a) with total and active parameters held equal (P_tot/P_act ≈ 10), varying ρ at 2e20 FLOPs (5.7B, 568M active) and 6e20 FLOPs (9.9B, 993M) gives a U-shaped loss with optimal ρ ≈ 75–80%. At 9.9B, ρ = 100% gives 1.7248 and ρ ≈ 80% gives <b class="g">1.7109</b>. (b) At 262B tokens, MoE-27B vs Engram-27B (ρ = 74.3%): val loss 1.634 → 1.622, MMLU 57.4 → 60.4, BBH 50.9 → 55.9'],
      ['l', 'As ρ → 0 memory cannot replace computation, and the optimal ρ was checked only at a fixed sparsity (ratio ≈ 10). Placing it in earlier layers helps offloading but weakens the gate’s context. Turning Engram off at inference leaves only 29–44% of factual-knowledge performance']],
    foot: foot(paper('Engram', 2026, '2601.07372') + ' §3.1 Figure 3 left, §4.1 Table 1, §6.3 Figure 6. The U curve reproduces only the location of the minimum. Engram share 20–25% = 1 − ρ (0.75–0.8). Loss bars start at 1.5, score bars at 0.') });
}
drv({ part: 'p8', sub: 'LongCat n-gram embedding: derivation', short: 'LongCat derivation', steps: 2,
  title: 'Adding more experts pays off less at high sparsity, so\nLongCat **adds hashed n-gram tables to the input embedding**',
  head: 'What if n-grams widen the input embedding instead of experts?',
  rows: [[tex(String.raw`e_i = E_0(t_i)\qquad(\text{token embedding})`), 0, 90],
    [tex(String.raw`e_i = \frac{1}{(N-1)K + 1}\Big(E_0(t_i) + \sum_{n=2}^{N}\sum_{k=1}^{K} W_{n,k}\, \class{g}{E_{n,k}\big(\mathcal{H}_{n,k}(t_{i-n+1}, \dots, t_i)\big)}\Big)`), 1, 130],
    [tex(String.raw`\mathcal{H}_n = \Big(\sum_{j=0}^{n-1} t_{i-j}\, V_0^{\,j}\Big) \bmod V_n\qquad(\text{rolling hash})`), 2, 120]],
  z: 22, top: 84, cues: [],
  nar: [['p', 'MoE became the standard for sparsity scaling, but gains shrink as scale and sparsity grow (citing Abnar 2025), and adding experts is also limited by communication and memory bandwidth. In the paper’s experiments MoE loss is log-linear in the total/active ratio, so <b class="am">the higher the ratio, the more expert parameters the same loss drop costs</b>'],
    ['i', 'The embedding layer is an O(1) lookup, an orthogonal axis that adds parameters with no routing cost, so in the high-ratio regime where expert gains have shrunk, <b class="g">giving parameters to hashed n-gram embeddings</b> yields lower loss at the same total parameters. Unlike Engram it adds to the input embedding, not through a gate in a middle layer']],
  foot: foot(paper('Scaling Embeddings Outperforms Scaling Experts in Language Models', 2026, '2601.21204') + ' §2 eqs. (1)–(3). The paper adopts the formulas from OverEncoding (Huang 2025). Used together with Embedding Amplification (√D scaling or LayerNorm, loss about −0.02). ' + tex(String.raw`V_0`) + ': base vocab (128K).') });
{
  const s = T(0, 24, 'LongCat-Flash-Lite, 68.5B total', { a: 'start', z: 20, b: 800 })
    + '<rect x="0" y="44" width="' + (37.1 / 68.5 * 1040).toFixed(1) + '" height="60" rx="5" style="fill:var(--soft2)"/>' + T(37.1 / 68.5 * 520, 82, 'rest 37.1B', { z: 19, b: 800 })
    + '<rect x="' + (37.1 / 68.5 * 1040 + 4).toFixed(1) + '" y="44" width="' + (31.4 / 68.5 * 1040 - 4).toFixed(1) + '" height="60" rx="5" style="fill:' + NEW + ';fill-opacity:.85"/>' + T(37.1 / 68.5 * 1040 + 31.4 / 68.5 * 520, 82, 'n-gram emb. 31.4B (46%)', { z: 19, b: 800, c: 'bg' })
    + T(0, 136, '2.9B–4.5B active per token (varies with zero-experts)', { a: 'start', z: 17, b: 700, c: 'mute' });
  const R3 = [['BBH', 38.54, 43.67], ['GPQA', 25.37, 29.66], ['MMLU', 64.81, 64.01]];
  const g = T(0, 186, 'Vanilla MoE vs Flash-Lite at the same total parameters (at 1.3T tokens)', { a: 'start', z: 18, b: 800, c: 'mute' }) + R3.map((r, i) => { const y = 206 + i * 86;
    return hb(170, y, 760, 32, r[1], 0, 70, SUB, r[0] + ' Vanilla', r[1].toFixed(2)) + hb(170, y + 38, 760, 32, r[2], 0, 70, i === 2 ? 'var(--soft2)' : NEW, 'Flash-Lite', r[2].toFixed(2)); }).join('');
  evid({ part: 'p8', sub: 'LongCat-Flash-Lite: evidence', short: 'LongCat evidence',
    title: 'Against an MoE of equal total size, LongCat-Flash-Lite\n**leads on BBH and GPQA and is slightly lower on MMLU**',
    body: cardS({ x: 120, y: 352, w: 1180, h: 588, d: .2, head: 'Where does the real model put its sparse parameters?' }, sv(60, 76, 1060, 480, s + g)),
    nar: [['e', 'Controlled comparison: (a) at 280M · 790M · 1.3B active and 300B tokens, pairing each NE model with an MoE given more experts to match total parameters, NE is lower in a suitable ratio range (the paper limits this to “specific regimes”). (b) Flash-Lite (68.5B, NE 31.4B) vs Vanilla, 1.3T tokens: BBH 38.54 → <b class="g">43.67</b>, GPQA 25.37 → 29.66, MMLU 64.81 → 64.01'],
      ['l', 'On a low-ratio base it is worse than adding experts, and once NE exceeds 50% of total parameters it loses to MoE. Beyond 20 layers the gain shrinks sharply (the embedding signal dilutes under pre-norm), and NE adds I/O and communication cost, needing large batches for a speed gain']],
    foot: foot('31.4 / 68.5 = 46%. Rest = 68.5 − 31.4 = 37.1B. ' + paper('Scaling Embeddings Outperforms Scaling Experts', 2026, '2601.21204') + ' §3.1 · §3.2.1, §3.3, §6.1 · §6.2 Table 1. Bars start at 0.') });
}

/* ---------- PART 9 정리 ---------- */
{
  const R = [['Method', 'What changed', 'Formula', 'Effect'],
    ['GELU · SwiGLU', 'Activation', tex(String.raw`x\Phi(x),\ \ (\mathrm{SiLU}(\class{dl_1_d}{x}\class{dl_d_d'-ff}{W_g}) \odot \class{dl_1_d}{x}\class{dl_d_d'-ff}{W_u})\class{dl_d'-ff_d}{W_d}`), 'smooth gate, same parameters'],
    ['Sparsely-Gated MoE', 'router · top-k', tex(String.raw`\mathrm{Softmax}(\mathrm{KeepTopK}(H(x), k))`), 'parameters decoupled from FLOPs'],
    ['GShard', 'FFN slot · capacity', tex(String.raw`\text{top-2},\ \ \tfrac1E\sum \tfrac{c_e}{S} m_e`), 'established Transformer MoE'],
    ['Switch · ST-MoE', 'aux loss · z-loss', tex(String.raw`\alpha E \sum f_i P_i,\ \ c_z L_z`), 'top-1, logit size suppressed'],
    ['Mixtral', 'expert = SwiGLU', tex(String.raw`(8, 2, 0, 14336)`), 'open coarse-grained reference'],
    ['DeepSeekMoE', 'expert split · shared', tex(String.raw`mK\ \text{of } mN,\ +K_s`), 'more combinations'],
    ['Fine-grained law', 'granularity', tex(String.raw`(g/G^{\gamma} + a)/N^{\alpha}`), 'optimal G > 1']];
  slides.push({ part: 'p9', sub: 'Summary ① activation · MoE arrives', title: 'Through 2024 the activation and MoE skeleton were set,\n**reaching fine-grained experts**', short: 'Summary ①', cues: [],
    body: table(120, 352, [330, 300, 560, 450], R, [72, 120, 66, 66, 66, 66, 66, 66], 19, (i, j) => j === 1 && i > 0, .2) });
}
{
  const R = [['Method', 'What changed', 'Formula', 'Effect'],
    ['Loss-Free', 'selection bias', tex(String.raw`\text{TopK by } s + b,\ b \mathrel{+}= u\,\mathrm{sign}(\bar c - c)`), 'aux gradient removed'],
    ['DeepSeek-V3', 'score · node limit', tex(String.raw`\mathrm{Sigmoid},\ \alpha = 10^{-4},\ M = 4`), 'standard frontier recipe'],
    ['Quantile Balancing', 'bias computation', tex(String.raw`-\mathrm{quantile}_{1-k/n}(s - \alpha)`), 'target load by quantile, no γ'],
    ['Hash Layers · V4', 'router', tex(String.raw`\mathrm{hash}(x_t),\ \sqrt{\mathrm{Softplus}}`), 'learned router removed in first 3 layers'],
    ['LatentMoE · K3', 'width', tex(String.raw`\class{dl_d_ℓ}{W_\uparrow} \mathrm{RMSNorm}(\sum g\, E(\class{dl_ℓ_d}{W_\downarrow} \class{dl_d_1}{x}))`), 'E · k × α at the same communication'],
    ['Engram · n-gram emb.', 'computation → lookup', tex(String.raw`E_{n,k}[\varphi(x_{t-n+1:t})]`), 'parameters without FLOPs']];
  slides.push({ part: 'p9', sub: 'Summary ② balance · routing · width · memory', title: 'Since 2024 bias, hashing, width and lookup have changed\n**the router and what lies outside the experts**', short: 'Summary ②', cues: [],
    body: table(120, 352, [330, 270, 640, 400], R, [76, 70, 70, 70, 70, 120, 70], 19, (i, j) => j === 1 && i > 0, .2) });
}
{
  const R = [['Method', 'Total parameters', 'FLOPs per token', 'dispatch · memory'],
    ['dense FFN', tex(String.raw`L \cdot P_{\mathrm{FFN}}`), tex(String.raw`2 \cdot P_{\mathrm{FFN}}`) + ' / layer', '—'],
    ['MoE (E, k)', tex(String.raw`\times E`), tex(String.raw`\times k`), tex(String.raw`T\,k\,d`) + ' elements'],
    ['GShard capacity', 'same', 'overflowing tokens dropped', 'C-slot buffer per expert'],
    ['DeepSeekMoE (split m×)', 'same', 'same', tex(String.raw`T\,mk\,d`) + ' elements'],
    ['LatentMoE (α)', 'same + W↓ · W↑', 'same', tex(String.raw`T\,(\alpha k)(d/\alpha) = T\,k\,d`)],
    ['Engram · n-gram emb.', '+ table (1 − ρ)', '≈ same (lookup)', 'table prefetched from host memory']];
  slides.push({ part: 'p9', sub: 'Cost grid', title: 'MoE grows parameters E× at the price of\n**dispatch communication, whose width latent MoE cuts**', short: 'Cost', cues: [],
    foot: foot('Dispatch elements = vectors sent per token × width (before deduplication). Host prefetch is from Engram paper §2.5.'),
    body: table(120, 352, [380, 380, 380, 500], R, 76, 19, (i, j) => (i === 5 && j === 3) || (i === 6 && j === 2), .2) });
}
{
  const R = [['Model', 'E', 'k', 'shared', 'expert width', 'total / active', 'Balance'],
    ['Mixtral 8x7B (2024)', '8', '2', '0', '14336', '47B / 13B', 'not disclosed'],
    ['DeepSeek-V3 (2024)', '256', '8', '1', '2048', '671B / 37B', 'aux-free bias + seq aux'],
    ['Qwen3-235B-A22B (2025)', '128', '8', '0', '—', '235B / 22B', 'global-batch aux loss'],
    ['DeepSeek-V4-Pro (2026)', '384', '6', '1', '3072', '1.6T / 49B', 'aux-free + hash in first 3 layers'],
    ['DeepSeek-V4-Flash (2026)', '256', '6', '1', '2048', '284B / 13B', 'aux-free + hash in first 3 layers'],
    ['Kimi K3 (2026)', '896', '16', '2', '3072 (ℓ 3584)', '2.78T / 104.2B', 'Quantile Balancing']];
  slides.push({ part: 'p9', sub: 'Adoption in 2026', title: 'Frontier models in 2026 grow E to the hundreds\nand **balance with a bias instead of a loss**', short: '2026 adoption',
    cues: [cue('What — means', 'The sources checked do not give that value')],
    body: table(120, 352, [400, 110, 90, 120, 230, 260, 430], R, 76, 19, (i, j) => j === 6 && i >= 4, .2) });
}
{
  const C = [['Finer splits cost systems', 'DeepSeekMoE stopped splitting because tiny experts lose efficiency, and the fine-grained law leaves communication cost out of the formula', 'LatentMoE keeps quality only for α ≤ 4, and its small GEMMs lower throughput by up to 6%'],
    ['Balance is approximate', 'V3’s batch-level balance is weak with small batches and domain shift at inference, patched with redundant experts', 'QB approximates its quantiles with mini-batch averages or histograms, and has no controlled comparison yet'],
    ['Why it works is unexplained', 'SwiGLU credits “divine benevolence”, and V4 writes that it does not understand the mechanism of routing outliers', 'The Hash Layers authors also conclude that no current routing works particularly well']];
  slides.push({ part: 'p9', sub: 'Limits and the next lineage', title: 'Small-expert systems cost, approximate balance and unclear\nmechanisms remain; **Parallelism takes over the systems side**', short: 'Limits',
    cues: [],
    body: C.map((c, i) => cardS({ x: 120 + i * 570, y: 352, w: 540, h: 420, d: .2 + i * .12, cls: i === 0 ? 'gl' : '', head: c[0] },
      inner(34, 90, 470, 23, c[1], 'b7') + '<div class="abs" style="left:34px;right:34px;top:236px;border-top:1.5px solid var(--line)"></div>' + inner(34, 258, 470, 21, c[2], 'b5 m'))).join('')
      + cardS({ x: 120, y: 796, w: 1680, h: 144, d: .6, head: 'Next' }, inner(40, 76, 1600, 23, '<b class="g">EP · DeepEP · grouped GEMM</b>, which spread experts across GPUs and send tokens to them, are covered in the Parallelism deck', 'b5')) });
}

slides.push({ part: 'end', plain: true, title: 'End', short: 'End', cues: [], body: el({ cls: 'end-t' }, 'End') });
window.DECK = { parts: PARTS, slides };
