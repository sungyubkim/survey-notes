/* Residual / Normalization deck.
 * 이 파일이 원본이고 deck.js는 tools/texify.mjs가 TeX 수식을 MathJax SVG로 미리 렌더해 만든다.
 * 표기: 층 l의 residual 입력 h_l, sublayer 출력 f_l, 블록 식 h_{l+1} = A(h_{≤l}, f_l). HC 계열은 mHC 원문 기호 H^pre, H^post ∈ R^{1×n}(쓰기는 전치), H^res ∈ R^{n×n}.
 * 방법별 장에서 초록(g)은 바로 앞 방법에 없던 항이고, 호박색(am)은 같은 장 안에서 초록과 구별할 두 번째 대상이다.
 * 계보도의 갈래 색: Norm 위치 검정, Norm 종류 호박색, branch 계수 회색, stream 넓히기 초록, 깊이 방향 검색 파랑. 점선 상자는 다른 갈래 · 통념 · 외부 출처. */
const NEW = 'var(--g)', SUB = 'var(--amber)';
/* 사용자 승인 예외(2026-12-19): 엔진 팔레트에 파란색이 없어 갈래 구분에만 --blue와 반투명 --bs를 쓴다.
 * 엔진 shell.css와 같은 선택자(:root, :root[data-theme=light])로 두 테마 값을 정의한다. 이 밖의 새 색 값은 쓰지 않는다. */
document.head.insertAdjacentHTML('beforeend', '<style>:root{--blue:#5AA9FF;--bs:rgba(90,169,255,.16)}:root[data-theme=light]{--blue:#1E64C8;--bs:rgba(30,100,200,.12)}.bl{color:var(--blue)}</style>');
const BLUE = 'var(--blue)';


const cue = (k, h) => ({ k, h: '<span style="word-break:keep-all">' + h + '</span>', s: 0 });
const foot = (s) => '<span class="m">* ' + s + '</span>';
const slides = [];

/* ---------- 조립 부품 ---------- */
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
const eqCard = (y, rows, d) => cardS({ x: 120, y, w: 1680, h: 34 + rows.length * 66, d: d || .2 },
  rows.map((r, i) => inner(34, 30 + i * 66, 290, 22, r[0], i === rows.length - 1 ? 'b8' : 'b7 m') + inner(330, 20 + i * 66, 1320, 31, KT(r[1]), i === rows.length - 1 ? 'b5 nw' : 'b5 m nw')).join(''));
const paper = (name, year, id, extra) => name + ', ' + year + ', arXiv:' + id + (extra ? '. ' + extra : '');

/* 유도 장: 큰 식 한 줄이 단계마다 바뀌고, 설명은 식 안의 \underbrace·\boxed 라벨이 맡는다.
 * 엔진의 data-b는 나타나기만 지원하므로 앞 단계 식은 다음 단계에서 배경색 반투명 판을 덮어 흐리게 남기고, 새 식은 그 아래 같은 x에 둔다.
 * rows: [식, 단계, 줄 높이]. fig: 오른쪽 미니 그림(카드 안 좌표의 html), extra: 카드 밖에 붙일 html(표 등). MathJax는 \text 안 한글을 serif로 그리므로 본문 글꼴로 바꾸고, 글자 칸(1000)을 채우도록 크기를 맞춘다.
 * \mathclap 라벨은 식 폭 밖으로 나가므로 가장 바깥 svg만 잘라 내지 않게 한다(안쪽 svg는 늘어나는 괄호 조각이라 잘라야 한다) */
const KT = (s) => s.replace(/font-size="884px" font-family="serif"/g, 'font-size="1000px" font-family="inherit"').replace('<svg ', '<svg overflow="visible" ');
const veil = (l, t, w, h) => '<div class="abs" style="left:' + l + 'px;top:' + t + 'px;width:' + w + 'px;height:' + h + 'px;background:var(--bg);opacity:.62;border-radius:10px"></div>';
/* nar가 있으면(논문 첫 장) 오른쪽 NC 카드에 막힌 지점·핵심 통찰을 두고, 식 카드를 1180 폭으로 줄인다(Linear Attention / SSM deck과 같음).
 * 이때 식 글자는 zr배(줄 높이는 그대로), 오른쪽 미니 그림(폭 fw, 기본 470)은 fk배로 줄여 식 오른쪽에 붙인다 */
const drv = (o) => { const nar = !!o.nar, fk = o.fk || .72, fw = o.fw || 470, zr = nar ? (o.zr || (o.fig ? .8 : 1)) : 1, lw = nar ? (o.nlw || (o.fig ? 770 : 1100)) : (o.lw || 1060);
  let y = o.top || 88;
  const body = o.rows.map((r, i) => { const h = r[2] || 120, nx = o.rows.map((q) => q[1]).filter((b) => b > r[1]), s = Hs(r[1], inner(44, y, lw, (o.z || 30) * zr, KT(r[0]), 'b5 nw'))
    + (nx.length ? Hs(Math.min.apply(null, nx), veil(24, y - 8, lw + (nar ? 16 : 40), h - 4)) : ''); y += h; return s; }).join('');
  let fig = o.fig || '';
  if (nar && fig) fig = fig.replace(/^<div class="abs" style="left:\d+px;top:\d+px(;width:\d+px)?">/, (m, w) => '<div class="abs" style="left:' + (1180 - fw * fk - 24).toFixed(0) + 'px;top:' + (84 + 490 * (1 - fk) / 2).toFixed(0) + 'px' + (w || '') + ';transform:scale(' + fk + ');transform-origin:0 0">');
  slides.push({ part: o.part, sub: o.sub, title: o.title, short: o.short, steps: o.steps, cues: o.cues, foot: o.foot,
    body: cardS({ x: 120, y: 352, w: nar ? 1180 : (o.w || 1680), h: 588, d: .2, cls: 'gl', head: o.head }, body + fig) + (nar ? NC(1325, 352, 475, 588, o.nar) : '') + (o.extra || '') }); };
/* 논문 서사 부품(Linear Attention / SSM deck과 같음): 첫 장에 막힌 지점(p)·핵심 통찰(i), 마지막 장에 근거(e)·남은 한계(l)를 화면 본문으로 둔다.
 * 글 높이는 글자 폭 근사(textW)로 줄 수를 어림해 위에서부터 쌓는다. NC는 카드 높이에 맞는 가장 큰 글자(22 → 19px)를 고른다 */
const NAR = { p: '막힌 지점', i: '핵심 통찰', e: '근거', l: '남은 한계' };
const hr = (t) => '<div class="abs" style="left:30px;right:30px;top:' + t + 'px;border-top:1.5px solid var(--line)"></div>';
const nH = (h, w, z) => { z = z || 19; return 30 + Math.max(1, Math.ceil(textW(h.replace(/<[^>]+>/g, ''), z) * 1.06 / w)) * z * 1.45; };
const nItem = (x, y, w, it, z) => inner(x, y, w, 17, NAR[it[0]], 'b8 g') + inner(x, y + 30, w, z || 19, it[1], 'b5');
const NC = (x, y, w, h, items, d) => { const need = (z) => items.reduce((a, it) => a + nH(it[1], w - 60, z) + 36, 26);
  const z = [22, 21, 20].find((v) => need(v) <= h - 30) || 19; let t = 26, s = '';
  items.forEach((it, k) => { if (k) { s += hr(t); t += 22; } s += nItem(30, t, w - 60, it, z); t += nH(it[1], w - 60, z) + 14; }); return cardS({ x, y, w, h, d: d == null ? .4 : d, cls: 'gl' }, s); };
/* 근거 장: 왼쪽 그림 카드(1180 폭), 오른쪽 근거·남은 한계 카드 */
const evid = (o) => slides.push({ part: o.part, sub: o.sub, short: o.short, title: o.title, cues: o.cues || [], foot: o.foot,
  body: (o.body || cardS({ x: 120, y: 352, w: 1180, h: 588, d: .2, head: o.head }, o.fig)) + NC(1325, 352, 475, 588, o.nar) });
/* 근거 장의 가로 막대 한 줄: 라벨(왼쪽), 값 v를 [mn, mx] 구간 기준 길이로, 끝에 값 글자 */
const hb = (x, y, w, h, v, mn, mx, c, lab, val) => { const bw = Math.max(3, (v - mn) / (mx - mn) * w); return T(x - 14, y + h / 2 + 7, lab, { a: 'end', z: 18, b: 700 }) + '<rect x="' + x + '" y="' + y + '" width="' + bw.toFixed(1) + '" height="' + h + '" rx="5" style="fill:' + c + ';fill-opacity:.82"/>'
  + T(x + bw + 12, y + h / 2 + 7, val, { a: 'start', z: 18, b: 800, c: c === NEW ? 'g' : c === SUB ? 'amber' : c === BLUE ? 'blue' : 'ink' }); };
/* 카드 안 SVG를 k배로 줄여 두는 부품(좌표는 원래 크기 기준) */
const svk = (l, t, w, h, k, s) => '<div class="abs" style="left:' + l + 'px;top:' + t + 'px"><svg viewBox="0 0 ' + w + ' ' + h + '" width="' + (w * k).toFixed(0) + '" height="' + (h * k).toFixed(0) + '" style="font-family:inherit;overflow:visible">' + s + '</svg></div>';


/* 단계(steps) 부품: b번째 → 에서 나타난다. 앞 단계 그림은 그대로 남으므로 시간축은 열을 하나씩 더하는 방식으로 그린다 */
const Gs = (b, s, d) => '<g data-b="' + b + '" class="fade" style="--d:' + (d || 0).toFixed(2) + 's">' + s + '</g>';
const Hs = (b, html) => '<div data-b="' + b + '" class="fade">' + html + '</div>';
/* 카드 안에 SVG를 두는 부품 */
const sv = (l, t, w, h, s) => '<div class="abs" style="left:' + l + 'px;top:' + t + 'px"><svg viewBox="0 0 ' + w + ' ' + h + '" width="' + w + '" height="' + h + '" style="font-family:inherit;overflow:visible">' + s + '</svg></div>';
/* 값 하나를 적은 칸: v는 0~1 농도, txt는 칸 안 숫자 */
const cell = (x, y, w, h, v, txt, c, edge) => '<rect x="' + x + '" y="' + y + '" width="' + (w - 2) + '" height="' + (h - 2) + '" rx="3" style="fill:' + (c || NEW) + ';fill-opacity:' + Math.max(.05, v).toFixed(2) + (edge ? ';stroke:' + edge + ';stroke-width:2.5' : '') + '"/>' + (txt == null ? '' : T(x + w / 2 - 1, y + h / 2 + 5, txt, { z: 15, b: 700, c: v > .55 ? 'bg' : 'ink' }));
const f2 = (v) => v.toFixed(2);
/* 표: cols는 열 너비, rows[0]은 머리글. hl(i,j)가 참이면 초록 */
/* rh가 배열이면 줄마다 높이가 다르다. 글은 첫 줄 높이 기준으로 위에 두어, 높은 줄의 남는 아래 칸에 크기 라벨이 들어간다 */
const table = (x, y, cols, rows, rh, size, hl, d) => {
  const W = cols.reduce((a, b) => a + b, 0), H = rows.map((_, i) => (Array.isArray(rh) ? rh[i] : rh)), r0 = H[0];
  return cardS({ x, y, w: W + 40, h: H.reduce((a, b) => a + b, 0) + 24, d }, rows.map((r, i) => {
    let cx = 20; const top = 12 + H.slice(0, i).reduce((a, b) => a + b, 0);
    return (i ? '<div class="abs" style="left:20px;right:20px;top:' + top + 'px;border-top:1.5px solid var(--line)"></div>' : '<div class="abs" style="left:0;right:0;top:0;height:' + (r0 + 12) + 'px;background:var(--soft)"></div>')
      + r.map((c, j) => { const h = inner(cx + 8, top + (r0 - size * 1.45) / 2, cols[j] - 16, i ? size : size - 1, c, i === 0 ? 'b8 m' : (hl && hl(i, j) ? 'b7 g' : (j === 0 ? 'b8' : 'b5'))); cx += cols[j]; return h; }).join('');
  }).join(''));
};



/* causal mask 격자: 행은 query 위치 t, 열은 key 위치 s다. f(t, s)가 색 이름(g·am·bl·ink)이면 계산하는 칸, 빈 값이면 계산하지 않는 칸이다. o.ov면 빈 칸을 그리지 않아 앞 단계 격자 위에 겹친다.
 * s > t(미래) 칸은 그리지 않는다. o.row는 테두리를 두를 query 행, o.ax는 축 라벨 표시 */
const CC = { g: 'var(--g)', am: 'var(--amber)', bl: 'var(--blue)', ink: 'var(--ink)', mute: 'var(--mute)' };
const box = (x, y, w, h, v, op) => '<rect x="' + x + '" y="' + y + '" width="' + (w - 2) + '" height="' + (h - 2) + '" rx="2" style="fill:' + (v ? CC[v] : 'var(--soft)') + (v ? ';fill-opacity:' + (op || .85) : ';stroke:var(--soft2);stroke-width:1') + '"/>';
const mgrid = (x0, y0, n, cs, f, o) => { o = o || {}; let s = '';
  for (let t = 0; t < n; t++) for (let k = 0; k <= t; k++) { const v = f(t, k); if (v || !o.ov) s += box(x0 + k * cs, y0 + t * cs, cs, cs, v, o.op); }
  if (o.row != null) s += '<rect x="' + (x0 - 3) + '" y="' + (y0 + o.row * cs - 3) + '" width="' + ((o.row + 1) * cs + 4) + '" height="' + (cs + 4) + '" rx="4" style="fill:none;stroke:var(--ink);stroke-width:2.5"/>';
  if (o.ax) s += T(x0, y0 - 10, 'key s →', { a: 'start', z: 15, b: 600, c: 'mute' }) + T(x0 - 8, y0 + cs - 5, 't', { a: 'end', z: 15, b: 700, c: 'mute' }) + T(x0 - 8, y0 + 2 * cs + 4, '↓', { a: 'end', z: 15, b: 700, c: 'mute' });
  return s; };

/* ---------- 층 스택 ---------- */
/* types의 i번째 글자가 layer i+1의 종류다. r 고정 상태 층, l local window 층, f FFN·MoE 층(Nemotron은 따로 센다), 그리고 global 층 종류:
 * u 종류 미확인(옅은 검정), a full(검정), s gated(검정 + 초록 테두리), n NoPE(회색), m gated + NoPE(회색 + 초록 테두리), q sparse(파랑). 아래가 layer 1 */
const LC = { r: [NEW, .38], l: [SUB, .75], a: ['var(--ink)', .82], s: ['var(--ink)', .82, NEW], n: ['var(--mute)', .9], m: ['var(--mute)', .9, NEW], q: [BLUE, .9], u: ['var(--ink)', .4], f: ['var(--soft2)', 1] };
const lst = (c, sw) => 'fill:' + c[0] + ';fill-opacity:' + c[1] + (c[2] ? ';stroke:' + c[2] + ';stroke-width:' + (sw || 2.5) : '');
const LN = { r: '고정 상태 층', l: 'local window 층', a: 'full global 층', s: 'gated global 층', n: 'NoPE global 층', m: 'gated + NoPE global 층', q: 'sparse global 층', u: 'global 층(종류 미확인)', f: 'FFN·MoE 층' };
const stack = (x, y, w, H, types, o) => { o = o || {}; const n = types.length, gap = n > 40 ? 1 : 2, ch = (H - gap * (n - 1)) / n; let s = '';
  for (let i = 0; i < n; i++) { const c = LC[types[i]], yy = y + H - (i + 1) * ch - i * gap;
    s += '<rect x="' + x + '" y="' + yy.toFixed(1) + '" width="' + w + '" height="' + Math.max(1, ch).toFixed(1) + '" rx="' + (ch > 8 ? 3 : 1) + '" style="' + lst(c, ch > 8 ? 2.5 : 1) + '"/>';
    if (o.tag && o.tag(i)) s += T(x + w + 10, yy + ch / 2 + 6, o.tag(i), { a: 'start', z: 16, b: 700, c: types[i] === 'l' ? 'amber' : types[i] === 'r' ? 'g' : 'ink' }); }
  if (o.lab) s += T(x + w / 2, y - 34, o.lab, { z: 19, b: 800, c: o.labC || 'ink' });
  if (o.sub) s += T(x + w / 2, y - 12, o.sub, { z: 15, b: 600, c: 'mute' });
  return s; };
const legend = (x, y, keys, dy) => keys.map((k, i) => '<rect x="' + x + '" y="' + (y + i * (dy || 30)) + '" width="22" height="18" rx="3" style="' + lst(LC[k]) + '"/>' + T(x + 32, y + i * (dy || 30) + 16, LN[k], { a: 'start', z: 17, b: 600 })).join('');
const legendH = (x, y, keys) => { let cx = x; return keys.map((k) => { const s = '<rect x="' + cx + '" y="' + y + '" width="22" height="18" rx="3" style="' + lst(LC[k]) + '"/>' + T(cx + 32, y + 16, LN[k], { a: 'start', z: 17, b: 600 }); cx += 64 + textW(LN[k], 17); return s; }).join(''); };
/* 위치 집합(1부터)만 global인 n층 */
const at = (n, pos, g) => [...Array(n).keys()].map((i) => pos.indexOf(i + 1) >= 0 ? (g || 'a') : 'r').join('');
/* 가로 막대 하나: 라벨, 길이 비율, 값 글자 */
const hbar = (x, y, lw, bw, lab, v, txt, c, hi) => T(x, y + 27, lab, { a: 'start', z: 19, b: 700 }) + '<rect x="' + (x + lw) + '" y="' + y + '" width="' + Math.max(4, bw * v).toFixed(1) + '" height="38" rx="5" style="fill:' + c + '"/>'
  + T(x + lw + Math.max(4, bw * v) + 12, y + 27, txt, { a: 'start', z: 20, b: hi ? 800 : 600, c: hi ? 'g' : 'ink' });


/* 행렬 크기 라벨 색: 같은 크기 기호는 같은 색(tools/deck-common.js 참고) */
const DIMC = { '1': '#8a8a8e', 'n': '#0a84ff', 'C': '#ff9f0a', 'd': '#30d158', 'r': '#bf5af2', 'n.d': '#ff375f', '4': '#40c8e0' };
/*@include deck-common*/
const PARTS = [
  { id: 'cover', tag: '', name: '표지' },
  { id: 'p1', tag: 'PART 1', name: '개요' },
  { id: 'p2', tag: 'PART 2', name: 'Norm 위치' },
  { id: 'p3', tag: 'PART 3', name: 'Norm 종류' },
  { id: 'p4', tag: 'PART 4', name: '초기화·스케일' },
  { id: 'p5', tag: 'PART 5', name: 'stream 넓히기' },
  { id: 'p6', tag: 'PART 6', name: '깊이 방향 검색' },
  { id: 'p7', tag: 'PART 7', name: '정리' },
  { id: 'end', tag: '', name: '마무리' },
];

/* ---------- 이 deck의 부품 ---------- */
/* 선 그래프의 점 목록 → path */
const poly = (pts, c, w, dash) => '<path d="M' + pts.map((p) => p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join(' L') + '" style="fill:none;stroke:' + c + ';stroke-width:' + (w || 3.5) + (dash ? ';stroke-dasharray:8 6' : '') + '"/>';
const dot = (x, y, c, r) => '<circle cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="' + (r || 7) + '" style="fill:' + c + '"/>';
const HL = tex(String.raw`h_l`), HL1 = tex(String.raw`h_{l+1}`);
/* 블록 그림: 왼쪽 h_l → 위쪽 skip 경로 → ⊕ → (덧셈 뒤 Norm) → h_{l+1}. 아래쪽 branch는 (입구 Norm) → F → (출구 Norm) → (계수).
 * o.pre/o.out/o.post: Norm 자리, o.coef: branch 계수 라벨, o.skip: skip 계수 라벨, o.hi: 초록으로 강조할 자리 이름(공백 구분), o.nm: Norm 이름 */
const blk = (o) => { o = o || {}; const W = o.w || 600, my = 40, by = 150, sx = 96, hi = (k) => (o.hi || '').split(' ').indexOf(k) >= 0;
  const nd = (x, y, w, k, lab) => B(x, y - 24, w, 48, hi(k) ? NEW : 'var(--soft2)', hi(k) ? 'var(--gs)' : 'var(--card)', 8) + ML(x + w / 2, y + 8, [lab], { z: 20, b: 800, c: hi(k) ? 'g' : 'ink' });
  const it = []; if (o.pre) it.push(['pre', o.nm || 'Norm']); it.push(['F', 'F']); if (o.out) it.push(['out', o.nm || 'Norm']); if (o.coef) it.push(['coef', o.coef]);
  const ox = o.post ? W - 200 : W - 92, bw = it.length > 2 ? 86 : 96, gap = 20, x0 = sx + 26;
  let s = ML(0, my + 8, [HL], { a: 'start', z: 22 }) + L(40, my, ox - 18, my, 'stroke:var(--mute);stroke-width:3');
  if (o.skip) s += nd((sx + ox) / 2 - 36, my, 72, 'skip', o.skip);
  s += '<circle cx="' + ox + '" cy="' + my + '" r="18" style="fill:var(--card);stroke:var(--mute);stroke-width:3"/>' + T(ox, my + 9, '+', { z: 28, b: 800, c: 'mute' });
  if (o.post) s += AR(ox + 18, my, ox + 44, my) + nd(ox + 46, my, 96, 'post', o.nm || 'Norm') + AR(ox + 142, my, W - 46, my);
  else s += AR(ox + 18, my, W - 46, my);
  s += ML(W - 40, my + 8, [HL1], { a: 'start', z: 22 }) + L(sx, my, sx, by, 'stroke:var(--mute);stroke-width:3');
  let px = sx; it.forEach((t, i) => { const x = x0 + i * (bw + gap); s += AR(px, by, x, by) + nd(x, by, bw, t[0], t[1]); px = x + bw; });
  return s + L(px, by, ox, by, 'stroke:var(--mute);stroke-width:3') + AR(ox, by, ox, my + 20); };
/* 선 그래프 축: x0,y0 왼쪽 위, w,h 크기, xs·ys는 [값, 라벨] 눈금, X·Y는 값→좌표 함수 */
const axes = (x0, y0, w, h, xs, ys, X, Y, xl, yl) => xs.map((t) => T(X(t[0]), y0 + h + 26, t[1], { z: 16, b: 600, c: 'mute' })).join('')
  + ys.map((t) => L(x0, Y(t[0]), x0 + w, Y(t[0]), 'stroke:var(--line);stroke-width:1') + T(x0 - 10, Y(t[0]) + 6, t[1], { a: 'end', z: 16, b: 600, c: 'mute' })).join('')
  + L(x0, y0 + h, x0 + w, y0 + h, 'stroke:var(--mute);stroke-width:1.5') + L(x0, y0, x0, y0 + h, 'stroke:var(--mute);stroke-width:1.5')
  + T(x0 + w / 2, y0 + h + 54, xl, { z: 17, b: 700, c: 'mute' }) + T(x0, y0 - 14, yl, { a: 'start', z: 17, b: 700, c: 'mute' });
/* n×m 숫자 행렬. v(i,j)는 값, c는 색, 행 합·열 합을 옆에 적는다(o.rs, o.cs) */
const mat = (x, y, M, cs, c, o) => { o = o || {}; let s = ''; const n = M.length, m = M[0].length, mx = o.mx || 1;
  for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) s += cell(x + j * cs, y + i * cs, cs, cs, Math.min(1, Math.abs(M[i][j]) / mx) * .85, o.fmt ? o.fmt(M[i][j]) : M[i][j].toFixed(2), c);
  if (o.rs) s += T(x + m * cs + 10, y - 8, '행 합', { a: 'start', z: 15, b: 700, c: 'mute' }) + o.rs.map((v, i) => T(x + m * cs + 10, y + i * cs + cs / 2 + 6, v, { a: 'start', z: 17, b: 800, c: o.rsC || 'ink' })).join('');
  if (o.cs) s += T(x - 8, y + n * cs + 24, '열 합', { a: 'end', z: 15, b: 700, c: 'mute' }) + o.cs.map((v, j) => T(x + j * cs + cs / 2 - 1, y + n * cs + 24, v, { z: 16, b: 800, c: o.csC || 'ink' })).join('');
  return s; };
/* 세로 막대 묶음: vals와 색, 0선 기준 위아래 */
const vbars = (x, y0, bw, gap, vals, sc, c, lab) => vals.map((v, i) => { const h = Math.abs(v) * sc, xx = x + i * (bw + gap);
  return '<rect x="' + xx + '" y="' + (v >= 0 ? y0 - h : y0).toFixed(1) + '" width="' + bw + '" height="' + Math.max(1, h).toFixed(1) + '" rx="3" style="fill:' + c + '"/>' + T(xx + bw / 2, v >= 0 ? y0 - h - 8 : y0 + h + 22, lab ? lab[i] : v.toFixed(2), { z: 16, b: 700 }); }).join('');

/* ---------- 구조 지도 (그리는 부품은 tools/deck-common.js의 mapSlide) ----------
 * decoder 한 층의 residual 경로: 이전 층 출력 → 깊이 가중합 → skip 줄(섞기 행렬 → skip 계수 → ⊕ → 덧셈 뒤 Norm)과
 * branch 줄(stream 읽기 → 입구 Norm → sublayer F → 출구 Norm → branch 계수 → ⊕). Norm 함수와 첫 층 V는 아래에서 들어온다.
 * 칸: [x, y, w, h, 이름, 바꾼 PART, 일부 방법에만 있는 칸이면 1(점선), 칸 아래 회색 글자] */
const MAP = {
  depth: [40, 180, 120, 48, '깊이 가중합', [6], 1, 'Σ α · v'], mix: [420, 180, 120, 48, '섞기 행렬', [5], 1, 'n × n'], skip: [600, 180, 120, 48, 'skip 계수', [4], 1, 'α > 1'],
  post: [1000, 180, 120, 48, '덧셈 뒤 Norm', [2], 1, 'Post-LN'], read: [180, 330, 120, 48, 'stream 읽기', [5], 1, 'n개 → 1개'], pre: [340, 330, 120, 48, '입구 Norm', [2], 0, 'Pre-LN'],
  F: [500, 330, 120, 48, 'sublayer F', 0, 0, 'attn · FFN'], out: [660, 330, 120, 48, '출구 Norm', [2], 1, 'Peri-LN'], coef: [820, 330, 120, 48, 'branch 계수', [4, 5], 1, 'α · λ · 쓰기'],
  prev: [40, 460, 120, 48, '이전 층 출력', [6], 0, 'embedding 포함'], fn: [340, 460, 120, 48, 'Norm 함수', [3], 0, 'LN · RMS · tanh'], v1: [500, 460, 120, 48, '첫 층 V', [6], 1, 'value 입력'] };
/* r = 0: [PART 번호, 이름, 바꾼 칸], r = 2~6: [논문, 가리키는 칸, 바꾼 것] */
const MAP_NOTES = {
  0: [[2, 'PART 2 Norm 위치', '덧셈 뒤 Norm을 입구 · 출구로'], [3, 'PART 3 Norm 종류', 'Norm 함수의 통계 줄이기'], [4, 'PART 4 초기화·스케일', 'branch 계수, skip 계수'],
    [5, 'PART 5 stream 넓히기', '읽기 · 섞기 · 쓰기 학습'], [6, 'PART 6 깊이 방향 검색', '이전 층 가중합, 첫 층 V']],
  2: [['Pre-LN 분석', ['post', 'pre'], '덧셈 뒤 LN을 branch 입구로'], ['Gemma 2 · Peri-LN', ['out'], 'branch 출구에 Norm 추가'], ['OLMo 2', ['pre', 'out'], '입구 Norm 없이 출구 Norm만']],
  3: [['RMSNorm', ['fn'], '평균 빼기 제거'], ['DyT', ['fn'], 'γ·tanh(αx) + β로 통계 제거']],
  4: [['ReZero', ['coef'], '0으로 시작하는 스칼라 α'], ['LayerScale', ['coef'], '채널별 diag(λ), 작은 ε'], ['DeepNorm', ['skip'], 'skip α > 1, 초기화 β < 1']],
  5: [['Hyper-Connections', ['read', 'mix', 'coef'], 'n stream 읽기·섞기·쓰기 학습'], ['mHC', ['mix'], '섞기를 doubly stochastic으로'], ['DeepSeek-V4', ['mix'], '1.6T에 n = 4, Sinkhorn 20회'],
    ['Gated Residuals', ['read', 'mix', 'coef'], '섞기 제거, 원소별 읽기 gate']],
  6: [['DenseFormer', ['depth'], '이전 출력의 정적 가중 평균'], ['Value Residual', ['v1'], '첫 층 V를 모든 층 V에'], ['Attention Residuals', ['depth', 'prev'], '층별 query의 depth softmax'],
    ['Kimi K3', ['depth', 'prev'], 'Block AttnRes, 9개만 보관']] };
/* 고정 선: 이전 층 출력이 깊이 가중합으로 올라가 skip 줄을 지나고, x 240에서 branch 줄로 갈라져 ⊕에서 다시 만난다 */
const MAP_WIRES = (() => { const ar = (x1, y1, x2, y2) => AR(x1, y1, x2, y2, 'var(--mute)', 2), ln = (x1, y1, x2, y2) => L(x1, y1, x2, y2, 'stroke:var(--mute);stroke-width:2'), lb = (x, y, s, a) => T(x, y, s, { a: a || 'start', z: 15, b: 700, c: 'mute' });
  return B(10, 100, 1220, 470, 'var(--line)', 'var(--soft)', 20) + T(30, 128, 'decoder 한 층 · residual 경로', { a: 'start', z: 17, b: 700, c: 'mute' })
    + ar(140, 460, 140, 229) + ar(160, 204, 419, 204) + ar(540, 204, 599, 204) + ar(720, 204, 946, 204) + ar(973, 204, 999, 204) + ar(1120, 204, 1150, 204) + lb(1190, 209, '다음 층', 'middle')
    + '<circle cx="960" cy="204" r="13" style="fill:var(--card);stroke:var(--mute);stroke-width:2"/>' + T(960, 211, '+', { z: 20, b: 800, c: 'mute' }) + lb(252, 194, 'residual stream')
    + ar(240, 204, 240, 329) + [300, 460, 620, 780].map((x) => ar(x, 354, x + 39, 354)).join('') + ln(940, 354, 960, 354) + ar(960, 354, 960, 218) + ar(420, 460, 420, 379) + ar(590, 460, 590, 379); })();
const MAPCFG = { M: MAP, notes: MAP_NOTES, wires: MAP_WIRES, nx: 1264, ny: 330, sub: '구조 지도',
  foot: ['초록 테두리 = 이 deck의 논문이 바꾼 칸, 번호 = 바꾼 PART. 점선 칸은 일부 방법에만 있음. sublayer F는 attention과 FFN에 같고, 층 쌓기는 생략한 개념도.',
    '초록 테두리 = 이 PART의 논문이 바꾼 칸, 번호 = 오른쪽 논문, 흐린 글자 = 다른 PART에서 바꾼 칸. 점선 칸은 일부 방법에만 있음. sublayer F는 attention과 FFN에 같고, 층 쌓기는 생략한 개념도.'] };

/* ---------- 표지 ---------- */
slides.push({ part: 'cover', plain: true, title: 'Residual / Normalization', short: '표지', cues: [],
  body: el({ cls: 'cover-green', rel: true, k: 'wipe' }) + coverBlocks()
    + el({ cls: 'cover-meta', d: .5 }, '2026-12')
    + el({ tag: 'h1', cls: 'cover-title', d: .45, style: 'top:360px;font-size:136px;line-height:1.15' }, 'Residual /<br>Normalization')
    + el({ x: 128, y: 700, d: .8, cls: 'b7', style: 'font-size:30px;color:var(--k)' }, 'Post-LN에서 mHC · Gated Residuals · AttnRes까지 · 갈래 5개') });

/* ---------- PART 1 개요 ---------- */
{
  const K1 = [['Norm 위치', 'Post-LN → Pre-LN → Peri-LN', '덧셈 뒤에서 branch 입출구로'], ['Norm 종류', 'LayerNorm → RMSNorm → DyT', '평균 빼기를 지우고, 통계를 없앰'], ['branch 계수', 'ReZero → LayerScale → DeepNorm', '0에서 시작하거나 skip을 키움']];
  const K2 = [['stream 넓히기', 'HC → mHC → Gated Residuals', 'DeepSeek-V4 · Qwen3.8-Next 채택'], ['깊이 방향 검색', 'DenseFormer → Value Residual → AttnRes', 'Kimi K3 채택']];
  const cd = (k, x, y, w, h, gl, d) => cardS({ x, y, w, h, d, cls: gl ? 'gl' : '', head: k[0] }, inner(30, 90, w - 60, 25, k[1], 'b8') + inner(30, 140, w - 60, 22, k[2], gl ? 'b7 g' : 'b5 m'));
  slides.push({ part: 'p1', sub: '결론', title: 'residual 계보는 단일 stream을 안정화하다\n**집계 연산자 A 자체를** 바꾸는 쪽으로 갔습니다', short: '결론', cues: [],
    body: inner(120, 348, 1680, 20, '2017~2022 · 한 줄 stream의 Norm과 계수', 'b8 m') + K1.map((k, i) => cd(k, 120 + i * 570, 390, 540, 200, false, .2 + i * .1)).join('')
      + inner(120, 652, 1680, 20, '2024~2026 · 집계 ' + tex(String.raw`h_{l+1} = A(h_{\le l}, f_l)`) + ' 자체', 'b8 g') + K2.map((k, i) => cd(k, 120 + i * 855, 700, 825, 200, true, .5 + i * .1)).join('') });
}
/* 동기 ①: Post-LN 마지막 층 gradient 상한의 L 의존 */
{
  const Ls = [6, 12, 24, 48], x0 = 110, y0 = 40, w = 860, h = 360, Y = (v) => y0 + h - v * h;
  let s = axes(x0, y0, w, h, [], [[0, '0'], [.5, '0.5'], [1, '1']], null, Y, '층 수 L', '상한의 L 의존 부분 (Post-LN = 1)');
  Ls.forEach((L_, i) => { const cx = x0 + 70 + i * 205, p = 1 / Math.sqrt(L_);
    s += '<rect x="' + cx + '" y="' + Y(1) + '" width="56" height="' + h + '" rx="4" style="fill:' + SUB + '"/>' + '<rect x="' + (cx + 64) + '" y="' + Y(p).toFixed(1) + '" width="56" height="' + (p * h).toFixed(1) + '" rx="4" style="fill:' + NEW + '"/>'
      + T(cx + 92, Y(p) - 10, p.toFixed(2), { z: 18, b: 800, c: 'g' }) + T(cx + 60, y0 + h + 28, 'L = ' + L_, { z: 18, b: 700 }); });
  s += B(x0 + 10, 470, 22, 18, SUB, SUB, 4) + T(x0 + 42, 486, 'Post-LN: L과 무관', { a: 'start', z: 18, b: 600 }) + B(x0 + 300, 470, 22, 18, NEW, NEW, 4) + ML(x0 + 332, 486, ['Pre-LN: ', tex(String.raw`1/\sqrt{L}`)], { a: 'start', z: 18, b: 600 });
  slides.push({ part: 'p1', sub: '왜 필요한가 ① Post-LN의 gradient', short: '동기: gradient',
    title: 'Post-LN은 출력 쪽 gradient가 커서\n**warmup 없이는 학습이 무너집니다**',
    cues: [],
    foot: foot(paper('On Layer Normalization in the Transformer Architecture', 2020, '2002.04745') + ' Theorem 1. ' + tex(String.raw`1/\sqrt{12} = 0.29`) + '.'),
    body: cardS({ x: 120, y: 352, w: 1060, h: 588, d: .2, head: '마지막 FFN 층 gradient 상한은 깊이 L에 따라 어떻게 되나?' }, sv(40, 70, 1000, 500, s))
      + cardS({ x: 1205, y: 352, w: 595, h: 588, d: .4, cls: 'gl', head: '초기화 시점의 상한' },
        inner(30, 96, 540, 20, 'Post-LN', 'b8 am') + '<div class="abs nw" style="left:30px;top:130px;font-size:26px">' + KT(tex(String.raw`\Big\|\tfrac{\partial \mathcal{L}}{\partial W^{2,L}}\Big\|_F \le O\big(d\sqrt{\ln d}\big)`)) + '</div>'
        + inner(30, 236, 540, 20, 'Pre-LN', 'b8 g') + '<div class="abs nw" style="left:30px;top:270px;font-size:26px">' + KT(tex(String.raw`\Big\|\tfrac{\partial \mathcal{L}}{\partial W^{2,L}}\Big\|_F \le O\big(d\sqrt{\ln d / \class{g}{L}}\big)`)) + '</div>'
        + '<div class="abs" style="left:30px;right:30px;top:380px;border-top:1.5px solid var(--line)"></div>'
        + inner(30, 404, 540, 20, '원인: LN의 Jacobian은 ' + tex(String.raw`O(\sqrt{d}/\|x\|)`) + '. Post-LN은 LN 입력 크기가 층마다 같아 gradient를 줄이지 못합니다', 'b5')) });
}
/* 동기 ②: Pre-LN hidden 크기 */
{
  const x0 = 110, y0 = 40, w = 860, h = 360, X = (l) => x0 + l / 48 * w, Y = (v) => y0 + h - v / 9 * h;
  let s = axes(x0, y0, w, h, [[0, '0'], [12, '12'], [24, '24'], [36, '36'], [48, '48']], [[0, '0'], [3, '3'], [6, '6'], [9, '9']], X, Y, '층 l', '');
  s += ML(x0, y0 - 14, [tex(String.raw`\|h_l\| / \sqrt{d}`), ' 상한'], { a: 'start', z: 17, b: 700, c: 'mute' });
  s += poly([...Array(49).keys()].map((l) => [X(l), Y(Math.sqrt(1 + 1.5 * l))]), NEW, 4.5) + poly([[X(0), Y(Math.sqrt(1.5))], [X(48), Y(Math.sqrt(1.5))]], SUB, 4.5, true);
  [6, 24, 48].forEach((l) => { const v = Math.sqrt(1 + 1.5 * l); s += dot(X(l), Y(v), NEW) + T(X(l) - 12, Y(v) - 14, v.toFixed(2), { a: 'end', z: 18, b: 800, c: 'g' }); });
  s += T(X(48), Y(Math.sqrt(1.5)) - 14, 'Post-LN 1.22', { a: 'end', z: 18, b: 800, c: 'amber' }) + T(X(40), Y(8.5) + 4, 'Pre-LN', { a: 'end', z: 18, b: 800, c: 'g' });
  slides.push({ part: 'p1', sub: '왜 필요한가 ② Pre-LN의 hidden 크기', short: '동기: hidden 크기',
    title: 'Pre-LN은 gradient를 고르게 하는 대신\n**hidden 크기가 깊이를 따라 커집니다**',
    cues: [],
    foot: foot('Xiong et al.(arXiv:2002.04745) 보조정리: Post-LN ' + tex(String.raw`\mathbb{E}\|x\|^2 = \tfrac32 d`) + ', Pre-LN ' + tex(String.raw`\mathbb{E}\|x_l\|^2 \le (1 + \tfrac{3l}{2})d`) + '. 점은 ' + tex(String.raw`\sqrt{1 + 1.5l}`) + '로 계산(l = 6, 24, 48).'),
    body: cardS({ x: 120, y: 352, w: 1060, h: 588, d: .2, head: '초기화 시점 hidden 크기는 층 l을 따라 어떻게 되나?' }, sv(40, 70, 1000, 500, s))
      + cardS({ x: 1205, y: 352, w: 595, h: 588, d: .4, cls: 'gl', head: '학습 중에는 더 커짐' },
        '<div class="abs nw" style="left:30px;top:96px;font-size:24px">' + KT(tex(String.raw`\mathrm{Var}(h_{l+1}) = \mathrm{Var}(h_l) + \mathrm{Var}\big(F(\mathrm{Norm}(h_l))\big)`)) + '</div>'
        + inner(30, 160, 540, 20, 'F의 출력이 ' + tex(String.raw`h_l`) + ' 크기를 따라가면 증가가 지수적일 수 있습니다', 'b5')
        + '<div class="abs" style="left:30px;right:30px;top:270px;border-top:1.5px solid var(--line)"></div>'
        + inner(30, 300, 540, 22, 'Peri-LN 관측: 3.2B Pre-LN의 상위 100개 hidden 절댓값이 0.5B token 시점에 <b class="am">FP16 최댓값(65,504)</b>을 넘음', 'b5')) });
}
/* 계보도: 열 = 갈래, 줄 = 연도. 실선 화살표 라벨 = 앞 논문이 남긴 한계(뒤 논문 첫 장의 막힌 지점).
 * 다른 갈래 · 통념 · 외부 논문에서 온 문제는 점선 상자(출처 + 막힌 지점)에서 점선 화살표로 잇는다. '채택'은 방법을 그대로 쓴 프로덕션 모델이다 */
{
  const X = [80, 400, 720, 1040, 1360], W = 260, H = 40, P = 68;
  const R = ['2016~17', '2019~20', '2021', '2022', '2024', "2024'", '2025', '2026', "2026'"], Y = {}; R.forEach((r, i) => { Y[r] = 4 + i * P; });
  const ST = { po: ['var(--ink)', 'var(--soft)'], ty: [SUB, 'var(--soft)'], co: ['var(--mute)', 'var(--card)'], st: [NEW, 'var(--gs)'], de: [BLUE, 'var(--bs)'] };
  const N = {}, node = (id, c, yr, name, sub, k) => { const x = X[c], y = Y[yr]; N[id] = { x, y }; return B(x, y, W, H, ST[k][0], ST[k][1], 10) + T(x + W / 2, y + 18, name, { z: 17, b: 800 }) + T(x + W / 2, y + 35, sub, { z: 13.5, b: 500, c: 'mute' }); };
  /* 점선 출처 상자: 첫 줄 출처, 둘째 줄 막힌 지점 */
  const tag = (id, c, yr, src, lim, dx, w) => { const x = X[c] + (dx || 0), y = Y[yr], ww = w || W; N[id] = { x, y, w: ww }; return B(x, y, ww, H, 'var(--mute)', 'none', 10, true) + T(x + ww / 2, y + 17, src, { z: 14.5, b: 800, c: 'mute' }) + T(x + ww / 2, y + 34, lim, { z: 13.5, b: 600, c: 'mute' }); };
  let s = R.filter((r) => r.indexOf("'") < 0).map((r) => T(0, Y[r] + 28, r, { a: 'start', z: 16, b: 700, c: 'mute' })).join('');
  s += [['PO', 0, '2016~17', 'Post-LN', '2017 · LN(h + F(h))', 'po'], ['PR', 0, '2019~20', 'Pre-LN 분석', '2020 · h + F(LN(h))', 'po'], ['PE', 0, '2024', 'Gemma 2 · Peri-LN', '2024 · 2025 · 입출구 Norm', 'po'], ['OL', 0, '2025', 'OLMo 2', '2025 · 출구 Norm만', 'po'],
    ['LN', 1, '2016~17', 'LayerNorm', '2016 · 평균·분산', 'ty'], ['RM', 1, '2019~20', 'RMSNorm', '2019 · 평균 제거', 'ty'], ['DY', 1, '2025', 'DyT', '2025 · γ·tanh(αx) + β', 'ty'],
    ['RZ', 2, '2019~20', 'ReZero', '2020 · 0 초기화 스칼라 α', 'co'], ['LS', 2, '2021', 'LayerScale', '2021 · 채널별 diag(λ)', 'co'], ['DN', 2, '2022', 'DeepNorm', '2022 · skip α > 1, 초기화 β < 1', 'co'],
    ['HC', 3, '2024', 'Hyper-Connections', '2024 · n stream + 학습 행렬', 'st'], ['MH', 3, '2025', 'mHC', '2025 · 섞기 행렬 doubly stochastic', 'st'], ['V4', 3, '2026', 'DeepSeek-V4', '2026 · 1.6T', 'st'], ['GR', 3, "2026'", 'Gated Residuals', '2026 · Qwen3.8-Next', 'st'],
    ['DF', 4, '2024', 'DenseFormer', '2024 · 이전 층 정적 가중 평균', 'de'], ['VR', 4, "2024'", 'Value Residual', '2024 · 첫 층 V를 모든 층에', 'de'], ['AR', 4, '2026', 'Attention Residuals', '2026 · depth softmax', 'de'], ['K3', 4, "2026'", 'Kimi K3', '2026 · 2.78T', 'de']].map((a) => node.apply(null, a)).join('');
  s += tag('tSW', 0, "2024'", 'Swin v2 (2021)의 출구 Norm', 'OLMo-0424의 gradient spike') + tag('tTN', 1, "2024'", '통념 (DyT 원문 Abstract)', 'Norm 층은 필수라고 여겨짐')
    + tag('tPO', 1, '2022', 'Post-LN (갈래 1)', '18층부터 발산', 0, 220) + tag('tHC', 3, '2022', 'Pre-LN · Post-LN (갈래 1)', '표현 collapse ↔ gradient 소실')
    + tag('tAR', 4, '2025', 'Pre-LN (갈래 1)', 'hidden이 O(L)로 커져 앞 층이 묻힘');
  const EL = (x, y, t, a) => T(x, y, t, { a: a || 'start', z: 14, b: 700, c: 'mute' });
  const ax = (id) => N[id].x + 44, bot = (id) => N[id].y + H, cy = (id) => N[id].y + H / 2, band = (a, b) => (bot(a) + N[b].y) / 2 + 5;
  const V = (a, b, c, lab, ly) => AR(ax(a), bot(a), ax(b), N[b].y - 1, c, 2.2) + EL(ax(a) + 10, ly || band(a, b), lab);
  const D = (a, b) => L(ax(a), bot(a), ax(b), N[b].y - 9, 'stroke:var(--mute);stroke-width:2;stroke-dasharray:6 4') + AR(ax(b), N[b].y - 10, ax(b), N[b].y - 1, 'var(--mute)', 2);
  const e = V('PO', 'PR', 'var(--ink)', '출력 쪽 gradient가 커서 warmup 필수') + V('PR', 'PE', 'var(--ink)', 'hidden 분산이 깊이를 따라 커짐', Y['2021'] + 28) + D('tSW', 'OL')
    + V('LN', 'RM', SUB, '평균·분산 계산이 step 시간을 늘림') + D('tTN', 'DY')
    + V('RZ', 'LS', 'var(--mute)', '스칼라 α 원형은 깊은 ViT에서 수렴 못 함')
    + L(N.tPO.x + 220, cy('tPO'), X[2] - 12, cy('tPO'), 'stroke:var(--mute);stroke-width:2;stroke-dasharray:6 4') + AR(X[2] - 12, cy('tPO'), X[2] - 1, cy('tPO'), 'var(--mute)', 2)
    + D('tHC', 'HC') + V('HC', 'MH', NEW, '섞기 행렬 무제약, 27B gain 약 3000', Y["2024'"] + 28) + V('MH', 'V4', NEW, '채택')
    + L(X[3], cy('MH'), X[3] - 30, cy('MH'), 'stroke:' + NEW + ';stroke-width:2.2') + L(X[3] - 30, cy('MH'), X[3] - 30, cy('GR'), 'stroke:' + NEW + ';stroke-width:2.2') + AR(X[3] - 30, cy('GR'), X[3] - 1, cy('GR'), NEW, 2.2)
    + EL(X[3] - 42, cy('GR') + 5, '섞기 행렬이 상태를 한 번 더 읽음', 'end')
    + V('DF', 'VR', BLUE, 'hidden 혼합이 attention 분포 손상') + D('tAR', 'AR') + V('AR', 'K3', BLUE, '채택')
    + L(X[4] + W, cy('DF'), X[4] + W + 20, cy('DF'), 'stroke:' + BLUE + ';stroke-width:2.2') + L(X[4] + W + 20, cy('DF'), X[4] + W + 20, cy('AR'), 'stroke:' + BLUE + ';stroke-width:2.2') + AR(X[4] + W + 20, cy('AR'), X[4] + W + 1, cy('AR'), BLUE, 2.2)
    + EL(X[4] + W + 10, band('VR', 'tAR'), '고정 가중치, 대규모로 키우기 어려움', 'end');
  const LG = [['po', 'Norm 위치'], ['ty', 'Norm 종류'], ['co', 'branch 계수'], ['st', 'stream 넓히기'], ['de', '깊이 방향 검색']];
  const lg = LG.map((g, i) => B(80 + i * 260, 628, 28, 24, ST[g[0]][0], ST[g[0]][1], 6) + T(118 + i * 260, 647, g[1], { a: 'start', z: 17, b: 600 })).join('')
    + B(1380, 628, 28, 24, 'var(--mute)', 'none', 6, true) + T(1418, 647, '점선: 다른 갈래 · 통념 · 외부 출처', { a: 'start', z: 17, b: 600 })
    + T(80, 682, '같은 갈래의 선택 논문 · Norm 위치: Wang et al. Pre-LN · Sandwich-LN · NormFormer · ResiDual\u2003\u2003Norm 종류: nGPT\u2003\u2003branch 계수: Fixup · SkipInit · Admin', { a: 'start', z: 16, b: 500, c: 'mute' })
    + T(80, 706, 'stream 넓히기: Frac-Connections · xHC · SimpleHC\u2003\u2003깊이 방향 검색: Highway · DenseNet · LAuReL · MUDDFormer · Dual Attention Residuals · MSAR', { a: 'start', z: 16, b: 500, c: 'mute' });
  slides.push({ part: 'p1', sub: '계보도', title: '앞 논문이 남긴 한계(화살표 라벨)를 다음 논문이 풀며\n**2024년부터 A를 바꾸는 두 갈래가** 나왔습니다', short: '계보도',
    cues: [cue('읽는 법', '열은 갈래입니다. "채택"은 방법을 그대로 쓴 프로덕션 모델입니다')],
    body: svg(120, 318, 1680, 714, G(.15, s) + G(.3, e) + G(.2, lg)) });
}
/* 통일 표기 */
{
  const fig = blk({ pre: 1 });
  const tag = (x, y, n, t) => T(x - 14, y + 6, n + ' ' + t, { a: 'start', z: 18, b: 800, c: 'g' });
  const ann = tag(110, 206, '①', '위치') + tag(196, 206, '②', '함수') + tag(330, 12, '③', 'skip · branch 계수');
  const sec = (x, n, lab, deep) => { const cw = n === 1 ? 72 : 36, ch = 28, cx = x + 120, yT = 30; let s = T(cx, 18, lab, { z: 18, b: 800 });
    for (let l = 0; l < 4; l++) for (let k = 0; k < n; k++) s += B(cx - n * cw / 2 + k * cw, yT + (3 - l) * ch, cw - 6, ch - 6, deep && l === 3 ? BLUE : n > 1 ? NEW : 'var(--soft2)', deep && l === 3 ? 'var(--bs)' : n > 1 ? 'var(--gs)' : 'var(--card)', 4);
    if (deep) { const xr = cx + cw / 2 - 2, yt = yT + (ch - 6) / 2; [0, 1, 2].forEach((l) => { const yl = yT + (3 - l) * ch + (ch - 6) / 2; s += '<path d="M' + xr + ' ' + yl + ' C' + (xr + 40 + l * 10) + ' ' + yl + ', ' + (xr + 40 + l * 10) + ' ' + yt + ', ' + (xr + 16) + ' ' + yt + '" style="fill:none;stroke:' + BLUE + ';stroke-width:2"/>'; }); s += AR(xr + 18, yt, xr + 2, yt, BLUE, 2); }
    return s + T(cx - n * cw / 2 - 12, yT + 3 * ch + 17, 'l = 1', { a: 'end', z: 14, b: 600, c: 'mute' }) + T(cx - n * cw / 2 - 12, yT + 17, 'l = 4', { a: 'end', z: 14, b: 600, c: 'mute' }); };
  slides.push({ part: 'p1', sub: '통일 표기', title: '모든 방법을 같은 블록 그림의 다섯 자리와\n**층 × stream 단면으로** 읽습니다', short: '통일 표기',
    cues: [],
    foot: foot(tex(String.raw`h_l`) + ': 층 l의 residual 입력, ' + tex(String.raw`f_l = F_l(\mathrm{Norm}(h_l))`) + ': sublayer 출력, ' + tex(String.raw`n`) + ': stream 수. 블록 그림은 Pre-LN.'),
    body: cardS({ x: 120, y: 352, w: 1680, h: 330, d: .2, head: '한 층의 블록 식 ' + tex(String.raw`h_{l+1} = A(h_{\le l},\, f_l)`) + '에서 무엇을 바꾸나?' },
        sv(60, 84, 640, 230, fig + ann)
        + '<div class="abs" style="left:780px;top:96px;width:860px">' + [['표준', tex(String.raw`A = h_l + f_l`)], ['④ stream 수와 혼합', tex(String.raw`x_{l+1} = \class{dl_n_n}{H^{res}} \class{dl_n_C}{x_l} + \class{dl_n_1}{H^{post\top}} F(\class{dl_1_n}{H^{pre}} \class{dl_n_C}{x_l})`)], ['⑤ 이전 층 가중치', tex(String.raw`h_l = \sum_{i<l} \alpha_{i\to l}\, v_i`)]]
          .map((r, i) => inner(0, [0, 70, 172][i], 300, 21, r[0], i ? 'b8 g' : 'b8') + inner(300, [0, 70, 172][i] - 4, 560, 24, r[1], 'b5 nw')).join('') + '</div>')
      + cardS({ x: 120, y: 700, w: 1680, h: 240, d: .4, cls: 'gl', head: 'residual stream 단면: 층 l(아래→위) × stream' },
        sv(160, 78, 1400, 150, sec(0, 1, '단일 stream (①~③)') + sec(500, 4, 'n = 4 stream (④)') + sec(1000, 1, '이전 층 검색 (⑤)', 1))) });
}
mapSlide(MAPCFG, 'p1', 0, '이 deck의 논문은 한 층의 residual 경로에서\n**Norm · 계수 · stream · 깊이 가중합을** 바꿨습니다', '구조 지도');

/* ---------- PART 2 Norm 위치 ---------- */
mapSlide(MAPCFG, 'p2', 2, 'Norm 위치 갈래는 덧셈 뒤에 있던 Norm을\n**branch 입구와 출구로** 옮겼습니다', 'Norm 위치 지도');
drv({ part: 'p2', sub: 'Pre-LN: 유도', short: 'Pre-LN 유도', steps: 2,
  title: 'warmup 없이 무너지는 Post-LN에서 LN을 branch로 옮겨\n**identity 경로를 Norm 밖에** 둡니다',
  head: 'Post-LN의 LN을 덧셈 뒤에서 branch 입구로 옮기면?',
  rows: [[tex(String.raw`h_{l+1} = \mathrm{LN}\big(h_l + F(h_l)\big)\qquad(\text{Post-LN})`), 0, 100],
    [tex(String.raw`h_{l+1} = h_l + F\big(\class{g}{\mathrm{LN}}(h_l)\big)\qquad(\text{Pre-LN})`), 1, 100],
    [tex(String.raw`\frac{\partial h_{l+1}}{\partial h_l} = \underbrace{\class{g}{I}}_{\text{LN을 안 거침}} + \frac{\partial F(\mathrm{LN}(h_l))}{\partial h_l}`), 2, 130]],
  z: 26, top: 84, lw: 1000, fig: sv(1120, 90, 520, 470, T(260, 14, 'Post-LN', { z: 18, b: 800, c: 'amber' }) + '<g transform="translate(-20,30) scale(.9)">' + blk({ post: 1, nm: 'LN', w: 600, hi: '' }) + '</g>'
    + T(260, 264, 'Pre-LN', { z: 18, b: 800, c: 'g' }) + '<g transform="translate(-20,280) scale(.9)">' + blk({ pre: 1, nm: 'LN', w: 600, hi: 'pre' }) + '</g>'), fw: 520, cues: [],
  nar: [['p', 'Transformer 학습에는 warmup이 필수로 여겨졌고, warmup은 최적화를 늦추고 하이퍼파라미터를 늘림. IWSLT14 De-En에서 Post-LN을 warmup 없이 학습하면 BLEU가 <b class="am">8.45</b>, warmup을 쓰면 약 34'],
    ['i', '초기화 시점의 Post-LN은 마지막 층 근처 gradient 상한이 L과 무관하게 커서 큰 학습률이 불안정함. LN을 branch 안으로 옮기면 상한이 ' + tex(String.raw`O(d\sqrt{\ln d / L})`) + '로 줄어 <b class="g">warmup 없이</b> 큰 학습률을 쓸 수 있음']],
  foot: foot(paper('On Layer Normalization in the Transformer Architecture', 2020, '2002.04745') + '. BLEU는 §3.2 Figure 2(a), 34는 그림에서 읽은 값.') });
{
  const row = (y, post) => { let s = T(0, y + 8, post ? 'Post-LN' : 'Pre-LN', { a: 'start', z: 20, b: 800, c: post ? 'amber' : 'g' }) + ML(150, y + 8, [tex(String.raw`h_0`)], { z: 20 });
    let x = 180; const bx = (xx, lab, c) => B(xx, y - 24, 76, 48, c, c === NEW ? 'var(--gs)' : 'var(--soft)', 8) + T(xx + 38, y + 8, lab, { z: 19, b: 800, c: c === NEW ? 'g' : c === SUB ? 'amber' : 'ink' });
    for (let l = 0; l < 4; l++) { s += AR(x, y, x + 38, y) + '<circle cx="' + (x + 56) + '" cy="' + y + '" r="16" style="fill:var(--card);stroke:var(--mute);stroke-width:2.5"/>' + T(x + 56, y + 8, '+', { z: 24, b: 800, c: 'mute' })
      + L(x + 56, y + 16, x + 56, y + 56, 'stroke:var(--line);stroke-width:2') + T(x + 56, y + 78, 'F', { z: 16, b: 700, c: 'mute' }); x += 72;
      if (post) { s += AR(x, y, x + 24, y) + bx(x + 26, 'LN', SUB); x += 102; } }
    if (!post) { s += AR(x, y, x + 24, y) + bx(x + 26, 'LN', NEW); x += 102; }
    s += AR(x, y, x + 40, y) + T(x + 48, y + 8, 'loss', { a: 'start', z: 19, b: 700 });
    return s; };
  const s = row(60, 1) + row(260, 0);
  slides.push({ part: 'p2', sub: 'Pre-LN: gradient 경로', short: 'Pre-LN 그림',
    title: 'Post-LN의 gradient는 매 층 LN을 지나고\n**Pre-LN은 끝의 LN 한 번만** 지납니다',
    cues: [],
    foot: foot('4층 예시.'),
    body: cardS({ x: 120, y: 352, w: 1680, h: 588, d: .2, head: 'loss에서 첫 층으로 돌아가는 길에 LN이 몇 번 있나?' }, sv(150, 110, 1400, 400, s)
      + inner(1160, 150, 460, 22, '<b class="am">LN 4번</b>: Jacobian이 층마다 곱해짐', 'b5') + inner(1160, 350, 460, 22, '<b class="g">LN 1번</b>: 나머지는 identity 덧셈', 'b5')) });
}
{
  /* 원리 장: 4층 예시에서 loss → 첫 층 gradient가 지나는 LN 수 */
  const chain = (post) => { const c = post ? SUB : NEW, cc = post ? 'amber' : 'g'; let s = ML(24, 70, [tex(String.raw`h_0`)], { a: 'start', z: 20 }), x = 60;
    const ln = (xx) => B(xx, 40, 56, 44, c, post ? 'var(--soft)' : 'var(--gs)', 8) + T(xx + 28, 70, 'LN', { z: 18, b: 800, c: cc });
    for (let l = 0; l < 4; l++) { s += AR(x, 62, x + 28, 62) + '<circle cx="' + (x + 44) + '" cy="62" r="14" style="fill:var(--card);stroke:var(--mute);stroke-width:2.5"/>' + T(x + 44, 69, '+', { z: 20, b: 800, c: 'mute' })
      + L(x + 44, 76, x + 44, 104, 'stroke:var(--line);stroke-width:2') + T(x + 44, 124, 'F', { z: 15, b: 700, c: 'mute' }); x += 58; if (post) { s += AR(x, 62, x + 24, 62) + ln(x + 26); x += 82; } }
    if (!post) { s += AR(x, 62, x + 24, 62) + ln(x + 26); x += 82; }
    return s + AR(x, 62, x + 30, 62) + T(x + 38, 69, 'loss', { a: 'start', z: 19, b: 700 }) + AR(x + 50, 160, 60, 160, c, 2.5) + T(70, 190, post ? 'gradient가 LN을 4번 지남' : 'gradient가 LN을 1번 지남', { a: 'start', z: 18, b: 800, c: cc }); };
  const lt = (y, t, c, z) => T(24, y, t, { a: 'start', z: z || 18, b: z ? 800 : 600, c: c || 'mute' });
  principle({ part: 'p2', sub: 'Pre-LN: Post-LN 비교', short: 'Pre-LN 비교',
    title: 'LN을 덧셈 뒤에서 branch 입구로 옮기면 warmup 없이도\n**9번째 epoch에 같은 BLEU에** 닿습니다', metric: 'BLEU 약 34 도달 epoch',
    B: { h: 'Post-LN: 덧셈 뒤 LN, warmup 4,000 step', fig: chain(1) + lt(250, 'warmup 없이 학습하면 BLEU 8.45', 'amber', 21) + lt(290, '출력 쪽 gradient 상한이 L과 무관하게 큼')
      + ML(24, 340, [tex(String.raw`\|\partial \mathcal{L} / \partial W^{2,L}\|_F \le O\big(d\sqrt{\ln d}\big)`)], { a: 'start', z: 20, c: 'amber' }), v: 15, t: '15번째' },
    A: { h: 'Pre-LN: branch 입구 LN, warmup 없음', fig: chain(0) + lt(250, 'warmup 없이 같은 lr_max로 학습', 'g', 21) + lt(290, '나머지 경로는 identity 덧셈이라 상한이 L로 줄어듦')
      + ML(24, 340, [tex(String.raw`\|\partial \mathcal{L} / \partial W^{2,L}\|_F \le O\big(d\sqrt{\ln d / \class{g}{L}}\big)`)], { a: 'start', z: 20 }), v: 9, t: '9번째' },
    keep: 'IWSLT14 De-En · 같은 모델 · 같은 lr_max 5e−4이고, LN 위치와 warmup(4,000 step → 없음)만 다릅니다',
    foot: foot('<span style="word-break:keep-all">' + paper('On Layer Normalization in the Transformer Architecture', 2020, '2002.04745') + ' §4.1 Figure 4, Theorem 1. 그림은 4층 예시. 막대는 같은 validation loss · BLEU(약 34, 그림에서 읽은 값)에 도달한 epoch이고 0에서 시작. BLEU 8.45는 §3.2 Figure 2(a).</span>') });
}
{
  const g = T(0, 24, 'warmup을 빼면 Post-LN의 BLEU는?', { a: 'start', z: 18, b: 800, c: 'mute' })
      + hb(330, 50, 640, 44, 34, 0, 36, 'var(--soft2)', 'Post-LN + warmup', '약 34') + hb(330, 108, 640, 44, 8.45, 0, 36, SUB, 'Post-LN, warmup 없음', '8.45')
      + T(0, 214, '같은 validation BLEU(약 34)에 도달한 epoch', { a: 'start', z: 18, b: 800, c: 'mute' })
      + hb(330, 240, 640, 44, 15, 0, 16, 'var(--soft2)', 'Post-LN + warmup 4,000', '15번째 epoch') + hb(330, 298, 640, 44, 9, 0, 16, NEW, 'Pre-LN, warmup 없음', '9번째 epoch');
  evid({ part: 'p2', sub: 'Pre-LN: 통념과 근거', short: 'Pre-LN 근거',
    title: '통념: Transformer 학습에는 warmup이 필수다\n→ Pre-LN: **warmup 없이 9 epoch에 같은 BLEU**에 닿습니다',
    body: cardS({ x: 120, y: 352, w: 1180, h: 588, d: .2, head: 'IWSLT14 De-En: warmup과 LN 위치만 바꾸면' }, sv(40, 90, 1100, 360, g)
      + hr(470) + inner(40, 490, 1100, 18, '통념(원문 Abstract): "one usually needs a carefully designed learning rate warm-up stage … shown to be crucial to the final performance"', 'b5 m')),
    nar: [['e', '통제 비교(IWSLT14 De-En, 같은 lr_max 5e−4): Post-LN은 warmup 4,000 step, Pre-LN은 warmup 없이 학습하면 Pre-LN의 <b class="g">9번째 epoch</b>가 Post-LN 15번째 epoch와 같은 validation loss · BLEU에 도달'],
      ['l', '원문에 한계 절은 없음. Pre-LN의 hidden 크기 상한은 ' + tex(String.raw`(1 + \tfrac{3l}{2})d`) + '로 층마다 커지고(장 4), Peri-LN과 AttnRes가 이를 문제로 삼음. DeepNet은 Pre-LN이 수렴한 Post-LN보다 BLEU가 0.5~1.0 낮다고 보고']],
    foot: foot(paper('On Layer Normalization in the Transformer Architecture', 2020, '2002.04745') + '. 위 막대는 §3.2 Figure 2(a), 아래 막대는 §4.1 Figure 4. 34는 그림에서 읽은 값, 막대는 0에서 시작.') });
}
drv({ part: 'p2', sub: 'Gemma 2 · OLMo 2 · Peri-LN: 유도', short: 'Peri-LN 유도', steps: 3,
  title: 'Pre-LN의 hidden 폭증을 막으려 branch 출구에 Norm을 더하면\n**분산 증가가 깊이에 선형**이 됩니다',
  head: 'Pre-LN의 branch 출력에 Norm을 하나 더 걸면?',
  rows: [[tex(String.raw`h_{l+1} = h_l + F\big(\mathrm{Norm}(h_l)\big)\qquad(\text{Pre-LN})`), 0, 100],
    [tex(String.raw`h_{l+1} = h_l + \class{g}{\mathrm{Norm}}\Big(F\big(\mathrm{Norm}(h_l)\big)\Big)\qquad(\text{Gemma 2, Peri-LN})`), 1, 100],
    [tex(String.raw`h_{l+1} = h_l + \class{g}{\mathrm{Norm}}\big(F(\class{am}{h_l})\big)\qquad(\text{OLMo 2: 입구 Norm 없음})`), 2, 100],
    [tex(String.raw`\mathrm{Var}(h_{l+1}) \approx \mathrm{Var}(h_l) + \class{g}{\beta_0}\ \Rightarrow\ \underbrace{\mathrm{Var}(h_L) \approx \mathrm{Var}(h_0) + L\beta_0}_{\text{깊이에 선형}}`), 3, 140]],
  z: 26, top: 84, lw: 1020, fig: sv(1130, 90, 520, 470, T(260, 14, 'Gemma 2 · Peri-LN', { z: 18, b: 800, c: 'g' }) + '<g transform="translate(-20,30) scale(.9)">' + blk({ pre: 1, out: 1, nm: 'Norm', hi: 'out' }) + '</g>'
    + T(260, 264, 'OLMo 2', { z: 18, b: 800, c: 'g' }) + '<g transform="translate(-20,280) scale(.9)">' + blk({ out: 1, nm: 'Norm', hi: 'out' }) + '</g>'), fw: 520,
  cues: [],
  nar: [['p', 'Peri-LN: Pre-LN도 큰 모델에서 불안정함. hidden 분산이 깊이를 따라 지수적으로 커져 3.2B의 상위 100개 hidden 절댓값이 0.5B token 시점에 FP16 최댓값을 넘음. OLMo 2: 전작 OLMo-0424에서 loss · gradient norm spike가 잦고 큰 모델일수록 심함. Gemma 2 원문은 "To stabilize training"만 적음'],
    ['i', 'Peri-LN: 출구 Norm이 branch가 더하는 분산을 거의 상수 ' + tex(String.raw`\beta_0`) + '로 묶어 분산 증가가 <b class="g">깊이에 선형</b>이 되고 gradient도 자기 정규화됨. OLMo 2 원문은 이유를 따로 설명하지 않고 Swin v2(Liu et al. 2021)를 출처로 밝힘']],
  foot: foot(paper('Gemma 2', 2024, '2408.00118') + ' · ' + paper('2 OLMo 2 Furious', 2025, '2501.00656') + ' · ' + paper('Peri-LN', 2025, '2502.02732') + '. ' + tex(String.raw`\beta_0`) + ': 출구 Norm 출력의 분산(학습 스케일 ' + tex(String.raw`\gamma`) + '가 정함).') });
{
  const C = [['① 덧셈 뒤 (Post-LN)', { post: 1, nm: 'LN' }, 'Transformer 2017', '출력 쪽 gradient 큼, warmup 필수'],
    ['② branch 입구 (Pre-LN)', { pre: 1, nm: 'LN' }, 'Wang et al. 2019 이후 많은 decoder', 'gradient 고름, hidden 커짐'],
    ['③ 입구 + 출구 (Peri-LN)', { pre: 1, out: 1, hi: 'out' }, 'Gemma 2 · 이름과 분석은 Peri-LN', '분산 증가가 깊이에 선형'],
    ['④ 출구만', { out: 1, hi: 'out' }, 'OLMo 2 (출처는 Swin v2)', 'QK-Norm과 함께일 때 spike 감소']];
  slides.push({ part: 'p2', sub: 'Norm 자리 네 곳', short: 'Norm 자리',
    title: 'Norm은 덧셈 뒤에서 branch 입구로, 다시 출구로\n**자리를 옮기며 두 문제를 나눠** 맡았습니다',
    cues: [],
    foot: foot('OLMo 2 원문(arXiv:2501.00656) §2.1은 출구 Norm 배치를 Swin Transformer v2(Liu et al. 2021)가 처음 제안했다고 적음.'),
    body: C.map((c, i) => cardS({ x: 120 + (i % 2) * 850, y: 352 + Math.floor(i / 2) * 300, w: 830, h: 282, d: .2 + i * .1, cls: i >= 2 ? 'gl' : '', head: c[0] },
      sv(24, 84, 560, 190, '<g transform="scale(.9)">' + blk(Object.assign({ w: 600, nm: 'Norm' }, c[1])) + '</g>')
      + inner(580, 96, 230, 20, c[2], 'b8') + inner(580, 170, 230, 19, c[3], i >= 2 ? 'b7 g' : 'b5 m'))).join('') });
}

{
  const V = [['400M', 49.69, 51.57], ['1.5B', 53.71, 56.55], ['3.2B', 56.69, 58.56]];
  const g = V.map((v, i) => { const y = i * 112; return hb(160, y, 760, 40, v[1], 40, 60, 'var(--soft2)', v[0] + ' Pre-LN', v[1].toFixed(2)) + hb(160, y + 46, 760, 40, v[2], 40, 60, NEW, 'Peri-LN', v[2].toFixed(2)); }).join('');
  evid({ part: 'p2', sub: 'Peri-LN · OLMo 2 · Gemma 2: 근거', short: 'Peri-LN 근거',
    title: 'Pre-LN이 안전한 기본값인가: 같은 lr에서\n**Peri-LN이 400M~3.2B 모두 Pre-LN을** 앞섰습니다',
    body: cardS({ x: 120, y: 352, w: 1180, h: 588, d: .2, head: 'Peri-LN Table 1: 벤치마크 평균, 크기마다 Pre-LN 대 Peri-LN' }, sv(60, 84, 1060, 320, g)
      + hr(420) + inner(40, 436, 1100, 18, '<b>OLMo 2</b>(§3.3.2 Figure 7): 재배치 단독은 효과가 없고("In isolation, neither of these changes yield good results"), QK-Norm과 함께 쓰면 gradient spike score가 0.108 → 0.069. 이 그림의 모델 크기 · token 수는 미확인', 'b5')
      + inner(40, 520, 1100, 18, '<b>Gemma 2</b>: 통제 비교 없음. 원문 §5 ablation은 Norm 배치를 다루지 않음', 'b5')),
    nar: [['e', '통제 비교(400M · 1.5B · 3.2B, DCLM-baseline 30B token, 5 seed, 두 배치 모두 lr 2e−3): 평균 49.69 → <b class="g">51.57</b>, 53.71 → <b class="g">56.55</b>, 56.69 → <b class="g">58.56</b>. Post-LN은 42.45 · 45.49 · 46.45. 발산한 checkpoint(대부분 Pre-LN)는 평균에서 뺌'],
      ['l', 'Peri-LN 실험은 3.2B · 30B token, DCLM 한 데이터까지. OLMo 2의 spike 제거(Figure 2)는 재배치 · QK-Norm · z-loss 등 8가지 조치와 데이터 변경을 한꺼번에 적용한 결과라 출구 Norm의 몫은 따로 드러나지 않음']],
    foot: foot(paper('Peri-LN', 2025, '2502.02732') + ' §4.1 Table 1 · ' + paper('2 OLMo 2 Furious', 2025, '2501.00656') + ' · ' + paper('Gemma 2', 2024, '2408.00118') + '. 막대는 40에서 시작. spike score: 최근 1,000개 이동 평균에서 7σ 넘게 벗어난 값의 비율.') });
}

/* ---------- PART 3 Norm 종류 ---------- */
mapSlide(MAPCFG, 'p3', 3, 'Norm 종류 갈래는 Norm의 자리는 그대로 두고\n**Norm 함수의 통계를** 줄이거나 없앴습니다', 'Norm 종류 지도');
drv({ part: 'p3', sub: 'RMSNorm: 유도', short: 'RMSNorm 유도', steps: 2,
  title: 'LayerNorm의 평균·분산 계산이 step 시간을 늘려\n**RMSNorm은 평균 빼기를 지우고 RMS로만** 나눕니다',
  head: 'LayerNorm의 두 통계 중 평균을 버리면?',
  rows: [[tex(String.raw`\mathrm{LN}(x) = \gamma \odot \frac{x - \mu}{\sigma} + \beta,\qquad \mu = \tfrac1d \textstyle\sum_i x_i,\ \ \sigma = \sqrt{\tfrac1d \sum_i (x_i - \mu)^2}`), 0, 120],
    [tex(String.raw`\mathrm{RMSNorm}(x) = \gamma \odot \frac{x}{\class{g}{\mathrm{RMS}(x)}},\qquad \mathrm{RMS}(x) = \sqrt{\tfrac1d \textstyle\sum_i x_i^2}`), 1, 120],
    [tex(String.raw`\mu = 0\ \Rightarrow\ \mathrm{RMS}(x) = \sigma\qquad \underbrace{\text{평균이 0이면 두 식이 같음}}_{\text{원문은 bias 유지}}`), 2, 130]],
  z: 26, top: 90, cues: [],
  nar: [['p', 'LayerNorm은 step 수로는 빨리 수렴하지만 step당 계산이 늘어 이득을 깎음. GRU RNNSearch에서 baseline loss 7.0일 때 LayerNorm은 같은 step으로 5.4, <b class="am">같은 시간으로는 5.9</b>. 원문은 망이 크고 깊을수록 이 비용이 커진다고 씀'],
    ['i', 'LayerNorm의 성공은 re-centering이 아니라 <b class="g">re-scaling 불변성</b> 덕분이라는 가설. 평균 빼기는 hidden · gradient의 분산을 줄이지 않으므로 버리고 RMS로만 나눠도 re-scaling 불변성은 남음']],
  foot: foot(paper('Root Mean Square Layer Normalization', 2019, '1910.07467') + '. 막힌 지점의 loss는 원문 Figure 1.') });
{
  const x = [1, 2, 3, 6], ln = [-1.069, -0.535, 0, 1.604], rm = [0.283, 0.566, 0.849, 1.697];
  const panel = (px, lab, vals, c, sc, sub) => T(px + 130, 30, lab, { z: 20, b: 800, c: c === NEW ? 'g' : c === SUB ? 'amber' : 'ink' }) + T(px + 130, 56, sub, { z: 16, b: 600, c: 'mute' }) + L(px, 280, px + 260, 280, 'stroke:var(--mute);stroke-width:1.5') + vbars(px + 10, 280, 46, 18, vals, sc, c);
  const s = panel(0, '입력 x', x, 'var(--soft2)', 26, '평균 3, RMS 3.54') + AR(290, 200, 350, 200) + panel(370, 'LayerNorm', ln, SUB, 80, '평균을 빼서 부호가 바뀜') + panel(740, 'RMSNorm', rm, NEW, 80, 'x에 비례, 방향 그대로');
  slides.push({ part: 'p3', sub: 'RMSNorm: 예시 벡터', short: 'RMSNorm 그림',
    title: 'RMSNorm은 크기만 맞추고\n**벡터의 방향은 그대로** 둡니다',
    cues: [],
    foot: foot('예시 값, ' + tex(String.raw`\gamma = 1,\ \beta = 0`) + '. ' + tex(String.raw`\mu = 3,\ \sigma = \sqrt{3.5} = 1.87,\ \mathrm{RMS} = \sqrt{12.5} = 3.54`) + '.'),
    body: cardS({ x: 120, y: 352, w: 1680, h: 588, d: .2, head: '같은 벡터 x = [1, 2, 3, 6]을 두 Norm에 넣으면? (d = 4)' }, sv(300, 110, 1080, 420, s)) });
}
{
  const g = T(0, 22, 'WMT14 En-De BLEU', { a: 'start', z: 18, b: 800, c: 'mute' })
      + hb(300, 40, 640, 40, 26.6, 0, 30, SUB, 'newstest2014 LayerNorm', '26.6') + hb(300, 86, 640, 40, 26.8, 0, 30, NEW, 'RMSNorm', '26.8')
      + hb(300, 146, 640, 40, 27.7, 0, 30, SUB, 'newstest2017 LayerNorm', '27.7') + hb(300, 192, 640, 40, 27.7, 0, 30, NEW, 'RMSNorm', '27.7')
      + T(0, 284, '1k step 학습 시간 (초)', { a: 'start', z: 18, b: 800, c: 'mute' })
      + hb(300, 302, 640, 40, 248, 0, 260, SUB, 'LayerNorm', '248') + hb(300, 348, 640, 40, 231, 0, 260, NEW, 'RMSNorm', '231 (−6.9%)');
  evid({ part: 'p3', sub: 'RMSNorm: 근거', short: 'RMSNorm 근거',
    title: 'Transformer에서 re-centering을 빼도 BLEU는 같고\n**1k step 시간은 6.9% 줄었습니다**',
    head: 'Transformer base에서 LayerNorm만 RMSNorm으로 바꾸면', fig: sv(60, 90, 1060, 420, g),
    nar: [['e', '통제 비교(WMT14 En-De, Transformer base, 300K step, V100): 정규화가 없으면 학습에 실패(BLEU 0). newstest2014 / 2017 BLEU는 LayerNorm 26.6 / 27.7, RMSNorm 26.8 / 27.7이고, 1k step당 248초 → <b class="g">231초</b>'],
      ['l', 'RMSNorm이 모든 re-centering 연산에 불변인 것은 아님. Transformer는 순차 정규화 연산이 적어 이득이 7~9%로 작음. 원문 초록의 "7%~64%"에서 64%는 이미지-캡션 검색의 pRMSNorm 값']],
    foot: foot(paper('Root Mean Square Layer Normalization', 2019, '1910.07467') + ' §6.1 Table 4. 막대는 0에서 시작. ' + tex(String.raw`(248 - 231) / 248 = 6.9\%`) + '.') });
}
drv({ part: 'p3', sub: 'DyT: 유도', short: 'DyT 유도', steps: 2,
  title: 'Norm 층은 필수라는 통념을 시험하려 DyT는\n**통계 대신 γ·tanh(αx) + β 원소별 연산으로** 바꿉니다',
  head: 'token마다 d개 원소로 구하는 RMS를 없애면?',
  rows: [[tex(String.raw`\mathrm{RMSNorm}(x) = \gamma \odot \frac{x}{\mathrm{RMS}(x)}\qquad(\text{token마다 } d\text{개 원소의 통계})`), 0, 110],
    [tex(String.raw`\mathrm{DyT}(x) = \gamma \odot \tanh(\class{g}{\alpha}\, x) + \beta\qquad(\alpha:\ \text{학습 스칼라})`), 1, 110],
    [tex(String.raw`\alpha = 1:\ \ [0.5,\ 1,\ 3,\ 10] \mapsto [0.46,\ 0.76,\ 0.995,\ \class{g}{1.00}]`), 2, 110]],
  z: 26, top: 90, lw: 1040, fig: sv(1140, 100, 500, 450, (() => { const X = (v) => 40 + (v + 4) / 8 * 420, Y = (v) => 200 - v * 140;
    return L(40, 200, 460, 200, 'stroke:var(--line);stroke-width:1.5') + L(250, 40, 250, 360, 'stroke:var(--line);stroke-width:1.5')
      + poly([[X(-1.1), Y(-1.1)], [X(1.4), Y(1.4)]], 'var(--mute)', 3, true) + poly([...Array(81).keys()].map((k) => { const v = -4 + k * .1; return [X(v), Y(Math.tanh(v))]; }), NEW, 5)
      + T(X(1.5), Y(1.4) - 6, 'y = x', { a: 'start', z: 17, b: 700, c: 'mute' }) + T(X(4), Y(1) - 14, 'tanh(x)', { a: 'end', z: 18, b: 800, c: 'g' }) + T(250, 420, '0 근처는 선형, 큰 값은 ±1로', { z: 17, b: 700, c: 'mute' }); })()), fw: 500, cues: [],
  nar: [['p', '통념: "Normalization layers are ubiquitous in modern neural networks and have long been considered essential"(원문 Abstract). 원문은 이 믿음을 시험할 문제로 세움'],
    ['i', '학습된 Transformer의 깊은 층 LN 입출력은 tanh 같은 S자를 그림. 0 근처는 선형으로 두고 큰 값만 누르는 이 모양을 원소별 ' + tex(String.raw`\tanh(\alpha x)`) + '로 흉내 내면 <b class="g">통계 없이</b> Norm 역할이 남음']],
  foot: foot(paper('Transformers without Normalization', 2025, '2503.10622') + '. 마지막 줄은 ' + tex(String.raw`\tanh`) + '로 계산한 예시.') });
{
  const X = (v) => 80 + (v + 8) / 16 * 1000, Y = (v) => 240 - v * 90;
  let s = axes(80, 40, 1000, 400, [[-8, '−8'], [-4, '−4'], [0, '0'], [4, '4'], [8, '8']], [[-2, '−2'], [0, '0'], [2, '2']], X, Y, 'Norm 입력 x', 'Norm 출력');
  [[1, 'σ = 1'], [2, 'σ = 2'], [4, 'σ = 4']].forEach((t, k) => { const sg = t[0]; s += poly([[X(-2 * sg), Y(-2)], [X(2 * sg), Y(2)]], 'var(--mute)', 3); });
  s += T(X(1.2), Y(-1.2), '회색 직선: 토큰 σ = 1, 2, 4', { a: 'start', z: 19, b: 700, c: 'mute' }) + T(X(1.2), Y(-1.2) + 30, '기울기 1, 1/2, 1/4', { a: 'start', z: 18, b: 600, c: 'mute' });
  s += poly([...Array(161).keys()].map((k) => { const v = -8 + k * .1; return [X(v), Y(2 * Math.tanh(v / 2))]; }), NEW, 5) + T(X(-7), Y(1.2), '2·tanh(x/2)', { a: 'start', z: 19, b: 800, c: 'g' });
  slides.push({ part: 'p3', sub: 'DyT: 왜 tanh인가', short: 'DyT 그림',
    title: '토큰마다 기울기 1/σ가 다른 직선을 모으면\n**Norm의 입출력은 S자** 모양이 됩니다',
    cues: [],
    foot: foot('예시: 평균 0인 토큰 셋, 각 토큰의 원소는 ±2σ 안. 초록은 비교용 곡선.'),
    body: cardS({ x: 120, y: 352, w: 1680, h: 588, d: .2, head: '분산이 다른 토큰 셋을 같은 Norm에 넣으면 입출력이 어떻게 보이나?' }, sv(260, 60, 1160, 500, s)) });
}

{
  const G3 = [['ViT-B top-1 (%)', 82.3, 82.5, 100, (v) => v.toFixed(1)], ['ViT-L top-1 (%)', 83.1, 83.6, 100, (v) => v.toFixed(1)], ['LLaMA 7B zero-shot 평균', .513, .513, .6, (v) => v.toFixed(3)]];
  const g = G3.map((r, i) => { const y = i * 126; return T(0, y + 18, r[0], { a: 'start', z: 18, b: 800, c: 'mute' }) + hb(200, y + 30, 760, 34, r[1], 0, r[3], SUB, 'LN', r[4](r[1])) + hb(200, y + 70, 760, 34, r[2], 0, r[3], NEW, 'DyT', r[4](r[2])); }).join('');
  evid({ part: 'p3', sub: 'DyT: 통념과 근거', short: 'DyT 근거',
    title: '통념: Norm 층은 깊은 망 학습에 필수다\n→ DyT: **LN만 tanh로 바꿔도 같은 recipe에서 성능이 같습니다**',
    body: cardS({ x: 120, y: 352, w: 1180, h: 588, d: .2, head: '같은 recipe · 하이퍼파라미터에서 LN만 DyT로 바꾸면' }, sv(60, 84, 1060, 370, g)
      + hr(470) + inner(40, 490, 1100, 18, '통념(원문 §1): Norm 층은 "widely regarded as crucial, if not indispensable"', 'b5 m')),
    nar: [['e', '통제 비교(LN만 교체): ImageNet-1K top-1 ViT-B 82.3 → 82.5, ViT-L 83.1 → 83.6. LLaMA 7B(Pile 200B token) 15개 zero-shot 평균 / loss는 0.513 / 1.59 → 0.513 / 1.60이고 13B~70B도 같은 수준. Norm 제거 대안(ViT-B, Table 9): Fixup 77.2, SkipInit 74.1, σReparam 82.5, <b class="g">DyT 82.8</b>'],
      ['l', 'ResNet 같은 고전 망에서는 BatchNorm을 바로 대체하지 못함. 제대로 compile하면 Norm 모델보다 빠르지 않음. LLM에서는 α 초기값을 폭에 맞춰 조정하고 embedding 뒤에 학습 스칼라를 더해야 함']],
    foot: foot(paper('Transformers without Normalization', 2025, '2503.10622') + ' Table 1 · Table 4 · Table 9. 막대는 0에서 시작.') });
}

/* ---------- PART 4 초기화·스케일 ---------- */
mapSlide(MAPCFG, 'p4', 4, '초기화·스케일 갈래는 Norm 대신\n**branch 계수와 skip 계수를** 바꿨습니다', '스케일 지도');
drv({ part: 'p4', sub: 'ReZero: 유도', short: 'ReZero 유도', steps: 3,
  title: '깊은 Transformer는 warmup · LN 없이 발산해 ReZero는\n**0으로 시작하는 α로 초기 망을 항등 함수로** 만듭니다',
  head: 'Norm 대신 branch 크기를 0에서 시작하면?',
  rows: [[tex(String.raw`h_{l+1} = h_l + F(h_l)`), 0, 100],
    [tex(String.raw`h_{l+1} = h_l + \class{g}{\alpha_l}\, F(h_l),\qquad \alpha_l = 0\ \text{으로 초기화}`), 1, 100],
    [tex(String.raw`\text{초기: } h_{l+1} = h_l\ \Rightarrow\ \underbrace{h_L = h_0}_{\text{깊이와 무관한 항등 함수}}`), 2, 130],
    [tex(String.raw`\text{toy: } x_L = (1 + \class{g}{\alpha} w)^L x_0,\qquad J = (1 + \alpha w)^L`), 3, 110]],
  z: 26, top: 84, lw: 1000, fig: sv(1130, 100, 500, 440, '<g transform="translate(-20,40) scale(.9)">' + blk({ coef: 'α', hi: 'coef' }) + '</g>' + T(250, 300, 'Norm 없이 α 하나', { z: 18, b: 700, c: 'g' })), fw: 500, cues: [],
  nar: [['p', '깊은 망은 신호 전파가 비효율적이라 gradient가 깊이에 따라 지수적으로 소실 · 폭발하고, 깊은 Transformer는 warmup · LayerNorm · 보조 loss가 필요했음. 12층 Post-Norm Transformer도 warmup 없이 <b class="am">발산</b>'],
    ['i', 'branch에 0으로 초기화한 α를 곱하면 초기 망이 항등 함수라 신호가 깊이와 무관하게 보존됨(dynamical isometry). toy에서 α = 0이면 학습률이 깊이에 <b class="g">다항식으로만</b> 줄어듦(α = 1이면 지수적)']],
  foot: foot(paper('ReZero is All You Need: Fast Convergence at Large Depth', 2020, '2003.04887') + '. toy는 원문 식 (5): 폭 1, 모든 층이 같은 ' + tex(String.raw`w`) + '와 ' + tex(String.raw`\alpha`) + '.') });
{
  const x0 = 110, y0 = 30, w = 1000, h = 400, X = (l) => x0 + l / 32 * w, Y = (v) => y0 + h - Math.log10(v) / 10 * h;
  let s = axes(x0, y0, w, h, [[0, '0'], [8, '8'], [16, '16'], [24, '24'], [32, '32']], [[1, '1'], [100, '10²'], [1e4, '10⁴'], [1e6, '10⁶'], [1e8, '10⁸'], [1e10, '10¹⁰']], X, Y, '깊이 L', '');
  s += ML(x0, y0 - 14, ['신호 배율 ', tex(String.raw`(1 + \alpha w)^L`), ', w = 1 (로그 축)'], { a: 'start', z: 17, b: 700, c: 'mute' });
  [[1, SUB, 'α = 1 (표준 residual)', 'amber'], [.1, 'var(--mute)', 'α = 0.1', 'mute'], [0, NEW, 'α = 0 (ReZero 초기)', 'g']].forEach((t) => { const a = t[0];
    s += poly([...Array(33).keys()].map((l) => [X(l), Y(Math.pow(1 + a, l))]), t[1], a === 0 ? 5 : 4) + dot(X(32), Y(Math.pow(1 + a, 32)), t[1])
      + T(X(32) + 14, Y(Math.pow(1 + a, 32)) + 6, t[2] + ': ' + (a === 1 ? '4.3 × 10⁹' : a === .1 ? '21.1' : '1'), { a: 'start', z: 18, b: 800, c: t[3] }); });
  slides.push({ part: 'p4', sub: 'ReZero: 깊이와 신호 배율', short: 'ReZero 그림',
    title: '32층에서 α = 1은 신호를 43억 배로 키우고\n**α = 0은 1배로** 둡니다',
    cues: [],
    foot: foot(tex(String.raw`2^{32} = 4.3 \times 10^9`) + ', ' + tex(String.raw`1.1^{32} = 21.1`) + '.'),
    body: cardS({ x: 120, y: 352, w: 1680, h: 588, d: .2, head: '층 수 L이 늘면 입력 → 출력 신호 배율은?' }, sv(90, 80, 1500, 490, s)) });
}
{
  /* 원리 장: 같은 ReZero 블록에서 α 초기값만 1과 0 */
  const lt = (y, t, c, z) => T(24, y, t, { a: 'start', z: z || 18, b: z ? 800 : 600, c: c || 'mute' });
  const fig = (a) => '<g transform="translate(40,10) scale(.8)">' + blk({ coef: 'α = ' + a, hi: a ? '' : 'coef' }) + '</g>' + lt(214, 'toy: 폭 1, 모든 층 w = 1일 때 32층의 신호 배율')
    + ML(24, 268, [a ? tex(String.raw`(1 + \alpha w)^{32} = 2^{32} = 4.3 \times 10^9`) : tex(String.raw`(1 + \alpha w)^{32} = 1^{32} = 1`)], { a: 'start', z: 24, c: a ? 'amber' : 'g' });
  principle({ part: 'p4', sub: 'ReZero: α 초기값 비교', short: 'ReZero 비교',
    title: 'branch 계수 α를 1이 아니라 0에서 시작하면\n**1.2 BPB 도달 iteration이 8,800으로** 줄어듭니다', metric: '1.2 BPB까지 iteration',
    B: { h: 'α = 1로 시작: branch를 처음부터 다 더함', fig: fig(1) + lt(320, '깊이를 따라 신호가 지수적으로 커짐', 'amber', 21), v: 14506, t: '14,506' },
    A: { h: 'α = 0으로 시작: 초기 망이 항등 함수', fig: fig(0) + lt(320, '깊이와 무관하게 신호가 1배로 보존됨', 'g', 21), v: 8800, t: '8,800' },
    keep: '12층 Transformer · enwiki8 · 1.2 BPB 기준은 같고, α의 초기값만 1에서 0으로 바꿨습니다',
    foot: foot('<span style="word-break:keep-all">' + paper('ReZero is All You Need: Fast Convergence at Large Depth', 2020, '2003.04887') + ' §6.2 Table 3. 신호 배율은 원문 식 (5)의 toy에 w = 1을 넣은 예시. 막대는 0에서 시작. 같은 표에서 Post-Norm + warmup 13,690, Pre-Norm 17,765, warmup 없는 Post-Norm은 발산.</span>') });
}
{
  const R = [['Post-Norm + warmup', 13690, 'var(--soft2)'], ['Pre-Norm', 17765, 'var(--soft2)'], ['ReZero α = 1', 14506, SUB], ['ReZero α = 0', 8800, NEW]];
  const g = T(0, 22, '12층, enwiki8에서 1.2 BPB까지 걸린 iteration', { a: 'start', z: 18, b: 800, c: 'mute' })
    + R.map((r, i) => hb(280, 44 + i * 60, 700, 44, r[1], 0, 19000, r[2], r[0], r[1].toLocaleString('en-US'))).join('')
    + T(266, 44 + 4 * 60 + 29, 'Post-Norm, warmup 없음', { a: 'end', z: 18, b: 700 }) + T(280, 44 + 4 * 60 + 29, '발산', { a: 'start', z: 18, b: 800, c: 'amber' })
    + T(0, 378, '64층: Transformer · warmup · α = 1은 모두 발산, α = 0만 1.11 BPB', { a: 'start', z: 18, b: 800, c: 'g' });
  evid({ part: 'p4', sub: 'ReZero: 근거', short: 'ReZero 근거',
    title: 'warmup 없이도 ReZero는 12층에서 1.56배 빨리 수렴하고\n**64층에서는 홀로** 수렴했습니다',
    head: '같은 Transformer에서 residual 형태만 바꾸면', fig: sv(60, 90, 1060, 420, g),
    nar: [['e', '통제 비교(12층 Transformer, enwiki8, 1.2 BPB까지 iteration): Post-Norm + warmup 13,690, Pre-Norm 17,765, ReZero α = 1 14,506, <b class="g">α = 0 8,800</b>(1.56배). 64층에서는 α = 0만 1.11 BPB에 도달'],
      ['l', 'residual 가중치에는 작고 일정한 학습률을 써야 하고, 아니면 쉽게 발산함. LayerScale은 ReZero 원형이 깊은 ViT에서 하이퍼파라미터를 조정해도 수렴하지 않는다고 쓰고, DeepNet은 half precision 18층에서 발산했다고 보고']],
    foot: foot(paper('ReZero is All You Need: Fast Convergence at Large Depth', 2020, '2003.04887') + ' §6.2 Table 3 · §6.3 Table 4. 막대는 0에서 시작. ' + tex(String.raw`13690 / 8800 = 1.56`) + '.') });
}
drv({ part: 'p4', sub: 'LayerScale: 유도', short: 'LayerScale 유도', steps: 2,
  title: '깊은 ViT에서 스칼라 α가 수렴하지 못해 LayerScale은\n**채널별 대각 행렬을 작은 값에서** 시작합니다',
  head: 'ReZero의 스칼라 하나를 채널마다 다르게 두면?',
  rows: [[tex(String.raw`h_{l+1} = h_l + \alpha_l\, F(h_l)\qquad(\text{ReZero: 스칼라})`), 0, 100],
    [tex(String.raw`h_{l+1} = h_l + \class{dl_d_d}{\class{g}{\mathrm{diag}(\lambda_{l,1}, \dots, \lambda_{l,d})}}\, \class{dl_d_1}{F\big(\mathrm{Norm}(h_l)\big)}`), 1, 110],
    [tex(String.raw`\lambda_{l,i} = \varepsilon:\ \ \underbrace{0.1}_{\text{깊이}\le 18},\ \ \underbrace{10^{-5}}_{\text{깊이 } 24},\ \ \underbrace{10^{-6}}_{\text{더 깊으면}}`), 2, 140]],
  z: 26, top: 90, lw: 980, fig: sv(1120, 100, 500, 440, '<g transform="translate(-20,40) scale(.9)">' + blk({ pre: 1, coef: 'diag(λ)', hi: 'coef' }) + '</g>' + T(250, 300, 'Pre-Norm 유지 + 채널별 계수', { z: 18, b: 700, c: 'g' })), fw: 500, cues: [],
  nar: [['p', 'ImageNet만으로 학습하면 깊은 ViT가 이득이 없음. DeiT 절차는 하이퍼파라미터를 조정하지 않으면 18층을 넘어 수렴하지 않고(DeiT-S 24 · 36층 실패), ReZero · Fixup 원형은 조정해도 <b class="am">수렴하지 않음</b>'],
    ['i', '대각 계수를 작은 값으로 초기화해 처음에는 branch 기여를 작게 두고, 그 계수를 <b class="g">채널마다 따로</b> 두는 자유도가 스칼라 방식보다 결정적인 이점이라고 원문은 봄. 이득은 주로 최적화 쪽이라고 가정']],
  foot: foot(paper('Going deeper with Image Transformers (CaiT)', 2021, '2103.17239') + '. 원문 식 (4).') });
{
  const f = [2, -1, 3, .5], rz = f.map((v) => v * .1), lam = [.1, .5, .01, 1], ls = f.map((v, i) => v * lam[i]);
  const panel = (px, lab, vals, c, sub) => T(px + 120, 24, lab, { z: 20, b: 800, c: c === NEW ? 'g' : c === SUB ? 'amber' : 'ink' }) + T(px + 120, 50, sub, { z: 16, b: 600, c: 'mute' }) + L(px, 220, px + 250, 220, 'stroke:var(--mute);stroke-width:1.5') + vbars(px + 10, 220, 44, 18, vals, 38, c);
  const s = panel(0, 'branch 출력 F', f, 'var(--soft2)', '예시 d = 4') + AR(270, 200, 330, 200) + panel(350, 'ReZero α = 0.1', rz, SUB, '모든 채널 0.1배') + AR(620, 200, 680, 200) + panel(700, 'LayerScale', ls, NEW, 'λ = [0.1, 0.5, 0.01, 1]');
  slides.push({ part: 'p4', sub: 'LayerScale: 채널별 계수', short: 'LayerScale 그림',
    title: 'LayerScale은 채널마다 branch를 따로 열어\n**어떤 채널은 끄고 어떤 채널은 그대로** 넘깁니다',
    cues: [],
    foot: foot('λ는 학습 뒤 값을 가정한 예시. 출력은 ' + tex(String.raw`\lambda_i f_i`) + ': ' + tex(String.raw`[0.2, -0.5, 0.03, 0.5]`) + '.'),
    body: cardS({ x: 120, y: 352, w: 1680, h: 588, d: .2, head: '같은 branch 출력에 스칼라와 채널별 계수를 곱하면?' }, sv(320, 120, 1040, 420, s)) });
}
{
  const R = [['drop rate 조정', 81.9, 'var(--soft2)'], ['ReZero', 81.6, 'var(--soft2)'], ['T-Fixup', 82.1, 'var(--soft2)'], ['Fixup', 82.4, 'var(--soft2)'], ['스칼라 α = ε', 81.6, SUB], ['LayerScale', 82.9, NEW]];
  const g = R.map((r, i) => hb(240, i * 62, 740, 44, r[1], 80, 83.5, r[2], r[0], r[1].toFixed(1))).join('');
  evid({ part: 'p4', sub: 'LayerScale: 근거', short: 'LayerScale 근거',
    title: 'DeiT-S 36층에서 채널별 λ는 82.9%로\n**같은 ε의 스칼라 81.6%를** 앞섰습니다',
    head: 'ImageNet-1K top-1(%), DeiT-S 깊이 36, 300 epoch', fig: sv(60, 100, 1060, 400, g),
    nar: [['e', '통제 비교(ImageNet-1K, DeiT-S, 300 epoch, 깊이 36): 비교 방법에는 LN과 warmup을 다시 넣음. 같은 ε의 스칼라 81.6 → 채널별 <b class="g">82.9</b>, Fixup 82.4. 깊이 36에서 residual branch norm은 주 경로 norm의 평균 20%'],
      ['l', 'LayerScale 가중치는 앞 행렬에 합칠 수 있어 표현력을 더하지 않음. 깊이별 drop rate 공식은 다른 폭으로 일반화되지 않음']],
    foot: foot(paper('Going deeper with Image Transformers (CaiT)', 2021, '2103.17239') + ' §4.1.2 Table 1. 막대는 80에서 시작.') });
}
drv({ part: 'p4', sub: 'DeepNorm: 유도', short: 'DeepNorm 유도', steps: 3,
  title: 'Post-LN이 18층부터 발산해 DeepNorm은\n**skip을 α배로 키우고 branch 초기화를 β배로** 줄입니다',
  head: 'Post-LN을 그대로 두고 깊은 층의 업데이트 폭발을 막으려면?',
  rows: [[tex(String.raw`h_{l+1} = \mathrm{LN}\big(h_l + F(h_l)\big)`), 0, 100],
    [tex(String.raw`h_{l+1} = \mathrm{LN}\big(\class{g}{\alpha}\, h_l + F(h_l)\big),\qquad \alpha > 1`), 1, 100],
    [tex(String.raw`W_V,\ W_O,\ W_{\mathrm{FFN}}\ \text{초기화 gain } \class{am}{\beta} < 1\qquad(W_Q, W_K\text{는 } 1)`), 2, 100],
    [tex(String.raw`\text{decoder } M\text{층:}\ \ \alpha = (2M)^{1/4},\ \ \beta = (8M)^{-1/4}`), 3, 110]],
  z: 26, top: 84, lw: 1000, fig: sv(1130, 100, 500, 440, '<g transform="translate(-20,40) scale(.9)">' + blk({ post: 1, skip: 'α', nm: 'LN', hi: 'skip' }) + '</g>' + T(250, 300, 'Post-LN + skip 계수 α', { z: 18, b: 700, c: 'g' })), fw: 500, cues: [],
  nar: [['p', 'Pre-LN은 안정하지만 아래층 gradient가 커서 성능이 떨어지고, Post-LN은 깊어지면 학습이 불안정함. WMT-17 En-De에서 vanilla Post-LN은 <b class="am">18L-18L부터 발산</b>. 기존 방법 중 1,000층까지 간 것은 없음'],
    ['i', 'Post-LN의 불안정은 학습 초기의 모델 업데이트 폭발에서 오므로, skip을 α배로 키우고 일부 초기화를 β배로 줄이면 업데이트 상한이 <b class="g">깊이와 무관한 상수</b>로 묶여 Post-LN의 성능과 Pre-LN의 안정성을 함께 얻음']],
  foot: foot(paper('DeepNet: Scaling Transformers to 1,000 Layers', 2022, '2203.00555') + '. encoder-decoder는 별도 식.') });
{
  const M = [6, 24, 100, 1000], A = M.map((m) => Math.pow(2 * m, .25)), Bt = M.map((m) => Math.pow(8 * m, -.25));
  let s = T(0, 24, 'decoder 층 수 M', { a: 'start', z: 18, b: 700, c: 'mute' });
  M.forEach((m, i) => { const y = 60 + i * 96; s += T(0, y + 34, 'M = ' + m, { a: 'start', z: 21, b: 800 })
    + '<rect x="170" y="' + y + '" width="' + (A[i] * 70).toFixed(1) + '" height="24" rx="4" style="fill:' + NEW + '"/>' + T(170 + A[i] * 70 + 10, y + 20, 'α = ' + A[i].toFixed(2), { a: 'start', z: 18, b: 800, c: 'g' })
    + '<rect x="170" y="' + (y + 32) + '" width="' + (Bt[i] * 700).toFixed(1) + '" height="24" rx="4" style="fill:' + SUB + '"/>' + T(170 + Bt[i] * 700 + 10, y + 52, 'β = ' + Bt[i].toFixed(3), { a: 'start', z: 18, b: 800, c: 'amber' }); });
  slides.push({ part: 'p4', sub: 'DeepNorm: 깊이별 α · β', short: 'DeepNorm 그림',
    title: 'decoder-only 식에 M = 1000을 넣으면 skip은 6.7배,\n**branch 초기화는 0.11배**가 됩니다',
    cues: [],
    foot: foot(tex(String.raw`\alpha = (2M)^{1/4},\ \beta = (8M)^{-1/4}`) + '로 계산한 예시. M = 1000: ' + tex(String.raw`2000^{1/4} = 6.69`) + ', ' + tex(String.raw`8000^{-1/4} = 0.106`) + '. 원문의 1000층 모델(OPUS-100 번역)은 encoder-decoder 식을 씀.'),
    body: cardS({ x: 120, y: 352, w: 1060, h: 588, d: .2, head: '층 수 M에 따라 α와 β는 얼마인가?' }, sv(50, 90, 960, 470, s))
      + cardS({ x: 1205, y: 352, w: 595, h: 588, d: .4, cls: 'gl', head: '모델 업데이트 상한' },
        '<div class="abs nw" style="left:30px;top:100px;font-size:24px">' + KT(tex(String.raw`\|\Delta F\| \le \sum_{i=1}^{2N} \frac{\sqrt{v_i^2 + w_i^2}}{\class{g}{\alpha}}\, \|\theta_i^* - \theta_i\|`)) + '</div>'
        + inner(30, 200, 540, 21, 'Post-LN(α = 1): 층마다 누적돼 <b class="am">O(N)</b>', 'b5')
        + inner(30, 270, 540, 21, 'DeepNorm: β가 ' + tex(String.raw`v_i, w_i`) + '를, α가 분모를 맡아 <b class="g">상수로</b> 묶임', 'b5')
        + '<div class="abs" style="left:30px;right:30px;top:380px;border-top:1.5px solid var(--line)"></div>'
        + inner(30, 404, 540, 20, tex(String.raw`v_i, w_i`) + ': i번째 sublayer 가중치로 정해지는 상수', 'b5 m')) });
}

{
  const D = ['6L-6L', '18L-18L', '50L-50L', '100L-100L'], PL = [27.0, 28.1, 28.0, 27.4], DN = [27.8, 28.8, 29.0, 28.9];
  const x0 = 110, w = 860, h = 330, X = (i) => x0 + 80 + i * 230, Y = (v) => 40 + h - (v - 26.5) / 3 * h;
  let g = axes(x0, 40, w, h, D.map((d, i) => [i, d]), [[27, '27'], [28, '28'], [29, '29']], X, Y, '층 수 (encoder-decoder)', 'BLEU');
  g += poly(PL.map((v, i) => [X(i), Y(v)]), 'var(--mute)', 4) + PL.map((v, i) => dot(X(i), Y(v), 'var(--mute)') + T(X(i), Y(v) + 30, v.toFixed(1), { z: 17, b: 700, c: 'mute' })).join('')
    + poly(DN.map((v, i) => [X(i), Y(v)]), NEW, 4.5) + DN.map((v, i) => dot(X(i), Y(v), NEW) + T(X(i), i ? Y(v) - 16 : Y(v) + 30, v.toFixed(1), { z: 17, b: 800, c: 'g' })).join('')
    + dot(X(0), Y(28.1), SUB, 8) + T(X(0), Y(28.1) - 16, 'Post-LN 28.1', { z: 17, b: 800, c: 'amber' }) + T(X(1), Y(26.75), 'Post-LN: 18L부터 발산', { z: 17, b: 800, c: 'amber' })
    + T(X(3) + 20, Y(28.9) + 6, 'DeepNet', { a: 'start', z: 18, b: 800, c: 'g' }) + T(X(3) + 20, Y(27.4) + 6, 'Pre-LN', { a: 'start', z: 18, b: 800, c: 'mute' });
  evid({ part: 'p4', sub: 'DeepNorm: 근거', short: 'DeepNorm 근거',
    title: 'Pre-LN이 안전한 기본값인가: 100층에서\n**DeepNet 28.9가 Pre-LN 27.4를** 앞섰습니다',
    head: 'WMT-17 En-De, 같은 하이퍼파라미터에서 층 수만 늘리면', fig: sv(40, 80, 1100, 460, g),
    nar: [['e', '통제 비교(WMT-17 En-De, base 크기, 모든 방법 같은 하이퍼파라미터, BLEU 6L / 18L / 50L / 100L): Post-LN 28.1 / 발산, Admin 27.9 / 28.8 / 발산, ReZero 26.9 / 발산, Pre-LN 27.0 / 28.1 / 28.0 / 27.4, DeepNet 27.8 / 28.8 / 29.0 / <b class="g">28.9</b>. headline: 200층 3.2B가 48층 12B M2M-100보다 BLEU 5점 높음'],
      ['l', '실험이 모두 기계 번역(Table 1~3)이라 decoder-only LM에서의 효과는 원문에 없음']],
    foot: foot(paper('DeepNet: Scaling Transformers to 1,000 Layers', 2022, '2203.00555') + ' §5 Table 1 · Table 3.') });
}

/* ---------- PART 5 stream 넓히기 ---------- */
const TX = { Hres: tex(String.raw`H^{res}`), Hpre: tex(String.raw`H^{pre}`), Hpost: tex(String.raw`H^{post}`), s: tex(String.raw`s_i`), eH: tex(String.raw`\exp(\tilde H)`), b0: tex(String.raw`b_0`), V1: tex(String.raw`V_1`),
  x: [tex(String.raw`x_1`), tex(String.raw`x_2`), tex(String.raw`x_3`), tex(String.raw`x_4`)], R: [tex(String.raw`R_1`), tex(String.raw`R_2`), tex(String.raw`R_3`), tex(String.raw`R_4`)],
  v: [tex(String.raw`v_0`), tex(String.raw`v_1`), tex(String.raw`v_2`), tex(String.raw`v_3`), tex(String.raw`v_4`)], b: [tex(String.raw`b_1`), tex(String.raw`b_2`), tex(String.raw`b_3`), tex(String.raw`b_4`), tex(String.raw`b_5`), tex(String.raw`b_6`), tex(String.raw`b_7`), tex(String.raw`b_8`)],
  X: [tex(String.raw`X_0 = \text{embedding}`), tex(String.raw`X_1 = B_1(Y_0)`), tex(String.raw`X_2 = B_2(Y_1)`), tex(String.raw`X_3 = B_3(Y_2)`), tex(String.raw`X_4 = B_4(Y_3)`)], D: [0, tex(String.raw`\mathrm{DWA}_1`), tex(String.raw`\mathrm{DWA}_2`), tex(String.raw`\mathrm{DWA}_3`), tex(String.raw`\mathrm{DWA}_4`)],
  Q: [tex(String.raw`Q_1`), tex(String.raw`Q_2`), tex(String.raw`Q_3`), tex(String.raw`Q_4`)], K: [tex(String.raw`K_1`), tex(String.raw`K_2`), tex(String.raw`K_3`), tex(String.raw`K_4`)], VV: [tex(String.raw`V_1`), tex(String.raw`V_2`), tex(String.raw`V_3`), tex(String.raw`V_4`)] };
/* 예시 H^res(HC, 제약 없음)와 mHC 투영 결과. 값은 calc: exp → 열 정규화 → 행 정규화를 20회 반복 */
const HR = [[1.0, .2, 0, 0], [0, 1.0, .3, 0], [0, 0, .8, .2], [.3, 0, 0, 1.2]];
const SK = [[[2.718, 1.221, 1, 1], [1, 2.718, 1.35, 1], [1, 1, 2.226, 1.221], [1.35, 1, 1, 3.32]],
  [[.448, .206, .179, .153], [.165, .458, .242, .153], [.165, .168, .399, .187], [.222, .168, .179, .508]],
  [[.454, .209, .182, .155], [.162, .45, .238, .15], [.179, .183, .434, .203], [.206, .156, .166, .471]],
  [[.454, .209, .178, .159], [.162, .451, .233, .154], [.18, .184, .427, .209], [.205, .155, .162, .478]]];
mapSlide(MAPCFG, 'p5', 5, 'stream 넓히기 갈래는 stream을 n개로 늘리고\n**읽기 · 섞기 · 쓰기를** 학습합니다', 'stream 지도');
drv({ part: 'p5', sub: 'Hyper-Connections: 유도', short: 'HC 유도', steps: 3,
  title: 'Pre-Norm과 Post-Norm의 seesaw를 벗어나려 HC는\n**n개 stream의 읽기·쓰기·섞기를 학습 행렬로** 둡니다',
  head: 'residual stream을 한 줄에서 n줄로 늘리면?',
  rows: [[tex(String.raw`h_{l+1} = h_l + F(h_l),\qquad h_l \in \mathbb{R}^{1 \times C}`), 0, 100],
    [tex(String.raw`x_l \in \mathbb{R}^{\class{g}{n} \times C}\qquad(n\text{개 stream을 쌓은 행렬})`), 1, 100],
    [tex(String.raw`x_{l+1} = \underbrace{\class{dl_n_n}{\class{g}{H^{res}_l}}\, \class{dl_n_C}{x_l}}_{\text{섞기}} + \underbrace{\class{dl_n_1}{\class{g}{H^{post\top}_l}}\, F(\class{dl_1_n}{\class{g}{H^{pre}_l}}\, \class{dl_n_C}{x_l})}_{\text{읽고 쓰기}}`), 2, 150],
    [tex(String.raw`n = 1,\ \text{모두 } 1 \Rightarrow \text{표준 residual}`), 3, 110]],
  z: 26, top: 84, lw: 1060, fig: sv(1180, 100, 440, 440, (() => { let s = T(200, 14, 'n = 4 stream', { z: 18, b: 800 });
    for (let k = 0; k < 4; k++) s += B(40, 40 + k * 50, 300, 38, NEW, 'var(--gs)', 6) + T(190, 66 + k * 50, 'stream ' + (k + 1), { z: 17, b: 700 }) + dimsvg(352, 67 + k * 50, ['1', 'C'], 26, 'start');
    return s + AR(190, 240, 190, 300, 'var(--mute)') + ML(206, 280, [TX.Hpre, '로 한 줄'], { a: 'start', z: 16, b: 700, c: 'mute' }) + B(40, 306, 300, 38, 'var(--soft2)', 'var(--card)', 6) + T(190, 332, 'F 입력', { z: 17, b: 700 }) + dimsvg(352, 333, ['1', 'C'], 26, 'start'); })()), fw: 440, cues: [],
  nar: [['p', 'residual 변형들은 gradient 소실과 표현 collapse 사이의 seesaw에 놓임. Pre-Norm은 깊은 층 표현이 서로 비슷해지고(collapse), Post-Norm은 gradient 소실을 다시 부름. 원문 표현은 "two ends of a seesaw"'],
    ['i', '연결 강도를 설계자가 고정하지 않고 망이 학습하게 하고, stream을 여러 개 두어 장거리 보존과 지역 변환을 나눠 맡김. <b class="g">n = 1이면</b> seesaw를 벗어나지 못함']],
  foot: foot(paper('Hyper-Connections', 2024, '2409.19606') + '. 정적(SHC)과 입력 의존(DHC) 두 형태.') });
{
  const s = T(0, 24, '층 l의 stream 4개', { a: 'start', z: 18, b: 700, c: 'mute' })
    + [0, 1, 2, 3].map((k) => B(0, 44 + k * 60, 150, 46, NEW, 'var(--gs)', 6) + ML(75, 74 + k * 60, [TX.x[k]], { z: 19, b: 800 })).join('')
    + AR(160, 160, 242, 160) + T(198, 146, '×', { z: 22, b: 800, c: 'mute' })
    + ML(364, 24, [TX.Hres, ' (예시, 제약 없음)'], { z: 18, b: 800, c: 'amber' }) + mat(244, 44, HR, 60, SUB, { mx: 1.2, fmt: (v) => v.toFixed(1), rs: ['1.2', '1.3', '1.0', '1.5'], rsC: 'amber' })
    + AR(540, 160, 608, 160) + B(610, 120, 260, 80, 'var(--soft2)', 'var(--card)', 8) + T(740, 154, '다음 층 stream', { z: 19, b: 800 }) + ML(740, 182, ['+ ', TX.Hpost, '로 쓴 F 출력'], { z: 16, b: 600, c: 'mute' });
  slides.push({ part: 'p5', sub: 'HC: 섞기 행렬', short: 'HC 그림',
    title: 'HC의 섞기 행렬은 행 합에 제약이 없어\n**층마다 stream을 키우거나 줄일 수** 있습니다',
    cues: [],
    foot: foot(tex(String.raw`H^{res}`) + ' 값은 예시. 비용은 OLMo-1B-DHC×4: 파라미터 원문(arXiv:2409.19606) Table 7, FLOPs Table 8, 학습 메모리 Table 9(8 GPU).'),
    body: cardS({ x: 120, y: 352, w: 1180, h: 588, d: .2, head: '4개 stream을 섞기 행렬 ' + tex(String.raw`H^{res}`) + '로 섞으면 각 stream의 총량은?' }, sv(60, 110, 1080, 420, s))
      + cardS({ x: 1325, y: 352, w: 475, h: 588, d: .4, cls: 'gl', head: '비용 (n = 4)' },
        [['FLOPs', '+0.2%'], ['학습 메모리', '+26.1%'], ['추가 파라미터', '0.03%']].map((r, i) => inner(30, 100 + i * 120, 420, 20, r[0], 'b5 m') + inner(30, 132 + i * 120, 420, 30, r[1], i === 1 ? 'b8 am' : 'b8')).join('')
        + inner(30, 470, 420, 19, 'stream n배를 저장하는 activation이 주 비용', 'b5')) });
}
{
  const g = T(0, 22, 'V2 eval loss (낮을수록 좋음)', { a: 'start', z: 18, b: 800, c: 'mute' })
      + hb(260, 40, 720, 42, 2.811, 2.75, 2.83, 'var(--soft2)', 'baseline', '2.811') + hb(260, 92, 720, 42, 2.819, 2.75, 2.83, SUB, 'DHC×1', '2.819') + hb(260, 144, 720, 42, 2.781, 2.75, 2.83, NEW, 'DHC×4', '2.781')
      + T(0, 248, 'downstream 평균', { a: 'start', z: 18, b: 800, c: 'mute' })
      + hb(260, 266, 720, 42, 62.5, 60, 65, 'var(--soft2)', 'baseline', '62.5') + hb(260, 318, 720, 42, 63.8, 60, 65, NEW, 'DHC×4', '63.8');
  evid({ part: 'p5', sub: 'HC: 근거', short: 'HC 근거',
    title: 'OLMo-1B에서 stream 4개인 HC는 loss를 낮췄고\n**stream 1개(DHC×1)는 오히려 나빴습니다**',
    head: 'OLMo-1B, 500B token에서 residual만 바꾸면', fig: sv(60, 90, 1060, 400, g),
    nar: [['e', '통제 비교(OLMo-1B, 500B token): V2 loss / V3 loss / downstream 평균은 baseline 2.811 / 2.544 / 62.5, DHC×4 <b class="g">2.781 / 2.515 / 63.8</b>, DHC×1의 V2 loss는 2.819. OLMoE-1B-7B에서는 같은 loss에 1.8배 빨리 도달하고 ARC-C가 41.8 → 47.8'],
      ['l', 'n = 4에서 학습 메모리가 26.1% 늘어남. mHC 원문은 제약 없는 ' + TX.Hres + '가 27B에서 약 12k step 부근 loss surge와 합성 gain 약 3000을 일으킨다고 보고']],
    foot: foot(paper('Hyper-Connections', 2024, '2409.19606') + ' Table 1 · 2 · 6, 메모리는 Table 9. 위 막대는 2.75, 아래 막대는 60에서 시작.') });
}
drv({ part: 'p5', sub: 'mHC: 유도', short: 'mHC 유도', steps: 3,
  title: 'HC의 섞기 행렬이 깊이로 곱해지며 폭발해 mHC는\n**doubly stochastic으로 투영해 커지지 않게** 묶습니다',
  head: 'HC의 ' + tex(String.raw`H^{res}`) + '에 행·열 합 1 제약을 걸면?',
  rows: [[tex(String.raw`x_{l+1} = \class{dl_n_n}{H^{res}_l}\, \class{dl_n_C}{x_l} + \class{dl_n_1}{H^{post\top}_l} F(\class{dl_1_n}{H^{pre}_l} \class{dl_n_C}{x_l})\qquad(\text{HC})`), 0, 100],
    [tex(String.raw`H^{res}_l = \class{g}{\mathrm{Sinkhorn}}\big(\exp(\tilde H^{res}_l)\big) \in \mathcal{M}\qquad(20\text{회 반복})`), 1, 100],
    [tex(String.raw`\mathcal{M} = \{H \ge 0,\ \class{dl_n_n}{H}\class{dl_n_1}{\mathbf{1}} = \mathbf{1},\ \class{dl_1_n}{\mathbf{1}^\top} \class{dl_n_n}{H} = \mathbf{1}^\top\}\ \Rightarrow\ \underbrace{\|H\|_2 \le 1,\ \ \class{dl_n_n}{H_L} \cdots \class{dl_n_n}{H_1} \in \mathcal{M}}_{\text{곱해도 집합 안}}`), 2, 140],
    [tex(String.raw`H^{pre} = \class{am}{\sigma}(\tilde H^{pre}) \in (0,1),\qquad H^{post} = \class{am}{2\sigma}(\tilde H^{post}) \in (0,2)`), 3, 110]],
  z: 26, top: 84, lw: 1080, fig: '<div class="abs" style="left:1200px;top:110px;width:430px">' + cardS({ x: 0, y: 0, w: 430, h: 200, d: .3, head: 'Birkhoff polytope' }, inner(24, 80, 380, 20, '행·열 합이 1인 비음수 행렬의 집합. 꼭짓점은 순열 행렬', 'b5'))
    + cardS({ x: 0, y: 226, w: 430, h: 200, d: .4, cls: 'gl', head: 'n = 4, 층 30 (27B)' }, inner(24, 80, 380, 20, 'mHC 원문 실험 구성. DeepSeek-V3 계열 MoE', 'b5')) + '</div>', fw: 430, cues: [],
  nar: [['p', 'HC의 ' + TX.Hres + '는 제약 없는 학습 행렬이라 층 사이 직접 경로가 항등이 아니라 그 곱이 됨. 27B에서 HC는 약 12k step 부근 loss surge와 gradient norm 불안정을 보이고 합성 gain이 <b class="am">약 3000</b>까지 오름'],
    ['i', TX.Hres + '를 doubly stochastic 행렬 집합에 두면 spectral norm ≤ 1이고 곱해도 집합 안에 남아 <b class="g">깊이로 합성해도 커지지 않음</b>. 원문 ablation에서 HC 이득의 대부분이 ' + TX.Hres + '에서 나와(이것만 켜도 loss −0.022, 셋 다 −0.027) 이 행렬을 지켜야 함']],
  foot: foot(paper('mHC: Manifold-Constrained Hyper-Connections', 2025, '2512.24880') + '. ' + tex(String.raw`\tilde H`) + ': 정적 파라미터 + 입력 의존 항(RMSNorm한 ' + tex(String.raw`\mathrm{vec}(x_l)`) + '의 투영).') });
{
  const lab = [TX.eH, '① 열 정규화', '② 행 정규화', '20회 반복'];
  const RS = [['5.94', '6.07', '5.45', '6.67'], ['0.99', '1.02', '0.92', '1.08'], ['1', '1', '1', '1'], ['1', '1', '1', '1']];
  const CS = [['6.07', '5.94', '5.58', '6.54'], ['1', '1', '1', '1'], ['1.00', '1.00', '1.02', '0.98'], ['1', '1', '1', '1']];
  let s = '';
  SK.forEach((M, k) => { const x = k * 400; s += Gs(k, ML(x + 120, 20, [lab[k]], { z: 20, b: 800, c: k === 3 ? 'g' : 'ink' })
    + mat(x, 50, M, 58, k === 3 ? NEW : k === 0 ? SUB : 'var(--mute)', { mx: k ? .5 : 3.32, fmt: (v) => k ? v.toFixed(2) : v.toFixed(1), rs: RS[k], cs: CS[k], rsC: k >= 2 ? 'g' : 'ink', csC: k === 1 || k === 3 ? 'g' : 'ink' })
    + (k > 0 ? AR(x - 100, 166, x - 48, 166) : '')); });
  slides.push({ part: 'p5', sub: 'Sinkhorn-Knopp 예시', short: 'Sinkhorn 그림', steps: 3,
    title: 'Sinkhorn은 열 합과 행 합을 번갈아 1로 나눠\n**두 합이 함께 1인 행렬로** 수렴합니다',
    cues: [],
    foot: foot('HC 장의 예시 ' + tex(String.raw`\tilde H`) + '에서 시작. 열 정규화 ' + tex(String.raw`M_{ij} / \sum_i M_{ij}`) + ', 행 정규화 ' + tex(String.raw`M_{ij} / \sum_j M_{ij}`) + '.'),
    body: cardS({ x: 120, y: 352, w: 1680, h: 588, d: .2, head: '4 × 4 예시 행렬을 단계마다 정규화하면 행 합과 열 합은?' }, sv(90, 120, 1540, 400, s)) });
}
{
  /* 원리 장: HC 그림 장의 예시 H^res와 Sinkhorn 20회 결과(SK[3]) */
  const lt = (y, t, c, z) => T(350, y, t, { a: 'start', z: z || 18, b: z ? 800 : 600, c: c || 'mute' });
  const hd = ML(24, 30, [TX.Hres, ' (예시)'], { a: 'start', z: 18, b: 800, c: 'mute' });
  principle({ part: 'p5', sub: 'mHC: HC 비교', short: 'mHC 비교',
    title: '섞기 행렬의 행·열 합을 1로 묶으면\n**27B의 합성 gain이 약 3000에서 약 1.6으로** 줄어듭니다', metric: '합성 gain 최대 (27B)',
    B: { h: 'HC: 섞기 행렬에 제약 없음', fig: hd + mat(76, 60, HR, 56, SUB, { mx: 1.2, fmt: (v) => v.toFixed(1), rs: ['1.2', '1.3', '1.0', '1.5'], cs: ['1.3', '1.2', '1.1', '1.4'], rsC: 'amber', csC: 'amber' })
      + lt(120, '행 합 1.0 ~ 1.5', 'amber', 21) + lt(160, '층마다 곱하면 신호가 커지거나 줄어듦') + lt(230, '27B: 12k step 부근 loss surge', 'amber', 19) + lt(266, 'gradient norm도 불안정'), v: 3000, t: '약 3000' },
    A: { h: 'mHC: Sinkhorn으로 doubly stochastic', fig: hd + mat(76, 60, SK[3], 56, NEW, { mx: .5, fmt: (v) => v.toFixed(2), rs: ['1', '1', '1', '1'], cs: ['1', '1', '1', '1'], rsC: 'g', csC: 'g' })
      + lt(120, '행 · 열 합이 모두 1', 'g', 21) + lt(160, 'spectral norm ≤ 1, 곱해도 집합 안') + lt(230, 'gradient norm이 baseline처럼 안정', 'g', 19) + lt(266, 'Sinkhorn 20회라 1이 아니라 약 1.6'), v: 1.6, t: '약 1.6' },
    keep: '27B MoE(DeepSeek-V3 계열)와 n = 4 stream은 같고, ' + TX.Hres + '에 doubly stochastic 제약을 건 것이 차이입니다',
    foot: foot('<span style="word-break:keep-all">' + paper('mHC: Manifold-Constrained Hyper-Connections', 2025, '2512.24880') + ' Figure 3 · 7. 행렬은 HC 그림 장의 예시와 그 Sinkhorn 20회 결과(열 합은 예시에서 계산). 막대는 합성 매핑 gain의 최댓값(약)이고 0에서 시작. mHC는 ' + TX.Hpre + ' · ' + TX.Hpost + '도 σ · 2σ로 범위를 묶음.</span>') });
}
{
  const V = [['BBH', 43.8, 48.9, 51.0], ['DROP', 47.0, 51.6, 53.9]], C = [['baseline', 'var(--soft2)'], ['HC', SUB], ['mHC', NEW]];
  const g = V.map((v, k) => T(0, k * 190 + 22, v[0], { a: 'start', z: 19, b: 800, c: 'mute' }) + C.map((c, i) => hb(200, k * 190 + 40 + i * 48, 760, 40, v[i + 1], 40, 56, c[1], c[0], v[i + 1].toFixed(1))).join('')).join('');
  evid({ part: 'p5', sub: 'mHC: 근거', short: 'mHC 근거',
    title: '27B에서 mHC는 HC의 gain 약 3000을 약 1.6으로 묶고\n**BBH · DROP에서 HC를 앞섰습니다**',
    head: '27B MoE(n = 4)에서 residual만 바꾸면', fig: sv(60, 100, 1060, 400, g),
    nar: [['e', '통제 비교(27B, DeepSeek-V3 계열 MoE, n = 4): baseline 대비 최종 loss −0.021이고 HC와 달리 gradient norm이 baseline처럼 안정. 합성 gain 최대는 HC 약 3000, Sinkhorn 20회의 mHC <b class="g">약 1.6</b>. 학습 시간 오버헤드는 6.7%'],
      ['l', 'Sinkhorn을 20회에서 끊어 합성 gain이 1이 아니라 약 1.6이고, n = 4 · 20회 설정만 중심으로 봄. Gated Residuals는 ' + TX.Hres + '가 블록마다 residual 상태를 한 번 더 읽어 메모리 트래픽을 늘린다고 지적']],
    foot: foot(paper('mHC: Manifold-Constrained Hyper-Connections', 2025, '2512.24880') + ' Figure 5 · 7, Table 4. 막대는 40에서 시작.') });
}
{
  const R = [['구성', 'V4-Pro', 'V4-Flash'], ['전체 / 활성', '1.6T / 49B', '284B / 13B'], ['stream 수 n', '4', '4'], ['Sinkhorn 반복', '20', '20']];
  slides.push({ part: 'p5', sub: 'DeepSeek-V4: mHC 채택', short: 'DeepSeek-V4',
    title: 'HC가 깊이 쌓으면 불안정해 DeepSeek-V4는 mHC를\n**1.6T 모델에 n = 4, Sinkhorn 20회로** 넣었습니다',
    cues: [],
    foot: foot(paper('DeepSeek-V4: Towards Highly Efficient Million-Token Context Intelligence', 2026, '2606.19348') + '. I/O 원소 수는 mHC 원문의 fused kernel 수치(n = 4 대입: ' + tex(String.raw`(3n+1)C = 13C`) + ' → ' + tex(String.raw`(n+1)C = 5C`) + ', ' + tex(String.raw`3nC = 12C`) + ' → ' + tex(String.raw`nC = 4C`) + ').'),
    body: table(120, 352, [250, 180, 180], R, 62, 20, (i, j) => i === 1 && j === 1, .2)
      + cardS({ x: 120, y: 640, w: 650, h: 300, d: .35, head: '오버헤드를 1F1B 단계의 6.7%로' }, [['fused kernel', 'H 계산과 RMSNorm, 섞기와 쓰기를 한 kernel로'], ['재계산', '층 사이 hidden 대부분 · Norm 입력은 재계산, 무거운 연산은 저장']].map((r, i) => inner(30, 90 + i * 90, 170, 21, r[0], 'b8 g') + inner(200, 90 + i * 90, 420, 20, r[1], 'b5')).join(''))
      + cardS({ x: 795, y: 352, w: 505, h: 588, d: .5, head: 'fused kernel의 HBM 원소 수' }, sv(30, 100, 450, 460,
        hbar(0, 20, 80, 300, '읽기', 1, '13C', 'var(--soft2)') + hbar(0, 76, 80, 300, '', 5 / 13, '5C', NEW, 1)
        + hbar(0, 170, 80, 300, '쓰기', 1, '12C', 'var(--soft2)') + hbar(0, 226, 80, 300, '', 4 / 12, '4C', NEW, 1)
        + B(0, 320, 22, 18, 'var(--soft2)', 'var(--soft2)', 4) + T(32, 336, '나눠 구현', { a: 'start', z: 18, b: 600 }) + B(180, 320, 22, 18, NEW, NEW, 4) + T(212, 336, 'fuse', { a: 'start', z: 18, b: 600 })
        + T(0, 390, 'C: hidden 폭.', { a: 'start', z: 17, b: 600, c: 'mute' }) + T(0, 418, 'post · residual 경로를 합친 kernel 기준', { a: 'start', z: 17, b: 600, c: 'mute' })))
      + NC(1325, 352, 475, 588, [['p', 'HC는 깊이 쌓을수록 수치 불안정이 심해짐'],
        ['i', 'mHC의 doubly stochastic 제약으로 깊은 스택에서도 신호가 커지지 않게 함'],
        ['e', '<b class="g">통제 비교 없음</b>(mHC on/off, HC 대비, Sinkhorn 횟수 비교를 싣지 않음). headline: Pro · Flash에 n = 4, 20회를 적용하고 오버헤드를 1F1B 단계의 6.7%로 구현(mHC 원문 27B와 같은 값)'],
        ['l', 'mHC가 activation 메모리와 pipeline 통신량을 늘림']]) });
}
drv({ part: 'p5', sub: 'Gated Residuals: 유도', short: 'GR 유도', steps: 3,
  title: '섞기 행렬을 한 번 더 읽는 비용 때문에 Gated Residuals는\n**섞기를 지우고 읽기를 원소별 gate로** 바꿉니다',
  head: 'mHC에서 stream 섞기 행렬을 없애면?',
  rows: [[tex(String.raw`x_{l+1} = \class{dl_n_n}{H^{res}} \class{dl_n_C}{x_l} + \class{dl_n_1}{H^{post\top}} F(\class{dl_1_n}{H^{pre}} \class{dl_n_C}{x_l})\qquad(\text{mHC})`), 0, 100],
    [tex(String.raw`\hat R_i = \mathrm{RMSNorm}(R_i; \gamma_i),\qquad x = \frac{1}{n} \sum_{i=1}^{n} \class{g}{G_i} \odot \hat R_i`), 1, 110],
    [tex(String.raw`R_i' = \class{am}{R_i} + \class{g}{s_i}\, y,\qquad y = F(x),\ \ s = 2\sigma(\cdot) \in (0, 2)^n`), 2, 100],
    [tex(String.raw`G = \sigma\Big(\class{dl_n.d_r}{W_u}\, \mathrm{SiLU}\big(\tfrac1n \class{dl_r_n.d}{W_d}\, \class{dl_n.d_1}{\mathrm{vec}(\hat R)}\big)\Big) \in \mathbb{R}^{n \times d},\quad r = d/8`), 3, 120]],
  z: 25, top: 84, lw: 1080, fig: '<div class="abs" style="left:1200px;top:110px;width:430px">' + cardS({ x: 0, y: 0, w: 430, h: 200, d: .3, head: '호박색: 그대로 남는 stream' }, inner(24, 80, 380, 20, tex(String.raw`H^{res}`) + '가 없어 각 stream은 섞이지 않고 자기 값에 더해짐', 'b5'))
    + cardS({ x: 0, y: 226, w: 430, h: 200, d: .4, cls: 'gl', head: 'GatedNorm과 합침' }, inner(24, 80, 380, 20, 'RMSNorm 뒤 sigmoid self-gate를 넓힌 stream의 읽기에 그대로 씀', 'b5')) + '</div>', fw: 430, cues: [],
  nar: [['p', '넓힌 stream에서 decode는 메모리 트래픽이 지배하는데, mHC의 ' + TX.Hres + '는 블록마다 residual 상태 전체를 <b class="am">한 번 더 읽음</b>. 별도 제약도 필요해 불안정의 원인이 될 수 있음. 원문은 HC · mHC를 비용으로만 문제 삼음'],
    ['i', '읽기의 해상도가 쓰기보다 중요함. 읽기를 branch · 채널별로 바꾸면 이득이 있고 쓰기에 같은 변경을 하면 거의 없으며, 읽기 · 쓰기가 충분히 표현적이면 <b class="g">n×n 혼합은 더 나아지지 않음</b>']],
  foot: foot(paper('On the Design of Qwen3.8-Next Architecture', 2026, '2608.30320') + ' 식 (30)~(34). ' + tex(String.raw`n = 4`) + ', attention과 MLP 블록마다 GR 모듈 하나.') });
{
  const col = (x, gr) => { let s = T(x + 210, 20, gr ? 'Gated Residuals' : 'mHC', { z: 21, b: 800, c: gr ? 'g' : 'ink' });
    for (let k = 0; k < 4; k++) s += B(x, 50 + k * 46, 120, 36, 'var(--soft2)', 'var(--card)', 5) + ML(x + 60, 74 + k * 46, [TX.R[k]], { z: 17, b: 700 });
    s += AR(x + 126, 120, x + 176, 120) + B(x + 180, 82, 150, 76, gr ? NEW : 'var(--soft2)', gr ? 'var(--gs)' : 'var(--card)', 8) + ML(x + 255, 114, gr ? ['gate G'] : [TX.Hpre], { z: 19, b: 800, c: gr ? 'g' : 'ink' }) + dimsvg(x + 250, 143, gr ? ['4', 'd'] : ['1', '4'], 21, 'end') + T(x + 258, 142, gr ? '원소별' : '스칼라', { a: 'start', z: 15, b: 600, c: 'mute' })
      + AR(x + 336, 120, x + 376, 120) + B(x + 380, 96, 60, 48, 'var(--soft2)', 'var(--card)', 8) + T(x + 410, 128, 'F', { z: 19, b: 800 })
      + L(x + 410, 144, x + 410, 300, 'stroke:var(--mute);stroke-width:3') + AR(x + 410, 300, x + 332, 300) + L(x + 180, 300, x + 60, 300, 'stroke:var(--mute);stroke-width:3') + AR(x + 60, 300, x + 60, 226) + B(x + 180, 268, 150, 64, gr ? NEW : 'var(--soft2)', gr ? 'var(--gs)' : 'var(--card)', 8) + ML(x + 255, 298, [gr ? TX.s : TX.Hpost], { z: 19, b: 800, c: gr ? 'g' : 'ink' }) + dimsvg(x + 250, 323, ['4'], 21, 'end') + T(x + 258, 322, '스칼라', { a: 'start', z: 15, b: 600, c: 'mute' });
    s += gr ? B(x, 360, 330, 64, SUB, 'var(--soft)', 8, true) + ML(x + 165, 398, [TX.Hres, ' 없음: stream 그대로'], { z: 18, b: 800, c: 'amber' })
      : B(x, 360, 330, 64, 'var(--soft2)', 'var(--card)', 8) + ML(x + 150, 388, [TX.Hres], { z: 19, b: 800 }) + dimsvg(x + 178, 389, ['4', '4'], 21, 'start') + T(x + 165, 412, '상태 전체를 한 번 더 읽음', { z: 15, b: 600, c: 'mute' });
    return s; };
  slides.push({ part: 'p5', sub: 'mHC vs Gated Residuals', short: 'GR 그림',
    title: 'Gated Residuals는 섞기 행렬이 빠져\n**블록마다 residual 상태를 한 번 덜** 읽습니다',
    cues: [],
    foot: foot('d: hidden 폭.'),
    body: cardS({ x: 120, y: 352, w: 1680, h: 588, d: .2, head: '같은 4-stream에서 읽기·쓰기·섞기를 무엇으로 하나?' }, sv(140, 90, 1440, 450, col(0, 0) + L(700, 20, 700, 430, 'stroke:var(--line);stroke-width:2') + col(820, 1))) });
}

{
  const R = [['Pre-norm', 50.91, 'var(--soft2)'], ['mHC (static)', 52.49, 'var(--soft2)'], ['mHC (dynamic)', 54.47, SUB], ['Gated Residuals', 54.66, NEW]];
  const g = R.map((r, i) => hb(260, 20 + i * 76, 720, 50, r[1], 48, 56, r[2], r[0], r[1].toFixed(2))).join('');
  evid({ part: 'p5', sub: 'Gated Residuals: 근거', short: 'GR 근거',
    title: '25B-A3B · 560B token에서 GR은 섞기 행렬 없이\n**mHC(dynamic)와 같은 수준**이었습니다',
    head: '9개 벤치마크 평균, residual만 바꾼 25B-A3B MoE', fig: sv(60, 110, 1060, 360, g),
    nar: [['e', '통제 비교(25B-A3B MoE, 560B token, ' + tex(String.raw`n_r = 4`) + '): loss는 Pre-norm 1.617, mHC(static) 1.596, mHC(dynamic) 1.594, <b class="g">GR 1.590</b>. 원문 표현은 "at this scale the two perform comparably". 28층에서 GR(1.762)은 Full AttnRes(1.762)와 최종 loss가 같음'],
      ['l', '상위 2개 branch만 읽는 희소화는 사전학습 지표가 거의 같았지만 post-training 뒤 품질이 분명히 떨어짐. 더 큰 ' + tex(String.raw`n_r`) + '은 메모리 비용 때문에 탐색하지 않았고, mHC와 비슷하다는 결론은 이 규모에 한정됨']],
    foot: foot(paper('On the Design of Qwen3.8-Next Architecture', 2026, '2608.30320') + ' §2.2 Table 5 · 6. 막대는 48에서 시작.') });
}

/* ---------- PART 6 깊이 방향 검색 ---------- */
mapSlide(MAPCFG, 'p6', 6, '깊이 방향 검색 갈래는 층 입력을\n**이전 층 출력의 가중합으로** 바꿨습니다', '깊이 지도');
drv({ part: 'p6', sub: 'DenseFormer: 유도', short: 'DenseFormer 유도', steps: 3,
  title: '깊이를 늘려도 성능이 포화해 DenseFormer는\n**이전 모든 출력의 가중 평균(DWA)을** 입력으로 씁니다',
  head: '블록 출력을 그대로 넘기지 않고 이전 출력들과 섞으면?',
  rows: [[tex(String.raw`X_i = B_i(Y_{i-1}),\qquad Y_i = X_i\qquad(\text{표준 Transformer})`), 0, 100],
    [tex(String.raw`Y_i = \mathrm{DWA}_i = \sum_{j=0}^{i} \class{g}{\alpha_{i,j}}\, X_j,\qquad X_0 = \text{embedding}`), 1, 110],
    [tex(String.raw`\alpha_{i,i} = 1,\ \ \text{나머지 } 0\ \text{으로 초기화} \Rightarrow \text{표준 Transformer에서 출발}`), 2, 100],
    [tex(String.raw`\text{추가 파라미터 } \sum_{j=1}^{d} (j+1) = \frac{d(d+3)}{2}:\ \ d = 12 \to 90`), 3, 120]],
  z: 26, top: 84, lw: 1060, fig: sv(1200, 100, 420, 440, ML(190, 14, [tex(String.raw`\alpha_{i,j}`), ' (d = 6)'], { z: 18, b: 800 }) + heat(40, 40, 6, 7, 46, (i, j) => j > i + 1 ? -1 : j === i + 1 ? .85 : .3, (i, j) => j === i + 1 ? 'var(--ink)' : NEW)
    + T(190, 380, '진한 칸: 초기 1, 초록: 학습되는 칸', { z: 16, b: 700, c: 'mute' })), fw: 420, cues: [],
  nar: [['p', '깊이를 늘려도 어느 선부터 성능이 거의 오르지 않고, 큰 모델은 비용이 크며 작은 모델을 오래 학습할 데이터는 부족함. 표준 skip은 깊은 층이 현재 token 표현을 유지하면서 다음 token도 예측하게 강제함'],
    ['i', '블록마다 이전 모든 블록 출력과 embedding의 학습 가중 평균을 입력으로 주면, 앞 특징을 여러 층에 걸쳐 나르지 않고 <b class="g">바로 재사용</b>할 수 있음']],
  foot: foot(paper('DenseFormer: Enhancing Information Flow in Transformers via Depth Weighted Averaging', 2024, '2402.02622') + '. d: 블록 수, 90은 d = 12를 넣은 예시 계산(' + tex(String.raw`12 \cdot 15 / 2`) + '). 오른쪽 격자의 행 i, 열 j = 0..i(0은 embedding).') });
{
  /* 왼쪽 열 X_j, 오른쪽 열 DWA_i. j ≤ i인 쌍을 모두 잇는다 */
  const yX = (j) => 420 - j * 92, yD = (i) => 420 - i * 92; let s = '';
  for (let i = 1; i <= 4; i++) for (let j = 0; j <= i; j++) s += L(330, yX(j) + 27, 640, yD(i) + 27, 'stroke:' + (j === i ? 'var(--ink)' : NEW) + ';stroke-width:' + (j === i ? 3 : 1.8) + ';opacity:' + (j === i ? .9 : .55));
  for (let j = 0; j <= 4; j++) s += B(90, yX(j), 240, 54, j ? 'var(--soft2)' : BLUE, j ? 'var(--card)' : 'var(--bs)', 8) + ML(210, yX(j) + 35, [TX.X[j]], { z: 19, b: 800 });
  for (let i = 1; i <= 4; i++) s += B(640, yD(i), 160, 54, NEW, 'var(--gs)', 8) + ML(720, yD(i) + 35, [TX.D[i]], { z: 19, b: 800, c: 'g' });
  s += T(210, 22, '블록 출력', { z: 18, b: 800, c: 'mute' }) + T(720, 22, '다음 블록 입력 Y', { z: 18, b: 800, c: 'mute' })
    + T(860, 140, '굵은 선: 초기값 1인 자기 출력', { a: 'start', z: 19, b: 700 }) + T(860, 180, '초록 선: 학습되는 이전 출력', { a: 'start', z: 19, b: 800, c: 'g' }) + T(860, 240, '가중치 α는 입력과 무관한', { a: 'start', z: 19, b: 600 }) + T(860, 270, '학습 스칼라', { a: 'start', z: 19, b: 600 });
  slides.push({ part: 'p6', sub: 'DenseFormer: 연결', short: 'DenseFormer 그림',
    title: 'DenseFormer의 DWA는 모든 이전 출력을\n**층마다 i + 1개 스칼라로** 섞습니다',
    cues: [cue('관찰', '원문은 학습된 α가 먼 층의 출력을 구조적으로 재사용하는 패턴을 보인다고 보고했습니다')],
    foot: foot('4층 예시.'),
    body: cardS({ x: 120, y: 352, w: 1680, h: 588, d: .2, head: '층 i의 입력은 어느 이전 출력들에서 오나?' }, sv(200, 70, 1280, 500, s)) });
}
{
  const R = [['48블록 Transformer', 18.61, 'var(--soft2)'], ['skip에 학습 gain만', 18.45, 'var(--soft2)'], ['48블록 DenseFormer', 17.84, NEW], ['72블록 Transformer', 17.82, SUB]];
  const g = R.map((r, i) => hb(300, 20 + i * 76, 680, 50, r[1], 17, 19, r[2], r[0], r[1].toFixed(2))).join('');
  evid({ part: 'p6', sub: 'DenseFormer: 근거', short: 'DenseFormer 근거',
    title: '48블록 DenseFormer는 perplexity 17.84로\n**72블록 Transformer(17.82)와 같은 수준**입니다',
    head: 'OpenWebText2 perplexity (낮을수록 좋음)', fig: sv(60, 110, 1060, 360, g),
    nar: [['e', '통제 비교(OpenWebText2, 40k step · 약 4.1B token, 3 seed 평균): 48블록 · 378M Transformer 18.61, skip에 학습 gain만 둔 경우 18.45, DenseFormer 1×1 <b class="g">17.84</b>, 72블록 · 548M Transformer 17.82. 같은 학습 시간(약 8시간)에서는 18.33 대 4×5 DenseFormer 17.87'],
      ['l', '1×1 DWA는 추론 처리량이 5.94 → 4.65 BPS로 떨어지고, 계산 한계로 큰 규모 실험을 못 함. Value Residual은 hidden 혼합이 attention 분포를 해칠 수 있다고, AttnRes는 이런 교차 층 접근이 대규모로 키우기 어렵다고 지적']],
    foot: foot(paper('DenseFormer', 2024, '2402.02622') + ' §4 Table 1 · Table 3. 막대는 17에서 시작.') });
}
drv({ part: 'p6', sub: 'Value Residual: 유도', short: 'Value Residual 유도', steps: 2,
  title: 'hidden residual이 초기 정보를 지키지 못해 Value Residual은\n**첫 층의 V만 모든 층 attention에** 섞습니다',
  head: '이전 층 skip을 attention의 value 경로에만 두면?',
  rows: [[tex(String.raw`U_n = \mathrm{Attn}(Q_n, K_n, V_n),\qquad V_n = H_{n-1} W^V_n`), 0, 100],
    [tex(String.raw`V_n = \class{g}{\lambda_{n,1}\, V_1} + \lambda_{n,2}\, H_{n-1} W^V_n,\qquad V_1 = H_0 W^V_1`), 1, 110],
    [tex(String.raw`\lambda_{n,1} = \lambda_{n,2}\ \text{고정: Identity-ResFormer},\quad \lambda_{n,1} = 0\ \text{인 층: Sparse}`), 2, 110]],
  z: 26, top: 90, lw: 1060, fig: '<div class="abs" style="left:1200px;top:110px;width:430px">' + cardS({ x: 0, y: 0, w: 430, h: 200, d: .3, head: 'DenseFormer' }, inner(24, 80, 380, 20, '블록 출력 hidden ' + tex(String.raw`X_j`) + '를 섞음', 'b5'))
    + cardS({ x: 0, y: 226, w: 430, h: 200, d: .4, cls: 'gl', head: 'Value Residual' }, inner(24, 80, 380, 20, 'attention 안 value만 섞음. 첫 층 ' + tex(String.raw`V_1`) + ' 하나만 보관', 'b5')) + '</div>', fw: 430, cues: [],
  nar: [['p', '통념: "residual connections of hidden states ensure access to initial information throughout the network"(원문 §1). 원문은 hidden residual이 초기 token 정보를 깊은 층까지 지키지 못하고 over-smoothing으로 희석된다고 봄. DenseFormer식 hidden 혼합은 attention 분포를 해칠 수 있다고 지적'],
    ['i', '첫 층 value를 현재 층 value에 섞으면 두 value가 현재 층의 attention 행렬을 함께 쓰므로, hidden에 직접 더할 때보다 <b class="g">attention 분포를 덜 해친다</b>는 가설']],
  foot: foot(paper('Value Residual Learning', 2024, '2410.17897') + '. 원문 식 (5). ' + tex(String.raw`\lambda`) + ': 학습 또는 고정 스칼라.') });
{
  /* 열 순서 V, Q, K. V₁에서 나온 버스가 왼쪽으로 돌아 위층 V의 왼쪽 끝에 닿는다 */
  const yr = (n) => 380 - (n - 1) * 110; let s = '';
  for (let n = 1; n <= 4; n++) { const y = yr(n); s += T(0, y + 40, '층 ' + n, { a: 'start', z: 19, b: 800 })
    + [TX.VV, TX.Q, TX.K].map((q, k) => B(150 + k * 90, y + 10, 70, 46, k === 0 ? (n === 1 ? BLUE : NEW) : 'var(--soft2)', k === 0 ? (n === 1 ? 'var(--bs)' : 'var(--gs)') : 'var(--card)', 6) + ML(185 + k * 90, y + 41, [q[n - 1]], { z: 18, b: 800 })).join('')
    + AR(420, y + 33, 470, y + 33) + B(474, y + 6, 170, 54, 'var(--soft2)', 'var(--card)', 8) + T(559, y + 40, 'Attn', { z: 19, b: 800 });
    if (n > 1) s += AR(110, y + 33, 146, y + 33, BLUE, 2.5); }
  s += L(150, yr(1) + 33, 110, yr(1) + 33, 'stroke:' + BLUE + ';stroke-width:2.5') + L(110, yr(1) + 33, 110, yr(4) + 33, 'stroke:' + BLUE + ';stroke-width:2.5');
  s += ML(720, 160, [TX.V1, ' 하나가'], { a: 'start', z: 21, b: 700, c: 'blue' }) + T(720, 196, '모든 층 V에 λ로 섞임', { a: 'start', z: 21, b: 800, c: 'blue' }) + T(720, 260, 'Q, K와 hidden에는', { a: 'start', z: 19, b: 600 }) + T(720, 290, 'skip을 더하지 않음', { a: 'start', z: 19, b: 600 });
  slides.push({ part: 'p6', sub: 'Value Residual: 연결', short: 'Value Residual 그림',
    title: 'Value Residual은 첫 층 value 하나만 보관해\n**모든 층의 value 입력에** 이어 붙입니다',
    cues: [],
    foot: foot('4층 예시.'),
    body: cardS({ x: 120, y: 352, w: 1680, h: 588, d: .2, head: '첫 층의 무엇이 어느 층의 어디로 가나?' }, sv(260, 60, 1200, 500, s)) });
}
{
  const R = [['vanilla', 2.739, 'var(--soft2)'], ['hidden residual', 2.781, SUB], ['value residual', 2.705, NEW]];
  const g = R.map((r, i) => hb(260, 10 + i * 84, 720, 56, r[1], 2.68, 2.8, r[2], r[0], r[1].toFixed(3))).join('');
  evid({ part: 'p6', sub: 'Value Residual: 통념과 근거', short: 'VR 근거',
    title: '통념: hidden residual이면 초기 정보가 깊은 층까지 간다\n→ VR: **hidden이 아니라 value에 섞어야** loss가 줄어듭니다',
    body: cardS({ x: 120, y: 352, w: 1180, h: 588, d: .2, head: '82M · 8층에서 첫 층 정보를 섞는 자리만 바꾼 validation loss' }, sv(60, 100, 1060, 270, g)
      + hr(400) + inner(40, 420, 1100, 18, '통념(원문 §1): "One common answer is that residual connections of hidden states ensure access to initial information throughout the network. However, …"', 'b5 m')),
    nar: [['e', '통제 비교(82M · 8층, SlimPajama 약 20B token, residual만 바꿈, Table 4): vanilla 2.739, hidden residual 2.781, <b class="g">value residual 2.705</b>. 잔차를 둘 자리만 바꾸면(Table 6) value 2.712, query 2.742, key 2.746, softmax 뒤 attention 행렬 2.757. headline: 같은 loss에 파라미터 16.11%, 데이터 20.3%를 덜 씀(82M~468M)'],
      ['l', '학습 가능한 λ는 최적이 아니라 상대 최적에 머물고, 더 큰 모델로 검증하지 못했으며 seed 분산은 보고하지 않음']],
    foot: foot(paper('Value Residual Learning', 2024, '2410.17897') + ' Table 4 · 6, Abstract. hidden residual: ' + tex(String.raw`0.5H_0 + 0.5H_n`) + ', value residual: ' + tex(String.raw`0.5V_1 + 0.5V_n`) + '. 막대는 2.68에서 시작.') });
}
drv({ part: 'p6', sub: 'Attention Residuals: 유도', short: 'AttnRes 유도', steps: 3,
  title: 'PreNorm의 고정 합에 앞 층이 묻혀 AttnRes는\n**층별 pseudo-query의 depth softmax로** 바꿉니다',
  head: '표준 residual을 펼친 합에 attention 가중치를 걸면?',
  rows: [[tex(String.raw`h_l = \sum_{i=0}^{l-1} v_i,\qquad v_0 = \text{embedding},\ \ v_i = f_i(h_i)\qquad(\text{표준 residual을 펼침})`), 0, 110],
    [tex(String.raw`h_l = \sum_{i=0}^{l-1} \class{g}{\alpha_{i\to l}}\, v_i`), 1, 100],
    [tex(String.raw`\alpha_{i\to l} = \frac{\exp\big(\class{dl_1_d}{\class{g}{w_l}^\top} \class{dl_d_1}{\mathrm{RMSNorm}(v_i)}\big)}{\sum_{j} \exp\big(\class{dl_1_d}{w_l^\top} \class{dl_d_1}{\mathrm{RMSNorm}(v_j)}\big)}\qquad(w_l:\ \text{층별 학습 벡터})`), 2, 140],
    [tex(String.raw`\text{Block: } N\text{개 블록 합 } b_n = \textstyle\sum_{j \in B_n} f_j(h_j)\ \text{만 저장},\ \ O(Ld) \to O(\class{g}{N}d)`), 3, 110]],
  z: 25, top: 84, lw: 1060, fig: '<div class="abs" style="left:1200px;top:110px;width:430px">' + cardS({ x: 0, y: 0, w: 430, h: 200, d: .3, head: '시간 ↔ 깊이' }, inner(24, 80, 380, 20, 'RNN 상태를 attention으로 바꾼 것처럼, 깊이 방향 단일 상태를 attention으로', 'b5'))
    + cardS({ x: 0, y: 226, w: 430, h: 200, d: .4, cls: 'gl', head: 'query는 입력 무관' }, inner(24, 80, 380, 20, 'key ' + tex(String.raw`v_i`) + '가 토큰마다 달라 가중치도 달라짐', 'b5')) + '</div>', fw: 430, cues: [],
  nar: [['p', '표준 residual은 모든 층 출력을 같은 단위 가중치로 더해, PreNorm에서 hidden이 깊이에 따라 O(L)로 커지며 <b class="am">앞 층 정보가 묻힘</b>(PreNorm dilution, 장 4). DenseNet · DenseFormer식 교차 층 접근은 대규모로 키우기 어렵고, 깊이 방향 집계만 고정 가중치로 남아 있음(원문 §1)'],
    ['i', 'RNN이 시퀀스를 상태 하나로 압축하듯 residual은 깊이 방향 정보를 ' + tex(String.raw`h_l`) + ' 하나로 압축함. 순환을 attention으로 바꿨듯 <b class="g">깊이 방향에도 attention</b>을 두면 층마다 이전 출력을 골라 읽음']],
  foot: foot(paper('Attention Residuals', 2026, '2603.15031') + '.') });
{
  const A = [[1, 1, 1, 1, 1], [.1, .1, .2, .2, .4], [.35, .08, .12, .16, .29], [.17, .34, .09, .25, .15]];
  const RL = [['표준 residual', '모든 토큰 같음', 'var(--soft2)'], ['DenseFormer', '모든 토큰 같음', 'var(--mute)'], ['AttnRes · 토큰 A', 'softmax 합 1', NEW], ['AttnRes · 토큰 B', 'softmax 합 1', NEW]];
  let s = TX.v.map((t, j) => ML(420 + j * 170, 20, j ? [t] : [t, ' (emb)'], { z: 18, b: 800, c: 'mute' })).join('');
  A.forEach((r, i) => { const y = 50 + i * 104; s += T(0, y + 36, RL[i][0], { a: 'start', z: 20, b: 800, c: i >= 2 ? 'g' : 'ink' }) + T(0, y + 64, RL[i][1], { a: 'start', z: 16, b: 600, c: 'mute' })
    + r.map((v, j) => { const hh = Math.min(1, v) * 78; return '<rect x="' + (380 + j * 170) + '" y="' + (y + 84 - hh).toFixed(1) + '" width="80" height="' + hh.toFixed(1) + '" rx="4" style="fill:' + RL[i][2] + '"/>' + T(480 + j * 170, y + 80, v.toFixed(2), { a: 'start', z: 17, b: 700 }); }).join('')
    + L(380, y + 86, 1240, y + 86, 'stroke:var(--line);stroke-width:1'); });
  slides.push({ part: 'p6', sub: 'AttnRes: 깊이 가중치 예시', short: 'AttnRes 그림',
    title: '층 5의 입력을 만들 때 AttnRes만\n**토큰마다 다른 이전 층을** 골라 읽습니다',
    cues: [],
    foot: foot('예시 값. DenseFormer 행은 고정 스칼라 가정. AttnRes logit ' + tex(String.raw`w_5^\top \mathrm{RMSNorm}(v_i)`) + ' 토큰 A ' + tex(String.raw`[1.2, -0.3, 0.1, 0.4, 1.0]`) + ', 토큰 B ' + tex(String.raw`[0.2, 0.9, -0.4, 0.6, 0.1]`) + '의 softmax.'),
    body: cardS({ x: 120, y: 352, w: 1680, h: 588, d: .2, head: '층 l = 5가 이전 출력 ' + tex(String.raw`v_0 \dots v_4`) + '에 주는 가중치는?' }, sv(110, 80, 1460, 480, s)) });
}
{
  const R = [['baseline (PreNorm)', 1.766, 'var(--soft2)'], ['DenseFormer', 1.767, 'var(--soft2)'], ['mHC', 1.747, SUB], ['Block AttnRes (S = 4)', 1.746, NEW], ['Full AttnRes', 1.737, NEW]];
  const g = R.map((r, i) => hb(300, 10 + i * 72, 680, 50, r[1], 1.72, 1.775, r[2], r[0], r[1].toFixed(3))).join('');
  evid({ part: 'p6', sub: 'AttnRes: 근거', short: 'AttnRes 근거',
    title: '같은 16-head 모델에서 Full AttnRes 1.737은\n**DenseFormer 1.767 · mHC 1.747보다** 낮았습니다',
    head: 'validation loss, residual 집계만 바꾼 16-head 모델(원문 Table 4)', fig: sv(60, 100, 1060, 380, g),
    nar: [['e', '통제 비교(16-head 모델, validation loss): 왼쪽 막대. 활성 194M~528M 다섯 크기의 scaling에서 5.6 PFLOP/s-days 기준 Block AttnRes 1.692 대 baseline 1.714로 약 1.25배 계산 효율. Kimi Linear 48B-A3B · 1.4T token에서 GPQA-Diamond 36.9 → <b class="g">44.4</b>, MMLU 73.5 → 74.6'],
      ['l', 'pseudo-query가 입력과 무관함. 입력 의존 query가 1.731로 더 낮았지만 순차 메모리 접근이 필요해 채택하지 않음. 대규모 실험은 Kimi Linear 한 구조에서만 함']],
    foot: foot(paper('Attention Residuals', 2026, '2603.15031') + ' Table 4 · Figure 3 · Table 3. 막대는 1.72에서 시작.') });
}
{
  const x0 = 40, cw = 13; let s = T(x0, 22, 'Kimi K3: 93층 = 12층 블록 7개 + 마지막 9층', { a: 'start', z: 19, b: 800 });
  s += B(x0, 50, 40, 60, BLUE, 'var(--bs)', 4) + ML(x0 + 20, 136, [TX.b0], { z: 17, b: 800, c: 'blue' });
  for (let l = 0; l < 93; l++) { const bk = Math.floor(l / 12), x = x0 + 56 + l * cw + bk * 8; s += '<rect x="' + x + '" y="50" width="' + (cw - 3) + '" height="60" rx="2" style="fill:' + (bk % 2 ? NEW : 'var(--soft2)') + ';fill-opacity:' + (bk % 2 ? .55 : 1) + '"/>';
    if (l % 12 === 0) s += ML(x + (bk === 7 ? 54 : 72), 136, [TX.b[bk]], { z: 17, b: 800, c: 'g' }); }
  const bar = (y, lab, n, c, txt) => T(x0, y + 30, lab, { a: 'start', z: 19, b: 800 }) + '<rect x="' + (x0 + 300) + '" y="' + y + '" width="' + (n * 9).toFixed(1) + '" height="44" rx="5" style="fill:' + c + '"/>' + T(x0 + 310 + n * 9, y + 30, txt, { a: 'start', z: 20, b: 800, c: c === NEW ? 'g' : 'ink' });
  s += bar(200, 'Full AttnRes', 94, 'var(--soft2)', '94개 (embedding + 93층)') + bar(280, 'Block AttnRes', 9, NEW, '') + ML(x0 + 400, 310, ['9개 (', TX.b0, ' + 블록 8개)'], { a: 'start', z: 20, b: 800, c: 'g' });
  s += T(x0, 380, '토큰마다 보관할 이전 출력 벡터 수', { a: 'start', z: 17, b: 700, c: 'mute' });
  slides.push({ part: 'p6', sub: 'Kimi K3: Block AttnRes', short: 'Block AttnRes',
    title: '93층의 이전 출력을 모두 보관하기 어려워 Kimi K3는\n**Block AttnRes로 94개를 9개로** 줄입니다',
    cues: [cue('읽는 법', '블록 안 층은 끝난 블록의 합들과 현재 블록의 부분합을 함께 봅니다')],
    foot: foot(paper('Kimi K3: Open Frontier Intelligence', 2026, '2607.24653') + '. 블록 식은 K3 원문 식 (10)(AttnRes 원문 식 (5) · (6)).'),
    body: cardS({ x: 120, y: 352, w: 1180, h: 588, d: .2, head: '93층을 12층 블록으로 묶으면 토큰마다 무엇을 보관하나?' }, svk(30, 150, 1560, 460, .72, s))
      + NC(1325, 352, 475, 588, [['p', 'Kimi K3는 층을 61개에서 93개로 늘리며 깊은 망에서 앞 층 정보를 잃지 않아야 했음. Full AttnRes는 메모리가 ' + tex(String.raw`O(Ld)`) + '이고, pipeline 학습에서 모든 층 출력을 stage 사이에 유지 · 전송해야 함'],
        ['i', '층을 약 8개 블록으로 묶어 블록 합만 key · value로 두면 메모리와 통신이 ' + tex(String.raw`O(Nd)`) + '로 줄고, AttnRes 원문은 <b class="g">N ≈ 8이면 이득 대부분이 남는다</b>고 보고']]) });
}
{
  const R = [['항목', 'Kimi K3'], ['전체 / 활성 파라미터', '2.78T / 104.2B'], ['층 수', '93'], ['token mixing', '(KDA 3층 + Gated MLA 1층) × 23 + Gated MLA 1층'], ['depth mixing', 'Block AttnRes, 12층 블록 8개'], ['channel mixing', 'Stable LatentMoE, 896개 중 16개']];
  slides.push({ part: 'p6', sub: 'Kimi K3: AttnRes 채택', short: 'Kimi K3',
    title: 'Kimi K3는 2.78T 모델에 Block AttnRes를 넣었지만\n**AttnRes만의 효과는 따로 재지 않았습니다**',
    cues: [],
    foot: foot(paper('Kimi K3: Open Frontier Intelligence', 2026, '2607.24653') + '.'),
    body: table(120, 352, [300, 820], R, 80, 20, (i, j) => i === 4 && j === 1, .2)
      + NC(1325, 352, 475, 588, [['e', '<b class="g">통제 비교 없음</b>(AttnRes on/off 비교를 싣지 않음). headline: K2 대비 약 2.5배 scaling 효율은 KDA · AttnRes · Stable LatentMoE · 데이터 · recipe를 합친 값'],
        ['l', '구성 요소가 한꺼번에 바뀌어 AttnRes의 몫을 분리할 수 없음']]) });
}

/* ---------- PART 7 정리 ---------- */
{
  const R = [['방법', '바꾼 자리', '블록 식', '효과'],
    ['Post-LN', 'Norm 위치', tex(String.raw`\mathrm{LN}(h + F(h))`), '출력 쪽 gradient 큼, warmup 필수'],
    ['Pre-LN', 'Norm 위치', tex(String.raw`h + F(\mathrm{LN}(h))`), 'gradient 고름, hidden 커짐'],
    ['Gemma 2 · Peri-LN', 'Norm 위치', tex(String.raw`h + \mathrm{N}(F(\mathrm{N}(h)))`), '분산 증가가 깊이에 선형'],
    ['OLMo 2', 'Norm 위치', tex(String.raw`h + \mathrm{N}(F(h))`), 'QK-Norm과 함께 spike 감소'],
    ['RMSNorm · DyT', 'Norm 함수', tex(String.raw`\gamma\, x/\mathrm{RMS}(x),\ \ \gamma\tanh(\alpha x) + \beta`), '평균 제거, 통계 제거'],
    ['ReZero · LayerScale', 'branch 계수', tex(String.raw`h + \class{dl_d_d}{\mathrm{diag}(\lambda)} \class{dl_d_1}{F(\cdot)},\ \ \lambda_0 \approx 0`), '초기 항등에 가까움'],
    ['DeepNorm', 'skip 계수 · 초기화', tex(String.raw`\mathrm{LN}(\alpha h + F(h)),\ \ \beta`), '1000층 Post-LN']];
  slides.push({ part: 'p7', sub: '요약표 ① 단일 stream', title: '단일 stream 갈래는 Norm의 위치·함수와\n**branch 계수로** 안정성을 다뤘습니다', short: '요약표 ①', cues: [],
    foot: foot('N: Norm.'),
    body: table(120, 352, [280, 240, 620, 500], R, [62, 62, 62, 62, 62, 62, 112, 62], 20, (i, j) => j === 1 && i > 0, .2) });
}
{
  const R = [['방법', '바꾼 자리', '블록 식', '효과'],
    ['HC', 'stream 수 · 혼합', tex(String.raw`\class{dl_n_n}{H^{res}}\class{dl_n_C}{x} + \class{dl_n_1}{H^{post\top}}F(\class{dl_1_n}{H^{pre}}\class{dl_n_C}{x})`), 'n배 넓은 residual, 합성 gain 무제약'],
    ['mHC', '혼합 제약', tex(String.raw`H^{res} \in \mathcal{M}\ (\text{Sinkhorn})`), '깊이로 곱해도 gain 1 근처'],
    ['Gated Residuals', '혼합 제거 · gate', tex(String.raw`\tfrac1n \sum G_i \odot \hat R_i,\ \ R_i + s_i y`), '섞기 행렬 읽기 제거'],
    ['DenseFormer', '이전 층 가중치', tex(String.raw`\sum_j \alpha_{i,j} X_j`), '고정 스칼라'],
    ['Value Residual', 'value 경로 skip', tex(String.raw`\lambda_1 V_1 + \lambda_2 H W^V`), '첫 층 value 하나만 보관'],
    ['AttnRes', '이전 층 가중치', tex(String.raw`\sum_i \mathrm{softmax}_i(\class{dl_1_d}{w_l^\top} \class{dl_d_1}{\mathrm{RMSNorm}(v_i)})\, v_i`), '토큰마다 다른 깊이 선택']];
  slides.push({ part: 'p7', sub: '요약표 ② 집계 연산자 A', title: '2024년 이후 갈래는 stream 폭과\n**이전 층 가중치로 A 자체를** 바꿨습니다', short: '요약표 ②', cues: [],
    body: table(120, 352, [280, 240, 640, 480], R, [64, 120, 64, 64, 64, 64, 120], 20, (i, j) => j === 1 && i > 0, .2) });
}
{
  const R = [['방법', '추가 파라미터', '보관하는 activation', '계산·메모리 접근'],
    ['RMSNorm', 'LN과 같음', '—', '평균 reduction 제거'],
    ['DyT', 'α 스칼라 1개', '—', '원소별, reduction 없음'],
    ['HC (n = 4)', '0.03%', '+26.1% (n배 stream)', 'FLOPs +0.2%'],
    ['mHC (V4)', 'H 투영', 'n배 stream, 재계산', '1F1B 단계의 6.7%'],
    ['Gated Residuals', 'gate (r = d/8)', 'n배 stream', '섞기 행렬 읽기 제거'],
    ['AttnRes', '층당 ' + tex(String.raw`w_l`) + ' 하나', 'Full O(Ld) → Block O(Nd)', '학습 +4% 미만, 추론 +2% 미만']];
  slides.push({ part: 'p7', sub: '비용 격자', title: '넓히는 갈래는 activation을 n배로 늘리고\n**깊이 검색은 블록으로 보관량을** 묶습니다', short: '비용', cues: [],
    foot: foot('HC 수치: OLMo-1B-DHC×4(파라미터 원문(arXiv:2409.19606) Table 7, FLOPs Table 8, 메모리 Table 9). AttnRes 오버헤드는 AttnRes 원문(arXiv:2603.15031, pipeline 학습, 추론 지연). 바뀌지 않는 방법(Norm 위치, branch 계수)은 생략.'),
    body: table(120, 352, [300, 300, 520, 520], R, 76, 20, (i, j) => (i === 3 && j === 2) || (i === 6 && j === 2) || (i === 5 && j === 3), .2) });
}
{
  const R = [['모델', 'residual 집계', 'Norm 배치'],
    ['DeepSeek-V4 (2026)', 'mHC, n = 4, Sinkhorn 20회', 'RMSNorm'],
    ['Qwen3.8-Flash-Next (2026)', 'Gated Residuals, n = 4', 'stream마다 RMSNorm 후 gate'],
    ['Kimi K3 (2026)', 'Block AttnRes, 12층 블록 8개', '—'],
    ['OLMo 2 (2025)', '표준 residual', '출구 RMSNorm + QK-Norm'],
    ['Gemma 2 (2024)', '표준 residual', '입출구 RMSNorm']];
  slides.push({ part: 'p7', sub: '2026 채택 현황', title: '세 프런티어가 mHC · Gated Residuals ·\n**Block AttnRes를** 2026년 프로덕션에 넣었습니다', short: '2026 채택',
    cues: [cue('—의 뜻', '확인한 자료에 해당 항목이 없다는 뜻입니다')],
    body: table(120, 352, [460, 620, 560], R, 80, 21, (i, j) => j === 1 && i > 0 && i < 4, .2) });
}
{
  const C = [['stream 폭의 비용', 'HC 계열은 residual을 n배로 저장합니다', 'xHC · TPHC · SimpleHC가 비용과 확장을 다시 다룹니다'],
    ['근사 투영', 'Sinkhorn 20회는 정확한 투영이 아니라 합성 gain이 약 1.6까지 오릅니다', '더 깊거나 n이 크면 오차가 쌓일 수 있습니다'],
    ['입력 무관 query', 'AttnRes ablation에서 입력 의존 query가 loss는 더 낮았습니다', '순차 메모리 접근 때문에 채택하지 않았습니다']];
  slides.push({ part: 'p7', sub: '한계와 다음 계보', title: '넓히기의 비용, 근사 투영, 입력 무관 query가\n숙제로 남고 **두 축을 합치는 연구가** 이어집니다', short: '한계',
    cues: [],
    body: C.map((c, i) => cardS({ x: 120 + i * 570, y: 352, w: 540, h: 420, d: .2 + i * .12, cls: i === 0 ? 'gl' : '', head: c[0] },
      inner(34, 90, 470, 23, c[1], 'b7') + '<div class="abs" style="left:34px;right:34px;top:236px;border-top:1.5px solid var(--line)"></div>' + inner(34, 258, 470, 21, c[2], 'b5 m'))).join('')
      + cardS({ x: 120, y: 796, w: 1680, h: 144, d: .6, head: '다음으로' }, inner(40, 76, 1600, 23, '두 축 결합(<b class="g">Dual Attention Residuals · MSAR</b>)이 이어지고, 같은 안정성을 optimizer로 푸는 Muon은 Optimizer deck에서 다룹니다', 'b5')) });
}

slides.push({ part: "end", plain: true, title: "마무리", short: "마무리", cues: [], body: el({ cls: "end-t" }, "끝") });
window.DECK = { parts: PARTS, slides };
